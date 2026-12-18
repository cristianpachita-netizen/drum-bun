// Locuri pentru o zi în familie în jurul unui oraș: din OpenStreetMap (grădini zoo, cai, ștranduri și băi,
// parcuri de aventură, locuri de recreere, picnic, trasee de drumeție, peșteri, cetăți) și din Wikidata,
// ca la Discover. Toate au nume și coordonate reale; AI-ul alege doar dintre ele.
const { APP_UA } = require('./app-ua');
const { kept } = require('./dream-limit');
const { nominatim } = require('./nominatim-queue');
const geo = require('./geoapify');
const { isClosed } = require('./closed-places');
const { candidates, addArticles, addPhotos } = require('./discover');

const MIRRORS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const PER_KIND = 25, KEEP_DAYS = 30;

function km(a, b, c, d) {
  const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

// Felul locului, din etichetele OpenStreetMap; null = nu ne interesează
function kindOf(t) {
  const known = t.wikidata || t.wikipedia || t.website || t['contact:website'];
  if (t.tourism === 'zoo' || t.tourism === 'aquarium') return 'animals';
  if (t.leisure === 'horse_riding' || t.tourism === 'trail_riding_station') return 'horses';
  if (t.tourism === 'theme_park') return 'fun';
  if (t.leisure === 'water_park' || t.amenity === 'public_bath' || t.leisure === 'spa_resort') return 'water';
  if (t.landuse === 'recreation_ground' || t.leisure === 'resort') return 'leisure';
  if (t.tourism === 'picnic_site') return 'picnic';
  if (t.route === 'hiking' || (t.natural === 'peak' && known)) return 'hike';
  if (t.leisure === 'nature_reserve' || t.boundary === 'national_park' || (t.boundary === 'protected_area' && known) || t.natural === 'waterfall' || (t.natural === 'cave_entrance' && (known || t.tourism))) return 'nature';
  if (t.historic && /^(castle|fort|citadel)$/.test(t.historic)) return 'castle';
  if (t.tourism === 'attraction') return 'sight';
  if (t.tourism === 'viewpoint') return 'view';
  return null;
}

// Serverele publice Overpass sunt des aglomerate: încercăm pe rând, cel mult 40 de secunde în total
async function ask(q, totalMs = 40000) {
  let last;
  const end = Date.now() + totalMs; // apoi renunțăm la hartă și trecem la rezervă (Wikidata sau Nominatim)
  for (const url of MIRRORS) {
    const left = end - Date.now();
    if (left < 5000) break;
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'User-Agent': APP_UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(Math.min(35000, left)) });
      const body = await r.text();
      if (!r.ok || body[0] !== '{') throw new Error(new URL(url).hostname + ' HTTP ' + r.status);
      return JSON.parse(body).elements;
    } catch (e) { last = e; console.log('   Overpass:', e.message); }
  }
  throw last || new Error('Overpass: timp depășit');
}

// Locurile sunt obligatorii; traseele de drumeție (o cerere grea) doar dacă serverul le dă
// Geoapify first, when there is a key: one call per kind, the nearest 100 named places of each (no hiking routes: Wikidata has those)
const FAMILY_GROUPS = ['entertainment.zoo,entertainment.aquarium', 'sport.horse_riding', 'entertainment.theme_park,entertainment.water_park', 'leisure.picnic.picnic_site',
  'natural.protected_area', 'natural.mountain.peak,natural.mountain.cave_entrance', 'tourism.attraction', 'tourism.attraction.viewpoint', 'tourism.sights.castle,tourism.sights.fort'];
const fromGeoapify = (what, run, fallback) => geo.on() ? run().catch(e => { console.log(`   ${what}: Geoapify indisponibil (${e.message}), încercăm OpenStreetMap`); return fallback(); }) : fallback();
async function overpass(lat, lng, radius) {
  return fromGeoapify('locuri', () => geo.near(lat, lng, radius, FAMILY_GROUPS, 100), () => overpassOnly(lat, lng, radius));
}
async function overpassOnly(lat, lng, radius) {
  const a = `(around:${radius * 1000},${lat},${lng})`;
  const places = ask(`[out:json][timeout:35];
(
  nwr${a}["tourism"~"^(zoo|theme_park|attraction|picnic_site|viewpoint|trail_riding_station)$"]["name"];
  nwr${a}["leisure"~"^(water_park|horse_riding|resort|nature_reserve|spa_resort)$"]["name"];
  nwr${a}["amenity"="public_bath"]["name"];
  nwr${a}["landuse"="recreation_ground"]["name"];
  nwr${a}["natural"~"^(cave_entrance|waterfall|peak)$"]["name"];
  nwr${a}["historic"~"^(castle|fort|citadel)$"]["name"];
);
out center tags;`);
  const trails = ask(`[out:json][timeout:35];relation${a}["route"="hiking"]["name"];out center tags;`).catch(() => []);
  const [p, t] = await Promise.all([places, trails]); // în paralel: serverele publice sunt lente
  return p.concat(t);
}

// Locuri pentru familie din Wikidata (fără limita de „puțin cunoscute” de la Discover). Rezervă când harta nu răspunde.
const FAMILY_TYPES = {
  Q43501: 'animals', Q642682: 'animals', Q459886: 'animals', Q1711697: 'animals', // zoo, safari, mini-zoo, parc de animale
  Q194195: 'fun', Q1939700: 'fun', // parc de distracții, parc de aventură
  Q740326: 'water', Q1004887: 'water', // aquapark, baie termală
  Q2143825: 'hike', // traseu de drumeție
  Q179049: 'nature', Q35509: 'nature', Q34038: 'nature', Q23397: 'nature', Q272231: 'nature', Q167346: 'nature', // rezervație, peșteră, cascadă, lac, arboretum, grădină botanică
  Q23413: 'castle' // castel
};
async function wikiFamily(lat, lng, radius) {
  const q = `SELECT ?i ?c ?t ?label WHERE {
    SERVICE wikibase:around { ?i wdt:P625 ?c. bd:serviceParam wikibase:center "Point(${lng} ${lat})"^^geo:wktLiteral; wikibase:radius "${radius}". }
    ?i wdt:P31 ?t. FILTER(?t IN (${Object.keys(FAMILY_TYPES).map(x => 'wd:' + x).join(', ')}))
    FILTER NOT EXISTS { ?i wdt:P576 [] } FILTER NOT EXISTS { ?i wdt:P3999 [] }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "ro,hu,sr,sk,cs,pl,de,bg,hr,sl,el,it,fr,es,pt,nl,en". ?i rdfs:label ?label. }
  } LIMIT 600`;
  const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'User-Agent': APP_UA }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error('Wikidata SPARQL HTTP ' + r.status);
  const seen = new Map();
  for (const x of (await r.json()).results.bindings) {
    const id = x.i.value.split('/').pop(), m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(x.c.value), name = x.label && x.label.value;
    if (seen.has(id) || !m || !name || /^Q\d+$/.test(name)) continue;
    const at = [+(+m[2]).toFixed(5), +(+m[1]).toFixed(5)];
    seen.set(id, { id, name, kind: FAMILY_TYPES[x.t.value.split('/').pop()], at, km: Math.round(km(lat, lng, ...at)), known: true });
  }
  return [...seen.values()];
}

// Închis de tot, părăsit sau scos din folosință (de exemplu grădina zoo din Timișoara, închisă din 2020)
const closed = (t) => Object.keys(t).some(k => /^(disused|abandoned|was|removed|demolished)(:|$)/.test(k)) || /^(closed|off)$/i.test(t.opening_hours || '')
  || (t.end_date && parseInt(t.end_date, 10) <= new Date().getFullYear()) || /\b(closed|închis[ăa]?|bezárt|zatvoren[ao]?|geschlossen)\b/i.test(t.name + ' ' + (t.description || '') + ' ' + (t.note || ''));

function osmPlaces(elements, lat, lng) {
  const out = [];
  for (const e of elements) {
    const t = e.tags || {}, kind = kindOf(t), c = e.center || e;
    if (!kind || !c.lat || closed(t)) continue;
    const at = [+c.lat.toFixed(5), +c.lon.toFixed(5)];
    out.push({ id: e.type[0] + e.id, name: t.name, kind, at, km: Math.round(km(lat, lng, ...at)), known: !!(t.wikidata || t.wikipedia || t.website || t['contact:website']) });
  }
  return out;
}

// withMap = false: doar Wikidata, când serverele OpenStreetMap nu răspund
async function build(lat, lng, radius, withMap) {
  const warn = (what) => (e) => { console.log(`   ${what}:`, e.message); return []; };
  // Toate sursele în paralel: serverele publice sunt lente
  const discoverP = (async () => addPhotos(await addArticles(await candidates(lat, lng, Math.min(radius, 100)), 'en')))().catch(warn('Wikidata Discover'));
  const familyP = wikiFamily(lat, lng, radius).catch(warn('Wikidata familie'));
  const osm = withMap ? osmPlaces(await overpass(lat, lng, radius), lat, lng) : [];
  // Din fiecare fel: întâi cele cunoscute (cu site sau articol), apoi cele apropiate; un singur loc cu același nume
  const per = {}, names = new Set(), out = [];
  for (const p of osm.concat(await familyP).sort((a, b) => (b.known - a.known) || (a.km - b.km))) {
    const n = p.name.toLowerCase();
    if (names.has(n) || (per[p.kind] || 0) >= PER_KIND) continue;
    names.add(n); per[p.kind] = (per[p.kind] || 0) + 1;
    out.push({ id: p.id, name: p.name, kind: p.kind, at: p.at, km: p.km });
  }
  // Locurile de la Discover, cu poză și câteva rânduri din articol
  const wiki = await discoverP;
  for (const p of wiki) {
    if (names.has(p.title.toLowerCase())) continue;
    names.add(p.title.toLowerCase());
    out.push({ id: p.id, name: p.title, kind: 'wiki-' + p.kind, at: p.at, km: p.km, about: p.text.slice(0, 220), photo: p.photo });
  }
  console.log(`   locuri în ${radius} km: ${out.length} (OpenStreetMap ${osm.length}${withMap ? '' : ', harta indisponibilă'}, Discover ${wiki.length})`);
  return out;
}

// Lista completă se păstrează 30 de zile; cea fără hartă doar până mâine, ca să fie refăcută când harta merge din nou
async function familyPlaces(lat, lng, radius) {
  const k = `${lat.toFixed(2)}|${lng.toFixed(2)}|${radius}`;
  try {
    return await kept('pool3|' + k, KEEP_DAYS, () => build(lat, lng, radius, true));
  } catch (e) {
    console.log('   OpenStreetMap indisponibil, continuăm doar cu Wikidata:', e.message);
    return kept('poolw2|' + k + '|' + new Date().toISOString().slice(0, 10), 1, () => build(lat, lng, radius, false));
  }
}

// Restaurante, cafenele și cofetării reale din jurul unui loc, pentru programul pe zile. Întâi cele cu semne că
// funcționează (site, bucătărie, orar), apoi cele apropiate. Listă goală dacă harta nu răspunde: atunci nu numim localuri.
// Rezerva pentru restaurante când serverele Overpass nu răspund: căutarea Nominatim după fel de loc, într-un dreptunghi
async function foodNominatim(lat, lng, radius) {
  const dLat = radius / 111, dLng = radius / (111 * Math.cos(lat * Math.PI / 180));
  const box = [lng - dLng, lat + dLat, lng + dLng, lat - dLat].map(x => x.toFixed(4)).join(',');
  const r = await nominatim(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&bounded=1&extratags=1&viewbox=${box}&q=%5Brestaurant%5D`, { 'User-Agent': APP_UA });
  if (!r.ok) throw new Error('Nominatim ' + r.status);
  return (await r.json()).filter(x => x.name).map(x => ({ center: { lat: +x.lat, lon: +x.lon }, tags: { name: x.name, amenity: x.type, ...(x.extratags || {}) } }));
}

async function food(lat, lng, radius) {
  const els = await fromGeoapify('restaurante', () => geo.near(lat, lng, radius, ['catering.restaurant,catering.cafe,catering.ice_cream'], 100), () => ask(`[out:json][timeout:40];nwr(around:${radius * 1000},${lat},${lng})["amenity"~"^(restaurant|cafe|ice_cream)$"]["name"];out center tags;`, 45000).catch(e => { console.log('   restaurante: Overpass indisponibil, încercăm Nominatim'); return foodNominatim(lat, lng, radius); }));
  const seen = new Set(), out = [];
  for (const e of els) {
    const t = e.tags || {}, c = e.center || e;
    if (!c.lat || seen.has(t.name.toLowerCase()) || closed(t)) continue;
    seen.add(t.name.toLowerCase());
    const score = (t.website || t['contact:website'] ? 1 : 0) + (t.cuisine ? 1 : 0) + (t.opening_hours ? 1 : 0) + (t.phone || t['contact:phone'] ? 0.5 : 0);
    out.push({ name: t.name, type: t.amenity, cuisine: String(t.cuisine || '').split(';').slice(0, 2).join(', '), km: Math.round(km(lat, lng, +c.lat, +c.lon) * 10) / 10, score });
  }
  return out.sort((a, b) => (b.score - a.score) || (a.km - b.km)).slice(0, 40).map(({ score, ...x }) => x);
}
const foodPlaces = (lat, lng, radius) => kept(`food2|${lat.toFixed(3)}|${lng.toFixed(3)}|${radius}`, KEEP_DAYS, () => food(lat, lng, radius))
  .catch(e => { console.log('   restaurante: harta indisponibilă,', e.message); return []; });

// Cazări reale (hoteluri, pensiuni, apartamente) din jurul orașului, pentru programele de mai multe zile.
// Întâi cele cu semne că funcționează (stele, site, telefon), apoi cele apropiate. Listă goală dacă harta nu răspunde.
async function stayNominatim(lat, lng, radius) {
  const dLat = radius / 111, dLng = radius / (111 * Math.cos(lat * Math.PI / 180));
  const box = [lng - dLng, lat + dLat, lng + dLng, lat - dLat].map(x => x.toFixed(4)).join(',');
  const r = await nominatim(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&bounded=1&extratags=1&viewbox=${box}&q=%5Bhotel%5D`, { 'User-Agent': APP_UA });
  if (!r.ok) throw new Error('Nominatim ' + r.status);
  return (await r.json()).filter(x => x.name).map(x => ({ center: { lat: +x.lat, lon: +x.lon }, tags: { name: x.name, tourism: x.type, ...(x.extratags || {}) } }));
}

async function stay(lat, lng, radius) {
  const els = await fromGeoapify('cazări', () => geo.near(lat, lng, radius, ['accommodation.hotel,accommodation.guest_house,accommodation.hostel,accommodation.motel,accommodation.apartment,accommodation.chalet'], 100), () => ask(`[out:json][timeout:40];nwr(around:${radius * 1000},${lat},${lng})["tourism"~"^(hotel|guest_house|hostel|motel|apartment|chalet)$"]["name"];out center tags;`, 45000).catch(e => { console.log('   cazări: Overpass indisponibil, încercăm Nominatim'); return stayNominatim(lat, lng, radius); }));
  const seen = new Set(), out = [];
  for (const e of els) {
    const t = e.tags || {}, c = e.center || e;
    if (!c.lat || seen.has(t.name.toLowerCase()) || closed(t)) continue;
    seen.add(t.name.toLowerCase());
    const stars = parseInt(t.stars, 10) || 0;
    const score = (stars ? 1 : 0) + (t.website || t['contact:website'] ? 1 : 0) + (t.phone || t['contact:phone'] ? 0.5 : 0) + (t.rooms || t.beds ? 0.5 : 0);
    out.push({ name: t.name, type: t.tourism, stars: stars > 0 && stars < 6 ? stars : 0, km: Math.round(km(lat, lng, +c.lat, +c.lon) * 10) / 10, score });
  }
  return out.sort((a, b) => (b.score - a.score) || (a.km - b.km)).slice(0, 30).map(({ score, ...x }) => x);
}
const stayPlaces = (lat, lng, radius) => kept(`stay2|${lat.toFixed(3)}|${lng.toFixed(3)}|${radius}`, KEEP_DAYS, () => stay(lat, lng, radius))
  .catch(e => { console.log('   cazări: harta indisponibilă,', e.message); return []; });

// Places on our own closed list are left out after the cache, so a new entry counts at once (places carry 'at'; restaurants and hotels only a name, so the town's point is used)
const open = (list, lat, lng) => list.filter(p => !isClosed(p.name, p.at || [lat, lng]));
module.exports = {
  familyPlaces: async (lat, lng, radius) => open(await familyPlaces(lat, lng, radius), lat, lng),
  foodPlaces: async (lat, lng, radius) => open(await foodPlaces(lat, lng, radius), lat, lng),
  stayPlaces: async (lat, lng, radius) => open(await stayPlaces(lat, lng, radius), lat, lng),
  km
};
