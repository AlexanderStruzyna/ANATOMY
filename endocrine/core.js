// Core viewer for the endocrine simulator: loads the BodyParts3D body, brain, organs and glands (endo.bin), draws the
// nerves, thyroid and adrenal vessels and the pituitary stalk from meta.json lines, and animates hormones travelling
// from each gland to its targets. Case states change the glands (enlarged, shrunken, overactive glow, underactive grey,
// nodules, tumours, bleeding) so the disease is visible on the model.
import {closer} from '../fitview.js?v=1';
import {smooth} from '../lump.js?v=1';
import * as THREE from './three.module.min.js';
import * as H3 from '../heart3d.js?v=5';
import * as VK from '../vesselkit.js?v=2';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=978';
import {thyroid} from './thyroid3d.js?v=978';
export {THREE};

export const S = {parts:[], byId:{}, glands:{}, lines:{}, anchors:{}, layer:{}, listeners:{}, see:2, sex:'m', t:0, flows:[], labelsOn:true, focus:false, state:{}};
export const LAYERS = [
  {id:'skin', name:'Skin', on:true},
  {id:'bone', name:'Skeleton', on:true},
  {id:'muscle', name:'Neck muscles', on:false},
  {id:'brain', name:'Brain', on:true},
  {id:'chest', name:'Heart and lungs', on:true},
  {id:'abd', name:'Gut, liver and spleen', on:true},
  {id:'uro', name:'Kidneys and bladder', on:true},
  {id:'ves', name:'Great vessels', on:true},
  {id:'nerve', name:'Nerves', on:true},
  {id:'repro', name:'Reproductive organs', on:true},
  {id:'gland', name:'Endocrine glands', on:true},
];
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let renderer, scene, camera, controls, stage, root, raycaster = new THREE.Raycaster(), clock = new THREE.Clock();
export const get = () => ({renderer, scene, camera, controls, root});

// ---------------- materials ----------------
const NOISE = `
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*0.5+vn(p*2.03+3.1)*0.3+vn(p*4.07+7.7)*0.2; }`;
// tissue texture by kind: lobulated glands, gyri-like brain, mottled liver, trabecular bone
const TEX = {
  skin:'\n#ifdef R3D_TONE\nfloat n=0.5;\n#else\nfloat n=fbm(vW*2.2);\n#endif\ndiffuseColor.rgb*=0.93+0.1*n;',
  bone:'float g=fbm(vW*4.0); diffuseColor.rgb*=0.9+0.14*g;',
  organ:'float n=fbm(vW*3.0); diffuseColor.rgb*=0.84+0.26*n;',
  gland:'float lob=1.0-abs(fbm(vW*10.0)*2.0-1.0); float n=fbm(vW*24.0); diffuseColor.rgb*=0.93-0.1*uLob+(0.05+0.18*uLob)*smoothstep(0.25,0.92,lob)+0.05*n; float vs=abs(fbm(vW*4.0+2.3)-0.5); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.42,0.06,0.07), smoothstep(0.03,0.0,vs)*0.5); float vs2=abs(fbm(vW*9.0+7.1)-0.5); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.5,0.1,0.1), smoothstep(0.018,0.0,vs2)*0.3);',
  brain:'float g=fbm(vW*5.0); diffuseColor.rgb*=0.8+0.3*g;',
  muscle:'\n#ifdef R3D_TONE\n diffuseColor.rgb*=0.91;\n#else\n float s=0.5+0.5*sin(vW.y*9.0+fbm(vW*3.0)*4.0); diffuseColor.rgb*=0.82+0.18*s;\n#endif\n',   // with real3d.js on, the fibers are drawn there
};
function surface(mat, kind) {
  mat.userData.lob = {value:0.5};   // how coarsely lobulated the surface is (1 = the pancreas, 0.3 = the smooth thyroid)
  mat.onBeforeCompile = sh => {
    sh.uniforms.uLob = mat.userData.lob;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uLob;' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (TEX[kind] || ''))
      .replace('#include <normal_fragment_maps>', kind === 'gland' || kind === 'organ' ? `#include <normal_fragment_maps>
vec3 dn = vec3(fbm(vW*14.0+1.3), fbm(vW*14.0+7.1), fbm(vW*14.0+3.7)) - 0.5; normal = normalize(normal + dn*${kind === 'gland' ? '(0.08+0.42*uLob)' : '0.25'});` : '#include <normal_fragment_maps>');
  };
  mat.customProgramCacheKey = () => 'endo-' + kind;
  return mat;
}
const phys = (o, kind) => surface(new THREE.MeshPhysicalMaterial(o), kind);
// realistic tissue colours for each gland (fresh tissue, not textbook colours)
export const GCOL = {paraganglia:0xb7795a, thyroid:0x9c3a2c, parathyroid:0xc8913c, pituitary:0xc77d86, pituitaryP:0xe0b8b4, hypothal:0xd99aa6, pineal:0xa86a72, thymus:0xe2b9a2,
  adrenal:0xe0a238, pancreas:0xe6b48e, testis:0xeee3da, ovary:0xf0dcd0, heart:0x8e2a26, liver:0x6e2a1f, stomach:0xd88a7a, duodenum:0xd99a84, kidney:0x7a3328,
  lung:0xd99aa0, uterus:0xd98d8a, breast:0xf2cf8f};
const MAT = {};
function mats() {
  MAT.skin = phys({color:0xd9a88c, roughness:0.62, sheen:0.4, sheenColor:new THREE.Color(0xffd0c0), transparent:true, opacity:1}, 'skin');
  MAT.bone = phys({color:0xe3d8c0, roughness:0.68, transparent:true, opacity:0.28, depthWrite:false}, 'bone');
  MAT.cart = phys({color:0xb5c2bc, roughness:0.45, transparent:true, opacity:0.35, depthWrite:false}, 'bone');
  MAT.cart2 = phys({color:0xcad7d2, roughness:0.4, clearcoat:0.4, transparent:true, opacity:0.85}, 'bone');
  MAT.airway = phys({color:0xd8d0c2, roughness:0.4, clearcoat:0.4, transparent:true, opacity:0.85}, 'bone');      // the trachea and bronchi: their own material, so real3d.js can ring them (one shared material takes one look)
  MAT.eye = new THREE.MeshPhysicalMaterial({color:0xf4f1ea, roughness:0.15, clearcoat:1});
  MAT.muscle = phys({color:0xa8443c, roughness:0.55, transparent:true, opacity:0.75}, 'muscle');
  MAT.brain = phys({color:0xe6b3bb, roughness:0.5, clearcoat:0.25, transparent:true, opacity:0.22, depthWrite:false}, 'brain');
  MAT.deep = phys({color:0xcf9aa6, roughness:0.5, transparent:true, opacity:0.55, depthWrite:false}, 'brain');
  MAT.csf = new THREE.MeshPhysicalMaterial({color:0x7fc3e6, roughness:0.2, transparent:true, opacity:0.35, depthWrite:false});
  MAT.nerve = new THREE.MeshPhysicalMaterial({color:0xf2e08a, roughness:0.4, clearcoat:0.4});
  MAT.lung = new THREE.MeshPhysicalMaterial({color:0xc67c7c, roughness:0.6, transparent:true, opacity:0.14, depthWrite:false, side:THREE.DoubleSide});
  MAT.organ = phys({color:0xffffff, roughness:0.45, clearcoat:0.35, transparent:true, opacity:0.55, depthWrite:false}, 'organ');
  MAT.gut = phys({color:0xd9a08a, roughness:0.5, clearcoat:0.3, transparent:true, opacity:0.22, depthWrite:false}, 'organ');
  MAT.uro = phys({color:0xd8b04a, roughness:0.4, clearcoat:0.4, transparent:true, opacity:0.5, depthWrite:false}, 'organ');
  MAT.male = phys({color:0xd3a0a0, roughness:0.45, clearcoat:0.3, transparent:true, opacity:0.6, depthWrite:false}, 'organ');
  MAT.art = new THREE.MeshPhysicalMaterial({color:0xb42318, roughness:0.32, clearcoat:0.7, transparent:true, opacity:0.75});
  MAT.pa = new THREE.MeshPhysicalMaterial({color:0x4f4a96, roughness:0.35, clearcoat:0.6});     // pulmonary trunk and arteries: blue blood
  MAT.pv = new THREE.MeshPhysicalMaterial({color:0xb04a46, roughness:0.35, clearcoat:0.6});     // pulmonary veins: red blood
  MAT.vein = new THREE.MeshPhysicalMaterial({color:0x3d3a8a, roughness:0.35, clearcoat:0.6, transparent:true, opacity:0.7});
  MAT.stalk = phys({color:0xd99aa6, roughness:0.45}, 'gland');
  MAT.duct = new THREE.MeshPhysicalMaterial({color:0xf3e6b0, roughness:0.3, clearcoat:0.6});
  MAT.bile = new THREE.MeshPhysicalMaterial({color:0x7a8f2e, roughness:0.3, clearcoat:0.7});
  MAT.flow = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.95, depthTest:false, blending:THREE.AdditiveBlending});
  MAT.mass = phys({color:0xe9d2b6, roughness:0.5, clearcoat:0.3}, 'gland');
  MAT.blood = new THREE.MeshPhysicalMaterial({color:0x5a0a0c, roughness:0.3, clearcoat:0.8});
}
// the heart of the heart simulator (heart3d.js): fat in the grooves, coronary vessels sunk into it, squeezing and twisting with the pulse. c: where the middle of the shape was moved from
const HEART = [2, 123.7, 12.2], BEAT = {value:0}; let beatAt = 0;
function heartMat(c) {
  const m = new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:0.5, clearcoat:0.5, clearcoatRoughness:0.3, transparent:true, opacity:1}), at = c.toArray().map((x, k) => HEART[k] - x);
  m.onBeforeCompile = sh => { sh.uniforms.uBeat = BEAT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uBeat;'); H3.wear(sh, {at, beat:'uBeat', cut:true}); };
  m.customProgramCacheKey = () => 'endo-h3'; return m;
}
export function heartBeat(dt, hr) { beatAt = (beatAt + dt * hr / 60) % 1; BEAT.value = hr > 5 ? H3.pulse(beatAt, hr) : 0; }
const LOB = {pancreas:1, thymus:0.6, adrenal:0.5, ovary:0.5, paraganglia:0.4, parathyroid:0.35, thyroid:0.28, pituitary:0.3, pineal:0.3, testis:0.3, hypothal:0.2};   // how lobulated each gland's surface is
function glandMat(col, opacity = 1) {
  return phys({color:col, roughness:0.42, clearcoat:0.6, clearcoatRoughness:0.3, sheen:0.3, sheenColor:new THREE.Color(0xffd8d0), emissive:0x000000, transparent:opacity < 1, opacity}, 'gland');
}
// part class -> layer
const LAYER_OF = {skin:'skin', bone:'bone', cart:'bone', eye:'bone', muscle:'muscle', brain:'brain', deep:'brain', csf:'brain', nerve:'nerve', cart2:'chest', lung:'chest', heart:'chest',
  organ:'abd', gut:'abd', kidney:'uro', uro:'uro', male:'repro', repro:'repro', breast:'repro', art:'ves', vein:'ves', pa:'chest', pv:'chest', gland:'gland', para:'gland', duct:'gland'};

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=978').then(m => m.tune(renderer)).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 2000); camera.position.set(0, 100, 320);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 100, 8); controls.enableDamping = true; controls.dampingFactor = 0.09;
  H3.ready(THREE, renderer);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 1.5; controls.maxDistance = 700; controls.zoomToCursor = true;
  const es = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 32, 16), cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 50, c = 0.06 + 0.32 * Math.max(0, y) ** 1.5; cols.push(c * 1.02, c, c * 0.97); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true})));
  for (const [x, y, z, w, h, k] of [[0, 30, 30, 40, 14, 2.4], [-38, 12, -10, 10, 30, 1.2], [36, 8, 12, 12, 26, 0.9]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(k, k * 0.97, k * 0.92), side:THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b);
  }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bg = bc.getContext('2d'), gr = bg.createRadialGradient(128, 110, 10, 128, 128, 190);
  gr.addColorStop(0, '#22202e'); gr.addColorStop(0.55, '#121420'); gr.addColorStop(1, '#07080c'); bg.fillStyle = gr; bg.fillRect(0, 0, 256, 256);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 0.75));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.7); key.position.set(80, 160, 200); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 1.0); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 1.15); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  root = new THREE.Group(); scene.add(root);
  mats();
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  renderer.setAnimationLoop(frame);
  hookPick();
}
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 42 : 32; camera.updateProjectionMatrix();
}

// ---------------- loading ----------------
export async function load(onProgress) {
  const [meta, vkt] = await Promise.all([fetch('meta.json?v=4').then(r => r.json()), VK.tree('../vascular/')]); VKT = vkt;
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=978')).unpackMesh('endo.mpk?v=5', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('endo.bin?v=4'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // the same pack as text, for hosts that cannot serve .mpk or .bin files
      onProgress(0.2); const b64 = (await import('./endobin.js?v=4')).default; onProgress(0.6);
      buf = await (await import('./meshpack.js?v=978')).unpackMesh(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
      if (!buf) throw new Error('this browser is too old to unpack the model (needs Safari 16.4+, Chrome 80+)');
    }
    const total = res && +res.headers.get('content-length') || 3720000;
    if (res && res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(0.9, got / total)); }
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
    g.computeVertexNormals(); g.computeBoundingBox(); if (p.c === 'heart') { H3.dress(THREE, g, attr, p.a); attr = null; }
    S.parts.push({...p, geo:g, attr});
  }
  try { thyroid(THREE, S.parts); } catch (e) { console.warn('thyroid shape', e); }   // smooth real lobes and isthmus in place of the model's blobs
  S.anchors = meta.anchors;
  if (VKT) S.parts = S.parts.filter(p => !VTREE.hide.has(p.id));     // the carotid, jugular and renal artery stubs of the model: the tree draws them whole
  build(meta.lines);
  onProgress(1);
  applyLayers(); emit('loaded');
}
function build(lines) {
  for (const p of S.parts) {
    let mat;
    if (p.c === 'gland' || p.c === 'para') {
      const col = GCOL[p.g] ?? 0xd0a080; mat = glandMat(col); mat.userData.lob.value = LOB[p.g] ?? 0.5;
      if (p.attr && p.g === 'pituitary') {   // two-tone: anterior lobe darker pink-red, posterior lobe pale (neural tissue)
        const c0 = new THREE.Color(GCOL.pituitary), c1 = new THREE.Color(GCOL.pituitaryP), cols = new Float32Array(p.v * 3);
        for (let i = 0; i < p.v; i++) (p.attr[i] ? c1 : c0).toArray(cols, i * 3);
        p.geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); mat.color.set(0xffffff); mat.vertexColors = true;
      }
    } else if (p.c === 'organ' || p.c === 'kidney' || p.c === 'repro' || p.c === 'breast') {
      const col = GCOL[p.g] ?? 0xd9a08a;
      mat = p.c === 'breast' ? phys({color:col, roughness:0.6, transparent:true, opacity:0.5, depthWrite:false}, 'gland')
        : phys({color:col, roughness:0.45, clearcoat:0.35, transparent:true, opacity:p.c === 'repro' ? 0.92 : 0.6, depthWrite:p.c === 'repro'}, 'organ');
    } else mat = p.c === 'cart2' && /^(Trachea|Bronchi)$/.test(p.n || '') ? MAT.airway : MAT[p.c] || MAT.organ;
    // centre the geometry on its own middle so a gland can swell or shrink in place
    const bb = p.geo.boundingBox, c = new THREE.Vector3(); bb.getCenter(c); if (p.c === 'heart') mat = heartMat(c);
    if (p.g) p.geo.translate(-c.x, -c.y, -c.z);
    const m = new THREE.Mesh(p.geo, mat); if (p.g) m.position.copy(c);
    m.userData.part = p; p.mesh = m; p.centre = c; if (/^(thyroid|parathyroid|pituitary|pineal)$/.test(p.g || '') && p.c !== 'duct') m.userData.look = 'thyroid'; /* real3d.js: the smooth fine-lobuled surface, not the pancreas's coarse lobules */ p.layer = p.g && (p.c === 'gland' || p.c === 'para' || p.c === 'duct') ? 'gland' : LAYER_OF[p.c] || 'abd';
    p.size = bb.getSize(new THREE.Vector3()).length();
    m.renderOrder = p.c === 'gland' || p.c === 'para' ? 3 : p.c === 'skin' ? 5 : 1;
    root.add(m); S.byId[p.id] = p;
    if (p.g) (S.glands[p.g] ||= []).push(p);
  }
  const tree = VKT ? buildVessels(lines) : null;     // the vessels as branches of one joined wall (vesselkit.js); the straight tubes below only when the tree cannot be had
  for (const [k, L] of Object.entries({...lines, ...EXTRA_LINES})) {
    if (tree && (L.c === 'art' || L.c === 'vein')) continue;
    const pts = L.pts.map(V3), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const g = new THREE.TubeGeometry(curve, Math.max(16, pts.length * 10), L.r, 10, false);
    const mat = L.c === 'stalk' ? MAT.stalk : L.c === 'nerve' ? MAT.nerve : L.c === 'art' ? MAT.art : L.c === 'bile' ? MAT.bile : MAT.vein;
    const m = new THREE.Mesh(g, mat); const p = {id:k, n:L.n, c:L.c === 'stalk' ? 'gland' : L.c === 'bile' ? 'duct' : L.c, line:true, mesh:m, g:L.c === 'stalk' ? 'pituitary' : null, sub:L.c === 'stalk' ? 'Pituitary stalk' : null};
    p.layer = L.c === 'stalk' || L.c === 'bile' ? 'gland' : L.c === 'nerve' ? 'nerve' : 'ves';
    g.computeBoundingBox(); p.centre = g.boundingBox.getCenter(new THREE.Vector3()); p.size = g.boundingBox.getSize(new THREE.Vector3()).length();
    m.userData.part = p; root.add(m); S.parts.push(p); S.lines[k] = p; S.byId[k] = p;
  }
  buildNuclei(); buildParaganglia();
}
// The vessels around the glands: the branching tree of the vessels simulator (vesselkit.js, vascular/vessels.json), grown out of this body's own aorta,
// subclavian, brachiocephalic, renal and splanchnic vessels (ghosts: their course places the roots, the model's meshes stay). The carotids, jugulars and renal
// arteries of the model are short stubs and are drawn whole by the tree instead. The sticks of meta.json and EXTRA_LINES that the tree has (thyroid, adrenal,
// phrenic, hepatic, splenic) are left to it; the pituitary vessels and the inferior suprarenal arteries are this simulator's own and join the same wall.
let VKT = null;
const cutAt = y => v => { const i = v.pts.findIndex(p => p[1] > y); if (i > 1) { v.pts = v.pts.slice(0, i); v.r = v.r.slice(0, i); } };
const VTREE = {
  draw:['cca_R', 'cca_L', 'eca_R', 'eca_L', 'ica_R', 'ica_L', 'ij_R', 'ij_L', 'iju_R', 'iju_L', 'tct_R', 'tct_L', 'stha_R', 'stha_L', 'itha_R', 'itha_L', 'sthv_R', 'sthv_L', 'ra_R', 'ra_L',
    'msra_R', 'msra_L', 'adrv_R', 'adrv_L', 'iphr_R', 'iphr_L', 'cha', 'pha', 'gda', 'spa', 'lga', 'dpan'],
  ghosts:['asc', 'arch', 'desc', 'bct', 'sub_R', 'sub_L', 'svc', 'bcv_R', 'bcv_L', 'ivc', 'rv_R', 'rv_L', 'celiac'],
  hide:new Set(['FMA3941', 'FMA4058', 'FMA4754', 'FMA4762', 'FMA14752', 'FMA14753']),
  alias:{staR:'stha_R', staL:'stha_L', itaR:'itha_R', itaL:'itha_L', mtvR:'sthv_R', mtvL:'sthv_L', advR:'adrv_R', advL:'adrv_L', msaR:'msra_R', msaL:'msra_L', ipaR:'iphr_R', ipaL:'iphr_L', splA:'spa', cha:'cha', pha:'pha', gda:'gda'},
  edit:{ica_R:cutAt(151), ica_L:cutAt(151)}       // the carotid siphon beside the pituitary is this simulator's own line (EXTRA_LINES ica), it goes on from the tree's artery
};
function buildVessels(lines) {
  const own = [];
  for (const [k, L] of Object.entries({...lines, ...EXTRA_LINES})) if ((L.c === 'art' || L.c === 'vein') && !VTREE.alias[k]) own.push({k, n:L.n, kind:L.c, pts:L.pts, r:L.r, c:L.c});
  let out; try { out = VK.build(THREE, VKT, {own, draw:VTREE.draw, ghosts:VTREE.ghosts, edit:VTREE.edit, bold:r => r * (1 + 0.6 * clamp((0.36 - r) / 0.3, 0, 1))}); } catch (e) { console.warn('vessel tree', e); return null; }
  for (const {v, geo} of out) {
    const c = v.kind === 'a' ? 'art' : 'vein', m = new THREE.Mesh(geo, c === 'art' ? MAT.art : MAT.vein);
    const p = {id:v.k, n:v.name, c, line:true, mesh:m, g:null, sub:null, layer:'ves', centre:geo.boundingBox.getCenter(new THREE.Vector3()), size:geo.boundingBox.getSize(new THREE.Vector3()).length(), ves:v};
    m.userData.part = p; root.add(m); S.parts.push(p); S.lines[v.k] = p; S.byId[v.k] = p;
  }
  for (const [old, k] of Object.entries(VTREE.alias)) if (S.byId[k] && !S.byId[old]) { S.lines[old] = S.byId[k]; S.byId[old] = S.byId[k]; }      // the old keys of the sticks still name a vessel
  return out;
}
// vessels, nerves and ducts drawn from standard anatomy around the glands (cm, body coordinates: x patient's left,
// y up, z forward), placed against the BodyParts3D organs of this body
const EXTRA_LINES = {};
for (const sd of [-1, 1]) {
  const S_ = sd < 0 ? 'R' : 'L', side = sd < 0 ? 'Right' : 'Left', X = x => x * sd;
  // internal carotid artery: up through the cavernous sinus beside the pituitary, the carotid siphon, then up beside the chiasm
  EXTRA_LINES['ica' + S_] = {n:side + ' internal carotid artery (cavernous and supraclinoid)', c:'art', r:0.17, pts:[[X(1.7), 150.9, 9.9], [X(1.5), 152.3, 10.3], [X(1.3), 153.0, 10.9], [X(1.3), 153.2, 11.7], [X(1.2), 153.8, 12.3], [X(1.05), 154.5, 12.0], [X(0.95), 154.9, 11.4], [X(1.1), 155.4, 11.1]]};
  EXTRA_LINES['opt' + S_] = {n:side + ' optic nerve', c:'nerve', r:0.15, pts:[[X(0.45), 154.75, 11.85], [X(1.0), 154.65, 12.6], [X(1.8), 154.1, 13.5], [X(2.6), 153.3, 14.3], [X(3.0), 152.9, 14.7]]};
  EXTRA_LINES['cn3' + S_] = {n:side + ' oculomotor nerve (lateral wall of the cavernous sinus)', c:'nerve', r:0.07, pts:[[X(0.7), 154.0, 10.0], [X(1.6), 153.6, 10.7], [X(1.75), 153.4, 11.6], [X(1.9), 153.1, 12.6], [X(2.4), 152.9, 13.8]]};
  EXTRA_LINES['cn6' + S_] = {n:side + ' abducens nerve (inside the cavernous sinus, beside the carotid)', c:'nerve', r:0.05, pts:[[X(0.5), 152.0, 9.8], [X(1.0), 152.6, 10.2], [X(1.6), 152.9, 11.1], [X(1.7), 153.0, 12.1], [X(2.3), 152.8, 13.8]]};
}
Object.assign(EXTRA_LINES, {
  // hypophyseal portal system: superior hypophyseal arteries -> capillaries of the median eminence -> long portal veins down
  // the stalk -> anterior lobe sinusoids (why releasing hormones reach it undiluted); inferior hypophyseal arteries -> posterior lobe
  shaR:{n:'Right superior hypophyseal artery (to the median eminence)', c:'art', r:0.045, pts:[[-1.0, 154.75, 11.55], [-0.55, 154.5, 11.4], [-0.15, 154.3, 11.22]]},
  shaL:{n:'Left superior hypophyseal artery (to the median eminence)', c:'art', r:0.045, pts:[[1.0, 154.75, 11.55], [0.55, 154.5, 11.4], [0.15, 154.3, 11.22]]},
  portal1:{n:'Long hypophyseal portal vein (median eminence to anterior lobe)', c:'vein', r:0.04, pts:[[-0.08, 154.28, 11.3], [-0.12, 154.1, 11.42], [-0.15, 153.9, 11.6]]},
  portal2:{n:'Long hypophyseal portal vein (median eminence to anterior lobe)', c:'vein', r:0.04, pts:[[0.08, 154.28, 11.3], [0.12, 154.1, 11.42], [0.17, 153.88, 11.62]]},
  ihaR:{n:'Right inferior hypophyseal artery (to the posterior lobe)', c:'art', r:0.04, pts:[[-1.3, 153.2, 11.6], [-0.6, 153.35, 11.35], [-0.15, 153.55, 11.18]]},
  ihaL:{n:'Left inferior hypophyseal artery (to the posterior lobe)', c:'art', r:0.04, pts:[[1.3, 153.2, 11.6], [0.6, 153.35, 11.35], [0.15, 153.55, 11.18]]},
  hhtR:{n:'Hypothalamo-hypophyseal tract (supraoptic and paraventricular axons carrying ADH and oxytocin)', c:'nerve', r:0.03, pts:[[-0.5, 154.4, 11.55], [-0.3, 154.6, 11.1], [-0.05, 154.25, 11.15], [-0.05, 153.95, 11.2], [-0.1, 153.6, 11.22]]},
  hhtL:{n:'Hypothalamo-hypophyseal tract (supraoptic and paraventricular axons carrying ADH and oxytocin)', c:'nerve', r:0.03, pts:[[0.5, 154.4, 11.55], [0.3, 154.6, 11.1], [0.05, 154.25, 11.15], [0.05, 153.95, 11.2], [0.1, 153.6, 11.22]]},
  // adrenal arteries: superior (from the inferior phrenic), middle (from the aorta), inferior (from the renal artery)
  msaR:{n:'Right middle suprarenal artery (from the aorta, behind the IVC)', c:'art', r:0.08, pts:[[0.6, 109.0, 10.2], [-1.5, 109.3, 9.0], [-3.2, 109.4, 7.3]]},
  msaL:{n:'Left middle suprarenal artery (from the aorta)', c:'art', r:0.08, pts:[[1.4, 109.6, 10.2], [2.5, 110.1, 8.9], [3.1, 110.3, 7.7]]},
  isaR:{n:'Right inferior suprarenal artery (from the renal artery)', c:'art', r:0.07, pts:[[-2.9, 105.6, 9.2], [-3.5, 106.6, 8.1], [-4.0, 107.6, 7.2]]},
  isaL:{n:'Left inferior suprarenal artery (from the renal artery)', c:'art', r:0.07, pts:[[3.0, 106.0, 9.5], [3.3, 107.1, 8.4], [3.4, 108.3, 7.6]]},
  ipaR:{n:'Right inferior phrenic artery and superior suprarenal branches', c:'art', r:0.09, pts:[[0.8, 111.4, 10.4], [-1.0, 112.6, 9.3], [-2.8, 113.2, 8.2], [-4.2, 112.6, 7.1], [-4.4, 111.4, 6.8]]},
  ipaL:{n:'Left inferior phrenic artery and superior suprarenal branches', c:'art', r:0.09, pts:[[1.2, 111.6, 10.4], [2.4, 113.0, 9.3], [3.6, 113.8, 8.2], [3.9, 113.4, 7.5], [3.6, 112.9, 7.4]]},
  // coeliac branches round the pancreas
  splA:{n:'Splenic artery (tortuous, along the top of the pancreas)', c:'art', r:0.17, pts:[[0.6, 108.0, 12.7], [1.7, 108.9, 12.5], [2.7, 108.3, 12.1], [3.7, 109.2, 11.7], [4.7, 108.7, 11.3], [5.7, 109.8, 10.9], [6.6, 110.6, 10.4]]},
  cha:{n:'Common hepatic artery', c:'art', r:0.15, pts:[[0.4, 108.0, 12.9], [-1.0, 108.3, 13.3], [-2.4, 108.5, 13.5]]},
  pha:{n:'Proper hepatic artery', c:'art', r:0.12, pts:[[-2.4, 108.5, 13.5], [-2.7, 109.8, 13.4], [-2.9, 111.4, 13.3]]},
  gda:{n:'Gastroduodenal artery (behind the first part of the duodenum)', c:'art', r:0.1, pts:[[-2.4, 108.5, 13.5], [-2.7, 107.4, 14.0], [-3.0, 106.0, 14.1], [-3.3, 104.8, 13.9]]},
  // biliary tree: common hepatic duct + cystic duct = common bile duct, through the pancreatic head to the ampulla
  chd:{n:'Common hepatic duct', c:'bile', r:0.13, pts:[[-3.0, 112.2, 13.8], [-3.1, 111.0, 13.9], [-3.3, 110.0, 13.9]]},
  cystic:{n:'Cystic duct (spiral valves of Heister)', c:'bile', r:0.09, pts:[[-4.6, 109.4, 14.8], [-4.1, 109.8, 14.4], [-3.6, 110.0, 14.1], [-3.3, 110.0, 13.9]]},
  cbd:{n:'Common bile duct (through the pancreatic head to the ampulla of Vater)', c:'bile', r:0.14, pts:[[-3.3, 110.0, 13.9], [-3.6, 108.4, 13.6], [-3.9, 106.6, 13.2], [-4.1, 105.4, 12.9], [-4.3, 104.6, 12.8]]},
});
// paraganglia (chromaffin and glomus tissue outside the adrenal): carotid bodies at the carotid bifurcations and the
// organ of Zuckerkandl at the origin of the inferior mesenteric artery. Sites of extra-adrenal paragangliomas.
const PARAG = [['Right carotid body', [-1.55, 138.75, 10.95], [0.15, 0.2, 0.13]], ['Left carotid body', [1.55, 138.75, 10.95], [0.15, 0.2, 0.13]], ['Organ of Zuckerkandl', [1.3, 97.6, 12.7], [0.32, 0.65, 0.22]]];
function buildParaganglia() {
  S.anchors.paraganglia = [1.3, 97.6, 12.7];
  for (const [n, c, r] of PARAG) {
    const g = new THREE.SphereGeometry(1, 20, 14); g.scale(...r); g.computeBoundingBox();
    const m = new THREE.Mesh(g, glandMat(0xb7795a)); m.position.set(...c);
    const p = {id:'parag_' + n.replace(/\W/g, ''), n, c:'gland', g:'paraganglia', sub:n, mesh:m, geo:g, layer:'gland', centre:m.position.clone(), size:2 * Math.max(...r), v:g.attributes.position.count};
    m.userData.part = p; m.renderOrder = 3; root.add(m); S.parts.push(p); S.byId[p.id] = p; (S.glands.paraganglia ||= []).push(p);
  }
}
// hypothalamic nuclei: small coloured beads inside the hypothalamus (visible in the close-up)
export const NUCLEI = [
  {k:'son', n:'Supraoptic nucleus', f:[0.85, 0.15, 0.85], col:0x6ad0ff, h:'ADH (vasopressin) and some oxytocin, carried down axons to the posterior pituitary.'},
  {k:'pvn', n:'Paraventricular nucleus', f:[0.25, 0.75, 0.55], col:0x8ad66a, h:'Oxytocin and ADH (to the posterior pituitary); CRH and TRH (to the portal blood); also drives the sympathetic outflow.'},
  {k:'arc', n:'Arcuate nucleus', f:[0.15, 0.05, 0.45], col:0xffb24a, h:'GHRH and dopamine (prolactin brake); leptin and ghrelin sensing (POMC and NPY/AgRP neurones) for appetite; kisspeptin to GnRH neurones.'},
  {k:'scn', n:'Suprachiasmatic nucleus', f:[0.15, 0.1, 0.95], col:0xc58aff, h:'The master clock. Light through the retinohypothalamic tract sets it; it times melatonin from the pineal and the morning cortisol peak.'},
  {k:'poa', n:'Preoptic area', f:[0.3, 0.55, 1.0], col:0xff7aa8, h:'GnRH neurones (pulsatile release) and the thermoregulatory set point (fever acts here via PGE2).'},
  {k:'vmn', n:'Ventromedial nucleus', f:[0.45, 0.25, 0.4], col:0x5ae0c0, h:'Satiety center; a lesion causes overeating and obesity.'},
  {k:'lha', n:'Lateral hypothalamic area', f:[0.95, 0.45, 0.45], col:0xe0e070, h:'Hunger center (orexin); a lesion causes anorexia. Thirst is driven by osmoreceptors in the OVLT next door.'},
  {k:'mam', n:'Mammillary bodies', f:[0.3, 0.1, 0.0], col:0xff8a6a, h:'Memory circuit (Papez). Damaged in Wernicke encephalopathy (thiamine deficiency).'},
];
function buildNuclei() {
  const h = S.glands.hypothal?.find(p => p.n === 'Hypothalamus'); if (!h) return;
  const bb = h.geo.boundingBox, c = h.centre, sz = bb.getSize(new THREE.Vector3());
  S.nuclei = [];
  for (const side of [-1, 1]) for (const nu of NUCLEI) {
    if (nu.k === 'mam') continue;
    const m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.07, sz.x * 0.06), 14, 10), new THREE.MeshPhysicalMaterial({color:nu.col, emissive:nu.col, emissiveIntensity:0.35, roughness:0.3, clearcoat:0.6}));
    m.position.set(c.x + side * (0.08 + nu.f[0] * 0.42) * sz.x * 0.5, bb.min.y + c.y + nu.f[1] * sz.y, bb.min.z + c.z + nu.f[2] * sz.z);
    const p = {id:'nuc_' + nu.k + side, n:nu.n, c:'nucleus', g:'hypothal', sub:nu.n, nucleus:nu, mesh:m, layer:'gland', centre:m.position.clone(), size:0.4};
    m.userData.part = p; m.visible = false; m.renderOrder = 6; root.add(m); S.nuclei.push(p); S.parts.push(p);
  }
}
export function showNuclei(v) { S.nucleiOn = v; applyLayers(); for (const p of S.glands.hypothal || []) if (p.c === 'gland') { p.mesh.material.transparent = v; p.mesh.material.opacity = v ? 0.35 : 1; p.mesh.material.depthWrite = !v; } }

// ---------------- layers, skin, sex ----------------
// The urethra comes from a man (20 cm). A woman's ends 4 cm below the bladder.
function urethra() {
  const u = S.byId.FMA19667; if (!u?.mesh) return;
  if (S.sex === 'f' && !u.fem) { const y = u.geo.attributes.position, a = u.geo.index.array, keep = []; for (let i = 0; i < a.length; i += 3) if (Math.min(y.getY(a[i]), y.getY(a[i + 1]), y.getY(a[i + 2])) > 75.6) keep.push(a[i], a[i + 1], a[i + 2]); u.fem = u.geo.clone(); u.fem.setIndex(keep); }
  u.mesh.geometry = S.sex === 'f' ? u.fem : u.geo;
}
export function applyLayers() {
  urethra();
  for (const p of S.parts) {
    if (!p.mesh) continue;
    let vis = !!S.layer[p.layer];
    if (p.sex && p.sex !== S.sex) vis = false;
    if (S.flat && p.g === 'breast') vis = false;   // a girl before puberty
    if (p.c === 'skin' && S.see === 2) vis = false;
    if (p.c === 'nucleus') vis = !!S.nucleiOn;
    if (S.state.gone?.includes(p.g) || S.state.gone?.includes(p.id)) vis = false;
    if (S.iso && vis && p.c !== 'nucleus') {
      const keep = isoKeep(p);
      if (!keep && S.iso.mode !== 'ghost') vis = p.c === 'skin' && S.see !== 2;
      solidify(p, keep, !keep && S.iso.mode === 'ghost');
    } else solidify(p, false, false);
    p.mesh.visible = vis;
  }
  MAT.skin.opacity = S.see === 1 ? 0.13 : 1; MAT.skin.transparent = S.see !== 0; MAT.skin.depthWrite = S.see === 0; MAT.skin.needsUpdate = true; MAT.skin.userData.fem = S.sex === 'f';   // hair, brows and beard of head3d.js go by it
  // focus: fade everything that is not endocrine
  const k = S.focus ? 0.35 : 1;
  for (const m of [MAT.organ, MAT.gut, MAT.uro, MAT.male, MAT.muscle]) m.userData.o0 ??= m.opacity;
  for (const p of S.parts) if (p.mesh && !p.g && p.mesh.material.transparent && p.c !== 'skin') { const m = p.mesh.material; m.userData.o0 ??= m.opacity; m.opacity = m.userData.o0 * k; }
  for (const p of S.parts) if (p.g && p.layer !== 'gland' && p.mesh) { const m = p.mesh.material; m.userData.o0 ??= m.opacity; m.opacity = (m.userData.o0) * (S.focus ? 0.6 : 1); }
}
export function setSee(v) { S.see = v; applyLayers(); }
// ---------------- cut open ----------------
// slice a gland through its own middle and paint the cut face with its real inside: adrenal cortex zones round a
// grey-red medulla, thyroid follicles full of colloid, the two lobes of the pituitary, pancreatic lobules with islets,
// kidney cortex, pyramids and sinus fat, testicular lobules, ovarian follicles, thymic lobules.
// The face is the gland's own back surface seen through the cut, coloured by where the view ray crosses the cut plane.
const CUTK = {paraganglia:1, adrenal:1, thyroid:2, pituitary:3, pancreas:4, kidney:5, testis:6, ovary:7, thymus:8, parathyroid:9, hypothal:10, pineal:11, liver:12, heart:13};
const CUTGLSL = `
#ifdef R3D_NZ
float cellD(vec3 p){ vec3 i=floor(p-0.5), f=p-i; float d=8.0; for(int k=0;k<8;k++){ vec3 g=vec3(k&1,(k>>1)&1,k>>2); g+=texelFetch(r3dNz,ivec3(i+g)&31,0).yzw-f; d=min(d,dot(g,g)); } return sqrt(d); }
#else
float cellD(vec3 p){ vec3 i=floor(p), f=fract(p); float d=8.0;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){ vec3 o=vec3(float(x),float(y),float(z));
    vec3 r=o+vec3(hsh(i+o),hsh(i+o+17.13),hsh(i+o+31.7))-f; d=min(d,dot(r,r)); }
  return sqrt(d); }
#endif
${H3.CUT}
vec3 cutCol(vec3 P, vec3 q, int k){
  float r=length(q), n=fbm(P*6.0), n2=fbm(P*18.0);
  float ang=atan(q.y,q.x);
  vec3 c=vec3(0.7,0.45,0.4)*(0.85+0.3*n);
  if(k==1){ // adrenal: capsule, zona glomerulosa, fasciculata (radial cords), reticularis, medulla
    float cords=0.5+0.5*sin(ang*40.0+n*6.0);
    c = r>0.93 ? vec3(0.85,0.72,0.55) : r>0.82 ? vec3(0.86,0.6,0.2) : r>0.5 ? mix(vec3(0.96,0.8,0.36),vec3(0.9,0.7,0.3),cords) : r>0.38 ? vec3(0.55,0.3,0.16) : vec3(0.62,0.42,0.42)*(0.85+0.3*n2);
  } else if(k==2){ // thyroid: follicles of amber colloid in a red-brown stroma
    float d=cellD(P*7.0); c = d<0.33 ? vec3(0.86,0.58,0.22)*(0.9+0.2*n2) : d<0.42 ? vec3(0.62,0.2,0.16) : vec3(0.5,0.16,0.13);
    if(r>0.95) c=vec3(0.82,0.7,0.62);
  } else if(k==3){ // pituitary: anterior lobe (pink-red, cells) and posterior lobe (pale nerve fibers), pars intermedia cysts
    float z=q.z; float d=cellD(P*14.0);
    c = z>-0.05 ? vec3(0.78,0.36,0.42)*(0.88+0.24*d) : vec3(0.9,0.82,0.78)*(0.9+0.1*sin(q.y*30.0+n*4.0));
    if(abs(z+0.05)<0.07 && fract(q.y*6.0)<0.4) c=vec3(0.95,0.88,0.7);
  } else if(k==4){ // pancreas: lobules and septa, pale islets of Langerhans
    float d=cellD(P*4.0), is=cellD(P*11.0+5.0);
    c = d>0.55 ? vec3(0.86,0.76,0.62) : vec3(0.9,0.72,0.56)*(0.9+0.2*n2);
    if(is<0.13 && hsh(floor(P*11.0+5.0))>0.55) c=vec3(0.98,0.68,0.72);
  } else if(k==5){ // kidney: cortex, striped medullary pyramids, sinus fat
    float py=fract(ang*1.6+n*0.3);
    c = r>0.72 ? vec3(0.55,0.2,0.16)*(0.85+0.3*n2) : (r>0.34 && py<0.62) ? vec3(0.42,0.12,0.11)*(0.85+0.25*sin(ang*90.0)) : r>0.34 ? vec3(0.55,0.2,0.16) : vec3(0.94,0.86,0.62)*(0.9+0.15*n);
  } else if(k==6){ // testis: white tunica albuginea, lobules divided by septa, seminiferous tubules
    float sep=abs(sin(ang*7.0)); float t=cellD(P*16.0);
    c = r>0.92 ? vec3(0.96,0.94,0.9) : sep<0.08 ? vec3(0.92,0.88,0.84) : vec3(0.82,0.62,0.5)*(0.85+0.3*t);
  } else if(k==7){ // ovary: cortex with follicles and a corpus luteum, vascular medulla
    float d=cellD(P*3.2);
    c = r>0.5 ? vec3(0.92,0.84,0.78)*(0.9+0.15*n2) : vec3(0.82,0.58,0.55)*(0.85+0.3*n);
    if(r>0.45 && d<0.2) c=vec3(0.25,0.18,0.22);
    if(length(q-vec3(0.35,0.2,0.0))<0.22) c=vec3(0.95,0.75,0.25);
  } else if(k==8){ // thymus: lobules with a dark cortex and pale medulla, fat
    float d=cellD(P*3.0); c = d<0.25 ? vec3(0.95,0.86,0.78) : d<0.5 ? vec3(0.62,0.38,0.4) : vec3(0.95,0.85,0.55);
  } else if(k==9){ // parathyroid: chief cells, some fat
    float d=cellD(P*24.0); c=vec3(0.7,0.45,0.2)*(0.8+0.4*d); if(hsh(floor(P*30.0))>0.85) c=vec3(0.96,0.88,0.6);
  } else if(k==10){ c=vec3(0.82,0.62,0.66)*(0.8+0.3*n2);
  } else if(k==11){ c=vec3(0.66,0.42,0.46)*(0.85+0.3*n2); if(cellD(P*20.0)<0.12) c=vec3(0.96,0.94,0.88); // brain sand (calcifications)
  } else if(k==12){ float d=cellD(P*2.2); c = d<0.08 ? vec3(0.9,0.9,0.95) : vec3(0.45,0.15,0.1)*(0.8+0.4*d); // lobules round central veins
  } else if(k==13){ c = heartCut(P-vec3(2.0,123.7,12.2));
  } else if(k==20){ // bone: cortical rim, trabecular (spongy) bone with red marrow
    float tr=cellD(P*9.0); c = r>0.86 ? vec3(0.94,0.91,0.84) : (tr>0.2 ? vec3(0.9,0.85,0.74)*(0.93+0.1*n2) : vec3(0.74,0.44,0.36));
  } else if(k==21){ c=vec3(0.62,0.16,0.14)*(0.8+0.3*cellD(P*30.0)); // muscle: fascicles
  } else if(k==22){ c=mix(vec3(0.74,0.6,0.62),vec3(0.9,0.84,0.82),smoothstep(0.42,0.58,fbm(P*1.3)))*(0.96+0.06*n); // brain: gray and white matter
  } else if(k==23){ float a=cellD(P*9.0); c = a<0.35 ? vec3(0.95,0.78,0.8) : vec3(0.76,0.36,0.4); // lung: alveoli
  } else if(k==24){ c=vec3(0.8,0.48,0.42)*(0.85+0.3*n2); // gut wall
  } else if(k==25){ c=vec3(0.72,0.84,0.86)*(0.9+0.15*n2); // cartilage (hyaline)
  } else if(k==26){ c = r>0.8 ? vec3(0.72,0.12,0.12) : vec3(0.42,0.02,0.04); // artery: wall and blood
  } else if(k==27){ c = r>0.86 ? vec3(0.32,0.3,0.6) : vec3(0.16,0.08,0.22); // vein: thin wall and dark blood
  } else if(k==28){ c=vec3(0.96,0.88,0.5)*(0.9+0.1*sin(ang*20.0)); // nerve: fascicles in epineurium
  } else if(k==29){ c=vec3(0.86,0.66,0.46)*(0.85+0.3*n2); }  // other organ
  return pow(c, vec3(2.2)); }`;  // colours above are written in sRGB
const CUTS = [];
function capMat(mesh, plane, k) {
  mesh.updateMatrixWorld();
  const bb = new THREE.Box3().setFromObject(mesh, true), c = bb.getCenter(new THREE.Vector3()), h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const cm = new THREE.MeshBasicMaterial({side:THREE.BackSide, clippingPlanes:[plane], toneMapped:false});
  const u = {uC:{value:c}, uH:{value:h.max(new THREE.Vector3(0.05, 0.05, 0.05))}, uN:{value:plane.normal}, uD:{value:plane.constant}, uK:{value:k}};
  cm.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 uC, uH, uN; uniform float uD; uniform int uK;' + NOISE + CUTGLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 dir=normalize(vW-cameraPosition); float den=dot(uN,dir); float t=abs(den)>1e-4 ? -(dot(uN,cameraPosition)+uD)/den : 0.0;
vec3 P=cameraPosition+dir*t; diffuseColor.rgb=cutCol(P,(P-uC)/uH,uK);`);
  };
  cm.customProgramCacheKey = () => 'cutcap';
  return cm;
}
const KIND_OF = {bone:20, muscle:21, brain:22, deep:22, lung:23, gut:24, organ:29, cart:25, cart2:25, art:26, vein:27, nerve:28, male:29, repro:29, uro:29, eye:29, kidney:5, heart:13, breast:29};
function kindOf(p) { return p.g && CUTK[p.g] ? CUTK[p.g] : p.g === 'liver' ? 12 : KIND_OF[p.c] ?? 29; }
// the glands, the kidney, the liver and the heart keep their own cut faces (above); everything else is left to the shared cutcap.js
window.__CUTCAP = {kind:m => { const p = m.userData.part; return p && p.c && kindOf(p) < 20 ? false : null; }};
// slice: one plane through a whole region (sella, neck, adrenals, pancreas), every structure it crosses shows a solid cut
// face. axis 'sag' | 'cor' | 'ax', pos in cm, keep: +1 keeps the side with larger coordinates, -1 the smaller side
const SLICES = [];
export function setSlice(axis, pos, keep = -1) {
  for (const c of SLICES.splice(0)) c.cap.parent?.remove(c.cap);
  S.slice = axis ? {axis, pos, keep} : null;
  if (!axis) { renderer.clippingPlanes = []; return; }
  if (S.cut) setCut(null);
  outline([]);
  const i = {sag:0, ax:1, cor:2}[axis], n = [0, 0, 0]; n[i] = keep; const plane = new THREE.Plane(V3(n), -keep * pos);
  renderer.clippingPlanes = [plane]; S.slicePlane = plane;
  refreshSlice();
}
// caps for whatever is visible and crosses the plane (re-run after visibility changes)
export function refreshSlice() {
  for (const c of SLICES.splice(0)) c.cap.parent?.remove(c.cap);
  if (!S.slice) return;
  const plane = S.slicePlane, i = {sag:0, ax:1, cor:2}[S.slice.axis];
  for (const p of S.parts) {
    if (!p.mesh?.visible || p.c === 'skin' || p.c === 'csf' || p.c === 'nucleus') continue;
    if (window.CutCap && kindOf(p) >= 20) continue;   // bone, muscle, bowel, vessels, nerves, brain: the shared cutcap.js paints their faces (with the distance to the outline)
    p.mesh.updateMatrixWorld(); const bb = new THREE.Box3().setFromObject(p.mesh, true);
    if (bb.min.getComponent(i) > S.slice.pos || bb.max.getComponent(i) < S.slice.pos) continue;
    const cap = new THREE.Mesh(p.mesh.geometry, capMat(p.mesh, plane, kindOf(p))); cap.raycast = () => {}; cap.renderOrder = 3; p.mesh.add(cap); SLICES.push({cap});
  }
}
export function setCut(g, axis, toward) {
  for (const c of CUTS.splice(0)) { c.cap.parent?.remove(c.cap); c.p.cutPlane = null; for (const m of [c.p.mesh.material, c.p.mesh.userData.mat0]) if (m) { m.clippingPlanes = null; m.needsUpdate = true; } }
  S.cut = g && axis ? {g, axis} : null;
  if (!S.cut) return;
  if (S.slice) setSlice(null);
  outline([]);   // the glow shell would show through the opening
  renderer.localClippingEnabled = true;
  const nrm = {cor:[0, 0, -1], sag:[-1, 0, 0], ax:[0, -1, 0]}[axis];
  for (const p of S.glands[g] || []) {
    if (!p.mesh || p.line || p.c === 'nucleus' || p.c === 'duct') continue;
    p.mesh.updateMatrixWorld();
    const bb = new THREE.Box3().setFromObject(p.mesh, true), c = bb.getCenter(new THREE.Vector3()), h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    // take away the half nearer the camera, so the cut face looks at the viewer
    const n = V3(nrm); if (n.dot(toward ? V3(toward) : new THREE.Vector3().subVectors(camera.position, c)) < 0) n.negate();
    n.negate(); const plane = new THREE.Plane(n, -n.dot(c));
    p.cutPlane = plane; const mat = p.mesh.material; mat.clippingPlanes = [plane]; mat.needsUpdate = true;
    const cm = capMat(p.mesh, plane, CUTK[g] || 0);
    const cap = new THREE.Mesh(p.mesh.geometry, cm); cap.raycast = () => {}; cap.renderOrder = 3; p.mesh.add(cap);
    CUTS.push({cap, p});
  }
}
// ---------------- isolate and outline ----------------
// spec: {g:[gland keys], n:[part names or ids], c:[part classes], mode:'hide'|'ghost'}; null shows everything
export function setIso(spec, outlineSpec) {
  S.iso = spec ? {g:new Set(spec.g || []), n:new Set(spec.n || []), c:new Set(spec.c || []), mode:spec.mode || S.isoMode || 'hide'} : null;
  applyLayers(); outline(outlineSpec || []);
}
function isoKeep(p) {
  const I = S.iso; return I.g.has(p.g) || I.n.has(p.n) || I.n.has(p.id) || I.c.has(p.c);
}
// context kept in an isolated view is drawn solid (the whole-body view keeps it as glass so the glands show through)
const SOLID = new Map(), CTXM = new Map(), GHOSTM = new THREE.MeshStandardMaterial({color:0xcfc4bc, roughness:0.7, transparent:true, opacity:0.08, depthWrite:false});
function solidify(p, keep, ghost) {
  solid0(p, keep, ghost);
  if (p.cutPlane && p.mesh.material.clippingPlanes?.[0] !== p.cutPlane) { p.mesh.material.clippingPlanes = [p.cutPlane]; p.mesh.material.needsUpdate = true; }
}
function solid0(p, keep, ghost) {
  const m = p.mesh; m.userData.mat0 ||= m.material;
  const base = m.userData.mat0;
  if (ghost) { m.material = GHOSTM; return; }
  if (!keep || p.g && p.layer === 'gland' || !base.transparent || p.c === 'skin' || p.c === 'csf') { m.material = base; return; }
  // a bulky neighbour kept only for context (bladder, bowel, liver...) stays see-through, or it hides the gland in front
  // of it: the full bladder is wider than a uterus and would otherwise fill the pelvis view as a solid ball
  if (!p.g && ['uro', 'gut', 'organ', 'male'].includes(p.c)) {
    let cm = CTXM.get(base);
    if (!cm) { cm = base.clone(); cm.onBeforeCompile = base.onBeforeCompile; cm.customProgramCacheKey = base.customProgramCacheKey;
      cm.opacity = 0.3; cm.transparent = true; cm.depthWrite = false; CTXM.set(base, cm); }
    m.material = cm; return;
  }
  let sm = SOLID.get(base);
  if (!sm) { sm = base.clone(); sm.onBeforeCompile = base.onBeforeCompile; sm.customProgramCacheKey = base.customProgramCacheKey;
    sm.opacity = p.c === 'bone' || p.c === 'cart' ? 0.35 : p.c === 'lung' ? 0.35 : p.c === 'brain' ? 0.5 : 0.95; sm.transparent = sm.opacity < 1; sm.depthWrite = sm.opacity > 0.6; SOLID.set(base, sm); }
  m.material = sm;
}
// glowing rim round named parts: items are part objects or {mesh} with col; pulses gently
const OUTMAT = {};
function outMat(col) {
  if (OUTMAT[col]) return OUTMAT[col];
  // the shell only shows outside the part's own pixels (stencil bit 7, marked by OUTMASK just before): a shell pushed out along the normals of a
  // lumpy part (the pancreas) crosses its own surface in the crevices and showed there as cyan speckles (2026-12-31). Bit 7 is shared with selglow.js, which clears it before its own pass.
  const m = new THREE.MeshBasicMaterial({color:col, side:THREE.BackSide, transparent:true, opacity:0.9, depthWrite:false,
    stencilWrite:true, stencilRef:0, stencilFunc:THREE.EqualStencilFunc, stencilFuncMask:0x80, stencilWriteMask:0});
  m.onBeforeCompile = sh => { sh.uniforms.uW = OW; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uW;'); };
  m.customProgramCacheKey = () => 'outline'; return OUTMAT[col] = m;
}
const OW = {value:0.1}, OUTS = [];
const OUTMASK = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false, depthTest:false, transparent:true, side:THREE.DoubleSide,
  stencilWrite:true, stencilRef:0x80, stencilFunc:THREE.AlwaysStencilFunc, stencilZPass:THREE.ReplaceStencilOp, stencilFail:THREE.ReplaceStencilOp, stencilZFail:THREE.ReplaceStencilOp, stencilWriteMask:0x80, stencilFuncMask:0xff});
let OUTCLR = null;   // full-screen pass that clears bit 7 again after the shells, so the cut-face counts and selglow.js find it clean
function outClear() {
  if (OUTCLR) return OUTCLR;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.ShaderMaterial({vertexShader:'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader:'void main(){ gl_FragColor = vec4(0.0); }',
    transparent:true, depthTest:false, depthWrite:false, colorWrite:false, stencilWrite:true, stencilRef:0, stencilFunc:THREE.AlwaysStencilFunc,
    stencilZPass:THREE.ReplaceStencilOp, stencilFail:THREE.ReplaceStencilOp, stencilZFail:THREE.ReplaceStencilOp, stencilWriteMask:0x80, stencilFuncMask:0xff});
  OUTCLR = new THREE.Mesh(g, m); OUTCLR.frustumCulled = false; OUTCLR.renderOrder = 3; OUTCLR.raycast = () => {}; return OUTCLR;
}
export function outline(items) {
  for (const o of OUTS) o.parent?.remove(o); OUTS.length = 0;
  for (const it of items) {
    const mesh = it.mesh || it, col = it.col ?? 0x40e8ff;
    if (!mesh?.geometry) continue;
    mesh.geometry.computeBoundingSphere();
    const r = mesh.geometry.boundingSphere.radius, sc = mesh.scale.x || 1, w = clamp(r * 0.07, 0.035, 0.32) / sc;
    const mk = new THREE.Mesh(mesh.geometry, OUTMASK); mk.renderOrder = 1; mk.raycast = () => {}; mesh.add(mk); OUTS.push(mk);   // marks the part's own pixels
    const o = new THREE.Mesh(mesh.geometry, outMat(col)); o.onBeforeRender = () => { OW.value = w * (1 + 0.3 * Math.sin(S.t * 4)); };
    o.renderOrder = 2; o.raycast = () => {}; mesh.add(o); OUTS.push(o);
  }
  if (OUTS.length) { scene.add(outClear()); OUTS.push(OUTCLR); }
}
export const extrasOf = () => extras;
export function setSex(s) { S.sex = s; applyLayers(); emit('sex', s); }

// ---------------- gland states (cases) ----------------
// st = {thyroid:{scale:1.6, tone:'hot'|'cold'|'bleed'|'pale', nodules:[[side, y-frac, size]], mass:{part:'adrenalR', size:1.4}}, gone:['thyroid']}
const extras = [];
export function setState(st = {}) {
  S.state = st;
  for (const e of extras.splice(0)) { e.parent?.remove(e); e.geometry?.dispose(); }
  for (const [g, list] of Object.entries(S.glands)) for (const p of list) {
    if (!p.mesh || p.line) continue;
    const s = st[g] || {}, sub = s.only && !s.only.some(o => p.id.includes(o) || (p.sub || '').toLowerCase().includes(o.toLowerCase())) ? {} : s;
    const sc = sub.scale ?? 1; p.mesh.scale.setScalar(sc);
    if (p.c === 'nucleus') continue;
    const m = p.mesh.material; m.userData.tone = sub.tone || null;
    // a cloned material (solid copy in isolated views) carries c0 as a plain number: turn it back into a color
    if (!m.userData.c0?.isColor) m.userData.c0 = typeof m.userData.c0 === 'number' ? new THREE.Color(m.userData.c0) : m.color.clone();
    m.color.copy(m.userData.c0);
    if (sub.tone === 'cold') m.color.lerp(new THREE.Color(0x8a8a90), 0.55);
    if (sub.tone === 'pale') m.color.lerp(new THREE.Color(0xf0e6dc), 0.5);
    if (sub.tone === 'bleed') m.color.lerp(new THREE.Color(0x4a0608), 0.75);
    if (sub.tone === 'fibro') m.color.lerp(new THREE.Color(0xd8cfc4), 0.65);
    m.emissive?.set(0);
    if (p.c === 'duct') continue;
    if (sub.mass && p.mesh.visible !== undefined) addMass(p, sub.mass);
    if (sub.nodules) for (const n of sub.nodules) addMass(p, n, true);
    if (sub.multinod) multinod(p, sub.multinod);
    if (sub.follicles) follicles(p, sub.follicles);
    if (sub.clot) addClot(p, sub.clot);
    // a faint wire shell at normal size, so shrinking or swelling is obvious
    if (Math.abs(sc - 1) > 0.12 && p.c !== 'duct') { const g = new THREE.Mesh(p.geo, NORMM); g.scale.setScalar(1 / sc); g.raycast = () => {}; g.userData.normal = true; g.renderOrder = 4; p.mesh.add(g); extras.push(g); }
  }
  // lesions on any named structure (a lung tumour making ADH or PTHrP, kidney stones, blood in the neck)
  for (const L of st.lesions || []) { const p = S.parts.find(q => q.n === L.part || q.id === L.part); if (!p?.mesh) continue; addMass(p, L); }
  // other structures the disease reaches (optic chiasm pressed by a macroadenoma, trachea pushed by a goitre, bones thinned)
  S.hlPath = (st.hl || []).flatMap(n => S.parts.filter(p => p.n === n || p.id === n || p.c === n));
  applyLayers();
}
const NORMM = new THREE.MeshBasicMaterial({color:0x9fe8ff, wireframe:true, transparent:true, opacity:0.16, depthWrite:false});
function multinod(p, n) {   // multinodular goitre: several colloid nodules of different sizes bulging from the surface
  let seed = p.id.length * 7 + 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const sz = p.geo.boundingBox.getSize(new THREE.Vector3()), r0 = Math.min(sz.x, sz.y, sz.z);
  for (let i = 0; i < n; i++) addMass(p, {f:[0.2 + 0.6 * rnd(), 0.15 + 0.7 * rnd(), 0.55 + 0.4 * rnd()], r:r0 * (0.18 + 0.25 * rnd()), col:[0xc99a6a, 0xb7744e, 0xd8b07a][i % 3]}, true);
}
function follicles(p, n) {   // polycystic ovary: many small follicles (2 to 9 mm) round the edge, 'string of pearls'
  const sz = p.geo.boundingBox.getSize(new THREE.Vector3()), r0 = Math.min(sz.x, sz.y, sz.z);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; addMass(p, {f:[0.5 + 0.42 * Math.cos(a), 0.5 + 0.42 * Math.sin(a), 0.6 + 0.25 * (i % 2)], r:r0 * 0.13, col:0x3a2a3a}, true); }
}
function addClot(p, o) {   // fresh blood in or around a gland (apoplexy, adrenal haemorrhage, neck haematoma)
  const sz = p.geo.boundingBox.getSize(new THREE.Vector3()), r = (o.r ?? 0.45) * Math.max(sz.x, sz.y, sz.z);
  addMass(p, {f:o.f || [0.5, 0.5, 0.5], r, col:0x4a0508, lab:o.lab || 'Fresh blood'});
}
function addMass(p, o, nod) {
  // a tumour or nodule bulging from the gland surface: o = {f:[x,y,z] fractions of the box, r: radius cm, col}
  const geo = p.geo || p.mesh.geometry; if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox, sz = bb.getSize(new THREE.Vector3());
  const pos = new THREE.Vector3(bb.min.x + o.f[0] * sz.x, bb.min.y + o.f[1] * sz.y, bb.min.z + o.f[2] * sz.z);
  const g = new THREE.IcosahedronGeometry(o.r, 14); const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(a, i), k = 1 + 0.08 * Math.sin(v.x * 9 / o.r) * Math.cos(v.y * 7 / o.r); a.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  smooth(g);
  const mat = o.col != null ? new THREE.MeshPhysicalMaterial({color:o.col, roughness:0.4, clearcoat:0.5}) : MAT.mass;
  const m = new THREE.Mesh(g, mat); m.position.copy(pos); m.userData.part = p; m.userData.mass = o; m.userData.lesion = true; m.renderOrder = 4; p.mesh.add(m); extras.push(m);
}

// ---------------- hormone flows ----------------
// a stream of glowing beads from a source anchor to one or more targets along a gentle arc
const FG = new THREE.SphereGeometry(1, 10, 8);
export function clearFlows() { for (const f of S.flows) root.remove(f.group); S.flows = []; }
export function addFlow(from, to, col = 0x66e0ff, opt = {}) {
  const A = Array.isArray(from) ? V3(from) : V3(S.anchors[from] || [0, 100, 10]);
  const B = Array.isArray(to) ? V3(to) : V3(S.anchors[to] || [0, 100, 10]);
  const d = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(0.5); mid.z += Math.min(12, d * 0.25) * (opt.bend ?? 1); mid.x += (opt.side ?? 0) * d * 0.12;
  const curve = new THREE.QuadraticBezierCurve3(A, mid, B), n = Math.max(6, Math.min(26, Math.round(d / 2.5))), group = new THREE.Group();
  const mat = MAT.flow.clone(); mat.color.set(col); if (opt.neg) mat.opacity = 0.75;
  const r = opt.r ?? clamp(d * 0.012, 0.12, 0.55);
  const beads = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(FG, mat); b.scale.setScalar(r * (opt.neg ? 0.75 : 1)); b.renderOrder = 9; group.add(b); beads.push(b); }
  // faint guide line
  const lg = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)); const line = new THREE.Line(lg, new THREE.LineBasicMaterial({color:col, transparent:true, opacity:opt.neg ? 0.35 : 0.22, depthTest:false}));
  if (opt.neg) { line.computeLineDistances(); line.material = new THREE.LineDashedMaterial({color:col, dashSize:0.6, gapSize:0.5, transparent:true, opacity:0.7, depthTest:false}); line.computeLineDistances(); }
  line.renderOrder = 8; group.add(line); root.add(group);
  const f = {group, beads, curve, n, speed:(opt.speed ?? 1) * 0.18 * (40 / Math.max(10, d)) ** 0.4, rate:opt.rate ?? 1, phase:Math.random()};
  S.flows.push(f); return f;
}
export function setFlowRate(f, r) { f.rate = r; }
function stepFlows(dt) {
  for (const f of S.flows) {
    f.phase = (f.phase + dt * f.speed) % 1;
    for (let i = 0; i < f.n; i++) {
      const u = (f.phase + i / f.n) % 1, b = f.beads[i];
      b.visible = f.rate > 0.02 && (i / f.n) < Math.max(0.15, Math.min(1, f.rate));
      b.position.copy(f.curve.getPointAt(u));
      const fade = Math.sin(u * Math.PI); b.material.opacity = 0.25 + 0.7 * fade;
    }
  }
}

// ---------------- highlight ----------------
let hlParts = [], hlT = 0;
export function highlight(list) {
  for (const p of hlParts) if (p.mesh?.material?.emissive) p.mesh.material.emissive.set(0);
  hlParts = list || []; hlT = 0;
}
function stepHL(dt) {
  hlT += dt; const k = 0.18 + 0.16 * Math.sin(hlT * 5);
  for (const p of hlParts) if (p.mesh?.material?.emissive) p.mesh.material.emissive.setRGB(k * 0.4, k * 0.9, k);
  // case tones: overactive glands pulse warm, underactive stay dull
  for (const list of Object.values(S.glands)) for (const p of list) {
    const m = p.mesh?.material; if (!m?.emissive || hlParts.includes(p)) continue;
    const t = m.userData.tone; if (t === 'hot') m.emissive.setRGB(0.16 + 0.1 * Math.sin(S.t * 3), 0.03, 0.01); else if (!t || t !== 'hot') m.emissive.set(0);
  }
}

// ---------------- camera ----------------
let fly = null;
export function flyTo(target, pos, ms = 900) { fly = {t0:performance.now(), ms, a:controls.target.clone(), b:camera.position.clone(), ta:V3(target), pb:V3(pos)}; }
export function frameBox(min, max, dir = [0, 0, 1], pad = 1.3) {
  const c = new THREE.Vector3().addVectors(V3(min), V3(max)).multiplyScalar(0.5); const size = Math.max(1.2, V3(max).sub(V3(min)).length() * pad);
  const d = closer(size / (2 * Math.tan(camera.fov * Math.PI / 360)) * (camera.aspect < 1 ? 1.25 / Math.max(0.45, camera.aspect) : 1), min, max, dir, pad, camera);
  flyTo(c.toArray(), c.clone().addScaledVector(V3(dir).normalize(), d).toArray());
}
export function frameParts(list, dir = [0, 0, 1], pad = 1.4) {
  const bb = new THREE.Box3();
  for (const p of list) { if (!p.mesh) continue; p.mesh.updateMatrixWorld(); bb.expandByObject(p.mesh); }
  if (bb.isEmpty()) return; frameBox(bb.min.toArray(), bb.max.toArray(), dir, pad);
}

// ---------------- picking ----------------
function hookPick() {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); const dt = performance.now() - down[2]; down = null;
    if (moved > 8 || dt > 650) return;
    const r = el.getBoundingClientRect(); const m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(m, camera);
    const vis = S.parts.filter(p => p.mesh && p.mesh.visible && !(p.c === 'skin' && S.see !== 0));
    // glands and nerves win over the organs around them; the skeleton and skin last
    const tiers = [vis.filter(p => p.g && (p.layer === 'gland' || p.c === 'nucleus') || p.c === 'nerve'), vis.filter(p => p.g || ['art', 'vein', 'deep', 'csf', 'cart2', 'organ', 'gut', 'uro', 'male', 'repro', 'muscle'].includes(p.c)), vis];
    let hit = null;
    for (const t of tiers) { hit = raycaster.intersectObjects(t.map(p => p.mesh), true)[0]; if (hit) break; }
    glowHit(hit?.object, hit?.object?.userData.part?.c === 'skin');
    if (!hit) return emit('pick', null);
    let o = hit.object; while (o && !o.userData.part) o = o.parent;
    const part = o?.userData.part; let region = null;
    if (part?.attr && hit.face) region = part.attr[hit.face.a];
    emit('pick', {part, point:hit.point, region, mass:hit.object.userData.mass});
  });
}
export function project(p) {
  const v = (p.isVector3 ? p.clone() : V3(p)).project(camera); if (v.z > 1) return null;
  return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight];
}

// ---------------- frame loop ----------------
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); S.t += dt;
  if (fly) { const k = clamp((performance.now() - fly.t0) / fly.ms, 0, 1), e = k * k * (3 - 2 * k); controls.target.lerpVectors(fly.a, fly.ta, e); camera.position.lerpVectors(fly.b, fly.pb, e); if (k >= 1) fly = null; }
  stepFlows(dt); stepHL(dt);
  controls.update(); emit('frame', dt);
  renderer.render(scene, camera);
}

// a point on the cut face of a part (centroid of its vertices near the slice plane), for callout labels
export function sliceAnchor(name, axis, pos, lim) {
  const i = {sag:0, ax:1, cor:2}[axis], out = new THREE.Vector3(), v = new THREE.Vector3(); let n = 0;
  const list = name.startsWith('g:') ? (S.glands[name.slice(2)] || []).filter(p => !p.line && (!p.sex || p.sex === S.sex)) : S.parts.filter(p => p.n === name);
  for (const p of list) {
    if (!p.mesh) continue; p.mesh.updateMatrixWorld(); const a = p.mesh.geometry.attributes.position;
    for (let k = 0; k < a.count; k += 1) {
      v.fromBufferAttribute(a, k).applyMatrix4(p.mesh.matrixWorld);
      if (Math.abs(v.getComponent(i) - pos) > 0.35) continue;
      if (lim && (v.getComponent(lim[0]) < lim[1] || v.getComponent(lim[0]) > lim[2])) continue;
      out.add(v); n++;
    }
  }
  if (n) { out.multiplyScalar(1 / n); out.setComponent(i, pos); return out; }
  // not crossing the plane: centre of the part
  const bb = new THREE.Box3(); for (const p of list) if (p.mesh) bb.expandByObject(p.mesh);
  return bb.isEmpty() ? null : bb.getCenter(out);
}
