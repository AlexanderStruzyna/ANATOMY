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

// ---------- real meshes and living tissue ----------
// The real surfaces (face, skull, teeth, body, ear) come packed in ./m/<name>.mpk; ./m/parts.json lists the parts of each pack.
// Every vertex carries its baked shading (`ao`: how much surrounding tissue shades it), some also a painted color.
import {unpackMesh} from '../surgery/meshpack.js';
const PV = 600, PK = {}; let IDX = null;
export function pack(name, onP) {
  return PK[name] || (PK[name] = (async () => {
    IDX = IDX || fetch('./m/parts.json?v=' + PV).then(r => r.json()); const meta = (await IDX)[name], buf = await unpackMesh('./m/' + name + '.mpk?v=' + PV, onP), out = {}; let off = 0; const lin = x => x < .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4);
    for (const m of meta) { const q = new Uint16Array(buf, off, m.v * 3); off += m.v * 6; const ix = new Uint16Array(buf, off, m.t * 3); off += m.t * 6; const at = new Uint8Array(buf, off, m.v * m.a); off += m.v * m.a; if (off % 2) off++;
      const P = new Float32Array(m.v * 3), A = new Float32Array(m.v), C = m.a >= 4 ? new Float32Array(m.v * 3) : null; for (let i = 0; i < m.v; i++) { for (let j = 0; j < 3; j++) { P[i * 3 + j] = m.lo[j] + q[i * 3 + j] * (m.hi[j] - m.lo[j]) / 65535; if (C) C[i * 3 + j] = lin(at[i * m.a + 1 + j] / 255); } A[i] = at[i * m.a] / 255; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1)); if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(ix.slice(), 1)); g.computeVertexNormals(); g.computeBoundingSphere(); out[m.n] = g; }
    return out; })());
}
// A surface that looks like tissue instead of plastic: mottled color, fine bumps, a soft glow at grazing angles (light that
// passes through thin tissue) and the baked shading. Options: mot (how blotchy, 0-1), tint (color of the blotches), scale (blotch
// size), bump, sss (glow color), ao (the mesh has baked shading), fib ([x, y, z] direction of fibers, for muscle).
const TN = `float th(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float tn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(th(i), th(i + vec3(1,0,0)), f.x), mix(th(i + vec3(0,1,0)), th(i + vec3(1,1,0)), f.x), f.y), mix(mix(th(i + vec3(0,0,1)), th(i + vec3(1,0,1)), f.x), mix(th(i + vec3(0,1,1)), th(i + vec3(1,1,1)), f.x), f.y), f.z); }
float tf(vec3 p){ return tn(p) * .55 + tn(p * 2.3 + 7.) * .3 + tn(p * 5.1 + 3.) * .15; }
vec3 tbump(vec3 sp, vec3 n, float h){ vec3 sx = dFdx(sp), sy = dFdy(sp), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * n - g); }`;
export function tissue(c, o = {}) {
  const {mot = .22, tint = '#7a2a22', scale = 1, bump = .35, sss = '#000000', ao = false, fib = null, hook = null, p0 = false, det = null, detS = 1, detK = .5, detB = 1, ...rest} = o, m = mat(c, rest);
  const U = m.userData.U = {uTS: {value: scale}, uTM: {value: mot}, uTT: {value: col(tint)}, uTB: {value: bump}, uTR: {value: col(sss)}, uTF: {value: V(...(fib || [0, 0, 0]))}, ...(det ? {uDet: {value: det}, uDS: {value: detS}, uDK: {value: detK}, uDB: {value: detB}} : {}), ...(hook ? hook.uniforms : {})}; if (det) m.defines = {...m.defines, TDET: 1}; m.defines = {...m.defines, ...(ao ? {TAO: 1} : {}), ...(fib ? {TFIB: 1} : {})};
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP;\n#ifdef TDET\nvarying vec3 vTN;\n#endif\n#ifdef TAO\nattribute float ao; varying float vAo;\n#endif\n#ifdef TP0\nattribute vec3 p0;\n#endif' + (hook && hook.vpars || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef TP0\nvTP = p0;\n#else\nvTP = position;\n#endif\n#ifdef TAO\nvAo = ao;\n#endif\n#ifdef TDET\nvTN = normal;\n#endif\n' + (hook && hook.vert || ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; uniform float uTS, uTM, uTB; uniform vec3 uTT, uTR, uTF;\n#ifdef TDET\nvarying vec3 vTN; uniform sampler2D uDet; uniform float uDS, uDK, uDB;\n#endif\n#ifdef TAO\nvarying float vAo;\n#endif\n#ifdef TDET\n#define uDBv uDB\n#else\n#define uDBv 0.\n#endif\n' + TN + (hook ? hook.pars : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
  float tH = tf(vTP * uTS); float tD = 0., tDb = 0.; float tFw = length(fwidth(vTP * uTS));
  #ifdef TDET
  { vec3 w = abs(vTN); w *= w; w /= (w.x + w.y + w.z + 1e-5); vec3 q = vTP * uDS; tD = texture2D(uDet, q.zy).r * w.x + texture2D(uDet, q.xz).r * w.y + texture2D(uDet, q.xy).r * w.z - .5; diffuseColor.rgb *= 1. + tD * uDK; tDb = tD * smoothstep(.3, 1.2, length(fwidth(q)) * 512.); }
  #endif
  #ifdef TFIB
  { vec3 q = vTP * uTS; float along = dot(q, uTF); vec3 ac = q - uTF * along; float f = tn(ac * 9. + along * .25); tH = mix(tH, f, .7); }
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uTT * 1.6, smoothstep(.32, .72, tH) * uTM);
  ${hook ? hook.color : ''}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  if (uTB > 0.) normal = tbump(-vViewPosition, normal, (tH * (1. - smoothstep(.012, .05, tFw)) + tn(vTP * uTS * 9.) * .35 * (1. - smoothstep(.004, .015, tFw))) * uTB * .25 + tDb * uDBv);')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
  float tA = 1.;
  #ifdef TAO
  tA = vAo;
  #endif
  reflectedLight.indirectDiffuse *= tA; reflectedLight.directDiffuse *= mix(1., tA, .6); reflectedLight.indirectSpecular *= tA * tA; reflectedLight.directSpecular *= mix(1., tA, .7);
  reflectedLight.indirectDiffuse += uTR * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.2) * (.35 + .65 * tA);
  #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect *= tA; clearcoatSpecularIndirect *= tA * tA;
  #endif`);
  };
  m.customProgramCacheKey = () => 'tis' + (det ? 'd' : '') + (ao ? 1 : 0) + (fib ? 1 : 0) + (o.p0 ? 1 : 0) + (hook ? hook.key : ''); if (p0) m.defines.TP0 = 1; return m;
}
export const mesh = (g, m, n) => { const o = new THREE.Mesh(g, m); if (n) o.userData.name = n; return o; };
// critically damped follower, for motion that settles without a jerk
export const ease = (cur, to, dt, k = 6) => cur + (to - cur) * (1 - Math.exp(-dt * k));
// Skin with up to 6 painted patches (redness, bruises, pus): m.spot(i, [x, y, z], radius, color, strength). With `head: 1` it also
// paints the lips, eyebrows and short scalp hair of the real head (head coordinates, see head()).
// GLSL that paints lips and eyebrows; expects `p` (head coordinates), `ax` = abs(p.x) and HAIRC (a vec3)
export const FACEP = `    float lw = 1. - pow(ax / 2.75, 2.), ly = p.y + 5.05 + .1 * ax, lip = step(0., lw) * smoothstep(.0, .12, lw) * (1. - smoothstep(.55 * lw + .12, .8 * lw + .2, ly > 0. ? ly * 1.25 : -ly)) * step(2.6, p.z); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.62, .26, .25), diffuseColor.rgb * vec3(1.05, .6, .62), .55) * (.85 + .3 * tn(p * 9.)), lip * .7);
    float by = 2.95 + .38 * sin(clamp((ax - .9) / 4.3, 0., 1.) * 3.1416) - .1 * max(0., ax - 3.6), bw = .34 * smoothstep(.8, 1.5, ax) * (1. - smoothstep(4.4, 5.3, ax)); float brow = (1. - smoothstep(bw * .5, bw, abs(p.y - by))) * step(.001, bw) * step(1.5, p.z) * smoothstep(.3, .55, tn(vec3(p.x * 16. + p.y * 9., p.y * 4., p.z * 3.)));
    diffuseColor.rgb = mix(diffuseColor.rgb, HAIRC * (.55 + .9 * tn(vec3(p.x * 9., p.y * 2.2, p.z * 9.))), brow * .9);
`;
// A picture from senses/tex/ (real photographs prepared as textures). Returns at once; the picture arrives a moment later.
const TEX = {};
export function tex(name, o = {}) { const k = name + (o.srgb ? 's' : ''); if (TEX[k]) return TEX[k]; const t = TEX[k] = new THREE.TextureLoader().load(new URL('./tex/' + name + '?v=1', import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
// A texture from an image that is already loaded, so the first frame is never black.
export function texI(im, srgb = true) { const t = new THREE.Texture(im); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
export const img = name => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = new URL('./tex/' + name + '?v=1', import.meta.url).href; });
// Recompute normals and then soften them over neighboring vertices: scanned skin is dense and slightly noisy, and raw
// normals sparkle under side light.
export function smoothN(g, it = 3) {
  g.computeVertexNormals(); const N = g.attributes.normal, n = N.count, ix = g.index && g.index.array; if (!ix) return; let A = g.userData.adj;
  if (!A) { const c = new Uint32Array(n + 1); for (let i = 0; i < ix.length; i++) c[ix[i] + 1] += 2; for (let i = 0; i < n; i++) c[i + 1] += c[i]; const f = c.slice(0, n), L = new Uint32Array(ix.length * 2); for (let i = 0; i < ix.length; i += 3) for (let j = 0; j < 3; j++) { const a = ix[i + j]; L[f[a]++] = ix[i + (j + 1) % 3]; L[f[a]++] = ix[i + (j + 2) % 3]; } A = g.userData.adj = {c, L}; }
  let a = N.array, b = new Float32Array(a.length); const {c, L} = A;
  for (let k = 0; k < it; k++) { for (let i = 0; i < n; i++) { let x = a[i * 3] * 2, y = a[i * 3 + 1] * 2, z = a[i * 3 + 2] * 2; for (let j = c[i]; j < c[i + 1]; j++) { const q = L[j] * 3; x += a[q]; y += a[q + 1]; z += a[q + 2]; } const l = Math.hypot(x, y, z) || 1; b[i * 3] = x / l; b[i * 3 + 1] = y / l; b[i * 3 + 2] = z / l; } const t = a; a = b; b = t; }
  if (a !== N.array) N.array.set(a); N.needsUpdate = true;
}
export function skinM(c, o = {}) {
  const S = Array.from({length: 6}, () => new THREE.Vector4(0, 0, 0, 1)), K = Array.from({length: 6}, () => new THREE.Vector4(1, 0, 0, 0)), {head: hd = 0, ...rest} = o, uHd = {value: new THREE.Vector4(.1, .065, .045, hd ? 1 : 0)};
  const m = tissue(c, {mot: .14, tint: '#b0604f', scale: .9, bump: .12, sss: '#55180e', roughness: .6, clearcoat: .06, ao: true, det: tex('skin.jpg'), detS: .55, detK: .5, detB: 0, ...rest, hook: {key: 'sk' + hd, uniforms: {uSp: {value: S}, uSk: {value: K}, uHd}, pars: 'uniform vec4 uSp[6], uSk[6], uHd;\n#define HAIRC uHd.rgb\n', color: `${hd ? `{ vec3 p = vTP; float ax = abs(p.x);
${FACEP}
    float hl = 8.4 - smoothstep(4.6, 1.2, p.z) * 4.4 - smoothstep(-3., -10., p.z) * 6.5 + (tn(p * 1.6) - .5) * .5; float ear = 1. - smoothstep(1.6, 2.6, distance(p, vec3(-7.6 * sign(p.x) * -1., 1.2, -1.4)) * .55); float hair = smoothstep(hl, hl + .5, p.y) * (1. - ear) * uHd.w;
    vec3 hc = uHd.rgb * (.55 + .9 * tn(vec3(p.x * 9., p.y * 2.2, p.z * 9.))); diffuseColor.rgb = mix(diffuseColor.rgb, hc, hair * .94); }` : ''}
  if (!gl_FrontFacing) diffuseColor.rgb = vec3(.74, .33, .31) * (.8 + .4 * tH);
  for (int i = 0; i < 6; i++) { if (uSk[i].a > 0.) { float d = distance(vTP, uSp[i].xyz) / uSp[i].w + (tH - .5) * .45; diffuseColor.rgb = mix(diffuseColor.rgb, uSk[i].rgb, uSk[i].a * (1. - smoothstep(.4, 1., d))); } }`}});
  m.spot = (i, p, r, c2, a) => { S[i].set(p[0], p[1], p[2], r); const q = col(c2); K[i].set(q.r, q.g, q.b, a); }; m.hair = (c2, on = 1) => { const q = col(c2); uHd.value.set(q.r, q.g, q.b, on); }; return m;
}
// An eyeball that looks out along +z: white with fine vessels, a textured iris, a black pupil and a clear cornea.
export function eyeball(r = 1.3, iris = '#5d4630') {
  const g = new THREE.Group(), q = rng(11), T = canvasTex(256, 256, (c, w) => { const C = w / 2, b = c.createRadialGradient(C, C, 8, C, C, C); const k = col(iris), h = x => '#' + x.getHexString(); b.addColorStop(0, h(k.clone().lerp(col('#d9a860'), .35))); b.addColorStop(.55, h(k)); b.addColorStop(.9, h(k.clone().multiplyScalar(.55))); b.addColorStop(1, '#1c1410'); c.fillStyle = b; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const a = q() * 6.283, r0 = C * (.2 + q() * .2), r1 = C * (.6 + q() * .38); c.strokeStyle = q() < .5 ? `rgba(255,236,200,${.05 + q() * .14})` : `rgba(20,10,5,${.08 + q() * .16})`; c.lineWidth = .6 + q() * 1.6; c.beginPath(); c.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); c.lineTo(C + Math.cos(a + (q() - .5) * .1) * r1, C + Math.sin(a) * r1); c.stroke(); } }); T.redraw();
  const sc = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28, 0, 6.2832, .475, Math.PI - .475).rotateX(Math.PI / 2), tissue('#f3eee6', {mot: .5, tint: '#d98a80', scale: 2.4 / r, bump: 0, roughness: .22, clearcoat: 1, clearcoatRoughness: .1})), ir = new THREE.Mesh(new THREE.CircleGeometry(r * .47, 40), mat('#fff', {map: T.t, roughness: .5, clearcoat: 0})), pu = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({color: '#040404'})), co = new THREE.Mesh(new THREE.SphereGeometry(r * .62, 36, 14, 0, 6.2832, 0, .86), glass('#ffffff', .16, {roughness: .03}));
  ir.position.z = r * .872; pu.position.z = r * .878; pu.scale.setScalar(r * .17); co.rotation.x = Math.PI / 2; co.position.z = r * .47; g.add(sc, ir, pu, co); g.userData = {sclera: sc, iris: ir, pupil: pu, cornea: co, r}; return g;
}
// The real head (BodyParts3D skin surface): x to the person's left, y up, z forward, in cm, eyes at (±3.06, 1.0, 1.6).
// Returns the group, the skin material and the geometry (a private copy with `own`, for models that reshape it).
export const EYE = [[-3.06, 1.0, 1.6], [3.06, 1.0, 1.6]];
export async function head(o = {}) {
  const P = await pack('face', o.onP), geo = o.own ? P.face.clone() : P.face, m = skinM(o.skin || '#c99a7a', {head: 1, ...(o.mat || {})}), g = new THREE.Group(), sk = mesh(geo, m, 'Skin'); g.add(sk); if (!geo.userData.adj) smoothN(geo);
  const eyes = EYE.map((c, i) => { const e = eyeball(1.29, o.iris); e.position.set(...c); e.userData.name = i ? 'Left eye' : 'Right eye'; g.add(e); return e; }); return {g, m, geo, sk, eyes, P};
}
