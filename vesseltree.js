// vesseltree.js: a tree of vessels as one smooth wall. Every vessel is a round tube along its middle line; a side branch grows out of its parent's wall with a rounded edge,
// a fork begins with the last ring of the trunk, and no closed end hides inside another vessel. Plain numbers in and out, no three.js needed. Used by vascular/core.js.
// A vessel: {pts: [[x, y, z], ...], r: [radius at every point], p: parent, tp: where on the parent (0 to 1), dir: 'out' (its first point meets the parent) or 'in' (its last point does),
//            tw: fine side branches that belong to its wall, [[where on it, radius, points, number of the side branch it leaves from], ...], S: its number of sides, if not by its width, kind: vessels of one kind may open into each other, e: how its ends look, 3 * start + end (0 round, 1 opens into some other vessel, 2 thins out in the tissue)}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const STEP = 0.25;
const hyp = (x, y, z) => Math.sqrt(x * x + y * y + z * z), far = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// No vessel runs as straight as a pipe. The whole space is bent a little (half a millimeter to a millimeter, in waves of 1 to 4 cm), so every line in it becomes gently winding and
// a branch stays on its parent. girth: a wall is never equally wide either, and a vein of an arm or leg bulges over each of its valves (v.valve: cm from one to the next)
const wind = (x, y, z, k) => k === 0 ? 0.060 * Math.sin(1.55 * y + 0.9 * z + 0.4) + 0.034 * Math.sin(3.7 * z - 2.9 * y + 1.7) : k === 1 ? 0.050 * Math.sin(1.35 * x + 1.2 * z + 2.1) + 0.028 * Math.sin(3.3 * x - 2.6 * z + 0.6) : 0.060 * Math.sin(1.7 * y - 0.8 * x + 4.0) + 0.034 * Math.sin(4.1 * y + 2.3 * x + 3.2);
// not inside the skull: there every vessel lies where it was measured, on the brain and in the grooves of the bone
// (v.stiff: a vessel that is not bent at all, because the simulator draws it as a mesh of its own and only its course is wanted, vesselkit.js)
const still = (x, y, z) => clamp((((x + 0.07) / 7.2) ** 2 + ((y - 156.5) / 7.4) ** 2 + ((z - 8.7) / 8.8) ** 2 - 0.85) / 0.35, 0, 1);
// the middle line read off every 0.12 cm (centripetal Catmull-Rom); a and b are the points before the first and after the last one, so that a vessel goes on without a kink into the next.
// W: way along it, T: direction, U: a side direction that is carried along without twisting
function course(P, a, b, stiff) {
  const L = P.length, X = [], Y = [], Z = [], W = [0], q = new Float64Array(12), at = (i, k) => i < 0 ? (a ? a[k] : 2 * P[0][k] - P[1][k]) : i >= L ? (b ? b[k] : 2 * P[L - 1][k] - P[L - 2][k]) : P[i][k];
  for (let i = 0; i < L - 1; i++) {
    let s0 = 0, s1 = 0, s2 = 0; for (let k = 0; k < 3; k++) { s0 += (at(i, k) - at(i - 1, k)) ** 2; s1 += (at(i + 1, k) - at(i, k)) ** 2; s2 += (at(i + 2, k) - at(i + 1, k)) ** 2; }
    const m = Math.max(1, Math.ceil(Math.sqrt(s1) / 0.12)); let d0 = Math.pow(s0, 0.25), d1 = Math.pow(s1, 0.25), d2 = Math.pow(s2, 0.25); if (d1 < 1e-4) d1 = 1; if (d0 < 1e-4) d0 = d1; if (d2 < 1e-4) d2 = d1;
    for (let k = 0; k < 3; k++) {
      const p0 = at(i - 1, k), p1 = at(i, k), p2 = at(i + 1, k), p3 = at(i + 2, k), t1 = ((p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1) * d1, t2 = ((p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2) * d1;
      q[k * 4] = p1; q[k * 4 + 1] = t1; q[k * 4 + 2] = 3 * (p2 - p1) - 2 * t1 - t2; q[k * 4 + 3] = 2 * (p1 - p2) + t1 + t2;
    }
    for (let j = 0; j < m; j++) { const t = j / m; X.push(q[0] + t * (q[1] + t * (q[2] + t * q[3]))); Y.push(q[4] + t * (q[5] + t * (q[6] + t * q[7]))); Z.push(q[8] + t * (q[9] + t * (q[10] + t * q[11]))); }
  }
  X.push(P[L - 1][0]); Y.push(P[L - 1][1]); Z.push(P[L - 1][2]); const N = X.length; for (let i = 0; i < N; i++) { const x = X[i], y = Y[i], z = Z[i], f = stiff ? 0 : still(x, y, z); if (!f) continue; X[i] += f * wind(x, y, z, 0); Y[i] += f * wind(x, y, z, 1); Z[i] += f * wind(x, y, z, 2); } for (let i = 1; i < N; i++) W.push(W[i - 1] + Math.max(1e-5, hyp(X[i] - X[i - 1], Y[i] - Y[i - 1], Z[i] - Z[i - 1])));
  const T = new Float64Array(N * 3); for (let i = 0; i < N; i++) {
    let x0, y0, z0, x1, y1, z1; if (i) { x0 = X[i - 1]; y0 = Y[i - 1]; z0 = Z[i - 1]; } else if (a) { const f = Math.min(1, 0.12 / (far(a, P[0]) || 1)); x0 = mix(X[0], a[0], f); y0 = mix(Y[0], a[1], f); z0 = mix(Z[0], a[2], f); } else { x0 = X[0]; y0 = Y[0]; z0 = Z[0]; }
    if (i < N - 1) { x1 = X[i + 1]; y1 = Y[i + 1]; z1 = Z[i + 1]; } else if (b) { const f = Math.min(1, 0.12 / (far(b, P[L - 1]) || 1)); x1 = mix(X[i], b[0], f); y1 = mix(Y[i], b[1], f); z1 = mix(Z[i], b[2], f); } else { x1 = X[i]; y1 = Y[i]; z1 = Z[i]; }
    const x = x1 - x0, y = y1 - y0, z = z1 - z0, l = hyp(x, y, z) || 1; T[i * 3] = x / l; T[i * 3 + 1] = y / l; T[i * 3 + 2] = z / l;
  }
  return {X, Y, Z, W, N, T, len: W[N - 1] || 1e-3};
}
// at a fork a branch does not turn off at once, like a bent pipe: it leaves in the direction of the trunk and moves to the side over about two and a half widths. i: which end of L, H: the trunk's line, e: its end, R: its width there
function lean(L, i, H, e, R) {
  const {X, Y, Z, W, N, T} = L, a = e ? H.N - 1 : 0, s = e ? 1 : -1, t = [0, 1, 2].map(k => H.T[a * 3 + k] * s), len = L.len, far2 = Math.min(len * 0.5, 2.6 * R), x0 = H.X[a], y0 = H.Y[a], z0 = H.Z[a];
  for (let n = 0; n < N; n++) { const m = i ? N - 1 - n : n, x = i ? len - W[m] : W[m]; if (x >= far2) break; const d = [X[m] - x0, Y[m] - y0, Z[m] - z0], l = d[0] * t[0] + d[1] * t[1] + d[2] * t[2], k = ease(x / far2), g = l + 0.3 * (1 - k) * hyp(d[0] - l * t[0], d[1] - l * t[1], d[2] - l * t[2]); X[m] = x0 + g * t[0] + (d[0] - l * t[0]) * k; Y[m] = y0 + g * t[1] + (d[1] - l * t[1]) * k; Z[m] = z0 + g * t[2] + (d[2] - l * t[2]) * k; }
  for (let n = 1; n < N; n++) W[n] = W[n - 1] + Math.max(1e-5, hyp(X[n] - X[n - 1], Y[n] - Y[n - 1], Z[n] - Z[n - 1])); L.len = W[N - 1] || 1e-3;
  for (let n = 1; n < N - 1; n++) { const x = X[n + 1] - X[n - 1], y = Y[n + 1] - Y[n - 1], z = Z[n + 1] - Z[n - 1], l = hyp(x, y, z) || 1; T[n * 3] = x / l; T[n * 3 + 1] = y / l; T[n * 3 + 2] = z / l; }
  const m = i ? N - 1 : 0, o = i ? -1 : 1; for (let k = 0; k < 3; k++) T[m * 3 + k] = t[k] * o;
}
function carry(L) {
  const {T, N} = L, U = L.U = new Float64Array(N * 3); let x = 0, y = 0, z = 1; if (Math.abs(T[2]) > 0.9) { x = 1; z = 0; }
  for (let i = 0; i < N * 3; i += 3) { let d = x * T[i] + y * T[i + 1] + z * T[i + 2]; x -= d * T[i]; y -= d * T[i + 1]; z -= d * T[i + 2]; d = hyp(x, y, z) || 1; U[i] = x /= d; U[i + 1] = y /= d; U[i + 2] = z /= d; }
}
// where the line is at the way w (also a little beyond its ends): o = [place, direction, side, other side]
const O = new Float64Array(12);
export function place(L, w, o = O) {
  const {X, Y, Z, W, N, T, U, len} = L; let i = Math.min(N - 2, Math.max(0, (w / len * (N - 1)) | 0)); while (i > 0 && W[i] > w) i--; while (i < N - 2 && W[i + 1] < w) i++;
  const f = clamp((w - W[i]) / (W[i + 1] - W[i]), 0, 1), a = i * 3, over = w < 0 ? w : w > len ? w - len : 0; let l;
  for (let k = 0; k < 3; k++) { o[3 + k] = T[a + k] + (T[a + 3 + k] - T[a + k]) * f; o[6 + k] = U[a + k] + (U[a + 3 + k] - U[a + k]) * f; }
  l = hyp(o[3], o[4], o[5]) || 1; o[3] /= l; o[4] /= l; o[5] /= l; l = o[6] * o[3] + o[7] * o[4] + o[8] * o[5]; o[6] -= l * o[3]; o[7] -= l * o[4]; o[8] -= l * o[5]; l = hyp(o[6], o[7], o[8]) || 1; o[6] /= l; o[7] /= l; o[8] /= l;
  o[9] = o[4] * o[8] - o[5] * o[7]; o[10] = o[5] * o[6] - o[3] * o[8]; o[11] = o[3] * o[7] - o[4] * o[6];
  o[0] = X[i] + (X[i + 1] - X[i]) * f + o[3] * over; o[1] = Y[i] + (Y[i + 1] - Y[i]) * f + o[4] * over; o[2] = Z[i] + (Z[i + 1] - Z[i]) * f + o[5] * over; return o;
}
// the nearest place of a line to a point, looked for between the ways w0 and w1
function near(L, x, y, z, w0, w1) {
  const {X, Y, Z, W, N, len} = L, i0 = Math.max(0, Math.floor(w0 / len * (N - 1)) - 1), i1 = Math.min(N - 1, Math.ceil(w1 / len * (N - 1)) + 1); let best = 1e9, bi = i0;
  for (let i = i0; i <= i1; i++) { const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2 + (Z[i] - z) ** 2; if (d < best) { best = d; bi = i; } }
  let w = W[bi], d2 = best; for (const i of [bi - 1, bi]) if (i >= 0 && i < N - 1) { const ux = X[i + 1] - X[i], uy = Y[i + 1] - Y[i], uz = Z[i + 1] - Z[i], uu = ux * ux + uy * uy + uz * uz || 1, t = clamp(((x - X[i]) * ux + (y - Y[i]) * uy + (z - Z[i]) * uz) / uu, 0, 1), d = (X[i] + ux * t - x) ** 2 + (Y[i] + uy * t - y) ** 2 + (Z[i] + uz * t - z) ** 2; if (d < d2) { d2 = d; w = W[i] + (W[i + 1] - W[i]) * t; } }
  return [Math.sqrt(d2), w];
}

// ---- the plan: who grows out of whom, and the lines ----
// bold(r, v): lets a caller draw thin vessels a little wider
export function plan(list, bold = r => r) {
  const root = [], kids = new Map();
  list = list.concat(...list.map(v => { const T = v.twigs = []; for (const t of v.tw || []) { const o = t[3] === undefined ? null : T[t[3]]; T.push({pts: t[2], r: t[2].map((q, i) => t[1] * (1 - 0.55 * i / (t[2].length - 1))), p: o || v, tp: t[0], w0: o ? o.w0 : t[0], dir: 'out', kind: v.kind, cereb: v.cereb, e: 2, S: 5}); } return T; }));
  for (const v of list) { v.C = v.pts.map(p => [p[0], p[1], p[2]]); v.r = v.r.slice(); let l = 0; for (let i = 1; i < v.C.length; i++) l += far(v.C[i], v.C[i - 1]); v.long = l || 1e-3; v.J = [null, null]; v.kin = [[], []]; }
  for (const v of list) if (v.p) { if (!kids.has(v.p)) kids.set(v.p, []); kids.get(v.p).push(v); } else root.push(v);
  const order = []; for (let q = root; q.length;) { order.push(...q); q = q.flatMap(v => kids.get(v) || []); }
  const rEnd = (v, e) => bold(v.r[e ? v.r.length - 1 : 0], v);
  for (const v of order) {                       // a vessel that begins where its parent ends goes on from it (E); the others leave from its side (S)
    const p = v.p; if (!p) continue; const i = v.dir === 'out' ? 0 : 1, x = (v.tp ?? 1) * p.long, own = p.p ? (p.dir === 'out' ? 0 : 1) : -1, r = rEnd(v, i);
    let e = -1; for (const c of [1, 0]) if (c !== own && r > 0.4 * rEnd(p, c) && (c ? p.long - x : x) < Math.max(0.3, 0.6 * rEnd(p, c))) { e = c; break; }
    v.J[i] = {p, e, x}; if (e >= 0) p.kin[e].push(v);
  }
  for (const v of order) {                       // both ends in one point
    const i = v.J[0] ? 0 : 1, j = v.J[i]; if (!j || j.e < 0) continue; const P = j.p.C[j.e ? j.p.C.length - 1 : 0], C = v.C, m = C.length - 1, d = [0, 1, 2].map(k => P[k] - C[i ? m : 0][k]);
    if (hyp(d[0], d[1], d[2]) > rEnd(j.p, j.e) + 0.6) { j.p.kin[j.e] = j.p.kin[j.e].filter(o => o !== v); j.e = -1; continue; }
    let l = 0; for (let a = 0; a <= m; a++) { const c = C[i ? m - a : a], g = Math.exp(-l / 1.5); if (a < m) l += far(c, C[i ? m - a - 1 : a + 1]); for (let k = 0; k < 3; k++) c[k] += d[k] * g; }
  }
  // at a fork a branch that turns off by more than 60 degrees leaves from the side of the trunk; the trunk goes on into the other one, or ends round (a T)
  for (const p of order) for (const e of [0, 1]) {
    const K = p.kin[e]; if (K.length < 2) continue; const R = rEnd(p, e), m = p.C.length - 1, J = p.C[e ? m : 0], a = p.C[e ? Math.max(0, m - 1) : Math.min(m, 1)], t = [0, 1, 2].map(k => J[k] - a[k]), tl = hyp(t[0], t[1], t[2]) || 1;
    const off = K.map(v => { const o = v.dir === 'out', n = v.C.length - 1; let q = null; for (let i = 1; i <= n; i++) { q = v.C[o ? i : n - i]; if (far(q, J) > 1.5 * R) break; } return Math.acos(clamp(((q[0] - J[0]) * t[0] + (q[1] - J[1]) * t[1] + (q[2] - J[2]) * t[2]) / (far(q, J) || 1) / tl, -1, 1)); });
    K.forEach((v, i) => { if (off[i] > 1.05) { v.J[v.dir === 'out' ? 0 : 1].e = -1; } }); p.kin[e] = K.filter((v, i) => off[i] <= 1.05);
  }
  const beside = (v, e) => v.C[e ? v.C.length - 2 : 1], tip = (v, e) => v.C[e ? v.C.length - 1 : 0];
  for (const v of order) {
    const g = [null, null]; for (const i of [0, 1]) { const j = v.J[i]; if (j && j.e >= 0) { g[i] = beside(j.p, j.e); continue; } const K = v.kin[i]; if (!K.length) continue; const t = tip(v, i); if (K.length === 1) { g[i] = beside(K[0], K[0].dir === 'out' ? 0 : 1); continue; }
      const s = [0, 0, 0]; let q = 0, l = 0; for (const c of K) { const b = beside(c, c.dir === 'out' ? 0 : 1), d = far(b, t) || 1, r = rEnd(c, c.dir === 'out' ? 0 : 1) ** 2; q += r; l += r * d; for (let k = 0; k < 3; k++) s[k] += (b[k] - t[k]) / d * r; } const n = hyp(s[0], s[1], s[2]) || 1; if (n > 0.3 * q) g[i] = [0, 1, 2].map(k => t[k] + s[k] / n * l / q); }
    v.L = course(v.C, g[0], g[1], v.stiff); for (const i of [0, 1]) { const j = v.J[i]; if (j && j.e >= 0 && j.p.kin[j.e].length > 1) lean(v.L, i, j.p.L, j.e, j.p.R[j.e ? j.p.n - 1 : 0]); } measure(v, bold);
  }
  for (const v of order) {                       // at a fork the branches start in the direction of the trunk
    for (const i of [0, 1]) { const j = v.J[i]; if (!j || j.e < 0) continue; const L = v.L, H = j.p.L, a = j.e ? (H.N - 1) * 3 : 0, R = j.R = j.p.R[j.e ? j.p.n - 1 : 0], fl = (j.e === 1) === (i === 0) ? 1 : -1; j.many = j.p.kin[j.e].length > 1;
      for (let n = 0; n < L.N; n++) { const m = i ? L.N - 1 - n : n, x = i ? L.len - L.W[m] : L.W[m], f = 1 - clamp(x / (1.5 * R), 0, 1); if (f <= 0) break; let l = 0; for (let k = 0; k < 3; k++) l += (L.T[m * 3 + k] = mix(L.T[m * 3 + k], fl * H.T[a + k], f)) ** 2; l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) L.T[m * 3 + k] /= l; } }
    carry(v.L);
  }
  // ends that open into some other vessel of their kind (e = 1): look for it
  const cell = 1.5, grid = new Map(), key = (x, y, z) => Math.floor(x / cell) + ',' + Math.floor(y / cell) + ',' + Math.floor(z / cell), open = [];
  for (const v of order) for (const i of [0, 1]) if (!v.J[i] && !v.kin[i].length && (i ? (v.e || 0) % 3 : (v.e || 0) / 3 | 0) === 1) open.push([v, i]);
  if (open.length) { for (const v of order) for (let i = 0; i < v.L.N; i += 3) { const k = key(v.L.X[i], v.L.Y[i], v.L.Z[i]); if (!grid.has(k)) grid.set(k, new Set()); grid.get(k).add(v); }
    for (const [v, i] of open) { const m = i ? v.L.N - 1 : 0, x = v.L.X[m], y = v.L.Y[m], z = v.L.Z[m]; let best = 0.12, h = null; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const o of grid.get(key(x + a * cell, y + b * cell, z + c * cell)) || []) { if (o === v || o.kind !== v.kind) continue; const [d, w] = near(o.L, x, y, z, 0, o.L.len), g = d - width(o, w); if (g < best) { best = g; h = {p: o, e: -1, x: w}; } } if (h) v.J[i] = h; } }
  for (const v of order) { for (const i of [0, 1]) if (v.J[i] && v.J[i].e < 0) v.J[i] = exit(v, i, v.J[i]); v.kw = w => { const K = v.K || (v.K = table(v)); return K[clamp(w / v.len, 0, 1) * (K.length - 1) + 0.5 | 0]; }; }
  return order;
}
// samples every STEP cm, as the flow, the lesions and the labels use them
function measure(v, bold) {
  const L = v.L, n = v.n = Math.max(2, Math.ceil(L.len / STEP) + 1), R = v.R = new Float32Array(n), rd = [0]; for (let i = 1; i < v.C.length; i++) rd.push(rd[i - 1] + far(v.C[i], v.C[i - 1])); const rl = rd[rd.length - 1] || 1; v.len = L.len;
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * rl; let j = 0; while (j < rd.length - 2 && rd[j + 1] < x) j++; R[i] = bold(mix(v.r[j], v.r[Math.min(j + 1, v.r.length - 1)], clamp((x - rd[j]) / ((rd[j + 1] - rd[j]) || 1), 0, 1)), v); }
}
export function samples(v) { const o = new Float64Array(12), n = v.n, P = new Float32Array(n * 3), T = [], N = [], B = []; for (let i = 0; i < n; i++) { place(v.L, i / (n - 1) * v.len, o); P.set([o[0], o[1], o[2]], i * 3); T.push([o[3], o[4], o[5]]); N.push([o[6], o[7], o[8]]); B.push([o[9], o[10], o[11]]); } return {P, T, N, B}; }
const plainR = (v, w) => { const x = clamp(w / v.len, 0, 1) * (v.n - 1), i = Math.min(v.n - 2, x | 0); return mix(v.R[i], v.R[i + 1], x - i); };
const E = (v, i) => { const j = v.J[i]; if (!j || j.e < 0) return null; if (j.g === undefined) { j.g = j.R / v.R[i ? v.n - 1 : 0] - 1; j.wide = Math.min(v.len * (v.kin[1 - i].length || v.J[1 - i] ? 0.42 : 0.55), j.R * (j.many ? 1.7 : 3.5)); if (j.many) side(v, i, j); } return j; };
// At a fork a branch is as wide as the trunk to begin with. On its outer side it gets narrower by as much as it moves to the side, so the outer wall goes on without a shoulder; on the other sides it narrows slowly: for a while it is oval.
// j.lat, j.dv: how far and in which direction it has moved from the trunk's line, over the way j.far; j.q: the same a little beyond the fork, as one vector
function side(v, i, j) { const H = j.p.L, a = j.e ? H.N - 1 : 0, o = new Float64Array(12), t = [H.T[a * 3], H.T[a * 3 + 1], H.T[a * 3 + 2]]; j.far = Math.min(v.len * 0.6, 4 * j.R); j.lat = new Float32Array(34); j.dv = new Float32Array(102);
  for (let n = 0; n < 34; n++) { const x = n / 32 * j.far; place(v.L, i ? v.len - x : x, o); const d = [o[0] - H.X[a], o[1] - H.Y[a], o[2] - H.Z[a]], l = d[0] * t[0] + d[1] * t[1] + d[2] * t[2]; const u = j.lat[n] = Math.sqrt(Math.max(0, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - l * l)); for (let k = 0; k < 3; k++) j.dv[n * 3 + k] = (d[k] - l * t[k]) / (u || 1); }
  let m = 0; while (m < 33 && j.lat[m] < 0.12 * j.R) m++; for (let n = 0; n < m; n++) for (let k = 0; k < 3; k++) j.dv[n * 3 + k] = j.dv[m * 3 + k]; const z = Math.min(33, Math.round(1.3 * j.R / j.far * 32)); j.q = [0, 1, 2].map(k => j.dv[z * 3 + k] * j.lat[z]); }
// x: way from the fork, r: listed width there, d: toward which side one looks (a unit vector; without it the mean width)
function fork(j, x, r, d) {
  const y = clamp(x / j.far, 0, 1) * 32, n = Math.min(31, y | 0), f = y - n, a = (j.R - mix(j.lat[n], j.lat[n + 1], f)) / r - 1, g = j.R / r - 1, b = g * Math.exp(-((x / j.wide) ** 2)), out = Math.min(0.5 * (a + Math.sqrt(a * a + 0.0025)), g * Math.exp(-((x / (2.2 * j.wide)) ** 2)) + 0.025);
  if (!d) return 0.5 * (out + b); const i = (f < 0.5 ? n : n + 1) * 3, c = d[0] * j.dv[i] + d[1] * j.dv[i + 1] + d[2] * j.dv[i + 2]; return c > 0 ? mix(b, out, c * c) : b;
}
// the width without the rounded edge of side branches (girth: the same for users of this file)
function width(v, w, d) { let k = 1 + 0.030 * Math.sin(w * 1.9 + v.long * 7) + 0.022 * Math.sin(w * 4.7 + v.long * 3), j = E(v, 0); if (v.valve) { const x = (w / v.valve + 0.37) % 1 * v.valve - 0.5 * v.valve, r = 1.5 * plainR(v, w); k += 0.24 * Math.exp(-((x / r) ** 2) * (x > 0 ? 1 : 0.35)); } if (j) k += j.many ? fork(j, w, plainR(v, w), d) : j.g * Math.exp(-((w / j.wide) ** 2)); j = E(v, 1); if (j) k += j.many ? fork(j, v.len - w, plainR(v, w), d) : j.g * Math.exp(-(((v.len - w) / j.wide) ** 2)); return plainR(v, w) * k; }
export {width as girth};
const edge = (y, r, f0, end) => y >= end ? 0 : f0 * (0.46 * Math.exp(-y / (0.95 * r)) + 0.54 * Math.exp(-y / (0.26 * r))) * (1 - y / end) ** 2;
const fine = v => [Math.min(v.len * 0.45, Math.max(0.6, v.R[0] * 8)), Math.min(v.len * 0.45, Math.max(0.6, v.R[v.n - 1] * 8))];
const looks = (v, i) => i ? (v.e || 0) % 3 : (v.e || 0) / 3 | 0;
// how much wider or narrower the wall is at the way w than the listed width (for the cells inside)
function widen(v, w) {
  let k = width(v, w) / plainR(v, w); const f = v.F || (v.F = fine(v));
  for (const i of [0, 1]) { const x = i ? v.len - w : w, j = v.J[i]; if (j && j.e < 0) k *= 1 + edge(Math.max(0, x - j.xe), j.r, j.f0, 3 * j.r); else if (!j && !v.kin[i].length && looks(v, i) === 2 && x < f[i]) k *= 0.38 + 0.62 * Math.sqrt(Math.max(0, x) / f[i]); }
  return k;
}
// the same every 2 mm as a list: thousands of cells ask in every picture
function table(v) { const n = clamp(Math.ceil(v.len / 0.2), 4, 300), K = new Float32Array(n + 1); for (let i = 0; i <= n; i++) K[i] = widen(v, v.len * i / n); return K; }
// the direction from the line at the way w to a point
const O3 = new Float64Array(12), toward = (L, w, p) => { place(L, w, O3); const x = p[0] - O3[0], y = p[1] - O3[1], z = p[2] - O3[2], l = hyp(x, y, z) || 1; return [x / l, y / l, z / l]; };
// where a branch leaves the wall of the vessel it hangs on
function exit(v, i, j) {
  const h = j.p, H = h.L, o = new Float64Array(12), r = v.R[i ? v.n - 1 : 0], w0 = Math.max(0, (j.x / (h.long || 1)) * h.len - 3), w1 = Math.min(h.len, (j.x / (h.long || 1)) * h.len + 3); let last = -1, q, gap = 1e9;
  for (let x = 0; x <= v.len * 0.45; x += 0.06) { place(v.L, i ? v.len - x : x, o); q = near(H, o[0], o[1], o[2], w0, w1); const s = q[0] - width(h, q[1], toward(H, q[1], o)); if (s < 0) last = x; else { gap = Math.min(gap, s); if (last >= 0 ? x - last > 0.6 : x > 0.6) break; } }
  if (last < 0 && gap > 0.6) return null;
  const xe = last < 0 ? 0 : last + 0.03; place(v.L, i ? v.len - xe : xe, o); const E0 = [o[0], o[1], o[2]]; q = near(H, o[0], o[1], o[2], w0, w1); const h2 = place(H, q[1], new Float64Array(12)), Rp = width(h, q[1], toward(H, q[1], E0)); place(v.L, i ? v.len - xe - r : xe + r, o); const s = i ? -1 : 1, D = [o[3] * s, o[4] * s, o[5] * s];
  return {p: h, e: -1, x: j.x, w: q[1], xe, r, D, c: [h2[0], h2[1], h2[2]], T: [h2[3], h2[4], h2[5]], Rp, f0: clamp(0.92 * Rp / r - 1, 0, 0.72), E0};
}

// as many sides as the width asks for, always the same for one vessel, because its neighbors use its last ring
// (2026-12-31: the thin ones got more sides, 14/11/9 for 12/9/7: a seven-sided vein showed its corners on its outline in the close-ups of the hormone simulator)
const sides = v => { if (v.S) return v.S; const r = Math.max(v.R[0], v.R[v.n - 1], v.R[v.n >> 1]); return r > 0.5 ? 32 : r > 0.3 ? 24 : r > 0.18 ? 18 : r > 0.1 ? 14 : r > 0.06 ? 11 : 9; };
// where the first ring of a side branch lies on its parent's wall: for every side the way beyond the place of exit; j.top the farthest of them
function rim(v, i) {
  const j = v.J[i]; if (!j || j.e >= 0) return null; if (j.t) return j.t; const S = sides(v), o = new Float64Array(12), t = j.t = new Float64Array(S), r = v.R[i ? v.n - 1 : 0], {D, T, c, f0} = j; place(v.L, i ? v.len - j.xe : j.xe, o);
  const Rp = j.Rp * (Math.cos(Math.PI / sides(j.p)) - 0.02) - 0.004, dt = D[0] * T[0] + D[1] * T[1] + D[2] * T[2], A = Math.max(0.16, 1 - dt * dt), k0 = j.k0 = r * (1 + f0); let top = -1e9;
  for (let a = 0; a < S; a++) { const C1 = Math.cos(a / S * Math.PI * 2), S1 = Math.sin(a / S * Math.PI * 2), q = [0, 1, 2].map(k => j.E0[k] + (o[6 + k] * C1 + o[9 + k] * S1) * k0 - c[k]), qt = q[0] * T[0] + q[1] * T[1] + q[2] * T[2]; let B = 0, C = -Rp * Rp; for (let k = 0; k < 3; k++) { const u = q[k] - qt * T[k]; B += u * (D[k] - dt * T[k]); C += u * u; } t[a] = clamp((-B + Math.sqrt(Math.max(0, B * B - A * C))) / A, -2.4 * k0 - 0.3, 2.4 * k0 + 0.1); top = Math.max(top, t[a]); }
  j.top = top; return t;
}
// the parent is bent and not equally wide: from where rim() puts the first ring (a straight round wall) every point goes onto the real wall. d: by how much, n: which way that wall looks there
function settle(v, i) {
  const j = v.J[i], h = j.p, H = h.L, t = rim(v, i), S = sides(v), o = new Float64Array(12), d = new Float64Array(S * 3), n = new Float64Array(S * 3), co = Math.cos(Math.PI / sides(h)) - 0.015, a0 = Math.max(0, j.w - 2.5 - 2 * j.k0), a1 = Math.min(h.len, j.w + 2.5 + 2 * j.k0), p = [0, 0, 0];
  for (let a = 0; a < S; a++) { const x = j.xe + t[a], w = i ? v.len - x : x, r = width(v, clamp(w, 0, v.len)) * (1 + j.f0), c = Math.cos(a / S * Math.PI * 2), s = Math.sin(a / S * Math.PI * 2); place(v.L, w, o); for (let k = 0; k < 3; k++) p[k] = o[k] + (o[6 + k] * c + o[9 + k] * s) * r;
    const u = near(H, p[0], p[1], p[2], a0, a1)[1], T = toward(H, u, p), g = width(h, u, T) * co - 0.004; for (let k = 0; k < 3; k++) { d[a * 3 + k] = O3[k] + T[k] * g - p[k]; n[a * 3 + k] = T[k]; } }
  return {d, n};
}
// how far from an end the vessel stands free of its parent (0 where it has none, or goes on from it)
export function lip(v, i) { return rim(v, i) ? v.J[i].xe + v.J[i].top + 0.8 * v.J[i].r : 0; }
// the last ring of a vessel that hangs on another one moves with that one: for each of its points the middle of the other vessel there (c) and the way along it (w)
function hold(v, i, pos, a, n) {
  const j = v.J[i]; if (!j) return null; const p = j.p, c = new Float32Array(n * 3), w = new Float32Array(n), o = new Float64Array(12), x = j.e >= 0 ? (j.e ? p.len : 0) : clamp((j.x / (p.long || 1)) * p.len, 0, p.len);
  for (let q = 0; q < n; q++) { const k = (a + q) * 3; w[q] = j.e >= 0 ? x : near(p.L, pos[k], pos[k + 1], pos[k + 2], Math.max(0, x - 4), Math.min(p.len, x + 4))[1]; place(p.L, w[q], o); c[q * 3] = o[0]; c[q * 3 + 1] = o[1]; c[q * 3 + 2] = o[2]; }
  return {p, c, w};
}
// ---- the wall of one vessel ----
// rows behind a joint, in parts of the way over which the width changes
const FEW = [0.12, 0.25, 0.5, 0.8, 1.15, 1.6], NEAR = [0.06, 0.12, 0.19, 0.27, 0.36, 0.45, 0.55, 0.65, 0.76, 0.88, 1.02, 1.2, 1.45, 1.8];
// dense: [[from, to], ...] in cm along it that need closer rings (a sick stretch)
export function tube(v, dense) {
  const L = v.L, len = v.len, rm = Math.max(v.R[0], v.R[v.n - 1], v.R[v.n >> 1]), S = sides(v), sc = (v.n - 1) / len, CO = new Float64Array(S), SI = new Float64Array(S), rows = [], F = v.F || (v.F = fine(v)), o = new Float64Array(12), zone = [0, 0], ends = [[], []], more = [], dir = [0, 0, 0];
  for (let a = 0; a < S; a++) { CO[a] = Math.cos(a / S * Math.PI * 2); SI[a] = Math.sin(a / S * Math.PI * 2); }
  // a row: way w (or one for every side), width q times the wall, moved by z along the line
  for (const i of [0, 1]) {
    const j = v.J[i], R = ends[i], W = x => i ? len - x : x, r = v.R[i ? v.n - 1 : 0];
    if (j && j.e >= 0) { E(v, i); zone[i] = 0; for (const k of j.many ? NEAR : FEW) if (k * j.wide < len * 0.47) more.push(W(k * j.wide)); }
    else if (j) {                                  // a side branch: its first ring lies on the parent's wall
      const t = rim(v, i), {f0, top} = j, on = settle(v, i), near = (dense || []).reduce((m, d) => Math.min(m, i ? len - d[1] : d[0]), 1e9);      // a sick stretch close by: a shorter rounded edge
      const Y = clamp(Math.min(len * 0.46, Math.max(near, j.xe + top + 0.8 * r)) - j.xe - top, 0.15 * r, 3 * r), end = j.xe + top + Y;
      for (const y of v.S === 5 ? [0, 0, 0.2, 1] : [0, 0, 0.04, 0.1, 0.2, 0.36, 0.62, 1]) {      // the first ring twice: one moves with the parent's wall, the other one with its own vessel
         const w = new Float64Array(S), f = new Float64Array(S); for (let a = 0; a < S; a++) { const x = j.xe + t[a] + y * (end - j.xe - t[a]); w[a] = W(x); f[a] = 1 + edge(x - j.xe - t[a], r, f0, end - j.xe - t[a]); } R.push({w, f, wall: y < 0.5 ? Math.exp(-y * Y / (0.3 * r)) : 0, on, by: (1 - y) ** 2}); }
      zone[i] = end;
    } else if (v.kin[i].length) { R.push({w: W(0), n: 1}); zone[i] = 0.05 * r; for (const k of [0.3, 0.7]) more.push(W(k * r)); }
    else if (looks(v, i) === 2) { R.push({w: W(0), pole: i ? 1 : -1, z: 0.3 * r * (i ? 1 : -1)}); for (const k of v.S === 5 ? [0, 0.2, 1] : [0, 0.03, 0.16, 0.45, 1]) R.push({w: W(k * F[i]), thin: 0.38 + 0.62 * Math.sqrt(k)}); zone[i] = F[i]; }
    else { for (const k of [0, 0.42, 0.75, 0.94, 1]) R.push({w: W(0), pole: k ? 0 : i ? 1 : -1, thin: k, z: Math.sqrt(1 - k * k) * r * (i ? 0.9 : -0.9)}); zone[i] = 0.4 * r; }
  }
  const mid = [], a0 = zone[0], a1 = len - zone[1], turn = v.S === 5 ? 0.3 : rm > 0.3 ? 0.085 : 0.11, {X, W, N, T} = L; let li = 0; while (li < N - 1 && W[li] < a0) li++;
  for (let i = li; i < N - 1 && W[i] < a1; i++) { const c = T[i * 3] * T[li * 3] + T[i * 3 + 1] * T[li * 3 + 1] + T[i * 3 + 2] * T[li * 3 + 2], r = width(v, W[i]), dr = Math.abs(r - width(v, W[li])); if (Math.acos(Math.min(1, c)) > turn || W[i] - W[li] > 2 || dr > r * 0.06) { mid.push(W[i]); li = i; } }
  for (const [a, b] of dense || []) for (let w = Math.max(a0, a); w < Math.min(a1, b); w += Math.max(0.07, rm * 0.13)) mid.push(w);
  mid.push(...more); mid.sort((a, b) => a - b); rows.push(...ends[0]); let last = a0; for (const w of mid) if (w - last > 0.02 && a1 - w > 0.02) { rows.push({w}); last = w; } rows.push(...ends[1].reverse());
  const M = rows.length, pos = new Float32Array(M * S * 3), nor = new Float32Array(M * S * 3), ctr = new Float32Array(M * S * 3), way = new Float32Array(M * S); let q = 0;
  for (let m = 0; m < M; m++) {
    const R = rows[m], each = typeof R.w !== 'number', oval = !each && !R.pole && [0, 1].some(i => v.J[i] && v.J[i].e >= 0 && v.J[i].many && (i ? len - R.w : R.w) < v.J[i].far * 1.6); let r = 0; if (!each) { place(L, R.w, o); r = R.pole ? 0 : width(v, R.w) * (R.thin ?? 1); }
    for (let a = 0; a < S; a++, q += 3) {
      const w = each ? R.w[a] : R.w; if (each) { place(L, w, o); r = width(v, clamp(w, 0, len)) * R.f[a]; } else if (oval) { for (let k = 0; k < 3; k++) dir[k] = o[6 + k] * CO[a] + o[9 + k] * SI[a]; r = width(v, R.w, dir); } const z = R.z || 0;
      for (let k = 0; k < 3; k++) { const c = o[k] + o[3 + k] * z; pos[q + k] = c + (o[6 + k] * CO[a] + o[9 + k] * SI[a]) * r; ctr[q + k] = o[k]; nor[q + k] = R.pole ? o[3 + k] * R.pole : o[6 + k] * CO[a] + o[9 + k] * SI[a]; } if (R.on) for (let k = 0; k < 3; k++) pos[q + k] += R.on.d[a * 3 + k] * R.by; way[q / 3] = clamp(w, 0, len) * sc;
    }
  }
  // the wall's own normals; at a branch's root they turn into those of the parent's wall
  const n0 = new Float32Array(nor); q = 0;
  for (let m = 0; m < M; m++) { const R = rows[m]; for (let a = 0; a < S; a++, q += 3) {
    if (R.pole || R.n) continue; const b = (m * S + (a + 1) % S) * 3, c = (m * S + (a + S - 1) % S) * 3, d = m < M - 1 ? q + S * 3 : q, e = m ? q - S * 3 : q, x1 = pos[b] - pos[c], y1 = pos[b + 1] - pos[c + 1], z1 = pos[b + 2] - pos[c + 2], x2 = pos[d] - pos[e], y2 = pos[d + 1] - pos[e + 1], z2 = pos[d + 2] - pos[e + 2];
    let x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = hyp(x, y, z); if (l < 1e-9 || (x * n0[q] + y * n0[q + 1] + z * n0[q + 2]) / l < 0.05) { x = n0[q]; y = n0[q + 1]; z = n0[q + 2]; l = 1; } x /= l; y /= l; z /= l;
    if (R.wall) { const h = R.on.n, f = R.wall * 0.92; x = x * (1 - f) + h[a * 3] * f; y = y * (1 - f) + h[a * 3 + 1] * f; z = z * (1 - f) + h[a * 3 + 2] * f; l = hyp(x, y, z) || 1; x /= l; y /= l; z /= l; }
    nor[q] = x; nor[q + 1] = y; nor[q + 2] = z;
  } }
  for (const [m, o] of [[0, 1], [M - 1, M - 2]]) if (rows[m].on) nor.copyWithin(m * S * 3, o * S * 3, (o + 1) * S * 3);
  const end = [0, 1].map(i => rows[i ? M - 1 : 0].pole ? null : [i ? (M - 1) * S : 0, S]);      // the open rings at both ends: first point and number of points
  const idx = [], sew = []; for (const i of [0, 1]) if (v.J[i] && v.J[i].e >= 0) sew.push([i, v.J[i]]);
  for (let m = 0; m < M - 1; m++) for (let a = 0; a < S; a++) { const b = m * S + (a + 1) % S, c = m * S + a, d = c + S, e = b + S; if (!rows[m].pole) idx.push(c, b, d); if (!rows[m + 1].pole) idx.push(b, e, d); }
  let g = {pos, nor, ctr, way, idx}; if (sew.length) {
    const P = [pos], N = [nor], C = [ctr], H = [way]; let base = M * S;
    for (const [i, j] of sew) {                        // sewn together by angle, since both may have a different number of sides
      const p = j.p, Q = sides(p), O2 = place(p.L, j.e ? p.len : 0, new Float64Array(12)), r = width(p, j.e ? p.len : 0), a1 = new Float32Array(Q * 3), a2 = new Float32Array(Q * 3), a3 = new Float32Array(Q * 3), a4 = new Float32Array(Q).fill(i ? v.n - 1 : 0), ang = [], row = i ? (M - 1) * S : 0;
      place(L, i ? len : 0, o); for (let a = 0; a < Q; a++) { const c = Math.cos(a / Q * Math.PI * 2), s = Math.sin(a / Q * Math.PI * 2); let x = 0, y = 0; for (let k = 0; k < 3; k++) { const e = O2[6 + k] * c + O2[9 + k] * s; a1[a * 3 + k] = O2[k] + e * r; a2[a * 3 + k] = e; a3[a * 3 + k] = O2[k]; x += e * o[6 + k]; y += e * o[9 + k]; } ang.push(Math.atan2(y, x)); }
      P.push(a1); N.push(a2); C.push(a3); H.push(a4); end[i] = [base, Q];
      const full = Math.PI * 2, turn = x => ((x % full) + full) % full; let a = 0, b = Math.round(turn(ang[0]) / full * S) % S, na = 0, nb = 0; const gapA = n => turn(ang[(a + 1) % Q] - ang[a]), start = turn(ang[0]); let xa = 0, xb = ((b / S * full - start + Math.PI) % full + full) % full - Math.PI;
      while (na < Q || nb < S) { const da = xa + gapA(), db = xb + full / S; if (nb >= S || (na < Q && da <= db)) { const n = (a + 1) % Q; if (i) idx.push(row + b, base + n, base + a); else idx.push(base + a, base + n, row + b); a = n; xa = da; na++; } else { const n = (b + 1) % S; if (i) idx.push(row + b, row + n, base + a); else idx.push(base + a, row + n, row + b); b = n; xb = db; nb++; } }
      base += Q;
    }
    const join = (L, n) => { const o = new Float32Array(L.reduce((s, x) => s + x.length, 0)); let q = 0; for (const x of L) { o.set(x, q); q += x.length; } return o; }; g = {pos: join(P), nor: join(N), ctr: join(C), way: join(H), idx};
  }
  const seat = [0, 1].map(i => end[i] && hold(v, i, g.pos, end[i][0], end[i][1]));
  for (const i of [0, 1]) if (v.J[i] && v.J[i].e >= 0 && v.J[i].many) g = part(v, i, g);
  // the fine side branches follow in the same shape: own = number of points of the vessel itself, run = way along the side branch, by = which one
  const own = g.way.length, SB = (v.twigs || []).filter(t => t.J[0]).map(t => [t, tube(t)]); if (!SB.length) return {pos: g.pos, nor: g.nor, ctr: g.ctr, way: g.way, own, end, seat, idx: new (own > 65535 ? Uint32Array : Uint16Array)(g.idx)};
  const all = SB.reduce((n, t) => n + t[1].way.length, own), O = {pos: new Float32Array(all * 3), nor: new Float32Array(all * 3), ctr: new Float32Array(all * 3), way: new Float32Array(all), own, end, seat, run: new Float32Array(all), by: new Uint8Array(all)}; let n = own; const I = Array.from(g.idx);
  for (const k of ['pos', 'nor', 'ctr', 'way']) O[k].set(g[k]);
  SB.forEach(([t, b], i) => { for (const k of ['pos', 'nor', 'ctr']) O[k].set(b[k], n * 3); if (b.seat[0]) O.ctr.set(b.seat[0].c, (n + b.end[0][0]) * 3); const f = (t.n - 1) / t.len; for (let q = 0; q < b.way.length; q++) { O.way[n + q] = t.w0 * (v.n - 1); O.run[n + q] = b.way[q] / f; O.by[n + q] = i; } for (const q of b.idx) I.push(q + n); n += b.way.length; t.shown = i; });
  O.idx = new (all > 65535 ? Uint32Array : Uint16Array)(I); O.side = SB.map(t => t[0]); return O;
}
// at a fork the part of a branch that lies inside its sister is cut away; along the cut both turn softly into each other. Close to the trunk both walls lie on each other: there each branch keeps the side toward which it leaves
function part(v, i, g) {
  const j = v.J[i], sis = j.p.kin[j.e].filter(o => o !== v), n = g.way.length, sc = (v.n - 1) / v.len, D = new Float32Array(n).fill(9), reach = Math.min(v.len * 0.6, 5 * j.R), {pos, nor, ctr} = g, o = new Float64Array(12), way = sis.map(s => { const k = s.J[0] && s.J[0].p === j.p && s.J[0].e === j.e ? 0 : 1; E(s, k); const q = [0, 1, 2].map(a => j.q[a] - s.J[k].q[a]), l = hyp(q[0], q[1], q[2]) || 1; return [q[0] / l, q[1] / l, q[2] / l, k]; });
  for (let q = 0; q < n; q++) { const w = g.way[q] / sc, x = i ? v.len - w : w; if (x > reach) continue; const a = q * 3, px = pos[a], py = pos[a + 1], pz = pos[a + 2];
    for (let h = 0; h < sis.length; h++) { const s = sis[h], m = way[h], k = m[3], [d, u] = near(s.L, px, py, pz, k ? Math.max(0, s.len - 6 * j.R) : 0, k ? s.len : Math.min(s.len, 6 * j.R)), T = toward(s.L, u, [px, py, pz]), own = (px - 0.5 * (ctr[a] + O3[0])) * m[0] + (py - 0.5 * (ctr[a + 1] + O3[1])) * m[1] + (pz - 0.5 * (ctr[a + 2] + O3[2])) * m[2], sd = d - width(s, u, T) + 0.003 + 0.012 * j.R + 0.15 * Math.exp(-x / (0.4 * j.R)) * own; if (sd < D[q]) { D[q] = sd; const lim = 0.45 * plainR(v, w); if (sd > -lim && sd < lim && x > 0.02) { place(s.L, u, o); let hx = px - o[0], hy = py - o[1], hz = pz - o[2], l = hyp(hx, hy, hz) || 1; const f = 0.5 * (1 - Math.abs(sd) / lim); hx = nor[a] * (1 - f) + hx / l * f; hy = nor[a + 1] * (1 - f) + hy / l * f; hz = nor[a + 2] * (1 - f) + hz / l * f; l = hyp(hx, hy, hz) || 1; if (l > 0.2) { nor[a] = hx / l; nor[a + 1] = hy / l; nor[a + 2] = hz / l; } } } } }
  const P = Array.from(pos), N = Array.from(nor), C = Array.from(g.ctr), W = Array.from(g.way), I = [], made = new Map(); let hit = false;
  const between = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; if (made.has(key)) return made.get(key); const f = D[a] / (D[a] - D[b]), id = W.length; for (let k = 0; k < 3; k++) { P.push(mix(P[a * 3 + k], P[b * 3 + k], f)); N.push(mix(N[a * 3 + k], N[b * 3 + k], f)); C.push(mix(C[a * 3 + k], C[b * 3 + k], f)); } W.push(mix(W[a], W[b], f)); made.set(key, id); return id; };
  for (let t = 0; t < g.idx.length; t += 3) { const T = [g.idx[t], g.idx[t + 1], g.idx[t + 2]], inn = T.map(q => D[q] < 0), c = inn[0] + inn[1] + inn[2]; if (!c) { I.push(...T); continue; } hit = true; if (c === 3) continue;
    const k = c === 1 ? inn.indexOf(true) : inn.indexOf(false), a = T[k], b = T[(k + 1) % 3], d = T[(k + 2) % 3], ab = between(a, b), ad = between(a, d); if (c === 1) I.push(ab, b, d, ab, d, ad); else I.push(a, ab, ad); }
  return hit ? {pos: new Float32Array(P), nor: new Float32Array(N), ctr: new Float32Array(C), way: new Float32Array(W), idx: I} : g;
}
