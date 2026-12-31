// Core viewer for the kidney and urinary simulator. Four levels share one renderer:
//   body    - BodyParts3D skeleton, posterior abdominal wall, kidneys in their fat and fascia, adrenals, ureters, bladder,
//             urethra, prostate, aorta, IVC and their branches (renal.bin)
//   kidney  - a procedural right kidney cut in the coronal plane: cortex with columns, 15 pyramids, papillae, minor and
//             major calyces, pelvis, ureter, sinus fat and the arterial/venous tree down to the interlobular vessels
//   bladder - the male bladder outlet cut through the trigone: detrusor, ureteric orifices, bladder neck, prostate zones,
//             verumontanum, ejaculatory ducts, external sphincter
//   nephron - one juxtamedullary nephron with its blood supply (nephron.js)
// Case visuals (pale ATN cortex, pyelonephritis, infarcts, cysts, stones, hydronephrosis, BPH, distended bladder,
// devices) are driven by setVis().
import {smooth} from '../lump.js?v=1';
import {ghostMaterial} from '../ghostglass.js?v=2';
import * as THREE from './three.module.min.js';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=961';
export {THREE};

export const S = {parts:[], byK:{}, byId:{}, listeners:{}, level:'body', layer:{}, meta:null, vis:{}, t:0, kidCut:true, kidVes:true, kidFat:true, hydroView:false};
export const LAYERS = [
  {id:'skin', name:'Skin', on:false}, {id:'bone', name:'Skeleton', on:true}, {id:'muscle', name:'Back and abdominal wall muscles', on:false},
  {id:'organ', name:'Liver, spleen, bowel, pancreas', on:false}, {id:'fat', name:'Perirenal fat and Gerota\'s fascia', on:false},
  {id:'uro', name:'Kidneys, ureters, bladder, urethra', on:true}, {id:'adr', name:'Adrenal glands', on:true}, {id:'repro', name:'Prostate, seminal vesicles, testes', on:true},
  {id:'art', name:'Arteries', on:true}, {id:'vein', name:'Veins', on:true}, {id:'dev', name:'Lines, catheters and devices', on:true}];
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let renderer, scene, camera, controls, stage, raycaster = new THREE.Raycaster(), clock = new THREE.Clock();
export const G = {};
export const get = () => ({renderer, scene, camera, controls});

// ---------------- shared uniforms ----------------
export const U = {uT:{value:0}, uPale:{value:0}, uCong:{value:0}, uScar:{value:0}, uPyelo:{value:0}, uInf:{value:0}, uInfA:{value:new THREE.Vector2(0.4, 1.2)},
  uNecro:{value:0}, uGn:{value:0}, uHl:{value:0}, uUrine:{value:new THREE.Color(0xe8c84a)}, uUrineA:{value:0.55}, uOx:{value:0},
  uAp:{value:Array.from({length:15}, () => new THREE.Vector3())}, uAx:{value:Array.from({length:15}, () => new THREE.Vector3(0, 1, 0))}, uAl:{value:Array.from({length:15}, () => 1.8)}, uSkinA:{value:1}};
const NOISE = `
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*0.5+vn(p*2.03+3.1)*0.3+vn(p*4.07+7.7)*0.2; }
#ifdef R3D_NZ                                          // real3d.js brings a small picture of random numbers: 8 looks instead of 81 numbers worked out for every point
float cells(vec3 p){ vec3 i=floor(p-0.5), f=p-i; float d=1.0; for(int k=0;k<8;k++){ vec3 g=vec3(k&1,(k>>1)&1,k>>2); g+=texelFetch(r3dNz,ivec3(i+g)&31,0).yzw-f; d=min(d,dot(g,g)); } return sqrt(d); }
#else
float cells(vec3 p){ vec3 i=floor(p), f=fract(p); float d=1.0; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 o=vec3(hsh(i+g),hsh(i+g+7.1),hsh(i+g+3.3)); d=min(d,length(g+o-f)); } return d; }
#endif
`;
// kind-specific surface shading. Local (object) position vL is used so close-ups shade the same wherever they sit.
const SHADE = {
  kidney:`float n=fbm(vL*3.0); col*=0.86+0.22*n; float cv=abs(fbm(vL*0.9+1.3)-0.5); col=mix(col,col*vec3(0.62,0.5,0.62),smoothstep(0.022,0.0,cv)*0.55); float lb=cells(vL*0.42); col*=0.94+0.1*smoothstep(0.15,0.55,lb);
    float pet=step(0.93,hsh(floor(vL*14.0))); col=mix(col,vec3(0.45,0.03,0.04),pet*uGn*0.9);
    col=mix(col,vec3(0.86,0.72,0.62),uPale*0.45); col=mix(col,vec3(0.22,0.05,0.2),uCong*0.65);
    float ab=smoothstep(0.78,0.9,fbm(vL*1.7+2.0)); col=mix(col,vec3(0.93,0.86,0.55),ab*uPyelo*0.9);
    float gr=smoothstep(0.35,0.7,cells(vL*2.4)); col*=1.0-uScar*0.35*gr; col=mix(col,vec3(0.62,0.5,0.45),uScar*0.35);`,
  cortex:`float n=fbm(vL*5.0); col*=0.92+0.13*n;
    float glo=smoothstep(0.2,0.1,cells(vL*22.0)); col=mix(col,vec3(0.5,0.07,0.08),glo*0.45*(1.0-uPale*0.6));   // glomeruli: fine dark-red dots
    col*=1.0-0.07*smoothstep(0.25,0.12,cells(vL*9.0+3.0));
    float bd=1e9, bt=0.0, bL=1.0; vec3 br=vec3(0.0), bX=vec3(1.0,0.0,0.0);   // the nearest pyramid
    for (int i=0;i<15;i++){ vec3 w=vL-uAp[i]; float t=dot(w,uAx[i]); vec3 r=w-t*uAx[i]; float rl=length(r); if (t>-0.2 && t<uAl[i]+1.6 && rl<bd){ bd=rl; bt=t; bL=uAl[i]; br=r; bX=uAx[i]; } }
    vec3 e1=normalize(abs(bX.z)<0.9?cross(bX,vec3(0,0,1)):cross(bX,vec3(1,0,0)));
    float ray=sin(dot(br,e1)*30.0+fbm(vL*3.0)*3.0); float rays=smoothstep(bL-0.1,bL+0.15,bt)*(1.0-smoothstep(bL+0.7,bL+1.1,bt))*(1.0-smoothstep(1.2,1.8,bd));
    col*=1.0+0.06*ray*rays;   // medullary rays: faint streaks running on from the pyramid into the cortex
    float arc=1.0-smoothstep(0.0,0.05,abs(bt-bL-0.04)); col=mix(col,vec3(0.5,0.05,0.07),arc*0.5*smoothstep(0.25,0.7,fbm(vL*6.0+9.0))*(1.0-smoothstep(1.0,1.6,bd)));   // arcuate vessels along the base of the pyramid
    float pet=step(0.94,hsh(floor(vL*22.0))); col=mix(col,vec3(0.4,0.02,0.03),pet*uGn);
    col=mix(col,vec3(0.88,0.76,0.66),uPale*0.6); col=mix(col,vec3(0.25,0.05,0.22),uCong*0.6);
    float ab=smoothstep(0.74,0.86,fbm(vL*2.2+5.0)); col=mix(col,vec3(0.95,0.88,0.5),ab*uPyelo);
    float ang=atan(vL.y,vL.x-0.3); float wedge=smoothstep(0.02,0.0,abs(ang-uInfA.x)-uInfA.y*0.5);
    col=mix(col,vec3(0.94,0.87,0.68),wedge*uInf); col=mix(col,vec3(0.5,0.04,0.05),uInf*(1.0-smoothstep(0.0,0.07,abs(abs(ang-uInfA.x)-uInfA.y*0.5)))*0.85);   // pale wedge with a hemorrhagic rim
    float gr=smoothstep(0.35,0.7,cells(vL*3.0)); col*=1.0-uScar*0.3*gr; col=mix(col,vec3(0.6,0.48,0.44),uScar*0.3);`,
  med:`vec3 A=uAp[int(vPy+0.5)], X=uAx[int(vPy+0.5)]; float L=max(uAl[int(vPy+0.5)],0.3); vec3 w=vL-A; float t=dot(w,X); vec3 r=w-t*X;
    vec3 e1=normalize(abs(X.z)<0.9?cross(X,vec3(0,0,1)):cross(X,vec3(1,0,0)));
    float an=atan(dot(r,e1),t+0.15); float st=0.5+0.5*sin(an*160.0+fbm(vL*6.0)*2.5), st2=0.5+0.5*sin(an*420.0+fbm(vL*10.0)*3.0);   // the ducts and vessels converge on the papilla
    col*=0.78+0.26*st+0.1*st2; col*=0.9+0.15*fbm(vL*4.0);
    float q=clamp(t/L,0.0,1.0); col=mix(col,col*vec3(0.8,0.72,0.78),smoothstep(0.55,0.85,q)*0.45);   // outer stripe: darker, the vascular bundles
    col=mix(col,vec3(0.58,0.24,0.2),smoothstep(0.9,1.0,q+0.08*(fbm(vL*8.0)-0.5))*0.55);   // the base blends into the cortex, unevenly
    col=mix(col,vec3(0.3,0.04,0.12),uPale*0.45+uCong*0.5);
    float ab=smoothstep(0.7,0.9,st*fbm(vL*3.0+1.0)*1.8); col=mix(col,vec3(0.95,0.9,0.55),ab*uPyelo*0.8);
    float ang=atan(vL.y,vL.x-0.3); float wedge=smoothstep(0.02,0.0,abs(ang-uInfA.x)-uInfA.y*0.5); col=mix(col,vec3(0.86,0.78,0.6),wedge*uInf*0.9);`,
  pap:`vec3 A=uAp[int(vPy+0.5)], X=uAx[int(vPy+0.5)]; vec3 w=vL-A; float t=dot(w,X); vec3 r=w-t*X; float dd=length(w);
    vec3 e1=normalize(abs(X.z)<0.9?cross(X,vec3(0,0,1)):cross(X,vec3(1,0,0)));
    float an=atan(dot(r,e1),t+0.15); float st=0.5+0.5*sin(an*160.0+fbm(vL*6.0)*2.5), st2=0.5+0.5*sin(an*420.0+fbm(vL*10.0)*3.0);
    col*=0.78+0.26*st+0.1*st2; col*=0.9+0.15*fbm(vL*4.0);
    col=mix(col,vec3(0.72,0.56,0.54),(1.0-smoothstep(0.12,0.5,dd))*0.6);   // the papilla: pale at its tip
    col=mix(col,vec3(0.12,0.08,0.06),uNecro*(1.0-smoothstep(0.15,0.55,dd)));`,
  cal:`col*=0.9+0.12*fbm(vL*6.0);`,
  ure:`col*=0.88+0.14*fbm(vL*2.5); float ln=0.5+0.5*sin(vL.y*2.2+fbm(vL*1.5)*4.0); col*=0.95+0.07*ln;`,
  fat:`float lob=smoothstep(0.2,0.5,cells(vL*4.5)); col*=0.85+0.2*lob;`,
  skin:`\n#ifndef R3D_TONE\ncol*=0.93+0.1*fbm(vW*2.2);\n#endif\n`, bone:`col*=0.9+0.14*fbm(vW*4.0);`, organ:`col*=0.85+0.25*fbm(vW*3.0);`,
  muscle:`
#ifdef R3D_TONE
 col*=0.89;   // the fibers are drawn by real3d.js
#else
 float f=0.5+0.5*sin(dot(vW,vec3(0.4,3.0,0.3))*5.0+fbm(vW*2.0)*3.0); col*=0.78+0.22*f;
#endif
`,
  bladder:`float rg=fbm(vL*2.6); col*=0.82+0.3*rg;`, prost:`col*=0.85+0.2*fbm(vL*4.0); float g=smoothstep(0.2,0.05,cells(vL*5.0)); col=mix(col,col*1.2,g*0.5);`, plain:''};
function smat(kind, params) {
  const m = new THREE.MeshPhysicalMaterial(params);
  const med = kind === 'med' || kind === 'pap', ure = kind === 'ure';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vL;' + (ure ? '\nuniform float uT;' : '') + (med ? '\nattribute float aPy; varying float vPy;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;' + (med ? ' vPy = aPy;' : '') + (ure ? '\n{ float ph = fract(position.y * 0.045 + uT * 0.11); float pk = exp(-pow((ph - 0.5) * 9.0, 2.0)); float rl = exp(-pow((ph - 0.62) * 7.0, 2.0)); transformed -= normal * (0.16 * pk - 0.08 * rl); }' : ''))
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; varying vec3 vL; ${med ? 'varying float vPy;' : ''} uniform float uT,uPale,uCong,uScar,uPyelo,uInf,uNecro,uGn,uHl; uniform vec2 uInfA; uniform vec3 uAp[15]; uniform vec3 uAx[15]; uniform float uAl[15];` + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 col = diffuseColor.rgb; ${SHADE[kind] || ''} diffuseColor.rgb = col; }`);
  };
  m.customProgramCacheKey = () => 'ren-' + kind + (params.side === THREE.DoubleSide ? 'd' : '');
  return m;
}
// a kidney in the body gets its own copy of the disease uniforms so each side can differ
function kidMat(col) {
  const u = {uPale:{value:0}, uCong:{value:0}, uScar:{value:0}, uPyelo:{value:0}, uGn:{value:0}};
  const m = new THREE.MeshPhysicalMaterial({color:col, roughness:0.38, clearcoat:0.55, clearcoatRoughness:0.3, transparent:true, opacity:1});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvW = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vL; uniform float uT,uPale,uCong,uScar,uPyelo,uGn;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 col = diffuseColor.rgb; ${SHADE.kidney} diffuseColor.rgb = col; }`);
  };
  m.customProgramCacheKey = () => 'ren-kidbody'; m.userData.u = u; return m;
}
const MAT = {};
function mats() {
  MAT.skin = smat('skin', {color:0xd9a88c, roughness:0.62, sheen:0.4, sheenColor:new THREE.Color(0xffd0c0), transparent:true, opacity:0.42, depthWrite:false});
  MAT.bone = smat('bone', {color:0xe3d8c0, roughness:0.68, transparent:true, opacity:0.38, depthWrite:false});
  MAT.cart = smat('bone', {color:0xb5c2bc, roughness:0.45, transparent:true, opacity:0.45, depthWrite:false});
  MAT.muscle = smat('muscle', {color:0x9c3a32, roughness:0.55, clearcoat:0.2, transparent:true, opacity:0.5, depthWrite:false});
  MAT.organ = smat('organ', {color:0xa65a4e, roughness:0.45, clearcoat:0.3, transparent:true, opacity:0.28, depthWrite:false});
  MAT.pfat = smat('fat', {color:0xf2d27a, roughness:0.55, transparent:true, opacity:0.32, depthWrite:false});
  MAT.gerota = new THREE.MeshPhysicalMaterial({color:0xdfe6ea, roughness:0.3, transparent:true, opacity:0.16, depthWrite:false, side:THREE.DoubleSide});
  MAT.art = new THREE.MeshPhysicalMaterial({color:0xb3170f, roughness:0.3, clearcoat:0.7});
  MAT.vein = new THREE.MeshPhysicalMaterial({color:0x3b2a7a, roughness:0.32, clearcoat:0.6});
  MAT.pvein = new THREE.MeshPhysicalMaterial({color:0x6b3a6a, roughness:0.35, clearcoat:0.6});
  MAT.ureter = smat('ure', {color:0xe8c6a8, roughness:0.35, clearcoat:0.5, transparent:true, opacity:1});
  MAT.bladder = smat('bladder', {color:0xe5b9a0, roughness:0.42, clearcoat:0.45, transparent:true, opacity:0.8, depthWrite:false});
  MAT.prostate = smat('prost', {color:0xc98a6c, roughness:0.5, clearcoat:0.3});
  MAT.adr = smat('organ', {color:0xd9a441, roughness:0.45, clearcoat:0.35});
  MAT.repro = smat('organ', {color:0xd6a28e, roughness:0.45, clearcoat:0.3});
  // close-ups
  MAT.kcortex = smat('cortex', {color:0xa3483a, roughness:0.5, clearcoat:0.35, clearcoatRoughness:0.4});
  MAT.kmed = smat('med', {color:0x7a1f22, roughness:0.48, clearcoat:0.35});
  MAT.kpap = smat('pap', {color:0x87383a, roughness:0.45, clearcoat:0.4});
  MAT.kcal = smat('cal', {color:0xf0d6c4, roughness:0.32, clearcoat:0.7});
  MAT.kcalw = smat('cal', {color:0xead0bc, roughness:0.32, clearcoat:0.7});
  MAT.kurine = new THREE.MeshPhysicalMaterial({color:0xe8c84a, roughness:0.08, clearcoat:1, transparent:true, opacity:0.55, depthWrite:false});
  MAT.kfat = smat('fat', {color:0xf0cd6a, roughness:0.5, clearcoat:0.3, transparent:true, opacity:0.5, depthWrite:false});
  MAT.kcaps = smat('kidney', {color:0x8e3328, roughness:0.32, clearcoat:0.75, clearcoatRoughness:0.25, transparent:true, opacity:1});
  MAT.kart = new THREE.MeshPhysicalMaterial({color:0xd0201a, roughness:0.3, clearcoat:0.7});
  MAT.kvein = new THREE.MeshPhysicalMaterial({color:0x3a3a9a, roughness:0.3, clearcoat:0.7});
  MAT.bwall = smat('bladder', {color:0xe0a990, roughness:0.45, clearcoat:0.5, side:THREE.DoubleSide});
  MAT.btrig = smat('plain', {color:0xf2c8b6, roughness:0.25, clearcoat:0.8});
  MAT.bneck = smat('muscle', {color:0xb04a40, roughness:0.45, clearcoat:0.3});
  MAT.ptz = smat('prost', {color:0xd9a37e, roughness:0.5, clearcoat:0.3});
  MAT.pcz = smat('prost', {color:0xb77d6a, roughness:0.5, clearcoat:0.3});
  MAT.ppz = smat('prost', {color:0xc8917a, roughness:0.5, clearcoat:0.3});
  MAT.pafs = smat('muscle', {color:0xa85a50, roughness:0.5});
  MAT.bsph = smat('muscle', {color:0xa0322c, roughness:0.45, clearcoat:0.3});
  MAT.bsv = smat('organ', {color:0xd8b08e, roughness:0.4, clearcoat:0.4});
  MAT.bveru = smat('plain', {color:0xf0b0a0, roughness:0.3, clearcoat:0.6});
  MAT.bejd = new THREE.MeshPhysicalMaterial({color:0xf5e6c8, roughness:0.4});
  MAT.burine = new THREE.MeshPhysicalMaterial({color:0xe8c84a, roughness:0.05, clearcoat:1, transparent:true, opacity:0.1, depthWrite:false});
  MAT.dev = new THREE.MeshPhysicalMaterial({color:0xf3f6f8, roughness:0.3, clearcoat:0.8});
  MAT.devY = new THREE.MeshPhysicalMaterial({color:0xffd24a, roughness:0.35, clearcoat:0.6});
  MAT.devB = new THREE.MeshPhysicalMaterial({color:0x58b7ff, roughness:0.35, clearcoat:0.6});
  MAT.devR = new THREE.MeshPhysicalMaterial({color:0xff5b4a, roughness:0.35, clearcoat:0.6});
  MAT.balloon = new THREE.MeshPhysicalMaterial({color:0xcfe9ff, roughness:0.15, clearcoat:1, transparent:true, opacity:0.75});
  MAT.cyst = new THREE.MeshPhysicalMaterial({color:0xe2c97e, roughness:0.08, clearcoat:1, transparent:true, opacity:0.8, side:THREE.DoubleSide});
  MAT.tumor = smat('organ', {color:0xe0b24a, roughness:0.6});
  MAT.clot = smat('organ', {color:0x4a0a0c, roughness:0.75});
  MAT.hl = new THREE.MeshBasicMaterial({color:0x2bc4e0, transparent:true, opacity:0.35, depthWrite:false});
}
// the organs around the kidneys, each in its own color
const ORGANS = {liver:0x7d2c20, spleen:0x6e2a34, pancreas:0xd6a084, duodenum:0xd49c84, colon:0xd8aa94, stomach:0xd79f8e, gallbladder:0x5d7d46, rectum:0xcf9884};
function organMat(name) {
  const k = Object.keys(ORGANS).find(k => name.toLowerCase().includes(k)); if (!k) return MAT.organ;
  return MAT['o_' + k] || (MAT['o_' + k] = smat('organ', {color:ORGANS[k], roughness:0.45, clearcoat:0.3, transparent:true, opacity:0.28, depthWrite:false}));
}
const LAYER_OF = {skin:'skin', bone:'bone', cart:'bone', muscle:'muscle', organ:'organ', pfat:'fat', gerota:'fat', art:'art', vein:'vein', pvein:'vein'};

// ---------------- setup ----------------
export function init(el) {
  stage = el;
  renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance', preserveDrawingBuffer:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=961').then(m => m.tune(renderer)).catch(() => {}); renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.prepend(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.05, 2000); camera.position.set(0, 100, 140);
  controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, 98, 8); controls.enableDamping = true; controls.dampingFactor = 0.09;
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.minDistance = 0.5; controls.maxDistance = 600; controls.zoomToCursor = true;
  const es = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 32, 16), cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 50, c = 0.06 + 0.32 * Math.max(0, y) ** 1.5; cols.push(c * 1.02, c, c * 0.97); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  es.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({side:THREE.BackSide, vertexColors:true})));
  for (const [x, y, z, w, h, k] of [[0, 30, 30, 40, 14, 2.4], [-38, 12, -10, 10, 30, 1.2], [36, 8, 12, 12, 26, 0.9]]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:new THREE.Color(k, k * 0.97, k * 0.92), side:THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b);
  }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const bg = bc.getContext('2d'), gr = bg.createRadialGradient(128, 110, 10, 128, 128, 190);
  gr.addColorStop(0, '#1d2731'); gr.addColorStop(0.55, '#10161d'); gr.addColorStop(1, '#06080b'); bg.fillStyle = gr; bg.fillRect(0, 0, 256, 256);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bt;
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2a22, 0.8));
  const key = new THREE.DirectionalLight(0xfff3e6, 1.8); key.position.set(80, 160, 200); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd2ff, 1.0); rim.position.set(-120, 120, -160); scene.add(rim);
  const head = new THREE.DirectionalLight(0xffffff, 0.8); camera.add(head); head.position.set(0, 0, 1); scene.add(camera);
  for (const k of ['body', 'kidney', 'kidneyH', 'bladder', 'lobule', 'nephron', 'dev']) { G[k] = new THREE.Group(); G[k].name = k; scene.add(G[k]); }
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
  const meta = await (await fetch('meta.json?v=2')).json(); S.meta = meta;
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=961')).unpackMesh('renal.mpk?v=6', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('renal.bin?v=3'); if (!res.ok || /html/.test(res.headers.get('content-type') || '')) res = null; } catch (e) { res = null; }
    if (!res) {   // packed copy (gzip + base64) for hosts that cannot serve .bin files
      onProgress(0.2); const b64 = (await import('./renalbin.js')).default; onProgress(0.6);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      res = new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')));
    }
    const total = +res.headers.get('content-length') || 4923386;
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
    if (attr) g.setAttribute('aPy', new THREE.BufferAttribute(Float32Array.from(attr), 1));
    g.computeVertexNormals(); g.computeBoundingBox();
    const part = {...p, geo:g}; S.parts.push(part); S.byId[p.id] = part; if (p.k) S.byK[p.k] = part;
  }
  meta.kid.pyr.forEach((P, i) => { U.uAp.value[i].fromArray(P.apex); U.uAx.value[i].fromArray(P.d); });
  { const om = S.byId.k_om, pa = om && om.geo.attributes.position.array, ap = om && om.geo.attributes.aPy && om.geo.attributes.aPy.array, Lp = U.uAl.value;   // how long each pyramid is, apex to base
    if (ap) { for (let i = 0; i < 15; i++) Lp[i] = 0.3; for (let i = 0; i < ap.length; i++) { const k = ap[i] | 0, P = meta.kid.pyr[k]; if (!P) continue; const t = (pa[i * 3] - P.apex[0]) * P.d[0] + (pa[i * 3 + 1] - P.apex[1]) * P.d[1] + (pa[i * 3 + 2] - P.apex[2]) * P.d[2]; if (t > Lp[k]) Lp[k] = t; } } }
  build(); onProgress(1);
  applyLayers(); setLevel('body', true); emit('loaded');
}
const URO_MAT = {ureR:'ureter', ureL:'ureter', bladder:'bladder', urethra:'ureter', prostate:'prostate', svR:'repro', svL:'repro', adrR:'adr', adrL:'adr', tesR:'repro', tesL:'repro'};
const URO_LAYER = {adrR:'adr', adrL:'adr', prostate:'repro', svR:'repro', svL:'repro', tesR:'repro', tesL:'repro'};
function build() {
  for (const p of S.parts) {
    let m, grp = G.body, layer = LAYER_OF[p.c];
    if (p.kz) { grp = p.kz === 'normal' ? G.kidney : p.kz === 'hydro' ? G.kidneyH : G.bladder; m = MAT[p.c]; layer = null; }
    else if (p.c === 'uro') {
      if (p.k === 'kidR' || p.k === 'kidL') { m = kidMat(0x8e3328); p.kmat = m; }
      else m = MAT[URO_MAT[p.k]];
      layer = URO_LAYER[p.k] || 'uro';
    } else m = p.c === 'organ' ? organMat(p.name || p.n || '') : MAT[p.c];
    if (!m) continue;
    const mesh = new THREE.Mesh(p.geo, m); mesh.userData.part = p; p.mesh = mesh; p.layer = layer;
    if (p.c === 'skin') mesh.renderOrder = 6; else if (p.c === 'gerota' || p.c === 'pfat') mesh.renderOrder = 5; else if (p.c === 'organ' || p.c === 'muscle') mesh.renderOrder = 4;
    else if (p.c === 'kurine' || p.c === 'burine') mesh.renderOrder = 3; else if (p.c === 'kfat') mesh.renderOrder = 2;
    if (p.k === 'bladder') mesh.renderOrder = 3;
    grp.add(mesh);
  }
  // kidneys in the body: anatomical centre (for scaling) and the ureter centre lines (for stones and stents)
  for (const k of ['kidR', 'kidL', 'bladder', 'prostate']) { const p = S.byK[k]; if (p) { p.c0 = p.geo.boundingBox.getCenter(new THREE.Vector3()); } }
  S.ureLine = {R:centreLine(S.byK.ureR), L:centreLine(S.byK.ureL)};
  S.urethraLine = centreLine(S.byK.urethra, true);
  G.kidney.userData.home = {t:[-0.3, -0.4, 0], d:17}; G.kidneyH.userData.home = G.kidney.userData.home; G.bladder.userData.home = {t:[0, -0.6, 0], d:19};
}
// centre line of a tubular mesh: mean of vertices in slices along its long (vertical) axis, top first
function centreLine(p, byLen) {
  if (!p) return [];
  const a = p.geo.attributes.position.array, n = a.length / 3, b = p.geo.boundingBox, bins = 28, acc = Array.from({length:bins}, () => [0, 0, 0, 0]);
  for (let i = 0; i < n; i++) { const y = a[i * 3 + 1]; const k = clamp(Math.floor((b.max.y - y) / (b.max.y - b.min.y + 1e-6) * bins), 0, bins - 1); acc[k][0] += a[i * 3]; acc[k][1] += y; acc[k][2] += a[i * 3 + 2]; acc[k][3]++; }
  return acc.filter(c => c[3]).map(c => new THREE.Vector3(c[0] / c[3], c[1] / c[3], c[2] / c[3]));
}
export function along(line, u) { if (!line.length) return new THREE.Vector3(); const f = clamp(u, 0, 1) * (line.length - 1), i = Math.floor(f), j = Math.min(i + 1, line.length - 1); return line[i].clone().lerp(line[j], f - i); }

// ---------------- layers and levels ----------------
export function setLayer(id, v) { S.layer[id] = v; applyLayers(); }
export function applyLayers() {
  const iso = S.focus && S.focus.mode === 'hide';
  for (const p of S.parts) if (p.mesh && !p.kz) p.mesh.visible = iso ? kept(p) : !!S.layer[p.layer] || (!!S.focus && kept(p));
  if (S.graft) S.graft.visible = !iso || S.focus.keys.has('graft') || S.focus.keys.has('kidR');
  G.dev.visible = S.layer.dev;
  // kidney close-up options
  for (const g of [G.kidney, G.kidneyH]) g.children.forEach(m => {
    const c = m.userData.part?.c; if (!c) return;
    if (c === 'kcaps') m.visible = !S.kidCut;
    else if (c === 'kart' || c === 'kvein') m.visible = S.kidVes;
    else if (c === 'kfat') m.visible = S.kidFat && S.kidCut;
    else if (c === 'kcalw') m.visible = true;
    else m.visible = S.kidCut;
  });
  if (S.cl) for (const o of S.cl) o.visible = S.kidCut || o.userData.always;
  emit('layers');
}
export const LEVELS = {body:'Whole body', kidney:'Kidney cut open', lobule:'Lobe', nephron:'Nephron', bladder:'Bladder'};
export function setLevel(l, snap) {
  S.level = l;
  G.body.visible = G.dev.visible = l === 'body'; if (l === 'body') G.dev.visible = S.layer.dev;
  G.kidney.visible = l === 'kidney' && !S.hydroView; G.kidneyH.visible = l === 'kidney' && S.hydroView;
  G.bladder.visible = l === 'bladder'; G.nephron.visible = l === 'nephron'; G.lobule.visible = l === 'lobule';
  if (S.clG) S.clG.visible = l === 'kidney';
  controls.minDistance = l === 'body' ? 3 : 0.3;
  home(snap); emit('level', l);
}
export function setHydro(v) { S.hydroView = v; if (S.level === 'kidney') setLevel('kidney', true); }
export const VIEWS = {
  body:[['Front', [0, 96, 8], [0, 0, 1], 70], ['Back', [0, 100, 6], [0, 0, -1], 62], ['Right flank', [-4, 104, 7], [-1, 0, 0.15], 40], ['Kidneys', [0, 105, 7], [0, 0.05, 1], 30],
    ['From behind (surgeon)', [-2, 105, 6], [0, 0.25, -1], 30], ['Pelvis', [0, 80, 10], [0, 0.15, 1], 26], ['Top down', [0, 100, 8], [0, 1, 0.05], 55]],
  kidney:[['Cut face', [-0.3, -0.4, 0], [0, 0, 1], 17], ['Hilum', [-3, 0, 0], [-1, 0, 0.35], 11], ['Upper pole', [0, 3.2, 0], [0.1, 0.4, 1], 9], ['Papilla close-up', [-1.2, 1.3, 0], [0, 0, 1], 4.5], ['Behind', [0, 0, 0], [0.1, 0, -1], 17]],
  bladder:[['Inside (trigone)', [0, -0.6, -1], [0, 0.05, 1], 15], ['Outlet and prostate', [0, -3.2, 0], [0, 0, 1], 8.5], ['Side', [0, -1, -0.5], [-1, 0, 0.25], 17]],
  lobule:[['Whole lobe', null, [0, 0, 1], 0], ['Cortex and lobule', 'cortex', [0.1, 0.05, 1], 0], ['Medulla', 'med', [0.1, 0, 1], 0], ['Papilla and calyx', 'pap', [0.15, -0.2, 1], 0], ['Juxtamedullary glomerulus', 'jga', [0.2, 0.15, 1], 0], ['From the side', null, [1, 0.1, 0.25], 0]],
  nephron:[['Whole nephron', null, [0, 0, 1], 0], ['Glomerulus', 'glom', [0.2, 0.1, 1], 0], ['Proximal tubule', 'pct', [0.15, 0.2, 1], 0], ['Loop of Henle', 'tal', [0.15, 0, 1], 0], ['Distal tubule', 'dct', [0.1, 0.3, 1], 0], ['Collecting duct', 'cd', [0.1, 0, 1], 0]]};
export function home(snap) { const v = VIEWS[S.level][0]; view(v, snap); }
export function view(v, snap) {
  let [, t, dir, d] = v;
  if (S.level === 'nephron') { const b = S.nephBox?.(t); if (!b) return; t = b.c; d = b.d; }
  if (S.level === 'lobule') { const b = S.lobBox?.(t); if (!b) return; t = b.c; d = b.d; }
  if (S.level === 'body' && camera.aspect < 0.8) d *= 1.35;
  if (S.level !== 'body' && camera.aspect < 0.8) d *= S.level === 'nephron' || S.level === 'lobule' ? 1.12 : 1.45;
  const tv = new THREE.Vector3(...t), dv = new THREE.Vector3(...dir).normalize();
  flyTo(tv, tv.clone().add(dv.multiplyScalar(d)), snap);
}
let fly = null;
export function stopFly() { fly = null; }
export function flyTo(target, pos, snap) {
  if (snap) { controls.target.copy(target); camera.position.copy(pos); controls.update(); fly = null; return; }
  fly = {t0:performance.now(), dur:900, a:controls.target.clone(), b:target.clone(), pa:camera.position.clone(), pb:pos.clone()};
}
// best view of a mesh: look at its centre from the front (or from the side its normal faces) at a distance that fits it
export function focusMesh(mesh, dirHint) {
  const b = new THREE.Box3().setFromObject(mesh); if (b.isEmpty()) return;
  const c = b.getCenter(new THREE.Vector3()), r = Math.max(0.4, b.getSize(new THREE.Vector3()).length() * 0.5);
  let dir = dirHint ? new THREE.Vector3(...dirHint) : camera.position.clone().sub(controls.target);
  if (!dirHint && S.level === 'body') { dir.set(c.x * 0.02, 0.1, 1); if (mesh.userData.part?.layer === 'adr' || /kid/.test(mesh.userData.part?.k || '')) dir.set(c.x > 0 ? 0.35 : -0.35, 0.1, 1); }
  if (!dirHint && S.level !== 'body') dir.set(0.05, 0.05, 1);
  dir.normalize(); const d = Math.max(r * (S.level === 'body' ? 3.4 : 2.6), S.level === 'body' ? 24 : 2.5) * (camera.aspect < 0.8 ? 1.4 : 1);
  flyTo(c, c.clone().add(dir.multiplyScalar(d)));
}
export function findMesh(key) {
  const p = S.byK[key] || S.byId[key]; if (p?.mesh) return p.mesh;
  for (const g of [G.kidney, G.bladder, G.lobule, G.nephron]) { let hit = null; g.traverse(o => { if (!hit && ((o.userData.part && (o.userData.part.k === key || o.userData.part.id === key)) || o.userData.info?.k === key)) hit = o; }); if (hit) return hit; }
  return null;
}
// highlight: a translucent cyan shell on the picked mesh
let hlMesh = null;
export function highlight(mesh) {
  if (hlMesh) { hlMesh.parent?.remove(hlMesh); hlMesh = null; }
  if (!mesh || !mesh.geometry) return;
  hlMesh = new THREE.Mesh(mesh.geometry, MAT.hl); hlMesh.renderOrder = 9; hlMesh.raycast = () => {};
  mesh.updateWorldMatrix(true, false); hlMesh.matrixAutoUpdate = false; hlMesh.matrix.copy(mesh.matrixWorld); hlMesh.scale.setScalar(1); scene.add(hlMesh);
  hlMesh.userData.src = mesh; hlMesh.userData.t0 = performance.now();
}

// ---------------- isolate and outline ----------------
// setFocus(keys, {mode, outline}): keep the named body parts (by key, or a class such as 'art'), and hide everything
// else (mode 'hide') or turn it into faint glass (mode 'ghost'). The kept parts listed in outline get a glowing rim.
// Case findings (stones, clots, masses) and devices are never hidden.
S.isoOn = true; S.isoMode = 'hide';
const GHOST = ghostMaterial(THREE, {color:0xd8c4bc, opacity:0.08});   // glass rims (ghostglass.js): the flat tint stacked into gray slabs
function kept(p) { const F = S.focus; return !F || F.keys.has(p.k) || F.keys.has(p.c) || !!(F.re && F.re.test(p.n || '')); }
export function setFocus(keys, spec = {}) {
  const on = !!keys && S.isoOn !== false;
  S.focus = on ? {keys:new Set(keys), mode:spec.mode || S.isoMode, outline:spec.outline ?? keys, src:[keys, spec], re:spec.re || null} : null;
  const ghost = S.focus && S.focus.mode === 'ghost';
  for (const p of S.parts) if (p.mesh && !p.kz) {
    if (!p.mesh.userData.matF) p.mesh.userData.matF = p.mesh.material;
    p.mesh.material = ghost && !kept(p) ? GHOST : p.mesh.userData.matF;
  }
  applyLayers(); outline(S.focus ? S.focus.outline : (spec.outline || []));
  emit('focus', S.focus);
}
export function refocus() { if (S.focus) setFocus(...S.focus.src); else if (S.lastFocus) setFocus(...S.lastFocus); }
const OUT = [];
function outMat() {
  const m = new THREE.MeshBasicMaterial({color:0x40e8ff, side:THREE.BackSide, transparent:true, opacity:0.9, depthWrite:false});
  m.userData.w = {value:0.2};
  m.onBeforeCompile = sh => { sh.uniforms.uW = m.userData.w; sh.vertexShader = 'uniform float uW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * uW;'); };
  m.customProgramCacheKey = () => 'ren-outline'; return m;
}
// a glowing rim round each named part (keys) or mesh (objects)
export function outline(names) {
  for (const o of OUT) o.parent?.remove(o); OUT.length = 0;
  const want = new Set(names.filter(n => typeof n === 'string'));
  const add = mesh => {
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere(); const r = mesh.geometry.boundingSphere.radius;
    const m = outMat(), w = Math.min(0.38, Math.max(0.06, r * 0.035)), o = new THREE.Mesh(mesh.geometry, m);
    o.onBeforeRender = () => { m.userData.w.value = w * (1 + 0.3 * Math.sin(S.t * 4)); };
    o.raycast = () => {}; o.renderOrder = 1; mesh.add(o); OUT.push(o);
  };
  for (const p of S.parts) if (p.mesh && !p.kz && (want.has(p.k) || want.has(p.c))) add(p.mesh);
  for (const n of names) if (n && n.isMesh) add(n);
  if (want.has('graft') && S.graft) S.graft.traverse(o => { if (o.isMesh && o.userData.info?.k === 'graft') add(o); });
}
// frame a set of meshes or a box from a direction
export function frameObjects(objs, dir = [0, 0.1, 1], k = 2.4, minD = 18) {
  const b = new THREE.Box3(); for (const o of objs) if (o) o.traverse(x => { if (x.isMesh && !x.userData.fx && x.geometry) { x.updateWorldMatrix(true, false); x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld)); } }); if (b.isEmpty()) return;
  const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() * 0.5;
  const d = Math.max(minD, r * k) * (camera.aspect < 0.8 ? 1.45 : 1);
  const t = c.clone(); t.y -= d * 0.07; flyTo(t, t.clone().add(new THREE.Vector3(...dir).normalize().multiplyScalar(d)));
}
export function devMesh(k) { let g = null; for (const c of G.dev.children) { let hit = false; c.traverse(x => { if (x.userData.dev === k) hit = true; }); if (hit) g = c; } return g; }
// ---------------- picking ----------------
function hookPick() {
  const el = renderer.domElement; let down = null;
  el.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointerup', e => {
    if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; const quick = dx * dx + dy * dy < 64 && performance.now() - down[2] < 600; down = null;
    if (!quick) return;
    const r = el.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(m, camera);
    const grp = {body:[G.body, G.dev], kidney:[S.hydroView ? G.kidneyH : G.kidney, S.clG].filter(Boolean), bladder:[G.bladder], lobule:[G.lobule], nephron:[G.nephron]}[S.level];
    const hits = raycaster.intersectObjects(grp, true).filter(h => h.object.visible && visibleChain(h.object) && (h.object.userData.part || h.object.userData.dev || h.object.userData.info));
    // skip the see-through skin, fascia and fat when something more specific lies behind it
    const pref = hits.find(h => !['skin', 'gerota', 'pfat', 'kfat', 'kurine', 'burine', 'organ'].includes(h.object.userData.part?.c)) || hits[0];
    glowHit(pref?.object, pref?.object?.userData.part?.c === 'skin');
    if (pref) emit('pick', {obj:pref.object, point:pref.point}); else emit('pick', null);
  });
}
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }

// ---------------- case visuals ----------------
// vis: {kid:{side:'R'|'L'|'both', pale, cong, scar, pyelo, infarct, necro, gn, cysts, tumor, shrink, swell}, hydro:'R'|'L'|'both',
//       stones:[{at:'calyx'|'pelvis'|'staghorn'|'upj'|'mid'|'uvj'|'bladder', side, type:'caox'|'uric'|'struvite'|'cystine'}],
//       bladder:{dist, clot, bph, rupture}, urine:'#hex', urineA, dev:[...] }
const extra = new THREE.Group(); let extraK = new THREE.Group(), extraB = new THREE.Group();
export function setVis(vis = {}) {
  S.vis = vis; const kv = vis.kid || {};
  for (const k of ['uPale', 'uCong', 'uScar', 'uPyelo', 'uGn', 'uNecro', 'uInf']) U[k].value = 0;
  const lvl = x => x == null ? 0 : x === true ? 1 : x;
  U.uPale.value = lvl(kv.pale); U.uCong.value = lvl(kv.cong); U.uScar.value = lvl(kv.scar); U.uPyelo.value = lvl(kv.pyelo); U.uGn.value = lvl(kv.gn); U.uNecro.value = lvl(kv.necro); U.uInf.value = lvl(kv.infarct);
  if (kv.infA) U.uInfA.value.set(...kv.infA);
  // body kidneys: per side
  for (const [k, sd] of [['kidR', 'R'], ['kidL', 'L']]) {
    const p = S.byK[k]; if (!p) continue; const hit = kv.side === 'both' || kv.side === sd || (!kv.side && Object.keys(kv).length);
    const u = p.kmat.userData.u; u.uPale.value = hit ? U.uPale.value : 0; u.uCong.value = hit ? U.uCong.value : 0; u.uScar.value = hit ? U.uScar.value : 0; u.uPyelo.value = hit ? U.uPyelo.value : 0; u.uGn.value = hit ? U.uGn.value : 0;
    const sc = hit ? (kv.shrink ? 1 - 0.28 * lvl(kv.shrink) : 1) * (kv.swell ? 1 + 0.12 * lvl(kv.swell) : 1) * (kv.cysts ? 1 + 0.45 * lvl(kv.cysts) : 1) : 1;
    scaleAbout(p.mesh, p.c0, sc);
  }
  const ksc = (kv.shrink ? 1 - 0.3 * lvl(kv.shrink) : 1) * (kv.swell ? 1 + 0.08 * lvl(kv.swell) : 1) * (kv.cysts ? 1 + 0.22 * lvl(kv.cysts) : 1);
  G.kidney.scale.setScalar(ksc); G.kidneyH.scale.setScalar(ksc);
  S.hydroView = vis.hydroK ?? !!vis.hydro;
  // urine colour
  const uc = new THREE.Color(vis.urine || '#e8c84a'); MAT.kurine.color.copy(uc); MAT.burine.color.copy(uc); MAT.kurine.opacity = vis.urineA ?? 0.55;
  // bladder distension and BPH
  const bd = vis.bladder || {};
  if (S.byK.bladder) { const p = S.byK.bladder; p.mesh.scale.setScalar(1); p.mesh.position.set(0, 0, 0); const s = 1 + 0.9 * lvl(bd.dist); const c0 = p.c0.clone(); c0.y = p.geo.boundingBox.min.y; scaleAbout(p.mesh, c0, s); }
  if (S.byK.prostate) scaleAbout(S.byK.prostate.mesh, S.byK.prostate.c0, 1 + 0.7 * lvl(bd.bph));
  const tz = S.byId.b_tz?.mesh; if (tz) { tz.scale.setScalar(1 + 0.55 * lvl(bd.bph)); tz.position.set(0, -2.86 * (1 - tz.scale.x), 0.25 * (1 - tz.scale.x)); }
  // stones, cysts, tumour, clot
  for (const g of [extra, extraK, extraB]) { g.parent?.remove(g); g.clear(); }
  extraK = new THREE.Group(); extraB = new THREE.Group();
  G.body.add(extra); G.kidney.add(extraK); G.bladder.add(extraB);
  const kgH = new THREE.Group(); extraK.userData.h = kgH; G.kidneyH.add(kgH);
  for (const st of vis.stones || []) placeStone(st);
  graft(vis.graft);
  if (kv.necro) {   // papillary necrosis: dead, dark papillary tips in the close-up, and one sloughed papilla in the pelvis
    const nm = new THREE.MeshPhysicalMaterial({color:0x3a2418, roughness:0.85});
    const put = (g, pyr) => { pyr.slice(0, 15).forEach((P, i) => { if (i % 2 && kv.necro < 1) return; const m = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 12), nm); const d = new THREE.Vector3(...P.d).normalize(); m.position.set(P.apex[0] - d.x * 0.22, P.apex[1] - d.y * 0.22, 0.12); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().negate()); tag(m, 'Necrotic papilla', 'papnec', 'The papillary tip has died: it turns gray-black, separates and can slough into the calyx and ureter, where it blocks like a stone. The papilla is at the end of the vasa recta, the most oxygen-poor tissue in the body.'); g.add(m); }); };
    put(extraK, S.meta.kid.pyr); if (S.meta.kidh?.pyr) put(extraK.userData.h, S.meta.kidh.pyr);
    const sl = rock(0.45, 0.35, nm); sl.position.set(-2.6, -0.4, 0.5); tag(sl, 'Sloughed papilla in the renal pelvis', 'papnec', 'A sloughed papilla can pass down the ureter (colic, hematuria, sometimes passed as tissue in the urine) or block it. Send any passed tissue for histology.'); extraK.add(sl);
  }
  bodyFindings(vis);
  if (kv.cysts) cysts(lvl(kv.cysts), kv.side || 'both', kv.cystBleed);
  if (kv.gas) gas(lvl(kv.gas), kv.side || 'L');
  if (kv.tumor) tumour(kv.side || 'R');
  if (bd.clot) { const m = rock(0.9, 0.5, MAT.clot); m.position.copy(S.byK.bladder.c0).add(new THREE.Vector3(0.4, -0.8, -0.5)); tag(m, 'Clot in the bladder', 'clot'); extra.add(m); const m2 = rock(1.3, 0.4, MAT.clot); m2.position.set(0.6, -0.4, -1.6); tag(m2, 'Clot in the bladder', 'clot'); extraB.add(m2); }
  if (bd.tumor) {   // papillary urothelial carcinoma: a frond-like growth on the left lateral wall (close-up) and a filling defect in the body bladder
    const tm = new THREE.MeshPhysicalMaterial({color:0xd8826e, roughness:0.55, clearcoat:0.3}), info = 'Papillary urothelial carcinoma: fronds of tumor with fibrovascular cores grow into the lumen and bleed (painless hematuria). Muscle invasion (T2 or more) decides between TURBT with intravesical therapy and radical treatment.';
    const g = new THREE.Group(); g.position.set(2.9, 1.0, -1.9); const base = rock(0.7, 0.3, tm); base.scale.set(1, 1, 0.6); g.add(tag(base, 'Bladder cancer (papillary)', 'blca', info));
    const rr = mulberry(5); for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.45 + rr() * 0.4, 4, 8), tm); const a = rr() * Math.PI * 2, b = rr() * 1.2; f.position.set(-0.3 - Math.cos(b) * 0.5, Math.sin(a) * 0.55 * Math.sin(b), Math.cos(a) * 0.55 * Math.sin(b)); f.lookAt(f.position.clone().multiplyScalar(3).add(new THREE.Vector3(-1, 0, 0))); f.rotateX(Math.PI / 2); g.add(tag(f, 'Bladder cancer (papillary)', 'blca', info)); }
    extraB.add(g); const bm = rock(0.8, 0.35, tm); bm.position.copy(S.byK.bladder.c0).add(new THREE.Vector3(1.6, 0.4, -0.4)); tag(bm, 'Bladder cancer (papillary)', 'blca', info); extra.add(bm);
  }
  if (bd.pca) {   // prostate adenocarcinoma: a hard nodule in the posterior peripheral zone (where the finger meets it)
    const tm = new THREE.MeshPhysicalMaterial({color:0xe8d6a8, roughness:0.8}), info = 'Adenocarcinoma in the peripheral zone: hard, irregular and felt on rectal examination. Spreads through the capsule to the seminal vesicles, to pelvic nodes and to bone (sclerotic metastases, via the vertebral venous plexus).';
    const n = rock(0.62, 0.3, tm); n.position.set(-1.2, -4.0, -1.45); n.material = tm.clone(); n.material.depthTest = false; n.material.transparent = true; n.renderOrder = 12; tag(n, 'Prostate cancer (peripheral zone)', 'pca', info); extraB.add(n);
    const nb = rock(0.4, 0.3, tm); nb.position.copy(S.byK.prostate.c0).add(new THREE.Vector3(-0.5, -0.2, -0.7)); tag(nb, 'Prostate cancer (peripheral zone)', 'pca', info); extra.add(nb);
  }
  if (bd.rupture) {   // extraperitoneal rupture with a pelvic fracture: haematoma and extravasated urine around the bladder base and prostate
    const hm = new THREE.MeshPhysicalMaterial({color:0x8a1020, roughness:0.5, transparent:true, opacity:0.55, depthWrite:false});
    const c0 = S.byK.bladder.c0;
    for (const [dx, dy, dz, r] of [[0, -1.6, 1.4, 2.4], [-1.9, -1.2, 0.4, 1.7], [1.8, -1.4, 0.6, 1.6], [0, -3, 0.2, 1.5]]) { const m = rock(r, 0.3, hm); m.position.copy(c0).add(new THREE.Vector3(dx, dy, dz)); m.scale.set(1.2, 0.8, 1); tag(m, 'Pelvic hematoma and extravasated urine', 'rupt', 'Extraperitoneal bladder rupture (about 85%, with pelvic fractures): urine and blood leak into the space of Retzius around the bladder base and prostate. CT cystogram shows flame-shaped contrast around the bladder. Intraperitoneal rupture (dome, full bladder, blow to the lower abdomen) leaks into the peritoneal cavity and needs surgery.'); m.renderOrder = 8; extra.add(m); }
    const tear = rock(0.7, 0.6, MAT.clot); tear.position.copy(c0).add(new THREE.Vector3(1.6, -0.6, 1.5)); tag(tear, 'Tear in the bladder wall', 'rupt'); extra.add(tear);
  }
  if (vis.aaa) { const g = new THREE.SphereGeometry(2.4, 32, 20); const m = new THREE.Mesh(g, MAT.art); m.scale.set(1, 1.6, 1); m.position.set(1.2, 99, 9); tag(m, 'Abdominal aortic aneurysm', 'aaa'); extra.add(m); }
  setDevices(vis.dev || []);
  setLevel(S.level, true);
  applyLayers();
}
// the case findings (stones, clot, cysts, tumour, aneurysm) shown at the current level
export function findings() { const g = S.level === 'kidney' ? extraK : S.level === 'bladder' ? extraB : S.level === 'body' ? extra : null; const out = []; g?.traverse(o => { if (o.isMesh && o.userData.info && visibleChain(o)) out.push(o); }); return out; }
// centre line of any vessel mesh along its longest axis, ordered from the end nearest the midline (the ostium)
function lineOf(p, bins = 16) {
  const a = p.geo.attributes.position.array, n = a.length / 3, bb = p.geo.boundingBox, sz = bb.getSize(new THREE.Vector3());
  const ax = sz.x >= sz.y && sz.x >= sz.z ? 0 : sz.y >= sz.z ? 1 : 2, lo = bb.min.getComponent(ax), hi = bb.max.getComponent(ax);
  const acc = Array.from({length:bins}, () => [0, 0, 0, 0]);
  for (let i = 0; i < n; i++) { const v = a[i * 3 + ax]; const k = clamp(Math.floor((v - lo) / (hi - lo + 1e-6) * bins), 0, bins - 1); acc[k][0] += a[i * 3]; acc[k][1] += a[i * 3 + 1]; acc[k][2] += a[i * 3 + 2]; acc[k][3]++; }
  let L = acc.filter(c => c[3]).map(c => new THREE.Vector3(c[0] / c[3], c[1] / c[3], c[2] / c[3]));
  if (Math.abs(L[0].x) > Math.abs(L[L.length - 1].x)) L = L.reverse(); return L;
}
// whole-body findings: vein thrombus, artery plaque, abscess, haematoma, pelvic mass, and dilated ureters above an obstruction
function bodyFindings(vis) {
  const sides = s => s === 'both' ? ['R', 'L'] : s ? [s] : [];
  const sm = (col, op, rough = 0.6) => new THREE.MeshPhysicalMaterial({color:col, roughness:rough, transparent:op < 1, opacity:op, depthWrite:op >= 1, clearcoat:0.3});
  for (const s of sides(vis.rvt)) {
    const p = S.byK['rv' + s]; if (!p) continue; const L = lineOf(p);
    const t = tube(L.map(v => v.clone()), 0.62, sm(0x5a0a12, 1, 0.8), 24); tag(t, 'Renal vein thrombus', 'rvt', 'Clot filling the renal vein (shown thicker than the vein so it can be seen). In nephrotic syndrome, especially membranous nephropathy with albumin under 2.5 g/dL, loss of antithrombin and high fibrinogen make blood clot. Acute: flank pain, hematuria, a swollen kidney, rising creatinine; it can extend into the IVC and embolize to the lungs. The left renal vein is longer, so it is the usual site.'); extra.add(t);
    if (vis.rvtIvc) { const iv = S.byK.ivc; if (iv) { const c = L[0].clone(); const t2 = tube([c, c.clone().add(new THREE.Vector3(s === 'L' ? -0.6 : 0.6, 2.5, 0)), c.clone().add(new THREE.Vector3(s === 'L' ? -0.8 : 0.8, 5, 0))], 0.9, sm(0x5a0a12, 1, 0.8), 12); tag(t2, 'Thrombus extending into the IVC', 'rvt'); extra.add(t2); } }
  }
  for (const s of sides(vis.ras)) {
    const p = S.byK['ra' + s]; if (!p) continue; const L = lineOf(p); const o = L[Math.min(1, L.length - 1)], d = L[Math.min(2, L.length - 1)].clone().sub(L[0]).normalize();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.24, 10, 24), sm(0xe8d27a, 1, 0.5)); ring.position.copy(o); ring.lookAt(o.clone().add(d)); ring.renderOrder = 10; ring.material.depthTest = false; ring.material.transparent = true;
    tag(ring, 'Renal artery stenosis (ostial plaque)', 'ras', 'Atherosclerotic plaque narrowing the origin of the renal artery (about 90% of renovascular disease; older smokers, vascular disease). Fibromuscular dysplasia instead causes a "string of beads" in the mid to distal artery of younger women. Lower pressure beyond the narrowing releases renin: high-renin hypertension, a small kidney, flash pulmonary edema and a creatinine rise over 30% on ACEi/ARB.'); extra.add(ring);
  }
  for (const s of sides(vis.abscess)) {
    const k = S.byK['kid' + s]; if (!k) continue; const m = rock(2.2, 0.35, sm(0xd9c25a, 0.7, 0.4)); m.position.copy(k.c0).add(new THREE.Vector3(s === 'R' ? -2.6 : 2.6, -2.2, -1.6)); m.scale.set(0.9, 1.5, 0.9); m.renderOrder = 8;
    tag(m, 'Perinephric abscess', 'abscess', 'A pus collection between the kidney capsule and Gerota fascia, usually from a ruptured cortical abscess or an obstructed infected kidney (diabetes, stones). Fever persisting beyond 4-5 days of antibiotics for "pyelonephritis" should prompt CT. Over 3-5 cm: percutaneous drainage plus antibiotics.'); extra.add(m);
  }
  for (const s of sides(vis.haematoma)) {
    const k = S.byK['kid' + s]; if (!k) continue;
    for (const [dx, dy, dz, r] of [[0, 0, -1.2, 3.4], [s === 'R' ? -1.8 : 1.8, -3, -0.4, 2.4], [s === 'R' ? -1.2 : 1.2, 3, -0.6, 2]]) { const m = rock(r, 0.3, sm(0x7a0c18, 0.45, 0.5)); m.position.copy(k.c0).add(new THREE.Vector3(dx, dy, dz)); m.renderOrder = 8; tag(m, 'Perirenal hematoma', 'haem', 'Blood collected around the kidney inside Gerota fascia, which tamponades most low-grade injuries. Active contrast extravasation on CT means ongoing arterial bleeding: angiographic embolization if the patient responds to fluid, surgery if unstable.'); extra.add(m); }
  }
  if (vis.rpf) {   // retroperitoneal fibrosis: a fibrous mantle round the infrarenal aorta and iliac arteries
    const ao = S.byK.aorta; if (ao) { const L = lineOf(ao).sort((a, b) => a.y - b.y); const lo = L[0], up = L.find(v => v.y > lo.y + 8) || L[L.length - 1];
      const m = rock(1, 0.22, sm(0xe8dfcf, 1, 0.85)); m.position.copy(lo).lerp(up, 0.45).add(new THREE.Vector3(0, 0, -0.4)); m.scale.set(2.3, (up.y - lo.y) / 2 + 0.5, 1.5); m.renderOrder = 9; m.material.transparent = true; m.material.opacity = 0.88; m.material.depthWrite = false;
      tag(m, 'Retroperitoneal fibrosis', 'rpf', 'A plaque of inflammatory fibrous tissue round the infrarenal aorta and iliac arteries. It encases the ureters and pulls them towards the midline, causing bilateral obstruction. Usually idiopathic or IgG4-related; also drugs (methysergide, ergots), malignancy and radiation. Steroids work in most; stents or nephrostomies relieve the obstruction.'); extra.add(m); }
  }
  if (vis.avfClot) {   // clot filling the arterialised cephalic vein just above the anastomosis (the usual site, often on a stenosis)
    const t = tube([[27.4, 82.6, 12.1], [27.3, 86, 11.2], [27.2, 90, 9.8]], 0.5, sm(0x4a0810, 1, 0.8), 16); t.renderOrder = 8; t.material.depthTest = false; t.material.transparent = true;
    tag(t, 'Thrombus in the fistula vein', 'avfclot', 'Clot in the outflow vein, usually on a stenosis from intimal hyperplasia near the anastomosis. Loss of thrill and bruit is the sign; low blood pressure, dehydration and compression after needling are triggers. Treat within 24-48 h: endovascular thrombectomy with angioplasty of the stenosis, or surgical thrombectomy. Never needle a thrombosed fistula.'); extra.add(t);
  }
  if (vis.pelvicMass) { const bl = S.byK.bladder; if (bl) { const m = rock(3.0, 0.4, sm(0xcaa07a, 1, 0.7)); m.position.copy(bl.c0).add(new THREE.Vector3(0, 0.8, -3.6)); m.scale.set(1.5, 1, 1); tag(m, 'Pelvic tumor encasing both ureters', 'mass', 'Advanced cervical, bladder, prostate or rectal cancer (or retroperitoneal fibrosis) can trap both distal ureters, causing painless bilateral hydronephrosis and post-renal AKI. Decompress with nephrostomies (retrograde stents often fail with external compression).'); extra.add(m); } }
  // hydroureter: urine-filled dilated ureter from the pelvis down to the level of the block
  for (const s of sides(vis.hydro)) {
    const line = S.ureLine?.[s]; if (!line?.length) continue;
    const st = (vis.stones || []).find(x => (x.side || 'R') === s && x.at !== 'bladder' && x.at !== 'calyx' && x.at !== 'staghorn');
    const stop = st ? ({upj:0.04, pelvis:0.02, mid:0.5, uvj:0.94}[st.at] ?? 0.5) : 0.97;
    const um = sm(0xf0d070, 0.42, 0.1); um.color.set(vis.urine || '#e8c84a');
    if (stop > 0.08) { const pts = []; for (let i = 0; i <= 24; i++) pts.push(along(line, 0.02 + (stop - 0.02) * i / 24)); const t = tube(pts, 0.55, um, 48); t.renderOrder = 7; tag(t, 'Dilated ureter (hydroureter)', 'hydro', 'Urine backs up above the block and the ureter widens. Ultrasound shows hydronephrosis; CT finds the level and cause. A dilated ureter all the way to the bladder points to a block at the ureterovesical junction, the bladder outlet or a pelvic mass.'); extra.add(t); }
    const k = S.byK['kid' + s]; if (k) { const pel = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), um); pel.scale.set(1, 1.3, 0.8); pel.position.copy(k.c0).add(new THREE.Vector3(s === 'R' ? 2.6 : -2.6, -0.8, 1.2)); pel.renderOrder = 7; tag(pel, 'Dilated renal pelvis (hydronephrosis)', 'hydro', 'The pelvis and calyces balloon with urine. Grading on ultrasound runs from mild pelvic dilatation to gross dilatation with a thinned cortex. Back-pressure lowers GFR within hours; full recovery is likely if relieved within about 1-2 weeks.'); extra.add(pel); }
  }
}
// kidney transplant: a donor kidney in the right iliac fossa (retroperitoneal), its artery and vein joined end-to-side to
// the external iliac vessels and its ureter tunnelled into the bladder dome. g = {rej:0..1, side:'R'} or falsy.
function graft(g) {
  if (S.graft) { S.graft.parent?.remove(S.graft); S.graft = null; }
  if (!g) return;
  const src = S.byK.kidR, ea = S.byK.eiaR, ev = S.byK.eivR, bl = S.byK.bladder; if (!src || !ea) return;
  const grp = new THREE.Group(); grp.name = 'graft';
  const km = kidMat(0x93372c); const u = km.userData.u; const rej = g.rej || 0;
  u.uCong.value = g.rvt ? 0.9 : 0.35 * rej; u.uPyelo.value = 0.25 * rej; u.uPale.value = (g.atn || 0) * 0.6;
  const inner = new THREE.Mesh(src.geo, km); inner.position.copy(src.c0).multiplyScalar(-1);
  const pivot = new THREE.Group(); pivot.add(inner); pivot.scale.setScalar(0.95 * (1 + 0.12 * rej)); pivot.rotation.set(0.25, 0.15, -0.45);
  const ec = ea.geo.boundingBox.getCenter(new THREE.Vector3());
  pivot.position.copy(ec).add(new THREE.Vector3(-4.2, 3.2, 2.6)); grp.add(pivot);
  tag(inner, 'Transplanted kidney (right iliac fossa)', 'graft', 'The donor kidney sits in the iliac fossa, outside the peritoneum, so it is easy to feel, scan and biopsy. Its artery joins the external iliac artery and its vein the external iliac vein; the ureter is tunneled into the bladder dome (Lich-Gregoir) over a stent that is removed at about 4-6 weeks. The native kidneys usually stay in place.');
  pivot.updateMatrixWorld(true);
  const hil = new THREE.Vector3(1.8, -0.3, 0.6).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(pivot.rotation)).add(pivot.position);
  const vc = ev ? ev.geo.boundingBox.getCenter(new THREE.Vector3()) : ec.clone().add(new THREE.Vector3(-0.5, -1, -1));
  const a = tube([hil, hil.clone().lerp(ec, 0.5).add(new THREE.Vector3(0, 0.6, 0.8)), ec.clone().add(new THREE.Vector3(-0.6, 0.6, 0.6))], 0.32, MAT.art, 30); tag(a, 'Transplant renal artery', 'graft', 'End-to-side to the external iliac artery. Transplant renal artery stenosis (months later) causes hypertension, rising creatinine and a high peak systolic velocity on Doppler.');
  const v = tube([hil.clone().add(new THREE.Vector3(0, -0.5, 0.4)), hil.clone().lerp(vc, 0.5).add(new THREE.Vector3(0, 0, 1.2)), vc.clone().add(new THREE.Vector3(-0.6, 0.6, 0.8))], g.rvt ? 0.5 : 0.38, g.rvt ? new THREE.MeshPhysicalMaterial({color:0x4a0810, roughness:0.8}) : MAT.vein, 30); tag(v, g.rvt ? 'Thrombosed transplant renal vein' : 'Transplant renal vein', 'graft', 'End-to-side to the external iliac vein. Early renal vein thrombosis (first week) causes sudden pain, swelling, hematuria and anuria; Doppler shows reversed diastolic arterial flow.');
  grp.add(a, v);
  if (bl) { const dome = bl.c0.clone().add(new THREE.Vector3(-1.8, 2.2, 1.2)); const ur = tube([hil.clone().add(new THREE.Vector3(0.2, -1, 0.2)), hil.clone().lerp(dome, 0.5).add(new THREE.Vector3(0.5, 0, 1.5)), dome], 0.22, MAT.ureter, 30); tag(ur, 'Transplant ureter', 'graft', 'Short ureter joined to the bladder dome. Leaks (early) and strictures (often ischemic, or from BK virus) cause rising creatinine with hydronephrosis of the graft on ultrasound.'); grp.add(ur); }
  G.body.add(grp); S.graft = grp;
}
function scaleAbout(mesh, c, s) { mesh.scale.setScalar(s); mesh.position.copy(c).multiplyScalar(1 - s); }
function tag(m, n, k, txt) { m.userData.info = {n, k, txt}; return m; }
function rock(r, rough, mat, spiky) {
  const g = new THREE.IcosahedronGeometry(r, 14), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(a, i), n = v.clone().normalize(); const s = Math.sin(v.x * 9.1 + v.y * 3.3) * Math.cos(v.z * 7.7 - v.x * 2.1); v.add(n.multiplyScalar(r * rough * (spiky ? Math.max(0, s) ** 3 * 1.4 : s * 0.4))); a.setXYZ(i, v.x, v.y, v.z); }
  smooth(g); return new THREE.Mesh(g, mat);
}
const STONE = {caox:[0x5a4030, 'Calcium oxalate stone (about 75% of stones): hard, dark, often spiky; radio-opaque'], uric:[0xd08a2a, 'Uric acid stone: smooth, orange; radiolucent on plain film, seen on CT; dissolves with urine alkalinization'],
  struvite:[0x9c8a58, 'Struvite (magnesium ammonium phosphate) stone: grows into a staghorn with urease-producing bacteria such as Proteus'], cystine:[0xe0d070, 'Cystine stone: waxy yellow, hexagonal crystals; inherited cystinuria']};
function placeStone(st) {
  const [col, txt] = STONE[st.type || 'caox']; const mat = new THREE.MeshPhysicalMaterial({color:col, roughness:0.85, clearcoat:0.1});
  const side = st.side || 'R'; const line = S.ureLine[side];
  const r = st.at === 'staghorn' ? 0 : st.size || 0.35;
  // body
  const u = {upj:0.05, mid:0.5, uvj:0.97, calyx:0, pelvis:0.02, staghorn:0.02, bladder:null}[st.at];
  let bp;
  if (st.at === 'bladder') bp = S.byK.bladder.c0.clone().add(new THREE.Vector3(0.6, -1.4, -0.6));
  else if (st.at === 'calyx' || st.at === 'staghorn' || st.at === 'pelvis') { const k = S.byK[side === 'R' ? 'kidR' : 'kidL']; bp = k.c0.clone().add(new THREE.Vector3(side === 'R' ? 0.9 : -0.9, st.at === 'calyx' ? -2.2 : 0, 0.6)); }
  else bp = along(line, u);
  const m = rock(st.at === 'staghorn' ? 1.1 : r * 1.4, 0.35, mat, st.type === 'caox'); m.position.copy(bp); tag(m, txt.split(':')[0], 'stone', txt); m.renderOrder = 7;
  if (st.at !== 'staghorn') { m.material = mat.clone(); m.material.depthTest = false; m.material.transparent = true; m.material.emissive = new THREE.Color(0x6a4a20); m.renderOrder = 12; m.scale.setScalar(1.8); }   // small stone: drawn a little larger and always visible through the ureter wall and bladder, like on CT
  extra.add(m);
  // close-up kidney: only stones inside the kidney or at the UPJ
  const pyr = S.meta.kid.pyr;
  const addK = (g, pts, rr) => { for (const p of pts) { const s = rock(rr, 0.35, mat, st.type === 'caox'); s.position.set(p[0], p[1], p[2] + 0.45);   // sits in the opened lumen, in front of the cut face
      tag(s, txt.split(':')[0], 'stone', txt); g.add(s); } };
  const set = st.at === 'calyx' ? [[pyr[2].apex[0] - pyr[2].d[0] * 0.2, pyr[2].apex[1] - pyr[2].d[1] * 0.2, -0.05]] : st.at === 'pelvis' ? [[-2.55, -0.35, -0.2]] : st.at === 'upj' ? [[-3.4, -1.7, -0.25]] : [];
  if (set.length) { addK(extraK, set, 0.3); addK(extraK.userData.h, set, 0.32); }
  if (st.at === 'staghorn') {   // branched cast filling the pelvis and calyces
    const g = new THREE.Group(); g.position.z = 0.45; const pts = [[-2.55, -0.35, -0.25], [-1.6, 2.35, 0], [-1.6, -2.45, 0]]; for (const P of pyr.slice(0, 9)) pts.push([P.apex[0] - P.d[0] * 0.15, P.apex[1] - P.d[1] * 0.15, 0]);
    const segs = [[0, 1], [0, 2], ...pyr.slice(0, 9).map((P, i) => [P.apex[1] > 0.4 ? 1 : P.apex[1] < -0.4 ? 2 : 0, 3 + i])];
    for (const [a, b] of segs) { const A = new THREE.Vector3(...pts[a]), B = new THREE.Vector3(...pts[b]); const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(A, B), 6, a === 0 && b < 3 ? 0.3 : 0.17, 8), mat); tag(t, 'Staghorn calculus', 'stone', txt); g.add(t); }
    const pel = rock(0.75, 0.25, mat); pel.position.set(...pts[0]); tag(pel, 'Staghorn calculus', 'stone', txt); g.add(pel); extraK.add(g);
  }
  if (st.at === 'uvj' || st.at === 'bladder') { const s = rock(0.26, 0.35, mat, st.type === 'caox'); const uo = S.meta.bl.uo[side === 'R' ? 0 : 1]; s.position.set(uo[0] * 1.08, uo[1] + 0.25, uo[2] - 0.25); if (st.at === 'bladder') s.position.set(0.5, -0.9, -1.8); tag(s, txt.split(':')[0], 'stone', txt); extraB.add(s); }
}
function cysts(level, side, bleed) {
  const rnd = mulberry(7);
  const hm = new THREE.MeshPhysicalMaterial({color:0x5a1810, roughness:0.15, clearcoat:1, transparent:true, opacity:0.9, side:THREE.DoubleSide});   // haemorrhagic cyst: old blood
  for (const [k, sd] of [['kidR', 'R'], ['kidL', 'L']]) {
    if (side !== 'both' && side !== sd) continue; const p = S.byK[k]; const b = p.geo.boundingBox; const sz = b.getSize(new THREE.Vector3());
    for (let i = 0; i < 26 * level; i++) {
      const r = 0.35 + rnd() * 1.1; const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), MAT.cyst);
      m.position.set(b.min.x + sz.x * (0.15 + rnd() * 0.7), b.min.y + sz.y * (0.08 + rnd() * 0.84), b.min.z + sz.z * (0.1 + rnd() * 0.8)).sub(p.c0).multiplyScalar(1 + 0.45 * level).add(p.c0);
      m.position.x += (m.position.x - p.c0.x) * 0.15; tag(m, 'Renal cyst (ADPKD)', 'cyst'); extra.add(m);
    }
  }
  // close-up: cysts cut in half replace cortex and medulla
  const cp = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.2); const cm = MAT.cyst.clone(); cm.clippingPlanes = [cp];
  const cfl = new THREE.MeshPhysicalMaterial({color:0xe0c27a, roughness:0.05, clearcoat:1, clearcoatRoughness:0.05, emissive:0x2a2008, polygonOffset:true, polygonOffsetFactor:-2}), cwall = new THREE.MeshPhysicalMaterial({color:0xcfb7a0, roughness:0.5});
  hm.transparent = false; hm.polygonOffset = true; hm.polygonOffsetFactor = -2;
  for (let i = 0; i < 46; i++) {   // countless cysts of every size replace cortex and medulla; a few hold old blood
    // each cut cyst: a smooth-walled round cavity on the cut face filled with straw fluid (or old blood), with a thin fibrous wall
    const a = rnd() * Math.PI * 2, rr = 0.42 + rnd() * 0.42, r = Math.min(0.18 + Math.pow(rnd(), 1.6) * 0.95, (1.02 - rr) * 2.4), hb = bleed && i % 6 === 2;
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), hb ? hm : cfl); m.position.set(Math.cos(a) * 2.6 * rr + 0.1, Math.sin(a) * 5 * rr, 0.05 + i * 0.0004);
    if (m.position.x < -1.2 && Math.abs(m.position.y) < 2.5) m.position.x += 2.2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, Math.max(0.03, r * 0.07), 8, 32), cwall); rim.position.copy(m.position); extraK.add(rim);
    tag(m, hb ? 'Hemorrhage into a cyst' : 'Renal cyst (ADPKD)', hb ? 'cystbleed' : 'cyst', hb ? 'Bleeding into a cyst: sudden flank pain, often with hematuria when the cyst connects to the collecting system. Usually settles with rest, fluids and analgesia (avoid NSAIDs with reduced kidney function); fever suggests infection instead.' : undefined); extraK.add(m);
  }
}
// emphysematous pyelonephritis: gas bubbles dissecting through the parenchyma (and around the kidney when severe)
function gas(level, side) {
  const rnd = mulberry(11), gm = new THREE.MeshPhysicalMaterial({color:0x1c2228, roughness:0.2, clearcoat:1, transparent:true, opacity:0.85});
  const info = 'Gas-forming infection (E. coli, Klebsiella) in a poorly controlled diabetic, often with obstruction. CT shows gas in the parenchyma; mortality is high. Treat with antibiotics plus drainage (percutaneous drain or stent); nephrectomy if extensive or not improving.';
  for (const [k, sd] of [['kidR', 'R'], ['kidL', 'L']]) { if (side !== 'both' && side !== sd) continue; const p = S.byK[k]; const b = p.geo.boundingBox, sz = b.getSize(new THREE.Vector3());
    for (let i = 0; i < 40 * level; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + rnd() * 0.22, 10, 8), gm); m.position.set(b.min.x + sz.x * (0.2 + rnd() * 0.6), b.min.y + sz.y * (0.1 + rnd() * 0.8), b.max.z - sz.z * 0.05 + rnd() * 0.3); m.renderOrder = 9; tag(m, 'Gas in the kidney (emphysematous pyelonephritis)', 'gas', info); extra.add(m); } }
  // close-up: bubbles cut open by the section plane show as dark holes through cortex and medulla
  const cp = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.2), cg = new THREE.MeshPhysicalMaterial({color:0x0e1114, roughness:0.3, side:THREE.DoubleSide, clippingPlanes:[cp]});
  for (let i = 0; i < 80 * level; i++) { const a = rnd() * Math.PI * 2, rr = 0.5 + rnd() * 0.45; const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + rnd() * 0.24, 12, 8), cg);
    m.position.set(Math.cos(a) * 2.7 * rr + 0.2, Math.sin(a) * 5.2 * rr, 0.05 + rnd() * 0.12); tag(m, 'Gas in the kidney (emphysematous pyelonephritis)', 'gas', info); extraK.add(m); }
}
function tumour(side) {
  const p = S.byK[side === 'L' ? 'kidL' : 'kidR']; const m = rock(1.5, 0.3, MAT.tumor); m.position.copy(p.c0).add(new THREE.Vector3(side === 'L' ? 2.2 : -2.2, -2.6, 0.4)); tag(m, 'Renal cell carcinoma (clear cell)', 'rcc'); extra.add(m);
  const cp = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.2); const tm = MAT.tumor.clone(); tm.clippingPlanes = [cp];
  const k = rock(1.35, 0.25, tm); k.position.set(1.6, -3.2, -0.2); tag(k, 'Renal cell carcinoma (clear cell)', 'rcc'); extraK.add(k);
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------------- devices ----------------
// Each device is drawn along real anatomy and carries animated flow (urine, blood, dialysate, irrigation) so you can see
// what it does. The male urethra is S-shaped: vertical through the prostate, a forward bend at the bulb under the pubic
// symphysis, then down the hanging penile urethra. A urethral catheter is soft and follows that curve, so the bend is
// real; it is smoothed here from the model's own urethra. The balloon sits in the bladder just above the bladder neck.
const tube = (pts, r, mat, n = 60) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : new THREE.Vector3(...p)), false, 'centripetal'), n, r, 10), mat);
const crv = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p.clone() : new THREE.Vector3(...p)), false, 'centripetal');

// ---- device hardware: the small parts that make a line look like the real thing (hubs, clamps, caps, wings, needles) ----
const toV = p => p.isVector3 ? p.clone() : new THREE.Vector3(...p);
const HWM = {};
function hwm() {
  if (HWM.sil) return HWM;
  HWM.sil = new THREE.MeshPhysicalMaterial({color:0xf6f1e4, roughness:0.22, clearcoat:1, transparent:true, opacity:0.5, depthWrite:false});    // silicone, see-through
  HWM.clear = new THREE.MeshPhysicalMaterial({color:0xeef6fb, roughness:0.1, clearcoat:1, transparent:true, opacity:0.32, depthWrite:false});  // PVC drainage tubing
  HWM.white = new THREE.MeshPhysicalMaterial({color:0xf4f6f7, roughness:0.4, clearcoat:0.5});
  HWM.metal = new THREE.MeshStandardMaterial({color:0xc9d1d8, metalness:0.95, roughness:0.22});
  HWM.ti = new THREE.MeshStandardMaterial({color:0x9aa3ad, metalness:0.9, roughness:0.35});
  HWM.blood = new THREE.MeshPhysicalMaterial({color:0x8a0d12, roughness:0.3, clearcoat:0.6});
  HWM.dress = new THREE.MeshStandardMaterial({color:0xf2f4f6, roughness:0.95, transparent:true, opacity:0.85});
  for (const [k, c] of Object.entries({red:0xe0332b, blue:0x2f6fe0, orange:0xff8a1e, yellow:0xffd02a, white:0xf6f6f6, green:0x2fae5a, purple:0x8a4fd6})) HWM[k] = new THREE.MeshPhysicalMaterial({color:c, roughness:0.35, clearcoat:0.7});
  return HWM;
}
const fluidMat = col => new THREE.MeshPhysicalMaterial({color:new THREE.Color(col), roughness:0.15, clearcoat:0.8, transparent:true, opacity:0.88});
const info = (o, n, txt) => { o.traverse(x => { if (x.isMesh) x.userData.info = {n, txt}; }); return o; };
// point an object's +Y axis from a toward b and put it at a
function aimAt(o, a, b) { const d = toV(b).sub(toV(a)); if (d.lengthSq() < 1e-6) d.set(0, 1, 0); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.position.copy(toV(a)); return o; }
// a see-through tube with the fluid visible inside it
function fluidTube(pts, r, shell, col, n = 80) { const g = new THREE.Group(); g.add(tube(pts, r, shell, n)); const core = tube(pts, r * 0.58, fluidMat(col), n); core.renderOrder = 2; g.add(core); return g; }
// luer-lock connector with a coloured cap or hub
function luer(a, b, col, capped = true) {
  const M = hwm(), g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 1.1, 14), M[col] || M.white); body.position.y = 0.55; g.add(body);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 16), M[col] || M.white); r.rotation.x = Math.PI / 2; r.position.y = 0.2 + i * 0.25; g.add(r); }
  if (capped) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.55, 8), M[col] || M.white); c.position.y = 1.35; g.add(c); }
  return aimAt(g, a, b);
}
// slide or pinch clamp across a tube at p (tube runs toward q)
function slideClamp(p, q, col) {
  const M = hwm(), g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.32), M[col] || M.white); g.add(b);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.6), M[col] || M.white); lip.position.x = 0.75; g.add(lip);
  return aimAt(g, p, q);
}
// suture wings that hold a hub to the skin
function wings(p, q, col = 'white') {
  const M = hwm(), g = new THREE.Group();
  const w = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 0.18), M[col] || M.white); g.add(w);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 14), M.metal); h.position.set(s * 1.05, 0, 0.1); g.add(h); }
  return aimAt(g, p, q);
}
// cannulation needle with butterfly wings: tip inside the vessel, hub and wings on the skin, short tubing away
function needle(tip, skin, col, tail) {
  const M = hwm(), g = new THREE.Group(); tip = toV(tip); skin = toV(skin);
  const hub = skin.clone().add(skin.clone().sub(tip).normalize().multiplyScalar(0.9));
  g.add(tube([tip, skin, hub], 0.07, M.metal, 8));
  g.add(wings(hub, hub.clone().add(skin.clone().sub(tip)), col));
  if (tail) { g.add(fluidTube([hub, ...tail], 0.14, hwm().clear, '#9a1018', 40)); g.add(slideClamp(toV(tail[0]), toV(tail[1] || tail[0]).add(new THREE.Vector3(0, 0.01, 0)), col)); g.add(luer(toV(tail.at(-1)), toV(tail.at(-1)).add(toV(tail.at(-1)).sub(toV(tail.at(-2) || hub))), col, false)); }
  return g;
}
// drainage bag hardware: hanger hook, anti-reflux chamber on the inlet, sampling port
function bagParts(at) {
  const M = hwm(), g = new THREE.Group(), top = toV(at).add(new THREE.Vector3(0, 4.6, 0));
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.1, 8, 22, Math.PI * 1.3), M.white); hook.position.copy(top).add(new THREE.Vector3(2, 0.9, 0)); hook.rotation.z = Math.PI * 0.85; g.add(hook);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 14), hwm().clear); ch.position.copy(top).add(new THREE.Vector3(0, 0.5, 0)); g.add(ch);
  const vv = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.4, 12), M.white); vv.position.copy(top).add(new THREE.Vector3(0, 0.2, 0)); vv.rotation.x = Math.PI; g.add(vv);
  return info(g, 'Bag inlet and anti-reflux valve', 'A one-way valve at the inlet stops urine in the bag running back up the tubing. Hang the bag on the bed frame by its hook, below the bladder and off the floor.');
}
export const DEVICES = {
  foley:'Urethral (Foley) catheter', coude:'Coudé-tip urethral catheter', spc:'Suprapubic catheter', cbi:'Three-way catheter with continuous bladder irrigation',
  nephR:'Right percutaneous nephrostomy', stentR:'Right ureteral (double-J) stent', hd:'Tunneled dialysis catheter (right IJ)',
  fem:'Temporary dialysis catheter (right femoral vein)', avf:'Left radiocephalic arteriovenous fistula', pd:'Peritoneal dialysis catheter'};
// ordered, smoothed urethral centreline from the bladder neck to the meatus (the model's own urethra, walked cell by cell)
function urethraPath() {
  if (S.urPath) return S.urPath;
  const p = S.byK.urethra; if (!p) return (S.urPath = S.urethraLine || []);
  const a = p.geo.attributes.position.array, cells = new Map();
  for (let i = 0; i < a.length; i += 3) { const key = Math.round(a[i + 1] / 0.6) + ',' + Math.round(a[i + 2] / 0.6); const c = cells.get(key) || [0, 0, 0, 0]; c[0] += a[i]; c[1] += a[i + 1]; c[2] += a[i + 2]; c[3]++; cells.set(key, c); }
  const rest = [...cells.values()].map(c => new THREE.Vector3(c[0] / c[3], c[1] / c[3], c[2] / c[3]));
  rest.sort((u, v) => v.y - u.y); let cur = rest.shift(); const path = [cur];
  while (rest.length) { let bi = -1, bd = 1e9; rest.forEach((q, i) => { const d = (q.y - cur.y) ** 2 + (q.z - cur.z) ** 2; if (d < bd) { bd = d; bi = i; } }); if (bd > 9) break; cur = rest.splice(bi, 1)[0]; path.push(cur); }
  const sm = path.map((_, i) => { const s = path.slice(Math.max(0, i - 3), i + 4); const v = new THREE.Vector3(); s.forEach(q => v.add(q)); return v.multiplyScalar(1 / s.length).setX(0); });
  const out = []; for (let i = 0; i < sm.length; i += 3) out.push(sm[i]); if (out.at(-1) !== sm.at(-1)) out.push(sm.at(-1));
  return (S.urPath = out);
}
// a soft drainage bag with a urine level, hung below the bladder
function bag(at, col, fill, label) {
  const g = new THREE.Group(); g.position.copy(at);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(6, 9, 1.2), new THREE.MeshPhysicalMaterial({color:0xe8f2f8, roughness:0.15, transmission:0.3, transparent:true, opacity:0.35, depthWrite:false}));
  const lv = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.6 * fill, 1.0), new THREE.MeshPhysicalMaterial({color:new THREE.Color(col), roughness:0.1, clearcoat:1, transparent:true, opacity:0.85}));
  lv.position.y = -4.3 + 4.3 * fill; g.add(lv, shell); g.userData.level = lv; g.userData.fill = fill;
  for (let i = 1; i < 5; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.05), MAT.dev); t.position.set(-2.4, -4.3 + i * 1.7, 0.65); g.add(t); }
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.2, 10), MAT.devR); tap.position.set(0, -5, 0); g.add(tap);
  g.traverse(x => { if (x.isMesh) x.userData.info = {n:label || 'Drainage bag', txt:'Keep the bag below the bladder and off the floor so urine never runs back; empty it when two thirds full using a clean container for each patient; never disconnect a closed system to take a sample (use the sampling port).'}; });
  return g;
}
const flows = [];   // animated particles along device paths: {curve, ms, speed, ...}
// Each particle is a glowing bead with a short fading tail (a comet), so the direction of flow reads at a glance.
// opts.pulse: speed surges with each heartbeat (arterial blood); opts.dir(): live direction (+1 forward, -1 back, 0 still).
function flow(g, curve, color, n = 14, speed = 0.12, size = 0.13, opts = {}) {
  const col = new THREE.Color(color), mat = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:opts.op ?? 0.95, depthTest:opts.depth ?? false});
  const tm = [0.55, 0.32, 0.16].map(o => new THREE.MeshBasicMaterial({color:col.clone().lerp(new THREE.Color(0xffffff), 0.15), transparent:true, opacity:o * (opts.op ?? 0.95), depthTest:opts.depth ?? false, blending:THREE.AdditiveBlending, depthWrite:false}));
  const gl = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.22, depthTest:opts.depth ?? false, blending:THREE.AdditiveBlending, depthWrite:false});
  const geo = new THREE.SphereGeometry(size, 10, 8), ms = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, mat); m.userData.u = i / n; m.userData.fx = 1; m.renderOrder = 12; m.raycast = () => {};
    const halo = new THREE.Mesh(geo, gl); halo.scale.setScalar(2.1); halo.raycast = () => {}; halo.userData.fx = 1; m.add(halo);
    m.userData.tail = tm.map((tmat, j) => { const t = new THREE.Mesh(geo, tmat); t.scale.setScalar(0.85 - j * 0.2); t.renderOrder = 11; t.raycast = () => {}; t.userData.fx = 1; g.add(t); return t; });
    m.position.copy(curve.getPointAt(m.userData.u)); for (const t of m.userData.tail) t.position.copy(m.position);
    g.add(m); ms.push(m);
  }
  flows.push({curve, ms, speed, jit:opts.jit || 0, off:opts.off || null, pulse:opts.pulse || 0, dir:opts.dir || null, len:curve.getLength()});
}
const beat = () => { const hr = S.hr || 78, ph = (S.t * hr / 60) % 1; return ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0; };
on('frame', dt => {
  if (!G.dev?.visible) return;
  const b = beat();
  for (const f of flows) {
    const d = f.dir ? f.dir() : 1, k = dt * f.speed * (S.devFlow ?? 1) * (f.pulse ? 0.45 + f.pulse * 1.6 * b : 1) * d;
    const gap = Math.min(0.02, 0.9 / f.len) * (f.speed < 0 ? -1 : 1) * (d < 0 ? -1 : 1);
    for (const m of f.ms) {
      m.userData.u = ((m.userData.u + k) % 1 + 1) % 1; const u = f.speed < 0 ? (1 + m.userData.u) % 1 : m.userData.u;
      m.position.copy(f.curve.getPointAt(u)); if (f.off) m.position.add(f.off); if (f.jit) m.position.x += Math.sin(S.t * 40 + u * 90) * f.jit;
      m.userData.tail.forEach((t, j) => { const uu = Math.min(1, Math.max(0, u - gap * (j + 1) * (f.speed < 0 ? -1 : 1))); t.position.copy(f.curve.getPointAt(uu)); if (f.off) t.position.add(f.off); t.visible = d !== 0 && Math.abs(uu - u) < 0.5; });
    }
  }
  for (const b of G.dev.children) b.traverse(x => { if (x.userData.level && S.devFill) { const f = Math.min(0.95, x.userData.fill + (S.t % 120) / 600); x.userData.level.scale.y = f / x.userData.fill; x.userData.level.position.y = -4.3 + 4.3 * f; } });
  for (const s of spin) s.rotation.z += dt * 4 * (S.devFlow ?? 1);
});
// ---- extracorporeal circuit for haemodialysis and CRRT: blood pump, dialyser (filter) with counter-current dialysate, air trap ----
const spin = [];
function circuit(g, redEnd, blueEnd, at, label) {
  const A = v => new THREE.Vector3(...v), P0 = A(at), R = v => P0.clone().add(A(v));
  const mach = new THREE.Mesh(new THREE.BoxGeometry(8, 13, 4), new THREE.MeshStandardMaterial({color:0x3a4652, roughness:0.6, transparent:true, opacity:0.6}));
  mach.position.copy(R([0, 0, -2.3])); mach.userData.info = {n:label, txt:'The machine pumps blood out through the red (arterial) limb, through the dialyzer and back through the blue (venous) limb at 200-450 mL/min (CRRT 100-250). Pressure monitors before and after the filter and an air detector on the return line stop the pump if something is wrong.'}; g.add(mach);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.6), new THREE.MeshBasicMaterial({color:0x0c3b2e})); scr.position.copy(R([0, 4.6, -0.25])); g.add(scr);
  const pc = R([-2.1, -2.6, 0.3]), pump = new THREE.Group(); pump.position.copy(pc);
  const rot = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.5, 22), new THREE.MeshStandardMaterial({color:0xd8dde2, metalness:0.4, roughness:0.3})); rot.rotation.x = Math.PI / 2; pump.add(rot);
  const arms = new THREE.Group(); for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.7, 10), MAT.devR); r.rotation.x = Math.PI / 2; r.position.set(i ? 0.95 : -0.95, 0, 0.35); arms.add(r); } pump.add(arms); spin.push(arms);
  pump.traverse(x => { if (x.isMesh) x.userData.info = {n:'Blood pump (roller)', txt:'Rollers squeeze the tubing to push blood round the circuit. Blood flow (Qb) is one of the main settings: more flow, more clearance.'}; }); g.add(pump);
  const dz = R([2.2, 0.4, 0.9]);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 6.4, 18, 1, true), new THREE.MeshPhysicalMaterial({color:0xe6f2ff, roughness:0.1, transparent:true, opacity:0.35, side:THREE.DoubleSide, depthWrite:false}));
  dial.position.copy(dz); dial.userData.info = {n:'Dialyzer (artificial kidney)', txt:'Thousands of hollow fibers with blood inside and dialysate flowing the other way outside them (counter-current, so the gradient stays high along the whole fiber). Urea, creatinine and potassium diffuse out into the dialysate; bicarbonate diffuses in; fluid is pulled out by pressure (ultrafiltration).'}; g.add(dial);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.6, 18), MAT.devB); cap.position.copy(dz).add(A([0, s * 3.3, 0])); cap.userData.info = dial.userData.info; g.add(cap); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 5), new THREE.MeshBasicMaterial({color:0xc0303a, transparent:true, opacity:0.55})); f.position.copy(dz).add(A([Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42])); f.raycast = () => {}; g.add(f); }
  const tz = R([2.2, -5.0, 0.6]);
  const trap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 2, 14), new THREE.MeshPhysicalMaterial({color:0x5a6aff, roughness:0.1, transparent:true, opacity:0.6})); trap.position.copy(tz); trap.userData.info = {n:'Venous air trap and air detector', txt:'Returning blood passes a drip chamber that lets air bubbles rise out; an ultrasonic detector clamps the line and stops the pump if air gets through (air embolism). The venous pressure measured here rises with a clot or a kinked return limb.'}; g.add(trap);
  const sag = (a, b, dy) => a.clone().lerp(b, 0.5).add(A([0, dy, 1.5]));
  const pl = pc.clone().add(A([-1.45, 0, 0.2])), pt = pc.clone().add(A([0, 1.45, 0.2])), dT = dz.clone().add(A([0, 3.9, 0])), dB = dz.clone().add(A([0, -3.9, 0]));
  const out = [redEnd, sag(redEnd, pl, -4), pl, pc.clone().add(A([-1.0, 1.05, 0.2])), pt, pt.clone().lerp(dT, 0.5).add(A([0, 1.4, 0.2])), dT];
  const thr = [dz.clone().add(A([0, 3, 0])), dz.clone().add(A([0, -3, 0]))];
  const tb = tz.clone().add(A([0, -1.2, 0])), back = [dB, tz.clone().add(A([0, 1.2, 0])), tb, sag(tb, blueEnd, -5), blueEnd];
  g.add(tube(out, 0.2, MAT.devR, 90), tube(back, 0.2, MAT.devB, 90));
  const pIn = dz.clone().add(A([0.95, -2.5, 0])), pOut = dz.clone().add(A([0.95, 2.5, 0]));
  const dIn = [R([3.6, -6.3, -0.2]), R([3.6, -3.5, 0.6]), pIn], dOut = [pOut, R([3.6, 3.4, 0.6]), R([3.6, 6.3, -0.2])];
  g.add(tube(dIn, 0.12, MAT.dev, 20), tube(dOut, 0.12, MAT.devY, 20));
  flow(g, crv(out), 0xff3a2a, 22, 0.08, 0.15); flow(g, crv(thr), 0xff4a3a, 6, 0.12, 0.13, {off:A([0.25, 0, 0])}); flow(g, crv(back), 0x6a7aff, 18, 0.09, 0.15);
  flow(g, crv([...dIn, dz.clone().add(A([0.95, 0, 0])), ...dOut]), 0xbfe8ff, 12, 0.08, 0.1);
  for (let i = 0; i < 5; i++) flow(g, crv([dz.clone().add(A([0.1, 2.2 - i * 1.1, 0])), dz.clone().add(A([0.9, 2.2 - i * 1.1, 0.1]))]), 0xffd34a, 1, 0.5 + i * 0.07, 0.07);
}
export function setDevices(list) {
  G.dev.clear(); flows.length = 0; spin.length = 0; S.devs = list; S.devFill = true;
  const add = (o, k) => { o.traverse(x => { if (x.isMesh) x.userData.dev = k; }); G.dev.add(o); };
  const bl = S.byK.bladder, uCol = S.vis?.urine || '#e8c84a';
  for (const k of list) {
    const g = new THREE.Group();
    if (k === 'foley' || k === 'cbi' || k === 'coude') {
      const ur = urethraPath(), neck = ur[0].clone(), mea = ur.at(-1).clone();
      const balC = neck.clone().add(new THREE.Vector3(0, 1.15, 0.25)), tip = neck.clone().add(new THREE.Vector3(0, 2.3, k === 'coude' ? 1.0 : 0.35));
      const inside = [tip, balC, neck, ...ur.slice(1)];
      const m = k === 'cbi' ? MAT.devB : MAT.devY, r = k === 'cbi' ? 0.22 : 0.17;
      const fcol = k === 'cbi' ? '#d86a6a' : uCol;
      g.add(fluidTube(inside, r, hwm().sil, fcol, 140));
      if (k === 'coude') { const t = tube([balC.clone().add(new THREE.Vector3(0, 0.6, 0.1)), tip], 0.17, MAT.devR, 12); g.add(t); }
      const bal = new THREE.Mesh(new THREE.SphereGeometry(k === 'cbi' ? 1.25 : 0.95, 24, 16), MAT.balloon); bal.position.copy(balC); bal.scale.set(1, 0.85, 1); g.add(bal);
      for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({color:0x222222})); eye.position.copy(tip.clone().lerp(balC, 0.35)).add(new THREE.Vector3(s * r * 0.9, 0, 0)); g.add(eye); }
      // outside: down the inner right thigh with a securement strap, then into a bag hung below the bladder
      const strap = new THREE.Vector3(-6.5, 60, mea.z - 2.5), bagAt = new THREE.Vector3(-13, 42, mea.z - 4);
      const outPts = [mea, mea.clone().add(new THREE.Vector3(-0.6, -2.5, 0.4)), new THREE.Vector3(-4, 64, mea.z - 1.2), strap, new THREE.Vector3(-10, 52, mea.z - 3), bagAt.clone().add(new THREE.Vector3(0, 4.6, 0))];
      { const C0 = crv(outPts), M = hwm(), sp = u => C0.getPointAt(u);
        const catPts = [0, 0.05, 0.1, 0.15, 0.2].map(sp), dPts = [0.2, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(sp);
        g.add(fluidTube(catPts, r * 1.05, M.sil, fcol, 30));
        const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 1.3, 16), M.sil); aimAt(fun, sp(0.185), sp(0.2)); g.add(info(fun, 'Drainage funnel', 'The catheter ends in a funnel that the drainage tubing plugs into. Keep this closed system joined: every disconnection raises the infection (CAUTI) risk.'));
        const jb = sp(0.12), armEnd = jb.clone().add(new THREE.Vector3(1.9, -0.9, 1.1));
        g.add(tube([jb, jb.clone().lerp(armEnd, 0.5).add(new THREE.Vector3(0.2, 0.3, 0)), armEnd], r * 0.8, M.sil, 16));
        g.add(info(luer(armEnd, armEnd.clone().add(armEnd.clone().sub(jb)), k === 'cbi' ? 'yellow' : 'orange'), 'Balloon port (valve)', 'Inflate with 10 mL sterile water only after urine flows (so the balloon is in the bladder, not the urethra). The color marks the size (orange = 16 Fr). Deflate fully before removal.'));
        if (k === 'cbi') { const ie = jb.clone().add(new THREE.Vector3(-1.6, -0.6, 1.3)); g.add(tube([jb, ie], r * 0.8, M.sil, 10)); g.add(luer(ie, ie.clone().add(ie.clone().sub(jb)), 'white', false)); }
        g.add(fluidTube(dPts, 0.24, M.clear, fcol, 80));
        const spt = sp(0.27), sport = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 12), M.white); aimAt(sport, spt, spt.clone().add(new THREE.Vector3(1, 0, 0.6))); g.add(info(sport, 'Needle-free sampling port', 'Take urine samples here with a syringe after cleaning the port, never from the bag and never by disconnecting the catheter.'));
        g.add(bagParts(bagAt)); }
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 20), MAT.dev); st.position.copy(strap); g.add(st);
      const cbiBag = k === 'cbi';
      g.add(bag(bagAt, cbiBag ? '#d86a6a' : uCol, 0.3, cbiBag ? 'Irrigation drainage bag' : 'Urine drainage bag'));
      const urineCurve = crv([tip, balC, neck, ...ur.slice(1), ...outPts.slice(1)]);
      flow(g, urineCurve, cbiBag ? 0xe06060 : new THREE.Color(uCol), 26, 0.06, 0.12);
      if (cbiBag) {   // irrigation: clear saline runs in down a third lumen from bags hung high, washes the bladder, and leaves pink
        const hi = new THREE.Vector3(9, 104, mea.z + 4), inl = [hi, new THREE.Vector3(7, 90, mea.z + 4), new THREE.Vector3(3, 76, mea.z + 2), mea.clone().add(new THREE.Vector3(0.6, -1.5, 0.6))];
        g.add(tube(inl, 0.14, MAT.dev, 60));
        const sb = new THREE.Mesh(new THREE.BoxGeometry(5, 8, 1.2), new THREE.MeshPhysicalMaterial({color:0xe8f4ff, roughness:0.1, transparent:true, opacity:0.5})); sb.position.copy(hi).add(new THREE.Vector3(0, 4.2, 0)); sb.userData.info = {n:'Irrigation saline (3 L bags)', txt:'Isotonic saline runs in by gravity; the rate is set to keep the outflow rose to light pink. Never use water (absorbed: hyponatremia, hemolysis).'}; g.add(sb);
        flow(g, crv([...inl, ...ur.slice().reverse().slice(1), neck, balC.clone().add(new THREE.Vector3(0.4, 0.3, 0.2))]), 0xe8f6ff, 26, 0.07, 0.1, {off:new THREE.Vector3(0.28, 0, 0)});
      }
    } else if (k === 'spc') {
      // through the abdominal wall in the midline about 2 finger-breadths above the pubic symphysis, into the dome
      const dome = bl.c0.clone().add(new THREE.Vector3(0, 1.4, 1.6)), wall = bl.c0.clone().add(new THREE.Vector3(0, 3.4, 9.4)), skin = wall.clone().add(new THREE.Vector3(0, 0.3, 2.2));
      const bagAt = new THREE.Vector3(-13, 44, skin.z - 2);
      const pts = [dome, wall, skin, skin.clone().add(new THREE.Vector3(-1.5, -2, 1.2)), new THREE.Vector3(-8, 66, skin.z - 1), bagAt.clone().add(new THREE.Vector3(0, 4.6, 0))];
      { const M = hwm(); g.add(fluidTube(pts.slice(0, 4), 0.19, M.sil, uCol, 60)); g.add(fluidTube(pts.slice(3), 0.24, M.clear, uCol, 60));
        const j = pts[3], ae = j.clone().add(new THREE.Vector3(1.8, 0.6, 1.2)); g.add(tube([j, ae], 0.15, M.sil, 8)); g.add(info(luer(ae, ae.clone().add(ae.clone().sub(j)), 'orange'), 'Balloon port (valve)', 'Holds the balloon inside the bladder with 10 mL sterile water. A suprapubic tract forms in 4-6 weeks; after that the catheter is changed through the same track.'));
        const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.12, 24), M.dress); aimAt(dr, skin, skin.clone().add(new THREE.Vector3(0, 0.2, 1))); g.add(info(dr, 'Exit-site dressing', 'Clean the site daily and keep it dry; look for redness, discharge or a leak around the catheter.')); g.add(bagParts(bagAt)); }
      const bal = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), MAT.balloon); bal.position.copy(dome).add(new THREE.Vector3(0, -0.4, -0.9)); g.add(bal);
      const dr = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.12, 8, 20), MAT.dev); dr.position.copy(skin); dr.rotation.x = Math.PI / 2; g.add(dr);
      g.add(bag(bagAt, uCol, 0.3)); flow(g, crv([bal.position.clone(), ...pts]), new THREE.Color(uCol), 22, 0.07);
    } else if (k === 'nephR') {
      // prone approach through the posterior lower-pole calyx (the less vascular plane), pigtail curled in the renal pelvis
      const kc = S.byK.kidR.c0; const pel = kc.clone().add(new THREE.Vector3(1.1, -0.3, 0.4)), cal = kc.clone().add(new THREE.Vector3(-0.6, -3.2, -1.6));
      const skin = new THREE.Vector3(kc.x - 7, kc.y - 5, kc.z - 9), bagAt = new THREE.Vector3(kc.x - 11, kc.y - 22, kc.z - 9);
      const pts = [pel, cal, cal.clone().lerp(skin, 0.5), skin, skin.clone().add(new THREE.Vector3(-1.5, -4, -0.8)), bagAt.clone().add(new THREE.Vector3(0, 4.6, 0))];
      { const M = hwm(); g.add(fluidTube(pts, 0.15, M.sil, uCol, 90)); const lk = pts[4].clone(); g.add(info(luer(skin.clone().lerp(lk, 0.45), lk, 'white', false), 'Locking connector', 'Joins the nephrostomy to the bag tubing. Flush only if the doctor or team has ordered it (usually 5-10 mL saline, gently).'));
        const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 24), M.dress); aimAt(dr, skin, cal); g.add(info(dr, 'Dressing and fixation', 'Secured to the skin so it cannot be pulled out. Sudden pain, no output or urine leaking round it can mean it has moved or blocked.')); g.add(bagParts(bagAt)); }
      const pig = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.11, 8, 24, Math.PI * 1.75), MAT.dev); pig.position.copy(pel); g.add(pig);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.15, 18), MAT.dev); disc.position.copy(skin); disc.lookAt(cal); disc.rotateX(Math.PI / 2); g.add(disc);
      g.add(bag(bagAt, uCol, 0.25, 'Nephrostomy bag')); flow(g, crv(pts), new THREE.Color(uCol), 22, 0.07, 0.11);
    } else if (k === 'stentR') {
      const line = S.ureLine.R; const kc = S.byK.kidR.c0; const pel = kc.clone().add(new THREE.Vector3(1.0, -0.2, 0.3)); const end = along(line, 1).add(new THREE.Vector3(0.8, 0.2, 0.4));
      const pts = [pel, ...line.slice(1).map(p => p.clone()), end];
      g.add(tube(pts, 0.09, MAT.devB, 140));
      for (const p of [pel, end]) { const pig = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 8, 24, Math.PI * 1.8), MAT.devB); pig.position.copy(p); g.add(pig); }
      flow(g, crv(pts), new THREE.Color(uCol), 24, 0.05, 0.12);
    } else if (k === 'hd') {
      // exit site on the chest wall -> subcutaneous tunnel with a Dacron cuff -> over the clavicle into the right IJ -> tip in the upper right atrium
      const path = [[-3.6, 124, 13.5], [-4.2, 137.5, 14.2], [-2.6, 136, 11.7], [-2.4, 134, 12.3], [-1.7, 131, 11.7], [-1.6, 126.5, 10.5]];
      g.add(info(tube(path, 0.24, hwm().white, 90), 'Tunneled dialysis catheter', 'Large-bore dual-lumen catheter (14-16 Fr). Locked with heparin or citrate between sessions; only dialysis staff should open it.'));
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.9, 12), new THREE.MeshPhysicalMaterial({color:0xf2efe6, roughness:0.95})); cuff.position.set(-3.9, 128, 13.8); cuff.userData.info = {n:'Dacron cuff', txt:'Tissue grows into the cuff in 2-3 weeks: it anchors the line and is a barrier to skin bacteria tracking down the tunnel.'}; g.add(cuff);
      const ext = [[-3.6, 124, 13.5], [-5, 120, 15], [-6, 112, 16]]; g.add(tube(ext, 0.2, MAT.devB));
      g.add(tube([[-3.6, 124, 13.5], [-2.6, 120, 15.4], [-2, 112, 16.4]], 0.2, MAT.devR));
      { const H = toV([-3.6, 124, 13.5]); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 1.4, 16), hwm().white); aimAt(hub, H.clone().add(new THREE.Vector3(0, 0.9, -0.4)), H); g.add(info(hub, 'Hub (lumens split here)', 'The two lumens split into a red arterial and a blue venous limb.'));
        g.add(info(wings(H.clone().add(new THREE.Vector3(0, 0.2, 0.2)), H.clone().add(new THREE.Vector3(0, -1, 0.3))), 'Suture wings', 'Stitched to the skin until the cuff has grown in (2-3 weeks).'));
        g.add(info(slideClamp(toV([-2.55, 119.5, 15.45]), toV([-2.2, 116, 16]), 'red'), 'Clamp (arterial limb)', 'Clamps stay closed whenever the line is not connected: an open central line can draw in air.'));
        g.add(info(slideClamp(toV([-5.1, 119.5, 15.1]), toV([-5.6, 116, 15.6]), 'blue'), 'Clamp (venous limb)', 'Clamps stay closed whenever the line is not connected: an open central line can draw in air.'));
        g.add(luer(toV([-2.15, 113.2, 16.3]), toV([-2, 112, 16.4]), 'red', false), luer(toV([-5.9, 113.2, 15.9]), toV([-6, 112, 16]), 'blue', false)); }
      // "arterial" lumen (red) draws blood out through side holes higher up; "venous" lumen (blue) returns it at the tip further downstream
      flow(g, crv([...path].reverse().concat([[-2.6, 120, 15.4], [-2, 112, 16.4]])), 0xff3a2a, 24, 0.09, 0.14, {off:new THREE.Vector3(0.12, 0, 0)});
      flow(g, crv([[-6, 112, 16], [-5, 120, 15], ...path]), 0x4a6aff, 24, 0.09, 0.14, {off:new THREE.Vector3(-0.12, 0, 0)});
      circuit(g, new THREE.Vector3(-2, 112, 16.4), new THREE.Vector3(-6, 112, 16), [-19, 116, 24], 'Hemodialysis machine');
    } else if (k === 'fem') {
      const path = [[-9.6, 72, 15], [-8.6, 77.0, 13.2], [-6.5, 80.0, 13.7], [-3.8, 82.7, 15.0], [-2.0, 88, 11.6]];
      g.add(tube(path, 0.22, MAT.devR, 70));
      flow(g, crv([...path].reverse()), 0xff3a2a, 16, 0.1, 0.14, {off:new THREE.Vector3(0.1, 0, 0)});
      flow(g, crv(path), 0x4a6aff, 16, 0.1, 0.14, {off:new THREE.Vector3(-0.1, 0, 0)});
      // two limbs come off the hub on the thigh and run to the CRRT machine beside the bed
      const hub = new THREE.Vector3(-9.6, 72, 15);
      g.add(tube([hub, [-10.4, 70, 16], [-11.5, 68.5, 17.5]].map(p => p.isVector3 ? p : new THREE.Vector3(...p)), 0.2, MAT.devR, 20), tube([hub, [-9.4, 70, 16.6], [-10.2, 68, 18.2]].map(p => p.isVector3 ? p : new THREE.Vector3(...p)), 0.2, MAT.devB, 20));
      { const H = toV([-9.6, 72, 15]); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 1.4, 16), hwm().white); aimAt(hub, H.clone().add(new THREE.Vector3(0.4, 1, -0.6)), H); g.add(hub); g.add(info(wings(H.clone().add(new THREE.Vector3(0.3, 0.6, -0.2)), H.clone().add(new THREE.Vector3(-0.3, -1, 0.5))), 'Suture wings', 'Temporary (non-tunneled) lines are stitched in place. Groin lines: keep the leg fairly straight, check the dressing and distal pulses; remove as soon as possible.'));
        g.add(slideClamp(toV([-10.4, 70, 16]), toV([-11.5, 68.5, 17.5]), 'red'), slideClamp(toV([-9.4, 70, 16.6]), toV([-10.2, 68, 18.2]), 'blue')); }
      circuit(g, new THREE.Vector3(-11.5, 68.5, 17.5), new THREE.Vector3(-10.2, 68, 18.2), [-24, 70, 24], 'CRRT machine');
    } else if (k === 'avf') {
      // radial artery joined to the cephalic vein at the wrist: high-flow arterial blood makes the vein big and thick-walled
      const a = new THREE.Vector3(27.4, 82, 12.2), vein = [[27.6, 80.5, 12.0], a, [27.1, 93.3, 9.0], [22.7, 105, 9.3]];
      g.add(tube(vein, 0.38, MAT.vein, 80));
      const thr = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), MAT.devR); thr.position.copy(a); thr.userData.info = {n:'Anastomosis (thrill here)', txt:'Feel a continuous buzzing thrill and hear a continuous machinery bruit. A pulse that is only pounding with no thrill means a stenosis downstream; no thrill and no bruit means thrombosis.'}; g.add(thr);
      flow(g, crv([a, ...vein.slice(2)]), 0xff3020, 26, 0.22, 0.16, {jit:0.05, pulse:1});
      { const vc = crv([a, ...vein.slice(2)]), nz = new THREE.Vector3(0, 0, 1);
        const ta = vc.getPointAt(0.3), tv = vc.getPointAt(0.72), dA = vc.getTangentAt(0.3).negate(), dV = vc.getTangentAt(0.72);
        const sA = ta.clone().addScaledVector(dA, -2.2).addScaledVector(nz, 1.1), sV = tv.clone().addScaledVector(dV, -2.2).addScaledVector(nz, 1.1);
        g.add(info(needle(ta, sA, 'red', [sA.clone().addScaledVector(nz, 1.4).add(new THREE.Vector3(1, 1.2, 0)), sA.clone().add(new THREE.Vector3(3, 4, 2.5))]), 'Arterial needle (red)', 'Takes blood to the machine. Placed at least 3-4 cm from the anastomosis, often pointing toward it. Rotate sites each session (rope-ladder) to avoid aneurysms.'));
        g.add(info(needle(tv, sV, 'blue', [sV.clone().addScaledVector(nz, 1.4).add(new THREE.Vector3(1, 1.2, 0)), sV.clone().add(new THREE.Vector3(3, 4, 2.5))]), 'Venous needle (blue)', 'Returns cleaned blood, pointing toward the heart, at least 5 cm above the arterial needle so cleaned blood is not drawn straight back (recirculation).'));
        for (const t of [ta, tv]) { const an = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), MAT.vein); an.position.copy(t); an.scale.set(1, 1.4, 1); g.add(an); } }
    } else if (k === 'pd') {
      const path = [[3, 92, 18.5], [6, 90, 19.5], [4, 86, 16], [1.5, 80.5, 12], [-1, 80, 10.5]];
      g.add(tube(path, 0.16, MAT.dev, 70));
      for (const c of [[4.6, 88.5, 18], [2.6, 82.6, 13.4]]) { const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12), MAT.devY); cf.position.set(...c); g.add(cf); }
      { const M = hwm(), ex = toV([3, 92, 18.5]), a1 = toV([2.2, 94.2, 19.6]), a2 = toV([1.4, 96.4, 20]), a3 = toV([0.4, 99.5, 20.2]);
        g.add(tube([ex, a1], 0.16, M.sil, 10)); const ti = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.9, 14), M.ti); aimAt(ti, a1, a2); g.add(info(ti, 'Titanium adapter', 'Joins the catheter to the transfer set. It stays on; the transfer set is changed every 6 months.'));
        g.add(fluidTube([a1.clone().lerp(a2, 0.35), a2, a3], 0.18, M.clear, '#dcefff', 20));
        g.add(info(slideClamp(a2, a3, 'blue'), 'Twist clamp', 'Open only while connected to the bags or cycler.'));
        g.add(info(luer(a3, a3.clone().add(a3.clone().sub(a2)), 'white'), 'Mini cap', 'A new sterile cap after every exchange; hands washed and a mask on whenever the system is open (peritonitis risk).'));
        const dr = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.12, 24), M.dress); aimAt(dr, ex, ex.clone().add(new THREE.Vector3(0.2, 0.3, 1))); g.add(info(dr, 'Exit-site dressing', 'Exit site points downward so fluid and debris drain away. Check daily for redness, crusting or pus (exit-site infection).')); }
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.14, 8, 28, Math.PI * 1.8), MAT.dev); coil.position.set(-1.6, 79.6, 10.2); g.add(coil);
      // the exchange cycle (fill, dwell, drain) is run by devbest.js through S.pdDir: dialysate in, still, then effluent out
      flow(g, crv(path), 0xbfe8ff, 18, 0.06, 0.13, {dir:() => S.pdDir ?? 1});
    }
    add(g, k);
  }
  emit('devices', list);
}

// ---------------- frame ----------------
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); S.t += dt; U.uT.value = S.t;
  if (fly) {
    const f = Math.min(1, (performance.now() - fly.t0) / fly.dur), e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
    controls.target.lerpVectors(fly.a, fly.b, e); camera.position.lerpVectors(fly.pa, fly.pb, e); if (f >= 1) fly = null;
  }
  if (hlMesh) { const s = hlMesh.userData.src; s.updateWorldMatrix(true, false); hlMesh.matrix.copy(s.matrixWorld); MAT.hl.opacity = 0.22 + 0.16 * Math.sin(performance.now() / 220); }
  controls.update();
  emit('frame', dt);
  renderer.render(scene, camera);
}
export function project(v) { const p = v.clone().project(camera); const r = renderer.domElement; return [(p.x + 1) / 2 * r.clientWidth, (1 - p.y) / 2 * r.clientHeight, p.z < 1]; }
