// === PREȚURI REALE LA HOTELURI — LiteAPI (Nuitée) ===
// Pentru orașele unde se doarme și care sunt cunoscute înainte de generare (destinația,
// orașele de noapte alese de utilizator în road trip) cerem tarife reale și le dăm modelului:
// distribuția prețurilor pe noapte + câteva hoteluri reale cu preț. Modelul calculează bugetul
// de cazare din ele și propune hoteluri din listă.
// Cheia: LITEAPI_KEY în .env (sand_... = sandbox pentru teste, prod_... = live). Fără cheie: dezactivat.

const API = 'https://api.liteapi.travel/v3.0';
const KEY = process.env.LITEAPI_KEY || '';
const CACHE_TTL = 6 * 60 * 60 * 1000;
const REF_DAYS_AHEAD = 21;   // formularul nu are dată de plecare: folosim o dată de referință
const MAX_TARGETS = 4;
const cache = new Map();     // cheie → { at, value }

const enabled = !!KEY;
const isSandbox = KEY.startsWith('sand_');

const isoDate = (d) => d.toISOString().slice(0, 10);
function addDays(date, n) { const d = new Date(date); d.setUTCDate(d.getUTCDate() + n); return d; }

// Camere: câte 2 adulți pe cameră; copiii (vârstă presupusă 8 ani) intră în prima cameră.
// Până la 2 adulți + 2 copii încap într-o cameră de familie.
function buildOccupancies(adults, children) {
  const rooms = [];
  let a = Math.max(1, adults);
  const kids = Array(Math.max(0, children)).fill(8);
  if (a <= 2 && kids.length <= 2) return [{ adults: a, children: kids }];
  while (a > 0) { const n = Math.min(2, a); rooms.push({ adults: n, children: [] }); a -= n; }
  kids.forEach((age, i) => rooms[i % rooms.length].children.push(age));
  return rooms;
}

async function postJson(url, body, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'X-API-Key': KEY, 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(timer); }
}

const pct = (sorted, p) => sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : null;
const r0 = (x) => (x == null ? null : Math.round(x));

// Tarife pentru un oraș. Întoarce null dacă nu găsește nimic sau dacă sursa nu răspunde.
async function ratesForPlace({ name, lat, lng, country_code }, { checkin, nights, adults, children, radius = 5000 }) {
  const occupancies = buildOccupancies(adults, children);
  const checkout = isoDate(addDays(new Date(checkin + 'T00:00:00Z'), nights));
  const key = [lat.toFixed(2), lng.toFixed(2), checkin, nights, JSON.stringify(occupancies)].join('|');
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL) return hit.value;

  const resp = await postJson(`${API}/hotels/rates`, {
    checkin, checkout, currency: 'EUR', guestNationality: 'RO', occupancies,
    latitude: lat, longitude: lng, radius, limit: 60, maxRatesPerHotel: 1, timeout: 6
  }, 15000);

  const info = new Map((resp.hotels || []).map(h => [h.id, h]));
  const hotels = [];
  for (const h of resp.data || []) {
    const totals = (h.roomTypes || []).map(rt => rt.offerRetailRate && rt.offerRetailRate.amount).filter(x => x > 0);
    if (!totals.length) continue;
    const total = Math.min(...totals);
    const meta = info.get(h.hotelId) || {};
    const rt = (h.roomTypes || []).find(x => x.offerRetailRate && x.offerRetailRate.amount === total) || {};
    const rate = (rt.rates || [])[0] || {};
    hotels.push({
      id: h.hotelId,
      name: meta.name || null,
      stars: meta.stars || null,
      rating: meta.rating || null,
      reviews: meta.review_count || null,
      address: meta.address || null,
      lat: meta.latitude, lng: meta.longitude,
      photo: meta.thumbnail || null,
      room: rate.name || null,
      board: rate.boardName || null,
      refundable: rate.cancellationPolicies ? rate.cancellationPolicies.refundableTag !== 'NRFN' : null,
      total_eur: Math.round(total),
      per_night_eur: Math.round(total / nights)
    });
  }
  if (hotels.length === 0) { cache.set(key, { at: Date.now(), value: null }); return null; }

  const perNight = hotels.map(h => h.per_night_eur).sort((a, b) => a - b);
  const byStars = {};
  for (const s of [2, 3, 4, 5]) {
    const v = hotels.filter(h => (s === 2 ? h.stars > 0 && h.stars <= 2 : Math.round(h.stars) === s)).map(h => h.per_night_eur).sort((a, b) => a - b);
    if (v.length >= 2) byStars[s] = { count: v.length, median: pct(v, 0.5) };
  }

  // Câte 2 hoteluri bine cotate pentru fiecare treaptă (ieftin / obișnuit / scump): dintre cele
  // 5 cu prețul cel mai apropiat de treaptă, cele cu nota cea mai mare. Așa „scump” rămâne în jurul
  // percentilei 80, nu cel mai luxos hotel din oraș.
  const named = hotels.filter(h => h.name);
  const good = named.filter(h => !h.rating || h.rating >= 7.5);
  const pool = good.length >= 6 ? good : named;
  const used = new Set();
  const picks = [];
  [['budget', 0.2], ['mid', 0.5], ['upper', 0.8]].forEach(([tier, p]) => {
    const target = pct(perNight, p);
    const near = pool.filter(h => !used.has(h.id))
      .sort((a, b) => Math.abs(a.per_night_eur - target) - Math.abs(b.per_night_eur - target))
      .slice(0, 5)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0))
      .slice(0, 2)
      .sort((a, b) => a.per_night_eur - b.per_night_eur);
    near.forEach(h => { used.add(h.id); picks.push({ ...h, tier }); });
  });

  const value = {
    place: name, country_code: country_code || null, lat, lng,
    checkin, checkout, nights, occupancies,
    hotels_found: hotels.length,
    per_night_eur: { low: r0(pct(perNight, 0.2)), median: r0(pct(perNight, 0.5)), high: r0(pct(perNight, 0.8)), min: perNight[0], max: perNight[perNight.length - 1] },
    by_stars: byStars,
    options: picks,
    sandbox: !!resp.sandbox
  };
  cache.set(key, { at: Date.now(), value });
  return value;
}

// targets: [{ name, lat, lng, country_code, nights, day_offset }] → rezultate (fără null-uri).
// Nu aruncă niciodată; durează cel mult ~15 s (cererile merg în paralel).
// startDate: data plecării aleasă de utilizator (YYYY-MM-DD) sau null → dată de referință.
async function getHotelRates(targets, { adults, children, startDate }) {
  if (!enabled || !Array.isArray(targets) || targets.length === 0) return [];
  const base = startDate ? new Date(startDate + 'T00:00:00Z') : addDays(new Date(), REF_DAYS_AHEAD);
  const seen = new Set();
  const list = targets.filter(t => {
    if (!t || typeof t.lat !== 'number' || typeof t.lng !== 'number') return false;
    const k = `${t.lat.toFixed(2)},${t.lng.toFixed(2)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, MAX_TARGETS);
  const results = await Promise.allSettled(list.map(t => ratesForPlace(t, {
    checkin: isoDate(addDays(base, t.day_offset || 0)),
    nights: Math.max(1, Math.min(30, t.nights || 1)),
    adults, children
  })));
  const out = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value) out.push({ ...r.value, exact_dates: !!startDate });
    else if (r.status === 'rejected') console.warn(`⚠ LiteAPI ${list[i].name}:`, r.reason && r.reason.message);
  });
  return out;
}

function hotelRatesPromptBlock(rates, currency) {
  if (!rates || rates.length === 0) return '';
  const blocks = rates.map(r => {
    const occ = r.occupancies.map(o => `${o.adults}A${o.children.length ? '+' + o.children.length + 'C' : ''}`).join(', ');
    const stars = Object.entries(r.by_stars).map(([s, v]) => `${s}★ ~${v.median}`).join(', ');
    const opts = r.options.map(h =>
      `   - [${h.tier}] ${h.name}${h.stars ? ` (${h.stars}★` : ' ('}${h.rating ? `, rating ${h.rating}/10` : ''})${h.address ? `, ${h.address}` : ''}: ${h.per_night_eur} EUR/night${h.board && h.board !== 'Room Only' ? `, ${h.board}` : ''}`
    ).join('\n');
    return `• ${r.place}: ${r.hotels_found} hotels with availability (check-in ${r.checkin}, ${r.nights} night${r.nights > 1 ? 's' : ''}, rooms: ${occ}). Price per night for the whole group, taxes included: cheap ~${r.per_night_eur.low}, typical ~${r.per_night_eur.median}, upscale ~${r.per_night_eur.high} EUR (range ${r.per_night_eur.min}-${r.per_night_eur.max})${stars ? `; by stars: ${stars}` : ''}.
   Real hotels:
${opts}`;
  }).join('\n');
  const exact = rates.every(r => r.exact_dates);
  return `

REAL HOTEL RATES — live availability (LiteAPI), ${exact
    ? 'for the user\'s actual travel dates'
    : `for a sample check-in date ${REF_DAYS_AHEAD} days from today (the user gave no dates; real prices change with dates and season)`}:
${blocks}
For these places: base budget.breakdown.lodging on these real rates (low tier ≈ cheap, medium ≈ typical, high/generous ≈ upscale), converted to ${currency}, for the number of nights actually spent there. In the "lodging" category for these cities, recommend hotels FROM THIS LIST (real names, their price per night). In the lodging note, say briefly that the prices are real current hotel rates ${exact ? 'for the chosen dates' : 'for a sample date and vary with dates'}. For other overnight places not listed here, estimate as usual.`;
}

module.exports = { getHotelRates, hotelRatesPromptBlock, hotelRatesEnabled: enabled, hotelRatesSandbox: isSandbox, buildOccupancies, REF_DAYS_AHEAD };
