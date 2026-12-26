// Whole-patient simulator: the test pictures. An X-ray or a CT slice is not a stock image here: it is made from this
// patient's own 3D body at this step, so the blood, the collapsed lung, the tubes and the fractures in the picture are
// the ones the simulator is computing.
//   xray(stage, box, marks)        front-to-back X-ray of a region: every tissue adds its own density
//   ct(stage, plane, marks)        a cut through the body, solid inside every organ (stencil cap per part)
// Both return a canvas. marks = [{at:[x,y,z], n}] are numbered on the picture when they lie in it.
import {THREE} from './body.js?v=474';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// CT gray (0..255) per tissue class, roughly a soft-tissue window after IV contrast
const CTG = {skin: 62, muscle: 104, bone: 250, brain: 120, stem: 112, csf: 38, eye: 74, cart: 112, air: 5, lung: 15, diaph: 104, heart: 176, cor: 222, art: 236, vein: 186, liver: 134, gb: 70, gut: 98, spleen: 142, panc: 120, kidney: 162, adr: 120, uro: 90, bowel: 92, colon: 84, uterus: 116, pros: 114, breast: 60};
const CTO = ['skin', 'breast', 'muscle', 'diaph', 'lung', 'liver', 'spleen', 'kidney', 'panc', 'adr', 'gut', 'bowel', 'colon', 'gb', 'uro', 'uterus', 'pros', 'brain', 'stem', 'csf', 'eye', 'heart', 'vein', 'art', 'cor', 'cart', 'air', 'bone'];
// X-ray: how much each tissue class adds per surface crossed (lungs take away)
const XR = {skin: .016, muscle: .011, bone: .075, brain: .008, heart: .04, liver: .024, spleen: .02, kidney: .014, gut: .006, bowel: .006, colon: .005, diaph: .012, art: .016, vein: .006, lung: -.024, air: -.014, cart: .01, uterus: .014, breast: .014, panc: .006, uro: .005, stem: .005, eye: .005};
let RT = null, RTN = 0, quad = null;
const target = n => { if (!RT || RTN !== n) { if (RT) RT.dispose(); RT = new THREE.WebGLRenderTarget(n, n, {stencilBuffer: true, depthBuffer: true}); RTN = n; } return RT; };
const basic = (g, o = {}) => new THREE.MeshBasicMaterial({color: new THREE.Color(g / 255, g / 255, g / 255), depthTest: false, depthWrite: false, toneMapped: false, ...o});

function fxMeshes(stage) { const out = []; for (const [id, f] of stage.fx.on) { if (!f.g || !f.g.visible) continue; const soft = f.k === 'dev' && /collar|binder|splint|pads|tq|lap|fasc|dress|warm|mask|cover/.test(id + ' ' + ((f.to && f.to.d) || '')); if (soft) continue; f.g.traverse(o => { if (o.isMesh && o.visible && !o.userData.aux) out.push({mesh: o, k: f.k, id}); }); } return out; }
function begin(stage, n) { const r = stage.r, st = {rt: r.getRenderTarget(), ac: r.autoClear, cc: r.getClearColor(new THREE.Color()), ca: r.getClearAlpha(), cp: r.clippingPlanes, lc: r.localClippingEnabled}; r.setRenderTarget(target(n)); r.autoClear = false; r.clippingPlanes = []; r.setClearColor(0x000000, 1); r.clear(true, true, true); return st; }
function end(stage, st, n, flipX) {
  const r = stage.r, buf = new Uint8Array(n * n * 4); r.readRenderTargetPixels(RT, 0, 0, n, n, buf); r.setRenderTarget(st.rt); r.autoClear = st.ac; r.setClearColor(st.cc, st.ca); r.clippingPlanes = st.cp;
  const g = new Uint8ClampedArray(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g[(n - 1 - y) * n + (flipX ? n - 1 - x : x)] = buf[(y * n + x) * 4]; return g;
}
// draw one mesh with a stand-in material, whatever its own material and visibility are
function draw(stage, cam, mesh, mat) { const m0 = mesh.material, v0 = mesh.visible, f0 = mesh.frustumCulled, anc = []; for (let p = mesh.parent; p; p = p.parent) { anc.push([p, p.visible]); p.visible = true; } mesh.material = mat; mesh.visible = true; mesh.frustumCulled = false; const ob = mesh.onBeforeRender; mesh.onBeforeRender = () => {}; stage.r.render(mesh, cam); mesh.onBeforeRender = ob; mesh.material = m0; mesh.visible = v0; mesh.frustumCulled = f0; for (const [p, v] of anc) p.visible = v; }
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function toCanvas(g, n, w, h, fn) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = tmp.height = n; const tc = tmp.getContext('2d'), im = tc.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = fn ? fn(g[i], i) : g[i]; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } tc.putImageData(im, 0, 0); c.imageSmoothingQuality = 'high'; c.filter = 'blur(.7px)'; c.drawImage(tmp, 0, 0, w, h); c.filter = 'none'; return cv; }
function number(cv, pts) {
  const c = cv.getContext('2d'), w = cv.width, s = w / 560; c.font = `700 ${Math.round(17 * s)}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const put = []; pts.forEach((p, i) => { const x = p.x * w, y = p.y * cv.height, sd = x < w / 2 ? -1 : 1, lx = Math.max(16 * s, Math.min(w - 16 * s, x + sd * 46 * s)); let ly = Math.max(16 * s, y - 30 * s); for (let q = 0; q < 6 && (put.some(o => Math.hypot(o[0] - lx, o[1] - ly) < 30 * s) || pts.some((o, j) => j !== i && Math.hypot(o.x * w - lx, o.y * cv.height - ly) < 26 * s)); q++) ly += 32 * s; put.push([lx, ly]); c.strokeStyle = '#ffd34d'; c.lineWidth = 1.6 * s; if (window.SCANMARK) window.SCANMARK.arrow(c, lx, ly, x, y, {lw: 2.4 * s, head: 12 * s, col: '#ffd34d'}); else { c.beginPath(); c.moveTo(lx, ly); c.lineTo(x + sd * 5 * s, y - 4 * s); c.stroke(); c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.stroke(); } c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(lx, ly, 12 * s, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillText(String(i + 1), lx, ly + 1); });
}
function tag(cv, a, b) { const c = cv.getContext('2d'), s = cv.width / 560; c.font = `600 ${Math.round(15 * s)}px system-ui,sans-serif`; c.fillStyle = '#cfd8dc'; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillText(a, 8 * s, 8 * s); c.textAlign = 'right'; c.fillText(b, cv.width - 8 * s, 8 * s); }

// box = {x0,x1,y0,y1}: region of the body, seen from the front (the patient's left is on the right of the picture)
export function xray(stage, box, marks = []) {
  const n = 640, w = box.x1 - box.x0, h = box.y1 - box.y0, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, half = Math.max(w, h) / 2;
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 400); cam.position.set(cx, cy, 200); cam.lookAt(cx, cy, 0); cam.updateMatrixWorld(true);
  const st = begin(stage, n), add = v => new THREE.MeshBasicMaterial({color: new THREE.Color(Math.abs(v), Math.abs(v), Math.abs(v)), blending: THREE.CustomBlending, blendEquation: v < 0 ? THREE.ReverseSubtractEquation : THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false});
  const mats = {}; const M = v => mats[v] || (mats[v] = add(v));
  const order = Object.values(stage.P).filter(p => !p.gone && !(p.sex && p.sex !== stage.sex)).sort((a, b) => (XR[a.c] < 0) - (XR[b.c] < 0));
  for (const p of order) { const v = XR[p.c]; if (v) draw(stage, cam, p.mesh, M(v)); }
  for (const f of fxMeshes(stage)) { const v = f.k === 'dev' ? .3 : f.k === 'ptx' ? -.03 : ['htx', 'hperit', 'tamp', 'blob', 'edh', 'sdh', 'ich', 'sah'].includes(f.k) ? .03 : 0; if (v) draw(stage, cam, f.mesh, M(v)); }
  const g = end(stage, st, n); Object.values(mats).forEach(m => m.dispose());
  const W = 560, H = Math.round(W * h / w), full = toCanvas(g, n, W, W, (v, i) => { const t = 1 - Math.exp(-v / 62); return Math.min(255, 262 * Math.pow(t, 1.25) + (rnd() - .5) * 9); });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Math.round(W * h / w); const c = cv.getContext('2d'), sc = 2 * half / w; c.drawImage(full, (W - W * sc) / 2, (cv.height - W * sc) / 2, W * sc, W * sc);
  const P2 = at => ({x: (at[0] - box.x0) / w, y: (box.y1 - at[1]) / h}), pts = [];
  for (const m of marks) { const p = P2(m.at); if (p.x < .03 || p.x > .97 || p.y < .03 || p.y > .97) continue; if (m.frac) { c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 2.2; c.beginPath(); const x = p.x * W, y = p.y * cv.height; for (let k = -1; k <= 1; k++) { c.moveTo(x - 5, y + k * 13 - 3); c.lineTo(x - 1, y + k * 13 + 1); c.lineTo(x + 4, y + k * 13 - 2); } c.stroke(); } pts.push({...p, n: m.n}); }
  number(cv, pts); tag(cv, 'R', 'L'); cv.marks = pts.map(p => p.n); return cv;
}

// plane = {axis:'y', at, cx, cz, half}  axial cut seen from the feet;  {axis:'z', at, x0,x1,y0,y1}  cut from the front
export function ct(stage, plane, marks = [], o = {}) {
  const n = 640; let cam, w, h, P2, slab;
  if (plane.axis === 'y') { const hf = plane.half; w = h = 2 * hf; cam = new THREE.OrthographicCamera(-hf, hf, hf, -hf, 0, 400); cam.up.set(0, 0, 1); cam.position.set(plane.cx, plane.at, plane.cz); cam.lookAt(plane.cx, plane.at + 10, plane.cz); P2 = at => ({x: (at[0] - plane.cx + hf) / w, y: (plane.cz + hf - at[2]) / h}); slab = at => Math.abs(at[1] - plane.at); }
  else { w = plane.x1 - plane.x0; h = plane.y1 - plane.y0; const hf = Math.max(w, h) / 2, cx = (plane.x0 + plane.x1) / 2, cy = (plane.y0 + plane.y1) / 2; cam = new THREE.OrthographicCamera(-hf, hf, hf, -hf, 0, 400); cam.position.set(cx, cy, plane.at); cam.lookAt(cx, cy, plane.at - 10); P2 = at => ({x: (at[0] - plane.x0) / w, y: (plane.y1 - at[1]) / h}); slab = at => Math.abs(at[2] - plane.at); plane.hf = hf; }
  cam.updateMatrixWorld(true);
  const st = begin(stage, n), gl = stage.r;
  const sB = new THREE.MeshBasicMaterial({colorWrite: false, depthTest: false, depthWrite: false, side: THREE.BackSide, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.IncrementWrapStencilOp, stencilZFail: THREE.IncrementWrapStencilOp}), sF = sB.clone(); sF.side = THREE.FrontSide; sF.stencilZPass = sF.stencilZFail = THREE.DecrementWrapStencilOp;
  if (!quad) { quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; }
  const qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); qcam.position.z = 1; qcam.updateMatrixWorld(true);
  const fills = {}, fill = g => fills[g] || (fills[g] = basic(g, {stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 0, stencilZPass: THREE.ZeroStencilOp, stencilFail: THREE.ZeroStencilOp, stencilZFail: THREE.ZeroStencilOp}));
  const cap = (mesh, g) => { gl.clearStencil(); gl.clear(false, false, true); draw(stage, cam, mesh, sB); draw(stage, cam, mesh, sF); quad.material = fill(g); gl.render(quad, qcam); };
  const head = plane.axis === 'y' && plane.at > 143, parts = Object.values(stage.P).filter(p => !p.gone && !(p.sex && p.sex !== stage.sex) && CTG[p.c] !== undefined).sort((a, b) => CTO.indexOf(a.c) - CTO.indexOf(b.c));
  const fx = fxMeshes(stage), blood = fx.filter(f => ['htx', 'hperit', 'tamp', 'blob'].includes(f.k)), clot = fx.filter(f => ['edh', 'sdh', 'ich', 'sah'].includes(f.k)), air = fx.filter(f => f.k === 'ptx'), dev = fx.filter(f => f.k === 'dev');
  const lev = []; const bl = () => blood.forEach((f, k) => { const gk = 86 + Math.min(k, 3), cpl = f.mesh.material.clippingPlanes; if (cpl && cpl[0]) lev.push([gk, cpl[0]]); cap(f.mesh, gk); });
  let i = 0; for (const p of parts) { if (p.c === 'liver' && !i++) bl(); let g = p.id === 'wm' ? 106 : CTG[p.c]; if (o.plain && ['art', 'vein', 'cor', 'heart', 'kidney', 'spleen', 'liver'].includes(p.c)) g = p.c === 'heart' || p.c === 'art' || p.c === 'vein' || p.c === 'cor' ? 112 : 118; cap(p.mesh, g); if (p.c === 'csf' || p.id === 'vent') for (const f of clot) cap(f.mesh, 214); }
  if (!i) bl(); for (const f of air) cap(f.mesh, 4); for (const f of dev) cap(f.mesh, 255);
  const g = end(stage, st, n); sB.dispose(); sF.dispose(); Object.values(fills).forEach(m => m.dispose());
  // inside of the body that no part claimed is fat: flood the outside black, everything else that is still black becomes fat
  const out = new Uint8Array(n * n), q = []; for (let k = 0; k < n; k++) q.push(k, (n - 1) * n + k, k * n, k * n + n - 1);
  while (q.length) { const k = q.pop(); if (out[k] || g[k] > 2) continue; out[k] = 1; const x = k % n; if (x) q.push(k - 1); if (x < n - 1) q.push(k + 1); if (k >= n) q.push(k - n); if (k < n * (n - 1)) q.push(k + n); }
  if (lev.length) { const pt = V(0, 0, 0), hf = plane.axis === 'y' ? plane.half : plane.hf, cx = plane.axis === 'y' ? plane.cx : (plane.x0 + plane.x1) / 2, c2 = plane.axis === 'y' ? plane.cz : (plane.y0 + plane.y1) / 2; for (let k = 0; k < n * n; k++) { const v = g[k]; if (v < 86 || v > 89) continue; const L = lev.find(l => l[0] === v); if (!L) continue; const a = cx - hf + (k % n + .5) / n * 2 * hf, b = c2 + hf - (Math.floor(k / n) + .5) / n * 2 * hf; plane.axis === 'y' ? pt.set(a, plane.at, b) : pt.set(a, b, plane.at); if (L[1].distanceToPoint(pt) < 0) g[k] = 0; } }
  if (o.raw) return {g, out, n};
  const W = 560, full = toCanvas(g, n, W, W, (v, k) => { if (out[k]) return 0; const b = v <= 2 ? 50 : v; return Math.max(0, Math.min(255, b + (rnd() - .5) * (b > 240 ? 4 : 20))); });
  let cv = full; if (plane.axis === 'z') { cv = document.createElement('canvas'); cv.width = Math.round(W * Math.min(1, w / h)); cv.height = Math.round(cv.width * h / w); const sc = cv.height / W * (2 * plane.hf / h); cv.getContext('2d').drawImage(full, (cv.width - W * sc) / 2, (cv.height - W * sc) / 2, W * sc, W * sc); }
  const c = cv.getContext('2d'), pts = [];
  for (const m of marks) { if (slab(m.at) > (m.tol || 3.2)) continue; const p = P2(m.at); if (p.x < .03 || p.x > .97 || p.y < .03 || p.y > .97) continue; const x = p.x * cv.width, y = p.y * cv.height, s = cv.width / (plane.axis === 'y' ? w : w) ;
    if (m.lac) { c.strokeStyle = 'rgba(40,40,40,.95)'; c.lineWidth = Math.max(2, .5 * s); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 1.6 * s, y - 1.2 * s); c.lineTo(x - .2 * s, y + .2 * s); c.lineTo(x + .4 * s, y - .5 * s); c.lineTo(x + 1.7 * s, y + 1.1 * s); c.stroke(); if (m.blush && !o.plain) { c.fillStyle = '#fff'; c.filter = 'blur(1.2px)'; c.beginPath(); c.ellipse(x + .9 * s, y + .9 * s, .55 * s, .4 * s, .6, 0, 7); c.fill(); c.filter = 'none'; } }
    if (m.frac) { c.strokeStyle = 'rgba(20,20,20,.95)'; c.lineWidth = Math.max(1.5, .22 * s); c.beginPath(); c.moveTo(x - .5 * s, y - .9 * s); c.lineTo(x + .1 * s, y); c.lineTo(x - .3 * s, y + .9 * s); c.stroke(); }
    pts.push({...p, n: m.n}); }
  number(cv, pts); tag(cv, 'R', 'L'); cv.marks = pts.map(p => p.n); return cv;
}

// ultrasound window: the same solid cut, shown the way a probe sees it. Fluid and blood are black, organs gray with
// speckle, bone and air bright. win = {axis, at, cx, cy|cz, half, rot}  rot = quarter turns so the probe is at the top
export function us(stage, win) {
  const pl = win.axis === 'y' ? {axis: 'y', at: win.at, cx: win.cx, cz: win.cz, half: win.half} : {axis: 'z', at: win.at, x0: win.cx - win.half, x1: win.cx + win.half, y0: win.cy - win.half, y1: win.cy + win.half};
  const {g, out, n} = ct(stage, pl, [], {raw: 1}); let fluid = 0, tot = 0;
  const echo = v => (v >= 86 && v <= 89) || v === 70 || v === 90 || v === 38 ? 6 : v === 186 || v === 236 || v === 222 ? 12 : v === 176 ? 88 : v === 134 ? 118 : v === 142 ? 124 : v === 162 ? 100 : v === 104 ? 78 : v === 250 ? 236 : v === 15 ? 150 : v === 5 || v === 4 ? 205 : v <= 2 ? 66 : 98;
  const src = document.createElement('canvas'); src.width = src.height = n; const sc = src.getContext('2d'), im = sc.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = g[i]; let e = out[i] ? 30 : echo(v); if (!out[i]) { tot++; if (v >= 86 && v <= 89) fluid++; } e *= e < 20 ? 1 : .5 + rnd() * .95; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = e; im.data[i * 4 + 3] = 255; } sc.putImageData(im, 0, 0);
  const W = 420, cv = document.createElement('canvas'); cv.width = W; cv.height = W; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, W);
  c.save(); c.beginPath(); c.moveTo(W / 2, -W * .06); c.arc(W / 2, -W * .06, W * 1.02, Math.PI * .5 - .62, Math.PI * .5 + .62); c.closePath(); c.clip();
  c.translate(W / 2, W / 2); c.rotate((win.rot || 0) * Math.PI / 2); c.filter = 'blur(1.3px) contrast(1.15)'; c.drawImage(src, -W / 2, -W / 2, W, W); c.restore();
  const gr = c.createLinearGradient(0, 0, 0, W); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = gr; c.fillRect(0, 0, W, W);
  cv.fluid = tot ? fluid / tot : 0; return cv;
}
