// Pagini publice de trasee cu mașina, în toate limbile: /fr/itineraires, /de/routen, /ro/trasee… și câte o pagină pe traseu.
// Structura e în route-list.js, textele în route-texts/<limbă>.json; cele cinci trasee din România, doar în română, în route-content.js.
// Carburantul și vinietele se calculează la fiecare afișare, din aceleași surse ca planurile.
const express = require('express');
const fs = require('fs');
const path = require('path');
const { ROUTES: LIST, HOME, TOLLS_CHECKED } = require('./route-list');
const DATA = require('./route-pages-data.json');
const { roadChargeInfo, VIGNETTES_CHECKED } = require('./vignettes');

const SITE = (process.env.PUBLIC_URL || 'https://dreamroute.eu').replace(/\/$/, '');
const PETROL_L = 7, DIESEL_L = 6; // litri la 100 km, ca în planuri
const TEXT_DIR = path.join(__dirname, 'route-texts');
const TEXTS = Object.fromEntries(fs.readdirSync(TEXT_DIR).filter(f => f.endsWith('.json')).sort()
  .map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(TEXT_DIR, f), 'utf8'))]));

// Adresa paginii: numele orașelor fără diacritice; în greacă și bulgară rămân cele din engleză
const LETTERS = { ß: 'ss', ø: 'o', æ: 'ae', å: 'a', ł: 'l', đ: 'd', ħ: 'h', ı: 'i', œ: 'oe' };
const ascii = (l, s) => (l === 'de' ? s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue') : s.toLowerCase())
  .replace(/[ßøæåłđħıœ]/g, c => LETTERS[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ends = (r) => ({ a: r.short || r.from, b: r.toShort || r.to });
const placesOf = (r) => [ends(r).a, ...(r.via ? [r.via] : []), ends(r).b];
const nameOf = (r) => placesOf(r).join(' – ');

const ROUTES = Object.fromEntries(Object.keys(TEXTS).map(l => {
  const list = LIST.map(r => {
    const text = TEXTS[l].routes[r.id];
    const slug = placesOf(/[^\u0000-\u024f\u1e00-\u1eff\u2019]/.test(placesOf(text).join('')) ? TEXTS.en.routes[r.id] : text).map(p => ascii(l, p)).join('-');
    return { ...r, ...text, slug, shared: true };
  });
  const own = list.filter(r => r.fc === HOME[l]);
  const romanian = l === 'ro' ? require('./route-content').map(r => ({ ...r, id: r.slug })) : [];
  return [l, [...romanian, ...own, ...list.filter(r => !own.includes(r))]];
}));

const html = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Franceza cere spațiu nedespărțitor înainte de : ; ? ! și €
const nbsp = (s) => String(s).replace(/ ([:;?!€»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const today = () => new Date().toISOString().slice(0, 10);

// Uneltele unei limbi: text completat, numere, date, denumiri de țări, adrese
const TOOLS = Object.fromEntries(Object.keys(ROUTES).map(l => {
  const T = TEXTS[l].ui, base = `/${l}/${TEXTS[l].ui.base}`, countries = new Intl.DisplayNames([l], { type: 'region' });
  return [l, {
    l, T, base,
    t: (key, vars) => T[key].replace(/\{(\w+)\}/g, (m, k) => vars[k]),
    esc: l === 'fr' ? (s) => html(nbsp(s)) : html,
    nr: (n, d = 0) => n.toLocaleString(T.locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }),
    hm: (h) => { const m = Math.round(h * 60 / 5) * 5; return [Math.floor(m / 60) ? Math.floor(m / 60) + ' h' : '', m % 60 ? (m % 60) + ' min' : ''].filter(Boolean).join(' '); },
    date: (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString(T.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    country: (cc) => countries.of(cc).replace(/^\p{Ll}/u, c => c.toUpperCase()),
    path: (r) => `${base}/${r.slug}${T.suffix}`,
    planner: (r) => `/${l}?${new URLSearchParams({ from: r.from, fc: r.fc, to: r.to, tc: r.tc, nights: r.nights })}`
  }];
}));
// Aceeași pagină în celelalte limbi, pentru Google: [['ro', adresă], …]. Fără id: lista traseelor.
const alternates = (id) => Object.values(TOOLS).map(L => [L.l, id ? L.path(ROUTES[L.l].find(r => r.id === id)) : L.base]);
const hreflang = (alts) => [...alts, ['x-default', alts.find(([l]) => l === 'en')[1]]];

// Costul pe țări (un sens), vinietele pentru toată călătoria și taxele de autostradă pe sens.
// null când nu avem un preț sau un curs.
function costs(r, fuel) {
  const rows = Object.entries(DATA[r.id].by).map(([cc, km]) => {
    const f = fuel && fuel.countries[cc];
    const petrol = f && f.petrol_eur ? Math.round(km * PETROL_L / 100 * f.petrol_eur) : null;
    const diesel = f && f.diesel_eur ? Math.round(km * DIESEL_L / 100 * f.diesel_eur) : null; // rotunjit pe țară, ca totalul să se potrivească cu tabelul
    const road = roadChargeInfo(cc, r.tripDays, today());
    let vigEur = 0;
    if (road && road.type === 'vignette') {
      const rate = road.currency === 'EUR' ? 1 : f && f.currency === road.currency && f.petrol_eur && f.petrol_local ? f.petrol_local / f.petrol_eur : null;
      vigEur = rate === 1 ? road.total : rate ? Math.round(road.total / rate) : null;
    }
    return { cc, km, petrol, diesel, road, vigEur, toll: r.tolls && r.tolls[cc] };
  });
  const sum = (k) => rows.every(x => x[k] !== null) ? rows.reduce((a, x) => a + x[k], 0) : null;
  const toll = (k) => rows.reduce((a, x) => a + (x.toll ? x.toll[k] : 0), 0);
  return {
    rows, petrol: sum('petrol'), diesel: sum('diesel'), vig: sum('vigEur'), tollOne: toll('one'), tollBack: toll('back'),
    tollsMissing: rows.some(x => x.road && x.road.type === 'distance' && !x.toll) // taxă la barieră fără sumă: o spunem, nu o adunăm
  };
}

function chargeCell(x, L) {
  const { T, t, nr, esc } = L, toll = x.toll && x.toll.one ? t('toll', { n: nr(x.toll.one) }) : '';
  if (!x.road) return esc(toll || '—');
  if (x.road.type !== 'vignette') return esc(toll || (x.toll || x.road.type === 'free' ? T.free : T.barrier));
  const v = x.road, cur = { RON: 'lei', EUR: '€', CZK: 'Kč' }[v.currency] || v.currency;
  const label = `${v.count > 1 ? v.count + ' × ' : ''}${v.days === 365 ? T.year : v.days === 1 ? T.day : t('days', { n: v.days })}: ${nr(v.total, ['HUF', 'CZK'].includes(v.currency) ? 0 : 2)} ${cur}`;
  return `<a href="${html(v.url)}" target="_blank" rel="noopener">${esc(label)}</a>${v.currency !== 'EUR' && x.vigEur ? ` (~${nr(x.vigEur)} €)` : ''}${toll ? ' + ' + esc(toll) : ''}`;
}

function layout(L, { title, desc, path, ld, body, map, alts }) {
  const { l, T, esc } = L;
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | Drum bun</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${SITE}${path}">
${alts ? hreflang(alts).map(([x, u]) => `<link rel="alternate" hreflang="${x}" href="${SITE}${u}">`).join('\n') + '\n' : ''}<meta property="og:type" content="article">
<meta property="og:site_name" content="Drum bun">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:locale" content="${T.og}">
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
<div class="topbar"><a class="brand" href="/${l}">Drum bun</a><div class="row"><a class="btn secondary small" href="${L.base}">${esc(T.all)}</a><a class="btn small" href="/${l}">${esc(T.plan)}</a></div></div>
${body}
<p class="muted small foot">${esc(T.foot)} <a href="/${l}">${esc(T.home)}</a> · <a href="/termeni.html">${esc(T.terms)}</a> · <a href="mailto:contact@dreamroute.eu">contact@dreamroute.eu</a></p>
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

function routePage(L, r, fuel) {
  const { l, T, t, esc, nr, hm, date } = L;
  const d = DATA[r.id], c = costs(r, fuel), path = L.path(r), name = nameOf(r), e = ends(r);
  const fuelOk = c.petrol !== null && c.diesel !== null;
  const back = fuelOk && c.vig !== null ? Math.round(c.petrol * (1 + (r.backKm ? r.backKm / d.km : 1)) + c.vig + c.tollOne + c.tollBack) : null;
  const faq = [
    [t('qKm', e), t('aKm', { km: nr(d.km), h: hm(d.h) })],
    ...(back !== null ? [[t('qCost', e), t('aCost', { n: nr(back), p: PETROL_L, w: date(fuel.week), x: c.tollsMissing ? T.xNone : c.tollOne && c.vig ? T.xBoth : c.tollOne ? T.xToll : c.vig ? T.xVig : '' })]] : []),
    ...r.faq
  ];
  const desc = t('desc', { a: e.a, b: r.via ? `${r.via} – ${e.b}` : e.b, km: nr(d.km), h: hm(d.h) });
  const gmaps = `https://www.google.com/maps/dir/?api=1&origin=${d.points[0].join()}&destination=${d.points[d.points.length - 1].join()}&waypoints=${d.points.slice(1, -1).map(p => p.join()).join('|')}&travelmode=driving`;
  const roadTotal = [c.tollOne ? t('toll', { n: nr(c.tollOne) }) : '', c.vig ? t('vigTotal', { n: nr(c.vig) }) : ''].filter(Boolean).join(' + ') || (c.tollsMissing ? '' : T.free);
  const method = [
    esc(t('method', { p: PETROL_L, d: DIESEL_L, days: r.tripDays })),
    fuel && fuel.week ? `${esc(t('week', { w: date(fuel.week) }))} <a href="https://www.fuel-prices.eu/" target="_blank" rel="noopener">EU Weekly Oil Bulletin, ${esc(T.via)}</a> (CC BY 4.0).` : '',
    r.tolls ? esc(t('tollChecked', { d: date(TOLLS_CHECKED) })) : '',
    c.rows.some(x => x.road && x.road.type === 'vignette') ? esc(t('checked', { v: date(VIGNETTES_CHECKED) })) : ''
  ].filter(Boolean).join(' ');
  const body = `<nav class="crumbs small"><a href="/${l}">Drum bun</a> › <a href="${L.base}">${esc(T.crumb)}</a> › ${esc(name)}</nav>
<h1>${esc(name)} ${esc(T.by)}</h1>
<p class="lead">${esc(r.intro)}</p>
<div class="facts">
<div><span>${esc(T.distance)}</span><b>${nr(d.km)} km</b></div>
<div><span>${esc(T.driving)}</span><b>~${hm(d.h)}</b></div>
${fuelOk ? `<div><span>${esc(T.petrolOne)}</span><b>~${nr(c.petrol)} €</b></div>` : ''}
${back !== null ? `<div><span>${esc(T.roundTrip)}</span><b>~${nr(back)} €</b></div>` : ''}
</div>
<p><a class="btn" href="${esc(L.planner(r))}">${esc(T.cta)}</a></p>
<div id="map" class="map" role="img" aria-label="${esc(T.map)} ${esc(name)}"></div>
<p class="small"><strong>${esc(T.way)}</strong> ${esc(r.road)}. <a href="${esc(gmaps)}" target="_blank" rel="noopener">${esc(T.gmaps)}</a></p>

<h2>${esc(T.costH)}</h2>
<div class="scroll"><table>
<thead><tr>${T.th.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead>
<tbody>${c.rows.map(x => `<tr><td>${esc(L.country(x.cc))}</td><td>${nr(x.km)}</td><td>${x.petrol === null ? '—' : nr(x.petrol) + ' €'}</td><td>${x.diesel === null ? '—' : nr(x.diesel) + ' €'}</td><td>${chargeCell(x, L)}</td></tr>`).join('')}</tbody>
${fuelOk ? `<tfoot><tr><td>${esc(T.total)}</td><td>${nr(d.km)}</td><td>${nr(c.petrol)} €</td><td>${nr(c.diesel)} €</td><td>${esc(roadTotal)}</td></tr></tfoot>` : ''}
</table></div>
${r.tollNotes ? `<h3 class="tolls">${esc(T.tollsH)}</h3>
<ul>${r.tollNotes.map((text, i) => [text, r.tollUrls[i]]).map(([text, url]) => `<li>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text)}</li>`).join('')}</ul>` : ''}
<p class="muted small">${method}</p>

<h2>${esc(T.stops)}</h2>
<ol class="stops">${r.stops.map(([stop, text], i) => `<li><h3>${esc(stop)}</h3><span class="leg">${esc(i ? t('leg', { km: nr(d.legs[i - 1][2]), h: hm(d.legs[i - 1][3]) }) : T.start)}</span><p>${esc(text)}</p></li>`).join('')}</ol>

<h2>${esc(T.program)}</h2>
${r.days.map(([h, text]) => `<div class="day"><h3>${esc(h)}</h3><p>${esc(text)}</p></div>`).join('')}

<div class="card cta"><h2>${esc(T.boxH)}</h2><p>${esc(T.boxP)}</p><a class="btn" href="${esc(L.planner(r))}">${esc(t('boxB', e))}</a></div>

<h2>${esc(T.tips)}</h2>
<ul>${r.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>

<h2>${esc(T.faq)}</h2>
${faq.map(([q, a]) => `<div class="day"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}

<h2>${esc(T.others)}</h2>
<ul>${ROUTES[l].filter(x => x !== r).map(x => `<li><a href="${L.path(x)}">${esc(nameOf(x))} ${esc(T.by)}</a>, ${nr(DATA[x.id].km)} km</li>`).join('')}</ul>`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      crumbs([['Drum bun', '/' + l], [T.crumb, L.base], [name, path]]),
      { '@type': 'Article', headline: r.title, description: desc, inLanguage: l, mainEntityOfPage: SITE + path, image: SITE + '/icons/og.png', author: { '@id': SITE + '/#org' }, publisher: { '@type': 'Organization', '@id': SITE + '/#org', name: 'Drum bun', url: SITE + '/' } },
      { '@type': 'FAQPage', inLanguage: l, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  return layout(L, { title: r.title, desc, path, ld, body, alts: r.shared && alternates(r.id), map: { line: d.line, points: r.stops.map(([stop], i) => ({ name: stop, at: d.points[i] })) } });
}

function indexPage(L, fuel) {
  const { l, T, t, esc, nr, hm } = L, routes = ROUTES[l];
  const body = `<nav class="crumbs small"><a href="/${l}">Drum bun</a> › ${esc(T.crumb)}</nav>
<h1>${esc(T.indexH1)}</h1>
<p class="lead">${esc(T.indexLead)} <a href="/${l}">${esc(T.indexLead2)}</a>.</p>
<div class="routes">${routes.map(r => {
    const d = DATA[r.id], c = costs(r, fuel);
    const facts = [`${nr(d.km)} km`, `~${hm(d.h)}`, c.petrol !== null ? t('oneWay', { n: nr(c.petrol) }) : '', c.tollOne ? t('toll', { n: nr(c.tollOne) }) : ''];
    return `<a class="card route" href="${L.path(r)}"><h2>${esc(nameOf(r))}</h2><p>${esc(r.intro)}</p><span class="leg">${esc(facts.filter(Boolean).join(' · '))}</span></a>`;
  }).join('')}${L.promo ? `<a class="card route promo" href="${L.promo.path}"><h2>${esc(L.promo.title)}</h2><p>${esc(L.promo.text)}</p></a>` : ''}</div>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbs([['Drum bun', '/' + l], [T.crumb, L.base]]),
    { '@type': 'ItemList', itemListElement: routes.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: nameOf(r), url: SITE + L.path(r) })) }] };
  return layout(L, { title: T.indexTitle, desc: t('indexDesc', { list: routes.slice(0, 3).map(nameOf).join(', ') }), path: L.base, ld, body, alts: alternates() });
}

// getFuelPrices: funcția cu cache din server.js; fără prețuri, pagina se afișează fără costuri
function routePagesRouter(getFuelPrices) {
  const router = express.Router();
  const serve = (render) => async (req, res) => {
    let fuel = null;
    try { fuel = await getFuelPrices(); } catch (e) { console.warn('⚠ Trasee: fără prețuri la carburant:', e.message); }
    res.set('Cache-Control', 'no-cache').type('html').send(render(fuel && fuel.countries ? fuel : null));
  };
  for (const L of Object.values(TOOLS)) {
    router.get(L.base, serve((fuel) => indexPage(L, fuel)));
    for (const r of ROUTES[L.l]) router.get(L.path(r), serve((fuel) => routePage(L, r, fuel)));
  }
  return router;
}

// { ro: { heading, links: [[adresă, text, alternative în alte limbi], …] }, fr: … } pentru pagina principală, sitemap și llms.txt
const routeLinks = Object.fromEntries(Object.values(TOOLS).map(L => [L.l, {
  heading: L.T.heading, links: [[L.base, L.T.allLink, hreflang(alternates())], ...ROUTES[L.l].map(r => [L.path(r), `${nameOf(r)} ${L.T.by}`, r.shared ? hreflang(alternates(r.id)) : []])]
}]));
// Numele locurilor din trasee în toate limbile → numele englezesc, pentru căutarea pe hartă
// („Senmalo” sau „Frankfurte pie Mainas” nu sunt sigur găsite așa cum sunt scrise)
const PLACES = {};
for (const r of LIST) for (const k of ['from', 'to', 'via']) {
  const name = TEXTS.en.routes[r.id][k];
  if (!name) continue;
  for (const t of Object.values(TEXTS)) {
    const cc = k === 'from' ? r.fc : k === 'to' ? r.tc : '';
    const local = t.routes[r.id][k].toLowerCase();
    if (cc) PLACES[cc + '|' + local] = name;
    PLACES['|' + local] = name;
  }
}
// country: cod ISO sau listă de coduri (opriri în Europa); fără țară, numele rămâne cum a fost scris
const knownPlace = (name, country) => country && PLACES[(typeof country === 'string' ? country : '') + '|' + String(name).trim().toLowerCase()] || name;

module.exports = { routePagesRouter, routeLinks, knownPlace, TOOLS, SITE, html, layout, crumbs, ascii };
