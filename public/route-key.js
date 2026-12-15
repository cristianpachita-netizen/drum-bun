// Comun pentru browser și server: țările acceptate și „cheia” unei rute.
// Un plan plătit pentru o rută mai poate fi refăcut gratuit de câteva ori (copii uitați, alt combustibil, alte date),
// dar numai pe aceeași rută: aceeași cheie. Butonul și serverul trebuie să calculeze cheia identic.
(function (root) {
// Țările europene în care căutăm localitățile (ISO 3166-1 alpha-2)
const COUNTRIES = [
  'AD','AL','AT','BA','BE','BG','CH','CY','CZ','DE','DK','EE','ES','FI','FR','GB','GR','HR','HU','IE','IS','IT',
  'LI','LT','LU','LV','MC','MD','ME','MK','MT','NL','NO','PL','PT','RO','RS','SE','SI','SK','SM','TR','UA','VA','XK'
];
const LANGS = ['en','ro','bg','hr','cs','da','nl','et','fi','fr','de','el','hu','ga','it','lv','lt','mt','pl','pt','sk','sl','es','sv'];

const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const nameCache = {};
function countryNames(cc) {
  if (!nameCache[cc]) {
    nameCache[cc] = new Set(LANGS.map(l => {
      try { return norm(new Intl.DisplayNames([l], { type: 'region' }).of(cc)); } catch (e) { return ''; }
    }).filter(Boolean));
  }
  return nameCache[cc];
}

const countryCode = (c) => {
  const cc = String(c || '').trim().toUpperCase();
  return COUNTRIES.includes(cc) ? cc : null;
};

// „Arad, România” + RO și „arad” + RO sunt același loc
function placeKey(place, country) {
  const cc = countryCode(country);
  const parts = String(place || '').split(',').map(norm).filter(Boolean);
  if (cc && parts.length > 1 && countryNames(cc).has(parts[parts.length - 1])) parts.pop();
  return parts.length && cc ? parts.join(' ') + '@' + cc : null;
}

// Primește corpul cererii /api/generate-plan. null = ruta nu e completă.
function routeKey(b) {
  if (!b) return null;
  const from = placeKey(b.from, b.from_country);
  if (!from) return null;
  if (b.mode !== 'route') return [b.mode === 'citybreak' ? 'citybreak' : 'around', from].join('|');
  if (b.trip_structure === 'roadtrip') {
    // La road trip opririle sunt chiar ruta
    const stops = [b.outbound, b.inbound].flatMap(s => (s && Array.isArray(s.waypoints)) ? s.waypoints : []).map(norm).filter(Boolean);
    return ['roadtrip', from, ...stops].join('|');
  }
  const to = placeKey(b.to, b.to_country);
  return to ? ['route', from, to].join('|') : null;
}

const api = { COUNTRIES, countryCode, routeKey };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.DrumBunRoute = api;
})(typeof window !== 'undefined' ? window : globalThis);
