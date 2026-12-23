// Surgery simulator: wet-tissue materials. One MeshPhysicalMaterial per tissue look, extended in the shader with
//  - soft handles (grab, lift, swell) shared by every soft part, so organs, vessels and stitches move together
//  - per-part pinch (staplers, ligatures) and per-part cut regions (resections, with a real cut face)
//  - growth along a tube (aG) for sutures, drains and grafts, and shading by depth inside the wound.
import * as THREE from './three.module.min.js';
export const NH = 10;
const V3 = THREE.Vector3, V4 = THREE.Vector4;
export const G = {                                   // uniforms shared by all soft tissue
  uHc:{value:Array.from({length:NH}, () => new V4(0, 0, 0, 0))}, uHv:{value:Array.from({length:NH}, () => new V4())}, uHn:{value:0},
  uBr:{value:new V3()}, uBeat:{value:1}, uO:{value:new V3()}, uN:{value:new V3(0, 0, 1)}, uDeep:{value:12}, uTime:{value:0}, uScope:{value:0},
  uTc:{value:Array.from({length:4}, () => new V4(0, 0, 0, 0))}, uTv:{value:Array.from({length:4}, () => new V4())}, uMk:{value:Array.from({length:10}, () => new V4(0, 0, 0, 0))},   // where an instrument touches: centre + reach, push or lift + kind (1 burn, 2 squeeze)
};
// c1, c2 = two shades; pat: 0 mottled 1 serosa with vessels 2 fibres 3 lobules 4 bone 5 lung 6 cloth 7 skin 8 mesh 9 brain
const T = {
  skin:{c:'#c98f72', c2:'#b9785d', pat:7, f:1, rough:.62, coat:.05, bump:.25, inner:'#e8c08a'},
  dermis:{c:'#edc3ad', c2:'#c8463a', pat:0, f:3.2, rough:.35, coat:.7, bump:.2, inner:'#d88a78'},
  fatw:{c:'#f0c050', c2:'#dc9640', pat:3, f:1.7, rough:.42, coat:.6, bump:.26, inner:'#e9b84e', ves:.9},
  fat:{c:'#f2c964', c2:'#dea044', pat:3, f:1.9, rough:.4, coat:.55, bump:.5, inner:'#e9b84e'},
  omentum:{c:'#f2cd74', c2:'#e0a850', pat:3, f:1.25, rough:.36, coat:.6, bump:.42, ves:1, inner:'#e9b84e'},
  fascia:{c:'#efe8dc', c2:'#d3bfb0', pat:2, f:2.4, rough:.3, coat:.7, bump:.28, inner:'#d9c8b8'},
  galea:{c:'#e6cdbd', c2:'#cf9d8d', pat:2, f:2, rough:.35, coat:.6, bump:.3, inner:'#d9b0a0'},
  muscle:{c:'#a63a30', c2:'#7c211d', pat:2, f:2.6, rough:.38, coat:.5, bump:.5, inner:'#8d2a24', solid:1},
  tendon:{c:'#efe9da', c2:'#d8cdb4', pat:2, f:4, rough:.28, coat:.7, bump:.25, inner:'#e4dcc8', solid:1},
  ligament:{c:'#e9dfcc', c2:'#cdbd9f', pat:2, f:3, rough:.35, coat:.5, bump:.3, inner:'#e0d2b8', solid:1},
  peri:{c:'#d9a096', c2:'#c07f76', pat:1, f:1.1, rough:.2, coat:.9, bump:.12, inner:'#c98a80', ves:.8},
  dura:{c:'#d9d0c6', c2:'#bfa9a0', pat:1, f:.9, rough:.3, coat:.7, bump:.12, inner:'#c9b8ae', ves:.9},
  pleura:{c:'#cf8f86', c2:'#b5706a', pat:1, f:1, rough:.2, coat:.9, bump:.1, inner:'#c08078', ves:.5},
  bowel:{c:'#dd9a8b', c2:'#c97468', pat:1, f:1.5, rough:.24, coat:.85, bump:.2, inner:'#c4574e', ves:.75},
  colon:{c:'#d8a392', c2:'#bd7d6e', pat:1, f:1.2, rough:.26, coat:.8, bump:.22, inner:'#c9605a', ves:.6},
  dead:{c:'#4a2430', c2:'#2a1420', pat:1, f:1.3, rough:.32, coat:.6, bump:.2, inner:'#3a1418', ves:.35},
  stomach:{c:'#dba191', c2:'#c5796b', pat:1, f:1, rough:.24, coat:.85, bump:.2, inner:'#c8584e', ves:.8},
  eso:{c:'#c98577', c2:'#a85d52', pat:2, f:1.8, rough:.32, coat:.6, bump:.3, inner:'#d08a80'},
  liver:{c:'#7d3326', c2:'#5c2018', pat:0, f:1.6, rough:.24, coat:.85, bump:.1, inner:'#8a3a2a', solid:1},
  cirr:{c:'#9a6238', c2:'#6e3d22', pat:3, f:1.7, rough:.4, coat:.5, bump:1.1, inner:'#94562f', solid:1},
  gb:{c:'#7c9a62', c2:'#4f7550', pat:1, f:1.3, rough:.2, coat:.9, bump:.12, inner:'#9a8a3a', ves:.6},
  gbsick:{c:'#b0553f', c2:'#7a2f2a', pat:1, f:1.6, rough:.26, coat:.8, bump:.3, inner:'#8a5a2a', ves:1},
  spleen:{c:'#6b2536', c2:'#491523', pat:0, f:1.7, rough:.26, coat:.8, bump:.14, inner:'#5a1420', solid:1},
  panc:{c:'#e3b27a', c2:'#c9884f', pat:3, f:2.6, rough:.36, coat:.6, bump:.7, inner:'#dba46e', solid:1},
  kidney:{c:'#84352c', c2:'#61211d', pat:0, f:1.8, rough:.22, coat:.9, bump:.08, inner:'#a04a3a', solid:1, ves:.2},
  kidpale:{c:'#b79a8c', c2:'#94776c', pat:0, f:1.8, rough:.25, coat:.8, bump:.08, inner:'#b08a7c', solid:1},
  adrenal:{c:'#e0a640', c2:'#c0802a', pat:3, f:3, rough:.35, coat:.6, bump:.4, inner:'#b06a2a', solid:1},
  bladder:{c:'#d79f90', c2:'#b87467', pat:1, f:1.1, rough:.26, coat:.8, bump:.25, inner:'#d88a80', ves:.8},
  ureter:{c:'#e8c4b2', c2:'#cf9a86', pat:1, f:3, rough:.25, coat:.8, bump:.1, inner:'#c87a70', ves:.5},
  duct:{c:'#b6b266', c2:'#8d9a4e', pat:1, f:3, rough:.22, coat:.8, bump:.08, inner:'#8a8a3a', ves:.4},
  uterus:{c:'#cf8478', c2:'#ad5a52', pat:1, f:1.2, rough:.26, coat:.8, bump:.18, inner:'#b8574e', solid:1, ves:.7},
  vagina:{c:'#cf8a80', c2:'#b0625a', pat:1, f:1.4, rough:.3, coat:.7, bump:.2, inner:'#cc6a66', ves:.5},
  tube:{c:'#dc948a', c2:'#bf6a62', pat:1, f:2.4, rough:.25, coat:.8, bump:.15, inner:'#c05a54', ves:.9},
  ovary:{c:'#ead5c8', c2:'#cfae9d', pat:0, f:3, rough:.3, coat:.7, bump:.3, inner:'#d8a898', solid:1},
  prostate:{c:'#c98a72', c2:'#a5614e', pat:0, f:2.6, rough:.35, coat:.6, bump:.25, inner:'#d8a288', solid:1},
  testis:{c:'#e3cfc0', c2:'#c7a493', pat:1, f:2, rough:.22, coat:.9, bump:.06, inner:'#d8a97a', solid:1, ves:.8},
  epid:{c:'#d8a792', c2:'#bb7f6c', pat:3, f:4, rough:.3, coat:.7, bump:.3, inner:'#c88a78', solid:1},
  cord:{c:'#c97f70', c2:'#a55248', pat:2, f:2.8, rough:.32, coat:.65, bump:.35, inner:'#b8685c', solid:1},
  thyroid:{c:'#a8443a', c2:'#7f2a26', pat:3, f:3.2, rough:.28, coat:.8, bump:.35, inner:'#b0503f', solid:1, ves:.6},
  thymus:{c:'#e6c27c', c2:'#cc9c58', pat:3, f:2.4, rough:.4, coat:.5, bump:.6, inner:'#d8ae6a', solid:1},
  gland:{c:'#e5b98e', c2:'#cc9468', pat:3, f:2.8, rough:.38, coat:.5, bump:.6, inner:'#d8a87c', solid:1},
  tumor:{c:'#e2cfb4', c2:'#b98a72', pat:3, f:1.8, rough:.38, coat:.6, bump:.9, inner:'#e8dccb', solid:1, ves:.9},
  lung:{c:'#dc9a94', c2:'#b9736f', pat:5, f:1.5, rough:.36, coat:.55, bump:.2, inner:'#c0605a', solid:1},
  heart:{c:'#a8483a', c2:'#7c2a24', pat:0, f:1.1, rough:.26, coat:.8, bump:.18, inner:'#93342c', solid:0, ves:.3, fatty:1},
  coronary:{c:'#d8503e', c2:'#b0352a', pat:0, f:3, rough:.25, coat:.8, bump:.05, inner:'#7a1a14'},
  valve:{c:'#f0e2cc', c2:'#dcc2a4', pat:2, f:3, rough:.3, coat:.7, bump:.12, inner:'#ecd8bc'},
  artery:{c:'#d2685a', c2:'#b8463c', pat:1, f:2.2, rough:.25, coat:.8, bump:.08, inner:'#e8c0ac', ves:.35},
  aneurysm:{c:'#cf7a68', c2:'#a3483c', pat:1, f:1.1, rough:.24, coat:.85, bump:.22, inner:'#dfb49c', ves:.8},
  vein:{c:'#5d6a94', c2:'#414b72', pat:0, f:2, rough:.22, coat:.9, bump:.05, inner:'#5a2030'},
  pa:{c:'#8d7f9c', c2:'#6b5c80', pat:1, f:1.4, rough:.25, coat:.8, bump:.06, inner:'#a08a98', ves:.3},
  pv:{c:'#c07a78', c2:'#9a5656', pat:0, f:1.4, rough:.25, coat:.8, bump:.06, inner:'#a04a48'},
  nerve:{c:'#f3e6ad', c2:'#dcc67c', pat:2, f:5, rough:.32, coat:.6, bump:.1, inner:'#e6d498', solid:1},
  airway:{c:'#ecd9c8', c2:'#cf9f8e', pat:0, f:1.4, rough:.32, coat:.6, bump:.15, inner:'#d88a80'},
  cartilage:{c:'#e3e8e4', c2:'#c4d0cd', pat:0, f:1.6, rough:.28, coat:.7, bump:.06, inner:'#d4dedb', solid:1},
  disk:{c:'#dfe3df', c2:'#bccac8', pat:2, f:2.4, rough:.3, coat:.6, bump:.12, inner:'#cfe0e0', solid:1},
  bone:{c:'#ecdfc3', c2:'#cdb489', pat:4, f:2.2, rough:.5, coat:.22, bump:.22, inner:'#b5503c', solid:1},
  marrow:{c:'#b8503c', c2:'#7f2a20', pat:3, f:7, rough:.5, coat:.4, bump:.6, inner:'#a04030', solid:1},
  brain:{c:'#e39c98', c2:'#cc7470', pat:9, f:1.4, rough:.24, coat:.85, bump:.08, inner:'#e8c4b4', solid:1, ves:.7},
  brainstem:{c:'#e8c0ae', c2:'#cc988a', pat:0, f:1.5, rough:.28, coat:.8, bump:.06, inner:'#ecd0be', solid:1, ves:.4},
  csf:{c:'#7fa8c8', c2:'#5d88ac', pat:0, f:1, rough:.1, coat:1, bump:0, inner:'#5d88ac'},
  eye:{c:'#f2eee8', c2:'#e0cfc6', pat:1, f:5, rough:.15, coat:1, bump:.02, inner:'#3a2420', ves:.6},
  fetus:{c:'#d79a80', c2:'#c27f68', pat:7, f:1, rough:.5, coat:.35, bump:.12, inner:'#c08070'},
  diaph:{c:'#a8463a', c2:'#8a322a', pat:2, f:1.2, rough:.3, coat:.6, bump:.3, inner:'#a04438'},
  clot:{c:'#4a0b10', c2:'#23040a', pat:0, f:1.6, rough:.5, coat:.25, bump:.3, inner:'#3a080c', solid:1},
  pus:{c:'#d8cf8c', c2:'#b9a85c', pat:0, f:2, rough:.2, coat:.9, bump:.2, inner:'#c8bc78', solid:1},
  plaque:{c:'#ecd58e', c2:'#b98a4a', pat:3, f:4.5, rough:.45, coat:.4, bump:.8, inner:'#e0c070', solid:1},
  stone:{c:'#a88a4a', c2:'#6e5426', pat:3, f:6, rough:.45, coat:.4, bump:.6, inner:'#8a6c36', solid:1},
  drape:{c:'#2f7f9d', c2:'#256a86', pat:6, f:1, rough:.92, coat:0, bump:.3, inner:'#2a6f8a', dry:1},
  sheet:{c:'#c9d6dc', c2:'#aebfc8', pat:6, f:1, rough:.95, coat:0, bump:.2, inner:'#b3c2ca', dry:1},
  drape2:{c:'#6fb3cb', c2:'#5aa0ba', pat:6, f:1, rough:.9, coat:0, bump:.25, inner:'#5aa0ba', dry:1},
  foam:{c:'#2a2b2e', c2:'#141517', pat:6, f:6, rough:.98, coat:0, bump:.7, inner:'#1b1c1e', dry:1},
  film:{c:'#e6eef2', c2:'#d5e2e8', pat:0, f:1, rough:.12, coat:1, bump:0, inner:'#c8d6dc', dry:1},
  metal:{c:'#b9bec4', c2:'#a9afb6', pat:0, f:1, rough:.3, coat:.6, bump:0, inner:'#9aa0a6', dry:1},
  sponge:{c:'#f3f1ea', c2:'#dcd8cc', pat:6, f:3, rough:.95, coat:0, bump:.5, inner:'#e8e4da', dry:1},
  graft:{c:'#f4f4f0', c2:'#dfe0dc', pat:6, f:5, rough:.7, coat:.1, bump:.35, inner:'#d8d8d2', dry:1},
  meshp:{c:'#e9f1f6', c2:'#c6d6e0', pat:8, f:2.6, rough:.6, coat:.1, bump:.2, inner:'#d0dce4', dry:1},
  suture:{c:'#3b3f9a', c2:'#2a2d78', pat:0, f:4, rough:.4, coat:.4, bump:0, inner:'#2a2d78', dry:1},
  gut:{c:'#b99bd0', c2:'#8f6fb0', pat:0, f:4, rough:.4, coat:.4, bump:0, inner:'#8f6fb0', dry:1},
  silk:{c:'#1b1b20', c2:'#101014', pat:0, f:4, rough:.5, coat:.3, bump:0, inner:'#101014', dry:1},
  plastic:{c:'#dfe9ee', c2:'#cddbe2', pat:0, f:1, rough:.25, coat:.8, bump:0, inner:'#b8c8d0', dry:1},
  tubeblue:{c:'#3f8fd0', c2:'#2f74b0', pat:0, f:1, rough:.3, coat:.7, bump:0, inner:'#2f74b0', dry:1},
  tubered:{c:'#a01c1c', c2:'#7c1212', pat:0, f:1, rough:.15, coat:1, bump:0, inner:'#7c1212', dry:1},
  loopred:{c:'#e0322c', c2:'#c02420', pat:0, f:1, rough:.4, coat:.5, bump:0, inner:'#c02420', dry:1},
  loopblue:{c:'#2f63e0', c2:'#234cb0', pat:0, f:1, rough:.4, coat:.5, bump:0, inner:'#234cb0', dry:1},
  loopyel:{c:'#f2d024', c2:'#d0b01c', pat:0, f:1, rough:.4, coat:.5, bump:0, inner:'#d0b01c', dry:1},
};
export const TISSUES = T;
const NOISE = `
float sgH(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sgN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(sgH(i),sgH(i+vec3(1,0,0)),f.x),mix(sgH(i+vec3(0,1,0)),sgH(i+vec3(1,1,0)),f.x),f.y),mix(mix(sgH(i+vec3(0,0,1)),sgH(i+vec3(1,0,1)),f.x),mix(sgH(i+vec3(0,1,1)),sgH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sgF(vec3 p){return sgN(p)*.55+sgN(p*2.03+7.1)*.3+sgN(p*4.1+3.3)*.15;}
vec2 sgW(vec3 x){vec3 i=floor(x),f=fract(x);float a=8.,b=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){vec3 g=vec3(l,j,k);vec3 h=i+g;vec3 o=vec3(sgH(h),sgH(h+11.3),sgH(h+27.7));vec3 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float sgV(vec3 p){vec3 w=vec3(sgN(p*.8+3.),sgN(p*.8+17.),sgN(p*.8+31.))-.5;vec3 q=p*.42+w*.55;vec2 a=sgW(q);float e=a.y-a.x,m=smoothstep(.36,.6,sgN(p*.3+40.));float t=mix(.02,.075,m);
 float big=(1.-smoothstep(t*.35,t,e))*m;vec2 b=sgW(q*2.6+w*.5+5.);float e2=b.y-b.x,m2=smoothstep(.3,.62,sgN(p*.7+60.))*(.35+.65*m);float sm=(1.-smoothstep(.01,.06,e2))*m2*.5;
 return max(big,sm)+(1.-smoothstep(0.,t*3.2,e))*m*.16;}
`;
const VDEF = `
uniform vec4 uHc[${NH}];uniform vec4 uHv[${NH}];uniform float uHw[${NH}];uniform int uHn;
uniform vec4 uPc[3];uniform vec4 uPd[3];uniform vec4 uPa[3];uniform vec3 uBr;uniform float uTime,uPul,uBeat;uniform vec4 uTc[4];uniform vec4 uTv[4];uniform vec4 uMk[10];
#ifdef SG_REST
attribute vec3 rest;
#endif
attribute float aG;varying float vG;varying vec3 vP;varying vec3 vW;
vec3 sgDef(vec3 o){vec3 p=o;
 for(int i=0;i<3;i++){if(uPa[i].w>0.){vec3 q=p-uPc[i].xyz;float d=dot(q,uPd[i].xyz);if(length(q)<uPd[i].w){float f=(1.-smoothstep(uPc[i].w*.35,uPc[i].w,abs(d)))*uPa[i].w;p-=uPa[i].xyz*dot(q,uPa[i].xyz)*f*.93;}}}
 for(int i=0;i<uHn;i++){float w=uHw[i];if(uHc[i].w>0.&&w>0.){vec3 q=o-uHc[i].xyz;float d=length(q)/uHc[i].w;if(d<1.){float f=1.-d*d;f*=f*w;p+=uHv[i].w>.5?q*uHv[i].x*f:uHv[i].xyz*f;}}}
 for(int i=0;i<4;i++){if(uTc[i].w>0.){vec3 q=p-uTc[i].xyz;float d=length(q)/uTc[i].w;if(d<1.){float f=1.-d*d;p+=uTv[i].xyz*f*f;}}}
 for(int i=0;i<10;i++){if(uMk[i].w>1.5){vec3 q=p-uMk[i].xyz;float d=length(q)/.6;if(d<1.&&d>.001){float f=1.-d;p+=normalize(q)*.13*f*f*min(1.,d*6.);}}}
 return p+uBr*(sin(uTime*1.3)*.5+.5);}
`;
const FCLIP = `
varying float vG;varying vec3 vP;varying vec3 vW;uniform float uGrow;uniform vec4 uTc[4];uniform vec4 uTv[4];uniform vec4 uMk[10];
uniform vec4 uCp[12];uniform vec4 uCs[2];uniform vec2 uCm;uniform vec2 uCw;
bool sgIn(int k,vec3 p){bool in0=true;for(int i=0;i<6;i++){vec4 c=uCp[k*6+i];if(dot(c.xyz,c.xyz)>.01&&dot(p,c.xyz)>c.w)in0=false;}if(uCs[k].w>0.&&distance(p,uCs[k].xyz)>uCs[k].w)in0=false;return in0;}
void sgClip(){if(vG>uGrow)discard;
 if(uCm.x>.5||uCm.x<-.5){vec3 p=vP+(vec3(fract(sin(dot(floor(vP*9.),vec3(12.9,78.2,37.7)))*43758.5))-.5)*uCw.x;bool a=sgIn(0,p);if(uCm.x>.5?a:!a)discard;}
 if(uCm.y>.5||uCm.y<-.5){bool a=sgIn(1,vP);if(uCm.y>.5?a:!a)discard;}}
`;
export function ownUniforms() {
  return {uHw:{value:new Array(NH).fill(1)}, uPc:{value:[0, 1, 2].map(() => new V4())}, uPd:{value:[0, 1, 2].map(() => new V4())}, uPa:{value:[0, 1, 2].map(() => new V4())}, uGrow:{value:2},
    uCp:{value:Array.from({length:12}, () => new V4())}, uCs:{value:[new V4(), new V4()]}, uCm:{value:new THREE.Vector2()}, uCw:{value:new THREE.Vector2(.06, 0)}, uCapN:{value:new V3(0, 0, 1)}, uDirF:{value:new V3(0, 1, 0)}, uTint:{value:new V4(0, 0, 0, 0)}, uGlow:{value:0}, uVes:{value:1}, uPul:{value:0}};
}
function hookVertex(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VDEF)
    .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
#ifndef SG_REST
 if(uHn>0||uPa[0].w>0.||uPa[1].w>0.||uPa[2].w>0.){vec3 n0=objectNormal;vec3 a0=normalize(abs(n0.y)<.9?cross(n0,vec3(0,1,0)):cross(n0,vec3(1,0,0)));vec3 b0=cross(n0,a0);vec3 p0=sgDef(position);vec3 c0=cross(sgDef(position+a0*.05)-p0,sgDef(position+b0*.05)-p0);if(dot(c0,c0)>1e-12)objectNormal=normalize(c0);}
#endif`)
    .replace('#include <begin_vertex>', `vec3 transformed=sgDef(position);
#ifdef SG_REST
 vP=rest;
#else
 vP=position;
#endif
 vG=aG;
#ifndef FLAT_SHADED
 if(uPul>0.){float bt=fract(uTime*1.15);transformed+=normalize(objectNormal)*uPul*uBeat*(smoothstep(0.,.12,bt)*(1.-smoothstep(.12,.55,bt)));}
#endif`)
    .replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz;');
  if (!/vW=\(modelMatrix/.test(sh.vertexShader)) throw new Error('tissue shader: hook missed');
}
export function tissue(name, o = {}) {
  const t = T[name] || T.muscle, u = ownUniforms();
  const m = new THREE.MeshPhysicalMaterial({color:0xffffff, roughness:t.rough, clearcoat:t.coat, clearcoatRoughness:.16, metalness:0, side:o.side ?? THREE.DoubleSide, envMapIntensity:t.dry ? .5 : .42, transparent:!!o.op, opacity:o.op || 1, depthWrite:!o.op});
  const c1 = new THREE.Color(o.color || t.c), c2 = new THREE.Color(o.color2 || t.c2), c3 = new THREE.Color(o.inner || t.inner);
  if (o.rest) m.defines = {...m.defines, SG_REST:1};
  m.userData = {u, tis:name, c1, c2, c3};
  if (/^(artery|coronary|aneurysm)$/.test(name)) u.uPul.value = .045;
  const pat = t.pat, solid = t.solid && !o.hollow ? 1 : 0;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, u, {uC1:{value:c1}, uC2:{value:c2}, uC3:{value:c3}, uF:{value:t.f}, uB:{value:t.bump}, uV:{value:t.ves ?? 0}, uFat:{value:t.fatty || 0}});
    hookVertex(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + FCLIP + `
uniform vec3 uC1,uC2,uC3,uDirF,uCapN,uO,uN;uniform float uF,uB,uV,uFat,uDeep,uScope,uGlow,uVes;uniform vec4 uTint;float sgHt;float sgRough;
vec3 sgCol(vec3 p){vec3 q=p*uF;float n=sgF(q);vec3 c=mix(uC1,uC2,smoothstep(.25,.75,n));sgHt=n;sgRough=0.;
 #if SG_PAT==2
 vec3 d=normalize(uDirF);vec3 r=q-d*dot(q,d)*.93;float k=1.-smoothstep(.12,.55,length(fwidth(r))*4.),k2=1.-smoothstep(.12,.5,length(fwidth(r))*9.);float s=mix(.5,sgN(r*4.),k)*.6+mix(.5,sgN(r*9.),k2)*.4;c=mix(uC1,uC2,smoothstep(.2,.8,s*.75+n*.25));sgHt=s;
 #elif SG_PAT==3
 float k=1.-smoothstep(.25,1.,length(fwidth(q))*1.5);vec2 w=sgW(q*.9+vec3(sgN(q*1.3),sgN(q*1.3+9.),sgN(q*1.3+21.))*.7);float e=mix(.75,smoothstep(.0,.55,w.y-w.x),k);c=mix(uC2,uC1,e*.45+n*.7);c=mix(c,c*vec3(1.02,.80,.62),smoothstep(.55,.8,sgF(p*.6))*.35);sgHt=mix(.55,1.-w.x*w.x*.9+e*.12,k);
 #elif SG_PAT==4
 float s=sgN(q*vec3(7.));c=mix(uC1,uC2,smoothstep(.35,.95,n*.8+s*.25));c=mix(c,vec3(.62,.28,.22),smoothstep(.62,.9,sgN(q*1.7+5.))*.22);sgHt=n*.6+s*.25;
 #elif SG_PAT==5
 vec2 w=sgW(q*1.7+vec3(sgN(q*2.),sgN(q*2.+9.),sgN(q*2.+21.))*.5);float kl=1.-smoothstep(.3,1.2,length(fwidth(q))*4.);float e=(1.-smoothstep(.0,.05,w.y-w.x))*kl*smoothstep(.3,.6,sgN(q*.8+7.));c=mix(c,vec3(.30,.22,.27),e*.3);c=mix(c,vec3(.34,.27,.32),smoothstep(.6,.9,sgN(q*3.4))*.32);c=mix(c,c*vec3(1.08,.9,.9),smoothstep(.4,.7,sgN(q*.5+3.))*.5);sgHt=n*.7-e*.1;
 #elif SG_PAT==6
 float a=sin(p.x*62.*uF*.35)*sin(p.y*62.*uF*.35);c=mix(uC1,uC2,.5+.3*a+.4*(n-.5));sgHt=n*.6+a*.05;sgRough=.0;
 #elif SG_PAT==7
 float k=1.-smoothstep(.08,.35,length(fwidth(q))*14.);float s=mix(.5,sgN(q*9.),k);float t=mix(.5,sgN(q*22.),k*k*k);c=mix(uC1,uC2,smoothstep(.25,1.05,sgF(q*.35)*.8+(s-.5)*.22));c=mix(c,uC1*vec3(1.04,.86,.82),smoothstep(.5,.85,sgN(q*.9+4.))*.3);sgHt=s*.2+t*.1;
 #elif SG_PAT==8
 vec2 g=abs(fract(p.xy*uF*1.9)-.5);float a=smoothstep(.27,.33,max(g.x,g.y));if(a<.5)discard;sgHt=a;
 #elif SG_PAT==9
 c=mix(uC1,uC2,smoothstep(.3,.75,n)*.7);
 #endif
 if(uFat>0.){float f=smoothstep(.5,.62,sgF(p*.55+4.));vec2 w=sgW(p*2.6);c=mix(c,mix(vec3(.80,.52,.16),vec3(.95,.74,.32),smoothstep(0.,.35,w.y-w.x)),f*.85);sgHt+=f*.25*(1.-w.x);}
 if(uV>0.){float kv=1.-smoothstep(.5,1.6,length(fwidth(p))*uF*4.);float v=sgV(p*uF*.8)*kv;c=mix(c,mix(vec3(.50,.07,.09),vec3(.36,.10,.22),smoothstep(.45,.6,sgN(p*uF*.5+80.))),min(1.,v)*uV*.62*uVes);sgHt+=min(1.,v)*.05;}
 #ifndef SG_DRY
 {float kg=1.-smoothstep(.1,.5,length(fwidth(p))*26.);sgHt+=(sgN(p*26.)-.5)*.035*kg+(sgN(p*7.3+3.)-.5)*.05;c*=.93+.14*sgN(p*2.7+11.);}
 #endif
 return c;}
vec3 sgBump(vec3 vp,vec3 n,float h){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec2 dh=vec2(dFdx(h),dFdy(h));dh=clamp(dh,-.06,.06);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);vec3 q=abs(det)*n-g;return dot(q,q)<1e-14?n:normalize(q);}
`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n sgClip();')
      .replace('#include <color_fragment>', `#include <color_fragment>
 vec3 sgA=sgCol(vP);bool sgBack=!gl_FrontFacing;
 if(sgBack){float n=sgF(vP*3.);sgA=mix(uC3,uC3*.72,n);sgHt=n;
 #if SG_SOLID==1
  sgA=mix(sgA,uC1,.12);
 #endif
 }
 sgA=mix(sgA,uTint.rgb,uTint.a);
 diffuseColor.rgb*=sgA;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 #if SG_SOLID==1
 if(sgBack)normal=normalize((viewMatrix*vec4(uCapN,0.)).xyz);
 #endif
 normal=sgBump(-vViewPosition,normal,sgHt*uB*.32);`)
      .replace('#include <opaque_fragment>', `
 float sgD=dot(uO-vW,uN);float sgK=mix(1.-.62*smoothstep(1.5,uDeep,sgD),1.,uScope);
 outgoingLight*=sgK;outgoingLight+=diffuseColor.rgb*vec3(.10,.028,.02)*(1.-uScope*.5);
 for(int i=0;i<4;i++){if(uTc[i].w>0.){float d=distance(vW,uTc[i].xyz+uTv[i].xyz);float a=1.-smoothstep(0.,uTc[i].w*.55,d);outgoingLight*=1.-.3*a*a;
  if(uTv[i].w>1.5)outgoingLight=mix(outgoingLight,outgoingLight*.6+vec3(.5,.46,.42)*sgK,.55*(1.-smoothstep(.1,.5,d)));
  else if(uTv[i].w>.5)outgoingLight=mix(outgoingLight,vec3(.09,.06,.045),.85*(1.-smoothstep(.06,.26,d)));}}
 for(int i=0;i<10;i++){if(uMk[i].w>0.){float d=distance(vW,uMk[i].xyz);if(d<.6){float a=1.-smoothstep(.1,.42,d);outgoingLight=uMk[i].w>1.5?mix(outgoingLight,vec3(.34,.03,.03)*sgK,.7*a):mix(outgoingLight,mix(vec3(.3,.2,.12),vec3(.07,.05,.04),a)*sgK,.68*a);}}}
 #ifndef SG_DRY
 {float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5);outgoingLight+=diffuseColor.rgb*vec3(.55,.16,.12)*fr*.4*sgK;}
 #endif
 outgoingLight+=vec3(.15,.75,.95)*uGlow*(.35+.65*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.));
 #include <opaque_fragment>`);
    if (!/sgA=mix\(sgA,uTint/.test(sh.fragmentShader) || !/sgK=mix/.test(sh.fragmentShader) || !/sgClip\(\);/.test(sh.fragmentShader)) throw new Error('tissue shader: fragment hook missed');
  };
  m.defines = {...m.defines, SG_PAT:pat, SG_SOLID:solid}; if (t.dry || name === 'skin' || name === 'bone') m.defines.SG_DRY = 1;
  m.customProgramCacheKey = () => 'sg' + pat + solid + (o.rest ? 'r' : '') + (m.defines.SG_DRY ? 'd' : '');
  return m;
}
export function depthMat(mat) {                      // shadows follow the same deformation, cuts and growth
  const d = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking, side:THREE.DoubleSide});
  if (mat.defines.SG_REST) d.defines = {SG_REST:1};
  d.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, mat.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VDEF).replace('#include <begin_vertex>', 'vec3 transformed=sgDef(position);\n#ifdef SG_REST\n vP=rest;\n#else\n vP=position;\n#endif\n vG=aG;vW=transformed;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FCLIP).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n sgClip();');
  };
  d.customProgramCacheKey = () => 'sgd' + (mat.defines.SG_REST ? 'r' : '');
  return d;
}
// the same soft deformation for a point (labels, instrument tips)
export function defP(p, w) {
  const o = p.clone();
  for (let i = 0; i < G.uHn.value; i++) { const c = G.uHc.value[i], v = G.uHv.value[i]; if (c.w <= 0 || (w && !w[i])) continue;
    const q = new V3(p.x - c.x, p.y - c.y, p.z - c.z), d = q.length() / c.w; if (d >= 1) continue; let f = 1 - d * d; f *= f; if (v.w > .5) o.addScaledVector(q, v.x * f); else o.x += v.x * f, o.y += v.y * f, o.z += v.z * f; }
  return o;
}
