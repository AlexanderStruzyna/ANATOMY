// The wiring of the heart for the EKG section, drawn on the inner surface of the real model: three ways through the right atrium,
// the way over the roof to the left atrium, the AV node with its fast and its slow entrance, the bundle of His and the two bundle
// branches with their tree of fibers. Every line knows when the wave passes each of its points, so light runs through it in time
// with the strip: bright = firing, blue = asleep, cream = ready. Lines from ekgwires.json (tools/ekgmap/wires.mjs).
import {THREE, S, U, get} from './core.js?v=1030';

export const SEG = ['atr', 'bach', 'fast', 'slow', 'node', 'his', 'lbb', 'rbb', 'path'];   // the parts that get their own times
const SEC = {atr:1, bach:1, lbb:1, rbb:1};   // these carry seconds at each point; the others the share of the way (0 = the end toward the atria, 1 = the end toward the ventricles)
const V4 = (...a) => new THREE.Vector4(...a), uA = {value:SEG.map(() => V4(-99, -99, 1, 9))}, uB = {value:SEG.map(() => V4(-99, -99, 1, 9))}, uC = {value:SEG.map(k => V4(0.2, 0.2, 1, SEC[k] || 0))};
const n = SEG.length, HEAD = `attribute float aT, aS; varying float vT; varying vec4 vA, vB, vC; uniform vec4 uWa[${n}], uWb[${n}], uWc[${n}];\n`;
const FRAG = `varying float vT; varying vec4 vA, vB, vC; float fi=0.0, ed=0.0, zz=0.0;
// the wave can enter a line at both ends: the age of a point counts from the one that came first
float ageOf(vec4 W){ float a = vT > W.w ? -99.0 : W.x - vT*W.z, b = vC.w > 0.5 || 1.0-vT > W.w ? -99.0 : W.y - (1.0-vT)*W.z; return max(a,b); }
void wire(){ float a = ageOf(vA), apd = vC.x; if(a < 0.0){ a = ageOf(vB); apd = vC.y; } if(a < 0.0) return; float on = smoothstep(0.0, 0.002, a); fi = on*exp(-a*a/0.0005); ed = on*exp(-a*a/0.00006); zz = smoothstep(0.004, 0.03, a)*(1.0-smoothstep(apd-0.03, apd+0.015, a)); }
`;
function material(kind) {   // solid | halo (the light around the place that is firing) | ghost (seen through the muscle)
  const M = kind === 'solid' ? new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.42, metalness:0, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4}) : new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, depthWrite:false, depthTest:kind === 'halo', toneMapped:kind !== 'halo', blending:kind === 'halo' ? THREE.AdditiveBlending : THREE.NormalBlending});
  M.clippingPlanes = window.__X3D.clip;
  M.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, {uWa:uA, uWb:uB, uWc:uC});
    sh.vertexShader = window.__X3D.deform.glsl + HEAD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position); int sg = int(aS+0.5); vA = uWa[sg]; vB = uWb[sg]; vC = uWc[sg]; vT = aT;');
    sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n wire(); vec3 wc = vec3(0.78,0.60,0.30); wc = mix(wc, vec3(0.05,0.13,0.62), 0.92*zz); wc = mix(wc, vec3(1.0,0.55,0.10), fi);'
      + {solid:' diffuseColor.rgb = wc*vC.z;', halo:' diffuseColor = vec4(vec3(1.0,0.5,0.1)*fi*vC.z, 0.55*fi); if(fi < 0.01) discard;', ghost:' diffuseColor = vec4(wc*(0.7+1.2*fi)*vC.z, 0.34 + 0.4*fi);'}[kind]);
    if (kind === 'solid') sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.10,0.075,0.03)*vC.z + vec3(1.0,0.42,0.05)*fi + vec3(1.2,0.95,0.45)*ed;'); };
  M.customProgramCacheKey = () => 'ekgwire-' + kind; return M;
}
// a tube along the points with a changing thickness; u = the value of every point that tells the time
function tube(pts, u, rad, seg) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(6, Math.round(c.getLength() / 0.08)), K = 8, P = [], NN = [], T = [], I = [], F = c.computeFrenetFrames(n, false), p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const k = i / n, at = c.getUtoTmapping(k) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(at)), val = u[j] + (u[j + 1] - u[j]) * (at - j), r = rad(k); c.getPointAt(k, p); const a = F.normals[i], b = F.binormals[i];
    for (let h = 0; h < K; h++) { const w = h / K * 2 * Math.PI; q.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); P.push(p.x + q.x * r, p.y + q.y * r, p.z + q.z * r); NN.push(q.x, q.y, q.z); T.push(val); if (i < n) { const x = i * K + h, y = i * K + (h + 1) % K; I.push(x, y, x + K, y, y + K, x + K); } } }
  return {P, NN, T, I, seg};
}
function mesh(list, kind) {   // many tubes as one object
  const P = [], NN = [], T = [], Sg = [], I = []; for (const t of list) { const o = P.length / 3, k = SEG.indexOf(t.seg); for (const x of t.P) P.push(x); for (const x of t.NN) NN.push(x); for (const x of t.T) { T.push(x); Sg.push(k); } for (const i of t.I) I.push(i + o); }
  const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(NN, 3)); g.setAttribute('aT', F(T, 1)); g.setAttribute('aS', F(Sg, 1)); g.setAttribute('aw', new THREE.BufferAttribute(new Uint8Array(P.length / 3 * 4), 4, true)); g.setIndex(I);
  const m = new THREE.Mesh(g, material(kind)); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = {solid:9, halo:28, ghost:27}[kind]; return m;
}
let G = null, D = null, wait = null, own = null;
export const load = () => wait ||= fetch(new URL('ekgwires.json?v=2', import.meta.url)).then(r => r.json()).then(j => { D = j; return true; }).catch(e => { console.warn('wiring', e); wait = null; return false; });
/** A place of the detailed AV node: node, fast, slow, his, cs (the opening of the coronary sinus). */
export const at = k => D?.at[k] ? new THREE.Vector3(...D.at[k].map(x => x / 100)) : null;
const RAD = {atr:() => 0.032, bach:() => 0.032, fast:k => 0.034 - 0.006 * k, slow:k => 0.036 - 0.006 * k, node:k => 0.05 + 0.085 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.95 * k)), his:k => 0.062 - 0.008 * k};
/** Builds the wiring. path: true = with an extra pathway beside the mitral valve (points given by the caller) */
export function build(path) {
  drop(); if (!D) return null; G = new THREE.Group(); const L = [], X = [], halo = [], ghost = [], pts = l => { const a = []; for (let i = 0; i < l.p.length; i += 3) a.push(new THREE.Vector3(l.p[i] / 100, l.p[i + 1] / 100, l.p[i + 2] / 100)); return a; };
  for (const l of D.lines.filter(l => !l.nn).concat(path ? [{k:'path', n:1, d:0, p:path.flatMap(v => [v.x * 100, v.y * 100, v.z * 100])}] : [])) { const p = pts(l); let d = l.d; const w = p.map((x, i) => i ? d += x.distanceTo(p[i - 1]) : d), len = w[w.length - 1] - w[0], big = Math.sqrt(l.n), tr = l.k === 'lbb' || l.k === 'rbb';
    const u = tr ? w.map(x => -0.030 + x / 230) : SEC[l.k] ? w.map(x => x / 125) : w.map(x => (x - w[0]) / len), rad = tr ? k => (0.018 + 0.012 * big) * (1 - 0.42 * k) : RAD[l.k] || (() => 0.1);
    (l.k === 'path' ? X : L).push(tube(p, u, rad, l.k)); if (!tr || l.n > 3) halo.push(tube(p, u, k => rad(k) * 2 + 0.05, l.k)); if (['node', 'his', 'path'].includes(l.k) || tr && l.n > 9) ghost.push(tube(p, u, rad, l.k)); }
  G.add(mesh(L, 'solid'), mesh(halo, 'halo'), mesh(ghost, 'ghost')); if (X.length) { const m = mesh(X, 'solid'); m.material.clippingPlanes = null; G.add(m); } get().root.add(G); own ||= S.meshes.filter(m => m.userData.cat === 'node'); for (const m of own) m.userData.wasV ??= true; return G;
}
export function drop() { if (G) { G.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); G.removeFromParent(); G = null; } }
export const isOn = () => !!G, lines = () => D?.lines || [];
/** The wiring that shines through the muscle of the closed heart: on or off. */
export const ghost = v => { G?.traverse(o => { if (o.renderOrder === 27) o.visible = v; }); };
/** The passes of the wave through one part at time t: now and before = {a: start at the end toward the atria, b: start at the other end, d: seconds for the whole way, stop: share of the way it gets, apd: how long the part stays asleep}. */
export function time(seg, t, now, before, lit = 1) {
  const i = SEG.indexOf(seg), put = (v, x) => v.set(x?.a != null ? t - x.a : -99, x?.b != null ? t - x.b : -99, x?.d || 1, x?.stop ?? 9); put(uA.value[i], now); put(uB.value[i], before); uC.value[i].set(now?.apd || 0.22, before?.apd || 0.22, lit, SEC[seg] || 0);
}
