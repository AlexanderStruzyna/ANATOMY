// Skin, eyes, ears, nose and throat simulator: the 3D stage. Holds one model at a time, moves it from state to state,
// flies the camera, and places the labels in two columns with lines to the parts they name.
import {THREE, V, clamp, lerp} from './kit.js?v=601';
import {OrbitControls} from '../surgery/OrbitControls.js';
import {tune} from '../surgery/perf.js';
const LOAD = {eye: () => import('./eye.js?v=601'), ear: () => import('./ear.js?v=601'), throat: () => import('./throat.js?v=601'), face: () => import('./face.js?v=601'), skin: () => import('./skin.js?v=601'), body: () => import('./body.js?v=601')};
function studio() { const s = new THREE.Scene(); s.background = new THREE.Color('#2a343c'); const p = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(i, i * .97, i * .93), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; p(0, 7, 6, 5, 3, 8); p(7, 4, 4, 2, 4, 5); p(-7, 3, 4, 3, 2, 4); p(0, -8, 2, 9, 2, 1); p(6, -2, -6, 3, 6, 1.4); p(-6, 0, -6, 3, 6, 1.2); return s; }
export class Stage {
  constructor(el, o = {}) {
    this.el = el; this.o = o; const r = this.r = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'}); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; el.prepend(r.domElement);
    const s = this.scene = new THREE.Scene(); { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), b = g.createRadialGradient(128, 118, 10, 128, 128, 190); b.addColorStop(0, '#22313a'); b.addColorStop(.55, '#101b22'); b.addColorStop(1, '#070c10'); g.fillStyle = b; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; s.background = t; } const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(studio(), .04).texture; s.environmentIntensity = .55; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(32, 1, .05, 600); this.ctl = new OrbitControls(this.cam, r.domElement); this.ctl.enableDamping = true; this.ctl.dampingFactor = .12; this.ctl.minDistance = 1.5; this.ctl.maxDistance = 700; this.ctl.addEventListener('start', () => { this.fly = null; });
    s.add(new THREE.HemisphereLight('#eaf2ff', '#5a3a30', .85)); const k = this.key = new THREE.DirectionalLight('#fff1df', 2.2), f = new THREE.DirectionalLight('#bcd8ff', .55), b = this.rim = new THREE.DirectionalLight('#cfe4ff', 1.1); s.add(k, f, b, k.target, f.target, b.target); this.fill = f;
    tune(r); this.M = {}; this.cur = null; this.state = {}; this.lab = []; this.t = 0; this.last = performance.now(); new ResizeObserver(() => this.size()).observe(el); this.size(); this.ray = new THREE.Raycaster(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    let dn = null; r.domElement.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); r.domElement.addEventListener('pointerup', e => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 6) this.pick(e); dn = null; });
  }
  size() { const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.w = w; this.h = h; this.r.setSize(w, h, false); this.r.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.view) this.go(this.view, true); }
  async show(name, state, view, labels, now) {
    const my = this.tok = (this.tok || 0) + 1; let m = this.M[name];
    if (!m) { this.o.onLoad && this.o.onLoad(true); const mod = await LOAD[name](); m = await mod.build(p => this.o.onLoad && this.o.onLoad(true, p)); if (!this.M[name]) { this.M[name] = m; m.root.visible = false; this.scene.add(m.root); } else m = this.M[name]; this.o.onLoad && this.o.onLoad(false); }
    if (my !== this.tok) return false; const swap = this.cur !== m; if (swap) { if (this.cur) this.cur.root.visible = false; this.cur = m; m.root.visible = true; this.state = {...m.def}; }
    const to = {...m.def, ...state}; this.from = {...this.state}; this.to = to; const jump = now || swap || (to.whole !== undefined && (to.whole > .5) !== (this.state.whole > .5)); this.k = jump ? 1 : 0; for (const q in to) if (typeof to[q] !== 'number') this.state[q] = to[q]; if (jump) { this.state = {...to}; m.set(this.state); } else m.set({...this.state}); 
    this.lab = labels || []; this.name = name; this.go(view || Object.keys(m.cams)[0], jump); return true;
  }
  go(view, now) { const c = this.cur && this.cur.cams[view]; if (!c) return; this.view = view; this.cur.view && this.cur.view(view); const t = V(...c[1]), p = V(...c[0]), d = p.clone().sub(t), a = this.w / this.h, k = Math.max(1, c[2] ? Math.min(1.25, (c[3] || 1) / a) : 1.25 / a);   // a narrow screen steps back so that both sides stay in view
    p.copy(t).add(d.multiplyScalar(k)); this.wide = c[2] || 32; if (now) { this.cam.position.copy(p); this.ctl.target.copy(t); this.cam.fov = this.wide; this.cam.updateProjectionMatrix(); this.fly = null; this.ctl.update(); } else this.fly = {k: 0, p0: this.cam.position.clone(), t0: this.ctl.target.clone(), p, t, f0: this.cam.fov, f1: this.wide}; }
  loop(n) {
    requestAnimationFrame(this.loop); const dt = Math.min(.1, (n - this.last) / 1000); this.last = n; if (document.hidden || !this.cur || this.pause) return; this.t += dt; this.step(dt);
  }
  step(dt) {
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / 1.5); const e = this.k * this.k * (3 - 2 * this.k); for (const q in this.to) if (typeof this.to[q] === 'number') this.state[q] = lerp(this.from[q] ?? this.to[q], this.to[q], e); this.cur.set(this.state); }
    if (this.fly) { const f = this.fly; f.k = Math.min(1, f.k + dt / 1.3); const e = f.k * f.k * (3 - 2 * f.k); this.ctl.target.lerpVectors(f.t0, f.t, e); const a = f.p0.clone().sub(f.t0), b = f.p.clone().sub(f.t), r = lerp(a.length(), b.length(), e); a.normalize().lerp(b.normalize(), e).normalize(); this.cam.position.copy(this.ctl.target).addScaledVector(a, r); this.cam.fov = lerp(f.f0, f.f1, e); this.cam.updateProjectionMatrix(); if (f.k >= 1) this.fly = null; }
    this.ctl.update(); this.cur.tick(this.t, this.cam, this.state, dt); const q = this.cam.quaternion; this.key.position.copy(this.cam.position).add(V(-6, 9, 3).applyQuaternion(q)); this.key.target.position.copy(this.ctl.target); this.fill.position.copy(this.cam.position).add(V(12, -3, -4).applyQuaternion(q)); this.fill.target.position.copy(this.ctl.target); this.rim.position.copy(this.ctl.target).add(V(7, 6, -12).applyQuaternion(q)); this.rim.target.position.copy(this.ctl.target);
    this.r.render(this.scene, this.cam); this.labels();
  }
  anchor(k) { const m = this.cur, a = m.anc[k]; if (!a) return null; const p = typeof a === 'function' ? a(this.state) : a; return p && m.root.localToWorld(V(...p)); }
  labels() {
    if (!this.o.onLabels) return; const out = []; for (const l of this.lab) { const [txt, key] = Array.isArray(l) ? l : [l, l], w = this.anchor(key); if (!w) continue; const p = w.project(this.cam); if (p.z > 1 || Math.abs(p.x) > 1.02 || Math.abs(p.y) > 1.02) continue; out.push({txt, key, x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h}); } this.o.onLabels(out, this.w, this.h);
  }
  pick(e) { if (!this.cur) return; const b = this.r.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); for (const h of this.ray.intersectObject(this.cur.root, true)) { let o = h.object, vis = true, n = null; while (o && o !== this.cur.root) { if (!o.visible) vis = false; if (!n && o.userData.name) n = o.userData.name; o = o.parent; } if (vis && n) { this.o.onPick && this.o.onPick(n); return; } } }
}
