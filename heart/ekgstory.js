// Rhythms that tell a story, for the steps of the EKG section: how a fast rhythm starts, runs and ends, over and over, always with
// the same beats. A beat has a name (tag), so that a step can point at it: n1 n2 n3 n4 = normal beats, early = the early beat,
// l1 l2 … = laps of the loop, end = the last lap. They stand in no list. Beat fields: rhythm.js, via echo loop last: ekgflow.js, sf (the moment
// when the sinus node fires, when it is not the usual 0.06 s before the P wave): ekgnode.js.
import {EXTRA, RHYTHMS} from './rhythm.js?v=768';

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
for (const k of ['avnrt', 'faint', 'speedup', 'breath', 'rescue', 'saweck']) Object.defineProperty(RHYTHMS, k, {value:{name:EXTRA[k].name, hr:EXTRA[k].hr}, enumerable:false, configurable:true});
/** The entry that the EKG section runs for a story: the library entry x with the beats of the story. */
export const story = (x, r) => Object.assign({}, x, {r, hr:EXTRA[r].hr, bp:EXTRA[r].bp || x.bp, m:{}, dev:[]});
