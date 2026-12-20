// SEO (Google, Bing) și AEO (răspunsurile asistenților AI): pagina principală servită cu text real în HTML,
// câte o adresă pe limbă (/ = engleză, /ro, /de …), date structurate, robots.txt, sitemap.xml și llms.txt.
// Aplicația React pornește peste acest HTML; secțiunea „despre” rămâne vizibilă sub formular pentru toți.
const fs = require('fs');
const path = require('path');
const express = require('express');
const CONTENT = require('./seo-content');
const routes = require('./route-pages').routeLinks; // traseele gata pregătite, în toate limbile
const { expeditionLinks } = require('./expeditions');
const { vignetteUrls, vignetteIndexLink } = require('./vignette-pages'); // paginile de viniete: lista pe prima pagină, toate în sitemap

const routeLinks = Object.fromEntries(Object.entries(routes).map(([l, x]) => [l, { ...x, links: [...x.links, ...(expeditionLinks[l] ? [expeditionLinks[l]] : []), ...(vignetteIndexLink[l] ? [vignetteIndexLink[l]] : [])] }]));
const vignetteSet = new Set(Object.values(vignetteIndexLink).map(x => x[0]));

const PUB = path.join(__dirname, '..', 'public');
const SITE = (process.env.PUBLIC_URL || 'https://dreamroute.eu').replace(/\/$/, '');
const LOCALES = {
  en: 'en_GB', ro: 'ro_RO', bg: 'bg_BG', hr: 'hr_HR', cs: 'cs_CZ', da: 'da_DK', nl: 'nl_NL', et: 'et_EE', fi: 'fi_FI',
  fr: 'fr_FR', de: 'de_DE', el: 'el_GR', hu: 'hu_HU', ga: 'ga_IE', it: 'it_IT', lv: 'lv_LV', lt: 'lt_LT', mt: 'mt_MT',
  pl: 'pl_PL', pt: 'pt_PT', sk: 'sk_SK', sl: 'sl_SI', es: 'es_ES', sv: 'sv_SE'
};
const LANGS = Object.keys(CONTENT);
const pathOf = (l) => (l === 'en' ? '/' : '/' + l);
const urlOf = (l) => SITE + pathOf(l);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nativeName = (l) => {
  try { const n = new Intl.DisplayNames([l], { type: 'language' }).of(l); return n.charAt(0).toUpperCase() + n.slice(1); } catch (e) { return l; }
};

function parts(l) {
  const c = CONTENT[l];
  const faq = [];
  for (let i = 14; i < c.length; i += 2) faq.push([c[i], c[i + 1]]);
  return { title: c[0], desc: c[1], h1: c[2], intro: c[3], howH: c[4], how: c.slice(5, 8), featH: c[8], feats: c.slice(9, 13), faqH: c[13], faq };
}

function jsonLd(l, p) {
  const org = { '@id': SITE + '/#org' };
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', ...org, name: 'Drum bun', legalName: 'CONSLIGHT IERMATA S.R.L.', url: SITE + '/',
        logo: SITE + '/icons/icon-512.png', email: 'contact@dreamroute.eu',
        address: { '@type': 'PostalAddress', streetAddress: 'Iermata 258', addressLocality: 'Seleuș', addressRegion: 'Arad', addressCountry: 'RO' }
      },
      { '@type': 'WebSite', '@id': SITE + '/#site', name: 'Drum bun', url: SITE + '/', publisher: org, inLanguage: LANGS },
      {
        '@type': 'WebApplication', '@id': SITE + '/#app', name: 'Drum bun', url: urlOf(l), description: p.intro, inLanguage: l,
        applicationCategory: 'TravelApplication', operatingSystem: 'Web, Android, iOS', publisher: org,
        image: SITE + '/icons/og.png', featureList: p.feats,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: p.faq[0][1] }
      },
      {
        '@type': 'FAQPage', '@id': urlOf(l) + '#faq', inLanguage: l,
        mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
      }
    ]
  }).replace(/</g, '\\u003c');
}

function head(l, p) {
  return `<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="google-site-verification" content="EK21Nh5nPDZkW46jeWRxfV-nU-UlJrO1n1mD3s_U6V8" />
<meta name="google-site-verification" content="tak9U3xMf80BmefdSmLS_x8jiGGSQPpPgii9IvLP8oY" />
<link rel="canonical" href="${urlOf(l)}">
${LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${urlOf(x)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Drum bun">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${urlOf(l)}">
<meta property="og:locale" content="${LOCALES[l]}">
<meta property="og:image" content="${SITE}/icons/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${jsonLd(l, p)}</script>`;
}

function about(l, p) {
  return `<section id="about" class="about" lang="${l}">
<h2>${esc(p.h1)}</h2>
<p class="about-intro">${esc(p.intro)}</p>
<div class="about-cols">
<div><h2>${esc(p.howH)}</h2><ol>${p.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
<div><h2>${esc(p.featH)}</h2><ul>${p.feats.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
</div>
<h2>${esc(p.faqH)}</h2>
${p.faq.map(([q, a]) => `<details open><summary><h3>${esc(q)}</h3></summary><p>${esc(a)}</p></details>`).join('\n')}
${routeLinks[l] ? `<h2>${esc(routeLinks[l].heading)}</h2>\n<ul class="about-routes">${routeLinks[l].links.map(([u, n]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul>\n` : ''}<nav class="about-langs" aria-label="Languages">${LANGS.map(x => `<a href="${pathOf(x)}" hreflang="${x}" lang="${x}">${esc(nativeName(x))}</a>`).join(' ')}</nav>
</section>`;
}

function build(l) {
  const p = parts(l);
  let html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  const swap = (from, to) => {
    if (html.split(from).length !== 2) throw new Error('SEO: reper lipsă în index.html: ' + from);
    html = html.replace(from, () => to);
  };
  swap('<html lang="en">', `<html lang="${l}">`);
  swap('<title>Drum bun · Trip planner</title>', head(l, p));
  // Titlul se vede până pornește aplicația (și pentru roboții fără JavaScript); React îl înlocuiește
  swap('<div id="root"></div>', `<div id="root"><div class="container"><h1 class="boot-title">${esc(p.h1)}</h1></div></div>\n${about(l, p)}`);
  return html;
}

const cache = new Map(); // limbă → { mtime, html }
function page(l) {
  const mtime = fs.statSync(path.join(PUB, 'index.html')).mtimeMs;
  const hit = cache.get(l);
  if (hit && hit.mtime === mtime) return hit.html;
  const html = build(l);
  cache.set(l, { mtime, html });
  return html;
}

const lastmod = () => new Date(Math.max(
  fs.statSync(path.join(PUB, 'index.html')).mtimeMs, fs.statSync(path.join(__dirname, 'seo-content.js')).mtimeMs
)).toISOString().slice(0, 10);

function sitemap() {
  const alts = LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${urlOf(x)}"/>`).join('\n')
    + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l => `  <url>\n    <loc>${urlOf(l)}</loc>\n    <lastmod>${lastmod()}</lastmod>\n${alts}\n  </url>`).join('\n')}
${[...Object.values(routeLinks).flatMap(x => x.links).filter(([u]) => !vignetteSet.has(u)), ...vignetteUrls.map(([u, a]) => [u, '', a])].map(([u, , alts]) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${lastmod()}</lastmod>\n${alts.map(([x, a]) => `    <xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${a}"/>\n`).join('')}  </url>`).join('\n')}
</urlset>
`;
}

// Toți roboții sunt bineveniți, inclusiv cei ai asistenților AI (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…)
const robots = () => `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin.html

Sitemap: ${SITE}/sitemap.xml
`;

function llms() {
  const p = parts('en');
  return `# Drum bun

> ${p.intro}

Website: ${SITE}/ · Languages: ${LANGS.length} (${LANGS.join(', ')}) · Contact: contact@dreamroute.eu
Operator: CONSLIGHT IERMATA S.R.L., Romania

## ${p.howH}

${p.how.map((x, i) => `${i + 1}. ${x}`).join('\n')}

## Trip types

- A to B by car: one way or round trip with a stay at the destination
- Road trip: a circular route through chosen stops
- Around me: things to do near one place
- City break: arrival by plane, 1 to 5 nights in one city, without a car

## ${p.featH}

${p.feats.map(x => '- ' + x).join('\n')}

## ${p.faqH}

${p.faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}

## Pages

${LANGS.map(l => `- [${parts(l).h1}](${urlOf(l)}): ${nativeName(l)}`).join('\n')}
${Object.entries(routeLinks).flatMap(([l, x]) => (l === 'en' ? x.links : x.links.slice(0, 1)).map(([u, n]) => `- [${n}](${SITE}${u}): road trip guide (${l}) with distance, fuel, toll and vignette costs`)).join('\n')}
- [Terms and privacy](${SITE}/termeni.html)
`;
}

const seoRouter = express.Router();
const send = (l) => (req, res) => res.set('Cache-Control', 'no-cache').type('html').send(page(l));
seoRouter.get('/robots.txt', (req, res) => res.type('text/plain').send(robots()));
seoRouter.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap()));
seoRouter.get('/llms.txt', (req, res) => res.type('text/plain').send(llms()));
seoRouter.get(['/index.html', '/en'], (req, res) => res.redirect(301, '/'));
seoRouter.get('/', send('en'));
for (const l of LANGS) if (l !== 'en') {
  seoRouter.get('/' + l, (req, res, next) => (req.path === '/' + l ? send(l)(req, res, next) : res.redirect(301, '/' + l)));
}
// Fragmentele de text juridic se văd în paginile lor, nu separat în căutări
seoRouter.use('/legal', (req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next(); });

module.exports = { seoRouter };
