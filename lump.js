// Smooth light on lumps (clots, tumors, stones, pooled blood). three.js builds an icosahedron from separate triangles, so
// computeVertexNormals() on a bent one gives every triangle its own flat light and the lump looks like a cut gem.
// smooth(g) adds up the light direction over all corners that share a place. Call it instead of g.computeVertexNormals().
export function smooth(g) {
  const p = g.attributes.position, n = p.count, id = new Map(), at = new Int32Array(n), sum = []; g.computeVertexNormals(); const N = g.attributes.normal;
  g.computeBoundingSphere(); const q = 2e4 / (g.boundingSphere.radius || 1), a = [0, 0, 0], b = [0, 0, 0];
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * q) + ',' + Math.round(p.getY(i) * q) + ',' + Math.round(p.getZ(i) * q); let j = id.get(k); if (j === undefined) { j = sum.length; id.set(k, j); sum.push([0, 0, 0]); } at[i] = j; }
  if (!g.index) for (let i = 0; i + 2 < n; i += 3) { // big triangles count more
    for (let k = 0; k < 3; k++) { const f = k ? 'YZ'[k - 1] : 'X', v = 'get' + f; a[k] = p[v](i + 1) - p[v](i); b[k] = p[v](i + 2) - p[v](i); }
    const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; for (let k = 0; k < 3; k++) { const s = sum[at[i + k]]; s[0] += x; s[1] += y; s[2] += z; } }
  else for (let i = 0; i < n; i++) { const s = sum[at[i]]; s[0] += N.getX(i); s[1] += N.getY(i); s[2] += N.getZ(i); }
  for (let i = 0; i < n; i++) { const s = sum[at[i]], l = Math.hypot(...s) || 1; N.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); } N.needsUpdate = true; return g;
}
