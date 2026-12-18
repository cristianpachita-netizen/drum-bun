// Discover și AI: rezultate păstrate în baza de date și limită zilnică. Doar căutările noi, cele plătite, se numără.
const { db } = require('./db');

db.exec('CREATE TABLE IF NOT EXISTS dream_cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, at INTEGER NOT NULL)');
const KEEP_DAYS = 60, DAY = 24 * 3600 * 1000;
// Budget cap: 60 paid searches a day (about 0.03 $ each, so about 55 $ a month at most), 10 per visitor.
// The counts are kept in the database, so a restart does not reset them; a search that fails gives its place back.
const PER_IP = Number(process.env.DREAM_PER_IP) || 10, TOTAL = Number(process.env.DREAM_TOTAL) || 60;
db.exec('CREATE TABLE IF NOT EXISTS dream_quota (day TEXT NOT NULL, ip TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, ip))');
const pending = new Map();
const today = () => new Date().toISOString().slice(0, 10);

function take(ip) {
  const d = today();
  const n = (db.prepare('SELECT n FROM dream_quota WHERE day = ? AND ip = ?').get(d, ip) || { n: 0 }).n;
  const total = db.prepare('SELECT COALESCE(SUM(n), 0) AS t FROM dream_quota WHERE day = ?').get(d).t;
  if (n >= PER_IP || total >= TOTAL) throw Object.assign(new Error('limita zilnică: ' + (total >= TOTAL ? 'totală' : 'pe IP')), { code: 'limit' });
  db.prepare('INSERT INTO dream_quota (day, ip, n) VALUES (?, ?, 1) ON CONFLICT (day, ip) DO UPDATE SET n = n + 1').run(d, ip);
  return d;
}
const giveBack = (d, ip) => db.prepare('UPDATE dream_quota SET n = n - 1 WHERE day = ? AND ip = ? AND n > 0').run(d, ip);

// Rezultatul păstrat sau unul nou; două cereri identice deodată se plătesc o singură dată
async function cached(key, ip, make) {
  const row = db.prepare('SELECT value FROM dream_cache WHERE key = ? AND at > ?').get(key, Date.now() - KEEP_DAYS * DAY);
  if (row) return JSON.parse(row.value);
  if (!pending.has(key)) {
    const d = take(ip);
    pending.set(key, make().then(v => {
      db.prepare('INSERT OR REPLACE INTO dream_cache (key, value, at) VALUES (?, ?, ?)').run(key, JSON.stringify(v), Date.now());
      return v;
    }, e => { giveBack(d, ip); throw e; }).finally(() => pending.delete(key)));
  }
  return pending.get(key);
}

// Date gratuite care se schimbă rar (locurile din jurul unui oraș): păstrate câteva zile, fără limită
async function kept(key, days, make) {
  const row = db.prepare('SELECT value FROM dream_cache WHERE key = ? AND at > ?').get(key, Date.now() - days * DAY);
  if (row) return JSON.parse(row.value);
  if (!pending.has(key)) {
    pending.set(key, make().then(v => {
      db.prepare('INSERT OR REPLACE INTO dream_cache (key, value, at) VALUES (?, ?, ?)').run(key, JSON.stringify(v), Date.now());
      return v;
    }).finally(() => pending.delete(key)));
  }
  return pending.get(key);
}

const cleanup = () => {
  db.prepare('DELETE FROM dream_cache WHERE at < ?').run(Date.now() - KEEP_DAYS * DAY);
  db.prepare('DELETE FROM dream_quota WHERE day < ?').run(new Date(Date.now() - 7 * DAY).toISOString().slice(0, 10));
};
cleanup();
setInterval(cleanup, DAY).unref();

module.exports = { cached, kept };
