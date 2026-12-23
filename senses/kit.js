// Skin, eyes, ears, nose and throat simulator: geometry and material kit shared by the five models (models.js).
// Everything is built from numbers, so any shape can be redrawn when the disease state changes.
import * as THREE from '../surgery/three.module.min.js';
export {THREE};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const col = c => new THREE.Color(c);
// a repeatable random stream, so every visit draws the same cells and vessels
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), w = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), w); };
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .3 + noise(x * 4.3, y * 4.3 + 3) * .15;

export const mat = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({color: col(c), roughness: .48, metalness: 0, clearcoat: .25, clearcoatRoughness: .35, side: THREE.DoubleSide}, o));
export const glass = (c, op, o = {}) => mat(c, Object.assign({transparent: true, opacity: op, depthWrite: false, roughness: .12, clearcoat: 1, clearcoatRoughness: .08}, o));

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const redraw = s => { g.clearRect(0, 0, w, h); draw(g, w, h, s); t.needsUpdate = true; };
  return {t, redraw};
}
export const setPos = (geo, fn) => { const p = geo.attributes.position, b = geo.userData.base || (geo.userData.base = p.array.slice()); const v = V();
  for (let i = 0; i < p.count; i++) { v.set(b[i * 3], b[i * 3 + 1], b[i * 3 + 2]); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); } p.needsUpdate = true; geo.computeVertexNormals(); };

// a solid of revolution around the z axis from a closed outline [[r, z], ...]. Only the half with y < 0 is made, and the
// flat cut faces (y = 0) are filled in, so the model is a clean section. `redo(outline)` reshapes it.
export function halfSolid(outline, m, face, seg = 48) {
  const g = new THREE.Group(), skin = new THREE.Mesh(new THREE.BufferGeometry(), m), cap = new THREE.Mesh(new THREE.BufferGeometry(), face || m); g.add(skin, cap); g.userData = {skin, cap};
  g.redo = pts => {
    const n = pts.length, P = [], I = [];
    for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg, c = Math.cos(a), s = Math.sin(a); for (const [r, z] of pts) P.push(r * c, -r * s, z); }
    for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; I.push(a, c, b, b, c, d); }
    skin.geometry.dispose(); const q = skin.geometry = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals();
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), a = new THREE.ShapeGeometry(sh), p = a.attributes.position, K = [], X = [], m0 = p.count;
    for (const sg of [1, -1]) for (let i = 0; i < m0; i++) K.push(sg * p.getX(i), .004, p.getY(i)); for (const o of [0, m0]) for (const k of a.index.array) X.push(k + o);
    cap.geometry.dispose(); const c = cap.geometry = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(K, 3)); c.setIndex(X); c.computeVertexNormals();
  };
  g.redo(outline); return g;
}
// tube along points with a radius function; `arc` [from, to] in radians makes an open trough
export function tube(pts, rad, m, o = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'), n = o.n || 60, k = o.k || 14, [a0, a1] = o.arc || [0, Math.PI * 2], P = [], I = [], U = [], up = o.up || V(0, 0, 1), r = typeof rad === 'function' ? rad : () => rad;
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), T = c.getTangentAt(t), B = V().crossVectors(T, up); if (B.lengthSq() < 1e-5) B.set(1, 0, 0); B.normalize(); const N = V().crossVectors(B, T).normalize();
    for (let j = 0; j <= k; j++) { const a = lerp(a0, a1, j / k), R = r(t, a); P.push(p.x + (B.x * Math.cos(a) + N.x * Math.sin(a)) * R, p.y + (B.y * Math.cos(a) + N.y * Math.sin(a)) * R, p.z + (B.z * Math.cos(a) + N.z * Math.sin(a)) * R); U.push(t, j / k); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const M = new THREE.Mesh(g, m); M.userData.curve = c; return M;
}
export const ball = (r, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d = 32) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, d, Math.round(d * .7)), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
// a flat plate with thickness from an outline and holes
export function slab(outline, holes, depth, m, o = {}) {
  const s = new THREE.Shape(outline.map(p => new THREE.Vector2(...p))); for (const h of holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))));
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: !!o.bev, bevelSize: o.bev || 0, bevelThickness: o.bev || 0, bevelSegments: 2, curveSegments: 6}); const M = new THREE.Mesh(g, m); M.position.z = o.z ?? -depth; return M;
}
// many small copies: cells, grains, beads. set(i, x, y, z, scale) then done(n)
export function many(geo, m, n) { const I = new THREE.InstancedMesh(geo, m, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V(), p = V(); I.count = 0; I.frustumCulled = false;
  I.put = (i, x, y, z, k = 1, ky) => { p.set(x, y, z); s.set(k, ky ?? k, k); M.compose(p, q, s); I.setMatrixAt(i, M); }; I.done = c => { I.count = c; I.instanceMatrix.needsUpdate = true; }; return I; }
export const smoothPts = (pts, n = 80, closed = true) => new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), closed, 'centripetal').getPoints(n).map(p => [p.x, p.y]);

// tools that appear in treatment steps
export function needle(len = 5) { const g = new THREE.Group(), st = mat('#dfe6ea', {metalness: .85, roughness: .22}), pl = glass('#dff2fa', .4); const c = (r, h, y, m, r2) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, 20), m); o.position.y = y; g.add(o); return o; };
  c(.035, len, len / 2, st, .035); c(.16, .5, len + .2, mat('#3a9ad0')); c(.42, 3.4, len + 2.1, pl); const liq = c(.36, 2.2, len + 1.6, mat('#f1d58a', {transparent: true, opacity: .85})); c(.08, 2, len + 4.2, mat('#e8eef0')); c(.42, .12, len + 5.2, mat('#e8eef0')); c(.7, .12, len + 3.85, mat('#e8eef0')); g.userData.liq = liq; return g; }
export const aim = (o, tip, from) => { const d = V(...from).sub(V(...tip)).normalize(); o.position.set(...tip); o.quaternion.setFromUnitVectors(V(0, 1, 0), d); return o; };
export function drop(c = '#9fdcff') { const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16; p.push(new THREE.Vector2(.32 * Math.sin(Math.PI * t) * (1 - t * .55), -.32 + t * .95)); } return new THREE.Mesh(new THREE.LatheGeometry(p, 20), glass(c, .75)); }
