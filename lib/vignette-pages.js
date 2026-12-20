// Pagini publice „Vinieta <an>” în toate limbile: /en/vignettes, /de/vignetten/oesterreich, /ro/viniete/austria…
// Prețurile vin din vignettes.js (aceleași ca în bugetele planurilor); textele din vignette-texts.json (engleza e baza).
const express = require('express');
const { VIGNETTES, DISTANCE_TOLLS, FREE, VIGNETTES_CHECKED } = require('./vignettes');
const { TOOLS, SITE, html, layout, crumbs, ascii } = require('./route-pages');
const TEXTS = require('./vignette-texts.json');

for (const [l, t] of Object.entries(TEXTS)) { // aceleași chei ca engleza, altfel pornirea se oprește
  const miss = [...Object.keys(TEXTS.en), ...Object.keys(TEXTS.en.notes).map(k => 'notes.' + k)]
    .filter(k => (k.startsWith('notes.') ? !t.notes[k.slice(6)] : !t[k]));
  if (miss.length) throw new Error(`vignette-texts ${l}: lipsesc ${miss.join(', ')}`);
}

const CODES = Object.keys(VIGNETTES);
const EN_NAMES = new Intl.DisplayNames(['en'], { type: 'region' });
// Din decembrie paginile vorbesc deja de anul următor (atunci se caută „vinieta 2027”)
const yearNow = () => { const d = new Date(); return d.getUTCMonth() === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); };

const LANGS = Object.keys(TEXTS).filter(l => TOOLS[l]).map(l => {
  const L = TOOLS[l], V = TEXTS[l];
  const base = `/${l}/${V.slug}`;
  const slugOf = (cc) => ascii(l, ['el', 'bg'].includes(l) ? EN_NAMES.of(cc) : L.country(cc));
  return { ...L, V, vbase: base, vpath: (cc) => `${base}/${slugOf(cc)}`, v: (k, vars = {}) => V[k].replace(/\{(\w+)\}/g, (m, x) => vars[x] ?? m) };
});
const byLang = Object.fromEntries(LANGS.map(L => [L.l, L]));
const alternates = (cc) => [...LANGS.map(L => [L.l, cc ? L.vpath(cc) : L.vbase]), ['x-default', cc ? byLang.en.vpath(cc) : byLang.en.vbase]];

// Prețurile din anul paginii și, dacă se schimbă la 1 ianuarie, cele de până atunci
function tariffs(cc, year) {
  const list = VIGNETTES[cc].tariffs, jan = `${year}-01-01`;
  const i = list.findIndex(t => t.from <= jan), cur = list[i < 0 ? list.length - 1 : i];
  return { cur, old: cur.from >= jan ? list[i + 1] || null : null };
}

function money(L, value, currency) {
  return new Intl.NumberFormat(L.T.locale, { style: 'currency', currency, minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }).format(value);
}
// Curs din prețurile la carburant (aceeași sursă ca paginile de trasee); null dacă lipsește
function eurRate(cc, currency, fuel) {
  if (currency === 'EUR') return 1;
  const f = fuel && fuel.countries[cc];
  return f && f.currency === currency && f.petrol_eur && f.petrol_local ? f.petrol_local / f.petrol_eur : null;
}
const dur = (L, d) => (d === 365 ? L.T.year : d === 1 ? L.T.day : L.t('days', { n: d }));
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
// Numele local, fără explicațiile în engleză din vignettes.js (acolo merg în promptul planurilor)
const localName = (V) => V.name.replace(/\s*\(.*\)$/, '');
const cheapest = (products) => products.reduce((a, p) => (p.price < a.price ? p : a));

function countryPage(L, cc, fuel) {
  const { l, esc, v, date } = L, V = VIGNETTES[cc], year = yearNow(), { cur, old } = tariffs(cc, year);
  const country = L.country(cc), path = L.vpath(cc), rate = eurRate(cc, V.currency, fuel);
  const price = (p) => `${esc(money(L, p, V.currency))}${rate && rate !== 1 ? ` <span class="muted">(~${esc(money(L, Math.round(p / rate), 'EUR'))})</span>` : ''}`;
  const min = cheapest(cur.products);
  const oldPrice = (d) => { const p = old && old.products.find(x => x.days === d); return p ? price(p.price) : '—'; };
  const rows = cur.products.map(p => `<tr><td>${esc(dur(L, p.days))}</td><td><strong>${price(p.price)}</strong></td>${old ? `<td>${oldPrice(p.days)}</td>` : ''}</tr>`).join('');
  const checked = V.checked || VIGNETTES_CHECKED;
  const status = old ? v('newPrices', { date: date(cur.from) }) : v('samePrices', { year, date: date(checked) });
  const note = TEXTS[l].notes[cc] ? TEXTS[l].notes[cc].replace('{year}', year) : '';
  const title = v('title', { country, year });
  const desc = v('desc', { name: localName(V), year, min: money(L, min.price, V.currency) });
  const others = CODES.filter(x => x !== cc).map(x => `<a href="${L.vpath(x)}">${esc(L.country(x))}</a>`).join(' · ');
  const faq = [[v('faqQ1', { country, year }), cur.products.map(p => `${dur(L, p.days)}: ${money(L, p.price, V.currency)}`).join(', ') + '.']];
  if (V.url) faq.push([v('faqQ2', { country }), v('faqA2', { site: host(V.url) })]);
  const body = `<nav class="crumbs small"><a href="/${l}">Drum bun</a> › <a href="${L.vbase}">${esc(v('crumb'))}</a> › ${esc(country)}</nav>
<h1>${esc(title)}</h1>
<p class="lead">${esc(v('official', { name: localName(V) }))}</p>
<p>${esc(status)}</p>
<table class="costs"><thead><tr><th>${esc(v('thDur'))}</th><th>${esc(old ? v('thNew', { date: date(cur.from) }) : v('thPrice'))}</th>${old ? `<th>${esc(v('thOld', { date: date(new Date(Date.parse(cur.from) - 864e5).toISOString().slice(0, 10)) }))}</th>` : ''}</tr></thead><tbody>${rows}</tbody></table>
${note ? `<p>${esc(note)}</p>\n` : ''}${V.url ? `<p><a class="btn" href="${html(V.url)}" target="_blank" rel="noopener">${esc(v('buy', { site: host(V.url) }))}</a></p>
<p class="muted small">${esc(v('scam'))}</p>\n` : ''}<p class="muted small">${esc(v('checked', { date: date(checked) }))}</p>
<p><a class="btn secondary" href="/${l}">${esc(v('cta'))}</a></p>
<h2>${esc(v('crumb'))} ${year}</h2>
<p>${others}</p>`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    crumbs([['Drum bun', '/' + l], [v('crumb'), L.vbase], [country, path]]),
    { '@type': 'FAQPage', inLanguage: l, mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ] };
  return layout(L, { title, desc, path, ld, body, alts: alternates(cc) });
}

function indexPage(L, fuel) {
  const { l, esc, v } = L, year = yearNow();
  const list = (obj) => Object.keys(obj).map(cc => L.country(cc)).sort((a, b) => a.localeCompare(b, l)).join(', ');
  const rows = CODES.map(cc => {
    const V = VIGNETTES[cc], p = tariffs(cc, year).cur.products, min = cheapest(p), year1 = p.find(x => x.days === 365);
    return `<tr><td><a href="${L.vpath(cc)}">${esc(L.country(cc))}</a></td><td>${esc(localName(V))}</td><td>${esc(v('from', { p: money(L, min.price, V.currency) }))} (${esc(dur(L, min.days))})</td><td>${year1 ? esc(money(L, year1.price, V.currency)) : '—'}</td></tr>`;
  }).join('');
  const body = `<nav class="crumbs small"><a href="/${l}">Drum bun</a> › ${esc(v('crumb'))}</nav>
<h1>${esc(v('indexH1', { year }))}</h1>
<p class="lead">${esc(v('indexLead'))}</p>
<table class="costs"><thead><tr><th>${esc(L.T.th[0])}</th><th></th><th>${esc(v('thPrice'))}</th><th>${esc(L.T.year)}</th></tr></thead><tbody>${rows}</tbody></table>
<p><strong>${esc(v('distance'))}</strong> ${esc(list(DISTANCE_TOLLS))}.</p>
<p><strong>${esc(v('freeCars'))}</strong> ${esc(list(FREE))}.</p>
<p class="muted small">${esc(v('checked', { date: L.date(VIGNETTES_CHECKED) }))}</p>
<p><a class="btn" href="/${l}">${esc(v('cta'))}</a></p>`;
  const ld = { '@context': 'https://schema.org', '@graph': [crumbs([['Drum bun', '/' + l], [v('crumb'), L.vbase]]),
    { '@type': 'ItemList', itemListElement: CODES.map((cc, i) => ({ '@type': 'ListItem', position: i + 1, name: L.country(cc), url: SITE + L.vpath(cc) })) }] };
  const names = CODES.map(cc => L.country(cc)).join(', ');
  return layout(L, { title: v('indexTitle', { year }), desc: v('indexDesc', { year, list: names }), path: L.vbase, ld, body, alts: alternates() });
}

function vignettePagesRouter(getFuelPrices) {
  const router = express.Router();
  const serve = (render) => async (req, res) => {
    let fuel = null;
    try { fuel = await getFuelPrices(); } catch (e) { console.warn('⚠ Viniete: fără cursuri din prețurile la carburant:', e.message); }
    res.set('Cache-Control', 'no-cache').type('html').send(render(fuel && fuel.countries ? fuel : null));
  };
  for (const L of LANGS) {
    router.get(L.vbase, serve((fuel) => indexPage(L, fuel)));
    for (const cc of CODES) router.get(L.vpath(cc), serve((fuel) => countryPage(L, cc, fuel)));
  }
  return router;
}

// Pentru sitemap: [adresă, alternative]; pentru prima pagină: linkul spre listă
const vignetteUrls = LANGS.flatMap(L => [[L.vbase, alternates()], ...CODES.map(cc => [L.vpath(cc), alternates(cc)])]);
// shortcut: eticheta cu anul se fixează la pornire; serverul repornește la fiecare publicare, deci e la zi
const vignetteIndexLink = Object.fromEntries(LANGS.map(L => [L.l, [L.vbase, L.v('indexH1', { year: yearNow() }), alternates()]]));

module.exports = { vignettePagesRouter, vignetteUrls, vignetteIndexLink };
