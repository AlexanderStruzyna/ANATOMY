// The sinus node from close by, for the EKG section: the crescent under the surface of the right atrium, where the large upper vein
// enters, with its sleeve of tough tissue, the few bridges into the muscle, its artery and its two nerves (lines from ekgwires.json).
// Between two beats the node charges itself up. The light in it climbs with this charge, and at the limit the node fires. The same
// charge is drawn as a curve under the strip (trace). When the node fires is worked out from the beats of the rhythm engine (clock).
import {THREE, S, U, get} from './core.js?v=1041';
import {fromOf} from './ekgflow.js?v=1172';

const LAG = 0.06, AP = 0.19, V0 = -62, LIM = -42, TOP = 6;   // the node fires 0.06 s before the P wave begins. Then: seconds asleep, and in mV the lowest point, the limit and the peak
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
/** Every time the sinus node fires. own: by itself (otherwise a wave from outside has set it off), out: the wave reaches the muscle. */
export function clock(eng, x) {
  const K = eng.kind, l = [], own = [], storm = (a, z) => { for (let k = Math.ceil(a / 0.38); k * 0.38 < z; k++) l.push({t:k * 0.38 + 0.09 * Math.sin(k * 12.99), own:0, out:0}); };
  if (['vf', 'asys'].includes(K) && !eng.beats.some(b => b.p != null)) return {l, T:1};
  for (const b of eng.beats) {
    if (b.p != null && !b.mute) { if (fromOf(b) === 'sa') { const e = {t:b.sf ?? b.p - LAG, own:1, out:1, d:b.sf != null ? b.p - b.sf : LAG}; l.push(e); own.push(e); } else l.push({t:b.p + 0.07, own:0, out:0}); }
    else if (b.q != null && !b.wide && (b.rp || b.loop || K === 'svt' || K === 'junc' && !eng.mods?.pdis)) l.push({t:b.q + (b.rp || 0.08) + 0.08, own:0, out:0});   // the wave comes from below
  }
  own.sort((a, b) => a.t - b.t); const gaps = own.slice(1).map((e, i) => e.t - own[i].t).sort((a, b) => a - b), T = gaps.length ? gaps[gaps.length >> 1] : 60 / Math.max(40, Math.min(100, eng.hr));
  if (x?.id === 'saexit' && !own.some(e => !e.out)) for (let i = 1; i < own.length; i++) { const d = own[i].t - own[i - 1].t, n = Math.round(d / T); for (let k = 1; k < n; k++) l.push({t:own[i - 1].t + d * k / n, own:1, out:0}); }   // it fired on time, but the way out was closed
  const a = eng.t - 12, z = eng.t + 2; if (K === 'af' || K === 'flutter') storm(a, z); for (const w of eng.fib || []) storm(w.a, w.z); if (eng.rhythm === 'sss') for (let k = Math.floor(a / 16); k <= Math.floor(z / 16); k++) storm(k * 16, k * 16 + 6.2);
  l.sort((p, q) => p.t - q.t); return {l:l.filter((e, i) => !i || e.t - l[i - 1].t > 0.1), T};
}
/** The state of the node at time t: v = voltage, c = share of the way to the limit, age = seconds since it fired, out = did that wave get out, d = how long it takes to get out, act = how hard the brake nerve works (0 to 1), gas = the other nerve. */
export function charge(C, t) {
  let a = null, b = null; for (const e of C.l) { if (e.t <= t) a = e; else { b = e; break; } } if (!a) return {v:V0, c:0, age:9, out:1, d:LAG, act:0.2, gas:0};
  const age = t - a.t, T = b ? b.t - a.t : C.T, own = !b || b.own, long = own && b && T > 1.55 * C.T && T > 1.4, act = clamp((T - 0.68) / 0.6), gas = clamp((0.82 - T) / 0.3), ap = Math.min(AP, T * 0.45), low = V0 - (long ? 8 : 5 * act);
  if (age < ap) { const k = age / ap; return {v:k < 0.09 ? LIM + (TOP - LIM) * k / 0.09 : TOP + (low - TOP) * ease((k - 0.09) / 0.91), c:0, age, out:a.out, d:a.d || LAG, act, gas}; }
  const s = own ? (age - ap) / (T - ap) : Math.min(0.9, (age - ap) / Math.max(0.2, C.T - ap)), f = Math.pow(clamp(s), long ? 3.4 : 1.15);
  return {v:low + (LIM - low) * f, c:f, age, out:a.out, d:a.d || LAG, act, gas};
}
/** The curve of the charge under the strip. S: {c: canvas context, w, t0, t1, mm}, y: top and h: height of its band. */
export function trace(S, C, y, h) {
  const {c, w, t0, mm} = S, X = t => (t - t0) * 25 * mm, k = (h - 24) / (TOP - V0 + 9), Y = v => y + 19 + (TOP - v) * k, lim = Y(LIM), tight = w < 520;
  c.fillStyle = '#0b0f13'; c.fillRect(0, y, w, h); c.save(); c.beginPath(); c.rect(0, y, w, h); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(0, lim); c.lineTo(w, lim); c.stroke(); c.setLineDash([]);
  c.strokeStyle = '#ffc861'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); for (let px = 0; px <= w; px += 1.5) { const p = Y(charge(C, t0 + px / (25 * mm)).v); px ? c.lineTo(px, p) : c.moveTo(px, p); } c.stroke();
  for (const e of C.l) { const p = X(e.t); if (p < 0 || p > w) continue; c.fillStyle = e.own ? e.out ? '#fff2c4' : '#ff5b4d' : '#8fa3b3'; c.beginPath(); c.arc(p + 1, Y(TOP) + 1, 3.4, 0, 7); c.fill(); }   // light = it fires and the wave gets out, red = the way out is closed, gray = set off from outside
  c.restore(); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '600 12px system-ui,sans-serif'; const put = (s, x, b, col) => { const m = c.measureText(s).width; c.fillStyle = '#0b0f13d9'; c.fillRect(x - 3, b - 11, m + 6, 15); c.fillStyle = col; c.fillText(s, x, b); }; put(tight ? 'Charge in the sinus node' : 'Charge in a cell of the sinus node', 6, y + 12, '#ffd98f'); const s = tight ? 'Limit' : 'Limit: here it fires'; put(s, w - c.measureText(s).width - 6, lim - 4, '#e6edf3');
}

// ------------------------------------------------------------ the node on the heart
const KIND = {sa:0, exit:1, vagus:2, symp:3, artery:4, sleeve:5}, uN = {value:new THREE.Vector4(0, 9, 1, 0)}, uB = {value:new THREE.Vector4()}, uW = {value:new THREE.Vector4()};   // uN: charge, seconds since it fired, does the wave get out, time. uB: work of the brake and of the gas nerve, shown or not. uW: artery, sleeve, how long the wave needs to get out
const HEAD = 'attribute float aT, aK, aD; attribute vec2 aF; varying float vT, vK, vD; varying vec2 vF; varying vec3 vL, vNm, vEy; uniform vec4 uN, uB, uW;\n';
const FRAG = `varying float vT, vK, vD; varying vec2 vF; varying vec3 vL, vNm, vEy; uniform vec4 uN, uB, uW; float fi = 0.0, fb1 = 0.0, nz = 0.0;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float v2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
// vF: way along the strand in cm, way around it (0 to 1). Fibers run along the strand, wind a little and cross each other.
vec3 nodeCol(){ vec3 c; float k = vK + 0.5, wv = 0.9*sin(vF.x*7.0 + vF.y*9.0) + 1.6*v2(vec2(vF.x*3.0, vF.y*5.0)); nz = v2(vL.xy*9.0 + vL.z*7.0);
  fb1 = 0.55*v2(vec2(vF.x*7.0, vF.y*46.0 + wv*2.0)) + 0.45*v2(vec2(vF.x*11.0 + 4.0, vF.y*70.0 - wv*3.4)); float fib = 0.62 + 0.72*fb1;
  if(k < 1.0){ float up = smoothstep(uN.x + 0.05, uN.x - 0.05, 1.0 - vT + 0.05*(nz - 0.5)), z = 1.0 - smoothstep(0.12, 0.34, uN.y); c = mix(vec3(0.40,0.22,0.16), vec3(0.68,0.50,0.36), smoothstep(0.3, 0.8, fb1))*(0.86 + 0.24*nz); c = mix(c, vec3(0.20,0.23,0.62)*fib, z*0.8); c = mix(c, vec3(0.95,0.36,0.03)*(0.30 + 0.85*fb1), up*0.85*step(0.001, uN.x)); fi = exp(-uN.y*uN.y/0.0016); c = mix(c, vec3(1.0,0.84,0.42)*(0.45 + 0.7*fb1), fi); }
  else if(k < 2.0){ float at = vD*0.6 + vT*(vD > 0.5 ? 0.4 : 0.6), a = uN.y - 0.012 - at*uW.z, w = uN.z > 0.5 ? 1.0 : 1.0 - smoothstep(0.16, 0.26, at); fi = step(0.0, a)*exp(-a*a/(0.0002 + 0.008*uW.z))*w; c = mix(vec3(0.42,0.13,0.09), vec3(0.74,0.40,0.28), fb1)*(0.85 + 0.3*nz); c = mix(c, vec3(0.22,0.23,0.60)*fib, step(0.0, a)*w*(1.0-smoothstep(0.1,0.26,a))*0.7); c = mix(c, vec3(1.0,0.72,0.28)*(0.6 + 0.7*fb1), fi); }
  else if(k < 4.0){ float br = k < 3.0 ? 1.0 : 0.0, act = br > 0.5 ? uB.x : uB.y, q = fract(vT*4.0 - uN.w*2.6), b = smoothstep(0.62, 0.95, q)*smoothstep(1.0, 0.96, q); c = mix(vec3(0.60,0.47,0.28), vec3(0.90,0.82,0.62), smoothstep(0.25, 0.75, 0.5 + 0.3*sin(vF.y*37.7 + 0.8*sin(vF.x*5.0)) + 0.4*(fb1 - 0.5))); vec3 l = br > 0.5 ? vec3(0.20,0.72,1.0) : vec3(1.0,0.42,0.12); c = mix(c, l, b*act); fi = b*act*0.9; }
  else if(k < 5.0) c = vec3(0.50,0.055,0.04)*(0.85 + 0.35*nz);
  else c = mix(vec3(0.42,0.20,0.16), vec3(0.76,0.62,0.52), smoothstep(0.35, 0.8, fb1))*(0.86 + 0.24*nz);
  return c; }
`;
function material(kind) {   // solid | halo (the light around what fires) | sleeve
  const M = kind === 'solid' ? new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.42, metalness:0, transparent:true, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4}) : kind === 'sleeve' ? new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.5, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2}) : new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending});
  M.clippingPlanes = window.__X3D.clip;
  M.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, {uN, uB, uW});
    sh.vertexShader = window.__X3D.deform.glsl + HEAD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position); vT = aT; vK = aK; vD = aD; vF = aF; vL = position; vNm = normalMatrix*normal; vEy = (modelViewMatrix*vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if(vK > 1.5 && vK < 2.5 && uB.z < 0.5 || vK > 2.5 && vK < 3.5 && uB.w < 0.5 || vK > 3.5 && vK < 4.5 && uW.x < 0.5) discard; vec3 nc = nodeCol(); float rim = abs(dot(normalize(vNm), normalize(vEy)));'
      + {solid:' diffuseColor.rgb = nc; if(vK < 0.5) diffuseColor.a = smoothstep(0.04, 0.42, rim + 0.5*(nz - 0.5)); if(vK > 0.5 && vK < 1.5 && vD > 0.5) diffuseColor.a = 1.0 - smoothstep(0.5, 1.0, vT);', sleeve:' diffuseColor = vec4(nc, uW.y*smoothstep(0.05, 0.75, rim + 0.7*(nz - 0.5)));', halo:' if(fi < 0.02) discard; fi *= smoothstep(0.0, 0.8, rim); diffuseColor = vec4((vK > 1.5 && vK < 2.5 ? vec3(0.2,0.6,1.0) : vK > 2.5 ? vec3(1.0,0.35,0.1) : vec3(1.0,0.6,0.15))*fi, (vK < 0.5 ? 0.42 : 0.55)*fi);'}[kind]);
    if (kind === 'solid') sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += nc*(vK < 0.5 ? 0.06 + 0.22*uN.x : 0.03) + nc*fi*(vK < 0.5 ? 0.45 : 0.6);'); };
  M.customProgramCacheKey = () => 'ekgnode-' + kind; return M;
}
// a flat band along the points: w = half its width, h = half its height, both along the way (0 to 1). nn: the direction out of the heart
// up: how far its middle line is lifted out of the muscle
function band(l, w, h, kind, up) {
  const n = l.p.length / 3, P = [], N = []; for (let i = 0; i < n; i++) { const p = new THREE.Vector3(l.p[3 * i] / 100, l.p[3 * i + 1] / 100, l.p[3 * i + 2] / 100), a = l.nn?.slice(3 * i, 3 * i + 3) || [0, 0, 0]; P.push(p); N.push(Math.hypot(...a) > 1 ? new THREE.Vector3(...a).normalize() : new THREE.Vector3(p.x + 3.6, 0, p.z + 0.65).normalize()); }
  const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'), m = Math.max(8, Math.round(c.getLength() / 0.07)), K = 14, len = c.getLength(), o = {P:[], N:[], T:[], K:[], D:[], F:[], I:[]}, p = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Vector3(), b = new THREE.Vector3(), nr = new THREE.Vector3();
  for (let i = 0; i <= m; i++) { const u = i / m, at = u * (n - 1), j = Math.min(n - 2, Math.floor(at)); c.getPoint(u, p); c.getTangent(u, t); nr.copy(N[j]).lerp(N[j + 1], at - j); nr.addScaledVector(t, -nr.dot(t)).normalize(); b.crossVectors(t, nr); const W = w(u), H = h(u); if (up) p.addScaledVector(nr, up(u));
    for (let g = 0; g <= K; g++) { const f = (g / K - 0.25) * 2 * Math.PI, cs = Math.cos(f), sn = Math.sin(f); o.P.push(p.x + b.x * cs * W + nr.x * sn * H, p.y + b.y * cs * W + nr.y * sn * H, p.z + b.z * cs * W + nr.z * sn * H); q.copy(b).multiplyScalar(cs / W).addScaledVector(nr, sn / H).normalize(); o.N.push(q.x, q.y, q.z); o.T.push(u); o.K.push(KIND[kind]); o.D.push(l.d || 0); o.F.push(u * len, g / K); if (i < m && g < K) { const x = i * (K + 1) + g, y = x + 1, z = x + K + 1; o.I.push(x, z, y, y, z, z + 1); } } }
  return o;
}
function mesh(list, kind) {
  const A = {P:[], N:[], T:[], K:[], D:[], F:[], I:[]}; for (const o of list) { const s = A.P.length / 3; for (const k of ['P', 'N', 'T', 'K', 'D', 'F']) for (const v of o[k]) A[k].push(v); for (const i of o.I) A.I.push(i + s); }
  const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(A.P, 3)); g.setAttribute('normal', F(A.N, 3)); g.setAttribute('aT', F(A.T, 1)); g.setAttribute('aK', F(A.K, 1)); g.setAttribute('aD', F(A.D, 1)); g.setAttribute('aF', F(A.F, 2)); g.setAttribute('aw', new THREE.BufferAttribute(new Uint8Array(A.P.length / 3 * 4), 4, true)); g.setIndex(A.I);
  const m = new THREE.Mesh(g, material(kind)); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = {sleeve:8, solid:9, halo:28}[kind]; return m;
}
let G = null;
const body = u => Math.max(0.12, Math.pow(Math.sin(Math.PI * clamp(0.06 + 0.9 * Math.pow(u, 0.8))), 0.75));   // thick in the upper part, with a long tail
/** Draws the node. lines: from ekgwires.json, see: the places that this step names (nerves and the artery are only drawn when it speaks of them). */
export function build(lines, see) {
  drop(); const by = k => lines.filter(l => l.k === k), sa = by('sa')[0]; if (!sa) return; G = new THREE.Group(); const L = [], H = [];
  const lift = u => 0.02 + 0.05 * body(u), sleeve = band(sa, u => 0.27 * body(u) + 0.1, u => 0.11 * body(u) + 0.03, 'sleeve', () => 0.02); L.push(band(sa, u => 0.25 * body(u), u => 0.14 * body(u) + 0.01, 'sa', lift)); H.push(band(sa, u => 0.4 * body(u), u => 0.24 * body(u), 'sa', lift));
  for (const l of by('exit')) { const r = l.d ? u => 0.032 - 0.016 * u : u => 0.055 - 0.018 * u; L.push(band(l, r, r, 'exit', l.d ? null : u => -0.12 * (1 - ease(u * 5)))); H.push(band(l, u => r(u) * 2 + 0.03, u => r(u) * 2 + 0.03, 'exit')); }
  for (const k of ['vagus', 'symp']) for (const l of by(k)) { const long = l.p.length > 40, r = u => (long ? 0.075 - 0.035 * u : 0.05 - 0.018 * u); L.push(band(l, r, r, k)); H.push(band(l, u => r(u) * 2.1, u => r(u) * 2.1, k)); }
  for (const l of by('artery')) { const r = u => 0.07 - 0.04 * u; L.push(band(l, r, r, 'artery', u => u > 0.42 ? -0.12 * ease((u - 0.42) * 6) : 0)); }
  G.add(mesh([sleeve], 'sleeve'), mesh(L, 'solid'), mesh(H, 'halo')); get().root.add(G); uB.value.z = see.has('vagus') ? 1 : 0; uB.value.w = see.has('symp') ? 1 : 0; uW.value.set(see.has('artery') ? 1 : 0, see.has('coat') ? 0.92 : 0.5, 0.05, 0);
}
export function drop() { if (G) { G.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); G.removeFromParent(); G = null; } }
/** One frame. force: a nerve that the step shows at work (1) or switched off (-1) whatever the rate is, {vagus: 1, symp: -1}. */
export function frame(C, t, force) { if (!G) return; const s = charge(C, t); uN.value.set(s.c, s.age, s.out ? 1 : 0, t); uW.value.z = Math.max(0.02, s.d - 0.012); const n = (k, a) => force[k] ? Math.max(0, force[k]) : a; uB.value.x = n('vagus', s.act); uB.value.y = n('symp', s.gas); }
