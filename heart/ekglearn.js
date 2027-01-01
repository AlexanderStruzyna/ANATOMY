// The step player of the EKG section: one thing at a time. Every step has its own look at the cut-open heart, its own piece of the
// strip and its own words. The written steps come from tools/institution/ekg/learn/*.txt (ekgsteps.js is made from them); a rhythm that
// has none yet gets steps from the words of the rhythm library. ekg.js runs the strip and the heart, this file builds the panel.
// A step: {t: title, v: view, l: names on the heart, r: rhythm or story, b: beat, a, z: from, to, s: seconds, live, m: marks on the strip, ph: part of a beat, p: words, why, ekg, go: [other rhythm, words]}
import {phasesOf, ODD} from './ekgphase.js?v=1041';
import * as ES from './ekgstage.js?v=1050';

let DATA = null, SRC = {}, wait = null;
export const load = () => wait ||= import('./ekgsteps.js?v=1041').then(m => { SRC = m.SRC; return DATA = m.DATA; }).catch(e => { console.warn('EKG steps', e); wait = null; return DATA = {}; });
export const written = x => !!DATA?.[x.id];
export const stepsOf = x => (DATA?.[x.id] || auto(x)).concat([{t:'In short', live:1, card:1, v:ES.viewOf(x)}]);

const TITLE = {sa:'Where the beat starts', p:'The atria', pr:'The AV node', q:'The ventricles', t:'The recovery'};
function auto(x) {
  const F = phasesOf(x.id), o = ODD[x.id], names = ES.namesOf(x), v = ES.viewOf(x), out = [{t:'What you see', live:1, v, l:names, p:[x.key, x.why]}], at = {sa:v === 'path' || v === 'ring' ? v : 'right', p:v === 'path' || v === 'ring' ? v : 'right', pr:'node', q:'four', t:'four'};
  for (const k of ['sa', 'p', 'pr', 'q', 't']) { const [a, b] = F[k][0].split(': '); out.push({t:TITLE[k] + (b && !/^(atria|AV node|ventricles|recovery)$/.test(b) ? ': ' + b : ''), v:at[k], l:k === 'pr' ? [['fast', 'Fast way in'], ['slow', 'Slow way in'], ['his', 'Bundle of His']] : names, ph:k, p:[F[k][3]], name:a}); }
  if (o) out.push({t:'The beat that makes this rhythm', v, l:names, ph:'x', p:[o[1]]});
  out.push({t:'What the heart and the pulse do', live:1, v:'four', l:[['ra', 'Right atrium'], ['la', 'Left atrium'], ['rv', 'Right ventricle'], ['lv', 'Left ventricle']], p:[x.heart], pulse:1}); return out;
}

const cite = t => t.replace(/ ?\[(\w+)\]/g, (m, c) => SRC[c] ? ` <a class="ekc" href="${SRC[c][1]}" target="_blank" rel="noopener">${SRC[c][0]}</a>` : '');   // where a number comes from: a small link right behind it
/** The panel of one step. o: {el, x, list, i, go(i), again(), next(), card(), other(rhythm)} */
export function panel(o) {
  const {el, x, list, i} = o, s = list[i], n = list.length, last = i === n - 1;
  const box = el('div', {class:'eksb'}, el('h4', {}, s.t), ...(s.p || []).map(t => el(t.startsWith('<ul>') ? 'div' : 'p', {class:'eksp1', html:cite(t)})), s.go && el('button', {class:'btn ekgo2', type:'button', on:{click:() => o.other(s.go[0])}}, s.go[1] + ' ▶'), s.ekg && el('p', {class:'eknote'}, el('b', {}, 'On the strip: '), el('span', {html:cite(s.ekg)})), s.why && el('p', {class:'eknote why'}, el('b', {}, 'Why: '), el('span', {html:cite(s.why)})), s.card && o.card());
  return el('div', {class:'ekplay'}, el('div', {class:'ekprog'}, el('span', {}, `Step ${i + 1} of ${n}`), el('div', {class:'ekdots', role:'group', 'aria-label':'Steps'}, list.map((q, k) => el('button', {type:'button', class:k === i ? 'on' : k < i ? 'was' : '', title:q.t, 'aria-label':`Step ${k + 1}: ${q.t}`, 'aria-current':k === i ? 'step' : null, on:{click:() => o.go(k)}})))), box,
    el('div', {class:'ekfoot'}, el('button', {class:'btn', type:'button', disabled:!i, on:{click:() => o.go(i - 1)}}, '◀ Back'), el('button', {class:'btn', type:'button', on:{click:o.again}}, '↻ Replay'), el('button', {class:'btn go', type:'button', on:{click:() => last ? o.next() : o.go(i + 1)}}, last ? 'Next rhythm ▶' : 'Next ▶')));
}
