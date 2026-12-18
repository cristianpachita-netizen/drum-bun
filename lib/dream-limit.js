// Discover și AI: rezultate păstrate în baza de date și limită zilnică. Doar căutările noi, cele plătite, se numără.
const { db } = require('./db');

db.exec('CREATE TABLE IF NOT EXISTS dream_cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, at INTEGER NOT NULL)');
const KEEP_DAYS = 60, DAY = 24 * 3600 * 1000;
const PER_IP = Number(process.env.DREAM_PER_IP) || 20, TOTAL = Number(process.env.DREAM_TOTAL) || 300;

let day = '', total = 0;
const perIp = new Map(), pending = new Map();

function take(ip) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== day) { day = d; total = 0; perIp.clear(); }
  const n = perIp.get(ip) || 0;
  if (n >= PER_IP || total >= TOTAL) throw Object.assign(new Error('limita zilnică: ' + (total >= TOTAL ? 'totală' : 'pe IP')), { code: 'limit' });
  perIp.set(ip, n + 1);
  total++;
}

// Rezultatul păstrat sau unul nou; două cereri identice deodată se plătesc o singură dată
async function cached(key, ip, make) {
  const row = db.prepare('SELECT value FROM dream_cache WHERE key = ? AND at > ?').get(key, Date.now() - KEEP_DAYS * DAY);
  if (row) return JSON.parse(row.value);
  if (!pending.has(key)) {
    take(ip);
    pending.set(key, make().then(v => {
      db.prepare('INSERT OR REPLACE INTO dream_cache (key, value, at) VALUES (?, ?, ?)').run(key, JSON.stringify(v), Date.now());
      return v;
    }).finally(() => pending.delete(key)));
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

const cleanup = () => db.prepare('DELETE FROM dream_cache WHERE at < ?').run(Date.now() - KEEP_DAYS * DAY);
cleanup();
setInterval(cleanup, DAY).unref();

module.exports = { cached, kept };
