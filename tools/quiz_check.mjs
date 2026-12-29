// Every question of every quiz: each wrong choice needs a reason of its own (why it is not the best answer), and no reason may
// give the right answer away. Run after changing questions: node tools/quiz_check.mjs (exit code 1 when something is missing).
// Questions of the lessons (tools/institution/skills) are checked by tools/institution/build.mjs.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..') + '/';
const read = f => fs.readFileSync(R + f, 'utf8');
const all = []; // {at, q, right, wrong:[…], why:[…]}
const add = (at, q, right, wrong, why) => all.push({ at, q, right, wrong, why: wrong.map((_, i) => (why || [])[i] || '') });
const list = (r, n) => Array.isArray(r) ? r : Array.from({ length: n }, (_, i) => (r || {})[i + 1]);

// exam banks: [topic, question, [right, wrong…], why, {1:…, 2:…, 3:…} or [3 reasons], picture]
for (const s of fs.readdirSync(R)) {
  if (!fs.existsSync(R + s + '/qx.js')) continue;
  const w = {}; w.window = w; vm.runInNewContext(read(s + '/qx.js'), w);
  (w.EXAMX_Q || []).forEach((x, i) => add(`${s}/qx.js ${i}`, x[1], x[2][0], x[2].slice(1), list(x[4], x[2].length - 1)));
}
// question banks behind the Questions tabs
const load = f => import('data:text/javascript;base64,' + Buffer.from(read(f).replace(/^import .*$/gm, '')).toString('base64'));
for (const s of ['digestive', 'renal', 'vascular']) (await load(s + '/qbank.js')).BANK.forEach((x, i) => add(`${s}/qbank.js ${i}`, x[1], x[2][0], x[2].slice(1), list(x[4], x[2].length - 1)));
for (const s of ['endocrine', 'reproductive']) (await load(s + '/qbank.js')).QB.forEach((x, i) => add(`${s}/qbank.js ${i}`, x.q, x.a[0], x.a.slice(1), x.ww));
(await load('musculoskeletal/quizbank.js')).BANK.forEach((x, i) => add(`musculoskeletal/quizbank.js ${i}`, x.q, x.a[0], x.w.map(w => w[0]), x.w.map(w => w[1])));
(await load('nervous-system/quiz.js')).BANK.forEach((x, i) => add(`nervous-system/quiz.js ${i}`, x[1], x[2], x[3].map(w => w[0]), x[3].map(w => w[1])));

// a piece of source that is only strings and arrays, read as a value: [value, end]
function value(t, i) {
  let j = i, depth = 0;
  for (; j < t.length; j++) {
    const c = t[j];
    if (c === "'" || c === '"' || c === '`') { for (j++; t[j] !== c; j++) if (t[j] === '\\') j++; }
    else if ('[{('.includes(c)) depth++;
    else if (']})'.includes(c)) { if (!depth) break; depth--; }
    else if (c === ',' && !depth) break;
  }
  return [vm.runInNewContext('(' + t.slice(i, j) + ')'), j];
}
// questions inside the nerve cases: {q, a:[4], c, why, w:[4, '' at the right one]}
for (const f of fs.readdirSync(R + 'nervous-system').filter(f => /^cases\d*\.js$/.test(f))) {
  const t = read('nervous-system/' + f);
  for (const m of t.matchAll(/\{\s*q:\s*(?=['"])/g)) { const x = value(t, m.index)[0]; add(`nervous-system/${f}`, x.q, x.a[x.c], x.a.filter((_, i) => i !== x.c), (x.w || []).filter((_, i) => i !== x.c)); }
}
// brain quiz: [topic, question, right, [3 wrong], why, [3 reasons]], as an array or as Q(…)
for (const f of fs.readdirSync(R + 'brain-sim').filter(f => /^(cases\d*|mixlab)\.js$/.test(f)).concat('index.html')) {
  let t = read('brain-sim/' + f); if (f === 'index.html') t = t.slice(t.indexOf('const QB={'));
  for (const m of t.matchAll(/(?:\[|Q\()\s*(?=['"])/g)) {
    const x = []; let i = m.index + m[0].length;
    try { while (x.length < 7) { const [v, e] = value(t, i); x.push(v); if (t[e] !== ',') break; i = e + 1; } } catch { continue; }
    if (x.length >= 5 && x.length <= 6 && [0, 1, 2, 4].every(k => typeof x[k] === 'string') && Array.isArray(x[3]) && x[3].length === 3 && x[3].every(w => typeof w === 'string')) add(`brain-sim/${f}`, x[1], x[2], x[3], x[5]);
  }
}

const norm = s => ' ' + String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
let bad = 0; const say = (x, i, what) => { bad++; console.log(`${x.at}: ${what}\n  ${x.q}\n  choice: ${x.wrong[i]}\n  reason: ${x.why[i]}`); };
for (const x of all) x.wrong.forEach((w, i) => {
  const r = x.why[i], a = norm(x.right);
  if (r.length < 12) say(x, i, 'no reason of its own');
  else if (!/[.!?)]$/.test(r.trim())) say(x, i, 'not a full sentence');
  else if (a.trim().length > 4 && norm(r).includes(a) && !norm(x.q).includes(a) && !norm(w).includes(a)) say(x, i, 'names the right answer');
});
console.log(`${all.length} questions, ${all.reduce((n, x) => n + x.wrong.length, 0)} wrong choices, ${bad} to fix`);
process.exit(bad ? 1 : 0);
