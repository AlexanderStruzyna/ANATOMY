// Puts the triangles and points of a simulator's .bin model into the order that suits the graphics chip and packs best: the download shrinks by about 40 %, the shape stays bit for bit the same.
//   cd tools && node meshsort.mjs ../heart heart.bin [flags.bin flags_new.bin partnumber]      (then node meshpack.mjs ../heart heart.bin)
// Only for models whose point numbers nobody else keeps. SKIP=muscle,lig leaves parts of these kinds as they are: the share of tendon
// (musculoskeletal/tendon.js for bones and nerves, fine/<simulator>.ten for the others) is a list with one number per point of every muscle.
// A file with one bit per point of one part (heart/flow/outer.bin) can be given: it is put into the new order too.
import {MeshoptEncoder as E} from 'meshoptimizer'; import fs from 'fs'; import path from 'path';
await E.ready; const [dir, bin, fin, fout, fk] = process.argv.slice(2), al4 = x => (x + 3) & ~3; let meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'))), layout = 0;
if (!Array.isArray(meta)) { meta = meta.parts; layout = 1; } else if ('w' in meta[0]) layout = 2;
const buf = fs.readFileSync(path.join(dir, bin)), out = Buffer.from(buf); let off = 0;
const SKIP = (process.env.SKIP || '').split(',');
meta.forEach((m, nr) => { const v = m.v, t = m.t, a = m.a || 0, w = m.w ? 1 : 0, o0 = off; off += v * 6; if (layout === 2) off = al4(off); const o1 = off; off += t * (w ? 12 : 6); if (layout === 2) off = al4(off); const o2 = off; off += v * a; if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off);
  if (SKIP.includes(m.c)) return;
  const ix = new Uint32Array(t * 3); for (let i = 0; i < t * 3; i++) ix[i] = w ? buf.readUInt32LE(o1 + 4 * i) : buf.readUInt16LE(o1 + 2 * i);
  E.reorderMesh(ix, true, true); const num = new Int32Array(v).fill(-1), old = new Uint32Array(t * 3); let n = 0;
  // reorderMesh renumbers the points: find the old number of every corner again through its remap table
  const src = new Uint32Array(t * 3); for (let i = 0; i < t * 3; i++) src[i] = w ? buf.readUInt32LE(o1 + 4 * i) : buf.readUInt16LE(o1 + 2 * i);
  const c = src.slice(), [remap] = E.reorderMesh(c, true, true), back = new Int32Array(v).fill(-1); for (let i = 0; i < v; i++) if (remap[i] !== 0xffffffff) back[remap[i]] = i;
  for (let i = 0; i < t * 3; i++) { const k = back[c[i]]; if (num[k] < 0) num[k] = n++; const j = num[k]; if (w) out.writeUInt32LE(j, o1 + 4 * i); else out.writeUInt16LE(j, o1 + 2 * i); }
  for (let i = 0; i < v; i++) if (num[i] < 0) num[i] = n++;
  for (let i = 0; i < v; i++) { buf.copy(out, o0 + 6 * num[i], o0 + 6 * i, o0 + 6 * i + 6); if (a) buf.copy(out, o2 + a * num[i], o2 + a * i, o2 + a * i + a); }
  if (fin && nr === +(fk || 0)) { const f = fs.readFileSync(fin), g = Buffer.alloc(f.length); for (let i = 0; i < v; i++) if (f[i >> 3] >> (i & 7) & 1) g[num[i] >> 3] |= 1 << (num[i] & 7); fs.writeFileSync(fout, g); }
});
if (off !== buf.length) throw new Error('meta does not match bin'); fs.writeFileSync(path.join(dir, bin), out); console.log(dir, bin, 'sorted,', meta.length, 'parts');
