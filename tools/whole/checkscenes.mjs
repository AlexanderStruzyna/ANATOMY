// Checks the "More info" layer of the whole-patient simulator. Run from the repository root: node tools/whole/checkscenes.mjs
// Every treatment, test and problem needs an entry in whole/moreinfo.js with three texts and at least one scene, and every
// scene it names must exist where whole/scenes.js will look for it.
import fs from 'node:fs';
import vm from 'node:vm';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const read = f => fs.readFileSync(f, 'utf8'), esm = async f => import('data:text/javascript,' + encodeURIComponent(read(f)));
const {TX, PB} = await esm('whole/moreinfo.js'), {SCN, CUTN, KIDN, OPN, info} = await esm('whole/scenes.js');
const w = {document: {}, console}; w.window = w; vm.createContext(w);
for (const f of ['engine', 'lib-trauma', 'lib-med', 'tx', 'lib-comp']) vm.runInContext(read(`whole/${f}.js`), w);
const bad = [], any = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : any(), apply: () => any(), construct: () => any()}), files = {};
const scenes = f => files[f] || (files[f] = (() => { const c = {CellScenes: [], document: any(), location: {search: '', pathname: '/'}, setTimeout() {}, Path2D: class {}}; c.window = c; vm.createContext(c); vm.runInContext(read(f), c); return c.CellScenes; })());
const {MAP2, CUT2} = await import(pathToFileURL(resolve('whole/cutlib2.js')).href).catch(() => ({})), lib = read('whole/cutlib.js') + read('whole/cutlib2.js'), kid = read('renal/cutspecs.js');
const ops = fs.readdirSync('surgery').filter(f => /^ops\d/.test(f)).map(f => read('surgery/' + f)).join('');
for (const [name, have, want] of [['treatment', TX, w.WB.T], ['problem', PB, w.WB.P]]) {
  for (const id in want) if (!have[id] && want[id].n) bad.push(`${name} ${id}: no entry`);
  for (const id in have) { const e = have[id]; if (!want[id]) bad.push(`${name} ${id}: unknown id`); if (e.length !== 4 || e.some(x => !x)) bad.push(`${name} ${id}: needs 4 texts`);
    for (const r of e[3].split(' ')) if (!info(r)) bad.push(`${name} ${id}: scene ${r} is not in scenes.js`); }
}
for (const [r, [f, lv, t]] of Object.entries(SCN)) { const [sim, id] = r.split('/'), s = scenes(`${sim}/${f}`).find(x => x.id === id); if (!s) bad.push(`${r} is not in ${f}`); else if (s.title !== t || s.lv !== lv) bad.push(`${r}: title or level has changed`); }
const map = /\n  whole:\{([^}]*)\}/.exec(lib)[1]; for (const k in CUTN) if (!map.includes(`${k}:'${k}'`)) bad.push(`cutaway ${k} is not in the whole map of cutlib2.js`);
if (MAP2) for (const k of Object.values(MAP2.whole)) if (!CUT2[k] && !new RegExp(`\\b${k}[:,]`).test(read('whole/cutlib.js').split('export const CUT')[1])) bad.push(`cutaway ${k} does not exist`);
for (const k in KIDN) if (!kid.includes(`CUT.${k} =`)) bad.push(`kidney cutaway ${k} does not exist`);
for (const k in OPN) if (!ops.includes(`OP({id:'${k}'`)) bad.push(`operation ${k} does not exist`);
console.log(bad.length ? bad.join('\n') : `ok: ${Object.keys(TX).length} treatments and tests, ${Object.keys(PB).length} problems, ${Object.keys(SCN).length} animated scenes`);
process.exit(bad.length ? 1 : 0);
