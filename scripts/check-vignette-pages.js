// Verificare rapidă a paginilor de viniete: node scripts/check-vignette-pages.js
// Pornește routerul fără server, cere fiecare pagină din sitemap și caută valori stricate.
const assert = require('assert');
const express = require('express');
const { vignettePagesRouter, vignetteUrls } = require('../lib/vignette-pages');
const app = express().use(vignettePagesRouter(async () => null));
const srv = app.listen(0, async () => {
  const base = `http://localhost:${srv.address().port}`;
  try {
    assert.strictEqual(vignetteUrls.length, 24 * 10, '24 de limbi × (listă + 9 țări)');
    for (const [u] of vignetteUrls) {
      const r = await fetch(base + encodeURI(u)), t = await r.text();
      assert.strictEqual(r.status, 200, u);
      assert(!/\{\w+\}|undefined|NaN/.test(t), 'valoare stricată în ' + u);
    }
    const at = await (await fetch(base + '/en/vignettes/austria')).text();
    assert(at.includes('From 1 January 2027') && at.includes('€9.80') && at.includes('€9.60'), 'Austria: prețuri 2027 și vechi');
    const si = await (await fetch(base + '/en/vignettes/slovenia')).text();
    assert(si.includes('No new prices have been announced'), 'Slovenia: fără prețuri noi anunțate');
    console.log('ok: ' + vignetteUrls.length + ' pagini');
  } catch (e) { console.error('EȘUAT:', e.message); process.exitCode = 1; } finally { srv.close(); }
});
