// Puts the explanations of tools/cellview/words/<sim>.txt into the close-ups of that simulator (<sim>/cellscn*.js).
//   node tools/cellview/words.mjs lungs            put the words in      add --list to print what a simulator says now
// File format:   ## scene id          then one line for each step, in order:   title | text      and   tx | name | text   for the treatment
// In the text **bold** marks a term, and // starts a new paragraph. Every step opens with what is in the picture, then why, then what it means at the bedside.
import fs from 'node:fs';
const sim = process.argv[2], files = fs.readdirSync(sim).filter(f => /^cellscn\d*\.js$/.test(f)).sort(), T = {}, STR = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/;
globalThis.window = {}; globalThis.document = {createElement: () => ({getContext: () => ({}), style: {}}), querySelector: () => null, addEventListener() {}};
const scenes = f => { window.CellScenes = []; (0, eval)(fs.readFileSync(`${sim}/${f}`, 'utf8')); return window.CellScenes; };
if (process.argv[3] === '--list') { for (const f of files) for (const s of scenes(f)) { console.log(`\n## ${s.id}   (${f}, ${s.title})`); s.steps.forEach(x => console.log(`${x.t} | ${x.d}`)); if (s.tx) console.log(`tx@${s.tx.at || 0} | ${s.tx.on} | ${s.tx.d}`); } process.exit(); }
let cur = null; for (const l of fs.readFileSync(`tools/cellview/words/${sim}.txt`, 'utf8').split('\n')) { if (!l.trim() || l[0] === '#' && l[1] !== '#') continue; const h = /^## (\S+)/.exec(l); if (h) { cur = T[h[1]] = {steps: [], tx: null}; continue; } const p = l.split(' | '); if (p[0] === 'tx') cur.tx = p.slice(1); else cur.steps.push(p); if (p.length !== (p[0] === 'tx' ? 3 : 2)) throw Error('line: ' + l.slice(0, 90)); }
const html = t => t.trim().replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/ *\/\/ */g, '<br>'), q = t => "'" + t.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; let n = 0, seen = new Set();
for (const f of files) { let s = fs.readFileSync(`${sim}/${f}`, 'utf8'); const list = scenes(f);
  for (const c of list) { const w = T[c.id]; if (!w) continue; seen.add(c.id); if (w.steps.length !== c.steps.length) throw Error(`${c.id}: ${c.steps.length} steps in the picture, ${w.steps.length} in the words`);
    const at = [...s.matchAll(/\bid: *(['"])([\w-]+)\1/g)].find(m => m[2] === c.id).index; let pos = at;
    const swap = (key, now, to) => { const re = new RegExp(`\\b${key}: *`, 'g'); re.lastIndex = pos; for (let m; (m = re.exec(s));) { const g = STR.exec(s.slice(re.lastIndex)); if (!g || g.index) continue; if ((0, eval)(g[0]) !== now) continue; s = s.slice(0, re.lastIndex) + q(to) + s.slice(re.lastIndex + g[0].length); pos = re.lastIndex; n++; return; } throw Error(`${c.id}: not found: ${key} ${now.slice(0, 50)}`); };
    c.steps.forEach((x, i) => { swap('t', x.t, w.steps[i][0].trim()); swap('d', x.d, html(w.steps[i][1])); });
    if (w.tx && c.tx) { pos = at; const i = s.slice(at).search(/\btx: *\{/); pos = at + i; swap('on', c.tx.on, w.tx[0].trim()); pos = at + i; swap('d', c.tx.d, html(w.tx[1])); } }
  fs.writeFileSync(`${sim}/${f}`, s); }
for (const k of Object.keys(T)) if (!seen.has(k)) throw Error('no scene ' + k); console.log(sim, n, 'texts in', seen.size, 'close-ups');
