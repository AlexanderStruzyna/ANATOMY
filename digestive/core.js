// Core viewer for the digestive simulator: loads the BodyParts3D body and gut (gi.bin), draws the parts the dataset lacks
// (mouth and salivary glands, pharynx, bile ducts, portal and hepatic veins, gut arteries, sphincters, omentum, ligaments),
// and shows disease on them: dilated or narrowed bowel, inflamed, ischaemic or bleeding segments, a cirrhotic or fatty
// liver, pancreatitis, stones, ulcers, varices, ascites, free air and the tubes and devices used to treat them.
import {closer} from '../fitview.js?v=1';
import {ghostMaterial} from '../ghostglass.js?v=1';
import * as THREE from './three.module.min.js';
import * as H3 from '../heart3d.js?v=4';
import * as VK from '../vesselkit.js?v=1';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const RGEO = new Map();
function regionGeo(g, part, rid) {   // only the faces of one gut region (e.g. sigmoid colon), sharing the organ's buffers
  const key = g.uuid + ':' + rid; if (RGEO.has(key)) return RGEO.get(key);
  const ix = g.index ? g.index.array : null, n = ix ? ix.length : g.attributes.position.count, out = [];
  for (let i = 0; i < n; i += 3) { const a = ix ? ix[i] : i; if (part.attr[a * part.a] === rid) out.push(a, ix ? ix[i + 1] : i + 1, ix ? ix[i + 2] : i + 2); }
  const s = new THREE.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(out); s.boundingSphere = g.boundingSphere;
  RGEO.set(key, s); return s;
}
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=926';
export {THREE};

export const S = {hidden:new Set(), parts:[], meta:null, lm:{}, regions:[], layer:{}, listeners:{}, see:2, t:0, peri:0.6, fx:[], org:{}, hl:[], drawn:[], lesions:[], dev:{}, labels:[], segMode:false, cut:null};
export const LAYERS = [
  {id:'skin', name:'Skin', on:false},
  {id:'bone', name:'Skeleton', on:true},
  {id:'wall', name:'Abdominal wall and pelvic floor muscles', on:false},
  {id:'mouth', name:'Mouth, teeth, salivary glands, pharynx', on:true},
  {id:'gut', name:'Gut tube (esophagus to anus)', on:true},
  {id:'liver', name:'Liver, gallbladder, bile ducts', on:true},
  {id:'panc', name:'Pancreas and spleen', on:true},
  {id:'art', name:'Arteries', on:true},
  {id:'portal', name:'Portal venous system', on:true},
  {id:'vein', name:'IVC and hepatic veins', on:true},
  {id:'perit', name:'Peritoneum: omentum and ligaments', on:false},
  {id:'kid', name:'Kidneys, adrenals, bladder', on:true},
  {id:'chest', name:'Diaphragm, heart and lungs', on:true},
];
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
export const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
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
export const GU = {uT:{value:0}, uPeri:{value:1}, uFx:{value:Array.from({length:8}, () => new THREE.Vector4(0, 0, 0, 0))}, uHL:{value:new THREE.Vector4(-9, -9, -9, -9)}, uHL2:{value:new THREE.Vector4(-9, -9, -9, -9)}, uOW:{value:0.15}, uJaund:{value:0}, uBol:{value:new THREE.Vector4(0, 0, 0, 0)}};
// organ shader. kind: gut (has aU, effects by gut position), liver, panc, gb, plain. Each material has its own uniforms (u).
function organMat(color, kind, extra = {}) {
  const u = {uA:{value:0}, uB:{value:0}, uC:{value:0}, uD:{value:0}, uE:{value:0}, uSc:{value:1}, uCen:{value:new THREE.Vector3()}};
  const m = new THREE.MeshPhysicalMaterial({color, vertexColors:kind !== 'plain', roughness:0.42, clearcoat:0.55, clearcoatRoughness:0.35, sheen:0.25, sheenColor:new THREE.Color(0xffd8d0), side:THREE.DoubleSide, transparent:true, opacity:1, ...extra});
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, GU, u);
    const gut = kind === 'gut';
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aR; ${gut ? 'attribute float aU;' : ''} varying float vR, vU, vP; varying vec3 vW, vO; uniform float uT,uPeri,uSc; uniform vec3 uCen; uniform vec4 uFx[8];`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vR = aR; vO = position; vP = 0.0; ${gut ? `vU = aU; float dil = 0.0;
for (int i=0;i<8;i++){ vec4 f=uFx[i]; if (f.z<0.5) continue; float w = smoothstep(f.x-0.006,f.x+0.006,aU)*(1.0-smoothstep(f.y-0.006,f.y+0.006,aU));
  if (abs(f.z-1.0)<0.1) dil += w*f.w; if (abs(f.z-6.0)<0.1) dil -= w*f.w*0.5; if (abs(f.z-2.0)<0.1) dil += w*f.w*0.18; }
// peristalsis: rings of contraction (squeeze) travel down the tube with relaxation just ahead of them (the law of the intestine)
float pa = min(uPeri, 1.4); float ph = fract(aU*60.0 - uT*0.5*max(0.3, uPeri)); float sq = exp(-pow((ph-0.5)/0.13, 2.0)); float rl = exp(-pow((ph-0.22)/0.12, 2.0));
vP = sq*smoothstep(0.8,1.0,uPeri)*step(0.02,aU); dil += pa*(-0.3*sq + 0.12*rl)*step(0.02,aU);
transformed += normal*dil;` : 'vU = 0.0;'}
transformed = uCen + (transformed - uCen)*uSc;`)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vR, vU, vP; varying vec3 vW, vO; uniform float uT, uA, uB, uC, uD, uE; uniform vec4 uFx[8]; uniform vec4 uHL; uniform vec4 uHL2; uniform vec4 uBol;` + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
float n = fbm(vO*2.6); vec3 c = diffuseColor.rgb;
${{
  gut:`c *= 0.86 + 0.24*n;
// serosal vessels: arteries (bright red) and veins (darker, bluish) running round the bowel from the mesentery (vasa recta)
#ifndef R3D_TONE                                       // real3d.js draws them as branching trees around the tube
float vas = smoothstep(0.9,0.985,1.0-abs(fbm(vO*1.7+2.0)*2.0-1.0)); c = mix(c, vec3(0.72,0.16,0.16), vas*0.55);
float ven = smoothstep(0.92,0.99,1.0-abs(fbm(vO*1.3+7.3)*2.0-1.0)); c = mix(c, vec3(0.34,0.16,0.3), ven*0.4);
#endif
// colon: yellow fat tags (appendices epiploicae) and a greyer serosa; small bowel: pinker, glistening
float colz = smoothstep(0.66,0.68,vU)*(1.0-smoothstep(0.955,0.97,vU));
#ifdef R3D_TONE
// the three taeniae: bands of lengthwise muscle that shorten the colon into its pouches. The angle is counted from the front
float tan3 = abs(mod(atan(vR3dP.x, vR3dP.z) + 1.0472, 2.0944) - 1.0472), taen = smoothstep(0.26, 0.10, tan3)*colz;
c = mix(c, c*vec3(0.92,0.80,0.72), colz); c = mix(c, vec3(0.80,0.62,0.54), taen*0.45);
#else
float fatT = smoothstep(0.62,0.72,vn(vO*vec3(2.2,2.2,2.2)+3.1)); c = mix(c, vec3(0.93,0.78,0.42)*(0.9+0.2*n), colz*fatT*0.75);
#endif
float sbz = smoothstep(0.24,0.26,vU)*(1.0-smoothstep(0.655,0.67,vU)); c = mix(c, c*vec3(1.04,0.9,0.9), sbz*0.6);
for (int i=0;i<8;i++){ vec4 f=uFx[i]; if (f.z<0.5) continue; float w = smoothstep(f.x-0.006,f.x+0.006,vU)*(1.0-smoothstep(f.y-0.006,f.y+0.006,vU))*f.w;
  if (abs(f.z-1.0)<0.1) c = mix(c, c*vec3(1.08,0.92,0.92), clamp(w,0.0,1.0)*0.5);
  if (abs(f.z-2.0)<0.1) c = mix(c, vec3(0.86,0.2,0.17)*(0.8+0.4*n), clamp(w*1.2,0.0,1.0)*0.85);
  if (abs(f.z-3.0)<0.1) c = mix(c, mix(vec3(0.33,0.07,0.17), vec3(0.1,0.11,0.06), smoothstep(0.6,1.0,f.w))*(0.8+0.4*n), clamp(w*1.3,0.0,1.0)*0.95);
  if (abs(f.z-4.0)<0.1) c = mix(c, vec3(0.42,0.04,0.05), clamp(w,0.0,1.0)*0.7);
  if (abs(f.z-5.0)<0.1) { float k = smoothstep(0.45,0.7,fbm(vO*4.0)); c = mix(c, vec3(0.9,0.84,0.72), clamp(w,0.0,1.0)*k); }
  if (abs(f.z-7.0)<0.1) c = mix(c, vec3(0.13,0.08,0.07), clamp(w,0.0,1.0)*0.75);
  if (abs(f.z-8.0)<0.1) c = mix(c, vec3(0.55,0.75,0.95), clamp(w,0.0,1.0)*0.55); }
if (!gl_FrontFacing) { float rug = smoothstep(0.35,0.65,vn(vO*vec3(3.0,9.0,3.0))); c = mix(vec3(0.78,0.32,0.3), vec3(0.6,0.2,0.2), rug)*(0.85+0.2*n); }`,
  liver:`c *= 0.84 + 0.26*n;
float lob = vn(vO*5.5); c *= 0.94 + 0.1*lob;
float nod = smoothstep(0.3,0.7,vn(vO*3.2)); c = mix(c, mix(vec3(0.62,0.42,0.18), vec3(0.42,0.24,0.12), nod), uC*0.8);
c = mix(c, vec3(0.86,0.68,0.36)*(0.9+0.2*n), uD*0.78);
float pt = smoothstep(0.55,0.75,fbm(vO*1.6)); c = mix(c, mix(vec3(0.78,0.62,0.45), vec3(0.3,0.06,0.06), pt), uB*0.8);
float nut = smoothstep(0.5,0.62,vn(vO*7.0)); c = mix(c, mix(vec3(0.75,0.55,0.35), vec3(0.32,0.05,0.07), nut), uE*0.7);
if (!gl_FrontFacing) c *= 0.7;`,
  panc:`c = mix(c, vec3(0.88,0.72,0.5), 0.2); float lb = smoothstep(0.3,0.7,vn(vO*9.0)); c *= 0.8 + 0.32*lb;
c = mix(c, vec3(0.86,0.36,0.26)*(0.8+0.3*lb), uA*0.8);
float nk = smoothstep(0.45,0.7,fbm(vO*2.2)); c = mix(c, vec3(0.16,0.1,0.07), uB*nk);
c = mix(c, vec3(0.92,0.9,0.82), uC*smoothstep(0.5,0.7,vn(vO*3.0)));`,
  gb:`c = mix(c, vec3(0.46,0.56,0.4), 0.6); c *= 0.85 + 0.25*n; c = mix(c, vec3(0.7,0.17,0.14)*(0.85+0.3*n), uA*0.9); c = mix(c, vec3(0.12,0.16,0.08), uB*0.7);`,
  plain:`c *= 0.86 + 0.24*n; c = mix(c, vec3(0.86,0.2,0.18), uA*0.7); c = mix(c, vec3(0.2,0.06,0.12), uB*0.8);`,
}[kind]}
c = mix(c, vec3(0.42,0.07,0.09), clamp(vP*1.7,0.0,1.0)*0.85);
float hl = 0.0; for (int i=0;i<4;i++) { if (abs(vR-uHL[i])<0.5) hl = 1.0; if (abs(vR-uHL2[i])<0.5) hl = 1.0; }
c = mix(c, vec3(0.2,0.85,1.0), hl*(0.16+0.1*sin(uT*4.0)));
// Follow a meal: only the stretch of wall round the bolus glows (warm), so the light sits exactly where the food is
if (uBol.w > 0.0) { float bd = 1.0 - smoothstep(uBol.w*0.35, uBol.w, distance(vW, uBol.xyz)); c = mix(c, vec3(1.0,0.78,0.35), bd*0.55); }
diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 dn = vec3(fbm(vO*6.0+1.3), fbm(vO*6.0+7.1), fbm(vO*6.0+3.7)) - 0.5; 
#ifdef R3D_TONE                                        // the surface itself comes from real3d.js
dn *= ${kind === 'liver' ? '(0.04+uC*0.9)/(0.22+uC*0.9)' : '0.25'};
#endif
normal = normalize(normal + dn*${kind === 'liver' ? '(0.22+uC*0.9)' : kind === 'panc' ? '0.55' : '0.3'});`);
  };
  m.customProgramCacheKey = () => 'gi-' + kind;
  return m;
}
function plainMat(kind, mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, GU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform float uJaund;' + NOISE)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + ({
        skin:'\n#ifdef R3D_TONE\nfloat n=0.5;\n#else\nfloat n=fbm(vO*2.2);\n#endif\ndiffuseColor.rgb*=0.93+0.1*n; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93,0.78,0.3), uJaund*0.55);',
        eye:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95,0.85,0.3), uJaund*0.8);',
        bone:'float g=fbm(vO*4.0); diffuseColor.rgb*=0.9+0.14*g;',
        muscle:'float s = 0.85+0.25*vn(vO*vec3(14.0,2.0,14.0)); diffuseColor.rgb*=s;'}[kind] || ''));
  };
  mat.customProgramCacheKey = () => 'gp-' + kind;
  return mat;
}
// the heart of the heart simulator (heart3d.js): fat in the grooves, coronary vessels sunk into it, squeezing and twisting with the pulse
const HEART = [2, 123.7, 12.2], BEAT = {value:0}; let beatAt = 0;
function heartMat() {
  const m = new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:0.5, clearcoat:0.5, clearcoatRoughness:0.3});
  m.onBeforeCompile = sh => { sh.uniforms.uBeat = BEAT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uBeat;'); H3.wear(sh, {at:HEART, beat:'uBeat', cut:true}); };
  m.customProgramCacheKey = () => 'gi-h3'; return m;
}
export function heartBeat(dt, hr) { beatAt = (beatAt + dt * hr / 60) % 1; BEAT.value = hr > 5 ? H3.pulse(beatAt, hr) : 0; }
export const MAT = {};
function mats() {
  MAT.skin = plainMat('skin', new THREE.MeshPhysicalMaterial({color:0xd9a88c, roughness:0.62, sheen:0.4, sheenColor:new THREE.Color(0xffd0c0), transparent:true, opacity:1}));
  MAT.eye = plainMat('eye', new THREE.MeshPhysicalMaterial({color:0xf4f1ea, roughness:0.15, clearcoat:1}));
  MAT.bone = plainMat('bone', new THREE.MeshStandardMaterial({color:0xe3d8c0, roughness:0.68, transparent:true, opacity:0.4, depthWrite:false}));
  MAT.tooth = new THREE.MeshPhysicalMaterial({color:0xf3ecd8, roughness:0.25, clearcoat:0.9});
  MAT.cart = new THREE.MeshStandardMaterial({color:0xb5c2bc, roughness:0.45, transparent:true, opacity:0.45, depthWrite:false});
  MAT.wall = plainMat('muscle', new THREE.MeshPhysicalMaterial({color:0xa8453c, roughness:0.55, sheen:0.3, transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide}));
  MAT.floor = plainMat('muscle', new THREE.MeshPhysicalMaterial({color:0xb0483e, roughness:0.55, transparent:true, opacity:0.85}));
  MAT.mouthm = plainMat('muscle', new THREE.MeshPhysicalMaterial({color:0xa8453c, roughness:0.55, transparent:true, opacity:0.5, depthWrite:false}));
  MAT.diaph = plainMat('muscle', new THREE.MeshPhysicalMaterial({color:0xb4574a, roughness:0.5, transparent:true, opacity:0.28, depthWrite:false, side:THREE.DoubleSide}));
  MAT.gut = organMat(0xffffff, 'gut', {sheen:0.12, clearcoat:0.7, clearcoatRoughness:0.25});
  MAT.liver = organMat(0xffffff, 'liver', {roughness:0.35, clearcoat:0.8});
  MAT.gb = organMat(0xffffff, 'gb', {roughness:0.3, clearcoat:0.9});
  MAT.panc = organMat(0xffffff, 'panc', {roughness:0.6, clearcoat:0.2});
  MAT.spleen = organMat(0x6d2a45, 'plain', {roughness:0.4, clearcoat:0.7});
  MAT.kid = organMat(0x8a3a2c, 'plain'); MAT.adr = organMat(0xd8a24a, 'plain'); MAT.blad = organMat(0xd8b0a0, 'plain', {opacity:0.8});
  MAT.heart = heartMat();
  MAT.lung = new THREE.MeshPhysicalMaterial({color:0xc67c7c, roughness:0.6, transparent:true, opacity:0.18, depthWrite:false, side:THREE.DoubleSide});
  MAT.art = new THREE.MeshPhysicalMaterial({color:0xb0201a, roughness:0.32, clearcoat:0.7});
  MAT.vein = new THREE.MeshPhysicalMaterial({color:0x3c4f9c, roughness:0.35, clearcoat:0.6});
  MAT.pa = new THREE.MeshPhysicalMaterial({color:0x4f4a96, roughness:0.35, clearcoat:0.6});     // pulmonary trunk and arteries: blue blood
  MAT.pv = new THREE.MeshPhysicalMaterial({color:0xb04a46, roughness:0.35, clearcoat:0.6});     // pulmonary veins: red blood
  MAT.portal = new THREE.MeshPhysicalMaterial({color:0x7d4a96, roughness:0.35, clearcoat:0.6});
  MAT.bile = new THREE.MeshPhysicalMaterial({color:0x6fa23a, roughness:0.35, clearcoat:0.7});
  MAT.pduct = new THREE.MeshPhysicalMaterial({color:0xf2d27a, roughness:0.35, clearcoat:0.6});
  MAT.gland = organMat(0xdcaa90, 'panc', {roughness:0.5, clearcoat:0.2, vertexColors:false});   // these shapes carry no colors per point: with the flag on they drew black
  MAT.tongue = organMat(0xc8605a, 'plain', {roughness:0.6});
  MAT.phar = organMat(0xc77a70, 'plain', {opacity:0.75});
  MAT.sph = new THREE.MeshPhysicalMaterial({color:0xff9a60, roughness:0.4, clearcoat:0.5, emissive:0x401000});
  MAT.omen = plainMat('', new THREE.MeshPhysicalMaterial({color:0xf0d27a, roughness:0.6, transparent:true, opacity:0.55, side:THREE.DoubleSide, depthWrite:false}));
  MAT.lig = new THREE.MeshPhysicalMaterial({color:0xf2e6c8, roughness:0.6, transparent:true, opacity:0.7, side:THREE.DoubleSide});
  MAT.perit = new THREE.MeshPhysicalMaterial({color:0x9fd4ff, roughness:0.05, transmission:0, transparent:true, opacity:0.28, depthWrite:false, side:THREE.DoubleSide, clearcoat:1});
  MAT.stone = new THREE.MeshStandardMaterial({color:0xb8913a, roughness:0.85});
  MAT.mass = organMat(0xe8dcc0, 'plain', {roughness:0.7});
  MAT.pus = new THREE.MeshPhysicalMaterial({color:0xc9c26a, roughness:0.4, transparent:true, opacity:0.9});
  MAT.fluid = new THREE.MeshPhysicalMaterial({color:0xd9b46a, roughness:0.1, transparent:true, opacity:0.45, depthWrite:false});
  MAT.blood = new THREE.MeshPhysicalMaterial({color:0x7a0a0a, roughness:0.2, clearcoat:0.9, transparent:true, opacity:0.85});
  MAT.clot = new THREE.MeshStandardMaterial({color:0x3a0608, roughness:0.8});
  MAT.air = new THREE.MeshPhysicalMaterial({color:0xeaf6ff, roughness:0.05, transparent:true, opacity:0.4, depthWrite:false});
  MAT.varix = new THREE.MeshPhysicalMaterial({color:0x4a3ab0, roughness:0.25, clearcoat:1});
  MAT.ulcer = new THREE.MeshStandardMaterial({color:0xf4f0e0, roughness:0.9, polygonOffset:true, polygonOffsetFactor:-2});
  MAT.dev = new THREE.MeshPhysicalMaterial({color:0xf1f4f6, roughness:0.3, clearcoat:0.8, transparent:true, opacity:0.92});
  MAT.devY = new THREE.MeshPhysicalMaterial({color:0xffd24a, roughness:0.35, clearcoat:0.6});
  MAT.devB = new THREE.MeshPhysicalMaterial({color:0x58b7ff, roughness:0.35, clearcoat:0.6, transparent:true, opacity:0.8});
  MAT.metal = new THREE.MeshStandardMaterial({color:0xc9d1d8, metalness:0.9, roughness:0.25, wireframe:true});
  MAT.bolus = new THREE.MeshPhysicalMaterial({color:0xf2c36a, roughness:0.4, emissive:0x553300});
  for (const k of ['art', 'vein', 'portal', 'bile', 'pduct']) MAT[k].userData.base = MAT[k].color.getHex();
}
// gut, liver and pancreas colours by region (real colours; Couinaud segments get their own colours in segment mode)
const RCOL = {eso:[0.80, 0.50, 0.44], sto:[0.86, 0.55, 0.50], duo:[0.88, 0.62, 0.47], jej:[0.9, 0.55, 0.52], ile:[0.88, 0.57, 0.53], col:[0.82, 0.63, 0.54], rec:[0.82, 0.56, 0.49], app:[0.86, 0.58, 0.52],
  liv:[0.46, 0.13, 0.1], gb:[0.28, 0.42, 0.18], pan:[0.9, 0.74, 0.52]};
const SEGCOL = [[0, 0, 0], [0.95, 0.45, 0.25], [0.2, 0.6, 0.95], [0.4, 0.85, 0.95], [0.95, 0.8, 0.25], [0.5, 0.85, 0.35], [0.85, 0.4, 0.85], [0.95, 0.35, 0.45], [0.35, 0.45, 0.9]];

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=926').then(m => m.tune(renderer)).catch(() => {}); renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.3, 2000); camera.position.set(0, 104, 95);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 104, 12); controls.enableDamping = true; controls.dampingFactor = 0.09;
  H3.ready(THREE, renderer);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 3; controls.maxDistance = 600; controls.zoomToCursor = true;
  const es = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 32, 16), cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 50, c = 0.06 + 0.32 * Math.max(0, y) ** 1.5; cols.push(c * 1.02, c, c * 0.97); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true})));
  for (const [x, y, z, w, h, k] of [[0, 30, 30, 40, 14, 2.2], [-38, 12, -10, 10, 30, 1.1], [36, 8, 12, 12, 26, 0.9]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(k, k * 0.97, k * 0.92), side:THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b);
  }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bg = bc.getContext('2d'), gr = bg.createRadialGradient(128, 110, 10, 128, 128, 190);
  gr.addColorStop(0, '#1d2731'); gr.addColorStop(0.55, '#10161d'); gr.addColorStop(1, '#06080b'); bg.fillStyle = gr; bg.fillRect(0, 0, 256, 256);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 0.75));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.6); key.position.set(80, 160, 200); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 0.9); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 0.7); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  root = new THREE.Group(); scene.add(root);
  mats();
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
  const [meta, vkt] = await Promise.all([fetch('meta.json?v=5').then(r => r.json()), VK.tree('../vascular/')]); VKT = vkt; S.meta = meta; S.lm = meta.lm; S.regions = meta.regions;
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=926')).unpackMesh('gi.mpk?v=8', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('gi.bin?v=5'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // the same pack as text, for hosts that cannot serve .mpk or .bin files
      onProgress(0.2); const b64 = (await import('./gibin.js?v=4')).default; onProgress(0.6);
      buf = await (await import('./meshpack.js?v=926')).unpackMesh(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
      if (!buf) throw new Error('this browser is too old to unpack the model (needs Safari 16.4+, Chrome 80+)');
    }
    const total = res && +res.headers.get('content-length') || 3600000;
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
  if (VKT) S.parts = S.parts.filter(p => !VTREE.hide.has(p.id));     // the model's stubs of the celiac, hepatic, gastric, splenic and mesenteric vessels: the tree draws them whole
  computeAU(); splitSmallBowel(); buildBody(); buildDrawn(); regionCentres(); onProgress(1);
  applyLayers(); emit('loaded');
}
const LAYER_OF = {skin:'skin', eye:'mouth', bone:'bone', cart:'bone', tooth:'mouth', mouthm:'mouth', wall:'wall', floor:'wall', diaph:'chest', heart:'chest', lung:'chest', pa:'chest', pv:'chest', gut:'gut', liver:'liver', gb:'liver',
  panc:'panc', pduct:'panc', spleen:'panc', kid:'kid', adr:'kid', blad:'kid', art:'art', vein:'vein', portal:'portal', perit:'perit'};
function buildBody() {
  for (const p of S.parts) {
    const g = p.geo; let mat = MAT[p.c] || MAT.bone;
    if (p.a && ['gut', 'liver', 'gb', 'panc'].includes(p.c)) {
      const n = p.v, aR = new Float32Array(n), col = new Float32Array(n * 3), base = RCOL[p.org] || [0.8, 0.6, 0.5];
      for (let i = 0; i < n; i++) { aR[i] = p.attr[i * p.a]; col.set(base, i * 3); }
      g.setAttribute('aR', new THREE.BufferAttribute(aR, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      if (p.c === 'gut') { let aU = p.aU; if (!aU) { aU = new Float32Array(n); for (let i = 0; i < n; i++) aU[i] = p.attr[i * p.a + 1] / 255; } g.setAttribute('aU', new THREE.BufferAttribute(aU, 1)); }
      if (p.c === 'liver') { p.seg = new Uint8Array(n); for (let i = 0; i < n; i++) p.seg[i] = p.attr[i * p.a + 1]; }
    } else if (['spleen', 'kid', 'adr', 'blad', 'tongue'].includes(p.c)) { g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(p.v).fill(-5), 1)); }
    if (p.c === 'pduct') mat = MAT.pduct;
    if (p.c === 'perit') { mat = MAT.perit; }
    const m = new THREE.Mesh(g, mat); m.userData.part = p; p.mesh = m; p.layer = LAYER_OF[p.c] || 'bone';
    if (p.c === 'perit') { m.visible = false; m.renderOrder = 5; }
    if (['lung', 'bone', 'cart', 'wall', 'diaph', 'mouthm'].includes(p.c)) m.renderOrder = 3;
    root.add(m); S.org[p.org || p.id] = p;
    if (p.c === 'skin') S.skin = p;
  }
  // centres for organ swelling or shrinking
  for (const k of ['liv', 'spl', 'pan', 'gb']) { const p = S.org[k]; if (p) { const c = new THREE.Vector3(); p.geo.boundingBox.getCenter(c); const src = p.mesh.material; p.mesh.material = src.clone(); p.mesh.material.userData.u = cloneU(p.mesh.material, c, src); } }
}
function cloneU(mat, cen, src) {   // a cloned material needs its own uniform objects and the same shader hook
  // (clone() does not copy onBeforeCompile or customProgramCacheKey, so take them from the source material)
  const u = {uA:{value:0}, uB:{value:0}, uC:{value:0}, uD:{value:0}, uE:{value:0}, uSc:{value:1}, uCen:{value:cen}};
  const hook = src.onBeforeCompile; mat.onBeforeCompile = sh => { hook(sh); Object.assign(sh.uniforms, u); };
  mat.customProgramCacheKey = src.customProgramCacheKey; return u;
}
export function orgU(k) { return (S.org[k]?.mesh.userData.matF || S.org[k]?.mesh.material)?.userData.u; }

// the jejunum and ileum are long: split each into proximal, mid and distal thirds along the gut so they can be picked,
// highlighted and explained separately. The original names still work as groups.
export const RGROUP = {Jejunum:['Proximal jejunum', 'Mid jejunum', 'Distal jejunum'], Ileum:['Proximal ileum', 'Mid ileum', 'Distal ileum']};
function splitSmallBowel() {
  for (const [grp, subs] of Object.entries(RGROUP)) {
    const gi = S.regions.indexOf(grp); if (gi < 0) continue;
    const ids = subs.map(n => { let i = S.regions.indexOf(n); if (i < 0) { S.regions.push(n); i = S.regions.length - 1; } return i; });
    let lo = 1e9, hi = -1e9; const uOf = (p, i) => p.aU ? p.aU[i] : p.attr[i * p.a + 1] / 255;
    for (const p of S.parts) if (p.c === 'gut' && p.attr) for (let i = 0; i < p.v; i++) if (p.attr[i * p.a] === gi) { const u = uOf(p, i); lo = Math.min(lo, u); hi = Math.max(hi, u); }
    if (hi <= lo) continue;
    for (const p of S.parts) if (p.c === 'gut' && p.attr) for (let i = 0; i < p.v; i++) if (p.attr[i * p.a] === gi) { const k = Math.min(2, Math.floor((uOf(p, i) - lo) / (hi - lo + 1e-6) * 3)); p.attr[i * p.a] = ids[k]; }
  }
}
// smooth gut position: the packed model stores the position along the gut (aU) in 256 steps, so each small-bowel step is a
// 4 to 6 cm chunk and peristalsis rings, disease stretches and the meal glow jumped in blocks. Re-measure it per vertex from
// centre lines traced through the real tube (meta lm.cl_*: one polyline per separate piece of the model), keeping each organ's range.
function computeAU() {
  const L = S.lm, LINES = {eso:L.cl_eso && [L.cl_eso], jej:L.cl_jej, ile:L.cl_ile};
  for (const p of S.parts) {
    const lines = p.c === 'gut' && p.attr && LINES[p.org]; if (!lines) continue;
    const n = p.v, pos = p.geo.attributes.position.array, idx = p.geo.index.array;
    let ulo = 1e9, uhi = -1e9; for (let i = 0; i < n; i++) { const u = p.attr[i * p.a + 1] / 255; ulo = Math.min(ulo, u); uhi = Math.max(uhi, u); }
    // pieces of the mesh (union-find over triangles)
    const par = new Int32Array(n).map((_, i) => i), find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]), b = find(idx[t + 1]), c = find(idx[t + 2]); par[b] = a; par[find(c)] = a; }
    const cen = new Map(); for (let i = 0; i < n; i++) { const r = find(i), e = cen.get(r) || [0, 0, 0, 0]; e[0] += pos[i * 3]; e[1] += pos[i * 3 + 1]; e[2] += pos[i * 3 + 2]; e[3]++; cen.set(r, e); }
    // arc length along the chained lines (gaps between pieces do not count)
    const cum = []; let tot = 0;
    for (const ln of lines) { const c = [tot]; for (let j = 1; j < ln.length; j++) { tot += Math.hypot(ln[j][0] - ln[j - 1][0], ln[j][1] - ln[j - 1][1], ln[j][2] - ln[j - 1][2]); c.push(tot); } cum.push(c); }
    const mid = lines.map(ln => { const m = [0, 0, 0]; for (const q of ln) { m[0] += q[0]; m[1] += q[1]; m[2] += q[2]; } return m.map(x => x / ln.length); });
    const lineOf = new Map(); for (const [r, e] of cen) { const c = [e[0] / e[3], e[1] / e[3], e[2] / e[3]]; let bi = 0, bd = 1e9; mid.forEach((m, k) => { const d = (m[0] - c[0]) ** 2 + (m[1] - c[1]) ** 2 + (m[2] - c[2]) ** 2; if (d < bd) { bd = d; bi = k; } }); lineOf.set(r, bi); }
    const aU = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const k = lineOf.get(find(i)), ln = lines[k], c = cum[k], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let best = 0, bd = 1e9;
      for (let j = 0; j < ln.length - 1; j++) {   // nearest point on each little segment of the line
        const a = ln[j], b = ln[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dx * dx + dy * dy + dz * dz || 1e-6;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l2)), ex = a[0] + dx * t - x, ey = a[1] + dy * t - y, ez = a[2] + dz * t - z, d = ex * ex + ey * ey + ez * ez;
        if (d < bd) { bd = d; best = c[j] + (c[j + 1] - c[j]) * t; }
      }
      aU[i] = ulo + (uhi - ulo) * best / (tot || 1);
    }
    p.aU = aU;
  }
}
function regionCentres() {   // centre and size of every gut, liver and pancreas region, for the best view
  const acc = {};
  for (const p of S.parts) if (p.attr && ['gut', 'liver', 'gb', 'panc'].includes(p.c)) {
    const pos = p.geo.attributes.position;
    for (let i = 0; i < p.v; i++) { const r = p.attr[i * p.a], a = acc[r] ||= {n:0, s:[0, 0, 0], lo:[1e9, 1e9, 1e9], hi:[-1e9, -1e9, -1e9]}; a.n++;
      for (let k = 0; k < 3; k++) { const x = pos.array[i * 3 + k]; a.s[k] += x; a.lo[k] = Math.min(a.lo[k], x); a.hi[k] = Math.max(a.hi[k], x); } }
  }
  S.rc = {}; for (const [r, a] of Object.entries(acc)) S.rc[S.regions[r]] = {c:a.s.map(x => x / a.n), lo:a.lo, hi:a.hi};
  for (const [grp, subs] of Object.entries(RGROUP)) { const rs = subs.map(n => S.rc[n]).filter(Boolean); if (!rs.length) continue;
    S.rc[grp] = {c:[0, 1, 2].map(k => rs.reduce((t, r) => t + r.c[k], 0) / rs.length), lo:[0, 1, 2].map(k => Math.min(...rs.map(r => r.lo[k]))), hi:[0, 1, 2].map(k => Math.max(...rs.map(r => r.hi[k])))}; }
}
export function boxOf(obj) { const b = new THREE.Box3().setFromObject(obj); return {lo:b.min.toArray(), hi:b.max.toArray(), c:b.getCenter(new THREE.Vector3()).toArray()}; }
export function drawnByKey(key) { return D.filter(m => m.userData.key === key); }

// ---------------- the vessels of the gut: the tree of the vessels simulator (vesselkit.js) ----------------
// what each vessel of the tree is called here: the cases, the "what feeds what" list (TRUNK) and the labels know these names
let VKT = null;
const VNAME = {celiac:'Celiac trunk', cha:'Common hepatic artery', pha:'Proper hepatic artery', rha:'Right hepatic artery', lha:'Left hepatic artery', cyst:'Cystic artery', gda:'Gastroduodenal artery',
  rgea:'Gastroepiploic arcade (right and left)', lgea:'Gastroepiploic arcade (right and left)', lga:'Left gastric artery', lga2:'Lesser curvature arcade (left and right gastric)', rgast:'Lesser curvature arcade (left and right gastric)',
  sgas:'Short gastric arteries', spa:'Splenic artery', spda:'Superior pancreaticoduodenal arteries', dpan:'Dorsal and great pancreatic arteries', sma:'Superior mesenteric artery', sma2:'Superior mesenteric artery',
  ipda:'Inferior pancreaticoduodenal artery', mcol:'Middle colic artery', rcol:'Right colic artery', icol:'Ileocolic artery', appa:'Appendicular artery', jeja0:'Jejunal arteries', jeja1:'Jejunal arteries', jeja2:'Jejunal arteries', jeja3:'Jejunal arteries',
  ilea0:'Ileal arteries', ilea1:'Ileal arteries', ilea2:'Ileal arteries', ima:'Inferior mesenteric artery', lcol:'Left colic artery', sigma:'Sigmoid arteries', sra:'Superior rectal artery',
  portal:'Portal vein', rpv:'Right portal vein', lpv:'Left portal vein', smv:'Superior mesenteric vein', smv2:'Superior mesenteric vein', ileocv:'Ileocolic vein', mcv_col:'Middle colic vein', splv:'Splenic vein', imv:'Inferior mesenteric vein',
  cca_R:'Right common carotid artery', cca_L:'Left common carotid artery', sub_R:'Right subclavian artery', sub_L:'Left subclavian artery', ij_R:'Right internal jugular vein', ij_L:'Left internal jugular vein',
  srv:'Superior rectal vein', lgv:'Left gastric (coronary) vein', rgv:'Right gastric vein', lgev:'Left gastroepiploic vein', rgev:'Right gastroepiploic vein', sgv:'Short gastric veins', rhv:'Right hepatic vein', mhv:'Middle hepatic vein', lhv:'Left hepatic vein'};
// ghosts: the model's own aorta and vena cava place the roots; hidden: the model's stubs of the vessels the tree draws whole
const VTREE = {draw:[...Object.keys(VNAME).filter(k => !/^(jeja|ilea)\d/.test(k)), 'cca_R', 'cca_L', 'sub_R', 'sub_L', 'ij_R', 'ij_L'], ghosts:['desc', 'ivc', 'asc', 'arch', 'bct', 'svc', 'bcv_R', 'bcv_L'], hide:new Set(['FMA50737', 'FMA14771', 'FMA14768', 'FMA14773', 'FMA14749', 'FMA14750', 'FMA14331', 'FMA14332'])};
// the arteries of the small bowel like real ones: from the superior mesenteric artery a feeding artery to every second loop; at the loop it forks into an
// arcade that runs along the mesenteric border of the loop and sends straight vessels (vasa recta) into the wall; a vein runs back beside every feeding artery
function bowelArcades(L) {
  const own = [], A = VKT.sma2, Vn = VKT.smv2; if (!A || !Vn || !L.cl_jej || !L.cl_ile) return own;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const along = (pts, u) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1]))); const w = u * cum[cum.length - 1]; let i = 1; while (i < pts.length - 1 && cum[i] < w) i++; const t = (w - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return add(pts[i - 1], sub(pts[i], pts[i - 1]), t); };
  const feed = (lines, a0, a1, name, tag) => {
    const idx = lines.map((_, k) => k).filter(k => k % 2 === 0 && lines[k].length >= 3);
    idx.forEach((k, j) => {
      const cl = lines[k], u = a0 + (a1 - a0) * j / Math.max(1, idx.length - 1), o = along(A.pts, u), ov = along(Vn.pts, u);
      const mid = Math.floor(cl.length / 2), d = unit(sub(o, cl[mid]));          // toward the root of the mesentery
      const arc = cl.map(p => add(p, d, 2.0)), hub = arc[mid], key = tag + k;   // the arcade lies 2 cm inside the loop's wall, in the mesentery
      const side = unit([-d[2], 0, d[0]]);   // across the mesentery: the vein runs beside the artery
      own.push({k:'fa' + key, n:name, key:name, kind:'a', pts:[o, add(add(o, sub(hub, o), 0.5), side, 0.4), hub], r:0.15, parent:'sma2', dir:'out', layer:'art'});
      own.push({k:'fv' + key, n:name.replace('arteries', 'veins'), key:name.replace('arteries', 'veins'), kind:'p', pts:[add(hub, side, 0.45), add(add(ov, sub(hub, ov), 0.5), side, 0.85), ov], r:0.17, parent:'smv2', dir:'in', layer:'portal'});
      for (const [h, s] of [[arc.slice(0, mid + 1).reverse(), 'a'], [arc.slice(mid), 'b']]) {
        if (h.length < 2) continue;
        own.push({k:'ar' + key + s, n:name + ' (arcade)', key:name, kind:'a', pts:h, r:0.085, parent:'fa' + key, dir:'out', layer:'art'});
        for (let i = 1; i < h.length; i += 2) own.push({k:'vr' + key + s + i, n:name + ' (vasa recta)', key:name, kind:'a', pts:[h[i], add(h[i], d, -1.2)], r:0.045, parent:'ar' + key + s, dir:'out', e:2, layer:'art'});
      }
    });
  };
  feed(L.cl_jej, 0.08, 0.45, 'Jejunal arteries', 'j'); feed(L.cl_ile, 0.4, 0.92, 'Ileal arteries', 'i');
  return own;
}
function buildVesselTree(own) {
  const t0 = performance.now(); let out;
  try { out = VK.build(THREE, VKT, {own:own.concat(bowelArcades(S.lm)), draw:VTREE.draw, ghosts:VTREE.ghosts, bold:r => r * (1 + 0.6 * clamp((0.36 - r) / 0.3, 0, 1))}); } catch (e) { console.warn('vessel tree', e); return false; }
  S.vkMs = performance.now() - t0;
  const groups = new Map();      // the pieces of the bowel arcades (v.key) become one mesh per name: fewer drawing calls
  for (const {v, geo} of out) {
    const layer = v.layer || (v.kind === 'a' ? 'art' : v.kind === 'p' ? 'portal' : 'vein');
    if (v.key) { const G = groups.get(v.key) || {v, layer, geos:[]}; G.geos.push(geo); groups.set(v.key, G); continue; }
    const m = new THREE.Mesh(geo, MAT[layer]); m.userData.key = VNAME[v.k] || v.name; m.userData.layer = layer; m.userData.ves = v; m.userData.full = v.name; put(m);
  }
  for (const [key, G] of groups) { const m = new THREE.Mesh(VK.merge(THREE, G.geos), MAT[G.layer]); m.userData.key = key; m.userData.layer = G.layer; m.userData.ves = G.v; m.userData.full = key; put(m); }
  return true;
}
// the straight tubes of old, only when the tree cannot be had
function buildVesselSticks(L, hil, gbn, gej, pyl, conf, pvr, lpvEnd, cp, cc) {
  // ---- portal venous system ----
  put(tubeMesh([conf, add3(conf, [-0.8, 1.4, -0.3]), add3(pvr, [0.8, -0.5, 0.1]), pvr], 0.55, MAT.portal, 'Portal vein', {layer:'portal'}));
  put(tubeMesh([pvr, add3(pvr, [-2.4, 0.4, -0.3]), add3(V3(L.seg6).lerp(V3(L.seg7), 0.5), [2, 0, 0.8])], 0.38, MAT.portal, 'Right portal vein', {layer:'portal', taper:0.5}));
  put(tubeMesh([pvr, add3(pvr, [1.8, 0.5, 0.3]), lpvEnd], 0.34, MAT.portal, 'Left portal vein', {layer:'portal', taper:0.7}));
  // SMV tributaries in the mesentery and the IMV
  const smvB = V3(L.smv_bot);
  put(tubeMesh([smvB, add3(smvB, [-0.3, -3, 0.6]), add3(V3(L.ti), [1.2, 0.5, -0.6]), V3(L.icv)], 0.28, MAT.portal, 'Superior mesenteric vein', {layer:'portal', taper:0.6}));
  put(tubeMesh([add3(V3(L.spv_r), [2.2, 0.2, -0.3]), add3(V3(L.dj), [0.8, 0.5, -1.4]), add3(V3(L.desc), [-1.4, 2, -0.5]), add3(V3(L.sig), [-1, 1.5, -1]), add3(V3(L.rs), [0, 0.3, 1])], 0.2, MAT.portal, 'Inferior mesenteric vein', {layer:'portal', taper:0.8}));
  put(tubeMesh([add3(V3(L.rs), [0, 0.3, 1]), add3(V3(L.rec), [0, 0, 1.6])], 0.14, MAT.portal, 'Superior rectal vein', {layer:'portal'}));
  // left gastric (coronary) vein: portal to oesophageal collaterals
  put(tubeMesh([add3(conf, [0.3, 0.6, -0.1]), add3(V3(L.lesser), [-0.5, 0.2, -1.2]), add3(gej, [-0.2, -0.3, 0.6])], 0.16, MAT.portal, 'Left gastric (coronary) vein', {layer:'portal'}));
  // paraumbilical vein: left portal vein along the ligamentum teres to the umbilicus
  put(tubeMesh(S.lt, 0.07, MAT.portal, 'Paraumbilical veins', {layer:'portal'}));
  // ---- hepatic veins ----
  const top = V3(L.ivc_top), hv = add3(top, [0.2, -0.8, -0.1]);
  put(tubeMesh([hv, add3(hv, [-2.5, -1, -0.6]), add3(V3(L.seg7).lerp(V3(L.seg6), 0.3), [1, 0, 0.6])], 0.42, MAT.vein, 'Right hepatic vein', {layer:'vein', taper:0.4}));
  put(tubeMesh([hv, add3(hv, [-1.2, -1.4, 1.2]), V3(L.seg4).lerp(V3(L.seg5), 0.5)], 0.34, MAT.vein, 'Middle hepatic vein', {layer:'vein', taper:0.4}));
  put(tubeMesh([hv, add3(hv, [1.8, -0.4, 1.0]), V3(L.seg2).lerp(V3(L.seg3), 0.3)], 0.3, MAT.vein, 'Left hepatic vein', {layer:'vein', taper:0.4}));
  // ---- arteries of the gut ----
  const chaE = V3(L.cha_top), ph_ = add3(hil, [0.6, -0.2, 0.9]);
  put(tubeMesh([chaE, add3(chaE, [-1, 0, 0]), ph_], 0.18, MAT.art, 'Proper hepatic artery', {layer:'art'}));
  put(tubeMesh([ph_, add3(ph_, [-2, 0.5, -0.2]), V3(L.seg5).lerp(V3(L.seg8), 0.5).lerp(hil, 0.45)], 0.13, MAT.art, 'Right hepatic artery', {layer:'art', taper:0.6}));
  put(tubeMesh([ph_, add3(ph_, [1.5, 0.7, 0.3]), V3(L.seg3).lerp(V3(L.seg2), 0.5).lerp(hil, 0.4)], 0.12, MAT.art, 'Left hepatic artery', {layer:'art', taper:0.6}));
  put(tubeMesh([add3(ph_, [-1.2, 0.3, -0.1]), add3(gbn, [-0.2, 0.2, 0.3]), V3(L.gb).lerp(V3(L.gb_fundus), 0.4)], 0.07, MAT.art, 'Cystic artery', {layer:'art'}));
  const gda0 = add3(chaE, [-0.5, -0.1, 0]);
  const gda = [gda0, add3(V3(L.d1), [0.2, -0.4, -1.0]), add3(V3(L.ph), [0.6, 0.6, 1.2])];
  put(tubeMesh(gda, 0.12, MAT.art, 'Gastroduodenal artery', {layer:'art'}));
  const gc = L.path_sto.map(V3);
  const gcurve = gc.slice(2).reverse().map((p, i, a) => { const q = p.clone().lerp(V3(L.greater), 0.55); q.y -= 1.0; q.z += 0.6; return q; });
  put(tubeMesh([gda[2], add3(V3(L.antrum), [0, -2.2, 1.2]), ...gcurve.slice(2, -1), add3(V3(L.fundus), [1.6, -2, 1])], 0.08, MAT.art, 'Gastroepiploic arcade (right and left)', {layer:'art'}));
  put(tubeMesh([V3(L.lga_top), add3(gej, [-0.6, -0.6, 1]), add3(V3(L.lesser), [-0.3, 0, 0.9]), add3(V3(L.antrum), [-0.6, 1.6, 0.4]), add3(pyl, [0.2, 0.7, -0.2]), add3(chaE, [-1, 0, 0])], 0.09, MAT.art, 'Lesser curvature arcade (left and right gastric)', {layer:'art'}));
  const spl = V3(L.spa_l); for (const [dy, dz] of [[1.5, 0.5], [3, 0], [4.2, 1]]) put(tubeMesh([spl, add3(spl, [-0.5, dy * 0.6, dz + 0.6]), add3(V3(L.fundus), [1.8, dy - 1.6, dz])], 0.05, MAT.art, 'Short gastric arteries', {layer:'art'}));
  // SMA and branches
  const sma = V3(L.sma_bot);
  const smaT = [sma, add3(sma, [-0.4, -3, 1.0]), add3(sma, [-1.2, -7, 1.4]), add3(V3(L.ti), [1.4, 0.8, -0.2])];
  put(tubeMesh(smaT, 0.26, MAT.art, 'Superior mesenteric artery', {layer:'art', taper:0.5}));
  put(tubeMesh([add3(sma, [-0.1, 0.4, 0]), add3(V3(L.ph), [0.4, -1.2, -0.2]), add3(V3(L.d3), [0.2, 1, 0])], 0.06, MAT.art, 'Inferior pancreaticoduodenal artery', {layer:'art'}));
  put(tubeMesh([add3(sma, [0, -0.3, 0.6]), add3(sma, [-0.6, -0.8, 3.2]), add3(V3(L.tc), [0, -0.8, -0.6])], 0.12, MAT.art, 'Middle colic artery', {layer:'art'}));
  put(tubeMesh([add3(sma, [-0.5, -3.2, 1.1]), add3(V3(L.asc), [3.0, 0.8, 0.4]), add3(V3(L.asc), [1.2, 0.5, 0])], 0.1, MAT.art, 'Right colic artery', {layer:'art'}));
  put(tubeMesh([add3(sma, [-1.2, -6.5, 1.4]), add3(V3(L.caecum), [2.4, 1.2, 0]), add3(V3(L.caecum), [0.8, 0.4, 0])], 0.1, MAT.art, 'Ileocolic artery', {layer:'art'}));
  put(tubeMesh([add3(V3(L.caecum), [1.5, 0.6, 0]), V3(L.app).lerp(V3(L.app_tip), 0.3)], 0.04, MAT.art, 'Appendicular artery', {layer:'art'}));
  const jp = L.path_jej, ip = L.path_ile;
  // jejunal and ileal arteries: from the left side of the SMA (jejunal higher, ileal lower), arching through the mesentery to the
  // mesenteric border of the real bowel loops (one per traced piece of the model), so each branch ends on the loop it feeds
  const smaC = new THREE.CatmullRomCurve3(smaT);
  const feed = (lines, a0, a1, key, every) => lines.forEach((ln, k) => { if (k % every) return; const t = V3(ln[Math.floor(ln.length / 2)]), o = smaC.getPointAt(a0 + (a1 - a0) * k / Math.max(1, lines.length - 1)).add(new THREE.Vector3(0.25, 0, 0));
    const m = o.clone().lerp(t, 0.5); m.z += 0.6; put(tubeMesh([o, m, t], 0.05, MAT.art, key, {layer:'art'})); });
  if (L.cl_jej) { feed(L.cl_jej, 0.08, 0.45, 'Jejunal arteries', 2); feed(L.cl_ile, 0.4, 0.92, 'Ileal arteries', 2); }
  else {
  for (let i = 1; i < jp.length; i += 3) put(tubeMesh([add3(sma, [-0.2, -1 - i * 0.12, 1]), V3(jp[i]).lerp(add3(sma, [0, -1 - i * 0.12, 1]), 0.45), V3(jp[i])], 0.05, MAT.art, 'Jejunal arteries', {layer:'art'}));
  for (let i = 1; i < ip.length; i += 4) put(tubeMesh([add3(sma, [-0.8, -5 - i * 0.05, 1.3]), V3(ip[i]).lerp(add3(sma, [-0.8, -5, 1.3]), 0.45), V3(ip[i])], 0.05, MAT.art, 'Ileal arteries', {layer:'art'}));
  }
  // IMA and branches
  const ima = V3(L.ima_bot);
  put(tubeMesh([ima, add3(V3(L.desc), [-1.8, 3, -0.4]), add3(V3(L.desc), [-0.8, 2.5, 0])], 0.09, MAT.art, 'Left colic artery', {layer:'art'}));
  put(tubeMesh([ima, add3(V3(L.sig), [-1.2, 1.5, -0.4]), add3(V3(L.sig), [0, 0.6, 0])], 0.08, MAT.art, 'Sigmoid arteries', {layer:'art'}));
  put(tubeMesh([ima, add3(V3(L.rs), [0.2, 1.4, 1.4]), add3(V3(L.rec), [0, 1, 1.2])], 0.09, MAT.art, 'Superior rectal artery', {layer:'art'}));
  // marginal artery of Drummond
  put(tubeMesh(cp.slice(2, 24).map(p => p.clone().lerp(cc, 0.16)), 0.06, MAT.art, 'Marginal artery (of Drummond)', {layer:'art'}));
}

// ---------------- drawn structures ----------------
const P = k => V3(S.lm[k]);
const add3 = (a, b) => a.clone().add(V3(b));
function tubeMesh(pts, r, mat, key, opts = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(p)), false, 'centripetal');
  const n = Math.max(12, Math.round(curve.getLength() * 4));
  let g;
  if (opts.taper) {   // tapered tube: radius r at the start to r*taper at the end
    g = new THREE.TubeGeometry(curve, n, r, 10, false); const pos = g.attributes.position, fr = curve.computeFrenetFrames(n, false);
    for (let i = 0; i <= n; i++) { const c = curve.getPointAt(i / n), k = 1 + (opts.taper - 1) * i / n; for (let j = 0; j <= 10; j++) { const idx = i * 11 + j, v = new THREE.Vector3().fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c); pos.setXYZ(idx, v.x, v.y, v.z); } }
    g.computeVertexNormals();
  } else g = new THREE.TubeGeometry(curve, n, r, 10, false);
  const m = new THREE.Mesh(g, mat); m.userData.key = key; m.userData.curve = curve; m.userData.layer = opts.layer; return m;
}
function ball(detail) {                                 // a sphere whose triangles share their points, so that it stays smooth when it is bent
  const p = new THREE.IcosahedronGeometry(1, detail).attributes.position, at = new Map(), P = [], ix = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 1e4)).join(); if (!at.has(k)) { at.set(k, P.length / 3); P.push(p.getX(i), p.getY(i), p.getZ(i)); } ix.push(at.get(k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(ix); return g;
}
function blob(c, s, mat, key, layer, seed = 1, rough = 0.18) {
  const g = ball(8), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i); const k = 1 + rough * Math.sin(v.x * 3.1 * seed + v.y * 2.3) * Math.cos(v.z * 2.7 + seed); pos.setXYZ(i, v.x * s[0] * k, v.y * s[1] * k, v.z * s[2] * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.copy(c.isVector3 ? c : V3(c)); m.userData.key = key; m.userData.layer = layer; return m;
}
function ring(c, dir, r, t, key, layer) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 28), MAT.sph); m.position.copy(c); m.lookAt(c.clone().add(dir)); m.userData.key = key; m.userData.layer = layer; return m;
}
const D = [];   // drawn meshes
function put(m) { D.push(m); root.add(m); return m; }
export function pathPts(from, to) {   // the gut centre line between two named stations
  const L = S.lm, seq = [['ues', [L.ues]], ['eso', L.cl_eso ? L.cl_eso.slice(2, -2) : [[0.9, 133, 7.8], [1.0, 126, 8.3], [1.3, 120.5, 9.6]]], ['gej', [L.gej]], ['sto', L.path_sto.slice(1)], ['duo', L.path_duo], ['jej', L.cl_jej ? L.cl_jej.flat() : L.path_jej], ['ile', L.cl_ile ? L.cl_ile.flat() : L.path_ile], ['col', L.path_col], ['rec', L.path_rec]];
  let on = false; const out = [];
  for (const [k, pts] of seq) { if (k === from) on = true; if (on) out.push(...pts.map(V3)); if (k === to) break; }
  return out;
}
function buildDrawn() {
  const L = S.lm;
  // ---- mouth, salivary glands, pharynx ----
  const lo = V3(L.mand_lo), hi = V3(L.mand_hi), mx = V3(L.max_lo), my = V3(L.max_hi), cx = 0, chin = hi.z;
  const tongue = blob(new THREE.Vector3(cx, lo.y + 4.4, chin - 3.6), [1.9, 1.1, 2.9], MAT.tongue, 'Tongue', 'mouth', 1, 0.06); put(tongue);
  const ear = lo.x - 0.4;
  for (const s of [-1, 1]) {
    put(blob(new THREE.Vector3(s * (Math.abs(lo.x) + 0.3), my.y - 3.6, lo.z + 0.2), [0.9, 2.2, 1.5], MAT.gland, 'Parotid gland', 'mouth', 2 + s));
    put(tubeMesh([[s * (Math.abs(lo.x) - 0.2), my.y - 3.0, lo.z + 1.2], [s * (Math.abs(lo.x) - 0.2), my.y - 3.2, lo.z + 3.4], [s * 3.2, my.y - 3.4, lo.z + 5.0], [s * 2.7, my.y - 3.0, chin - 2.6]], 0.08, MAT.pduct, 'Parotid (Stensen) duct', {layer:'mouth'}));
    put(blob(new THREE.Vector3(s * (Math.abs(lo.x) - 1.2), lo.y + 1.1, lo.z + 2.2), [0.9, 0.8, 1.4], MAT.gland, 'Submandibular gland', 'mouth', 4 + s));
    put(tubeMesh([[s * (Math.abs(lo.x) - 1.6), lo.y + 1.5, lo.z + 3.1], [s * 1.6, lo.y + 2.4, chin - 3.4], [s * 0.4, lo.y + 2.9, chin - 1.3]], 0.06, MAT.pduct, 'Submandibular (Wharton) duct', {layer:'mouth'}));
    put(blob(new THREE.Vector3(s * 1.3, lo.y + 2.6, chin - 2.1), [0.5, 0.35, 1.0], MAT.gland, 'Sublingual gland', 'mouth', 6 + s));
    put(blob(new THREE.Vector3(s * 1.7, lo.y + 4.6, lo.z + 3.0), [0.35, 0.6, 0.3], MAT.tongue, 'Palatine tonsil', 'mouth', 8 + s, 0.25));
  }
  // pharynx: nasopharynx behind the nose, oropharynx behind the tongue, laryngopharynx down to the upper sphincter
  const ues = V3(L.ues);
  const ph = [[0, my.y - 0.6, lo.z - 0.2], [0, lo.y + 4.6, lo.z + 0.6], [0, lo.y + 1.5, lo.z + 0.4], [0, ues.y + 1.2, ues.z + 0.2], ues];
  put(tubeMesh(ph, 1.05, MAT.phar, 'Pharynx', {layer:'mouth', taper:0.55}));
  put(blob(new THREE.Vector3(0, lo.y + 2.3, lo.z + 1.5), [0.7, 0.9, 0.12], MAT.lig, 'Epiglottis', 'mouth', 3, 0.05)).rotation.x = -0.5;
  put(blob(new THREE.Vector3(0, my.y - 2.3, lo.z + 3.6), [1.6, 0.15, 2.0], MAT.phar, 'Soft palate and uvula', 'mouth', 2, 0.05));
  // sphincters
  put(ring(ues, new THREE.Vector3(0, 1, 0), 0.9, 0.22, 'Upper esophageal sphincter', 'gut'));
  const gej = V3(L.gej); put(ring(gej.clone().add(new THREE.Vector3(-0.1, 0.4, 0)), new THREE.Vector3(0.3, 1, 0.15), 1.0, 0.24, 'Lower esophageal sphincter', 'gut'));
  const pyl = V3(L.pylorus), d1 = V3(L.path_duo[0]); put(ring(pyl, d1.clone().sub(V3(L.path_sto[L.path_sto.length - 2])), 1.0, 0.3, 'Pyloric sphincter', 'gut'));
  const icv = V3(L.icv); put(ring(icv, V3(L.caecum).sub(V3(L.path_ile[L.path_ile.length - 2])), 0.75, 0.2, 'Ileocecal valve', 'gut'));
  const amp = V3(L.amp); put(ring(amp, new THREE.Vector3(-1, 0, 0.3), 0.32, 0.11, 'Ampulla of Vater and sphincter of Oddi', 'liver'));
  const anus = V3(L.anus); put(ring(anus.clone().add(new THREE.Vector3(0, 1.6, 0.2)), new THREE.Vector3(0, 1, 0.3), 0.95, 0.28, 'Internal anal sphincter', 'gut'));
  // ---- bile ducts ----
  const hil = V3(L.hilum), gbn = V3(L.gb_neck), cj = new THREE.Vector3(hil.x - 0.2, gbn.y - 0.9, hil.z + 0.1);
  put(tubeMesh([hil, add3(hil, [-2.2, 0.5, -0.6]), V3(L.seg5).lerp(V3(L.seg8), 0.5).lerp(hil, 0.35)], 0.16, MAT.bile, 'Right hepatic duct', {layer:'liver'}));
  put(tubeMesh([hil, add3(hil, [1.8, 0.6, 0.6]), V3(L.seg3).lerp(V3(L.seg2), 0.4).lerp(hil, 0.3)], 0.16, MAT.bile, 'Left hepatic duct', {layer:'liver'}));
  put(tubeMesh([hil, cj], 0.2, MAT.bile, 'Common hepatic duct', {layer:'liver'}));
  put(tubeMesh([gbn, add3(gbn, [0.5, -0.6, -0.3]), add3(cj, [-0.5, 0.1, 0.1]), cj], 0.13, MAT.bile, 'Cystic duct', {layer:'liver'}));
  const cbd = [cj, add3(cj, [-0.15, -1.2, -0.5]), new THREE.Vector3(amp.x + 0.5, amp.y + 1.3, amp.z - 0.4), add3(amp, [0.3, 0.3, -0.1]), amp];
  put(tubeMesh(cbd, 0.24, MAT.bile, 'Common bile duct', {layer:'liver'}));
  S.cbd = cbd;
  // ---- portal venous system, hepatic veins and the arteries of the gut ----
  const conf = new THREE.Vector3((L.smv_top[0] + L.spv_r[0]) / 2, (L.smv_top[1] + L.spv_r[1]) / 2 + 0.1, (L.smv_top[2] + L.spv_r[2]) / 2 - 0.2); S.conf = conf;
  const pvr = add3(hil, [-0.4, 0.2, -0.9]);
  const lpvEnd = new THREE.Vector3(L.seg3[0] - 1.6, hil.y + 0.6, L.seg4[2] - 0.4);
  S.lt = [lpvEnd, add3(lpvEnd, [0.4, -1.5, 2.4]), add3(V3(L.umb), [0, 4, -1.8]), V3(L.umb)];   // paraumbilical vein: left portal vein along the ligamentum teres to the umbilicus
  const cp = L.path_col.map(V3), cc = new THREE.Vector3(0.5, 98, 11);
  // the branching tree of the vessels simulator (vesselkit.js), grown out of this body's aorta and vena cava; the marginal artery and the paraumbilical veins are this simulator's own and join it
  const own = [{k:'paraumb', n:'Paraumbilical veins', kind:'p', pts:S.lt.slice().reverse(), r:0.07, layer:'portal', parent:'lpv', dir:'in', e:2},      // from the umbilicus into the left portal vein
    {k:'marginal', n:'Marginal artery (of Drummond)', kind:'a', pts:cp.slice(2, 24).map(p => p.clone().lerp(cc, 0.16)), r:0.06, layer:'art', parent:null, e:4}];
  if (!(VKT && buildVesselTree(own))) buildVesselSticks(L, hil, gbn, gej, pyl, conf, pvr, lpvEnd, cp, cc);
  // ---- peritoneum: greater omentum (apron), falciform ligament and ligamentum teres ----
  const ow = 18, oh = 15, og = new THREE.PlaneGeometry(ow, oh, 30, 24), opos = og.attributes.position, gz = V3(L.greater);
  for (let i = 0; i < opos.count; i++) { const x = opos.getX(i), y = opos.getY(i); opos.setXYZ(i, x + 0.5, gz.y - 2 - (oh / 2 - y), 19.6 - 0.012 * x * x + 0.25 * Math.sin(x * 1.3 + y) + (y > oh / 2 - 3 ? -(y - oh / 2 + 3) * 0.9 : 0)); }
  og.computeVertexNormals(); const om = new THREE.Mesh(og, MAT.omen); om.userData.key = 'Greater omentum'; om.userData.layer = 'perit'; put(om);
  put(tubeMesh(S.lt, 0.12, MAT.lig, 'Ligamentum teres and falciform ligament', {layer:'perit'}));
  const fg = new THREE.BufferGeometry(), la = V3(L.liv_ant), fv = [];
  const fl = [[lpvEnd.x + 0.6, L.liv_top[1] - 2, la.z - 3], [lpvEnd.x + 0.6, la.y + 4, la.z + 0.4], [S.lt[2].x, S.lt[2].y, S.lt[2].z + 0.3], [lpvEnd.x + 0.6, L.liv_top[1] + 0.6, la.z - 1]];
  fv.push(...fl[0], ...fl[1], ...fl[2], ...fl[0], ...fl[3], ...fl[1]); fg.setAttribute('position', new THREE.Float32BufferAttribute(fv, 3)); fg.computeVertexNormals();
  const fm = new THREE.Mesh(fg, MAT.lig); fm.userData.key = 'Ligamentum teres and falciform ligament'; fm.userData.layer = 'perit'; put(fm);
  // hepatoduodenal ligament (portal triad sleeve)
  put(tubeMesh([add3(conf, [-0.6, 1.2, 0.2]), add3(hil, [0.3, -0.3, 0.3])], 1.0, new THREE.MeshPhysicalMaterial({color:0xf3e3c0, transparent:true, opacity:0.18, depthWrite:false, roughness:0.4}), 'Hepatoduodenal ligament (portal triad)', {layer:'perit'}));
  for (const m of D) { m.userData.drawn = true; if (!m.userData.layer) m.userData.layer = 'gut'; }
  // labels
  S.labels = [['Esophagus', [0.9, 128, 8.2], 'gut'], ['Stomach', L.sto_body, 'gut'], ['Duodenum', L.d2, 'gut'], ['Jejunum', L.jej, 'gut'], ['Ileum', L.ile, 'gut'], ['Cecum', L.caecum, 'gut'], ['Appendix', L.app_tip, 'gut'],
    ['Transverse colon', L.tc, 'gut'], ['Descending colon', L.desc, 'gut'], ['Sigmoid', L.sig, 'gut'], ['Rectum', L.rec, 'gut'], ['Liver', L.seg8, 'liver'], ['Gallbladder', L.gb_fundus, 'liver'], ['Pancreas', L.pb, 'panc'],
    ['Spleen', L.spl, 'panc'], ['Portal vein', pvr.toArray(), 'portal'], ['CBD', cbd[2].toArray(), 'liver'], ['Tongue', tongue.position.toArray(), 'mouth'], ['Pharynx', ph[2], 'mouth']];
}

// ---------------- disease visuals ----------------
// fx: [{from, to, type, amt}] on the gut by gut position u (types: 1 dilate, 2 inflame, 3 ischaemia, 4 blood in lumen, 5 tumour, 6 narrow, 7 melena/dark, 8 gas)
export const U_OF = {mouth:0.0, ues:0.03, eso:0.06, gej:0.1, sto:0.14, pylorus:0.18, d1:0.19, d2:0.21, d3:0.23, d4:0.245, jej:0.35, ile:0.55, ti:0.63, caecum:0.665, asc:0.7, hf:0.74, tc:0.8, sf:0.86, desc:0.89, sig:0.93, rec:0.97, anus:1};
export function setFx(list) {
  S.fx = list || []; const arr = GU.uFx.value;
  for (let i = 0; i < 8; i++) { const f = S.fx[i]; if (f) arr[i].set(U_OF[f.from] ?? f.from, U_OF[f.to] ?? f.to, f.type, f.amt ?? 1); else arr[i].set(0, 0, 0, 0); }
}
export function setOrgan(k, vals) { const u = orgU(k); if (!u) return; for (const [n, v] of Object.entries(vals)) if (u[n]) u[n].value = v; }
export function resetOrgans() { for (const k of ['liv', 'pan', 'gb', 'spl']) setOrgan(k, {uA:0, uB:0, uC:0, uD:0, uE:0, uSc:1}); GU.uJaund.value = 0; }
const LES = [];
export function clearLesions() { for (const m of LES) { root.remove(m); m.geometry?.dispose(); } LES.length = 0; S.lesions = []; }
export function lesionSpots() {   // one point per named lesion, for labels and close-ups
  const by = new Map(); for (const m of LES) { if (!m.visible && !m.parent?.visible) continue; const k = m.userData.key; const b = new THREE.Box3().setFromObject(m); const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2;
    const e = by.get(k); if (!e) by.set(k, {key:k, lo:b.min.clone(), hi:b.max.clone(), r}); else { e.lo.min(b.min); e.hi.max(b.max); } }
  return [...by.values()].map(e => ({key:e.key, c:e.lo.clone().add(e.hi).multiplyScalar(0.5).toArray(), r:Math.max(1.5, e.hi.clone().sub(e.lo).length() / 2)}));
}
function lput(m, key) { m.userData.key = key; m.userData.lesion = true; LES.push(m); root.add(m); return m; }
// spec: {t:type, at:landmark name or [x,y,z], ...}
export function addLesion(spec) {
  const L = S.lm, at = Array.isArray(spec.at) ? V3(spec.at) : spec.at ? V3(L[spec.at]) : null, off = spec.off ? V3(spec.off) : new THREE.Vector3();
  const p = at ? at.clone().add(off) : null, key = spec.key || spec.t;
  S.lesions.push(spec);
  switch (spec.t) {
    case 'stones': { const n = spec.n || 5, r = spec.r || 0.28; for (let i = 0; i < n; i++) lput(blob(p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8)), [r, r * 0.9, r], MAT.stone, key, 'liver', i + 2, 0.25), key); break; }
    case 'cbdstone': { const q = new THREE.CatmullRomCurve3(S.cbd).getPointAt(spec.u ?? 0.75); lput(blob(q, [0.3, 0.28, 0.3], MAT.stone, key, 'liver', 3, 0.2), key); break; }
    case 'mass': lput(blob(p, spec.s || [1.2, 1.1, 1.1], spec.mat ? MAT[spec.mat] : MAT.mass, key, 'gut', spec.seed || 2, 0.3), key); break;
    case 'abscess': { lput(blob(p, spec.s || [1.3, 1.2, 1.2], MAT.pus, key, 'liver', 3, 0.15), key); break; }
    case 'fluid': lput(blob(p, spec.s || [3, 1.2, 2], MAT.fluid, key, 'panc', spec.seed || 4, 0.25), key); break;
    case 'blood': lput(blob(p, spec.s || [1.5, 1, 1.5], MAT.blood, key, 'gut', 5, 0.3), key); break;
    case 'clot': lput(blob(p, spec.s || [0.35, 0.6, 0.35], MAT.clot, key, 'art', 2, 0.2), key); break;
    case 'air': { const c = p || V3([0, L.liv_top[1] - 1.2, L.liv_ant[2] - 2]); for (const s of spec.sides || [-1, 1]) lput(blob(new THREE.Vector3(s * 5.5, c.y, c.z + 1), [4.4, 0.5, 3.2], MAT.air, key, 'chest', 2, 0.1), key); break; }
    case 'ulcer': { const m = new THREE.Mesh(new THREE.CircleGeometry(spec.r || 0.5, 24), MAT.ulcer); m.position.copy(p); m.lookAt(p.clone().add(V3(spec.n || [0, 0, 1]))); lput(m, key);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(spec.r || 0.5, 0.09, 8, 24), MAT.blood); rim.position.copy(p); rim.lookAt(p.clone().add(V3(spec.n || [0, 0, 1]))); lput(rim, key);
      if (spec.bleed) { const v = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), MAT.art); v.position.copy(p); lput(v, key); S.jet = {p:p.clone(), n:V3(spec.n || [0, 0, 1]).normalize(), on:true}; } break; }
    case 'varices': { const g = V3(L.gej); const top = spec.top ?? 6; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, pts = []; for (let i = 0; i <= 14; i++) { const y = g.y - 0.8 + i / 14 * top, w = Math.sin(i * 1.7 + k) * 0.18; pts.push([g.x - 0.2 + Math.cos(a) * (0.85 + w) - (y - g.y) * 0.03, y, g.z + 0.25 + Math.sin(a) * (0.85 + w) - (y - g.y) * 0.18]); } lput(tubeMesh(pts, 0.16 * (spec.size || 1), MAT.varix, key, {layer:'gut'}), key); }
      if (spec.bleed) { S.jet = {p:new THREE.Vector3(g.x + 0.6, g.y + 1.6, g.z + 0.8), n:new THREE.Vector3(0.5, -0.4, 0.8).normalize(), on:true}; } break; }
    case 'fundal': { const f = V3(L.fundus); for (let k = 0; k < 5; k++) lput(blob(f.clone().add(new THREE.Vector3(Math.cos(k * 1.3) * 1.4, 1.2 + Math.sin(k) * 0.6, Math.sin(k * 1.3) * 1.4)), [0.45, 0.35, 0.45], MAT.varix, key, 'gut', k, 0.4), key); break; }
    case 'caput': { const u = V3(L.umb); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, pts = []; for (let i = 0; i <= 10; i++) { const r = 0.6 + i * 0.75; pts.push([u.x + Math.cos(a + Math.sin(i) * 0.2) * r, u.y + Math.sin(a + Math.sin(i) * 0.2) * r * 1.2, u.z + 0.45 - r * r * 0.012]); } lput(tubeMesh(pts, 0.14, MAT.varix, key, {layer:'skin'}), key); } break; }
    case 'twist': { const m = new THREE.Mesh(new THREE.TorusGeometry(spec.r || 1.6, 0.25, 10, 30, Math.PI * 1.7), MAT.clot); m.position.copy(p); m.lookAt(p.clone().add(V3(spec.n || [0, 1, 0.3]))); lput(m, key); break; }
    case 'hernia': { const m = blob(p, spec.s || [1.6, 2.2, 1.6], MAT.lig, key, 'wall', 2, 0.1); lput(m, key); const inner = blob(p, (spec.s || [1.6, 2.2, 1.6]).map(x => x * 0.7), MAT.gut, key, 'gut', 3, 0.15); inner.geometry.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(inner.geometry.attributes.position.count).fill(-5), 1)); inner.geometry.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(inner.geometry.attributes.position.count).fill(0.5), 1)); inner.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(inner.geometry.attributes.position.count * 3).fill(0.6), 3)); lput(inner, key); break; }
    case 'tear': { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, spec.len || 1.6), MAT.blood); m.position.copy(p); m.lookAt(p.clone().add(V3(spec.n || [0, 0, 1]))); m.material = MAT.blood; lput(m, key); break; }
    case 'perf': { lput(blob(p, [0.3, 0.3, 0.3], MAT.clot, key, 'gut', 2, 0.1), key); for (let i = 0; i < 6; i++) lput(blob(p.clone().add(new THREE.Vector3(Math.random() * 3 - 1.5, Math.random() * 2, Math.random() * 2)), [0.35, 0.25, 0.35], MAT.fluid, key, 'gut', i, 0.3), key); break; }
    case 'tvein': { lput(tubeMesh(spec.pts.map(x => Array.isArray(x) ? x : L[x]), spec.r || 0.5, MAT.clot, key, {layer:'portal'}), key); break; }
  }
}
// ascites: the peritoneal cavity fills from the dependent parts upward
export function setAscites(a) {
  const p = S.org.perit; if (!p) return; p.mesh.visible = a > 0; S.ascites = a;
  MAT.perit.opacity = 0.24 + 0.3 * a; MAT.perit.color.set(S.sbp ? 0xd9e6b0 : 0x9fd4ff);
  // fluid pools at the back first (patient lying supine) and rises forward as it builds
  MAT.perit.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -1), p.lo[2] + (p.hi[2] - p.lo[2]) * (0.3 + 0.7 * a))];
  MAT.perit.needsUpdate = true;
}
// devices
export function addDevice(id, spec) {
  removeDevice(id); const g = new THREE.Group(); g.userData.key = spec.n; S.dev[id] = g;
  for (const part of spec.parts) {
    let m;
    if (part.path) m = tubeMesh(part.path(S.lm), part.r || 0.2, MAT[part.mat || 'dev'], spec.n);
    else if (part.blob) m = blob(V3(part.blob(S.lm)), part.s, MAT[part.mat || 'devB'], spec.n, 'gut', 2, 0.02);
    m.userData.key = spec.n; m.userData.dev = id; g.add(m);
  }
  root.add(g); return g;
}
export function removeDevice(id) { const g = S.dev[id]; if (g) { root.remove(g); g.traverse(o => o.geometry?.dispose()); delete S.dev[id]; } }
export function clearDevices() { for (const id of Object.keys(S.dev)) removeDevice(id); }

// ---------------- highlight, layers, segments ----------------
export function highlight(regionNames, keys) {
  const ids = (regionNames || []).flatMap(n => RGROUP[n] || [n]).map(n => S.regions.indexOf(n)).filter(i => i >= 0).slice(0, 8);
  GU.uHL.value.set(ids[0] ?? -9, ids[1] ?? -9, ids[2] ?? -9, ids[3] ?? -9); GU.uHL2.value.set(ids[4] ?? -9, ids[5] ?? -9, ids[6] ?? -9, ids[7] ?? -9);
  const ks = new Set(keys || []);
  const base = o => o.userData.matF || o.material;
  const gh = (o, keep) => S.focus && !keep ? GHOST : base(o);
  for (const m of D) { if (!m.userData.matF) m.userData.matF = m.material; m.material = ks.has(m.userData.key) ? HLM : gh(m, !S.focus || keptDrawn(m)); }
  for (const p of S.parts) if (p.mesh && !['gut', 'liver', 'gb', 'panc'].includes(p.c)) { if (!p.mesh.userData.matF) p.mesh.userData.matF = p.mesh.material; p.mesh.material = ks.has(p.n) ? HLM : NOGHOST.has(p.c) ? base(p.mesh) : gh(p.mesh, !S.focus || (keptPart(p) && !S.focus.ghost.has(p.org || p.id))); }
  S.hlKeys = ks; S.hlRegions = regionNames || [];
}
const HLM = new THREE.MeshPhysicalMaterial({color:0x40e0ff, emissive:0x0a5a6a, roughness:0.3, clearcoat:0.8});
// focus: everything except the chosen structures fades to a faint glass ghost, so the selection stands out with its neighbours as context
const GHOST = ghostMaterial(THREE, {color:0xd8c4bc, opacity:0.1});   // glass rims (ghostglass.js): the flat tint stacked into gray slabs
const NOGHOST = new Set(['bone', 'cart', 'tooth', 'skin', 'lung', 'perit', 'eye']);
// focus: show the chosen structures on their own (mode 'hide': everything else, skeleton included, is hidden) or with faint
// glass context (mode 'ghost'), and draw a glowing outline round them.
// spec: orgs (organ keys), keys (named meshes), layers (drawn layers to keep), classes (part classes to keep)
// frame the camera on a set of organs, drawn structures and the lesions (for case views)
export function frameOn(orgs, keys, dir = [0.12, 0.18, 1], pad = 1.5) {
  const b = new THREE.Box3(), os = new Set(orgs || []), ks = new Set(keys || []);
  for (const p of S.parts) if (p.mesh && (os.has(p.org || p.id) || ks.has(p.n))) b.expandByObject(p.mesh);
  for (const m of D) if (ks.has(m.userData.key)) b.expandByObject(m);
  for (const m of LES) if (m.visible) b.expandByObject(m);
  if (b.isEmpty()) return false;
  frameBox(b.min.toArray(), b.max.toArray(), dir, pad); return true;
}
// frame a case on what carries the diagnosis: highlighted regions, stretches of gut (by position u), named structures and lesions
export function frameCase({regions = [], ranges = [], keys = [], orgs = []} = {}, dir, pad = 1.3, minR = 4) {
  // no direction given: keep the angle of the view the case opened in
  if (!dir) dir = (fly ? fly.pb.clone().sub(fly.ta) : camera.position.clone().sub(controls.target)).toArray();
  const b = new THREE.Box3(), v = new THREE.Vector3();
  const ids = new Set(regions.flatMap(n => RGROUP[n] || [n]).map(n => S.regions.indexOf(n)).filter(i => i >= 0));
  if (ids.size || ranges.length) for (const p of S.parts) {
    if (!p.mesh || !p.mesh.visible) continue; const g = p.mesh.geometry, aR = g.attributes.aR, aU = g.attributes.aU, pos = g.attributes.position; if (!aR) continue;
    p.mesh.updateMatrixWorld();
    for (let i = 0; i < pos.count; i++) {
      const r = Math.round(aR.getX(i)), u = aU ? aU.getX(i) : -1;
      if (ids.has(r) || (aU && ranges.some(([a, z]) => u >= a && u <= z))) { v.fromBufferAttribute(pos, i).applyMatrix4(p.mesh.matrixWorld); b.expandByPoint(v); }
    }
  }
  const ks = new Set(keys);
  for (const p of S.parts) if (p.mesh && ks.has(p.n)) b.expandByObject(p.mesh);
  for (const m of D) if (ks.has(m.userData.key)) b.expandByObject(m);
  for (const m of LES) if (m.visible) b.expandByObject(m);
  if (b.isEmpty()) return frameOn(orgs, keys, dir, pad);
  const c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5).max(new THREE.Vector3(minR, minR, minR));
  frameBox(c.clone().sub(h).toArray(), c.clone().add(h).toArray(), dir, pad); return true;
}
// a branch shown on its own would float in space: keep the trunk it comes from in view too
const TRUNK = {'Right colic artery':['Superior mesenteric artery'], 'Middle colic artery':['Superior mesenteric artery'], 'Ileocolic artery':['Superior mesenteric artery'],
  'Jejunal arteries':['Superior mesenteric artery'], 'Ileal arteries':['Superior mesenteric artery'], 'Inferior pancreaticoduodenal artery':['Superior mesenteric artery'],
  'Appendicular artery':['Ileocolic artery', 'Superior mesenteric artery'], 'Marginal artery (of Drummond)':['Middle colic artery', 'Left colic artery', 'Superior mesenteric artery', 'Inferior mesenteric artery'],
  'Left colic artery':['Inferior mesenteric artery'], 'Sigmoid arteries':['Inferior mesenteric artery'], 'Superior rectal artery':['Inferior mesenteric artery'],
  'Gastroduodenal artery':['Common hepatic artery'], 'Proper hepatic artery':['Common hepatic artery'], 'Right hepatic artery':['Proper hepatic artery', 'Common hepatic artery'], 'Left hepatic artery':['Proper hepatic artery', 'Common hepatic artery'],
  'Cystic artery':['Right hepatic artery', 'Proper hepatic artery', 'Common hepatic artery'], 'Short gastric arteries':['Splenic artery'], 'Gastroepiploic arcade (right and left)':['Gastroduodenal artery', 'Splenic artery'],
  'Right portal vein':['Portal vein'], 'Left portal vein':['Portal vein'], 'Left gastric (coronary) vein':['Portal vein'], 'Paraumbilical veins':['Left portal vein', 'Portal vein'],
  'Cystic duct':['Common bile duct', 'Common hepatic duct'], 'Right hepatic duct':['Common hepatic duct'], 'Left hepatic duct':['Common hepatic duct'], 'Common hepatic duct':['Common bile duct']};
export function setFocus(orgs, keys, spec = {}) {
  const own = keys; if (keys) keys = [...new Set([...keys, ...keys.flatMap(k => TRUNK[k] || [])])];
  const on = !!(orgs || keys || spec.layers || spec.classes);
  S.focus = on ? {orgs:new Set(orgs || []), keys:new Set(keys || []), layers:new Set(spec.layers || []), classes:new Set(spec.classes || []), mode:spec.mode || S.isoMode || 'hide', ghost:new Set(spec.ghost || [])} : null;
  const F = S.focus, ghost = F && F.mode === 'ghost';
  for (const p of S.parts) if (p.mesh && !NOGHOST.has(p.c)) {
    if (!p.mesh.userData.matF) p.mesh.userData.matF = p.mesh.material;
    const keep = !F || keptPart(p), g = F && (F.ghost.has(p.org || p.id) || (ghost && !keep));
    p.mesh.material = g ? GHOST : p.mesh.material === GHOST ? p.mesh.userData.matF : p.mesh.material;
  }
  for (const m of D) {
    if (!m.userData.matF) m.userData.matF = m.material;
    const keep = !F || keptDrawn(m), g = F && ghost && !keep;
    m.material = g ? GHOST : m.material === GHOST ? m.userData.matF : m.material;
  }
  if (S.hlKeys) highlight(S.hlRegions || [], [...S.hlKeys]);
  applyLayers(); outline(on ? spec.outline ?? [...(orgs || []), ...(own || [])] : []);
}
// is the structure a label names on screen? (false when isolation hides it)
export function labelShown(t) {
  if (!S.focus) return true;
  const tl = t.toLowerCase(), ps = S.parts.filter(p => p.mesh && [p.n, p.org, p.id].some(x => x && String(x).toLowerCase() === tl));
  if (ps.length) return ps.some(p => p.mesh.visible && p.mesh.material !== GHOST);
  const ds = D.filter(m => (m.userData.key || '').toLowerCase() === tl);
  if (ds.length) return ds.some(m => m.visible);
  const org = {oesophagus:'eso', esophagus:'eso', jejunum:'jej', ileum:'ile', caecum:'col', cecum:'col', 'transverse colon':'col', 'descending colon':'col', sigmoid:'col', rectum:'rec', pancreas:'pan', spleen:'spl', 'portal vein':'portal', cbd:'Common bile duct'}[tl];
  if (org) { const p = S.parts.find(q => q.mesh && (q.org || q.id) === org); if (p) return p.mesh.visible && p.mesh.material !== GHOST; return D.some(m => m.visible && (m.userData.layer === org || m.userData.key === org)); }
  return false;
}
function keptPart(p) { const F = S.focus; return F.orgs.has(p.org || p.id) || F.keys.has(p.n) || F.classes.has(p.c); }
function keptDrawn(m) { const F = S.focus; return F.keys.has(m.userData.key) || F.layers.has(m.userData.layer); }
const OUTM = new THREE.MeshBasicMaterial({color:0x40e8ff, side:THREE.BackSide, transparent:true, opacity:0.95, depthWrite:false});
OUTM.onBeforeCompile = sh => { sh.uniforms.uW = GU.uOW; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uW;'); };
OUTM.customProgramCacheKey = () => 'outline';
const OUT = [];
function outline(names) {   // a glowing rim round each named organ or structure
  for (const o of OUT) o.parent?.remove(o); OUT.length = 0;
  const want = new Set(names);
  const add = (mesh, w) => { const o = new THREE.Mesh(mesh.geometry, OUTM); o.visible = !S.glass; o.onBeforeRender = () => { GU.uOW.value = w * (1 + 0.25 * Math.sin(S.t * 4)); }; o.renderOrder = 1; mesh.add(o); OUT.push(o); };
  for (const p of S.parts) if (p.mesh && (want.has(p.org || p.id) || want.has(p.n))) add(p.mesh, p.c === 'gut' || p.c === 'liver' ? 0.22 : 0.15);
  for (const m of D) if (want.has(m.userData.key)) { m.geometry.computeBoundingSphere(); add(m, Math.min(0.12, Math.max(0.04, m.geometry.boundingSphere.radius * 0.06))); }
}
export function setSegments(on) {
  S.segMode = on; const p = S.org.liv; if (!p) return; const col = p.geo.attributes.color;
  for (let i = 0; i < p.v; i++) col.setXYZ(i, ...(on ? SEGCOL[p.seg[i]] || RCOL.liv : RCOL.liv)); col.needsUpdate = true;
}
export function setLayer(id, v) { S.layer[id] = v; applyLayers(); emit('layers'); }
export function applyLayers() {
  const iso = S.focus && S.focus.mode === 'hide';
  for (const p of S.parts) if (p.mesh && p.c !== 'perit') p.mesh.visible = !!S.layer[p.layer] && !(p.layer === 'skin' && S.see === 2) && !S.hidden.has(p.org || p.id) && !S.hidden.has(p.c) && (!iso || keptPart(p) || (p.c === 'skin' && S.see !== 2));
  for (const m of D) m.visible = !!S.layer[m.userData.layer] && (!iso || keptDrawn(m));
  MAT.skin.opacity = S.see === 1 ? 0.16 : 1; MAT.skin.transparent = S.see !== 0; MAT.skin.depthWrite = S.see === 0; MAT.skin.needsUpdate = true;
  if (S.org.perit) S.org.perit.mesh.visible = (S.ascites || 0) > 0;
}
export function setSee(v) { S.see = v; applyLayers(); }
export function setGlass(on) {   // see into the lumen: the gut and liver turn partly see-through
  for (const k of ['gut', 'liver', 'gb', 'panc']) { const m = MAT[k]; m.opacity = on ? 0.42 : 1; m.depthWrite = !on; m.needsUpdate = true; }
  for (const k of ['liv', 'pan', 'gb']) { const m = S.org[k]?.mesh.userData.matF || S.org[k]?.mesh.material; if (m) { m.opacity = on ? 0.42 : 1; m.depthWrite = !on; } }
  S.glass = on; for (const o of OUT) o.visible = !on;   // an outline shell seen through see-through walls would flood the organ cyan
}
// cut: a clipping plane through the body ('ax' | 'cor' | 'sag', position in cm) or null
export function setCut(kind, pos) {
  S.cut = kind ? {kind, pos} : null;
  const n = {ax:[0, -1, 0], cor:[0, 0, -1], sag:[1, 0, 0]}[kind];
  renderer.clippingPlanes = kind ? [new THREE.Plane(V3(n), kind === 'ax' ? pos : kind === 'cor' ? pos : -pos)] : [];
}

// ---------------- camera ----------------
let fly = null;
export function flyTo(target, pos, ms = 900) { fly = {t0:performance.now(), ms, a:controls.target.clone(), b:camera.position.clone(), ta:V3(target), pb:V3(pos)}; }
export function frameBox(min, max, dir = [0, 0, 1], pad = 1.3) {
  S.focusR = 0;
  const c = new THREE.Vector3().addVectors(V3(min), V3(max)).multiplyScalar(0.5); const size = V3(max).sub(V3(min)).length() * pad;
  const d = Math.max(9, closer(size / (2 * Math.tan(camera.fov * Math.PI / 360)) * (camera.aspect < 1 ? 1.2 / Math.max(0.45, camera.aspect) : 1), min, max, dir, pad * 1.1, camera));
  const dn = V3(dir).normalize(), pos = c.clone().addScaledVector(dn, d);
  if (S.viewShift) {   // keep the target left of an open info card: slide the view sideways
    const right = new THREE.Vector3(0, 1, 0).cross(dn).normalize(), w = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
    c.addScaledVector(right, w * S.viewShift); pos.addScaledVector(right, w * S.viewShift);
  }
  flyTo(c.toArray(), pos.toArray());
}
export function frameBoxCut(min, max, dir, pad = 1) { frameBox(min, max, dir, pad); S.focusR = V3(max).sub(V3(min)).length() * 0.62; }
// close-ups cut away whatever lies between the camera and the target (ribs, lungs, the front wall), like a surgical window
export function framePoint(p, r, dir = [0, 0, 1]) { const c = V3(p); frameBox(c.clone().subScalar(r).toArray(), c.clone().addScalar(r).toArray(), dir, 1); S.focusR = r * 1.9; }

// ---------------- picking ----------------
function hookPick() {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointerup', e => {
    if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]), dt = performance.now() - down[2]; down = null;
    if (moved > 8 || dt > 650) return;
    const r = el.getBoundingClientRect(); raycaster.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera); raycaster.near = camera.near;
    const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const pri = [...LES, ...Object.values(S.dev).flatMap(g => g.children), ...D].filter(o => vis(o) && o.material !== GHOST);
    const org = S.parts.filter(p => p.mesh?.visible && p.mesh.material !== GHOST && !['bone', 'cart', 'skin', 'lung', 'wall', 'diaph', 'mouthm', 'perit', 'eye'].includes(p.c)).map(p => p.mesh);
    const hits = raycaster.intersectObjects([...pri, ...org], false).filter(h => !S.cut || inCut(h.point));
    let hit = hits[0];
    // thin drawn things (ducts, small arteries) win if they are almost as close as the organ under them
    const thin = hits.find(h => h.object.userData.key && !h.object.userData.part); if (thin && hit && thin.distance - hit.distance < 1.2) hit = thin;
    if (!hit) { const more = S.parts.filter(p => p.mesh?.visible && ['bone', 'cart', 'wall', 'diaph', 'mouthm', 'lung', 'eye', ...(S.see === 0 ? ['skin'] : [])].includes(p.c)).map(p => p.mesh); hit = raycaster.intersectObjects(more, false).filter(h => !S.cut || inCut(h.point))[0]; }
    if (!hit) { glow(null); return emit('pick', null); }
    const part = hit.object.userData.part; let region = null;
    if (part?.attr && hit.face) region = S.regions[part.attr[hit.face.a * part.a]];
    if (region != null) glow([[hit.object, regionGeo(hit.object.geometry, part, part.attr[hit.face.a * part.a])]], {rim:'both'});
    else glowHit(hit.object, part?.c === 'skin');
    emit('pick', {key:hit.object.userData.key || region || part?.n, part, region, point:hit.point, lesion:hit.object.userData.lesion, dev:hit.object.userData.dev});
  });
}
function inCut(p) { const c = S.cut; return c.kind === 'ax' ? p.y <= c.pos + 0.01 : c.kind === 'cor' ? p.z <= c.pos + 0.01 : p.x >= c.pos - 0.01; }
export function project(p) { const v = (p.isVector3 ? p.clone() : V3(p)).project(camera); if (v.z > 1 || v.z < -1) return null; return [(v.x + 1) / 2 * stage.clientWidth, (1 - v.y) / 2 * stage.clientHeight]; }

// ---------------- bleeding jet, bolus, frame loop ----------------
const drops = []; let bolus = null;
function stepJet(dt) {
  const j = S.jet; if (!j || !j.on) { for (const d of drops) d.visible = false; return; }
  if (drops.length < 40) for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), MAT.blood); m.userData.age = Math.random(); root.add(m); drops.push(m); }
  for (const d of drops) {
    d.visible = true; d.userData.age += dt * 1.2; if (d.userData.age > 1) { d.userData.age = 0; d.userData.dir = j.n.clone().add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.7)).normalize(); }
    const a = d.userData.age, dir = d.userData.dir || j.n, jk = j.k ?? 1; d.position.copy(j.p).addScaledVector(dir, a * 1.6 * jk).add(new THREE.Vector3(0, -a * a * 1.2 * jk, 0)); d.scale.setScalar((1 + a) * (0.5 + 0.5 * jk));
  }
}
// Follow a meal: a bolus travels the whole tract by arc length. Each segment has its own pace (seconds of animation),
// colour and size (food, then acid chyme, then bile-stained chyme, then faeces). Camera and slice can follow it.
const MEAL = [['mouth', 6, 0xd9b38c, 0.8], ['phar', 3, 0xd9b38c, 0.7], ['eso', 6, 0xd9b38c, 0.65], ['sto', 14, 0xe2cf98, 0.9], ['duo', 8, 0xc9b23c, 0.6],
  ['jej', 14, 0xb5a63a, 0.55], ['ile', 14, 0xa08a34, 0.55], ['col', 16, 0x7a5230, 0.7], ['rec', 6, 0x5c3a20, 0.8]];
export function startBolus(onStation) {
  const L = S.lm, seq = [['mouth', [new THREE.Vector3(0, L.mand_lo[1] + 4.6, L.mand_hi[2] - 2.2), new THREE.Vector3(0, L.mand_lo[1] + 4.8, L.mand_hi[2] - 4.2)]], ['phar', [V3(L.ues)]],
    ['eso', pathPts('eso', 'gej')], ['sto', pathPts('sto', 'sto')], ['duo', pathPts('duo', 'duo')], ['jej', pathPts('jej', 'jej')], ['ile', pathPts('ile', 'ile')], ['col', pathPts('col', 'col')], ['rec', pathPts('rec', 'rec')]];
  const pts = [], tag = [];
  for (const [k, p] of seq) for (const v of p) { if (pts.length && pts[pts.length - 1].distanceTo(v) < 0.05) continue; pts.push(v); tag.push(k); }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), lens = curve.getLengths(pts.length * 8), tot = lens[lens.length - 1];
  const start = {}; for (let i = 0; i < pts.length; i++) if (start[tag[i]] == null) start[tag[i]] = lens[i * 8] / tot;
  const segs = MEAL.map(([k, sec, col, r], i) => ({k, sec, col:new THREE.Color(col), r, a:start[k] ?? 0, b:i + 1 < MEAL.length ? (start[MEAL[i + 1][0]] ?? 1) : 1}));
  if (!bolus) { bolus = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), MAT.bolus.clone()); bolus.material.depthTest = false; bolus.material.transparent = true; bolus.renderOrder = 20; root.add(bolus);
    halo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({color:0xffe08a, transparent:true, opacity:0.22, depthTest:false, depthWrite:false})); halo.renderOrder = 19; root.add(halo); }
  // the route: a faint line along the whole tract, drawn on top of everything like a map route, brighter where the meal has been
  for (const r of route) { r.geometry.dispose(); root.remove(r); } route.length = 0;
  const tg = new THREE.TubeGeometry(curve, 900, 0.06, 6, false);
  const dim = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({color:0xb8d8ff, transparent:true, opacity:0.3, depthTest:false, depthWrite:false}));
  const lit = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.13, 6, false), new THREE.MeshBasicMaterial({color:0xffd166, transparent:true, opacity:0.95, depthTest:false, depthWrite:false}));
  dim.renderOrder = 17; lit.renderOrder = 18; lit.geometry.setDrawRange(0, 0); root.add(dim, lit); route.push(dim, lit);
  halo.visible = true;
  bolus.visible = true; bolus.userData = {curve, s:0, segs, seg:0, onStation, paused:false}; S.bolusOn = true;
  return segs;
}
export function bolusSeek(i) { const b = bolus?.userData; if (!b?.segs) return; i = clamp(i, 0, b.segs.length - 1); b.s = b.segs[i].a + 0.0005; b.seg = i; }
export function bolusPause(p) { if (bolus?.userData) bolus.userData.paused = p; }
export function bolusInfo() { const b = bolus?.userData; return b?.segs ? {s:b.s, seg:b.seg, paused:b.paused, pos:bolus.position.clone()} : null; }
let halo = null; const route = [];
export function stopBolus() { if (bolus) bolus.visible = false; if (halo) halo.visible = false; for (const r of route) r.visible = false; S.bolusOn = false; GU.uBol.value.w = 0; }
function stepBolus(dt) {
  const b = bolus.userData; if (!b.segs) return;
  let i = 0; while (i + 1 < b.segs.length && b.s >= b.segs[i + 1].a) i++; b.seg = i;
  const g = b.segs[i], span = Math.max(1e-4, g.b - g.a);
  if (!b.paused) b.s = Math.min(1, b.s + dt * (S.bolusSpeed || 1) * span / g.sec);
  const p = b.curve.getPointAt(b.s); bolus.position.copy(p);
  const k = (b.s - g.a) / span, nx = b.segs[Math.min(i + 1, b.segs.length - 1)];
  bolus.material.color.copy(g.col).lerp(nx.col, clamp((k - 0.7) / 0.3, 0, 1)); bolus.material.emissive.copy(bolus.material.color).multiplyScalar(0.55);
  const r = g.r + (nx.r - g.r) * clamp((k - 0.7) / 0.3, 0, 1), tan = b.curve.getTangentAt(b.s);
  bolus.scale.set(r, r, r * (g.k === 'eso' || g.k === 'sto' ? 1.5 : 1.25)); bolus.lookAt(p.clone().add(tan));
  halo.position.copy(p); halo.scale.setScalar(r * (2.2 + 0.4 * Math.sin(S.t * 5)));
  if (route[1]) { const ix = route[1].geometry.index.count; route[1].geometry.setDrawRange(0, Math.floor(ix * b.s / 6) * 6); }
  // light up the part of the gut the meal is in
  GU.uBol.value.set(p.x, p.y, p.z, 2.6 + r * 1.5);
  // camera glides with the meal; the user can still orbit and zoom
  if (S.bolusFollow) { const d = p.clone().sub(controls.target).multiplyScalar(Math.min(1, dt * 2.5)); controls.target.add(d); camera.position.add(d); }
  // slice follows the meal so it is always on the cut face
  if (S.cut) { const c = S.cut.kind, v = c === 'ax' ? p.y + 0.9 : c === 'cor' ? p.z + 0.9 : p.x - 0.9; setCut(c, v); }
  b.onStation?.(b.s, p, i);
  if (b.s >= 1) { b.onStation?.(1, p, i); stopBolus(); }
}
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); S.t += dt; GU.uT.value = S.t; GU.uPeri.value = S.peri;
  if (fly) { const k = clamp((performance.now() - fly.t0) / fly.ms, 0, 1), e = k * k * (3 - 2 * k); controls.target.lerpVectors(fly.a, fly.ta, e); camera.position.lerpVectors(fly.b, fly.pb, e); if (k >= 1) fly = null; }
  stepJet(dt);
  if (bolus?.visible) stepBolus(dt);
  controls.update();
  const nn = S.focusR ? Math.max(0.3, camera.position.distanceTo(controls.target) - S.focusR) : 0.3;
  if (Math.abs(camera.near - nn) > 0.02) { camera.near = nn; camera.updateProjectionMatrix(); }
  emit('frame', dt); renderer.render(scene, camera);
}
