// Builds references.js for the home page References panel: every image the simulators ship (with its credit, licence
// and source page) plus the per-case literature sources stored in the case data. Run: node tools/refs/build.mjs
// Rerun after adding images or cases to any simulator. Curated items (models, software, guidelines) live in references.html.
import fs from 'fs'; import path from 'path'; import vm from 'vm';
import {scan, SIMS} from './scan.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const NAME = {'brain-sim':'Brain', heart:'Heart', lungs:'Lungs and ventilator', vascular:'Vascular', 'nervous-system':'Nervous system', musculoskeletal:'Musculoskeletal', digestive:'Digestive', endocrine:'Endocrine', renal:'Kidney and urinary', reproductive:'Reproductive', blood:'Blood and lab chemistry', surgery:'Surgery', senses:'Skin, eyes, ears, nose and throat', whole:'Whole patient', scans:'Step by step scans (six simulators)'};
export function licence(credit) {
  const c = credit.replace(/\s+/g, ' ');
  let m = c.match(/CC[ -]?BY(?:[ -](?:NC|SA|ND))*(?:[ -]?\d\.\d)?(?: ?(?:Japan|JP|IGO))?/i);
  if (m) return m[0].toUpperCase().replace(/^CC[ -]?BY/, 'CC BY').replace(/-/g, '-').replace(/ (\d)/, ' $1').replace(/BY ?(NC|SA|ND)/, 'BY-$1').replace(/(NC|SA) ?(SA|ND)/, '$1-$2').replace(/(\D)(\d\.\d)/, '$1 $2').replace(/  +/g, ' ').trim();
  if (/\bCC0\b|CC ?Zero/i.test(c)) return 'CC0';
  if (/public domain|\bPDM\b/i.test(c)) return 'Public domain';
  if (/GFDL/i.test(c)) return 'GFDL';
  if (/MedPix/i.test(c)) return 'MedPix (NLM)';
  if (/free use with attribution/i.test(c)) return 'Free use with attribution';
  if (/open access/i.test(c)) return 'Open access (CC)';
  return 'See source';
}
function evalG(files) {
  const G = {};
  for (const f of files) {
    let src = fs.readFileSync(f, 'utf8').replace(/^\s*import\s[^;]+;?$/mg, '').replace(/export\s+(const|let|var)\s+(\w+)/g, 'var $2 = G.$2').replace(/export\s+function\s+(\w+)/g, 'function $1');
    const ctx = {G, window: {}, document: {}, console}; for (const k in G) ctx[k] = G[k];
    try { vm.runInNewContext(src, ctx); } catch (e) { console.warn('eval', f, e.message); }
  }
  return G;
}
// licences checked by hand on the source page where the stored credit did not name one (2026-12-10)
const FIX = {};
// Open-i gives MedPix teaching cases short ids that are not PubMed Central articles: link MedPix itself
const fixPage = (page, credit) => /MedPix/i.test(credit) && /articles\/PMC\d{1,4}\/?$/.test(page) ? 'https://medpix.nlm.nih.gov/' : page.replace(/^https:\/\/www\.ncbi\.nlm\.nih\.gov\/pmc\/articles\/(PMC\d+)\/?$/, 'https://pmc.ncbi.nlm.nih.gov/articles/$1/');
const out = {sims: NAME, img: [], lit: []};
const count = {};
for (const s of SIMS) {
  const {found, files} = scan(s);
  for (const f of files.sort()) {
    const r = found.get(f); if (!r?.credit) { console.warn('NO CREDIT', s, f); continue; }
    const fx = FIX[s + ' ' + f]; if (fx) Object.assign(r, {credit: fx.credit});
    let lic = fx?.lic || licence(r.credit + ' ' + (r.lic || ''));
    if (/MedPix/i.test(r.credit) && !/^CC/.test(lic)) lic = 'MedPix (NLM)';
    count[lic] = (count[lic] || 0) + 1;
    out.img.push([s, f, (r.cap || '').replace(/\s+/g, ' ').trim(), r.credit.replace(/\s+/g, ' ').trim(), fixPage(r.page || '', r.credit), lic]);
  }
}
// steppics.js: the real patient pictures of the test steps (the entries that point into a simulator's folder are listed there already)
{
  const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'steppics.js'), 'utf8'), {window: w});
  for (const q of Object.values(w.STEPPICS)) if (q.src.startsWith('scans/')) { const lic = licence(q.credit); count[lic] = (count[lic] || 0) + 1; out.img.push(['scans', q.src.slice(6), q.cap, q.credit, q.page, lic]); }
}
// digestive: each case's mechanism and the guidelines/trials it was checked against
{
  const d = path.join(root, 'digestive');
  const G = evalG(['cases2.js', 'cases3.js', 'cases4.js', 'cases5.js', 'cases6.js', 'cases.js', 'casedepth.js'].map(f => path.join(d, f)));
  const names = Object.fromEntries([...(G.CASES || []), ...(G.MORE || [])].map(c => [c.id, c.n]));
  const depth = G.DEPTH || {};
  for (const [id, v] of Object.entries(depth)) if (v.s) out.lit.push(['digestive', names[id] || id, v.s]);
  out.lit.sort((a, b) => a[1].localeCompare(b[1]));
}
fs.writeFileSync(path.join(root, 'references.js'), '// Made by tools/refs/build.mjs: every image the simulators ship ([sim, file, caption, credit, source page, licence])\n// and per-case literature ([sim, case, sources]). Do not edit by hand.\nwindow.REFS = ' + JSON.stringify(out).replace(/\],\[/g, '],\n[') + ';\n');
console.log('images', out.img.length, 'case sources', out.lit.length); console.log(count);
