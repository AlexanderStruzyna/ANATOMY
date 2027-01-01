// Surgical wounds drawn on the skin of the 3D body: an incision that follows a vessel or a list of points, projected
// onto the skin surface, with the closure that was used. Used by built cases (buildkit.js) through a case's `wounds` list.
//   {along: [[vesselKey, u0, u1], ...] or pts: [[x, y, z], ...],   path under the skin, in body coordinates (cm)
//    dir: [x, y, z],            which way to look for the skin from that path (0,0,1 = the front of the body)
//    clo: 'staples' | 'nylon' | 'subq' | 'open' | 'vac' | 'shoelace' | 'graft',
//    w: gap in cm for the open kinds, base: 'muscle' | 'dusky' | 'fat',
//    gap: {a, b, w, base},      part of a closed wound that has come apart (a..b = 0..1 along it)
//    pus: 1, drain: 1, ooze: 1, pod: days since the operation (older wounds are paler)}
// setWounds(list) returns [{mid: [x, y, z], lo, hi, len, staples (how many were drawn)}] so the page can frame the wound and color the skin round it.
import * as THREE from './three.module.min.js';
import {S, get, vPoint} from './core.js?v=1032';

let group = null, rayMesh = null;
const M = {};
function mats() {
  if (M.staple) return;
  M.staple = new THREE.MeshStandardMaterial({color: 0xdfe5ea, metalness: 0.9, roughness: 0.28});
  M.line = new THREE.MeshStandardMaterial({color: 0x74201f, roughness: 0.55});
  M.lineOld = new THREE.MeshStandardMaterial({color: 0xb0736c, roughness: 0.6});
  M.nylon = new THREE.MeshStandardMaterial({color: 0x16245c, roughness: 0.45});
  M.strip = new THREE.MeshStandardMaterial({color: 0xf3f0e6, roughness: 0.85});
  M.glue = new THREE.MeshPhysicalMaterial({color: 0xcbb7d8, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.55});
  M.muscle = new THREE.MeshPhysicalMaterial({color: 0xa3262a, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.3, side: THREE.DoubleSide});
  M.dusky = new THREE.MeshPhysicalMaterial({color: 0x5b3845, roughness: 0.6, clearcoat: 0.2, side: THREE.DoubleSide});
  M.fat = new THREE.MeshPhysicalMaterial({color: 0xe6bf55, roughness: 0.5, clearcoat: 0.5, side: THREE.DoubleSide});
  M.edge = new THREE.MeshStandardMaterial({color: 0xc9806f, roughness: 0.6});
  M.foam = new THREE.MeshStandardMaterial({color: 0x17171a, roughness: 0.95, side: THREE.DoubleSide});
  M.drape = new THREE.MeshPhysicalMaterial({color: 0xdff1ff, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false});
  M.graft = new THREE.MeshStandardMaterial({color: 0xdba695, roughness: 0.7, side: THREE.DoubleSide});
  M.loop = new THREE.MeshStandardMaterial({color: 0x2f86dc, roughness: 0.4});
  M.pus = new THREE.MeshPhysicalMaterial({color: 0xdcd27c, roughness: 0.3, clearcoat: 0.6});
  M.tube = new THREE.MeshPhysicalMaterial({color: 0xf1f4f6, roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.9});
  M.blood = new THREE.MeshPhysicalMaterial({color: 0x6e0b0b, roughness: 0.25, clearcoat: 0.8});
  M.clear = new THREE.MeshPhysicalMaterial({color: 0xf0e3a6, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6});
  M.bowel = new THREE.MeshPhysicalMaterial({color: 0xd9938c, roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide});
}
const V = a => new THREE.Vector3(a[0], a[1], a[2]);

// the skin point above an inside point p, looking along d
const RC = new THREE.Raycaster();
function onSkin(p, d, far) {
  if (!rayMesh) { rayMesh = new THREE.Mesh(S.skin.geo, new THREE.MeshBasicMaterial({side: THREE.DoubleSide})); rayMesh.updateMatrixWorld(true); }
  RC.set(p, d); RC.far = far || 14; RC.near = 0;
  const h = RC.intersectObject(rayMesh, false);
  if (!h.length) return null;
  // the skin model has inner shells and hollow spaces (mouth, windpipe): the outside is the first face looking along d
  // that has nothing else within 2.5 cm beyond it
  const ex = h.filter(x => x.face);
  const hit = ex.find((x, i) => x.face.normal.dot(d) > 0.05 && !(ex[i + 1] && ex[i + 1].distance - x.distance < 2.5)) || ex.filter(x => x.face.normal.dot(d) > 0.05).pop() || h[h.length - 1];
  const n = hit.face.normal.clone(); if (n.dot(d) < 0) n.negate();
  return {p: hit.point.clone(), n};
}
function pathOf(w) {
  const raw = [];
  if (w.pts) for (const p of w.pts) raw.push(V(p));
  else for (const [k, u0, u1] of w.along) { const ob = S.vk[k]; if (!ob) continue; const n = Math.max(2, Math.round(Math.abs(u1 - u0) * ob.n)); for (let i = 0; i <= n; i++) raw.push(vPoint(k, u0 + (u1 - u0) * i / n)); }
  if (raw.length < 2) return null;
  const curve = new THREE.CatmullRomCurve3(raw, false, 'centripetal', 0.5), L = curve.getLength(), N = Math.max(6, Math.round(L / 0.45));
  const d = V(w.dir || [0, 0, 1]).normalize(), P = [], Nn = [];
  for (let i = 0; i <= N; i++) { const q = curve.getPointAt(i / N); if (w.shift) q.add(V(w.shift)); const h = onSkin(q, d, w.far); if (h) { P.push(h.p); Nn.push(h.n); } }
  if (P.length < 4) return null;
  // smooth the facets of the skin model out of the line, twice
  for (let k = 0; k < 5; k++) { const Q = P.map(p => p.clone()), Q2 = Nn.map(n => n.clone()); for (let i = 1; i < P.length - 1; i++) { P[i].copy(Q[i - 1]).add(Q[i]).add(Q[i]).add(Q[i + 1]).multiplyScalar(0.25); Nn[i].copy(Q2[i - 1]).add(Q2[i]).add(Q2[i + 1]).normalize(); } }
  // a collection under the wound lifts the skin (the page raises the skin by the same bump), and so does a swollen limb
  const mid0 = P[P.length >> 1].clone();
  if (w.swell) for (let i = 0; i < P.length; i++) { const d = P[i].distanceTo(mid0); if (d < w.swell[0]) P[i].addScaledVector(Nn[i], w.swell[1] * (0.5 + 0.5 * Math.cos(Math.PI * d / w.swell[0]))); }
  if (w.lift) for (let i = 0; i < P.length; i++) P[i].addScaledVector(Nn[i], w.lift);
  const T = P.map((p, i) => P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize());
  const B = T.map((t, i) => t.clone().cross(Nn[i]).normalize());
  let len = 0; const s = [0]; for (let i = 1; i < P.length; i++) { len += P[i].distanceTo(P[i - 1]); s.push(len); }
  return {P, N: Nn, T, B, s, len, mid0};
}
const at = (path, f) => {   // the frame at fraction f of the length
  const x = f * path.len; let i = 1; while (i < path.s.length - 1 && path.s[i] < x) i++;
  const a = i - 1, t = (x - path.s[a]) / Math.max(1e-6, path.s[i] - path.s[a]), L = (u, v) => u.clone().lerp(v, t);
  return {p: L(path.P[a], path.P[i]), n: L(path.N[a], path.N[i]).normalize(), t: L(path.T[a], path.T[i]).normalize(), b: L(path.B[a], path.B[i]).normalize()};
};
const lift = (f, h, side = 0) => f.p.clone().addScaledVector(f.n, h).addScaledVector(f.b, side);
function tube(pts, r, mat, seg = 6) { if (pts.length < 2) return null; return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5), Math.max(8, pts.length * 2), r, seg, false), mat); }
// a bar lying across the wound at frame f: half width hw, lifted h
function bar(f, hw, h, r, mat, skew = 0) { const a = lift(f, h, -hw).addScaledVector(f.t, -skew), b = lift(f, h, hw).addScaledVector(f.t, skew), mid = lift(f, h + hw * 0.35, 0); return tube([a, mid, b], r, mat, 5); }
// a ribbon across the path between fractions a and b: width(s) and height(s, across) give its shape
function ribbon(path, a, b, width, height, mat, cols = 6) {
  const rows = Math.max(8, Math.round((b - a) * path.len / 0.35)), pos = [], idx = [];
  for (let i = 0; i <= rows; i++) { const s = i / rows, f = at(path, a + (b - a) * s), w = width(s);
    for (let j = 0; j <= cols; j++) { const c = j / cols * 2 - 1, p = lift(f, height(s, c), c * w / 2); pos.push(p.x, p.y, p.z); } }
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const k = i * (cols + 1) + j; idx.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
const lens = s => Math.pow(Math.max(0, Math.sin(Math.PI * s)), 0.55);

function closedPart(g, path, a, b, w) {
  const n = Math.max(2, Math.round((b - a) * path.len / 0.4)), pts = []; for (let i = 0; i <= n; i++) pts.push(lift(at(path, a + (b - a) * i / n), 0.04));
  const old = (w.pod || 0) > 12, line = tube(pts, w.clo === 'subq' ? 0.035 : 0.05, old ? M.lineOld : M.line); if (line) g.add(line);
  const L = (b - a) * path.len;
  if (w.clo === 'staples') { const k = Math.max(2, Math.round(L / 0.65)); for (let i = 0; i < k; i++) { const m = bar(at(path, a + (b - a) * (i + 0.5) / k), 0.34, 0.07, 0.038, M.staple); if (m) g.add(m); } }
  else if (w.clo === 'nylon') { const k = Math.max(2, Math.round(L / 0.85)); for (let i = 0; i < k; i++) { const f = at(path, a + (b - a) * (i + 0.5) / k); const m = bar(f, 0.36, 0.05, 0.026, M.nylon); if (m) g.add(m);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), M.nylon); kn.position.copy(lift(f, 0.09, 0.3)); g.add(kn);
    const tail = tube([lift(f, 0.09, 0.3), lift(f, 0.2, 0.42).addScaledVector(f.t, 0.12)], 0.016, M.nylon, 4); if (tail) g.add(tail); } }
  else if (w.clo === 'subq') { const gl = ribbon(path, a, b, () => 0.55, () => 0.06, M.glue, 2); g.add(gl);
    const k = Math.max(2, Math.round(L / 1.6)); for (let i = 0; i < k; i++) { const s = a + (b - a) * (i + 0.5) / k, d = 0.11 / path.len; g.add(ribbon(path, Math.max(0, s - d), Math.min(1, s + d), () => 1.5, () => 0.075, M.strip, 2)); } }
}
function openPart(g, path, a, b, w, width, base) {
  const mat = base === 'fat' ? M.fat : base === 'dusky' ? M.dusky : base === 'bowel' ? M.bowel : M.muscle, bulge = base === 'fat' ? -0.02 : (base === 'bowel' ? 0.7 : 0.42) * Math.min(1, width / 4);
  g.add(ribbon(path, a, b, s => width * lens(s) + 0.05, (s, c) => 0.05 + bulge * lens(s) * (1 - c * c), mat, 8));
  // the cut edges: skin, with a line of yellow fat inside it
  for (const side of [-1, 1]) { const n = Math.max(6, Math.round((b - a) * path.len / 0.4)), e1 = [], e2 = [];
    for (let i = 0; i <= n; i++) { const s = i / n, f = at(path, a + (b - a) * s), hw = (width * lens(s) + 0.05) / 2; e1.push(lift(f, 0.09, side * (hw + 0.05))); e2.push(lift(f, 0.06, side * Math.max(0, hw - 0.08))); }
    const t1 = tube(e1, 0.085, M.edge), t2 = base === 'fat' ? null : tube(e2, 0.075, M.fat); if (t1) g.add(t1); if (t2) g.add(t2); }
}
function build(w) {
  const path = pathOf(w); if (!path) return null;
  const g = new THREE.Group(), clo = w.clo || 'staples', W = w.w || 5;
  if (['staples', 'nylon', 'subq'].includes(clo)) {
    if (w.gap) { closedPart(g, path, 0, w.gap.a, w); openPart(g, path, w.gap.a, w.gap.b, w, w.gap.w || 1.4, w.gap.base || 'fat'); closedPart(g, path, w.gap.b, 1, w); }
    else closedPart(g, path, 0, 1, w);
  } else if (clo === 'open') { openPart(g, path, 0, 1, w, W, w.base);
  } else if (clo === 'shoelace') { openPart(g, path, 0, 1, w, W, w.base);
    // one elastic vessel loop laced from side to side like a bootlace, held by a skin staple at every turn
    const k = Math.max(4, Math.round(path.len / 1.6)), pts = [];
    for (let i = 0; i <= k; i++) { const s = 0.04 + 0.92 * i / k, f = at(path, s), hw = (W * lens(s) + 0.05) / 2 + 0.45, side = i % 2 ? 1 : -1; pts.push(lift(f, 0.2, side * hw));
      const st = tube([lift(f, 0.1, side * (hw - 0.25)).addScaledVector(f.t, -0.28), lift(f, 0.22, side * hw), lift(f, 0.1, side * (hw - 0.25)).addScaledVector(f.t, 0.28)], 0.04, M.staple, 5); if (st) g.add(st); }
    const lace = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), pts.length * 6, 0.07, 6, false), M.loop); g.add(lace);
  } else if (clo === 'vac') { openPart(g, path, 0, 1, w, W, w.base);
    g.add(ribbon(path, 0.015, 0.985, s => (W * lens(s) + 0.05) * 0.96, (s, c) => 0.5 + 0.25 * lens(s) * (1 - c * c * 0.6), M.foam, 6));
    g.add(ribbon(path, 0, 1, s => W * lens(s) + 3.2, (s, c) => 0.12 + 0.72 * lens(s) * Math.max(0, 1 - c * c * 1.6), M.drape, 8));
    const f = at(path, 0.5), pad = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.28, 20), M.tube); pad.position.copy(lift(f, 0.95)); pad.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), f.n); g.add(pad);
    const tb = tube([lift(f, 1.05), lift(f, 1.5, 2.2), lift(f, 1.2, 5).addScaledVector(f.t, -3), lift(f, 0.6, 8).addScaledVector(f.t, -9)], 0.2, M.tube, 8); if (tb) g.add(tb);
  } else if (clo === 'graft') {
    g.add(ribbon(path, 0, 1, s => W * lens(s) + 0.05, (s, c) => 0.07 + 0.1 * lens(s) * (1 - c * c), M.graft, 8));
    // the meshed pattern of a split-thickness graft, and staples round its edge
    const k = Math.max(5, Math.round(path.len / 0.9));
    for (let i = 1; i < k; i++) { const s = i / k, f = at(path, s), hw = (W * lens(s)) / 2; if (hw < 0.3) continue; for (const sk of [-0.35, 0.35]) { const m = tube([lift(f, 0.12, -hw * 0.9).addScaledVector(f.t, -sk), lift(f, 0.2, 0), lift(f, 0.12, hw * 0.9).addScaledVector(f.t, sk)], 0.022, M.edge, 4); if (m) g.add(m); } }
    for (const side of [-1, 1]) for (let i = 0; i < k; i++) { const s = 0.05 + 0.9 * (i + 0.5) / k, f = at(path, s), hw = (W * lens(s) + 0.05) / 2;
      const st = tube([lift(f, 0.08, side * (hw - 0.22)), lift(f, 0.2, side * hw), lift(f, 0.08, side * (hw + 0.22))], 0.036, M.staple, 5); if (st) g.add(st); }
  }
  if (w.pus) for (let i = 0; i < 9; i++) { const f = at(path, (w.gap ? w.gap.a + (w.gap.b - w.gap.a) * (i + 0.5) / 9 : 0.3 + 0.4 * i / 8)); const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 + 0.05 * ((i * 7) % 3), 8, 6), M.pus); m.position.copy(lift(f, 0.1, ((i * 37) % 10 - 5) / 22)); m.scale.set(1.4, 1, 0.7); g.add(m); }
  if (w.ooze) for (let i = 0; i < 7; i++) { const f = at(path, 0.2 + 0.6 * i / 6); const m = new THREE.Mesh(new THREE.SphereGeometry(0.09 + 0.04 * (i % 3), 8, 6), M.blood); m.position.copy(lift(f, 0.07, ((i * 53) % 10 - 5) / 30)); m.scale.set(1.5, 0.8, 1); g.add(m); }
  if (w.clear) for (let i = 0; i < 8; i++) { const f = at(path, 0.25 + 0.5 * i / 7); const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 + 0.05 * (i % 3), 8, 6), M.clear); m.position.copy(lift(f, 0.08, ((i * 53) % 10 - 5) / 26)); m.scale.set(1.6, 0.7, 1.1); g.add(m); }
  if (w.drain) { const f = at(path, 0.96), o = lift(f, 0.05, 1.3).addScaledVector(f.t, 0.8);
    const tb = tube([o, lift(f, 0.5, 2.2).addScaledVector(f.t, 2), lift(f, 0.4, 3.2).addScaledVector(f.t, 5), lift(f, 0.3, 3.6).addScaledVector(f.t, 8)], 0.11, M.tube, 8); if (tb) g.add(tb);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), M.tube); bulb.scale.set(1.25, 1.7, 1); bulb.position.copy(lift(f, 0.4, 3.7).addScaledVector(f.t, 9.4)); g.add(bulb);
    const stitch = bar({p: o, n: f.n, t: f.t, b: f.b}, 0.2, 0.05, 0.025, M.nylon); if (stitch) g.add(stitch); }
  let staples = 0; g.traverse(o => { if (o.isMesh) { o.renderOrder = 4; if (o.material === M.staple) staples++; } });
  const box = new THREE.Box3().setFromPoints(path.P), mid = path.mid0;
  return {g, info: {mid: mid.toArray(), lo: box.min.toArray(), hi: box.max.toArray(), len: path.len, n: at(path, 0.5).n.toArray(), staples}};
}
export function setWounds(list) {
  const {root} = get();
  if (group) { root.remove(group); group.traverse(o => o.geometry && o.geometry.dispose()); group = null; }
  if (!list || !list.length || !S.skin) return [];
  mats(); group = new THREE.Group(); group.userData.wounds = 1; const out = [];
  for (const w of list) { let r = null; try { r = build(w); } catch (e) { console.error('wound', e); } if (r) { group.add(r.g); out.push({...r.info, w}); } }
  root.add(group);
  return out;
}
