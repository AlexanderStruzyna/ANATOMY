// Reads and writes the model of a simulator (its .bin and meta.json) part by part, for the tools that add or exchange parts.
import fs from 'fs'; import path from 'path'; import url from 'url';
export const root = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..', '..'), at = f => path.join(root, f), al4 = x => (x + 3) & ~3;
export function read(sim, bin) {                         // all parts of a model as they are, bytes and all
  const raw = JSON.parse(fs.readFileSync(at(sim + '/meta.json'))), meta = Array.isArray(raw) ? raw : raw.parts, layout = !Array.isArray(raw) ? 1 : 'w' in raw[0] ? 2 : 0, b = fs.readFileSync(at(sim + '/' + bin)); let off = 0;
  const parts = meta.map(m => { const q = b.subarray(off, off += m.v * 6); if (layout === 2) off = al4(off); const ix = b.subarray(off, off += m.t * (m.w ? 12 : 6)); if (layout === 2) off = al4(off); const a = b.subarray(off, off += m.v * (m.a || 0)); if (layout === 1 && off % 2) off++; if (layout === 2) off = al4(off); return {m, q, ix, a}; });
  if (off !== b.length) throw new Error(sim + ': meta does not match'); return {raw, layout, parts};
}
export function write(sim, bin, R) {
  const out = []; let off = 0; const put = b => { out.push(b); off += b.length; }, pad = n => { const k = Math.ceil(off / n) * n - off; if (k) put(Buffer.alloc(k)); };
  for (const p of R.parts) { put(p.q); if (R.layout === 2) pad(4); put(p.ix); if (R.layout === 2) pad(4); if (p.m.a) { put(p.a); if (R.layout) pad(R.layout === 1 ? 2 : 4); } }
  const meta = R.parts.map(p => p.m); fs.writeFileSync(at(sim + '/' + bin), Buffer.concat(out)); fs.writeFileSync(at(sim + '/meta.json'), JSON.stringify(R.layout === 1 ? Object.assign({}, R.raw, {parts:meta}) : meta)); return off;
}
export const places = (p, d = [0, 0, 0]) => { const q = new Uint16Array(Uint8Array.from(p.q).buffer), P = new Float32Array(p.m.v * 3); for (let i = 0; i < P.length; i++) P[i] = p.m.lo[i % 3] + q[i] * (p.m.hi[i % 3] - p.m.lo[i % 3]) / 65535 + d[i % 3]; return P; };
export const index = p => Uint32Array.from(p.m.w ? new Uint32Array(Uint8Array.from(p.ix).buffer) : new Uint16Array(Uint8Array.from(p.ix).buffer));
