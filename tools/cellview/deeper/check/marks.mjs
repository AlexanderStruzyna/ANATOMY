// Marks close-ups whose longer text holds a dose that no source has confirmed yet (unconfirmed.lst):
//   node tools/cellview/deeper/check/marks.mjs      (after put.mjs and srcs.mjs; then node tools/institution/build.mjs)
// Writes  unc: '...'  into the scene; cellview.js shows it as "Not yet checked against a source: ...".
import fs from 'node:fs';
const here = 'tools/cellview/deeper/', L = fs.readFileSync(here + 'check/unconfirmed.lst', 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => { const i = l.lastIndexOf(' => '); return [new RegExp(l.slice(0, i)), l.slice(i + 4)]; });
let n = 0, used = new Set();
for (const f of fs.readdirSync(here).filter(f => f.endsWith('.txt'))) { const sim = f.slice(0, -4), T = {}; let cur;
  for (const l of fs.readFileSync(here + f, 'utf8').split('\n')) { if (l[0] === '@') { cur = l.slice(1).trim().split(/\s/)[0]; continue; } if (cur) T[cur] = (T[cur] || '') + l + '\n'; }
  for (const cf of fs.readdirSync(sim).filter(f => /^cellscn\d*\.js$/.test(f))) { let s = fs.readFileSync(`${sim}/${cf}`, 'utf8');
    s = s.replace(/ unc: '(?:\\.|[^'\\])*',/g, '');
    for (const id in T) { const hit = L.filter(([re], i) => re.test(T[id]) && used.add(i)).map(x => x[1]); if (!hit.length) continue;
      const m = new RegExp(`\\{\\s*id: '${id}',`).exec(s); if (!m) continue; const at = m.index + m[0].length;
      s = s.slice(0, at) + ` unc: '${[...new Set(hit)].join(', ').replace(/'/g, "\\'")}',` + s.slice(at); n++; }
    fs.writeFileSync(`${sim}/${cf}`, s); } }
L.forEach(([re, lab], i) => { if (!used.has(i)) console.log('no text matches:', lab, re.source); });
console.log(n, 'close-ups marked');
