// Step-by-step animations on the 3D model (added 2026-12-20). Each stage of a case's ⏱ step-through can carry
// fx:[...] acts that play on the model while that stage is shown, so every step SHOWS what is happening:
//   {a:'glow',  on:[ids], col}                      pulsing glow on parts (pregnancy ids too: gravid, placenta, fetus, ucord, clot, cervix_lab)
//   {a:'flow',  line:'uta_L' | on:[ids] | pts:[[x,y,z]..], col, n, sp, r, rev}   beads travelling along a vessel, duct or route
//   {a:'arrow', at:id | [x,y,z], txt, col}             bobbing pointer with a short caption pinned to the spot
//   {a:'beat',  on:id, amp, per}                        rhythmic squeeze (contractions, massage) or swelling (amp < 0 shrinks)
//   {a:'tool',  kind, to:id | [x,y,z], from:'vag'|'abd'|'skin'|'scrotum'|'perineum'|[x,y,z], txt}
//               kind: needle, catheter, balloon, probe, scalpel, clamp, suture, suction, iud, scope
//   {a:'drug',  to:id, col, txt}                        medicine arriving through the arteries and soaking into the target
//   {a:'ring',  at:id, col}                             spreading ripples (pain, inflammation, pressure)
//   {a:'spread',from:id, to:[ids], col}                 spread from one place to others (infection, cancer, blood)
// Findings (overlays) also ease in and out between stages instead of jumping. Everything here is drawn on top of the
// model (no depth test) so it is never hidden inside a cut organ, and it is cleared at every stage change.
import * as C from './core.js?v=360';
const {S, THREE} = C;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[ch]);
export const COL = {blood:'#ff2a3a', fetal:'#ff6a6a', drug:'#40e0ff', abx:'#5dff8a', utero:'#c77dff', hormone:'#ffd166', pus:'#ffb020', pain:'#ff8a3a',
  sperm:'#e8f4ff', egg:'#ffe08a', fluid:'#9fdcff', cancer:'#c070ff', ok:'#3ddc84', air:'#d0f0ff', urine:'#ffe66a'};

let G = null, acts = [], t0 = 0, labHost = null, grown = [];
const geo = {};
function grp() {
  if (!G) { G = new THREE.Group(); G.name = 'stepfx'; G.renderOrder = 20; C.get().scene.add(G); }
  return G;
}
const bmat = (col, op = 0.95) => new THREE.MeshBasicMaterial({color:new THREE.Color(col), transparent:true, opacity:op, depthTest:false, depthWrite:false});
function put(m, ro = 20) { m.renderOrder = ro; m.traverse(x => { x.renderOrder = ro; x.frustumCulled = false; }); grp().add(m); return m; }

// ---------- where things are ----------
function objFor(id) {
  const pg = C.pregGroup();
  if (pg && pg.g.visible) { const o = {gravid:pg.wall, placenta:pg.plac, fetus:pg.fet, ucord:pg.cord, clot:pg.clot.visible ? pg.clot : null, cervix_lab:pg.ring}[id]; if (o) return o; }
  if (id === 'gravid' || id === 'cervix_lab') return S.byId[id === 'gravid' ? 'uterus' : 'cervix']?.mesh;
  return S.byId[id]?.mesh || S.lineK[id]?.mesh || null;
}
const box = new THREE.Box3();
export function where(a) {
  if (a == null) return null;
  if (Array.isArray(a) && typeof a[0] === 'number') return C.get().root.localToWorld(V(...a));
  if (a && a.isVector3) return a.clone();
  const o = objFor(a); if (!o) return null;
  o.updateMatrixWorld(true); box.setFromObject(o); if (box.isEmpty()) return null; return box.getCenter(V());
}
function sizeOf(a) { const o = typeof a === 'string' ? objFor(a) : null; if (!o) return 2; box.setFromObject(o); const s = box.getSize(V()); return Math.max(0.6, Math.min(8, (s.x + s.y + s.z) / 3)); }
// entry points for instruments
function entry(kind, to) {
  if (Array.isArray(kind) || kind?.isVector3) return where(kind);
  const T = to.clone();
  const vb = S.byId.vagina?.mesh; let intro = V(0, 71.5, 12.5);
  if (vb) { box.setFromObject(vb); if (!box.isEmpty()) intro = V(0, box.min.y + 0.4, (box.min.z + box.max.z) / 2 + 1.2); }
  switch (kind) {
    case 'vag': return intro.clone().add(V(0, -6, 3.5));
    case 'perineum': return intro.clone().add(V(0, -5, 1));
    case 'scrotum': return T.clone().add(V(0, -5, 5));
    case 'skin': return T.clone().add(V(5, 3, 10));
    case 'abd': default: return T.clone().add(V(4, 7, 10));
  }
}
function linePts(k) { const L = S.lineK[k]; if (!L || !L.pts) return null; const r = C.get().root; return L.pts.map(p => r.localToWorld(V(...p))); }

// ---------- captions pinned to the model ----------
function lab(txt, col) {
  if (!labHost) { labHost = document.createElement('div'); labHost.id = 'fxlab'; document.getElementById('stage')?.appendChild(labHost); }
  const el = document.createElement('div'); el.className = 'fxl'; el.style.borderColor = col || '#ffd166'; el.textContent = txt; labHost.appendChild(el); return el;
}
// captions avoid each other, the case labels, the note and the step bar (boxes collected once per frame)
let taken = [], takenT = -1, frameNo = 0;
function obstacles() {
  if (takenT === frameNo) return taken; takenT = frameNo; taken = [];
  const hr = labHost.getBoundingClientRect();
  for (const e of document.querySelectorAll('#look.on, #tlbar.on')) { if (e.style.display === 'none' || !e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).visibility !== 'hidden') taken.push([r.left - hr.left, r.top - hr.top, r.width, r.height]); }
  return taken;
}
function placeLab(l, p, dy = 0) {
  const s = C.project(p); if (!s) { l.el.style.display = 'none'; return; }
  l.el.style.display = 'block'; const w = l.el.offsetWidth, h = l.el.offsetHeight;
  const W = labHost.clientWidth, H = labHost.clientHeight;
  let x = clamp(s[0] - w / 2, 4, Math.max(4, W - w - 4)), y = clamp(s[1] - h - 10 - dy, 4, Math.max(4, H - h - 4));
  const ob = obstacles(), hitAt = yy => ob.find(r => x < r[0] + r[2] + 3 && x + w + 3 > r[0] && yy < r[1] + r[3] + 3 && yy + h + 3 > r[1]);
  for (let k = 0; k < 8; k++) { const r = hitAt(y); if (!r) break; const up = r[1] - h - 4, dn = r[1] + r[3] + 4; y = up >= 4 && (Math.abs(up - y) <= Math.abs(dn - y) || dn > H - h - 4) ? up : dn; }
  y = clamp(y, 4, Math.max(4, H - h - 4)); ob.push([x, y, w, h]);
  // steady: ignore tiny wobble, glide on real moves
  if (l.x == null) { l.x = x; l.y = y; } else { const d = Math.hypot(x - l.x, y - l.y); if (d > 2.5 || l.mv) { l.x += (x - l.x) * 0.3; l.y += (y - l.y) * 0.3; l.mv = d > 0.6; } }
  l.el.style.transform = `translate(${Math.round(l.x)}px,${Math.round(l.y)}px)`;
}

// ---------- instruments ----------
const steel = () => new THREE.MeshBasicMaterial({color:0xd8dee6, transparent:true, opacity:0.98, depthTest:false, depthWrite:false});
function cyl(r1, r2, h, m) { const g = new THREE.CylinderGeometry(r1, r2, h, 14); g.rotateX(Math.PI / 2); g.translate(0, 0, h / 2); return new THREE.Mesh(g, m); }   // along +z from 0 to h
function toolMesh(kind, len) {
  const g = new THREE.Group(), st = steel();
  if (kind === 'needle') { const sh = cyl(0.05, 0.05, len, st); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 10).rotateX(-Math.PI / 2).translate(0, 0, len + 0.2), st);
    const hub = cyl(0.22, 0.22, 1.2, bmat('#3aa0ff', 0.95)); hub.position.z = -1.2; const syr = cyl(0.42, 0.42, 3.2, bmat('#e8f2ff', 0.55)); syr.position.z = -4.4; g.add(sh, tip, hub, syr); }
  else if (kind === 'scalpel') { const h = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, len * 0.7).translate(0, 0, len * 0.35 - len), st);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 1.4).translate(0, 0, 0.1), steel()); g.add(h, b); }
  else if (kind === 'clamp') { for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, len).translate(0, 0, -len / 2 + 0.3), st); j.userData.jaw = s; j.position.x = s * 0.35; g.add(j); } }
  else if (kind === 'probe') { const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 2.6, 4, 12).rotateX(Math.PI / 2).translate(0, 0, -2.2), bmat('#cfd8e6', 0.98));
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.7, 0.5), bmat('#8aa0b8', 0.98)); g.add(h, head);
    const fan = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.5, 24, 1, true, 0, Math.PI).rotateX(-Math.PI / 2).translate(0, 0, 2.9), new THREE.MeshBasicMaterial({color:0x7fe8ff, transparent:true, opacity:0.18, side:THREE.DoubleSide, depthTest:false, depthWrite:false, blending:THREE.AdditiveBlending}));
    fan.userData.fan = 1; g.add(fan); }
  else if (kind === 'iud') { const stem = cyl(0.07, 0.07, 2.6, bmat('#f4f4f0', 0.98)); const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8).rotateZ(Math.PI / 2).translate(0, 0, 2.6), bmat('#f4f4f0', 0.98));
    const cu = cyl(0.1, 0.1, 1.4, bmat('#d08a40', 0.98)); cu.position.z = 0.6; const ins = cyl(0.13, 0.13, len, bmat('#bfe0ff', 0.5)); ins.position.z = -len + 0.2; g.add(stem, arm, cu, ins); }
  return g;
}

// ---------- act builders: each returns {tick(t, u), done()} ----------
const B = {};
B.glow = f => {
  const shells = [], col = new THREE.Color(f.col || COL.blood);
  for (const id of [].concat(f.on || [])) { const o = objFor(id); if (!o) continue;
    o.traverse(x => { if (!x.isMesh || !x.geometry || x.userData.fxShell) return;
      const m = new THREE.Mesh(x.geometry, new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.0, depthWrite:false, blending:THREE.AdditiveBlending, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
      m.userData.fxShell = 1; m.renderOrder = 6; x.add(m); shells.push(m); }); }
  return {tick:t => { const a = (f.a ?? 0.32) * (0.55 + 0.45 * Math.sin(t * 3.2)); for (const m of shells) { m.material.opacity = a; m.visible = !!m.parent?.visible; } },
    done:() => shells.forEach(m => { m.parent?.remove(m); m.material.dispose(); })};
};
B.flow = f => {
  let pts = f.pts ? f.pts.map(p => where(p)) : (f.line && linePts(f.line)) || (f.on || []).map(where);
  pts = (pts || []).filter(Boolean); if (pts.length < 2) return null;
  if (f.rev) pts.reverse();
  const curve = new THREE.CatmullRomCurve3(pts), len = curve.getLength(), n = f.n || Math.min(40, Math.max(10, Math.round(len * 1.4)));
  const g = geo.bead ||= new THREE.SphereGeometry(1, 10, 8), m = bmat(f.col || COL.blood), mh = bmat(f.col || COL.blood, 0.35); mh.blending = THREE.AdditiveBlending;
  const R = f.r || 0.2, beads = [];
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(g, m), h = new THREE.Mesh(g, mh); b.scale.setScalar(R); h.scale.setScalar(2.2); b.add(h); b.userData.ph = i / n + Math.random() * 0.3 / n; beads.push(put(b)); }
  const sp = (f.sp || 1) * 4 / Math.max(4, len);
  return {tick:(t, u) => { for (const b of beads) { const k = (b.userData.ph + t * sp) % 1; curve.getPointAt(k, b.position); const fade = Math.min(1, k * 8, (1 - k) * 8) * u; b.scale.setScalar(R * (0.3 + 0.7 * fade)); } },
    done:() => beads.forEach(b => grp().remove(b))};
};
B.arrow = f => {
  const P = where(f.at); if (!P) return null; const col = f.col || '#ffd166';
  const cone = put(new THREE.Mesh(geo.cone ||= new THREE.ConeGeometry(0.45, 1.3, 16).translate(0, -0.65, 0), bmat(col)));
  const stem = put(new THREE.Mesh(geo.stem ||= new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8).translate(0, 1.1, 0), bmat(col, 0.85)));
  const l = f.txt ? {el:lab(f.txt, col)} : null; const up = V(), tmp = V();
  return {tick:(t, u) => { const cam = C.get().camera; up.set(0, 1, 0).applyQuaternion(cam.quaternion); const d = cam.position.distanceTo(P), sc = clamp(d / 40, 0.5, 3) * (0.4 + 0.6 * u);
      const off = (1.0 + 0.35 * Math.sin(t * 4.5)) * sc * 0.6; cone.position.copy(P).addScaledVector(up, off + 0.15 * sc); cone.quaternion.setFromUnitVectors(V(0, 1, 0), up); cone.scale.setScalar(sc);
      stem.position.copy(cone.position); stem.quaternion.copy(cone.quaternion); stem.scale.setScalar(sc);
      if (l) placeLab(l, tmp.copy(cone.position).addScaledVector(up, 2.4 * sc)); },
    done:() => { grp().remove(cone, stem); l?.el.remove(); }};
};
B.beat = f => {
  const o = objFor(f.on); if (!o) return null; const c = where(f.on); if (!c) return null;
  const par = o.parent; par.updateMatrixWorld(true); const cl = par.worldToLocal(c.clone());
  const p0 = o.position.clone(), s0 = o.scale.clone(), amp = f.amp ?? 0.06, per = f.per || 2.4;
  return {tick:(t, u) => { const ph = (t % per) / per, k = f.hold ? 1 : Math.sin(Math.PI * Math.min(1, ph * 1.6)) ** 2; const s = 1 - amp * k * u;
      o.scale.copy(s0).multiplyScalar(s); o.position.copy(p0).add(cl.clone().sub(p0).multiplyScalar(1 - s)); },
    done:() => { o.scale.copy(s0); o.position.copy(p0); }};
};
B.ring = f => {
  const P = where(f.at); if (!P) return null; const rs = [], R = f.r || Math.min(3, sizeOf(f.at) * 0.45), m0 = bmat(f.col || COL.pain, 0.7);
  for (let i = 0; i < 3; i++) { const r = put(new THREE.Mesh(geo.ring ||= new THREE.RingGeometry(0.85, 1, 48), m0.clone())); r.userData.ph = i / 3; rs.push(r); }
  return {tick:(t, u) => { const cam = C.get().camera; for (const r of rs) { const k = (r.userData.ph + t * 0.45) % 1; r.position.copy(P); r.quaternion.copy(cam.quaternion); r.scale.setScalar(R * (0.4 + 1.4 * k)); r.material.opacity = 0.75 * (1 - k) * u; } },
    done:() => rs.forEach(r => grp().remove(r))};
};
B.drug = f => {
  const T = where(f.to); if (!T) return null; const col = f.col || COL.drug, parts = [];
  // through the arteries: the uterine and ovarian arteries for the female pelvis, the testicular / penile / prostatic ones in men
  const female = S.sex === 'F', route = female ? ['uta_L', 'uta_R', 'ova_L', 'ova_R'] : /FMA72|FMA182|rete|apptes|tvag|scrotum|cord/.test(f.to || '') ? ['tsa_L', 'tsa_R'] : /FMA196|FMA182|glans|penis/.test(f.to || '') ? ['dpca_L', 'dpca_R'] : ['ivesa_L', 'ivesa_R'];
  const near = route.map(k => [k, linePts(k)]).filter(([, p]) => p).sort((a, b) => a[1][a[1].length - 1].distanceTo(T) - b[1][b[1].length - 1].distanceTo(T)).slice(0, 2);
  for (const [k] of near) { const fl = B.flow({line:k, col, n:12, r:0.17, sp:1.3}); if (fl) parts.push(fl); }
  // soaking in: specks drift inward and fade inside the target
  const g = geo.bead ||= new THREE.SphereGeometry(1, 10, 8), m = bmat(col, 0.9), R = sizeOf(f.to) * 0.9 + 1, sp = [];
  for (let i = 0; i < 26; i++) { const b = put(new THREE.Mesh(g, m.clone())); const d = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); b.userData = {d, ph:Math.random()}; sp.push(b); }
  const l = f.txt ? {el:lab(f.txt, col)} : null;
  return {tick:(t, u) => { for (const p of parts) p.tick(t, u); for (const b of sp) { const k = (b.userData.ph + t * 0.35) % 1; b.position.copy(T).addScaledVector(b.userData.d, R * (1 - k)); b.scale.setScalar(0.16 * u); b.material.opacity = 0.9 * Math.min(1, k * 4) * (1 - k * 0.6) * u; }
      if (l) placeLab(l, T, 26); },
    done:() => { parts.forEach(p => p.done()); sp.forEach(b => grp().remove(b)); l?.el.remove(); }};
};
B.spread = f => {
  const from = where(f.from); if (!from) return null; const fl = [];
  for (const id of [].concat(f.to || [])) { const P = where(id); if (!P) continue; const mid = from.clone().lerp(P, 0.5).add(V(0, 1.2, 0.6)); const x = B.flow({pts:[from, mid, P], col:f.col || COL.pus, n:9, r:0.2, sp:0.7}); if (x) fl.push(x); }
  return {tick:(t, u) => fl.forEach(x => x.tick(t, u)), done:() => fl.forEach(x => x.done())};
};
B.tool = f => {
  const T = where(f.to); if (!T) return null; const kind = f.kind || 'needle';
  const E = entry(f.from || (kind === 'probe' ? 'skin' : ['catheter', 'balloon', 'suction', 'iud'].includes(kind) ? 'vag' : 'abd'), T);
  const dir = T.clone().sub(E).normalize(), len = E.distanceTo(T), l = f.txt ? {el:lab(f.txt, '#9fe6f4')} : null;
  if (['catheter', 'balloon', 'suction', 'scope'].includes(kind)) {
    // a flexible tube that feeds in from the entry point, curving gently, to the target
    const mid = E.clone().lerp(T, 0.55).add(V(0, 0.6, 0.4)), curve = new THREE.CatmullRomCurve3([E, mid, T]);
    const tg = new THREE.TubeGeometry(curve, 48, kind === 'scope' ? 0.3 : 0.17, 10, false), tm = put(new THREE.Mesh(tg, bmat(kind === 'scope' ? '#2a2f36' : '#e8f4ff', kind === 'scope' ? 0.98 : 0.7)));
    const full = tg.index.count; tg.setDrawRange(0, 0);
    const bal = kind === 'balloon' ? put(new THREE.Mesh(geo.bead ||= new THREE.SphereGeometry(1, 10, 8), bmat('#ffb0c0', 0.55))) : null;
    const tip = kind === 'scope' ? put(new THREE.Mesh(geo.bead, bmat('#fffbe0', 0.9))) : null;
    const suck = kind === 'suction' ? B.flow({pts:[T, mid, E], col:'#8a1020', n:14, r:0.18, sp:1.6}) : null;
    return {tick:(t, u) => { const k = ease((t - 0.2) / 1.8); tg.setDrawRange(0, Math.floor(full * k / 6) * 6);
        if (bal) { bal.position.copy(T); bal.scale.setScalar(sizeOf(f.to) * 0.55 * ease((t - 2.1) / 1.6) + 0.01); }
        if (tip) { curve.getPointAt(Math.max(0.001, k), tip.position); tip.scale.setScalar(0.35 + 0.1 * Math.sin(t * 8)); }
        if (suck && t > 2) suck.tick(t, u); if (l) placeLab(l, E.clone().lerp(T, 0.4)); },
      done:() => { grp().remove(tm); bal && grp().remove(bal); tip && grp().remove(tip); suck?.done(); tg.dispose(); l?.el.remove(); }};
  }
  if (kind === 'suture') {
    // a curved needle circling the tear with the thread left behind
    const pts = [], R = sizeOf(f.to) * 0.5 + 0.5; const tl = put(new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color:0x7fd0ff, depthTest:false, transparent:true})));
    const nd = put(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 20, Math.PI), steel()));
    return {tick:(t, u) => { const a = t * 2.2, p = T.clone().add(V(Math.cos(a) * R, (t % 6) * 0.25 - 0.75, Math.sin(a) * R * 0.6)); nd.position.copy(p); nd.rotation.set(0, a, 0.6);
        if (pts.length < 200) { pts.push(p.clone()); tl.geometry.setFromPoints(pts); } if (l) placeLab(l, T, 20); },
      done:() => { grp().remove(tl, nd); l?.el.remove(); }};
  }
  const m = put(toolMesh(kind, Math.min(10, len))); m.lookAt(dir); m.quaternion.setFromUnitVectors(V(0, 0, 1), dir);
  const start = T.clone().addScaledVector(dir, -Math.max(6, len * 0.7)), stopAt = kind === 'probe' ? T.clone().addScaledVector(dir, -Math.min(len * 0.6, 7)) : T.clone().addScaledVector(dir, -0.3);
  return {tick:(t, u) => { const k = ease((t - 0.2) / 1.6); m.position.lerpVectors(start, stopAt, k);
      if (kind === 'scalpel' && k >= 1) m.position.add(V(Math.sin(t * 2) * 0.6, 0, 0));
      if (kind === 'probe') m.children.forEach(c => { if (c.userData.fan) c.material.opacity = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 6)) * k; });
      if (kind === 'clamp') m.children.forEach(c => { if (c.userData.jaw) c.position.x = c.userData.jaw * (0.35 - 0.25 * ease((t - 1.8) / 0.8)); });
      if (l) placeLab(l, m.position); },
    done:() => { grp().remove(m); l?.el.remove(); }};
};

// ---------- findings ease between stages ----------
// overlays (masses, blood, cysts) of the new stage grow from the size they had at the last stage
export function easeOverlays(fromK, toK) {
  grown = [];
  const r0 = toK > 0.02 ? clamp((fromK || 0) / toK, 0.08, 3) : 1; if (Math.abs(r0 - 1) < 0.02) return;
  for (const o of S.ov) if (o.isMesh && !o.userData.stream) { const s1 = o.scale.clone(); o.scale.multiplyScalar(r0); grown.push({o, s0:o.scale.clone(), s1}); }
}

// ---------- run a stage ----------
export function play(fx) {
  clear(); t0 = performance.now();
  // one caption at a time keeps the view readable: the first act that has words keeps them
  let said = false; fx = (fx || []).map(f => { if (!f.txt) return f; if (said) { const g = {...f}; delete g.txt; return g; } said = true; return f; });
  for (const f of fx || []) { try { const a = B[f.a]?.(f); if (a) acts.push(a); } catch (e) { console.warn('stepfx', f, e); } }
}
window.__stepfx = {where};
export function clear() { for (const a of acts) try { a.done(); } catch (e) {} acts = []; if (labHost) labHost.innerHTML = ''; }
export function active() { return acts.length > 0; }
C.on('frame', () => {
  frameNo++; const t = (performance.now() - t0) / 1000, u = ease(t / 0.8);
  for (const a of acts) try { a.tick(t, u); } catch (e) {}
  if (grown.length) { const k = ease(t / 1.6); for (const g of grown) g.o.scale.lerpVectors(g.s0, g.s1, k); if (k >= 1) grown = []; }
});
