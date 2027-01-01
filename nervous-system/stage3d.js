// The case on the real body. For every case it builds the actual problem (disc, clot, tumor, swollen nerve, dying tract ...) at the
// real place, lights up the nerves and muscles that suffer, adds a magnified view (stagemag.js) and acts out each step of the player.
// stagecases.js says which builders (OB) a case uses. L = how far the disease has gone, T = how far treatment has gone, D = L * (1 - T).
import * as C from './core.js?v=977';
import {V, TAU, cl, ez, mix, rng, noise, mat, mesh, blobGeo, curve, tubeGeo, tube, rgb, many, glow, glowTex, drop} from './stagekit.js?v=977';
import {MAG} from './stagemag.js?v=977';
import {STAGE, ACT} from './stagecases.js?v=977';
import {OB, spine, setVessels, vbY, vName, cz, part} from './stageobj.js?v=1191';
import {OV} from './stageact.js?v=1191';
import {MUSC, CRANIAL} from './data.js?v=977';
import {keyItems, nerveWord} from './stagekey.js?v=977';
const {THREE, S} = C;
let APP = null, H = {}, ST = null, VES = null, hold = false;
const $ = s => document.querySelector(s);
const div = (id, html = '') => { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; $('#stage').append(e); } if (html) e.innerHTML = html; return e; };
export const active = () => !!ST;
export const state = () => ST;

// ---------------- looks: lit nerves, quiet nerves, glass bone, see-through cord ----------------
const HU = {uK:{value:1}, uMode:{value:0}, uTime:{value:0}, uInf:{value:0.1}, uSig:{value:1}, uFire:{value:0}};
const M = {};
function looks() {
  if (M.hero) return;
  M.hero = new THREE.MeshPhysicalMaterial({vertexColors:true, roughness:0.4, clearcoat:0.5});
  M.hero.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, HU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uInf; varying float vAl, vWy;').replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uInf * (uv.y > 1.5 ? 0.22 : 1.0); vAl = uv.x; vWy = position.y;');
    // vertex color = the fully diseased nerve. Sick colors have little green, healthy ones a lot, so K can blend from healthy to sick
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK, uMode, uTime, uSig, uFire; varying float vAl, vWy; float vSick;')
      .replace('#include <color_fragment>', `float sk = 1.0 - smoothstep(0.6, 0.7, vColor.g); float kk = uK;
        if (uMode > 0.5 && uMode < 1.5) kk = 1.0 - smoothstep(-12.0, 12.0, vWy - (uK * 200.0 - 14.0));
        if (uMode > 1.5) kk = smoothstep(-12.0, 12.0, vWy - (182.0 - uK * 200.0));
        vSick = sk * kk; diffuseColor.rgb = mix(sk > 0.5 ? vec3(1.0, 0.76, 0.2) : vColor.rgb, vColor.rgb, vSick);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float bd = pow(0.5 + 0.5 * cos(6.2832 * (vAl * 2.0 - uTime * 0.55)), 26.0); float fr = pow(0.5 + 0.5 * cos(6.2832 * (vAl * 7.0 - uTime * 2.6)), 8.0);
        totalEmissiveRadiance += diffuseColor.rgb * 0.22 + vec3(0.3, 0.85, 1.0) * bd * uSig * (1.0 - vSick) * 0.9 + vec3(1.0, 0.35, 0.1) * fr * uFire * vSick;`);
  };
  M.hero.customProgramCacheKey = () => 'ns-hero';
  M.dim = new THREE.MeshStandardMaterial({vertexColors:true, color:0x9a917c, roughness:0.7, transparent:true, opacity:0.5});
  M.root = new THREE.MeshPhysicalMaterial({vertexColors:true, color:0xe8dcc0, roughness:0.4, clearcoat:0.5});
  M.bone = new THREE.MeshStandardMaterial({color:0x6a6962, roughness:0.85});
  M.cord = new THREE.MeshPhysicalMaterial({vertexColors:true, roughness:0.35, clearcoat:0.5, transparent:true, opacity:0.5, depthWrite:false});
  const glass = (c, lo, hi) => new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.FrontSide, uniforms:{c:{value:new THREE.Color(c)}, lo:{value:lo}, hi:{value:hi}},
    vertexShader:'varying vec3 vN, vP; void main(){ vN = normalMatrix * normal; vec4 q = modelViewMatrix * vec4(position, 1.0); vP = q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader:'uniform vec3 c; uniform float lo, hi; varying vec3 vN, vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vP))); gl_FragColor = vec4(c * (0.45 + 0.55 * f), mix(lo, hi, f * f)); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  M.stem = glass(0xf0cabd, 0.28, 0.85); M.glass = glass(0xcfe0ea, 0.05, 0.42); M.brainGlass = glass(0xf0a9b4, 0.05, 0.4); M.faint = glass(0xbfd0da, 0.02, 0.2);
}
const saved = new Map();   // mesh -> its own material, put back when the stage closes
const wear = (m, x) => { if (!m) return; if (!saved.has(m)) saved.set(m, {mt:m.material, ro:m.renderOrder}); m.material = x || saved.get(m).mt; };
const moved = new Map();   // mesh -> nothing yet; meshes that a builder shifts go back to 0
export const shift = (m, x, y, z) => { moved.set(m, 1); m.position.set(x, y, z); };

// ---------------- who is weak ----------------
const MRC = [0x2a2f3a, 0x4a5a78, 0x9b6bd6, 0xd9c23a, 0xe08a2c];
const mOwn = new THREE.Color(0x8e3b32), mCol = new THREE.Color();
function weakList() {
  const out = []; for (const p of S.parts) if (p.c === 'muscle') { const o = APP.st.motor[p.base]; if (!o) continue; const g = p.side === 'M' ? Math.min(o.R, o.L) : o[p.side]; if (g < 5) out.push({p, g}); } return out;
}
export const isHead = c => c.view === 'head';
const SPN = /^(disc|sten|hw|epi|leak|discitis|burst|cord|ant|stab|syrinx|vmet|fist|opll|pannus|tb|asfx|slip|epend|roots|root1|lepto|plate)$/;

// ---------------- open a case ----------------
export function start(app, c, hooks, opts = {}) {
  APP = app; H = hooks; stop(true); looks();
  if (!VES) { if (!VES0) VES0 = fetch('stagevess.json?v=800').then(r => r.json()).then(j => { VES = j; setVessels(j); }).catch(() => { VES = {}; setVessels({}); }); VES0.then(() => { if (APP.case === c && !ST) start(app, c, hooks, opts); }); return; }
  const def = c.cbstage ? {...STAGE[c.id], ...c.cbstage} : STAGE[c.id];   // cbstage: a built case (buildkit.js) rewords the line if (!def) return;
  const {root} = C.get(), g = new THREE.Group(); root.add(g);
  const reg = def.o.some(o => SPN.test(o[0])) && !isHead(c) && c.id !== 'x4_lepto' || c.id === 'x4_lepto' ? 'spine' : def.o.some(o => o[0] === 'tract') && !isHead(c) && !def.o.some(o => o[0] === 'horn') || c.les.some(l => l.type === 'brain') && !/^(uncal|dejer|mg_mg|weber)$/.test(c.id) && !def.o.some(o => o[0] === 'bs') ? 'brain' : isHead(c) && !/^(mg|x5_mg|tick|botulism|op)$/.test(c.id) || def.o.some(o => o[0] === 'cnv' || o[0] === 'bs') ? 'head' : 'limb';
  ST = {c, def, g, reg, obs:[], labs:[], L:1, T:0, L0:1, L1:1, T0:0, T1:0, ph:0, dur:0.01, t:0, phase:'open', weak:weakList(), ov:null, side:c.side, sg:c.side === 'L' ? 1 : -1, clip:null, mode:0, fire:0, sig:1, heroAll:false, extra:new Set(), hidden:new Set(), wide:null, focus:null, sway:0, painted:false};
  const cx = {c, ST, g, side:c.side, s:ST.sg, st:APP.st, C, S, M, shift, wear, hero:k => ST.extra.add(k), cap:cap1};
  for (const o of def.o) { try { const r = OB[o[0]](cx, ...o.slice(1)); for (const x of [].concat(r || [])) { ST.obs.push(x); if (x.f && !ST.focus) ST.focus = {p:x.f, R:x.R || 4, d:x.d}; } } catch (e) { console.warn('stage', c.id, o[0], e); } }
  if (reg === 'spine') { const y = ST.focus ? ST.focus.p.y : vbY('L4'); ST.focus = {p:V(0, y, cz(y)), R:ST.focus?.R || 5.5, d:ST.focus?.d}; const s = spine(cx, y); s && ST.obs.push(s); }
  if (!ST.focus) ST.focus = guess();
  ST.clear = clearDir(ST.focus);
  paint(); vis(); magnify(def, c); dom();
  opts.ready && opts.ready(); if (!opts.noView) go(opts.wide ? 'wide' : 'focus', opts.ms ?? 900); else inset();
}
let VES0 = null;
export function preload() { if (!VES0) VES0 = fetch('stagevess.json?v=800').then(r => r.json()).then(j => { VES = j; setVessels(j); }).catch(() => { VES = {}; setVessels({}); }); }
function guess() {
  const w = ST.weak.filter(x => x.g < 4).slice(0, 80), b = new THREE.Box3(); for (const x of w) b.union(x.p.geo.boundingBox);
  if (b.isEmpty()) b.set(V(-20, 60, 0), V(20, 160, 10)); return {p:b.getCenter(V(0, 0, 0)), R:Math.min(80, b.getSize(V(0, 0, 0)).length() / 2.2), body:1};
}
// the direction with the fewest bones between the eye and the problem
function clearDir(f) {
  const s = ST.sg, dd = ST.def.d; if (dd) return V(dd[0] * s, dd[1], dd[2]).normalize(); if (f.d) return V(...f.d).normalize();
  if (ST.reg === 'spine') return V(s * 0.62, 0.22, -1).normalize();
  if (ST.reg === 'head') return V(s * 0.8, 0.16, 0.62).normalize(); if (ST.reg === 'brain') return V(-s * 0.5, 0.22, 0.85).normalize(); if (f.body) return V(s * 0.2, 0.04, 1).normalize();
  const rc = new THREE.Raycaster(); rc.far = 40; const bones = S.meshes.filter(m => m.userData.part.layer === 'bone' && m.geometry.boundingBox.distanceToPoint(f.p) < 14); let best = null, bs = -1e9;
  for (const [x, y, z, w] of [[.2, .1, 1, .5], [.75, .1, .7, .4], [-.55, .1, .85, .1], [1, .1, .1, .2], [.7, .1, -.75, .2], [.15, .1, -1, .2], [-.6, .1, -.8, 0], [-1, .1, .1, -.2]]) {
    const d = V(x * s, y, z).normalize(); let n = 0; for (const [a, b] of [[0, 0], [.8, 0], [-.8, 0], [0, .8], [0, -.8]]) { rc.set(f.p.clone().add(V(a * .5, b, a * .5)).addScaledVector(d, 0.25), d); n += rc.intersectObjects(bones, false).length ? 1 : 0; }
    if (w - n * .6 > bs) { bs = w - n * .6; best = d; }
  } return best;
}

// ---------------- paint and show ----------------
const SLATE = [0.36, 0.42, 0.56];
function paint() {
  // nerves whose muscles do not get their orders any more turn slate, even when the nerve itself is whole
  const worst = {}; for (const {p, g} of ST.weak) { const m = MUSC[p.base]; if (!m) continue; for (const s of p.side === 'M' ? ['R', 'L'] : [p.side]) { const k = m.n + '_' + s; worst[k] = Math.min(worst[k] ?? 5, g); } }
  const central = APP.st.cordVis || ST.c.les.some(l => ['brain', 'pat', 'mnd', 'nmj'].includes(l.type)); C.highlight([]);
  if (central) for (const [k, g] of Object.entries(worst)) { const ob = S.nerves[k]; if (ob && !ob.state && g < 5) C.setNerveState(k, [{from:0, to:1, col:SLATE}]); }
  for (const o of ST.obs) o.paint && o.paint();
  for (const ob of S.nerveList) { const on = ob.state || ST.heroAll && ['nerve', 'plexus', 'root', 'spinal', 'cranial'].includes(ob.d.g) || ST.extra.has(ob.d.k) || (ST.c.hl || []).includes(ob.d.k); wear(ob.mesh, on ? M.hero : ST.reg === 'spine' ? M.root : M.dim); ob.hero = on; }
  if (ST.reg === 'spine' || ST.seeCord) wear(S.cord, M.cord);
}
S.stageVis = () => { if (ST && !hold) vis(true); };
function vis(inner) {
  if (!inner) { hold = true; C.applyLayers(); hold = false; }
  const R = ST.reg, ph = ST.phase, body = R === 'limb' && ST.focus.body, close = ST.at !== 'wide', skullOff = R === 'brain' || R === 'head';
  for (const m of S.meshes) { const p = m.userData.part; let x = saved.get(m)?.mt || null, v = m.visible;
    if (p.layer === 'bone' && skullOff && m.geometry.boundingBox.min.y > 140 && !/vertebra|atlas|axis/i.test(p.name)) { x = R === 'brain' ? M.faint : M.glass; }
    else if (p.layer === 'brain' && skullOff) { if (/gyr|wm/.test(p.c) || p.name === 'Corpus callosum') { x = M.brainGlass; if (R === 'head' && close && !ST.showBrain) v = false; } else if (p.c === 'cbl') x = M.brainGlass; else if (p.c === 'bs' && ST.showStemGlass) x = M.stem; else if (p.c === 'deep' && R === 'head') { v = v && !!ST.seeDeep; x = M.brainGlass; } else if (p.c === 'vent' || p.c === 'chor') v = R === 'brain' || !!ST.showVent; }
    else if (p.layer === 'brain' && R !== 'spine') { if (body && p.c === 'gyr') x = null; }
    if (p.layer === 'bone' && (body || !close && R !== 'spine') && !skullOff) x = M.bone;
    if (ST.cutv && /^(skin|muscle|bone|brain)$/.test(p.layer)) { v = true; x = saved.get(m)?.mt || m.material; }   // a real cut: everything solid, so the cut face shows skin, fat, muscle and bone
    if (ST.solid?.has(p)) x = saved.get(m)?.mt || m.material;
    if (ST.xray?.has(p)) x = M.glass;
    if (ST.hidden.has(p)) v = false;
    if (x && x !== m.material) wear(m, x === saved.get(m)?.mt ? null : x);
    m.visible = v; }
  // around the problem only the nerves that belong to the story stay
  for (const ob of S.nerveList) if (!ob.hero && !S.nerveAll) { const g = ob.d.g, keep = R === 'spine' ? /^(root|spinal)$/.test(g) : R === 'head' ? g === 'cranial' && !ob.d.x3 && !ob.d.x2 : R === 'brain' || body ? false : /^(nerve|plexus|root|spinal)$/.test(g) && ob.d.r > 0.07; if (!keep) { ob.mesh.visible = false; if (ob.drg) ob.drg.visible = false; } }
  // muscles that matter
  const show = ST.showM || (ST.weak.length <= 60 || ['organ', 'find', 'wide', 'after'].includes(ph) ? ST.weak.map(w => w.p) : []);
  const op = close ? 0.3 : 0.95;
  for (const p of S.parts) if (p.c === 'muscle') { const on = !!ST.cutv || show.includes(p) || ST.mus?.has(p); if (!on) { if (!S.layer.muscle) p.mesh.visible = false; continue; } p.mesh.visible = !!ST.cutv || !(R === 'spine' && ST.at !== 'wide'); const mt = p.mesh.material; if (!mt.userData.s3) mt.userData.s3 = {o:mt.opacity, t:mt.transparent}; const k = ST.cutv ? 1 : p.name === 'Diaphragm' ? 0.8 : ST.mus?.has(p) ? 0.85 : op; if (mt.transparent !== k < 1) { mt.transparent = k < 1; mt.needsUpdate = true; } mt.opacity = k; mt.depthWrite = k > 0.7; }
  ST.shown = show;
  if (ST.cutv) { if (ST.clipOn !== 'cut') { ST.clipOn = 'cut'; C.setCut(true, ST.cutv.n, ST.cutv.d); clipMore(true); } }
  else if (ST.clipOn === 'cut') { ST.clipOn = false; C.setCut(false); clipMore(false); }
  if (ST.clip && !ST.cutv) { const on = ST.at === 'focus' || ST.at === 'act' && ST.ov?.cam?.p.distanceTo(ST.focus.p) < 18;   // no cut when the step looks at another part of the body
    if (on !== ST.clipOn) { ST.clipOn = on; C.setCut(on, ST.clip.n, ST.clip.d); } }
}
// ---------------- a real cut through the body at the problem ----------------
// Where the knife goes: across a limb or the trunk at the level of the problem, from ear to ear through the head, front to back through the trunk when the
// whole body is sick. core.js clips the body and cutcap.js paints the cut faces; here the nerves and the lesion are cut by the same plane.
window.__CUTCAP ||= {empty:1};   // no lungs or bowel in this model: cutcap.js hatches their space instead of filling it with fat
const CPL = new THREE.Plane();
function cutSpec() {
  const f = ST.focus.p, s = ST.sg, R = ST.reg;
  if (R === 'head' || R === 'brain') return {ax:'z', at:f.z, n:V(0, 0, -1), d:f.z, p:V(f.x * 0.5, f.y, f.z), R:11, dir:V(s * 0.25, 0.12, 1).normalize(), w:'from ear to ear through the head, seen from the front'};
  if (ST.focus.body || ST.focus.R > 30) return {ax:'z', at:6, n:V(0, 0, -1), d:6, p:V(0, 112, 6), R:48, dir:V(s * 0.15, 0.05, 1).normalize(), w:'from side to side through the trunk, seen from the front'};
  if (R === 'spine') return {ax:'y', at:f.y, n:V(0, -1, 0), d:f.y, p:V(0, f.y, f.z + 3), R:f.y > 138 ? 9 : 16, dir:V(s * 0.2, 0.8, -0.55).normalize(), w:`across the body at the ${vName(f.y)} level, seen from above and behind`};
  return {ax:'y', at:f.y, n:V(0, -1, 0), d:f.y, p:f.clone(), R:Math.max(6, Math.min(11, ST.focus.R * 1.8)), dir:V(s * 0.25, 0.8, 0.55).normalize(), w:'across the limb at the problem, seen from above'};
}
function clipMore(on) {
  if (on) CPL.set(ST.cutv.n, ST.cutv.d); const pl = on ? [CPL] : [];
  for (const m of [M.hero, M.dim, M.root, M.cord, C.MAT.nerve, C.MAT.cord, C.MAT.drg]) if (m) m.clippingPlanes = pl;
  ST.g.traverse(q => { const m = q.material; if (!m || q.isSprite) return; if (m.uniforms) { if (on) { q.userData.cv = q.visible; q.visible = false; } else if ('cv' in q.userData) { q.visible = q.userData.cv; delete q.userData.cv; } return; }   // light lines cannot be cut: they wait
    if (on) { if (!('sd' in m.userData)) m.userData.sd = m.side; m.side = THREE.DoubleSide; } else if ('sd' in m.userData) { m.side = m.userData.sd; delete m.userData.sd; } m.clippingPlanes = pl; m.needsUpdate = true; });
}
// names on the cut face: the muscles and bones the knife went through, nearest the problem first
function cutLabs() {
  const cv = ST.cutv; if (cv.labs) return cv.labs; const i = cv.ax === 'y' ? 1 : 2, cand = [];
  for (const p of S.parts) { if (!/^(muscle|bone)$/.test(p.layer) || !p.mesh.visible) continue; const b = p.geo.boundingBox; if (!b || b.min.getComponent(i) > cv.at - 0.3 || b.max.getComponent(i) < cv.at + 0.3) continue;
    const a = p.geo.attributes.position.array; let x = 0, y = 0, z = 0, n = 0; for (let j = 0; j < a.length; j += 3) if (Math.abs(a[j + i] - cv.at) < 0.7) { x += a[j]; y += a[j + 1]; z += a[j + 2]; n++; } if (n < 4) continue;
    const c = V(x / n, y / n, z / n); c.setComponent(i, cv.at); const d = c.distanceTo(cv.p); if (d < cv.R * 1.05) cand.push({p, c, d, n}); }
  cand.sort((a, b) => a.d - b.d); const out = [], seen = new Set(); let nb = 0, nm = 0;
  for (const q of cand) { const bone = q.p.layer === 'bone', t = cap1(bone ? q.p.name.replace(/^(Right|Left) /, '') : muscle(q.p.base || q.p.name)); if (seen.has(t) || (bone ? nb >= 2 : nm >= 4)) continue; seen.add(t); bone ? nb++ : nm++; out.push({p:q.c, t, c:bone ? '' : 'cu'}); }
  return cv.labs = out;
}
function tintMuscles(D) {
  if (S.stageMap) return; for (const {p, g} of ST.weak) { if (!p.mesh.visible) continue; const tgt = ST.musCol ? ST.musCol(p, D) : MRC[Math.max(0, Math.min(4, Math.floor(g)))]; mCol.setHex(tgt); p.mesh.material.color.copy(mOwn).lerp(mCol, ST.musCol ? D : ST.at === 'focus' && !ST.focus.body ? 0 : ez(localK(p.geo.boundingBox, D))); }
}
const localK = (b, D) => { const y = (b.min.y + b.max.y) / 2; return ST.mode === 1 ? cl((D * 200 - 14 - y) / 24 + 0.5) : ST.mode === 2 ? cl((y - (182 - D * 200)) / 24 + 0.5) : D; };

// ---------------- the magnified window ----------------
const IN = {scene:null, cam:null, mag:null, on:true, r:null, big:false};
function magnify(def, c) {
  if (!IN.scene) { IN.scene = new THREE.Scene(); IN.scene.background = new THREE.Color(0x0c141b); IN.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 1.2)); const a = new THREE.DirectionalLight(0xfff3e6, 2.4), b = new THREE.DirectionalLight(0xbcd2ff, 1); a.position.set(5, 9, 9); b.position.set(-8, 3, -6); IN.scene.add(a, b); IN.cam = new THREE.PerspectiveCamera(38, 1.5, 0.1, 100); try { IN.on = localStorage.getItem('ns:mag') !== '0'; } catch (e) {} }
  if (IN.mag) { drop(IN.mag.g); IN.scene.remove(IN.mag.g); IN.mag = null; }
  const [k, mode] = def.m.split('.'); if (!MAG[k]) return;
  const mo = {side:c.side, ...(def.mo || {})}; if (mo.side === 'B') delete mo.side;
  IN.mag = MAG[k](mode, mo); if (mo.title) IN.mag.title = mo.title; (mo.labs || []).forEach((t, i) => { const l = IN.mag.labels[i]; if (l) l.t = t; }); IN.scene.add(IN.mag.g); IN.cam.position.set(...IN.mag.cam); IN.cam.lookAt(...[].concat(IN.mag.tgt.isVector3 ? IN.mag.tgt.toArray() : IN.mag.tgt)); IN.base = IN.cam.position.clone();
}

// ---------------- camera ----------------
// the part of the stage that the player and the side boxes leave free, in stage pixels
function free() {
  const st = $('#stage').getBoundingClientRect(); let r = {x:0, y:0, w:st.width, h:st.height}; const pan = document.getElementById('cwpan');
  if (pan && pan.classList.contains('on')) { const q = pan.getBoundingClientRect(), l = q.left - st.left, t = q.top - st.top, b = q.bottom - st.top, rr = q.right - st.left; const c = [{x:0, y:0, w:cl(l, 0, st.width), h:st.height}, {x:cl(rr, 0, st.width), y:0, w:st.width - cl(rr, 0, st.width), h:st.height}, {x:0, y:0, w:st.width, h:cl(t, 0, st.height)}, {x:0, y:cl(b, 0, st.height), w:st.width, h:st.height - cl(b, 0, st.height)}]; c.sort((a, b) => Math.min(b.w, b.h * 1.4) * b.h - Math.min(a.w, a.h * 1.4) * a.h); if (q.width && q.height && c[0].w > 90 && c[0].h > 90) r = c[0]; }
  // the page can be scrolled on a phone: only count what is on the screen
  const top = Math.max(r.y, -st.top), bot = Math.min(r.y + r.h, innerHeight - st.top); if (bot - top > 120) { r.y = top; r.h = bot - top; }
  // the color key lies along the bottom edge: the picture, its labels and the caption end above it
  if (KEY.h && r.x < KEY.w + 8 && r.y + r.h > st.height - KEY.h - 12 && st.height - KEY.h - 12 - r.y > 140) r.h = st.height - KEY.h - 12 - r.y;
  return {...r, W:st.width, HH:st.height};
}
// The travel bar stands inside the stage at its right edge. Labels ran under it and the body was centered as if it were not there:
// this is the right edge that the picture and its labels may use.
function rlim(f) {
  const vw = boxes && boxes.view.offsetWidth && f.x + f.w > f.W - 10 ? boxes.view.offsetWidth + 8 : 0;   // the turn and zoom buttons stand at the right edge too
  const tb = document.getElementById('bctrav'); if (!tb || !tb.offsetWidth || f.w < 620) return f.x + f.w - vw;
  const st = $('#stage').getBoundingClientRect(), x0 = tb.getBoundingClientRect().left - st.left; return x0 > f.x + f.w * 0.55 && x0 < f.x + f.w ? x0 - 6 - vw : f.x + f.w - vw;
}
// the whole body as a span on the screen, in whole-body views only: labels and the magnified box stand beside it, not on it
// The part of the stage a view is fitted into. In whole-body views the line with the vital signs keeps its own strip at the top,
// so it never lies over the face.
function frame(f = free()) {
  if (ST.at !== 'wide' || f.y > 8 || f.h < 330) return f; const h = Math.min(H.top() + 4, f.h * 0.3); return h > f.y ? {...f, y:h, h:f.h - (h - f.y)} : f;
}
const walking = () => document.documentElement.classList.contains('wdwalk');   // Step by step is open (tidyall.js)
// The stage changes width when a window docks beside it, often after the camera has been set. Without a second fit the body stayed off center,
// with the labels on top of it. A view the person has moved or picked is left alone.
const fitKey = f => [f.W, f.HH, f.x, rlim(f), KEY.h].map(Math.round).join();
function refit() {
  if (!ST.re || ST.still || performance.now() < ST.moveUntil) return; const k = fitKey(free());
  if (k !== ST.nk) { ST.nk = k; ST.nkAt = performance.now(); return; }
  if (k === ST.fk || performance.now() - ST.nkAt < 250) return;
  if (C.get().controls.target.distanceTo(ST.fp) > 0.5) { ST.re = null; return; } ST.re();
}
const _bc = V(0, 0, 0);
function bodySpan(f, lim, small) {
  if (!ST || ST.at !== 'wide' || !S.skin || (f.w < 620 && !small)) return null; const g = S.skin.geo; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; let x0 = 1e9, x1 = -1e9;
  for (let i = 0; i < 8; i++) { const p = C.project(_bc.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); if (p.behind) return null; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
  return x0 > f.x + 60 && x1 < lim - 60 && x1 - x0 < (lim - f.x) * 0.6 ? [x0, x1] : null;   // only when the body stands free in the middle
}
function fit(p, R, dir, ms = 1100) {
  const f = frame(), lim = rlim(f), {camera} = C.get(), pad = ST.at === 'wide' ? 0.9 : 0.82, px = Math.min(lim - f.x, f.h) * pad, tan = Math.tan(camera.fov * Math.PI / 360); const d = f.HH * R * 2 / (2 * tan * Math.max(80, px));
  ST.off = [f.W / 2 - (f.x + lim) / 2, f.HH / 2 - (f.y + f.h / 2)]; ST.offT = 1; ST.dir = dir.clone(); ST.sway = 0; ST.still = false; ST.moveUntil = performance.now() + ms + 80; ST.fk = fitKey(free()); ST.fp = p.clone(); ST.re = () => fit(p, R, dir, 500); C.flyTo(p.clone(), Math.max(5.5, d), dir, ms);
}
function tallFit(b, dir, ms) { const f = frame(), c = b.getCenter(V(0, 0, 0)), s = b.getSize(V(0, 0, 0)); fit(c, Math.max(s.y, Math.max(s.x, s.z) * Math.min(1, f.h / Math.max(80, f.w))) / 2 * Math.min(f.w, f.h) / f.h * (f.w < f.h ? Math.max(1, s.x / s.y * f.h / f.w) : 1) + 1, dir, ms); ST.re = () => tallFit(b, dir, 500); }
export function go(at, ms) {
  if (!ST) return; ST.at = at;
  ST.cutv = at === 'cut' ? (ST.cut0 ||= cutSpec()) : null; if (at === 'cut') C.setSee(false);
  if (at === 'cut') fit(ST.cutv.p, ST.cutv.R, ST.cutv.dir, ms);
  else if (at === 'wide') { if (!ST.wideB) ST.wideB = wideBox(); const s = ST.sg, back = ST.reg === 'spine' && ST.weak.length < 3; tallFit(ST.wideB, ST.reg === 'brain' ? V(-s * 0.25, 0.05, 1) : V(s * 0.28, 0.05, back ? -1 : 1).normalize(), ms); }
  else { const f = ST.focus; fit(f.p, f.R, ST.clear, ms); }
  vis(); chips();
}
function wideBox() {
  const b = new THREE.Box3(); for (const {p} of ST.weak) b.union(p.geo.boundingBox); for (const ob of S.nerveList) if (ob.state) b.expandByObject(ob.mesh); b.expandByPoint(ST.focus.p);
  if (ST.wide) b.union(ST.wide); b.expandByScalar(2); const s = b.getSize(V(0, 0, 0)); if (s.y > 95 || ST.reg === 'brain' || ST.focus.body) { b.set(V(-24, 0, 0), V(24, 171, 14)); } if (s.y < 22) b.expandByScalar(5); return b;
}

// ---------------- the player's steps ----------------
const say = t => { ST.cap = t; };
export function act(sy, step, c) {
  if (!ST || ST.c !== c) return;
  // on a phone the step box covers the lower part of the screen: bring the model to the top of what is left
  if (innerWidth < 700 && document.querySelector('#cwpan.on')) { const q = $('#stage').getBoundingClientRect(); if (Math.abs(q.top) > 8) scrollTo({top:scrollY + q.top - 4}); }
  const k = sy.k || 'cause', prev = ST.T; clearOv(); ST.phase = k; ST.t = 0; hidemap(); ST.sig = 1;
  const go2 = (l0, l1, t0, t1, dur) => { ST.L0 = l0; ST.L1 = l1; ST.T0 = t0; ST.T1 = t1; ST.ph = 0; ST.dur = dur; };
  const txs = (c.tx?.steps || []), heals = txs.filter(x => !/^(scan|ncs|lp|us|angio|blood|biopsy|monitor|vc|pressure|exam)$/.test(ACT[x] || 'drug')), rec = ST.def.r;
  if (k === 'wide') { go2(1, 1, 0, 0, 0.1); go('wide'); say('Colored: what this patient has lost. ' + weakLine()); }
  else if (k === 'cut') { go2(1, 1, 0, 0, 0.1); go('cut'); say('A real cut ' + ST.cutv.w + '. On the cut face yellow is fat, red bundles are muscle, and bone shows its marrow.'); }
  else if (k === 'cause') { go2(0, 1, 0, 0, 5); go('focus'); say(ST.def.c); }
  else if (k === 'organ') { go2(ST.mode ? 0 : 0.25, 1, 0, 0, 6); go('wide'); say(signalLine()); }
  else if (k === 'find') { go2(1, 1, 0, 0, 0.1); go('wide'); say(findMap()); }
  else if (k === 'test') { go2(1, 1, 0, 0, 0.1); const key = (c.tx?.steps || []).concat(c.tx?.ok || []).find(x => /^(scan|ncs|lp|us|angio|biopsy|vc|pressure|blood)$/.test(ACT[x] || '')); overlay(ACT[key] || 'exam', key || (c.tx?.steps || []).find(x => ACT[x] === 'exam')); }
  else if (k === 'tx') { const key = sy.tx, a = ACT[key] || 'drug', i = heals.indexOf(key), n = heals.length, t1 = i < 0 ? heals.filter(x => txs.indexOf(x) < txs.indexOf(key)).length / Math.max(1, n) * rec : (i + 1) / n * rec, t0 = i < 0 ? t1 : i / n * rec; go2(1, 1, t0, t1, 5); overlay(a, key); }
  else if (k === 'heal') { go2(1, 1, 0, Math.max(rec, .55), 5); go('focus'); const l = IN.mag && (IN.mag.labels || []).find(x => x.w === 'T'); say(l && l.t ? 'With treatment: ' + l.t[0].toLowerCase() + l.t.slice(1) + '.' : ''); }
  else if (k === 'after') { go2(1, 1, Math.min(prev, rec * 0.6), rec, 6); go('wide'); say(rec > 0.9 ? 'Signals run the whole way again. Full or near full recovery is expected.' : rec > 0.6 ? 'Most signals are back. Some weakness or numbness can stay.' : rec > 0.25 ? 'Part of the function comes back. Some loss stays for good.' : 'What was lost does not come back. Care protects what still works.'); }
  capt(); inset(true);
}
function overlay(a, key) {
  const cx = {c:ST.c, ST, g:new THREE.Group(), side:ST.side, s:ST.sg, C, S, st:APP.st, key, f:ST.focus, VES, shift}; ST.g.add(cx.g);
  let r = null; try { r = (OV[a] || OV.drug)(cx) || {}; } catch (e) { console.warn('stage act', a, e); r = {}; } r.g = cx.g; ST.ov = r; say(r.cap || '');
  if (r.cam) { ST.at = r.cam.wide ? 'wide' : 'act'; fit(r.cam.p, r.cam.R, r.cam.d ? V(...r.cam.d).normalize() : ST.clear); vis(); } else go(r.wide ? 'wide' : 'focus');
}
function clearOv() { if (ST.ov) { ST.g.remove(ST.ov.g); drop(ST.ov.g); ST.ov.off && ST.ov.off(); ST.ov = null; } }
function weakLine() { const n = ST.weak.length; return n > 60 ? 'Weakness is widespread.' : n ? 'Weak muscles are colored by their power grade.' : 'Muscle power is normal here.'; }
function signalLine() {
  const c = ST.c, t = c.les[0].type; if (ST.def.o.some(o => o[2] === 'ok' || o[3] === 'ok')) return 'Watch the signals: they run the whole way. Nothing is broken on this path.';
  if (t === 'nmj') return 'The nerve signal arrives, but the junction does not pass it to the muscle.'; if (t === 'pat' && !ST.weak.length) return 'Watch the signals: the sick nerves fire on their own or fall silent.';
  if (t === 'cord' || t === 'stem' || t === 'brain') return 'Watch the signals: they stop at the lesion, and all that lies beyond goes quiet.'; if (t === 'poly') return ST.mode === 1 ? 'Watch the signals fade from the feet upward.' : 'Watch the signals fade along the sick nerves.'; if (t === 'sx') return 'The lit nerves are the ones in trouble.';
  return 'Watch the signals: they stop at the lesion, and the muscles beyond it go weak.';
}
// the finding with the most loss decides which map is drawn: sensation on the skin, or power in the muscles
function findMap() {
  const st = APP.st, D = S.meta.derm, CT = S.meta.cut, n = {pt:0, lt:0, vp:0}, a = S.skin.attr, q = S.skin.geo.attributes.position.array; let tot = 0;
  for (let i = 0; i < a.length / 3; i += 37) { const v = st.sens(D[a[i * 3]], CT[a[i * 3 + 1]], q[i * 3] < 0 ? 'R' : 'L', a[i * 3 + 2]); tot++; for (const k in n) n[k] += (v[k] ?? 2) < 2 ? 2 - v[k] : 0; }
  const best = Object.keys(n).sort((x, y) => n[y] - n[x])[0], words = {pt:'pain and temperature', lt:'light touch', vp:'vibration and joint position'};
  if (n[best] < 2 * tot * 0.0008) { ST.map = 0; return ST.weak.length ? 'Feeling is normal. The colored muscles are weak: ' + names(4) + '.' : 'Power and feeling test normal here. The signs are in the label list.'; }
  ST.map = best; const lost = Object.keys(n).filter(k => n[k] > n[best] * 0.6).map(k => words[k]); H.map(best); return 'Red skin has lost ' + (lost.length > 1 ? lost.slice(0, -1).join(', ') + ' and ' + lost.at(-1) : lost[0]) + '.' + (ST.weak.length ? ' Colored muscles are weak.' : ' Power is normal.');
}
const muscle = b => b.replace(/^.*(part|head|belly|fibers|set) of (the )?/i, '').replace(/ of (hand|foot)$/, '');
function hidemap() { if (ST && ST.map) { ST.map = 0; H.map(null); } }
function names(n) { const seen = new Set(), out = []; for (const w of [...ST.weak].sort((a, b) => a.g - b.g)) { const d = MUSC[w.p.base]; const t = d ? d.a || d.t || w.p.base : w.p.base; if (seen.has(t)) continue; seen.add(t); const nm = muscle(w.p.base).toLowerCase(); if (!out.includes(nm)) out.push(nm); if (out.length >= n) break; } return out.join(', '); }

// ---------------- text on the screen ----------------
let boxes = null;
function dom() {
  if (!boxes) { boxes = {lay:div('s3l'), cap:div('s3cap'), key:div('s3key'), view:viewBar(), chips:div('s3chips'), inn:div('s3in', '<div class="h"><b></b><button title="Bigger or smaller">⤢</button><button title="Hide the magnified view">✕</button></div><div class="l"></div>')};
    boxes.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); boxes.lay.append(boxes.svg); boxes.pool = []; boxes.ip = [];
    const [b1, b2] = boxes.inn.querySelectorAll('button'); b1.onclick = () => { IN.big = !IN.big; }; b2.onclick = () => { setMag(false); }; boxes.inn.querySelector('.l').onclick = () => { IN.big = !IN.big; };
    const el = C.get().renderer.domElement; for (const ev of ['pointerdown', 'wheel']) el.addEventListener(ev, () => { if (ST) ST.still = true; }, {passive:true}); }
  document.body.classList.add('s3on'); boxes.view.style.display = 'flex'; ST.cap = ST.def.c; chips(); capt(); inset(true);
}
const setMag = v => { IN.on = v; try { localStorage.setItem('ns:mag', v ? '1' : '0'); } catch (e) {} chips(); };
function chips() {
  if (!boxes || !ST) return; const b = boxes.chips; b.innerHTML = ''; const add = (t, on, fn) => { const e = document.createElement('button'); e.className = 'btn'; const i = t.indexOf(' '); e.innerHTML = `<span>${t.slice(0, i)}</span><span class="w"> ${t.slice(i + 1)}</span>`; e.title = t.slice(i + 1); e.setAttribute('aria-label', e.title); e.setAttribute('aria-pressed', !!on); e.onclick = fn; b.append(e); };
  add('🎯 The problem', ST.at === 'focus', () => { play('cause'); }); add('🧍 What it affects', ST.at === 'wide' && !ST.map, () => play('organ')); add('✋ What you find', !!ST.map, () => play('find')); add('🔪 Cut through', ST.at === 'cut', () => play('cut')); add('🔬 Magnified', IN.on, () => setMag(!IN.on)); b.classList.toggle('pl', !!document.querySelector('#cwpan.on'));
}
const play = k => { act({k}, null, ST.c); chips(); };
function capt() { if (boxes) { boxes.cap.textContent = ST.cap || ''; boxes.cap.style.display = ST.cap ? 'block' : 'none'; } }
function inset() {
  const f = free(), sm = f.w < 620, big = IN.big; let w = Math.min(f.w * (sm ? (big ? 0.72 : 0.44) : (big ? 0.6 : 0.42)), big ? 640 : 380), h = w * 0.68; const mh = f.h * (sm ? 0.46 : 0.5); if (h > mh) { h = mh; w = h / 0.68; } if (sm && !big) w = Math.max(w, 150), h = w * 0.72;
  // stay clear of the travel bar and the Full view button at the right edge of the stage
  const edge = f.x + f.w > f.W - 10, tb = document.getElementById('bctrav'), rx = edge && tb && tb.offsetWidth && !sm ? 96 : 8, by = edge && f.y + f.h > f.HH - 10 ? (sm ? 48 : 14) : 8;
  // whole-body view: the box stands beside the body and not on its legs. It shrinks to the room there is; with less than 200 px it keeps its size.
  if (!sm && !big && ST && ST.at === 'wide') { const bs = bodySpan(f, rlim(f)); if (bs) { const room = f.x + f.w - rx - bs[1] - 8; if (room >= 200 && room < w) { w = room; h = w * 0.68; } } }
  IN.r = {x:f.x + f.w - w - rx, y:f.y + f.h - h - by, w, h, f};
  if (!boxes) return; const e = boxes.inn, on = IN.on && !walking() && !!IN.mag && f.h > (sm ? 330 : 170) && performance.now() - PIC.at > 400;   // not twice: Step by step has the magnified picture as its own step (its frame was hidden there, but the picture was still drawn, over the legs)
  document.body.classList.toggle('s3strip', sm && f.h < 330); IN.vis = on; e.style.display = on ? 'block' : 'none'; if (on) { e.style.transform = `translate(${IN.r.x}px,${IN.r.y}px)`; e.style.width = w + 'px'; e.style.height = h + 'px'; e.classList.toggle('sm', w < 250); const t = IN.mag.title; const hb = e.querySelector('b'); if (hb.textContent !== t) { hb.textContent = t; IN.hw = 0; }
    if (IN.hw !== w || performance.now() - IN.ht > 800) { IN.hw = w; IN.ht = performance.now(); IN.hh = Math.max(24, Math.min(56, hb.scrollHeight)); e.style.setProperty('--hh', IN.hh + 'px'); } }   // a long title takes two lines and the picture starts lower
  const cp = boxes.cap.style, bs = !sm && ST && ST.at === 'wide' ? bodySpan(f, rlim(f)) : null; let cw = on && !sm ? IN.r.x - f.x - 22 : f.w - (sm && f.h < 330 ? 58 : 20); if (bs && bs[0] - f.x - 26 >= 200) cw = Math.min(cw, bs[0] - f.x - 26);   /* whole-body view: the caption stays beside the legs */ cp.maxWidth = Math.max(180, Math.min(560, cw)) + 'px'; cp.left = f.x + 10 + 'px'; const bt = f.HH - (f.y + f.h) + 10 + (on && sm ? h + 10 : 0); cp.bottom = bt + 'px';
}
// labels stand left and right of the model with a thin line to the part, and push each other apart
function place(pool, host, svg, items, r) {
  const n = items.length; while (pool.length < n) { const e = document.createElement('div'); e.className = 's3t'; host.append(e); const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg && svg.append(l); pool.push({e, l}); }
  const L = [], R = []; items.forEach((it, i) => { it.i = i; }); items.sort((a, b) => a.y - b.y); const mid = r.x + r.w / 2;
  items.forEach((it, i) => { const q = pool[i]; if (q.t !== it.t) { q.e.textContent = q.t = it.t; q.w = 0; } if (q.c !== it.c) { q.e.className = 's3t ' + (it.c || ''); q.c = it.c; q.w = 0; } if (q.mw !== r.mw) { q.e.style.maxWidth = r.mw + 'px'; q.mw = r.mw; q.w = 0; } q.e.style.display = ''; q.l.style.display = ''; if (!q.w) { q.w = q.e.offsetWidth; q.h = q.e.offsetHeight; } it.q = q; (it.x < mid ? (L.length <= R.length + 2 ? L : R) : (R.length <= L.length + 2 ? R : L)).push(it); });
  // more names than room between the buttons and the caption: the last named one goes to the other side, or away if it is full there too
  if (!r.corner) { const has = [r.y + r.h - 4, r.y + r.h - 4]; if (r.cutL) has[0] = r.cutL - 6; if (r.cut) has[1] = r.cut - 6; const need = c => c.reduce((v, it) => v + it.q.h + 5, -5), fits = (c, k, it) => need(c) + (it ? it.q.h + 5 : 0) <= has[k] - r.y - 4;
    [L, R].forEach((c, k) => { while (c.length && !fits(c, k)) { const it = c.reduce((a, b) => b.i > a.i ? b : a), o = k ? L : R; c.splice(c.indexOf(it), 1); if (!it.no && fits(o, 1 - k, it)) { it.no = 1; o.push(it); o.sort((a, b) => a.y - b.y); } else { it.q.e.style.display = 'none'; it.q.l.style.display = 'none'; } } }); }
  for (const [col, left] of [[L, 1], [R, 0]]) { let y = r.y + 4; for (const it of col) { it.ty = Math.max(y, it.y - it.q.h / 2 - (r.up || 0)); y = it.ty + it.q.h + 5; } let b = r.y + r.h - 4; if (!left && r.cut) b = r.cut - 6; if (left && r.cutL) b = r.cutL - 6; for (let i = col.length - 1; i >= 0; i--) { const it = col[i]; if (it.ty + it.q.h > b) it.ty = b - it.q.h; b = it.ty - 5; }
    for (const it of col) { const q = it.q, gap = r.gap; let x = left ? Math.min(it.x - gap - q.w, mid - 20 - q.w) : Math.max(it.x + gap, mid + 20); if (r.bx) { if (left && r.bx[0] - 8 - q.w >= r.x + 5) x = Math.min(x, r.bx[0] - 8 - q.w); if (!left && r.bx[1] + 8 + q.w <= r.x + r.w - 5) x = Math.max(x, r.bx[1] + 8); } x = cl(x, r.x + 5, r.x + r.w - q.w - 5); q.e.style.transform = `translate(${Math.round(x)}px,${Math.round(it.ty)}px)`; const ex = left ? x + q.w : x, ey = it.ty + q.h / 2; const over = it.x > x && it.x < x + q.w; q.l.setAttribute('d', over ? '' : `M${ex.toFixed(1)} ${ey.toFixed(1)}L${it.x.toFixed(1)} ${it.y.toFixed(1)}`); } }
  // small window: the labels sit in two opposite corners, so they never cover the model
  if (r.corner) items.forEach((it, i) => { const q = it.q, x = i % 2 ? r.w - q.w - 5 : 5, y = i % 2 ? r.h - q.h - 5 : 5; q.e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; q.l.setAttribute('d', `M${(i % 2 ? x + q.w * 0.3 : x + q.w * 0.7).toFixed(1)} ${i % 2 ? y : y + q.h}L${it.x.toFixed(1)} ${it.y.toFixed(1)}`); });
  for (let i = n; i < pool.length; i++) { pool[i].e.style.display = 'none'; pool[i].l.style.display = 'none'; }
}
const _v = V(0, 0, 0);
function labels() {
  const f = IN.r.f, D = ST.L * (1 - ST.T), out = []; if (APP.labels) {
    const src = []; if (ST.ov?.labs) src.push(...ST.ov.labs); const oc = ST.at === 'act' && ST.ov?.cam; for (const o of ST.obs) if (o.labs) for (const l of o.labs) if (!oc || (typeof l.p === 'function' ? l.p() : l.p).distanceTo(oc.p) < oc.R * .9) src.push(l); if (ST.cutv) src.push(...cutLabs()); src.push(...nerveLabs()); if (ST.at === 'wide') src.push(...weakLabs());
    for (const l of src) { if (out.length >= (innerWidth < 700 ? 4 : f.w < 520 || f.h < 420 ? 7 : 10)) break; if (l.at && l.at !== ST.at) continue; if (l.on && !l.on(ST.L, ST.T)) continue; if (l.d && D < 0.25) continue; if (out.some(o => o.t === l.t)) continue; if (l.c && l.c[0] === 'w') { const nm = l.t.split(',')[0].toLowerCase(); if (out.some(o => o.t.toLowerCase().startsWith(nm))) continue; }   /* the case already names this muscle ("Diaphragm, weak") */
      const w = typeof l.p === 'function' ? l.p() : l.p; if (ST.cutv && ST.cutv.n.dot(w) + ST.cutv.d < -0.4) continue;   /* this part was cut away */
      const p = C.project(w); if (p.behind || p.x < f.x - 5 || p.x > f.x + f.w + 5 || p.y < f.y - 5 || p.y > f.y + f.h + 5) continue; if (IN.vis && p.x > IN.r.x && p.y > IN.r.y) continue; out.push({x:p.x, y:p.y, t:l.t, c:l.c || ''}); } }
  const chipH = boxes.chips.offsetHeight ? boxes.chips.offsetTop + boxes.chips.offsetHeight : 0, ht = (chipH ? chipH + 6 : 10) + 'px';
  if (ST.ht !== ht) { ST.ht = ht; $('#hud').style.top = ht; }   // the vital signs stand under the buttons, or at the very top when there are none
  const top = Math.max(f.y + 8, f.y < 60 ? Math.max(chipH, H.top()) + 6 : f.y + 8), capT = boxes.cap.offsetHeight ? boxes.cap.offsetTop : f.y + f.h;
  const bb = $('#bbig'), low = bb && bb.offsetHeight && f.x + f.w > bb.offsetLeft ? bb.offsetTop : 1e9;   // the right column ends above the Full view button
  const lim = rlim(f), bx = bodySpan(f, lim, true), room = bx ? Math.min(bx[0] - f.x, lim - bx[1]) - 18 : 0;
  place(boxes.pool, boxes.lay, boxes.svg, out, {x:f.x, y:top, w:lim - f.x, h:f.y + f.h - top, gap:f.w < 520 ? 26 : 60, mw:Math.min(210, f.w * 0.36, room >= 100 ? room : 1e9), bx:room >= 100 ? bx : null, cut:Math.min(low, f.y + f.h, IN.vis ? IN.r.y : 1e9, f.w < 620 ? capT : 1e9), cutL:capT});
}
const KNOWN = /deltoid|biceps brachii|triceps brachii|quadriceps|rectus femoris|vastus lateralis|tibialis anterior|gastrocnemius|gluteus|orbicularis|frontalis|trapezius|serratus|extensor digitorum|flexor digitorum|flexor pollicis|abductor pollicis|dorsal interosse|first dorsal|extensor hallucis|fibularis|extensor carpi|flexor carpi|biceps femoris|adductor magnus|levator palpebrae|lateral rectus|superior oblique|masseter|temporalis|genioglossus|sternocleido|infraspinatus|supraspinatus/i;
// name the muscles people test first, not the deep ones. With everything at the same grade (a complete cord injury) the list used to start wherever the model's
// part list starts, which named the serratus posterior muscles: now the breathing muscle comes first, then one key muscle per limb, in exam order.
const FIRST = [/^diaphragm/i, /deltoid/i, /rectus femoris/i, /tibialis anterior/i, /biceps brachii/i, /extensor carpi radialis/i, /triceps brachii/i, /flexor digitorum profundus/i, /dorsal interosse(?!.*foot)/i, /extensor hallucis longus/i, /gastrocnemius/i, /iliacus|psoas major/i];
const rare = p => { const i = FIRST.findIndex(r => r.test(p.base)); return i >= 0 ? i * 0.01 : KNOWN.test(p.base) ? 0.3 : 1.6; };
function weakLabs() {
  if (ST.wl) return ST.wl; const used = new Set(), out = []; const L = [...ST.weak].sort((a, b) => a.g + rare(a.p) - b.g - rare(b.p));
  for (const {p, g} of L) { const d = MUSC[p.base]; if (!d || used.has(d.n)) continue; if (L.length > 60 && used.size && [...used].length > 3) break; used.add(d.n); const b = p.geo.boundingBox; out.push({p:b.getCenter(V(0, 0, 0)), t:cap1(muscle(p.base)) + ', power ' + g + '/5', c:'w g' + Math.max(0, Math.min(4, Math.floor(g))), d:1}); if (out.length >= 6) break; } return ST.wl = out;
}
// the painted nerves by name, when the case is about a few nerves and not about all of them
function nerveLabs() {
  if (ST.nl) return ST.nl; const by = new Map(); for (const ob of S.nerveList) if (ob.state && ob.hero && ob.d.n && !/^(root|spinal)$/.test(ob.d.g)) { const q = by.get(ob.d.n); if (!q || ob.d.r > q.d.r) by.set(ob.d.n, ob); }
  if (by.size > 6) return ST.nl = []; const cls = {dead:'', quiet:'', back:'pi', demy:'pi', fire:'o', press:'o', hurt:'r'};
  return ST.nl = [...by.values()].sort((a, b) => b.d.r - a.d.r).slice(0, 4).map(ob => { const s = ob.state[ob.state.length - 1], u = Math.min(0.9, ((s.from || 0) + (s.to ?? 1)) / 2); return {p:ob.curve.getPointAt(u), t:ob.d.n.replace(/ \([^)]*\)$/, ''), c:cls[nerveWord(s.col, ST.fire)[0]], nv:1, d:1}; });
}
// ---------------- turn and zoom buttons ----------------
// They stay on the picture while Step by step plays, when the four view buttons at the top are hidden. A step sets its own view again.
function viewBar() {
  const e = div('s3view'), add = (t, tip, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = t; b.title = tip; b.setAttribute('aria-label', tip); b.onclick = () => { if (ST) fn(); }; e.append(b); };
  const move = (ang, k) => { const {camera, controls} = C.get(), q = camera.position.clone().sub(controls.target), d = q.length(); q.applyAxisAngle(_y, ang).normalize(); ST.still = true; C.flyTo(controls.target.clone(), Math.max(4, d * k), q, 350); };
  add('↺', 'Turn the body to the left', () => move(-Math.PI / 4, 1)); add('↻', 'Turn the body to the right', () => move(Math.PI / 4, 1)); add('＋', 'Closer', () => move(0, 0.7)); add('－', 'Farther away', () => move(0, 1.4));
  add('🔪', 'Cut through the body at the problem', () => ST.at === 'cut' ? go('focus', 600) : play('cut')); add('🎯', 'Close-up on the problem', () => go('focus', 600)); add('🧍', 'The whole body', () => go('wide', 600)); return e;
}
function viewPos() {
  const e = boxes.view, W = $('#stage').clientWidth, tb = document.getElementById('bctrav'), r = tb && tb.offsetWidth && W >= 620 ? W - (tb.getBoundingClientRect().left - $('#stage').getBoundingClientRect().left) + 4 : 6;
  if (e.style.right !== r + 'px') e.style.right = r + 'px';
}
// ---------------- the color key on the picture ----------------
const KEY = {h:0, w:0, sig:'', at:0};
function key() {
  if (!boxes || !ST) return; const now = performance.now(); if (now - KEY.at < 350) return; KEY.at = now;
  const e = boxes.key, W = $('#stage').clientWidth, sm = W < 620, D = ST.L * (1 - ST.T), tint = !!ST.musCol || !(ST.at === 'focus' && !ST.focus.body);
  const it = keyItems(ST, S, {MRC, D, tint, max:innerWidth < 700 ? 4 : sm ? 7 : 9, short:W < 700, far:ST.at === 'wide' && !ST.focus.body, cut:!!ST.cutv, space:!!ST.cutv && (ST.cutv.ax === 'z' ? ST.cutv.R > 30 : ST.reg === 'spine' && ST.cutv.at < 138)}), bb = $('#bbig'), mw = Math.round((bb && bb.offsetHeight && bb.offsetLeft > W * 0.5 ? bb.offsetLeft : W) - 16), sig = mw + '|' + it.map(x => x.c + x.t).join('|');
  if (sig !== KEY.sig) { KEY.sig = sig; e.innerHTML = ''; e.style.maxWidth = mw + 'px'; e.style.display = it.length ? 'flex' : 'none';
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '🎨 Key'; b.title = 'Open the full color and grading key'; b.onclick = () => H.key && H.key(); e.append(b);
    for (const x of it) { const s = document.createElement('span'), i = document.createElement('i'); i.className = x.s; i.style.background = x.c; s.append(i, x.t); e.append(s); } }
  KEY.h = it.length ? e.offsetHeight : 0; KEY.w = it.length ? e.offsetWidth : 0;
}
export const cap1 = s => s[0].toUpperCase() + s.slice(1);

// ---------------- every frame ----------------
let last = 0;
C.onFrame(dt => {
  if (!ST) return; ST.t += dt; HU.uTime.value += dt; if (ST.ph < 1) ST.ph = Math.min(1, ST.ph + dt / ST.dur);
  const e = ez(ST.ph); ST.L = mix(ST.L0, ST.L1, e); ST.T = mix(ST.T0, ST.T1, e); const D = ST.L * (1 - ST.T), {camera, controls} = C.get(), t = HU.uTime.value;
  const dist = camera.position.distanceTo(controls.target); HU.uK.value = ST.mode ? cl(ST.L * (1 - ST.T)) : D; HU.uMode.value = ST.mode; HU.uInf.value = cl(dist * 0.0015, 0.01, 0.45) * (ST.reg === 'head' ? 0.7 : 1); HU.uSig.value = ST.sig; HU.uFire.value = ST.fire * (0.6 + 0.4 * Math.sin(t * 9)) * (1 - ST.T);
  for (const o of ST.obs) o.up && o.up(t, ST.L, ST.T, D, dist); if (ST.ov?.up) ST.ov.up(ST.t, ST.L, ST.T, D);
  if (Math.abs(D - last) > 0.004) { last = D; tintMuscles(D); } else if (ST.phase + ST.at !== ST._p) { ST._p = ST.phase + ST.at; tintMuscles(D); }
  // shift the picture into the free part of the screen, and sway a little so depth is easy to read
  const el = C.get().renderer.domElement, W = el.clientWidth, h = el.clientHeight; if (ST.off) { const k = ST.ox ? [mix(ST.ox[0], ST.off[0], Math.min(1, dt * 5)), mix(ST.ox[1], ST.off[1], Math.min(1, dt * 5))] : ST.off; ST.ox = k; if (Math.abs(k[0]) + Math.abs(k[1]) > 1) camera.setViewOffset(W, h, k[0], k[1], W, h); else if (camera.view) camera.clearViewOffset(); }
  if (!ST.still && performance.now() > ST.moveUntil) { ST.sway += dt; const a = Math.cos(ST.sway * 0.5) * 0.09 * dt, q = _v.copy(camera.position).sub(controls.target), c = Math.cos(a), s = Math.sin(a); camera.position.set(controls.target.x + q.x * c + q.z * s, camera.position.y, controls.target.z - q.x * s + q.z * c); }
  key(); viewPos(); refit(); inset(); if (IN.vis) IN.mag.up(t, ST.L, ST.T);
  camera.updateMatrixWorld(); labels();
});
S.after = (renderer) => {
  if (ST && ST.at === 'cut' && performance.now() - CUT.at < 400 && !(window.__lite && !window.__lite.ok(renderer))) snap(renderer);
  if (!ST || !IN.vis || !IN.mag) return; const r = IN.r, H0 = renderer.domElement.clientHeight, hd = 0, hh = IN.hh || 24, top = r.y + hh, h = r.h - hh, tan = r.w / h;
  if (Math.abs(IN.cam.aspect - tan) > 0.01) { IN.cam.aspect = tan; IN.cam.updateProjectionMatrix(); } const a = Math.sin(HU.uTime.value * 0.35) * 0.16; IN.cam.position.copy(IN.base).applyAxisAngle(_y, a); IN.cam.lookAt(...(IN.mag.tgt.isVector3 ? IN.mag.tgt.toArray() : IN.mag.tgt));
  const ss = renderer.getScissorTest(); renderer.setScissorTest(true); renderer.setScissor(r.x, H0 - top - h, r.w, h); renderer.setViewport(r.x, H0 - top - h, r.w, h); renderer.render(IN.scene, IN.cam); renderer.setScissorTest(ss); renderer.setViewport(0, 0, renderer.domElement.clientWidth, H0); renderer.setScissor(0, 0, renderer.domElement.clientWidth, H0);
  const it = []; if (IN.big || r.w >= 250) for (const l of IN.mag.labels || []) { if (l.w === 'L' && ST.L * (1 - ST.T) < 0.35 || l.w === 'T' && ST.T < 0.15) continue; if (it.length >= (IN.big ? 5 : r.w < 420 ? 2 : 3)) break; const p = _v.copy(typeof l.p === 'function' ? l.p() : l.p).applyMatrix4(IN.mag.g.matrixWorld).project(IN.cam); it.push({x:(p.x + 1) / 2 * r.w, y:(1 - p.y) / 2 * h, t:l.t, c:'m'}); }
  const host = boxes.inn.querySelector('.l'); if (!boxes.isvg) { boxes.isvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.append(boxes.isvg); } place(boxes.ip, host, boxes.isvg, it, {x:0, y:0, w:r.w, h, gap:14, mw:r.w * (IN.big ? 0.4 : 0.52), corner:!IN.big});
};
const _y = V(0, 1, 0);

// ---------------- the magnified view as the picture inside the step box ----------------
const PIC = {at:-1e9, cv:null, w:0, h:0, L:0, T:0, t:0, id:null};
// title and treatment line of a case's magnified view (built once per case)
const INFO = {};
export function magInfo(c) {
  if (INFO[c.id]) return INFO[c.id]; const def = c.cbstage ? {...STAGE[c.id], ...c.cbstage} : STAGE[c.id];   // cbstage: a built case (buildkit.js) rewords the line
  if (!def) return null; const [k, mode] = def.m.split('.'); if (!MAG[k]) return null;
  let m = null, own = false; if (ST?.c === c && IN.mag) m = IN.mag; else { const mo = {side:c.side, ...(def.mo || {})}; if (mo.side === 'B') delete mo.side; m = MAG[k](mode, mo); own = true; if (mo.title) m.title = mo.title; (mo.labs || []).forEach((t, i) => { if (m.labels[i]) m.labels[i].t = t; }); }
  const l = m.labels.find(x => x.w === 'T' && x.t), r = INFO[c.id] = {title:m.title, heal:l ? l.t : '', rec:def.r, cap:def.c}; if (own) drop(m.g); return r;
}
// called by the step box each time it paints: asks for the next picture and returns the last one
export function picture(id, w, h, L, T, t) { if (!ST || ST.c.id !== id || !IN.mag) return null; Object.assign(PIC, {at:performance.now(), w, h, L, T, t}); if (PIC.id !== id) { PIC.id = id; PIC.ok = false; } return PIC.ok ? PIC : null; }
S.before = renderer => {
  if (!ST || !IN.mag || performance.now() - PIC.at > 400 || (window.__lite && !window.__lite.ok(renderer))) return; const el = renderer.domElement, dpr = renderer.getPixelRatio(), W = el.clientWidth, H = el.clientHeight; let w = Math.min(PIC.w, W), h = w * PIC.h / PIC.w; if (h > H) { h = H; w = h * PIC.w / PIC.h; }
  IN.mag.up(PIC.t, PIC.L, PIC.T); const as = PIC.w / PIC.h, a = Math.sin(PIC.t * 0.35) * 0.16; IN.cam.aspect = as; IN.cam.updateProjectionMatrix(); IN.cam.position.copy(IN.base).applyAxisAngle(_y, a); IN.cam.lookAt(...(IN.mag.tgt.isVector3 ? IN.mag.tgt.toArray() : IN.mag.tgt));
  renderer.setViewport(0, H - h, w, h); renderer.render(IN.scene, IN.cam); renderer.setViewport(0, 0, W, H);
  const cv = PIC.cv || (PIC.cv = document.createElement('canvas')), pw = Math.round(w * dpr), ph = Math.round(h * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; } cv.getContext('2d').drawImage(el, 0, 0, pw, ph, 0, 0, pw, ph);
  PIC.labs = (IN.mag.labels || []).filter(l => l.t && !(l.w === 'L' && PIC.L * (1 - PIC.T) < 0.35) && !(l.w === 'T' && PIC.T < 0.3) && !(l.w === '0' && PIC.L > 0.5)).slice(0, 3).map(l => { const p = _v.copy(typeof l.p === 'function' ? l.p() : l.p).applyMatrix4(IN.mag.g.matrixWorld).project(IN.cam); return {x:(p.x + 1) / 2, y:(1 - p.y) / 2, t:l.t}; }); PIC.ok = true;
};

// ---------------- the cut as the picture inside the step box ----------------
const CUT = {at:-1e9, cv:null, ok:null, n:0};
export const cutOn = id => !!ST && ST.c.id === id && ST.at === 'cut';
export function cutPicture(id) { if (!ST || ST.c.id !== id) return null; CUT.at = performance.now(); return ST.at === 'cut' && CUT.ok === id ? CUT.cv : null; }
function snap(renderer) {
  if (CUT.n++ % 3 && CUT.ok === ST.c.id) return; const el = renderer.domElement, k = el.width / el.clientWidth, f = free(), cv = CUT.cv || (CUT.cv = document.createElement('canvas')); if (cv.width !== 1000) { cv.width = 1000; cv.height = 600; }
  let w = f.w, h = w * 0.6; if (h > f.h) { h = f.h; w = h / 0.6; } const x = f.x + (f.w - w) / 2, y = f.y + (f.h - h) / 2;
  try { cv.getContext('2d').drawImage(el, x * k, y * k, w * k, h * k, 0, 0, 1000, 600); CUT.ok = ST.c.id; } catch (e) {}
}

// ---------------- leave ----------------
// quiet: another case is about to open, so the camera and the maps are left alone
export function stop(quiet) {
  if (!ST) return; const s = ST; clearOv(); hidemap(); for (const o of s.obs) o.off && o.off(); ST = null;
  for (const [m, x] of saved) { m.material = x.mt; m.renderOrder = x.ro; } saved.clear(); for (const m of moved.keys()) m.position.set(0, 0, 0), m.scale.setScalar(1); moved.clear();
  for (const p of S.parts) if (p.c === 'muscle') { const mt = p.mesh.material, q = mt.userData.s3; if (q) { mt.opacity = q.o; mt.transparent = q.t; mt.needsUpdate = true; mt.depthWrite = true; delete mt.userData.s3; mt.color.copy(mOwn); } }
  C.get().root.remove(s.g); drop(s.g); if (s.clipOn === 'cut') { ST = s; clipMore(false); ST = null; } if (s.clipOn) C.setCut(false); const {camera} = C.get(); if (!quiet && camera.view) camera.clearViewOffset(); if (IN.mag) { IN.scene.remove(IN.mag.g); drop(IN.mag.g); IN.mag = null; }
  if (boxes) { for (const k of ['cap', 'inn', 'key', 'view']) boxes[k].style.display = 'none'; KEY.h = 0; KEY.sig = ''; boxes.chips.innerHTML = ''; for (const q of boxes.pool) { q.e.style.display = 'none'; q.l.style.display = 'none'; } } document.body.classList.remove('s3on'); $('#hud').style.top = ''; C.applyLayers();
}
// the player was closed or "3D follows" was switched off: show the finished picture of the case again
export function rest() { if (!ST) return; clearOv(); hidemap(); ST.phase = 'open'; Object.assign(ST, {L0:1, L1:1, T0:0, T1:0, ph:1, cap:ST.def.c}); go('focus'); capt(); }
window.STAGE3D = {state, act, go, stop, rest, STAGE, ACT};   // walk3d.js draws its generic effects only where this does not exist
