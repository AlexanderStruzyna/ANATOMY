// Packs a simulator's .bin model into a smaller .mpk file read by meshpack.js (unpackMesh).
//   cd tools && npm i meshoptimizer@1.3.0 && node meshpack.mjs ../heart heart.bin      (writes ../heart/heart.mpk)
//   node meshpack.mjs --lib    rebuilds tools/meshpack.js from the meshopt decoder + meshpack-src.js
// Layouts (from meta.json): 0 = q, idx (MSK)   1 = q, idx, attr, pad to 2 (parts dict)   2 = q, align4, idx(u16/u32), align4, attr, align4
// The packed file is verified by unpacking it with the browser code and comparing with the .bin (positions to 14 bits).
import {MeshoptEncoder as E} from 'meshoptimizer';
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url));
const DROP = +(process.env.DROP ?? 0), STEP = +(process.env.STEP ?? 0);     // DROP: low bits of every position left out; STEP: or as many as a step of this size (in the model's units) allows, part by part
const dropOf = m => STEP && m.hi ? Math.max(0, Math.min(6, Math.floor(Math.log2(STEP * 65535 / Math.max(m.hi[0] - m.lo[0], m.hi[1] - m.lo[1], m.hi[2] - m.lo[2]))))) : DROP;
if (process.argv[2] === '--lib') {
  const dec = fs.readFileSync(path.join(here, 'node_modules/meshoptimizer/meshopt_decoder.mjs'), 'utf8').replace(/export \{ MeshoptDecoder \};\s*$/, '');
  fs.writeFileSync(path.join(here, 'meshpack.js'), dec + fs.readFileSync(path.join(here, 'meshpack-src.js'), 'utf8'));
  console.log('wrote meshpack.js'); process.exit(0);
}
await E.ready;
const [dir, binName] = process.argv.slice(2);
let meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json')));
let layout = 0;
if (!Array.isArray(meta)) { meta = meta.parts; layout = 1; } else if ('w' in meta[0]) layout = 2;
const buf = fs.readFileSync(path.join(dir, binName)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
const parts = []; let off = 0;
const al4 = x => (x + 3) & ~3;
for (const m of meta) {
  const v = m.v, t = m.t, a = m.a || 0, w = m.w ? 1 : 0, drop = dropOf(m);
  const q = new Uint16Array(ab.slice(off, off + v * 6)); off += v * 6; if (layout === 2) off = al4(off);
  const ix = w ? new Uint32Array(ab.slice(off, off + t * 12)) : new Uint16Array(ab.slice(off, off + t * 6)); off += t * (w ? 12 : 6); if (layout === 2) off = al4(off);
  let attr = new Uint8Array(0);
  if (a) { attr = new Uint8Array(ab.slice(off, off + v * a)); off += v * a; if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off); }
  // vertex order of first use (unused vertices last); the order itself is stored so the original numbering comes back
  const inv = new Int32Array(v).fill(-1), order = new Uint32Array(v); let n = 0;
  for (const i of ix) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  for (let i = 0; i < v; i++) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  const nix = new Uint32Array(t * 3); for (let k = 0; k < t * 3; k++) nix[k] = inv[ix[k]];
  const vb = new Uint16Array(v * 4); for (let k = 0; k < v; k++) for (let j = 0; j < 3; j++) vb[k*4+j] = q[order[k]*3+j] >> drop;
  const bI = E.encodeIndexBuffer(new Uint8Array(nix.buffer), t * 3, 4);
  const bV = E.encodeVertexBufferLevel(new Uint8Array(vb.buffer), v, 8, 3, 1);
  const bP = E.encodeIndexSequence(new Uint8Array(order.buffer), v, 4);
  // the index codec may rotate a triangle's corners: record the rotation that restores the original
  const { MeshoptDecoder: D } = await import('meshoptimizer'); await D.ready;
  const dix = new Uint32Array(t * 3); D.decodeIndexBuffer(new Uint8Array(dix.buffer), t * 3, 4, bI);
  const rot = new Uint8Array((t + 3) >> 2); let anyR = false;
  for (let i = 0; i < t; i++) {
    const [x, y, z] = [dix[i*3], dix[i*3+1], dix[i*3+2]], o = [nix[i*3], nix[i*3+1], nix[i*3+2]];
    let r = -1; if (x === o[0] && y === o[1] && z === o[2]) r = 0; else if (y === o[0] && z === o[1] && x === o[2]) r = 1; else if (z === o[0] && x === o[1] && y === o[2]) r = 2;
    if (r < 0) throw new Error('index codec changed a triangle in ' + m.id);
    if (r) { rot[i >> 2] |= r << ((i & 3) * 2); anyR = true; }
  }
  // the attribute bytes go through the same codec, point by point in the order of first use (bit 8 of a says so): about a third smaller
  let bA = attr; if (a) { const s = al4(a), x = new Uint8Array(v * s); for (let k = 0; k < v; k++) for (let j = 0; j < a; j++) x[k * s + j] = attr[order[k] * a + j]; bA = E.encodeVertexBufferLevel(x, v, s, 3, 1); }
  parts.push({v, t, a: a ? a | 256 : 0, w, drop, bI, bV, bP, bR: anyR ? rot : new Uint8Array(0), bA});
}
if (off !== buf.length) throw new Error('meta does not match bin: ' + off + ' vs ' + buf.length);
const chunks = []; const U = (...xs) => chunks.push(Buffer.from(new Uint32Array(xs).buffer));
const B = b => { chunks.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); const pad = al4(b.byteLength) - b.byteLength; if (pad) chunks.push(Buffer.alloc(pad)); };
U(0x314b504d, layout, parts.length, buf.length);
for (const p of parts) { U(p.v, p.t, p.a, p.w, p.drop, p.bI.length, p.bV.length, p.bP.length, p.bR.length, p.bA.length); B(p.bI); B(p.bV); B(p.bP); B(p.bR); B(p.bA); }
const raw = Buffer.concat(chunks), gz = zlib.gzipSync(raw, {level: 9});
const outName = binName.replace(/\.bin$/, '.mpk'); fs.writeFileSync(path.join(dir, outName), gz);
// verify with the browser unpacker
const lib = path.join(here, 'meshpack.js');
const mod = await import(url.pathToFileURL(lib).href + '?t=' + Date.now());
globalThis.fetch = async () => new Response(gz, {headers: {'content-type': 'application/octet-stream'}});
const back = new Uint8Array(await mod.unpackMesh('x', null, buf.length)), orig = new Uint8Array(ab);
// compare: everything exact except the low DROP bits of positions
const mask = new Uint8Array(orig.length).fill(255); off = 0;
for (const m of meta) { for (let k = 0; k < m.v * 3; k++) mask[off + k * 2] = 0xff & ~((1 << dropOf(m)) - 1); off += m.v * 6; if (layout === 2) off = al4(off); off += m.t * (m.w ? 12 : 6); if (layout === 2) off = al4(off); if (m.a) { off += m.v * m.a; if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off); } }
let bad = 0; for (let i = 0; i < orig.length; i++) if ((orig[i] & mask[i]) !== (back[i] & mask[i])) { if (bad++ < 5) console.log('diff at', i, orig[i], back[i]); }
console.log(dir, 'layout', layout, 'parts', parts.length, 'bin', buf.length, '-> mpk', gz.length, (100 * gz.length / buf.length).toFixed(0) + '%', 'gzip-only', zlib.gzipSync(buf, {level: 9}).length, bad ? 'MISMATCH ' + bad : 'verified');
if (bad) process.exit(1);
