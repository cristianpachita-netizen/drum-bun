// === NIVELURI DE PREȚ PE ȚĂRI — Eurostat (gratuit, oficial) ===
// Două seturi de date, combinate:
//  1. prc_ppp_ind (anual): cât de scumpă e fiecare țară față de media UE (UE-27 = 100)
//     pentru restaurante și hoteluri, alimente și servicii de transport (bilete).
//  2. prc_hicp_minr (lunar): cu cât au crescut prețurile de atunci până în luna cea mai recentă
//     (restaurante, cazare, alimente, transport de persoane).
// Modelul primește aceste cifre în prompt și își calibrează estimările de buget pe ele,
// în loc să ghicească prețuri care pot fi vechi de 1-2 ani.
// Cache: în memorie 24h + pe disc (data/eurostat-prices.json), folosit și când Eurostat nu răspunde.

const fs = require('fs');
const { APP_UA } = require('./app-ua');
const path = require('path');

const API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';
const CACHE_FILE = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'eurostat-prices.json');
const CACHE_TTL = 24 * 60 * 60 * 1000;          // datele se schimbă lunar
const RETRY_AFTER_FAIL = 30 * 60 * 1000;

// Categoria din nivelul de preț (PLI) → categoria din indicele lunar (HICP, COICOP 2018)
const PLI_CATS = { A0111: 'restaurants_hotels', A0101: 'food', A010703: 'transport_services' };
const HICP_CATS = { CP1111: 'restaurants', CP112: 'accommodation', CP01: 'food', CP073: 'transport_services' };
const GEO_ALIAS = { EL: 'GR', UK: 'GB' };
// Țări fără euro: indicele lunar e în moneda locală, așa că îl trecem în euro cu cursul mediu lunar
// (altfel Turcia ar apărea cu +90%, deși în euro scumpirea e mult mai mică).
const LOCAL_CURRENCY = {
  CZ: 'CZK', DK: 'DKK', HU: 'HUF', PL: 'PLN', RO: 'RON', SE: 'SEK', IS: 'ISK', NO: 'NOK',
  CH: 'CHF', TR: 'TRY', RS: 'RSD', AL: 'ALL', MK: 'MKD', BA: 'BAM', GB: 'GBP'
};
const EU = 'EU27_2020';

const cache = { data: null, fetchedAt: 0, failedAt: 0, pending: null };

async function fetchJson(url, ms = 60000, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctrl.signal, headers: { 'Accept': 'application/json', 'User-Agent': APP_UA } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      lastErr = e;
      if (i < tries - 1) await new Promise(res => setTimeout(res, 2000 * (i + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

// JSON-stat → listă de { dim1: cod, dim2: cod, ..., value }
function flattenJsonStat(js) {
  const ids = js.id, sizes = js.size;
  const codesByDim = ids.map(d => {
    const idx = js.dimension[d].category.index;
    const arr = [];
    for (const [code, pos] of Object.entries(idx)) arr[pos] = code;
    return arr;
  });
  const out = [];
  for (const [flat, value] of Object.entries(js.value || {})) {
    if (value == null) continue;
    let rest = Number(flat);
    const row = { value };
    for (let d = ids.length - 1; d >= 0; d--) {
      row[ids[d]] = codesByDim[d][rest % sizes[d]];
      rest = Math.floor(rest / sizes[d]);
    }
    out.push(row);
  }
  return out;
}

const qs = (params) => Object.entries(params)
  .flatMap(([k, v]) => (Array.isArray(v) ? v : [v]).map(x => `${k}=${encodeURIComponent(x)}`))
  .join('&');

async function loadEurostatPrices() {
  // 1. Niveluri de preț: ultimii 3 ani, ca să avem și țările care publică mai târziu
  const pliJs = await fetchJson(`${API}/prc_ppp_ind?${qs({
    format: 'JSON', lang: 'en', na_item: 'PLI_EU27_2020', ppp_cat: Object.keys(PLI_CATS), lastTimePeriod: 3
  })}`);
  const pli = {}; // cc → cat → { year, value }
  let pliYear = 0;
  for (const r of flattenJsonStat(pliJs)) {
    if (!/^[A-Z]{2}$/.test(r.geo)) continue;
    const cc = GEO_ALIAS[r.geo] || r.geo;
    const cat = PLI_CATS[r.ppp_cat];
    const year = Number(r.time);
    pli[cc] = pli[cc] || {};
    if (!pli[cc][cat] || pli[cc][cat].year < year) pli[cc][cat] = { year, value: r.value };
    if (year > pliYear) pliYear = year;
  }
  if (!pliYear) throw new Error('prc_ppp_ind: no data');

  // 2. Indicele lunar al prețurilor, de la începutul anului de referință până azi
  const baseYear = pliYear - 2; // acoperă și țările cu nivel de preț mai vechi
  const hicpJs = await fetchJson(`${API}/prc_hicp_minr?${qs({
    format: 'JSON', lang: 'en', unit: 'I25', coicop18: Object.keys(HICP_CATS), sinceTimePeriod: `${baseYear}-01`
  })}`);
  const series = {}; // cc → cat → { 'YYYY-MM': index }
  let latestMonth = '';
  for (const r of flattenJsonStat(hicpJs)) {
    const geo = r.geo === EU ? 'EU' : r.geo;
    if (geo !== 'EU' && !/^[A-Z]{2}$/.test(geo)) continue;
    const cc = GEO_ALIAS[geo] || geo;
    const cat = HICP_CATS[r.coicop18];
    series[cc] = series[cc] || {};
    series[cc][cat] = series[cc][cat] || {};
    series[cc][cat][r.time] = r.value;
    if (r.time > latestMonth) latestMonth = r.time;
  }

  // 3. Cursul mediu lunar (unități de monedă locală pentru 1 EUR)
  const fx = {}; // valută → { 'YYYY-MM': curs }
  try {
    const fxJs = await fetchJson(`${API}/ert_bil_eur_m?${qs({
      format: 'JSON', lang: 'en', statinfo: 'AVG', unit: 'NAC',
      currency: [...new Set(Object.values(LOCAL_CURRENCY))], sinceTimePeriod: `${baseYear}-01`
    })}`);
    for (const r of flattenJsonStat(fxJs)) {
      fx[r.currency] = fx[r.currency] || {};
      fx[r.currency][r.time] = r.value;
    }
  } catch (e) {
    console.warn('⚠ Eurostat exchange rates unavailable:', e.message);
  }

  const yearAvg = (s, year) => {
    const vals = Object.entries(s).filter(([m]) => m.startsWith(`${year}-`)).map(([, v]) => v);
    return vals.length >= 6 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };

  // Creșterea prețurilor în EURO (%) de la media anului `year` până la ultima lună publicată.
  // Pentru țările fără euro: scumpirea în moneda locală × (curs atunci / curs acum).
  const changeSince = (cc, cat, year) => {
    const s = series[cc] && series[cc][cat];
    if (!s) return null;
    const base = yearAvg(s, year);
    if (base == null) return null;
    const months = Object.keys(s).sort();
    const last = months[months.length - 1];
    if (last < `${year + 1}-01`) return null;
    let ratio = s[last] / base;
    const cur = LOCAL_CURRENCY[cc];
    if (cur) {
      const f = fx[cur];
      const fxBase = f && yearAvg(f, year);
      const fxNow = f && (f[last] ?? f[Object.keys(f).sort().pop()]);
      if (!fxBase || !fxNow) return null; // fără curs nu putem spune cât e în euro
      ratio *= fxBase / fxNow;
    }
    return { pct: Math.round((ratio - 1) * 1000) / 10, month: last };
  };

  const countries = {};
  for (const [cc, cats] of Object.entries(pli)) {
    const c = { cc };
    for (const [cat, { year, value }] of Object.entries(cats)) c[cat] = { level: Math.round(value), year };
    const rhYear = cats.restaurants_hotels && cats.restaurants_hotels.year;
    if (rhYear) {
      c.restaurants_change = changeSince(cc, 'restaurants', rhYear);
      c.accommodation_change = changeSince(cc, 'accommodation', rhYear);
    }
    if (cats.food) c.food_change = changeSince(cc, 'food', cats.food.year);
    if (cats.transport_services) c.transport_change = changeSince(cc, 'transport_services', cats.transport_services.year);
    countries[cc] = c;
  }

  return {
    pli_year: pliYear,
    latest_month: latestMonth || null,
    eu_change: {
      restaurants: changeSince('EU', 'restaurants', pliYear),
      accommodation: changeSince('EU', 'accommodation', pliYear)
    },
    countries,
    source: {
      name: 'Eurostat — price level indices (prc_ppp_ind) + HICP monthly (prc_hicp_minr)',
      url: 'https://ec.europa.eu/eurostat/web/purchasing-power-parities',
      license: 'CC BY 4.0'
    },
    fetched_at: new Date().toISOString()
  };
}

function readDiskCache() {
  try {
    const d = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    return d && d.countries ? d : null;
  } catch (_) { return null; }
}

function writeDiskCache(d) {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(d));
  } catch (e) { console.warn('⚠ Eurostat cache write failed:', e.message); }
}

// Nu aruncă niciodată: întoarce datele (proaspete, din cache sau de pe disc) sau null.
async function getEurostatPrices() {
  const now = Date.now();
  if (!cache.data) {
    const disk = readDiskCache();
    if (disk) { cache.data = disk; cache.fetchedAt = Date.parse(disk.fetched_at) || 0; }
  }
  if (cache.data && now - cache.fetchedAt < CACHE_TTL) return cache.data;
  if (now - cache.failedAt < RETRY_AFTER_FAIL) return cache.data;
  if (!cache.pending) {
    cache.pending = loadEurostatPrices()
      .then(d => { cache.data = d; cache.fetchedAt = Date.now(); writeDiskCache(d); return d; })
      .catch(e => {
        console.warn('⚠ Eurostat prices load failed:', e.message, cache.data ? '(folosesc copia salvată)' : '');
        cache.failedAt = Date.now();
        return cache.data;
      })
      .finally(() => { cache.pending = null; });
  }
  // Dacă avem o copie (chiar veche), nu ținem planul în loc cât se descarcă cea nouă.
  return cache.data || cache.pending;
}

const fmtPct = (ch) => (ch && ch.pct != null ? `${ch.pct >= 0 ? '+' : ''}${ch.pct}%` : null);

// Text pentru prompt: un rând compact pe țară.
function costOfLivingPromptBlock(d) {
  if (!d || !d.countries) return '';
  const rows = Object.values(d.countries)
    .sort((a, b) => a.cc.localeCompare(b.cc))
    .map(c => {
      const parts = [];
      if (c.restaurants_hotels) {
        const ch = [fmtPct(c.restaurants_change) && `restaurants ${fmtPct(c.restaurants_change)}`,
                    fmtPct(c.accommodation_change) && `lodging ${fmtPct(c.accommodation_change)}`].filter(Boolean);
        parts.push(`eat+sleep ${c.restaurants_hotels.level}${ch.length ? ` (${ch.join(', ')})` : ''}`);
      }
      if (c.food) parts.push(`groceries ${c.food.level}${fmtPct(c.food_change) ? ` (${fmtPct(c.food_change)})` : ''}`);
      if (c.transport_services) parts.push(`transport tickets ${c.transport_services.level}${fmtPct(c.transport_change) ? ` (${fmtPct(c.transport_change)})` : ''}`);
      return parts.length ? `${c.cc}: ${parts.join(', ')}` : null;
    })
    .filter(Boolean);
  if (rows.length === 0) return '';
  const euR = fmtPct(d.eu_change && d.eu_change.restaurants);
  const euA = fmtPct(d.eu_change && d.eu_change.accommodation);
  return `

OFFICIAL PRICE LEVELS BY COUNTRY — Eurostat. Number = price level vs EU-27 average = 100 (${d.pli_year} price surveys; most recent year available per country). In brackets: how much prices rose IN EURO from that year's average up to ${d.latest_month || 'the latest month'} (monthly HICP; for non-euro countries, local inflation combined with the exchange-rate change).${euR || euA ? ` EU-wide since ${d.pli_year}: restaurants ${euR || '?'}, lodging ${euA || '?'}.` : ''}
${rows.join(' | ')}
Use these to calibrate budget.breakdown.food, budget.breakdown.lodging, budget.breakdown.activities, local transport and every price you give for restaurants and hotels: a country at 60 costs ~40% less than the EU average, one at 140 ~40% more; and apply the price rise in brackets — your own knowledge of prices may be 1-2 years old. Big capitals and tourist hotspots sit above their national average, small towns below. Countries not listed: use your best current estimate. In the food and lodging notes, say briefly that the estimates follow official Eurostat price levels updated to ${d.latest_month || 'recent months'}.`;
}

// Valorile pentru țările de pe traseu (pentru răspuns / afișare).
function buildCostInfo(d, codes) {
  if (!d || !d.countries) return null;
  const seen = new Set();
  const countries = [];
  for (const raw of codes) {
    let cc = String(raw || '').trim().toUpperCase();
    cc = GEO_ALIAS[cc] || cc;
    if (!/^[A-Z]{2}$/.test(cc) || seen.has(cc)) continue;
    seen.add(cc);
    countries.push(d.countries[cc] ? { ...d.countries[cc] } : { cc, missing: true });
  }
  return { pli_year: d.pli_year, latest_month: d.latest_month, source: d.source, fetched_at: d.fetched_at, countries };
}

module.exports = { getEurostatPrices, costOfLivingPromptBlock, buildCostInfo, loadEurostatPrices };
