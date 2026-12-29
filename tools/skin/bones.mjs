// Builds musculoskeletal/skin.mpk: the skin of the bones simulator, one closed surface at the full detail of the original scan.
//   python3 tools/fine/outer.py <BodyParts3D folder>          which triangles of the original can be seen (the rest is its inner wall)
//   cd tools && npm i meshoptimizer@1.3.0 && node skin/bones.mjs <BodyParts3D folder>         (also needs numpy, trimesh, embreex)
// Head, trunk, arms, hands, legs and feet come from the original; the hips, which lie under neutral shorts there, from hips.bin.gz (a
// smooth figure without genitals). Both are joined along flat cuts through the waist and the thighs. aos.py bakes the shade of creases.
import {MeshoptSimplifier as S, MeshoptEncoder as E} from 'meshoptimizer';
import fs from 'fs'; import os from 'os'; import path from 'path'; import url from 'url'; import zlib from 'zlib'; import {execFileSync} from 'child_process';
import {normals, near, soft, readSTL, heal} from '../fine/original.mjs';
const here = path.dirname(url.fileURLToPath(import.meta.url)), root = path.join(here, '..', '..'), TMP = path.join(os.tmpdir(), 'anatomy-fine'), src = process.argv[2], HIPS = path.join(here, 'hips.bin.gz');
const LOW = 64.5, HIGH = 88, BLEND = 7, MOST = 65000;        // the cuts (cm), how far from them the hips give way to the original, points in the end
await S.ready; await E.ready;
const m = readSTL(path.join(src, 'assets/BodyParts3D_data/stl/FMA7163.stl')), seen = fs.readFileSync(path.join(TMP, 'outer.bin')); heal(m, seen);

// ---- the outer surface: what can be seen, and small unseen folds between it
function edges(I) { const E = new Map(), n = I.length / 3; for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const a = I[t * 3 + k], b = I[t * 3 + (k + 1) % 3], q = a < b ? a * 4194304 + b : b * 4194304 + a; const l = E.get(q); if (l) l.push(t); else E.set(q, [t]); } return E; }
function groups(I, ok) {                                    // connected groups of triangles
  const n = I.length / 3, up = Int32Array.from({length: n}, (_, i) => i), find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (const l of edges(I).values()) for (let k = 1; k < l.length; k++) if (ok(l[0]) && ok(l[k])) up[find(l[k])] = find(l[0]);
  const G = new Map(); for (let t = 0; t < n; t++) if (ok(t)) { const g = find(t); (G.get(g) || G.set(g, []).get(g)).push(t); } return [...G.values()];
}
const on = Uint8Array.from(m.t, t => seen[t]), touch = new Set(); for (const l of edges(m.i).values()) { if (l.some(t => on[t])) for (const t of l) if (!on[t]) touch.add(t); }
let added = 0; for (const g of groups(m.i, t => !on[t])) if (g.length < 400 && g.some(t => touch.has(t))) { for (const t of g) on[t] = 1; added += g.length; }
const take = (M, f) => { const O = []; for (let t = 0; t < M.i.length / 3; t++) if (f(t)) O.push(M.i[t * 3], M.i[t * 3 + 1], M.i[t * 3 + 2]); return O; };
let A = {p: Array.from(m.p), i: take(m, t => on[t])}; { const g = groups(A.i, () => true).sort((a, b) => b.length - a.length); console.log('outer surface', A.i.length / 3, 'triangles,', added, 'of them in folds; pieces', g.slice(0, 6).map(x => x.length).join(' ')); A.i = g[0].flatMap(t => A.i.slice(t * 3, t * 3 + 3)); }

// ---- cutting: a surface along the plane y = h; keep(+1) what is above, keep(-1) what is below. only: which triangles are cut at all
function cut(M, h, side, only) {
  const O = [], N = new Map(), at = (a, b) => { const q = a < b ? a + '/' + b : b + '/' + a; let i = N.get(q); if (i === undefined) { const u = M.p[a * 3 + 1], v = M.p[b * 3 + 1], f = (h - u) / (v - u); i = M.p.length / 3; N.set(q, i); M.p.push(M.p[a * 3] + (M.p[b * 3] - M.p[a * 3]) * f, h, M.p[a * 3 + 2] + (M.p[b * 3 + 2] - M.p[a * 3 + 2]) * f); } return i; };
  for (let t = 0; t < M.i.length / 3; t++) {
    const q = [M.i[t * 3], M.i[t * 3 + 1], M.i[t * 3 + 2]]; if (!only(t)) { O.push(...q); continue; } const y = q.map(i => (M.p[i * 3 + 1] - h) * side), k = y.map(v => v > 0), n = k[0] + k[1] + k[2]; if (n === 3) O.push(...q); if (n === 3 || !n) continue;
    const j = n === 1 ? k.indexOf(true) : k.indexOf(false), a = q[j], b = q[(j + 1) % 3], c = q[(j + 2) % 3], u = at(a, b), v = at(a, c); if (n === 1) O.push(a, u, v); else O.push(u, b, c, u, c, v);
  }
  return {p: M.p, i: O};
}
const mid = (M, t, j) => (M.p[M.i[t * 3] * 3 + j] + M.p[M.i[t * 3 + 1] * 3 + j] + M.p[M.i[t * 3 + 2] * 3 + j]) / 3;
// which triangles between the cuts belong to trunk and thighs, not to the hands beside them
function trunk(M) { const y = (t, f) => f(M.p[M.i[t * 3] * 3 + 1], M.p[M.i[t * 3 + 1] * 3 + 1], M.p[M.i[t * 3 + 2] * 3 + 1]), W = new Uint8Array(M.i.length / 3); for (const g of groups(M.i, t => y(t, Math.min) < HIGH + 1 && y(t, Math.max) > LOW - 1)) { let x = 0, s = 0; for (const t of g) { x += Math.abs(mid(M, t, 0)); s = Math.min(s || 99, Math.abs(mid(M, t, 0))); } console.log('  between the cuts:', g.length, 'triangles, middle', (x / g.length).toFixed(1), 'nearest', s.toFixed(1)); if (s < 8) for (const t of g) W[t] = 1; } return W; }
let W = trunk(A); const up = cut({p: A.p, i: take(A, t => !W[t] || mid(A, t, 1) > (HIGH + LOW) / 2)}, HIGH, 1, t => false);
{ // above and below the hips
  const F = take(A, t => W[t]), R = take(A, t => !W[t]); A = {p: A.p, i: [...R, ...cut({p: A.p, i: F}, HIGH, 1, () => true).i, ...cut({p: A.p, i: F}, LOW, -1, () => true).i]};
}
// ---- the hips
if (!fs.existsSync(HIPS)) { console.log('no', HIPS); process.exit(1); }
const hb = zlib.gunzipSync(fs.readFileSync(HIPS)), hn = hb.readUInt32LE(0), ht = hb.readUInt32LE(4), H = {p: Array.from(new Float32Array(Uint8Array.from(hb.subarray(8, 8 + hn * 12)).buffer)), i: Array.from(new Uint32Array(Uint8Array.from(hb.subarray(8 + hn * 12)).buffer))};
{ const full = take(m, t => on[t]), q = near(m.p, Uint32Array.from(full)), N = normals(Float32Array.from(H.p), Uint32Array.from(H.i)); let most = 0;      // near the cuts they give way to the original
  for (let i = 0; i < hn; i++) { const [x, y, z] = [0, 1, 2].map(j => H.p[i * 3 + j]), f = 1 - soft(0, BLEND, Math.min(y - LOW, HIGH - y)); if (f <= 0) continue; const r = q(x, y, z, N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), d = Math.sqrt(r.d); if (d > 1.2) continue; most = Math.max(most, d * f); const c = [r.u, r.v, r.w], k = [0, 1, 2].map(j => full[r.t * 3 + j]); for (let j = 0; j < 3; j++) H.p[i * 3 + j] += (c[0] * m.p[k[0] * 3 + j] + c[1] * m.p[k[1] * 3 + j] + c[2] * m.p[k[2] * 3 + j] - H.p[i * 3 + j]) * f; } console.log('hips moved by up to', most.toFixed(2), 'cm at the cuts'); }
const B = cut(cut(H, HIGH, -1, () => true), LOW, 1, () => true);

// ---- joining: the open rims at a height, each a ring of points in order
function rims(M, h) { const nx = new Map(), E = edges(M.i); for (let t = 0; t < M.i.length / 3; t++) for (let k = 0; k < 3; k++) { const a = M.i[t * 3 + k], b = M.i[t * 3 + (k + 1) % 3]; if (Math.abs(M.p[a * 3 + 1] - h) < 1e-6 && Math.abs(M.p[b * 3 + 1] - h) < 1e-6 && E.get(a < b ? a * 4194304 + b : b * 4194304 + a).length === 1) nx.set(a, b); }
  const R = []; while (nx.size) { const s = nx.keys().next().value, r = []; let a = s; while (nx.has(a)) { r.push(a); const b = nx.get(a); nx.delete(a); a = b; } R.push(r); } return R.filter(r => r.length > 20); }
const base = A.p.length / 3, J = {p: [...A.p, ...B.p], i: [...A.i, ...B.i.map(i => i + base)]};
for (const h of [HIGH, LOW]) {
  const a = rims(A, h), b = rims(B, h).map(r => r.map(i => i + base)), c = r => r.reduce((s, i) => s + J.p[i * 3], 0) / r.length, d = (i, j) => Math.hypot(J.p[i * 3] - J.p[j * 3], J.p[i * 3 + 1] - J.p[j * 3 + 1], J.p[i * 3 + 2] - J.p[j * 3 + 2]); console.log('rims at', h, a.map(r => r.length + ' at ' + c(r).toFixed(1)).join(', '), '|', b.map(r => r.length + ' at ' + c(r).toFixed(1)).join(', '));
  for (const r of a) {
    let q = b.reduce((x, y) => Math.abs(c(y) - c(r)) < Math.abs(c(x) - c(r)) ? y : x).slice().reverse(), s = 0; for (let k = 1; k < q.length; k++) if (d(r[0], q[k]) < d(r[0], q[s])) s = k; q = [...q.slice(s), ...q.slice(0, s)];      // the two rims run against each other
    let i = 0, j = 0, worst = 0; while (i < r.length || j < q.length) { const a0 = r[i % r.length], a1 = r[(i + 1) % r.length], b0 = q[j % q.length], b1 = q[(j + 1) % q.length], goA = j >= q.length || i < r.length && d(a1, b0) <= d(a0, b1); worst = Math.max(worst, d(a0, b0)); if (goA) { J.i.push(a1, a0, b0); i++; } else { J.i.push(a0, b0, b1); j++; } } console.log('  joined', r.length, 'and', q.length, 'points, gap up to', worst.toFixed(2), 'cm');
  }
}
{ let open = 0, twice = 0; const L = new Map(); for (const l of edges(J.i).values()) { if (l.length === 1) open++; if (l.length > 2) twice++; } console.log('joined skin:', J.i.length / 3, 'triangles; open edges', open, 'used more than twice', twice); }

// ---- reduced as little as 16-bit numbers for the points allow
const P0 = Float32Array.from(J.p), I0 = Uint32Array.from(J.i), N0 = normals(P0, I0); let I = I0, err = 0, goal = I0.length; for (;;) { const k = new Set(I).size; if (k <= MOST) { console.log('kept', k, 'points,', I.length / 3, 'triangles, off by', err.toFixed(4), 'cm'); break; } goal = Math.floor(goal * Math.min(0.995, MOST / k)); [I, err] = S.simplifyWithAttributes(I0.slice(), P0, 3, N0, 3, [0.02, 0.02, 0.02], null, Math.floor(goal / 3) * 3, 1, ['ErrorAbsolute']); }
const [map, nv] = E.reorderMesh(I, true, true), P = new Float32Array(nv * 3); for (let i = 0; i < map.length; i++) if (map[i] !== 0xffffffff) P.set(P0.subarray(i * 3, i * 3 + 3), map[i] * 3);
const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]); } for (let j = 0; j < 3; j++) { lo[j] = Math.floor(lo[j] * 1e4) / 1e4; hi[j] = Math.ceil(hi[j] * 1e4) / 1e4; }
fs.writeFileSync(path.join(TMP, 'bones-skin.bin'), Buffer.concat([Buffer.from(new Uint32Array([nv, I.length / 3]).buffer), Buffer.from(P.buffer), Buffer.from(I.buffer, I.byteOffset, I.byteLength)]));
execFileSync('python3', [path.join(here, 'aos.py'), path.join(TMP, 'bones-skin.bin'), path.join(TMP, 'bones-skin.ao')], {stdio: 'inherit'}); const ao = new Uint8Array(fs.readFileSync(path.join(TMP, 'bones-skin.ao')));

// ---- the file: one part in the first layout of meshpack-src.js (points, triangles, one byte for each point)
const q = new Uint16Array(nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) q[i * 4 + j] = Math.round((P[i * 3 + j] - lo[j]) / (hi[j] - lo[j]) * 65535);
const order = Uint32Array.from({length: nv}, (_, i) => i), bI = E.encodeIndexBuffer(new Uint8Array(I.buffer, I.byteOffset, I.byteLength), I.length, 4), bV = E.encodeVertexBufferLevel(new Uint8Array(q.buffer), nv, 8, 3, 1), bP = E.encodeIndexSequence(new Uint8Array(order.buffer), nv, 4), L = [];
const U = (...x) => L.push(Buffer.from(new Uint32Array(x).buffer)), Z = b => { L.push(Buffer.from(b)); const k = (4 - b.length % 4) % 4; if (k) L.push(Buffer.alloc(k)); }, len = nv * 6 + I.length * 2 + nv; U(0x314b504d, 0, 1, len, nv, I.length / 3, 1, 0, 0, bI.length, bV.length, bP.length, 0, nv); [bI, bV, bP, ao].forEach(Z);
const gz = zlib.gzipSync(Buffer.concat(L), {level: 9}); fs.writeFileSync(path.join(root, 'musculoskeletal/skin.mpk'), gz); console.log('musculoskeletal/skin.mpk', gz.length, 'bytes; for core.js: const SKIN = ' + JSON.stringify({v: nv, t: I.length / 3, lo, hi}).replace(/"/g, ''));
