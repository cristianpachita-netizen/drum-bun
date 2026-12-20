// === VINIETE ȘI TAXE DE DRUM (autoturism ≤ 3,5 t) ===
// Textele (nume, note) sunt în engleză: merg în promptul lui Claude și în tooltip.
// Prețuri oficiale ale operatorilor naționali, verificate pe 14.12.2026 prin ghidul
// https://www.fuel-prices.eu/vignette/ (surse: ASFINAG, DARS, FOCBS, SFDI, NDS, Útdíj, CNAIR, BG TOLL, ASD).
// ACTUALIZARE: o dată pe an (decembrie/ianuarie). Ce se știe deja pentru 2027 e trecut cu `from`.

const CHECKED = '2026-12-14';

// days: câte zile acoperă (365 = un an). from: de la ce dată se aplică prețul (prețurile noi stau primele).
const VIGNETTES = {
  AT: {
    name: 'Vignette (digital)', currency: 'EUR', url: 'https://shop.asfinag.at',
    note: 'Tunnels and Alpine routes (e.g. Brenner A13, Tauern, Karawanken) have a separate section toll.',
    tariffs: [
      { from: '2027-01-01', products: [{ days: 1, price: 9.80 }, { days: 10, price: 13.00 }, { days: 60, price: 32.60 }, { days: 365, price: 108.90 }] },
      { from: '2025-12-01', products: [{ days: 1, price: 9.60 }, { days: 10, price: 12.80 }, { days: 60, price: 32.00 }, { days: 365, price: 106.80 }] }
    ]
  },
  SI: {
    name: 'e-vinjeta', currency: 'EUR', url: 'https://evinjeta.dars.si', checked: '2026-12-20', // fără prețuri 2027 anunțate la verificare
    note: 'The Karavanke tunnel toll is paid separately.',
    tariffs: [{ from: '2026-01-01', products: [{ days: 7, price: 16.00 }, { days: 30, price: 32.00 }, { days: 365, price: 117.50 }] }]
  },
  CH: {
    name: 'Vignette (annual only)', currency: 'CHF', url: 'https://via.admin.ch',
    note: 'Sold only as an annual vignette; the 2027 one is valid until 31 Jan 2028.',
    tariffs: [{ from: '2026-01-01', products: [{ days: 365, price: 40 }] }]
  },
  CZ: {
    name: 'dálniční známka (e-vignette)', currency: 'CZK', url: 'https://edalnice.gov.cz', checked: '2026-12-20', // fără prețuri 2027 anunțate la verificare
    tariffs: [{ from: '2026-01-01', products: [{ days: 1, price: 230 }, { days: 10, price: 300 }, { days: 30, price: 480 }, { days: 365, price: 2570 }] }]
  },
  SK: {
    name: 'e-známka', currency: 'EUR', url: 'https://eznamka.sk', checked: '2026-12-20', // fără prețuri 2027 anunțate la verificare
    tariffs: [{ from: '2026-01-01', products: [{ days: 1, price: 8.10 }, { days: 10, price: 10.80 }, { days: 30, price: 17.10 }, { days: 365, price: 90.00 }] }]
  },
  HU: {
    name: 'e-matrica (D1)', currency: 'HUF', url: 'https://nemzetiutdij.hu',
    tariffs: [
      { from: '2027-01-01', products: [{ days: 1, price: 5630 }, { days: 10, price: 6990 }, { days: 30, price: 11320 }, { days: 365, price: 62560 }] },
      { from: '2026-01-01', products: [{ days: 1, price: 5550 }, { days: 10, price: 6900 }, { days: 30, price: 11170 }, { days: 365, price: 61760 }] }
    ]
  },
  RO: {
    name: 'rovinieta', currency: 'RON', url: 'https://www.etoll.ro',
    note: 'Price for a Euro 6 car; older cars pay more, electric cars less. Romania charges no bridge tolls since 1 Oct 2026 (Giurgiu, Fetești–Cernavodă); the Bulgarian side still charges a few euros at Ruse and Vidin when entering Romania.',
    tariffs: [{ from: '2026-10-01', products: [{ days: 1, price: 22 }, { days: 10, price: 30 }, { days: 30, price: 48 }, { days: 60, price: 76 }, { days: 365, price: 254 }] }]
  },
  BG: {
    name: 'e-vignette (e-винетка)', currency: 'EUR', url: 'https://web.bgtoll.bg',
    tariffs: [{ from: '2026-08-01', products: [{ days: 1, price: 5.30 }, { days: 7, price: 10.00 }, { days: 30, price: 19.90 }, { days: 90, price: 35.90 }, { days: 365, price: 64.50 }] }]
  },
  MD: {
    name: 'vinieta (foreign-registered cars)', currency: 'EUR', url: null,
    note: 'Paid in Moldovan lei at the daily BNM exchange rate.',
    tariffs: [{ from: '2026-01-01', products: [{ days: 7, price: 4.00 }, { days: 15, price: 8.00 }, { days: 30, price: 16.00 }, { days: 90, price: 45.00 }, { days: 180, price: 85.00 }, { days: 365, price: 180.00 }] }]
  }
};

// Țări cu taxă pe distanță sau pe secțiune (la barieră / electronic), nu vinietă
const DISTANCE_TOLLS = {
  FR: 'péage on motorways (about 7–10 € per 100 km)',
  IT: 'pedaggio on motorways (about 6–8 € per 100 km)',
  ES: 'peaje only on some motorways (AP); most autovías are free',
  PT: 'portagens, many electronic-only (register the plate or rent a device)',
  HR: 'cestarina by distance (barrier-free electronic Crolibertas system from 1 Mar 2027)',
  PL: 'tolls only on some motorway sections (A1, A2, A4), partly via the e-TOLL app',
  GR: 'diodia at toll stations on motorways',
  RS: 'putarina by distance at toll stations',
  MK: 'tolls at motorway toll stations',
  TR: 'electronic HGS toll on motorways and bridges',
  NO: 'electronic bompenger (AutoPASS) on roads, tunnels and bridges',
  IE: 'tolls on a few sections (incl. electronic M50 Dublin)',
  GB: 'Dartford Crossing and M6 Toll; other motorways free',
  ME: 'toll only for the Sozina tunnel',
  BA: 'tolls at motorway toll stations',
  AL: 'toll only on the Milot–Morina road'
};

// Fără taxă pentru autoturisme pe autostrăzi (eventual poduri/tuneluri)
const FREE = {
  DE: 'free for cars', NL: 'free (2 tolled tunnels)', LU: 'free',
  BE: 'free (digital vignette planned from 1 May 2027)', EE: 'free', LV: 'free for cars',
  LT: 'free for cars', FI: 'free', DK: 'free; Storebælt and Øresund bridges are tolled',
  SE: 'free; Øresund and some bridges are tolled', CY: 'free', MT: 'free'
};

const ALIAS = { UK: 'GB', EL: 'GR' };

function tariffsAt(v, date) {
  return (v.tariffs.find(t => t.from <= date) || v.tariffs[v.tariffs.length - 1]).products;
}

// Cea mai ieftină vinietă care acoperă `days` zile începând cu `date` (YYYY-MM-DD).
function bestVignette(cc, days, date) {
  cc = ALIAS[cc] || cc;
  const v = VIGNETTES[cc];
  if (!v) return null;
  const products = tariffsAt(v, date);
  const fits = products.filter(p => p.days >= days).sort((a, b) => a.price - b.price);
  // Dacă niciun produs nu acoperă toată perioada (ex. 6 luni), combinăm cel mai lung produs
  const pick = fits[0] || products[products.length - 1];
  const count = fits[0] ? 1 : Math.ceil(days / pick.days);
  return { cc, name: v.name, currency: v.currency, days: pick.days, price: pick.price, count, total: Math.round(pick.price * count * 100) / 100, url: v.url, note: v.note || null };
}

// Informația pentru o țară: vinietă, taxă pe distanță sau gratuit.
function roadChargeInfo(cc, days, date) {
  cc = ALIAS[cc] || cc;
  const vig = bestVignette(cc, days, date);
  if (vig) return { type: 'vignette', ...vig };
  if (DISTANCE_TOLLS[cc]) return { type: 'distance', cc, note: DISTANCE_TOLLS[cc] };
  if (FREE[cc]) return { type: 'free', cc, note: FREE[cc] };
  return null;
}

const daysLabel = (d) => (d === 365 ? '1 year' : d === 1 ? '1 day' : `${d} days`);

// Text pentru prompt: toate țările cu vinietă (prețul ales pentru durata călătoriei + toate produsele)
// și lista țărilor cu taxă pe distanță / gratuite.
function vignettePromptBlock(tripDays, startDate) {
  const days = Math.max(1, tripDays || 1);
  const rows = Object.keys(VIGNETTES).map(cc => {
    const v = VIGNETTES[cc];
    const all = tariffsAt(v, startDate).map(p => `${daysLabel(p.days)} ${p.price} ${v.currency}`).join(', ');
    const best = bestVignette(cc, days, startDate);
    return `${cc} "${v.name}": ${all} → for this ${days}-day trip: ${best.count > 1 ? best.count + '× ' : ''}${daysLabel(best.days)} = ${best.total} ${v.currency}${v.note ? ` (${v.note})` : ''}`;
  });
  return `

OFFICIAL MOTORWAY VIGNETTE PRICES — passenger car ≤ 3.5 t, valid for a trip starting ${startDate} (official road operators, checked ${CHECKED}):
${rows.join('\n')}
Distance-based tolls instead of a vignette: ${Object.entries(DISTANCE_TOLLS).map(([cc, n]) => `${cc} (${n})`).join('; ')}.
No motorway charge for cars: ${Object.entries(FREE).map(([cc, n]) => `${cc} (${n})`).join('; ')}.
Use these EXACT vignette prices (converted to the budget currency) in budget.breakdown.other for every vignette country the route really drives through on motorways; use the product indicated for the trip length. Call each vignette by its official name above (e.g. Hungary = "e-matrica", not "rovinieta"). Estimate distance tolls for the km actually driven. List the vignettes and tolls in the "other" note.`;
}

module.exports = { VIGNETTES, DISTANCE_TOLLS, FREE, bestVignette, roadChargeInfo, vignettePromptBlock, VIGNETTES_CHECKED: CHECKED };
