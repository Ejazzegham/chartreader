// Checks that every translated ICT lesson has exactly the shape of its English lesson, and that nothing was lost in translation.
// Run: node scripts/check-ict-tx.js   (needs esbuild, which comes with the project's tooling; `npm i -D esbuild` if it is missing)
const path = require('path'), esbuild = require('esbuild');
const S = path.join(__dirname, '..', 'site') + path.sep;
const load = (f) => { const o = esbuild.buildSync({ entryPoints: [S + f], bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'silent' }); const m = { exports: {} }; new Function('module', 'exports', 'require', o.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const { ICT_PAIRS } = load('ict-bodies.ts');
const LANGS = ['ur', 'hi', 'nl', 'ar', 'es'];
const errors = [], warns = [];
// numbers are compared by their digits only, so 2.5 matches 2,5 and 5,000 matches 5.000 (languages write decimals and thousands differently)
const nums = (s) => (s.match(/\d[\d.,]*\d|\d/g) || []).map((x) => x.replace(/[.,]/g, ''));
const caps = (s) => s.match(/\b[A-Z]{2,}(?:\/[A-Z]{2,})?\b/g) || [];

function leaf(en, t, where, lang, map) {
  if (typeof t !== 'string' || !t.trim()) return errors.push(`${lang} ${where}: missing or empty`);
  if (/[\u0000-\u0008]|\\n/.test(t)) errors.push(`${lang} ${where}: control character`);
  const tn = nums(t);
  for (const n of nums(en)) if (!tn.includes(n)) errors.push(`${lang} ${where}: number ${n} from the English is not in the translation`);
  const tt = t;
  for (const c of caps(en)) if (!tt.includes(c)) warns.push(`${lang} ${where}: ${c} from the English is not in the translation`);
  const r = t.length / en.length;
  if (en.length > 60 && (r < 0.45 || r > 2.6)) warns.push(`${lang} ${where}: length ratio ${r.toFixed(2)} looks off`);
  if (en.length > 25 && t === en) errors.push(`${lang} ${where}: left in English`);
  if (map.has(en) && map.get(en) !== t) errors.push(`${lang} ${where}: the same English text is translated two different ways (the site keeps only one)`);
  map.set(en, t);
}
function walk(en, t, where, lang, map, keys) {
  if (typeof en === 'string') return leaf(en, t, where, lang, map);
  if (Array.isArray(en)) {
    if (!Array.isArray(t) || t.length !== en.length) return errors.push(`${lang} ${where}: expected ${en.length} items, found ${Array.isArray(t) ? t.length : 'none'}`);
    return en.forEach((x, i) => walk(x, t[i], `${where}[${i}]`, lang, map, keys));
  }
  if (en && typeof en === 'object') {
    if (!t || typeof t !== 'object') return errors.push(`${lang} ${where}: missing`);
    const mine = Object.keys(en).filter((k) => keys.includes(k) && (typeof en[k] !== 'number'));
    for (const k of mine) walk(en[k], t[k], `${where}.${k}`, lang, map, keys);
    for (const k of Object.keys(t)) if (!mine.includes(k)) errors.push(`${lang} ${where}.${k}: not in the English lesson`);
  }
}
const KEYS = ['h', 'p', 'list', 'parts', 'h3', 'img', 'alt', 'caption', 'callout', 'title', 'text', 'sections', 'intro', 'takeaways'];
let checked = 0;
for (const lang of LANGS) {
  const map = new Map();
  for (const [en, t] of ICT_PAIRS[lang]) {
    checked++;
    const top = { intro: en.intro, sections: en.sections, takeaways: en.takeaways };
    // the shared callout is written once in ict-shared-tx.ts, so its "tone" is not part of the translation
    walk(top, t, en.slug, lang, map, KEYS);
  }
}
console.log(`ICT translations checked: ${checked} lesson files`);
warns.forEach((w) => console.log('warn  ' + w));
errors.forEach((e) => console.log('ERROR ' + e));
console.log(errors.length ? `\n${errors.length} problem(s)` : '\nAll translated lessons match their English lesson.');
process.exit(errors.length ? 1 : 0);
