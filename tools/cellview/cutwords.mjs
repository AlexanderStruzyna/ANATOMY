// Puts the step texts of tools/cellview/words/cuts.txt into the insertion cutaways:
// cutlib.js, cutlib2.js (root, then copied to the sims) and renal/cutspecs.js. Run again after every change of the texts.
// The texts end up in one block at the end of each file and replace t, x and phys of the steps.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {sources} from './sources.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '../..');
const A = '\n// ---- step texts from tools/cellview/words/cuts.txt (written by cutwords.mjs, do not edit here) ----\n', B = '// ---- end of step texts ----\n';
const W = {}; let cur = null, st = null, bad = [];
for (const l of fs.readFileSync(path.join(HERE, 'words/cuts.txt'), 'utf8').split('\n')) {
  if (l.startsWith('## ')) { cur = W[l.slice(3).trim()] = []; st = null; }
  else if (!cur || !l.trim()) continue;
  else if (l.startsWith('# ')) cur.push(st = {t:l.slice(2).trim(), x:'', p:''});
  else if (l.startsWith('= ')) cur.push({ref:l.slice(2).trim()});
  else if (l.startsWith('> ')) st.p = l.slice(2).trim();
  else st.x += (st.x ? ' ' : '') + l.trim();
}
const get = (k, i, d = 0) => { const s = W[k]?.[i]; if (!s || d > 5) { bad.push(`${k}.${i} not found`); return {t:'', x:'', p:''}; } if (!s.ref) return s; const m = s.ref.match(/^(.+)\.(\d+)$/); return get(m[1], +m[2], d + 1); };
const strip = f => { const s = fs.readFileSync(f, 'utf8'), a = s.indexOf(A); return a < 0 ? s : s.slice(0, a) + s.slice(s.indexOf(B, a) + B.length); };
const out = []; let n = 0;
for (const [file, pre, name] of [['cutlib.js', 'c', 'CUT'], ['cutlib2.js', 'c', 'CUT2'], ['renal/cutspecs.js', 'k', 'CUT']]) {
  const f = path.join(ROOT, file), base = strip(f), lib = (await import(pathToFileURL(f) + '?w'))[name];
  const T = {}, Q = {}, idx = new Map(), list = [];
  for (const k of Object.keys(lib)) {
    const id = pre + ':' + k; if (!W[id]) { bad.push(id + ' has no texts'); continue; }
    if (W[id].length !== lib[k].steps.length) { bad.push(`${id}: ${W[id].length} texts, ${lib[k].steps.length} steps`); continue; }
    if (sources(id)) Q[k] = sources(id); else bad.push(id + ' has no source in sources.lst');
    T[k] = W[id].map((_, i) => { const s = get(id, i); if (!s.x || !s.p) bad.push(`${id}.${i}: text or why missing`); n++; if (!idx.has(s)) { idx.set(s, list.length); list.push([s.t, s.x, s.p]); } return idx.get(s); });
  }
  const js = `${A}{ const W = [\n${list.map(a => JSON.stringify(a)).join(',\n')}];\n  const T = ${JSON.stringify(T)};\n  const Q = ${JSON.stringify(Q)};\n  for (const k in Q) ${name}[k].src = Q[k];\n  for (const k in T) ${name}[k].steps = ${name}[k].steps.map((s, i) => { const w = W[T[k][i]]; return {...s, t:w[0], x:w[1], phys:w[2]}; }); }\n${B}`;
  out.push([f, base.replace(/\n*$/, '\n') + js]);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
for (const [f, s] of out) { fs.writeFileSync(f, s); if (!f.includes('renal')) for (const d of fs.readdirSync(ROOT)) { const c = path.join(ROOT, d, path.basename(f)); if (fs.existsSync(c)) fs.writeFileSync(c, s); } }
console.log(n + ' steps written');
