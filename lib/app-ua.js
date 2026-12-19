// User-Agent comun pentru serviciile externe (Wikimedia, OpenStreetMap/Nominatim, OSRM, Eurostat…).
// Regulile lor cer ca aplicațiile să se identifice cu un site și un contact: PUBLIC_URL și
// CONTACT_EMAIL din .env (ex. https://drum-bun.eu, contact@dreamroute.eu). Fără ele, un nume generic.
const site = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const contact = process.env.CONTACT_EMAIL || '';
const details = [site, contact].filter(Boolean).join('; ') || 'travel planner';

module.exports = { APP_UA: `DrumBun/1.0 (${details})` };
