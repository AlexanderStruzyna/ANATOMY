// Core viewer for the nervous system simulator: loads the BodyParts3D body and brain (ns.bin), builds the spinal cord,
// dura, roots, ganglia, plexuses and nerves as tubes from nerves.json, colours the skin by dermatome / cutaneous nerve /
// deficit, colours muscles by root or weakness, and animates nerve impulses travelling along the real paths.
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js?v=802';
import {crown} from './twigs.js?v=802';
export {THREE};

export const S = {parts:[], byId:{}, meshes:[], nerves:{}, nerveList:[], cord:null, layer:{}, listeners:{}, skin:null, meta:null, N:null,
  map:'none', cut:{on:false, n:new THREE.Vector3(0, 0, -1), d:0}, pulses:[], hl:new Set(), muscleCol:null, see:0};
export const LAYERS = [
  {id:'skin', name:'Skin', on:false},
  {id:'muscle', name:'Muscles', on:false},
  {id:'bone', name:'Skeleton', on:true},
  {id:'brain', name:'Brain and brainstem', on:true},
  {id:'cord', name:'Spinal cord and dura', on:true},
  {id:'root', name:'Nerve roots and ganglia', on:true},
  {id:'plexus', name:'Plexuses', on:true},
  {id:'nerve', name:'Peripheral nerves', on:true},
  {id:'cranial', name:'Cranial nerves', on:true},
  {id:'auto', name:'Autonomic (sympathetic chain, ganglia, splanchnic nerves, plexuses)', on:true},
  {id:'ramus', name:'Dorsal rami (back)', on:false},
];
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);

let renderer, scene, camera, controls, stage, root, cutPlane, raycaster = new THREE.Raycaster(), clock = new THREE.Clock();
const xPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e4);      // the same cut for the extra parts of more3d.js, far away while nothing is cut
export const get = () => ({renderer, scene, camera, controls, root});

// ---------------- materials ----------------
const NOISE = `
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*0.5+vn(p*2.03+3.1)*0.3+vn(p*4.07+7.7)*0.2; }`;
export const U = {uT:{value:0}, uSkinA:{value:1}, uOver:{value:0}, uSee:{value:0}, uGlass:{value:0}, uTenCol:{value:new THREE.Color(0xd6cdba)}};
const MUSCLE = 0x8e3b32;
function surface(mat, kind) {
  // procedural micro-detail: pores on skin, fibres on muscle, fascicles on nerves, gyral sheen on brain
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + (kind === 'skin' ? '\nattribute vec4 ovc; varying vec4 vOv;' : kind === 'muscle' ? '\nattribute float aT; varying float vT;' : ''))
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;' + (kind === 'skin' ? '\nvOv = ovc;' : kind === 'muscle' ? '\nvT = aT;' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uT,uOver,uSee,uGlass;' + (kind === 'skin' ? '\nvarying vec4 vOv;' : kind === 'muscle' ? '\nvarying float vT; uniform vec3 uTenCol;' : '') + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + ({
        skin:`\n#ifdef R3D_TONE\nfloat n=0.5;\n#else\nfloat n=fbm(vW*2.2);\n#endif\ndiffuseColor.rgb*=0.93+0.1*n; diffuseColor.rgb=mix(diffuseColor.rgb, vOv.rgb, vOv.a*uOver); diffuseColor.a=mix(diffuseColor.a, mix(0.07, 0.72, vOv.a), uGlass);`,
        muscle:`float tk=smoothstep(0.3,0.6,vT);
#ifdef R3D_TONE
 #define R3D_SOFT tk
 { float qs=vR3dP.x+vR3dP.z*0.7; tk=smoothstep(0.3,0.6,vT+0.2*vn(vec3(qs*4.0,1.5,2.5))+0.14*vn(vec3(qs*13.0,3.5,4.5))-0.17); }      // strands of red run out into the white
#else
 float f=vn(vec3(vW.x*1.5,vW.y*9.0,vW.z*1.5)); diffuseColor.rgb*=0.8+0.3*f;
#endif
 diffuseColor.rgb=mix(diffuseColor.rgb,uTenCol,tk);`,
        nerve:`float f=vn(vec3(vW.x*14.0,vW.y*3.0,vW.z*14.0)); diffuseColor.rgb*=0.86+0.22*f;`,
        brain:`float g=fbm(vW*3.5); diffuseColor.rgb*=0.82+0.28*g;`,
        bone:`float g=fbm(vW*4.0); diffuseColor.rgb*=0.9+0.14*g;`}[kind] || ''));
  };
  mat.customProgramCacheKey = () => 'ns-' + kind;
  return mat;
}
export const MAT = {};
function mats() {
  MAT.skin = surface(new THREE.MeshPhysicalMaterial({color:0xd9a88c, roughness:0.62, sheen:0.4, sheenColor:new THREE.Color(0xffd0c0), sheenRoughness:0.6, transparent:true, opacity:1, side:THREE.FrontSide}), 'skin');
  MAT.bone = surface(new THREE.MeshStandardMaterial({color:0xc9c0ad, roughness:0.75, metalness:0, transparent:true, opacity:1}), 'bone');
  MAT.cart = surface(new THREE.MeshStandardMaterial({color:0xaeb9b4, roughness:0.45, transparent:true, opacity:1}), 'bone');
  MAT.ten = surface(new THREE.MeshStandardMaterial({color:0xf0e9dc, roughness:0.5, transparent:true, opacity:1}), 'bone');
  MAT.brain = surface(new THREE.MeshPhysicalMaterial({color:0xe3a3ad, roughness:0.5, clearcoat:0.25, clearcoatRoughness:0.5}), 'brain');
  MAT.wm = surface(new THREE.MeshStandardMaterial({color:0xcf8f9a, roughness:0.6}), 'brain');
  MAT.cbl = surface(new THREE.MeshPhysicalMaterial({color:0xd99aa3, roughness:0.5, clearcoat:0.2}), 'brain');
  MAT.bs = surface(new THREE.MeshPhysicalMaterial({color:0xe8c7bd, roughness:0.5, clearcoat:0.2}), 'brain');
  MAT.deep = new THREE.MeshStandardMaterial({color:0xb7857f, roughness:0.6});
  MAT.vent = new THREE.MeshStandardMaterial({color:0x7fb3d9, roughness:0.3, transparent:true, opacity:0.75});
  MAT.chor = surface(new THREE.MeshPhysicalMaterial({color:0xb5483f, roughness:0.45, clearcoat:0.35}), 'brain');
  MAT.cn2 = surface(new THREE.MeshPhysicalMaterial({color:0xf1e6c4, roughness:0.4, clearcoat:0.4}), 'nerve');
  MAT.eye = new THREE.MeshPhysicalMaterial({color:0xf4f1ea, roughness:0.15, clearcoat:1});
  MAT.nerve = surface(new THREE.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.38, clearcoat:0.5, clearcoatRoughness:0.35, sheen:0.3, sheenColor:new THREE.Color(0xfff2c0)}), 'nerve');
  MAT.cord = surface(new THREE.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.35, clearcoat:0.5}), 'nerve');
  MAT.dura = new THREE.MeshPhysicalMaterial({color:0xcfe4f2, roughness:0.3, transparent:true, opacity:0.22, depthWrite:false, side:THREE.DoubleSide, clearcoat:0.6});
  MAT.drg = surface(new THREE.MeshPhysicalMaterial({color:0xf0d690, roughness:0.4, clearcoat:0.5}), 'nerve');
  MAT.pulse = new THREE.MeshBasicMaterial({color:0x8ff7ff, transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false});
  MAT.pulseS = new THREE.MeshBasicMaterial({color:0xffd36b, transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false});
  MAT.mark = new THREE.MeshBasicMaterial({color:0xff3b30, transparent:true, opacity:0.9, depthTest:false});
}
export const NCOL = {root:[1.0, 0.86, 0.36], spinal:[1.0, 0.8, 0.22], plexus:[1.0, 0.78, 0.12], nerve:[1.0, 0.8, 0.14], cranial:[1.0, 0.9, 0.42], auto:[0.55, 0.85, 0.4], ramus:[0.95, 0.78, 0.3], cut:[0.95, 0.85, 0.6], gang:[0.92, 0.66, 0.5]};
export const STATE_COL = {ok:null, hl:[0.25, 0.95, 1.0], les:[1.0, 0.16, 0.12], dist:[0.55, 0.52, 0.5], demy:[0.95, 0.42, 0.75], comp:[1.0, 0.55, 0.1], dim:[0.3, 0.28, 0.25]};

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=802').then(m => m.tune(renderer)).catch(() => {}); renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0e12);
  camera = new THREE.PerspectiveCamera(32, 1, 0.5, 2000); camera.position.set(0, 95, 330);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 88, 8); controls.enableDamping = true; controls.dampingFactor = 0.09;
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null, clip:[xPlane]};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 4; controls.maxDistance = 700; controls.zoomToCursor = true;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 1.15));
  const key = new THREE.DirectionalLight(0xfff3e6, 2.2); key.position.set(80, 160, 200); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 1.1); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 0.7); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  root = new THREE.Group(); scene.add(root);
  cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  mats();
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  renderer.setAnimationLoop(frame);
  hookPick();
}
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 42 : 32; camera.updateProjectionMatrix();
}

// ---------------- loading ----------------
export async function load(onProgress) {
  const meta = await (await fetch('meta.json?v=802')).json(); S.meta = meta;
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=802')).unpackMesh('ns.mpk?v=4', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('ns.bin?v=802'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // the same pack as text, for hosts that cannot serve .mpk or .bin files
      onProgress(0.2); const b64 = (await import('./nsbin.js?v=3')).default; onProgress(0.6);
      buf = await (await import('./meshpack.js?v=802')).unpackMesh(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
      if (!buf) throw new Error('this browser is too old to unpack the model (needs Safari 16.4+, Chrome 80+)');
    }
    const total = res && +res.headers.get('content-length') || 10694128;
    if (res && res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(0.95, got / total)); }
      buf = new Uint8Array(got); let o = 0; for (const ch of chunks) { buf.set(ch, o); o += ch.length; } buf = buf.buffer;
    } else if (res) buf = await res.arrayBuffer();
  }
  let off = 0;
  for (const p of meta.parts) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6;
    const idx = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    let attr = null; if (p.a) { attr = new Uint8Array(buf.slice(off, off + p.v * p.a)); off += p.v * p.a; if (off % 2) off++; }
    const pos = new Float32Array(p.v * 3), s = [0, 1, 2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.lo[k] + q[i * 3 + k] * s[k];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingBox();
    const ln = p.n.toLowerCase();
    const part = {id:p.id, name:p.n, c:p.c, geo:g, attr, side:/\bright\b/.test(ln) ? 'R' : /\bleft\b/.test(ln) ? 'L' : 'M', base:ln.replace(/\b(right|left)\b ?/g, '').trim()};
    S.parts.push(part); S.byId[p.id] = part;
  }
  build();
  const N = await (await fetch('nerves.json?v=802')).json(); S.N = N;
  buildNerves(N); onProgress(1);
  applyLayers(); emit('loaded');
  import('../teeth3d.js?v=1').then(m => m.teeth(THREE)).then(L => {     // the jaws of the pack are empty
    MAT.tooth = surface(new THREE.MeshStandardMaterial({color:0xe6dcc6, roughness:0.35, metalness:0, transparent:true, opacity:1}), 'bone'); MAT.tooth.clippingPlanes = MAT.bone.clippingPlanes;
    L.forEach((t, i) => { const p = {id:'tooth' + i, name:t.n, c:'bone', geo:t.geo, attr:null, side:/^Right/.test(t.n) ? 'R' : 'L', base:t.n.replace(/^(Right|Left) /, '').toLowerCase(), layer:LAYER_OF('bone')}; p.mesh = new THREE.Mesh(t.geo, MAT.tooth); p.mesh.userData.cat = 'tooth'; p.mesh.userData.part = p; S.parts.push(p); S.byId[p.id] = p; root.add(p.mesh); S.meshes.push(p.mesh); });
    applyLayers();
  }).catch(e => console.warn('teeth', e));
  tendons().catch(e => console.warn('tendon data', e));
}
// which part of every muscle is tendon: the muscles are the same meshes, in the same order, as in the bones simulator
async function tendons() {
  const {default:b64} = await import('../musculoskeletal/tendon.js?v=801');
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const w = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let o = 0;
  for (const p of S.parts) if (p.c === 'muscle') { const n = p.geo.attributes.position.count; p.geo.setAttribute('aT', new THREE.BufferAttribute(Float32Array.from(w.subarray(o, o + n), x => x / 255), 1)); o += n; }
}
const LAYER_OF = c => ({skin:'skin', bone:'bone', cartilage:'bone', connective:'muscle', muscle:'muscle', organ:'brain', wm:'brain', cbl:'brain', bs:'brain', deep:'brain', vent:'brain', chor:'brain', cn2:'cranial', gyr:'brain'}[c] || 'bone');
function build() {
  for (const p of S.parts) {
    let m;
    if (p.c === 'skin') { m = MAT.skin; const n = p.geo.attributes.position.count; p.geo.setAttribute('ovc', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); S.skin = p; }
    else if (p.c === 'muscle') { m = surface(new THREE.MeshStandardMaterial({color:MUSCLE, roughness:0.55}), 'muscle'); }
    else if (p.c === 'organ') m = MAT.eye;
    else if (p.c === 'cartilage') m = MAT.cart;
    else if (p.c === 'connective') m = MAT.ten;
    else if (p.c === 'gyr') m = MAT.brain;
    else m = MAT[p.c] || MAT.bone;
    const mesh = new THREE.Mesh(p.geo, m); mesh.userData.part = p; p.mesh = mesh; p.layer = LAYER_OF(p.c);
    if (p.c === 'skin') mesh.renderOrder = 5;
    root.add(mesh); S.meshes.push(mesh);
  }
}

// ---------------- nerves, cord, dura ----------------
function tubeGeo(pts, r, tens = 0.35, seg) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal', tens);
  const len = curve.getLength(); const n = seg || Math.max(8, Math.min(220, Math.round(len * 2.2)));
  const g = new THREE.TubeGeometry(curve, n, r, r > 0.15 ? 10 : 7, false);
  const cnt = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3));
  return {g, curve, len, n};
}
export const GROUP_LAYER = {root:'root', spinal:'root', ramus:'ramus', plexus:'plexus', nerve:'nerve', cranial:'cranial', auto:'auto'};
// a nerve as a round cord: rings lie close together only where it bends, it opens softly into the nerve it leaves,
// and it thins out to a fine closed tip where it ends (d.e = how the start and the end look, 3 * start + end: 0 round, 1 flare, 2 fine tip),
// or splits up into a crown of fine branches in its muscle or under the skin (d.f, see twigs.js)
const CEN = Math.pow, _q = new Float64Array(12);
function nerveTube(d) {
  const P = d.pts, L = P.length, X = [], Y = [], Z = [], W = [0], r = d.r;
  const at = (i, k) => i < 0 ? 2 * P[0][k] - P[1][k] : i >= L ? 2 * P[L - 1][k] - P[L - 2][k] : P[i][k];
  for (let i = 0; i < L - 1; i++) {   // the same centripetal curve as three.js draws, read off every 0.12 cm
    let a = 0, b = 0, c = 0; for (let k = 0; k < 3; k++) { a += (at(i, k) - at(i - 1, k)) ** 2; b += (at(i + 1, k) - at(i, k)) ** 2; c += (at(i + 2, k) - at(i + 1, k)) ** 2; }
    const m = Math.max(1, Math.ceil(Math.sqrt(b) / 0.12)); let d0 = CEN(a, 0.25), d1 = CEN(b, 0.25), d2 = CEN(c, 0.25); if (d1 < 1e-4) d1 = 1; if (d0 < 1e-4) d0 = d1; if (d2 < 1e-4) d2 = d1;
    for (let k = 0; k < 3; k++) {
      const p0 = at(i - 1, k), p1 = at(i, k), p2 = at(i + 1, k), p3 = at(i + 2, k), t1 = ((p1 - p0) / d0 - (p2 - p0) / (d0 + d1) + (p2 - p1) / d1) * d1, t2 = ((p2 - p1) / d1 - (p3 - p1) / (d1 + d2) + (p3 - p2) / d2) * d1;
      _q[k * 4] = p1; _q[k * 4 + 1] = t1; _q[k * 4 + 2] = 3 * (p2 - p1) - 2 * t1 - t2; _q[k * 4 + 3] = 2 * (p1 - p2) + t1 + t2;
    }
    for (let j = 0; j < m; j++) { const t = j / m; X.push(_q[0] + t * (_q[1] + t * (_q[2] + t * _q[3]))); Y.push(_q[4] + t * (_q[5] + t * (_q[6] + t * _q[7]))); Z.push(_q[8] + t * (_q[9] + t * (_q[10] + t * _q[11]))); }
  }
  X.push(P[L - 1][0]); Y.push(P[L - 1][1]); Z.push(P[L - 1][2]);
  const N = X.length; for (let i = 1; i < N; i++) W.push(W[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1], Z[i] - Z[i - 1]));
  const len = W[N - 1] || 1e-3, e0 = (d.e || 0) / 3 | 0, e1 = d.f ? 0 : (d.e || 0) % 3, fine = Math.min(len * 0.45, Math.max(0.5, r * 9)), sides = r > 0.2 ? 14 : r > 0.1 ? 11 : r > 0.045 ? 8 : 6;
  // places of the rings along the nerve
  const need = [0]; let li = 0, turn = r > 0.1 ? 0.09 : 0.11, dir = (i, out) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), x = X[b] - X[a], y = Y[b] - Y[a], z = Z[b] - Z[a], l = Math.hypot(x, y, z) || 1; out[0] = x / l; out[1] = y / l; out[2] = z / l; return out; };
  const A = dir(0, []), B = [0, 0, 0]; for (let i = 1; i < N - 1; i++) { dir(i, B); const c = A[0] * B[0] + A[1] * B[1] + A[2] * B[2]; if (Math.acos(Math.min(1, c)) > turn || W[i] - W[li] > 1.5) { need.push(W[i]); li = i; A[0] = B[0]; A[1] = B[1]; A[2] = B[2]; } }
  const add = e0 === 1 ? [0.7, 1.6, 3, 5] : e0 === 2 ? [] : [0.5], end = e1 === 1 ? [0.7, 1.6, 3, 5] : e1 === 2 ? [] : [0.5];
  for (const k of add) if (k * r < len * 0.45) need.push(k * r); for (const k of end) if (k * r < len * 0.45) need.push(len - k * r);
  if (e0 === 2) for (const k of [0.04, 0.2, 0.5, 1]) need.push(fine * k); if (e1 === 2) for (const k of [0.04, 0.2, 0.5, 1]) need.push(len - fine * k);
  need.push(len); need.sort((a, b) => a - b); const R = [0]; for (const w of need) if (w - R[R.length - 1] > Math.min(0.02, len * 0.02)) R.push(w); R[R.length - 1] = len;
  const rad = w => { let k = len > 12 ? 1.05 - 0.14 * w / len : 1; if (e0 === 1) k *= 1 + 0.5 * Math.exp(-w / (r * 1.5)); if (e1 === 1) k *= 1 + 0.5 * Math.exp(-(len - w) / (r * 1.5));
    if (e0 === 2 && w < fine) k *= 0.3 + 0.7 * Math.sqrt(w / fine); if (e1 === 2 && len - w < fine) k *= 0.3 + 0.7 * Math.sqrt((len - w) / fine); if (d.f && len - w < fine) k *= 0.8 + 0.2 * (len - w) / fine; return r * k; };
  const tw = d.f ? crown(d.k, P[L - 1], [0, 1, 2].map(k => [X, Y, Z][k][N - 1] - [X, Y, Z][k][Math.max(0, N - 3)]), r, d.f) : [], TS = 4; let tv = 0, ti = 0; for (const b of tw) { tv += b.r.length * TS + 1; ti += ((b.r.length - 1) * 6 + 3) * TS; }
  const n = R.length + 1, mv = (n + 1) * sides, pos = new Float32Array((mv + tv) * 3), nor = new Float32Array((mv + tv) * 3), uv = new Float32Array((mv + tv) * 2), us = new Float32Array(n + 1), T = [0, 0, 0], U = [0, 0, 0]; let i = 0, o = 0;
  for (let q = 0; q <= n; q++) {        // the first and the last ring close the ends
    const cap = q === 0 ? -1 : q === n ? 1 : 0, w = cap ? (q ? len : 0) : R[q - 1]; us[q] = w / len; if (q === 1) i = 0;
    while (i < N - 2 && W[i + 1] < w) i++;
    const f = Math.min(1, Math.max(0, (w - W[i]) / ((W[i + 1] - W[i]) || 1))), rr = cap ? 0 : rad(w); dir(i, A); dir(Math.min(N - 1, i + 1), B); let l = 0; for (let k = 0; k < 3; k++) T[k] = A[k] + (B[k] - A[k]) * f; l = Math.hypot(...T) || 1; T[0] /= l; T[1] /= l; T[2] /= l;
    if (q === 0) { if (Math.abs(T[2]) > 0.9) U[0] = 1; else U[2] = 1; }
    const uT = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U[0] -= uT * T[0]; U[1] -= uT * T[1]; U[2] -= uT * T[2]; l = Math.hypot(...U) || 1; U[0] /= l; U[1] /= l; U[2] /= l;
    const bx = T[1] * U[2] - T[2] * U[1], by = T[2] * U[0] - T[0] * U[2], bz = T[0] * U[1] - T[1] * U[0], push = cap * rad(w) * 0.6, x = X[i] + (X[i + 1] - X[i]) * f + T[0] * push, y = Y[i] + (Y[i + 1] - Y[i]) * f + T[1] * push, z = Z[i] + (Z[i + 1] - Z[i]) * f + T[2] * push;
    for (let j = 0; j < sides; j++, o += 3) { const a = j / sides * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nx = U[0] * c + bx * s, ny = U[1] * c + by * s, nz = U[2] * c + bz * s;
      pos[o] = x + nx * rr; pos[o + 1] = y + ny * rr; pos[o + 2] = z + nz * rr; nor[o] = cap ? T[0] * cap : nx; nor[o + 1] = cap ? T[1] * cap : ny; nor[o + 2] = cap ? T[2] * cap : nz; uv[o / 3 * 2] = us[q]; uv[o / 3 * 2 + 1] = j / sides; }
  }
  const idx = new Uint16Array(n * sides * 6 + ti); o = 0;
  for (let q = 0; q < n; q++) for (let j = 0; j < sides; j++) { const a = q * sides + j, b = q * sides + (j + 1) % sides, c = a + sides, e = b + sides; if (q) { idx[o++] = a; idx[o++] = b; idx[o++] = c; } if (q < n - 1) { idx[o++] = b; idx[o++] = e; idx[o++] = c; } }
  let v = mv; for (const b of tw) {      // the crown: rings of four points, a tip at the end. uv: the way along the nerve goes on (over 1), 2 marks the crown
    const x = b.x, m = b.r.length, w0 = Math.hypot(x[0] - P[L - 1][0], x[1] - P[L - 1][1], x[2] - P[L - 1][2]), dw = Math.hypot(x[3] - x[0], x[4] - x[1], x[5] - x[2]);
    for (let q = 0; q < m; q++) {
      const a = Math.max(0, q - 1) * 3, e = Math.min(m - 1, q + 1) * 3; for (let k = 0; k < 3; k++) T[k] = x[e + k] - x[a + k]; let l = Math.hypot(...T) || 1; for (let k = 0; k < 3; k++) T[k] /= l;
      if (!q) { U[0] = U[1] = U[2] = 0; U[Math.abs(T[0]) < 0.6 ? 0 : 1] = 1; } const uT = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; for (let k = 0; k < 3; k++) U[k] -= uT * T[k]; l = Math.hypot(...U) || 1; for (let k = 0; k < 3; k++) U[k] /= l;
      const W3 = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]];
      for (let j = 0; j < TS; j++) { const c = [1, 0, -1, 0][j], s = [0, 1, 0, -1][j]; for (let k = 0; k < 3; k++) { const h = U[k] * c + W3[k] * s; pos[(v + q * TS + j) * 3 + k] = x[q * 3 + k] + h * b.r[q]; nor[(v + q * TS + j) * 3 + k] = h; } uv[(v + q * TS + j) * 2] = 1 + (w0 + q * dw) / len; uv[(v + q * TS + j) * 2 + 1] = 2; }
      if (q < m - 1) for (let j = 0; j < TS; j++) { const a0 = v + q * TS + j, b0 = v + q * TS + (j + 1) % TS; idx[o++] = a0; idx[o++] = b0; idx[o++] = a0 + TS; idx[o++] = b0; idx[o++] = b0 + TS; idx[o++] = a0 + TS; }
    }
    const z = v + m * TS; for (let k = 0; k < 3; k++) { pos[z * 3 + k] = x[(m - 1) * 3 + k] + T[k] * b.r[m - 1] * 1.5; nor[z * 3 + k] = T[k]; } uv[z * 2] = 1 + (w0 + m * dw) / len; uv[z * 2 + 1] = 2; for (let j = 0; j < TS; j++) { idx[o++] = z - TS + j; idx[o++] = z - TS + (j + 1) % TS; idx[o++] = z; }
    v = z + 1;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length), 3)); g.setIndex(new THREE.BufferAttribute(idx.slice(0, o), 1));
  return {g, curve: new THREE.CatmullRomCurve3(P.map(V3), false, 'centripetal', 0.35), len, n, us, mv};
}
function buildNerves(N) {
  for (const d of N.nerves) {
    const t = d.ganglion ? tubeGeo(d.pts, d.r, 0.35, 24) : nerveTube(d);
    if (d.ganglion) {   // fusiform swelling: taper the tube to closed ends
      const p = t.g.attributes.position, rings = t.n + 1, rs = p.count / rings, v = new THREE.Vector3();
      for (let i = 0; i < rings; i++) { const u = i / t.n, c = t.curve.getPointAt(u), k = Math.max(0.08, Math.sin(Math.PI * u)) ** 0.6;
        for (let j = 0; j < rs; j++) { v.fromBufferAttribute(p, i * rs + j).sub(c).multiplyScalar(k).add(c); p.setXYZ(i * rs + j, v.x, v.y, v.z); } }
      t.g.computeVertexNormals(); t.g.deleteAttribute('uv');
    }
    const mesh = new THREE.Mesh(t.g, MAT.nerve); mesh.userData.nerve = d;
    const ob = {d, mesh, curve:t.curve, len:t.len, n:t.n, us:t.us, mv:t.mv, base:d.ganglion ? NCOL.gang : NCOL[d.g] || NCOL.nerve, state:null, layer:GROUP_LAYER[d.g] || 'nerve'};
    S.nerves[d.k] = ob; S.nerveList.push(ob); root.add(mesh); paintNerve(ob);
    if (d.drg) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), MAT.drg); s.scale.set(0.28, 0.2, 0.2); s.position.copy(V3(d.drg)); s.userData.nerve = d; s.userData.drg = 1; ob.drg = s; root.add(s); }
  }
  // the cord's centre line as a path for impulses (top = 0, conus = 1)
  { const cc = new THREE.CatmullRomCurve3(N.cord.map(x => V3(x.p))); S.nerves.cordline = {d:{k:'cordline', n:'Spinal cord'}, curve:cc, len:cc.getLength(), n:1, base:[1, 1, 1]}; }
  // spinal cord: elliptical tube with real enlargements, coloured per segment
  const C = N.cord, ring = 18, pos = [], col = [], segv = [], idx = [];
  const segs = Object.entries(N.seg).sort((a, b) => b[1].y - a[1].y);
  for (let i = 0; i < C.length; i++) {
    const p = V3(C[i].p), q = V3(C[Math.min(C.length - 1, i + 1)].p), o = V3(C[Math.max(0, i - 1)].p);
    const tg = q.clone().sub(o).normalize(), x = new THREE.Vector3(1, 0, 0), z = new THREE.Vector3().crossVectors(x, tg).normalize().negate();
    let si = 0; for (let k = 0; k < segs.length; k++) if (p.y <= segs[k][1].y + 0.0001) si = k;
    for (let j = 0; j < ring; j++) {
      const a = j / ring * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      // anterior median fissure and dorsal sulcus: a small notch front and back
      const notch = 1 - 0.12 * Math.exp(-((a - Math.PI / 2) ** 2) * 40) - 0.06 * Math.exp(-((a - 3 * Math.PI / 2) ** 2) * 40);
      pos.push(...p.clone().addScaledVector(x, c * C[i].w).addScaledVector(z, s * C[i].d * notch).toArray()); col.push(0.96, 0.94, 0.88); segv.push(si);
    }
  }
  for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < ring; j++) { const a = i * ring + j, b = i * ring + (j + 1) % ring, c = a + ring, d = b + ring; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  S.cord = new THREE.Mesh(g, MAT.cord); S.cord.userData.cord = 1; S.cordSeg = segv; S.segNames = segs.map(s => s[0]); root.add(S.cord);
  // filum terminale and conus
  const fil = tubeGeo(N.filum, 0.05); fil.g.attributes.color.array.fill(0.92); S.filum = new THREE.Mesh(fil.g, MAT.cord); root.add(S.filum);
  // dura and arachnoid: translucent sac ending at S2
  const D = N.dura, dp = [], di = [], rr = 20;
  for (let i = 0; i < D.length; i++) { const p = V3(D[i].p); for (let j = 0; j < rr; j++) { const a = j / rr * Math.PI * 2; dp.push(p.x + Math.cos(a) * D[i].r, p.y, p.z + Math.sin(a) * D[i].r * 0.85); } }
  for (let i = 0; i < D.length - 1; i++) for (let j = 0; j < rr; j++) { const a = i * rr + j, b = i * rr + (j + 1) % rr; di.push(a, a + rr, b, b, a + rr, b + rr); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); dg.setIndex(di); dg.computeVertexNormals();
  S.dura = new THREE.Mesh(dg, MAT.dura); S.dura.renderOrder = 4; root.add(S.dura);
}
// colour a nerve tube along its length: state = {from:0..1 (fraction), col:[r,g,b]} list, or null for normal
export function paintNerve(ob) {
  const c = ob.mesh.geometry.attributes.color, segs = ob.n + 1, mv = ob.mv || c.count, rs = mv / segs;
  for (let i = 0; i < segs; i++) {
    const u = ob.us ? ob.us[i] : i / ob.n; let col = ob.base;
    if (S.hl.has(ob.d.k)) col = STATE_COL.hl;
    if (ob.state) for (const s of ob.state) if (u >= s.from && u <= (s.to ?? 1)) col = s.col;
    for (let j = 0; j < rs; j++) c.setXYZ(i * rs + j, col[0], col[1], col[2]);
    if (i === segs - 1) for (let j = mv; j < c.count; j++) c.setXYZ(j, col[0], col[1], col[2]);     // its crown
  }
  c.needsUpdate = true;
}
// the sick skin stays readable while the healthy skin turns to glass (uGlassSkin 1)
export const skinGlass = v => { U.uGlass.value = v; MAT.skin.userData.glass = v > 0.5; };   // no hair on glass (head3d.js)
export function setNerveState(key, state) { const ob = S.nerves[key]; if (!ob) return; ob.state = state; paintNerve(ob); }
export function clearNerveStates() { for (const ob of S.nerveList) if (ob.state) { ob.state = null; paintNerve(ob); } }
export function highlight(keys) {
  const old = [...S.hl]; S.hl = new Set(keys || []);
  for (const k of new Set([...old, ...S.hl])) if (S.nerves[k]) paintNerve(S.nerves[k]);
}
export function paintCord(fn) {   // fn(segName) -> [r,g,b] or null
  const c = S.cord.geometry.attributes.color;
  for (let i = 0; i < c.count; i++) { const k = S.segNames[S.cordSeg[i]], v = fn ? fn(k) : null; const col = v || [0.96, 0.94, 0.88]; c.setXYZ(i, col[0], col[1], col[2]); }
  c.needsUpdate = true;
}

// ---------------- layers and visibility ----------------
export function setLayer(id, v) { S.layer[id] = v; applyLayers(); emit('layers'); }
export function applyLayers() {
  for (const m of S.meshes) m.visible = (!!S.layer[m.userData.part.layer] || !!S.showParts?.has(m.userData.part)) && !S.hiddenParts?.has(m.userData.part.id);
  for (const ob of S.nerveList) { const v = !!S.layer[ob.layer]; ob.mesh.visible = v; if (ob.drg) ob.drg.visible = v; }
  if (S.cord) { S.cord.visible = S.filum.visible = S.layer.cord; S.dura.visible = S.layer.cord && !S.noDura; }
  MAT.skin.opacity = S.see ? 0.28 : 1; MAT.skin.transparent = !!S.see; MAT.skin.depthWrite = !S.see; MAT.skin.needsUpdate = true;      // (solid skin is drawn with the solid parts: otherwise the soft shade in the creases of what lies under it shows on it)
  for (const k of ['bone', 'cart', 'ten']) { MAT[k].opacity = S.ghost ? 0.22 : 1; MAT[k].depthWrite = !S.ghost; }
  S.stageVis && S.stageVis();   // an open case decides what is glass, hidden or solid (stage3d.js)
}
export function setSee(v) { S.see = v; applyLayers(); }
export function setGhost(v) { S.ghost = v; applyLayers(); }
// skin overlay colours: fn(vertexIndex, dermIdx, cutIdx) -> [r,g,b,a]
export function paintSkin(fn) {
  const p = S.skin, a = p.geo.attributes.ovc, n = a.count, at = p.attr;
  const pos = p.geo.attributes.position.array;
  for (let i = 0; i < n; i++) { const c = fn ? fn(i, at[i * 3], at[i * 3 + 1], at[i * 3 + 2], pos[i * 3] < 0 ? 'R' : 'L') : null; if (c) a.setXYZW(i, c[0], c[1], c[2], c[3] ?? 1); else a.setXYZW(i, 0, 0, 0, 0); }
  a.needsUpdate = true; U.uOver.value = fn ? 1 : 0;
}
export function paintMuscles(fn) {   // fn(part) -> hex colour or null
  for (const p of S.parts) if (p.c === 'muscle') { const c = fn ? fn(p) : null; p.mesh.material.color.set(c ?? MUSCLE); }
}

// ---------------- cut plane ----------------
export function setCut(on, normal, d) {
  S.cut.on = on; if (normal) S.cut.n.copy(normal); if (d != null) S.cut.d = d;
  cutPlane.normal.copy(S.cut.n); cutPlane.constant = S.cut.d; xPlane.copy(cutPlane); if (!on) xPlane.constant = 1e4;
  const planes = on ? [cutPlane] : [];
  for (const m of S.meshes) if (m.userData.part.c !== 'gyr' || true) { m.material.clippingPlanes = planes; m.material.clipShadows = true; }
  for (const k of ['skin', 'bone', 'cart', 'ten', 'brain', 'wm', 'cbl', 'bs', 'deep', 'vent', 'chor']) { MAT[k].clippingPlanes = planes; MAT[k].needsUpdate = true; }
  MAT.dura.clippingPlanes = planes; MAT.dura.needsUpdate = true;
}

// ---------------- camera ----------------
let tween = null;
export function flyTo(target, dist, dir, ms = 900) {
  const d = (dir || new THREE.Vector3(0, 0.05, 1)).clone().normalize();
  tween = {t0:performance.now(), ms, ft:controls.target.clone(), fp:camera.position.clone(), tt:target.clone(), tp:target.clone().add(d.multiplyScalar(dist))};
}
export function project(p) {
  const v = p.clone().project(camera), w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  return {x:(v.x + 1) / 2 * w, y:(1 - v.y) / 2 * h, behind:v.z > 1};
}

// ---------------- impulses ----------------
// a glowing packet that runs along a list of nerve keys (each optionally reversed); kind 'm' motor (cyan), 's' sensory (gold)
export function impulse(route, kind = 'm', speed = 60, opts = {}) {
  const segs = route.map(r => { const ob = S.nerves[r.k || r]; return ob ? {ob, rev:!!r.rev, upto:r.upto ?? 1, from:r.from ?? 0} : null; }).filter(Boolean);
  if (!segs.length) return;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(opts.size || 0.32, 12, 8), kind === 's' ? MAT.pulseS : MAT.pulse); mesh.renderOrder = 20;
  const glow = new THREE.Mesh(new THREE.SphereGeometry((opts.size || 0.32) * 2.6, 12, 8), new THREE.MeshBasicMaterial({color:kind === 's' ? 0xffb02e : 0x2ee6ff, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false}));
  mesh.add(glow); root.add(mesh);
  S.pulses.push({segs, i:0, u:0, mesh, speed, block:opts.block, onEnd:opts.onEnd, delay:opts.delay || 0, t0:performance.now()});
}
function stepPulses(dt) {
  for (const p of [...S.pulses]) {
    if (performance.now() - p.t0 < p.delay) { p.mesh.visible = false; continue; } p.mesh.visible = true;
    const s = p.segs[p.i]; const span = (s.upto - s.from) * s.ob.len; p.u += dt * p.speed / Math.max(span, 0.5);
    if (p.block && p.block.k === s.ob.d.k) {   // the injured place, if the signal has it still ahead on this stretch
      const frac = (s.rev ? s.upto - p.block.u : p.block.u - s.from) / Math.max(1e-6, s.upto - s.from);
      if (frac >= 0 && frac <= 1 && p.u >= frac) { p.u = frac; p.stuck = (p.stuck || 0) + dt; p.mesh.scale.setScalar(1 + Math.sin(p.stuck * 20) * 0.4); if (p.stuck > 0.9) { kill(p); continue; } }
    }
    if (p.u >= 1) { p.i++; p.u = 0; if (p.i >= p.segs.length) { kill(p); p.onEnd && p.onEnd(); continue; } }
    const ss = p.segs[p.i], u = ss.rev ? ss.upto - (ss.upto - ss.from) * p.u : ss.from + (ss.upto - ss.from) * p.u;
    p.mesh.position.copy(ss.ob.curve.getPointAt(Math.min(1, Math.max(0, u))));
  }
}
function kill(p) { root.remove(p.mesh); p.mesh.geometry.dispose(); S.pulses.splice(S.pulses.indexOf(p), 1); }
export function clearPulses() { for (const p of [...S.pulses]) kill(p); }

// ---------------- markers ----------------
const marks = [];
export function mark(pos, col = 0xff3b30, r = 0.7, pulse = true) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.55, depthTest:false, blending:THREE.AdditiveBlending}));
  m.position.copy(pos); m.renderOrder = 30; m.userData.pulse = pulse; root.add(m); marks.push(m); return m;
}
export const getMarks = () => marks;
export function clearMarks() { for (const m of marks) root.remove(m); marks.length = 0; }
// standard exam points: small dots on the skin (list of {p:[x,y,z], col, sel})
let dots = null;
export function setDots(list) {
  if (dots) { root.remove(dots); dots.traverse(o => o.geometry?.dispose()); dots = null; }
  if (!list?.length) return;
  dots = new THREE.Group(); const g = new THREE.SphereGeometry(0.55, 12, 8), gs = new THREE.SphereGeometry(0.75, 14, 10), mats = {};
  for (const d of list) {
    const key = d.col + (d.sel ? 's' : ''); const mt = mats[key] || (mats[key] = new THREE.MeshBasicMaterial({color:d.col, transparent:true, opacity:d.sel ? 1 : 0.9, depthTest:true}));
    const m = new THREE.Mesh(d.sel ? gs : g, mt); m.position.set(d.p[0], d.p[1], d.p[2]); m.renderOrder = 25; dots.add(m);
  }
  root.add(dots);
}
// nearest skin vertex to a point: its dermatome, cutaneous nerve and distance attributes
export function skinAttrNear(p) {
  const a = S.skin.attr, q = S.skin.geo.attributes.position.array; let bi = 0, bd = Infinity;
  for (let i = 0; i < q.length; i += 3) { const dx = q[i] - p[0], dy = q[i + 1] - p[1], dz = q[i + 2] - p[2], d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; bi = i / 3; } }
  return {derm:a[bi * 3], cut:a[bi * 3 + 1], dist:a[bi * 3 + 2], side:q[bi * 3] < 0 ? 'R' : 'L'};
}

// ---------------- picking ----------------
function hookPick() {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY, t:performance.now()}; });
  el.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 600) return;
    const r = el.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(m, camera); raycaster.params.Mesh = {};
    const objs = [];
    for (const ob of S.nerveList) if (ob.mesh.visible) objs.push(ob.mesh);
    if (S.cord.visible) objs.push(S.cord);
    for (const mm of S.meshes) if (mm.visible && (mm.userData.part.c !== 'skin' || !S.see)) objs.push(mm);
    let hits = raycaster.intersectObjects(objs, false);
    if (S.cut.on) hits = hits.filter(h => cutPlane.distanceToPoint(h.point) >= -0.01 || h.object.userData.nerve || h.object.userData.cord);
    if (!hits.length) { emit('pick', null); return; }
    // nerves are thin: prefer a nerve hit if it is close behind the first surface
    const h0 = hits[0]; const nh = hits.find(h => (h.object.userData.nerve || h.object.userData.cord) && h.distance - h0.distance < 1.2);
    const h = nh || h0; emit('pick', {hit:h, nerve:h.object.userData.nerve, cord:h.object.userData.cord, part:h.object.userData.part, point:h.point, face:h.face, e});
  });
}
export function skinAttrAt(face) { const a = S.skin.attr, p = S.skin.geo.attributes.position.array; return {derm:a[face.a * 3], cut:a[face.a * 3 + 1], dist:a[face.a * 3 + 2], side:p[face.a * 3] < 0 ? 'R' : 'L'}; }

// ---------------- frame ----------------
const listeners = [];
export const onFrame = f => listeners.push(f);
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); U.uT.value += dt;
  if (tween) {
    const k = Math.min(1, (performance.now() - tween.t0) / tween.ms), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    controls.target.lerpVectors(tween.ft, tween.tt, e); camera.position.lerpVectors(tween.fp, tween.tp, e); if (k >= 1) tween = null;
  }
  for (const m of marks) if (m.userData.pulse) m.material.opacity = 0.35 + 0.3 * Math.sin(U.uT.value * 5);
  stepPulses(dt); controls.update(); for (const f of listeners) f(dt);      // the names are placed with the view of this picture
  controls.update(); S.before && S.before(renderer); renderer.render(scene, camera); S.after && S.after(renderer);   // S.after draws the magnified view of an open case
}
export function nerveAt(key, u) { const ob = S.nerves[key]; return ob ? ob.curve.getPointAt(Math.min(1, Math.max(0, u))) : null; }
export function centerOf(keys) { const b = new THREE.Box3(); for (const k of keys) { const ob = S.nerves[k]; if (ob) b.expandByObject(ob.mesh); } return b; }
