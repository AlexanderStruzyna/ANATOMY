// stent3d.js: stents as a real lattice of struts and stent grafts as woven fabric with a zigzag frame; catheters with depth marks, wire-wound cannulas filled with blood, balloons and
// ringed bypass grafts. A tube along a line, the pattern is drawn by the shader, so it stays sharp from any distance.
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
export function tube(pts, r, graft, mat, side) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = c.getLength(), rad = typeof r === 'function' ? r : () => r, n = Math.max(12, Math.min(400, Math.round(L / 0.12))), s = side || 36, F = c.computeFrenetFrames(n, false), N = (n + 1) * (s + 1), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), S = new Float32Array(N * 4), K = new Float32Array(N * 2), I = [];
  const r0 = rad(0.5), crowns = graft ? 6 : Math.max(6, Math.min(12, Math.round(r0 * 16 + 5))), ring = L / Math.max(1, Math.round(L / (6.2832 * r0 / crowns * (graft ? 1.5 : 1.25)))); let v = 0; const p = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const t = i / n, R = rad(t); c.getPointAt(t, p); for (let j = 0; j <= s; j++, v++) { const a = j / s * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), A = F.normals[i], B = F.binormals[i], nx = A.x * x + B.x * y, ny = A.y * x + B.y * y, nz = A.z * x + B.z * y; P.set([p.x + nx * R, p.y + ny * R, p.z + nz * R], v * 3); Q.set([nx, ny, nz], v * 3); S.set([t * L, j / s, R, L], v * 4); K.set([crowns, ring], v * 2); if (i < n && j < s) { const q = v + s + 1; I.push(v, v + 1, q, v + 1, q + 1, q); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 4)); g.setAttribute('aN', new THREE.BufferAttribute(K, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, mat || material(graft ? 1 : 0)); m.name = mat ? mat.name : graft ? 'stent graft' : 'stent'; m.userData.len = L; return m;
}


// ---- catheters, cannulas, bypass grafts ----
// plain: a catheter with a dark X-ray line and a mark at every centimeter; wire: a clear cannula wound with steel wire, blood inside, side holes at its tip when it drains;
// ring: a white graft with rings around it, cut open toward the viewer between two places
// a thin catheter seen from far away is drawn a little bolder than it is, never thinner than about 4 pixels
export const PX = {value: 0};      // the size of one pixel at a distance of 1 (core.js)
const VERT = '#include <common>\nattribute vec4 aS; varying vec4 vS; uniform float uPx;', FRAG = `#include <common>
varying vec4 vS; float sR = 0.35, sM = 0.0, sK = 1.0; vec2 sT = vec2(0.0);
float sHash(vec3 p){ p = fract(p*0.3183099 + vec3(.71,.113,.419)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float sNoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(sHash(i),sHash(i+vec3(1,0,0)),f.x),mix(sHash(i+vec3(0,1,0)),sHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(sHash(i+vec3(0,0,1)),sHash(i+vec3(1,0,1)),f.x),mix(sHash(i+vec3(0,1,1)),sHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float sLine(float d, float w){ float a = max(fwidth(d), 1e-4); return (1.0 - smoothstep(w - a*0.5, w + a*0.7, d))*min(1.0, 2.0*w/a); }`;
function style(kind, color, o = {}) {
  const key = kind + color + (o.drain ? 'd' : '') + (o.tip ? 't' : '') + (o.open || ''); if (cache[key]) return cache[key];
  const m = new THREE.MeshPhysicalMaterial({color, roughness: 0.32, clearcoat: kind === 'ring' ? 0.05 : 0.9, clearcoatRoughness: 0.18, side: kind === 'ring' ? THREE.DoubleSide : THREE.FrontSide}); m.name = {plain: 'catheter', wire: 'cannula', ring: 'bypass graft', steel: 'filter'}[kind]; m.envMapIntensity = 0.9;
  const body = {
    steel: `sR = 0.27; float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.rgb *= 0.72 + 0.28*nv;`,
    plain: `float x = vS.x, d = abs(fract(x) - 0.5), k = floor(x + 0.5), five = step(abs(mod(k, 5.0)), 0.5); float mark = sLine(0.5 - d, 0.028 + 0.03*five), ray = sLine(abs(vS.y - 0.5)*6.2832*vS.z, 0.10*vS.z); float nv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      diffuseColor.rgb *= mix(0.80, 1.0, smoothstep(0.1, 0.8, nv)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16,0.19,0.23), 0.75*ray); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05), 0.85*mark*step(1.0, vS.x)*step(1.0, vS.w - vS.x)); ${o.tip ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0,0.60,0.10), smoothstep(0.62, 0.56, vS.w - vS.x));' : ''}`,
    wire: `float x = vS.x, p = clamp(vS.z*0.62, 0.09, 0.16), w = fract(x/p + vS.y) - 0.5, d = abs(w)*p, hw = p*0.17; float tail = vS.w - x, nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); float tip = smoothstep(0.9, 0.75, tail);
      vec3 blood = diffuseColor.rgb*(0.75 + 0.5*sNoise(vec3(x*2.0, vS.y*3.0, 1.0))), wall = mix(blood, vec3(0.62,0.70,0.74), 0.16 + 0.62*smoothstep(0.62, 0.10, nv));
      float s = sLine(d, hw)*(1.0 - tip); sM = s; sT = vec2(w*p/hw, 0.0); vec3 steel = vec3(0.60,0.63,0.66)*(0.55 + 0.75*sqrt(max(0.0, 1.0 - min(1.0, (d/hw)*(d/hw))))); diffuseColor.rgb = mix(wall, steel, 0.80*s);
      float mk = abs(vS.y - 0.25)*6.2832*vS.z; diffuseColor.rgb = mix(diffuseColor.rgb, ${o.drain ? 'vec3(0.05,0.22,0.62)' : 'vec3(0.62,0.05,0.04)'}, 0.75*sLine(mk, 0.13*vS.z));
      ${o.drain ? `if (tail < 5.5 && tail > 0.5) { float u = tail/0.62, q = floor(u), v = fract(vS.y*4.0 + 0.5*mod(q, 2.0)) - 0.5; float h = length(vec2((fract(u) - 0.5)*0.62, v*1.5708*vS.z)); float a = sLine(h, 0.075), b = sLine(h, 0.115); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.72,0.76,0.78), b*0.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03,0.004,0.008), a); sK = 1.0 - a; }` : ''}
      sR = mix(0.22, 0.30, s);`,
    ring: `vec3 gn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), gv = normalize(vViewPosition); float f = dot(normalize(vNormal), gv)*(gl_FrontFacing ? 1.0 : 1.0), e = min(vS.x - uOpen.x, uOpen.y - vS.x), lim = e <= 0.0 ? 2.0 : mix(1.0, 0.16, sqrt(clamp(1.0 - (1.0 - clamp(e/1.4, 0.0, 1.0))*(1.0 - clamp(e/1.4, 0.0, 1.0)), 0.0, 1.0)));
      if (gl_FrontFacing && f > lim) discard; float rp = 0.42, w = (fract(vS.x/rp) - 0.5)*rp, hw = 0.055, s = gl_FrontFacing ? sLine(abs(w), hw) : 0.0; sT = vec2(clamp(w/hw, -1.0, 1.0), 0.0); sM = s; float fib = sNoise(vec3(vS.x*9.0, vS.y*60.0, 2.0));
      if (gl_FrontFacing) { diffuseColor.rgb *= (0.90 + 0.12*fib)*mix(1.0, 1.06, s); float seam = sLine(abs(vS.y - 0.5)*6.2832*vS.z, 0.035); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08,0.20,0.48), 0.8*seam*(1.0 - s)); float cut = 1.0 - smoothstep(0.0, 0.10, lim - f); if (e > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93,0.91,0.87), cut); }
      else diffuseColor.rgb = mix(vec3(0.72,0.34,0.28), vec3(0.42,0.07,0.06), smoothstep(0.3, 0.7, sNoise(vec3(vS.x*2.2, vS.y*9.0, 5.0)))); sR = gl_FrontFacing ? 0.72 : 0.4;`}[kind];
  m.onBeforeCompile = sh => {
    sh.uniforms.uOpen = {value: new THREE.Vector2(...(o.open || [1, 0]))}; sh.uniforms.uPx = PX;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = aS;' + (kind === 'plain' || kind === 'steel' ? ' transformed += normal*clamp(-2.2*uPx*(modelViewMatrix*vec4(position, 1.0)).z - aS.z, 0.0, 3.0*aS.z);' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', FRAG + '\nuniform vec2 uOpen;').replace('#include <color_fragment>', '#include <color_fragment>\n{ ' + body + ' }')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = sR;').replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${kind === 'wire' ? 'metalnessFactor = 0.55*sM;' : kind === 'steel' ? 'metalnessFactor = 0.85;' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 ax = vec3(dFdx(vS.x), dFdy(vS.x), 0.0); float l = length(ax); if (l > 1e-6 && l < 0.12) normal = normalize(normal*sqrt(max(0.05, 1.0 - 0.8*sT.x*sT.x*sM)) + ax/l*sT.x*sM*0.85); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= sK;');
  };
  m.customProgramCacheKey = () => 'vas-line-' + kind + (o.drain ? 1 : 0) + (o.tip ? 1 : 0); return cache[key] = m;
}
const soft = (L, r, tip) => t => { const x = (1 - t) * L; return x < tip ? r * (0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - (1 - x / tip) ** 2))) : r; };      // a tapered tip
// a catheter or cannula. o: color, wire (blood color: a wire-wound cannula), drain (side holes)
export function line(pts, r, o = {}) {
  const L = new THREE.CatmullRomCurve3(pts, false, 'centripetal').getLength(), m = tube(pts, o.blunt ? r : soft(L, r, Math.min(L * 0.2, o.wire ? 0.7 : 0.35)), 0, o.wire ? style('wire', o.wire, {drain: o.drain}) : style('plain', o.color ?? 0xdfe8ec, {tip: o.tip}), r > 0.15 ? 28 : r > 0.07 ? 18 : 12); return m;
}
// a filter for the vena cava: four legs with anchor hooks that hold on to the wall, eight curved arms between them that center it, all from one head with a hook, by which it is pulled out again
// o: place (12 numbers of place(): point, direction of the blood, two directions across), r: radius of the vessel. The head points along the stream
export function filter(o, r) {
  const g = new THREE.Group(), at = (h, x, y) => { const c = Math.cos(h) * x, s = Math.sin(h) * x; return new THREE.Vector3(...[0, 1, 2].map(k => o[k] + o[3 + k] * y + o[6 + k] * c + o[9 + k] * s)); }, mat = style('steel', 0xc3c9cf), add = (P, w) => g.add(tube(P, w, 0, mat, 10));
  for (let i = 0; i < 4; i++) { const h = i * Math.PI / 2 + 0.3; add([[0, 0.02 * r + 0.02, 1.95], [0.01, 0.30 * r, 1.45], [0.02, 0.72 * r, 0.45], [0.02, 0.96 * r, -1.0], [0.02, 0.99 * r, -1.95], [0.02, 1.05 * r, -2.12], [0.02, 1.09 * r, -1.92]].map(q => at(h + q[0], q[1], q[2])), 0.026); }
  for (let i = 0; i < 8; i++) { const h = i * Math.PI / 4 + 0.68, s = i % 2 ? 1 : -1; add([[0, 0.02 * r + 0.02, 1.90], [0.05 * s, 0.42 * r, 1.62], [0.16 * s, 0.85 * r, 0.98], [0.24 * s, 0.96 * r, 0.30], [0.26 * s, 0.93 * r, -0.35], [0.22 * s, 0.84 * r, -0.62]].map(q => at(h + q[0], q[1], q[2])), 0.017); }
  add([[0, 0, 1.78], [0, 0, 2.12]].map(q => at(q[0], q[1], q[2])), 0.062); add([[0, 0, 2.10], [0, 0, 2.34], [0, 0.05, 2.46], [0, 0.12, 2.42], [0, 0.13, 2.32]].map(q => at(q[0], q[1], q[2])), 0.026); g.name = 'filter'; return g;
}
// a ringed graft with clot in it; open: from where to where it is cut open, in cm along it
export const ringed = (pts, r, open) => tube(pts, r, 0, style('ring', 0xe4e0d6, {open}), 40);
// a balloon along points: clear, with a cone at both ends. userData.k: how far it is filled (0 to 1)
export function balloon(pts, r) {
  const L = new THREE.CatmullRomCurve3(pts, false, 'centripetal').getLength(), cone = Math.min(L * 0.3, r * 1.7), k = {value: 1}, m = film(0xc3d3dc, {lo: 0.22}), own = m.onBeforeCompile;
  m.onBeforeCompile = sh => { own(sh); sh.uniforms.uK = k; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; uniform float uK;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed -= normal*aS.z*(1.0 - uK)*(1.0 - 0.0*aS.y);'); }; m.customProgramCacheKey = () => 'vas-balloon'; m.name = 'balloon';
  const x = tube(pts, t => { const e = Math.min(1, Math.min(t, 1 - t) * L / cone); return r * (0.16 + 0.84 * Math.pow(Math.sin(e * Math.PI / 2), 0.85)); }, 0, m, 40); x.name = 'balloon'; x.renderOrder = 5; x.userData.k = k; return x;
}
// bubbles of air: [x, y, z, radius] each
export function bubbles(list) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), film(0xe6eef2, {lo: 0.10, hi: 0.95, pow: 1.7}), list.length), M = new THREE.Matrix4(); list.forEach((b, i) => { M.makeScale(b[3], b[3], b[3]); M.setPosition(b[0], b[1], b[2]); m.setMatrixAt(i, M); }); m.frustumCulled = false; m.name = 'bubbles'; m.renderOrder = 6; return m;
}
// a thin clear skin: hardly seen from the front, bright at its rim. Also for bubbles of air
export function film(color, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06, transparent: true, depthWrite: false, opacity: 1}); m.name = 'film'; m.envMapIntensity = 1.3; const lo = (o.lo ?? 0.20).toFixed(2), hi = (o.hi ?? 0.92).toFixed(2);
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), ${(o.pow ?? 2.2).toFixed(1)}); diffuseColor.a = clamp(mix(${lo}, ${hi}, fr) + 0.5*max(0.0, dot(outgoingLight, vec3(0.333)) - 0.75), 0.0, 1.0);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'vas-film-' + lo + hi; return m;
}
