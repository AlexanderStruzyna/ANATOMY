// Writes institution/know.js (notes.mjs joined with whole/moreinfo.js: how a treatment is done, why it works, numbers, easy mistakes) and institution/scenes.js: the words of every animated close-up (cellscn*.js) and every insertion cutaway (cutlib.js, cutlib2.js,
// renal/cutspecs.js), so that the lessons can plan their steps before a scene is opened. Run again after a scene is added or changed:
//   node tools/institution/build.mjs            write the file
//   node tools/institution/build.mjs --check    exit 1 when the file is out of date, or when institution/stage.js asks for other versions than the scenes do
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), at = f => path.join(ROOT, f), read = f => fs.readFileSync(at(f), 'utf8');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scn'));
const mod = async f => { const t = path.join(tmp, f.replace(/\W/g, '_') + '.mjs'); fs.writeFileSync(t, read(f)); return import(pathToFileURL(t)); };

const cells = [];
globalThis.window = {}; globalThis.document = { createElement: () => ({ getContext: () => ({}), style: {} }), querySelector: () => null, addEventListener() {} };
for (const sim of fs.readdirSync(ROOT).filter(d => fs.existsSync(at(d + '/cellscn.js')))) for (const f of fs.readdirSync(at(sim)).filter(f => /^cellscn\d*\.js$/.test(f)).sort()) {
  window.CellScenes = []; (0, eval)(read(`${sim}/${f}`));
  for (const s of window.CellScenes) cells.push({ ref: `${sim}/${s.id}`, f: `${sim}/${f}`, lv: s.lv, t: s.title, kw: s.kw ? s.kw.source : '', steps: s.steps.map(x => [x.t, x.d]), tx: s.tx ? [s.tx.on, s.tx.off, s.tx.d, s.tx.at ?? null] : null, src: Array.isArray(s.src) ? s.src : []});
}
const cuts = {}, { CUT } = await mod('whole/cutlib.js'), { CUT2 } = await mod('whole/cutlib2.js'), K = (await mod('renal/cutspecs.js')).CUT;
const put = (ref, s) => { cuts[ref] = { n: s.n, w: String(s.sum || ''), layers: (s.layers || []).map(l => [l.n, l.t]), steps: s.steps.map(x => [x.t, x.x || '', x.phys || '']), more: s.more || [] }; };
for (const [k, s] of Object.entries({ ...CUT, ...CUT2 })) put('c:' + k, s);
for (const [k, s] of Object.entries(K)) put('k:' + k, s);

// which close-ups explain which case (scene-map.txt), and the look-alike group of every case, checked against the simulators' own lists
const PRE = { h: 'heart', l: 'lungs', r: 'renal', b: 'brain-sim', n: 'nervous-system', v: 'vascular', B: 'blood', e: 'endocrine', d: 'digestive', m: 'musculoskeletal', R: 'reproductive' };
(0, eval)(read('caseindex.js'));
const known = new Set(), map = {}, refs = new Set(cells.map(c => c.ref));
for (const [sim, list] of Object.entries(window.CASEINDEX)) {
  window.DDX_DATA = null; if (fs.existsSync(at(`${sim}/ddxdata.js`))) (0, eval)(read(`${sim}/ddxdata.js`));
  for (const [id] of list) { known.add(`${sim}:${id}`); const k = window.DDX_DATA?.C[id]; if (k) known.add(k).add(`${sim}/${k}`); }
}
for (const line of read('tools/institution/scene-map.txt').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [who, what] = line.split(' : '), list = what.trim() === '-' ? [] : what.trim().split(/\s+/).map(r => { const [p, id] = r.split('/'), ref = `${PRE[p]}/${id}`; if (!refs.has(ref)) throw Error(`scene-map.txt: no scene ${r}`); return ref; });
  for (const k of who.trim().split(/\s+/)) { if (!known.has(k)) throw Error(`scene-map.txt: no case or group ${k}`); map[k] = [...new Set([...(map[k] || []), ...list])].slice(0, 3); }
}

const out = `// Made by tools/institution/build.mjs from the simulators' own scenes. Do not edit by hand.\nwindow.GUIDE_SCENES=${JSON.stringify({ cells, cuts, map })};\n`;
// notes for tests and treatments; the simulators' texts are plain, notes.mjs may use <b>
const { NOTES, SEQ } = await import('./notes.mjs'), { TX } = await mod('whole/moreinfo.js'), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [ref, n] of SEQ) { const c = cells.find(x => x.ref === ref); if (!c || c.steps.length < n) throw Error(`notes.mjs: SEQ ${ref} ${n}`); }
const lines = NOTES.map(n => {
  if (n.from && !TX[n.from]) throw Error(`notes.mjs: no ${n.from} in whole/moreinfo.js`);
  const t = n.from ? TX[n.from] : [], o = { why: t[0] && esc(t[0]), num: t[1] && [].concat(t[1]).map(esc), err: t[2] && [].concat(t[2]).map(esc), steps: n.steps };
  return o.why || o.steps ? `{re:${n.re}${n.not ? `,not:${n.not}` : ''},${JSON.stringify(o).slice(1)}` : `{re:${n.re}${n.not ? `,not:${n.not}` : ''}}`;
});
const know = `// Made by tools/institution/build.mjs from notes.mjs and whole/moreinfo.js. Do not edit by hand.\nwindow.GUIDE_KNOW={seq:${JSON.stringify(Object.fromEntries(SEQ))},tx:[\n${lines.join(',\n')}\n]};\n`;
// the ready-made modules in depth (library/<simulator>.txt): every case of every simulator belongs to exactly one of them
const library = {}; (0, eval)(read('institution/cases.js'));
for (const f of fs.readdirSync(at('tools/institution/library')).filter(f => f.endsWith('.txt'))) {
  const sim = f.slice(0, -4), topics = library[sim] = [], seen = new Map(), names = new Set(), cases = new Set((window.CASEINDEX[sim] || []).map(c => c[0]));
  for (const line of read(`tools/institution/library/${f}`).split('\n')) {
    if (!line.trim()) continue; if (line.startsWith('# ')) { topics.push([line.slice(2).trim(), []]); continue; }
    const [level, name, goal, steps] = line.split('|'); if (!steps || !/^[123]$/.test(level) || names.has(name)) throw Error(`library/${f}: ${line}`); names.add(name);
    for (const id of steps.split(' ')) { if (id[0] === '@' ? !window.SCHOOL_CASES[id.slice(1)] : !cases.has(id) || seen.has(id)) throw Error(`library/${f}: ${id} in "${name}" ${seen.has(id) ? 'is also in ' + seen.get(id) : 'does not exist'}`); seen.set(id, name); }
    topics.at(-1)[1].push([name, goal, steps, +level]);
  }
  const left = [...cases].filter(c => !seen.has(c)); if (left.length) console.log(`library/${f}: in no module yet: ${left.join(' ')}`);
}
const lib = `// Made by tools/institution/build.mjs from tools/institution/library/*.txt. Do not edit by hand.\n// {system: [[topic, [[name, goal, steps, level], ...]], ...]}, level 1 Foundations, 2 Core, 3 Advanced; steps as in suggest.js.\nwindow.LIBRARY=${JSON.stringify(library).replace(/\],\[\["/g, '],\n[["').replace(/\],"/g, '],\n"')};\n`;
fs.rmSync(tmp, { recursive: true });
if (process.argv[2] === '--check') {
  let bad = 0; for (const [f, text] of [['institution/scenes.js', out], ['institution/know.js', know], ['welcome/library.js', lib]]) if (!fs.existsSync(at(f)) || read(f) !== text) { console.log(`${f} is out of date: node tools/institution/build.mjs`); bad = 1; }
  const cut = read('whole/cutaway.js'), st = read('institution/stage.js');
  for (const f of ['cutlib.js', 'cutlib2.js']) { const v = cut.match(new RegExp(`\\./${f}\\?v=(\\w+)`))[1]; if (!st.includes(`../whole/${f}?v=${v}`)) { console.log(`institution/stage.js must import whole/${f}?v=${v}, the copy that whole/cutaway.js uses`); bad = 1; } }
  if (!bad) console.log('scenes.js, know.js and library.js are up to date');
  process.exit(bad);
}
fs.writeFileSync(at('institution/scenes.js'), out); fs.writeFileSync(at('institution/know.js'), know); fs.writeFileSync(at('welcome/library.js'), lib);
console.log(`${cells.length} close-ups with ${cells.reduce((a, s) => a + s.steps.length, 0)} steps, ${Object.keys(cuts).length} cutaways with ${Object.values(cuts).reduce((a, s) => a + s.steps.length, 0)} steps, ${Math.round(out.length / 1024)} KB; ${Object.values(library).flat().reduce((a, t) => a + t[1].length, 0)} modules`);
