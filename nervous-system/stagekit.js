// Small 3D building kit shared by stage3d.js (the case on the body) and stagemag.js (the magnified view).
// Smooth, wet-looking tissue: every lump is an indexed sphere pushed out by layered noise, so nothing looks faceted.
import {THREE} from './core.js?v=383';
export const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ez = u => (u = cl(u), u * u * (3 - 2 * u)), mix = (a, b, k) => a + (b - a) * k;
export const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = ez(x - i), v = ez(y - j), w = ez(z - k); let r = 0;
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) r += hash(i + a, j + b, k + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
  return r;
}
// wet tissue. o: op opacity, r roughness, em glow, cc clearcoat, side, clip planes, bump (micro relief)
let bumpTex = null;
function bump() {
  if (bumpTex) return bumpTex; const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, b = j / n * TAU, p = [Math.cos(a) * 2.4 + 5, Math.sin(a) * 2.4 + Math.cos(b) * 2.4 + 5, Math.sin(b) * 2.4 + 5];
    const v = 255 * (.6 * noise(p[0] * 1.6, p[1] * 1.6, p[2] * 1.6) + .4 * noise(p[0] * 4, p[1] * 4, p[2] * 4)), k = (j * n + i) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0); bumpTex = new THREE.CanvasTexture(c); bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping; bumpTex.repeat.set(3, 3); bumpTex.userData.keep = 1; return bumpTex;
}
export function mat(col, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({color:col, roughness:o.r ?? 0.42, metalness:o.metal ?? 0, clearcoat:o.cc ?? 0.55, clearcoatRoughness:0.35, transparent:(o.op ?? 1) < 1 || !!o.fade, opacity:o.op ?? 1, side:o.side ?? THREE.FrontSide,
    emissive:o.em ? (o.emc ?? col) : 0, emissiveIntensity:o.em ?? 0, vertexColors:!!o.vc, depthWrite:o.dw ?? (o.op ?? 1) > 0.6});
  if (o.bump !== 0) { m.bumpMap = bump(); m.bumpScale = o.bump ?? 1.2; }
  if (o.map) m.map = o.map; if (o.clip) m.clippingPlanes = o.clip; return m;
}
export const mesh = (g, m, p, par, ro) => { const q = new THREE.Mesh(g, m); if (p) q.position.copy(p); if (ro) q.renderOrder = ro; if (par) par.add(q); return q; };
// smooth lump. amp: how uneven, f: size of the bumps
export function blobGeo(seed = 1, amp = 0.25, f = 1.7, seg = 40) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position, s = seed * 7.31;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + amp * (1.5 * (noise(x * f + s, y * f + s, z * f + s) - 0.5) + 0.6 * (noise(x * f * 2.6 + s, y * f * 2.6, z * f * 2.6) - 0.5)); p.setXYZ(i, x * k, y * k, z * k); }
  smooth(g); return g;
}
function smooth(g) {   // normals averaged over vertices that share a place (sphere seam, poles, tube seams)
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map();
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); (m.get(k) || m.set(k, []).get(k)).push(i); }
  for (const a of m.values()) if (a.length > 1) { let x = 0, y = 0, z = 0; for (const i of a) { x += n.getX(i); y += n.getY(i); z += n.getZ(i); } const l = Math.hypot(x, y, z) || 1; for (const i of a) n.setXYZ(i, x / l, y / l, z / l); }
}
export const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(p[0], p[1], p[2])), false, 'centripetal', 0.4);
// tube with a radius that may change along its length (r: number or u => number)
export function tubeGeo(c, r, seg = 80, rs = 12, colors) {
  const rf = typeof r === 'function' ? r : () => r, g = new THREE.TubeGeometry(c, seg, 1, rs, false), p = g.attributes.position, v = V(0, 0, 0), o = V(0, 0, 0);
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, o); const k = rf(i / seg); for (let j = 0; j <= rs; j++) { const q = i * (rs + 1) + j; v.fromBufferAttribute(p, q).sub(o).multiplyScalar(k).add(o); p.setXYZ(q, v.x, v.y, v.z); } }
  if (colors) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  g.userData = {seg, rs}; return g;
}
export const tube = (pts, r, m, par, seg, rs) => mesh(tubeGeo(pts.getPointAt ? pts : curve(pts), r, seg, rs), m, null, par);
export function paintTube(g, fn) { const a = g.attributes.color, {seg, rs} = g.userData; for (let i = 0; i <= seg; i++) { const c = fn(i / seg); for (let j = 0; j <= rs; j++) a.setXYZ(i * (rs + 1) + j, c[0], c[1], c[2]); } a.needsUpdate = true; }
export const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const lerp3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
// many copies of one small shape; set(i, position, scale, quaternion)
const DM = new THREE.Object3D(), HID = V(0, 1e5, 0);
export function many(geo, m, n, par) {
  const q = new THREE.InstancedMesh(geo, m, n); q.frustumCulled = false; par && par.add(q);
  return {mesh:q, n, set:(i, p, s = 1, rot) => { DM.position.copy(s ? p : HID); DM.scale.setScalar(s || 1e-4); if (rot) DM.quaternion.copy(rot); else DM.quaternion.identity(); DM.updateMatrix(); q.setMatrixAt(i, DM.matrix); }, done:() => { q.instanceMatrix.needsUpdate = true; }};
}
let glowT = null;
export function glowTex() { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glowT = new THREE.CanvasTexture(c); glowT.userData.keep = 1; return glowT; }
export function glow(col, s, par, dt = true) { const q = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(), color:col, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending, depthWrite:false, depthTest:dt})); q.scale.setScalar(s); par && par.add(q); return q; }
// an antibody: a small Y
export function abGeo() { const a = []; const add = (x0, y0, x1, y1) => { const c = new THREE.CylinderGeometry(0.075, 0.075, Math.hypot(x1 - x0, y1 - y0), 7); c.rotateZ(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); c.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); a.push(c); }; add(0, -0.5, 0, 0); add(0, 0, -0.32, 0.42); add(0, 0, 0.32, 0.42); return merge(a); }
export function merge(list) {
  const P = [], N = [], U2 = [], I = []; let o = 0;
  for (const g of list) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); if (g.attributes.uv) U2.push(...g.attributes.uv.array); else U2.push(...new Array(g.attributes.position.count * 2).fill(0));
    if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < g.attributes.position.count; i++) I.push(i + o); o += g.attributes.position.count; g.dispose(); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); r.setIndex(I); return r;
}
export function drop(g) { if (!g) return; g.parent && g.parent.remove(g); g.traverse(o => { if (o.userData.shared) return; o.geometry && o.geometry.dispose(); const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { for (const k of ['map', 'bumpMap']) if (m[k] && !m[k].userData.keep) m[k].dispose(); m.dispose(); } o.isInstancedMesh && o.dispose(); }); }
export {THREE};
