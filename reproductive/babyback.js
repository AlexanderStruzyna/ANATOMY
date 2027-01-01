// babyback.js (2026-12-31)
// The baby of this model has a back made of separate rings with slits between them: a smooth sheet is laid over it, from the seat to the
// neck and around to the flanks, whose edges dive under the skin. g = the geometry as it was loaded (head at the origin, body along +y, face +z).
export function smoothBack(THREE, g) {
  const P = Array.from(g.attributes.position.array), I = Array.from(g.index.array), n = P.length / 3, NY = 40, NT = 31, y0 = 4.4, y1 = 22, T1 = 2.1, Z = 0.9, R = new Float32Array(NY * NT);
  const J = y => (y - y0) / (y1 - y0) * (NY - 1), K = t => (t + T1) / (2 * T1) * (NT - 1);
  for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2] - Z, t = Math.atan2(x, -z), r = Math.hypot(x, z), a = J(P[i * 3 + 1]), b = K(t); if (z > (P[i * 3 + 1] > 17 ? 1.4 : 9)) continue; for (let j = Math.max(0, Math.ceil(a - 1.7)); j <= Math.min(NY - 1, a + 1.7); j++) for (let k = Math.max(0, Math.ceil(b - 2)); k <= Math.min(NT - 1, b + 2); k++) R[j * NT + k] = Math.max(R[j * NT + k], r); }
  for (let s = 0; s < 8; s++) { const C = R.slice(); for (let j = 0; j < NY; j++) for (let k = 0; k < NT; k++) { let a = 0, w = 0; for (const [u, v, q] of [[0, 0, 2], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1]]) { const c = C[(j + u) * NT + k + v]; if (j + u < 0 || k + v < 0 || j + u >= NY || k + v >= NT || !c) continue; a += c * q; w += q; } if (w) R[j * NT + k] = a / w; } }
  for (let j = 0; j < NY; j++) for (let k = 0; k < NT; k++) { const y = y0 + (y1 - y0) * j / (NY - 1), t = -T1 + 2 * T1 * k / (NT - 1), e = Math.min(1, j / 3, (NY - 1 - j) / 3, k / 3, (NT - 1 - k) / 3), r = R[j * NT + k] * (1 - 0.3 * (1 - e) * (1 - e)) + 0.1; P.push(Math.sin(t) * r, y, Z - Math.cos(t) * r); }
  for (let j = 0; j < NY - 1; j++) for (let k = 0; k < NT - 1; k++) { const a = n + j * NT + k, b = a + 1, c = a + NT + 1, d = a + NT; I.push(a, d, b, b, d, c); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setIndex(I);
  for (const q in g.attributes) if (!/position|normal/.test(q)) { const a = g.attributes[q], v = new a.array.constructor(P.length / 3 * a.itemSize); v.set(a.array.subarray(0, n * a.itemSize)); o.setAttribute(q, new THREE.BufferAttribute(v, a.itemSize, a.normalized)); }
  o.computeVertexNormals(); o.computeBoundingBox(); o.computeBoundingSphere(); return o;
}
