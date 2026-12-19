// Pagina „Expediții” (călătorii de 30–360 de zile, plan la comandă) și cererile trimise din formularul ei.
// Nu se plătește și nu se generează nimic automat: cererea se salvează și ajunge pe emailul administratorului.
const express = require('express');
const { db } = require('./db');
const { sendMail } = require('./mailer');
const { requireUser, requireAdmin } = require('./auth');
const { TOOLS, SITE, html, layout, crumbs } = require('./route-pages');
const TEXTS = require('./expedition-texts');

const PRICES = [49, 149, 199]; // euro, în ordinea din TEXTS[l].packs
const NOTIFY = process.env.EXPEDITION_EMAIL || (process.env.ADMIN_EMAILS || '').split(',')[0].trim() || 'contact@dreamroute.eu';
const KEEP_MONTHS = 12; // promis în textul de sub formular
const PER_IP_DAY = 5, TOTAL_DAY = 100;
const VEHICLES = Object.keys(TEXTS.en.vehicles);

const pathOf = (l) => `/${l}/${TEXTS[l].slug}`;
const alternates = Object.keys(TEXTS).map(l => [l, pathOf(l)]);
// { ro: [adresă, text, alternative] } pentru prima pagină, sitemap și llms.txt
const expeditionLinks = Object.fromEntries(Object.keys(TEXTS).map(l => [l, [pathOf(l), TEXTS[l].h1, [...alternates, ['x-default', pathOf('en')]]]]));
for (const l of Object.keys(TEXTS)) TOOLS[l].promo = { path: pathOf(l), title: TEXTS[l].h1, text: TEXTS[l].lead }; // caseta din lista traseelor

function page(l) {
  const L = TOOLS[l], X = TEXTS[l], { esc } = L, path = pathOf(l), f = X.f;
  const body = `<nav class="crumbs small"><a href="/${l}">Drum bun</a> › ${esc(X.nav)}</nav>
<h1>${esc(X.h1)}</h1>
<p class="lead">${esc(X.lead)}</p>
<p><a class="btn" href="#form">${esc(X.cta)}</a></p>

<h2>${esc(X.ideasH)}</h2>
<div class="routes">${X.ideas.map(([name, text, days, to, from]) => `<div class="card idea"><h3>${esc(name)}</h3><p>${esc(text)}</p><a href="#form" data-days="${days}" data-to="${esc(to)}" data-from="${esc(from || '')}">${esc(X.pick)} →</a></div>`).join('')}</div>

<h2>${esc(X.packH)}</h2>
<div class="facts packs">${X.packs.map(([name, text], i) => `<div><span>${esc(name)}</span><b>${PRICES[i]} €</b><p class="small">${esc(text)}</p></div>`).join('')}</div>
<p class="muted small">${esc(X.vat)}</p>

<h2>${esc(X.getH)}</h2>
<ul>${X.get.map(x => `<li>${esc(x)}</li>`).join('')}</ul>

<h2>${esc(X.howH)}</h2>
<ol>${X.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>

<div class="card cta" id="form"><h2>${esc(X.formH)}</h2>
<form id="expForm" novalidate>
<div class="grid2">
<div><label for="x-from">${esc(f.from)}</label><input type="text" id="x-from" name="from" maxlength="120" required></div>
<div><label for="x-to">${esc(f.to)}</label><input type="text" id="x-to" name="to" maxlength="120" required></div>
<div><label for="x-days">${esc(f.days)}</label><input type="number" id="x-days" name="days" min="30" max="360" inputmode="numeric" required></div>
<div><label for="x-when">${esc(f.when)}</label><input type="text" id="x-when" name="when" maxlength="60" placeholder="${esc(f.whenPh)}"></div>
<div><label for="x-people">${esc(f.people)}</label><input type="number" id="x-people" name="people" min="1" max="20" value="2" inputmode="numeric"></div>
<div><label for="x-vehicle">${esc(f.vehicle)}</label><select id="x-vehicle" name="vehicle">${VEHICLES.map(v => `<option value="${v}">${esc(X.vehicles[v])}</option>`).join('')}</select></div>
</div>
<label for="x-note">${esc(f.note)}</label><textarea id="x-note" name="note" maxlength="2000" rows="4" placeholder="${esc(f.notePh)}"></textarea>
<label for="x-email">${esc(f.email)}</label><input type="email" id="x-email" name="email" maxlength="200" autocomplete="email" required>
<div class="hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>
<p class="muted small">${esc(X.privacy)} <a href="/termeni.html">${esc(L.T.terms)}</a></p>
<div id="expMsg" role="status"></div>
<button class="btn" type="submit">${esc(X.send)}</button>
</form></div>

<h2>${esc(X.faqH)}</h2>
${X.faq.map(([q, a]) => `<div class="day"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}
<script>
(function () {
  var T = ${JSON.stringify({ l, send: X.send, sending: X.sending, ok: X.ok, err: X.err, expedition_fields: X.errFields, expedition_limit: X.errLimit }).replace(/</g, '\\u003c')};
  var f = document.getElementById('expForm'), box = document.getElementById('expMsg'), b = f.querySelector('button');
  function say(text, kind) { box.className = 'msg ' + kind; box.textContent = text; }
  document.querySelectorAll('[data-days]').forEach(function (a) {
    a.addEventListener('click', function () {
      f.days.value = a.dataset.days; f.to.value = a.dataset.to; f.from.value = a.dataset.from;
    });
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!f.checkValidity()) { say(T.expedition_fields, 'error'); var bad = f.querySelector(':invalid'); if (bad) bad.focus(); return; }
    var d = { lang: T.l };
    new FormData(f).forEach(function (v, k) { d[k] = v; });
    b.disabled = true; b.textContent = T.sending; box.className = ''; box.textContent = '';
    fetch('/api/expedition-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; }); })
      .then(function () { say(T.ok.replace('{email}', d.email), 'ok'); f.reset(); })
      .catch(function (j) { say(T[j && j.code] || T.err, 'error'); })
      .then(function () { b.disabled = false; b.textContent = T.send; });
  });
})();
</script>`;
  const ld = {
    '@context': 'https://schema.org', '@graph': [
      crumbs([['Drum bun', '/' + l], [X.nav, path]]),
      { '@type': 'Service', name: X.h1, description: X.desc, url: SITE + path, areaServed: 'EU', provider: { '@type': 'Organization', '@id': SITE + '/#org', name: 'Drum bun', url: SITE + '/' } },
      { '@type': 'FAQPage', inLanguage: l, mainEntity: X.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  return layout(L, { title: X.title, desc: X.desc, path, ld, body, alts: alternates });
}

const expeditionPages = express.Router();
for (const l of Object.keys(TEXTS)) expeditionPages.get(pathOf(l), (req, res) => res.set('Cache-Control', 'no-cache').type('html').send(page(l)));

// --- Cererile ---
let day = '', total = 0;
const perIp = new Map();
function overLimit(ip) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; total = 0; perIp.clear(); }
  const n = perIp.get(ip) || 0;
  if (n >= PER_IP_DAY || total >= TOTAL_DAY) return true;
  perIp.set(ip, n + 1); total++;
  return false;
}
const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

const expeditionApi = express.Router();
expeditionApi.post('/expedition-request', (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // câmp ascuns, completat doar de roboți
  const r = {
    lang: TEXTS[b.lang] ? b.lang : 'en', email: line(b.email, 200), origin: line(b.from, 120), destination: line(b.to, 120),
    days: Number(b.days), depart: line(b.when, 60), people: Math.min(20, Math.max(1, parseInt(b.people, 10) || 1)),
    vehicle: VEHICLES.includes(b.vehicle) ? b.vehicle : 'car', note: String(b.note ?? '').trim().slice(0, 2000)
  };
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(r.email) || !r.origin || !r.destination || !Number.isInteger(r.days) || r.days < 30 || r.days > 360) {
    return res.status(400).json({ error: 'Date incomplete sau greșite.', code: 'expedition_fields' });
  }
  if (overLimit(req.clientIp)) return res.status(429).json({ error: 'Prea multe cereri azi.', code: 'expedition_limit' });
  const { lastInsertRowid: id } = db.prepare(`INSERT INTO expedition_requests (lang, email, origin, destination, days, depart, people, vehicle, note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(r.lang, r.email, r.origin, r.destination, r.days, r.depart, r.people, r.vehicle, r.note);
  res.json({ ok: true });
  sendMail(NOTIFY, `Cerere de expediție nr. ${id}: ${r.origin} – ${r.destination}, ${r.days} zile`, [
    `De unde: ${r.origin}`, `Până unde: ${r.destination}`, `Zile: ${r.days}`, `Plecare: ${r.depart || 'nu a spus'}`, `Persoane: ${r.people}`,
    `Vehicul: ${TEXTS.ro.vehicles[r.vehicle]}`, `Limba clientului: ${r.lang}`, `Email: ${r.email}`, '', `Mesaj: ${r.note || '—'}`, '',
    'Răspunde la acest email ca să îi scrii direct clientului.'
  ].join('\n'), null, { replyTo: r.email }).catch(e => console.error(`⚠ Cererea de expediție ${id} e salvată, dar emailul nu a plecat:`, e.message));
});

expeditionApi.get('/admin/expeditions', requireUser, requireAdmin, (req, res) => {
  res.json({ requests: db.prepare('SELECT * FROM expedition_requests ORDER BY id DESC LIMIT 200').all().map(r => ({ ...r, vehicle: TEXTS.ro.vehicles[r.vehicle] || r.vehicle })) });
});
expeditionApi.post('/admin/expeditions/:id/delete', requireUser, requireAdmin, (req, res) => {
  res.json({ ok: db.prepare('DELETE FROM expedition_requests WHERE id = ?').run(parseInt(req.params.id, 10)).changes > 0 });
});

const cleanup = () => db.prepare("DELETE FROM expedition_requests WHERE created_at < datetime('now', ?)").run(`-${KEEP_MONTHS} months`);
cleanup();
setInterval(cleanup, 24 * 3600 * 1000).unref();

module.exports = { expeditionPages, expeditionApi, expeditionLinks };
