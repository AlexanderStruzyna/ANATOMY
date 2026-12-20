// Travel the nephron: 19 stops from the interlobular artery to the papillary duct. Prev/next glide along the tubule
// (not a jump to the middle), the slider scrubs anywhere along it, Ride follows a drop of filtrate the whole way.
// The guide card at each stop gives the zone, tubular fluid osmolality, how much is reclaimed by then, the drugs and
// hormones that act there, the disease there, and a button down to the cell close-up (cell.js).
import * as C from './core.js?v=161';
import {N} from './nephron.js?v=161';
import {DRUG, DRUGS} from './drugs.js?v=161';
import {openCell, CELLS} from './cell.js?v=161';
import {startDrugFx, stopDrugFx, setPhase, STEPS as FXSTEPS} from './drugfx.js?v=161';
const {S, THREE} = C;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
// p = point on the journey, d = camera distance, osm = tubular fluid mOsm/kg, na/h2o = % of filtered Na / water reclaimed by the end of this stop
export const STOPS = [
  {id:'art', n:'Interlobular (cortical radial) artery', p:V(-7.3, 8.2, 0.5), d:10, zone:'Cortex', info:'n_art', cell:null, osm:'Blood: about 290 mOsm/kg',
    t:'Blood climbs toward the capsule from the arcuate artery at the corticomedullary junction, giving off one afferent arteriole to each glomerulus. The kidneys take 20-25% of the cardiac output.', meds:['terli'], horm:['Sympathetic nerves constrict the arterioles in shock'], dz:['Hypertensive arteriolosclerosis and cholesterol emboli lodge in these small arteries', 'Vasculitis (polyarteritis nodosa) of medium arteries']},
  {id:'aff', n:'Afferent arteriole and JG cells', p:V(-4.9, 11.45, 0.15), d:6.5, zone:'Cortex', info:'n_aff', cell:'jga', osm:'Blood',
    t:'The tap that sets inflow to the glomerulus. Its wall holds the renin-making granular (JG) cells. Myogenic reflex and tubuloglomerular feedback keep GFR steady between a MAP of about 80 and 180 mmHg.', meds:['nsaid', 'cni', 'contrast', 'aliskiren', 'sglt2'], horm:['Prostaglandins and nitric oxide dilate it', 'Adenosine (macula densa signal), noradrenaline and endothelin constrict it', 'Renin is released here'], dz:['NSAID or CNI prerenal AKI', 'Hepatorenal syndrome', 'Renal artery stenosis: low pressure here, renin high']},
  {id:'glom', n:'Glomerulus', p:V(-3.6, 11.2, 0), d:6, zone:'Cortex', info:'n_glom', cell:'glom', osm:'Filtrate about 290-300 mOsm/kg (same as plasma)', na:0, h2o:0,
    t:'About 20% of the plasma reaching the tuft is filtered: 125 mL/min, 180 L a day. Cells and albumin stay behind; water, salts, glucose, urea, creatinine and small drugs pass freely.', meds:['acei', 'sglt2', 'steroid'], horm:['Angiotensin II constricts the efferent arteriole (keeps GFR up when flow falls)', 'ANP dilates the afferent and raises GFR'], dz:['Nephrotic syndrome (podocyte injury)', 'Nephritic syndrome and rapidly progressive GN (crescents)', 'Diabetic nephropathy: hyperfiltration then scarring']},
  {id:'bc', n:"Bowman's space and urinary pole", p:V(-3.2, 10.3, 0.3), d:5, zone:'Cortex', info:'n_bc', cell:'glom', osm:'About 300 mOsm/kg, protein-free', na:0, h2o:0,
    t:'Filtrate collects in Bowman\'s space and drains into the proximal tubule at the urinary pole, opposite the vascular pole where the arterioles enter.', meds:[], horm:[], dz:['Crescents fill this space in RPGN', 'Obstruction raises pressure here and lowers GFR']},
  {id:'pct', n:'Proximal convoluted tubule (S1, S2)', p:V(-0.2, 10.3, 0.8), d:7, zone:'Cortex (labyrinth)', info:'n_pct', cell:'pct', osm:'Stays about 300 mOsm/kg (isotonic: water follows salt)', na:60, h2o:60,
    t:'The workhorse: all glucose and amino acids, about 80% of bicarbonate, most phosphate and two thirds of Na and water are reclaimed. Drugs and toxins are secreted here.', meds:['acetaz', 'sglt2', 'mannitol', 'amino', 'vanco', 'tenofovir', 'ifos'], horm:['Angiotensin II speeds Na-H exchange', 'PTH removes phosphate transporters (phosphaturia) and makes calcitriol'], dz:['Fanconi syndrome (type 2 RTA)', 'Glycosuria above a blood glucose of about 180 mg/dL', 'Aminoglycoside and vancomycin toxicity']},
  {id:'pst', n:'Proximal straight tubule (S3, pars recta)', p:V(0.1, 5.4, 0.2), d:7, zone:'Medullary ray and outer stripe', info:'n_pst', cell:'pct', osm:'About 300 mOsm/kg', na:67, h2o:67,
    t:'Dives into the outer medulla. Secretes organic anions and cations (penicillins, furosemide, creatinine, metformin). Uses lots of oxygen with a poor supply: first to die in ischaemic ATN.', meds:['probenecid', 'trimeth', 'cisplatin', 'metformin'], horm:[], dz:['Ischaemic ATN: muddy brown casts', 'Rhabdomyolysis: myoglobin injures these cells']},
  {id:'tdl_o', n:'Thin descending limb (outer medulla)', p:V(0, 0.8, 0), d:7, zone:'Outer medulla (inner stripe)', info:'n_tdl', cell:'tdl', osm:'Rising: about 400-600 mOsm/kg', na:67, h2o:72,
    t:'Water leaves through aquaporin-1 into the salty medulla. Salt barely moves, so the fluid concentrates on the way down.', meds:['mannitol'], horm:[], dz:['Loop diuretics wash out the gradient this limb uses']},
  {id:'tdl_i', n:'Thin descending limb (inner medulla)', p:V(0.05, -7.5, 0), d:7, zone:'Inner medulla', info:'n_tdl', cell:'tdl', osm:'About 900-1100 mOsm/kg', na:67, h2o:80,
    t:'Only the long loops of juxtamedullary nephrons (about 15% of nephrons) reach this deep. They build the steepest part of the gradient with urea recycled from the collecting duct.', meds:[], horm:[], dz:['Medullary hypoxia: papillary necrosis (NSAIDs, sickle cell, diabetes)']},
  {id:'hairpin', n:'Hairpin bend (tip of the loop)', p:V(0.8, -12.9, 0), d:5, zone:'Inner medulla, near the papilla', info:'n_tdl', cell:'tdl', osm:'Most concentrated: up to about 1200 mOsm/kg', na:67, h2o:80,
    t:'The fluid is now as concentrated as the papilla around it. From here on the tubule is water-tight, so the climb back up dilutes it.', meds:[], horm:[], dz:[]},
  {id:'tal_thin', n:'Thin ascending limb', p:V(1.45, -7, 0), d:7, zone:'Inner medulla', info:'n_tal_thin', cell:'atl', osm:'Falling: about 1100 down to 600', na:72, h2o:80,
    t:'Water-tight. NaCl leaks out passively into the inner medulla, adding to the gradient.', meds:[], horm:[], dz:[]},
  {id:'tal_m', n:'Thick ascending limb (medullary)', p:V(1.5, 0.5, 0), d:7, zone:'Outer medulla', info:'n_tal', cell:'tal', osm:'Falling: about 400 down to 200', na:85, h2o:80,
    t:'NKCC2 pumps NaCl out into the outer medulla (the engine of the countercurrent multiplier) while the wall stays water-tight. K⁺ recycles through ROMK; Ca²⁺ and Mg²⁺ follow between the cells.', meds:['furosemide', 'ethacrynic'], horm:['ADH increases NKCC2 (builds the gradient)'], dz:['Bartter syndrome', 'Myeloma cast nephropathy (light chains + uromodulin)']},
  {id:'tal_c', n:'Thick ascending limb (cortical)', p:V(1.45, 8.2, -0.15), d:7, zone:'Cortex', info:'n_tal', cell:'tal', osm:'About 100-150 mOsm/kg (dilute)', na:90, h2o:80,
    t:'Keeps pulling salt out. About 25% of filtered Na is reclaimed in the whole thick limb. The fluid that leaves is dilute whatever the body needs.', meds:['furosemide', 'cinacalcet'], horm:['Calcium-sensing receptor turns it down in hypercalcaemia'], dz:['Hypercalcaemia: polyuria']},
  {id:'md', n:'Macula densa', p:V(-1.3, 11.6, -1.2), d:4.5, zone:'Cortex, at its own glomerulus', info:'n_md', cell:'md', osm:'About 100-150 mOsm/kg', na:90, h2o:80,
    t:'The tubule returns to touch its own glomerulus. These cells taste NaCl and talk to the afferent arteriole and JG cells (tubuloglomerular feedback and renin).', meds:['furosemide', 'sglt2', 'nsaid'], horm:['Low NaCl here: renin released', 'High NaCl: adenosine constricts the afferent arteriole'], dz:['ATN: NaCl floods the macula densa and GFR is switched down']},
  {id:'dct', n:'Distal convoluted tubule', p:V(0.8, 12.3, -1.7), d:6, zone:'Cortex', info:'n_dct', cell:'dct', osm:'Most dilute: about 100 mOsm/kg', na:95, h2o:80,
    t:'NCC takes back 5-10% of Na. Calcium is fine-tuned here under PTH, magnesium through TRPM6. Water-tight.', meds:['thiazide', 'pth'], horm:['PTH: more calcium reclaimed', 'Aldosterone acts in its late part'], dz:['Gitelman syndrome', 'Thiazide hyponatraemia', 'Familial hyperkalaemic hypertension']},
  {id:'cnt', n:'Connecting tubule', p:V(3.3, 13.4, 0), d:5, zone:'Cortex', info:'n_cnt', cell:'pc', osm:'About 100-300 mOsm/kg (ADH starts to act)', na:96, h2o:85,
    t:'Joins the nephron to a collecting duct shared by about ten nephrons. Already has ENaC, ROMK and calcium transport, and secretes renin too.', meds:['amiloride', 'spiro'], horm:['Aldosterone', 'ADH'], dz:[]},
  {id:'ccd', n:'Cortical collecting duct', p:V(4.1, 9, 0), d:7, zone:'Cortex (medullary ray)', info:'n_cd', cell:'pc', osm:'About 300 mOsm/kg with ADH (equals the cortex); stays about 100 without', na:97, h2o:90,
    t:'Principal cells reclaim Na through ENaC and secrete K through ROMK under aldosterone. Intercalated cells handle acid (alpha) and base (beta). The main site of K excretion.', meds:['amiloride', 'spiro', 'trimeth', 'lithium'], horm:['Aldosterone: Na in, K and H out', 'ADH: aquaporin-2'], dz:['Hyperkalaemia from ACEi, ARB, MRA, trimethoprim', 'Hyperaldosteronism', 'Liddle syndrome']},
  {id:'omcd', n:'Outer medullary collecting duct', p:V(4.1, 2, 0), d:7, zone:'Outer medulla', info:'n_cd', cell:'aic', osm:'About 600 mOsm/kg with ADH', na:98, h2o:95,
    t:'Many alpha-intercalated cells: H⁺ is pumped into the urine and trapped as ammonium; new bicarbonate goes to the blood. Water keeps leaving with ADH.', meds:['ampho', 'spiro'], horm:['Aldosterone boosts H⁺ secretion'], dz:['Distal (type 1) RTA: urine pH stays above 5.5', 'Type 4 RTA: low aldosterone, high K']},
  {id:'imcd', n:'Inner medullary collecting duct', p:V(4.15, -8, 0), d:8, zone:'Inner medulla', info:'n_cd', cell:'imcd', osm:'Up to about 1200 mOsm/kg with ADH; as low as 50 without', na:99, h2o:99,
    t:'The last word on water. ADH opens aquaporin-2 and urea transporters: water leaves into the papilla and urea recycles to keep the gradient. ANP closes Na channels here.', meds:['ddavp', 'tolvaptan', 'lithium'], horm:['ADH (V2 receptor)', 'ANP and BNP: more Na lost'], dz:['Central and nephrogenic DI', 'SIADH', 'Sickle cell: cannot concentrate urine']},
  {id:'bell', n:'Papillary duct (of Bellini) to the minor calyx', p:V(4.25, -14, 0), d:6, zone:'Papilla tip (area cribrosa)', info:'n_cd', cell:'imcd', osm:'Final urine: 50-1200 mOsm/kg', na:99.5, h2o:99,
    t:'Several collecting ducts merge into wide papillary ducts that open on the papilla tip (area cribrosa) into a minor calyx. About 1-2 L of urine a day is left from 180 L of filtrate.', meds:[], horm:[], dz:['Papillary necrosis: sloughed papilla can block the ureter', 'Medullary sponge kidney: dilated papillary ducts, stones']},
];
const STOP = Object.fromEntries(STOPS.map(s => [s.id, s]));
export const T = {u:0, goal:null, ride:false, on:false, idx:0, journey:null, us:[]};
let el = null, popup = null, showInfo = null, lastGuide = -1;
export function initTravel(opts) {
  popup = opts.popup; showInfo = opts.showInfo;
  // one continuous path: artery -> afferent -> glomerulus -> the whole tubule
  const pts = [V(-7.5, 4, 0.5), V(-7.35, 7.5, 0.5), V(-7.25, 9.6, 0.48), ...N.affPts, N.glomC.clone()];
  const n = 500; for (let i = 0; i <= n; i++) pts.push(N.curve.getPointAt(i / n));
  T.journey = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const samp = 1600, sp = Array.from({length:samp + 1}, (_, i) => T.journey.getPointAt(i / samp));
  let from = 0;
  for (const s of STOPS) { let best = 1e9, bi = from; for (let i = from; i <= samp; i++) { const d = sp[i].distanceToSquared(s.p); if (d < best) { best = d; bi = i; } } s.u = bi / samp; from = bi; }
  T.us = STOPS.map(s => s.u);
  // tracer: a glowing drop that marks where you are
  T.tracer = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({color:0x7fffd4, transparent:true, opacity:0.95, depthTest:false}));
  T.tracer.renderOrder = 20; T.tracer.raycast = () => {}; T.tracer.visible = false; C.G.nephron.add(T.tracer);
  T.halo = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({color:0x7fffd4, transparent:true, opacity:0.25, depthTest:false, depthWrite:false}));
  T.halo.renderOrder = 19; T.halo.raycast = () => {}; T.tracer.add(T.halo);
  el = document.getElementById('travel'); buildBar();
  C.on('level', l => { el.style.display = l === 'nephron' ? '' : 'none'; if (mm) mm.c.style.display = 'none'; if (l !== 'nephron') stopRide(); T.tracer.visible = false; T.on = false; });
  C.on('frame', frame);
  addEventListener('keydown', e => { if (S.level !== 'nephron' || /input|select|textarea/i.test(document.activeElement?.tagName || '')) return; if (e.key === 'ArrowRight') { next(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { next(-1); e.preventDefault(); } });
}
function buildBar() {
  el.innerHTML = `<span class="lab">Travel</span><button class="btn" id="tvPrev" aria-label="Previous stop">◀</button>
    <select id="tvSel" aria-label="Jump to a stop">${STOPS.map((s, i) => `<option value="${i}">${i + 1}. ${esc(s.n)}</option>`).join('')}</select>
    <button class="btn" id="tvNext" aria-label="Next stop">▶</button><button class="btn" id="tvRide" aria-pressed="false" title="Follow a drop of filtrate the whole way">🚀 Ride</button>
    <button class="btn" id="tvZoom" title="How close the camera follows the drop">🔍 Medium</button><input type="range" id="tvU" min="0" max="1000" value="0" aria-label="Move along the nephron"><button class="btn" id="tvGuide" title="Stop guide">📋 Guide</button><button class="btn" id="tvDrugs" title="Find where a drug acts">💊 Drugs</button>`;
  el.style.display = 'none';
  el.querySelector('#tvPrev').onclick = () => next(-1);
  el.querySelector('#tvNext').onclick = () => next(1);
  el.querySelector('#tvSel').onchange = e => goStop(+e.target.value);
  el.querySelector('#tvRide').onclick = () => T.ride ? stopRide() : startRide();
  el.querySelector('#tvGuide').onclick = () => guide(T.idx, true);
  el.querySelector('#tvDrugs').onclick = () => drugList();
  el.querySelector('#tvZoom').onclick = () => setZoom(ZOOMS[(ZOOMS.indexOf(T.zoom) + 1) % ZOOMS.length]);
  zoomLabel();
  const r = el.querySelector('#tvU');
  r.addEventListener('input', () => { stopRide(); T.goal = null; begin(); T.u = r.value / 1000; T.scrub = true; T.idx = nearest(T.u); el.querySelector('#tvSel').value = T.idx; guide(T.idx); });
}
function nearest(u) { let bi = 0; for (let i = 0; i < T.us.length; i++) if (T.us[i] <= u + 0.004) bi = i; return bi; }
function begin() { if (!T.on) { T.on = true; T.tracer.visible = true; if (T.u === 0 && T.idx === 0) T.u = STOPS[0].u; T.dist = C.get().camera.position.distanceTo(C.get().controls.target); } }
export function goStop(i, opts = {}) {
  if (S.level !== 'nephron') C.setLevel('nephron', true);
  i = Math.max(0, Math.min(STOPS.length - 1, i)); const wasOn = T.on; begin();
  if (!wasOn) { T.u = Math.max(0, STOPS[i].u - 0.03); T.dist = Math.max(T.dist, STOPS[i].d * 1.6); }
  T.goal = STOPS[i].u; T.idx = i; el.querySelector('#tvSel').value = i;
  guide(i, opts.open !== false);
}
function next(dir) { stopRide(); const cur = T.on ? nearestStop() : (dir > 0 ? -1 : STOPS.length); goStop(cur + dir); }
function nearestStop() { if (T.goal != null) return T.idx; let bi = 0, bd = 9; T.us.forEach((u, i) => { if (Math.abs(u - T.u) < bd) { bd = Math.abs(u - T.u); bi = i; } }); return bi; }
function startRide() { begin(); if (T.u >= 0.995) T.u = 0; T.ride = true; T.goal = null; el.querySelector('#tvRide').setAttribute('aria-pressed', 'true'); el.querySelector('#tvRide').textContent = '⏸ Pause'; }
function stopRide() { T.ride = false; const b = el?.querySelector('#tvRide'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = '🚀 Ride'; } }
// how close the camera rides (Alex 2026-12-18: the old ride zoomed in so far you lost track of where you were):
// Close = the old stop distances, Medium (default) about 2.5 times as far, Whole = the whole nephron stays in view and only the drop moves
const ZOOMS = ['close', 'mid', 'whole'], ZN = {close:'Close', mid:'Medium', whole:'Whole nephron'};
T.zoom = (() => { try { return ZOOMS.includes(localStorage.getItem('nephZoom')) ? localStorage.getItem('nephZoom') : 'mid'; } catch (e) { return 'mid'; } })();
function zoomLabel() { const b = el?.querySelector('#tvZoom'); if (b) b.textContent = '🔍 ' + ZN[T.zoom]; }
function setZoom(z) { T.zoom = z; try { localStorage.setItem('nephZoom', z); } catch (e) {} zoomLabel(); if (T.on) T.scrub = true; else begin(), T.scrub = true; }
const WHOLE_C = V(0.5, 0, 0);
function distAt(u) { // camera distance blended between the stops either side
  if (T.zoom === 'whole') return 56 * (C.get().camera.aspect < 0.8 ? 1.12 : 1);
  let i = 0; while (i < STOPS.length - 1 && STOPS[i + 1].u < u) i++;
  const a = STOPS[i], b = STOPS[Math.min(STOPS.length - 1, i + 1)]; const f = b.u > a.u ? Math.max(0, Math.min(1, (u - a.u) / (b.u - a.u))) : 0;
  return (a.d + (b.d - a.d) * f) * 1.3 * (C.get().camera.aspect < 0.8 ? 1.45 : 1) * (T.zoom === 'mid' ? 2.5 : 1);
}
function frame(dt) {
  if (!T.on || S.level !== 'nephron' || !T.journey) return;
  if (T.ride) { T.u = Math.min(1, T.u + dt * 0.012); if (T.u >= 1) stopRide(); const i = nearest(T.u); if (i !== T.idx) { T.idx = i; el.querySelector('#tvSel').value = i; guide(i); } }
  else if (T.goal != null) { const d = T.goal - T.u; const sp = Math.max(0.05, Math.min(0.5, Math.abs(d) * 2.4)); T.u += Math.sign(d) * Math.min(Math.abs(d), dt * sp); if (Math.abs(T.goal - T.u) < 1e-4) { T.u = T.goal; T.goal = null; } }
  const {camera, controls} = C.get();
  const p = T.journey.getPointAt(Math.max(0, Math.min(1, T.u)));
  T.tracer.position.copy(p); T.halo.scale.setScalar(1 + 0.25 * Math.sin(S.t * 6));
  miniMap(p);
  const r0 = el.querySelector('#tvU'); if (document.activeElement !== r0) r0.value = Math.round(T.u * 1000);
  if (!T.ride && T.goal == null && !T.scrub) return;   // parked: leave the camera to the user
  // move the camera with the drop, keeping whatever angle the user has orbited to; ease the distance toward the stop's
  const off = camera.position.clone().sub(controls.target); const cd = off.length();
  const want = distAt(T.u); const nd = cd + (want - cd) * Math.min(1, dt * 2.5);
  if (off.lengthSq() < 1e-6) off.set(0, 0, 1);
  off.normalize();
  // gently swing toward a front view while moving so long vertical runs stay readable
  if (T.ride || T.goal != null) off.lerp(new THREE.Vector3(0.12, 0.08, 1).normalize(), Math.min(1, dt * 0.8)).normalize();
  const aim = T.zoom === 'whole' ? WHOLE_C.clone().lerp(p, 0.15) : p;
  const tgt = controls.target.clone().lerp(aim, Math.min(1, dt * 6));
  C.flyTo(tgt, tgt.clone().add(off.multiplyScalar(nd)), true);
  if (T.scrub && tgt.distanceTo(aim) < 0.02 && Math.abs(nd - want) < 0.05) T.scrub = false;
}
// "You are here" map: a small flat outline of the whole nephron in the corner of the 3D view with the drop on it,
// so a close-up never loses its place. Tap it to switch to the whole-nephron view and back.
let mm = null;
function miniMap(p) {
  if (!mm) {
    const st = document.getElementById('stage'); if (!st || !T.journey) return;
    mm = {c:document.createElement('canvas'), pts:T.journey.getSpacedPoints(400)};
    mm.c.id = 'nmini'; mm.c.title = 'Where you are on the nephron (tap for the whole nephron)'; mm.c.setAttribute('role', 'img'); mm.c.setAttribute('aria-label', 'Map of the whole nephron showing where the drop is');
    mm.c.style.cssText = 'position:absolute;top:auto;right:auto;left:10px;bottom:12px;width:76px;height:112px;z-index:4;background:rgba(8,12,16,.82);border:1px solid #2a4a58;border-radius:10px;cursor:pointer;touch-action:manipulation';
    mm.c.onclick = () => setZoom(T.zoom === 'whole' ? (T.prevZoom || 'mid') : (T.prevZoom = T.zoom, 'whole'));
    st.appendChild(mm.c);
    const b = new THREE.Box3().setFromPoints(mm.pts); mm.b = b;
  }
  const show = T.on && S.level === 'nephron' && T.zoom !== 'whole';
  mm.c.style.display = show ? '' : 'none'; if (!show) return;
  const dpr = Math.min(2, devicePixelRatio || 1), W = 76, H = 112;
  if (mm.c.width !== W * dpr) { mm.c.width = W * dpr; mm.c.height = H * dpr; }
  const g = mm.c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const b = mm.b, sx = (W - 14) / (b.max.x - b.min.x), sy = (H - 14) / (b.max.y - b.min.y), k = Math.min(sx, sy);
  const X = v => 7 + (v.x - b.min.x) * k + ((W - 14) - (b.max.x - b.min.x) * k) / 2, Y = v => H - 7 - (v.y - b.min.y) * k;
  g.lineWidth = 2; g.strokeStyle = '#5d7686'; g.beginPath(); mm.pts.forEach((v, i) => i ? g.lineTo(X(v), Y(v)) : g.moveTo(X(v), Y(v))); g.stroke();
  // the part already travelled in aqua
  const n = Math.round(Math.max(0, Math.min(1, T.u)) * (mm.pts.length - 1));
  g.strokeStyle = '#7fffd4'; g.beginPath(); for (let i = 0; i <= n; i++) { const v = mm.pts[i]; i ? g.lineTo(X(v), Y(v)) : g.moveTo(X(v), Y(v)); } g.stroke();
  g.fillStyle = '#7fffd4'; g.beginPath(); g.arc(X(p), Y(p), 4.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
}
export function stopTravel() { stopRide(); T.goal = null; T.scrub = false; }
// ---------------- guide card ----------------
function bar(pct, col) { return `<div class="chbar" style="margin:2px 0 6px"><i style="width:${pct}%;background:${col}"></i></div>`; }
export function guide(i, open = false) {
  const s = STOPS[i]; if (!s) return;
  const pop = document.getElementById('popG');
  if (!open && !pop.classList.contains('on')) return;
  if (!open && lastGuide === i) return; lastGuide = i;
  const eb = popup('popG', `${i + 1}/${STOPS.length} · ${s.n}`);
  const meds = s.meds.map(id => DRUG[id]).filter(Boolean);
  eb.innerHTML = `<div class="small">📍 ${esc(s.zone)}</div>
    <p>${esc(s.t)}</p>
    <div class="tb"><b>Tubular fluid:</b> ${esc(s.osm)}</div>
    ${s.na != null ? `<div class="small">Filtered Na reclaimed so far: <b>${s.na}%</b></div>${bar(s.na, '#ffd166')}<div class="small">Filtered water reclaimed so far: <b>${s.h2o}%</b></div>${bar(s.h2o, '#4aa8ff')}` : ''}
    ${meds.length ? `<h3 style="margin:10px 0 4px;font-size:14px">💊 Drugs acting here</h3><div class="chips">${meds.map(d => `<button class="btn sm" data-drug="${d.id}">${esc(d.n.split(' (')[0])}</button>`).join('')}</div>` : ''}
    ${s.horm.length ? `<h3 style="margin:10px 0 4px;font-size:14px">🧪 Hormones and signals</h3><ul style="margin:0;padding-left:18px">${s.horm.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${s.dz.length ? `<h3 style="margin:10px 0 4px;font-size:14px">🩺 Disease here</h3><ul style="margin:0;padding-left:18px">${s.dz.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <div class="bar" style="margin-top:10px">${s.cell ? `<button class="btn sm go" data-cell="${s.cell}">🔎 Go deeper: ${esc(CELLS[s.cell].n)}</button>` : ''}<button class="btn sm" data-info>ℹ️ Full card</button>
    ${i > 0 ? '<button class="btn sm" data-prev>◀ Back</button>' : ''}${i < STOPS.length - 1 ? '<button class="btn sm" data-next>Next ▶</button>' : '<button class="btn sm" data-out>Out into the calyx (kidney view)</button>'}</div>`;
  eb.querySelectorAll('[data-drug]').forEach(b => b.onclick = () => drugCard(b.dataset.drug));
  eb.querySelector('[data-cell]')?.addEventListener('click', () => openCell(s.cell, popup));
  eb.querySelector('[data-info]').onclick = () => showInfo(s.info, null, null, false);
  eb.querySelector('[data-prev]')?.addEventListener('click', () => { stopRide(); goStop(i - 1); });
  eb.querySelector('[data-next]')?.addEventListener('click', () => { stopRide(); goStop(i + 1); });
  eb.querySelector('[data-out]')?.addEventListener('click', () => { C.setLevel('kidney'); setTimeout(() => C.view(C.VIEWS.kidney.find(v => /Papilla/.test(v[0])) || C.VIEWS.kidney[0]), 60); });
}
// ---------------- drugs ----------------
export function drugCard(id) {
  const d = DRUG[id]; if (!d) return;
  const eb = popup('popD', '💊 ' + d.n.split(' (')[0]);
  const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
  const st = STOP[d.stop];
  eb.innerHTML = `<div id="dfx"></div><p class="small">${esc(d.cls)}</p><p><b>${esc(d.n)}</b></p><p>${esc(d.m)}</p>
    <h3 style="margin:8px 0 4px;font-size:14px">What happens</h3><ul style="margin:0;padding-left:18px">${li(d.fx)}</ul>
    <h3 style="margin:8px 0 4px;font-size:14px">Used for</h3><ul style="margin:0;padding-left:18px">${li(d.use)}</ul>
    ${d.ae.length ? `<h3 style="margin:8px 0 4px;font-size:14px">Watch for</h3><ul style="margin:0;padding-left:18px">${li(d.ae)}</ul>` : ''}
    <div class="bar" style="margin-top:10px"><button class="btn sm go" data-watch>▶ Watch it work in the nephron</button>${st ? `<button class="btn sm" data-go>📍 Travel to ${esc(st.n.split(' (')[0])}</button>` : ''}<button class="btn sm go" data-cell>🔎 See it in the cell</button></div>`;
  eb.querySelector('[data-go]')?.addEventListener('click', () => { stopRide(); goStop(STOPS.indexOf(st), {open:false}); glow(st); });
  eb.querySelector('[data-cell]').onclick = () => openCell(d.cell, popup, {drugs:[d.id]});
  eb.querySelector('[data-watch]').onclick = () => watch(d.id, eb);
}
// step through the drug acting on the 3D nephron: how it gets there, what it blocks, what follows, what you see
function watch(id, eb) {
  const steps = FXSTEPS(id), st = STOP[DRUG[id].stop]; let i = 0;
  stopRide(); if (S.level !== 'nephron') C.setLevel('nephron', true);
  startDrugFx(id);
  const box = eb.querySelector('#dfx'); eb.scrollTop = 0;
  // park the card at the side of the 3D view so the nephron stays visible
  const pop = eb.closest('.pop'), sr = document.getElementById('stage')?.getBoundingClientRect();
  if (pop && sr && innerWidth > 640) { const w = Math.min(340, sr.width * 0.4); pop.dataset.moved = 1; pop.style.width = w + 'px'; pop.style.left = (sr.right - w - 8) + 'px'; pop.style.top = (sr.top + 8) + 'px'; pop.style.maxHeight = (sr.height - 16) + 'px'; }
  document.getElementById('popG')?.classList.remove('on');
  const show = () => {
    const s = steps[i]; setPhase(i);
    box.innerHTML = `<div class="tlcause" style="border-color:#c070ff;background:rgba(192,112,255,.1)"><div class="tlat" style="color:#d9a8ff">Step ${i + 1} of ${steps.length}</div><h3 style="margin:2px 0 4px;font-size:15px">${esc(s.t)}</h3><p style="margin:2px 0">${esc(s.x)}</p>
      <div class="bar" style="margin-top:6px"><button class="btn sm" data-fx="prev" ${i ? '' : 'disabled'}>◀ Back</button><button class="btn sm go" data-fx="next">${i < steps.length - 1 ? 'Next ▶' : '✓ Done'}</button><button class="btn sm" data-fx="stop">✕ Stop</button></div></div>`;
    box.querySelector('[data-fx=prev]').onclick = () => { i = Math.max(0, i - 1); show(); };
    box.querySelector('[data-fx=next]').onclick = () => { if (i < steps.length - 1) { i++; show(); } else { box.innerHTML = ''; } };
    box.querySelector('[data-fx=stop]').onclick = () => { stopDrugFx(); box.innerHTML = ''; };
    if (s.view === 'whole') { T.on = false; T.goal = null; C.view(C.VIEWS.nephron[0]); }
    else if (s.view === 'site' && st) { goStop(STOPS.indexOf(st), {open:false}); glow(st); }
    else if (s.view === 'down') { const k = STOPS.findIndex(x => x.id === 'imcd'); goStop(st && STOPS.indexOf(st) > k ? STOPS.indexOf(st) : k, {open:false}); }
  };
  show();
}
function glow(st) { const seg = {pct:'pct', pst:'pst', tal_m:'tal', tal_c:'tal', dct:'dct', ccd:'cd', omcd:'cd', imcd:'cd', md:'md', glom:null, aff:'aff', cnt:'cnt', tdl_o:'tdl', tdl_i:'tdl'}[st.id]; const ms = seg ? [...(N.segs[seg] || [])] : []; if (st.id === 'glom' && N.tuft) ms.push(N.tuft); C.outline(ms); }
export function drugList() {
  const eb = popup('popD', '💊 Where drugs act');
  const groups = {};
  for (const d of DRUGS) { const st = STOP[d.stop]; const g = st ? st.n.split(' (')[0] : 'Other'; (groups[g] ||= []).push(d); }
  const order = STOPS.map(s => s.n.split(' (')[0]);
  eb.innerHTML = `<input type="search" id="dgq" placeholder="Search a drug (e.g. furosemide, lithium, NSAID)" style="width:100%;min-height:40px;margin:2px 0 8px;background:#18212b;border:1px solid #24303c;border-radius:9px;padding:6px 10px">
    <div id="dgl">${Object.keys(groups).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(g => `<h3 style="margin:8px 0 4px;font-size:13.5px;color:#9fe6f4">${esc(g)}</h3><div class="list">${groups[g].map(d => `<button class="btn" data-drug="${d.id}" data-q="${esc((d.n + ' ' + d.cls).toLowerCase())}">${esc(d.n)}<small>${esc(d.cls)}</small></button>`).join('')}</div>`).join('')}</div>`;
  eb.querySelector('#dgq').oninput = e => { const q = e.target.value.toLowerCase().trim(); eb.querySelectorAll('[data-drug]').forEach(b => b.style.display = !q || SMARTFIND.test(q, b.dataset.q) ? '' : 'none'); };
  eb.querySelectorAll('[data-drug]').forEach(b => b.onclick = () => { const d = DRUG[b.dataset.drug]; drugCard(d.id); const st = STOP[d.stop]; if (st) { stopRide(); goStop(STOPS.indexOf(st), {open:false}); glow(st); } });
}
// a tap on a tubule: travel to the nearest point on the path rather than the middle of the segment
export function travelToPoint(pt) {
  if (!T.journey || !pt) return false;
  const local = C.G.nephron.worldToLocal(pt.clone());
  let best = 1e9, bu = 0; for (let i = 0; i <= 800; i++) { const u = i / 800, d = T.journey.getPointAt(u).distanceToSquared(local); if (d < best) { best = d; bu = u; } }
  if (best > 2.5) return false;
  const wasOn = T.on; begin(); stopRide(); if (!wasOn) T.u = bu;
  T.goal = bu; T.idx = nearest(bu); el.querySelector('#tvSel').value = T.idx; guide(T.idx);
  return true;
}
