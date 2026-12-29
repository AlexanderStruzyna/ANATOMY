// stent3d.js: stents as a real lattice of struts and stent grafts as woven fabric with a zigzag frame. A tube along a line, the pattern is drawn by the shader, so it stays sharp from any distance.
import * as THREE from './three.module.min.js';
const cache = {};
function material(graft) {
  if (cache[graft]) return cache[graft];
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.3, metalness: 0.9, side: THREE.DoubleSide, transparent: true}); m.name = graft ? 'stent graft' : 'stent'; m.envMapIntensity = 1.1;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; varying vec4 vS; attribute vec2 aN; flat varying vec2 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS; vN = aN;');
    // vS: x way along in cm, y once around (0 to 1), z radius, w whole length; vN: crowns around, length of one ring
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vS; flat varying vec2 vN; float sQ, sM; vec2 sG;
float strut(float hw) {                                // distance to the nearest strut: zigzag rings, every second crown linked to the next ring
  float y = vS.x/vN.y, i = floor(y), f = y - i, a = vS.y*vN.x + 0.5*mod(i, 2.0), t = abs(fract(a) - 0.5)*2.0, w = 6.2832*vS.z/vN.x;
  float top = ${graft ? '0.80' : '0.76'}, c = 0.12 + top*t, sl = top*2.0*vN.y/w, d = abs(f - c)*vN.y/sqrt(1.0 + sl*sl);
  ${graft ? '' : 'float up = step(0.5, f), k = floor(a) + mod(i, 2.0)*0.0, on = step(0.5, fract((k + i)*0.5)); float lk = abs(fract(a) - (up > 0.5 ? step(0.5, fract(a)) : 0.5))*w; if (on > 0.5 && (f > 0.84 || f < 0.16)) d = min(d, lk);'}
  return d/hw; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float hw = clamp(vS.z*${graft ? '0.055' : '0.075'}, 0.012, 0.045), d = strut(hw), aa = max(fwidth(d), 1e-4); sQ = d; float s = 1.0 - smoothstep(1.0 - min(aa, 0.9)*0.5, 1.0 + aa*0.5, d);
${graft ? `float fine = 1.0 - smoothstep(0.3, 0.9, fwidth(vS.x*34.0)); float wv = 0.5 + 0.5*sin(vS.x*214.0)*sin(vS.y*vS.z*1340.0); sM = s; diffuseColor.rgb = mix(vec3(0.80,0.77,0.70)*(1.0 - 0.10*fine*wv), vec3(0.60,0.63,0.66), s); float ed = min(vS.x, vS.w - vS.x); diffuseColor.rgb *= 0.86 + 0.14*smoothstep(0.0, 0.05, ed);`
  : 'sM = 1.0; diffuseColor = vec4(vec3(0.62,0.65,0.69), s); if (s < 0.04) discard;'} }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(0.85, 0.28, sM);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\nmetalnessFactor = mix(0.0, 0.92, sM);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 g = vec2(dFdx(sQ), dFdy(sQ)); float q = clamp(sQ, 0.0, 0.96); if (sM > 0.5 && length(g) > 1e-5 && length(g) < 1.2) normal = normalize(normal*sqrt(1.0 - q*q) + vec3(normalize(g), 0.0)*q); ${graft ? 'normal = normalize(normal + (1.0 - sM)*0.10*vec3(sin(vS.x*18.0), cos(vS.x*18.0), 0.0));' : ''} }`);
  };
  m.customProgramCacheKey = () => 'vas-stent-' + (graft ? 1 : 0); return cache[graft] = m;
}
// pts: THREE.Vector3 along the vessel, r: radius or a function of the way (0 to 1)
export function tube(pts, r, graft) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = c.getLength(), rad = typeof r === 'function' ? r : () => r, n = Math.max(12, Math.min(400, Math.round(L / 0.12))), s = 36, F = c.computeFrenetFrames(n, false), N = (n + 1) * (s + 1), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), S = new Float32Array(N * 4), K = new Float32Array(N * 2), I = [];
  const r0 = rad(0.5), crowns = graft ? 6 : Math.max(6, Math.min(12, Math.round(r0 * 16 + 5))), ring = L / Math.max(1, Math.round(L / (6.2832 * r0 / crowns * (graft ? 1.5 : 1.25)))); let v = 0; const p = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n, R = rad(t); c.getPointAt(t, p); for (let j = 0; j <= s; j++, v++) { const a = j / s * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), A = F.normals[i], B = F.binormals[i], nx = A.x * x + B.x * y, ny = A.y * x + B.y * y, nz = A.z * x + B.z * y; P.set([p.x + nx * R, p.y + ny * R, p.z + nz * R], v * 3); Q.set([nx, ny, nz], v * 3); S.set([t * L, j / s, R, L], v * 4); K.set([crowns, ring], v * 2); if (i < n && j < s) { const q = v + s + 1; I.push(v, v + 1, q, v + 1, q + 1, q); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aN', new THREE.BufferAttribute(K, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, material(graft ? 1 : 0)); m.name = graft ? 'stent graft' : 'stent'; return m;
}
