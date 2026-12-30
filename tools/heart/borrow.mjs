// The real heart for the simulators that only borrow one (vessels, lungs, hormones, digestive): takes heart/heart.bin and makes from it
//   fine/heart01.bin   the wall and every coronary vessel as parts of their own (vessels simulator), for close views
//   fine/heart02.bin   wall and vessels as one shape (the other three)
//   a light copy inside each simulator's own model (.bin and meta.json), in place of its old heart
// and enters both into fine/<simulator>.json (see fine3d.js). heart3d.js paints them.
//   cd tools && npm i meshoptimizer@1.3.0 && node heart/borrow.mjs        then pack the four models anew (it prints the commands)
// Every point carries 8 bytes. Wall: 0, thickness of the fat (1/255 = 0.2 cm/255), inside (255 = faces a chamber), light, and how much it belongs to the right
// atrium, right ventricle, left atrium, left ventricle. Vessel: 128 vein or 255 artery, fat beside it, height over the fat (0.4 cm/255, 64 = level with it), light, its
// direction in two bytes (an octahedron folded flat), 0, 0.
import {MeshoptSimplifier as S, MeshoptEncoder as E} from 'meshoptimizer';
import {near} from '../fine/original.mjs';
import fs from 'fs'; import path from 'path'; import url from 'url'; import zlib from 'zlib';
await S.ready; await E.ready; const root = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..'), al4 = x => (x + 3) & ~3, at = f => path.join(root, f);
const HEART = [2, 123.7, 12.2];                          // heart simulator + this = the body of the others
const SIMS = {vascular:{bin:'vasc.bin', off:[0, 0, 0], split:true, wall:22000, tubes:0.30}, lungs:{bin:'lungs.bin', off:[0, -124, -10.6], wall:26000, tubes:0.20}, endocrine:{bin:'endo.bin', off:[0, 0, 0], wall:9000, tubes:0.10}, digestive:{bin:'gi.bin', off:[0, 0, 0], wall:7000, tubes:0.08}};
const ERR = 0.005, MID = 0.0125, INNER = 0.02, W = {n:0.02, fat:0.06, light:0.03, inside:0.05, ch:0.02};      // cm; W: how many cm a change of 1 counts
// names in the vessels simulator, and which territory a vessel belongs to (0 right coronary artery, 1 LAD, 2 circumflex)
const COR = {FMA3802:['Right coronary artery', 0], FMA3818:['Acute marginal branch (RCA)', 0], FMA3840nsn:['Posterior descending artery (RCA)', 0], FMA4685:['Left main coronary artery', 1], FMA3862nsn:['Left anterior descending artery', 1], FMA3895:['Circumflex artery', 2],
  D1:[0, 1], D2:[0, 1], OM1:[0, 2], OM2:[0, 2], FMA71670:[0, 1], CONUS:[0, 0], SANA:[0, 0], FMA76994:[0, 0], FMA71669:[0, 0], FMA4706:['Coronary sinus'], FMA4707:['Great cardiac vein'], FMA4713:['Middle cardiac vein'], FMA76751:[0], FMA71567:[0]};

function read(sim, bin) {                                // all parts of a model as they are, bytes and all
  const raw = JSON.parse(fs.readFileSync(at(sim + '/meta.json'))), meta = Array.isArray(raw) ? raw : raw.parts, layout = !Array.isArray(raw) ? 1 : 'w' in raw[0] ? 2 : 0, b = fs.readFileSync(at(sim + '/' + bin)); let off = 0;
  const parts = meta.map(m => { const q = b.subarray(off, off += m.v * 6); if (layout === 2) off = al4(off); const ix = b.subarray(off, off += m.t * (m.w ? 12 : 6)); if (layout === 2) off = al4(off); const a = b.subarray(off, off += m.v * (m.a || 0)); if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off); return {m, q, ix, a}; });
  if (off !== b.length) throw new Error(sim + ': meta does not match'); return {raw, layout, parts};
}
function write(sim, bin, R) {
  const out = []; let off = 0; const put = b => { out.push(b); off += b.length; }, pad = n => { const k = Math.ceil(off / n) * n - off; if (k) put(Buffer.alloc(k)); };
  for (const p of R.parts) { put(p.q); if (R.layout === 2) pad(4); put(p.ix); if (R.layout === 2) pad(4); if (p.m.a) { put(p.a); if (R.layout) pad(R.layout === 1 ? 2 : 4); } }
  const meta = R.parts.map(p => p.m); fs.writeFileSync(at(sim + '/' + bin), Buffer.concat(out)); fs.writeFileSync(at(sim + '/meta.json'), JSON.stringify(R.layout === 1 ? Object.assign({}, R.raw, {parts:meta}) : meta)); return off;
}
const places = (p, d) => { const q = new Uint16Array(Uint8Array.from(p.q).buffer), P = new Float32Array(p.m.v * 3); for (let i = 0; i < P.length; i++) P[i] = p.m.lo[i % 3] + q[i] * (p.m.hi[i % 3] - p.m.lo[i % 3]) / 65535 + d[i % 3]; return P; };
const index = p => Uint32Array.from(p.m.w ? new Uint32Array(Uint8Array.from(p.ix).buffer) : new Uint16Array(Uint8Array.from(p.ix).buffer));
function normals(P, I) { const N = new Float32Array(P.length); for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], e = [0, 1, 2].map(k => P[b + k] - P[a + k]), f = [0, 1, 2].map(k => P[c + k] - P[a + k]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const x of [a, b, c]) for (let k = 0; k < 3; k++) N[x + k] += n[k]; }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; for (let k = 0; k < 3; k++) N[i + k] /= l; } return N; }

// ---- the heart itself
const H = read('heart', 'heart.bin'), wall = H.parts.find(p => p.m.c === 'wall'), bits = fs.readFileSync(at('heart/flow/outer.bin')), WP = places(wall, HEART), WI = index(wall), nw = wall.m.v, WB = new Uint8Array(nw * 8), WN = normals(WP, WI);
{ // chambers: the borders between them run out softly over half a centimeter (as in heart/core.js)
  let a = new Float32Array(nw * 4); const k = new Uint8Array(nw); for (let i = 0; i < nw; i++) a[4 * i + Math.min(3, wall.a[4 * i])] = 1; for (const i of WI) if (k[i] < 250) k[i]++;
  for (let s = 0; s < 8; s++) { const b = new Float32Array(nw * 4); for (let t = 0; t < WI.length; t += 3) for (let q = 0; q < 4; q++) { const [x, y, z] = [WI[t], WI[t + 1], WI[t + 2]].map(i => 4 * i + q), m = a[x] + a[y] + a[z]; if (m) { b[x] += m; b[y] += m; b[z] += m; } } for (let i = 0; i < nw; i++) for (let q = 0; q < 4; q++) b[4 * i + q] /= 3 * (k[i] || 1); a = b; }
  for (let i = 0; i < nw; i++) { const out = bits[i >> 3] >> (i & 7) & 1; WB.set([0, out ? wall.a[4 * i + 2] : 0, out ? 0 : 255, wall.a[4 * i + 3], ...[0, 1, 2, 3].map(q => Math.round(a[4 * i + q] * 255))], i * 8); }
}
const TUBES = H.parts.filter(p => p.m.c === 'cor' || p.m.c === 'vein').map(p => { const v = p.m.v, B = new Uint8Array(v * 8); for (let i = 0; i < v; i++) { const j = i * p.m.a; B.set([p.m.c === 'cor' ? 255 : 128, p.a[j + 1], p.a[j + 2], p.a[j + 3], p.a[j + 4], p.a[j + 5], 0, 0], i * 8); } return {id:p.m.id, n:p.m.n, c:p.m.c, p:places(p, HEART), i:index(p), b:B}; });

function reduce(P, B, N, I, target, err, lock) {
  const n = P.length / 3, A = new Float32Array(n * 10); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) A[i * 10 + k] = N[i * 3 + k]; for (let k = 0; k < 7; k++) A[i * 10 + 3 + k] = B[i * 8 + 1 + k] / 255; }
  const tube = B[I[0] * 8] > 0, w = [W.n, W.n, W.n, W.fat, tube ? 0.05 : W.inside, W.light, ...Array(4).fill(tube ? 0 : W.ch)]; return S.simplifyWithAttributes(I.slice(), P, 3, A, 10, w, null, Math.floor(target / 3) * 3, err, ['ErrorAbsolute', ...(lock ? ['LockBorder'] : [])])[0];
}
const inner = new Uint8Array(WI.length / 3).map((_, t) => [0, 1, 2].every(k => WB[WI[t * 3 + k] * 8 + 2] === 255) ? 1 : 0), side = s => WI.filter((_, k) => inner[(k - k % 3) / 3] === s), OI = side(0), II = side(1), cat = (...L) => { const r = new Uint32Array(L.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of L) { r.set(x, o); o += x.length; } return r; };
const wallAt = (eo, ei) => cat(reduce(WP, WB, WN, OI, 0, eo, true), reduce(WP, WB, WN, II, 0, ei, true));
const tubeN = T => { const N = new Float32Array(T.p.length); for (let i = 0; i < T.p.length / 3; i++) { let x = (T.b[8 * i + 4] - 128) / 127, y = (T.b[8 * i + 5] - 128) / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, z) || 1; N.set([x / l, y / l, z / l], i * 3); } return N; }; for (const T of TUBES) T.nor = tubeN(T);
// the detailed shapes: a full list of triangles and a lighter one over the same points
const FULL = {id:'FMA7274', n:'Heart', p:WP, b:WB, i:wallAt(ERR, INNER), j:null}; FULL.j = reduce(WP, WB, WN, FULL.i, 0, MID, false);
for (const T of TUBES) { T.full = T.i; T.j = reduce(T.p, T.b, T.nor, T.i, 0, 0.008, false); }
const merge = L => { const n = L.reduce((a, x) => a + x.p.length / 3, 0), r = {id:'FMA7274', n:'Heart', p:new Float32Array(n * 3), b:new Uint8Array(n * 8)}, I = [], J = []; let o = 0; for (const x of L) { r.p.set(x.p, o * 3); r.b.set(x.b, o * 8); I.push(x.i.map(k => k + o)); J.push(x.j.map(k => k + o)); o += x.p.length / 3; } r.i = cat(...I); r.j = cat(...J); return r; };
console.log('wall', WI.length / 3, 'full', FULL.i.length / 3, 'middle', FULL.j.length / 3, '| vessels', TUBES.reduce((a, T) => a + T.i.length / 3, 0), 'middle', TUBES.reduce((a, T) => a + T.j.length / 3, 0));

// ---- a file for fine3d.js (tools/fine/build.mjs explains it). The number of bytes in the last place has its highest bit set: 8 bytes a point instead of the fibers
const box = p => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let k = 0; k < p.length; k++) { lo[k % 3] = Math.min(lo[k % 3], p[k]); hi[k % 3] = Math.max(hi[k % 3], p[k]); } return [lo, hi]; }, pad = b => [Buffer.from(b), Buffer.alloc(al4(b.length) - b.length)];
function order(I) { const T = Array.from({length:I.length / 3}, (_, t) => t), k = t => Math.min(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]); T.sort((a, b) => k(a) - k(b)); const O = new Uint32Array(I.length); T.forEach((t, i) => O.set(I.subarray(t * 3, t * 3 + 3), i * 3)); return O; }
function packed(m) {
  const I = m.i.slice(), [map, nv] = E.reorderMesh(I, true, true), P = new Float32Array(nv * 3), B = new Uint8Array(nv * 8); for (let i = 0; i < map.length; i++) if (map[i] !== 0xffffffff) { P.set(m.p.subarray(i * 3, i * 3 + 3), map[i] * 3); B.set(m.b.subarray(i * 8, i * 8 + 8), map[i] * 8); }
  const J = order(m.j.map(i => map[i])), [lo, hi] = box(P), step = Math.max(...[0, 1, 2].map(j => (hi[j] - lo[j]) / 65535), 0.001), q = new Uint16Array(nv * 4); for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) q[i * 4 + j] = Math.round((P[i * 3 + j] - lo[j]) / step); q[i * 4 + 3] = 32; }
  const bI = E.encodeIndexBuffer(new Uint8Array(I.buffer), I.length, 4), bJ = E.encodeIndexBuffer(new Uint8Array(J.buffer), J.length, 4), V = E.encodeVertexBufferLevel(new Uint8Array(q.buffer), nv, 8, 3, 1), Q = E.encodeVertexBufferLevel(B, nv, 8, 3, 1), h = Buffer.alloc(44);
  [nv, I.length / 3, J.length / 3, bI.length, bJ.length, V.length, (Q.length | 0x80000000) >>> 0].forEach((x, i) => h.writeUInt32LE(x, i * 4)); [...lo, step].forEach((x, i) => h.writeFloatLE(x, 28 + i * 4)); return Buffer.concat([h, ...pad(bI), ...pad(bJ), ...pad(V), ...pad(Q)]);
}
function file(name, L) { const head = Buffer.alloc(8); head.writeUInt32LE(0x454e4946, 0); head.writeUInt32LE(L.length, 4); const gz = zlib.gzipSync(Buffer.concat([head, ...L.map(packed)]), {level:9}); fs.writeFileSync(at('fine/' + name + '.bin'), gz); console.log('fine/' + name + '.bin', gz.length, 'bytes,', L.length, 'shapes'); }
const SPLIT = [FULL, ...TUBES], ONE = merge([FULL, ...TUBES]); file('heart01', SPLIT); file('heart02', [ONE]);

// ---- the light copies
function light(m, I) {                                   // only the points that are used, in the order that packs best
  I = I.slice(); const [map, nv] = E.reorderMesh(I, true, true), P = new Float32Array(nv * 3), B = new Uint8Array(nv * 8); for (let i = 0; i < map.length; i++) if (map[i] !== 0xffffffff) { P.set(m.p.subarray(i * 3, i * 3 + 3), map[i] * 3); B.set(m.b.subarray(i * 8, i * 8 + 8), map[i] * 8); } return {p:P, b:B, i:I};
}
for (const sim in SIMS) {
  const X = SIMS[sim], R = read(sim, X.bin), k = R.parts.findIndex(p => p.m.id === 'FMA7274'), old = R.parts[k], G = [];
  const w = cat(reduce(WP, WB, WN, OI, X.wall * 0.74 * 3, 1, true), reduce(WP, WB, WN, II, X.wall * 0.26 * 3, 1, true)), tb = T => reduce(T.p, T.b, T.nor, T.i, T.i.length * X.tubes, 0.05, false);
  if (X.split) { G.push({src:0, id:'FMA7274', n:'Heart', c:'heart', ...light(FULL, w)}); TUBES.forEach((T, i) => { const [n, cor] = COR[T.id]; G.push(Object.assign({src:i + 1, id:T.id, n:n || T.n, c:T.c === 'cor' ? 'cor' : 'cv'}, T.c === 'cor' ? {cor} : {}, light(T, tb(T)))); }); }
  else { const J = [w]; let o = nw; for (const T of TUBES) { J.push(tb(T).map(i => i + o)); o += T.p.length / 3; } G.push({src:0, id:'FMA7274', n:old.m.n, c:old.m.c, g:old.m.g, ...light(ONE, cat(...J))}); }
  // the vessels simulator also keeps which artery feeds a place of the wall (one byte in front)
  const terr = X.split && (() => { const P = places(old, [0, 0, 0]), I = index(old), n = near(P, I); return (x, y, z) => { const r = n(x, y, z), t = r.t * 3, q = r.u >= r.v && r.u >= r.w ? 0 : r.v >= r.w ? 1 : 2; return old.a[I[t + q] * old.m.a]; }; })();
  const made = G.map(g => { const v = g.p.length / 3, P = g.p.map((x, i) => x + X.off[i % 3]), [lo, hi] = box(P), l = lo.map(x => +x.toFixed(4)), h = hi.map(x => +x.toFixed(4)), q = new Uint16Array(v * 3); for (let i = 0; i < v * 3; i++) q[i] = Math.max(0, Math.min(65535, Math.round((P[i] - l[i % 3]) / (h[i % 3] - l[i % 3]) * 65535)));
    const a = terr && g.c === 'heart' ? 9 : 8, A = new Uint8Array(v * a); for (let i = 0; i < v; i++) { if (a === 9) A[i * 9] = terr(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]); A.set(g.b.subarray(i * 8, i * 8 + 8), i * a + a - 8); }
    const m = {id:g.id, n:g.n, c:g.c}; if (g.cor !== undefined) m.cor = g.cor; Object.assign(m, {v, t:g.i.length / 3}); if (R.layout === 2) m.w = v > 65535 ? 1 : 0; Object.assign(m, {lo:l, hi:h, a}); if (g.g) m.g = g.g;
    // how far this copy is from the detailed one: what 95 of 100 places stay under
    const D = SPLIT[g.src], s = (X.split ? [D] : SPLIT).flatMap(d => { const r = [], used = new Set(d.i); let c = 0; for (const i of used) if (c++ % 9 === 0) r.push(d.p[i * 3], d.p[i * 3 + 1], d.p[i * 3 + 2]); return r; }), n = near(g.p, g.i), e = []; for (let i = 0; i < s.length; i += 3) e.push(Math.sqrt(n(s[i], s[i + 1], s[i + 2]).d)); e.sort((a, b) => a - b);
    const S_ = X.split ? D : ONE; return {part:{m, q:Buffer.from(q.buffer), ix:Buffer.from((m.w ? g.i : new Uint16Array(g.i)).buffer), a:Buffer.from(A.buffer)}, line:[v, m.t, ...l.map(x => +x.toFixed(3)), X.split ? 'heart01' : 'heart02', g.src, S_.i.length / 3, S_.j.length / 3, Math.max(1, Math.round(e[Math.floor(e.length * 0.95)] * 1000)), g.n, ...[0, 1, 2].map(j => +(h[j] - l[j]).toFixed(3)), Math.round(MID * 1000)]}; });
  R.parts = R.parts.filter(p => !(p.m.c === 'cor' || p.m.c === 'cv')); R.parts.splice(R.parts.indexOf(old), 1, ...made.map(x => x.part)); const bytes = write(sim, X.bin, R);
  const F = JSON.parse(fs.readFileSync(at('fine/' + sim + '.json'))); F.parts = F.parts.filter(p => !['heart01', 'heart02'].includes(p[5]) && p[10] !== 'Heart').concat(made.map(x => x.line)); fs.writeFileSync(at('fine/' + sim + '.json'), JSON.stringify(F).replace(/\],\[/g, '],\n['));
  console.log(sim, 'wall', w.length / 3, 'all', made.reduce((a, x) => a + x.part.m.t, 0), 'triangles,', made.reduce((a, x) => a + x.part.m.v, 0), 'points; off by', made.map(x => x.line[9]).join(' '), '(1/1000 cm); model', bytes);
}
console.log('now: cd tools; STEP=0.001 node meshpack.mjs ../vascular vasc.bin; ... ../lungs lungs.bin; ... ../endocrine endo.bin; ... ../digestive gi.bin; raise V in fine3d.js and the numbers of the models');
