// Where a nerve ends in a muscle or under the skin it splits up like the crown of a small tree. The crown is worked out here from
// d.f = [normal of the sheet it spreads in (two numbers), direction it bends to (degrees / 2, -1 none), size in 0.05 cm];
// tools/inside/twigs.py has tried out with this same file how large it may be without leaving the muscle or the skin.
const rnd = k => { let h = 2166136261; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909); h = (h + 0x6d2b79f5) | 0; return ((h ^ h >>> 16) >>> 0) / 4294967296; }; };
export function unpackN(a, b) { const x = a / 50, y = b / 50, z = 1 - Math.abs(x) - Math.abs(y), f = Math.max(-z, 0), X = x + (x >= 0 ? -f : f), Y = y + (y >= 0 ? -f : f), l = Math.hypot(X, Y, z) || 1; return [X / l, Y / l, z / l]; }
// p: end of the nerve, t: its direction there, r: its radius. Returns branches [{x:[x,y,z,...], r:[...]}], the main ones first
export function crown(key, p, t, r, f) {
  const R = rnd(key), n = unpackN(f[0], f[1]), L = f[3] * 0.05, k = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]; let u = [t[0] - k * n[0], t[1] - k * n[1], t[2] - k * n[2]], l = Math.hypot(...u);
  if (l < 0.15) { u = Math.abs(n[1]) < 0.9 ? [n[1] * n[0], n[1] * n[1] - 1, n[1] * n[2]] : [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]]; l = Math.hypot(...u); } u = u.map(v => v / l);
  const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], out = [], ax = f[2] < 0 ? null : f[2] * Math.PI / 90;
  const run = (at, from, ang, len, r0, turn, steps) => {   // one branch: starts in the direction of its parent, bends away, wavers a little
    const x = [...at], rr = [r0]; let q = [...at], a = from; const v = (R() - 0.5) * 0.5, ph = R() * 6.3;
    for (let i = 1; i <= steps; i++) { const s = i / steps; let g = from + (ang - from) * Math.min(1, s * 1.7) + turn * s + v * Math.sin(ph + s * 5);
      if (ax !== null) { let d = ax - g; d = Math.atan2(Math.sin(2 * d), Math.cos(2 * d)) / 2; g += d * 0.75 * s; }      // along the muscle fibers, whichever way is nearer
      a = g; const c = Math.cos(a) * len / steps, e = Math.sin(a) * len / steps; q = [q[0] + u[0] * c + w[0] * e, q[1] + u[1] * c + w[1] * e, q[2] + u[2] * c + w[2] * e]; x.push(...q); rr.push(r0 * (1 - 0.62 * s)); }
    return {x, r:rr, a};
  };
  const m = L > 0.75 ? 3 : 2, o = R() < 0.5 ? 1 : -1;
  for (let i = 0; i < m; i++) { const c = m === 3 ? [0.08, 0.62, -0.68][i] * o : [0.5, -0.42][i] * o, b = run(p, 0, c + (R() - 0.5) * 0.24, L * [1, 0.8, 0.68][i] * (0.9 + R() * 0.2), r * [0.62, 0.52, 0.46][i], c * 0.35, 5); out.push(b); }
  for (let i = 0; i < m; i++) { const b = out[i]; for (let j = 0; j < (L > 0.5 ? 2 : 1); j++) { const h = 2 + j, at = b.x.slice(h * 3, h * 3 + 3), d = [0, 1, 2].map(z => b.x[h * 3 + 3 + z] - b.x[h * 3 - 3 + z]), g = Math.atan2(d[0] * w[0] + d[1] * w[1] + d[2] * w[2], d[0] * u[0] + d[1] * u[1] + d[2] * u[2]), sd = (j ? -1 : 1) * o * (i % 2 ? -1 : 1);
    out.push(run(at, g, g + sd * (0.55 + R() * 0.3), L * (j ? 0.34 : 0.45) * (0.8 + R() * 0.4), b.r[h] * 0.72, sd * 0.2, 3)); } }
  return out;
}
