// Pagini publice de trasee cu mașina, în română: /ro/trasee și /ro/trasee/<traseu>-cu-masina.
// Textul e în route-content.js; carburantul și vinietele se calculează la fiecare afișare, din aceleași surse ca planurile.
const express = require('express');
const ROUTES = require('./route-content');
const DATA = require('./route-pages-data.json');
const { roadChargeInfo, VIGNETTES_CHECKED } = require('./vignettes');

const SITE = (process.env.PUBLIC_URL || 'https://drum-bun.eu').replace(/\/$/, '');
const BASE = '/ro/trasee';
const PETROL_L = 7, DIESEL_L = 6; // litri la 100 km, ca în planuri
const COUNTRY = { RO: 'România', HU: 'Ungaria', AT: 'Austria', BG: 'Bulgaria', GR: 'Grecia', SI: 'Slovenia', IT: 'Italia' };
const TOLL_TEXT = { GR: 'taxă la barieră, pe autostradă', IT: 'taxă la barieră, după distanță' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pathOf = (r) => `${BASE}/${r.slug}-cu-masina`;
const nr = (n, d = 0) => n.toLocaleString('ro-RO', { minimumFractionDigits: d, maximumFractionDigits: d });
const hm = (h) => { const m = Math.round(h * 60 / 5) * 5; return `${Math.floor(m / 60) ? Math.floor(m / 60) + ' h' : ''}${m % 60 ? ' ' + (m % 60) + ' min' : ''}`.trim(); };
const dateRo = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const today = () => new Date().toISOString().slice(0, 10);
const plannerUrl = (r) => `/ro?${new URLSearchParams({ from: r.from, fc: r.fc, to: r.to, tc: r.tc, nights: r.nights })}`;

// Costul pe țări (un sens) și vinietele pentru toată călătoria. eur = null când nu avem un preț sau un curs.
function costs(r, fuel) {
  const rows = Object.entries(DATA[r.slug].by).map(([cc, km]) => {
    const f = fuel && fuel.countries[cc];
    const petrol = f && f.petrol_eur ? Math.round(km * PETROL_L / 100 * f.petrol_eur) : null;
    const diesel = f && f.diesel_eur ? Math.round(km * DIESEL_L / 100 * f.diesel_eur) : null; // rotunjit pe țară, ca totalul să se potrivească cu tabelul
    const road = roadChargeInfo(cc, r.tripDays, today());
    let vigEur = 0;
    if (road && road.type === 'vignette') {
      const rate = road.currency === 'EUR' ? 1 : f && f.currency === road.currency && f.petrol_eur && f.petrol_local ? f.petrol_local / f.petrol_eur : null;
      vigEur = rate === 1 ? road.total : rate ? Math.round(road.total / rate) : null;
    }
    return { cc, km, petrol, diesel, road, vigEur };
  });
  const sum = (k) => rows.every(x => x[k] !== null) ? rows.reduce((a, x) => a + x[k], 0) : null;
  return { rows, petrol: sum('petrol'), diesel: sum('diesel'), vig: sum('vigEur'), tolls: rows.some(x => x.road && x.road.type === 'distance') };
}

function chargeCell(x) {
  if (!x.road) return '—';
  if (x.road.type !== 'vignette') return TOLL_TEXT[x.cc] || 'fără taxă';
  const v = x.road, cur = v.currency === 'RON' ? 'lei' : v.currency === 'EUR' ? '€' : v.currency;
  const label = `${v.count > 1 ? v.count + ' × ' : ''}${v.days === 365 ? '1 an' : v.days === 1 ? '1 zi' : v.days + ' zile'}: ${nr(v.total, v.currency === 'HUF' ? 0 : 2)} ${cur}`;
  return `<a href="${esc(v.url)}" target="_blank" rel="noopener">${label}</a>${v.currency !== 'EUR' && x.vigEur ? ` (~${nr(x.vigEur)} €)` : ''}`;
}

function layout({ title, desc, path, ld, body, map }) {
  return `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | Drum bun</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Drum bun">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:locale" content="ro_RO">
<meta property="og:image" content="${SITE}/icons/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e85a4f">
<link rel="icon" href="/icons/icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=JetBrains+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/cont.css">
<link rel="stylesheet" href="/trasee.css">
${map ? '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">\n' : ''}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div class="wrap">
<div class="topbar"><a class="brand" href="/ro">Drum bun</a><div class="row"><a class="btn secondary small" href="${BASE}">Toate traseele</a><a class="btn small" href="/ro">Planifică o călătorie</a></div></div>
${body}
<p class="muted small foot">Drum bun este un planificator de călătorii online. <a href="/ro">Pagina principală</a> · <a href="/termeni.html">Termeni și confidențialitate</a> · <a href="mailto:contact@drum-bun.eu">contact@drum-bun.eu</a></p>
</div>
${map ? `<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function () {
  if (!window.L) return;
  var d = ${JSON.stringify(map).replace(/</g, '\\u003c')};
  var m = L.map('map', { scrollWheelZoom: false });
  m.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(m);
  var line = L.polyline(d.line, { color: '#e85a4f', weight: 4, opacity: 0.85 }).addTo(m);
  d.points.forEach(function (p) { L.circleMarker(p.at, { radius: 7, color: '#fff', weight: 2, fillColor: '#c14a3f', fillOpacity: 1 }).addTo(m).bindTooltip(p.name); });
  m.fitBounds(line.getBounds(), { padding: [24, 24] });
})();
</script>
` : ''}</body>
</html>`;
}

const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

function routePage(r, fuel) {
  const d = DATA[r.slug], c = costs(r, fuel), path = pathOf(r);
  const fuelOk = c.petrol !== null && c.diesel !== null;
  const back = fuelOk && c.vig !== null ? c.petrol * 2 + c.vig : null;
  const faq = [
    [`Câți kilometri sunt între ${r.from} și ${r.to} cu mașina?`, `Aproximativ ${nr(d.km)} km pe drumul cel mai rapid, adică în jur de ${hm(d.h)} de condus, fără pauze și trafic.`],
    ...(back !== null ? [[`Cât costă drumul ${r.from} – ${r.to} cu mașina?`, `Dus-întors, în jur de ${nr(back)} € pentru o mașină pe benzină care consumă ${PETROL_L} l la 100 km, cu viniete incluse${c.tolls ? ', fără taxele plătite la barieră' : ''}. Calculul folosește prețurile medii oficiale din săptămâna ${dateRo(fuel.week)}.`]] : []),
    ...r.faq
  ];
  const desc = `${r.from} – ${r.to} cu mașina: ${nr(d.km)} km, circa ${hm(d.h)} de condus. Cost cu carburant și viniete la zi, opriri recomandate și program pe zile.`;
  const gmaps = `https://www.google.com/maps/dir/?api=1&origin=${d.points[0].join()}&destination=${d.points[d.points.length - 1].join()}&waypoints=${d.points.slice(1, -1).map(p => p.join()).join('|')}&travelmode=driving`;
  const body = `<nav class="crumbs small"><a href="/ro">Drum bun</a> › <a href="${BASE}">Trasee cu mașina</a> › ${esc(r.from)} – ${esc(r.to)}</nav>
<h1>${esc(r.from)} – ${esc(r.to)} cu mașina</h1>
<p class="lead">${esc(r.intro)}</p>
<div class="facts">
<div><span>Distanță</span><b>${nr(d.km)} km</b></div>
<div><span>Condus</span><b>~${hm(d.h)}</b></div>
${fuelOk ? `<div><span>Benzină, un sens</span><b>~${nr(c.petrol)} €</b></div>` : ''}
${back !== null ? `<div><span>Total dus-întors</span><b>~${nr(back)} €</b></div>` : ''}
</div>
<p><a class="btn" href="${esc(plannerUrl(r))}">Fă-mi planul pentru acest traseu →</a></p>
<div id="map" class="map" role="img" aria-label="Harta traseului ${esc(r.from)} – ${esc(r.to)}"></div>
<p class="small"><strong>Pe unde mergi:</strong> ${esc(r.road)}. <a href="${esc(gmaps)}" target="_blank" rel="noopener">Deschide în Google Maps</a></p>

<h2>Cât costă: carburant și viniete</h2>
<div class="scroll"><table>
<thead><tr><th>Țara</th><th>Km</th><th>Benzină</th><th>Motorină</th><th>Vinietă sau taxă de drum</th></tr></thead>
<tbody>${c.rows.map(x => `<tr><td>${COUNTRY[x.cc] || x.cc}</td><td>${nr(x.km)}</td><td>${x.petrol === null ? '—' : nr(x.petrol) + ' €'}</td><td>${x.diesel === null ? '—' : nr(x.diesel) + ' €'}</td><td>${chargeCell(x)}</td></tr>`).join('')}</tbody>
${fuelOk ? `<tfoot><tr><td>Total, un sens</td><td>${nr(d.km)}</td><td>${nr(c.petrol)} €</td><td>${nr(c.diesel)} €</td><td>${c.vig !== null ? `viniete ~${nr(c.vig)} €, pentru tot drumul` : ''}</td></tr></tfoot>` : ''}
</table></div>
<p class="muted small">Calcul pentru un autoturism cu consum de ${PETROL_L} l benzină sau ${DIESEL_L} l motorină la 100 km și o călătorie de ${r.tripDays} zile. ${fuel && fuel.week ? `Prețuri medii la pompă din săptămâna ${dateRo(fuel.week)}: <a href="https://www.fuel-prices.eu/" target="_blank" rel="noopener">EU Weekly Oil Bulletin, prin fuel-prices.eu</a> (CC BY 4.0). ` : ''}Viniete verificate pe ${dateRo(VIGNETTES_CHECKED)}; rovinieta este pentru o mașină Euro 6. Verifică prețul pe site-ul oficial înainte să plătești.</p>

<h2>Opriri recomandate</h2>
<ol class="stops">${r.stops.map(([name, text], i) => `<li><h3>${esc(name)}</h3>${i ? `<span class="leg">${nr(d.legs[i - 1][2])} km · ~${hm(d.legs[i - 1][3])} de la oprirea precedentă</span>` : '<span class="leg">Plecare</span>'}<p>${esc(text)}</p></li>`).join('')}</ol>

<h2>Exemplu de program pe zile</h2>
${r.days.map(([h, t]) => `<div class="day"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}

<div class="card cta"><h2>Vrei programul pe ore, pentru grupul tău?</h2><p>Scrii câți adulți și copii sunteți, bugetul și mașina. Primești opriri, obiective cu prețuri, restaurante, hartă și PDF. Primul plan e gratuit, după ce îți confirmi adresa de email.</p><a class="btn" href="${esc(plannerUrl(r))}">Planifică ${esc(r.from)} – ${esc(r.to)} →</a></div>

<h2>Bine de știut</h2>
<ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>

<h2>Întrebări frecvente</h2>
${faq.map(([q, a]) => `<div class="day"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}

<h2>Alte trasee cu mașina</h2>
<ul>${ROUTES.filter(x => x !== r).map(x => `<li><a href="${pathOf(x)}">${esc(x.from)} – ${esc(x.to)} cu mașina</a>, ${nr(DATA[x.slug].km)} km</li>`).join('')}</ul>`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      crumbs([['Drum bun', '/ro'], ['Trasee cu mașina', BASE], [`${r.from} – ${r.to}`, path]]),
      { '@type': 'Article', headline: r.title, description: desc, inLanguage: 'ro', mainEntityOfPage: SITE + path, image: SITE + '/icons/og.png', author: { '@id': SITE + '/#org' }, publisher: { '@type': 'Organization', '@id': SITE + '/#org', name: 'Drum bun', url: SITE + '/' } },
      { '@type': 'FAQPage', inLanguage: 'ro', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  return layout({ title: r.title, desc, path, ld, body, map: { line: d.line, points: r.stops.map(([name], i) => ({ name, at: d.points[i] })) } });
}

function indexPage(fuel) {
  const title = 'Trasee cu mașina din România: km, cost, viniete și opriri';
  const desc = 'Trasee cu mașina gata pregătite, cu distanță, carburant și viniete la zi, opriri recomandate și program pe zile: Viena, Salonic, Budapesta, Veneția, Sibiu.';
  const body = `<nav class="crumbs small"><a href="/ro">Drum bun</a> › Trasee cu mașina</nav>
<h1>Trasee cu mașina din România</h1>
<p class="lead">Distanța reală, costul cu carburant și viniete la zi, opriri bune și un exemplu de program. Alege un traseu sau <a href="/ro">planifică-l pe al tău</a>.</p>
<div class="routes">${ROUTES.map(r => { const d = DATA[r.slug], c = costs(r, fuel); return `<a class="card route" href="${pathOf(r)}"><h2>${esc(r.from)} – ${esc(r.to)}</h2><p>${esc(r.intro)}</p><span class="leg">${nr(d.km)} km · ~${hm(d.h)}${c.petrol !== null ? ` · benzină ~${nr(c.petrol)} € un sens` : ''}</span></a>`; }).join('')}</div>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbs([['Drum bun', '/ro'], ['Trasee cu mașina', BASE]]),
    { '@type': 'ItemList', itemListElement: ROUTES.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: `${r.from} – ${r.to}`, url: SITE + pathOf(r) })) }] };
  return layout({ title, desc, path: BASE, ld, body });
}

// getFuelPrices: funcția cu cache din server.js; fără prețuri, pagina se afișează fără costuri
function routePagesRouter(getFuelPrices) {
  const router = express.Router();
  const serve = (render) => async (req, res) => {
    let fuel = null;
    try { fuel = await getFuelPrices(); } catch (e) { console.warn('⚠ Trasee: fără prețuri la carburant:', e.message); }
    res.set('Cache-Control', 'no-cache').type('html').send(render(fuel && fuel.countries ? fuel : null));
  };
  router.get(BASE, serve(indexPage));
  for (const r of ROUTES) router.get(pathOf(r), serve((fuel) => routePage(r, fuel)));
  return router;
}

const routeLinks = [[BASE, 'Toate traseele cu mașina'], ...ROUTES.map(r => [pathOf(r), `${r.from} – ${r.to} cu mașina`])];
module.exports = { routePagesRouter, routeLinks };
