// Turning a patient onto the belly, seen at the bedside: a real body on a hospital bed with the breathing tube, its hoses, the lines and the team, in slow motion.
// The lessons open it (institution/live.js, "x:turn/<word>"). Body, bed and clothes come from ../bedside.js, the screen of the ventilator is the live one of this simulator (monitor.js).
// World: head of the patient to the left (-x), mattress at y = 0, z toward the viewer. The patient lies on the back with the right side toward the viewer and is rolled toward the viewer.
import * as C from './core.js?v=931';
import {drawVent} from './monitor.js?v=1191';
import {names} from '../names.js?v=2';
import {skinData, heavier, body, skinMat, room, hose, rbox, clothMat, stand, FLOOR, NOISE, BUMP} from '../bedside.js?v=4';
const {THREE, S} = C, V3 = (...a) => new THREE.Vector3(...a), RAD = Math.PI / 180, sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k;

// ---- how the patient lies. arm: [right, left]
const down = s => ({u:[0.2 * s, -0.95, -0.24], el:6, palm:[-0.6 * s, 0, -0.8]}), flatLeg = (w, z = -0.03) => [-1, 1].map(s => ({u:[0.05 * s, -1, z], w})), PL = [{u:[-0.06, -0.99, 0.1], w:46}, {u:[0.06, -0.99, 0.1], w:46}], low = s => ({u:[0.22 * s, -0.95, 0.24], el:4, palm:[0, 0, -1]});
const LIE = {
  back:{neck:[0, 14, 0], arm:[down(-1), down(1)], leg:flatLeg(18)},
  tuck:{neck:[0, 10, 0], arm:[{u:[-0.13, -0.97, -0.08], el:4, palm:[0.95, 0, 0.2]}, {u:[0.15, -0.97, -0.05], el:8, palm:[-1, 0, 0]}], leg:flatLeg(20)},
  side:{neck:[4, 6, -3], arm:[{u:[-0.1, -0.97, 0.16], el:6, palm:[1, 0, 0.2]}, {u:[0.12, -0.97, 0.1], el:12, palm:[-1, 0, 0]}], leg:[{u:[-0.05, -1, 0.06], w:20}, {u:[0.01, -1, 0.1], w:22}]},
  belly:{neck:[74, 6, 0], arm:[low(-1), low(1)], leg:PL},
  swim:{neck:[78, 6, 0], arm:[low(-1), {u:[0.92, -0.16, 0.36], f:[0.10, 0.98, 0.10], palm:[0, 0, 1]}], leg:PL},
  swimR:{neck:[-78, 6, 0], arm:[{u:[-0.92, -0.16, 0.36], f:[-0.10, 0.98, 0.10], palm:[0, 0, 1]}, low(1)], leg:PL},
  // the mistake: arm far above the shoulder and hanging back, face turned away from it
  over:{neck:[-78, 6, 8], arm:[low(-1), {u:[0.62, 0.72, 0.30], f:[0.34, 0.93, 0.12], palm:[0, 0, 1]}], leg:PL},
  free:{neck:[74, 4, 0], arm:[-1, 1].map(s => ({u:[0.24 * s, -0.88, 0.42], el:4, palm:[0, 0, -1]})), leg:PL},
  rest:{neck:[72, 2, 0], arm:[{u:[-0.86, 0.12, 0.42], f:[0.18, 0.97, 0.12], palm:[0, 0, 1]}, {u:[0.84, 0.10, 0.44], f:[-0.14, 0.98, 0.10], palm:[0, 0, 1]}], leg:[{u:[-0.07, -0.99, 0.1], w:44}, {u:[0.13, -0.98, 0.1], w:44}]},
};
const Q0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, -1), V3(-1, 0, 0), V3(0, 1, 0))), X = V3(1, 0, 0), MID = V3(0, 82, 9), p1 = V3();
let W = null, open = null, layer = null, line = null, N = null, building = null;

// ---- everything is built once and kept
async function build() {
  const geo = await skinData(THREE), g = new THREE.Group(), cv = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2); cv.getBoundingClientRect = () => ({width:640 / dpr, height:412 / dpr}); cv.width = 640; cv.height = 412;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const R = room(THREE, {screen:tex}), tilt = new THREE.Group(); g.add(R.g, tilt); tilt.add(R.bed);
  // the helpers share the points of the skin, but not the choice of how fine it is drawn (../far3d.js)
  const geo2 = new THREE.BufferGeometry(); for (const k in geo.attributes) geo2.setAttribute(k, geo.attributes[k]); geo2.setIndex(geo.index); geo2.boundingBox = geo.boundingBox; geo2.boundingSphere = geo.boundingSphere;
  const U = {bed:{value:new THREE.Vector4(0, 1, 0, 0)}, heat:{value:0}, spot:{value:new THREE.Vector4()}, glass:{value:0}}, TEAL = [0.05, 0.16, 0.24], team = [[TEAL], [[0.2, 0.04, 0.07], [0.55, 0.42, 0.36]], [[0.04, 0.17, 0.15], [0.82, 0.72, 0.66]], [[0.1, 0.12, 0.16]], [TEAL, [0.7, 0.58, 0.5]]].map(([cloth, tone]) => { const H = body(THREE, geo2, skinMat(THREE, {wear:'scrubs', cloth, tone})); H.g.visible = false; g.add(H.g); return H; });
  const P = {}, add = (m, x, y, z, to) => { m.position.set(x, y, z); to.add(m); return m; }, soft = clothMat(THREE, 0xe6ecef, {fold:0.8}), box = (w, h, d, r, m, puff) => rbox(THREE, w, h, d, r, m, puff);
  // the sheet that the patient is pulled and turned with: its edges are rolled up, so that hands can grip them
  const cloth = clothMat(THREE, 0x8fb9a8, {fold:1.1}); cloth.transparent = true; const sheet = new THREE.Group(); add(box(104, 0.9, 62, 0.4, cloth), -6, 0.2, 0, sheet); for (const s of [-1, 1]) { const m = add(R.cyl(1.75, 104, cloth), -6, 1.4, 31 * s, sheet); m.rotation.z = Math.PI / 2; } tilt.add(sheet);
  const gel = add(box(30, 4.4, 34, 2, clothMat(THREE, 0x6fa3c4, {fold:0.35}), 0.5), -73, 1.5, 0, tilt); const pads = new THREE.Group(); add(box(21, 11, 46, 4.5, soft, 1.2), -40, 4, 0, pads); add(box(19, 11, 44, 4.5, soft, 1.2), -2, 4, 0, pads); add(box(30, 12, 52, 5, soft, 1.6), 57, 4.5, 0, pads); add(box(34, 14, 36, 5, clothMat(THREE, 0x6fa3c4, {fold:0.4}), 1), -73, 5.5, 6, pads); tilt.add(pads);
  const pillow = new THREE.Group(); add(box(42, 10, 62, 4.6, soft, 2.4), -78, 4, 6, pillow); add(box(30, 9, 56, 4, soft, 1.6), -37, 3.5, 0, pillow); tilt.add(pillow);
  const stool = new THREE.Group(); add(box(46, 4, 36, 1.4, R.std(0x20262c, 0.8)), 0, 0, 0, stool); for (const x of [-19, 19]) for (const z of [-14, 14]) add(R.cyl(1.4, 30, R.std(0xa9b2ba, 0.35)), x, -16, z, stool); g.add(stool);
  W = {g, geo, R, cv, tex, U, team, tilt, x:{sheet, pads, pillow, stool}, gel, cloth, patient(who) { return P[who] ||= (() => { const f = who === 'woman', B = body(THREE, f ? geo : heavier(THREE, geo), skinMat(THREE, {bed:U.bed, heat:U.heat, spot:U.spot, glass:U.glass, wear:f ? 'gown' : 'shorts', fem:f})); B.g.visible = false; tilt.add(B.g); B.gear = f ? awake(B, R) : gear(B, R); return B; })(); }}; return W;
}

// ---- tube, lines, electrodes: each goes along with the part of the body it is fixed to
const NOSE = [0, 149.2, 20.4];
function kit(B, R) {
  const geo = B.mesh.geometry, NN = geo.attributes.normal.array, G = {free:[], stick:[], front:[], rear:[], word:{}}, trunk = i => geo.attributes.aCloth.array[i] > 0.5;
  G.line = (pts, r, mat, n = 40, k = 10, ring = 0) => hose(THREE, {r, n, k, mat, ring}).set(pts);
  // things on the skin: at the nearest point, with the direction of the skin there
  G.on = (p, m, off = 0, only) => { const i = B.near(p, only), n = V3(NN[i*3], NN[i*3+1], NN[i*3+2]).normalize(), o = new THREE.Group(); o.add(m); m.position.y = off; B.g.add(o); G.stick.push({i, o, q:new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n)}); return o; };
  const white = R.std(0xf3f5f6, 0.6); G.trunk = trunk; G.dot = () => { const o = new THREE.Group(); o.add(R.cyl(1.75, 0.22, white)); const c = R.cyl(0.55, 0.5, R.std(0x9aa5ae, 0.3)); c.position.y = 0.25; o.add(c); return o; };
  // hoses and lines that run through the room
  G.run = (k, o) => { const m = hose(THREE, o); R.g.add(m); m.visible = false; G[k] = m; G.free.push(m); return m; }; return G;
}
function gear(B, R) {
  const std = R.std, head = B.slot('head'), G = kit(B, R), put = (m, p, to = head) => { m.position.set(...p); to.add(m); return m; }, line = G.line;
  const clear = std(0xdfeef2, 0.16, {transparent:true, opacity:0.72}), white = std(0xf3f5f6, 0.6), blue = std(0x2f7fc0, 0.4), tape = std(0xeef0ee, 0.9);
  G.tube = new THREE.Group(); head.add(G.tube); G.tube.add(line([[0.9, 147.3, 15.5], [1.25, 147.2, 18.6], [1.8, 146.9, 21.4], [2.4, 146.6, 23.8]], 0.56, clear), line([[1.3, 147.78, 18.6], [1.85, 147.48, 21.4], [2.4, 147.18, 23.6]], 0.09, blue, 20, 6));
  G.out = V3(0.24, -0.12, 0.96).normalize(); G.end = [3.7, 145.95, 29.2]; const con = put(R.cyl(0.98, 2.4, blue), [2.62, 146.5, 24.7], G.tube); con.quaternion.setFromUnitVectors(V3(0, 1, 0), G.out); const wye = put(R.cyl(1.25, 3.4, white), [3.2, 146.2, 27.2], G.tube); wye.quaternion.copy(con.quaternion);
  // the band that holds the tube: around cheeks and neck
  G.tube.add(line([[1.6, 147.5, 19.6], [4.2, 147.6, 17.4], [6.2, 147.9, 14.2], [7.2, 148.2, 9.6], [6.4, 147.6, 4.2], [3.4, 147, 1.1], [0, 146.8, 0.4], [-3.4, 147, 1.1], [-6.4, 147.6, 4.2], [-7.2, 148.2, 9.6], [-6.2, 147.9, 14.2], [-3.6, 147.5, 17.8], [0.6, 147.5, 19.8]].map(p => snap(B, p, 0.18)), 0.42, tape, 110, 8));
  for (const s of [-1, 1]) { const p = put(rbox(THREE, 4.6, 0.7, 3.1, 0.34, std(0xd7e8f0, 0.35, {transparent:true, opacity:0.9}), 0.35), [2.85 * s, 152.75, 17.75]); p.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0.3 * s, 0.02, 0.95).normalize()); }
  head.add(line([[0.75, 149.1, 19.7], [0.95, 148.7, 21.3], [2.4, 149, 20.2], [4.9, 150, 18], [6.9, 151.4, 13.6], [7.7, 152.4, 9.6]].map((p, i) => i > 1 ? snap(B, p, 0.25) : p), 0.2, std(0xe9d9a4, 0.45), 60, 8));
  const tp = put(rbox(THREE, 2.4, 0.16, 1.5, 0.07, tape), snap(B, [4.3, 149.9, 18.4], 0.42)); tp.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0.62, 0.05, 0.78).normalize());
  G.front = [[-10, 129, 18], [10, 129, 18], [-11, 99, 18], [11, 99, 18], [2.5, 117, 23]].map(p => G.on(p, G.dot(), 0.1, G.trunk)); G.rear = [[-10, 128, -3], [10, 128, -3], [-9, 99, 1], [9, 99, 1], [5, 113, -1]].map(p => G.on(p, G.dot(), 0.1, G.trunk));
  const hub = new THREE.Group(); hub.add(rbox(THREE, 3.4, 0.5, 2.2, 0.22, clear)); hub.add(rbox(THREE, 1.7, 0.7, 1.1, 0.3, blue)); G.neck = G.on([-5.2, 140.6, 9.4], hub, 0.35); const w = new THREE.Group(); w.add(rbox(THREE, 2.8, 0.4, 4, 0.18, clear)); w.add(rbox(THREE, 1.1, 0.7, 2, 0.3, std(0xc8372f, 0.4))); G.wrist = G.on([26.2, 83.4, 13.6], w, 0.3, i => !G.trunk(i));
  G.run('in', {r:1.15, n:150, k:12, ring:0.9, mat:std(0xcfe3f1, 0.35)}); G.run('ex', {r:1.15, n:150, k:12, ring:0.9, mat:std(0xeef2f4, 0.35)}); G.run('cvc', {r:0.28, n:50, k:6, mat:std(0xe6eef2, 0.3)}); G.run('art', {r:0.28, n:60, k:6, mat:std(0xd9736b, 0.35)}); return G;
}
// awake: a soft tube with two prongs under the nose for warm oxygen at high flow, and a finger clip
function awake(B, R) {
  const std = R.std, head = B.slot('head'), G = kit(B, R), soft = std(0xcfe6ee, 0.35), tape = std(0x3f6f8f, 0.8), line = G.line, high = true;
  head.add(line([[-5.4, 149.2, 16.8], [-3.4, 148.7, 19.2], [0, 148.3, 20.9], [3.4, 148.7, 19.2], [5.4, 149.2, 16.8]].map(p => snap(B, p, 0.45)), 0.55, soft, 60, 10)); for (const s of [-1, 1]) head.add(line([[0.75 * s, 148.5, 21.2], [0.8 * s, 149.4, 20.6]], 0.32, soft, 8, 8));
  head.add(line([[5.4, 149.2, 16.8], [6.9, 150.6, 13], [7.6, 152.6, 9], [6.6, 153.6, 3], [3.4, 153.6, -0.4], [0, 153.6, -1.2], [-3.4, 153.6, -0.4], [-6.6, 153.6, 3], [-7.6, 152.6, 9], [-6.9, 150.6, 13], [-5.4, 149.2, 16.8]].map(p => snap(B, p, 0.2)), 0.36, tape, 110, 8));
  G.end = snap(B, [5.6, 149, 16.6], 0.6); G.out = V3(0.55, -0.55, 0.62).normalize(); const clip = new THREE.Group(); G.run('in', {r:1.05, n:130, k:12, ring:0.85, mat:std(0xcfe3f1, 0.35)}); return G;
}
/** The place on the skin nearest to p, lifted by off. */
function snap(B, p, off) { const a = B.mesh.geometry.attributes, i = B.near(p), P = a.position.array, M = a.normal.array; return [0, 1, 2].map(h => P[i*3+h] + M[i*3+h] * off); }
function lay(B, s) { const q = new THREE.Quaternion().setFromAxisAngle(X, s.phi * RAD).multiply(Q0), c = MID.clone().applyQuaternion(q); B.g.quaternion.copy(q); B.g.position.set(-c.x, s.y - c.y, s.z - c.z); }
/** How high the body must lie so that it rests on the mattress and sinks in a little. On the belly, chest and hip bones carry it, and the soft belly gives way. */
function rest(B, s, lift) {
  lay(B, {...s, y:0}); const L = B.cloud(11), a = []; for (let i = 1; i < L.length; i += 3) a.push(L[i]); a.sort((p, q) => p - q); let y = -a[Math.floor(a.length * 0.02)] - 1.2; const k = sm((s.phi - 120) / 60);
  if (k > 0) { B.hard ||= [[-8, 122, 21], [8, 122, 21], [-10, 91, 18], [10, 91, 18]].map(p => B.near(p)); const h = B.hard.map(i => B.point(i).applyMatrix4(B.mesh.matrixWorld).y); y = mix(y, -(h[0] + h[1] + h[2] + h[3]) / 4 + 1.9, k); } return y + lift;
}
/** The lowest point of head, hands (0, 1) or feet (2, 3). */
function lowest(B, k) {
  const L = (B.low ||= {})[k] ||= (() => { const A = B.mesh.geometry.attributes, P = A.position.array, a = A.aB0.array, b = A.aB1.array, o = []; for (let i = 0; i < P.length / 3; i += 4) if (k === 'head' ? P[i*3+1] > 146 : a[i*4+3] > 110 && a[i*4+1] > 200 && Math.round(b[i*4+3] / 85) === k) o.push(i); return o; })();
  let m = 1e9; for (const i of L) { const y = B.point(i, p1).applyMatrix4(B.mesh.matrixWorld).y; if (y < m) m = y; } return m;
}
/** A way of lying, with neck, arms and legs bent just so far that head, hands and feet rest on what is under them (bodies differ). on: heights of the support under head, hands, feet. */
function settle(B, name, phi, {lift = 0, on = [3, -0.6, -1.4]}) {
  const id = [name, phi, lift, on].join(); if ((B.lain ||= {})[id]) return B.lain[id]; const P = JSON.parse(JSON.stringify(LIE[name])), s = {phi, z:0}; if (Math.abs(phi - 90) < 45) return B.lain[id] = B.pose(P);
  const go = () => { B.set(B.pose(P)); s.y = rest(B, s, lift); lay(B, s); B.g.updateMatrixWorld(true); }, tune = (o, i, k, goal, step, most) => { const a = o[i]; go(); const y0 = lowest(B, k); o[i] = a + step; go(); const d = lowest(B, k) - y0; o[i] = Math.abs(d) < 0.05 ? a : a + Math.max(-most, Math.min(most, (goal - y0) * step / d)); };
  for (let k = 0; k < 2; k++) { tune(P.neck, 1, 'head', on[0], 5, 24); for (const c of [0, 1]) { tune(P.arm[c].u, 2, c, on[1], 0.06, 0.4); tune(P.leg[c].u, 2, c + 2, on[2], 0.03, 0.12); } } return B.lain[id] = B.pose(P);
}
/** A soft pad that follows the skin. c: its middle (coordinates of the upright body), w and h in cm, way: how far it is turned. Only for pictures in which the body lies still. */
function padOn(B, [c, w, h, way], R) {
  const A = B.mesh.geometry.attributes, P = A.position.array, arm = A.aB0.array, t = i => B.gear.trunk(i) && arm[i*4+1] < 60, L = []; for (let i = 0; i < A.position.count; i++) if (t(i) && Math.hypot(P[i*3] - c[0], P[i*3+1] - c[1], P[i*3+2] - c[2]) < 15) L.push(skin(B, i));
  const m = skin(B, B.near(c, t)), n = V3(0, 0, 0); for (const s of L) if (s.p.distanceTo(m.p) < 6) n.add(s.n); n.normalize(); const up = V3(0, 1, 0).applyQuaternion(m.q).projectOnPlane(n).normalize().applyAxisAngle(n, way * RAD), side = up.clone().cross(n);
  const S = L.filter(s => s.n.dot(n) > 0).map(s => { const d = s.p.clone().sub(m.p); return [d.dot(side), d.dot(up), d.dot(n)]; }), high = (x, y) => { let a = 0, b = 1e-9; for (const s of S) { const q = Math.exp(-((s[0] - x) ** 2 + (s[1] - y) ** 2) / 2.6); a += q * s[2]; b += q; } return a / b; };
  const g = new THREE.Group(), sheet = (w, h, off, mat) => { const G = new THREE.PlaneGeometry(2, 2, 22, 28), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), x = a * w / 2 * (1 - 0.14 * Math.abs(b) ** 9), y = b * h / 2 * (1 - 0.1 * Math.abs(a) ** 9), z = high(x, y) + off * (1 - Math.max(Math.abs(a), Math.abs(b)) ** 14 * 0.9), q = m.p.clone().addScaledVector(side, x).addScaledVector(up, y).addScaledVector(n, z); p.setXYZ(i, q.x, q.y, q.z); } G.computeVertexNormals(); const o = new THREE.Mesh(G, mat); o.userData.ghost = true; o.userData.look = 'none'; o.renderOrder = 7; g.add(o); return o; };
  sheet(w, h, 0.42, R.std(0xf4f6f7, 0.62)); sheet(w * 0.72, h * 0.74, 0.62, R.std(0x2f6fb5, 0.5)); sheet(w * 0.5, 0.9, 0.78, R.std(0xf4f6f7, 0.6)); g.userData.end = m.p.clone().addScaledVector(up, -h / 2 * 0.96).addScaledVector(n, high(0, -h / 2 * 0.96) + 0.6); g.userData.mid = m.p.clone().addScaledVector(n, 0.8); g.userData.in = m.p.clone().addScaledVector(n, -0.5); g.userData.down = up.clone().negate(); g.name = 'Shock pad'; B.g.add(g); return g;
}
/** Where the point i of the skin is now, and the way out of the skin there. */
const qA = new THREE.Quaternion();
function skin(B, i) { const g = B.mesh.geometry.attributes, a = g.aB0.array, b = g.aB1.array, o = i * 4, p = B.base(i), q = qA.identity().clone(); B.turn(p, {n:a[o] / 255, p:a[o+1] / 255, m:a[o+2] / 255, d:a[o+3] / 255, tu:b[o] / 255, tf:b[o+1] / 255, c:Math.round(b[o+3] / 85)}, q); return {p, q, n:V3(g.normal.array[i*3], g.normal.array[i*3+1], g.normal.array[i*3+2]).applyQuaternion(q)}; }

// ---- hands of the helpers: on the skin of the patient (s), or somewhere in the room (w), with the way the palm looks
const edge = (x, z) => ({w:[x, 2.6, z], z:1, palm:[0, -1, 0.1 * Math.sign(z)]});
function hand(B, h, zc) {
  if (h.w) return {p:V3(...h.w).add(V3(0, 0, h.z ? zc : 0)), n:V3(...h.palm)}; h.i ??= {}; const k = B.mesh.geometry.uuid, s = skin(B, h.i[k] ??= B.near(h.s));
  return {p:s.p.applyMatrix4(B.mesh.matrixWorld), n:h.palm ? V3(...h.palm) : s.n.transformDirection(B.g.matrixWorld).negate()};
}
// who stands where: x, z, yaw, lean: near shoulder, near hip, far shoulder, far hip, head
const POST = [[-34, 68, 180, 24], [24, 68, 180, 24], [-34, -68, 0, 24], [24, -68, 0, 24], [-124, 0, 90, 22]];
const HEAD = [{s:[5.2, 147.6, 15.6]}, {s:[1.5, 156, -0.6]}];
const HANDS = {
  sheet:[[edge(-20, 31), edge(-46, 31)], [edge(36, 31), edge(8, 31)], [edge(-46, -31), edge(-20, -31)], [edge(8, -31), edge(36, -31)], [{s:[-6.6, 149.5, 11]}, {s:[7.2, 152, 8]}]],
  side:[[{s:[14.5, 104, 16]}, {s:[19, 128, 14]}], [{s:[12, 62, 14]}, {s:[15, 88, 14]}], [{s:[10, 125, -3]}, {s:[9, 104, 0]}], [{s:[10, 84, -3.5]}, {s:[9, 58, 1]}], HEAD],
  belly:[[{s:[10, 106, 0.4]}, {s:[13, 126, -2]}], [{s:[9, 60, 1]}, {s:[10, 84, -3.5]}], [{s:[-13, 126, -2]}, {s:[-10, 106, 0.4]}], [{s:[-10, 84, -3.5]}, {s:[-9, 60, 1]}], [{s:[5.2, 147.6, 15.6]}, {s:[-4, 157, 1]}]],
};

// ---- the pictures. f: stages [seconds held, seconds to the next, how the body lies, phi (0 back, 90 side, 180 belly), z of the body, hands, text]; at: names [text, place, side]
// a place: h head, b trunk, s skin (coordinates of the upright body), w room, t helper, o a thing by its name
const FEET = {at:[-26, 16, 0], dir:[0.95, 1.05, 0.22], w:88, h:84}, SIDE = {at:[-16, 6, 4], dir:[0.10, 0.62, 1], w:92, h:44};
const ROLES = [['Head: holds the tube and gives the commands', ['t', 4]], ['Shoulder', ['t', 0], 0], ['Hip', ['t', 1], 0], ['Shoulder', ['t', 2], 1], ['Hip', ['t', 3], 1]];
const WORDS = {
  back:{c:'Before the turn: every tube and every line needs a free way and a person who watches it.', f:[[9, 0, 'back', 0, 0]], el:'front', cam:{at:[-31, 7, -3], dir:[0.08, 1.5, 1], w:72, h:44}, at:[['Breathing tube, held by a band', ['h', 2.4, 146.6, 23.4]], ['Hoses to the ventilator', ['o', 'in', 0.42], 0], ['Eyes closed and covered', ['h', -2.9, 152.8, 18]], ['Feeding tube', ['h', 4.9, 150, 18.2]], ['Line in the neck vein', ['o', 'neck']], ['Line in the wrist artery', ['s', 28.5, 83, 10], 1], ['Electrodes on the chest', ['o', 'front', 3], 1]]},
  team:{c:'Five people. The hands lie on the rolled edges of the sheet, close to the body.', f:[[9, 0, 'tuck', 0, 0, 'sheet']], el:'front', x:['sheet'], cam:FEET, at:ROLES},
  slide:{c:'First to the edge of the bed that is farther from the ventilator.', f:[[2.5, 4.5, 'tuck', 0, 0, 'sheet'], [5, 0, 'tuck', 0, -15, 'sheet']], el:'front', x:['sheet'], cam:FEET},
  side:{c:'On the side: stop. Is the tube where it was, and does air still go in?', f:[[9, 0, 'side', 90, -4, 'side']], el:'rear', cam:FEET, at:ROLES},
  check:{c:'The same stop, seen from the ventilator. Two helpers are left out of the picture.', f:[[9, 0, 'side', 90, -4, 'side']], el:'rear', hide:[0, 1], cam:{at:[-40, 18, 0], dir:[0.12, 0.42, 1], w:62, h:40}, at:[['Tube: same mark at the teeth', ['h', 2.4, 146.6, 23.4]], ['The hoses follow without a pull', ['o', 'in', 0.4], 0], ['The lower arm lies free under the body', ['s', -20, 100, 9], 1]]},
  belly:{c:'On the belly. Nobody lets go before the tube, the oxygen and the pressure have been checked.', f:[[9, 0, 'belly', 180, 0, 'belly']], el:'rear', cam:FEET, at:ROLES},
  swim:{c:'The position of a swimmer: one arm up on the side of the face, the other along the body.', f:[[9, 0, 'swim', 180, 0]], el:'rear', cam:{at:[-22, 5, 2], dir:[0.06, 1.35, 1], w:88, h:46}, at:[['Face toward the raised arm', ['h', 5.5, 150, 16]], ['Upper arm no higher than the shoulder', ['s', 21, 112, 8], 0], ['Elbow bent to a right angle', ['s', 21.5, 104.5, 3], 0], ['Other arm along the body, palm up', ['s', -23, 103, 3], 1], ['New electrodes on the back', ['o', 'rear', 1], 1]]},
  swimr:{c:'Some hours later: head and arms the other way around.', f:[[9, 0, 'swimR', 180, 0]], el:'rear', cam:{...SIDE, dir:[0.10, 0.62, -1]}, at:[['Now the other cheek is free', ['h', -5.5, 150, 16]], ['The other arm is up', ['s', -21, 110, 8]]]},
  turn:{c:'The whole turn in slow motion', f:[[2.5, 4, 'tuck', 0, 0, 'sheet', '1. Slide to the edge that is farther from the ventilator.'], [2, 6, 'tuck', 0, -15, 'sheet', '2. Roll onto the side, toward the ventilator.'], [5, 5.5, 'side', 90, -6, 'side', '3. Stop. Check the tube. Move the electrodes to the back.', '4. Roll on until the chest lies on the mattress.'], [4, 4, 'belly', 180, 0, 'belly', '5. Check tube, oxygen and blood pressure before anyone lets go.', '6. One arm up on the side of the face, the other along the body.'], [6, 0, 'swim', 180, 0, 'belly', '6. One arm up on the side of the face, the other along the body.']], el:'front', x:['sheet'], cam:FEET},
  undo:{c:'Back again', f:[[2.5, 4, 'belly', 180, 0, 'belly', '1. Arms down along the body, tube and lines in safe hands.'], [2, 6, 'belly', 180, -4, 'belly', '2. Roll onto the side, the way the patient came.'], [5, 5.5, 'side', 90, -6, 'side', '3. Stop. Check the tube. Move the electrodes to the chest.', '4. Roll on until the back lies on the mattress.'], [6, 0, 'tuck', 0, -4, 'sheet', '5. Listen to the chest, look at the monitor, look at the skin.']], el:'rear', cam:FEET},
  pads:{c:'Pads under the chest and under the hips keep the weight off the belly.', f:[[9, 0, 'free', 180, 0]], lift:9.5, on:[11, -0.6, 4], el:'rear', x:['pads'], cam:{at:[-6, 9, 0], dir:[0.03, 0.16, 1], w:96, h:36}, at:[['Pad under the chest', ['w', -40, 5, 23], 0], ['Pad under the hips', ['w', -2, 5, 22], 1], ['The belly hangs free', ['b', 12, 104, 21]], ['Pillow under the shins: the toes hang free', ['w', 57, 6, 26], 1], ['Soft ring under the head', ['w', -73, 4, 24], 0]]},
  press:{c:'Seen from below, as if the bed were made of glass. Yellow: the body touches the bed. Red: bone lies close under the skin there.', f:[[9, 0, 'swim', 180, 0]], el:'', heat:1, bare:1, cam:{at:[2, 8, 2], dir:[0.02, -1, 0.22], w:97, h:42}, at:[['Forehead, cheek, ear and chin', ['h', -5.9, 150.4, 14.2]], ['Front of the shoulder', ['s', -14.6, 131.4, 13.4]], ['Ribs', ['s', -7.4, 121, 22]], ['Hip bone', ['s', -11.4, 92.5, 17.5]], ['Knee', ['s', -7.8, 43, 13]], ['Toes', ['s', -9.6, 2.4, 20]]]},
  nerve:{c:'The nerves of the arm come out of the neck and run under the collarbone and through the armpit. Here they lie loose.', f:[[9, 0, 'swim', 180, 0]], el:'', nerve:1, cam:{at:[-50, 10, 12], dir:[0.05, 1, 0.75], w:54, h:40}, at:[['Nerves of the arm', ['n', 0.45], 1], ['Behind the elbow: soft padding', ['n', 0.72]]]},
  strain:{c:'The mistake: arm far above the shoulder, shoulder sagging, face turned away. The nerves are pulled tight.', f:[[9, 0, 'over', 180, 0]], el:'', nerve:2, cam:{at:[-58, 10, 12], dir:[0.05, 1, 0.75], w:60, h:44}, at:[['Pulled tight', ['n', 0.4], 1], ['Pressed against the bones of the shoulder', ['n', 0.25]], ['Face turned away', ['h', 0, 160, 0], 0]]},
  spine:{c:'Where to press when the heart stops: on the spine, at the lower tips of the shoulder blades and just below.', f:[[9, 0, 'belly', 180, 0]], el:'', spot:[0, 119, -1, 4.6], cam:{at:[-40, 14, 0], dir:[0.12, 1, 0.42], w:50, h:36}, at:[['Lower tip of the shoulder blade', ['s', 9.5, 120.5, -2], 0], ['Lower tip of the shoulder blade', ['s', -9.5, 120.5, -2], 1], ['Heel of the hand here', ['s', 0, 119, -2]]]},
  cpr:{c:'Compressions on the back, shown at half speed: straight arms, full release, the shoulders above the hands.', f:[[9, 0, 'belly', 180, 0]], el:'', x:['stool'], cpr:1, cam:{at:[-30, 38, -8], dir:[0.42, 0.34, 1], w:74, h:62}, at:[['On a step: shoulders above the hands', ['t', 0]], ['On the spine, below the shoulder blades', ['s', 0, 113, -2]], ['The tube stays in, the ventilator stays on', ['h', 2.4, 146.6, 23.4]]]},
  shock:{c:'Where the shock pads go on the belly: one on the side of the chest, below the armpit of the raised arm, the other below the opposite shoulder blade. The heart lies between them.', f:[[9, 0, 'swim', 180, 0]], el:'', air:[[0, 1]], shock:[[[17, 117, 7], 9.5, 12.5, 4], [[-8.2, 111, -2.6], 9.5, 13, -10]], cam:{at:[-46, 9, 0], dir:[0.06, 1.08, 1], w:60, h:41}, at:[['Pad 1: side of the chest, below the armpit', ['p', 0]], ['Pad 2: below the shoulder blade', ['p', 1]], ['Heart', ['l', 2, -3, 7]]]},
  inside:{c:'On the back: the closed part of the lungs lies at the bottom, under the wet lung above it and under the heart.', f:[[9, 0, 'back', 0, 0]], el:'', air:[[0, 0]], open:1, cam:{at:[-43, 9, 0], dir:[0.30, 1, 1], w:44, h:30}, at:[['Open lung, at the front', ['l', -7, 2, 7]], ['Closed lung, at the back', ['l', -8, -6, -5]], ['Heart', ['l', 2, -3, 7]], ['Diaphragm, pushed up by the belly', ['l', -7, -11, 2]]]},
  opens:{c:'The turn, seen from inside', f:[[4, 3.5, 'back', 0, 0, null, 'On the back: the back of the lungs is closed.', 'Over the side onto the belly.'], [0.2, 3.5, 'side', 90, -4, null, 'Over the side onto the belly.'], [16, 0, 'belly', 180, 0, null, 'On the belly: the back of the lungs lies on top now, and it opens. In real life this takes minutes to hours.']], el:'', air:[[0, 0], [12, 0], [21, 1]], cam:{at:[-43, 9, 0], dir:[0.30, 1, 1], w:44, h:30}, at:[['Closed lung, at the back', ['l', -8, -6, -5], undefined, 0, 4], ['It opens', ['l', -7, -4, -5], undefined, 15, 99], ['Heart: lies on the breastbone', ['l', 2, -3, 7], undefined, 13, 99]]},
  awake:{c:'Awake on the belly, with warm oxygen at high flow through the nose.', who:'woman', dial:[['50', 'L/min'], ['60', '% oxygen'], ['98.6', '°F, moist']], f:[[9, 0, 'rest', 180, 0]], lift:4, on:[7, 0.4, -1.4], x:['pillow'], cam:{...SIDE, at:[-20, 10, 2]}, at:[['Soft prongs in the nose', ['h', 0.6, 148.6, 21.3]], ['Hose to the oxygen warmer', ['o', 'in', 0.35], 0], ['Pillow under the chest', ['w', -37, 4, 28]], ['Both arms where they are comfortable', ['s', 21, 104, 4]]]},
  face:{c:'The face after the turn.', f:[[9, 0, 'swim', 180, 0]], el:'', cam:{at:[-74, 13, 9], dir:[0.10, 0.95, 1], w:26, h:19}, at:[['Tube in the corner of the mouth that looks up', ['h', 1.6, 147, 20.6]], ['Band: one finger fits under it', ['h', 6.6, 148, 13]], ['Eye closed, covered, no pressure on it', ['h', 2.9, 152.8, 18]], ['Feeding tube, taped to the cheek', ['h', 4.6, 150, 18.6]], ['Ear flat, not folded', ['h', 8, 151, 8]]]},
  tilt:{c:'The whole bed tilted, head up.', f:[[9, 0, 'swim', 180, 0]], el:'rear', tilt:12, cam:{at:[-6, 8, 0], dir:[0.10, 0.34, 1], w:98, h:46}, at:[['Head higher than the heart', ['h', 0, 162, 6]], ['The mattress stays flat', ['w', 60, -2, 44]]]},
};

/** All stages of a picture worked out ahead: a list of moments, between which the picture only has to mix. */
function bake(w, B) {
  const out = []; let t = 0;
  w.f.forEach(([keep, move, lie, phi, z, hands, text, way = text], i) => {
    const nx = w.f[i+1], a = settle(B, lie, phi, w), b = nx && settle(B, nx[2], nx[3], w), n = nx ? Math.max(1, Math.round(Math.max(Math.abs(nx[3] - phi) / 11, Math.abs(nx[4] - z) / 5, lie !== nx[2] ? 6 : 1))) : 0, ha = HANDS[hands], hb = nx && HANDS[nx[5]];
    for (let k = 0; k <= n; k++) { if (k && k === n) break; const e = n ? k / n : 0, m = {t:k ? t + keep + move * k / n : t, phi:nx ? mix(phi, nx[3], e) : phi, z:nx ? mix(z, nx[4], e) : z, pose:b && e ? B.mix(a, b, e) : a, team:null, text:k ? way : text}; B.set(m.pose); m.y = rest(B, m, w.lift || 0); lay(B, m); B.g.updateMatrixWorld(true);
      if (ha) m.team = W.team.map((H, j) => { const arm = [0, 1].map(c => { const p = hand(B, ha[j][c], m.z), q = hb && e ? hand(B, hb[j][c], m.z) : null; if (q) { const far = p.p.distanceTo(q.p); p.p.lerp(q.p, sm(e)); p.n.lerp(q.n, sm(e)).normalize(); p.p.addScaledVector(p.n, -Math.min(6, far * 0.25) * Math.sin(Math.PI * e)); } return H.reach(c, p.p.toArray(), p.n.toArray(), [0, -1, 0]); }); return H.pose({neck:[0, 24, 0], arm, leg:H.legs}); });
      out.push(m); if (!k) out.push({...m, t:t + keep, text:way}); }
    t += keep + move; }); return out;
}

// ---- a glass patient: the lungs, the heart and the bones of this simulator inside the body. uK: 0 the closed part lies at the back, 1 it has moved to the front and is smaller; uBr: the breath
const AIR = {uK:{value:0}, uBr:{value:0}};
const SHUT = `uniform float uK; uniform float uBr;
float shut(vec3 p) { float n = 2.6 * (nS(p * 0.42) - 0.5) + 1.1 * (nS(p * 1.3 + 4.0) - 0.5), low = 0.16 * max(0.0, -p.y - 1.0);
  float a = 1.0 - smoothstep(-1.4, 2.4, p.z + n - low), b = max(smoothstep(1.2, 4.6, p.z + n + 0.4 * low), 0.7 * smoothstep(0.60, 0.74, nS(p * 0.33 + 9.0))); return mix(a, b, uK); }
`;
function inside(B) {
  if (B.inn) return B.inn; const G = B.inn = new THREE.Group(); G.position.set(0, 124, 10.65); B.g.add(G);
  const lung = new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.5, transparent:true}); lung.userData.x3b = 1; lung.onBeforeCompile = sh => { Object.assign(sh.uniforms, AIR);
    sh.vertexShader = 'varying vec3 vLp;\n' + NOISE + SHUT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLp = position; transformed += normal * uBr * (1.0 - shut(position)) * mix(1.15, 0.7, uK);');
    sh.fragmentShader = 'varying vec3 vLp;\n' + sh.fragmentShader.replace('void main() {', NOISE + SHUT + BUMP + `vec2 cells(vec3 p) { vec3 b = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = -1; k <= 1; k++) { vec3 g = vec3(float(i), float(j), float(k)), o = vec3(nH(b + g), nH(b + g + 17.0), nH(b + g + 41.0)), q = g + o - f; float d = dot(q, q); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return sqrt(vec2(d1, d2)); }\n` + 'void main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cS = shut(vLp); vec2 cW = cells(vLp * 0.95); float cE = smoothstep(0.16, 0.02, cW.y - cW.x), cN = nS(vLp * 0.7), cH = 0.07 * smoothstep(0.0, 0.5, cW.y - cW.x);
        diffuseColor.rgb = mix(mix(vec3(0.80, 0.40, 0.37), vec3(0.90, 0.56, 0.51), cN) * (1.0 - 0.30 * cE), mix(vec3(0.17, 0.030, 0.045), vec3(0.27, 0.055, 0.07), cN) * (1.0 - 0.25 * cE), cS); diffuseColor.a = mix(0.80, 0.97, cS);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.62, 0.30, cS);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n normal = bBump(normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), cH);'); }; lung.customProgramCacheKey = () => 'turn lung ' + import.meta.url;
  const own = {lobe:lung}, std = W.R.std; for (const m of S.meshes) { const c = m.userData.cat; if (!['lobe', 'heart', 'aorta', 'vert', 'bone', 'cava', 'trach', 'diaph'].includes(c) || /valve/.test(m.userData.name) || c === 'bone' && !/stern/i.test(m.userData.name)) continue; const o = new THREE.Mesh(m.geometry, own[c] ||= c === 'heart' ? std(0x8f1f22, 0.42) : c === 'aorta' ? std(0xb33a30, 0.45) : c === 'cava' ? std(0x33447f, 0.45) : c === 'diaph' ? std(0x9c3b34, 0.6, {transparent:true, opacity:0.42, depthWrite:false, side:THREE.DoubleSide}) : c === 'trach' ? std(0xd9c4b4, 0.55) : std(0xd8c9a6, 0.7)); o.name = m.userData.name; o.renderOrder = c === 'lobe' ? 2 : c === 'diaph' ? 3 : 1; G.add(o); }
  const pane = B.pane = new THREE.Mesh(B.mesh.geometry, skinMat(THREE, {bed:W.U.bed, heat:W.U.heat, spot:W.U.spot, glass:W.U.glass, wear:'shorts', pane:true})(B.U)); pane.frustumCulled = false; pane.renderOrder = 5; pane.name = 'Glass skin'; pane.userData.ghost = true; B.g.add(pane); return G;
}

// ---- the nerves of the left arm: places with their shares in the turns of the arm
const NERVE = [[1.6, 140, 5.4, 0, 0], [4.4, 136.8, 7.8, 0, 0], [8, 133.6, 9.6, 0.12, 0], [11.8, 130.8, 9.4, 0.45, 0], [15, 126.4, 7.6, 0.9, 0.2], [17, 119, 6.6, 1, 0.5], [19, 110.5, 5.2, 1, 0.8], [20.6, 105.3, 3.9, 1, 1, 0.5], [22.4, 98, 6.6, 1, 1, 1, 0.3], [24.4, 87, 10.4, 1, 1, 1, 0.9], [25.8, 77, 13.2, 1, 1, 1, 1, 1]];
function nerve(B, how) {
  const n = B.nerve ||= [[0.62, 0xffd23e, 1], [1.5, 0xffb020, 0.3]].map(([r, color, opacity], i) => { const m = hose(THREE, {r, n:90, k:10, mat:new THREE.MeshBasicMaterial({color, transparent:true, opacity, depthTest:false, depthWrite:false, toneMapped:false})}); m.renderOrder = 60 - i; B.g.add(m); return m; });
  n.forEach((m, i) => { m.visible = !!how; if (!how) return; m.set(NERVE.map(([x, y, z, p, tu, mm = 0, tf = 0, d = 0]) => B.turn(V3(x, y, z), {p, tu, m:mm, tf, d, c:1}))); m.material.color.set(how === 2 ? (i ? 0xff3a1c : 0xff6a4a) : (i ? 0xffb020 : 0xffd23e)); }); return n[0];
}

let was = 0;
function fit(now) {
  const {camera, renderer} = C.get(), w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight, a = w / h; if (!a || (Math.abs(a - was) < 0.02 && !now)) return; was = a;
  const c = open.w.cam, tan = Math.tan(camera.fov * RAD / 2), foot = Math.min(h * 0.34, line.offsetHeight + 16), k = 1 - foot / h, d = Math.max(c.h / tan / k, c.w / (tan * a)), dir = V3(...c.dir).normalize(), up = V3(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
  C.flyTo(V3(...c.at).addScaledVector(up, -d * tan * foot / h), dir, d, true);
}
function draw(T) {
  const {B, M, w} = open; let i = 0; while (i < M.length - 2 && M[i+1].t <= T) i++; const a = M[i], b = M[i+1] || a, k = b.t > a.t ? Math.min(1, Math.max(0, (T - a.t) / (b.t - a.t))) : 0, s = {phi:mix(a.phi, b.phi, k), z:mix(a.z, b.z, k), y:mix(a.y, b.y, k)}, G = B.gear;
  // each breath lifts the side of the chest that is on top
  const br = Math.max(0, Math.sin(performance.now() / 1000 * 2 * Math.PI / 3.2)), up = s.phi > 90; if (!w.cpr) { B.dent.set(0, 116, up ? -1 : 21, (up ? -0.55 : 0.55) * br * (w.heat ? 0 : 1)); B.wide.value = 420; }
  if (w.air) { const A = w.air; let j = 0; while (j < A.length - 1 && A[j+1][0] <= T) j++; const n = A[j+1]; AIR.uK.value = n ? mix(A[j][1], n[1], sm((T - A[j][0]) / (n[0] - A[j][0]))) : A[j][1]; AIR.uBr.value = br; }
  B.set(k ? B.mix(a.pose, b.pose, k) : a.pose); lay(B, s); if (a.team) W.team.forEach((H, j) => H.set(k ? H.mix(a.team[j], b.team[j], k) : a.team[j]));
  const vis = w.el === 'front' || w.el === 'rear', re = w.f.length > 1 && vis ? (w.el === 'front' ? T > w.turnAt : T < w.turnAt) : w.el === 'rear'; G.front.forEach(o => { o.visible = vis && !re; }); G.rear.forEach(o => { o.visible = vis && re; });
  if (W.x.sheet.visible) { W.x.sheet.position.z = s.z; W.cloth.opacity = 1 - sm(s.phi / 24); }
  if (open.arcs) { const k = Math.max(0, Math.sin(performance.now() / 1000 * 2 * Math.PI / 3.6)); for (const m of open.arcs) m.material.opacity = 0.16 + 0.8 * k * k; }
  if (w.cpr) press(B); B.g.updateMatrixWorld(true); for (const x of G.stick) { const q = skin(B, x.i); x.o.position.copy(q.p); x.o.quaternion.copy(q.q).multiply(x.q); }
  // the hoses from the tube to the ventilator, hanging a little
  const end = B.at('head', G.end), dir = G.out.clone().transformDirection(B.slot('head').matrixWorld); for (const [m, c] of [[G.in, 0], [G.ex, 1]]) { if (!m) continue; const o = G.ex ? (c ? 1.4 : -1.4) : 0, pt = W.R.port(c), out = W.R.port(c, 16), side = V3(0, 0, 1).cross(dir).normalize().multiplyScalar(o), s0 = end.clone().add(side), a1 = s0.clone().addScaledVector(dir, G.ex ? 9 : 6), mid = V3(mix(a1.x, out.x, 0.5), Math.max(4, Math.min(a1.y, out.y) + 3 - (a1.x < -104 ? 14 : 0)), mix(a1.z, out.z, 0.55)); m.set([s0, a1, mid, out, pt]); }
  if (G.cvc) { const nk = p1.set(0, 1.2, 0).applyMatrix4(G.neck.matrixWorld).clone(); G.cvc.set([nk, nk.clone().add(V3(-4, 4, 0)), V3(-88, Math.max(4, nk.y), -30), V3(-108, 6, -52), V3(-118, 30, -62)]);
    const wr = p1.set(0, 1, 0).applyMatrix4(G.wrist.matrixWorld).clone(); G.art.set(s.phi < 135 ? [wr, V3(wr.x + 8, Math.max(2.5, wr.y - 8), -38), V3(20, 1.6, -42), V3(-60, 1.6, -44), V3(-118, 20, -62)] : [wr, V3(wr.x - 6, 2, wr.z + 5), V3(-98, 2, 30), V3(-113, 5, -12), V3(-118, 20, -62)]); }
  if (a.text && line.dataset.t !== a.text) { line.dataset.t = a.text; line.innerHTML = `<span class="sp"><b>${a.text}</b></span>`; }
}
/** Chest compressions on the back: half speed, 5 to 6 cm deep. */
function press(B) {
  const t = performance.now() / 1000 * 2 * Math.PI / 1.1, k = 0.5 - 0.5 * Math.cos(t), H = W.team[0]; B.dent.set(0, 119, -1, 5 * k); B.wide.value = 130; B.g.updateMatrixWorld(true);
  const s = skin(B, open.cprAt ??= B.near([0, 119, -3])), at = s.p.applyMatrix4(B.mesh.matrixWorld), arm = [0, 1].map(c => H.reach(c, [at.x + (c ? -0.8 : 0.8), at.y + (c ? 2.6 : 0.4), at.z], [0, -1, 0], [c ? -1 : 1, 0.4, 0], {hand:[c ? -0.25 : 0.25, 0, 1]})); stand(THREE, H, at.x, -40, 0, 34 + 2.5 * k, 32); H.set(H.pose({neck:[0, 16, 0], arm, leg:H.legs}));
}
/** Hair, brows and eyes are pieces of their own (../head3d.js): they go with the head; under a cap the hair is not drawn. */
function headOf(B, cap) { const h = B.mesh.__head; if (!h) return; const o = B.slot('head'); for (const k of ['hair', 'wisp', 'eye']) { h[k].position.set(h.o[0], h.o[1], h.o[2]).applyQuaternion(o.quaternion).add(o.position); h[k].quaternion.copy(o.quaternion); } if (cap && !h.capped) { h.capped = true; Object.defineProperty(h.hair, 'visible', {get:() => false, set() {}}); } }
const seen = j => open.w.cpr ? j === 0 : !!open.w.f[0][5] && !open.w.hide?.includes(j);
function place(a) { const {B} = open, k = a[0]; if (k === 'w') return V3(a[1], a[2], a[3]).applyMatrix4(W.tilt.matrixWorld); if (k === 't') return W.team[a[1]].at('head', [0, 163, 9]); if (k === 'h' || k === 'b') return B.at(k === 'h' ? 'head' : 'body', a.slice(1)); if (k === 'l') return V3(a[1], a[2], a[3]).applyMatrix4(B.inn.matrixWorld); if (k === 's') return B.point(a.i ??= B.near(a.slice(1))).applyMatrix4(B.mesh.matrixWorld); if (k === 'p') return B.g.localToWorld(open.pads[a[1]].userData.mid.clone()); if (k === 'n') return B.nerve[0].curve.getPointAt(a[1]).applyMatrix4(B.g.matrixWorld); const o = B.gear[a[1]]; return o.curve ? o.curve.getPointAt(a[2]) : (Array.isArray(o) ? o[a[2]] : o).getWorldPosition(V3()); }
/** The screen of a machine that only shows some set values. */
function dial(cv, rows) { const g = cv.getContext('2d'), {width:w, height:h} = cv; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#08131a'; g.fillRect(0, 0, w, h); rows.forEach(([a, b], i) => { const y = h * (i + 0.5) / rows.length; g.fillStyle = '#6fe0c6'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.font = '700 96px system-ui,sans-serif'; g.fillText(a, w * 0.52, y); g.fillStyle = '#cfe0ea'; g.textAlign = 'left'; g.font = '500 44px system-ui,sans-serif'; g.fillText(b, w * 0.56, y + 6); }); }
let t0 = 0, shadeAt = 0, scrAt = 0;
function frame(t) {
  if (!open) return; if (window.__turn.hold == null) open.T += Math.min(0.1, (t - t0) / 1000); else open.T = window.__turn.hold; t0 = t; fit(); if (open.long && open.T > open.long) open.T = 0;
  draw(open.T); headOf(open.B); W.team.forEach((H, j) => seen(j) && headOf(H, true)); if (open.long && t - shadeAt > 140) { shadeAt = t; W.R.SH.from(open.B.cloud(11)); } if (t - scrAt > (open.w.dial ? 1e4 : 160) || !scrAt) { scrAt = t; if (open.w.dial) dial(W.cv, open.w.dial); else drawVent(W.cv); W.tex.needsUpdate = true; }
  N.begin(); for (const x of open.tags) { const s = C.project(place(x.a)), now = open.T >= x.from && open.T <= x.till; if (x.till < 1e9 || x.from) x.e.style.display = now ? '' : 'none'; if (!s.behind && now) N.add(x.e, s.x, s.y, {pri:x.pri, to:x.to}); } N.end(); requestAnimationFrame(frame);
}
async function show(word) {
  close(); const w = WORDS[word], stage = document.getElementById('stage'); if (!w) return false; const me = show.me = {}; if (!W) await (building ||= build()); if (show.me !== me) return false;
  if (!layer) { layer = document.createElement('div'); layer.className = 'dvLab'; layer.id = 'turntags'; stage.append(layer); line = document.createElement('div'); line.className = 'dvCap'; line.id = 'turnline'; stage.append(line); N = names(layer); }
  const {scene, controls} = C.get(), B = W.patient(w.who || 'man'), U = W.U; scene.add(W.g); B.g.visible = true; for (const m of B.gear.free) m.visible = true;
  open = {w, B, T:0, M:null, long:0, saved:{iso:S.iso, far:controls.maxDistance, dev:S.layer.dev}, tags:[]}; for (const k in W.x) W.x[k].visible = !!w.x?.includes(k); W.gel.visible = !w.bare && !W.x.pads.visible && !W.x.pillow.visible; W.x.sheet.position.z = 0; W.cloth.opacity = 1; W.x.stool.position.set(-37, FLOOR + 30, -44); W.R.bed.visible = !w.bare; W.R.g.visible = !w.bare;
  W.team.forEach((H, j) => { H.g.visible = seen(j); const [x, z, yaw, lean] = POST[j]; stand(THREE, H, x, z, yaw, lean); }); U.heat.value = w.heat || 0; U.spot.value.set(...(w.spot || [0, 0, 0, 0])); U.bed.value.set(0, 1, 0, w.x?.includes('pads') || w.x?.includes('pillow') ? -1e4 : 0); W.tilt.rotation.z = 0; W.g.updateMatrixWorld(true);
  open.M = bake(w, B); if (w.f.length > 1) { open.long = open.M[open.M.length - 1].t + 2; const i = w.f.findIndex(f => f[2] === 'side'); w.turnAt = i < 0 ? (w.el === 'front' ? 1e9 : -1) : w.f.slice(0, i).reduce((s, f) => s + f[0] + f[1], 0) + w.f[i][0] * 0.6; }
  if (w.air) inside(B); U.glass.value = w.air ? (w.shock ? 2 : 1) : 0; if (B.inn) { B.inn.visible = B.pane.visible = !!w.air; for (const o of B.inn.children) o.visible = (!w.shock || o.renderOrder < 2) && !(w.open && /stern/i.test(o.name)); }
  line.dataset.t = ''; line.innerHTML = `<span class="sp"><b>${w.f[0][6] || w.c}</b></span>`; line.classList.add('on'); layer.innerHTML = ''; draw(0); W.R.SH.from(B.cloud(9)); if (w.tilt) { const a = -w.tilt * RAD; W.tilt.rotation.z = a; U.bed.value.set(-Math.sin(a), Math.cos(a), 0, 0); W.g.updateMatrixWorld(true); draw(0); }
  nerve(B, w.nerve); if (w.shock) { open.pads = w.shock.map(x => padOn(B, x, W.R)); open.wires = open.pads.map((p, i) => { const h = hose(THREE, {r:0.24, n:60, k:7, mat:W.R.std(i ? 0x2c3a46 : 0x2c3a46, 0.45), ring:0}); W.R.g.add(h); const a = B.g.localToWorld(p.userData.end.clone()), d = p.userData.down.clone().transformDirection(B.g.matrixWorld); h.set([a, a.clone().addScaledVector(d, 5).add(V3(0, 1, 0)), V3(a.x + 16, 2.4, i ? -26 : 34), V3(a.x + 34, 1.4, i ? -44 : 42), V3(a.x + 40, -16, i ? -56 : 54)]); return h; });
    // the way of the current: from pad to pad, through the heart
    const [a, b] = open.pads.map(p => p.userData.in), c = B.inn.position.clone().add(V3(2, -4, 6)); open.arcs = [[0, 0], [3, 0], [-3, 0], [1.5, 2.6], [-1.5, 2.6], [1.5, -2.6], [-1.5, -2.6]].map(([y, z]) => { const m = hose(THREE, {r:0.17, n:60, k:6, ring:0, mat:new THREE.MeshBasicMaterial({color:0xffe27a, transparent:true, opacity:0.2, depthWrite:false, toneMapped:false})}), o = V3(0, y, z); m.renderOrder = 4; m.userData.ghost = true; B.g.add(m); m.set([a.clone().addScaledVector(o, 0.55), a.clone().lerp(c, 0.5).addScaledVector(o, 1.5), c.clone().addScaledVector(o, 1.1), c.clone().lerp(b, 0.5).addScaledVector(o, 1.5), b.clone().addScaledVector(o, 0.55)]); return m; }); }
  open.tags = (w.at || []).map(([t, a, to, from = 0, till = 1e9], i) => { const e = document.createElement('div'); e.className = 'lbl'; e.textContent = t; layer.append(e); return {e, a, to, from, till, pri:i * 0.01}; });
  S.layer.dev = false; S.iso = new Set(['none']); C.applyVis(); controls.maxDistance = 620; document.body.classList.add('lgbest'); shadeAt = scrAt = 0; was = 0; fit(true); t0 = performance.now(); requestAnimationFrame(frame); return true;
}
function close() {
  show.me = null; if (!open) return; const o = open; open = null; o.B.g.visible = false; for (const p of [...o.pads || [], ...o.arcs || []]) o.B.g.remove(p); for (const h of o.wires || []) W.R.g.remove(h); nerve(o.B, 0); for (const m of o.B.gear.free) m.visible = false; W.g.parent?.remove(W.g); S.layer.dev = o.saved.dev; S.iso = o.saved.iso; C.get().controls.maxDistance = o.saved.far; C.applyVis(); layer.innerHTML = ''; line.classList.remove('on'); document.body.classList.remove('lgbest');
}
window.__turn = {show, close, on:() => !!open, words:Object.keys(WORDS), get W() { return W; }};
