// wear3d.js: what is put on or into the patient from outside: a tourniquet with its windlass, a pelvic binder and a bone needle.
// A band follows the skin: the outline of the body is cut at the height of the band and pulled taut over hollows, as a belt does. Shapes are in cm, in the space of the body.
import * as THREE from './three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, NA = 160, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const cache = {}, plain = m => { m.traverse(o => { o.userData.look = 'none'; if (!o.renderOrder) o.renderOrder = 3; }); return m; };      // none of this is tissue (real3d.js)
const plastic = (name, color, o = {}) => cache[name] ||= Object.assign(new THREE.MeshPhysicalMaterial({color, roughness:0.38, clearcoat:0.35, clearcoatRoughness:0.3, ...o}), {name});
// woven strap: ribs along it, threads across, a seam beside each edge. uv in cm, h: its height
function web(name, color, h, seam) {
  if (cache[name]) return cache[name];
  const m = new THREE.MeshStandardMaterial({color, roughness:0.86, side:THREE.DoubleSide}); m.name = name; m.defines = {USE_UV:''};
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat wH;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 q = vUv*vec2(5.0, 9.0); float row = floor(q.y), f = fract(q.y) - 0.5, a = 0.5 + 0.5*cos(6.2832*(q.x + 0.5*row)), fine = 1.0 - smoothstep(0.25, 0.8, max(fwidth(q.x), fwidth(q.y)));
  wH = (1.0 - 4.0*f*f)*(0.55 + 0.45*a)*fine; diffuseColor.rgb *= mix(0.80, 0.62 + 0.42*wH, fine);
  float e = abs(abs(vUv.y) - ${(h / 2 - 0.3).toFixed(3)}), st = (1.0 - smoothstep(0.03, 0.06, e))*smoothstep(0.30, 0.36, abs(fract(vUv.x*2.6) - 0.5)*2.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${seam || '0.62, 0.60, 0.56'}), st*0.85); wH += st*0.6; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float d = dot(sx, r1), hh = wH*0.018; normal = normalize(abs(d)*normal - sign(d)*(dFdx(hh)*r1 + dFdy(hh)*r2)); }`);
  };
  m.customProgramCacheKey = () => 'vas-web-' + name; return cache[name] = m;
}
// the outline of the body at the height y around the middle c = [x, z]: the way to the skin in NA directions (0 = to the front, then to the body's left). most: farther away is another limb; side: only this half of the body
function outline(geo, y, c, most, side) {
  const P = geo.attributes.position.array, I = geo.index ? geo.index.array : null, n = I ? I.length : P.length / 3, R = new Float32Array(NA), at = i => (I ? I[i] : i) * 3;
  for (let t = 0; t < n; t += 3) {
    const a = at(t), b = at(t + 1), d = at(t + 2), ya = P[a + 1] - y, yb = P[b + 1] - y, yd = P[d + 1] - y; if ((ya > 0) === (yb > 0) && (yb > 0) === (yd > 0)) continue; const q = [];
    for (const [u, v, yu, yv] of [[a, b, ya, yb], [b, d, yb, yd], [d, a, yd, ya]]) if ((yu > 0) !== (yv > 0)) { const f = yu / (yu - yv); q.push(mix(P[u], P[v], f), mix(P[u + 2], P[v + 2], f)); } if (q.length < 4 || side && q[0] * side < 0.15) continue;
    const x0 = q[0] - c[0], z0 = q[1] - c[1], ex = q[2] - q[0], ez = q[3] - q[1]; let a0 = Math.atan2(x0, z0), a1 = Math.atan2(x0 + ex, z0 + ez); if (a1 - a0 > Math.PI) a1 -= TAU; if (a0 - a1 > Math.PI) a0 -= TAU; if (a0 > a1) [a0, a1] = [a1, a0];
    for (let k = Math.ceil(a0 / TAU * NA); k <= a1 / TAU * NA; k++) { const w = k / NA * TAU, sx = Math.sin(w), sz = Math.cos(w), den = sx * ez - sz * ex; if (Math.abs(den) < 1e-6) continue; const r = (x0 * ez - z0 * ex) / den, i = ((k % NA) + NA) % NA; if (r > R[i] && r < most) R[i] = r; }
  }
  for (let i = 0; i < NA; i++) if (!R[i]) { let a = 1, b = 1; while (a < NA && !R[(i - a + NA) % NA]) a++; while (b < NA && !R[(i + b) % NA]) b++; R[i] = mix(R[(i - a + NA) % NA], R[(i + b) % NA], a / (a + b)); }
  return R;
}
// what a tight belt does with an outline: straight over every hollow
function taut(R) {
  const p = Array.from(R, (r, i) => [r * Math.sin(i / NA * TAU), r * Math.cos(i / NA * TAU)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = [];
  for (const s of [p, p.slice().reverse()]) { const h = []; for (const q of s) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); H.push(...h); }
  const O = new Float32Array(NA); for (let i = 0; i < NA; i++) { const sx = Math.sin(i / NA * TAU), sz = Math.cos(i / NA * TAU); let best = 0; for (let k = 0; k < H.length; k++) { const a = H[k], b = H[(k + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], den = sx * ez - sz * ex; if (Math.abs(den) < 1e-9) continue; const r = (a[0] * ez - a[1] * ex) / den, u = Math.abs(ex) > Math.abs(ez) ? (sx * r - a[0]) / ex : (sz * r - a[1]) / ez; if (r > best && u > -1e-6 && u < 1 + 1e-6) best = r; } O[i] = best || R[i]; }
  for (let s = 0; s < 10; s++) { const q = O.slice(); for (let i = 0; i < NA; i++) O[i] = Math.max(q[i], 0.25 * q[(i + NA - 1) % NA] + 0.5 * q[i] + 0.25 * q[(i + 1) % NA]); } return O;
}
// and from its upper to its lower edge it is straight over a hollow as well
function upright(L) { const n = L.length, O = L.map(r => r.slice()); for (let a = 0; a < NA; a++) for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) for (let k = i + 1; k < j; k++) O[k][a] = Math.max(O[k][a], mix(L[i][a], L[j][a], (k - i) / (j - i))); return O; }
// a band around the body: b = {y, c, most, side, h: its height (or a function of the direction), t: thickness, lift: how far off the skin it starts, a: [from, to] in rad for a piece of it}
function band(geo, b) {
  const nh = 7, tall = typeof b.h === 'function' ? Math.max(b.h(0), b.h(Math.PI), b.h(1.5)) : b.h, hm = b.hm ||= tall, L = b.lines ||= upright(Array.from({length:nh}, (_, i) => taut(outline(geo, b.y + (i / (nh - 1) - 0.5) * hm, b.c, b.most, b.side)))), way = (a, y) => { const u = (((a / TAU) % 1) + 1) % 1 * NA, i = u | 0, f = u - i, v = clamp((y / hm + 0.5) * (nh - 1), 0, nh - 1.001), k = v | 0, g = v - k, r = l => mix(l[i % NA], l[(i + 1) % NA], f); return b.flat ? r(b.flat) : mix(r(L[k]), r(L[k + 1]), g); };
  if (b.flat === true) { let q = L[3]; for (let s = 0; s < 90; s++) q = q.map((x, i) => 0.25 * q[(i + NA - 1) % NA] + 0.5 * x + 0.25 * q[(i + 1) % NA]); let up = 0; const seen = b.a || [0, TAU]; for (let i = 0; i < NA; i++) { const w = i / NA * TAU; if ([w, w - TAU].some(x => x > seen[0] && x < seen[1])) up = Math.max(up, ...L.map(l => l[i] - q[i])); } b.flat = q.map(x => x + up * 0.8); }      // a stiff plate: one smooth line for its whole height
  const a0 = b.a ? b.a[0] : 0, a1 = b.a ? b.a[1] : TAU, na = b.a ? Math.ceil((a1 - a0) / TAU * NA) + 1 : NA + 1, nv = Math.max(6, Math.round(tall * 1.2)), sec = [], P = [], uv = [], I = [], t = b.t, lift = b.lift || 0;
  for (let i = 0; i <= nv; i++) { const s = -Math.cos(i / nv * Math.PI) * 0.5; sec.push([s, 1]); } for (let i = 1; i < nv; i++) sec.push([-sec[i][0], 0]);
  let run = 0, px = 0, pz = 0; const m = sec.length;
  for (let j = 0; j < na; j++) { const a = mix(a0, a1, j / (na - 1)), hh = typeof b.h === 'function' ? b.h(a) : b.h, sx = Math.sin(a), sz = Math.cos(a), r0 = way(a, 0), x0 = sx * r0, z0 = sz * r0; if (j) run += Math.hypot(x0 - px, z0 - pz); px = x0; pz = z0; const end = b.a ? Math.sqrt(1 - Math.abs(2 * j / (na - 1) - 1) ** 14) : 1;
    for (const [s, out] of sec) { const y = s * hh, r = way(a, y) + lift + (out ? t * end * Math.sqrt(1 - (2 * Math.abs(s)) ** 10) + 0.02 : 0.02); P.push(b.c[0] + sx * r, b.y + y, b.c[1] + sz * r); uv.push(run, y); } }
  for (let j = 0; j < na - 1; j++) for (let i = 0; i < m; i++) { const i1 = (i + 1) % m, p = j * m + i, q = j * m + i1, u = p + m, v = q + m; I.push(p, u, q, q, u, v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals();
  if (!b.a) { const N = g.attributes.normal, e = (na - 1) * m; for (let i = 0; i < m; i++) { const x = N.getX(i) + N.getX(e + i), y = N.getY(i) + N.getY(e + i), z = N.getZ(i) + N.getZ(e + i), l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); N.setXYZ(e + i, x / l, y / l, z / l); } }
  g.userData.way = way; return g;
}
// place and directions on the outside of a band: o = outward, s = along the band, y = up
function spot(b, way, a, lift) { const o = V(Math.sin(a), 0, Math.cos(a)), r = way(a, 0) + lift, d = 0.04, p = x => V(b.c[0] + Math.sin(a + x) * way(a + x, 0), b.y, b.c[1] + Math.cos(a + x) * way(a + x, 0)), s = p(d).sub(p(-d)).normalize(), n = V(-s.z, 0, s.x); if (n.dot(o) < 0) n.negate(); return {p:V(b.c[0] + o.x * r, b.y, b.c[1] + o.z * r), n, s, m:new THREE.Matrix4().makeBasis(s, V(0, 1, 0), n)}; }
const put = (g, geo, mat, f, x, y, z, rot) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); g.add(m); return m; };

// Combat application tourniquet: strap, base plate, windlass rod caught in its clip, the strap for the time
export function tourniquet(geo, [x, y, z, r]) {
  const b = {y, c:[x, z], most:r * 1.3, side:Math.sign(x), h:3.8, t:0.24}, G = new THREE.Group(), strap = band(geo, b), a = x < 0 ? -0.55 : 0.55, black = plastic('tq-plastic', 0x24262a), orange = web('tq-strap', 0xc4501c, 3.8, '0.88, 0.86, 0.80'); G.add(new THREE.Mesh(strap, orange));
  G.add(new THREE.Mesh(band(geo, {...b, h:3.5, lift:0.25, t:0.10, a:[a - 1.75, a + 0.62]}), orange));                             // the free end is folded back over itself
  G.add(new THREE.Mesh(band(geo, {...b, h:3.4, lift:0.34, t:0.20, a:[a - 0.56, a + 0.56], flat:true}), black));
  const s = spot(b, strap.userData.way, a, 0.55), g = new THREE.Group(); g.applyMatrix4(s.m); g.position.copy(s.p); G.add(g);
  const twist = new THREE.CylinderGeometry(0.42, 0.72, 1.0, 40, 14); { const q = twist.attributes.position; for (let i = 0; i < q.count; i++) { const h = q.getY(i), w = Math.atan2(q.getX(i), q.getZ(i)), k = 1 + 0.13 * Math.sin(5 * w + 9 * h); q.setXYZ(i, q.getX(i) * k, h, q.getZ(i) * k); } twist.computeVertexNormals(); } put(g, twist, orange, 0, 0, 0, 0.5, [Math.PI / 2, 0, 0]);
  const prof = []; for (let i = 0; i <= 240; i++) { const h = i / 240, e = Math.sqrt(Math.max(0, 1 - Math.abs(2 * h - 1) ** 16)); prof.push(new THREE.Vector2(Math.max(0.001, (0.40 + 0.022 * Math.sin(h * 46 * Math.PI)) * e), (h - 0.5) * 9.6)); } put(g, new THREE.LatheGeometry(prof, 28), black, 0, 0, 0, 1.15, [0, 0, Math.PI / 2 - 0.05]);
  put(g, new THREE.TorusGeometry(0.66, 0.17, 12, 36, Math.PI * 1.35), black, 0, 3.5, -0.17, 1.05, [Math.PI * 0.67, Math.PI / 2, 0]); put(g, new THREE.BoxGeometry(0.42, 1.7, 0.42), black, 0, 3.5, -0.17, 0.32);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const k = cv.getContext('2d'); k.fillStyle = '#e6e4dc'; k.fillRect(0, 0, 256, 128); k.fillStyle = '#26282c'; k.translate(128, 64); k.rotate(Math.PI / 2); k.textAlign = 'center'; k.font = 'bold 30px sans-serif'; k.fillText('TIME', 0, -8); k.font = '40px "Segoe Print", "Bradley Hand", cursive'; k.fillText('14:20', 0, 34); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const time = new THREE.CylinderGeometry(0.90, 0.90, 2.0, 36, 1, true, -0.62 * Math.PI, 1.24 * Math.PI), tm = new THREE.MeshStandardMaterial({map:tx, roughness:0.8, side:THREE.DoubleSide}); tm.name = 'tq-time'; put(g, time, tm, 0, 3.55, -0.17, 1.02, [0, 0, Math.PI / 2]);
  G.userData.at = s.p.toArray(); return plain(G);
}
// Pelvic binder: a wide sling behind and at the hips that gets narrower to the front, with buckle and pull strap
export function binder(geo, [x, y, z, r]) {
  const h = a => { a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return mix(6.2, 12.5, ease((a - 0.45) / 0.8)); }, b = {y, c:[x, z], most:r * 1.15, h, t:0.34}, G = new THREE.Group(), g0 = band(geo, b), black = plastic('tq-plastic', 0x24262a), cloth = web('pb-cloth', 0x46505c, 12.5, '0.80, 0.36, 0.12'); G.add(new THREE.Mesh(g0, cloth));
  const strap = web('pb-strap', 0xc4501c, 5, '0.88, 0.86, 0.80'); G.add(new THREE.Mesh(band(geo, {...b, h:5, lift:0.36, t:0.16, a:[-0.95, 0.95]}), strap));
  G.add(new THREE.Mesh(band(geo, {...b, h:4.7, lift:0.56, t:0.16, a:[-0.72, -0.02]}), strap));      // the strap comes out of the buckle and is folded back
  const s = spot(b, g0.userData.way, 0, 0.72), g = new THREE.Group(); g.applyMatrix4(s.m); g.position.copy(s.p); G.add(g); const frame = new THREE.Shape(); frame.moveTo(-2.1, -3.1); frame.lineTo(2.1, -3.1); frame.lineTo(2.1, 3.1); frame.lineTo(-2.1, 3.1); for (const [a, c] of [[-1.55, -0.35], [0.35, 1.55]]) { const q = new THREE.Path(); q.moveTo(a, -2.55); q.lineTo(a, 2.55); q.lineTo(c, 2.55); q.lineTo(c, -2.55); frame.holes.push(q); }
  put(g, new THREE.ExtrudeGeometry(frame, {depth:0.22, bevelEnabled:true, bevelThickness:0.12, bevelSize:0.12, bevelSegments:4, curveSegments:8}), black, 0, 0, 0, 0.05);      // buckle
  G.userData.at = [x, y, z + b.lines[3][0] + 1]; return plain(G);
}
// Bone needle: the steel cannula through skin and cortex into the marrow, its hub (blue = 25 mm) and the short extension line. bone: shape of the tibia, dir: from the bone outward
export function bone(geo, tibia, [x, y, z], dir = [0.62, 0.02, 0.78]) {
  const D = V(...dir).normalize(), P = tibia.attributes.position, N = tibia.attributes.normal; let best = -9, c = V(x, y, z); const n = V(0, 0, 0), q = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) { if (Math.abs(P.getY(i) - y) > 0.8) continue; n.set(N.getX(i), N.getY(i), N.getZ(i)); q.set(P.getX(i), P.getY(i), P.getZ(i)); const s = n.dot(D) + 0.06 * q.dot(D) - 0.1 * Math.abs(q.y - y); if (s > best) { best = s; c.copy(q); } }
  let skin = 0.8, near = 1e9; const S = geo.attributes.position; for (let i = 0; i < S.count; i++) { q.set(S.getX(i), S.getY(i), S.getZ(i)).sub(c); const a = q.dot(D); if (a < 0.1 || a > 4) continue; const l = Math.sqrt(Math.max(0, q.lengthSq() - a * a)); if (l < near) { near = l; skin = a; } }
  const G = new THREE.Group(), hub = plastic('io-hub', 0x2f7fd0, {transparent:true, opacity:0.88}), steel = cache['io-steel'] ||= Object.assign(new THREE.MeshStandardMaterial({color:0xc9ced4, metalness:0.92, roughness:0.24}), {name:'io-steel'}), white = plastic('io-white', 0xe9ebec), clear = plastic('io-line', 0xdfe9ee, {transparent:true, opacity:0.6}), g = new THREE.Group(); g.quaternion.setFromUnitVectors(V(0, 1, 0), D); g.position.copy(c); G.add(g);
  const top = skin + 0.12, cyl = (r1, r2, h, m, yy, k = 28) => put(g, new THREE.CylinderGeometry(r1, r2, h, k), m, 0, 0, yy, 0); cyl(0.09, 0.09, top + 1.1, steel, (top - 1.1) / 2); { const tip = new THREE.CylinderGeometry(0.09, 0.012, 0.3, 24, 6), w = tip.attributes.position; for (let i = 0; i < w.count; i++) w.setX(i, w.getX(i) + 0.075 * (0.15 - w.getY(i)) / 0.3); tip.computeVertexNormals(); put(g, tip, steel, 0, 0, -1.25, 0); }
  cyl(0.62, 0.66, 0.12, hub, top + 0.06, 40); cyl(0.36, 0.46, 0.62, hub, top + 0.43, 6); cyl(0.27, 0.27, 0.34, white, top + 0.9); cyl(0.35, 0.35, 0.42, white, top + 1.2, 10);
  const from = c.clone().addScaledVector(D, top + 1.38), L = [from, from.clone().addScaledVector(D, 0.5), from.clone().addScaledVector(D, 1.0).add(V(0.15, -0.6, 0)), from.clone().addScaledVector(D, 0.9).add(V(0.5, -2.6, 0)), from.clone().addScaledVector(D, 0.2).add(V(0.9, -5.4, 0)), from.clone().addScaledVector(D, 0.1).add(V(0.6, -8.4, 0))];
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, false, 'centripetal'), 70, 0.12, 14), clear)); const e = L.at(-1), d = e.clone().sub(L.at(-2)).normalize(), end = new THREE.Group(); end.position.copy(e); end.quaternion.setFromUnitVectors(V(0, 1, 0), d); G.add(end); put(end, new THREE.CylinderGeometry(0.28, 0.24, 0.9, 20), white, 0, 0, 0.35, 0); put(end, new THREE.CylinderGeometry(0.31, 0.31, 0.3, 10), hub, 0, 0, 0.95, 0);
  { const m = L[3].clone(), cl = new THREE.Group(); cl.position.copy(m); G.add(cl); put(cl, new THREE.BoxGeometry(0.42, 0.95, 0.36), white, 0, 0, 0, 0); put(cl, new THREE.BoxGeometry(0.16, 1.15, 0.30), white, 0, 0.32, 0.08, 0, [0, 0, 0.16]); }      // slide clamp
  G.userData.at = c.clone().addScaledVector(D, top + 0.5).toArray(); return plain(G);
}
