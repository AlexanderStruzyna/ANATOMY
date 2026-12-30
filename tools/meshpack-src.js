
// ---- mesh unpacker for the ANATOMY simulators (tools/meshpack.mjs makes the .mpk files) ----
// An .mpk file is a gzipped, meshopt-coded copy of a simulator's .bin model, about half the size. unpackMesh() rebuilds
// a buffer with exactly the .bin layout (same parts, vertex order, triangle order and attributes), so the simulator's
// own parser reads it unchanged. Positions keep 14 of their 16 bits per part (error under 1/30000 of the part's size).
export async function unpackMesh(url, onProgress, expectLen) {
  if (typeof DecompressionStream === 'undefined' || typeof WebAssembly === 'undefined') return null;
  // weak signal: if no data arrives for 20 s the download is restarted (twice at most) instead of hanging forever
  let src = null;
  if (typeof url !== 'string') src = new Uint8Array(await new Response(new Blob([url]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());      // the bytes themselves instead of an address
  for (let attempt = 0; attempt < 3 && !src; attempt++) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null; let timer = 0;
    const arm = () => { clearTimeout(timer); if (ac) timer = setTimeout(() => ac.abort(), 20000); };
    try {
      arm();
      const res = await fetch(url, ac ? {signal: ac.signal, cache: attempt ? 'reload' : 'default'} : undefined);
      if (!res.ok || /html|text/.test(res.headers.get('content-type') || '')) { clearTimeout(timer); return null; }
      const total = +res.headers.get('content-length') || 0;
      // unzip while downloading (no second copy of the zipped file held in memory); count bytes for the progress bar
      let got = 0;
      const counted = res.body.pipeThrough(new TransformStream({transform(c, ctl) { arm(); got += c.length; if (onProgress && total) onProgress(Math.min(0.95, got / total)); ctl.enqueue(c); }}));
      src = new Uint8Array(await new Response(counted.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    } catch (e) { if (attempt === 2) throw e; console.warn('model download stalled, retrying', e); }
    clearTimeout(timer);
  }
  await MeshoptDecoder.ready;
  const H = new DataView(src.buffer, src.byteOffset, src.byteLength); let p = 0;
  const u32 = () => { const v = H.getUint32(p, true); p += 4; return v; };
  if (u32() !== 0x314b504d) throw new Error('not a mesh pack');
  const layout = u32(), n = u32(), len = u32();
  if (expectLen && len !== expectLen) throw new Error('mesh pack size ' + len + ' != ' + expectLen);
  const out = new Uint8Array(len), dv = new DataView(out.buffer); let off = 0;
  const blob = (l) => { const b = src.subarray(p, p + l); p += (l + 3) & ~3; return b; };
  for (let k = 0; k < n; k++) {
    const v = u32(), t = u32(), a_ = u32(), a = a_ & 255, w = u32(), drop = u32(), lI = u32(), lV = u32(), lP = u32(), lR = u32(), lA = u32();
    let lo = null, sc = null;   // layout 3: float32 positions quantised to 16 bits over the part's box
    if (layout === 3) { lo = [H.getFloat32(p, true), H.getFloat32(p + 4, true), H.getFloat32(p + 8, true)]; sc = [H.getFloat32(p + 12, true), H.getFloat32(p + 16, true), H.getFloat32(p + 20, true)]; p += 24; }
    const bI = blob(lI), bV = blob(lV), bP = blob(lP), bR = blob(lR), bA = blob(lA);
    const order = new Uint32Array(v); MeshoptDecoder.decodeIndexSequence(new Uint8Array(order.buffer), v, 4, bP);
    const vb = new Uint16Array(v * 4); MeshoptDecoder.decodeVertexBuffer(new Uint8Array(vb.buffer), v, 8, bV);
    const ix = new Uint32Array(t * 3); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(ix.buffer), t * 3, 4, bI);
    // positions back to their original slots
    const half = drop ? 1 << (drop - 1) : 0;
    if (layout === 3) {
      const f = new Float32Array(v * 3);
      for (let i = 0; i < v; i++) { const o = order[i] * 3; for (let j = 0; j < 3; j++) f[o + j] = lo[j] + vb[i*4+j] * sc[j]; }
      out.set(new Uint8Array(f.buffer), off); off += v * 12;
    } else {
      const q = new Uint16Array(v * 3);
      for (let i = 0; i < v; i++) { const o = order[i] * 3; q[o] = (vb[i*4] << drop) | half; q[o+1] = (vb[i*4+1] << drop) | half; q[o+2] = (vb[i*4+2] << drop) | half; }
      out.set(new Uint8Array(q.buffer), off); off += v * 6; if (layout === 2) off = (off + 3) & ~3;
    }
    // triangles: undo the codec's corner rotation, then map back to the original vertex numbers
    for (let i = 0; i < t; i++) {
      const r = lR ? (bR[i >> 2] >> ((i & 3) * 2)) & 3 : 0;
      let x = ix[i*3], y = ix[i*3+1], z = ix[i*3+2];
      if (r === 1) { const s = x; x = y; y = z; z = s; } else if (r === 2) { const s = z; z = y; y = x; x = s; }
      x = order[x]; y = order[y]; z = order[z];
      if (w) { dv.setUint32(off, x, true); dv.setUint32(off + 4, y, true); dv.setUint32(off + 8, z, true); off += 12; }
      else { dv.setUint16(off, x, true); dv.setUint16(off + 2, y, true); dv.setUint16(off + 4, z, true); off += 6; }
    }
    if (layout === 2) off = (off + 3) & ~3;
    if (a) {
      if (a_ > 255) { const s = (a + 3) & ~3, x = new Uint8Array(v * s); MeshoptDecoder.decodeVertexBuffer(x, v, s, bA); for (let i = 0; i < v; i++) { const o = off + order[i] * a; for (let j = 0; j < a; j++) out[o + j] = x[i * s + j]; } }
      else out.set(bA, off);
      off += v * a; if (layout === 1 && off % 2) off++; if (layout === 2) off = (off + 3) & ~3; }
  }
  if (off !== len) throw new Error('mesh pack layout mismatch ' + off + ' != ' + len);
  if (onProgress) onProgress(1);
  return out.buffer;
}
