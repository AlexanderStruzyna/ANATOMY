// Core viewer: loads the BodyParts3D heart meshes, builds realistic materials, beats the heart with a
// shared vertex-shader deformation field, and renders solid (stencil-capped) cutaways.
import * as THREE from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js?v=1224';
import * as H3 from '../heart3d.js?v=5';
import * as VL from './valves3d.js?v=1224';
export {THREE};

export const LAYERS = [
  {id:'wall', name:'Heart muscle', cats:['wall'], on:true},
  {id:'valve', name:'Valves and papillary muscles', cats:['valve','pap','avx'], on:true},
  {id:'node', name:'SA and AV nodes', cats:['node'], on:true},
  {id:'cor', name:'Coronary arteries', cats:['cor'], on:true},
  {id:'vein', name:'Cardiac veins', cats:['vein'], on:true},
  {id:'great', name:'Aorta and venae cavae', cats:['aorta','cava'], on:true},
  {id:'pulm', name:'Pulmonary arteries and veins', cats:['pa','pv'], on:true},
  {id:'peri', name:'Pericardium', cats:['peri'], on:false},
  {id:'lung', name:'Lungs and airways', cats:['lung','air','patree','pvtree'], on:false},
  {id:'medi', name:'Thymus, esophagus, sternum, diaphragm', cats:['thymus','eso','bone','diaph'], on:false},
  {id:'cond', name:'Conduction system (drawn)', cats:['cond'], on:false},
  {id:'dev', name:'Devices and clots', cats:['dev'], on:true},
];
export const S = {parts:[], meshes:[], lmk:null, layer:{}, hidden:new Set(), iso:null, picked:null, see:false,
  teach:false, cut:{on:false, n:new THREE.Vector3(0,0,-1), d:0, name:''}, listeners:{}};
for (const l of LAYERS) S.layer[l.id] = l.on;
export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));

const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
// Shared uniforms: every heart-region material reads these, so all parts move together.
export const U = {
  uT:{value:0}, uA:{value:0}, uV:{value:0}, uVt:{value:new THREE.Vector4()}, uVr:{value:0}, uDil:{value:new THREE.Vector4()}, uKin:{value:new THREE.Vector4(1,1,1,1)},
  uEff:{value:0}, uEffB:{value:0}, uCol:{value:0}, uQA:{value:0}, uQV:{value:0}, uSwing:{value:new THREE.Vector3()}, uRVd:{value:0},
  uInf:{value:new THREE.Vector4()}, uHiCh:{value:new THREE.Vector4()}, uRtC:{value:new THREE.Vector3()}, uRtN:{value:new THREE.Vector3(0,1,0)}, uHiTe:{value:new THREE.Vector4()}, uTeach:{value:0}, uTer:{value:null}, uTLo:{value:new THREE.Vector3(-7, -7, -7)},
  uSee:{value:0}, uSept:{value:0}, uCon:{value:1}, uPaceA:{value:new THREE.Vector4(0,0,0,99)}, uPaceV:{value:new THREE.Vector4(0,0,0,99)}, uPaceL:{value:new THREE.Vector4(0,0,0,99)}, uAVo:{value:1}, uSLo:{value:0}, uMRg:{value:0}, uTRg:{value:0}, uMSt:{value:0}, uMVP:{value:0}, uMVR:{value:0}, aR:{value:new THREE.Vector3()}, nR:{value:new THREE.Vector3()}, aL:{value:new THREE.Vector3()}, nL:{value:new THREE.Vector3()}, pvC:{value:new THREE.Vector3()}, pvN:{value:new THREE.Vector3()},
  cRA:{value:new THREE.Vector3()}, cRV:{value:new THREE.Vector3()}, cLA:{value:new THREE.Vector3()}, cLV:{value:new THREE.Vector3()},
  uHoleA:{value:new THREE.Vector4()}, uHoleN:{value:new THREE.Vector4(1, 0, 0, 1)}, uTrim:{value:new THREE.Vector4(0, 0, 0, 0)},   // a real hole through a septum (centre + radius, axis + half depth); while cut, vessels end uTrim.w from the heart
  apex:{value:new THREE.Vector3()}, avc:{value:new THREE.Vector3()}, avn:{value:new THREE.Vector3()}, sn:{value:new THREE.Vector3()}, sc:{value:new THREE.Vector3()},
  uEM:{value:null}, uEA:{value:new THREE.Vector4()}, uEV:{value:new THREE.Vector4()}, uEX:{value:new THREE.Vector4()}, uEC:{value:new THREE.Vector4()},   // the electrical map of the EKG section (ekgmap.js)
};

const COL = {
  wall:0x88342a, valve:0xeadcc4, pap:0x7a2420, avx:0xeadcc4, cor:0x9c2a22, vein:0x3b2f5c, aorta:0xd7a293, cava:0x4a3458,
  pa:0xc99488, pv:0x9a5a62, peri:0xe9d9b0, lung:0xd6a6a4, air:0xe5ddd0, patree:0xb98a86, pvtree:0x8d5a62,
  thymus:0xd9c08a, eso:0xc98c7c, bone:0xe6dcc4, diaph:0x9b4a3a, cond:0xffd24a, dev:0xd8dde3};
const TEACH = {aorta:0xd23a2e, cava:0x3d5bd0, pa:0x4a64d8, pv:0xd04a40, cor:0xe0332a, vein:0x3d5bd0, patree:0x4a64d8, pvtree:0xd04a40};
// cut faces: what you would see in a sliced specimen
const CAP = {wall:0x8a2a22, pap:0x8a2a22, cor:0x4a0c0c, vein:0x24142e, aorta:0xe2bda4, cava:0xa9808a, pa:0xdcae9f, pv:0xcf9a90,
  peri:0xf0e2b8, lung:0xc98f8c, air:0xe5ddd0, thymus:0xd9c08a, eso:0xc98c7c, bone:0xd8c9a6, diaph:0x9b4a3a, patree:0xb98a86, pvtree:0x8d5a62};

const DEFORM = `
uniform float uT,uA,uV,uVr,uEff,uEffB,uCol,uQA,uQV,uRVd,uSept,uCon; uniform vec4 uDil,uKin,uVt; uniform vec3 uSwing,cRA,cRV,cLA,cLV,apex,avc,avn,sn,sc;
attribute vec4 aw; varying vec4 vAw; varying vec3 vOP;
#ifndef H_TER
#define H_TER
uniform highp sampler3D uTer; uniform vec3 uTLo;
#endif
uniform float uAVo,uSLo,uMRg,uTRg,uMSt,uMVP,uMVR; uniform vec3 aR,nR,aL,nL,pvC,pvN;
// how far a valve is open (id: 0 mitral, 1 tricuspid, 2 pulmonary). A narrowed mitral valve opens less, a leaking one never quite shuts; a prosthesis holds the leaflets aside
float valveO(float id){ return id < 0.5 ? mix(max(uAVo,uMRg),1.0,uMVR) : id < 1.5 ? max(uAVo,uTRg) : uSLo; }
vec4 chw(vec3 p){ vec4 d=vec4(distance(p,cRA),distance(p,cRV),distance(p,cLA),distance(p,cLV)); vec4 w=exp(-d*d/7.0); return w/(w.x+w.y+w.z+w.w+1e-4); }
vec3 deform(vec3 p){
  float s=dot(p-avc,avn);
  float fade=1.0-smoothstep(4.0,7.5,length(p-avc));
  float wV=(1.0-smoothstep(-0.6,0.8,s))*fade, wA=smoothstep(-0.6,0.8,s)*fade;
  vec4 cw=chw(p);
  // which coronary artery feeds this place: read from the field around the heart, not from the point, so that vessels, fat and muscle ridges over a wall that no longer squeezes move with it
  float kin=1.0, vT=uVt.x; if(uKin!=vec4(1.0) || uVt.yzw!=uVt.xxx){ vec3 tw=textureLod(uTer,(p-uTLo)/14.0,0.0).rgb; float t0=max(0.0,1.0-tw.x-tw.y-tw.z); kin=dot(tw,uKin.yzw)+t0; vT=dot(tw,uVt.yzw)+t0*uVt.x; } kin*=uCon;
  // each wall contracts when the activation wave reaches it: in bundle branch block, paced or ventricular beats the walls squeeze at different times
  vT = mix(vT, uVr, cw.y/(cw.y+cw.w+1e-4));
  vec3 q=p;
  q += ((p-cRA)*uDil.x*cw.x + (p-cRV)*uDil.y*cw.y + (p-cLA)*uDil.z*cw.z + (p-cLV)*uDil.w*cw.w)*fade;
  // RV pressure overload: free wall bulges and the septum flattens toward the LV
  q += normalize(p-cRV+vec3(1e-4))*uRVd*cw.y*fade*0.9;
  q += sn*uRVd*0.35*exp(-pow(dot(p-sc,sn),2.0)/1.2)*wV;
  // thick septum (hypertrophic cardiomyopathy): push septal surfaces apart from the mid-septal plane
  float sd=dot(p-sc,sn); q += sn*sign(sd)*uSept*exp(-sd*sd/1.4)*wV*(1.0-smoothstep(1.5,4.0,length(cross(p-apex,normalize(avc-apex)))));
  vec3 ax=normalize(avc-apex); vec3 r=q-apex; float h=dot(r,ax); vec3 rad=r-ax*h;
  // LV torsion: in systole the apex twists counterclockwise and the base clockwise (seen from the apex), wringing blood out
  float hn=clamp(h/length(avc-apex),0.0,1.0), th=vT*kin*wV*(0.16*(1.0-hn)-0.06*hn);
  vec3 radT=rad*cos(th)+cross(ax,rad)*sin(th); q += radT-rad; rad=radT;
  q -= vT*kin*wV*(rad*0.15 + ax*h*0.05);
  q -= ax*uV*0.32*smoothstep(-0.6,0.9,s)*fade*(1.0-smoothstep(2.5,5.0,s));   // AV plane descends in systole
  vec3 ac=(cw.x*cRA+cw.z*cLA)/(cw.x+cw.z+1e-4);
  q -= uA*0.13*wA*(q-ac)*(cw.x+cw.z);
  q -= uCol*(1.0-uV)*(cw.x+cw.y)*(q-mix(cRA,cRV,0.5))*0.16*fade;
  q += uQA*wA*0.05*vec3(sin(uT*37.0+p.x*3.1),sin(uT*41.0+p.y*2.7),sin(uT*33.0+p.z*3.3));
  q += uQV*wV*0.07*vec3(sin(uT*29.0+p.y*4.1),sin(uT*35.0+p.z*3.7),sin(uT*31.0+p.x*4.3));
  q += uSwing*fade;
  return q;
}
`;
const HOLE = `uniform vec4 uHoleA,uHoleN,uTrim;
bool inHole(vec3 p){ if(uHoleA.w<=0.0) return false; vec3 r=p-uHoleA.xyz; float h=dot(r,uHoleN.xyz); return abs(h)<uHoleN.w && length(r-uHoleN.xyz*h)<uHoleA.w; }
bool trimmed(vec3 p){ return uTrim.w>0.0 && distance(p,uTrim.xyz)>uTrim.w; }
`;
// Muscle that has lost its blood supply. uTer says how much each coronary artery feeds a point, so the damage has soft borders and
// runs through the whole thickness of a cut wall: pale and mottled in the middle, dusky dark red where it borders healthy muscle.
const INFARCT = `#ifndef H_TER
#define H_TER
uniform highp sampler3D uTer; uniform vec3 uTLo;
#endif
vec3 infarct(vec3 col, vec3 p, vec4 I, float mot, float fine){
  if(I.y+I.z+I.w<=0.0) return col; vec3 t = texture(uTer, (p-uTLo)/14.0).rgb; float x = dot(t, I.yzw)/max(I.y,max(I.z,I.w)), a = max(I.y,max(I.z,I.w)); x += (mot-0.5)*0.40 + 0.13*sin(p.x*2.1+p.y*1.4+1.3*sin(p.z*2.3+p.y)) + 0.07*sin(p.y*4.3-p.x*2.9+1.7*sin(p.z*3.1));      // no straight border
  float core = smoothstep(0.5,0.78,x), edge = smoothstep(0.3,0.5,x)*(1.0-core);
  vec3 pale = mix(vec3(0.36,0.17,0.15), vec3(0.22,0.075,0.095), smoothstep(0.35,0.8,mot))*(0.8+0.4*fine);
  col = mix(col, vec3(0.13,0.018,0.028), edge*0.7*a); return mix(col, pale, core*min(1.0,0.35+0.6*a)); }
`;
// Random numbers come from the small 3D picture that real3d.js keeps (one look instead of 8 hashes); where it is missing they are worked out.
let HEAD = '';
function noiseHead() { const nz = window.Real3D && window.Real3D.noise ? window.Real3D.noise(THREE, renderer) : null; if (!nz) return; U.r3dNz = nz; HEAD = '#define R3D_NZ 1\nuniform highp sampler3D r3dNz;\n'; }
const TILT = 'const mat3 TILT = mat3(0.36,0.48,-0.80, -0.80,0.60,0.0, 0.48,0.64,0.60);\n';   // turned against the axes, so that the noise shows no grid
const FRAG_HEAD = HOLE + INFARCT + `uniform vec3 apex,avc,uRtC,uRtN; uniform float uT,uTeach,uSee,uEff,uEffB; float bumpK=0.0, roughMod=1.0, paceGlow=0.0; uniform vec4 uInf,uHiCh,uHiTe,uPaceA,uPaceV,uPaceL; varying vec4 vAw; varying vec3 vOP; vec3 bumpH=vec3(0.0);
#ifdef R3D_NZ
float vn(vec3 p){ vec3 i=floor(p), f=p-i; return texture(r3dNz,(i+f*f*(3.0-2.0*f)+0.5)*0.03125).x; }
vec3 rnd3(vec3 c){ return texelFetch(r3dNz,ivec3(c)&31,0).yzw; }
#else
float hsh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
vec3 rnd3(vec3 p){ return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
#endif
// soft rounded lobules, like small cushions pressed together: x = 0 in the middle of a lobule, rising into the furrows between them;
// y = a number for the lobule; g = how x changes from place to place
vec2 lobes(vec3 p, out vec3 g){ vec3 i=floor(p-0.5), f=p-i; float e=0.0, id=0.0; g=vec3(0.0);
  for(int a=0;a<8;a++){ vec3 o=vec3(float(a&1), float((a>>1)&1), float((a>>2)&1)), h=rnd3(i+o), r=o+0.5+(h-0.5)*0.8-f; float l=length(r)+1e-4, w=exp(-13.0*l); e+=w; id+=h.x*w; g-=w*r/l; }
  g/=e; return vec2(-log(e)/13.0, id/e); }
// pacing: a bright spot at the lead tip and a wave of activation spreading out from it through the muscle
float paceW(vec4 P, float speed, float life){ if(P.w>life) return 0.0; float d=distance(vOP,P.xyz); float ring=exp(-pow(d-P.w*speed,2.0)/1.6)*(1.0-P.w/life); return 0.9*exp(-d*d/0.35)*exp(-P.w*18.0) + 0.55*ring; }
// The relief: h holds the height at this point, one point of the screen to the right and one up. dFdx(height) would give one slope to
// every block of 2 x 2 points, and wet highlights would show a fine mosaic.
vec3 bumpN(vec3 n, vec3 h, float k, vec3 vp){ vec3 dpx=dFdx(-vp), dpy=dFdy(-vp); float dhx=h.y-h.x, dhy=h.z-h.x;
  vec3 r1=cross(dpy,n), r2=cross(n,dpx); float det=dot(dpx,r1); vec3 g=sign(det)*(dhx*r1+dhy*r2); return normalize(abs(det)*n - g*k); }
`;

// a fine grain of its own, only where real3d.js does not bring the tissue's relief
const rough = (f, k) => (f = f.toFixed(1), `\n#ifndef R3D_TONE\n { vec3 a = dFdx(vOP), b = dFdy(vOP); bumpH = vec3(vn(vOP*${f}), vn((vOP+a)*${f}), vn((vOP+b)*${f})); bumpK = ${k}; }\n#endif\n`);
const GREATS = ['aorta', 'cava', 'pa', 'pv'], PLAIN = ['cor', 'vein', 'valve', 'avx', ...GREATS];     // PLAIN: these take a flat color of their own while the teaching colors are on
function heartMat(cat) {
  const isWall = cat === 'wall' || cat === 'pap', isTissue = isWall || ['cor', 'aorta', 'pa', 'pv', 'lung', 'thymus', 'eso'].includes(cat);
  const m = new THREE.MeshPhysicalMaterial({color:COL[cat], roughness:isWall ? 0.5 : 0.42, metalness:0, side:THREE.DoubleSide,
    clearcoat:isWall ? 0.55 : 0.35, clearcoatRoughness:0.28, sheen:isWall ? 0.4 : 0.2, sheenRoughness:0.6, sheenColor:new THREE.Color(0xff9a8a)});
  m.userData.cat = cat;
  m.onBeforeCompile = sh => {
    const E3 = S.epi || H3; Object.assign(sh.uniforms, U, H3.U); if (cat === 'wall') sh.uniforms.uPre = {value:m.userData.pre ? 1 : 0};
    sh.vertexShader = DEFORM + (cat === 'valve' ? 'attribute vec4 vD, vN;\n' : '') + (cat === 'wall' ? 'attribute float inn; varying float vInn; attribute vec4 cham; varying vec4 vCw;\n' : '') + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position);' + (cat === 'valve' ? '\n { float o = valveO(vD.w); transformed += vD.xyz*o; if(vD.w < 0.5) transformed -= nL*uMVP*(1.0-o)*0.55*vN.w; }' : '') + (cat === 'peri' ? '\n transformed += objectNormal*uEff*(0.35+0.9*smoothstep(3.4,-2.2,position.y));' : '') + (cat === 'wall' ? '\n vInn = inn; vCw = cham;' : ''));
    if (cat === 'valve') sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(mix(objectNormal, vN.xyz, valveO(vD.w)));');   // its leaflets turn as they move
    let body = `#include <color_fragment>
      float ao = vAw.w; diffuseColor.rgb *= 0.35 + 0.65*ao;` + (cat === 'wall' ? '\n if(inHole(vOP)) discard;' : GREATS.includes(cat) ? '\n if(trimmed(vOP)) discard;' : '');
    if (cat === 'wall') body += `
      int ch = vCw.x > max(vCw.y,max(vCw.z,vCw.w)) ? 0 : vCw.y > max(vCw.z,vCw.w) ? 1 : vCw.z > vCw.w ? 2 : 3;
      float fat = vAw.z*0.2;   // cm
      // how much of the heart one point of the screen covers, in centimeters: detail finer than that fades out, so it cannot sparkle
      vec3 pa = dFdx(vOP), pb = dFdy(vOP); float px = length(abs(pa)+abs(pb)), fk = 1.0 - smoothstep(0.02, 0.07, px);
      float w1 = vn(vOP*1.1), w4 = vn(vOP*4.0), n6 = vn(vOP*6.0);   // the same few noises feed everything below
      vec4 cw = vCw/(vCw.x+vCw.y+vCw.z+vCw.w+1e-4); float fm = 0.0;
${E3.OUTSIDE}
      if(gl_FrontFacing) diffuseColor.rgb = oc; fm = h3Fat;
      // muscle fibers under the thin outer lining: on the outside of the heart they wind around it as a left-handed spiral, about
      // 60 degrees from the direction around the ventricle, and meet in a whorl at the apex
      vec3 hax = normalize(avc-apex), hr = vOP-apex, he = normalize(cross(hax, vec3(0.0,0.0,1.0))), h2 = cross(hax, he);
      float in0 = gl_FrontFacing ? smoothstep(0.35, 0.65, vInn) : 1.0, hx = dot(hr,he), hy = dot(hr,h2), hs = max(length(hr), 0.05), hrr = max(length(vec2(hx,hy)), 0.05), bare = (1.0-fm)*(1.0-fm);
#ifdef R3D_TONE
      // real3d.js draws them: along this course, with the small vessels between them. One turn around the heart is a whole number of
      // pictures, so there is no seam
      vec2 lu = vec2(0.6366*(atan(hy,hx) + 0.577*log(sinh(hs*0.25))), hs*0.1924);
      vec3 ld = vec3((hx*dot(pa,h2)-hy*dot(pa,he))/(hrr*hrr), (hx*dot(pb,h2)-hy*dot(pb,he))/(hrr*hrr), 0.14425/tanh(hs*0.25)); vec2 ls2 = vec2(dot(pa,hr), dot(pb,hr))/hs;
      ${H3.LAID}
      #define R3D_SOFT max(mix(0.34, 1.0, fm), in1*0.75)
      #define R3D_BARE in1 > 0.95
      bumpH = oh; bumpK = 1.0; h3W *= 1.0-in0;
      roughMod = mix(1.05, 0.9, fm);
#else
      // the light look: bundles a few millimeters wide, fibers a millimeter and less, as fine ripples under a smooth wet lining
      float ph = 34.0*atan(hy,hx) + 5.0*dot(hr,hax) + 2.4*w1 + 0.7*w4, cyc = length(vec2(34.0/hrr, 5.0))*px*0.159;   // cyc: waves of the bundle pattern under one point
      vec3 p3 = ph + vec3(0.0, 34.0*(hx*dot(pa,h2)-hy*dot(pa,he))/(hrr*hrr) + 5.0*dot(pa,hax), 34.0*(hx*dot(pb,h2)-hy*dot(pb,he))/(hrr*hrr) + 5.0*dot(pb,hax));
      vec3 bun = mix(0.5+0.5*sin(p3), vec3(0.5), smoothstep(0.2, 0.45, cyc)), fib = mix(0.5+0.5*sin(p3*5.0 + 1.5*w4), vec3(0.5), smoothstep(0.2, 0.45, cyc*5.0)),
        fi2 = mix(0.5+0.5*sin(p3*7.5 + 3.0*w1 - 2.5*w4), vec3(0.5), smoothstep(0.2, 0.45, cyc*7.5)), fi3 = mix(0.5+0.5*sin(p3*13.0 + 1.6*n6), vec3(0.5), smoothstep(0.2, 0.45, cyc*13.0));
      vec3 fibs = mix(fib, fi2, w4)*0.6 + fi3*0.4;
      diffuseColor.rgb *= 0.9 + (0.07*bun.x + 0.1*fibs.x)*(1.0-fm);
      float fine = mix(0.5, vn(vOP*22.0), fk);
      bumpH = oh + bare*(0.16*bun + 0.3*fibs)*0.012; bumpK = 1.0;
      roughMod = mix(0.85 + 0.35*fine, 0.6, fm);
#endif
      // the inside of a chamber (ENDO in heart3d.js). The big muscle ridges are a part of their own; between them run finer ones toward the apex. Under the outlets and high on the septum the wall is smooth
      float in1 = gl_FrontFacing ? smoothstep(0.35, 0.65, vInn) : 1.0;
      if(in1 > 0.01){
        bool vent = ch==1 || ch==3; float hh = dot(hr,hax); vec3 rd = ch==1 ? normalize(hax*0.9+he*0.42) : ch==3 ? normalize(hax*0.93-he*0.36) : normalize(vec3(0.35,0.45,0.82));   // the direction in which most ridges run
        vec3 rq = TILT*(vOP + vec3(0.5,0.12,0.03)*(vec3(w1,w4,n6)-0.5) - rd*(dot(vOP,rd)*(vent ? 0.74 : 0.9))), ra_ = dFdx(rq), rb_ = dFdy(rq); if(length(ra_)+length(rb_) > px*4.0) ra_ = rb_ = vec3(0.0);   // the border between two chambers is no step
        #define RIDGE(q) (1.0 - abs(2.0*vn(q) - 1.0))
        float k1 = ch==1 ? 2.0 : ch==3 ? 2.6 : 2.4, k2 = k1*2.3; vec3 q1_ = rq*k1, q2_ = rq*k2 + 5.3;
        vec3 r1 = vec3(RIDGE(q1_), RIDGE(q1_+ra_*k1), RIDGE(q1_+rb_*k1)), r2 = vec3(RIDGE(q2_), RIDGE(q2_+ra_*k2), RIDGE(q2_+rb_*k2));
        r1 *= r1; r2 *= r2; float am = vent ? 1.0 - smoothstep(ch==1 ? 4.5 : 4.0, ch==1 ? 7.5 : 6.6, hh) : 0.08; vec3 th = (r1*0.65 + r2*0.35)*am;
        vec3 rp = vOP-uRtC; float rh = dot(rp,uRtN), eR = cw.w*smoothstep(0.28,0.42,rh)*(1.0-smoothstep(2.3,2.6,length(rp-uRtN*rh))), eF = (vent ? 0.05 + 0.30*(1.0-am) : 0.0)*(1.0-eR), eA = ao*mix(1.0, 0.72+0.42*th.x, am); vec4 eC = cw;
${E3.ENDO}
        diffuseColor.rgb = mix(diffuseColor.rgb, ec, in1); bumpH = mix(bumpH*bumpK, eh + th*0.055, in1); bumpK = 1.0; roughMod = mix(roughMod, 0.95, in1); h3W = mix(h3W, eW, in1); }
      // infarct territory: pale, mottled, dusky edge
      if(uInf.y+uInf.z+uInf.w > 0.0) diffuseColor.rgb = mix(infarct(diffuseColor.rgb, vOP, uInf, vn(vOP*2.6)*0.65+vn(vOP*7.0)*0.35, vn(vOP*18.0)), diffuseColor.rgb, fm*0.8*(1.0-in1));   // the fat on the surface keeps its color
      vec3 tc[4]; tc[0]=vec3(0.95,0.62,0.3); tc[1]=vec3(0.3,0.5,0.95); tc[2]=vec3(0.95,0.88,0.35); tc[3]=vec3(0.92,0.3,0.3);
      vec4 cs = cw*cw*cw; cs /= cs.x+cs.y+cs.z+cs.w+1e-5; float hc = dot(uHiCh, cs); vec3 tcm = tc[0]*cs.x + tc[1]*cs.y + tc[2]*cs.z + tc[3]*cs.w;      // one chamber's color runs into the next over a few millimeters
      if(uTeach>0.5) diffuseColor.rgb = mix(diffuseColor.rgb, tcm*(0.45+0.55*ao), 0.75);
      if(hc>0.0) diffuseColor.rgb = mix(diffuseColor.rgb, tcm*(0.5+0.5*ao), 0.7*hc);
      if(uHiTe.y+uHiTe.z+uHiTe.w > 0.0){ vec3 tw = texture(uTer,(vOP-uTLo)/14.0).rgb; tw *= tw; float tm = tw.x+tw.y+tw.z; vec3 ttc = (vec3(0.25,0.85,0.45)*tw.x + vec3(1.0,0.65,0.15)*tw.y + vec3(0.35,0.45,1.0)*tw.z)/(tm+1e-4);      // the areas of the three coronary arteries
        diffuseColor.rgb = mix(diffuseColor.rgb, ttc*(0.5+0.5*ao), 0.7*dot(uHiTe.yzw,tw)/(tm+1e-4)*smoothstep(0.02,0.2,tm)); }
      paceGlow = paceW(uPaceA, 45.0, 0.12) + paceW(uPaceV, 60.0, 0.2) + paceW(uPaceL, 60.0, 0.2);`;
    else if (cat === 'pap') body += E3.RIDGE;
    else if ((cat === 'valve' || cat === 'avx') && !S.teach) body += E3.VALVE;
    else if (cat === 'cor' || cat === 'vein') body += S.teach ? `diffuseColor.rgb *= 0.85 + 0.25*vn(vOP*4.0); ${rough(18.0, 0.012)} roughMod = 0.7;` : E3.VESSEL(cat === 'cor');
    else if (GREATS.includes(cat) && !S.teach) body += E3.GREAT(cat);
    else if (cat === 'lung' || cat === 'patree' || cat === 'pvtree') body += `diffuseColor.rgb *= 0.8 + 0.3*vn(vOP*3.0) + 0.15*vn(vOP*11.0); ${rough(11.0, 0.03)}`;
    else body += `diffuseColor.rgb *= 0.92 + 0.12*vn(vOP*5.0); ${rough(12.0, 0.015)}`;
    // the sac around the heart: a thin tough membrane. With fluid inside you look through more of it toward the edge and at the bottom, where it is deepest
    if (cat === 'peri') body += `float fr = 1.0-abs(dot(normalize(vNormal), normalize(vViewPosition))), full = smoothstep(0.02,0.3,uEff), low = smoothstep(1.5,-4.5,vOP.y), fib = vn(vOP*vec3(3.0,17.0,3.0)+vn(vOP*2.0)*2.0)*0.6+vn(vOP*vec3(14.0,5.0,14.0))*0.4;
      vec3 sac = mix(vec3(0.95,0.84,0.5), vec3(1.0,0.93,0.7), fr), liq = mix(mix(vec3(0.80,0.40,0.085), vec3(0.86,0.52,0.17), fr), mix(vec3(0.17,0.008,0.010), vec3(0.27,0.022,0.022), fr), uEffB)*(0.88+0.24*fib);
      diffuseColor.rgb = mix(sac, liq, full); diffuseColor.a *= mix(0.3 + 0.5*fr, mix(0.42,1.0,uEffB) + (1.0-0.35*uEffB)*(0.9*pow(fr,1.5) + 0.30*low), full); totalEmissiveRadiance *= 1.0 - full*(0.6+0.4*uEffB);`;
    sh.fragmentShader = HEAD + FRAG_HEAD + (cat === 'wall' ? 'varying float vInn; varying vec4 vCw; uniform float uPre; uniform vec3 cRA;\n' + TILT : '') + (['wall', 'pap', 'cor', 'vein', 'valve', 'avx', ...GREATS].includes(cat) ? E3.PARS : '') + sh.fragmentShader.replace('#include <color_fragment>', body)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + (cat === 'wall' ? '\n if(uPre > 0.5){ if(inHole(vOP)) discard; gl_FragColor = vec4(0.0); return; }' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor*roughMod, 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(bumpK>0.0) normal = bumpN(normal, bumpH, bumpK, vViewPosition);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + (isTissue ? `
        // light scattering under the surface: a warm glow toward the silhouette and in thin tissue
        float rimS = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.2);
        totalEmissiveRadiance += diffuseColor.rgb*vec3(1.0,0.32,0.24)*rimS*0.35;` : '') + '\n totalEmissiveRadiance += vec3(1.0,0.82,0.35)*paceGlow;');
    if (isWall) S.plus?.(sh, cat);   // the EKG section draws its electrical map here
  };
  m.customProgramCacheKey = () => 'h-' + cat + (isWall && S.plus ? '+' : '') + (S.epiRev || '') + (PLAIN.includes(cat) && S.teach ? 't' : '');
  return m;
}

let renderer, scene, camera, controls, capGroup, root, dirL, envTex;
export const get = () => ({renderer, scene, camera, controls, root});
// The clip plane is always attached to every material and simply parked far away when nothing is cut: adding and removing it
// made every shader compile again, which froze the picture each time a cutaway was opened or closed.
const FAR = 1e5, clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), FAR), PLANES = [clipPlane];

function envMap() {
  // soft studio: a few large bright panels give the wet, glistening highlights
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x101418);
  const mk = (w, h, c, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  mk(20, 10, 0xffffff, 0, 18, 10); mk(14, 14, 0xffe6d8, -18, 6, 8); mk(14, 14, 0xd8e6ff, 18, 4, -6); mk(30, 10, 0x553b33, 0, -18, 0); mk(10, 10, 0xffffff, 6, 8, 20);
  const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(sc, 0.04).texture; pm.dispose(); return t;
}

export async function init(stage, onProgress) {
  renderer = new THREE.WebGLRenderer({antialias:true, alpha:false, stencil:true, powerPreference:'high-performance'});
  if (!renderer.getContext()) throw new Error('WebGL is not available in this browser');
  noiseHead(); H3.start(THREE);
  renderer.debug.onShaderError = (gl, prog, vs, fs) => { const log = (gl.getShaderInfoLog(vs) || '') + (gl.getShaderInfoLog(fs) || ''); emit('error', 'Graphics shader failed: ' + log.slice(0, 300)); };
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); import('./perf.js?v=1224').then(m => m.tune(renderer, redraw)).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.localClippingEnabled = true;
  stage.prepend(renderer.domElement);
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0e12);
  envTex = envMap(); scene.environment = envTex;
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 400);
  controls = new OrbitControls(camera, renderer.domElement);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:null, clip:PLANES, deform:{glsl:DEFORM, U}};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.enableDamping = true; controls.dampingFactor = 0.09; controls.minDistance = 7; controls.maxDistance = 120; controls.rotateSpeed = 0.8;
  watchHand();
  scene.add(new THREE.HemisphereLight(0xfff4ee, 0x2a1d1b, 0.55));
  dirL = new THREE.DirectionalLight(0xfff1e6, 1.6); scene.add(dirL); scene.add(dirL.target);
  const rim = new THREE.DirectionalLight(0xbcd4ff, 0.7); rim.position.set(-20, 10, -25); scene.add(rim);
  root = new THREE.Group(); scene.add(root);
  capGroup = new THREE.Group(); scene.add(capGroup);
  const [meta, lmk] = await Promise.all([fetch('meta.json?v=5').then(r => r.json()), fetch('lmk.json?v=563').then(r => r.json()), fetch('flow/outer.bin?v=2').then(r => r.ok ? r.arrayBuffer() : null).then(b => { S.outer = b && b.byteLength > 1000 ? new Uint8Array(b) : null; }).catch(() => {})]);   // outer.bin: which points of the wall are on the outside of the heart (tools/flow/outer.py)
  S.lmk = lmk;
  for (const k of ['cRA','cRV','cLA','cLV','apex','avc','avn','sn','sc','aR','nR','aL','nL']) U[k].value.copy(V3(lmk[k]));
  U.uTrim.value.set(U.avc.value.x, U.avc.value.y, U.avc.value.z, 0); U.uRtC.value.copy(V3(lmk.root.c)); U.uRtN.value.copy(V3(lmk.AVn)).normalize();
  U.nR.value.normalize(); U.nL.value.normalize(); U.pvC.value.copy(V3(lmk.PV)); U.pvN.value.copy(V3(lmk.PV).sub(V3(lmk.cRV)).normalize());
  let expect = 0; for (const p of meta) { expect += ((p.v * 6 + 3) & ~3) + ((p.t * (p.w ? 12 : 6) + 3) & ~3) + ((p.v * p.a + 3) & ~3); }
  const buf = await fetchBin(onProgress, expect);
  let off = 0;
  for (const p of meta) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6; off = (off + 3) & ~3;
    const I = p.w ? new Uint32Array(buf.slice(off, off + p.t * 12)) : new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * (p.w ? 12 : 6); off = (off + 3) & ~3;
    const A = new Uint8Array(buf, off, p.v * p.a); off += p.v * p.a; off = (off + 3) & ~3;
    const pos = new Float32Array(p.v * 3), sc = [0,1,2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v * 3; i++) pos[i] = p.lo[i % 3] + q[i] * sc[i % 3];
    const aw = new Uint8Array(p.v * 4);
    for (let i = 0; i < p.v; i++) { if (p.a >= 4) { const j = i * p.a; aw[i*4] = A[j]; aw[i*4+1] = A[j+1]; aw[i*4+2] = A[j+2]; aw[i*4+3] = A[j+3]; } else aw[i*4+3] = A[i] ?? 255; }
    if (p.c === 'wall') territories(pos, aw);
    const inn = p.c === 'wall' && S.outer && p.v >> 3 < S.outer.length ? new Uint8Array(p.v) : null;   // points that face a chamber: no fat there, muscle ridges instead
    if (inn) for (let i = 0; i < p.v; i++) if (!(S.outer[i >> 3] >> (i & 7) & 1)) { inn[i] = 255; aw[4 * i + 2] = 0; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aw', new THREE.BufferAttribute(aw, 4, true)); if (inn) g.setAttribute('inn', new THREE.BufferAttribute(inn, 1, true)); if (p.c === 'wall') g.setAttribute('cham', new THREE.BufferAttribute(chambers(aw, I), 4, true));
    g.setIndex(new THREE.BufferAttribute(I, 1)); if (p.a === 6) g.setAttribute('normal', new THREE.BufferAttribute(unfold(A, p.v), 3)); else g.computeVertexNormals(); g.computeBoundingSphere();
    addPart(p, g);
  }
  addValves(); addAorticValve(); if (HEAD) H3.net(THREE, renderer).then(() => redraw()).catch(e => console.warn('heart net', e));
  window.addEventListener('resize', resize); new ResizeObserver(resize).observe(stage); resize();
  setView('front', true);
  applyVis();
  return {meta, lmk};
}

// how much of each chamber (right atrium, right ventricle, left atrium, left ventricle) a point of the wall belongs to: the borders between them run out softly over half a centimeter
function chambers(aw, I) { const n = aw.length / 4; let a = new Float32Array(n * 4), k = new Uint8Array(n); for (let i = 0; i < n; i++) a[4 * i + Math.min(3, aw[4 * i])] = 1;
  for (let i = 0; i < I.length; i++) if (k[I[i]] < 250) k[I[i]]++;
  for (let s = 0; s < 8; s++) { const b = new Float32Array(n * 4); for (let t = 0; t < I.length; t += 3) for (let q = 0; q < 4; q++) { const x = 4 * I[t] + q, y = 4 * I[t + 1] + q, z = 4 * I[t + 2] + q, m = a[x] + a[y] + a[z]; if (m) { b[x] += m; b[y] += m; b[z] += m; } } for (let i = 0; i < n; i++) { const d = 3 * (k[i] || 1); for (let q = 0; q < 4; q++) b[4 * i + q] /= d; } a = b; }
  const o = new Uint8Array(n * 4); for (let i = 0; i < o.length; i++) o[i] = a[i] * 255; return o; }
// the directions of a coronary vessel's wall are kept in two bytes each (an octahedron folded flat): where a branch leaves its parent both share them, so there is no edge
function unfold(A, n) { const N = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { let x = (A[6 * i + 4] - 128) / 127, y = (A[6 * i + 5] - 128) / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); }
    const l = Math.hypot(x, y, z) || 1; N[3 * i] = x / l; N[3 * i + 1] = y / l; N[3 * i + 2] = z / l; }
  return N; }
async function fetchBin(onProgress, expect) {
  // 0) the compressed pack (about half the download); falls through to the .bin if anything is off
  try { const b = await (await import('./meshpack.js?v=1224')).unpackMesh('heart.mpk?v=8', onProgress, expect); if (b) return b; } catch (e) { console.warn('mesh pack', e); }
  // 1) the raw .bin (GitHub Pages, local); only trusted if it is exactly the expected size
  try {
    const res = await fetch('heart.bin?v=5');
    const ct = res.headers.get('content-type') || '';
    if (res.ok && !/html|json|text/.test(ct)) {
      const buf = await readAll(res, onProgress, expect);
      if (buf.byteLength === expect) return buf;
    }
  } catch (e) { /* fall through */ }
  // 2) the same pack as text, for hosts that cannot serve .bin or .mpk files, such as Claude artifacts
  onProgress(0.25);
  const b64 = (await import('./heartbin.js?v=787')).default; onProgress(0.5);
  const bin = atob(b64), raw = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
  const buf = await (await import('./meshpack.js?v=1224')).unpackMesh(raw, null, expect); onProgress(1);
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

const MATS = {};
function matFor(cat) {
  if (MATS[cat]) return MATS[cat];
  const m = heartMat(cat);
  if (cat === 'peri') { m.transparent = true; m.opacity = 0.6; m.depthWrite = false; m.clearcoat = 0.25; m.side = THREE.FrontSide; m.roughness = 0.35; m.sheen = 0; m.envMapIntensity = 0.2; m.emissive = new THREE.Color(0x4a3c14); }
  if (cat === 'lung') { m.transparent = true; m.opacity = 0.5; m.depthWrite = false; }
  m.clippingPlanes = PLANES;
  return (MATS[cat] = m);
}
// Which artery feeds which muscle, by the 17-segment map: LAD = front wall, front two thirds of the septum and the tip; circumflex =
// side wall; right coronary = bottom wall, back third of the septum and the free wall of the right ventricle (set in the model data).
function territories(pos, aw) {
  const L = S.lmk, ap = V3(L.apex), ax = V3(L.MV).multiplyScalar(0.65).addScaledVector(V3(L.AV), 0.35).sub(ap), H = ax.length(); ax.normalize();
  const sp = V3(L.cRV).sub(V3(L.cLV)); sp.addScaledVector(ax, -sp.dot(ax)).normalize(); const an = new THREE.Vector3().crossVectors(ax, sp), p = new THREE.Vector3(), n = pos.length / 3;
  for (let i = 0; i < n; i++) { if (aw[4 * i] !== 3 || !aw[4 * i + 1]) continue; p.set(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]).sub(ap);
    const h = p.dot(ax) / H, t = Math.atan2(p.dot(an), p.dot(sp)) * 180 / Math.PI; aw[4 * i + 1] = h < 0.15 || (t > (h < 0.35 ? -60 : -40) && t < 122) ? 1 : t <= -40 && t > -145 ? 3 : 2; }
  const N = 48, vs = 14 / N, lo = U.uTLo.value, W = new Float32Array(N * N * N * 4), ix = (v, o) => Math.max(0, Math.min(N - 1, Math.floor((v - o) / vs)));
  for (let i = 0; i < n; i++) { const j = 4 * ((ix(pos[3 * i + 2], lo.z) * N + ix(pos[3 * i + 1], lo.y)) * N + ix(pos[3 * i], lo.x)), t = aw[4 * i + 1]; if (t) W[j + t - 1]++; W[j + 3]++; }
  for (let j = 0; j < W.length; j += 4) if (W[j + 3]) { for (let k = 0; k < 3; k++) W[j + k] /= W[j + 3]; W[j + 3] = 1; }
  { let front = []; for (let j = 0; j < W.length; j += 4) if (W[j + 3]) front.push(j); const st = [4, -4, 4 * N, -4 * N, 4 * N * N, -4 * N * N];
    while (front.length) { const nx = new Set(); for (const j of front) for (const d of st) { const u = j + d; if (u >= 0 && u < W.length && !W[u + 3]) nx.add(u); } front = [...nx];
      const val = front.map(u => { let a = 0, b = 0, c = 0, m = 0; for (const d of st) { const v = u + d; if (v >= 0 && v < W.length && W[v + 3] === 1) { a += W[v]; b += W[v + 1]; c += W[v + 2]; m++; } } return [a / m, b / m, c / m]; }); front.forEach((u, k) => { [W[u], W[u + 1], W[u + 2]] = val[k]; W[u + 3] = 1; }); } }
  for (let q = 0; q < 6; q++) for (const st of [4, 4 * N, 4 * N * N]) { const w = W.slice(); for (let i = st; i < W.length - st; i++) W[i] = w[i - st] * 0.25 + w[i] * 0.5 + w[i + st] * 0.25; }
  const D = new Uint8Array(W.length); for (let j = 0; j < W.length; j += 4) { const w = W[j + 3]; if (w > 1e-9) for (let k = 0; k < 3; k++) D[j + k] = 255 * W[j + k] / w; D[j + 3] = 255; }
  const t = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uTer.value = t;
}
export function addPart(p, g, matOverride) {
  const mat = matOverride || matFor(p.c);
  const mesh = new THREE.Mesh(g, mat);
  mesh.userData = {id:p.id, name:p.n, cat:p.c};
  mesh.renderOrder = p.c === 'peri' ? 5 : p.c === 'lung' ? 6 : 1;
  root.add(mesh); S.meshes.push(mesh); S.parts.push(p);
  if (p.c === 'wall' && !matOverride) mesh.add(depthFirst(mesh));
  return mesh;
}
// The wall is one closed mesh with an outside and four chambers, and its surface takes long to work out. So its depth is drawn first,
// by the same shader stopped early (uPre), and then only the layer in front is worked out and not the ones behind it.
function depthFirst(mesh) {
  const m = heartMat('wall'); m.userData.pre = 1; m.colorWrite = false; m.clippingPlanes = mesh.material.clippingPlanes;
  const o = new THREE.Mesh(mesh.geometry, m); o.userData = {cat:'wall', pre:true}; o.raycast = () => {};
  Object.defineProperty(o, 'visible', {get:() => !mesh.material.transparent && mesh.material.depthWrite, set() {}});
  Object.defineProperty(o, 'renderOrder', {get:() => mesh.renderOrder - 0.02, set() {}});
  Object.defineProperty(o, 'geometry', {get:() => mesh.geometry, set() {}});      // the main wall may get another shape
  return o;
}

// the inflow valves with their leaflets and tendon cords (valves3d.js)
function addValves() { for (const [k, id, n] of [['tricuspid', 'FMA7234', 'Tricuspid valve'], ['mitral', 'FMA7235', 'Mitral valve'], ['pulmonary', 'FMA7246', 'Pulmonary valve']]) addPart({id, n, c:'valve'}, k === 'pulmonary' ? VL.outflow(THREE, k) : VL.inflow(THREE, k));
  const also = {FMA7235:['mitral', ['anterolateral', 'posteromedial']], FMA7234:['tricuspid', ['anterior', 'posterior', 'septal']]};      // the cords belong to the mesh of their valve; search and lesson texts find them by these names
  for (const m of S.meshes) { const a = also[m.userData.id]; if (a) m.userData.also = a[1].map(x => `Chordae tendineae: ${a[0]} valve (${x} papillary muscle)`); } }
// a sick mitral valve has another shape: floppy and billowing (prolapse), thick (rheumatic), or an edge without cords (torn papillary muscle)
export function mitralShape(o) { const m = S.meshes.find(x => x.userData.id === 'FMA7235'), key = JSON.stringify(o || {}); if (!m || (m.userData.shape || '{}') === key) return; m.userData.shape = key;
  const old = m.geometry, g = VL.inflow(THREE, 'mitral', o || {}); m.geometry = g; m.children.forEach(c => { if (c.geometry === old) c.geometry = g; }); old.dispose(); }
function addAorticValve() {
  // BodyParts3D has no aortic valve, so three semilunar cusps are built inside the measured aortic root (lmk.json root): each hangs
  // from a crown-shaped line on the wall, lowest in the middle and highest at the commissures where two cusps meet, forms a
  // pocket that is open upward, and has real thickness with a small thickening (nodule) in the middle of its free edge.
  const L = S.lmk.root, c = V3(L.c), n = V3(S.lmk.AVn).normalize(), u = new THREE.Vector3(1, 0, 0).cross(n).normalize(), w = new THREE.Vector3().crossVectors(n, u);
  const wall = (a, h) => { const y = Math.max(0, Math.min(L.r.length - 1.001, (h - L.h0) / L.dh)), j = Math.floor(y), x = ((a / (2 * Math.PI) * 24) % 24 + 24) % 24, i = Math.floor(x), g = (q, k) => L.r[q][k % 24], f = x - i, e = y - j; return (g(j, i) * (1 - f) + g(j, i + 1) * f) * (1 - e) + (g(j + 1, i) * (1 - f) + g(j + 1, i + 1) * f) * e; };
  const lo = 0.55, hi = 1.62, mid0 = Math.atan2(w.z, u.z), N = 28, M = 14, W1 = N + 1, H1 = M + 1, cusps = [];   // the right coronary cusp faces the front
  for (let k = 0; k < 3; k++) {
    const a0 = mid0 - Math.PI / 3 + k * 2 * Math.PI / 3, at = (i, j, open) => {
      const s = i / N, t = j / M, a = a0 + 2 * Math.PI / 3 * s, b = Math.sin(Math.PI * s), ha = hi - (hi - lo) * Math.pow(b, 0.75), rw = wall(a, ha) + 0.03;   // where the cusp grows out of the wall
      if (open) { const h = ha + (hi + 0.1 - ha) * t, r = (rw + (wall(a, h) * 0.86 - rw) * Math.min(1, t * 2.2)) * (1 - 0.05 * Math.sin(Math.PI * 3 * s) * t); return [a, r, h]; }
      // closed: the free edges run from each commissure straight to the middle and press together along their upper rim
      const e = Math.abs(s - 0.5) * 2, af = s < 0.5 ? a0 : a0 + 2 * Math.PI / 3, rf = Math.max(0.03, wall(af, hi) * Math.pow(e, 0.9)), hf = hi - 0.24 * (1 - e * e) + 0.02, inset = 0.035;
      const fx = Math.cos(af) * rf + Math.cos(a) * inset, fy = Math.sin(af) * rf + Math.sin(a) * inset, rx = Math.cos(a) * rw, ry = Math.sin(a) * rw;
      const co = 0.72, m = Math.min(1, t / co), sag = Math.sin(Math.PI * m) * 0.3 * b, up = t > co ? (t - co) / (1 - co) : 0;   // the last part is the rim where the cusps touch
      const x = rx + (fx - rx) * Math.pow(m, 1.15), y = ry + (fy - ry) * Math.pow(m, 1.15), hb = hf - 0.26 * b, h = ha + (hb - ha) * m - sag + (hf - hb) * up;
      return [Math.atan2(y, x), Math.hypot(x, y), h]; };
    const P = (i, j, o) => { const [a, r, h] = at(i, j, o); return c.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r).addScaledVector(n, h); };
    const shell = o => {   // both faces of the cusp, offset along its normal
      const pt = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) pt.push(P(i, j, o));
      const g = (i, j) => pt[Math.max(0, Math.min(N, i)) * H1 + Math.max(0, Math.min(M, j))], out = new Float32Array(W1 * H1 * 6);
      for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const q = i * H1 + j, nn = g(i + 1, j).clone().sub(g(i - 1, j)).cross(g(i, j + 1).clone().sub(g(i, j - 1))).normalize();
        const s = i / N, t = j / M, th = 0.022 + 0.016 * Math.pow(1 - t, 2) + (t > 0.93 ? 0.012 : 0) + 0.045 * Math.exp(-Math.pow((s - 0.5) / 0.045, 2) - Math.pow((t - 0.93) / 0.07, 2)), p = pt[q];
        for (let f = 0; f < 2; f++) { const v = p.clone().addScaledVector(nn, f ? -th : th), z = (f * W1 * H1 + q) * 3; out[z] = v.x; out[z + 1] = v.y; out[z + 2] = v.z; } }
      return out; };
    const shut = shell(false), open = shell(true), idx = [], B = W1 * H1;
    const quad = (a, b, d, e) => idx.push(a, b, e, b, d, e);
    for (let i = 0; i < N; i++) { for (let j = 0; j < M; j++) { const a = i * H1 + j, b = a + H1; quad(a, b, b + 1, a + 1); quad(B + a, B + a + 1, B + b + 1, B + b); }
      const a = i * H1 + M, b = a + H1, d = i * H1, e = d + H1; quad(a, b, B + b, B + a); quad(d, B + d, B + e, e); }
    for (let j = 0; j < M; j++) { const z = N * H1; quad(j, j + 1, B + j + 1, B + j); quad(z + j, B + z + j, B + z + j + 1, z + j + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(shut.slice(), 3)); geo.setIndex(idx);
    const aw = new Uint8Array(B * 8); for (let i = 0; i < B * 2; i++) { const t = i % H1 / M, r = Math.min(1, Math.max(0, (t - 0.62) / 0.23)); aw[4 * i] = t * 230; aw[4 * i + 2] = 255 * r * r * (3 - 2 * r); aw[4 * i + 3] = 235; }      // way to the free edge, the zone where the cusps touch, light
    geo.setAttribute('aw', new THREE.BufferAttribute(aw, 4, true)); geo.computeVertexNormals();
    geo.userData.shut = shut; geo.userData.open = open; geo.userData.J = H1;
    cusps.push(addPart({id:'AVX' + k, n:'Aortic valve', c:'avx'}, geo));
  }
  S.aortic = {cusps, c:c.clone().addScaledVector(n, 1.1), n, u, w, r:1.27, stenosis:0};
}
// open the aortic cusps toward the wall in systole (open 0..1). Stenosis: stiff, thick cusps with chalky lumps that open to a slit
export function setAorticOpen(open) {
  const A = S.aortic; if (!A) return;
  const sten = A.stenosis || 0, o = Math.max(open * (1 - 0.74 * sten), 0.2 * (A.regurg || 0));   // leaking cusps never meet in the middle
  for (const m of A.cusps) {
    const pos = m.geometry.attributes.position, P = pos.array, {shut:a, open:b, J} = m.geometry.userData, B = pos.count / 2;
    for (let i = 0; i < P.length; i++) P[i] = a[i] + (b[i] - a[i]) * o;
    if (sten > 0.05) for (let q = 0; q < B; q++) { const j = q % J, i = (q / J) | 0, t = j / (J - 1), z = (q + B) * 3, y = q * 3; if (t < 0.04) continue;
      const k = 1 + sten * (1.6 + 3.2 * Math.max(0, Math.sin(i * 0.93 + j * 0.41 + 1.3)) * Math.max(0, Math.sin(j * 0.77 + i * 0.29)));
      for (let e = 0; e < 3; e++) { const c = (P[y + e] + P[z + e]) / 2, d = (P[y + e] - P[z + e]) / 2 * k; P[y + e] = c + d; P[z + e] = c - d; } }
    pos.needsUpdate = true; m.geometry.computeVertexNormals();
  }
}

let rW = 0, rH = 0;
export function resize() {
  const el = renderer.domElement.parentElement; const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  const grew = w !== rW || h !== rH;
  if (grew) { rW = w; rH = h; renderer.setSize(w, h, false); }   // setSize wipes the picture, so only when the size really changed
  frameShift();
  if (grew) redraw();   // and draw straight away, or the view flashes black
}
export function redraw() { if (renderer && scene && camera) renderer.render(scene, camera); }
function frameShift() {
  const w = rW, h = rH; if (!w) return; camera.aspect = w / h;
  camera.fov = w / h < 0.8 ? 46 : 34;
  const x = S.shiftX || 0, y = S.shiftY || 0;
  if (x || y) camera.setViewOffset(w, h, -x, -y, w, h); else camera.clearViewOffset();
  camera.zoom = (1 - 0.18 * Math.min(1, Math.abs(x) / (w * 0.22))) * (1 - 1.5 * Math.min(0.25, Math.abs(y) / h));   // step back a little so it fits the part left uncovered
  camera.updateProjectionMatrix();
}
// slide the picture sideways by px (eased) so a box over one side of the view does not cover the heart
let shiftTo = 0, shiftToY = 0;
export function setShift(px, py = 0) { py = Math.round(py); if (Math.abs(py - shiftToY) >= 6 || !py) shiftToY = py; px = Math.round(px || 0); if (Math.abs(px - shiftTo) < 12 && px !== 0) return; shiftTo = px; }
function easeShift(dt) { const x = S.shiftX || 0, y = S.shiftY || 0; if (x === shiftTo && y === shiftToY) return; const d = shiftTo - x, e = shiftToY - y, k = Math.min(1, dt * 7); S.shiftX = Math.abs(d) < 0.6 ? shiftTo : x + d * k; S.shiftY = Math.abs(e) < 0.6 ? shiftToY : y + e * k; frameShift(); }

const CUTHIDE = /^(Descending aorta|Brachiocephalic|Right common carotid|Left common carotid|Right subclavian|Left subclavian|Right brachiocephalic|Left brachiocephalic|Pulmonary trunk and arteries \(|Pulmonary veins \(in)/;
// ---------------------------------------------------------------- visibility, highlight, see-through
// Device view (S.quiet = the framed device): the anatomy around it fades back so the device stands out. Only opacity changes;
// each material's own values come back when the view closes. S.quietKeep lists tissue that must stay solid (grafts need the coronaries).
const QSEE = {wall:0.15, pap:0.15, aorta:0.2, cava:0.2, pa:0.16, pv:0.16};
const QUIET = {cor:0.4, vein:0.18, valve:0.14, avx:0.35, node:0.35, bone:0.3, diaph:0.25, thymus:0.1, eso:0.25, lung:0.2, air:0.25, patree:0.15, pvtree:0.15, peri:0.2};
const quieted = new Map();
function quiet() {
  for (const [m, q] of quieted) { Object.assign(m, q); m.needsUpdate = true; }
  quieted.clear(); if (!S.quiet) return;
  if (S.see) for (const [k, op] of Object.entries(QSEE)) if (MATS[k]) MATS[k].opacity = op;
  for (const o of S.meshes) { const op = QUIET[o.userData.cat], m = o.material; if (op == null || !m || Array.isArray(m) || quieted.has(m) || S.quietKeep?.includes(o.userData.cat)) continue;
    quieted.set(m, {transparent:m.transparent, opacity:m.opacity, depthWrite:m.depthWrite}); m.transparent = true; m.opacity = Math.min(m.opacity, op); m.depthWrite = false; m.needsUpdate = true; }
}
// The sac around the heart, made the first time it is shown (the one in the model data is only a crumpled part of it): in every direction it reaches as far
// out as the heart does within 9 degrees, then it is smoothed, so it spans the grooves like a taut bag.
function buildSac(m) {
  const w = S.meshes.find(x => x.userData.cat === 'wall'), p = w.geometry.attributes.position; w.geometry.computeBoundingBox(); const c = w.geometry.boundingBox.getCenter(new THREE.Vector3()), A = 120, B = 60, R0 = new Float32Array(A * B);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) - c.x, y = p.getY(i) - c.y, z = p.getZ(i) - c.z, r = Math.hypot(x, y, z), j = Math.min(B - 1, Math.floor(Math.acos(y / r) / Math.PI * B)) * A + Math.min(A - 1, Math.floor((Math.atan2(z, x) / Math.PI + 1) / 2 * A)); if (r > R0[j]) R0[j] = r; }
  const near = (F, deg, f) => { const o = new Float32Array(A * B), h = Math.round(deg / 3); for (let v = 0; v < B; v++) { const wide = Math.min(A / 2, Math.round(h / Math.max(0.05, Math.sin((v + 0.5) / B * Math.PI)))), row = [];
      for (let q = -h; q <= h; q++) { let vv = v + q, turn = 0; if (vv < 0) { vv = -1 - vv; turn = A / 2; } else if (vv >= B) { vv = 2 * B - 1 - vv; turn = A / 2; } row.push([vv * A, turn]); }
      for (let u = 0; u < A; u++) { let s = 0, n = 0, mx = 0; for (const [at, turn] of row) for (let q = -wide; q <= wide; q += Math.max(1, wide >> 3)) { const x = F[at + (u + turn + q + 2 * A) % A]; if (x > mx) mx = x; if (x) { s += x; n++; } } o[v * A + u] = f ? mx : s / Math.max(1, n); } } return o; };
  let R = near(R0, 9, true); R = near(near(near(R, 9), 6), 6);
  const at = (u, v) => { u = (u % 1 + 1) % 1 * A - 0.5; v = Math.min(B - 1, Math.max(0, v * B - 0.5)); const a = Math.floor(u), b = Math.min(B - 2, Math.floor(v)), f = u - a, g = v - b, q = (i, j) => R[j * A + (i + A) % A]; return (q(a, b) * (1 - f) + q(a + 1, b) * f) * (1 - g) + (q(a, b + 1) * (1 - f) + q(a + 1, b + 1) * f) * g; };
  const U1 = 96, V1 = 64, P = [], I = [], W = []; for (let v = 0; v <= V1; v++) for (let u = 0; u <= U1; u++) { const t = v / V1 * Math.PI, f = (u / U1 * 2 - 1) * Math.PI, r = at(u / U1, v / V1) + 0.06; P.push(c.x + r * Math.sin(t) * Math.cos(f), c.y + r * Math.cos(t), c.z + r * Math.sin(t) * Math.sin(f)); W.push(0, 0, 0, 255);
    if (v < V1 && u < U1) { const k = v * (U1 + 1) + u; I.push(k, k + 1, k + U1 + 1, k + 1, k + U1 + 2, k + U1 + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aw', new THREE.BufferAttribute(new Uint8Array(W), 4, true)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere();
  const N = g.attributes.normal, n = new THREE.Vector3(), k = new THREE.Vector3(); for (let v = 0; v <= V1; v++) { const a = v * (U1 + 1), b = a + U1; n.fromBufferAttribute(N, a).add(k.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); }      // no seam where the ends meet
  for (const v of [0, V1]) { n.set(0, v ? -1 : 1, 0); for (let u = 0; u <= U1; u++) N.setXYZ(v * (U1 + 1) + u, n.x, n.y, n.z); }
  m.geometry.dispose(); m.geometry = g; m.userData.sac = true;
}
export function applyVis() {
  for (const m of S.meshes) {
    const c = m.userData.cat, lay = LAYERS.find(l => l.cats.includes(c));
    let vis = lay ? S.layer[lay.id] : true;
    if (S.hidden.has(m.userData.id)) vis = false;
    if (S.iso && !S.iso.has(m.userData.id)) vis = false;
    if (m.userData.forceShow) vis = true;
    // in a cutaway, vessels far from the heart only get in the way of the cut face
    if (S.cut.on && !S.see && c === 'peri') vis = false;   // on a cut the fluid and sac are drawn on the cut face
    if (S.cut.on && vis && CUTHIDE.test(m.userData.name || '')) vis = false;
    m.visible = vis; if (vis && c === 'peri' && !m.userData.sac) buildSac(m);
  }
  // see-through: glassy heart muscle and great vessels so valves, conduction system, clots and devices show inside
  for (const [k, op] of [['wall', 0.26], ['pap', 0.4], ['aorta', 0.3], ['cava', 0.3], ['pa', 0.3], ['pv', 0.35]]) if (MATS[k]) {
    const m = MATS[k]; if (m.transparent !== S.see) m.needsUpdate = true; m.transparent = S.see; m.opacity = S.see ? op : 1; m.depthWrite = !S.see; }
  quiet();
  U.uTeach.value = S.teach ? 1 : 0; U.uSee.value = S.see ? 1 : 0;
  if (S.teachWas !== !!S.teach) { S.teachWas = !!S.teach; for (const c of PLAIN) if (MATS[c]) MATS[c].needsUpdate = true; }     // plain colors have their own shader
  for (const [cat, c] of Object.entries(TEACH)) if (MATS[cat]) MATS[cat].color.setHex(S.teach ? c : COL[cat]);
  buildCaps(); buildFluid(); placeCaps();
}

// ---------------------------------------------------------------- cutaway with solid cut faces (stencil caps)
export function setCut(on, n, d, name) {
  S.cut.on = on; if (n) S.cut.n.copy(n).normalize(); if (d !== undefined) S.cut.d = d; S.cut.name = name || S.cut.name;
  clipPlane.normal.copy(S.cut.n); clipPlane.constant = S.cut.d;
  if (!on) clipPlane.constant = FAR;
  for (const m of S.extraMats || []) if (m.clippingPlanes !== PLANES) { m.clippingPlanes = PLANES; m.needsUpdate = true; }
  U.uTrim.value.w = on ? 5.9 : 0;
  if (on && !distTex) buildDistTex();
  if (on && !vesTex) buildVesTex();
  applyVis();
}
export function moveCut(d) { S.cut.d = d; clipPlane.constant = d; placeCaps(); }
// do the slow one-time work (cut-face fields, see-through and cut shaders) quietly after loading, not on the first tap
export function warm() {
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout:4000}) : f => setTimeout(f, 200);
  // the two cut-face fields are worked out off the main thread (0.4 s each, which froze the turning heart twice just after it
  // opened); a cut made before they arrive builds them at once, as before
  idle(() => {
    if (!distTex) fieldLater(distIn(), d => { if (distTex) return; if (d) distTex = fieldTex(d); else idle(() => { if (!distTex) buildDistTex(); }); });
    if (!vesTex) fieldLater(vesIn(), d => { if (vesTex) return; if (d) vesTex = fieldTex(d); else idle(() => { if (!vesTex) buildVesTex(); }); });
    idle(() => {
      const ms = SEEM.map(k => MATS[k]).filter(Boolean), was = ms.map(m => [m.transparent, m.depthWrite]); if (S.see) return;
      ms.forEach(m => { m.transparent = true; m.depthWrite = false; m.needsUpdate = true; }); // only what wears these six materials: the whole scene would build some 60 programs for devices and lesions nobody has opened yet (2027-01-01: on a small computer the page stuttered for seconds over that)
      const few = []; scene.traverse(o => { if (o.material && ms.includes(o.material)) few.push(o); }); try { renderer.compile({traverse(f) { few.forEach(f); }, traverseVisible() {}}, camera, scene); } catch (e) {}
      ms.forEach((m, i) => { m.transparent = was[i][0]; m.depthWrite = was[i][1]; m.needsUpdate = true; });
    });
  });
}
const SEEM = ['wall', 'pap', 'aorta', 'cava', 'pa', 'pv'];
// Cut faces of the heart wall: a 3D distance field to the wall surfaces (built once on the first cut) tells the cap how far
// each point is from the endocardium (inner lining, facing a chamber) or the epicardium (outer surface, with fat in the grooves).
// The cap shader turns that into a thin glistening endocardium, trabeculated inner muscle, mid-wall fibres running around the
// LV, and a band of yellow epicardial fat where the surface has fat. It undoes the beat's deformation so the bands stay put.
let distTex = null; const DLO = new THREE.Vector3(-6.4, -6.4, -6.4), DSZ = 12.8, DN = 96;
function distIn() {
  const P = [], F = [], O = [], cs = ['cRA', 'cRV', 'cLA', 'cLV'].map(k => U[k].value);
  for (const m of S.meshes) { const c = m.userData.cat; if (c !== 'wall' && c !== 'pap') continue;
    const g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal, aw = g.attributes.aw;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); let outer = 0, fat = 0;
      if (c === 'wall') { let best = 0, bd = 1e9; for (let k = 0; k < 4; k++) { const d = (x - cs[k].x) ** 2 + (y - cs[k].y) ** 2 + (z - cs[k].z) ** 2; if (d < bd) { bd = d; best = k; } }
        const cc = cs[best]; outer = nor.getX(i) * (x - cc.x) + nor.getY(i) * (y - cc.y) + nor.getZ(i) * (z - cc.z) > 0 ? 1 : 0;
        if (S.outer && pos.count >> 3 < S.outer.length) outer = S.outer[i >> 3] >> (i & 7) & 1; fat = outer ? aw.getZ(i) : 0; }
      P.push(x, y, z); F.push(fat); O.push(outer); } }
  return [P, F, O];
}
function buildDistTex() { distTex = makeField(...distIn()); }
// Plain loops over flat arrays and nothing from outside the function: it is 885,000 cells times 13 neighbors, twice, and the
// same text also runs in a worker (fieldLater), so the page does not freeze while it is worked out.
function fieldData(P, F, O, N, SZ, lx, ly, lz) {
  const N2 = N * N, N3 = N2 * N, vs = SZ / N, ids = new Int32Array(N3).fill(-1), dist = new Float32Array(N3).fill(1e9), nP = P.length / 3;
  for (let k = 0; k < nP; k++) { const x = P[3 * k], y = P[3 * k + 1], z = P[3 * k + 2], ix = Math.floor((x - lx) / vs), iy = Math.floor((y - ly) / vs), iz = Math.floor((z - lz) / vs);
    for (let dz = -1; dz <= 1; dz++) { const c = iz + dz; if (c < 0 || c >= N) continue; const ez = lz + (c + 0.5) * vs - z;
      for (let dy = -1; dy <= 1; dy++) { const b = iy + dy; if (b < 0 || b >= N) continue; const ey = ly + (b + 0.5) * vs - y;
        for (let dx = -1; dx <= 1; dx++) { const a = ix + dx; if (a < 0 || a >= N) continue; const ex = lx + (a + 0.5) * vs - x;
          const d = ex * ex + ey * ey + ez * ez, j = (c * N + b) * N + a; if (d < dist[j]) { dist[j] = d; ids[j] = k; } } } } }
  // two sweeps carrying the nearest surface point (a vector distance transform), limited to a band near the wall
  const NB = new Int8Array([-1,0,0, 0,-1,0, 0,0,-1, -1,-1,0, 1,-1,0, -1,0,-1, 1,0,-1, 0,-1,-1, 0,1,-1, -1,-1,-1, 1,-1,-1, -1,1,-1, 1,1,-1]), LIM = 1.1 * 1.1;
  const sweep = sgn => { const r0 = sgn > 0 ? 0 : N - 1, r1 = sgn > 0 ? N : -1;
    for (let z = r0; z !== r1; z += sgn) { const pz = lz + (z + 0.5) * vs;
      for (let y = r0; y !== r1; y += sgn) { const py = ly + (y + 0.5) * vs;
        for (let x = r0; x !== r1; x += sgn) { const j = (z * N + y) * N + x, px = lx + (x + 0.5) * vs; let bd = dist[j], bi = ids[j];
          for (let q = 0; q < 39; q += 3) { const X = x + NB[q] * sgn, Y = y + NB[q + 1] * sgn, Z = z + NB[q + 2] * sgn; if (X < 0 || Y < 0 || Z < 0 || X >= N || Y >= N || Z >= N) continue;
            const k = ids[(Z * N + Y) * N + X]; if (k < 0 || k === bi) continue;
            const ex = P[3 * k] - px, ey = P[3 * k + 1] - py, ez = P[3 * k + 2] - pz, d = ex * ex + ey * ey + ez * ez; if (d < bd && d < LIM) { bd = d; bi = k; } }
          dist[j] = bd; ids[j] = bi; } } } };
  sweep(1); sweep(-1);
  const data = new Uint8Array(N3 * 4);
  for (let j = 0; j < N3; j++) { const k = ids[j], d = k < 0 ? 1 : Math.min(1, Math.sqrt(dist[j]) / 0.9);
    data[4 * j] = d * 255; data[4 * j + 1] = k < 0 ? 0 : F[k] * 255; data[4 * j + 2] = k < 0 ? 0 : O[k] * 255; data[4 * j + 3] = 255; }
  // soften the inner/outer and fat flags between neighbouring cells, so the cut face has smooth bands and not little squares
  const src = new Uint8Array(data.length);
  for (const c of [1, 2]) for (const st of [4, 4 * N, 4 * N2]) for (let pass = 0; pass < 2; pass++) { src.set(data); for (let i = st + c, n = data.length - st; i < n; i += 4) data[i] = (src[i - st] + 2 * src[i] + src[i + st]) >> 2; }
  return data;
}
function fieldTex(data) { const N = DN;
  const t = new THREE.Data3DTexture(data, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
function makeField(P, F, O) { return fieldTex(fieldData(P, F, O, DN, DSZ, DLO.x, DLO.y, DLO.z)); }
// the same field worked out in a worker; done(null) where a worker cannot be started, and the caller then builds it the old way
function fieldLater(a, done) { let w = null, url = '';
  const end = d => { try { if (w) w.terminate(); if (url) URL.revokeObjectURL(url); } catch (e) {} const f = done; done = null; if (f) f(d); };
  try { url = URL.createObjectURL(new Blob(['onmessage = e => { const m = e.data, d = (' + fieldData.toString() + ')(m.P, m.F, m.O, m.N, m.S, m.x, m.y, m.z); postMessage(d, [d.buffer]); };'], {type:'text/javascript'}));
    w = new Worker(url); w.onmessage = e => end(e.data instanceof Uint8Array && e.data.length === DN * DN * DN * 4 ? e.data : null); w.onerror = () => end(null);
    const P = new Float64Array(a[0]), F = new Float64Array(a[1]), O = new Uint8Array(a[2]);
    w.postMessage({P, F, O, N:DN, S:DSZ, x:DLO.x, y:DLO.y, z:DLO.z}, [P.buffer, F.buffer, O.buffer]);
  } catch (e) { end(null); }
}
// vessels: distance to the nearest vessel surface, and whether it is an artery (thick pale wall) or a vein (thin wall)
let vesTex = null; const VES = new Set(['aorta', 'pa', 'pv', 'cava', 'cor', 'vein', 'patree', 'pvtree']), ART = new Set(['aorta', 'pa', 'cor', 'patree']);
function vesIn() { const P = [], F = [], O = [];
  for (const m of S.meshes) { const c = m.userData.cat; if (!VES.has(c)) continue; const pos = m.geometry.attributes.position;
    if (GREATS.includes(c)) continue; for (let i = 0; i < pos.count; i++) { P.push(pos.getX(i), pos.getY(i), pos.getZ(i)); F.push(ART.has(c) ? 1 : 0); O.push(1); } }     // the great vessels have a wall of their own
  return [P, F, O];
}
function buildVesTex() { vesTex = makeField(...vesIn()); }
// The cut muscle: fibers run around the ventricle in the middle of the wall (cut across, a fine grain of flecks) and climb steeply near
// both of its surfaces (cut along, streaks beside the edge). They are bundled in sheets with thin pale seams and dark clefts between
// them, and small vessels cross the wall. g: 0 = middle of the wall, 1 = near a surface
const CAPFRAG = INFARCT + TILT + `uniform vec4 uInf;
uniform vec3 uRtC,uRtN;
#ifdef R3D_NZ
float cn(vec3 p){ vec3 i=floor(p), f=p-i; return texture(r3dNz,(i+f*f*(3.0-2.0*f)+0.5)*0.03125).x; }
vec3 rnd3(vec3 c){ return texelFetch(r3dNz,ivec3(c)&31,0).yzw; }
#else
float ch(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
vec3 rnd3(vec3 c){ return vec3(ch(c),ch(c+17.13),ch(c+31.71)); }
float cn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
#endif
// a little bent and frayed
vec3 bend(vec3 p){ return p + 0.16*(vec3(cn(p*2.1), cn(p*2.1+9.0), cn(p*2.1+19.0)) - 0.5) + 0.03*(vec3(cn(p*9.0), cn(p*9.0+9.0), cn(p*9.0+19.0)) - 0.5); }
#define SEAM(x) (1.0-abs(2.0*(x)-1.0))
// u: a place among the fibers that climb, w: among those that run around (whole numbers of cells around, so no seam). fine: with the thinnest fibers
vec4 meat(vec3 u, vec3 w, vec3 q, float g, float fine){                           // x: light and dark of the fibers, y: seams, z: clefts, w: height
  float a = cn(u*13.0)*0.55 + cn(u*29.0)*0.45, b = cn(w*vec3(17.0,17.0,1.0))*0.5 + cn(w*vec3(37.0,37.0,2.0))*0.5, f = mix(b, a, 0.3+0.6*g), s2 = SEAM(cn(u*6.1+7.0)), cleft = smoothstep(0.88,0.98,s2);
  if(fine > 0.0) f = mix(f, 0.6*mix(cn(w*vec3(71.0,71.0,4.0)), cn(u*61.0), 0.3+0.6*g) + 0.4*cn(q*47.0), 0.42*fine);
  cleft *= 0.55*smoothstep(0.55,0.85,cn(q*3.1+4.0))*smoothstep(0.35,0.75,cn(q*11.0+1.0));
  return vec4(f, fine > 0.0 ? smoothstep(0.90,1.0,SEAM(cn(u*4.6)))*(0.3+0.7*cn(q*5.0)) : 0.0, cleft, f - cleft*0.8); }
// small vessels in the wall: a pale ring around a dark lumen
vec3 wallVessel(vec3 col, vec3 p, float px){ vec3 g = p*1.5, i = floor(g-0.5); for(int k=0;k<8;k++){ vec3 o = i+vec3(float(k&1), float((k>>1)&1), float((k>>2)&1)), h = rnd3(o); if(h.x > 0.42) continue;
    vec3 c = o+0.5+(rnd3(o+11.0)-0.5)*0.7, n = normalize(h-0.5+1e-3), d = g-c; float r = length(d-n*dot(d,n)*0.9)/1.5, R = 0.018+0.034*h.y*h.y, w = px+0.004;
    col = mix(col, vec3(0.47,0.21,0.16), 1.0-smoothstep(R*1.55, R*1.55+w, r)); col = mix(col, vec3(0.055,0.006,0.008), 1.0-smoothstep(R*0.85, R*0.85+w, r)); } return col; }
vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }
vec3 capColour(vec3 p, inout float rough, out vec3 hgt){           // p: the place in the resting shape
  vec4 dv = texture(uDist, (p - uDLo)/uDSz); float d = dv.r*0.9, fat = dv.g*0.2, outer = smoothstep(0.35,0.65,dv.b);     // fat: how thick it lies there, in cm
  float g = 1.0-smoothstep(0.12,0.42,d), px = length(fwidth(p));
  vec3 q = bend(p), ax = normalize(avc-apex), rel = q-apex, e1 = normalize(cross(ax, vec3(0.0,0.0,1.0))); float h = dot(rel,ax); vec3 rad = rel-ax*h; float r = length(rad)+1e-3;
  vec3 u = TILT*(q - ax*(h*0.86)), v = vec3(r*0.82+h*0.57, h*0.82-r*0.57, atan(dot(rad,cross(ax,e1)), dot(rad,e1))*5.0930);
  vec4 m = meat(u, v, q, g, 1.0-smoothstep(0.006,0.02,px)), mx = meat(u+dFdx(u), v+dFdx(v), q, g, 0.0), my = meat(u+dFdy(u), v+dFdy(v), q, g, 0.0);
  float fib = mix(0.5, m.x, 1.0-smoothstep(0.03,0.12,px));
  vec3 myo = mix(vec3(0.170,0.028,0.021), vec3(0.345,0.084,0.058), smoothstep(0.25,0.78,fib))*(0.86+0.28*cn(p*1.4));
  myo = mix(myo, vec3(0.190,0.034,0.040), 0.35*smoothstep(0.45,0.8,cn(p*0.9+6.0)));      // some regions darker and more purple
  myo = mix(myo, vec3(0.385,0.170,0.125), 0.34*m.y); myo *= 1.0-0.45*m.z;
  if(px < 0.05) myo = wallVessel(myo, p, px);
  // inner wall: darker toward the ridges, then a thin pale shiny lining
  float inner = 1.0-outer; myo *= 1.0-0.14*inner*(1.0-smoothstep(0.15,0.55,d));
  hgt = vec3(m.w, mx.w, my.w)*(1.0-smoothstep(0.02,0.08,px));      // a slope of its own for every point of the screen
  vec3 col = myo;
  // the root of the aorta is a pale elastic wall, not muscle
  { vec3 rp = p-uRtC; float rh = dot(rp,uRtN), rr = length(rp-uRtN*rh), rt = smoothstep(0.30,0.46,rh)*(1.0-smoothstep(1.75,2.0,rh))*(1.0-smoothstep(1.66,1.80,rr))*(1.0-smoothstep(0.17,0.24,d))*inner; col = mix(col, s2l(vec3(0.86,0.72,0.61))*(0.85+0.3*cn(p*9.0)), rt); }
  col = mix(col, s2l(vec3(0.80,0.50,0.48)), inner*(1.0-smoothstep(0.01,0.05,d))*0.5);
  // outer wall: yellow epicardial fat where the surface carries fat, then a thin shiny epicardium
  float fq = smoothstep(0.015,0.05,fat), fw = 0.01 + 1.55*fat*(0.8+0.4*cn(p*1.9)) + 0.05*fq*(cn(p*6.0)-0.5), fb = outer*fq*(1.0-smoothstep(fw-0.018, fw+0.018, d));
  vec3 fatc = mix(vec3(0.62,0.33,0.075), vec3(0.80,0.52,0.17), cn(p*7.0)*0.6 + cn(p*17.0)*0.4) * (1.0 - 0.45*smoothstep(0.88,1.0,1.0-abs(2.0*cn(p*5.0+2.0)-1.0)));
  col = mix(col, fatc, fb);
  col = mix(col, s2l(vec3(0.78,0.45,0.42)), outer*(1.0-smoothstep(0.01,0.04,d))*0.4);
  col = mix(infarct(col, p, uInf, cn(p*2.6)*0.65+cn(p*7.0)*0.35, fib), col, fb);
  rough = mix(0.5, 0.3, max(fb, inner*(1.0-smoothstep(0.02,0.08,d))));
  return col;
}
`;
// Cut faces of vessels and other open meshes: instead of stencil counting (which leaks streaks where a tube is open-ended),
// paint the inside (back faces) seen through the cut as if it were the cut surface, and put its depth on the cut plane.
const VESFRAG = HOLE + `
uniform highp sampler3D uVes; uniform vec3 uDLo; uniform float uDSz; uniform vec3 uCapCol; uniform float uIsVes; uniform vec4 uPlane; uniform mat4 uProj;
varying vec3 vW2, vOP; varying vec4 vAw;
float vh(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vnz(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(vh(i),vh(i+vec3(1,0,0)),f.x),mix(vh(i+vec3(0,1,0)),vh(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh(i+vec3(0,0,1)),vh(i+vec3(1,0,1)),f.x),mix(vh(i+vec3(0,1,1)),vh(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
function addBackCap(m) {
  const cat = m.userData.cat, isVes = VES.has(cat) && !!vesTex;
  const mat = new THREE.MeshBasicMaterial({side:THREE.BackSide, clippingPlanes:[clipPlane], polygonOffset:!GREATS.includes(cat), polygonOffsetFactor:-1, polygonOffsetUnits:-2});     // the great vessels stay behind the muscle's cut face, otherwise a thin pale line shows where a tube runs inside the muscle
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, {uVes:{value:vesTex}, uDLo:{value:DLO}, uDSz:{value:DSZ}, uCapCol:{value:new THREE.Color(CAP[cat])}, uIsVes:{value:isVes ? (GREATS.includes(cat) ? 2 : 1) : 0},
      uPlane:{value:new THREE.Vector4()}, uProj:{value:camera.projectionMatrix}});
    sh.uniforms.uPlane.value = capPlaneU;
    sh.vertexShader = DEFORM + 'varying vec3 vW2;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position);')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vW2 = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = VESFRAG + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (uIsVes > 0.5 && trimmed(vW2)) discard;
      vec3 rd = normalize(vW2 - cameraPosition); float t = (uPlane.w - dot(uPlane.xyz, cameraPosition)) / dot(uPlane.xyz, rd);
      vec3 w = cameraPosition + rd*t;
      vec3 col = pow(uCapCol, vec3(1.0)) * (0.88 + 0.24*vnz(w*6.0));
      if (uIsVes > 1.5) col = uCapCol*(0.86 + 0.28*vnz(w*14.0));       // aorta, lung vessels and great veins are real tubes: what is seen from behind is the inside of their wall
      else if (uIsVes > 0.5) {
        vec4 dv = texture(uVes, (w - uDLo)/uDSz); float d = dv.r*0.9; float art = step(0.5, dv.g);
        float thick = mix(0.07, 0.13, art);
        vec3 wallC = mix(vec3(0.42,0.20,0.27), vec3(0.80,0.58,0.53), art) * (0.9 + 0.2*vnz(w*14.0));
        float k = smoothstep(thick - 0.02, thick + 0.02, d);
        if (k > 0.5) discard;                                                                     // the lumen stays open: you look at the far wall, the cusps and the blood
        col = mix(wallC, wallC*0.72, smoothstep(0.55, 1.0, d/thick)*0.35);                      // the inner lining is a touch darker
                col = pow(col, vec3(2.2));
      } else col = pow(col, vec3(2.2));
      diffuseColor.rgb = col;`);
  };
  mat.customProgramCacheKey = () => 'bcap-' + (isVes ? 'v' : 'f');
  const b = new THREE.Mesh(m.geometry, mat); b.raycast = () => {}; b.renderOrder = (m.renderOrder || 0) + 0.01; b.frustumCulled = false;
  m.add(b); m.userData.bcap = b;
}
const capPlaneU = new THREE.Vector4();
let caps = [];
function buildCaps() {
  for (const o of caps) { capGroup.remove(o); o.geometry?.dispose?.(); }
  caps = [];
  for (const m of S.meshes) if (m.userData.stencil) { m.userData.stencil.forEach(s => m.remove(s)); m.userData.stencil = null; }
  for (const m of S.meshes) if (m.userData.bcap) { m.remove(m.userData.bcap); m.userData.bcap = null; }
  if (!S.cut.on || S.see) return;
  const groups = {};
  for (const m of S.meshes) if (m.visible && CAP[m.userData.cat] !== undefined && !m.material.transparent) {
    if (m.userData.cat === 'wall' || m.userData.cat === 'pap') (groups[m.userData.cat] ||= []).push(m);
    else addBackCap(m);
  }
  let order = 10;
  for (const [cat, list] of Object.entries(groups)) {
    for (const m of list) {
      const mk = (side, op) => { const mat = new THREE.MeshBasicMaterial({side, colorWrite:false, depthWrite:false, depthTest:false,
          stencilWrite:true, stencilFunc:THREE.AlwaysStencilFunc, stencilFail:op, stencilZFail:op, stencilZPass:op, clippingPlanes:[clipPlane]});
        mat.onBeforeCompile = m.material.onBeforeCompile; mat.customProgramCacheKey = () => 'st-' + m.userData.cat;
        // the stencil copy must deform exactly like the visible mesh
        mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = DEFORM + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position);'); };
        const s = new THREE.Mesh(m.geometry, mat); s.renderOrder = order; s.raycast = () => {}; return s; };
      const b = mk(THREE.BackSide, THREE.IncrementWrapStencilOp), f = mk(THREE.FrontSide, THREE.DecrementWrapStencilOp);
      m.add(b, f); m.userData.stencil = [b, f];
    }
    const cm = new THREE.MeshStandardMaterial({color:CAP[cat], roughness:0.7, metalness:0, stencilWrite:true, stencilRef:0,
      stencilFunc:THREE.NotEqualStencilFunc, stencilFail:THREE.ReplaceStencilOp, stencilZFail:THREE.ReplaceStencilOp, stencilZPass:THREE.ReplaceStencilOp,
      polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1});
    if ((cat === 'wall' || cat === 'pap') && distTex) {
      cm.color.setHex(0xffffff); cm.roughness = 0.42;
      cm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U, {uDist:{value:distTex}, uDLo:{value:DLO}, uDSz:{value:DSZ}});
        sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix*vec4(position,1.0)).xyz;');
        sh.fragmentShader = HEAD + 'varying vec3 vW;\nuniform highp sampler3D uDist; uniform vec3 uDLo; uniform float uDSz;\n' + DEFORM.replace('attribute vec4 aw; varying vec4 vAw; varying vec3 vOP;', 'vec4 aw = vec4(0.0);') + HOLE + CAPFRAG + sh.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 hp = vW, capH; for(int i=0;i<3;i++) hp = vW - (deform(hp) - hp); if(inHole(hp)) discard;   // back to the resting shape\n diffuseColor.rgb = capColour(hp, rough2, capH);')
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b,normal), r2 = cross(normal,a); float t = dot(a,r1); normal = normalize(abs(t)*normal - sign(t)*((capH.y-capH.x)*r1 + (capH.z-capH.x)*r2)*0.022); }')
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = rough2;')
          .replace('void main() {', 'void main() {\n float rough2 = 0.45;');
        S.plus?.(sh, 'cap');
      };
      cm.customProgramCacheKey = () => 'capwall' + (S.plus ? '+' : '');
    }
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), cm);
    cap.renderOrder = order + 0.5; cap.onAfterRender = r => r.clearStencil();
    capGroup.add(cap); caps.push(cap);
    for (const m of list) m.renderOrder = order + 0.6;
    order += 1;
  }
  placeCaps();
}
// fluid around the heart on the cut face: between the heart's outer surface and a thin tough pericardium, from the same
// distance field (the drawn sac itself, sliced open, only left loose shards)
let fluid = null;
function buildFluid() {
  if (!distTex) return; if (!fluid) {
    const m = new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.6, transparent:true, depthWrite:false, side:THREE.DoubleSide});
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, {uDist:{value:distTex}, uDLo:{value:DLO}, uDSz:{value:DSZ}});
      sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix*vec4(position,1.0)).xyz;');
      sh.fragmentShader = HEAD + 'varying vec3 vW;\nuniform highp sampler3D uDist; uniform vec3 uDLo; uniform float uDSz;\n' + DEFORM.replace('attribute vec4 aw; varying vec4 vAw; varying vec3 vOP;', 'vec4 aw = vec4(0.0);') + CAPFRAG + sh.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = vW; for(int i=0;i<3;i++) p = vW - (deform(p) - p); vec3 q = (p-uDLo)/uDSz; if (any(lessThan(q,vec3(0.0))) || any(greaterThan(q,vec3(1.0)))) discard; vec4 dv = texture(uDist, q); float d = dv.r*0.9, T = min(0.8, 0.12 + uEff*0.6);
        if (dv.b < 0.5 || d > T || uEff < 0.08) discard; float sac = smoothstep(T-0.11, T-0.07, d);
        diffuseColor.rgb = mix(mix(s2l(vec3(0.86,0.68,0.32)), s2l(vec3(0.33,0.035,0.05)), uEffB)*(0.8+0.3*cn(p*2.0)), s2l(vec3(0.93,0.87,0.72)), sac); diffuseColor.a = mix(0.9, 1.0, sac);`); };
    m.customProgramCacheKey = () => 'effusion'; fluid = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), m); fluid.renderOrder = 24; fluid.raycast = () => {}; scene.add(fluid); }
  fluid.visible = S.cut.on && !S.see;
}
function placeCaps() {
  if (fluid) { const o = clipPlane.projectPoint(new THREE.Vector3(), new THREE.Vector3()); fluid.position.copy(o); fluid.lookAt(o.clone().sub(clipPlane.normal)); }
  const p = clipPlane.coplanarPoint(new THREE.Vector3());
  capPlaneU.set(-clipPlane.normal.x, -clipPlane.normal.y, -clipPlane.normal.z, clipPlane.constant);
  for (const c of caps) { c.position.copy(p); c.lookAt(p.clone().sub(clipPlane.normal)); }
}

// ---------------------------------------------------------------- camera views
export const VIEWS = {
  front:{dir:[0,0.12,1], label:'Front'}, back:{dir:[0,0.1,-1], label:'Back'}, left:{dir:[1,0.1,0.1], label:'Left side'},
  right:{dir:[-1,0.1,0.1], label:'Right side'}, base:{dir:[-0.37,0.5,-0.78], label:'From above (base)'}, apex:{dir:[0.55,-0.6,0.55], label:'Apex'},
  below:{dir:[0.05,-1,0.25], label:'Underside'},
  peview:{dir:[0.05,0.45,1], label:'Pulmonary arteries', hidden:true},
};
let tween = null;
export function setView(name, now, dist) {
  const v = VIEWS[name]; if (!v) return;
  const d = new THREE.Vector3(...v.dir).normalize();
  flyTo(new THREE.Vector3(0, 0.9, 0), d, dist || defaultDist(), now);
}
export function defaultDist() { const a = camera.aspect; return a < 0.8 ? 27 + 10 * Math.max(0, a - 0.55) : 33; }
export function flyTo(target, dir, dist, now) {
  const toPos = target.clone().addScaledVector(dir.clone().normalize(), dist);
  if (Math.abs(dir.clone().normalize().y) > 0.97) toPos.z += 0.01;
  if (now) { camera.position.copy(toPos); controls.target.copy(target); controls.update(); return; }
  // swing round the heart on an arc: a straight line between two views can pass right through it
  const a = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)), b = new THREE.Spherical().setFromVector3(toPos.clone().sub(target));
  if (Math.sin(a.phi) < 0.06) a.theta = b.theta; if (Math.sin(b.phi) < 0.06) b.theta = a.theta;   // looking straight up or down: do not spin
  let dth = b.theta - a.theta; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
  const move = Math.abs(dth) + Math.abs(b.phi - a.phi) + Math.abs(Math.log(b.radius / a.radius)) + controls.target.distanceTo(target) / 12;
  if (move < 0.01) { tween = null; return; }
  tween = {t:0, a, b, dth, t0:controls.target.clone(), t1:target.clone(), dur:Math.min(1.5, 0.6 + 0.3 * move)};
}
// a hand on the model always wins over a camera move that is still running
export function aimLight(target) { dirL.position.copy(camera.position).add(new THREE.Vector3(6, 12, 4)); dirL.target.position.copy(target); dirL.target.updateMatrixWorld(); }
export function stopFly() { tween = null; }
export const flying = () => !!tween;
let held = false;
function watchHand() { controls.addEventListener('start', () => { held = true; tween = null; }); controls.addEventListener('end', () => { held = false; }); }
export function tick(dt) {
  easeShift(dt);
  if (tween) {
    tween.t = Math.min(1, tween.t + Math.min(dt, 0.1) / tween.dur); const u = tween.t, e = u * u * u * (u * (6 * u - 15) + 10), {a, b} = tween;
    const s = new THREE.Spherical(a.radius * Math.pow(b.radius / a.radius, e), a.phi + (b.phi - a.phi) * e, a.theta + tween.dth * e);
    controls.target.lerpVectors(tween.t0, tween.t1, e); camera.position.setFromSpherical(s).add(controls.target);
    if (u >= 1) tween = null; skip3D = false;
  }
  if (held) skip3D = false;   // every frame while the model is being moved
  controls.update();
  dirL.position.copy(camera.position).add(new THREE.Vector3(6, 12, 4)); dirL.target.position.copy(controls.target);
  if (skip3D) { skip3D = false; return; }
  inside(); renderer.render(scene, camera);
}
// While the heart is whole and solid nothing of its inside can be seen. Its ridges, papillary muscles and inflow valves (a third of all triangles) then wait on a camera layer that nothing draws.
const INSIDE = /^(TRAB|PECT|FMA72(60|61|62|66|34|35)$|FMA9352)/; let inner = null, wallOf = null, shutWas = false;
function inside() {
  if (!inner) { if (!S.meshes.length) return; inner = S.meshes.filter(m => INSIDE.test(m.userData.id || '')); wallOf = S.meshes.find(m => m.userData.cat === 'wall'); }
  const m = wallOf?.material, shut = !!m && wallOf.visible && !m.transparent && m.opacity === 1 && clipPlane.constant === FAR; if (shut === shutWas) return;
  shutWas = shut; for (const o of inner) o.layers.set(shut ? 30 : 0);
}
// when the device is struggling the 3D view is drawn every other frame, so the monitor traces can sweep every frame
let skip3D = false; export function skipNextRender() { skip3D = true; }

// ---------------------------------------------------------------- picking
const ray = new THREE.Raycaster();
const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
export function pickAt(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), camera);
  if (S.cut.on) ray.params.Mesh = {};
  const cands = []; root.traverse(o => { if (o.isMesh && o.userData.name && shown(o) && !(S.see && o.userData.cat === 'wall') && o.userData.cat !== 'peri') cands.push(o); });
  const hits = ray.intersectObjects(cands.filter(o => !(S.see && ['aorta','cava','pa','pv'].includes(o.userData.cat))), false)
    .filter(h => !S.cut.on || clipPlane.distanceToPoint(h.point) >= -0.02);
  const h = hits[0]; if (h && h.object.userData.cat === 'wall') { const v = H3.near(h.point, cands.filter(o => o.userData.cat === 'cor' || o.userData.cat === 'vein'), Math.min(0.25, h.distance * Math.tan(camera.fov * Math.PI / 360) * 16 / r.height)); if (v) h.object = v; }      // 8 pixels beside a coronary vessel
  return h || null;
}
export function project(v) {
  const p = v.clone().project(camera), r = renderer.domElement;
  return {x:(p.x + 1) / 2 * r.clientWidth, y:(1 - p.y) / 2 * r.clientHeight, behind:p.z > 1};
}
export function chamberAt(point) {
  // nearest-centre chamber name for a point on the wall
  let best = 0, bd = 1e9; ['cRA','cRV','cLA','cLV'].forEach((k, i) => { const d = point.distanceTo(U[k].value); if (d < bd) { bd = d; best = i; } });
  return best;
}
