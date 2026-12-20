// ▶ Insert step by step: the device in the Best view is put in the way it is done at the bedside or in theatre.
// Each catheter, lead, cannula or drain grows from its entry site along its real route (the tube's own path), a bright tip
// leads the way and the camera follows it, while a step card says what the operator does and what to watch for.
// Parts that are not tubes (generator, balloon, pump, new valve) appear at the step where they go in.
import {THREE, get} from './core.js?v=195';

const STEPS = {
  cvc:[
    {t:'Ultrasound finds the right internal jugular vein beside the carotid artery. Skin cleaned, sterile drapes, local anaesthetic.', u:.02, lab:'Entry: right internal jugular vein'},
    {t:'Needle into the vein: dark, non-pulsatile blood. A soft guidewire goes through the needle (Seldinger technique). Watch the ECG: extra beats mean the wire is in the heart, pull it back.', u:.35, lab:'Guidewire down the vein'},
    {t:'A dilator widens the track, then the catheter slides over the wire down the superior vena cava.', u:.85, lab:'Catheter in the SVC'},
    {t:'Tip at the junction of the SVC and right atrium. Wire out (always count it), every lumen drawn back and flushed, stitched. Chest X-ray checks the tip and looks for a pneumothorax.', u:1, lab:'Tip at the cavo-atrial junction'},
  ],
  pacer:[
    {t:'Sheath into the right internal jugular (or femoral) vein under ultrasound. The pacing lead has a small balloon near its tip.', u:.03, lab:'Entry: right internal jugular vein'},
    {t:'Balloon up: the blood flow carries the lead down the superior vena cava into the right atrium.', u:.5, lab:'Floating into the right atrium'},
    {t:'Through the tricuspid valve into the right ventricle. Balloon down. On the ECG the tip touching muscle gives a big ST rise (current of injury).', u:.82, lab:'Across the tricuspid valve'},
    {t:'Tip wedged at the RV apex. Find the capture threshold (lowest mA that gives a wide QRS after every spike), then set the output at 2 to 3 times that. Check a pulse with every beat.', u:1, lab:'Tip at the RV apex'},
  ],
  ppm:[
    {t:'A 5 cm cut below the left clavicle makes a pocket in front of the chest muscle. The cephalic, axillary or subclavian vein is opened.', u:.06, lab:'Pocket and vein under the clavicle'},
    {t:'Under X-ray screening the leads go down the subclavian vein and superior vena cava.', u:.5, lab:'Leads down the SVC'},
    {t:'The atrial lead is screwed into the right atrial appendage; the ventricular lead crosses the tricuspid valve to the RV septum or apex.', u:.95, lab:'Leads fixed in the RA and RV'},
    {t:'Threshold, sensing and impedance tested on each lead. Leads plugged into the generator, which goes in the pocket. Keep the arm below shoulder height for a few weeks so the leads do not move.', u:1, lab:'Generator in the pocket', show:1},
  ],
  icd:[
    {t:'A pocket below the left clavicle and access to the subclavian or axillary vein, like a pacemaker.', u:.06, lab:'Pocket under the clavicle'},
    {t:'The leads go down the superior vena cava under X-ray screening.', u:.5, lab:'Leads down the SVC'},
    {t:'The shock lead (with its thick coil) is fixed in the right ventricle; a CRT device adds a third lead through the coronary sinus to the LV side wall.', u:.95, lab:'Shock coil in the RV'},
    {t:'Leads tested, generator in the pocket. The ICD watches every beat and shocks VT or VF; it also paces slow rhythms.', u:1, lab:'Generator in the pocket', show:1},
  ],
  iabp:[
    {t:'Femoral artery puncture under ultrasound; a sheath goes in. Check the leg pulses first.', u:.04, lab:'Entry: femoral artery'},
    {t:'Guidewire, then the folded balloon, up the iliac artery and the abdominal aorta under X-ray.', u:.6, lab:'Up the aorta'},
    {t:'Tip 2 cm below the left subclavian artery (on X-ray at the level of the 2nd to 3rd rib space). Too high blocks the left arm, too low blocks the kidneys.', u:1, lab:'Tip below the left subclavian'},
    {t:'Running: it inflates at the dicrotic notch (more coronary flow in diastole) and deflates just before systole (less afterload). Watch the left radial pulse, the leg and the urine output.', u:1, lab:'Inflates in diastole', show:1},
  ],
  imp:[
    {t:'Large-bore sheath into the femoral artery under ultrasound.', u:.05, lab:'Entry: femoral artery'},
    {t:'A wire is passed up the aorta, round the arch and across the aortic valve into the left ventricle.', u:.7, lab:'Across the aortic valve'},
    {t:'The pump sits across the valve: inlet about 3.5 cm below the valve in the LV, outlet in the ascending aorta. Position checked on echo.', u:1, lab:'Inlet in the LV, outlet in the aorta', show:1},
    {t:'Running: it pulls blood from the LV and pushes it into the aorta. Watch the position alarm, blood in the urine (haemolysis) and the leg pulses.', u:1, lab:'Pumping'},
  ],
  ecmo:[
    {t:'Femoral vein and femoral artery cannulated under ultrasound (often in the cath lab or at the bedside in an arrest).', u:.05, lab:'Femoral vein and artery'},
    {t:'The drainage cannula goes up the inferior vena cava; its tip sits in the right atrium.', u:.6, lab:'Drainage up the IVC'},
    {t:'The return cannula sits in the iliac artery and aorta: oxygenated blood flows back up toward the heart.', u:1, lab:'Return into the aorta'},
    {t:'The circuit is primed and flow ramped up. Watch the leg (a small extra cannula keeps it perfused), LV distension, and upper-body oxygen (differential hypoxia).', u:1, lab:'Flow on', show:1},
  ],
  pleural:[
    {t:'Safe triangle: 5th rib space, mid-axillary line, behind the edge of pectoralis major. Local anaesthetic; drawing back air or fluid confirms the space.', u:.03, lab:'Safe triangle, 5th rib space'},
    {t:'Cut and blunt dissection over the TOP of the rib (the nerve, artery and vein run under each rib).', u:.25, lab:'Over the top of the rib'},
    {t:'Finger sweep into the pleura, then the tube is aimed up and to the front for air, down and back for fluid.', u:1, lab:'Tube in the pleural space'},
    {t:'Connected to an underwater seal: water swings with breathing; bubbling means air is still coming out. Stitched, chest X-ray.', u:1, lab:'Swinging and bubbling', show:1},
  ],
  chest:[
    {t:'Placed in theatre before the sternum is closed: two exit wounds just below the xiphoid.', u:.1, lab:'Exit below the xiphoid'},
    {t:'The anterior tube lies in front of the right ventricle, the posterior tube under the heart.', u:1, lab:'In front of and under the heart'},
    {t:'On suction about −20 cmH2O. Measure the drainage every hour. Bleeding over about 200 mL an hour, or drains that suddenly stop with falling BP (tamponade), need the surgeon now.', u:1, lab:'Hourly output', show:1},
  ],
  pdrain:[
    {t:'Under echo, a needle goes in just below the xiphoid and points toward the left shoulder at 15 to 30 degrees.', u:.05, lab:'Subxiphoid entry'},
    {t:'Fluid is drawn back (blood that does not clot, or straw-coloured). A wire goes into the pericardial space.', u:.45, lab:'Wire in the pericardial space'},
    {t:'Dilator, then a soft pigtail catheter coils around the heart inside the sac.', u:1, lab:'Pigtail in the sac'},
    {t:'Drained to a bag; even 50 to 100 mL lifts the BP. Echo confirms the effusion is shrinking.', u:1, lab:'Draining', show:1},
  ],
  epi:[
    {t:'At the end of heart surgery thin wires are stitched to the surface of the right atrium and right ventricle.', u:.4, lab:'Sewn on the RA and RV'},
    {t:'They are brought out through the skin below the sternum.', u:1, lab:'Out through the skin'},
    {t:'Connected to an external pacing box when needed. Check capture every shift; they are pulled out after a few days (watch for tamponade afterwards).', u:1, lab:'Pacing box', show:1},
  ],
  lvad:[
    {t:'Sternotomy, on bypass. A core is cut out of the LV apex and the inflow cannula is sewn in.', u:.3, lab:'Inflow in the LV apex'},
    {t:'The pump sits just below the heart.', u:.6, lab:'Pump', show:1},
    {t:'The outflow graft is sewn to the ascending aorta.', u:.9, lab:'Outflow to the aorta'},
    {t:'The driveline is tunnelled out of the abdomen. Air removed, pump speed set on echo (septum in the middle, aortic valve opening now and then). Pulse often absent: use a Doppler MAP.', u:1, lab:'Driveline'},
  ],
  tavr:[
    {t:'Femoral artery sheath; a stiff wire is passed across the narrowed, calcified aortic valve into the LV.', u:.3, lab:'Wire across the old valve'},
    {t:'The new valve, crimped on its delivery catheter, is pushed up the aorta and round the arch.', u:.7, lab:'Up and round the arch'},
    {t:'Rapid pacing (180 to 200 a minute) stops the heart moving while the valve is expanded inside the old one, pushing the old leaflets aside.', u:1, lab:'Expanded in the old valve', show:1},
    {t:'Checks: leak around the valve on echo, coronary arteries open, and heart block (a new LBBB or complete block may need a pacemaker).', u:1, lab:'Checks'},
  ],
  cabg:[
    {t:'Sternotomy. The left internal mammary artery (LIMA) is freed from inside the chest wall; a vein is taken from the leg.', u:.3, lab:'LIMA and leg vein'},
    {t:'On bypass with the heart stopped, the grafts are sewn to the coronary arteries beyond the blockages.', u:.7, lab:'Sewn beyond the blockages'},
    {t:'The vein grafts are sewn to the aorta. Off bypass, the flow in each graft is checked.', u:1, lab:'Vein grafts from the aorta', show:1},
  ],
  swires:[
    {t:'At the end of surgery steel wires are passed around the two halves of the sternum.', u:.5, lab:'Around the sternum'},
    {t:'Twisted tight. The bone heals in 6 to 8 weeks: no pushing up from a chair with the arms, no lifting.', u:1, lab:'Sternal precautions', show:1},
  ],
  pads:[
    {t:'Skin dried, hair clipped. One pad below the right clavicle, one over the apex in the left mid-axillary line (or front and back).', u:1, lab:'Pad positions', show:1},
    {t:'The current has to cross the whole heart: keep pads off the sternum and at least 8 cm from a pacemaker.', u:1, lab:'Current path'},
  ],
  cpb:[
    {t:'Full heparin (ACT over 480 s). A cannula goes into the ascending aorta.', u:.4, lab:'Aortic cannula'},
    {t:'A venous cannula into the right atrium drains blood to the machine.', u:.8, lab:'Venous cannula'},
    {t:'Cross-clamp on the aorta; cold cardioplegia stops the heart so the surgeon can work.', u:1, lab:'Cross-clamp and cardioplegia', show:1},
  ],
};
STEPS.impella = STEPS.imp;
const GENERIC = [
  {t:'Entry site chosen and prepared.', u:.05, lab:'Entry'},
  {t:'The device follows its route to the heart.', u:.7, lab:'Route'},
  {t:'In its final position.', u:1, lab:'Final position', show:1},
];
export const hasInsert = k => !!STEPS[k];

const CSS = `#dins{position:absolute;left:8px;top:52px;z-index:8;width:min(440px,calc(100% - 16px));background:rgba(8,16,22,.92);border:1px solid rgba(110,200,240,.45);border-radius:10px;padding:8px 10px;font:13px/1.4 system-ui,sans-serif;color:#dfeaf2;box-shadow:0 6px 20px rgba(0,0,0,.45)}
#dins .h{display:flex;align-items:center;gap:6px;font-weight:700;color:#9fe0ff;margin-bottom:4px;cursor:move;touch-action:none}
#dins .h span{flex:1}
#dins button{all:unset;cursor:pointer;padding:3px 9px;border-radius:7px;background:#16303e;border:1px solid #2c5568;color:#dff4ff;font:600 12px system-ui,sans-serif}
#dins .bar{height:4px;background:#1b2c36;border-radius:3px;margin:6px 0;overflow:hidden}#dins .bar i{display:block;height:100%;width:0;background:#5fd4ff}
#dins .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#dins .dots{flex:1;display:flex;gap:4px}#dins .dots b{width:9px;height:9px;border-radius:50%;background:#2c4654;cursor:pointer}#dins .dots b.on{background:#5fd4ff}
@media (max-width:600px){#dins{top:44px;font-size:13px;padding:6px 8px}}`;

let RUN = null;
// k: device key, o: its Object3D, hooks: {relabel(labels), refit(), glow(obj)}
export function insertDevice(k, o, hooks = {}) {
  stopInsert();
  if (!o) return false;
  if (!document.getElementById('dinsCss')) { const s = document.createElement('style'); s.id = 'dinsCss'; s.textContent = CSS; document.head.appendChild(s); }
  const steps = STEPS[k] || GENERIC, {controls, camera, renderer} = get();
  o.updateMatrixWorld(true);
  // tubes grow from the end farthest from the heart (the skin entry) toward the tip; other parts wait for their step
  const tubes = [], solids = [];
  o.traverse(m => {
    if (!m.isMesh || m.userData.ghost || m.userData.dghost) return;
    const g = m.geometry, path = g?.parameters?.path;
    if (g?.type === 'TubeGeometry' && path && g.index) {
      const a = path.getPointAt(0).applyMatrix4(m.matrixWorld), b = path.getPointAt(1).applyMatrix4(m.matrixWorld);
      tubes.push({m, g, path, n:g.index.count, rev:a.length() < b.length(), len:path.getLength()});
    } else solids.push({m, vis:m.visible});
  });
  const maxLen = Math.max(1, ...tubes.map(t => t.len));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({color:0xfff2a8, transparent:true, opacity:0.95, depthTest:false}));
  tip.renderOrder = 70; get().root.add(tip);
  const box = document.createElement('div'); box.id = 'dins';
  box.innerHTML = `<div class="h"><span>▶ How it goes in</span><button data-a="x" aria-label="Close">✕</button></div><div class="t"></div><div class="bar"><i></i></div>
    <div class="row"><button data-a="back">◀</button><button data-a="play">⏸ Pause</button><button data-a="next">▶</button><span class="dots">${steps.map((_, i) => `<b data-i="${i}"></b>`).join('')}</span><button data-a="again">↺ Again</button></div>`;
  renderer.domElement.parentElement.appendChild(box);
  // drag the card by its title so it never hides the part you want to see
  { const h = box.querySelector('.h'); let d = null;
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = [e.clientX - box.offsetLeft, e.clientY - box.offsetTop]; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', e => { if (!d) return; const P = box.parentElement; box.style.left = Math.max(0, Math.min(P.clientWidth - 60, e.clientX - d[0])) + 'px'; box.style.top = Math.max(0, Math.min(P.clientHeight - 40, e.clientY - d[1])) + 'px'; });
    h.addEventListener('pointerup', () => { d = null; }); }
  box.addEventListener('pointerdown', e => e.stopPropagation());
  const STEP = 5200;
  const R = RUN = {k, i:0, t0:performance.now(), paused:false, pauseAt:0, raf:0, from:0, box, tip, tubes, solids, hooks};
  const reveal = u => {
    for (const t of tubes) { const f = u >= 1 ? 1 : Math.min(1, u * maxLen / t.len); const c = Math.max(0, Math.round(t.n * f / 6) * 6);
      if (t.rev) t.g.setDrawRange(t.n - c, c); else t.g.setDrawRange(0, c); }
  };
  const tipAt = u => { const t = tubes.reduce((a, b) => b.len > (a?.len || 0) ? b : a, null); if (!t) return null; const f = Math.min(1, u * maxLen / t.len); return t.path.getPointAt(t.rev ? 1 - f : f).applyMatrix4(t.m.matrixWorld); };
  const setStep = i => {
    R.i = Math.max(0, Math.min(steps.length - 1, i)); R.t0 = performance.now(); R.from = R.i ? steps[R.i - 1].u : 0;
    const s = steps[R.i];
    box.querySelector('.t').innerHTML = `<b>Step ${R.i + 1} of ${steps.length}.</b> ${s.t}`;
    box.querySelectorAll('.dots b').forEach((b, j) => b.classList.toggle('on', j <= R.i));
    const show = steps.slice(0, R.i + 1).some(x => x.show);
    for (const x of solids) x.m.visible = show ? x.vis : false;
    if (!tubes.length) for (const x of solids) x.m.visible = R.i >= steps.length - 1 || show ? x.vis : false;
  };
  const loop = () => {
    if (RUN !== R) return;
    const now = performance.now(), s = steps[R.i];
    const p = R.paused ? R.pauseAt : Math.min(1, (now - R.t0) / STEP);
    const ease = p < 1 ? 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, p * 1.25)) : 1;
    const u = R.from + (s.u - R.from) * ease;
    reveal(u);
    box.querySelector('.bar i').style.width = (100 * (R.i + p) / steps.length) + '%';
    const tp = tipAt(u);
    if (tp) { tip.visible = u < 0.999; tip.position.copy(tp); const sc = 1 + 0.35 * Math.sin(now / 140); tip.scale.setScalar(sc);
      // the camera pans with the tip (keeps its angle and distance)
      if (controls && u < 0.999) { const d = tp.clone().sub(controls.target).multiplyScalar(0.06); controls.target.add(d); camera.position.add(d); controls.update(); }
      hooks.relabel?.([[s.lab, tp.clone()]]); }
    else { tip.visible = false; hooks.relabel?.([[s.lab, o.getWorldPosition(new THREE.Vector3())]]); }
    if (!R.paused && p >= 1) { if (R.i < steps.length - 1) setStep(R.i + 1); else { R.paused = true; R.pauseAt = 1; box.querySelector('[data-a="play"]').textContent = '▶ Play'; hooks.done?.(); } }
    R.raf = requestAnimationFrame(loop);
  };
  box.onclick = e => {
    const b = e.target.closest('[data-a],[data-i]'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.i != null) { R.paused = false; setStep(+b.dataset.i); }
    else if (a === 'x') stopInsert();
    else if (a === 'back') { R.paused = false; setStep(R.i - 1); }
    else if (a === 'next') { R.paused = false; setStep(R.i + 1); }
    else if (a === 'again') { R.paused = false; setStep(0); }
    else if (a === 'play') { if (R.paused) { R.paused = false; R.t0 = performance.now() - R.pauseAt * STEP; } else { R.paused = true; R.pauseAt = Math.min(1, (performance.now() - R.t0) / STEP); } }
    box.querySelector('[data-a="play"]').textContent = R.paused ? '▶ Play' : '⏸ Pause';
  };
  reveal(0); setStep(0); R.raf = requestAnimationFrame(loop);
  return true;
}
export function stopInsert() {
  const R = RUN; if (!R) return; RUN = null; cancelAnimationFrame(R.raf);
  for (const t of R.tubes) t.g.setDrawRange(0, Infinity);
  for (const x of R.solids) x.m.visible = x.vis;
  R.tip.parent?.remove(R.tip); R.tip.geometry.dispose(); R.tip.material.dispose(); R.box.remove();
  R.hooks.end?.();
}
