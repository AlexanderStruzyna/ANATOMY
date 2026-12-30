// Packs the brain simulator's model: brain-sim/brain.bin (positions as float32, triangles as uint32, sizes in BRAIN_META of index.html) into
// brain-sim/brain.mpk (meshopt + gzip, read by meshpack.js). Run it after every change of brain.bin and raise ?v= of both in brain-sim/index.html:
//   cd tools && npm i meshoptimizer@1.3.0 && node brainpack.mjs
import {MeshoptEncoder as E, MeshoptDecoder as D} from 'meshoptimizer';
import fs from 'fs'; import zlib from 'zlib'; import path from 'path'; import url from 'url';
const here = path.dirname(url.fileURLToPath(import.meta.url)), dir = path.join(here, '../brain-sim'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const META = JSON.parse(html.match(/const BRAIN_META=(\[[^;]*\]);/)[1]), raw = fs.readFileSync(path.join(dir, 'brain.bin')), ab = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
await E.ready; await D.ready;
const chunks = []; const U = (...xs) => chunks.push(Buffer.from(new Uint32Array(xs).buffer)); const F = (...xs) => chunks.push(Buffer.from(new Float32Array(xs).buffer));
const B = b => { chunks.push(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); const pad = ((b.byteLength + 3) & ~3) - b.byteLength; if (pad) chunks.push(Buffer.alloc(pad)); };
U(0x314b504d, 3, META.length, raw.length);
let off = 0, maxErr = 0;
for (const [v, t] of META) {
  const p = new Float32Array(ab.slice(off, off + v * 12)); off += v * 12;
  const ix = new Uint32Array(ab.slice(off, off + t * 12)); off += t * 12;
  const lo = [0, 1, 2].map(j => { let a = Infinity; for (let i = j; i < p.length; i += 3) a = Math.min(a, p[i]); return a; });
  const hi = [0, 1, 2].map(j => { let a = -Infinity; for (let i = j; i < p.length; i += 3) a = Math.max(a, p[i]); return a; });
  const sc = [0, 1, 2].map(j => Math.fround((hi[j] - lo[j]) / 65535) || 1);
  const inv = new Int32Array(v).fill(-1), order = new Uint32Array(v); let n = 0;
  for (const i of ix) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  for (let i = 0; i < v; i++) if (inv[i] < 0) { inv[i] = n; order[n++] = i; }
  const nix = new Uint32Array(t * 3); for (let k = 0; k < t * 3; k++) nix[k] = inv[ix[k]];
  const vb = new Uint16Array(v * 4), Q = STEP => { for (let k = 0; k < v; k++) for (let j = 0; j < 3; j++) { const u = (p[order[k] * 3 + j] - Math.fround(lo[j])) / sc[j], g = Math.max(1, Math.round(STEP / sc[j])); vb[k * 4 + j] = Math.max(0, Math.min(65535, Math.round(u / g) * g)); } };
  Q(+(process.env.STEP || 0.0004));                      // positions in steps of 0.004 mm: nobody sees it, and it packs better
  const bI = E.encodeIndexBuffer(new Uint8Array(nix.buffer), t * 3, 4), bV = E.encodeVertexBufferLevel(new Uint8Array(vb.buffer), v, 8, 3, 1), bP = E.encodeIndexSequence(new Uint8Array(order.buffer), v, 4);
  const dix = new Uint32Array(t * 3); D.decodeIndexBuffer(new Uint8Array(dix.buffer), t * 3, 4, bI);
  const rot = new Uint8Array((t + 3) >> 2); let anyR = false;
  for (let i = 0; i < t; i++) {
    const x = dix[i*3], y = dix[i*3+1], z = dix[i*3+2], o0 = nix[i*3], o1 = nix[i*3+1], o2 = nix[i*3+2];
    const r = (x === o0 && y === o1 && z === o2) ? 0 : (y === o0 && z === o1 && x === o2) ? 1 : (z === o0 && x === o1 && y === o2) ? 2 : -1;
    if (r < 0) throw new Error('index codec changed a triangle'); if (r) { rot[i >> 2] |= r << ((i & 3) * 2); anyR = true; }
  }
  const bR = anyR ? rot : new Uint8Array(0);
  U(v, t, 0, 1, 0, bI.length, bV.length, bP.length, bR.length, 0); F(...lo, ...sc); B(bI); B(bV); B(bP); B(bR);
}
const gz = zlib.gzipSync(Buffer.concat(chunks), {level: 9});
// read it back with the unpacker of the page
const mod = await import(url.pathToFileURL(path.join(here, 'meshpack.js')).href + '?t=' + Date.now());
globalThis.fetch = async () => new Response(gz, {headers: {'content-type': 'application/octet-stream'}});
const back = await mod.unpackMesh('x', null, raw.length); off = 0;
for (const [v, t] of META) {
  const a = new Float32Array(ab, off, v * 3), b = new Float32Array(back, off, v * 3); for (let i = 0; i < a.length; i++) maxErr = Math.max(maxErr, Math.abs(a[i] - b[i])); off += v * 12;
  const c = new Uint32Array(ab, off, t * 3), d = new Uint32Array(back, off, t * 3); for (let i = 0; i < c.length; i++) if (c[i] !== d[i]) throw new Error('index mismatch'); off += t * 12;
}
if (maxErr > 0.001) throw new Error('position error ' + maxErr);
fs.writeFileSync(path.join(dir, 'brain.mpk'), gz); console.log('brain.mpk', gz.length, 'raw', raw.length, 'max error', maxErr.toFixed(5), 'cm');
