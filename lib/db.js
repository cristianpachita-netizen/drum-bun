// Baza de date: SQLite inclus în Node (node:sqlite, Node 22.13+), fișier în DATA_DIR.
// Pe Railway/alt hosting, DATA_DIR trebuie să fie pe un volum persistent, altfel conturile
// și fotografiile se pierd la fiecare deploy.
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
fs.mkdirSync(path.join(DATA_DIR, 'photos', 'original'), { recursive: true });
fs.mkdirSync(path.join(DATA_DIR, 'photos', 'web'), { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'drumbun.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  email_verified INTEGER NOT NULL DEFAULT 0,
  credits INTEGER NOT NULL DEFAULT 0,
  free_granted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_ip TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Tokenuri de o singură folosință: confirmare email și resetare parolă
CREATE TABLE IF NOT EXISTS email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify', 'reset')),
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);

-- Orice modificare a soldului de planuri, cu motiv (audit + calcul recompense)
CREATE TABLE IF NOT EXISTS credit_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,          -- free_signup | plan | plan_redo (0) | plan_test (0) | plan_refund | photo_reward | purchase | admin
  ref TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Rute plătite care mai pot fi refăcute gratuit (aceeași rută, alte opțiuni)
CREATE TABLE IF NOT EXISTS route_passes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  route_key TEXT NOT NULL,       -- public/route-key.js
  free_left INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, route_key)
);

-- Cereri din pagina „Expediții”; se șterg singure după 12 luni (expeditions.js)
CREATE TABLE IF NOT EXISTS expedition_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lang TEXT NOT NULL,
  email TEXT NOT NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  days INTEGER NOT NULL,
  depart TEXT, people INTEGER, vehicle TEXT, note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sha256 TEXT NOT NULL UNIQUE,
  dhash TEXT NOT NULL,
  original_file TEXT NOT NULL,
  web_file TEXT,
  width INTEGER, height INTEGER, bytes INTEGER,
  mime TEXT,
  has_exif INTEGER NOT NULL DEFAULT 0,
  camera TEXT,
  city TEXT, country TEXT, description TEXT,
  status TEXT NOT NULL DEFAULT 'checking',  -- checking | rejected_auto | pending | approved | rejected
  check_result TEXT,                        -- JSON: verificări automate + verdict AI
  ai_score INTEGER,
  reject_reason TEXT,
  license_version TEXT NOT NULL,
  license_accepted_at TEXT NOT NULL,
  uploader_ip TEXT,
  reviewed_by INTEGER,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS photos_user ON photos(user_id);
CREATE INDEX IF NOT EXISTS photos_status ON photos(status);
`);

// Migrări simple: coloane adăugate după prima versiune a schemei
function addColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
  if (!cols.includes(column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
addColumn('users', 'lang', "TEXT NOT NULL DEFAULT 'en'");      // limba pentru emailuri
addColumn('photos', 'reject_codes', 'TEXT');                    // JSON: coduri de respingere, traduse în client
addColumn('photos', 'lat', 'REAL');                             // locul fotografiei (din GPS sau setat la moderare);
addColumn('photos', 'lon', 'REAL');                             //   folosit doar pe server, nu se trimite clienților
addColumn('photos', 'quality', 'INTEGER');                      // 1..10, pentru alegerea celei mai bune fotografii

// Tranzacție simplă (node:sqlite nu are helper .transaction())
function tx(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

module.exports = { db, tx, DATA_DIR };
