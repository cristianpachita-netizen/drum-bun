// Places we know are closed for good or for a long time, which the free maps still list (OpenStreetMap, Wikidata).
// The list is lib/closed-places.json: add a place with its names, a point and a radius in km, and a source.
// It is read at start, so a change needs a restart.
const LIST = require('./closed-places.json');

const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const ENTRIES = LIST.map(e => ({ ...e, keys: e.names.map(plain).filter(Boolean) }));

function km(a, b, c, d) {
  const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

// true when the name is exactly one of a closed place's names (accents, case and punctuation aside) and the point, if known, is near it.
// Exact names only, so a "Zoo Timișoara Bistro" is not taken for the zoo.
function isClosed(name, at) {
  const n = plain(name);
  if (!n) return false;
  return ENTRIES.some(e => e.keys.includes(n) && (!at || !e.at || km(at[0], at[1], e.at[0], e.at[1]) <= e.km));
}

module.exports = { isClosed };
