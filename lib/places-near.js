// Locuri pentru o zi în familie în jurul unui oraș: din OpenStreetMap (grădini zoo, cai, ștranduri și băi,
// parcuri de aventură, locuri de recreere, picnic, trasee de drumeție, peșteri, cetăți) și din Wikidata,
// ca la Discover. Toate au nume și coordonate reale; AI-ul alege doar dintre ele.
const { APP_UA } = require('./app-ua');
const { kept } = require('./dream-limit');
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
  if (t.tourism === 'zoo') return 'animals';
  if (t.leisure === 'horse_riding' || t.tourism === 'trail_riding_station') return 'horses';
  if (t.tourism === 'theme_park') return 'fun';
  if (t.leisure === 'water_park' || t.amenity === 'public_bath' || t.leisure === 'spa_resort') return 'water';
  if (t.landuse === 'recreation_ground' || t.leisure === 'resort') return 'leisure';
  if (t.tourism === 'picnic_site') return 'picnic';
  if (t.route === 'hiking' || (t.natural === 'peak' && known)) return 'hike';
  if (t.leisure === 'nature_reserve' || t.natural === 'waterfall' || (t.natural === 'cave_entrance' && (known || t.tourism))) return 'nature';
  if (t.historic && /^(castle|fort|citadel)$/.test(t.historic)) return 'castle';
  if (t.tourism === 'attraction') return 'sight';
  if (t.tourism === 'viewpoint') return 'view';
  return null;
}

// Serverele publice Overpass sunt des aglomerate: încercăm pe rând, cu timp lung de așteptare
async function ask(q) {
  let last;
  for (const url of MIRRORS) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'User-Agent': APP_UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: AbortSignal.timeout(170000) });
      const body = await r.text();
      if (!r.ok || body[0] !== '{') throw new Error(new URL(url).hostname + ' HTTP ' + r.status);
      return JSON.parse(body).elements;
    } catch (e) { last = e; console.log('   Overpass:', e.message); }
  }
  throw last;
}

// Locurile sunt obligatorii; traseele de drumeție (o cerere grea) doar dacă serverul le dă
async function overpass(lat, lng, radius) {
  const a = `(around:${radius * 1000},${lat},${lng})`;
  const places = await ask(`[out:json][timeout:150];
(
  nwr${a}["tourism"~"^(zoo|theme_park|attraction|picnic_site|viewpoint|trail_riding_station)$"]["name"];
  nwr${a}["leisure"~"^(water_park|horse_riding|resort|nature_reserve|spa_resort)$"]["name"];
  nwr${a}["amenity"="public_bath"]["name"];
  nwr${a}["landuse"="recreation_ground"]["name"];
  nwr${a}["natural"~"^(cave_entrance|waterfall|peak)$"]["name"];
  nwr${a}["historic"~"^(castle|fort|citadel)$"]["name"];
);
out center tags;`);
  const trails = await ask(`[out:json][timeout:150];relation${a}["route"="hiking"]["name"];out center tags;`).catch(() => []);
  return places.concat(trails);
}

async function build(lat, lng, radius) {
  const osm = [];
  for (const e of await overpass(lat, lng, radius)) {
    const t = e.tags || {}, kind = kindOf(t), c = e.center || e;
    if (!kind || !c.lat) continue;
    const at = [+c.lat.toFixed(5), +c.lon.toFixed(5)];
    osm.push({ id: e.type[0] + e.id, name: t.name, kind, at, km: Math.round(km(lat, lng, ...at)), known: !!(t.wikidata || t.wikipedia || t.website || t['contact:website']) });
  }
  // Din fiecare fel: întâi cele cunoscute (cu site sau articol), apoi cele apropiate; un singur loc cu același nume
  const per = {}, names = new Set(), out = [];
  for (const p of osm.sort((a, b) => (b.known - a.known) || (a.km - b.km))) {
    const n = p.name.toLowerCase();
    if (names.has(n) || (per[p.kind] || 0) >= PER_KIND) continue;
    names.add(n); per[p.kind] = (per[p.kind] || 0) + 1;
    out.push({ id: p.id, name: p.name, kind: p.kind, at: p.at, km: p.km });
  }
  // Locurile de la Discover (Wikidata), cu poză și câteva rânduri din articol
  const wiki = await addPhotos(await addArticles(await candidates(lat, lng, Math.min(radius, 100)), 'en')).catch(e => { console.log('   Wikidata:', e.message); return []; });
  for (const p of wiki) {
    if (names.has(p.title.toLowerCase())) continue;
    names.add(p.title.toLowerCase());
    out.push({ id: p.id, name: p.title, kind: 'wiki-' + p.kind, at: p.at, km: p.km, about: p.text.slice(0, 220), photo: p.photo });
  }
  console.log(`   locuri în ${radius} km: ${out.length} (${wiki.length} din Wikidata)`);
  return out;
}

const familyPlaces = (lat, lng, radius) => kept(`pool1|${lat.toFixed(2)}|${lng.toFixed(2)}|${radius}`, KEEP_DAYS, () => build(lat, lng, radius));

module.exports = { familyPlaces, km };
