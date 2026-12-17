// Drum bun — fotografii libere de pe Wikipedia / Wikimedia Commons, folosite doar unde biblioteca
// proprie nu are poze în apropiere. Se aleg articolele cu coordonate din jurul locului (geosearch),
// se ia imaginea principală a fiecăruia și se păstrează doar cele cu licență liberă de pe Commons
// (CC BY, CC BY-SA, CC0, domeniu public), cu autorul și licența afișate sub poză, cum cer licențele.
// Imaginile trec prin serverul nostru (/api/wiki-photos/img), ca să meargă și în PDF (fără CORS)
// și ca browserul utilizatorului să nu contacteze direct alt site.
const express = require('express');

const { APP_UA: UA } = require('./app-ua');
const TTL = 24 * 3600 * 1000;
const cache = new Map(); // cheie → { at, photos }
const FREE = /^(cc[- ]?by(-sa)?([- ]\d(\.\d)?)?|cc0|public domain|pd|attribution)/i;
const SKIP = /(map|karte|locator|flag|coat[_ ]of[_ ]arms|wappen|logo|\.svg$|diagram|plan\b)/i;
// articole fără interes pentru un turist (clădiri tehnice, instituții, transport)
const SKIP_TITLE = /(district|region|county|transdanubia|bombing|massacre|war\b|eyalet|kingdom of|duchy of|county of|province of|battle of|siege of|history of|power (station|plant)|university|school|college|hospital|prison|factory|airport|railway station|bus station|stadium|eto park|arena|observatory|institute|company|bank|ministry|court)/i;

// Wikimedia limitează cererile simultane (HTTP 429): cel mult 2 deodată, cu reîncercare după pauză
let active = 0; const waiting = [];
async function limited(fn) {
  if (active >= 2) await new Promise(r => waiting.push(r));
  active++;
  try { return await fn(); } finally { active--; const next = waiting.shift(); if (next) next(); }
}
async function wmFetch(url, timeoutMs) {
  for (let attempt = 0; ; attempt++) {
    const r = await limited(() => fetch(url, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'identity' }, signal: AbortSignal.timeout(timeoutMs) }));
    if (r.status !== 429 || attempt >= 3) return r;
    const wait = Math.min(8, parseFloat(r.headers.get('retry-after')) || 0) * 1000 || 2000 * (attempt + 1);
    await new Promise(res => setTimeout(res, wait));
  }
}
async function getJson(url) {
  const r = await wmFetch(url, 8000);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const imgCache = new Map(); // url → { type, buf } (cel mult ~300 imagini în memorie)
const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

// Poze libere din jurul unui punct: cel mult `limit`, cele mai apropiate articole întâi
async function wikiPhotosNear(lat, lng, limit = 3, radiusKm = 10) {
  const key = [lat.toFixed(2), lng.toFixed(2), limit, radiusKm].join('|');
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.photos;

  const geo = await getJson('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', generator: 'geosearch',
    ggscoord: `${lat}|${lng}`, ggsradius: String(Math.min(10000, radiusKm * 1000)), ggslimit: '20',
    prop: 'pageimages|coordinates', piprop: 'name', pilicense: 'free'
  }));
  const pages = ((geo.query && geo.query.pages) || [])
    .filter(p => p.pageimage && !SKIP.test(p.pageimage) && !SKIP_TITLE.test(p.title))
    .sort((a, b) => (a.index || 0) - (b.index || 0));
  const files = [...new Set(pages.map(p => p.pageimage))].slice(0, 12);
  if (!files.length) { cache.set(key, { at: Date.now(), photos: [] }); return []; }

  const info = await getJson('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo',
    iiprop: 'url|extmetadata|size', iiurlwidth: '960',
    titles: files.map(f => 'File:' + f).join('|')
  }));
  const byFile = new Map();
  for (const p of (info.query && info.query.pages) || []) {
    const ii = p.imageinfo && p.imageinfo[0];
    if (!ii || p.missing) continue;
    const m = ii.extmetadata || {};
    const license = stripHtml(m.LicenseShortName && m.LicenseShortName.value);
    if (!FREE.test(license)) continue;
    if (ii.width < 600 || ii.width < ii.height * 0.6) continue; // prea mică sau prea îngustă pentru card
    byFile.set(p.title.replace(/^File:/, '').replace(/_/g, ' '), {
      thumb: ii.thumburl, page: ii.descriptionurl, w: ii.width, h: ii.height,
      author: stripHtml(m.Artist && m.Artist.value).slice(0, 80) || 'Wikimedia Commons',
      license
    });
  }
  const photos = [];
  for (const p of pages) {
    const f = byFile.get(p.pageimage.replace(/_/g, ' '));
    if (!f || photos.some(x => x.page === f.page)) continue;
    const c = p.coordinates && p.coordinates[0];
    const d = c ? Math.round(distKm(lat, lng, c.lat, c.lon)) : null;
    photos.push({
      url: '/api/wiki-photos/img?u=' + encodeURIComponent(f.thumb),
      city: p.title, distance_km: d, source: 'wikimedia',
      author: f.author, license: f.license, page: f.page,
      ratio: f.w && f.h ? +(f.w / f.h).toFixed(2) : null // lățime / înălțime: <1 = poză verticală
    });
    if (photos.length >= limit) break;
  }
  cache.set(key, { at: Date.now(), photos });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return photos;
}

function distKm(a, b, c, d) {
  const R = 6371, r = Math.PI / 180;
  const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

const wikiPhotosRouter = express.Router();
wikiPhotosRouter.get('/near', async (req, res) => {
  const lat = parseFloat(req.query.lat), lng = parseFloat(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return res.status(400).json({ error: 'lat/lng invalid' });
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 6);
  const radius = Math.min(Math.max(parseFloat(req.query.radius) || 10, 1), 10);
  try { res.json({ photos: await wikiPhotosNear(lat, lng, limit, radius) }); }
  catch (e) { console.warn('⚠️ Wikimedia:', e.message); res.status(503).json({ photos: [], retry: true }); }
});
// Proxy doar pentru miniaturile Wikimedia (upload./thumb.wikimedia.org)
wikiPhotosRouter.get('/img', async (req, res) => {
  let u;
  try { u = new URL(String(req.query.u || '')); } catch { return res.status(400).end(); }
  if (u.protocol !== 'https:' || !['upload.wikimedia.org', 'thumb.wikimedia.org'].includes(u.hostname)) return res.status(400).end();
  try {
    let hit = imgCache.get(u.href);
    if (!hit) {
      const r = await wmFetch(u, 15000);
      if (!r.ok) return res.status(r.status === 404 ? 404 : 502).end();
      hit = { type: r.headers.get('content-type') || 'image/jpeg', buf: Buffer.from(await r.arrayBuffer()) };
      imgCache.set(u.href, hit);
      if (imgCache.size > 300) imgCache.delete(imgCache.keys().next().value);
    }
    res.setHeader('Content-Type', hit.type);
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.end(hit.buf);
  } catch { res.status(502).end(); }
});

module.exports = { wikiPhotosRouter, wikiPhotosNear, wikiJson: getJson };
