// Whole-patient simulator: the body model and its tissue materials.
// body.mpk + body.json come from tools/whole/build.mjs (82 parts in one body: cm, y up, z forward, +x = the patient's left).
// Every tissue is one MeshPhysicalMaterial extended in the shader with
//   - a drawn surface per tissue (skin, muscle fibres, bone, lung lobules, brain with surface vessels, serosa ...)
//   - lesions painted in body coordinates (bruise, blood, pallor, burn, dusky, pus, redness) and swelling that moves the surface
//   - whole-body state: pallor, cyanosis and mottling of the skin, water in the lungs, see-through layers.
import * as THREE from '../surgery/three.module.min.js';
export {THREE};
export const NL = 14;
const V4 = THREE.Vector4;
export const G = {   // uniforms shared by every tissue
  uTime: {value: 0}, uLes: {value: Array.from({length: NL}, () => new V4(0, 0, 0, 0))}, uLesK: {value: Array.from({length: NL}, () => new V4(0, 0, 0, 0))},
  uSkin: {value: new THREE.Vector3(0, 0, 0)},   // pallor, cyanosis, mottling 0..1
  uWater: {value: new THREE.Vector2(0, 0)},     // lung water right, left 0..1 (fills from the bases)
  uPerf: {value: 1},                            // organ perfusion 0..1 (organs go pale and dull)
  uJaun: {value: 0},
};
export const BIT = {skin: 1, muscle: 2, bone: 4, organ: 8, vessel: 16, space: 32};
// class -> [layer, color 1, color 2, pattern, frequency, roughness, clearcoat, bump]
// patterns: 0 mottled 1 skin 2 fibres 3 bone 4 lung 5 brain 6 plain 7 lobules 8 serosa with vessels 9 heart
const T = {
  skin: ['skin', '#c89478', '#b57f66', 1, 1, .58, .08, .22], breast: ['skin', '#c89478', '#b57f66', 1, 1, .58, .08, .22],
  muscle: ['muscle', '#9c3a30', '#6f1f1c', 2, 2.4, .42, .35, .5],
  bone: ['bone', '#e9dcc0', '#cdb894', 3, 3, .55, .12, .3], cart: ['bone', '#dfe3da', '#b9c4bd', 3, 2, .4, .4, .2],
  brain: ['organ', '#e0a49c', '#c9807c', 5, 2.2, .34, .75, .35], stem: ['organ', '#e3c2b0', '#c79a8c', 0, 2, .38, .6, .2], csf: ['organ', '#7fd6ef', '#4fb1dd', 6, 1, .15, .9, 0],
  eye: ['organ', '#f1efe9', '#d8d2c8', 6, 1, .12, 1, 0], air: ['organ', '#e6d8cf', '#c9aba0', 2, 5, .4, .5, .35],
  lung: ['organ', '#d99a96', '#b3706f', 4, 2.6, .42, .55, .3], diaph: ['organ', '#a8463c', '#7d2a26', 2, 2, .4, .5, .4],
  heart: ['organ', '#a5352f', '#7a1f1f', 9, 1.6, .32, .8, .3], cor: ['vessel', '#d8342c', '#a81d1a', 6, 1, .3, .7, 0], peri: ['space', '#d9b3a4', '#c29384', 8, 1, .25, .8, .1],
  art: ['vessel', '#cf2f2a', '#9d1a18', 6, 1, .3, .7, 0], vein: ['vessel', '#3d5fb5', '#27408a', 6, 1, .32, .65, 0],
  liver: ['organ', '#7d2f26', '#5c1e1a', 7, 3.4, .3, .85, .12], gb: ['organ', '#4f8f48', '#356d36', 0, 2, .25, .85, .1], gut: ['organ', '#d99a86', '#c07a6a', 8, 1.3, .3, .8, .2],
  spleen: ['organ', '#6f2742', '#4d1830', 0, 3, .3, .85, .15], panc: ['organ', '#e6c489', '#cfa46c', 7, 5, .4, .6, .35], kidney: ['organ', '#8f4136', '#6c2b25', 0, 3, .3, .8, .12],
  adr: ['organ', '#d9a94a', '#b9862f', 7, 4, .4, .6, .25], uro: ['organ', '#dcc07a', '#c0a05c', 8, 1.4, .3, .8, .12], bowel: ['organ', '#dea392', '#c98270', 8, 1.5, .28, .85, .2],
  colon: ['organ', '#d6a08c', '#b97c68', 8, 1.1, .3, .8, .22], perit: ['space', '#5b0a0c', '#3b0507', 6, 1, .08, 1, 0], pleura: ['space', '#5b0a0c', '#3b0507', 6, 1, .08, 1, 0],
  uterus: ['organ', '#d98894', '#b8606e', 8, 1.2, .3, .8, .15], pros: ['organ', '#c99080', '#a87060', 0, 3, .35, .7, .15],
};
const GLSL = `
uniform float uTime; uniform vec4 uLes[${NL}]; uniform vec4 uLesK[${NL}]; uniform vec3 uSkin; uniform vec2 uWater; uniform float uPerf; uniform float uJaun;
uniform vec3 uC2; uniform vec4 uPat; uniform float uBit; uniform float uGhost; uniform vec4 uTint; uniform float uSide;
float h31(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
float ridge(vec3 p){ float s = 0., a = .6; for (int i = 0; i < 3; i++) { float n = 1. - abs(2. * vn(p) - 1.); s = max(s, n * a + (1. - a)); p = p * 2.1 + 3.7; a *= .8; } return s; }
float cells(vec3 p){ vec3 i = floor(p), f = fract(p); float d = 1.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z); vec3 o = vec3(h31(i + g), h31(i + g + 5.3), h31(i + g + 9.1)); d = min(d, length(g + o - f)); } return d; }
float layerOn(float mask){ return mod(floor(mask / uBit), 2.); }
`;
const VERT = `varying vec3 vOP; uniform vec4 uLes[${NL}]; uniform vec4 uLesK[${NL}]; uniform float uBit;
`;
const VERT2 = `vOP = position;
for (int i = 0; i < ${NL}; i++) { if (uLesK[i].x == 7. && mod(floor(uLesK[i].z / uBit), 2.) > .5) { float d = distance(position, uLes[i].xyz) / max(uLes[i].w, .01); float m = smoothstep(1., 0., d); transformed += normal * m * m * uLesK[i].y; } }
`;
// the surface of each tissue: returns the color in c, a height for the fine relief in h and changes roughness r
const SURF = `
vec3 P = vOP; float f = uPat.y; int pat = int(uPat.x); float h = 0.; float n1 = fbm(P * f * .45); vec3 c = mix(diffuseColor.rgb, uC2, smoothstep(.3, .75, n1)); float r = 0.;
if (pat == 1) { float n2 = fbm(P * 2.2); c = mix(diffuseColor.rgb, uC2, n2 * .7); c *= .94 + .1 * vn(P * 9.); h = vn(P * 38.) * .35 + vn(P * 14.) * .4;
  float mot = smoothstep(.52, .62, ridge(P * .42 + 3.)) * uSkin.z; vec3 pale = mix(c, vec3(.62, .55, .5), .6); vec3 cy = mix(c, vec3(.2, .22, .42), .6);
  c = mix(c, pale, uSkin.x); c = mix(c, cy, uSkin.y * (.55 + .45 * smoothstep(60., 20., P.y) + .5 * smoothstep(150., 158., P.y))); c = mix(c, vec3(.2, .09, .24), mot * .5); c = mix(c, c * vec3(1.08, 1., .55), uJaun * .6); }
else if (pat == 2) { float fib = vn(vec3(P.x * f * 5., P.y * f * .35, P.z * f * 5.)); c = mix(diffuseColor.rgb, uC2, fib); c = mix(c, vec3(.86, .8, .72), smoothstep(.8, .95, fbm(P * .5 + 11.)) * .5); h = fib; }
else if (pat == 3) { float sp = vn(P * f * 4.); c = mix(diffuseColor.rgb, uC2, n1 * .8 + sp * .2); c *= .9 + .14 * vn(P * 24.); h = sp * .5 + vn(P * 30.) * .5; }
else if (pat == 4) { float ce = cells(P * f); c = mix(diffuseColor.rgb, uC2, smoothstep(.2, .6, n1)); c = mix(c, c * .62, smoothstep(.1, .0, ce - .06)); c = mix(c, vec3(.2, .19, .2), smoothstep(.62, .8, fbm(P * 3.3 + 2.)) * .45); h = ce;
  float w = uSide < 0. ? uWater.x : uWater.y; float lvl = smoothstep(112. + w * 30., 108. + w * 14., P.y - fbm(P * .6) * 4. + (20. - P.z) * .25 * w); float wet = clamp(w * 2.6, 0., 1.) * lvl; c = mix(c, vec3(.3, .06, .1) * (.8 + .4 * fbm(P * 1.7)), wet * .82); r = -wet * .2; }
else if (pat == 5) { float v = ridge(P * f * .9); c = mix(diffuseColor.rgb, uC2, smoothstep(.35, .7, n1)); c = mix(c, vec3(.55, .08, .1), smoothstep(.93, .985, v) * .75); c = mix(c, vec3(.2, .2, .5), smoothstep(.95, .99, ridge(P * f * .7 + 9.)) * .35); h = n1; }
else if (pat == 7) { float ce = cells(P * f); c = mix(diffuseColor.rgb, uC2, smoothstep(.15, .55, ce)); c *= .9 + .2 * n1; h = ce * .6; }
else if (pat == 8) { float v = ridge(P * f); c = mix(diffuseColor.rgb, uC2, smoothstep(.35, .7, n1)); c = mix(c, vec3(.62, .1, .12), smoothstep(.9, .98, v) * .7); h = n1 * .7 + vn(P * 6.) * .3; }
else if (pat == 9) { float fib = vn(vec3(P.x * 3. + P.y * 2., P.y * 3. - P.x * 2., P.z * 3.)); c = mix(diffuseColor.rgb, uC2, fib * .8); float fat = smoothstep(.62, .78, fbm(P * .7 + 4.)); c = mix(c, vec3(.8, .6, .3), fat * .4); h = fib * .5 + fat; }
else if (pat == 0) { h = n1; c *= .92 + .16 * vn(P * 7.); }
if (uBit == 8.) { float lum = dot(c, vec3(.3, .5, .2)); c = mix(mix(c, vec3(lum) * vec3(1.02, .96, .92) + .12, .55), c, clamp(uPerf, 0., 1.)); }
c = mix(c, uTint.rgb, uTint.a);
float lesR = 0.;
for (int i = 0; i < ${NL}; i++) { float k = uLesK[i].x; if (k < .5 || k == 7. || layerOn(uLesK[i].z) < .5) continue; float d = distance(P, uLes[i].xyz) / max(uLes[i].w, .01); if (d > 1.5) continue;
  float n = fbm(P * (2.4 / max(uLes[i].w, .6)) * 2. + float(i) * 3.1); float m = smoothstep(1., .3, d + (n - .5) * .9) * uLesK[i].y;
  if (k == 1.) c = mix(c, mix(vec3(.11, .03, .15), vec3(.26, .02, .05), n) * (.7 + .6 * vn(P * 3.)), m * .9);
  else if (k == 2.) { c = mix(c, mix(vec3(.36, .01, .02), vec3(.16, 0., .01), n), m); lesR -= m * .3; h = mix(h, n, m); }
  else if (k == 3.) c = mix(c, vec3(.86, .83, .76), m * .8);
  else if (k == 4.) { float core = smoothstep(.75, .2, d + (n - .5) * .6) * uLesK[i].y; c = mix(c, vec3(.78, .2, .16), m); c = mix(c, mix(vec3(.9, .85, .78), vec3(.12, .08, .07), smoothstep(.4, .6, n)), core * uLesK[i].w); lesR += core * .2; }
  else if (k == 5.) c = mix(c, mix(vec3(.07, .03, .08), vec3(.02, .012, .02), n), m * .9);
  else if (k == 6.) c = mix(c, mix(vec3(.8, .72, .42), vec3(.7, .58, .3), n), m * .85);
  else if (k == 8.) c = mix(c, c * vec3(1.25, .6, .55) + vec3(.12, 0., 0.), m * .8);
  else if (k == 9.) c = mix(c, mix(vec3(.5, .5, .56), vec3(.33, .33, .4), n), m * .8);
  else if (k == 10.) { float jag = (fbm(P * 1.7 + 9.) - .5) * 1.1; float q = uLesK[i].w > 1.5 ? abs(fbm(P * .9 + float(i)) - .5) * 9. : abs(P.x - uLes[i].x + jag); float ln = smoothstep(.42, .16, q) * step(d, 1.) * uLesK[i].y; c = mix(c, vec3(.34, .04, .05), smoothstep(1.5, .3, q) * step(d, 1.) * .55 * uLesK[i].y); c = mix(c, vec3(.03, .0, .0), ln); }
}
diffuseColor.rgb = c;
`;
export function tissue(cls, o = {}) {
  const t = T[cls] || T.gut, m = new THREE.MeshPhysicalMaterial({color: t[1], roughness: t[5], metalness: 0, clearcoat: t[6], clearcoatRoughness: .28, side: THREE.DoubleSide, ...(cls === 'skin' || cls === 'breast' ? {sheen: .6, sheenColor: new THREE.Color('#ffb59a'), sheenRoughness: .5} : {}), ...(o.mat || {})});
  const U = m.userData.u = {uC2: {value: new THREE.Color(t[2])}, uPat: {value: new V4(o.pat ?? t[3], t[4], t[7], 0)}, uBit: {value: BIT[t[0]]}, uGhost: {value: 0}, uTint: {value: new V4(0, 0, 0, 0)}, uSide: {value: o.side || 0}};
  m.userData.layer = t[0]; m.userData.cls = cls;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, G, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT2);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + SURF)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + r + lesR, .04, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1); float hh = h * uPat.z * .09; vec3 gr = sign(det) * (dFdx(hh) * R1 + dFdy(hh) * R2); normal = normalize(abs(det) * normal - gr); }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
{ float fr = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.4); if (uGhost > 0.) { gl_FragColor.a = mix(gl_FragColor.a, .035 + .7 * fr, uGhost); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * .6 + vec3(.25, .33, .38) * fr, uGhost * .8); }
  else gl_FragColor.rgb += fr * fr * vec3(.09, .035, .025) * (uBit == 1. || uBit == 8. ? 1. : .3); }`);
  };
  m.customProgramCacheKey = () => 'wb' + NL;
  return m;
}
// see-through or solid: used for the skin, the muscles and any part that hides what a step is about
export function ghost(m, g) { const u = m.userData.u; if (u.uGhost.value === g) return; u.uGhost.value = g; m.transparent = g > 0; m.depthWrite = g === 0; m.side = g > 0 ? THREE.FrontSide : THREE.DoubleSide; m.needsUpdate = true; }

const here = f => new URL(f, import.meta.url).href;
export async function load(onProgress, v = '') {
  const meta = await (await fetch(here('body.json' + v))).json();
  const {unpackMesh} = await import(here('../nervous-system/meshpack.js?v=2'));
  const buf = await unpackMesh(here('body.mpk' + v), onProgress, meta.len); if (!buf) throw new Error('body model not available');
  let off = 0; const P = {}, root = new THREE.Group();
  for (const p of meta.parts) {
    const q = new Uint16Array(buf.slice(off, off + p.v * 6)); off += p.v * 6; const ix = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    const pos = new Float32Array(p.v * 3); for (let i = 0; i < pos.length; i++) pos[i] = p.lo[i % 3] + q[i] * (p.hi[i % 3] - p.lo[i % 3]) / 65535;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const side = /R$|^r[uml]l$/.test(p.id) ? -1 : /L$|^l[ul]l$/.test(p.id) ? 1 : 0;
    const mat = tissue(p.c, {side}), mesh = new THREE.Mesh(g, mat); mesh.name = p.id; mesh.userData = {id: p.id, name: p.n, cls: p.c, layer: mat.userData.layer};
    if (mat.userData.layer === 'space') mesh.visible = false;
    mesh.renderOrder = p.c === 'skin' || p.c === 'breast' ? 5 : p.c === 'muscle' ? 3 : 0;
    root.add(mesh); P[p.id] = {...p, mesh, mat, side, center: g.boundingBox.getCenter(new THREE.Vector3()), box: g.boundingBox};
  }
  return {P, root, lines: meta.lines, cord: meta.cord};
}
