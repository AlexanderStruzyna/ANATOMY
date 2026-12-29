// teeth3d.js: the 28 teeth, for simulators whose own pack has none (nerves, vessels). The file is written by tools/skin/teeth.py.
export async function teeth(THREE) {                     // [{n: name, geo}], in the space all body simulators share
  const res = await fetch(new URL('./fine/teeth.bin?v=1', import.meta.url)); if (!res.ok) throw new Error('teeth ' + res.status);
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(buf).getUint32(0, true), list = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = new Uint8Array(buf, 4 + n); let o = 0;
  const line = (m, put) => { let v = 0; for (let i = 0; i < m; i++) { v = (v + B[o + i] + (B[o + m + i] << 8)) & 65535; put(i, v); } o += m * 2; };
  return list.map(t => {
    const pos = new Float32Array(t.v * 3), idx = new Uint16Array(t.t * 3); for (let k = 0; k < 3; k++) line(t.v, (i, v) => { pos[i * 3 + k] = t.lo[k] + v / 2047 * (t.hi[k] - t.lo[k]); }); for (let k = 0; k < 3; k++) line(t.t, (i, v) => { idx[i * 3 + k] = v; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals(); geo.computeBoundingBox(); return {n: t.n, geo};
  });
}
