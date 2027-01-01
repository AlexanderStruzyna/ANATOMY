// Core viewer: loads the BodyParts3D meshes, materials, layers, picking, camera views, X-ray and cutaway.
// Designed to extend to other body systems later: each part has a system category (c) and layers are data driven.
import {fitDist, upright, wholeBody} from '../fitview.js?v=1';
import * as THREE from './three.module.min.js';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE, {kick: () => { S.dirty = true; }}); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=1223';
import {WIN, setWindow as winSet, openWindow, inWindow} from './opening.js?v=1223';
export {THREE};

export const LAYERS = [
  {id:'skin', name:'Skin', on:false, op:0.32},
  {id:'muscle', name:'Muscles', on:true, op:1},
  {id:'connective', name:'Tendons, ligaments and fascia', on:true, op:1},
  {id:'cartilage', name:'Cartilage and discs', on:true, op:1},
  {id:'bone', name:'Bones', on:true, op:1},
  {id:'lig', name:'Joint ligaments and capsules (drawn)', on:true, op:1},
  {id:'nerve', name:'Nerves (drawn)', on:true, op:1},
  {id:'artery', name:'Arteries (drawn)', on:true, op:1},
  {id:'vein', name:'Veins (drawn)', on:false, op:1},
  {id:'bursa', name:'Bursae and fat pads (drawn)', on:true, op:1},
  {id:'organ', name:'Eyes, ears, glands and sinuses', on:true, op:1},
  {id:'fx', name:'Injury markers and hardware', on:true, op:1},
];
export const S = {parts:[], byId:{}, meshes:[], layer:{}, hidden:new Set(), iso:null, xray:false, picked:null,
  clip:{on:false, axis:'x', pos:0}, listeners:{}, dirty:true, pre:[]};
for (const l of LAYERS) S.layer[l.id] = {on:l.on, op:l.op};

export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
export const redraw = () => { S.dirty = true; };

const COL = {bone:0xe6dcc4, muscle:0x9e372e, connective:0xe4ddcf, cartilage:0xd9e3e2, skin:0xd9a68c, organ:0xf2efe8, lig:0xeae4d4};

let renderer, scene, camera, controls, clipPlane, xrayBone, xraySoft, xrayHw, fxGroup, light;
export const get = () => ({renderer, scene, camera, controls, fxGroup});

/* Bone. aCap marks the faces of a break: 1 hard outer bone, 2 the spongy bone and marrow inside, -1 the line of the break on the surface (uCrack: how dark). uCut opens a long bone lengthwise toward the eye
   between two places (x, y as parts of its length; w = on); aCut holds the middle of the bone at each point and its place along the bone. */
export const BONECAP = `
vec3 capCol(vec3 p, float k) {
  float px = length(fwidth(p)), f = sin(p.x * 2.1 + 1.3 * sin(p.y * 1.7)) * sin(p.y * 1.9 + 1.1 * sin(p.z * 2.3));      // f: patches of redder and yellower marrow
  p += 0.13 * vec3(sin(p.y * 3.1 + 1.7 * sin(p.z * 2.3)), sin(p.z * 2.9 + 1.3 * sin(p.x * 3.7)), sin(p.x * 3.3 + 1.9 * sin(p.y * 2.1)));
  vec3 a = p * 22.0, b = p.yzx * 35.0 + 2.1;                    // two nets of thin bone struts, a coarse and a fine one, with marrow in the gaps
  float s = max(1.0 - smoothstep(0.2, 0.6, abs(dot(sin(a), cos(a.yzx)))), 0.7 - 0.7 * smoothstep(0.12, 0.5, abs(dot(sin(b), cos(b.yzx)))));
  vec3 c = p.zxy * 14.0 + 0.7; float far = 0.34 + 0.26 * (1.0 - smoothstep(0.2, 0.8, abs(dot(sin(c), cos(c.yzx)))));
  s = mix(mix(0.45, far, 1.0 - smoothstep(0.10, 0.22, px)), s, 1.0 - smoothstep(0.03, 0.10, px));          // a pixel wider than the struts would flicker: seen from farther away a coarser net takes over
  vec3 soft = mix(mix(vec3(0.34, 0.045, 0.03), vec3(0.50, 0.21, 0.09), 0.4 + 0.35 * f), vec3(0.80, 0.60, 0.42), 0.8 * s);
  return mix(vec3(0.86, 0.77, 0.60) * (0.97 + 0.03 * f), soft, k);
}
`;
export function boneMat() {
  const m = new THREE.MeshStandardMaterial({color:COL.bone, roughness:0.62, metalness:0, side:THREE.DoubleSide});
  m.userData.cut = {value:new THREE.Vector4(0, 1, 0, 0)}; m.userData.cutAx = {value:new THREE.Vector3(0, -1, 0)}; m.userData.cutK = {value:0}; m.userData.crack = {value:1}; m.userData.pl = {value:new THREE.Vector4(0, 0, 1, 1e4)}; m.userData.sw = {value:new THREE.Vector4(0, 1, 0, 1e4)};
  m.onBeforeCompile = sh => {
    sh.uniforms.uCut = m.userData.cut; sh.uniforms.uCutAx = m.userData.cutAx; sh.uniforms.uCutK = m.userData.cutK; sh.uniforms.uCrack = m.userData.crack; sh.uniforms.uPl = m.userData.pl; sh.uniforms.uSw = m.userData.sw;
    sh.vertexShader = 'attribute float aCap; attribute vec4 aCut; varying float vCap; varying vec4 vCut; varying vec3 vBP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCap = aCap; vCut = aCut; vBP = position;');
    sh.fragmentShader = 'varying float vCap; varying vec4 vCut; varying vec3 vBP; uniform vec4 uCut; uniform vec3 uCutAx; uniform float uCutK; uniform float uCrack; uniform vec4 uPl; uniform vec4 uSw;\n' + BONECAP + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
       if (dot(vBP, uPl.xyz) > uPl.w && dot(vBP, uSw.xyz) < uSw.w) discard;   // cut flat (bonecut.js, cutFlat)
       if (uCut.w > 0.5) {
         vec3 e = cameraPosition - vCut.xyz; e = normalize(e - uCutAx * dot(e, uCutAx));
         float off = 4.5 * (1.0 - uCutK * smoothstep(uCut.x - uCut.z, uCut.x, vCut.w) * (1.0 - smoothstep(uCut.y, uCut.y + uCut.z, vCut.w)));
         if (dot(vBP - vCut.xyz, e) > off) discard;
       }
       if (vCap > 0.5) diffuseColor.rgb = capCol(vBP, smoothstep(1.35, 1.65, vCap));
       else { if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.58,0.24,0.19); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.21,0.025,0.02), 0.9 * uCrack * smoothstep(0.25, 0.9, -vCap)); }`);
  };
  m.customProgramCacheKey = () => 'bone2';
  return m;
}
export const RIM = {value:0.55};
const TENCOL = {value:new THREE.Color(0xe6e1d3)};   // glistening white-cream of tendon and aponeurosis
const SHOW = {value:new THREE.Vector2(1, 1)};         // are the muscles and the tendons switched on
function muscleMat(axis, hue) {
  const c = new THREE.Color(COL.muscle); c.offsetHSL(hue, 0, hue * 0.6);
  const m = new THREE.MeshStandardMaterial({color:c, roughness:0.48, metalness:0, side:THREE.DoubleSide});
  const a = new THREE.Vector3(1, 0, 0); if (Math.abs(axis.x) > 0.8) a.set(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(axis, a).normalize(), v = new THREE.Vector3().crossVectors(axis, u).normalize();
  m.userData.u = u; m.userData.v = v;
  m.onBeforeCompile = sh => {
    sh.uniforms.uU = {value:u, r3dOwn:true}; sh.uniforms.uV = {value:v, r3dOwn:true}; sh.uniforms.uShow = SHOW;      // r3dOwn: not used in the real3d.js look, so muscles can be drawn together
    sh.vertexShader = 'attribute float aT; varying float vT; varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vT = aT;');
    sh.fragmentShader = 'varying vec3 vOP; varying float vT; uniform vec3 uU; uniform vec3 uV; uniform vec2 uShow;\nfloat sNoise(float x) { float i = floor(x), f = fract(x); return mix(fract(sin(i * 12.9898) * 43758.5453), fract(sin((i + 1.0) * 12.9898) * 43758.5453), f * f * (3.0 - 2.0 * f)); }\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
#ifdef R3D_TONE
       float q1 = vR3dP.x, q2 = vR3dP.z;                 // across the fibers, from real3d.js
       float qs = q1 + q2*0.7, tk = smoothstep(0.3, 0.6, vT + 0.2*sNoise(qs*4.0) + 0.14*sNoise(qs*13.0 + 5.0) - 0.17);      // strands of red run out into the white
#else
       float q1 = dot(vOP,uU), q2 = dot(vOP,uV), tk = smoothstep(0.3, 0.6, vT);
#endif
       if (uShow.x < 0.5) {                                // muscles hidden: the tendon ends in strands of uneven length, all of it tendon
         float sa = q1 + q2*0.7, sb = q1*0.6 - q2;        // smooth from strand to strand, so that every strand ends in a point
         if (vT < 0.32 + 0.22*sNoise(sb*1.6 + 5.0) + 0.16*sNoise(sa*5.0) + 0.08*sNoise(sa*16.0 + 9.0)) discard; tk = 1.0;
       }
       if (tk > 0.5 && uShow.y < 0.5) discard;
#ifdef R3D_TONE
 #define R3D_SOFT tk   // real3d.js draws the fibers; on tendon they are finer and paler
       diffuseColor.rgb = mix(diffuseColor.rgb, uTenCol, tk);
#else
       float a1 = q1*9.0, a2 = q2*9.0;
       float st = 0.5+0.5*sin(a1+1.7*sin(a2*0.37))*sin(a2*1.13+0.8*sin(a1*0.41));
       diffuseColor.rgb *= 0.86 + 0.2*st*(1.0-tk);
       diffuseColor.rgb = mix(diffuseColor.rgb, uTenCol * (0.93 + 0.1*sin(q1*30.0)), tk);
#endif
       if(!gl_FrontFacing) diffuseColor.rgb *= 0.55;`).replace('#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
       float rimK = 1.0 - abs(dot(normal, normalize(vViewPosition)));
       diffuseColor.rgb *= 1.0 - uRim * smoothstep(0.55, 0.98, rimK);`);
    sh.fragmentShader = 'uniform float uRim; uniform vec3 uTenCol;\n' + sh.fragmentShader;
    sh.uniforms.uRim = RIM; sh.uniforms.uTenCol = TENCOL;
    openWindow(sh);
  };
  m.customProgramCacheKey = () => 'muscle';
  return m;
}
function plainMat(c, rough = 0.4, soft = false) {
  const m = new THREE.MeshStandardMaterial({color:c, roughness:rough, metalness:0, side:THREE.DoubleSide});
  if (soft) { m.onBeforeCompile = sh => openWindow(sh, true, 'true', true); m.customProgramCacheKey = () => 'soft'; }   // fascia and tendon sheets: cut open together with the muscles
  return m;
}
// smooth noise for skin and eyes
const NOISE = `float nH(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float nS(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(nH(i), nH(i + vec3(1,0,0)), f.x), mix(nH(i + vec3(0,1,0)), nH(i + vec3(1,1,0)), f.x), f.y), mix(mix(nH(i + vec3(0,0,1)), nH(i + vec3(1,0,1)), f.x), mix(nH(i + vec3(0,1,1)), nH(i + vec3(1,1,1)), f.x), f.y), f.z); }\n`;
export const WAIST = {value:96};   // how high the shorts reach: just below the navel
/** Skin: slightly uneven color, brows, lips and closely cut hair, and neutral shorts, as patients of every sex use this body. aCloth: 1 on the trunk and legs, 0 on the arms beside them. */
function skinMat() {
  const m = plainMat(COL.skin, 0.55);
  m.onBeforeCompile = sh => {
    openWindow(sh, false, 'uWinArm > 0.5 || vCl > 0.5');   // cut open together with the muscles: the fat under it is yellow
    // around the opening the skin counts as a little nearer than it is, so that no muscle, nerve or vessel just under it shows through (but not the skin behind the lids: the eye lies in front of it)
    sh.vertexShader = 'uniform vec4 uWinS;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      if (uWinS.w > 0.5) { float D = length(mvPosition.xyz), eye = smoothstep(1.4, 1.6, length(aAt - vec3(aAt.x < 0.0 ? -2.88 : 2.75, 152.73, 15.89))); vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1.0 - 1.4 * eye * smoothstep(0.0, 0.35, dot(normalize(normalMatrix * normal), -mvPosition.xyz / D)) / max(D, 4.0)), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }`);
    sh.vertexShader = 'attribute float aCloth; attribute float ao; attribute vec3 aAt; varying float vCl; varying float vAo; varying vec3 vSP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCl = aCloth; vSP = aAt; vAo = ao; transformed += normal * 0.32 * aCloth * smoothstep(61.0, 62.5, aAt.y) * (1.0 - smoothstep(uWaist - 1.1, uWaist + 0.4, aAt.y));'); sh.uniforms.uWaist = WAIST; sh.vertexShader = 'uniform float uWaist;\n' + sh.vertexShader;
    sh.fragmentShader = 'uniform float uWaist; uniform float uWinArm; varying float vCl; varying float vAo; varying vec3 vSP;\n' + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      #define R3D_NOT shorts > 0.5
      float shorts = step(0.5, vCl) * step(61.6, vSP.y) * step(vSP.y, uWaist), hair = 0.0, rgh = 0.0;
      if (shorts > 0.5) { float th = 0.9 + 0.1 * sin(vSP.y * 41.0) * sin((vSP.x + vSP.z) * 41.0), fold = 0.9 + 0.1 * sin(vSP.x * 1.3 + 2.0 * sin(vSP.y * 0.35) + vSP.z * 0.8) * sin(vSP.y * 0.9 + vSP.x * 0.3), hem = max(step(uWaist - 2.6, vSP.y), step(vSP.y, 62.9)); diffuseColor.rgb = mix(vec3(0.030, 0.038, 0.054), vec3(0.055, 0.064, 0.082), hem) * th * fold; }
      else {
        float pxs = length(fwidth(vSP)), fine = 1.0 - smoothstep(0.06, 0.2, pxs), n1 = nS(vSP * 0.35), n2 = nS(vSP * 1.7 + 9.0), n3 = nS(vSP * 11.0);
        diffuseColor.rgb *= mix(vec3(1.03, 0.97, 0.95), vec3(0.98, 1.02, 1.03), n1) * (0.965 + 0.07 * n2) * (1.0 + fine * (n3 - 0.5) * 0.10); rgh = 0.12 * (n2 - 0.5);
        float ax = abs(vSP.x);
        #ifndef R3D_MAP   // real3d.js and head3d.js have real lips, brows and hair
        if (vSP.y > 143.0) {
          float up = step(147.24, vSP.y), dl = vSP.y - 147.24, lip = (1.0 - smoothstep(0.82, 1.0, length(vec2(ax / 2.45, dl / mix(0.98, 0.62 - 0.12 * exp(-ax * ax * 9.0), up))))) * step(15.5, vSP.z); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.52, 0.20, 0.17), vec3(0.42, 0.15, 0.13), up), 0.5 * lip);
          float br = (1.0 - smoothstep(0.55, 1.0, abs(vSP.y - 154.55 - 0.28 * sin((ax - 1.2) * 0.85)) / 0.42)) * smoothstep(1.1, 1.7, ax) * (1.0 - smoothstep(4.0, 5.0, ax)) * step(13.0, vSP.z);
          float ph = atan(ax, vSP.z - 8.0), line = mix(159.3, 149.6, smoothstep(0.55, 1.35, ph)); line = mix(line, 151.4, smoothstep(1.35, 1.75, ph)); line = mix(line, 145.6, smoothstep(1.85, 2.45, ph)) + 0.5 * (n2 - 0.5); hair = smoothstep(line - 0.5, line + 0.6, vSP.y) * (1.0 - max(smoothstep(0.0, 0.25, ax - 5.9 - (vSP.y - 148.5) * 0.28) * smoothstep(7.2, 7.7, vSP.z) * (1.0 - smoothstep(11.0, 11.5, vSP.z)), 1.0 - smoothstep(0.85, 1.1, length(vec2((vSP.z - 9.4) / 1.6, (vSP.y - 150.9) / 2.7)))));   // the hairline: forehead, temple, above the ear, nape; the ear itself is bare
          float st = 0.55 + 0.45 * nS(vec3(vSP.x * 9.0, vSP.y * 2.2, vSP.z * 5.0)), cover = max(hair * 0.93, br * 0.75 * st); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.036, 0.022, 0.015) * (0.6 + 0.8 * st), cover); }
        #endif
      }
      diffuseColor.rgb *= mix(vec3(0.42, 0.24, 0.20), vec3(1.0), smoothstep(0.0, 0.9, vAo));`)   // ao: creases are darker and warmer
      .replace('#include <roughnessmap_fragment>', 'if (uWinS.w > 0.5) diffuseColor.rgb = winSkin(diffuseColor.rgb, winW);\n#include <roughnessmap_fragment>\n roughnessFactor = shorts > 0.5 ? 0.95 : mix(clamp(roughnessFactor + rgh, 0.0, 1.0), 0.85, hair);');
  };
  m.userData.open = sh => { openWindow(sh, false); sh.vertexShader = 'uniform vec4 uWinS;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
    if (uWinS.w > 0.5) { vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1.0 - 1.4 / max(length(mvPosition.xyz), 4.0)), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }`); };   // for the hair of ../head3d.js, which lies on this skin
  m.customProgramCacheKey = () => 'skin'; return m;
}
/** Wet eyes with an iris and a pupil. The direction from the middle of each eye is kept per point. */
function eyeMat(geo) {
  const a = geo.attributes.position.array, d = new Float32Array(a.length), box = [new THREE.Box3(), new THREE.Box3()], v = new THREE.Vector3(); for (let i = 0; i < a.length; i += 3) box[a[i] < 0 ? 0 : 1].expandByPoint(v.fromArray(a, i));
  const c = box.map(b => b.getCenter(new THREE.Vector3())); for (let i = 0; i < a.length; i += 3) v.fromArray(a, i).sub(c[a[i] < 0 ? 0 : 1]).normalize().toArray(d, i); geo.setAttribute('aEye', new THREE.BufferAttribute(d, 3));
  const m = plainMat(0xf2efe8, 0.12);
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec3 aEye; varying vec3 vEye; varying vec3 vEN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEye = aEye; vEN = normalMatrix * aEye;');
    sh.fragmentShader = 'varying vec3 vEye; varying vec3 vEN;\n' + NOISE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 ee = normalize(vEye), eg = normalize(vec3(ee.x, ee.y - 0.085 * ee.z, ee.z + 0.085 * ee.y)); float an = acos(clamp(eg.z, -1.0, 1.0)), w = atan(eg.y, eg.x), ir = 1.0 - smoothstep(0.455, 0.485, an), pu = 1.0 - smoothstep(0.155, 0.175, an);
      diffuseColor.rgb = mix(vec3(0.80, 0.76, 0.71), vec3(0.72, 0.42, 0.36), 0.35 * smoothstep(0.5, 1.1, an) * nS(ee * 14.0));
      vec3 iris = mix(vec3(0.10, 0.045, 0.02), vec3(0.24, 0.12, 0.05), 0.5 * nS(vec3(w * 14.0, an * 3.0, 1.0)) + 0.5 * smoothstep(0.42, 0.2, an)) * (1.0 - 0.75 * smoothstep(0.38, 0.47, an)); diffuseColor.rgb = mix(diffuseColor.rgb, iris, ir); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.004), pu); diffuseColor.rgb *= 1.0 - 0.75 * smoothstep(0.08, 0.40, ee.y);`)   // the upper lid shades the eye
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vEN);');
  };
  m.customProgramCacheKey = () => 'eye'; return m;
}
function xrayMat(strength, tint) {
  return new THREE.ShaderMaterial({
    uniforms:{uS:{value:strength}, uC:{value:new THREE.Color(tint)}},
    vertexShader:`#include <common>\n#include <clipping_planes_pars_vertex>\nattribute float aCap; varying float vCap; varying vec3 vN; varying vec3 vV;
      void main(){ vCap = aCap; vec4 mvPosition = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
    fragmentShader:`#include <common>\n#include <clipping_planes_pars_fragment>\nuniform float uS; uniform vec3 uC; varying float vCap; varying vec3 vN; varying vec3 vV;
      void main(){ if (vCap > 0.5) discard;\n#include <clipping_planes_fragment>\n float f = 1.0-abs(dot(normalize(vN),normalize(vV)));
      float i = uS*(0.16+0.84*pow(f,1.6)); gl_FragColor = vec4(uC*i,1.0); }`,
    transparent:true, depthWrite:false, depthTest:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, clipping:true});
}

export function principal(pos) {
  // PCA of a Float32Array of xyz; returns {c, axis, len}
  const n = pos.length / 3, c = new THREE.Vector3();
  for (let i = 0; i < n; i++) { c.x += pos[i*3]; c.y += pos[i*3+1]; c.z += pos[i*3+2]; }
  c.divideScalar(n);
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;
  for (let i = 0; i < n; i++) { const x=pos[i*3]-c.x, y=pos[i*3+1]-c.y, z=pos[i*3+2]-c.z; xx+=x*x; xy+=x*y; xz+=x*z; yy+=y*y; yz+=y*z; zz+=z*z; }
  let v = new THREE.Vector3(0.3, 1, 0.2).normalize();
  for (let k = 0; k < 40; k++) { v = new THREE.Vector3(xx*v.x+xy*v.y+xz*v.z, xy*v.x+yy*v.y+yz*v.z, xz*v.x+yz*v.y+zz*v.z).normalize(); }
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) { const d = (pos[i*3]-c.x)*v.x + (pos[i*3+1]-c.y)*v.y + (pos[i*3+2]-c.z)*v.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  return {c, axis:v, lo, hi, len:hi - lo};
}

/** The skin at the full detail of the original scan, as one closed surface with smooth hips under the shorts (tools/skin/bones.mjs). One part, laid out as in the other packs, with the baked shade of the creases (ao).
    Ears, hair, brows, lashes and nails come from ../head3d.js. */
const SKIN = {v:65000, t:129990, lo:[-32.9912, -1.3518, -4.4984], hi:[32.8657, 164.168, 23.9327]};
async function fineSkin() {
  const m = SKIN, buf = await (await import('./meshpack.js?v=1223')).unpackMesh('skin.mpk?v=2'), q = new Uint16Array(buf, 0, m.v * 3), pos = new Float32Array(m.v * 3), ao = Float32Array.from(new Uint8Array(buf, m.v * 6 + m.t * 6, m.v), v => v / 255);
  for (let i = 0; i < pos.length; i++) { const h = i % 3; pos[i] = m.lo[h] + q[i] * (m.hi[h] - m.lo[h]) / 65535; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(m.v * 6, m.v * 6 + m.t * 6)), 1)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
export async function load(onProgress) {
  const fine = fineSkin().catch(e => { console.warn('fine skin', e); return null; });
  const meta = await (await fetch('meta.json?v=1223')).json();
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=1223')).unpackMesh('body.mpk?v=3', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('body.bin?v=25'); if (!res.ok) res = null; } catch (e) { res = null; }
    if (!res) {   // packed copy (gzip + base64) for hosts that cannot serve .bin files
      onProgress(0.2);
      const b64 = (await import('./body.js?v=32')).default; onProgress(0.6);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      res = new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')));
    }
    const total = +res.headers.get('content-length') || 8606916;
    if (res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(1, got / total)); }
      buf = new Uint8Array(got); let o = 0; for (const ch of chunks) { buf.set(ch, o); o += ch.length; }
      buf = buf.buffer;
    } else buf = await res.arrayBuffer();
  }
  let off = 0;
  for (const p of meta) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6;
    const idx = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    const pos = new Float32Array(p.v * 3), s = [0,1,2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) {
      const x = p.lo[0] + q[i*3] * s[0], y = p.lo[1] + q[i*3+1] * s[1], z = p.lo[2] + q[i*3+2] * s[2];
      pos[i*3] = x * 0.1; pos[i*3+1] = z * 0.1; pos[i*3+2] = -y * 0.1;   // mm -> cm, z-up -> y-up, anterior = +z
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const part = {id:p.id, name:p.n, c:p.c, geo:g, box:g.boundingBox.clone()};
    part.center = part.box.getCenter(new THREE.Vector3());
    const ln = p.n.toLowerCase();
    part.side = /\bright\b/.test(ln) ? 'R' : /\bleft\b/.test(ln) ? 'L' : 'M';
    part.base = ln.replace(/\b(right|left)\b ?/g, '').replace(/\s+/g, ' ').trim();
    S.parts.push(part); S.byId[p.id] = part;
  }
  const sk = S.parts.find(p => p.c === 'skin'), fg = sk && await fine; if (fg) { sk.geo.dispose(); sk.geo = fg; sk.box = fg.boundingBox.clone(); sk.center = sk.box.getCenter(new THREE.Vector3()); S.fine = true; }   // the coarse skin of the pack stays when the fine one does not load
  // tendon portions of each muscle (precomputed per vertex: thin parts near the muscle ends)
  try {
    const {default:b64, FLAT} = await import('./tendon.js?v=1223');
    const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const w = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    let o = 0;
    for (const part of S.parts) { if (part.c !== 'muscle') continue; const n = part.geo.attributes.position.count, a = new Float32Array(n); let t = 0;
      for (let i = 0; i < n; i++) { a[i] = w[o + i] / 255; if (a[i] > 0.5) t++; } o += n;
      part.geo.setAttribute('aT', new THREE.BufferAttribute(a, 1)); part.ten = t > 8 && !FLAT.has(part.id); }
  } catch (e) { console.warn('tendon data', e); }
  for (const part of S.parts) if (part.c === 'muscle' && !part.geo.attributes.aT) part.geo.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(part.geo.attributes.position.count), 1));
}

export function build(canvas) {
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); import('./perf.js?v=1223').then(m => m.tune(renderer, () => { S.dirty = true; })).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e1217);
  camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  controls = new OrbitControls(camera, canvas);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:redraw, cut:h => cutAway(h)};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.minDistance = 2.5; controls.maxDistance = 600;
  controls.zoomToCursor = true; controls.screenSpacePanning = true; controls.enablePan = true; controls.panSpeed = 1.1;   // zoom toward the pointer; right-drag or two fingers to move
  controls.addEventListener('change', redraw);
  scene.add(new THREE.HemisphereLight(0xf4f1ec, 0x3a2b28, 0.85));
  light = new THREE.DirectionalLight(0xffffff, 1.6); light.position.set(60, 120, 160); scene.add(light);
  const rim = new THREE.DirectionalLight(0x9fc6ff, 0.55); rim.position.set(-120, 60, -140); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe2cc, 0.35); fill.position.set(-80, -40, 120); scene.add(fill);
  camera.add(new THREE.PointLight(0xffffff, 0.25, 0, 0)); scene.add(camera);
  clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  xrayBone = xrayMat(0.62, 0xdfe9f2); xraySoft = xrayMat(0.07, 0xb9c8d6); xrayHw = xrayMat(1.6, 0xffffff);
  fxGroup = new THREE.Group(); fxGroup.name = 'fx'; scene.add(fxGroup);

  for (const p of S.parts) {
    let mat;
    if (p.c === 'bone') mat = boneMat();
    else if (p.c === 'muscle') {
      const pc = principal(p.geo.attributes.position.array);
      mat = muscleMat(pc.axis, ((p.id.charCodeAt(5) * 37 + p.id.length * 13) % 21 - 10) / 600);
    } else if (p.c === 'skin') mat = skinMat();
    else if (p.c === 'cartilage') mat = plainMat(COL.cartilage, 0.28);
    else if (p.base === 'eyeball') mat = eyeMat(p.geo);
    else if (p.c === 'organ') mat = plainMat(COL.organ, 0.2);
    else mat = plainMat(COL.connective, 0.32, true);
    mat.userData.base = mat.color.clone();
    const m = new THREE.Mesh(p.geo, mat);
    m.userData.part = p; p.mesh = m; p.mat = mat;
    if (p.c === 'skin') m.renderOrder = 10;
    scene.add(m); S.meshes.push(m);
  }
  setMuscleColors(S.mcol);
  applyLayers();
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);
  view('front', true);
  picking(canvas);
  const tick = () => {
    requestAnimationFrame(tick);
    if (tween) stepTween();
    controls.update();
    if (S.dirty) { S.dirty = false; for (const f of S.pre) f(camera); renderer.render(scene, camera); }
  };
  tick();
}

function resize() {
  if (!renderer) return;   // the side panel can ask before the model is there
  const el = renderer.domElement.parentElement, w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 42 : 32;
  camera.updateProjectionMatrix(); redraw();
}
export const resizeNow = resize;

// ---------- visibility, layers, materials ----------
export function setMatOpacity(mat, op) {
  mat.opacity = op; const tr = op < 0.999; mat.transparent = tr; mat.depthWrite = !tr || op > 0.6; mat.needsUpdate = true;
}
export function applyLayers() {
  for (const m of S.meshes) {
    const p = m.userData.part; let L = S.layer[p.c] || {on:true, op:1};
    if (p.c === 'muscle') { const Lm = S.layer.muscle, Lt = S.layer.connective;
      SHOW.value.set(Lm.on ? 1 : 0, Lt.on ? 1 : 0);
      L = Lm.on ? Lm : {on:Lt.on && !!p.ten, op:Lt.op}; }
    let vis = L.on && !S.hidden.has(p.id) && (!S.iso || S.iso.has(p.id));
    if (S.cover && p.base === 'eyeball') vis = true; else if (p.forceHide || S.cover && p.c !== 'skin' && !S.bare?.has(p)) vis = false;   // under whole skin only the eyes are seen, and what comes out of a wound (bare)
    m.visible = vis;
    if (S.xray) {
      m.material = p.c === 'bone' ? xrayBone : (p.c === 'skin' ? xraySoft : xraySoft);
      if (p.c !== 'bone' && p.c !== 'skin' && !p.hl) m.visible = vis && p.c !== 'connective';
      if (p.hl && p.c !== 'bone') { m.material = p.xrHl ||= xrayMat(0.5, 0xff6a5a); }
    } else {
      m.material = p.mat;
      const op = Math.min(L.op, p.opOverride ?? 1);
      setMatOpacity(p.mat, op);
    }
  }
  const sk = S.meshes.find(m => m.userData.part.c === 'skin'), see = !!sk && sk.visible && !S.xray && sk.material.transparent;   // see-through skin: only its nearest side is drawn, not the far side and the other leg behind it
  if (see && !S.nearSkin) { const m = skinMat(); m.colorWrite = false; m.transparent = true; S.nearSkin = new THREE.Mesh(sk.geometry, m); S.nearSkin.renderOrder = 9.9; S.nearSkin.name = 'nearest skin'; S.nearSkin.raycast = () => {}; scene.add(S.nearSkin); }
  if (S.nearSkin) S.nearSkin.visible = see;
  fxGroup.traverse(o => {
    if (!o.isMesh) return;
    if (S.cover && /^(lig|nerve|artery|vein|vessel|muscle|bursa|organ|cartilage|bone|connective)$/.test(o.userData.layer)) { o.visible = false; return; }   // under solid skin nothing drawn may poke through
    if (S.thin && (o.userData.layer === 'bursa' || o.userData.layer === 'organ') || S.quiet && o.userData.layer === 'bursa' && o.userData.amb) { o.visible = false; return; }   // quiet: the bursae say nothing about this case
    if (o.userData.face) { if (S.xray) o.visible = false; return; }   // bonecut.js shows and hides these itself
    const L = S.layer[o.userData.layer || 'fx'];
    o.visible = !!(L && L.on) && !o.userData.off && !o.userData.out;
    const bs = o.userData.bones; if (bs && o.visible && (S.iso ? !bs.some(id => S.iso.has(id)) : bs.every(id => S.hidden.has(id)) || (S.way && o.userData.amb && !o.userData.hi && bs.filter(id => S.way.has(id)).length > bs.length * S.way.min))) o.visible = false;
    if (WIN.on && !S.xray && o.visible && /muscle|bursa/.test(o.userData.layer) && inOpening(o)) o.visible = false;
    if (o.userData.mat) {
      if (S.xray) o.material = o.userData.hw ? xrayHw : o.userData.layer === 'bone' ? xrayBone : /muscle|cartilage|bursa|organ/.test(o.userData.layer) ? xraySoft : (o.userData.xr ||= xrayMat(o.userData.layer === 'lig' ? 0.18 : 0.35, o.userData.layer === 'lig' ? 0xcfe0ea : 0xff8f7a));
      else { o.material = o.userData.mat; setMatOpacity(o.material, Math.min(L ? L.op : 1, o.userData.op ?? 1, S.thin && /^(lig|nerve|artery|vein)$/.test(o.userData.layer) ? S.thin : 1)); }
    }
  });
  emit('layers');
  scene.background.set(S.xray ? 0x020304 : 0x0e1217);
  renderer.toneMapping = S.xray ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  redraw();
}
export function setXray(v) { S.xray = v; applyLayers(); emit('xray', v); }
export function setClip(on, axis, pos) {
  Object.assign(S.clip, {on, axis: axis ?? S.clip.axis, pos: pos ?? S.clip.pos});
  const n = {x:[-1,0,0], z:[0,0,-1], y:[0,-1,0]}[S.clip.axis];
  clipPlane.normal.set(...n);
  const b = bodyBox(), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
  const k = S.clip.axis, span = sz[k] / 2;
  // keeps points where p[k] < centre + pos*span
  clipPlane.constant = c[k] + S.clip.pos * span;
  renderer.clippingPlanes = on ? [clipPlane] : [];
  redraw();
}
let _bb;
export function bodyBox() {
  if (_bb) return _bb;
  _bb = new THREE.Box3();
  for (const p of S.parts) if (p.c !== 'skin') _bb.union(p.box);
  return _bb;
}

/** Opens the muscles over an injury (opening.js) or closes them again: setWindow({c, a, l, w, z, blood}) or setWindow(null). */
export function setWindow(o) { if (o) o.skin = !S.cover && S.layer.skin.on && S.layer.skin.op > 0.9; winSet(o); redraw(); }
const cutAway = h => WIN.on && /muscle|connective/.test(h.object.userData.part?.c || '') && inWindow(h.point, camera);
/** Drawn muscles (struct.js) have no opening of their own: those that reach into it are left out. */
function inOpening(o) { const w = WIN.U, g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const d = g.boundingSphere.center.clone().sub(w.uWinC.value), y = Math.abs(d.dot(w.uWinA.value)), x = Math.sqrt(Math.max(0, d.lengthSq() - y * y)), r = g.boundingSphere.radius * 0.7, s = w.uWinS.value; return x < s.y + r && y < s.x + r; }

// ---------- name lookup ----------
const SIDEW = {R:'right', L:'left'};
export function find(base, side = 'R', opts = {}) {
  // base: plain name without side (e.g. 'femur', 'supraspinatus', 'third lumbar vertebra'). Returns matching parts.
  const b = base.toLowerCase();
  const exact = S.parts.filter(p => p.base === b && (p.side === side || p.side === 'M'));
  if (exact.length && !opts.loose) return exact;
  return S.parts.filter(p => (p.side === side || p.side === 'M') && (opts.re ? new RegExp(b).test(p.base) : p.base.includes(b)));
}
export const find1 = (base, side) => find(base, side)[0];

// landmark: point on/in part using fractions of the bbox of a y-slice (anatomical axes: med 0=lateral..1=medial, up, ant)
export function landmark(base, side, spec) {
  const p = typeof base === 'string' ? find1(base, side) : base;
  if (!p) return new THREE.Vector3();
  const pos = p.geo.userData.base || p.geo.attributes.position.array;
  const [y0, y1] = spec.sl || [0, 1], bb = p.box, H = bb.max.y - bb.min.y;
  const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9);
  const ya = bb.min.y + y0 * H, yb = bb.min.y + y1 * H;
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i+1]; if (y < ya || y > yb) continue; lo.min(new THREE.Vector3(pos[i], y, pos[i+2])); hi.max(new THREE.Vector3(pos[i], y, pos[i+2])); }
  const [fm, fy, fa] = spec.f;
  const sgn = (p.side === 'L') ? 1 : -1;          // lateral is -x on the right side, +x on the left
  const fx = sgn < 0 ? fm : 1 - fm;                // fraction along +x
  const pt = new THREE.Vector3(lo.x + fx * (hi.x - lo.x), lo.y + fy * (hi.y - lo.y), lo.z + fa * (hi.z - lo.z));
  if (spec.snap) {
    let best = 1e18, bi = 0;
    for (let i = 0; i < pos.length; i += 3) { const d = (pos[i]-pt.x)**2 + (pos[i+1]-pt.y)**2 + (pos[i+2]-pt.z)**2; if (d < best) { best = d; bi = i; } }
    pt.set(pos[bi], pos[bi+1], pos[bi+2]);
  }
  if (spec.o) pt.add(new THREE.Vector3(sgn * spec.o[0], spec.o[1], spec.o[2]));
  return pt;
}

// ---------- camera ----------
let tween = null;
export function flyTo(target, dist, dir, instant) {
  const d = (dir || new THREE.Vector3(0, 0.08, 1)).clone().normalize();
  const to = {t:target.clone(), p:target.clone().add(d.multiplyScalar(dist))};
  if (instant) { controls.target.copy(to.t); camera.position.copy(to.p); controls.update(); redraw(); return; }
  tween = {t0:performance.now(), ft:controls.target.clone(), fp:camera.position.clone(), to};
}
function stepTween() {
  const k = Math.min(1, (performance.now() - tween.t0) / 650), e = k < 0.5 ? 2*k*k : 1 - (-2*k + 2)**2 / 2;
  controls.target.lerpVectors(tween.ft, tween.to.t, e); camera.position.lerpVectors(tween.fp, tween.to.p, e);
  redraw(); if (k >= 1) tween = null;
}
export const DIRS = {front:[0,0.06,1], back:[0,0.06,-1], right:[-1,0.06,0], left:[1,0.06,0], top:[0,1,0.02], below:[0,-1,0.02]};
let curRegion = null;
export function view(dir, instant) {
  const r = curRegion || REGIONS.whole;
  const v = dir.isVector3 ? dir : new THREE.Vector3(...DIRS[dir]);
  // an upright screen: the whole body from top to bottom, any other region as close as its width allows (../fitview.js)
  if (r === REGIONS.whole && (camera.aspect < 1 || Math.abs(v.y) < v.length() * 0.8)) { const w = wholeBody(v.toArray(), camera.fov, camera.aspect); return flyTo(new THREE.Vector3(...w.t), w.d, v, instant); }
  flyTo(r.t(), r.box ? fitDist(r.box[0], r.box[1], v.toArray(), camera.fov, camera.aspect, 0.93) : upright(r.d, camera, r.w), v, instant);
}
const LM = (b, s, f, sl) => () => landmark(b, s, {f, sl});
export const REGIONS = {
  whole:{n:'Whole body', t:() => new THREE.Vector3(0, 86, 0), d:300},
  head:{n:'Skull and face', t:LM('frontal bone','M',[0.5,0.2,0.3]), d:77},
  cspine:{n:'Neck (cervical spine)', t:LM('fourth cervical vertebra','M',[0.5,0.5,0.5]), d:69},
  chest:{n:'Chest and ribs', t:LM('body of sternum','M',[0.5,0.5,0.0]), d:133},
  tlspine:{n:'Thoracolumbar spine', t:LM('first lumbar vertebra','M',[0.5,0.5,0.5]), d:121, w:0.7},
  pelvis:{n:'Pelvis and hips', t:LM('sacrum','M',[0.5,0.4,1]), d:133},
  shoulder:{n:'Shoulder', t:LM('humerus','R',[0.5,0.5,0.5],[0.9,1]), d:69},
  arm:{n:'Upper arm', t:LM('humerus','R',[0.5,0.5,0.5],[0.3,0.7]), d:89, w:0.55},
  elbow:{n:'Elbow', t:LM('humerus','R',[0.5,0.5,0.5],[0,0.06]), d:57},
  forearm:{n:'Forearm', t:LM('radius','R',[0.5,0.5,0.5],[0.3,0.7]), d:82, w:0.55},
  wrist:{n:'Wrist', t:LM('capitate','R',[0.5,0.5,0.5]), d:40},
  hand:{n:'Hand and fingers', t:LM('third metacarpal bone','R',[0.5,0.2,0.5]), d:51},
  hip:{n:'Hip', t:LM('femur','R',[0.5,0.5,0.5],[0.85,1]), d:73},
  thigh:{n:'Thigh', t:LM('femur','R',[0.5,0.5,0.5],[0.3,0.7]), d:121, w:0.55},
  knee:{n:'Knee', t:LM('femur','R',[0.5,0.5,0.5],[0,0.04]), d:62},
  leg:{n:'Lower leg', t:LM('tibia','R',[0.5,0.5,0.5],[0.3,0.7]), d:111, w:0.5},
  ankle:{n:'Ankle', t:LM('talus','R',[0.5,0.5,0.5]), d:48},
  foot:{n:'Foot and toes', t:LM('second metatarsal bone','R',[0.5,0.5,0.5]), d:57},
};
// centre the camera on a point (the injury itself) at a given distance
export function focusAt(p, d, dir) { curRegion = {t:() => p.clone(), d}; view(dir || 'front'); }
export function focus(key, side = 'R', dir, zoom = 1) {
  const r = REGIONS[key] || REGIONS.whole;
  curRegion = {t:() => { const v = r.t(); if (side === 'L' && Math.abs(v.x) > 2) v.x = -v.x; return v; }, d:r.d * zoom};
  view(dir || 'front');
}

// ---------- picking ----------
// move mode: one finger or the left mouse button slides the view instead of turning it
export function setMoveMode(on) {
  S.moveMode = on;
  controls.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; controls.mouseButtons.RIGHT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
  controls.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
}
function picking(canvas) {
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  // double-click or double-tap: centre the view on that spot and move in closer
  const hitAt = e => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hs = ray.intersectObjects(S.meshes.filter(m => m.visible && (m.userData.part.c !== 'skin' || m.material.opacity > 0.5)), false).filter(h => (!S.clip.on || clipPlane.distanceToPoint(h.point) >= -0.01) && !cutAway(h)); return hs[0]; };
  const centre = e => { const h = hitAt(e); if (!h) return; const d = camera.position.distanceTo(controls.target); flyTo(h.point, Math.max(controls.minDistance * 2, d * 0.6), camera.position.clone().sub(controls.target)); };
  canvas.addEventListener('dblclick', centre);
  let lastTap = null;
  canvas.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; const n = performance.now();
    if (lastTap && n - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { centre(e); lastTap = null; } else lastTap = {t:n, x:e.clientX, y:e.clientY}; });
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY, t:performance.now()}; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 600) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const cand = S.meshes.filter(m => m.visible && (S.xray ? m.userData.part.c === 'bone' : (m.material.opacity > 0.2 || m.userData.part.c !== 'skin')));
    const fxc = []; fxGroup.traverse(o => { if (o.isMesh && o.visible && o.userData.pick) fxc.push(o); });
    const hits = ray.intersectObjects([...cand, ...fxc], false).filter(h => (!S.clip.on || clipPlane.distanceToPoint(h.point) >= -0.01) && !cutAway(h));
    let h = hits[0];
    if (h && h.object.userData.part && h.object.userData.part.c === 'skin' && h.object.material.opacity < 0.5 && hits[1]) h = hits[1];
    pick(h ? h.object : null);
  });
}
const HL = new THREE.Color(0x1fb6d6);
export function pick(obj) {
  if (S.picked && S.picked.material && S.picked.material.emissive) S.picked.material.emissive.setHex(0);
  S.picked = obj;
  if (obj && obj.material && obj.material.emissive) obj.material.emissive.copy(HL).multiplyScalar(0.35);
  glowHit(obj, obj?.userData.part?.c === 'skin');
  emit('pick', obj); redraw();
}
export function hidePart(id) { S.hidden.add(id); if (S.picked && S.picked.userData.part?.id === id) pick(null); applyLayers(); }
// ---------- pull apart ----------
// Bones spread out from the centre of what is shown, so every joint opens by the same proportion.
// Each soft part rides with the bone it lies on and also slides straight out from it; parts are ranked
// from deepest to most superficial around each bone so the layers peel apart evenly, scaled to the region's size.
const EXF = {muscle:1, connective:0.85, cartilage:0.5, organ:0.5};
const BONE_SPREAD = 0.3;
let exPrep = null;
function prepExplode() {
  const V3 = THREE.Vector3;
  const bones = S.parts.filter(p => p.c === 'bone').map(b => { const sz = b.box.getSize(new V3()); const ax = sz.x > sz.y && sz.x > sz.z ? new V3(1, 0, 0) : sz.z > sz.y ? new V3(0, 0, 1) : new V3(0, 1, 0); return {b, ax, h:Math.max(sz.x, sz.y, sz.z) / 2}; });
  exPrep = new Map(); const groups = new Map();
  for (const p of S.parts) { if (!EXF[p.c]) continue; let best = null, bd = 1e9, bdir = null;
    for (const B of bones) { const d = p.center.clone().sub(B.b.center); const along = Math.max(-B.h, Math.min(B.h, d.dot(B.ax))); d.addScaledVector(B.ax, -along); const L = d.length(); if (L < bd) { bd = L; best = B; bdir = d; } }
    if (!best) continue;
    if (bdir.lengthSq() < 1e-4) bdir.copy(p.center).sub(bodyBox().getCenter(new V3())).setY(0);
    if (bdir.lengthSq() < 1e-4) bdir.set(0, 0, 1);
    const sz = p.box.getSize(new V3()), size = Math.max(sz.x, sz.y, sz.z);
    const e = {dir:bdir.normalize(), depth:bd, bone:best.b, scale:Math.max(2.5, Math.min(16, Math.max(best.h, size / 2) * 0.8)), rank:0.6};
    exPrep.set(p.id, e); if (!groups.has(best.b)) groups.set(best.b, []); groups.get(best.b).push(e); }
  for (const g of groups.values()) { if (g.length < 2) continue; g.sort((x, y) => x.depth - y.depth); g.forEach((e, i) => e.rank = i / (g.length - 1)); }
}
// centre of what is currently shown (whole body, a zone or the isolated injured area)
function exAnchor() {
  const bb = new THREE.Box3();
  for (const p of S.parts) if (p.c !== 'skin' && !S.hidden.has(p.id) && (!S.iso || S.iso.has(p.id)) && !p.forceHide) bb.union(p.box);
  return bb.isEmpty() ? bodyBox().getCenter(new THREE.Vector3()) : bb.getCenter(new THREE.Vector3());
}
export function boneShift(part, k = S.explode || 0, out = new THREE.Vector3()) {
  if (!k || !part || !S.exAnc) return out.set(0, 0, 0);
  return out.copy(part.center).sub(S.exAnc).multiplyScalar(k * BONE_SPREAD);
}
export function setExplode(k) {
  const k0 = S.explode || 0; S.explode = k; if (k && !exPrep) prepExplode();
  if (!k0 || !S.exAnc) S.exAnc = exAnchor();
  const anc = S.exAnc, shift = new Map();
  // spread in the plane you are looking at, so the layers visibly separate from any angle
  const vd = new THREE.Vector3().subVectors(controls.target, camera.position).normalize(), tmp = new THREE.Vector3();
  // zoom out as things spread so everything stays in view
  { const off = new THREE.Vector3().subVectors(camera.position, controls.target); off.multiplyScalar((1 + 0.45 * k) / (1 + 0.45 * k0)); camera.position.copy(controls.target).add(off); }
  for (const p of S.parts) if (p.c === 'bone') shift.set(p, k ? p.center.clone().sub(anc).multiplyScalar(k * BONE_SPREAD) : null);
  for (const m of S.meshes) { const p = m.userData.part;
    if (!k) { m.position.set(0, 0, 0); continue; }
    if (p.c === 'bone') { m.position.copy(shift.get(p)); continue; }
    const e = exPrep.get(p.id); if (!e) { m.position.set(0, 0, 0); continue; }
    tmp.copy(e.dir).addScaledVector(vd, -0.8 * e.dir.dot(vd));
    if (tmp.length() < 0.4) { const r = p.center.clone().sub(anc); r.addScaledVector(vd, -r.dot(vd)); if (r.lengthSq() > 1e-4) tmp.addScaledVector(r.normalize(), 0.6); }
    tmp.normalize();
    m.position.copy(shift.get(e.bone)).addScaledVector(tmp, k * EXF[p.c] * e.scale * (0.35 + 0.9 * e.rank)); }
  // hardware and other loose 3D extras ride with the nearest bone
  fxGroup.children.forEach(o => { if (!o.userData.hw && o.userData.hw !== false) return; const prev = o.userData.exOff || new THREE.Vector3();
    let nb = o.userData.exBone; if (!nb) { const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).sub(prev); let bd = 1e9; for (const p of S.parts) if (p.c === 'bone') { const d = p.box.distanceToPoint(c); if (d < bd) { bd = d; nb = p; } } o.userData.exBone = nb; }
    const now = nb && k ? shift.get(nb).clone() : new THREE.Vector3(); o.position.sub(prev).add(now); o.userData.exOff = now; });
  if (S.layer.skin && k > 0.02 && S.layer.skin.on) { S.layer.skin.on = false; applyLayers(); }
  emit('explode', k); redraw();
}
export const target = () => controls.target.clone();
const reExplode = () => { if (S.explode) { S.exAnc = null; setExplode(S.explode); } };
export function isolate(ids) { S.iso = ids ? new Set(ids) : null; applyLayers(); reExplode(); }
export function showAll() { S.hidden.clear(); S.iso = null; S.zone = null; applyLayers(); reExplode(); }

// ---------- muscle colour modes ----------
export const MGROUPS = [
  ['Face and jaw', 0xe7a33e, /(frontalis|occipitalis|temporoparietalis|orbicularis|nasalis|procerus|zygomaticus|levator labii|levator anguli|depressor|risorius|mentalis|buccinator|corrugator|masseter|temporalis|pterygoid)/],
  ['Neck', 0x5fb3a1, /(platysma|sternocleidomastoid|scalen|hyoid|digastric|sternothyroid|longus colli|longus capitis|rectus capitis|obliquus capitis|splenius|semispinalis c|longissimus c|iliocostalis cervicis|spinalis cervicis|cervical rotator|levator scapulae)/],
  ['Hand', 0xd979c4, /(of hand|(flexor|abductor) pollicis brevis|opponens pollicis|adductor pollicis|palmar interosse|dorsal interosse.*hand|lumbrical.*hand|palmaris brevis)/],
  ['Foot', 0x9b7be0, /(of foot|hallucis brevis|abductor hallucis|adductor hallucis|digitorum brevis|flexor accessorius|quadratus plantae)/],
  ['Shoulder and rotator cuff', 0xe0603a, /(deltoid|supraspinatus|infraspinatus|teres|subscapularis|coracobrachialis)/],
  ['Chest', 0xc23b5a, /(pectoralis|subclavius|serratus anterior|intercostal|transversus thoracis|levator costarum)/],
  ['Upper back', 0x3f8fd8, /(trapezius|latissimus|rhomboid|serratus posterior)/],
  ['Spine (deep back)', 0x2f5fb0, /(iliocostalis|longissimus|spinalis|multifidus|rotator|semispinalis|interspinal|intertransvers)/],
  ['Abdomen and core', 0xe3c44a, /(rectus abdominis|oblique|transversus abdominis|pyramidalis|quadratus lumborum|diaphragm|cremaster)/],
  ['Pelvic floor', 0x8c6d5a, /(coccygeus|iliococcygeus|pubococcygeus|puborectalis|sphincter|levator ani|perine)/],
  ['Arm flexors (biceps)', 0xf08a5d, /(biceps brachii|brachialis)/],
  ['Arm extensors (triceps)', 0x4fb0e0, /(triceps|anconeus)/],
  ['Forearm flexors', 0xd65b78, /(flexor carpi|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|palmaris longus|pronator)/],
  ['Forearm extensors', 0x47c08a, /(extensor carpi|extensor digitorum$|extensor digiti minimi|extensor indicis|extensor pollicis|abductor pollicis longus|brachioradialis|supinator)/],
  ['Hip and gluteal', 0xb0559e, /(gluteus|piriformis|gemellus|obturator|quadratus femoris|tensor fasciae latae|iliacus|psoas)/],
  ['Quadriceps', 0xe85c40, /(rectus femoris|vastus|articularis genus|sartorius)/],
  ['Adductors', 0x6c9ee8, /(adductor (longus|brevis|magnus|minimus)|gracilis|pectineus)/],
  ['Hamstrings', 0x3fb6b0, /(biceps femoris|semitendinosus|semimembranosus)/],
  ['Calf', 0xd18a3c, /(gastrocnemius|soleus|plantaris|popliteus|tibialis posterior|flexor digitorum longus|flexor hallucis longus)/],
  ['Front of shin', 0x7fbf4a, /(tibialis anterior|extensor digitorum longus|extensor hallucis longus|fibularis tertius)/],
  ['Outer leg (fibularis)', 0xc9a227, /(fibularis (longus|brevis))/],
];
export function groupOf(p) { for (let i = 0; i < MGROUPS.length; i++) if (MGROUPS[i][2].test(p.base)) return i; return -1; }
const mbase = p => p.base.replace(/^(.* (part|head|belly) of) /, '');
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
S.mcol = 'natural';
export function setMuscleColors(mode) {
  S.mcol = mode;
  const names = [...new Set(S.parts.filter(p => p.c === 'muscle').map(mbase))].sort();
  const idx = new Map(names.map((n, i) => [n, i]));
  for (const p of S.parts) {
    if (p.c !== 'muscle') continue;
    const c = new THREE.Color(), h = hash(p.base), j = idx.get(mbase(p));
    if (mode === 'distinct') {
      c.setHSL((j * 0.618034) % 1, 0.5 + ((h >>> 4) % 5) * 0.06, 0.44 + ((h >>> 9) % 5) * 0.035);
      if (mbase(p) !== p.base) c.offsetHSL(0, 0, ((h >>> 13) % 3 - 1) * 0.06);   // heads/parts of one muscle: same hue, different shade
    } else if (mode === 'group') {
      const g = groupOf(p);
      if (g < 0) c.setHex(0x9a8f88); else c.setHex(MGROUPS[g][1]);
      c.offsetHSL(0, 0, ((h % 7) - 3) * 0.018);
    } else {
      c.setHex(COL.muscle); c.offsetHSL(((h % 21) - 10) / 2000, ((h >>> 5) % 9 - 4) * 0.014, ((h >>> 10) % 11 - 5) * 0.009);   // fresh muscle: one deep red, a little lighter or darker from belly to belly
    }
    p.mat.userData.base = c;
    if (!p.hl) p.mat.color.copy(c);
  }
  redraw();
}

// ---------- body-part zones ----------
export const ZONES = [
  {k:'head', n:'Head and face', subs:[['skull', 'Skull'], ['face', 'Face and jaw']]},
  {k:'neck', n:'Neck', subs:[['neck', 'Neck']]},
  {k:'trunk', n:'Trunk', subs:[['chest', 'Chest'], ['abdomen', 'Abdomen'], ['back', 'Back'], ['pelvis', 'Pelvis']]},
  {k:'armR', n:'Right upper limb', side:'R', subs:[['shoulder', 'Shoulder'], ['arm', 'Upper arm'], ['forearm', 'Forearm'], ['hand', 'Hand']]},
  {k:'armL', n:'Left upper limb', side:'L', subs:[['shoulder', 'Shoulder'], ['arm', 'Upper arm'], ['forearm', 'Forearm'], ['hand', 'Hand']]},
  {k:'legR', n:'Right lower limb', side:'R', subs:[['hip', 'Hip and buttock'], ['thigh', 'Thigh'], ['leg', 'Lower leg'], ['foot', 'Foot']]},
  {k:'legL', n:'Left lower limb', side:'L', subs:[['hip', 'Hip and buttock'], ['thigh', 'Thigh'], ['leg', 'Lower leg'], ['foot', 'Foot']]},
];
// keys: 'head' (whole zone) or 'armR:hand' (one sub-part) -> list of zone tags like 'hand.R'
export function zoneTags(key) {
  const [zk, sk] = key.split(':'); const z = ZONES.find(x => x.k === zk); if (!z) return [];
  return z.subs.filter(s => !sk || s[0] === sk).map(s => s[0] + (z.side ? '.' + z.side : ''));
}
export function zoneLabel(key) {
  const [zk, sk] = key.split(':'); const z = ZONES.find(x => x.k === zk); if (!z) return '';
  const s = sk && z.subs.find(x => x[0] === sk); return s ? `${s[1]} (${z.n.toLowerCase()})` : z.n;
}
S.zoneMap = null; S.zone = null;
export async function loadZones() { try { S.zoneMap = await (await fetch('zones.json?v=1223')).json(); } catch (e) { S.zoneMap = {}; } }
export function showZone(key, dir) {
  S.zone = key || null;
  if (!key) { S.iso = null; applyLayers(); reExplode(); curRegion = null; view(dir || 'front'); emit('zone', null); return; }
  const tags = new Set(zoneTags(key)); const ids = [];
  for (const p of S.parts) { const zs = S.zoneMap?.[p.id]; if (zs && zs.some(t => tags.has(t))) ids.push(p.id); }
  S.iso = new Set(ids); applyLayers(); reExplode();
  const box = new THREE.Box3(); for (const id of ids) box.union(S.byId[id].box);
  if (!box.isEmpty()) {
    const c = box.getCenter(new THREE.Vector3()), r = box.getBoundingSphere(new THREE.Sphere()).radius;
    const d = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.0;
    curRegion = {t:() => c.clone(), d, box:camera.aspect < 1 ? [box.min.toArray(), box.max.toArray()] : null};
    const zk = key.split(':')[0];
    view(dir || (zk === 'armR' || zk === 'legR' ? 'front' : 'front'));
  }
  emit('zone', key);
}

// ---------- skin tone ----------
export const SKIN_TONES = [['Very light', 0xf1d3bf], ['Light', 0xe0b393], ['Medium', 0xc68e6b], ['Tan', 0xa26a48], ['Brown', 0x7a4a31], ['Deep brown', 0x4f3022]];
export function setSkinTone(hex) {
  const p = S.parts.find(q => q.c === 'skin'); if (!p) return;
  p.mat.color.setHex(hex); p.mat.userData.base = p.mat.color.clone(); S.skin = hex; redraw();
}
