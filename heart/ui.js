import {THREE, S, U, LAYERS, VIEWS, init, tick, setView, flyTo, setCut, moveCut, applyVis, pickAt, get, setAorticOpen, mitralShape, stopFly, aimLight, warm, defaultDist, project, setShift, skipNextRender} from './core.js?v=1224';
import * as LES from './lesion3d.js?v=1224';
import * as __C from './core.js?v=1224'; window.__simC = __C;   // shared bodyctl.js (travel bar, skin double-tap, vitals size) reads the camera through this
import {Engine, Monitor, Live12, RHYTHMS, LEADS, ST_SETS, draw12, PACED, EXTRA as EKX} from './rhythm.js?v=1224';
import './ekgrhythms.js?v=1224';   // adds the extra rhythms (bigeminy, bidirectional VT, pre-excited AF and others) that cases use
import {RX, DX} from './explain.js?v=1224';
import {SCEN, GROUPS} from './scen.js?v=1267';
import {PT} from './patients.js?v=1263';
window.__heartPT = PT;   // patient stories, also read by walkheart.js
// words the shared case search (casefind.js) also matches: summary, story, findings, diagnosis
const _cfT = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(_cfT).join(' ') : v && typeof v === 'object' ? Object.values(v).map(_cfT).join(' ') : '';
window.CASEFIND_TEXT = id => { const c = SCEN.find(s => s.id === id); return c ? _cfT([c.sum, c.find, c.rhythm, PT[id]]) : ''; };
import * as EX from './extras.js?v=1224';
import * as DV2 from './devices2.js?v=1224';
import {addOutline, outlineFrame} from './devoutline.js?v=1224';
import {initDevBest, devBest, hasBest, devExit} from './devbest.js?v=1224';
import * as FLOW from './flow.js?v=1224';
import {MEDS, MED_GROUPS, applyMeds, rhythmEffect} from './meds.js?v=1224';
import {IMG} from './images.js?v=1224';
import {STUDY} from './study.js?v=1267';
import * as L3 from './leads3d.js?v=1224';
import {PEARL, together} from './pearls.js?v=1224';
import {LEADDIR, leadOf} from './rhythm.js?v=1224';
import {CH, PROC, LEVELS, actName, actInfo} from './challenge.js?v=1224';
import * as CL from './clot.js?v=1224';
import * as HS from './sounds.js?v=1224';
import * as DRP from './drips.js?v=1224';

const $ = s => document.querySelector(s), el = (t, a = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'html') e.innerHTML = v; else if (v != null && v !== false) e.setAttribute(k, v); } kids.flat().forEach(c => c != null && e.append(c)); return e; };
const eng = new Engine();
let still = false, mon, playing = true, speed = 1, labelsOn = true, cur = null, curTx = -1, seqTimer = null;
const LS = {open:false, tags:null};   // the Listen (heart sounds) panel
const DESC = {
  wall:'The myocardium. The left ventricle wall is about three times thicker than the right because it pumps against systemic pressure.',
  'Tricuspid valve':'Three leaflets (anterior, posterior and septal) between the right atrium and the right ventricle. Tendon cords (chordae tendineae) run from three papillary muscles to the edges and the undersides of the leaflets and keep them from flipping back into the atrium.',
  'Mitral valve':'Two leaflets between the left atrium and the left ventricle: a tall anterior one that hangs beside the way out to the aorta, and a long, low posterior one with three scallops. Tendon cords (chordae tendineae) branch from the two papillary muscles to the edges of both leaflets; two stout strut cords hold the belly of the anterior leaflet. A torn cord or papillary muscle lets a leaflet flail into the atrium.',
  'Trabeculae carneae (left ventricle)':'Muscle ridges on the inside of the left ventricle, fine and crossing each other like a net, densest toward the apex. The upper part of the septum below the aortic valve is smooth. Blood that stands still between the ridges after a large anterior heart attack can clot.',
  'Trabeculae carneae (right ventricle)':'Muscle ridges on the inside of the right ventricle, coarser than on the left side. One of them, the moderator band, carries the right bundle branch across the chamber. The tip of a pacing lead is anchored between these ridges. The outflow tract below the pulmonary valve is smooth.',
  'Pectinate muscles (right atrium)':'Parallel ridges, like the teeth of a comb, that fan out from the crista terminalis over the side wall of the right atrium and into its appendage. The back wall between the two venae cavae is smooth. The wall between the ridges is thin, so catheters and pacing leads are moved gently here.',
  'Pulmonary valve':'Three semilunar cusps at the outflow of the right ventricle.',
  'Aortic valve':'Three semilunar cusps (right coronary, left coronary and non-coronary) at the exit of the left ventricle. They open in systole and snap shut at the start of diastole (the S2 sound). The coronary arteries arise from the sinuses just above the right and left cusps, so the coronaries fill in diastole. Stenosis: a crescendo-decrescendo murmur at the right upper sternal border, angina, syncope, heart failure. Regurgitation: an early diastolic murmur and a wide pulse pressure. Normal area 3 to 4 cm²; severe stenosis under 1 cm². Drawn here: the source dataset has no aortic valve.',
  'Sinoatrial (SA) node':'The natural pacemaker, a 1 to 2 cm strip of specialized muscle under the epicardium where the superior vena cava meets the right atrium. Fires 60 to 100 times a minute because it leaks sodium (the funny current, If) and drifts up to threshold by itself. Supplied by the SA nodal artery (from the RCA in about 60%). Sympathetic nerves speed it up, the vagus slows it. Disease: sinus bradycardia, sinus pauses, sick sinus syndrome; inferior MI with RCA occlusion can stop it.',
  'Atrioventricular (AV) node':'The only normal electrical gate from atria to ventricles, in the floor of the right atrium (Koch\'s triangle, near the coronary sinus opening). It conducts slowly on purpose (most of the PR interval, about 0.1 s) so the atria finish filling the ventricles first, and it blocks very fast atrial rates in AF and flutter. Supplied by the AV nodal artery (from the RCA in about 80 to 90%), so inferior MI often causes AV block. Slowed by vagal tone, adenosine, beta-blockers, calcium channel blockers and digoxin. If the SA node fails it can take over at 40 to 60 a minute (junctional rhythm).',
  'Left anterior descending artery (LAD)':'Runs down the anterior interventricular groove. Supplies the anterior LV wall, the front two-thirds of the septum and usually the apex. Proximal occlusion is the "widow-maker".',
  'Circumflex artery (LCx)':'Runs in the left AV groove. Supplies the lateral and posterior LV wall; in about 10% of people it is dominant and gives the PDA.',
  'Right coronary artery (RCA)':'Runs in the right AV groove. Supplies the RV, the SA node (about 60%) and the AV node (about 85 to 90%), and usually the PDA (right-dominant).',
  'Left main coronary artery':'Short trunk from the left aortic sinus that splits into the LAD and circumflex. Left main disease puts most of the LV at risk.',
  'Posterior descending artery (PDA)':'Runs in the posterior interventricular groove; supplies the inferior wall and back third of the septum.',
  'First diagonal branch (D1) of the LAD':'Branch of the LAD that runs diagonally over the anterolateral wall of the left ventricle and supplies it, together with part of the anterolateral papillary muscle. An occlusion gives a high lateral MI: ST elevation in I and aVL (and V2 in the "South African flag" pattern), with reciprocal ST depression in III.',
  'Second diagonal branch (D2) of the LAD':'A diagonal further down the LAD. Supplies the anterolateral wall of the left ventricle toward the apex. Diagonals are common sites for bifurcation lesions at PCI (two stents or a side-branch balloon).',
  'First obtuse marginal branch (OM1) of the circumflex':'Runs from the circumflex down the lateral (obtuse) margin of the left ventricle and supplies the lateral wall. Circumflex and OM occlusions are the classic "silent" STEMI, because the 12-lead sees the lateral wall poorly: look at V7 to V9 (posterior leads) and for ST depression in V1 to V3.',
  'Second obtuse marginal branch (OM2)':'A second marginal branch on the posterolateral wall of the left ventricle. A common graft target in bypass surgery (often a vein graft from the aorta).',
  'Sinoatrial (SA) nodal artery':'Small artery to the sinus node, where the superior vena cava meets the right atrium. It comes from the proximal RCA in about 60% of people and from the circumflex in about 40%. A proximal occlusion can cause sinus bradycardia, sinus arrest and atrial arrhythmias.',
  'Conus (infundibular) branch':'The first branch of the RCA (sometimes with its own opening from the aorta), curling over the right ventricular outflow tract (conus), which it supplies. It can link with the LAD (the circle of Vieussens), a natural bypass when the LAD is blocked. A separate conus opening is easy to miss at angiography.',
  'LAD septal branches':'Leave the LAD straight down into the septum. Supply the front two-thirds of the septum with the right bundle branch and part of the left. The first large septal branch is the target of alcohol septal ablation in obstructive hypertrophic cardiomyopathy. An LAD occlusion above it can bring a new right bundle branch block.',
  'Acute marginal branches (RCA)':'Run from the RCA over the front of the right ventricle toward the apex. An RCA occlusion above them takes out the right ventricle too: low blood pressure, clear lungs and full neck veins in an inferior MI. Record V4R, avoid nitrates and give fluid in small steps.',
  'Posterolateral branch (RCA)':'Goes on past the crux in the left AV groove and supplies the back wall of the left ventricle. In right-dominant hearts the AV nodal artery leaves close to its start.',
  'RCA septal branches':'Short branches of the PDA into the back third of the septum. Inside the septum they meet the septal branches of the LAD, a natural bypass when one of the two arteries closes slowly.',
  'Great cardiac vein':'Climbs beside the LAD, turns into the left AV groove beside the circumflex and becomes the coronary sinus. Drains the front of both ventricles.',
  'Middle cardiac vein':'Runs beside the PDA in the posterior interventricular groove and empties into the coronary sinus close to its opening. Drains the back of both ventricles and the septum.',
  'Posterior veins of LV':'Drain the side and back wall of the left ventricle into the coronary sinus. The usual place for the left ventricular lead in cardiac resynchronization therapy (CRT).',
  'Anterior cardiac veins':'Small veins from the front of the right ventricle. They cross the right AV groove and open straight into the right atrium, without passing through the coronary sinus.',
  'Coronary sinus':'Collects most cardiac venous blood and drains into the right atrium. Pacemaker leads for CRT pass through it to reach the LV.',
  'Superior vena cava':'Returns blood from the head, neck and arms. A central line tip should sit at the cavoatrial junction.',
  'Right internal jugular vein':'Runs down the neck beside the carotid artery and goes on almost straight into the superior vena cava. That is why it is the usual first choice for a central line, a pulmonary artery catheter or a temporary pacing wire. On ultrasound it lies in front of and to the side of the carotid and collapses under light pressure. The height of its pulse above the sternal angle, plus 5 cm, gives the right atrial pressure in cm of water.',
  'Left internal jugular vein':'Drains the left side of the head and neck and joins the left subclavian vein. A line from here has to turn twice before it reaches the superior vena cava, so it needs more length and can press against the wall of the vena cava. The thoracic duct empties into the angle where the two veins meet and can be injured.',
  'Right brachiocephalic vein':'Short and nearly vertical. Formed behind the right collarbone by the internal jugular and subclavian veins.',
  'Left brachiocephalic vein':'Crosses behind the upper breastbone, in front of the branches of the aortic arch, to join the right one as the superior vena cava. It can be injured in a sternotomy or a low tracheostomy.',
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
  stach:['Sinus rhythm over 100, rarely over 150 at rest.', 'Treat the cause: pain, fever, hypovolemia, hypoxia, anemia, PE, sepsis.'],
  af:['Irregularly irregular, no P waves, fibrillatory baseline.', 'Rate or rhythm control, anticoagulation by CHA₂DS₂-VASc; synchronized cardioversion if unstable.'],
  flutter:['Sawtooth flutter waves about 300/min, often 2:1 block giving a ventricular rate near 150.', 'Rate control, cardioversion (often needs less energy), ablation; anticoagulate as for AF.'],
  svt:['Regular narrow complex 150 to 250, P waves hidden.', 'Vagal maneuvers, adenosine 6 mg then 12 mg rapid push, synchronized cardioversion if unstable.'],
  junc:['Narrow QRS 40 to 60 with absent or inverted P waves (AV junction is the pacemaker).', 'Look for digoxin toxicity, ischemia, sick sinus; atropine or pacing if symptomatic.'],
  avb1:['PR over 0.20 s, every P conducted.', 'Usually none; watch for progression.'],
  mob1:['PR lengthens until a P is dropped, then resets (Wenckebach). Usually at the AV node.', 'Often benign; atropine if symptomatic.'],
  mob2:['Constant PR with sudden dropped QRS. Below the AV node; can progress to complete block.', 'Pacing (transcutaneous then transvenous); atropine is unreliable.'],
  chb:['P waves and QRS complexes unrelated; slow escape rhythm.', 'Pacing; atropine, dopamine or epinephrine as a bridge.'],
  pvc:['Early wide beat without a P, followed by a compensatory pause.', 'Check potassium, magnesium, ischemia, caffeine and stimulants; usually no drug needed.'],
  vt:['Wide regular tachycardia over 120, AV dissociation.', 'Pulse and stable: amiodarone. Unstable: synchronized cardioversion. Pulseless: defibrillate and CPR.'],
  tdp:['Polymorphic VT twisting around the baseline, long QT.', 'Unstable or pulseless: defibrillate (unsynchronized) first, then magnesium 2 g IV; stop QT-prolonging drugs.'],
  vf:['Chaotic, no organized QRS, no pulse.', 'CPR and immediate defibrillation, epinephrine, amiodarone or lidocaine.'],
  asys:['Flat line. Confirm in two leads and check gain and connections.', 'CPR, epinephrine every 3 to 5 min, find reversible causes. Do not shock.'],
  pea:['Organized electrical activity without a pulse.', 'CPR, epinephrine, treat the cause (Hs and Ts).'],
  vpace:['Pacing spike then wide QRS (ventricular pacing).', 'Check capture and sensing; pulse with every paced beat.'],
  vpacefail:['Spikes without a following QRS: failure to capture.', 'Increase output, check leads and position, transcutaneous backup.'],
  apace:['Atrial spike, then a P wave, then a narrow QRS through the normal conduction system.', 'Usually none; check sensing and capture.'],
  ddd:['Atrial spike and P wave, a set AV delay, then a ventricular spike and wide QRS.', 'Check both atrial and ventricular capture.'],
  biv:['Paced QRS often positive in V1 and negative in lead I; narrower than RV pacing alone.', 'Keep biventricular pacing over 90 to 98%; loss of LV capture widens the QRS.'],
  undersense:['Spikes appear regardless of the patient\'s own beats, some on the T wave.', 'Increase sensitivity (lower mV setting), check the lead; magnet makes it pace asynchronously.'],
  tcp:['Large pacing artifact, then a wide QRS with a broad T wave after each spike.', 'Confirm a pulse at the paced rate (femoral); analgesia and sedation; arrange transvenous pacing.'],
  pac:['An early narrow beat with a differently shaped P wave; the pause after it is not fully compensatory.', 'Usually none: cut caffeine, alcohol and stimulants; treat triggers (heart failure, COPD, low K or Mg).'],
  mat:['Irregular narrow tachycardia over 100 with at least three different P wave shapes and varying PR intervals.', 'Treat the lung disease and hypoxia, correct K and Mg; rate control with diltiazem or metoprolol if needed. Cardioversion does not work.'],
  aivr:['Regular wide QRS at 50 to 110, slightly faster than the sinus rate, often with fusion beats.', 'Usually none: a benign reperfusion rhythm. Do not give amiodarone or lidocaine; it may be the only rhythm keeping the heart going.'],
  pmvt:['Wide, chaotic complexes that change shape beat to beat, with a normal QT on the baseline EKG.', 'Pulseless: defibrillate and CPR. Treat ischemia (cath lab), amiodarone, beta blockade for storm; magnesium alone is not enough.'],
  sss:['Bursts of fast AF or flutter that stop with a long sinus pause, then slow sinus beats (tachy-brady syndrome).', 'Permanent pacemaker, then rate-control drugs are safe; anticoagulate for the AF.'],
  avb21:['Every second P wave is not conducted, so the rate halves. You cannot tell if it is Mobitz I or II from one strip.', 'Narrow QRS: often nodal (try atropine). Wide QRS: likely infranodal, so pace.'],
};

// ---------------------------------------------------------------- boot
function showErr(msg) {
  let b = document.getElementById('errbar');
  if (!b) { b = el('div', {id:'errbar', style:'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#3a1212;border:1px solid #ef5a46;color:#ffe;padding:10px 12px;border-radius:10px;font-size:14px'}); document.body.append(b); }
  b.textContent = 'Something went wrong: ' + msg + ' (a screenshot of this message helps fix it)';
}
window.addEventListener('error', e => showErr(e.message || String(e.error)));
window.addEventListener('unhandledrejection', e => showErr(String(e.reason?.message || e.reason)));
import('./core.js?v=1224').then(m => m.on('error', showErr));
(async () => {
  try {
    await init($('#stage'), f => $('#lbar').style.width = (f * 100).toFixed(0) + '%');
  } catch (e) { $('#load').innerHTML = '<div>Could not load the 3D heart: ' + e.message + '</div>'; console.error(e); return; }
  EX.build(); DV2.build(); DV2.buildSurgery(); FLOW.build(); decorateDevices(); buildFocus();
  { const c = new THREE.Vector3(); ['cRA','cRV','cLA','cLV'].forEach(k => c.add(new THREE.Vector3(...S.lmk[k]))); c.multiplyScalar(0.25); L3.build(c, 9.5); L3.setOnPick(leadPick); }
  $('#load').remove();
  mon = new Monitor($('#mon'), eng);
  buildLive12(); buildViews(); buildTools(); buildBig(); buildCases(); buildRhythms(); buildExplore(); buildMeds(); buildDevices(); buildChallenge(); buildAbout();
  initDevBest({show:k => { if (!devShown.has(k) && !(lastState?.dev || []).includes(k)) showDevice(k, true); highlightDevice(k); }, whole:() => { if (S.cut.on) goView('front'); }, see:v => toggleSee(v), syncLayers:() => syncLayerUI(), name:k => DEVNAME[k] || k}); qtxRender();
  LEADS.forEach(l => $('#lead').append(el('option', {value:l}, l))); $('#lead').value = 'II';
  $('#lead').onchange = () => { mon.lead = $('#lead').value; mon.resize(); };
  const mm = $('#monmode'), setMon = m => { if (!['full', 'ecg', 'num'].includes(m)) m = 'full'; mm.value = m; document.body.classList.toggle('mon-ecg', m === 'ecg'); document.body.classList.toggle('mon-num', m === 'num'); mon.setMode(m); try { localStorage.setItem('heart.monmode', m); } catch (e) {} };
  mm.onchange = () => { setMon(mm.value); setTimeout(() => window.dispatchEvent(new Event('resize')), 30); };
  let m0 = 'full'; try { m0 = localStorage.getItem('heart.monmode') || 'full'; } catch (e) {} setMon(m0);
  // Hide / Bigger for the vitals monitor (remembered on this device)
  const mbig = $('#mbig'), mhide = $('#mhide'), monFit = () => { mon.resize(); setTimeout(() => window.dispatchEvent(new Event('resize')), 30); };
  const setSize = z => { if (!['norm', 'big', 'hide'].includes(z)) z = 'norm';
    document.body.classList.toggle('mon-big', z === 'big'); document.body.classList.toggle('mon-hide', z === 'hide');
    mbig.setAttribute('aria-pressed', z === 'big'); mbig.innerHTML = z === 'big' ? '⤡<span class="bt"> Smaller</span>' : '⤢<span class="bt"> Bigger</span>'; mbig.title = z === 'big' ? 'Back to the normal monitor size' : 'Make the monitor bigger';
    mhide.setAttribute('aria-pressed', z === 'hide'); mhide.innerHTML = z === 'hide' ? '▴<span class="bt"> Show vitals</span>' : '▾<span class="bt"> Hide</span>'; mhide.title = z === 'hide' ? 'Show the vitals monitor again' : 'Hide the vitals monitor';
    try { localStorage.setItem('heart.monsize', z); } catch (e) {} };
  let msz = 'norm'; try { msz = localStorage.getItem('heart.monsize') || 'norm'; } catch (e) {} setSize(msz);
  mbig.onclick = () => { setSize(document.body.classList.contains('mon-big') ? 'norm' : 'big'); monFit(); };
  mhide.onclick = () => { setSize(document.body.classList.contains('mon-hide') ? 'norm' : 'hide'); monFit(); };
  $('#b12').onclick = open12; $('#m12 .x').onclick = () => $('#m12').classList.remove('on'); 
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
  let last = performance.now(), mt = 0, ft = 0.016, fc = 0; still = !!q.get('still');
  const half = {on:false, until:0};
  const loop = now => {
    if (still) { requestAnimationFrame(loop); return; }
    const raw = (now - last) / 1000, dt = Math.max(0, Math.min(0.1, raw)); last = now;
    // frame-time average: below ~45 fps, draw the 3D heart on every other frame and keep the monitor on every frame
    ft = ft * 0.92 + Math.min(0.2, raw) * 0.08;     // (switching back and forth every few frames looks like stutter, so it changes over slowly)
    if (now > half.until) { const h = half.on ? ft > 0.0185 : ft > 0.03; if (h !== half.on) { half.on = h; half.until = now + 5000; } }
    // where real3d.js draws, it keeps the pace by drawing a little softer instead, and every picture shows the beating heart
    if (half.on && !(now - (get().renderer.__r3dPace || -1e9) < 1000) && (++fc & 1)) skipNextRender();
    if (document.documentElement.classList.contains('g-pic')) skipNextRender();   // a lesson shows only the step picture: the hidden model takes no time from it
    if (playing) { eng.step(dt * speed); U.uT.value = eng.t; }
    frame(playing ? dt * speed : 0, dt);
    mt += dt; if (mt > 0.5) { mt = 0; mon.measure(); }
    requestAnimationFrame(loop);
  };
  mon.measure(); requestAnimationFrame(loop);
  LES.build(cutDefs()['4ch']); setTimeout(warm, 1500);
  // nerves, outer vessels and lymph nodes around the heart stay out of cutaways and case views (their switch brings them back)
  window.__X3D.hideGroups = g => S.quiet ? window.MORE3D.groups.map(x => x.id) : S.cut.on || walking() || window.__ekg?.on ? ['nerve', 'ves'] : cur && cur.id !== 'normal' ? ['nerve', 'ves'].filter(k => g[k] !== true) : null;
  // a rhythm of its own for a drawn picture (walkheart.js): the same beats, leads and movement as the monitor. o: rhythm, hr, st, mods, or a case with its treatment
  const newRhythm = o => { const e = new Engine(); if (o.id) { const c = SCEN.find(s => s.id === o.id), s = c && stateOf(c, o.tx ?? -1); if (s) o = Object.assign({}, s, o.hr ? {hr:o.hr} : {}); } const r = RHYTHMS[o.rhythm] || EKX[o.rhythm] ? o.rhythm : 'nsr'; e.set({rhythm:r, hr:o.hr, st:o.st ? ST_SETS[o.st] : {}, mods:Object.assign({}, o.mods), prefill:true}); return e; };
  window.__ex = EX; window.__sim = {newRhythm, read12, runState:(st, first) => { applyState(Object.assign({st:null, mods:{}, vis:{}, dev:[], layers:{}, show:{}, lead:'II'}, st), first); target.qa = 0; target.qv = 0; hdTable(); }, restoreCase:() => { if (!cur) return; const st = stateOf(cur, curTx); applyState(st); hdTable(st); }, dropFocus:() => { clearFocus(); closePick(); $('#explain')?.classList.remove('on'); }, get curTx() { return curTx; }, setCond:v => { S.layer.cond = v; EX.showCond(v); syncLayerUI(); }, showLayer:k => { S.layer[k] = true; applyVis(); syncLayerUI(); }, callouts, caption, walkSync:v => { walkSync = v; if (v) $('#explain')?.classList.remove('on'); }, LES, snap, goPart:n => goPart(n), restore, shock, FLOW, flowLook, get, applyVis, eng, S, U, loadCase, applyTx, goView, setPAfrac, toggleSee, makeDrag, explain, mon,
    study:id => STUDY[id], showStage:i => showStage(i), setFlow:on => setFlow(on, true), zoomAt:k => zoomAt(k), focusKey:() => PEARL.case[cur?.id]?.focus, focusOn:(k, l, quiet) => focusOn(k, l, true, quiet),
    get st() { return lastState; }, get cur() { return cur; }, get vit() { return dripVit || medVit || lastState?.vit; }, get paOn() { return paOn; }, removePA:() => { paOn = false; showAllDev(lastState?.dev || []); mon.paMode = null; mon.resize(); }, step:(n, live) => { for (let i = 0; i < n; i++) { eng.step(1 / 60); U.uT.value = eng.t; mon.draw(1 / 60); if (live) { const mm = eng.mech(eng.t); mm.sys = mm.open > 0; flowStep(1 / 60, mm); } } mon.measure(); mon.draw(0); still = false; frame(0, 1); still = true; }};
})();

// which computed flow fits this heart: a leaking valve wins over a narrow one, because it changes the path of the blood
function flowKind(v) { const o = eng.mods || {}, A = S.aortic || {};
  return {L:v.mr || o.mr ? 'mr' : (A.regurg || 0) > 0.3 ? 'ar' : U.uMSt.value > 0.4 ? 'ms' : (A.stenosis || 0) > 0.4 ? 'as' : 'normal', R:o.tr || v.tr ? 'tr' : 'normal'}; }
function flowStep(sdt, m) { if (!FLOW.isOn()) return; const v = lastState?.vis || {}, vt = eng.vit || {}, sv = vt.co && eng.hr ? vt.co * 1000 / eng.hr : 70;
  FLOW.update(sdt, m, Object.assign({eng, stroke:Math.max(0.3, Math.min(1.3, sv / 70)), still:['vf', 'asys', 'pea'].includes(eng.rhythm)}, flowKind(v))); }
// smooth transitions of the visible disease state
const T = {inf:[0,0,0,0], kin:[1,1,1,1], dil:[0,0,0,0], eff:0, effb:0, col:0, rvd:0, sept:0, qa:0, qv:0, swing:0, pe:0};
let target = JSON.parse(JSON.stringify(T));
function frame(sdt, dt) {
  if (mon) mon.draw(sdt);                                // (before the names: setting a font after they were written makes the browser work out all styles again)
  const k = Math.min(1, dt * 2.2);
  const lerp = (a, b) => a + (b - a) * k;
  for (const key of Object.keys(T)) T[key] = Array.isArray(T[key]) ? T[key].map((v, i) => lerp(v, target[key][i])) : lerp(T[key], target[key]);
  U.uInf.value.set(...T.inf); U.uKin.value.set(...T.kin); U.uDil.value.set(...T.dil);
  U.uEff.value = T.eff; U.uEffB.value = T.effb; U.uCol.value = T.col; U.uRVd.value = T.rvd; U.uSept.value = T.sept; U.uQA.value = T.qa; U.uQV.value = T.qv;
  const tv = window.__ekg?.time ?? eng.t;   // the EKG section can hold the heart at one moment of a frozen strip
  const m = (L3.isOn() && L3.mechNow()) || eng.mech(tv); m.sys = m.open > 0;
  U.uA.value = m.A; U.uV.value = m.V; U.uVt.value.set(m.V, m.Vt[0], m.Vt[1], m.Vt[2]); U.uVr.value = m.Vt[3];
  // the quiver follows the rhythm itself (AF, VF, torsades), whatever case or treatment produced it
  U.uQA.value = Math.max(T.qa, m.qa); U.uQV.value = Math.max(T.qv, m.qv);
  const hr = Math.max(eng.hr, 30);
  U.uSwing.value.set(Math.sin(Math.PI * eng.t * hr / 60) * 0.4 * T.swing, 0, Math.cos(Math.PI * eng.t * hr / 60) * 0.15 * T.swing);
  if (Math.abs((S.aortic.last ?? -1) - m.open) > 0.03) { setAorticOpen(m.open); S.aortic.last = m.open; }
  // AV valves: open in diastole, shut as the ventricles start to contract; semilunar valves open during ejection
  U.uAVo.value = ['vf'].includes(eng.rhythm) ? 0.5 : Math.max(0, Math.min(1, 1 - m.V * 3.2)); U.uSLo.value = m.open * (1 - 0.6 * (S.aortic.stenosis || 0) * 0);
  DV2.valveFrame(U.uAVo.value);
  const vv = lastState?.vis || {}; U.uMRg.value = (vv.mr || eng.mods.mr) ? 0.45 : 0; U.uTRg.value = eng.mods.tr ? 0.4 : 0;
  if (FLOW.isOn()) phaseHud(m);
  EX.update(eng, tv, m); pacingFrame(tv); window.__ekg?.frame?.(tv); ghostFrame(); focusFrame(); CL.update(sdt || 0.016, performance.now() / 1000); if (CL.isOn() && EX.OV.laa) EX.OV.laa.visible = false; defectFrame();
  if (L3.isOn()) L3.update(eng, eng.st?.v ? eng.st.v.map(x => x * eng.st.m) : null, dt);
  live12Frame(); HS.tick(eng, playing, speed); if (LS.open) listenFrame();
  { const dv = new Set([...(lastState?.dev || []), ...devShown]); LES.frame(sdt, dt, {asd:dv.has('asd'), vsd:dv.has('vsd'), occ:dv.has('asdocc'), clot:cur?.id === 'asd', V:m.V}); }
  flowStep(sdt, m);
  tick(dt);
  EX.drawLabels(labelsOn);
}

// ---------------------------------------------------------------- views and cutaways
function cutDefs() {
  const L = k => new THREE.Vector3(...S.lmk[k]), apex = L('apex'), mv = L('aL'), tv = L('aR'), avc = L('avc'), avn = L('AVn').normalize(), av = new THREE.Vector3(...S.lmk.root.c).addScaledVector(avn, 1.2);
  const ax = avc.clone().sub(apex).normalize();
  const planeThrough = (a, b, c, wantCam) => { const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize(); if (n.dot(wantCam) > 0) n.negate(); return {n, p:a.clone().add(b).add(c).divideScalar(3)}; };
  return {
    '4ch':Object.assign((o => (o.p.addScaledVector(o.n, 0.6), o.cam = o.n.clone().negate().add(new THREE.Vector3(0, 0, 0.75)).normalize(), o))(planeThrough(apex, mv, tv, new THREE.Vector3(0.3, 0.9, 0.5))), {label:'Four-chamber', tip:'All four chambers, both AV valves and the septa, like the apical four-chamber echo view.'}),
    lax:Object.assign(planeThrough(apex, mv, av, new THREE.Vector3(1, 0.1, 0.3)), {label:'Long axis (LVOT)', tip:'LV inflow and outflow: mitral valve, LV outflow tract and aortic valve, like the parasternal long-axis view.'}),
    sax:{n:ax.clone().negate(), p:apex.clone().lerp(avc, 0.5), label:'Short axis', tip:'A ring of LV muscle with the papillary muscles, and the crescent-shaped RV beside it. Slide to move from base to apex.'},
    valve:{n:L('avn').negate(), p:avc.clone().addScaledVector(L('avn'), 0.7), label:'Valve plane', tip:'The atria removed: look down on the tricuspid and mitral valves from above.'},
    aov:{n:avn.clone().negate(), p:av.clone().addScaledVector(avn, 0.72), label:'Aortic valve', tip:'The aorta cut across just above its valve: look down on the three cusps as they open and close. They hang like pockets, and the coronary arteries leave from the sinuses behind two of them.'},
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
  { const vb = $('#pmview'), nm = VIEWS[k]?.label || cutDefs()[k]?.label; if (vb && nm) vb.textContent = '📷 ' + nm + ' ▾'; }
  const cd = cutDefs()[k];
  if (!cd) { setCut(false); $('#cutrow').classList.remove('on'); setView(k); chip(); return; }
  const d = -cd.n.dot(cd.p); S.cut.base = d; setCut(true, cd.n, d, cd.label);
  $('#cutd').value = 0; $('#cutname').textContent = cd.label + ' depth'; $('#cutrow').classList.add('on');
  const camDir = cd.cam ? cd.cam.clone() : cd.n.clone().negate(); if (k === 'axial') camDir.set(0, -1, 0.02);
  const centre = cd.p.clone().addScaledVector(cd.n, -cd.n.dot(cd.p) - d);
  const zf = {sax:0.56, aov:0.34, valve:0.7, axial:0.75, '4ch':0.66, lax:0.7}[k] || 1.0; flyTo(centre, camDir, defaultDist() * (get().camera.aspect < 0.8 ? (k === 'aov' ? 0.5 : Math.max(zf, 0.95) * 1.08) : zf));
  chip(cd.tip);
}
function chip(extra) { const c = cur ? cur.title : ''; $('#chip').textContent = c; $('#chip').title = extra || ''; }

// ---------------------------------------------------------------- tool row
function buildTools() {
  const box = $('#tools');
  const play = el('button', {class:'btn', 'aria-pressed':'true', on:{click:() => { playing = !playing; play.setAttribute('aria-pressed', playing); play.textContent = playing ? 'Beating' : 'Paused'; }}}, 'Beating');
  const sp = el('select', {'aria-label':'Speed', class:'btn', on:{change:e => speed = +e.target.value}}, el('option', {value:1}, 'Real time'), el('option', {value:0.5}, 'Half speed'), el('option', {value:0.35}, 'Slow motion'));
  const see = el('button', {class:'btn', id:'bsee', 'aria-pressed':'false', title:'Make the heart muscle glassy so you can see the valves, conduction system and devices inside', on:{click:() => toggleSee()}}, 'See-through');
  const lab = el('button', {class:'btn', 'aria-pressed':'true', on:{click:() => { labelsOn = !labelsOn; lab.setAttribute('aria-pressed', labelsOn); }}}, 'Labels');
  const tc = el('button', {class:'btn', 'aria-pressed':'false', title:'Color each chamber and use red/blue for oxygenated and deoxygenated vessels', on:{click:() => { S.teach = !S.teach; tc.setAttribute('aria-pressed', S.teach); applyVis(); }}}, 'Teaching colors');
  const fw = el('button', {class:'btn', 'aria-pressed':'false', on:{click:() => { const f = document.body.classList.toggle('full'); fw.setAttribute('aria-pressed', f); fw.textContent = f ? 'Exit full window' : 'Full window'; setTimeout(() => window.dispatchEvent(new Event('resize')), 50); }}}, 'Full window');
  const fl = el('button', {class:'btn', id:'bflow', 'aria-pressed':'false', title:'Show blood cells moving through the chambers and valves: blue is deoxygenated, red is oxygenated', on:{click:() => setFlow(!FLOW.isOn())}}, 'Blood flow');
  const rs = el('button', {class:'btn', id:'brestore', title:'Back to a healthy heart: clears the case, cuts, devices and highlights', on:{click:() => restore()}}, 'Restore normal heart');
  const dm = el('button', {class:'btn', id:'bdev', title:'Quick menu for pacemakers, lines, drains and pumps', on:{click:() => { const m = $('#devmenu') || buildDevMenu(); m.classList.toggle('on'); const d = new Set([...(lastState?.dev || []), ...devShown]); if (paOn) d.add('pa'); m.querySelectorAll('[data-dev]').forEach(b => b.setAttribute('aria-pressed', d.has(b.dataset.dev))); }}}, 'Devices ▾');
  const l12 = el('button', {class:'btn', id:'b12h', 'aria-pressed':'false', title:'Show where each of the 12 EKG leads looks at the heart, with the live electrical vector', on:{click:() => show12OnHeart(!L3.isOn())}}, '12-lead on heart');
  const pic = el('button', {class:'btn', id:'bpic', 'aria-pressed':'false', title:'Tidbits for everything switched on, and what happens when they are combined', on:{click:() => { const p = $('#picture'); p?.classList.contains('on') ? (p.classList.remove('on'), pic.setAttribute('aria-pressed', 'false')) : openPicture(); }}}, '🧠 Clinical picture');
  const side = el('button', {class:'btn', 'data-l12':'1', 'aria-pressed':'false', title:'Show a live 12-lead EKG beside the heart for the case you choose', on:{click:() => setLive12(!live12On)}}, '12-lead side by side');
  const dfb = el('button', {class:'btn', id:'bdefib', title:'Defibrillator and external pacer', on:{click:() => dfOpen()}}, '⚡ Defib / pacer');
  const lsn = el('button', {class:'btn', id:'blisten', title:'Listen to the heart: S1, S2, gallops, murmurs and rubs at the five listening areas', on:{click:() => LS.open ? listenClose() : listenOpen()}}, '🩺 Listen');
  const full12 = el('button', {class:'btn', title:'A full-size 12-lead with a step-by-step reading', on:{click:() => open12()}}, 'Full 12-lead and reading');
  side.textContent = 'Live 12-lead (movable box)'; l12.textContent = '12 leads drawn on the heart';
  const hp = $('#bPanel');
  // Highlights switch: off = no glow on tapped parts, no coloured device ghosts, no pulsing rings (remembered on this device)
  const hlb = el('button', {class:'btn', id:'bhl', 'aria-pressed':window.__hlOff ? 'false' : 'true', title:'Turn the colored highlights on tapped parts, devices and defects on or off', on:{click:() => setHL(!!window.__hlOff)}}, '');
  const setHL = on => { window.__hlOff = !on; try { localStorage.setItem('hl:off', on ? '0' : '1'); } catch (e) {} hlb.setAttribute('aria-pressed', on ? 'true' : 'false'); hlb.textContent = on ? '✨ Highlights: on' : '◌ Highlights: off'; if (!on) window.__selglow?.clear(); };
  let hl0 = true; try { hl0 = localStorage.getItem('hl:off') !== '1'; } catch (e) {} setHL(hl0);
  // one short row: the things used all the time stay visible; views, EKG tools and extras live in small menus
  const vm = popMenu('📷 View', 'pmview', [el('div', {class:'pmh'}, 'Look from outside'), $('#views'), el('div', {class:'pmh'}, 'Cut it open'), $('#cuts')], true);
  const em = popMenu('〰 EKG', 'pmecg', [side, l12, full12], true);
  const mm = popMenu('☰ More', 'pmmore', [el('div', {class:'pmh'}, 'Tools'), dfb, lsn, dm, pic, el('div', {class:'pmh'}, 'Display'), hlb, tc, fw, ...(hp ? [hp] : []), el('div', {class:'pmh'}, 'Reset'), rs], true);
  box.append(vm, play, sp, see, lab, fl, em, mm);
  window.__ui = {play, sp, lab};
}
// small drop-up menus for the tool bar. The panel is attached to the page (not the scrolling bar) so it is never clipped;
// on a phone it opens as a sheet along the bottom
let pmOpen = null;
function pmClose() { if (!pmOpen) return; pmOpen.pop.classList.remove('on'); pmOpen.btn.setAttribute('aria-expanded', 'false'); pmOpen = null; }
function popMenu(label, id, items, closeOnPick) {
  const btn = el('button', {class:'btn pmb', id, 'aria-haspopup':'true', 'aria-expanded':'false'}, label + ' ▾');
  const pop = el('div', {class:'pmpop', id:id + 'p', role:'menu'}); items.forEach(x => pop.append(x)); document.body.append(pop);
  btn.addEventListener('click', e => { e.stopPropagation(); const was = pmOpen?.btn === btn; pmClose(); if (was) return;
    pop.classList.add('on'); btn.setAttribute('aria-expanded', 'true'); pmOpen = {btn, pop};
    if (innerWidth < 620) { pop.style.left = pop.style.top = ''; return; }
    const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left)) + 'px';
    pop.style.top = (r.top - ph - 6 > 8 ? r.top - ph - 6 : Math.min(innerHeight - ph - 8, r.bottom + 6)) + 'px'; });
  if (closeOnPick) pop.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('select')) setTimeout(pmClose, 60); });
  return btn;
}
document.addEventListener('pointerdown', e => { if (pmOpen && !e.target.closest('.pmpop') && !e.target.closest('.pmb')) pmClose(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') pmClose(); });
function phaseHud(m) {
  let h = $('#phase'); if (!h) { h = el('div', {id:'phase'}); $('#stage').append(h); }
  const sys = m.V > 0.3, ej = m.open > 0.05, A = U.uAVo.value > 0.5;
  const ph = ej ? 'Systole: ejection' : sys ? 'Systole: isovolumic contraction' : m.A > 0.2 ? 'Diastole: atrial kick' : 'Diastole: filling';
  let p = h.querySelector('.php'); if (!p) { p = el('div', {class:'php'}); const row = el('div', {class:'phl', role:'group', 'aria-label':'How to show the blood'}); h.append(p, row, el('div', {class:'phk'}));
    for (const [k, n] of FLOW.LOOKS) row.append(el('button', {class:'btn', 'data-fl':k, 'aria-pressed':FLOW.getLook() === k ? 'true' : 'false', on:{click:() => flowLook(k)}}, n)); flowKey(); }
  const html = `<b>${ph}</b><br><span class="${A ? 'op' : 'cl'}">Tricuspid and mitral ${A ? 'OPEN' : 'closed'}</span><br><span class="${ej ? 'op' : 'cl'}">Pulmonary and aortic ${ej ? 'OPEN' : 'closed'}</span>`;
  if (p.dataset.h !== html) { p.dataset.h = html; p.innerHTML = html; }
}
// cells, speed colors, or color Doppler painted on the cut face (needs a cut, so it opens the four-chamber one)
function flowLook(k) { FLOW.setLook(k); if (k === 'slice' && (!S.cut.on || S.see)) { if (S.see) toggleSee(false); goView('4ch'); }
  document.querySelectorAll('#phase [data-fl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fl === k)); flowKey(); }
function flowKey() { const h = document.querySelector('#phase .phk'); if (!h) return; const k = FLOW.getLook();
  h.innerHTML = k === 'speed' ? '<i style="background:linear-gradient(90deg,#2346b8,#2f9fd6,#3fcf7a,#f2d53c,#f07a2a,#fff)"></i><span>slow</span><span>100</span><span>300 cm/s</span>' : k === 'slice' ? '<i style="background:linear-gradient(90deg,#5ad9ff,#000d80,#0a0305,#730000,#ffcc26)"></i><span>away from apex</span><span>toward apex</span>' : '<em style="color:#8fa6ff">blue: low oxygen</em> <em style="color:#ff8f86">red: full of oxygen</em>'; }
function showAllDev(list) { EX.showDev(list); DV2.show(list); }
function setFlow(on, quiet) { FLOW.setOn(on); $('#bflow').setAttribute('aria-pressed', on); if (on && !S.see && !S.cut.on) toggleSee(true); const h = $('#phase'); if (h) h.style.display = on ? '' : 'none';
  if (on && !quiet) explain({title:'Blood flow', what:'Blue cells carry deoxygenated blood from the venae cavae through the right atrium, across the tricuspid valve into the right ventricle and out through the pulmonary valve to the lungs. Red cells return from the lungs through the pulmonary veins into the left atrium, across the mitral valve into the left ventricle and out through the aortic valve. Valves open passively when the pressure behind them is higher and snap shut when it reverses.', look:['Diastole: the tricuspid and mitral valves swing open into the ventricles and blood pours in; the atrial kick tops up filling at the end', 'Systole: the AV valves slam shut (S1), then the pulmonary and aortic valves open and blood is ejected', 'End of ejection: the semilunar valves close (S2)', 'The box in the corner of the heart view shows the phase and which valves are open'], sugg:{view:'4ch', see:false, slow:true, label:'four-chamber cut at half speed'}}); }
function restore() {
  setTimeout(listenSync, 0);
  if (G.on) { clearInterval(G.timer); G.on = false; setTimeout(chRender, 0); }
  clearTimeout(seqTimer); paOn = false; mon.paMode = null; const pw = $('#pawhere'); if (pw) pw.textContent = '';
  S.hidden.clear(); S.iso = null; S.picked = null; closePick();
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
  // the same case list as the other simulators: groups that open, one button per case (the menu above stays in the
  // page, hidden, because the search box and other shared code pick cases through it)
  const list = el('div', {id:'clist'});
  for (const g of GROUPS) { const cs = SCEN.filter(s => s.g === g); if (!cs.length) continue;
    const box = el('div', {class:'cll'});
    cs.forEach(s => box.append(el('button', {class:'btn clb', type:'button', 'data-c':s.id, 'aria-pressed':'false', on:{click:() => loadCase(s.id)}}, s.title)));
    list.append(el('details', {class:'gbox'}, el('summary', {}, g, el('span', {class:'gn'}, String(cs.length))), box)); }
  p.append(sel, list, el('div', {id:'cbody'}));
}
// a new patient starts clean: nothing from the last case (blood flow, extra devices, a PA catheter, pacing, a picked part,
// focus rings, open menus or an old picture) is carried over to sit on top of the new heart
function clearForNewCase() {
  pmClose(); setFlow(false, true); devExit();
  devShown.clear(); document.querySelectorAll('[data-dev]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  paOn = false; mon.paMode = null; const pw = $('#pawhere'); if (pw) pw.textContent = '';
  S.iso = null; S.picked = null; closePick();
  clearFocus();
  DF.nShock = 0;
  if (DF.mode !== 'off' || DF.charged || DF.sync) { DF.charged = 0; DF.sync = false; mon.sync = false; DF.thr = 0; DF.pulseOK = false; DF.waitSync = null; dfMode('off'); }
  if (DF.open) { $('#defib')?.classList.remove('on'); DF.open = false; }
  $('#imgwin')?.classList.remove('on'); $('#m12')?.classList.remove('on');
}

window.__simCases = () => SCEN.map(c => [c.id, (c.n || c.title || c.t || c.name || c.id)]);   // case list for ../crosslink.js (tools/crosslink)
// case builder (../casebuild.js + buildkit*.js): a build rides on one of these cases and changes its fields while it is open
// A still of the 3D heart as it is now, cut in view k, for the case builder: {cv, at: {part: [x, y]}} with x and y from 0 to 1.
// The picture on screen is put back before the next frame, so nothing flickers.
let snapRT = null;
function snap(k, W, H, parts) {
  // a still of the heart as it is now, in cut or view k, W x H pixels whatever size the 3D view has on screen. It is drawn into its own
  // buffer, marked like a headset buffer so three.js gives it the same tone mapping and color space as the screen
  const cd = cutDefs()[k], {renderer, scene, camera, controls} = get(); if (!renderer.capabilities.isWebGL2) return null;
  const was = {p:camera.position.clone(), t:controls.target.clone(), q:camera.quaternion.clone(), on:S.cut.on, n:S.cut.n.clone(), d:S.cut.d, name:S.cut.name, see:S.see, f:!!focusSpr?.visible,
    asp:camera.aspect, vw:camera.view && {...camera.view}};
  const out = document.createElement('canvas'), at = {}, hid = []; out.width = W; out.height = H;
  if (!snapRT || snapRT.width !== W || snapRT.height !== H) { snapRT && snapRT.dispose(); snapRT = new THREE.WebGLRenderTarget(W, H, {samples:4, depthBuffer:true, stencilBuffer:true});
    renderer.setRenderTarget(snapRT); renderer.setRenderTarget(null); snapRT.texture.colorSpace = THREE.SRGBColorSpace; snapRT.isXRRenderTarget = true; }
  try {
    U.uInf.value.set(...target.inf); U.uKin.value.set(...target.kin); U.uDil.value.set(...target.dil); for (const [u, t] of [['uEff', 'eff'], ['uEffB', 'effb'], ['uCol', 'col'], ['uRVd', 'rvd'], ['uSept', 'sept']]) U[u].value = target[t];
    if (focusSpr) focusSpr.visible = false; S.see = false; let c = new THREE.Vector3(0, 0.9, 0), dir, tall = 13.5;
    if (cd) { const d = -cd.n.dot(cd.p); setCut(true, cd.n, d, cd.label); defectFrame(); dir = cd.cam ? cd.cam.clone() : cd.n.clone().negate(); if (k === 'axial') dir.set(0, -1, 0.02); c = cd.p.clone(); tall = {sax:9.6, aov:5.6, valve:10.5, axial:12, '4ch':12.6, lax:13.4, open:13}[k] || 12; }
    else { setCut(false); dir = new THREE.Vector3(...(VIEWS[k] || VIEWS.front).dir); tall = 15; }
    camera.clearViewOffset(); camera.aspect = W / H; camera.updateProjectionMatrix();
    const dist = tall / 2 / Math.tan(camera.fov * Math.PI / 360) * (1 + 0.08 * (target.eff || 0));
    stopFly(); camera.position.copy(c).addScaledVector(dir.normalize(), dist); camera.lookAt(c); camera.updateMatrixWorld(); aimLight(c);
    scene.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.userData && o.material.userData.alOrig) { o.visible = false; hid.push(o); } });   // loose blood cells of a flow animation
    renderer.setRenderTarget(snapRT); renderer.render(scene, camera); const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(snapRT, 0, 0, W, H, px); renderer.setRenderTarget(null);
    const g = out.getContext('2d'), im = g.createImageData(W, H); let lit = 0; for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; for (let i = 0; i < im.data.length; i += 4001 * 4) lit += im.data[i]; if (!lit) return null;   // nothing was drawn
    g.putImageData(im, 0, 0);
    for (const q of parts || []) { let p = Array.isArray(q) ? new THREE.Vector3(...q) : focusPos(q); if (!p) continue; if (cd) { const d = S.cut.n.dot(p) + S.cut.d; p = p.clone().addScaledVector(S.cut.n, Math.max(0, 0.1 - d)); }
      p = p.project(camera); const x = (p.x + 1) / 2, y = (1 - p.y) / 2; if (x > 0.03 && x < 0.97 && y > 0.04 && y < 0.96) at[q] = [x, y]; }
  } finally {
    for (const o of hid) o.visible = true; renderer.setRenderTarget(null); camera.aspect = was.asp; if (was.vw && was.vw.enabled) camera.setViewOffset(was.vw.fullWidth, was.vw.fullHeight, was.vw.offsetX, was.vw.offsetY, was.vw.width, was.vw.height); camera.updateProjectionMatrix();
    S.see = was.see; setCut(was.on, was.n, was.d, was.name); camera.position.copy(was.p); controls.target.copy(was.t); camera.quaternion.copy(was.q); camera.updateMatrixWorld(); if (focusSpr) focusSpr.visible = was.f; frame(0, 0);
    renderer.render(scene, camera); }
  return {cv:out, at};
}
window.__simBuild = {ready: () => !!cur, get: id => SCEN.find(s => s.id === id), cur: () => cur && cur.id, list: () => SCEN.map(s => s.id),
  load(id) { document.querySelector('.tab[data-p=cases]')?.click(); loadCase(id); document.querySelector('#cbody')?.scrollIntoView({block:'start'}); }};
function loadCase(id, first) {
  window.__cbLeave && window.__cbLeave();
  setTimeout(() => window.CrossSim && window.CrossSim.open(id), 0);
  if (!first && mon) clearForNewCase();
  if (G.on && G.id !== id) { clearInterval(G.timer); G.on = false; setTimeout(chRender, 0); }
  const sc = SCEN.find(s => s.id === id) || SCEN[0]; cur = sc; window.CaseWalk?.caseChanged(sc.id); curTx = -1; $('#csel').value = sc.id; document.querySelectorAll('#clist [data-c]').forEach(b => { const on = b.dataset.c === sc.id; b.setAttribute('aria-pressed', on); if (on) b.closest('details').open = true; }); patName = null; live12R = 0;
  clearTimeout(seqTimer); if (CL.isOn()) { clotStop(); CL.setOn(false); clotWide = null; }
  applyState(stateOf(sc, -1), true);
  const b = $('#cbody'); b.innerHTML = '';
  b.append(el('h2', {}, sc.title), el('p', {class:'sum'}, sc.sum));
  const pt = sc.cbpt || PT[sc.id];
  if (pt) { const row = (k, v) => v ? el('p', {}, el('b', {}, k + ': '), v) : null;
    const box = el('details', {class:'ptbox', open:''}, el('summary', {}, el('span', {}, '🧑 The patient: '), el('b', {}, pt.who)),
      ...[row('What happened', pt.story), row('History and medicines', pt.hx), row('Exam', pt.ex), row('Labs', pt.labs), row('EKG and imaging', pt.img)].filter(Boolean));
    b.append(box); }
  if (CH[sc.id]) b.append(el('button', {class:'btn sm jumptx', style:'margin:0 0 8px;padding:.3em .75em;font-size:.85em', title:'Skip the reading and go straight to treating this patient', on:{click:() => { document.querySelector('.tab[data-p=chal]')?.click(); chStart(sc.id, curLvl()); $('#p-chal')?.scrollTo?.(0, 0); }}}, '🎯 Jump to treat'));
  const im = sc.cbuilt ? null : IMG[sc.id];
  if (im) { const img = el('img', {src:im.src, alt:im.cap, loading:'lazy', on:{click:() => openImg(im)}});
    const fig = el('figure', {class:'cimg'}, img, el('figcaption', {}, el('b', {}, im.cap), el('br'), 'Real image: ', el('a', {href:im.page, target:'_blank', rel:'noopener'}, im.credit), ' (Wikimedia Commons). Tap the picture to open it in a box you can move and resize.'));
    b.append(fig); }
  if (sc.tx?.length) {
    b.append(el('h3', {}, 'Treat'));
    const row = el('div', {class:'tx'});
    row.append(el('button', {class:'btn', 'data-tx':'-1', 'aria-pressed':'true', on:{click:() => applyTx(-1)}}, 'Before treatment'));
    sc.tx.forEach((t, i) => row.append(el('button', {class:'btn', 'data-tx':i, 'aria-pressed':'false', on:{click:() => applyTx(i)}}, t.label)));
    b.append(row, el('div', {class:'note', id:'txnote'}));
  }
  b.append(el('button', {class:'btn', style:'margin-top:8px;margin-right:6px', on:{click:() => listenOpen()}}, '🩺 Listen to this heart'));
  if (['afrvr', 'postopaf', 'aflutter', 'wpwaf', 'antstemi', 'cshock', 'takotsubo', 'hfref'].includes(sc.id)) b.append(el('button', {class:'btn', style:'margin-top:8px', on:{click:() => { document.querySelector('.clotbox')?.setAttribute('open', ''); clotOpen(['antstemi', 'cshock', 'takotsubo', 'hfref'].includes(sc.id) ? 'lv' : 'laa'); }}}, '🩸 Watch a clot build up over time'));
  b.append(el('h3', {}, 'Monitor and hemodynamics'), el('table', {class:'hd', id:'hd'}));
  if (sc.how) b.append(el('h3', {}, 'How it happens'), el('p', {}, sc.how));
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
  if (sc.flow) { setFlow(true, true); flowLook(sc.flow === 'slice' ? 'slice' : 'cells'); caseFlow = true; } else if (caseFlow) { setFlow(false); flowLook('cells'); caseFlow = false; }
  setTimeout(qtxRender, 0);
  if (!first) explain({title:sc.title, what:sc.sum, look:sc.find.slice(0, 3), pearls:PEARL.case[sc.id]?.tid, tip:sc.tx?.length ? 'Try the treatments under Treat and watch what changes.' : '', sugg:{view:sc.view || 'front', see:!!sc.see, flow:!!sc.flow, focus:PEARL.case[sc.id]?.focus, label:'where it happens'}});
  // open every case on the problem itself, not just the preset view: same as pressing "Show me"
  if (!first) setTimeout(() => { if (cur === sc && !walking()) $('#explain .esug:not(.done)')?.click(); }, 650);
}
function showStage(i) {
  const c = STUDY[cur.id].course[i]; curTx = -1; clearTimeout(seqTimer);
  document.querySelectorAll('#cbody .tx .btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
  document.querySelectorAll('#cbody .course .btn').forEach(b => b.setAttribute('aria-pressed', +b.dataset.stage === i));
  const st = stateOf(cur, -1, c.set); applyState(st); hdTable(st);
  explain({title:cur.title + ': ' + c.when, what:c.text, sugg:PEARL.case[cur.id]?.focus ? {focus:PEARL.case[cur.id].focus, label:'where it happens'} : null});
}
let caseFlow = false;   // the case switched the blood flow on, so the next case without it switches it off again
function stateOf(sc, i, extra) {
  const st = {see:sc.see, hide:sc.hide, rhythm:sc.rhythm, hr:sc.hr ?? RHYTHMS[sc.rhythm].hr, vit:Object.assign({}, sc.vit), st:sc.st || null, mods:Object.assign({}, sc.mods || {}), vis:JSON.parse(JSON.stringify(sc.vis || {})), dev:[...(sc.dev || [])], lead:sc.lead || 'II', layers:sc.layers || {}, show:sc.show || {}};
  if (i >= 0) { const s = sc.tx[i].set; for (const [k, v] of Object.entries(s)) {
    if (k === 'vit') Object.assign(st.vit, v); else if (k === 'vis') Object.assign(st.vis, v); else if (k === 'dev') st.dev = [...st.dev, ...v]; else st[k] = v; }
    const q = sc.tx[i].seq; if (q && !s.rhythm) { const l = q[q.length - 1]; st.rhythm = l.rhythm; st.hr = l.hr ?? st.hr; } }   // the treatment runs through several rhythms: it ends in the last one
  if (extra) for (const [k, v] of Object.entries(extra)) {
    if (k === 'vit') Object.assign(st.vit, v); else if (k === 'vis') Object.assign(st.vis, v); else if (k === 'mods') Object.assign(st.mods, v); else if (k === 'dev') st.dev = [...st.dev, ...v]; else st[k] = v;
    if (k === 'rhythm' && extra.hr === undefined) st.hr = RHYTHMS[v]?.hr ?? st.hr; }
  return st;
}
function applyTx(i) {
  if (!cur?.tx) return; curTx = i; setTimeout(listenSync, 0);
  document.querySelectorAll('#cbody .tx .btn').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tx === i));
  $('#txnote').textContent = i >= 0 ? cur.tx[i].note : '';
  if (i >= 0) explain({title:cur.tx[i].label, what:cur.tx[i].note, sugg:PEARL.case[cur.id]?.focus ? {focus:PEARL.case[cur.id].focus, label:'where it acts'} : null});
  const st = stateOf(cur, i); clearTimeout(seqTimer);
  if (i >= 0 && cur.tx[i].shock) { shockFire(); seqTimer = setTimeout(() => { applyState(st); hdTable(st); }, 1200 / speed); return; }
  const seq = i >= 0 ? cur.tx[i].seq : null;
  if (seq) { let k = 0; const run = () => { const s = seq[k]; if (k < seq.length - 1) { eng.set({rhythm:s.rhythm, hr:s.hr ?? RHYTHMS[s.rhythm].hr}); seqTimer = setTimeout(() => { k++; run(); }, s.t * 1000 / speed); } else applyState(st); }; applyState(st, false, true); run(); }
  else applyState(st);
  hdTable(st);
}
let lastState = null;
function applyState(st, first, keepRhythm) {
  lastState = st; clearMeds(true); DRP.dripsReset(); dripVit = null; setTimeout(refreshPicture, 0);
  if (mon) mon.hist = {};   // old pressures from the last case would mix into the new readings (e.g. 210/-25)
  if (!keepRhythm) eng.set({rhythm:st.rhythm, hr:st.hr, st:st.st ? ST_SETS[st.st] : {}, mods:st.mods, prefill:first}); else { eng.st = st.st ? ST_SETS[st.st] : {}; eng.mods = st.mods; eng.gen++; }
  eng.setVitals(st.vit);
  eng.dev = {iabp:st.dev.includes('iabp'), impella:st.dev.includes('impella')};
  const v = st.vis, ter = o => [0, o?.lad ?? 0, o?.lcx ?? 0, o?.rca ?? 0];
  target.inf = ter(v.inf); target.kin = [1, v.kin?.lad ?? 1, v.kin?.lcx ?? 1, v.kin?.rca ?? 1]; target.dil = v.dil || [0, 0, 0, 0];
  target.eff = v.eff || 0; if (v.eff) target.effb = v.blood ? 1 : 0; target.col = v.col || 0; target.rvd = v.rvd || 0; target.sept = v.sept || 0; target.qa = v.qa || 0; target.qv = v.qv || 0; target.swing = v.swing || 0;
  S.aortic.stenosis = v.sten || 0; S.aortic.regurg = v.areg || 0; S.aortic.last = -1; U.uMSt.value = v.mst || 0; { const torn = cur?.id === 'mrpap' && (v.mr ?? eng.mods.mr); U.uMVP.value = v.mvp || (torn ? 1 : 0); mitralShape(torn ? {lost:[0, 1]} : v.mvp > 0.5 ? {dome:0.16, thick:1.35} : v.mst > 0 ? {fish:v.mst} : null); } U.uMVR.value = st.dev.includes('mvr') ? 1 : 0; const avx = S.meshes.find(m => m.userData.cat === 'avx'); if (avx) avx.material.color.setHex(v.sten ? 0xb9ad98 : 0xeadcc4);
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
  st = st || lastState; if (!st) return; const v = dripVit || medVit || st.vit, t = $('#hd'); if (!t) return;
  const map = v.sbp && v.dbp ? Math.round((v.sbp + 2 * v.dbp) / 3) : 0;
  const rows = [['Heart rate', v.hr || '0', '60-100', v.hr > 100 ? 'hi' : v.hr < 60 ? 'lo' : ''], ['Blood pressure (MAP)', `${v.sbp}/${v.dbp} (${map})`, 'MAP 65+', map < 65 ? 'lo' : ''],
    ['SpO₂', v.spo2 + '%', '94-100', v.spo2 < 92 ? 'lo' : ''], ['CVP / RAP', v.cvp, '2-8', v.cvp > 10 ? 'hi' : v.cvp < 2 ? 'lo' : ''],
    ['PA pressure', `${v.pas}/${v.pad}`, '15-30/4-12', v.pas > 30 ? 'hi' : ''], ['PAOP (wedge)', v.paop, '6-12', v.paop > 15 ? 'hi' : v.paop < 6 ? 'lo' : ''],
    ['Cardiac output', v.co ?? '', '4-8 L/min', v.co < 4 ? 'lo' : v.co > 8 ? 'hi' : ''], ['Cardiac index', v.ci, '2.5-4', v.ci < 2.2 ? 'lo' : v.ci > 4 ? 'hi' : ''],
    ['SVR', v.svr ?? '', '800-1200', v.svr > 1300 ? 'hi' : v.svr < 800 ? 'lo' : ''], ['SvO₂', (v.svo2 ?? '') + '%', '60-75', v.svo2 < 60 ? 'lo' : v.svo2 > 78 ? 'hi' : '']];
  const kd = cur?.kid;   // a baby or child: usual ranges for the age, and no adult-size liters per minute
  if (kd) { const [h0, h1] = kd.hr; Object.assign(rows[0], [rows[0][0], v.hr || '0', `${h0}-${h1}`, v.hr > h1 ? 'hi' : v.hr < h0 ? 'lo' : '']); Object.assign(rows[1], [rows[1][0], rows[1][1], `MAP ${kd.map}+`, map < kd.map ? 'lo' : '']); rows.splice(8, 1); rows.splice(6, 1); rows.push(['Breaths per minute', v.rr, kd.rr, v.rr > +kd.rr.split('-')[1] ? 'hi' : '']); }
  t.innerHTML = ''; rows.forEach(r => t.append(el('tr', {}, el('td', {}, r[0]), el('td', {class:r[3]}, String(r[1])), el('td', {}, r[2]))));
}

// ---------------------------------------------------------------- EKG pattern atlas
const ECGPAT = [
  {k:'lbbb', name:'Left bundle branch block', m:{lbbb:true}, what:'QRS 120 ms or more. The septum is activated right to left, so V1 shows a deep QS and I, aVL, V5 and V6 show broad, notched R waves with no septal q. ST and T point opposite to the QRS (appropriate discordance).', look:['Broad notched R in V5 and V6', 'Deep QS in V1', 'ST and T opposite the QRS'], tip:'New LBBB alone is no longer treated as a STEMI: use the (Smith-modified) Sgarbossa criteria. LBBB plus heart failure is a reason for CRT.'},
  {k:'rbbb', name:'Right bundle branch block', m:{rbbb:true}, what:'QRS 120 ms or more. The right ventricle depolarizes late, giving an rSR′ ("M" or "rabbit ears") in V1 and V2 and a wide slurred S in I, aVL, V5 and V6. T waves are inverted in V1 to V3.', look:['rSR′ in V1', 'Wide slurred S in I and V6'], tip:'Often a normal variant. New RBBB with chest pain or hypoxia: think anterior MI or massive PE.'},
  {k:'lafb', name:'Left anterior fascicular block', m:{lafb:true}, what:'The anterior fascicle of the left bundle fails, so the LV is activated from below and behind: left axis deviation (−45° to −90°), qR in I and aVL, rS in II, III and aVF, with a QRS that is still narrow.', look:['Lead I positive, aVF negative', 'Small q in aVL, small r in III'], tip:'The commonest cause of left axis deviation. With RBBB it makes bifascicular block.'},
  {k:'bifasc', name:'Bifascicular block (RBBB + LAFB)', m:{rbbb:true, lafb:true}, what:'Two of the three fascicles are blocked: RBBB plus left axis deviation. Only the posterior fascicle is left to carry every impulse to the ventricles.', look:['RBBB pattern in V1', 'Left axis deviation'], tip:'Syncope with bifascicular block suggests intermittent complete heart block: monitor and consider a pacemaker. Add a long PR and it is sometimes called "trifascicular".'},
  {k:'lvh', name:'Left ventricular hypertrophy with strain', m:{lvh:true}, what:'A thick LV makes bigger voltages: S in V1 plus R in V5 or V6 over 35 mm (Sokolow-Lyon) or R in aVL over 11 mm. The thick wall is relatively ischemic and repolarizes abnormally: downsloping ST depression and asymmetric T inversion in the lateral leads (strain).', look:['Very tall R waves in V5 and V6', 'Deep S in V1 and V2', 'Lateral ST depression and T inversion'], tip:'Causes: hypertension, aortic stenosis, HCM. Voltage criteria are insensitive in obesity and very sensitive in young thin adults.'},
  {k:'wpw', name:'Wolff-Parkinson-White (pre-excitation)', m:{delta:true}, what:'An accessory pathway (bundle of Kent) bypasses the AV node, so part of the ventricle is activated early: short PR (under 120 ms), a slurred upstroke (delta wave) and a widened QRS, with secondary ST-T changes.', look:['Short PR', 'Delta wave: slurred start of the QRS'], tip:'In pre-excited AF avoid AV-nodal blockers (adenosine, beta blockers, calcium channel blockers, digoxin, amiodarone): use procainamide or cardioversion. Ablation is curative.'},
  {k:'brugada', name:'Brugada pattern (type 1)', m:{brugada:true}, what:'A sodium channel disorder (often SCN5A) of the right ventricular outflow tract. Type 1: coved ST elevation of 2 mm or more in V1 and V2, falling into an inverted T. Only type 1 is diagnostic.', look:['Coved ST elevation in V1 and V2 only', 'Inverted T after the cove', 'Normal lateral leads'], tip:'Risk of polymorphic VT and VF, often at rest, at night or with fever. Treat fever promptly, avoid sodium channel blockers (brugadadrugs.org), ICD after syncope or arrest, isoproterenol or quinidine for VF storm.'},
  {k:'wellA', name:'Wellens type A (biphasic T)', m:{wellA:true}, what:'Biphasic T waves in V2 and V3 (up, then down) in a patient whose chest pain has settled. It marks a critical proximal LAD stenosis that has reperfused for now.', look:['T wave goes up then down in V2 and V3', 'Little or no ST elevation, no Q waves'], tip:'Do not stress test: it can trigger a large anterior MI. Admit, anticoagulate, and arrange angiography.'},
  {k:'wellB', name:'Wellens type B (deep T inversion)', m:{invTV:true}, what:'Deep, symmetric T inversion in V1 to V4 (sometimes to V6) in a pain-free patient. The more common form (about 75%), with the same meaning as type A: critical proximal LAD stenosis.', look:['Deep symmetric T inversion V1 to V4', 'Preserved R waves'], tip:'Cardiac markers may be normal. Same plan: no stress test, early angiography.'},
  {k:'dewinter', name:'de Winter T waves', m:{dewinter:true}, what:'Upsloping ST depression of 1 to 3 mm at the J point in V1 to V6, running into tall, symmetric T waves, often with 1 to 2 mm ST elevation in aVR. Seen in about 2% of acute LAD occlusions.', look:['Upsloping ST depression in the chest leads', 'Tall symmetric T waves', 'Slight ST elevation in aVR'], tip:'A STEMI equivalent: activate the cath lab even though there is no classic ST elevation.'},
  {k:'antstemi', name:'Anterior STEMI', r:'stach', hr:98, st:'lad', what:'Injury current from the front wall: ST elevation in V1 to V4 (and I and aVL with a proximal LAD lesion), with reciprocal depression inferiorly.', look:['ST elevation V1 to V4', 'Reciprocal depression in II, III, aVF'], tip:'Cath lab: first medical contact to device 90 minutes or less.'},
  {k:'infstemi', name:'Inferior STEMI', r:'sbrady', hr:54, st:'rca', what:'ST elevation in II, III and aVF with reciprocal depression in I and aVL. III higher than II suggests the RCA (and possible RV infarct); II higher than III suggests the circumflex.', look:['ST elevation II, III, aVF', 'Reciprocal depression in aVL'], tip:'Get V4R: RV infarct means avoid nitrates and give fluids for hypotension. Watch for AV block.'},
  {k:'post', name:'Lateral and posterior STEMI', st:'lcx', what:'Circumflex occlusion: ST elevation in I, aVL, V5, V6, with ST depression and tall R waves in V1 to V3, which are the posterior wall seen back to front.', look:['ST depression V1 to V3 with upright T', 'ST elevation laterally'], tip:'Record V7 to V9 on the back: 0.5 mm of ST elevation there confirms a posterior STEMI.'},
  {k:'isch', name:'Diffuse subendocardial ischemia (aVR elevation)', r:'stach', hr:112, st:'isch', what:'Widespread ST depression (I, II, V4 to V6) with ST elevation in aVR (and often V1). The inner layer of the whole LV is short of oxygen.', look:['ST elevation in aVR', 'ST depression in most other leads'], tip:'Causes: left main or three-vessel disease, or supply-demand mismatch (anemia, tachycardia, hypotension). Treat the cause; urgent angiography if ongoing pain.'},
  {k:'peri', name:'Acute pericarditis', r:'stach', hr:104, st:'peri', m:{prDep:true}, what:'Inflammation of the epicardium all around the heart: diffuse concave ST elevation in most leads, PR depression, and reciprocal ST depression and PR elevation only in aVR (and V1).', look:['Diffuse concave ST elevation', 'PR depression', 'aVR: ST down, PR up'], tip:'No reciprocal changes outside aVR and V1, no Q waves. Spodick sign: down-sloping TP segment.'},
  {k:'longqt', name:'Long QT', r:'sbrady', hr:56, m:{longQT:true}, what:'QTc over 470 ms in men or 480 ms in women (over 500 ms is high risk). Causes: drugs (antiarrhythmics, macrolides, fluoroquinolones, antipsychotics, ondansetron, methadone), low K, Mg or Ca, hypothermia, raised intracranial pressure, congenital channelopathies.', look:['Long gap from QRS to the end of the T wave'], tip:'Torsades risk: stop QT-prolonging drugs, keep K above 4 and Mg above 2, avoid bradycardia.'},
  {k:'hyperk', name:'Hyperkalemia', m:{peakedT:true}, what:'Rising potassium: tall, narrow, peaked T waves first, then flattened P waves and a long PR, then a wide QRS, and finally a sine-wave pattern before VF or asystole.', look:['Tall narrow tented T waves', 'Small P waves'], tip:'Calcium gluconate or chloride to protect the heart, then insulin and dextrose, albuterol, and remove potassium (binders, diuretics, dialysis).'},
  {k:'hypok', name:'Hypokalemia', m:{uWave:true}, what:'Low potassium: flattened T waves, ST depression and a U wave after the T (best in V2 and V3). The QT looks long because T and U merge (really a long QU).', look:['U wave after each T', 'Flat T waves'], tip:'Replace potassium and magnesium (low Mg makes K hard to correct). Risk of PVCs, VT and torsades, especially with digoxin.'},
  {k:'dig', name:'Digoxin effect', m:{dig:true}, what:'Scooped ("reverse tick" or Salvador Dali moustache) ST depression, flattened T waves and a short QT. This is the drug effect and does not mean toxicity.', look:['Sagging, scooped ST depression', 'Short QT'], tip:'Toxicity shows as arrhythmias: PVCs, atrial tachycardia with block, bidirectional VT, AV block. Check potassium and renal function.'},
  {k:'osborn', name:'Hypothermia (Osborn waves)', r:'sbrady', hr:44, m:{jwave:true, longQT:true}, what:'J (Osborn) waves: a positive hump at the end of the QRS, best in the lateral and inferior leads, growing as the temperature falls. Plus bradycardia, long PR, QRS and QT, shivering artifact.', look:['Hump at the J point', 'Slow rate, long intervals'], tip:'Handle gently: VF risk rises below 82.4 °F (28 °C). Rewarm actively.'},
  {k:'s1q3t3', name:'Right heart strain (PE pattern)', r:'stach', hr:112, m:{s1q3t3:true}, what:'Acute RV pressure load: sinus tachycardia (the commonest finding), S wave in I, Q wave and inverted T in III, T inversion in V1 to V4, and sometimes new RBBB or right axis deviation.', look:['S in lead I', 'Q and inverted T in III', 'T inversion V1 to V4'], tip:'S1Q3T3 is specific but insensitive. A normal EKG does not exclude PE.'},
  {k:'altern', name:'Low voltage and electrical alternans', r:'stach', hr:112, m:{lowVolt:true, alternans:true}, what:'A large pericardial effusion damps the voltage (QRS under 5 mm in limb leads) and the heart swings in the fluid, so QRS height alternates beat to beat.', look:['Small complexes', 'Alternating tall and short QRS'], tip:'Alternans plus tachycardia plus low voltage: think tamponade. Get an echo; pericardiocentesis if unstable.'},
];
// ---------------------------------------------------------------- rhythms
function buildRhythms() {
  const p = $('#p-rhy');
  p.append(el('p', {class:'small'}, 'Pick a rhythm to run on the monitor and the 3D heart. Turn on the conduction system and See-through to watch the impulse travel.'));
  const info = el('div', {class:'note', id:'rinfo'});
  const list = el('div', {class:'rl'});
  for (const [k, r] of Object.entries(RHYTHMS)) list.append(el('button', {class:'btn', 'data-r':k, on:{click:() => {
    eng.set({rhythm:k, hr:r.hr, st:{}, mods:k === 'pea' ? {} : {}});
    const vit = {hr:r.hr, sbp:118, dbp:72, cvp:6, pas:24, pad:10, paop:10, co:5.2, ci:2.9, svr:1100, svo2:72};
    if (['vf', 'asys', 'pea', 'tdp', 'pmvt'].includes(k)) Object.assign(vit, {sbp:20, dbp:10}); if (k === 'avb21') Object.assign(vit, {sbp:96, dbp:58}); if (k === 'chb') Object.assign(vit, {sbp:88, dbp:52}); if (k === 'vt') Object.assign(vit, {sbp:88, dbp:60});
    eng.setVitals(vit);
    target.qv = k === 'vf' ? 1 : k === 'tdp' || k === 'pmvt' ? 0.6 : 0; target.qa = k === 'af' || k === 'vf' ? 1 : 0;
    document.querySelectorAll('#p-rhy .rl .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === k)); patName = null; live12R = 0;
    info.innerHTML = `<b>${r.name}</b><br>${RINFO[k][0]}<br><span class="small">Treatment: ${RINFO[k][1]}</span>`;
    const x = RX[k]; if (x?.dev) showDevice(x.dev, true);
    if (x) explain({title:r.name, what:x.what, look:x.look, pearls:PEARL.rhythm[k]?.tid, tip:'Treatment: ' + RINFO[k][1], sugg:Object.assign({}, x, {focus:PEARL.rhythm[k]?.focus})});
  }}}, r.name));
  const cond = el('label', {class:'chk'}, el('input', {type:'checkbox', id:'rcond', on:{change:e => { S.layer.cond = e.target.checked; EX.showCond(S.layer.cond); if (e.target.checked && !S.see) toggleSee(true); syncLayerUI(); }}}), 'Show the conduction system');
  p.append(cond, info);
  buildShock(p);
  p.append(el('details', {class:'gbox', open:''}, el('summary', {}, 'Rhythms', el('span', {class:'gn'}, String(Object.keys(RHYTHMS).length))), list));
  // EKG pattern atlas: each one runs on the monitor, the live 12-lead and the 3D heart
  const plist = el('div', {class:'rl'});
  for (const pt of ECGPAT) plist.append(el('button', {class:'btn', 'data-pat':pt.k, on:{click:() => {
    eng.set({rhythm:pt.r || 'nsr', hr:pt.hr || 72, st:pt.st ? ST_SETS[pt.st] : {}, mods:Object.assign({}, pt.m || {})});
    eng.setVitals({hr:pt.hr || 72, sbp:118, dbp:72, ci:2.9}); target.qv = 0; target.qa = 0;
    document.querySelectorAll('#p-rhy .rl .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.pat === pt.k));
    info.innerHTML = `<b>${pt.name}</b><br>${pt.what}<br><span class="small">${pt.tip}</span>`;
    patName = pt.name; live12R = 0; setLive12(true); explain({title:pt.name, what:pt.what, look:pt.look, tip:pt.tip, sugg:null});
  }}}, pt.name));
  p.append(el('details', {class:'gbox'}, el('summary', {}, 'EKG patterns', el('span', {class:'gn'}, String(ECGPAT.length))), el('p', {class:'small'}, 'Each pattern runs on the live 12-lead box over the heart. Tap a lead label on the heart to see which wall it looks at.'), plist));
}

// ---------------------------------------------------------------- explore
function buildExplore() {
  const p = $('#p-exp');
  p.append(el('h2', {}, 'Explore the anatomy'), el('p', {class:'small'}, 'Drag to turn, pinch or scroll to zoom, tap any structure to name it. Use the Cut buttons under the heart for slices.'));
  buildClotUI(p);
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
    el('button', {class:'btn', on:{click:() => { if (S.picked) { S.hidden.add(S.picked); applyVis(); closePick(); } }}}, 'Hide it'),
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
    ['impella', 'Impella microaxial pump', 'Crosses the aortic valve: inlet in the LV, outlet in the ascending aorta. Unloads the LV. Watch for hemolysis, limb ischemia and position alarms.'],
    ['ecmo', 'VA-ECMO cannulas', 'Venous blood is drained from the right atrium through a femoral cannula (blue), oxygenated, and pumped back up the aorta (red). Watch for LV distension, limb ischemia, bleeding, and differential hypoxia (upper body blue while the legs are pink).'],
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
  for (const [k, t, d] of devs) p.append(el('div', {style:'margin:8px 0'}, el('button', {class:'btn', 'data-dev':k, 'aria-pressed':'false', on:{click:e => { devShown.has(k) ? devShown.delete(k) : devShown.add(k); e.target.setAttribute('aria-pressed', devShown.has(k)); if (devShown.has(k)) explain({title:t, what:DX[k]?.what || d, pearls:PEARL.dev[k]?.tid, sugg:{see:DX[k]?.see ?? true, focus:k === 'ppm' ? 'ppmV' : k, focusLabel:t, label:t.toLowerCase()}}); if (devShown.has(k) && hasBest(k)) setTimeout(() => devBest(k), 60); else if (!devShown.has(k)) devExit();
      if (lastState) { lastState.dev = [...new Set([...(lastState.dev || []).filter(x => !devs.find(dd => dd[0] === x) || devShown.has(x)), ...devShown])]; showAllDev(lastState.dev.concat(paOn ? ['pa'] : [])); eng.dev = {iabp:lastState.dev.includes('iabp'), impella:lastState.dev.includes('impella')}; } }}}, t), el('div', {class:'small', style:'margin-top:3px'}, d)));
}
const devShown = new Set();

// ---------------------------------------------------------------- cardioversion and defibrillation
let shockCount = 0;
function buildShock(p) {
  const box = el('details', {id:'shockbox', class:'gbox'});
  box.append(el('summary', {}, '⚡ Shock: cardioversion and defibrillation'),
    el('p', {class:'small'}, 'Pick a rhythm below (or load a case), choose the energy and whether to synchronize, then shock. White triangles on the EKG mark the R waves the machine will sync to.'));
  const en = el('select', {id:'shockJ', 'aria-label':'Energy', class:'btn'}, ...[50, 75, 100, 120, 150, 200, 300, 360].map(j => el('option', {value:j, ...(j === 200 ? {selected:''} : {})}, j + ' J')));
  en.value = 120;
  const sync = el('button', {class:'btn', id:'bsync', 'aria-pressed':'false', on:{click:() => { mon.sync = !mon.sync; sync.setAttribute('aria-pressed', mon.sync); sync.textContent = mon.sync ? 'Sync ON' : 'Sync off'; }}}, 'Sync off');
  const go = el('button', {class:'btn', style:'background:#5a1a12;border-color:#ef5a46;color:#fff', on:{click:() => shock(+en.value)}}, 'Shock');
  box.append(el('div', {class:'bar'}, en, sync, go, el('button', {class:'btn go', on:{click:() => dfOpen()}}, '⚡ Open the defibrillator')), el('div', {class:'note', id:'shockmsg'}),
    el('ul', {}, el('li', {}, 'Synchronized cardioversion (unstable patient with a pulse), 2025 AHA biphasic starting doses: AF 200 J, flutter 200 J, narrow-complex SVT 100 J, monomorphic VT 100 J; escalate if it fails. Sedate if time allows.'),
      el('li', {}, 'Defibrillation (no pulse: VF, pulseless VT, torsades): unsynchronized, 120 to 200 J biphasic (or the maximum), then 2 minutes of CPR before a rhythm check.'),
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
// How often a shock works, from published first-shock success rates (biphasic; monophasic needs about 1.7 times the
// energy for the same effect). Cardioversion: AF about 80-90% at 200 J, flutter and SVT over 90% at 50-100 J, VT about
// 85-95% at 100-200 J. Defibrillation ends VF in about 85-90% of first biphasic shocks, but a perfusing rhythm returns far
// less often: the heart usually shows asystole or PEA first, which is why CPR restarts straight after every shock.
const PSUCC = {af:J => 0.95 * (1 - Math.exp(-J / 105)), flutter:J => 0.98 * (1 - Math.exp(-J / 30)), svt:J => 0.98 * (1 - Math.exp(-J / 30)),
  vt:J => 0.97 * (1 - Math.exp(-J / 45)), vf:J => 0.92 * (1 - Math.exp(-J / 60))};
const effJ = J => DF.wave === 'mono' ? J * 0.6 : J;
// was the shock delivered in the vulnerable period (the upslope and peak of the T wave)? That is where R-on-T starts VF.
function onT(t) {
  const qs = eng.beats.filter(b => b.q !== null && b.q <= t && b.stroke !== undefined).map(b => b.q); if (!qs.length) return false;
  const q = Math.max(...qs), rr = 60 / Math.max(eng.hr || 60, 30), qt = Math.min(0.46, 0.4 * Math.sqrt(rr)) * (['vt', 'svt'].includes(kinR()) ? 0.9 : 1), x = t - q;
  return x > qt * 0.55 && x < qt * 1.0;
}
function shock(J) {
  const r = kinR(), msg = $('#shockmsg'), syncOn = !!mon.sync, pulseless = (eng.vit.sbp || 0) < 50, odds = DF.odds !== false;
  const say = t => { msg.innerHTML = t; explain({title:'Shock', what:t.replace(/<[^>]+>/g, ''), sugg:null}); };
  const noSync = ['vf', 'tdp', 'pmvt'].includes(r) || (r === 'vt' && pulseless);
  const organised = ['af', 'flutter', 'svt', 'vt', 'stach'].includes(r) && !noSync;
  if (['asys', 'pea'].includes(r)) return say('<b>Not shockable.</b> ' + (r === 'asys' ? 'Asystole' : 'PEA') + ': continue CPR, give epinephrine 1 mg every 3 to 5 minutes, and look for reversible causes (Hs and Ts).');
  if (noSync && syncOn) return say('<b>The shock did not fire.</b> In ' + RHYTHMS[r].name + ' there are no reliable R waves to sync to, so the machine waits. Turn sync off and defibrillate.');
  if (!noSync && !organised) return say('<b>Not indicated.</b> ' + RHYTHMS[r].name + ' is not treated with a shock. ' + (r === 'mat' ? 'MAT comes from several irritable atrial foci, so cardioversion does not stop it: treat the lung disease. ' : r === 'aivr' ? 'AIVR is a slow, benign reperfusion rhythm: watch it. ' : '') + (['sbrady', 'chb', 'mob2', 'avb1', 'mob1', 'junc', 'vpacefail', 'avb21', 'sss'].includes(r) ? 'For a symptomatic slow rhythm, use atropine or pacing (pads can pace too).' : ''));
  const tShock = eng.t + 0.02, rOnT = !syncOn && organised && r !== 'stach' && onT(tShock);
  const n = DF.nShock = (DF.nShock || 0) + 1, roll = Math.random(), wave = DF.wave === 'mono' ? ' monophasic' : '';
  shockFire();
  setTimeout(() => {
    if (noSync) {
      const pT = Math.min(0.97, PSUCC.vf(effJ(J)) + 0.03 * (n - 1));
      if (!odds) { if (J >= 120 || (wave && J >= 200)) { setRhythm('stach', 112, {sbp:92, dbp:58, spo2:93, ci:2.2}); say('<b>Shock delivered (' + J + ' J' + wave + ').</b> Teaching mode: the shock worked. An organized rhythm with a pulse returned (ROSC). Start post-arrest care: airway, oxygen to 90 to 98%, MAP 65 or more, 12-lead EKG, temperature control.'); }
        else say('<b>Shock delivered (' + J + ' J), no change.</b> Too little energy: biphasic defibrillation uses the maker\'s dose (120 to 200 J) or the maximum; monophasic 360 J. Resume CPR.'); return; }
      if (roll > pT) { say('<b>Shock ' + n + ' delivered (' + J + ' J' + wave + '): still VF.</b> About ' + Math.round(pT * 100) + '% of shocks at this energy end VF. Resume CPR straight away for 2 minutes (do not stop to check), then reassess. Epinephrine 1 mg after the 2nd shock, then every 3 to 5 minutes; amiodarone 300 mg after the 3rd shock. Consider escalating the energy or changing pad position (anterior-posterior).'); return; }
      // VF ended: what rhythm follows?
      const pRosc = Math.min(0.6, 0.3 + 0.08 * (n - 1)), out = Math.random();
      if (out < pRosc) { setRhythm('stach', 112, {sbp:92, dbp:58, spo2:93, ci:2.2}); say('<b>Shock ' + n + ' delivered (' + J + ' J' + wave + '): VF ended.</b> After 2 minutes of CPR the rhythm check shows an organized rhythm and a pulse: ROSC. Post-arrest care: airway, oxygen 90 to 98%, MAP 65 or more, 12-lead EKG (cath lab if STEMI), temperature control. Watch for re-fibrillation.'); }
      else if (out < pRosc + (1 - pRosc) * 0.55) { setRhythm('pea', 46, {sbp:0, dbp:0, spo2:60, ci:0.2}); say('<b>Shock ' + n + ' delivered: VF ended, but no pulse (PEA).</b> This is common straight after a shock: the stunned heart has electrical activity but does not pump yet. Continue CPR, epinephrine, look for Hs and Ts. Do not shock PEA.'); }
      else { setRhythm('asys', 0, {sbp:0, dbp:0, spo2:60, ci:0}); say('<b>Shock ' + n + ' delivered: VF ended in asystole.</b> Continue CPR and give epinephrine; check leads and gain. A flat line after a shock often becomes an organized rhythm with good CPR.'); }
      return;
    }
    if (r === 'stach') { say('<b>Sinus tachycardia is not shockable.</b> Treat the cause (pain, fever, hypovolemia, hypoxia, sepsis).'); return; }
    if (!syncOn && (!odds || rOnT)) { setRhythm('vf', 0, {sbp:20, dbp:10, spo2:70, ci:0.3}, 1, 1); say('<b>VF induced.</b> ' + (odds ? 'The unsynchronized shock landed on the T wave (R-on-T, the vulnerable period) and started ventricular fibrillation. ' : 'An unsynchronized shock in an organized rhythm can land on the T wave (R-on-T) and cause ventricular fibrillation. ') + 'Always turn sync on for cardioversion. Now: CPR and defibrillate with sync off.'); return; }
    const rec = {af:200, flutter:200, svt:100, vt:100}[r], key = r === 'vt' ? 'vt' : r;
    const p = odds ? Math.min(0.98, PSUCC[key](effJ(J)) + 0.05 * (n - 1)) : (J >= {af:120, flutter:50, svt:50, vt:100}[r] ? 1 : 0);
    const warn = syncOn ? '' : ' (Unsynchronized: this time it missed the T wave, but the next one might not. Turn SYNC on.)';
    if (roll < p) { setRhythm('nsr', 82, {sbp:118, dbp:72, spo2:97, ci:2.8}); say('<b>' + (syncOn ? 'Synchronized shock' : 'Shock') + ' delivered (' + J + ' J' + wave + ').</b> Converted to sinus rhythm.' + warn + ' Check the pulse and blood pressure, get a 12-lead, and continue anticoagulation where indicated.'); }
    else say('<b>' + (syncOn ? 'Synchronized shock' : 'Shock') + ' delivered (' + J + ' J' + wave + '), no change.</b>' + (odds ? ' About ' + Math.round(p * 100) + '% of shocks at this energy convert ' + RHYTHMS[r].name + '. ' : ' ') + (J < rec ? 'The 2025 AHA starting energy is ' + rec + ' J biphasic: ' : '') + 'escalate the energy, press firmly on the pads or change to anterior-posterior pads' + (r === 'af' ? ', and consider ibutilide or amiodarone before the next try' : '') + '.' + warn);
  }, 900 / Math.max(speed, 0.3));
}

// ---------------------------------------------------------------- device visibility: bright x-ray outlines, highlight on tap
// each lead or device has an outline colour; devoutline.js draws the outline and shows the device in its own colour through the walls
const DCOL = {pa:0xffd84a, pacer:0x4ad8ff, cvc:0xc08bff, iabp:0xff8a3d, impella:0x5cff9d, tavr:0xd0d8ff, pcent:0xffffff, chest:0xff6b6b, pleural:0xffa06b,
  pdrain:0xfff27a, epi:0x6be0ff, ecmo:0xff5ad1, lvad:0x9dff5a, icd:0xffe14a, pads:0xffffff, ppm:0x3ad7ff, cabg:0xff7ab0, swires:0xe0e0e0, cpb:0xff5a5a};
// colour individual leads where a device has several (atrial orange, RV cyan, LV green)
const LEADCOL = {ppm:{2:0xffa53a, 3:0x3ad7ff}, icd:{1:0x3ad7ff, 2:0xffe14a, 3:0x5cff7a}, epi:{0:0xffa53a, 1:0xffa53a, 2:0x3ad7ff, 3:0x3ad7ff}};
function devObj(k) { const o = EX.OV[k === 'impella' ? 'imp' : k]; return o?.isObject3D ? o : o?.g?.isObject3D ? o.g : null; }
function decorateDevices() {
  for (const [k, col] of Object.entries(DCOL)) {
    const g = devObj(k); if (!g) continue; g.userData.key = k;
    addOutline(k, g, m => LEADCOL[k]?.[g.children.indexOf(m)] ?? col);
  }
}
try { window.__hlOff = localStorage.getItem('hl:off') === '1'; } catch (e) {}
let hiDev = null, hiUntil = 0;
function highlightDevice(k) { hiDev = k; hiUntil = performance.now() + 6000; }
function ghostFrame() {
  if (hiDev && performance.now() > hiUntil) hiDev = null;
  // a tapped device gets the shared selection outline instead of its own, so there are never two rings
  outlineFrame({framed:S.quiet || null, hi:hiDev, tapped:GLOW?.selected ? selDev : null, off:!!window.__hlOff, see:S.see});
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
    if (on) { if (!S.see && !['chest', 'pleural', 'pads', 'swires', 'epi'].includes(k)) toggleSee(true); highlightDevice(k); explain({title:t, what:DX[k]?.what || DEVTXT[k] || '', pearls:PEARL.dev[k]?.tid, sugg:{see:true, focus:k === 'ppm' ? 'ppmV' : k, focusLabel:t, label:t.toLowerCase()}}); if (hasBest(k)) setTimeout(() => devBest(k), 60); } else devExit();
  }}}, el('i', {class:'sw', style:'background:#' + (DCOL[k] ?? 0xffffff).toString(16).padStart(6, '0')}), t));
  box.append(el('div', {class:'eb'}, el('p', {class:'small'}, 'Tap to show or hide. Each device keeps its real color and has a glowing outline, also where it runs inside the heart. Tap one here and the anatomy around it fades back. Pacemaker lead outlines: atrial orange, RV cyan, LV green.'), grid));
  document.body.append(box); makeDrag(box, box.querySelector('.eh'));
  return box;
}
const DEVTXT = {};
const DEVNAME = {asd:'Atrial septal defect', asdocc:'ASD occluder', ppm:'Permanent pacemaker', pacer:'Temporary pacing lead', icd:'ICD / CRT', epi:'Epicardial wires', pa:'PA catheter', cvc:'Central line', iabp:'IABP', impella:'Impella', ecmo:'VA-ECMO', lvad:'LVAD', tavr:'TAVR', cabg:'CABG grafts', cpb:'Bypass circuit', chest:'Mediastinal chest tubes', pleural:'Pleural chest tube', pdrain:'Pericardial drain', pads:'Defibrillator pads', swires:'Sternal wires', dissect:'Aortic dissection flap', veg:'Vegetation', vsd:'Septal rupture'};

// ---------------------------------------------------------------- explainer popup (draggable) and pacing visuals
function showDevice(k, on) {
  on ? devShown.add(k) : devShown.delete(k); setTimeout(refreshPicture, 0);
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
  if (g.focus && hasBest(g.focus === 'ppmV' ? 'ppm' : g.focus)) { devBest(g.focus === 'ppmV' ? 'ppm' : g.focus); return; }
  if (g.focus) { const inside = INSIDE.has(g.focus) || !!EX.OV.tips?.[g.focus]; if (inside && !S.see && !S.cut.on && g.see !== false) toggleSee(true); focusOn(g.focus, g.focusLabel, !S.cut.on); }
  else if (!g.view) { const k = curView; goView(k); }
}
// "Show me" spotlight: a pulsing ring and label on the structure, and the camera flies to it
const FP = {asd:'Atrial septal defect', sn:'Sinus node', avn:'AV node', MV:'Mitral valve', TV:'Tricuspid valve', AV:'Aortic valve', PV:'Pulmonary valve', cRA:'Right atrium', cRV:'Right ventricle', cLA:'Left atrium', cLV:'Left ventricle', apex:'Apex',
  laa:'Left atrial appendage', lad:'LAD', lcx:'Circumflex', rca:'Right coronary artery', aorta:'Aorta', pa:'Pulmonary arteries', peri:'Pericardium', septum:'Interventricular septum',
  ppmA:'Atrial lead tip', ppmV:'Ventricular lead tip', rv:'RV lead tip', lv:'LV lead (coronary sinus)', epiA:'Atrial epicardial wires', epiV:'Ventricular epicardial wires', tcp:'Pads'};
const INSIDE = new Set(['asd', 'sn', 'avn', 'MV', 'TV', 'AV', 'PV', 'cRA', 'cRV', 'cLA', 'cLV', 'laa', 'septum', 'pacer', 'icd', 'impella', 'cvc', 'pa', 'tavr', 'ppm']);
let focusSpr = null, focusLbl = null, focusUntil = 0, focusKeyOn = null;
// the spotlight ring goes as soon as something else is picked or opened, so it never points at the wrong part (e.g. the LAD)
function clearFocus() { if (focusSpr?.visible) { focusSpr.visible = false; focusLbl.style.display = 'none'; } focusKeyOn = null; }
function buildFocus() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(64, 64, 48, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 6; x.strokeStyle = '#ffe14a'; x.beginPath(); x.arc(64, 64, 48, 0, Math.PI * 2); x.stroke();
  focusSpr = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), depthTest:false, depthWrite:false, transparent:true, toneMapped:false}));
  focusSpr.renderOrder = 60; focusSpr.visible = false; get().root.add(focusSpr);
  focusLbl = el('div', {class:'lbl focuslbl'}); focusLbl.style.display = 'none'; $('#labels').append(focusLbl);
}
function focusPos(k) {
  if (k === 'AV' && S.aortic) return S.aortic.c.clone();
  if (k === 'sn' || k === 'avn') return EX.OV.nodes[k === 'sn' ? 'sa' : 'avn'].position.clone();   // in lmk.json these two are directions, not places
  if (k === 'apex') return new THREE.Vector3(...S.lmk.apex).lerp(new THREE.Vector3(...S.lmk.cLV), 0.12);
  if (S.lmk[k]) return new THREE.Vector3(...S.lmk[k]);
  if (k === 'laa') { const m = EX.OV.laa?.children?.[0]; if (m) return m.position.clone(); }
  if (k === 'septum') return new THREE.Vector3(...S.lmk.cLV).lerp(new THREE.Vector3(...S.lmk.cRV), 0.5);
  if (k === 'wRV') {   // the outer wall of the right ventricle, in the plane of the four chambers: where a ray from outside first meets muscle
    const L = new THREE.Vector3(...S.lmk.cLV), ax = new THREE.Vector3(...S.lmk.apex).sub(L).normalize(), a = new THREE.Vector3(...S.lmk.cRV), d = a.clone().sub(L); d.addScaledVector(ax, -d.dot(ax)).normalize(); a.addScaledVector(ax, 1);
    const h = new THREE.Raycaster(a.clone().addScaledVector(d, 12), d.clone().negate(), 0, 12).intersectObjects(S.meshes.filter(m => /^Heart wall/.test(m.userData.name || '')), false)[0]; return h ? h.point.addScaledVector(d, -.12) : a.addScaledVector(d, 2); }
  const re = {lad:/^Left anterior desc/, lcx:/^Circumflex/, rca:/^Right coronary/, aorta:/^Ascending aorta/, pa:/^Pulmonary trunk and arteries$/, peri:/^Pericardium/}[k];
  if (re) { const m = S.meshes.find(m => re.test(m.userData.name || '')); if (m) { m.geometry.computeBoundingSphere(); return m.localToWorld(m.geometry.boundingSphere.center.clone()); } }
  const T = EX.OV.tips || {}; if (T[k]) return T[k].clone();
  const g = devObj(k); if (g) { const was = g.visible; g.visible = true; const bx = new THREE.Box3().setFromObject(g); g.visible = was; if (!bx.isEmpty()) return bx.getCenter(new THREE.Vector3()); }
  return null;
}
function focusOn(k, label, fly, quiet) {
  const p = focusPos(k); if (!p) return false;
  if (devObj(k) && !(lastState?.dev || []).includes(k) && !devShown.has(k) && k !== 'pa') showDevice(k, true);
  if (devObj(k)) highlightDevice(k);
  if (quiet) clearFocus(); focusSpr.position.copy(p); focusSpr.visible = !quiet; focusKeyOn = quiet ? null : k; focusUntil = performance.now() + 6000;
  focusLbl.textContent = '👁 ' + (label || FP[k] || DEVNAME[k] || k);
  if (fly && S.cut.on) {   // in a cutaway keep facing the cut and only move in on the spot
    const cd = cutDefs()[curView], n = S.cut.n, q = p.clone().addScaledVector(n, -(n.dot(p) + S.cut.d)), dir = (cd?.cam ? cd.cam.clone() : n.clone().negate()); if (curView === 'axial') dir.set(0, -1, 0.02);
    const c0 = cd ? cd.p.clone().addScaledVector(n, -(n.dot(cd.p) + S.cut.d)) : q; flyTo(c0.lerp(q, 0.45), dir, defaultDist() * 0.62); }
  else if (fly) { const d = p.clone(); d.y *= 0.4; if (d.length() < 1) d.set(0, 0.12, 1); d.normalize().addScaledVector(new THREE.Vector3(0, 0.15, 1), 0.7).normalize();
    flyTo(p.clone().multiplyScalar(0.55), d, defaultDist() * 0.72); }
  return true;
}
// move in on a part without changing the direction of the current view or cut
function zoomAt(k) {
  const p = focusPos(k); if (!p) return false; clearFocus();
  if (S.cut.on) {   // stay square to the cut and go close to the part
    const cd = cutDefs()[curView], n = S.cut.n, q = p.clone().addScaledVector(n, -(n.dot(p) + S.cut.d)), c0 = cd ? cd.p.clone().addScaledVector(n, -(n.dot(cd.p) + S.cut.d)) : q, dir = cd?.cam ? cd.cam.clone() : n.clone().negate(); if (curView === 'axial') dir.set(0, -1, 0.02);
    flyTo(c0.lerp(q, 0.75), dir, defaultDist() * ({sax:0.34, aov:0.22, valve:0.4, axial:0.42, '4ch':0.4, lax:0.4}[curView] || 0.55)); return true; }
  const v = VIEWS[curView] || VIEWS.front; flyTo(p.clone().multiplyScalar(0.8), new THREE.Vector3(...v.dir).normalize(), defaultDist() * (S.see ? 0.82 : 0.6)); return true;
}
// labels with a pointer line for the parts a Step by step step talks about
let calls = [];
function callouts(list) {
  for (const c of calls) c.e.remove(); calls = [];
  for (const [k, text] of list) { const p = focusPos(k); if (!p) continue; const e = el('div', {class:'lbl call'}, text, el('i', {class:'tagline'})); e.style.display = 'none'; $('#labels').append(e); calls.push({p, e, ln:e.querySelector('i')}); }
}
function callFrame() {
  if (!calls.length) return; const cv = get().renderer.domElement, W = cv.clientWidth, H = cv.clientHeight, wp = $('#cwpan.on:not(.fold)')?.getBoundingClientRect(), cr = cv.getBoundingClientRect();
  const right = wp && wp.left > cr.left + W * 0.4 && wp.top < cr.bottom ? Math.min(W, wp.left - cr.left) : W, cap = $('#w3cap'), top = cap && !cap.hidden ? cap.offsetTop + cap.offsetHeight + 8 : 50, busy = [];
  const it = calls.map(c => { let q = c.p; if (S.cut.on) { const d = S.cut.n.dot(q) + S.cut.d; q = q.clone().addScaledVector(S.cut.n, Math.max(0, 0.1 - d)); } return Object.assign(c, {s:project(q)}); }).sort((a, b) => a.s.y - b.s.y);
  for (const c of it) { const {s, e, ln} = c; if (s.behind || s.x < 4 || s.x > right - 4 || s.y < 4 || s.y > H - 4) { e.style.display = 'none'; continue; }
    e.style.display = ''; const w = c.w || (c.w = e.offsetWidth), h = c.h || (c.h = e.offsetHeight), side = c.side = c.side && Math.abs(s.x - right / 2) < right * .05 ? c.side : s.x < right / 2 ? -1 : 1;   // chosen anew while the camera flies in, steady once it stands near the middle
    const reach = Math.min(H * 0.3, 190); let x = side < 0 ? s.x - reach - w : s.x + reach, y = s.y - 46; x = Math.max(8, Math.min(right - w - 8, x)); y = Math.max(top, Math.min(H - h - 60, y));
    let up = false; for (let k = 0; k < 14 && busy.some(b => x < b.x + b.w + 6 && x + w + 6 > b.x && y < b.y + b.h + 6 && y + h + 6 > b.y); k++) { if (!up && y + 2 * h + 8 > H - 56) up = true; y += up ? -(h + 8) : h + 8; } busy.push({x, y, w, h});
    e.style.transform = `translate(${x}px,${y}px)`; const x0 = s.x < x ? 0 : s.x > x + w ? w : Math.max(6, Math.min(w - 6, s.x - x)), y0 = s.y > y + h ? h : s.y < y ? 0 : h / 2, dx = s.x - x - x0, dy = s.y - y - y0;
    ln.style.cssText = `left:${x0}px;top:${y0}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`; }
}
// one box over the top left of the 3D view says what it shows at this step, with a key to the colors
function caption(o) {
  let c = $('#w3cap'); if (!c) { c = el('div', {id:'w3cap'}); $('#stage').append(c); }
  document.body.classList.toggle('w3on', !!o); c.hidden = !o; if (!o) return; c.innerHTML = '';
  c.append(el('b', {}, o.head)); if (o.cap) c.append(el('div', {}, o.cap));
  if (o.keys?.length) c.append(el('div', {class:'ky'}, o.keys.map(([col, t]) => el('span', {}, el('i', {style:'background:' + col}), t))));
}
function focusFrame() {
  callFrame();
  if (!focusSpr?.visible) return; const now = performance.now();
  if (now > focusUntil) { focusSpr.visible = false; focusLbl.style.display = 'none'; return; }
  const s = window.__hlOff ? 0.001 : 2.6 + 0.6 * Math.sin(now / 170); focusSpr.scale.set(s, s, 1);
  const pp = project(focusSpr.position); focusLbl.style.display = pp.behind ? 'none' : ''; focusLbl.style.transform = `translate(${pp.x + 22}px,${pp.y - 30}px)`;
}
// keep the heart clear of the info box: when the box sits over the left of a wide view, slide the picture right
function panelShift() {
  const cv = get().renderer.domElement.parentElement, e = $('#explain'); if (!cv) return;
  const cr = cv.getBoundingClientRect(); let sh = 0;
  // the box ends above the bottom of the 3D view, so it never covers the view buttons under it (unless resized by hand)
  if (e && e.classList.contains('on') && innerWidth > 760 && !e.style.height) { const et = e.getBoundingClientRect().top; if (et < cr.bottom) e.style.maxHeight = Math.max(180, Math.floor(cr.bottom - et - 8)) + 'px'; }
  // the Step by step box on the right: slide the picture left by half of what it covers
  const w = $('#cwpan.on:not(.fold)'); if (w && cr.width >= 640 && !w.classList.contains('winbig')) { const r = w.getBoundingClientRect(); if (r.left > cr.left + cr.width * 0.4 && r.left < cr.right && r.top < cr.bottom - 80) sh = -Math.min((cr.right - r.left) / 2, cr.width * 0.24); }
  if (e && e.classList.contains('on') && !e.classList.contains('min') && cr.width >= 640) {
    const er = e.getBoundingClientRect();
    if (er.height > 120 && er.right > cr.left && er.left < cr.left + cr.width * 0.4 && er.bottom > cr.top + 40 && er.top < cr.bottom - 40) sh += Math.min((er.right - cr.left) / 2, cr.width * 0.24);
  }
  // the step box over the top: the picture moves down by half of what it covers
  const cap = $('#w3cap'); let dn = cap && !cap.hidden ? Math.max(0, Math.min(cr.height * 0.16, (cap.offsetTop + cap.offsetHeight - 40) / 2)) : 0;
  // on a phone the step box covers the bottom of the view: center the heart in what is left between the two
  if (w && cr.width < 640 && !w.classList.contains('winbig')) { const b = w.getBoundingClientRect().top - cr.top, t = cap && !cap.hidden ? cap.offsetTop + cap.offsetHeight : 0; if (b > t + 60 && b < cr.height) dn = Math.max(-cr.height * 0.3, Math.min(cr.height * 0.2, (t + b) / 2 - cr.height / 2)); }
  setShift(sh, dn);
}
setInterval(panelShift, 250);
const walking = () => !!document.querySelector('#cwpan.on');
let walkSync = false;   // the 3D is being moved by Step by step: that box already explains the step, so no second box opens
function explain({title, what, look, tip, sugg, leads, pearls}) {
  if (walkSync) { $('#explain')?.classList.remove('on'); clearFocus(); return; }
  let b = $('#explain');
  if (!b) {
    b = el('div', {id:'explain', role:'dialog', 'aria-label':'What is going on'},
      el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}), el('button', {class:'emin', 'aria-label':'Minimize', on:{click:() => b.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => b.classList.remove('on')}}, '×')),
      el('div', {class:'eb'}));
    document.body.append(b); makeDrag(b, b.querySelector('.eh'));
  }
  if (!sugg?.focus || sugg.focus !== focusKeyOn) clearFocus();
  b.querySelector('.et').textContent = title;
  const body = b.querySelector('.eb'); body.innerHTML = '';
  if (sugg) { const btn = el('button', {class:'btn esug', on:{click:() => { applySugg(sugg); btn.textContent = '✓ Showing: ' + (sugg.label || suggLabel(sugg)); btn.classList.add('done'); if (innerWidth < 760) b.classList.add('min'); }}}, '👁 Show me: ' + (sugg.label || suggLabel(sugg))); body.append(btn); }
  body.append(el('p', {}, what));
  if (look?.length) body.append(el('div', {class:'el'}, 'What to look for'), el('ul', {}, look.map(x => el('li', {}, x))));
  if (pearls?.length) body.append(el('div', {class:'el'}, 'Tidbits'), el('ul', {class:'tid'}, pearls.map(x => el('li', {}, x))));
  if (tip) body.append(el('p', {class:'small'}, tip));
  if (leads) { const row = el('div', {class:'leadchips'}); const info = el('p', {class:'small', id:'leadinfo'});
    for (const L of LEADS) row.append(el('button', {class:'btn lchip', 'data-l':L, style:'border-color:' + L3.WALL[L3.WALLOF[L]].css + ';color:' + L3.WALL[L3.WALLOF[L]].css, on:{click:() => {
      const same = row.querySelector(`[data-l="${L}"]`).getAttribute('aria-pressed') === 'true';
      row.querySelectorAll('.lchip').forEach(x => x.setAttribute('aria-pressed', !same && x.dataset.l === L)); L3.select(same ? null : L);
      const w = L3.WALLOF[L], st = eng.st?.v ? leadOf(eng.st.v.map(x => x * eng.st.m), L) : 0;
      info.innerHTML = same ? '' : L3.LEADINFO[L] + (w !== 'avr' ? ' Wall: <b>' + w + '</b> (' + L3.WALL[w].art + ').' : '') + (st > 0.07 ? ' <b style="color:#ff8a80">ST elevated now.</b>' : st < -0.07 ? ' <b style="color:#8ab4ff">ST depressed now (reciprocal or ischemia).</b>' : '') + (LEADTIP[L] ? '<br><span style="color:#7fd3e6">Tidbit:</span> ' + LEADTIP[L] : '') + (same ? '' : '<br><span class="small">The glowing patch on the heart is the wall this lead looks at.</span>');
      if (!same) { mon.lead = L; $('#lead').value = L; mon.resize(); }
    }}}, L));
    body.append(el('div', {class:'el'}, 'Tap a lead'), row, info); }
  const tg = together(ctxNow());
  if (tg.length) body.append(el('div', {class:'el'}, 'Putting it together'), el('div', {}, tg.slice(0, 4).map(r => el('div', {class:'combo ' + r.lvl}, el('b', {}, (r.lvl === 'danger' ? '⚠ ' : r.lvl === 'caution' ? '! ' : '💡 ') + r.title), el('div', {}, r.text)))),
    tg.length > 4 ? el('button', {class:'btn sm', on:{click:() => openPicture()}}, 'See all ' + tg.length + ' in Clinical picture') : '');
  b.classList.add('on'); b.classList.remove('min');
  refreshPicture();
}
// everything switched on right now, for the combination rules
function ctxNow() {
  const v = medVit || lastState?.vit || eng.vit;
  return {case:cur?.id, rhythm:eng.rhythm, dev:new Set([...(lastState?.dev || []), ...devShown, ...(paOn ? ['pa'] : [])]), meds:new Set(medOn), vit:v, st:eng.st?.v ? eng.st : null, mods:eng.mods || {}, vis:lastState?.vis || {}};
}
// "Clinical picture": every active item with its tidbits, and all the combination rules that apply
function openPicture() {
  let p = $('#picture');
  if (!p) { p = el('div', {id:'picture', class:'float', role:'dialog', 'aria-label':'Clinical picture'},
      el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, '🧠 Clinical picture'), el('button', {class:'emin', 'aria-label':'Minimize', on:{click:() => p.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => { p.classList.remove('on'); $('#bpic')?.setAttribute('aria-pressed', 'false'); }}}, '×')),
      el('div', {class:'eb'}));
    document.body.append(p); makeDrag(p, p.querySelector('.eh')); }
  p.classList.add('on'); p.classList.remove('min'); $('#bpic')?.setAttribute('aria-pressed', 'true'); refreshPicture(true);
}
let picKey = '';
function refreshPicture(force) {
  const p = $('#picture'); if (!p || !p.classList.contains('on')) return;
  const c = ctxNow(), key = [c.case, c.rhythm, [...c.dev].sort(), [...c.meds].sort(), curTx].join('|');
  if (!force && key === picKey) return; picKey = key;
  const body = p.querySelector('.eb'); body.innerHTML = '';
  const tg = together(c);
  body.append(el('p', {class:'small'}, 'Each item on its own, then what changes when they are combined. It updates as you change the case, rhythm, devices and drugs.'));
  if (tg.length) { body.append(el('div', {class:'el'}, 'Putting it together (' + tg.length + ')'));
    for (const r of tg) body.append(el('div', {class:'combo ' + r.lvl}, el('b', {}, (r.lvl === 'danger' ? '⚠ ' : r.lvl === 'caution' ? '! ' : '💡 ') + r.title), el('div', {}, r.text))); }
  else body.append(el('p', {class:'small'}, 'No interactions flagged for this combination. Try adding a drug or device: for example diltiazem in the WPW case, or nitroglycerin in the inferior STEMI case.'));
  const sec = (h, sub, items, fk) => { if (!items?.length) return; const d = el('details', {open:''}, el('summary', {}, el('b', {}, h), sub ? el('span', {class:'small'}, ' · ' + sub) : null), el('ul', {class:'tid'}, items.map(x => el('li', {}, x))));
    if (fk) d.append(el('button', {class:'btn sm', on:{click:() => focusOn(fk, h, true)}}, '👁 Show where')); body.append(d); };
  const sc = SCEN.find(x => x.id === c.case); if (sc && c.case !== 'normal') sec('Case: ' + sc.title, curTx >= 0 ? 'after ' + sc.tx[curTx].label : '', PEARL.case[c.case]?.tid, PEARL.case[c.case]?.focus);
  sec('Rhythm: ' + RHYTHMS[c.rhythm].name, (eng.hrNow() || 0) + ' a minute', PEARL.rhythm[c.rhythm]?.tid, PEARL.rhythm[c.rhythm]?.focus);
  for (const d of c.dev) sec('Device: ' + (DEVNAME[d] || d), '', PEARL.dev[d]?.tid, d === 'ppm' ? 'ppmV' : d);
  for (const id of c.meds) { const m = MEDS.find(x => x.id === id); sec('Drug: ' + m.name, m.dose, [m.use, ...(PEARL.med[id] || []), 'Watch for: ' + m.watch]); }
}
function suggLabel(g) { const v = {front:'front view', '4ch':'four-chamber cut', lax:'long-axis cut', sax:'short-axis cut', valve:'valve plane', aov:'aortic valve from above', open:'open front', axial:'CT slice', back:'back view', apex:'apex view', peview:'pulmonary arteries'}[g.view] || 'suggested view';
  return [v, g.see ? 'see-through' : '', g.cond ? 'conduction system' : '', g.dev ? 'pacemaker leads' : '', g.slow ? 'half speed' : '', g.flow ? 'blood flow' : ''].filter(Boolean).join(', '); }
// drag a popup by its header with mouse or finger; stays inside the window
function makeDrag(box, handle) {
  addResize(box);
  let sx, sy, bx, by, on = false;
  handle.style.touchAction = 'none'; handle.style.cursor = 'grab';
  handle.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; on = true; handle.setPointerCapture(e.pointerId); handle.style.cursor = 'grabbing';
    const r = box.getBoundingClientRect(), pr = box.offsetParent && getComputedStyle(box).position !== 'fixed' ? box.offsetParent.getBoundingClientRect() : {left:0, top:0};
    bx = r.left - pr.left; by = r.top - pr.top; sx = e.clientX; sy = e.clientY; box.style.right = 'auto'; box.style.bottom = 'auto'; box.style.left = bx + 'px'; box.style.top = by + 'px'; e.preventDefault(); });
  handle.addEventListener('pointermove', e => { if (!on) return; const r = box.getBoundingClientRect();
    const pr = getComputedStyle(box).position !== 'fixed' && box.offsetParent ? box.offsetParent.getBoundingClientRect() : {left:0, top:0};
    const nx = Math.max(-pr.left, Math.min(innerWidth - pr.left - 60, bx + e.clientX - sx)), ny = Math.max(-pr.top, Math.min(innerHeight - pr.top - 40, by + e.clientY - sy));
    box.style.left = nx + 'px'; box.style.top = ny + 'px'; box.dataset.moved = '1'; });
  const end = () => { on = false; handle.style.cursor = 'grab'; };
  handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
}
// ---------------------------------------------------------------- floating boxes stay out of each other's way
// The info box, picture, device menu, defibrillator, listening panel, image viewer and live 12-lead all open in the same
// corners. When one opens on top of another it steps down and across; the one you touch comes to the front; on a phone
// the others shrink to their title bars and stack above it so nothing hides behind anything else.
const FLOATS = ['explain', 'picture', 'devmenu', 'defib', 'dripbox', 'listen', 'imgwin', 'live12', 'pvbox', 'echobox', 'linebox', 'cathbox'], FSEL = FLOATS.map(f => '#' + f).join(',');
let floatZ = 48; const fState = new Map();
function fOpen(e) { return !!e && getComputedStyle(e).display !== 'none'; }
function fRaise(e) { if (floatZ > 140) { FLOATS.forEach(f => { const x = document.getElementById(f); if (x) x.style.zIndex = ''; }); floatZ = 48; } e.style.zIndex = String(++floatZ); }
function fReset(e) { if (e.dataset.moved || !e.dataset.casc) return; ['left', 'top', 'right', 'bottom'].forEach(k => e.style[k] = ''); delete e.dataset.casc; }
function fCanMin(e) { return ['explain', 'picture', 'defib', 'listen', 'live12', 'pvbox', 'echobox', 'linebox', 'cathbox'].includes(e.id); }
function fOpened(e) {
  fRaise(e); const others = FLOATS.map(f => document.getElementById(f)).filter(x => x && x !== e && fOpen(x));
  if (innerWidth < 760) {
    others.forEach(x => { if (fCanMin(x) && !x.dataset.moved) x.classList.add('min'); });
    requestAnimationFrame(() => {   // stack the shrunken title bars above the open box
      const r = e.getBoundingClientRect(); let y = innerHeight - r.top + 6;
      others.filter(x => !x.dataset.moved && x.classList.contains('min')).forEach(x => { x.style.top = 'auto'; x.style.bottom = y + 'px'; x.dataset.casc = '1'; y += x.getBoundingClientRect().height + 6; });
    });
    return;
  }
  if (e.dataset.moved) return;
  // cascade like desktop windows: step down and across until no other open box has its title bar at the same height
  for (let k = 0; k < 6; k++) {
    const r = e.getBoundingClientRect();
    const hit = others.some(x => { const q = x.getBoundingClientRect(); return Math.abs(q.top - r.top) < 34 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 60; });
    if (!hit || r.top + 120 > innerHeight) break;
    e.style.top = (r.top + 38) + 'px'; e.style.bottom = 'auto';
    if (r.left + r.width / 2 < innerWidth / 2) e.style.left = (r.left + 38) + 'px'; else e.style.right = Math.max(4, innerWidth - r.right + 38) + 'px';
    e.dataset.casc = '1';
  }
}
function fScan() {
  for (const f of FLOATS) { const e = document.getElementById(f); if (!e) continue;
    const st = fOpen(e) ? (e.classList.contains('min') ? 'min' : 'open') : 'shut', was = fState.get(f) || 'shut'; fState.set(f, st);
    if (st === 'open' && was !== 'open') fOpened(e);
    if (st === 'shut' && was !== 'shut') fReset(e); }
}
new MutationObserver(recs => { if (recs.some(r => r.target === document.body || FLOATS.includes(r.target.id))) requestAnimationFrame(fScan); }).observe(document.body, {attributes:true, attributeFilter:['class'], subtree:true});
new MutationObserver(() => requestAnimationFrame(fScan)).observe(document.body, {childList:true});
document.addEventListener('pointerdown', ev => { const f = ev.target.closest?.(FSEL); if (f) fRaise(f); }, true);
// keep moved boxes on screen after the window is resized or the phone is turned
addEventListener('resize', () => { for (const f of FLOATS) { const e = document.getElementById(f); if (!e || !fOpen(e) || !e.style.left || e.style.left === 'auto') continue;
  const r = e.getBoundingClientRect(); if (r.left > innerWidth - 60) e.style.left = Math.max(0, innerWidth - r.width - 4) + 'px'; if (r.top > innerHeight - 40) e.style.top = Math.max(0, innerHeight - Math.min(r.height, innerHeight) - 4) + 'px'; } });
// resize a popup from its bottom-right corner with mouse or finger
function addResize(box) {
  if (box.querySelector(':scope > .rsz')) return;
  const h = el('div', {class:'rsz', title:'Drag to resize'}); box.append(h);
  let sx, sy, w0, h0, on = false;
  h.addEventListener('pointerdown', e => { on = true; h.setPointerCapture(e.pointerId); const r = box.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; w0 = r.width; h0 = r.height;
    const pr = getComputedStyle(box).position === 'fixed' || !box.offsetParent ? {left:0, top:0} : box.offsetParent.getBoundingClientRect();
    box.style.left = (r.left - pr.left) + 'px'; box.style.top = (r.top - pr.top) + 'px'; box.style.right = 'auto'; box.style.bottom = 'auto'; e.preventDefault(); e.stopPropagation(); });
  h.addEventListener('pointermove', e => { if (!on) return; const r = box.getBoundingClientRect();
    box.style.width = Math.max(220, Math.min(innerWidth - r.left - 4, w0 + e.clientX - sx)) + 'px'; box.style.height = Math.max(110, Math.min(innerHeight - r.top - 4, h0 + e.clientY - sy)) + 'px';
    box.style.maxHeight = 'none'; box.style.maxWidth = 'none'; box.classList.add('sized'); box.dataset.moved = '1'; });
  const end = () => { on = false; fitText(box); }; h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  // text grows and shrinks with the box, then shrinks further if needed so it all fits without scrolling
  const base = parseFloat(getComputedStyle(box).fontSize) || 14; box.dataset.fbase = base;
  new ResizeObserver(() => fitText(box)).observe(box);
  new MutationObserver(() => { if (box.classList.contains('sized')) requestAnimationFrame(() => fitText(box)); }).observe(box, {childList:true, subtree:true});
}
function fitText(box) {
  if (!box.classList.contains('sized') || box.classList.contains('min') || box._fitting) return;
  box._fitting = true;
  const base = +box.dataset.fbase || 14, w = box.getBoundingClientRect().width, eb = box.querySelector('.eb');
  let f = Math.max(11, Math.min(26, base * w / 360));
  box.style.fontSize = f + 'px';
  if (eb) for (let i = 0; i < 24 && eb.scrollHeight > eb.clientHeight + 1 && f > 11; i++) { f -= 0.5; box.style.fontSize = f + 'px'; }
  setTimeout(() => { box._fitting = false; }, 0);
}
// enlarge the heart view: shrink the side panel, monitor and buttons
function setBig(on) { document.body.classList.toggle('big', on); document.querySelectorAll('[data-big]').forEach(b => { b.setAttribute('aria-pressed', on); b.textContent = on ? '⤡ Smaller heart' : '⤢ Enlarge heart'; });
  setTimeout(() => { window.dispatchEvent(new Event('resize')); if (mon) mon.resize(); }, 60); if (on && innerWidth < 960) setTimeout(() => $('#stage').scrollIntoView({block:'start', behavior:'smooth'}), 120); }
function setSolo(on) { document.body.classList.toggle('solo', on); document.querySelectorAll('[data-solo]').forEach(b => { b.setAttribute('aria-pressed', on); b.textContent = on ? '☰ Show menus' : '⛶ Heart only'; }); setTimeout(() => window.dispatchEvent(new Event('resize')), 60); }
function buildBig() {
  $('#stage').append(el('div', {id:'stagebtns'}, el('button', {class:'sbtn', 'data-solo':'1', 'aria-pressed':'false', title:'Hide the side and bottom menus so the heart fills the screen', on:{click:() => setSolo(!document.body.classList.contains('solo'))}}, '⛶ Heart only'),
    el('button', {class:'sbtn', id:'sdefib', title:'Defibrillator and pacer', on:{click:() => dfOpen()}}, '⚡'), el('button', {class:'sbtn', id:'slisten', title:'Listen to the heart', 'aria-label':'Listen to the heart', on:{click:() => LS.open ? listenClose() : listenOpen()}}, '🩺'), el('button', {class:'sbtn', id:'smenu', title:'Clinical menu', on:{click:() => setDrawer(!document.body.classList.contains('drawer'))}}, '☰ Menu'))); $('#stage').append(el('button', {id:'bbig', 'data-big':'1', 'aria-pressed':'false', title:'Make the heart view bigger and the other panels smaller', on:{click:() => setBig(!document.body.classList.contains('big'))}}, '⤢ Enlarge heart')); }
// live 12-lead beside the heart: redraws a few times a second so it follows the case, rhythm, treatments and drugs
let live12On = false, live12T = 0, live12R = 0, patName = null, live12 = null;
function buildLive12() {
  const p = el('div', {id:'live12', role:'dialog', 'aria-label':'Live 12-lead EKG'},
    el('div', {class:'lh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {id:'l12t'}, 'Live 12-lead'),
      el('button', {class:'btn sm', title:'Full reading of this EKG', on:{click:open12}}, 'Reading'),
      el('button', {class:'lx', id:'l12min', title:'Minimize', 'aria-label':'Minimize the 12-lead', on:{click:() => l12Min()}}, '–'),
      el('button', {class:'lx', id:'l12big', title:'Enlarge', 'aria-label':'Enlarge the 12-lead', on:{click:() => l12Big()}}, '⤢'),
      el('button', {class:'lx', 'aria-label':'Close the 12-lead', on:{click:() => setLive12(false)}}, '×')),
    el('div', {class:'eb'}, el('canvas', {id:'l12c'}), el('div', {id:'l12r', class:'small'})));
  document.body.append(p); makeDrag(p, p.querySelector('.lh'));
  live12 = new Live12(p.querySelector('#l12c'), eng);
}
// default spot: over the right half of the heart on a wide screen, a sheet along the bottom on a phone
function l12Place() {
  const p = $('#live12'); p.classList.remove('min', 'bigw'); p.style.right = p.style.bottom = 'auto';
  const s = $('#stage').getBoundingClientRect(), phone = innerWidth < 700;
  const w = phone ? innerWidth - 16 : Math.max(300, Math.min(600, s.width * 0.52)), h = phone ? Math.min(340, innerHeight * 0.46) : Math.max(260, Math.min(470, s.height - 16));
  const l = phone ? 8 : Math.min(innerWidth - w - 8, s.right - w - 8), t = phone ? innerHeight - h - 8 : Math.max(8, s.top + 8);
  Object.assign(p.style, {left:l + 'px', top:t + 'px', width:w + 'px', height:h + 'px'}); p.classList.add('sized');
}
function l12Min(force) {
  const p = $('#live12'), m = force ?? !p.classList.contains('min');
  if (m && p.classList.contains('bigw')) l12Big(false);
  if (m) { p.dataset.h = p.style.height; p.style.height = 'auto'; } else if (p.dataset.h) p.style.height = p.dataset.h;
  p.classList.toggle('min', m); $('#l12min').textContent = m ? '▢' : '–'; $('#l12min').title = m ? 'Restore' : 'Minimize';
}
function l12Big(force) {
  const p = $('#live12'), b = force ?? !p.classList.contains('bigw');
  if (b) { if (p.classList.contains('min')) l12Min(false); p.dataset.prev = JSON.stringify({left:p.style.left, top:p.style.top, width:p.style.width, height:p.style.height});
    const w = Math.min(innerWidth - 16, 1180), h = Math.min(innerHeight - 16, w * 0.72); Object.assign(p.style, {left:(innerWidth - w) / 2 + 'px', top:(innerHeight - h) / 2 + 'px', width:w + 'px', height:h + 'px'}); }
  else if (p.dataset.prev) Object.assign(p.style, JSON.parse(p.dataset.prev));
  p.classList.toggle('bigw', b); $('#l12big').textContent = b ? '⤡' : '⤢'; $('#l12big').title = b ? 'Back to normal size' : 'Enlarge'; live12R = 0;
}
function setLive12(on) {
  if (!$('#live12')) buildLive12();
  const was = live12On; live12On = on; document.body.classList.toggle('l12', on); document.querySelectorAll('[data-l12]').forEach(b => b.setAttribute('aria-pressed', on));
  if (on && !was) l12Place();
  live12T = 0; live12R = 0;
}
function live12Frame() {
  if (!live12On || $('#live12').classList.contains('min') && performance.now() - live12T < 500) return; const now = performance.now();
  if (!$('#live12').classList.contains('min')) live12.draw();
  if (now - live12T < 500) return; live12T = now;
  $('#l12t').textContent = 'Live 12-lead · ' + (window.__ekg?.on ? window.__ekg.title : cur && cur.id !== 'normal' ? cur.title : patName || RHYTHMS[eng.rhythm].name);
  if (now - live12R > 1500) { live12R = now; const rd = read12(); $('#l12r').innerHTML = rd.filter(x => /Axis|ST segments|QRS|Other/.test(x)).map(x => x.replace(/ Quick check:.*$/, '')).join('<br>'); }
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
  p.append(el('div', {class:'bar'}, el('button', {class:'btn go', on:{click:() => dripOpen()}}, '💉 Titrate drips (doses, timing, patient type)'), el('button', {class:'btn', on:{click:() => clearMeds()}}, 'Stop all drugs')), el('div', {class:'note', id:'mednote'}), el('table', {class:'hd', id:'medtab'}));
  for (const g of MED_GROUPS) {   // each drug class is a small box that opens and closes, so the list stays short
    const list = MEDS.filter(x => x.g === g); const box = el('div', {class:'gbody'});
    p.append(el('details', {class:'gbox', ...(g === 'Vasopressors' ? {open:''} : {})}, el('summary', {}, g, el('span', {class:'gn'}, String(list.length))), box));
    for (const m of list) {
      const det = el('div', {class:'small meddet', hidden:''}, el('div', {}, el('b', {}, 'Dose: '), m.dose), el('div', {}, el('b', {}, 'Acts on: '), m.rec), el('div', {}, el('b', {}, 'Used for: '), m.use), el('div', {}, el('b', {}, 'Watch for: '), m.watch));
      const eff = [['HR', m.hr], ['Contractility', m.con], ['SVR', m.svr], ['Preload', m.pre]].filter(x => Math.abs(x[1]) >= 0.03).map(x => x[0] + (x[1] > 0 ? ' ↑' : ' ↓') + (Math.abs(x[1]) >= 0.25 ? (x[1] > 0 ? '↑' : '↓') : '')).join('  ');
      box.append(el('div', {class:'medrow'},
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
  if (!silent && lastState) { eng.setVitals(lastState.vit); if (!ARREST.includes(eng.rhythm)) eng.set({hr:medBase?.hr != null ? toEng(medBase.hr) : lastState.hr}); hdTable(); }
  medBase = null; const n = $('#mednote'); if (n) n.textContent = ''; medTable();
}
function toggleMed(id) {
  if (G.on && !G.over) return chAct(id);
  if (!lastState) return;
  const m = MEDS.find(x => x.id === id), note = $('#mednote'), msgs = [];
  if (!medBase) medBase = {vit:Object.assign({}, lastState.vit), hr:fromEng(), rhythm:eng.rhythm, show:Object.assign({}, lastState.vit), showHr:fromEng()};
  const starting = !medOn.has(id); starting ? medOn.add(id) : medOn.delete(id);
  document.querySelectorAll(`[data-med="${id}"]`).forEach(b => b.setAttribute('aria-pressed', medOn.has(id)));
  const r = kinR(), key = eng.rhythm === 'preaf' || (cur?.id === 'wpwaf' && r === 'af') ? 'wpwaf' : r;
  if (ARREST.includes(r)) {
    msgs.push(r === 'vf' ? 'In cardiac arrest drugs only help alongside CPR and shocks: epinephrine 1 mg every 3 to 5 minutes, and amiodarone 300 mg (or lidocaine) after the third shock.' : 'In cardiac arrest drugs only help alongside CPR: epinephrine 1 mg every 3 to 5 minutes. Find and treat the cause.');
  }
  if (starting) {
    if (key === 'wpwaf' && ['dilt', 'meto', 'esmolol', 'dig', 'adeno', 'labet', 'amio'].includes(id)) {
      msgs.push('<b>Danger:</b> blocking the AV node in AF with WPW sends every impulse down the accessory pathway. The rate climbs and can degenerate into VF. Use procainamide or synchronized cardioversion instead.');
      eng.set({rhythm:'vf', hr:0, st:{}, mods:{}}); eng.setVitals({sbp:20, dbp:10, spo2:70}); target.qv = 1; target.qa = 1; medVit = Object.assign({}, lastState.vit, {hr:0, sbp:20, dbp:10, co:0, ci:0, svr:''}); hdTable(); medTable(); note.innerHTML = msgs.join('<br>'); return;
    }
    const fx = rhythmEffect(key, fromEng(), [id]);
    if (fx) { msgs.push(...fx.note);
      if (fx.out) { const go = () => { const same = fx.out.rhythm === r; eng.set(same ? {hr:toEng(fx.out.hr)} : {rhythm:fx.out.rhythm, hr:fx.out.hr}); medBase.hrFix = fx.out.hr; target.qa = fx.out.rhythm === 'af' ? 1 : 0; target.qv = 0;
          if (fx.out.rhythm === 'nsr' && medBase.vit.sbp < 100) { Object.assign(medBase.vit, {sbp:112, dbp:70, co:4.8, ci:2.7, svr:'', spo2:Math.max(94, medBase.vit.spo2 || 94), svo2:66}); medBase.hr = fx.out.hr; }
          recalcMeds(); medTable(); };
        if (fx.out.pause) { eng.set({rhythm:'asys', hr:0}); setTimeout(go, 3500 / Math.max(speed, 0.3)); } else go(); }
    }
    if (m.hr === 0 && m.con === 0 && m.svr === 0 && m.pre === 0 && !fx) msgs.push(m.name + ' has no direct hemodynamic effect in this rhythm.');
  }
  if (!ARREST.includes(eng.rhythm)) recalcMeds();
  note.innerHTML = msgs.join('<br>') || (starting ? m.name + ' started.' : m.name + ' stopped.');
  if (starting) explain({title:m.name, what:m.rec + '. ' + m.use, pearls:PEARL.med[id], look:msgs.length ? msgs.map(x => x.replace(/<[^>]+>/g, '')) : ['Watch the blood pressure, heart rate and the strength of the beat', 'The Meds tab table shows before and after values'], tip:'Watch for: ' + m.watch, sugg:{view:'front', see:false, label:'Heart and monitor'}});
  medTable(); refreshPicture();
}
function recalcMeds() {
  if (!medBase) return;
  const ids = [...medOn];
  const base = Object.assign({}, medBase.vit, {hr:medBase.hr});
  medVit = applyMeds(base, ids, medBase.hr, medBase.hrFix);
  const con = ids.reduce((a, id) => a + (MEDS.find(x => x.id === id).con || 0), 0);
  U.uCon.value = Math.max(0.5, Math.min(1.6, 1 + con * 1.3));
  const r = kinR();
  if (!['af', 'vf', 'asys', 'pea', 'chb', 'tdp', 'pmvt', 'sss', 'mat', 'avb21'].includes(r) && medVit.hr !== fromEng()) eng.set({hr:toEng(medVit.hr)});
  if (r === 'af' || r === 'chb') medVit.hr = eng.hr;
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
  <p>A study aid for exam review and clinical learning. It is not a clinical reference: check doses and thresholds against your local protocols.</p>
  <h3>What is real and what is drawn</h3>
  <ul><li><b>Real 3D anatomy:</b> the heart wall, tricuspid, mitral and pulmonary valves, papillary muscles, coronary arteries and veins, aorta, venae cavae, pulmonary vessels, lungs, airways, thymus, oesophagus, sternum and diaphragm are meshes from <b>BodyParts3D</b>, segmented from a real adult male scan.</li>
  <li><b>Estimated:</b> chamber boundaries and coronary territories (from the grooves and vessels of this heart), the beating motion and disease changes (computed deformation), and the pericardium (fitted around this heart).</li>
  <li><b>Drawn:</b> the aortic valve (missing from the dataset), conduction system, catheters, drains, pumps, pads, clots, stents, the dissection flap and vegetation. Their positions come from landmarks measured on this heart; their shapes are schematic.</li><li><b>Blood flow</b> is a teaching animation: cells follow the real route through the chambers and valves, timed to the beat (blue deoxygenated, red oxygenated).</li>
  <li><b>Waveforms</b> are synthesised teaching approximations of real monitor patterns.</li><li><b>Case images</b> are real ECGs, scans, echoes, specimens and illustrations from Wikimedia Commons; each shows its author and licence under the picture.</li><li><b>Medication effects</b> come from a simple circulation model and show typical directions, not exact responses.</li></ul>
  <h3>Credits</h3>
  <p class="credit">BodyParts3D, &copy; The Database Center for Life Science, licensed under <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 Japan</a>. Meshes were decimated, re-centred and packed for the web.<br>
  3D engine: <a href="https://threejs.org" target="_blank" rel="noopener">three.js</a> (MIT).</p>
  <h3>Tips</h3><ul><li><b>Restore normal heart</b> takes you back to a healthy heart at any time.</li><li>Turn on <b>Blood flow</b> in slow motion to watch the valves open in turn.</li><li>Cut buttons give solid slices; slide the depth bar to scroll through the heart.</li><li>Slow motion shows the atria contracting before the ventricles.</li><li>Open the 12-lead from the monitor to see the full EKG for the current case.</li></ul>`;
}

// ---------------------------------------------------------------- picking
function setupPick() {
  // A tap opens the info card; a rotate, a pinch, a second finger or a long press never does (on a phone these used to
  // pop the card up over the left ventricle, the biggest part under the finger, while you were only turning the heart).
  const cv = get().renderer.domElement, box = $('#pick'); let down = null; const ptrs = new Set();
  const camKey = () => { const c = get().camera; return c.position.toArray().concat(c.quaternion.toArray()).map(v => v.toFixed(4)).join(); };
  cv.addEventListener('pointerdown', e => { ptrs.add(e.pointerId);
    if (ptrs.size > 1 || !e.isPrimary || e.button > 0) { down = null; return; }
    down = {x:e.clientX, y:e.clientY, t:performance.now(), cam:camKey()}; });
  const lift = e => { ptrs.delete(e.pointerId); };
  cv.addEventListener('pointerup', e => { const d0 = down; down = null; lift(e); if (!d0 || ptrs.size) return;
    const d = Math.hypot(e.clientX - d0.x, e.clientY - d0.y);
    if (d < 6 && performance.now() - d0.t < 450) { const x = e.clientX, y = e.clientY;
      // let any orbit damping settle first: if the view was still turning, it was a flick, not a tap
      setTimeout(() => { if (camKey() === d0.cam || d < 2) doPick(x, y); }, 0); } });
  cv.addEventListener('pointercancel', e => { lift(e); down = null; });
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lift(e); });
  box.querySelector('.x').onclick = e => { e.stopPropagation(); closePick(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.style.display === 'block') closePick(); });
  makeDrag(box, box.querySelector('h3'));
  box.querySelector('h3').addEventListener('pointerup', () => keepPickIn()); box.querySelector('h3').addEventListener('pointercancel', () => keepPickIn());
  // the card lives inside the heart view, which clips anything outside it: keep its title bar and × reachable
  addEventListener('resize', () => keepPickIn());
}
function closePick() { const box = $('#pick'); box.style.display = 'none'; glow(null); box.dataset.part = ''; }
function keepPickIn() {
  const box = $('#pick'), st = $('#stage'); if (!box || !st || box.style.display !== 'block') return;
  const sr = st.getBoundingClientRect(), r = box.getBoundingClientRect();
  if (r.height > sr.height - 8) { box.style.height = ''; box.classList.remove('sized'); }
  if (!box.style.left || box.style.left === 'auto') return;
  const r2 = box.getBoundingClientRect(), w = Math.min(r2.width, sr.width - 8);
  const L = Math.max(4, Math.min(sr.width - w - 4, r2.left - sr.left)), T = Math.max(4, Math.min(sr.height - Math.min(r2.height, sr.height - 8) - 4, r2.top - sr.top));
  if (r2.width > sr.width - 8) box.style.width = w + 'px';
  box.style.left = L + 'px'; box.style.top = T + 'px';
}
// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null, selDev = null; const wallSub = new Map();
function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; selDev = null; if (x) GLOW.show(x, o); else GLOW.clear(); }
function chamberGeo(g, ch) {   // just one chamber of the wall mesh (faces whose chamber tag matches), sharing the wall's buffers
  const key = g.uuid + ch; if (wallSub.has(key)) return wallSub.get(key);
  // the tags are ragged where two chambers meet, so the border is smoothed first and then cut straight through the triangles it crosses
  const aw = g.attributes.aw, n = g.attributes.position.count, ix = g.index ? g.index.array : Uint32Array.from({length:n}, (_, i) => i), out = [], more = [], cut = new Map(), m = new Float32Array(n), sum = new Float32Array(n), deg = new Uint16Array(n);
  for (let i = 0; i < n; i++) m[i] = Math.round(aw.getX(i) * 255) === ch ? 1 : 0; for (const a of ix) deg[a] += 2;
  for (let k = 0; k < 16; k++) { sum.fill(0); for (let i = 0; i < ix.length; i += 3) { const a = ix[i], b = ix[i + 1], c = ix[i + 2]; sum[a] += m[b] + m[c]; sum[b] += m[a] + m[c]; sum[c] += m[a] + m[b]; } for (let i = 0; i < n; i++) if (deg[i]) m[i] += 0.7 * (sum[i] / deg[i] - m[i]); }
  const mid = (a, b) => { if (a > b) [a, b] = [b, a]; const q = a * n + b; let i = cut.get(q); if (i == null) { i = n + more.length; more.push([a, b, (0.5 - m[a]) / (m[b] - m[a])]); cut.set(q, i); } return i; };
  for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]], on = v.map(a => m[a] > 0.5), k = on[0] + on[1] + on[2]; if (k === 3) { out.push(...v); continue; } if (!k) continue;
    const j = k === 1 ? on.indexOf(true) : on.indexOf(false), a = v[j], b = v[(j + 1) % 3], c = v[(j + 2) % 3], ab = mid(a, b), ac = mid(a, c); if (k === 1) out.push(a, ab, ac); else out.push(ab, b, c, ab, c, ac); }
  const s = new THREE.BufferGeometry();
  for (const k in g.attributes) { const at = g.attributes[k], z = at.itemSize, A = at.array, B = new A.constructor((n + more.length) * z); if (at.isInterleavedBufferAttribute || A.length !== n * z) { s.setAttribute(k, at); continue; } B.set(A);
    more.forEach(([a, b, t], i) => { for (let q = 0; q < z; q++) B[(n + i) * z + q] = k === 'aw' ? A[a * z + q] : A[a * z + q] + (A[b * z + q] - A[a * z + q]) * t; }); s.setAttribute(k, new THREE.BufferAttribute(B, z, at.normalized)); }
  s.setIndex(out);
  s.boundingSphere = g.boundingSphere; wallSub.set(key, s); return s;
}
function doPick(x, y) {
  const h = pickAt(x, y); const box = $('#pick');
  if (!h) { closePick(); return; }
  const o = h.object, u = o.userData;
  clearFocus();
  if (/^OV-Clot /.test(u.id || '')) { let g = o; while (g && !g.userData.ring) g = g.parent; EX.flashClot?.(g); }
  const partKey = u.cat === 'avx' ? 'avx' : u.cat === 'wall' && o.geometry.attributes.aw ? 'wall' + Math.round(o.geometry.attributes.aw.getX(h.face.a) * 255) : String(u.id);
  // tapping the part whose card is open closes it again, so a card never feels stuck on the heart
  if (box.style.display === 'block' && box.dataset.part === partKey) { closePick(); return; }
  box.dataset.part = partKey; S.picked = u.id;
  if (u.cat === 'wall' && o.geometry.attributes.aw) glow([[o, chamberGeo(o.geometry, Math.round(o.geometry.attributes.aw.getX(h.face.a) * 255))]], {rim:'back', xray:0.06});   // a calm glow: the see-through layer drew the chamber's inner ridges as a flickering speckle
  else if (u.cat === 'dev') { let g = o; while (g && !g.userData.key) g = g.parent; const k = g?.userData.key; glow(g || o, k ? {color:DCOL[k]} : undefined); selDev = k || null; }
  else if (u.cat === 'node') glow(o, {rim:'both', xray:0.35, basic:true});
  else if (u.cat === 'avx') glow(S.meshes.filter(m => m.userData.cat === 'avx'), {rim:'both', xray:0.35});
  else glow(o);
  if (u.cat === 'dev') { let g = o; while (g && !g.userData.key) g = g.parent; if (g) { highlightDevice(g.userData.key); u.devKey = g.userData.key; } }
  let name = u.name, desc = DESC[u.name] || DESC[u.cat] || (u.devKey ? DX[u.devKey]?.what || DEVTXT[u.devKey] || '' : '');
  if (u.cat === 'wall') { const ch = Math.round(h.object.geometry.attributes.aw.getX(h.face.a) * 255); const te = Math.round(h.object.geometry.attributes.aw.getY(h.face.a) * 255);
    name = ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'][ch] + (h.face && !frontFacing(h) ? ' (inner surface)' : ' wall');
    desc = ({0:'Receives blood from the venae cavae and coronary sinus. Holds the SA node.', 1:'Pumps to the lungs at low pressure (about 25/5 mmHg). Thin, crescent-shaped wall.', 2:'Receives the four pulmonary veins. The left atrial appendage is where clots form in AF.', 3:'The main pump: thick wall, systemic pressure (about 120/10 mmHg).'})[ch] + (te ? ' Blood supply here: ' + ['', 'LAD', 'circumflex', 'right coronary artery'][te] + ' (estimated).' : '');
  }
  // parts that are hard to tap from outside get a jump button on the card of the part around them
  const jumps = u.cat === 'wall' && /^Right atrium/.test(name) ? ['Sinoatrial (SA) node', 'Atrioventricular (AV) node'] : (u.cat === 'wall' && /^Left ventricle/.test(name)) || u.cat === 'aorta' ? ['Aortic valve'] : u.cat === 'cond' ? ['Sinoatrial (SA) node', 'Atrioventricular (AV) node'] : [];
  fillCard(name, desc, u.cat === 'avx' ? S.meshes.filter(m => m.userData.cat === 'avx').map(m => m.userData.id) : [u.id], jumps);
}
function fillCard(name, desc, ids, jumps = []) {
  const box = $('#pick');
  box.querySelector('h3').textContent = name; box.querySelector('.d').textContent = desc;
  const row = box.querySelector('.row'); row.innerHTML = '';
  row.append(el('button', {class:'btn', on:{click:() => { ids.forEach(i => S.hidden.add(i)); applyVis(); closePick(); }}}, 'Hide'), el('button', {class:'btn', on:{click:() => { S.iso = new Set(ids); applyVis(); }}}, 'Show only'), el('button', {class:'btn', on:{click:() => { S.hidden.clear(); S.iso = null; applyVis(); }}}, 'Show all'));
  for (const j of jumps) row.append(el('button', {class:'btn', title:'Go to it and show it', on:{click:() => goPart(j)}}, '🎯 ' + ({'Sinoatrial (SA) node':'SA node', 'Atrioventricular (AV) node':'AV node'}[j] || j)));
  box.style.display = 'block'; box.scrollTop = 0; keepPickIn(); const si = $('#selinfo'); if (si) si.textContent = name;
}
// fly to a named part, switch on what it needs to be seen (its layer, See-through for parts inside the heart), light it up and open its card
function goPart(name) {
  clearFocus();
  const ms = S.meshes.filter(m => m.userData.name === name); if (!ms.length) return false;
  const lay = LAYERS.find(l => l.cats.includes(ms[0].userData.cat)); if (lay && !S.layer[lay.id]) { S.layer[lay.id] = true; syncLayerUI(); }
  for (const m of ms) S.hidden.delete(m.userData.id);
  if (!/^Sinoatrial/.test(name) && !S.see) toggleSee(true); else applyVis();
  const bx = new THREE.Box3(); ms.forEach(m => bx.expandByObject(m)); const p = bx.getCenter(new THREE.Vector3());
  const d = p.clone(); d.y *= 0.4; if (d.length() < 1) d.set(0, 0.12, 1); d.normalize().addScaledVector(new THREE.Vector3(0, 0.15, 1), 0.7).normalize();
  flyTo(p.clone(), d, defaultDist() * 0.5);
  glow(ms, {rim:'both', xray:0.35, basic:ms[0].userData.cat === 'node'}); const box = $('#pick'); box.dataset.part = ms[0].userData.cat === 'avx' ? 'avx' : ms[0].userData.id; S.picked = ms[0].userData.id;
  fillCard(name, DESC[name] || '', ms.map(m => m.userData.id));
  setTimeout(() => { const q = project(p), cv = get().renderer.domElement; if (innerWidth > 760 && !q.behind && q.x > cv.clientWidth - 340) Object.assign(box.style, {left:'10px', right:'auto'}); }, 900);
  return true;
}
function frontFacing(h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); return n.dot(get().camera.position.clone().sub(h.point)) > 0; }

function open12() {
  m12Win(); $('#m12cap').textContent = '12-lead EKG, 25 mm/s, 10 mm/mV: ' + (window.__ekg?.on ? window.__ekg.title : cur ? cur.title : RHYTHMS[eng.rhythm].name);
  let r = $('#m12read'); if (!r) { r = el('div', {id:'m12read'}); $('#m12 .box').append(r); }
  r.innerHTML = ''; const rd = read12();
  r.append(el('div', {class:'r12h'}, el('b', {}, 'Reading this EKG'), el('span', {}, el('button', {class:'btn', on:{click:() => { $('#m12').classList.remove('on'); setLive12(true); }}}, '↔ Keep it open over the heart'), ' ', el('button', {class:'btn', on:{click:() => { $('#m12').classList.remove('on'); show12OnHeart(true); }}}, '🫀 Show these leads on the heart'))),
    el('ul', {}, rd.map(x => el('li', {html:x}))));
  requestAnimationFrame(() => draw12($('#c12'), eng));
}
// the full 12-lead opens as a floating window over the heart: drag it by the title, resize from the corner, it redraws to fit
function m12Win() {
  const m = $('#m12'), box = m.querySelector('.box'), first = !box.dataset.win; m.classList.add('on');
  if (first) { box.dataset.win = 1; makeDrag(box, $('#m12cap'));
    let q = 0; new ResizeObserver(() => { if (q || !m.classList.contains('on')) return; q = requestAnimationFrame(() => { q = 0; draw12($('#c12'), eng); }); }).observe($('#c12'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') m.classList.remove('on'); }); }
  if (first || !box.style.left) { const w = Math.min(innerWidth - 16, 1100), h = Math.min(innerHeight - 16, box.offsetHeight || 640);
    Object.assign(box.style, {left:(innerWidth - w) / 2 + 'px', top:Math.max(8, (innerHeight - h) / 2) + 'px', width:w + 'px'}); }
}
// real images open in their own movable, resizable box (so the heart and the case stay in view)
function openImg(im) {
  let p = $('#imgwin');
  if (!p) { p = el('div', {id:'imgwin', role:'dialog', 'aria-label':'Image'},
      el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}),
        el('button', {class:'ex', 'aria-label':'Enlarge', title:'Enlarge', on:{click:() => { const w = innerWidth - 24, h = innerHeight - 24; Object.assign(p.style, {left:'12px', top:'12px', width:w + 'px', height:h + 'px'}); p.classList.add('sized'); }}}, '⤢'),
        el('button', {class:'ex', 'aria-label':'Close', on:{click:() => p.classList.remove('on')}}, '×')),
      el('div', {class:'eb'}, el('img', {alt:''}), el('div', {class:'small cap'})));
    document.body.append(p); makeDrag(p, p.querySelector('.eh')); }
  p.querySelector('.et').textContent = im.cap; const img = p.querySelector('img'); img.src = im.src; img.alt = im.cap;
  p.querySelector('.cap').innerHTML = ''; p.querySelector('.cap').append('Real image: ', el('a', {href:im.page, target:'_blank', rel:'noopener'}, im.credit));
  p.classList.add('on');
}
// The treatment rules below know the basic rhythms only: this gives the basic rhythm that an extra one is treated as.
const KIN = {bidir:'vt', vtcap:'vt', preaf:'af', afchb:'chb', chbn:'chb', bigem:'pvc', trigem:'pvc', multipvc:'pvc', spause:'sss', sine:'pea', avrt:'svt', atach:'svt', flut4:'flutter', flutv:'flutter', hgavb:'mob2'};
const kinR = () => KIN[eng.rhythm] || eng.rhythm;
// In second-degree block the engine runs on the atrial rate; the vital signs show the ventricular rate.
const ATR = {mob1:4 / 3, mob2:1.5, avb21:2};
const toEng = hr => Math.round(hr * (ATR[eng.rhythm] || 1)), fromEng = () => Math.round(eng.hr / (ATR[eng.rhythm] || 1));
// systematic read of the current 12-lead, calculated from the same heart vector that draws it
function read12() {
  const out = [], r = eng.rhythm, m = eng.mods, hr = eng.hrNow(); if (window.__ekg?.mystery) return ['<b>Other:</b> the reading is hidden while you work it out.'];
  out.push(`<b>Rate and rhythm:</b> ${['vf', 'asys'].includes(r) ? 'no organized rate' : hr + ' a minute'}, ${RHYTHMS[r]?.name || 'paced rhythm'}.`);
  const b = (r === 'bigem' || r === 'pvc' ? eng.beats.filter(x => !x.wide) : [...eng.beats]).reverse().find(x => x.q !== null && !x.mute && x.q < eng.t - 0.6);
  if (b && !['vf', 'asys', 'tdp', 'pmvt'].includes(r)) {
    let sx = 0, sy = 0; for (let x = 0; x < (b.wide || m.wideQRS || m.lbbb || m.rbbb ? 0.16 : 0.1); x += 0.002) { const D = eng.dip(b.q + x); sx += D[0]; sy += D[1]; }
    const ax = Math.round(Math.atan2(-sy, sx) * 180 / Math.PI);
    const axTxt = ax >= -30 && ax <= 90 ? 'normal' : ax < -30 && ax >= -90 ? 'left axis deviation' : ax > 90 && ax <= 180 ? 'right axis deviation' : 'extreme (northwest) axis';
    out.push(`<b>Axis:</b> about ${ax}° (${axTxt}). Quick check: QRS in lead I is ${sx > 0 ? 'positive' : 'negative'} and in aVF is ${-sy > 0 ? 'positive' : 'negative'}.`);
    const wide = b.wide || m.wideQRS || m.lbbb || m.rbbb;
    const why = b.biv ? 'biventricular paced: positive V1, negative lead I' : b.pace ? 'RV paced: LBBB-like with a superior axis' : r === 'bidir' ? 'ventricular beats whose direction flips from beat to beat (bidirectional VT): the axis above is that of one beat only' : r === 'preaf' ? 'atrial fibrillation running down an extra pathway: every QRS starts slurred and its width changes from beat to beat' : m.sine ? 'the QRS and the T wave have melted into one wide, smooth wave (sine wave pattern of a very high potassium)' : kinR() === 'vt' ? (m.rvot ? 'ventricular tachycardia from the right ventricular outflow tract: left bundle branch block shape, tall R in II, III and aVF' : m.rvlow ? 'ventricular tachycardia from the lower right ventricle: left bundle branch block shape with a superior axis' : m.fasc ? 'fascicular ventricular tachycardia: right bundle branch block shape with left axis, only a little wide' : 'ventricular tachycardia: no RS complex in the chest leads, positive aVR, AV dissociation') : m.lbbb ? 'left bundle branch block: broad R in I, aVL, V5, V6, deep QS in V1, no septal q waves, ST-T opposite to the QRS' : m.rbbb ? 'right bundle branch block: rSR′ in V1, wide slurred S in I and V6' + (m.lafb ? '; with left anterior fascicular block (left axis): bifascicular block' : '') : m.peakedT ? 'high potassium widens the QRS' : m.naR ? 'sodium channel block: a late R wave in aVR and a late S wave in I' : m.delta ? 'pre-excitation (delta wave)' : r === 'aivr' ? 'a focus in the ventricle at 50 to 110 a minute (accelerated idioventricular rhythm)' : b.esc || r === 'chb' ? 'ventricular escape rhythm' : 'intraventricular delay';
    out.push(`<b>QRS:</b> ${wide ? 'wide (120 ms or more): ' + why : 'narrow (under 120 ms): normal conduction through the His-Purkinje system'}.`);
    if (r === 'mob1') { const P = (m.prs || [0.2, 0.3, 0.36]).map(x => Math.round(x * 1000)); out.push(`<b>PR:</b> grows from ${P[0]} to ${P[P.length - 1]} ms until one P wave has no QRS, then starts again (Wenckebach).`); }
    else if (!b.wide && b.p != null) out.push(`<b>PR:</b> about ${Math.round(((b.pr || 0.16) - (m.delta ? 0.045 : 0)) * 1000)} ms${b.pr > 0.2 ? ' (prolonged: first-degree block)' : m.delta ? ' (short, with a delta wave)' : ''}.`);
    const rr = 60 / Math.max(eng.hr, 30), qt = m.longST ? 0.51 * Math.sqrt(rr) : Math.min(0.48, 0.4 * Math.sqrt(rr)) * (m.longQT === true ? 1.35 : m.longQT || 1) * (m.dig ? 0.85 : 1) * (m.shortQT ? 0.74 : 1) + 0.04, qtc = qt / Math.sqrt(rr);
    if (!b.wide) out.push(`<b>QT:</b> about ${Math.round(qt * 1000)} ms, QTc about ${Math.round(qtc * 1000)} ms${qtc > 0.5 ? ' (long: torsades risk, check K, Mg and QT-prolonging drugs)' : qtc > 0.47 && hr <= 100 ? ' (borderline long)' : qtc > 0.46 && hr > 100 ? ' (this formula reads too long at fast rates)' : qtc < 0.35 ? ' (short: think of a high calcium)' : ''}.${m.uWave ? ` With the U wave behind the T it measures about ${Math.round((qt - 0.04) * 1300 + 80)} ms (the QU interval), which is easily taken for a long QT.` : ''}`);
  }
  if (eng.st?.v && !(b && b.wide) && !['vf', 'asys', 'tdp', 'pmvt'].includes(r)) {   // beats that start in the ventricle have their own ST shape
    const sv = eng.st.v.map(x => x * eng.st.m), up = [], dn = [];
    for (const L of LEADS) { const v = leadOf(sv, L); if (v >= 0.1) up.push(L); else if (v <= -0.06) dn.push(L); }
    out.push(`<b>ST segments:</b> elevation in ${up.join(', ') || 'none'}${dn.length ? '; depression in ' + dn.join(', ') : ''}. Pattern: ${eng.st.name}.` +
      (eng.st.name.startsWith('inferior') ? ' III higher than II with depression in I suggests the RCA; get right-sided leads (V4R) for RV infarction.' : eng.st.name.startsWith('anterior') ? (up.includes('aVL') ? ' Elevation also in I and aVL means a proximal LAD occlusion (large territory).' : '') : eng.st.name.startsWith('lateral') ? ' ST depression in V1 to V3 is the posterior wall: record V7 to V9.' : eng.st.name.startsWith('across the front') ? ' No mirror-image depression in II, III and aVF: this favors stress cardiomyopathy, but only an angiogram can exclude a blocked artery.' : eng.st.name.startsWith('diffuse (myo') ? ' It follows no single artery: with a raised troponin this favors inflamed muscle (myocarditis) over a blocked artery.' : m.lbbb ? ' In left bundle branch block, elevation in the same direction as the QRS (1 mm or more in one lead) points to a blocked artery (Sgarbossa).' : eng.st.name.startsWith('diffuse sub') ? ' Elevation in aVR with widespread depression: the inner layer of the whole left ventricle lacks oxygen. Causes: left main or three-vessel disease, or too little supply for the demand (bleeding, low pressure, a very fast rate).' : ' Concave elevation in most leads with PR depression and PR elevation in aVR: pericarditis.'));
  }
  const extra = [];
  if (m.peakedT) extra.push('tall, narrow, peaked T waves (hyperkalemia)'); if (m.lvh) extra.push('LVH by voltage (S in V1 + R in V5 or V6 over 35 mm) with lateral strain'); if (m.s1q3t3) extra.push('S1 Q3 T3 and T inversion in V1 to V4: right heart strain (PE)');
  if (m.invTV) extra.push('T inversion in V1 to V4' + (m.rvh || m.tr || m.s1q3t3 || m.rad ? ' (strain of the right ventricle)' : m.eps || m.rvlow ? ' (in a young adult without right bundle branch block: think of a diseased right ventricle, ARVC)' : m.qant ? ' (after a large front-wall heart attack)' : ' (deep and symmetric in a pain-free patient: Wellens pattern, critical proximal LAD stenosis)')); if (m.invT) extra.push(m.lvh ? 'deep T inversion in the side leads (thick muscle)' : 'widespread T wave inversion'); if (m.lowVolt) extra.push('low voltage'); if (m.alternans) extra.push('electrical alternans: QRS height alternates beat to beat (large effusion)');
  if (m.brugada) extra.push('type 1 Brugada pattern: coved ST elevation of 2 mm or more falling into an inverted T in V1 and V2'); if (m.wellA) extra.push('biphasic T waves in V2 and V3 (Wellens type A: critical proximal LAD stenosis)');
  if (m.dewinter) extra.push('upsloping ST depression at the J point in V1 to V6 with tall symmetric T waves (de Winter: a STEMI equivalent, proximal LAD occlusion)'); if (m.delta && r !== 'preaf') extra.push('short PR with a slurred upstroke (delta wave): pre-excitation (WPW)');
  if (m.jwave) extra.push('Osborn (J) waves: hypothermia'); if (m.dig) extra.push('scooped ST depression ("reverse tick"): digoxin effect'); if (m.longST) extra.push('long flat ST segment in front of a T wave of normal shape (low calcium)'); if (m.uWave) extra.push('flat T waves, ST segments that sag about 1 mm, and U waves taller than the T in V2 and V3 (low potassium)');
  if (m.rvh) extra.push('tall R in V1 with deep S in V5 and V6 and right axis deviation: right ventricular hypertrophy'); if (m.ppulm) extra.push('P waves over 2.5 mm tall in II: large right atrium');
  if (m.qant) extra.push('Q waves in V1 to V4: dead or replaced muscle in the front wall'); if (m.latq) extra.push('deep, wide Q waves in I, aVL, V5 and V6: dead or starved muscle in the side wall'); if (m.infq) extra.push('deep, wide Q waves in II, III and aVF: dead muscle in the bottom wall'); if (m.sepq) extra.push('deep, narrow Q waves in the side leads from a thick septum');
  if (m.naR) extra.push('late R wave in aVR over 3 mm and late S wave in I: sodium channel block'); if (m.eps) extra.push('epsilon wave: a small notch just after the QRS in V1 to V3'); if (m.notchT) extra.push('low T waves with a notch (two humps)'); if (m.flatT) extra.push('flat T waves');
  if (m.invTL) extra.push('T inversion in I, aVL, V5 and V6'); if (m.lvhv) extra.push('tall voltage at the upper limit, without strain'); if (m.p2) extra.push('a second, unrelated set of P waves (the remnant of the patient\'s own atria)'); if (m.avrt) extra.push('inverted P waves in the ST segment, about 130 ms after the start of the QRS: the way back up runs over an extra pathway');
  if (m.iart) extra.push('small, fast atrial waves that hide in the T waves (2:1 conduction)'); if (m.prDep) extra.push('PR depression');
  if (extra.length) out.push('<b>Other findings:</b> ' + extra.join('; ') + '.');
  return out;
}
const LEADTIP = {
  I:'Lead I and aVF together give the quickest axis check: I positive and aVF negative is left axis deviation (think LAFB, inferior MI, LVH).',
  II:'Use lead II for rhythm strips: P waves are biggest here. A P wave over 2.5 mm tall in II suggests right atrial enlargement (P pulmonale).',
  III:'ST elevation in III greater than in II, with ST depression in I, points to the RCA. Get V4R to check for RV infarction before giving nitrates.',
  aVR:'ST elevation in aVR with widespread ST depression elsewhere suggests left main or three-vessel disease, or diffuse subendocardial ischemia.',
  aVL:'ST depression in aVL can be the earliest sign of an inferior STEMI, appearing before the inferior ST rises.',
  aVF:'Q waves in III and aVF (and II) mark an old inferior MI. An isolated small Q in III alone is often normal.',
  V1:'Electrodes placed too high (2nd intercostal space) give an rSr′ in V1 and fake T-wave inversion. A tall R in V1 means RBBB, posterior MI, RVH, WPW or misplaced leads.',
  V2:'Deep ST depression in V1 to V3 with upright T waves is a posterior STEMI until proven otherwise: add V7 to V9 on the back.',
  V3:'Poor R-wave progression (R in V3 under 3 mm) suggests an old anterior MI, LVH or lead misplacement.',
  V4:'Place V4 under the breast, not on it. V4R (the same spot on the right chest) is the most useful lead for RV infarction.',
  V5:'Lateral ST depression in V5 and V6 during exercise or tachycardia means subendocardial ischemia; ST depression with LVH can be strain.',
  V6:'V6 is in the mid-axillary line at the level of V4. Placing it too far forward makes lateral changes harder to see.',
};
// tap a lead label on the heart: switch on the 12-lead view if needed, select it and show where it looks
function leadPick(L) {
  if (!L3.isOn()) show12OnHeart(true);
  setTimeout(() => { const chip = document.querySelector(`#explain .lchip[data-l="${L}"]`); if (chip && chip.getAttribute('aria-pressed') !== 'true') chip.click(); $('#explain')?.classList.add('on'); $('#explain')?.classList.remove('min'); }, 30);
}
function show12OnHeart(on) {
  L3.setOn(on); const b = $('#b12h'); if (b) b.setAttribute('aria-pressed', on);
  if (!on) return;
  if (S.see) toggleSee(false); goView('front'); setView('front', false, defaultDist() * 1.3);
  explain({title:'12-lead EKG on the heart', what:'Each colored arrow is the direction one lead looks from. The six limb leads lie in the frontal plane (I, II, III, aVR, aVL, aVF) and the six chest leads in the horizontal plane (V1 to V6). The arrow in the middle is the heart\'s electrical vector: one recorded beat replayed slowly (you can change the speed or pause in the box at the top of the heart view). A lead records an upward deflection when the arrow points toward it and a downward one when it points away. The arrow is yellow for the P wave, blue for the QRS, red for the ST segment and pink for the T wave, and its tip draws a loop for each.',
    look:['Inferior (II, III, aVF) orange · septal (V1, V2) blue · anterior (V3, V4) purple · lateral (I, aVL, V5, V6) green · aVR gray', 'Watch the blue QRS arrow swing toward II and V5: that is why the QRS is tallest there', 'A lead\'s ball grows when the arrow points at it, and the small trace shows the same moment on that lead', 'Labels turn red where the ST is raised and blue where it is depressed (try an anterior or inferior STEMI case)', 'Tap a lead below to see what it looks at'],
    sugg:null, leads:true});
}

// ---------------------------------------------------------------- treatment challenge (Easy / Medium / Extreme)
const G = {on:false};
function chRec() { return CH[G.id]; }
function chSteps() { const r = chRec(); return r[G.lvl] || r.easy; }
function chHarm() { const r = chRec(); return Object.assign({}, r.harm || {}, G.lvl === 'extreme' ? r.harmX || {} : {}); }
function chLocked(i) { const ev = chRec().event; return G.lvl === 'extreme' && ev && !G.evFired && i >= ev.after; }
function lerpDeep(a, b, p) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * p;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? lerpDeep(a[k], b[k], p) : (p >= 1 ? b[k] : a[k] ?? b[k]); return o; }
  return p >= 1 ? b : a;
}
function chStart(id, lvl) {
  clearInterval(G.timer); const sc = SCEN.find(x => x.id === id); if (!sc || !CH[id]) return;
  if (cur?.id !== id) loadCase(id, true); else applyTx(-1);
  const r = CH[id];
  Object.assign(G, {fx:{vis:{}, dev:[]}, on:true, id, lvl, done:new Set(), given:[], log:[], mistakes:0, wasted:0, hints:0, h:0, arrest:null, rescue:[], rdone:new Set(), evFired:false, evOn:false, over:false, won:false, mk:new Map(), res:'', t0:Date.now(), lastProg:Date.now()});
  G.A = stateOf(sc, -1); G.B = stateOf(sc, lvl === 'extreme' && r.txX != null ? r.txX : (r.tx ?? -1));
  { const ti = lvl === 'extreme' && r.txX != null ? r.txX : r.tx, sq = sc.tx?.[ti]?.seq; if (sq && !sc.tx[ti].set.rhythm) { const l = sq[sq.length - 1]; G.B.rhythm = l.rhythm; G.B.hr = l.hr ?? G.B.hr; } }
  if (lvl === 'extreme') { const v = G.A.vit; G.A = Object.assign({}, G.A, {vit:Object.assign({}, v, v.sbp > 40 ? {sbp:Math.round(v.sbp * 0.88), dbp:Math.round(v.dbp * 0.88), spo2:Math.max(80, v.spo2 - 2)} : {})}); }
  if (lvl === 'extreme') G.timer = setInterval(chTick, 1000);
  const cs = $('#chsel'); if (cs) cs.value = id; document.querySelectorAll('#p-chal .seg .btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === lvl)); const cd = $('#chdesc'); if (cd) cd.textContent = LEVELS[lvl].desc;
  chLog('▶', 'Started ' + LEVELS[lvl].name + ': ' + sc.title + '. Goal: ' + r.goal);
  $('#explain')?.classList.remove('on'); chUpdate(true); chRender(); TK.setup(LEVELS[lvl].name); TK.top($('#p-chal'));
}
function chVit() {
  const st = chSteps(), p = Math.max(G.done.size / st.length, G.fx?.rhythm && G.done.size < st.length ? 0.7 : 0), a = G.A.vit, b = G.B.vit;
  const v = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) v[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? a[k] + (b[k] - a[k]) * p : (p >= 1 ? b[k] : a[k]);
  const h = G.h;
  if (h && v.sbp > 30) { v.sbp -= 9 * h; v.dbp -= 6 * h; v.spo2 -= 1.5 * h; if (v.hr > 0 && !['chb', 'pacefail', 'hypothermia', 'infstemi'].includes(G.id)) v.hr += 6 * h; if (v.ci) v.ci -= 0.2 * h; if (v.svo2) v.svo2 -= 3 * h; }
  for (const k of ['sbp', 'dbp', 'hr', 'spo2', 'cvp', 'pas', 'pad', 'paop', 'svr', 'svo2']) if (typeof v[k] === 'number') v[k] = Math.max(0, Math.round(v[k]));
  for (const k of ['co', 'ci']) if (typeof v[k] === 'number') v[k] = Math.max(0, Math.round(v[k] * 10) / 10);
  v.spo2 = Math.min(100, v.spo2); if (v.dbp > v.sbp - 10) v.dbp = Math.max(0, v.sbp - 10);
  return v;
}
function chUpdate(first) {
  setTimeout(listenSync, 0);
  const st = chSteps(), p = G.done.size / st.length;
  let s = JSON.parse(JSON.stringify(p >= 1 ? G.B : lerpDeep(G.A, G.B, p * 0.85)));
  s.vit = chVit(); s.hr = s.vit.hr;
  if (p < 1) { s.rhythm = G.A.rhythm; s.st = G.A.st; if (ATR[s.rhythm]) s.hr = Math.round(s.vit.hr * ATR[s.rhythm]); }
  const fx = G.fx || {vis:{}, dev:[]};
  if (p < 1 && fx.rhythm) { s.rhythm = fx.rhythm; s.st = G.B.st; }
  if (p < 1 && fx.hr) { s.vit.hr = fx.hr; s.hr = Math.round(fx.hr * (ATR[s.rhythm] || 1)); }
  if (p < 1 && fx.st === 'clear') s.st = G.B.st;
  Object.assign(s.vis, fx.vis); s.dev = [...new Set([...(s.dev || []), ...fx.dev, ...(DF.mode !== 'off' && DF.open ? ['pads'] : [])])];
  const ev = chRec().event;
  if (G.evOn) { s.rhythm = ev.rhythm; s.hr = RHYTHMS[ev.rhythm]?.hr ?? s.hr; Object.assign(s.vit, ev.vit); s.st = null; }
  if (G.arrest) { s.rhythm = G.arrest; s.hr = RHYTHMS[G.arrest]?.hr ?? 0; Object.assign(s.vit, {sbp:20, dbp:10, spo2:72, co:0, ci:0, svo2:30}); s.vit.hr = s.hr; s.st = null; }
  const same = lastState && lastState.rhythm === s.rhythm && !first;
  applyState(s, false, same);
  if (same) eng.set({hr:s.hr});
  medOn.clear(); G.given.filter(x => MEDS.some(m => m.id === x)).forEach(x => medOn.add(x));
  document.querySelectorAll('[data-med]').forEach(b => b.setAttribute('aria-pressed', medOn.has(b.dataset.med)));
  const con = [...medOn].reduce((a, id) => a + (MEDS.find(x => x.id === id).con || 0), 0); U.uCon.value = Math.max(0.5, Math.min(1.6, 1 + con * 1.3 - G.h * 0.06));
  hdTable(s); refreshPicture(true); chBar();
}
// what a correct treatment does to the heart straight away, so the model reacts before the whole case is fixed
const RFIX = ['cardiovert', 'defib', 'adeno', 'vagal', 'procain', 'digifab', 'mag', 'rewarm', 'pci', 'pace', 'output', 'insdex', 'calcium'];
const RATE = ['dilt', 'meto', 'esmolol', 'amio', 'dig'], CHRONO = ['atropine', 'dopa', 'epi', 'iso'];
// if the person picks a rhythm-converting treatment (e.g. cardioversion) where the goal only needed rate control, the heart follows what was really done
const TXRE = {cardiovert:/cardiover/i, defib:/defib/i, adeno:/adenosine/i, amio:/amiodarone/i, mag:/magnesium/i, digifab:/digifab/i, rewarm:/rewarm/i, insdex:/insulin/i, pace:/transvenous|epicardial/i};
function altTx(id) { const sc = SCEN.find(x => x.id === G.id), re = TXRE[id]; if (!re || !sc?.tx) return null; const i = sc.tx.findIndex(t => re.test(t.label || '')); if (i < 0) return null;
  const s = stateOf(sc, i), t = sc.tx[i]; if (t.seq && !t.set.rhythm) { const l = t.seq[t.seq.length - 1]; s.rhythm = l.rhythm; s.hr = l.hr ?? s.hr; } return s; }
function chFx(id, i) {
  { const a = altTx(id); if (a && a.rhythm !== G.A.rhythm && G.B.rhythm === G.A.rhythm) G.B = a; }
  const st = chSteps(), A = G.A, B = G.B, fx = G.fx, r0 = fx.rhythm || A.rhythm; let note = '';
  const laterFix = st.some((x, k) => k > i && !G.done.has(k) && x.any.some(a => RFIX.includes(a) || a === 'tcp'));
  if (RFIX.includes(id) && !laterFix && B.rhythm !== r0) {
    if (['pace', 'output'].includes(id)) { fx.rhythm = 'vpace'; fx.hr = 70; eng.ext = null; }
    else if (!['pci', 'insdex', 'calcium'].includes(id) || ['sbrady', 'stach', 'nsr'].includes(B.rhythm)) { fx.rhythm = B.rhythm; fx.hr = B.hr; }
    if (fx.rhythm) note = ' Rhythm now: ' + RHYTHMS[fx.rhythm].name + '.';
  }
  if (RATE.includes(id) && ['af', 'flutter', 'stach', 'svt'].includes(r0) && !fx.rhythm) { fx.hr = Math.round(Math.max(B.hr || 90, (A.hr + (B.hr || 90)) / 2)); note = ' Ventricular rate falling to about ' + fx.hr + '.'; }
  if (CHRONO.includes(id) && ['sbrady', 'mob2', 'mob1', 'junc'].includes(r0) && !fx.rhythm) { fx.hr = Math.min(90, (fx.hr || A.hr) + 18); note = ' Heart rate up to about ' + fx.hr + '.'; }
  const pick = keys => keys.forEach(k => { if (B.vis[k] !== undefined) fx.vis[k] = JSON.parse(JSON.stringify(B.vis[k])); });
  if (id === 'pci') { pick(['clot', 'stent', 'inf', 'kin']); fx.st = 'clear'; note += ' Artery open: the stent is in place and the ST segments settle.'; }
  if (id === 'tpa') { pick(['clot', 'rvd', 'sept']); note += ' Clot lysing.'; }
  if (id === 'pcent') { fx.vis.eff = 0; fx.vis.swing = 0; fx.dev.push('pcent'); note += ' Fluid drained: the chambers fill again.'; }
  if (id === 'surgery') { Object.assign(fx.vis, JSON.parse(JSON.stringify(B.vis))); }
  if (['iabp', 'impella', 'ecmo'].includes(id)) { fx.dev.push(id); note += ' Device in place (see the heart).'; }
  if (id === 'pace') fx.dev.push('pacer');
  if (['furo', 'bipap', 'ntg', 'ntp'].includes(id)) pick(['dil']);
  return note;
}
function chLog(icon, text, cls) { G.log.unshift({icon, text, cls, t:Math.round((Date.now() - G.t0) / 1000)}); }
function mapOf(v) { return v.sbp ? Math.round((v.sbp + 2 * v.dbp) / 3) : 0; }
function chAct(id, opt) {
  if (!G.on || G.over) return;
  if (['defib', 'cardiovert', 'tcp'].includes(id) && !opt?.dev && !$('#chinfo')?.checked) { dfOpen(id === 'tcp' ? 'Pace with the pads: turn the dial to <b>PACER</b>, set the rate, raise the output until you see capture, then check a femoral pulse.' : id === 'cardiovert' ? 'Cardiovert: dial to <b>DEFIB</b>, press <b>SYNC</b>, choose the energy, CHARGE, then SHOCK.' : 'Defibrillate: dial to <b>DEFIB</b>, keep SYNC <b>off</b>, choose 120 to 200 J, CHARGE, then SHOCK.'); return; }
  if ($('#chinfo')?.checked) { const pe = PEARL.med[id]; explain({title:'ⓘ ' + actName(id), what:actInfo(id), pearls:pe, tip:'Reading only: this was not given. Untick "Read about a treatment" to give it.'}); return; }
  const before = chVit(), st = chSteps(), harm = chHarm(), name = actName(id);
  let verdict = '', cls = '', why = '';
  G.given.push(id);
  if (G.arrest) {
    const i = G.rescue.findIndex((r, k) => !G.rdone.has(k) && r.any.includes(id));
    if (i >= 0) { G.rdone.add(i); verdict = '✓'; cls = 'ok'; why = G.rescue[i].why;
      if (G.rdone.size === G.rescue.length) { G.arrest = null; G.h = Math.max(0, G.h - 1); why += ' Pulse back (ROSC). Now carry on treating the original problem.'; } }
    else { verdict = '–'; cls = 'mid'; why = 'The patient is in arrest (' + RHYTHMS[G.arrest].name + '). Focus on: ' + G.rescue.filter((r, k) => !G.rdone.has(k)).map(r => r.any.map(actName).join(' or ')).join(', then ') + '.'; G.wasted++; }
  } else {
    let i = st.findIndex((x, k) => !G.done.has(k) && !chLocked(k) && x.any.includes(id));
    if (i >= 0 && st[i].after != null && !G.done.has(st[i].after)) { verdict = '!'; cls = 'mid'; why = 'Not yet. First: ' + st[st[i].after].why; G.mistakes++; G.given.pop(); }
    else if (i >= 0) { G.done.add(i); G.lastProg = Date.now(); verdict = '✓'; cls = 'ok'; why = st[i].why; why += chFx(id, i);
      if (G.evOn && i === chRec().event.until) { G.evOn = false; why += ' Rhythm restored.'; } }
    else if (harm[id]) { const hm = harm[id]; verdict = '✗'; cls = 'bad'; why = hm.msg; G.mistakes++;
      if (hm.arrest && G.lvl !== 'easy') { G.arrest = hm.arrest; G.rescue = hm.rescue || [s0(['cpr'], 'CPR.'), s0(['epi'], 'Epinephrine.')]; G.rdone = new Set(); why += ' The patient arrests: ' + RHYTHMS[hm.arrest].name + '.'; }
      else G.h += (hm.dmg || 1) * (G.lvl === 'easy' ? 0.5 : 1); }
    else if (st.some((x, k) => G.done.has(k) && x.any.includes(id))) { verdict = '–'; cls = 'mid'; why = 'Already given. More of it will not add much now.'; G.wasted++; }
    else if (st.some((x, k) => chLocked(k) && x.any.includes(id))) { verdict = '–'; cls = 'mid'; why = 'Not needed yet. Keep it in mind.'; G.wasted++; }
    else { const a = altTx(id), r0 = G.fx.rhythm || G.A.rhythm;
      if (a && RFIX.includes(id) && a.rhythm !== r0 && r0 === G.A.rhythm) { // it still works on the heart, even if it was not the planned step
        G.B = a; G.fx.rhythm = a.rhythm; G.fx.hr = a.hr; verdict = '–'; cls = 'mid'; G.lastProg = Date.now();
        why = 'It worked: ' + RHYTHMS[a.rhythm].name + ' at about ' + a.hr + '. It was not the first-line choice for this stable patient, though.';
        st.forEach((x, k) => { if (!G.done.has(k) && x.any.some(q => RATE.includes(q))) { G.done.add(k); why += ' The rate is controlled now, so the rate step counts as done.'; } });
        const nx = st.find((x, k) => !G.done.has(k)); if (nx) why += ' Still needed: ' + nx.why; }
      else { verdict = '–'; cls = 'mid'; why = 'Not needed for this patient right now.'; G.wasted++; if (G.lvl === 'extreme') G.h += 0.2; } }
  }
  const ev = chRec().event;
  if (G.lvl === 'extreme' && ev && !G.evFired && G.done.size >= ev.after) { G.evFired = true; G.evOn = true; why += ' ⚠ ' + ev.msg; }
  if (G.done.size === st.length && !G.arrest && !G.evOn) { G.over = true; G.won = true; clearInterval(G.timer); }
  if (G.h >= 5 && !G.over) { G.over = true; G.won = false; clearInterval(G.timer); }
  chUpdate();
  const after = chVit(), ch = [];
  if (mapOf(after) !== mapOf(before)) ch.push('MAP ' + mapOf(before) + ' → ' + mapOf(after));
  if (after.hr !== before.hr) ch.push('Heart rate ' + before.hr + ' → ' + after.hr);
  if (after.spo2 !== before.spo2) ch.push('SpO₂ ' + before.spo2 + ' → ' + after.spo2 + '%');
  if (after.ci !== before.ci && after.ci != null) ch.push('Cardiac index ' + before.ci + ' → ' + after.ci);
  const v = cls === 'ok' ? 'ok' : cls === 'bad' ? 'bad' : /^Not needed for/.test(why) ? 'no' : 'mid', left = st.length - G.done.size;
  if (v !== 'mid' || !G.mk.get(id)) G.mk.set(id, v);
  chLog(v === 'no' || v === 'bad' ? '✕' : verdict, name + ': ' + why, v === 'no' ? 'no' : cls);
  G.res = TK.res(v, TK.esc(name), TK.esc(why), '<p>' + TK.esc(actInfo(id)) + '</p>' + (PEARL.med[id] || []).slice(0, 3).map(x => '<p>• ' + TK.esc(x) + '</p>').join(''),
    {nums:ch.map(TK.esc).join(' · ') + (G.arrest ? '' : (ch.length ? ' · ' : '') + left + ' more ' + (left === 1 ? 'problem' : 'problems') + ' to fix'), ...(v === 'mid' ? {tag:verdict === '!' ? 'Too early' : /^Already/.test(why) ? 'Already given' : ''} : {})});
  chRender();
  if (G.over) return chDebrief();
}
const s0 = (any, why) => ({any, why});
function chTick() {
  if (!G.on || G.over) return clearInterval(G.timer);
  const tl = $('#chtime'); if (tl) tl.textContent = fmtT((Date.now() - G.t0) / 1000);
  if (Date.now() - G.lastProg > 20000) { G.lastProg = Date.now(); G.h += 0.5; chLog('⏱', 'Twenty seconds without progress: the patient is getting worse.', 'bad');
    const v = chVit(); if (!G.arrest && mapOf(v) < 42 && !['vf', 'pea'].includes(G.id)) { G.arrest = 'pea'; G.rescue = [s0(['cpr'], 'CPR.'), s0(['epi'], 'Epinephrine 1 mg.')]; G.rdone = new Set(); chLog('⚠', 'MAP too low: the patient loses the pulse (PEA).', 'bad'); }
    if (G.h >= 5) { G.over = true; G.won = false; chUpdate(); chRender(); return chDebrief(); }
    chUpdate(); chRender(); }
}
const fmtT = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function chStab() { if (!G.on) return 0; const st = chSteps(); return Math.max(0, Math.min(1, G.done.size / st.length - G.h * 0.12 - (G.arrest || G.evOn ? 0.35 : 0))); }
function chBar() { const v = chStab(), c = v > 0.66 ? 'var(--ok)' : v > 0.33 ? 'var(--warn)' : 'var(--bad)';
  document.querySelectorAll('.chbar i').forEach(i => { i.style.width = Math.max(4, v * 100) + '%'; i.style.background = c; });
  const q = $('#qtxs'); if (q) q.textContent = G.on ? (G.over ? (G.won ? '✓ Stabilized' : '✗ Lost') : G.done.size + ' of ' + chSteps().length + ' fixed' + (G.arrest ? ' · ARREST' : G.evOn ? ' · ⚠' : '')) : ''; }
function chDebrief() {
  const st = chSteps(), t = (Date.now() - G.t0) / 1000, stars = !G.won ? 0 : Math.max(1, 3 - (G.mistakes > 0) - (G.mistakes > 2 || G.hints > 1));
  G.res = TK.res(G.won ? 'ok' : 'bad', G.won ? 'Patient stabilized ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) : 'The patient did not survive',
    (G.won ? '' : 'Too many harmful choices, or too long without the right treatment. ') + 'Time ' + fmtT(t) + ', ' + G.mistakes + ' harmful or out-of-order ' + (G.mistakes === 1 ? 'choice' : 'choices') + ', ' + G.wasted + ' not needed.',
    '<p><b>The plan</b></p>' + st.map((x, i) => '<p>' + (G.done.has(i) ? '✓ ' : '○ ') + '<b>' + TK.esc(x.any.map(actName).join(' or ')) + ':</b> ' + TK.esc(x.why) + '</p>').join(''), {tag:'', whole:1});
  chRender();
}
function chHint() { if (!G.on || G.over) return; G.hints++;
  const st = chSteps(); let t;
  if (G.arrest) { const r = (G.rescue || []).find((x, k) => !G.rdone.has(k)); t = r ? r.why + ' Try: ' + r.any.map(actName).join(' or ') : 'Check for a pulse and keep treating the cause.'; }
  else { const i = st.findIndex((x, k) => !G.done.has(k) && !chLocked(k) && (x.after == null || G.done.has(x.after))); t = i < 0 ? 'Keep going.' : G.hints > 1 ? st[i].why + ' Try: ' + st[i].any.map(actName).join(' or ') : st[i].why.replace(/[^.]*$/, '') || st[i].why; }
  chLog('💡', 'Hint: ' + t, 'mid'); G.res = TK.res('info', '💡 Hint', TK.esc(t), '', {tag:G.hints > 1 ? '' : 'A second hint names the treatment'}); chRender(); }
function chStop() { clearInterval(G.timer); G.on = false; chRender(); chBar(); if (cur) loadCase(cur.id, true); }
function chRender() {
  document.body.classList.toggle('chal', !!G.on);
  const p = $('#p-chal'); if (!p) return; const box = $('#chstat'); if (!box) return; box.innerHTML = '';
  if (!G.on) { box.append(el('p', {class:'small'}, 'Choose a level and a patient, then press Start. Give treatments from the list below and watch the heart, monitor and numbers respond.')); $('#chacts').hidden = true; for (const i of ['#chres', '#chlogs']) if ($(i)) $(i).innerHTML = ''; TK.unset(); qtxRender(); return; }
  $('#chacts').hidden = false;
  const sc = SCEN.find(x => x.id === G.id), st = chSteps(), vt = chVit();
  box.append(el('h3', {}, sc.title), el('p', {class:'tkstory'}, (PT[G.id] ? 'Your patient: ' + PT[G.id].who + '. ' : '') + sc.sum), el('p', {class:'small'}, el('b', {}, 'Goal: '), chRec().goal),
    el('div', {class:'chbar', title:'Patient stability'}, el('i')),
    el('div', {class:'chmeta'}, el('span', {}, G.done.size + ' of ' + st.length + ' fixed'), G.lvl === 'extreme' ? el('span', {id:'chtime'}, fmtT((Date.now() - G.t0) / 1000)) : null,
      el('button', {class:'btn sm', on:{click:chHint}, disabled:G.over ? '' : null}, '💡 Hint'), el('button', {class:'btn sm', on:{click:() => chStart(G.id, G.lvl)}}, '↻ Restart'), el('button', {class:'btn sm', on:{click:chStop}}, 'Stop')),
    el('div', {class:'small tkv1'}, 'HR ' + vt.hr + ' · BP ' + vt.sbp + '/' + vt.dbp + ' · SpO₂ ' + vt.spo2 + '%' + (vt.ci != null ? ' · CI ' + vt.ci : '')));
  if (G.arrest) box.append(el('div', {class:'combo danger'}, el('b', {}, '⚠ Cardiac arrest: ' + RHYTHMS[G.arrest].name), el('div', {}, 'Fix this first.')));
  else if (G.evOn) box.append(el('div', {class:'combo danger'}, el('b', {}, '⚠ Complication'), el('div', {}, chRec().event.msg)));
  const rs = $('#chres'); if (rs) rs.innerHTML = G.res || '';
  const lg = $('#chlogs'); if (lg) lg.innerHTML = TK.log(G.log.map(l => [l.cls || 'mid', TK.esc(l.icon + ' ' + l.text)]));
  document.querySelectorAll('#chacts .chbtn').forEach(b => { const k = G.mk.get(b.dataset.k); b.classList.toggle('tkok', k === 'ok'); b.classList.toggle('tkbad', k === 'bad' || k === 'no'); b.classList.toggle('tkmid', k === 'mid'); });
  chBar(); qtxRender();
}
const curLvl = () => document.querySelector('#p-chal .seg [aria-pressed=true]')?.dataset.lv || 'easy';
function buildChallenge() {
  const p = $('#p-chal');
  const ids = Object.keys(CH).filter(id => SCEN.some(s => s.id === id));
  const lv = el('div', {class:'seg', role:'radiogroup', 'aria-label':'Difficulty'});
  let lvl = 'easy';
  const desc = el('p', {class:'small', id:'chdesc'}, LEVELS.easy.desc);
  for (const [k, L] of Object.entries(LEVELS)) lv.append(el('button', {class:'btn', 'data-lv':k, 'aria-pressed':k === 'easy', on:{click:() => { lvl = k; lv.querySelectorAll('.btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === k)); desc.textContent = L.desc; }}}, L.name));
  const sel = el('select', {'aria-label':'Choose a patient', id:'chsel'});
  for (const g of GROUPS) { const list = SCEN.filter(s => s.g === g && ids.includes(s.id)); if (!list.length) continue; const og = el('optgroup', {label:g}); list.forEach(s => og.append(el('option', {value:s.id}, s.title))); sel.append(og); }
  const set = el('details', {class:'tkset', open:''}, el('summary', {})); p.append(set);
  set.append(el('h2', {}, '🎯 Treat the patient'), el('p', {class:'small'}, 'A treatment challenge. The heart, monitor, numbers and tidbits all react to what you give.'), lv, desc,
    el('div', {class:'bar'}, sel, el('button', {class:'btn go', on:{click:() => chStart(sel.value, curLvl())}}, '▶ Start'), el('button', {class:'btn', on:{click:() => { sel.value = ids[Math.floor(Math.random() * ids.length)]; chStart(sel.value, curLvl()); }}}, '🎲 Random')));
  p.append(el('div', {id:'chstat'}), el('div', {id:'chres', style:'display:contents'}));
  const acts = el('div', {id:'chacts', hidden:''});
  const q = el('input', {type:'search', placeholder:'Search treatments (e.g. norepi, pacing, shock)', 'aria-label':'Search treatments', class:'chq', on:{input:() => { const t = q.value.toLowerCase(); acts.querySelectorAll('.chbtn').forEach(b => b.hidden = !!t.trim() && !SMARTFIND.test(t, b.textContent + ' ' + b.dataset.k)); acts.querySelectorAll('details').forEach(d => d.open = !!t || d.dataset.g === 'proc'); }}});
  acts.append(el('h3', {}, 'Treatments'), q, el('label', {class:'chk small'}, el('input', {type:'checkbox', id:'chinfo'}), 'Read about a treatment without giving it'));
  const grp = (name, key, list) => { const d = el('details', {'data-g':key}, el('summary', {}, name)); const w = el('div', {class:'chgrid'});
    list.forEach(([id, label]) => w.append(el('button', {class:'btn chbtn', 'data-k':id, on:{click:() => chAct(id)}}, label))); d.append(w); if (key === 'proc') d.open = true; acts.append(d); };
  grp('Procedures and interventions', 'proc', PROC.map(x => [x[0], x[1]]));
  const pids = new Set(PROC.map(x => x[0]));   // drugs that are also procedures here (tPA, glucagon, bicarbonate...) appear once
  for (const g of MED_GROUPS) { const l = MEDS.filter(m => m.g === g && !pids.has(m.id)).map(m => [m.id, m.name]); if (l.length) grp(g, g, l); }
  p.append(acts, el('div', {id:'chlogs'}), el('p', {class:'small'}, 'The numbers move toward the treated state as you fix each problem. It is a teaching model of typical responses, not a physiological simulation. Doses are typical adult values from current US guidelines.'));
  chRender();
}
// quick bar under the heart in enlarged and full-window views: case treatments, or the challenge status
function qtxRender() {
  const q = $('#qtx'); if (!q) return; q.innerHTML = '';
  q.append(el('button', {class:'btn', on:{click:() => dripOpen()}}, '💉 Drips'), el('button', {class:'btn', on:{click:() => dfOpen()}}, '⚡ Defib / pacer'), el('button', {class:'btn', on:{click:() => listenOpen()}}, '🩺 Listen'));
  q.append(el('button', {class:'btn', id:'bdrawer', 'aria-pressed':document.body.classList.contains('drawer'), title:'Open the clinical menu beside the heart', on:{click:() => setDrawer(!document.body.classList.contains('drawer'))}}, '☰ Clinical menu'));
  if (G.on) { q.append(el('button', {class:'btn go', on:{click:() => { setDrawer(true); document.querySelector('.tab[data-p=chal]').click(); }}}, '🎯 Give treatment'), el('div', {class:'chbar sm'}, el('i')), el('span', {id:'qtxs', class:'small'})); chBar(); return; }
  if (cur?.tx?.length) { q.append(el('span', {class:'small'}, 'Treat:'));
    q.append(el('button', {class:'btn', 'aria-pressed':curTx === -1, on:{click:() => { applyTx(-1); qtxRender(); }}}, 'Before'));
    cur.tx.forEach((t, i) => q.append(el('button', {class:'btn', 'aria-pressed':curTx === i, on:{click:() => { applyTx(i); qtxRender(); }}}, t.label))); }
  q.append(el('button', {class:'btn', on:{click:() => { setDrawer(true); document.querySelector('.tab[data-p=chal]').click(); }}}, '🎯 Challenge'));
}
function setDrawer(on) { document.body.classList.toggle('drawer', on); $('#bdrawer')?.setAttribute('aria-pressed', on); setTimeout(() => window.dispatchEvent(new Event('resize')), 60); }

// ---------------------------------------------------------------- defibrillator / pacer (a generic monitor-defibrillator)
// Mode dial: OFF, MONITOR, DEFIB, PACER. Defib: pick energy, SYNC on or off, CHARGE, then SHOCK (a synchronised shock waits
// for the next R wave). Pacer: set the rate, raise the output (mA) until every spike is followed by a wide QRS (electrical
// capture), then check a femoral pulse at the paced rate (mechanical capture).
const DF = {mode:'off', J:200, wave:'bi', odds:localStorage.getItem('heart.dfodds') !== '0', nShock:0, sync:false, charged:0, charging:false, rate:70, mA:0, thr:0, pulseOK:false, waitSync:null, open:false};
const JLIST = [2, 5, 7, 10, 15, 20, 30, 50, 70, 85, 100, 120, 150, 200, 250, 300, 360];
const NEEDJ = {af:120, flutter:50, svt:50, vt:100};   // the least that works in the challenge; 2025 AHA starting doses are AF and flutter 200 J, SVT and monomorphic VT 100 J
function dfMsg(t, cls) { const m = $('#dfmsg'); if (m) { m.innerHTML = t; m.className = 'dfmsg ' + (cls || ''); } }
function dfOpen(why) {
  let p = $('#defib'); if (!p) p = buildDefib();
  p.classList.add('on'); p.classList.remove('min'); DF.open = true; dfRender();
  if (why) dfMsg(why, 'tip');
  if (!(lastState?.dev || []).includes('pads')) { devShown.add('pads'); showAllDev([...(lastState?.dev || []), ...devShown]); }
}
function buildDefib() {
  const b = (label, cls, f, title) => el('button', {class:'dfb ' + (cls || ''), title:title || label, on:{click:f}}, label);
  const p = el('div', {id:'defib', class:'float', role:'dialog', 'aria-label':'Defibrillator and pacer'},
    el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, '⚡ Defibrillator / pacer'), el('button', {class:'emin', 'aria-label':'Minimize', on:{click:() => p.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => { p.classList.remove('on'); DF.open = false; }}}, '×')),
    el('div', {class:'eb dfbody'},
      el('div', {class:'dfscreen'}, el('canvas', {id:'dfc'}), el('div', {class:'dfnum', id:'dfnum'})),
      el('div', {class:'dfside'},
        el('div', {class:'dfdial', role:'radiogroup', 'aria-label':'Mode'}, ...['off', 'monitor', 'defib', 'pacer'].map(m => el('button', {class:'dfm', 'data-m':m, on:{click:() => dfMode(m)}}, m === 'defib' ? 'DEFIB' : m.toUpperCase()))),
        el('div', {class:'dfrow'}, el('span', {class:'dfl'}, '1 Energy'), b('▼', '', () => dfJ(-1), 'Lower energy'), el('b', {id:'dfJ'}, '120 J'), b('▲', '', () => dfJ(1), 'Raise energy')),
        el('div', {class:'dfrow'}, b('SYNC', 'sync', dfSync, 'Synchronize the shock to the R wave (cardioversion)'), b('ANALYZE', '', dfAnalyze, 'Let the machine say whether the rhythm is shockable')),
        el('div', {class:'dfrow'}, b('Biphasic', 'wave', dfWave, 'Waveform: biphasic (modern) or monophasic (older machines need more energy)'), b('Real odds', 'odds', dfOdds, 'Real-world success rates (shocks sometimes fail) or teaching mode (the right shock always works)')),
        el('div', {class:'dfrow'}, b('2 CHARGE', 'charge', dfCharge), b('3 SHOCK', 'shock', dfShock), b('Disarm', 'sm', dfDisarm, 'Dump the charge safely')),
        el('div', {class:'dfpace'}, el('div', {class:'dfl'}, 'Pacer'),
          el('div', {class:'dfrow'}, el('span', {class:'dfl'}, 'Rate'), b('−', '', () => dfRate(-5)), el('b', {id:'dfR'}, '70 ppm'), b('+', '', () => dfRate(5))),
          el('div', {class:'dfrow'}, el('span', {class:'dfl'}, 'Output'), b('−', '', () => dfmA(-10)), el('b', {id:'dfA'}, '0 mA'), b('+', '', () => dfmA(10)), b('+2', 'sm', () => dfmA(2))),
          el('div', {class:'dfrow'}, b('Check femoral pulse', 'pulse', dfPulse, 'Feel for a pulse at the paced rate (mechanical capture)'), b('Stop pacing', 'sm', () => dfMode('monitor'))))),
      el('div', {class:'dfmsg', id:'dfmsg'}, 'Turn the dial to DEFIB to shock, or PACER to pace. Pads are on the chest.')));
  document.body.append(p); makeDrag(p, p.querySelector('.eh'));
  requestAnimationFrame(dfLoop); return p;
}
function dfRender() {
  document.querySelectorAll('#defib .dfm').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === DF.mode));
  const q = s => $(s); if (!q('#dfJ')) return;
  q('#dfJ').textContent = DF.J + ' J'; q('#dfR').textContent = DF.rate + ' ppm'; q('#dfA').textContent = DF.mA + ' mA';
  q('#defib .sync').setAttribute('aria-pressed', DF.sync); const wv = q('#defib .wave'); if (wv) wv.textContent = DF.wave === 'mono' ? 'Monophasic' : 'Biphasic'; const od = q('#defib .odds'); if (od) { od.textContent = DF.odds ? 'Real odds' : 'Teaching mode'; od.setAttribute('aria-pressed', DF.odds); } q('#defib .shock').classList.toggle('armed', !!DF.charged);
  $('#defib').classList.toggle('pacing', DF.mode === 'pacer'); $('#defib').classList.toggle('defibm', DF.mode === 'defib');
}
function dfMode(m) {
  if (DF.charged && m !== 'defib') { DF.charged = 0; dfMsg('Charge dumped (mode changed).'); }
  DF.mode = m;
  if (m === 'pacer') { if (!DF.thr) DF.thr = 50 + Math.round(Math.random() * 7) * 5; eng.ext = {on:true, rate:DF.rate, mA:DF.mA, thr:DF.thr}; DF.pulseOK = false;
    dfMsg('Pacing at ' + DF.rate + ' a minute. Raise the <b>output</b> until every pacing spike is followed by a <b>wide QRS and broad T wave</b> (electrical capture). Then check a femoral pulse.', 'tip'); }
  else { if (eng.ext) { eng.ext = null; pacedVitals(false); } }
  if (m === 'defib') dfMsg('Choose the energy. For an organized rhythm with a pulse press <b>SYNC</b> first (cardioversion). Then CHARGE and SHOCK. Say "clear" before you shock.', 'tip');
  if (m === 'monitor') dfMsg('Monitoring through the pads.');
  if (m === 'off') dfMsg('Off.');
  dfRender();
}
function dfWave() { DF.wave = DF.wave === 'mono' ? 'bi' : 'mono'; if (DF.charged) { DF.charged = 0; } dfMsg(DF.wave === 'mono' ? '<b>Monophasic</b> (older machines): current flows one way, so more energy is needed: defibrillation 360 J, AF 200 J and up.' : '<b>Biphasic</b>: current reverses half-way, so lower energies work: defibrillation 120 to 200 J (maker\'s dose) or the maximum, AF and flutter 200 J, SVT and VT 100 J.'); if (DF.wave === 'mono' && DF.J < 200) DF.J = 360; dfRender(); }
function dfOdds() { DF.odds = !DF.odds; localStorage.setItem('heart.dfodds', DF.odds ? '1' : '0'); dfMsg(DF.odds ? '<b>Real-world odds:</b> shocks work as often as they do in studies, so sometimes you must shock again, escalate the energy or keep doing CPR.' : '<b>Teaching mode:</b> the right shock at the right energy always works.'); dfRender(); }
function dfJ(d) { const i = Math.max(0, Math.min(JLIST.length - 1, JLIST.indexOf(DF.J) + d)); DF.J = JLIST[i]; if (DF.charged) { DF.charged = 0; dfMsg('Energy changed: charge again.'); } dfRender(); }
function dfSync() { DF.sync = !DF.sync; mon.sync = DF.sync; dfMsg(DF.sync ? 'SYNC on: white markers sit on each R wave. The shock fires on the next marker, so hold SHOCK until it goes.' : 'SYNC off: the shock fires straight away (defibrillation).'); dfRender(); }
function dfAnalyze() { const r = kinR(), pl = (eng.vit.sbp || 0) < 50;
  const sh = ['vf', 'tdp', 'pmvt'].includes(r) || (r === 'vt' && pl);
  dfMsg(sh ? '<b>Shock advised.</b> ' + RHYTHMS[r].name + '. Unsynchronized shock: biphasic 120 to 200 J (maker\'s dose, or the maximum if unknown), monophasic 360 J. Then CPR straight away for 2 minutes.' : '<b>No shock advised</b> (' + RHYTHMS[r].name + '). ' + (['asys', 'pea'].includes(r) ? 'Continue CPR and epinephrine.' : 'If this is an unstable organized rhythm with a pulse, use synchronized cardioversion.'), sh ? 'bad' : ''); }
function dfCharge() {
  if (DF.mode !== 'defib') return dfMsg('Turn the dial to <b>DEFIB</b> first.', 'bad');
  if (DF.charging) return; DF.charging = true; DF.charged = 0; dfMsg('Charging to ' + DF.J + ' J… (CPR continues while it charges)'); dfRender();
  // real machines take about 3 to 7 s to charge to 200 J, and dump the charge on their own after about 60 s
  const ct = (1 + DF.J / 70) * 1000 / Math.max(speed, 0.5);
  setTimeout(() => { DF.charging = false; if (DF.mode !== 'defib') return; DF.charged = DF.J; const k = DF.chargeId = (DF.chargeId || 0) + 1; dfMsg('<b>Charged ' + DF.J + ' J.</b> Keep compressions going until you shock. Everyone clear, oxygen away, then press SHOCK.' + (DF.sync ? ' SYNC is on.' : ''), 'bad'); dfRender();
    setTimeout(() => { if (DF.charged && DF.chargeId === k) { DF.charged = 0; dfMsg('Charge dumped automatically after 60 s without a shock (internal discharge). Charge again when ready.'); dfRender(); } }, 60000 / Math.max(speed, 0.5)); }, ct);
}
function dfDisarm() { DF.charged = 0; dfMsg('Charge dumped safely.'); dfRender(); }
function dfShock() {
  if (!DF.charged) return dfMsg(DF.mode === 'defib' ? 'Not charged: press CHARGE first.' : 'Turn the dial to DEFIB, then charge.', 'bad');
  const J = DF.charged, sync = DF.sync;
  if (sync) { // wait for an R wave
    const t0 = eng.t; DF.waitSync = t0; dfMsg('SYNC: waiting for the next R wave…');
    let lastT = eng.t - 0.02;
    const look = () => { if (DF.waitSync !== t0) return; const b = eng.beats.find(x => x.q !== null && x.q > lastT && x.q <= eng.t + 0.02 && !x.tcp); lastT = eng.t;
      if (b) { DF.waitSync = null; dfFire(J, true); return; }
      if (eng.t - t0 > 3) { DF.waitSync = null; dfMsg('<b>The shock did not fire.</b> In ' + RHYTHMS[eng.rhythm].name + ' there are no R waves to sync to. For VF or pulseless VT turn SYNC off and defibrillate.', 'bad'); return; }
      requestAnimationFrame(look); };
    look(); return;
  }
  dfFire(J, false);
}
function dfFire(J, sync) {
  DF.charged = 0; DF.sync = false; mon.sync = false; dfRender();
  const r = eng.rhythm, after = sync ? ' SYNC has switched itself off, as most machines do after a shock.' : '';
  if (G.on && !G.over) {
    const id = sync ? 'cardiovert' : 'defib', need = sync ? NEEDJ[r] || 100 : 120;
    shockFire();
    if (J < need && !G.arrest || (G.arrest && !sync && J < 120)) { dfMsg('<b>Shock delivered (' + J + ' J), no change.</b> Too little energy: ' + (sync ? RHYTHMS[r].name + ' usually needs ' + need + ' J or more' : 'defibrillation needs 120 to 200 J biphasic') + '.' + after, 'bad'); return; }
    dfMsg('<b>Shock delivered (' + J + ' J' + (sync ? ', synchronized' : '') + ').</b>' + after);
    setTimeout(() => chAct(id, {dev:true}), 600 / Math.max(speed, 0.3)); return;
  }
  mon.sync = sync; shock(J); mon.sync = false;
  const m = $('#shockmsg'); setTimeout(() => dfMsg((m?.innerHTML || 'Shock delivered.') + after), 1000 / Math.max(speed, 0.3));
}
function dfRate(d) { DF.rate = Math.max(30, Math.min(180, DF.rate + d)); if (eng.ext) eng.ext.rate = DF.rate; DF.pulseOK = false; dfRender(); }
function dfmA(d) {
  if (DF.mode !== 'pacer') return dfMsg('Turn the dial to <b>PACER</b> first.', 'bad');
  const was = eng.extCap(); DF.mA = Math.max(0, Math.min(200, DF.mA + d)); eng.ext.mA = DF.mA; DF.pulseOK = false; dfRender();
  const now = eng.extCap(); if (now !== was) pacedVitals(now);
  dfMsg(DF.mA + ' mA. ' + (DF.mA > 120 ? 'High outputs hurt: give analgesia and sedation. ' : '') + 'Look at the screen: is every spike followed by a wide QRS?');
}
// pacing with capture lifts the blood pressure outside the challenge (the challenge sets its own numbers)
let preVit = null;
function pacedVitals(on) {
  if (G.on) return;
  if (on) { preVit = Object.assign({}, eng.vit); if ((eng.vit.sbp || 0) < 105) eng.setVitals({sbp:108, dbp:66}); }
  else if (preVit) { eng.setVitals(preVit); preVit = null; }
  hdTable();
}
function dfPulse() {
  const q = eng.beats.filter(b => b.q !== null && b.q > eng.t - 6 && b.q < eng.t && b.stroke > 0.1), rate = q.length > 1 ? Math.round(60 * (q.length - 1) / (q[q.length - 1].q - q[0].q)) : 0;
  const pq = eng.beats.filter(b => b.tcp && b.q > eng.t - 5 && b.q < eng.t);
  const cap = eng.extCap() && pq.length >= 3;
  if (DF.mode !== 'pacer') return dfMsg('Femoral pulse ' + (rate || 'absent') + (rate ? ' a minute.' : '. Start CPR if there is no pulse.'));
  if (!cap && eng.extCap()) return dfMsg('Capture is just starting: watch a few more beats, then check the pulse again.');
  if (!cap) return dfMsg('<b>No capture yet.</b> Femoral pulse ' + (rate ? rate + ' a minute: the patient\'s own slow rhythm, not the pacer.' : 'absent.') + ' Spikes are not followed by wide QRS complexes: raise the output.', 'bad');
  DF.pulseOK = true; dfMsg('<b>Electrical and mechanical capture.</b> Femoral pulse ' + DF.rate + ', matching the paced rate. Set the output about 10 mA above the threshold (' + (DF.thr + 10) + ' mA), give analgesia, and arrange a transvenous wire.', 'ok');
  if (G.on && !G.over) chAct('tcp', {dev:true});
}
function dfLoop() {
  const p = $('#defib'); if (!p) return; requestAnimationFrame(dfLoop);
  if (!p.classList.contains('on') || p.classList.contains('min')) return;
  const c = $('#dfc'), r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
  if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); const W = r.width, H = r.height; x.fillStyle = '#020403'; x.fillRect(0, 0, W, H);
  if (DF.mode === 'off') { x.fillStyle = '#334'; x.font = '600 14px system-ui'; x.fillText('OFF', W / 2 - 14, H / 2); $('#dfnum').innerHTML = ''; return; }
  const span = 4, t1 = eng.t, t0 = t1 - span, h1 = H * 0.58, n = Math.min(500, Math.round(W));
  const trace = (f, y0, hh, lo, hi, col) => { x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= n; i++) { const t = t0 + span * i / n, v = f(t); const y = y0 + hh * (1 - (v - lo) / (hi - lo)); i ? x.lineTo(W * i / n, y) : x.moveTo(0, y); } x.stroke(); };
  trace(t => eng.ecg(t, 'II'), 4, h1 - 8, -1.3, 1.8, '#4cff7a');
  trace(t => eng.pleth(t), h1, H - h1 - 4, -0.1, 1.4, '#38d6ff');
  x.fillStyle = '#9fb'; x.font = '600 11px system-ui'; x.fillText('PADS', 4, 14); x.fillStyle = '#7cd'; x.fillText('SpO₂', 4, h1 + 12);
  if (DF.sync) { x.fillStyle = '#fff'; for (const b of eng.beats) if (b.q !== null && b.q > t0 && b.q <= t1 && !b.tcp) { const px = W * (b.q - t0) / span; x.beginPath(); x.moveTo(px - 5, 6); x.lineTo(px + 5, 6); x.lineTo(px, 14); x.fill(); } }
  if (DF.mode === 'pacer') { x.fillStyle = '#ffd24a'; for (const b of eng.beats) { const ts = b.tspk ?? (b.tcp ? b.q - 0.01 : null); if (ts != null && ts > t0 && ts <= t1) { const px = W * (ts - t0) / span; x.beginPath(); x.moveTo(px - 4, H * 0.5); x.lineTo(px + 4, H * 0.5); x.lineTo(px, H * 0.5 - 8); x.fill(); } } }
  const hr = eng.hrNow(), noPulse = ['vf', 'asys', 'pea'].includes(eng.rhythm) || (eng.vit.sbp || 0) < 40;
  $('#dfnum').innerHTML = `<div><span>HR</span><b style="color:#4cff7a">${eng.rhythm === 'vf' ? '---' : hr}</b></div><div><span>SpO₂</span><b style="color:#38d6ff">${noPulse ? '--' : Math.round(eng.vit.spo2)}</b></div><div><span>NIBP</span><b style="color:#ddd;font-size:.8em">${noPulse ? '--/--' : Math.round(eng.vit.sbp) + '/' + Math.round(eng.vit.dbp)}</b></div>`
    + (DF.mode === 'defib' ? `<div class="dfst"><span>${DF.sync ? 'SYNC' : 'DEFIB'}</span><b style="color:${DF.charged ? '#ff8a3d' : '#ffd24a'}">${DF.charging ? '…' : (DF.charged || DF.J) + ' J'}</b></div>` : '')
    + (DF.mode === 'pacer' ? `<div class="dfst"><span>PACER</span><b style="color:#ffd24a;font-size:.8em">${DF.rate} ppm<br>${DF.mA} mA</b></div>` : '');
}

// ---------------------------------------------------------------- titratable drips (drips.js): doses, onset, patient type
let dripVit = null, dripSpd = +(localStorage.getItem('heart.dripspd') || 10), dripLast = 0;
const dripBase = () => { if (!lastState) return null; const b = Object.assign({}, medVit || lastState.vit); if (!b.hr) b.hr = medBase?.hr ?? lastState.hr ?? eng.hr; return b; };
function dripOpen() {
  let p = $('#dripbox'); if (!p) p = buildDrips();
  p.classList.add('on'); p.classList.remove('min'); dripDraw();
}
function buildDrips() {
  const p = el('div', {id:'dripbox', class:'float', role:'dialog', 'aria-label':'Drips'},
    el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, '💉 Drips: titrate and watch'), el('button', {class:'emin', 'aria-label':'Minimize', on:{click:() => p.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:() => p.classList.remove('on')}}, '×')),
    el('div', {class:'eb', id:'dripbody'}));
  document.body.append(p); makeDrag(p, p.querySelector('.eh'));
  setInterval(dripLoop, 250); return p;
}
function dripDraw() {
  const b = $('#dripbody'); if (!b) return; const sc = b.scrollTop; b.innerHTML = '';
  const base = dripBase(), auto = DRP.guessType(base, cur), type = DRP.DS.type === 'auto' ? auto : DRP.DS.type;
  const sel = el('select', {class:'btn', 'aria-label':'Patient type', on:{change:e => { DRP.DS.type = e.target.value; dripDraw(); }}},
    el('option', {value:'auto', ...(DRP.DS.type === 'auto' ? {selected:''} : {})}, 'Patient: from the case (' + DRP.PT[auto].n + ')'),
    ...Object.entries(DRP.PT).map(([k, t]) => el('option', {value:k, ...(DRP.DS.type === k ? {selected:''} : {})}, t.n)));
  b.append(el('div', {class:'dr-top'}, sel), el('div', {class:'small dr-pt'}, DRP.PT[type].d));
  const spd = el('div', {class:'dr-spd'}, el('span', {class:'small', id:'drclock'}, ''), ...[1, 10, 60].map(m => el('button', {class:'btn sm', 'aria-pressed':String(dripSpd === m), on:{click:() => { dripSpd = m; localStorage.setItem('heart.dripspd', m); dripDraw(); }}}, m === 1 ? 'Real time' : '×' + m)));
  b.append(spd);
  const list = el('div', {id:'drlist'});
  const ks = Object.keys(DRP.DS.on);
  if (!ks.length) list.append(el('div', {class:'small'}, 'No infusions running. Start one below.'));
  for (const k of ks) { const D = DRP.DR[k], x = DRP.DS.on[k];
    list.append(el('div', {class:'dr-row'}, el('div', {class:'nm'}, el('b', {}, D.n), el('span', {class:'small'}, ' ' + D.g), el('div', {class:'small dr-b', 'data-k':k}, '')),
      el('div', {class:'ct'}, el('button', {class:'btn sm', 'aria-label':'Lower', on:{click:() => { DRP.setRate(k, x - D.st); dripDraw(); }}}, '−'), el('b', {class:'rt'}, x + ' ', el('small', {}, D.u)), el('button', {class:'btn sm', 'aria-label':'Raise', on:{click:() => { DRP.setRate(k, x + D.st); dripDraw(); }}}, '+'), el('button', {class:'btn sm', 'aria-label':'Stop', on:{click:() => { DRP.setRate(k, 0); dripDraw(); }}}, '✕')),
      el('div', {class:'small dr-n'}, D.note))); }
  for (const k of Object.keys(DRP.DS.eff)) if (!DRP.DS.on[k]) list.append(el('div', {class:'small dr-off'}, DRP.DR[k].n + ': stopped, still wearing off.'));
  b.append(list);
  const add = el('select', {class:'btn', 'aria-label':'Start an infusion', on:{change:e => { const k = e.target.value; if (!k) return; DRP.setRate(k, DRP.DR[k].start); dripDraw(); }}}, el('option', {value:''}, 'Start an infusion…'),
    ...Object.entries(DRP.DR).filter(([k]) => !DRP.DS.on[k]).map(([k, D]) => el('option', {value:k}, `${D.n} (${D.g}) start ${D.start} ${D.u}`)));
  b.append(el('div', {class:'dr-add'}, add, el('button', {class:'btn sm', on:{click:() => { for (const k of Object.keys(DRP.DS.on)) DRP.setRate(k, 0); dripDraw(); }}}, 'Stop all')));
  b.append(el('table', {class:'hd', id:'drtab'}), el('canvas', {id:'drtrend', height:110}), el('ul', {class:'small', id:'drwhy'}));
  b.append(el('p', {class:'small'}, 'Each drug builds up and wears off at its own speed (norepinephrine 1-2 min, milrinone without a bolus 15-30 min and hours to wear off). The same dose acts differently in each patient type. Teaching model with typical adult doses: follow local protocols.'));
  b.scrollTop = sc; dripLoop(true);
}
function dripLoop(force) {
  if (!lastState) return;
  const now = performance.now(), dtReal = dripLast ? Math.min(1, (now - dripLast) / 1000) : 0; dripLast = now;
  if (!DRP.active()) { if (dripVit) { dripVit = null; eng.setVitals(medVit || lastState.vit); hdTable(); } if (!force) return; }
  if (DRP.active() && playing) DRP.tick(dtReal * dripSpd * Math.max(speed, 0.25));
  const base = dripBase(); if (!base) return;
  const r = DRP.circulate(base, kinR(), cur);
  if (DRP.active()) {
    dripVit = r.v; eng.setVitals(r.v);
    if (!['af', 'vf', 'asys', 'pea', 'chb', 'tdp', 'pmvt', 'sss', 'mat', 'avb21', 'tcp'].includes(kinR()) && Math.abs((fromEng() || 0) - r.v.hr) >= 2) eng.set({hr:toEng(r.v.hr)});
    if (kinR() === 'af' && Math.abs((eng.hr || 0) - r.v.hr) >= 3) eng.set({hr:r.v.hr});
    const H = DRP.DS.hist, last = H[H.length - 1]; if (!last || DRP.DS.t - last.t >= 5) { H.push({t:DRP.DS.t, map:(r.v.sbp + 2 * r.v.dbp) / 3, hr:r.v.hr, co:r.v.co}); if (H.length > 400) H.shift(); }
    if (now % 1000 < 260) hdTable();
  }
  const box = $('#dripbox'); if (!box?.classList.contains('on') || box.classList.contains('min')) return;
  const ck = $('#drclock'); if (ck) ck.textContent = '⏱ ' + Math.floor(DRP.DS.t / 60) + ' min on drips · speed';
  document.querySelectorAll('#dripbox .dr-b').forEach(d => { const k = d.dataset.k, x = DRP.DS.on[k], e = DRP.DS.eff[k] || 0, f = x ? Math.min(1, e / x) : 0; d.textContent = f < 0.95 ? `effect building: ${Math.round(f * 100)}%` : 'at full effect'; });
  const t = $('#drtab'); if (t) { const b0 = base, v = r.v, mp = x => x.sbp ? Math.round((x.sbp + 2 * x.dbp) / 3) : '';
    const rows = [['HR', b0.hr, v.hr], ['BP', b0.sbp + '/' + b0.dbp, v.sbp + '/' + v.dbp], ['MAP', mp(b0), mp(v)], ['CO L/min', b0.co, v.co], ['CI', b0.ci, v.ci], ['SVR', b0.svr, v.svr], ['CVP', b0.cvp, v.cvp], ['Wedge', b0.paop, v.paop], ['SvO₂', b0.svo2, v.svo2]];
    t.innerHTML = '<tr><td></td><td><b>Before</b></td><td><b>Now</b></td></tr>' + rows.filter(r => r[1] !== undefined && r[1] !== '').map(([k, a, c]) => { const d = typeof a === 'number' && typeof c === 'number' ? c - a : 0; return `<tr><td>${k}</td><td>${a ?? ''}</td><td class="${d > 0 ? 'hi' : d < 0 ? 'lo' : ''}">${c ?? ''}${d ? (d > 0 ? ' ↑' : ' ↓') : ''}</td></tr>`; }).join(''); }
  const w = $('#drwhy'); if (w) { const lines = DRP.explainNow(r, kinR()); w.innerHTML = lines.length ? lines.map(x => '<li>' + x + '</li>').join('') : '<li>No drug effect yet.</li>'; }
  const c = $('#drtrend'); if (c) { const W = c.clientWidth || 300, Hh = 110, dpr = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Hh * dpr; }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#050b0f'; x.fillRect(0, 0, W, Hh);
    const H = DRP.DS.hist; x.font = '11px system-ui';
    x.strokeStyle = '#2a3a44'; x.beginPath(); const y65 = Hh - 6 - (65 - 30) / 110 * (Hh - 12); x.moveTo(0, y65); x.lineTo(W, y65); x.stroke(); x.fillStyle = '#6b8794'; x.fillText('MAP 65', 4, y65 - 2);
    if (H.length > 1) { const t0 = H[0].t, t1 = Math.max(H[H.length - 1].t, t0 + 60), X = tt => (tt - t0) / (t1 - t0) * (W - 8) + 4;
      const line = (f, lo, hi, col) => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); H.forEach((p, i) => { const yy = Hh - 6 - (f(p) - lo) / (hi - lo) * (Hh - 12); i ? x.lineTo(X(p.t), yy) : x.moveTo(X(p.t), yy); }); x.stroke(); };
      line(p => p.map, 30, 140, '#ff6b6b'); line(p => p.hr, 30, 140, '#4cff7a'); line(p => p.co * 12, 30, 140, '#5cc8ff');
      x.fillStyle = '#ff6b6b'; x.fillText('MAP', W - 92, 12); x.fillStyle = '#4cff7a'; x.fillText('HR', W - 62, 12); x.fillStyle = '#5cc8ff'; x.fillText('CO', W - 38, 12);
      x.fillStyle = '#6b8794'; x.fillText(Math.round((t1 - t0) / 60) + ' min', 4, Hh - 4); }
    else { x.fillStyle = '#6b8794'; x.fillText('Trend of MAP, HR and cardiac output appears once a drip runs.', 6, 20); } }
}
window.__drips = {DRP, dripOpen, dripLoop};

window.__chal = {start:chStart, act:chAct, G, CH, hint:chHint, DF, dfOpen, dfMode, dfmA, dfJ, dfSync, dfCharge, dfShock, dfPulse, eng};

// ---------------------------------------------------------------- a clot building up over time
let clotPlay = null;
function buildClotUI(p) {
  const cap = el('p', {class:'small', id:'clotcap'}), sl = el('input', {type:'range', min:0, max:1, step:0.005, value:0, 'aria-label':'Time', style:'width:100%;accent-color:#ff5a4a', on:{input:e => clotSet(+e.target.value)}});
  const when = el('b', {id:'clotwhen'});
  const site = el('div', {class:'seg'}, ...Object.entries(CL.SITES).map(([k, v]) => el('button', {class:'btn', 'data-cs':k, 'aria-pressed':k === 'laa', on:{click:() => clotOpen(k)}}, k === 'laa' ? 'Left atrial appendage (AF)' : 'LV apex (after MI)')));
  const d = el('details', {class:'clotbox'}, el('summary', {}, '🩸 How a clot builds up in the heart'),
    el('p', {class:'small'}, 'Watch a thrombus form over days to weeks, then break off and travel to the brain.'), site,
    el('div', {class:'bar'}, el('button', {class:'btn go', id:'clotplay', on:{click:clotToggle}}, '▶ Play'), el('button', {class:'btn', on:{click:() => clotOpen(CL.getSite())}}, '👁 Show me'), el('button', {class:'btn', on:{click:clotHide}}, 'Hide')),
    el('div', {class:'small'}, 'Time: ', when), sl, cap);
  d.addEventListener('toggle', () => { if (d.open) clotOpen(CL.getSite(), true); });
  p.append(d);
}
const CLOTWHEN = {laa:['AF starts', '48 hours', 'days', '1 to 2 weeks', 'embolism'], lv:['day 0', 'days 1 to 3', 'week 1', 'weeks 1 to 2', 'embolism']};
let clotWide = null;
function clotCam(wide) { if (clotWide === wide) return; clotWide = wide; const w = CL.view(wide); flyTo(w.target, w.dir, defaultDist() * w.k * (get().camera.aspect < 0.8 ? 1.15 : 1)); }
function clotSet(v, cam) { CL.setF(v); if (CL.isOn() && (cam || clotWide !== null)) clotCam(v >= 0.97); const st = CL.SITES[CL.getSite()].stages; let k = 0; for (let i = 0; i < st.length; i++) if (v >= st[i][0] - 0.001) k = i;
  const c = $('#clotcap'); if (c) c.textContent = st[k][1]; const w = $('#clotwhen'); if (w) w.textContent = CLOTWHEN[CL.getSite()][k];
  const r = document.querySelector('#p-exp .clotbox input[type=range]'); if (r && +r.value !== v) r.value = v; }
function clotOpen(k, quiet) {
  CL.build(); CL.setSite(k); CL.setOn(true); document.querySelectorAll('[data-cs]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cs === k));
  if (!S.see) toggleSee(true); if (S.cut?.on) goView('front'); clotWide = null; clotSet(CL.getF(), true);
  if (!quiet) explain({title:'🩸 ' + CL.SITES[k].name, what:CL.SITES[k].stages.filter(x => CL.getF() >= x[0] - 0.001).pop()[1], look:['Red specks: slow, swirling blood (stasis)', 'The clot grows in layers and starts to wobble', 'At the end a fragment breaks off and follows the red glow out through the aorta to the carotid'], tip:'Press Play or drag the time slider in the Explore tab.'});
}
function clotToggle() { if (clotPlay) return clotStop(); if (!CL.isOn()) clotOpen(CL.getSite(), true); let v = CL.getF() >= 0.99 ? 0 : CL.getF(); $('#clotplay').textContent = '⏸ Pause';
  clotPlay = setInterval(() => { v = Math.min(1, v + 0.004 * Math.max(speed, 0.3)); clotSet(v); if (v >= 1) clotStop(); }, 50); }
function clotHide() { clotStop(); CL.setOn(false); clotWide = null; if (lastState) EX.showVis(lastState.vis); }
function clotStop() { clearInterval(clotPlay); clotPlay = null; const b = $('#clotplay'); if (b) b.textContent = '▶ Play'; }
// ---------------------------------------------------------------- make defects easy to see: a pulsing x-ray glow through the walls and a tag
const DEFECTS = [['veg', 0xffe066, 'Vegetation'], ['vegao', 0xffe066, 'Aortic valve vegetation'], ['mvrclot', 0xff4a3d, 'Valve thrombus'], ['msfunnel', 0xffd27a, 'Stenotic mitral valve'], ['vsd', 0xff4d6d, 'Septal rupture (hole)'], ['asd', 0xff4d6d, 'Atrial septal defect (hole)'], ['dissect', 0xffa040, 'Dissection flap'], ['laa', 0xff4a3d, 'LA appendage clot'], ['pe', 0xff4a3d, 'Saddle embolus']];
const defTags = [];
function buildDefects() {
  const X = EX.OV, add = (g, col, name) => { if (!g) return; const ms = []; g.traverse(o => { if (o.isMesh && !o.userData.dghost) ms.push(o); });
    if (!g.userData.at) for (const m of ms) { const gm = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.5, depthTest:false, depthWrite:false, toneMapped:false});
      gm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal * 0.06;'); };
      const gh = new THREE.Mesh(m.geometry, gm); gh.userData.dghost = true; gh.renderOrder = 26; gh.raycast = () => {}; gh.position.copy(m.position); gh.quaternion.copy(m.quaternion); gh.scale.copy(m.scale); (m.parent || g).add(gh); defTags.push({g, gh}); }
    if (name === 'Stenotic mitral valve') while (defTags.at(-1)?.g === g) defTags.pop().gh.removeFromParent();   // seen well enough in a cut, and the glow hid its shape
    const e = el('div', {class:'lbl deftag', style:'border-color:#' + col.toString(16).padStart(6, '0') + ';color:#' + col.toString(16).padStart(6, '0')}, '⚠ ' + name); e.style.display = 'none'; $('#labels').append(e);
    defTags.push({g, tag:e, at:() => { if (g.userData.at) return g.userData.at; const b = new THREE.Box3().setFromObject(ms[0]); return b.getCenter(new THREE.Vector3()); }}); };
  for (const [k, col, name] of DEFECTS) add(X[k], col, name);
  for (const [k, g] of Object.entries(X.clot || {})) add(g, 0xff4a3d, 'Clot (' + k.toUpperCase() + ')');
  for (const [k, g] of Object.entries(X.wallblood || {})) add(g, 0xff4a3d, 'Blood in the wall (' + k.toUpperCase() + ')');
  for (const [k, g] of Object.entries(X.peSide || {})) add(g, 0xff4a3d, k === 'L' ? 'Clot, left lung artery' : 'Clot, right lung artery');
}
function defectFrame() {
  if (!defTags.length) buildDefects();
  const t = performance.now() / 1000, pulse = 0.5 + 0.5 * Math.sin(t * 4);
  for (const d of defTags) { let vis = d.g.visible; for (let o = d.g.parent; o && vis; o = o.parent) vis = o.visible;
    if (vis && S.cut.on && d.at && !d.g.userData.at && (S.cut.n.dot(d.at()) + S.cut.d < -0.1 || (d.g === EX.OV.laa || Object.values(EX.OV.clot || {}).includes(d.g)) && !d.g.children[0].visible)) vis = false;   // cut away
    if (d.gh) { d.gh.visible = !window.__hlOff; d.gh.material.opacity = 0.25 + 0.4 * pulse; }
    if (d.tag) { if (!vis || !labelsOn) { d.tag.style.display = 'none'; continue; } const p = project(d.at()), cv = get().renderer.domElement; if (p.behind || p.y < 46 || p.y > cv.clientHeight - 8 || p.x < 8) { d.tag.style.display = 'none'; continue; }
      d.tag.style.display = '';
      // keep the whole warning tag inside the view: slide it left rather than let it run off the edge or vanish
      const lw = d.tag.parentElement.clientWidth || cv.clientWidth;   // the label layer, which can be narrower than the canvas
      const tagW = (d.tag.dataset.w && +d.tag.dataset.w) || (d.tag.dataset.w = d.tag.offsetWidth || 150);
      const tagX = Math.max(4, Math.min(p.x + 18, lw - tagW - 6));
      if (!d.g.userData.at) { d.tag.style.transform = `translate(${tagX}px,${p.y - 40}px)`; continue; }
      // a real hole: keep the tag clear of it and point to it with a line
      { const L = LES.state(), n = [...d.tag.childNodes].find(q => q.nodeType === 3), t = L.closed && L.deploy > 6.5 && L.on === 'asd' ? 'Closed by the device' : (d.tag.dataset.t ||= n?.nodeValue || ''); if (n && t && n.nodeValue !== t) n.nodeValue = t; }
      let ln = d.tag.querySelector('i'); if (!ln) { ln = el('i', {class:'tagline'}); d.tag.append(ln); }
      const w = d.tag.offsetWidth, tx = Math.max(4, Math.min(p.x + 70, lw - w - 8)), ty = Math.max(($('#w3cap')?.hidden === false ? $('#w3cap').offsetTop + $('#w3cap').offsetHeight : 88) + 8, p.y - 120);
      d.tag.style.margin = '0'; d.tag.style.transform = `translate(${tx}px,${ty}px)`; const x0 = 16, y0 = 24, dx = p.x - tx - x0, dy = p.y - ty - y0;
      ln.style.cssText = `left:${x0}px;top:${y0}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`; } }
  // a cutaway leaves out the vessels away from the cut, so a clot in one of them would float in the air: show it only near the cut
  for (const g of [...Object.values(EX.OV.clot || {}), EX.OV.laa]) { if (!g?.visible) continue; const on = !S.cut.on || S.see || Math.abs(S.cut.n.dot(g.children[0].position) + S.cut.d) < 0.7; for (const c of g.children) c.visible = on && (!c.userData.dghost || !window.__hlOff); }
}

// hide the side panel so the heart gets the whole width (button in the tools bar, tab on the right edge of the view), like the other simulators
{
  const tab = el('button', {id:'pnlTab', title:'Hide or bring back the side panel'}); $('#stage').append(tab);
  const btn = el('button', {class:'btn', id:'bPanel', 'aria-pressed':'false', title:'Hide or bring back the side panel'}, 'Hide panel'); $('#tools')?.append(btn);
  const setPanel = hide => {
    document.body.classList.toggle('pcol', hide); try { localStorage.setItem('heart.pcol', hide ? '1' : '0'); } catch (e) {}
    tab.textContent = hide ? '‹ Show panel' : 'Hide panel ›'; btn.textContent = hide ? 'Show panel' : 'Hide panel'; btn.setAttribute('aria-pressed', hide);
    if (hide) document.body.classList.remove('drawer');
    setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
  };
  const toggle = () => setPanel(!document.body.classList.contains('pcol'));
  tab.onclick = toggle; btn.onclick = toggle;
  let h0 = false; try { h0 = localStorage.getItem('heart.pcol') === '1'; } catch (e) {} setPanel(h0);
}

// ---------------------------------------------------------------- listen: heart sounds and murmurs at the five listening areas
function listenTx() {
  if (!cur) return ''; if (G.on && G.id === cur.id) { if (!G.won) return ''; const r = CH[cur.id]; const ti = G.lvl === 'extreme' && r.txX != null ? r.txX : r.tx; return cur.tx?.[ti]?.label || ''; }
  return curTx >= 0 ? cur.tx?.[curTx]?.label || '' : '';
}
function listenSync() { if (!LS.open) return; HS.setCase(cur?.id || 'normal', listenTx()); listenRender(); }
function listenOpen() {
  let p = $('#listen'); if (!p) p = buildListen();
  p.classList.add('on'); p.classList.remove('min'); LS.open = true; $('#blisten')?.setAttribute('aria-pressed', 'true');
  const ok = HS.setOn(true); HS.setCase(cur?.id || 'normal', listenTx()); listenRender();
  if (!playing && window.__ui?.play) { playing = true; window.__ui.play.setAttribute('aria-pressed', true); window.__ui.play.textContent = 'Beating'; }   // a paused heart makes no sound
  if (!ok) $('#lsnote').textContent = 'This browser cannot play sound.';
  if (!S.cut?.on && curView !== 'front') goView('front');
}
function listenClose() { $('#listen')?.classList.remove('on'); LS.open = false; HS.setOn(false); $('#blisten')?.setAttribute('aria-pressed', 'false'); LS.tags?.forEach(t => { t.e.style.display = 'none'; }); }
function listenSite(k) { HS.setSite(k); listenRender(); }
function buildListen() {
  const p = el('div', {id:'listen', class:'float', role:'dialog', 'aria-label':'Listen to the heart'},
    el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, '🩺 Listen to the heart'), el('button', {class:'emin', 'aria-label':'Minimize', on:{click:() => p.classList.toggle('min')}}, '–'), el('button', {class:'ex', 'aria-label':'Close', on:{click:listenClose}}, '×')),
    el('div', {class:'eb lsbody'},
      el('div', {class:'lssites', role:'radiogroup', 'aria-label':'Where to listen'}, ...Object.entries(HS.SITES).map(([k, x]) => el('button', {class:'lsb', 'data-s':k, title:x.where, on:{click:() => listenSite(k)}}, el('b', {}, x.short), ' ' + x.sn))),
      el('canvas', {id:'lsc', 'aria-label':'Phonocardiogram under lead II'}),
      el('div', {class:'lsman'}, el('span', {class:'dfl'}, 'Try'), ...Object.entries(HS.MAN).map(([k, m]) => el('button', {class:'lsb sm', 'data-m':k, on:{click:() => { HS.setMan(k); listenRender(); }}}, m.name))),
      el('div', {class:'lsvol'}, el('span', {'aria-hidden':'true'}, '🔊'), el('input', {type:'range', min:0, max:1, step:0.05, value:0.8, 'aria-label':'Volume', on:{input:e => HS.setVol(+e.target.value)}}), el('span', {class:'small', id:'lsnote'}, 'Headphones help: real heart sounds are low-pitched.')),
      el('details', {class:'lsdet', ...(innerWidth > 620 ? {open:''} : {})}, el('summary', {}, 'What you hear here'), el('div', {class:'lsmsg', id:'lsmsg', 'aria-live':'polite'}))));
  document.body.append(p); makeDrag(p, p.querySelector('.eh')); return p;
}
function listenRender() {
  const p = $('#listen'); if (!p) return; const site = HS.getSite(), man = HS.getMan();
  p.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === site)); p.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === man));
  const d = HS.describe(), m = $('#lsmsg'); m.innerHTML = '';
  m.append(el('b', {}, d.head), el('ul', {}, ...d.items.map(x => el('li', {}, x))), el('p', {class:'lstxt'}, el('b', {}, (cur?.title || 'Normal heart') + ': '), d.txt));
  if (d.man) m.append(el('p', {class:'lsmanx'}, d.man));
  LS.tags?.forEach(t => t.e.classList.toggle('on', t.k === site));
}
function listenFrame() {
  const cv = $('#lsc'); if (cv && !$('#listen').classList.contains('min')) HS.drawPhono(cv, eng);
  const n = $('#lsnote'), real = Math.abs(speed - 1) < 0.05; if (n) { const t = !playing ? 'The heart is paused: press Beating to hear it.' : !real ? 'Slowed down: the gaps between sounds are stretched. Pick Real time for true rhythm.' : 'No sound? Turn the volume up (phone: also check the silent switch). Headphones help: heart sounds are low-pitched.'; if (n.textContent !== t) n.textContent = t; }
  if (!LS.tags) LS.tags = Object.entries(HS.SITES).map(([k, x]) => { const e = el('button', {class:'lbl lstag', title:x.name + ': ' + x.where, 'aria-label':'Listen at the ' + x.name, on:{click:ev => { ev.stopPropagation(); listenSite(k); }}}, '🩺 ' + x.short); $('#labels').append(e); return {k, e, v:new THREE.Vector3(...x.pos)}; });
  const cam = get().camera, cv2 = get().renderer.domElement, front = cam.position.clone().sub(get().controls?.target || new THREE.Vector3()).z > 2;
  for (const t of LS.tags) { const q = project(t.v); const show = front && !q.behind && q.x > 10 && q.x < cv2.clientWidth - 10 && q.y > 30 && q.y < cv2.clientHeight - 10;
    t.e.style.display = show ? '' : 'none'; if (show) t.e.style.transform = `translate(${q.x}px,${q.y}px)`; t.e.classList.toggle('on', t.k === HS.getSite()); }
}
window.__hs = {HS, listenOpen, listenClose, listenSite};

// the Simulators switcher lives in the header; the header is hidden in Enlarge, Full window and Heart only modes,
// so move the switcher out to float over the heart view while those modes are on, and back again afterwards
function simnavHome() {
  const nav = document.getElementById('simnav'), hd = document.querySelector('body > header'); if (!nav || !hd) return;
  const away = ['big', 'full', 'solo', 'drawer'].some(c => document.body.classList.contains(c));
  if (away && nav.parentElement !== document.body) document.body.append(nav);
  if (!away && nav.parentElement === document.body && !nav.classList.contains('float')) hd.append(nav);
}
new MutationObserver(simnavHome).observe(document.body, {attributes:true, attributeFilter:['class']});
setTimeout(simnavHome, 1500);
