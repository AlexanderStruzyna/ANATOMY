// The original skin of BodyParts3D, for the tools that make shapes from it (tools/fine/build.mjs, tools/skin/bones.mjs).
import fs from 'fs'; import path from 'path'; import url from 'url'; import vm from 'vm';
vm.runInThisContext(fs.readFileSync(path.join(path.dirname(url.fileURLToPath(import.meta.url)), 'worker-src.js'), 'utf8')); export const {normals, near} = globalThis.FineShapes;
export const soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function readSTL(file) {                                   // the original, with its corners joined, in the simulators' space
  const b = fs.readFileSync(file), n = b.readUInt32LE(80), dv = new DataView(b.buffer, b.byteOffset), M = new Map(), P = [], I = new Uint32Array(n * 3), T = new Uint32Array(n); let w = 0;
  for (let t = 0; t < n; t++) {
    const q = []; for (let k = 0; k < 3; k++) { const o = 96 + t * 50 + k * 12, x = dv.getFloat32(o, true), y = dv.getFloat32(o + 4, true), z = dv.getFloat32(o + 8, true), s = x + ',' + y + ',' + z; let i = M.get(s); if (i === undefined) { i = P.length / 3; M.set(s, i); P.push(x * 0.1, z * 0.1, -y * 0.1); } q.push(i); }
    if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) { I.set(q, w * 3); T[w++] = t; }
  }
  return {p: new Float32Array(P), i: I.slice(0, w * 3), t: T.slice(0, w)};
}
// Small faults of the scanned skin where skin is smooth: two dents on the forehead, pits beside the nose, at the brows, under the jaw
// and on the neck, a small fold on the thumb. [x, y, z, radius in cm]. What lies there is laid onto the curved surface that its
// surroundings make (a cubic through the ring around it).
const HEAL = [[2.6, 159.45, 17.5, 0.85], [-3.28, 158.96, 17.54, 0.8], [1.71, 163.75, 11.08, 0.7], [2.39, 155.27, 18.82, 0.7], [-2.21, 155.34, 18.88, 0.7], [1.5, 151.16, 18.02, 0.55], [-1.54, 151.27, 18.03, 0.55], [0.42, 153.56, 18.31, 0.4],
  [4.65, 145.22, 11.23, 0.6], [-4.75, 145.08, 11.23, 0.6], [-2.87, 143.32, 13.07, 0.6], [3.32, 143.74, 12.7, 0.6], [0.35, 142.33, 14.74, 0.7], [-1.81, 142.65, 14.24, 0.7], [-3.25, 139.84, 13.31, 0.6], [-0.2, 136.72, 13.96, 0.7], [6.76, 136.87, 13.02, 0.7], [-7.94, 138.01, 9.67, 0.6],
  [0.13, 129.87, -1.32, 0.6], [-0.2, 139.21, 0.83, 0.5], [-7.04, 134.87, -1.89, 0.6], [6.69, 130.56, -3.11, 0.6], [8.15, 134.95, -1.71, 0.6], [7.03, 134.97, -1.85, 0.6], [2.02, 46.22, 5.42, 0.5], [-32.5, 74.65, 15.12, 0.45]];
export function heal(m, seen) {
  const N = normals(m.p, m.i), on = new Uint8Array(m.p.length / 3); for (let t = 0; t < m.t.length; t++) if (seen[m.t[t]]) for (let j = 0; j < 3; j++) on[m.i[t * 3 + j]] = 1;
  for (const [x, y, z, r] of HEAL) {
    const L = [], a = [0, 0, 0]; for (let i = 0; i < on.length; i++) if (on[i]) { const d = Math.hypot(m.p[i * 3] - x, m.p[i * 3 + 1] - y, m.p[i * 3 + 2] - z); if (d < r * 2.4) { L.push([i, d]); if (d > r) for (let j = 0; j < 3; j++) a[j] += N[i * 3 + j]; } }
    const l = Math.hypot(...a), n = a.map(q => q / l), s = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let u = cr(s, n); const ul = Math.hypot(...u); u = u.map(q => q / ul); const v = cr(n, u);
    const at = i => { const d = [m.p[i * 3] - x, m.p[i * 3 + 1] - y, m.p[i * 3 + 2] - z], dot = q => (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / r; return [dot(u), dot(v), dot(n)]; }, row = (p, q) => [1, p, q, p * p, p * q, q * q, p * p * p, p * p * q, p * q * q, q * q * q];
    const M = Array.from({length: 10}, () => new Float64Array(11)); let rms = 0, k = 0, most = 0, moved = 0;
    for (const [i, d] of L) { if (N[i * 3] * n[0] + N[i * 3 + 1] * n[1] + N[i * 3 + 2] * n[2] < 0.5) continue; const [p, q, h] = at(i), R = row(p, q), w = d < r ? 0.01 : 1; for (let g = 0; g < 10; g++) { for (let c = 0; c < 10; c++) M[g][c] += w * R[g] * R[c]; M[g][10] += w * R[g] * h; } }
    for (let g = 0; g < 10; g++) M[g][g] += 1e-6;
    for (let g = 0; g < 10; g++) { let b = g; for (let c = g + 1; c < 10; c++) if (Math.abs(M[c][g]) > Math.abs(M[b][g])) b = c; [M[g], M[b]] = [M[b], M[g]]; for (let c = 0; c < 10; c++) if (c !== g) { const f = M[c][g] / M[g][g]; for (let e = g; e < 11; e++) M[c][e] -= f * M[g][e]; } }
    const fit = M.map((R, g) => R[10] / R[g]);
    for (const [i, d] of L) { const [p, q, h] = at(i), e = row(p, q).reduce((b, c, g) => b + c * fit[g], 0) - h; if (d > r) { rms += e * e; k++; continue; } const w = 1 - soft(0.55, 1, d / r); most = Math.max(most, Math.abs(e) * w * r); moved++; for (let j = 0; j < 3; j++) m.p[i * 3 + j] += n[j] * e * r * w; }
    console.log('healed at', x, y, z, ':', moved, 'points by up to', most.toFixed(3), 'cm; the ring lies on the curve within', (Math.sqrt(rms / k) * r).toFixed(3));
  }
}
