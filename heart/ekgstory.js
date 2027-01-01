// Rhythms that tell a story, for the steps of the EKG section: how a fast rhythm starts, runs and ends, over and over, always with
// the same beats. A beat has a name (tag), so that a step can point at it: n1 n2 n3 n4 = normal beats, early = the early beat,
// l1 l2 … = laps of the loop, end = the last lap. They stand in no list. Beat fields: rhythm.js, via echo loop last: ekgflow.js, sf (the moment
// when the sinus node fires, when it is not the usual 0.06 s before the P wave): ekgnode.js.
import {EXTRA, RHYTHMS} from './rhythm.js?v=1224';

const RR = 0.8, sinus = (push, q, tag, o) => push(Object.assign({p:q - 0.16, q, pr:0.16, tag}, o));
Object.assign(EXTRA, {
  // AVNRT: four normal beats, one early beat from the atrium that finds the fast way asleep, twelve laps, and the end in the slow way
  avnrt:{name:'How AVNRT starts and stops', base:'nsr', hr:130, sched:(E, push) => { const q = E.nextBeat; for (let i = 0; i < 4; i++) sinus(push, q + i * RR, 'n' + (i + 1), {apd:0.47});
    const p = q + 3 * RR + 0.3, e = p + 0.34; push({p, q:e, pr:0.34, pv:1, via:'slow', echo:1, rp:0.075, stroke:0.65, tag:'early'}); const n = 11; for (let k = 1; k <= n; k++) push({q:e + 0.34 * k, loop:1, rp:0.075, stroke:0.6, tag:k === n ? 'end' : 'l' + k, last:k === n ? 1 : 0});
    E.nextBeat = e + 0.34 * n + 1.35; E.nextP = E.nextBeat; }},
  // a simple faint: the rate falls from 90 to 40 and every squeeze gets weaker, because the blood stays in the wide open vessels. Then it recovers
  faint:{name:'A simple faint', base:'nsr', hr:90, bp:[114, 81], sched:(E, push) => { let q = E.nextBeat; [[0.66, 1], [0.66, 1], [0.66, 1], [0.67, 1], [0.7, 0.98], [0.78, 0.95], [0.92, 0.9], [1.12, 0.85], [1.35, 0.8], [1.5, 0.76], [1.5, 0.76], [1.5, 0.8], [1.25, 0.88], [1.05, 0.95], [0.9, 1], [0.8, 1], [0.72, 1], [0.68, 1]].forEach(([g, s], i) => { sinus(push, q, 'f' + (i + 1), {stroke:s}); q += g; }); E.nextBeat = q; E.nextP = q; }},
  // the gas pedal: from 75 to 128 a minute, a little faster with every beat, a short run, and back
  speedup:{name:'The heart speeds up', base:'nsr', hr:100, sched:(E, push) => { let q = E.nextBeat; const go = (r, n, t) => { for (let i = 0; i < n; i++) { sinus(push, q, t + (i + 1), {pr:0.16}); q += 60 / r(i); } }; go(() => 75, 4, 'n'); go(i => 75 + 53 * (i + 1) / 14, 14, 'u'); go(() => 128, 8, 'f'); go(i => 128 - 53 * (i + 1) / 10, 10, 'd'); E.nextBeat = q; E.nextP = q; }},
  // one breath after the other: faster while the chest fills (i1 i2 i3), slower while it empties (o1 o2)
  breath:{name:'The heart follows the breath', base:'nsr', hr:70, sched:(E, push) => { let q = E.nextBeat; [['i1', 0.78], ['i2', 0.69], ['i3', 0.72], ['o1', 0.92], ['o2', 1.03]].forEach(([t, g]) => { sinus(push, q, t); q += g; }); E.nextBeat = q; E.nextP = q; }},
  // the sinus node falls silent and the junction helps out after 1.6 seconds with three beats of its own, then the node is back
  rescue:{name:'A backup beat ends the pause', base:'nsr', hr:70, sched:(E, push) => { const q = E.nextBeat; for (let i = 0; i < 3; i++) sinus(push, q + i * 0.85, 'n' + (i + 1)); const j = q + 2 * 0.85 + 1.6; for (let i = 0; i < 3; i++) push({q:j + i * 1.3, rp:0.1, stroke:0.85, esc:'Escape', tag:'j' + (i + 1)}); E.nextBeat = j + 2 * 1.3 + 1.1; E.nextP = E.nextBeat; }},
  // exit block of the other kind: the node fires every 0.8 s, the way out takes longer each time, and the fourth wave does not get out
  saweck:{name:'The way out gets slower', base:'nsr', hr:60, sched:(E, push) => { const s = E.nextBeat; [0.1, 0.2, 0.26].forEach((d, i) => { const f = s + i * 0.8; sinus(push, f + d + 0.16, 'w' + (i + 1), {sf:f}); }); E.nextBeat = s + 3.2; E.nextP = E.nextBeat; }},
});
// one spot in the right atrium fires too early, three times, each time a little earlier: a = passed on as always, w = the right bundle branch is still asleep, b = the AV node is still asleep
Object.assign(EXTRA, {
  endings:{name:'One early beat, three endings', base:'nsr', hr:75, sched:(E, push) => { let q = E.nextBeat; const n = (t, o) => { sinus(push, q, t, o); q += RR; }; n('n1'); n('n2'); let p = q - RR + 0.43; push({p, q:p + 0.14, pr:0.14, pv:1, stroke:0.6, tag:'a'}); q = p + 0.14 + RR;
    n('n3', {stroke:1.1}); n('n4'); p = q - RR + 0.345; push({p, q:p + 0.16, pr:0.16, pv:1, rb:1, stroke:0.4, tag:'w'}); q = p + 0.16 + RR; n('n5', {stroke:1.1}); n('n6'); p = q - RR + 0.27; push({p, q:null, pv:1, tag:'b'}); q = p + 0.14 + RR; n('n7', {stroke:1.1}); E.nextBeat = q; E.nextP = q; }},
  // atrial fibrillation starts: three normal beats, an early beat out of a lung vein (e), a burst from the same place (b1 b2 …), then no common wave for six seconds (c1 c2 …). It ends by itself, and after a pause the sinus node leads again (r)
  afstart:{name:'How atrial fibrillation starts', base:'nsr', hr:85, sched:(E, push) => { const s = E.nextBeat; for (let i = 0; i < 3; i++) sinus(push, s + i * RR, 'n' + (i + 1)); const e = s + 2 * RR + 0.38; push({p:e, q:e + 0.16, pr:0.16, pv:4, stroke:0.6, tag:'e'}); let p = e + 0.24;
    for (let i = 1; i <= 8; i++) { const go = [3, 6].includes(i); push({p, q:go ? p + 0.18 : null, pr:0.18, pv:4, stroke:0.5, tag:'b' + i}); p += 0.176; } const a = p, z = a + 6.1; (E.fib ||= []).push({a, z}); E.fib = E.fib.filter(w => w.z > E.t - 14);
    let q = a + 0.16; [0.5, 0.42, 0.68, 0.46, 0.6, 0.4, 0.76, 0.5, 0.62, 0.44, 0].forEach((g, i, l) => { push({q, afib:1, stroke:0.6, tag:i === l.length - 1 ? 'last' : 'c' + (i + 1)}); q += g; }); sinus(push, z + 1.45, 'r', {stroke:1.15}); sinus(push, z + 2.35, 'r2'); E.nextBeat = z + 3.2; E.nextP = E.nextBeat; }},
  // fast atrial fibrillation: x = a beat so early that it makes no pulse, s = the strong beat after a long gap
  deficit:{name:'A beat without a pulse', base:'af', hr:140, bp:[108, 66], sched:(E, push) => { let q = E.nextBeat; [['c1', 0.44, 0.75], ['c2', 0.4, 0.65], ['c3', 0.27, 0.6], ['x', 0.5, 0.05], ['c4', 0.38, 0.8], ['c5', 0.66, 0.6], ['s', 0.42, 1.1], ['c6', 0.36, 0.65], ['c7', 0.28, 0.55], ['x2', 0.47, 0.05]].forEach(([tag, g, stroke]) => { push({q, stroke, tag}); q += g; }); E.nextBeat = q; E.nextP = q; }},
  // flutter with every second wave passed on; then adenosine shuts the AV node for three seconds (after h) and the saw stands alone
  uncover:{name:'Adenosine uncovers the flutter waves', base:'flutter', hr:150, bp:[104, 62], sched:(E, push) => { if (!E.cycle++) E.flOff = E.nextBeat - 0.1; let q = E.nextBeat; [['f1', 2], ['f2', 2], ['f3', 2], ['f4', 2], ['f5', 2], ['f6', 2], ['h', 16], ['r1', 5], ['r2', 4], ['r3', 3], ['r4', 2], ['r5', 2], ['r6', 2]].forEach(([tag, k]) => { push({q, tag, stroke:0.8}); q += 0.2 * k; }); E.nextBeat = q; E.nextP = q; }},
  // a drug has slowed the circle to 210 laps a minute, and now the AV node lets every single wave through; the same drug makes the QRS wider
  oneone:{name:'Every flutter wave gets through', base:'flutter', fr:210, hr:210, bp:[78, 50], m:{wideQRS:true}, sched:(E, push) => { if (!E.cycle++) E.flOff = E.nextBeat - 0.1; push({q:E.nextBeat, stroke:0.35}); E.nextBeat += 60 / 210; E.nextP = E.nextBeat; }},
});
// Shocks and the pads. z = the shock (field shock: every cell fires at once, ekgflow.js; the jump of the line is drawn by ekg.js). s1 s2 … = spikes of the pads that nothing
// answers, k1 k2 … = spikes that the ventricles answer, o1 o2 … = the slow beats of the heart itself. stroke 0 = the electricity runs, but the muscle does not squeeze.
const vtach = (push, s, n, stroke) => { for (let i = 0; i < n; i++) push({q:s + i * 0.34, wide:true, u:'vt', stroke, tag:'v' + (i + 1)}); let k = 0; for (let p = s + 0.13; p < s + n * 0.34 - 0.1; p += 0.71) push({p, q:null, tag:'a' + ++k}); const z = s + (n - 1) * 0.34 + 0.045; push({spike:z, shock:1, tag:'z'}); return z; };
const march = (push, a, b, gap = 0.73) => { let k = 0; for (let p = a; p < b; p += gap) push({p, q:null, tag:'p' + ++k}); }, dull = (push, t, tag) => push({spike:t, tspk:t, tag}), own = (push, q, tag, stroke = 0.9) => push({q, wide:true, esc:'Own beat', stroke, tag});
const PADS = {on:false, mA:100, thr:999, rate:70}, SP = 60 / 70;
Object.assign(EXTRA, {
  // ventricular tachycardia, a shock on the R wave, a pause, and the sinus node leads again with a pulse behind every beat
  syncvt:{name:'A timed shock ends the fast rhythm', base:'nsr', hr:76, bp:[112, 70], sched:(E, push) => { const z = vtach(push, E.nextBeat, 10, 0.34); let q = z + 1.7; [1.02, 0.92, 0.86, 0.82, 0.8, 0.79, 0.79].forEach((g, i) => { sinus(push, q, 'r' + (i + 1), {stroke:i ? 1 : 1.15}); q += g; }); E.nextBeat = q + 0.6; E.nextP = E.nextBeat; }},
  // the same shock and the same beats on the screen, but the muscle does not squeeze: no pulse
  nopulse:{name:'A rhythm without a pulse', base:'nsr', hr:76, bp:[112, 70], sched:(E, push) => { const z = vtach(push, E.nextBeat, 10, 0.34); let q = z + 1.7; for (let i = 0; i < 9; i++) { sinus(push, q, 'e' + (i + 1), {stroke:0}); q += 0.82; } E.nextBeat = q + 0.6; E.nextP = E.nextBeat; }},
  // atrial fibrillation, a shock on the R wave, a pause, and P waves again
  syncaf:{name:'A timed shock ends atrial fibrillation', base:'nsr', hr:74, bp:[116, 72], sched:(E, push) => { const s = E.nextBeat; let q = s; const l = [0.42, 0.36, 0.52, 0.4, 0.33, 0.47, 0.38, 0.5, 0.4, 0]; l.forEach((g, i) => { push({q, afib:1, stroke:0.5, tag:'c' + (i + 1)}); q += g; }); const z = q + 0.045; (E.fib ||= []).push({a:s - 0.3, z}); E.fib = E.fib.filter(w => w.z > E.t - 14); push({spike:z, shock:1, tag:'z'});
    q = z + 1.55; [0.98, 0.9, 0.86, 0.83, 0.81, 0.81, 0.81].forEach((g, i) => { sinus(push, q, 'r' + (i + 1), {stroke:i ? 1 : 1.12}); q += g; }); E.nextBeat = q + 0.7; E.nextP = E.nextBeat; }},
  // atrial fibrillation, a shock, nothing for more than three seconds, slow beats (b1 b2 b3), and then the pads that are still on the chest take over
  slowaf:{name:'After the shock the heart stays slow', base:'nsr', hr:66, bp:[108, 64], sched:(E, push) => { E.ext ||= PADS; const s = E.nextBeat; let q = s; [0.42, 0.36, 0.52, 0.4, 0.33, 0.47, 0].forEach((g, i) => { push({q, afib:1, stroke:0.5, tag:'c' + (i + 1)}); q += g; }); const z = q + 0.045; (E.fib ||= []).push({a:s - 0.3, z}); E.fib = E.fib.filter(w => w.z > E.t - 14); push({spike:z, shock:1, tag:'z'});
    q = z + 3.6; for (let i = 0; i < 3; i++) { sinus(push, q, 'b' + (i + 1), {stroke:0.75}); q += 1.62; } let t = q - 1.62 + 0.62; dull(push, t, 's1'); for (let i = 0; i < 7; i++) { t += SP; push({q:t, wide:true, pace:1, tcp:true, stroke:0.9, tag:'k' + (i + 1)}); } E.nextBeat = t + 1.5; E.nextP = E.nextBeat; }},
  // complete block with the pads on: six spikes with too little current, then every spike is answered
  capture:{name:'The output goes up until the ventricles answer', base:'chb', hr:62, bp:[108, 66], sched:(E, push) => { E.ext ||= PADS; const s = E.nextBeat + 1.78, t = s + 0.52, k = 6; for (let i = -1; i < 3; i++) own(push, s + i * 1.78, 'o' + (i + 1)); for (let i = 0; i < k; i++) dull(push, t + i * SP, 's' + (i + 1)); for (let i = 0; i < 8; i++) push({q:t + (k + i) * SP, wide:true, pace:1, tcp:true, stroke:0.85, tag:'k' + (i + 1)}); const z = t + (k + 7) * SP + 1.5; march(push, s + 0.3, z - 0.1); E.nextBeat = z; E.nextP = 1e9; }},
  // the trap: behind each spike the line swings back and looks a little like a QRS, but the pulse is still the slow one of the heart itself
  falsecap:{name:'A trace that only looks like a beat', base:'chb', hr:34, bp:[84, 48], sched:(E, push) => { E.ext ||= PADS; const s = E.nextBeat, n = 7; for (let i = 0; i < n; i++) own(push, s + i * 1.78, 'o' + (i + 1), 1); let k = 0; for (let t = s + 0.52; t < s + n * 1.78 - 0.1; t += SP) if (Math.abs(((t - s) % 1.78 + 1.78) % 1.78) > 0.02) dull(push, t, 's' + ++k); march(push, s + 0.3, s + n * 1.78); E.nextBeat = s + n * 1.78; E.nextP = 1e9; }},
  // every spike is followed by a wide QRS and a T wave, but the muscle does not squeeze
  nomech:{name:'Every spike is answered, but there is no pulse', base:'chb', hr:70, bp:[106, 64], sched:(E, push) => { const s = E.nextBeat, n = 12; for (let i = 0; i < n; i++) push({q:s + i * SP, wide:true, pace:1, tcp:true, stroke:0, tag:'k' + (i + 1)}); march(push, s + 0.3, s + n * SP); E.nextBeat = s + n * SP; E.nextP = 1e9; }},
});
for (const k of ['avnrt', 'faint', 'speedup', 'breath', 'rescue', 'saweck', 'endings', 'afstart', 'deficit', 'uncover', 'oneone', 'syncvt', 'nopulse', 'syncaf', 'slowaf', 'capture', 'falsecap', 'nomech']) Object.defineProperty(RHYTHMS, k, {value:{name:EXTRA[k].name, hr:EXTRA[k].hr}, enumerable:false, configurable:true});
/** The entry that the EKG section runs for a story: the library entry x with the beats of the story. */
export const story = (x, r) => Object.assign({}, x, {r, hr:EXTRA[r].hr, bp:EXTRA[r].bp || x.bp, m:EXTRA[r].m || {}, dev:[]});
