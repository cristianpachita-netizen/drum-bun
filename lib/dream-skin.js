// Dream Route, probă locală (PROBA=1): îmbracă paginile existente (Planner, trasee, Expeditions, cont) în noul nume
// și în noile culori, din mers. Fișierele lor rămân neschimbate; la lansare, aceleași înlocuiri se fac o dată în ele.
const express = require('express');
const fs = require('fs');
const path = require('path');
const { BRAND, bar, FONTS, LANGS, ALL, homeOf, discoverOf, aiOf, plannerOf, expeditionsOf } = require('./dream-shell');

const PUB = path.join(__dirname, '..', 'public');
const COLORS = {
  '#faf6ed': '#f5f8fd', '#f3ecdc': '#e9f0fb', '#fdf4e6': '#eaf2fe', '#fdf6e7': '#eaf2fe', '#fffdf7': '#ffffff', '#fbfaf6': '#f8faff',
  '#3d2f24': '#0b1f4d', '#6b5d4f': '#4d5b78', '#9a8a7c': '#66758f', '#1e2328': '#0b1f4d', '#2d2a26': '#0b1f4d',
  '#e85a4f': '#1557c0', '#c14a3f': '#0f4599', '#d4a548': '#c98f2e', '#e4d9c4': '#d7e0ef', '#c9b89a': '#b4c3dd', '#e6e2d6': '#d7e0ef',
  '#fbeae6': '#e6effc', '#f7ece9': '#e6effc', '#8a3b2e': '#0f4599', '#a89b6e': '#8196bd'
};
const RGB = { '232, 90, 79': '21, 87, 192', '212, 165, 72': '201, 143, 46', '61, 47, 36': '11, 31, 77', '168, 155, 110': '129, 150, 189', '250, 246, 237': '245, 248, 253' };
const colorRe = new RegExp(Object.keys(COLORS).join('|'), 'gi'), rgbRe = new RegExp(`(rgba?\\()(${Object.keys(RGB).join('|')})`, 'g');

const paint = (s) => s.replace(colorRe, c => COLORS[c.toLowerCase()]).replace(rgbRe, (m, a, c) => a + RGB[c])
  .replace(/<link rel="preconnect" href="https:\/\/fonts\.(googleapis|gstatic)\.com"[^>]*>\r?\n?/g, '')
  .replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=Fraunces[^"]*/g, FONTS)
  .replace(/(['"])Fraunces\1, serif/g, '$1Manrope$1, sans-serif').replace(/(['"])JetBrains Mono\1, monospace/g, '$1Manrope$1, sans-serif').replace(/(['"])Inter\1/g, '$1Manrope$1');
const rename = (s) => s.replace(/Drum[  ]bun/g, BRAND);

const LINKS = Object.fromEntries(ALL.map(l => [l, [homeOf, discoverOf, aiOf, plannerOf, expeditionsOf].map(f => f(l))]));
const followLang = `<script>document.querySelector('.planner-bar').addEventListener('click', function (e) {
  var links = [].slice.call(this.querySelectorAll('a')), a = e.target.closest('a'), all = ${JSON.stringify(LINKS)}[location.pathname.slice(1) || 'en'];
  if (a && all) a.href = all[links.indexOf(a)];
});</script>`;

function dress(html) {
  const l = (/<html lang="(\w+)"/.exec(html) || [])[1] || 'en';
  let s = rename(paint(html))
    .replace('</head>', '<link rel="stylesheet" href="/dream/dream-bar.css">\n<link rel="stylesheet" href="/dream/skin.css">\n</head>')
    .replace(/<link rel="icon"[^>]*>/g, '<link rel="icon" href="/dream/icon.svg" type="image/svg+xml">');
  if (s.includes('<div id="root">')) { // Planner: limba se schimbă din aplicație, deci și legăturile din bară
    return s.replace('<div id="root">', `<div class="night slim planner-bar">${bar(l, 'Planner')}</div>\n${followLang}\n<div id="root">`);
  }
  if (!s.includes('<div class="topbar">')) return s;
  // Trasee și Expeditions: bara nouă, cu titlul pe fundal bleumarin; limbile din hreflang
  const alts = [...html.matchAll(/hreflang="(\w\w)" href="https?:\/\/[^/"]+([^"]*)"/g)].map(m => [m[1], m[2]]).filter(([x]) => LANGS.includes(x));
  return s.replace(/<div class="wrap">\s*<div class="topbar">[\s\S]*?<\/div><\/div>\s*(<nav class="crumbs[\s\S]*?<\/nav>\s*<h1>[\s\S]*?<\/h1>\s*(?:<p class="lead">[\s\S]*?<\/p>)?)/,
    (m, head) => `<header class="night slim">${bar(l, /"btn" href="#form"/.test(s) ? 'Expeditions' : 'Planner', alts)}<div class="wide hero">${head}</div></header>\n<div class="wrap">`); // route pages keep their indexing: Google already knows them
}

const skin = express.Router();
skin.get(/^\/[\w-]+\.(css|js|html)$/, (req, res, next) => {
  const file = path.join(PUB, path.basename(req.path)), legal = /termeni|licenta/.test(req.path);
  if (/^\/(sw\.js|index\.html)$/.test(req.path) || !fs.existsSync(file)) return next();
  const s = paint(fs.readFileSync(file, 'utf8'));
  res.set('Cache-Control', 'no-cache').type(path.extname(file)).send(legal ? s : rename(s)); // textele juridice păstrează numele actual
});
skin.use((req, res, next) => {
  const send = res.send;
  res.send = function (body) {
    const page = typeof body === 'string' && /^<!DOCTYPE html/i.test(body) && !body.includes('/dream/dream.css') && !/^\/[\w-]+\.html$/.test(req.path);
    return send.call(this, page ? dress(body) : body);
  };
  next();
});

module.exports = { skin };
