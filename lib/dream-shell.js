// Dream Route: bara de sus, comună tuturor paginilor, și textele pe limbi
const fs = require('fs');
const path = require('path');
const EXPEDITIONS = require('./expedition-texts');

const DIR = path.join(__dirname, 'dream-texts');
const TEXTS = Object.fromEntries(fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => [f.slice(0, -5), JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))]));
const ALL = Object.keys(TEXTS);
// Beta: only the languages of the target markets (France, Germany, Spain, Italy, Benelux, the Nordics, UK) are offered.
// DREAM_LANGS=all shows every language; DREAM_LANGS=en,de,... sets the list.
const BETA = ['en', 'de', 'fr', 'es', 'it', 'nl', 'da', 'sv', 'fi'];
const want = (process.env.DREAM_LANGS || '').trim();
const LANGS = want === 'all' ? ALL : (want ? want.split(',').map(x => x.trim()) : BETA).filter(l => ALL.includes(l));
// The brand name lives only here (DREAM_BRAND), so a new name is one setting; the contact address likewise (DREAM_CONTACT)
const BRAND = (process.env.DREAM_BRAND || 'Dream Route').trim(), CONTACT = (process.env.DREAM_CONTACT || 'contact@dreamroute.eu').trim();
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brandHtml = () => { const w = BRAND.toUpperCase().split(/\s+/); return w.length > 1 ? `${esc(w.slice(0, -1).join(' '))} <b>${esc(w[w.length - 1])}</b>` : `<b>${esc(w[0])}</b>`; };
// Fonts live on our own server (public/fonts): no visitor IP goes to Google (GDPR); Manrope covers Latin, Cyrillic and Greek for all 24 EU languages
const FONTS = '/fonts/dream-fonts.css';

const homeOf = (l) => `/${l}/home`, discoverOf = (l) => `/${l}/discover`, aiOf = (l) => `/${l}/ai`, plannerOf = (l) => (l === 'en' ? '/' : '/' + l);
const expeditionsOf = (l) => `/${l}/${EXPEDITIONS[l].slug}`;
const own = (l) => new Intl.DisplayNames([l], { type: 'language' }).of(l).replace(/^\p{Ll}/u, c => c.toUpperCase());

// alts: [[limbă, adresă], …] pentru selectorul de limbă; fără el, pagina își schimbă singură limba
function bar(l, current, alts = []) {
  const link = (name, href) => `<a href="${href}"${name === current ? ' aria-current="page"' : ''}>${name}</a>`;
  const select = alts.length > 1 ? `<select aria-label="${TEXTS[l].langs}" onchange="location.href=this.value+location.search">${alts.map(([x, u]) => `<option value="${u}"${x === l ? ' selected' : ''}>${own(x)}</option>`).join('')}</select>` : '';
  return `<div class="wide bar"><a class="dr-brand" href="${homeOf(l)}"><img src="/dream/mark.svg" alt="" width="54" height="48"><span>${brandHtml()}</span><i class="beta">Beta</i></a>
<nav class="menu">${link('Discover', discoverOf(l))}${link('AI', aiOf(l))}${link('Planner', plannerOf(l))}${link('Expeditions', expeditionsOf(l))}${select}</nav></div>`;
}

module.exports = { BRAND, CONTACT, TEXTS, ALL, LANGS, FONTS, bar, homeOf, discoverOf, aiOf, plannerOf, expeditionsOf };
