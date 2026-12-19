// Dream Route (PROBA=1): home at /<lang>/home, Discover at /<lang>/discover, AI at /<lang>/ai.
const express = require('express');
const { BRAND, CONTACT, TEXTS, ALL, LANGS, FONTS, bar, homeOf, discoverOf, aiOf, plannerOf, expeditionsOf } = require('./dream-shell');
const { skin } = require('./dream-skin');
const { discoverApi, KINDS, RADII } = require('./discover');
const { ideasApi, DAYS, BY } = require('./ideas');
const { html: esc } = require('./route-pages');
// Versiunea fișierelor din /dream, ca browserul să ia mereu varianta nouă după o pornire
const crypto = require('crypto'), path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..', 'public', 'dream');
const V = crypto.createHash('sha1').update(fs.readdirSync(DIR).sort().map(x => fs.readFileSync(path.join(DIR, x))).join('')).digest('hex').slice(0, 8);

function layout(l, { title, current, pathOf, hero, big, body }) {
  const T = TEXTS[l];
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#030b22">
<link rel="icon" href="/dream/icon.svg" type="image/svg+xml">
<link href="${FONTS}" rel="stylesheet">
<link rel="stylesheet" href="/dream/dream-bar.css?v=${V}">
<link rel="stylesheet" href="/dream/dream.css?v=${V}">
</head>
<body>
<header class="night${big ? ' big' : ''}">
${bar(l, current, LANGS.map(x => [x, pathOf(x)]))}
<div class="wide hero">${hero}</div>
</header>
<main class="wide">${body}</main>
<footer class="wide">${esc(BRAND)} · <a href="/termeni.html">${esc(T.terms)}</a> · <a href="mailto:${esc(CONTACT)}">${esc(CONTACT)}</a> · Map data © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap contributors</a>${process.env.GEOAPIFY_KEY ? ' · <a href="https://www.geoapify.com/" rel="noopener">Powered by Geoapify</a>' : ''}</footer>
</body>
</html>`;
}

function seek(l, attrs) {
  const T = TEXTS[l];
  return `<form class="seek" ${attrs}>
<div><label for="city">${esc(T.city)}</label><input type="text" id="city" name="city" maxlength="80" placeholder="${esc(T.cityPh)}" required></div>
<div><label for="radius">${esc(T.far)}</label><select id="radius" name="radius">${RADII.map(r => `<option value="${r}"${r === 50 ? ' selected' : ''}>${esc(T.upTo.replace('{n}', r))}</option>`).join('')}</select></div>
<button class="btn gold" type="submit">${esc(T.go)}</button>
</form>`;
}

function home(l) {
  const T = TEXTS[l];
  const part = (name, [says, gives, action], href) => `<section class="part"><h3>${name}</h3><p class="says"><q>${esc(says)}</q></p><p>${esc(gives)}</p><a class="btn" href="${href}">${esc(action)}</a></section>`;
  return layout(l, {
    title: BRAND, pathOf: homeOf, big: true,
    hero: `<div><h1>${esc(T.title)}</h1><p class="lead">${esc(T.lead)}</p>${seek(l, `action="${discoverOf(l)}"`)}</div><img class="sign" src="/dream/mark.svg" alt="" width="550" height="490">`,
    body: `<h2>${esc(T.partsH)}</h2>
<div class="parts">${part('Planner', T.planner, plannerOf(l))}${part('AI', T.ai, aiOf(l))}${part('Expeditions', T.exp, expeditionsOf(l))}</div>`
  });
}

function discover(l) {
  const T = TEXTS[l];
  const ui = { l, ...Object.fromEntries(['go', 'going', 'wait', 'around', 'none', 'notFound', 'failed', 'limit', 'all', 'kinds', 'map', 'article', 'photo'].map(k => [k, T[k]])) };
  return layout(l, {
    title: `${T.h1} | ${BRAND} Discover`, current: 'Discover', pathOf: discoverOf,
    hero: `<div><h1>${esc(T.h1)}</h1><p class="lead">${esc(T.dLead)}</p>${seek(l, 'id="seek"')}</div>`,
    body: `<div id="say" role="status"></div>
<div id="out" hidden>
<div id="map" role="region" aria-label="${esc(T.mapLabel)}"></div>
<div id="kinds" role="group" aria-label="${esc(T.kindLabel)}"></div>
<div id="finds"></div>
<p class="note">${esc(T.note)}</p>
</div>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>window.DISCOVER = ${JSON.stringify({ T: ui, KINDS }).replace(/</g, '\\u003c')};</script>
<script src="/dream/discover.js?v=${V}"></script>`
  });
}

function ai(l) {
  const T = TEXTS[l], A = T.ideas, month = new Intl.DateTimeFormat(l, { month: 'long', timeZone: 'UTC' }), next = (new Date().getMonth() + 1) % 12 + 1;
  const num = (name, label, min, max, value) => `<div><label for="${name}">${esc(label)}</label><input type="number" id="${name}" name="${name}" min="${min}" max="${max}" value="${value}" inputmode="numeric" required></div>`;
  const ui = { l, going: T.going, failed: T.failed, notFound: T.notFound, limit: T.limit, photo: T.photo, ...Object.fromEntries(['go', 'wait', 'program', 'programWait', 'day', 'stay', 'tips', 'programNote', 'noteCar', 'notePublic', 'note', 'none', 'lodging', 'food', 'fun', 'fuel', 'tickets', 'total', 'rainH'].map(k => [k, A[k]])) };
  return layout(l, {
    title: `${A.h1} | ${BRAND} AI`, current: 'AI', pathOf: aiOf,
    hero: `<div><h1>${esc(A.h1)}</h1><p class="lead">${esc(A.lead)}</p></div>`,
    body: `<form id="ask">
<div class="wider"><label for="from">${esc(A.from)}</label><input type="text" id="from" name="from" maxlength="80" placeholder="${esc(T.cityPh)}" required></div>
${num('days', A.days, ...DAYS, 4)}${num('budget', A.budget, 50, 50000, 600)}
<div><label for="month">${esc(A.month)}</label><select id="month" name="month">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}"${i + 1 === next ? ' selected' : ''}>${esc(month.format(new Date(Date.UTC(2026, i, 15))))}</option>`).join('')}</select></div>
${num('adults', A.adults, 1, 8, 2)}${num('children', A.children, 0, 6, 0)}
<fieldset class="full"><legend>${esc(A.by)}</legend>${BY.map((b, i) => `<label><input type="radio" name="by" value="${b}"${i ? '' : ' checked'}> ${esc(A[b])}</label>`).join('')}</fieldset>
<div class="full"><label for="wish">${esc(A.wish)}</label><input type="text" id="wish" name="wish" maxlength="300" placeholder="${esc(A.wishPh)}"></div>
<fieldset class="full"><legend>${esc(A.extra)}</legend><label><input type="checkbox" name="shop" value="1"> 🛍 ${esc(A.shop)}</label><label><input type="checkbox" name="rain" value="1"> ☔ ${esc(A.rain)}</label></fieldset>
<button class="btn gold" type="submit">${esc(A.go)}</button>
</form>
<div id="say" role="status"></div>
<div id="out" hidden><div id="finds"></div><p class="note" id="note"></p></div>
<section id="prog" aria-live="polite" hidden></section>
<script>window.IDEAS = ${JSON.stringify({ T: ui }).replace(/</g, '\\u003c')};</script>
<script src="/dream/ideas.js?v=${V}"></script>`
  });
}

const dreamPages = express.Router();
for (const l of LANGS) {
  dreamPages.get(homeOf(l), (req, res) => res.type('html').send(home(l)));
  dreamPages.get(aiOf(l), (req, res) => res.type('html').send(ai(l)));
  dreamPages.get(discoverOf(l), (req, res) => res.type('html').send(discover(l)));
}
// Languages left out of the beta send their visitors to the English page
for (const l of ALL.filter(x => !LANGS.includes(x))) {
  for (const [of, page] of [[homeOf, homeOf('en')], [aiOf, aiOf('en')], [discoverOf, discoverOf('en')]]) {
    dreamPages.get(of(l), (req, res) => res.redirect(302, page + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '')));
  }
}

module.exports = { dreamPages, discoverApi, ideasApi, skin };
