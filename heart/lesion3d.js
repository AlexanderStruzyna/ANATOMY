// Real holes in the septa, shown on the model itself: the wall is opened (core.js discards it inside uHoleA / uHoleN), the
// cut rim is lined with tissue, blood streams through, a leg-vein clot takes the short cut to the brain, and the closure
// device is delivered up a catheter and clamps the septum. The septum is measured on the mesh, on the four-chamber plane, so
// that view slices straight through the middle of the hole.
import {THREE, S, U, get} from './core.js?v=1031';
import {OV as X} from './extras.js?v=1031';

const V = (x, y, z) => new THREE.Vector3(x, y, z), L = k => V(...S.lmk[k]);
const PLANES = () => window.__X3D.clip;
const ease = u => (u = Math.max(0, Math.min(1, u)), u * u * (3 - 2 * u));
let G = null; const D = {};   // D.asd, D.vsd = {p, n, r, half, rim, cells, curve, ...}

// tissue that moves with the beating heart (same deformation as the walls)
function live(m) { const {glsl, U: uu} = window.__X3D.deform;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, uu); sh.vertexShader = glsl + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position);'); };
  m.customProgramCacheKey = () => 'live-' + m.type; return m; }

// where the septum really is: shoot from one chamber to the other and take the wall that lies between them
function measure(from, to, fallback) {
  const wall = S.meshes.find(m => m.userData.cat === 'wall'), dir = to.clone().sub(from), len = dir.length(); dir.normalize();
  const hits = new THREE.Raycaster(from, dir, 0, len).intersectObject(wall, false).map(h => h.distance).filter((d, i, a) => !i || d - a[i - 1] > 0.02);
  let best = null; for (let i = 0; i + 1 < hits.length; i++) { const t = hits[i + 1] - hits[i], mid = (hits[i] + hits[i + 1]) / 2; if (t > 0.05 && t < 2.6) { const sc = Math.abs(mid - len / 2) + t * 0.2; if (!best || sc < best.sc) best = {sc, mid, t}; } }
  return best ? {p:from.clone().addScaledVector(dir, best.mid), n:dir, t:best.t} : {p:fallback, n:dir, t:0.5};
}
function rimGeo(p, n, r, half) {   // the raw edge of the hole: a short tube through the septum
  const u = V(0, 0, 1).cross(n).normalize(), w = n.clone().cross(u), pos = [], idx = [], N = 48, M = 6;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = i / N * 2 * Math.PI, h = (j / M * 2 - 1) * half, q = p.clone().addScaledVector(n, h).addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r); pos.push(q.x, q.y, q.z); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function cellGeo(s) { const g = new THREE.SphereGeometry(1, 12, 8), q = g.attributes.position;   // biconcave red cell
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), r2 = Math.min(1, x * x + z * z); q.setXYZ(i, x * s, Math.sign(y) * Math.sqrt(1 - r2) * (0.28 + 0.75 * r2) * s * 0.62, z * s); } g.computeVertexNormals(); return g; }
function stream(col, n) { const m = new THREE.InstancedMesh(cellGeo(0.13), new THREE.MeshPhysicalMaterial({color:col, roughness:0.35, clearcoat:0.5, emissive:col, emissiveIntensity:0.28}), n);
  m.frustumCulled = false; m.renderOrder = 27; m.raycast = () => {}; m.userData.seed = Array.from({length:n}, () => ({u:Math.random(), a:Math.random() * 6.28, r:Math.sqrt(Math.random()), s:0.85 + 0.3 * Math.random()})); G.add(m); return m; }
function clotGeo() { const g = new THREE.CapsuleGeometry(0.2, 0.75, 8, 18), q = g.attributes.position, col = [];
  for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), k = 1 + 0.2 * Math.sin(y * 9 + x * 11) * Math.cos(z * 12 + y * 4); q.setXYZ(i, x * k + 0.07 * Math.sin(y * 5), y, z * k); const b = 0.5 + 0.5 * Math.sin(y * 16 + x * 6); col.push(0.3 + 0.22 * b, 0.03 + 0.08 * b, 0.05 + 0.07 * b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; }

// woven nitinol disc: a shallow dome with the wire braid drawn on it, see-through between the wires
function braidTex() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = 'rgba(214,220,226,.55)'; x.beginPath(); x.arc(256, 256, 252, 0, 7); x.fill();
  for (const dir of [1, -1]) for (let i = 0; i < 44; i++) { x.beginPath(); for (let k = 0; k <= 30; k++) { const r = 14 + 238 * k / 30, a = i / 44 * 6.283 + dir * k / 30 * 1.5; x[k ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * r, 256 + Math.sin(a) * r); } x.strokeStyle = 'rgba(40,46,54,.75)'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#eef2f6'; x.lineWidth = 2.6; x.stroke(); }
  x.lineWidth = 7; x.strokeStyle = '#f4f7fa'; x.beginPath(); x.arc(256, 256, 248, 0, 7); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function discGeo(r, dome) { const pos = [], uv = [], idx = [], N = 48, M = 10; for (const side of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = i / N * 6.2832, q = j / M, h = side * 0.07 * Math.sqrt(1 - q * q * 0.98) + dome * (1 - q * q); pos.push(Math.cos(a) * r * q, h, Math.sin(a) * r * q); uv.push(0.5 + Math.cos(a) * q * 0.5, 0.5 + Math.sin(a) * q * 0.5); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = o + i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }

export function build(plane4) {
  if (G) return; G = new THREE.Group(); G.name = 'septal'; get().root.add(G);
  const onPlane = q => q.clone().addScaledVector(plane4.n, -plane4.n.dot(q.clone().sub(plane4.p)));
  const rimMat = () => live(new THREE.MeshPhysicalMaterial({color:0xb4564c, roughness:0.38, clearcoat:0.6, side:THREE.DoubleSide, clippingPlanes:PLANES()}));
  const mk = (k, a, b, r, off) => { const m = measure(onPlane(a).addScaledVector(plane4.n, off), onPlane(b).addScaledVector(plane4.n, off), a.clone().lerp(b, 0.5)), half = m.t / 2 + 0.04;
    const rim = new THREE.Mesh(rimGeo(m.p, m.n, r, half - 0.03), rimMat()); rim.userData = {id:'DV-' + k, name:k === 'asd' ? 'Secundum atrial septal defect (hole in the interatrial septum)' : 'Ventricular septal rupture after MI', cat:'dev'}; rim.visible = false; G.add(rim);
    return (D[k] = {p:m.p, n:m.n, t:m.t, r, half:half + 0.12, rim}); };
  // positions a little behind the cut plane, so the cut shows both stumps of the septum and the hole goes on behind them
  const A = mk('asd', L('cRA').add(V(0.4, 0.5, -0.3)), L('cLA').add(V(0.4, -0.2, 0.2)), 0.62, -0.12), B = mk('vsd', L('cRV').lerp(L('apex'), 0.42), L('cLV').lerp(L('apex'), 0.3), 0.55, -0.12);
  X.asdPos = A.p.clone(); X.vsdPos = B.p.clone();
  // the plain drawn rings and dark plugs are replaced by the real opening; keep one child so the label knows where to sit
  for (const [k, d] of [['asd', A], ['vsd', B]]) { const g = X[k]; if (!g) continue; for (const c of [...g.children]) if (!c.userData.dghost) c.visible = false; g.userData.at = d.p; }
  // every path runs just behind the four-chamber cut, inside the opened chambers
  const back = q => { const h = plane4.n.dot(q.clone().sub(plane4.p)); return h < 0.45 ? q.addScaledVector(plane4.n, 0.45 - h) : q; };
  const cs = (...q) => new THREE.CatmullRomCurve3(q.map((x, i) => back(x)), false, 'centripetal');
  A.curve = cs(L('cLA').lerp(A.p, 0.15), L('cLA').lerp(A.p, 0.6), A.p.clone(), A.p.clone().addScaledVector(A.n, -1.1), L('cRA').lerp(L('TV'), 0.45), L('TV').add(V(0.2, -0.5, 0.5)));
  B.curve = cs(L('cLV').add(V(0.6, 0.4, 0)), L('cLV').lerp(B.p, 0.6), B.p.clone(), B.p.clone().addScaledVector(B.n, -1.1), L('cRV').add(V(0.4, 0.6, 0.4)), L('PV').add(V(0, -0.8, 0)));
  A.cells = stream(0xe0302a, 110); B.cells = stream(0xe0302a, 110);
  // paradoxical embolus: leg vein, IVC, RA, through the hole, LA, mitral valve, LV, aorta, brain
  A.clot = new THREE.Mesh(clotGeo(), new THREE.MeshPhysicalMaterial({vertexColors:true, roughness:0.4, clearcoat:0.5, emissive:0x3a0508})); A.clot.renderOrder = 28; A.clot.raycast = () => {}; G.add(A.clot);
  A.clotGlow = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 12), new THREE.MeshBasicMaterial({color:0xffb040, transparent:true, opacity:0.2, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false})); A.clotGlow.renderOrder = 27; A.clotGlow.raycast = () => {}; A.clot.add(A.clotGlow);
  A.clotPath = cs(V(-3.3, -8, -0.4), V(-3.4, -3.6, -0.3), L('cRA').add(V(0, -0.6, -0.1)), A.p.clone().addScaledVector(A.n, -0.9), A.p.clone(), A.p.clone().addScaledVector(A.n, 0.9), L('aL').add(V(0, 0.2, -0.3)), L('cLV').lerp(L('aL'), 0.35), L('cLV'), L('AV').lerp(L('cLV'), 0.3), L('AV'), V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-1.0, 7.8, -1.2), V(-0.5, 11, -2));
  // the closure device: woven nitinol double disc with a thin waist, on its delivery cable
  const steel = o => new THREE.MeshPhysicalMaterial(Object.assign({metalness:0.75, roughness:0.32, color:0xdfe5ea}, o)), tex = braidTex();
  const dm = steel({map:tex, transparent:true, alphaTest:0.25, side:THREE.DoubleSide, metalness:0.55});
  const occ = new THREE.Group(); occ.position.copy(A.p); occ.quaternion.setFromUnitVectors(V(0, 1, 0), A.n); G.add(occ); const gap = A.t / 2 + 0.05;
  A.occ = occ; A.dL = new THREE.Mesh(discGeo(1.12, 0.1), dm); A.dR = new THREE.Mesh(discGeo(0.98, -0.1), dm); A.dL.position.y = gap; A.dR.position.y = -gap;
  A.waist = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, gap * 2, 36, 1, true), steel({map:tex, side:THREE.DoubleSide})); A.screw = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 14), steel({})); A.screw.position.y = -gap - 0.2; occ.add(A.dL, A.dR, A.waist, A.screw);
  occ.traverse(o => { if (o.isMesh) { o.userData = {id:'DV-occ', name:'ASD occluder: two nitinol mesh discs clamp the septum around the hole', cat:'dev'}; o.renderOrder = 26; } });
  A.cath = new THREE.Mesh(new THREE.TubeGeometry(cs(V(-3.3, -9, -0.4), V(-3.4, -4.5, -0.4), V(-3.3, -1.6, -0.3), L('cRA').lerp(A.p, 0.45).add(V(0, -0.35, 0)), A.p.clone().addScaledVector(A.n, -0.55), A.p.clone().addScaledVector(A.n, 0.55)), 120, 0.13, 14, false), new THREE.MeshPhysicalMaterial({color:0x4f8fd0, roughness:0.3, clearcoat:0.7})); A.cath.renderOrder = 26; A.cath.raycast = () => {}; G.add(A.cath);
  if (X.asdocc) for (const c of X.asdocc.children) c.visible = false;
}
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), one = V(1, 1, 1), up = V(0, 1, 0);
function run(d, dt, rate, puls, open) {
  const inst = d.cells, sd = inst.userData.seed; inst.visible = rate > 0.01; if (!inst.visible) return;
  sd.forEach((c, i) => { c.u += dt * rate * puls * c.s; if (c.u > 1) c.u -= 1;
    const p = d.curve.getPointAt(Math.min(0.999, c.u)), t = d.curve.getTangentAt(Math.min(0.999, c.u)), b = up.clone().cross(t).normalize(), w = t.clone().cross(b);
    const near = Math.min(1, p.distanceTo(d.p) / 1.5), rad = c.r * (d.r * 0.72 + (0.95 - d.r * 0.72) * near * near); p.addScaledVector(b, Math.cos(c.a) * rad).addScaledVector(w, Math.sin(c.a) * rad);
    e3.set(c.a + c.u * 9, c.u * 7 + i, 0); q4.setFromEuler(e3); const k = Math.min(1, c.u * 8, (1 - c.u) * 8); one.setScalar(Math.max(0.001, k)); inst.setMatrixAt(i, m4.compose(p, q4, one)); });
  inst.instanceMatrix.needsUpdate = true;
}
let on = '', deploy = 0, clotU = 0, closed = false;
export const state = () => ({on, deploy, closed, asd:D.asd, vsd:D.vsd, clot:D.asd?.clot.visible ? D.asd.clot.position : null, clotU});
export function replay() { deploy = 0; clotU = 0; }
// called every frame: which defect the case has, whether the occluder is in, the mechanical state of the beat
export function frame(dt, rdt, o) {
  if (!G) return; const k = o.asd ? 'asd' : o.vsd ? 'vsd' : '', d = D[k], A = D.asd, B = D.vsd;
  if (k !== on) { on = k; clotU = 0; deploy = 0; }
  if (!!o.occ !== closed) { closed = !!o.occ; deploy = 0; }
  if (d) { U.uHoleA.value.set(d.p.x, d.p.y, d.p.z, d.r); U.uHoleN.value.set(d.n.x, d.n.y, d.n.z, d.half); } else U.uHoleA.value.w = 0;
  A.rim.visible = k === 'asd'; B.rim.visible = k === 'vsd';
  deploy += rdt; const f = closed ? deploy : 0;
  // 0-2.5 s catheter up from the leg; 2.5-4.5 left disc opens; 4.5-6.5 right disc; 7.5-10 cable unscrewed and withdrawn
  const L1 = ease((f - 2.5) / 2), R1 = ease((f - 4.5) / 2), inn = ease(f / 2.5), out = ease((f - 7.5) / 2.5), leak = closed ? 1 - 0.96 * Math.min(L1, R1) : 1;
  A.occ.visible = closed && k === 'asd' && f > 2.3; if (A.occ.visible) { const s = (m, v) => m.scale.set(0.12 + 0.88 * v, 1 + 2.4 * (1 - v), 0.12 + 0.88 * v); s(A.dL, L1); s(A.dR, R1); A.dR.visible = R1 > 0; A.waist.visible = R1 > 0; A.waist.scale.set(0.3 + 0.7 * R1, 1, 0.3 + 0.7 * R1); }
  A.cath.visible = closed && k === 'asd' && inn > 0.01 && out < 0.99; if (A.cath.visible) { const n = A.cath.geometry.index.count; A.cath.geometry.setDrawRange(0, Math.floor(n / 6 * inn * (1 - out)) * 6); }
  // atrial shunt runs through most of the beat; the ventricular one jets in systole
  if (k === 'asd') run(A, dt, 0.3, 0.6 + 0.6 * (1 - o.V), leak), A.cells.count = Math.max(1, Math.round(110 * leak)); else A.cells.visible = false;
  if (k === 'vsd') run(B, dt, 0.62, 0.12 + 1.3 * o.V, 1); else B.cells.visible = false;
  const cl = A.clot; cl.visible = k === 'asd' && o.clot && !closed; if (cl.visible) {
    // it hesitates in the right atrium, slips through the hole, then is swept out by the left ventricle
    clotU += dt / 9; if (clotU > 1.12) clotU = 0; const u = Math.min(0.999, clotU); cl.visible = clotU <= 1; const p = A.clotPath.getPointAt(u), t = A.clotPath.getTangentAt(u); cl.position.copy(p); q4.setFromUnitVectors(up, t); cl.quaternion.slerp(q4, 0.2); A.clotGlow.material.opacity = 0.14 + 0.1 * Math.sin(performance.now() / 180); }
}
