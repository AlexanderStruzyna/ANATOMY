// How the electrical wave runs through the heart muscle: for each way a beat can start (the sinus node, a focus, a pacing lead,
// an extra pathway) the moment at which it reaches every small cube of the wall. The wave runs inside the muscle only, fast along
// the lining of the ventricles, where the Purkinje fibers are, and slowly through the wall from the inside to the outside.
// Plain arrays and no three.js, so that the tools can use it too. The cubes come from heart/ekgmap.bin (tools/ekgmap/make.mjs).
export const N = 64, LO = -6.4, SZ = 12.8, VS = SZ / N, N2 = N * N, N3 = N2 * N;
const cell = v => Math.max(0, Math.min(N - 1, Math.floor((v - LO) / VS)));
export const voxOf = p => (cell(p[2]) * N + cell(p[1])) * N + cell(p[0]);
export const posOf = i => [LO + (i % N + 0.5) * VS, LO + ((i / N | 0) % N + 0.5) * VS, LO + ((i / N2 | 0) + 0.5) * VS];
const NB = []; for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y || z) NB.push([x, y, z, Math.hypot(x, y, z) * VS, (z * N + y) * N + x]);

/** First arrival at every cube from the seeds [[cube, time]…] (seconds). speed(cube) in cm per second, inside(cube) = conducts. prev, if given, gets the cube each one was reached from. */
export function spread(seeds, speed, inside, prev) {
  const T = new Float32Array(N3).fill(1e9), H = [], K = []; let len = 0;
  const push = (k, v) => { let i = len++; while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; H[i] = H[p]; i = p; } K[i] = k; H[i] = v; };
  const pop = () => { const v = H[0], k = K[--len], x = H[len]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= len) break; if (c + 1 < len && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; H[i] = H[c]; i = c; } K[i] = k; H[i] = x; return v; };
  for (const [v, t0] of seeds) { const t = Math.fround(t0); if (t < T[v]) { T[v] = t; push(t, v); if (prev) prev[v] = -1; } }
  while (len) { const k = K[0], v = pop(); if (k > T[v]) continue; const x = v % N, y = (v / N | 0) % N, z = v / N2 | 0, sv = speed(v);
    for (const q of NB) { const a = x + q[0], b = y + q[1], c = z + q[2]; if (a < 0 || b < 0 || c < 0 || a >= N || b >= N || c >= N) continue; const u = v + q[4]; if (!inside(u)) continue;
      const t = Math.fround(k + q[3] * 2 / (sv + speed(u))); if (t < T[u]) { T[u] = t; push(t, u); if (prev) prev[u] = v; } } }
  return T;
}

/** The packed file as {b: one byte for each cube (0 = no muscle), list: the cubes of muscle}. */
export function unpack(buf) {
  const n = new Uint32Array(buf, 0, 1)[0], runs = new Uint16Array(buf, 4, n), src = new Uint8Array(buf, 4 + 2 * n), b = new Uint8Array(N3), list = new Int32Array(src.length); let v = 0, k = 0;
  for (let i = 0; i < n; i += 2) { v += runs[i]; for (let j = 0; j < runs[i + 1]; j++) { list[k] = v; b[v++] = src[k++]; } }
  return {b, list};
}
export const chamber = x => x >> 5 & 3, lining = x => (x & 16) > 0, depth = x => (x & 15) / 15;

const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const toLine = (p, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const a = l[i - 1], d = add(l[i], a, -1), k = Math.max(0, Math.min(1, dot(add(p, a, -1), d) / dot(d, d))); m = Math.min(m, dist(p, add(a, d, k))); } return m; };

/** The named places of the wiring, from the measured landmarks of the model (heart/lmk.json). */
export function places(L) {
  const avn = add(add(mix(L.aR, L.aL, 0.33), L.avn, 0.15), [0.2, -0.1, 0.4]), his = mix(avn, L.apex, 0.12), sept = (t, off = 0) => add(mix(his, L.apex, t), L.sn, off);
  return {vein:[2.0, 2.7, -3.4], sa:[-3.75, 4.0, 0.1], avn, his, sept, apex:L.apex, ra:add(L.aR, [-0.9, -0.5, 0.1]), la:add(L.cLA, [0.8, 0.6, -0.4]), hiRA:[-3.0, 1.8, 0.7], rvot:[0.35, 1.7, 2.5], lv:add(L.cLV, [1.5, 0.5, 0.2]), ap:add(L.aL, [2.0, -0.3, 0.6]),
    bach:[[-3.75, 4.0, 0.1], [-2.2, 3.4, -1.2], [-0.6, 2.6, -2.4], [1.8, 2.2, -3.0]], tract:[[-3.75, 4.0, 0.1], [-3.3, 2.2, 0.4], [-2.6, 0.6, 0.1], avn], rva:sept(0.86, -0.75), cLV:L.cLV, cRV:L.cRV, cRA:L.cRA, cLA:L.cLA, aR:L.aR, nR:unit(L.nR), aL:L.aL};
}

/** Gives a function map(name) = {T: seconds after the start of the wave for each cube, max}. Names: see the two tables. */
export function waves(G, L) {
  const {b, list} = G, P = places(L), memo = {}, atr = v => b[v] > 0 && !(b[v] & 32), ven = v => (b[v] & 160) === 160;
  const near = (p, ok) => { let best = -1, bd = 1e9; for (const v of list) if (ok(v)) { const d = dist(posOf(v), p); if (d < bd) { bd = d; best = v; } } return best; };
  const fastA = new Uint8Array(N3); for (const v of list) if (atr(v)) { const p = posOf(v); fastA[v] = toLine(p, P.bach) < 0.45 ? 2 : toLine(p, P.tract) < 0.4 ? 1 : 0; }
  const sA = v => fastA[v] === 2 ? 175 : fastA[v] ? 150 : 112, inL = v => lining(b[v]) && chamber(b[v]) === 3, inR = v => lining(b[v]) && chamber(b[v]) === 1;
  // the ends of the three branches on the left side of the septum and of the right bundle branch
  const LV3 = () => [[near(P.sept(0.42, 0.8), inL), 0], [near(P.sept(0.3, 1.5), inL), 0.003], [near(P.sept(0.72, 0.9), inL), 0.002]], RV1 = t => [near(P.sept(0.8, -0.8), inR), t], sV = (left, right, wall) => v => lining(b[v]) ? chamber(b[v]) === 3 ? left : right : wall;
  const A = {   // atria
    sa:() => spread([[near(P.sa, atr), 0]], sA, atr), ra:() => spread([[near(P.ra, atr), 0]], sA, atr), la:() => spread([[near(P.la, atr), 0]], sA, atr), vein:() => spread([[near(P.vein, atr), 0]], sA, atr), hira:() => spread([[near(P.hiRA, atr), 0]], sA, atr),
    avn:() => spread([[near(add(P.avn, [-0.1, 0.35, 0.05]), atr), 0]], sA, atr), ap:() => spread([[near(add(P.ap, [-0.1, 0.8, -0.1]), atr), 0]], sA, atr)};
  A.all = () => new Float32Array(N3);   // a shock: every place at the same moment
  const V = {   // ventricles
    allv:() => new Float32Array(N3),
    his:() => spread([...LV3(), RV1(0.007)], sV(120, 135, 36), ven), lbbb:() => spread([RV1(0)], sV(62, 150, 40), ven), rbbb:() => spread(LV3(), sV(120, 62, 40), ven),
    rvot:() => spread([[near(P.rvot, ven), 0]], sV(84, 84, 56), ven), lv:() => spread([[near(P.lv, ven), 0]], sV(84, 84, 56), ven), rva:() => spread([[near(P.rva, inR), 0]], sV(84, 84, 54), ven), low:() => spread([[near(P.sept(0.8, 0.9), inL), 0]], sV(84, 84, 54), ven), rvs:() => spread([[near(P.sept(0.55, -0.75), inR), 0]], sV(84, 84, 54), ven),   // rvs: a backup beat from the right side of the septum, as the 12 leads show it (V1 down, I up)
    biv:() => spread([[near(P.rva, inR), 0], [near(P.lv, ven), 0]], sV(84, 84, 54), ven), wpw:() => spread([[near(add(P.ap, [0.15, -0.9, 0.2]), ven), 0], ...LV3().map(([v, t]) => [v, t + 0.05]), RV1(0.057)], sV(150, 175, 46), ven)};
  // Waves that never stop are kept as a phase (0 to 1 = one lap) in the form of cosine and sine, so that there is no seam.
  const ang = (p, c, n) => { const u = unit(cross([0, 1, 0], n)), w = cross(n, u), r = add(p, c, -1); return Math.atan2(dot(r, w), dot(r, u)) / (2 * Math.PI); };
  const lap = f => { const C = new Float32Array(N3), Sn = new Float32Array(N3); for (const v of list) { const q = f(v) * 2 * Math.PI; C[v] = Math.cos(q); Sn[v] = Math.sin(q); } return {C, S:Sn, max:1}; };
  const swirl = (ok, cs, k) => lap(v => { if (!ok(v)) return 0; const p = posOf(v); let s = 0; for (const [c, n, d] of cs) { const r = dist(p, c); s += d * ang(p, c, unit(n)) + 0.16 * r; } return s * k; });
  const R = {
    // flutter: up the septum, over the roof and down the outer wall of the right atrium, around the ring of the tricuspid valve; the left atrium follows
    flutter:() => { const n = P.nR, ph = new Float32Array(N3); for (const v of list) if (atr(v)) { const q = ang(posOf(v), P.aR, n); ph[v] = q - Math.floor(q); } const seeds = []; for (const v of list) if (atr(v) && chamber(b[v]) === 0) for (const d of [1, -1, N, -N, N2, -N2]) if (b[v + d] && chamber(b[v + d]) === 2) { seeds.push([v, 0]); break; }
      const T = spread(seeds, () => 95, atr, null), from = near(add(P.avn, [-0.2, 1.6, -0.6]), v => atr(v) && chamber(b[v]) === 0); return Object.assign(lap(v => !atr(v) ? 0 : chamber(b[v]) === 0 ? ph[v] : ph[from] + T[v] / 0.2), {atria:true}); },
    rotor:() => Object.assign(swirl(atr, [[add(P.cRA, [-1.9, 0.6, 0.4]), [-1, 0.2, 0.2], 1], [add(P.cLA, [1.6, 0.9, -1.0]), [0.7, 0.3, -0.7], -1], [add(P.cLA, [-1.4, 0.6, -1.3]), [-0.4, 0.3, -0.9], 1], [add(P.cRA, [0.6, 2.2, 0.2]), [0.1, 1, 0.1], -1]], 1), {atria:true}),
    rotorv:() => Object.assign(swirl(ven, [[add(P.cLV, [1.8, 0.2, -0.6]), [0.8, 0.1, -0.5], 1], [add(P.cRV, [-0.6, -0.4, 1.6]), [-0.2, -0.1, 1], -1], [add(P.apex, [-0.8, 0.6, -0.6]), [0.7, -0.6, 0.4], 1]], 1), {atria:false})};
  return name => memo[name] ||= R[name] ? R[name]() : (() => { const T = (A[name] || V[name])(), ok = A[name] ? atr : ven; let max = 0; for (const v of list) if (ok(v)) { if (T[v] > 1e8) T[v] = 0; else if (T[v] > max) max = T[v]; } return {T, max:max || 1, atria:!!A[name]}; })();
}
