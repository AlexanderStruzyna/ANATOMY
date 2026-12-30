// The two inflow valves (mitral, tricuspid), grown from a few measured numbers: the ring between atrium and ventricle from which the
// leaflets hang (tools/heart/valve.py) and the tips of the papillary muscles. Leaflets are thin sheets with two faces; tendon cords
// leave the tips as a few stems, branch, and run out into the free edge and the rough zone of the leaflets, two stout ones into the
// belly of the front leaflet. Every point knows two places: valve shut (position) and valve open (position + vD); the shader moves
// it between them (valveO in core.js), so nothing is worked out while the heart beats.
const RAD = Math.PI / 180;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function dice(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const wave = (x, s) => Math.sin(x * 2.1 + s) * 0.5 + Math.sin(x * 4.7 + s * 1.7) * 0.3 + Math.sin(x * 9.3 + s * 2.3) * 0.2;

// ring: center, axis into the ventricle, two directions across, way from the axis and height of the ring every 7.5 degrees.
// leaves: from, to (degrees), how far the open leaflet leans in at its root and at its edge, clefts (place along the edge, depth)
export const RINGS = {
  mitral:{id:0, c:[0.351, -0.648, -2.642], n:[0.5114, -0.2808, 0.8122], x:[-0.4159, 0.7462, 0.5198], y:[-0.752, -0.6036, 0.2649],
    r:[1.24,1.23,1.23,1.25,1.28,1.33,1.38,1.44,1.51,1.59,1.66,1.71,1.75,1.76,1.74,1.71,1.66,1.58,1.5,1.42,1.36,1.31,1.28,1.26,1.26,1.26,1.28,1.32,1.37,1.33,1.35,1.4,1.47,1.55,1.63,1.73,1.78,1.77,1.75,1.73,1.69,1.64,1.56,1.48,1.4,1.34,1.3,1.26],
    h:[0.26,0.27,0.29,0.32,0.34,0.37,0.39,0.41,0.41,0.4,0.36,0.3,0.19,0.06,-0.09,-0.23,-0.36,-0.47,-0.54,-0.59,-0.62,-0.63,-0.64,-0.63,-0.61,-0.56,-0.49,-0.38,-0.25,-0.11,0.01,0.1,0.14,0.16,0.15,0.14,0.13,0.13,0.13,0.14,0.16,0.17,0.18,0.2,0.2,0.21,0.23,0.24],
    leaves:[{name:'A', from:-80, to:62, lean:[38, -6]}, {name:'P', from:62, to:280, lean:[26, -4], cleft:[[0.30, 0.4], [0.68, 0.4]]}], meet:[-0.36, 0], reach:0.86, touch:0.62, sink:0.55, dome:0.10, step:0.24, strut:[[-30, 0.55], [18, 0.55]],
    tips:[{p:[2.65,-1.22,-1.5], from:[4.4,-2.5,0.5]}, {p:[2.91,-2.16,-0.76], from:[4.4,-2.5,0.5]}, {p:[1.35,-1.79,0.26], from:[2.6,-1.9,2.4]}, {p:[1.76,-0.65,0.84], from:[2.6,-1.9,2.4]}]}, 
  tricuspid:{id:1, c:[-2.845, -0.807, 0.684], n:[0.7401, -0.3401, 0.5801], x:[0.6245, 0.0276, -0.7806], y:[0.2494, 0.94, 0.2328],
    r:[1.53,1.54,1.55,1.56,1.58,1.59,1.62,1.64,1.66,1.67,1.67,1.67,1.66,1.67,1.67,1.68,1.7,1.7,1.68,1.66,1.63,1.62,1.61,1.61,1.62,1.62,1.65,1.66,1.67,1.67,1.67,1.67,1.67,1.66,1.65,1.65,1.65,1.66,1.68,1.71,1.75,1.76,1.74,1.71,1.67,1.62,1.58,1.55],
    h:[-0.11,-0.12,-0.13,-0.14,-0.16,-0.17,-0.18,-0.18,-0.17,-0.16,-0.13,-0.1,-0.07,-0.03,0.01,0.04,0.07,0.1,0.12,0.13,0.14,0.14,0.15,0.15,0.15,0.15,0.15,0.14,0.13,0.12,0.11,0.09,0.07,0.05,0.04,0.02,0,-0.01,-0.02,-0.03,-0.04,-0.05,-0.05,-0.06,-0.07,-0.08,-0.09,-0.1],
    leaves:[{name:'S', from:-50, to:50, lean:[22, 0]}, {name:'A', from:50, to:210, lean:[40, -4]}, {name:'P', from:210, to:310, lean:[32, -4]}], meet:[0.3, -0.25], reach:0.88, touch:0.5, sink:0.6, dome:0.08, step:0.27,
    tips:[{p:[-0.73,-2.57,3.16], from:[0.9,-3.1,4.0], serve:'AP'}, {p:[-0.26,-2.14,3.1], from:[0.9,-3.1,4.0], serve:'AP'}, {p:[-1.2,-3.51,2.07], from:[0.1,-4.2,2.3], serve:'PS'}, {p:[-0.54,-3.42,1.34], from:[0.1,-4.2,2.3], serve:'PS'}, {p:[-0.71,-0.79,0.93], from:[0.2,0,1.4], serve:'SA', r:0.12}]}};

export function inflow(THREE, kind, opt = {}) {
  const V = RINGS[kind], N = V.r.length, rnd = dice(kind === 'mitral' ? 7 : 11), fish = opt.fish || 0, thick = (opt.thick || 1) * (1 + 1.3 * fish), dome = opt.dome || 0;      // fish: rheumatic, 0 to 1. The commissures have grown together, so the leaflets make a stiff funnel with a slit at its end
  const ring = (T, a) => { const x = ((a / (2 * Math.PI) * N) % N + N) % N, i = Math.floor(x), f = x - i, g = k => T[(k + N) % N]; return 0.5 * (2 * g(i) + f * (g(i + 1) - g(i - 1) + f * (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2) + f * (3 * (g(i) - g(i + 1)) + g(i + 2) - g(i - 1))))); };
  const loc = p => { const d = sub(p, V.c); return [dot(d, V.x), dot(d, V.y), dot(d, V.n)]; }, out = p => [0, 1, 2].map(k => V.c[k] + V.x[k] * p[0] + V.y[k] * p[1] + V.n[k] * p[2]);
  const dir = p => [0, 1, 2].map(k => V.x[k] * p[0] + V.y[k] * p[1] + V.n[k] * p[2]);
  const hinge = a => { const r = ring(V.r, a) + 0.07; return [Math.cos(a) * r, Math.sin(a) * r, ring(V.h, a)]; };
  const LV = V.leaves, com = LV.map(l => { const a = l.from * RAD, h = hinge(a); return [h[0] * V.reach, h[1] * V.reach]; });      // where two leaflets begin to touch
  // the line along which leaflet i meets the others, s = 0..1 from its first to its last commissure
  const seam = (i, s) => { const A = com[i], B = com[(i + 1) % LV.length], e = Math.abs(2 * s - 1), E = s < 0.5 ? A : B, M = V.meet;
    if (LV.length === 2) { const q = i ? 1 - s : s, t = 4 * q * (1 - q), P = i ? B : A, Q = i ? A : B; return [mix(P[0], Q[0], q) + (M[0] - (A[0] + B[0]) / 2) * t, mix(P[1], Q[1], q) + (M[1] - (A[1] + B[1]) / 2) * t]; }
    const k = Math.pow(e, 0.92), in_ = 0.06 * (1 - e) * (1 - e), m = [(A[0] + B[0]) / 2 - M[0], (A[1] + B[1]) / 2 - M[1]], l = Math.hypot(...m) || 1; return [mix(M[0], E[0], k) + m[0] / l * in_, mix(M[1], E[1], k) + m[1] / l * in_]; };
  const place = a => { const d = ((a / RAD) % 360 + 360) % 360; for (let i = 0; i < LV.length; i++) { const f = ((LV[i].from) % 360 + 360) % 360, w = LV[i].to - LV[i].from, q = ((d - f) % 360 + 360) % 360; if (q <= w) return [i, q / w]; } return [0, 0]; };
  // one point of a leaflet: a around the ring, v from the ring (0) to the free edge (1)
  const leaf = a => { const [i, s] = place(a), L = LV[i], e = Math.abs(2 * s - 1), H = hinge(a), K = seam(i, s), b = 1 - e * e;
    let hc = V.touch * (0.42 + 0.58 * Math.sqrt(b)); for (const [p, d] of L.cleft || []) hc *= 1 - d * Math.exp(-(((s - p) / 0.035) ** 2));
    hc *= 1 + 0.10 * wave(a * 3, i); const zk = mix(H[2], 0, 0.6) + V.sink * (0.45 + 0.55 * b), flat = Math.hypot(K[0] - H[0], K[1] - H[1], zk - H[2]) * 1.05, all = flat + hc, vc = flat / all, back = unit([H[0] - K[0], H[1] - K[1], 0]), up = V.dome * Math.min(1, flat) + dome * Math.min(1.2, flat);
    const w = unit([H[0], H[1], 0]), l0 = L.lean[0] * RAD * (0.35 + 0.65 * Math.sqrt(b)), l1 = L.lean[1] * RAD;
    const fun = (v, gap) => { const x = Math.pow(v, 1.7), y = Math.pow(v, 0.74), M = V.meet, E = [M[0] + (K[0] - M[0]) * 0.60 + back[0] * gap, M[1] + (K[1] - M[1]) * 0.60 + back[1] * gap, H[2] * 0.4 + 1.22 + 0.20 * b + 0.05 * wave(a * 3, i)]; return [mix(H[0], E[0], x), mix(H[1], E[1], x), mix(H[2], E[2], y)]; };
    const two = fish ? (f, gap) => v => lerp(f(v), fun(v, gap), Math.pow(fish, 0.7)) : f => f;
    return {i, s, all, vc, shut:two(v => { if (v < vc) { const m = v / vc, p = [mix(H[0], K[0], m), mix(H[1], K[1], m), mix(H[2], zk, Math.pow(m, 1.35)) - up * Math.sin(Math.PI * Math.pow(m, 0.8))]; return add(p, back, 0.045 * thick * m); }
        const q = (v - vc) / (1 - vc); return add([K[0], K[1], zk + hc * q], back, 0.045 * thick + 0.10 * q * q); }, 0.05),
      open:two(v => { let x = 0, z = 0; const n = 8; for (let k = 0; k < n; k++) { const t = v * (k + 0.5) / n, g = mix(l0, l1, sm(0, 0.8, t)) + 0.10 * wave(a * 4, i) * t; x += Math.sin(g) * all * v / n; z += Math.cos(g) * all * v / n; } return [H[0] - w[0] * x, H[1] - w[1] * x, H[2] + z]; }, 0.08 + 0.17 * b)}; };
  const pos = [], nor = [], dis = [], no2 = [], aw = [], idx = [];
  const put = (p, q, n, m, t, z, l, b) => { const P = out(p), Q = out(q); pos.push(...P); dis.push(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2], V.id); nor.push(...dir(n)); no2.push(...dir(m)); aw.push(t * 255, 0, z * 255, l * 255); bel.push(b); return pos.length / 3 - 1; }, bel = [];
  // ---- where cords will take hold: every 2 to 3 mm along the free edge. Between two of them the edge draws back in a pointed arch, so the leaflet runs out into each cord
  const hold = []; { let a = 0, l = 0, last = leaf(0).shut(1); while (a < 2 * Math.PI) { a += 0.01; const p = leaf(a).shut(1); l += len(sub(p, last)); last = p; if (l > V.step * (0.8 + 0.4 * rnd())) { hold.push(a); l = 0; } } }
  const tips = V.tips.map(t => ({p:loc(t.p), d:unit(sub(loc(t.p), loc(t.from))), r:t.r || 0.16, serve:t.serve})), used = tips.map(() => 0);
  const near = a => { const f = leaf(a), p = f.shut(1); let b = 0, bd = 1e9; tips.forEach((t, k) => { if (t.serve && !t.serve.includes(LV[f.i].name)) return; const d = len(sub(t.p, p)); if (d < bd) { bd = d; b = k; } }); return b; };
  const loose = a => { if (!opt.lost) return 0; let s = 0; for (let q = -4; q <= 4; q++) s += opt.lost.includes(near(a + q * 0.07)) ? 1 / 9 : 0; return s * s; };
  // ---- the leaflets
  const PER = opt.fine ? 6 : 4, NU = hold.length * PER, NV = opt.fine ? 20 : 14, F = [], A = []; const base = pos.length / 3;
  for (let u = 0; u < NU; u++) { const h = (u / PER) | 0, q = u % PER / PER, h0 = hold[h], h1 = h + 1 < hold.length ? hold[h + 1] : hold[0] + 2 * Math.PI, a = h0 + (h1 - h0) * q, f = leaf(a), cut = 1.015 - (0.10 + 0.06 * Math.abs(wave(h * 1.7, 5))) * (1 - 0.7 * fish) * Math.pow(Math.sin(Math.PI * q), 0.55), row = []; for (let j = 0; j <= NV; j++) { const v = Math.pow(j / NV, 0.92), vv = v * cut; row.push([f.shut(vv), f.open(vv), v, f]); } F.push(row); A.push(a); }
  const L_ = A.map(loose);
  const G = (u, j, k) => F[(u + NU) % NU][cl(j, 0, NV)][k], nrm = (u, j, k) => { const x = sub(G(u + 1, j, k), G(u - 1, j, k)), y = sub(G(u, j + 1, k), G(u, j - 1, k)); return unit(cross(x, y)); };
  for (let side = 0; side < 2; side++) for (let u = 0; u < NU; u++) for (let j = 0; j <= NV; j++) { const [p, q, v] = F[u][j], n = nrm(u, j, 0), m = nrm(u, j, 1), rough = sm(0.62, 0.8, v), a = A[u];
    let t = (0.026 + 0.03 * Math.pow(1 - v, 3) + rough * (0.014 + 0.016 * wave(a * 11 + v * 17, 3) * (1 - sm(0.94, 1, v)))) * thick; if (j === NV) { t *= 0.35; for (const [N, K] of [[n, 0], [m, 1]]) { const o = unit(sub(G(u, NV, K), G(u, NV - 1, K))), r = unit(add(o.map(x => x * 1.3), N, side ? -1 : 1)); for (let c = 0; c < 3; c++) N[c] = side ? -r[c] : r[c]; } } const k = side ? -t : t;      // side 0 looks into the atrium
    const n0 = j === NV ? nrm(u, NV, 0) : n, m0 = j === NV ? nrm(u, NV, 1) : m; put(add(p, n0, k), add(q, m0, k), side ? n.map(x => -x) : n, side ? m.map(x => -x) : m, v * 0.9, rough, 1, Math.max(Math.sin(Math.PI * cl(v / F[u][j][3].vc)) * (v < F[u][j][3].vc ? 1 : 0), L_[u] * v)); }
  const S1 = NV + 1, B = NU * S1;
  for (let u = 0; u < NU; u++) { const o = u * S1, w = ((u + 1) % NU) * S1; for (let j = 0; j < NV; j++) { const a = base + o + j, b = base + w + j; idx.push(a, b, b + 1, a, b + 1, a + 1, B + a, B + b + 1, B + b, B + a, B + a + 1, B + b + 1); }
    const a = base + o + NV, b = base + w + NV; idx.push(a, b, B + b, a, B + b, B + a); }
  // ---- cords: a stem from the tip, a place where it branches, branches to the edge. c, o: courses with the valve shut and open
  const tube = (c, o, r, sides, k0, k1, flat) => { const n = c.length; let e = null; const first = pos.length / 3;
    for (let i = 0; i < n; i++) { const t = unit(sub(c[Math.min(n - 1, i + 1)], c[Math.max(0, i - 1)])); if (!e) e = unit(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])); e = unit(add(e, t, -dot(e, t))); let f = cross(t, e), ee = e, wide = 1; if (flat && flat.w[i] > 0) { const g = unit(add(flat.d, t, -dot(flat.d, t))); ee = unit(lerp(e, g, flat.w[i])); f = cross(t, ee); wide = 1 + flat.k * flat.w[i]; }
      for (let j = 0; j < sides; j++) { const q = j / sides * 2 * Math.PI, d = add([ee[0] * Math.cos(q) * wide, ee[1] * Math.cos(q) * wide, ee[2] * Math.cos(q) * wide], f, Math.sin(q)), g = unit(add([ee[0] * Math.cos(q) / wide, ee[1] * Math.cos(q) / wide, ee[2] * Math.cos(q) / wide], f, Math.sin(q))); put(add(c[i], d, r[i]), add(o[i], d, r[i]), g, g, 1, mix(k0, k1, i / (n - 1)), 1, 0); }
      if (i) for (let j = 0; j < sides; j++) { const a = first + (i - 1) * sides + j, b = first + (i - 1) * sides + (j + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); } } };
  const cord = (p0, q0, p1, q1, bow, n) => { const c = [], o = [], L = len(sub(p1, p0)), M = len(sub(q1, q0)), slack = Math.min(0.24, 0.42 * Math.sqrt(Math.max(0, L * L - M * M))), wob = rnd() * 6; for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(Math.PI * t); c.push(add(lerp(p0, p1, t), bow, b * 0.03 * Math.sin(wob + t * 5))); o.push(add(lerp(q0, q1, t), bow, b * (slack + 0.03 * Math.sin(wob + t * 5)))); } return [c, o]; };
  const under = (a, v) => { const f = leaf(a), e = 0.04, n0 = unit(cross(sub(leaf(a + 0.03).shut(v), leaf(a - 0.03).shut(v)), sub(f.shut(v + e), f.shut(v - e)))), n1 = unit(cross(sub(leaf(a + 0.03).open(v), leaf(a - 0.03).open(v)), sub(f.open(v + e), f.open(v - e)))); return [add(f.shut(v), n0, -(v > 0.95 ? 0.02 : 0.012) * thick), add(f.open(v), n1, -(v > 0.95 ? 0.02 : 0.012) * thick), unit(sub(leaf(a + 0.04).shut(v), leaf(a - 0.04).shut(v))), f]; };
  const best = a => { const f = leaf(a), p = f.shut(1); let b = 0, bd = 1e9; tips.forEach((t, k) => { if (t.serve && !t.serve.includes(LV[f.i].name)) return; const d = len(sub(t.p, p)) + 0.05 * used[k]; if (d < bd) { bd = d; b = k; } }); return b; };
  const start = k => { const t = tips[k], q = used[k]++ * 2.4, r = t.r * Math.sqrt(cl(0.15 + (used[k] % 7) / 7)), e = unit(cross(t.d, [0.3, 0.8, 0.52])), f = cross(t.d, e); return [add(add(add(t.p, e, Math.cos(q) * r), f, Math.sin(q) * r), t.d, -0.10 - 0.25 * r), t]; };
  const lost = opt.lost || [];      // papillary heads that have torn off: their cords are gone, and the edge they held swings back into the atrium
  const torn = opt.torn;      // a stretch of the edge whose cords have snapped: [from, to] in degrees
  const run = (list, stem) => { const thickStem = Math.max(stem, Math.min(0.056, stem * (1 + 0.9 * fish))); const k = best(list[(list.length / 2) | 0].a); if (lost.includes(k)) return; const [p0, t] = start(k), ends = list.map(h => under(h.a, h.v)), mc = ends.reduce((s, e) => add(s, e[0], 1 / ends.length), [0, 0, 0]), mo = ends.reduce((s, e) => add(s, e[1], 1 / ends.length), [0, 0, 0]);
    const f = list.length > 1 ? 0.42 + 0.22 * rnd() : 1, nc = lerp(p0, mc, f), no = add(lerp(p0, mo, f), t.d, -0.02), bow = unit([rnd() - 0.5, rnd() - 0.5, 0.25]), R = thickStem;
    if (list.length > 1) { const [c, o] = cord(p0, p0, nc, no, bow, 6); tube(c, o, c.map((_, i) => R * (1 + 1.5 * Math.pow(1 - i / 6, 3) - 0.12 * i / 6)), opt.fine ? 7 : 5, 0.1, 0.6); }
    ends.forEach((e, q) => { const sunk = list[q].in ? 1 : 0, a0 = list.length > 1 ? nc : p0, b0 = list.length > 1 ? no : p0, n = 8, [c, o] = cord(a0, b0, e[0], e[1], unit([rnd() - 0.5, rnd() - 0.5, 0.25]), n), r1 = Math.min(0.05, (list[q].r || R * 0.62) * (1 + 0.9 * fish)), w = c.map((_, i) => sm(0.72, 1, i / n));
      tube(c, o, c.map((_, i) => r1 * (list.length > 1 && !i ? 1.25 : 1) * (1 - (0.25 + 0.45 * sunk) * w[i]) * (list.length > 1 ? 1 : 1 + 1.3 * Math.pow(1 - i / n, 3))), opt.fine ? 6 : 4, list.length > 1 ? 0.6 : 0.1, 1, {w, d:e[2], k:list[q].fan || 1.8}); }); };
  // the edge: neighbors that go to the same muscle share a stem
  let grp = []; const flush = () => { if (grp.length) run(grp, 0.030 + 0.012 * rnd()); grp = []; };
  const cut = a => { if (!torn) return false; const d = ((a / RAD) % 360 + 360) % 360; return d > torn[0] && d < torn[1]; };
  for (const a of hold) { if (cut(a)) { flush(); continue; } const k = best(a), i = place(a)[0], g = grp[0]; if (g && (g.k !== k || g.i !== i || grp.length >= g.n)) flush(); grp.push({a, v:0.985, k, i, n:2 + Math.floor(rnd() * 3), r:0.017 + 0.008 * rnd()}); if (rnd() < 0.45) grp.push({a:a + 0.05 * (rnd() - 0.5), v:0.76 + 0.08 * rnd(), k, i, n:4, r:0.016, fan:1.1, in:1}); } flush();
  // the two stout cords into the belly of the big leaflet
  for (const [d, v] of V.strut || []) run([{a:d * RAD, v, r:0.046, fan:1.5, in:1}], 0.05);
  const g = new THREE.BufferGeometry(), f32 = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)), n8 = a => { const o = new Int8Array(a.length / 3 * 4); for (let i = 0, j = 0; i < a.length; i += 3, j += 4) { const l = Math.hypot(a[i], a[i + 1], a[i + 2]) || 1; o[j] = a[i] / l * 127; o[j + 1] = a[i + 1] / l * 127; o[j + 2] = a[i + 2] / l * 127; o[j + 3] = bel[i / 3] * 127; } return o; };
  f32('position', pos, 3); f32('normal', nor, 3); f32('vD', dis, 4); g.setAttribute('vN', new THREE.BufferAttribute(n8(no2), 4, true)); g.setAttribute('aw', new THREE.BufferAttribute(new Uint8Array(aw), 4, true)); g.setIndex(pos.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 0.8; return g;
}

// The outflow valves: three half-moon pockets. Each hangs from a crown-shaped line on the wall of the root, lowest in the middle and highest where two cusps meet; its free edge has a small
// thickening in the middle. root: way from the axis to the wall every 15 degrees, by height (h0, dh). mid0: the direction the first cusp faces
export const ROOTS = {
  pulmonary:{id:2, c:[0.684, 2.718, 2.203], n:[0.3217, 0.9468, 0.0134], h0:-0.8, dh:0.2, lo:-0.46, hi:0.62, mid0:0, r:[
    [2.0,2.14,2.3,2.41,2.41,2.22,1.8,1.46,1.36,1.33,1.31,1.26,1.17,1.09,1.08,1.14,1.24,1.37,1.48,1.58,1.65,1.72,1.8,1.89],[1.72,1.84,2.02,2.16,2.22,2.09,1.76,1.49,1.44,1.46,1.49,1.48,1.37,1.24,1.2,1.26,1.39,1.51,1.6,1.63,1.62,1.6,1.61,1.65],
    [1.55,1.63,1.7,1.76,1.77,1.74,1.63,1.54,1.54,1.59,1.63,1.63,1.52,1.34,1.28,1.36,1.52,1.66,1.74,1.72,1.65,1.57,1.51,1.5],[1.48,1.54,1.57,1.61,1.68,1.69,1.62,1.58,1.61,1.67,1.71,1.71,1.61,1.43,1.35,1.44,1.61,1.76,1.82,1.79,1.7,1.6,1.51,1.46],
    [1.5,1.57,1.59,1.56,1.53,1.5,1.5,1.54,1.62,1.7,1.74,1.72,1.62,1.47,1.41,1.48,1.63,1.79,1.85,1.81,1.7,1.6,1.51,1.46],[1.5,1.59,1.6,1.55,1.49,1.44,1.43,1.47,1.57,1.68,1.72,1.69,1.58,1.46,1.44,1.5,1.64,1.81,1.86,1.78,1.66,1.56,1.47,1.43],
    [1.5,1.57,1.56,1.5,1.41,1.36,1.34,1.38,1.5,1.62,1.67,1.67,1.6,1.47,1.39,1.47,1.65,1.8,1.83,1.72,1.59,1.49,1.43,1.42],[1.47,1.52,1.5,1.42,1.32,1.26,1.24,1.29,1.4,1.51,1.58,1.62,1.62,1.57,1.5,1.5,1.61,1.75,1.76,1.64,1.51,1.42,1.37,1.4],
    [1.28,1.3,1.36,1.31,1.23,1.21,1.18,1.19,1.32,1.43,1.47,1.53,1.59,1.57,1.52,1.52,1.61,1.68,1.64,1.52,1.4,1.31,1.27,1.28]]}};
export function outflow(THREE, kind) {
  const V = ROOTS[kind], n = unit(V.n), u = unit(cross([1, 0, 0], n)), w = cross(n, u), {lo, hi} = V, N = 24, M = 12, W1 = N + 1, H1 = M + 1, B = W1 * H1;
  const wall = (a, h) => { const y = cl((h - V.h0) / V.dh, 0, V.r.length - 1.001), j = Math.floor(y), x = ((a / (2 * Math.PI) * 24) % 24 + 24) % 24, i = Math.floor(x), f = x - i, g = (q, k) => V.r[q][k % 24]; return mix(mix(g(j, i), g(j, i + 1), f), mix(g(j + 1, i), g(j + 1, i + 1), f), y - j); };
  const pos = [], nor = [], dis = [], no2 = [], aw = [], idx = [];
  for (let k = 0; k < 3; k++) { const a0 = V.mid0 - Math.PI / 3 + k * 2 * Math.PI / 3, base = pos.length / 3;
    const at = (i, j, open) => { i = cl(i, 0, N); j = cl(j, 0, M); const s = i / N, t = j / M, a = a0 + 2 * Math.PI / 3 * s, b = Math.sin(Math.PI * s), ha = hi - (hi - lo) * Math.pow(b, 0.75), rw = wall(a, ha) + 0.03; let x, y, h;
      if (open) { h = ha + (hi + 0.08 - ha) * t; const r = (rw + (wall(a, h) * 0.86 - rw) * Math.min(1, t * 2.2)) * (1 - 0.05 * Math.sin(Math.PI * 3 * s) * t); x = Math.cos(a) * r; y = Math.sin(a) * r; }
      else { const e = Math.abs(s - 0.5) * 2, af = s < 0.5 ? a0 : a0 + 2 * Math.PI / 3, rf = Math.max(0.03, wall(af, hi) * Math.pow(e, 0.9)), hf = hi - 0.24 * (1 - e * e) + 0.02, co = 0.72, m = Math.min(1, t / co), q = Math.pow(m, 1.15), rx = Math.cos(a) * rw, ry = Math.sin(a) * rw;
        x = mix(rx, Math.cos(af) * rf + Math.cos(a) * 0.035, q); y = mix(ry, Math.sin(af) * rf + Math.sin(a) * 0.035, q); const hb = hf - 0.26 * b; h = ha + (hb - ha) * m - Math.sin(Math.PI * m) * 0.3 * b + (hf - hb) * (t > co ? (t - co) / (1 - co) : 0); }
      return [0, 1, 2].map(c => V.c[c] + u[c] * x + w[c] * y + n[c] * h); };
    const turn = (i, j, o) => unit(cross(sub(at(i + 1, j, o), at(i - 1, j, o)), sub(at(i, j + 1, o), at(i, j - 1, o))));
    for (let f = 0; f < 2; f++) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const s = i / N, t = j / M, th = 0.020 + 0.016 * (1 - t) * (1 - t) + (t > 0.93 ? 0.010 : 0) + 0.040 * Math.exp(-(((s - 0.5) / 0.045) ** 2) - ((t - 0.93) / 0.07) ** 2), g = f ? -1 : 1; let a = turn(i, j, false), b = turn(i, j, true); const p = add(at(i, j, false), a, g * th), q = add(at(i, j, true), b, g * th);
      a = a.map(x => x * g); b = b.map(x => x * g); if (j === M) { a = unit(add(a, unit(sub(at(i, M, false), at(i, M - 1, false))), 1.3)); b = unit(add(b, unit(sub(at(i, M, true), at(i, M - 1, true))), 1.3)); }
      pos.push(...p); dis.push(q[0] - p[0], q[1] - p[1], q[2] - p[2], V.id); nor.push(...a); no2.push(...b); aw.push(t * 0.9 * 255, 0, 255 * sm(0.62, 0.85, t), 235); }
    const quad = (a, b, c, d) => idx.push(base + a, base + b, base + d, base + b, base + c, base + d);
    for (let i = 0; i < N; i++) { for (let j = 0; j < M; j++) { const a = i * H1 + j, b = a + H1; quad(a, b, b + 1, a + 1); quad(B + a, B + a + 1, B + b + 1, B + b); } const a = i * H1 + M, b = a + H1; quad(a, b, B + b, B + a); } }
  const g = new THREE.BufferGeometry(), f32 = (k, a, q) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), q)), o8 = new Int8Array(no2.length / 3 * 4); for (let i = 0; i < no2.length / 3; i++) for (let c = 0; c < 3; c++) o8[4 * i + c] = no2[3 * i + c] * 127;
  f32('position', pos, 3); f32('normal', nor, 3); f32('vD', dis, 4); g.setAttribute('vN', new THREE.BufferAttribute(o8, 4, true)); g.setAttribute('aw', new THREE.BufferAttribute(new Uint8Array(aw), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 0.5; return g;
}
