// Dream Route, probă locală (PROBA=1): prima pagină la /<limbă>/proba și Discover la /<limbă>/proba/discover.
const express = require('express');
const { TEXTS, LANGS, FONTS, bar, homeOf, discoverOf, plannerOf, expeditionsOf } = require('./dream-shell');
const { skin } = require('./dream-skin');
const { discoverApi, KINDS, RADII } = require('./discover');
const { html: esc } = require('./route-pages');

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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet">
<link rel="stylesheet" href="/dream/dream-bar.css">
<link rel="stylesheet" href="/dream/dream.css">
</head>
<body>
<header class="night${big ? ' big' : ''}">
${bar(l, current, LANGS.map(x => [x, pathOf(x)]))}
<div class="wide hero">${hero}</div>
</header>
<main class="wide">${body}</main>
<footer class="wide">Dream Route · <a href="/termeni.html">${esc(T.terms)}</a> · <a href="mailto:contact@drum-bun.eu">contact@drum-bun.eu</a></footer>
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
  const part = (name, [says, gives, action], href) => `<section class="part"><h3>${name}</h3><p class="says"><q>${esc(says)}</q></p><p>${esc(gives)}</p>${href ? `<a class="btn" href="${href}">${esc(action)}</a>` : `<span class="soon">${esc(T.soon)}</span>`}</section>`;
  return layout(l, {
    title: 'Dream Route', pathOf: homeOf, big: true,
    hero: `<div><h1>${esc(T.title)}</h1><p class="lead">${esc(T.lead)}</p>${seek(l, `action="${discoverOf(l)}"`)}</div><img class="sign" src="/dream/mark.svg" alt="" width="550" height="490">`,
    body: `<h2>${esc(T.partsH)}</h2>
<div class="parts">${part('Planner', T.planner, plannerOf(l))}${part('AI', T.ai)}${part('Expeditions', T.exp, expeditionsOf(l))}</div>`
  });
}

function discover(l) {
  const T = TEXTS[l];
  const ui = { l, ...Object.fromEntries(['go', 'going', 'wait', 'around', 'none', 'notFound', 'failed', 'all', 'kinds', 'map', 'article', 'photo'].map(k => [k, T[k]])) };
  return layout(l, {
    title: `${T.h1} | Dream Route Discover`, current: 'Discover', pathOf: discoverOf,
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
<script src="/dream/discover.js"></script>`
  });
}

const dreamPages = express.Router();
for (const l of LANGS) {
  dreamPages.get(homeOf(l), (req, res) => res.type('html').send(home(l)));
  dreamPages.get(discoverOf(l), (req, res) => res.type('html').send(discover(l)));
}

module.exports = { dreamPages, discoverApi, skin };
