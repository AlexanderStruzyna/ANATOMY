// cutlook.js: what the knife shows of a diseased vessel, for the step "Cut through at the problem" (vsteps.js).
// lesions3d.js knows the cross-section of every sick vessel (cross, reach, inner). Here it is painted point by point: the wall with its layers,
// the plaque, clot or torn lining in it, and the channel that is left for the blood.
//   faces(S, at, emb)             every vessel that the plane y = at goes through, true to size on the cut face of the 3D body: a THREE.Group, .userData.obs = the
//                              vessels it answers for (cutcap.js leaves them out: many vessel tubes are open where branches join, so it can't fill them)
//   spot(ob, l)                where along the vessel the lesion is at its worst: {w, p: [x, y, z]}
//   big(ob, l)                 the same cut enlarged, for the step picture: {cv, k: picture points per cm, labs: [[name, x, y]], half}
import * as THREE from './three.module.min.js';
import {cross, reach, inner, place, flapAt, CAST, SAC, clamp, mix, ease} from './lesions3d.js?v=931';
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const fine = (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 7, y * 2.3 + 3) * 0.4, step = (a, b, x) => ease((x - a) / (b - a)), bl = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// what is loose in the channel, by CAST number
const CLOT = {1: [[108, 20, 24], [150, 62, 54]], 2: [[92, 12, 22], [128, 30, 34]], 3: [[205, 178, 160], [160, 96, 88]], 4: [[196, 178, 112], [140, 88, 58]], 5: [[222, 196, 118], [236, 220, 168]]};
// the color at the point x (along N), y (along B) of the section o, z cm along the vessel from it; null outside. e: one picture point in cm
function dot(X, o, x, y, z, e, S1) {
  const s = 1 / Math.max(o.R, 0.05), g = fine(x * s * 9, y * s * 9), n = fine(x * s * 3 + 11, y * s * 3 + 5), h = Math.atan2(y, x), rho = Math.hypot(x, y), ro = reach(o, h);
  const m = ease(o.amt * 12), dx = x - o.lx, dy = y - o.ly; let s0 = rho - Math.max(0.1 * o.R, ro - o.t), s1 = s0; if (m > 0) { const q = inner(o, Math.atan2(dy, dx)); s1 = Math.hypot(dx, dy) - Math.hypot(q[0] - o.lx, q[1] - o.ly); } const d = mix(s0, s1, m);
  // a sac on a neck: its axis lies in the section
  if (S1) { const u = x * S1.c + y * S1.s, v = Math.hypot(-x * S1.s + y * S1.c, z), b = Math.hypot(u - S1.mid, v), nk = u > 0 && u < S1.mid && v < S1.neck * (1 + 0.25 * step(S1.mid * 0.5, S1.mid, u)), tw = Math.max(1.6 * e, 0.07 * S1.rd);
    if (b < S1.rd - tw || (nk && v < S1.neck - tw * 0.6)) { if (d >= 0 || rho > ro * 0.9) return blood(X, g, n, (b / S1.rd) ** 2 * 0.4); }
    else if (rho >= ro && (b < S1.rd || nk)) return bl([226, 160, 138], [188, 84, 70], g); }
  if (rho > ro) return null;
  if (d < 0) {
    const w = o.w + z; let r = Math.hypot(dx, dy) / Math.max(o.lr, 1e-4);
    for (const c of X.q) {
      if (CAST[c.how] && Math.abs(w - c.w) < c.L * 0.96) { const f = 0.9 + 0.05 * Math.sin(3 * h + c.f * 6) + 0.05 * Math.sin(5 * h + 2); if (r < f) { const k = CLOT[CAST[c.how]], a = Math.sin((r * 9 + n * 3.2) * (CAST[c.how] === 3 || CAST[c.how] === 1 ? 1.4 : 0.8)); return bl(k[0], k[1], clamp(0.5 + 0.5 * a, 0, 1) * 0.55 + 0.45 * g); } }
      if (c.how === 'flap' && Math.abs(w - c.w) < c.L) {
        const F = o.flap || (o.flap = [...Array(121)].map((_, i) => { const q = flapAt(X, c, o, i / 120, [0, 0, 0, 0, 0, 0]); return [q[0], q[1], q[4], q[5]]; })); let best = 1e9, side = 0; const cp = Math.cos(F[0][2]), sp = Math.sin(F[0][2]), ac = -x * sp + y * cp;
        for (const q of F) best = Math.min(best, Math.hypot(x - q[0], y - q[1])); let b2 = 1e9; for (const q of F) { const k = Math.abs(-q[0] * sp + q[1] * cp - ac); if (k < b2) { b2 = k; side = x * cp + y * sp - (q[0] * cp + q[1] * sp); } }
        if (F[0][3] > 0.05) { if (best < Math.max(1.4 * e, 0.055 * o.R)) return bl([236, 196, 170], [214, 140, 118], g); if (side > 0) return bl([70, 8, 22], [104, 20, 34], n); } }
    }
    return blood(X, g, n, r * r * 0.35);
  }
  const t = o.t, yy = (ro - rho) / t;                                    // 0 at the outside of the wall, 1 where the wall ends
  if (yy < 1 || !o.code) {
    let q = yy < 0.3 ? bl([226, 178, 150], [238, 208, 168], g) : X.art ? bl([192, 84, 72], [168, 58, 56], 0.5 + 0.5 * Math.sin(yy * 26 + n * 4)) : bl([158, 96, 120], [136, 74, 104], 0.5 + 0.5 * Math.sin(yy * 14 + n * 4)); if (d < 0.12 * t) q = [242, 214, 190]; return q;
  }
  const D = Math.max((ro - rho) - t + d, 1e-4), a = clamp(d / D, 0, 1), c = D; let q;
  if (o.code === 1 || o.code === 7) {                                    // fatty core under a pale cap, with chalk
    const cap = bl([240, 218, 194], [220, 170, 142], g), core = step(0.16, 0.3, a + 0.12 * (n - 0.5)) * step(1, 0.88, a) * step(0.1, 0.24, c * s); let f = bl([228, 188, 108], [244, 222, 156], g); if (o.code === 7) f = bl([204, 154, 124], [142, 64, 52], step(0.4, 0.7, n)); q = bl(cap, f, core); const ch = step(0.62, 0.66, fine(x * s * 2.1 + 4, y * s * 2.1 + 17)); q = bl(q, [240, 234, 222], ch * step(0.4, 0.55, a) * core); }
  else if (o.code === 2) q = bl([242, 214, 194], [220, 160, 142], 0.5 + 0.5 * Math.sin(a * 22 + n * 5));
  else if (o.code === 3) q = bl(bl([226, 158, 140], [178, 60, 56], step(0.4, 0.7, g)), [238, 200, 178], step(0.3, 0, a));
  else if (o.code === 4) q = bl(bl([88, 14, 14], [138, 42, 36], 0.5 + 0.5 * Math.sin(a * c * s * 30 + n * 5)), bl([146, 72, 54], [192, 126, 98], 0.5 + 0.5 * Math.sin(a * c * s * 30 + n * 5)), step(0.1, 0.9, a + 0.3 * (n - 0.5)));   // clot laid down in layers
  else if (o.code === 5) q = d < Math.max(1.3 * e, 0.12 * t) ? [238, 196, 172] : bl([48, 4, 10], [98, 14, 18], n);
  else q = bl([240, 235, 222], [214, 196, 170], g);                      // chalk
  return d < Math.max(1.2 * e, 0.02 * o.R) ? bl(q, [250, 226, 204], 0.6) : q;
}
const blood = (X, g, n, edge) => { const q = X.art ? bl([150, 16, 20], [182, 30, 30], g * 0.6 + n * 0.4) : bl([72, 46, 106], [98, 64, 134], g * 0.6 + n * 0.4); return bl(q, [30, 4, 10], edge); };
function sacOf(X, c) { if (!SAC[c.how]) return null; const R = c.R, rd = c.l.dome || R * c.s * 0.95, H = c.l.high || rd * 1.95; return {c: Math.cos(c.a), s: Math.sin(c.a), rd, neck: Math.min(R * 0.95, rd * (c.l.neck || 0.55)), mid: R + H - rd}; }
export function spot(ob, l) {
  const X = ob.sick, c = X && (X.q.find(q => q.l === l) || X.q[0]); if (!c) return null; let w = c.w; const o = {};
  if (c.how !== 'flap' && !CAST[c.how] && !SAC[c.how]) { const wide = (c.s > 1.01 && l.t === 'aneur'); let best = null; for (let i = -10; i <= 10; i++) { const v = clamp(c.w + c.L * 0.9 * i / 10, 0.02, ob.len - 0.02); cross(X, v, o); const k = wide ? -o.r : o.lr * (1 - 0.8 * (o.sq || 0)) + Math.abs(i) * 1e-4 * o.R; if (best === null || k < best) { best = k; w = v; } } }
  const p = place(ob.L, w, new Float64Array(12)); return {w, c, p: [p[0], p[1], p[2]]};
}
const WELL = {how: 'none', f: 0, a: 0, w: 0, L: 0.1, R: 1, l: {}};
export function faces(S, at, emb) {
  const G = new THREE.Group(); G.userData.obs = new Set(); G.name = 'cutlook'; const P = new Float64Array(12);
  for (const ob of S.ves) {
    if (!ob.mesh.visible) continue; const X = ob.sick || {ob, q: [WELL], art: ob.kind === 'a'}, r0 = Math.max(...ob.R), st = Math.max(0.03, 0.14 * r0), sac = X.q.map(c => [c, sacOf(X, c)]).filter(q => q[1]), runs = []; let run = null, big0 = Math.max(...X.q.map(c => c.s || 1)) * r0 * 2.6 + 0.6 + Math.max(0, ...sac.map(q => q[1].mid + q[1].rd));
    for (let w = 0; w <= ob.len; w += st) {
      place(ob.L, w, P); if (Math.abs(P[1] - at) > big0) { run = null; w += Math.max(0, (Math.abs(P[1] - at) - big0) * 0.9 - st); continue; }      // far from the knife: go on in longer steps
      const o = cross(X, w, {}), g = ob.gArr ? ob.gArr[Math.round(w / ob.len * (ob.n - 1))] || 1 : 1; if (g !== 1) for (const k of ['R', 'r', 'x', 'y', 't', 'lx', 'ly', 'lr']) o[k] *= g;
      const near = sac.find(q => Math.abs(w - q[0].w) < q[1].rd), r = Math.hypot(o.x, o.y) + o.r * 1.1 + (near ? near[1].mid + near[1].rd : 0); if (Math.abs(P[1] - at) > r) { run = null; continue; }
      if (!run) runs.push(run = {L: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9}); run.L.push({p: P.slice(), o, sc: near && Math.abs(w - near[0].w) <= st * 0.51 ? near[1] : null}); run.x0 = Math.min(run.x0, P[0] - r); run.x1 = Math.max(run.x1, P[0] + r); run.z0 = Math.min(run.z0, P[2] - r); run.z1 = Math.max(run.z1, P[2] + r);
    }
    for (const u of runs) { const m = face(X, u, at, st, ob.sick ? 200 : 90); if (m) { m.userData.cutlook = ob; G.add(m); } } G.userData.obs.add(ob);
  }
  for (const e of emb || []) { const m = lump(e, at); if (m) G.add(m); }
  return G;
}
// a clot stuck in the lung arteries (a case's list emb: points along the artery, r its thickness)
function lump(e, at) {
  const c = new THREE.CatmullRomCurve3(e.p.map(p => new THREE.Vector3(...p)), false, 'centripetal'), L = [], n = Math.ceil(c.getLength() / 0.08); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), r = e.r * (1 - (e.thin || 0.25) * i / n) * 1.02, h = r * r - (p.y - at) ** 2; if (h <= 0) continue; const q = Math.sqrt(h); L.push([p.x, p.z, q]); x0 = Math.min(x0, p.x - q); x1 = Math.max(x1, p.x + q); z0 = Math.min(z0, p.z - q); z1 = Math.max(z1, p.z + q); }
  if (!L.length) return null; const d = Math.max(x1 - x0, z1 - z0) / 180;
  return board(x0, z0, x1, z1, d, at, (x, z) => { let k = 1e9; for (const q of L) k = Math.min(k, Math.hypot(x - q[0], z - q[1]) / q[2]); if (k > 1 - 0.08 * noise(x * 6, z * 6)) return null; const g = fine(x * 14, z * 14), w = fine(x * 4 + 3, z * 4); return bl([84, 10, 20], [152, 66, 58], clamp(0.5 + 0.5 * Math.sin(k * 11 + w * 5), 0, 1) * 0.6 + 0.4 * g); }, 3);
}
// a flat picture on the plane y = at; paint(x, z) gives its color or null
function board(x0, z0, x1, z1, e, at, paint, ro) {
  const nx = Math.max(6, Math.ceil((x1 - x0) / e)), nz = Math.max(6, Math.ceil((z1 - z0) / e)), cv = document.createElement('canvas'); cv.width = nx; cv.height = nz; const c2 = cv.getContext('2d'), im = c2.createImageData(nx, nz); let any = 0;
  for (let j = 0, i4 = 0; j < nz; j++) for (let i = 0; i < nx; i++, i4 += 4) { const col = paint(x0 + (i + 0.5) * e, z0 + (j + 0.5) * e); if (!col) continue; im.data[i4] = col[0]; im.data[i4 + 1] = col[1]; im.data[i4 + 2] = col[2]; im.data[i4 + 3] = 255; any++; }
  if (any < 4) return null; c2.putImageData(im, 0, 0); const g = new THREE.BufferGeometry(), y = at - 0.012, X1 = x0 + nx * e, Z1 = z0 + nz * e; g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z0, X1, y, z0, X1, y, Z1, x0, y, Z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 2, 1, 0, 3, 2]);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({map: tx, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 - ro, polygonOffsetUnits: -10 * ro})); m.raycast = () => {}; m.renderOrder = ro; return m;
}
function face(X, u, at, st, res) {
  const {L, x0, x1, z0, z1} = u, wd = x1 - x0, hg = z1 - z0, hi = Math.max(wd, hg); if (hi > 40) return null; const e = Math.max(hi / Math.max(res, Math.min(400, 60 * hi / Math.min(wd, hg))), 0.006), sacs = L.filter(q => q.sc);
  const put = (q, sc, x, z) => { const p = q.p, a = x - p[0], b = at - p[1], c = z - p[2], t = a * p[3] + b * p[4] + c * p[5]; if (!sc && Math.abs(t) > st * 1.5) return null; return dot(X, q.o, a * p[6] + b * p[7] + c * p[8], a * p[9] + b * p[10] + c * p[11], sc ? t : 0, e, sc); };
  return board(x0, z0, x1, z1, e, at, (x, z) => { let best = 1e9, q = null; for (const k of L) { const p = k.p, a = x - p[0], b = at - p[1], c = z - p[2], d = a * a + b * b + c * c; if (d < best) { best = d; q = k; } }
    let col = put(q, null, x, z); if (!col) for (const k of sacs) { col = put(k, k.sc, x, z); if (col) break; } return col; }, X.q[0] === WELL ? 1 : 2);
}
export function drop(G) { for (const m of G.children) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } if (G.parent) G.parent.remove(G); }
const IS = {1: 'Plaque', 2: 'Scar tissue', 3: 'Swollen, inflamed wall', 4: 'Old clot in layers', 5: 'Blood inside the wall', 6: 'Calcium, hard as chalk', 7: 'Old, hardened blockage'}, CL = {1: 'Clot', 2: 'Clot', 3: 'Pale clot of platelets', 4: 'Infected clot', 5: 'Cholesterol bits'};
export function big(ob, l, H = 340) {
  const s = spot(ob, l); if (!s) return null; const X = ob.sick, c = s.c, o = cross(X, s.w, {}), sc = sacOf(X, c), far = Math.hypot(o.x, o.y) + o.r * 1.12; let cx = o.x * 0.6, cy = o.y * 0.6, half = far; if (sc) { const top = sc.mid + sc.rd; half = (top + o.R * 1.15) / 2; cx = sc.c * (top - o.R * 1.15) / 2; cy = sc.s * (top - o.R * 1.15) / 2; }
  // turned the way the body is seen: from above with the front at the bottom, or for a vessel that runs level, upright
  const F = place(ob.L, s.w, new Float64Array(12)), lv = Math.abs(F[4]) < 0.5, U = lv ? [F[7], F[10]] : [-F[8], -F[11]], ul = Math.hypot(...U) || 1; U[0] /= ul; U[1] /= ul; const V = [U[1], -U[0]]; { const d = lv && Math.abs(F[3]) > Math.abs(F[5]) ? V[0] * F[8] + V[1] * F[11] : V[0] * F[6] + V[1] * F[9]; if (d < 0) { V[0] *= -1; V[1] *= -1; } }
  half = Math.max(half, o.R * 1.25); const n = 440, e = 2 * half * 1.02 / n, cv = document.createElement('canvas'); cv.width = cv.height = n; const q = cv.getContext('2d'), im = q.createImageData(n, n);
  for (let j = 0, i4 = 0; j < n; j++) for (let i = 0; i < n; i++, i4 += 4) { const a = (i + 0.5 - n / 2) * e, b = (n / 2 - j - 0.5) * e, x = cx + a * V[0] + b * U[0], y = cy + a * V[1] + b * U[1], k = dot(X, o, x, y, 0, e, sc); if (!k) continue; im.data[i4] = k[0]; im.data[i4 + 1] = k[1]; im.data[i4 + 2] = k[2]; im.data[i4 + 3] = 255; }
  q.putImageData(im, 0, 0); const at = (x, y) => [((x - cx) * V[0] + (y - cy) * V[1]) / (2 * half * 1.02), -((x - cx) * U[0] + (y - cy) * U[1]) / (2 * half * 1.02)], labs = [], add = (t, x, y) => labs.push([t, ...at(x, y)]);       // places from the middle, as a part of the picture's side
  const cast = CAST[c.how] && Math.abs(s.w - c.w) < c.L * 0.96 ? CAST[c.how] : 0, thin = o.lr / o.R;
  if (sc) { add('Aneurysm: a thin-walled sac', sc.c * sc.mid, sc.s * sc.mid); add('Neck', sc.c * (o.R + (sc.mid - o.R) * 0.12), sc.s * (o.R + (sc.mid - o.R) * 0.12)); add('The artery it grows from', -sc.c * o.R * 0.3, -sc.s * o.R * 0.3); }
  else if (c.how === 'flap') { const f = flapAt(X, c, o, 0.5, [0, 0, 0, 0, 0, 0]), a = f[4]; add('True channel', Math.cos(a) * -0.45 * o.R, Math.sin(a) * -0.45 * o.R); add('Torn lining', f[0], f[1]); const u = (Math.hypot(f[0], f[1]) + o.r) / 2; add('False channel: blood between the layers', Math.cos(a) * u, Math.sin(a) * u); }
  else { if (cast) add(CL[cast], o.lx, o.ly); else add(l.t === 'aneur' ? 'Channel with moving blood' : thin < 0.72 || o.sq > 0.3 ? 'What is left for the blood' : 'Blood', o.lx, o.ly);
    if (o.code && o.amt > 0.05) { let b = 0, bh = c.a; for (let i = 0; i < 24; i++) { const h = i / 24 * 6.2832, r = reach(o, h) - o.t; let k = r; while (k > 0 && Math.hypot(k * Math.cos(h) - o.lx, k * Math.sin(h) - o.ly) > o.lr) k -= o.R * 0.03; if (r - k > b) { b = r - k; bh = h; } } const r = reach(o, bh) - o.t - b * 0.5; add(IS[o.code], Math.cos(bh) * r, Math.sin(bh) * r); } }
  { let h = c.a + 2.4, r = reach(o, h) - o.t * 0.5; add(ob.kind === 'a' ? 'Artery wall' : 'Vein wall', Math.cos(h) * r, Math.sin(h) * r); }
  return {cv, k: 1 / (2 * half * 1.02), labs, half};
}
