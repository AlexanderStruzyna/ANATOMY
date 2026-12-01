// 12-lead ECG shown on the 3D heart. Each lead is drawn as the direction it "looks" from, coloured by the wall it faces.
// A live arrow shows the heart's electrical vector (the same vector the ECG is calculated from), with a trail
// that draws the P, QRS and T loops. Leads that face injury light red (ST elevation) or blue (ST depression).
import {THREE, get, project} from './core.js';
import {LEADDIR, LEADS, leadOf} from './rhythm.js';

export const WALL = {
  inferior:{col:0xffb347, css:'#ffb347', leads:['II', 'III', 'aVF'], art:'RCA in about 80% of people (circumflex in the rest)'},
  septal:{col:0x58a6ff, css:'#58a6ff', leads:['V1', 'V2'], art:'LAD septal branches'},
  anterior:{col:0xc792ea, css:'#c792ea', leads:['V3', 'V4'], art:'LAD'},
  lateral:{col:0x5cff9d, css:'#5cff9d', leads:['I', 'aVL', 'V5', 'V6'], art:'circumflex and LAD diagonal branches'},
  avr:{col:0xb0b8c4, css:'#b0b8c4', leads:['aVR'], art:'looks into the cavity from the right shoulder: ST elevation here with diffuse depression suggests left main or three-vessel ischaemia'},
};
export const WALLOF = {}; for (const [w, o] of Object.entries(WALL)) for (const l of o.leads) WALLOF[l] = w;
// what each lead sees, in plain words
export const LEADINFO = {
  I:'Lead I: right arm (−) to left arm (+), pointing at 0°. Looks at the high lateral wall.',
  II:'Lead II: right arm (−) to left leg (+), +60°. Parallel to normal atrial and ventricular activation, so P waves and QRS are tallest here: the best rhythm lead.',
  III:'Lead III: left arm (−) to left leg (+), +120°. Inferior wall. In an inferior STEMI, more elevation in III than II points to the RCA.',
  aVR:'aVR: from the right shoulder, −150°. Everything normally moves away from it, so P, QRS and T are all negative. A positive QRS here suggests lead reversal or VT.',
  aVL:'aVL: from the left shoulder, −30°. High lateral wall. ST depression in aVL can be the earliest reciprocal sign of an inferior MI.',
  aVF:'aVF: from the feet, +90°. Inferior wall. With lead I it gives the quick axis check: both positive is a normal axis.',
  V1:'V1: 4th intercostal space, right of the sternum. Looks at the septum and right ventricle. Small r, deep S normally; tall R in RBBB, posterior MI, RVH.',
  V2:'V2: 4th intercostal space, left of the sternum. Septum. Deepest S wave normally. ST depression in V1 to V3 can be a posterior STEMI: get V7 to V9.',
  V3:'V3: halfway between V2 and V4. Anterior wall. R and S are about equal here or in V4 (the transition zone).',
  V4:'V4: 5th intercostal space, mid-clavicular line. Anterior wall and apex. Place V4R in the same spot on the right chest to look for RV infarction.',
  V5:'V5: anterior axillary line at the level of V4. Low lateral wall.',
  V6:'V6: mid-axillary line at the level of V4. Low lateral wall. Tall R, small septal q normally.',
};

let G = null, on = false, centre = new THREE.Vector3(), R = 9, sel = null;
const arrows = {}, labels = {}, trail = [], TRAIL_N = 140;
let vecLine, vecHead, trailLine, box;

export function build(heartCentre, radius) {
  const {root} = get(); centre.copy(heartCentre); R = radius || R;
  G = new THREE.Group(); G.visible = false; G.renderOrder = 40; root.add(G);
  const mat = c => new THREE.LineBasicMaterial({color:c, transparent:true, opacity:0.9, depthTest:false, toneMapped:false});
  for (const L of LEADS) {
    const d = new THREE.Vector3(...LEADDIR[L]).normalize(), col = WALL[WALLOF[L]].col, len = L[0] === 'V' ? R * 1.0 : R * 0.95;
    const g = new THREE.Group();
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([centre.clone().addScaledVector(d, R * 0.25), centre.clone().addScaledVector(d, len)]), mat(col)); line.renderOrder = 41;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 12), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false, toneMapped:false}));
    cone.position.copy(centre).addScaledVector(d, len); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); cone.renderOrder = 41;
    // electrode disc for the chest leads, a plain tip for the limb leads
    const disc = new THREE.Mesh(new THREE.SphereGeometry(L[0] === 'V' ? 0.3 : 0.22, 16, 12), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false, toneMapped:false}));
    disc.position.copy(centre).addScaledVector(d, len + 0.45); disc.renderOrder = 42;
    g.add(line, cone, disc); G.add(g);
    arrows[L] = {g, line, cone, disc, tip:disc.position.clone(), col};
  }
  // the live heart vector and its loop
  vecLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([centre, centre]), new THREE.LineBasicMaterial({color:0xffffff, depthTest:false, toneMapped:false}));
  vecHead = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 14), new THREE.MeshBasicMaterial({color:0xffffff, depthTest:false, toneMapped:false}));
  vecLine.renderOrder = vecHead.renderOrder = 45;
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3)); tg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
  trailLine = new THREE.Line(tg, new THREE.LineBasicMaterial({vertexColors:true, transparent:true, opacity:0.95, depthTest:false, toneMapped:false})); trailLine.renderOrder = 44; trailLine.frustumCulled = false;
  G.add(vecLine, vecHead, trailLine);
  box = document.getElementById('labels');
  for (const L of LEADS) { const e = document.createElement('div'); e.className = 'lbl lead12'; e.textContent = L; e.style.display = 'none'; e.style.borderColor = WALL[WALLOF[L]].css; e.style.color = WALL[WALLOF[L]].css; box.appendChild(e); labels[L] = e; }
  const v = document.createElement('div'); v.className = 'lbl lead12 vlab'; v.textContent = 'Heart vector'; v.style.display = 'none'; box.appendChild(v); labels._v = v;
}
export function setOn(v) { on = v; if (G) G.visible = v; if (!v) for (const e of Object.values(labels)) e.style.display = 'none'; trail.length = 0; }
export const isOn = () => on;
export function select(L) { sel = L; }

const tmp = new THREE.Vector3();
export function update(eng, stVec) {
  if (!on || !G) return;
  // live vector: scale mV to scene units
  const D = eng.dip(eng.t), k = R * 0.42;
  const tip = tmp.set(D[0], D[1], D[2]).multiplyScalar(k).add(centre);
  vecLine.geometry.setFromPoints([centre, tip]);
  const len = tip.distanceTo(centre);
  vecHead.visible = len > 0.5; vecHead.position.copy(tip); if (len > 1e-3) vecHead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(centre).normalize());
  trail.push(tip.clone()); if (trail.length > TRAIL_N) trail.shift();
  const pos = trailLine.geometry.attributes.position, col = trailLine.geometry.attributes.color;
  for (let i = 0; i < TRAIL_N; i++) { const p = trail[Math.max(0, trail.length - TRAIL_N + i)] || centre, f = trail.length ? Math.max(0, (i - (TRAIL_N - trail.length)) / TRAIL_N) : 0;
    pos.setXYZ(i, p.x, p.y, p.z); col.setXYZ(i, 1 * f, 0.85 * f, 0.4 * f); }
  pos.needsUpdate = col.needsUpdate = true;
  // leads: brightness follows what the lead currently records; ST shift colours the label
  for (const L of LEADS) {
    const a = arrows[L], val = leadOf(D, L), st = stVec ? leadOf(stVec, L) : 0;
    const dim = sel && sel !== L ? 0.25 : 1, glow = Math.min(1, 0.45 + Math.max(0, val) * 0.7);
    a.line.material.opacity = 0.85 * dim; a.cone.material.opacity = 0.95 * dim;
    a.disc.material.opacity = dim; a.disc.scale.setScalar(sel === L ? 1.8 : 0.8 + 0.6 * glow);
    const e = labels[L], p = project(a.tip.clone().addScaledVector(a.tip.clone().sub(centre).normalize(), 0.9));
    if (p.behind) { e.style.display = 'none'; continue; }
    e.style.display = ''; e.style.transform = `translate(${p.x}px,${p.y}px)`; e.style.opacity = dim;
    e.classList.toggle('ste', st > 0.07); e.classList.toggle('std', st < -0.07);
  }
  const pv = project(tip); labels._v.style.display = len > 2 ? '' : 'none'; labels._v.style.transform = `translate(${pv.x}px,${pv.y}px)`;
}
