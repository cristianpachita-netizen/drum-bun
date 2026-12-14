// Importă pozele proprietarului direct în biblioteca aplicației, ca fotografii aprobate.
//
//   node --env-file=.env scripts/import-poze.js <lista.json> [sortare.json] [--loc-din-nume] [--min-latura=900]
//
// lista.json   = lista de căi (descărcată din galeria de selecție)
// sortare.json = opțional, verdictele de sortare (persoane, subiect, calitate) păstrate în check_result
// --loc-din-nume   pozele fără GPS (ex. de pe Facebook) primesc locul din numele fișierului:
//                  „Toledo2.jpg” → Toledo; „Basilica di San Vitale - Ravenna.jpg” → Basilica di San Vitale, Ravenna
// --min-latura=N   sare peste pozele cu latura lungă sub N px (implicit 900)
//
// - proprietar = primul email din ADMIN_EMAILS (contul e creat dacă lipsește; parola se setează cu „Am uitat parola”)
// - orașul/țara se completează din GPS-ul pozei (Nominatim, cu cache și 1 cerere/secundă); fără GPS → „pending”, de completat la moderare
// - în aplicație intră doar varianta web (max 2048 px, WebP, FĂRĂ EXIF/GPS); originalul rămâne la tine pe disc
// - sare peste duplicatele exacte și peste pozele aproape identice (rafale)
// - reluabil: pozele deja importate sunt sărite
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sharp = require('sharp');
const { db, DATA_DIR } = require('../lib/db');

const args = process.argv.slice(2);
const [listFile, sortFile] = args.filter(a => !a.startsWith('--'));
const LOC_FROM_NAME = args.includes('--loc-din-nume');
const MIN_LONG_SIDE = parseInt((args.find(a => a.startsWith('--min-latura=')) || '=900').split('=')[1], 10) || 900;
if (!listFile) { console.error('Folosire: node --env-file=.env scripts/import-poze.js <lista.json> [sortare.json]'); process.exit(1); }
const ownerEmail = (process.env.ADMIN_EMAILS || '').split(',')[0].trim().toLowerCase();
if (!ownerEmail) { console.error('Setează ADMIN_EMAILS în .env'); process.exit(1); }

const WEB_DIR = path.join(DATA_DIR, 'photos', 'web');
fs.mkdirSync(WEB_DIR, { recursive: true });
const NEAR_DUPLICATE_BITS = 5;
const GEO_CACHE_FILE = path.join(DATA_DIR, 'geocode-cache.json');
const geoCache = fs.existsSync(GEO_CACHE_FILE) ? JSON.parse(fs.readFileSync(GEO_CACHE_FILE, 'utf8')) : {};

// Locuri restricționate: data/import-locuri-excluse.json
//   ["Oraș"]  → nicio poză din oraș
//   {"Oraș": {"doar_aici": [{nume, lat, lon}], "doar_aici_m": 300, "doar_cu_numele": ["cuvânt", ...]}}
//     → din oraș intră doar pozele făcute lângă acele puncte sau cu unul din cuvinte în numele fișierului
const EXCLUDED_FILE = path.join(DATA_DIR, 'import-locuri-excluse.json');
const plain = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const RESTRICTED = (() => {
  const raw = fs.existsSync(EXCLUDED_FILE) ? JSON.parse(fs.readFileSync(EXCLUDED_FILE, 'utf8')) : [];
  const m = new Map();
  if (Array.isArray(raw)) for (const c of raw) m.set(plain(c), null);
  else for (const [c, rule] of Object.entries(raw)) m.set(plain(c), rule);
  return m;
})();
function metersBetween(lat1, lon1, lat2, lon2) {
  const R = 6371000, toR = x => x * Math.PI / 180;
  const a = Math.sin(toR(lat2 - lat1) / 2) ** 2 + Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(toR(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function blockedByPlace(place, lat, lon, file) {
  if (!place || !place.city || !RESTRICTED.has(plain(place.city))) return false;
  const rule = RESTRICTED.get(plain(place.city));
  if (!rule) return true;
  const name = plain(path.basename(file)).replace(/[-_.,]+/g, ' ');
  if ((rule.doar_cu_numele || []).some(w => name.includes(plain(w)))) return false;
  const maxM = rule.doar_aici_m || 300;
  // coordonatele luate doar din numele orașului (centrul lui) nu dovedesc locul exact
  if (lat != null && !place.from_name && (rule.doar_aici || []).some(p => metersBetween(lat, lon, p.lat, p.lon) <= maxM)) return false;
  return true;
}

const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
const sorting = sortFile && fs.existsSync(sortFile) ? JSON.parse(fs.readFileSync(sortFile, 'utf8')) : {};

// --- utilitare ---
async function dHash(buf) {
  const data = await sharp(buf).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let h = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h = (h << 1n) | (data[y * 9 + x] < data[y * 9 + x + 1] ? 1n : 0n);
  return h.toString(16).padStart(16, '0');
}
function hamming(a, b) { let x = BigInt('0x' + a) ^ BigInt('0x' + b), n = 0; while (x) { n += Number(x & 1n); x >>= 1n; } return n; }

function parseExif(exif) {
  const r = { camera: null, date: null, lat: null, lon: null };
  try {
    const off = exif.indexOf('Exif\0\0') === 0 ? 6 : 0;
    const le = exif.toString('ascii', off, off + 2) === 'II';
    const u16 = p => le ? exif.readUInt16LE(p) : exif.readUInt16BE(p);
    const u32 = p => le ? exif.readUInt32LE(p) : exif.readUInt32BE(p);
    const ifd = (o) => {
      const v = {}; const n = u16(o);
      for (let i = 0; i < n; i++) {
        const e = o + 2 + i * 12, tag = u16(e), type = u16(e + 2), len = u32(e + 4), ptr = off + u32(e + 8);
        if (type === 2) { const s = len > 4 ? ptr : e + 8; v[tag] = exif.toString('latin1', s, s + len).replace(/\0+$/, '').trim(); }
        else if (type === 4) v[tag] = u32(e + 8);
        else if (type === 5) { v[tag] = []; for (let k = 0; k < len; k++) { const d = u32(ptr + k * 8 + 4); v[tag].push(d ? u32(ptr + k * 8) / d : 0); } }
      }
      return v;
    };
    const i0 = ifd(off + u32(off + 4));
    r.camera = [i0[0x010f], i0[0x0110]].filter(Boolean).join(' ') || null;
    if (i0[0x8769]) r.date = ifd(off + i0[0x8769])[0x9003] || null;
    if (i0[0x8825]) {
      const g = ifd(off + i0[0x8825]);
      const dms = a => a && a.length === 3 ? a[0] + a[1] / 60 + a[2] / 3600 : null;
      let lat = dms(g[2]), lon = dms(g[4]);
      if (lat != null && lon != null && (lat || lon)) { if (g[1] === 'S') lat = -lat; if (g[3] === 'W') lon = -lon; r.lat = lat; r.lon = lon; }
    }
  } catch (e) {}
  return r;
}

// Geocodare inversă: o cerere pe celulă de ~2 km, cu cache pe disc, max 1/secundă (regula Nominatim)
let lastGeo = 0;
async function placeFor(lat, lon) {
  const key = `${(Math.round(lat * 50) / 50).toFixed(2)},${(Math.round(lon * 50) / 50).toFixed(2)}`;
  if (geoCache[key]) return geoCache[key];
  const wait = 1100 - (Date.now() - lastGeo); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  lastGeo = Date.now();
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=en&lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
  const r = await fetch(url, { headers: { 'User-Agent': 'drum-bun-photo-import/1.0' } });
  if (!r.ok) throw new Error('Nominatim HTTP ' + r.status);
  const d = await r.json();
  const a = d.address || {};
  const place = {
    city: a.city || a.town || a.village || a.municipality || a.county || a.state || null,
    region: a.state || a.county || null,
    country: (a.country_code || '').toUpperCase() || null
  };
  geoCache[key] = place;
  fs.writeFileSync(GEO_CACHE_FILE, JSON.stringify(geoCache));
  return place;
}

// Locul din numele fișierului, căutat pe hartă. Dacă nu e găsit tot textul, încearcă bucăți din el:
// „Cleopatra's Pool, Pamukkale, Turkey” → „Pamukkale, Turkey”; „Museo di Palazzo Ducale Mantova” → „Mantova”
function placeTextFromName(file) {
  return path.basename(file).replace(/\.[a-z]+$/i, '').replace(/[\s_(]*\d+\)?$/, '').replace(/\s*-\s*/g, ', ').replace(/_/g, ' ').trim();
}
async function searchPlace(q) {
  const key = 'q:' + q.toLowerCase();
  if (key in geoCache) return geoCache[key];
  const wait = 1100 - (Date.now() - lastGeo); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  lastGeo = Date.now();
  const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&q=' + encodeURIComponent(q),
    { headers: { 'User-Agent': 'drum-bun-photo-import/1.0' } });
  if (!r.ok) throw new Error('Nominatim HTTP ' + r.status);
  const [h] = await r.json();
  let place = null;
  if (h) {
    const a = h.address || {};
    place = {
      city: a.city || a.town || a.village || a.municipality || a.county || a.state || q.split(',').slice(-1)[0].trim(),
      region: a.state || a.county || null,
      country: (a.country_code || '').toUpperCase() || null,
      lat: parseFloat(h.lat), lon: parseFloat(h.lon)
    };
  }
  geoCache[key] = place;
  fs.writeFileSync(GEO_CACHE_FILE, JSON.stringify(geoCache));
  return place;
}
async function placeFromName(file) {
  const text = placeTextFromName(file);
  const parts = text.split(',').map(s => s.trim()).filter(Boolean);
  const words = text.replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  const tries = [text];
  for (let i = 1; i < parts.length; i++) tries.push(parts.slice(i).join(', '));
  if (words.length > 1) tries.push(words[words.length - 1]);
  for (const q of [...new Set(tries)]) {
    const p = await searchPlace(q);
    if (p) return { ...p, name_hint: text };
  }
  return null;
}

function ownerId() {
  const u = db.prepare('SELECT id FROM users WHERE email = ?').get(ownerEmail);
  if (u) return u.id;
  // Cont fără parolă utilizabilă: proprietarul o setează cu „Am uitat parola”
  return Number(db.prepare("INSERT INTO users (email, password_hash, email_verified, free_granted) VALUES (?, 'unset', 1, 1)").run(ownerEmail).lastInsertRowid);
}

(async () => {
  const uid = ownerId();
  const known = db.prepare('SELECT dhash FROM photos').all().map(r => r.dhash);
  const insert = db.prepare(`INSERT INTO photos
    (user_id, sha256, dhash, original_file, web_file, width, height, bytes, mime, has_exif, camera,
     city, country, description, status, check_result, license_version, license_accepted_at, reviewed_by, reviewed_at, lat, lon, quality)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'image/jpeg', ?, ?, ?, ?, ?, ?, ?, 'owner', datetime('now'), ?, CASE WHEN ? = 'approved' THEN datetime('now') END, ?, ?, ?)`);
  const setGps = db.prepare('UPDATE photos SET lat = ?, lon = ?, quality = COALESCE(quality, ?) WHERE sha256 = ? AND lat IS NULL');
  const stats = { importate: 0, aprobate: 0, fara_gps_de_completat: 0, deja_importate: 0, aproape_identice: 0, prea_mici: 0, loc_exclus: 0, erori: 0 };
  let n = 0;
  for (const src of list) {
    n++;
    try {
      const buf = fs.readFileSync(src);
      const sha = crypto.createHash('sha256').update(buf).digest('hex');
      if (db.prepare('SELECT 1 FROM photos WHERE sha256 = ?').get(sha)) {
        // importată de o versiune mai veche a scriptului: completăm coordonatele și calitatea
        const meta0 = await sharp(buf).metadata();
        const ex0 = meta0.exif ? parseExif(meta0.exif) : {};
        if (ex0.lat != null) setGps.run(ex0.lat, ex0.lon, (sorting[src] || {}).quality ?? null, sha);
        else db.prepare('UPDATE photos SET quality = COALESCE(quality, ?) WHERE sha256 = ?').run((sorting[src] || {}).quality ?? null, sha);
        stats.deja_importate++; continue;
      }
      const dh = await dHash(buf);
      if (known.some(k => hamming(k, dh) <= NEAR_DUPLICATE_BITS)) { stats.aproape_identice++; continue; }
      const meta = await sharp(buf).metadata();
      if (Math.max(meta.width, meta.height) < MIN_LONG_SIDE) { stats.prea_mici++; continue; }
      const ex = meta.exif ? parseExif(meta.exif) : {};
      let place = ex.lat != null ? await placeFor(ex.lat, ex.lon) : null;
      if (!place && LOC_FROM_NAME) {
        place = await placeFromName(src);
        if (place) { ex.lat = place.lat; ex.lon = place.lon; ex.place_from_name = place.name_hint; place = { ...place, from_name: true }; }
      }
      if (blockedByPlace(place, ex.lat, ex.lon, src)) { stats.loc_exclus++; continue; }
      const webFile = `${sha}.webp`;
      const webBuf = await sharp(buf).rotate().resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      fs.writeFileSync(path.join(WEB_DIR, webFile), webBuf);
      const wm = await sharp(webBuf).metadata();
      const s = sorting[src] || {};
      const status = place && place.city ? 'approved' : 'pending';
      const check = { source: 'owner_import', camera: ex.camera, date_taken: ex.date, region: place && place.region, place_from_name: ex.place_from_name,
        sorting: { people: s.people, faces: s.faces, travel: s.travel, sharpness: s.sharpness, quality: s.quality, subject: s.subject } };
      insert.run(uid, sha, dh, `${sha}.jpg`, webFile, wm.width, wm.height, buf.length, meta.exif ? 1 : 0, ex.camera || null,
        place && place.city || null, place && place.country || null, s.subject || null, status, JSON.stringify(check), uid, status,
        ex.lat ?? null, ex.lon ?? null, s.quality ?? null);
      known.push(dh);
      stats.importate++; status === 'approved' ? stats.aprobate++ : stats.fara_gps_de_completat++;
    } catch (e) { stats.erori++; console.warn('Eroare la', path.basename(src), e.message); }
    if (n % 100 === 0) console.log(`${n}/${list.length}`, JSON.stringify(stats));
  }
  console.log('Gata:', JSON.stringify(stats));
  const byPlace = db.prepare("SELECT country, city, COUNT(*) AS n FROM photos WHERE user_id = ? AND status = 'approved' GROUP BY country, city ORDER BY n DESC").all(uid);
  console.log(`Locuri distincte: ${byPlace.length}`);
  for (const r of byPlace.slice(0, 40)) console.log(`  ${r.country} ${r.city}: ${r.n}`);
})().catch(e => { console.error(e); process.exit(1); });
