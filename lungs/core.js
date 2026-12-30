// Core viewer: loads the BodyParts3D thorax (lobes, airways, pulmonary vessels, heart, chest wall), builds realistic
// materials, moves everything with one shared breathing/disease deformation field, and renders solid stencil-capped slices.
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js?v=810';
import * as H3 from '../heart3d.js?v=4';
export {THREE};

export const LAYERS = [
  {id:'lung', name:'Lungs (5 lobes)', cats:['lobe'], on:true},
  {id:'air', name:'Trachea and bronchial tree', cats:['trach', 'air'], on:true},
  {id:'pa', name:'Pulmonary arteries', cats:['pa'], on:true},
  {id:'pv', name:'Pulmonary veins', cats:['pv'], on:true},
  {id:'heart', name:'Heart, aorta and great veins', cats:['heart', 'aorta', 'cava'], on:true},
  {id:'medi', name:'Esophagus and larynx', cats:['eso', 'cart_l'], on:true},
  {id:'thy', name:'Thymus (fatty in adults)', cats:['thymus'], on:false},
  {id:'diaph', name:'Diaphragm', cats:['diaph'], on:true},
  {id:'ribs', name:'Ribs, sternum, spine', cats:['rib', 'cart', 'vert', 'bone'], on:false},
  {id:'icm', name:'Intercostal muscles', cats:['icm'], on:false},
  {id:'acc', name:'Breathing muscles (accessory, abdominal)', cats:['acc', 'abd'], on:false},
  {id:'dev', name:'Tubes, lines and clots', cats:['dev'], on:true},
];
export const S = {parts:[], meshes:[], lmk:null, layer:{}, hidden:new Set(), iso:null, see:false, teach:false, ct:false,
  cut:{on:false, n:new THREE.Vector3(0, 0, -1), d:0, name:''}, listeners:{}, byId:{}};
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
const v4 = () => new THREE.Vector4();
// Shared uniforms: every material reads these, so lungs, chest wall, diaphragm and mediastinum move together.
export const U = {
  uT:{value:0}, uBr:{value:new THREE.Vector2()}, uCol:{value:new THREE.Vector2()}, uLob:{value:[0, 0, 0, 0, 0]}, uHi:{value:[0, 0, 0, 0, 0]},
  uHil:{value:[0, 1, 2, 3, 4].map(() => new THREE.Vector3())}, uHilS:{value:[new THREE.Vector3(), new THREE.Vector3()]},
  uBt:{value:0}, uShift:{value:0}, uHyp:{value:0}, uTen:{value:new THREE.Vector2()}, uFlu:{value:new THREE.Vector2(-99, -99)}, uFluT:{value:new THREE.Vector2()},
  uG:{value:new THREE.Vector3(0, 1, 0)}, uLes:{value:Array.from({length:12}, v4)}, uLesK:{value:Array.from({length:12}, v4)},
  uDiff:{value:v4()}, uDiff2:{value:new THREE.Vector4(0, 0.35, 0, 0)}, uMuc:{value:[0, 0, 0, 0, 0, 0, 0, 0]}, uAcc:{value:0}, uInsp:{value:0},
  uTeach:{value:0}, uSee:{value:0}, uCT:{value:0}, uCut:{value:new THREE.Vector4(0, 0, -1, 0)}, uCutOn:{value:0}, uPAH:{value:0}, uSpasm:{value:0}, uVQon:{value:0}, uV:{value:[1, 1, 1, 1, 1]}, uQ:{value:[1, 1, 1, 1, 1]}, uRV:{value:0}, uQpa:{value:[1, 1, 1, 1, 1]},
  uParadox:{value:0}, uPath:{value:1}, uCons:{value:[0, 0, 0, 0, 0]}, uFlail:{value:new THREE.Vector4(0, 0, 0, 0)}, uAbd:{value:0}, uTrach:{value:0},
  uDia:{value:new THREE.Vector4(1, 1, 0, 0)}, uDiaW:{value:new THREE.Vector2()}, uBelly:{value:0}, uRim:{value:0},      // the two halves of the diaphragm, right and left. x, y: how far each follows a breath (1 healthy, below 0 it is sucked up), z, w: how many cm it hangs too high; uDiaW: at work (1, red), idle (-1, pale); uBelly: how many cm the wall of the belly comes out (or sinks in, below 0) while air goes in
};

const COL = {lobe:0xd9a19c, trach:0xe8dfd2, air:0xe2d6c6, pa:0x6d7fb8, pv:0xb24c4c, heart:0x8a2c24, aorta:0xc0574a, cava:0x4c4677,
  eso:0xc98c7c, thymus:0xd9c08a, cart:0xd8dccb, cart_l:0xd8dccb, rib:0xe9dfc8, vert:0xe3d8bf, bone:0xe9dfc8, diaph:0xa04838, icm:0xa3473c,
  acc:0xa8483e, abd:0xa8483e, pleura:0x9fd0ff, dev:0xd8dde3};
const TEACH_LOBE = ['vec3(0.95,0.62,0.30)', 'vec3(0.35,0.80,0.45)', 'vec3(0.30,0.55,0.95)', 'vec3(0.92,0.80,0.30)', 'vec3(0.75,0.40,0.90)'];

// ---------------------------------------------------------------- shared GLSL
// Random numbers come from the small 3D picture that real3d.js keeps (one look instead of 8 hashes, 8 or 27 instead of 24 or 81 for
// the cell patterns); where it is missing they are worked out. HEAD goes in front of every shader that uses NOISE.
let HEAD = '';
function noiseHead() { const nz = window.Real3D && window.Real3D.noise ? window.Real3D.noise(THREE, renderer) : null; if (!nz) return; U.r3dNz = nz; HEAD = '#define R3D_NZ 1\nuniform highp sampler3D r3dNz;\n'; }
const NOISE = `
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
#ifdef R3D_NZ
float vn(vec3 p){ vec3 i=floor(p), f=p-i; return texture(r3dNz,(i+f*f*(3.0-2.0*f)+0.5)*0.03125).x; }
vec3 rnd3(vec3 c){ return texelFetch(r3dNz,ivec3(c)&31,0).yzw; }
#else
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 rnd3(vec3 c){ return vec3(hsh(c),hsh(c+17.13),hsh(c+31.71)); }
#endif
const mat3 TILT=mat3(0.7604,0.4895,-0.4268,-0.3140,0.8553,0.4122,0.5668,-0.1794,0.8041);      // turns a place obliquely, so that no slice runs along the grid of the noise
float fbm(vec3 p){ return vn(p)*0.5+vn(p*2.03+3.1)*0.3+vn(p*4.07+7.7)*0.2; }
vec2 vor(vec3 p, out vec3 g1, out vec3 g12){ vec3 i=floor(p), f=fract(p), r1=vec3(1.0), r2=vec3(1.0); float d1=8.0, d2=8.0;   // g1: how x changes from place to place, g12: how y - x does
  for(int z=-1;z<=1;z++) for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec3 g=vec3(float(x),float(y),float(z));
    vec3 r=g+rnd3(i+g)-f; float d=dot(r,r);
    if(d<d1){ d2=d1; r2=r1; d1=d; r1=r; } else if(d<d2){ d2=d; r2=r; } }
  vec2 v=vec2(sqrt(d1),sqrt(d2)); g1=-r1/(v.x+1e-4); g12=-g1-r2/(v.y+1e-4); return v; }
vec2 vor(vec3 p){ vec3 a, b; return vor(p, a, b); }
// the same from the 8 cells around the point only, a third of the work: enough for the lobule outlines on the lung surface
vec2 vor8(vec3 p, out vec3 g12, out vec3 id){ vec3 i=floor(p-0.5), f=p-i, r1=vec3(1.0), r2=vec3(1.0); float d1=9.0, d2=9.0; id=vec3(0.5);
  for(int z=0;z<2;z++) for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec3 o=vec3(float(x),float(y),float(z)), g=i+o, k=rnd3(g);
    vec3 r=o+0.5+(k-0.5)*0.75-f; float d=dot(r,r);
    if(d<d1){ d2=d1; r2=r1; d1=d; r1=r; id=k; } else if(d<d2){ d2=d; r2=r; } }
  vec2 v=vec2(sqrt(d1),sqrt(d2)); g12=r1/(v.x+1e-4)-r2/(v.y+1e-4); return v; }   // g12: how y - x changes from place to place; id: three numbers of its own for each cell
`;
const DEFORM = `
uniform float uT,uBt,uShift,uHyp,uAcc,uInsp,uPAH,uSpasm,uParadox,uAbd,uTrach,uRV; uniform vec2 uBr,uCol,uTen,uFlu; uniform vec3 uG; uniform vec4 uDia; uniform float uBelly,uRim;
uniform float uLob[5]; uniform vec3 uHil[5]; uniform vec3 uHilS[2]; uniform vec4 uFlail;
// breathing: the base of each lung (and the diaphragm under it) moves down most, the chest wall moves out and forward
vec3 breathe(vec3 p, float b, float sg, float wall){
  float t=clamp((13.6-p.y)/25.0,0.0,1.0), ty=min(t, 1.0-0.3*uRim);      // uRim: the domes move, the rim of the diaphragm stays (it is fixed to the ribs)
  vec3 d=vec3(0.0);
  d.y -= b*(2.2*ty*ty+0.25*ty)*(1.0-wall*0.75)*mix(mix(uDia.x,uDia.y,smoothstep(-2.0,2.0,p.x)),1.0,wall);
  d.x += sg*b*0.55*clamp(abs(p.x)/12.0,0.0,1.0)*(0.4+0.6*t);
  d.z += b*0.75*clamp((p.z+8.0)/17.0,0.0,1.0)*(0.5+0.5*t);
  d.y += wall*b*0.35*clamp((p.z+6.0)/15.0,0.0,1.0);
  return d;
}
vec3 hyper(vec3 p, float sg){ float t=clamp((13.6-p.y)/25.0,0.0,1.0);
  return uHyp*vec3(sg*0.8*clamp(abs(p.x)/12.0,0.0,1.0), -2.6*t*t, 1.6*clamp((p.z+8.0)/17.0,0.0,1.0)); }
// trapped air: overfilled lungs press the domes of the diaphragm flat and close in on the heart
vec3 flat3(vec3 p, float sg){ float ax=abs(p.x), f=clamp((13.6-p.y)/17.0,0.0,1.0);
  float dome=(1.0-smoothstep(8.0,12.5,ax))*smoothstep(-8.5,-4.5,p.z)*(1.0-smoothstep(6.0,9.5,p.z))*(1.0-0.42*exp(-(p.x-2.5)*(p.x-2.5)/12.0));
  float up=mix(uDia.z,uDia.w,smoothstep(-2.0,2.0,p.x));     // a paralyzed half hangs too high
  return uHyp*vec3(-sg*0.8*exp(-(ax-4.0)*(ax-4.0)/9.0)*smoothstep(-9.0,-3.0,p.y)*(1.0-smoothstep(4.0,9.0,p.y)), -3.6*f*f*dome, 0.0) + vec3(0.0, up*f*f*dome, 0.0); }
// mediastinal shift: tension pneumothorax pushes the middle of the chest away, collapse pulls it toward the bad side
float midW(vec3 p){ return exp(-p.x*p.x/26.0)*clamp((p.y+12.0)/8.0,0.0,1.0)*(1.0-smoothstep(12.0,19.0,p.y)); }
vec3 lungDef(vec3 p, int lobe){
  int side = lobe<3?0:1; float sg = side==0?-1.0:1.0;
  vec3 q=p;
  float lc=uLob[lobe]; q = mix(q, uHil[lobe], lc*0.62);
  float c=side==0?uCol.x:uCol.y; vec3 hs=uHilS[side];
  // pneumothorax: the lung shrinks toward its hilum, most from the apex and the side wall
  vec3 rel=q-hs; q = hs + rel*vec3(1.0-0.66*c, 1.0-0.58*c, 1.0-0.6*c);
  // pleural fluid: the lung floats on the fluid and is squashed above it
  float lv=side==0?uFlu.x:uFlu.y; float h=dot(q,uG);
  if(lv>-90.0 && h<lv){ q += uG*(lv-h)*0.92; }
  float b=side==0?uBr.x:uBr.y;
  q += breathe(q,b,sg,0.0)*(1.0-0.85*c) + hyper(p,sg) + flat3(p,sg);
  q.x += uShift*midW(p);
  return q;
}
vec3 wallDef(vec3 p, float wall){
  float sg = p.x<0.0?-1.0:1.0; float b = p.x<0.0?uBr.x:uBr.y; float ten = p.x<0.0?uTen.x:uTen.y;
  vec3 q=p + breathe(p,max(b,0.0),sg,wall) + hyper(p,sg);
  // tension: the bad side's chest wall bulges and its rib spaces widen
  q += ten*vec3(sg*0.9*clamp(abs(p.x)/12.0,0.0,1.0), -0.6*clamp((13.6-p.y)/25.0,0.0,1.0), 0.4*clamp((p.z+8.0)/17.0,0.0,1.0));
  // flail segment moves the wrong way (in on inspiration)
  if(uFlail.w>0.0){ float dd=distance(p,uFlail.xyz); float k=exp(-dd*dd/10.0); q -= normalize(vec3(p.x,0.0,p.z)+1e-4)*k*uParadox*1.1; }
  return q;
}
vec3 diaphDef(vec3 p){
  float sg = p.x<0.0?-1.0:1.0; float b = mix(uBr.x,uBr.y,smoothstep(-2.0,2.0,p.x)); float ten = p.x<0.0?uTen.x:uTen.y;
  vec3 br = breathe(p,b,sg,0.0); br *= mix(1.0, 0.12+0.88*(1.0-smoothstep(7.5,12.0,abs(p.x)))*smoothstep(-9.0,-4.0,p.z)*(1.0-smoothstep(6.0,10.0,p.z))*smoothstep(-13.0,-7.0,p.y), uRim);
  vec3 q = p + br + hyper(p,sg) + vec3(0.0,flat3(p,sg).y,0.0);
  q.y -= ten*1.8*clamp((p.y+12.0)/10.0,0.0,1.0);
  q.x += uShift*midW(p)*0.5;
  return q;
}
vec3 midDef(vec3 p, float k){ float sg=p.x<0.0?-1.0:1.0; float b=0.5*(uBr.x+uBr.y);
  vec3 q=p + breathe(p,b,sg,0.0)*k*clamp((6.0-p.y)/12.0,0.0,1.0);
  q.x += uShift*midW(p); return q; }
`;
// pathology colouring shared by the lung surface and the lung cut face
const PATH = `
uniform vec4 uLes[12]; uniform vec4 uLesK[12]; uniform vec4 uDiff,uDiff2; uniform float uHi[5]; uniform float uT; uniform vec3 uG; uniform vec2 uCol,uFluT; uniform float uLob[5],uTeach,uCT; uniform float uCons[5];
uniform float uPath; uniform float uVQon; uniform float uV[5]; uniform float uQ[5]; uniform vec3 uHil[5];
// V/Q map: green = matched, red/purple = low V/Q or shunt (perfused, not ventilated), blue = high V/Q or dead space (ventilated, not perfused)
vec3 vqCol(vec3 p, int lobe, float dens){
  float dep = clamp(0.5 - dot(p,uG)/16.0, 0.0, 1.0);
  float v = uV[lobe]*(1.0-clamp(dens,0.0,1.0)*0.97)*mix(0.7,1.3,dep);
  float q = uQ[lobe]*mix(0.3,1.7,dep);
  float t = clamp(log2(max(v,0.005)/max(q,0.005))/2.5, -1.0, 1.0);
  vec3 ok=vec3(0.22,0.72,0.36), lo=vec3(0.78,0.1,0.32), hi=vec3(0.2,0.45,0.95);
  vec3 c = t<0.0 ? mix(ok, lo, -t) : mix(ok, hi, t);
  return c*(0.8+0.2*vn(p*3.0));
}
vec3 lesCol(float ty){
  if(ty<1.5) return vec3(0.46,0.13,0.14);        // consolidation (red hepatization)
  if(ty<2.5) return vec3(0.33,0.07,0.12);        // hemorrhage / contusion
  if(ty<3.5) return vec3(0.86,0.84,0.78);        // tumor
  if(ty<4.5) return vec3(0.38,0.06,0.09);        // infarct
  if(ty<5.5) return vec3(0.93,0.90,0.88);        // bulla
  if(ty<6.5) return vec3(0.88,0.82,0.6);         // caseous cavity
  if(ty<7.5) return vec3(0.78,0.58,0.56);        // ground glass
  return vec3(0.85,0.75,0.35);                   // pus / abscess
}
// returns how dense (airless) the tissue is at p: 0 aerated .. 1 solid; colors col
float lungPath(vec3 p, int lobe, inout vec3 col, inout float rough, inout vec3 bh){
  if(uPath<0.5) return 0.0;                                 // a healthy lung
  float dens=0.0; vec3 px=dFdx(p), py=dFdy(p);
  int side = lobe<3?0:1;
  float dep = clamp(0.5 - dot(p,uG)/16.0, 0.0, 1.0);        // 0 non-dependent .. 1 most dependent
  float n1=fbm(p*1.3), n2=clamp((fbm(p*3.3)-0.5)*1.5+0.5,0.0,1.0);
  // ARDS: heavy, wet, dusky dependent lung; patchy elsewhere
  if(uDiff.x>0.0){ float o=uDiff2.z, w=uDiff.x*clamp(smoothstep(0.25+o,0.75+o,dep+0.25*(n1-0.5))*0.9 + 0.35*smoothstep(0.55+0.6*o,0.8+0.6*o,n1),0.0,1.0);   // o: how far PEEP has opened it, uDiff2.w: the open part is overstretched
    dens-=uDiff2.w*smoothstep(0.6,0.25,dep)*0.6;
    col=mix(col, mix(vec3(0.42,0.1,0.12),vec3(0.55,0.2,0.2),n2), w*0.9); rough=mix(rough,0.35,w); dens=max(dens,w*0.9); }
  // pulmonary edema: perihilar "bat wing" plus dependent fluid
  if(uDiff.y>0.0){ vec3 hs=side==0?vec3(-2.0,3.0,-1.5):vec3(2.5,3.0,-1.5); float w=uDiff.y*clamp(exp(-dot(p-hs,p-hs)/45.0)*1.3+0.45*dep+0.2*(n1-0.5),0.0,1.0);
    col=mix(col, vec3(0.62,0.27,0.27), w*0.8); rough=mix(rough,0.18,w); dens=max(dens,w*0.75); }
  // fibrosis (UIP): basal, subpleural, cobblestone honeycombing
  if(uDiff.z>0.0){ float w=uDiff.z*clamp(smoothstep(4.0,-9.0,p.y)+0.2*(n1-0.5),0.0,1.0); vec3 g1, g2; vec2 v=vor(p*2.4,g1,g2); vec3 h3=smoothstep(0.0,0.18,v.y-v.x+vec3(0.0,dot(g2,dFdx(p)),dot(g2,dFdy(p)))*2.4); float hc=h3.x;
    col=mix(col, mix(vec3(0.55,0.47,0.45),vec3(0.75,0.62,0.58),hc), w*0.85); bh-=w*h3*1.5; rough=mix(rough,0.75,w); dens=max(dens,w*0.6); }
  // emphysema: pale, over-inflated upper lobes with small bullae and soot
  if(uDiff.w>0.0){ float w=uDiff.w*clamp(smoothstep(-3.0,9.0,p.y)+0.3,0.0,1.0); vec3 g1, g2; vec2 v=vor(p*1.6,g1,g2); vec3 b3=1.0-smoothstep(0.0,0.35,v.x+vec3(0.0,dot(g1,dFdx(p)),dot(g1,dFdy(p)))*1.6); float bl=b3.x;
    col=mix(col, vec3(0.86,0.74,0.72), w*0.6); col=mix(col, vec3(0.95,0.92,0.9), w*bl*0.5); bh+=w*b3*1.2; dens-=w*0.3; }
  // ground glass (viral pneumonia): patchy, peripheral, lower zones
  if(uDiff2.x>0.0){ float per=smoothstep(4.0,9.0,length(p.xz-vec2(side==0?-1.5:1.5,-1.0))+0.5*abs(p.x)); float w=uDiff2.x*clamp(per*smoothstep(0.42,0.62,n1)+0.25*smoothstep(8.0,-8.0,p.y)*smoothstep(0.5,0.7,n1),0.0,1.0);
    col=mix(col, vec3(0.74,0.48,0.46), w*0.75); dens=max(dens,w*0.45); }
  // lobar consolidation (lobar pneumonia): the whole lobe turns solid, patchy at first
  float cs=uCons[lobe]; if(cs>0.0){ float w=cs*clamp(0.55+0.9*(n1-0.5)+0.6*cs,0.0,1.0); vec3 cc=mix(vec3(0.5,0.14,0.15),vec3(0.62,0.42,0.38),smoothstep(0.75,1.0,cs)*n2);
    col=mix(col, cc*(0.85+0.3*n2), w*0.9); rough=mix(rough,0.55,w); dens=max(dens,w); }
  // focal lesions
  for(int i=0;i<12;i++){ vec4 L=uLes[i]; vec4 K=uLesK[i]; if(K.y<=0.0) continue; vec3 rl=p-L.xyz; float d=length(rl); if(d>L.w*1.5) continue; float ty=K.x, fr=fbm(p*2.6+float(i)*3.0)-0.5, ft=vn(p*9.0)-0.5;
    vec3 lc; float w, solid;
    if(ty>2.5 && ty<3.5){                                    // tumor: a firm gray-white mass with a sharp border and strands that pull on the lung around it, coal pigment and a dull center
      float an=vn(normalize(rl+1e-4)*3.4+float(i)*7.0)-0.5, r=L.w*(0.86+0.34*an+0.16*fr), strand=smoothstep(0.16,0.34,vn(normalize(rl+1e-4)*7.5+float(i))-0.42)*(1.0-smoothstep(r,r*1.38,d));
      w=max(1.0-smoothstep(r*0.95,r*1.01,d), strand*0.75); lc=mix(vec3(0.95,0.87,0.82),vec3(0.83,0.70,0.65),clamp(0.5+fr*1.6,0.0,1.0)); lc=mix(lc, vec3(0.84,0.74,0.55), smoothstep(0.5,0.15,d/r)*0.4*smoothstep(0.4,0.6,vn(p*2.2)));
      lc*=0.93+0.16*vn(p*15.0); lc=mix(lc, vec3(0.13,0.11,0.12), smoothstep(0.64,0.80,vn(TILT*p*4.3+3.0+1.3*fr)*0.7+vn(TILT*p*11.0)*0.3)*0.5*smoothstep(0.35,0.9,d/r)); w*=K.y; rough=mix(rough,0.6,w);
      bh+=w*vec3(vn(p*6.0),vn((p+px)*6.0),vn((p+py)*6.0))*0.8; solid=w; }
    else if(ty>3.5 && ty<4.5){                               // infarct: a dark red wedge with its tip toward the lung root and a pale rim where it borders on living lung
      vec3 ax=normalize(L.xyz-uHil[lobe]+1e-3); float al=dot(rl,ax), wd=(al+L.w*1.05)*0.62, rd=length(rl-ax*al), q=max(rd-wd, (al-L.w*0.95)*1.2)+fr*L.w*0.16+ft*0.05; w=K.y*(1.0-smoothstep(-0.10,0.05,q));
      lc=mix(vec3(0.40,0.06,0.085),vec3(0.52,0.11,0.12),n2); lc=mix(lc, vec3(0.66,0.42,0.36), smoothstep(-0.26,-0.08,q)*0.4); rough=mix(rough,0.42,w); solid=w; }
    else if(ty>5.5 && ty<6.5){                               // caseous cavity: cheesy yellow-white wall, ragged inside, a red rim outside
      float r=L.w*(0.80+0.30*fr), ri=r*(0.46+0.35*fr+0.16*ft); w=K.y*(1.0-smoothstep(r,r*1.22,d)); lc=mix(vec3(0.90,0.85,0.68),vec3(0.78,0.68,0.46),n2)*(0.92+0.16*vn(p*14.0)); lc=mix(lc, vec3(0.47,0.13,0.14), smoothstep(r*0.92,r*1.02,d));
      lc=mix(lc, mix(vec3(0.07,0.025,0.02),vec3(0.36,0.25,0.17),smoothstep(ri*0.55,ri,d)), 1.0-smoothstep(ri*0.94,ri*1.02,d)); bh-=w*(1.0-smoothstep(ri*0.7,ri*1.04,vec3(d,length(rl+px),length(rl+py))))*3.0; rough=mix(rough,0.5,w); solid=w*smoothstep(ri*0.94,ri*1.02,d); }
    else if(ty>7.5){                                         // abscess: thick pus in a dark red wall
      float r=L.w*(0.84+0.30*fr), ri=r*(0.62+0.10*ft); w=K.y*(1.0-smoothstep(r,r*1.2,d)); lc=mix(vec3(0.43,0.09,0.10),vec3(0.56,0.20,0.17),n2); lc=mix(lc, vec3(0.80,0.66,0.52), (smoothstep(ri*0.95,ri*1.02,d)-smoothstep(ri*1.05,ri*1.2,d))*0.6);
      lc=mix(lc, mix(vec3(0.83,0.76,0.42),vec3(0.70,0.62,0.33),n2)*(0.92+0.14*vn(p*7.0)), 1.0-smoothstep(ri*0.96,ri*1.02,d)); rough=mix(rough, d<ri?0.2:0.45, w); solid=w; }
    else { float r=L.w*(0.88+0.42*fr+0.10*ft); w=K.y*(1.0-smoothstep(r*0.62,r,d)); if(w<=0.0) continue;       // consolidation, blood, bulla, ground glass: no sharp border
      lc=lesCol(ty)*(0.86+0.28*n2); rough=mix(rough,0.45,w); solid=(ty>4.5&&ty<5.5)?-0.6*w:(ty>6.5&&ty<7.5?w*0.45:w); }
    if(w<=0.0) continue; col=mix(col, lc, w*0.94); dens=max(dens, solid); }
  // collapsed (airless) lung: dark, purple-red and solid
  float lc=uLob[lobe]; float c=side==0?uCol.x:uCol.y; float a=max(lc,c*0.85);
  if(a>0.0){ col=mix(col, vec3(0.36,0.1,0.15)*(0.9+0.2*n2), a*0.85); dens=max(dens,a); }
  // compressed lung above pleural fluid
  float fl=side==0?uFluT.x:uFluT.y; if(fl>0.0){ col=mix(col, vec3(0.42,0.13,0.16), fl*smoothstep(0.55,0.95,dep)); }
  return clamp(dens,-1.0,1.0);
}
vec3 lungBase(vec3 p, int lobe, float ao, out vec3 bh, out float rough){
  float n=fbm(p*2.2), f=vn(p*9.0), a=vn(p*0.8), g=vn(p*0.6+3.0), px=length(fwidth(p));
  vec3 pa=dFdx(p), pb=dFdy(p), gv, id, w=0.7*(vec3(a,g,0.5+(n-0.5)*0.45)-0.5)+0.1*(vec3(vn(p*3.1+2.0),vn(p*3.1+8.0),f)-0.5);
  // Secondary lobules, 1 to 2 cm across, seen through a smooth wet membrane. The septa between them are thin and unevenly pigmented, so
  // they show as bent, broken gray lines and not as a net of even cracks; every lobule holds a little more or less blood than the next.
  vec2 v=vor8((p+w)*0.85, gv, id); float e=v.y-v.x, sw=0.035+px*1.2, sept=(1.0-smoothstep(0.0,sw,e))*min(1.0,0.05/sw);   // from far away the lines get fainter, not thicker
  float brk=smoothstep(0.28,0.6,vn(p*1.7+21.0)), halo=1.0-smoothstep(0.0,0.2,e);
  vec3 c=mix(vec3(0.85,0.53,0.51), vec3(0.93,0.68,0.64), n);
  c*=0.93+0.13*id.x; c=mix(c, vec3(0.75,0.45,0.49), 0.34*smoothstep(0.62,0.95,id.y));                     // fuller and emptier lobules
  c=mix(c, vec3(0.78,0.58,0.61), 0.22*smoothstep(0.45,0.8,g));               // gray-lilac patches
  float dep=clamp(0.5 - dot(p,uG)/16.0, 0.0, 1.0);
  c=mix(c, vec3(0.7,0.33,0.34), smoothstep(0.55,1.0,dep)*0.45);            // dependent congestion
  // groups of air sacs, 2 to 3 mm across: a second, finer net inside each lobule, gone from farther away
  float k2=1.0-smoothstep(0.035,0.09,px), e2=1.0; vec3 g2=vec3(0.0), id2=vec3(0.5);
  if(k2>0.0){ vec2 v2=vor8((p+0.12*vec3(f,vn(p*7.0+5.0),n))*3.6, g2, id2); e2=v2.y-v2.x; float l2=(1.0-smoothstep(0.0,0.05+px*4.0,e2))*k2;
    c*=1.0+(0.09*(id2.x-0.5))*k2; c=mix(c, vec3(0.66,0.4,0.42), l2*(0.12+0.2*brk)); }
  float soot=uDiff2.y*smoothstep(0.62,0.8,vn(p*3.0+11.0))*(sept*0.8+smoothstep(0.85,0.95,f));   // anthracotic pigment
  c=mix(c, vec3(0.12,0.1,0.11), clamp(soot,0.0,0.85));
  c=mix(c, vec3(0.45,0.33,0.38), sept*(0.12+0.5*brk)); c=mix(c, vec3(0.62,0.42,0.45), halo*brk*0.2);
  // the air sacs themselves, a quarter of a millimeter: a fine foam under the membrane, close up only
  vec3 al=vec3(0.5); float k3=1.0-smoothstep(0.010,0.024,px);
  if(k3>0.0){ vec3 g3, id3; vec2 v3=vor8(p*27.0, g3, id3); float e3=v3.y-v3.x; al=smoothstep(0.0,0.55,e3+vec3(0.0,dot(g3,pa),dot(g3,pb))*27.0); c*=1.0+(al.x-0.62)*0.16*k3; al=mix(vec3(0.5),al,k3); }
  bh = smoothstep(0.0,0.22,e+vec3(0.0,dot(gv,pa),dot(gv,pb))*0.85)*0.2 + smoothstep(0.0,0.3,e2+vec3(0.0,dot(g2,pa),dot(g2,pb))*3.6)*0.05*k2 + al*0.045
     + (vec3(vn(p*4.466+3.1),vn((p+pa)*4.466+3.1),vn((p+pb)*4.466+3.1))*0.3 + n)*0.3; rough = 0.42 + 0.2*f;
  if(uTeach>0.5){ vec3 tc[5]; tc[0]=${TEACH_LOBE[0]}; tc[1]=${TEACH_LOBE[1]}; tc[2]=${TEACH_LOBE[2]}; tc[3]=${TEACH_LOBE[3]}; tc[4]=${TEACH_LOBE[4]}; c=mix(c,tc[lobe],0.7); }
  return c;
}
`;

// The relief: h holds the height at this point, one point of the screen to the right and one up. dFdx(height) would give one slope to
// every block of 2 x 2 points, and wet highlights would show a fine mosaic.
function bumpChunk() {
  return `vec3 bumpN(vec3 n, vec3 h, float k, vec3 vp){ vec3 dpx=dFdx(-vp), dpy=dFdy(-vp); float dhx=h.y-h.x, dhy=h.z-h.x;
  vec3 r1=cross(dpy,n), r2=cross(n,dpx); float det=dot(dpx,r1); vec3 g=sign(det)*(dhx*r1+dhy*r2); return normalize(abs(det)*n - g*k); }`;
}

// a grain of its own, only where real3d.js does not bring the tissue's relief
const grain = (at, h, k) => `\n#ifndef R3D_TONE\n { vec3 a = dFdx(vOP), b = dFdy(vOP); bh = vec3(vn(${at}), vn(${at.replace('vOP', '(vOP+a)')}), vn(${at.replace('vOP', '(vOP+b)')}))*${h.toFixed(2)}; rk = ${k}; }\n#endif\n`;
function makeMat(cat) {
  const tissue = ['lobe', 'heart', 'aorta', 'cava', 'pa', 'pv', 'eso', 'thymus', 'diaph', 'icm', 'acc', 'abd', 'air', 'trach'].includes(cat);
  const bone = ['rib', 'vert', 'bone', 'cart', 'cart_l'].includes(cat);
  const m = new THREE.MeshPhysicalMaterial({color:COL[cat] ?? 0xcccccc, roughness:bone ? 0.62 : 0.45, metalness:0, side:THREE.DoubleSide,
    clearcoat:tissue ? 0.5 : 0.15, clearcoatRoughness:0.3, sheen:tissue ? 0.3 : 0, sheenRoughness:0.6, sheenColor:new THREE.Color(0xffb0a0)});
  m.userData.cat = cat;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    let def = 'transformed = midDef(position, 0.0);';
    if (cat === 'lobe') def = 'int lobe=int(aw.x*255.0+0.5); transformed = lungDef(position, lobe);';
    else if (cat === 'pleura') def = 'transformed = wallDef(position, 0.0)*0.985;';
    else if (['rib', 'cart', 'icm', 'bone'].includes(cat)) def = 'transformed = wallDef(position, 1.0);';
    else if (cat === 'diaph') def = 'transformed = diaphDef(position);';
    else if (cat === 'abd') def = 'transformed = wallDef(position, 1.0); transformed.z += (0.9*(uBr.x*uDia.x+uBr.y*uDia.y)*0.5 - uAbd*0.5*(1.0-uInsp) + uBelly*uInsp)*smoothstep(-6.0,-14.0,position.y);';
    else if (cat === 'acc') def = 'transformed = wallDef(position, 1.0); transformed.y += uAcc*uInsp*0.35*smoothstep(8.0,16.0,position.y);';
    else if (['air', 'pa', 'pv'].includes(cat)) def = `int lc=int(aw.x*255.0+0.5); float gen=aw.y;
      if(lc<5){ transformed = lungDef(position, lc); }
      else { float sg=position.x<0.0?-1.0:1.0; transformed = midDef(position, 0.35); int sd=lc==5?0:1; float c=sd==0?uCol.x:uCol.y;
        transformed = mix(transformed, uHilS[sd], 0.0); }
      ${cat === 'air' ? 'transformed -= objectNormal*uSpasm*0.11*smoothstep(0.15,0.6,gen);' : ''}
      ${cat === 'pa' ? 'transformed += objectNormal*uPAH*0.35*(1.0-smoothstep(0.1,0.45,gen));' : ''}`;
    else if (cat === 'trach') def = 'transformed = midDef(position, 0.0);';
    else if (cat === 'heart') def = '';
    else if (cat === 'dev') def = 'transformed = position;';
    sh.vertexShader = DEFORM + 'attribute vec4 aw; varying vec4 vAw; varying vec3 vOP; varying vec3 vWP;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; ' + def + (TUBES.has(cat) ? `\n#ifdef R3D_INNER\n transformed -= objectNormal*aw.z*2.55*${['air', 'trach'].includes(cat) ? '0.2' : '0.13'};\n#endif\n` : ''))
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
    if (!sh.vertexShader.includes('vWP = (')) sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n vWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
    let body = '#include <color_fragment>\n float ao = vAw.w; vec3 bh=vec3(0.0); float rk=0.0, rough2=-1.0;';
    if (cat === 'lobe') body += `
      #define R3D_BARE true
      int lobe=int(vAw.x*255.0+0.5); float rr; vec3 lc0 = lungBase(vOP, lobe, ao, bh, rr); rough2=rr;
      float dn = lungPath(vOP, lobe, lc0, rough2, bh); if(uVQon>0.5) lc0 = mix(lc0, vqCol(vOP, lobe, dn), 0.85); diffuseColor.rgb = pow(lc0, vec3(2.2));
      { float fg=vAw.y; vec3 f3=fg+vec3(0.0,dFdx(fg),dFdy(fg)); bh -= f3*f3*(3.0-f3)*1.7; diffuseColor.rgb *= mix(vec3(1.0),vec3(0.34,0.2,0.2),smoothstep(0.45,1.05,fg)); }   // the fissure: two rounded edges with a shadow between them (tools/fissure.py)
      diffuseColor.rgb *= 0.45+0.55*ao; rk=0.03;
      if(uHi[lobe]>0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.7,0.1)*(0.5+0.5*ao), 0.55*uHi[lobe]*(0.75+0.25*sin(uT*5.0)));
      if(uSee>0.5){ diffuseColor.a *= 0.32; }`;
    else if (cat === 'air' || cat === 'trach') body += `
      int lc=int(vAw.x*255.0+0.5); float rings = 0.5+0.5*sin(vOP.y*${cat === 'trach' ? '13.0' : '9.0'} + vOP.x*2.0);
      diffuseColor.rgb *= 0.86 + 0.16*smoothstep(0.2,0.8,rings); float rp = vOP.y*${cat === 'trach' ? '13.0' : '9.0'} + vOP.x*2.0; bh = (0.5+0.5*sin(rp + vec3(0.0,dFdx(rp),dFdy(rp))))*0.8; rk=0.04;
      float mu = uMuc[lc]; if(mu>0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74,0.72,0.32), mu*0.85);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86,0.42,0.4), uSpasm*0.6*smoothstep(0.1,0.5,vAw.y));
      diffuseColor.rgb *= 0.45+0.55*ao;
      if(uTeach>0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97,0.95,0.9), 0.5);`;
    else if (cat === 'pa' || cat === 'pv') body += `
      float nz=vn(vOP*5.0); diffuseColor.rgb *= 0.9+0.2*nz; diffuseColor.rgb *= 0.45+0.55*ao; ${grain('vOP*5.0', 0.4, 0.02)}
      if(uTeach>0.5) diffuseColor.rgb = ${cat === 'pa' ? 'vec3(0.25,0.42,0.95)' : 'vec3(0.92,0.25,0.22)'}*(0.5+0.5*ao);`;
    else if (cat === 'heart') ;                          // heart3d.js, see below
    else if (['diaph', 'icm', 'acc', 'abd'].includes(cat)) body += `

#ifdef R3D_TONE
      diffuseColor.rgb *= 0.94;   // the fibers are drawn by real3d.js
#else
      float st = 0.5+0.5*sin(dot(vOP, vec3(${cat === 'diaph' ? '2.0,1.0,3.0' : '1.0,9.0,2.0'})*2.4) + 2.0*vn(vOP*2.0));
      diffuseColor.rgb *= 0.82+0.24*st; bh=vec3(st,st+dFdx(st),st+dFdy(st))*0.7; rk=0.03;
#endif
      ${cat === 'diaph' ? 'float tend=smoothstep(4.5,1.5,length(vOP.xz-vec2(0.5,1.0))); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.86,0.82,0.74), tend*0.8);\n#define R3D_SOFT tend\n float wk=mix(uDiaW.x,uDiaW.y,smoothstep(-1.2,1.2,vOP.x))*(1.0-0.85*tend); diffuseColor.rgb = wk>0.0 ? mix(diffuseColor.rgb, vec3(1.0,0.2,0.12), wk*(0.2+0.55*uInsp)) : mix(diffuseColor.rgb, vec3(0.5,0.45,0.45), -wk*0.8);\n' : ''}
      ${cat === 'acc' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5,0.45,0.45), uRim*0.8*(1.0-smoothstep(0.05,0.4,uAcc))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.25,0.15), uAcc*(0.35+0.45*uInsp));' : ''}
      ${cat === 'abd' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5,0.45,0.45), uRim*0.7*(1.0-smoothstep(0.05,0.4,uAbd))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.25,0.15), uAbd*(0.3+0.5*(1.0-uInsp)));' : ''}
      diffuseColor.rgb *= 0.45+0.55*ao;`;
    else if (['rib', 'vert', 'bone', 'cart', 'cart_l'].includes(cat)) body += `
      float nz=vn(vOP*7.0); diffuseColor.rgb *= 0.88+0.18*nz; diffuseColor.rgb *= 0.4+0.6*ao; ${grain('vOP*7.0', 0.5, 0.02)}`;
    else if (cat === 'pleura') body += `
      int sd = vOP.x<0.0?0:1; float lv = sd==0?uFlu.x:uFlu.y; float ft = sd==0?uFluT.x:uFluT.y; float px = sd==0?uCol.x:uCol.y;
      if(lv>-90.0 && dot(vWP,uG)<lv){
        vec3 fc = ft>2.5? vec3(0.8,0.72,0.3) : ft>1.5? vec3(0.42,0.03,0.05) : vec3(0.98,0.9,0.62);
        diffuseColor.rgb = fc*(0.85+0.15*vn(vOP*3.0+uT*0.3)); diffuseColor.a = ft>1.5?0.86:0.62;
        float edge = smoothstep(lv-0.25, lv, dot(vWP,uG)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), edge*0.35);
      } else if(px>0.02){ diffuseColor.rgb = vec3(0.65,0.85,1.0); diffuseColor.a = 0.16*min(1.0,px*2.0); }
      else discard;`;
    else body += `float nz=vn(vOP*5.0); diffuseColor.rgb *= (0.9+0.2*nz)*(0.45+0.55*ao); ${grain('vOP*5.0', 0.4, 0.02)}`;
    if (TUBES.has(cat)) body += `
      // in a slice you look into the open tube: a wet lining that gets darker with depth
      #define R3D_NOT (!gl_FrontFacing && uCutOn > 0.5)
      if(R3D_NOT){ float dd=max(dot(vWP,uCut.xyz)+uCut.w,0.0), tr=vAw.z*2.55+0.05; vec3 lin=vec3(${LINING[cat].map(v => Math.pow(v, 2.2).toFixed(3))}); if(uTeach>0.5) lin=mix(lin,diffuseColor.rgb,0.6);
        diffuseColor.rgb=lin*(0.92+0.16*vn(vOP*6.0))*(0.05+0.95*exp(-dd/(tr*1.5))); rough2=0.32; rk=0.0; }`;
    sh.fragmentShader = HEAD + NOISE + bumpChunk() + (cat === 'lobe' ? PATH : 'uniform float uTeach,uSee,uCT; uniform float uMuc[8]; uniform float uSpasm,uAcc,uInsp,uAbd,uRim; uniform vec2 uDiaW;')
      + 'uniform float uCutOn; uniform vec4 uCut; varying vec4 vAw; varying vec3 vOP; varying vec3 vWP;\n'
      + (cat === 'lobe' ? 'uniform float uSee; uniform vec2 uFlu;\n' : '')
      + (cat === 'pleura' ? 'uniform vec2 uFlu,uFluT,uCol; uniform vec3 uG; uniform float uT;\n' : '')
      + sh.fragmentShader
        .replace('#include <color_fragment>', body)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if(rough2>=0.0) roughnessFactor = rough2;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(rk>0.0) normal = bumpN(normal, bh, rk, vViewPosition);');
    // the heart of the heart simulator: it beats, hangs between the lungs (long and narrow when they are overfilled), and the right ventricle bulges when it has to work against high pressure
    if (cat === 'heart') H3.wear(sh, {at:[2, -0.3, 1.6], beat:'uBt', move:`transformed = midDef(P, 0.45); transformed.x = mix(transformed.x, 1.8, 0.16*uHyp); transformed.y -= uHyp*3.0*clamp((6.0-position.y)/11.0,0.0,1.0);
      { vec3 hc=vec3(1.6,-2.6,2.2); vec3 dd=normalize(position-hc); float w=smoothstep(-0.1,0.75,dot(dd,normalize(vec3(-0.55,-0.25,0.8)))); transformed += normalize(objectNormal)*uRV*1.6*w; }`});
  };
  m.customProgramCacheKey = () => 'lung-' + cat;
  return m;
}
const MATS = {};
function matFor(cat) {
  if (MATS[cat]) return MATS[cat];
  const m = makeMat(cat);
  if (cat === 'lobe') { m.transparent = true; m.depthWrite = true; }
  if (cat === 'pleura') { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; m.clearcoat = 0.8; m.roughness = 0.15; m.sheen = 0; }
  return (MATS[cat] = m);
}
export {matFor, makeMat, DEFORM};
let beatAt = 0;
export function heartBeat(dt, hr) { beatAt = (beatAt + dt * hr / 60) % 1; U.uBt.value = hr > 5 ? H3.pulse(beatAt, hr) : 0; }

// ---------------------------------------------------------------- renderer, scene, loading
let renderer, scene, camera, controls, root, dirL, envTex, capGroup;
export const get = () => ({renderer, scene, camera, controls, root, capGroup});
export const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
const xPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1e4);      // the same cut for the extra parts of more3d.js, far away while nothing is cut

function envMap() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x101418);
  const mk = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  mk(20, 10, 0xffffff, 0, 18, 10); mk(14, 14, 0xffe6d8, -18, 6, 8); mk(14, 14, 0xd8e6ff, 18, 4, -6); mk(30, 10, 0x553b33, 0, -18, 0); mk(10, 10, 0xffffff, 6, 8, 20);
  const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(sc, 0.04).texture; pm.dispose(); return t;
}
export async function init(stage, onProgress) {
  renderer = new THREE.WebGLRenderer({antialias:true, alpha:false, stencil:true, powerPreference:'high-performance'});
  if (!renderer.getContext()) throw new Error('WebGL is not available in this browser');
  noiseHead(); H3.ready(THREE, renderer);
  renderer.debug.onShaderError = (gl, prog, vs, fs) => { const log = (gl.getShaderInfoLog(vs) || '') + (gl.getShaderInfoLog(fs) || ''); emit('error', 'Graphics shader failed: ' + log.slice(0, 400)); };
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=810').then(m => m.tune(renderer)).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.localClippingEnabled = true;
  stage.prepend(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0e12);
  envTex = envMap(); scene.environment = envTex;
  camera = new THREE.PerspectiveCamera(34, 1, 0.5, 600);
  controls = new OrbitControls(camera, renderer.domElement);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null, clip:[xPlane]};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.minDistance = 8; controls.maxDistance = 200; controls.rotateSpeed = 0.8;
  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x2a1d1b, 0.6));
  dirL = new THREE.DirectionalLight(0xfff1e6, 1.6); scene.add(dirL); scene.add(dirL.target);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.7); rim.position.set(-30, 15, -35); scene.add(rim);
  root = new THREE.Group(); scene.add(root);
  capGroup = new THREE.Group(); scene.add(capGroup);
  const [meta, lmk] = await Promise.all([fetch('meta.json?v=4').then(r => r.json()), fetch('lmk.json?v=2').then(r => r.json())]);
  S.lmk = lmk;
  for (let k = 0; k < 5; k++) U.uHil.value[k].copy(V3(lmk['hil' + k]));
  U.uHilS.value[0].copy(V3(lmk.hilumR)); U.uHilS.value[1].copy(V3(lmk.hilumL));
  let expect = 0; for (const p of meta) expect += ((p.v * 6 + 3) & ~3) + ((p.t * (p.w ? 12 : 6) + 3) & ~3) + ((p.v * p.a + 3) & ~3);
  const buf = await fetchBin(onProgress, expect);
  let off = 0;
  for (const p of meta) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6; off = (off + 3) & ~3;
    const I = p.w ? new Uint32Array(buf.slice(off, off + p.t * 12)) : new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * (p.w ? 12 : 6); off = (off + 3) & ~3;
    const A = new Uint8Array(buf, off, p.v * p.a); off += p.v * p.a; off = (off + 3) & ~3;
    const pos = new Float32Array(p.v * 3), sc = [0, 1, 2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v * 3; i++) pos[i] = p.lo[i % 3] + q[i] * sc[i % 3];
    const aw = new Uint8Array(p.v * 4);
    for (let i = 0; i < p.v; i++) { for (let k = 0; k < p.a - 1; k++) aw[i * 4 + k] = A[i * p.a + k]; aw[i * 4 + 3] = A[i * p.a + p.a - 1]; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aw', new THREE.BufferAttribute(aw, 4, true));
    g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
    if (p.c === 'heart') H3.dress(THREE, g, p.a === 8 ? A : H3.leaflet(A, p.v), 8);
    if (p.c === 'cart' && /Thyroid/.test(p.n)) p.c = 'cart_l';
    addPart(p, g);
  }
  window.addEventListener('resize', resize); new ResizeObserver(resize).observe(stage); resize();
  setView('front', true);
  applyVis();
  return {meta, lmk};
}
async function fetchBin(onProgress, expect) {
  // 0) the compressed pack (about half the download); falls through to the .bin if anything is off
  try { const b = await (await import('./meshpack.js?v=810')).unpackMesh('lungs.mpk?v=8', onProgress, expect); if (b) return b; } catch (e) { console.warn('mesh pack', e); }
  try {
    const res = await fetch('lungs.bin?v=5');
    const ct = res.headers.get('content-type') || '';
    if (res.ok && !/html|json|text/.test(ct)) { const buf = await readAll(res, onProgress, expect); if (buf.byteLength === expect) return buf; }
  } catch (e) { /* fall through to the packed copy */ }
  onProgress(0.25);
  const b64 = (await import('./lungsbin.js?v=23')).default; onProgress(0.5);
  const bin = atob(b64), raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const buf = await (await import('./meshpack.js?v=810')).unpackMesh(raw, null, expect); onProgress(1);
  if (!buf) throw new Error('this browser is too old to unpack the model (needs Safari 16.4+, Chrome 80+)');
  return buf;
}
async function readAll(res, onProgress, total) {
  if (!res.body || !res.body.getReader) return res.arrayBuffer();
  const rd = res.body.getReader(), chunks = []; let got = 0;
  for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(1, got / total)); }
  const out = new Uint8Array(got); let o = 0; for (const ch of chunks) { out.set(ch, o); o += ch.length; }
  return out.buffer;
}
export function addPart(p, g, matOverride) {
  const mesh = new THREE.Mesh(g, matOverride || matFor(p.c));
  mesh.userData = {id:p.id, name:p.n, cat:p.c};
  mesh.renderOrder = p.c === 'lobe' ? 4 : p.c === 'pleura' ? 3 : 1;
  if (p.c === 'pleura') mesh.visible = false;
  root.add(mesh); S.meshes.push(mesh); S.parts.push(p); S.byId[p.id] = mesh;
  return mesh;
}
export function resize() {
  const el = renderer.domElement.parentElement; const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 44 : 34; camera.updateProjectionMatrix();
}

// ---------------------------------------------------------------- visibility, see-through, teaching colours
export function applyVis() {
  for (const m of S.meshes) {
    const c = m.userData.cat; if (c === 'pleura') continue;
    const lay = LAYERS.find(l => l.cats.includes(c));
    let vis = lay ? S.layer[lay.id] : true;
    if (S.hidden.has(m.userData.id)) vis = false;
    if (S.iso && !S.iso.has(m.userData.id) && c !== 'dev') vis = false;
    m.visible = vis;
  }
  U.uSee.value = S.see ? 1 : 0; U.uTeach.value = S.teach ? 1 : 0;
  const lm = MATS.lobe; if (lm) { lm.depthWrite = !S.see; lm.needsUpdate = false; }
  emit('vis');
}

// ---------------------------------------------------------------- solid cut faces (stencil caps)
// Each group of meshes marks the pixels where the slicing plane lies inside it (stencil parity), then a plane
// coloured like that tissue's cut surface is drawn only there. Lobes first, then airways and vessels on top.
const CAPGROUPS = [
  {k:'plR', ids:['PLR'], kind:6, side:0}, {k:'plL', ids:['PLL'], kind:6, side:1},
  {k:'l0', ids:['FMA7333'], kind:0, lobe:0}, {k:'l1', ids:['FMA7383'], kind:0, lobe:1}, {k:'l2', ids:['FMA7337'], kind:0, lobe:2},
  {k:'l3', ids:['FMA7370'], kind:0, lobe:3}, {k:'l4', ids:['FMA7371'], kind:0, lobe:4},
  {k:'air', cats:['air', 'trach'], kind:1}, {k:'pa', cats:['pa'], kind:2}, {k:'pv', cats:['pv'], kind:2}, {k:'heart', cats:['heart'], kind:3},
  {k:'great', cats:['aorta', 'cava'], kind:2}, {k:'mus', cats:['diaph', 'icm', 'acc', 'abd', 'eso', 'thymus'], kind:4}, {k:'bone', cats:['rib', 'vert', 'bone', 'cart', 'cart_l'], kind:5}];
const caps = [], lumens = [], OPEN = 64, TUBES = new Set(['air', 'trach', 'pa', 'pv', 'aorta', 'cava']);
const LINING = {air:[0.86, 0.52, 0.47], trach:[0.86, 0.52, 0.47], pa:[0.62, 0.25, 0.25], pv:[0.60, 0.22, 0.24], aorta:[0.84, 0.58, 0.53], cava:[0.60, 0.32, 0.36]};      // inner lining of the tubes
const CAPFRAG = `
uniform vec4 uCutP; uniform float uKind, uLobeI; uniform float uSide; uniform vec2 uFlu; uniform float uPTX;
varying vec3 vW;
${NOISE}
${PATH}
// like vor8, with the way to the middle of the cell (rc) as well
vec2 vorC(vec3 p, out vec3 g12, out vec3 id, out vec3 rc){ vec3 i=floor(p-0.5), f=p-i, r1=vec3(1.0), r2=vec3(1.0); float d1=9.0, d2=9.0; id=vec3(0.5);
  for(int k=0;k<8;k++){ vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1)), h=rnd3(i+o), r=o+0.5+(h-0.5)*0.75-f; float d=dot(r,r);
    if(d<d1){ d2=d1; r2=r1; d1=d; r1=r; id=h; } else if(d<d2){ d2=d; r2=r; } }
  vec2 v=vec2(sqrt(d1),sqrt(d2)); g12=r1/(v.x+1e-4)-r2/(v.y+1e-4); rc=r1; return v; }
// Cut lung: a wet sponge. The air sacs are open pits between thin pink walls, thin septa divide the lobules, and in the middle of each lobule runs a small
// airway with a white ring and beside it the branch of the pulmonary artery, both coming from the lung root. h: height at this point, one to the right, one up.
vec3 sponge(vec3 p, vec3 q, int lobe, float px, out vec3 h, out float lum, out float foam){
  float n=fbm(p*1.7), a=vn(p*0.8), g=vn(p*0.6+3.0), f=vn(p*9.0); vec3 pa=dFdx(q), pb=dFdy(q), gv, id, rc;
  vec3 w=0.7*(vec3(a,g,0.5+(fbm(p*2.2)-0.5)*0.45)-0.5)+0.1*(vec3(vn(p*3.1+2.0),vn(p*3.1+8.0),f)-0.5);
  vec2 v=vorC((p+w)*0.85, gv, id, rc); float e=v.y-v.x, dep=clamp(0.5-dot(p,uG)/16.0,0.0,1.0);
  vec3 c=mix(vec3(0.63,0.31,0.295), vec3(0.75,0.455,0.425), n); c*=0.95+0.10*id.x; c=mix(c, vec3(0.53,0.225,0.235), 0.26*smoothstep(0.55,0.95,id.y)); c=mix(c, vec3(0.47,0.155,0.17), smoothstep(0.35,1.0,dep)*0.6); c*=0.86+0.28*vn(p*0.45+7.0);
  h=vec3(0.0); foam=0.0;
  // passages between the air sacs, about 1 mm, and the air sacs themselves, a quarter of that
  float k1=1.0-smoothstep(0.03,0.075,px), k2=1.0-smoothstep(0.009,0.022,px); vec3 g1, i1; vec3 qb=TILT*(q+0.09*(vec3(vn(q*4.1),vn(q*4.1+7.0),vn(q*4.1+17.0))-0.5)); pa=TILT*pa; pb=TILT*pb;
  if(k1>0.0){ vec2 v1=vor8(qb*8.5, g1, i1); float open=0.35+0.9*i1.x; vec3 e1=vec3(v1.y-v1.x)+vec3(0.0,dot(g1,pa),dot(g1,pb))*8.5; vec3 pit=smoothstep(0.10,0.62,e1)*open; foam=pit.x*k1;
    c=mix(c, c*mix(vec3(1.16,1.13,1.12), vec3(0.47,0.27,0.28), pit.x), k1*0.9); h-=pit*0.055*k1; }
  if(k2>0.0){ vec2 v2=vor8(qb*31.0, g1, i1); vec3 e2=vec3(v2.y-v2.x)+vec3(0.0,dot(g1,pa),dot(g1,pb))*31.0; vec3 pit=smoothstep(0.08,0.6,e2)*(0.4+0.8*i1.y); c=mix(c, c*mix(vec3(1.16,1.12,1.11), vec3(0.60,0.42,0.42), pit.x), k2*0.8); h-=pit*0.014*k2; }
  // septa between the lobules
  float sw=0.02+px*1.1, sept=(1.0-smoothstep(sw*0.4,sw,e/0.85*0.6))*min(1.0,0.035/sw), brk=smoothstep(0.25,0.6,vn(p*1.7+21.0));
  c=mix(c, vec3(0.74,0.55,0.53), sept*(0.08+0.42*brk));
  // the small airway and its artery
  vec3 m=rc/0.85-w*0.0, dir=normalize(p-uHil[lobe]+(id-0.5)*7.0), sd=normalize(cross(dir,id-0.5+vec3(0.01,0.02,0.03))); m-=dir*dot(m,dir); float R=0.032+0.030*id.z, edge=px*0.9+0.004;
  float r1=length(m+sd*0.03); vec3 m2=m-sd*(R*2.0+0.028); m2-=dir*dot(m2,dir); float r2=length(m2), A=R*0.78;
  vec3 t=c; float far=1.0-0.75*smoothstep(0.02,0.09,px);                    // from far away these small marks get fainter
  t=mix(t, vec3(0.48,0.19,0.19), (1.0-smoothstep(R*1.5,R*2.3,r1))*0.35);
  t=mix(t, vec3(0.86,0.76,0.71), 1.0-smoothstep(R*1.32,R*1.32+edge,r1)); lum=1.0-smoothstep(R*0.88,R*0.88+edge,r1); t=mix(t, vec3(0.15,0.045,0.05), lum);
  t=mix(t, vec3(0.66,0.38,0.36), 1.0-smoothstep(A*1.28,A*1.28+edge,r2)); t=mix(t, vec3(0.20,0.02,0.035), 1.0-smoothstep(A,A+edge,r2));
  c=mix(c,t,far); h-=0.05*lum*far; return c; }
// cut muscle: bundles of fibers with thin pale sheets between them
vec3 fleshCut(vec3 p, vec3 d, float s, float px, vec3 lo, vec3 hi, out vec3 h){ vec3 q=p-d*dot(p,d)*0.86; q+=0.05*(vec3(vn(p*3.0),vn(p*3.0+5.0),vn(p*3.0+9.0))-0.5); vec3 pa=dFdx(q), pb=dFdy(q), g, id;
  q=TILT*q; pa=TILT*pa; pb=TILT*pb; vec2 v=vor8(q*s, g, id); float e=v.y-v.x, k=1.0-smoothstep(0.02,0.08,px); vec3 f3=vec3(vn(q*s*6.0),vn((q+pa)*s*6.0),vn((q+pb)*s*6.0)); float f=mix(0.5,f3.x*0.6+vn(q*s*14.0)*0.4,k);
  vec3 c=mix(lo,hi,smoothstep(0.2,0.8,f))*(0.88+0.24*id.x)*(0.88+0.24*vn(p*1.3)); c=mix(c, vec3(0.80,0.50,0.44), (1.0-smoothstep(0.0,0.07+px*s,e))*0.4*mix(0.4,1.0,k)*smoothstep(0.3,0.7,vn(p*2.0+4.0)));
  h=(f3*0.012+smoothstep(0.0,0.25,vec3(e)+vec3(0.0,dot(g,pa),dot(g,pb))*s)*0.02)*k; return c; }
void main(){
  vec3 p=vW, col, bh=vec3(0.0), hc=vec3(0.0); float dn=0.0, rough=0.5, wet=0.55, px=length(fwidth(p));
  if(uKind<0.5){                                           // lung
    int lobe=int(uLobeI+0.5); float hole, foam; vec3 q=p; col=sponge(p, q, lobe, px, hc, hole, foam); vec3 c0=col; float sp=vn(p*14.0);
    dn = lungPath(p, lobe, col, rough, bh);
    if(dn>0.05){ float k=clamp(dn,0.0,1.0); col*=mix(1.0, 0.92+0.16*fbm(p*9.0), k); col=mix(col, col*(c0/(dot(c0,vec3(0.333))+0.02)*0.45), 0.25*(1.0-0.6*k)); col=mix(col, c0, hole*0.7); hc*=1.0-0.75*k; }              // filled air sacs keep a faint outline
    if(uDiff.w>0.0 && uCT<0.5){                             // emphysema: the walls between the air sacs are gone, holes of all sizes are left, most in the upper lobes (half cells with straight sides, half round bubbles)
      float w=uDiff.w*clamp(0.4+0.6*smoothstep(-10.0,8.0,p.y),0.0,1.0), pt=fbm(p*0.55+3.0); vec3 q=TILT*(p+0.35*vec3(vn(p*1.7),vn(p*1.7+5.0),vn(p*1.7+9.0))), qa=dFdx(q), qb=dFdy(q), ga, gb, g1, g2;
      vec2 e1=vor(q*1.05,ga,g1), e2=vor(q*2.6+7.0,gb,g2); g1=g1*0.55-ga*0.62; g2=g2*0.55-gb*0.62; float t1=mix(0.95,0.22,clamp(w*1.25-0.55+0.9*(pt-0.5),0.0,1.0)), t2=mix(0.9,0.19,clamp(w*1.2-0.25+0.8*(vn(p*0.9)-0.5),0.0,1.0));
      vec3 y1=vec3((e1.y-e1.x)*0.55+(0.72-e1.x)*0.62)+vec3(0.0,dot(g1,qa),dot(g1,qb))*1.05, y2=vec3((e2.y-e2.x)*0.55+(0.72-e2.x)*0.62)+vec3(0.0,dot(g2,qa),dot(g2,qb))*2.6;
      float b1=smoothstep(t1,t1+0.07,y1.x), b2=smoothstep(t2,t2+0.09,y2.x), cav=max(b1,b2*0.92), rim=max(smoothstep(t1-0.09,t1,y1.x)*(1.0-b1),smoothstep(t2-0.12,t2,y2.x)*(1.0-b2));
      vec3 deep=mix(vec3(0.42,0.21,0.19),vec3(0.13,0.055,0.055),smoothstep(0.0,0.42,max(y1.x-t1,(y2.x-t2)*0.8))); col=mix(col, vec3(0.88,0.68,0.63), rim*0.55); col=mix(col, deep, cav*0.95); hc*=1.0-cav;
      hc-=(smoothstep(t1,t1+0.4,y1)*0.22+smoothstep(t2,t2+0.4,y2)*0.10*(1.0-b1)); }
    if(uVQon>0.5) col=mix(col, vqCol(p, lobe, dn), 0.8);
    if(uCT>0.5){ float hu=-0.85+0.95*max(dn,0.0)+0.1*hole+0.06*(sp-0.5); hu=dn<0.0?-0.97:hu; col=vec3(clamp(0.5+0.5*hu,0.0,1.0)); }
  } else if(uKind<1.5){ float m=smoothstep(0.35,0.62,vn(p*3.4)); vec3 n3=vec3(vn(p*21.0),vn((p+dFdx(p))*21.0),vn((p+dFdy(p))*21.0)); hc=n3*0.006; col=mix(vec3(0.78,0.50,0.46),vec3(0.90,0.87,0.82),m)*(0.92+0.12*n3.x); if(uCT>0.5) col=vec3(0.02); }    // wall of an airway: plates of cartilage in pink tissue
  else if(uKind<2.5){ float f=vn(p*vec3(23.0)); col=mix(vec3(0.72,0.44,0.39),vec3(0.86,0.66,0.58),f*0.7+0.3*vn(p*6.0)); if(uCT>0.5) col=vec3(0.62); }                       // wall of a vessel
  else if(uKind<3.5){ vec3 c0=p-vec3(1.6,-2.6,2.2), ax=normalize(vec3(0.62,-0.62,0.48)), t=normalize(cross(ax,c0)+0.35*ax*sin(length(c0)*2.4)); col=fleshCut(p,t,4.2,px,vec3(0.36,0.075,0.065),vec3(0.62,0.17,0.135),hc); if(uCT>0.5) col=vec3(0.6); }   // heart muscle
  else if(uKind<4.5){ vec3 t=normalize(vec3(p.x*0.4+0.01,1.0,p.z*0.2)); col=fleshCut(p,t,4.6,px,vec3(0.40,0.085,0.07),vec3(0.66,0.21,0.16),hc); if(uCT>0.5) col=vec3(0.58); }    // muscle
  else if(uKind<5.5){ vec3 g, id, pa=TILT*dFdx(p), pb=TILT*dFdy(p); vec2 v=vor8(TILT*(p+0.08*(vec3(vn(p*4.0),vn(p*4.0+5.0),vn(p*4.0+9.0))-0.5))*8.0,g,id); vec3 e=vec3(v.y-v.x)+vec3(0.0,dot(g,pa),dot(g,pb))*8.0; float k=1.0-smoothstep(0.03,0.09,px); vec3 pit=smoothstep(0.12,0.5,e); hc=-pit*0.05*k; col=mix(vec3(0.70,0.47,0.38), mix(vec3(0.92,0.85,0.72),vec3(0.42,0.13,0.10),pit.x), k)*(0.92+0.16*vn(p*2.0)); if(uCT>0.5) col=vec3(0.97); }  // spongy bone with red marrow
  else if(uKind>6.5){                                      // CT only: the rest of the chest (skin, fat, muscle, mediastinum, blood in the heart)
    if(uCT<0.5) discard;
    float y=p.y; float ax=mix(15.6,17.2,smoothstep(-14.0,6.0,y)); ax=mix(ax,21.5,smoothstep(9.5,14.5,y)); float bz=mix(11.8,12.6,smoothstep(-14.0,2.0,y)); bz=mix(bz,9.0,smoothstep(11.0,17.0,y));
    float nk=smoothstep(15.0,19.0,y); ax=mix(ax,6.2,nk); bz=mix(bz,6.4,nk);
    vec2 q=vec2(p.x/ax,(p.z-0.4)/bz); float e=pow(pow(abs(q.x),2.7)+pow(abs(q.y),2.7),1.0/2.7);
    if(e>1.0 || y<-27.0 || y>24.0) discard;
    float dIn=(1.0-e)*min(ax,bz);                          // rough depth under the skin, cm
    float fat=smoothstep(0.25,0.45,dIn)*(1.0-smoothstep(1.1+0.5*vn(p*0.6),1.5+0.5*vn(p*0.6),dIn));
    float g=0.56+0.05*(vn(p*2.5)-0.5);                      // muscle, mediastinum and unenhanced blood: soft tissue gray
    g=mix(g,0.33,fat); g=mix(g,0.62,1.0-smoothstep(0.0,0.22,dIn));  // fat is darker, skin is a thin brighter line
    float med=exp(-dot(p.xz-vec2(0.8,1.5),p.xz-vec2(0.8,1.5))/40.0)*smoothstep(8.5,5.0,y)*smoothstep(-6.5,-3.5,y); g=mix(g,0.6,med*0.5);
    col=vec3(g+0.025*(hsh(floor(p*38.0))-0.5));            // a little scanner noise
  }
  else {                                                   // pleural space: fluid, blood or air
    float lv=uSide<0.5?uFlu.x:uFlu.y; float h=dot(p,uG);
    if(lv>-90.0 && h<lv){ col= uFluT.x>1.5&&uSide<0.5 || uFluT.y>1.5&&uSide>0.5 ? vec3(0.45,0.05,0.07) : vec3(0.85,0.8,0.55); if(uCT>0.5) col=vec3(0.55); }
    else if(uPTX>0.0 || uCT>0.5){ col=vec3(0.03); if(uCT<0.5) col=vec3(0.06,0.08,0.1); }
    else discard;
  }
  if(uKind>5.5 && uKind<6.5) wet=0.0;
  col=pow(col, vec3(2.2));
  if(uCT<0.5){                                             // light on the cut face: from the upper left of the viewer, with the film of a wet specimen
    vec3 N=-uCutP.xyz, V=normalize(cameraPosition-p), dx=dFdx(p), dy=dFdy(p); if(dot(N,V)<0.0) N=-N; vec3 r1=cross(dy,N), r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*((hc.y-hc.x)*r1+(hc.z-hc.x)*r2);
    N=normalize(abs(det)*N-g); vec3 L=normalize((vec4(-0.42,0.62,0.66,0.0)*viewMatrix).xyz), L2=normalize((vec4(0.75,0.25,0.5,0.0)*viewMatrix).xyz), H=normalize(L+V), H2=normalize(L2+V); float d1=max(dot(N,L),0.0), d2=max(dot(N,L2),0.0);
    col*=vec3(0.34,0.32,0.33)+vec3(0.98,0.95,0.90)*d1+vec3(0.16,0.18,0.22)*d2;
    float s1=pow(max(dot(N,H),0.0),70.0), s2=pow(max(dot(N,H2),0.0),40.0), s3=pow(max(dot(N,H),0.0),11.0); col+=wet*(vec3(0.30,0.29,0.28)*s1+vec3(0.06,0.07,0.09)*s2+vec3(0.035)*s3); }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
export function buildCaps() {
  // bits 0 to 5: cut faces, bit 6: the inside of open tubes, bit 7 belongs to the outline of a picked part (selglow.js)
  const stMat = (mm, b, inner) => { const s = mm.clone(), code = mm.onBeforeCompile, key = mm.customProgramCacheKey; s.onBeforeCompile = !inner ? code : (sh, r) => { code.call(s, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#define R3D_INNER\n#include <begin_vertex>'); };
    s.customProgramCacheKey = !inner ? key : () => key.call(mm) + '-in';
    Object.assign(s, {colorWrite:false, depthWrite:false, depthTest:false, side:THREE.DoubleSide, transparent:false, opacity:1, stencilWrite:true, stencilRef:0,
      stencilFunc:THREE.AlwaysStencilFunc, stencilFail:THREE.KeepStencilOp, stencilZFail:THREE.InvertStencilOp, stencilZPass:THREE.InvertStencilOp, stencilWriteMask:b,
      clippingPlanes:[clipPlane]}); return s; };
  for (const m of S.meshes) if (TUBES.has(m.userData.cat)) { const s = new THREE.Mesh(m.geometry, stMat(m.material, OPEN, true)); s.renderOrder = 80; s.userData.src = m; s.visible = false; root.add(s); lumens.push(s); }
  CAPGROUPS.forEach((G, gi) => {
    const meshes = S.meshes.filter(m => (G.ids && G.ids.includes(m.userData.id)) || (G.cats && G.cats.includes(m.userData.cat)));
    if (!meshes.length) return;
    const b = 1 << (gi % 6), order = 100 + Math.floor(gi / 6) * 50;
    const shadows = meshes.map(m => { const s = new THREE.Mesh(m.geometry, stMat(m.material, b)); s.renderOrder = order + gi; s.userData.src = m; s.visible = false; root.add(s); return s; });
    const kind = G.kind, back = kind === 0 || kind === 6;
    const cm = new THREE.ShaderMaterial({uniforms:Object.assign({}, U, {uCutP:U.uCut, uKind:{value:kind}, uLobeI:{value:G.lobe || 0}, uSide:{value:G.side || 0}, uPTX:PTXU}),
      vertexShader:'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:HEAD + CAPFRAG, depthWrite:true, depthTest:true, depthFunc:THREE.LessEqualDepth,
      stencilWrite:true, stencilRef:b, stencilFunc:THREE.EqualStencilFunc, stencilFuncMask:b | OPEN, stencilWriteMask:b,
      stencilFail:THREE.ZeroStencilOp, stencilZFail:THREE.ZeroStencilOp, stencilZPass:THREE.ZeroStencilOp,
      polygonOffset:true, polygonOffsetFactor:back ? 1 : -1, polygonOffsetUnits:back ? 1 : -1});
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), cm); cap.renderOrder = order + 30 + gi; cap.visible = false;
    capGroup.add(cap); caps.push({G, shadows, cap, meshes, kind});
  });
  // the body outline for the flat CT slice: one plane with the chest drawn by formula, behind every other cut face
  const bm = new THREE.ShaderMaterial({uniforms:Object.assign({}, U, {uCutP:U.uCut, uKind:{value:7}, uLobeI:{value:0}, uSide:{value:0}, uPTX:PTXU}),
    vertexShader:'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader:HEAD + CAPFRAG, depthWrite:true, depthTest:true, polygonOffset:true, polygonOffsetFactor:3, polygonOffsetUnits:3});
  bodyCap = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), bm); bodyCap.renderOrder = 90; bodyCap.visible = false; capGroup.add(bodyCap);
}
const PTXU = {value:0}; let bodyCap = null;
// CT colors on a slice = a true flat CT picture: only the cut faces are drawn, with the chest wall and bones always in it
export const flat = () => S.ct && S.cut.on;
export function setCut(on, n, d, name) {
  S.cut.on = on; if (n) S.cut.n.copy(n); if (d !== undefined) S.cut.d = d; S.cut.name = name || S.cut.name;
  if (!caps.length) buildCaps();
  clipPlane.normal.copy(S.cut.n); clipPlane.constant = S.cut.d;
  for (const m of S.meshes) { m.material.clippingPlanes = on ? [clipPlane] : null; }
  xPlane.copy(clipPlane); if (!on) xPlane.constant = 1e4;
  for (const k in MATS) { MATS[k].clippingPlanes = on ? [clipPlane] : null; MATS[k].needsUpdate = true; }
  U.uCutOn.value = on ? 1 : 0;
  placeCaps(); syncCaps();
  emit('cut');
}
export function setCT(on) { S.ct = !!on; U.uCT.value = S.ct ? 1 : 0; if (caps.length) syncCaps(); emit('ct'); }
export function moveCut(d) { S.cut.d = d; clipPlane.constant = d; if (S.cut.on) xPlane.constant = d; placeCaps(); }
function placeCaps() {
  const p = clipPlane.coplanarPoint(new THREE.Vector3());
  U.uCut.value.set(clipPlane.normal.x, clipPlane.normal.y, clipPlane.normal.z, clipPlane.constant);
  for (const c of caps) { c.cap.position.copy(p); c.cap.lookAt(p.clone().sub(clipPlane.normal)); }
  if (bodyCap) { bodyCap.position.copy(p); bodyCap.lookAt(p.clone().sub(clipPlane.normal)); }
}
const pleuraOn = [false, false];
export function syncCaps() {
  const fl = flat();
  for (const c of caps) {
    const wall = fl && (c.kind === 4 || c.kind === 5);
    const vis = c.kind === 6 ? fl || pleuraOn[c.G.side] : wall || c.meshes.some(m => m.visible);
    c.cap.visible = S.cut.on && vis;
    c.shadows.forEach(s => { s.visible = S.cut.on && (c.kind === 6 ? vis : wall || s.userData.src.visible); });
  }
  for (const s of lumens) s.visible = S.cut.on && !fl && s.userData.src.visible;       // a CT slice shows air black and contrast white instead
  if (bodyCap) bodyCap.visible = fl;
  hideExtras(fl);
}
// everything that is not part of the slice (extra 3D parts, tubes, clots, flow dots) is left out of the flat picture
let flatN = 0;
function hideExtras(fl) {
  const own = new Set(Object.values(MATS));
  scene.traverse(o => { if (!(o.isMesh || o.isLine || o.isPoints || o.isSprite) || own.has(o.material) || o.userData.src) return; let p = o; while (p && p !== capGroup) p = p.parent; if (p === capGroup) return;
    if (fl) o.layers.disable(0); else o.layers.enable(0); });
  // the lobes are flagged see-through (for the See through view) but are solid otherwise and must then hide what lies behind them:
  // without this the far lobes and the insides of the folds showed through the near surface as ghost shapes and dark scratches
  for (const k in MATS) { const m = MATS[k]; m.colorWrite = !fl; m.depthWrite = !fl && (k === 'lobe' ? !S.see : !m.transparent); }
}
export function setPleuraCaps(flags, ptx) { pleuraOn[0] = !!flags[0]; pleuraOn[1] = !!flags[1]; PTXU.value = ptx; syncCaps(); }
on('vis', () => { if (caps.length) syncCaps(); });

// ---------------------------------------------------------------- camera views
export const VIEWS = {
  front:{dir:[0, 0.1, 1], label:'Front'}, back:{dir:[0, 0.1, -1], label:'Back'}, left:{dir:[1, 0.08, 0.05], label:'Left side'},
  right:{dir:[-1, 0.08, 0.05], label:'Right side'}, top:{dir:[0, 1, 0.02], label:'From above'}, below:{dir:[0.02, -1, 0.3], label:'Underside'},
  hilumR:{dir:[0.85, 0.1, 0.1], label:'Right lung from inside', tgt:[-4, 2, 0], hidden:true}, hilumL:{dir:[-0.85, 0.1, 0.1], label:'Left lung from inside', tgt:[4, 2, 0], hidden:true},
};
let tween = null;
export function setView(name, now, dist) {
  const v = VIEWS[name]; if (!v) return;
  flyTo(v.tgt ? V3(v.tgt) : new THREE.Vector3(0, 0, 0), new THREE.Vector3(...v.dir).normalize(), dist || defaultDist(), now);
}
export function defaultDist() { const a = camera.aspect, k = Math.tan(camera.fov * Math.PI / 360) * 2; return a < 1.2 ? Math.max(32 / (k * a), 33 / k) : 66; }      // both lungs across the screen (32 cm), on an upright one as well
export function flyTo(target, dir, dist, now) {
  const toPos = target.clone().addScaledVector(dir.clone().normalize(), dist);
  if (Math.abs(dir.clone().normalize().y) > 0.97) toPos.z += 0.05;
  if (now) { tween = null; camera.position.copy(toPos); controls.target.copy(target); controls.update(); return; }
  tween = {t:0, p0:camera.position.clone(), t0:controls.target.clone(), p1:toPos, t1:target.clone()};
}
export function tick(dt) {
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / 0.7); const e = tween.t < 0.5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2;
    camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e);
    if (tween.t >= 1) tween = null;
  }
  controls.update();
  if (flat() && ++flatN % 25 === 0) hideExtras(true);
  dirL.position.copy(camera.position).add(new THREE.Vector3(8, 16, 6)); dirL.target.position.copy(controls.target);
  renderer.render(scene, camera);
}
// ---------------------------------------------------------------- picking and projection
const ray = new THREE.Raycaster();
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
export function pickAt(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), camera);
  const cands = []; root.traverse(o => { if (o.isMesh && o.userData.name && shown(o) && o.userData.cat !== 'pleura' && !(S.see && o.userData.cat === 'lobe')) cands.push(o); });
  const hits = ray.intersectObjects(cands, false).filter(h => !S.cut.on || clipPlane.distanceToPoint(h.point) >= -0.02);
  return hits[0] || null;
}
export function project(v) {
  const p = v.clone().project(camera), r = renderer.domElement;
  return {x:(p.x + 1) / 2 * r.clientWidth, y:(1 - p.y) / 2 * r.clientHeight, behind:p.z > 1};
}
