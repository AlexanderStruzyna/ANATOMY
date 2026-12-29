// Rhythms that tell a story, for the steps of the EKG section: how a fast rhythm starts, runs and ends, over and over, always with
// the same beats. A beat has a name (tag), so that a step can point at it: n1 n2 n3 n4 = normal beats, early = the early beat,
// l1 l2 … = laps of the loop, end = the last lap. They stand in no list. Beat fields: rhythm.js, via echo loop last: ekgflow.js.
import {EXTRA, RHYTHMS} from './rhythm.js?v=750';

const RR = 0.8, sinus = (push, q, tag, o) => push(Object.assign({p:q - 0.16, q, pr:0.16, tag}, o));
Object.assign(EXTRA, {
  // AVNRT: four normal beats, one early beat from the atrium that finds the fast way asleep, twelve laps, and the end in the slow way
  avnrt:{name:'How AVNRT starts and stops', base:'nsr', hr:130, sched:(E, push) => { const q = E.nextBeat; for (let i = 0; i < 4; i++) sinus(push, q + i * RR, 'n' + (i + 1), {apd:0.47});
    const p = q + 3 * RR + 0.3, e = p + 0.34; push({p, q:e, pr:0.34, pv:1, via:'slow', echo:1, rp:0.075, stroke:0.65, tag:'early'}); const n = 11; for (let k = 1; k <= n; k++) push({q:e + 0.34 * k, loop:1, rp:0.075, stroke:0.6, tag:k === n ? 'end' : 'l' + k, last:k === n ? 1 : 0});
    E.nextBeat = e + 0.34 * n + 1.35; E.nextP = E.nextBeat; }},
});
for (const k of ['avnrt']) Object.defineProperty(RHYTHMS, k, {value:{name:EXTRA[k].name, hr:EXTRA[k].hr}, enumerable:false, configurable:true});
/** The entry that the EKG section runs for a story: the library entry x with the beats of the story. */
export const story = (x, r) => Object.assign({}, x, {r, hr:EXTRA[r].hr, m:{}, dev:[]});
