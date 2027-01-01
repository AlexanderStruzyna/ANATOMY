// Glue: loads the 3D chest, runs the physiology and visuals every frame, and builds every panel.
import {names} from '../names.js?v=2';
import * as C from './core.js?v=931';
window.__simC = C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import * as Ph from './phys.js?v=931';
import {Sx, pbw, volK, MODES, KNOBS, DEVICES, onVent} from './phys.js?v=931';
import {VS, setVS, snapVS, measureLandmarks, buildDevices, updateVisuals, lobePoint, LOBES, LOBE_IDS, POSNAME, current, LM, cavityML, devTip} from './path.js?v=931';
import {monitorStep, drawMonitor, drawVent, VSCR} from './monitor.js?v=1032';
import {TX, applyTx, fxStep, clearFx, after, ramp} from './tx.js?v=1042';
import {CASES, GROUPS, VENT_ACTIONS} from './cases.js?v=1042';
// words the shared case search (casefind.js) also matches: summary, story, findings, diagnosis
const _cfT = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(_cfT).join(' ') : v && typeof v === 'object' ? Object.values(v).map(_cfT).join(' ') : '';
window.CASEFIND_TEXT = id => { const c = CASES.find(s => s.id === id); return c ? _cfT([c.sum, c.exam, c.dx]) : ''; };
import {MEDS} from './meds.js?v=931';
import {IMG} from './images.js?v=931';
import {initTreat, treatTick, treatState, giveHint, treatCase, treatSay, verdict} from './treat.js?v=1042';
import {initVentConsole, openVentConsole} from './ventui.js?v=1032';
import {initMeds, openMeds, medsTick, startCaseMeds} from './drips.js?v=931';
import {initBehave, openBehave, behTick, behReset} from './behave.js?v=1036';
import {initVentPlan, openIntubate, openGuide, patientBox, patientFromCase, suggestReasons} from './ventplan.js?v=1036';
import {lookFor} from './focus.js?v=931';
import {initDevBest} from './devbest.js?v=931';
import {computeVQ, heartLung, setVQ, VQ} from './vq.js?v=931';
import {initAlveoli, openAlveoli} from './alv.js?v=931';
import {setFlow, flowTick, flowState} from './flow.js?v=931';
const {THREE, U, S} = C;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); } if (html) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'}[c]));
const q = new URLSearchParams(location.search);
const stage = $('#stage');
const errBox = m => { const e = $('#err'); e.style.display = 'block'; e.textContent = m; };
C.on('error', errBox);
window.addEventListener('error', e => errBox('Error: ' + e.message));

let CASE = null, speed = 1, paused = false, showLabels = true;
export const APP = {get case() { return CASE; }, loadCase, note, applyAction, refreshCase:() => renderCase(), casePicker};
// used by the 🎬 Step by step walkthrough (walklung.js): apply a treatment without the chooser, move the camera, V/Q colours
Object.assign(APP, {setFlow, flowState, TX, VENT:VENT_ACTIONS, act:k => { stepAct = true; try { return applyAction(k, k === 'intubate' || k === 'reintubate' ? {reason:suggestReasons()[0]} : {}); } finally { stepAct = false; } }, focus:c => applyFocus(c), view:k => { clearLens(); look(''); chip(''); setView(k); }, vq:on => setVQon(!!on)});
window.__sim = {Sx, VS, APP, C, Ph, VSCR, snapVS, lookFor, openVent:() => openVentConsole(), flowRun:secs => { for (let t = 0; t < secs; t += 0.04) { simulate(0.04); updateVisuals(0.04, Ph.lungVolumes()); computeVQ(); flowTick(0.04); } }, showABG:(...a) => showABG(...a), run:secs => { for (let t = 0; t < secs; t += 0.1) simulate(0.1); updateLive(); updateVentNums(); },
  shot:(view, q = 0.85) => { if (view) C.setView(view, true); for (let i = 0; i < 30; i++) { updateVisuals(0.1, Ph.lungVolumes()); computeVQ(); } C.tick(1); updateLabels(); C.tick(0.001); return C.get().renderer.domElement.toDataURL('image/jpeg', q); }};

try {
  await C.init(stage, p => $('#lbar').style.width = Math.round(p * 100) + '%');
} catch (e) { $('#load').innerHTML = '<div>Could not load the 3D chest: ' + esc(e.message) + '</div>'; throw e; }
measureLandmarks(); buildDevices(); initDevBest();
$('#load').remove();

// ---------------------------------------------------------------- popups: drag by the header, resize from the corner, text follows size
// drag a box by a handle and resize it from a corner; inside the 3D view positions are relative to it
function resizable(el, rz, {minW = 200, minH = 90, onSize} = {}) {
  let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(), o = el.offsetParent && getComputedStyle(el).position === 'absolute' ? el.offsetParent.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight};
    r0 = {x:e.clientX, y:e.clientY, w:r.width, h:r.height, l:r.left - o.left, t:r.top - o.top, W:o.width, H:o.height}; rz.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; el.style.left = r0.l + 'px'; el.style.top = r0.t + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
    el.style.width = Math.max(minW, Math.min(r0.W - r0.l - 2, r0.w + e.clientX - r0.x)) + 'px'; el.style.height = Math.max(minH, Math.min(r0.H - r0.t - 2, r0.h + e.clientY - r0.y)) + 'px'; el.style.maxHeight = 'none'; el.style.maxWidth = 'none'; onSize?.(); });
  rz.addEventListener('pointerup', () => r0 = null);
}
function draggable(el, head) {
  let d = null;
  head.addEventListener('pointerdown', e => { if (e.target.closest('button,input,select,a') || e.target.classList.contains('rsz')) return; const r = el.getBoundingClientRect(); d = {x:e.clientX - r.left, y:e.clientY - r.top}; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', e => { if (!d) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d.x)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d.y)) + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; });
  head.addEventListener('pointerup', () => d = null);
}
function makePop(el) {
  const head = el.querySelector('.eh'), rz = el.querySelector('.rsz');
  el.querySelector('.ex').onclick = () => el.classList.remove('on');
  el.querySelector('.emin').onclick = () => el.classList.toggle('min');
  let d = null;
  head.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = el.getBoundingClientRect(); d = {x:e.clientX - r.left, y:e.clientY - r.top}; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', e => { if (!d) return; el.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d.x)) + 'px'; el.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d.y)) + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; });
  head.addEventListener('pointerup', () => d = null);
  head.addEventListener('dblclick', () => { el.removeAttribute('style'); fit(); });
  let r0 = null;
  rz.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(); r0 = {x:e.clientX, y:e.clientY, w:r.width, h:r.height, l:r.left, t:r.top}; rz.setPointerCapture(e.pointerId); e.preventDefault(); });
  rz.addEventListener('pointermove', e => { if (!r0) return; el.style.left = r0.l + 'px'; el.style.top = r0.t + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
    el.style.width = Math.max(220, Math.min(innerWidth - r0.l - 4, r0.w + e.clientX - r0.x)) + 'px'; el.style.height = Math.max(140, Math.min(innerHeight - r0.t - 4, r0.h + e.clientY - r0.y)) + 'px'; el.style.maxHeight = 'none'; fit(); });
  rz.addEventListener('pointerup', () => r0 = null);
  function fit() { const w = el.getBoundingClientRect().width; el.style.fontSize = Math.max(12.5, Math.min(21, 14 * w / 380)) + 'px'; }
  new ResizeObserver(fit).observe(el);
  return {open(title, html) { if (title !== undefined) el.querySelector('.et').innerHTML = title; if (html !== undefined) el.querySelector('.eb').innerHTML = html; el.classList.add('on'); el.classList.remove('min'); fit(); }, body:el.querySelector('.eb'), el};
}
const popX = makePop($('#popX'));
const popI = makePop($('#popI')), popG = makePop($('#popG')), popM = makePop($('#popM')), popB = makePop($('#popB'));
const popT = makePop($('#popT')), popA = makePop($('#popA')), popV = makePop($('#popV')), popH = makePop($('#popH')), popAl = makePop($('#popAl'));
initAlveoli(popAl);
const ventChanged = what => { window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'knob-' + what}})); document.body.classList.toggle('novent', !onVent() && Sx.dev !== 'niv'); renderVent(); C.resize(); };
initVentPlan(popI, popG, {applyAction:k => applyAction(k), showABG:() => showABG(), changed:ventChanged, hints:() => { const t = treatState(); return !t || t.lvl === 'easy'; }});
initMeds(popM, {note:(m, k) => note(m, k)});
initBehave(popB, {openVent:() => openVentConsole(), openMeds:() => openMeds(), applyAction:k => applyAction(k), measure:() => Ph.measure(), changed:what => { window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'knob-' + what}})); renderVent(); }});
initVentConsole(popV, {openBehave:() => openBehave(), openMeds:() => openMeds(), applyAction:k => applyAction(k), showABG:() => showABG(), openGuide:() => openGuide(), changed:what => { window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'knob-' + what}})); document.body.classList.toggle('novent', !onVent() && Sx.dev !== 'niv'); renderVent(); C.resize(); }});
export {popT, popA};
function note(html, kind) {
  const xr = popX.el.classList.contains('on') && !popX.el.classList.contains('min') && popX.body.querySelector('.txres');
  if (xr) { xr.className = 'txres note ' + (kind === 'bad' ? 'bad' : kind === 'mid' ? '' : 'ok'); xr.innerHTML = (kind === 'bad' ? '⚠️ ' : kind === 'mid' ? '💡 ' : '✅ ') + html; return; }
  const title = kind === 'bad' ? '⚠️ Careful' : kind === 'mid' ? '💡 Think about it' : '✅ What happened';
  if (!stepAct && treatSay(html, kind, noteK)) { popT.el.classList.remove('on'); return; }   // treating a patient: the answer stays in the menu
  if (window.CaseWalk?.say?.(title + ':', html, stepAct)) { popT.el.classList.remove('on'); return; }   // Step by step is open: it says so itself
  popT.open(title, '<p>' + html + '</p>'); }
let noteK = '', stepAct = false;   // a step of Step by step gives the treatment, not the user

// ---------------------------------------------------------------- toolbars
const VIEWB = [['front', 'Front'], ['back', 'Back'], ['right', 'Right side'], ['left', 'Left side'], ['top', 'From above'], ['airway', 'Airway tree'], ['hilum', 'Lung roots (hila)']];
for (const [k, n] of VIEWB) $('#views').append(h('button', {class:'btn', onclick:() => setView(k)}, n));
function setView(k) {
  if (k === 'airway') { S.iso = new Set(S.meshes.filter(m => ['trach', 'air', 'pa', 'pv', 'heart', 'aorta', 'cava'].includes(m.userData.cat)).map(m => m.userData.id)); C.applyVis(); C.setView('front'); chip('Airway tree: trachea, bronchi, pulmonary arteries (blue in teaching colors) and veins. Tap "Front" to bring the lungs back.'); return; }
  if (S.iso) { S.iso = null; C.applyVis(); }
  if (k === 'hilum') { S.hidden = new Set(['FMA7333', 'FMA7383', 'FMA7337']); C.applyVis(); C.setView('right'); chip('Right lung hidden: the lung root (hilum) shows the right main bronchus with the pulmonary artery and veins entering the left lung.'); return; }
  if (S.hidden.size) { S.hidden.clear(); C.applyVis(); }
  C.setView(k);
}
const CUTS = [['off', 'Off'], ['cor', 'Coronal'], ['ax', 'Axial (CT)'], ['sagR', 'Sagittal right'], ['sagL', 'Sagittal left']];
for (const [k, n] of CUTS) $('#cuts').append(h('button', {class:'btn', 'data-k':k, 'aria-pressed':k === 'off', onclick:() => setCut(k)}, n));
const ctBtn = h('button', {class:'btn', 'aria-pressed':'false', onclick:() => { C.setCT(!S.ct); ctBtn.setAttribute('aria-pressed', S.ct); chip(S.ct ? 'CT picture: a flat slice like the scanner shows. Air black, fat dark gray, muscle, blood and fluid gray, bone white. Solid (consolidated) lung turns gray with black air-filled bronchi.' : ''); }}, 'CT colors');
$('#cuts').append(ctBtn);
let cutProne = false;
function setCut(k, d, far) {   // far: how far away, for a narrow picture in a lesson. There the slice is there at once: on the way to it a flat slice would look squashed
  $$('#cuts [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('#cutrow').classList.toggle('on', k !== 'off');
  const cam = C.get().camera;
  cam.up.set(0, 1, 0);
  if (k === 'off') { C.setCut(false); return; }
  const n = {cor:[0, 0, -1], ax:[0, 1, 0], sagR:[1, 0, 0], sagL:[-1, 0, 0]}[k];
  const dd = d ?? {cor:-0.5, ax:2, sagR:5.5, sagL:5.5}[k];
  C.setCut(true, new THREE.Vector3(...n), dd, k); $('#cutd').value = -dd * (k === 'ax' ? -1 : 1);
  $('#cutname').textContent = {cor:'Front ↔ back', ax:'Up ↔ down', sagR:'Middle ↔ side', sagL:'Middle ↔ side'}[k];
  cutProne = VS.posture === 'prone'; const face = cutProne ? -1 : 1;   // face down: the slice is turned over with the patient, as on a scan
  if (k === 'ax') { cam.up.set(0, 0, face); C.flyTo(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1, 0.001 * face), C.defaultDist() * (far || 0.85), !!far); chip(face > 0 ? 'Axial slice seen from the feet, like a CT: patient’s right on your left, front at the top.' : 'Axial slice seen from the feet. The patient lies face down: the front is at the bottom, the back at the top.'); }
  else if (k === 'cor') C.setView('front'); else C.flyTo(new THREE.Vector3(0, 0, 0), new THREE.Vector3(k === 'sagR' ? -1 : 1, 0.05, 0.02), C.defaultDist());
  if (!S.ct && k === 'ax') ctBtn.click();
}
$('#cutd').oninput = e => { const k = S.cut.name, v = +e.target.value; C.moveCut(k === 'ax' ? v : -v); };
try { window.__hlOff = localStorage.getItem('hl:off') === '1'; } catch (e) {}
// Highlights switch: off = no glow on tapped parts and no flashing lobes (remembered on this device)
const setHL = on => { window.__hlOff = !on; try { localStorage.setItem('hl:off', on ? '0' : '1'); } catch (e) {} if (!on) { window.__selglow?.clear(); U.uHi.value.fill?.(0); } const b = document.getElementById('t-hl'); if (b) b.textContent = on ? '✨ Highlights: on' : '◌ Highlights: off'; return on; };
const tools = [
  ['hl', window.__hlOff ? '◌ Highlights: off' : '✨ Highlights: on', () => setHL(!!window.__hlOff), !window.__hlOff],
  ['lab', 'Labels', () => { showLabels = !showLabels; return showLabels; }, true],
  ['see', 'See-through lungs', () => { S.see = !S.see; C.applyVis(); return S.see; }],
  ['flowair', '💨 Air flow', () => { setFlow('air').then(on => { if (on) chip('Air flow: pale blue dots go in with each breath and amber dots come out. A lobe that is plugged, collapsed or solid gets almost none.'); }); return !flowState().air; }],
  ['flowblood', '🩸 Blood flow', () => { setFlow('blood').then(on => { if (on) chip('Blood flow: blue blood leaves the heart through the pulmonary arteries and comes back red through the veins. Past a clot there is no flow. Blood that passed airless lung comes back dark.'); }); return !flowState().blood; }],
  ['teach', 'Teaching colors', () => { S.teach = !S.teach; C.applyVis(); if (S.teach) chip('Lobes colored: RUL orange, RML green, RLL blue, LUL yellow, LLL purple. Arteries blue, veins red.'); return S.teach; }],
  ['ribs', 'Ribs and spine', () => { S.layer.ribs = !S.layer.ribs; C.applyVis(); return S.layer.ribs; }],
  ['mus', 'Breathing muscles', () => { S.layer.acc = !S.layer.acc; S.layer.icm = S.layer.acc; C.applyVis(); if (S.layer.acc) chip('Accessory muscles (neck: sternocleidomastoid, scalenes; chest: pectoralis minor, serratus) glow red when they are working hard. Abdominal muscles glow on forced expiration.'); return S.layer.acc; }],
  ['pause', 'Pause', () => { paused = !paused; return paused; }],
  ['speed', 'Time ×1', null],
  ['reset', '↺ Restart case', () => { loadCase(CASE.id); return false; }],
];
for (const [k, n, fn, on] of tools) {
  const b = h('button', {class:'btn', 'aria-pressed':on ? 'true' : 'false', id:'t-' + k}, n);
  if (k === 'speed') b.onclick = () => { speed = speed === 1 ? 3 : speed === 3 ? 6 : 1; b.textContent = 'Time ×' + speed; chip(speed > 1 ? 'Physiology runs ' + speed + '× faster (gas exchange and treatments). Breathing on screen stays real-time.' : ''); };
  else b.onclick = () => { const r = fn(); b.setAttribute('aria-pressed', r ? 'true' : 'false'); };
  $('#tools').append(b);
}
// ---------------------------------------------------------------- lenses: show the problem, whole lung, V/Q, alveoli, heart–lung, ventilator
const DEF = {ribs:!!S.layer.ribs, mus:!!S.layer.acc};
function setTool(k, on) { const b = $('#t-' + k); if (b && (b.getAttribute('aria-pressed') === 'true') !== !!on) b.click(); }
function look(t) { $('#look').classList.toggle('on', !!t); $('#look .lt').innerHTML = t ? '<b>What to look at:</b> ' + esc(t) : ''; }
function setVQon(on) { setVQ(on); $('#l-vq').setAttribute('aria-pressed', on); $('#vqkey').classList.toggle('on', on); }
let autoFlow = null;
function clearLens() {
  if (autoFlow) { setFlow(autoFlow, false); autoFlow = null; }
  setCut('off'); if (S.iso || S.hidden.size) { S.iso = null; S.hidden.clear(); C.applyVis(); }
  setTool('see', false); setTool('ribs', DEF.ribs); setTool('mus', DEF.mus); setVQon(false);
  for (let i = 0; i < 5; i++) U.uHi.value[i] = 0;
}
function wholeLung() { clearLens(); C.setView('front'); look(''); chip('Whole lung: every structure back, no slice, front view.'); }
function applyFocus(c) {
  clearLens();
  const f0 = lookFor(c.id), f = c.cbfocus ? {...(f0 || {}), ...c.cbfocus} : f0;   // cbfocus: set by the case builder for a built case
  if (!f) { setView(c.view || 'front'); look(''); return; }
  if (f.see) setTool('see', true);
  if (f.flow) { autoFlow = f.flow; setFlow(f.flow, true); }
  if (f.mus) setTool('mus', true);
  if (f.ribs) setTool('ribs', true);
  if (f.vq) setVQon(true);
  if (f.airway) setView('airway'); else if (f.cut) setCut(f.cut, f.d, f.far); else setView(f.view || c.view || 'front');
  if (f.hi) for (const i of f.hi) flashLobe(i, 5);
  look(f.look);
}
const LENS = [
  ['show', '🔍 Show the problem', () => { applyFocus(CASE); if (!lookFor(CASE.id)) chip('This case is normal anatomy: use the views and slices to explore.'); }],
  ['whole', '🫁 Whole lung', wholeLung],
  ['vq', 'V/Q map', () => { const on = !VQ.on; setVQon(on); if (on) chip('V/Q map: green = matched air and blood, red = blood but little air (shunt), blue = air but no blood (dead space).'); }],
  ['alv', '🔬 Alveoli', () => openAlveoli()],
  ['hl', '❤️ Heart–lung', () => openHL()],
  ['tx', '💊 Treat', () => openTxPop()],
  ['vc', '🎛 Ventilator', () => openVentConsole()],
  ['md', '💉 Drips', () => openMeds()],
  ['pt', '🧍 Patient behavior', () => openBehave()],
  ['float', '⧉ Float menu', () => floatMenu()],
];
for (const [k, n, fn] of LENS) $('#lens').append(h('button', {class:'btn', id:'l-' + k, onclick:fn}, n));
$('#look .x').onclick = () => look('');

// floating Treatments box: treat while watching the lungs
function openTxPop() {
  const c = CASE, st = treatState(), keys = (c.key || []).filter(k => TX[k] || VENT_ACTIONS[k]);
  const showKeys = !st || st.lvl === 'easy';
  popX.open('💊 Treat: ' + esc(c.t), '<div class="txst"></div><div class="txnums"></div><div class="txres note"></div>');
  const b = popX.body;
  b.querySelector('.txst').before(h('button', {class:'btn sm', style:'margin:4px 0', onclick:() => {
    const t = giveHint() || (keys.length ? 'Key steps for this case: ' + keys.map(k => (TX[k] || VENT_ACTIONS[k]).n).join(', ') + '.' : 'Explore: this case has no set treatment steps.');
    note(esc(t), 'mid'); }}, '💡 Hint'));
  if (keys.length && showKeys) { b.append(h('div', {class:'small', style:'margin-top:6px'}, st ? 'Key steps (Easy level)' : 'Key steps for this case')); const box = h('div', {class:'tx'}); keys.forEach(k => box.append(txBtn(k))); b.append(box); }
  const groups = {}; for (const [k, t] of Object.entries({...TX, ...VENT_ACTIONS})) (groups[t.grp] ||= []).push(k);
  for (const [g, ks] of Object.entries(groups)) { const d = h('details', {class:'grp'}, `<summary>${esc(g)} <span class="small">(${ks.length})</span></summary>`); const bx = h('div', {class:'tx'}); ks.forEach(k => bx.append(txBtn(k))); d.append(bx); b.append(d); }
  b.append(h('p', {class:'small'}, 'Each choice changes the 3D lungs, the monitor and the blood gas. Drag this box by its title and resize it from the corner so you can watch the lungs while you treat.'));
  txTick();
}
function txTick() {
  if (!popX.el.classList.contains('on') || popX.el.classList.contains('min')) return;
  const st = treatState(), s = popX.body.querySelector('.txst'), nm = popX.body.querySelector('.txnums'); if (!s) return;
  if (st) { const col = st.s >= 70 ? '#3fbf7f' : st.s >= 40 ? '#e0a53a' : '#e05a4a';
    s.innerHTML = `<div class="small" style="display:flex;justify-content:space-between;gap:8px"><span>${st.lvl.toUpperCase()} · stability <b>${Math.round(st.s)}</b></span><span>steps ${st.done}/${st.n}</span><span>⏱ ${st.t}${st.lim ? ' / ' + st.lim : ''}</span></div><div class="chbar"><i style="width:${st.s}%;background:${col}"></i></div>`
      + (st.ev ? `<div class="tid" style="border-color:#e05a4a"><b>🚨</b> ${esc(st.ev)}</div>` : '') + (st.hint ? `<div class="tid"><b>Next:</b> ${esc(st.hint)}</div>` : '') + (st.stable ? `<div class="small">Holding stable ${st.stable}/15 s</div>` : '');
    popX.body.querySelectorAll('[data-tx]').forEach(x => { if (st.doneKeys.includes(x.dataset.tx)) x.classList.add('done'); }); }
  else s.innerHTML = '';
  const f = (v, d = 0) => isNaN(v) ? '--' : (+v).toFixed(d);
  nm.innerHTML = [['SpO₂', f(Sx.SpO2) + '%', Sx.SpO2 < 90], ['RR', f(Sx.RRtot), Sx.RRtot > 24 || Sx.RRtot < 10], ['HR', f(Sx.HR), Sx.HR > 110 || Sx.HR < 50], ['MAP', f(Sx.MAP), Sx.MAP < 65], ['pH', f(Sx.pH, 2), Sx.pH < 7.3 || Sx.pH > 7.5], ['PaCO₂', f(Sx.PaCO2), Sx.PaCO2 > 50 || Sx.PaCO2 < 30]]
    .map(([n, v, bad]) => `<div class="${bad ? 'bad' : 'ok'}"><span>${n}</span><b>${v}</b></div>`).join('');
}

// the side menu can float over the 3D view: drag it by its tab bar, resize it from the corner
function floatMenu(on = !document.body.classList.contains('float')) {
  document.body.classList.toggle('float', on); $('#l-float').setAttribute('aria-pressed', on); $('#l-float').textContent = on ? '⧉ Dock menu' : '⧉ Float menu';
  const a = $('aside'); if (!on) a.removeAttribute('style');
  else { if (document.body.classList.contains('drawer')) document.body.classList.remove('drawer'); }
  setTimeout(C.resize, 50);
}
{ const a = $('aside'); draggable(a, $('#agrip')); resizable(a, $('#arsz'), {minW:260, minH:180});
  // docked: drag the panel's left edge to make it wider or narrower
  const sp = $('#asplit'); let x0 = null;
  sp.addEventListener('pointerdown', e => { x0 = {x:e.clientX, w:a.getBoundingClientRect().width}; sp.setPointerCapture(e.pointerId); e.preventDefault(); });
  sp.addEventListener('pointermove', e => { if (!x0) return; const w = Math.max(280, Math.min(innerWidth * 0.6, x0.w - (e.clientX - x0.x))); $('.wrap').style.setProperty('--aw', w + 'px'); C.resize(); });
  sp.addEventListener('pointerup', () => x0 = null);
  // drag the bottom edge of the 3D view to make it taller or shorter
  const hs = $('#ssplit'), st = $('#stage'); let y0 = null;
  hs.addEventListener('pointerdown', e => { y0 = {y:e.clientY, h:st.getBoundingClientRect().height, m:$('#monbox').getBoundingClientRect().height}; hs.setPointerCapture(e.pointerId); e.preventDefault(); });
  hs.addEventListener('pointermove', e => { if (!y0) return; const dy = e.clientY - y0.y;
    if (innerWidth > 960 && !document.body.classList.contains('bare')) document.documentElement.style.setProperty('--mh', Math.max(110, Math.min(360, y0.m - dy)) + 'px');
    else st.style.height = Math.max(220, Math.min(innerHeight * 0.95, y0.h + dy)) + 'px';
    C.resize(); });
  hs.addEventListener('pointerup', () => y0 = null);
  resizable($('#pick'), $('#pick .rsz'), {minW:200, minH:80});
  resizable($('#look'), $('#look .rsz'), {minW:180, minH:44});
}

// heart–lung interaction popup: live bars and plain-language reasons
function openHL() {
  setTool('see', true); C.setView('front');
  popH.open('❤️ How the lungs are loading the heart', '<div class="hlb"></div><h4 class="hlh">Why</h4><div class="hlr"></div><p class="small">The heart in the 3D view is see-through: watch the right ventricle (front, right of the picture) swell when its load rises.</p>');
  hlTick(true);
}
function hlTick(force) {
  if (!popH.el.classList.contains('on') || popH.el.classList.contains('min')) return;
  const r = heartLung();
  const bars = [['Pulmonary vascular resistance', r.pvr, 'what the right ventricle pumps against'], ['Right ventricle size', r.rv, 'dilates when PVR is high'],
    ['Septum pushed left (D-sign)', r.septum, 'squashes the left ventricle'], ['Venous return (preload)', r.venous / 1.1, 'blood coming back to the heart'],
    ['Left ventricle filling', r.lvFill / 1.1, 'what it can pump out'], ['Left ventricle afterload', r.lvAfter, 'raised by big negative pleural swings']];
  popH.body.querySelector('.hlb').innerHTML = bars.map(([n, v, d]) => { const pc = Math.round(Math.max(0, Math.min(1, v)) * 100), bad = (n.startsWith('Venous') || n.startsWith('Left ventricle f')) ? pc < 55 : pc > 55;
    return `<div class="hlrow"><div class="hln">${n} <span class="small">· ${d}</span></div><div class="hlbar"><i style="width:${pc}%;background:${bad ? 'var(--bad)' : 'var(--ok)'}"></i></div></div>`; }).join('')
    + `<div class="hlrow"><div class="hln">Pulsus paradoxus ≈ <b>${r.pulsus} mmHg</b> <span class="small">· normal under 10</span></div></div>`;
  popH.body.querySelector('.hlr').innerHTML = r.R.map(x => '<p>' + esc(x) + '</p>').join('');
}

let chipT = 0; function chip(t) { $('#chip').textContent = t || ''; chipT = t ? 9 : 0; }
// full view (hide the side panel) and drawer
$('#bbig').onclick = () => { const on = document.body.classList.toggle('full'); if (!on) document.body.classList.remove('bare'); $('#bbig').setAttribute('aria-pressed', on); $('#bbig').textContent = on ? '⤢ Show panel' : '⛶ Full view'; $('#bbare').textContent = '▣ Hide controls'; setTimeout(C.resize, 50); };
$('#bbare').onclick = () => { const on = document.body.classList.toggle('bare'); $('#bbare').textContent = on ? '▣ Show controls' : '▣ Hide controls'; $('#bbare').setAttribute('aria-pressed', on); setTimeout(C.resize, 50); };
$('#bmenu').onclick = () => document.body.classList.add('drawer');
$('.dx').onclick = () => document.body.classList.remove('drawer');
$('#vloops').onclick = () => { VSCR.loops = !VSCR.loops; $('#vloops').setAttribute('aria-pressed', VSCR.loops); };
$('#vfreeze').onclick = () => { VSCR.frozen = !VSCR.frozen; $('#vfreeze').setAttribute('aria-pressed', VSCR.frozen); };
// tabs
$$('.tab').forEach(t => t.onclick = () => { $$('.tab').forEach(x => x.setAttribute('aria-selected', x === t)); $$('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t.dataset.p)); if (t.dataset.p === 'vent') renderVent(); });
function tabTo(p) { $$('.tab').find(t => t.dataset.p === p)?.click(); }

// ---------------------------------------------------------------- picking
const pick = $('#pick');
pick.querySelector('.x').onclick = () => { pick.style.display = 'none'; glow(null); };
// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const INFO = {
  'FMA7333':'Right upper lobe: apical, posterior and anterior segments. Above the horizontal fissure. Reactivation TB and aspiration while lying flat (posterior segment) like it here.',
  'FMA7383':'Right middle lobe: medial and lateral segments, between the horizontal and oblique fissures. Touches the right heart border: if it is consolidated the heart border disappears on X-ray.',
  'FMA7337':'Right lower lobe: superior and four basal segments. The commonest site of aspiration (the right main bronchus is more vertical).',
  'FMA7370':'Left upper lobe including the lingula (superior and inferior lingular segments), which touches the left heart border.',
  'FMA7371':'Left lower lobe: sits behind the heart. Collapse makes a triangle behind the heart ("sail sign").',
  'FMA7394':'Trachea: about 10–12 cm long, C-shaped cartilage rings with a membranous back wall. Divides at the carina (about T4/T5).',
  'FMA7409':'Bronchial tree: about 23 generations from trachea to alveolar sacs; the first 16 conduct air (anatomical dead space, about 150 mL), the rest exchange gas.',
  'FMA66326':'Pulmonary arteries carry deoxygenated blood from the right ventricle and branch alongside the bronchi.',
  'FMA66643':'Pulmonary veins carry oxygenated blood to the left atrium and run between segments (useful landmarks in surgery).',
  'FMA13295':'Diaphragm: the main breathing muscle (phrenic nerve, C3–C5 "keeps the diaphragm alive"). It flattens when it contracts.',
};
stage.addEventListener('click', e => {
  if (e.target !== C.get().renderer.domElement) return;
  const hit = C.pickAt(e.clientX, e.clientY); if (!hit) { pick.style.display = 'none'; glow(null); return; }
  const m = hit.object, id = m.userData.id; glow(m);
  pick.querySelector('h3').textContent = m.userData.name;
  let d = INFO[id] || ({rib:'Rib: moves up and out with each breath (bucket handle laterally, pump handle at the front).', icm:'Intercostal muscles: externals help inspiration, internals forced expiration.', acc:'Accessory muscle of breathing: works only when breathing is hard.', abd:'Abdominal muscle: pushes the diaphragm up in forced expiration (COPD, coughing).', heart:'Heart.', aorta:'Aorta and its branches.', cava:'Great veins.', dev:'Drawn device.'}[m.userData.cat] || '');
  const li = LOBE_IDS.indexOf(id);
  if (li >= 0) { const c = current(); const st = []; if (c.lob[li] > 0.2) st.push('collapsed'); if (c.cons[li] > 0.2) st.push('consolidated'); if (st.length) d += ' <b>Now: ' + st.join(', ') + '.</b>'; }
  pick.querySelector('.d').innerHTML = d;
  const row = pick.querySelector('.row'); row.innerHTML = '';
  row.append(h('button', {class:'btn sm', onclick:() => { S.hidden.add(id); C.applyVis(); pick.style.display = 'none'; glow(null); }}, 'Hide'), h('button', {class:'btn sm', onclick:() => { S.hidden.clear(); S.iso = null; C.applyVis(); }}, 'Show all'));
  if (li >= 0) row.append(h('button', {class:'btn sm', onclick:() => flashLobe(li)}, 'Highlight'));
  pick.style.display = 'block';
});
function flashLobe(i, s = 4) { if (window.__hlOff) return; U.uHi.value[i] = 1; setTimeout(() => U.uHi.value[i] = 0, s * 1000); }

// ---------------------------------------------------------------- labels
const labelsEl = $('#labels'); const LBL = [];
function addLabel(text, getPos, cls = '', mid = false) { const e = h('div', {class:'lbl ' + cls, style:'display:none'}, text); labelsEl.append(e); LBL.push({e, getPos, mid}); return e; }
const lobeLbl = LOBES.map((n, k) => addLabel(n.replace(' lobe', ''), () => { const {camera, controls} = C.get(); const d = camera.position.clone().sub(controls.target).normalize();
  return LM.lobeC[k].clone().add(new THREE.Vector3(k === 0 ? -4.5 : k < 3 ? -2 : 2, 0, 0)).addScaledVector(d, 4); }, ''));
addLabel('Trachea', () => LM.trTop.clone().add(new THREE.Vector3(0, -3, 0.5)));
addLabel('Carina', () => LM.carina.clone(), '', true);
addLabel('Diaphragm', () => new THREE.Vector3(-6, -9, 4));
addLabel('Heart', () => new THREE.Vector3(2.2, -2, 5.5), '', true);
const devLbl = addLabel('', () => null, 'dev');
// hide labels on the far side of the opaque lungs (cheap depth test instead of ray casting)
const _d = new THREE.Vector3(), _p = new THREE.Vector3();
function hiddenBehind(p, mid) {
  if (S.see || !S.layer.lung) return false;
  const {camera, controls} = C.get(); _d.copy(camera.position).sub(controls.target).normalize();
  _p.copy(p).sub(controls.target);
  if (_p.dot(_d) < (mid ? -2.5 : 0.5)) return true;                 // well behind the middle of the chest
  return mid && Math.abs(_d.x) > 0.75;                // heart and carina sit between the lungs: hidden in side views
}
// left and right of the lungs, each with a thin line to its part (../names.js)
const NM = names(labelsEl);
function updateLabels() {
  const vis = showLabels && !S.cut.on, noLobe = S.iso || !S.layer.lung; NM.begin();
  if (vis) LBL.forEach((L, i) => {
    const k = lobeLbl.indexOf(L.e); if (k >= 0 && (noLobe || S.hidden.has(LOBE_IDS[k])) || L.e.textContent === '') return;
    const p = L.getPos(); if (!p) return; const s = C.project(p); if (!s.behind && !hiddenBehind(p, L.mid)) NM.add(L.e, s.x, s.y, {pri:/dev|les/.test(L.e.className) ? 0.1 : 1 + i * 0.01});
  });
  NM.end();
}
devLbl.textContent = ''; const TIP = {trach:'inside the windpipe', R:'too deep', high:'too high', eso:'in the esophagus', out:'above the vocal cords'}; let tipAt = '';
LBL[LBL.length - 1].getPos = () => { const d = VS.dev.ett; if (!d) return null; if (d !== tipAt) LBL[LBL.length - 1].e.textContent = 'Tip of the breathing tube, ' + TIP[tipAt = d]; return devTip('ett-' + d); };
LBL[LBL.length - 1].e.textContent = 'Tip of the breathing tube, inside the windpipe';

// ---------------------------------------------------------------- cases panel
function lesionsFor(c) { return (c.vs?.les || []).map((l, i) => ({id:c.id + i, p:l.p || lobePoint(l.lobe, l.dir, Math.min(1.2, l.r * 0.3)), r:l.r, ty:l.ty, k:1})); }

window.__simCases = () => CASES.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and changes its fields while it is open
window.__simBuild = {ready: () => !!CASE, get: id => CASES.find(c => c.id === id), cur: () => CASE && CASE.id, list: () => CASES.map(c => c.id),
  load(id) { document.querySelector('.tab[data-p=cases]')?.click(); loadCase(id); const p = document.querySelector('#p-cases'); if (p) p.scrollTop = 0; }};
function loadCase(id) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  const c = CASES.find(x => x.id === id) || CASES[0]; CASE = c; clearFx(); behReset(); window.CaseWalk?.caseChanged(c.id);
  const pat = patientFromCase(c, Object.assign(Ph.basePatient(), JSON.parse(JSON.stringify(c.pat || {}))));
  Ph.resetSim(pat, JSON.parse(JSON.stringify(c.start || {})));
  Sx.dx = JSON.parse(JSON.stringify(c.dx || {})); Sx.af = !!c.af; Sx.induction = null; Sx.intubReason = Sx.intubated ? suggestReasons()[0] : null; startCaseMeds(); Sx.prone = false; Sx.hrDrug = 0; Sx.mapDrug = 0; Sx.cpr = false; Sx.readyToWean = c.dx?.wean && !c.dx?.failing ? 0.3 : 0; Sx.sbt = null;
  const vs = JSON.parse(JSON.stringify(c.vs || {})); vs.les = lesionsFor(c);
  setVS(vs); snapVS();
  if (c.onStart === 'o2fail') after(3, () => { Sx.o2fail = true; });
  if (c.onStart === 'arrest') { Sx.arrest = true; Sx.MAP = 0; Sx.HR = 0; }
  renderCase(); renderVent();
  if (!q.get('view') && !q.get('cut')) applyFocus(c);
  if (c.vs?.acc && !S.layer.acc) { /* keep muscles optional */ }
  document.body.classList.toggle('novent', !onVent() && Sx.dev !== 'niv');
  C.resize();
  history.replaceState(null, '', '?case=' + c.id + (q.has('fps') ? '&fps=' + q.get('fps') : ''));
}
// case list in groups that open and close: tap a group label to expand or hide it
function casePicker({cur, onPick, filter = () => true, label = 'Choose a case'}) {
  const box = h('div', {class:'cpick', role:'group', 'aria-label':label});
  const tools = h('div', {class:'cptools'}); tools.append(h('span', {class:'small'}, label),
    h('button', {class:'btn sm', onclick:() => box.querySelectorAll('details').forEach(d => d.open = true)}, 'Open all'),
    h('button', {class:'btn sm', onclick:() => box.querySelectorAll('details').forEach(d => d.open = false)}, 'Close all'));
  box.append(tools);
  for (const g of GROUPS) {
    const cs = CASES.filter(x => x.grp === g && filter(x)); if (!cs.length) continue;
    const d = h('details', {class:'grp'}); d.open = cs.some(x => x.id === cur);
    d.append(h('summary', {}, `${esc(g)} <span class="small">(${cs.length})</span>`));
    const ul = h('div', {class:'cplist'});
    for (const c of cs) ul.append(h('button', {class:'btn cbtn', 'data-id':c.id, 'aria-pressed':c.id === cur, onclick:() => { box.querySelectorAll('.cbtn').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === c.id)); onPick(c.id); }}, esc(c.t)));
    d.append(ul); box.append(d);
  }
  return box;
}
function renderCase() {
  const c = CASE, p = $('#p-cases'); p.innerHTML = '';
  p.append(casePicker({cur:c.id, onPick:id => { loadCase(id); $('#p-cases').scrollTop = 0; }}));
  p.append(h('h2', {}, esc(c.t)), h('p', {class:'sum'}, esc(c.sum)), c.pat?.kid ? h('p', {class:'small'}, 'The 3D body is an adult: a child\'s airways are shorter and much narrower. Numbers and doses in this case are for the child. Other treatments in the general list show adult doses.') : '');
  if ((c.key || []).length) p.append(h('button', {class:'btn sm jumptx', style:'margin:0 0 8px;padding:.3em .75em;font-size:.85em', title:'Skip the reading and go straight to treating this patient', onclick:() => { tabTo('chal'); treatCase(c.id); }}, '🎯 Jump to treat'));
  p.append(h('h3', {}, 'Live numbers'));
  const tbl = h('table', {class:'hd', id:'livetab'}); p.append(tbl);
  p.append(h('div', {class:'bar', style:'margin-top:6px'}), '');
  const bar = p.lastChild.previousSibling || p.lastChild;
  const abgB = h('button', {class:'btn go', onclick:showABG}, '🩸 Draw an ABG'), ventB = h('button', {class:'btn', onclick:() => tabTo('vent')}, '🫁 Oxygen and ventilator');
  const lastBar = h('div', {class:'bar', style:'margin-top:6px'}); lastBar.append(abgB, ventB); p.append(lastBar);
  if (c.hx) p.append(h('h3', {}, 'History'), h('p', {}, esc(c.hx)));
  p.append(h('h3', {}, 'Examination'), h('ul', {}, (c.exam || []).map(x => '<li>' + esc(x) + '</li>').join('')));
  if (c.cxr) p.append(h('h3', {}, 'Imaging'), h('p', {}, esc(c.cxr)));
  if (c.labs) p.append(h('p', {class:c.hx ? '' : 'small'}, (c.hx ? '<b>Labs:</b> ' : '') + esc(c.labs)));
  if (c.ct) p.append(h('h3', {}, 'CT and other tests'), h('p', {}, esc(c.ct)));
  if (c.course) p.append(h('h3', {}, 'What happens next'), h('p', {}, esc(c.course)));
  const im = c.cbuilt ? null : IMG[c.img] || IMG[c.id];
  if (im) for (const one of [].concat(im)) {
    const f = h('figure', {class:'cimg'}); const img = h('img', {src:one.src, alt:one.cap, loading:'lazy'}); img.onclick = () => f.classList.toggle('zoom'); f.onclick = e => { if (e.target === f) f.classList.remove('zoom'); };
    f.append(img, h('figcaption', {}, `<b>${esc(one.cap)}</b><br>${esc(one.credit)}${one.page ? ` · <a href="${one.page}" target="_blank" rel="noopener">source</a>` : ''}`)); p.append(f);
  }
  // treatments relevant to the case: key steps first, then everything by group
  p.append(h('h3', {}, 'Treat (each one changes the lungs and the numbers)'));
  const keys = (c.key || []).filter(k => TX[k] || VENT_ACTIONS[k]);
  if (keys.length) { const box = h('div', {class:'tx'}); keys.forEach(k => box.append(txBtn(k))); p.append(box); }
  const all = h('details', {class:'grp'}, '<summary>All actions</summary>'); const groups = {};
  for (const [k, t] of Object.entries({...TX, ...VENT_ACTIONS})) (groups[t.grp] ||= []).push(k);
  for (const [g, ks] of Object.entries(groups)) { all.append(h('div', {class:'small', style:'margin-top:6px'}, esc(g))); const b = h('div', {class:'tx'}); ks.forEach(k => b.append(txBtn(k))); all.append(b); }
  p.append(all);
  p.append(h('h3', {}, 'Pearls'));
  for (const x of c.pearls || []) p.append(h('div', {class:'tid'}, esc(x)));
  updateLive();
}
function txBtn(k) {
  const t = TX[k] || VENT_ACTIONS[k];
  const b = h('button', {class:'btn', 'data-tx':k}, esc(t.n));
  b.onclick = () => { const r = applyAction(k), v = verdict(k, r); b.classList.toggle('tkok', v === 'ok'); b.classList.toggle('tkbad', v === 'bad' || v === 'no'); b.classList.toggle('tkmid', v === 'mid'); };
  return b;
}
function applyAction(k, opt = {}) {
  if (k === 'intubate' && !Sx.intubated && !opt.go) { if (opt.reason) { Sx.intubReason = opt.reason; return applyAction(k, {go:true}); } openIntubate(() => applyAction('intubate', {go:true})); return {msg:'Choose why you are intubating.', kind:'pending'}; }
  let r;
  if (VENT_ACTIONS[k]) r = ventAction(k);
  else r = applyTx(k);
  const harm = CASE.harm?.[k]; if (harm && r.kind !== 'bad') r = {msg:r.msg + ' <br><b>But here:</b> ' + esc(harm), kind:'bad'};
  noteK = k; note(r.msg, r.kind); noteK = ''; document.body.classList.toggle('novent', !onVent() && Sx.dev !== 'niv'); renderVent(); C.resize();
  window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:k, r}}));
  return r;
}
function ventAction(k) {
  const v = Sx.vent, w = pbw(Sx.pat.sex, Sx.pat.ht);
  if (!Sx.intubated && !['sbt'].includes(k)) return {msg:'Not on the ventilator yet. Intubate first (or adjust the oxygen device in the Ventilator tab).', kind:'mid'};
  switch (k) {
    case 'vt6': v.mode = ['VC', 'PRVC', 'SIMV'].includes(v.mode) ? v.mode : 'VC'; v.VT = Math.round(w * 6 / 10) * 10; v.RR = Math.max(v.RR, 22); v.Plim = Math.max(v.Plim, 45);
      if (Sx.dx.ards) ramp(VS, 'ards', VS.ards * 0.92, 20);
      return {msg:`VT ${v.VT} mL (6 mL/kg of ${Math.round(w)} kg PBW, from height and sex, not actual weight). Rate raised to ${v.RR} to keep minute ventilation; accept a higher CO2 (pH ≥ 7.30). Now do an inspiratory hold: plateau ≤ 30.`, kind:'ok'};
    case 'peep': { const T = [[30, 5], [40, 8], [50, 10], [60, 10], [70, 14], [80, 14], [90, 16], [100, 18]]; const f = v.FiO2; const row = T.find(r => r[0] >= f) || T[T.length - 1]; v.PEEP = Math.max(v.PEEP, row[1] + (Sx.dx.ards ? 2 : 0));
      if (Sx.dx.ards) { ramp(VS, 'ards', VS.ards * 0.8, 15); }
      return {msg:`PEEP ${v.PEEP} for FiO2 ${f}% (ARDSnet table, higher-PEEP arm for moderate–severe ARDS). PEEP re-opens and holds open dependent alveoli: watch shunt fall, and watch blood pressure and plateau.`, kind:Sx.dx.ards ? 'ok' : 'mid'}; }
    case 'peepup': v.PEEP = Math.min(24, v.PEEP + 5); if (Sx.dx.ards) ramp(VS, 'ards', VS.ards * 0.85, 12); return {msg:'PEEP ' + v.PEEP + ' cmH2O.', kind:'mid'};
    case 'ventslow': v.RR = 10; v.Flow = 90; v.decel = false; if (v.mode !== 'VC') v.Ti = 0.8; return {msg:'Rate 10, peak flow 90 L/min: inspiration about 0.3 s, expiration about 5.7 s (I:E ≈ 1:15). The trapped air empties; auto-PEEP and blood pressure improve. Accept the higher CO2 (permissive hypercapnia).', kind:Sx.dx.asthma || Sx.dx.copd ? 'ok' : 'mid'};
    case 'fio2max': v.FiO2 = 100; return {msg:'FiO2 100%: buys time while you find the cause. Wean as soon as SpO2 allows (oxygen toxicity, absorption atelectasis).', kind:'ok'};
    case 'inspHold': Ph.hold('insp'); return {msg:'Inspiratory hold: at the end of the next breath flow stops for a moment and the pressure settles to the plateau (alveolar pressure). Read Pplat on the ventilator screen.', kind:'ok'};
    case 'expHold': Ph.hold('exp'); return {msg:'Expiratory hold: the valve closes at the end of expiration; trapped pressure equalizes and the ventilator shows total PEEP. Total − set PEEP = auto-PEEP.', kind:'ok'};
    case 'sbt': return startSBT();
    case 'restsupport': v.mode = 'VC'; v.VT = Math.round(w * 7 / 10) * 10; v.RR = 14; v.PEEP = 5; Sx.sbt = null; Sx.pat.fatigue = Math.max(0, Sx.pat.fatigue - 0.4); VS.acc = 0.2; VS.abd = 0.1;
      if (Sx.dx.failing) for (const [k, to] of Object.entries({RR0:14, HR0:90, MAP0:97, anxiety:0.1, A0:7, VCO2:290, shunt:0.22})) ramp(Sx.pat, k, to, 14);   // the ventilator does the work again: he calms down
      return {msg:'Back to full support: muscles rest overnight. Look for why the trial failed, then try again tomorrow.', kind:'ok'};
  }
  return {msg:'', kind:'mid'};
}
function startSBT() {
  if (!onVent()) return {msg:'Not ventilated.', kind:'mid'};
  const v = Sx.vent; v.mode = 'PS'; v.PS = 5; v.PEEP = 5; if (v.FiO2 > 50) v.FiO2 = 40;
  if (Sx.pat.sedation > 0.5) return {msg:'Started, but the patient is still sedated: do a sedation hold first (spontaneous awakening trial) or the trial will fail from apnea.', kind:'mid'};
  if (Sx.dx.wean && !Sx.dx.failing) for (const [k, to] of Object.entries({HR0:96, MAP0:95, shunt:0.17, RR0:20.5, drive:1})) ramp(Sx.pat, k, to, 12);   // he does most of the work himself now
  Sx.sbt = {t0:Sx.t, hr0:Sx.HR, done:false};
  return {msg:'Spontaneous breathing trial: PS 5 / PEEP 5. Watch RR, VT, RSBI, SpO2, HR and work of breathing for 30 minutes (time-lapse: about 1 minute). Result appears on its own.', kind:'ok'};
}
function sbtCheck() {
  const s = Sx.sbt; if (!s || s.done) return;
  if (Sx.t - s.t0 < 50 / speed) return;
  s.done = true; const vt = Math.max(0.05, (Sx.vteLast || 0.3)), rsbi = Math.round(Sx.RRtot / vt);
  const fail = rsbi > 105 || Sx.SpO2 < 90 || Sx.RRtot > 35 || Math.abs(Sx.HR - s.hr0) > s.hr0 * 0.2 || Sx.dx.failing;
  Sx.readyToWean = fail ? 0 : 1;
  if (fail) { VS.acc = 0.9; VS.abd = 0.6; }
  note(`<b>SBT ${fail ? 'FAILED' : 'PASSED'}</b>: RR ${Math.round(Sx.RRtot)}, VT ${Math.round(vt * 1000)} mL, RSBI ${rsbi} (${rsbi < 105 ? '< 105, good' : '> 105, rapid shallow'}), SpO2 ${Sx.SpO2}%, HR ${Math.round(Sx.HR)}. ` + (fail ? 'Return to full support and look for the cause.' : 'Ready to extubate if awake, coughing and secretions are manageable.'), fail ? 'bad' : 'ok');
}

// ---------------------------------------------------------------- live numbers and ABG
function updateLive() {
  const t = $('#livetab'); if (!t) return;
  const M = Ph.measure(), f = (v, d = 0) => isNaN(v) ? '--' : v.toFixed(d), KD = Sx.pat.kid?.norm;
  const rows = [['SpO2', f(Sx.SpO2) + '%', Sx.SpO2 < 90 ? 'lo' : '', '94–98%'], ['Resp rate', f(Sx.RRtot) + '/min', (KD ? Sx.RRtot > 60 || Sx.RRtot < 20 : Sx.RRtot > 24 || Sx.RRtot < 10) ? 'hi' : '', KD?.rr || '12–20'],
    ['Tidal volume', f(((onVent() ? Sx.vteLast : Sx.vtiLast) || Sx.VTavg || 0) * 1000 * volK(), Sx.pat.kid ? 1 : 0) + ' mL', '', KD ? '4–6 mL/kg' : '6–8 mL/kg'], ['Minute vent.', f(Sx.VE * volK(), KD ? 2 : 1) + ' L/min', '', KD ? '0.2–0.3 per kg' : '5–8'],
    ['EtCO2', f(Sx.EtCO2) + ' mmHg', Sx.EtCO2 > 45 ? 'hi' : Sx.EtCO2 < 30 ? 'lo' : '', '35–45'], ['Heart rate', f(Sx.HR), Sx.HR > (KD ? 160 : 110) ? 'hi' : Sx.HR < (KD ? 90 : 50) ? 'lo' : '', KD?.hr || '60–100'],
    ['Blood pressure', `${f(Sx.SBP)}/${f(Sx.DBP)} (${f(Sx.MAP)})`, Sx.MAP < (KD ? 36 : 65) ? 'lo' : Sx.MAP > 110 ? 'hi' : '', KD ? 'MAP ' + KD.map : 'MAP ≥ 65'], ['Support', supportName(), '', 'FiO2 ' + Math.round(Sx.FiO2 * 100) + '%'],
    ['Position', POSNAME[VS.posture] || VS.posture, '', ''], ['Auto-PEEP', f(M.PEEPi, 1) + ' cmH2O', M.PEEPi > 3 ? 'hi' : '', '0']];
  t.innerHTML = rows.map((r, i) => `<tr${i < 7 ? ' class="onmon"' : ''}><td>${r[0]}</td><td class="${r[2]}">${r[1]}</td><td>${r[3]}</td></tr>`).join('');
}
function supportName() { if (Sx.pat.kid && !Sx.intubated && Sx.dev !== 'ra') return {nc:'Nasal cannula', nrb:'Oxygen mask', venturi:'Oxygen', hfnc:'High flow 2 L/kg/min', niv:'CPAP ' + Sx.devSet.EPAP + ' cmH₂O', bvm:'Bag and mask'}[Sx.dev] || DEVICES[Sx.dev].n; if (Sx.dev === 'niv' && Sx.devSet.IPAP === Sx.devSet.EPAP) return 'CPAP ' + Sx.devSet.EPAP + ' cmH₂O'; if (onVent()) return 'Ventilator ' + Sx.vent.mode + (Sx.disconnected ? ' (off)' : ''); if (Sx.dev === 'niv') return `BiPAP ${Sx.devSet.IPAP}/${Sx.devSet.EPAP}`; const d = DEVICES[Sx.dev]; return d.n + (Sx.dev === 'nc' || Sx.dev === 'nrb' ? ' ' + Sx.devSet.L + ' L' : Sx.dev === 'hfnc' ? ` ${Sx.devSet.L} L ${Sx.devSet.F}%` : ''); }
function showABG() {
  const pH = Sx.pH, co2 = Sx.PaCO2, o2 = Sx.PaO2, hco3 = Sx.HCO3, fio2 = Sx.FiO2, age = Sx.pat.age || 55;
  const PAO2 = fio2 * 713 - co2 / 0.8, Aa = PAO2 - o2, pf = o2 / fio2, be = (hco3 - 24.4) + 14.8 * (pH - 7.4);
  const steps = [];
  const acid = pH < 7.35, alk = pH > 7.45;
  steps.push(acid ? `pH ${pH.toFixed(2)}: <b>acidemia</b>.` : alk ? `pH ${pH.toFixed(2)}: <b>alkalemia</b>.` : `pH ${pH.toFixed(2)}: within range (look for mixed or compensated disorders).`);
  let prim = '';
  if (acid) prim = co2 > 45 && (hco3 >= 22 || co2 - 40 > (24 - hco3) * 1.2) ? 'resp-acid' : 'met-acid';
  else if (alk) prim = co2 < 35 && (hco3 <= 26 || 40 - co2 > (hco3 - 24)) ? 'resp-alk' : 'met-alk';
  else if (co2 > 45 && hco3 > 26) prim = 'resp-acid'; else if (co2 < 35 && hco3 < 22) prim = 'met-acid';
  if (prim === 'met-acid') { const exp = 1.5 * hco3 + 8; steps.push(`Low HCO3 (${hco3.toFixed(0)}): <b>metabolic acidosis</b>.`); steps.push(`Winter’s formula: expected PaCO2 = 1.5 × ${hco3.toFixed(0)} + 8 = ${exp.toFixed(0)} ± 2. Measured ${co2.toFixed(0)}: ` + (co2 > exp + 2 ? '<b>too high: added respiratory acidosis</b> (tiring, sedated, or under-ventilated).' : co2 < exp - 2 ? 'lower: added respiratory alkalosis.' : 'appropriate respiratory compensation.')); }
  if (prim === 'resp-acid') { const dA = (co2 - 40) / 10, acuteH = 24 + dA, chronH = 24 + 3.5 * dA; steps.push(`High PaCO2 (${co2.toFixed(0)}): <b>respiratory acidosis</b> (hypoventilation).`); steps.push(`Expected HCO3 if acute ≈ ${acuteH.toFixed(0)}, if chronic ≈ ${chronH.toFixed(0)}. Measured ${hco3.toFixed(0)}: ` + (hco3 > acuteH + 3 ? (hco3 >= chronH - 2 ? 'chronic (or acute-on-chronic) with renal compensation.' : '<b>acute-on-chronic</b>.') : hco3 < acuteH - 2 ? 'lower than expected: added metabolic acidosis.' : 'acute.')); }
  if (prim === 'resp-alk') { steps.push(`Low PaCO2 (${co2.toFixed(0)}): <b>respiratory alkalosis</b> (hyperventilation: hypoxia, pain, anxiety, PE, early sepsis, over-ventilation).`); }
  if (prim === 'met-alk') { const exp = 0.7 * hco3 + 21; steps.push(`High HCO3: <b>metabolic alkalosis</b>. Expected PaCO2 ≈ ${exp.toFixed(0)}.`); }
  steps.push(`Oxygenation: P/F = ${o2.toFixed(0)} ÷ ${fio2.toFixed(2)} = <b>${pf.toFixed(0)}</b>` + (onVent() && Sx.vent.PEEP >= 5 && Sx.dx.ards ? ` → ${pf <= 100 ? 'severe' : pf <= 200 ? 'moderate' : pf <= 300 ? 'mild' : 'no'} ARDS (Berlin).` : '.'));
  steps.push(`A–a gradient = PAO2 ${PAO2.toFixed(0)} − PaO2 ${o2.toFixed(0)} = <b>${Aa.toFixed(0)}</b> (expected ≈ ${Math.round(age / 4 + 4)} on room air; rises with FiO2). ` + (Aa < age / 4 + 10 && fio2 < 0.3 ? 'Normal: hypoxemia, if any, is from hypoventilation.' : 'Raised: a lung problem (V/Q mismatch, shunt or diffusion).'));
  if (Sx.pat.COHb > 0.03) steps.push(`<b>COHb ${(Sx.pat.COHb * 100).toFixed(0)}%</b>: SpO2 ${Sx.SpO2}% is falsely reassuring; true SaO2 ${(Sx.SaO2 * 100).toFixed(0)}%.`);
  if (Sx.lact > 2) steps.push(`Lactate ${Sx.lact.toFixed(1)}: tissue hypoperfusion or hypoxia${Sx.dx.cyanide ? ' (or cyanide)' : ''}.`);
  const tab = [['pH', pH.toFixed(2), '7.35–7.45'], ['PaCO2', co2.toFixed(0) + ' mmHg', '35–45'], ['PaO2', o2.toFixed(0) + ' mmHg', '80–100'], ['HCO3', hco3.toFixed(0) + ' mEq/L', '22–26'], ['Base excess', be.toFixed(0), '−2 to +2'], ['SaO2', (Sx.SaO2 * 100).toFixed(0) + '%', '95–100'], ['Lactate', Sx.lact.toFixed(1), '< 2'], ['FiO2', Math.round(fio2 * 100) + '%', '']];
  popA.open('Arterial blood gas', `<table class="abg">${tab.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><h4 style="margin:10px 0 2px">Step by step</h4><ol class="steps">${steps.map(s => '<li>' + s + '</li>').join('')}</ol><p class="small">Re-draw after each change: gases settle over a few minutes (seconds here).</p>`);
}
export {showABG};

// ---------------------------------------------------------------- ventilator tab
function renderVent() {
  const p = $('#p-vent'); if (!p.classList.contains('on') && p.childElementCount) { return; }
  p.innerHTML = '';
  const w = pbw(Sx.pat.sex, Sx.pat.ht);
  if (!onVent()) {
    p.append(h('h2', {}, 'Oxygen and breathing support'), h('button', {class:'btn', style:'margin-bottom:8px', onclick:() => openVentConsole()}, '🎛 Open the console (dials)'), h('p', {class:'small'}, 'Escalate from the least invasive support that works. The 3D lungs, monitor and ABG respond.'));
    p.append(h('h3', {}, 'Patient size'), patientBox(() => renderVent(), {tube:true}));
    const devs = h('div', {class:'modes'});
    for (const [k, d] of Object.entries(DEVICES)) { if (k === 'vent') continue; devs.append(h('button', {class:'btn', 'aria-pressed':Sx.dev === k, onclick:() => { if (Sx.intubated) return; Sx.dev = k; Sx.bagging = k === 'bvm'; renderVent(); document.body.classList.toggle('novent', k !== 'niv'); C.resize(); }}, d.n)); }
    p.append(devs);
    const d = DEVICES[Sx.dev];
    if (d.set) { const kn = h('div', {class:'knobs'}); for (const [k, [mn, mx, st, u]] of Object.entries(d.set)) kn.append(knob(k === 'L' ? 'Flow' : k === 'F' ? 'FiO2' : k, Sx.devSet[k], u, () => Sx.devSet[k], v => Sx.devSet[k] = Math.max(mn, Math.min(mx, v)), st)); p.append(kn); }
    p.append(h('div', {class:'vnum', id:'vnum'}));
    p.append(h('div', {class:'bar'}));
    p.lastChild.append(h('button', {class:'btn go', onclick:() => applyAction('intubate')}, 'Intubate (RSI)…'), h('button', {class:'btn', onclick:showABG}, 'Draw ABG'), h('button', {class:'btn', onclick:() => openGuide()}, '🧭 How to adjust'));
    p.append(h('div', {class:'tid'}, '<b>FiO2 guide.</b> Nasal cannula ≈ 21% + 4% per L (max ~44%). Venturi: fixed 24–60%. Non-rebreather ≈ 60–80%. HFNC: set FiO2 up to 100% at 30–60 L/min with ~1 cmH2O PEEP per 10 L/min. BiPAP: IPAP − EPAP = pressure support (CO2), EPAP = PEEP (O2).'));
    p.append(h('div', {class:'tid'}, '<b>When to intubate.</b> Failing to oxygenate, failing to ventilate (rising CO2 with acidosis), cannot protect the airway (GCS, vomiting, secretions), expected course (burns, angioedema), or exhaustion. Watch for the patient tiring: falling RR with a rising CO2 is ominous, not reassuring.'));
    updateVentNums(); return;
  }
  const v = Sx.vent;
  p.append(h('h2', {}, 'Ventilator'), h('div', {class:'bar', style:'margin-bottom:8px'}));
  p.lastChild.append(h('button', {class:'btn go', onclick:() => openVentConsole()}, '🎛 Open the ventilator console (dials)'), h('button', {class:'btn', onclick:() => openGuide()}, '🧭 How to adjust'), h('button', {class:'btn', onclick:() => openMeds()}, '💉 Meds and drips'), h('button', {class:'btn', onclick:() => openBehave()}, '🧍 Patient behavior'));
  const modes = h('div', {class:'modes'});
  for (const [k, m] of Object.entries(MODES)) modes.append(h('button', {class:'btn', 'aria-pressed':v.mode === k, title:m.n, onclick:() => { v.mode = k; if (k === 'APRV') { v.Phigh = Math.max(v.Phigh, v.PEEP + 15); } renderVent(); }}, k));
  p.append(modes, h('p', {class:'small'}, '<b>' + esc(MODES[v.mode].n) + '.</b> ' + esc(MODES[v.mode].d)));
  const kn = h('div', {class:'knobs'});
  for (const k of MODES[v.mode].k) { const K = Sx.pat.kid && k === 'RR' ? {...KNOBS[k], max:80} : KNOBS[k]; kn.append(knob(K.l, v[k], K.u, () => v[k], x => v[k] = Math.round(Math.max(K.min, Math.min(K.max, x)) * 100) / 100, K.st, k === 'VT' ? () => Sx.pat.kid ? `= ${(v.VT * volK()).toFixed(1)} mL for this child` : `${(v.VT / w).toFixed(1)} mL/kg PBW` : null)); }
  if (['VC', 'SIMV'].includes(v.mode)) kn.append(h('div', {class:'knob'}, `<div class="kl">Flow pattern</div><div class="kb"><button style="font-size:13px" aria-pressed="${!v.decel}">Square</button><button style="font-size:13px" aria-pressed="${v.decel}">Ramp</button></div>`));
  p.append(kn);
  kn.querySelectorAll('.knob:last-child .kb button').forEach((b, i) => { if (['VC', 'SIMV'].includes(v.mode)) b.onclick = () => { v.decel = i === 1; renderVent(); }; });
  p.append(h('details', {class:'vp-ref'}, `<summary>Patient: ${Sx.pat.sex === 'F' ? 'female' : 'male'}, ${Math.round(Sx.pat.ht)} cm, ${Math.round(Sx.pat.wt)} kg · PBW ${Math.round(w)} kg (6 mL/kg = ${Math.round(w * 6 / 10) * 10} mL) · tap to change</summary>`));
  if (Sx.pat.kid) p.lastChild.replaceWith(h('div', {class:'tid'}, `<b>Child, ${esc(Sx.pat.kid.age)}, ${Sx.pat.kid.wt} kg.</b> Tube ${esc(Sx.pat.kid.tube)} mm, about ${Sx.pat.kid.depth} cm at the lips. Aim for 4 to 6 mL/kg = ${(Sx.pat.kid.wt * 4).toFixed(0)} to ${(Sx.pat.kid.wt * 6).toFixed(0)} mL. Use pressure control here: the volume dial and the curves are drawn at adult scale; the measured volumes are true size.`));
  else p.lastChild.append(patientBox(() => renderVent()));
  if (Sx.intubReason) p.append(h('div', {class:'small'}, 'Intubated for: <b>' + esc(({hypox:'can’t oxygenate', obstr:'can’t ventilate (narrowed airways)', hypovent:'can’t ventilate (weak breathing)', protect:'can’t protect the airway', upper:'airway closing', metab:'severe metabolic acidosis', shock:'shock or exhaustion', neuro:'brain injury'})[Sx.intubReason] || '') + '</b>'));
  p.append(h('h3', {}, 'Measured'), h('div', {class:'vnum', id:'vnum'}));
  const hb = h('div', {class:'bar'});
  hb.append(h('button', {class:'btn', onclick:() => applyAction('inspHold')}, '⏸ Inspiratory hold'), h('button', {class:'btn', onclick:() => applyAction('expHold')}, '⏸ Expiratory hold'), h('button', {class:'btn go', onclick:showABG}, 'Draw ABG'));
  p.append(hb);
  p.append(h('h3', {}, 'Troubleshoot: DOPE'));
  const dope = h('div', {class:'tx'});
  for (const k of ['bvm', 'suction', 'ettback', 'reintubate', 'needleR', 'needleL', 'cuff', 'biteblock']) dope.append(txBtn(k));
  p.append(h('p', {class:'small'}, 'Sudden desaturation or alarms: take the patient off the ventilator and bag with 100% O2, then check Displacement, Obstruction, Pneumothorax, Equipment (and Stacked breaths).'), dope);
  p.append(h('h3', {}, 'Strategies'));
  const st = h('div', {class:'tx'}); for (const k of ['vt6', 'peep', 'ventslow', 'fio2max', 'prone', 'paralyse', 'sedate', 'wake', 'sbt', 'restsupport', 'extubate', 'trach']) st.append(txBtn(k)); p.append(st);
  p.append(h('div', {class:'tid'}, '<b>Lung-protective ventilation (ARDS):</b> VT 6 mL/kg PBW → plateau ≤ 30 → driving pressure < 15 → PEEP by the PEEP/FiO2 table → SpO2 88–95% → pH ≥ 7.30 (raise RR up to 35 first).'));
  p.append(h('div', {class:'tid'}, '<b>Obstruction (asthma/COPD):</b> low rate, high flow, short Ti, long expiration. Measure auto-PEEP with an expiratory hold. Accept high CO2.'));
  p.append(h('div', {class:'tid'}, '<b>Reading the waveforms:</b> a scooped pressure curve in volume control = flow hunger (patient wants more flow). Expiratory flow not reaching zero = auto-PEEP. Small flow dips that do not trigger a breath = missed triggers (auto-PEEP or weak effort). Two breaths stacked back-to-back = double triggering (high drive, short Ti).'));
  updateVentNums();
}
function knob(label, val, unit, get, set, st, sub) {
  const k = h('div', {class:'knob'}); const fmt = x => (st < 1 ? (+x).toFixed(st < 0.1 ? 2 : 1) : Math.round(x));
  k.innerHTML = `<div class="kl">${esc(label)}</div><div class="kv">${fmt(get())}<small>${esc(unit)}</small></div><div class="kw">${sub ? sub() : ''}</div><div class="kb"><button aria-label="Lower ${esc(label)}">−</button><button aria-label="Raise ${esc(label)}">+</button></div>`;
  const [dn, up] = k.querySelectorAll('button');
  const upd = () => { k.querySelector('.kv').innerHTML = fmt(get()) + `<small>${esc(unit)}</small>`; if (sub) k.querySelector('.kw').textContent = sub(); k.classList.add('chg'); setTimeout(() => k.classList.remove('chg'), 600); window.dispatchEvent(new CustomEvent('sim-action', {detail:{id:'knob-' + label}})); };
  let rep = null; const go = d => { set(+get() + d * st); upd(); };
  for (const [b, d] of [[dn, -1], [up, 1]]) { b.onpointerdown = e => { e.preventDefault(); go(d); rep = setInterval(() => go(d), 180); }; b.onpointerup = b.onpointerleave = () => clearInterval(rep); }
  return k;
}
function updateVentNums() {
  const el = $('#vnum'); if (!el) return;
  const M = Ph.measure(), v = Sx.vent, f = (x, d = 0) => x === undefined || x === null || isNaN(x) ? '--' : (+x).toFixed(d);
  const vt = (Sx.vteLast || 0) * 1000 * volK(), w = Sx.pat.kid?.wt || pbw(Sx.pat.sex, Sx.pat.ht), KD = Sx.pat.kid;
  const peep = onVent() ? (v.mode === 'APRV' ? v.Plow : v.PEEP) : 0;
  const pplat = M.Pplat, dp = pplat ? pplat - (M.PEEPtot || peep) : null, cst = pplat ? vt / Math.max(1, pplat - (M.PEEPtot || peep)) : null;
  const rsbi = Sx.RRtot / Math.max(0.05, vt / 1000 / volK());
  const ti = v.mode === 'VC' || v.mode === 'SIMV' ? (v.VT / 1000) / (v.Flow / 60 * (v.decel ? 0.6 : 1)) + v.Pause : v.Ti, tot = 60 / Math.max(1, Sx.RRtot), te = tot - ti;
  const cells = onVent() ? [['Ppeak', f(M.Ppeak, 0), M.Ppeak > 35], ['Pplat (hold)', pplat ? f(pplat, 0) : 'hold', pplat > 30], ['Driving P', dp ? f(dp, 0) : '--', dp > 15], ['Cstat mL/cm', cst ? f(cst, KD ? 2 : 0) : '--'],
    ['Total PEEP', M.PEEPtot ? f(M.PEEPtot, 1) : 'hold'], ['Auto-PEEP', f(M.PEEPi, 1), M.PEEPi > 3], ['VTe', f(vt, KD ? 1 : 0) + ` (${(vt / w).toFixed(1)}/kg)`, vt / w > 8.5], ['RR total', f(Sx.RRtot, 0)],
    ['VE L/min', f(Sx.VE * volK(), KD ? 2 : 1)], ['I:E', te > 0 ? '1:' + (te / ti).toFixed(1) : '--', te / ti < 2 && (Sx.dx.asthma || Sx.dx.copd)], ['RSBI', f(rsbi, 0), rsbi > 105], ['Missed triggers', f(M.missed, 0)]]
    : [['RR', f(Sx.RRtot, 0), Sx.RRtot > (KD ? 60 : 28)], ['VT', f(vt, KD ? 1 : 0)], ['VE', f(Sx.VE * volK(), KD ? 2 : 1)], ['FiO2', Math.round(Sx.FiO2 * 100) + '%'], ['SpO2', f(Sx.SpO2) + '%', Sx.SpO2 < 90], ['EtCO2', f(Sx.EtCO2), Sx.EtCO2 > 50], ['RSBI', f(rsbi, 0), rsbi > 105], ['Effort', Sx.distress > 0.5 ? 'high' : Sx.distress > 0.15 ? 'raised' : 'normal', Sx.distress > 0.5]];
  el.innerHTML = cells.map(c => `<div class="${c[2] ? 'bad' : ''}"><span>${c[0]}</span><b>${c[1]}</b></div>`).join('');
}

// ---------------------------------------------------------------- explore and about
function renderExplore() {
  const p = $('#p-exp'); p.innerHTML = '';
  p.append(h('h2', {}, 'Explore the anatomy'));
  p.append(h('h3', {}, 'Layers'));
  for (const l of C.LAYERS) { const lab = h('label', {class:'chk'}); const cb = h('input', {type:'checkbox'}); cb.checked = S.layer[l.id]; cb.onchange = () => { S.layer[l.id] = cb.checked; C.applyVis(); }; lab.append(cb, document.createTextNode(l.name)); p.append(lab); }
  p.append(h('h3', {}, 'Lobes (tap to highlight)'));
  const lb = h('div', {class:'tx'}); LOBES.forEach((n, i) => lb.append(h('button', {class:'btn', onclick:() => { flashLobe(i); chip(INFO[LOBE_IDS[i]]); }}, n))); p.append(lb);
  p.append(h('h3', {}, 'Patient position (gravity)'));
  const pb = h('div', {class:'tx'}); for (const [k, n] of Object.entries(POSNAME)) pb.append(h('button', {class:'btn', onclick:() => { VS.posture = k; chip('Position: ' + n + '. Fluid, edema and ARDS density move to the lowest (dependent) part of the lung.'); }}, n)); p.append(pb);
  p.append(h('h3', {}, 'How breathing works'));
  for (const t of ['<b>Inspiration</b> is active: the diaphragm contracts and descends (about 75% of quiet breathing) while the external intercostals lift the ribs up and out. Pleural pressure falls from about −5 to −8 cmH2O and air flows in.',
    '<b>Expiration</b> is passive at rest (elastic recoil). In asthma, COPD and coughing the abdominal and internal intercostal muscles push air out.',
    '<b>Positive pressure ventilation</b> reverses this: the ventilator pushes air in, pleural pressure rises, venous return falls (blood pressure can drop, especially with low preload).',
    '<b>Gravity:</b> in an upright lung the apex is better ventilated per alveolus at rest but the base gets more ventilation and much more blood flow (West zones).',
    '<b>Dead space</b> is ventilation without perfusion (PE, overdistension); <b>shunt</b> is perfusion without ventilation (consolidation, collapse, edema). Oxygen fixes low V/Q but barely touches true shunt; PEEP and recruitment treat shunt.']) p.append(h('div', {class:'tid'}, t));
}
function renderAbout() {
  $('#p-about').innerHTML = `<h2>About this simulator</h2>
  <p>Real 3D anatomy with a working physiology model, built for clinical exam review and study. Educational only: not for clinical decisions.</p>
  <h3>What is real and what is modeled</h3>
  <ul><li>Lungs (5 lobes), trachea and bronchial tree, pulmonary arteries and veins, heart and great vessels, diaphragm, ribs, spine and breathing muscles are BodyParts3D meshes (scan-based anatomy), © The Database Center for Life Science, CC BY-SA 2.1 Japan; decimated, re-centered and packed for the web.</li>
  <li>The pleural spaces were built from the lobes. Tubes, drains, needles, lines, clots and disease patterns (consolidation, edema, collapse, fluid) are drawn on top of the real anatomy.</li>
  <li>Ventilator waveforms come from an equation-of-motion model (single compartment with resistance, compliance, patient effort, triggering and cycling). Gas exchange uses the alveolar gas equation, a shunt and V/Q model, oxygen content and dissociation curves, and CO2 clearance from alveolar ventilation. Numbers are realistic in direction and size, not exact.</li>
  <li>Hours-long effects (antibiotics, steroids, diuresis) run as a time-lapse.</li></ul>
  <h3>Sources for clinical content</h3>
  <ul class="small"><li>ARDS Definition Task Force (Berlin 2012) and the 2023 global ARDS definition; ARDSNet ARMA trial (NEJM 2000); PROSEVA (NEJM 2013); ROSE (NEJM 2019); ART (JAMA 2017); EOLIA (NEJM 2018); FACTT (NEJM 2006).</li>
  <li>GOLD 2024 report; BTS/ICS guideline on NIV in hypercapnic respiratory failure; BTS 2023 pleural disease guideline; GINA 2024.</li>
  <li>ATLS 10th edition (needle decompression site); EAST guidelines on hemothorax; AHA/ACC 2026 and ESC 2019 PE guidelines; ATS 2025 and ATS/IDSA 2019 CAP guidelines; Surviving Sepsis 2026; RECOVERY (dexamethasone); ABC trial (Girard, Lancet 2008).</li></ul>
  <h3>How to use it</h3>
  <ul><li><b>Cases</b>: pick a scenario, read the exam and imaging, try treatments. Each one changes the lungs and the numbers.</li>
  <li><b>Ventilator</b>: escalate oxygen, intubate, change modes and settings, do holds, troubleshoot with DOPE, run a breathing trial.</li>
  <li><b>🎯 Treat</b>: a timed challenge at Easy, Medium or Extreme.</li>
  <li><b>Slices</b>: coronal, axial and sagittal cuts with solid cut faces; "CT colors" turns them into CT-like densities.</li>
  <li>Tap any structure for its name. "Full view" hides the side panel; "↺ Reset" restarts the case.</li></ul>
  <p class="credit">Case images: see the credit under each image (Wikimedia Commons and NLM Open-i, Creative Commons licenses).</p>`;
}
function renderMeds() {
  const p = $('#p-meds'); p.innerHTML = '<h2>Medications</h2><p class="small">Typical adult doses for orientation; check your local protocols. "Give" applies it to the current case so you can see the effect.</p>';
  let g = '';
  for (const m of MEDS) {
    if (m.g !== g) { g = m.g; p.append(h('h3', {}, esc(g))); }
    const r = h('div', {class:'medrow'}); r.innerHTML = `<h4>${esc(m.n)} <span class="small">· ${esc(m.cls)}</span></h4><div class="d"><b>Dose:</b> ${esc(m.dose)}</div><div class="d"><b>Use:</b> ${esc(m.use)}</div><div class="d"><b>Watch:</b> ${esc(m.watch)}</div>`;
    if (m.tx) r.append(h('button', {class:'btn sm', style:'margin-top:6px', onclick:() => applyAction(m.tx)}, 'Give in this case'));
    p.append(r);
  }
}
renderExplore(); renderAbout(); renderMeds();

// ---------------------------------------------------------------- main loop
let last = performance.now(), acc = 0, gasAcc = 0, uiAcc = 0, monAcc = 0, lastR = 0;
const minGap = q.has('fps') ? 1000 / +q.get('fps') : 0;
function simulate(dt) {
    acc += dt; let n = 0; while (acc >= 0.01 && n < 12) { Ph.step(0.01); acc -= 0.01; n++; monAcc += 0.01; if (monAcc >= 0.02) { monAcc -= 0.02; monitorStep(0.02); } }
    if (n >= 12) acc = 0;
    gasAcc += dt; if (gasAcc >= 0.25) { Ph.gasStep(gasAcc * Ph.GT * speed); gasAcc = 0; }
    fxStep(dt * speed); medsTick(dt * speed); behTick(dt * speed); U.uT.value += dt; C.heartBeat(dt, Sx.HR || 0);
    sbtCheck(); treatTick(dt * speed);
    // work of breathing shows on the accessory muscles
    const want = Math.max(Sx.distress, CASE?.vs?.acc ? 0.3 : 0);
    if (!Sx.intubated || !Sx.pat.paralysed) VS.acc = Math.max(want, Sx.distress); else VS.acc = 0; if (VS.keep) Object.assign(VS, VS.keep);
  }
function frame(now) {
  requestAnimationFrame(frame);
  if (now - lastR < minGap) return; lastR = now;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!paused) simulate(dt);
  if (!VSCR.frozen) drawVent($('#vent')); drawMonitor($('#mon'));      // (before the names: setting a font after they were written makes the browser work out all styles again)
  updateVisuals(dt, Ph.lungVolumes()); computeVQ(); flowTick(paused ? 0 : dt);
  C.tick(dt);
  updateLabels();
  uiAcc += dt;
  if (uiAcc > 0.5) { uiAcc = 0; updateLive(); if (S.cut.on && S.cut.name === 'ax' && (VS.posture === 'prone') !== cutProne) setCut('ax', S.cut.d); updateVentNums(); $('#pos').textContent = (POSNAME[VS.posture] || '') + ' · ' + supportName(); hlTick(); txTick(); const al = Sx.alarms[0]; const a = $('#alarm'); a.className = al ? 'on ' + al.lvl : ''; a.textContent = al ? '⚠ ' + al.m : ''; const row = $('.stagecol .tkrow'), home = row && row.getClientRects().length ? row : $('#monrow .mon'); if (home && a.parentElement !== home) home.prepend(a); }   // the alarm stands beside the Bigger and Hide buttons, not on the numbers
  if (chipT > 0) { chipT -= dt; if (chipT <= 0) $('#chip').textContent = ''; }
}
loadCase(q.get('case') || 'normal');
initTreat(APP);
if (q.get('view')) setView(q.get('view'));
if (['cor', 'ax', 'sagR', 'sagL'].includes(q.get('cut'))) setCut(q.get('cut'));   // ?cut=<scene> opens an insertion cutaway instead
if (q.get('tab')) tabTo(q.get('tab'));
if (q.get('flow')) q.get('flow').split(',').forEach(k => (k === 'air' || k === 'blood') && setFlow(k, true));
if (q.get('beh')) setTimeout(() => import('./behave.js?v=1036').then(m => { m.setBeh(q.get('beh')); openBehave(); }), 50);
if (q.get('tx')) q.get('tx').split(',').forEach(k => applyAction(k, k === 'intubate' ? {reason:q.get('reason') || suggestReasons()[0]} : {}));
requestAnimationFrame(frame);
