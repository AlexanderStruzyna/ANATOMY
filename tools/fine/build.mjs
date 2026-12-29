// Builds /fine: detailed body shapes for all simulators (read by fine3d.js), from the original BodyParts3D meshes.
//   git clone --depth 1 https://github.com/Kevin-Mattheus-Moerman/BodyParts3D <folder>      (1.8 GB, CC BY-SA 2.1 JP)
//   python3 tools/fine/outer.py <folder>                    which triangles of the skin can be seen (the rest is its inner wall)
//   cd tools && npm i meshoptimizer@1.3.0 && node fine/build.mjs <folder>                   (about seven minutes; also needs numpy and scipy)
// The simulators' own shapes (heart.bin, renal.bin ...) were cut down hard to load fast: muscles keep 1 in 48 of the original
// triangles, and with them went the muscle bundles, the face and the fine marks on bones. Here every original is reduced only as
// far as ERR allows (cm between the reduced and the original surface), and once more, MID times as far, for the view from a little
// farther away: a second list of triangles over the same points. Nothing in the simulators has to change: fine/<sim>.json
// tells which detailed shape belongs to which of the simulator's shapes (number of points and triangles, and where it lies).
import {MeshoptSimplifier as S, MeshoptEncoder as E} from 'meshoptimizer';
import fs from 'fs'; import os from 'os'; import path from 'path'; import url from 'url'; import vm from 'vm'; import zlib from 'zlib'; import {spawn} from 'child_process';
const here = path.dirname(url.fileURLToPath(import.meta.url)), root = path.join(here, '..', '..'), out = path.join(root, 'fine');
const [src, job] = process.argv.slice(2), STL = path.join(src || '', 'assets/BodyParts3D_data/stl/'), TMP = path.join(os.tmpdir(), 'anatomy-fine'), JOBS = 4;
if (!src || !fs.existsSync(STL)) { console.log('usage: node fine/build.mjs <BodyParts3D folder>'); process.exit(1); }
fs.mkdirSync(TMP, {recursive: true}); await S.ready; await E.ready;
vm.runInThisContext(fs.readFileSync(path.join(here, 'worker-src.js'), 'utf8')); const {normals, near} = globalThis.FineShapes;

// the simulators, their shape file, and where their body stands (cm) against the original: x = X / 10, y = Z / 10, z = -Y / 10
const SIMS = {digestive: ['gi.bin'], renal: ['renal.bin'], vascular: ['vasc.bin'], endocrine: ['endo.bin'], musculoskeletal: ['body.bin'], 'nervous-system': ['ns.bin'], reproductive: ['repro.bin'], lungs: ['lungs.bin', [0, -124, -10.6]], heart: ['heart.bin', [-2, -123.7, -12.2]]};
const ERR = {skin: 0.008, muscle: 0.012, bone: 0.008, brain: 0.01, gut: 0.01, other: 0.008}, MID = 2.5, INNER = 0.25, NORMAL = 0.02;     // NORMAL: cm that a normal turned by 1 counts
const FAMILY = {wall: 'muscle', mouthm: 'muscle', muscle: 'muscle', floor: 'muscle', abd: 'muscle', acc: 'muscle', icm: 'muscle', diaph: 'muscle', connective: 'muscle', lig: 'muscle', skin: 'skin', bone: 'bone', cartilage: 'bone', cart: 'bone', cart2: 'bone', rib: 'bone', vert: 'bone', tooth: 'bone',
  gyr: 'brain', wm: 'brain', bs: 'brain', cbl: 'brain', brain: 'brain', deep: 'brain', vent: 'brain', csf: 'brain', cn2: 'brain', gut: 'gut', bowel: 'gut'};
const MIN_GAIN = 0.012, SIZE = 190e3;                     // a light shape that is this close to the original (cm) stays; bytes in a file

// the fiber course that real3d.js knows for a muscle (its section 5), as the starting point for fibers.py
const COURSE = (() => {
  const t = fs.readFileSync(path.join(root, 'real3d.js'), 'utf8'), cut = t.slice(t.indexOf('  var FIBERS = ['), t.indexOf('// ---------------------------------------------------------------- 6.')), clean = t.match(/function clean\(nm\) \{.*\}/)[0];
  return vm.runInThisContext('(function () { var SIM = "", W = {}, T = null; function poke() {} ' + clean + cut + '\nreturn function (name, p, i) { return fiberData(p, p.length / 3, i, hint(name)); }; })()');
})();
function readSim(sim) {                                  // the light shapes of a simulator, in its own space
  let meta = JSON.parse(fs.readFileSync(path.join(root, sim, 'meta.json'))), layout = 0; const msk = sim === 'musculoskeletal';
  if (!Array.isArray(meta)) { meta = meta.parts; layout = 1; } else if ('w' in meta[0]) layout = 2;
  const buf = fs.readFileSync(path.join(root, sim, SIMS[sim][0])), ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), al = x => (x + 3) & ~3; let off = 0;
  return meta.map(m => {
    const q = new Uint16Array(ab.slice(off, off + m.v * 6)); off += m.v * 6; if (layout === 2) off = al(off);
    const w = m.w ? 4 : 2, i = Uint32Array.from(w === 4 ? new Uint32Array(ab.slice(off, off + m.t * 12)) : new Uint16Array(ab.slice(off, off + m.t * 6))); off += m.t * 3 * w; if (layout === 2) off = al(off);
    if (m.a) { off += m.v * m.a; if (layout === 1 && off % 2) off++; if (layout === 2) off = al(off); }
    const p = new Float32Array(m.v * 3); for (let k = 0; k < m.v; k++) { const c = [0, 1, 2].map(j => m.lo[j] + q[k * 3 + j] * (m.hi[j] - m.lo[j]) / 65535); if (msk) { p[k * 3] = c[0] * 0.1; p[k * 3 + 1] = c[2] * 0.1; p[k * 3 + 2] = -c[1] * 0.1; } else p.set(c, k * 3); }
    return {id: m.id === 'skin' ? 'FMA7163' : m.id, n: m.n, c: m.c, v: m.v, t: m.t, p, i};
  });
}
function box(p) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < p.length; k += 3) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[k + j]); hi[j] = Math.max(hi[j], p[k + j]); } return [lo, hi]; }
function readSTL(id) {                                   // the original, with its corners joined, in the simulators' space
  const b = fs.readFileSync(STL + id + '.stl'), n = b.readUInt32LE(80), dv = new DataView(b.buffer, b.byteOffset), M = new Map(), P = [], I = new Uint32Array(n * 3), T = new Uint32Array(n); let w = 0;
  for (let t = 0; t < n; t++) {
    const q = []; for (let k = 0; k < 3; k++) { const o = 96 + t * 50 + k * 12, x = dv.getFloat32(o, true), y = dv.getFloat32(o + 4, true), z = dv.getFloat32(o + 8, true), s = x + ',' + y + ',' + z; let i = M.get(s); if (i === undefined) { i = P.length / 3; M.set(s, i); P.push(x * 0.1, z * 0.1, -y * 0.1); } q.push(i); }
    if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) { I.set(q, w * 3); T[w++] = t; }
  }
  return {p: new Float32Array(P), i: I.slice(0, w * 3), t: T.slice(0, w)};
}
// The linea alba of the scans lies in a trench, and the cut edges of the two belly sheaths stand up on both sides of it. In a body
// the sheaths are woven into it without a step: its front is brought forward to them (seen from the front that closes a ragged gap).
function flush(m) {
  const rim = {}, own = {}, add = (T, y, v) => { (T[Math.round(y)] ||= []).push(v); };
  for (const [id, side] of [['FMA13336', 1], ['FMA13337', -1]]) { const e = {}, q = readSTL(id).p; for (let k = 0; k < q.length; k += 3) if (q[k + 2] > 12) add(e, q[k + 1], [q[k] * side, q[k + 2]]); for (const y in e) { const x = Math.max(...e[y].map(v => v[0])); if (x > -2) add(rim, +y, Math.max(...e[y].filter(v => v[0] > x - 0.25).map(v => v[1]))); } }
  for (let k = 0; k < m.p.length; k += 3) add(own, m.p[k + 1], m.p[k + 2]);
  const Y = Object.keys(own).map(Number).sort((a, b) => a - b), F = Y.map(y => Math.max(...own[y])); let D = Y.map((y, i) => rim[y] && rim[y].length > 1 ? Math.min(0.7, Math.max(0, Math.min(...rim[y]) - 0.05 - F[i])) : NaN);
  D = D.map((d, i) => { for (let n = 0; isNaN(d) && n < Y.length; n++) d = D[i + n] >= 0 ? D[i + n] : D[i - n]; return d; }); D = D.map((d, i) => (D[Math.max(0, i - 1)] + 2 * d + D[Math.min(D.length - 1, i + 1)]) / 4); console.log('linea alba brought forward by', D.map(d => d.toFixed(2)).join(' '));
  for (let k = 0; k < m.p.length; k += 3) { const y = m.p[k + 1] - Y[0], i = Math.max(0, Math.min(Y.length - 2, Math.floor(y))), t = Math.max(0, Math.min(1, y - i)), mix = T => T[i] * (1 - t) + T[i + 1] * t; m.p[k + 2] += mix(D) * Math.max(0, Math.min(1, 1 - (mix(F) - m.p[k + 2] - 0.35) / 0.4)); }
}
// Small faults of the scanned skin where skin is smooth: two dents on the forehead, pits beside the nose, at the brows, under the jaw
// and on the neck, a small fold on the thumb. [x, y, z, radius in cm]. What lies there is laid onto the curved surface that its
// surroundings make (a cubic through the ring around it).
const HEAL = [[2.6, 159.45, 17.5, 0.85], [-3.28, 158.96, 17.54, 0.8], [1.71, 163.75, 11.08, 0.7], [2.39, 155.27, 18.82, 0.7], [-2.21, 155.34, 18.88, 0.7], [1.5, 151.16, 18.02, 0.55], [-1.54, 151.27, 18.03, 0.55], [0.42, 153.56, 18.31, 0.4],
  [4.65, 145.22, 11.23, 0.6], [-4.75, 145.08, 11.23, 0.6], [-2.87, 143.32, 13.07, 0.6], [3.32, 143.74, 12.7, 0.6], [0.35, 142.33, 14.74, 0.7], [-1.81, 142.65, 14.24, 0.7], [-3.25, 139.84, 13.31, 0.6], [-0.2, 136.72, 13.96, 0.7], [6.76, 136.87, 13.02, 0.7], [-7.94, 138.01, 9.67, 0.6],
  [0.13, 129.87, -1.32, 0.6], [-0.2, 139.21, 0.83, 0.5], [-7.04, 134.87, -1.89, 0.6], [6.69, 130.56, -3.11, 0.6], [8.15, 134.95, -1.71, 0.6], [7.03, 134.97, -1.85, 0.6], [2.02, 46.22, 5.42, 0.5], [-32.5, 74.65, 15.12, 0.45]];
function heal(m, seen) {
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
// the share of tendon of every point of the muscles in the bones simulator (musculoskeletal/tendon.js), for those that have any
const HAS = (() => {
  const T = zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(root, 'musculoskeletal/tendon.js'), 'utf8').match(/export default "([^"]+)"/)[1], 'base64')), R = {}; let at = 0;
  for (const m of readSim('musculoskeletal')) if (m.c === 'muscle') { const w = T.subarray(at, at += m.v); if (w.some(x => x > 70)) R[m.id] = Object.assign(m, {w}); } return R;
})();
// A white tendon sheet is smooth and shiny. The originals carry the relief of the muscle bundles on into it, which looks like fur in
// white. There the relief is taken off: what is finer than CALM (cm), pits and tiny tunnels with it. Only on sheets: where ironing the
// ironed surface once more would still move it (by more than FLAT cm), it is a round tendon or an edge, and that keeps its shape.
const CALM = 0.3, FLAT = 0.012, soft = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function calm(m, b) {
  const n = m.p.length / 3, q = near(b.p, b.i), I = m.i, c = new Uint32Array(n + 1), J = new Uint32Array(I.length * 2); let e = 0, k;
  for (k = 0; k < I.length; k++) c[I[k] + 1] += 2; for (let i = 0; i < n; i++) c[i + 1] += c[i]; const at = c.slice();
  for (k = 0; k < I.length; k += 3) for (let j = 0; j < 3; j++) { const a = I[k + j]; J[at[a]++] = I[k + (j + 1) % 3]; J[at[a]++] = I[k + (j + 2) % 3]; }
  for (k = 0; k < I.length; k += 3) e += Math.hypot(m.p[I[k] * 3] - m.p[I[k + 1] * 3], m.p[I[k] * 3 + 1] - m.p[I[k + 1] * 3 + 1], m.p[I[k] * 3 + 2] - m.p[I[k + 1] * 3 + 2]); e /= I.length / 3;
  const steps = Math.max(6, Math.min(150, Math.round(4 * CALM * CALM / (e * e)))), iron = P => {
    let A = Float32Array.from(P), B = new Float32Array(A.length); for (let t = 0; t < steps; t++) { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { let v = 0; for (k = c[i]; k < c[i + 1]; k++) v += A[J[k] * 3 + j]; B[i * 3 + j] = c[i + 1] > c[i] ? 0.5 * A[i * 3 + j] + 0.5 * v / (c[i + 1] - c[i]) : A[i * 3 + j]; } [A, B] = [B, A]; } return A; };
  const A = iron(m.p), B = iron(A), N = normals(A, I);
  for (let i = 0; i < n; i++) {
    const x = i * 3, bend = (B[x] - A[x]) * N[x] + (B[x + 1] - A[x + 1]) * N[x + 1] + (B[x + 2] - A[x + 2]) * N[x + 2]; let f = 1 - soft(FLAT, FLAT * 3, Math.abs(bend)); if (!f) continue;
    const r = q(A[x], A[x + 1], A[x + 2], N[x], N[x + 1], N[x + 2]); k = r.t * 3; f *= soft(0.4, 0.8, (b.w[b.i[k]] * r.u + b.w[b.i[k + 1]] * r.v + b.w[b.i[k + 2]] * r.w) / 255); if (f > 0) for (let j = 0; j < 3; j++) m.p[x + j] += (2 * A[x + j] - B[x + j] - m.p[x + j]) * f;
  }
}
function pieces(I, nv, least) {                          // without loose crumbs of fewer than `least` triangles
  const up = Int32Array.from({length: nv}, (_, i) => i), find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, n = new Map();
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); up[find(I[t + 1])] = a; up[find(I[t + 2])] = a; }
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); n.set(a, (n.get(a) || 0) + 1); }
  return I.filter((_, k) => n.get(find(I[k - k % 3])) >= least);
}
function order(I) {                                      // triangles of the lighter list, in the order of their points
  const T = Array.from({length: I.length / 3}, (_, t) => t), k = t => Math.min(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); T.sort((a, b) => k(a) - k(b)); const O = new Uint32Array(I.length); T.forEach((t, i) => O.set(I.subarray(t * 3, t * 3 + 3), i * 3)); return O;
}
const pad = b => [Buffer.from(b), Buffer.alloc(((b.length + 3) & ~3) - b.length)];             // files count in steps of four bytes
// The inner wall of the skin is reduced harder than the outer one, so where the body is hollow (nape, neck) it would cut through it:
// it is laid deeper where the skin is thin.
function deeper(m, O, b) {
  const own = new Uint8Array(m.p.length / 3), at = near(m.p, new Uint32Array(O)); for (const i of O) own[i] = 1; let n = 0;
  for (const i of new Set(b)) { if (own[i]) continue; const x = i * 3, d = Math.sqrt(at(m.p[x], m.p[x + 1], m.p[x + 2]).d), push = 0.28 * (1 - soft(0.35, 0.8, d)); if (push > 0) n++; for (let j = 0; j < 3; j++) m.p[x + j] += m.n[x + j] * push; } console.log('inner wall: points laid deeper', n);
}
function reduce(m, I, err, border) { return S.simplifyWithAttributes(I.slice(), m.p, 3, m.n, 3, [NORMAL, NORMAL, NORMAL], null, 0, err, border ? ['ErrorAbsolute', 'LockBorder'] : ['ErrorAbsolute'])[0]; }

const USE = {}, CLASS = {};                              // original -> the light shapes made from it
for (const sim in SIMS) for (const s of readSim(sim)) if (fs.existsSync(STL + s.id + '.stl')) { (USE[s.id] ||= []).push(Object.assign(s, {sim})); CLASS[s.id] ||= FAMILY[s.c] || 'other'; }
const ids = Object.keys(USE).sort((a, b) => fs.statSync(STL + b + '.stl').size - fs.statSync(STL + a + '.stl').size);
if (job !== undefined && process.env.ONLY) ids.splice(0, ids.length, ...process.env.ONLY.split(','));       // a helper by hand, for a few shapes: ONLY=FMA13336,FMA13337 node fine/build.mjs <folder> 0
if (job !== undefined) {                                 // one of the helpers: every JOBS-th shape
  for (let k = +job; k < ids.length; k += JOBS) {
    const id = ids[k], m = readSTL(id), fam = CLASS[id]; if (id === 'FMA11336') flush(m); else if (fam === 'skin') heal(m, fs.readFileSync(path.join(TMP, 'outer.bin'))); else if (HAS[id]) calm(m, HAS[id]); m.n = normals(m.p, m.i); let I;
    if (fam === 'skin') {
      const seen = fs.readFileSync(path.join(TMP, 'outer.bin')), O = [], N = []; for (let t = 0; t < m.t.length; t++) (seen[m.t[t]] ? O : N).push(m.i[t * 3], m.i[t * 3 + 1], m.i[t * 3 + 2]);
      const a = reduce(m, new Uint32Array(O), ERR.skin, true), b = reduce(m, new Uint32Array(N), INNER, true); deeper(m, O, b); I = new Uint32Array(a.length + b.length); I.set(a); I.set(b, a.length); console.log('skin: seen', a.length / 3, 'inner wall', b.length / 3);
    } else I = reduce(m, USE[id].some(s => s.c === 'lobe') ? pieces(m.i, m.p.length / 3, 300) : m.i, ERR[fam]);
    let J = reduce(m, I, ERR[fam] * MID); if (J.length > I.length * 0.8) J = new Uint32Array(0);
    const [map, nv] = E.reorderMesh(I, true, true), P = new Float32Array(nv * 3); for (let i = 0; i < map.length; i++) if (map[i] !== 0xffffffff) P.set(m.p.subarray(i * 3, i * 3 + 3), map[i] * 3);
    J = order(J.map(i => map[i]));
    const [lo, hi] = box(P), step = Math.max((hi[0] - lo[0]) / 65535, (hi[1] - lo[1]) / 65535, (hi[2] - lo[2]) / 65535, 0.0012), q = new Uint16Array(nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) q[i * 4 + j] = Math.round((P[i * 3 + j] - lo[j]) / step);
    const bI = E.encodeIndexBuffer(new Uint8Array(I.buffer, I.byteOffset, I.byteLength), I.length, 4), bJ = J.length ? E.encodeIndexBuffer(new Uint8Array(J.buffer), J.length, 4) : new Uint8Array(0), H = Buffer.alloc(44);
    [nv, I.length / 3, J.length / 3, bI.length, bJ.length].forEach((x, i) => H.writeUInt32LE(x, i * 4)); [...lo, step].forEach((x, i) => H.writeFloatLE(x, 28 + i * 4));
    // how far each light shape is from the original (what 95 of 100 places stay under), and whether it is the same shape at all
    const O = box(m.p), far = [], pick = Math.max(1, Math.floor(m.p.length / 3 / 2500));
    for (const s of USE[id]) {
      const d = SIMS[s.sim][1] || [0, 0, 0], B = box(s.p); let gap = 0; for (let j = 0; j < 3; j++) gap = Math.max(gap, Math.abs(B[0][j] - d[j] - O[0][j]), Math.abs(B[1][j] - d[j] - O[1][j]));
      const at = near(s.p, s.i), e = []; for (let i = 0; i < m.p.length / 3; i += pick) e.push(Math.sqrt(at(m.p[i * 3] + d[0], m.p[i * 3 + 1] + d[1], m.p[i * 3 + 2] + d[2]).d)); e.sort((a, b) => a - b); far.push([s.sim, s.v, s.t, ...B[0], e[Math.floor(e.length * 0.95)], gap, s.n, ...[0, 1, 2].map(j => B[1][j] - B[0][j])]);
    }
    // for fibers.py: the detailed shape, and for a muscle the known course at the points of a light one
    const u = USE[id].find(s => !SIMS[s.sim][1]) || USE[id][0], d = SIMS[u.sim][1] || [0, 0, 0], r = fam === 'muscle' && COURSE(u.n, u.p, u.i), L = new Float32Array(r ? u.v * 6 : 0); if (r) for (let i = 0; i < u.v; i++) for (let j = 0; j < 3; j++) { L[i * 6 + j] = u.p[i * 3 + j] - d[j]; L[i * 6 + 3 + j] = r[0][i * 4 + j] / 127; }
    const put = (ext, ...L) => fs.writeFileSync(path.join(TMP, id + ext), Buffer.concat(L.map(x => Buffer.from(x.buffer, x.byteOffset, x.byteLength))));
    put('.fib', new Uint32Array([nv, I.length / 3, L.length / 6]), P, I, L); if (process.env.OWN && fam === 'skin') { const seen = fs.readFileSync(path.join(TMP, 'outer.bin')), w = new Uint8Array(nv); for (let t = 0; t < m.t.length; t++) if (seen[m.t[t]]) for (let j = 0; j < 3; j++) { const v = map[m.i[t * 3 + j]]; if (v !== 0xffffffff) w[v] = 1; } put('.own', w); } put('.pos', q); put('.bin', H, ...pad(bI), ...pad(bJ));
    fs.writeFileSync(path.join(TMP, id + '.json'), JSON.stringify({id, fam, t0: m.i.length / 3, t: I.length / 3, t1: J.length / 3, v: nv, mid: [0, 1, 2].map(j => (lo[j] + hi[j]) / 2), far}));
  }
  process.exit(0);
}
if (!process.env.KEEP) await Promise.all(Array.from({length: JOBS}, (_, k) => new Promise((ok, no) => spawn(process.execPath, [url.fileURLToPath(import.meta.url), src, String(k)], {stdio: 'inherit'}).on('exit', c => c ? no(new Error('helper ' + k + ' failed')) : ok()))));

// the fibers of the muscles, laid along the bundles of the originals, and the depth of grooves (KEEP=1: everything from the last time, only packed anew)
if (!process.env.KEEP) await new Promise((ok, no) => spawn('python3', [path.join(here, 'fibers.py'), src, TMP], {stdio: 'inherit', env: {...process.env, JOBS}}).on('exit', c => c ? no(new Error('fibers.py failed')) : ok()));
function whole(p) {                                      // a shape as it goes into its file: triangles, points with their depth, fibers
  const at = e => path.join(TMP, p.id + e), head = fs.readFileSync(at('.bin')), q = new Uint16Array(Uint8Array.from(fs.readFileSync(at('.pos'))).buffer), w = new Uint16Array(Uint8Array.from(fs.readFileSync(at('.dep'))).buffer); for (let i = 0; i < p.v; i++) q[i * 4 + 3] = w[i];
  const V = E.encodeVertexBufferLevel(new Uint8Array(q.buffer), p.v, 8, 3, 1), Q = p.fam === 'muscle' ? E.encodeVertexBufferLevel(Uint8Array.from(fs.readFileSync(at('.lay'))), p.v, 4, 3, 1) : new Uint8Array(0);
  head.writeUInt32LE(V.length, 20); head.writeUInt32LE(Q.length, 24); return Buffer.concat([head, ...pad(V), ...pad(Q)]);
}
// files: shapes of one kind that the same simulators need and that lie near each other
const parts = ids.map(id => JSON.parse(fs.readFileSync(path.join(TMP, id + '.json')))), groups = {}, files = [], sims = {}; let left = 0; parts.forEach(p => { p.bytes = zlib.gzipSync(p.all = whole(p)).length; });
for (const s in SIMS) sims[s] = [];
for (const p of parts) {
  p.use = p.far.filter(f => { const ok = f[7] < 0.35 && f[6] >= MIN_GAIN && f[6] < 0.6 && p.t > f[2] * 0.6; if (!ok) left++; return ok; }); if (!p.use.length) continue;
  const who = [...new Set(p.use.map(f => f[0]))].filter(s => s !== 'musculoskeletal' && s !== 'nervous-system').sort().join('+'); (groups[p.fam + '|' + who] ||= []).push(p);
}
function split(L) { const n = L.reduce((a, p) => a + p.bytes, 0); if (n <= SIZE || L.length < 2) { files.push(L); return; } let ax = 0, best = -1; for (let j = 0; j < 3; j++) { const q = L.map(p => p.mid[j]), r = Math.max(...q) - Math.min(...q); if (r > best) { best = r; ax = j; } } L.sort((a, b) => a.mid[ax] - b.mid[ax]); let h = 0, k = 0; while (h < n / 2) h += L[k++].bytes; k = Math.max(1, Math.min(L.length - 1, k)); split(L.slice(0, k)); split(L.slice(k)); }
for (const g of Object.keys(groups).sort()) split(groups[g]);
fs.mkdirSync(out, {recursive: true}); for (const f of fs.readdirSync(out)) if (/\.(bin|json|ten)$/.test(f) && f !== 'head.bin') fs.unlinkSync(path.join(out, f));
let bytes = 0; const no = {};
files.forEach(L => {
  const head = Buffer.alloc(8); head.writeUInt32LE(0x454e4946, 0); head.writeUInt32LE(L.length, 4); const name = L[0].fam + String(no[L[0].fam] = (no[L[0].fam] || 0) + 1).padStart(2, '0');
  const gz = zlib.gzipSync(Buffer.concat([head, ...L.map(p => p.all)]), {level: 9}); fs.writeFileSync(path.join(out, name + '.bin'), gz); bytes += gz.length;
  L.forEach((p, k) => p.use.forEach(f => sims[f[0]].push([f[1], f[2], +f[3].toFixed(3), +f[4].toFixed(3), +f[5].toFixed(3), name, k, p.t, p.t1, Math.round(f[6] * 1000), f[8], ...f.slice(9).map(x => +x.toFixed(3)), Math.round(ERR[p.fam] * MID * 1000)])));
});
for (const s in SIMS) { fs.writeFileSync(path.join(out, s + '.json'), JSON.stringify({off: SIMS[s][1] || [0, 0, 0], parts: sims[s]}).replace(/\],\[/g, '],\n[')); console.log(s, sims[s].length, 'shapes,', sims[s].reduce((a, p) => a + p[1], 0), 'triangles become', sims[s].reduce((a, p) => a + p[7], 0), 'or, a little farther away,', sims[s].reduce((a, p) => a + (p[8] || p[7]), 0)); }
// white tendons for the simulators whose muscles do not know theirs: taken over from the bones simulator (musculoskeletal/tendon.js),
// where the same muscle lies in the same place. <sim>.ten, gzip: number of shapes, then for each one points, triangles (uint32),
// lowest corner (float32), then the share of tendon of every point (0 to 255), one shape after the other.
for (const sim of ['digestive', 'renal', 'endocrine', 'reproductive', 'lungs']) {
  const L = readSim(sim).filter(s => HAS[s.id] && FAMILY[s.c] === 'muscle'), d = SIMS[sim][1] || [0, 0, 0], head = [new Uint32Array([L.length])], body = [];
  for (const s of L) {
    const b = HAS[s.id], q = near(b.p, b.i), w = new Uint8Array(s.v), n = normals(s.p, s.i); for (let i = 0; i < s.v; i++) { const r = q(s.p[i * 3] - d[0], s.p[i * 3 + 1] - d[1], s.p[i * 3 + 2] - d[2], n[i * 3], n[i * 3 + 1], n[i * 3 + 2]), k = r.t * 3; w[i] = Math.round((b.w[b.i[k]] * r.u + b.w[b.i[k + 1]] * r.v + b.w[b.i[k + 2]] * r.w) / 8) * 8; }
    if (w.some(x => x > 70)) { head.push(new Uint32Array([s.v, s.t]), new Float32Array(box(s.p)[0])); body.push(w); }
  }
  head[0][0] = body.length; const z = zlib.gzipSync(Buffer.concat([...head, ...body].map(x => Buffer.from(x.buffer, x.byteOffset, x.byteLength))), {level: 9}); fs.writeFileSync(path.join(out, sim + '.ten'), z); console.log('tendons', sim, body.length, 'of', L.length, 'muscles', z.length, 'bytes');
}
fs.writeFileSync(path.join(out, 'worker.js'), fs.readFileSync(path.join(here, '..', 'node_modules/meshoptimizer/meshopt_decoder.cjs'), 'utf8') + fs.readFileSync(path.join(here, 'worker-src.js'), 'utf8'));
console.log(files.length, 'files', (bytes / 1e6).toFixed(1), 'MB, light shapes left as they are:', left);
