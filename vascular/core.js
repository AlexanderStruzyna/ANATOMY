// Core viewer for the vascular simulator: loads the BodyParts3D body, organs, brain, heart, lungs and central vessels
// (vasc.bin), builds every other named vessel as a tube from vessels.json, and runs the circulation: a pressure wave that
// travels out along the arteries with each heartbeat, red cells flowing through the tree, and per-case lesions
// (occlusion, stenosis, aneurysm, dissection, clot, bleeding) that change flow, colour and shape downstream.
import {closer} from '../fitview.js?v=1';
import {smooth} from '../lump.js?v=1';
import {plan, samples, tube, girth, place, STEP} from '../vesseltree.js?v=5';
import * as LES from './lesions3d.js?v=995';
import {envelope} from './blood3d.js?v=995';
import * as STENT from './stent3d.js?v=995'; import * as WEAR from './wear3d.js?v=995';
import * as SK from './skinfx.js?v=995';
import {makeCells, cellGeo, CELL} from './cells.js?v=995';
import * as H3 from '../heart3d.js?v=5';
import * as THREE from './three.module.min.js';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=995';
export {THREE};

export const S = {parts:[], ves:[], vk:{}, layer:{}, listeners:{}, skin:null, brain:[], organs:[], heart:null, lungs:[], pa:null, pv:null,
  hr:72, amp:1, pwv:260, flowOn:true, speed:1, see:2, colours:'real', les:[], dev:{}, hl:new Set(), shock:{mottle:0, pale:0, flush:0, cyan:0},
  pulseMarks:[], t:0, paused:false, beatPhase:0, sbp:120, dbp:75, terr:false};
export const LAYERS = [
  {id:'skin', name:'Skin', on:true},
  {id:'bone', name:'Skeleton', on:true},
  {id:'organ', name:'Abdominal organs', on:true},
  {id:'heart', name:'Heart and coronaries', on:true},
  {id:'lung', name:'Lungs', on:false},
  {id:'brain', name:'Brain', on:true},
  {id:'art', name:'Arteries', on:true},
  {id:'vein', name:'Veins', on:true},
  {id:'portal', name:'Portal veins', on:true},
  {id:'pulm', name:'Pulmonary vessels', on:true},
];
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
// The place in the beat (0 to 1) at x average beats. In atrial fibrillation (S.af, from the case) the beats come unevenly.
const afAt = k => { const s = Math.sin(k * 12.9898) * 43758.5453; return k + (s - Math.floor(s) - 0.5) * 0.42; };
export const beatPh = x => { if (!S.af) return ((x % 1) + 1) % 1; let k = Math.floor(x) + 1; while (afAt(k) > x) k--; return Math.min(0.999, x - afAt(k)); };
const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

let renderer, scene, camera, controls, stage, root, raycaster = new THREE.Raycaster(), clock = new THREE.Clock();
export const get = () => ({renderer, scene, camera, controls, root});

// ---------------- shared uniforms and materials ----------------
export const U = {uDim:{value:0}, uT:{value:0}, uHR:{value:72}, uPWV:{value:260}, uAmp:{value:1}, uSkinA:{value:1}, uOver:{value:1}, uMottle:{value:0}, uPale:{value:0}, uFlush:{value:0},
  uSwell:{value:1}, uBeat:{value:0}, uPP:{value:1},
  uPrD:{value:new THREE.Vector4(0, 0, 0, 0)}, uPrU:{value:new THREE.Vector4()}, uPrA:{value:new THREE.Vector4()}, uPrC:{value:new THREE.Vector4()}};   // blood under the skull presses the brain in: direction and thickness (+ lens, - crescent), the two half widths, the middle of the brain and its radius there
const NOISE = `
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*0.5+vn(p*2.03+3.1)*0.3+vn(p*4.07+7.7)*0.2; }`;
// arterial pressure wave: systolic upstroke, then the dicrotic notch and a smaller reflected wave
const PULSE = `float pwave(float ph){ return exp(-pow((ph-0.11)/0.065,2.0)) + 0.32*exp(-pow((ph-0.34)/0.07,2.0)); }`;
function vesselMat(sick) {      // sick: a vessel with an opened stretch (lesions3d.js): its wall is cut away where aW.x > 0 and drawn solid where aW.y is 1
  const m = new THREE.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.32, metalness:0, clearcoat:0.7, clearcoatRoughness:0.25, sheen:0.12, sheenColor:new THREE.Color(0xffc8c8), transparent:true, opacity:1});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aC; attribute float aD, aF, aG, aK, aH, aS; varying vec3 vW; varying float vF, vH, vD; uniform float uT,uHR,uPWV,uAmp,uPP; ${sick ? 'attribute vec2 aW; varying vec2 vWn;' : ''} ${PULSE}
#define R3D_TUBE vec4( aC, aS )
`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
float ph = fract(uT*uHR/60.0 - aD/uPWV); float pw = pwave(ph);
float sc = aG * (1.0 + aK*uAmp*uPP*aF*0.075*pw);
vH = aH; vD = aD; ${sick ? 'vWn = aW;' : ''}
transformed = aC + (transformed - aC)*sc; vF = aF;
#define R3D_RAD length( transformed - aC )
`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vF, vH, vD; uniform float uDim, uT;' + (sick ? 'varying vec2 vWn;' : '') + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
${sick ? 'if (vWn.x > 0.0) discard;' : ''}
#ifdef R3D_TONE
diffuseColor.rgb *= 0.96;   // real3d.js gives the wall its own fine marks; the speckles below cost more than all the rest of it
#else
float n = fbm(vW*7.0); diffuseColor.rgb *= 0.86 + 0.2*n;
float vv = 1.0 - abs(fbm(vW*2.6 + 3.1)*2.0 - 1.0); vv = smoothstep(0.86, 0.98, vv);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.25,0.7,0.75), vv*0.55);
#endif
float lum = dot(diffuseColor.rgb, vec3(0.3,0.5,0.2));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lum*0.55), uDim*(1.0-vH)*0.7);   // when something is selected, fade the rest
diffuseColor.a *= 1.0 - max(0.0, uDim*2.0 - 1.0)*(1.0-vH)*0.45; ${sick ? 'diffuseColor.a = mix(diffuseColor.a, 1.0, vWn.y);' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if (vH > 0.5) { float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.2)*smoothstep(0.6, 1.0, vH);      // what a case points to keeps its own color and gets a fine light rim
  totalEmissiveRadiance += vec3(0.42,0.78,0.88) * fr * (0.26 + 0.12*sin(vD*0.35 - uT*6.0)); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifndef R3D_TONE
vec3 dn = vec3(fbm(vW*11.0+1.3), fbm(vW*11.0+7.1), fbm(vW*11.0+3.7)) - 0.5; normal = normalize(normal + dn*0.32);
#endif`);
  };
  m.envMapIntensity = 0.8;
  m.customProgramCacheKey = () => sick ? 'vas-ves-open' : 'vas-ves';
  m.userData.solid = () => U.uDim.value < 0.51 && m.opacity > 0.99;   // for real3d.js: see-through only while a picked vessel fades the others; in a case (0.5) they only turn paler
  return m;
}
const PRESS = `if (uPrD.w != 0.0) { vec3 q = transformed - uPrC.xyz; float r = max(length(q), 1e-3), c = dot(q/r, uPrD.xyz); if (c > -0.3) {
  vec3 t = q/r - uPrD.xyz*c; float l = max(length(t), 1e-4), s = acos(clamp(c, -1.0, 1.0))*uPrC.w/l*length(vec2(dot(t, uPrU.xyz)/uPrU.w, dot(t, uPrA.xyz)/uPrA.w));
  float g = uPrD.w > 0.0 ? pow(max(0.0, 1.0 - s*s), 0.72) : pow(max(0.0, 1.0 - pow(s, 2.6)), 0.9); g *= abs(uPrD.w)*smoothstep(0.25, 1.65, abs(q.x))*step(0.0, q.x*uPrD.x);
  transformed -= q/r*(g + 0.12*step(0.02, g))*smoothstep(0.1, 0.92, r/uPrC.w); } }`;
function surface(mat, kind) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    const skin = kind === 'skin'; if (skin) { Object.assign(sh.uniforms, SK.UF); sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + SK.ROUGH).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + SK.RELIEF); }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uSwell;' + (skin ? '\nattribute vec4 ovc; attribute float sw; varying vec4 vOv;' : '') + (kind === 'brain' ? '\nuniform vec4 uPrD, uPrU, uPrA, uPrC;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (skin ? 'transformed += normal * sw * uSwell;' : kind === 'brain' ? PRESS : ''))
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;' + (skin ? '\nvOv = ovc;' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uOver,uMottle,uPale,uFlush;' + (skin ? '\nvarying vec4 vOv;' : '') + NOISE + (skin ? SK.GL + '\n#define R3D_NOT skA > .5\n' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + ({
        skin:`\n#ifdef R3D_TONE\nfloat n=0.5;\n#else\nfloat n=fbm(vW*2.2);\n#endif\ndiffuseColor.rgb*=0.93+0.1*n;
float ext = clamp(max(smoothstep(12.0,24.0,abs(vW.x)), 1.0-smoothstep(55.0,80.0,vW.y)),0.0,1.0);
if (uMottle*ext > .01) { float lace = clamp(skNet(vW*.34, .24)*.9 + .55*smoothstep(.45,.75,vn(vW*.33+5.0))*smoothstep(.3,.7,vn(vW*1.4)), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, skc(.56,.35,.44), uMottle*ext*lace*0.85); }
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86,0.8,0.76), uPale*0.55);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93,0.45,0.4), uFlush*0.35);
diffuseColor.rgb = mix(diffuseColor.rgb, vOv.rgb, vOv.a*uOver);
` + SK.COLOR,
        organ:`\n#ifdef R3D_TONE\ndiffuseColor.rgb*=0.975;\n#else\nfloat n=fbm(vW*3.0); diffuseColor.rgb*=0.85+0.25*n;\n#endif\n`,
        brain:`\n#ifdef R3D_TONE\ndiffuseColor.rgb*=0.95;\n#else\nfloat g=fbm(vW*5.0); diffuseColor.rgb*=0.8+0.3*g;\n#endif\n`,
        bone:`\n#ifdef R3D_TONE\ndiffuseColor.rgb*=0.97;\n#else\nfloat g=fbm(vW*4.0); diffuseColor.rgb*=0.9+0.14*g;\n#endif\n`}[kind] || ''));
  };
  mat.customProgramCacheKey = () => 'vas-' + kind;
  return mat;
}
// the heart and its coronary vessels (heart3d.js): fat in the grooves, vessels sunk into it, and with every beat the ventricles squeeze and twist
const HEART = [2, 123.7, 12.2];
function heartMat(o) {
  const m = new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:0.5, clearcoat:0.5, clearcoatRoughness:0.3, ...o});
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uBeat;'); H3.wear(sh, {at:HEART, beat:'uBeat', loss:!!o}); };
  m.customProgramCacheKey = () => 'vas-h3' + (o ? 'l' : '');
  return m;
}
const MAT = {};
function mats() {
  MAT.skin = surface(new THREE.MeshPhysicalMaterial({color:0xd9a88c, roughness:0.62, sheen:0.4, sheenColor:new THREE.Color(0xffd0c0), transparent:true, opacity:1, depthWrite:true}), 'skin');
  MAT.bone = surface(new THREE.MeshStandardMaterial({color:0xe3d8c0, roughness:0.68, envMapIntensity:0.5, transparent:true, opacity:0.32, depthWrite:false}), 'bone');
  MAT.cart = surface(new THREE.MeshStandardMaterial({color:0xb5c2bc, roughness:0.45, transparent:true, opacity:0.4, depthWrite:false}), 'bone');
  MAT.eye = new THREE.MeshPhysicalMaterial({color:0xf4f1ea, roughness:0.15, clearcoat:1});
  MAT.brain = surface(new THREE.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.5, clearcoat:0.25, transparent:true, opacity:0.55, depthWrite:false}), 'brain');
  MAT.heart = heartMat({transparent:true, opacity:1}); MAT.cor = heartMat(); MAT.cv = heartMat();
  MAT.lung = new THREE.MeshPhysicalMaterial({color:0xe8a0a8, roughness:0.6, transparent:true, opacity:0.16, depthWrite:false, side:THREE.DoubleSide});
  MAT.ves = vesselMat();
  MAT.pa = new THREE.MeshPhysicalMaterial({color:0xffffff, vertexColors:true, roughness:0.35, clearcoat:0.6, transparent:true, opacity:1});
  MAT.clot = surface(new THREE.MeshPhysicalMaterial({color:0x4a0a0c, roughness:0.75, clearcoat:0.2}), 'organ');
  MAT.blood = new THREE.MeshPhysicalMaterial({color:0x6e0b0b, roughness:0.25, clearcoat:0.8, transparent:true, opacity:0.78, depthWrite:false});
  MAT.flap = new THREE.MeshPhysicalMaterial({color:0xf2d6c8, roughness:0.4, side:THREE.DoubleSide, transparent:true, opacity:0.95});
  MAT.plaque = new THREE.MeshStandardMaterial({color:0xe8cf7a, roughness:0.6});
  MAT.dev = new THREE.MeshPhysicalMaterial({color:0xf3f6f8, roughness:0.3, clearcoat:0.8});
  MAT.devY = new THREE.MeshPhysicalMaterial({color:0xffd24a, roughness:0.35, clearcoat:0.6});
  MAT.devB = new THREE.MeshPhysicalMaterial({color:0x58b7ff, roughness:0.35, clearcoat:0.6});
  MAT.devR = new THREE.MeshPhysicalMaterial({color:0xff5b4a, roughness:0.35, clearcoat:0.6});
  MAT.balloon = new THREE.MeshPhysicalMaterial({color:0xcfe9ff, roughness:0.15, clearcoat:1, transparent:true, opacity:0.75});
  MAT.metal = new THREE.MeshStandardMaterial({color:0xc9d1d8, metalness:0.9, roughness:0.25, wireframe:true});
  MAT.graft = new THREE.MeshStandardMaterial({color:0xf0f0ea, roughness:0.8, transparent:true, opacity:0.85});
  MAT.ring = new THREE.MeshBasicMaterial({color:0x2bc4e0, transparent:true, opacity:0.95, depthTest:false});
  MAT.sewn = new THREE.MeshPhysicalMaterial({color:0x8e3a34, roughness:0.4, clearcoat:0.5, clearcoatRoughness:0.3});
}
export const COL = {art:[0.62, 0.035, 0.03], artTB:[0.92, 0.1, 0.08], vein:[0.17, 0.07, 0.22], veinTB:[0.15, 0.32, 0.85], portal:[0.38, 0.16, 0.28], portalTB:[0.62, 0.3, 0.75],
  dead:[0.33, 0.24, 0.24], clot:[0.25, 0.03, 0.04], plaque:[0.9, 0.78, 0.42], hl:[0.2, 0.95, 1.0], cong:[0.15, 0.05, 0.25], spasm:[0.95, 0.55, 0.5]};

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=995').then(m => m.tune(renderer)).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0e12);
  camera = new THREE.PerspectiveCamera(32, 1, 0.3, 2000); camera.position.set(0, 95, 330);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 88, 8); controls.enableDamping = true; controls.dampingFactor = 0.12;
  H3.ready(THREE, renderer);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 3; controls.maxDistance = 700; controls.zoomToCursor = true;
  controls.screenSpacePanning = true; controls.enablePan = true; controls.panSpeed = 1.1; controls.zoomSpeed = 1.2;   // zoom toward the pointer; right-drag or two fingers to move
  // studio-like environment for soft reflections on the wet vessel walls: a dark dome with three soft boxes
  const es = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 32, 16), cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 50, c = 0.06 + 0.32 * Math.max(0, y) ** 1.5; cols.push(c * 1.02, c, c * 0.97); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true})));
  for (const [x, y, z, w, h, k] of [[0, 30, 30, 40, 14, 2.4], [-38, 12, -10, 10, 30, 1.2], [36, 8, 12, 12, 26, 0.9]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(k, k * 0.97, k * 0.92), side:THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b);
  }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  // background: soft vignette
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bg = bc.getContext('2d'), gr = bg.createRadialGradient(128, 110, 10, 128, 128, 190);
  gr.addColorStop(0, '#1d2731'); gr.addColorStop(0.55, '#10161d'); gr.addColorStop(1, '#06080b'); bg.fillStyle = gr; bg.fillRect(0, 0, 256, 256);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 0.8));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.9); key.position.set(80, 160, 200); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 1.1); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 0.8); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  root = new THREE.Group(); scene.add(root);
  mats();
  const ro = new ResizeObserver(resize); ro.observe(el); resize();
  renderer.setAnimationLoop(frame);
  hookPick();
}
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 42 : 32; camera.updateProjectionMatrix(); STENT.PX.value = 2 * Math.tan(camera.fov * Math.PI / 360) / h;
}

// ---------------- loading ----------------
export async function load(onProgress) {
  const meta = await (await fetch('meta.json?v=5')).json();
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=995')).unpackMesh('vasc.mpk?v=8', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('vasc.bin?v=5'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // the same pack as text, for hosts that cannot serve .mpk or .bin files
      onProgress(0.2); const b64 = (await import('./vascbin.js?v=20')).default; onProgress(0.6);
      buf = await (await import('./meshpack.js?v=995')).unpackMesh(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
      if (!buf) throw new Error('this browser is too old to unpack the model (needs Safari 16.4+, Chrome 80+)');
    }
    const total = res && +res.headers.get('content-length') || 4355624;
    if (res && res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(0.9, got / total)); }
      buf = new Uint8Array(got); let o = 0; for (const ch of chunks) { buf.set(ch, o); o += ch.length; } buf = buf.buffer;
    } else if (res) buf = await res.arrayBuffer();
  }
  const VJ = await (await fetch('vessels.json?v=5')).json();
  let off = 0;
  for (const p of meta.parts) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6;
    const idx = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    let attr = null; if (p.a) { attr = new Uint8Array(buf.slice(off, off + p.v * p.a)); off += p.v * p.a; if (off % 2) off++; }
    const pos = new Float32Array(p.v * 3), s = [0, 1, 2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.lo[k] + q[i * 3 + k] * s[k];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingBox();
    if (['heart', 'cor', 'cv'].includes(p.c)) { H3.dress(THREE, g, attr, p.a); if (p.a === 9) { const t = attr; attr = new Uint8Array(p.v); for (let i = 0; i < p.v; i++) attr[i] = t[i * 9]; } }      // the first byte says which coronary artery feeds this place
    S.parts.push({...p, geo:g, attr});
  }
  buildVessels(VJ.v); S.fed = (VJ.brain || []).map(k => S.vk[k]);      // which artery feeds which place of the brain (tools/inside/brainfeed.mjs)
  buildBody();
  buildParticles();
  buildPulses();
  onProgress(1);
  recompute(); applyLayers(); emit('loaded');
  import('../teeth3d.js?v=1').then(m => m.teeth(THREE)).then(L => {     // the jaws of the pack are empty
    MAT.tooth = surface(new THREE.MeshStandardMaterial({color:0xefe6d2, roughness:0.35, envMapIntensity:0.6, transparent:true, opacity:MAT.bone.opacity, depthWrite:false}), 'bone');
    L.forEach((t, i) => { const p = {id:'tooth' + i, n:t.n, c:'bone', geo:t.geo, attr:null, layer:'bone'}; p.mesh = new THREE.Mesh(t.geo, MAT.tooth); p.mesh.userData.part = p; p.mesh.userData.cat = 'tooth'; S.parts.push(p); root.add(p.mesh); });
    applyLayers();
  }).catch(e => console.warn('teeth', e));
}

// ---------------- vessels ----------------
const KIND_LAYER = {a:'art', v:'vein', p:'portal'};
function buildVessels(list) {
  list.forEach((d, i) => {
    const ob = {...d, name:d.n, i, children:[], dir:(d.kind === 'a' || ['rpv', 'lpv'].includes(d.k)) ? 'out' : 'in', layer:KIND_LAYER[d.kind] || 'art', flow0:1, blocks:[], cong:0, state:null, dist0:0};
    S.ves.push(ob); S.vk[d.k] = ob;
  });
  for (const ob of S.ves) if (ob.parent && S.vk[ob.parent]) { ob.p = S.vk[ob.parent]; ob.p.children.push(ob); }
  // one wall for the whole tree (vesseltree.js). Small vessels are drawn a little bolder so they read at body scale, those of the brain nearly as thin as they are
  for (const ob of S.ves) if (ob.kind === 'v') ob.valve = VALVE[ob.k.replace(/_[LR]$/, '')] || 0;
  plan(S.ves, (r, v) => r * (1 + (v.cereb ? 0.18 : 0.6) * clamp((0.36 - r) / 0.3, 0, 1)));
  const v3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  for (const ob of S.ves) { const s = samples(ob); ob.P = s.P; ob.T = s.T.map(v3); ob.N = s.N.map(v3); ob.B = s.B.map(v3); ob.flowArr = new Float32Array(ob.n).fill(1); ob.gArr = new Float32Array(ob.n).fill(1); if (ob.p) ob.tpc = (ob.tp ?? 1) * ob.p.len; }
  // distance from the aortic valve along the tree, for the pulse wave delay
  const dist = ob => { if (ob._dd != null) return ob._dd; ob._dd = ob.p && ob.dir === 'out' ? dist(ob.p) + ob.tpc : 0; return ob._dd; };
  for (const ob of S.ves) ob.dist0 = dist(ob);
  for (const ob of S.ves) {
    ob.geo = ob.geo0 = tubeGeo(ob); ob.mesh = new THREE.Mesh(ob.geo, MAT.ves); ob.mesh.userData.ves = ob; ob.mesh.renderOrder = 2;
    root.add(ob.mesh);
  }
}
// cm from one valve to the next in the veins that have them; the wall bulges a little above each
const VALVE = {gsv:5.5, ssv:4.5, aasv:6, cfv:6, fv:7, dfv:6, popv:6.5, ptv:3.2, atv:3.2, perv:3.2, gastv:4, dfacv:4, scv:9, axv:7, brv:4.5, bas:5, ceph:5.5, mcv:4.5, radv:3.4, ulnv:3.4, mav:5, ej:7, ajv:6};
function tubeGeo(ob, dense) {
  const t = tube(ob, dense), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(t.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(t.nor, 3)); g.setIndex(new THREE.BufferAttribute(t.idx, 1));
  g.setAttribute('aC', new THREE.BufferAttribute(t.ctr, 3)); g.userData.si = t.way; g.userData.own = t.own; g.userData.end = t.end; if (t.side) g.userData.side = [t.side, t.by, t.run];   // place along the vessel, in samples; its fine side branches
  finishVesselGeo(ob, g);
  g.userData.seat = t.seat.map((h, i) => h && h.p.P ? {...h, a:t.end[i][0], n:t.end[i][1]} : null);
  for (const h of g.userData.seat) if (h) { const {aC, aD, aK} = g.attributes; aC.array.set(h.c, h.a * 3); for (let q = 0; q < h.n; q++) { aD.array[h.a + q] = h.p.dir === 'out' ? h.p.dist0 + h.w[q] : 0; aK.array[h.a + q] = h.p.kind === 'a' ? 1 : 0; } }      // where it hangs on another vessel it moves with that one's wall
  return g;
}
// a sick stretch needs closer rings than a healthy vessel: its tube is built again for the case and put back afterwards. What it looks like is in lesions3d.js
let lesB = null, lesS = null;
function sickTubes() {
  for (const ob of S.ves) {
    const list = S.les.concat(held()).filter(l => l.v === ob.k), key = JSON.stringify(list, (k, v) => k[0] === '_' ? undefined : v); if (key === (ob.sickKey || '[]')) continue; ob.sickKey = key;
    const X = ob.sick = list.length ? LES.sick(ob, list) : null, zones = X ? X.q.map(c => [c.w - c.L * 1.5 - 1.2 * c.R, c.w + c.L * 1.5 + 3 * c.R]) : []; for (const w of X ? X.win : []) zones.push([w[0] - 0.4, w[1] + 0.4]);
    if (ob.geo !== ob.geo0) ob.geo.dispose(); ob.geo = X ? tubeGeo(ob, zones) : ob.geo0; ob.mesh.geometry = ob.geo; if (X) swell(ob, X);
    const m = wallMat(ob); if (ob.mesh.material !== m) ob.mesh.material = m;
  }
}
// the width of a sick wall at every point, with normals that belong to the new shape; X.w, X.h: where each point is along and around the vessel
function swell(ob, X) {
  const g = ob.geo, P = g.attributes.position.array, C = g.attributes.aC.array, N = g.attributes.normal.array, n = P.length / 3, si = g.userData.si, o = new Float64Array(12), Q = new Float32Array(P.length), I = g.index.array, k = ob.len / (ob.n - 1); X.G = new Float32Array(n).fill(1); X.h = new Float32Array(n); let lw = -1, c = null, R = 1;
  Q.set(P); for (let v = 0, a = 0; v < (g.userData.own || n); v++, a += 3) {
    const w = si[v] * k; if (w !== lw) { place(ob.L, w, o); c = LES.cross(X, w, c || {}); R = girth(ob, w); lw = w; } const x = P[a] - C[a], y = P[a + 1] - C[a + 1], z = P[a + 2] - C[a + 2], h = X.h[v] = Math.atan2(x * o[9] + y * o[10] + z * o[11], x * o[6] + y * o[7] + z * o[8]), f = X.G[v] = LES.reach(c, h) / R; Q[a] = C[a] + x * f; Q[a + 1] = C[a + 1] + y * f; Q[a + 2] = C[a + 2] + z * f;
  }
  const add = (p, s, D) => { for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, d = I[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[a], vy = p[d + 1] - p[a + 1], vz = p[d + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const e of [a, b, d]) { D[e] += nx * s; D[e + 1] += ny * s; D[e + 2] += nz * s; } } };
  const A = new Float32Array(P.length), B = new Float32Array(P.length); add(P, 1, A); add(Q, 1, B); for (let a = 0; a < P.length; a += 3) { const la = Math.hypot(A[a], A[a + 1], A[a + 2]) || 1, lb = Math.hypot(B[a], B[a + 1], B[a + 2]) || 1, x = N[a] + B[a] / lb - A[a] / la, y = N[a + 1] + B[a + 1] / lb - A[a + 1] / la, z = N[a + 2] + B[a + 2] / lb - A[a + 2] / la, l = Math.hypot(x, y, z) || 1; N[a] = x / l; N[a + 1] = y / l; N[a + 2] = z / l; }
  if (X.win.length) { const W = new Float32Array(n * 2); for (let v = 0; v < n; v++) W[v * 2] = -1; g.setAttribute('aW', new THREE.BufferAttribute(W, 2)); }
  const K = Math.max(2, Math.ceil(ob.len / 0.06)); X.tab = new Float32Array(K * 3 + 3); X.out = new Float32Array(K + 1); X.K = K; for (let i = 0; i <= K; i++) { LES.channel(X, i / K * ob.len, o); X.tab.set([o[0], o[1], o[2]], i * 3); c = LES.cross(X, i / K * ob.len, c || {}); X.out[i] = Math.hypot(c.x, c.y) + c.r * (1 + c.bump); } ob.lArr = new Float32Array(ob.n); for (let i = 0; i < ob.n; i++) { LES.channel(X, i / (ob.n - 1) * ob.len, o); ob.lArr[i] = o[2] / (0.84 * o[3]); }
}
// the opening has turned toward the viewer: tell the wall
function openWall(X) {
  const g = X.ob.geo, a = g.attributes.aW; if (!a) return; const si = g.userData.si, k = X.ob.len / (X.ob.n - 1), o = [0, 0]; for (let v = 0; v < (g.userData.own || si.length); v++) { LES.edge(X, si[v] * k, X.h[v], o); a.array[v * 2] = o[0]; a.array[v * 2 + 1] = o[1]; } a.needsUpdate = true;
}
// a vessel that goes on from another one carries its picture on: the way along it is counted from where that one ends, and the axis for the way around is the same, if the vessel never runs along it
const goesOn = ob => { const i = [0, 1].find(i => ob.J[i] && ob.J[i].e === 1 - i && ob.J[i].p.T); return i === undefined ? null : [ob.J[i].p, i]; };
const run0 = ob => { if (ob.run0 === undefined) { const g = goesOn(ob); ob.run0 = !g ? 0 : g[1] ? run0(g[0]) - (ob.n - 1) * STEP : run0(g[0]) + (g[0].n - 1) * STEP; } return ob.run0; };
const axisOf = ob => { if (ob.axis === undefined) { const g = goesOn(ob), k = g ? axisOf(g[0]) : -1; if (k >= 0 && ob.T.every(t => Math.abs(t.getComponent(k)) < 0.9)) return ob.axis = k; const W = [0, 0, 0]; for (const t of ob.T) { W[0] += t.x ** 6; W[1] += t.y ** 6; W[2] += t.z ** 6; } ob.axis = W[0] <= W[1] && W[0] <= W[2] ? 0 : W[2] <= W[1] ? 2 : 1; } return ob.axis; };
function finishVesselGeo(ob, g) {
  const cnt = g.attributes.position.count, si = g.userData.si;
  const aD = new Float32Array(cnt), aK = new Float32Array(cnt).fill(ob.kind === 'a' ? 1 : 0);
  for (let v = 0; v < cnt; v++) aD[v] = ob.dir === 'out' ? ob.dist0 + si[v] * STEP : 0;
  g.setAttribute('aD', new THREE.BufferAttribute(aD, 1)); g.setAttribute('aK', new THREE.BufferAttribute(aK, 1));
  g.setAttribute('aF', new THREE.BufferAttribute(new Float32Array(cnt).fill(1), 1)); g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(cnt), 1)); g.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(cnt).fill(1), 1));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cnt * 3), 3));
  // which way the vessel runs at every point, for the fibers and fine vessels in its wall (real3d.js, section 5: the axis it never runs along is the fourth value)
  const ax = new Int8Array(cnt * 4), aS = new Float32Array(cnt), P = g.attributes.position.array, C = g.attributes.aC.array, ref = axisOf(ob), s0 = run0(ob);
  for (let v = 0, a = 0; v < cnt; v++, a += 3) { const t = ob.T[clamp(Math.round(si[v]), 0, ob.n - 1)]; ax[v * 4] = t.x * 127; ax[v * 4 + 1] = t.y * 127; ax[v * 4 + 2] = t.z * 127; ax[v * 4 + 3] = -42 * (1 + ref); aS[v] = s0 + si[v] * STEP + (P[a] - C[a]) * t.x + (P[a + 1] - C[a + 1]) * t.y + (P[a + 2] - C[a + 2]) * t.z; }
  const sd = g.userData.side; if (sd) { const o = new Float64Array(12); for (let v = g.userData.own; v < cnt; v++) { place(sd[0][sd[1][v]].L, sd[2][v], o); const x = Math.abs(o[3]), y = Math.abs(o[4]), z = Math.abs(o[5]); ax[v * 4] = o[3] * 127; ax[v * 4 + 1] = o[4] * 127; ax[v * 4 + 2] = o[5] * 127; ax[v * 4 + 3] = -42 * (1 + (x <= y && x <= z ? 0 : z <= y ? 2 : 1)); aS[v] = sd[2][v]; } }
  g.setAttribute('r3dAx', new THREE.BufferAttribute(ax, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
}
// a point on a vessel at fraction u (0 = where blood enters)
export function vPoint(k, u) { const ob = S.vk[k]; if (!ob) return new THREE.Vector3(); const i = clamp(Math.round(u * (ob.n - 1)), 0, ob.n - 1); return new THREE.Vector3(ob.P[i * 3], ob.P[i * 3 + 1], ob.P[i * 3 + 2]); }
export function vRadius(k, u) { const ob = S.vk[k]; const i = clamp(Math.round(u * (ob.n - 1)), 0, ob.n - 1); return ob.R[i]; }

// ---------------- body, organs, brain, heart ----------------
function buildBody() {
  for (const p of S.parts) {
    if (p.c === 'ves') continue;
    let m, layer;
    if (p.c === 'skin') {
      m = MAT.skin; layer = 'skin'; const n = p.geo.attributes.position.count;
      p.geo.setAttribute('ovc', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); p.geo.setAttribute('sw', new THREE.BufferAttribute(new Float32Array(n), 1)); S.skin = p;
    }
    else if (p.c === 'bone') { m = MAT.bone; layer = 'bone'; }
    else if (p.c === 'cart') { m = MAT.cart; layer = 'bone'; }
    else if (p.c === 'eye') continue;
    else if (p.c === 'organ') {
      const base = ORGCOL[p.n] || 0xa65a4e;
      m = surface(new THREE.MeshPhysicalMaterial({color:base, roughness:0.45, clearcoat:0.35, transparent:true, opacity:0.35, depthWrite:false, vertexColors:!!p.attr}), 'organ'); layer = 'organ';
      p.baseCol = new THREE.Color(base); S.organs.push(p);
      if (p.attr) { const n = p.geo.attributes.position.count; p.geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); }
    }
    else if (p.c === 'lung') { m = MAT.lung; layer = 'lung'; S.lungs.push(p); }
    else if (p.c === 'pa' || p.c === 'pv') {
      m = MAT.pa; layer = 'pulm'; const n = p.geo.attributes.position.count; p.geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); S[p.c] = p;
    }
    else if (p.c === 'cor') { m = MAT.cor; layer = 'heart'; }
    else if (p.c === 'cv') { m = MAT.cv; layer = 'heart'; }
    else if (p.c === 'heart') { m = MAT.heart; layer = 'heart'; p.geo.setAttribute('loss', new THREE.BufferAttribute(new Float32Array(p.v), 1)); p.terr = H3.shares(p.attr, p.geo.index.array, 3); S.heart = p; }
    else if (p.c === 'brain') { m = MAT.brain; layer = 'brain'; const n = p.geo.attributes.position.count; p.geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); S.brain.push(p); }
    else continue;
    const mesh = new THREE.Mesh(p.geo, m); mesh.userData.part = p; p.mesh = mesh; p.layer = layer;
    if (p.c === 'skin') mesh.renderOrder = 6; else if (p.c === 'lung' || p.c === 'brain') mesh.renderOrder = 4;
    root.add(mesh);
  }
}
const ORGCOL = {Liver:0x7e4840, Spleen:0x6c3848, 'Right kidney':0x804b45, 'Left kidney':0x804b45, Stomach:0xd59a8a, Duodenum:0xd9a07c, Jejunum:0xdc9b86, Ileum:0xd8988a,
  Colon:0xc9a07a, Rectum:0xc48f78, Appendix:0xd0a080, Pancreas:0xe0b48a, Gallbladder:0x5a8a4a, 'Urinary bladder':0xe0bfa0, Esophagus:0xd08b7c};

// ---------------- state: flow, congestion, colours ----------------
// lesion types: occl (occlusion, sev 0..1 = how complete), sten (stenosis), aneur (aneurysm, scale), dissect, clot (venous
// thrombus), bleed (rupture / haematoma), spasm, dil (diffuse dilation), embol (moving embolus is handled by ui)
export function setLesions(list) { S.les = (list || []).map(l => ({...l})); for (const ob of S.ves) ob.rev = S.les.some(l => l.t === 'rev' && l.v === ob.k); sickTubes(); recompute(); buildLesionMeshes(); }
export function recompute() {
  for (const ob of S.ves) { ob.flowArr.fill(1); ob.gArr.fill(1); ob.cong = 0; ob.congArr = null; ob.mark = null; }
  // diffuse states
  const g = S.global || {};
  if (g.vasodil) for (const ob of S.ves) if (ob.kind === 'a' && !ob.mesh?.userData?.big) for (let i = 0; i < ob.n; i++) ob.gArr[i] *= 1 + 0.12 * g.vasodil;
  if (g.constrict) for (const ob of S.ves) if (ob.kind === 'a' && ob.R[0] < 0.3) for (let i = 0; i < ob.n; i++) ob.gArr[i] *= 1 - 0.25 * g.constrict;
  if (g.veinFlat) for (const ob of S.ves) if (ob.kind === 'v') for (let i = 0; i < ob.n; i++) ob.gArr[i] *= 1 - 0.3 * g.veinFlat;
  if (g.veinFull) for (const ob of S.ves) if (ob.kind === 'v' && ob.R[0] > 0.25) for (let i = 0; i < ob.n; i++) ob.gArr[i] *= 1 + 0.25 * g.veinFull;
  // arterial flow: walk from the root down
  const blocks = {}; for (const l of S.les) if (['occl', 'sten', 'clotA', 'dissect', 'comp', 'spasm'].includes(l.t) || (l.t === 'clot' && S.vk[l.v]?.kind === 'a')) (blocks[l.v] ||= []).push(l);
  const walk = (ob, fin) => {
    let f = fin;
    for (let i = 0; i < ob.n; i++) {
      for (const l of blocks[ob.k] || []) { const at = Math.round(l.u * (ob.n - 1)); if (i === at) f = Math.min(f, (l.t === 'sten' || l.t === 'comp') ? 1 - Math.max(0, (l.sev ?? 0.6) - 0.5) * 1.6 : l.t === 'spasm' ? 1 - (l.sev ?? 0.6) * 0.85 : l.t === 'dissect' ? (l.flow ?? 0.7) : (1 - (l.sev ?? 1)) + (l.coll ?? 0.08) * (l.sev ?? 1)); }
      ob.flowArr[i] = f;
    }
    // A branch takes the flow of the parent where it leaves it, and also anything blocking the parent within half a
    // centimeter downstream, because a block that close sits at the branch point itself (an aortic bifurcation
    // occlusion starves both iliacs, even though it is drawn just past where they leave).
    for (const c of ob.children) if (c.dir === 'out') walk(c, ob.flowArr[clamp(Math.round((c.tp ?? 1) * (ob.n - 1)) + 2, 0, ob.n - 1)]);
  };
  // global perfusion (shock) scales every artery
  const gp = g.perf ?? 1;
  walk(S.vk.asc, gp);
  // the circle of Willis: posterior circulation gets the basilar's flow; communicating arteries rescue blocked carotids a little
  for (const k of ['pca_R', 'pca_L', 'sca_R', 'sca_L', 'aica_R', 'aica_L']) { const ob = S.vk[k]; if (ob?.p) walk(ob, ob.p.flowArr[ob.p.n - 1]); }
  if (S.vk.basilar) { const fb = Math.max(S.vk.vert_R.flowArr.at(-1), S.vk.vert_L.flowArr.at(-1)) * gp; S.vk.basilar.flowArr.fill(fb); for (const c of S.vk.basilar.children) walk(c, fb); }
  for (const s of ['_R', '_L']) {   // carotid blocked below the circle: collateral from the other side through the AComm/PComm
    const ica = S.vk['ica' + s]; if (!ica) continue; const fin = ica.flowArr.at(-1);
    if (fin < 0.6 && !S.les.some(l => l.v.startsWith('mca' + s) || l.v.startsWith('aca' + s))) {
      const rescue = Math.min(1, fin + (g.willis ?? 0.55)) * gp; for (const k of ['aca', 'mca']) walk(S.vk[k + s], rescue);
    }
  }
  // veins: congestion upstream of a clot or compression
  const clots = S.les.filter(l => (l.t === 'clot' || l.t === 'compress') && S.vk[l.v] && S.vk[l.v].kind !== 'a');
  for (const ob of S.ves) if (ob.dir === 'in' || ob.kind !== 'a') {
    let c = 0, cur = ob, at = cur.n - 1;
    for (let hop = 0; hop < 12 && cur; hop++) {
      for (const l of clots) if (l.v === cur.k) { const ci = Math.round(l.u * (cur.n - 1)); if (cur === ob || at <= ci + 2) c = Math.max(c, l.sev ?? 0.9); }
      if (cur.dir !== 'in' || !cur.p) break;
      at = clamp(Math.round((cur.tp ?? 0) * (cur.p.n - 1)), 0, cur.p.n - 1); cur = cur.p;
    }
    ob.cong = c;
    if (c) for (let i = 0; i < ob.n; i++) ob.gArr[i] *= 1 + 0.22 * c;
  }
  // a clotted vein carries little flow beyond the clot
  for (const l of clots) { const ob = S.vk[l.v]; const ci = Math.round(l.u * (ob.n - 1)), w = Math.max(1, (l.len || 3) / STEP / 2); for (let i = 0; i < ob.n; i++) if (Math.abs(i - ci) <= w) ob.flowArr[i] = 1 - (l.sev ?? 0.9); }
  paintAll(); S.fv = (S.fv || 0) + 1; cutEnds();
  emit('state');
}
export function flowAt(k, u = 1) { const ob = S.vk[k]; if (!ob) return 1; return ob.flowArr[clamp(Math.round(u * (ob.n - 1)), 0, ob.n - 1)]; }
// worst arterial flow anywhere on a vessel (from u to the end)
export function minFlow(k, from = 0) { const ob = S.vk[k]; if (!ob) return 1; let m = 1; for (let i = Math.round(from * (ob.n - 1)); i < ob.n; i++) m = Math.min(m, ob.flowArr[i]); return m; }

function vesselColour(ob, i) {
  const tb = S.colours === 'text';
  let base = ob.kind === 'a' ? (tb ? COL.artTB : COL.art) : ob.kind === 'p' ? (tb ? COL.portalTB : COL.portal) : (tb ? COL.veinTB : COL.vein);
  if (ob.kind === 'a') { const f = ob.flowArr[i]; base = mixc(COL.dead, base, clamp(f * 1.15, 0, 1)); }
  else if (ob.cong) base = mixc(base, COL.cong, ob.cong * 0.6);
  for (const l of S.les) if (l.v === ob.k) {     // the outside of a sick wall; what is inside it is built in lesions3d.js
    const c = l.u * (ob.n - 1), w = Math.max(1, (l.len || 2) / STEP / 2), d = Math.abs(i - c), k = clamp((1.25 - d / w) * 2.5, 0, 1);
    if (k > 0) {
      if (l.t === 'clot') base = mixc(base, [0.10, 0.035, 0.13], 0.5 * k);
      if (l.t === 'spasm') base = mixc(base, COL.spasm, 0.42 * k);
      if (l.t === 'dissect') base = mixc(base, [0.26, 0.03, 0.10], (0.3 + 0.2 * Math.sin(i * 0.7)) * k);
      if (l.t === 'aneur') base = mixc(base, ob.kind === 'a' ? [0.60, 0.20, 0.15] : [0.24, 0.12, 0.36], 0.4 * k);
      if (l.t === 'sten' && l.how !== 'press') base = mixc(base, [0.66, 0.28, 0.17], 0.3 * k);
    }
  }
  return base;
}
export function paintAll() {
  for (const ob of S.ves) {
    const g = ob.geo, col = g.attributes.color, F = g.attributes.aF, G = g.attributes.aG, si = g.userData.si;
    const cache = [], ca = col.array, fl = ob.flowArr, ga = ob.gArr, m = ob.n - 1; for (let i = 0; i <= m; i++) cache.push(vesselColour(ob, i));
    for (let v = 0, o = 0; v < col.count; v++, o += 3) { const i = Math.min(m, si[v] | 0), j = Math.min(m, i + 1), f = si[v] - i, c = cache[i], d = cache[j]; ca[o] = c[0] + (d[0] - c[0]) * f; ca[o + 1] = c[1] + (d[1] - c[1]) * f; ca[o + 2] = c[2] + (d[2] - c[2]) * f; F.array[v] = fl[i] + (fl[j] - fl[i]) * f; G.array[v] = ga[i] + (ga[j] - ga[i]) * f; }
    if (ob.sick) { const W = ob.sick.G; for (let v = 0; v < W.length; v++) G.array[v] *= W[v]; }
    (g.userData.seat || []).forEach((h, e) => { if (!h) return; const p = h.p, k = (p.n - 1) / p.len, own = g.userData.own || col.count;      // the ring on the other vessel goes with its flow and width, and the color passes softly from one to the other
      let mid = 0; for (let q = 0; q < h.n; q++) { const x = clamp(h.w[q] * k, 0, p.n - 1), i = Math.min(p.n - 2, x | 0), f = x - i; mid += x / h.n; F.array[h.a + q] = p.flowArr[i] + (p.flowArr[i + 1] - p.flowArr[i]) * f; G.array[h.a + q] = p.gArr[i] + (p.gArr[i + 1] - p.gArr[i]) * f; }
      const c = vesselColour(p, Math.round(mid)), s = ob.len / m, r = Math.max(0.1, ob.R[e ? m : 0]), at = q => e ? ob.len - si[q] * s : si[q] * s; let d0 = 0; for (let q = 0; q < h.n; q++) d0 += at(h.a + q) / h.n;
      for (let v = 0; v < own; v++) { const x = 1 - (at(v) - d0) / (1.6 * r + 0.3); if (x <= 0) continue; const f = Math.min(1, x) ** 2 * (3 - 2 * Math.min(1, x)), o = v * 3; ca[o] += (c[0] - ca[o]) * f; ca[o + 1] += (c[1] - ca[o + 1]) * f; ca[o + 2] += (c[2] - ca[o + 2]) * f; } });
    const H = g.attributes.aH; if (H) { const on = S.hl.has(ob.k); H.array.fill(on ? 1 : 0); H.needsUpdate = true;
      if (!on && S.hl.size && ob.J) for (const e of [0, 1]) { const j = ob.J[e]; if (!(j ? [j.p, ...(j.e >= 0 ? j.p.kin[j.e] : [])] : ob.kin[e]).some(s => S.hl.has(s.k))) continue; const L = Math.min(ob.len * 0.6, 0.8 + 4 * ob.R[e ? m : 0]), k = ob.len / m; for (let v = 0; v < H.count; v++) { const w = si[v] * k, x = 1 - (e ? ob.len - w : w) / L; if (x > 0) H.array[v] = Math.max(H.array[v], x * x * (3 - 2 * x)); } } }      // beside a vessel that is pointed to the others pale softly
    col.needsUpdate = F.needsUpdate = G.needsUpdate = true;
    if (ob.geo.boundingSphere) ob.geo.boundingSphere.radius *= 1.0;
  }
  paintSkin(); paintOrgans(); paintBrain(); paintHeart(); paintPulm();
}
function paintSkin() {
  const p = S.skin; if (!p) return; const a = p.geo.attributes.ovc, sw = p.geo.attributes.sw, n = a.count, at = p.attr;
  const af = S.ves.map(ob => ob.kind === 'a' ? Math.min(...[ob.flowArr[ob.n - 1], ob.flowArr[Math.floor(ob.n / 2)]]) : 1);
  const vc = S.ves.map(ob => ob.cong || 0);
  const ext = S.skinFx || {}, own = !!(S.skRows && S.skRows.length); if (own) SK.follow(S, minFlow);      // a case with its own findings on the skin (skinfx.js) needs no broad color by territory
  let any = false;
  for (let i = 0; i < n; i++) {
    const f = af[at[i * 2]], c = vc[at[i * 2 + 1]];
    let col = null, alpha = 0;
    if (f < 0.85 && !own) { col = f < 0.35 ? [0.82, 0.8, 0.78] : [0.88, 0.75, 0.72]; alpha = clamp((0.85 - f) * 1.3, 0, 0.85); if (f < 0.2) col = [0.7, 0.72, 0.78]; }
    if (c > 0.05 && !own) { col = [0.45, 0.16, 0.42]; alpha = Math.max(alpha, c * 0.6); }
    if (ext.blanch) { const x = p.geo.attributes.position, b = ext.blanch, d = Math.hypot(x.getX(i) - b[0], (x.getY(i) - b[1]) * 0.8, x.getZ(i) - b[2]) / b[3] * (1 + 0.12 * Math.sin(x.getY(i) * 2.1) + 0.08 * Math.sin(x.getX(i) * 5)); if (d < 1.25) { const e = clamp((d - 0.62) / 0.3, 0, 1); col = mixc([0.90, 0.86, 0.82], [0.50, 0.20, 0.30], e); alpha = Math.max(alpha, 0.88 * clamp((1.25 - d) / 0.35, 0, 1)); } }      // white, hard skin with a dusky edge: a vasopressor in the tissue
    if (ext.bruise) { const x = p.geo.attributes.position; const d = Math.hypot(x.getX(i) - ext.bruise[0], x.getY(i) - ext.bruise[1], x.getZ(i) - ext.bruise[2]); if (d < ext.bruise[3]) { col = [0.35, 0.18, 0.32]; alpha = Math.max(alpha, 0.75 * (1 - d / ext.bruise[3])); } }
    if (ext.red) { const x = p.geo.attributes.position; const d = Math.hypot(x.getX(i) - ext.red[0], x.getY(i) - ext.red[1], x.getZ(i) - ext.red[2]); if (d < ext.red[3]) { col = [0.9, 0.25, 0.2]; alpha = Math.max(alpha, 0.6 * (1 - d / ext.red[3])); } }
    if (col) { a.setXYZW(i, col[0], col[1], col[2], alpha); any = true; } else a.setXYZW(i, 0, 0, 0, 0);
    sw.array[i] = c * 0.55 + (ext.swell && ext.swell(i) || 0);
  }
  a.needsUpdate = sw.needsUpdate = true; U.uOver.value = 1;
}
export function setSkinFindings(list) { SK.set(S, list, k => S.vk[k] ? u => vPoint(k, u).toArray() : null); paintSkin(); }
function paintOrgans() {
  for (const p of S.organs) {
    const f = p.n === 'Colon' ? null : minFlow(p.art);
    if (p.attr) {   // colon: SMA half and IMA half
      const c = p.geo.attributes.color, fs = [minFlow('sma'), minFlow('ima')];
      for (let i = 0; i < c.count; i++) { const ff = fs[p.attr[i]]; const k = clamp(ff * 1.1, 0, 1); c.setXYZ(i, mix(0.3, 1, k), mix(0.18, 1, k), mix(0.3, 1, k)); }
      c.needsUpdate = true; continue;
    }
    const k = clamp(f * 1.1, 0, 1); p.mesh.material.color.copy(p.baseCol).lerp(new THREE.Color(0x3a1c34), 1 - k);
  }
}
const TERR = {acb:[0.35, 0.65, 1.0], cma:[0.35, 0.65, 1.0], pcb:[0.45, 0.9, 0.5], scb:[0.8, 0.5, 1.0], achor:[0.95, 0.5, 0.6], aca:[0.35, 0.65, 1.0], mca:[1.0, 0.75, 0.25], mcas:[1.0, 0.75, 0.25], mcai:[1.0, 0.6, 0.2], mcb:[1.0, 0.75, 0.25], pca:[0.45, 0.9, 0.5], sca:[0.8, 0.5, 1.0], aica:[0.8, 0.5, 1.0], pica:[0.65, 0.45, 0.95], basilar:[0.8, 0.5, 1.0], vert:[0.65, 0.45, 0.95]};
function paintBrain() {
  for (const p of S.brain) {
    const c = p.geo.attributes.color, at = p.attr, tone = /^(White|Corpus|.*[Oo]ptic|Cerebral ped)/.test(p.n) ? [0.84, 0.47, 0.45] : /^Pituitary/.test(p.n) ? [0.74, 0.36, 0.30] : [0.82, 0.33, 0.40];      // clearly pink, the white matter and the nerves a little paler
    for (let i = 0; i < c.count; i++) {
      const ob = S.fed[at[i]]; const f = ob ? minFlow(ob.k) : 1;
      let col = tone;
      if (S.terr && ob) { const t = TERR[ob.k.replace(/\d*_[RL]$/, '')] || TERR.basilar; col = mixc(col, t, 0.7); }
      if (f < 0.6) col = mixc(col, [0.35, 0.22, 0.3], clamp((0.6 - f) / 0.5, 0, 1));
      c.setXYZ(i, col[0], col[1], col[2]);
    }
    c.needsUpdate = true;
  }
}
export const CORF = [1, 1, 1];   // RCA, LAD, LCx flow (set by cases)
function paintHeart() {
  const p = S.heart, L = CORF.map(f => 1 - clamp(f, 0, 1)), key = L.join(); if (!p || p.lossKey === key) return; p.lossKey = key; const a = p.geo.attributes.loss.array, w = p.terr;      // how much of its blood every place has lost
  for (let i = 0; i < a.length; i++) a[i] = w[i * 3] * L[0] + w[i * 3 + 1] * L[1] + w[i * 3 + 2] * L[2];
  p.geo.attributes.loss.needsUpdate = true;
}
export const LOBEF = [1, 1, 1, 1, 1, 1];   // pulmonary arterial flow per lobe (trunk, RUL, RML, RLL, LUL, LLL)
function paintPulm() {
  const tb = S.colours === 'text';
  for (const [p, arterial] of [[S.pa, true], [S.pv, false]]) {
    if (!p) continue; const c = p.geo.attributes.color;
    for (let i = 0; i < c.count; i++) {
      const f = LOBEF[p.attr[i]];
      // pulmonary arteries carry blue (deoxygenated) blood, veins carry red
      let col = arterial ? (tb ? [0.2, 0.35, 0.9] : [0.36, 0.2, 0.42]) : (tb ? [0.9, 0.12, 0.1] : [0.72, 0.12, 0.1]);
      if (arterial && f < 0.9) col = mixc([0.22, 0.04, 0.05], col, f);
      c.setXYZ(i, col[0], col[1], col[2]);
    }
    c.needsUpdate = true;
  }
}
// where a vessel stops because its neighbor is hidden (a layer that is off, the focus mode of a case): its cut end
let endG = null, endKey = '';
function cutEnds() {
  const on = o => !o.mesh || o.mesh.visible, list = []; let key = '';
  if (S.ves.length && S.ves[0].J) for (const ob of S.ves) if (ob.mesh.visible) for (const i of [0, 1]) {
    const r = ob.geo.userData.end && ob.geo.userData.end[i]; if (!r) continue; const j = ob.J[i]; if (j ? on(j.p) : ob.kin[i].some(on)) continue; if (j && j.e >= 0 && j.p.kin[j.e].some(s => s.mesh && s.i < ob.i && on(s))) continue;      // two branches of a hidden trunk: once
    list.push([ob, i, r]); key += ob.k + i + ob.geo.id + '|' + ob.gArr[i ? ob.n - 1 : 0].toFixed(3) + ';';
  }
  if (key === endKey) return; endKey = key; if (endG) { root.remove(endG); endG.traverse(o => o.geometry && o.geometry.dispose()); endG = null; } if (!list.length) return;
  endG = new THREE.Group(); endG.name = 'cut ends'; root.add(endG);
  LES.ends(list.map(([ob, i, [a, n]]) => { const P = ob.geo.attributes.position, C = ob.geo.attributes.aC, G = ob.gArr[i ? ob.n - 1 : 0], c = [0, 0, 0], pts = []; for (let q = a; q < a + n; q++) { const m = [C.getX(q), C.getY(q), C.getZ(q)], p = [P.getX(q), P.getY(q), P.getZ(q)].map((x, k) => m[k] + (x - m[k]) * G); pts.push(p); for (let k = 0; k < 3; k++) c[k] += p[k] / n; } const t = ob.T[i ? ob.n - 1 : 0], s = i ? 1 : -1, d = [t.x * s, t.y * s, t.z * s];
    let f = 0; pts.forEach((p, q) => { const o = pts[(q + 1) % n], x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], u = o[0] - c[0], v = o[1] - c[1], w = o[2] - c[2]; f += (y * w - z * v) * d[0] + (z * u - x * w) * d[1] + (x * v - y * u) * d[2]; }); if (f < 0) pts.reverse();
    return {ob, P:pts, c, d, w:i ? ob.len : 0}; }), endG, U);
}
// all walls are solid (the cells shine through, cells.js). A vessel with a line, a balloon, a stent or a filter in it is cut open along it like a sick stretch, so that one sees how it lies there
const wallMat = ob => ob.sick && ob.sick.win.length ? ob.seeMat ||= vesselMat(true) : MAT.ves;
const held = () => Object.values(S.dev).flatMap(d => d.userData.open || []); let late = false;
function openUp() { if (late) return; late = true; queueMicrotask(() => { late = false; if (!S.ves.length) return; sickTubes(); recompute(); buildLesionMeshes(); }); }      // several devices at once: once for all
export function setHighlight(keys) { S.hl = new Set(keys || []); brainLook(); U.uDim.value = S.hl.size && !S.les.length && !S.iso ? 1 : S.hl.size ? 0.5 : 0; paintAll(); }
export function setColours(m) { S.colours = m; paintAll(); }
export function setTerritories(v) { S.terr = v; paintBrain(); }

// ---------------- lesion meshes: clots, plaque, dissection flap, bleeding ----------------
let lesGroup = null;
function buildLesionMeshes() {
  if (lesGroup) { root.remove(lesGroup); lesGroup.traverse(o => { o.geometry?.dispose(); if (o.name === 'hematoma') o.material.dispose(); }); }
  lesGroup = new THREE.Group(); root.add(lesGroup); const bleeds = S.les.filter(l => l.t === 'bleed' && S.vk[l.v]).map(l => { const V = vPoint(l.v, l.u), size = l.size || [2, 2, 2]; return {l, V:V.toArray(), c:V.clone().add(V3(l.off || [0, 0, 0])).toArray(), size, r:vRadius(l.v, l.u), seed:(l.u + size[0] * 0.37) % 1}; });
  U.uPrD.value.set(0, 0, 0, 0); lesB = LES.build(S.ves.filter(ob => ob.sick).map(ob => ob.sick), lesGroup, {U, vesMat:MAT.ves, finish:finishVesselGeo, bleeds, point:([k, u]) => S.vk[k] ? vPoint(k, u).toArray() : null,
    openMat:() => MAT.vesOpen ||= vesselMat(true), organ:n => S.organs.find(p => p.n === n)?.geo,
    brain:() => S.brainEnv ||= envelope(S.brain.filter(p => /gyr|lob|insula/.test(p.n)).map(p => p.geo)), press:o => { U.uPrD.value.set(o.d.x, o.d.y, o.d.z, o.lens ? o.T : -o.T); U.uPrU.value.set(o.up.x, o.up.y, o.up.z, o.A); U.uPrA.value.set(o.ap.x, o.ap.y, o.ap.z, o.B); U.uPrC.value.set(o.c[0], o.c[1], o.c[2], o.R); },
    near:(V, wide, on) => S.ves.filter(ob => ob.kind === 'a' && (on ? on.some(k => ob.k.startsWith(k)) : true) && (() => { for (let i = 0; i < ob.n * 3; i += 3) if (Math.hypot(ob.P[i] - V[0], ob.P[i + 1] - V[1], ob.P[i + 2] - V[2]) < wide) return true; return false; })())});
  lesS = LES.stream(lesB, lesGroup, cellDisc ||= cellGeo(true), !!(window.__lite && window.__lite.on));
  S.les.filter(l => l.t === 'bleed' && S.vk[l.v]).forEach((l, i) => { l._mesh = lesB.pools[i].m; l._full = lesB.pools[i].b.size.slice(); });
}
export function lesionGroup() { return lesGroup; }

// ---------------- devices (lines, catheters, balloons, grafts) ----------------
// a route is a list of [vessel, uFrom, uTo] segments; entry = skin point the line comes in from
export function routePoints(route, entry) {
  const pts = [];
  if (entry && typeof entry[0] === 'string') { const p = vPoint(entry[0], entry[1]); const o = entry[2] || [0, 0, 0]; const sg = S.vk[entry[0]]?.side === 'L' ? -1 : 1; pts.push(p.clone().add(new THREE.Vector3(o[0] * sg, o[1], o[2]))); }
  else if (entry) pts.push(V3(entry));
  for (const [k, a, b] of route) {
    const ob = S.vk[k]; if (!ob) continue; const i0 = Math.round(a * (ob.n - 1)), i1 = Math.round(b * (ob.n - 1)), st = i1 >= i0 ? 1 : -1;
    for (let i = i0; st > 0 ? i <= i1 : i >= i1; i += st * 2) pts.push(new THREE.Vector3(ob.P[i * 3], ob.P[i * 3 + 1], ob.P[i * 3 + 2]));
  }
  // drop points closer than 1 mm
  return pts.filter((p, i) => !i || p.distanceTo(pts[i - 1]) > 0.1);
}
export function addDevice(id, spec) {
  removeDevice(id);
  const g = new THREE.Group(); g.userData.dev = id; const parts = [];
  for (const it of spec.items) {
    let m;
    if (it.varix) {             // a swollen, winding vein: every point has its own width
      const cv = new THREE.CatmullRomCurve3(it.varix.map(V3), false, 'centripetal'), n = it.varix.length * 7, geo = new THREE.TubeGeometry(cv, n, 1, 18, false), P = geo.attributes.position, c = new THREE.Vector3();
      for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, c); const x = cv.getUtoTmapping(i / n) * (it.varix.length - 1), k = Math.min(it.varix.length - 2, Math.floor(x)), r = mix(it.varix[k][3], it.varix[k + 1][3], x - k) * Math.sqrt(1 - (1 - Math.min(1, Math.min(i, n - i) / 5)) ** 2 + 1e-4); for (let j = 0; j <= 18; j++) { const q = i * 19 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * r, c.y + (P.getY(q) - c.y) * r, c.z + (P.getZ(q) - c.z) * r); } }
      geo.computeVertexNormals(); const N = geo.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * 19, b = a + 18, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
      m = new THREE.Mesh(geo, MAT.varix ||= Object.assign(new THREE.MeshPhysicalMaterial({color:0x5a2a5e, roughness:0.28, clearcoat:0.8, clearcoatRoughness:0.15}), {name:'varix'})); m.userData.cat = 'vein';
    } else if (it.route || it.pts || it.link) {
      const pts = it.link ? it.link.map(([k, u]) => vPoint(k, u)) : it.pts ? it.pts.map(V3) : routePoints(it.route, it.entry);
      if (it.link) { const a = pts[0], b = pts[1]; pts.splice(1, 0, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, 0.5))); }
      if (it.extra) pts.push(...it.extra.map(V3));
      if (pts.length < 2) continue;
      const r = it.r || 0.07, mt = it.mat || 'dev', wide = r > 0.17 && /^dev[BR]$/.test(mt);
      if (it.link || !/^dev/.test(mt)) { m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(40, pts.length * 8), r, 16, false), it.link ? MAT.sewn : MAT[mt]); }      // a vein, or a vessel joined by the surgeon
      else m = STENT.line(pts, r, {color:{dev:0xdfe8ec, devB:0x6ea6d4, devR:0xd66a58, devY:0xe0b45a}[mt], wire:wide ? (mt === 'devB' ? 0x4a0710 : 0x9c0e0c) : 0, drain:mt === 'devB', tip:!!it.tip && !wide}); m.userData.line = {pts, r, c:mt};
      if (it.tipMat) { const tp = new THREE.Mesh(new THREE.SphereGeometry(r * 4.2, 24, 18), STENT.film(0xe8d9b8, {lo:0.34})); tp.position.copy(pts.at(-1)); tp.renderOrder = 5; g.add(tp); }      // the little balloon of a lung artery catheter
    } else if (it.balloon) {
      const [k, u0, u1] = it.balloon, pts = []; for (let i = 0; i <= 16; i++) pts.push(vPoint(k, mix(u0, u1, i / 16)));      // it lies along the vessel
      m = STENT.balloon(pts, vRadius(k, (u0 + u1) / 2) * (it.fill || 0.85), it.pulse); m.userData.line = {pts, r:vRadius(k, (u0 + u1) / 2) * (it.fill || 0.85), c:'balloon'}; if (it.pulse) m.userData.beat = m.userData.k; g.add(STENT.line(pts, 0.07, {color:0xcfd8dc, blunt:1}));
    } else if (it.stent || it.graft) {
      const [k, u0, u1] = it.stent || it.graft; const ob = S.vk[k]; const pts = []; for (let i = Math.round(u0 * (ob.n - 1)); i <= Math.round(u1 * (ob.n - 1)); i++) pts.push(new THREE.Vector3(ob.P[i * 3], ob.P[i * 3 + 1], ob.P[i * 3 + 2]));
      if (pts.length < 2) continue;
      const fit = it.graft ? 0.95 : 0.97, a0 = Math.round(u0 * (ob.n - 1)), a1 = Math.round(u1 * (ob.n - 1)), wide = ob.R[a0], keep = !!it.graft && /^(desc|asc|arch|cia|iia|pop)/.test(k);      // inside an aneurysm a stent graft keeps the width of the healthy vessel
      m = STENT.tube(pts, it.r ? it.r * fit : keep ? wide * fit : t => ob.R[Math.round(a0 + (a1 - a0) * t)] * fit, !!it.graft); m.userData.tube = {k, u0, u1, graft:!!it.graft, r:it.r ? it.r * fit : keep ? wide * fit : 0};
      if (it.legs) for (const [lk, la, lb] of it.legs) { const o2 = S.vk[lk]; const lp = []; for (let i = Math.round(la * (o2.n - 1)); i <= Math.round(lb * (o2.n - 1)); i++) lp.push(new THREE.Vector3(o2.P[i * 3], o2.P[i * 3 + 1], o2.P[i * 3 + 2])); if (lp.length > 1) { const t = STENT.tube(lp, o2.R[0] * 0.9, true); t.userData.tube = {k:lk, u0:la, u1:lb, graft:true, r:o2.R[0] * 0.9}; g.add(t); } }
    } else if (it.filter) {
      const [k, u] = it.filter, ob = S.vk[k]; m = STENT.filter(LES.place(ob.L, u * ob.len, new Float64Array(12)), vRadius(k, u) * 0.93);
    } else if (it.cuff) {   // tourniquet or pelvic binder
      m = WEAR[it.as](S.skin.geo, it.cuff);
    } else if (it.bubbles) { m = STENT.bubbles(it.bubbles.map(b => b.v ? [...vPoint(b.v, b.u).toArray(), b.r] : b));
    } else if (it.bypass) {   // a ringed graft sewn past a closed artery, cut open to show the clot in it
      const pts = it.bypass.map(V3); m = new THREE.Group(); m.add(STENT.ringed(pts, it.r || 0.3, it.open || [2, 14])); if (it.clot) m.add(LES.emboli([{p:it.bypass, r:(it.r || 0.3) * 0.9, thin:0.02}], U));
    } else if (it.io) { m = WEAR.bone(S.skin.geo, S.parts.find(p => p.n === it.io).geo, it.sphere);
    } else if (it.sphere) { m = new THREE.Mesh(new THREE.SphereGeometry(it.sphere[3], 14, 10), MAT[it.mat || 'devY']); m.position.set(it.sphere[0], it.sphere[1], it.sphere[2]); }
    if (m) { if (!m.renderOrder) m.renderOrder = 3; g.add(m); parts.push(m); }
  }
  g.userData.open = spec.items.flatMap(it => [...(it.route || []), ...(it.legs || []), ...[it.stent, it.graft, it.balloon].filter(Boolean), ...(it.filter ? [[it.filter[0], it.filter[1], it.filter[1], 5]] : [])]).filter(r => S.vk[r[0]] && S.vk[r[0]].kind)
    .map(([k, a, b, x]) => ({v:k, t:'open', how:'open', u:(a + b) / 2, len:Math.abs(b - a) * S.vk[k].len + (x || 0.4)}));
  g.userData.inHeart = spec.items.some(it => it.extra && it.route);
  root.add(g); S.dev[id] = g; if (g.userData.open.length) openUp(); return g;
}
// clots in the lung arteries: the artery turns to glass as long as they are there
export function addEmboli(list) { removeDevice('emboli'); const g = LES.emboli(list, U); g.userData.dev = 'emboli'; root.add(g); S.dev.emboli = g; if (S.pa && S.pa.mesh) { MAT.paSee ||= Object.assign(MAT.pa.clone(), {opacity:0.34, depthWrite:false}); S.pa.mesh.material = MAT.paSee; S.pa.mesh.renderOrder = 4; } }
export function removeDevice(id) { if (id === 'emboli' && S.pa && S.pa.mesh) { S.pa.mesh.material = MAT.pa; S.pa.mesh.renderOrder = 0; } const g = S.dev[id]; if (g) { root.remove(g); g.traverse(o => o.geometry?.dispose()); delete S.dev[id]; if (g.userData.open && g.userData.open.length) openUp(); } }
export function clearDevices() { for (const id of Object.keys(S.dev)) removeDevice(id); }

// ---------------- blood flow particles ----------------
const NP = 2600; let pm = null, cellDisc = null; const PT = [], UP = new THREE.Vector3(0, 1, 0);
let venousStarts = [], arterialEnds = {};
function buildParticles() {
  pm = makeCells(S, root, NP, U.uT); pm.chart();
  venousStarts = S.ves.filter(ob => ob.dir === 'in' && !ob.children.some(c => c.dir === 'in') && ob.kind !== 'a');
  // where blood leaving each terminal artery comes back: the nearest venous start
  for (const ob of S.ves) if (ob.dir === 'out' && !ob.children.some(c => c.dir === 'out')) {
    const e = new THREE.Vector3(ob.P[(ob.n - 1) * 3], ob.P[(ob.n - 1) * 3 + 1], ob.P[(ob.n - 1) * 3 + 2]);
    let best = null, bd = 1e9;
    const pool = ['sma', 'ima'].includes(ob.k) ? [S.vk.smv] : ob.k === 'spa' || ob.k === 'lga' ? [S.vk.splv] : ['rpv', 'lpv', 'cha'].includes(ob.k) ? ['rhv', 'mhv', 'lhv'].map(k => S.vk[k]) : venousStarts;
    for (const v of pool) { const d = e.distanceToSquared(new THREE.Vector3(v.P[0], v.P[1], v.P[2])); if (d < bd) { bd = d; best = v; } }
    arterialEnds[ob.k] = best;
  }
  for (let i = 0; i < NP; i++) {
    const p = {ob:null, s:0, a:Math.random() * Math.PI * 2, rr:Math.sqrt(Math.random()) * 0.6, art:true};
    spawnAny(p); PT.push(p);
  }
  // Spread them out at the start: 30 simulated seconds. 600 steps of 0.05 s took half a second and froze the page while the
  // simulator opened. 60 steps of 0.5 s leave the cells spread over the 564 vessels the same way: measured, the two differ
  // from each other no more than two runs of the old loop do (0.17 of the cells, 72% in arteries either way; no warm-up: 0.49).
  for (let k = 0; k < 60; k++) stepParticles(0.5, true);
}
function spawnAny(p) {
  // weight by volume: pick a random vessel in proportion to its length * r^2
  if (!S._w) { S._w = []; let t = 0; for (const ob of S.ves) { t += ob.len * Math.max(0.02, ob.R[0] ** 2); S._w.push(t); } S._wt = t; }
  const x = Math.random() * S._wt; let i = 0; while (S._w[i] < x) i++;
  p.ob = S.ves[i]; p.s = Math.random() * p.ob.len;
}
function respawnArterial(p) { p.ob = null; p.wait = true; }      // back in the heart: it leaves with the next beat (stepParticles)
const WAVE = new Float32Array(256).map((_, i) => Math.exp(-((((i + 0.5) / 256 - 0.11) / 0.09) ** 2)) * 1.6 + 0.35);      // the pulse: how much faster the blood runs at each part of a beat
function stepParticles(dt, warm) {
  const ph = beatPh(S.t * S.hr / 60), wave = 1 / S.pwv, mul = S.flowMul; pm.chart(); if (!S.flowOn && !warm) return pm.draw(PT, false);
  // the heart lets cells out as fast as the blood runs at that moment, so that they fill the aorta evenly (at a steady rate they would come in bunches, one for each pause between two beats)
  const asc = S.vk.asc, out = asc.vArr[0] * mul * WAVE[ph * 256 | 0] * dt * S.speed, go = 1 - Math.exp(-out * 0.9);
  for (let n = 0; n < NP; n++) {
    const p = PT[n], ob = p.ob; if (!ob) { if (!p.wait) spawnAny(p); else if (Math.random() < go) { p.wait = false; p.ob = asc; p.s = Math.random() * Math.min(out, asc.len); } continue; }
    const i = clamp(Math.round(p.s / STEP), 0, ob.n - 1); let v = ob.vArr[i] * mul;
    if (ob.kind === 'a') { let x = ph - (ob.dist0 + p.s) * wave; x -= Math.floor(x); v *= WAVE[x * 256 | 0]; }
    if (v > 0 && ob.eArr[i]) { if (ob.eArr[i] === 1) p.turb = 1; else p.swirl = 1; }
    if (p.turb) { p.a += p.turb * dt * 14; p.rr = clamp(p.rr + (Math.random() - 0.5) * p.turb * 0.5, 0.05, 0.95); p.turb = Math.max(0, p.turb - dt * 1.6); }
    if (p.swirl) { p.a += dt * 3.2; p.swirl = Math.max(0, p.swirl - dt * 0.8); }
    if (ob.rev) {   // reversed flow (subclavian steal): run backward and drop into the parent
      p.s -= Math.max(2, v) * dt * S.speed;
      if (p.s <= 0) { if (ob.p) { p.ob = ob.p; p.s = ob.tpc + 0.3; } else spawnAny(p); }
      continue;
    }
    const s0 = p.s; p.s += v * dt * S.speed;
    // branch into children whose origin we just passed (arteries and portal branches)
    if (ob.dir === 'out' && (ob.fork[i] || p.s - s0 > 1)) {
      for (const c of ob.kids) if (!c.rev && c.tpc > s0 && c.tpc <= p.s) {
        const share = (c.R[0] ** 2) * Math.max(0.02, c.flowArr[0]) / Math.max(0.05, ob.R[i] ** 2);
        if (Math.random() < Math.min(0.8, share * 1.15)) { p.ob = c; p.s = 0; break; }
      }
    }
    if (p.ob === ob && p.s >= ob.len) {
      if (ob.dir === 'out') {
        const kids = ob.children.filter(c => c.dir === 'out' && c.tpc >= ob.len - 0.6);
        if (kids.length) { const c = kids[Math.floor(Math.random() * kids.length)]; p.ob = c; p.s = 0; }
        else { const vs = arterialEnds[ob.k]; if (vs && Math.random() < 0.9) { p.ob = vs; p.s = 0; } else spawnAny(p); }
      } else {
        if (ob.p) { p.ob = ob.p; p.s = ob.tpc; }
        else if (['portal'].includes(ob.k)) { p.ob = Math.random() < 0.6 ? S.vk.rpv : S.vk.lpv; p.s = 0; }
        else respawnArterial(p);
      }
    }
  }
  // reversed vessels are fed from their far end (the basilar side in subclavian steal)
  for (const ob of S.revs) if (Math.random() < 0.6) { const p = PT[Math.floor(Math.random() * NP)]; if (p.ob && p.ob.kind === 'a' && !p.ob.rev) { p.ob = ob; p.s = ob.len; } }
  if (!warm) pm.draw(PT, camera.position.distanceTo(controls.target) < 45);
}
S.flowMul = 1;

// ---------------- pulse points ----------------
export const PULSES = [
  {k:'carotid', n:'Carotid', v:'cca', u:0.82},
  {k:'temporal', n:'Superficial temporal', v:'sta', u:0.2},
  {k:'facial', n:'Facial', v:'fac', u:0.45},
  {k:'axillary', n:'Axillary', v:'ax', u:0.8},
  {k:'brachial', n:'Brachial', v:'brach', u:0.82},
  {k:'radial', n:'Radial', v:'rad', u:0.9},
  {k:'ulnar', n:'Ulnar', v:'uln', u:0.9},
  {k:'femoral', n:'Femoral', v:'cfa', u:0.6},
  {k:'popliteal', n:'Popliteal', v:'pop', u:0.5},
  {k:'pt', n:'Posterior tibial', v:'pta', u:0.92},
  {k:'dp', n:'Dorsalis pedis', v:'dpa', u:0.5},
];
function buildPulses() {
  const sk = S.skin.geo.attributes.position.array;
  for (const pl of PULSES) for (const s of ['R', 'L']) {
    const k = pl.v + '_' + s; if (!S.vk[k]) continue; const p = vPoint(k, pl.u);
    // nearest skin point = where you put your fingers
    let best = 1e9, bi = 0; for (let i = 0; i < sk.length; i += 3) { const d = (sk[i] - p.x) ** 2 + (sk[i + 1] - p.y) ** 2 + (sk[i + 2] - p.z) ** 2; if (d < best) { best = d; bi = i; } }
    const sp = new THREE.Vector3(sk[bi], sk[bi + 1], sk[bi + 2]);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.13, 8, 24), MAT.ring.clone()); ring.position.copy(sp);
    ring.lookAt(sp.clone().add(sp.clone().sub(p).normalize())); ring.renderOrder = 9; ring.visible = false; ring.userData.pulse = {...pl, side:s, vk:k};
    root.add(ring); S.pulseMarks.push(ring);
  }
}
export function showPulses(v) { S.showPulses = v; for (const r of S.pulseMarks) r.visible = v; }
// palpation grade 0..3 (0 absent, 1 weak, 2 normal, 3 bounding) for a pulse point
export function pulseGrade(pk, side) {
  const pl = PULSES.find(p => p.k === pk); const k = pl.v + '_' + side; const f = minFlow(k, 0) ;
  const fl = Math.min(f, flowAt(k, pl.u)); const g0 = S.global || {};
  const pp = (S.sbp - S.dbp), prop = S.sbp > 0 ? pp / S.sbp : 0;   // proportional pulse pressure: over about 0.45 = a wide, run-off pulse
  if (S.arrest) return 0;
  if (fl < 0.12 || S.sbp < 50) return 0;
  let g = fl < 0.45 ? 1 : 2;
  if (S.sbp < 80 && ['radial', 'dp', 'pt', 'ulnar', 'temporal', 'facial'].includes(pk)) g = Math.min(g, S.sbp < 65 ? 0 : 1);
  // A low pressure feels thready, unless the patient is vasodilated: in warm shock the pulse stays full or bounding
  if (S.sbp < 90 && !g0.vasodil) g = Math.min(g, 1) || (fl >= 0.45 ? 1 : 0);
  // Bounding needs a wide pulse pressure WITH a low diastolic (vasodilation, run-off): not stiff-artery hypertension,
  // and not a clamped-down patient on a vasopressor
  if (g === 2 && fl > 0.8 && prop > 0.45 && S.dbp < 60 && !g0.constrict) g = 3;
  return g;
}

// ---------------- layers ----------------
export function setLayer(id, v) { S.layer[id] = v; applyLayers(); emit('layers'); }
export function applyLayers() {
  // focus mode (S.iso = set of vessel keys): only those vessels, a faint skeleton for orientation, and any part layers in S.isoKeep
  const iso = S.iso, keep = S.isoKeep || new Set(['bone']);
  const cover = !!(S.woundOn || S.onSkin) && S.see === 0 && !iso && !S.cutThru;   // see below
  for (const p of S.parts) if (p.mesh) p.mesh.visible = (!cover || p.c === 'skin') && !!S.layer[p.layer] && !(iso && p.c === 'pv' && S.dev?.emboli) && !(p.c === 'skin' && S.see === 2) && (!iso || ((keep.has(p.layer) || keep.has(p.n) || keep.has('~' + p.n)) && p.c !== 'skin') || (p.c === 'ves' && iso.has(p.ves)));
  // a surgical wound looked at on solid skin (built cases): nothing under the skin is drawn, because the limb vessels lie close
  // enough to the surface of this skin model to poke through it
  for (const ob of S.ves) ob.mesh.visible = !cover && !!S.layer[ob.layer] && (!iso || iso.has(ob.k));
  if (lesGroup) { lesGroup.visible = !cover; for (const h of lesGroup.children) if (h.userData.ves) h.visible = h.userData.ves.mesh.visible; } for (const g of Object.values(S.dev || {})) if (g) g.visible = !cover;
  cutEnds(); if (endG) endG.visible = !cover;
  window.__anat3dCover = cover;   // read by anat3d.js: the extra 3D parts are hidden too
  MAT.bone.opacity = iso ? 0.13 : 0.32; if (MAT.tooth) MAT.tooth.opacity = MAT.bone.opacity; MAT.cart.opacity = iso ? 0.14 : 0.4;
  { const g = !!(iso && S.dev && (S.dev.air || Object.values(S.dev).some(d => d.userData.inHeart))); MAT.heart.opacity = g ? 0.2 : 1; MAT.heart.depthWrite = !g; if (S.heart?.mesh) S.heart.mesh.renderOrder = g ? 4 : 0; }      // air or a line inside the heart: its wall turns to glass
  for (const p of S.organs) if (p.mesh) p.mesh.material.opacity = iso && keep.has('~' + p.n) ? 0.29 : 0.35;      // an organ as glass, for what lies in it
  // skin: 0 solid, 1 see-through, 2 hidden
  MAT.skin.opacity = S.see === 1 ? 0.13 : 1; MAT.skin.transparent = S.see !== 0; MAT.skin.depthWrite = S.see === 0; MAT.skin.needsUpdate = true;      // (solid skin is drawn with the solid parts: otherwise the soft shade in the creases of what lies under it shows on it)
  brainLook(); if (S.cutThru) S.cutThru();      // vsteps.js cuts the body through: everything stays solid for that step
}
// the brain is solid, like a specimen with its vessels on it; it turns to glass for a vessel that runs under it or inside, and in the focus mode of a case
const INNER = /^(mca|mcai|mcas|aca|acom|pcom|achor|pca|lstr|thal|heub|icerv|bvr|galen|strs|iss|cma|acb\d+|scb|sca|pcb\d+)(_[RL])?$/;
function brainLook() {
  const m = MAT.brain, g = !S.cutThru && (!!S.iso || [...S.hl].some(k => INNER.test(k)) || S.les.some(l => INNER.test(l.v))); if (!m || m.userData.see === g) return; m.userData.see = g;
  m.opacity = g ? 0.48 : 1; g ? m.color.setRGB(1.95, 1.3, 1.4) : m.color.setScalar(1); m.depthWrite = !g; for (const p of S.brain) p.mesh.renderOrder = g ? 6.6 : 1;
  // as glass only its outermost surface is seen, not all gyri one behind the other: after everything that may lie inside, the depth of that surface is laid down first
  if (g && !shell) {
    const k = new THREE.MeshBasicMaterial({transparent:true, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:4}); k.colorWrite = false; k.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uPrD, uPrU, uPrA, uPrC;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PRESS); };
    shell = S.brain.map(p => { const q = new THREE.Mesh(p.geo, k); q.renderOrder = 6.5; q.raycast = () => {}; q.userData.ghost = true; p.mesh.add(q); return q; });
  }
  if (shell) for (const q of shell) q.visible = g;
}
let shell = null;
export function setSee(v) { S.see = v; applyLayers(); }
export function setIso(keys, keep) { S.iso = keys ? new Set(keys) : null; if (keys) for (const k of [...S.iso]) for (const j of S.vk[k]?.J || []) if (j && j.e >= 0 && j.many) for (const s of j.p.kin[j.e]) if (s.k) S.iso.add(s.k);      // the branches of a fork share a wall and come together
   S.isoKeep = keep ? new Set(keep) : null; applyLayers(); emit('iso', S.iso); }

// ---------------- camera ----------------
let fly = null;
export function flyTo(target, pos, ms = 900) {
  const t0 = performance.now(), a = controls.target.clone(), b = camera.position.clone();
  fly = {t0, ms, a, b, ta:V3(target), pb:V3(pos)};
}
export function frameBox(min, max, dir = [0, 0, 1], pad = 1.25, shift = 0) {
  // shift > 0 moves the aim point to the right by that fraction of the view width, so the box sits left of a card
  const c = new THREE.Vector3().addVectors(V3(min), V3(max)).multiplyScalar(0.5); const size = V3(max).sub(V3(min)).length() * pad;
  const d = closer(size / (2 * Math.tan(camera.fov * Math.PI / 360)) * (camera.aspect < 1 ? 1.25 / Math.max(0.45, camera.aspect) : 1), min, max, dir, pad, camera);
  const eye = c.clone().addScaledVector(V3(dir).normalize(), d);
  if (shift) { const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), V3(dir).normalize()).normalize(); const off = right.multiplyScalar(shift * 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect); c.add(off); eye.add(off); }
  flyTo(c.toArray(), eye.toArray());
}

// ---------------- picking ----------------
// move mode: one finger or the left mouse button slides the view instead of turning it
export function setMoveMode(on) {
  S.moveMode = on;
  controls.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; controls.mouseButtons.RIGHT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
  controls.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
}
// zoom in or out around the current aim point (buttons), and slide the aim point up or down the body (slider)
export function zoomBy(f) { const off = camera.position.clone().sub(controls.target); const d = clamp(off.length() * f, controls.minDistance, controls.maxDistance); flyTo(controls.target.clone(), controls.target.clone().add(off.setLength(d)), 350); }
export function aimY() { return controls.target.y; }
export function setAimY(y) { const dy = y - controls.target.y; fly = null; controls.target.y += dy; camera.position.y += dy; }
function hookPick() {
  const el = renderer.domElement; let down = null;
  // double-click or double-tap: centre the view on that spot and move in closer
  const hitAt = e => { const r = el.getBoundingClientRect(); raycaster.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    const ms = [...S.ves.filter(o => o.mesh.visible).map(o => o.mesh), ...S.parts.filter(p => p.mesh && p.mesh.visible && p.c !== 'skin').map(p => p.mesh)]; return raycaster.intersectObjects(ms, false)[0]; };
  const centre = e => { const h = hitAt(e); if (!h) return; const off = camera.position.clone().sub(controls.target); const d = Math.max(controls.minDistance * 2, off.length() * 0.55); flyTo(h.point, h.point.clone().add(off.setLength(d)), 600); };
  el.addEventListener('dblclick', centre);
  let lastTap = null;
  el.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; const n = performance.now();
    if (lastTap && n - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { centre(e); lastTap = null; } else lastTap = {t:n, x:e.clientX, y:e.clientY}; });
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); const dt = performance.now() - down[2]; down = null;
    if (moved > 8 || dt > 600) return;
    const r = el.getBoundingClientRect(); const m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(m, camera);
    const sacs = []; if (lesGroup && lesGroup.visible) lesGroup.traverseVisible(o => { if (o.name === 'sac' && o.userData.ves) sacs.push(o); });
    const cands = [...S.pulseMarks.filter(x => x.visible), ...S.ves.filter(o => o.mesh.visible).map(o => o.mesh), ...sacs, ...S.parts.filter(p => p.mesh && p.mesh.visible && ['organ', 'heart', 'cor', 'cv', 'brain', 'pa', 'pv'].includes(p.c)).map(p => p.mesh)];
    let hit = raycaster.intersectObjects(cands, false)[0]; if (hit && hit.object.name === 'sac') hit = {point:hit.point, object:hit.object.userData.ves.mesh};
    if (hit && hit.object.userData.part?.c === 'heart') { const v = H3.near(hit.point, S.parts.filter(p => p.mesh && p.mesh.visible && (p.c === 'cor' || p.c === 'cv')).map(p => p.mesh), Math.min(0.25, hit.distance * Math.tan(camera.fov * Math.PI / 360) * 16 / r.height)); if (v) hit = {point:hit.point, object:v}; }      // 8 pixels beside a coronary vessel
    if (!hit) {   // nothing vascular under the finger: bones, cartilage, lungs or the skin
      const more = S.parts.filter(p => p.mesh && p.mesh.visible && (['bone', 'cart', 'lung', 'eye'].includes(p.c) || (p.c === 'skin' && S.see === 0))).map(p => p.mesh);
      hit = raycaster.intersectObjects(more, false)[0];
    }
    glowHit(hit && !hit.object.userData.pulse ? hit.object : null, hit && hit.object.userData.part?.c === 'skin');
    emit('pick', hit ? {pulse:hit.object.userData.pulse, ves:hit.object.userData.ves, part:hit.object.userData.part, point:hit.point} : null);
  });
}
export function project(p) {   // world point -> stage pixel coords (null if behind)
  const v = (p.isVector3 ? p.clone() : V3(p)).project(camera); if (v.z > 1) return null;
  return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight];
}

// ---------------- frame loop ----------------
function frame() {
  const dt = Math.min(0.05, clock.getDelta());
  if (!S.paused) S.t += dt * (S.speed || 1) * (S.arrest ? 0 : 1);
  U.uT.value = S.t; U.uHR.value = S.hr; U.uPWV.value = S.pwv; U.uAmp.value = S.amp; U.uPP.value = clamp((S.sbp - S.dbp) / 45, 0.15, 2.2) * (S.arrest ? 0 : 1);
  const ph = beatPh(S.t * S.hr / 60); S.beatPhase = ph;
  U.uBeat.value = S.arrest ? 0 : Math.max(0, Math.sin(Math.min(1, ph / 0.38) * Math.PI));
  U.uMottle.value = S.shock.mottle; U.uPale.value = S.shock.pale; U.uFlush.value = S.shock.flush;
  if (fly) { const k = clamp((performance.now() - fly.t0) / fly.ms, 0, 1), e = k * k * (3 - 2 * k); controls.target.lerpVectors(fly.a, fly.ta, e); camera.position.lerpVectors(fly.b, fly.pb, e); if (k >= 1) fly = null; }
  if (pm && !S.paused) stepParticles(dt); if (lesS) { if (!S.flowOn) lesS.m.visible = false; else if (!S.paused) LES.flow(lesS, dt * (S.arrest ? 0 : 1), S.t, S, i => CELL[(S.colours === 'text' ? 2 : 0) + i]); }
  // IABP balloons inflate in diastole; bleeding grows to full size
  for (const g of Object.values(S.dev)) g.traverse(o => { if (o.userData.beat) { const u = o.userData.beat; u.value = mix(u.value, ph > 0.42 && ph < 0.95 ? 1 : 0.24, 0.3); } });
  for (const l of S.les) if (l._mesh) { const k = l.as ? 1 : 1 + 0.012 * U.uBeat.value; l._mesh.scale.set(l._full[0] * k, l._full[1] * k, l._full[2] * k); }
  for (const r of S.pulseMarks) if (r.visible) { const g = r.userData.grade ?? 2; const s = 1 + (g ? 0.12 * g * Math.exp(-(((ph - 0.12) / 0.08) ** 2)) : 0); r.scale.setScalar(s); r.material.color.set(g === 0 ? 0xff4b3a : g === 1 ? 0xffc04a : g === 3 ? 0xff7af0 : 0x2bc4e0); }
  controls.update(); if (lesB && (lesB.all.length || lesB.pools.length)) LES.turn(lesB, camera.position.toArray(), performance.now(), openWall);
  emit('frame', dt);
  renderer.render(scene, camera);
}
