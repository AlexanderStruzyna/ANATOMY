// Writes heart/ekgmap.bin: the heart muscle of the model as a grid of 64 x 64 x 64 small cubes (2 mm), for the electrical map of the
// EKG section (heart/ekgmap.js works out from it when the wave reaches each cube). Run again when heart/heart.bin or
// heart/flow/outer.bin changes:   node tools/ekgmap/make.mjs
// One byte for each cube: 0 = no muscle; otherwise bit 7 set, bits 5 and 6 = chamber (0 right atrium, 1 right ventricle, 2 left
// atrium, 3 left ventricle), bit 4 = the lining that touches the blood (the inner 2 mm, where the fast fibers of the ventricles run),
// bits 0 to 3 = depth in the wall (0 = inside, 15 = the outside of the heart).
// The file is run-length packed: pairs (length of the empty run, length of the muscle run) as 16-bit numbers, then the muscle bytes.
import fs from 'fs';
import {N, N2, N3, LO, VS, spread, voxOf} from '../../heart/ekgwave.js';
import {H, parts, isOuter} from './model.mjs';
const wall = parts.find(p => p.cat === 'wall'), pap = parts.filter(p => p.cat === 'pap').map(p => ({pos:p.pos, n:p.n, ch:/RV/.test(p.name) ? 1 : 3}));
const {pos, ix, a, n} = wall, at = (x, y, z) => (z * N + y) * N + x;
// 1. which cubes lie inside the wall: count the surfaces crossed on the way through each column of cubes
const wind = new Int16Array(N3), e = 1.234e-4, mus = new Uint8Array(N3);
for (let t = 0; t < ix.length; t += 3) {
  const A = 3 * ix[t], B = 3 * ix[t + 1], C = 3 * ix[t + 2], ax = pos[A], ay = pos[A + 1], bx = pos[B], by = pos[B + 1], cx = pos[C], cy = pos[C + 1], ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (!ar) continue;
  const r = (f, ...v) => (f(...v) - LO) / VS - 0.5 - e, x0 = Math.ceil(r(Math.min, ax, bx, cx)), x1 = Math.floor(r(Math.max, ax, bx, cx)), y0 = Math.ceil(r(Math.min, ay, by, cy)), y1 = Math.floor(r(Math.max, ay, by, cy));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = LO + (x + 0.5 + e) * VS, py = LO + (y + 0.5 + e) * VS, u = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / ar, v = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / ar, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue;
    const k = Math.max(0, Math.ceil((u * pos[A + 2] + v * pos[B + 2] + w * pos[C + 2] - LO) / VS - 0.5)); if (k < N) wind[at(x, y, k)] += ar > 0 ? 1 : -1; }
}
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let z = 0; z < N; z++) { s += wind[at(x, y, z)]; if (s) mus[at(x, y, z)] = 1; } }
// 2. the cubes that hold a point of the surface belong to the wall too (thin walls), and give the chamber
const ch = new Int8Array(N3).fill(-1), votes = new Uint16Array(N3 * 4), endo = [], epi = [];
for (let i = 0; i < n; i++) { const v = voxOf([pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]); mus[v] = 1; votes[4 * v + Math.min(3, a[4 * i])]++; (isOuter(i) ? epi : endo).push([v, 0]); }
for (let v = 0; v < N3; v++) { let b = 0; for (let k = 0; k < 4; k++) if (votes[4 * v + k] > b) { b = votes[4 * v + k]; ch[v] = k; } }
for (const p of pap) for (let i = 0; i < p.n; i++) { const v = voxOf([p.pos[3 * i], p.pos[3 * i + 1], p.pos[3 * i + 2]]); if (!mus[v]) { mus[v] = 1; ch[v] = p.ch; endo.push([v, 0]); } }   // the papillary muscles grow out of the lining
let front = []; for (let v = 0; v < N3; v++) if (ch[v] >= 0) front.push(v);
while (front.length) { const nx = []; for (const v of front) for (const d of [1, -1, N, -N, N2, -N2]) { const u = v + d; if (u >= 0 && u < N3 && ch[u] < 0) { ch[u] = ch[v]; nx.push(u); } } front = nx; }
const inside = v => mus[v] > 0, dEn = spread(endo, () => 1, inside), dEp = spread(epi, () => 1, inside);
// 3. pack
const runs = [], bytes = []; let m = 0, len = 0;
for (let v = 0; v < N3; v++) { if (mus[v] !== m) { runs.push(len); len = 0; m = mus[v]; } len++; if (mus[v]) bytes.push(128 | ch[v] << 5 | (dEn[v] < 0.21 ? 16 : 0) | Math.round(15 * dEn[v] / (dEn[v] + dEp[v] + 1e-6))); }
runs.push(len); if (runs.length & 1) runs.push(0); for (const r of runs) if (r > 65535) throw Error('run too long');
const out = Buffer.concat([Buffer.from(new Uint32Array([runs.length]).buffer), Buffer.from(new Uint16Array(runs).buffer), Buffer.from(bytes)]); fs.writeFileSync(new URL('ekgmap.bin', H), out);
const c = [0, 0, 0, 0]; for (const b of bytes) c[b >> 5 & 3]++; console.log(`heart/ekgmap.bin: ${out.length} bytes, ${bytes.length} cubes of muscle (right atrium ${c[0]}, right ventricle ${c[1]}, left atrium ${c[2]}, left ventricle ${c[3]})`);
