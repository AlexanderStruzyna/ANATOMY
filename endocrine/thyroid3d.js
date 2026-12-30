// endocrine/thyroid3d.js: the thyroid built as it really is. The model's own lobes were unions of blobs with lumpy seams; here each
// lobe is one smooth cone-shaped ovoid (about 5 cm tall, 2 cm wide and 2 cm deep, the upper pole pointed, the lower pole blunt) whose
// inner face is moulded round the larynx and trachea, and the isthmus is a bridge over the second to fourth tracheal rings. The lobes
// keep the places and sizes of the model's parts, so the vessels, nerves and parathyroids still fit round them.
export function thyroid(THREE, parts) {
  const by = {}; for (const p of parts) by[p.id] = p;
  const R = by.thyR, L = by.thyL, I = by.thyI; if (!R || !L || !I || !R.geo || !L.geo || !I.geo) return;
  const walls = parts.filter(p => p.geo && /^(Trachea|Thyroid cartilage|Cricoid cartilage|Larynx)$/.test(p.n || ''));
  // the airway: its middle line (x, z) through the neck, and per level and side how far its wall reaches from that line
  let cx = 0, cz = 10.6, n = 0; const tr = walls.find(p => p.n === 'Trachea');
  if (tr) { const P = tr.geo.attributes.position.array; cx = 0; cz = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 135.5 && P[i + 1] < 141.5) { cx += P[i]; cz += P[i + 2]; n++; } if (n) { cx /= n; cz /= n; } else { cx = 0; cz = 10.6; } }
  const Y0 = 134, DY = 0.2, NB = 50, reach = [new Float32Array(NB).fill(1.1), new Float32Array(NB).fill(1.1)], front = new Float32Array(NB).fill(1.1);
  for (const p of walls) { const P = p.geo.attributes.position.array;
    for (let i = 0; i < P.length; i += 3) { const b = Math.floor((P[i + 1] - Y0) / DY); if (b < 0 || b >= NB) continue; const dx = P[i] - cx, dz = P[i + 2] - cz, r = Math.hypot(dx, dz);
      if (Math.abs(dx) > 0.45 * Math.abs(dz)) { const s = dx < 0 ? 0 : 1; if (r > reach[s][b]) reach[s][b] = r; }   // the sides of the airway, where the lobes lie
      if (dz > 0 && Math.abs(dx) < 0.6 && r > front[b]) front[b] = r; } }   // its front, where the isthmus lies
  for (const a of [reach[0], reach[1], front]) { for (let k = 0; k < 2; k++) { const c = Float32Array.from(a); for (let b = 1; b < NB - 1; b++) a[b] = Math.max(c[b], 0.5 * (c[b - 1] + c[b + 1])); } }   // smooth
  const at = (a, y) => { const f = (y - Y0) / DY, b = Math.max(0, Math.min(NB - 2, Math.floor(f))), t = Math.max(0, Math.min(1, f - b)); return a[b] * (1 - t) + a[b + 1] * t; };
  // a vertex that would lie inside the airway is moved out to its wall, plus a little room for the capsule and the fascia
  function mould(pos, gap) {
    for (let i = 0; i < pos.length; i += 3) { const y = pos[i + 1], dx = pos[i] - cx, dz = pos[i + 2] - cz, r = Math.hypot(dx, dz); if (r < 1e-4) continue;
      const side = dx < 0 ? 0 : 1, lateral = Math.abs(dx) > 0.45 * Math.abs(dz), obs = (lateral ? at(reach[side], y) : Math.max(at(front, y), dz > 0 ? 0 : at(reach[side], y))) + gap;
      if (r < obs) { pos[i] = cx + dx * obs / r; pos[i + 2] = cz + dz * obs / r; } }
  }
  function grid(NU, NV, f, closed) {   // f(u, v) -> [x, y, z]; closed: the rings wrap round (no seam)
    const pos = new Float32Array(NU * NV * 3), idx = []; let k = 0;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const q = f(i / NU, j / (NV - 1)); pos[k++] = q[0]; pos[k++] = q[1]; pos[k++] = q[2]; }
    for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) { const i1 = (i + 1) % NU, a = j * NU + i, b = j * NU + i1, c = (j + 1) * NU + i, d = (j + 1) * NU + i1; idx.push(a, c, b, b, c, d); }
    return [pos, idx];
  }
  function finish(p, pos, idx) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingBox();
    if (p.geo.dispose) p.geo.dispose(); p.geo = g; p.v = pos.length / 3; p.t = idx.length / 3; p.lo = g.boundingBox.min.toArray(); p.hi = g.boundingBox.max.toArray();
  }
  // a lobe: y from its lower to its upper pole; widest a little below the middle; the upper pole leans out and back onto the larynx
  function lobe(p, sgn) {
    const lo = p.lo, hi = p.hi, y0 = lo[1], h = hi[1] - lo[1], x0 = 0.5 * (lo[0] + hi[0]), z0 = 0.5 * (lo[2] + hi[2]), a = 0.5 * (hi[0] - lo[0]) * 0.98, b = 0.5 * (hi[2] - lo[2]) * 0.96;
    const [pos, idx] = grid(48, 46, (u, v) => {
      const f = Math.max(0.03, v < 0.42 ? Math.sqrt(Math.max(0, 1 - Math.pow((0.42 - v) / 0.42, 2))) : Math.pow((1 - v) / 0.58, 0.62)), ang = u * Math.PI * 2;
      const w = v < 0.42 ? 1 : 1 - 0.12 * (v - 0.42) / 0.58;   // the upper part is a little slimmer front to back
      return [x0 + sgn * 0.22 * (v - 0.45) + a * f * Math.cos(ang), y0 + h * v, z0 - 0.3 * (v - 0.5) + b * f * w * Math.sin(ang)];
    }, true);
    mould(pos, 0.12); finish(p, pos, idx);
  }
  lobe(R, -1); lobe(L, 1);
  // the isthmus: a flat bridge across the front of the trachea between the lower thirds of the lobes, its ends buried in them
  { const lo = I.lo, hi = I.hi, yc = 0.5 * (lo[1] + hi[1]), hh = 0.5 * (hi[1] - lo[1]) * 1.05, th = 0.26, x1 = Math.max(Math.abs(lo[0] - cx), Math.abs(hi[0] - cx)) + 0.3;
    const [pos, idx] = grid(20, 44, (u, v) => {
      const x = cx - x1 + 2 * x1 * v, end = Math.min(1, Math.min(v, 1 - v) / 0.12), e = Math.max(0.15, Math.sqrt(Math.max(0, 1 - Math.pow(1 - end, 2)))), ang = u * Math.PI * 2;
      const zf = cz + Math.sqrt(Math.max(at(front, yc) * at(front, yc) - (x - cx) * (x - cx), 0.09));
      return [x, yc + hh * e * Math.sin(ang), zf + 0.05 + th * (0.5 + 0.5 * Math.cos(ang)) * e];
    }, true);
    mould(pos, 0.06); finish(I, pos, idx); }
}
