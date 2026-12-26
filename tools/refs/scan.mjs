// Collects every image credit the simulators ship, by evaluating their data files and walking the values.
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const SIMS = ['brain-sim','heart','lungs','vascular','nervous-system','musculoskeletal','digestive','endocrine','renal','reproductive','blood','surgery','senses','whole'];
const DATA = /^(images|partsimg|partsreuse|cellimgs|rimgdata|oipics|exampics|realimg|cellscn|cellscenes|cellanim|devinfo|structs|components|data|info|anatomy|learn|atlas|regions|closeups?|txpics)\.js$/;
function evalFile(file) {
  let src = fs.readFileSync(file, 'utf8');
  src = src.replace(/^\s*import\s[^;]+;?$/mg, '').replace(/export\s+(const|let|var)\s+(\w+)/g, 'var $2 = G.$2').replace(/export\s+(function|class)\s+(\w+)/g, 'G.$2=$1 $2').replace(/export\s+default\s+/g, 'G.default=').replace(/export\s*\{[^}]*\};?/g, '');
  const locals = [...src.matchAll(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/mg)].map(m => m[1]);
  src += '\n' + locals.map(n => `try{G.__${n}=${n}}catch(e){}`).join('\n');
  const G = {}; const win = new Proxy({}, {get: (t, k) => k in t ? t[k] : (k in G ? G[k] : undefined), set: (t, k, v) => (G[k] = v, true)});
  const noop = () => new Proxy(function(){}, {get: () => noop(), apply: () => noop()});
  const ctx = {G, window: win, self: win, globalThis: win, document: noop(), localStorage: {getItem(){return null}, setItem(){}}, console: {log(){}, warn(){}, error(){}}, addEventListener(){}, setTimeout(){}, navigator: {}, location: {search: ''}};
  try { vm.runInNewContext(src, ctx, {timeout: 2000}); } catch (e) { return {G, err: e.message}; }
  return {G};
}
const LIC = /(CC[ -]?(BY|0)[^,;)]*|Public domain|PDM|GFDL[^,;)]*|open access[^,;)]*|public\)?)/i;
export function scan(sim) {
  const dir = path.join(root, sim); const found = new Map(); const errs = [];
  const add = (src, o) => { if (!src || !/\.(jpe?g|png|gif|webp|svg)$/i.test(src)) return; src = src.replace(/^\.\//, '');
    const cur = found.get(src); if (!cur || (!cur.page && o.page) || (!cur.credit && o.credit)) found.set(src, {...cur, ...Object.fromEntries(Object.entries(o).filter(([, v]) => v))}); };
  const walk = (v, depth = 0) => {
    if (depth > 8 || v == null || typeof v !== 'object') return;
    if (Array.isArray(v)) {
      if (typeof v[0] === 'string' && /\.(jpe?g|png|gif|webp)$/i.test(v[0]) && typeof v[1] === 'string') {
        // [src, credit, page, cap] (partsreuse), [src, cap, credit, page, licence] (blood images.js) or [src, cap, credit] (exampics)
        if (v.length >= 5 && /^https?:/.test(v[3] || '')) add(v[0], {cap: v[1], credit: v[2], page: v[3], lic: v[4] || ''});
        else if (LIC.test(v[1]) || /^https?:/.test(v[2] || '')) add(v[0], {credit: v[1], page: /^https?:/.test(v[2] || '') ? v[2] : '', cap: v[3] || ''});
        else if (typeof v[2] === 'string') add(v[0], {cap: v[1], credit: v[2]});
      }
      v.forEach(x => walk(x, depth + 1)); return;
    }
    const src = v.src || v.file || v.img;
    if (typeof src === 'string') {
      const credit = v.credit || ((v.a || v.j) && v.l ? [v.a, v.j, v.l].filter(Boolean).join(', ') : '') || v.lic || '';
      add(src, {credit, page: v.page || v.u || v.url || '', cap: v.cap || v.d || '', lic: v.l || ''});
    }
    else if (typeof v.k === 'string' && typeof v.credit === 'string' && sim === 'reproductive') add('img/atlas/' + v.k + '.jpg', {credit: v.credit, page: v.page || '', cap: v.n ? v.n + ': ' + (v.cap || '') : v.cap || ''});
    for (const k in v) walk(v[k], depth + 1);
  };
  for (const f of fs.readdirSync(dir)) if (DATA.test(f)) { const r = evalFile(path.join(dir, f)); if (r.err) errs.push(f + ': ' + r.err); walk(r.G); }
  // partsimg: slug -> [file, 'File:...'] (Wikimedia Commons, licence on the file page)
  const pf = path.join(dir, 'partsimg.js'), pi = fs.existsSync(pf) ? evalFile(pf).G.PARTS_IMG || {} : {};
  // or [file, 'author, licence', source page, caption] (2026-12-20 onward)
  for (const k in pi) { const [f, t, u, c] = pi[k]; found.set('img/parts/' + f, /^File:/.test(t) ? {credit: 'Wikimedia Commons: ' + t.replace(/^File:/, ''), page: 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'))} : {credit: t, page: u || '', cap: c || ''}); }
  const files = []; const rec = d => { if (!fs.existsSync(d)) return; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? rec(p) : files.push(path.relative(dir, p)); } };
  rec(path.join(dir, 'img'));
  for (const j of ['img/parts/oi-credits.json']) if (fs.existsSync(path.join(dir, j))) walk(JSON.parse(fs.readFileSync(path.join(dir, j), 'utf8')));
  const imgs = files.filter(f => /\.(jpe?g|png|gif|webp|svg)$/i.test(f)); files.length = 0; files.push(...imgs);
  return {found, files, errs};
}
if (process.argv[1] === new URL(import.meta.url).pathname) for (const s of SIMS) {
  const {found, files, errs} = scan(s);
  const miss = files.filter(f => !found.get(f)?.credit); const nopage = files.filter(f => found.get(f)?.credit && !found.get(f).page);
  console.log(s, 'files', files.length, 'credited', files.length - miss.length, 'no page', nopage.length, 'errs', errs.join(' | '));
  if (miss.length) console.log('  MISSING:', miss.join(' '));
}
