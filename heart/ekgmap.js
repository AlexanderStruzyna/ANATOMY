// The electrical map of the EKG section: on the real heart muscle, also on its cut faces, every point shows what it is doing at
// this moment. Bright yellow = firing now. Blue = asleep: it has just fired and cannot answer yet. Its own red = awake and ready.
// When the wave reaches a point is worked out by ekgwave.js; the picture is drawn by a few extra lines in the shaders of the wall
// (core.js calls S.plus while this map is on), so the rest of the simulator is not touched.
import {THREE, S, U} from './core.js?v=768';
import {N, N3, waves, unpack, depth, chamber, places} from './ekgwave.js?v=768';
import {EXTRA} from './rhythm.js?v=768';

const GL = `uniform highp sampler3D uEM; uniform vec4 uEA,uEV,uEX,uEC; vec2 eFire=vec2(0.0);
float eNo(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); vec4 a=vec4(0.0,157.0,113.0,270.0)+dot(i,vec3(1.0,157.0,113.0));
  vec4 b=fract(sin(a)*43758.5453), c=fract(sin(a+1.0)*43758.5453); vec4 m=mix(b,c,f.x); vec2 n=mix(m.xz,m.yw,f.y); return mix(n.x,n.y,f.z); }
void electric(inout vec3 col, vec3 p, float k){
  if(uEX.x<=0.0) return; vec3 q=(p+6.4)/12.8; if(any(lessThan(q,vec3(0.0)))||any(greaterThan(q,vec3(1.0)))) return;
  vec4 m=texture(uEM,q); bool ven=m.a>0.5; vec4 E=ven?uEV:uEA; float cyc=ven?uEC.y:uEC.x, wob=ven?uEC.w:uEC.z, apd=ven?uEX.z:uEX.y;
  float a0=E.x-m.r*E.z, a1=E.y-m.g*E.w;
  if(cyc>0.0){ a0=E.x-(atan(m.g-0.5,m.r-0.5)*0.159155)*cyc; if(wob>0.0) a0+=wob*cyc*(eNo(p*0.9+vec3(0.0,E.x*0.9,0.0))+0.6*eNo(p*1.9-vec3(E.x*1.3,0.0,0.0))); a0=mod(a0,cyc); a1=a0+cyc; }
  float age=a0>=0.0?a0:a1; if(age<0.0) return; k*=smoothstep(0.04,0.3,abs(m.a-0.5)*2.0)*uEX.x;   // the fibrous ring between atria and ventricles does not conduct
  float rec=ven?apd-uEX.w*m.b:apd, on=smoothstep(0.0,0.0025,age), fire=on*exp(-age*age/(ven?0.0004:0.0008)), edge=on*exp(-age*age/(ven?0.00005:0.0001)), zz=smoothstep(0.004,0.03,age)*(1.0-smoothstep(rec-0.035,rec+0.02,age));
  float l=dot(col,vec3(0.5,0.35,0.15)); col=mix(col, vec3(0.03,0.062,0.25)*(0.3+6.0*l), 0.84*zz*k); col=mix(col, vec3(0.95,0.40,0.05)*(0.25+3.2*l), 0.85*fire*k); eFire=vec2(fire,edge)*k; }
`;
U.uEM ||= {value:null}; for (const k of ['uEA', 'uEV', 'uEX', 'uEC']) U[k] ||= {value:new THREE.Vector4()};
const GLOW = '\n totalEmissiveRadiance += vec3(0.42,0.13,0.006)*eFire.x + vec3(0.75,0.52,0.14)*eFire.y;';
function plus(sh, kind) {
  Object.assign(sh.uniforms, {uEM:U.uEM, uEA:U.uEA, uEV:U.uEV, uEX:U.uEX, uEC:U.uEC}); let f = sh.fragmentShader; const cut = (a, b) => { if (!f.includes(a)) console.warn('electrical map: shader text not found', a); f = f.replace(a, b); };
  if (kind === 'cap') { cut('uniform vec4 uInf;\n', 'uniform vec4 uInf;\n' + GL); cut('rough = mix(0.5, 0.3, max(fb', 'electric(col, p, 1.0-fb); rough = mix(0.5, 0.3, max(fb'); }
  else { f = GL + f; if (kind === 'wall') cut('paceGlow = paceW(', 'electric(diffuseColor.rgb, vOP, gl_FrontFacing ? 1.0-0.7*fm : 1.0); paceGlow = paceW('); else cut('diffuseColor.rgb *= 0.9 + 0.15*vn(vOP*8.0);', 'diffuseColor.rgb *= 0.9 + 0.15*vn(vOP*8.0); electric(diffuseColor.rgb, vOP, 1.0);'); }
  cut('#include <emissivemap_fragment>', '#include <emissivemap_fragment>' + GLOW); sh.fragmentShader = f;
}

let G = null, map = null, tex = null, wait = null, fillOf = null, on = false; const cur = {a:['', ''], v:['', '']};
/** Loads the grid once. Resolves to true when the map can be shown. */
export const ready = () => wait ||= fetch(new URL('ekgmap.bin?v=1', import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => {
  G = unpack(b); map = waves(G, S.lmk); const D = new Uint8Array(N3 * 4);
  // the cubes just outside the wall take over the values of their neighbor, so that the picture is smooth up to the surface
  const src = new Int32Array(N3).fill(-1); let front = [...G.list]; for (const v of front) src[v] = v; const all = [...front];
  for (let k = 0; k < 3; k++) { const nx = []; for (const v of front) for (const d of [1, -1, N, -N, N * N, -N * N]) { const u = v + d; if (u >= 0 && u < N3 && src[u] < 0) { src[u] = src[v]; nx.push(u); } } all.push(...nx); front = nx; }
  fillOf = {all:Int32Array.from(all), src}; for (const v of all) { const x = G.b[src[v]]; D[4 * v + 2] = depth(x) * 255; D[4 * v + 3] = chamber(x) & 1 ? 255 : 0; }
  tex = new THREE.Data3DTexture(D, N, N, N); tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = tex.wrapR = THREE.ClampToEdgeWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true; U.uEM.value = tex; return true;
}).catch(e => { console.warn('electrical map', e); wait = null; return false; });
const soft = {};   // each wave as one byte for each cube (0 = where it starts, 255 = where it ends), smoothed a little; circling waves have two (cosine and sine)
function bytes(name) {
  return soft[name] ||= (() => { const {T, C, S:Sn, max, atria} = map(name), n2 = N * N, ok = v => G.b[v] && !(G.b[v] & 32) === atria, even = (F, k, o) => { const out = new Uint8Array(N3); for (const v of G.list) { if (!ok(v)) continue; let s = 2 * F[v], w = 2; for (const d of [1, -1, N, -N, n2, -n2]) if (ok(v + d)) { s += F[v + d]; w++; } out[v] = Math.max(0, Math.min(255, o + k * s / w)); } return out; };
    return T ? [even(T, 255 / max, 0)] : [even(C, 127, 127.5), even(Sn, 127, 127.5)]; })();
}
function put(group, slot, name) {   // group a or v, slot 0 = this beat, 1 = the beat before
  if (cur[group][slot] === name || !tex) return; const B = bytes(name), D = tex.image.data, {all, src} = fillOf, atria = group === 'a'; for (let i = 0; i < B.length; i++) { cur[group][slot + i] = i ? name + '~' : name; for (const v of all) { const s = src[v]; if (!(G.b[s] & 32) === atria) D[4 * v + slot + i] = B[i][s]; } } tex.needsUpdate = true;
}
/** Switches the drawing on or off. The first time the shaders compile, which takes a moment. */
export function show(v) {
  if (v === on) return; on = v; S.plus = v ? plus : null; for (const m of S.meshes) if (['wall', 'pap'].includes(m.userData.cat)) m.material.needsUpdate = true; if (!v) U.uEX.value.x = 0;
}
export const isOn = () => on;

/** One frame. W: {a:[now, before], v:[now, before]}, each {t: start of the wave, w: how long it runs, map: name}; or {cyc, wob} for a wave that never stops. */
export function frame(t, W, apdA, apdV, grad, strength = 1) {
  if (!on || !tex) return; U.uEX.value.set(strength, apdA, apdV, grad); const C = U.uEC.value;
  for (const [g, u] of [['a', U.uEA.value], ['v', U.uEV.value]]) { const [x, y] = W[g] || []; if (x?.map) put(g, 0, x.map); if (y?.map && !x?.cyc) put(g, 1, y.map); u.set(x ? t - x.t : -99, y ? t - y.t : -99, x?.w || 0.1, y?.w || 0.1); if (g === 'a') { C.x = x?.cyc || 0; C.z = x?.wob || 0; } else { C.y = x?.cyc || 0; C.w = x?.wob || 0; } }
}
