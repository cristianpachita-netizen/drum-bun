// Textele paginii „Expediții”, câte un fișier pe limbă în expedition-texts/. Prețurile sunt în expeditions.js.
// Engleza e limba de bază: celelalte se traduc după ea și trebuie să aibă exact aceleași câmpuri.
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, 'expedition-texts');
const read = (l) => JSON.parse(fs.readFileSync(path.join(DIR, l + '.json'), 'utf8'));
const shape = (o) => (o && typeof o === 'object' ? Object.keys(o).map(k => k + ':' + shape(o[k])).join() : typeof o);

const en = read('en');
const TEXTS = { en };
for (const l of fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort()) {
  const x = read(l);
  if (shape(x) !== shape(en)) throw new Error(`expedition-texts/${l}.json nu are aceleași câmpuri ca en.json`);
  TEXTS[l] = x;
}
module.exports = TEXTS;
