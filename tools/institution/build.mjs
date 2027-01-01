// Writes institution/know.js (notes.mjs joined with whole/moreinfo.js: how a treatment is done, why it works, numbers, easy mistakes) and institution/scenes.js: the words of every animated close-up (cellscn*.js) and every insertion cutaway (cutlib.js, cutlib2.js,
// renal/cutspecs.js), so that the lessons can plan their steps before a scene is opened. Run again after a scene is added or changed:
//   node tools/institution/build.mjs            write the file
//   node tools/institution/build.mjs --check    exit 1 when the file is out of date, or when institution/stage.js asks for other versions than the scenes do
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFindings, findingsOf, sumOf, keysOf } from './findings.mjs';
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
const rich = t => String(t || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/ *\/\/ */g, '<br>');
const put = (ref, s) => { cuts[ref] = { n: s.n, w: String(s.sum || ''), layers: (s.layers || []).map(l => [l.n, l.t]), steps: s.steps.map(x => [x.t, rich(x.x), rich(x.phys)]), more: s.more || [], ...(s.src ? { src: s.src } : {}) }; };
for (const [k, s] of Object.entries({ ...CUT, ...CUT2 })) put('c:' + k, s);
for (const [k, s] of Object.entries(K)) put('k:' + k, s);

// which close-ups explain which case (scene-map.txt), and the look-alike group of every case, checked against the simulators' own lists
const PRE = { h: 'heart', l: 'lungs', r: 'renal', b: 'brain-sim', n: 'nervous-system', v: 'vascular', B: 'blood', e: 'endocrine', d: 'digestive', m: 'musculoskeletal', R: 'reproductive' };
(0, eval)(read('caseindex.js'));
const known = new Set(), map = {}, treat = {}, short = {}, own1 = {}, looks = {}, refs = new Set(cells.map(c => c.ref));
for (const [sim, list] of Object.entries(window.CASEINDEX)) {
  window.DDX_DATA = null; if (fs.existsSync(at(`${sim}/ddxdata.js`))) (0, eval)(read(`${sim}/ddxdata.js`));
  for (const [id] of list) { known.add(`${sim}:${id}`); const k = window.DDX_DATA?.C[id]; if (k) { known.add(k).add(`${sim}/${k}`); looks[`${sim}:${id}`] = window.DDX_DATA.E[k].dx.map(x => x[0]); } }
}
for (const line of read('tools/institution/scene-map.txt').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  // the treatment page of a close-up: "only h/myo-ap : keys" or "not h/myo-ap : keys"
  const rule = /^(only|not) (\w)\/([\w-]+) : (.+)$/.exec(line);
  if (rule) { const ref = `${PRE[rule[2]]}/${rule[3]}`, l = rule[4].trim() === '-' ? [] : rule[4].trim().split(/\s+/); if (!cells.find(c => c.ref === ref)?.tx) throw Error(`scene-map.txt: no treatment in ${ref}`); if (treat[ref]) throw Error(`scene-map.txt: two rules for ${ref}`); for (const k of l) if (!known.has(k)) throw Error(`scene-map.txt: no case or group ${k}`); treat[ref] = { [rule[1]]: l }; continue; }
  // "steps 3 m/bone-remodel : keys": these cases see only the first three steps of the close-up
  const cut = /^steps (\d) (\w)\/([\w-]+) : (.+)$/.exec(line);
  if (cut) { const ref = `${PRE[cut[2]]}/${cut[3]}`, l = cut[4].trim().split(/\s+/), c = cells.find(x => x.ref === ref); if (!c || c.steps.length <= +cut[1]) throw Error(`scene-map.txt: steps ${ref}`); for (const k of l) if (!known.has(k)) throw Error(`scene-map.txt: no case or group ${k}`); short[ref] = { n: +cut[1], keys: l }; continue; }
  // "h/af?" is a scene that is still to be drawn: left out until it exists; "-" means no close-up; a later line replaces an earlier one
  const [who, what] = line.split(' : '), list = what.trim() === '-' ? [] : what.trim().split(/\s+/).map(r => { const later = r.endsWith('?'), [p, id] = r.replace('?', '').split('/'), ref = `${PRE[p]}/${id}`; if (!refs.has(ref)) { if (later && PRE[p]) return null; throw Error(`scene-map.txt: no scene ${r}`); } return ref; }).filter(Boolean);
  for (const k of who.trim().split(/\s+/)) { if (!known.has(k)) throw Error(`scene-map.txt: no case or group ${k}`); map[k] = [...new Set(list)].slice(0, k.includes(":") ? 8 : 3); }
}

// the patient's own illness among its look-alikes (own-map.txt)
{ let n = 0; for (const l of read('tools/institution/own-map.txt').split('\n')) { n++; if (!l.trim() || l.startsWith('#')) continue; const [ref, what] = l.split(' : '), bad = m => { throw Error(`own-map.txt:${n}: ${m}`); }, list = (what || bad('case : name')).split(' ; ').map(x => x.trim());
  if (!looks[ref]) bad(`no look-alikes for ${ref}`); if (own1[ref]) bad(`${ref} twice`); for (const x of list) if (!['~', '-', 'no tip'].includes(x) && !looks[ref].some(y => y.startsWith(x.replace(/^=/, '')))) bad(`"${x}" is not in the list of ${ref}`); own1[ref] = list; } }

// which questions of a simulator's exam bank are about which case (bank-map.txt): at most three for a case
const bank = {}; { let sim = '', Q = [], n = 0; const bad = m => { throw Error(`bank-map.txt:${n}: ${m}`); };
  for (const l of read('tools/institution/bank-map.txt').split('\n')) { n++; if (l.startsWith('## ')) { sim = l.slice(3).trim(); if (!window.CASEINDEX[sim]) bad(`no simulator ${sim}`); window.EXAMX_Q = null; for (const f of ['qx.js', 'qx2.js']) if (fs.existsSync(at(`${sim}/${f}`))) (0, eval)(read(`${sim}/${f}`)); Q = window.EXAMX_Q || []; continue; }
    if (!l.trim() || l.startsWith('#')) continue; const [i, who] = l.split(' : '), q = Q[+i]; if (!q || !Array.isArray(q[2]) || q[2].length !== 4 || q[5]) bad(`no plain question ${i} in ${sim}`);
    for (const id of who.trim().split(/\s+/)) { if (!known.has(`${sim}:${id}`)) bad(`no case ${sim}:${id}`); const b = bank[`${sim}:${id}`] ??= []; if (b.length < 3) b.push(+i); } } }

const out = `// Made by tools/institution/build.mjs from the simulators' own scenes. Do not edit by hand.\nwindow.GUIDE_SCENES=${JSON.stringify({ cells, cuts, map, treat, short, bank, own: own1 })};\n`;
const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = h * 33 ^ t.charCodeAt(i); return (h >>> 0).toString(36); };
// who the patient is: patients/<simulator>.txt (how it is written: patients/README.md), one file for each simulator, read when a lesson opens
const people = {}, strangers = [], first = new Map();   // first: the measurements of the line "@ …", kept apart from the findings, which fill the places 5 and 6
for (const [sim, list] of Object.entries(window.CASEINDEX)) {
  const f = `tools/institution/patients/${sim}.txt`, P = {}, ids = new Set(list.map(c => c[0])); let n = 0, last = null; if (!fs.existsSync(at(f))) { strangers.push(`${sim} ${ids.size}`); continue; } const bad = m => { throw Error(`patients/${sim}.txt:${n}: ${m}`); };
  for (const l of read(f).split('\n').map(l => l.trim())) {
    n++; if (!l || l.startsWith('//')) continue;
    if (l.startsWith('= ')) { if (!last || last[4]) bad('"= what the numbers say" stands once under its patient'); last[4] = l.slice(2); continue; }
    if (l.startsWith('@ ')) { if (!last || first.has(last)) bad('"@ hr 124, bp 84/52, …" stands once under its patient'); const v = {}; for (const x of l.slice(2).split(',')) { const m = /^\s*(hr|bp|spo2|rr|temp) (\S+)\s*$/.exec(x); if (!m) bad(`the measurement "${x.trim()}": hr, bp, spo2, rr or temp and its number`); v[m[1]] = m[2] === 'none' ? null : m[1] === 'bp' ? m[2] : +m[2]; } first.set(last, v); continue; }
    const [id, ...p] = l.split(' | ').map(x => x.trim()); if (p.length !== 4 || p.some(x => !x)) bad('id | who | what happened | history | on arrival'); if (!ids.has(id)) bad(`no case ${id}`); if (P[id]) bad(`${id} twice`); P[id] = last = p;
    const age = /^[\d.]+-(year|month|week|day|hour)-old|^newborn/i.exec(p[0])?.[0]; if (!age) bad(`who starts with the age: ${p[0].slice(0, 40)}`); if (!p[1].toLowerCase().includes(age.toLowerCase())) bad(`${id}: the story says another age than "${age}"`);
    const he = /\b(he|she|his|her|him|hers)\b/i.exec(p[1]), noun = /\b(man|woman|boy|girl|infant|baby|newborn|toddler|teenager|child|son|daughter|student)\b/i.exec(p[1]); if (!noun || he && he.index < noun.index) bad(`${id}: "${he?.[0] || p[1].slice(0, 30)}" comes before the patient is introduced`);
    if (/—|->|→|Doctors call/.test(l)) bad(`${id}: no dashes, arrows or "Doctors call"`);
  }
  const left = [...ids].filter(x => !P[x]); if (left.length) strangers.push(`${sim} ${left.length}`); const mute = Object.keys(P).filter(x => !P[x][4]); if (mute.length) console.log(`patients/${sim}.txt: no "= what the numbers say": ${mute.slice(0, 12).join(' ')}${mute.length > 12 ? ` and ${mute.length - 12} more` : ''}`); people[sim] = P;
}
if (strangers.length) console.log(`cases without an introduction of the patient: ${strangers.join(', ')}`);
// notes for tests and treatments; the simulators' texts are plain, notes.mjs may use <b>
const { NOTES, SEQ } = await import('./notes.mjs'), { TX } = await mod('whole/moreinfo.js'), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [ref, n] of SEQ) { const c = cells.find(x => x.ref === ref); if (!c || c.steps.length < n) throw Error(`notes.mjs: SEQ ${ref} ${n}`); }
// notes/*.txt first (how they are written: notes/README.md), then notes.mjs; a family is everything under one # heading: number of the file * 100 + number of the heading
// where a number comes from: notes/sources.txt, "code | short name | https://…"
const SRC = {}, cited = new Set(); for (const l of read('tools/institution/notes/sources.txt').split('\n')) { if (!l.trim() || l.startsWith('//')) continue; const [c, t, u] = l.split(' | ').map(x => x.trim()); if (!/^[a-z]+\d\d$/.test(c) || !/^https:/.test(u || '') || SRC[c]) throw Error(`notes/sources.txt: ${l} (code: small letters, then two digits)`); SRC[c] = [t, u]; }
// what was found and what it means (findings/*.txt, findings.mjs): for each patient the entries that fit, with the patient's own words; the entries a simulator needs stand under "_"
{ const E = readFindings(SRC, c => cited.add(c), Object.keys(window.CASEINDEX)); for (const [sim, P] of Object.entries(people)) { const L = [], at = new Map(), key = keysOf(sim, window.CASEINDEX[sim]), put = (e, name) => { const k = e.re ? name : e; if (!at.has(k)) { at.set(k, L.length); L.push([name, e.why, ...(e.ask ? [e.ask.q, e.ask.o] : [])]); } return at.get(k); };
  for (const [id, p] of Object.entries(P)) { p[4] ??= ''; p[5] = findingsOf(E, sim, p).map(x => [put(x.e, x.name), /\((GCS|NIHSS)\)/.test(x.name) ? '' : x.said]); const sum = sumOf(E, sim, key[id]); if (sum) p[6] = put(sum, sum.name); if (first.has(p)) { p[6] ??= null; p[7] = first.get(p); } } P._ = L; people[sim] = JSON.stringify(P); }
  for (const [p, v] of first) if (p[7] !== v) throw Error(`the measurements of "${p[0]}" did not get into the lesson`); }
const lessonFiles = fs.readdirSync(at('tools/institution/skills')).filter(f => /^\w.*\.txt$/.test(f)).sort().map(f => [f, read(`tools/institution/skills/${f}`)]);
const caseFiles = fs.readdirSync(at('tools/institution/cases')).filter(f => /^\w.*\.txt$/.test(f)).sort().map(f => [f, read(`tools/institution/cases/${f}`)]);   // cases with pages of their own (cases/README.md)
const ekgFiles = ['tools/institution/ekg', 'tools/institution/ekg/learn'].flatMap(d => fs.readdirSync(at(d)).filter(f => f.endsWith('.txt')).map(f => [f, read(`${d}/${f}`)]));
for (const [f, t] of [...lessonFiles, ...caseFiles, ...ekgFiles]) for (const [, a, b] of t.matchAll(/\[([a-z]+\d\d)\]|^(?:\+\d+ )?num: .+ \| .+ \| .+ \| (.+)$/gm)) for (const c of (a || b).trim().split(/ +/)) { if (!SRC[c]) throw Error(`skills/${f}: no source ${c} in notes/sources.txt`); cited.add(c); }   // the sources that the skill lessons name
const VALUES = ['sbp', 'dbp', 'map', 'hr', 'rr', 'spo2', 'temp', 'glu', 'gcs', 'nih', 'age', 'is'];   // what a line "pt: condition => words" can ask about this patient
let book = 0; const TEXT = [], fams = [], own = { why: 'why', num: 'num', err: 'err', how: 'steps', src: 'src' };
for (const f of fs.readdirSync(at('tools/institution/notes')).filter(f => f.endsWith('.txt') && f !== 'sources.txt').sort()) {
  let n = null, i = 0; book++; fams.length = 0; const stop = w => { throw Error(`notes/${f}:${i}: ${w}`); };
  for (const l of read(`tools/institution/notes/${f}`).split('\n').map(l => l.trim())) {
    i++; if (!l || l.startsWith('//')) continue;
    if (l.startsWith('# ')) { fams.push(l.slice(2)); n = null; continue; }
    if (l.startsWith('=== ')) {
      const [re, ...rest] = l.slice(4).split(' | '), o = Object.fromEntries(rest.map(x => { const m = /^(on|not|sim|from|name): (.+)$/.exec(x); return m ? [m[1], m[2]] : stop(`"${x}" is not on:, not:, sim:, from: or name:`); })); if (!o.name) stop('name: is missing');
      for (const x of [re, o.on, o.not]) if (x !== undefined && !/^\/.+\/i?$/.test(x)) stop(`${x} is not a pattern`); if (!fams.length) stop('no # family above'); for (const x of o.sim?.split(' ') || []) if (!window.CASEINDEX[x]) stop(`no simulator ${x}`);
      for (const x of [re, o.on, o.not]) if (x) new RegExp(x.replace(/^\/|\/i?$/g, '')); TEXT.push(n = { ...o, re, sim: o.sim?.split(' '), fam: book * 100 + fams.length, num: [], err: [], steps: [], src: [], pt: [] }); continue;
    }
    if (/^[+-] /.test(l) && n?.ask) { const [t, why] = l.slice(2).split(' || '); if (!why || n.ask.o.length > 3 || (l[0] === '+') !== !n.ask.o.length) stop('an answer is "+ right || why", then three "- wrong || why"'); n.ask.o.push([t, why]); continue; }
    const m = /^(why|num|err|how|src|pt|ask): (.+)$/.exec(l); if (!m || !n) stop(l.slice(0, 60)); const k = own[m[1]], v = m[2];
    if (m[1] === 'ask') { if (n.ask) stop('one question for each entry'); n.ask = { q: v, o: [] }; continue; }
    if (m[1] === 'pt') { const [c, t] = v.split(' => '); if (!t) stop('pt: condition => words'); try { new Function(`{${VALUES}}`, `return ${c}`)({ is: () => false }); } catch (e) { stop(`${c}: ${e.message}`); } if (/\{(?!(bp|(sbp|dbp|map|hr|rr|spo2|temp|glu|gcs|nih|age)([+-]\d+)?)\})/.test(t)) stop('unknown {value}'); n.pt.push([c, t]); continue; }
    if (k === 'num' && v.includes(' | ')) { const p = v.split(' | ').map(x => x.trim()); if (p.length !== 4) stop('num: value | what it is | why it matters | source code'); for (const c of p[3].split(' ')) { if (!SRC[c]) stop(`no source ${c} in sources.txt`); cited.add(c); } n.num.push(p); continue; }
    if (k === 'err' && v.includes(' | ')) { const p = v.split(' | ').map(x => x.trim()); if (p.length !== 3) stop('err: mistake | why it matters | do this instead'); n.err.push(p); continue; }
    if (k === 'why') n.why = v; else if (k === 'src') { const [t, u] = v.split(' | '); if (!/^https:/.test(u || '')) stop('src: name | https://…'); n.src.push([t, u]); } else n[k].push(v);
  }
}
// a source inside a sentence: [code]
for (const n of TEXT) for (const t of [n.why, ...n.steps, ...n.num.flat(), ...n.err.flat(), ...n.pt.flat(), ...(n.ask?.o.flat() || [])]) for (const [, c] of String(t || '').matchAll(/\[([a-z]+\d\d)\]/g)) { if (!SRC[c]) throw Error(`notes: no source [${c}] in sources.txt`); cited.add(c); }
const lines = [...TEXT, ...NOTES].map(n => {
  if (n.from && !TX[n.from]) throw Error(`notes: no ${n.from} in whole/moreinfo.js`);
  const t = n.from ? TX[n.from] : [], list = (mine, theirs) => { const l = mine?.length ? mine : theirs ? [].concat(theirs) : []; return l.length ? l.map(n.fam === undefined ? esc : x => x) : undefined; };
  const why = n.why || t[0], o = { name: n.name, sim: n.sim, fam: n.fam, why: why && (n.fam === undefined ? esc(why) : why), num: list(n.num, t[1]), err: list(n.err, t[2]), steps: n.steps?.length ? n.steps : undefined, src: n.src?.length ? n.src : undefined, ask: n.ask };
  if (n.ask && n.ask.o.length !== 4) throw Error(`notes: "${n.ask.q}" needs four answers`);
  const when = `{re:${n.re}${n.on ? `,on:${n.on}` : ''}${n.not ? `,not:${n.not}` : ''}${n.pt?.length ? `,pt:[${n.pt.map(([c, t]) => `[({${VALUES}})=>${c},${JSON.stringify(t)}]`)}]` : ''}`, rest = JSON.stringify(o).slice(1);
  return rest === '}' ? `${when}}` : `${when},${rest}`;
});
// the medicines at work on their real proteins, in plain words (molecules.txt)
const MOLS = {}; { let m = null; for (const [n, l] of read('tools/institution/molecules.txt').split('\n').entries()) { const stop = t => { throw Error(`molecules.txt:${n + 1}: ${t}`); }; if (!l.trim() || l[0] === '#') continue;
  if (l.startsWith('= ')) { const [ref, name, cap] = l.slice(2).split(' | '); if (!cap || MOLS[ref]) stop('= scene-step | name | line under the picture'); if (cap.length > 125) stop('the line under the picture is too long'); m = MOLS[ref] = { n: name, cap }; continue; }
  const [, k, v] = l.match(/^(see|on|not|for|but|like): (.+)$/) || stop('see: on: not: for: but: like:'), re = p => { const r = p.split(' | ').join('|'); try { new RegExp(r, 'i'); } catch (e) { stop(e.message); } if (/\(\?<[=!]/.test(r)) stop('no look-behind: older iPhones cannot read it'); return r; };
  if (k === 'like') { const [p, t] = v.split(' => '); if (!t) stop('like: pattern => sentence'); (m.like ||= []).push([re(p), t]); } else if (m[k]) stop(`a second ${k}:`); else m[k] = k === 'see' ? v : re(v);
  for (const [, c] of v.matchAll(/\[([a-z]+\d\d)\]/g)) { if (!SRC[c]) stop(`no source [${c}] in sources.txt`); cited.add(c); } } }
const know = `// Made by tools/institution/build.mjs from notes/*.txt, notes.mjs and whole/moreinfo.js. Do not edit by hand.\nwindow.GUIDE_KNOW={seq:${JSON.stringify(Object.fromEntries(SEQ))},src:${JSON.stringify(Object.fromEntries([...cited].sort().map(c => [c, SRC[c]])))},pat:${JSON.stringify(Object.fromEntries(Object.entries(people).map(([s, x]) => [s, hash(x)])))},mol:${JSON.stringify(MOLS)},tx:[\n${lines.join(',\n')}\n]};\n`;
// the skill lessons and the EKG course (skills/*.txt; how they are written: skills/README.md): one file for each lesson, and a list of them that joins SCHOOL_CASES
const shelf = {}, files = {}, cellOf = new Map(cells.map(c => [c.ref, c])); (0, eval)(read('institution/cases.js')); (0, eval)(read('institution/live.js')); for (const r in MOLS) if (!window.LIVE.mol.ok('lungs', r)) throw Error(`molecules.txt: no scene ${r}`); (0, eval)(read('institution/hands.js')); (0, eval)(read('institution/bench.js'));
// the rhythm lessons of the EKG course are put together from the heart simulator's own rhythm library and ekg/*.txt (ekg.mjs)
const { ekgWords, ekgLessons } = await import('./ekg.mjs'); fs.writeFileSync(path.join(tmp, 'rhythm.mjs'), read('heart/rhythm.js')); fs.writeFileSync(path.join(tmp, 'ekgrhythms.mjs'), read('heart/ekgrhythms.js').replace(/rhythm\.js\?v=\w+/, 'rhythm.mjs'));
const RL = await import(pathToFileURL(path.join(tmp, 'ekgrhythms.mjs'))), rhythms = new Set(RL.EKG.map(x => x.id)), texts = [...lessonFiles, ...caseFiles], written = {};   // written: the cases with pages of their own
// the steps of "Learn" (ekg/learn/*.txt, ekglearn.mjs): for the simulator, and as pages of the rhythm lessons
const { EXTRA } = await import(pathToFileURL(path.join(tmp, 'rhythm.mjs'))), before = new Set(Object.keys(EXTRA)); fs.writeFileSync(path.join(tmp, 'ekgstory.mjs'), read('heart/ekgstory.js').replace(/rhythm\.js\?v=\w+/, 'rhythm.mjs')); await import(pathToFileURL(path.join(tmp, 'ekgstory.mjs')));
const { learnSteps, stepsFile } = await import('./ekglearn.mjs'), learned = learnSteps(at('tools/institution/ekg/learn'), SRC, rhythms, new Set(Object.keys(EXTRA).filter(k => !before.has(k)))), steps3 = stepsFile(learned, SRC); window.LIVE.ekg.steps = Object.fromEntries(Object.entries(learned.steps).map(([k, l]) => [k, l.length]));
texts.push(['ekg (made by ekg.mjs)', ekgLessons(RL, ekgWords(at('tools/institution/ekg')), learned.steps)]);
// the boxes of a page stand where they were written; order: how case.js lines them up by itself, under the text
const BOX = { table: 'table', sum: 'sums', num: 'nums', err: 'errs', why: 'why', watch: 'watch', tip: 'tip', warn: 'warn', how: 'steps' }, order = Object.values(BOX), mark = /<i data-at="\w+"><\/i>/g;
function boxes(o) { if (!o.at) return; const at = o.at, seen = o.h.split(mark), tail = seen.slice(1).some(x => x.trim()); delete o.at; if (!['sums', 'nums', 'errs', 'table'].some(k => o[k]) || !tail && at.every((k, i) => !i || order.indexOf(at[i - 1]) < order.indexOf(k))) o.h = o.h.replace(mark, ''); else if (o.li) { o.h = `<ul>${o.li.map(x => `<li>${x}</li>`).join('')}</ul>${o.h}`; delete o.li; } if (!o.h) delete o.h; }
const FIELD = { why: 'why', watch: 'watch', tip: 'tip', warn: 'warn', tag: 'tag' }, LISTS = { num: 'num', err: 'err', how: 'how' };
const seat = (() => { let n = 0; const o = []; return () => { if (!o.length) { o.push(0, 1, 2, 3); for (let i = 3; i > 0; i--) { n = (n * 9301 + 49297) % 233280; const j = Math.floor(n / 233280 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } } return o.pop(); }; })();
for (const [f, text] of texts) {
  let D = null, s = null, stage = null, add = null, guest, n = 0; const bad = m => { throw Error(`skills/${f}:${n}: ${m}`); };
  const pics = l => l.split(';').map(x => x.trim()).filter(Boolean).map(ref0 => { const [ref, label] = ref0.split('='); if (label === '') bad(`no name after = in ${ref0}`); look(ref); return ref0; }), look = ref => { const [x, far] = ref.split('@'); if (far) { const [s2, home] = far.split(':'); if (!window.CASEINDEX[s2] || (home && !window.CASEINDEX[s2].some(c => c[0] === home)) || (!home && !x.startsWith('x:'))) bad(`no simulator or case ${far}`); one(x, s2); return; } one(x, shelf[Object.keys(files).at(-1)].on.split(':')[0]); };
  const one = (x, sim) => { const c = /^(.+)\/(\d+)\+?$/.exec(x); if (/^g\d+[pb]?$/.test(x)) return x; const v = /^x:(\w+)\/([\w~-]+)$/.exec(x); if (v) { const L = window.LIVE[v[1]]; if (v[2].includes('~') && !(v[1] === 'mol' && MOLS[v[2]]) && !(v[1] === 'leads' && /^[\w-]+~after(-|$)/.test(v[2]))) bad(`no words for ${x}`); if (!L || (L.sims && !L.sims.includes(sim)) || !(L.ok ? L.ok(sim, v[2]) : L.n ? +v[2] < L.n : L.ids[sim]?.includes(v[2]))) bad(`no view ${x} in ${sim}`); return x; } const len = c && (cuts[c[1]] || cellOf.get(c[1]))?.steps.length; if (!len || +c[2] >= len) bad(`no picture ${x}`); return x; };
  const next = o => { s = { ...o, ...(stage ? { stage } : {}), ...(guest !== undefined ? { guest } : {}) }; stage = add = null; guest = undefined; D.steps.push(s); };
  for (const line of text.split('\n')) {
    n++; const t = line.trim(); if (!t || t.startsWith('//')) continue; let m;
    if ((m = /^=== ([a-z-]+):([\w.-]+) \| (\d+)$/.exec(t))) { const [, sim, c, mins] = m, id = `${sim}/${c}`; if (files[id]) bad('this case has its pages already'); if (!(window.CASEINDEX[sim] || []).some(x => x[0] === c)) bad(`no case ${sim}:${c}`); D = { steps: [] }; files[id] = D; shelf[id] = { on: `${sim}:${c}`, mins: +mins, written: true }; s = null; stage = null; continue; }   // a case with pages of its own
    if ((m = /^=== (.+)$/.exec(t))) { const [id, name, level, mins, on, group] = m[1].split('|').map(x => x.trim()), [sim, c] = on.split(':'); if (!/^[a-z0-9-]{1,40}$/.test(id) || window.SCHOOL_CASES?.[id] || shelf[id]) bad('name'); if (!(window.CASEINDEX[sim] || []).some(x => x[0] === c)) bad(`no case ${on}`);
      D = { steps: [] }; files[id] = D; shelf[id] = { skill: true, name, category: f.startsWith('ekg') ? 'EKG' : 'Skills and devices', group, level: +level, mins: +mins, on, ...(rhythms.has(id.replace(/^ekg-/, '')) ? { rhythm: id.slice(4) } : {}) }; s = null; stage = null; continue; }
    if (!D) bad('no lesson yet'); const id = Object.keys(files).at(-1);
    if ((m = /^goal: (.+)$/.exec(t))) { shelf[id].goal = m[1]; continue; }
    if ((m = /^stands: (.+)$/.exec(t))) { if (m[1] !== shelf[id].on) bad('stands: names the case of this lesson'); shelf[id].stands = m[1]; continue; }   // ?guide=<case> opens this lesson in place of the one made from the simulator
    if ((m = /^@patient(?: ([\w-]+) \| (.+))?$/.exec(t))) { const [sim, own] = shelf[id].on.split(':'), c = m[1] || own, P = people[sim] && JSON.parse(people[sim])[c]; if (!P) bad(`patients/${sim}.txt does not introduce ${c}`);
      if (!m[1]) { next({ k: 'patient' }); continue; }   // a second patient, from another case of the same simulator, with the first measurements in words
      const vit = {}; for (const x of m[2].split(',')) { const [, a, b] = /^\s*(HR|BP|SpO2|RR|T) ([\d./]+)%?\s*$/.exec(x) || bad(`measurement ${x}`); vit[{ HR: 'hr', BP: 'bp', SpO2: 'spo2', RR: 'rr', T: 'temp' }[a]] = b; } next({ k: 'patient', of: c, pt: P.slice(0, 5), vit }); continue; }
    if ((m = /^# (.+?)(?: \| (.+))?$/.exec(t))) { stage = m[1]; if (m[2]) guest = m[2] === '-' ? '' : m[2]; continue; }   // # Stage | who: the line "Your patient" from here on, - for nobody
    const [head, ...more] = t.slice(2).split('|').map(x => x.trim());
    if (t.startsWith('## ')) { const [title, p] = t.slice(3).split('|').map(x => x.trim()); next({ k: 'p', t: title, h: '', ...(p ? { pics: pics(p) } : {}) }); continue; }
    if (t.startsWith('? ')) { next({ k: 'ask', q: head, topic: more[0], ...(more[1] ? { pics: pics(more[1]) } : {}), o: [] }); if (!more[0]) bad('no topic'); if (/<\w|\*\*/.test(head)) bad('a question is plain text'); continue; }
    if (t.startsWith('~ ')) { next({ k: 'match', q: head, topic: more[0], ...(more[1] ? { pics: pics(more[1]) } : {}), pairs: [] }); continue; }
    if (t.startsWith('> ')) { next({ k: 'order', q: head, topic: more[0], ...(more[1] ? { pics: pics(more[1]) } : {}), items: [] }); continue; }
    if (t.startsWith('! ')) { if (!window.HANDS[more[0]]) bad(`no exercise ${more[0]}`); next({ k: 'do', t: head, h: '', ex: more[0], topic: more[1] || 'Hands on' }); continue; }
    if ((m = /^@(cut|cell) (\S+)(?: (\d+)(?:-(\d+))?)?(?: \| (.+))?$/.exec(t))) { m[4] ??= m[3]; const c = m[1] === 'cut' ? cuts[m[2]] : cellOf.get(m[2]); if (!c) bad(`no scene ${m[2]}`); next({ k: m[1], ref: m[2], ...(m[3] ? { from: +m[3], to: +m[4] } : {}), ...(m[5] ? { name: m[5] } : {}) }); if (m[4] && +m[4] >= c.steps.length) bad('no such step'); continue; }
    if ((m = /^@alike (.+?)(?: \| (.+))?$/.exec(t))) { next({ k: 'alike', t: m[1], h: '', dx: [], ...(m[2] ? { pics: pics(m[2]) } : {}) }); continue; }   // what else it could be: a table, then a match made from it
    if (t === '@bank' || t.startsWith('@bank | ')) { const p = t.slice(8).trim(); next({ k: 'bank', ...(p ? { pics: pics(p) } : {}) }); continue; }   // the questions of the simulator's exam bank about this problem; "@bank | pictures" gives them neutral pictures in turn
    if ((m = /^>> (.+)$/.exec(t))) { const [q, topic, p] = m[1].split('|').map(x => x.trim()), from = D.steps.findLastIndex(x => x.stage && !(x.k === 'order' && x.made)), l = D.steps.slice(from).filter(x => x.k === 'p' && !x.finds && !x.table).slice(0, 6); if (stage || l.length < 3) bad('an order made from the pages of this chapter needs three of them'); if (!topic) bad('no topic');
      next({ k: 'order', made: 1, q, topic, ...(p ? { pics: pics(p) } : {}), items: l.map(x => x.t), from: l }); continue; }   // put the pages of this chapter in order
    if ((m = /^@walk ([\d ]+)$/.exec(t))) { next({ k: 'walk', list: m[1].trim().split(/\s+/).map(Number) }); continue; }
    if (t[0] === '@') bad(`unknown line: ${t}`);
    if (!s) bad(`words before a page: ${t}`);
    if (s.k === 'patient') bad('the page of the patient comes from patients/*.txt');
    if (/^(src|why|tip|warn|watch): /.test(t) && ['ask', 'match', 'order', 'do', 'walk'].includes(s.k)) { const p = D.steps.findLast(x => x.k === 'p') || bad('no page for this'); add1(p, t); continue; }   // a source or a note under a question belongs to the page before it
    if (s.k === 'ask') { const [text, why] = t.slice(2).split('||').map(x => x.trim()); if (!/^[+-] /.test(t) || !why || s.o.length > 3 || (t[0] === '+') !== !s.o.length) bad('an answer is "+ right || why", then three "- wrong || why"'); s.o.push([text, why]); continue; }
    if (s.k === 'match' && (m = /^\*(\d) (.+)$/.exec(t))) { if (!s.pairs.length) bad('a reason stands under its item'); (s.here ||= []).push([s.pairs.length, +m[1], m[2]]); continue; }   // *3: why the answer of number 3 does not fit here
    if ((s.k === 'match' || s.k === 'order') && (m = /^([+-])(\d*) (.+)$/.exec(t))) { const i = (s.pairs || s.items).length - 1; if (i < 0 || m[1] === '+' && m[2]) bad('a reason stands under its answer');   // why this answer is right here (+), and why it is not when it is tapped for another one (-, or -3 for number 3)
      if (s.k === 'match') { const p = s.pairs[i]; if (m[1] === '+') p[2] = m[3]; else (p[3] ||= {})[+m[2] || 0] = m[3]; } else (m[1] === '+' ? s.yes ||= [] : s.no ||= [])[i] = m[3]; continue; }
    if (s.k === 'match') { const p = t.split('=>').map(x => x.trim()); if (p.length !== 2) bad('pair'); s.pairs.push(p); continue; }
    if (s.k === 'order') { if (t.startsWith('ref ')) { s.ref = t.slice(4); continue; } s.items.push(t.replace(/^\d+\. /, '')); continue; }
    if ((m = /^\+(\d+) (.+)$/.exec(t)) && (s.k === 'cut' || s.k === 'cell')) { add = (s.add ||= {})[m[1]] ||= {}; if (+m[1] >= (cuts[s.ref] || cellOf.get(s.ref)).steps.length) bad('no such step'); add1(add, m[2]); continue; }
    if (s.k === 'cut' || s.k === 'cell') { if (!add) bad(`which step? ${t}`); add1(add, t); continue; }
    if (s.k === 'alike' && (m = /^(dx|settle|trap): (.+)$/.exec(t))) { if (m[1] !== 'dx') { s[m[1]] = m[2]; continue; } const [n0, c, why] = m[2].split(' | ').map(x => x.trim()), no = n0.startsWith('! '); if (!c) bad('dx: name | what gives it away | why'); s.dx.push([no ? n0.slice(2) : n0, c, no ? 1 : 0, why || '']); continue; }
    if (s.made || s.k === 'bank') bad(`nothing can stand here: ${t}`);
    add1(s, t);
  }
  function add1(o, t) {
    let m; if ((m = /^(\w+): (.+)$/.exec(t))) { if (BOX[m[1]] && !(o.at ||= []).includes(BOX[m[1]])) { o.at.push(BOX[m[1]]); o.h = `${o.h || ''}<i data-at="${BOX[m[1]]}"></i>`; }
      const p = m[2].split(' | ').map(x => x.trim());
      if (m[1] === 'num' && p.length > 1) { if (p.length !== 4) bad('num: value | what it is | why it matters | source codes'); (o.nums ||= []).push(p); return; }
      if (m[1] === 'err' && p.length > 1) { if (p.length !== 3) bad('err: mistake | why it matters | do this instead'); (o.errs ||= []).push(p); return; }
      if (m[1] === 'find') { if (p.length !== 3) bad('find: what was found | in this patient | why the body does this'); (o.finds ||= []).push(p); return; }
      if (m[1] === 'sum') { if (p.length < 2 || p.length > 3) bad('sum: what is worked out | the sum | what it means'); (o.sums ||= []).push(p); return; }
      if (m[1] === 'h') { o.h = (o.h || '') + `<h2>${m[2]}</h2>`; return; }
      if (m[1] === 'photo') { if (p.length !== 4 || !/^[\w-]+\/img\/[\w.-]+$/.test(p[0]) || !fs.existsSync(at(p[0]))) bad('photo: simulator/img/file | what it shows | credit | link'); o.h = `${o.h || ''}<figure class="photo"><img src="../${p[0]}" alt="${p[1].replace(/"/g, '&quot;')}" loading="lazy"><figcaption><a href="${p[3]}" target="_blank" rel="noopener">${p[2]}</a></figcaption></figure>`; return; }
      if (FIELD[m[1]]) { o[FIELD[m[1]]] = (o[FIELD[m[1]]] ? o[FIELD[m[1]]] + ' ' : '') + m[2]; return; } if (LISTS[m[1]]) { o[m[1]] = m[2].split(/\s*;\s+/); return; }
      if (m[1] === 'pics') { o.pics = pics(m[2]); return; } if (m[1] === 'src') { (o.src ||= []).push(m[2].split('|').map(x => x.trim())); return; }
      if (m[1] === 'table') { o.table = { head: m[2].split('|').map(x => x.trim()), rows: [] }; return; } if (m[1] === 'row') { o.table.rows.push(m[2].split('|').map(x => x.trim())); return; } }
    if (t.startsWith('- ')) { if (o.h) o.h = o.h.endsWith('</ul>') ? o.h.slice(0, -5) + `<li>${t.slice(2)}</li></ul>` : `${o.h}<ul><li>${t.slice(2)}</li></ul>`; else (o.li ||= []).push(t.slice(2)); return; }   // a list stays where it was written: under its heading or after its paragraph
    if (o.k === 'p' && o.li && !o.h) { o.h = `<ul>${o.li.map(x => `<li>${x}</li>`).join('')}</ul>`; delete o.li; }   // a page that begins with a list: what follows stays below it
    o.h = (o.h || '') + (t.startsWith('<p>') ? t : `<p>${t}</p>`);
  }
}
const crisp = (h, n) => { const l = String(h || '').replace(/<(h2|figure)\b.*?<\/\1>/g, '').replace(/<\/(p|li)>/g, ' ').replace(/<[^>]+>/g, '').replace(/ ?\[[a-z]+\d\d\]/g, '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9"])/); let o = l[0]; for (const x of l.slice(1)) { if (o.length + x.length >= n) break; o += ' ' + x; } return o; };
for (const [id, D] of Object.entries(files)) { const S = shelf[id], where = S.written ? `case ${id}: ` : `skill ${id}: `; for (const s of D.steps) { if (s.made) { s.yes = s.from.map(x => crisp(x.h, 230)); s.no = s.from.map((x, i) => i ? `${crisp(x.h, 170)} Something has to lead up to that first.` : 0); if (s.yes.some(x => !x)) throw Error(`${where}a page without words in "${s.q}"`); delete s.made; delete s.from; }
    if (s.k === 'alike' && s.dx.length < 4) throw Error(`${where}"${s.t}" needs four look-alikes`); }
  if (!S.written && !S.goal || !D.steps[0]?.stage) throw Error(where + 'needs a goal and a first stage'); let asks = 0;
  for (const s of D.steps) { boxes(s); for (const a of Object.values(s.add || {})) boxes(a); if (['ask', 'match', 'order', 'do', 'alike'].includes(s.k)) asks++;
    if (s.k === 'ask') { if (s.o.length !== 4) throw Error(`${where}"${s.q}" needs four answers`); const i = seat(), [right, ...wrong] = s.o; s.o = wrong; s.o.splice(i, 0, right); s.a = i; const len = right[0].length; if (len > 1.8 * Math.max(...wrong.map(w => w[0].length))) console.log(`${where}the right answer of "${s.q}" is much the longest`); }
    for (const [i, n, x] of s.here || []) { const p = s.pairs[n - 1]; if (!p || p[3]?.[i]) throw Error(`${where}"${s.q}": *${n} under number ${i}`); (p[3] ||= {})[i] = x; } delete s.here;
    if (s.k === 'match' && (s.pairs.length < 3 || new Set(s.pairs.map(p => p[1])).size !== s.pairs.length) || s.k === 'order' && s.items.length < 3) throw Error(`${where}"${s.q}" is too short or repeats itself`);
    if (s.k === 'match') s.pairs.forEach((p, i) => { if (!p[2] || s.pairs.some((_, j) => j !== i && !p[3]?.[j + 1] && !p[3]?.[0]) || Object.keys(p[3]).some(n => +n > s.pairs.length || +n === i + 1)) throw Error(`${where}"${p[1]}" in "${s.q}" needs a reason (+) and one for every wrong place (- or -3)`); });
    if (s.k === 'order') { s.no ||= []; s.no[0] ??= 0; s.items.forEach((t, i) => { if (!s.yes?.[i] || i && !s.no[i]) throw Error(`${where}"${t}" in "${s.q}" needs a reason (+) and why it cannot come earlier (-)`); }); } }
  if (asks < 4) console.log(`${where}only ${asks} questions`); S.asks = asks; }
for (const id in files) { files[id] = JSON.stringify(files[id]); shelf[id].v = hash(files[id]); if (shelf[id].written) { const { on, mins, v } = shelf[id]; if (Object.values(shelf).some(x => x.stands === on)) throw Error(`${on} has a skill lesson that stands for it`); written[on] = { v, mins }; delete shelf[id]; } }
const list = `// Made by tools/institution/build.mjs from tools/institution/skills/*.txt. Do not edit by hand.\n// The skill lessons and the EKG course, played by case.html?case=<name>. on: the simulator and case behind the lesson; v: its version.\nObject.assign(window.SCHOOL_CASES ||= {}, ${JSON.stringify(shelf).replace(/\},"/g, '},\n"')});\n// Cases with pages of their own (tools/institution/cases/*.txt): case.html?guide=<simulator>:<case> plays institution/lessons/<simulator>/<case>.json in place of the lesson made from the simulator.\nwindow.CASE_LESSONS=${JSON.stringify(written).replace(/\},"/g, '},\n"')};\n`;
(0, eval)(list);
const lessons = Object.entries(files).map(([id, x]) => [`institution/${id.includes('/') ? 'lessons' : 'skills'}/${id}.json`, x]), folks = Object.entries(people).map(([sim, x]) => [`institution/patients/${sim}.json`, x]);

// the ready-made modules in depth (library/<simulator>.txt): every case of every simulator belongs to exactly one of them
const library = {};
for (const f of fs.readdirSync(at('tools/institution/library')).filter(f => f.endsWith('.txt'))) {
  const sim = f.slice(0, -4), topics = library[sim] = [], seen = new Map(), names = new Set(), cases = new Set((window.CASEINDEX[sim] || []).map(c => c[0])), cat = { skills: 'Skills and devices', ekg: 'EKG' }[sim];   // skills and ekg are not simulators: every lesson once, and cases of any simulator (heart:vf) to go with them
  for (const line of read(`tools/institution/library/${f}`).split('\n')) {
    if (!line.trim()) continue; if (line.startsWith('# ')) { topics.push([line.slice(2).trim(), []]); continue; }
    const [level, name, goal, steps] = line.split('|'); if (!steps || !/^[123]$/.test(level) || names.has(name)) throw Error(`library/${f}: ${line}`); names.add(name);
    for (const id of steps.split(' ')) { if (cat) { const [a, c] = id.split(':'); if (c ? !(window.CASEINDEX[a] || []).some(x => x[0] === c) : window.SCHOOL_CASES[id.slice(1)]?.category !== cat) throw Error(`library/${f}: ${id} in "${name}" does not exist`); seen.set(id.replace('@', ''), name); continue; } if (id[0] === '@' ? !window.SCHOOL_CASES[id.slice(1)] : !cases.has(id) || seen.has(id)) throw Error(`library/${f}: ${id} in "${name}" ${seen.has(id) ? 'is also in ' + seen.get(id) : 'does not exist'}`); seen.set(id, name); }
    topics.at(-1)[1].push([name, goal, steps, +level]);
  }
  if (cat) for (const [id, c] of Object.entries(window.SCHOOL_CASES)) if (c.category === cat) cases.add(id);
  const left = [...cases].filter(c => !seen.has(c)); if (left.length) console.log(`library/${f}: in no module yet: ${left.join(' ')}`);
}
const lib = `// Made by tools/institution/build.mjs from tools/institution/library/*.txt. Do not edit by hand.\n// {system: [[topic, [[name, goal, steps, level], ...]], ...]}, level 1 Foundations, 2 Core, 3 Advanced; steps as in suggest.js.\nwindow.LIBRARY=${JSON.stringify(library).replace(/\],\[\["/g, '],\n[["').replace(/\],"/g, '],\n"')};\n`;
fs.rmSync(tmp, { recursive: true });
if (process.argv[2] === '--check') {
  let bad = 0; for (const [f, text] of [['heart/ekgsteps.js', steps3], ['institution/scenes.js', out], ['institution/know.js', know], ['welcome/library.js', lib], ['institution/skills.js', list], ...lessons, ...folks]) if (!fs.existsSync(at(f)) || read(f) !== text) { console.log(`${f} is out of date: node tools/institution/build.mjs`); bad = 1; }
  const cut = read('whole/cutaway.js'), st = read('institution/stage.js');
  for (const f of ['cutlib.js', 'cutlib2.js']) { const v = cut.match(new RegExp(`\\./${f}\\?v=(\\w+)`))[1]; if (!st.includes(`../whole/${f}?v=${v}`)) { console.log(`institution/stage.js must import whole/${f}?v=${v}, the copy that whole/cutaway.js uses`); bad = 1; } }
  if (!bad) console.log('scenes.js, know.js and library.js are up to date');
  process.exit(bad);
}
fs.writeFileSync(at('heart/ekgsteps.js'), steps3); fs.writeFileSync(at('institution/scenes.js'), out); fs.writeFileSync(at('institution/know.js'), know); fs.writeFileSync(at('welcome/library.js'), lib); fs.writeFileSync(at('institution/skills.js'), list); for (const d of ['skills', 'lessons']) { fs.rmSync(at(`institution/${d}`), { recursive: true, force: true }); fs.mkdirSync(at(`institution/${d}`)); } for (const on in written) fs.mkdirSync(at(`institution/lessons/${on.split(':')[0]}`), { recursive: true }); fs.mkdirSync(at('institution/patients'), { recursive: true }); for (const [f, x] of [...lessons, ...folks]) fs.writeFileSync(at(f), x);
console.log(`${cells.length} close-ups with ${cells.reduce((a, s) => a + s.steps.length, 0)} steps, ${Object.keys(cuts).length} cutaways with ${Object.values(cuts).reduce((a, s) => a + s.steps.length, 0)} steps, ${Math.round(out.length / 1024)} KB; ${Object.values(library).flat().reduce((a, t) => a + t[1].length, 0)} modules`);
