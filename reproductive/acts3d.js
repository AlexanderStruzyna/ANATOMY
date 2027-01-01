// What the 3D model acts out at every step (2027-01-01, Alex: "the 3d model does nothing, it should show more animations in each step,
// whats happening and what to do"). Two parts:
//   1. more acts for stepfx.js, made of real shapes: gloved hands, bleeding that runs and pools, the small arteries of the placental bed that
//      open and are squeezed shut, bacteria and white cells, organs that twist, move, swell or come out, the heart of the baby, an opening cervix;
//   2. the director: run(stage, case) cuts the text of a stage into short scenes, one for each sentence, and lets the model act that sentence out
//      (RULES: words -> acts). A sentence about numbers or history falls back on the illness of this case (ill) or on its recovery (heal), so the
//      model is never still. The caption at the bottom (#actcap) says the sentence; what to do at this stage (todo)
//      stands in the step bar (timeline.js) and, in a lesson, in the text beside the model.
// A new act: add it to FX.B below ({tick(t, u), done()}, t in seconds since the scene began). New words: add a line to RULES.
import * as C from './core.js?v=1112';
import * as FX from './stepfx.js?v=1112';
import {TX} from './tx.js?v=1112';
const {S, THREE} = C, B = FX.B, {put, bmat, objFor, sizeOf, drop, lab, placeLab, where} = FX;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
const rnd = (() => { let a = 7; return () => { a = a * 16807 % 2147483647; return a / 2147483647; }; })();
const COL = {blood:'#8a0a14', bright:'#d01626', pus:'#d8c04a', abx:'#5dff8a', drug:'#40e0ff', utero:'#c77dff', hormone:'#ffd166', ok:'#3ddc84', bad:'#ff3040', pain:'#ff8a3a', fluid:'#9fdcff', urine:'#ffe66a', dusky:'#3a1030', pale:'#e8d8e0', milk:'#fff4dc'};
const solid = (col, o = {}) => new THREE.MeshStandardMaterial({color:new THREE.Color(col), roughness:0.42, metalness:0, ...o});

// ---------- places ----------
const pg = () => { const g = C.pregGroup(); return g && g.g.visible ? g : null; };
const fr = () => C.pregInfo(), ut = () => pg() ? 'gravid' : 'uterus', cx = () => pg() && S.preg?.labor ? 'cervix_lab' : 'cervix';
const off = () => pg()?.g.position || V(), thick = () => S.preg?.pp ? (S.preg.boggy ? 1.6 : 2.6) : 0.8;
const dirOf = (phi, th) => V(Math.sin(phi) * Math.cos(th), -Math.cos(phi), Math.sin(phi) * Math.sin(th));
function along(k) { const f = fr(); if (f) return f.I.clone().addScaledVector(f.ax, f.H * k).add(off()); const u = where('uterus'), c = where('cervix'); return u && c ? c.lerp(u, k * 1.5) : V(0, 84, 8); }   // 0 the mouth of the womb, 1 its top
function bed(dp = 0, dt = 0, inset = 0) { const f = fr(); if (!f) return where('endometrium') || where('uterus'); const s = C.PLAC[S.preg?.plac || 'fundal']; return C.wallPt(f, dirOf(s.phi + dp, s.th + dt), inset).add(off()); }
function outlet() { const v = S.byId.vagina?.mesh; if (!v) return V(0, 72, 12); const b = new THREE.Box3().setFromObject(v); return V(0, b.min.y + 0.6, (b.min.z + b.max.z) / 2 + 1); }
const front = k => { const f = fr(); return f ? C.wallPt(f, dirOf(Math.PI * k, Math.PI / 2), 0).add(off()) : where('uterus').add(V(0, 1, 2)); };
/** The meshes an act moves: part ids, '@ov' the findings of this case. */
function objs(on) { const out = []; for (const id of [].concat(on || [])) { if (id === '@ov') out.push(...S.ov.filter(o => !o.userData.stream)); else { const o = objFor(id); if (o) out.push(o); } } return out; }
const midOf = list => { const b = new THREE.Box3(); for (const o of list) b.expandByObject(o); return b.isEmpty() ? null : b.getCenter(V()); };
/** Keeps where the meshes were and puts them back. */
function hold(list) { FX.track(list); const was = list.map(o => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]); return {was, back() { for (const [o, p, q, s, v] of was) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.visible = v; } }}; }

// ---------- acts ----------
// size of a part from s[0] to s[1] (1 = as it is), then a slow wobble; base: 'low' keeps its lower end in place
B.morph = f => {
  const list = objs(f.on); if (!list.length) return null; const H = hold(list), c = f.base === 'low' ? along(0) : midOf(list), [a, b] = f.s, T = f.t || 2.6; if (!c) return null;
  return {tick:t => { const k = a + (b - a) * ease(t / T), w = (f.wob || 0) * Math.sin(t * (f.ws || 3.4)) * clamp(t - T * 0.5), s = k + w;
      for (const [o, p, , sc] of H.was) { const cl = o.parent.worldToLocal(c.clone()); o.scale.set(sc.x * s * (1 + (f.wide || 0) * w * 3), sc.y * s, sc.z * s); o.position.copy(cl).add(p.clone().sub(cl).multiplyScalar(s)); } }, done:H.back};
};
// turns parts round a point (torsion and its release, turning a baby): ang [from, to] in radians
B.turn = f => {
  const list = objs(f.on); if (!list.length) return null; const H = hold(list), piv = f.piv ? where(f.piv) : midOf(list); if (!piv) return null; const ax = V(...(f.axis || [0, 1, 0])).normalize(), q = new THREE.Quaternion(), T = f.t || 3.4;
  return {tick:t => { const e = f.sway ? f.ang[0] + (f.ang[1] - f.ang[0]) * (0.5 - 0.5 * Math.cos(t * f.sway)) : f.ang[0] + (f.ang[1] - f.ang[0]) * ease(t / T); q.setFromAxisAngle(ax, e);
      for (const [o, p, qo] of H.was) { const cl = o.parent.worldToLocal(piv.clone()); o.position.copy(p).sub(cl).applyQuaternion(q).add(cl); o.quaternion.copy(q).multiply(qo); } }, done:H.back};
};
// moves parts by mv; out: gone at the end (taken out); back: [from, to] share of the way
B.slide = f => {
  const list = objs(f.on); if (!list.length) return null; const H = hold(list), m = V(...f.mv), T = f.t || 3, [a, b] = f.way || [0, 1], w = f.wait || 0;
  return {tick:t => { const k = a + (b - a) * ease((t - w) / T); for (const [o, p, , , v] of H.was) { o.position.copy(p).addScaledVector(m, k + (f.bob || 0) * Math.sin(t * 3)); if (f.out) o.visible = v && t < w + T * 1.02; } }, done:H.back};
};
// the findings of the case grow (or shrink) in front of the eyes
B.grow = f => {
  const list = objs('@ov'); if (!list.length) return null; const H = hold(list), [a, b] = f.s || [0.3, 1], T = f.t || 4;
  return {tick:t => { const k = (a + (b - a) * ease(t / T)) * (1 + 0.02 * Math.sin(t * 2.4)); for (const [o, p, , sc] of H.was) { const g = o.children.length && !o.position.lengthSq() ? o.parent.worldToLocal(midOf([o]) || V()) : null; if (g && !o.userData.mid) o.userData.mid = g; const c = o.userData.mid; o.scale.copy(sc).multiplyScalar(Math.max(0.02, k)); if (c) o.position.copy(c).add(p.clone().sub(c).multiplyScalar(k)); } }, done:H.back};
};
// a part changes its color: dusky without blood, red when inflamed, pale
B.hue = f => {
  const sh = [], col = new THREE.Color(f.col || COL.dusky);
  for (const o of objs(f.on)) o.traverse(x => { if (!x.isMesh || !x.geometry || x.userData.fxShell || x.userData.isOut) return; const m = new THREE.Mesh(x.geometry, new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2, clippingPlanes:x.material.clippingPlanes || null})); m.userData.fxShell = 1; m.raycast = () => {}; m.renderOrder = 5; sh.push([x, m]); });
  for (const [x, m] of sh) x.add(m); const [a, b] = f.v || [0, 0.55];
  return {tick:(t, u = 1) => { const k = a + (b - a) * ease(t / (f.t || 3)); for (const [, m] of sh) m.material.opacity = u * k * (1 + 0.12 * Math.sin(t * 3)); }, done:() => sh.forEach(([x, m]) => { x.remove(m); m.material.dispose(); })};
};
const dropGeo = new THREE.SphereGeometry(1, 10, 8), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0);
/** Many small things at once: solid where they can be seen, a faint copy where tissue hides them. */
function swarm(geo, n, col, o = {}) {
  const a = new THREE.InstancedMesh(geo, solid(col, {roughness:o.rough ?? 0.25, emissive:new THREE.Color(col), emissiveIntensity:o.glow ?? 0.25}), n), b = new THREE.InstancedMesh(geo, bmat(col, o.faint ?? 0.3), n); b.instanceMatrix = a.instanceMatrix;
  for (const m of [a, b]) { m.frustumCulled = false; put(m, m === a ? 21 : 20); }
  return {n, set(i, p, s, q) { M4.compose(p, q || Q.identity(), typeof s === 'number' ? V(s, s, s) : s); a.setMatrixAt(i, M4); }, up() { a.instanceMatrix.needsUpdate = true; }, a, b, done() { drop(a); drop(b); a.material.dispose(); b.material.dispose(); a.dispose(); }};
}
// clotted blood that lies in the womb: an uneven, dark, soft heap, not a ball
const clotGeo = (() => { const g = new THREE.SphereGeometry(1, 56, 40), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 0.13 * Math.sin(v.x * 4.1 + 1) * Math.cos(v.z * 3.3 + v.y * 2) + 0.09 * Math.sin(v.y * 7 + v.x * 5) * Math.sin(v.z * 6.2 + 2) + 0.035 * Math.sin(v.x * 17 + v.y * 11) * Math.cos(v.z * 15); v.multiplyScalar(0.92 + n); if (v.y > 0) v.y *= 0.72 + 0.1 * Math.sin(v.x * 3 + 1); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
// blood (or fluid) that runs along a way, stretches as it falls, and pools
B.gush = f => {
  const pts = (f.pts || [bed(), along(0.4), along(0.02), outlet(), outlet().add(V(0, -5, 1.5)), outlet().add(V(0, -11, 1.8))]).map(p => p?.isVector3 ? p : where(p)).filter(Boolean); if (pts.length < 2) return null;
  const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cu.getLength(), n = f.n || 80, col = f.col || COL.blood, W = swarm(dropGeo, n, col), R = f.r || 0.24, pd = Array.from({length:n}, (_, i) => ({ph:i / n, a:rnd() * 6.28, d:rnd(), s:0.5 + rnd() * 0.9})), p = V(), tg = V(), q = new THREE.Quaternion();
  const pool = f.pool && where(f.pool) || f.pool === true && along(0.24), pm = pool ? put(new THREE.Mesh(clotGeo, solid(f.col || '#4a060c', {roughness:0.34})), 19) : null, pr = f.pr || (fr() ? [fr().rx * 0.6, fr().H * 0.15, fr().rz * 0.52] : [2, 1.2, 1.4]);
  if (pm) pm.position.copy(pool); const sp = (f.sp || 1) * 6 / L;
  return {tick:(t, u) => { const fl = f.stop ? clamp(1 - (t - 1) / f.stop, 0.04) : f.start ? clamp(t / f.start, 0.1) : 1;
      for (let i = 0; i < n; i++) { const d = pd[i], k = (d.ph + t * sp) % 1; cu.getPointAt(k, p); cu.getTangentAt(k, tg); const w = (f.w ?? 0.5) * Math.sqrt(d.d); p.x += Math.cos(d.a) * w; p.z += Math.sin(d.a) * w; p.y += Math.sin(d.a * 3) * w * 0.5; q.setFromUnitVectors(UP, tg); const s = d.d < fl ? R * d.s * u * Math.min(1, k * 9, (1 - k) * 9) : 0.0001; W.set(i, p, V(s, s * (1.3 + k), s), q); } W.up();
      if (pm) { const g = u * (f.stop ? 0.7 - 0.45 * ease(t / 4) : 0.25 + 0.75 * ease(t / 4.5)) || 0.001; pm.scale.set(pr[0] * g, pr[1] * g * (1 + 0.04 * Math.sin(t * 2.5)), pr[2] * g); } }, done() { W.done(); if (pm) drop(pm); }};
};
// the small spiral arteries of the placental bed inside their ring of muscle: open [from, to], 1 wide open, 0 squeezed shut
B.spiral = f => {
  const F = fr(); if (!F) return null; const G = new THREE.Group(), K = F.H / 24, [a, b] = f.open || [1, 0], T = f.t || 3, parts = [], mc = solid('#b04a5a', {roughness:0.72}), ac = solid('#c01424', {roughness:0.3, emissive:new THREE.Color('#60040c')}), th = thick();
  for (const [dp, dt] of [[0, 0], [0.26, 0.5], [0.26, -0.5], [-0.24, 0.42], [-0.24, -0.42], [0.02, 0.85], [0.02, -0.85]]) {
    const o = bed(-dp, dt, th * 0.5), i = bed(-dp, dt, th + 2.3 * K), ax = i.clone().sub(o), len = ax.length(); ax.normalize(); const n1 = V(0.3, 0.2, 1).cross(ax).normalize(), n2 = ax.clone().cross(n1), pts = [];
    for (let j = 0; j <= 36; j++) { const k = j / 36, w = k * 3.2 * 6.283, r = 0.42 * K * Math.min(1, k * 5, 1.1 - k * 0.5); pts.push(o.clone().addScaledVector(ax, len * k).addScaledVector(n1, r * Math.cos(w)).addScaledVector(n2, r * Math.sin(w))); }
    const cu = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cu, 72, 0.24 * K, 9), g0 = new THREE.TubeGeometry(cu, 72, 0.08 * K, 9); g.morphAttributes.position = [g0.attributes.position]; g.morphAttributes.normal = [g0.attributes.normal];
    const m = new THREE.Mesh(g, ac); m.morphTargetInfluences = [0]; m.morphTargetDictionary = {}; G.add(m); const rings = [0.45, 0.68, 0.9].map(k => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.72 * K, 0.17 * K, 10, 26), mc); r.position.copy(o).addScaledVector(ax, len * k); r.quaternion.setFromUnitVectors(V(0, 0, 1), ax); G.add(r); return r; });
    parts.push({m, rings, i, ax});
  }
  const mid0 = bed(), wall = pg().wall, wy = wall.scale.y, base = along(0); put(G, 19); G.traverse(x => { if (x.isMesh) x.castShadow = false; }); const W = swarm(dropGeo, 84, '#b00c1c'), ph = Array.from({length:84}, () => [rnd(), rnd() * 6.28, rnd()]), p = V(), fall = along(0.05).sub(bed()).normalize();
  return {tick:(t, u) => { const ws = wall.scale.y / wy; G.scale.setScalar(u * ws || 0.001); G.position.copy(mid0).multiplyScalar((1 - u) * ws).addScaledVector(base, 1 - ws);   // they sit in the wall and move with it
      const o = a + (b - a) * ease((t - 0.4) / T), beat = 1 + 0.12 * Math.max(0, Math.sin(t * 7)) * o;
      for (const x of parts) { x.m.morphTargetInfluences[0] = 1 - o; for (const r of x.rings) r.scale.setScalar((0.55 + 0.75 * o) * beat); }
      for (let j = 0; j < 84; j++) { const x = parts[j % 7], [h, an, d] = ph[j], k = (h + t * 0.55) % 1; p.copy(x.i).addScaledVector(x.ax, k * 2.4 * K).addScaledVector(fall, k * k * 7 * K); p.x += Math.cos(an) * k * 0.9 * K; p.z += Math.sin(an) * k * 0.9 * K; p.sub(base).multiplyScalar(ws).add(base); W.set(j, p, d < o * 1.05 - 0.05 ? 0.2 * K * (1 - k * 0.5) * u * clamp(k * 9) : 0.0001); } W.up(); }, done() { drop(G); W.done(); G.traverse(x => x.geometry?.dispose()); }};
};
// a gloved hand. pose: flat, fist, grip, two (two fingers); at: where the palm lands; dir: which way it pushes; move: press, rub, hold, lift, push
function handMesh(pose, left) {
  const g = new THREE.Group(), gl = solid('#6fa4e0', {roughness:0.38}), sl = solid('#2c7d83', {roughness:0.85}), ball = new THREE.SphereGeometry(1, 20, 16), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14).translate(0, l / 2, 0), add = (p, m) => { p.add(m); return m; };
  const palm = add(g, new THREE.Mesh(ball, gl)); palm.scale.set(4.1, 4.9, 1.55); const heel = add(g, new THREE.Mesh(ball, gl)); heel.scale.set(3.3, 3, 1.7); heel.position.set(0, -3.1, 0.1);
  const curl = pose === 'fist' ? [1.35, 1.5, 1.1] : pose === 'grip' ? [0.65, 0.7, 0.5] : [0.14, 0.16, 0.14];
  [[-3.05, 3.1, 0.9], [-1.05, 3.9, 1], [1, 3.9, 0.96], [2.95, 2.9, 0.78]].forEach(([x, y, k], i) => { const c = pose === 'two' && i > 1 ? [1.4, 1.5, 1.1] : curl; let p = g; const L = [3.5 * k, 2.3 * k, 1.7 * k]; L.forEach((l, j) => { const s = new THREE.Group(); s.position.set(j ? 0 : x, j ? L[j - 1] : y, 0); s.rotation.x = -c[j]; if (!j) s.rotation.z = -x * 0.045; s.add(new THREE.Mesh(cap(0.86 - j * 0.1, l), gl)); p.add(s); p = s; }); });
  const th = new THREE.Group(); th.position.set(-3.5, -1.6, -0.2); th.rotation.set(pose === 'flat' ? -0.2 : -0.7, 0, pose === 'flat' ? 0.85 : 0.5); th.add(new THREE.Mesh(cap(1, 2.9), gl)); const t2 = new THREE.Group(); t2.position.y = 2.9; t2.rotation.x = -0.35; t2.add(new THREE.Mesh(cap(0.86, 2.2), gl)); th.add(t2); g.add(th);
  const cuff = add(g, new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 3.4, 24), gl)); cuff.scale.z = 0.8; cuff.position.y = -6.4; const arm = add(g, new THREE.Mesh(new THREE.CylinderGeometry(3, 4.2, 15, 24), sl)); arm.scale.z = 0.88; arm.position.y = -15; if (left) g.scale.x = -1; return g;
}
B.hand = f => {
  const P = where(f.at); if (!P) return null; const d = V(...(f.dir || [0, -0.35, -1])).normalize(), go = f.go ? V(...f.go).normalize() : d, up = V(...(f.up || [0, 1, 0])); const g = handMesh(f.pose || 'flat', f.left), K = f.k || 0.8, y = up.addScaledVector(d, -up.dot(d)).normalize(), z = d.clone().negate(), x = y.clone().cross(z);
  const w = new THREE.Group(); w.add(g); w.scale.setScalar(K); w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); put(w, 22); const gap = (f.gap ?? (f.go ? f.pose === 'fist' ? 5.5 : 11 : 1.4)) * K, l = f.txt ? {el:lab(f.txt, '#9fe6f4')} : null, far = f.far || 9, mv = f.move || 'press', to = f.to ? where(f.to) : null;
  return {tick:t => { const k = ease(t / 1.3), a = t * 3.4; w.position.copy(P).addScaledVector(go, -gap - far * (1 - k)); if (mv === 'rub') w.position.addScaledVector(x, Math.cos(a) * 1.5 * k).addScaledVector(y, Math.sin(a) * 1.1 * k).addScaledVector(d, 0.5 * Math.sin(a * 0.5)); if (mv === 'press') w.position.addScaledVector(go, 0.9 * k * Math.max(0, Math.sin(t * 2.6))); if (mv === 'push') w.position.addScaledVector(go, (f.by ?? 3) * ease((t - 1.3) / 2)); if (to) w.position.lerp(to.clone().addScaledVector(go, -gap), ease((t - 1.5) / 2.4)); if (l) placeLab(l, w.position.clone().addScaledVector(y, 5 * K)); },
    done() { drop(w); l?.el.remove(); g.traverse(m => m.geometry?.dispose()); }};
};
// bacteria that climb along a way (pts) or fill a part (at); die: an antibiotic kills them
B.bugs = f => {
  const pts = f.pts && f.pts.map(where).filter(Boolean), at = f.at && where(f.at); if (!(pts?.length > 1) && !at) return null; const cu = pts?.length > 1 ? new THREE.CatmullRomCurve3(pts) : null, R = f.R || (at ? Math.min(4.5, sizeOf(f.at) * 0.42) : 0.9), n = f.n || 64, K = f.k || clamp(R * 0.16, 0.16, 0.4);
  const W = swarm(new THREE.CapsuleGeometry(0.34, 1.1, 4, 8), n, f.col || '#a8d040', {rough:0.5, glow:0.35, faint:0.45}), d = Array.from({length:n}, (_, i) => ({v:V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(Math.cbrt(rnd())), ph:i / n, w:rnd() * 6.28, b:rnd()})), p = V(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return {tick:(t, u) => { for (let i = 0; i < n; i++) { const x = d[i]; let s = K * u; if (cu) { const k = (x.ph + t * 0.1) % 1; cu.getPointAt(k, p); p.addScaledVector(x.v, R); s *= Math.min(1, k * 8, (1 - k) * 8); } else p.copy(at).addScaledVector(x.v, R * (0.75 + 0.25 * ease(t / 3)));
        p.x += Math.sin(t * 2.2 + x.w) * 0.18; p.y += Math.cos(t * 1.7 + x.w * 2) * 0.18; if (f.die) s *= clamp(1 - (t - 1 - x.b * 3.2) * 1.6, 0.0001); else s *= x.b < 0.3 + 0.7 * clamp(t / 4) ? 1 : 0.0001; e.set(Math.sin(t * 3 + x.w) * 0.5 + x.w, x.w * 2, t * 0.6 + x.w); W.set(i, p, Math.max(0.0001, s), q.setFromEuler(e)); } W.up(); }, done:W.done};
};
// white blood cells gather at a part
B.wbc = f => {
  const P = where(f.to); if (!P) return null; const n = 22, W = swarm(new THREE.IcosahedronGeometry(1, 2), n, '#f2ecff', {rough:0.6, glow:0.2, faint:0.35}), R = Math.min(6, sizeOf(f.to)) + 2, d = Array.from({length:n}, () => ({v:V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.2).normalize(), o:rnd(), r:0.25 + rnd() * 0.6})), p = V();
  return {tick:(t, u) => { d.forEach((x, i) => { const k = ease((t - x.o * 2.4) / 2.6); p.copy(P).addScaledVector(x.v, R * (1 - k) + R * 0.45 * x.r * k); p.x += Math.sin(t + i) * 0.15; const s = 0.42 * u * clamp(k * 6); W.set(i, p, V(s * (1 + 0.16 * Math.sin(t * 3 + i)), s, s * (1 - 0.16 * Math.sin(t * 3 + i)))); }); W.up(); }, done:W.done};
};
// signals or molecules that leave a part (or arrive: in) in every direction
B.cloud = f => {
  const P = where(f.at); if (!P) return null; const n = f.n || 60, W = swarm(dropGeo, n, f.col || COL.hormone, {glow:0.8, faint:0.5}), R = f.R || Math.max(4, sizeOf(f.at) * 1.1), d = Array.from({length:n}, () => ({v:V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), ph:rnd()})), p = V();
  return {tick:(t, u) => { d.forEach((x, i) => { const k0 = (x.ph + t * 0.22) % 1, k = f.in ? 1 - k0 : k0; p.copy(P).addScaledVector(x.v, R * (0.15 + 0.95 * k)); W.set(i, p, Math.max(0.0001, 0.14 * u * Math.min(1, k0 * 6, (1 - k0) * 4))); }); W.up(); }, done:W.done};
};
// a bladder catheter that follows the real urethra, with its balloon in the bladder
const ways = {};
function urethra() {   // the middle line of the urethra, from the bladder outward
  const F = S.sex !== 'M', o = objFor(F ? 'f_urethra' : 'FMA19667'), bl = where(F ? 'bladder_f' : 'FMA15900'); if (!o || !bl) return null; if (ways[S.sex]) return ways[S.sex]; const all = []; o.updateMatrixWorld(true);
  o.traverse(x => { const p = x.geometry?.attributes.position; if (x.isMesh && p && !x.userData.fxShell) for (let i = 0, st = Math.max(1, Math.floor(p.count / 1500)); i < p.count; i += st) all.push(V().fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld)); }); if (all.length < 8) return null;
  let c = all.reduce((a, b) => b.distanceTo(bl) < a.distanceTo(bl) ? b : a).clone(), left = all; const out = [];
  for (let n = 0; n < 60 && left.length; n++) { const near = left.filter(p => p.distanceTo(c) < 0.9); if (near.length) { c = near.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / near.length); out.push(c.clone()); } left = left.filter(p => p.distanceTo(c) >= 1.1); const nx = left.reduce((a, b) => !a || b.distanceTo(c) < a.distanceTo(c) ? b : a, null); if (!nx || nx.distanceTo(c) > 3) break; c = nx.clone(); }
  for (let i = 1; i < out.length - 1;) { const a = out[i].clone().sub(out[i - 1]), b = out[i + 1].clone().sub(out[i]); if (a.angleTo(b) > 1.25) { out.splice(i, 1); i = Math.max(1, i - 1); } else i++; }   // no loops
  for (let k = 0; k < 3; k++) for (let i = 1; i < out.length - 1; i++) out[i].multiplyScalar(2).add(out[i - 1]).add(out[i + 1]).multiplyScalar(0.25);
  return out.length > 1 ? ways[S.sex] = out : null;
}
B.foley = f => {
  const U = urethra(), bl = where(S.sex === 'M' ? 'FMA15900' : 'bladder_f'); if (!U) return B.tool({a:'tool', kind:'catheter', from:'perineum', to:bl, txt:f.txt}); const e = U.at(-1), dir = e.clone().sub(U.at(-2)).normalize(), pts = [e.clone().addScaledVector(dir, 5).add(V(0, -2.5, 1)), e.clone().addScaledVector(dir, 2), ...U.slice().reverse(), U[0].clone().lerp(bl, 0.55)];
  const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), N = 120, g = new THREE.TubeGeometry(cu, N, 0.2, 10), m = put(new THREE.Mesh(g, solid('#f0c070', {roughness:0.35, emissive:new THREE.Color('#5a3c10'), depthTest:false, transparent:true})), 21), b = put(new THREE.Mesh(dropGeo, solid('#ffe2a8', {transparent:true, opacity:0.85, depthTest:false})), 22), l = f.txt ? {el:lab(f.txt, '#ffd166')} : null, tip = pts.at(-1);
  return {tick:t => { const k = ease(t / 2.8); g.setDrawRange(0, Math.floor(N * k) * 60); b.position.copy(tip); b.scale.setScalar(0.85 * ease((t - 2.8) / 0.9) || 0.001); if (l) placeLab(l, cu.getPointAt(clamp(k, 0.02)), 8); }, done() { drop(m); drop(b); l?.el.remove(); g.dispose(); m.material.dispose(); b.material.dispose(); }};
};
const tool0 = B.tool; B.tool = f => f.kind === 'catheter' && /^(FMA15900|bladder_f)$/.test(f.to) ? B.foley(f) : tool0(f);
// the heart of the baby: bpm [from, to]
B.fheart = f => {
  const F = pg()?.fet; if (!F?.visible) return null; const sc = F.scale.x, m = put(new THREE.Mesh(dropGeo, bmat('#ff3a4a', 0.95)), 23), h = put(new THREE.Mesh(dropGeo, bmat('#ff7a86', 0.3)), 22), l = {el:lab('Heart of the baby', '#ff8a96')}, [a, b] = f.bpm || [140, 140]; let ph = 0, last = 0;
  return {tick:(t, u) => { const r = a + (b - a) * ease((t - 0.8) / 2.6); ph += Math.max(0, t - last) * r / 60; last = t; const k = Math.pow(Math.max(0, Math.sin((ph % 1) * Math.PI)), 3), p = F.localToWorld(V(0, 9, 1.2)); m.position.copy(p); h.position.copy(p); m.scale.setScalar(0.85 * sc * u * (0.8 + 0.4 * k)); h.scale.setScalar(0.95 * sc * u * (1.2 + 1.5 * k)); h.material.opacity = 0.35 * k; const s = `Heart of the baby: ${Math.round(r / 5) * 5} a minute`; if (l.s !== s) l.el.textContent = l.s = s; placeLab(l, p, 6); },
    done() { drop(m); drop(h); l.el.remove(); }};
};
// the cervix opens from cm[0] to cm[1]
B.dilate = f => {
  const P = pg(); if (!P?.ring.visible) return B.morph({on:'cervix', s:[1, 1.18], t:3, wob:0.02}); const H = hold([P.ring]), r = c => Math.max(0.6, c / 2 + 0.6), now = r(S.preg.dil ?? 0), l = {el:lab('Cervix', '#ffd166')}, [a, b] = f.cm;
  return {tick:t => { const c = a + (b - a) * ease(t / 4), [o, , , sc] = H.was[0], k = r(c) / now; o.scale.set(sc.x * k, sc.y * k, sc.z); const s = `Cervix open ${Math.round(c)} cm`; if (l.s !== s) l.el.textContent = l.s = s; placeLab(l, where(o.position), 8); }, done() { H.back(); l.el.remove(); }};
};
// a force: a solid arrow that pushes at a spot in a direction
B.push = f => {
  const P = where(f.at); if (!P) return null; const d = V(...(f.dir || [0, -1, 0])).normalize(), K = f.k || 1.2, g = new THREE.Group(), m = solid(f.col || '#ffd166', {emissive:new THREE.Color(f.col || '#ffd166'), emissiveIntensity:0.25, depthTest:true}); g.add(new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.9, 24).translate(0, -0.95, 0), m), new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 3, 18).translate(0, -3.3, 0), m)); g.quaternion.setFromUnitVectors(UP, d); g.scale.setScalar(K); put(g, 22); const l = f.txt ? {el:lab(f.txt, f.col || '#ffd166')} : null;
  return {tick:(t, u) => { g.position.copy(P).addScaledVector(d, -(f.gap ?? 0.5) - 2.2 * (0.5 + 0.5 * Math.cos(t * 2.6))); g.scale.setScalar(K * (0.3 + 0.7 * u)); if (l) placeLab(l, g.position.clone().addScaledVector(d, -4.5 * K)); }, done() { drop(g); l?.el.remove(); }};
};
// not this: a red sign over the spot
B.ban = f => {
  const P = where(f.at); if (!P) return null; const g = new THREE.Group(), R = clamp(sizeOf(f.at) * 0.4, 1.4, 4), m = bmat(COL.bad, 0.9), r = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.11, 12, 48), m), b = new THREE.Mesh(new THREE.BoxGeometry(R * 2, R * 0.2, R * 0.1), m); b.rotation.z = -0.78; g.add(r, b); put(g, 24); const l = f.txt ? {el:lab(f.txt, COL.bad)} : null;
  return {tick:(t, u) => { g.position.copy(P); g.quaternion.copy(C.get().camera.quaternion); g.scale.setScalar(u * (1 + 0.06 * Math.sin(t * 4))); if (l) placeLab(l, P, 40); }, done() { drop(g); l?.el.remove(); }};
};
// blood in the arteries that feed a part; weak: thin and slow
B.feed = f => { if (/^(fetus|ucord)$/.test(f.to)) return null; const list = FX.feeders(f.to).map(k => B.flow({line:k, under:!!pg(), col:f.col || '#ff2a3a', n:f.weak ? 9 : 24, r:f.weak ? 0.11 : 0.24, sp:f.weak ? 0.45 : 1.3})).filter(Boolean); return list.length ? {tick:(t, u) => list.forEach(x => x.tick(t, u)), done:() => list.forEach(x => x.done())} : null; };

// ---------- the director ----------
const UT = '(uterus|womb|uterine)', BLEED = /bleed|hemorrhage|blood (loss|pours|floods)|soaking|clots?\b/i;
export function main(c) { const h = (c.hl || []).find(x => !/^ln_/.test(x) && objFor(x)) || (c.hl || []).find(x => objFor(x)); return h || (objs('@ov')[0] ? '@ov0' : S.sex === 'M' ? 'FMA9600' : ut()); }
const spot = id => id === '@ov0' ? midOf(objs('@ov').slice(0, 1))?.toArray() : id;
/** What kind of illness this is: the scene for a sentence that names nothing the model can act out. */
function kindOf(c) {
  const t = `${c.n} ${c.sum || ''}`; if (/torsion|ttorsabd/i.test(t + c.id)) return 'twist';
  if (S.preg?.pp && /hemorrhage|PPH|retained|atony/i.test(t)) return 'atony';
  if (/sepsis|septic|infect|abscess|\bPID\b|gonoc|chlamyd|syphil|herpes|mastitis|prostatitis|epididymitis|gangrene|endometritis|toxic shock|vaginosis|discharge: BV|strep|balanitis/i.test(t)) return 'bugs';
  if (S.preg?.labor && !/embol/i.test(t)) return 'labor'; if (S.preg && /eclampsia|HELLP|growth restriction|cholestasis|diabetes/i.test(t)) return 'placenta';
  if ((c.ov || []).some(o => o.t === 'blood' || o.t === 'stream' && !(o.col > 0xaaaaaa))) return 'bleed'; if ((c.ov || []).some(o => /mass|cyst|grapes|implants/.test(o.t))) return 'grow'; if (S.preg) return 'baby';
  if (c.g === 'Hormones and fertility' || c.g === 'Development and sex differences' || /hormone|testost|estrad|menopaus|prolactin|PCOS|dysphoric/i.test(t)) return 'hormone'; return 'part';
}
const bloodWay = () => pg() ? {} : {pts:[where('endometrium') || where('uterus'), where('cervix'), where('vagina'), outlet(), outlet().add(V(0, -6, 1.5))], r:0.16, w:0.25};
const twistSet = c => S.sex === 'M' ? (/FMA7211|cord_R/.test(c.hl) ? {on:['FMA7211', 'FMA18256', 'rete_R', 'apptes_R', '@ov'], piv:'FMA7211', p:'FMA7211'} : {on:['FMA7212', 'FMA18257', 'rete_L', 'apptes_L', '@ov'], piv:'FMA7212', p:'FMA7212'}) : {on:['ovary_R', '@ov'], piv:'ovary_R', p:'ovary_R'};
function ill(c, P, worse) {
  const k = kindOf(c), T = k === 'twist' && twistSet(c), M = S.sex === 'M';
  switch (k) {
    case 'twist': return [{a:'turn', ...T, ang:[-4.5, 0], t:3.6}, {a:'hue', on:[T.p], col:COL.dusky, v:[0, worse ? 0.8 : 0.5]}, {a:'feed', to:T.p, weak:1}];
    case 'atony': return [{a:'morph', on:'gravid', base:'low', s:[0.9, 1.04], wob:0.018, ws:2.4}, {a:'spiral', open:[0.35, 1]}, {a:'gush', pool:true, sp:worse ? 1.5 : 1}];
    case 'bugs': return [{a:'bugs', at:P}, {a:'hue', on:P, col:worse ? '#5a1030' : '#ff3a2a', v:[0, 0.34]}, worse ? {a:'cloud', at:P, col:COL.pus, R:14} : {a:'wbc', to:P}];
    case 'labor': return [{a:'beat', on:'gravid', amp:0.05, per:3}, {a:'push', at:along(1), dir:fr().ax.clone().negate().toArray(), txt:'The womb squeezes', k:1.5}, {a:'fheart', bpm:worse ? [140, 80] : [140, 140]}];
    case 'placenta': return [{a:'feed', to:'placenta', weak:1}, {a:'hue', on:'placenta', col:COL.pale, v:[0.1, worse ? 0.6 : 0.4]}, {a:'cloud', at:'placenta', col:COL.hormone, R:fr().H * 0.5}, ...(worse ? [{a:'fheart', bpm:[140, 90]}] : [])];
    case 'bleed': return (c.ov || []).some(o => o.t === 'stream') && !M ? [{a:'gush', ...bloodWay(), sp:worse ? 1.5 : 1}, {a:'grow'}, {a:'feed', to:P}] : [{a:'grow', s:[0.25, worse ? 1.12 : 1]}, {a:'feed', to:P}, {a:'ring', at:P, col:COL.bad}];
    case 'grow': return [{a:'grow', s:[0.25, worse ? 1.12 : 1]}, {a:'feed', to:P}];
    case 'baby': return [{a:'fheart', bpm:worse ? [140, 80] : [140, 140]}, {a:'feed', to:'gravid'}, {a:'turn', on:'fetus', ang:[-0.05, 0.05], sway:1.4, axis:[0, 0, 1]}];
    case 'hormone': return [{a:'cloud', at:P, col:COL.hormone, in:true}, {a:'feed', to:P, weak:worse}, {a:'glow', on:P, col:COL.hormone, v:0.22}];
    default: return [{a:'feed', to:P, weak:worse}, {a:'hue', on:P, col:'#ff3a2a', v:[0, 0.3]}, {a:'ring', at:P, col:worse ? COL.bad : COL.pain}];
  }
}
function heal(c, P) {
  const k = kindOf(c), T = k === 'twist' && twistSet(c);
  switch (k) {
    case 'twist': return [{a:'feed', to:T.p}, {a:'hue', on:T.p, col:COL.dusky, v:[0.5, 0]}, {a:'glow', on:T.p, col:COL.ok, v:0.2}];
    case 'atony': return [{a:'morph', on:'gravid', base:'low', s:[1.03, 0.88]}, {a:'spiral', open:[0.8, 0]}, {a:'gush', stop:2.4, pool:true}];
    case 'bugs': return [{a:'bugs', at:P, die:1}, {a:'hue', on:P, col:'#ff3a2a', v:[0.34, 0]}, {a:'feed', to:P}];
    case 'labor': case 'baby': return [{a:'fheart', bpm:[140, 140]}, {a:'feed', to:'gravid'}, {a:'turn', on:'fetus', ang:[-0.05, 0.05], sway:1.4, axis:[0, 0, 1]}];
    case 'placenta': return [{a:'feed', to:'placenta'}, {a:'fheart', bpm:[140, 140]}, {a:'glow', on:'placenta', col:COL.ok, v:0.16}];
    case 'bleed': return (c.ov || []).some(o => o.t === 'stream') && S.sex !== 'M' ? [{a:'gush', ...bloodWay(), stop:2.4}, {a:'feed', to:P}, {a:'glow', on:P, col:COL.ok, v:0.2}] : [{a:'grow', s:[1, 0.2]}, {a:'feed', to:P}, {a:'glow', on:P, col:COL.ok, v:0.2}];
    case 'grow': return [{a:'grow', s:[1, 0.45]}, {a:'glow', on:P, col:COL.ok, v:0.2}];
    default: return [{a:'feed', to:P}, {a:'glow', on:P, col:COL.ok, v:0.24}];
  }
}
// the whole blood: volume in, pressure
const IV = (col, sp = 1.4) => [{a:'flow', on:['FMA18886', 'FMA21388', 'FMA10951'], col, r:0.3, sp}, {a:'flow', on:['FMA18885', 'FMA21387', 'FMA10951'], col, r:0.3, sp}];
const fundus = () => pg() ? front(0.8) : where('uterus').add(V(0, 2, 1.5)), belly = () => pg() ? front(0.55) : where(ut()).add(V(0, 2, 5));
const rubs = (txt = 'Hand on the belly: massage') => [{a:'hand', at:fundus(), dir:[0, -0.75, -0.65], up:[0, 0.65, -0.75], move:'rub', txt, far:12}, {a:'hand', at:along(0.03), dir:[0, 0.1, 1], up:[0, 1, -0.15], go:[0, 1, -0.2], pose:'fist', left:1, move:'press', k:0.6, far:10}];
const birthWay = () => fr().ax.clone().negate().toArray();
const F = () => S.sex !== 'M', preg = () => !!pg() && !S.preg?.pp, pp = () => !!pg() && !!S.preg?.pp;
const needle = (P, txt, from = 'skin') => ({a:'tool', kind:'needle', from, to:P, txt});
const vaginaWay = end => [outlet(), 'vagina', cx(), ...(end ? [].concat(end) : [ut()])];
// [words, acts (c, P, text) => list or null, when (optional)]. The first two that fit a sentence play together.
const RULES = [
  [/mcroberts|thighs flexed|suprapubic pressure|free about half/i, () => [{a:'hand', at:front(0.27), dir:[0, -0.5, -1], up:[-1, 0.15, 0.1], move:'press', txt:'Press just above the pubic bone', k:0.8}, {a:'push', at:'fetus', dir:[0.25, -1, 0.5], txt:'', k:1.4}, {a:'slide', on:'fetus', mv:[0, -2.2, 1.4], wait:1.5, t:3.2}], preg],
  [/posterior arm|rubin|woods|rotational/i, () => [{a:'hand', at:along(0.02), dir:[0, 0.1, 1], up:[0, 1, -0.2], go:[0, 1, -0.3], pose:'flat', move:'press', k:0.6, txt:'Hand reaches the arm at the back'}, {a:'turn', on:'fetus', ang:[0, 0.8], t:3.6, axis:[0, 1, 0]}], preg],
  [/turtle|shoulder is stuck|behind the pubic symphysis/i, () => [{a:'slide', on:'fetus', mv:[0, -1.8, 1.2], way:[1, 0], t:2.4, bob:0.08}, {a:'ring', at:'fetus', col:COL.bad}, {a:'push', at:'fetus', dir:[0, 0.9, -0.4], col:COL.bad, txt:'The bone holds the shoulder back'}], preg],
  [/brachial plexus|traction on the head/i, () => [{a:'push', at:'fetus', dir:[0.9, -0.5, 0.2], col:COL.bad, txt:'Pulling stretches the nerves of the arm'}, {a:'ring', at:'fetus', col:COL.bad}], preg],
  [/johnson|push the fundus back|push it back/i, () => [{a:'hand', at:outlet().add(V(0, 3, 0)), to:along(0.35).toArray(), dir:[0, 0.1, 1], up:[0, 1, -0.15], go:[0, 1, -0.2], pose:'fist', k:0.55, txt:'Push the top of the womb back up'}, {a:'slide', on:'@ov', mv:[0, 7, -1.5], wait:1.5, t:2.6}], pp],
  [/inside.out|fundus is no longer/i, () => [{a:'slide', on:'@ov', mv:[0, 7, -1.5], way:[1, 0], t:3}, {a:'push', at:along(0.5), dir:[0, -1, 0.15], col:COL.bad, txt:'The top of the womb turns inside out'}], pp],
  [/traction on the cord|cord traction|pulling hard on the cord/i, () => [{a:'push', at:outlet().add(V(0, -3, 0)), dir:[0, -1, 0.2], col:COL.bad, txt:'Pulling on the cord'}, {a:'morph', on:'gravid', base:'low', s:[1, 0.9], t:3}], pp],
  [/presenting part up|lift(s|ed)? (the )?(baby|head) off|elevate the presenting|hand.{0,20}lift/i, () => [{a:'hand', at:outlet(), to:along(0.04).toArray(), dir:[0, 0.1, 1], up:[0, 1, -0.2], go:[0, 1, -0.2], pose:'two', k:0.55, txt:'A hand keeps the baby off the cord'}, {a:'slide', on:'fetus', mv:[0, 2.6, 0], wait:2, t:2.2}, {a:'fheart', bpm:[70, 130]}], preg],
  [/squeezes the cord|cord compression|cord (is being|gets) squeezed|compress.{0,20}cord|cord be squeezed/i, () => [{a:'slide', on:'fetus', mv:[0, -1.6, 0], t:2, bob:0.06}, {a:'hue', on:'ucord', col:COL.dusky, v:[0, 0.7]}, {a:'fheart', bpm:[140, 70]}], preg],
  [/loop of cord|cord slides|cord passes/i, () => [{a:'glow', on:'ucord', col:COL.bad, v:0.5}, {a:'push', at:along(0), dir:[0, -1, 0.3], txt:'The cord slips down first'}, {a:'gush', pts:[along(0.15), along(0), outlet(), outlet().add(V(0, -6, 1))], col:COL.fluid, r:0.2}], preg],
  [/external cephalic|\bECV\b|\bversion|turning a breech/i, () => [{a:'hand', at:front(0.78), dir:[0.5, -0.5, -0.8], move:'push', txt:'Hands turn the baby from outside'}, {a:'hand', at:front(0.3), dir:[-0.5, 0.5, -0.8], left:1, move:'push'}, {a:'turn', on:'fetus', ang:[0, 2.6], axis:[0, 0, 1], t:4.5}], preg],
  [/left uterine displacement|left lateral|onto her left|change (of|her) position|off the great vein|knee-chest|left side/i, () => [{a:'hand', at:front(0.55).add(V(-7, 2, -3)), dir:[1, 0.1, -0.1], up:[0, 1, 0], move:'push', by:4, txt:'The womb is moved to her left'}, {a:'slide', on:['gravid', 'fetus', 'placenta', 'ucord'], mv:[3, 0, 0], wait:1.3, t:2}, ...IV('#4a6cff', 1.8)], preg],
  [/lying on the IVC|aortocaval|on the IVC|venous return/i, () => [{a:'push', at:'gravid', dir:[0, -0.1, -1], col:COL.bad, k:2, txt:'The weight of the womb presses the great vein flat'}, {a:'flow', on:['FMA10951', 'FMA3784'], col:'#4a6cff', r:0.14, sp:0.3, n:8}], preg],
  [/\bCPR\b|chest compressions\b|hands at the usual place/i, () => [{a:'hand', at:where('FMA7487').add(V(0, -3, 3)), dir:[0, 0, -1], up:[1, 0, 0], pose:'flat', move:'press', k:0.95, txt:'Chest compressions'}, {a:'flow', on:['FMA3784'], col:'#ff2a3a'}]],
  [/hysterotomy|perimortem|cesarean|c-section|deliver within minutes|expedite delivery|hysterectomy is done if/i, (c, P) => preg() ? [{a:'tool', kind:'scalpel', from:'abd', to:front(0.3).toArray(), txt:'The cut in the womb'}, {a:'slide', on:['fetus', 'ucord'], mv:[0, 4, 24], wait:2.2, t:3, out:1}, {a:'fheart', bpm:[140, 140]}] : pp() ? [{a:'tool', kind:'suture', to:front(0.3).toArray(), txt:'The cut in the womb is closed'}, {a:'morph', on:'gravid', base:'low', s:[1.05, 0.92], t:4}, {a:'spiral', open:[1, 0], t:4}] : null],
  [/manual removal|finds the cleavage|peel the placenta/i, () => [{a:'hand', at:along(0.2), to:bed(0.1, 0, 3).toArray(), dir:[0, 0.1, 1], up:[0, 1, -0.2], go:[0, 1, -0.2], k:0.6, txt:'The hand peels the placenta off'}, {a:'slide', on:'placenta', mv:[0, -6, 2.5], wait:3, t:2.4}, {a:'hand', at:fundus(), dir:[0, -0.9, -0.4], up:[0, 0.4, -0.9], move:'hold', left:1}], pp],
  [/inspect the placenta|placenta is complete/i, () => [{a:'slide', on:'placenta', mv:[0, -13, 10], t:3}, {a:'glow', on:'placenta', col:'#40c8ff', v:0.25}], () => pp() && pg().plac.visible],
  [/ring forceps|tissue out of the cervix|suction|aspiration or|curett|evacuat|vacuum aspiration/i, (c, P) => F() ? [{a:'tool', kind:'suction', from:'vag', to:pg() ? along(0.45).toArray() : ut(), txt:'Suction empties the womb'}, {a:'grow', s:[1, 0.1]}, {a:'morph', on:ut(), base:'low', s:[1, 0.92], t:4}] : null],
  [/balloon|bakri|tamponade/i, () => [{a:'tool', kind:'balloon', from:'vag', to:pg() ? along(0.5).toArray() : ut(), txt:'The balloon presses on the bleeding wall'}, {a:'spiral', open:[1, 0], t:4}], F],
  [/b-lynch|compression suture/i, () => [{a:'tool', kind:'suture', to:ut(), txt:'Stitches press the womb together'}, {a:'morph', on:ut(), base:'low', s:[1.03, 0.9]}], F],
  [/emboliz|embolis|particles through a catheter|block them/i, (c, P) => [{a:'feed', to:P, weak:1}, {a:'tool', kind:'catheter', from:[10, 78, 12], to:F() ? [5, 85, 5] : P, txt:'A fine tube blocks the vessel'}, {a:'hue', on:P, col:COL.pale, v:[0, 0.35]}]],
  [/bimanual|massage/i, () => [...rubs(), {a:'morph', on:ut(), base:'low', s:[1.05, 0.92], t:4}, {a:'spiral', open:[1, 0.15], t:4}], pp],
  [/empty the bladder|full bladder|foley|urinary catheter|urine output|residual|catheterize/i, () => [{a:'foley', txt:'Catheter into the bladder'}, {a:'morph', on:F() ? 'bladder_f' : 'FMA15900', s:[1.15, 0.72], t:4}, {a:'flow', on:F() ? ['bladder_f', 'f_urethra'] : ['FMA15900', 'FMA9600', 'FMA19667'], col:COL.urine, r:0.2}], () => 1, 'do'],
  [/oxytocin|uterotonic|methylergonovine|carboprost|misoprostol/i, (c, P, t, tx) => pp() && tx ? [{a:'drug', to:'gravid', col:COL.utero, txt:/methyl/i.test(t) ? 'Methylergonovine' : /carbo/i.test(t) && !/oxytocin/i.test(t) ? 'Carboprost' : /miso/i.test(t) && !/oxytocin/i.test(t) ? 'Misoprostol' : 'Oxytocin'}, {a:'morph', on:'gravid', base:'low', s:[1.05, 0.9], t:4}, {a:'spiral', open:[1, 0], t:4}] : preg() ? [{a:'drug', to:'gravid', col:COL.utero}, {a:'beat', on:'gravid', amp:0.06, per:2.4}] : F() && tx ? [{a:'drug', to:'uterus', col:COL.utero}, {a:'beat', on:'uterus', amp:0.1, per:2.2}] : null],
  [/squeez\w+ the spiral|living ligature|firm uterus|clamp(s|ed)? down|contract it|uterus contracts/i, () => [{a:'morph', on:'gravid', base:'low', s:[1.05, 0.9], t:3}, {a:'spiral', open:[1, 0], t:3}], pp],
  [/spiral arteries open|relaxes|boggy|atony|poorly|cannot clamp|not clamp|stops? the uterus contracting|cannot contract/i, () => [{a:'morph', on:'gravid', base:'low', s:[0.88, 1.05], wob:0.02, ws:2.2}, {a:'spiral', open:[0.1, 1]}, {a:'gush', pool:true, start:3}], pp],
  [/tocoly|nifedip|terbutaline|relaxes the (muscle|uterus)|stop contractions|stop oxytocin/i, () => [{a:'drug', to:'gravid', col:COL.drug, txt:'The muscle of the womb lets go'}, {a:'morph', on:'gravid', s:[0.95, 1.01], t:3}, {a:'fheart', bpm:[95, 140]}], preg],
  [/remodel|stay narrow|under-perfused|high-resistance|infarct/i, () => [{a:'feed', to:'placenta', weak:1}, {a:'hue', on:'placenta', col:COL.pale, v:[0, 0.5]}], preg],
  [/sFlt|releases|factors flood|stressed placenta/i, () => [{a:'cloud', at:'placenta', col:COL.hormone, R:fr().H * 0.6, n:90}, {a:'feed', to:'placenta', weak:1}], preg],
  [/peels the placenta|hematoma|retroplacental|clot spreads|behind the placenta|decidua bleeds|separated/i, () => [{a:'glow', on:['clot'], col:COL.bad, v:0.4}, {a:'slide', on:['placenta'], mv:[0, -1.5, 1], t:4}, {a:'fheart', bpm:[140, 85]}, {a:'gush', start:4, r:0.17}], () => preg() && pg().clot.visible],
  [/villi shear|lower (uterine )?segment|tear the placenta|digital/i, () => [{a:'push', at:along(0.1), dir:[0, 1, 0], txt:'The lower part of the womb stretches'}, {a:'gush', pts:[along(0.06), along(0), outlet(), outlet().add(V(0, -8, 2))], col:COL.bright}], () => preg() && S.preg.plac === 'previa'],
  [/scar tears|uterine rupture|tears? open|scar.{0,20}(weakest|stress)/i, () => [{a:'ring', at:front(0.18), col:COL.bad}, {a:'gush', pts:[front(0.18), front(0.2).add(V(3, -2, 3)), front(0.2).add(V(6, -6, 1))], start:2}, {a:'fheart', bpm:[140, 65]}], preg],
  [/late decelerat|bradycardia|fetal (hypoxia|acidosis)|hypoxi|asphyx|fetal death|fetus dies|starved|cut oxygen|moving less/i, () => [{a:'fheart', bpm:[140, 70]}, {a:'hue', on:'fetus', col:'#4a3a7a', v:[0, 0.55]}, {a:'feed', to:'placenta', weak:1}], preg],
  [/betamethasone|steroids|lung maturity|surfactant/i, () => [{a:'drug', to:'fetus', col:COL.hormone, txt:'Steroid reaches the lungs of the baby'}, {a:'fheart', bpm:[140, 140]}], preg],
  [/membranes? (rupture|break|tear).*baby|fetal (arteries|blood|exsang)|blood is the baby/i, () => [{a:'gush', pts:[along(0.1), along(0), outlet(), outlet().add(V(0, -8, 1.5))], col:COL.bright}, {a:'fheart', bpm:[150, 60]}, {a:'hue', on:'fetus', col:COL.pale, v:[0, 0.6]}], preg],
  [/membranes? (rupture|break|tear)|gush|amniotic fluid|water broken|leak/i, () => [{a:'gush', pts:[along(0.2), along(0.02), outlet(), outlet().add(V(0, -5, 1)), outlet().add(V(0, -11, 1.5))], col:COL.fluid, r:0.2}], preg],
  [/cervix (opens|ripens|dilat)|dilation|effaced|\b(\d) cm\b.*(cervix|labor)|7 cm/i, c => [{a:'beat', on:'gravid', amp:0.05, per:3}, {a:'dilate', cm:[Math.max(1, (S.preg.dil ?? 3) - 3), S.preg.dil ?? 4]}, {a:'push', at:along(1), dir:birthWay(), k:1.5}], preg],
  [/contraction|labor cascade|active labor|uterus cramp|ferguson/i, () => preg() ? [{a:'beat', on:'gravid', amp:0.06, per:2.8}, {a:'push', at:along(1), dir:birthWay(), k:1.6, txt:'Each contraction pushes down'}, {a:'fheart', bpm:[140, 130]}] : F() && !pg() ? [{a:'beat', on:'uterus', amp:0.1, per:2.2}, {a:'ring', at:'uterus'}] : null],
  [/fetal monitor|tracing|category (1|I+)\b|fetal heart/i, () => [{a:'tool', kind:'probe', from:front(0.5).add(V(3, 2, 14)).toArray(), to:front(0.5).toArray(), txt:'Monitor on the belly'}, {a:'fheart', bpm:[140, 140]}], preg],
  [/cerclage|suture around the cervix/i, () => [{a:'tool', kind:'suture', to:cx(), txt:'A stitch holds the cervix shut'}, {a:'morph', on:cx(), s:[1.1, 0.95]}], F],
  [/amnioinfusion/i, () => [{a:'tool', kind:'catheter', from:'vag', to:along(0.3).toArray(), txt:'Fluid runs in around the cord'}, {a:'cloud', at:along(0.3).toArray(), col:COL.fluid, R:6}, {a:'fheart', bpm:[90, 140]}], preg],
  [/untwist|detors|open the book|rotate outward/i, c => { const T = twistSet(c); return [{a:'turn', ...T, ang:[0, -5.5], t:4}, {a:'feed', to:T.p}, {a:'hue', on:T.p, col:COL.dusky, v:[0.65, 0]}, ...(S.sex === 'M' ? [{a:'hand', at:where(T.p).add(V(0, 0, 2.2)), dir:[0, 0, -1], pose:'grip', k:0.5, move:'rub', txt:'Untwist: turn it outward'}] : [])]; }, c => kindOf(c) === 'twist'],
  [/orchiopexy|fix(ation)? (of )?(both|the other|it in)|bringing the testis down/i, (c, P) => [{a:'tool', kind:'suture', to:P, txt:'Stitches hold the testis in place'}, {a:'feed', to:P}], () => !F()],
  [/twist|torsion|lever|\bspins?\b|swing|rotate on its/i, (c, P) => ill(c, P), c => kindOf(c) === 'twist'],
  [/necrosis|infarct|dead|gangren|ischemi|dying|tissue dies|atrophy/i, (c, P) => [{a:'feed', to:P, weak:1}, {a:'hue', on:P, col:'#1a0818', v:[0, 0.78], t:4}]],
  [/hysterectomy|uterus removed/i, () => [{a:'tool', kind:'clamp', from:'abd', to:ut()}, {a:'slide', on:pg() ? ['gravid', 'placenta'] : ['uterus', 'endometrium', 'cervix', 'tube_L', 'tube_R', 'ovary_L', 'ovary_R', '@ov'], mv:[0, 9, 12], wait:1.8, t:3, out:1}], F],
  [/salpingectomy|tube is removed|remove the tube/i, c => [{a:'tool', kind:'scope', from:'abd', to:c.hl[0]}, {a:'slide', on:[c.hl[0], '@ov'], mv:[0, 7, 11], wait:1.8, t:3, out:1}], F],
  [/orchiectomy|remove the testis|gonadectomy/i, (c, P) => [{a:'tool', kind:'clamp', from:'abd', to:P, txt:'Clamp the cord first'}, {a:'slide', on:[P, '@ov'], mv:[0, 8, 10], wait:2, t:3, out:1}]],
  [/excis|resect|myomectomy|lumpectomy|mastectomy|debrid|cytoreduct|surgery to|breast surgery|removes? the (tumor|fibroid|cyst)|laparoscop|cystectomy|explor|surgical repair|cut away/i, (c, P) => [{a:'tool', kind:/laparoscop|hysteroscop/i.test(c._t || '') ? 'scope' : 'scalpel', from:'abd', to:P}, c.ov?.some(o => /mass|cyst|implants|blood|grapes/.test(o.t)) ? {a:'slide', on:'@ov', mv:[0, 6, 9], wait:2, t:3, out:1} : {a:'glow', on:P, col:COL.ok}]],
  [/stitch|suture|repair(ed)?\b|laceration|in layers/i, (c, P) => [{a:'tool', kind:'suture', to:P, txt:'The tear is closed'}, {a:'feed', to:P}], null, 'do'],
  [/drain(?! the bladder)|aspirat|incision and|inciser|hymenotomy|needle/i, (c, P) => [needle(P, 'The needle empties it'), {a:'grow', s:[1, 0.2]}, {a:'flow', pts:[P, where(P)?.add(V(3, 3, 8))], col:kindOf(c) === 'bugs' ? COL.pus : COL.blood, r:0.2}], null, 'do'],
  [/biops|swab|smear|colposcop|speculum|NAAT|wet mount|cultur/i, (c, P) => [/^(breast|nipple|FMA9600|lmaj|lmin|barth)/.test(P) ? needle(P, 'A small sample is taken') : F() ? {a:'tool', kind:'scope', from:'vag', to:cx(), txt:'Look, and take a sample'} : {a:'tool', kind:'scope', from:'perineum', to:P, txt:'Take a sample'}, {a:'glow', on:P, col:'#40c8ff', v:0.3}], null, 'do'],
  [/ultrasound|doppler|scan\b|echo/i, (c, P) => [/transvaginal/i.test(c._t) && F() ? {a:'tool', kind:'probe', from:'vag', to:cx(), txt:'Ultrasound probe in the vagina'} : {a:'tool', kind:'probe', from:'skin', to:P, txt:'Ultrasound'}, {a:'glow', on:P, col:'#40c8ff', v:0.24}, ...(preg() ? [{a:'fheart', bpm:[140, 140]}] : [{a:'feed', to:P}])]],
  [/antibiotic|ceftriaxone|doxycycline|ampicillin|gentamicin|clindamycin|metronidazole|penicillin|cephalexin|azithromycin|cefazolin|acyclovir|fluconazole|tazo/i, (c, P) => [{a:'drug', to:P, col:COL.abx, txt:'The antibiotic arrives'}, {a:'bugs', at:P, die:1}, {a:'hue', on:P, col:'#ff3a2a', v:[0.3, 0.05]}], null, 'do'],
  [/bacteria|infection (climbs|races|spread)|ascend|climbs? (up|through|from|into)|colonize|enters? through|gonorr|chlamyd|strep|treponema|\bHPV\b|\bHSV|sepsis|toxin|endometritis/i, (c, P) => [F() && !/^(breast|nipple|lmaj|lmin|barth|ln)/.test(P) ? {a:'bugs', pts:vaginaWay(P === ut() || P === 'vagina' || P === 'cervix' || pg() ? null : [ut(), P])} : {a:'bugs', at:P}, {a:'hue', on:P, col:'#ff3a2a', v:[0, 0.35]}, {a:'wbc', to:P}]],
  [/immune cells|inflam|white cells|swell|swollen|edema|fever/i, (c, P) => [{a:'wbc', to:P}, {a:'hue', on:P, col:'#ff3a2a', v:[0, 0.4]}, {a:'morph', on:P, s:[1, 1.08], t:3, wob:0.01}]],
  [/transfus|red cells|plasma|platelets before|crossmatch|blood products|packed/i, (c, P) => [...IV('#ff2a3a', 1.6), {a:'feed', to:P}], null, 'do'],
  [/large(-bore)? IV|two IVs|crystalloid|fluids|volume|resuscitat|saline|bolus/i, (c, P) => [...IV(COL.fluid, 1.6), {a:'feed', to:P}], null, 'do'],
  [/tranexamic|TXA|fibrinogen|cryoprecip/i, (c, P) => [{a:'drug', to:pp() ? bed().toArray() : P, col:'#ffd166', txt:'The clot holds'}, pp() || F() && kindOf(c) === 'bleed' ? {a:'gush', ...bloodWay(), stop:3} : {a:'glow', on:P, col:COL.ok}], null, 'do'],
  [/ DIC|coagulopathy|clotting factors|consumptive|coagulation fails/i, (c, P) => F() ? [{a:'gush', ...bloodWay(), sp:1.5, pool:pg() ? true : null, n:110}, {a:'ring', at:P, col:COL.bad}] : null],
  [/shock|HR climbs|cardiac arrest|hypotens|collapse|exsanguin|liters? lost|2 L lost/i, (c, P) => [{a:'flow', on:['FMA3784', 'FMA14765'], col:'#ff2a3a', n:7, r:0.14, sp:0.5}, ...ill(c, P, 1).slice(0, 2)]],
  [/bleed|blood pours|hemorrhage|spotting|blood floods|soaking|clots fill/i, (c, P) => F() ? (c.ov || []).some(o => o.t === 'blood') && !pg() ? [{a:'grow', s:[0.15, 1]}, {a:'feed', to:P}, {a:'ring', at:P, col:COL.bad}] : [pp() ? {a:'spiral', open:[0.3, 1]} : {a:'feed', to:P}, {a:'gush', ...bloodWay(), pool:pp() || null}] : [{a:'grow', s:[0.2, 1]}, {a:'feed', to:P}]],
  [/pain relief|analges|NSAID|ibuprofen|anesthe|block\b|epidural|acetaminophen/i, (c, P) => [{a:'drug', to:P, col:COL.drug, txt:'The pain fades'}, {a:'hue', on:P, col:COL.pain, v:[0.45, 0]}], null, 'do'],
  [/pain|tender|cramp|dysuria|burning/i, (c, P) => [{a:'ring', at:P, col:COL.pain}, {a:'hue', on:P, col:COL.pain, v:[0, 0.35]}, {a:'feed', to:P}]],
  [/urine stops|retention|bladder (wall|works|neck)|weak stream|back pressure|blocks the ureter|hydroneph/i, () => { const b = F() ? 'bladder_f' : 'FMA15900'; return [{a:'morph', on:b, s:[0.85, 1.12], t:4}, {a:'push', at:b, dir:[0, -1, 0.2], col:COL.urine, txt:'Urine cannot get out'}, {a:'hue', on:b, col:COL.urine, v:[0, 0.3]}]; }],
  [/tamsulosin|alpha-blocker|relaxes the outlet/i, () => [{a:'drug', to:'FMA9600', col:COL.drug, txt:'The outlet relaxes'}, {a:'flow', on:['FMA15900', 'FMA9600', 'FMA19667'], col:COL.urine, r:0.2}, {a:'morph', on:'FMA15900', s:[1.1, 0.8], t:4}], () => !F()],
  [/finasteride|shrinks|shrink/i, (c, P) => [{a:'morph', on:P, s:[1.08, 0.88], t:4}, {a:'grow', s:[1, 0.5]}, {a:'drug', to:P, col:COL.hormone}]],
  [/outflow|trapped|venous|veins? (close|dilat)|reflux|stagnant|engorg/i, (c, P) => [{a:'morph', on:P, s:[1, 1.1], t:3.5}, {a:'hue', on:P, col:'#40206a', v:[0, 0.5]}, {a:'feed', to:P, weak:1}]],
  [/\bsperms?\b/i, () => F() ? [{a:'flow', on:['vagina', 'cervix', 'uterus', 'tube_L'], col:'#e8f4ff', r:0.12, n:26}, {a:'glow', on:'ovary_L', col:COL.hormone, v:0.2}] : [{a:'flow', on:['FMA7212', 'FMA18257', 'FMA19236', 'FMA9600'], col:'#e8f4ff', r:0.13, n:26}, {a:'flow', on:['FMA7211', 'FMA18256', 'FMA19235', 'FMA9600'], col:'#e8f4ff', r:0.13, n:26}]],
  [/embryo|blastocyst|implants? in|follicle|ovulat|ovar(y|ies)|egg\b/i, (c, P) => [{a:'flow', on:/_R/.test(P) ? ['ovary_R', 'tube_R', 'uterus'] : ['ovary_L', 'tube_L', 'uterus'], col:'#ffe08a', n:3, r:0.34, sp:0.5}, {a:'grow', s:[0.3, 1]}, {a:'cloud', at:/^ovary/.test(P) ? P : 'ovary_L', col:COL.hormone, R:4}], () => F() && !pg()],
  [/estrogen|progest|testosterone|prolactin|GnRH|\bLH\b|\bFSH\b|hCG|hormone|cortisol|insulin|androgen|thyro|oxytocin receptor/i, (c, P) => [{a:'cloud', at:P, col:COL.hormone, in:!/releas|produc|secret|make|makes/i.test(c._t)}, {a:'feed', to:P, col:COL.hormone}, {a:'glow', on:P, col:COL.hormone, v:0.2}]],
  [/milk|\bducts?\b|breastfeed/i, (c, P) => { const s = /_R/.test(P) ? 'R' : 'L'; return [{a:'flow', on:['lobes_' + s, 'nipple_' + s], col:COL.milk, r:0.2, n:18}, {a:'glow', on:'lobes_' + s, col:COL.milk, v:0.25}]; }, (c, P) => /breast|nipple|lobes/.test(P)],
  [/\bliver|periportal|hepat|\bbile\b/i, () => [{a:'hue', on:'FMA7197', col:'#ffb020', v:[0, 0.4]}, {a:'morph', on:'FMA7197', s:[1, 1.05], t:3}, {a:'ring', at:'FMA7197', col:COL.pain}]],
  [/kidney|glomerul|creatinine|\brenal/i, () => [{a:'hue', on:['FMA7204', 'FMA7205'], col:'#ffb020', v:[0, 0.45]}, {a:'feed', to:'FMA7204'}, {a:'ring', at:'FMA7204', col:COL.pain}]],
  [/spread|metasta|nodes?\b|invad|\bseed|\bsheds?\b/i, (c, P) => [{a:'spread', from:spot(P), to:(c.hl || []).slice(1, 4).concat(F() ? ['ln_ei', 'ln_ii'] : ['ln_ii', 'ln_pa']), col:'#c070ff'}, {a:'grow', s:[0.5, 1.08]}]],
  [/grow|mass\b|tumor|cancer|fibroid|cyst|plaque|thicken|hyperpl|nodule|clone|dysplas/i, (c, P) => [{a:'grow', s:[0.2, 1]}, {a:'feed', to:P}], () => objs('@ov').length],
  [/stretch|support|prolaps|descend|drops|falls out|pelvic floor|pelvic pressure|abdominal pressure/i, (c, P) => [{a:'push', at:spot(P), dir:[0, -1, 0.15], txt:'Weight and pressure push down'}, {a:'slide', on:F() && !pg() ? ['uterus', 'cervix', 'endometrium'] : [P], mv:[0, -0.9, 0.2], bob:0.12}], () => F() && !preg()],
  [/big baby|macrosomia|4\.2 kg|over-stretched|twins|baby large|weight of the baby/i, () => preg() ? [{a:'morph', on:['fetus'], s:[0.9, 1.04], t:4}, {a:'fheart', bpm:[140, 140]}] : [{a:'morph', on:'gravid', base:'low', s:[0.92, 1.05], t:4, wob:0.012}], () => pg()],
  [/baby|fetus|fetal|birth|deliver/i, () => preg() ? [{a:'fheart', bpm:[140, 140]}, {a:'feed', to:'placenta'}, {a:'turn', on:'fetus', ang:[-0.05, 0.05], sway:1.4, axis:[0, 0, 1]}] : null, preg],
];
const SPLIT = s => s.replace(/;\s+/g, '\n').replace(/([.!?])\s+(?=[A-Z0-9“"(])/g, '$1\n').split('\n');
function sentences(s) { s = String(s || '').replace(/\b(e\.g|i\.e|vs|approx|Dr|St|E|S|N|T|C|G)\.(?=\s)/g, m => m.slice(0, -1) + '\u2024'); const out = SPLIT(s).map(x => x.replace(/\u2024/g, '.').trim()).filter(x => x.length > 2), l = []; for (const x of out) { if (l.length && (x.length < 28 || l.at(-1).length < 24) && (l.at(-1) + x).length < 150) l[l.length - 1] += ' ' + x; else l.push(x); } return l; }
const NOT = /^(never|do not|don.t|avoid|no )\b/i, MOVES = new Set(['morph', 'beat', 'turn', 'slide', 'grow']);
/** At most four acts, and no two that move the same part. */
function trim(list) { const moved = new Set(), seen = new Set(), out = []; for (const f of list) { if (!f) continue; const k = f.a === 'foley' || f.kind === 'catheter' && /^(FMA15900|bladder_f)$/.test(f.to) ? 'foley' : f.a + (f.at || f.to || f.on || f.kind || ''), on = MOVES.has(f.a) ? [].concat(f.a === 'grow' ? '@ov' : f.on) : []; if (seen.has(k) && !['flow', 'hand'].includes(f.a) || on.some(x => moved.has(x))) continue; seen.add(k); on.forEach(x => moved.add(x)); out.push(f); if (out.length > 4) break; } return out; }
/** What the model does for one sentence. */
export function actsFor(text, c, P, kind) {
  c._t = text; if (NOT.test(text)) return [{a:'ban', at:spot(P), txt:'Not this'}, {a:'glow', on:P, col:COL.bad, v:0.16}];
  const tx = kind === 'tx' || kind === 'after', hit = [], place = spot(P); let n = 0;
  for (const [re, fn, when, mode] of RULES) { if (!re.test(text) || mode === 'do' && !tx && kind !== 'dx' || when && !when(c, P)) continue; let l = null; try { l = fn(c, P, text, tx); } catch (e) { console.warn('acts3d', e); } if (!l) continue; for (const f of l) for (const k of ['at', 'to']) if (f[k] === '@ov0') f[k] = place; hit.push(...l); if (++n > 1) break; }
  const own = hit.length ? hit : tx ? heal(c, P) : ill(c, P, kind === 'worse'); for (const f of own) for (const k of ['at', 'to', 'on']) if (f[k] === '@ov0') f[k] = k === 'on' ? '@ov' : place; if (!objs('@ov').length) for (let i = 0; i < own.length; i++) if (own[i]?.a === 'grow') own[i] = own.some(f => f.a === 'morph') ? null : {a:'morph', on:P, s:(own[i].s || [0, 1])[1] < (own[i].s || [0, 1])[0] ? [1.07, 0.97] : [0.95, 1.06], t:3.5, wob:0.012}; return trim(own);
}
const clip = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/[\s,;:(]+\S*$/, '') + '…';
// headings that tell a result, not an action: then the first sentence of the step that tells what to do is used
const LIKE = /^(delivered|undetectable|the (bleed|test)|harmless|pressure peaks|return of|growing|results|time together|watch two|twin a|say it|prevention|support|growth and)|\bis (shrinking|born)|may return/i, DOIT = /^(give|check|watch|keep|start|stop|do |call|deliver|treat|plan|offer|test|repeat|monitor|continue|use|take|avoid|never|look|ask|screen|measure|follow|tell|place|hold|fill|document|note|send|return|come|explain|talk|weigh|wait|restart|switch|confirm|refer|massage|count|examine|inspect|reduce|support|go )/i;
/** What to do at this stage, from the plan of this case: {do, not}. */
export function todo(s, c, kind) {
  const fit = window.RTXFIT?.[c.id] || {}, nm = k => (fit[k]?.[0] || TX[k]?.n || '').replace(/\s*\(IM\)$/, ''), st = (c.tx?.steps || []).map(x => x.filter(k => TX[k]).map(nm).slice(0, 2).join(' or ')).filter(Boolean), harm = Object.entries(c.tx?.harm || {}).filter(([k]) => TX[k]), low = x => /^[A-Z][a-z]/.test(x) && !/^(Bishop|Kleihauer|Rh|Doppler|McRoberts|Johnson)/.test(x) ? x[0].toLowerCase() + x.slice(1) : x, list = a => a.map((x, i) => `${i + 1}. ${x}`).join('  ');
  const o = {do:'', not:''}; if (!st.length) return o;
  if (kind === 'start' || kind === 'inside') o.do = c.find?.length ? `Look for: ${clip(c.find[kind === 'start' ? 0 : c.find.length > 1 ? 1 : 0], 150)}` : '';
  else if (kind === 'present' || kind === 'dx' || kind === 'cut') o.do = (kind === 'dx' ? 'Next: ' : 'Do first: ') + list(st.slice(0, 3));
  else if (kind === 'worse') o.do = 'Prevent this with: ' + list(st.slice(0, 3));
  else if (kind === 'tx') { const i = s.tx ? (c.tx.steps || []).findIndex(x => x.includes(s.tx)) : -1, n = i >= 0 && st[i + 1]; o.do = s.tx ? `Do now: ${clip([].concat((c.tx.steps || [])[i] || s.tx).map(nm).join(' or '), 120)}.${n ? ` Next: ${low(clip(n, 80))}.` : ''}` : LIKE.test(s.h) ? clip(sentences(s.d).find(x => DOIT.test(x)) || '', 170) : `${s.h}.`; }
  else if (kind === 'after') o.do = c.mgmt?.length ? `Keep in mind: ${clip(c.mgmt.at(-1), 150)}` : '';
  if (harm.length && (kind === 'tx' || kind === 'present')) { const n = kind === 'present' ? 0 : (s._n || 0) % harm.length, [k, why] = harm[n]; o.not = `${TX[k].n}. ${why}`; }
  return o;
}
export const stageKind = s => s.cut3 ? 'cut' : s.kind || (s.br === 't' ? /recover|stable|^after|follow|^delivered$/i.test(s.h + ' ' + s.t) ? 'after' : 'tx' : s.br === 'u' ? 'worse' : (s.k ?? 1) >= 1 ? 'present' : 'inside');

let run0 = null, box = null, timer = 0;
/** The scenes of a stage: [{say, fx}]. */
export function scenes(s, c) {
  const kind = stageKind(s), P = main(c), list = sentences(s.d).slice(0, 7); if (kind === 'cut') return [{say:list[0] || s.h, fx:[{a:'ring', at:spot(P), col:COL.pain}]}];
  if (kind === 'present' && s.kind) { const f = (c.find || []).slice(0, 5); list.length = 0; list.push(...f.map(x => x.replace(/([^.!?])$/, '$1.'))); if (!list.length) list.push(...sentences(s.d).slice(0, 4)); }   // the story stands on the page already: here every finding is shown where it is
  const first = kind === 'tx' || kind === 'dx' ? s.h + '. ' : '';
  return list.map((say, i) => ({say, fx:trim([...(i === 0 && s.fx ? s.fx.filter(f => f.a !== 'glow' || s.fx.length < 2) : []), ...actsFor((i ? '' : first) + say, c, P, kind)])}));
}
function caption(s, c) {
  const st = document.getElementById('stage'); if (!box) { box = document.createElement('div'); box.id = 'actcap'; box.setAttribute('role', 'status'); st.append(box); box.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) scene(+b.dataset.i, 1); else if (e.target.closest('[data-fold]')) { box.classList.toggle('min'); } }); }
  const n = run0.list.length;
  box.innerHTML = `<button class="acx" data-fold aria-label="Fold or open this box">▾</button><div class="ach"><b>What is happening</b>${n > 1 ? `<span class="acd">${run0.list.map((_, i) => `<button data-i="${i}" aria-label="Scene ${i + 1} of ${n}"></button>`).join('')}</span>` : ''}</div><p class="acs"></p>`; box.classList.add('on');
}
function scene(i, hand) {
  if (!run0) return; clearTimeout(timer); run0.i = i; const x = run0.list[i]; if (x.fx.some(f => f.a === 'grow' || [].concat(f.on || []).includes('@ov'))) FX.settle(); FX.play(x.fx); box.querySelector('.acs').textContent = x.say; box.querySelectorAll('[data-i]').forEach((b, k) => b.classList.toggle('on', k === i));
  if (run0.list.length > 1) timer = setTimeout(() => scene((i + 1) % run0.list.length), (hand ? 4000 : 0) + clamp(3200 + x.say.length * 38, 5200, 9500));
}
export function run(s, c) { stop(); run0 = {list:scenes(s, c), i:0}; if (!run0.list.length) { run0 = null; return; } caption(s, c); scene(0); }
export function stop() { clearTimeout(timer); run0 = null; FX.clear(); box?.classList.remove('on'); }
window.__acts = {now:() => run0 && {i:run0.i, list:run0.list}, scene:i => scene(i, 1), scenes, todo, stageKind, actsFor};   // for tests
