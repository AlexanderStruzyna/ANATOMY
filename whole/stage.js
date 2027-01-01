// Whole-patient simulator: the 3D stage. One body, layers that can be solid, see-through or off, a camera that flies to
// regions, labels, picking, and the living parts: the heart beats at the patient's rate, the lungs move at the breathing
// rate. Injuries and devices are drawn by fx.js from a list the page hands over (Stage.apply).
import {THREE, G, load, ghost} from './body.js?v=475';
import {OrbitControls} from '../surgery/OrbitControls.js';
import {tune} from '../surgery/perf.js';
import {FX} from './fx.js?v=1191';
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t;
// region views: centre, width and height of what must fit (cm), and the direction the camera looks from
export const VIEWS = {
  whole: {n: 'Whole body', c: [0, 84, 9], w: 72, h: 172, d: [.12, .08, 1]}, head: {n: 'Head', c: [0, 154, 9], w: 22, h: 26, d: [.55, .18, 1]}, brain: {n: 'Brain', c: [0, 157, 9], w: 18, h: 17, d: [.4, .55, 1]},
  neck: {n: 'Neck and airway', c: [0, 141, 9], w: 22, h: 22, d: [.5, .1, 1]}, chest: {n: 'Chest', c: [0, 122, 10], w: 40, h: 42, d: [.18, .1, 1]}, heart: {n: 'Heart', c: [2, 123.5, 12], w: 17, h: 17, d: [.25, .12, 1]},
  chestR: {n: 'Right chest', c: [-7, 122, 10], w: 26, h: 40, d: [-.75, .12, 1]}, chestL: {n: 'Left chest', c: [7, 122, 10], w: 26, h: 40, d: [.75, .12, 1]},
  abdomen: {n: 'Abdomen', c: [0, 102, 11], w: 34, h: 40, d: [.14, .06, 1]}, ruq: {n: 'Liver', c: [-4, 111, 11], w: 24, h: 22, d: [-.3, .1, 1]}, luq: {n: 'Spleen', c: [7, 110, 10], w: 20, h: 20, d: [.9, .1, .7]},
  flank: {n: 'Kidneys (from behind)', c: [0, 105, 7], w: 30, h: 26, d: [.2, .1, -1]}, pelvis: {n: 'Pelvis', c: [0, 86, 9], w: 38, h: 30, d: [.15, .2, 1]},
  legR: {n: 'Right leg', c: [-9, 42, 9], w: 26, h: 92, d: [-.5, .08, 1]}, legL: {n: 'Left leg', c: [9, 42, 9], w: 26, h: 92, d: [.5, .08, 1]}, thighR: {n: 'Right thigh', c: [-9, 62, 9], w: 22, h: 48, d: [-.5, .08, 1]}, thighL: {n: 'Left thigh', c: [9, 62, 9], w: 22, h: 48, d: [.5, .08, 1]},
  shinR: {n: 'Right lower leg', c: [-9, 22, 8], w: 20, h: 44, d: [-.6, .1, 1]}, shinL: {n: 'Left lower leg', c: [9, 22, 8], w: 20, h: 44, d: [.6, .1, 1]},
  armR: {n: 'Right arm', c: [-23, 102, 10], w: 24, h: 74, d: [-.6, .08, 1]}, armL: {n: 'Left arm', c: [23, 102, 10], w: 24, h: 74, d: [.6, .08, 1]},
  spine: {n: 'Spine (from behind)', c: [0, 118, 6], w: 26, h: 76, d: [.25, .08, -1]}, back: {n: 'Back', c: [0, 84, 9], w: 72, h: 172, d: [-.12, .08, -1]}, side: {n: 'From the side', c: [0, 110, 9], w: 40, h: 110, d: [1, .06, .12]},
};
function studio() { const s = new THREE.Scene(); s.background = new THREE.Color('#1d262d'); const p = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(i, i * .97, i * .93), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; p(0, 8, 5, 7, 4, 9); p(7, 3, 5, 2, 5, 4.5); p(-7, 3, 4, 3, 3, 3.5); p(0, -8, 2, 9, 2, .8); p(6, -2, -6, 3, 6, 1.6); p(-6, 0, -6, 3, 6, 1.3); return s; }
export class Stage {
  constructor(el, o = {}) {
    this.el = el; this.o = o; const r = this.r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'}); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.localClippingEnabled = true; el.prepend(r.domElement);
    const s = this.scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(studio(), .04).texture; s.environmentIntensity = .6; pm.dispose();
    { const c = document.createElement('canvas'); c.width = 16; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#16222b'); g.addColorStop(.55, '#0b1218'); g.addColorStop(1, '#05080b'); x.fillStyle = g; x.fillRect(0, 0, 16, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; s.background = t; }
    this.cam = new THREE.PerspectiveCamera(30, 1, 2, 2400); this.ctl = new OrbitControls(this.cam, r.domElement); this.ctl.enableDamping = true; this.ctl.dampingFactor = .12; this.ctl.minDistance = 8; this.ctl.maxDistance = 900; this.ctl.addEventListener('start', () => { this.fly = null; this.o.onMove && this.o.onMove(); });
    s.add(new THREE.HemisphereLight('#e6f1ff', '#3b2a25', .85)); const k = this.key = new THREE.DirectionalLight('#fff2e2', 2.1), f = this.fill = new THREE.DirectionalLight('#b6d2ff', .75), b = this.rim = new THREE.DirectionalLight('#ffd9c0', .9); s.add(k, f, b, k.target, f.target, b.target);
    { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 70), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.set(0, -1.6, 9); s.add(m); }
    tune(r); this.t = 0; this.last = performance.now(); this.lab = []; this.L = {skin: 1, muscle: 0, bone: 2, organ: 2, vessel: 2}; this.see = new Set(); this.hide = new Set();
    this.ph = {hr: 76, rr: 14, amp: 1, lung: {R: 1, L: 1}, med: 0, vent: 0}; this.beat = 0; this.breath = 0; this.ray = new THREE.Raycaster();
    new ResizeObserver(() => this.size()).observe(el); this.size(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    let dn = null; r.domElement.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); r.domElement.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6) this.pick(e); dn = null; });
    this.go('whole', true);
  }
  async init(v = '') { const b = await load(this.o.onLoad, v); this.B = b; this.P = b.P; this.scene.add(b.root); this.fx = new FX(this, b); this.layers(this.L); this.ready = true; setTimeout(() => this.warm(), 400); return this; }
  // build the see-through and the solid drawing program of every tissue once, right after loading, so the first step that
  // clears a part out of the way does not stall on a phone
  warm() { try { const was = []; for (const id in this.P) { const p = this.P[id]; was.push([p, p.mat.userData.u.uGhost.value, p.mesh.visible]); ghost(p.mat, was[was.length - 1][1] ? 0 : 1); p.mesh.visible = true; } this.r.compile(this.scene, this.cam); for (const [p, g, v] of was) { ghost(p.mat, g); p.mesh.visible = v; } } catch (e) {} }
  size() { const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.w = w; this.h = h; this.r.setSize(w, h, false); this.r.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; this.cam.aspect = w / h; const pr = Math.min(this.padR || 0, w * .6), pt = Math.min(this.padT || 0, h * .4); if (pr || pt) this.cam.setViewOffset(w, h, pr / 2, -pt / 2, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); if (this.view && !this.user) this.go(this.view, true); }
  pad(r, t) { r = Math.round(r || 0); t = Math.round(t || 0); if (r === (this.padR || 0) && t === (this.padT || 0)) return; this.padR = r; this.padT = t; this.size(); }
  // layers: 0 off, 1 see-through, 2 solid. see = part ids forced see-through, hide = part ids forced off (for one step)
  layers(L, see, hide) {
    Object.assign(this.L, L || {}); if (see) this.see = new Set(see); if (hide) this.hide = new Set(hide); if (!this.P) return;
    for (const id in this.P) { const p = this.P[id], ly = p.mesh.userData.layer; if (ly === 'space') continue; let v = this.L[ly] ?? 2; if (this.hide.has(id)) v = 0; else if (this.see.has(id)) v = Math.min(v, 1) || 1; if (p.gone) v = 0; if (p.sex && p.sex !== this.sex) v = 0; p.v = v; p.mesh.visible = v > 0; ghost(p.mat, v === 1 ? 1 : 0); p.mesh.renderOrder = v === 1 ? (ly === 'skin' ? 9 : 7) : 0; }
    if (this.fx) this.fx.layers();
  }
  setSex(s) { this.sex = s; if (!this.P) return; this.sex = s || 'M'; for (const [id, x] of [['uterus', 'F'], ['breast', 'F'], ['prostate', 'M']]) this.P[id].sex = x; this.layers(); }
  // what the page wants drawn: injuries, collections, devices (see fx.js) and the living numbers
  apply(list, now) { if (this.fx) this.fx.apply(list || [], now); }
  phys(p) { Object.assign(this.ph, p); G.uSkin.value.set(p.pallor ?? G.uSkin.value.x, p.cyan ?? G.uSkin.value.y, p.mottle ?? G.uSkin.value.z); if (p.water) G.uWater.value.set(p.water[0], p.water[1]); if (p.perf !== undefined) G.uPerf.value = p.perf; if (p.jaun !== undefined) G.uJaun.value = p.jaun; }
  go(view, now) {
    const q = this.pose(view); if (!q) return; this.view = view; this.user = false; const {p, t} = q;
    if (now) { this.cam.position.copy(p); this.ctl.target.copy(t); this.fly = null; this.ctl.update(); } else this.fly = {k: 0, p0: this.cam.position.clone(), t0: this.ctl.target.clone(), p, t};
  }
  // fit a list of parts or points
  focus(ids, d = [.3, .12, 1], pad = 1.25, now) { const b = new THREE.Box3(); for (const i of ids) { if (Array.isArray(i)) b.expandByPoint(V(...i)); else if (this.P[i]) b.union(this.P[i].box); } if (b.isEmpty()) return; const s = b.getSize(V(0, 0, 0)), c = b.getCenter(V(0, 0, 0)); this.go({c: [c.x, c.y, c.z], w: Math.max(8, Math.max(s.x, s.z) * pad), h: Math.max(8, s.y * pad), d}, now); }
  loop(n) { requestAnimationFrame(this.loop); const dt = Math.min(.1, (n - this.last) / 1000); this.last = n; if (document.hidden || this.pause) return; this.t += dt; this.step(dt); }
  step(dt) {
    if (this.fly) { const f = this.fly; f.k = Math.min(1, f.k + dt / 1.2); const e = f.k * f.k * (3 - 2 * f.k); this.ctl.target.lerpVectors(f.t0, f.t, e); const a = f.p0.clone().sub(f.t0), b = f.p.clone().sub(f.t), r = lerp(a.length(), b.length(), e); a.normalize().lerp(b.normalize(), e).normalize(); this.cam.position.copy(this.ctl.target).addScaledVector(a, r); if (f.k >= 1) this.fly = null; }
    this.ctl.update(); G.uTime.value = this.t;
    if (this.P) this.live(dt);
    const q = this.cam.quaternion, D = this.cam.position.distanceTo(this.ctl.target); this.key.position.copy(this.ctl.target).add(V(-.5, .8, .7).applyQuaternion(q).multiplyScalar(D)); this.key.target.position.copy(this.ctl.target); this.fill.position.copy(this.ctl.target).add(V(.9, -.1, .5).applyQuaternion(q).multiplyScalar(D)); this.fill.target.position.copy(this.ctl.target); this.rim.position.copy(this.ctl.target).add(V(.3, .5, -1).applyQuaternion(q).multiplyScalar(D)); this.rim.target.position.copy(this.ctl.target);
    this.r.render(this.scene, this.cam); this.labels();
  }
  // heartbeat and breathing on the model
  live(dt) {
    const ph = this.ph, P = this.P; this.beat = (this.beat + dt * ph.hr / 60) % 1; this.breath = (this.breath + dt * ph.rr / 60) % 1;
    const b = this.beat, sys = ph.hr > 0 ? Math.exp(-Math.pow((b - .12) / .09, 2)) : 0, amp = ph.amp * (ph.ampT ?? 1), hs = 1 - .055 * sys * amp, hc = P.heart.center, mx = ph.med;
    for (const id of ['heart', 'coronary']) { const m = P[id].mesh; m.scale.set(hs, 1 - .03 * sys * amp, hs); m.position.set(hc.x * (1 - hs) + mx, hc.y * .03 * sys * amp, hc.z * (1 - hs)); }
    for (const id of ['trachea', 'eso', 'paM', 'pvM', 'bronchiM']) P[id].mesh.position.x = mx * .8; P.peri.mesh.position.x = mx;
    const br = ph.rr > 0 ? (this.breath < .4 ? Math.sin(this.breath / .4 * Math.PI / 2) : Math.cos((this.breath - .4) / .6 * Math.PI / 2)) : 0; this.br = br;
    for (const [side, ids, hx] of [['R', ['rul', 'rml', 'rll', 'paR', 'pvR', 'bronchiR'], -3.2], ['L', ['lul', 'lll', 'paL', 'pvL', 'bronchiL'], 3.2]]) { const k = ph.lung[side], s = k * (1 + .035 * br * k); for (const id of ids) { const m = P[id].mesh; m.scale.setScalar(s); m.position.set((hx + mx) * (1 - s) + mx * .6, 125 * (1 - s), 10 * (1 - s)); } }
    P.diaphragm.mesh.position.y = -1.1 * br; P.diaphragm.mesh.scale.y = 1 - .012 * br; P.diaphragm.mesh.position.y += 110 * .012 * br;
    for (const id of ['liver', 'stomach', 'spleen']) P[id].mesh.position.y = -.7 * br;
    if (this.fx) this.fx.tick(this.t, dt, br, sys);
  }
  point(a) { if (Array.isArray(a)) return V(...a); if (this.anch && this.anch.has(a)) return this.anch.get(a).clone(); const p = this.P && this.P[a]; if (p) return p.center.clone().add(p.mesh.position); return this.fx ? this.fx.point(a) : null; }
  // where the camera will stand for a view (same arithmetic as go)
  pose(view) { const c = typeof view === 'string' ? VIEWS[view] : view; if (!c) return null; const t = V(...c.c), d = V(...c.d).normalize(), tf = Math.tan(this.cam.fov * Math.PI / 360), fw = this.w - Math.min(this.padR || 0, this.w * .6), fh = this.h - Math.min(this.padT || 0, this.h * .4), a = this.w / this.h || 1; return {t, p: t.clone().addScaledVector(d, Math.max(c.h / 2 / tf * this.h / fh, c.w / 2 / (tf * a) * this.w / fw) * 1.12)}; }
  // a point ON a part, on the side that faces the camera: the label line ends on the structure itself, not at the middle of its box
  surf(id, from) {
    const q = this.P[id]; if (!q) return null; const c = q.center.clone().add(q.mesh.position), dir = c.clone().sub(from), len = dir.length(); dir.multiplyScalar(1 / len); const vis = q.mesh.visible; q.mesh.visible = true; q.mesh.updateMatrixWorld(); this.ray.set(from, dir); this.ray.far = len * 2; const h = this.ray.intersectObject(q.mesh, false); q.mesh.visible = vis; this.ray.far = Infinity; if (h.length) return h[0].point.clone();
    const a = q.mesh.geometry.attributes.position, v = V(0, 0, 0), best = V(0, 0, 0); let bd = 1e9; for (let i = 0; i < a.count; i += 2) { v.fromBufferAttribute(a, i).applyMatrix4(q.mesh.matrixWorld); const along = v.clone().sub(from).dot(dir), off = v.clone().sub(from).addScaledVector(dir, -along).length(), sc = off * 3 + along * .15; if (sc < bd) { bd = sc; best.copy(v); } } return bd < 1e9 ? best : c;
  }
  // every solid part the line from the camera to a point passes through, nearest first (the vessel trees are thin and are left alone)
  hits(pt, from, self) {
    const dir = pt.clone().sub(from), len = dir.length(); dir.multiplyScalar(1 / len); this.ray.set(from, dir); this.ray.far = len + 2; const out = [];
    for (const id in this.P) { const q = this.P[id]; if (id === self || q.v !== 2 || !q.mesh.visible || ['art', 'vein', 'coronary'].includes(id)) continue; if (!q.bx) q.bx = q.box.clone().expandByScalar(2.5); if (!this.ray.ray.intersectsBox(q.bx)) continue; const h = this.ray.intersectObject(q.mesh, false); if (h.length) out.push({id, d: len - h[0].distance, pt: h[0].point, ly: q.mesh.userData.layer}); }
    if (this.fx) for (const [id, f] of this.fx.on) { if (f.k !== 'dev' || !f.g || id === self) continue; const v = f.g.visible; f.g.visible = true; const h = this.ray.intersectObject(f.g, true); f.g.visible = v; if (h.length) out.push({id, d: len - h[0].distance, pt: h[0].point, ly: 'dev', n: f.n}); }
    this.ray.far = Infinity; return out.sort((a, b) => b.d - a.d);
  }
  labels() {
    if (!this.o.onLabels || !this.P) return; const out = []; for (const l of this.lab) { const w = this.point(l[1]); if (!w) continue; const p = w.project(this.cam); if (p.z > 1 || Math.abs(p.x) > 1.02 || Math.abs(p.y) > 1.02) continue; out.push({txt: l[0], key: l[1], x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h}); } this.o.onLabels(out, this.w, this.h);
  }
  pick(e) {
    if (!this.P) return; const b = this.r.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
    let soft = null; for (const h of this.ray.intersectObjects(this.scene.children, true)) { const o = h.object; if (!o.visible || !o.userData.name || (o.parent && !o.parent.visible)) continue; if (o.material && o.material.transparent && o.material.opacity < .6 || o.material && o.material.userData.u && o.material.userData.u.uGhost.value > 0) { soft = soft || o; continue; } this.o.onPick && this.o.onPick(o.userData, h.point); return; }
    if (soft) this.o.onPick && this.o.onPick(soft.userData, null);
  }
  shot() { this.step(0); return this.r.domElement.toDataURL('image/jpeg', .9); }
}
