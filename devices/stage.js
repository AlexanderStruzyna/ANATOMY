// The 3D patient for every device outside the brain simulator: one real body (the surgery simulator's organs, skin and vessel lines, centimeters, +y up, +z front, patient's right = -x).
// It lies over the simulator's own 3D view while a device is open and gives devwalk.js the same interface as brain-sim/stage3d.js: STAGE3D.demo(act), stop(), kit.
//   act.view: {th, ph, half, hw, tg: [x, y, z], on: 'skin:.12 lung:.4 airway ribs:.3 ...'}   parts of the body and how solid they are (names in GR)
//   act.mass(lt): the state of the body: {rr breaths/min, amp size of a breath 0..1.5, ampL / ampR per lung, col: [right, left] collapse 0..1, blue: [right, left], shift cm, hr, belly 0..1, skinc: '#hex'}
//   K.br(lt): the breath 0..1 at this moment, so that a rig and a drawing can move with it.
import * as THREE from '../surgery/three.module.min.js';
import {OrbitControls} from '../surgery/OrbitControls.js';
import {unpackMesh} from '../surgery/meshpack.js';
import {tissue, G as TG} from '../surgery/tissue.js?v=7';
import {tune} from '../surgery/perf.js';
const BASE = new URL('../surgery/', import.meta.url).href, v3 = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = k => { k = cl(k); return k * k * (3 - 2 * k); };
window.DEV3 = THREE;
// name: [pack, which parts, tissue, options]
const GR = {
  skin: ['skin', /./, 'skin'], lungR: ['chest', /^Right (upper|middle|lower) lobe/, 'lung'], lungL: ['chest', /^Left (upper|lower) lobe/, 'lung'], airway: ['chest', /^Trachea$|^Bronchial tree/, 'airway'], eso: ['chest', /esophagus/i, 'eso'],
  heart: ['chest', /^Heart$/, 'heart'], arts: ['chest', /aorta|Aortic|Brachiocephalic artery|carotid|subclavian artery/i, 'artery'], veins: ['chest', /vena cava|brachiocephalic vein|subclavian vein/i, 'vein'], pa: ['chest', /^Pulmonary trunk/, 'pa'], pv: ['chest', /^Pulmonary veins/, 'pv'],
  ribs: ['chest', / rib$/, 'bone'], cart: ['chest', /costal cartilage/i, 'cartilage'], sternum: ['chest', /^Manubrium|sternum|Xiphoid/, 'bone'], diaph: ['chest', /^Diaphragm/, 'diaph'], clav: ['neck', /clavicle/, 'bone'],
  larynx: ['neck', /^Thyroid cartilage|^Hyoid/, 'cartilage'], thy: ['neck', /thyroid lobe|isthmus/i, 'thyroid'], cspine: ['neck', /^Atlas|^Axis|cervical vertebra$|^Intervertebral|First thoracic/, 'bone'], neckm: ['neck', /sternocleido|sternohyoid|sternothyroid|omohyoid|scalenus/, 'muscle'], neseo: ['neck', /^Cervical esophagus/, 'eso'],
  jaw: ['head', /^Mandible/, 'bone'], skull: ['head', /bone$|maxilla|Ethmoid/, 'bone'], brain: ['head', /gyr|lobule|Cerebellum|insula/i, 'brain'], tspine: ['spine', /vertebra$|Sacrum|^Intervertebral/, 'bone'], hips: ['spine', /hip bone|Sacrum/, 'bone'],
  stomach: ['belly', /^Stomach/, 'stomach'], bowel: ['belly', /Duodenum|Jejunum|Ileum/, 'bowel'], colon: ['belly', /^Colon|Appendix|^Rectum/, 'colon'], liver: ['belly', /^Liver/, 'liver'], gb: ['belly', /Gallbladder/, 'gb'], panc: ['belly', /^Pancreas/, 'panc'], spleen: ['belly', /^Spleen/, 'spleen'],
  kidR: ['belly', /^Right kidney/, 'kidney'], kidL: ['belly', /^Left kidney/, 'kidney'], ureter: ['belly', /ureter/, 'ureter'], bladder: ['belly', /^Urinary bladder/, 'bladder'], aorta: ['belly', /^Aorta|iliac artery|femoral artery|renal artery|Celiac|mesenteric artery/, 'artery'], ivc: ['belly', /^Inferior vena|iliac vein|femoral vein|renal vein/, 'vein'], dia2: ['belly', /^Diaphragm/, 'diaph'],
  prostate: ['pelvis', /^Prostate/, 'prostate'], urethra: ['pelvis', /^Urethra \(male/, 'duct'], uterus: ['pelvis', /^Uterus|^Cervix/, 'uterus'], vagina: ['pelvis', /^Vagina/, 'bladder'], tubes: ['pelvis', /uterine tube|fallopian/i, 'uterus'], ovaries: ['pelvis', /ovary$/i, 'panc'], bladderF: ['pelvis', /^Bladder \(female/, 'bladder'], urethraF: ['pelvis', /^Urethra \(female/, 'duct'], rectumF: ['pelvis', /^Rectum \(female/, 'colon'], fetus: ['pelvis', /^Fetus/, 'skin'], legbone: ['leg', /femur|tibia|fibula|patella/, 'bone'], armbone: ['arm', /humerus|radius|ulna|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate|metacarpal|phalanx/, 'bone'], scap: ['arm', /scapula/, 'bone']
};
const ALIAS = {lung: ['lungR', 'lungL'], kid: ['kidR', 'kidL']};

// ---------------------------------------------------------------- the body, loaded pack by pack
let PARTS = null, LINES = null; const PACK = {}, VER = '1';
const J = async u => (await fetch(BASE + u + '?v=' + VER)).json();
const packs = list => Promise.all(list.map(pk => PACK[pk] = PACK[pk] || (async () => {
  if (!PARTS) PARTS = J('parts.json'); if (!LINES) LINES = J('lines.json'); const P = await PARTS; api.lines = await LINES;
  const buf = await unpackMesh(BASE + pk + '.mpk?v=' + VER); if (!buf) throw new Error('This browser cannot unpack the 3D models'); const out = []; let off = 0;
  for (const m of P[pk]) { const q = new Uint16Array(buf.slice(off, off + m.v * 6)); off += m.v * 6; const ix = new Uint16Array(buf.slice(off, off + m.t * 6)); off += m.t * 6; const pos = new Float32Array(m.v * 3);
    for (let k = 0; k < m.v; k++) for (let j = 0; j < 3; j++) pos[k * 3 + j] = m.lo[j] + q[k * 3 + j] * (m.hi[j] - m.lo[j]) / 65535;
    if (m.mm) for (let k = 0; k < pos.length; k += 3) { const y = pos[k + 1]; pos[k] /= 10; pos[k + 1] = pos[k + 2] / 10; pos[k + 2] = -y / 10; }
    out.push({n: m.n, pos, ix}); }
  PACK[pk].got = out; return out; })().catch(e => { delete PACK[pk]; throw e; })));
const MESH = {};   // name -> {g: Group, m: material}
function group(k) {
  if (MESH[k]) return MESH[k]; const [pk, re, ti] = GR[k], got = PACK[pk] && PACK[pk].got; if (!got) return null; const m = tissue(ti, {side: k === 'skin' ? THREE.FrontSide : THREE.DoubleSide}), g = new THREE.Group(); g.name = k;
  for (const p of got) if (re.test(p.n)) { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); ge.setIndex(new THREE.BufferAttribute(p.ix, 1)); ge.computeVertexNormals(); ge.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(p.pos.length / 3), 1)); const o = new THREE.Mesh(ge, m); o.name = p.n; g.add(o); }
  m.userData.k1 = m.userData.c1 && m.userData.c1.clone(); m.userData.k2 = m.userData.c2 && m.userData.c2.clone(); let pre = null; if (k === 'skin') { const pm = new THREE.MeshBasicMaterial({colorWrite: false}); pre = g.children.map(o => { const q = new THREE.Mesh(o.geometry, pm); q.renderOrder = 59; q.userData.pre = 1; return q; }); pre.forEach(q => g.add(q)); }   // half-solid skin: only its front layer shows
  body.add(g); return MESH[k] = {g, m, o: 1, pre};
}

// ---------------------------------------------------------------- the view
let R = null, scene, cam, ctl, body, FX, lay, bar, host, keyL, home;
// on phones the player pins only the inner canvas box (#cv) in the Whole patient page: go along with it
function seat() { const v = document.documentElement.classList.contains('cwsplit') && home.querySelector('#cv'), w = v && v !== home && getComputedStyle(v).position === 'fixed' ? v : home; if (host.parentElement !== w) w.appendChild(host); }
const st = {on: false, demo: false, act: null, t0: 0, cam: null, free: false, f: null, seg: null, fx: [], tok: 0};
const css = `#s3b{position:absolute;inset:0;z-index:30;background:#0b0e12;display:none;overflow:hidden;font-family:"Source Sans 3",system-ui,sans-serif;border-radius:inherit}#s3b canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}#s3b .lay{position:absolute;inset:0;pointer-events:none}#s3b svg{position:absolute;inset:0;width:100%;height:100%}
#s3b .s3l{position:absolute;left:0;top:0;max-width:190px;background:rgba(8,14,20,.88);border:1px solid #35566a;border-radius:8px;padding:4px 8px;color:#dfe9f1;font-size:13px;line-height:1.25;opacity:0;transition:opacity .45s;box-sizing:border-box}#s3b .s3l b{display:block;color:#fff;font-size:13.5px}#s3b .s3l.key{border-color:#ff8a5a}#s3b .s3l.key b{color:#ffc2a3}#s3b .s3l.good{border-color:#4fbf86}#s3b .s3l.good b{color:#a9f0c8}
#s3b .br{position:absolute;left:0;top:0;pointer-events:auto;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;background:rgba(8,14,20,.92);border:1px solid #35566a;border-radius:10px;padding:6px 10px;color:#e6eef5;font-size:14px;line-height:1.25;box-sizing:border-box}#s3b .sy{flex:1 1 100%;text-align:center;font-weight:700;color:#fff}#s3b .n{white-space:nowrap;color:#b9c9d6}#s3b .n b{color:#ffd08a}#s3b .n.bad b{color:#ff8a7a}#s3b .br button{font:600 13px "Source Sans 3",sans-serif;min-height:28px;padding:3px 10px;border-radius:8px;border:1px solid #2f6278;background:#143442;color:#eaf7fc;cursor:pointer}#s3b .ld{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);color:#cfe0ea;font-size:15px;text-align:center}
#cwpan.isdev .wdin,.s3bon #labs{display:none!important}.s3bon :is(#mon,#monbox,#ventbox,#alarm,#monmode){opacity:.16!important;pointer-events:none}
@media(max-width:600px){#s3b .s3l{max-width:44%;padding:3px 6px;font-size:13px;line-height:1.15}#s3b .s3l b{font-size:13px}#s3b .s3l span{display:none}#s3b .br{padding:4px 8px;font-size:13px}}`;
const phone = () => innerWidth <= 600;
function studio() { const s = new THREE.Scene(); s.background = new THREE.Color('#4a565e'); for (const [x, y, z, w, h, i] of [[0, 3, 9, 4, 4, 9], [6, 6, 5, 2.4, 2.4, 6], [-7, 3, 4, 3, 1.4, 4], [0, -8, 3, 9, 2, 1.2], [8, -3, -4, 3, 6, 1.4], [-8, -2, -4, 3, 6, 1.1]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(i, i * .97, i * .92), side: THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } return s; }
function init() {
  const X = window.__X3D, at = X ? X.renderer.domElement.parentElement : document.querySelector('#stage') || document.querySelector('.stage'); if (getComputedStyle(at).position === 'static') at.style.position = 'relative';
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); host = document.createElement('div'); host.id = 's3b'; at.appendChild(host); home = at;
  R = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.localClippingEnabled = true; host.appendChild(R.domElement);
  host.insertAdjacentHTML('beforeend', '<div class="lay"><svg aria-hidden="true"></svg><div class="bx"></div><div class="br" role="status" aria-live="off"><span class="sy"></span><span class="nums" style="display:contents"></span><button type="button" class="rp">↻ Replay</button></div></div><div class="ld" hidden>Loading the 3D patient…</div>');
  lay = host.querySelector('.lay'); bar = host.querySelector('.br'); bar.querySelector('.rp').onclick = () => window.CaseWalk.replay();
  scene = new THREE.Scene(); scene.background = new THREE.Color('#0b1116'); body = new THREE.Group(); FX = new THREE.Group(); scene.add(body, FX); api.kit.FX = FX;
  cam = new THREE.PerspectiveCamera(30, 1, .5, 900); keyL = new THREE.DirectionalLight('#fff4e6', 1.7); scene.add(keyL, keyL.target, new THREE.HemisphereLight('#fff4ee', '#2a1d1b', .7)); const rim = new THREE.DirectionalLight('#bcd4ff', .7); rim.position.set(-60, 160, -120); scene.add(rim);
  { const g = new THREE.PMREMGenerator(R); scene.environment = g.fromScene(studio(), .03).texture; g.dispose(); } TG.uDeep.value = 1e4; TG.uBeat.value = 1; TG.uHn.value = 0;
  try { tune(R, () => {}); } catch (e) {} ctl = new OrbitControls(cam, R.domElement); ctl.enableDamping = true; ctl.dampingFactor = .12; ctl.minDistance = 4; ctl.maxDistance = 520; ctl.enableZoom = true; ctl.addEventListener('start', () => { st.free = true; st.cam = null; });
  for (const e of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'click', 'dblclick', 'touchstart', 'touchmove']) host.addEventListener(e, x => x.stopPropagation(), {passive: true});
  new ResizeObserver(() => { size(); }).observe(host);
}
let W = 0, H = 0;
function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (st.on) { st.f = rect(); if (!st.free && st.act) aim(st.act.view, 0); } }
// the part of the picture that is free: above the caption bar, beside or above the Step by step window where that lies over it
function rect() {
  const c = host.getBoundingClientRect(), p = document.getElementById('cwpan'), f = {l: 0, r: W, t: 0, b: H}; const k = c.width ? W / c.width : 1;
  if (p && p.classList.contains('on')) { const q = p.getBoundingClientRect(), ox = Math.min(q.right, c.right) - Math.max(q.left, c.left), oy = Math.min(q.bottom, c.bottom) - Math.max(q.top, c.top); if (ox > 20 && oy > 20) { if (ox > c.width * .6) { if (q.top > c.top + c.height * .3) f.b = (q.top - c.top) * k; else if (q.bottom < c.bottom - c.height * .3) f.t = (q.bottom - c.top) * k; } else if (q.left > c.left + c.width * .35) f.r = (q.left - c.left) * k; else if (q.right < c.right - c.width * .35) f.l = (q.right - c.left) * k; } }
  if (c.bottom > innerHeight && innerHeight - c.top > 200) f.b = Math.min(f.b, (innerHeight - c.top) * k);
  bar.style.maxWidth = Math.min(f.r - f.l - 12, 540) + 'px'; f.bar = f.b - bar.offsetHeight - 6; f.b = f.bar - 4; f.w = f.r - f.l; f.h = f.b - f.t; return f;
}
const lead = () => phone() ? 0 : Math.min(150, st.f.w * .17);
function aim(v, dur = 1.5) {
  const f = st.f, tg = v.tg.isVector3 ? v.tg : v3(...v.tg), t = Math.tan(cam.fov * Math.PI / 360), hw = v.hw || v.half * .8, d = Math.max(v.half * H / f.h, hw * H / Math.max(120, f.w - 2 * lead())) / t, dir = v3(Math.sin(v.ph) * Math.sin(v.th), Math.cos(v.ph), Math.sin(v.ph) * Math.cos(v.th));
  cam.setViewOffset(W, H, W / 2 - (f.l + f.r) / 2, H / 2 - (f.t + f.b) / 2, W, H); const to = {p: tg.clone().addScaledVector(dir, d), t: tg.clone()};
  if (!dur || !st.seen) { cam.position.copy(to.p); ctl.target.copy(to.t); st.cam = null; st.seen = true; } else st.cam = {k: 0, dur, p0: cam.position.clone(), t0: ctl.target.clone(), to};
}
function camTick(dt) { const c = st.cam; if (c) { c.k = Math.min(1, c.k + dt / c.dur); const e = ez(c.k), t = c.t0.clone().lerp(c.to.t, e), a = c.p0.clone().sub(c.t0), b = c.to.p.clone().sub(c.to.t), ra = a.length(), rb = b.length(); a.normalize(); b.normalize(); if (a.dot(b) < -.9) a.x += .2; const d = a.lerp(b, e).normalize(); cam.position.copy(t).addScaledVector(d, ra * Math.pow(rb / ra, e)); ctl.target.copy(t); if (c.k >= 1) st.cam = null; } ctl.update(); keyL.position.copy(cam.position).add(v3(12, 30, 8)); keyL.target.position.copy(ctl.target); }

// which parts show, and how solid
const want = v => { const o = {}; for (const w of (v.on || 'skin:.15').split(/\s+/).filter(Boolean)) { const [k, a] = w.split(':'); for (const q of ALIAS[k] || [k]) o[q] = a == null ? 1 : +a; } return o; };
const packsOf = v => [...new Set(Object.keys(want(v)).map(k => { if (!GR[k]) throw new Error('unknown body part ' + k); return GR[k][0]; }))];
let show = {};
function look(v) { show = want(v); for (const k in show) group(k); for (const k in MESH) MESH[k].to = show[k] || 0; }
function fade(dt) { for (const k in MESH) { const m = MESH[k], to = m.to || 0; m.o = Math.abs(m.o - to) < .01 ? to : m.o + (to - m.o) * Math.min(1, dt * 4); m.g.visible = m.o > .012; const tr = m.o < .985, M = m.m; if (M.transparent !== tr) { M.transparent = tr; M.depthWrite = !tr; M.needsUpdate = true; } M.opacity = m.o; for (const c of m.g.children) if (!c.userData.pre) c.renderOrder = tr ? (k === 'skin' ? 60 : 20) : 0; if (m.pre) m.pre.forEach(c => { c.visible = tr && m.o > .4; }); } }
const HIL = {lungR: v3(-1.6, 129.7, 8.4), lungL: v3(1.8, 129.9, 8.3)}, BLUE = new THREE.Color('#5b4a63');
const breath = (rr, t) => { if (!rr) return 0; const u = ((t * rr / 60) % 1 + 1) % 1; return u < .38 ? ez(u / .38) : ez(1 - (u - .38) / .52); };
function flesh(b, lt) {
  const x = breath(b.rr ?? 14, lt), a = b.amp ?? 1;
  for (const [i, k] of ['lungR', 'lungL'].entries()) { const m = MESH[k]; if (!m) continue; const c = b.col ? cl(b.col[i]) : 0, am = (i ? b.ampL : b.ampR) ?? a, s = (1 + .045 * am * x) * (1 - .5 * c) * (1 + .06 * (b.over ? b.over[i] : 0)), h = HIL[k]; m.g.scale.set(s * (1 - .12 * c), s * (1 + .03 * am * x), s); m.g.position.set(h.x * (1 - m.g.scale.x) + (b.shift || 0) * .8, h.y * (1 - m.g.scale.y), h.z * (1 - m.g.scale.z)); const bl = Math.max(c * .85, b.blue ? cl(b.blue[i]) : 0); if (m.m.userData.c1) { m.m.userData.c1.copy(m.m.userData.k1).lerp(BLUE, bl * .85); m.m.userData.c2.copy(m.m.userData.k2).lerp(BLUE, bl); } }
  for (const k of ['heart', 'airway', 'pa', 'pv', 'veins', 'arts', 'eso']) if (MESH[k]) MESH[k].g.position.x = (b.shift || 0) * (k === 'heart' ? 1 : k === 'airway' ? .5 : .6);
  for (const k of ['diaph', 'dia2']) if (MESH[k]) MESH[k].g.position.y = -.9 * a * x * (b.diaph ?? 1); if (MESH.skin) { const s = 1 + .006 * a * x; MESH.skin.g.scale.set(1, 1, s); MESH.skin.g.position.z = 9 * (1 - s); const M = MESH.skin.m.userData; if (M.c1) { const c = b.skinc ? new THREE.Color(b.skinc) : null, k = b.skink || 0; M.c1.copy(M.k1); M.c2.copy(M.k2); if (c && k) { M.c1.lerp(c, k); M.c2.lerp(c, k); } } }
  if (MESH.stomach) { const s = 1 + .32 * (b.belly || 0), p = v3(4.3, 112, 13.8); MESH.stomach.g.scale.setScalar(s); MESH.stomach.g.position.copy(p).multiplyScalar(1 - s); }
}

// ---------------------------------------------------------------- names beside the picture, joined to their point
const NS = 'http://www.w3.org/2000/svg', pj = v3(0, 0, 0), scr = p => { pj.copy(p).project(cam); return [(pj.x + 1) / 2 * W, (1 - pj.y) / 2 * H, pj.z]; };
function mkLabels(a) { const bx = lay.querySelector('.bx'), sv = lay.querySelector('svg'); bx.innerHTML = ''; sv.innerHTML = '';
  a._l = (a.labels || []).slice(0, phone() ? 5 : 12).map(l => { const d = document.createElement('div'), b = document.createElement('b'), col = l.key ? '#ff9a6a' : l.good ? '#6fe0a4' : '#a9c6d6'; d.className = 's3l' + (l.key ? ' key' : l.good ? ' good' : ''); b.textContent = l.title || l.n; d.appendChild(b); if (l.t) { const s = document.createElement('span'); s.textContent = l.t; d.appendChild(s); } bx.appendChild(d); const c = document.createElementNS(NS, 'path'), o = document.createElementNS(NS, 'circle'); c.setAttribute('fill', 'none'); c.setAttribute('stroke', col); c.setAttribute('stroke-width', '1.6'); o.setAttribute('r', '3.4'); o.setAttribute('fill', col); sv.append(c, o); return {l, d, c, o}; }); }
function drawLabels(a, lt, dt) {
  const f = st.f, C = [[], []], mid = (f.l + f.r) / 2, mv = st.cam && st.cam.k < .8;
  for (const x of a._l) { const p = x.l.p(), on = !!p && !mv && lt >= (x.l.at || .9) && (x.l.until == null || lt < x.l.until); if (p) x.s = scr(p); const vis = on && x.s[2] < 1 && x.s[0] > f.l - 6 && x.s[0] < f.r + 6 && x.s[1] > f.t - 4 && x.s[1] < f.b + 4; x.vis = vis; for (const q of [x.d, x.c, x.o]) q.style.opacity = vis ? 1 : 0; if (!p) continue; if (x.side == null || (!vis && !mv)) x.side = x.s[0] < mid ? 0 : 1; if (vis) C[x.side].push(x); }
  { const [A, B] = C, big = A.length > B.length + 2 ? 0 : B.length > A.length + 2 ? 1 : -1; if (big >= 0) { const s = C[big].sort((p, q) => Math.abs(p.s[0] - mid) - Math.abs(q.s[0] - mid)).shift(); s.side = 1 - big; s.y = null; C[1 - big].push(s); } }
  C.forEach((col, right) => { if (!col.length) return; col.sort((p, q) => p.s[1] - q.s[1]); const ed = right ? Math.max(...col.map(x => x.s[0])) : Math.min(...col.map(x => x.s[0])), room = (right ? f.r - ed : ed - f.l) - 26, mw = Math.max(phone() ? 92 : 112, Math.min(phone() ? f.w * .44 : 190, Math.floor(room / 10) * 10)); for (const x of col) if (x.mw !== mw) { x.mw = mw; x.d.style.maxWidth = mw + 'px'; }
    const h = col.map(x => x.d.offsetHeight + 7), ys = []; let y = f.t + (right && phone() ? 54 : 8); /* clear of the home button */ col.forEach((x, i) => { ys[i] = Math.max(y, x.s[1] - h[i] / 2); y = ys[i] + h[i]; }); let lim = f.b; for (let i = col.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], lim - h[i]); lim = ys[i]; }
    col.forEach((x, i) => { const w = x.d.offsetWidth, X = right ? f.r - w - 8 : f.l + 8, Y = Math.max(f.t + 4, ys[i]); x.y = x.y == null ? Y : x.y + (Y - x.y) * Math.min(1, dt * 7); x.d.style.transform = `translate(${X}px,${x.y}px)`; const ex = right ? X : X + w, ey = x.y + h[i] / 2 - 3; x.c.setAttribute('d', `M${ex} ${ey}L${ex + (right ? -12 : 12)} ${ey}L${x.s[0]} ${x.s[1]}`); x.o.setAttribute('cx', x.s[0]); x.o.setAttribute('cy', x.s[1]); }); });
  bar.style.transform = `translate(${f.l + (f.w - bar.offsetWidth) / 2}px,${f.bar}px)`;
}
let lastBar = '';
function strip(a, say, lt) { const n = a.nums ? a.nums(lt) || [] : [], h = say + '|' + n.map(x => x.join()).join(); if (h === lastBar) return; lastBar = h; bar.querySelector('.sy').textContent = say; bar.querySelector('.nums').innerHTML = n.map(x => `<span class="n${x[2] ? ' bad' : ''}">${x[0]} <b>${x[1]}</b></span>`).join(''); const b = bar.offsetHeight; if (b !== st.barH) { st.barH = b; st.f = rect(); if (!st.free && st.act && !st.cam) aim(st.act.view, .6); } }

// ---------------------------------------------------------------- running
const clearFx = () => { for (const o of [...FX.children]) { FX.remove(o); o.traverse(q => { q.geometry && q.geometry.dispose(); q.material && q.material.dispose && q.material.dispose(); }); } };
let hold = null;   // the simulator's own picture rests while this one covers it
function pause(on) { const X = window.__X3D; if (!X) return; if (on && !hold) { hold = X.renderer.render; X.renderer.render = () => {}; } else if (!on && hold) { X.renderer.render = hold; hold = null; } }
async function demo(a) {
  if (!R) init(); const tok = ++st.tok, need = packsOf(a.view), first = need.some(p => !PACK[p] || !PACK[p].got); host.style.display = 'block'; pause(true); document.body.classList.add('s3bon'); if (first) { host.querySelector('.ld').hidden = false; lay.style.visibility = 'hidden'; st.on = false; try { await packs(need); } catch (e) { console.warn('3D patient', e); host.querySelector('.ld').textContent = 'The 3D patient could not be loaded. The picture and the text still work.'; return; } if (tok !== st.tok) return; host.querySelector('.ld').hidden = true; lay.style.visibility = ''; }
  if (!W || !H) size(); clearFx(); look(a.view); Object.assign(st, {on: true, demo: true, act: a, free: false, t0: performance.now(), barH: 0}); lastBar = ''; st.fx = a.fx ? a.fx() : []; mkLabels(a); strip(a, a.segs[0].say, 0); st.f = rect(); aim(a.view, 1.5); loop();
  if (first && window.CaseWalk && window.CaseWalk.lt > .8) window.CaseWalk.replay();   // the picture waited for the body: start both together
}
function stop() { st.tok++; if (!host) return; st.on = false; st.demo = false; st.act = null; st.seen = false; clearFx(); host.style.display = 'none'; pause(false); document.body.classList.remove('s3bon'); cancelAnimationFrame(raf); raf = 0; }
let raf = 0, pv = 0;
function loop() { if (raf) return; pv = performance.now(); const fr = () => { raf = 0; if (!st.on) return; raf = requestAnimationFrame(fr); const now = performance.now(), dt = Math.min(.25, (now - pv) / 1000); pv = now; seat(); if (document.hidden || !host.offsetParent) return; const a = st.act, lt = (now - st.t0) / 1000; let t = 0, say = ''; for (const s of a.segs) { say = s.say; t += s.d; if (lt < t) break; }
  try { TG.uTime.value = now / 1000; const b = a.mass ? a.mass(lt) || {} : {}; api.state = b; flesh(b, lt); fade(dt); for (const f of st.fx) f(lt, dt); camTick(dt); cam.updateMatrixWorld(); strip(a, say, lt); drawLabels(a, lt, dt); R.render(scene, cam); } catch (e) { if (window.__s3dbg) window.__s3dbg.push(String(e && e.stack || e).slice(0, 300)); else console.warn('stage3d', e); } }; raf = requestAnimationFrame(fr); }

function lumpGeo(r, sd) { const g = new THREE.IcosahedronGeometry(r, 5), a = g.attributes.position, p = v3(0, 0, 0), N = []; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); const n = p.clone().normalize(), k = 1 + .14 * Math.sin(n.x * 5 + sd) * Math.cos(n.y * 6 + sd) + .07 * Math.sin(n.z * 13 + n.x * 9); a.setXYZ(i, p.x * k, p.y * k, p.z * k); N.push(n.x, n.y, n.z); } g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; }
const api = window.STAGE3D = {body: true, demo, stop, st, lines: null, state: {}, breath, get on() { return st.on; }, preload: list => packs(list), loadLines: async () => { if (!LINES) LINES = J('lines.json'); return api.lines = await LINES; },
  kit: {FX: null, V: null, lumpGeo, scr, tissue, br: lt => breath(api.state.rr ?? 14, lt), line: id => (api.lines.v[id] || api.lines.n[id]).p.map(p => v3(...p)), lineR: id => (api.lines.v[id] || api.lines.n[id]).r, part: k => MESH[k]},
  get cam() { return cam; }, get ctl() { return ctl; }};
