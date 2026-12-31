// vesselkit.js: the branching vessels of the vessels simulator (vesseltree.js and vascular/vessels.json) for the simulators that draw a few vessels
// of their own: hormones, digestive, reproductive. A hand-placed vessel used to be a straight tube with blunt ends that floated beside its parent.
// Here it is a branch of one joined wall: it grows out of its parent's wall with a rounded root, forks like the tree does, and its free end
// thins out in the tissue. The parent is usually a vessel the simulator draws as a mesh of its own (aorta, cava, iliac artery...): its course
// from vessels.json places the root (a "ghost"), nothing is drawn for it.
//   const by = await tree();                                 the vessels by key, fetched once ('../vascular/vessels.json'); null when it cannot be had
//   const out = build(THREE, by, {own, draw, ghosts, edit, bold});
//     own:    the simulator's own vessels: {k, n, kind: 'a' | 'v' | 'p' (artery, vein, portal vein), pts: [[x, y, z], ...] (or Vector3s), r: cm as one number,
//             a list per point or a function of the way (0 to 1), parent: a key (own or of the tree), 'auto' (the default: the nearest vessel of the family
//             whose wall an end touches; an artery roots by its first point, a vein by its last, unless the other end is the one that touches) or
//             null (a free vessel), tp: where on the parent (0 to 1, found when left out), dir: 'out' | 'in', e: how its ends look (vesseltree.js), ...any field}
//     draw:   keys of the tree to draw as well, as they are; their parents come along as ghosts
//     ghosts: keys of the tree that the simulator draws itself as meshes: their course places the roots, they are not drawn and not bent
//     edit:   {key: v => {...}}: a change to a vessel of the tree before it is built (a shorter course, another width...)
//     bold:   (r, v) => r: a width rule for the tree's vessels, as in the vessels simulator (the simulator's own widths stay as they are)
//   returns [{v, geo}] for every drawn vessel: its BufferGeometry (position, normal, index, aC: the point of the middle line that every vertex belongs
//   to, r3dAx: the direction of the wall, for the fibers of real3d.js) and the vessel itself (v.k, v.n, v.kind, v.P: a point every STEP cm,
//   v.R: the width at each, v.len, v.p: its parent, v.tree: true when it comes from the tree, v.own: true when it is the simulator's).
import {plan, samples, tube, STEP} from './vesseltree.js?v=5';
export {STEP};
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, hyp = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
const KIND = {a:'a', v:'v', p:'p', art:'a', artery:'a', vein:'v', portal:'p'};
let TREE = null;
export function tree(base = '../vascular/') {
  if (!TREE) TREE = fetch(base + 'vessels.json?v=5').then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.v) return null; const by = {}; for (const v of j.v) by[v.k] = v; return by; }).catch(e => { console.warn('vesselkit', e); return null; });
  return TREE;
}
// the nearest place of a middle line to a point: its distance d, way u (0 to 1 by length), point p and the width r there
function nearest(pts, R, q) {
  const n = pts.length, L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const len = L[n - 1] || 1e-6; let best = {d:Infinity, u:0, p:pts[0], r:R[0]};
  if (n === 1) return {d:hyp(q[0] - pts[0][0], q[1] - pts[0][1], q[2] - pts[0][2]), u:0, p:pts[0], r:R[0]};
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1], ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2];
    const t = l2 > 0 ? clamp(((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1] + (q[2] - a[2]) * ab[2]) / l2, 0, 1) : 0, p = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
    const d = hyp(q[0] - p[0], q[1] - p[1], q[2] - p[2]); if (d < best.d) best = {d, u:(L[i] + (L[i + 1] - L[i]) * t) / len, p, r:R[i] + (R[Math.min(i + 1, R.length - 1)] - R[i]) * t};
  }
  return best;
}
const family = k => k === 'a' ? 'a' : 'v', widest = v => Math.max(...v.r);
// the axis a vessel never runs along (the picture of the wall is laid on along the other two)
const axisOf = v => { const W = [0, 0, 0]; for (const t of v.T) { W[0] += t[0] ** 6; W[1] += t[1] ** 6; W[2] += t[2] ** 6; } return W[0] <= W[1] && W[0] <= W[2] ? 0 : W[2] <= W[1] ? 2 : 1; };

export function build(THREE, by, {own = [], draw = [], ghosts = [], edit = {}, bold = null, snap = 1.2} = {}) {
  const list = [], have = new Map();
  const take = (k, ghost) => {
    if (have.has(k)) { const v = have.get(k); if (!ghost) v.ghost = false; return v; }
    const s = by && by[k]; if (!s) { console.warn('vesselkit: the tree has no vessel', k); return null; }
    const v = {...s, name:s.n, pts:s.pts.map(p => p.slice()), r:s.r.slice(), ghost, tree:true, own:false, dir:(s.kind === 'a' || s.k === 'rpv' || s.k === 'lpv') ? 'out' : 'in'};   // (v.n becomes the number of samples in plan(): the name lives in v.name)
    if (edit[k]) edit[k](v);
    have.set(k, v); list.push(v);
    if (s.parent) { const p = take(s.parent, true); if (p) v.p = p; }
    return v;
  };
  for (const k of ghosts) take(k, true);
  for (const k of draw) take(k, false);
  for (const o of own) {
    const pts = o.pts.map(p => p.isVector3 ? [p.x, p.y, p.z] : [p[0], p[1], p[2]]), n = pts.length;
    const r = Array.isArray(o.r) ? o.r.slice() : typeof o.r === 'function' ? pts.map((_, i) => o.r(i / Math.max(1, n - 1))) : pts.map(() => o.r);
    const v = {...o, name:o.name || o.n, pts, r, kind:KIND[o.kind] || 'a', own:true, tree:false, ghost:false}; delete v.p;
    if (have.has(v.k)) console.warn('vesselkit: two vessels named', v.k);
    have.set(v.k, v); list.push(v);
  }
  // the parent of a simulator's own vessel: named, or the nearest vessel of the family whose wall one of its ends touches (the wide ones first, so that a
  // narrow one can root on a wider own vessel that has found its place; two own vessels of one width never take each other, else neither has a root)
  const ownOrder = list.filter(v => v.own).sort((a, b) => widest(b) - widest(a));
  for (const v of ownOrder) {
    if (v.parent === null || v.parent === false) continue;
    if (v.parent && v.parent !== 'auto') {
      const p = have.get(v.parent) || take(v.parent, true); if (!p) continue;
      v.p = p; if (!v.dir) v.dir = v.kind === 'a' ? 'out' : 'in';
      const i = v.dir === 'out' ? 0 : 1, h = nearest(p.pts, p.r, v.pts[i ? v.pts.length - 1 : 0]); if (v.tp == null) v.tp = h.u;
      if (h.d > 0.25 * h.r) { if (i) { v.pts.push(h.p.slice()); v.r.push(v.r[v.r.length - 1]); } else { v.pts.unshift(h.p.slice()); v.r.unshift(v.r[0]); } }      // the course reaches the parent's middle line
      continue;
    }
    let best = null;
    for (const c of list) {
      if (c === v || family(c.kind) !== family(v.kind) || widest(c) < 0.9 * widest(v)) continue;
      if (c.own && widest(c) < 1.25 * widest(v)) continue;     // another hand-placed vessel is a trunk only when it is clearly wider (else a sibling: the testicular beside the ovarian artery)
      let cyc = false; for (let q = c; q; q = q.p) if (q === v) { cyc = true; break; } if (cyc) continue;
      for (const i of [0, 1]) {
        const h = nearest(c.pts, c.r, v.pts[i ? v.pts.length - 1 : 0]), s = h.d - h.r;      // how far from the parent's wall
        if (s < Math.max(snap, 3 * v.r[i ? v.r.length - 1 : 0]) && (!best || s < best.s - 1e-6 || (Math.abs(s - best.s) < 1e-6 && widest(c) > widest(best.c)))) best = {c, i, h, s};
      }
    }
    if (!best) { if (v.dir == null) v.dir = v.kind === 'a' ? 'out' : 'in'; continue; }
    v.p = best.c; v.parent = best.c.k; v.dir = best.i ? 'in' : 'out'; v.tp = best.h.u;
    // the course begins (or ends) on the parent's middle line, as every branch of the tree does
    if (best.h.d > 0.25 * best.h.r) { if (best.i) { v.pts.push(best.h.p.slice()); v.r.push(v.r[v.r.length - 1]); } else { v.pts.unshift(best.h.p.slice()); v.r.unshift(v.r[0]); } }
  }
  for (const v of list) { if (v.ghost) v.stiff = true; if (v.e == null && v.own) { const thin = v.kind === 'a' ? v.r[v.r.length - 1] < 0.2 : v.r[0] < 0.2; v.e = v.dir === 'out' ? (thin ? 2 : 0) : (thin ? 6 : 0); } }
  const order = plan(list, (r, v) => v.own || !bold ? r : bold(r, v));
  const out = [];
  for (const v of order) {
    if (v.ghost) continue;
    const s = samples(v); v.P = s.P; v.T = s.T; v.N = s.N; v.B = s.B;
    const t = tube(v), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(t.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(t.nor, 3)); g.setIndex(new THREE.BufferAttribute(t.idx, 1));
    g.setAttribute('aC', new THREE.BufferAttribute(t.ctr, 3));
    const cnt = t.pos.length / 3, ax = new Int8Array(cnt * 4), si = t.way, A = -42 * (1 + axisOf(v));
    for (let q = 0; q < cnt; q++) { const T = v.T[clamp(Math.round(si[q]), 0, v.n - 1)]; ax[q * 4] = T[0] * 127; ax[q * 4 + 1] = T[1] * 127; ax[q * 4 + 2] = T[2] * 127; ax[q * 4 + 3] = A; }
    g.setAttribute('r3dAx', new THREE.BufferAttribute(ax, 4, true));
    g.userData.si = si; g.computeBoundingBox(); g.computeBoundingSphere();
    out.push({v, geo:g});
  }
  return out;
}
// several drawn vessels as one geometry (one mesh, one drawing call): the arcades of the bowel are 190 small vessels under four names
export function merge(THREE, geos) {
  if (geos.length === 1) return geos[0];
  const names = ['position', 'normal', 'aC', 'r3dAx'], out = new THREE.BufferGeometry(); let nv = 0, ni = 0;
  for (const g of geos) { nv += g.attributes.position.count; ni += g.index.count; }
  for (const nm of names) {
    const a0 = geos[0].attributes[nm], A = new a0.array.constructor(nv * a0.itemSize); let o = 0;
    for (const g of geos) { const a = g.attributes[nm]; A.set(a.array, o); o += a.array.length; }
    out.setAttribute(nm, new THREE.BufferAttribute(A, a0.itemSize, a0.normalized));
  }
  const I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let oi = 0, ov = 0;
  for (const g of geos) { const a = g.index.array; for (let i = 0; i < a.length; i++) I[oi + i] = a[i] + ov; oi += a.length; ov += g.attributes.position.count; }
  out.setIndex(new THREE.BufferAttribute(I, 1)); out.computeBoundingBox(); out.computeBoundingSphere(); return out;
}
// a point on a drawn vessel at a fraction of its way (0 = where it begins), for labels and animations
export function at(v, u) { const i = clamp(Math.round(u * (v.n - 1)), 0, v.n - 1); return [v.P[i * 3], v.P[i * 3 + 1], v.P[i * 3 + 2]]; }
