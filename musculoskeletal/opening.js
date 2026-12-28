// The opening in the muscles through which a deep bone is seen, like the window of a dissection, and the colors of cut tissue.
// It always faces the camera: inside an oval around the injury everything soft between the eye and the bone is left out, a little wider at
// the surface than in the depth, so every layer shows its own cut edge. Drawn nerves and vessels stay, because they are what the bone can hurt.
//   setWindow({c, a, l, w, z, blood}) or setWindow(null)   c center, a long axis of the oval, l and w half length and half width in cm,
//                                                          z how far in front of the middle of the bone the bed of muscle ends, blood 0..1,
//                                                          arm: the injury is in an arm (else the arms hanging in front of the hip keep their skin), skin: the skin is on,
//                                                          dir: a direction, for a wound that stays in its place instead of turning with the eye, rag: how ragged the edge is (1), raw: 1 a fresh wound with blood and bruising around it, 2 a pressure injury, 3 flesh-eating infection, 4 a clean surgical cut,
//                                                          keep: only skin and fascia are cut, the muscles under them swell out through the cut, far: nothing further out than this is cut (the other leg),
//                                                          nv: false leaves out the drawn nerves, vessels and ligaments in front of the bone as well, pl: {n, d} a flat cut (bonecut.js): nothing drawn in front of it is shown
//   openWindow(shader)   gives a material the opening (called from its onBeforeCompile);  onlyInside(material)   while the skin is on, only what lies in the opening is drawn;  inWindow(point, camera)   is this point cut away?
import * as THREE from './three.module.min.js';

const U = {uWinC:{value:new THREE.Vector3()}, uWinA:{value:new THREE.Vector3(0, 1, 0)}, uWinS:{value:new THREE.Vector4(6, 4, 0.05, 0)}, uWinZ:{value:new THREE.Vector2(-0.4, 0)}, uWinArm:{value:0}, uWinSkin:{value:0}, uWinDir:{value:new THREE.Vector4(0, 0, 1, 0)}, uWinRag:{value:1}, uWinRaw:{value:0}, uWinNV:{value:0}, uWinKeep:{value:0}, uWinFar:{value:1e3}, uWinPl:{value:new THREE.Vector4(0, 0, 1, 1e4)}};
export const WIN = {on:false, U};
const FLARE = 0.05;

export function setWindow(o) {
  WIN.on = !!o; U.uWinS.value.w = o ? 1 : 0; if (!o) return;
  U.uWinC.value.copy(o.c); U.uWinA.value.copy(o.a || new THREE.Vector3(0, 1, 0)).normalize(); U.uWinS.value.set(o.l, o.w, o.flare ?? FLARE, 1); U.uWinZ.value.set(o.z ?? -0.4, o.blood || 0); U.uWinArm.value = o.arm ? 1 : 0; U.uWinSkin.value = o.skin ? 1 : 0;
  if (o.dir) U.uWinDir.value.set(o.dir.x, o.dir.y, o.dir.z, 1); else U.uWinDir.value.w = 0; U.uWinRag.value = o.rag ?? 1; U.uWinRaw.value = o.raw || 0; U.uWinKeep.value = o.keep ? 1 : 0; U.uWinFar.value = o.far ?? 1e3; U.uWinNV.value = o.nv === false ? 1 : 0; if (o.pl) U.uWinPl.value.set(o.pl.n.x, o.pl.n.y, o.pl.n.z, o.pl.d); else U.uWinPl.value.set(0, 0, 1, 1e4);
}

const HEAD = `
varying vec3 vWinP; uniform vec3 uWinC; uniform vec3 uWinA; uniform vec4 uWinS; uniform vec2 uWinZ; uniform vec4 uWinDir; uniform float uWinRag; uniform float uWinRaw; uniform float uWinKeep;
vec3 winAt() {   // x: distance from the cut edge (below 0: inside the opening), y: height above the middle of the bone in cm, z: place in the oval (1 = its border)
  bool fix = uWinDir.w > 0.5; vec3 v = fix ? uWinDir.xyz : cameraPosition - uWinC; float D = length(v); v /= D;
  float ca = dot(uWinA, v); vec3 a = uWinA - v * ca; float la = length(a); a = la > 0.08 ? a / la : normalize(cross(v, vec3(0.31, 0.2, 0.93)));
  vec3 b = cross(v, a), q = vWinP - uWinC; float z = dot(q, v);
  q = fix ? q - v * z : v * D + (q - v * D) * (D / max(D - z, 0.5));   // slid along the line of sight to the level of the bone
  vec2 e = vec2(dot(q, a) / uWinS.x, dot(q, b) / uWinS.y);
  z -= clamp(ca / max(la, 0.3), -1.5, 1.5) * e.x * uWinS.x;
  float an = atan(e.y, e.x), r = length(e);
  float lim = (1.0 + uWinS.z * max(z, 0.0)) * (1.0 + uWinRag * (0.028 * sin(an * 5.0 + 1.3) + 0.02 * sin(an * 9.0 - 0.7) + 0.01 * sin(an * 23.0)));
  return vec3(r - lim, z, r);
}
vec3 winCut(vec3 col, float dark) {   // a muscle or tendon seen from inside: where it was cut through
  vec2 g = (vWinP.xy + vWinP.zz * vec2(0.6, 0.35)) * 5.0, c = fract(g + 0.35 * sin(g.yx * 1.7)) - 0.5; float n = smoothstep(0.30, 0.48, max(abs(c.x), abs(c.y)));
  return mix(mix(vec3(0.44, 0.075, 0.06), vec3(0.62, 0.28, 0.22), n * 0.7), vec3(0.80, 0.73, 0.61) * (0.94 + 0.06 * n), smoothstep(0.55, 0.8, col.g / max(col.r, 1e-3))) * dark;
}
vec3 winFlesh(vec3 col, vec3 w, float soft) {   // cut edge, cut muscle seen from inside, the bed under the bone, blood around a fresh break
  if (w.y > uWinZ.x) {
    if (!gl_FrontFacing) col = winCut(col, 1.0 - 0.3 * smoothstep(0.0, 0.5, w.x));
    col = mix(col, vec3(0.86, 0.60, 0.50), 0.8 * (1.0 - smoothstep(0.0, 0.035, w.x)) * soft);
  } else if (w.x < 0.05) col = gl_FrontFacing ? col * mix(0.86, 0.46, smoothstep(0.35, 1.0, w.z)) : mix(winCut(col, 0.8), col * 0.75, smoothstep(0.5, 2.0, uWinZ.x - w.y));
  if (uWinZ.y > 0.0) { float d = length((vWinP - uWinC) * vec3(1.0, 0.8, 1.0)) + 0.5 * sin(vWinP.x * 1.9 + sin(vWinP.y * 1.3)) + 0.4 * sin(vWinP.y * 2.3 + vWinP.z * 1.7); col = mix(col, vec3(0.15, 0.012, 0.03), uWinZ.y * 0.78 * (1.0 - smoothstep(0.35 * uWinS.y, 1.45 * uWinS.y, d))); }
  return col;
}
float winH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float winN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(winH(i), winH(i + vec3(1, 0, 0)), f.x), mix(winH(i + vec3(0, 1, 0)), winH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(winH(i + vec3(0, 0, 1)), winH(i + vec3(1, 0, 1)), f.x), mix(winH(i + vec3(0, 1, 1)), winH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
vec3 winSkin(vec3 col, vec3 w) {   // skin: its inside is the yellow fat under it, its cut edge is pale
  if (!gl_FrontFacing) { vec2 g = (vWinP.xy + vWinP.zz * vec2(0.6, 0.35)) * 2.6, c = fract(g + 0.3 * sin(g.yx * 2.1)) - 0.5; return mix(vec3(0.55, 0.33, 0.12), vec3(0.80, 0.58, 0.27), 1.0 - smoothstep(0.2, 0.5, length(c))) * (0.62 + 0.38 * smoothstep(-2.0, 5.0, w.y)); }
  if (uWinRaw > 3.5) {   // a clean cut: the thin edge of the skin, the yellow fat under it, a little redness around it
    vec2 g = (vWinP.xy + vWinP.zz * vec2(0.6, 0.35)) * 5.5, c = fract(g + 0.3 * sin(g.yx * 2.1)) - 0.5; float e = w.x * min(uWinS.x, uWinS.y), near = smoothstep(uWinZ.x - 1.0, uWinZ.x + 0.4, w.y);
    col = mix(col, col * vec3(1.02, 0.80, 0.76), 0.7 * (1.0 - smoothstep(0.3, 1.5, e)) * near); col = mix(col, vec3(0.50, 0.07, 0.06), (1.0 - smoothstep(0.34, 0.42, e)) * near);
    return mix(col, mix(vec3(0.62, 0.36, 0.13), vec3(0.86, 0.66, 0.32), 1.0 - smoothstep(0.15, 0.5, length(c))), (1.0 - smoothstep(0.26, 0.31, e)) * near);
  }
  if (uWinRaw > 0.5 && w.y > uWinZ.x - 1.5) {
    float n = 2.0 * winN(vWinP * 1.6) - 1.0 + 0.7 * (2.0 * winN(vWinP * 4.3) - 1.0), front = smoothstep(uWinZ.x - 1.2, uWinZ.x + 0.2, w.y);
    if (uWinRaw < 1.5) {
      float dy = uWinC.y - vWinP.y, dx = dot(vWinP - uWinC, normalize(cross(vec3(0.0, 1.0, 0.0), uWinDir.xyz))) + 0.25 * sin(dy * 0.5) + 0.12 * sin(dy * 1.3), c = floor(dx / 0.62), r = winH(vec3(c * 7.0 + 3.0, 5.0, 11.0));   // blood runs down in a few thin lines of different length
      float drip = (1.0 - smoothstep(0.05 + 0.08 * r, 0.10 + 0.09 * r, abs(fract(dx / 0.62) - 0.5) * 0.62)) * step(0.35, r) * smoothstep(0.0, 3.0, dy) * (1.0 - smoothstep(7.0 + 8.0 * r, 7.4 + 8.0 * r, dy)) * (1.0 - smoothstep(1.4, 1.9, abs(dx)));
      col = mix(col, vec3(0.38, 0.15, 0.20), 0.5 * (1.0 - smoothstep(0.1, 1.5, w.x + 0.25 * n)) * front);
      col = mix(col, vec3(0.24, 0.008, 0.014), 0.92 * max(1.0 - smoothstep(0.10, 0.30, w.x + 0.24 * n), drip) * front);
      return mix(col, vec3(0.52, 0.10, 0.08), 1.0 - smoothstep(0.0, 0.05, w.x));
    }
    if (uWinRaw > 2.5) {   // red, then dusky purple, black in the middle, with blood-filled blisters
      col = mix(col, vec3(0.55, 0.15, 0.13), 0.75 * (1.0 - smoothstep(0.7, 2.2, w.x + 0.35 * n)) * front); col = mix(col, vec3(0.17, 0.06, 0.13), 0.88 * (1.0 - smoothstep(0.25, 1.15, w.x + 0.4 * n)) * front);
      float b = winN(vWinP * 0.95 + 5.0), bl = smoothstep(0.66, 0.70, b) * (1.0 - smoothstep(1.0, 1.5, w.x)) * front; col = mix(col, mix(vec3(0.33, 0.03, 0.06), vec3(0.62, 0.36, 0.36), smoothstep(0.74, 0.86, b + 0.1 * winN(vWinP * 7.0))), bl);
      return mix(col, vec3(0.05, 0.03, 0.03), 1.0 - smoothstep(0.05, 0.12, w.x + 0.04 * n));
    }
    col = mix(col, vec3(0.50, 0.13, 0.13), 0.8 * (1.0 - smoothstep(0.15, 0.8, w.x + 0.15 * n)) * front);
    return mix(col, mix(vec3(0.06, 0.03, 0.028), vec3(0.40, 0.29, 0.13), smoothstep(0.0, 0.6, n)), 1.0 - smoothstep(0.06, 0.13, w.x + 0.07 * n));
  }
  return mix(col, vec3(0.80, 0.30, 0.24), 0.75 * (1.0 - smoothstep(0.0, 0.03, w.x)));
}
`;
/** Adds the opening to a shader. flesh: also color its edge and its inside. only: a condition (GLSL) for the points that may be cut away at all. */
export function openWindow(sh, flesh = true, only = 'true', sheet) {   // sheet: fascia, which is cut together with the skin even when the muscles are kept
  Object.assign(sh.uniforms, U); if (flesh && !sheet) only = `(${only}) && uWinKeep < 0.5`;
  sh.vertexShader = (flesh ? 'uniform vec3 uWinC; uniform vec3 uWinA; uniform vec4 uWinS; uniform vec4 uWinDir; uniform float uWinKeep;\n' : '') + 'varying vec3 vWinP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWinP = (modelMatrix * vec4(position, 1.0)).xyz;' + (flesh ? `
 if (uWinKeep > 0.5 && uWinS.w > 0.5) { vec3 bv = uWinDir.xyz, bq = vWinP - uWinC, ba = normalize(uWinA - bv * dot(uWinA, bv)), bb = cross(bv, ba); float bz = dot(bq, bv), br = length(vec2(dot(bq, ba) / uWinS.x, dot(bq, bb) / uWinS.y)); transformed += bv * 0.95 * (1.0 - smoothstep(0.15, 1.25, br)) * smoothstep(1.0, 3.0, bz); }` : ''));
  sh.fragmentShader = 'uniform float uWinFar;\n' + HEAD + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n vec3 winW = vec3(9.0); if (uWinS.w > 0.5) { winW = winAt(); if ((${only}) && winW.x < 0.0 && winW.y > uWinZ.x && winW.y < uWinFar) discard; }`)
    .replace('#include <roughnessmap_fragment>', (flesh ? 'if (uWinS.w > 0.5 && uWinKeep < 0.5) diffuseColor.rgb = winFlesh(diffuseColor.rgb, winW, 1.0);\n' : '') + '#include <roughnessmap_fragment>');
}

/** Drawn parts (nerves, vessels, ligaments). While the skin is on, only what lies in the opening is seen, because they run just under it or a little outside. In front of a flat cut nothing is left,
    and what crosses in front of the bone is left out when the case has nothing to do with it (nv: false). nv here: it is a nerve or a vessel. */
export function onlyInside(m, nv) {
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 vWinP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWinP = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float uWinSkin; uniform float uWinNV; uniform vec4 uWinPl;\n' + HEAD + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    if (uWinS.w > 0.5) { vec3 w = winAt(); if (uWinSkin > 0.5 && w.x > 0.0) discard; if (w.x < 0.0 && dot(vWinP, uWinPl.xyz) > uWinPl.w) discard;if (uWinNV > 0.5 && w.x < 0.0 && w.y > ${nv ? 'uWinZ.x' : '1.0'}) discard; if (!gl_FrontFacing) diffuseColor.rgb *= 0.82; }`); };
  m.customProgramCacheKey = () => nv ? 'insideNV' : 'inside'; return m;
}

const T = {v:new THREE.Vector3(), a:new THREE.Vector3(), b:new THREE.Vector3(), q:new THREE.Vector3()};
/** Is this point of a soft part cut away for this camera? (picking and names go through the opening) */
export function inWindow(p, camera) {
  if (!WIN.on) return false; const {v, a, b, q} = T, S = U.uWinS.value, C = U.uWinC.value, A = U.uWinA.value;
  const fd = U.uWinDir.value, fix = fd.w > 0.5; if (fix) v.set(fd.x, fd.y, fd.z); else v.subVectors(camera.position, C); const D = v.length(); v.divideScalar(D); const ca = A.dot(v); a.copy(A).addScaledVector(v, -ca); const la = a.length(); if (la < 0.08) return false; a.divideScalar(la); b.crossVectors(v, a);
  q.subVectors(p, C); let z = q.dot(v); if (fix) q.addScaledVector(v, -z); else q.addScaledVector(v, -D).multiplyScalar(D / Math.max(D - z, 0.5)).addScaledVector(v, D);
  const x = q.dot(a) / S.x, y = q.dot(b) / S.y; z -= Math.max(-1.5, Math.min(1.5, ca / Math.max(la, 0.3))) * x * S.x;
  return z > U.uWinZ.value.x && Math.hypot(x, y) < 1 + S.z * Math.max(z, 0);
}
