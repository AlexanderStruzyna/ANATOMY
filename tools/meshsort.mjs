// Puts the triangles and points of a simulator's .bin model into the order that suits the graphics chip and packs best: the download shrinks by about 40 %, the shape stays bit for bit the same.
//   cd tools && node meshsort.mjs ../heart heart.bin [flags.bin flags_new.bin partnumber]      (then node meshpack.mjs ../heart heart.bin)
// Only for models whose point numbers nobody else keeps. SKIP=muscle,lig leaves parts of these kinds as they are: the share of tendon
// (musculoskeletal/tendon.js for bones and nerves, fine/<simulator>.ten for the others) is a list with one number per point of every muscle.
// A file with one bit per point of one part (heart/flow/outer.bin) can be given: it is put into the new order too.
// The tendon shares can be put into the new order as well, instead of SKIP: TEN=../fine/lungs.ten rewrites that file (its shapes are
// found by points, triangles and lowest corner), TENJS=../musculoskeletal/tendon.js rewrites the bones simulator's list. The nerves
// simulator's muscles are the same meshes in the same order and read the same list, so the bones model is sorted first with
// PERMOUT=<file> (the new order of every muscle), and the nerves model with PERMIN=<file>, which gives its muscles that order.
import {MeshoptEncoder as E} from 'meshoptimizer'; import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
await E.ready; const [dir, bin, fin, fout, fk] = process.argv.slice(2), al4 = x => (x + 3) & ~3; let meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'))), layout = 0;
if (!Array.isArray(meta)) { meta = meta.parts; layout = 1; } else if ('w' in meta[0]) layout = 2;
const buf = fs.readFileSync(path.join(dir, bin)), out = Buffer.from(buf); let off = 0;
const SKIP = (process.env.SKIP || '').split(','), PERMIN = process.env.PERMIN ? JSON.parse(fs.readFileSync(process.env.PERMIN)) : null, PERMS = {}, NUMS = [], OFFS = [];
let given = 0;
meta.forEach((m, nr) => { const v = m.v, t = m.t, a = m.a || 0, w = m.w ? 1 : 0, o0 = off; off += v * 6; if (layout === 2) off = al4(off); const o1 = off; off += t * (w ? 12 : 6); if (layout === 2) off = al4(off); const o2 = off; off += v * a; if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off);
  OFFS[nr] = o0; NUMS[nr] = null; if (SKIP.includes(m.c)) return;
  const num = new Int32Array(v).fill(-1); let n = 0;
  // reorderMesh renumbers the points: find the old number of every corner again through its remap table
  const src = new Uint32Array(t * 3); for (let i = 0; i < t * 3; i++) src[i] = w ? buf.readUInt32LE(o1 + 4 * i) : buf.readUInt16LE(o1 + 2 * i);
  const c = src.slice(), [remap] = E.reorderMesh(c, true, true), back = new Int32Array(v).fill(-1); for (let i = 0; i < v; i++) if (remap[i] !== 0xffffffff) back[remap[i]] = i;
  const have = PERMIN && PERMIN[m.id]; if (have && have.length === v) { num.set(have); given++; } else {
    for (let i = 0; i < t * 3; i++) { const k = back[c[i]]; if (num[k] < 0) num[k] = n++; }
    for (let i = 0; i < v; i++) if (num[i] < 0) num[i] = n++; }
  for (let i = 0; i < t * 3; i++) { const j = num[back[c[i]]]; if (w) out.writeUInt32LE(j, o1 + 4 * i); else out.writeUInt16LE(j, o1 + 2 * i); }
  for (let i = 0; i < v; i++) { buf.copy(out, o0 + 6 * num[i], o0 + 6 * i, o0 + 6 * i + 6); if (a) buf.copy(out, o2 + a * num[i], o2 + a * i, o2 + a * i + a); }
  NUMS[nr] = num; if (process.env.PERMOUT && (process.env.PERMKINDS || 'muscle').split(',').includes(m.c)) PERMS[m.id] = Array.from(num);
  if (fin && nr === +(fk || 0)) { const f = fs.readFileSync(fin), g = Buffer.alloc(f.length); for (let i = 0; i < v; i++) if (f[i >> 3] >> (i & 7) & 1) g[num[i] >> 3] |= 1 << (num[i] & 7); fs.writeFileSync(fout, g); }
});
if (off !== buf.length) throw new Error('meta does not match bin'); fs.writeFileSync(path.join(dir, bin), out); console.log(dir, bin, 'sorted,', meta.length, 'parts', PERMIN ? given + ' in the given order' : '');
if (process.env.PERMOUT) fs.writeFileSync(process.env.PERMOUT, JSON.stringify(PERMS));
const low = (m, nr, k) => { let q = 65535; for (let i = 0; i < m.v; i++) q = Math.min(q, buf.readUInt16LE(OFFS[nr] + 6 * i + 2 * k)); return m.lo[k] + q / 65535 * (m.hi[k] - m.lo[k]); };
if (process.env.TEN) {                                   // fine/<sim>.ten: count, then (points, triangles, lowest corner) per shape, then one byte per point
  const z = zlib.gunzipSync(fs.readFileSync(process.env.TEN)), u = new Uint32Array(z.buffer, z.byteOffset, z.byteLength >> 2), f = new Float32Array(z.buffer, z.byteOffset, z.byteLength >> 2), cnt = u[0], o2 = Buffer.from(z); let o = 4 + cnt * 20, done = 0;
  for (let i = 0; i < cnt; i++) { const v = u[1 + i * 5], t = u[2 + i * 5], lo = [f[3 + i * 5], f[4 + i * 5], f[5 + i * 5]]; let best = -1, bd = 0.05;
    meta.forEach((m, nr) => { if (m.v !== v || m.t !== t) return; const d = Math.abs(low(m, nr, 0) - lo[0]) + Math.abs(low(m, nr, 1) - lo[1]) + Math.abs(low(m, nr, 2) - lo[2]); if (d < bd) { bd = d; best = nr; } });
    if (best < 0) console.warn('tendon shape', v, t, lo.map(x => x.toFixed(2)).join(' '), 'matches no part'); else if (NUMS[best]) { const num = NUMS[best]; for (let k = 0; k < v; k++) o2[o + num[k]] = z[o + k]; done++; }
    o += v; }
  fs.writeFileSync(process.env.TEN, zlib.gzipSync(o2, {level: 9})); console.log(process.env.TEN, done, 'of', cnt, 'tendon shapes put into the new order');
}
if (process.env.TENJS) {                                 // musculoskeletal/tendon.js: base64 of gzip, one byte per point of every muscle in meta order
  const src = fs.readFileSync(process.env.TENJS, 'utf8'), mm = /^export default "([^"]+)";?$/m.exec(src); if (!mm) throw new Error('no default export in ' + process.env.TENJS);
  const w = zlib.gunzipSync(Buffer.from(mm[1], 'base64')), w2 = Buffer.from(w); let o = 0, cnt = 0;
  meta.forEach((p, nr) => { if (p.c !== 'muscle') return; const num = NUMS[nr]; if (num) for (let k = 0; k < p.v; k++) w2[o + num[k]] = w[o + k]; o += p.v; cnt++; });
  if (o !== w.length) throw new Error('tendon.js holds ' + w.length + ' weights, the muscles have ' + o + ' points');
  fs.writeFileSync(process.env.TENJS, src.replace(mm[0], 'export default "' + zlib.gzipSync(w2, {level: 9}).toString('base64') + '";')); console.log(process.env.TENJS, cnt, 'muscles put into the new order');
}
