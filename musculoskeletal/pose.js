// The patient's arm in the position it is kept in: elbow bent to a right angle, forearm across the belly, thumb up. Slings, long arm casts and splints
// are built on the straight arm (casts.js measures the skin there) and are then carried along by the same movement, so they sit on the bent arm.
import {THREE, S, find1} from './core.js?v=653';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
const skin = () => S.parts.find(p => p.c === 'skin'), straight = p => p.geo.userData.base || p.geo.attributes.position.array;

/** The joints and axes of one arm. m: 1 left, -1 right. */
function joints(side, fr) {
  const m = side === 'L' ? 1 : -1, h = fr(find1('humerus', side)), r = fr(find1('radius', side)), u = fr(find1('ulna', side)), mc = fr(find1('third metacarpal bone', side)), A = h.at(0.05), E = h.at(0.97), W = r.at(1).add(u.at(1)).multiplyScalar(0.5), a = E.clone().sub(A), f = W.clone().sub(E), LA = a.length(), LF = f.length(); a.normalize(); f.normalize();
  return {m, A, S:h.at(0), E, W, a, f, LA, LF, H:mc.at(0.95), mid:a.clone().add(f).normalize(), flex:V().crossVectors(a, V(0, 0, 1)).normalize()};
}
/** How far a point takes part in each movement: [turning of the forearm, bending of the elbow, turning of the upper arm, lifting of the upper arm]. */
function weights(J, x, y, z) {
  const ex = x - J.E.x, ey = y - J.E.y, ez = z - J.E.z, t = ((x - J.A.x) * J.a.x + (y - J.A.y) * J.a.y + (z - J.A.z) * J.a.z) / J.LA;
  return [sm(0.08, 0.95, (ex * J.f.x + ey * J.f.y + ez * J.f.z) / J.LF), sm(-3.4, 3.4, ex * J.mid.x + ey * J.mid.y + ez * J.mid.z), sm(0.24, 0.86, t), sm(-0.04, 0.36, t)];
}
/** The skin that goes along (fx.js has marked which points belong to an arm) and each point's share in the movements. Around the armpit and the shoulder the shares are evened out over the surface, so that the skin of the chest gives way as real skin does. */
function armSkin(J) {
  const p = skin(), a = straight(p), of = p.geo.userData.limb, next = p.geo.userData.next, n = of.length, me = J.m > 0 ? 2 : 1, W = new Float32Array(n * 4), soft = [], ids = [];
  for (let i = 0; i < n; i++) { const x = a[i*3], y = a[i*3+1], z = a[i*3+2]; if (of[i] === me) W.set(weights(J, x, y, z), i * 4); if (x * J.m > 6 && y > J.E.y + 6 && y < J.S.y + 9) soft.push(i); }
  for (let r = 0; r < 70; r++) { const N = new Float32Array(soft.length * 4); soft.forEach((i, k) => { const q = next[i], f = sm(J.E.y + 6, J.E.y + 14, a[i*3+1]) * 0.8; for (let h = 0; h < 4; h++) { let s = 0; for (const j of q) s += W[j*4+h]; N[k*4+h] = W[i*4+h] + (s / (q.length || 1) - W[i*4+h]) * f; } }); soft.forEach((i, k) => { for (let h = 0; h < 4; h++) W[i*4+h] = N[k*4+h]; }); }
  for (let i = 0; i < n; i++) if (W[i*4] + W[i*4+1] + W[i*4+2] + W[i*4+3] > 2e-3) ids.push(i); return {ids:Uint32Array.from(ids), W:Float32Array.from(ids.flatMap(i => [W[i*4], W[i*4+1], W[i*4+2], W[i*4+3]]))};
}
const J0 = {}, SK = {};
/** opts, in degrees: elbow (bent), turn (upper arm turned inward), thumb (forearm turned until the thumb points up), lift (upper arm raised forward, so that the forearm lies in front of the belly). */
export function armPose(side, fr, {elbow = 90, turn = 50, thumb = 80, lift = 0} = {}) {
  const J = J0[side] ||= joints(side, fr), p = skin(); if (!p) return null; const {ids, W} = SK[side] ||= armSkin(J);
  const T = [[J.E, J.f.clone().multiplyScalar(J.m), thumb * RAD], [J.E, J.flex, elbow * RAD], [J.A, J.a.clone().multiplyScalar(J.m), turn * RAD], [J.S, V(-1, 0, 0), lift * RAD]].map(([o, x, g]) => [o.x, o.y, o.z, x.x, x.y, x.z, g]), q = [0, 0, 0, 0, 0, 0];
  // turns a point (q 0-2) and a direction (q 3-5) around the four axes, each by its share
  const move = (W, o, k) => { for (let t = 0; t < 4; t++) { const [ox, oy, oz, x, y, z, g] = T[t], w = W[o+t]; if (w < 1e-4 || !g) continue; const an = g * w * k, c = Math.cos(an), s = Math.sin(an);
    for (let h = 0; h < 6; h += 3) { const a = q[h] - (h ? 0 : ox), b = q[h+1] - (h ? 0 : oy), d = q[h+2] - (h ? 0 : oz), e = (a * x + b * y + d * z) * (1 - c); q[h] = a * c + (y * d - z * b) * s + x * e + (h ? 0 : ox); q[h+1] = b * c + (z * a - x * d) * s + y * e + (h ? 0 : oy); q[h+2] = d * c + (x * b - y * a) * s + z * e + (h ? 0 : oz); } } };
  const src = new Float32Array(ids.length * 3), nsr = new Float32Array(ids.length * 3), off = new Float32Array(ids.length * 3); let now = 0;   // off: how far the injury has moved this point
  { const a = straight(p); for (let j = 0; j < ids.length; j++) for (let h = 0; h < 3; h++) src[j*3+h] = a[ids[j]*3+h]; }
  const P = {J, k:0, on:true,
    /** keeps the straight arm as the injury has left it (an arm that is supported no longer sags); called once here and each time the simulator has written the skin again */
    fresh() { const a = p.geo.attributes.position.array, b = p.geo.attributes.normal.array; for (let j = 0; j < ids.length; j++) for (let h = 0; h < 3; h++) { off[j*3+h] = a[ids[j]*3+h] - src[j*3+h]; const nb = p.geo.userData.nbase; nsr[j*3+h] = nb ? b[ids[j]*3+h] + (nb[ids[j]*3+h] - b[ids[j]*3+h]) * W[j*4+3] : b[ids[j]*3+h]; } now = 0; P.set(P.k); },
    set(k) { P.k = k; const kk = P.on ? k : 0; if (kk === now) return; now = kk; const g = p.geo, a = g.attributes.position.array, b = g.attributes.normal.array;
      for (let j = 0; j < ids.length; j++) { const i = ids[j] * 3, o = j * 3; for (let h = 0; h < 3; h++) { q[h] = src[o+h]; q[h+3] = nsr[o+h]; } if (kk > 0) move(W, j * 4, kk); const f = 1 - kk * W[j*4+3]; for (let h = 0; h < 3; h++) { a[i+h] = q[h] + off[o+h] * f; b[i+h] = q[h+3]; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; },
    /** where a point of the straight arm is in the end */
    map(v) { q[0] = v.x; q[1] = v.y; q[2] = v.z; q[3] = q[4] = q[5] = 0; const w = weights(J, v.x, v.y, v.z); move(w, 0, 1); return V(q[0], q[1], q[2]); },
    twist:v => weights(J, v.x, v.y, v.z)[0] * thumb / 360 * J.m,   // how far the forearm is turned here, in turns
    /** a sleeve made on the straight arm goes along with it */
    wear(m) { const g = m.geometry, a = g.attributes.position.array, b = g.attributes.normal.array, p1 = new Float32Array(a.length), n1 = new Float32Array(a.length); for (let i = 0; i < a.length; i += 3) { for (let h = 0; h < 3; h++) { q[h] = a[i+h]; q[h+3] = b[i+h]; } const w = weights(J, a[i], a[i+1], a[i+2]); move(w, 0, 1); for (let h = 0; h < 3; h++) { p1[i+h] = q[h]; n1[i+h] = q[h+3]; } }
      m.userData.worn = [a.slice(), b.slice(), p1, n1]; P.lay(m); },
    lay(m) { const w = m.userData.worn; if (!w) return; const g = m.geometry, o = P.on ? 2 : 0; g.attributes.position.array.set(w[o]); g.attributes.normal.array.set(w[o+1]); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingBox = null; g.computeBoundingSphere(); },
    /** the bent arm is shown only under whole skin; bones and muscles stay straight */
    show(on, list) { if (P.on === on) return; P.on = on; P.set(P.k); for (const m of list) P.lay(m); },
    off() { P.on = true; P.set(0); }};
  P.fresh(); return P;
}

/** Where a line from o in the direction d first meets the skin of the trunk (arms left out): the point, with the surface direction there as .n. */
function hit(o, d) { const p = skin(), a = straight(p), of = p.geo.userData.limb, ix = p.geo.index.array, ray = new THREE.Ray(o, d), A = V(), B = V(), C = V(), q = V(), x = Math.abs(d.x) > 0.9, y = Math.abs(d.y) > 0.9, g = x ? 1 : 0, h = y || x ? 2 : 1, og = x ? o.y : o.x, oh = h === 2 ? o.z : o.y; let best = Infinity, n = null;
  for (let t = 0; t < ix.length; t += 3) { if (of[ix[t]]) continue; const i = ix[t] * 3, j = ix[t+1] * 3, k = ix[t+2] * 3; if (Math.min(a[i+g], a[j+g], a[k+g]) > og || Math.max(a[i+g], a[j+g], a[k+g]) < og || Math.min(a[i+h], a[j+h], a[k+h]) > oh || Math.max(a[i+h], a[j+h], a[k+h]) < oh) continue;
    if (ray.intersectTriangle(A.fromArray(a, i), B.fromArray(a, j), C.fromArray(a, k), false, q)) { const e = q.distanceTo(o); if (e < best) { best = e; n = V().crossVectors(B.sub(A), C.sub(A)).normalize(); if (n.dot(d) > 0) n.negate(); } } }
  return n && Object.assign(o.clone().addScaledVector(d, best), {n}); }
/** A band pulled tight over the body through the points P (each with the way out of the body there): it bridges hollows as cloth does. */
function tight(P) { const n = P.length, h = P.map(q => q.h); for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) for (let k = i + 1; k < j; k++) { const f = (k - i) / (j - i), v = h[i] + (h[j] - h[i]) * f; if (v > P[k].h) P[k].h = v; } return P; }
/** The strap of a sling: from the hand up to the other side of the neck, over the shoulder, down across the back and around the flank to the elbow. Returns its points (p) with the way out of the body there (n). */
export function strapPath(P, fr) {
  const J = P.J, m = J.m, c7 = find1('seventh cervical vertebra', 'M').box.getCenter(V()), hand = P.map(fr(find1('third metacarpal bone', m > 0 ? 'L' : 'R')).at(0.25)), elb = P.map(J.E.clone().addScaledVector(J.a, -2)), nx = -m * 7.6, out = [], N = 12;
  const over = z => { const h = hit(V(nx, c7.y + 7, z), V(0, -1, 0)) || Object.assign(V(nx, c7.y, z), {n:V(0, 1, 0)}); return {p:h.clone().addScaledVector(h.n, 0.55), n:h.n.clone().lerp(V(0, 1, 0), 0.25).normalize()}; };
  const crest = [over(c7.z + 4.5), over(c7.z + 1.5), over(c7.z - 1.5)], f0 = crest[0].p, b0 = crest[2].p, front = [], back = [];
  for (let i = 0; i <= N; i++) { const f = i / N * 0.96, x = hand.x + (nx - hand.x) * f, y = hand.y - 1.5 + (f0.y - hand.y + 1.5) * f, h = hit(V(x, y, 60), V(0, 0, -1)); front.push({x, y, h:i === 0 ? hand.z + 1.5 : h ? h.z + 0.4 : -99}); }
  const ex = m * 10.5, ey = elb.y + 11; for (let i = 1; i <= N; i++) { const f = i / N, x = nx + (ex - nx) * f, y = b0.y + (ey - b0.y) * (1 - (1 - f) ** 1.5), h = hit(V(x, y, -60), V(0, 0, 1)); back.push({x, y, h:h && h.z < 12 ? -h.z + 0.4 : -99}); }
  tight(front).forEach((q, i) => out.push({p:V(q.x, q.y, q.h), n:V(0, 0.12, 1).lerp(crest[0].n, sm(N - 4, N + 1, i)).normalize()})); out.push(...crest); tight(back).forEach((q, i) => out.push({p:V(q.x, q.y, -q.h), n:V(m * 0.15, 0.12, -1).lerp(crest[2].n, 1 - sm(0, 4, i + 1)).normalize()}));
  for (const [z, y] of [[-5, 8], [2, 5]]) { const h = hit(V(m * 60, elb.y + y, z), V(-m, 0, 0)); out.push({p:V((h ? h.x : m * 16) + m * 0.7, elb.y + y, z), n:V(m, 0.1, z < 0 ? -0.5 : -0.2).normalize()}); }
  out.push({p:elb.clone().add(V(m * 1.5, 1, -3.4)), n:V(m, 0, -0.6).normalize()}); return out;
}
/** A flat band along such a path. */
export function band(path, w, thick = 0.12) {
  const c = new THREE.CatmullRomCurve3(path.map(q => q.p), false, 'centripetal'), N = 160, pos = [], uv = [], idx = [], L = c.getLength(); let side = null;
  for (let i = 0; i <= N; i++) { const t = c.getUtoTmapping(i / N), p = c.getPoint(t), g = c.getTangent(t), x = t * (path.length - 1), a = Math.min(path.length - 2, Math.floor(x)), n = path[a].n.clone().lerp(path[a+1].n, x - a); n.addScaledVector(g, -n.dot(g)).normalize(); const s = V().crossVectors(g, n).normalize(); side = side ? side.lerp(s, 0.35).normalize() : s;
    for (const [e, o] of [[-1, 0], [-0.94, 1], [0, 1.35], [0.94, 1], [1, 0]]) { const v = p.clone().addScaledVector(side, e * w / 2).addScaledVector(n, o * thick); pos.push(v.x, v.y, v.z); uv.push((e + 1) / 2, i / N * L / w); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx); G.computeVertexNormals(); return G;
}
