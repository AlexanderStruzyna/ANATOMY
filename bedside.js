// A patient in a bed, as real as the body scan allows (2026-12-30).
// The skin of the simulators stands upright with hanging arms. Here it gets joints, so that it can lie on its back, be turned over, lie on its
// belly with the head to one side, or stand at the bed as a helper. The bones are not drawn; each point of the skin knows its share in the turns
// of the neck, the shoulders, elbows, forearms, wrists, hips, knees and ankles (worked out once, share()). The graphics chip moves the points
// (GLSL below), so textures, face, ears, hair and nails of ../real3d.js and ../head3d.js stay where they belong, and turn() does the same sum for a
// single point, so that tubes, pads and hands find their place.
// Coordinates of the body: cm, y from the soles (0) to the top of the head (164), z to the front, x to the left of the patient.
const here = f => new URL(f, import.meta.url).href, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
const SKIN = {v:65000, t:129990, lo:[-32.9912, -1.3518, -4.4984], hi:[32.8657, 164.168, 23.9327]};
// the joints of the left side: wrist, elbow, shoulder; ankle, knee, hip (measured on the bones of the same scan)
const JOINT = {arm:[[25.3, 82, 11.1], [20.9, 105.3, 6.5], [16, 132.3, 7]], leg:[[7.5, 5.8, 6.3], [7.4, 40.8, 7], [8.4, 82, 8.6]]};
const NECK = [[0, 139.5, 5.6], [0, 148.6, 6.6]];
let DATA = null;

export function skinData(THREE) {
  return DATA || (DATA = (async () => {
    const m = SKIN, buf = await (await import(here('musculoskeletal/meshpack.js?v=795'))).unpackMesh(here('musculoskeletal/skin.mpk?v=2')); if (!buf) throw new Error('skin not available');
    const q = new Uint16Array(buf, 0, m.v * 3), pos = new Float32Array(m.v * 3), ao = Float32Array.from(new Uint8Array(buf, m.v * 6 + m.t * 6, m.v), v => v / 255);
    for (let i = 0; i < pos.length; i++) { const h = i % 3; pos[i] = m.lo[h] + q[i] * (m.hi[h] - m.lo[h]) / 65535; }
    return dress(THREE, pos, new Uint16Array(buf.slice(m.v * 6, m.v * 6 + m.t * 6)), ao);
  })().catch(e => { DATA = null; throw e; }));
}
/** The geometry with everything the picture needs: flat front under the shorts, shares, cloth. */
function dress(THREE, pos, ix, ao) {
  const n = pos.length / 3, limb = arms(pos, ix), cl = new Float32Array(n);
  for (let i = 0; i < n; i++) { const o = i * 3, y = pos[o+1], w = (1 - sm(2.6, 5.2, Math.abs(pos[o]))) * sm(62, 67, y) * (1 - sm(79, 83, y)); if (w > 0) pos[o+2] += (Math.min(pos[o+2], 13.4 + 3.2 * sm(69, 80, y)) - pos[o+2]) * w; cl[i] = limb[i] ? 0 : 1; if (ao) { const x = Math.abs(pos[o]); if (limb[i] || x > 9 && y > 55 && y < 136) ao[i] = 0.72 + 0.28 * ao[i]; else if (y < 4) ao[i] = Math.max(ao[i], 0.72); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  if (ao) g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); g.setAttribute('aCloth', new THREE.BufferAttribute(cl, 1));
  const [b0, b1] = share(pos, ix, limb); g.setAttribute('aB0', new THREE.BufferAttribute(b0, 4, true)); g.setAttribute('aB1', new THREE.BufferAttribute(b1, 4, true));
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
/** The same body, heavier (body mass index about 36): belly, flanks, back, neck and thighs fuller. Everything but the places of the points is shared. */
export function heavier(THREE, geo) {
  const P = geo.attributes.position.array, C = geo.attributes.aCloth.array, L = geo.attributes.aB1.array, S = geo.attributes.aB0.array, Q = Float32Array.from(P), b = (y, c, w) => Math.exp(-(((y - c) / w) ** 2)), g = new THREE.BufferGeometry();
  for (let i = 0; i < Q.length; i += 3) { let x = Q[i], y = Q[i+1], z = Q[i+2]; const k = i / 3, ax = Math.abs(x), s = Math.sign(x);
    if (C[k] > 0.5) { const f = sm(6, 14, z), r = 1 - f, w = Math.max(0, 1 - (ax / 21) ** 2), hold = 1 - 0.85 * (S[k*4+1] / 255) * (L[k*4+3] < 100 ? 1 : 0);
      if (y > 56 && y < 136) { z += hold * (f * w * (9.2 * b(y, 100, y < 100 ? 11 : 15) + 2.6 * b(y, 122, 9)) - r * w * (2.6 * b(y, 103, 15) + 1.8 * b(y, 84, 9))); x += hold * s * sm(3, 14, ax) * (3.4 * b(y, 99, 13) + 1.3 * b(y, 118, 11)); }
      if (y < 84) { const cx = 8.6 * s, u = 0.11 * sm(30, 62, y) * sm(84, 72, y) + 0.05 * sm(8, 30, y) * sm(62, 30, y); x += (x - cx) * u; z += (z - 7.5) * u; }
      const n = sm(133, 138, y) * sm(150, 144, y); if (n) { x *= 1 + 0.13 * n; z += n * (z > 6 ? 0.12 * (z - 6) + 1.1 * b(y, 143, 4) : 0.10 * (z - 6)); } if (y > 143 && y < 154) x += s * 0.55 * b(y, 148, 4) * sm(3, 6, ax) * sm(4, 9, z); }
    else { const c = L[k*4+3] > 100 || L[k*4+3] < 10 ? LIMB[L[k*4+3] < 10 ? 0 : 1] : LIMB[x > 0 ? 1 : 0], t = ((x - c.S[0]) * c.a[0] + (y - c.S[1]) * c.a[1] + (z - c.S[2]) * c.a[2]), u = 0.12 * sm(4, 14, t) * sm(38, 22, t); if (u > 0) { x += (x - c.S[0] - c.a[0] * t) * u; y += (y - c.S[1] - c.a[1] * t) * u; z += (z - c.S[2] - c.a[2] * t) * u; } }
    Q[i] = x; Q[i+1] = y; Q[i+2] = z; }
  for (const k in geo.attributes) if (k !== 'position' && k !== 'normal') g.setAttribute(k, geo.attributes[k]); g.setAttribute('position', new THREE.BufferAttribute(Q, 3)); g.setIndex(geo.index); g.computeVertexNormals(); g.computeBoundingSphere();
  g.computeBoundingBox = () => { g.boundingBox = geo.boundingBox.clone(); }; g.computeBoundingBox(); return g;      // (../head3d.js finds the place of ears, eyes and hair by the box of the scan)
}
/** Neighbors of each point, as one list with starts. */
function links(ix, n) {
  const c = new Uint32Array(n + 1); for (let t = 0; t < ix.length; t++) c[ix[t] + 1] += 2; for (let i = 0; i < n; i++) c[i+1] += c[i];
  const at = c.slice(0, n), l = new Uint32Array(ix.length * 2); for (let t = 0; t < ix.length; t += 3) for (let h = 0; h < 3; h++) { const i = ix[t+h]; l[at[i]++] = ix[t + (h + 1) % 3]; l[at[i]++] = ix[t + (h + 2) % 3]; } return [c, l];
}
/** Which points belong to a hanging arm (1 right, 2 left): from the hand up to the armpit. */
function arms(pos, ix) {
  const n = pos.length / 3, out = new Uint8Array(n), [c, l] = links(ix, n);
  for (const s of [1, -1]) { const st = []; for (let i = 0; i < n; i++) if (pos[i*3] * s > 27 && pos[i*3+1] < 85) { out[i] = s > 0 ? 2 : 1; st.push(i); break; } while (st.length) { const i = st.pop(); for (let k = c[i]; k < c[i+1]; k++) { const j = l[k]; if (!out[j] && pos[j*3+1] < 114) { out[j] = out[i]; st.push(j); } } } }
  return out;
}
const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => { const l = len(a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the four limbs: 0 right arm, 1 left arm, 2 right leg, 3 left leg. W, E, S: far, middle and near joint; a: from near to middle, f: from middle to far; flex: the axis around which the middle joint bends
export const LIMB = [0, 1, 2, 3].map(c => { const s = c % 2 ? 1 : -1, leg = c > 1, [W, E, S] = JOINT[leg ? 'leg' : 'arm'].map(p => [p[0] * s, p[1], p[2]]), a = unit(V(S, E)), f = unit(V(E, W)); return {c, s, leg, W, E, S, a, f, LA:len(V(S, E)), LF:len(V(E, W)), flex:unit(cross(a, leg ? [0, 0, -1] : [0, 0, 1])), mid:unit([a[0] + f[0], a[1] + f[1], a[2] + f[2]]), wr:leg ? unit([0, -0.92, 0.38]) : f, wx:leg ? [1, 0, 0] : unit(cross(f, [0, 0, 1]))}; });
/** Each point's share in the turns. b0: neck, near joint, middle joint, far joint; b1: twist of the near part, twist of the far part, drawn in, which limb / 3 (in the scan arm and chest are grown together where they touch: when the arm is lifted, this seam is drawn in toward the joint, where the armpit really is). */
function share(pos, ix, limb) {
  const n = pos.length / 3, b0 = new Uint8Array(n * 4), b1 = new Uint8Array(n * 4), [c, l] = links(ix, n), P = [0, 0, 0], sh = new Float32Array(n), u8 = v => Math.round(255 * Math.min(1, Math.max(0, v)));
  for (const L of LIMB) {
    // the near joint: all of it on the limb itself, none on the far trunk, evened out in between over the surface, as skin gives way
    const free = [], fix = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = pos[i*3] * L.s, y = pos[i*3+1], z = pos[i*3+2]; let v = -1;
      if (!L.leg) { P[0] = pos[i*3] - L.S[0]; P[1] = y - L.S[1]; P[2] = z - L.S[2]; const t = dot(P, L.a) / L.LA, out = P[0] * L.s - t * L.LA * L.a[0] * L.s;      // out: how far to the side of the bone
        if (x < 7.5 || y > 140) v = 0; else if (limb[i]) v = y < 104 || out > -1 ? 1 : -1; else if (y < 98) v = 0; else if (t > 0.2 && out > -0.5) v = 1; }
      else { if (limb[i] || y > 97 || x < 0) v = 0; else if (y < 68) v = 1; else if (x < 1.2 && y > 76) v = 0; }
      sh[i] = v < 0 ? 0.5 : v; if (v < 0) { free.push(i); fix[i] = 1; } }
    for (let r = 0; r < 160; r++) { const w = r < 140 ? 1.7 : 1; for (let k = 0; k < free.length; k++) { const i = free[r & 1 ? free.length - 1 - k : k]; let s = 0; for (let j = c[i]; j < c[i+1]; j++) s += sh[l[j]]; sh[i] += w * (s / (c[i+1] - c[i]) - sh[i]); } }
    for (let i = 0; i < n; i++) { const h = sh[i], v = L.leg ? h : h < 0.5 ? 2 * h * h : 1 - 2 * (1 - h) * (1 - h); if (h < 0.004) continue; const o = i * 4, x = pos[i*3], y = pos[i*3+1], z = pos[i*3+2]; if (b1[o+3] !== L.c * 85 && b0[o+1] && v * 255 < b0[o+1]) continue; b0[o+1] = u8(v); b1[o+3] = L.c * 85;
      const mine = L.leg ? !limb[i] && y < 76 : limb[i]; const e = [x - L.E[0], y - L.E[1], z - L.E[2]], w = [x - L.W[0], y - L.W[1], z - L.W[2]], q = L.leg ? 4.5 : 3.4, t = 1 + dot(e, L.a) / L.LA;
      b0[o+2] = mine ? u8(sm(-q, q, dot(e, L.mid))) : 0; b0[o+3] = mine ? u8(sm(L.leg ? -2.6 : -1.8, L.leg ? 2.6 : 2.2, dot(w, L.wr))) : 0; b1[o] = u8(sm(0.2, 0.88, t) * sm(0.45, 1, v)); b1[o+1] = mine ? u8(sm(0.06, 0.96, dot(e, L.f) / L.LF)) : 0;
      if (!L.leg) { const u = [x - L.S[0], y - L.S[1], z - L.S[2]], g = dot(u, L.a) / L.LA, out = (u[0] - g * L.LA * L.a[0]) * L.s; b1[o+2] = u8(4 * h * (1 - h) * sm(127, 119, y) * sm(1.5, -1.5, out)); } }
  }
  for (let i = 0; i < n; i++) { const y = pos[i*3+1]; if (y < 130 || limb[i]) continue; b0[i*4] = u8(sm(135.4, 147, y + 0.45 * (pos[i*3+2] - 7.5))); }
  return [b0, b1];
}

// ---- the turns. T: 5 for each limb (far joint, twist of the far part, middle joint, twist of the near part, near joint) as axis and angle; N: neck, as axis and angle
const GLSL = `attribute vec4 aB0; attribute vec4 aB1; uniform vec4 uT[20]; uniform vec3 uJ[12]; uniform vec4 uN[3]; uniform vec3 uNC[2]; uniform vec2 uK;
vec3 bP; mat3 bR; bool bD = false;
void bt(vec3 c, vec3 x, float an) { if (abs(an) < 1e-4) return; float s = sin(an), k = cos(an), q = 1.0 - k; mat3 r = mat3(k + x.x*x.x*q, x.y*x.x*q + x.z*s, x.z*x.x*q - x.y*s, x.x*x.y*q - x.z*s, k + x.y*x.y*q, x.z*x.y*q + x.x*s, x.x*x.z*q + x.y*s, x.y*x.z*q - x.x*s, k + x.z*x.z*q); bP = c + r * (bP - c); bR = r * bR; }
#ifndef START
#define START position
#endif
void bend() { if (bD) return; bD = true; bP = START; bR = mat3(1.0);
  if (aB0.y > 0.002) { int c = int(aB1.w * 3.0 + 0.5), t = c * 5, j = c * 3; bt(uJ[j], uT[t].xyz, uT[t].w * aB0.w); bt(uJ[j+1], uT[t+1].xyz, uT[t+1].w * aB1.y); bt(uJ[j+1], uT[t+2].xyz, uT[t+2].w * aB0.z); bt(uJ[j+2], uT[t+3].xyz, uT[t+3].w * aB1.x); bt(uJ[j+2], uT[t+4].xyz, uT[t+4].w * aB0.y); if (c < 2) bP = mix(bP, uJ[j+2], aB1.z * (c == 0 ? uK.x : uK.y)); }
  if (aB0.x > 0.002) { bt(uNC[1], uN[0].xyz, uN[0].w * smoothstep(0.55, 1.0, aB0.x)); bt(uNC[0], uN[1].xyz, uN[1].w * aB0.x); bt(uNC[0], uN[2].xyz, uN[2].w * aB0.x); } }
mat3 bNM() { bend(); return normalMatrix * bR; }
#define normalMatrix bNM()
`;
/** Hangs the turns into a material of three.js. */
export function hinge(sh, U, head = '') {
  Object.assign(sh.uniforms, U); sh.vertexShader = head + GLSL + sh.vertexShader.replace('#include <begin_vertex>', 'bend(); vec3 transformed = bP;');
}

/** One body. geo: from skinData; mat(U): makes the material. dent (x, y, z, w) and wide: a place of the trunk moved to the front by w cm, for a pressing hand or a breath. */
export function body(THREE, geo, mat) {
  const V3 = (a = [0, 0, 0]) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion(), T = Array.from({length:20}, () => new THREE.Vector4(0, 1, 0, 0)), N = [0, 1, 2].map(() => new THREE.Vector4(0, 1, 0, 0));
  const U = {uT:{value:T}, uJ:{value:LIMB.flatMap(L => [L.W, L.E, L.S].map(V3))}, uN:{value:N}, uNC:{value:NECK.map(V3)}, uK:{value:new THREE.Vector2()}, uDent:{value:new THREE.Vector4()}, uDentR:{value:110}}, J = U.uJ.value, C = U.uNC.value, K = U.uK.value, m = new THREE.Mesh(geo, mat(U)); m.frustumCulled = false; m.name = 'Skin';
  const g = new THREE.Group(), parts = {}, q1 = Q(), x1 = V3(), up = V3(V(NECK[0], NECK[1])).normalize(); g.add(m);
  const rot = (p, c, t, w, q) => { const an = t.w * w; if (Math.abs(an) < 1e-5) return; q1.setFromAxisAngle(x1.set(t.x, t.y, t.z), an); p.sub(c).applyQuaternion(q1).add(c); if (q) q.premultiply(q1); };
  const axis = (q, t) => { if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z); if (s < 1e-6) t.set(0, 1, 0, 0); else t.set(q.x / s, q.y / s, q.z / s, 2 * Math.atan2(s, q.w)); };
  const B = {g, mesh:m, U, now:null, dent:U.uDent.value, wide:U.uDentR,
    /** moves a point p (Vector3) with the shares s = {n, p, m, d, tu, tf, c, web}; q also collects the turning */
    turn(p, s, q) {
      if (s.p) { const c = s.c, t = c * 5, j = c * 3; rot(p, J[j], T[t], s.d || 0, q); rot(p, J[j+1], T[t+1], s.tf || 0, q); rot(p, J[j+1], T[t+2], s.m || 0, q); rot(p, J[j+2], T[t+3], s.tu || 0, q); rot(p, J[j+2], T[t+4], s.p, q); if (s.web) p.lerp(J[j+2], s.web * (c ? K.y : K.x)); }
      if (s.n) { rot(p, C[1], N[0], sm(0.55, 1, s.n), q); rot(p, C[0], N[1], s.n, q); rot(p, C[0], N[2], s.n, q); } return p; },
    /** the point i of the skin, as it lies now (in the body's own space) */
    base(i, out = V3()) { const P = geo.attributes.position.array, d = B.dent; out.set(P[i*3], P[i*3+1], P[i*3+2]); if (d && d.w) out.z += d.w * Math.exp(-((out.x - d.x) ** 2 + (out.y - d.y) ** 2 + (out.z - d.z) ** 2) / B.wide.value); return out; },
    point(i, out = V3()) { const a = geo.attributes.aB0.array, b = geo.attributes.aB1.array, o = i * 4; return B.turn(B.base(i, out), {n:a[o] / 255, p:a[o+1] / 255, m:a[o+2] / 255, d:a[o+3] / 255, tu:b[o] / 255, tf:b[o+1] / 255, web:b[o+2] / 255, c:Math.round(b[o+3] / 85)}); },
    /** every so-many-th point of the skin in the world, as a list of x, y, z */
    cloud(step = 9) { const n = geo.attributes.position.count, L = B.L ||= new Float32Array(Math.ceil(n / step) * 3), v = V3(); g.updateMatrixWorld(true); for (let i = 0, k = 0; i < n; i += step, k += 3) { B.point(i, v).applyMatrix4(m.matrixWorld); L[k] = v.x; L[k+1] = v.y; L[k+2] = v.z; } return L; },
    /** the skin point nearest to a place on the upright body, only: a check (i) */
    near(p, only) { const P = geo.attributes.position.array; let b = 1e9, k = 0; for (let i = 0; i < P.length; i += 3) { const d = (P[i] - p[0]) ** 2 + (P[i+1] - p[1]) ** 2 + (P[i+2] - p[2]) ** 2; if (d < b && (!only || only(i / 3))) { b = d; k = i / 3; } } return k; },
    /** a frame that goes along with a part: 'head', 'body', or limb and segment as '0far' (hand, foot), '0mid' (forearm, shin), '0near' (upper arm, thigh). Its children are given in the coordinates of the upright body */
    slot(k) { if (!parts[k]) { g.add(parts[k] = new THREE.Group()); if (B.now) place(k); } return parts[k]; },
    /** where a place of the upright body that belongs to such a part is now in the world */
    at(k, p, out = V3()) { B.slot(k); g.updateMatrixWorld(true); return out.set(...p).applyMatrix4(parts[k].matrixWorld); },
    /** a pose as numbers that can be mixed. o: {neck:[turn to the left, nod forward, tilt to the left, chin down] in degrees, arm:[right, left], leg:[right, left]}. A limb: u and f: the directions of the near and the far part (f only
     * where the joint is clearly bent), or u, el: the bend of the middle joint, turn: how far the near part is turned inward around its own bone; pro: the palm turned, w: wrist or ankle bent; or, instead of these two, palm and hand: the directions of palm and fingers */
    pose({neck = [0, 0, 0, 0], arm = [], leg = []} = {}) { return {neck:[0, 1, 2, 3].map(i => neck[i] || 0), limb:LIMB.map((L, c) => limb(L, (L.leg ? leg[c-2] : arm[c]) || {}))}; },
    mix(a, b, k) { return {neck:a.neck.map((v, i) => v + (b.neck[i] - v) * k), limb:a.limb.map((x, i) => { const y = b.limb[i]; return {R:x.R.clone().slerp(y.R, k), bend:x.bend + (y.bend - x.bend) * k, pro:x.pro + (y.pro - x.pro) * k, w:x.w + (y.w - x.w) * k}; })}; },
    set(P) { B.now = P; const [tn, nod, tilt, chin] = P.neck; N[0].set(1, 0, 0, chin * RAD); N[1].set(up.x, up.y, up.z, tn * RAD); axis(Q().setFromAxisAngle(V3([0, 0, 1]), -tilt * RAD).multiply(Q().setFromAxisAngle(V3([1, 0, 0]), nod * RAD)), N[2]);
      LIMB.forEach((L, c) => { const {R, bend, pro, w} = P.limb[c], t = c * 5, [ax, ay, az] = L.a, d = R.x * ax + R.y * ay + R.z * az, tw = new THREE.Quaternion(ax * d, ay * d, az * d, R.w); if (tw.length() < 1e-6) tw.identity(); tw.normalize();      // apart into a twist around the bone, which grows along it, and the swing of the whole limb
        let an = 2 * Math.atan2(tw.x * ax + tw.y * ay + tw.z * az, tw.w); if (an > Math.PI) an -= 2 * Math.PI; if (an < -Math.PI) an += 2 * Math.PI;
        T[t].set(...L.wx, w * RAD); T[t+1].set(...L.f, pro * L.s * RAD); T[t+2].set(...L.flex, bend); T[t+3].set(ax, ay, az, an); axis(R.clone().multiply(tw.invert()), T[t+4]); if (!L.leg) K[L.c ? 'y' : 'x'] = 0.55 * sm(0.15, 1.4, T[t+4].w); });
      for (const k in parts) place(k); return B; },
    /** The arm (0 right, 1 left) that lays its palm on a place: to, palm: which way the palm looks, pole: where the elbow points; all in the space of `space` (default: the world). */
    reach(c, to, palm, pole = [0, -1, 0], {space = null, off = 1.6, hand = null} = {}) {
      const L = LIMB[c], back = new THREE.Matrix4(); g.updateMatrixWorld(true); if (space !== g) back.copy(g.matrixWorld).invert(); const dir = a => V3(a).transformDirection(back), P = V3(to).applyMatrix4(back), S = V3(L.S), n = dir(palm), po = dir(pole);
      let hd = hand ? dir(hand) : P.clone().sub(S); hd.addScaledVector(n, -hd.dot(n)).normalize(); const W = P.addScaledVector(n, -off).addScaledVector(hd, -8), D = W.clone().sub(S), d = Math.min(D.length(), L.LA + L.LF - 0.4); D.normalize();
      const x = (d * d + L.LA * L.LA - L.LF * L.LF) / (2 * d), h = Math.sqrt(Math.max(0, L.LA * L.LA - x * x)); po.addScaledVector(D, -po.dot(D)).normalize(); const E = D.clone().multiplyScalar(x).addScaledVector(po, h), F = D.clone().multiplyScalar(d).sub(E);
      return {u:E.normalize().toArray(), f:F.normalize().toArray(), palm:n.toArray(), hand:hd.toArray()}; }};
  B.SHARE = {body:{}, head:{n:1}, ...Object.fromEntries(LIMB.flatMap(L => [[L.c + 'far', {c:L.c, p:1, tu:1, m:1, tf:1, d:1}], [L.c + 'mid', {c:L.c, p:1, tu:1, m:1, tf:0.5}], [L.c + 'near', {c:L.c, p:1, tu:0.6}]]))};
  function place(k) { const q = Q(), p = B.turn(V3(), B.SHARE[k], q); parts[k].position.copy(p); parts[k].quaternion.copy(q); }
  function limb(L, {u, f, el = 0, turn = 0, pro = 0, w = 0, palm, hand}) {
    const a = V3(L.a), f0 = V3(L.f), e0 = V3(L.flex), U1 = u ? V3(u).normalize() : a.clone(), R = Q(); let bend = el * RAD;
    if (f) { const F1 = V3(f).normalize(), x = V3().crossVectors(U1, F1), an = U1.angleTo(F1), v = V3(); if (x.length() < 0.02) x.copy(e0).applyQuaternion(Q().setFromUnitVectors(a, U1)); x.normalize();
      let lo = 0, hi = 2.8; for (let k = 0; k < 26; k++) { bend = (lo + hi) / 2; if (v.copy(f0).applyAxisAngle(e0, bend).angleTo(a) < an) lo = bend; else hi = bend; }
      v.copy(f0).applyAxisAngle(e0, bend); const n0 = V3().crossVectors(a, v).normalize(), M0 = new THREE.Matrix4().makeBasis(a, n0, V3().crossVectors(a, n0)), M1 = new THREE.Matrix4().makeBasis(U1, x, V3().crossVectors(U1, x)); R.setFromRotationMatrix(M1.multiply(M0.transpose()));
    } else R.setFromUnitVectors(a, U1);
    if (turn) R.multiply(Q().setFromAxisAngle(a, turn * L.s * RAD));
    if (palm) { // forearm and wrist are turned until palm and fingers look as they should
      const n1 = V3(palm).normalize(), h1 = hand ? V3(hand).normalize() : null, n0 = V3([-0.3 * L.s, 0.1, 0.95]).normalize(), h0 = V3([0.1 * L.s, -0.93, 0.35]).normalize(), A = R.clone().multiply(Q().setFromAxisAngle(e0, bend)), wx = V3(L.wx), q = Q(), v = V3(); let best = -9;
      const see = (a, b) => { q.copy(A).multiply(q1.setFromAxisAngle(f0, a * L.s * RAD)).multiply(q1.setFromAxisAngle(wx, b * RAD)); let r = v.copy(n0).applyQuaternion(q).dot(n1); if (h1) r += v.copy(h0).applyQuaternion(q).dot(h1); r -= 0.0006 * Math.abs(b); if (r > best) { best = r; pro = a; w = b; } };
      for (let i = -170; i <= 170; i += 10) for (let j = -60; j <= 60; j += 15) see(i, j); const [p0, w0] = [pro, w]; for (let i = -9; i <= 9; i += 3) for (let j = -12; j <= 12; j += 4) see(p0 + i, w0 + j); }
    return {R, bend, pro, w};
  }
  return B.set(B.pose({}));
}

export const NOISE = `float nH(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float nS(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(nH(i), nH(i + vec3(1,0,0)), f.x), mix(nH(i + vec3(0,1,0)), nH(i + vec3(1,1,0)), f.x), f.y), mix(mix(nH(i + vec3(0,0,1)), nH(i + vec3(1,0,1)), f.x), mix(nH(i + vec3(0,1,1)), nH(i + vec3(1,1,1)), f.x), f.y), f.z); }\n`;
// folds: a height in cm becomes light and shade
export const BUMP = `vec3 bBump(vec3 n, float h) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }\n`;
// What is worn, by the place on the upright body (p; cl: 1 trunk, head and legs, 0 arms): color, and how it is folded. a: 0 skin, 1 cloth, 2 something smooth
const HANG = `float w = cl * smoothstep(127.0, 117.0, p.y) * smoothstep(79.0, 82.0, p.y);
  if (w > 0.0) { vec2 d = vec2(p.x, p.z - 9.6), a = vec2(17.0, d.y > 0.0 ? 14.0 : 12.8), e = abs(d) / a; float f = max(0.05, pow(pow(e.x, 2.5) + pow(e.y, 2.5), 0.4)), k = w * smoothstep(1.06, 0.98, f); p.xz = mix(p.xz, d / f + vec2(0.0, 9.6), k); vec2 g = sign(d) * pow(e, vec2(1.5)) / a; wN = normalize(mix(wN, normalize(vec3(g.x, 0.0, g.y)), k)); }`;
const WEAR = {
  shorts:{off:'0.34 * cl * smoothstep(61.0, 62.5, p.y) * (1.0 - smoothstep(94.9, 96.4, p.y))',
    at:'if (cl > 0.5 && p.y > 61.6 && p.y < 96.0) return vec4(mix(vec3(0.10, 0.19, 0.27), vec3(0.15, 0.26, 0.35), max(step(93.4, p.y), step(p.y, 62.9))), 1.0);'},
  gown:{hang:HANG, off:'p.y > 118.0 && cl < 0.5 || cl > 0.5 ? (0.8 + 0.7 * smoothstep(100.0, 60.0, p.y)) * smoothstep(50.0, 52.0, p.y) * (1.0 - smoothstep(136.0, 138.5, p.y - 0.9 * abs(p.x) * step(8.0, p.z))) : 0.9 * smoothstep(110.0, 112.0, p.y)',
    at:'float g = cl > 0.5 ? step(51.0, p.y) * step(p.y, (p.z > 8.0 ? 134.0 + 0.9 * abs(p.x) : 138.0)) * step(p.y, 139.5) : step(111.0, p.y); if (g > 0.5) { vec2 d = abs(fract(vec2(atan(p.x, p.z - 8.0) * 5.0, p.y * 0.42)) - 0.5); return vec4(mix(vec3(0.42, 0.56, 0.66), vec3(0.20, 0.34, 0.50), 1.0 - step(0.16, d.x + d.y)), 1.0); }'},
  scrubs:{hang:HANG + `
  float q = cl * smoothstep(76.0, 66.0, p.y) * smoothstep(6.9, 8.2, p.y);
  if (q > 0.0) { vec2 c = vec2((p.x > 0.0 ? 1.0 : -1.0) * mix(7.7, 8.7, smoothstep(10.0, 60.0, p.y)), mix(5.0, 8.0, smoothstep(10.0, 70.0, p.y))), d = p.xz - c; float R = mix(6.9, 8.5, smoothstep(20.0, 72.0, p.y)), l = max(0.1, length(d)), k = q * smoothstep(R + 0.5, R - 0.5, l); p.xz += d * (R / l - 1.0) * k; wN = normalize(mix(wN, vec3(d.x, 0.0, d.y) / l, k)); }
  if (cl > 0.5 && p.y > 142.6 && p.y < 151.6 && p.z > 11.0 && abs(p.x) < 6.0) { float t = p.y < 149.5 ? 18.7 + 0.42 * (p.y - 143.0) : 21.4 - 0.95 * (p.y - 149.5), z = t - 0.16 * p.x * p.x, k = smoothstep(0.0, 0.6, z - p.z) * smoothstep(6.0, 5.0, abs(p.x)); p.z = mix(p.z, z, k); wN = normalize(mix(wN, normalize(vec3(0.32 * p.x, p.y < 149.5 ? -0.42 : 0.95, 1.0)), k)); }`, off:'cl < 0.5 ? (p.y > 100.0 ? 1.1 * smoothstep(109.5, 111.5, p.y) : 0.07 * smoothstep(85.0, 84.0, p.y)) : p.y > 139.5 ? (p.y > 153.4 + 0.30 * (p.z - 8.0) ? 1.0 * smoothstep(0.0, 1.0, p.y - 153.4 - 0.30 * (p.z - 8.0)) : 0.55 * smoothstep(11.0, 12.5, p.z) * smoothstep(142.6, 143.6, p.y) * smoothstep(151.4, 150.6, p.y) * smoothstep(6.0, 5.0, abs(p.x))) : p.y > 79.0 ? 1.3 * smoothstep(79.0, 80.0, p.y) * smoothstep(1.0, 0.0, p.y - (p.z > 7.0 ? 131.5 + 1.2 * abs(p.x) : 138.6)) + 0.8 * smoothstep(80.0, 79.0, p.y) : p.y > 7.0 ? 0.8 + 0.5 * smoothstep(40.0, 10.0, p.y) : 0.7',
    at:`if (cl < 0.5) { if (p.y > 110.5) return vec4(uCl, 1.0); if (p.y < 84.5) return vec4(0.09, 0.20, 0.42, 2.0); return vec4(0.0); }
      if (p.y > 139.5) { if (p.y > 153.8 + 0.30 * (p.z - 8.0)) return vec4(uCap, 1.0); if (p.z > 11.6 && p.y > 143.0 && p.y < 151.1 && abs(p.x) < 5.6) return vec4(0.50, 0.66, 0.74, 1.0); return vec4(0.0); }
      if (p.y > (p.z > 7.0 ? 132.0 + 1.2 * abs(p.x) : 139.0)) return vec4(0.0); if (p.y > 79.5) return vec4(uCl * (p.y < 81.0 ? 0.8 : 1.0), 1.0); if (p.y > 7.2) return vec4(uCl * 0.92, 1.0); return vec4(p.y < 0.4 ? vec3(0.55) : vec3(0.03, 0.035, 0.045), 2.0);`}};
/** The skin of a person with what is worn. wear: shorts, gown, scrubs; fem: a woman's hair; tone: factor on the color of the skin; cloth, cap: colors (linear) of scrubs; bed: the top of the mattress as a plane (direction, distance), where the body lies in its own shade and is flattened; heat: 1 shows where the body touches the bed (yellow) and where bone presses (red); spot: a marked place with its size. */
// where bone lies close under the skin and presses on the bed when the body lies on its belly with the face to the left: x, y, z, size
const HOT = [[-5.9, 150.4, 14.2, 3.6], [-3.4, 143.8, 18.2, 2.8], [-4.8, 157.2, 15.6, 3.2], [-8.6, 151, 7.4, 3], [-14.6, 131.4, 13.4, 4.4], [14.6, 131.4, 13.4, 4.4], [-7.4, 121, 22, 5.2], [7.4, 121, 22, 5.2], [-11.4, 92.5, 17.5, 4.4], [11.4, 92.5, 17.5, 4.4], [-7.8, 43, 13, 4.2], [7.8, 43, 13, 4.2], [-9.6, 2.4, 20, 4], [9.6, 2.4, 20, 4], [-8, 9.6, 12.4, 3.2], [8, 9.6, 12.4, 3.2]];
// the part of the trunk that can be made of glass, so that the chest shows what is inside: 0 no, 1 yes, 2 yes but the arms stay as they are
const GLASS = 'float glassAt(vec3 p, float cl) { float a = smoothstep(97.5, 101.0, p.y), b = smoothstep(105.0, 112.0, p.y); return (uGlass > 1.5 ? max(a, b) * smoothstep(0.62, 0.38, vArm) : cl > 0.5 ? max(a, b) : b) * (1.0 - smoothstep(134.0, 139.5, p.y)); }\n';
export function skinMat(THREE, {wear = 'shorts', fem = false, tone = [1, 1, 1], cloth = [0.05, 0.16, 0.24], cap = [0.12, 0.25, 0.36], bed = null, heat = null, spot = null, glass = null, pane = false} = {}) {
  const W = WEAR[wear], own = {uCl:{value:new THREE.Vector3(...cloth)}, uCap:{value:new THREE.Vector3(...cap)}, uTone:{value:new THREE.Vector3(...tone)}, uBed:bed || {value:new THREE.Vector4(0, 0, 0, -1e4)}, uHeat:heat || {value:0}, uSpot:spot || {value:new THREE.Vector4()}, uHot:{value:HOT.map(a => new THREE.Vector4(...a))}, uGlass:glass || {value:0}}, F = `uniform vec3 uCl; uniform vec3 uCap; uniform vec3 uTone;\nvec4 wearAt(vec3 p, float cl) { ${W.at} return vec4(0.0); }\n`;
  return U => { const m = new THREE.MeshStandardMaterial({color:0xd9a68c, roughness:0.55, ...(pane ? {transparent:true, depthWrite:false} : {})}); m.userData.fem = fem; if (pane) m.userData.x3b = 1;
    m.onBeforeCompile = sh => { hinge(sh, U, `attribute float aCloth; attribute float ao; uniform vec4 uBed; uniform vec4 uDent; uniform float uDentR; varying float vCl; varying float vArm; varying float vAo; varying vec3 vSP; varying float vBD; vec3 wN;\nfloat wearOff(vec3 p, float cl) { return ${W.off}; }
        vec3 dressed() { float cl = aCloth; vec3 p = position + normal * wearOff(position, cl); wN = normal; ${W.hang || ''} if (uDent.w != 0.0 && cl > 0.5) { vec3 dq = position - uDent.xyz; p.z += uDent.w * exp(-dot(dq, dq) / uDentR); } return p; }\n#define START dressed()\n`); Object.assign(sh.uniforms, own);
      sh.vertexShader = sh.vertexShader.replace('bend(); vec3 transformed = bP;', 'bend(); vCl = aCloth; vArm = aB0.y; vSP = position; vAo = ao; vec3 transformed = bP;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n bend(); objectNormal = wN;').replace('#include <project_vertex>', `vec4 wPl = modelMatrix * vec4(transformed, 1.0); vBD = dot(uBed.xyz, wPl.xyz) - uBed.w; if (vBD < 0.0) wPl.xyz += uBed.xyz * (1.6 * (exp(vBD / 1.6) - 1.0) - vBD);
 vec4 mvPosition = viewMatrix * wPl; gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = 'varying float vCl; varying float vArm; varying float vAo; varying vec3 vSP; varying float vBD; uniform float uHeat; uniform float uGlass; uniform vec4 uSpot; uniform vec4 uHot[16];\n' + NOISE + GLASS + F + sh.fragmentShader.replace('#include <common>', '#include <common>\n#define R3D_NOT wK.a > 0.5')
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 wK = wearAt(vSP, vCl); float rgh = 0.0, wH = 0.0; ${pane ? 'float gA = glassAt(vSP, vCl); if (gA <= 0.5) discard; float gF = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a = mix(1.0, (uGlass > 1.5 ? 0.52 : 0.08) + 0.45 * gF * gF * gF, smoothstep(0.5, 0.95, gA));' : 'if (uGlass > 0.5 && glassAt(vSP, vCl) > 0.5) discard;'}
        if (wK.a > 1.5) { diffuseColor.rgb = wK.rgb; wH = 0.05 * nS(vSP * 1.4); }
        else if (wK.a > 0.5) { vec3 q = vSP + 1.2 * nS(vSP * 0.23); diffuseColor.rgb = wK.rgb * (0.94 + 0.06 * sin(vSP.y * 41.0) * sin((vSP.x + vSP.z) * 41.0)); wH = 0.55 * nS(q * vec3(0.42, 0.17, 0.42)) + 0.3 * nS(q * vec3(0.8, 0.42, 0.8) + 7.0) + 0.1 * nS(q * vec3(1.9, 1.1, 1.9)); diffuseColor.rgb *= 0.86 + 0.18 * wH; }
        else { float n1 = nS(vSP * 0.35), n2 = nS(vSP * 1.7 + 9.0); diffuseColor.rgb *= mix(vec3(1.03, 0.97, 0.95), vec3(0.98, 1.02, 1.03), n1) * (0.965 + 0.07 * n2); rgh = 0.12 * (n2 - 0.5); }
        diffuseColor.rgb *= mix(wK.a > 0.5 ? vec3(0.45) : vec3(0.42, 0.24, 0.20), vec3(1.0), smoothstep(0.0, 0.9, vAo)); ${pane ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.80, 0.92), (uGlass > 1.5 ? 0.12 : 0.85) * smoothstep(0.5, 0.95, gA));' : ''}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = wK.a > 1.5 ? 0.42 : wK.a > 0.5 ? 0.95 : clamp(roughnessFactor + rgh, 0.0, 1.0);')
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n if (wK.a < 0.5) diffuseColor.rgb *= uTone; if (uHeat < 0.5) diffuseColor.rgb *= mix(vec3(0.34, 0.27, 0.25), vec3(1.0), smoothstep(-2.0, 7.0, vBD));
 else { float hq = 0.0; for (int i = 0; i < 16; i++) hq = max(hq, smoothstep(1.0, 0.25, length((vSP - uHot[i].xyz) * vec3(1.0, 1.0, 0.35)) / uHot[i].w)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.60, 0.10), 0.62 * smoothstep(0.9, -1.6, vBD)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.012, 0.012), 0.95 * hq); }
 if (uSpot.w > 0.0 && vCl > 0.5) { vec2 sq = vec2(vSP.x - uSpot.x, (vSP.y - uSpot.y) * 0.62); float sd = length(sq) / uSpot.w; if (abs(vSP.z - uSpot.z) < 8.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.66, 0.05), 0.55 * smoothstep(1.0, 0.9, sd) + 0.4 * smoothstep(0.08, 0.03, abs(sd - 0.96))); }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (wK.a > 0.5) normal = bBump(normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), wH);')
        .replace('void main() {', BUMP + 'void main() {'); };
    m.customProgramCacheKey = () => 'bedside ' + wear + (pane ? ' pane ' : '') + import.meta.url; return m; };
}

// ---- the things around the patient. World: the patient's head to the left (-x), the mattress at y = 0, the floor 86 cm below, z toward the viewer
export const FLOOR = -86;
const ghost = m => { m.userData.ghost = true; if (m.material) m.material.userData.x3b = 1; return m; };      // no tissue (../real3d.js) and no speckle (../anat3d.js) for these
/** A box with round edges: r is the radius, puff: how much the flat sides swell like a pillow. */
export function rbox(THREE, w, h, d, r, mat, puff = 0) {
  const n = 14, g = new THREE.BoxGeometry(2, 2, 2, n, n, n), a = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3(), I = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const e = [v.x, v.y, v.z], c = e.map((t, k) => { const u = Math.min(1, Math.abs(t) / 0.72); return Math.sign(t) * u * I[k]; }), o = e.map(t => Math.sign(t) * Math.max(0, (Math.abs(t) - 0.72) / 0.28)); q.set(...o); if (q.length() < 1e-4 || Math.max(...e.map(Math.abs)) < 0.999) q.set(...e); const f = e.findIndex(t => Math.abs(t) > 0.999); if (f >= 0) { o[f] = Math.sign(e[f]) * Math.max(Math.abs(o[f]), 1e-3); const s = o.map((t, k) => k === f ? Math.sign(e[f]) : Math.tan(t * Math.PI / 4)); q.set(...s); }
    q.normalize(); let y = c[1] + q.y * r; if (puff) y += Math.sign(v.y) * puff * (1 - (v.x * v.x) ** 1.4) * (1 - (v.z * v.z) ** 1.4) * Math.abs(v.y); a.setXYZ(i, c[0] + q.x * r, y, c[2] + q.z * r); }
  g.computeVertexNormals(); weld(g); return ghost(new THREE.Mesh(g, mat));
}
// one normal for points that lie on the same place (the six sides of a box each have their own)
function weld(g) { const a = g.attributes.position, n = g.attributes.normal, M = new Map(); for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map(t => Math.round(t * 50)).join(), s = M.get(k) || M.set(k, [0, 0, 0, []]).get(k); s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); s[3].push(i); } for (const s of M.values()) { const l = Math.hypot(s[0], s[1], s[2]) || 1; for (const i of s[3]) n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); } }
/** Cloth: weave and wrinkles, and the shade of what lies on it (SH: from shade()). fold: how deep the wrinkles are. */
export function clothMat(THREE, color, {SH = null, fold = 1, size = 1} = {}) {
  const m = new THREE.MeshStandardMaterial({color, roughness:0.96}); if (SH) m.userData.shade = SH;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, {uFold:{value:fold}, uSize:{value:size}, uSh:{value:SH ? SH.tex : null}});
    sh.vertexShader = 'varying vec3 vWP; varying vec3 vOP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vOP = position; vWP = position + vec3(0.0, -7.0, 0.0);');
    sh.fragmentShader = 'varying vec3 vWP; varying vec3 vOP; uniform float uFold; uniform float uSize; uniform sampler2D uSh;\n' + NOISE + sh.fragmentShader.replace('void main() {', BUMP + 'void main() {').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vOP * uSize + 2.4 * nS(vOP * uSize * 0.09); float wH = uFold * (0.9 * nS(q * vec3(0.10, 0.2, 0.26)) + 0.4 * nS(q * vec3(0.31, 0.3, 0.52) + 5.0) + 0.12 * nS(q * vec3(1.1, 1.0, 1.4)));
      diffuseColor.rgb *= (0.955 + 0.045 * sin(vOP.x * 27.0) * sin((vOP.z + vOP.y) * 27.0)) * (0.93 + 0.05 * wH / max(uFold, 0.01));
      ${SH ? 'float sH = texture2D(uSh, (vWP.xz + vec2(105.0, 50.0)) / vec2(210.0, 100.0)).r; diffuseColor.rgb *= mix(vec3(1.0), vec3(0.30, 0.33, 0.38), sH * smoothstep(-6.0, -0.5, vWP.y));' : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n normal = bBump(normalize(vNormal), wH);'); };
  m.customProgramCacheKey = () => 'bedside cloth ' + !!SH + import.meta.url; return m;
}
/** The soft shade under a body: how close it is to the mattress at each place. */
export function shade(THREE) {
  const W = 105, H = 50, A = new Float32Array(W * H), T = new Float32Array(W * H), D = new Uint8Array(W * H), tex = new THREE.DataTexture(D, W, H, THREE.RedFormat); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1;
  const blur = (a, b) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const u = x + k; if (u < 0 || u >= W) continue; s += a[y * W + u]; n++; } b[y * W + x] = s / n; } for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const u = y + k; if (u < 0 || u >= H) continue; s += b[u * W + x]; n++; } a[y * W + x] = s / n; } };
  return {tex, from(...clouds) { A.fill(0); for (const L of clouds) for (let i = 0; i < L.length; i += 3) { const y = L[i+1]; if (y > 40 || y < -9) continue; const x = Math.round((L[i] + 105) / 2), z = Math.round((L[i+2] + 50) / 2); if (x < 0 || z < 0 || x >= W || z >= H) continue; const v = Math.exp(-Math.max(0, y) / 7), k = z * W + x; if (v > A[k]) A[k] = v; } blur(A, T); blur(A, T); for (let i = 0; i < A.length; i++) D[i] = 255 * Math.min(1, A[i] * 1.25); tex.needsUpdate = true; }};
}
/** A tube along points, like a hose with rings or a smooth line; set() lays it anew. */
let RING = null;
function ribs(THREE) { if (RING) return RING; const n = 32, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = Math.round(255 * Math.pow(0.5 + 0.5 * Math.sin(i / n * 2 * Math.PI), 0.7)); d.set([v, v, v, 255], i * 4); } RING = new THREE.DataTexture(d, 1, n); RING.wrapS = RING.wrapT = THREE.RepeatWrapping; RING.magFilter = THREE.LinearFilter; RING.minFilter = THREE.LinearMipmapLinearFilter; RING.generateMipmaps = true; RING.needsUpdate = true; return RING; }
export function hose(THREE, {r = 1.1, n = 90, k = 10, ring = 0, mat}) {
  const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * (k + 1) * 3), N = new Float32Array(P.length), ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(ix); const uv = ring ? new Float32Array((n + 1) * (k + 1) * 2) : null; if (ring) { g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); mat.bumpMap = ribs(THREE); mat.bumpScale = 0.55 * ring; } const m = ghost(new THREE.Mesh(g, mat)); m.frustumCulled = false; const t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Vector3();
  m.set = pts => { const c = new THREE.CatmullRomCurve3(pts.map(a => Array.isArray(a) ? new THREE.Vector3(...a) : a), false, 'centripetal'); c.arcLengthDivisions = 60; const l = c.getLength(); m.curve = c; let first = true;
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, p); c.getPointAt(Math.min(1, i / n + 0.004), t); c.getPointAt(Math.max(0, i / n - 0.004), q); t.sub(q).normalize(); if (first) { u.set(0, 1, 0); if (Math.abs(t.y) > 0.9) u.set(1, 0, 0); first = false; } u.addScaledVector(t, -u.dot(t)).normalize(); v.crossVectors(t, u); const R = r;
      for (let j = 0; j <= k; j++) { const w = j / k * 2 * Math.PI, a = Math.cos(w), b = Math.sin(w), o = (i * (k + 1) + j) * 3; if (uv) { uv[o / 3 * 2] = j / k; uv[o / 3 * 2 + 1] = i / n * l / ring; } for (const [h, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { N[o+h] = u[e] * a + v[e] * b; P[o+h] = p[e] + N[o+h] * R; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; if (uv) g.attributes.uv.needsUpdate = true; return m; };
  return m;
}
/** Bed, floor, ventilator. on: SH, the shade on the mattress; port: where the hoses leave the ventilator. */
export function room(THREE, {screen = null} = {}) {
  const G = new THREE.Group(), BED = new THREE.Group(), SH = shade(THREE), std = (color, roughness = 0.5, more = {}) => new THREE.MeshStandardMaterial({color, roughness, ...more}), add = (m, x = 0, y = 0, z = 0, to = G) => { m.position.set(x, y, z); to.add(m); return m; }, box = (w, h, d, r, m) => rbox(THREE, w, h, d, r, m), cyl = (r, h, m, r2 = r) => ghost(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 26), m));
  const sheet = clothMat(THREE, 0xb9c9d6, {SH}), grey = std(0x9aa5ae, 0.45), dark = std(0x2c343c, 0.55), pale = std(0xd5dbe0, 0.4), rub = std(0x15181b, 0.8), blue = std(0x2b5f86, 0.45);
  G.add(BED); add(box(204, 14, 88, 4, sheet), 0, -7, 0, BED).name = 'mattress'; add(box(208, 5, 90, 2, grey), 0, -17, 0, BED); add(box(130, 9, 54, 3, dark), 0, -25, 0, BED); add(box(26, 34, 40, 5, dark), -38, -46, 0); add(box(26, 34, 40, 5, dark), 38, -46, 0); add(box(170, 8, 62, 3, grey), 0, -66, 0);
  for (const x of [-78, 78]) for (const z of [-27, 27]) { const w = add(cyl(8, 4, rub), x, FLOOR + 8, z); w.rotation.x = Math.PI / 2; add(cyl(2.4, 8, grey), x, FLOOR + 15, z); }
  for (const z of [-46.5, 46.5]) for (const x of [-46, 40]) add(box(64, 9, 2.6, 1.2, pale), x, -23, z, BED);      // the rails are down
  add(box(4, 46, 86, 2, pale), 106, -2, 0, BED); add(box(4.6, 20, 60, 2, blue), 106, 4, 0, BED);
  const c = document.createElement('canvas'), x = c.getContext('2d'), gr = (c.width = c.height = 256, x.createRadialGradient(128, 128, 20, 128, 128, 128)); gr.addColorStop(0, '#262f38'); gr.addColorStop(0.45, '#1a2129'); gr.addColorStop(1, '#0b0e12'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const sx = x.createRadialGradient(128, 128, 0, 128, 128, 62); sx.addColorStop(0, 'rgba(0,0,0,0.75)'); sx.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(0, 74); x.scale(1, 0.42); x.fillStyle = sx; x.fillRect(0, 0, 256, 256); x.restore();
  const ft = new THREE.CanvasTexture(c); ft.colorSpace = THREE.SRGBColorSpace; const fl = add(ghost(new THREE.Mesh(new THREE.CircleGeometry(290, 72), new THREE.MeshBasicMaterial({map:ft}))), 0, FLOOR, 0); fl.rotation.x = -Math.PI / 2;
  // the ventilator, at the head of the bed on the side of the viewer
  const V = add(new THREE.Group(), -136, 0, 30); V.rotation.y = 0.62; add(box(50, 7, 46, 3, dark), 0, FLOOR + 14, 0, V); for (const a of [-19, 19]) for (const b of [-17, 17]) { const w = add(cyl(5, 3.4, rub), a, FLOOR + 5.4, b, V); w.rotation.x = Math.PI / 2; }
  add(cyl(4.4, 62, grey), 0, FLOOR + 48, 0, V); add(box(38, 34, 32, 4, pale), 0, 8, 0, V); add(box(30, 9, 1.6, 0.7, dark), 0, -2, 16, V); const S = add(new THREE.Group(), 0, 44, 6, V); S.rotation.x = -0.16; add(box(50, 34, 4.6, 2, dark), 0, 0, 0, S); const pic = add(ghost(new THREE.Mesh(new THREE.PlaneGeometry(45, 29), screen ? new THREE.MeshBasicMaterial({map:screen, toneMapped:false}) : std(0x0b1a22, 0.3))), 0, 0, 2.45, S);
  const ports = [-7, 7].map((a, i) => { const p = add(cyl(1.9, 5, std(i ? 0xe8edf0 : 0x3a7fb5, 0.4)), a, -2, 18.5, V); p.rotation.x = Math.PI / 2; return p; });
  return {g:G, bed:BED, SH, vent:V, pic, port:(i, d = 0) => { G.updateMatrixWorld(true); return new THREE.Vector3(i ? 7 : -7, -2, 21 + d).applyMatrix4(V.matrixWorld); }, sheet, std, rbox:box, cyl};
}

/** Where a helper stands: feet at x, z, turned to face the direction yaw (degrees; 0 looks at the viewer), bent forward by lean degrees at the hips, up cm above the floor (on a step). */
export function stand(THREE, H, x, z, yaw, lean = 0, up = 0) {
  const b = lean * RAD, hip = new THREE.Vector3(0, 82, 8.6), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw * RAD).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), b));
  H.g.quaternion.copy(q); H.g.position.set(x, FLOOR + 82.8 + up, z).sub(hip.applyQuaternion(q)); H.legs = [-1, 1].map(s => ({u:[0.05 * s, -Math.cos(b), Math.sin(b)]})); return H;
}
