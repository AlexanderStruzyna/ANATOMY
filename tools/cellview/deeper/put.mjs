// Writes the texts of deeper/<sim>.txt into <sim>/cellscn*.js. See README.md
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
const md = t => t.trim().replace(/\[\[(.+?)\]\]/g, (_, x) => { const r = x.split(';;').map(l => l.split('|').map(c => c.trim())); return '<table class="cmp"><thead><tr>' + r[0].map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' + r.slice(1).map(l => { if (l.length !== r[0].length) throw Error('table row: ' + l); return '<tr>' + l.map((c, i) => i ? `<td data-h="${r[0][i].replace(/"/g, '')}">${c}</td>` : `<th>${c}</th>`).join('') + '</tr>'; }).join('') + '</tbody></table>'; })
  .replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\s*\/\/\s*/g, '<br>').replace(/<br>(?=<table)/g, '').replace(/<\/table><br>/g, '</table>');
for (const sim of process.argv.slice(2)) {
  const files = fs.readdirSync(path.join(root, sim)).filter(f => /^cellscn\d*\.js$/.test(f)).map(f => ({f: path.join(root, sim, f)})), where = {};
  for (const o of files) { o.t = o.old = fs.readFileSync(o.f, 'utf8'); const w = {CellScenes: [], document: {}, addEventListener() {}, Math, console, Path2D: function () {}}; w.window = w; vm.runInNewContext(o.t, w); for (const s of w.CellScenes) where[s.id] = {o, s}; }
  let cur = null, n = 0, done = 0; const seen = new Set();
  const swap = (from, to) => { const forms = ["'" + from.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", '"' + from.replace(/"/g, '\\"') + '"', '`' + from + '`', "'" + from.replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'"], f = forms.find(x => cur.o.t.includes(x)); if (!f) throw Error(`${sim}.txt:${n}: text of ${cur.s.id} not found`);
    const at = cur.o.t.indexOf(f, Math.max(0, cur.o.t.search(new RegExp(`id: ?['"]${cur.s.id}['"]`)))); if (at < 0) throw Error(`${sim}.txt:${n}: not after ${cur.s.id}`); cur.o.t = cur.o.t.slice(0, at) + "'" + to.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'" + cur.o.t.slice(at + f.length); };
  for (const line of fs.readFileSync(path.join(here, sim + '.txt'), 'utf8').split('\n')) { n++; if (!line.trim() || line.startsWith('#')) continue;
    if (line[0] === '@') { cur = where[line.slice(1).trim()]; if (!cur) throw Error(`${sim}.txt:${n}: no scene ${line}`); continue; }
    const m = /^(\d+|tx)([+=~]) (.+)$/.exec(line); if (!m) throw Error(`${sim}.txt:${n}: ${line.slice(0, 60)}`);
    if (/—|→|->/.test(m[3].replace(/=>/, ''))) throw Error(`${sim}.txt:${n}: no dashes or arrows`);
    const h = m[1] === 'tx' ? cur.s.tx : cur.s.steps[+m[1]]; if (!h) throw Error(`${sim}.txt:${n}: no step ${m[1]} in ${cur.s.id}`); seen.add(cur.s.id + m[1]); let to;
    if (m[2] === '~') { const [a, b] = m[3].split(' => ').map(md); if (b && h.d.includes(b)) continue; if (!h.d.includes(a)) throw Error(`${sim}.txt:${n}: "${a.slice(0, 50)}" is not in the text`); to = h.d.replace(a, () => b ?? ''); }
    else { const x = md(m[3]); if (h.d.includes(x)) continue; to = m[2] === '=' ? x : h.d + (/^<table/.test(x) || /<\/table>$/.test(h.d) ? '' : '<br>') + x; }
    swap(h.d, to); h.d = to; done++; }
  for (const o of files) if (o.t !== o.old) fs.writeFileSync(o.f, o.t);
  const miss = Object.values(where).flatMap(({s}) => [...s.steps.map((_, i) => s.id + i), ...(s.tx ? [s.id + 'tx'] : [])]).filter(k => !seen.has(k));
  console.log(sim, 'changed', done, 'without longer text', miss.length, miss.slice(0, 12).join(' '));
}
