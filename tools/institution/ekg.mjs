// One lesson for each of the 65 rhythms. The strip, its five steps, the reason, the look-alikes and the words for them come from the rhythm library of the
// heart simulator (heart/ekgrhythms.js); the patient, the mechanism in steps, what to do and the questions are written in ekg/*.txt (README there).
// Returns the lessons in the format of skills/*.txt, so that build.mjs reads and checks them like every other lesson.
import fs from 'node:fs';
import path from 'node:path';

const cap = s => s[0].toUpperCase() + s.slice(1), dot = s => /[.!?]$/.test(s) ? s : s + '.', KEEP = /^(AF|AV|SVT|VT|PEA|PVC|PAC|Mobitz|Wolff|AIVR|SA|QT|ST|P |R |S |T |V\d|QRS|PR )/, low = s => KEEP.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const NAMES = {   // short names: buttons, answers and titles
  nsr: 'Normal sinus rhythm', sbrady: 'Sinus bradycardia', stach: 'Sinus tachycardia', sarr: 'Sinus arrhythmia', spause: 'Sinus pause', saexit: 'SA exit block', sss: 'Sick sinus syndrome', pac: 'PACs', pacnc: 'Blocked PACs', wap: 'Wandering pacemaker', mat: 'Multifocal atrial tachycardia', af: 'AF, controlled', afrvr: 'AF, fast', flutter: 'Flutter 2:1', flut4: 'Flutter 4:1', flutv: 'Flutter, variable block',
  svt: 'AVNRT', avrt: 'AVRT', atach: 'Atrial tachycardia', svtab: 'SVT with bundle branch block', wpw: 'WPW pattern', preaf: 'Pre-excited AF', pjc: 'PJCs', junc: 'Junctional rhythm', ajr: 'Accelerated junctional rhythm', jtach: 'Junctional tachycardia',
  avb1: 'First-degree block', mob1: 'Mobitz I', mob2: 'Mobitz II', avb21: '2:1 block', hgavb: 'High-grade block', chb: 'Complete block, wide', chbn: 'Complete block, narrow', afchb: 'AF with complete block', rbbb: 'Right bundle branch block', lbbb: 'Left bundle branch block',
  pvc: 'PVCs', bigem: 'Bigeminy', trigem: 'Trigeminy', multipvc: 'Multiform PVCs', nsvt: 'Non-sustained VT', ivr: 'Idioventricular rhythm', aivr: 'AIVR', vt: 'Ventricular tachycardia', vtcap: 'VT with capture beats', bidir: 'Bidirectional VT', tdp: 'Torsades', pmvt: 'Polymorphic VT', vf: 'Coarse VF', vffine: 'Fine VF', asys: 'Asystole', pstand: 'Ventricular standstill', agonal: 'Agonal rhythm', pea: 'PEA',
  apace: 'Atrial pacing', vpace: 'Ventricular pacing', ddd: 'Dual-chamber pacing', biv: 'Biventricular pacing', vpacefail: 'Failure to capture', undersense: 'Failure to sense', oversense: 'Oversensing', tcp: 'Pacing through the skin', hyperk: 'Peaked T waves', sine: 'Sine wave', artifact: 'Artifact' };
// sources by a short name; "sp 29630253 Sinus Bradycardia" is a chapter of StatPearls
const PM = n => `https://pubmed.ncbi.nlm.nih.gov/${n}/`, SRC = { brady: ['2018 ACC/AHA/HRS guideline on slow rhythms and conduction delay', 30412709], als: ['2025 AHA guidelines, adult advanced life support', 41122884], af: ['2023 ACC/AHA/ACCP/HRS guideline on atrial fibrillation', 38033089], svt: ['2015 ACC/AHA/HRS guideline on supraventricular tachycardia', 26409259],
  va: ['2017 AHA/ACC/HRS guideline on ventricular arrhythmias', 29084731], syncope: ['2017 ACC/AHA/HRS guideline on syncope', 28280231], crt: ['2023 HRS/APHRS/LAHRS guideline on physiologic pacing', 37283271], ekg3: ['AHA/ACCF/HRS recommendations for the EKG, part III: conduction', 19228822], ekg4: ['AHA/ACCF/HRS recommendations for the EKG, part IV: ST segment, T wave and QT', 19228821], ekg6: ['AHA/ACCF/HRS recommendations for the EKG, part VI: ischemia', 19228819] };
const source = s => { const c = /^sp (\d+) (.+)$/.exec(s), p = /^pm (\d+) (.+)$/.exec(s); return c ? `NIH StatPearls: ${c[2]} | ${PM(c[1])}` : p ? `${p[2]} | ${PM(p[1])}` : SRC[s] ? `${SRC[s][0]} | ${PM(SRC[s][1])}` : (() => { throw Error(`ekg: no source ${s}`); })(); };
// one strip cannot tell these apart, so they are never offered against each other (heart/ekg.js, SAME)
const SAME = ['svt jtach', 'vt svtab', 'avrt jtach', 'tdp pmvt', 'vtcap svtab', 'avb21 hgavb'].map(s => s.split(' ')), same = (a, b) => SAME.some(p => p.includes(a) && p.includes(b));
const NORMAL = ['60 to 100 a minute', 'Regular', 'One upright P wave before each QRS (lead II)', '0.12 to 0.20 s, always the same', 'Under 0.12 s'];

// Why an answer to one of the five steps is wrong: step, the answer the student chose, the right one ('' = any other)
const NO = {
  rate: { s: { '': 'Under 60, the R waves stand more than five large boxes apart. Count the boxes between two of them.' }, n: { s: 'From 60 to 100, the R waves stand three to five large boxes apart. Here they are further apart.', f: 'From 60 to 100, the R waves stand three to five large boxes apart. Here they are closer.', '': 'From 60 to 100, the R waves stand three to five large boxes apart.' }, f: { '': 'Over 100, there are fewer than three large boxes between two R waves.' }, 0: { '': 'There are QRS complexes on this strip, so there is a rate to count.' } },
  reg: { r: { p: 'Most gaps are the same, but not all. Follow the thin lines of the calipers to the end of the strip.', i: 'Follow the thin lines of the calipers: the R waves do not land on them.', 0: 'There is no R wave to follow.' }, p: { r: 'Nothing breaks this rhythm. Every gap is the same.', i: 'Look for a group that comes back. There is none.', 0: 'There is no R wave to follow.' }, i: { r: 'Every gap is the same, so this is not irregular.', p: 'The breaks can be described and they come back. That is a pattern.', 0: 'It is chaos, but there is no R wave to time.' }, 0: { '': 'The QRS complexes are there. Time them.' } },
  p: { 1: { n: 'Look just before the QRS: nothing round stands there.', m: 'Not every P wave has a QRS of its own here. Look between the beats.', d: 'P waves are there, but not all of them have the normal upright shape in the normal place.', w: 'No single round wave repeats before each QRS. The whole baseline moves.' },
    m: { 1: 'Count them: one P wave for each QRS, and none left over.', n: 'No separate P wave can be seen, not one and not several.', d: 'There is one P wave for each QRS. It is the shape or the timing that is wrong.', w: 'These are not separate P waves. They run into each other with no flat line between them.' },
    d: { 1: 'Every P wave has the same upright shape and comes on time.', n: 'There is no P wave before the QRS whose shape you could judge.', m: 'The shape stays normal. What is wrong is how many there are.', w: 'There are no separate P waves here to compare.' },
    w: { '': 'Between the beats the baseline is flat. Flutter and fibrillation never leave it alone.', 0: 'This is not the baseline between beats. It is the ventricles themselves.' },
    n: { 1: 'Look just before each QRS: a small round P wave is there.', m: 'The P waves are there. Some of them stand alone.', d: 'There is a P wave. It only looks different or comes early.', w: 'The atria do show here: the baseline is never at rest.' } },
  pr: { n: { l: 'It is longer than one large box, so it is over 0.20 s.', s: 'It is less than three small boxes, so it is under 0.12 s.', v: 'Compare two beats: the interval is not the same.', x: 'No P wave belongs to a QRS here, so there is no interval to measure.' }, l: { n: 'It fits within one large box (0.20 s).', s: 'It is less than three small boxes.', v: 'One beat may be long, but the next one is not the same.', x: 'No P wave belongs to a QRS here.' }, s: { '': 'Short means less than three small boxes. Count again.' }, v: { '': 'Measure two beats: the interval is the same in both.' }, x: { '': 'There is a P wave before the QRS, so it can be measured.' } },
  qrs: { n: { w: 'Count the small boxes: three or more is wide.', m: 'Some of them are narrow. Look at the odd beats too.', 0: 'There is no QRS on this strip at all.' }, w: { n: 'Count the small boxes: it is less than three.', m: 'Only some of the beats are wide. The others are narrow.', 0: 'These waves have no start and no end. That is not a QRS.' }, m: { n: 'All the beats have the same narrow shape.', w: 'All the beats are wide, not only some.', 0: 'There is no QRS on this strip at all.' }, 0: { '': 'The QRS complexes are there, one for each beat.' } } };
const ASK = { rate: 'How fast are the ventricles?', reg: 'Are the R waves evenly spaced?', p: 'What are the atria doing?', pr: 'What is the PR interval?', qrs: 'How wide is the QRS?' }, TOPIC = { rate: 'Rate', reg: 'Rhythm', p: 'P waves', pr: 'PR interval', qrs: 'QRS width' };

export function ekgWords(dir) {
  const W = {}; for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
    let o = null, part = null, n = 0; const bad = m => { throw Error(`ekg/${f}:${n}: ${m}`); };
    for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n').map(l => l.trim())) { n++; if (!l || l.startsWith('//')) continue;
      if (l.startsWith('=== ')) { const [id, on, mins] = l.slice(4).split('|').map(x => x.trim()); if (!NAMES[id] || W[id] || !on || !+mins) bad('=== rhythm | heart:case | minutes'); W[id] = o = { on, mins, src: [], heart: [], patient: [], strip: [] }; part = null; continue; }
      if (!o) bad('no rhythm yet'); const s = /^# (strip|heart|patient)$/.exec(l); if (s) { part = s[1]; continue; } if (part) { o[part].push(l); continue; }
      const m = /^(sign|goal|feel|mech|pulse|look|do|plan|num|err|warn|tip|watch|why|find|tx|ask|seen|src): (.+)$/.exec(l) || bad(l.slice(0, 60)); if (m[1] === 'src') o.src.push(m[2]); else if (o[m[1]]) bad(`${m[1]} twice`); else o[m[1]] = m[2]; } }
  return W;
}
/** The text of all lessons that have words. */
export function ekgLessons({ EKG, GROUPS, STEPS }, W) {
  const BY = Object.fromEntries(EKG.map(x => [x.id, x])), out = []; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, shuffle = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (const x of EKG) { const w = W[x.id]; if (!w) continue; seed = [...x.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 233280, 11); const id = x.id, P = s => `x:ekg/${id}${s ? '-' + s : ''}`, put = (...l) => out.push(...l.filter(Boolean)), want = i => String(x.a[i]);
    for (const k of ['sign', 'goal', 'feel', 'mech', 'pulse', 'look', 'do', 'err', 'tx']) if (!w[k]) throw Error(`ekg/${id}: no ${k}:`); if (!w.src.length) throw Error(`ekg/${id}: no src:`);
    put(`=== ekg-${id} | ${x.name} | ${x.lv} | ${w.mins} | ${w.on} | ${GROUPS[x.g]}`, `goal: ${w.goal}`);
    // ---- the strip
    put('# The strip', `## First look | ${P(w.seen || '')}`, w.feel, `tip: ${x.key}`);
    const can = STEPS.map((s, i) => i).filter(i => want(i) !== 'x' && Object.keys(STEPS[i].o).filter(k => !want(i).includes(k)).length >= 3), odd = i => !want(i).includes(['n', 'r', '1', 'n', 'n'][i]), rank = [2, 4, 1, 3, 0];
    const chosen = (w.ask ? w.ask.split(' ').map(k => STEPS.findIndex(s => s.k === k)) : [...rank.filter(i => can.includes(i) && odd(i)), ...rank.filter(i => can.includes(i) && !odd(i))].slice(0, 3)).sort((a, b) => a - b), qrs = want(4) !== '0', crr = chosen.includes(0) && qrs;
    for (const i of chosen) { const s = STEPS[i], right = Object.keys(s.o).find(k => want(i).includes(k)), wrong = shuffle(Object.keys(s.o).filter(k => !want(i).includes(k))).slice(0, 3); if (wrong.length < 3) throw Error(`ekg/${id}: ask ${s.k}: too few wrong answers`);
      const pic = s.k === 'rate' ? qrs ? 'crr-ask' : 'bare-half' : s.k === 'reg' ? qrs ? 'crr-march' : 'bare-still' : s.k === 'p' ? /^[1n]/.test(right) && qrs ? 'near-p-bare' : 'near-bare-still' : s.k === 'pr' ? 'cpr-ask' : qrs ? 'cqrs-ask' : 'near-bare-half';
      put(`? ${ASK[s.k]} | ${TOPIC[s.k]} | ${P(pic)}`, `+ ${s.o[right].replace(/ \((the QRS|P waves).*?\)/, '')} || ${dot(x.c[i])} ${i === 3 || i === 4 ? s.how.split('. ')[0] + '.' : ''}`.trim(), ...wrong.map(k => `- ${s.o[k]} || ${NO[s.k][k][right] || NO[s.k][k][''] || (() => { throw Error(`ekg.mjs: no reason for ${s.k} ${k} ${right}`); })()}`)); }
    put(`## The five steps | ${P(qrs ? 'meas' : 'half')}`, 'Read every strip in the same order, whatever you think it is.', 'table: Step | This strip | Normal', ...['Rate', 'Rhythm', 'P waves', 'PR interval', 'QRS'].map((n, i) => `row: ${n} | ${x.c[i]} | ${NORMAL[i]}`));
    put(`! Work on the strip | ekg-${id} | Hands on: the strip`, '<p>This is the live strip, with the heart above it. Drag the yellow lines and tap the beats: the heart follows.</p>', ...w.strip);
    // ---- in the heart
    put('# In the heart', `## Why the strip looks like this | ${w.why || P('heart-slow')}`, x.why, ...w.mech.split(/\s*;\s+/).map(t => `- ${dot(t)}`));
    put(`## What the heart and the pulse do | ${P(x.f?.block || x.f?.ect || /p/.test(want(1)) ? 'pulse-odd' : 'pulse')}`, x.heart, w.pulse, ...w.heart);
    // ---- the patient
    put('# The patient', `## Find the reason | ${w.find || 'g1p;g1'}`, `Think of: ${low(x.cause)}`, ...w.look.split(/\s*;\s+/).map(t => `- ${dot(t)}`));
    put(`## What you do | ${w.tx}`, w.plan, `how: ${w.do}`, w.num && `num: ${w.num}`, `err: ${w.err}`, w.warn && `warn: ${w.warn}`, w.watch && `watch: ${w.watch}`, w.tip && `tip: ${w.tip}`, ...w.src.flatMap(s => s.split(/\s*;\s+/)).map(s => `src: ${source(s)}`), ...w.patient);
    // ---- look-alikes
    put('# Look-alikes'); const vs = x.vs.filter(v => BY[v[0]]);
    for (const [y, d] of vs) put(`## Or is it ${low(BY[y].name.replace(/ \(.*?\)/g, ''))}? | x:ekg/${y}-lad=${NAMES[y]};x:ekg/${id}-lad=${NAMES[id]}`, `<b>The difference:</b> ${dot(d)}`, `Its own sign: ${low(BY[y].key)}`);
    if (vs.length >= 2) put(`~ Match each rhythm with the sign that tells it apart | Look-alikes | ${P('bare')}`, ...shuffle([[id, w.sign], ...vs.slice(0, 3)]).map(([y, d]) => `${NAMES[y]} => ${cap(d).replace(/\.$/, '')}`));
    // ---- name it: this rhythm and two that look like it, without their names
    const near = [...new Set([...vs.map(v => v[0]), ...shuffle(EKG.filter(y => y.g === x.g).map(y => y.id)), ...shuffle(EKG.filter(y => y.lv === 1).map(y => y.id))])].filter(y => y !== id && !same(y, id));
    const three = shuffle([id, ...near.slice(0, 2)]), title = ['Another patient. Which rhythm is this?', 'And this strip?', 'One more: which rhythm is this?']; if (three[0] === id && three.length > 1) [three[0], three[1]] = [three[1], three[0]]; let first = true;
    for (const z of three) { const wrong = [id, ...near, ...BY[z].vs.map(v => v[0])].filter((y, i, l) => y !== z && l.indexOf(y) === i && !same(y, z)), pick = []; for (const y of wrong) if (pick.length < 3 && !pick.some(p => same(p, y))) pick.push(y); if (pick.length < 3) throw Error(`ekg/${id}: name it, ${z}`);
      const no = y => { const a = BY[z].vs.find(v => v[0] === y)?.[1], b = BY[y].vs.find(v => v[0] === z)?.[1]; return a ? `There, ${dot(low(a))}` : b ? `Here, ${dot(low(b))}` : `Its sign is not here: ${low(BY[y].key)}`; };
      put(first ? '# Name it' : '', `? ${title.shift()} | Name the rhythm | x:ekg/${z}-hide`, `+ ${NAMES[z]} || Right. ${BY[z].key}`, ...pick.map(y => `- ${NAMES[y]} || ${no(y)}`)); first = false; }
    // ---- remember
    put('# Remember', `## ${NAMES[id]} in four lines | ${P(qrs ? 'heart-beat' : 'heart')}`, `- <b>The sign:</b> ${low(dot(w.sign))}`, `- <b>In the heart:</b> ${low(dot(x.why.split(/(?<=\.)\s/)[0]))}`, `- <b>First step:</b> ${low(dot(w.do.split(/\s*;\s+/)[0]))}`, `- <b>Easy mistake:</b> ${low(dot(w.err.split(/\s*;\s+/)[0]))}`);
  }
  return out.join('\n');
}
