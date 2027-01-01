// Core viewer for the reproductive system simulator: loads the BodyParts3D body and the procedural female and male
// organs (repro.bin), draws the small vessels, nerves and ligaments as tubes (lines.js), and builds the pregnant uterus,
// placenta, cord and fetus for any gestational week. Cases add overlays: masses, cysts, blood, twisted cords,
// swelling and colour changes.
import {closer} from '../fitview.js?v=1';
import {ghostMaterial} from '../ghostglass.js?v=2';
import {smooth} from '../lump.js?v=1';
import * as THREE from './three.module.min.js';
import * as VK from '../vesselkit.js?v=2';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=1110';
import {LINES, NODES} from './lines.js?v=1110';
import {smoothBack} from './babyback.js?v=1110';

export const S = {parts:[], byId:{}, lines:[], lineK:{}, nodes:[], layer:{}, listeners:{}, sex:'F', t:0, hr:78, preg:null, cut:0, ov:[], zones:false,
  cycleDay:0, endo:1, see:2};
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const V3 = a => a.isVector3 ? a.clone() : new THREE.Vector3(a[0], a[1], a[2]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
export {THREE};

export const LAYERS = [
  ['repro', 'Reproductive organs', true], ['ext', 'External genitalia', true], ['floor', 'Pelvic floor and perineum', true], ['urinary', 'Kidneys, ureters, bladder', true],
  ['vessels', 'Arteries and veins', true], ['nerves', 'Nerves', false], ['ligs', 'Ligaments', true], ['nodes', 'Lymph nodes', false],
  ['skel', 'Skeleton', true], ['bowel', 'Bowel, liver, spleen', false], ['wall', 'Abdominal wall muscles', false], ['breast', 'Breasts', true], ['fascia', 'Fascial layers (penis)', false], ['chest', 'Chest muscles', false], ['skin', 'Skin', false],
];
for (const [k, , d] of LAYERS) S.layer[k] = d;

let shadowKey = null;
let renderer, scene, camera, controls, stage, root, raycaster = new THREE.Raycaster(), clock = new THREE.Clock();
export const get = () => ({renderer, scene, camera, controls, root});
// cut planes: 0 none, 1 midsagittal (subject's right half removed), 2 coronal (front removed)
export const PLANES = {3:new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), 1:new THREE.Plane(new THREE.Vector3(1, 0, 0), 0.02), 2:new THREE.Plane(new THREE.Vector3(0, 0, -1), 9.5)};
export const CLIP = [];   // shared array every clipped material points to
const U = {uT:{value:0}, uPulse:{value:0}};

// ---------------- materials ----------------
const COLS = {skin:0xd9a08a, bone:0xe6dcc6, cart:0xa9c7d2, muscle:0xa53c34, lig:0xe3dac4, uterus:0xc4646f, endo:0xa3304a, cervix:0xd98d98, vagina:0xd27f8b,
  urethra:0xd99a9a, tube:0xe29498, ovary:0xead2c4, broad:0xe8b6ae, vulva:0xcf957f, vulva2:0xc46b78, erectile:0x9b3049, gland:0xe6c98e, fat:0xe4cfa4, fibro:0xd8c8b4,
  breast:0xf0d09a, gland2:0xe39aa2, areola:0x9c5a48, testis:0xebe3dc, epid:0xc48a8e, sv:0xd9b38a, prostate:0xc47e6c, glans:0xc76c7a, spong:0xb5586e,
  vas:0xeadcc4, bladder:0xd3a394, ureter:0xe2c48e, kidney:0x8a3a2c, adrenal:0xd8a040, bowel:0xd39a8a, liver:0x7a2a22, spleen:0x6b2340, art:0xb3191b, vein:0x34408c,
  scrotum:0xb07a68, tunica:0xcfe0e6, cord:0xc67c62, fetus:0xe8ad9c, gravid:0xc8707a, placenta:0x8a2236, ucord:0xd9dde6, n:0xf2d64b, a:0xc11e1e, v:0x3946a0, duct:0xeadcc4, node:0x8fd18a, cyst:0xf0e6c8, rete:0xd8c0a8, fascia:0xe8e2d0, tunalb:0xf2ece0};
const CUTC = {uterus:0xb04050, cervix:0xc87884, vagina:0xb86070, ovary:0xd8b0a0, testis:0xe8d8c0, prostate:0xb06a5a, bladder:0xc89070, bowel:0xb87a6e,
  erectile:0x8a2038, spong:0x9a4860, glans:0xb05a68, gravid:0xa84a58, breast:0xe8c890, kidney:0x7a3028, liver:0x6a2420, bone:0xf0d6c8, fetus:0xd89888};
const MAT = {};
// tissue look per class: [colour mottling, bump strength, vessel tracery, noise scale (1/cm)]
const TEX = {_:[0.05, 0.25, 0, 2], uterus:[0.06, 0.25, 0.28, 1.3], gravid:[0.08, 0.3, 0.5, 0.8], endo:[0.15, 0.7, 0.35, 3], cervix:[0.07, 0.4, 0.2, 2.6], vagina:[0.08, 0.9, 0.2, 2.8],
  tube:[0.07, 0.5, 0.35, 2.2], ovary:[0.12, 1.1, 0.12, 2.6], broad:[0.04, 0.2, 0.25, 1], testis:[0.05, 0.25, 0.5, 1.6], epid:[0.1, 1.0, 0.25, 4], sv:[0.1, 1.4, 0.15, 3.2],
  prostate:[0.1, 0.6, 0.15, 2.6], vas:[0.04, 0.3, 0.1, 3], muscle:[0.12, 0.7, 0.05, 3.2], bone:[0.07, 0.45, 0, 1.6], cart:[0.04, 0.2, 0, 2], bladder:[0.06, 0.2, 0.3, 1.3],
  bowel:[0.08, 0.5, 0.35, 1.6], liver:[0.1, 0.25, 0.08, 1], spleen:[0.1, 0.2, 0.05, 1], kidney:[0.08, 0.3, 0.12, 1.6], ureter:[0.05, 0.3, 0.2, 3], skin:[0.05, 0.35, 0, 3],
  vulva:[0.09, 0.6, 0.12, 3], vulva2:[0.08, 0.5, 0.25, 3.4], erectile:[0.06, 0.3, 0.35, 2], glans:[0.05, 0.25, 0.2, 3], spong:[0.06, 0.3, 0.3, 2.4], scrotum:[0.1, 0.55, 0.22, 3.2],
  breast:[0.05, 0.2, 0.08, 1], gland2:[0.1, 0.9, 0.05, 2.2], areola:[0.12, 1.0, 0, 6], placenta:[0.16, 1.3, 0.45, 1.6], fetus:[0.05, 0.2, 0.12, 2], cord:[0.08, 0.6, 0.3, 2.6],
  art:[0.04, 0.2, 0, 2], vein:[0.04, 0.2, 0, 2], a:[0.04, 0.2, 0, 2], v:[0.04, 0.2, 0, 2], lig:[0.06, 0.4, 0, 3], fibro:[0.06, 0.4, 0, 3], fat:[0.08, 0.8, 0.05, 2.2],
  gland:[0.1, 0.8, 0.05, 4], tunica:[0.03, 0.15, 0.1, 2], adrenal:[0.1, 0.6, 0, 3], urethra:[0.06, 0.4, 0.2, 3]};
const WET = new Set(['uterus', 'gravid', 'tube', 'ovary', 'testis', 'epid', 'bladder', 'bowel', 'liver', 'spleen', 'kidney', 'placenta', 'endo', 'cervix', 'vagina', 'vulva2', 'glans', 'prostate', 'sv', 'broad', 'fetus', 'cord', 'tunica']);
const NOISE = `float th3(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float tnoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(th3(i), th3(i + vec3(1,0,0)), f.x), mix(th3(i + vec3(0,1,0)), th3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(th3(i + vec3(0,0,1)), th3(i + vec3(1,0,1)), f.x), mix(th3(i + vec3(0,1,1)), th3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float tfbm(vec3 p){ return 0.5 * tnoise(p) + 0.3 * tnoise(p * 2.03 + 3.1) + 0.2 * tnoise(p * 4.1 + 7.7); }
`;
function mkMat(c) {
  const col = COLS[c] ?? 0xcccccc;
  const transl = {skin:0.16, broad:0.42, tunica:0.38, breast:0.5, fat:0.85, fascia:0.35, tunalb:0.55}[c];
  const m = new THREE.MeshPhysicalMaterial({color:col, roughness:{bone:0.62, cart:0.4, skin:0.55, muscle:0.5, fat:0.6}[c] ?? 0.42, metalness:0, clearcoat:['bone', 'skin', 'fat', 'breast'].includes(c) ? 0 : 0.35,
    clearcoatRoughness:0.45, side:THREE.DoubleSide, transparent:transl != null, opacity:transl ?? 1, depthWrite:transl == null, clippingPlanes:CLIP, vertexColors:false});
  const cut = new THREE.Color(CUTC[c] ?? col).multiplyScalar(0.85);
  m.userData.cut = cut;
  m.userData.tint = {value:new THREE.Vector4(0, 0, 0, 0)}; m.userData.zones = {value:0};
  const tx = TEX[c] || TEX._; m.userData.tex = {value:new THREE.Vector4(...tx)};
  if (WET.has(c)) { m.sheen = 0.35; m.sheenRoughness = 0.5; m.sheenColor = new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.5); }
  m.onBeforeCompile = sh => {
    sh.uniforms.uTex = m.userData.tex;
    sh.uniforms.uCut = {value:cut}; sh.uniforms.uT = U.uT; sh.uniforms.uPulse = U.uPulse;
    sh.uniforms.uTint = m.userData.tint || (m.userData.tint = {value:new THREE.Vector4(0, 0, 0, 0)});
    sh.uniforms.uZones = m.userData.zones || (m.userData.zones = {value:0});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float zone;\nvarying float vZone;varying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvZone = zone; vW = (modelMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uCut;uniform vec4 uTint;uniform float uT;uniform float uPulse;uniform float uZones;uniform vec4 uTex;varying float vZone;varying vec3 vW;\n' + NOISE)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        // tissue surface: fine bumps (cortex, rugae, lobules) from 3D noise in body space. real3d.js brings a real surface instead
        #ifndef R3D_TONE
        { vec3 q = vW * uTex.w; float hgt = tfbm(q) + 0.35 * tfbm(q * 3.1);
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float bx = dFdx(hgt), by = dFdy(hgt);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection;
          normal = normalize(abs(det) * normal - sign(det) * (bx * r1 + by * r2) * uTex.y * 0.045); }
        #endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 q = vW * uTex.w; float mot = tfbm(q * 0.7) - 0.5;
          diffuseColor.rgb *= 1.0 + mot * uTex.x * 2.0;
          // superficial vessel tracery: thin ridges of noise, darker and redder
          float rv = 1.0 - abs(tnoise(q * 0.9 + 7.3) * 2.0 - 1.0), rv2 = 1.0 - abs(tnoise(q * 2.3 + 1.7) * 2.0 - 1.0);
          float ves = smoothstep(0.93, 0.985, rv) + 0.6 * smoothstep(0.95, 0.99, rv2);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.06, 0.1), clamp(ves * uTex.z, 0.0, 0.85)); }
        if (uZones > 0.5) { vec3 zc = vZone < 0.5 ? vec3(0.42,0.62,0.95) : vZone < 1.5 ? vec3(0.95,0.72,0.3) : vec3(0.55,0.85,0.5); diffuseColor.rgb = zc; }
        float pul = 0.5 + 0.5*sin(uT*5.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, uTint.rgb, uTint.a * (0.82 + 0.18*pul*uPulse));`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        // cut faces. Through a cut you see the inside (back faces) of a part, exactly over the outline of the cut. Each of those pixels is
        // colored as the point where the view ray crosses the cut plane: a flat, evenly lit section face with tissue texture and a darker
        // rim where the tissue thins out at its edge, so the part reads as solid tissue instead of a hollow shell.
        if (!gl_FrontFacing) {
          vec3 cc = uCut * (0.75 + 0.25 * clamp(dot(normalize(vNormal), vec3(0.0,0.0,1.0))*-1.0, 0.0, 1.0));
          #if NUM_CLIPPING_PLANES > 0
          vec3 P = -vViewPosition; float sMax = 0.0; vec3 cN = vec3(0.0, 0.0, 1.0);
          for (int i = 0; i < NUM_CLIPPING_PLANES; i++) { vec4 pl = clippingPlanes[i]; float nP = dot(pl.xyz, P);
            if (pl.w < 0.0 && nP > 1e-5) { float s = -pl.w / nP; if (s > sMax && s < 1.0) { sMax = s; cN = -pl.xyz; } } }
          if (sMax > 0.0) {
            if (opacity < 0.97) discard;   // see-through sheets (broad ligament, fascia, skin) leave no veil over the cut
            vec3 Q = P * sMax; float th = length(P - Q);
            vec3 Qw = cameraPosition + (vW - cameraPosition) * sMax;
            vec3 base = sRGBTransferOETF(vec4(uCut / 0.85, 1.0)).rgb;
            float sec = tfbm(Qw * uTex.w * 1.1) - 0.5, fine = tnoise(Qw * uTex.w * 5.0) - 0.5;
            base *= 1.0 + sec * (0.08 + uTex.x) + fine * 0.04;
            float rv = 1.0 - abs(tnoise(Qw * uTex.w * 1.2 + 3.7) * 2.0 - 1.0);
            base = mix(base, base * vec3(0.62, 0.3, 0.32), smoothstep(0.95, 0.99, rv) * uTex.z);   // vessels cut across
            float facing = clamp(dot(cN, normalize(-Q)), 0.0, 1.0);
            vec3 Lk = normalize((viewMatrix * vec4(0.35, 0.6, 0.72, 0.0)).xyz);
            float lit = 0.58 + 0.28 * clamp(dot(cN, Lk), 0.0, 1.0) + 0.14 * facing;
            float rim = mix(0.72, 1.0, smoothstep(0.0, 0.3, th));          // the very edge of the face darkens a little: reads as a solid edge
            cc = base * lit * rim;
          }
          #endif
          gl_FragColor.rgb = cc;
        }`);
  };
  m.customProgramCacheKey = () => 'r' + c;
  return m;
}
export function mat(c) { return MAT[c] ||= mkMat(c); }
function ownMat(c) { const m = mkMat(c); return m; }   // per-mesh copy (for tints)

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true, stencil:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=1110').then(m => m.tune(renderer)).catch(() => {}); renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.3, 2000); camera.position.set(0, 86, 80);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 82, 9); controls.enableDamping = true; controls.dampingFactor = 0.09;
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 2; controls.maxDistance = 500; controls.zoomToCursor = true;
  const es = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 32, 16), cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 50, c = 0.07 + 0.3 * Math.max(0, y) ** 1.5; cols.push(c * 1.02, c, c * 0.97); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true})));
  for (const [x, y, z, w, h, k] of [[0, 30, 30, 40, 14, 2.2], [-38, 12, -10, 10, 30, 1.1], [36, 8, 12, 12, 26, 0.9]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(k, k * 0.97, k * 0.92), side:THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b);
  }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bg = bc.getContext('2d'), gr = bg.createRadialGradient(128, 110, 10, 128, 128, 190);
  gr.addColorStop(0, '#221d27'); gr.addColorStop(0.55, '#131118'); gr.addColorStop(1, '#07070a'); bg.fillStyle = gr; bg.fillRect(0, 0, 256, 256);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xe6ecff, 0x3a2a22, 0.75));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.55); key.position.set(80, 160, 200); scene.add(key);
  // soft shadows from the key light give the organs real depth (what sits in front of what); phones use a smaller map
  const touch = matchMedia('(pointer: coarse)').matches;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  key.castShadow = true; key.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
  key.target.position.set(0, 92, 8); scene.add(key.target); key.position.set(0 + 55, 92 + 110, 8 + 135);
  Object.assign(key.shadow.camera, {left:-48, right:48, top:58, bottom:-58, near:60, far:330}); key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.06; key.shadow.radius = 3;
  shadowKey = key;
  // depth cue: parts further behind the point you look at fade a little into the background
  scene.fog = new THREE.Fog(0x0b0a0e, 60, 300);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 0.9); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 0.7); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  scene.traverse(o => { if (o.isLight) o.layers.enableAll(); }); raycaster.layers.enableAll();
  root = new THREE.Group(); scene.add(root);
  new ResizeObserver(resize).observe(el); resize();
  renderer.setAnimationLoop(frame);
  hookPick();
}
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 42 : 32; camera.updateProjectionMatrix();
}

// ---------------- loading ----------------
export async function load(onProgress) {
  const [meta, vkt] = await Promise.all([fetch('meta.json?v=2').then(r => r.json()), VK.tree('../vascular/')]); VKT = vkt;
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=1110')).unpackMesh('repro.mpk?v=4', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('repro.bin?v=5'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // packed copy (gzip + base64) for hosts that cannot serve .bin files
      onProgress(0.2); const b64 = (await import('./reprobin.js')).default; onProgress(0.6);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      res = new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')));
    }
    const total = +res.headers.get('content-length') || 3720000;
    if (res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(0.9, got / total)); }
      buf = new Uint8Array(got); let o = 0; for (const ch of chunks) { buf.set(ch, o); o += ch.length; } buf = buf.buffer;
    } else buf = await res.arrayBuffer();
  }
  let off = 0;
  for (const p of meta.parts) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6;
    const idx = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    let attr = null; if (p.a) { attr = new Uint8Array(buf.slice(off, off + p.v * p.a)); off += p.v * p.a; if (off % 2) off++; }
    const pos = new Float32Array(p.v * 3), s = [0, 1, 2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.lo[k] + q[i * 3 + k] * s[k];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const z = new Float32Array(p.v); if (attr) for (let i = 0; i < p.v; i++) z[i] = attr[i]; g.setAttribute('zone', new THREE.BufferAttribute(z, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, ownMat(p.c)); m.userData.part = p.id; m.renderOrder = p.c === 'skin' ? 5 : ['broad', 'tunica', 'breast'].includes(p.c) ? 3 : 0;
    const part = {...p, geo:g, mesh:m, layer:p.g === 'preg' ? null : p.g}; m.userData.p = part;
    if (p.id === 'fetus') { part.layer = null; m.visible = false; S.fetusGeo = smoothBack(THREE, g); }
    else root.add(m);
    S.parts.push(part); S.byId[p.id] = part;
  }
  shapeUterus(); buildLines(); buildPreg(); onProgress(1);
  applyLayers(); emit('loaded');
}

// ---------------- the uterus as a flattened pear (2026-12-31) ----------------
// The packed uterus is a ball: 4.6 cm wide, 5 tall, 4.9 from front to back. A real one is a pear flattened from front to back:
// about 5 cm wide at the fundus, 2.5 to 3 cm thick, narrowing to the isthmus where the cervix starts. It is reshaped once at
// load in its own frame (its long axis already leans forward over the bladder), so the cervix junction, the corners where the
// tubes enter and every saved view stay where they were. The endometrium gets the same reshaping so it stays inside the wall.
function shapeUterus() {
  const U = S.byId.uterus; if (!U) return;
  const c = U.geo.boundingBox.getCenter(new THREE.Vector3()), a = new THREE.Vector3(0.04, 0.74, 0.68).normalize(), x = new THREE.Vector3(1, 0, 0), t = new THREE.Vector3().crossVectors(a, x).normalize();
  for (const id of ['uterus', 'endometrium']) {
    const p = S.byId[id]; if (!p) continue; const P = p.geo.attributes.position, d = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      d.set(P.getX(i), P.getY(i), P.getZ(i)).sub(c);
      const u = d.dot(a), v = d.dot(x), w = d.dot(t), k = Math.max(-1, Math.min(1, u / 2.5));   // k: -1 at the isthmus, +1 at the fundus
      const u2 = u > 0 ? u * 1.18 : u, v2 = v * (0.98 + 0.16 * k), w2 = w * (0.56 + 0.06 * k);   // a little longer, wider at the top, half as thick
      d.copy(a).multiplyScalar(u2).addScaledVector(x, v2).addScaledVector(t, w2).add(c);
      P.setXYZ(i, d.x, d.y, d.z);
    }
    P.needsUpdate = true; p.geo.computeVertexNormals(); p.geo.computeBoundingBox(); p.geo.computeBoundingSphere();
  }
}

// ---------------- tubes: vessels, nerves, ligaments, lymph nodes ----------------
function tubeMesh(pts, r, cls, flat) {
  const curve = new THREE.CatmullRomCurve3(pts.map(V3), false, 'centripetal');
  const n = Math.max(8, Math.round(curve.getLength() / 0.25));
  const g = new THREE.TubeGeometry(curve, n, r, 10, false);
  if (flat) { const p = g.attributes.position, c = curve.getSpacedPoints(n); for (let i = 0; i < p.count; i++) { const ring = Math.floor(i / 11); const cc = c[Math.min(ring, c.length - 1)]; p.setY(i, cc.y + (p.getY(i) - cc.y) * 0.45); } g.computeVertexNormals(); }
  const G = flat ? g : capped(g, curve, r);       // closed round ends (an open tube shows as a pipe)
  G.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(G.attributes.position.count), 1));
  return new THREE.Mesh(G, ownMat(cls));
}
function capped(g, curve, r) {
  const parts = [g]; for (const t of [0, 1]) { const s = new THREE.SphereGeometry(r, 10, 7), p = curve.getPoint(t); s.translate(p.x, p.y, p.z); parts.push(s); }
  let nv = 0, ni = 0; for (const q of parts) { nv += q.attributes.position.count; ni += q.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let ov = 0, oi = 0;
  for (const q of parts) { pos.set(q.attributes.position.array, ov * 3); nor.set(q.attributes.normal.array, ov * 3); uv.set(q.attributes.uv.array, ov * 2); const I = q.index.array; for (let i = 0; i < I.length; i++) idx[oi + i] = I[i] + ov; ov += q.attributes.position.count; oi += I.length; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setIndex(new THREE.BufferAttribute(idx, 1));
  return o;
}
// the vessels: branches of one joined wall (vesselkit.js), grown out of this body's aorta, vena cava and iliac vessels (their courses from the vessels simulator place the roots)
let VKT = null;
const VGHOSTS = ['desc', 'ivc', 'cia_R', 'cia_L', 'eia_R', 'eia_L', 'iia_R', 'iia_L', 'civ_R', 'civ_L', 'eiv_R', 'eiv_L', 'iiv_R', 'iiv_L'];
const VDRAW = ['ra_R', 'ra_L', 'rv_R', 'rv_L'];       // the renal vessels from the tree: the kidneys are in this model, and the left gonadal vein enters the left renal vein
// trunks of the hand-placed vessels that lie too far from their trunk's wall to be found on their own (the course is led to the trunk's middle line)
const VPARENT = {ova_L:'desc', ova_R:'desc', tsa_L:'desc', tsa_R:'desc', ovv_L:'rv_L', tsv_L:'rv_L', ovv_R:'ivc', tsv_R:'ivc', iea_L:'eia_L', iea_R:'eia_R', sga_L:'iia_L', sga_R:'iia_R', iga_L:'iia_L', iga_R:'iia_R',
  obt_L:'iia_L', obt_R:'iia_R', umba_L:'iia_L', umba_R:'iia_R', ipa_L:'iia_L', ipa_R:'iia_R', mra_L:'iia_L', mra_R:'iia_R', ivesa_L:'iia_L', ivesa_R:'iia_R', uta_L:'iia_L', uta_R:'iia_R', vvp_L:'iiv_L', vvp_R:'iiv_R',
  sepa_L:'eia_L', sepa_R:'eia_R', defa_L:'umba_L', defa_R:'umba_R', dpa_L:'ipa_L', dpa_R:'ipa_R', dpca_L:'ipa_L', dpca_R:'ipa_R'};
function lineDone(L, m) { m.userData.line = L.k; const ob = {...L, mesh:m, layer:L.kind === 'n' ? 'nerves' : L.kind === 'lig' ? 'ligs' : L.kind === 'duct' ? 'repro' : 'vessels'}; m.userData.p = ob; S.lines.push(ob); S.lineK[L.k] = ob; root.add(m); }
function buildVesselTree(own) {
  for (const L of own) if (VPARENT[L.k] && L.parent == null) L.parent = VPARENT[L.k];
  let out = null; try { out = VKT && VK.build(THREE, VKT, {own, draw:VDRAW, ghosts:VGHOSTS, snap:2}); } catch (e) { console.warn('vessel tree', e); out = null; }
  if (!out) { for (const L of own) lineDone(L, tubeMesh(L.pts, L.r, L.cls, L.flat)); return; }
  for (const {v, geo} of out) { geo.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1)); lineDone({...v, n:v.name, kind:v.kind, cls:v.cls || v.kind}, new THREE.Mesh(geo, ownMat(v.cls || v.kind))); }
}
function buildLines() {
  const own = [];
  for (const L of LINES) {
    let pts = L.pts;
    if (L.cord) {   // continue down the spermatic cord to the testis
      const cp = S.byId['cord_' + L.cord]?.path; if (cp) pts = [...pts, ...cp.slice().reverse().slice(1).map((p, i, a) => [p[0] + (L.kind === 'v' ? 0.18 : -0.12) * Math.sign(p[0]), p[1], p[2] + 0.1])];
    }
    const cls = L.kind === 'lig' ? 'lig' : L.kind === 'duct' ? 'vas' : L.kind;
    if (L.kind === 'a' || L.kind === 'v') { own.push({...L, pts, cls}); continue; }
    lineDone(L, tubeMesh(pts, L.r, cls, L.flat));
  }
  buildVesselTree(own);
  // pampiniform plexus: a braid of small veins around each spermatic cord
  for (const side of ['L', 'R']) {
    const cp = S.byId['cord_' + side]?.path; if (!cp) continue;
    const g = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const pts = cp.map((p, i) => { const a = k / 6 * 6.283 + i * 0.9; return [p[0] + 0.32 * Math.cos(a), p[1], p[2] + 0.32 * Math.sin(a)]; });
      const m = tubeMesh(pts.slice(0, Math.ceil(pts.length * 0.75)), 0.07, 'v'); m.userData.line = 'pamp_' + side; g.add(m);
    }
    const ob = {k:'pamp_' + side, n:(side === 'L' ? 'Left' : 'Right') + ' pampiniform venous plexus', kind:'v', sex:'M', info:'pamp', mesh:g, layer:'vessels', side};
    g.traverse(o => { if (o.isMesh) o.userData.p = ob; });
    S.lines.push(ob); S.lineK[ob.k] = ob; root.add(g);
  }
  const ng = new THREE.SphereGeometry(1, 14, 10); ng.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(ng.attributes.position.count), 1));
  for (const [k, n, sex, pts] of NODES) {
    const g = new THREE.Group(); const ob = {k, n, kind:'node', sex, info:k, mesh:g, layer:'nodes'};
    for (const p of pts) { const m = new THREE.Mesh(ng, ownMat('node')); m.scale.set(0.45, 0.3, 0.32); m.position.set(...p); m.userData.p = ob; m.userData.line = k; g.add(m); }
    S.lines.push(ob); S.lineK[k] = ob; root.add(g);
  }
}

// ---------------- pregnancy: gravid uterus, placenta, cord, fetus ----------------
// The wall is a surface of revolution around the uterine axis from the internal os (I) to the fundus, narrowing into
// the lower segment. A direction d on the unit sphere maps to a wall point, which lets the placenta sit on the wall
// anywhere (fundal, lateral, low-lying, covering the os).
const SYMPH_TOP = 81.4, I0 = new THREE.Vector3(0, 82.0, 8.6);
export function fundalHeight(w) {   // cm above the symphysis
  if (w <= 12) return mix(2.5, 4, Math.max(0, (w - 6) / 6));
  if (w <= 16) return mix(4, 11, (w - 12) / 4);
  if (w <= 20) return mix(11, 19, (w - 16) / 4);
  if (w <= 38) return mix(19, 37.5, (w - 20) / 18);   // McDonald: cm ≈ weeks (± 2) from 20 to 38 weeks
  return mix(37.5, 37, (w - 38) / 2);   // the fundus stops rising and drops a little below the xiphoid when the head engages (lightening)
}
export function crl(w) {   // fetal size (crown-rump, cm)
  const T = [[6, 0.4], [8, 1.6], [10, 3.1], [12, 5.4], [14, 8.7], [16, 11.6], [20, 16.4], [24, 21], [28, 25], [32, 28.5], [36, 32.2], [40, 36]];
  for (let i = 1; i < T.length; i++) if (w <= T[i][0]) return mix(T[i - 1][1], T[i][1], (w - T[i - 1][0]) / (T[i][0] - T[i - 1][0]));
  return 36;
}
let PG = null;
function buildPreg() {
  const g = new THREE.Group(); g.visible = false; root.add(g);
  const wall = new THREE.Mesh(new THREE.BufferGeometry(), ownMat('gravid')); wall.userData.part = 'gravid'; wall.renderOrder = 1;
  wall.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 20)]; wall.material.userData.own = true;
  const plac = new THREE.Mesh(new THREE.BufferGeometry(), ownMat('placenta')); plac.userData.part = 'placenta';
  const fet = new THREE.Mesh(S.fetusGeo, S.byId.fetus.mesh.material); fet.material.clippingPlanes = []; fet.userData.part = 'fetus';
  const cord = new THREE.Mesh(new THREE.BufferGeometry(), ownMat('ucord')); cord.userData.part = 'ucord';
  const clot = new THREE.Mesh(new THREE.BufferGeometry(), ownMat('placenta')); clot.material.color.set(0x3a0710); clot.userData.part = 'clot'; clot.visible = false;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.5, 12, 32), ownMat('cervix')); ring.userData.part = 'cervix_lab';
  ring.geometry.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(ring.geometry.attributes.position.count), 1));
  // twins (two placentas): second fetus, second placenta and the membrane between the two sacs
  const fet2 = new THREE.Mesh(S.fetusGeo, fet.material), plac2 = new THREE.Mesh(new THREE.BufferGeometry(), plac.material);
  const memb = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({color:0xf0dfe6, roughness:0.35, transparent:true, opacity:0.34, side:THREE.DoubleSide, depthWrite:false})); memb.renderOrder = 3; memb.raycast = () => {};
  for (const [m, id, n] of [[fet2, 'fetus', 'Twin B'], [plac2, 'placenta', 'Placenta of twin B'], [memb, 'gravid', 'Membrane between the twins']]) { m.userData.part = id; m.userData.p = {id, n, c:'preg'}; m.visible = false; g.add(m); }
  for (const m of [wall, plac, fet, cord, clot, ring]) { m.userData.p = {id:m.userData.part, n:{gravid:'Uterus (pregnant)', placenta:'Placenta', fetus:'Fetus', ucord:'Umbilical cord', clot:'Retroplacental clot', cervix_lab:'Cervix (in labor)'}[m.userData.part], c:'preg'}; g.add(m); }
  PG = {g, wall, plac, fet, cord, clot, ring, fet2, plac2, memb};
}
export const pregObjs = () => PG && PG.g.visible ? [PG.wall, PG.clot.visible ? PG.clot : null].filter(Boolean) : [];
function pregFrame(P) {
  const w = P.week, pp = P.pp;   // pp: postpartum uterus (empty, at the umbilicus, firm or boggy)
  const FH = pp ? (P.ppH ?? 19) : fundalHeight(P.twins ? Math.min(39, w + 4) : w);
  const fy = SYMPH_TOP + FH, fz = Math.min(8.6 + 0.62 * (fy - 82), 18.5);
  const I = I0.clone(); I.y -= (P.station ?? -3) > -3 ? 0 : 0;
  const top = new THREE.Vector3(0, fy, fz), ax = top.clone().sub(I).normalize(), H = top.distanceTo(I);
  const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3().crossVectors(X, ax).normalize();
  const t = clamp((w - 8) / 32, 0, 1);
  const rx = H * (pp ? 0.4 : mix(0.47, 0.37, t)), rz = H * (pp ? 0.34 : mix(0.42, 0.31, t));
  if (P.twins && !pp) return {I, ax, H, X, Z, rx:rx * 1.18, rz:rz * 1.04};
  return {I, ax, H, X, Z, rx, rz};
}
export function wallPt(fr, d, inset = 0) {   // d: local unit direction (x lateral, y along the axis, z anterior)
  const phi = Math.acos(clamp(-d.y, -1, 1)), th = Math.atan2(d.z, d.x);
  const f = Math.sin(phi) * (phi < Math.PI / 2 ? 0.5 + 0.5 * Math.sin(phi) : 1);
  const ly = fr.H * (1 - Math.cos(phi)) / 2 + inset * Math.cos(phi);   // inward at both ends
  const rxs = Math.max(0.01, fr.rx - inset), rzs = Math.max(0.01, fr.rz - inset);
  const p = fr.I.clone().addScaledVector(fr.X, rxs * f * Math.cos(th)).addScaledVector(fr.ax, ly).addScaledVector(fr.Z, rzs * f * Math.sin(th) * (Math.sin(th) < 0 ? 0.8 : 1));
  // the back of the uterus rests on the lumbar spine and psoas: it cannot go behind them
  const s = clamp((p.y - 86) / 8, 0, 1), zmin = 4 + 8.5 * s * s * (3 - 2 * s) + inset * 0.9 + Math.abs(p.x) * 0.12 * s;
  if (p.z < zmin) p.z = zmin - (zmin - p.z) * 0.08;
  return p;
}
function sphereDir(phi, th) { return new THREE.Vector3(Math.sin(phi) * Math.cos(th), -Math.cos(phi), Math.sin(phi) * Math.sin(th)); }
function gridGeo(nU, nV, fn) {
  const pos = [], idx = [];
  for (let j = 0; j <= nV; j++) for (let i = 0; i <= nU; i++) pos.push(...fn(i / nU, j / nV).toArray());
  for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { const a = j * (nU + 1) + i, b = a + 1, c = a + nU + 2, d = a + nU + 1; idx.push(a, d, b, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(pos.length / 3), 1)); g.computeVertexNormals(); return g;
}
// placenta sites: direction of the centre (local), angular radius
export const PLAC = {fundal:{phi:2.45, th:-Math.PI / 2}, anterior:{phi:1.9, th:Math.PI / 2}, posterior:{phi:1.95, th:-Math.PI / 2}, lowlying:{phi:0.62, th:-Math.PI / 2}, previa:{phi:0.12, th:-Math.PI / 2}};
export function setPreg(P) {
  S.preg = P; if (!PG) return;
  const show = !!P && (P.week >= 7 || P.pp);
  PG.g.visible = show;
  for (const id of ['uterus', 'endometrium']) if (S.byId[id]) S.byId[id].hidden = show;
  if (!show) { applyLayers(); emit('preg'); return; }
  const fr = pregFrame(P); PG.fr = fr;
  const thick = P.pp ? (P.boggy ? 1.6 : 2.6) : mix(1.0, 0.7, clamp((P.week - 8) / 30, 0, 1));
  // wall as a closed thick shell: outer surface, inner surface and the rim at the cut
  PG.wall.geometry.dispose();
  PG.wall.geometry = gridGeo(48, 40, (u, v) => { const outer = v <= 0.5, vv = outer ? v * 2 : (v - 0.5) * 2; const phi = Math.max(0.0001, (outer ? vv : 1 - vv) * Math.PI * 0.999); return wallPt(fr, sphereDir(phi, u * 6.283), outer ? 0 : thick); });
  PG.wall.material.clippingPlanes[0].set(new THREE.Vector3(0, 0, -1), fr.I.z + fr.ax.z * fr.H * 0.5 + 1 + (P.open === false ? 999 : 0));
  PG.wall.material.clippingPlanes.length = 1;
  if (S.cut) PG.wall.material.clippingPlanes.push(PLANES[S.cut]);
  // placenta: a lens on the inner wall
  const site = PLAC[P.plac || 'fundal'], c0 = sphereDir(site.phi, site.th), ang = P.week < 14 ? 0.55 : 0.62, pth = clamp(P.week / 40 * 2.6, 0.8, 2.6);
  const tang = new THREE.Vector3().crossVectors(c0, new THREE.Vector3(0.31, 0.2, 0.93)).normalize(), bit = new THREE.Vector3().crossVectors(c0, tang).normalize();
  const capDir = (r, a) => c0.clone().multiplyScalar(Math.cos(r)).addScaledVector(tang, Math.sin(r) * Math.cos(a)).addScaledVector(bit, Math.sin(r) * Math.sin(a)).normalize();
  const hasPl = !P.pp || P.retained;
  PG.plac.visible = hasPl && P.week >= 10;
  const low = P.plac === 'previa' ? 1.2 : 1;
  if (PG.plac.visible) {
    PG.plac.geometry.dispose();
    PG.plac.geometry = gridGeo(32, 24, (u, v) => { const top = v <= 0.5, r = (top ? v * 2 : 1 - (v - 0.5) * 2) * ang, a = u * 6.283, prof = Math.sqrt(Math.max(0, 1 - (r / ang) ** 2));
      return wallPt(fr, capDir(r, a), thick * 0.9 + (top ? low * pth * (0.25 + 0.75 * prof) : 0)); });
    if (P.accreta) PG.plac.material.userData.tint.value.set(0.55, 0.05, 0.15, 0.5); else PG.plac.material.userData.tint.value.set(0, 0, 0, 0);
    if (P.infarct) PG.plac.material.userData.tint.value.set(0.85, 0.8, 0.7, 0.35);
  }
  // retroplacental clot (abruption)
  PG.clot.visible = !!P.abrupt && PG.plac.visible;
  if (PG.clot.visible) { PG.clot.geometry.dispose(); const ca = ang * 0.55; PG.clot.geometry = gridGeo(24, 16, (u, v) => { const top = v <= 0.5, r = (top ? v * 2 : 1 - (v - 0.5) * 2) * ca, a = u * 6.283, prof = Math.sqrt(Math.max(0, 1 - (r / ca) ** 2));
      const d = capDir(r, a).applyAxisAngle(c0, 0); return wallPt(fr, d.lerp(capDir(ca * 0.6, 0.8), 0.25).normalize(), thick * 0.85 + (top ? P.abrupt * 2.2 * prof : 0)); }); }
  // fetus
  const fv = !P.pp && P.week >= 8 && !P.mole && !P.ectopic;
  PG.fet.visible = fv;
  let navel = null;
  if (fv) {
    const L = crl(P.week), sc = Math.min(L * 0.9 / 33, fr.H * 0.86 / 33);
    const breech = P.pres === 'breech', trans = P.pres === 'transverse';
    PG.fet.scale.setScalar(sc);
    const q = new THREE.Quaternion();
    // fetal mesh: head at origin, body along +y, face toward +z. Cephalic: body up the uterine axis, back to maternal left-anterior.
    const up = fr.ax.clone(); const m = new THREE.Matrix4();
    let yAxis = breech ? up.clone().negate() : up.clone();
    if (trans) yAxis = fr.X.clone().negate();
    // face direction: P.face = angle (rad) from occiput-left-transverse (face to her right) to occiput-anterior (face to her sacrum); default ~LOA
    const fa = P.face ?? 0.54, zAxis = new THREE.Vector3(-Math.cos(fa), 0, -Math.sin(fa)); zAxis.addScaledVector(yAxis, -zAxis.dot(yAxis)).normalize();
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis);
    m.makeBasis(xAxis, yAxis, zAxis); q.setFromRotationMatrix(m);
    if (P.ext) q.premultiply(new THREE.Quaternion().setFromAxisAngle(xAxis, -P.ext));   // extension at crowning: the head pivots under the symphysis
    PG.fet.quaternion.copy(q);
    const headR = 5.0 * sc, len = 30 * sc;
    const st = P.station ?? -3; const descend = (P.labor ? clamp((st + 3) / 6, 0, 1) : 0) * 7.5;
    let pos;
    if (trans) pos = fr.I.clone().addScaledVector(fr.ax, fr.H * 0.5).addScaledVector(fr.X, len * 0.45);
    else if (breech) pos = fr.I.clone().addScaledVector(fr.ax, Math.min(fr.H - headR - thick - 0.3, len + headR * 0.6));
    else { pos = fr.I.clone().addScaledVector(fr.ax, headR + thick + 0.2 - descend + (P.plac === 'previa' && hasPl ? pth * 1.2 : 0));   // a placenta over the outlet keeps the head high
      // below +3 the head follows the curve of the birth canal (curve of Carus): down, then forward under the symphysis to the introitus
      const ex = P.labor ? clamp(st - 3, 0, 2) : 0; if (ex) pos.add(new THREE.Vector3(0, -2.2 * ex, 1.9 * ex));
      if (P.out) pos.add(new THREE.Vector3(0, -9 * P.out, 9 * P.out)); }
    PG.fet.position.copy(pos);
    navel = new THREE.Vector3(0, 15.5, 4.8).multiplyScalar(sc).applyQuaternion(q).add(pos);
  }
  // twin B lies beside twin A, bottom down (or as P.presB says), each a little smaller than a single baby
  const tw = fv && !!P.twins; PG.fet2.visible = tw && !P.bornA; PG.plac2.visible = tw && PG.plac.visible; PG.memb.visible = tw && !P.bornA;
  if (tw) {
    const sc = Math.min(crl(P.week) * 0.8 / 33, fr.H * 0.72 / 33), off = fr.rx * 0.42;
    if (P.bornA) PG.fet.visible = true;
    const pl = (m, sx, br) => { const y = br ? fr.ax.clone().negate() : fr.ax.clone(), zz = new THREE.Vector3(-sx, 0, 0.25); zz.addScaledVector(y, -zz.dot(y)).normalize();
      m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, zz), y, zz)); m.scale.setScalar(sc);
      m.position.copy(fr.I).addScaledVector(fr.ax, br ? fr.H * (P.bornA ? 0.72 : 0.8) : 5 * sc + thick + 0.6 - (P.labor ? clamp(((P.station ?? -3) + 3) / 6, 0, 1) * 6 : 0)).addScaledVector(fr.X, sx * off * (br ? 1 : 0.62)); };
    if (P.bornA) { pl(PG.fet, 0.25, P.presB !== 'ceph'); } else { pl(PG.fet, -1, false); pl(PG.fet2, 1, P.presB !== 'ceph'); }
    navel = new THREE.Vector3(0, 15.5, 4.8).multiplyScalar(sc).applyQuaternion(PG.fet.quaternion).add(PG.fet.position);
    const q0 = sphereDir(1.75, -0.35), qa = new THREE.Vector3().crossVectors(q0, new THREE.Vector3(0, 1, 0.2)).normalize(), qb = new THREE.Vector3().crossVectors(q0, qa).normalize();
    PG.plac2.geometry.dispose(); PG.plac2.geometry = gridGeo(32, 24, (u, v) => { const t2 = v <= 0.5, r = (t2 ? v * 2 : 1 - (v - 0.5) * 2) * 0.5, a = u * 6.283, prof = Math.sqrt(Math.max(0, 1 - (r / 0.5) ** 2));
      return wallPt(fr, q0.clone().multiplyScalar(Math.cos(r)).addScaledVector(qa, Math.sin(r) * Math.cos(a)).addScaledVector(qb, Math.sin(r) * Math.sin(a)).normalize(), thick * 0.9 + (t2 ? pth * (0.25 + 0.75 * prof) : 0)); });
    PG.memb.geometry.dispose(); PG.memb.geometry = gridGeo(24, 24, (u, v) => { const phi = 0.35 + v * 2.55, z = (u - 0.5) * 2, p = wallPt(fr, sphereDir(phi, Math.PI / 2), thick), q = wallPt(fr, sphereDir(phi, -Math.PI / 2), thick);
      return q.lerp(p, (z + 1) / 2 * 0.62).addScaledVector(fr.X, 0.7 * Math.sin(v * 7 + z * 2)); });
  }
  // umbilical cord: helix from the placenta to the navel; in prolapse it loops down through the cervix
  PG.cord.visible = fv && PG.plac.visible;
  if (PG.cord.visible) {
    const pc = wallPt(fr, c0, thick * 0.9 + pth); const pts = [];
    let ctrl = [pc, pc.clone().lerp(navel, 0.35).add(new THREE.Vector3(3, 1, 2).multiplyScalar(fr.H / 36)), pc.clone().lerp(navel, 0.7).add(new THREE.Vector3(-2, -2, 1).multiplyScalar(fr.H / 36)), navel];
    if (P.prolapse) { const os = fr.I.clone(), low = os.clone().add(new THREE.Vector3(0, -4.5, 2.2)); ctrl = [pc, pc.clone().lerp(os, 0.5).add(new THREE.Vector3(5, 0, 3)), os.clone().add(new THREE.Vector3(1.2, 1.5, 1)), low, os.clone().add(new THREE.Vector3(-1.2, 0.5, 0.4)), navel]; }
    const base = new THREE.CatmullRomCurve3(ctrl); const N = 120;
    for (let i = 0; i <= N; i++) { const p = base.getPoint(i / N), tg = base.getTangent(i / N), nn = new THREE.Vector3(0, 1, 0).cross(tg).normalize(), bb = tg.clone().cross(nn); const a = i * 0.9; pts.push(p.addScaledVector(nn, 0.25 * Math.cos(a)).addScaledVector(bb, 0.25 * Math.sin(a))); }
    PG.cord.geometry.dispose(); PG.cord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, clamp(0.2 + P.week / 40 * 0.4, 0.15, 0.6), 8, false);
    PG.cord.geometry.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(PG.cord.geometry.attributes.position.count), 1));
  }
  // cervix in labour: a ring whose opening is the dilation (cm) and whose thickness falls with effacement
  PG.ring.visible = !!P.labor;
  if (P.labor) { const dil = P.dil ?? 0, eff = P.eff ?? 0; PG.ring.position.copy(fr.I).addScaledVector(fr.ax, -0.6); PG.ring.lookAt(fr.I.clone().add(fr.ax)); const R = Math.max(0.6, dil / 2 + 0.6); PG.ring.scale.set(R, R, Math.max(0.15, 1.6 * (1 - eff / 100))); PG.ring.geometry.dispose(); PG.ring.geometry = new THREE.TorusGeometry(1, clamp(0.6 / R, 0.08, 0.6), 12, 40); PG.ring.geometry.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(PG.ring.geometry.attributes.position.count), 1)); }
  if (S.byId.cervix) S.byId.cervix.hidden = !!P.labor;
  // bowel is pushed up and out of the way by a large uterus
  applyLayers(); deformSkin(); emit('preg');
}
export function pregInfo() { return PG && PG.g.visible ? PG.fr : null; }
export function pregGroup() { return PG; }

// pregnant belly: push the front of the skin and abdominal wall out over the uterus
const skinRest = {};
function deformSkin() {
  for (const id of ['skin', 'FMA13377', 'FMA13378', 'FMA13336', 'FMA13337', 'FMA13892', 'FMA13893', 'FMA22344', 'FMA22345']) {
    const p = S.byId[id]; if (!p) continue; const pos = p.geo.attributes.position;
    if (!skinRest[id]) skinRest[id] = pos.array.slice();
    const R = skinRest[id]; const fr = PG?.g.visible ? PG.fr : null;
    if (!fr) { pos.array.set(R); pos.needsUpdate = true; p.geo.computeVertexNormals(); continue; }
    const cen = fr.I.clone().addScaledVector(fr.ax, fr.H * 0.55), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.set(R[i * 3], R[i * 3 + 1], R[i * 3 + 2]);
      if (v.z < 6 || Math.abs(v.x) > 22 || v.y < SYMPH_TOP - 3 || v.y > fr.I.y + fr.H + 6) { pos.setXYZ(i, v.x, v.y, v.z); continue; }
      // local coordinates of the point relative to the uterine ellipsoid
      const d = v.clone().sub(cen); const lx = d.dot(fr.X) / (fr.rx + 2.2), ly = d.dot(fr.ax) / (fr.H * 0.55 + 2), lz = d.dot(fr.Z) / (fr.rz + 2.2);
      const k = Math.sqrt(lx * lx + ly * ly + lz * lz);
      if (k < 1 && lz > -0.2) { const push = (1 - k) * (fr.rz + 2.2) * Math.min(1, lz + 0.6) * 0.9; v.addScaledVector(fr.Z, push); }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true; p.geo.computeVertexNormals(); p.geo.computeBoundingSphere();
  }
}

// ---------------- overlays for cases ----------------
const ovGroup = new THREE.Group();
export function clearOverlays() {
  for (const o of S.ov) { ovGroup.remove(o); o.traverse(x => { x.geometry?.dispose?.(); }); }
  S.ov = []; S.bleed = null; S.twist = {};
  for (const p of [...S.parts, ...S.lines]) setTint(p, null);
  for (const p of S.parts) { if (p._xf) { p.mesh.position.set(0, 0, 0); p.mesh.scale.set(1, 1, 1); p.mesh.quaternion.identity(); p._xf = null; } }
  applyLayers();
}
function blob(c, r, cls, seed = 1, bump = 0.12) {
  const g = new THREE.IcosahedronGeometry(1, 14); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + bump * (Math.sin(x * 5.1 + seed) * Math.sin(y * 4.3 + seed * 2) + 0.5 * Math.sin(z * 7.7 + seed * 3)); p.setXYZ(i, x * r[0] * n, y * r[1] * n, z * r[2] * n); }
  g.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(p.count), 1)); smooth(g);
  const m = new THREE.Mesh(g, ownMat(cls)); m.position.copy(V3(c)); return m;
}
export function partCentre(id) { const p = S.byId[id]; if (!p) return new THREE.Vector3(); const b = p.geo.boundingBox; return b.getCenter(new THREE.Vector3()).add(p.mesh.position); }
export function addOverlay(o) {
  // o.t: mass, cyst(s), blood, twist, swell, tint, move, stream, grapes, implants
  let m = null;
  const at = o.at ? V3(o.at) : o.on ? partCentre(o.on).add(V3(o.off || [0, 0, 0])) : new THREE.Vector3();
  if (o.t === 'mass' || o.t === 'cyst' || o.t === 'blood') {
    const cls = o.t === 'blood' ? 'placenta' : o.t === 'cyst' ? 'tunica' : 'ovary';
    const r = Array.isArray(o.r) ? o.r : [o.r, o.r, o.r];
    m = blob(at, r, cls, o.seed || 3, o.t === 'blood' ? 0.18 : o.t === 'cyst' ? 0.03 : 0.14);
    m.material.color.set(o.col ?? (o.t === 'blood' ? 0x5a0a12 : o.t === 'cyst' ? 0xd8e8f0 : 0xe8d8b0));
    if (o.t === 'blood' || o.t === 'cyst') { m.material.transparent = true; m.material.opacity = o.op ?? (o.t === 'blood' ? 0.78 : 0.55); m.material.depthWrite = false; m.renderOrder = 4; }
  } else if (o.t === 'cysts' || o.t === 'grapes' || o.t === 'implants') {
    m = new THREE.Group(); const rng = mulberry(o.seed || 7);
    const n = typeof o.n === 'number' ? o.n : 12, R = o.spread || 1.2;
    for (let i = 0; i < n; i++) {
      let d; if (o.ring) { const a = i / n * 6.283; d = new THREE.Vector3(Math.cos(a), Math.sin(a) * 1.4, 0.35 * (rng() - 0.5)).multiplyScalar(R); }
      else d = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize().multiplyScalar(R * Math.cbrt(rng()));
      if (o.rot) d.applyAxisAngle(new THREE.Vector3(0, 1, 0), o.rot);
      const rr = (o.r || 0.3) * (0.7 + 0.6 * rng());
      const b = blob(at.clone().add(d), [rr, rr, rr], o.t === 'implants' ? 'endo' : 'tunica', i, 0.05);
      b.material.color.set(o.col ?? (o.t === 'implants' ? 0x4a1430 : o.t === 'grapes' ? 0xe8eef2 : 0xcfe2ea));
      if (o.t !== 'implants') { b.material.transparent = true; b.material.opacity = 0.75; b.material.depthWrite = false; }
      m.add(b);
    }
  } else if (o.t === 'twist') {   // torsion: a twisted rope on the pedicle and a dusky, rotated organ
    const pts = (o.pts || []).map(V3); const curve = new THREE.CatmullRomCurve3(pts); const P2 = [];
    for (let i = 0; i <= 80; i++) { const p = curve.getPoint(i / 80), tg = curve.getTangent(i / 80), nn = new THREE.Vector3(1, 0, 0).cross(tg).normalize(), bb = tg.clone().cross(nn); const a = i / 80 * (o.turns || 2) * 6.283; P2.push(p.addScaledVector(nn, 0.35 * Math.cos(a)).addScaledVector(bb, 0.35 * Math.sin(a))); }
    m = new THREE.Group();
    for (let k = 0; k < 3; k++) { const q = P2.map((p, i) => { const a = i / 80 * (o.turns || 2) * 6.283 + k * 2.09, tg = curve.getTangent(i / 80), nn = new THREE.Vector3(1, 0, 0).cross(tg).normalize(), bb = tg.clone().cross(nn); return curve.getPoint(i / 80).addScaledVector(nn, (o.rr || 0.38) * Math.cos(a)).addScaledVector(bb, (o.rr || 0.38) * Math.sin(a)); });
      const t = tubeMesh(q, o.w || 0.22, k === 0 ? 'v' : k === 1 ? 'a' : 'cord'); t.material.color.multiplyScalar(0.7); m.add(t); }
  } else if (o.t === 'stream') {   // bleeding or discharge: falling droplets from a point (o.n is the label; o.count the droplets)
    m = new THREE.Group(); const g = new THREE.SphereGeometry(1, 8, 6); g.setAttribute('zone', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
    const mm = ownMat('placenta'); mm.color.set(o.col ?? 0x8a0a14);
    for (let i = 0; i < (typeof o.n === 'number' ? o.n : o.count || 40); i++) { const d = new THREE.Mesh(g, mm); d.scale.setScalar(o.size || 0.18); d.userData.ph = Math.random(); m.add(d); }
    m.userData.stream = {from:at, dir:V3(o.dir || [0, -1, 0.4]).normalize(), len:o.len || 6, rate:o.rate || 1};
  } else if (o.t === 'tint') { for (const id of o.ids) { const p = S.byId[id] || S.lineK[id]; if (p) setTint(p, o.col, o.a ?? 0.6, o.pulse); } return; }
  else if (o.t === 'xf') {   // move / scale / rotate a part (BPH, high-riding testis, engorged corpora)
    for (const id of o.ids) {
      const p = S.byId[id]; if (!p) continue; const c = p.geo.boundingBox.getCenter(new THREE.Vector3()); const s = V3(o.s || [1, 1, 1]);
      const q = new THREE.Quaternion(); if (o.rot) q.setFromAxisAngle(V3(o.rot[0]).normalize(), o.rot[1]);
      // scale and rotate about the part's centre, then move
      const M = new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeScale(s.x, s.y, s.z)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
      if (o.mv) M.premultiply(new THREE.Matrix4().makeTranslation(...o.mv));
      M.decompose(p.mesh.position, p.mesh.quaternion, p.mesh.scale); p._xf = 1;
    }
    return;
  } else if (o.t === 'tube') { m = tubeMesh(o.pts, o.r || 0.3, o.cls || 'bowel'); if (o.col != null) m.material.color.set(o.col); }
  if (m) { m.userData.ov = o; m.traverse(x => { if (x.isMesh) { x.userData.p = {id:'ov', n:(typeof o.n === 'string' ? o.n : o.n2) || 'Finding', ov:o, c:'ov'}; x.userData.ovl = o; } }); ovGroup.add(m); S.ov.push(m); if (!ovGroup.parent) root.add(ovGroup); }
  return m;
}
function setTint(p, col, a = 0.6, pulse) {
  const ms = []; const o = p.mesh; if (!o) return; o.traverse ? o.traverse(x => { if (x.isMesh && !x.userData.isOut) ms.push(x.userData.m0 || x.material); }) : ms.push(o.userData.m0 || o.material);
  for (const m of ms) { const t = m.userData.tint || (m.userData.tint = {value:new THREE.Vector4()}); if (!col) t.value.set(0, 0, 0, 0); else { const c = new THREE.Color(col); t.value.set(c.r, c.g, c.b, a); } m.userData.pulse = pulse; }
  if (col && pulse) U.uPulse.value = 1;
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------------- the menstrual cycle on the ovary and endometrium ----------------
const cyc = {};
export function setCycle(day) {
  S.cycleDay = day;
  const side = 'ovary_L', oc = partCentre(side);
  if (!cyc.f) {
    cyc.f = blob(oc, [1, 1, 1], 'tunica', 2, 0.02); cyc.f.material.color.set(0xf0f4f6); cyc.f.material.transparent = true; cyc.f.material.opacity = 0.8; cyc.f.userData.p = {id:'follicle', n:'Dominant follicle', c:'ov'};
    cyc.cl = blob(oc, [1, 1, 1], 'gland', 5, 0.15); cyc.cl.material.color.set(0xe8b830); cyc.cl.userData.p = {id:'cl', n:'Corpus luteum', c:'ov'};
    root.add(cyc.f, cyc.cl);
  }
  const on = day > 0 && S.sex === 'F' && !(S.preg && (S.preg.week >= 7 || S.preg.pp));
  const out = new THREE.Vector3(0.75, 0.2, 0.25);   // bulging from the lateral surface
  // follicle grows from ~day 6 to ~2.2 cm (here 0.9 scale) at day 14; corpus luteum days 15-26, then regresses
  const fr = day <= 14 ? clamp((day - 5) / 9, 0.1, 1) : 0;
  cyc.f.visible = on && day <= 14; cyc.f.scale.setScalar(0.25 + 0.55 * fr); cyc.f.position.copy(oc).add(out.clone().multiplyScalar(0.55 + 0.4 * fr));
  const cr = day > 14 ? (day <= 22 ? clamp((day - 14) / 5, 0.3, 1) : clamp(1 - (day - 22) / 6, 0.25, 1)) : 0;
  cyc.cl.visible = on && day > 14; cyc.cl.scale.setScalar(0.3 + 0.45 * cr); cyc.cl.position.copy(oc).add(out.clone().multiplyScalar(0.7));
  if (day > 24) cyc.cl.material.color.set(0xe0d0a0); else cyc.cl.material.color.set(0xe8b830);
  // endometrial thickness: menses 1-5 (shedding), proliferative to ~8-10 mm at ovulation, secretory up to ~12-14 mm
  const th = day === 0 ? 0.7 : day <= 5 ? mix(0.6, 0.35, day / 5) : day <= 14 ? mix(0.35, 0.9, (day - 5) / 9) : day <= 26 ? mix(0.9, 1.15, (day - 14) / 12) : mix(1.15, 0.8, (day - 26) / 2);
  S.endo = th; const e = S.byId.endometrium;
  if (e) { const c = e.geo.boundingBox.getCenter(new THREE.Vector3()); const s = 0.75 + 0.35 * th; e.mesh.scale.set(s, 1, s); e.mesh.position.copy(c).multiplyScalar(1 - s); e.mesh.position.y = 0;
    (e.mesh.userData.m0 || e.mesh.material).userData.tint.value.set(0.45, 0.02, 0.06, day > 0 && day <= 5 ? 0.6 : 0); }
}


// ---------------- focus: isolate and outline ----------------
// Keep the chosen structures (plus case findings) and either hide everything else ('hide') or turn it to faint glass ('ghost'),
// then draw a pulsing glowing rim round what is kept, so a problem stands out clearly.
const GHOST = ghostMaterial(THREE, {color:0xd8c4bc, opacity:0.09, clippingPlanes:CLIP});   // glass rims (ghostglass.js): the flat tint stacked into gray slabs
const UOW = {value:0.12};
const OUTM = new THREE.MeshBasicMaterial({color:0x40e8ff, side:THREE.BackSide, transparent:true, opacity:0.9, depthWrite:false, clippingPlanes:CLIP});
OUTM.onBeforeCompile = sh => { sh.uniforms.uW = UOW; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uW;'); };
OUTM.customProgramCacheKey = () => 'outlineR';
const OUT = [];
S.focus = null; S.isoMode = 'ghost';
function focusMeshes() { const a = []; for (const p of S.parts) if (p.mesh && p.c !== 'skin') p.mesh.traverse(x => { if (x.isMesh && !x.userData.isOut) a.push(x); }); for (const L of S.lines) L.mesh.traverse(x => { if (x.isMesh && !x.userData.isOut) a.push(x); }); return a; }
export function setFocus(objs, mode, ctx) {   // objs: outlined; ctx: kept solid as context, no outline
  const keep = new Set(), hi = new Set(); for (const o of objs || []) o?.traverse?.(x => { if (x.isMesh) { keep.add(x); hi.add(x); } });
  for (const o of ctx || []) o?.traverse?.(x => { if (x.isMesh) keep.add(x); });
  S.focus = keep.size ? {keep, mode:mode || S.isoMode} : null;
  for (const o of OUT) o.parent?.remove(o); OUT.length = 0;
  applyLayers();
  if (S.focus) for (const x of hi) if (!x.userData.isOut && !x.userData.cutcap && x.geometry?.attributes.normal && x.userData.p?.c !== 'skin' && !(PG && x === PG.wall)) { const o = new THREE.Mesh(x.geometry, OUTM); o.userData.isOut = true; o.renderOrder = 1; o.raycast = () => {}; x.add(o); OUT.push(o); }
  emit('focus');
}
export function setIsoMode(m) { S.isoMode = m; if (S.focus) { S.focus.mode = m; applyLayers(); } }
function applyFocus() {
  const F = S.focus;
  for (const x of focusMeshes()) {
    const kept = !F || F.keep.has(x);
    if (kept || F.mode === 'hide') { if (x.userData.m0) { x.material = x.userData.m0; x.userData.m0 = null; } }
    else if (!x.userData.m0) { x.userData.m0 = x.material; x.material = GHOST; }
    if (x.userData.fh) { x.visible = true; x.userData.fh = false; }
    if (F && !kept && F.mode === 'hide') { x.visible = false; x.userData.fh = true; }
  }
  const sk = S.byId.skin; if (sk && F && F.mode === 'hide') sk.mesh.visible = false;
}
export const isGhost = o => o.material === GHOST;

// ---------------- sex, layers, cuts ----------------
export function setSex(s) { S.sex = s; if (s === 'M') setPreg(null); applyLayers(); emit('sex'); }
export function applyLayers() {
  for (const p of S.parts) if (p.mesh && p.layer) p.mesh.visible = !!S.layer[p.layer] && (p.sex === 'B' || p.sex === S.sex) && !p.hidden && !S.viewHide?.has(p.id);
  for (const L of S.lines) L.mesh.visible = !!S.layer[L.layer] && (L.sex === 'B' || L.sex === S.sex);
  // skin: female mode hides the dataset's male external genitalia so the vulva shows
  const sk = S.byId.skin; if (sk) { sk.mesh.material.userData.fem = S.sex === 'F'; femaleSkin(sk.mesh.material); }
  if (PG) PG.g.visible = !!S.preg && (S.preg.week >= 7 || !!S.preg.pp) && S.sex === 'F';
  if (cyc.f) setCycle(S.cycleDay);
  applyFocus();
}
function femaleSkin(m) {
  if (!m.userData.femHooked) {
    m.userData.femHooked = true; m.userData.femU = {value:0};
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = sh => { prev(sh); sh.uniforms.uFem = m.userData.femU;
      sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uCut;', 'uniform vec3 uCut;uniform float uFem;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (uFem > 0.5 && abs(vW.x) < 3.6 && vW.y < 80.0 && vW.y > 60.0 && vW.z > 7.2) discard;'); };
    m.customProgramCacheKey = () => 'skinF'; m.needsUpdate = true;
  }
  m.userData.femU.value = m.userData.fem ? 1 : 0;
}
export function setLayer(k, v) { S.layer[k] = v; applyLayers(); emit('layers'); }
export function setCut(c) {
  S.cut = c; CLIP.length = 0; if (c) CLIP.push(PLANES[c]);
  for (const m of new Set([...S.parts.filter(p => p.id !== 'fetus').map(p => p.mesh.material), ...S.lines.flatMap(l => { const a = []; l.mesh.traverse(x => x.isMesh && a.push(x.material)); return a; })])) m.clippingPlanes = CLIP;
  for (const o of S.ov) o.traverse(x => { if (x.isMesh) x.material.clippingPlanes = CLIP; });
  scene.traverse(x => { if (x.isMesh && x.userData.x3d && !Array.isArray(x.material)) x.material.clippingPlanes = CLIP; });   // the extra parts of anat3d.js are cut too
  if (S.preg) setPreg(S.preg);
  emit('cut');
}
export function setSkin(v) {   // 0 hidden, 1 see-through, 2 solid
  S.layer.skin = v > 0; const m = S.byId.skin?.mesh.material; if (m) { m.opacity = v === 2 ? 1 : 0.16; m.transparent = v !== 2; m.depthWrite = v === 2; m.needsUpdate = true; }
  applyLayers();
}
export function setZones(v) { S.zones = v; const p = S.byId.FMA9600; if (p) (p.mesh.userData.m0 || p.mesh.material).userData.zones.value = v ? 1 : 0; }

// ---------------- camera ----------------
let fly = null;
export function flyTo(target, pos, ms = 900) { if (performance.now() < (window.__still || 0)) ms = 1;   // a guided lesson changes the picture softly itself (institution/drive.js)
  fly = {t0:performance.now(), ms, a:controls.target.clone(), b:camera.position.clone(), ta:V3(target), pb:V3(pos)}; }
export function frameBox(min, max, dir = [0, 0, 1], pad = 1.3) {
  const c = V3(min).add(V3(max)).multiplyScalar(0.5); const size = Math.max(3, V3(max).sub(V3(min)).length() * pad);
  const d = closer(size / (2 * Math.tan(camera.fov * Math.PI / 360)) * (camera.aspect < 1 ? 1.2 / Math.max(0.45, camera.aspect) : 1), min, max, dir, pad, camera);
  const dn = V3(dir).normalize(), pos = c.clone().addScaledVector(dn, d);
  if (S.viewShift) {   // an info card covers the right of the view: slide the camera so the target sits left of it
    const right = new THREE.Vector3(0, 1, 0).cross(dn).normalize(), w = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    c.addScaledVector(right, w * S.viewShift); pos.addScaledVector(right, w * S.viewShift);
  }
  flyTo(c.toArray(), pos.toArray());
}
// best view of a set of objects: frame their joint box from the direction of a preset view, never tighter than minSize
export function frameObjs(objs, viewKey, minSize = 16, pad = 1.08) {
  root.updateMatrixWorld(true);   // the baby and the womb may have just been moved: measure them where they are now
  const b = new THREE.Box3(); for (const o of objs) if (o && o.visible) { o.traverse(x => { if (x.isMesh && x.geometry?.attributes?.position) x.geometry.computeBoundingBox(); }); const ob = new THREE.Box3().setFromObject(o); if (!ob.isEmpty()) b.union(ob); }
  const v = VIEWS[viewKey] || VIEWS.pelvis; if ((v.cut || 0) !== (S.cut || 0)) setCut(v.cut || 0);
  if (S.viewHide?.size) { S.viewHide = null; applyLayers(); }
  if (b.isEmpty()) return flyTo(v.t, v.p);
  const diag = b.getSize(new THREE.Vector3()).length(); if (diag < minSize) b.expandByScalar((minSize - diag) / 3.4);
  const dg = b.getSize(new THREE.Vector3()).length(), sh = (dg < 26 ? dg * 0.07 : -dg * 0.03) + (S.capOn ? dg * 0.06 : 0); b.min.y -= sh; b.max.y -= sh;   // sit the finding a little above centre, clear of the caption bar
  frameBox(b.min.toArray(), b.max.toArray(), V3(v.p).sub(V3(v.t)).toArray(), pad);
}
export function objBox(o) { const b = new THREE.Box3().setFromObject(o); return [b.min.toArray(), b.max.toArray()]; }
export const VIEWS = {
  front:{n:'Front', t:[0, 84, 9], p:[0, 87, 56]},
  side:{n:'Side (cut)', t:[0, 81.5, 8.5], p:[-32, 87, 19], cut:1},   // a little from the front and above: the section plus the organs behind it in depth
  pelvis:{n:'Pelvis', t:[0, 83, 8.5], p:[0, 96, 31]},
  above:{n:'From above', t:[0, 81, 8.5], p:[0, 111, 23], hide:['FMA3784', 'FMA10951', 'FMA14765', 'FMA14766', 'FMA21387', 'FMA21388', 'FMA7204', 'FMA7205', 'FMA15629', 'FMA15630', 'FMA7197', 'FMA7196', 'FMA14543nsn', 'FMA7208', 'FMA7207']},
  perineum:{n:'Perineum', t:[0, 73.5, 8.5], p:[0, 54, 22], pM:[0, 52, 1]},
  back:{n:'Back', t:[0, 82, 6], p:[0, 86, -40]},
  breast:{n:'Breast', t:[10, 122, 20], p:[24, 124, 52]},
  scrotum:{n:'Scrotum', t:[0, 72.5, 14], p:[12, 75, 36]},
  belly:{n:'Pregnancy', t:[0, 95, 12], p:[-52, 99, 54], hideRe:/^right (humerus|radius|ulna|scaphoid|lunate|triquetral|pisiform|trapezi|capitate|hamate|.*metacarpal|.*phalanx)/i},
};
export function view(k) { const v = VIEWS[k]; if (!v) return; S.viewK = k; setCut(v.cut || 0); S.viewShift = null; S.viewHide = new Set(v.hide || []); if (v.hideRe) for (const q of S.parts) if (v.hideRe.test(q.n)) S.viewHide.add(q.id); applyLayers();
  // narrow (portrait phone) screens see less side to side: step the camera back so the same anatomy fits
  const p = S.sex === 'M' && v.pM ? v.pM : v.p, a = camera.aspect || 1.6, kd = a < 1.25 ? Math.min(1.75, Math.pow(1.25 / a, 0.75)) : 1;
  flyTo(v.t, p.map((x, i) => v.t[i] + (x - v.t[i]) * kd)); emit('view'); }

// ---------------- picking ----------------
function hookPick() {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]), dt = performance.now() - down[2]; down = null;
    if (moved > 8 || dt > 700) return;
    const r = el.getBoundingClientRect(); const m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(m, camera);
    const vis = o => { let x = o; while (x) { if (!x.visible) return false; x = x.parent; } return true; };
    const objs = []; root.traverse(o => { if (o.isMesh && o.userData.p && vis(o)) objs.push(o); });
    const hits = raycaster.intersectObjects(objs, false).filter(h => {
      for (const pl of CLIP) if (pl.distanceToPoint(h.point) < 0) return false;
      const own = h.object.material.clippingPlanes; if (own && own !== CLIP) for (const pl of own) if (pl.distanceToPoint(h.point) < 0) return false;
      const p = h.object.userData.p; if (p.c === 'skin' && S.layer.skin && S.byId.skin.mesh.material.opacity < 1) return false;   // see-through skin: pick what is under it
      if (p.c === 'broad' || p.c === 'tunica') return false;
      return true;
    });
    // prefer small, specific things when they are within a hair of a bigger surface
    let hit = hits.find(h => h.object.material !== GHOST) || hits[0];   // solid (focused) structures win over faint glass in front of them
    if (hit) { const near = hits.filter(h => h.distance < hit.distance + 0.6); hit = near.find(h => h.object.userData.line || h.object.userData.ovl) || hit; }
    if (!hit) { const sheets = raycaster.intersectObjects(objs.filter(o => ['broad', 'tunica'].includes(o.userData.p.c)), false)[0]; hit = sheets; }
    glowHit(hit?.object, hit?.object?.userData.p?.c === 'skin');
    emit('pick', hit ? {p:hit.object.userData.p, point:hit.point, obj:hit.object} : null);
  });
}
export function project(p) { const v = V3(p).project(camera); if (v.z > 1) return null; return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; }
let flashT = 0, flashObj = null;
export function highlight(obj) { flashObj = obj; flashT = performance.now(); }

// ---------------- frame loop ----------------
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); S.t += dt; U.uT.value = S.t;
  if (fly) { const k = clamp((performance.now() - fly.t0) / fly.ms, 0, 1), e = k * k * (3 - 2 * k); controls.target.lerpVectors(fly.a, fly.ta, e); camera.position.lerpVectors(fly.b, fly.pb, e); if (k >= 1) fly = null; }
  for (const o of S.ov) { const st = o.userData.stream; if (st) o.children.forEach((d, i) => { const u = (d.userData.ph + S.t * 0.35 * st.rate) % 1; d.position.copy(st.from).addScaledVector(st.dir, u * st.len); d.position.y -= u * u * st.len * 0.6; d.visible = u > 0.02; }); }
  if (flashObj) { const k = (performance.now() - flashT) / 1600; const on = k < 1 && Math.floor(k * 6) % 2 === 0; flashObj.traverse?.(x => { if (x.isMesh && x.material.emissive) x.material.emissive.setRGB(on ? 0.25 : 0, on ? 0.2 : 0, on ? 0.05 : 0); }); if (k >= 1) flashObj = null; }
  UOW.value = 0.11 * (1 + 0.3 * Math.sin(S.t * 4));
  controls.update();
  // fog band follows the zoom: starts just behind the target, fades over the depth of the body
  if (scene.fog) { const d = camera.position.distanceTo(controls.target); scene.fog.near = d + 6; scene.fog.far = d + 22 + d * 2.2; }
  emit('frame', dt);
  draw();
}
// ---------------- drawing: shadows and solid cut faces ----------------
// Opaque parts draw on layer 0, see-through ones (skin, membranes, focus ghosts) on layer 1. Without a cut it is one ordinary render.
// With a cut, the opaque scene is drawn first; then a stencil count of the parts' inside surfaces beyond the cut finds every pixel where
// the cut plane passes through solid tissue, and the plane's depth is written there, so see-through sheets that lie behind a cut organ
// are hidden by its cut face (before, they showed through and made organs look like hollow glass shells); then the see-through layer.
const STB = new THREE.MeshBasicMaterial({side:THREE.BackSide, colorWrite:false, depthWrite:false, depthTest:false, clippingPlanes:CLIP,
  stencilWrite:true, stencilFunc:THREE.AlwaysStencilFunc, stencilZPass:THREE.IncrementWrapStencilOp, stencilFail:THREE.IncrementWrapStencilOp, stencilZFail:THREE.IncrementWrapStencilOp});
const STF = STB.clone(); STF.side = THREE.FrontSide; STF.clippingPlanes = CLIP;
STF.stencilZPass = STF.stencilFail = STF.stencilZFail = THREE.DecrementWrapStencilOp;
const capScene = new THREE.Scene(), capQuad = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:true, depthTest:true,
  stencilWrite:true, stencilRef:0, stencilFunc:THREE.NotEqualStencilFunc, stencilZPass:THREE.ZeroStencilOp, stencilFail:THREE.ZeroStencilOp, stencilZFail:THREE.ZeroStencilOp}));
capScene.add(capQuad);
// The light stands still, so the shadow map (300 drawing steps) is made again only when a part has moved, changed or gone, and once more
// when the view has come to rest (the detailed shapes come in then). Before, a phone made it in every second picture, which made every
// second picture three times as long: the model turned unevenly.
let shSum = 0, shCam = 0, shAt = 0, shCalm = true;
function shadowDue() {
  let h = 0; const go = (o, v) => { v = v && o.visible; if (o.isMesh && v && o.castShadow) { const e = o.matrixWorld.elements, g = o.geometry, p = g.attributes.position; h = (h * 31 + g.id * 7 + (p ? p.version : 0)) % 1e9 + e[0] * 1.3 + e[5] * 1.7 + e[10] * 1.9 + e[12] * 2.3 + e[13] * 2.9 + e[14] * 3.1; } for (const c of o.children) go(c, v); }; go(root, true);
  const p = CLIP[0], c = camera.matrixWorld.elements, t = performance.now(); if (p) h += p.constant * 7 + p.normal.x * 11 + p.normal.y * 13 + p.normal.z * 17;
  const k = c[12] * 3 + c[13] * 5 + c[14] * 7; if (Math.abs(k - shCam) > 1e-3) { shCam = k; shAt = t; shCalm = false; }
  const due = Math.abs(h - shSum) > 1e-4 || !shCalm && t - shAt > 700; if (due) shSum = h; if (!shCalm && t - shAt > 700) shCalm = true; return due;
}
function draw() {
  let nTr = 0;
  root.traverse(o => { if (!o.isMesh) return; const m = o.material, tr = !!(m && m.transparent && m.opacity < 0.95);
    o.layers.set(tr ? 1 : 0); if (tr && o.visible) nTr++;
    if (shadowKey) { o.castShadow = !tr; o.receiveShadow = true; if (m && !m.clipShadows) { m.clipShadows = true; m.needsUpdate = true; } } });
  if (shadowKey) { renderer.shadowMap.autoUpdate = false; if (shadowDue()) renderer.shadowMap.needsUpdate = true; }
  const pl = CLIP[0];
  if (!pl) { camera.layers.enableAll(); renderer.render(scene, camera); return; }
  camera.layers.set(0); renderer.render(scene, camera);
  const bg = scene.background, ac = renderer.autoClear; scene.background = null; renderer.autoClear = false;
  scene.overrideMaterial = STB; renderer.render(scene, camera);
  scene.overrideMaterial = STF; renderer.render(scene, camera);
  scene.overrideMaterial = null;
  capQuad.position.copy(pl.normal).multiplyScalar(-pl.constant); capQuad.lookAt(capQuad.position.clone().add(pl.normal)); capQuad.updateMatrixWorld();
  renderer.render(capScene, camera);
  renderer.clearStencil();
  if (nTr) { camera.layers.set(1); renderer.render(scene, camera); }
  camera.layers.enableAll(); scene.background = bg; renderer.autoClear = ac;
}
