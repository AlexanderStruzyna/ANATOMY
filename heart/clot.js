// How a clot builds up in the heart over time, then breaks off (embolises).
// Two sites: the left atrial appendage in atrial fibrillation, and the LV apex after an anterior MI.
// Drawn shapes on top of the real heart; the timings are typical, not exact.
import {smooth} from '../lump.js?v=1';
import {THREE, S, get} from './core.js?v=1037';
import {findLAA} from './extras.js?v=1037';

const V = (x, y, z) => new THREE.Vector3(x, y, z), L = k => V(...S.lmk[k]);
let G = null, site = 'laa', f = 0, clot, ghost, smoke, emb, embGlow, path = null, embT = -1, built = false;
export const SITES = {
  laa:{name:'Left atrial appendage (atrial fibrillation)', stages:[
    [0, 'Hour 0: AF starts. The atria quiver instead of squeezing, so blood in the appendage pools and swirls slowly (stasis). On echo this looks like "smoke" (spontaneous echo contrast). Virchow\'s triad: stasis, a damaged lining, and blood that clots easily.'],
    [0.25, '48 hours: platelets and fibrin start to stick to the ridged appendage wall. This is why AF lasting more than 48 hours needs 3 weeks of anticoagulation, or a TEE to rule out clot, before cardioversion.'],
    [0.5, 'Days: the thrombus grows in layers. Pale bands of platelets and fibrin alternate with dark bands of trapped red cells (lines of Zahn).'],
    [0.75, 'The thrombus fills the appendage and its tip moves with each beat. A mobile thrombus carries the highest risk of breaking off.'],
    [1, 'A piece breaks off, passes through the mitral valve, the LV and the aortic valve, and travels up the carotid to the brain: a cardioembolic stroke. Prevent it with anticoagulation (a DOAC or warfarin) guided by the CHA₂DS₂-VASc score; appendage occlusion if anticoagulation is not possible.']]},
  lv:{name:'LV apex after an anterior MI', stages:[
    [0, 'Day 0: the anterior MI leaves the apex akinetic (not moving). Blood there barely moves, and the inflamed lining is sticky.'],
    [0.25, 'Days 1 to 3: fibrin and platelets coat the damaged endocardium at the apex.'],
    [0.5, 'Week 1: a layered mural thrombus forms, stuck to the dead wall. Contrast echo or cardiac MRI shows it best.'],
    [0.75, 'Weeks 1 to 2: it can bulge into the cavity and become mobile. Embolic risk is highest in the first 3 months.'],
    [1, 'A fragment breaks off and is carried out through the aortic valve to the brain, kidneys, spleen or legs. LV thrombus is treated with anticoagulation for about 3 months, then re-imaged.']]},
};
function blob(r, seed) {
  const g = new THREE.IcosahedronGeometry(r, 14), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.16 * Math.sin(x * 7 + seed) * Math.cos(y * 6 - seed) + 0.08 * Math.sin(z * 13 + seed * 2);
    p.setXYZ(i, x * n, y * n * 1.25, z * n);
    const band = 0.5 + 0.5 * Math.sin(y * 9 + Math.sin(x * 4) * 1.2);                     // lines of Zahn
    const c = new THREE.Color().setRGB(0.32 + 0.28 * band, 0.05 + 0.13 * band, 0.06 + 0.1 * band); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); smooth(g); return g;
}
export function build() {
  if (built) return; built = true;
  G = new THREE.Group(); G.visible = false; get().root.add(G);
  const m = new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.55, metalness:0, emissive:0x200404});
  clot = new THREE.Mesh(blob(1, 1.3), m); G.add(clot);
  // x-ray rim glow: bright at the edges, clear in the middle so the layered clot still shows
  ghost = new THREE.Mesh(clot.geometry, new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(0xff4a3d)}, op:{value:0.35}}, transparent:true, depthTest:false, depthWrite:false,
    vertexShader:'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader:'uniform vec3 col; uniform float op; varying vec3 vN; varying vec3 vV; void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); gl_FragColor = vec4(col, clamp(0.07 + r * 1.4 * op / 0.35, 0.0, 0.9)); }'}));
  ghost.renderOrder = 24; clot.add(ghost);
  // stasis "smoke": slow swirling specks
  const n = 140, sp = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) sp[i] = Math.random();
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); sg.userData.seed = sp;
  smoke = new THREE.Points(sg, new THREE.PointsMaterial({color:0xd08a8a, size:0.16, transparent:true, opacity:0.75, depthTest:false, depthWrite:false, toneMapped:false}));
  smoke.renderOrder = 23; smoke.frustumCulled = false; G.add(smoke);
  emb = new THREE.Mesh(blob(0.32, 4.1), m); G.add(emb); emb.visible = false;
  embGlow = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshBasicMaterial({color:0xff5a4a, transparent:true, opacity:0.45, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false}));
  embGlow.renderOrder = 25; emb.add(embGlow);
  setSite('laa');
}
let base = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0);
export function setSite(k) {
  site = k; embT = -1; emb.visible = false;
  if (k === 'laa') { base = findLAA().clone(); axis = base.clone().sub(L('cLA')).normalize();
    path = new THREE.CatmullRomCurve3([base, L('cLA'), L('MV').lerp(L('cLA'), 0.2), L('cLV').lerp(L('MV'), 0.4), L('cLV'), L('AV').lerp(L('cLV'), 0.3), L('AV'), V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-1.0, 7.5, -1.4), V(-0.6, 9.5, -2.0), V(-0.4, 13, -2.2)]); }
  else { const ap = L('apex'); base = ap.clone().lerp(L('cLV'), 0.42); axis = L('cLV').sub(ap).normalize();
    path = new THREE.CatmullRomCurve3([base, L('cLV'), L('AV').lerp(L('cLV'), 0.3), L('AV'), V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-1.0, 7.5, -1.4), V(-0.6, 9.5, -2.0), V(-0.4, 13, -2.2)]); }
  clot.position.copy(base); clot.quaternion.setFromUnitVectors(V(0, 1, 0), axis); setF(f);
}
export function setF(v) { f = v;
  const g = Math.max(0, (f - 0.18) / 0.62), s = 0.08 + 0.9 * Math.min(1, g);
  clot.visible = f > 0.18; clot.scale.set(s * (site === 'lv' ? 1.25 : 1.0), s * (site === 'lv' ? 0.6 : 1.15), s * (site === 'lv' ? 1.25 : 1.0));
  clot.position.copy(base).addScaledVector(axis, site === 'lv' ? 0.1 : -0.25 * s);
  if (f >= 0.97 && embT < 0) embT = 0; if (f < 0.97) { embT = -1; emb.visible = false; }
}
export function setOn(on) { if (!G) build(); G.visible = on; }
export const isOn = () => !!G?.visible;
export const getF = () => f, getSite = () => site;
export function update(dt, t) {
  if (!G?.visible) return;
  // smoke swirls while there is stasis, and fades as the clot takes the space
  const pos = smoke.geometry.attributes.position, sd = smoke.geometry.userData.seed, amt = Math.max(0, 1 - f * 1.1), rad = site === 'laa' ? 1.1 : 1.4;
  smoke.material.opacity = 0.75 * amt; smoke.visible = amt > 0.02;
  const b1 = new THREE.Vector3(1, 0, 0).cross(axis).normalize(), b2 = axis.clone().cross(b1);
  for (let i = 0; i < pos.count; i++) { const a = sd[3 * i] * 6.28 + t * (0.25 + 0.3 * sd[3 * i + 1]), r = rad * Math.sqrt(sd[3 * i + 2]), h = (sd[3 * i + 1] - 0.5) * rad * 1.4;
    const p = base.clone().addScaledVector(axis, -h - (site === 'laa' ? 0.4 : -0.2)).addScaledVector(b1, Math.cos(a) * r).addScaledVector(b2, Math.sin(a) * r); pos.setXYZ(i, p.x, p.y, p.z); }
  pos.needsUpdate = true;
  // a mobile thrombus wobbles with each beat
  if (f > 0.7) clot.rotation.z = Math.sin(t * 6) * 0.06 * (f - 0.7) * 3;
  ghost.material.uniforms.op.value = 0.22 + 0.18 * (0.5 + 0.5 * Math.sin(t * 4));
  if (embT >= 0) { embT += dt / 5.5; if (embT > 1.25) embT = 0; const u = Math.min(1, embT); emb.visible = embT <= 1; emb.position.copy(path.getPoint(u)); emb.rotation.x += dt * 3; embGlow.material.opacity = 0.35 + 0.25 * Math.sin(t * 8); }
}
export const embolusAt = () => (emb?.visible ? emb.position : null);
// where to put the camera: close on the clot, or wide enough to follow the embolus up to the carotid
export function view(wide) {
  if (wide) return {target:V(-0.8, 5.2, 0), dir:V(0.35, 0.12, 1).normalize(), k:1.12};
  if (site === 'laa') return {target:base.clone().lerp(L('cLA'), 0.25), dir:axis.clone().add(V(0, 0.35, 0.75)).normalize(), k:0.62};
  return {target:base.clone().lerp(L('cLV'), 0.2), dir:V(0.65, 0.2, 1).normalize(), k:0.62};
}
