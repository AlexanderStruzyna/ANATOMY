// 3D insertion cutaway for lines, drains, tubes and implants: a block of tissue cut open at the insertion site (skin, fat,
// fascia, muscle, then the vessel, bladder, kidney or peritoneal cavity), with the device going in step by step
// (needle, guidewire, dilator, catheter, balloon, tunnel) and the physiology running (blood, urine, dialysate).
// Tap a layer to read about it. Scenes and text live in cutspecs.js. Opened from the device view and the device list.
// Shared copy (root cutaway.js, copied into each simulator folder with cutlib.js). Loaded as
// <script type="module" src="cutaway.js?v=1191" data-sim="<folder>" [data-three="../nervous-system/"]>. Exposes
// window.__cut = {has(key), open(key), list()}; the shared device view (devview.js) adds a "🔍 Insertion cutaway" button for
// any device that has a scene. Every sim also gets a "🔍 Insertion cutaways" button in its study dock (a list of its scenes),
// "🔍 Insertion cutaway" chips on its own floating cards whose heading names a device (KW in cutlib2.js), and ?cut=<scene>.
// three.js loads only when a cutaway is first opened (data-three gives its folder; default this folder).
import {makeBody} from '../cutbody.js?v=331';
import {makeWhy} from '../cutfx.js?v=1191';
import {CUT as CUT1, MAP as MAP1} from './cutlib.js?v=1191';
import {CUT2, MAP2, KW} from './cutlib2.js?v=1036';
const CUT = {...CUT1, ...CUT2}, MAP = {...MAP1};
for (const [k, m] of Object.entries(MAP2)) MAP[k] = {...(MAP[k] || {}), ...m};
let THREE, OrbitControls, CLIP;
const ME = document.querySelector('script[src*="cutaway.js"]');
async function libs() {
  if (THREE) return;
  const base = new URL(ME?.dataset.three || './', import.meta.url).href;
  THREE = await import(base + 'three.module.min.js'); ({OrbitControls} = await import(base + (ME?.dataset.three ? 'OrbitControls.js' : 'OrbitControls.js?v=163')));
  CLIP = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];   // keep z <= 0: everything is cut open on the front face
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/ *\/\/ */).map((p, i, a) => a.length > 1 ? `<p>${p}</p>` : p).join('');   // **bold** and // for a new paragraph (tools/cellview/words/cuts.txt)
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const toV = p => p.isVector3 ? p.clone() : V(p[0], p[1], p[2] ?? -0.35);
const ease = t => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

// ---------- procedural tissue textures (cut faces) ----------
const TEX = {};
const AL = () => window.AnimLook, REAL = () => !!(window.AnimLook && window.AnimLook.real());
function tex(kind) {
  if (REAL()) { const rk = 'r:' + kind; if (TEX[rk]) return TEX[rk]; const c = AL().tex(kind);
    if (c) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return TEX[rk] = t; } }
  if (TEX[kind]) return TEX[kind];
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const R = (a, b) => a + Math.random() * (b - a);
  const fill = col => { g.fillStyle = col; g.fillRect(0, 0, 256, 256); };
  if (kind === 'skin') { fill('#e3a58f'); g.fillStyle = '#c98470'; for (let i = 0; i < 260; i++) g.fillRect(R(0, 256), R(30, 256), 2, 2); g.fillStyle = '#b5745d'; g.fillRect(0, 0, 256, 26); g.fillStyle = '#7a4a39'; g.fillRect(0, 0, 256, 7);
    g.strokeStyle = '#8f5a47'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = R(0, 256); g.beginPath(); g.moveTo(x, 6); g.lineTo(x + R(-8, 8), R(60, 120)); g.stroke(); } }
  else if (kind === 'fat') { fill('#f2d27a'); for (let i = 0; i < 70; i++) { const x = R(0, 256), y = R(0, 256), r = R(10, 22); g.fillStyle = `hsl(${R(42, 50)},80%,${R(68, 78)}%)`; g.beginPath(); g.ellipse(x, y, r, r * R(0.7, 1), R(0, 3), 0, 7); g.fill(); g.strokeStyle = '#d9a94a'; g.lineWidth = 1.5; g.stroke(); }
    g.strokeStyle = '#c0392b88'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); let x = R(0, 256), y = 0; g.moveTo(x, y); while (y < 256) { x += R(-12, 12); y += 14; g.lineTo(x, y); } g.stroke(); } }
  else if (kind === 'muscle') { fill('#a8323a'); for (let y = 0; y < 256; y += 5) { g.strokeStyle = y % 20 ? '#b8434a' : '#7c1f27'; g.lineWidth = y % 20 ? 1.4 : 2.2; g.beginPath(); g.moveTo(0, y + R(-1, 1)); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + Math.sin(x / 40 + y) * 1.2); g.stroke(); }
    g.strokeStyle = '#e8c8c0aa'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { const y = R(0, 256); g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + R(-6, 6)); g.stroke(); } }
  else if (kind === 'fascia') { fill('#e9eef2'); g.strokeStyle = '#c3ccd4'; for (let y = 0; y < 256; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + R(-2, 2)); g.stroke(); } }
  else if (kind === 'detrusor') { fill('#c96a6a'); g.lineWidth = 2; for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,30,40,${R(0.3, 0.7)})`; const x = R(0, 256), y = R(0, 256), a = R(0, 3.14); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40); g.stroke(); } g.fillStyle = '#f0b8b0'; g.fillRect(0, 240, 256, 16); }
  else if (kind === 'cortex') { fill('#8e3a30'); g.fillStyle = '#c0574a'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(R(0, 256), R(0, 256), R(2, 4), 0, 7); g.fill(); } g.strokeStyle = '#6b2a22'; for (let i = 0; i < 40; i++) { const x = R(0, 256); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R(-10, 10), 256); g.stroke(); } }
  else if (kind === 'medulla') { fill('#a34a3c'); for (let x = 0; x < 256; x += 6) { g.strokeStyle = x % 12 ? '#b8604f' : '#7d3228'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(128 + (x - 128) * 0.35, 256); g.stroke(); } }
  else if (kind === 'periren') { fill('#f4dc8e'); for (let i = 0; i < 50; i++) { g.strokeStyle = '#dcb75e'; g.beginPath(); g.arc(R(0, 256), R(0, 256), R(8, 18), 0, 7); g.stroke(); } g.fillStyle = '#e8eef2'; g.fillRect(0, 0, 256, 6); g.fillRect(0, 250, 256, 6); }
  else if (kind === 'bone') { fill('#efe6d2'); g.fillStyle = '#d9c9a8'; for (let i = 0; i < 120; i++) { g.beginPath(); g.arc(R(0, 256), R(30, 226), R(3, 8), 0, 7); g.fill(); } g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 26); g.fillRect(0, 230, 256, 26); }
  else if (kind === 'prostate') { fill('#c98f7a'); for (let i = 0; i < 70; i++) { g.strokeStyle = '#a86e5c'; g.beginPath(); g.arc(R(0, 256), R(0, 256), R(4, 12), 0, 7); g.stroke(); } }
  else if (kind === 'spongy') { fill('#b4555f'); for (let i = 0; i < 140; i++) { g.fillStyle = '#6e1f2a'; g.beginPath(); g.arc(R(0, 256), R(0, 256), R(2, 5), 0, 7); g.fill(); } }
  else if (kind === 'grey') { fill('#b98a86'); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${R(120, 160)|0},${R(70, 95)|0},${R(80, 100)|0},.5)`; g.fillRect(R(0, 256), R(0, 256), 2, 2); } g.strokeStyle = '#c0392b66'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { const x = R(0, 256); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R(-14, 14), 256); g.stroke(); } }
  else if (kind === 'white') { fill('#eadfd4'); g.strokeStyle = '#d8c9bb'; g.lineWidth = 1.2; for (let i = 0; i < 90; i++) { const x = R(0, 256), y = R(0, 256), a = R(-0.4, 0.4) + 1.57; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); } }
  else if (kind === 'csf') { fill('#9fd3ec'); g.fillStyle = '#ffffff55'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(R(0, 256), R(0, 256), R(2, 6), 0, 7); g.fill(); } }
  else if (kind === 'lig') { fill('#e9cf6a'); for (let x = 0; x < 256; x += 4) { g.strokeStyle = x % 12 ? '#dcbc4c' : '#b8962e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + R(-3, 3), 256); g.stroke(); } }
  else if (kind === 'tendon') { fill('#eef0ec'); for (let y = 0; y < 256; y += 4) { g.strokeStyle = y % 12 ? '#d9ddd6' : '#bfc6bd'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + R(-2, 2)); g.stroke(); } }
  else if (kind === 'cancel') { fill('#d9b98a'); g.strokeStyle = '#f3e7cf'; g.lineWidth = 4; for (let i = 0; i < 70; i++) { const x = R(0, 256), y = R(0, 256), a = R(0, 6.28); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R(14, 34), y + Math.sin(a) * R(14, 34)); g.stroke(); } g.fillStyle = '#b5523e88'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(R(0, 256), R(0, 256), R(3, 7), 0, 7); g.fill(); } }
  else if (kind === 'myo') { fill('#c7787c'); g.lineWidth = 2; for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(130,40,50,${R(0.25, 0.6)})`; const x = R(0, 256), y = R(0, 256), a = R(0, 3.14); g.beginPath(); g.arc(x, y, R(10, 30), a, a + R(0.6, 1.6)); g.stroke(); } }
  else if (kind === 'mucosa') { fill('#e7a0a8'); g.fillStyle = '#c96a78'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(R(0, 256), R(0, 256), R(2, 5), 0, 7); g.fill(); } }
  else if (kind === 'derm') { fill('#e8b49e'); g.strokeStyle = '#c98470'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const x = R(0, 256), y = R(0, 256); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 20, y - 10, x + 30, y + 10, x + 50, y); g.stroke(); } g.fillStyle = '#c0392b66'; for (let i = 0; i < 30; i++) g.fillRect(R(0, 256), R(0, 256), 4, 1.5); }
  else if (kind === 'peri') { fill('#f6e0dc'); g.fillStyle = '#ffffff55'; for (let i = 0; i < 30; i++) g.fillRect(R(0, 256), R(0, 256), R(10, 40), 2); }
  else fill('#999');
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; TEX[kind] = t; return t;
}
const TCOL = {grey:0xb98a86, white:0xeadfd4, csf:0x9fd3ec, lig:0xe9cf6a, tendon:0xeef0ec, cancel:0xd9b98a, myo:0xc7787c, mucosa:0xe7a0a8, derm:0xe8b49e, skin:0xd99a85, fat:0xf0cf78, muscle:0xa8323a, fascia:0xe8edf1, detrusor:0xc96a6a, cortex:0x8e3a30, medulla:0xa34a3c, periren:0xf2d88a, bone:0xeee4cf, prostate:0xc98f7a, spongy:0xb4555f, peri:0xf4dcd8};
function tissueMat(kind, rep = [1, 1]) {
  const t = tex(kind).clone(); t.needsUpdate = true; t.repeat.set(...rep);
  if (REAL()) { const b = t.clone(); b.colorSpace = THREE.NoColorSpace; b.needsUpdate = true;   // the tissue's own pattern gives it relief; a thin wet film gives it sheen
    return new THREE.MeshPhysicalMaterial({map:t, bumpMap:b, bumpScale:kind === 'bone' || kind === 'cancel' ? 1.6 : 1.1, roughness:/bone|cancel|tendon|fascia|lig/.test(kind) ? 0.55 : 0.42, clearcoat:/bone|cancel/.test(kind) ? 0.15 : 0.45, clearcoatRoughness:0.35, sheen:0.2, sheenColor:new THREE.Color(0xffd8d0), envMapIntensity:0.35, color:0xffffff}); }
  return new THREE.MeshStandardMaterial({map:t, roughness:0.75, color:0xffffff});
}
const sideMat = kind => REAL() ? new THREE.MeshPhysicalMaterial({color:TCOL[kind] || 0x999999, roughness:0.5, clearcoat:0.4, clearcoatRoughness:0.4, envMapIntensity:0.35}) : new THREE.MeshStandardMaterial({color:TCOL[kind] || 0x999999, roughness:0.7});

// ---------- engine ----------
let R3 = null;   // {renderer, scene, camera, controls, host, canvas, ...}
let st = null;   // current device state
function ensure(host) {
  const wrap = host.querySelector('.cutwrap'), cv = wrap.querySelector('canvas');
  if (R3 && R3.canvas === cv) return R3;
  if (R3) { R3.renderer.dispose(); }
  const renderer = new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 3)); renderer.localClippingEnabled = true; renderer.setClearColor(0x0b1218);
  const scene = new THREE.Scene(), pivot = new THREE.Group(), camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3340, 1.05)); const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(6, 14, 12); scene.add(d);
  const d2 = new THREE.DirectionalLight(0xbfd8ff, 0.5); d2.position.set(-10, 4, 6); scene.add(d2);
  const controls = new OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = 0.1;
  scene.add(pivot);   // the block sits in a pivot so "View in body" can turn it into its place in the body
  R3 = {renderer, scene, pivot, clip:CLIP, camera, controls, canvas:cv, wrap, root:null, ray:new THREE.Raycaster(), labEl:wrap.querySelector('.cutlab'), lights:scene.children.filter(o => o.isLight)};
  cv.addEventListener('pointerdown', e => { R3.down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!R3.down || Math.hypot(e.clientX - R3.down[0], e.clientY - R3.down[1]) > 6) return; pick(e); });
  return R3;
}
// realistic look: filmic tone, soft studio reflections (wet tissue, shiny metal), lights eased so it is not washed out
function applyLook() {
  const r = REAL(), {renderer, scene} = R3;
  renderer.toneMapping = THREE.NoToneMapping;
  scene.environment = r && AL().env3 ? AL().env3(THREE, renderer) : null;
  R3.lights.forEach(l => { l.userData.i0 ??= l.intensity; l.intensity = l.userData.i0 * (r ? 0.85 : 1); });
}
function size() {
  const w = R3.wrap.clientWidth, h = R3.wrap.clientHeight; if (!w || !h) return;
  if (R3.w === w && R3.h === h) return; R3.w = w; R3.h = h;
  R3.renderer.setSize(w, h, false); R3.camera.aspect = w / h; R3.camera.updateProjectionMatrix();
}
function mk(geo, mat, info) { const m = new THREE.Mesh(geo, mat); if (info) m.userData.info = info; return m; }

// a flat stack of tissue layers: each layer is a slab from its top to its bottom, cut face at z = 0
function buildLayers(spec, root) {
  const W = spec.w || 16, D = spec.d || 7; let y = 0; const out = [];
  for (const L of spec.layers) {
    if (L.same) y += L.h;
    const h = L.h, from = L.x0 ?? -W / 2, to = L.x1 ?? W / 2, w = to - from;
    const geo = new THREE.BoxGeometry(w, h, D); geo.translate(from + w / 2, y - h / 2, -D / 2);
    const mats = [sideMat(L.k), sideMat(L.k), sideMat(L.k), sideMat(L.k), tissueMat(L.k, [w / 6, Math.max(0.25, h / 6)]), sideMat(L.k)];
    if (L.k === 'skin') { mats[2] = new THREE.MeshStandardMaterial({color:0xd99a85, roughness:0.6}); mats[4] = tissueMat('skin', [w / 8, 1]); }
    const m = mk(geo, mats, {n:L.n, t:L.t}); m.userData.layer = out.length; root.add(m);
    out.push({L, y0:y, y1:y - h, m, mid:V(from + 0.6, y - h / 2, 0.02)}); y -= h;
  }
  return out;
}
// opened tube (vessel, urethra, ureter) along a curve; wall colour + lumen fluid + optional flow particles
function openTube(root, s) {
  const curve = new THREE.CatmullRomCurve3(s.pts.map(p => p.length === 2 ? V(p[0], p[1], 0) : toV(p)), false, 'centripetal'), n = Math.max(40, s.pts.length * 24);
  const wallM = REAL() ? new THREE.MeshPhysicalMaterial({color:s.wall, roughness:0.3, clearcoat:0.8, clearcoatRoughness:0.2, sheen:0.3, envMapIntensity:0.6, side:THREE.DoubleSide, clippingPlanes:CLIP})   // glistening inner lining (intima / urothelium)
    : new THREE.MeshStandardMaterial({color:s.wall, roughness:0.55, side:THREE.DoubleSide, clippingPlanes:CLIP});
  const wall = mk(new THREE.TubeGeometry(curve, n, s.r, 28, false), wallM, {n:s.n, t:s.t}); wall.renderOrder = 4 + (s.ro || 0); root.add(wall);
  const outer = mk(new THREE.TubeGeometry(curve, n, s.r + (s.th || 0.12), 28, false), new THREE.MeshStandardMaterial({color:s.outer || s.wall, roughness:0.6, side:THREE.DoubleSide, clippingPlanes:CLIP}), {n:s.n, t:s.t}); outer.renderOrder = 3 + (s.ro || 0); root.add(outer);
  // a thin rim shows the wall thickness on the cut
  if (s.fluid) { const f = mk(new THREE.TubeGeometry(curve, n, s.r * 0.97, 20, false), new THREE.MeshStandardMaterial({color:s.fluid, roughness:0.3, transparent:true, opacity:s.fop ?? 0.45, side:THREE.BackSide, clippingPlanes:CLIP}), {n:s.n, t:s.t}); f.renderOrder = 5 + (s.ro || 0); root.add(f); }
  if (s.cells) { const parts = [], real = REAL() && s.cellShape === 'rbc', B = real ? AL().blood3(THREE) : null;
    const geo = real ? B.rbc : s.cellShape === 'rbc' ? new THREE.TorusGeometry(0.11, 0.05, 6, 12) : new THREE.SphereGeometry(0.07, 8, 6);
    const mat = real ? B.mRbc(s.cells) : new THREE.MeshStandardMaterial({color:s.cells, roughness:0.4});
    // realistic: more red cells, a few white cells rolling slowly along the wall and platelets; cells in the middle of the stream go fastest
    const add = (g, m, kind) => { const p = mk(g, m); p.renderOrder = 7; const rr = kind === 'w' ? 0.82 : Math.sqrt(Math.random()) * 0.9, a = Math.random() * 6.283;
      p.userData = {u:Math.random(), o:[Math.cos(a) * rr * s.r * (kind === 'w' ? 1 : 0.78), Math.sin(a) * rr * s.r * 0.78], rr, kind, rot:Math.random() * 6, spin:0.6 + Math.random() * 1.6}; root.add(p); parts.push(p); };
    const n = Math.round((s.nCells || 40) * (real ? 1.7 : 1)); for (let i = 0; i < n; i++) add(geo, mat, 'r');
    if (real) { for (let i = 0; i < Math.max(2, n / 18); i++) add(B.wbc, B.mWbc, 'w'); for (let i = 0; i < n / 5; i++) add(B.plt, B.mPlt, 'p'); }
    R3.anim.push(dt => { const b = s.pulse ? beat() : 1; for (const p of parts) { const d = p.userData, prof = real ? (d.kind === 'w' ? 0.22 : 1.35 - d.rr * d.rr) : 1;
      d.u = ((d.u + dt * (s.speed || 0.06) * prof * (s.pulse ? 0.4 + 1.6 * b : 1)) % 1 + 1) % 1; const q = curve.getPointAt(d.u), tng = curve.getTangentAt(d.u);
      const nx = V(-tng.y, tng.x, 0).normalize(); p.position.copy(q).addScaledVector(nx, d.o[0]).add(V(0, 0, -Math.abs(d.o[1])));
      if (real) { const w = Math.sin(S.t * 1.7 + d.rot) * 0.012; p.position.x += w; p.position.y += w * 0.7; p.rotation.set(d.rot + S.t * d.spin, d.rot + S.t * 0.5, S.t * (d.kind === 'w' ? 2.2 : 0.3)); }
      else p.rotation.set(d.rot + S.t, d.rot, 0); } }); }
  if (s.pulse) R3.anim.push(() => { const k = 1 + beat() * 0.06; wall.scale.set(1, 1, 1); outer.scale.set(1, 1, 1); wall.material.emissive?.setRGB(beat() * 0.15, 0, 0); });
  return {curve, wall};
}
const S = {t:0}; const beat = () => { const ph = (S.t * 75 / 60) % 1; return ph < 0.28 ? Math.sin(ph / 0.28 * Math.PI) : 0; };

function buildScene(spec) {
  const {scene} = R3; if (R3.root) { R3.pivot.remove(R3.root); R3.root.traverse(o => { o.geometry?.dispose(); }); }
  const root = new THREE.Group(); R3.pivot.add(root); R3.root = root; R3.anim = []; R3.labels = []; R3.btex = {};
  const layers = spec.layers ? buildLayers(spec, root) : [];
  R3.layers = layers;
  for (const s of spec.tubes || []) { const o = openTube(root, s); if (s.lab) R3.labels.push([s.n, toV(s.lab), o.wall]); }
  for (const b of spec.blobs || []) {   // solid organs or bones cut open: spheres/ellipsoids clipped at z = 0
    const m = mk(new THREE.SphereGeometry(1, 36, 24), new THREE.MeshStandardMaterial({color:b.col, roughness:b.rough ?? 0.6, side:THREE.DoubleSide, clippingPlanes:CLIP, transparent:!!b.op, opacity:b.op ?? 1}), {n:b.n, t:b.t});
    m.scale.set(...b.s); m.position.copy(toV(b.at)); if (b.rot) m.rotation.z = b.rot; if (b.ro) m.renderOrder = b.ro; root.add(m);
    // the cut surface: a flat section at z = 0 (solid organs and bones), or a ring for a hollow organ's wall
    if (b.cap !== false && Math.abs(toV(b.at).z) < b.s[2]) { const a = toV(b.at), half = Math.sqrt(Math.max(0, 1 - (a.z / b.s[2]) ** 2));
      const geo = b.hollow ? new THREE.RingGeometry(1 - b.hollow, 1, 56) : new THREE.CircleGeometry(1, 56);
      const cm = new THREE.MeshStandardMaterial({color:b.capCol ?? b.col, roughness:0.7, transparent:!!b.op, opacity:b.op ? Math.min(0.9, b.op + 0.25) : 1, side:THREE.DoubleSide, map:b.tex ? tissueMat(b.tex, [b.s[0] / 3, b.s[1] / 3]).map : null});
      const c = mk(geo, cm, {n:b.n, t:b.t}); c.scale.set(b.s[0] * half, b.s[1] * half, 1); c.position.set(a.x, a.y, 0.002); c.renderOrder = b.ro ? b.ro + 0.5 : 4; if (b.rot) c.rotation.z = b.rot; root.add(c);
      // realistic: a cut vessel shows its wall and the blood streaming through it (red cells tumbling through the cut)
      const bc = new THREE.Color(b.col); if (REAL() && !b.hollow && !b.op && AL().VESSEL.test(b.n || '') && (bc.r > bc.g * 1.6 || bc.b > bc.r)) {
        const ven = bc.b > bc.r || /vein|vena|cava|jugular|sinus|basilic|cephalic|saphenous|portal/i.test(b.n), BCv = AL().bloodCanvas(ven);
        R3.btex = R3.btex || {}; let bt = R3.btex[ven ? 'v' : 'a']; if (!bt) { bt = R3.btex[ven ? 'v' : 'a'] = new THREE.CanvasTexture(BCv.canvas); bt.colorSpace = THREE.SRGBColorSpace; R3.anim.push(() => { if (BCv.draw(S.t)) bt.needsUpdate = true; }); }
        cm.map = bt; cm.color.set(0xffffff); cm.roughness = 0.25; cm.needsUpdate = true; c.scale.multiplyScalar(0.86);
        const ring = mk(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshPhysicalMaterial({color:bc.clone().lerp(new THREE.Color(0xf0d0c8), ven ? 0.25 : 0.45), roughness:0.45, clearcoat:0.5, side:THREE.DoubleSide}), {n:b.n, t:b.t});
        ring.scale.set(b.s[0] * half, b.s[1] * half, 1); ring.position.set(a.x, a.y, 0.003); ring.renderOrder = c.renderOrder; if (b.rot) ring.rotation.z = b.rot; root.add(ring); } }
    if (b.lab !== false) { const q = toV(b.lab || b.at); R3.labels.push([b.n, q, m, V(q.x - (b.lab ? 0.3 : b.s[0] * 0.9), q.y, q.z)]); }
  }
  for (const r of spec.rings || []) {  // sphincters and cuffs drawn as rings
    const m = mk(new THREE.TorusGeometry(r.r, r.th, 12, 36), new THREE.MeshStandardMaterial({color:r.col, roughness:0.6, clippingPlanes:CLIP, side:THREE.DoubleSide}), {n:r.n, t:r.t});
    m.position.copy(toV(r.at)); m.rotation.y = Math.PI / 2; if (r.rz) m.rotation.z = r.rz; root.add(m); if (r.lab !== false) R3.labels.push([r.n, toV(r.lab || r.at), m]);
  }
  for (const L of layers) R3.labels.push([L.L.n, L.mid, L.m, V((L.L.x1 ?? (spec.w || 16) / 2) - 0.6, L.mid.y, 0.02)]);   // structures first: they win label clashes; layers try the right edge too
  for (const f of spec.extra || []) f(root, THREE, R3);
  R3.flat = !!spec.layers || !!spec.flatAll; R3.devTop = !!spec.devTop;
  if (R3.flat) { let ord = 3; root.traverse(o => { if (!o.isMesh || o.userData.layer !== undefined) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(x => { x.depthTest = false; }); o.renderOrder = o.renderOrder || ord; });}
  // device parts (rebuilt as their progress changes)
  R3.dev = {path:new THREE.CatmullRomCurve3(spec.path.map(toV), false, 'centripetal'), npath:new THREE.CatmullRomCurve3((spec.npath || spec.path.slice(0, 2)).map(toV), false, 'centripetal'), meshes:{}, vals:{}};
  if (spec.path2) R3.dev.path2 = new THREE.CatmullRomCurve3(spec.path2.map(toV), false, 'centripetal');
  size(); const c0 = spec.cam || {pos:[3, 4, 24], at:[0, -4, -1]}, asp = R3.camera.aspect || 1.33, f = Math.max(1, 1.36 / asp);
  const at = V(...c0.at), pos = V(...c0.pos).sub(at).multiplyScalar(f).add(at), cam = {pos:pos.toArray(), at:c0.at};
  R3.camera.position.set(...cam.pos); R3.controls.target.set(...cam.at); R3.controls.update();
  R3.home = cam; R3.camF = f;
}
const DM = {};
function dmat(k) {
  if (DM[k]) return DM[k];
  const M = {needle:new THREE.MeshStandardMaterial({color:0xd4dbe2, metalness:0.95, roughness:0.18}), wire:new THREE.MeshStandardMaterial({color:0x9fb0bf, metalness:0.9, roughness:0.3}),
    dil:new THREE.MeshPhysicalMaterial({color:0x5ab0ff, roughness:0.3, clearcoat:0.8, transparent:true, opacity:0.85}), cath:new THREE.MeshPhysicalMaterial({color:0xf5f2ea, roughness:0.25, clearcoat:1, transparent:true, opacity:0.8}),
    catR:new THREE.MeshPhysicalMaterial({color:0xf4f6f7, roughness:0.35, clearcoat:0.8}), bal:new THREE.MeshPhysicalMaterial({color:0xd6ecff, roughness:0.1, clearcoat:1, transparent:true, opacity:0.55}),
    cuff:new THREE.MeshStandardMaterial({color:0xf0ead8, roughness:1}), syr:new THREE.MeshPhysicalMaterial({color:0xeef6fb, roughness:0.1, transparent:true, opacity:0.35}), flash:new THREE.MeshStandardMaterial({color:0x8a0d12}),
    probe:new THREE.MeshStandardMaterial({color:0x2b3440, roughness:0.5}), scope:new THREE.MeshStandardMaterial({color:0x1d2228, roughness:0.35, metalness:0.4}), urine:new THREE.MeshStandardMaterial({color:0xe8c84a, roughness:0.2}),
    pig:new THREE.MeshPhysicalMaterial({color:0x58b7ff, roughness:0.3, clearcoat:0.8})};
  if (REAL()) {   // realistic devices: polished steel, frosted polyurethane, clear silicone balloon
    M.needle = new THREE.MeshPhysicalMaterial({color:0xe6ebf0, metalness:1, roughness:0.12, clearcoat:0.6});
    M.wire = new THREE.MeshPhysicalMaterial({color:0xc4ccd4, metalness:1, roughness:0.22});
    M.cath = new THREE.MeshPhysicalMaterial({color:0xf3f0e6, roughness:0.32, clearcoat:1, clearcoatRoughness:0.15, transparent:true, opacity:0.78, sheen:0.5});
    M.bal = new THREE.MeshPhysicalMaterial({color:0xe6f2ff, roughness:0.05, clearcoat:1, transparent:true, opacity:0.42, metalness:0, ior:1.4, specularIntensity:1});
    M.scope = new THREE.MeshPhysicalMaterial({color:0x1d2228, roughness:0.25, metalness:0.6, clearcoat:0.8});
    M.mark = new THREE.MeshStandardMaterial({color:0x20262c, roughness:0.6});
  }
  Object.assign(DM, M); return DM[k];
}
// partial tube along a curve from 0 to p (or from p0 to p)
function partial(curve, p0, p, r, mat) {
  if (p - p0 < 0.004) return null; const pts = []; const n = Math.max(4, Math.round((p - p0) * 60));
  for (let i = 0; i <= n; i++) pts.push(curve.getPointAt(p0 + (p - p0) * i / n));
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 12, false), mat);
}
function setPart(k, mesh) { const D = R3.dev; if (mesh && (R3.flat || R3.devTop)) mesh.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.depthTest = false; o.renderOrder = 9; } }); if (D.meshes[k]) { R3.root.remove(D.meshes[k]); D.meshes[k].traverse(o => o.geometry?.dispose()); } D.meshes[k] = mesh; if (mesh) R3.root.add(mesh); }
// draw the device for the current (eased) state values
function drawDevice(v, spec) {
  const D = R3.dev, key = JSON.stringify(Object.entries(v).map(([k, x]) => [k, typeof x === 'number' ? Math.round(x * 300) : x]));
  if (D.key === key) return; D.key = key;
  const P = D.path, N = D.npath;
  // needle on its straight line; the syringe hub sits outside the skin
  if (v.needle > 0.01) { const g = new THREE.Group(); const t = partial(N, 0, v.needle, spec.needleR || 0.07, dmat('needle')); if (t) g.add(t);
    const back = N.getPointAt(0), dir = N.getTangentAt(0).negate(); const hub = new THREE.Mesh(new THREE.CylinderGeometry(spec.hubR || 0.35, spec.hubR || 0.35, spec.hubL || 2.4, 16), dmat(spec.hubMat || 'syr')); hub.visible = spec.hub !== false;
    hub.quaternion.setFromUnitVectors(V(0, 1, 0), dir); hub.position.copy(back).addScaledVector(dir, 1.25); g.add(hub);
    if (v.flash > 0.02) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.2 * v.flash, 14), spec.flashCol ? new THREE.MeshStandardMaterial({color:spec.flashCol}) : dmat('flash')); f.quaternion.copy(hub.quaternion); f.position.copy(back).addScaledVector(dir, 0.15 + 1.1 * v.flash); g.add(f); }
    setPart('needle', g); } else setPart('needle', null);
  setPart('wire', v.wire > 0.01 ? (() => { const g = new THREE.Group(); const t = partial(P, 0, v.wire, spec.wireR || 0.045, dmat('wire')); if (t) g.add(t);
    if (v.wire > 0.3 && spec.jwire !== false) { const e = P.getPointAt(v.wire), tg = P.getTangentAt(v.wire); const j = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 18, Math.PI * 1.2), dmat('wire')); j.position.copy(e).addScaledVector(tg, 0.15); j.rotation.z = Math.atan2(tg.y, tg.x) + Math.PI / 2; g.add(j); }
    const out = P.getPointAt(0); if (spec.wireTail !== false) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([out, out.clone().add(V(-1.2, 1.6, 0.4)), out.clone().add(V(-2.8, 2.2, 0.8))]), 16, 0.045, 6), dmat('wire'))); return g; })() : null);
  setPart('dil', v.dil > 0.01 ? partial(P, 0, v.dil, 0.17, dmat('dil')) : null);
  if (v.cath > 0.01) { const g = new THREE.Group(); const t = partial(P, 0, v.cath, spec.catR || 0.16, dmat(spec.catMat || 'cath')); if (t) g.add(t);
    if (REAL() && v.cath > 0.08) { const L = P.getLength(), r = (spec.catR || 0.16) * 1.04; for (let d = 1; d < L * v.cath - 0.3; d += 1) { const u = d / L, m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d % 5 ? 0.04 : 0.1, 14, 1, true), dmat('mark')); m.quaternion.setFromUnitVectors(V(0, 1, 0), P.getTangentAt(u)); m.position.copy(P.getPointAt(u)); g.add(m); } }   // depth marks every 1 cm, thicker at 5
    if (spec.catCore && v.fill > 0.01) { const c = partial(P, 0, v.cath * Math.min(1, v.fill), (spec.catR || 0.16) * 0.55, new THREE.MeshStandardMaterial({color:spec.catCore, roughness:0.2})); if (c) g.add(c); }
    if (spec.pigtail0 && v.cath > 0.97 && !v.wire) { const e = P.getPointAt(0); const pg = new THREE.Mesh(new THREE.TorusGeometry(0.5, spec.catR || 0.12, 8, 28, Math.PI * 1.8), dmat(spec.catMat || 'pig')); pg.position.copy(e).add(V(-0.3, 0.3, 0)); g.add(pg); }
    if (spec.pigtail && v.cath > 0.97 && !(spec.pigtail0 && v.wire > 0.05)) { const e = P.getPointAt(1); const pg = new THREE.Mesh(new THREE.TorusGeometry(0.55, spec.catR || 0.12, 8, 28, Math.PI * 1.8), dmat(spec.catMat || 'pig')); pg.position.copy(e).add(V(0.35, 0.3, 0)); g.add(pg); }
    setPart('cath', g); } else setPart('cath', null);
  if (spec.path2 && v.cath2 > 0.01) setPart('cath2', partial(D.path2, 0, v.cath2, spec.cat2R || spec.catR || 0.16, dmat(spec.cat2Mat || spec.catMat || 'cath'))); else setPart('cath2', null);
  if (v.bal > 0.01 && spec.balAt) { const b = new THREE.Mesh(new THREE.SphereGeometry(spec.balR || 0.8, 24, 16), dmat('bal')); b.position.copy(toV(spec.balAt)); b.scale.setScalar(0.2 + 0.8 * v.bal); if (spec.balS) b.scale.multiply(V(...spec.balS)); b.userData.info = {n:spec.balN || 'Balloon', t:spec.balT || 'Filled with sterile water through the balloon port; it holds the catheter in the bladder.'}; setPart('bal', b); } else setPart('bal', null);
  if (v.bal2 > 0.01 && spec.bal2At) { const b = new THREE.Mesh(new THREE.SphereGeometry(spec.bal2R || 0.8, 24, 16), dmat('bal')); b.position.copy(toV(spec.bal2At)); b.scale.setScalar(0.2 + 0.8 * v.bal2); if (spec.bal2S) b.scale.multiply(V(...spec.bal2S)); b.userData.info = {n:spec.bal2N || 'Second balloon', t:spec.bal2T || ''}; setPart('bal2', b); } else setPart('bal2', null);
  if (v.cuff > 0.01 && spec.cuffs) { const g = new THREE.Group(); for (const c of spec.cuffs) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 14), dmat('cuff')); const u = c.u, CP = c.p2 ? D.path2 : P, p = CP.getPointAt(u), tg = CP.getTangentAt(u); m.quaternion.setFromUnitVectors(V(0, 1, 0), tg); m.position.copy(p); m.userData.info = {n:c.n, t:c.t}; g.add(m); } setPart('cuff', g); } else setPart('cuff', null);
  if (v.probe > 0.01 && spec.probe) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.6), dmat('probe')); b.position.copy(toV(spec.probe)).add(V(0, 0.6 + (1 - v.probe) * 3, -1)); g.add(b);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6, 24, 1, true), new THREE.MeshBasicMaterial({color:0x6fd6ff, transparent:true, opacity:0.08 * v.probe, side:THREE.DoubleSide, depthWrite:false})); beam.position.copy(toV(spec.probe)).add(V(0, -3, -1)); g.add(beam); setPart('probe', g); } else setPart('probe', null);
  if (v.scope > 0.01 && spec.scopePath) { const sc = new THREE.CatmullRomCurve3(spec.scopePath.map(toV)); setPart('scope', partial(sc, 0, v.scope, 0.3, dmat('scope'))); } else setPart('scope', null);
}
// flow particles inside the device (direction from the step: 1 in, -1 out)
function flowTick(dt, v, spec) {
  const D = R3.dev; if (!D.flowP) { D.flowP = []; const g = new THREE.SphereGeometry(0.075, 8, 6);
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, depthTest:false})); m.renderOrder = 9; m.userData.u = i / 26; R3.root.add(m); D.flowP.push(m); } }
  const on = Math.abs(v.flow) > 0.05 && v.cath > 0.9, col = spec.flowCol?.[v.flow > 0 ? 0 : 1] ?? spec.flowCol ?? 0xffd34a;
  for (const m of D.flowP) { m.visible = on; if (!on) continue; m.material.color.set(col); m.userData.u = ((m.userData.u + dt * 0.12 * Math.sign(v.flow) * (spec.flowPulse ? 0.4 + 1.6 * beat() : 1)) % 1 + 1) % 1;
    const P = (spec.flowPath2 && m.userData.u > 0.5) ? D.path2 : D.path; m.position.copy(P.getPointAt(spec.flowPath2 ? (m.userData.u * 2) % 1 : m.userData.u)); m.material.opacity = 0.35 + 0.6 * Math.sin(Math.PI * m.userData.u); }
}
function project(v) { const p = v.clone().project(R3.camera); return [(p.x + 1) / 2 * R3.w, (1 - p.y) / 2 * R3.h, p.z < 1]; }
function drawLabels() {
  const el = R3.labEl, hl = st?.step?.hl; if (!el) return;
  if (el.dataset.k !== st.k + R3.labels.length) { el.dataset.k = st.k + R3.labels.length; el.innerHTML = R3.labels.map(([t]) => `<div class="cl">${esc(t)}</div>`).join(''); }
  const used = [], ord = R3.labels.map((_, i) => i), isOn = i => !!(hl && hl.includes(R3.labels[i][0]));
  ord.sort((a, b) => isOn(b) - isOn(a) || a - b);   // highlighted labels get first pick of the space
  const clash = (lx, ly, w, h) => used.some(r => Math.abs(r[0] - lx) < (r[2] + w) / 2 + 2 && Math.abs(r[1] - ly) < (r[3] + h) / 2 + 1);
  for (const i of ord) { const [t, p, , alt] = R3.labels[i], d = el.children[i]; if (!d) continue; const on = isOn(i);
    d.classList.toggle('hl', on); d.style.display = ''; const w = d.offsetWidth || Math.min(R3.w * 0.5, t.length * 6.4 + 14), h = d.offsetHeight || 17; let pos = null;
    for (const [q, side] of [[p, 1], ...(alt ? [[alt, -1]] : [])]) { const [x, y, ok] = project(q); if (!ok || x < -20 || x > R3.w + 20 || y < 8 || y > R3.h - 8) continue;
      const lx = Math.max(w / 2 + 2, Math.min(R3.w - w / 2 - 2, x + side * (w / 2 + 6))); const ly = Math.max(h / 2 + 2, Math.min(R3.h - h / 2 - 2, y)); if (!clash(lx, ly, w, h)) { pos = [lx, ly]; break; } }
    if (!pos) { d.style.display = 'none'; continue; }
    used.push([pos[0], pos[1], w, h]); d.style.display = ''; d.style.left = pos[0] + 'px'; d.style.top = pos[1] + 'px'; }
}
function pick(e) {
  if (st.body.active()) { st.body.pick(e); return; }
  const r = R3.canvas.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  R3.ray.setFromCamera(m, R3.camera); const hits = R3.ray.intersectObjects(R3.root.children, true).filter(h => { let o = h.object; while (o && !o.userData.info) o = o.parent; h.info = o?.userData.info; return h.info && (h.point.z <= 0.05); });
  const box = st.host.querySelector('#cutinfo'); if (!hits[0]) { box.innerHTML = '<span class="small">Tap a layer, vessel or part of the device to read about it.</span>'; return; }
  const I = hits[0].info; box.innerHTML = `<b>${esc(I.n)}</b><br>${esc(I.t || '')}`;
  const L = hits[0].object.userData.layer; if (L !== undefined) flashLayer(L);
}
function flashLayer(i) { const m = R3.layers[i]?.m; if (!m) return; const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach(x => x.emissive?.setRGB(0.25, 0.25, 0.1)); setTimeout(() => mats.forEach(x => x.emissive?.setRGB(0, 0, 0)), 900); }

const DEF = {needle:0, flash:0, wire:0, dil:0, cath:0, cath2:0, bal:0, bal2:0, cuff:0, flow:0, probe:0, fill:0, scope:0, x1:0, x2:0, x3:0};
function stateAt(spec, i) { const v = {...DEF}; for (let j = 0; j <= i; j++) Object.assign(v, spec.steps[j].s || {}); return v; }
function go(i, keep) {
  if (!keep) st.why.steps();
  const spec = st.spec; i = Math.max(0, Math.min(spec.steps.length - 1, i));
  st.from = st.cur ? {...st.cur} : stateAt(spec, i); st.to = stateAt(spec, i); st.t0 = performance.now(); st.i = i; st.step = spec.steps[i];
  const h = st.host, s = spec.steps[i];
  h.querySelector('#cutn').textContent = `${i + 1} / ${spec.steps.length}`;
  h.querySelector('#cutt').textContent = s.t; h.querySelector('#cutx').innerHTML = rich(s.x) + (s.phys ? `<div class="cutphys"><b>Why:</b> ${rich(s.phys)}</div>` : '');
  h.querySelectorAll('#cutdots i').forEach((d, j) => d.classList.toggle('on', j === i));
  for (const L of R3.layers) { const on = s.hl && s.hl.includes(L.L.n); const mats = Array.isArray(L.m.material) ? L.m.material : [L.m.material]; mats.forEach(x => x.emissive?.setRGB(on ? 0.18 : 0, on ? 0.16 : 0, on ? 0.05 : 0)); }
  if (s.cam) { st.camFrom = {p:R3.camera.position.clone(), t:R3.controls.target.clone()}; st.camTo = {p:V(...s.cam.pos).sub(V(...s.cam.at)).multiplyScalar(R3.camF || 1).add(V(...s.cam.at)), t:V(...s.cam.at)}; } else st.camTo = null;
}
// switch between the simple and realistic look without losing the step
function relook() {
  if (!st || !R3) return; for (const k of Object.keys(DM)) delete DM[k];
  applyLook(); st.why.clear(); const p = R3.camera.position.clone(), t = R3.controls.target.clone(); buildScene(st.spec);
  if (st.body.active()) { R3.camera.position.copy(p); R3.controls.target.copy(t); }   // stay where we are in the body
  R3.dev.key = null; st.cur = null; const i = st.i; st.i = -1; go(i);
}
function loop(now) {
  if (!st || !st.host.isConnected || !st.pop.classList.contains('on')) { st && (st.raf = 0); return; }
  const dt = Math.min(0.05, (now - (st.last || now)) / 1000) * (st.slow ? 0.35 : 1); st.last = now; S.t += dt;
  size();
  const k = ease(Math.min(1, (now - st.t0) / (st.slow ? 3600 : 1700))), v = {};
  for (const key of Object.keys(DEF)) v[key] = typeof st.to[key] === 'number' ? st.from[key] + (st.to[key] - st.from[key]) * k : st.to[key];
  st.cur = v; R3.cur = v;
  if (st.camTo && !st.body.active() && !st.body.busy()) { R3.camera.position.lerpVectors(st.camFrom.p, st.camTo.p, k); R3.controls.target.lerpVectors(st.camFrom.t, st.camTo.t, k); if (k >= 1) st.camTo = null; }
  drawDevice(v, st.spec); flowTick(dt, v, st.spec); for (const f of R3.anim) f(dt);
  st.why.tick(dt); if (!st.body.frame(now, v)) { drawLabels(); st.why.labels(project); }
  if (st.play && k >= 1 && now - st.t0 > (st.slow ? 24000 : 15000)) { if (st.i < st.spec.steps.length - 1) go(st.i + 1); else st.play = false; }
  st.raf = requestAnimationFrame(loop);
}
const SIM = document.querySelector('script[src*="cutaway.js"]')?.dataset.sim || '';
const sceneFor = k => { if (!k) return null; const m = MAP[SIM] || {}; if (CUT[k] && Object.values(m).includes(k)) return k; for (const c of [k, String(k).split(':')[0], String(k).replace(/\d+$/, ''), String(k).split(':')[0].replace(/\d+$/, '')]) if (m[c]) return m[c]; return null; };
export const hasCut = k => !!sceneFor(k);
function popup(id, title) {
  let p = document.getElementById(id);
  if (!p) {
    p = document.createElement('div'); p.id = id; p.className = 'cutpop';
    p.innerHTML = '<div class="cph"><span class="cpt"></span><button class="cpm" aria-label="Minimize">–</button><button class="cpx" aria-label="Close">&times;</button></div><div class="cpb"></div>';
    document.body.appendChild(p);
    p.querySelector('.cpx').onclick = () => p.classList.remove('on');
    p.querySelector('.cpm').onclick = () => p.classList.toggle('min');
    const h = p.querySelector('.cph'); let d = null;
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = p.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', e => { if (!d) return; p.dataset.moved = 1; p.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d[0])) + 'px'; p.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d[1])) + 'px'; });
    h.addEventListener('pointerup', () => { d = null; });
  }
  p.querySelector('.cpt').textContent = title; p.classList.add('on'); p.classList.remove('min');
  if (!p.dataset.moved) { const w = Math.min(640, innerWidth - 16); p.style.width = w + 'px'; p.style.left = Math.max(8, (innerWidth - w) / 2) + 'px'; }
  return p.querySelector('.cpb');
}
function cutCss() {
  if (!document.getElementById('cutcss')) { const c = document.createElement('style'); c.id = 'cutcss'; c.textContent = `
#popCut.cutpop{position:fixed;top:12px;z-index:9000;display:none;flex-direction:column;background:#0e171f;border:1px solid #2c4452;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.6);color:#dfeaf2;font:14px/1.4 system-ui,sans-serif;resize:both;overflow:hidden;min-width:280px;min-height:120px;max-width:calc(100vw - 8px)}
#popCut.on{display:flex}#popCut.min .cpb{display:none}#popCut.min{height:auto!important;resize:none}
#popCut .cph{display:flex;align-items:center;gap:6px;padding:8px 10px;cursor:move;border-bottom:1px solid #22343f;touch-action:none;user-select:none}
#popCut .cpt{flex:1;font-weight:700;font-size:14px}#popCut .cph button{background:#16242e;color:#dfeaf2;border:1px solid #2c4452;border-radius:7px;width:30px;height:28px;cursor:pointer;font-size:16px}
#popCut .cpb{overflow:auto;padding:8px 10px 12px;flex:1}
#popCut .btn{font:600 12.5px system-ui;color:#dfeaf2;background:#16242e;border:1px solid #2c4452;border-radius:8px;padding:5px 9px;cursor:pointer}#popCut .btn.go{background:#1d4a5a;border-color:#4fb6d8}#popCut .btn[aria-pressed=true]{background:#1d4a5a;border-color:#ffd166}
#popCut .bar{display:flex}#popCut .small{font-size:12.5px;color:#9fb3c2}#popCut details.grp{margin:6px 0;border:1px solid #22343f;border-radius:8px;padding:4px 8px}#popCut summary{cursor:pointer;font-weight:600}
.cutwrap{position:relative;aspect-ratio:4/3;max-height:58vh;border-radius:10px;overflow:hidden;background:#0b1218;touch-action:none}
.cutwrap canvas{width:100%;height:100%;display:block}
.cutlab{position:absolute;inset:0;pointer-events:none}
.cutlab .cl{position:absolute;transform:translate(-50%,-50%);font:600 11.5px/1.15 system-ui,sans-serif;color:#eaf6ff;background:rgba(8,18,26,.78);border:1px solid rgba(110,200,240,.45);border-radius:6px;padding:1px 6px;width:max-content;max-width:48%;text-align:center}
.cutlab .cl.hl{background:#1d4a5a;border-color:#ffd166;color:#fff3c4}
.cuthint{position:absolute;left:8px;bottom:6px;color:#9ab;pointer-events:none}
.cutnav{margin:6px 0;align-items:center;flex-wrap:wrap;gap:4px}#cutn{min-width:48px;text-align:center}
#cutdots{display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 4px}#cutdots i{width:16px;height:6px;border-radius:3px;background:#2c4452;cursor:pointer}#cutdots i.on{background:#ffd166}
#cutt{margin:6px 0 2px}#cutx{font-size:14px;line-height:1.5}#cutx p{margin:0 0 7px}.cutphys{margin-top:6px;padding:6px 8px;border-left:3px solid #6fd6ff;background:rgba(111,214,255,.07);border-radius:4px}
#cutinfo{margin:8px 0;padding:6px 8px;border:1px dashed #2c4452;border-radius:8px}
.cutmore{font-size:13.5px;line-height:1.45}.cutmore ul,.cutmore ol{padding-left:18px;margin:4px 0}
@media (max-width:700px){.cutwrap{aspect-ratio:1/1}.cutlab .cl{font-size:10.5px}}`; document.head.appendChild(c); }
}
export async function openCut(key) { { const d = window.DEVBOOT, n = d && d.old && d.old(key); if (n) return d.open(n); }
  const k = sceneFor(key), spec = CUT[k]; if (!spec) return;
  await libs();
  cutCss();
  const host = popup('popCut', '🔍 Insertion cutaway: ' + spec.n), pop = host.closest('.cutpop');
  if (!pop.dataset.moved) { pop.style.maxHeight = (innerHeight - (innerWidth > 640 ? 24 : 16)) + 'px'; pop.style.height = pop.style.maxHeight; pop.style.top = (innerWidth > 640 ? 12 : 8) + 'px'; }
  host.innerHTML = `<div class="cutwrap"><canvas></canvas><div class="cutlab"></div><div class="cuthint small"></div></div>
    <div class="bar cutnav"><button class="btn sm" data-c="prev">◀ Back</button><span id="cutn" class="small"></span><button class="btn sm go" data-c="next">Next ▶</button><button class="btn sm" data-c="play" aria-pressed="false">⏯ Play all</button><button class="btn sm" data-c="slow" aria-pressed="false">🐢 Slow</button><button class="btn sm" data-c="home">⟲ View</button><button class="btn sm" data-c="all">☰ All cutaways</button><span class="alhost"></span></div>
    <div id="cutdots">${spec.steps.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
    <div id="cutwhy"></div><div id="cuthow"><h3 id="cutt"></h3><div id="cutx"></div></div><div id="cutinfo" class="small"><span class="small">Tap a layer, vessel or part of the device to read about it.</span></div>
    ${(spec.more || []).map(([h, t]) => `<details class="grp"><summary>${esc(h)}</summary><div class="cutmore">${t.split('\n').map(l => l.startsWith('- ') ? `<li>${esc(l.slice(2))}</li>` : `<p>${esc(l)}</p>`).join('').replace(/(<li>.*?<\/li>)+/gs, m => `<ul>${m}</ul>`)}</div></details>`).join('')}
    <details class="grp"><summary>Layers it passes through</summary><ol class="cutmore">${(spec.layers || []).map(L => `<li><b>${esc(L.n)}</b>: ${esc(L.t)}</li>`).join('')}</ol></details>${spec.src ? `<p class="small">Key facts checked against: ${spec.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" style="color:#8ad0e8">${esc(n)}</a>`).join('; ')}. Follow your hospital’s own protocol.</p>` : ''}`;
  ensure(host); R3.w = 0; applyLook(); buildScene(spec);
  if (AL()) { host.querySelector('.alhost').appendChild(AL().button('btn sm')); }
  st && cancelAnimationFrame(st.raf);
  st = {k, spec, host, pop, i:0, cur:null, play:false, slow:false};
  st.body = makeBody({THREE, R3, st:() => st, key:k, spec, esc}); st.body.ui(host.querySelector('.cutwrap'));
  st.why = makeWhy({THREE, R3, key:k, host, esc, go, spec, body:st.body}); if (st.body.has) host.querySelector('[data-c=home]').hidden = true;
  host.querySelector('.cutnav').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c;
    if (a === 'prev') go(st.i - 1); else if (a === 'next') go(st.i + 1);
    else if (a === 'play') { st.play = !st.play; b.setAttribute('aria-pressed', st.play); if (st.play && st.i === st.spec.steps.length - 1) { st.cur = null; go(0); } }
    else if (a === 'all') { st.play = false; openList(); }
    else if (a === 'slow') { st.slow = !st.slow; b.setAttribute('aria-pressed', st.slow); }
    else if (a === 'home' && st.body.has) st.body.home();
    else if (a === 'home') { st.camFrom = {p:R3.camera.position.clone(), t:R3.controls.target.clone()}; st.camTo = {p:V(...R3.home.pos), t:V(...R3.home.at)}; st.t0 = performance.now(); } };
  host.querySelector('#cutdots').onclick = e => { const d = e.target.closest('[data-i]'); if (d) go(+d.dataset.i); };
  go(0); st.raf = requestAnimationFrame(loop);
  if (AL() && !R3.lookOn) R3.lookOn = AL().on(relook);

}

// ---------- list of this sim's cutaways, study-dock button, chips on the sim's own cards, ?cut= ----------
const sceneList = () => [...new Set(Object.values(MAP[SIM] || {}))].filter(k => CUT[k]);
export function openList() {
  const ks = sceneList(); if (!ks.length) return;
  cutCss(); if (st) { cancelAnimationFrame(st.raf); st = null; }
  const host = popup('popCut', '🔍 Insertion cutaways'), pop = host.closest('.cutpop');
  if (!pop.dataset.moved) { pop.style.height = ''; pop.style.maxHeight = (innerHeight - 16) + 'px'; }
  host.innerHTML = `<p class="small" style="margin:2px 0 8px">A block of tissue cut open where the device goes in. Step through the insertion layer by layer, watch it work, tap any layer to read about it.</p>
    <div class="cutlist">${ks.map(k => `<button data-k="${esc(k)}"><b>${esc(CUT[k].n)}</b><small>${esc(CUT[k].sum || CUT[k].steps[0].t)}</small></button>`).join('')}</div>`;
  host.querySelector('.cutlist').onclick = e => { const b = e.target.closest('[data-k]'); if (b) openCut(b.dataset.k); };
}
const KWS = (KW[SIM] || []).map(([re, k]) => [re, k]).filter(([, k]) => CUT[k]);
const kwScene = t => { for (const [re, k] of KWS) if (re.test(t)) return k; return null; };
function floating(el) { for (let p = el; p && p !== document.body; p = p.parentElement) { const ps = getComputedStyle(p).position; if (ps === 'fixed' || ps === 'absolute') return true; } return false; }
const HEADS = 'h2,h3,h4,.title,.ttl,.hd b,.dh b,.card-title,b.name,strong.name,.et,[class$="title"],[class*="-title"],[class$="ttl"]';
function tick() {
  if (!sceneList().length) return;
  for (const row of document.querySelectorAll('.sdock,.studyrow')) {
    if (row.querySelector('.cutdock')) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cutdock'; b.textContent = '🔍 Insertion cutaways';
    b.title = 'Devices and procedures cut open layer by layer: where the needle, catheter or pin goes and what it passes through';
    b.onclick = () => openList(); row.appendChild(b);
  }
  if (!KWS.length) return;
  for (const h of document.querySelectorAll(HEADS)) {
    if (h.closest('#popCut,#cvpan,#oppanel,#exam-x,#expanel,.sdock,.studyrow,select,button') || !h.offsetParent) continue;
    const tx = h.textContent.trim(); if (h.dataset.cut === tx) continue; h.dataset.cut = tx;
    const par = h.parentElement, ps = par && getComputedStyle(par), row = ps && /flex/.test(ps.display) && !/column/.test(ps.flexDirection) && par.children.length > 1;
    const host = row ? par : h; let nx = host.nextElementSibling; while (nx && nx.classList.contains('cvchip') && !nx.classList.contains('cutchip')) nx = nx.nextElementSibling;
    if (nx && nx.classList.contains('cutchip')) nx.remove();
    if (!tx || tx.length > 140 || !floating(h)) continue;
    const k = kwScene(tx); if (!k) continue;
    const c = document.createElement('button'); c.type = 'button'; c.className = 'cvchip cutchip'; c.textContent = '🔍 Insertion cutaway'; c.title = CUT[k].n;
    c.onclick = e => { e.stopPropagation(); openCut(k); }; host.insertAdjacentElement('afterend', c);
  }
}
{ const c = document.createElement('style'); c.textContent = `.sdock button.cutdock,.studyrow button.cutdock{border-color:#c9a2ff}.sdock button.cutdock:hover,.studyrow button.cutdock:hover{background:#2a1d3d}
button.cutchip{display:inline-block;margin:4px 4px 4px 0;font:600 12.5px system-ui,sans-serif;color:#eadcff;background:#221836;border:1px solid #9a7ad8;border-radius:999px;padding:4px 10px;cursor:pointer}
#popCut .cutlist{display:flex;flex-direction:column;gap:6px}#popCut .cutlist button{text-align:left;background:#13212b;color:#dfe9ef;border:1px solid #2c4452;border-radius:10px;padding:8px 10px;cursor:pointer;font:inherit}
#popCut .cutlist button:hover{border-color:#c9a2ff;background:#1b2636}#popCut .cutlist small{display:block;color:#9fb3c2;font-size:12.5px;margin-top:2px}`; document.head.appendChild(c); }
setInterval(() => { try { tick(); } catch (e) {} }, 1200);
{ const q = new URLSearchParams(location.search).get('cut'); if (q) setTimeout(() => (q === 'list' ? openList() : openCut(q)), 1500); }

window.__cut = {has:hasCut, open:openCut, list:openList, sim:SIM, scenes:sceneList};
window.__cutst = () => st;   // the open cutaway, for tests
