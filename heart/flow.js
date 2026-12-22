// Blood flow overlay: streams of blood cells follow the real path through the heart, timed to the cardiac cycle.
// Venous return fills the atria continuously, the AV valves open in diastole, and the ventricles eject in systole.
// Blue = deoxygenated (right heart), red = oxygenated (left heart). Paths are drawn from measured landmarks.
import {THREE, S, get} from './core.js?v=360';
import {OV as X} from './extras.js?v=360';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = k => V(...S.lmk[k]);
let paths = [], mesh = null, cells = [], on = false;
const N = 1500; let mS = 0.6, mD = 0.9;

export function build() {
  const cRA = L('cRA'), cRV = L('cRV'), cLA = L('cLA'), cLV = L('cLV'), TV = L('aR'), MV = L('aL'), PV = L('PV'), AV = L('AV'), apex = L('apex');
  const rvIn = cRV.clone().lerp(apex, 0.45).add(V(-0.6, 0, 0.2)), lvIn = cLV.clone().lerp(apex, 0.4);
  // each path: points, the parameter where the AV valve sits (a) and where the outflow valve sits (b), colour, share of cells
  const P = (pts, a, b, col, w, name) => ({c:new THREE.CatmullRomCurve3(pts, false, 'centripetal'), a, b, col, w, name});
  paths = [
    P([V(-3.8, 9.5, 0.2), V(-3.7, 7.3, -0.9), V(-3.55, 4.8, -0.6), cRA.clone().add(V(0, 0.8, 0)), cRA, TV, rvIn, cRV.clone().add(V(0.6, -0.4, 0.6)), V(0.9, 0.4, 2.5), V(0.7, 1.7, 2.4), PV, V(0.4, 3.8, 1.0), V(-1.2, 4.2, -0.1), V(-2.7, 4.2, -1.3), V(-5.0, 3.0, -3.0)], 0.32, 0.62, 0x3f5fe0, 1, 'svc'),
    P([V(-3.3, -9, -0.4), V(-3.4, -4.5, -0.4), V(-3.4, -1.6, -0.1), cRA.clone().add(V(0, -0.4, 0)), TV, rvIn, cRV.clone().add(V(0.6, -0.4, 0.6)), V(0.9, 0.4, 2.5), V(0.7, 1.7, 2.4), PV, V(0.4, 3.8, 1.0), V(1.4, 4.4, -1.0), V(2.7, 4.4, -2.7), V(4.2, 4.0, -3.6)], 0.3, 0.6, 0x3f5fe0, 1, 'ivc'),
    P([V(-5.2, 1.8, -3.8), V(-3.4, 1.6, -3.3), V(-1.4, 1.4, -3.0), cLA, MV, lvIn, cLV.clone().add(V(-0.8, 0.2, 0.3)), V(-0.4, 0.8, 0.5), AV, V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-0.7, 7.6, -2.0), V(0.0, 7.0, -4.6), V(-0.38, 4.8, -6.4), V(-0.42, 0.8, -6.38), V(-1.16, -3.3, -4.84)], 0.3, 0.56, 0xe0302a, 1, 'rpv'),
    P([V(5.0, 2.0, -4.0), V(3.2, 1.7, -3.6), V(1.2, 1.5, -3.1), cLA, MV, lvIn, cLV.clone().add(V(-0.8, 0.2, 0.3)), V(-0.4, 0.8, 0.5), AV, V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-0.4, 8.6, -1.6), V(-0.2, 10.5, -1.2)], 0.3, 0.6, 0xe0302a, 1, 'lpv'),
  ];
  // red cells: biconcave discs
  const geo = new THREE.SphereGeometry(1, 10, 8), gp = geo.attributes.position, sz = 0.135;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i), r2 = Math.min(1, x * x + z * z); gp.setXYZ(i, x * sz, Math.sign(y) * Math.sqrt(1 - r2) * (0.28 + 0.75 * r2) * sz * 0.62, z * sz); }
  geo.computeVertexNormals();
  mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness:0.35, metalness:0, emissiveIntensity:0.25}), N);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  mesh.renderOrder = 9; mesh.visible = false; mesh.frustumCulled = false; get().root.add(mesh);
  mesh.userData = {id:'FLOW', name:'Blood flow (drawn)', cat:'flow'}; mesh.raycast = () => {};
  const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const pi = i % paths.length, p = paths[pi];
    cells.push({p:pi, u:Math.random(), k:0.85 + 0.3 * Math.random(), off:V((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7), rot:Math.random() * 6, back:0});
    col.setHex(p.col).offsetHSL(0, 0, (Math.random() - 0.5) * 0.12); mesh.setColorAt(i, col);
  }
}
export function setOn(v) { on = v; if (mesh) mesh.visible = v; }
export const isOn = () => on;

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), e = new THREE.Euler();
// mech: {A, V, open}; st: {stroke 0..1 (output), mr (mitral regurgitation), vsd, still (arrest)}
export function update(dt, mech, st) {
  if (!on || !mesh) return;
  const sys = mech.V > 0.25 && mech.open > 0.05, flowK = st.still ? 0 : Math.max(0.15, st.stroke);
  // each stretch pulses at its own time (filling in diastole, ejection in systole) but moves the same amount per beat, so the
  // cells stay evenly spread and never pile up in clumps at a valve
  const gS = 0.12 + 1.9 * (sys ? mech.V : 0), gD = 0.12 + (sys ? 0 : 1.1) + 0.7 * mech.A, w = Math.min(1, dt / 2.5); mS += (gS - mS) * w; mD += (gD - mD) * w;
  const fS = Math.min(3.2, gS / mS), fD = Math.min(3.2, gD / mD), cut = S.cut.on && !S.see, ctr = L('avc');
  for (let i = 0; i < N; i++) {
    const c = cells[i], p = paths[c.p], tail = Math.max(0, (c.u - p.b) / (1 - p.b)), inV = c.u > p.a && c.u < p.b ? (c.u - p.a) / (p.b - p.a) : c.u >= p.b ? 1 : 0;
    // veins run almost steadily, filling is diastolic, ejection systolic, and the pulse softens along the arteries
    const ven = c.u < p.a ? c.u / p.a : 1; let v = 0.105 * c.k * ((1 - ven) + ven * (fD * (1 - inV) + inV * (fS * (1 - 0.6 * tail) + 0.6 * tail)));
    v *= flowK;
    // regurgitation: in systole some left-ventricular cells go back through the mitral valve
    if (st.mr && p.col === 0xe0302a && sys && c.u > p.a - 0.12 && c.u < p.a + 0.14 && (i % 3 === 0)) v = -0.25;
    if (st.still) v = 0;
    c.u += v * dt;
    if (c.u > 1) c.u -= 1; if (c.u < 0) c.u += 0.02;
    const pos = p.c.getPointAt(Math.min(0.999, c.u));
    pos.add(c.off);
    if (st.still) pos.addScaledVector(V(Math.sin(i), Math.cos(i * 1.3), Math.sin(i * 0.7)), 0.02 * Math.sin(performance.now() / 90 + i));
    c.rot += dt * 3; e.set(c.rot, c.rot * 0.7, 0); q.setFromEuler(e);
    // in a cutaway the blood stays inside the opened chambers: nothing floats in front of the cut or in vessels that are not shown
    const show = !cut || (S.cut.n.dot(pos) + S.cut.d > -0.35 && pos.distanceTo(ctr) < 5.6); sc.setScalar(show ? 1 : 0.0001);
    m4.compose(pos, q, sc); mesh.setMatrixAt(i, m4);
  }
  mesh.instanceMatrix.needsUpdate = true;
}
