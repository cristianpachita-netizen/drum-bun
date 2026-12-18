// Geoapify: towns, place names, countries and places near a point, when GEOAPIFY_KEY is set.
// Its free plan allows commercial use and keeping results (we keep them in the cache), with "Powered by Geoapify" shown.
// Every function throws on a network or HTTP error, so the caller can fall back to the free OpenStreetMap servers.
const BASE = 'https://api.geoapify.com';
const on = () => !!process.env.GEOAPIFY_KEY;

async function get(path, params, ms = 15000) {
  const q = new URLSearchParams({ ...params, apiKey: process.env.GEOAPIFY_KEY });
  const r = await fetch(`${BASE}${path}?${q}`, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`Geoapify ${path} HTTP ${r.status}`);
  return r.json();
}

const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const TYPE_RANK = { city: 3, locality: 2, suburb: 1, district: 1, amenity: 1, county: 0.5, state: 0, postcode: -2, street: -1, building: -1 };

// The same result shape as the server's Nominatim geocode(): { display_name, lat, lng, country_code, country, city, type }
async function geocode(query, biasNear, country) {
  const params = { text: query, limit: '5', format: 'json', lang: 'en' };
  const cc = typeof country === 'string' ? country.toLowerCase() : Array.isArray(country) ? country.join(',').toLowerCase() : '';
  if (cc) params.filter = 'countrycode:' + cc;
  if (biasNear && typeof biasNear.lat === 'number') params.bias = `proximity:${biasNear.lng},${biasNear.lat}`;
  const list = (await get('/v1/geocode/search', params)).results || [];
  if (!list.length) return null;
  const wanted = plain(String(query).split(',')[0]);
  const best = list.map(x => {
    const own = plain(x.name || x.city || ''), words = new Set(own.split(' '));
    const named = wanted && (own === wanted || wanted.split(' ').every(w => words.has(w))) ? 1.5 : 0;
    return { x, score: (x.rank.importance || 0) + (x.rank.confidence || 0) + named + (TYPE_RANK[x.result_type] || 0) * 0.3 };
  }).sort((a, b) => b.score - a.score)[0].x;
  if ((best.rank.confidence || 0) < 0.5) return null;
  const name = best.name || best.city || best.formatted.split(',')[0];
  return {
    query, display_name: [name, best.state, best.country].filter((v, i, a) => v && a.indexOf(v) === i).join(', '),
    lat: best.lat, lng: best.lon, type: best.result_type,
    country_code: String(best.country_code || '').toUpperCase(), country: best.country, city: best.city || name
  };
}

// Is a place with this name on the map, in this box and country? true / false
async function named(name, box, cc) {
  const x = ((await get('/v1/geocode/search', { text: name, filter: `rect:${box.join(',')}|countrycode:${cc.toLowerCase()}`, limit: '1', format: 'json', lang: 'en' }, 10000)).results || [])[0];
  return !!x && (x.rank.confidence || 0) >= 0.8 && !['postcode', 'state', 'country'].includes(x.result_type);
}

// Country code at a point, upper case; null when the point is in no country (the sea)
async function countryAt(lat, lng) {
  const x = ((await get('/v1/geocode/reverse', { lat, lon: lng, format: 'json' }, 10000)).results || [])[0];
  return x && x.country_code ? x.country_code.toUpperCase() : null;
}

// Named places near a point, as Overpass-like elements { center, tags } with the original OpenStreetMap tags,
// so the same rules (kind of place, closed, signs that it works) apply to them. One call per group of categories.
async function near(lat, lng, radiusKm, groups, limit) {
  const all = await Promise.all(groups.map(categories => get('/v2/places', {
    categories, filter: `circle:${lng},${lat},${Math.round(radiusKm * 1000)}`, bias: `proximity:${lng},${lat}`, conditions: 'named', limit: String(limit)
  }, 30000)));
  const seen = new Set(), out = [];
  for (const f of all.flatMap(j => j.features || [])) {
    const p = f.properties, raw = (p.datasource && p.datasource.raw) || {}, id = p.place_id;
    if (seen.has(id)) continue;
    seen.add(id);
    const tags = { ...raw, name: raw.name || p.name };
    if (!tags.name) continue;
    out.push({ type: String(raw.osm_type || 'g'), id: raw.osm_id || id, center: { lat: p.lat, lon: p.lon }, tags });
  }
  return out;
}

module.exports = { on, geocode, named, countryAt, near };

// The geocode to use: Geoapify when there is a key, else (or when Geoapify fails) the given Nominatim one,
// waiting its turn in the shared queue (Nominatim allows one request a second).
function geocodeWith(nominatimGeocode) {
  const { turn } = require('./nominatim-queue');
  const slow = async (q, b, c) => { await turn(); return nominatimGeocode(q, b, c); };
  return (q, b, c) => on() ? geocode(q, b, c).catch(e => { console.log('   Geoapify oraș:', e.message); return slow(q, b, c); }) : slow(q, b, c);
}
module.exports.geocodeWith = geocodeWith;
