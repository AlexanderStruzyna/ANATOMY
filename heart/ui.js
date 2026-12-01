import {THREE, S, U, LAYERS, VIEWS, init, tick, setView, flyTo, setCut, moveCut, applyVis, pickAt, get, setAorticOpen, defaultDist} from './core.js';
import {Engine, Monitor, RHYTHMS, LEADS, ST_SETS, draw12, PACED} from './rhythm.js';
import {RX, DX} from './explain.js';
import {SCEN, GROUPS} from './scen.js';
import * as EX from './extras.js';
import * as DV2 from './devices2.js';
import * as FLOW from './flow.js';
import {MEDS, MED_GROUPS, applyMeds, rhythmEffect} from './meds.js';
import {IMG} from './images.js';
import {STUDY} from './study.js';

const $ = s => document.querySelector(s), el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c)); return e; };
const eng = new Engine();
let still = false, mon, playing = true, speed = 1, labelsOn = true, cur = null, curTx = -1, seqTimer = null;
const DESC = {
  wall:'The myocardium. The left ventricle wall is about three times thicker than the right because it pumps against systemic pressure.',
  'Tricuspid valve':'Three leaflets between the right atrium and right ventricle, held by chordae to the papillary muscles.',
  'Mitral valve':'Two leaflets (anterior and posterior) between the left atrium and left ventricle.',
  'Pulmonary valve':'Three semilunar cusps at the outflow of the right ventricle.',
  'Aortic valve cusp (drawn)':'Three semilunar cusps (right, left and non-coronary). The coronary arteries arise from the sinuses just above the right and left cusps. Drawn: the source dataset has no aortic valve.',
  'Left anterior descending artery (LAD)':'Runs down the anterior interventricular groove. Supplies the anterior LV wall, the front two-thirds of the septum and usually the apex. Proximal occlusion is the "widow-maker".',
  'Circumflex artery (LCx)':'Runs in the left AV groove. Supplies the lateral and posterior LV wall; in about 10% of people it is dominant and gives the PDA.',
  'Right coronary artery (RCA)':'Runs in the right AV groove. Supplies the RV, the SA node (about 60%) and the AV node (about 85 to 90%), and usually the PDA (right-dominant).',
  'Left main coronary artery':'Short trunk from the left aortic sinus that splits into the LAD and circumflex. Left main disease puts most of the LV at risk.',
  'Posterior descending artery (PDA)':'Runs in the posterior interventricular groove; supplies the inferior wall and back third of the septum.',
  'Coronary sinus':'Collects most cardiac venous blood and drains into the right atrium. Pacemaker leads for CRT pass through it to reach the LV.',
  'Superior vena cava':'Returns blood from the head, neck and arms. A central line tip should sit at the cavoatrial junction.',
  'Inferior vena cava':'Returns blood from the lower body. Its size and collapse on ultrasound help judge volume status.',
  'Pulmonary trunk and arteries':'Carry deoxygenated blood from the RV to the lungs. A PA catheter floats through here to the wedge position.',
  'Pulmonary veins':'Four veins carry oxygenated blood from the lungs to the left atrium. A common source of AF triggers.',
  'Ascending aorta':'Rises from the aortic valve. Type A dissections start here and are a surgical emergency.',
  'Aortic arch':'Gives off the brachiocephalic, left common carotid and left subclavian arteries.',
  'Descending aorta':'Runs down behind the heart. An IABP sits here, its tip just below the left subclavian artery.',
  'Pericardium (fitted)':'Two-layer sac around the heart. Normally 15 to 50 mL of fluid; rapid accumulation of even 100 to 200 mL can cause tamponade. Fitted to this heart for the simulator.',
};
const RINFO = {
  nsr:['Regular, rate 60 to 100, a P before every QRS, PR 0.12 to 0.20 s, QRS under 0.12 s.', 'None.'],
  sbrady:['Sinus rhythm under 60.', 'Treat only if symptomatic: atropine 1 mg (repeat to 3 mg), then pacing or dopamine/epinephrine infusion.'],
  stach:['Sinus rhythm over 100, rarely over 150 at rest.', 'Treat the cause: pain, fever, hypovolaemia, hypoxia, anaemia, PE, sepsis.'],
  af:['Irregularly irregular, no P waves, fibrillatory baseline.', 'Rate or rhythm control, anticoagulation by CHA₂DS₂-VASc; synchronised cardioversion if unstable.'],
  flutter:['Sawtooth flutter waves about 300/min, often 2:1 block giving a ventricular rate near 150.', 'Rate control, cardioversion (often needs less energy), ablation; anticoagulate as for AF.'],
  svt:['Regular narrow complex 150 to 250, P waves hidden.', 'Vagal manoeuvres, adenosine 6 mg then 12 mg rapid push, synchronised cardioversion if unstable.'],
  junc:['Narrow QRS 40 to 60 with absent or inverted P waves (AV junction is the pacemaker).', 'Look for digoxin toxicity, ischaemia, sick sinus; atropine or pacing if symptomatic.'],
  avb1:['PR over 0.20 s, every P conducted.', 'Usually none; watch for progression.'],
  mob1:['PR lengthens until a P is dropped, then resets (Wenckebach). Usually at the AV node.', 'Often benign; atropine if symptomatic.'],
  mob2:['Constant PR with sudden dropped QRS. Below the AV node; can progress to complete block.', 'Pacing (transcutaneous then transvenous); atropine is unreliable.'],
  chb:['P waves and QRS complexes unrelated; slow escape rhythm.', 'Pacing; atropine, dopamine or epinephrine as a bridge.'],
  pvc:['Early wide beat without a P, followed by a compensatory pause.', 'Check potassium, magnesium, ischaemia, caffeine and stimulants; usually no drug needed.'],
  vt:['Wide regular tachycardia over 120, AV dissociation.', 'Pulse and stable: amiodarone. Unstable: synchronised cardioversion. Pulseless: defibrillate and CPR.'],
  tdp:['Polymorphic VT twisting around the baseline, long QT.', 'Magnesium 2 g IV, defibrillate if pulseless, stop QT-prolonging drugs.'],
  vf:['Chaotic, no organised QRS, no pulse.', 'CPR and immediate defibrillation, epinephrine, amiodarone or lidocaine.'],
  asys:['Flat line. Confirm in two leads and check gain and connections.', 'CPR, epinephrine every 3 to 5 min, find reversible causes. Do not shock.'],
  pea:['Organised electrical activity without a pulse.', 'CPR, epinephrine, treat the cause (Hs and Ts).'],
  vpace:['Pacing spike then wide QRS (ventricular pacing).', 'Check capture and sensing; pulse with every paced beat.'],
  vpacefail:['Spikes without a following QRS: failure to capture.', 'Increase output, check leads and position, transcutaneous backup.'],
  apace:['Atrial spike, then a P wave, then a narrow QRS through the normal conduction system.', 'Usually none; check sensing and capture.'],
  ddd:['Atrial spike and P wave, a set AV delay, then a ventricular spike and wide QRS.', 'Check both atrial and ventricular capture.'],
  biv:['Paced QRS often positive in V1 and negative in lead I; narrower than RV pacing alone.', 'Keep biventricular pacing over 90 to 98%; loss of LV capture widens the QRS.'],
  undersense:['Spikes appear regardless of the patient\'s own beats, some on the T wave.', 'Increase sensitivity (lower mV setting), check the lead; magnet makes it pace asynchronously.'],
  tcp:['Large pacing artefact, then a wide QRS with a broad T wave after each spike.', 'Confirm a pulse at the paced rate (femoral); analgesia and sedation; arrange transvenous pacing.'],
};

// ---------------------------------------------------------------- boot
function showErr(msg) {
  let b = document.getElementById('errbar');
  if (!b) { b = el('div', {id:'errbar', style:'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#3a1212;border:1px solid #ef5a46;color:#ffe;padding:10px 12px;border-radius:10px;font-size:14px'}); document.body.append(b); }
  b.textContent = 'Something went wrong: ' + msg + ' (a screenshot of this message helps fix it)';
}
window.addEventListener('error', e => showErr(e.message || String(e.error)));
window.addEventListener('unhandledrejection', e => showErr(String(e.reason?.message || e.reason)));
import('./core.js').then(m => m.on('error', showErr));
(async () => {
  try {
    await init($('#stage'), f => $('#lbar').style.width = (f * 100).toFixed(0) + '%');
  } catch (e) { $('#load').innerHTML = '<div>Could not load the 3D heart: ' + e.message + '</div>'; console.error(e); return; }
  EX.build(); DV2.build(); DV2.buildSurgery(); FLOW.build(); decorateDevices();
  $('#load').remove();
  mon = new Monitor($('#mon'), eng);
  buildViews(); buildTools(); buildCases(); buildRhythms(); buildExplore(); buildMeds(); buildDevices(); buildAbout();
  LEADS.forEach(l => $('#lead').append(el('option', {value:l}, l))); $('#lead').value = 'II';
  $('#lead').onchange = () => { mon.lead = $('#lead').value; mon.resize(); };
  $('#b12').onclick = open12; $('#m12 .x').onclick = () => $('#m12').classList.remove('on'); $('#m12').onclick = e => { if (e.target.id === 'm12') $('#m12').classList.remove('on'); };
  document.querySelectorAll('.tab').forEach(t => t.onclick = () => { document.querySelectorAll('.tab').forEach(x => x.setAttribute('aria-selected', x === t)); document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t.dataset.p)); });
  setupPick();
  const q = new URLSearchParams(location.search);
  loadCase(q.get('case') || 'normal', true);
  if (q.get('tx')) applyTx(+q.get('tx'));
  if (q.get('view')) goView(q.get('view'));
  if (q.get('see')) toggleSee(true);
  if (q.get('dev') === 'pa') { setPAfrac(+(q.get('pos') || 0.6)); }
  if (q.get('tab')) document.querySelector(`.tab[data-p=${q.get('tab')}]`)?.click();
  if (q.get('noanim')) playing = false;
  document.title = document.title; window.__ready = true;
  let last = performance.now(), mt = 0; still = !!q.get('still');
  const loop = now => {
    if (still) { requestAnimationFrame(loop); return; }
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    if (playing) { eng.step(dt * speed); U.uT.value = eng.t; }
    frame(playing ? dt * speed : 0, dt);
    mt += dt; if (mt > 0.5) { mt = 0; mon.measure(); }
    requestAnimationFrame(loop);
  };
  mon.measure(); requestAnimationFrame(loop);
  window.__ex = EX; window.__sim = {restore, shock, FLOW, get, applyVis, eng, S, U, loadCase, applyTx, goView, setPAfrac, toggleSee, step:n => { for (let i = 0; i < n; i++) { eng.step(1 / 60); U.uT.value = eng.t; mon.draw(1 / 60); } mon.measure(); mon.draw(0); still = false; frame(0, 1); still = true; }};
})();

// smooth transitions of the visible disease state
const T = {inf:[0,0,0,0], kin:[1,1,1,1], dil:[0,0,0,0], eff:0, col:0, rvd:0, sept:0, qa:0, qv:0, swing:0, pe:0};
let target = JSON.parse(JSON.stringify(T));
function frame(sdt, dt) {
  const k = Math.min(1, dt * 2.2);
  const lerp = (a, b) => a + (b - a) * k;
  for (const key of Object.keys(T)) T[key] = Array.isArray(T[key]) ? T[key].map((v, i) => lerp(v, target[key][i])) : lerp(T[key], target[key]);
  U.uInf.value.set(...T.inf); U.uKin.value.set(...T.kin); U.uDil.value.set(...T.dil);
  U.uEff.value = T.eff; U.uCol.value = T.col; U.uRVd.value = T.rvd; U.uSept.value = T.sept; U.uQA.value = T.qa; U.uQV.value = T.qv;
  const m = eng.mech(eng.t); m.sys = m.open > 0;
  U.uA.value = eng.rhythm === 'af' ? 0 : m.A; U.uV.value = m.V;
  const hr = Math.max(eng.hr, 30);
  U.uSwing.value.set(Math.sin(Math.PI * eng.t * hr / 60) * 0.4 * T.swing, 0, Math.cos(Math.PI * eng.t * hr / 60) * 0.15 * T.swing);
  if (Math.abs((S.aortic.last ?? -1) - m.open) > 0.03) { setAorticOpen(m.open); S.aortic.last = m.open; }
  // AV valves: open in diastole, shut as the ventricles start to contract; semilunar valves open during ejection
  U.uAVo.value = ['vf'].includes(eng.rhythm) ? 0.5 : Math.max(0, Math.min(1, 1 - m.V * 3.2)); U.uSLo.value = m.open * (1 - 0.6 * (S.aortic.stenosis || 0) * 0);
  const vv = lastState?.vis || {}; U.uMRg.value = (vv.mr || eng.mods.mr) ? 0.45 : 0; U.uTRg.value = eng.mods.tr ? 0.4 : 0;
  if (FLOW.isOn()) phaseHud(m);
  EX.update(eng, eng.t, m); pacingFrame(eng.t); ghostFrame();
  if (FLOW.isOn()) { const v = lastState?.vis || {}, ci = eng.vit.ci ?? 2.8; FLOW.update(sdt, m, {stroke:Math.max(0.2, Math.min(1.2, ci / 2.8)), mr:!!(v.mr || eng.mods.mr), vsd:!!v.vsd, still:['vf', 'asys', 'pea'].includes(eng.rhythm)}); }
  tick(dt);
  EX.drawLabels(labelsOn);
  if (mon) mon.draw(sdt);
}

// ---------------------------------------------------------------- views and cutaways
function cutDefs() {
  const L = k => new THREE.Vector3(...S.lmk[k]), apex = L('apex'), mv = L('aL'), tv = L('aR'), av = L('AV'), avc = L('avc');
  const ax = avc.clone().sub(apex).normalize();
  const planeThrough = (a, b, c, wantCam) => { const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); if (n.dot(wantCam) > 0) n.negate(); return {n, p:a.clone().add(b).add(c).divideScalar(3)}; };
  return {
    '4ch':Object.assign(planeThrough(apex, mv, tv, new THREE.Vector3(0.2, -0.5, 1)), {label:'Four-chamber', tip:'All four chambers, both AV valves and the septa, like the apical four-chamber echo view.'}),
    lax:Object.assign(planeThrough(apex, mv, av, new THREE.Vector3(1, 0.1, 0.3)), {label:'Long axis (LVOT)', tip:'LV inflow and outflow: mitral valve, LV outflow tract and aortic valve, like the parasternal long-axis view.'}),
    sax:{n:ax.clone().negate(), p:apex.clone().lerp(avc, 0.5), label:'Short axis', tip:'A ring of LV muscle with the papillary muscles, and the crescent-shaped RV beside it. Slide to move from base to apex.'},
    valve:{n:L('avn').negate(), p:avc.clone().addScaledVector(L('avn'), 0.7), label:'Valve plane', tip:'The atria removed: look down on the tricuspid and mitral valves from above.'},
    open:{n:new THREE.Vector3(0, 0, -1), p:new THREE.Vector3(0, 0, 0.9), label:'Open front', tip:'A coronal cut through the front of the heart.'},
    axial:{n:new THREE.Vector3(0, 1, 0), p:new THREE.Vector3(0, -0.6, 0), label:'CT axial', tip:'A horizontal slice seen from the feet, as on CT. Slide to scroll up and down.'},
  };
}
function buildViews() {
  const box = $('#views');
  for (const [k, v] of Object.entries(VIEWS)) if (!v.hidden) box.append(el('button', {class:'btn', 'data-v':k, on:{click:() => goView(k)}}, v.label));
  const cb = $('#cuts'); const cd = cutDefs();
  for (const [k, v] of Object.entries(cd)) cb.append(el('button', {class:'btn', 'data-v':k, title:v.tip, on:{click:() => goView(k)}}, v.label));
  cb.append(el('button', {class:'btn', on:{click:() => goView('front')}}, 'Close cut'));
  $('#cutd').oninput = () => { const v = +$('#cutd').value; moveCut(S.cut.base - v); };
}
let curView = 'front';
function goView(k) {
  curView = k;
  document.querySelectorAll('#views .btn,#cuts .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k));
  const cd = cutDefs()[k];
  if (!cd) { setCut(false); $('#cutrow').classList.remove('on'); setView(k); chip(); return; }
  const d = -cd.n.dot(cd.p); S.cut.base = d; setCut(true, cd.n, d, cd.label);
  $('#cutd').value = 0; $('#cutname').textContent = cd.label + ' depth'; $('#cutrow').classList.add('on');
  const camDir = cd.n.clone().negate(); if (k === 'axial') camDir.set(0, -1, 0.02);
  const centre = cd.p.clone().addScaledVector(cd.n, -cd.n.dot(cd.p) - d);
  flyTo(centre, camDir, defaultDist() * ({sax:0.62, valve:0.85, axial:0.9}[k] || 1.0));
  chip(cd.tip);
}
function chip(extra) { const c = cur ? cur.title : ''; $('#chip').textContent = c + (extra ? ' · ' + extra.split('.')[0] : ''); }

// ---------------------------------------------------------------- tool row
function buildTools() {
  const box = $('#tools');
  const play = el('button', {class:'btn', 'aria-pressed':'true', on:{click:() => { playing = !playing; play.setAttribute('aria-pressed', playing); play.textContent = playing ? 'Beating' : 'Paused'; }}}, 'Beating');
  const sp = el('select', {'aria-label':'Speed', class:'btn', on:{change:e => speed = +e.target.value}}, el('option', {value:1}, 'Real time'), el('option', {value:0.5}, 'Half speed'), el('option', {value:0.2}, 'Slow motion'));
  const see = el('button', {class:'btn', id:'bsee', 'aria-pressed':'false', title:'Make the heart muscle glassy so you can see the valves, conduction system and devices inside', on:{click:() => toggleSee()}}, 'See-through');
  const lab = el('button', {class:'btn', 'aria-pressed':'true', on:{click:() => { labelsOn = !labelsOn; lab.setAttribute('aria-pressed', labelsOn); }}}, 'Labels');
  const tc = el('button', {class:'btn', 'aria-pressed':'false', title:'Colour each chamber and use red/blue for oxygenated and deoxygenated vessels', on:{click:() => { S.teach = !S.teach; tc.setAttribute('aria-pressed', S.teach); applyVis(); }}}, 'Teaching colours');
  const fw = el('button', {class:'btn', 'aria-pressed':'false', on:{click:() => { const f = document.body.classList.toggle('full'); fw.setAttribute('aria-pressed', f); fw.textContent = f ? 'Exit full window' : 'Full window'; setTimeout(() => window.dispatchEvent(new Event('resize')), 50); }}}, 'Full window');
  const fl = el('button', {class:'btn', id:'bflow', 'aria-pressed':'false', title:'Show blood cells moving through the chambers and valves: blue is deoxygenated, red is oxygenated', on:{click:() => setFlow(!FLOW.isOn())}}, 'Blood flow');
  const rs = el('button', {class:'btn', id:'brestore', title:'Back to a healthy heart: clears the case, cuts, devices and highlights', on:{click:() => restore()}}, 'Restore normal heart');
  const dm = el('button', {class:'btn', id:'bdev', title:'Quick menu for pacemakers, lines, drains and pumps', on:{click:() => { const m = $('#devmenu') || buildDevMenu(); m.classList.toggle('on'); const d = new Set([...(lastState?.dev || []), ...devShown]); if (paOn) d.add('pa'); m.querySelectorAll('[data-dev]').forEach(b => b.setAttribute('aria-pressed', d.has(b.dataset.dev))); }}}, 'Devices ▾');
  box.append(rs, dm, play, sp, fl, see, lab, tc, fw);
  window.__ui = {play, sp, lab};
}
function phaseHud(m) {
  let h = $('#phase'); if (!h) { h = el('div', {id:'phase'}); $('#stage').append(h); }
  const sys = m.V > 0.3, ej = m.open > 0.05, A = U.uAVo.value > 0.5;
  const ph = ej ? 'Systole: ejection' : sys ? 'Systole: isovolumic contraction' : m.A > 0.2 ? 'Diastole: atrial kick' : 'Diastole: filling';
  h.innerHTML = `<b>${ph}</b><br><span class="${A ? 'op' : 'cl'}">Tricuspid and mitral ${A ? 'OPEN' : 'closed'}</span><br><span class="${ej ? 'op' : 'cl'}">Pulmonary and aortic ${ej ? 'OPEN' : 'closed'}</span>`;
}
function showAllDev(list) { EX.showDev(list); DV2.show(list); }
function setFlow(on, quiet) { FLOW.setOn(on); $('#bflow').setAttribute('aria-pressed', on); if (on && !S.see) toggleSee(true); const h = $('#phase'); if (h) h.style.display = on ? '' : 'none';
  if (on && !quiet) explain({title:'Blood flow', what:'Blue cells carry deoxygenated blood from the venae cavae through the right atrium, across the tricuspid valve into the right ventricle and out through the pulmonary valve to the lungs. Red cells return from the lungs through the pulmonary veins into the left atrium, across the mitral valve into the left ventricle and out through the aortic valve. Valves open passively when the pressure behind them is higher and snap shut when it reverses.', look:['Diastole: the tricuspid and mitral valves swing open into the ventricles and blood pours in; the atrial kick tops up filling at the end', 'Systole: the AV valves slam shut (S1), then the pulmonary and aortic valves open and blood is ejected', 'End of ejection: the semilunar valves close (S2)', 'The box in the corner of the heart view shows the phase and which valves are open'], sugg:{view:'4ch', see:false, slow:true, label:'four-chamber cut at half speed'}}); }
function restore() {
  clearTimeout(seqTimer); paOn = false; mon.paMode = null; const pw = $('#pawhere'); if (pw) pw.textContent = '';
  S.hidden.clear(); S.iso = null; S.picked = null; $('#pick').style.display = 'none';
  document.querySelectorAll('#p-exp [data-k="none"]').forEach(b => b.click());
  document.querySelectorAll('#p-dev [data-dev]').forEach(b => b.setAttribute('aria-pressed', 'false')); devShown.clear();
  const u = window.__ui; speed = 1; u.sp.value = 1; playing = true; u.play.setAttribute('aria-pressed', true); u.play.textContent = 'Beating';
  setFlow(false); S.layer.cond = false; loadCase('normal'); toggleSee(false); goView('front');
  document.querySelectorAll('#p-rhy .rl .btn').forEach(b => b.setAttribute('aria-pressed', 'false')); const ri = $('#rinfo'); if (ri) ri.textContent = '';
  const sm = $('#shockmsg'); if (sm) sm.textContent = '';
}
function toggleSee(on) { S.see = on ?? !S.see; $('#bsee').setAttribute('aria-pressed', S.see); applyVis(); }

// ---------------------------------------------------------------- cases
function buildCases() {
  const p = $('#p-cases');
  const sel = el('select', {'aria-label':'Choose a case', id:'csel'});
  for (const g of GROUPS) { const og = el('optgroup', {label:g}); SCEN.filter(s => s.g === g).forEach(s => og.append(el('option', {value:s.id}, s.title))); sel.append(og); }
  sel.onchange = () => loadCase(sel.value);
  p.append(sel, el('div', {id:'cbody'}));
}
function loadCase(id, first) {
  const sc = SCEN.find(s => s.id === id) || SCEN[0]; cur = sc; curTx = -1; $('#csel').value = sc.id;
  clearTimeout(seqTimer);
  applyState(stateOf(sc, -1), true);
  const b = $('#cbody'); b.innerHTML = '';
  b.append(el('h2', {}, sc.title), el('p', {class:'sum'}, sc.sum));
  const im = IMG[sc.id];
  if (im) { const img = el('img', {src:im.src, alt:im.cap, loading:'lazy', on:{click:() => fig.classList.toggle('zoom')}});
    const fig = el('figure', {class:'cimg'}, img, el('figcaption', {}, el('b', {}, im.cap), el('br'), 'Real image: ', el('a', {href:im.page, target:'_blank', rel:'noopener'}, im.credit), ' (Wikimedia Commons). Tap to enlarge.'));
    b.append(fig); }
  if (sc.tx?.length) {
    b.append(el('h3', {}, 'Treat'));
    const row = el('div', {class:'tx'});
    row.append(el('button', {class:'btn', 'data-tx':'-1', 'aria-pressed':'true', on:{click:() => applyTx(-1)}}, 'Before treatment'));
    sc.tx.forEach((t, i) => row.append(el('button', {class:'btn', 'data-tx':i, 'aria-pressed':'false', on:{click:() => applyTx(i)}}, t.label)));
    b.append(row, el('div', {class:'note', id:'txnote'}));
  }
  b.append(el('h3', {}, 'Monitor and haemodynamics'), el('table', {class:'hd', id:'hd'}));
  b.append(el('h3', {}, 'Key findings'), el('ul', {}, sc.find.map(f => el('li', {}, f))));
  b.append(el('h3', {}, 'Management'), el('ul', {}, sc.mgmt.map(f => el('li', {}, f))));
  if (sc.watch?.length) b.append(el('h3', {}, 'Watch for'), el('ul', {class:'watch'}, sc.watch.map(f => el('li', {}, f))));
  const sd = STUDY[sc.id];
  if (sd?.course?.length) {
    b.append(el('h3', {}, 'How it progresses over time'));
    const ol = el('ol', {class:'course'});
    sd.course.forEach((c, i) => { const li = el('li', {}, el('b', {class:'when'}, c.when), el('span', {}, ' ' + c.text));
      if (c.set) li.append(el('button', {class:'btn sm', 'data-stage':i, on:{click:() => showStage(i)}}, '▶ Show this stage'));
      ol.append(li); });
    b.append(ol);
  }
  if (sd?.use?.length || sd?.avoid?.length) {
    b.append(el('h3', {}, 'Drug choices: when to use and when not to'));
    const g = el('div', {class:'drugs'});
    if (sd.use?.length) g.append(el('div', {class:'use'}, el('h4', {}, '✓ Use'), el('ul', {}, sd.use.map(f => el('li', {}, f)))));
    if (sd.avoid?.length) g.append(el('div', {class:'avoid'}, el('h4', {}, '✗ Avoid or use with care'), el('ul', {}, sd.avoid.map(f => el('li', {}, f)))));
    b.append(g);
  }
  b.append(el('p', {class:'small'}, 'Doses and thresholds are typical adult values from current US guidelines (ACC/AHA, AHA ACLS, Surviving Sepsis). Always follow your local protocols.'));
  hdTable();
  if (!first || !new URLSearchParams(location.search).get('view')) goView(sc.view || 'front');
  if (sc.flow) setFlow(true, true);
  if (!first) explain({title:sc.title, what:sc.sum, look:sc.find.slice(0, 3), tip:sc.tx?.length ? 'Try the treatments under Treat and watch what changes.' : '', sugg:{view:sc.view || 'front', see:!!sc.see, flow:!!sc.flow, label:'Case view'}});
}
function showStage(i) {
  const c = STUDY[cur.id].course[i]; curTx = -1; clearTimeout(seqTimer);
  document.querySelectorAll('#cbody .tx .btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
  document.querySelectorAll('#cbody .course .btn').forEach(b => b.setAttribute('aria-pressed', +b.dataset.stage === i));
  const st = stateOf(cur, -1, c.set); applyState(st); hdTable(st);
  explain({title:cur.title + ': ' + c.when, what:c.text, sugg:null});
}
function stateOf(sc, i, extra) {
  const st = {see:sc.see, hide:sc.hide, rhythm:sc.rhythm, hr:sc.hr ?? RHYTHMS[sc.rhythm].hr, vit:Object.assign({}, sc.vit), st:sc.st || null, mods:Object.assign({}, sc.mods || {}), vis:JSON.parse(JSON.stringify(sc.vis || {})), dev:[...(sc.dev || [])], lead:sc.lead || 'II', layers:sc.layers || {}, show:sc.show || {}};
  if (i >= 0) { const s = sc.tx[i].set; for (const [k, v] of Object.entries(s)) {
    if (k === 'vit') Object.assign(st.vit, v); else if (k === 'vis') Object.assign(st.vis, v); else if (k === 'dev') st.dev = [...st.dev, ...v]; else st[k] = v; } }
  if (extra) for (const [k, v] of Object.entries(extra)) {
    if (k === 'vit') Object.assign(st.vit, v); else if (k === 'vis') Object.assign(st.vis, v); else if (k === 'mods') Object.assign(st.mods, v); else if (k === 'dev') st.dev = [...st.dev, ...v]; else st[k] = v;
    if (k === 'rhythm' && extra.hr === undefined) st.hr = RHYTHMS[v]?.hr ?? st.hr; }
  return st;
}
function applyTx(i) {
  if (!cur?.tx) return; curTx = i;
  document.querySelectorAll('#cbody .tx .btn').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tx === i));
  $('#txnote').textContent = i >= 0 ? cur.tx[i].note : '';
  if (i >= 0) explain({title:cur.tx[i].label, what:cur.tx[i].note, sugg:null});
  const st = stateOf(cur, i); clearTimeout(seqTimer);
  if (i >= 0 && cur.tx[i].shock) { shockFire(); setTimeout(() => { applyState(st); hdTable(st); }, 1200 / speed); return; }
  const seq = i >= 0 ? cur.tx[i].seq : null;
  if (seq) { let k = 0; const run = () => { const s = seq[k]; if (k < seq.length - 1) { eng.set({rhythm:s.rhythm, hr:s.hr ?? RHYTHMS[s.rhythm].hr}); seqTimer = setTimeout(() => { k++; run(); }, s.t * 1000 / speed); } else applyState(st); }; applyState(st, false, true); run(); }
  else applyState(st);
  hdTable(st);
}
let lastState = null;
function applyState(st, first, keepRhythm) {
  lastState = st; clearMeds(true);
  if (!keepRhythm) eng.set({rhythm:st.rhythm, hr:st.hr, st:st.st ? ST_SETS[st.st] : {}, mods:st.mods, prefill:first}); else { eng.st = st.st ? ST_SETS[st.st] : {}; eng.mods = st.mods; }
  eng.setVitals(st.vit);
  eng.dev = {iabp:st.dev.includes('iabp'), impella:st.dev.includes('impella')};
  const v = st.vis, ter = o => [0, o?.lad ?? 0, o?.lcx ?? 0, o?.rca ?? 0];
  target.inf = ter(v.inf); target.kin = [1, v.kin?.lad ?? 1, v.kin?.lcx ?? 1, v.kin?.rca ?? 1]; target.dil = v.dil || [0, 0, 0, 0];
  target.eff = v.eff || 0; target.col = v.col || 0; target.rvd = v.rvd || 0; target.sept = v.sept || 0; target.qa = v.qa || 0; target.qv = v.qv || 0; target.swing = v.swing || 0;
  S.aortic.stenosis = v.sten || 0; const avx = S.meshes.find(m => m.userData.cat === 'avx'); if (avx) avx.material.color.setHex(v.sten ? 0xb9ad98 : 0xeadcc4);
  // effusion: show the pericardium filled with straw-coloured fluid
  const peri = S.meshes.find(m => m.userData.cat === 'peri'); if (peri) { peri.userData.forceShow = (v.eff || 0) > 0.1; peri.material.color.setHex(v.eff > 0.1 ? 0xe8cf86 : 0xe9d9b0); }
  if (st.layers) for (const [k, on] of Object.entries(st.layers)) S.layer[k] = on;
  EX.showVis(v); showAllDev(st.dev.concat(paOn ? ['pa'] : []));
  if (st.show?.cond) { S.layer.cond = true; }
  EX.showCond(S.layer.cond);
  S.hidden = new Set(st.hide || []);
  if (st.see !== undefined) toggleSee(st.see); else applyVis();
  syncLayerUI();
  mon.lead = st.lead; $('#lead').value = st.lead; mon.paMode = paOn ? paMode : null; mon.resize();
  if (first) for (const key of Object.keys(T)) T[key] = JSON.parse(JSON.stringify(target[key]));
  chip();
}
function hdTable(st) {
  st = st || lastState; if (!st) return; const v = medVit || st.vit, t = $('#hd'); if (!t) return;
  const map = v.sbp && v.dbp ? Math.round((v.sbp + 2 * v.dbp) / 3) : 0;
  const rows = [['Heart rate', v.hr || '0', '60-100', v.hr > 100 ? 'hi' : v.hr < 60 ? 'lo' : ''], ['Blood pressure (MAP)', `${v.sbp}/${v.dbp} (${map})`, 'MAP 65+', map < 65 ? 'lo' : ''],
    ['SpO₂', v.spo2 + '%', '94-100', v.spo2 < 92 ? 'lo' : ''], ['CVP / RAP', v.cvp, '2-8', v.cvp > 10 ? 'hi' : v.cvp < 2 ? 'lo' : ''],
    ['PA pressure', `${v.pas}/${v.pad}`, '15-30/4-12', v.pas > 30 ? 'hi' : ''], ['PAOP (wedge)', v.paop, '6-12', v.paop > 15 ? 'hi' : v.paop < 6 ? 'lo' : ''],
    ['Cardiac output', v.co ?? '', '4-8 L/min', v.co < 4 ? 'lo' : v.co > 8 ? 'hi' : ''], ['Cardiac index', v.ci, '2.5-4', v.ci < 2.2 ? 'lo' : v.ci > 4 ? 'hi' : ''],
    ['SVR', v.svr ?? '', '800-1200', v.svr > 1300 ? 'hi' : v.svr < 800 ? 'lo' : ''], ['SvO₂', (v.svo2 ?? '') + '%', '60-75', v.svo2 < 60 ? 'lo' : v.svo2 > 78 ? 'hi' : '']];
  t.innerHTML = ''; rows.forEach(r => t.append(el('tr', {}, el('td', {}, r[0]), el('td', {class:r[3]}, String(r[1])), el('td', {}, r[2]))));
}

// ---------------------------------------------------------------- rhythms
function buildRhythms() {
  const p = $('#p-rhy');
  p.append(el('p', {class:'small'}, 'Pick a rhythm to run on the monitor and the 3D heart. Turn on the conduction system and See-through to watch the impulse travel.'));
  const info = el('div', {class:'note', id:'rinfo'});
  const list = el('div', {class:'rl'});
  for (const [k, r] of Object.entries(RHYTHMS)) list.append(el('button', {class:'btn', 'data-r':k, on:{click:() => {
    eng.set({rhythm:k, hr:r.hr, st:{}, mods:k === 'pea' ? {} : {}});
    const vit = {hr:r.hr, sbp:118, dbp:72, ci:2.9};
    if (['vf', 'asys', 'pea', 'tdp'].includes(k)) Object.assign(vit, {sbp:20, dbp:10}); if (k === 'chb') Object.assign(vit, {sbp:88, dbp:52}); if (k === 'vt') Object.assign(vit, {sbp:88, dbp:60});
    eng.setVitals(vit);
    target.qv = k === 'vf' ? 1 : k === 'tdp' ? 0.6 : 0; target.qa = k === 'af' || k === 'vf' ? 1 : 0;
    list.querySelectorAll('.btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === k));
    info.innerHTML = `<b>${r.name}</b><br>${RINFO[k][0]}<br><span class="small">Treatment: ${RINFO[k][1]}</span>`;
    const x = RX[k]; if (x?.dev) showDevice(x.dev, true);
    if (x) explain({title:r.name, what:x.what, look:x.look, tip:'Treatment: ' + RINFO[k][1], sugg:x});
  }}}, r.name));
  const cond = el('label', {class:'chk'}, el('input', {type:'checkbox', id:'rcond', on:{change:e => { S.layer.cond = e.target.checked; EX.showCond(S.layer.cond); if (e.target.checked && !S.see) toggleSee(true); syncLayerUI(); }}}), 'Show the conduction system');
  p.append(cond, info);
  buildShock(p);
  p.append(el('h3', {}, 'Rhythms'), list);
}

// ---------------------------------------------------------------- explore
function buildExplore() {
  const p = $('#p-exp');
  p.append(el('h2', {}, 'Explore the anatomy'), el('p', {class:'small'}, 'Drag to turn, pinch or scroll to zoom, tap any structure to name it. Use the Cut buttons under the heart for slices.'));
  p.append(el('h3', {}, 'Layers'));
  for (const l of LAYERS) p.append(el('label', {class:'chk'}, el('input', {type:'checkbox', 'data-l':l.id, on:{change:e => { S.layer[l.id] = e.target.checked; if (l.id === 'cond') EX.showCond(e.target.checked); if (l.id === 'dev' && lastState) { EX.showVis(lastState.vis); showAllDev(lastState.dev.concat(paOn ? ['pa'] : [])); } applyVis(); }}}), l.name));
  p.append(el('h3', {}, 'Highlight'));
  const hl = el('div', {class:'bar'});
  const setHL = k => { U.uHiCh.value.set(...(k === 'ch' ? [1,1,1,1] : [0,0,0,0])); U.uHiTe.value.set(...(k === 'te' ? [0,1,1,1] : [0,0,0,0])); hl.querySelectorAll('.btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $('#lg-ch').hidden = k !== 'ch'; $('#lg-te').hidden = k !== 'te'; };
  [['none', 'Off'], ['ch', 'Chambers'], ['te', 'Coronary territories']].forEach(([k, t]) => hl.append(el('button', {class:'btn', 'data-k':k, on:{click:() => setHL(k)}}, t)));
  p.append(hl,
    el('div', {class:'legend', id:'lg-ch', hidden:''}, ...[['#f29e4c', 'Right atrium'], ['#4d80f2', 'Right ventricle'], ['#f2e059', 'Left atrium'], ['#eb4d4d', 'Left ventricle']].map(([c, t]) => el('span', {}, el('i', {style:'background:' + c}), t))),
    el('div', {class:'legend', id:'lg-te', hidden:''}, ...[['#40d973', 'LAD'], ['#ffa626', 'Circumflex'], ['#5973ff', 'Right coronary']].map(([c, t]) => el('span', {}, el('i', {style:'background:' + c}), t))),
    el('p', {class:'small'}, 'Chamber and territory boundaries are estimated from the grooves and coronary arteries of this heart; real territories vary with coronary dominance.'));
  setHL('none');
  p.append(el('h3', {}, 'Selected structure'), el('div', {id:'selinfo', class:'small'}, 'Tap a structure on the heart.'), el('div', {class:'bar', style:'margin-top:6px'},
    el('button', {class:'btn', on:{click:() => { if (S.picked) { S.hidden.add(S.picked); applyVis(); } }}}, 'Hide it'),
    el('button', {class:'btn', on:{click:() => { if (S.picked) { S.iso = new Set([S.picked]); applyVis(); } }}}, 'Show only it'),
    el('button', {class:'btn', on:{click:() => { S.hidden.clear(); S.iso = null; applyVis(); }}}, 'Show all')));
}
function syncLayerUI() { document.querySelectorAll('[data-l]').forEach(i => i.checked = !!S.layer[i.dataset.l]); const rc = $('#rcond'); if (rc) rc.checked = !!S.layer.cond; }

// ---------------------------------------------------------------- devices
let paOn = false, paMode = 'ra';
function setPAfrac(f, infl) {
  paOn = true; const bi = $('#painf'); const inflated = infl ?? (bi ? bi.checked : true);
  paMode = EX.setPA(f, inflated); if (paMode === 'cvc') paMode = 'ra';
  showAllDev((lastState?.dev || []).concat(['pa'])); mon.paMode = paMode; mon.resize();
  const where = {ra:'Right atrium: a, c and v waves, mean 2 to 8 mmHg', rv:'Right ventricle: square systolic peaks, diastolic near zero (15-30 / 0-8). Watch for ectopy as the tip crosses the RV.', pa:'Pulmonary artery: dicrotic notch appears, diastolic pressure steps up (15-30 / 4-12)', wedge:'Wedge (PAOP): balloon occludes a branch, the tip reads left atrial pressure (6 to 12). Deflate after each reading.'}[paMode];
  const w = $('#pawhere'); if (w) w.textContent = where;
  const s = $('#paslide'); if (s) s.value = f;
}
function buildDevices() {
  const p = $('#p-dev');
  p.append(el('h2', {}, 'Pulmonary artery catheter'), el('p', {class:'small'}, 'Advance the catheter from the right internal jugular vein and watch the yellow trace change as the tip passes each chamber. Turn on See-through to follow the tip.'));
  const sl = el('input', {type:'range', id:'paslide', min:0.05, max:1, step:0.005, value:0.05, style:'width:100%;accent-color:#2bc4e0', 'aria-label':'Advance the PA catheter', on:{input:e => setPAfrac(+e.target.value)}});
  p.append(el('div', {class:'bar'}, el('button', {class:'btn', on:{click:() => { setPAfrac(+sl.value || 0.05); if (!S.see) toggleSee(true); }}}, 'Insert and show'), el('button', {class:'btn', on:{click:() => { paOn = false; showAllDev(lastState?.dev || []); mon.paMode = null; mon.resize(); $('#pawhere').textContent = ''; }}}, 'Remove')),
    sl, el('label', {class:'chk'}, el('input', {type:'checkbox', id:'painf', checked:'', on:{change:() => setPAfrac(+sl.value)}}), 'Balloon inflated'), el('div', {class:'note', id:'pawhere'}));
  p.append(el('ul', {}, el('li', {}, 'Typical distances from the right IJ: RA 20 to 25 cm, RV 30 to 35 cm, PA 40 to 45 cm, wedge 45 to 55 cm.'), el('li', {}, 'Never pull back with the balloon inflated; never leave it wedged (pulmonary infarction, PA rupture).'), el('li', {}, 'Read pressures at end-expiration.')));
  const devs = [
    ['cvc', 'Central venous catheter', 'Tip at the cavoatrial junction (lower SVC). Confirm position on chest X-ray before use if placed blind.'],
    ['pacer', 'Transvenous pacing lead', 'Floated to the RV apex. Set rate, output (mA) and sensitivity; check capture with a pulse for every spike.'],
    ['epi', 'Epicardial pacing wires', 'Left on the RA and RV after cardiac surgery and brought out through the skin. Atrial wires usually exit right of the sternum, ventricular wires left. Insulate them when not in use and avoid handling without gloves (microshock).'],
    ['icd', 'ICD and CRT leads', 'An RV lead with a shock coil (the dark segment), and a CRT lead through the coronary sinus to pace the LV wall. A magnet over an ICD suspends shocks but does not change pacing.'],
    ['iabp', 'Intra-aortic balloon pump', 'Tip about 2 cm below the left subclavian artery, above the renal arteries. Inflates at the dicrotic notch (diastole), deflates just before systole: raises coronary perfusion and lowers afterload. Check left radial pulse and urine output for malposition.'],
    ['impella', 'Impella microaxial pump', 'Crosses the aortic valve: inlet in the LV, outlet in the ascending aorta. Unloads the LV. Watch for haemolysis, limb ischaemia and position alarms.'],
    ['ecmo', 'VA-ECMO cannulas', 'Venous blood is drained from the right atrium through a femoral cannula (blue), oxygenated, and pumped back up the aorta (red). Watch for LV distension, limb ischaemia, bleeding, and differential hypoxia (upper body blue while the legs are pink).'],
    ['lvad', 'Left ventricular assist device', 'Continuous-flow pump at the LV apex with an outflow graft to the ascending aorta and a driveline out of the abdomen. Pulses may be absent: measure a mean pressure with a Doppler cuff (aim 70 to 90).'],
    ['tavr', 'Transcatheter aortic valve', 'Stent-mounted tissue valve expanded inside the old calcified valve.'],
    ['cabg', 'Coronary bypass grafts (CABG)', 'The left internal mammary artery (LIMA) is left attached at its origin and sewn to the LAD: about 90% are still open at 10 years. Vein grafts (saphenous) run from the aorta to the RCA and circumflex branches; about half close by 10 years.'],
    ['cpb', 'Cardiopulmonary bypass circuit', 'Venous blood drains from the right atrium to the machine, is oxygenated and returned to the ascending aorta. The cross-clamp isolates the heart, and cold cardioplegia (high potassium) stops it in diastole.'],
    ['swires', 'Sternal wires', 'Steel wires close the sternum after a median sternotomy. Sternal precautions for 6 to 8 weeks: no pushing up from a chair, no lifting over about 5 kg, hug a pillow to cough.'],
    ['chest', 'Mediastinal chest tubes', 'Placed after cardiac surgery, one in front of the heart and one under it. Report more than 200 mL/h for 2 hours, or a sudden stop in a bleeding patient (clot, risk of tamponade). Keep them patent; do not strip routinely.'],
    ['pleural', 'Pleural chest tube', 'Fifth intercostal space, mid-axillary line (the "safe triangle"). Watch for tidaling, bubbling (air leak) and output; keep the drainage system below the chest.'],
    ['pdrain', 'Pericardial drain', 'Pigtail catheter left in after pericardiocentesis. Drain and record output; usually removed when under 25 to 50 mL per day.'],
    ['pads', 'Defibrillator pads', 'Anterolateral: one below the right clavicle, one at the left mid-axillary line over the apex. Anteroposterior is an alternative (often for AF cardioversion). Keep at least 8 cm from a pacemaker or ICD.'],
    ['ppm', 'Permanent pacemaker (dual chamber)', 'Generator under the left collarbone; atrial lead in the right atrial appendage, ventricular lead at the RV apex. Pick a paced rhythm in the Rhythms tab to watch the lead tips fire.'],
  ];
  for (const [k, , d] of devs) DEVTXT[k] = d;
  p.append(el('h2', {style:'margin-top:16px'}, 'Lines, drains and devices'), el('p', {class:'small'}, 'Tap to show or hide. Turn on See-through to see devices inside the heart.'));
  for (const [k, t, d] of devs) p.append(el('div', {style:'margin:8px 0'}, el('button', {class:'btn', 'data-dev':k, 'aria-pressed':'false', on:{click:e => { devShown.has(k) ? devShown.delete(k) : devShown.add(k); e.target.setAttribute('aria-pressed', devShown.has(k)); if (devShown.has(k)) explain({title:t, what:DX[k]?.what || d, sugg:{view:DX[k]?.view || 'front', see:DX[k]?.see ?? true}});
      if (lastState) { lastState.dev = [...new Set([...(lastState.dev || []).filter(x => !devs.find(dd => dd[0] === x) || devShown.has(x)), ...devShown])]; showAllDev(lastState.dev.concat(paOn ? ['pa'] : [])); eng.dev = {iabp:lastState.dev.includes('iabp'), impella:lastState.dev.includes('impella')}; } }}}, t), el('div', {class:'small', style:'margin-top:3px'}, d)));
}
const devShown = new Set();

// ---------------------------------------------------------------- cardioversion and defibrillation
let shockCount = 0;
function buildShock(p) {
  const box = el('div', {id:'shockbox'});
  box.append(el('h2', {style:'margin-top:16px'}, 'Cardioversion and defibrillation'),
    el('p', {class:'small'}, 'Pick a rhythm below (or load a case), choose the energy and whether to synchronise, then shock. White triangles on the ECG mark the R waves the machine will sync to.'));
  const en = el('select', {id:'shockJ', 'aria-label':'Energy', class:'btn'}, ...[50, 75, 100, 120, 150, 200].map(j => el('option', {value:j}, j + ' J')));
  en.value = 120;
  const sync = el('button', {class:'btn', id:'bsync', 'aria-pressed':'false', on:{click:() => { mon.sync = !mon.sync; sync.setAttribute('aria-pressed', mon.sync); sync.textContent = mon.sync ? 'Sync ON' : 'Sync off'; }}}, 'Sync off');
  const go = el('button', {class:'btn', style:'background:#5a1a12;border-color:#ef5a46;color:#fff', on:{click:() => shock(+en.value)}}, 'Shock');
  box.append(el('div', {class:'bar'}, en, sync, go), el('div', {class:'note', id:'shockmsg'}),
    el('ul', {}, el('li', {}, 'Synchronised cardioversion (unstable patient with a pulse): AF 120 to 200 J, flutter and SVT 50 to 100 J, monomorphic VT 100 J. Sedate if time allows.'),
      el('li', {}, 'Defibrillation (no pulse: VF, pulseless VT, torsades): unsynchronised, 120 to 200 J biphasic (or the maximum), then 2 minutes of CPR before a rhythm check.'),
      el('li', {}, 'Not shockable: asystole and PEA. Give CPR and epinephrine, and treat the cause.'),
      el('li', {}, 'Re-enable sync after each cardioversion: most machines turn it off after a shock.')));
  p.append(box);
}
function shockFire() {
  eng.shockAt = eng.t + 0.02; DV2.shockFx(); const k = ++shockCount;
  setTimeout(() => { if (k === shockCount && !(lastState?.dev || []).includes('pads')) DV2.show(lastState?.dev || []); }, 4000);
}
function setRhythm(r, hr, vit, qa = 0, qv = 0) {
  eng.set({rhythm:r, hr, st:{}, mods:{}}); eng.setVitals(Object.assign({hr}, vit)); target.qa = qa; target.qv = qv;
  if (lastState) { lastState.rhythm = r; lastState.vis = Object.assign({}, lastState.vis, {qa, qv}); lastState.vit = Object.assign({}, lastState.vit, {hr}, vit); hdTable(); }
}
function shock(J) {
  const r = eng.rhythm, msg = $('#shockmsg'), syncOn = !!mon.sync, pulseless = (eng.vit.sbp || 0) < 50;
  const say = t => { msg.innerHTML = t; explain({title:'Shock', what:t.replace(/<[^>]+>/g, ''), sugg:null}); };
  const noSync = ['vf', 'tdp'].includes(r) || (r === 'vt' && pulseless);
  const organised = ['af', 'flutter', 'svt', 'vt', 'stach'].includes(r) && !noSync;
  if (['asys', 'pea'].includes(r)) return say('<b>Not shockable.</b> ' + (r === 'asys' ? 'Asystole' : 'PEA') + ': continue CPR, give epinephrine 1 mg every 3 to 5 minutes, and look for reversible causes (Hs and Ts).');
  if (noSync && syncOn) return say('<b>The shock did not fire.</b> In ' + RHYTHMS[r].name + ' there are no reliable R waves to sync to, so the machine waits. Turn sync off and defibrillate.');
  if (!noSync && !organised) return say('<b>Not indicated.</b> ' + RHYTHMS[r].name + ' is not treated with a shock. ' + (['sbrady', 'chb', 'mob2', 'avb1', 'mob1', 'junc', 'vpacefail'].includes(r) ? 'For a symptomatic slow rhythm, use atropine or pacing (pads can pace too).' : ''));
  shockFire();
  setTimeout(() => {
    if (noSync) {
      if (J >= 120) { setRhythm('stach', 112, {sbp:92, dbp:58, spo2:93, ci:2.2}); say('<b>Shock delivered (' + J + ' J).</b> Resume CPR for 2 minutes, then check the rhythm: an organised rhythm with a pulse returned (ROSC). Start post-arrest care: airway, oxygen to 92 to 98%, MAP 65 or more, 12-lead ECG, temperature control.'); }
      else say('<b>Shock delivered (' + J + ' J), no change.</b> Energy below 120 J is usually too low for biphasic defibrillation. Resume CPR and shock again at a higher energy.');
      return;
    }
    if (!syncOn && r !== 'stach') { setRhythm('vf', 0, {sbp:20, dbp:10, spo2:70, ci:0.3}, 1, 1); say('<b>VF induced.</b> An unsynchronised shock in an organised rhythm can land on the T wave (R-on-T) and cause ventricular fibrillation. Always turn sync on for cardioversion. Now: CPR and defibrillate with sync off.'); return; }
    if (r === 'stach') { say('<b>Sinus tachycardia is not shockable.</b> Treat the cause (pain, fever, hypovolaemia, hypoxia, sepsis).'); return; }
    const need = {af:120, flutter:50, svt:50, vt:100}[r];
    if (J >= need) { setRhythm('nsr', 82, {sbp:118, dbp:72, spo2:97, ci:2.8}); say('<b>Synchronised shock delivered (' + J + ' J).</b> Converted to sinus rhythm. Check the pulse and blood pressure, get a 12-lead, and continue anticoagulation where indicated.'); }
    else say('<b>Synchronised shock delivered (' + J + ' J), no change.</b> Increase the energy (' + RHYTHMS[r].name + ' usually needs ' + need + ' J or more) and shock again.');
  }, 900 / Math.max(speed, 0.3));
}

// ---------------------------------------------------------------- device visibility: bright x-ray outlines, highlight on tap
// each lead or device gets a colour; a ghost copy is drawn on top of the heart so it shows through the walls
const DCOL = {pa:0xffd84a, pacer:0x4ad8ff, cvc:0xc08bff, iabp:0xff8a3d, impella:0x5cff9d, tavr:0xd0d8ff, pcent:0xffffff, chest:0xff6b6b, pleural:0xffa06b,
  pdrain:0xfff27a, epi:0x6be0ff, ecmo:0xff5ad1, lvad:0x9dff5a, icd:0xffe14a, pads:0xffffff, ppm:0x3ad7ff, cabg:0xff7ab0, swires:0xe0e0e0, cpb:0xff5a5a};
// colour individual leads where a device has several (atrial orange, RV cyan, LV green)
const LEADCOL = {ppm:{2:0xffa53a, 3:0x3ad7ff}, icd:{1:0x3ad7ff, 2:0xffe14a, 3:0x5cff7a}, epi:{0:0xffa53a, 1:0xffa53a, 2:0x3ad7ff, 3:0x3ad7ff}};
const ghosts = [];
function devObj(k) { const o = EX.OV[k]; return o?.isObject3D ? o : o?.g?.isObject3D ? o.g : null; }
function decorateDevices() {
  for (const [k, col] of Object.entries(DCOL)) {
    const g = devObj(k); if (!g) continue; g.userData.key = k;
    const meshes = []; g.traverse(o => { if (o.isMesh && o.userData.name) meshes.push(o); });
    const idx = meshes.map(m => g.children.indexOf(m));
    meshes.forEach((m, i) => {
      const c = LEADCOL[k]?.[idx[i]] ?? col;
      const gm = new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.6, depthTest:false, depthWrite:false, toneMapped:false});
      gm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.05;'); };
      const gh = new THREE.Mesh(m.geometry, gm); gh.renderOrder = 22; gh.raycast = () => {}; gh.userData = {ghost:true, base:0.4};
      gh.position.copy(m.position); gh.quaternion.copy(m.quaternion); gh.scale.copy(m.scale);
      (m.parent || g).add(gh); ghosts.push({gh, g, k, col:c});
      if (m.material?.emissive) { m.material = m.material.clone(); m.material.emissive = new THREE.Color(c); m.material.emissiveIntensity = 0.25; }
    });
  }
}
let hiDev = null, hiUntil = 0;
function highlightDevice(k) { hiDev = k; hiUntil = performance.now() + 6000; }
function ghostFrame() {
  const now = performance.now(), pulse = 0.5 + 0.5 * Math.sin(now / 160);
  if (hiDev && now > hiUntil) hiDev = null;
  for (const x of ghosts) x.gh.material.opacity = x.k === hiDev ? 0.6 + 0.4 * pulse : hiDev ? 0.2 : 0.6;
}
// floating device menu over the heart: quick on/off for every device, with colour swatches
function buildDevMenu() {
  const list = [['ppm', 'Pacemaker'], ['pacer', 'Temp pacing lead'], ['icd', 'ICD / CRT'], ['epi', 'Epicardial wires'], ['pa', 'PA catheter'], ['cvc', 'Central line'], ['iabp', 'IABP'], ['impella', 'Impella'],
    ['ecmo', 'VA-ECMO'], ['lvad', 'LVAD'], ['tavr', 'TAVR'], ['cabg', 'CABG grafts'], ['cpb', 'Bypass circuit'], ['chest', 'Chest tubes'], ['pleural', 'Pleural tube'], ['pdrain', 'Pericardial drain'], ['pads', 'Defib pads'], ['swires', 'Sternal wires']];
  const box = el('div', {id:'devmenu', role:'dialog', 'aria-label':'Devices'}, el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, 'Devices, lines and drains'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => box.classList.remove('on')}}, '×')));
  const grid = el('div', {class:'dgrid'});
  for (const [k, t] of list) grid.append(el('button', {class:'btn dchip', 'data-dev':k, 'aria-pressed':'false', on:{click:() => {
    if (k === 'pa') { if (paOn) { paOn = false; showAllDev(lastState?.dev || []); mon.paMode = null; mon.resize(); } else { setPAfrac(0.7); } document.querySelectorAll('[data-dev="pa"]').forEach(b => b.setAttribute('aria-pressed', paOn)); if (paOn) { toggleSee(true); highlightDevice('pa'); } return; }
    const on = !devShown.has(k) && !(lastState?.dev || []).includes(k); showDevice(k, on);
    if (!on && lastState) { lastState.dev = lastState.dev.filter(x => x !== k); showAllDev(lastState.dev.concat(paOn ? ['pa'] : [])); }
    if (['iabp', 'impella'].includes(k) && lastState) eng.dev = {iabp:lastState.dev.includes('iabp'), impella:lastState.dev.includes('impella')};
    if (on) { if (!S.see && !['chest', 'pleural', 'pads', 'swires', 'epi'].includes(k)) toggleSee(true); highlightDevice(k); explain({title:t, what:DX[k]?.what || DEVTXT[k] || '', sugg:{view:'front', see:true}}); }
  }}}, el('i', {class:'sw', style:'background:#' + (DCOL[k] ?? 0xffffff).toString(16).padStart(6, '0')}), t));
  box.append(el('div', {class:'eb'}, el('p', {class:'small'}, 'Tap to show or hide. Devices glow through the heart wall in their colour; tap one on the heart to highlight it. Pacemaker leads: atrial orange, RV cyan, LV green.'), grid));
  document.body.append(box); makeDrag(box, box.querySelector('.eh'));
  return box;
}
const DEVTXT = {};

// ---------------------------------------------------------------- explainer popup (draggable) and pacing visuals
function showDevice(k, on) {
  on ? devShown.add(k) : devShown.delete(k);
  document.querySelectorAll(`[data-dev="${k}"]`).forEach(b => b.setAttribute('aria-pressed', devShown.has(k)));
  if (lastState) { lastState.dev = [...new Set([...(lastState.dev || []).filter(x => x !== k || on), ...devShown])]; showAllDev(lastState.dev.concat(paOn ? ['pa'] : [])); }
}
function applySugg(g) {
  if (!g) return;
  if (g.view) goView(g.view);
  if (g.see !== undefined) toggleSee(g.see);
  if (g.cond) { S.layer.cond = true; EX.showCond(true); syncLayerUI(); }
  if (g.slow) { speed = 0.5; window.__ui.sp.value = 0.5; }
  if (g.dev) showDevice(g.dev, true);
  if (g.flow) setFlow(true, true);
}
function explain({title, what, look, tip, sugg}) {
  let b = $('#explain');
  if (!b) {
    b = el('div', {id:'explain', role:'dialog', 'aria-label':'What is going on'},
      el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}), el('button', {class:'emin', 'aria-label':'Minimise', on:{click:() => b.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => b.classList.remove('on')}}, '×')),
      el('div', {class:'eb'}));
    document.body.append(b); makeDrag(b, b.querySelector('.eh'));
  }
  b.querySelector('.et').textContent = title;
  const body = b.querySelector('.eb'); body.innerHTML = '';
  body.append(el('p', {}, what));
  if (look?.length) body.append(el('div', {class:'el'}, 'What to look for'), el('ul', {}, look.map(x => el('li', {}, x))));
  if (tip) body.append(el('p', {class:'small'}, tip));
  if (sugg) body.append(el('button', {class:'btn esug', on:{click:() => applySugg(sugg)}}, '👁 Show me: ' + (sugg.label || suggLabel(sugg))));
  b.classList.add('on'); b.classList.remove('min');
}
function suggLabel(g) { const v = {front:'front view', '4ch':'four-chamber cut', lax:'long-axis cut', sax:'short-axis cut', valve:'valve plane', open:'open front', axial:'CT slice', back:'back view', apex:'apex view', peview:'pulmonary arteries'}[g.view] || 'suggested view';
  return [v, g.see ? 'see-through' : '', g.cond ? 'conduction system' : '', g.dev ? 'pacemaker leads' : '', g.slow ? 'half speed' : '', g.flow ? 'blood flow' : ''].filter(Boolean).join(', '); }
// drag a popup by its header with mouse or finger; stays inside the window
function makeDrag(box, handle) {
  let sx, sy, bx, by, on = false;
  handle.style.touchAction = 'none'; handle.style.cursor = 'grab';
  handle.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = true; handle.setPointerCapture(e.pointerId); handle.style.cursor = 'grabbing';
    const r = box.getBoundingClientRect(), pr = box.offsetParent && getComputedStyle(box).position !== 'fixed' ? box.offsetParent.getBoundingClientRect() : {left:0, top:0};
    bx = r.left - pr.left; by = r.top - pr.top; sx = e.clientX; sy = e.clientY; box.style.right = 'auto'; box.style.bottom = 'auto'; box.style.left = bx + 'px'; box.style.top = by + 'px'; e.preventDefault(); });
  handle.addEventListener('pointermove', e => { if (!on) return; const r = box.getBoundingClientRect();
    const pr = getComputedStyle(box).position !== 'fixed' && box.offsetParent ? box.offsetParent.getBoundingClientRect() : {left:0, top:0};
    const nx = Math.max(-pr.left, Math.min(innerWidth - pr.left - 60, bx + e.clientX - sx)), ny = Math.max(-pr.top, Math.min(innerHeight - pr.top - 40, by + e.clientY - sy));
    box.style.left = nx + 'px'; box.style.top = ny + 'px'; });
  const end = () => { on = false; handle.style.cursor = 'grab'; };
  handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
}
// pacing: flash the active lead tips and send an activation wave out from them through the heart wall
const PV = new THREE.Vector4();
function pacingFrame(t) {
  const F = EX.OV.flash, T = EX.OV.tips; if (!F || !T) return;
  U.uPaceA.value.w = U.uPaceV.value.w = U.uPaceL.value.w = 99; for (const f of Object.values(F)) f.material.opacity = 0;
  const P = PACED[eng.rhythm]; if (!P) return;
  const devs = new Set([...(lastState?.dev || []), ...devShown]);
  const src = devs.has('ppm') ? 'ppm' : devs.has('icd') ? 'icd' : devs.has('pacer') ? 'tvp' : devs.has('epi') ? 'epi' : (devs.has('pads') || P.tcp) ? 'tcp' : null;
  if (!src) return;
  const aTip = src === 'ppm' ? T.ppmA : src === 'epi' ? T.epiA : null;
  const vTip = P.tcp ? T.tcp : src === 'ppm' ? T.ppmV : src === 'epi' ? T.epiV : T.rv;
  const lTip = P.lv && (src === 'icd' || src === 'ppm') ? T.lv : null;
  let la = -1e9, lv = -1e9, lvCap = false;
  for (const b of eng.beats) {
    if (b.aspike != null && b.aspike <= t && b.aspike > la) la = b.aspike;
    const vs = b.pace && b.q != null ? b.q - 0.01 : b.spike; if (vs != null && vs <= t && vs > lv) { lv = vs; lvCap = !!(b.pace && b.q != null); }
  }
  const set = (u, tip, age, cap) => { if (tip && cap) u.value.set(tip.x, tip.y, tip.z, age); };
  const flash = (f, tip, age) => { if (!tip || age > 0.12 || P.tcp) return; f.position.copy(tip); f.material.opacity = Math.max(0, 1 - age / 0.12); f.scale.setScalar(1 + age * 6); };
  if (P.a && aTip) { set(U.uPaceA, aTip, t - la, true); flash(F.A, aTip, t - la); }
  if (P.v) { set(U.uPaceV, vTip, t - lv, lvCap); flash(F.V, vTip, t - lv); if (lTip) { set(U.uPaceL, lTip, t - lv, lvCap); flash(F.L, lTip, t - lv); } }
}

// ---------------------------------------------------------------- medications
const medOn = new Set(); let medVit = null, medBase = null;
const ARREST = ['vf', 'asys', 'pea'];
function buildMeds() {
  const p = $('#p-meds');
  p.append(el('h2', {}, 'Medications'), el('p', {class:'small'}, 'Load a case (or use the normal heart), then tap drugs to start or stop them. Watch the monitor, the 3D heart and the numbers below change. Drugs combine, so you can try a pressor plus an inotrope, or rate control plus fluids.'));
  p.append(el('div', {class:'bar'}, el('button', {class:'btn', on:{click:() => clearMeds()}}, 'Stop all drugs')), el('div', {class:'note', id:'mednote'}), el('table', {class:'hd', id:'medtab'}));
  for (const g of MED_GROUPS) {
    p.append(el('h3', {}, g));
    for (const m of MEDS.filter(x => x.g === g)) {
      const det = el('div', {class:'small meddet', hidden:''}, el('div', {}, el('b', {}, 'Dose: '), m.dose), el('div', {}, el('b', {}, 'Acts on: '), m.rec), el('div', {}, el('b', {}, 'Used for: '), m.use), el('div', {}, el('b', {}, 'Watch for: '), m.watch));
      const eff = [['HR', m.hr], ['Contractility', m.con], ['SVR', m.svr], ['Preload', m.pre]].filter(x => Math.abs(x[1]) >= 0.03).map(x => x[0] + (x[1] > 0 ? ' ↑' : ' ↓') + (Math.abs(x[1]) >= 0.25 ? (x[1] > 0 ? '↑' : '↓') : '')).join('  ');
      p.append(el('div', {class:'medrow'},
        el('button', {class:'btn', 'data-med':m.id, 'aria-pressed':'false', on:{click:() => toggleMed(m.id)}}, m.name),
        el('button', {class:'btn more', 'aria-label':'Details for ' + m.name, on:{click:e => { det.hidden = !det.hidden; e.target.textContent = det.hidden ? 'Info' : 'Hide'; }}}, 'Info'),
        el('span', {class:'small eff'}, eff || 'Mainly rhythm effects'), det));
    }
  }
  p.append(el('p', {class:'small'}, 'Effects are typical directions and rough sizes from a simple circulation model (cardiac output = heart rate × stroke volume; MAP = CO × SVR / 80 + CVP). Real responses vary a lot. Doses are typical adult values; follow your local protocols.'));
  medTable();
}
function clearMeds(silent) {
  if (!medOn.size && !medVit) return;
  medOn.clear(); medVit = null; U.uCon.value = 1;
  document.querySelectorAll('[data-med]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (!silent && lastState) { eng.setVitals(lastState.vit); if (!ARREST.includes(eng.rhythm)) eng.set({hr:medBase?.hr ?? lastState.hr}); hdTable(); }
  medBase = null; const n = $('#mednote'); if (n) n.textContent = ''; medTable();
}
function toggleMed(id) {
  if (!lastState) return;
  const m = MEDS.find(x => x.id === id), note = $('#mednote'), msgs = [];
  if (!medBase) medBase = {vit:Object.assign({}, lastState.vit), hr:eng.hr, rhythm:eng.rhythm, show:Object.assign({}, lastState.vit), showHr:eng.hr};
  const starting = !medOn.has(id); starting ? medOn.add(id) : medOn.delete(id);
  document.querySelectorAll(`[data-med="${id}"]`).forEach(b => b.setAttribute('aria-pressed', medOn.has(id)));
  const r = eng.rhythm, key = cur?.id === 'wpwaf' && r === 'af' ? 'wpwaf' : r;
  if (ARREST.includes(r)) {
    msgs.push(r === 'vf' ? 'In cardiac arrest drugs only help alongside CPR and shocks: epinephrine 1 mg every 3 to 5 minutes, and amiodarone 300 mg (or lidocaine) after the third shock.' : 'In cardiac arrest drugs only help alongside CPR: epinephrine 1 mg every 3 to 5 minutes. Find and treat the cause.');
  }
  if (starting) {
    if (key === 'wpwaf' && ['dilt', 'meto', 'esmolol', 'dig', 'adeno', 'labet'].includes(id)) {
      msgs.push('<b>Danger:</b> blocking the AV node in AF with WPW sends every impulse down the accessory pathway. The rate climbs and can degenerate into VF. Use procainamide or synchronised cardioversion instead.');
      eng.set({rhythm:'vf', hr:0, st:{}, mods:{}}); eng.setVitals({sbp:20, dbp:10, spo2:70}); target.qv = 1; target.qa = 1; medVit = Object.assign({}, lastState.vit, {hr:0, sbp:20, dbp:10, co:0, ci:0, svr:''}); hdTable(); medTable(); note.innerHTML = msgs.join('<br>'); return;
    }
    const fx = rhythmEffect(key, eng.hr, [id]);
    if (fx) { msgs.push(...fx.note);
      if (fx.out) { const go = () => { eng.set({rhythm:fx.out.rhythm, hr:fx.out.hr}); medBase.hrFix = fx.out.hr; target.qa = fx.out.rhythm === 'af' ? 1 : 0; target.qv = 0;
          if (fx.out.rhythm === 'nsr' && medBase.vit.sbp < 100) { Object.assign(medBase.vit, {sbp:112, dbp:70, co:4.8, ci:2.7, svr:'', spo2:Math.max(94, medBase.vit.spo2 || 94), svo2:66}); medBase.hr = fx.out.hr; }
          recalcMeds(); medTable(); };
        if (fx.out.pause) { eng.set({rhythm:'asys', hr:0}); setTimeout(go, 3500 / Math.max(speed, 0.3)); } else go(); }
    }
    if (m.hr === 0 && m.con === 0 && m.svr === 0 && m.pre === 0 && !fx) msgs.push(m.name + ' has no direct haemodynamic effect in this rhythm.');
  }
  if (!ARREST.includes(eng.rhythm)) recalcMeds();
  note.innerHTML = msgs.join('<br>') || (starting ? m.name + ' started.' : m.name + ' stopped.');
  if (starting) explain({title:m.name, what:m.rec + '. ' + m.use, look:msgs.length ? msgs.map(x => x.replace(/<[^>]+>/g, '')) : ['Watch the blood pressure, heart rate and the strength of the beat', 'The Meds tab table shows before and after values'], tip:'Watch for: ' + m.watch, sugg:{view:'front', see:false, label:'Heart and monitor'}});
  medTable();
}
function recalcMeds() {
  if (!medBase) return;
  const ids = [...medOn];
  const base = Object.assign({}, medBase.vit, {hr:medBase.hr});
  medVit = applyMeds(base, ids, medBase.hr, medBase.hrFix);
  const con = ids.reduce((a, id) => a + (MEDS.find(x => x.id === id).con || 0), 0);
  U.uCon.value = Math.max(0.5, Math.min(1.6, 1 + con * 1.3));
  if (!['af', 'vf', 'asys', 'pea', 'chb', 'tdp'].includes(eng.rhythm) && medVit.hr !== eng.hr) eng.set({hr:medVit.hr});
  if (eng.rhythm === 'af' || eng.rhythm === 'chb') medVit.hr = eng.hr;
  if (medBase.hrFix) medVit.hr = medBase.hrFix;
  eng.setVitals(medVit); hdTable();
}
function medTable() {
  const t = $('#medtab'); if (!t) return; t.innerHTML = '';
  const b = medBase?.show, v = medVit;
  if (!b || !v) { t.append(el('tr', {}, el('td', {class:'small'}, 'No drugs running.'))); return; }
  const mp = x => x.sbp ? Math.round((x.sbp + 2 * x.dbp) / 3) : 0;
  const rows = [['Heart rate', medBase.showHr, v.hr], ['Blood pressure', `${b.sbp}/${b.dbp}`, `${v.sbp}/${v.dbp}`], ['MAP', mp(b), mp(v)], ['Cardiac output', b.co, v.co], ['Cardiac index', b.ci, v.ci], ['SVR', b.svr, v.svr], ['CVP', b.cvp, v.cvp], ['PAOP (wedge)', b.paop, v.paop], ['SvO₂ %', b.svo2, v.svo2]];
  t.append(el('tr', {}, el('td', {}, el('b', {}, 'Before → on drugs: ' + [...medOn].map(id => MEDS.find(x => x.id === id).name).join(', ')))));
  for (const [k, a, c] of rows) { const d = typeof a === 'number' && typeof c === 'number' ? c - a : 0;
    t.append(el('tr', {}, el('td', {}, k), el('td', {}, String(a ?? '')), el('td', {class:d > 0 ? 'hi' : d < 0 ? 'lo' : ''}, `${c ?? ''}${d ? (d > 0 ? ' ↑' : ' ↓') : ''}`))); }
}

// ---------------------------------------------------------------- about
function buildAbout() {
  $('#p-about').innerHTML = `<h2>About this simulator</h2>
  <p>A study aid for critical care and nurse practitioner learners. It is not a clinical reference: check doses and thresholds against your local protocols.</p>
  <h3>What is real and what is drawn</h3>
  <ul><li><b>Real 3D anatomy:</b> the heart wall, tricuspid, mitral and pulmonary valves, papillary muscles, coronary arteries and veins, aorta, venae cavae, pulmonary vessels, lungs, airways, thymus, oesophagus, sternum and diaphragm are meshes from <b>BodyParts3D</b>, segmented from a real adult male scan.</li>
  <li><b>Estimated:</b> chamber boundaries and coronary territories (from the grooves and vessels of this heart), the beating motion and disease changes (computed deformation), and the pericardium (fitted around this heart).</li>
  <li><b>Drawn:</b> the aortic valve (missing from the dataset), conduction system, catheters, drains, pumps, pads, clots, stents, the dissection flap and vegetation. Their positions come from landmarks measured on this heart; their shapes are schematic.</li><li><b>Blood flow</b> is a teaching animation: cells follow the real route through the chambers and valves, timed to the beat (blue deoxygenated, red oxygenated).</li>
  <li><b>Waveforms</b> are synthesised teaching approximations of real monitor patterns.</li><li><b>Case images</b> are real ECGs, scans, echoes, specimens and illustrations from Wikimedia Commons; each shows its author and licence under the picture.</li><li><b>Medication effects</b> come from a simple circulation model and show typical directions, not exact responses.</li></ul>
  <h3>Credits</h3>
  <p class="credit">BodyParts3D, &copy; The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 Japan</a>. Meshes were decimated, re-centred and packed for the web.<br>
  3D engine: <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> (MIT).</p>
  <h3>Tips</h3><ul><li><b>Restore normal heart</b> takes you back to a healthy heart at any time.</li><li>Turn on <b>Blood flow</b> in slow motion to watch the valves open in turn.</li><li>Cut buttons give solid slices; slide the depth bar to scroll through the heart.</li><li>Slow motion shows the atria contracting before the ventricles.</li><li>Open the 12-lead from the monitor to see the full ECG for the current case.</li></ul>`;
}

// ---------------------------------------------------------------- picking
function setupPick() {
  const cv = get().renderer.domElement; let down = null;
  cv.addEventListener('pointerdown', e => down = {x:e.clientX, y:e.clientY, t:performance.now()});
  cv.addEventListener('pointerup', e => { if (!down) return; const d = Math.hypot(e.clientX - down.x, e.clientY - down.y); if (d < 6 && performance.now() - down.t < 500) doPick(e.clientX, e.clientY); down = null; });
  $('#pick .x').onclick = () => { $('#pick').style.display = 'none'; };
  makeDrag($('#pick'), $('#pick h3'));

}
function doPick(x, y) {
  const h = pickAt(x, y); const box = $('#pick');
  if (!h) { box.style.display = 'none'; return; }
  const o = h.object, u = o.userData; S.picked = u.id;
  if (u.cat === 'dev') { let g = o; while (g && !g.userData.key) g = g.parent; if (g) { highlightDevice(g.userData.key); u.devKey = g.userData.key; } }
  let name = u.name, desc = DESC[u.name] || DESC[u.cat] || (u.devKey ? DX[u.devKey]?.what || DEVTXT[u.devKey] || '' : '');
  if (u.cat === 'wall') { const ch = Math.round(h.object.geometry.attributes.aw.getX(h.face.a) * 255); const te = Math.round(h.object.geometry.attributes.aw.getY(h.face.a) * 255);
    name = ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'][ch] + (h.face && !frontFacing(h) ? ' (inner surface)' : ' wall');
    desc = ({0:'Receives blood from the venae cavae and coronary sinus. Holds the SA node.', 1:'Pumps to the lungs at low pressure (about 25/5 mmHg). Thin, crescent-shaped wall.', 2:'Receives the four pulmonary veins. The left atrial appendage is where clots form in AF.', 3:'The main pump: thick wall, systemic pressure (about 120/10 mmHg).'})[ch] + (te ? ' Blood supply here: ' + ['', 'LAD', 'circumflex', 'right coronary artery'][te] + ' (estimated).' : '');
  }
  box.querySelector('h3').textContent = name; box.querySelector('.d').textContent = desc;
  const row = box.querySelector('.row'); row.innerHTML = '';
  row.append(el('button', {class:'btn', on:{click:() => { S.hidden.add(u.id); applyVis(); box.style.display = 'none'; }}}, 'Hide'), el('button', {class:'btn', on:{click:() => { S.iso = new Set([u.id]); applyVis(); }}}, 'Show only'), el('button', {class:'btn', on:{click:() => { S.hidden.clear(); S.iso = null; applyVis(); }}}, 'Show all'));
  box.style.display = 'block'; const si = $('#selinfo'); if (si) si.textContent = name;
}
function frontFacing(h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); return n.dot(get().camera.position.clone().sub(h.point)) > 0; }

function open12() {
  $('#m12').classList.add('on'); $('#m12cap').textContent = '12-lead ECG, 25 mm/s, 10 mm/mV: ' + (cur ? cur.title : RHYTHMS[eng.rhythm].name);
  requestAnimationFrame(() => draw12($('#c12'), eng));
}
