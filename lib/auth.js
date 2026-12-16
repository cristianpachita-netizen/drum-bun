// Conturi: înregistrare, confirmare email, autentificare, resetare parolă, sold de planuri.
// Erorile au un `code` (tradus în client) și `error` (text în română, rezervă).
const crypto = require('crypto');
const express = require('express');
const { db, tx } = require('./db');
const { sendMail } = require('./mailer');
const I18N_ACCOUNT = require('../public/i18n-account.js');
const { routeKey } = require('../public/route-key.js');

const SESSION_COOKIE = 'db_session';
const SESSION_DAYS = 30;
const FREE_PLANS = Math.max(0, parseInt(process.env.FREE_PLANS ?? '1', 10) || 0);
// ACCOUNTS_REQUIRED=0 în .env: planurile se generează fără cont și fără sold (pentru teste înainte de lansare).
// Implicit (lipsă sau orice altă valoare): contul și soldul sunt obligatorii.
const ACCOUNTS_REQUIRED = !['0', 'false', 'no', 'off'].includes(String(process.env.ACCOUNTS_REQUIRED || '').trim().toLowerCase());
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

// De câte ori se poate reface gratuit o rută deja plătită
const ROUTE_REDOS = Math.max(0, parseInt(process.env.ROUTE_REDOS ?? '2', 10) || 0);

// Perioada de teste: câte trasee gratuite pe zi (UTC) are fiecare cont, fără să-i scadă soldul. 0 = oprit.
const TEST_DAILY_ROUTES = Math.max(0, parseInt(process.env.TEST_DAILY_ROUTES ?? '0', 10) || 0);

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
// Doar cu emailul confirmat: altfel oricine s-ar putea înregistra cu adresa unui administrator
const isAdmin = (u) => !!(u && u.email_verified && ADMIN_EMAILS.includes(String(u.email || '').toLowerCase()));
const normLang = (l) => (I18N_ACCOUNT[String(l || '').toLowerCase()] ? String(l).toLowerCase() : 'en');

function fail(res, status, code, message, vars) {
  return res.status(status).json({ error: message, code, ...(vars ? { vars } : {}) });
}

// Text tradus pentru emailuri ({var} înlocuite)
function tl(lang, key, vars) {
  let s = (I18N_ACCOUNT[lang] && I18N_ACCOUNT[lang][key]) || I18N_ACCOUNT.en[key] || key;
  for (const [k, v] of Object.entries(vars || {})) s = s.split('{' + k + '}').join(String(v));
  return s;
}

// --- Parole (scrypt, cu sare aleatorie) ---
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}
function verifyPassword(password, stored) {
  const [scheme, saltHex, hashHex] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(expected, actual);
}
// Hash fix pentru a face login-ul cu email inexistent la fel de lent ca unul real
const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString('hex'));

// --- Cookie / sesiune ---
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function isHttps(req) {
  return req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
}
function setSessionCookie(req, res, token, maxAgeSec) {
  const parts = [`${SESSION_COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (isHttps(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}
function createSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = Date.now() + SESSION_DAYS * 86400 * 1000;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), userId, expires);
  setSessionCookie(req, res, token, SESSION_DAYS * 86400);
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    email_verified: !!u.email_verified,
    credits: u.credits,
    lang: u.lang,
    is_admin: isAdmin(u)
  };
}

// Atașează req.user (sau null) pe fiecare cerere
function loadUser(req, res, next) {
  req.user = null;
  const token = parseCookies(req)[SESSION_COOKIE];
  if (token) {
    const row = db.prepare(`
      SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`).get(sha256(token), Date.now());
    if (row) req.user = row;
  }
  next();
}

function requireUser(req, res, next) {
  if (!req.user) return fail(res, 401, 'login_required', 'Intră în cont pentru a continua.');
  next();
}
function requireAdmin(req, res, next) {
  if (!isAdmin(req.user)) return fail(res, 403, 'admin_only', 'Doar pentru administratori.');
  next();
}

// --- Sold de planuri ---
function addCredits(userId, delta, reason, ref) {
  tx(() => {
    db.prepare('UPDATE users SET credits = credits + ? WHERE id = ?').run(delta, userId);
    db.prepare('INSERT INTO credit_ledger (user_id, delta, reason, ref) VALUES (?, ?, ?, ?)').run(userId, delta, reason, ref || null);
  });
}

// Rutele plătite ale utilizatorului care mai au refaceri gratuite
function routePasses(user) {
  if (!user) return [];
  return db.prepare('SELECT route_key AS key, free_left AS left FROM route_passes WHERE user_id = ? AND free_left > 0').all(user.id);
}

function testRoutesLeft(user) {
  if (!user || !TEST_DAILY_ROUTES) return 0;
  const used = db.prepare("SELECT COUNT(*) AS n FROM credit_ledger WHERE user_id = ? AND reason = 'plan_test' AND created_at >= date('now')").get(user.id).n;
  return Math.max(0, TEST_DAILY_ROUTES - used);
}

// Consumă un plan înainte de generare și îl returnează automat dacă generarea eșuează.
// Un plan reușit dă dreptul la ROUTE_REDOS refaceri gratuite pe aceeași rută.
// Administratorii (ADMIN_EMAILS) generează fără să consume.
function requirePlanCredit(req, res, next) {
  if (!ACCOUNTS_REQUIRED) return next();
  if (!req.user) return fail(res, 401, 'login_required', 'Intră în cont (sau creează unul gratuit) ca să generezi planuri.');
  if (isAdmin(req.user)) return next();
  if (!req.user.email_verified) {
    return fail(res, 403, 'email_unverified', 'Confirmă adresa de email (linkul primit pe mail) ca să primești planul gratuit.');
  }
  const ref = crypto.randomBytes(6).toString('hex');
  const key = routeKey(req.body);
  const taken = tx(() => {
    if (key && db.prepare('UPDATE route_passes SET free_left = free_left - 1 WHERE user_id = ? AND route_key = ? AND free_left > 0').run(req.user.id, key).changes) {
      db.prepare('INSERT INTO credit_ledger (user_id, delta, reason, ref) VALUES (?, 0, ?, ?)').run(req.user.id, 'plan_redo', ref);
      return 'redo';
    }
    if (testRoutesLeft(req.user) > 0) {
      db.prepare('INSERT INTO credit_ledger (user_id, delta, reason, ref) VALUES (?, 0, ?, ?)').run(req.user.id, 'plan_test', ref);
      return 'test';
    }
    const r = db.prepare('UPDATE users SET credits = credits - 1 WHERE id = ? AND credits > 0').run(req.user.id);
    if (r.changes === 0) return false;
    db.prepare('INSERT INTO credit_ledger (user_id, delta, reason, ref) VALUES (?, -1, ?, ?)').run(req.user.id, 'plan', ref);
    return 'paid';
  });
  if (!taken) {
    return fail(res, 402, 'no_credits', 'Nu mai ai planuri disponibile.');
  }
  // „close” vine și dacă telefonul pierde legătura înainte de răspuns: planul plătit rămâne atunci de refăcut gratuit
  res.on('close', () => {
    if (res.statusCode < 400) {
      if (taken !== 'redo' && key && ROUTE_REDOS > 0) {
        db.prepare(`INSERT INTO route_passes (user_id, route_key, free_left) VALUES (?, ?, ?)
          ON CONFLICT (user_id, route_key) DO UPDATE SET free_left = free_left + excluded.free_left`).run(req.user.id, key, ROUTE_REDOS);
      }
    } else if (taken === 'redo') {
      db.prepare('UPDATE route_passes SET free_left = free_left + 1 WHERE user_id = ? AND route_key = ?').run(req.user.id, key);
    } else if (taken === 'test') {
      db.prepare("DELETE FROM credit_ledger WHERE user_id = ? AND reason = 'plan_test' AND ref = ?").run(req.user.id, ref);
    } else {
      addCredits(req.user.id, 1, 'plan_refund', ref);
      console.log(`↩ Plan refunded to user ${req.user.id} (status ${res.statusCode})`);
    }
  });
  next();
}

// --- Limitare simplă în memorie pentru login / înregistrare / emailuri ---
const attempts = new Map();
function tooMany(key, max, windowMs) {
  const now = Date.now();
  const e = attempts.get(key);
  if (!e || now > e.resetAt) { attempts.set(key, { n: 1, resetAt: now + windowMs }); return false; }
  e.n++;
  return e.n > max;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, e] of attempts) if (now > e.resetAt) attempts.delete(k);
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('DELETE FROM email_tokens WHERE expires_at < ?').run(now);
}, 60 * 60 * 1000).unref();

function makeEmailToken(userId, purpose, hours) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)')
    .run(sha256(token), userId, purpose, Date.now() + hours * 3600 * 1000);
  return token;
}
function useEmailToken(token, purpose) {
  const row = db.prepare('SELECT * FROM email_tokens WHERE token_hash = ? AND purpose = ?').get(sha256(String(token || '')), purpose);
  if (!row || row.used_at || row.expires_at < Date.now()) return null;
  db.prepare('UPDATE email_tokens SET used_at = ? WHERE token_hash = ?').run(Date.now(), row.token_hash);
  return row;
}

function baseUrl(req) {
  return (process.env.PUBLIC_URL || `${isHttps(req) ? 'https' : 'http'}://${req.headers.host}`).replace(/\/$/, '');
}

async function sendVerification(req, user) {
  const token = makeEmailToken(user.id, 'verify', 48);
  const link = `${baseUrl(req)}/api/auth/verify?token=${token}`;
  const lang = normLang(user.lang);
  await sendMail(user.email, tl(lang, 'email_verify_subject'), tl(lang, 'email_verify_body', { link, n: FREE_PLANS }));
}

// Confirmă emailul și acordă o singură dată planurile gratuite de bun venit
function markVerified(userId) {
  tx(() => {
    const u = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(u.id);
    if (!u.free_granted && FREE_PLANS > 0) {
      db.prepare('UPDATE users SET credits = credits + ?, free_granted = 1 WHERE id = ?').run(FREE_PLANS, u.id);
      db.prepare('INSERT INTO credit_ledger (user_id, delta, reason) VALUES (?, ?, ?)').run(u.id, FREE_PLANS, 'free_signup');
    }
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const router = express.Router();

router.post('/register', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const lang = normLang(req.body.lang);
  if (!EMAIL_RE.test(email) || email.length > 200) return fail(res, 400, 'invalid_email', 'Adresă de email invalidă.');
  if (password.length < 8 || password.length > 200) return fail(res, 400, 'password_short', 'Parola trebuie să aibă cel puțin 8 caractere.');
  if (!req.body.accept_terms) return fail(res, 400, 'terms_required', 'Trebuie să accepți termenii și politica de confidențialitate.');
  if (tooMany('reg:' + req.clientIp, 5, 24 * 3600 * 1000)) return fail(res, 429, 'too_many_registrations', 'Prea multe conturi create de pe această rețea azi.');

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return fail(res, 409, 'email_exists', 'Există deja un cont cu acest email. Intră în cont sau resetează parola.');

  const info = db.prepare('INSERT INTO users (email, password_hash, created_ip, lang) VALUES (?, ?, ?, ?)').run(email, hashPassword(password), req.clientIp, lang);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  createSession(req, res, user.id);
  try { await sendVerification(req, user); }
  catch (e) { console.error('Verification email failed:', e.message); }
  res.json({ user: publicUser(user), verification_sent: true });
});

router.get('/verify', (req, res) => {
  const row = useEmailToken(req.query.token, 'verify');
  if (!row) return res.redirect('/cont.html?verified=invalid');
  markVerified(row.user_id);
  res.redirect('/cont.html?verified=1');
});

router.post('/resend-verification', requireUser, async (req, res) => {
  if (req.user.email_verified) return res.json({ ok: true, already: true });
  if (tooMany('mail:' + req.user.id, 3, 3600 * 1000)) return fail(res, 429, 'too_many_emails', 'Am trimis deja câteva emailuri. Verifică și folderul Spam.');
  try { await sendVerification(req, req.user); res.json({ ok: true }); }
  catch (e) { console.error('Verification email failed:', e.message); fail(res, 502, 'email_send_failed', 'Emailul nu a putut fi trimis. Încearcă mai târziu.'); }
});

router.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (tooMany('login:' + req.clientIp, 20, 15 * 60 * 1000) || tooMany('login:' + email, 10, 15 * 60 * 1000)) {
    return fail(res, 429, 'too_many_attempts', 'Prea multe încercări. Așteaptă 15 minute.');
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const ok = verifyPassword(password, user ? user.password_hash : DUMMY_HASH) && !!user;
  if (!ok) return fail(res, 401, 'wrong_credentials', 'Email sau parolă greșite.');
  createSession(req, res, user.id);
  res.json({ user: publicUser(user) });
});

// Limba aleasă în aplicație: o salvăm în cont, pentru emailuri
router.post('/lang', requireUser, (req, res) => {
  const lang = normLang(req.body.lang);
  db.prepare('UPDATE users SET lang = ? WHERE id = ?').run(lang, req.user.id);
  res.json({ ok: true, lang });
});

router.post('/logout', (req, res) => {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
  setSessionCookie(req, res, '', 0);
  res.json({ ok: true });
});

router.post('/forgot', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  // Răspundem la fel indiferent dacă emailul există (nu divulgăm conturile)
  res.json({ ok: true });
  if (tooMany('forgot:' + req.clientIp, 5, 3600 * 1000)) return;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) return;
  const token = makeEmailToken(user.id, 'reset', 2);
  const link = `${baseUrl(req)}/cont.html?reset=${token}`;
  const lang = normLang(user.lang);
  sendMail(user.email, tl(lang, 'email_reset_subject'), tl(lang, 'email_reset_body', { link }))
    .catch(e => console.error('Reset email failed:', e.message));
});

router.post('/reset', (req, res) => {
  const password = String(req.body.password || '');
  if (password.length < 8 || password.length > 200) return fail(res, 400, 'password_short', 'Parola trebuie să aibă cel puțin 8 caractere.');
  const row = useEmailToken(req.body.token, 'reset');
  if (!row) return fail(res, 400, 'reset_invalid', 'Linkul de resetare e invalid sau a expirat.');
  // Linkul a ajuns pe email, deci adresa e confirmată
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), row.user_id);
  markVerified(row.user_id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.user_id); // deconectează celelalte sesiuni
  createSession(req, res, row.user_id);
  res.json({ ok: true });
});

module.exports = {
  authRouter: router, loadUser, requireUser, requireAdmin, requirePlanCredit,
  addCredits, publicUser, isAdmin, fail, routePasses, ROUTE_REDOS, testRoutesLeft, TEST_DAILY_ROUTES, FREE_PLANS, ACCOUNTS_REQUIRED
};
