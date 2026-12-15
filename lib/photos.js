// Fotografii trimise de utilizatori în schimbul unor planuri gratuite.
//
// Flux: încărcare → verificări tehnice (format, rezoluție, duplicate exacte și aproape identice)
//       → detectare imagini generate cu AI, în straturi:
//           1. metadate: marcaje IPTC/C2PA „trainedAlgorithmicMedia”, numele generatoarelor
//              (Midjourney, DALL·E, Stable Diffusion, Firefly…) în EXIF/XMP/PNG → respinsă imediat;
//           2. detector specializat Sightengine (opțional, cu SIGHTENGINE_API_USER/SECRET);
//           3. Claude Haiku (vizual): probabilitate AI + claritate, persoane, watermark, relevanță;
//           4. lipsa datelor de aparat (EXIF) → semnalată la moderare.
//       → respinsă automat SAU „pending” → aprobare/respingere manuală de admin
//       → la fiecare PHOTO_BATCH fotografii aprobate, utilizatorul primește PHOTO_REWARD planuri.
//
// Erorile și motivele de respingere se trimit ca CODURI (code / reject_codes), traduse în client
// în limba utilizatorului; câmpul `error` conține și textul în română, ca rezervă.
//
// Fotografia originală (cu EXIF, ca dovadă de autor) rămâne privată în DATA_DIR/photos/original.
// Varianta web (max 2048 px, WebP, FĂRĂ metadate/GPS) e în DATA_DIR/photos/web.
const crypto = require('crypto');
const { APP_UA } = require('./app-ua');
const fs = require('fs');
const path = require('path');
const express = require('express');
const sharp = require('sharp');
const { db, tx, DATA_DIR } = require('./db');
const { requireUser, requireAdmin, addCredits, isAdminEmail, fail } = require('./auth');

const LICENSE_VERSION = '2026-12-v1';
const PHOTO_BATCH = Math.max(1, parseInt(process.env.PHOTO_BATCH || '10', 10));
const PHOTO_REWARD = Math.max(0, parseInt(process.env.PHOTO_REWARD || '5', 10));
const MIN_LONG_SIDE = 1600;
const MIN_SHORT_SIDE = 900;
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_UPLOADS_PER_DAY = 30;
const NEAR_DUPLICATE_BITS = 5; // distanța Hamming maximă dintre dHash-uri pentru „aproape identice”
const ALLOWED_FORMATS = { jpeg: 'jpg', png: 'png', webp: 'webp' };

// Praguri pentru imagini generate cu AI
const SIGHTENGINE_REJECT = 0.8;   // scor 0..1 de la detectorul specializat
const SIGHTENGINE_FLAG = 0.4;
const CLAUDE_AI_REJECT = 75;      // probabilitate 0..100 estimată de Claude
const CLAUDE_AI_FLAG = 40;
const SIGHTENGINE_USER = process.env.SIGHTENGINE_API_USER || '';
const SIGHTENGINE_SECRET = process.env.SIGHTENGINE_API_SECRET || '';
const sightengineEnabled = !!(SIGHTENGINE_USER && SIGHTENGINE_SECRET);

const ORIGINAL_DIR = path.join(DATA_DIR, 'photos', 'original');
const WEB_DIR = path.join(DATA_DIR, 'photos', 'web');

// Textele în română corespunzătoare codurilor de respingere (rezervă; clientul le traduce)
const REJECT_TEXT_RO = {
  ai_metadata: 'Fișierul conține marcajul unui generator de imagini AI.',
  ai_generated: 'Fotografia pare generată sau modificată cu inteligență artificială.',
  not_real_photo: 'Nu pare o fotografie reală (captură de ecran, grafică sau colaj).',
  watermark: 'Are watermark, logo, dată sau text peste imagine.',
  people: 'Apar persoane care pot fi recunoscute.',
  blurry: 'Fotografia nu e clară (neclară sau mișcată).',
  not_travel: 'Nu arată un loc sau o experiență de călătorie.',
  low_quality: 'Calitatea imaginii e prea slabă.'
};

// --- Utilitare imagine ---

// dHash 64 biți: compară luminozitatea pixelilor vecini pe o miniatură 9x8 (rezistent la redimensionare/compresie)
async function dHash(buf) {
  const data = await sharp(buf).rotate().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer();
  let h = 0n;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      h = (h << 1n) | (data[y * 9 + x] < data[y * 9 + x + 1] ? 1n : 0n);
    }
  }
  return h.toString(16).padStart(16, '0');
}
function hamming(a, b) {
  let x = BigInt('0x' + a) ^ BigInt('0x' + b);
  let n = 0;
  while (x) { n += Number(x & 1n); x >>= 1n; }
  return n;
}

// Citește din EXIF: Make, Model, Software (IFD0) și DateTimeOriginal (Exif IFD)
function readExif(exif) {
  const out = { camera: null, software: null, date_taken: null };
  try {
    if (!exif || exif.length < 14) return out;
    const off = exif.indexOf('Exif\0\0') === 0 ? 6 : 0;
    const le = exif.toString('ascii', off, off + 2) === 'II';
    const u16 = (p) => (le ? exif.readUInt16LE(p) : exif.readUInt16BE(p));
    const u32 = (p) => (le ? exif.readUInt32LE(p) : exif.readUInt32BE(p));
    const readIfd = (ifdOff, wanted) => {
      const vals = {};
      const count = u16(ifdOff);
      for (let i = 0; i < count; i++) {
        const e = ifdOff + 2 + i * 12;
        const tag = u16(e), type = u16(e + 2), len = u32(e + 4);
        if (!wanted.includes(tag)) continue;
        if (type === 2) {
          const start = len > 4 ? off + u32(e + 8) : e + 8;
          vals[tag] = exif.toString('latin1', start, start + len).replace(/\0+$/, '').trim();
        } else if (type === 4) {
          vals[tag] = u32(e + 8);
        }
      }
      return vals;
    };
    const ifd0 = readIfd(off + u32(off + 4), [0x010f, 0x0110, 0x0131, 0x8769]);
    out.camera = [ifd0[0x010f], ifd0[0x0110]].filter(Boolean).join(' ') || null;
    out.software = ifd0[0x0131] || null;
    if (ifd0[0x8769]) {
      const exifIfd = readIfd(off + ifd0[0x8769], [0x9003]);
      out.date_taken = exifIfd[0x9003] || null;
    }
  } catch (e) { /* EXIF corupt: tratăm ca lipsă */ }
  return out;
}

// Marcaje de generator AI în metadatele fișierului (EXIF, XMP, IPTC, C2PA, text PNG).
// IPTC „digitalSourceType = trainedAlgorithmicMedia” e standardul folosit de Google, Adobe, OpenAI,
// Meta, Midjourney; C2PA (Content Credentials) îl include în manifest.
const AI_MARKERS = [
  [/trainedAlgorithmicMedia/i, 'IPTC/C2PA: trainedAlgorithmicMedia'],
  [/compositeWithTrainedAlgorithmicMedia/i, 'IPTC/C2PA: composite with AI'],
  [/Midjourney/i, 'Midjourney'],
  [/DALL.{0,2}E\b/, 'DALL·E'],
  [/Stable[ _-]?Diffusion/i, 'Stable Diffusion'],
  [/ComfyUI|"class_type"/, 'ComfyUI'],
  [/Steps: \d+, Sampler:/, 'Stable Diffusion WebUI'],
  [/NovelAI/i, 'NovelAI'],
  [/Adobe Firefly/i, 'Adobe Firefly'],
  [/ChatGPT|OpenAI/i, 'OpenAI'],
  [/Leonardo\.Ai/i, 'Leonardo.Ai'],
  [/Ideogram/i, 'Ideogram'],
  [/Google (?:Imagen|Gemini)|SynthID/i, 'Google AI']
];
function findAiMarkers(buf, exifInfo) {
  // Metadatele stau în primii ~256 KB (JPEG APPn, PNG tEXt/iTXt înaintea datelor, WebP XMP/EXIF la final)
  const head = buf.toString('latin1', 0, Math.min(buf.length, 256 * 1024));
  const tail = buf.length > 512 * 1024 ? buf.toString('latin1', buf.length - 128 * 1024) : '';
  const text = head + '\n' + tail + '\n' + (exifInfo.software || '');
  const found = [];
  for (const [re, label] of AI_MARKERS) if (re.test(text)) found.push(label);
  return { markers: [...new Set(found)], c2pa: /c2pa|jumb/i.test(head) };
}

// --- Detector specializat (opțional): Sightengine, modelul „genai” ---
async function sightengineScore(buf, mime) {
  const form = new FormData();
  form.append('models', 'genai');
  form.append('api_user', SIGHTENGINE_USER);
  form.append('api_secret', SIGHTENGINE_SECRET);
  form.append('media', new Blob([buf], { type: mime }), 'photo');
  const r = await fetch('https://api.sightengine.com/1.0/check.json', { method: 'POST', body: form });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.status !== 'success') {
    throw new Error(`Sightengine ${r.status}: ${(data.error && data.error.message) || 'error'}`);
  }
  const score = data.type && typeof data.type.ai_generated === 'number' ? data.type.ai_generated : null;
  if (score == null) throw new Error('Sightengine: missing type.ai_generated');
  return score;
}

// --- Verificarea vizuală cu Claude Haiku 5.5 ---
async function claudeCheck(webBuf, city, country, description) {
  const small = await sharp(webBuf).resize(1568, 1568, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  const prompt = `You are reviewing a user-submitted travel photo for the photo library of a travel-planning app.
Users earn rewards for photos, so some will try to submit AI-generated images, images from the internet or graphics. Be strict and skeptical.
The user says it was taken in: ${city || 'unknown'}${country ? ', ' + country : ''}.${description ? ` Description: "${description}".` : ''}

For "ai_generated_likelihood" look for: unnaturally perfect or painterly lighting, over-smooth or plastic textures, garbled or nonsensical text and signs,
impossible or inconsistent architecture, warped lines, repeated or melting details, mismatched shadows and reflections, odd hands/faces in the background,
an "artstation"/fantasy look, and a famous landmark that does not match its real appearance. Real phone photos have sensor noise, imperfect exposure,
ordinary clutter, correct real-world details.

Return ONLY a JSON object, no other text:
{
  "is_real_photo": true/false,            // a camera/phone photograph (not a screenshot, illustration, collage, scanned postcard or 3D render)
  "ai_generated_likelihood": 0-100,       // how likely the image was generated or substantially edited by AI
  "ai_signs": "short English list of the signs you saw, or empty",
  "sharpness": 1-5,                       // 5 crisp, 3 acceptable, 2 soft, 1 very blurry / out of focus / motion blur
  "exposure_ok": true/false,
  "people": "none" | "distant_unrecognizable" | "recognizable",  // recognizable = a face or person that could be identified
  "children_recognizable": true/false,
  "watermark_or_text_overlay": true/false, // watermark, logo, date stamp, caption or text added on top of the image
  "travel_relevant": true/false,          // landscape, landmark, street, architecture, nature, local food or a place a traveller would visit
  "location_plausible": "yes" | "no" | "unknown",
  "looks_like_stock_or_web_photo": true/false, // professional/stock/postcard look that may have been taken from the internet
  "quality_score": 1-10,
  "subject": "short English description of what the photo shows"
}`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: 6000,
      output_config: { effort: 'medium' },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: small.toString('base64') } },
          { type: 'text', text: prompt }
        ]
      }]
    })
  });
  if (!r.ok) throw new Error(`Claude ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const data = await r.json();
  const text = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('AI response without JSON');
  return JSON.parse(m[0]);
}

// Coduri de respingere automată pe baza verdictelor
function rejectCodes(ai, sightengine) {
  const codes = [];
  const likelihood = typeof ai.ai_generated_likelihood === 'number' ? ai.ai_generated_likelihood : 0;
  if ((sightengine != null && sightengine >= SIGHTENGINE_REJECT) || likelihood >= CLAUDE_AI_REJECT) codes.push('ai_generated');
  else if (ai.is_real_photo === false) codes.push('not_real_photo');
  if (ai.watermark_or_text_overlay === true) codes.push('watermark');
  if (ai.people === 'recognizable' || ai.children_recognizable === true) codes.push('people');
  if (typeof ai.sharpness === 'number' && ai.sharpness <= 2) codes.push('blurry');
  if (ai.travel_relevant === false) codes.push('not_travel');
  if (typeof ai.quality_score === 'number' && ai.quality_score <= 3) codes.push('low_quality');
  return codes;
}

// Semnale de verificat manual (nu resping automat, apar evidențiate la moderare)
function reviewFlags(checks, ai, sightengine) {
  const flags = [];
  if (!checks.camera) flags.push('no_camera_exif');
  if (!checks.date_taken) flags.push('no_date_taken');
  const likelihood = ai && typeof ai.ai_generated_likelihood === 'number' ? ai.ai_generated_likelihood : null;
  if ((likelihood != null && likelihood >= CLAUDE_AI_FLAG) || (sightengine != null && sightengine >= SIGHTENGINE_FLAG)) flags.push('possible_ai');
  if (ai && ai.looks_like_stock_or_web_photo) flags.push('possible_web_photo');
  if (ai && ai.location_plausible === 'no') flags.push('location_mismatch');
  if (checks.c2pa) flags.push('c2pa_present');
  return flags;
}

function setRejected(photoId, codes, checkResult, score) {
  db.prepare("UPDATE photos SET status = 'rejected_auto', ai_score = ?, reject_codes = ?, reject_reason = ?, check_result = ? WHERE id = ?")
    .run(score ?? null, JSON.stringify(codes), codes.map(c => REJECT_TEXT_RO[c] || c).join(' '), JSON.stringify(checkResult), photoId);
}

async function runChecks(photoId, files, meta) {
  const readChecks = () => {
    const row = db.prepare('SELECT check_result FROM photos WHERE id = ?').get(photoId);
    return row ? JSON.parse(row.check_result || '{}') : null;
  };
  let sightengine = null, sightengineError = null, ai = null, aiError = null;

  if (sightengineEnabled) {
    try {
      // Detectorul lucrează mai bine pe original; peste 12 MB trimitem o variantă JPEG de calitate
      const orig = fs.readFileSync(files.original);
      const useOrig = orig.length <= 12 * 1024 * 1024 && /jpe?g|png|webp/.test(meta.mime || '');
      const body = useOrig ? orig : await sharp(orig).rotate().resize(2048, 2048, { fit: 'inside' }).jpeg({ quality: 92 }).toBuffer();
      sightengine = await sightengineScore(body, useOrig ? meta.mime : 'image/jpeg');
    } catch (e) {
      sightengineError = e.message;
      console.error(`Photo ${photoId} Sightengine failed:`, e.message);
    }
  }
  try {
    ai = await claudeCheck(fs.readFileSync(files.web), meta.city, meta.country, meta.description);
  } catch (e) {
    aiError = e.message;
    console.error(`Photo ${photoId} Claude check failed:`, e.message);
  }

  let checkResult = readChecks();
  if (!checkResult) return; // utilizatorul a retras fotografia între timp
  checkResult = { ...checkResult, ai, ai_error: aiError, sightengine_ai_score: sightengine, sightengine_error: sightengineError };
  checkResult.flags = reviewFlags(checkResult, ai, sightengine);

  // Dacă o verificare a picat, nu respingem automat decât pe baza celor reușite;
  // fără niciun verdict, fotografia merge la verificare manuală.
  const codes = rejectCodes(ai || {}, sightengine);
  if (codes.length) return setRejected(photoId, codes, checkResult, ai && ai.quality_score);
  db.prepare("UPDATE photos SET status = 'pending', ai_score = ?, check_result = ? WHERE id = ?")
    .run(ai ? ai.quality_score ?? null : null, JSON.stringify(checkResult), photoId);
}

// Acordă recompensele datorate: PHOTO_REWARD planuri la fiecare PHOTO_BATCH fotografii aprobate
function grantPhotoRewards(userId) {
  return tx(() => {
    const approved = db.prepare("SELECT COUNT(*) AS n FROM photos WHERE user_id = ? AND status = 'approved'").get(userId).n;
    const given = db.prepare("SELECT COUNT(*) AS n FROM credit_ledger WHERE user_id = ? AND reason = 'photo_reward'").get(userId).n;
    const due = Math.floor(approved / PHOTO_BATCH) - given;
    for (let i = 0; i < due; i++) {
      db.prepare('UPDATE users SET credits = credits + ? WHERE id = ?').run(PHOTO_REWARD, userId);
      db.prepare('INSERT INTO credit_ledger (user_id, delta, reason, ref) VALUES (?, ?, ?, ?)')
        .run(userId, PHOTO_REWARD, 'photo_reward', `batch ${given + i + 1}`);
    }
    return Math.max(0, due);
  });
}

function photoForClient(p, includeAdmin) {
  const out = {
    id: p.id, status: p.status, city: p.city, country: p.country, description: p.description,
    width: p.width, height: p.height, created_at: p.created_at,
    reject_codes: p.reject_codes ? JSON.parse(p.reject_codes) : [],
    // Motivul scris de admin (respingere manuală) se afișează ca atare
    reject_note: p.status === 'rejected' ? p.reject_reason : null,
    image_url: `/api/photos/${p.id}/image`
  };
  if (includeAdmin) {
    out.reject_reason = p.reject_reason;
    out.user_email = p.user_email;
    out.user_lang = p.user_lang;
    out.user_id = p.user_id;
    out.camera = p.camera;
    out.has_exif = !!p.has_exif;
    out.bytes = p.bytes;
    out.ai_score = p.ai_score;
    out.check = p.check_result ? JSON.parse(p.check_result) : null;
    out.has_location = p.lat != null;
  }
  return out;
}

const router = express.Router();

// Încărcare: corpul cererii = fișierul imagine; metadatele în antete (URI-encoded)
router.post('/', requireUser,
  express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: MAX_BYTES }),
  async (req, res) => {
    const user = req.user;
    if (!user.email_verified && !isAdminEmail(user.email)) {
      return fail(res, 403, 'photo_email_unverified', 'Confirmă adresa de email înainte să trimiți fotografii.');
    }
    const hdr = (name) => { try { return decodeURIComponent(String(req.headers[name] || '')).trim(); } catch (e) { return ''; } };
    if (hdr('x-license-accept') !== LICENSE_VERSION) {
      return fail(res, 400, 'license_required', 'Trebuie să accepți licența pentru fotografii.');
    }
    const city = hdr('x-photo-city').slice(0, 120);
    const country = hdr('x-photo-country').slice(0, 80);
    const description = hdr('x-photo-description').slice(0, 300);
    if (!city) return fail(res, 400, 'city_required', 'Spune-ne în ce oraș sau loc ai făcut fotografia.');

    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length === 0) {
      return fail(res, 400, 'bad_format', 'Acceptăm doar JPEG, PNG sau WebP (max 20 MB).');
    }
    const today = db.prepare("SELECT COUNT(*) AS n FROM photos WHERE user_id = ? AND created_at > datetime('now', '-1 day')").get(user.id).n;
    if (today >= MAX_UPLOADS_PER_DAY) {
      return fail(res, 429, 'too_many_uploads', `Poți trimite maxim ${MAX_UPLOADS_PER_DAY} fotografii pe zi.`, { max: MAX_UPLOADS_PER_DAY });
    }

    let meta;
    try { meta = await sharp(buf).metadata(); }
    catch (e) { return fail(res, 400, 'not_image', 'Fișierul nu e o imagine validă.'); }
    const ext = ALLOWED_FORMATS[meta.format];
    if (!ext) return fail(res, 400, 'bad_format', 'Acceptăm doar JPEG, PNG sau WebP. Pozele HEIC de pe iPhone exportă-le ca JPEG.');

    // Dimensiunile reale după orientarea EXIF (5-8 = rotit 90°)
    const rotated = meta.orientation >= 5;
    const width = rotated ? meta.height : meta.width;
    const height = rotated ? meta.width : meta.height;
    const longSide = Math.max(width, height), shortSide = Math.min(width, height);
    if (longSide < MIN_LONG_SIDE || shortSide < MIN_SHORT_SIDE) {
      return fail(res, 400, 'resolution_low',
        `Rezoluție prea mică (${width}×${height}). Minimul este ${MIN_LONG_SIDE} px pe latura lungă și ${MIN_SHORT_SIDE} px pe cea scurtă.`,
        { w: width, h: height, long: MIN_LONG_SIDE, short: MIN_SHORT_SIDE });
    }

    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    if (db.prepare('SELECT id FROM photos WHERE sha256 = ?').get(sha)) {
      return fail(res, 409, 'duplicate', 'Această fotografie a mai fost trimisă.');
    }
    const dh = await dHash(buf);
    for (const row of db.prepare('SELECT id, dhash, user_id FROM photos').iterate()) {
      if (hamming(dh, row.dhash) <= NEAR_DUPLICATE_BITS) {
        return row.user_id === user.id
          ? fail(res, 409, 'near_duplicate_own', 'Ai trimis deja o fotografie aproape identică.')
          : fail(res, 409, 'near_duplicate_other', 'O fotografie aproape identică există deja în colecție.');
      }
    }

    const exifInfo = readExif(meta.exif);
    const { markers, c2pa } = findAiMarkers(buf, exifInfo);
    const originalFile = `${sha}.${ext}`;
    const webFile = `${sha}.webp`;
    fs.writeFileSync(path.join(ORIGINAL_DIR, originalFile), buf);
    // Variantă publicabilă: orientată corect, max 2048 px, fără metadate (sharp nu copiază EXIF/GPS implicit)
    const webBuf = await sharp(buf).rotate().resize(2048, 2048, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    fs.writeFileSync(path.join(WEB_DIR, webFile), webBuf);

    const checks = {
      width, height, bytes: buf.length, format: meta.format, has_exif: !!meta.exif,
      camera: exifInfo.camera, software: exifInfo.software, date_taken: exifInfo.date_taken,
      ai_markers: markers, c2pa
    };
    let info;
    try {
      info = db.prepare(`INSERT INTO photos
        (user_id, sha256, dhash, original_file, web_file, width, height, bytes, mime, has_exif, camera,
         city, country, description, status, check_result, license_version, license_accepted_at, uploader_ip)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'checking', ?, ?, datetime('now'), ?)`)
        .run(user.id, sha, dh, originalFile, webFile, width, height, buf.length, 'image/' + meta.format,
          meta.exif ? 1 : 0, exifInfo.camera, city, country || null, description || null,
          JSON.stringify(checks), LICENSE_VERSION, req.clientIp || null);
    } catch (e) {
      // Două încărcări simultane ale aceluiași fișier: a doua lovește UNIQUE(sha256)
      if (/UNIQUE/i.test(e.message)) return fail(res, 409, 'duplicate', 'Această fotografie a mai fost trimisă.');
      throw e;
    }
    const photoId = Number(info.lastInsertRowid);

    if (markers.length) {
      // Marcaj explicit de generator AI în fișier: respingem fără alte verificări
      setRejected(photoId, ['ai_metadata'], { ...checks, flags: ['ai_metadata'] }, null);
      console.log(`🤖 Photo ${photoId} rejected: AI markers ${markers.join(', ')}`);
    } else {
      // Verificările AI rulează în fundal; clientul vede statusul în lista „Fotografiile mele”
      runChecks(photoId, { original: path.join(ORIGINAL_DIR, originalFile), web: path.join(WEB_DIR, webFile) },
        { city, country, description, mime: 'image/' + meta.format })
        .catch(e => console.error('Photo checks crashed:', e.message));
    }
    res.json({ photo: photoForClient(db.prepare('SELECT * FROM photos WHERE id = ?').get(photoId)) });
  });

// Eroare de mărime / tip la express.raw
router.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') return fail(res, 413, 'file_too_large', 'Fișierul depășește 20 MB.');
  next(err);
});

router.get('/mine', requireUser, (req, res) => {
  const photos = db.prepare('SELECT * FROM photos WHERE user_id = ? ORDER BY id DESC').all(req.user.id).map(p => photoForClient(p));
  const approved = photos.filter(p => p.status === 'approved').length;
  res.json({
    photos,
    approved,
    batch: PHOTO_BATCH,
    reward: PHOTO_REWARD,
    to_next_reward: PHOTO_BATCH - (approved % PHOTO_BATCH),
    license_version: LICENSE_VERSION,
    min_long: MIN_LONG_SIDE,
    max_per_day: MAX_UPLOADS_PER_DAY
  });
});

router.get('/:id/image', requireUser, (req, res) => {
  const p = db.prepare('SELECT * FROM photos WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!p || (p.user_id !== req.user.id && !isAdminEmail(req.user.email))) return res.status(404).end();
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.sendFile(path.join(WEB_DIR, p.web_file));
});

// Utilizatorul își poate retrage o fotografie încă neaprobată
router.delete('/:id', requireUser, (req, res) => {
  const p = db.prepare('SELECT * FROM photos WHERE id = ? AND user_id = ?').get(parseInt(req.params.id, 10), req.user.id);
  if (!p) return fail(res, 404, 'photo_not_found', 'Fotografia nu există.');
  if (p.status === 'approved') return fail(res, 400, 'approved_locked', 'Fotografiile aprobate nu mai pot fi retrase (licența a fost acordată).');
  db.prepare('DELETE FROM photos WHERE id = ?').run(p.id);
  for (const f of [path.join(ORIGINAL_DIR, p.original_file), p.web_file && path.join(WEB_DIR, p.web_file)]) {
    if (f) fs.rm(f, { force: true }, () => {});
  }
  res.json({ ok: true });
});

// --- Administrare (doar în română: o folosește proprietarul aplicației) ---
const adminRouter = express.Router();
adminRouter.use(requireUser, requireAdmin);

adminRouter.get('/photos', (req, res) => {
  const status = ['checking', 'pending', 'approved', 'rejected', 'rejected_auto'].includes(req.query.status) ? req.query.status : 'pending';
  const place = String(req.query.place || '').trim().slice(0, 100);
  const rows = place
    ? db.prepare(`SELECT p.*, u.email AS user_email, u.lang AS user_lang FROM photos p JOIN users u ON u.id = p.user_id
        WHERE p.status = ? AND (p.city LIKE ? OR p.country = ?) ORDER BY p.id ASC LIMIT 200`).all(status, '%' + place + '%', place.toUpperCase())
    : db.prepare(`SELECT p.*, u.email AS user_email, u.lang AS user_lang FROM photos p JOIN users u ON u.id = p.user_id
        WHERE p.status = ? ORDER BY p.id ASC LIMIT 200`).all(status);
  const counts = {};
  for (const r of db.prepare('SELECT status, COUNT(*) AS n FROM photos GROUP BY status').all()) counts[r.status] = r.n;
  const places = db.prepare("SELECT city, country, COUNT(*) AS n FROM photos WHERE status = ? AND city IS NOT NULL GROUP BY city, country ORDER BY n DESC").all(status);
  res.json({ photos: rows.map(p => photoForClient(p, true)), counts, places, sightengine_enabled: sightengineEnabled });
});

// Geocodare text → coordonate (Nominatim). Folosită la moderare, nu în fluxul utilizatorilor.
async function geocodePlace(text) {
  const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&accept-language=en&q=' + encodeURIComponent(text);
  const r = await fetch(url, { headers: { 'User-Agent': APP_UA }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('Nominatim HTTP ' + r.status);
  const [hit] = await r.json();
  if (!hit) return null;
  const a = hit.address || {};
  return {
    lat: parseFloat(hit.lat), lon: parseFloat(hit.lon),
    city: a.city || a.town || a.village || a.municipality || a.county || a.state || String(text).split(',')[0].trim(),
    country: (a.country_code || '').toUpperCase() || null
  };
}

// Calitatea (1..10) din verdictul automat, pentru alegerea celei mai bune poze
function qualityOf(p) {
  try {
    const c = JSON.parse(p.check_result || '{}');
    const q = (c.ai && c.ai.quality_score) || (c.sorting && c.sorting.quality);
    return typeof q === 'number' ? q : null;
  } catch (e) { return null; }
}

// Setează locul unei fotografii (text liber: „Bojnice, Slovacia”)
adminRouter.post('/photos/:id/place', async (req, res) => {
  const p = db.prepare('SELECT * FROM photos WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!p) return res.status(404).json({ error: 'Fotografia nu există.' });
  const text = String((req.body && req.body.place) || '').trim().slice(0, 200);
  if (!text) return res.status(400).json({ error: 'Scrie locul, de ex. „Bojnice, Slovacia”.' });
  let g;
  try { g = await geocodePlace(text); } catch (e) { return res.status(502).json({ error: 'Căutarea locului a eșuat: ' + e.message }); }
  if (!g) return res.status(404).json({ error: `Nu am găsit „${text}” pe hartă.` });
  db.prepare('UPDATE photos SET city = ?, country = ?, lat = ?, lon = ? WHERE id = ?').run(g.city, g.country, g.lat, g.lon, p.id);
  res.json({ ok: true, city: g.city, country: g.country });
});

async function review(req, res, approve) {
  const p = db.prepare('SELECT * FROM photos WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!p) return res.status(404).json({ error: 'Fotografia nu există.' });
  if (p.status === 'approved' && approve) return res.json({ ok: true, rewarded: 0 });
  if (p.status === 'approved' && !approve) {
    return res.status(400).json({ error: 'Fotografia e deja aprobată și recompensată; nu se mai poate respinge.' });
  }
  if (approve) {
    // O poză aprobată trebuie să aibă un loc pe hartă, ca să poată apărea în planuri
    if (p.lat == null) {
      if (!p.city) return res.status(400).json({ error: 'Setează întâi locul fotografiei.' });
      try {
        const g = await geocodePlace([p.city, p.country].filter(Boolean).join(', '));
        if (!g) return res.status(400).json({ error: `Nu găsesc „${p.city}” pe hartă. Corectează locul.` });
        db.prepare('UPDATE photos SET lat = ?, lon = ? WHERE id = ?').run(g.lat, g.lon, p.id);
      } catch (e) { return res.status(502).json({ error: 'Căutarea locului a eșuat: ' + e.message }); }
    }
    if (p.quality == null) db.prepare('UPDATE photos SET quality = ? WHERE id = ?').run(qualityOf(p), p.id);
  }
  const reason = approve ? null : (String((req.body && req.body.reason) || '').slice(0, 300) || null);
  db.prepare(`UPDATE photos SET status = ?, reject_reason = ?, reject_codes = ?, reviewed_by = ?, reviewed_at = datetime('now') WHERE id = ?`)
    .run(approve ? 'approved' : 'rejected', reason, approve || reason ? null : JSON.stringify(['manual']), req.user.id, p.id);
  const rewarded = approve ? grantPhotoRewards(p.user_id) : 0;
  if (rewarded) console.log(`🎁 User ${p.user_id} received ${rewarded * PHOTO_REWARD} plans for photos`);
  res.json({ ok: true, rewarded: rewarded * PHOTO_REWARD });
}
// Ștergere definitivă (ex. poză pusă greșit). Planurile deja acordate pentru ea rămân.
adminRouter.post('/photos/:id/delete', (req, res) => {
  const p = db.prepare('SELECT id, web_file, original_file FROM photos WHERE id = ?').get(parseInt(req.params.id, 10));
  if (!p) return res.status(404).json({ error: 'Fotografia nu există.' });
  db.prepare('DELETE FROM photos WHERE id = ?').run(p.id);
  for (const f of [path.join(ORIGINAL_DIR, p.original_file), p.web_file && path.join(WEB_DIR, p.web_file)]) {
    if (f) fs.rm(f, { force: true }, () => {});
  }
  res.json({ ok: true });
});

adminRouter.post('/photos/:id/approve',(req, res) => review(req, res, true).catch(e => res.status(500).json({ error: e.message })));
adminRouter.post('/photos/:id/reject', (req, res) => review(req, res, false).catch(e => res.status(500).json({ error: e.message })));

// --- Biblioteca publică: fotografiile aprobate, afișate în planuri ---
// Clientul primește doar imaginea (fără metadate), orașul și distanța rotunjită; nu și coordonatele exacte.
const libraryRouter = express.Router();
function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371, rad = Math.PI / 180;
  const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
libraryRouter.get('/near', (req, res) => {
  const lat = parseFloat(req.query.lat), lon = parseFloat(req.query.lng ?? req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return res.status(400).json({ error: 'lat/lng invalid' });
  const radius = Math.min(Math.max(parseFloat(req.query.radius) || 20, 1), 60);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 8);
  const dLat = radius / 111, dLon = radius / (111 * Math.max(Math.cos(lat * Math.PI / 180), 0.1));
  const rows = db.prepare(`SELECT id, city, country, lat, lon, quality, width, height FROM photos
    WHERE status = 'approved' AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?`).all(lat - dLat, lat + dLat, lon - dLon, lon + dLon);
  const found = rows.map(r => ({ ...r, d: distanceKm(lat, lon, r.lat, r.lon) })).filter(r => r.d <= radius)
    // cele mai bune poze din apropiere: calitatea contează, distanța scade scorul
    .sort((a, b) => ((b.quality || 5) - b.d / 5) - ((a.quality || 5) - a.d / 5));
  // varietate: cel mult o poză din același punct (~300 m), ca să nu apară aceeași scenă de 3 ori
  const picked = [];
  for (const r of found) {
    if (picked.some(p => distanceKm(p.lat, p.lon, r.lat, r.lon) < 0.3)) continue;
    picked.push(r);
    if (picked.length >= limit) break;
  }
  // fără păstrare în browser: o poză ștearsă din admin trebuie să dispară imediat din planuri
  res.setHeader('Cache-Control', 'no-store');
  res.json({ photos: picked.map(r => ({ url: `/api/library/${r.id}.webp`, city: r.city, country: r.country, distance_km: Math.round(r.d), width: r.width, height: r.height })) });
});
// Fotografii de pe traseu: aproape de drum (coridor de câțiva km), dar nu din orașele planului
// (acelea apar deja la fiecare oraș). Ordonate în ordinea în care le întâlnești pe drum.
// body: { points: [[lng,lat],...] (eșantionat de client), exclude: [[lat,lng],...], corridor_km, limit }
libraryRouter.post('/along', (req, res) => {
  const b = req.body || {};
  const pts = (Array.isArray(b.points) ? b.points : []).slice(0, 4000)
    .filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[1]) <= 90 && Math.abs(p[0]) <= 180);
  if (pts.length < 2) return res.status(400).json({ error: 'points required' });
  const exclude = (Array.isArray(b.exclude) ? b.exclude : []).slice(0, 200)
    .filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const corridor = Math.min(Math.max(parseFloat(b.corridor_km) || 5, 0.5), 15);
  const limit = Math.min(Math.max(parseInt(b.limit, 10) || 12, 1), 24);
  const EXCLUDE_KM = 15; // aceeași rază ca la fotografiile orașelor

  let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
  for (const [lo, la] of pts) { minLat = Math.min(minLat, la); maxLat = Math.max(maxLat, la); minLon = Math.min(minLon, lo); maxLon = Math.max(maxLon, lo); }
  const pad = corridor / 111, padLon = corridor / (111 * Math.max(Math.cos(((minLat + maxLat) / 2) * Math.PI / 180), 0.1));
  const rows = db.prepare(`SELECT id, city, country, lat, lon, quality FROM photos
    WHERE status = 'approved' AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?`).all(minLat - pad, maxLat + pad, minLon - padLon, maxLon + padLon);

  const hits = [];
  for (const r of rows) {
    if (exclude.some(([la, lo]) => distanceKm(la, lo, r.lat, r.lon) <= EXCLUDE_KM)) continue;
    let best = Infinity, at = 0;
    for (let i = 0; i < pts.length; i++) {
      // filtru rapid în grade înainte de calculul exact
      if (Math.abs(pts[i][1] - r.lat) > pad * 1.5 || Math.abs(pts[i][0] - r.lon) > padLon * 1.5) continue;
      const d = distanceKm(r.lat, r.lon, pts[i][1], pts[i][0]);
      if (d < best) { best = d; at = i; }
    }
    if (best <= corridor) hits.push({ ...r, d: best, at });
  }
  // câte o poză (cea mai bună) pe loc, apoi a doua din fiecare loc dacă mai e spațiu
  const byPlace = new Map();
  for (const h of hits.sort((a, b) => (b.quality || 5) - (a.quality || 5))) {
    const k = (h.city || '') + '|' + (h.country || '');
    if (!byPlace.has(k)) byPlace.set(k, []);
    const list = byPlace.get(k);
    if (!list.some(p => distanceKm(p.lat, p.lon, h.lat, h.lon) < 0.3)) list.push(h);
  }
  const picked = [];
  for (let round = 0; round < 2 && picked.length < limit; round++) {
    for (const list of byPlace.values()) { if (list[round] && picked.length < limit) picked.push(list[round]); }
  }
  picked.sort((a, b) => a.at - b.at);
  res.json({ photos: picked.map(r => ({ url: `/api/library/${r.id}.webp`, city: r.city, country: r.country, off_route_km: Math.round(r.d) })) });
});

libraryRouter.get('/:id.webp', (req, res) => {
  const p = db.prepare("SELECT web_file FROM photos WHERE id = ? AND status = 'approved'").get(parseInt(req.params.id, 10));
  if (!p || !p.web_file) return res.status(404).end();
  // browserul păstrează poza, dar întreabă serverul de fiecare dată (304 dacă nu s-a schimbat, 404 dacă a fost ștearsă)
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(WEB_DIR, p.web_file));
});

// Ajustare manuală de sold (ex. compensații, teste)
adminRouter.post('/credits', (req, res) => {
  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  const delta = parseInt(req.body && req.body.delta, 10);
  if (!email || !Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 1000) return res.status(400).json({ error: 'email și delta (±1..1000) necesare.' });
  const u = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!u) return res.status(404).json({ error: 'Utilizatorul nu există.' });
  addCredits(u.id, delta, 'admin', `by ${req.user.email}`);
  res.json({ ok: true, credits: db.prepare('SELECT credits FROM users WHERE id = ?').get(u.id).credits });
});

// La pornire: reluăm verificările pentru pozele rămase „checking” (server oprit în timpul verificării)
function resumePendingChecks() {
  const rows = db.prepare("SELECT id, original_file, web_file, city, country, description, mime FROM photos WHERE status = 'checking'").all();
  for (const p of rows) {
    runChecks(p.id, { original: path.join(ORIGINAL_DIR, p.original_file), web: path.join(WEB_DIR, p.web_file) }, p)
      .catch(e => console.error(`Photo ${p.id}: cannot resume checks:`, e.message));
  }
  if (rows.length) console.log(`  Reluare verificare pentru ${rows.length} fotografii`);
}

module.exports = {
  photosRouter: router, adminRouter, libraryRouter, resumePendingChecks,
  LICENSE_VERSION, PHOTO_BATCH, PHOTO_REWARD, sightengineEnabled
};
