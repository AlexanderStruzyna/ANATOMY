// 📈 EKG section of the heart simulator: a live rhythm strip under the beating 3D heart.
// The strip and the heart run from the same beat list (rhythm.js), so tapping a beat freezes the strip and replays that one
// beat slowly on the heart. Three ways to use it: Learn (library), Read it (five guided steps), Name it (scored practice).
// Files: ekgrhythms.js (rhythms, criteria, treatment), ekgstage.js (the cut-open heart with the wave on its muscle: ekgmap.js, ekgwire.js, ekgflow.js),
// ekglearn.js + ekgsteps.js (the steps of Learn), ekgstory.js (how a rhythm starts and stops), ekg3d.js (the see-through heart with marks, where the cut heart cannot be drawn).
// Opens from the 📈 EKG tab or ?ekg=<rhythm id>.
import {Engine, EXTRA} from './rhythm.js?v=1197';
import {EKG, BY, GROUPS, LEVEL, STEPS, misread} from './ekgrhythms.js?v=1197';
import * as H3 from './ekg3d.js?v=1197';
import * as ES from './ekgstage.js?v=1197';
import * as EL from './ekglearn.js?v=1197';
import {story} from './ekgstory.js?v=1197';
import {clock, trace as charge} from './ekgnode.js?v=1197';
import {twelve, twelveAt} from './ekg12.js?v=1222';
import {phasesOf, ODD} from './ekgphase.js?v=1041';

const $ = s => document.querySelector(s);
const el = (tag, a, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a || {})) { if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f); else if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c); return e; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {get:(k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set:(k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
const COL = {p:'#6db8ff', pr:'#b9c4cf', q:'#ffb14a', t:'#6fdc94'};
const smooth01 = x => Math.max(0, Math.min(1, x));

let sim = null, eng = null, on = false, cur = BY.nsr, mystery = false, back = null, mine = null, mineSt = null;
const setState = first => { sim.runState(mine, first); mineSt = sim.st; };
let frozen = false, tHead = null, sel = null, replay = null, scrub = null;
const opt = Object.assign({lab:true, lad:true, meas:false, pulse:true, v1:false, cal:false, beep:false}, store.get('heart.ekgopt', {}), {cal:false, beep:false});
const cal = {a:null, b:null};

// ------------------------------------------------------------ rhythm on, rhythm off
const vitals = x => { const [s, d] = x.bp || [118, 72], hr = x.hr, low = s < 60, co = low ? Math.max(0.3, s / 60) : Math.min(5.6, 5.2 * (s / 118)); return {hr, sbp:s, dbp:d, cvp:low ? 10 : 6, pas:24, pad:10, paop:10, co, ci:co / 1.8, svr:1150, svo2:low ? 35 : 70, spo2:low ? 78 : 97, rr:14}; };
// a fast heart opens in slow motion, so that the eye can follow the wave: 1 = real time
const paceOf = x => x.hr >= 140 || ['vt', 'svt', 'tdp', 'pmvt'].includes(x.r) ? 0.2 : x.hr >= 100 || ['flut4', 'flutv', 'nsvt', 'vf', 'vffine'].includes(x.id) ? 0.5 : 1;
let see3 = false;   // true: the cut heart cannot be drawn here, so the see-through heart with its marks takes over
/** The heart above the strip. o: {view, labels, path, now}; without it the view that fits the rhythm. */
function heart3(x, hide, o) {
  if (see3) { H3.show(x, hide); return; } H3.show(null);
  ES.open(x, Object.assign(hide ? {view:'four'} : {view:ES.viewOf(x), labels:ES.namesOf(x), path:!!x.f?.path || x.f?.loop === 'avrt'}, o)).then(ok => { if (ok || !on) return; see3 = true; ES.close(); sim.S.layer.cond = true; sim.setCond(true); if (!sim.S.see) sim.toggleSee(true); zoom(); H3.show(x, hide); });
}
function run(x, hide, still) {
  cur = x; mystery = !!hide; unfreeze(); sim.dropFocus(); speed(paceOf(x));
  mine = {rhythm:x.r, hr:x.hr, vit:vitals(x), mods:Object.assign({}, x.m || {}), dev:hide ? [] : x.dev || []};
  setState(true); buf.gen = -1; opt.cal = false; cal.a = cal.b = null; marksAt = []; if (!still) heart3(x, hide); chipText(); phaseRow(); syncBar(); caption();
  if (eng.t < 12) buf.gen = -1;
}
const chipText = () => { const c = $('#chip'); if (c) c.textContent = mystery ? 'Which rhythm is this?' : cur.name; };
function enter() {
  if (on || !sim) return; on = true; document.body.classList.add('ekg'); document.body.classList.remove('drawer', 'solo', 'big', 'full');
  back = {see:sim.S.see, cond:!!sim.S.layer.cond}; if (see3) { sim.S.layer.cond = true; sim.setCond(true); if (!sim.S.see) sim.toggleSee(true); zoom(); }
  sim.goView('front'); play(true); run(cur, mystery); draw(); fitSoon(); setTimeout(() => ES.aim(true), 320);
}
function exit() {
  if (!on) return; unfreeze(); on = false; document.body.classList.remove('ekg', 'eklearn', 'ektools', 'eksa'); cellOn(0); H3.show(null); ES.close(); mystery = false; LX = null; marksAt = [];
  sim.setCond(back.cond); if (sim.S.see !== back.see) sim.toggleSee(back.see); speed(1);
  if (sim.st === mineSt) sim.restoreCase();   // a newly picked case has already set its own state
  sim.goView(sim.cur?.view || 'front'); fitSoon();
}
// closer than the standard front view: the EKG section is about the heart muscle, not the great vessels
function zoom() { const C = window.__simC; if (!C?.flyTo) return; setTimeout(() => { if (on) C.flyTo(new C.THREE.Vector3(0.5, -0.6, 0.3), new C.THREE.Vector3(0.12, 0.14, 1), C.defaultDist() * 0.7); }, 60); }
const fitSoon = () => { for (const d of [30, 250]) setTimeout(() => window.dispatchEvent(new Event('resize')), d); };
const ui = () => window.__ui || {};
function play(v) { const b = ui().play; if (b && (b.getAttribute('aria-pressed') === 'true') !== v) b.click(); }
function speed(v) { const s = ui().sp; if (s) { s.value = String(v); s.dispatchEvent(new Event('change')); } const m = $('#ekspd'); if (m) m.value = String(v); }

// ------------------------------------------------------------ the dock under the heart
const PH = [['sa', '#ffe07a'], ['p', COL.p], ['pr', COL.pr], ['q', COL.q], ['t', COL.t]], CALS = [['crr', 'R to R'], ['cpp', 'P to P'], ['cpr', 'PR'], ['cqrs', 'QRS'], ['cqt', 'QT']];
let cv, ctx, capEl, W = 0, HH = 0, grid = null;
function buildDock() {
  const tog = (k, text, title) => el('button', {class:'ekb', type:'button', 'data-ek':k, title, on:{click:() => { opt[k] = !opt[k]; if (k === 'cal') { if (opt.cal) { freeze(); replay = null; phase = null; if (at.includes('-cal') || !calTo('crr') && !calTo('cpp')) restCal(); } } else if (k !== 'beep') store.set('heart.ekgopt', {lab:opt.lab, lad:opt.lad, meas:opt.meas, pulse:opt.pulse, v1:opt.v1}); if (k === 'beep' && opt.beep) beep(0); syncBar(); caption(); }}}, text);
  const d = el('div', {id:'ekdock'},
    el('div', {class:'ekbar'},
      el('button', {class:'ekb main', type:'button', id:'ekfrz', on:{click:() => frozen ? unfreeze() : freeze()}}, '⏸ Freeze'),
      el('button', {class:'ekb', type:'button', title:'Beat before', 'aria-label':'Beat before', on:{click:() => stepBeat(-1)}}, '◀ Beat'), el('button', {class:'ekb', type:'button', title:'Next beat', 'aria-label':'Next beat', on:{click:() => stepBeat(1)}}, 'Beat ▶'),
      el('select', {class:'ekb', id:'ekspd', 'aria-label':'Speed', on:{change:e => speed(+e.target.value)}}, el('option', {value:1}, 'Real time'), el('option', {value:0.5}, 'Half speed'), el('option', {value:0.2}, 'Slow motion')),
      el('span', {class:'eksp'}),
      tog('lab', 'P QRS T', 'Name and color the waves'), tog('meas', 'Measure', 'Show the R to R, PR and QRS times'), tog('cal', 'Calipers', 'Drag two points to measure and march out a rhythm'), tog('lad', 'Ladder', 'Ladder diagram: how each impulse travels from atria to ventricles'), tog('pulse', 'Pulse', 'Arterial pressure: does each beat make a pulse?'), tog('v1', 'V1', 'Add lead V1'), tog('beep', '🔊', 'Beep with each QRS')),
    el('div', {class:'ekcalr', role:'group', 'aria-label':'Put the calipers on'}, el('span', {}, 'Put the calipers on:'), CALS.map(([k, t]) => el('button', {type:'button', class:'ekb', 'data-cl':k, on:{click:() => { if (!calTo(k)) capEl.replaceChildren(NOCAL[k]); }}}, t))),
    el('div', {class:'ekph'}),
    cv = el('canvas', {id:'ekc', tabindex:'0', role:'img', 'aria-label':'Live rhythm strip. Tap a beat to replay it slowly on the heart.'}), capEl = el('div', {class:'ekcap', 'aria-live':'polite'}));
  $('.stagecol').append(d); ctx = cv.getContext('2d'); $('#stage').append(el('div', {id:'ekkey'}, [['#ffc23d', 'Firing now'], ['#4a5fd6', 'Asleep'], ['#b3262b', 'Awake, ready'], ['#d9680f', 'Sinus node charging up']].map(([c, t], i) => el('span', {class:'c' + i}, el('i', {style:'background:' + c}), t))));
  cv.addEventListener('pointerdown', e => { const t = tAt(e); scrub = {x:e.clientX, t, moved:false, id:e.pointerId}; if (opt.cal) { scrub.cal = Math.abs(t - cal.a) < Math.abs(t - cal.b) ? 'a' : 'b'; } });
  cv.addEventListener('pointermove', e => { if (!scrub || e.pointerId !== scrub.id) return; if (!scrub.moved && Math.abs(e.clientX - scrub.x) < 5) return;
    if (!scrub.moved) { scrub.moved = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} freeze(); }
    const t = tAt(e); if (scrub.cal) { cal[scrub.cal] = t; cal.k = ''; } else { replay = null; phase = null; sel = null; tHead = t; } caption(); });
  const up = e => { if (!scrub) return; const s = scrub; scrub = null; if (e.type === 'pointercancel') return; if (!s.moved && !s.cal) pickBeat(s.t); else if (s.cal) { if (!s.moved) { cal[s.cal] = s.t; cal.k = ''; } snapCal(s.cal); caption(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { stepBeat(-1); e.preventDefault(); } if (e.key === 'ArrowRight') { stepBeat(1); e.preventDefault(); } if (e.key === ' ') { frozen ? unfreeze() : freeze(); e.preventDefault(); } });
}
// the five parts of a beat, with the names they have in this rhythm, and the beat that makes the rhythm
const named = s => { const [a, b] = s.split(': '); return b ? [a, el('i', {}, ': ' + b)] : [a]; };   // a phone shows only the part before the colon
function phaseRow() {
  const row = $('.ekph'); if (!row) return; const F = phasesOf(cur.id), o = ODD[cur.id];
  row.replaceChildren(...PH.map(([k, c]) => el('button', {type:'button', class:'ekp', 'data-ph':k, style:'--c:' + c, title:'Play this part of the beat slowly on the heart', on:{click:() => toPhase(k)}}, ...named(F[k][0]))), ...(o ? [el('button', {type:'button', class:'ekp', 'data-ph':'x', style:'--c:#ff9f43', title:'Show the beat that makes this rhythm', on:{click:() => toPhase('x')}}, ...named(o[0]))] : [])); lastPh = '';
}
function syncBar() {
  document.body.classList.toggle('ekcalon', !!opt.cal); document.body.classList.toggle('ekhid', mystery && !hintOn);
  document.querySelectorAll('[data-ek]').forEach(b => { b.setAttribute('aria-pressed', !!opt[b.dataset.ek]); if (['lab', 'lad', 'meas'].includes(b.dataset.ek)) b.disabled = mystery && !hintOn; });
  const f = $('#ekfrz'); if (f) { f.textContent = frozen ? '▶ Run' : '⏸ Freeze'; f.setAttribute('aria-pressed', frozen); }
}
let hintOn = false;   // in practice the learner can ask for the labels
const show = k => opt[k] && (!mystery || hintOn);

// ------------------------------------------------------------ freeze, scrub, replay one beat
let phase = null;   // the part of the beat that is playing
function freeze() { if (frozen) return; frozen = true; play(false); tHead = eng.t - 0.02; syncBar(); }
function unfreeze() { if (!frozen) { return; } frozen = false; tHead = null; sel = replay = phase = null; opt.cal = false; play(true); syncBar(); caption(); }
const beatT = b => b.q ?? b.p ?? b.spike;
const events = () => { const t0 = eng.t - win() + 0.1; return eng.beats.filter(b => !b.mute && beatT(b) != null && (b.p ?? b.q ?? b.spike) > t0 && beatT(b) < eng.t - 0.35 && !hiddenP(b)).sort((x, y) => beatT(x) - beatT(y)); };
// a P wave buried inside a wide beat, or one of the marching P waves of a rhythm whose beats have their own entry
const hiddenP = b => b.q == null && b.p != null && eng.beats.some(c => c.q != null && b.p > c.q - 0.1 && b.p < c.q + (c.wide ? 0.34 : 0.14));
function pickBeat(t) { freeze(); const l = events(); if (!l.length) { tHead = t; caption(); return; } sel = l.reduce((a, b) => Math.abs((b.q != null ? b.q + 0.08 : beatT(b)) - t) < Math.abs((a.q != null ? a.q + 0.08 : beatT(a)) - t) ? b : a); startReplay(); }
function stepBeat(d) {
  freeze(); const l = events(); if (!l.length) return; let i = l.indexOf(sel);
  if (d > 0 && (i < 0 || i === l.length - 1)) {   // past the last beat: the strip moves on until the next one is complete
    const from = beatT(i < 0 ? l[l.length - 1] : sel); for (let n = 0; n < 900; n++) { eng.step(0.02); if (n % 3) continue; const b = events().find(c => beatT(c) > from + 0.02); if (b) { sel = b; startReplay(); return; } } }
  i = i < 0 ? l.length - 1 : Math.max(0, Math.min(l.length - 1, i + d)); sel = l[i]; startReplay();
}
function span(b) { const a = (b.p ?? b.aspike ?? b.q ?? b.spike) - 0.08, q = b.q, qt = QT(); let z = q != null ? q + (b.wide ? qt * 0.95 + 0.14 : qt * 0.78 + 0.14) : beatT(b) + 0.4; const nx = eng.beats.filter(c => !c.mute && c.q != null && c.q > (q ?? beatT(b)) + 0.05).map(c => (c.p != null && c.p > a + 0.1 ? c.p : c.q) - 0.03); z = Math.min(z, eng.t, ...nx); return [a, Math.max(z, a + 0.2)]; }
function startReplay() { const [a, b] = span(sel); phase = null; replay = {a, b, at:performance.now()}; caption(); }
// one mark of a beat as a time: see ekgphase.js
const nextQ = b => { let r = null; for (const c of eng.beats) if (!c.mute && c.q != null && c.q > b.q + 0.05 && (!r || c.q < r.q)) r = c; return r; };
const flutAt = b => { const per = 60 / (EXTRA[eng.rhythm]?.fr || 300), o = eng.flOff || 0; return o + Math.floor((b.q - 0.06 - o) / per) * per; };
function mark(m, b) { const [, k, d] = /^([pPqetnfs])([+-][\d.]+)?$/.exec(m), off = +(d || 0); return off + (k === 'p' || k === 'P' ? b.p : k === 'q' ? b.q : k === 'e' ? b.q + qrsW(b) : k === 't' ? b.q + QT() * (b.wide ? 0.95 : 0.78) : k === 'n' ? nextQ(b)?.q ?? b.q + 60 / Math.max(eng.hr, 30) : k === 's' ? b.aspike ?? b.spike ?? b.q - 0.02 : flutAt(b)); }
const fitsBeat = (f, b) => /P/.test(f[1] + f[2]) ? b.p != null && b.q == null : b.q != null && !b.mute && (!/p/.test(f[1] + f[2]) || b.p != null);
function toPhase(k) {
  if (mystery && !hintOn) return; freeze(); opt.cal = false; const f = k === 'x' ? null : phasesOf(cur.id)[k];
  if (f && !f[1]) { sel = replay = null; phase = k; syncBar(); caption(); return; }   // nothing there to show, and the words say why
  const ok = f ? b => fitsBeat(f, b) && mark(f[2], b) < eng.t - 0.03 && mark(f[1], b) > eng.t - win() + 0.05 : null, l = events();
  let b = f ? (sel && l.includes(sel) && ok(sel) ? sel : null) || l.filter(b => ok(b) && !b.ect).pop() || l.filter(ok).pop() : l.filter((b, i) => oddBeat(b, i, l) && beatT(b) < eng.t - 0.6).pop();
  if (!b) { b = seek(f ? ok : oddBeat, 0.25, 0.8); buf.gen = -1; } if (!b) { caption(); return; }
  sel = b; if (!f) { startReplay(); phase = 'x'; if (GAP.includes(cur.id)) { const p = eng.beats.filter(c => c.q != null && !c.mute && c.q < b.q - 0.05).sort((c, d) => d.q - c.q)[0]; if (p) replay = {a:p.q, b:b.q + 0.1, at:performance.now()}; } } else { phase = k; replay = {a:mark(f[1], b), b:Math.max(mark(f[2], b), mark(f[1], b) + 0.06), at:performance.now()}; }
  syncBar(); caption();
}
const QT = () => { const rr = 60 / Math.max(eng.hr, 30), m = eng.mods; return Math.min(0.48, 0.4 * Math.sqrt(rr)) * (m.longQT ? 1.35 : 1); };
const qrsW = b => b.wide ? 0.16 * Math.min(1.5, b.sw || 1) : eng.mods.lbbb ? 0.15 : eng.mods.rbbb || b.rb ? 0.14 : eng.mods.wideQRS ? 0.14 : eng.mods.delta ? 0.14 : 0.09;
// With a delta wave (WPW) the QRS begins on paper 0.05 s before the beat's own time: this is where the PR interval ends and the QRS width starts.
const qOn = b => b.q - (eng.mods.delta && !b.wide ? 0.05 : 0), prOf = b => b.pr - (eng.mods.delta && !b.wide ? 0.05 : 0);
const phasesAt = t => { const out = [], F = phasesOf(cur.id); for (const b of eng.beats) { if (b.mute || Math.abs((b.q ?? b.p ?? -99) - t) > 1.3) continue; for (const [k] of PH) if (!out.includes(k) && F[k][1] && fitsBeat(F[k], b) && t >= mark(F[k][1], b) - 0.005 && t < mark(F[k][2], b)) out.push(k); } return out; };

// what the learner is looking at, in words
const s2 = x => x.toFixed(2) + ' s', box = x => (x / 0.2).toFixed(1).replace('.0', '') + ' large boxes';
function describe(b) {
  const out = [], l = eng.beats.filter(c => c.q != null && !c.mute).sort((x, y) => x.q - y.q), i = l.indexOf(b), rr = i > 0 ? b.q - l[i - 1].q : null;
  if (b.q == null) { if (b.spike != null && cur.id === 'undersense') return 'The pacemaker fired without seeing the heart’s own beat. The muscle had just fired, so nothing happens this time. A spike on a T wave can start VT or VF.';
  return b.p != null ? 'P wave with no QRS after it: the impulse was blocked, so only the atria squeeze.' : 'Pacing spike with no QRS after it: no capture, so the heart does not respond.'; }
  const name = tagOf(b); if (name) out.push(name + '.');
  if (b.p != null) out.push(`P wave, then PR ${s2(prOf(b))}${prOf(b) > 0.2 ? ' (long)' : prOf(b) < 0.118 ? ' (short)' : ''}.`); else if (b.aspike == null) out.push(['af', 'flutter'].includes(eng.kind) ? 'No P wave in front.' : b.rp || ['junc', 'svt'].includes(eng.kind) ? 'No P wave in front: the atria are activated backward, during or just after the QRS.' : 'No P wave in front.');
  if (!(eng.mods.sine)) out.push(`QRS about ${s2(qrsW(b))}, ${qrsW(b) >= 0.12 ? 'wide' : 'narrow'}.`);
  if (rr) out.push(`${s2(rr)} since the last QRS.`);
  out.push(b.stroke > 0.6 ? 'Full squeeze.' : b.stroke > 0 ? 'Weak squeeze: little time to fill.' : 'No squeeze and no pulse.'); return out.join(' ');
}
const tagOf = b => b.shock ? 'Shock' : b.ect || b.esc || (b.pace ? b.q == null ? '' : 'Paced' : b.q == null && b.spike != null ? cur.id === 'undersense' ? 'Mistimed spike' : 'No capture' : cur.id === 'pac' && b.pv ? 'PAC' : cur.id === 'pvc' && b.wide ? 'PVC' : b.q == null && b.p != null && ['mob1', 'mob2', 'avb21', 'hgavb'].includes(cur.id) ? 'Dropped' : '');
let asking = false;   // a question is about this strip: the caption does not give the number away
const perMin = d => Math.round(60 / Math.max(d, 0.05)), CALT = {crr:['R to R', d => `: ${perMin(d)} beats a minute. The thin lines march the same gap along the strip.`], cpp:['P to P', d => `: the atria at ${perMin(d)} a minute. The thin lines march the same gap along the strip.`], cpr:['PR interval', () => ', from the start of the P wave to the start of the QRS. Normal: 0.12 to 0.20 s.'], cqrs:['QRS width', () => '. Normal: under 0.12 s, three small boxes.'], cqt:['QT interval', () => ', from the start of the QRS to the end of the T wave. Normal: less than half of the R to R gap.']};
// a question about a distance: what the student does with the lines, and how to read the number
const GOAL = {crr:['drag each yellow line by its round handle onto the tall R wave of two beats in a row.', 'The box shows the time from beat to beat. 300 divided by the number of large boxes is the rate.'], cpp:['drag the yellow lines onto two P waves in a row.', 'The box shows the time from P wave to P wave. 300 divided by the number of large boxes is the rate of the atria.'],
  cpr:['drag one yellow line to the place where the P wave begins, the other to the place where the QRS begins.', 'The box shows the PR interval. Normal is three to five small boxes, 0.12 to 0.20 s.'], cqrs:['drag one yellow line to the start of the QRS, the other to its end.', 'The box shows the width of the QRS. Normal is under three small boxes, 0.12 s.'], cqt:['drag one yellow line to the start of the QRS, the other to the end of the T wave.', 'The box shows the QT interval. Normal is less than half of the gap from beat to beat.']};
function onGoal() {   // do the lines stand on the distance that is asked for?
  const [a, z] = cal.a < cal.b ? [cal.a, cal.b] : [cal.b, cal.a], hit = (x, y) => Math.abs(a - x) < 0.03 && Math.abs(z - y) < 0.03, l = eng.beats.filter(b => !b.mute), q = l.filter(b => b.q != null), p = l.filter(b => b.p != null).sort((x, y) => x.p - y.p), k = cal.goal;
  return k === 'crr' ? q.some(b => { const n = nextQ(b); return n && hit(b.q + 0.032, n.q + 0.032); }) : k === 'cpp' ? p.some((b, i) => p[i + 1] && hit(b.p + 0.05, p[i + 1].p + 0.05)) : k === 'cpr' ? q.some(b => b.p != null && hit(b.p, qOn(b))) : k === 'cqrs' ? q.some(b => hit(qOn(b), qOn(b) + qrsW(b))) : q.some(b => Math.abs(a - b.q) < 0.04 && z - b.q > QT() * 0.78 && z - b.q < QT() + 0.12);
}
const NOCAL = {crr:'There are no two QRS complexes in a row to measure on this strip.', cpp:'No two P waves in a row can be seen on this strip, so there is no P to P gap to measure.', cpr:'No P wave on this strip leads to a QRS, so there is no PR interval to measure.', cqrs:'There is no QRS to measure on this strip.', cqt:'There is no QRS with a T wave to measure on this strip.'};
function caption() {
  if (!capEl) return; capEl.innerHTML = '';
  if (opt.cal && cal.a != null && cal.k === 'rest') { capEl.append('Drag a yellow line by its round handle. Let go near a wave and it snaps into place. The time between the lines shows on the strip.'); return; }
  if (opt.cal && cal.a != null && cal.k && at.includes('-march')) { capEl.append('The thin lines repeat the gap between the two yellow lines. Do the other R waves land on them?'); return; }
  if (opt.cal && cal.a != null && cal.goal) { const g = GOAL[cal.goal]; if (onGoal()) capEl.append(el('b', {}, 'The lines are in place. '), g[1]); else capEl.append(el('b', {}, 'Measure it: '), g[0]); return; }
  if (opt.cal && cal.a != null && cal.k) { const d = Math.abs(cal.b - cal.a), [n, say] = CALT[cal.k]; capEl.append(el('b', {}, `${n} ${d.toFixed(2)} s`), ` = ${/rr|pp/.test(cal.k) ? box(d) : (d / 0.04).toFixed(1).replace('.0', '') + ' small boxes'}${say(d)}`); return; }
  if (opt.cal && cal.a != null) { const d = Math.abs(cal.b - cal.a); capEl.append(el('b', {}, `${Math.round(d * 1000)} ms`), ` = ${(d / 0.04).toFixed(1)} small boxes, ${box(d)}. As an R to R gap: ${Math.round(60 / Math.max(d, 0.05))} a minute. The thin lines march the same gap along the strip.`); return; }
  if (frozen && !sel && at.includes('-still')) { capEl.append('The strip stands still. Tap a beat, and the heart plays it slowly.'); return; }
  if (!frozen && innerWidth < 700 && document.documentElement.classList.contains('gd')) { capEl.append(`${mystery ? 'Read the strip and watch the heart.' : 'Tap a beat, and the heart plays it slowly.'}${paceOf(cur) < 1 && $('#ekspd')?.value !== '1' ? ' All of this runs in slow motion.' : ''}`); return; }   // on a phone every line of words takes away from the strip
  if (!frozen) { const v = paceOf(cur), say = v < 1 && $('#ekspd')?.value !== '1' ? mystery ? ' This strip runs in slow motion.' : ` This heart beats fast, so it runs in slow motion here. Choose "Real time" to see its true speed.` : ''; capEl.append((mystery ? 'Read the strip and watch the heart. Tap any beat to replay it slowly.' : 'Tap any beat to freeze it and replay it slowly on the heart. Drag along the strip to move through time.') + say); return; }
  if (phase) { if (asking) { capEl.append('Look just in front of the QRS, inside the T wave and between the beats.'); return; } const f = phase === 'x' ? [ODD[cur.id][0], '', '', ODD[cur.id][1]] : phasesOf(cur.id)[phase]; capEl.append(el('b', {}, f[0] + '. '), f[3]); return; }
  if (sel) { const l = events(), i = l.indexOf(sel); capEl.append(el('b', {}, i >= 0 ? `Beat ${i + 1} of ${l.length}: ` : 'This beat: '), mystery && !hintOn ? 'watch the atria, then the ventricles.' : describe(sel)); }
  else { const p = mystery && !hintOn ? null : phasesAt(tHead)[0]; if (p) capEl.append(el('b', {}, phasesOf(cur.id)[p][0] + '. '), phasesOf(cur.id)[p][3]); else capEl.append(['vf', 'asys'].includes(eng.kind) ? 'There is no beat here to look at.' : 'Between two beats: the heart is relaxed, and the ventricles fill.'); }
}

// ------------------------------------------------------------ drawing
const buf = {dt:0.004, N:2700, k1:null, gen:-1, L:{II:new Float32Array(2700), V1:new Float32Array(2700), art:new Float32Array(2700)}};
function fill() {
  const {dt, N} = buf, k = Math.floor(eng.t / dt); if (buf.gen !== eng.gen || buf.k1 == null || k - buf.k1 > N || k < buf.k1) buf.k1 = k - N;
  const zap = eng.beats.filter(b => b.shock).map(b => b.spike), jump = (v, t) => { for (const z of zap) { const x = t - z; if (x > 0 && x < 2.5) v = (x < 0.05 ? 3.2 * Math.sin(x / 0.05 * Math.PI) : 0) + v * Math.min(1, x / 1.2) + 0.9 * Math.exp(-x / 0.3); } return v; };   // a shock: the line jumps off the paper and needs a second to come back
  for (let j = buf.k1 + 1; j <= k; j++) { const t = j * dt, i = ((j % N) + N) % N; buf.L.II[i] = jump(eng.ecg(t, 'II'), t); buf.L.V1[i] = jump(eng.ecg(t, 'V1'), t); buf.L.art[i] = eng.art(t); }
  buf.k1 = k; buf.gen = eng.gen;
}
// what a step points at on its strip: a distance between two moments, or one moment. M: {a, z, t: words}
let marksAt = [], slower = 1;
// where the words of a step stand: row 0 at the bottom, row 1 above it
function words(S) {
  const {c, w, t0, mm} = S, X = t => (t - t0) * 25 * mm, f = w < 520 ? 12.5 : 14; c.font = `700 ${f}px system-ui,sans-serif`; const rows = [-99, -99], put = [];
  for (const m of marksAt) { const a = X(m.a), z = m.z == null ? a : X(m.z), mid = (a + z) / 2, tw = c.measureText(m.t).width + 12; if (z < 0 || a > w) continue; let x = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, mid)), r = rows[0] < x - tw / 2 ? 0 : rows[1] < x - tw / 2 ? 1 : -1; if (r < 0) { x = rows[0] + tw / 2 + 2; r = 0; } rows[r] = x + tw / 2 + 4; put.push([m, a, z, x, r, tw]); }
  return {put, two:rows[1] > 0};
}
function pointOut(S, y1) {
  const {c} = S, {put, two} = words(S); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [m, a, z, x, r, tw] of put) { const ty = y1 - 11 - r * 21, by = y1 - 27 - (two ? 21 : 0);
    c.strokeStyle = '#ffe14a'; c.lineWidth = 2; c.beginPath(); if (m.z != null) { c.moveTo(a, by - 7); c.lineTo(a, by + 5); c.moveTo(a, by); c.lineTo(z, by); c.moveTo(z, by - 7); c.lineTo(z, by + 5); } else { c.moveTo(a, ty - 9); c.lineTo(a, by - 20); c.moveTo(a - 4, by - 14); c.lineTo(a, by - 21); c.lineTo(a + 4, by - 14); } c.stroke();
    c.fillStyle = 'rgba(28,24,4,.93)'; c.beginPath(); c.roundRect(x - tw / 2, ty - 10, tw, 20, 6); c.fill(); c.fillStyle = '#ffe98a'; c.fillText(m.t, x, ty + 0.5); }
}
let mag = 1;   // 2 = magnified paper, for measuring one beat (lessons)
const mmOf = w => { const long = w < 520 && (GAP.includes(cur.id) || SHOCK.includes(cur.r)); return Math.max(long ? 2.3 : 2.9, Math.min(5.2, w / (25 * (long ? 6.2 : w < 520 ? 4.6 : 7)))) * mag; };   // a phone: smaller paper where a whole pause has to fit
const win = () => Math.min(10.4, (W || 700) / (25 * mmOf(W || 700)));
const tAt = e => { const r = cv.getBoundingClientRect(); return eng.t - win() + (e.clientX - r.left) / r.width * win(); };
function paper(c, w, h, mm) { c.fillStyle = '#0e1318'; c.fillRect(0, 0, w, h); for (const [s, col] of [[1, 'rgba(255,110,110,.075)'], [5, 'rgba(255,95,95,.24)']]) { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = 0; x < w; x += mm * s) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = 0; y < h; y += mm * s) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); } }
// everything drawn over the paper, shared by the live strip and the still comparison strips. S: {ctx, w, mm, t0, t1, E, x}
function marksOn(S, y0, y1) {
  const {c, t0, t1, E} = S, X = t => (t - t0) * 25 * S.mm, font = Math.max(11, Math.min(13, S.mm * 2.7));
  c.font = `700 ${font}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; const words = [], order = E.beats.some(b => b.tcp || b.tspk) ? {q:0, t:1, p:2} : {q:0, p:1, t:2};   // under a pacer the T wave is what counts
  const af = ['af', 'vf', 'asys'].includes(E.kind), qt = (() => { const rr = 60 / Math.max(E.hr, 30); return Math.min(0.48, 0.4 * Math.sqrt(rr)); })();
  const band = (a, b, col) => { c.fillStyle = col + '1f'; c.fillRect(X(a), y0, Math.max(1, X(b) - X(a)), y1 - y0); };
  const txt = (s, t, k) => { const x = X(t); if (x > 4 && x < S.w - 4) words.push([order[k], x, c.measureText(s).width, s, k]); };
  const L = E.beats.filter(b => !b.mute && (b.q ?? b.p ?? 0) > t0 - 0.8 && (b.p ?? b.q ?? 1e9) < t1).sort((a, b) => (a.p ?? a.q) - (b.p ?? b.q));
  if (E.mods.sine || E.kind === 'tdp' || E.kind === 'pmvt' || af && E.kind !== 'af') return;
  const Q = L.filter(b => b.q != null), zap = E.beats.filter(b => b.shock).map(b => b.spike), crowd = b => zap.some(z => z > b.q && z < b.q + 0.5) || Q.some(c => c.q > b.q + 0.05 && c.q < b.q + 0.42), under = b => b.q == null && Q.some(c => c.wide && b.p > c.q - 0.1 && b.p < c.q + 0.34 && crowd(c));
  for (const b of L) { if (b.q != null) { band(qOn(b) - 0.005, qOn(b) + S.qw(b), COL.q); if (!zap.some(z => Math.abs(z - b.q) < 0.12)) txt('QRS', b.q + 0.045, 'q'); } if (b.p != null && !under(b)) { band(b.p - 0.01, b.p + 0.11, COL.p); txt('P', b.p + 0.05, 'p'); } if (b.q != null && b.p != null && qOn(b) - b.p > 0.13) band(b.p + 0.11, qOn(b) - 0.005, COL.pr); }
  if (60 / Math.max(E.hr, 30) > 0.52 && E.kind !== 'flutter') for (const b of L) if (b.q != null && !crowd(b)) { const tc = b.q + (b.wide ? qt * 0.95 : qt * 0.78); band(tc - 0.09, tc + 0.1, COL.t); txt('T', tc, 't'); }
  const taken = []; for (const [, x, w, s, k] of words.sort((a, b) => a[0] - b[0])) { if (taken.some(([u, v]) => Math.abs(u - x) < (v + w) / 2 + 4)) continue; taken.push([x, w]); c.fillStyle = COL[k]; c.fillText(s, x, y0 + 3); }
}
function ladder(S, h) {
  const {c, t0, t1, E} = S, X = t => (t - t0) * 25 * S.mm, a0 = 3, a1 = h * 0.33, v0 = h * 0.67, v1 = h - 3, K = E.kind;
  c.fillStyle = '#0a1016'; c.fillRect(0, 0, S.w, h); c.strokeStyle = '#33424f'; c.lineWidth = 1; c.beginPath(); for (const y of [a1, v0, h]) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(S.w, Math.round(y) + 0.5); } c.stroke();
  const line = (ta, ya, tb, yb, col, w) => { c.strokeStyle = col; c.lineWidth = w || 2; c.beginPath(); c.moveTo(X(ta), ya); c.lineTo(X(tb), yb); c.stroke(); };
  const star = (t, y, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(t), y, 3.2, 0, 7); c.fill(); };
  if (K === 'af' || (E.rhythm === 'sss')) { c.strokeStyle = COL.p; c.lineWidth = 1.4; c.beginPath(); let up = false; for (let t = t0; t < t1; t += 0.012) { const ph = ((t % 16) + 16) % 16; if (E.rhythm === 'sss' && ph >= 6.2) { up = false; continue; } const y = (a0 + a1) / 2 + (a1 - a0) * 0.32 * Math.sin(t * 47) * Math.sin(t * 13 + 1); up ? c.lineTo(X(t), y) : c.moveTo(X(t), y); up = true; } c.stroke(); }
  if (K === 'flutter') { const per = 60 / (EXTRA[E.rhythm]?.fr || 300), k0 = Math.floor((t0 - (E.flOff || 0)) / per); for (let k = k0; k * per + (E.flOff || 0) < t1; k++) { const t = k * per + (E.flOff || 0); line(t, a0, t + 0.05, a1, COL.p); const hit = E.beats.some(b => b.q != null && b.q - t > 0.06 && b.q - t < per + 0.06); if (!hit) { line(t + 0.05, a1, t + 0.09, (a1 + v0) / 2, COL.pr, 1.4); } else line(t + 0.05, a1, E.beats.find(b => b.q != null && b.q - t > 0.06 && b.q - t < per + 0.06).q, v0, COL.pr, 1.6); } }
  if (K === 'vf') { c.strokeStyle = COL.q; c.lineWidth = 1.4; c.beginPath(); for (let t = t0; t < t1; t += 0.012) { const y = (v0 + v1) / 2 + (v1 - v0) * 0.4 * Math.sin(t * 41) * Math.sin(t * 11); t === t0 ? c.moveTo(0, y) : c.lineTo(X(t), y); } c.stroke(); return; }
  for (const b of E.beats) { if (b.mute || (b.q ?? b.p ?? b.spike ?? 0) < t0 - 0.5 || (b.p ?? b.q ?? b.spike ?? 1e9) > t1) continue; const mid = (a1 + v0) / 2, junc = b.q != null && b.p == null && !b.wide && !['af', 'flutter'].includes(K);
    if (b.p != null) { line(b.p, a0, b.p + 0.07, a1, COL.p); star(b.p, a0 + 1, b.pv || b.ect && b.q == null ? '#ff9f43' : '#ffe07a');
      if (b.q != null) line(b.p + 0.07, a1, b.q, v0, COL.pr, 1.7); else { const deep = ['mob2', 'hgavb', 'chb'].includes(E.rhythm) ? 0.85 : 0.5, y = a1 + (v0 - a1) * deep, x = b.p + 0.07 + 0.06 * deep * 2; line(b.p + 0.07, a1, x, y, COL.pr, 1.7); if (!hidIn(E, b)) line(x - 0.03, y, x + 0.03, y, '#ff5b4d', 3); } }
    if (b.q != null) { if (b.pre) { line(b.q - 0.04, a1, b.q, v0, '#ff6fa3', 2); line(b.q, v0, b.q + 0.09, v1, COL.q); }
      else if (b.wide) { line(b.q, v1, b.q + 0.09, v0, COL.q); star(b.q, v1 - 1, b.pace ? '#fff' : '#ff9f43'); }
      else if (junc && E.rhythm === 'avrt') { const r = b.rp ?? 0.13, n = E.beats.find(d => d.q != null && d.q > b.q + 0.05);   // the big circle: down the node, back up the extra pathway (pink), which lies outside the node
        line(b.q, v0, b.q + 0.07, v1, COL.q); line(b.q + 0.04, v0, b.q + r, a1, '#ff6fa3', 2); line(b.q + r, a1, b.q + r + 0.05, a0, COL.p); if (n) line(b.q + r + 0.03, a1, n.q, v0, COL.pr, 1.7); }
      else if (junc) { star(b.q - 0.03, mid, '#ff9f43'); line(b.q - 0.03, mid, b.q, v0, COL.pr, 1.7); line(b.q, v0, b.q + 0.07, v1, COL.q); if (K !== 'chb') { const r = b.rp ?? (K === 'svt' ? 0.05 : 0.08); line(b.q - 0.03, mid, b.q + r, a1, COL.pr, 1.4); line(b.q + r, a1, b.q + r + 0.06, a0, COL.p); } }
      else { if (K === 'af' && b.p == null) line(b.q - 0.11, a1, b.q, v0, COL.pr, 1.6); line(b.q, v0, b.q + 0.07, v1, COL.q); } }
    if (b.spike != null) star(b.spike, v1 - 1, '#fff'); }
  if (h < 34) return;   // too low for three names
  c.fillStyle = '#0a1016cc'; c.fillRect(0, 0, 58, h); c.font = '600 11px system-ui,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = COL.p; c.fillText('Atria', 4, h / 6); c.fillStyle = COL.pr; c.fillText('AV node', 4, h / 2); c.fillStyle = COL.q; c.fillText('Ventricles', 4, h * 5 / 6);
}
const hidIn = (E, b) => E.beats.some(c => c.q != null && c.wide && b.p > c.q - 0.2 && b.p < c.q + 0.3);
function measures(S, y) {
  const {c, t0, t1, E} = S, X = t => (t - t0) * 25 * S.mm; if (['vf', 'asys'].includes(E.kind)) return;
  const q = E.beats.filter(b => b.q != null && !b.mute && b.q > t0 - 3 && b.q < t1).sort((a, b) => a.q - b.q); c.font = '600 11.5px system-ui,sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineWidth = 1.3;
  let said = -99;   // where the last written gap ends: on a narrow strip (a phone, a fast rhythm) every second gap is written, so that none is left without a number
  for (let i = 1; i < q.length; i++) { const a = X(q[i - 1].q + 0.03), b = X(q[i].q + 0.03), d = q[i].q - q[i - 1].q, m = (Math.max(a, 0) + b) / 2; c.strokeStyle = '#e6edf3'; c.beginPath(); c.moveTo(a, y - 4); c.lineTo(a, y + 4); c.moveTo(a, y); c.lineTo(b, y); c.moveTo(b, y - 4); c.lineTo(b, y + 4); c.stroke();
    const s = b - a > 92 ? `${d.toFixed(2)} s = ${Math.round(60 / d)}/min` : b - a > 14 ? d.toFixed(2) : '', w = s ? c.measureText(s).width + 6 : 0, fits = b - a > 34 && b - Math.max(a, 0) > w;
    if (s && (fits || m - w / 2 > Math.max(2, said + 8) && m + w / 2 < S.w - 2)) { c.fillStyle = '#0e1318'; c.fillRect(m - w / 2, y - 8, w, 16); c.fillStyle = '#fff'; c.fillText(s, m, y); said = m + w / 2; } }
  let lx = -99; for (const b of q) { if (E.kind === 'tdp' || E.kind === 'pmvt') break; const x = X(b.q), s = (b.p != null ? 'PR ' + prOf(b).toFixed(2) + '  ' : '') + 'QRS ' + S.qw(b).toFixed(2); if (x - lx < c.measureText(s).width + 14) continue; lx = x; c.fillStyle = '#cfe3ee'; if (x > 30 && x < S.w - 40) c.fillText(s, x, y + 14); }
}
function tags(S, y, busy = []) {
  const {c, t0, t1, E} = S, X = t => (t - t0) * 25 * S.mm; c.font = '700 12px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; let lx = -99;
  for (const b of E.beats) { if (b.mute) continue; const t = b.q ?? b.p ?? b.spike; if (t == null || t < t0 || t > t1) continue; const s = tagOf(b); if (!s) continue; const w = c.measureText(s).width + 10, x = Math.max(w / 2 + 2, Math.min(S.w - w / 2 - 2, X(t + 0.06))); if (x - lx < w + 4 || busy.some(p => Math.abs(p[3] - x) < (p[5] + w) / 2 + 2)) continue; lx = x; c.fillStyle = '#3a2a08e6'; c.beginPath(); c.roundRect(x - w / 2, y - 9, w, 18, 6); c.fill(); c.fillStyle = '#ffd76a'; c.fillText(s, x, y); }
}
function draw() {
  if (!on) return; requestAnimationFrame(draw);
  if (sim.st !== mineSt) { document.querySelector('.tab[data-p=cases]')?.click(); return; }   // a case was opened from a search or a link: hand the heart back
  const r = cv.getBoundingClientRect(); if (r.width < 60 || r.height < 40) return;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width), h = Math.round(r.height), mm = mmOf(w);
  if (w !== W || h !== HH || !grid) { W = w; HH = h; cv.width = w * dpr; cv.height = h * dpr; grid = document.createElement('canvas'); grid.width = w * dpr; grid.height = h * dpr; const g = grid.getContext('2d'); g.scale(dpr, dpr); paper(g, w, h, mm); }
  if (replay) { const len = (replay.ms || Math.max(phase && phase !== 'x' ? 1500 : 0, (replay.b - replay.a) / 0.22 * 1000)) * slower, k = (performance.now() - replay.at) % (len + (replay.rest ?? 500)); tHead = replay.a + Math.min(1, k / len) * (replay.b - replay.a); }
  fill(); const c = ctx, t1 = eng.t, t0 = t1 - win(), S = {c, w, mm, t0, t1, E:eng, qw:qrsW}; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(grid, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const lad = show('lad') ? Math.min(54, h * 0.24) : 0, art = opt.pulse ? Math.min(46, h * 0.2) : 0, cell = opt.cell ? Math.min(w < 520 ? 74 : 92, h * 0.36) : 0, low = h - art - cell, two = opt.v1 || (cur.v1 && h > 200), eh = low - lad, lh = two ? eh / 2 : eh, X = t => (t - t0) * 25 * mm;
  if (show('lab')) marksOn(S, lad, lad + eh);
  if (sel && frozen && !opt.cal && !(asking && phase)) { const [a, b] = phase && replay ? [replay.a, replay.b] : span(sel); c.fillStyle = 'rgba(43,196,224,.14)'; c.fillRect(X(a), 0, X(b) - X(a), h); c.strokeStyle = '#2bc4e0'; c.lineWidth = 1.5; c.strokeRect(X(a), 1, X(b) - X(a), h - 2); }
  const trace = (k, y0, sc, col, lw) => { const B = buf.L[k], {dt, N} = buf; c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath(); let col0 = null, mn, mx, kn, kx, st = true;
    const put = () => { for (const [j, v] of kn < kx ? [[kn, mn], [kx, mx]] : [[kx, mx], [kn, mn]]) { const x = X(j * dt), y = y0 - v * sc; st ? c.moveTo(x, y) : c.lineTo(x, y); st = false; } };
    for (let j = Math.ceil(t0 / dt); j <= buf.k1; j++) { const v = B[((j % N) + N) % N], q = Math.floor(X(j * dt)); if (q !== col0) { if (col0 !== null) put(); col0 = q; mn = mx = v; kn = kx = j; } else { if (v < mn) { mn = v; kn = j; } if (v > mx) { mx = v; kx = j; } } } if (col0 !== null) put(); c.stroke(); };
  const mv = Math.min(mm * 10, lh * (mag > 1 ? 0.46 : 0.36));
  c.save(); c.beginPath(); c.rect(0, lad, w, eh); c.clip(); trace('II', lad + lh * 0.62, mv, '#eaf4f7', 1.9); if (two) trace('V1', lad + lh * 1.5, mv, '#eaf4f7', 1.9); c.restore();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 13px system-ui,sans-serif'; c.fillStyle = '#9fe3f2'; c.fillText('II', 6, lad + lh * 0.62 + 18); if (two) c.fillText('V1', 6, lad + lh * 1.5 + 18);
  if (show('lab') && !LX) tags(S, lad + eh - (show('meas') ? 34 : 12), marksAt.length && !opt.cal ? words(S).put.filter(p => !p[4]) : []); if (show('meas')) measures(S, lad + eh - 23); if (marksAt.length && !opt.cal) pointOut(S, lad + eh);
  if (art) { const y = h - art; c.fillStyle = '#0b0f13'; c.fillRect(0, y, w, art); c.save(); c.beginPath(); c.rect(0, y, w, art); c.clip(); if (++artN % 12 === 1) { let a = 1e9, z = -1e9; const B = buf.L.art, {dt, N} = buf, end = replay?.rest ? Math.min(buf.k1, replay.b / dt) : buf.k1, step = replay?.rest ? replay.a : t0, turn = eng.beats.some(b => (b.shock || b.tcp || b.tspk) && (b.spike ?? b.q) > step - 3 && (b.spike ?? b.q) < end * dt);   // a shock or a pacer changes the pressure: the number is that of the last beats
      for (let j = Math.ceil(Math.max(t0, step, turn ? end * dt - 2.3 : 0) / dt); j <= end; j += 3) { const v = B[((j % N) + N) % N]; if (v < a) a = v; if (v > z) z = v; } artR = [a, z]; }
    const flat = artR[1] - artR[0] < 9, lo = Math.min(20, artR[0] - 6), hi = Math.max(lo + 60, artR[1] + 8), k = (art - 6) / (hi - lo); trace('art', h - 3 + lo * k, k, '#ff6b62', 1.6); c.restore(); c.fillStyle = '#ff8a82'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '600 11.5px system-ui,sans-serif'; const s = flat ? 'Pressure: no pulse' : `Pressure ${Math.round(artR[1])}/${Math.round(artR[0])}`; c.fillStyle = '#0b0f13cc'; c.fillRect(2, y + 1, c.measureText(s).width + 8, 15); c.fillStyle = '#ff8a82'; c.fillText(s, 6, y + 12); }
  if (cell) charge(S, clock(eng, cur), low, cell);
  if (lad) ladder(S, lad);
  if (opt.cal && cal.a != null) { const d = cal.b - cal.a; c.lineWidth = 1; c.strokeStyle = at.includes('-march') ? 'rgba(255,225,74,.75)' : 'rgba(255,225,74,.35)'; if (Math.abs(d) > 0.06 && cal.k !== 'rest') for (let k = -40; k <= 40; k++) { const t = cal.a + k * d; if (t > t0 && t < t1) { c.beginPath(); c.moveTo(X(t), lad); c.lineTo(X(t), low); c.stroke(); } }
    const cc = cal.goal && onGoal() ? '#6fe08f' : '#ffe14a'; c.strokeStyle = cc; c.lineWidth = 2; for (const t of [cal.a, cal.b]) { const x = X(t), y = low - 13; c.beginPath(); c.moveTo(x, lad); c.lineTo(x, low); c.stroke(); c.fillStyle = cc; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); c.fillStyle = '#1c1804'; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x - 2.5, y - 4.5); c.lineTo(x - 2.5, y + 4.5); c.moveTo(x + 8, y); c.lineTo(x + 2.5, y - 4.5); c.lineTo(x + 2.5, y + 4.5); c.fill(); } const y = lad + eh * 0.9; c.beginPath(); c.moveTo(X(cal.a), y); c.lineTo(X(cal.b), y); c.stroke(); if (cal.k !== 'rest') reading(c, w, X, lad); }
  else if (frozen && tHead != null) { c.strokeStyle = '#2bc4e0'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(tHead), 0); c.lineTo(X(tHead), h); c.stroke(); }
  const ph = phase ? [phase] : mystery && !hintOn ? [] : phasesAt(frozen ? tHead : t1); if (ph.join() !== lastPh) { lastPh = ph.join(); document.querySelectorAll('.ekp').forEach(b => b.classList.toggle('lit', ph.includes(b.dataset.ph))); }
  if (replay) return; if (frozen) return; const hb = eng.beats.find(b => b.q != null && !b.mute && b.q <= t1 && b.q > lastQ); if (hb) { lastQ = hb.q; if (opt.beep) beep(1); } if (lastQ > t1) lastQ = t1;
}
// what the calipers read, on the strip between the two lines: the time, the boxes, and the rate when the gap is one from beat to beat
function reading(c, w, X, top) {
  const tight = w < 520, d = Math.abs(cal.b - cal.a), big = d / 0.2, n = v => v.toFixed(1).replace('.0', ''), L = [`${d.toFixed(2)} s`, d < 0.2 ? `${n(d / 0.04)} small box${n(d / 0.04) === '1' ? '' : 'es'}` : `${n(big)} large box${n(big) === '1' ? '' : 'es'}${tight ? '' : ` (${Math.round(d / 0.04)} small)`}`, ...(d >= 0.18 && !['cpr', 'cqrs', 'cqt'].includes(cal.goal || cal.k) ? [`300 : ${n(big)} = ${perMin(d)}${tight ? '' : ' a minute'}`] : [])];
  c.font = '700 14px system-ui,sans-serif'; const m = Math.max(...L.map(s => c.measureText(s).width)) + 20, h = 19 * L.length + 10, lo = Math.min(X(cal.a), X(cal.b)), hi = Math.max(X(cal.a), X(cal.b)), x = hi + 14 + m < w ? hi + 14 : lo - 14 - m > 4 ? lo - 14 - m : Math.max(4, Math.min(w - m - 4, (lo + hi) / 2 - m / 2)), y = top + 6;   // beside the lines, so that the waves between them stay in sight
  c.fillStyle = 'rgba(28,24,4,.93)'; c.strokeStyle = '#ffe14a'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, y, m, h, 8); c.fill(); c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle';
  L.forEach((s, i) => { c.fillStyle = i ? '#fff3b0' : '#ffe14a'; c.font = `${i ? 600 : 800} ${i ? 13.5 : 15}px system-ui,sans-serif`; c.fillText(s, x + m / 2, y + 15 + 19 * i); });
}
const restCal = () => { const w = win(), t0 = eng.t - w; cal.a = t0 + w * 0.03; cal.b = t0 + w * 0.1; cal.k = 'rest'; opt.cal = true; };
// puts the calipers on a distance (crr cpp cpr cqrs cqt) of one beat: b, or the beat nearest to the middle of the strip. False when this strip has none.
function calTo(k, b) {
  const t0 = eng.t - win(), mid = eng.t - win() * 0.55, l = eng.beats.filter(c => !c.mute && (c.q ?? c.p) > t0 + 0.05 && (c.q ?? c.p) < eng.t - 0.05), near = a => a.reduce((x, y) => !x || Math.abs((y.q ?? y.p) - mid) < Math.abs((x.q ?? x.p) - mid) ? y : x, null);
  const after = (c, f) => l.filter(d => d[f] != null && d[f] > c[f] + 0.05).sort((x, y) => x[f] - y[f])[0], q = l.filter(c => c.q != null), noT = ['vf', 'asys', 'tdp', 'pmvt'].includes(eng.kind) || eng.mods.sine; let a, z;
  if (k === 'crr') { b ||= near(q.filter(c => after(c, 'q'))); const n = b && after(b, 'q'); if (!n) return false; a = b.q + 0.032; z = n.q + 0.032; }
  else if (k === 'cpp') { b ||= near(l.filter(c => c.p != null && after(c, 'p'))); const n = b && after(b, 'p'); if (!n) return false; a = b.p + 0.05; z = n.p + 0.05; }
  else if (k === 'cpr') { b ||= near(q.filter(c => c.p != null)); if (!b || b.p == null) return false; a = b.p - 0.005; z = qOn(b); }
  else { b ||= near(q); if (!b || k === 'cqt' && noT) return false; a = qOn(b); z = k === 'cqrs' ? a + qrsW(b) : b.q + (b.wide ? QT() * 0.95 : QT() * 0.78) + 0.1; }
  cal.a = a; cal.b = z; cal.k = k; opt.cal = true; sel = replay = phase = null; syncBar(); caption(); return true;
}
let lastPh = '', lastQ = -1, ac = null, artN = 0, artR = [60, 120];
function beep(go) { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (!go) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.1); } catch (e) {} }
function snapCal(k) { const pts = eng.spikes(eng.t - win(), eng.t).concat(eng.beats.flatMap(b => [b.q != null && !b.mute ? b.q + 0.032 : null, b.p != null ? b.p + 0.05 : null, ...(mag > 1 ? [b.p, ...(b.q != null && !b.mute ? [qOn(b), qOn(b) + qrsW(b)] : [])] : [])])).filter(t => t != null); for (const n of k ? [k] : ['a', 'b']) { let best = null; for (const t of pts) if (Math.abs(t - cal[n]) < (k ? 0.05 : 0.5) && t < eng.t && (best == null || Math.abs(t - cal[n]) < Math.abs(best - cal[n]))) best = t; if (best != null) cal[n] = best; }
  if (!k && Math.abs(cal.a - cal.b) < 0.05) cal.b = cal.a + 0.2; }

// a still strip of another rhythm, for side-by-side comparison
function still(x) {
  const c = el('canvas', {class:'ekstill', role:'img', 'aria-label':'Rhythm strip: ' + x.name}); const go = () => { const w = c.clientWidth, h = c.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, 2); c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); const secs = 6, mm = w / (25 * secs);
    const E = new Engine(); E.t = 20; E.setVitals(vitals(x)); E.set({rhythm:x.r, hr:x.hr, mods:x.m || {}, st:{}, prefill:true});
    const special = b => b.ect || b.pv && x.id === 'pac' || b.wide && x.id === 'pvc' || b.spike != null || b.p != null && b.q == null; const wants = E.beats.some(special);
    for (let i = 0; i < 40 && (x.id === 'sss' ? !(((E.t - secs) % 16) < 3.5 && ((E.t - secs) % 16) > 2.5) : wants && !E.beats.some(b => special(b) && (b.p ?? b.q ?? b.spike) > E.t - 4.6 && (b.p ?? b.q ?? b.spike) < E.t - 1.8)); i++) for (let k = 0; k < 20; k++) E.step(0.02);
    paper(g, w, h, mm); const t0 = E.t - secs; g.strokeStyle = '#eaf4f7'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= w * 2; i++) { const t = t0 + i / 2 / w * secs, y = h * 0.64 - E.ecg(t, x.v1 ? 'V1' : 'II') * Math.min(mm * 10, h * 0.4); i ? g.lineTo(i / 2, y) : g.moveTo(0, y); } g.stroke(); g.fillStyle = '#9fe3f2'; g.font = '700 12px system-ui,sans-serif'; g.fillText(x.v1 ? 'V1' : 'II', 5, h - 6); };
  new ResizeObserver(go).observe(c); return c;
}

// ------------------------------------------------------------ side panel
let pane, body, mode = 'learn';
const MODES = [['learn', '📖 Learn'], ['read', '🔎 Read it'], ['name', '🎯 Name it']];
function buildPane() {
  pane = $('#p-ekg'); pane.innerHTML = '';
  pane.append(el('h2', {}, 'EKG rhythms'), el('p', {class:'small'}, 'The strip under the heart and the 3D heart run from the same beats. Tap a beat to replay it slowly.'), el('div', {class:'seg ekmodes', role:'group', 'aria-label':'EKG mode'}, MODES.map(([k, t]) => el('button', {class:'btn', type:'button', 'data-em':k, on:{click:() => setMode(k)}}, t))), body = el('div', {id:'ekbody'}),
    el('details', {class:'small eksrc'}, el('summary', {}, 'Sources and limits'), el('p', {}, 'Criteria and treatment follow the 2025 AHA adult advanced life support guideline and algorithms, the 2018 ACC/AHA/HRS bradycardia and conduction guideline, the 2015 ACC/AHA/HRS supraventricular tachycardia guideline, the 2017 AHA/ACC/HRS ventricular arrhythmia guideline, the 2023 ACC/AHA/ACCP/HRS atrial fibrillation guideline, the AHA/ACCF/HRS recommendations for reading the electrocardiogram, and StatPearls (NIH Bookshelf) for junctional and escape rates.'), el('p', {}, 'The strips are generated by the simulator, so they are cleaner than real recordings. Teaching model, not for clinical decisions. Follow your local protocols.')));
  const rt = $('#p-rhy'); if (rt && !rt.querySelector('.ekgo')) rt.prepend(el('button', {class:'btn ekgo', type:'button', style:'width:100%;margin-bottom:8px;white-space:normal', on:{click:() => document.querySelector('.tab[data-p=ekg]')?.click()}}, '📈 Learn and practice reading these: open the EKG section'));
}
function setMode(m, x) { mode = m; hintOn = false; if (m !== 'learn') { LX = null; marksAt = []; cellOn(0); document.body.classList.remove('eklearn', 'ektools'); Object.assign(opt, {lab:true, lad:true, meas:false, pulse:true, v1:false}, store.get('heart.ekgopt', {}), {cal:false, beep:false}); } document.querySelectorAll('[data-em]').forEach(b => b.setAttribute('aria-pressed', b.dataset.em === m)); if (m === 'learn') learn(x || (mystery ? BY.nsr : cur)); else if (m === 'read') { rd = null; readNew(); } else quizHome(); }
const top = () => { pane.scrollTop = 0; };
const isDone = id => { const s = stats().s['ekg:' + id]; return s && !s[2]; };

function card(x, o) {
  o = o || {}; const b = el('div', {class:'ekcard'});
  b.append(el('h3', {class:'ekname'}, x.name), el('p', {class:'ekkey'}, el('b', {}, 'Look for: '), x.key));
  b.append(el('table', {class:'hd ekt'}, ['Rate', 'Rhythm', 'P waves', 'PR interval', 'QRS'].map((k, i) => el('tr', {}, el('th', {scope:'row'}, k), el('td', {}, x.c[i])))));
  b.append(el('h4', {}, 'Why the strip looks this way'), el('p', {}, x.why), el('h4', {}, 'What the heart does'), el('p', {}, x.heart));
  if (!o.plain && window.Mol3D) b.append(el('button', {class:'btn ekmol', type:'button', on:{click:() => window.Mol3D.open('ap')}}, '🧬 The action potential behind each wave, in 3D'));
  b.append(el('h4', {}, 'Causes'), el('p', {}, x.cause), el('h4', {}, 'What to do'), el('p', {}, x.rx));
  if (x.vs.length) { const out = el('div', {class:'ekcmp'}); b.append(el('h4', {}, 'Do not confuse it with'), el('p', {class:'small'}, 'Tap one to see the two strips together.'), el('div', {class:'ekvs'}, x.vs.map(([id, d, m]) => el('button', {class:'btn', type:'button', on:{click:e => { b.querySelectorAll('.ekvs .btn').forEach(q => q.setAttribute('aria-pressed', q === e.currentTarget)); compare(out, x, BY[id], d, m); }}}, BY[id].name))), out); }
  return b;
}
function compare(out, x, y, d, m) { out.innerHTML = ''; out.append(el('b', {}, x.name), still(x), el('b', {}, y.name), still(y), el('p', {}, el('b', {}, 'The difference: '), `in ${low(y.name)}, ${low(d)}`), el('p', {}, el('b', {}, 'What is behind it: '), m), el('button', {class:'btn', type:'button', on:{click:() => { setMode('learn', y); }}}, 'Run this one on the heart')); }

// ---- Learn: one step after the other. The strip and the cut heart go to each step together.
let LX = null, LI = 0;   // the rhythm that is being learned, and its step
// finds the beat that a step means and lets the strip run on until this part of it stands in the middle. Gives {a, z, b: beat}, in seconds
function seekPart(st) {
  const far = (b, c) => { const d = beatT(b) - beatT(c); return d < 0 ? -2 * d : d; }, tagged = (g, c) => { let r = null; for (const b of eng.beats) if (b.tag === g && (!r || far(b, c) < far(r, c))) r = b; return r; };   // the nearest beat with this name, rather one behind c than one before it
  const at = (m, c) => { const [g, k] = m.includes(':') ? m.split(':') : ['', m], b = g ? tagged(g, c) : c; return b && !(/^[qetn]/.test(k) && b.q == null) && !(/^[pP]/.test(k) && b.p == null) ? mark(k, b) : null; };
  const l0 = () => eng.beats.filter(b => !b.mute && beatT(b) != null).sort((x, y) => beatT(x) - beatT(y)), is = (b, i, l) => st.b === 'odd' ? oddBeat(b, i, l) : st.b === 'P' ? b.p != null && b.q == null : /^p\d$/.test(st.b) ? b.pv === +st.b[1] : st.b === 'p' ? b.p != null && b.q != null && !b.ect && !b.pv : st.b === 'q' ? b.q != null : b.tag === st.b;
  for (let n = 0; n < 3000; n++) { const l = l0(); for (let i = 0; i < l.length; i++) { const b = l[i]; if (beatT(b) < eng.t - 11 || !is(b, i, l)) continue; const z = at(st.z, b); let a = at(st.a, b); if (a == null || z == null) continue; a = Math.max(a, z - win() + 0.26); const room = Math.max(0.12, (win() - (z - a)) / 2), w = eng.t - z; if (w >= room - 0.02 && w < room + 0.06) return {a, z, b, at:m => at(m, b), tagged:g => tagged(g, b)}; } eng.step(0.02); }
  return null;
}
const cellOn = v => { opt.cell = !!v; document.body.classList.toggle('ekcell', !!v); };   // the charge of the sinus node, under the strip
/** Shows one step: x is the rhythm that is learned, st the step (ekglearn.js). */
function showStep(x, st, now) {
  const X = !st.r || st.r === x.id ? x : BY[st.r] || story(x, st.r), part = st.ph; asking = false; at = ''; mag = st.near ? 2.1 : 1; grid = null;
  opt.lab = true; opt.lad = !!st.lad; opt.meas = !!st.meas; opt.pulse = !!st.pulse; opt.v1 = !!st.v1; cellOn(st.cell); opt.cal = false; marksAt = [];
  if (!mine || cur !== X && !(cur.id === X.id && cur.r === X.r) || mystery) run(X, false, true); else { mystery = false; unfreeze(); }
  heart3(X, false, {view:st.v || ES.viewOf(X), labels:st.l || [], path:st.path ?? (!!X.f?.path || X.f?.loop === 'avrt'), now}); chipText(); phaseRow();
  if (st.live) { speed(st.live === 'real' ? 1 : st.live === 'slow' ? 0.2 : st.live === 'half' ? 0.5 : paceOf(X)); syncBar(); caption(); return; }
  if (W < 60) W = cv.getBoundingClientRect().width || 700;
  if (part) { if (part === 'x' || phasesOf(X.id)[part][1]) { if (part !== 'x') { const f = phasesOf(X.id)[part]; sel = seek(b => fitsBeat(f, b) && !b.ect, 0.35, 0.7) || seek(b => fitsBeat(f, b), 0.35, 0.7); buf.gen = -1; } toPhase(part); } else { seek(b => b.q != null, 0.4, 0.7); buf.gen = -1; freeze(); sel = replay = phase = null; } return; }
  const g = seekPart(st); buf.gen = -1; if (!g) { syncBar(); caption(); return; } freeze(); sel = g.b; phase = null; replay = {a:g.a, b:g.z, at:performance.now(), ms:(st.s || 6) * 1000, rest:1300};
  marksAt = (st.m || []).map(m => { const f = k => g.at(k.includes(':') || !m.b ? k : m.b + ':' + k), a = f(m.a), z = m.z ? f(m.z) : null; return a == null || m.z && z == null ? null : {a, z, t:m.z && !m.own ? `${m.t ? m.t + ' ' : ''}${(z - a).toFixed(2)} s` : m.t}; }).filter(Boolean).sort((a, b) => a.a - b.a); syncBar(); caption();
}
function learn(x, i = 0) {
  LX = x; LI = i; document.body.classList.add('eklearn'); const k = EKG.indexOf(x), go = d => { learn(EKG[(k + d + EKG.length) % EKG.length]); top(); };
  const main = el('div', {class:'ekmain'}), nav = el('div', {class:'eknav'}, el('button', {class:'btn', type:'button', 'aria-label':'Previous rhythm', on:{click:() => go(-1)}}, '◀'), el('span', {class:'small'}, `${k + 1} of ${EKG.length} · ${GROUPS[x.g]}`), el('button', {class:'btn', type:'button', 'aria-label':'Next rhythm', on:{click:() => go(1)}}, '▶'));
  body.replaceChildren(nav, el('h3', {class:'ekname'}, x.name), main); if (lesson) { LX = null; document.body.classList.remove('eklearn'); if (x !== cur || !mine) run(x, false); return; } EL.load().then(() => { if (LX !== x) return; const list = EL.stepsOf(x), to = j => { LI = Math.max(0, Math.min(list.length - 1, j)); main.replaceChildren(EL.panel({el, x, list, i:LI, go:j => { to(j); toStep(); }, again:() => showStep(x, list[LI]), next:() => go(1), card:() => card(x), other:id => { learn(BY[id]); top(); }})); showStep(x, list[LI]); }; to(i); });
  body.append(el('button', {class:'btn ektl', type:'button', 'aria-pressed':'false', on:{click:e => { const v = document.body.classList.toggle('ektools'); e.currentTarget.setAttribute('aria-pressed', v); fitSoon(); }}}, '📏 Calipers and strip tools'));
  const q = el('input', {type:'search', class:'chq', placeholder:'Find a rhythm: afib, wide, pause, digoxin', 'aria-label':'Find a rhythm'}), list = el('div', {class:'eklist'}); q.oninput = () => fillList(list, q.value);
  body.append(el('h3', {}, 'All rhythms'), q, list); fillList(list, '');
}
// a new step starts at the top of its text. On a phone the heart and the strip stay in sight above it
function toStep() { const b = body.querySelector('.ekprog'); if (!b) return; if (pane.scrollHeight > pane.clientHeight + 4 && getComputedStyle(pane).overflowY !== 'visible') { pane.scrollTop += b.getBoundingClientRect().top - pane.getBoundingClientRect().top - 8; return; } const s = $('.stagecol').getBoundingClientRect(), y = b.getBoundingClientRect().top - (innerWidth <= 960 ? s.height + 8 : 60); window.scrollBy({top:innerWidth <= 960 ? y : Math.min(0, y)}); }
const ALIAS = {af:'afib a-fib', afrvr:'afib a-fib rvr', flutter:'aflutter a-flutter', svt:'psvt reentry', vt:'vtach v-tach', vf:'vfib v-fib', chb:'third degree 3rd', chbn:'third degree 3rd', mob1:'wenckebach second degree type 1', mob2:'second degree type 2', avb1:'first degree 1st', pvc:'pvcs vpc extrasystole', pac:'pacs apc', asys:'flatline', tdp:'long qt', aivr:'reperfusion', wpw:'delta', hyperk:'potassium', sine:'potassium', biv:'crt'};
const plain = s => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
function fillList(box, q) {
  box.innerHTML = ''; const w = plain(q).split(' ').filter(Boolean), hay = x => plain([x.name, ALIAS[x.id], GROUPS[x.g], x.c.join(' '), x.key, x.cause].join(' '));
  const hits = EKG.filter(x => w.every(k => hay(x).includes(k))); if (!hits.length) { box.append(el('p', {class:'small'}, 'Nothing matches. Try one word, such as "irregular" or "block".')); return; }
  for (const [g, t] of Object.entries(GROUPS)) { const l = hits.filter(x => x.g === g); if (!l.length) continue;
    box.append(el('details', {class:'gbox', open:!!w.length || g === cur.g}, el('summary', {}, t, el('span', {class:'gn'}, String(l.length))), el('div', {class:'rl'}, l.map(x => el('button', {class:'btn', type:'button', 'aria-pressed':x === cur, on:{click:() => { learn(x); top(); }}}, (isDone(x.id) ? '✓ ' : '') + x.name))))); }
}

// practice bookkeeping: saved in the same place and form as the simulator's exam, so My progress counts it
const KEY = 'examx:heart';
const stats = () => { const s = store.get(KEY, {}) || {}; s.s ||= {}; s.m ||= {}; s.h ||= []; return s; };
function record(x, ok) { const s = stats(), k = 'ekg:' + x.id, v = s.s[k] || [0, 0, 0]; s.s[k] = [v[0] + 1, v[1] + (ok ? 0 : 1), ok ? 0 : 1]; s.m[k] = 'EKG: ' + GROUPS[x.g]; store.set(KEY, s); }
// pairs that one strip cannot tell apart are never offered against each other
const SAME = [['svt', 'jtach'], ['vt', 'svtab'], ['avrt', 'jtach'], ['tdp', 'pmvt'], ['vtcap', 'svtab'], ['avb21', 'hgavb']];
const same = (a, b) => SAME.some(p => p.includes(a) && p.includes(b));
function options(x) { const l = shuffle(x.vs.map(v => v[0])), more = shuffle(EKG.filter(y => y.g === x.g).map(y => y.id)), any = shuffle(EKG.filter(y => y.lv === 1).map(y => y.id)), out = [x.id]; for (const id of [...l, ...more, ...any]) { if (out.length === 4) break; if (!out.includes(id) && !out.some(o => same(o, id))) out.push(id); } return shuffle(out).map(i => BY[i]); }
let lv = store.get('heart.ekglv', 1);
const pool = l => EKG.filter(x => l === 0 || x.lv <= l);
const levels = go => el('div', {class:'ekvs'}, [[1, 'Core'], [2, 'Core + intermediate'], [0, 'Everything']].map(([k, t]) => el('button', {class:'btn', type:'button', 'aria-pressed':k === lv, on:{click:() => { lv = k; store.set('heart.ekglv', k); go(); }}}, `${t} (${pool(k).length})`)));
const hintBtn = () => el('button', {class:'btn', type:'button', on:{click:e => { hintOn = true; e.currentTarget.disabled = true; syncBar(); caption(); }}}, '💡 Name the waves');
let seen = [];
function pickNext(l, avoid) { const s = stats().s, w = l.filter(x => !avoid.includes(x)); const c = w.length ? w : l, wt = c.map(x => { const v = s['ekg:' + x.id]; return !v ? 2 : v[2] ? 4 : 1; }); let r = Math.random() * wt.reduce((a, b) => a + b, 0); for (let i = 0; i < c.length; i++) if ((r -= wt[i]) <= 0) return c[i]; return c[c.length - 1]; }
// Naming a strip: a wrong name says what that rhythm would look like, without giving the right one away, and the others stay
// open. The right name tells why, and the strip gets its marks. first(ok) runs once, at the first pick: that one counts.
const whyNot = (x, y) => { const d = x.vs.find(v => v[0] === y.id)?.[1], h = y.vs.find(v => v[0] === x.id)?.[1]; return d ? `In ${low(y.name)} you would see this: ${low(d)} That does not fit this strip.` : h ? `It is close, but on this strip you see this: ${low(h)}` : `For ${low(y.name)} you would look for this: ${y.key} That does not fit this strip.`; };
const low = s => /^(?:[A-Z]{2}|[PQRST] |Wolff|Mobitz|Wenck|Junctional ectopic)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
function naming(x, next, first) {
  const o = options(x), box = el('div', {class:'ekans'}), say = el('div'), after = el('div');
  const btns = o.map((y, i) => el('button', {class:'btn', type:'button', 'data-id':y.id}, el('b', {}, 'ABCD'[i] + '  '), y.name)); box.append(...btns);
  const r = o.indexOf(x), c = x.c.filter(Boolean).map((t, i) => STEPS[i] && ['Rate', 'Rhythm', 'P waves', 'PR interval', 'QRS'][i] + ': ' + t[0].toLowerCase() + t.slice(1)).filter(Boolean).join('. ');
  QPICK({opts:btns, texts:o.map(y => y.name), right:r, why:`This is ${low(x.name)}. ${x.key} ${c}.`, reason:i => whyNot(x, o[i]), box:say, next, lit:'go', cls:['right', 'wrong'], first:ok => { record(x, ok); if (first) first(ok); },
    each:ok => { if (!ok) return; mystery = false; hintOn = false; Object.assign(mine, {dev:x.dev || []}); setState(false); heart3(x); chipText(); phaseRow(); syncBar(); caption(); after.replaceChildren(card(x)); }});
  return el('div', {}, box, say, after);
}
// ---- Read it: five steps, then the name
let rd = null;
function readNew() { const x = pickNext(pool(lv), seen.slice(-6)); seen.push(x); hintOn = false; rd = {x, i:0}; run(x, true); readDraw(); top(); }
function readDraw() {
  const {x} = rd; body.innerHTML = '';
  body.append(el('p', {class:'small'}, 'Read every strip the same way: rate, rhythm, P waves, PR, QRS. Then name it. Every choice gets a reason, and you can choose again.'), levels(readNew));
  const box = el('div', {class:'eksteps'}), next = el('button', {class:'btn', type:'button', on:{click:readNew}}, 'Next strip ▶'); body.append(box, el('div', {class:'ekvs', style:'margin-top:10px'}, next));
  const ask = i => {
    if (i === 5) { const b = el('div', {class:'ekstep'}, el('h4', {}, '6. Name the rhythm'), naming(x, next)); box.append(b); b.scrollIntoView({block:'nearest', behavior:'smooth'}); return; }
    const s = STEPS[i], want = String(x.a[i]), keys = Object.keys(s.o), row = el('div', {class:'ekans'}), say = el('div'), b = el('div', {class:'ekstep'}, el('h4', {}, `${i + 1}. ${s.q}`), el('details', {class:'small'}, el('summary', {}, 'How to check'), el('p', {}, s.how)), row, say);
    let open = true; const btns = keys.map(k => el('button', {class:'btn', type:'button', 'data-k':k, on:{click:e => { if (!open || e.currentTarget.disabled) return; const ok = want.includes(k); e.currentTarget.classList.add(ok ? 'right' : 'wrong'); e.currentTarget.disabled = true;
      say.replaceChildren(el('p', {class:'ekfb ' + (ok ? 'ok' : 'bad')}, el('b', {}, ok ? 'Right. ' : 'Not the best answer. '), ok ? x.c[i] + '.' : misread(i, k, want) + ' Choose another answer.')); if (ok) { open = false; btns.forEach(q => { q.disabled = true; }); ask(i + 1); } else say.scrollIntoView({block:'nearest', behavior:'smooth'}); }}}, s.o[k]));
    row.append(...btns); box.append(b); if (i) b.scrollIntoView({block:'nearest', behavior:'smooth'});
  };
  ask(0);
}

// ---- Name it: a scored round
let qz = null;
function quizHome() {
  mystery = false; if (mine) { heart3(cur); chipText(); syncBar(); caption(); }
  const s = stats().s, done = EKG.filter(x => s['ekg:' + x.id]), miss = EKG.filter(x => s['ekg:' + x.id]?.[2]); body.innerHTML = '';
  body.append(el('p', {}, 'A rhythm runs on the strip and on the heart. Name it from four choices. Every choice gets a reason, and you can choose again; the first pick counts. Rhythms you miss come back more often.'), levels(quizHome));
  body.append(el('div', {class:'ekvs'}, [10, 20].map(n => el('button', {class:'btn go', type:'button', on:{click:() => quizStart(pool(lv), n)}}, `Start ${n} strips`)), miss.length ? el('button', {class:'btn', type:'button', on:{click:() => quizStart(miss, miss.length)}}, `Retry ${miss.length} missed`) : ''));
  if (done.length) { body.append(el('h3', {}, 'So far')); for (const [g, t] of Object.entries(GROUPS)) { const l = done.filter(x => x.g === g); if (!l.length) continue; const r = l.filter(x => !s['ekg:' + x.id][2]).length; body.append(el('div', {class:'ekbarrow'}, el('span', {}, t), el('span', {class:'ekm'}, el('i', {style:`width:${Math.round(100 * r / l.length)}%`})), el('span', {}, `${r}/${l.length}`))); } body.append(el('p', {class:'small'}, 'Right the last time you saw them. Saved on this device and counted in My progress.')); }
}
function quizStart(l, n) { qz = {l, n:Math.min(n, Math.max(n, 1)), i:0, ok:0, used:[], res:[]}; quizNext(); }
function quizNext() {
  if (qz.i >= qz.n) return quizEnd(); const fresh = qz.l.filter(x => !qz.used.includes(x)), x = fresh.length ? pickNext(fresh, []) : pickNext(qz.l, qz.used.slice(-1)); qz.used.push(x); qz.i++; hintOn = false; run(x, true); body.innerHTML = '';
  const n = qz.i, go = el('button', {class:'btn', type:'button', on:{click:() => { if (qz.res.length < n) qz.res.push([x, null]); quizNext(); }}}, n < qz.n ? 'Next strip ▶' : 'See the score ▶');
  const tl = el('div', {class:'eknav'}, el('span', {}, `Strip ${qz.i} of ${qz.n}`), el('span', {}, 'Right at the first try: ', el('b', {}, String(qz.ok))), el('button', {class:'btn', type:'button', on:{click:() => { mystery = false; quizHome(); }}}, 'Stop'));
  body.append(tl, el('div', {class:'ekstep'}, el('h4', {}, 'Which rhythm is this?'), naming(x, go, ok => { qz.ok += ok ? 1 : 0; qz.res.push([x, ok]); tl.querySelector('b').textContent = qz.ok; })), el('div', {class:'ekvs', style:'margin-top:10px'}, go, hintBtn())); top();
}
function quizEnd() {
  const p = Math.round(100 * qz.ok / qz.n), miss = [...new Set(qz.res.filter(r => !r[1]).map(r => r[0]))]; const st = stats(); st.h.push({d:Date.now(), n:qz.n, c:qz.ok}); store.set(KEY, st); body.innerHTML = '';
  body.append(el('h3', {}, `${qz.ok} of ${qz.n} right (${p}%)`)); if (miss.length) body.append(el('p', {}, 'Look at these again:'), el('div', {class:'rl'}, miss.map(x => el('button', {class:'btn', type:'button', on:{click:() => { setMode('learn', x); top(); }}}, x.name)))); else body.append(el('p', {}, 'Nothing missed.'));
  body.append(el('div', {class:'ekvs', style:'margin-top:12px'}, miss.length ? el('button', {class:'btn go', type:'button', on:{click:() => quizStart(miss, miss.length)}}, `Retry ${miss.length} missed`) : '', el('button', {class:'btn', type:'button', on:{click:quizHome}}, 'New round'))); top();
}

// ------------------------------------------------------------ styles and start
const css = `
#ekdock{display:none;flex-direction:column;gap:6px;flex:none}body.ekg #ekdock{display:flex}
body.ekg :is(#views,#cuts,#cutrow,#tools,#qtx,.mon,#stagebtns,#vhud,#phase,#bctrav,#bbig,#explain,#w3cap,.focuslbl,#m3hint){display:none!important}
body:not(.ek12) #ek12{display:none}#ek12{position:absolute;inset:0;z-index:45}#ek12 canvas{width:100%;height:100%;display:block}
body.ekg #labels .lbl:not(.ekglbl),body.ekg #labels svg.atl{display:none!important}.ekglbl{margin:0!important;pointer-events:none;border-color:#ff9f43!important;font-size:13px}.ekglbl.bad{border-color:#ff5b4d!important}
.ekbar,.ekph,.ekcalr{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.eksp{flex:1}body:not(.ekcalon) .ekcalr{display:none}.ekcalr{font-size:13px;color:#ffe99a}.ekcalr .ekb{border-color:#6b6120}body.ekhid :is(.ekph,.ekcalr),#ekdock .ekb:disabled{display:none}
.ekb{background:var(--chip,#17212b);border:1px solid var(--line,#2a3744);color:var(--ink,#e6edf3);border-radius:9px;padding:5px 9px;min-height:34px;font:600 13px system-ui,sans-serif;cursor:pointer}.ekb[aria-pressed=true]{border-color:#2bc4e0;background:#123b46}.ekb.main{background:#2bc4e0;color:#04222b;border-color:#2bc4e0}.ekb:disabled{opacity:.4;cursor:default}
.ekb:focus-visible,.ekp:focus-visible,#ekc:focus-visible{outline:2px solid var(--acc,#2bc4e0);outline-offset:2px}
.ekp{flex:1 1 auto;background:#10171e;border:1px solid var(--line,#2a3744);border-bottom:3px solid var(--c);color:#cfd9e1;border-radius:8px;padding:4px 7px;font:600 12.5px system-ui,sans-serif;cursor:pointer;min-height:30px}.ekp i{font-style:normal}.ekp.lit{background:var(--c);color:#0a1016}
#ekc{width:100%;height:clamp(210px,33vh,330px);display:block;border:1px solid var(--line,#2a3744);border-radius:10px;touch-action:pan-y;cursor:crosshair}
.ekcap{font-size:13.5px;line-height:1.4;color:#cfd9e1;min-height:2.8em}
.ekcard h4,.ekstep h4{margin:12px 0 3px;font-size:14.5px;color:#cfe3ee}.ekcard p{margin:3px 0}.ekname{font-size:18px!important;text-transform:none!important;letter-spacing:0!important;margin:6px 0 4px!important;color:var(--ink)!important}
.ekkey{background:#14262c;border:1px solid #1f4550;border-radius:9px;padding:8px 10px;margin:6px 0 8px!important}
.ekt th{text-align:left;color:var(--mute);font-weight:600;padding:4px 8px 4px 0;vertical-align:top;white-space:nowrap;border-bottom:1px solid var(--line)}table.hd.ekt td{text-align:left!important;font-weight:500}
.ekvs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.ekvs .btn,.ekans .btn{white-space:normal;text-align:left}.ekans{display:grid;gap:6px;margin:6px 0}.ekans .btn:disabled{opacity:.75;cursor:default}.ekans .btn.right{border-color:#38a169;background:#12331f;opacity:1}.ekans .btn.wrong{border-color:#d0505a;background:#3a1518;opacity:1}
#ektags{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}body:not(.ekg) #ektags{display:none}.ektag{position:absolute;white-space:nowrap;font-size:13.5px;font-weight:600;color:#fff;background:rgba(8,12,16,.78);border:1px solid #c9a26a;padding:3px 8px;border-radius:8px;pointer-events:none;transition:opacity .25s}.ektag.spark{border-color:#ffd24a}.ektag.bad{border-color:#ff5b4d}.ekfly :is(.ektag,.eklead){opacity:0;transition:none}.eklead{transition:opacity .25s;position:absolute;height:0;border-top:1.5px solid rgba(255,214,150,.75);transform-origin:0 0;pointer-events:none}
#ekkey{position:absolute;left:10px;bottom:8px;z-index:6;display:none;flex-wrap:wrap;gap:3px 12px;font:600 13px system-ui,sans-serif;color:#e6edf3;background:rgba(8,12,16,.72);border-radius:9px;padding:5px 10px;pointer-events:none;max-width:calc(100% - 20px)}body.ekg.ekcut #ekkey{display:flex}#ekkey .c3{display:none}body.eksa #ekkey .c3{display:inline}#ekkey i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;vertical-align:-1px}
body.eklearn:not(.ektools) :is(.ekbar,.ekph,.ekcalr,.ekcap),body.ekstepv :is(.ekph,.ekcalr,.ekcap){display:none!important}
.ekplay{margin:4px 0 10px}.ekprog{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:700;font-size:14px;color:#9fe3f2}.ekdots{display:flex;flex-wrap:wrap}.ekdots button{width:24px;height:28px;padding:0;border:0;background:none;cursor:pointer}.ekdots button::before{content:'';display:block;width:12px;height:12px;margin:auto;border-radius:50%;background:#2b3a46;border:1.5px solid #51687a;box-sizing:border-box}.ekdots .was::before{background:#2f7f91;border-color:#2f7f91}.ekdots .on::before{background:#2bc4e0;border-color:#fff;width:15px;height:15px}.ekdots button:focus-visible{outline:2px solid #2bc4e0;border-radius:6px}
.eksb{min-height:120px}.eksb h4{font-size:18px;margin:8px 0 6px;color:#fff;line-height:1.3}.eksb>p{font-size:15.5px;line-height:1.55;margin:0 0 9px}.eksb .eknote{background:#10191f;border-left:3px solid #ffe14a;border-radius:0 9px 9px 0;padding:8px 11px}.eksb .eknote.why{border-color:#2bc4e0}.eksb .eksp1{font-size:15.5px;line-height:1.55;margin:0 0 9px}.eksb ul{margin:0;padding-left:18px}.eksb li{margin:0 0 8px}.eksb .ekc{font-size:12.5px;color:#8fd6e6;border:1px solid #2c4a56;border-radius:6px;padding:0 5px;text-decoration:none;white-space:normal}.ekgo2{width:100%;margin:0 0 10px;white-space:normal}
.ekfoot{position:sticky;bottom:0;z-index:5;display:flex;gap:8px;padding:9px 0;margin-top:8px;background:linear-gradient(rgba(13,18,23,0),var(--panel,#0f151b) 22%)}.ekfoot .btn{flex:1 1 0;min-height:46px;font-weight:700;font-size:15px;white-space:normal}.ekfoot .btn.go{flex:1.5 1 0;background:#2bc4e0;color:#04222b;border-color:#2bc4e0}.ekfoot .btn:disabled{opacity:.35}.ektl{width:100%;margin:2px 0 6px}
.ekstill{width:100%;height:92px;display:block;border-radius:8px;border:1px solid var(--line);margin:3px 0 8px}.ekcmp:not(:empty){margin-top:8px}
.eknav{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0}
.ekfb{border-radius:9px;padding:8px 10px;margin:6px 0 8px!important;border:1px solid #2e6b46;background:#10301f}.ekfb.bad{border-color:#8a3a40;background:#331316}
.ekbarrow{display:grid;grid-template-columns:minmax(0,1fr) 84px 40px;gap:8px;align-items:center;font-size:14px;margin:4px 0}.ekm{height:8px;background:#22303b;border-radius:5px;overflow:hidden}.ekm i{display:block;height:100%;background:#38a169}
@media (max-width:960px){body.ekg #stage,body.ekg #stagerow #stage{height:40vh;min-height:220px}
body.ekg .stagecol{position:sticky;top:0;z-index:40;background:var(--bg,#0b1117);padding-bottom:4px}}
@media (max-width:620px){body.eklearn>div[role=status]:is([style*='position:fixed'],[style*='position: fixed']){bottom:70px!important}#ekkey{font-size:12px;left:6px;bottom:5px;gap:2px 9px;padding:3px 8px}#ekkey i{width:9px;height:9px;margin-right:4px}.ektag{font-size:12.5px;padding:2px 6px;white-space:normal;max-width:42%;line-height:1.25}.ekfoot .btn{padding:8px 6px}body.ekg #stage,body.ekg #stagerow #stage{height:27vh;height:27dvh;min-height:180px}#ekdock{gap:4px}#ekc{height:22vh;height:22dvh;min-height:150px}
.ekbar{gap:4px}.ekb{padding:4px 7px;min-height:32px;font-size:12.5px}.eksp{display:none}.ekph{display:flex;flex-wrap:nowrap;gap:4px}.ekp{flex:1 1 0;min-width:0;padding:3px 2px;font-size:13px;line-height:1.15}.ekp i{display:none}.ekcap{font-size:13px;min-height:2.8em;max-height:4.2em;overflow:auto}.ekglbl{font-size:12px}
body.ekg.eklearn:not(.ektools) #stage,body.ekg.eklearn:not(.ektools) #stagerow #stage{height:35vh;height:35dvh;min-height:220px}body.eklearn:not(.ektools) #ekc{height:17vh;height:17dvh;min-height:118px}
body.ekg.ekcell.eklearn:not(.ektools) #stage,body.ekg.ekcell.eklearn:not(.ektools) #stagerow #stage{height:30vh;height:30dvh;min-height:200px}body.ekcell.eklearn:not(.ektools) #ekc{height:24vh;height:24dvh;min-height:176px}}
`;
function start() {
  sim = window.__sim; eng = sim.eng; document.head.append(el('style', {id:'ekgcss'}, css)); buildDock(); buildPane();
  const p = $('#p-ekg'), look = () => { const v = p.classList.contains('on'); if (v && !on) { enter(); setMode(mode); } else if (!v && on) exit(); };
  new MutationObserver(look).observe(p, {attributes:true, attributeFilter:['class']});
  const q = new URLSearchParams(location.search), id = q.get('ekg'); if (id) { if (BY[id]) cur = BY[id]; if (MODES.some(m => m[0] === id)) mode = id; document.querySelector('.tab[data-p=ekg]')?.click(); } look();
}
// ------------------------------------------------------------ for the lessons (institution/live.js)
// One rhythm in one given state, as words joined by "-": "mob1-odd-lad". The first word is the rhythm, the others are:
//   heart (the heart large, the camera at the place that makes this rhythm), near (magnified paper and a taller strip, always with cpr cqrs cqt), hide (no name, no marks), bare (no wave names), lad (ladder), meas (times), pulse (arterial pressure below), v1 (lead V1 as well), half or slow (speed)
//   ask (the caption lets the student count the boxes), march (it asks whether the R waves land on the thin lines), cal (the calipers are out, at rest at the left edge: a student sets them, institution/hands.js; even: away from a pause)
//   and one thing to hold still: sa p pr q t (a moment of the beat), beat (one beat, replayed slowly), odd (the beat that makes this rhythm, replayed), still (the strip stands, the odd beat is somewhere on it),
//   crr cpp cpr cqrs cqt (the calipers on that distance; "odd" with crr: on the pause of a strip that has one, or from the beat before an early beat to the early beat)
let at = '', lesson = false;   // lesson: a lesson shows this strip (institution/live.js) and brings its own words
const GAP = ['spause', 'saexit', 'sss', 'oversense'], SHOCK = ['syncvt', 'nopulse', 'syncaf', 'slowaf'], EARLY = ['pac', 'pacnc', 'pjc', 'pvc'], LOST = ['mob1', 'mob2', 'avb21', 'hgavb', 'chb', 'chbn', 'pstand', 'pacnc'];
const gapTo = (b, i, l) => { const p = b.q != null && l.slice(0, i).filter(c => c.q != null).pop(); return p ? b.q - p.q : 0; };
const oddBeat = (b, i, l) => cur.id === 'pac' ? !!b.pv : cur.id === 'pvc' ? !!b.wide : ['vpacefail', 'undersense'].includes(cur.id) ? b.q == null && b.spike != null : GAP.includes(cur.id) ? gapTo(b, i, l) > 1.5 : ['wap', 'mat'].includes(cur.id) ? b.pv === 1 || b.pv === 2 : LOST.includes(cur.id) ? b.p != null && b.q == null : cur.id === 'preaf' ? b.sw > 0.9 : !!b.ect || !!b.esc;
// lets the engine run until the wanted beat stands in the middle of the strip, then gives that beat
function seek(test, lo, hi) {
  const find = () => { const w = win(), a = eng.t - w * hi, z = eng.t - w * lo, l = events(); return l.find((b, i) => beatT(b) > a && beatT(b) < z && test(b, i, l)); };
  let b = find(); for (let i = 0; i < 1200 && !b; i++) { eng.step(0.02); if (i % 4 === 0) b = find(); } return b || null;
}
// where a rhythm is made, for the camera
const siteOf = x => { const f = x.f || {}; return f.loop ? {flutter:'aR', avnrt:'avn', vt:'lv', avrt:'ap'}[f.loop] : f.path ? 'ap' : f.block ? {sa:'sa', avn:'avn', his:'his', lbb:'lbb', rbb:'rbb'}[f.block] : f.slow ? 'avn' : f.pace ? 'apex' : f.chaos === 'v' || ['multi', 'spin'].includes(f.src) ? 'mid' : f.src === 'wander' || f.chaos === 'a' ? 'hiRA' : f.src === 'avn' ? 'his' : f.src && f.src !== 'sa' ? f.src : f.esc === 'his' ? 'his' : f.esc ? 'lv' : f.src === 'sa' ? 'sa' : 'mid'; };
const CAL = {crr:1, cpp:1, cpr:1, cqrs:1, cqt:1}, PHASE = {sa:'sa', p:'ra', pr:'avn', q:'mid', t:'lv'};
// k: a place of the wiring (null = the whole heart); big: the heart has most of the frame, so the camera may keep more of it
const LEFTY = {ap:1, lv:1, lbb:1, la:1};
const EYE = {avn:'node', his:'node', la:'four', mid:'four', lbb:'four', lv:'left', rvot:'front', ap:'path', aR:'ring'};
let eyeOn = null;
function lookAt(k, big, now) { eyeOn = [k, big]; if (!see3) { const v = mystery ? 'four' : !k ? ES.viewOf(cur) : EYE[k] || 'right'; heart3(cur, mystery, {view:v === 'node' && !big ? 'right' : v, now}); return; } const C = window.__simC; if (!C?.flyTo) return; const s = k && H3.spot(k), v = s ? s.clone().lerp(new C.THREE.Vector3(0.5, -0.6, 0.3), big ? 0.6 : 0.45) : new C.THREE.Vector3(0.5, -0.6, 0.3); setTimeout(() => on && C.flyTo(v, LEFTY[k] && big ? new C.THREE.Vector3(0.5, 0.12, 0.86) : k === 'rvot' && big ? new C.THREE.Vector3(-0.1, 0.3, 0.95) : new C.THREE.Vector3(0.12, 0.14, 1), C.defaultDist() * (big ? 0.58 : s ? 0.52 : 0.66), now), 70); }
function view(ref) { const was = on; lesson = true; set(ref); if (!was) for (const d of [60, 420]) setTimeout(() => { if (!on || at !== ref) return; if (!see3) ES.aim(true); else if (eyeOn) lookAt(eyeOn[0], eyeOn[1], true); }, d); }   // on the way in: no flight, and once more when the picture has its new size
function set(ref) {
  const [id, ...w] = ref.split('-'), x = BY[id], has = k => w.includes(k); if (!x) throw Error('no rhythm ' + id); twelve(null);
  if (!on) { cur = x; mode = 'learn'; document.querySelector('.tab[data-p=ekg]')?.click(); if (!on) enter(); if (!on) return; }
  if (ref === at) return; const nth = /^step(\d+)$/.exec(w[0] || ''); document.body.classList.toggle('ekstepv', !!nth);
  if (nth) { document.body.classList.add('ekheart'); document.body.classList.remove('ekask', 'ekbig'); cal.goal = ''; EL.load().then(() => { if (!on || !lesson) return; showStep(x, EL.stepsOf(x)[nth[1] - 1], true); at = ref; }); at = ref; return; }
  marksAt = []; const hide = has('hide'), hold = w.find(k => CAL[k]) || w.find(k => PHASE[k] || ['beat', 'odd', 'cal', 'still'].includes(k)), wide = CAL[hold] && has('odd') && (GAP.includes(id) || EARLY.includes(id));   // wide: "odd-crr" on a strip with a pause, the calipers on the pause itself; with an early beat: from the beat before it
  Object.assign(opt, {lab:!has('bare') && !hide, lad:has('lad'), meas:has('meas'), pulse:has('pulse'), v1:has('v1'), cal:false, beep:false}); cellOn(has('cell'));
  asking = has('ask') || has('bare'); cal.goal = ''; document.body.classList.toggle('ekask', asking); const big = has('heart'); document.body.classList.toggle('ekheart', big);
  const m2 = has('near') || ['cpr', 'cqrs', 'cqt'].includes(hold) ? 2.1 : 1; if (m2 !== mag) { mag = m2; grid = null; } document.body.classList.toggle('ekbig', mag > 1);
  if (x !== cur || mystery !== hide || !mine || frozen && !hold) run(x, hide); else { unfreeze(); sel = replay = phase = null; opt.cal = false; }
  speed(has('slow') ? 0.2 : has('half') ? 0.5 : has('real') ? 1 : paceOf(x)); at = ref; syncBar(); if (!hold) { lookAt(big ? siteOf(x) : null, big); caption(); return; }
  if (W < 60) W = cv.getBoundingClientRect().width || 700;
  if (has('still')) { seek(oddBeat, 0.25, 0.75) || seek(b => b.q != null, 0.4, 0.7); buf.gen = -1; freeze(); sel = replay = phase = null; lookAt(null); syncBar(); caption(); return; }
  if (has('cal')) { const gap = GAP.includes(id), b = has('even') ? seek((b, i, l) => { const g = gapTo(b, i, l); return g > 0 && g < 1.3; }, 0.3, 0.7) : has('odd') ? seek(oddBeat, gap ? 0.07 : 0.55, gap ? 0.3 : 0.75) : seek(b => b.q != null && b.p != null, 0.4, 0.7); if (!b) seek(b => b.q != null, 0.4, 0.7); buf.gen = -1; freeze(); restCal(); sel = replay = phase = null; lookAt(null); syncBar(); caption(); return; }
  const dn = b => b.q != null, far = id === 'pacnc' ? 1.15 / win() : 0.1, z = wide && seek(oddBeat, far, far + 0.32), b = z ? events().filter(c => c.q != null && c.q < (z.q ?? z.p) - 0.01).pop() : PHASE[hold] ? seek(b => dn(b) && (b.p != null || hold === 'q' || hold === 't'), 0.35, 0.7) || seek(dn, 0.35, 0.7) : hold === 'odd' ? seek(oddBeat, 0.3, 0.62) || seek(dn, 0.35, 0.7)
    : hold === 'cpr' ? seek(b => dn(b) && b.p != null, 0.35, 0.7) : hold === 'cpp' ? seek(b => b.p != null, 0.45, 0.8) : seek(b => dn(b) && !b.mute, 0.4, 0.75);
  buf.gen = -1; freeze(); if (!b) { caption(); return; } if (big && !PHASE[hold]) lookAt(siteOf(x), 1); else lookAt(hold === 'sa' && x.f?.src !== 'sa' ? siteOf(x) : PHASE[hold] || (hold === 'odd' && x.f?.src && x.f.src !== 'sa' ? {ra:'ra', avn:'avn', rvot:'rvot', lv:'lv'}[x.f.src] : hold === 'odd' && x.f?.block ? 'avn' : null), big);
  if (hold === 'beat' || hold === 'odd') { sel = b; startReplay(); return; }
  if (PHASE[hold]) { sel = b; toPhase(hold); return; }
  if (!calTo(hold, b)) restCal(); else if (asking && !has('march')) { const d = hold === 'cqrs' ? 0.07 : 0.11; cal.goal = hold; cal.a -= d; cal.b += d; cal.k = ''; }   // a question about this distance: the student puts the lines on it
  syncBar(); caption();
}
const leave = () => { lesson = false; twelve(null); at = ''; mag = 1; grid = null; document.body.classList.remove('ekbig', 'ekheart', 'ekstepv'); if (on) { speed(1); document.querySelector('.tab[data-p=cases]')?.click(); } };
window.__ekg = {view, leave, get at() { return at; }, twelve:ref => { if (on && ref) leave(); twelve(ref, document.querySelector('.stagecol')); }, get twelveAt() { return twelveAt(); }, get on() { return on; }, get opt() { return opt; }, get key() { return cur.key; }, get moved() { return !!opt.cal && cal.k === ''; }, get cal() { return opt.cal && cal.a != null ? [Math.min(cal.a, cal.b), Math.max(cal.a, cal.b)] : null; }, get beats() { return eng.beats; }, get spikes() { return eng.spikes(eng.t - win(), eng.t).sort((a, b) => a - b); }, get span() { return [eng.t - win(), eng.t]; }, get pressure() { let a = 1e9, z = -1e9; for (let t = eng.t - Math.max(win(), 4); t < eng.t; t += 0.02) { const v = eng.art(t); a = Math.min(a, v); z = Math.max(z, v); } return [Math.round(z), Math.round(a)]; }, get sel() { return sel; }, get seg() { return replay ? [replay.a, replay.b] : null; }, get phase() { return phase; }, get odd() { const l = events(), i = l.indexOf(sel); return i >= 0 && oddBeat(sel, i, l); }, width:b => qrsW(b),
  get mystery() { return on && mystery; }, get title() { return mystery ? 'Which rhythm is this?' : cur.name; }, get time() { return on && frozen ? tHead : null; }, frame:t => { if (on) ES.isOn() ? ES.frame(eng, t, qrsW, QT()) : H3.frame(eng, t); },
  open:id => { const x = BY[id] || cur; if (!on) { cur = x; mode = 'learn'; document.querySelector('.tab[data-p=ekg]')?.click(); } else setMode('learn', x); }, list:() => EKG.map(x => [x.id, x.name]), get cur() { return cur.id; }, setMode, freeze, pickBeat, events};
const w8 = setInterval(() => { if (window.__sim && window.__ready && $('#p-ekg')) { clearInterval(w8); start(); } }, 120);
