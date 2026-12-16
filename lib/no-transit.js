// Traseele cu mașina nu tranzitează Ucraina (război) și Rusia (viză, granițe închise): se trece pe acolo doar
// dacă plecarea, destinația sau o oprire aleasă e în țara respectivă. Serverul public OSRM nu știe să evite
// o țară, deci verificăm traseul primit și, dacă intră acolo, îl refacem prin orașe de ocolire.
// Granițe: Natural Earth 1:10m (domeniu public).
const BORDERS = Object.entries(require('./no-transit-borders.json')).flatMap(([cc, rings]) => rings.map(ring => {
  const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
  return { cc, ring, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}));

// 'UA', 'RU' sau null (precizie 1-2 km lângă graniță)
function noTransitCountryAt(lng, lat) {
  for (const b of BORDERS) {
    if (lng < b.x0 || lng > b.x1 || lat < b.y0 || lat > b.y1) continue;
    let inside = false;
    for (let i = 0, j = b.ring.length - 1; i < b.ring.length; j = i++) {
      const [xi, yi] = b.ring[i], [xj, yj] = b.ring[j];
      if ((yi > lat) !== (yj > lat) && lng < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return b.cc;
  }
  return null;
}

const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.32 * Math.cos((a[1] + b[1]) * Math.PI / 360), (a[1] - b[1]) * 110.57);

// Traseul ([lng, lat][]) tranzitează o țară care nu e în `allowed` (coduri ISO)? Sub 5 km = drum pe lângă graniță sau imprecizia hărții.
function crossesNoTransit(geometry, allowed = []) {
  let inside = 0, last = null;
  for (const p of geometry || []) {
    if (!last) { last = p; continue; }
    const d = km(last, p);
    if (d < 1) continue;
    const cc = noTransitCountryAt(p[0], p[1]);
    if (cc && !allowed.includes(cc)) inside += d;
    if (inside > 5) return true;
    last = p;
  }
  return false;
}

const SATU_MARE = [22.8795, 47.7921], KOSICE = [21.2611, 48.7164], SUWALKI = [22.9308, 54.1115];
const TALLINN = [24.7536, 59.437], HELSINKI = [24.9384, 60.1699];
const MACIN = [28.1426, 45.2456], IASI = [27.5879, 47.1569];
const RIGA = [24.1052, 56.9496];
const DETOURS = [[RIGA, SUWALKI, KOSICE, SATU_MARE], [MACIN], [SATU_MARE], [KOSICE], [SUWALKI], [SATU_MARE, KOSICE], [SATU_MARE, KOSICE, SUWALKI], [IASI, SATU_MARE, KOSICE, SUWALKI], [TALLINN, HELSINKI]];

// Orașele de ocolire pentru o etapă A → B: cel mai scurt traseu fără tranzit interzis.
// route(coords) întoarce { geometry, distanceKm } sau null. null = nu există ocolire.
async function findDetour(a, b, route, allowed = []) {
  let best = null;
  for (const set of DETOURS) {
    const via = km(a, set[0]) <= km(a, set[set.length - 1]) ? set : [...set].reverse();
    const points = [a, ...via, b];
    const atLeast = points.slice(1).reduce((s, p, i) => s + km(points[i], p), 0);
    if (best && atLeast >= best.distanceKm) continue; // nici în linie dreaptă n-ar fi mai scurt
    const r = await route(points);
    if (r && !crossesNoTransit(r.geometry, allowed) && (!best || r.distanceKm < best.distanceKm)) best = { via, distanceKm: r.distanceKm };
  }
  return best && best.via;
}

module.exports = { noTransitCountryAt, crossesNoTransit, findDetour };
