// The meshes of the heart model (heart/heart.bin with heart/meta.json) for the tools in this folder: [{id, name, cat, pos, ix, a, k, n}]
import fs from 'fs';
export const H = new URL('../../heart/', import.meta.url);
export const lmk = JSON.parse(fs.readFileSync(new URL('lmk.json', H)));
const meta = JSON.parse(fs.readFileSync(new URL('meta.json', H))), raw = fs.readFileSync(new URL('heart.bin', H)), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length);
let off = 0; const pad = () => { off = (off + 3) & ~3; };
export const parts = meta.map(p => {
  const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6; pad();
  const ix = p.w ? new Uint32Array(buf.slice(off, off + p.t * 12)) : new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * (p.w ? 12 : 6); pad();
  const a = new Uint8Array(buf, off, p.v * p.a); off += p.v * p.a; pad();
  const pos = new Float32Array(p.v * 3); for (let i = 0; i < p.v * 3; i++) pos[i] = p.lo[i % 3] + q[i] * (p.hi[i % 3] - p.lo[i % 3]) / 65535; return {id:p.id, name:p.n, cat:p.c, pos, ix, a, k:p.a, n:p.v}; });
export const outer = fs.readFileSync(new URL('flow/outer.bin', H)), isOuter = i => (outer[i >> 3] >> (i & 7) & 1) === 1;   // is this point of the heart wall on the outside of the heart?
