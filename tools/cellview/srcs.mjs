// Puts the sources of words/sources.lst into the close-ups:  node tools/cellview/srcs.mjs   (then node tools/institution/build.mjs)
import fs from 'node:fs';
import {known, sources} from './sources.mjs';
const q = t => "'" + t.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; let n = 0;
const by = {}; for (const k of known()) { const [sim, id] = k.split(':'); if (sim.length > 1) (by[sim] ??= new Set()).add(id); }
for (const sim in by) { const left = new Set(by[sim]);
  for (const f of fs.readdirSync(sim).filter(f => /^cellscn\d*\.js$/.test(f))) { let s = fs.readFileSync(`${sim}/${f}`, 'utf8');
    for (const id of by[sim]) { const m = new RegExp(`\\{\\s*id: '${id}',`).exec(s); if (!m) continue; left.delete(id); const head = m.index + m[0].length, end = s.indexOf('steps: [', head);
      const src = ` src: [${sources(sim + ':' + id).map(([a, b]) => `[${q(a)}, ${q(b)}]`).join(', ')}],`;
      const h = s.slice(head, end).replace(/ src: \[\[.*?\]\],/, '').replace(/\n? *\bsrc: '(?:\\.|[^'\\])*',/, ''); s = s.slice(0, head) + src + h + s.slice(end); n++; }
    fs.writeFileSync(`${sim}/${f}`, s); }
  if (left.size) throw Error(`${sim}: no close-up ${[...left]}`); }
console.log(n, 'close-ups with sources');
