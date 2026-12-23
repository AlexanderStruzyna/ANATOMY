// Where on the body: the real skin surface (BodyParts3D) as a plain figure, painted where each rash sits.
import {THREE, V, col, clamp, lerp, smooth, fbm, noise, mat} from './kit.js';
import {unpackMesh} from '../surgery/meshpack.js';
export const BODY_DEF = {rash: 0, kind: 'eczema', skin: '#c99a7a', turn: 0};
// spots: [x, y, z, radius, back?]; x is mirrored unless `one`. Heights: feet 0, top of the head 164.
const Z = {
  eczema: {c: '#b8453c', m: 1, s: [['elbowF', 6], ['kneeB', 7], ['neck', 6], ['wristF', 4], ['cheek', 3.5]]},
  psoriasis: {c: '#c2453a', c2: '#ece7df', m: 1, s: [['elbowB', 6], ['kneeF', 7.5], ['scalp', 6], ['low', 7], ['shin', 5]]},
  hives: {c: '#e06a62', c2: '#f3c3b4', ring: 1, s: [['chest', 6], ['belly', 7], ['side', 6], ['armU', 5], ['thigh', 7], ['neck', 4], ['back', 7], ['thighI', 5], ['fore', 4]]},
  melanoma: {c: '#24161a', c2: '#5a3a2a', one: 1, s: [['calf', 2.2]]},
  bcc: {c: '#d98a80', c2: '#f3d6cc', one: 1, s: [['nose', 1.6]]},
  bullous: {c: '#c8574a', c2: '#f0d58e', blis: 1, s: [['belly', 6], ['thighI', 7], ['armU', 5], ['fore', 5], ['side', 6], ['groin', 5], ['thigh', 6]]},
  scabies: {c: '#b5382f', dots: 1, m: 1, s: [['wristF', 5], ['web', 4], ['waist', 7], ['armpit', 5], ['groin', 6], ['elbowB', 4], ['ankle', 4]]},
  tinea: {c: '#c2453a', c2: '#c99a7a', big: 1, one: 1, s: [['armU', 5], ['side', 5.5]]}
};
export async function build(onP) {
  const root = new THREE.Group(), p0 = (await (await fetch('../surgery/parts.json?v=1')).json()).skin[0], buf = await unpackMesh('../surgery/skin.mpk?v=1', onP); const q = new Uint16Array(buf.slice(0, p0.v * 6)), ix = new Uint16Array(buf.slice(p0.v * 6, p0.v * 6 + p0.t * 6)), n = p0.v, P = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) P[k * 3 + j] = p0.lo[j] + q[k * 3 + j] * (p0.hi[j] - p0.lo[j]) / 65535; for (let k = 0; k < P.length; k += 3) { const x = P[k], y = P[k + 1]; if (Math.abs(x) < 6 && y > 56 && y < 86) P[k + 2] = Math.min(P[k + 2], 17.3 - (84 - y) * .42 + .35 * x * x); P[k + 1] -= 82; P[k + 2] -= 9; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals(); const N = g.attributes.normal, C = new THREE.BufferAttribute(new Float32Array(n * 3), 3); g.setAttribute('color', C); const m = mat('#ffffff', {vertexColors: true, roughness: .62, clearcoat: .05}); 
  // finer painting than the mesh allows: the shader reads up to 24 spots
  const U = {uS: {value: Array.from({length: 24}, () => new THREE.Vector4(0, 0, 0, 0))}, uA: {value: 0}, uC: {value: col('#b8453c')}, uD: {value: col('#fff')}, uK: {value: 0}}; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP0 = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP0; uniform vec4 uS[24]; uniform float uA, uK; uniform vec3 uC, uD;
float hh(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
float nn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }`).replace('#include <color_fragment>', `#include <color_fragment>
{ float w = 0., d2 = 0.; for (int i = 0; i < 24; i++) { vec4 s = uS[i]; if (s.w <= 0.) continue; float e = (nn(vP0 * .55) - .5) * .7 + (nn(vP0 * 1.7) - .5) * .35, d = distance(vP0, s.xyz) / s.w + e * (uK > 4.5 ? .15 : uK > 1.5 && uK < 2.5 ? .55 : 1.);
  if (uK < .5) w = max(w, (1. - smoothstep(.35, 1.05, d)) * (.45 + .55 * nn(vP0 * 3.)));
  else if (uK < 1.5) { float a = 1. - smoothstep(.72, .8, d); if (a > w) { w = a; } d2 = max(d2, (1. - smoothstep(.3, .74, d)) * step(.42, nn(vP0 * 2.2))); }
  else if (uK < 2.5) { float a = 1. - smoothstep(.85, .95, d), r = smoothstep(.45, .8, d); w = max(w, a * (.35 + .65 * r)); d2 = max(d2, a * (1. - r) * .8); }
  else if (uK < 3.5) { float a = 1. - smoothstep(.8, 1.1, d); vec3 c = floor(vP0 * .8), f = fract(vP0 * .8) - .5; float b = step(.55, hh(c)) * (1. - smoothstep(.3, .36, length(f))); w = max(w, a * .7); d2 = max(d2, a * b); }
  else if (uK < 4.5) { float a = 1. - smoothstep(.8, 1.1, d); vec3 c = floor(vP0 * 1.15), f = fract(vP0 * 1.15) - .5; w = max(w, a * step(.42, hh(c)) * (1. - smoothstep(.22, .34, length(f)))); }
  else { float a = 1. - smoothstep(.92, 1., d), r = smoothstep(.62, .8, d); w = max(w, a * (.18 + .82 * r)); } }
  if (abs(vP0.x) < 17.6 && vP0.y > -13.5 - abs(vP0.x) * .1 && vP0.y < 12.5) { diffuseColor.rgb = vec3(.035, .06, .085) * (.85 + .3 * nn(vP0 * 6.)); w = 0.; d2 = 0.; }
  diffuseColor.rgb = mix(diffuseColor.rgb, uC, clamp(w, 0., 1.) * uA); diffuseColor.rgb = mix(diffuseColor.rgb, uD, clamp(d2, 0., 1.) * uA * .9); }`); };
  const body = new THREE.Mesh(g, m); body.userData.name = 'Skin'; root.add(body);
  // landmarks found on the mesh itself: nearest skin point to a rough position
  const near = (x, y, z, f) => { let b = 1e9, r = null; for (let k = 0; k < n; k++) { const a = P[k * 3] - x, c = P[k * 3 + 1] - y, d = P[k * 3 + 2] - z, e = a * a + c * c + d * d; if (e < b && (!f || f(N.getX(k), N.getY(k), N.getZ(k)))) { b = e; r = [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]; } } return r; };
  const F = (a, b, c) => c > .3, B = (a, b, c) => c < -.3; const armX = y => { let best = 0; for (let k = 0; k < n; k++) if (Math.abs(P[k * 3 + 1] - y) < 1.2) best = Math.max(best, P[k * 3]); return best; };
  const L = {elbowF: [armX(26) - 4, 26, 12, F], elbowB: [armX(26) - 4, 26, -20, B], kneeB: [9, -39, -20, B], kneeF: [9, -39, 20, F], neck: [3.5, 53, 14, F], wristF: [armX(7) - 3, 7, 14, F], cheek: [4, 68, 18, F], scalp: [2, 80, 8], low: [5, 20, -20, B], shin: [9, -55, 20, F], chest: [7, 42, 20, F], belly: [4, 22, 22, F], side: [15, 28, 4], armU: [armX(38) - 1, 38, 6], thigh: [11, -14, 20, F], thighI: [4, -24, 8], back: [7, 40, -20, B], fore: [armX(16) - 2, 16, 14, F], calf: [9, -52, -20, B], nose: [1.0, 70, 20, F], groin: [6, -17, 18, F], web: [armX(-5) - 2, -5, 14], waist: [11, 14, 14, F], armpit: [13, 40, 8], ankle: [9, -74, 14, F]}; const H = {}; for (const k in L) H[k] = near(...L[k]);
  let st = {...BODY_DEF}, last = '';
  function set(s) { st = s; const key = s.kind + s.skin; if (key !== last) { last = key; const z = Z[s.kind], c = col(s.skin); for (let i = 0; i < n; i++) C.setXYZ(i, c.r, c.g, c.b); C.needsUpdate = true; let k = 0; for (const [p, r] of z.s) for (const sd of z.one ? [1] : [1, -1]) { if (k > 23) break; const h = H[p]; U.uS.value[k++].set(h[0] * sd, h[1], h[2], r); } while (k < 24) U.uS.value[k++].w = 0; U.uC.value.copy(col(z.c)); U.uD.value.copy(col(z.c2 || z.c)); const dk = c.r + c.g + c.b < .7; if (dk && s.kind !== 'melanoma') U.uC.value.lerp(col('#4a2230'), .45); U.uK.value = z.ring ? 2 : z.blis ? 3 : z.dots ? 4 : z.big ? 5 : z.c2 ? 1 : 0; } U.uA.value = s.rash; }
  const anc = {}; for (const k in H) anc[k] = H[k];
  const names = {elbowF: 'Elbow fold', elbowB: 'Elbow', kneeB: 'Back of the knee', kneeF: 'Knee', neck: 'Neck', wristF: 'Wrist', cheek: 'Cheek', scalp: 'Scalp', low: 'Lower back', shin: 'Shin', chest: 'Chest', belly: 'Belly', thigh: 'Thigh', thighI: 'Inner thigh', back: 'Back', fore: 'Forearm', calf: 'Calf', nose: 'Nose', groin: 'Groin', web: 'Finger webs', waist: 'Waist', armpit: 'Armpit', armU: 'Upper arm', ankle: 'Ankle', side: 'Side'};
  return {root, set, tick() {}, anc, names, def: BODY_DEF, cams: {front: [[0, 4, 335], [0, 0, 0], 32, .55], upper: [[-30, 50, 165], [0, 34, 0], 32, .8], back: [[30, 8, -335], [0, 0, 0], 32, .55], legs: [[24, -30, -150], [2, -44, 0], 32, .8], head: [[-16, 74, 62], [0, 68, 4], 32, 1]}};
}
