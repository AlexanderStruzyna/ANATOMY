// Casts, splints and bandages made from the patient's own outline: the skin is cut at many places along the limb, the one loop that goes around the
// limb is measured there, and a smooth sleeve with padding, tape turns and rounded edges is laid over it. Rows of the sleeve are drawn one after the
// other, so a cast is seen being rolled on turn by turn (setDrawRange).
import {THREE, S, find1, landmark} from './core.js?v=1223';
import {band, strapPath} from './pose.js?v=1223';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NA = 72;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The outline of the skin (its outer surface; the mesh has an inner one too) in the plane through c with normal n: distance from its middle in NA directions, starting at the direction ref. */
export function skinLoop(c, n, ref, own, all, noarm, arm) {   // arm: only the skin that belongs to this arm (1 right, 2 left), also where it runs into the chest
  const sk = S.parts.find(p => p.c === 'skin'); if (!sk) return null;
  const a = sk.geo.userData.base || sk.geo.attributes.position.array, ix = sk.geo.index.array, nv = a.length / 3, d = n.dot(c), h = skinLoop.h ||= new Float32Array(nv);
  for (let i = 0; i < nv; i++) h[i] = a[i*3] * n.x + a[i*3+1] * n.y + a[i*3+2] * n.z - d;
  const w = V().crossVectors(n, ref).normalize(), u = V().crossVectors(w, n).normalize(), pt = new Map(), nb = new Map(), key = (i, j) => i < j ? i * nv + j : j * nv + i;
  const cross = (i, j) => { const k = key(i, j); if (!pt.has(k)) { const e = h[i] / (h[i] - h[j]), x = a[i*3] + (a[j*3] - a[i*3]) * e - c.x, y = a[i*3+1] + (a[j*3+1] - a[i*3+1]) * e - c.y, z = a[i*3+2] + (a[j*3+2] - a[i*3+2]) * e - c.z; pt.set(k, [x * u.x + y * u.y + z * u.z, x * w.x + y * w.y + z * w.z]); nb.set(k, []); } return k; };
  const of = (noarm || arm) && sk.geo.userData.limb; for (let t = 0; t < ix.length; t += 3) { const i = ix[t], j = ix[t+1], k = ix[t+2]; if (of && (arm ? of[i] !== arm || of[j] !== arm || of[k] !== arm : of[i] && of[j] && of[k])) continue; const A = h[i] >= 0, B = h[j] >= 0, C = h[k] >= 0; if (A === B && B === C) continue;
    const [p, q] = A === B ? [cross(j, k), cross(k, i)] : B === C ? [cross(i, j), cross(k, i)] : [cross(i, j), cross(j, k)]; nb.get(p).push(q); nb.get(q).push(p); }
  const seen = new Set(), loops = []; for (const k0 of pt.keys()) { if (seen.has(k0)) continue; const L = []; let k = k0; while (k !== undefined && !seen.has(k)) { seen.add(k); L.push(pt.get(k)); k = nb.get(k).find(x => !seen.has(x)); } if (L.length > 7) loops.push(L); }
  let best = null, bs = Infinity; for (const L of loops) { let inn = false, ar = 0, cx = 0, cy = 0, W = 0; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [x1, y1] = L[i], [x2, y2] = L[j]; if ((y1 > 0) !== (y2 > 0) && 0 < (x2 - x1) * -y1 / (y2 - y1) + x1) inn = !inn; ar += x1 * y2 - x2 * y1; const l = Math.hypot(x1 - x2, y1 - y2); cx += (x1 + x2) / 2 * l; cy += (y1 + y2) / 2 * l; W += l; }
    cx /= W; cy /= W; ar = Math.abs(ar) / 2; if (ar < 0.6) continue; const s = inn ? -ar : Math.hypot(cx, cy) > (all || 3) ? Infinity : 1e4 + Math.hypot(cx, cy) * 100; if (s < bs) { bs = s; best = {L, x:cx, y:cy, ar}; } }
  if (all && best) { const segs = []; for (const L of loops) { const x = L.reduce((a, q) => a + q[0], 0) / L.length, y = L.reduce((a, q) => a + q[1], 0) / L.length; if (Math.hypot(x, y) < all) segs.push(L); } best.more = segs; }   // all: every outline this near to the point (both thighs), as one
  if (!best) return null; const r = new Float32Array(NA), ox = own ? 0 : best.x, oy = own ? 0 : best.y;   // own: measured from the point itself, not from the middle of the outline
  for (let j = 0; j < NA; j++) { const t = j / NA * 2 * Math.PI, X = Math.cos(t), Y = Math.sin(t); for (const L of best.more || [best.L]) for (let i = 0, k = L.length - 1; i < L.length; k = i++) { const x1 = L[i][0] - ox, y1 = L[i][1] - oy, ex = L[k][0] - ox - x1, ey = L[k][1] - oy - y1, D = X * ey - Y * ex; if (Math.abs(D) < 1e-9) continue; const s = (x1 * ey - y1 * ex) / D, q = (x1 * Y - y1 * X) / D; if (s > 0 && q >= 0 && q <= 1 && s > r[j]) r[j] = s; } }
  return {c:c.clone().addScaledVector(u, ox).addScaledVector(w, oy), u, w, n:n.clone(), r, ar:best.ar};
}

/** Measures the limb at stations [{c, n}] and smooths the result. ref: the direction that counts as the front. A station with thumb (the side it is on, 1 or -1) leaves the thumb out:
 *  that side is held to the width of the other one. A station with cap goes no further out than that (cm): the base of the thumb, where the plane also cuts the palm. most: leave out the stations at either end that are much wider than the usual one (where a thumb joins the palm, or the arm the chest). */
export function limb(st, ref = V(0, 0, 1), {most} = {}) {
  let R = []; const s0 = st[0]?.arm; for (const s of st) { const l = skinLoop(s.c, s.n, s.ref || ref, s.thumb || s.all || s.own, s.all, s.noarm, s.arm); if (l) { l.thumb = s.thumb; l.cap = s.cap; R.push(l); } } if (R.length < 3) return null;
  if (most) { const q = R.map(l => l.ar).sort((x, y) => x - y), a = q[Math.floor(q.length * 0.4)]; let i = R.length - 1; while (i > 0 && R[i].ar > a * most) i--; R.length = i + 1; while (i > 0 && R[i-1].ar < a * most) i--; R = R.slice(i); if (R.length < 3) return null; }
  for (const l of R) if (l.cap) for (let j = 0; j < NA; j++) l.r[j] = Math.min(l.r[j], l.cap);
  for (const l of R) if (l.thumb) { const q = l.r.slice(); for (let j = 0; j < NA; j++) if (Math.sin(j / NA * 2 * Math.PI) * l.thumb > 0) l.r[j] = Math.min(q[j], q[(NA - j) % NA] * 1.08 + 0.15); }
  for (const l of R) { const q = l.r.slice(); for (let j = 0; j < NA; j++) l.r[j] = [0, 1, 2, 3, 4].map(k => q[(j + k + NA - 2) % NA]).sort((x, y) => x - y)[2]; }   // a single direction that sticks out is a fault of the measuring, not of the limb
  for (const l of R) { const o = [...l.r].sort((x, y) => x - y), hit = o.filter(x => x > 0), md = s0 && hit.length ? hit[hit.length >> 1] : o[NA >> 1]; l.open = NA - hit.length; for (let j = 0; j < NA; j++) l.r[j] ||= md; l.raw = l.r.slice(); }
  for (let k = 0; k < 3; k++) { const c = R.map(l => l.c.clone()); for (let i = 1; i < R.length - 1; i++) R[i].c.copy(c[i-1]).add(c[i]).add(c[i]).add(c[i+1]).multiplyScalar(0.25); }
  for (let k = 0; k < 3; k++) { const q = R.map(l => l.r.slice()); for (let i = 0; i < R.length; i++) for (let j = 0; j < NA; j++) R[i].r[j] = (q[Math.max(0, i-1)][j] + q[Math.min(R.length-1, i+1)][j] + q[i][(j+1) % NA] + q[i][(j+NA-1) % NA] + 2 * q[i][j]) / 6; }
  let s = 0; R.forEach((l, i) => { if (i) s += l.c.distanceTo(R[i-1].c); l.s = s; }); R.len = s; return R;
}
export const lerpRow = (R, s) => { let i = 0; while (i < R.length - 2 && R[i+1].s < s) i++; const a = R[i], b = R[i+1], k = (s - a.s) / Math.max(1e-6, b.s - a.s), c = a.c.clone().lerp(b.c, k), kk = Math.min(1, Math.max(0, k)); return {c, u:a.u.clone().lerp(b.u, kk).normalize(), w:a.w.clone().lerp(b.w, kk).normalize(), r:j => a.r[j] + (b.r[j] - a.r[j]) * kk, raw:j => a.raw[j] + (b.raw[j] - a.raw[j]) * kk}; };
/** A sleeve over the measured limb between the places s0 and s1 (cm along it). prof: [[place from the start, distance from the skin], ...] with rounded ends; pitch: cm per turn of tape; arc: [middle, half width] in turns for a slab; both may be functions of the place. */
export function sleeve(R, {s0 = 0, s1 = R.len, pad = 0.6, base = 0.1, round = 0.22, pitch = 4.2, step = 0.45, arc, ru = 8, bump} = {}) {
  const rows = [[s0 + round * 0.3, base], [s0 + round * 0.02, base + (pad - base) * 0.45], [s0 + round * 0.25, base + (pad - base) * 0.85]], n = Math.max(3, Math.round((s1 - s0 - 2 * round) / step)); for (let i = 0; i <= n; i++) rows.push([s0 + round + (s1 - s0 - 2 * round) * i / n, pad]);
  rows.push([s1 - round * 0.25, base + (pad - base) * 0.85], [s1 - round * 0.02, base + (pad - base) * 0.45], [s1 - round * 0.3, base]);
  const NC = arc ? 40 : NA, pos = [], uv = [], idx = [];
  for (const [s, p] of rows) { const L = lerpRow(R, s), A0 = typeof arc?.[0] === 'function' ? arc[0](L.c) : arc?.[0], H0 = typeof arc?.[1] === 'function' ? arc[1](L.c) : arc?.[1]; for (let j = 0; j <= NC; j++) { let f = j / NC, q = p; if (arc) { const e = f * 2 - 1; f = A0 + H0 * e; q = base + (p - base) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(e), 10))); } const x = ((f % 1) + 1) % 1 * NA, i = Math.floor(x) % NA, k = x - Math.floor(x), rr = Math.max(L.r(i) + (L.r((i+1) % NA) - L.r(i)) * k, L.raw(i) + (L.raw((i+1) % NA) - L.raw(i)) * k - 0.12) + q + (bump ? bump(s, f) : 0), t = f * 2 * Math.PI;
    const P = L.c.clone().addScaledVector(L.u, Math.cos(t) * rr).addScaledVector(L.w, Math.sin(t) * rr); pos.push(P.x, P.y, P.z); uv.push(arc ? (f - A0) * 6 : j / NC * ru, s / pitch + (arc ? 0 : j / NC)); } }
  const m = NC + 1; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < NC; j++) { const a = i * m + j; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (!arc) { const N = g.attributes.normal; for (let i = 0; i < rows.length; i++) { const a = i * m, b = a + NC, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x/l, y/l, z/l); N.setXYZ(b, x/l, y/l, z/l); } }
  return g;
}

/** Something made from the skin itself: the part of it where d(x, y, z, arm) is above 0 (cm inside its edge, on the straight body), lifted off by off cm, with small hollows bridged. The edge is cut clean and rolls down to the skin. */
export function fromSkin(d, off, {fr, even = 9, pitch = 6, rim = Infinity} = {}) {   // rim: only a strip this wide along the edge
  const p = S.parts.find(p => p.c === 'skin'), g0 = p.geo, a = g0.userData.base || g0.attributes.position.array, ix = g0.index.array, nx = g0.userData.next, of = g0.userData.limb, n = a.length / 3, D = new Float32Array(n), ids = []; for (let i = 0; i < n; i++) { D[i] = d(a[i*3], a[i*3+1], a[i*3+2], of[i]); if (D[i] > -4) ids.push(i); }
  const Q = Float32Array.from(a), T = new Float32Array(n * 3); for (let k = 0; k < even; k++) { for (const i of ids) for (let h = 0; h < 3; h++) { let s = 0; for (const j of nx[i]) s += Q[j*3+h]; T[i*3+h] = Q[i*3+h] + (s / (nx[i].length || 1) - Q[i*3+h]) * 0.5; } for (const i of ids) for (let h = 0; h < 3; h++) Q[i*3+h] = T[i*3+h]; }
  const N = new Float32Array(n * 3), tri = []; for (let t = 0; t < ix.length; t += 3) { const [i, j, k] = [ix[t], ix[t+1], ix[t+2]]; if (D[i] <= -4 || D[j] <= -4 || D[k] <= -4) continue; const u = [0, 1, 2].map(h => Q[j*3+h] - Q[i*3+h]), v = [0, 1, 2].map(h => Q[k*3+h] - Q[i*3+h]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [i, j, k]) for (let h = 0; h < 3; h++) N[q*3+h] += c[h]; if ((D[i] > 0 || D[j] > 0 || D[k] > 0) && Math.min(D[i], D[j], D[k]) < rim) tri.push([i, j, k]); }
  for (const i of ids) { const l = Math.hypot(N[i*3], N[i*3+1], N[i*3+2]) || 1; for (let h = 0; h < 3; h++) N[i*3+h] /= l; }
  const leg = ['R', 'L'].map(s => { const f = fr(find1('femur', s)), t = fr(find1('tibia', s)); return y => y > t.at(0).y ? f.at((f.at(0).y - y) / (f.at(0).y - f.at(1).y)) : t.at((t.at(0).y - y) / (t.at(0).y - t.at(1).y)); }), pos = [], uv = [], idx = [], at = new Map(), from = [];
  const put = (key, P, e, u, y, src) => { if (!at.has(key)) { from.push(src); const r = Math.min(1, e / 0.9), o = off * (0.3 + 0.7 * Math.sqrt(1 - (1 - r) ** 2)); at.set(key, pos.length / 3); pos.push(P[0] + P[3] * o, P[1] + P[4] * o, P[2] + P[5] * o); uv.push(u, y / pitch); } return at.get(key); }, of6 = i => [Q[i*3], Q[i*3+1], Q[i*3+2], N[i*3], N[i*3+1], N[i*3+2]];
  tri.sort((p, q) => a[q[0]*3+1] - a[p[0]*3+1]);
  for (const t of tri) { const cy = (a[t[0]*3+1] + a[t[1]*3+1] + a[t[2]*3+1]) / 3, w = cy > 71 ? 0 : a[t[0]*3] < 0 ? 1 : 2, turn = i => { const c = w ? leg[w - 1](a[i*3+1]) : {x:0, z:7}; return Math.atan2(a[i*3+2] - c.z, a[i*3] - c.x) / (2 * Math.PI); }, f0 = turn(t[0]), U = t.map(i => { const f = turn(i); return f - Math.round(f - f0); }), ru = w ? 8 : 16, poly = [];
    for (let e = 0; e < 3; e++) { const i = t[e], j = t[(e + 1) % 3]; if (D[i] > 0) poly.push(put(i + '|' + w + '|' + U[e].toFixed(3), of6(i), D[i], U[e] * ru, Q[i*3+1], [i, i, 0])); if ((D[i] > 0) !== (D[j] > 0)) { const k = D[i] / (D[i] - D[j]), A = of6(i), B = of6(j), u = U[e] + (U[(e + 1) % 3] - U[e]) * k; poly.push(put((i < j ? i + '-' + j : j + '-' + i) + '|' + w + '|' + u.toFixed(3), A.map((v, h) => v + (B[h] - v) * k), 0, u * ru, Q[i*3+1] + (Q[j*3+1] - Q[i*3+1]) * k, [i, j, k])); } }
    for (let e = 1; e < poly.length - 1; e++) idx.push(poly[0], poly[e], poly[e + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const M = g.attributes.normal, by = new Map(); for (let i = 0; i < pos.length; i += 3) { const k = pos[i].toFixed(3) + pos[i+1].toFixed(3) + pos[i+2].toFixed(3); if (!by.has(k)) by.set(k, []); by.get(k).push(i / 3); }   // no seam where the pattern starts again
  g.userData.from = from; for (const l of by.values()) if (l.length > 1) { const v = V(); for (const i of l) v.add(V(M.getX(i), M.getY(i), M.getZ(i))); v.normalize(); for (const i of l) M.setXYZ(i, v.x, v.y, v.z); } return g;
}
const clamp01 = x => Math.min(1, Math.max(0, x));
/** Evens a measured limb out, as a stiff shell does: small bumps of the skin disappear under it. */
export function stiffen(R, n = 6) { for (let k = 0; k < n; k++) { const q = R.map(l => l.r.slice()); for (let i = 0; i < R.length; i++) for (let j = 0; j < NA; j++) R[i].r[j] = (q[Math.max(0, i-1)][j] + q[Math.min(R.length-1, i+1)][j] + q[i][(j+1) % NA] + q[i][(j+NA-1) % NA] + q[i][j]) / 5; } for (const l of R) l.raw = l.r; return R; }
/** A shell over the measured limb. Its two edges may rise and fall around it: lo and hi are places along the limb (cm) for a turn f (0 the front, 0.5 the back).
 *  f0, hw: middle and half width in turns when it does not go all the way around (hw also for a place s); thick: cm, or a function (s, f, x, y) with x along and y around from -1 to 1;
 *  span: it is stiff and bridges hollows between its two edges (or between the edges {lo, hi} given here); most: never further out than this. */
export function shell(R, {lo = () => 0, hi = () => R.len, f0 = 0, hw = 0.5, thick = 0.9, base = 0.05, round = 0.3, nv = 26, nc, span, most, tile = 6} = {}) {
  const W = typeof hw === 'function' ? hw : () => hw, full = typeof hw !== 'function' && hw >= 0.5, NC = nc || (full ? NA : Math.max(14, Math.round(W(R.len / 2) * 2 * NA))), pos = [], uv = [], idx = [], ends = [0, 0.06, 0.25, 0.55, 1];
  const rad = (L, f) => { const x = ((f % 1) + 1) % 1 * NA, i = Math.floor(x) % NA, k = x - Math.floor(x), j = (i + 1) % NA; return Math.max(L.r(i) + (L.r(j) - L.r(i)) * k, L.raw(i) + (L.raw(j) - L.raw(i)) * k - 0.12); }, NR = nv + 2 * ends.length - 1;
  for (let i = 0; i < NR; i++) for (let j = 0; j <= NC; j++) {
    const y = j / NC * 2 - 1, mid = (lo(f0) + hi(f0)) / 2; let f = full ? j / NC + f0 - 0.5 : f0 + W(mid) * y; const a = lo(f), b = hi(f), rr = Math.min(round, (b - a) / 2.2), s = i < ends.length ? a + ends[i] * rr : i >= NR - ends.length ? b - ends[NR - 1 - i] * rr : a + rr + (b - a - 2 * rr) * (i - ends.length + 1) / (nv + 1); if (typeof hw === 'function') f = f0 + W(s) * y;
    const L = lerpRow(R, s), r0 = rad(L, f), e = Math.min(1, Math.max(0, Math.min(s - a, b - s)) / rr), g = full ? 1 : Math.min(1, (1 - Math.abs(y)) * W(s) * 2 * Math.PI * r0 / rr), k = Math.sqrt(1 - (1 - e) ** 2) * Math.sqrt(1 - (1 - g) ** 2);
    const t = typeof thick === 'function' ? thick(s, f, (s - a) / (b - a) * 2 - 1, full ? 0 : y) : thick; let q = r0; if (span) { const a1 = span.lo ? span.lo(f) : a, b1 = span.hi ? span.hi(f) : b, u = clamp01((s - a1) / Math.max(1e-6, b1 - a1)), ra = rad(lerpRow(R, a1), f), rb = rad(lerpRow(R, b1), f); q = Math.max(q, ra + (rb - ra) * u); } if (most) q = Math.min(q, most); q += base + (t - base) * k;
    const an = f * 2 * Math.PI, P = L.c.clone().addScaledVector(L.u, Math.cos(an) * q).addScaledVector(L.w, Math.sin(an) * q); pos.push(P.x, P.y, P.z); uv.push(tile ? full ? j / NC * Math.round(2 * Math.PI * 6 / tile) : (f - f0) * 2 * Math.PI * r0 / tile : j / NC, tile ? s / tile : 1 - (s - a) / (b - a)); }
  const m = NC + 1; for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NC; j++) { const a = i * m + j; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (full) { const N = g.attributes.normal; for (let i = 0; i < NR; i++) { const a = i * m, b = a + NC, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x/l, y/l, z/l); N.setXYZ(b, x/l, y/l, z/l); } }
  return g;
}
/** Where a point lies on the measured limb: s along it, f around it (0 the front). */
export function onLimb(R, p) { let b = R[0], bd = Infinity; for (const l of R) { const d = p.clone().sub(l.c), e = Math.abs(d.dot(l.n)) + 0.15 * d.length(); if (e < bd) { bd = e; b = l; } } const d = p.clone().sub(b.c); return {s:b.s, f:((Math.atan2(d.dot(b.w), d.dot(b.u)) / (2 * Math.PI)) + 1) % 1, r:b.r.reduce((a, x) => a + x, 0) / b.r.length}; }
/** The turn at which a direction points on the limb at the place s. */
export function turnOf(R, s, d) { const L = lerpRow(R, s); return ((Math.atan2(d.dot(L.w), d.dot(L.u)) / (2 * Math.PI)) + 1) % 1; }

// ---------- the stuff they are made of ----------
const TEX = {};
export function tex(key, W, H, draw) { if (TEX[key]) return TEX[key]; const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d'), W, H); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return TEX[key] = t; }
const mix = (hex, k) => { const c = new THREE.Color(hex); k > 0 ? c.lerp(new THREE.Color('#ffffff'), k) : c.lerp(new THREE.Color('#000000'), -k); return '#' + c.getHexString(); };
// fiberglass tape: a coarse knit with one overlapping edge per turn
const glassTex = col => tex('g' + col, 256, 256, (x, W, H) => { x.fillStyle = col; x.fillRect(0, 0, W, H); for (let r = 0; r < 32; r++) for (let c = 0; c < 32; c++) { const X = c * 8 + (r % 2 ? 4 : 0), Y = r * 8; x.fillStyle = mix(col, -0.28); x.beginPath(); x.ellipse(X + 4, Y + 4, 1.7, 2.4, 0, 0, 7); x.fill(); x.strokeStyle = mix(col, 0.2); x.lineWidth = 1.1; x.beginPath(); x.arc(X + 4, Y + 3, 3.6, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
  let g = x.createLinearGradient(0, 0, 0, 30); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 30); g = x.createLinearGradient(0, H - 12, 0, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.3)'); x.fillStyle = g; x.fillRect(0, H - 12, W, 12); });
// elastic bandage: fine ribs, one overlapping edge per turn
const wrapTex = tex.bind(null, 'wrap', 256, 256, (x, W, H) => { x.fillStyle = '#dcc7a0'; x.fillRect(0, 0, W, H); for (let i = 0; i < H; i += 5) { x.fillStyle = 'rgba(120,92,50,.20)'; x.fillRect(0, i, W, 1.6); x.fillStyle = 'rgba(255,246,222,.28)'; x.fillRect(0, i + 2.4, W, 1.2); } for (let i = 0; i < W; i += 6) { x.fillStyle = 'rgba(110,84,46,.13)'; x.fillRect(i, 0, 1.4, H); }
  let g = x.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, 'rgba(70,46,18,.5)'); g.addColorStop(1, 'rgba(70,46,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 34); x.fillStyle = 'rgba(180,60,50,.55)'; x.fillRect(0, H - 10, W, 2.2); });
const padTex = tex.bind(null, 'pad', 128, 128, (x, W, H) => { x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { x.strokeStyle = Math.random() < 0.5 ? 'rgba(200,194,180,.35)' : 'rgba(255,255,255,.6)'; const a = Math.random() * W, b = Math.random() * H, t = Math.random() * 7; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * 7, b + Math.sin(t) * 7); x.stroke(); } });
const plasterTex = tex.bind(null, 'plaster', 128, 128, (x, W, H) => { x.fillStyle = '#eeebe2'; x.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(190,184,170,.22)' : 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(Math.random() * W, Math.random() * H, 1 + Math.random() * 6, 1 + Math.random() * 2.5, Math.random() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(180,174,160,.25)'; for (let i = 0; i < W; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); } });
const foamTex = col => tex('f' + col, 128, 128, (x, W, H) => { x.fillStyle = col; x.fillRect(0, 0, W, H); for (let i = 0; i < 1800; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; x.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6); } });
export const cloth = (map, rough = 0.95, bs = 0.8) => new THREE.MeshStandardMaterial({color:'#ffffff', map, bumpMap:map, bumpScale:bs, roughness:rough, metalness:0, side:THREE.DoubleSide});
export const STUFF = {glass:c => cloth(glassTex(c), 0.55), wrap:() => cloth(wrapTex()), pad:() => cloth(padTex(), 1, 0.4), plaster:() => cloth(plasterTex(), 0.9, 0.5), foam:c => cloth(foamTex(c), 1, 0.4)};

// ---------- where along the body ----------
const mean = (...p) => p.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / p.length);
/** Stations along a smooth curve through the points, about every half centimeter. */
export function along(pts, gap = 0.55) { const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = c.getLength(), n = Math.max(4, Math.round(L / gap)); return Array.from({length:n + 1}, (_, i) => ({c:c.getPointAt(i / n), n:c.getTangentAt(i / n).normalize(), f:i / n})); }
export function paths(fr, side) {
  const B = n => find1(n, side), F = n => fr(B(n)), f2 = (a, b, k) => mean(a.at(k), b.at(k)), sd = side === 'L' ? 1 : -1;
  const P = {
    /** forearm from the part a of its length to the heads of the hand bones (or to the part b); up: also the arm from the part up of the humerus */
    arm({a = 0.14, hand = true, up, b = 1} = {}) { const r = F('radius'), u = F('ulna'), pts = []; if (up != null) { const h = F('humerus'); for (const k of [up, up + (1 - up) * 0.35, up + (1 - up) * 0.7, 0.95]) pts.push(h.at(k)); a = 0.08; }
      for (const k of [a, a + (b - a) * 0.33, a + (b - a) * 0.66, b * 0.97]) pts.push(f2(r, u, k)); if (hand) { const m = F('third metacarpal bone'); pts.push(m.at(0.02), m.at(0.5), m.at(0.93)); }
      const st = along(pts), wrist = f2(r, u, 1); st.ref = V(0, 0, 1); for (const s of st) if (hand && s.c.y < wrist.y - 1.2) s.thumb = -sd; return st; },
    /** leg from the part a of the tibia (up: of the femur) around the heel to the heads of the foot bones (toe: how far) */
    leg({a = 0.1, up, foot = true, b = 0.93, toe = 0.96} = {}) { const t = F('tibia'), pts = []; if (up != null) { const h = F('femur'); for (const k of [up, up + (1 - up) * 0.35, up + (1 - up) * 0.7, 0.97]) pts.push(h.at(k)); a = 0.08; }
      for (const k of [a, a + (b - a) * 0.33, a + (b - a) * 0.66, b]) pts.push(t.at(k)); const st = along(pts); if (!foot) return st;
      const ta = B('talus'), mt = F('second metatarsal bone'), ank = landmark(ta, side, {f:[0.5, 0.6, 0.45]}), fwd = mt.at(0.9).sub(ank).setY(0).normalize(), e = st[st.length - 1], piv = ank.clone().addScaledVector(fwd, 5.4).add(V(0, 1.6, 0)), dn = e.n.clone();
      const back = piv.clone().sub(e.c), N0 = dn, N = 13; back.addScaledVector(N0, -back.dot(N0));
      for (let i = 1; i <= N; i++) { const f = i / N * Math.PI / 2 * 0.92, n = N0.clone().multiplyScalar(Math.cos(f)).addScaledVector(fwd, Math.sin(f)).normalize(), into = fwd.clone().multiplyScalar(-Math.cos(f)).addScaledVector(V(0, -1, 0), Math.sin(f)); st.push({c:piv.clone().addScaledVector(into, 4.6), n, ref:into.clone().negate()}); }
      const last = st[st.length - 1], q0 = last.c, end = mt.at(toe), n1 = end.clone().sub(q0).normalize(); for (let i = 1; i <= 16; i++) { const k = i / 16; st.push({c:q0.clone().lerp(end, k), n:last.n.clone().lerp(n1, Math.min(1, k * 1.6)).normalize(), ref:V(0, 1, 0)}); } return st; },
    /** trunk from the height top to the height low (both thighs as one below the crotch), and one thigh from there down to the part b of the femur */
    trunk(top, low) { const z = B('femur') ? F('femur').at(0.1).z : 5, n = Math.round((top - low) / 0.9); return Array.from({length:n + 1}, (_, i) => ({c:V(0, top - (top - low) * i / n, z), n:V(0, -1, 0), all:17, noarm:1})); },
    thigh(s, from, b) { const h = fr(find1('femur', s)), y = h.at(b).y, n = Math.round((from - y) / 0.8), a = h.at(0.2), e = h.at(b); return Array.from({length:n + 1}, (_, i) => { const Y = from - (from - y) * i / n, k = (Y - a.y) / (e.y - a.y); return {c:a.clone().lerp(e, k), n:V(0, -1, 0)}; }); },
    /** a finger or thumb between two bones' places */
    digit(list) { return along(list.map(([n, k]) => F(n).at(k)), 0.25); },
    sd };
  return P;
}

// ---------- which cast or splint, and how it is built ----------
const COLORS = ['#2f6fd0', '#1f8f86', '#5b4bb3', '#c4497f', '#23407f'];
const hash = t => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Builds a cast or splint for a scene. put(geometry, material, label, opts) adds a mesh; fr: bone -> its frame. Returns false when this place has none of its own. */
export function dress(kind, scn, bone, side, fr, put) {
  const P = paths(fr, side), r = scn.r || '', id = scn.id || '', base = bone?.base || '', f = scn.hwf ?? scn.fx?.find(e => e.fr)?.f ?? 0.5, col = scn.castCol || COLORS[hash(id) % COLORS.length];
  // a padded sleeve: white padding first, then the outside; ends of the padding stay in sight
  const full = (R, s0, s1, {mat, label, pad = 0.62, inner = 0.3, pitch = 4.2, over = 0.9, padLabel = 'Soft padding under it', bump} = {}) => {
    put(sleeve(R, {s0:Math.max(0, s0 - over), s1:Math.min(R.len, s1 + over), pad:inner, base:0.04, round:0.16, pitch:5, bump}), STUFF.pad(), padLabel, {wrap:1}); put(sleeve(R, {s0, s1, pad, base:inner * 0.7, pitch, bump}), mat, label, {wrap:1}); };
  const slab = (R, s0, s1, arc, label = 'Plaster slab', pad = 0.72) => put(sleeve(R, {s0, s1, pad, base:0.28, round:0.2, arc}), STUFF.plaster(), label, {wrap:1});
  const forearm = (o = {}) => limb(P.arm(o), V(0, 0, 1), o.up != null ? {most:3} : {}), shin = o => limb(P.leg(o)), thumb = to => { const st = P.digit([['first metacarpal bone', 0.02], ['first metacarpal bone', 0.6], ['proximal phalanx of thumb', 0.1], ['proximal phalanx of thumb', to]]); st.forEach((s, i) => { s.own = true; s.cap = 3.2 - 1.7 * sm(0, 0.75, i / (st.length - 1)); }); return limb(st); };   // from inside the part around the palm to the end joint, without a gap
  const glass = () => STUFF.glass(col), CAST = 'Fiberglass cast', WRAP = 'Elastic bandage around the slab';
  if (kind === 'cast') {
    if (frogLegs(kind, scn)) {   // hip cast of a baby: from the nipples to above the ankles, hips bent and out to the sides, open between the legs
      const y0 = fr(find1('tibia', side)).at(0.86).y, d = k => (x, y, z, arm) => arm ? -9 : Math.min(121 + k - y, y - y0 + k, (Math.hypot(x / 9, (y - 74) / 12.5) - 1) * 9 + k), m = glass();
      put(fromSkin(d(0.8), 0.55, {fr, rim:2.4}), STUFF.pad(), 'Soft padding under it', {wrap:1}); put(fromSkin(d(0), 1.05, {fr}), m, 'Hip spica cast: from the nipple line to above the ankles, open over the diaper area', {wrap:1, ms:2800}); return true; }
    if (/hip/.test(r)) {   // hip spica: around the waist and both thighs
      const hb = find1('hip bone', side), h = fr(find1('femur', side)), top = hb.box.max.y + 5, low = hb.box.min.y - 8.5, T = limb(P.trunk(top, low)); if (!T) return false; full(T, 0.9, T.len, {mat:glass(), label:'Hip spica cast: waist and hips', pad:0.8, pitch:6, over:0.7, inner:0.4});
      for (const s of ['R', 'L']) { const L = limb(P.thigh(s, low + 3, 0.84), V(0, 0, 1), {most:2.2}); if (L) full(L, 0, L.len - 0.8, {mat:glass(), label:'Hip spica cast: thigh', pad:0.76, pitch:6, over:0.7, inner:0.4}); } return true; }
    if (/wrist|forearm|hand|elbow/.test(r) || /radius|ulna|scaphoid|metacarpal/.test(base)) {
      const long = /elbow/.test(r) || /forearm/.test(r) || /humerus/.test(base), R = forearm(long ? {up:0.38} : {a:0.15}); if (!R) return false;
      full(R, 0.9, R.len - 0.9, {mat:glass(), label:long ? 'Long arm fiberglass cast' : CAST});
      if (/scaphoid|first metacarpal/.test(base)) { const T = thumb(0.85); if (T) full(T, 0, T.len - 0.5, {mat:glass(), label:'Thumb part of the cast', pad:0.5, inner:0.24, pitch:2.4, over:0.5}); }
      return true;
    }
    if (/ankle|leg|foot|knee/.test(r)) { const long = /foot/.test(r) && /clubfoot/.test(id) || /leg/.test(r) && base === 'tibia' && f < 0.68 || /knee/.test(r), R = shin(long ? {up:0.4} : {a:0.12}); if (!R) return false; full(R, 0.9, R.len - 0.9, {mat:glass(), label:long ? 'Long leg fiberglass cast' : CAST, pitch:5}); return true; }
    if (/arm|shoulder/.test(r)) { const h = fr(find1('humerus', side)), R = limb(along([h.at(0.24), h.at(0.5), h.at(0.75), h.at(0.96)]), V(0, 0, 1), {most:1.7}); if (!R) return false; full(R, 0.9, R.len - 0.9, {mat:glass(), label:'Fracture brace around the upper arm'}); return true; }
    return false;
  }
  if (kind === 'splint') {
    if (/wrist|forearm/.test(r)) {   // sugar tong: one long slab from the palm around the elbow to the back of the hand
      const R = forearm({a:0.02}); if (!R) return false; put(sleeve(R, {s0:0, s1:R.len, pad:0.3, base:0.04, pitch:5}), STUFF.pad(), 'Soft padding', {wrap:1});
      slab(R, 0.6, R.len - 0.5, [0, 0.13], 'Sugar tong splint: slab on the palm side'); slab(R, 0.6, R.len - 0.5, [0.5, 0.15], 'Sugar tong splint: slab on the back');
      put(sleeve(R, {s0:1.2, s1:R.len - 2, pad:0.86, base:0.6, pitch:3.6}), STUFF.wrap(), WRAP, {wrap:1}); return true;
    }
    if (/elbow/.test(r)) { const R = forearm({up:0.4}); if (!R) return false; put(sleeve(R, {s0:0, s1:R.len, pad:0.3, base:0.04, pitch:5}), STUFF.pad(), 'Soft padding', {wrap:1}); slab(R, 0.6, R.len - 0.5, [0.5, 0.2], 'Long arm posterior slab'); put(sleeve(R, {s0:1.6, s1:R.len - 2, pad:0.86, base:0.6, pitch:4}), STUFF.wrap(), WRAP, {wrap:1}); return true; }
    if (/arm/.test(r)) {    // one U-shaped slab: from the armpit down the inner side, around the elbow and up the outer side over the shoulder
      const h = fr(find1('humerus', side)), st = P.arm({up:0.0, b:0.2, hand:false}); for (const s of st) { s.arm = side === 'L' ? 2 : 1; s.all = 9; } const R = limb(st); if (!R) return false; let i = R.length - 1; while (i > 0 && R[i-1].open < 3) i--;
      const pit = R[i].s + 0.8, el = onLimb(R, h.at(1.0)).s, mid = R[R.length >> 1].s, out = turnOf(R, mid, V(P.sd, 0, 0)), inn = turnOf(R, mid, V(-P.sd, 0, 0)), end = Math.min(R.len, el + 4.4);
      put(sleeve(R, {s0:pit, s1:end, pad:0.3, base:0.04, pitch:5}), STUFF.pad(), 'Soft padding, thick in the armpit', {wrap:1}); put(sleeve(R, {s0:0.2, s1:pit + 3, pad:0.34, base:0.04, round:0.2, arc:[out, 0.2]}), STUFF.pad(), 'Soft padding over the shoulder', {wrap:1});
      slab(R, 1.1, el + 2.5, [out, 0.14], 'Outer half of the U-shaped slab: it reaches over the shoulder'); slab(R, pit + 0.7, el + 2.5, [inn, 0.13], 'Inner half of the U-shaped slab: it ends below the armpit'); slab(R, el - 3, el + 3.2, [0.5, 0.3], 'The slab passes under the elbow');
      const wrap = STUFF.wrap(); put(sleeve(R, {s0:2.6, s1:pit + 2.6, pad:0.92, base:0.5, round:0.3, pitch:4, arc:[out, 0.32]}), wrap, WRAP + ', high into the armpit', {wrap:1}); put(sleeve(R, {s0:pit + 0.9, s1:end - 0.8, pad:0.9, base:0.6, pitch:4}), wrap, WRAP, {wrap:1}); return true; }
    if (/ankle|leg|foot/.test(r)) { const R = shin({a:0.16}); if (!R) return false; put(sleeve(R, {s0:0, s1:R.len, pad:0.32, base:0.04, pitch:5}), STUFF.pad(), 'Thick soft padding', {wrap:1}); slab(R, 0.6, R.len - 0.4, [0.5, 0.17], 'Posterior slab: back of the leg, heel and sole'); put(sleeve(R, {s0:1.8, s1:R.len - 2.2, pad:0.9, base:0.6, pitch:5}), STUFF.wrap(), WRAP, {wrap:1}); return true; }
    if (/knee/.test(r)) {   // knee immobilizer: a foam sleeve with stays and hook-and-loop straps
      const a = fr(find1('femur', side)), b = fr(find1('tibia', side)), R = limb(along([a.at(0.42), a.at(0.7), a.at(0.96), b.at(0.1), b.at(0.4), b.at(0.72)])); if (!R) return false;
      put(sleeve(R, {s0:0.3, s1:R.len - 0.3, pad:0.95, base:0.1, round:0.4}), STUFF.foam('#2b4a78'), 'Knee immobilizer: keeps the knee straight', {wrap:1}); const dark = STUFF.foam('#16191d');
      for (const k of [0.09, 0.24, 0.39, 0.64, 0.78, 0.92]) put(sleeve(R, {s0:R.len * k - 1.7, s1:R.len * k + 1.7, pad:1.16, base:0.9, round:0.12}), dark, 'Hook-and-loop strap', {wrap:1});
      for (const w of [0.25, 0.75]) put(sleeve(R, {s0:1.6, s1:R.len - 1.6, pad:1.3, base:0.9, round:0.2, arc:[w, 0.028]}), new THREE.MeshStandardMaterial({color:'#b9c0c8', metalness:0.9, roughness:0.35}), 'Metal stay', {wrap:1}); return true; }
    if (/hand/.test(r)) {
      const dg = scn.fx?.map(e => e.fr || e.dis || '').join(' ').match(/(index|middle|ring|little) finger/)?.[1];
      if (dg && !/metacarpal/.test(base)) { const o = {index:'index finger', middle:'middle finger', ring:'ring finger', little:'little finger'}[dg], tip = /mallet/.test(id), R = limb(P.digit(tip ? [['middle phalanx of ' + o, 0.25], ['distal phalanx of ' + o, 0.05], ['distal phalanx of ' + o, 0.95]] : [['proximal phalanx of ' + o, 0.2], ['proximal phalanx of ' + o, 0.95], ['middle phalanx of ' + o, 0.5], ['distal phalanx of ' + o, 0.7]]), V(0, 0, 1), {most:2.2}); if (!R) return false;
        put(sleeve(R, {s0:0, s1:R.len, pad:0.16, base:0.02, round:0.06, step:0.2, arc:[0.5, 0.2]}), STUFF.foam('#3c78b5'), 'Foam side of the finger splint', {wrap:1}); put(sleeve(R, {s0:0, s1:R.len, pad:0.26, base:0.14, round:0.06, step:0.2, arc:[0.5, 0.2]}), new THREE.MeshStandardMaterial({color:'#c3c9d0', metalness:0.85, roughness:0.38}), tip ? 'Splint over the end joint: held straight day and night' : 'Aluminum finger splint', {wrap:1});
        for (const k of tip ? [0.25, 0.8] : [0.18, 0.5, 0.86]) put(sleeve(R, {s0:R.len * k - 0.42, s1:R.len * k + 0.42, pad:0.31, base:0.2, round:0.05, step:0.2}), STUFF.pad(), 'Tape', {wrap:1}); return true; }
      const R = forearm({a:0.35}); if (!R) return false; put(sleeve(R, {s0:0, s1:R.len, pad:0.3, base:0.04, pitch:5}), STUFF.pad(), 'Soft padding', {wrap:1});
      const rad = /first metacarpal|thumb/.test(base + ' ' + (scn.fx || []).map(e => e.fr || e.dis || '').join(' ')); slab(R, 0.5, R.len - 0.3, [rad ? 0.25 : 0.75, 0.17], rad ? 'Thumb spica splint: slab on the thumb side' : 'Ulnar gutter splint: slab on the little finger side');
      if (rad) { const T = thumb(0.9); if (T) full(T, 0, T.len - 0.4, {mat:STUFF.plaster(), label:'Thumb part of the splint', pad:0.46, inner:0.2, over:0.4}); }
      put(sleeve(R, {s0:1.4, s1:R.len - 1.6, pad:0.86, base:0.6, pitch:3.6}), STUFF.wrap(), WRAP, {wrap:1}); return true;
    }
    return false;
  }
  return false;
}

/** A walking boot: a soft liner closed in front, a stiff shell behind, beside and under it, straps, an air pump and a rocker sole; the toes stay in sight. Returns the points the camera has to show. */
export function walker(scn, side, fr, put, plastic) {
  const P = paths(fr, side), sd = P.sd, R = limb(P.leg({a:0.34, toe:1.04})); if (!R) return null; stiffen(R, 12);
  const L = R.len, dn = R[0].n, iA = R.findIndex(l => l.n.dot(dn) < 0.985), sA = R[Math.max(1, iA)].s, iH = R.findIndex(l => l.n.dot(dn) < 0.2), sH = R[iH < 0 ? R.length - 17 : iH].s, dark = STUFF.foam('#23272d'), hard = plastic('#b9c0c7', 0.42), black = plastic('#2b3037', 0.5);
  put(sleeve(R, {s0:0, s1:L, pad:1.0, base:0.12, round:0.5, step:0.5, pitch:3}), STUFF.foam('#4a525c'), 'Soft liner of the boot, closed in front', {wrap:1, ms:1700});
  const edge = [[0, 0.30], [sA * 0.45, 0.275], [sA - 2.5, 0.245], [sH - 2, 0.24], [sH + 3, 0.275], [L, 0.285]], hw = s => { let i = 0; while (i < edge.length - 2 && edge[i+1][0] < s) i++; const [a, p] = edge[i], [b, q] = edge[i+1]; return p + (q - p) * sm(a, b, s); };
  put(shell(R, {lo:f => 1.0 + 2.0 * Math.exp(-(((f - 0.5) / 0.09) ** 2)), hi:() => L - 0.4, f0:0.5, hw, thick:1.42, base:0.9, round:0.32, nv:70, nc:44, tile:0}), hard, 'Stiff shell: keeps the ankle at a right angle', {wrap:1, ms:1500});
  for (const f of [0.41, 0.5, 0.59]) put(shell(R, {lo:() => sA * 0.3 + (f === 0.5 ? 1.2 : 0), hi:() => sA * 0.62, f0:f, hw:0.02, thick:1.45, base:1.38, round:0.25, nv:14, nc:6, tile:0}), black, 'Openings that let air in', {done:1});
  const strap = (s, w, h, name) => { put(shell(R, {lo:() => s, hi:() => s + w, f0:0, hw:h, thick:1.62, base:1.0, round:0.1, nv:10, nc:36, tile:3}), dark, name, {wrap:1, ms:900}); for (const e of [-1, 1]) put(shell(R, {lo:() => s - 0.25, hi:() => s + w + 0.25, f0:e * (h - 0.018) + (e < 0 ? 1 : 0), hw:0.016, thick:1.92, base:1.35, round:0.16, nv:8, nc:6, tile:0}), black, 'Loop for the strap', {done:1}); };
  for (const k of [0.09, 0.38, 0.67]) strap(sA * k + 0.8, 2.9, 0.33, 'Strap around the shin'); strap(sH - 1.0, 2.6, 0.29, 'Strap over the instep'); strap(L - 3.9, 2.5, 0.29, 'Strap over the front of the foot');
  { const s = sA * 0.27, f = turnOf(R, s, V(sd, 0, 0.12)), l = lerpRow(R, s), an = f * 2 * Math.PI, o = l.u.clone().multiplyScalar(Math.cos(an)).addScaledVector(l.w, Math.sin(an)), g = new THREE.SphereGeometry(1, 28, 18); g.scale(1.25, 1.25, 0.7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), o)); const c = l.c.clone().addScaledVector(o, l.r(Math.round(f * NA) % NA) + 1.45); g.translate(c.x, c.y, c.z); put(g, plastic('#d9632b', 0.5), 'Air pump: fills the cushions inside the boot', {done:1}); }
  // the sole: as wide as the foot, thick in the middle and curved up at both ends, so that the foot rolls over it without bending
  const sk = S.parts.find(p => p.c === 'skin'), a = sk.geo.userData.base || sk.geo.attributes.position.array, end = R[R.length - 1], fwd = end.c.clone().sub(R[R.length - 14].c).setY(0).normalize(), sv = V().crossVectors(V(0, 1, 0), fwd), o = end.c.clone(), NK = 40, sl = Array.from({length:NK + 1}, () => [1e3, -1e3]), pts = []; let fl = 1e3, t0 = 1e3, t1 = -1e3;
  for (let i = 0; i < a.length; i += 3) { if (a[i+1] > 7 || a[i] * sd < 0.5) continue; const x = a[i] - o.x, z = a[i+2] - o.z, t = x * fwd.x + z * fwd.z, q = x * sv.x + z * sv.z; pts.push(t, q); fl = Math.min(fl, a[i+1]); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
  t0 -= 1.5; t1 += 1.3; for (let i = 0; i < pts.length; i += 2) { const k = Math.round((pts[i] - t0) / (t1 - t0) * NK); if (k >= 0 && k <= NK) { sl[k][0] = Math.min(sl[k][0], pts[i+1]); sl[k][1] = Math.max(sl[k][1], pts[i+1]); } }
  const ok = sl.map((q, i) => q[0] < q[1] ? i : -1).filter(i => i >= 0); for (let i = 0; i <= NK; i++) if (sl[i][0] > sl[i][1]) sl[i] = [...sl[ok.reduce((b, j) => Math.abs(j - i) < Math.abs(b - i) ? j : b, ok[0])]];
  for (let k = 0; k < 8; k++) { const q = sl.map(x => [...x]); for (let i = 1; i < NK; i++) for (const h of [0, 1]) sl[i][h] = (q[i-1][h] + 2 * q[i][h] + q[i+1][h]) / 4; }
  const loft = (top, bot, pad, n = 40) => { const pos = [], idx = [], uv = []; for (let i = 0; i <= NK; i++) { const u = i / NK, w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 7))), mid = (sl[i][0] + sl[i][1]) / 2, hf = ((sl[i][1] - sl[i][0]) / 2 + pad) * (0.12 + 0.88 * w), y1 = top(u), y0 = bot(u); for (let j = 0; j <= n; j++) { const t = j / n * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), X = mid + Math.sign(c) * Math.pow(Math.abs(c), 0.28) * hf, Y = (y0 + y1) / 2 + Math.sign(s) * Math.pow(Math.abs(s), 0.28) * (y1 - y0) / 2 * (0.3 + 0.7 * w), T = t0 + (t1 - t0) * u; pos.push(o.x + fwd.x * T + sv.x * X, Y, o.z + fwd.z * T + sv.z * X); uv.push(j / n * 8, u * 9); } }
    for (let i = 0; i < NK; i++) for (let j = 0; j < n; j++) { const p = i * (n + 1) + j; idx.push(p, p + n + 1, p + 1, p + 1, p + n + 1, p + n + 2); } for (const e of [0, NK]) { const b = e * (n + 1); for (let j = 1; j < n - 1; j++) idx.push(b, b + j, b + j + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const roll = u => 1.7 * Math.pow(Math.max(0, (u - 0.58) / 0.42), 1.8) + 1.3 * Math.pow(Math.max(0, (0.24 - u) / 0.24), 1.8);
  put(loft(() => fl + 0.55, () => fl - 1.0, 1.35), hard, 'Stiff sole plate', {wrap:1, ms:700}); put(loft(() => fl - 0.7, u => fl - 3.0 + roll(u), 1.5), plastic('#434951', 0.85), 'Rocker sole: the foot rolls over it instead of bending', {wrap:1, ms:900});
  return [R[0].c.clone(), o.clone().addScaledVector(fwd, 6), V(o.x + fwd.x * t0, fl - 3, o.z + fwd.z * t0)];
}

/** The position the arm is kept in under a sling, a cast or a splint that holds the elbow (pose.js), or null when it stays straight. */
export function bentArm(kind, scn, base) {
  const r = scn.r || '';
  if (kind === 'sling') return {elbow:97, turn:52, thumb:80, lift:24};
  if (kind === 'cast' && (/elbow|forearm/.test(r) || /humerus/.test(base) && !/arm|shoulder/.test(r)) || kind === 'splint' && /wrist|forearm|elbow|^arm$/.test(r)) return {elbow:90, turn:38, thumb:75, lift:12};
  return null;
}
/** A baby's legs in a harness or a hip cast (pose.js): hips bent a little past a right angle and out to the sides, as far as they go by themselves. */
export const frogLegs = (kind, scn) => /^ddh$/.test(scn.id || '') && (kind === 'harness' || kind === 'cast') ? kind === 'cast' ? {hip:98, out:45, knee:84} : {hip:100, out:48, knee:92} : null;
/** A sling: a pouch from behind the elbow to the palm, open at the top, and a strap over the other shoulder. P: the bent arm (pose.js). put as in dress. */
export function sling(P, side, fr, put) {
  const R = limb(paths(fr, side).arm({up:0.84}), V(0, 0, 1), {most:3}); if (!R) return false; const mat = STUFF.foam('#2c4c7c');
  put(sleeve(R, {s0:0.2, s1:R.len - 3.2, pad:0.9, base:0.55, round:0.16, step:0.5, arc:[c => 0.5 - P.twist(c), c => 0.25 + 0.11 * sm(-1, 7, c.clone().sub(P.J.E).dot(P.J.mid))]}), mat, 'Sling: carries the weight of the arm, the hand a little higher than the elbow', {wrap:1, ms:2200});
  put(band(strapPath(P, fr), 3.6), mat, 'Strap over the other shoulder', {wrap:1, ms:1800, done:1}); return true;
}
