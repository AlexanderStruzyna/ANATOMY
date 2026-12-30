// What an examiner, a scan or a story shows, and what it means: findings/*.txt (how they are written: findings/README.md).
// build.mjs looks for every finding in the introduction of each patient (patients/<simulator>.txt) and puts it on the page "What was found, and what it means".
// An entry "=== all | on: /pattern/i" is not looked for in the words: it belongs to a group of cases and stands last on the page ("What it adds up to").
// To see who gets what:  node tools/institution/findings.mjs <simulator> count | few | case [id,id] | name "part of the name" | sum
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url)), rx = s => s && new RegExp(s.replace(/^\/|\/i$/g, ''), 'i');
/** The part of the sentence around a match, as the patient's own words on the page: "His neck is stiff". */
function clause(t, m) {
  let a = 0, b = t.length; for (const x of t.slice(0, m.index).matchAll(/[.!?:;] /g)) a = x.index + 2; const from = m.index + m[0].replace(/[.\s]+$/, '').length, e = /[.!?;](?=\s|"|$)/.exec(t.slice(from)); if (e) b = from + e.index;
  const s = t.slice(a, b), i = m.index - a, j = Math.min(s.length, i + m[0].length); let p = 0, q = s.length;
  for (const x of s.matchAll(/, (?:and |but |while )?| and (?=(?:her|his|she|he|both|no|the(?! white))\b)| but /g)) { if (x.index + x[0].length <= i) p = x.index + x[0].length; else if (x.index >= j - 1 && q === s.length) q = x.index; }
  if (/\bbetween\b(?!.* and )/i.test(s.slice(p, q))) q = s.length;   // "between the skull and the brain" is one thing
  const own = /^(?:\w+ly )?(?:her|his|he|she|the|both)\b|^(?:one|no|a|an|all|there|it|its|when|in|on|at|since|after|today|this|now|they|between|blood|pain|clear|strength|lying|small|spasms|storms)\b/i; if (p && !own.test(s.slice(p, q))) p = 0;   // "is getting sleepy" alone says nothing about who
  return s.slice(p, q).replace(/^(?:"|but |and )/i, '').replace(/^\w/, x => x.toUpperCase());
}
/** All entries of findings/*.txt. src: the known source codes; cite(code) is called for each code in a text. */
export function readFindings(src, cite = () => {}, sims) {
  const E = [];
  for (const f of fs.readdirSync(path.join(here, 'findings')).filter(f => f.endsWith('.txt')).sort()) {
    let e = null, n = 0, base; const stop = m => { throw Error(`findings/${f}:${n}: ${m}`); }, words = t => { if (/—|->|→|Doctors call/.test(t)) stop('no dashes, arrows or "Doctors call"'); if (src) for (const [, c] of t.matchAll(/\[([a-z]+\d\d)\]/g)) { if (!src[c]) stop(`no source ${c} in notes/sources.txt`); cite(c); } return t; };
    const whole = () => { if (e && !e.why) stop('"why:" is missing above'); if (e?.ask && e.ask.o.length !== 4) stop('the question above needs four answers'); };
    for (const l of fs.readFileSync(path.join(here, 'findings', f), 'utf8').split('\n').map(l => l.trim())) {
      n++; if (!l || l.startsWith('//')) continue; if (l.startsWith('@sim ')) { base = l.slice(5).trim().split(/\s+/); continue; } if (l.startsWith('# ')) { whole(); e = null; continue; }
      if (l.startsWith('=== ')) {
        whole(); const [re, ...r] = l.slice(4).split(' | '), o = Object.fromEntries(r.map(x => { const m = /^(on|not|sim|if|name): (.+)$/.exec(x); return m ? [m[1], m[2]] : stop(`"${x}" is not on:, not:, sim:, if: or name:`); })); if (!o.name) stop('name: is missing'); if ((re === 'all') !== !!o.on) stop('"=== all" needs on:, and only that'); for (const x of [re === 'all' ? undefined : re, o.not, o.on]) if (x !== undefined && !/^\/.+\/i$/.test(x)) stop(`${x} is not a pattern /…/i`); const S = o.sim === 'all' ? undefined : o.sim?.split(' ') || base; if (sims) for (const x of S || []) if (!sims.includes(x)) stop(`no simulator ${x}`);
        let when; if (o.if) try { when = new Function('{gcs,nih,age}', `return ${o.if}`); when({}); } catch (x) { stop(`if: ${x.message}`); }
        E.push(e = { re: re === 'all' ? null : rx(re), on: rx(o.on), not: rx(o.not), sim: S, when, name: o.name }); continue;
      }
      if (!e) stop('words before the first ==='); const m = /^(why|ask|[+-]):? (.+)$/.exec(l); if (!m) stop(l.slice(0, 60));
      if (m[1] === 'why') { if (e.why) stop('one why: for each finding'); e.why = words(m[2]); } else if (m[1] === 'ask') e.ask = { q: words(m[2]), o: [] };
      else { const [t, why] = m[2].split(' || '); if (!e.ask || !why || (m[1] === '+') !== !e.ask.o.length) stop('an answer is "+ right || why", then three "- wrong || why"'); e.ask.o.push([words(t), words(why)]); }
    }
    whole();
  }
  return E;
}
/** The findings of one patient [who, what happened, history, on arrival]: first what the examination shows, then the story, the scores last; at most six. */
export function findingsOf(E, sim, p) {
  const t = p[3] + ' ' + p[1], num = re => { const m = re.exec(p[3]); return m ? +m[1] : undefined; }, a = /^([\d.]+)-(year|month|week|day|hour)-old/i.exec(p[0]), V = { gcs: num(/coma scale[^.\d]{0,60}(\d+)/i), nih: num(/stroke scale[^.\d]{0,40}(\d+)/i), age: a ? a[1] / { year: 1, month: 12, week: 52, day: 365, hour: 8760 }[a[2].toLowerCase()] : 0 };
  const got = E.filter(e => e.re && (!e.sim || e.sim.includes(sim)) && (!e.when || e.when(V))).map(e => [e, e.re.exec(t)]).filter(([e, m]) => m && !(e.not && e.not.test(t))).map(([e, m]) => ({ e, at: m.index + (e.when && /\((GCS|NIHSS)\)/.test(e.name) ? 1e6 : 0), name: e.name.replace(/\{(gcs|nih)\}/g, (x, k) => V[k]), said: clause(t, m) }));
  return got.sort((x, y) => x.at - y.at);
}
/** The entry "=== all" of a case. key: "<group in ddxdata.js> <id> <name of the case>" */
export const sumOf = (E, sim, key) => E.find(e => !e.re && (!e.sim || e.sim.includes(sim)) && e.on.test(key) && !(e.not && e.not.test(key)));
/** id => key for sumOf */
export function keysOf(sim, list) {
  const w = {}; new Function('window', fs.readFileSync(path.join(here, '../..', sim, 'ddxdata.js'), 'utf8'))(w); return Object.fromEntries(list.map(([id, name]) => [id, `${w.DDX_DATA?.C?.[id] || '-'} ${id} ${name}`]));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [,, sim, mode = 'count', arg] = process.argv, E = readFindings(), n = new Map(), few = [], long = [], w = {}; new Function('window', fs.readFileSync(path.join(here, '../../caseindex.js'), 'utf8'))(w); const key = keysOf(sim, w.CASEINDEX[sim]), sums = new Map(E.filter(e => !e.re).map(e => [e, []])), bare = [];
  for (const l of fs.readFileSync(path.join(here, 'patients', `${sim}.txt`), 'utf8').split('\n')) {
    if (l.startsWith('//') || l.startsWith('= ') || !l.includes(' | ')) continue; const [id, ...p] = l.split(' | ').map(x => x.trim()), got = findingsOf(E, sim, p), own = got.filter(x => !/\((GCS|NIHSS)\)/.test(x.name)); for (const x of got) (n.get(x.name) || n.set(x.name, []).get(x.name)).push(`${id}: ${x.said}`);
    if (own.length < 2) few.push(`${id} | ${own.map(x => x.name).join(', ') || 'none'} | ${p[3]}`); if (got.length > 9) long.push(`${id} ${got.length}`); const sum = sumOf(E, sim, key[id]); if (sum) sums.get(sum).push(id); else bare.push(key[id]);
    if (mode === 'case' && (!arg || arg.split(',').includes(id))) console.log(`${id} | ${got.map(x => `${x.name} <${x.said}>`).join(' || ')}`);
  }
  if (mode === 'count') { for (const [k, v] of [...n].sort((x, y) => y[1].length - x[1].length)) console.log(v.length, k); const idle = E.filter(e => e.re && (!e.sim || e.sim.includes(sim))).filter(e => !n.has(e.name) && !/\{/.test(e.name)).map(e => e.name); console.log(`not used here: ${idle.join(', ') || 'none'}`); console.log(`patients with fewer than two findings: ${few.length}; with more than nine: ${long.join(', ') || 'none'}; without "What it adds up to": ${bare.length}`); }
  if (mode === 'sum') { for (const [e, ids] of sums) if (!e.sim || e.sim.includes(sim)) console.log(`${ids.length || 'NOBODY'} | ${ids.join(' ')} | ${e.why.slice(0, 90)}`); console.log(`without: ${bare.join(' ; ') || 'none'}`); }
  if (mode === 'few') console.log(few.join('\n')); if (mode === 'name') for (const [k, v] of n) if (k.toLowerCase().includes((arg || '').toLowerCase())) console.log(`## ${k} (${v.length})\n   ${v.join('\n   ')}`);
}
