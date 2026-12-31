// "ECMO types": every common ECMO configuration on the real 3D body (the vascular simulator's BodyParts3D model).
// Each type has its own to-scale cannulas, bedside circuit (pump, membrane lung, tubing) and blood path. A small oxygen,
// CO2 and flow model drives everything that is drawn: the color of every vessel, the brain and the leg, the mixing zone in
// the aorta, the stretched left ventricle, wet lungs, the arterial line and the numbers. Text and values: ecmodata.js.
// One shared root file (not copied into the simulators). Loaded as <script type="module" src="../ecmo.js?v=N" data-sim="heart">.
// three.js and the body load only when the window first opens. window.EcmoTypes = {open(id, step), close, list}; ?ecmo=<id>[&estep=n].
import {TYPES, FILTERS, SOURCES} from './ecmodata.js?v=963';
const URLB = f => new URL(f, import.meta.url).href;
let T, Orbit, HT;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const byId = id => TYPES.find(t => t.id === id);

// ================= physiology: one consistent set of numbers for the whole picture =================
const KIND = {'vv-fj': 'vv', 'vv-ff': 'vv', 'vv-dl': 'vv', ecco2r: 'vv', vp: 'vp', 'va-ax': 'ax', 'va-cen': 'cen', vav: 'vav'};
export function solve(id, p) {
  const k = KIND[id] || 'fem', va = k !== 'vv' && k !== 'vp', CAP = 134, VO2 = 225, l = clamp(p.l), h = p.h;
  const s = {k, va}; let q = p.q, qa = 0, qv = 0, R = 0;
  if (va) { qv = k === 'vav' ? q * (p.ven || 0) : 0; qa = q - qv; } else qv = q;
  if (k === 'vv') {
    const base = id === 'vv-ff' ? .17 : id === 'vv-dl' ? (p.mal ? .5 : .08) : id === 'ecco2r' ? .05 : .16;
    R = clamp(base * (q / 4.5) * (p.d == null ? 1 : Math.exp((12 - p.d) / 9)), 0, .75);
  } else if (k === 'vp') R = .02; else if (k === 'vav') R = .12;
  // native left heart output
  let qn = va ? Math.max(0, Math.min(h * 5.5 * (1 - .09 * qa), 6.9 - qa)) : 5.5 * Math.max(.25, h);
  if (va && h < .12 && qa > 2) qn *= clamp((h - .03) / .09) * .6;
  if (va && h < .1 && qa < .5) qn = .9;               // chest compressions
  const imp = id === 'ecpella' && p.vent ? 1.9 : 0;    // blood the Impella moves from the LV to the ascending aorta
  const Qlv = qn + imp, Q = Qlv + qa;
  // stretched LV: circuit pressure against a heart that can not eject, unless it is vented
  const ventK = !p.vent ? 1 : id === 'ecpella' || id === 'lava' || id === 'va-cen' ? .06 : .55;
  s.dist = va ? clamp((qa - 1.6) / 2.6) * clamp((.36 - h) / .3) * ventK : k === 'vp' ? clamp((.45 - h) / .3) * clamp(q / 4) : 0;
  s.edema = Math.max(clamp(s.dist * 1.1 - .15), p.wet ? .75 : 0);
  const lung = (id === 'ecco2r' ? .52 + 1.2 * l : l) * (1 - .75 * s.edema);   // ECCO2R patients: the problem is mostly CO2, the ventilator still oxygenates
  let sv = .65, sn = .9, pa = .65, mean = .9;
  const back = va ? 0 : Math.min(q * (1 - R), Qlv * .97), backV = k === 'vav' ? Math.min(qv * (1 - R), Qlv * .97) : 0;
  const o2 = id === 'ecco2r' ? .32 : 1;                // part of the small ECCO2R flow that adds useful oxygen
  for (let i = 0; i < 80; i++) {
    const b = (back + backV) * o2; pa = Qlv > .05 ? (b + (Qlv - b) * sv) / Qlv : sv;
    sn = lung + (1 - lung) * pa; sn = Math.min(.995, sn);
    mean = Q > 0 ? (Qlv * sn + qa) / Q : sn;
    sv = mix(sv, clamp(mean - VO2 / (Math.max(.6, Q) * CAP), .12, .9), .5);
  }
  // who gets whose blood: arteries in the order they leave the aorta (share of total flow)
  const f = Q > 0 ? Qlv / Q : 1, seg = (lo, hi) => { if (!va) return sn; const w = clamp((f - lo) / (hi - lo)); return w * sn + (1 - w) * 1; };
  const bl = Q > 0 ? (Qlv * sn + qa) / Q : sn;
  Object.assign(s, k === 'cen' ? {cor: bl, rarm: bl, rbr: bl, lbr: bl, larm: bl, gut: bl, leg: bl}
    : k === 'ax' ? {cor: seg(0, .05) * .5 + sn * .5, rarm: 1, rbr: mix(1, bl, .2), lbr: bl, larm: bl, gut: bl, leg: bl}
    : {cor: seg(0, .05), rarm: seg(.05, .12), rbr: seg(.12, .2), lbr: seg(.2, .28), larm: seg(.28, .35), gut: seg(.35, .7), leg: seg(.7, 1)});
  s.asc = k === 'cen' ? bl : Qlv < .05 ? 1 : sn;
  const cpr = va && qa < .5;
  if (cpr) { for (const key of ['cor', 'rarm', 'rbr', 'lbr', 'larm', 'gut', 'leg', 'asc']) s[key] = .45; sv = .22; sn = .45; pa = .22; }
  let drain = R + (1 - R) * sv; if (id === 'lava' && p.vent) drain = .68 * sv + .32 * sn;
  const vaN = 4.3 * (.32 + .68 * l) * (id === 'ecco2r' ? 1.217 : 1), vaM = (p.sw ?? 3) * (id === 'ecco2r' ? .31 : .62) * q / (q + 1.2) * (p.clot ? .3 : 1);   // a clotted membrane clears much less CO2
  s.co2 = cpr ? 80 : clamp(172 / (vaN + vaM), 22, 120); s.ph = clamp(7.4 - .0075 * (s.co2 - 40), 6.95, 7.55);
  s.map = cpr ? 35 : clamp(22 + 10 * Q, 25, 98); s.pp = cpr ? 18 : clamp(11.5 * qn, 0, 48) + (id === 'va-iabp' && p.vent ? 12 : 0);
  if (s.pp < 3) s.pp = 1.5; s.la = Math.round(9 + 24 * s.dist + (cpr ? 8 : 0));
  Object.assign(s, {q, qa, qv, R, qn, imp, Qlv, Q, f, sv, sn, pa, drain, lung, cpr, av: qn > .15, foot: va ? (id === 'va-cen' || id === 'va-ax' ? 1 : p.dpc ? 1 : .22) : 1,
    chat: p.one || p.tamp ? 1 : 0, eff: (back + backV) / Math.max(.1, Qlv)});
  return s;
}
// saturation -> color of blood, realistic but with enough contrast to compare 100, 85 and 65%
const RAMP = [[.2, 0x140c22], [.45, 0x26112f], [.6, 0x391232], [.7, 0x521231], [.8, 0x7a122c], [.88, 0x9c1226], [.95, 0xc4141f], [1, 0xe0201c]];
function satCol(s, out) { let i = 0; while (i < RAMP.length - 2 && RAMP[i + 1][0] < s) i++; const [a, ca] = RAMP[i], [b, cb] = RAMP[i + 1]; return (out || new T.Color()).set(ca).lerp(new T.Color(cb), clamp((s - a) / (b - a))); }

// ================= the body =================
const HO = [2.0, 123.7, 12.19];   // heart simulator coordinates -> this body
let H3, V, W = null, BODY = null;
const VW = {   // view boxes [min, max, direction]
  full: [[-60, 44, 0], [24, 163, 24], [-.12, .04, 1]], upper: [[-31, 76, 0], [27, 164, 20], [0, .04, 1]], trunk: [[-17, 74, 0], [16, 148, 20], [-.12, .03, 1]],
  chest: [[-13, 108, 0], [13, 138, 20], [-.1, .06, 1]], heart: [[-6.5, 115.5, 6], [9.5, 133.5, 18], [-.06, .05, 1]], neck: [[-19, 117, 0], [7, 149, 20], [-.35, .08, 1]],
  groin: [[-15, 70, 0], [15, 101, 20], [0, .02, 1]], leg: [[-14, 2, 0], [15, 100, 20], [.12, .03, 1]], aorta: [[-14, 84, 0], [14, 140, 18], [-.28, .04, 1]], memb: [[-60, 68, 0], [-38, 93, 26], [.2, .06, 1]], circuit: [[-68, 46, 0], [-34, 106, 30], [.25, .1, 1]]};
const NEED = new Set(['asc', 'arch', 'desc', 'bct', 'svc', 'ivc', 'ra_R', 'ra_L', 'rv_R', 'rv_L', 'celiac', 'sma', 'ima', 'basilar', 'rhv', 'mhv', 'lhv']);
const SIDE = ['cca', 'ica', 'vert', 'mca', 'sub', 'ax', 'brach', 'rad', 'uln', 'cia', 'eia', 'iia', 'cfa', 'sfa', 'pfa', 'pop', 'ata', 'tpt', 'pta', 'pera', 'ij', 'iju', 'bcv', 'scv', 'axv', 'brv', 'civ', 'eiv', 'iiv', 'cfv', 'fv', 'popv', 'ptv'];
for (const k of SIDE) { NEED.add(k + '_R'); NEED.add(k + '_L'); }

async function libs() {
  if (T) return;
  const base = URLB('nervous-system/'); T = await import(base + 'three.module.min.js'); ({OrbitControls: Orbit} = await import(base + 'OrbitControls.js'));
  HT = await import(URLB('heart3d.js?v=5&own=ecmo'));      // a copy of its own: this window draws with a graphics context of its own
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); H3 = (x, y, z) => V(x + HO[0], y + HO[1], z + HO[2]);
}
const U = {t: {value: 0}, dist: {value: 0}, beat: {value: 0}, sq: {value: 0}, edema: {value: 0}, clv: {value: null}, cut: {value: 1}, cutZ: {value: 12.35}};
const NOISE = `float hs(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.03+3.1)*.3+vn(p*4.07+7.7)*.2;}`;
// tissue you can see into: clear where you look straight through, solid at the edges
function glass(m, a0, a1, key, extra = '', heart = false) {
  m.transparent = true; m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {uT: U.t, uDist: U.dist, uBeat: U.beat, uSq: U.sq, uEd: U.edema, uCLV: U.clv, uA0: m.userData.a0, uA1: m.userData.a1, uK: m.userData.k});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uDist,uBeat,uSq; uniform vec3 uCLV;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (heart ? HEARTV : '')).replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uT,uEd,uA0,uA1,uK;' + NOISE)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.7); diffuseColor.a=mix(uA0,uA1,fr); ${extra} diffuseColor.a*=uK;\n#include <opaque_fragment>`);
  };
  m.userData.a0 = {value: a0}; m.userData.a1 = {value: a1}; m.userData.k = {value: 1}; m.customProgramCacheKey = () => 'ecmo-' + key; m.depthWrite = false; return m;
}
const HEARTV = `{ vec3 d=transformed-uCLV; float g=exp(-dot(d,d)/14.); float r=length(d)+.001; transformed+=d/r*uDist*1.15*g; transformed-=d*g*.13*uBeat*uSq; transformed-=(transformed-uCLV)*(1.-g)*.018*uBeat; }`;
function heartMat(side) {   // the heart of the heart simulator (heart3d.js), cut open at the plane z = cutZ; it swells, squeezes and fails with the numbers of this window
  const m = new T.MeshPhysicalMaterial({color: 0xffffff, roughness: .5, clearcoat: .45, clearcoatRoughness: .4, side, envMapIntensity: .7});
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, {uDist: U.dist, uBeat: U.beat, uSq: U.sq, uCLV: U.clv, uCut: U.cut, uCZ: U.cutZ});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uDist,uBeat,uSq; uniform vec3 uCLV;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uCut,uCZ;');
    HT.wear(sh, {at: HO, move: 'transformed=P; ' + HEARTV, cut: true});
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() {\n if(uCut>.5&&vWp.z>uCZ)discard;');
  };
  m.customProgramCacheKey = () => 'ecmo-heart' + side; return m;
}
const sampler = (pts, n) => { const c = new T.CatmullRomCurve3(pts, false, 'centripetal', .4); return c.getSpacedPoints(n); };
function loft(P, R, seg = 14) {   // tube with a changing radius
  const n = P.length, pos = [], nor = [], uv = [], idx = [], si = []; let nn = V(0, 0, 1), L = 0;
  for (let i = 0; i < n; i++) { const t = P[Math.min(n - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); if (!i && Math.abs(t.z) > .9) nn.set(1, 0, 0); nn.addScaledVector(t, -nn.dot(t)).normalize(); const b = t.clone().cross(nn);
    if (i) L += P[i].distanceTo(P[i - 1]);
    for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, x = nn.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); nor.push(x.x, x.y, x.z); const r = typeof R === 'number' ? R : R[i]; pos.push(P[i].x + x.x * r, P[i].y + x.y * r, P[i].z + x.z * r); uv.push(L, j / seg); si.push(i); }
    if (i) for (let j = 0; j < seg; j++) { const a = (i - 1) * (seg + 1) + j, c = a + seg + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.userData.si = si; return g;
}
function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), ix = new Uint32Array(ni); let a = 0, b = 0;
  for (const g of list) { p.set(g.attributes.position.array, a * 3); n.set(g.attributes.normal.array, a * 3); const I = g.index.array; for (let i = 0; i < I.length; i++) ix[b + i] = I[i] + a; a += g.attributes.position.count; b += I.length; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(new T.BufferAttribute(ix, 1));
  for (const k of ['hb', 'hc']) if (list.every(q => q.attributes[k])) { const c = new Uint8Array(nv * 4); let o = 0; for (const q of list) { c.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(c, 4, true)); }
  return g;
}
// neighbouring vessel segments come from different sources and meet at a hard corner: round each joint over a few cm
function relax(P, n) { let a = P.map(p => p.clone()); for (let k = 0; k < n; k++) { const b = a.map(p => p.clone()); for (let i = 1; i < a.length - 1; i++) b[i].multiplyScalar(.5).addScaledVector(a[i - 1], .25).addScaledVector(a[i + 1], .25); a = b; } return a; }
function easeJoints(ch) {
  const all = [], rad = [], joints = []; ch.forEach((v, i) => { v.P.forEach((p, j) => { all.push(p); rad.push(v.R[j]); }); if (i < ch.length - 1) joints.push(all.length - .5); });
  const S = relax(all, 60); let rr = rad.slice(); for (let k = 0; k < 40; k++) rr = rr.map((r, i) => i && i < rr.length - 1 ? r / 2 + (rr[i - 1] + rr[i + 1]) / 4 : r);
  let i = 0; for (const v of ch) { const D = v.P.map(p => { const w = Math.max(0, ...joints.map(j => Math.exp(-(((i - j) * .4 / 3.4) ** 2)))), d = S[i].clone().sub(p).multiplyScalar(w); if (!v.mesh) v.R[v.P.indexOf(p)] = mix(rad[i], rr[i], w); i++; return d; });
    if (v.mesh) { const A = v.g.attributes.position, q = V(); for (let k = 0; k < A.count; k++) { q.fromBufferAttribute(A, k); let b = 0, e = 1e9; for (let j = 0; j < v.P.length; j++) { const f = v.P[j].distanceToSquared(q); if (f < e) { e = f; b = j; } } q.add(D[b]); A.setXYZ(k, q.x, q.y, q.z); } v.g.computeVertexNormals(); }
    v.P = v.P.map((p, j) => p.clone().add(D[j])); }
}
async function loadBody(prog) {
  if (BODY) return BODY;
  const meta = await (await fetch(URLB('vascular/meta.json?v=5'))).json(), VJ = await (await fetch(URLB('vascular/vessels.json?v=5'))).json();
  let buf = null;
  try { buf = await (await import(URLB('vascular/meshpack.js?v=800'))).unpackMesh(URLB('vascular/vasc.mpk?v=8'), prog); } catch (e) { console.warn('ecmo pack', e); }
  if (!buf) buf = await (await fetch(URLB('vascular/vasc.bin?v=5'))).arrayBuffer();
  const parts = []; let off = 0;
  for (const p of meta.parts) {
    const o0 = off; off += p.v * 6; const o1 = off; off += p.t * 6; const o2 = off; if (p.a) { off += p.v * p.a; if (off % 2) off++; }
    const want = ['skin', 'heart', 'cor', 'cv', 'lung', 'pa', 'pv', 'brain'].includes(p.c) || p.c === 'ves' && NEED.has(p.ves) || (p.c === 'bone' || p.c === 'cart') && p.hi[1] > 26 && !(Math.abs(p.lo[0]) > 21 && p.hi[1] < 84) || /kidney|Liver/.test(p.n);
    if (!want) continue;
    const q = new Uint16Array(buf, o0, p.v * 3), pos = new Float32Array(p.v * 3), s = [0, 1, 2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.lo[k] + q[i * 3 + k] * s[k];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf.slice(o1, o1 + p.t * 6)), 1)); g.computeVertexNormals(); if (['heart', 'cor', 'cv'].includes(p.c)) HT.dress(T, g, new Uint8Array(buf, o2, p.v * p.a), p.a); parts.push({...p, g});
  }
  const ves = {}, raw = [];
  for (const d of VJ.v) { if (!NEED.has(d.k)) continue; const pts = d.pts.map(a => V(...a)), n = Math.max(6, Math.round(pts.reduce((s, p, i) => i ? s + p.distanceTo(pts[i - 1]) : 0, 0) / .4));
    const P = pts.length > 2 ? sampler(pts, n) : [...Array(n + 1)].map((_, i) => pts[0].clone().lerp(pts.at(-1), i / n)), R = P.map((_, i) => { const x = i / n * (d.r.length - 1), j = Math.min(d.r.length - 2, Math.floor(x)); return d.r.length < 2 ? d.r[0] : mix(d.r[j], d.r[j + 1], x - j); });
    const mp = parts.find(p => p.c === 'ves' && p.ves === d.k); raw.push(ves[d.k] = {k: d.k, n: d.n, kind: d.kind, P, R, g: mp?.g, mesh: !!mp}); }
  for (const x of ['R', 'L']) for (const c of ['cia eia cfa sfa pop', 'fv cfv eiv civ', 'sub ax brach', 'brv axv scv']) easeJoints(c.split(' ').map(k => ves[k + '_' + x]).filter(Boolean));
  for (const v of raw) if (!v.mesh) v.g = loft(v.P, v.R.map(r => Math.max(r, .13)), 10);
  return BODY = {parts, ves};
}
const vp = (k, u) => { const P = W.B.ves[k].P; return P[Math.round(clamp(u) * (P.length - 1))].clone(); };
const run = (k, a, b) => { const P = W.B.ves[k].P, n = P.length - 1, i0 = Math.round(a * n), i1 = Math.round(b * n), o = []; for (let i = i0; i0 <= i1 ? i <= i1 : i >= i1; i += i0 <= i1 ? 2 : -2) o.push(P[i].clone()); return o; };
const yU = (k, y) => { const P = W.B.ves[k].P; let b = 0; P.forEach((p, i) => { if (Math.abs(p.y - y) < Math.abs(P[b].y - y)) b = i; }); return b / (P.length - 1); };
const thin = pts => pts.filter((p, i) => !i || p.distanceTo(pts[i - 1]) > .25);

// ================= scene =================
function makeWorld(cv) {
  const renderer = new T.WebGLRenderer({canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance'}); renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  import(URLB('vascular/perf.js?v=750')).then(m => m.tune && m.tune(renderer)).catch(() => {});
  HT.ready(T, renderer);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .5, 2500), controls = new Orbit(camera, cv); controls.enableDamping = true; controls.dampingFactor = .1; controls.minDistance = 8; controls.maxDistance = 700; controls.zoomToCursor = true;
  const bc = document.createElement('canvas'); bc.width = bc.height = 256; const g = bc.getContext('2d'), gr = g.createRadialGradient(128, 105, 8, 128, 128, 190); gr.addColorStop(0, '#1b2836'); gr.addColorStop(.55, '#0e151d'); gr.addColorStop(1, '#05080b'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const bt = new T.CanvasTexture(bc); bt.colorSpace = T.SRGBColorSpace; scene.background = bt;
  const es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.MeshBasicMaterial({color: 0x1c2024, side: T.BackSide})));
  for (const [x, y, z, w, h, k] of [[0, 32, 26, 44, 16, 3], [-38, 12, -8, 12, 34, 1.5], [36, 6, 14, 14, 28, 1.1]]) { const b = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(k, k * .98, k * .94), side: T.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b); }
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .03).texture; pm.dispose();
  scene.add(new T.HemisphereLight(0xdfeaff, 0x33241f, .75)); const key = new T.DirectionalLight(0xfff2e4, 2); key.position.set(70, 190, 200); scene.add(key); const rim = new T.DirectionalLight(0xa9cdff, 1.3); rim.position.set(-120, 150, -160); scene.add(rim);
  W = {renderer, scene, camera, controls, cv, labels: [], paths: [], fly: null, B: null, vm: {}, spin: [], cutOn: true};
  U.clv.value = H3(3.0, -2.3, .3);
}
function buildBody() {
  const {scene, B} = W, by = c => B.parts.filter(p => p.c === c), add = (g, m, ro) => { const x = new T.Mesh(g, m); x.renderOrder = ro; scene.add(x); return x; };
  W.skin = add(by('skin')[0].g, glass(new T.MeshStandardMaterial({color: 0xe2b196, roughness: .6}), .015, .34, 'skin'), 40);
  W.bone = add(merge(B.parts.filter(p => p.c === 'bone' || p.c === 'cart').map(p => p.g)), glass(new T.MeshStandardMaterial({color: 0xe9dfc8, roughness: .7}), .05, .34, 'bone'), 30);
  W.organ = add(merge(B.parts.filter(p => p.c === 'organ').map(p => p.g)), glass(new T.MeshPhysicalMaterial({color: 0x8a4038, roughness: .5, clearcoat: .4}), .07, .4, 'organ'), 12);
  W.brain = add(merge(by('brain').map(p => p.g)), new T.MeshPhysicalMaterial({color: 0xd08a86, roughness: .5, clearcoat: .5, transparent: true, opacity: .92}), 8);
  W.lung = add(merge(by('lung').map(p => p.g)), glass(new T.MeshPhysicalMaterial({color: 0xe7a3a5, roughness: .55, side: T.FrontSide}), .06, .42, 'lung', 'float pt=smoothstep(.42,.62,fbm(vWp*.55+2.)); diffuseColor.a+=uEd*(.18+.42*pt); outgoingLight=mix(outgoingLight,outgoingLight*.55+vec3(.42,.25,.25),uEd*pt);'), 14);
  W.pa = add(by('pa')[0].g, glass(new T.MeshPhysicalMaterial({color: 0x5a2a60, roughness: .3, clearcoat: .8}), .2, .75, 'pa'), 10); W.pv = add(by('pv')[0].g, glass(new T.MeshPhysicalMaterial({color: 0xb02020, roughness: .3, clearcoat: .8}), .12, .6, 'pv'), 9);
  const hg = by('heart')[0].g; W.heart = add(merge([hg, ...by('cor').map(p => p.g), ...by('cv').map(p => p.g)]), heartMat(T.DoubleSide), 2);
  // solid cut face: stencil count of the clipped wall, then a flat plane of cut muscle
  const st = (side, op) => { const m = new T.MeshBasicMaterial({colorWrite: false, depthWrite: false, depthTest: false, side, stencilWrite: true, stencilFunc: T.AlwaysStencilFunc, stencilZPass: op, stencilFail: op, stencilZFail: op});
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, {uDist: U.dist, uBeat: U.beat, uSq: U.sq, uCLV: U.clv, uCZ: U.cutZ}); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZ; uniform float uDist,uBeat,uSq; uniform vec3 uCLV;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + HEARTV).replace('#include <project_vertex>', '#include <project_vertex>\nvZ=(modelMatrix*vec4(transformed,1.)).z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZ; uniform float uCZ;').replace('#include <color_fragment>', 'if(vZ>uCZ)discard;'); }; m.customProgramCacheKey = () => 'ecmo-st'; return m; };
  W.st1 = add(hg, st(T.BackSide, T.IncrementWrapStencilOp), 2.1); W.st2 = add(hg, st(T.FrontSide, T.DecrementWrapStencilOp), 2.1);
  const cm = new T.MeshPhysicalMaterial({color: 0xffffff, roughness: .38, clearcoat: .7, clearcoatRoughness: .3, stencilWrite: true, stencilFunc: T.NotEqualStencilFunc, stencilRef: 0, stencilZPass: T.ReplaceStencilOp, stencilFail: T.ReplaceStencilOp, stencilZFail: T.ReplaceStencilOp});
  cm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;' + NOISE + HT.CUT).replace('#include <color_fragment>', `diffuseColor.rgb=pow(heartCut(vWp-vec3(${HO.map(x => x.toFixed(2)).join(',')})),vec3(2.2));`); }; cm.customProgramCacheKey = () => 'ecmo-cap';
  W.cap = add(new T.PlaneGeometry(26, 26), cm, 2.2); W.cap.position.set(2, 123.7, U.cutZ.value - .005);
  // aortic valve: three cusps that open with each beat only if the left ventricle can push them
  W.cusps = []; const av = H3(-1.0, 1.75, .15), axis = V(-.25, .9, .2).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), axis), avg = new T.Group(); avg.position.copy(av); avg.quaternion.copy(q);
  for (let i = 0; i < 3; i++) { const pv = new T.Group(); pv.rotation.y = i * Math.PI * 2 / 3; const c = new T.Mesh(new T.SphereGeometry(.95, 16, 8, -.95, 1.9, 1.15, .55), new T.MeshPhysicalMaterial({color: 0xf1ddc8, roughness: .35, clearcoat: .6, side: T.DoubleSide})); const h = new T.Group(); h.position.set(0, 0, .95); c.position.set(0, -.35, -.95); h.add(c); pv.add(h); avg.add(pv); W.cusps.push(h); }
  avg.traverse(o => { o.renderOrder = 3; }); scene.add(avg); W.av = av;
  // vessels: see-through walls whose color follows the saturation of the blood inside
  for (const k in B.ves) { const v = B.ves[k], n = v.g.attributes.position.count, art = v.kind === 'a'; v.g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); if (!v.g.attributes.normal) v.g.computeVertexNormals();
    const big = v.R.reduce((a, b) => a + b, 0) / v.R.length > .33, m = glass(new T.MeshPhysicalMaterial({color: 0xffffff, vertexColors: true, roughness: .3, clearcoat: .8, clearcoatRoughness: .2}), big ? .3 : .62, big ? .92 : 1, 'ves'); v.m = add(v.g, m, art ? 11 : 10); v.sat = -1; }
  // position of each aortic vertex along the aorta (0 = valve, 1 = bifurcation) for the mixing zone
  const ao = [...B.ves.asc.P, ...B.ves.arch.P.slice(1), ...B.ves.desc.P.slice(1)], L = [0]; for (let i = 1; i < ao.length; i++) L.push(L[i - 1] + ao[i].distanceTo(ao[i - 1])); W.ao = ao; W.aoL = L.map(x => x / L.at(-1));
  const at = p => { let b = 0, d = 1e9; for (let i = 0; i < ao.length; i++) { const e = ao[i].distanceToSquared(p); if (e < d) { d = e; b = i; } } return W.aoL[b]; };
  for (const k of ['asc', 'arch', 'desc']) { const g = B.ves[k].g, P = g.attributes.position, a = new Float32Array(P.count), p = V(); for (let i = 0; i < P.count; i++) a[i] = at(p.fromBufferAttribute(P, i)); B.ves[k].au = a; }
  W.archU = [at(vp('bct', 0)), at(vp('cca_L', 0)), at(vp('sub_L', 0))];
  W.ring = new T.Mesh(new T.TorusGeometry(1.25, .13, 12, 40), new T.MeshBasicMaterial({color: 0xffe37a, transparent: true, opacity: .95, depthTest: false})); W.ring.renderOrder = 50; scene.add(W.ring);
  // red cells
  const pr = [[0, .035], [.45, .045], [.75, .1], [.95, .06], [1, 0], [.95, -.06], [.75, -.1], [.45, -.045], [0, -.035]].map(a => new T.Vector2(...a));
  W.rbc = new T.InstancedMesh(new T.LatheGeometry(pr, 14), new T.MeshPhysicalMaterial({color: 0xffffff, roughness: .35, clearcoat: .6}), 1500); W.rbc.frustumCulled = false; W.rbc.renderOrder = 5; W.rbc.instanceColor = new T.InstancedBufferAttribute(new Float32Array(4500), 3); scene.add(W.rbc);
  W.dev = new T.Group(); scene.add(W.dev);
}
const aoAt = u => { const L = W.aoL; let i = 0; while (i < L.length - 2 && L[i + 1] < u) i++; return W.ao[i].clone().lerp(W.ao[i + 1], clamp((u - L[i]) / (L[i + 1] - L[i] || 1))); };
// share of flow carried by the native heart -> where the two streams meet along the aorta
const mixU = f => { const [a, , c] = W.archU; return f <= .05 ? mix(0, a * .75, f / .05) : f < .35 ? mix(a * .75, c + .02, (f - .05) / .3) : mix(c + .02, 1, (f - .35) / .65); };

// ================= hardware =================
let TX = {};
function tex() {
  if (TX.flow) return TX;
  const mk = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; if (rep) t.repeat.set(...rep); t.anisotropy = 4; return t; };
  TX.flow = mk(256, 64, (g, w, h) => { g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, w, h); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 240; i++) { const x = r() * w, y = r() * h, l = 8 + r() * 34; g.fillStyle = r() > .45 ? 'rgba(255,255,255,.55)' : 'rgba(90,90,90,.35)'; for (const o of [0, -w]) { g.beginPath(); g.ellipse(x + o, y, l / 2, 1 + r() * 1.6, 0, 0, 7); g.fill(); } } }, [.22, 1]);
  TX.wire = mk(32, 8, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#7d8790'; g.fillRect(0, 0, 9, h); g.fillStyle = '#eef3f6'; g.fillRect(3, 0, 3, h); }, [5, 1]);
  TX.fiber = mk(128, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#4a1a44'); q.addColorStop(.45, '#86183a'); q.addColorStop(1, '#de211c'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 3) { g.fillStyle = 'rgba(255,235,225,.28)'; g.fillRect(0, i, w, 1); } for (let i = 0; i < w; i += 8) { g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(i, 0, 2, h); } });
  return TX;
}
const steel = () => new T.MeshStandardMaterial({color: 0xc6ced6, metalness: .9, roughness: .28}), clear = (o = .2) => new T.MeshPhysicalMaterial({color: 0xe9f5ff, roughness: .06, clearcoat: 1, transparent: true, opacity: o, depthWrite: false}), plast = c => new T.MeshPhysicalMaterial({color: c, roughness: .4, clearcoat: .5});
// one blood line: blood column with streaming texture plus a clear wall (wire-wound where it is a cannula inside the body, so it bends but cannot kink)
function line(pts, r, sat, o = {}) {
  pts = thin(pts); const len = pts.reduce((s, p, i) => i ? s + p.distanceTo(pts[i - 1]) : 0, 0), P0 = sampler(pts, Math.max(24, Math.min(400, Math.round(len / (o.can ? .3 : .6))))), P = o.can && len > 6 ? relax(P0, 25) : P0, g = new T.Group(), t = tex().flow.clone(); t.needsUpdate = true;
  const bm = new T.MeshPhysicalMaterial({color: 0xffffff, map: t, roughness: .3, clearcoat: .9, transparent: true}); bm.userData.sat = sat; const core = new T.Mesh(loft(P, r * .8, 12), bm); core.renderOrder = 16; g.add(core);
  const wm = o.can ? new T.MeshPhysicalMaterial({color: 0xffffff, alphaMap: tex().wire, roughness: .1, clearcoat: 1, transparent: true, opacity: .34, depthWrite: false}) : clear(.2); if (o.can) { wm.alphaMap = null; wm.map = tex().wire; }
  const wall = new T.Mesh(loft(P, r, 14), wm); wall.renderOrder = 18; g.add(wall);
  if (o.holes) { const n = o.holes === true ? 9 : o.holes, hg = new T.SphereGeometry(r * .26, 8, 6), hm = new T.MeshBasicMaterial({color: 0x0a0610, transparent: true}); const N = P.length - 1; let L = 0, i = N; for (let j = 0; j < n; j++) { while (i > 0 && L < .55 + j * (o.hs || .75)) { L += P[i].distanceTo(P[i - 1]); i--; } const dir = P[Math.min(N, i + 1)].clone().sub(P[i]).normalize(), a = j * 2.4, s = V(0, 0, 1).cross(dir).normalize(), u = dir.clone().cross(s); for (const b of [0, Math.PI]) { const m = new T.Mesh(hg, hm); m.position.copy(P[i]).addScaledVector(s, Math.cos(a + b) * r * .98).addScaledVector(u, Math.sin(a + b) * r * .98); m.renderOrder = 19; g.add(m); } } }
  if (o.can) { const ring = new T.Mesh(new T.TorusGeometry(r * 1.02, r * .12, 8, 20), steel()); ring.position.copy(P.at(-1)); ring.quaternion.setFromUnitVectors(V(0, 0, 1), P.at(-1).clone().sub(P.at(-2)).normalize()); ring.renderOrder = 7; g.add(ring); }
  W.lines.push({t, bm, dir: o.dir ?? 1, flow: o.flow || (s => s.q), r, g}); (o.to || W.dev).add(g); g.userData.P = P; return g;
}
const conn = (p, d, r) => { const m = new T.Mesh(new T.CylinderGeometry(r * 1.35, r * 1.35, r * 3.2, 18), plast(0xdfe8ee)); m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); W.dev.add(m); return m; };
const CX = -50;   // the cart stands on the patient's right
function circuit(small) {
  const D = W.dev, add = (g, m, x, y, z, ro) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (ro != null) o.renderOrder = ro; D.add(o); return o; }, k = small ? .72 : 1;
  add(new T.CylinderGeometry(.9, .9, 62, 20), steel(), CX, 76, 6); add(new T.BoxGeometry(17, 2, 13), plast(0x39454f), CX, 45, 8); for (const [x, z] of [[-7, 3], [7, 3], [-7, 13], [7, 13]]) { const w = add(new T.CylinderGeometry(1.5, 1.5, 1, 18), plast(0x15191d), CX + x, 43, z); w.rotation.z = Math.PI / 2; }
  // console with a live screen
  add(new T.BoxGeometry(15, 11, 6), plast(0xe4e9ec), CX, 101, 8); const c = document.createElement('canvas'); c.width = 320; c.height = 210; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(12.6, 8.4), new T.MeshBasicMaterial({map: t, toneMapped: false}), CX, 101.2, 11.05); W.screen = {c, t, k: ''};
  // centrifugal pump head: clear housing, blood inside, spinning rotor
  const pump = new T.Group(); pump.position.set(CX - 3, 62, 15); pump.scale.setScalar(k); D.add(pump); const drv = new T.Mesh(new T.CylinderGeometry(4.6, 4.8, 5, 36), plast(0x2c6f9a)); drv.rotation.x = Math.PI / 2; drv.position.z = -4; pump.add(drv);
  const hs = new T.Mesh(new T.SphereGeometry(4.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), clear(.28)); hs.rotation.x = Math.PI / 2; hs.scale.set(1, .62, 1); hs.position.z = -1.3; hs.renderOrder = 6; pump.add(hs);
  const bl = new T.MeshPhysicalMaterial({color: 0xffffff, roughness: .3, clearcoat: .8}); bl.userData.sat = s => s.drain; const bd = new T.Mesh(new T.CylinderGeometry(3.6, 3.8, 1.1, 32), bl); bd.rotation.x = Math.PI / 2; bd.position.z = -.7; pump.add(bd); W.sats.push(bl);
  const rot = new T.Group(); for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.BoxGeometry(3, .32, .9), plast(0xf4f7f9)); f.position.set(Math.cos(i * Math.PI / 3) * 1.8, Math.sin(i * Math.PI / 3) * 1.8, .25); f.rotation.z = i * Math.PI / 3 + .5; rot.add(f); } pump.add(rot); W.rotor = rot;
  // membrane lung: clear housing, hollow-fiber bundle that turns blood from dark to red, gas line
  const ox = new T.Group(); ox.position.set(CX, 80, 14); ox.scale.setScalar(k); ox.rotation.z = Math.PI / 4; D.add(ox); const fm = new T.MeshPhysicalMaterial({map: tex().fiber, roughness: .45, clearcoat: .5}); W.fiber = fm; ox.add(new T.Mesh(new T.BoxGeometry(8.6, 8.6, 4.2), fm)); const hb = new T.Mesh(new T.BoxGeometry(10, 10, 5.4), clear(.2)); hb.renderOrder = 6; ox.add(hb);
  for (const [x, y] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const b = new T.Mesh(new T.CylinderGeometry(.45, .45, 5.8, 12), steel()); b.rotation.x = Math.PI / 2; b.position.set(x * .94, y * .94, 0); ox.add(b); }
  const gas = new T.Mesh(loft(sampler([V(CX + 6, 96, 11), V(CX + 11, 92, 14), V(CX + 7, 87, 15), V(CX + 3, 85, 14.5)], 40), .5, 10), new T.MeshPhysicalMaterial({color: 0x62d08a, roughness: .25, clearcoat: .8, transparent: true, opacity: .85})); D.add(gas);
  const oxX = 6.6 * k; W.pt = {pumpIn: V(CX - 3, 62, 18.6 * 1), pumpOut: V(CX - 3 + 4.4 * k, 64, 14.5), oxIn: V(CX - oxX, 80, 14), oxOut: V(CX + oxX, 80, 14), ox: V(CX, 80, 17), pump: V(CX - 3, 62, 18), con: V(CX, 106.5, 11), gas: V(CX + 9, 90, 15)};
  line([W.pt.pumpOut, V(CX + 3.5, 68, 15), V(CX - 4, 71, 17), V(CX - 10, 74, 16), V(CX - 10, 79, 14.5), W.pt.oxIn], small ? .42 : .62, s => s.drain);
}
const TR = .62;   // 3/8 inch tubing
// tubing from a skin exit point to the cart: routes lie in front of the body
const toPump = (p, d, y = 60) => [p, p.clone().addScaledVector(d, 3), p.clone().addScaledVector(d, 7).add(V(-3, -3, 2)), V(mix(p.x, CX, .4), y - 6, 25), V(mix(p.x, CX, .75), y - 7, 24), V(CX - 1, y - 2, 23), W.pt.pumpIn.clone().add(V(0, 0, 1.5)), W.pt.pumpIn];
const fromOx = (p, d, y = 78, z = 24) => [W.pt.oxOut, V(CX + 11, y + 1, 17), V(mix(CX, p.x, .45), y - 2, z), p.clone().addScaledVector(d, 7).add(V(-2, 0, 2)), p.clone().addScaledVector(d, 3), p];

// where each cannula goes: points from the skin to the tip
const SITE = {
  fv: s => { const e = vp('cfv_' + s, .12), g = s === 'R' ? -1 : 1; return {skin: e.clone().add(V(g * .6, -3.2, 3.6)), d: V(g * .15, -.65, .75).normalize(), in: [e.clone().add(V(g * .25, -1.2, 1.3)), ...run('cfv_' + s, .12, 1), ...run('eiv_' + s, .05, 1), ...run('civ_' + s, .05, 1)]}; },
  fa: s => { const e = vp('cfa_' + s, .85), g = s === 'R' ? -1 : 1; return {skin: e.clone().add(V(g * .5, -3.2, 4)), d: V(g * .1, -.62, .78).normalize(), in: [e.clone().add(V(g * .2, -1.2, 1.5)), ...run('cfa_' + s, .8, 0), ...run('eia_' + s, 1, .35)]}; },
  ij: () => { const e = vp('ij_R', .1); return {skin: e.clone().add(V(-1.4, 3.6, 4.2)), d: V(-.42, .62, .66).normalize(), in: [e.clone().add(V(-.5, 1.4, 1.7)), ...run('ij_R', .15, 1), ...run('bcv_R', .15, 1)]}; }};
const RAp = () => H3(-3.3, -.2, -.3), TVp = () => H3(-1.5, -1.1, .9), RVp = () => H3(-.2, -2.6, 1.6), PVp = () => H3(.7, 2.7, 2.2), LAp = () => H3(0, 1.1, -2.7), MVp = () => H3(1.8, -1.4, -1.9), LVp = () => H3(3, -2.3, .3);
function fem(o = {}) {   // femoral vein drainage
  const s = SITE.fv(o.s || 'R'), pts = [s.skin, ...s.in, ...run('ivc', .04, o.u ?? 1), ...(o.ext || [])]; W.sites.drain ||= pts.at(-1); W.sites.fvR = s.skin;
  const g = line(pts, o.r || .4, o.sat || (x => x.drain), {can: 1, holes: o.holes ?? 11, dir: -1, hs: o.hs, flow: o.flow}); if (o.tube !== false) { line(toPump(s.skin, s.d, 60), TR, x => x.drain, {flow: o.flow}); conn(s.skin.clone().addScaledVector(s.d, 2.4), s.d, .5); } return g;
}
function art(s = 'L', o = {}) {   // femoral artery return with the distal perfusion cannula
  const a = SITE.fa(s); line([a.skin, ...a.in], o.r || .285, () => 1, {can: 1, holes: 2, flow: x => x.qa}); W.sites.ret = a.in.at(-1); W.sites.fa = a.skin; const e = a.skin.clone().addScaledVector(a.d, 2.4); conn(e, a.d, .45);
  line([W.pt.oxOut, V(CX + 11, 79, 18), V(-30, 72, 27), V(-12, 66, 27), V(2, 66, 24), a.skin.clone().addScaledVector(a.d, 6), a.skin.clone().addScaledVector(a.d, 2.5), a.skin], TR, () => 1, {flow: x => x.qa});
  const f = vp('sfa_' + s, .05), g = new T.Group(); W.dev.add(g); W.dpc = g; const en = f.clone().add(V(.5, .2, 3.2)); line([en.clone().add(V(0, 2.2, 1.2)), en, f.clone().add(V(.1, -.6, 1)), ...run('sfa_' + s, .08, .3)], .11, () => 1, {can: 1, to: g, flow: x => 1.2});
  line([e, e.clone().add(V(2.5, .5, 1.4)), en.clone().add(V(1.5, 4.5, 2.5)), en.clone().add(V(0, 2.2, 1.2))], .17, () => 1, {to: g, flow: x => 1.2}); W.sites.dpc = vp('sfa_' + s, .3);
}
const jugTube = (fn, flow) => { const s = SITE.ij(); return [s, line([...fn(s)], TR, flow.sat, flow)]; };
function jugRet(tip, r = .3, flow) { const s = SITE.ij(); line([s.skin, ...s.in, ...run('svc', .1, 1), ...tip], r, () => 1, {can: 1, holes: 4, hs: .6, flow}); W.sites.jug = s.skin; W.sites.vret = tip.at(-1) || vp('svc', 1); line([W.pt.oxOut, V(CX + 11, 84, 18), V(-37, 108, 24), V(-26, 132, 21), V(-14, 146, 19), s.skin.clone().addScaledVector(s.d, 3), s.skin], TR, () => 1, {flow}); conn(s.skin.clone().addScaledVector(s.d, 2.2), s.d, .45); }
// dual-lumen neck cannula: outer channel drains, inner channel returns
function dual(tipPts, retPts, r, o = {}) {
  const s = SITE.ij(), hub = s.skin.clone().addScaledVector(s.d, 3.2); W.sites.jug = s.skin; W.sites.drain = tipPts.at(-1) || RAp();
  line([hub, s.skin, ...s.in, ...run('svc', .1, 1), ...tipPts], r, x => x.drain, {can: 1, dir: -1, holes: o.holes ?? 12, hs: o.hs || .9});
  const inner = [hub.clone().add(V(-.12, .1, .3)), ...[s.skin, ...s.in, ...run('svc', .1, 1)].map(p => p.clone().add(V(.02, 0, r * .55))), ...retPts]; line(inner, r * .52, () => 1, {can: 1, holes: o.rh ?? 0, hs: .5}); W.sites.vret = retPts.at(-1);
  const h = new T.Mesh(new T.CylinderGeometry(r * 1.5, r * 1.3, 2.4, 20), plast(0x2b79b8)); h.position.copy(hub); h.quaternion.setFromUnitVectors(V(0, 1, 0), s.d); W.dev.add(h);
  const tr = o.small ? .34 : TR; line([hub, hub.clone().add(V(-3.5, 2.5, 2)), V(-15, 147, 20), V(-28, 132, 22), V(-39, 100, 26), V(CX + 4, 66, 26), W.pt.pumpIn.clone().add(V(1, 0, 2)), W.pt.pumpIn], tr, x => x.drain); line([W.pt.oxOut, V(CX + 11, 86, 18), V(-35, 112, 22), V(-23, 136, 19), V(-12, 150, 17), hub.clone().add(V(-1, 3.2, 1)), hub], tr, () => 1);
}
function impella() {
  const s = 'R', a = SITE.fa(s), pts = thin([a.skin, ...a.in.slice(0, -1), ...run('eia_R', .35, 0), ...run('cia_R', 1, 0), ...run('desc', .97, 0), ...run('arch', 1, 0), ...run('asc', 1, .45), W.av, H3(.6, -.2, .5), H3(2.2, -1.9, .4)]), g = new T.Group(); W.dev.add(g); W.vent = g; const m = (p, r, mt) => { const x = new T.Mesh(loft(sampler(p, Math.max(20, p.length * 2)), r, 12), mt); x.renderOrder = 7; g.add(x); return x; };
  m(pts, .15, plast(0x2f7fd0)); const end = [vp('asc', .55), vp('asc', .3), W.av, H3(.6, -.2, .5), H3(1.7, -1.3, .45)]; m(end, .25, new T.MeshPhysicalMaterial({color: 0xd9e4ee, metalness: .35, roughness: .25, clearcoat: 1})); m([H3(1.7, -1.3, .45), H3(2.2, -1.9, .4)], .22, new T.MeshStandardMaterial({color: 0xaab6c0, metalness: .9, roughness: .3, wireframe: true}));
  m([H3(2.2, -1.9, .4), H3(2.9, -2.7, .4), H3(3.4, -3.0, .5), H3(3.6, -2.6, .55), H3(3.2, -2.4, .5)], .08, plast(0xf4f7f9)); W.sites.impIn = H3(1.95, -1.6, .42); W.sites.impOut = vp('asc', .5); path([H3(3, -2.4, .4), H3(1.8, -1.5, .45), W.av, vp('asc', .3), vp('asc', .55), vp('asc', .8)], x => x.sn, {n: 34, r: .34, sp: 9, on: x => x.imp, sz: .2});
}
function balloon() {
  const a = SITE.fa('R'), pts = [a.skin, ...a.in.slice(0, -1), ...run('eia_R', .35, 0), ...run('cia_R', 1, 0), ...run('desc', .97, .07)], g = new T.Group(); W.dev.add(g); W.vent = g; const c = new T.Mesh(loft(sampler(thin(pts), 200), .13, 10), plast(0xf1f4f6)); c.renderOrder = 6; g.add(c);
  const P = sampler(run('desc', .09, .62), 60), b = new T.Mesh(loft(P, P.map((_, i) => .62 * Math.sqrt(Math.max(.02, Math.sin(Math.PI * clamp(i / 60 * 1.0, .02, .98)))) ** .55), 20), new T.MeshPhysicalMaterial({color: 0xcfe6ff, roughness: .1, clearcoat: 1, transparent: true, opacity: .62, depthWrite: false})); b.renderOrder = 7; g.add(b);
  const p0 = b.geometry.attributes.position.array.slice(), ctr = new Float32Array(p0.length); b.geometry.userData.si.forEach((i, j) => ctr.set([P[i].x, P[i].y, P[i].z], j * 3)); W.iabp = {b, p0, ctr}; W.sites.bal = vp('desc', .07); W.sites.balLow = vp('desc', .62);
}
// moving red cells. on(state) = L/min on this path; u0/u1 can depend on the state (mixing zone)
function path(pts, sat, o = {}) { const P = sampler(thin(pts), 160), n = o.n || 40; let L = 0; for (let i = 1; i < P.length; i++) L += P[i].distanceTo(P[i - 1]); W.paths.push({P, L, sat, on: o.on || (() => 5), u0: o.u0 || (() => 0), u1: o.u1 || (() => 1), r: o.r ?? .4, sp: o.sp || 5, sz: o.sz || .24, pulse: o.pulse, ph: [...Array(n)].map((_, i) => ({u: (i + Math.random() * .6) / n, x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() * 2 - 1, a: Math.random() * 6})) }); }
// what a problem looks like on this body: each one is drawn only while its switch is on
const FLAGS = ['arm', 'snare', 'tamp', 'perf', 'clot', 'wet', 'one'];
function trouble(id, p) {
  const D = W.dev, S = W.sites, dark = () => new T.MeshPhysicalMaterial({color: 0x3d0508, roughness: .35, clearcoat: .7}), mk = (g, m, at, ro = 4) => { const o = new T.Mesh(g, m); if (at) o.position.copy(at); o.renderOrder = ro; D.add(o); return o; };
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  if (p.tamp) {   // blood fills the sac behind and around the heart; the front half is cut away with the heart
    const c = H3(.1, -.5, .16), rx = 6.7, ry = 6.6; const sh = mk(new T.SphereGeometry(1, 48, 24, 0, Math.PI, 0, Math.PI), new T.MeshPhysicalMaterial({color: 0x5a0a0e, roughness: .4, clearcoat: .6, side: T.DoubleSide}), c, 1.5); sh.rotation.y = Math.PI; sh.scale.set(rx, ry, 5.6);
    const g = new T.IcosahedronGeometry(1, 3), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const k = 1 + .13 * Math.sin(A.getX(i) * 5 + 1) * Math.cos(A.getY(i) * 6 + A.getZ(i) * 4); A.setXYZ(i, A.getX(i) * k, A.getY(i) * k, A.getZ(i) * k); } g.computeVertexNormals();
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = mk(g, dark(), V(c.x + Math.cos(a) * (rx - .55), c.y + Math.sin(a) * (ry - .5), c.z - .25 + rnd() * .3), 1.6); b.scale.set(.75 + rnd() * .35, .7 + rnd() * .35, .45); b.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); }
    S.sac = V(c.x - rx * .72, c.y - ry * .66, c.z);
  }
  if (p.perf) {   // the wire goes on through the floor of the right ventricle into the sac
    const hole = H3(-1.1, -4.3, 1.7), pts = [RAp().add(V(.1, .3, .5)), TVp(), H3(-1.2, -2.6, 1.7), hole, H3(-1.3, -5.6, 1.9), H3(-2.4, -6, 2.1)]; mk(loft(sampler(pts, 60), .13, 10), steel(), null, 6);
    const r = mk(new T.TorusGeometry(.36, .15, 10, 24), dark(), hole, 6); r.rotation.x = Math.PI / 2; S.hole = hole; path([H3(-.9, -3, 1.5), hole, H3(-1.6, -5.4, 2), H3(-3.4, -5.2, 1.6), H3(-5, -3.4, 1.1)], x => x.sv, {n: 40, r: .3, on: () => 5, sp: 5, sz: .22});
  }
  if (p.clot) {   // dark clot on the face of the membrane lung and at its corners
    const k = id === 'ecco2r' ? .72 : 1, g = new T.SphereGeometry(1, 16, 10), c = W.pt.ox; for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = (i < 9 ? 3.6 + rnd() * 1.4 : rnd() * 3.4) * k, o = mk(g, dark(), V(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 14 + 2.25 * k), 6.5); const z = (.45 + rnd() * .85) * k; o.scale.set(z * (1 + rnd() * .6), z, .3 * k); o.rotation.z = rnd() * 3; }
  }
  if (p.arm) { const P = [...run('ax_R', .25, 1), ...run('brach_R', 0, 1), ...run('rad_R', 0, .95)], q = sampler(thin(P), 120); const o = mk(loft(q, q.map((_, i) => 4.6 - 1.7 * i / 120 + .25 * Math.sin(i * .5)), 28), glass(new T.MeshStandardMaterial({color: 0xd8352c, roughness: .5}), .16, .5, 'arm'), null, 41); o.userData.arm = 1; }
  if (p.snare) { const a = vp('ax_R', .3), b = vp('ax_R', .34), r = mk(new T.TorusGeometry(.5, .13, 12, 30), plast(0x3aa0ff), a, 12); r.quaternion.setFromUnitVectors(V(0, 0, 1), b.sub(a).normalize()); S.snare = a; }
}
function build(id, p) {
  W.dev.traverse(o => { if (o.geometry) o.geometry.dispose(); }); W.dev.clear(); W.lines = []; W.sats = []; W.paths = []; W.sites = {}; W.dpc = W.vent = W.iabp = null; W.built = id + '|' + (p.d ?? '') + '|' + (p.mal ?? '');
  const small = id === 'ecco2r'; circuit(small); const V1 = x => x.qv, svcEnd = vp('svc', 1), toRA = id === 'vva' ? [RAp()] : [RAp(), svcEnd.clone().add(V(0, -.7, .1))], dn = y => yU('ivc', y);
  if (id === 'vv-fj') { const ry = svcEnd.y - 1; fem({u: dn(ry - p.d), holes: 11}); jugRet([svcEnd.clone().add(V(-.1, -1, .2))], .32); }
  else if (id === 'vv-ff') { fem({u: dn(122.5 - p.d), holes: 11}); const s = SITE.fv('L'); line([s.skin, ...s.in, ...run('ivc', .06, 1).map(q => q.add(V(.42, 0, .28))), RAp().add(V(.3, 0, .2))], .32, () => 1, {can: 1, holes: 3, hs: .5}); W.sites.vret = RAp(); W.sites.fvL = s.skin; line([W.pt.oxOut, V(CX + 11, 79, 18), V(-30, 70, 27), V(-10, 64, 27), V(4, 65, 24), s.skin.clone().addScaledVector(s.d, 5), s.skin], TR, () => 1); conn(s.skin.clone().addScaledVector(s.d, 2.4), s.d, .5); }
  else if (id === 'vv-dl') { const port = RAp().add(V(.35, .3, .35)); dual([RAp().add(V(-.1, .4, 0)), RAp().add(V(-.3, -1.8, 0)), ...run('ivc', 1, .86)], [port], .46); W.sites.port = port; path([port, ...(p.mal ? [port.clone().add(V(-1.1, 1, .5)), port.clone().add(V(-1.2, 2.2, -.2)), vp('svc', .8)] : [port.clone().lerp(TVp(), .5), TVp(), RVp()])], () => 1, {n: 60, r: .28, sp: 10, on: x => x.q, sz: .2}); }
  else if (id === 'ecco2r') { const port = RAp().add(V(.1, 1.4, .1)); dual([svcEnd.clone().add(V(-.1, -.6, 0))], [port], .24, {holes: 5, hs: .5, small: 1}); path([port, RAp(), TVp(), RVp()], () => 1, {n: 14, r: .4, sp: 6, on: x => x.q * 6, sz: .2}); }
  else if (id === 'vp') { const ret = [RAp().add(V(.2, .3, .3)), TVp(), H3(-.3, -1.6, 2.4), H3(.6, .2, 3), PVp(), H3(.2, 4.4, .9), H3(-.1, 5.2, -.4)]; dual([RAp().add(V(-.1, .4, 0))], ret, .47, {rh: 4, holes: 9}); path([H3(-.1, 5, -.2), H3(-.2, 5.4, -1.4), H3(-2.4, 5.3, -2.4), H3(-5, 5, -3)], () => 1, {n: 40, r: .5, on: x => x.q}); path([H3(-.1, 5, -.2), H3(1.4, 5.6, -2), H3(3.6, 5.8, -3.2), H3(5.6, 5, -4)], () => 1, {n: 40, r: .5, on: x => x.q}); }
  else {
    if (id === 'lava') { const sep = H3(-1.5, .5, -1.5); fem({ext: p.vent ? [H3(-3.0, -1.4, -.8), sep, LAp()] : [RAp()], holes: 16, r: .37}); W.sites.sep = sep; W.sites.la = LAp(); }
    else if (id === 'va-cen') { const sk = V(-4.5, 119, 23.5), rt = RAp().add(V(.1, .1, .2)); line([sk, V(-4.2, 122.5, 21), H3(-4.2, 1.6, 4), H3(-3.6, .8, 1.6), rt], .5, x => x.drain, {can: 1, holes: 6, dir: -1, hs: .5}); W.sites.drain = rt; W.sites.chest = V(-1, 124, 21.5); line(toPump(sk, V(-.3, -.6, .7).normalize(), 62), TR, x => x.drain); }
    else fem({ext: toRA, flow: id === 'vva' && !p.one ? (x => x.q * .55) : undefined});
    if (id === 'vva' && !p.one) { const s = SITE.ij(); line([s.skin, ...s.in, ...run('svc', .1, 1), svcEnd.clone().add(V(-.1, -.7, .1))], .3, x => x.drain, {can: 1, holes: 6, hs: .6, dir: -1, flow: x => x.q * .45}); W.sites.jug = s.skin; W.sites.svcTip = svcEnd; const y = V(CX + 4, 55, 24.5); line([s.skin, s.skin.clone().addScaledVector(s.d, 3), V(-14, 146, 19), V(-26, 132, 21), V(-36, 104, 25), V(-42, 70, 26), y], TR, x => x.drain, {flow: x => x.q * .45}); conn(y, V(1, .4, 0), .8); W.sites.y = y; conn(s.skin.clone().addScaledVector(s.d, 2.2), s.d, .45); }
    if (id === 'va-ax') { const a = vp('ax_R', .12), sk = a.clone().add(V(-1.6, -3.6, 8)); line([sk, a.clone().add(V(-1, -1.8, 5)), a.clone().add(V(-.3, -.4, 1.6)), a], .42, () => 1, {flow: x => x.qa}); const gr = new T.Mesh(loft(sampler([a, a.clone().add(V(-.3, -.4, 1.6)), a.clone().add(V(-1, -1.8, 5))], 30), .47, 16), new T.MeshStandardMaterial({color: 0xf4f0e6, roughness: .85})); W.dev.add(gr); W.sites.graft = a.clone().add(V(-.6, -1.2, 3.6)); W.sites.ret = a; line([W.pt.oxOut, V(CX + 11, 82, 18), V(-36, 104, 25), V(-22, 118, 25), sk.clone().add(V(-3, -4, 3)), sk], TR, () => 1); path([...run('ax_R', .12, 0), ...run('sub_R', 1, 0), ...run('bct', 1, 0)], () => 1, {n: 60, r: .28, on: x => x.qa * .8, sp: 7, sz: .19}); path([...run('ax_R', .12, 1), ...run('brach_R', 0, 1), ...run('rad_R', 0, 1)], () => 1, {n: 70, r: p.arm ? .16 : .1, on: x => p.arm ? 5 : .9, sp: p.arm ? 9 : 4, sz: p.arm ? .17 : .12}); }
    else if (id === 'va-cen') { const a = vp('asc', .62), sk = V(2.5, 121, 23.5); line([sk, V(2.2, 126, 21), a.clone().add(V(.6, .6, 4)), a.clone().add(V(0, .1, .4))], .33, () => 1, {can: 1, flow: x => x.qa}); W.sites.ret = a; line([W.pt.oxOut, V(CX + 11, 82, 18), V(-32, 98, 26), V(-10, 110, 27), V(1, 115, 27), sk], TR, () => 1); if (p.vent) { const g = new T.Group(); W.dev.add(g); W.vent = g; line([V(-1.5, 119, 23), H3(-3.5, 2.6, 2), H3(-3.6, 1.6, -3.4), LAp(), MVp(), LVp()], .2, x => x.sn, {can: 1, dir: -1, holes: 4, hs: .4, to: g}); } }
    else art('L');
    if (id === 'ecpella') impella(); if (id === 'va-iabp') balloon();
    if (id === 'vav') { jugRet([svcEnd.clone().add(V(-.1, -1, .2))], .28, V1); W.sites.y = W.pt.oxOut.clone().add(V(4.5, 0, 2)); conn(W.sites.y, V(1, 0, .4), .85); W.sites.clamp = V(-37, 108, 24); const cl = new T.Mesh(new T.BoxGeometry(3.4, 1.8, 2.6), plast(0xf0a53a)); cl.position.copy(W.sites.clamp); W.dev.add(cl); }
  }
  trouble(id, p);
  // the patient's own circulation
  const ivcFree = x => x.va ? Math.max(.6, x.Qlv) : 3.2;
  path([...run('civ_L', .3, 1), ...run('ivc', .1, 1), RAp()], x => x.sv, {n: 80, r: .42, on: ivcFree, sp: 4.5}); path([...run('ij_L', 0, 1), ...run('bcv_L', 0, 1), ...run('svc', .2, 1), RAp()], x => x.sv, {n: 45, r: .38, on: x => x.va ? Math.max(.5, x.Qlv * .5) : 2, sp: 4.5});
  path([RAp(), TVp(), RVp(), H3(.6, 1, 2.9), PVp(), H3(.2, 4.4, .9), H3(-.1, 5.2, -.6)], x => x.pa, {n: 60, r: .55, on: x => id === 'vp' ? x.Qlv * .3 : x.Qlv, pulse: 1}); path([H3(-4.4, 2.2, -4.2), H3(-2, 1.5, -3.4), LAp(), MVp(), LVp()], x => x.sn, {n: 40, r: .5, on: x => x.Qlv, pulse: 1}); path([H3(4, 2.4, -4.6), H3(2, 1.6, -3.4), LAp(), MVp(), LVp()], x => x.sn, {n: 30, r: .5, on: x => x.Qlv, pulse: 1});
  path([LVp(), H3(1, -.6, .4), W.av, vp('asc', .3)], x => x.sn, {n: 30, r: .45, on: x => x.qn, pulse: 1, sp: 7}); const swirl = [...Array(9)].map((_, i) => LVp().add(V(Math.cos(i * .8) * 1.1, Math.sin(i * .8) * 1.2, -.3))); path(swirl, x => x.sn - .08, {n: 46, r: .6, sp: .8, on: x => x.dist * 6});
  const fwd = k => x => x[k]; const central = x => x.k === 'ax' || x.k === 'cen' || !x.va;
  path(W.ao, x => x.asc, {n: 130, r: .55, on: x => central(x) ? x.Q : x.Qlv, u1: x => central(x) ? 1 : mixU(x.f), pulse: 1, sp: 6}); W.paths.at(-1).satU = (x, u) => central(x) ? (x.k === 'ax' && u < W.archU[0] ? x.sn : x.va ? x.lbr : x.sn) : x.sn;
  if (!(['ax', 'cen', 'vv', 'vp'].includes(KIND[id]))) { path([...run('eia_L', .35, 0), ...run('cia_L', 1, 0), ...W.ao.slice().reverse()], () => 1, {n: 170, r: .5, on: x => x.qa, u1: x => 1 - mixU(x.f) * .86, sp: 6}); }
  for (const [k, seg] of [['rarm', [['bct', 0, .7], ['sub_R', 0, 1], ['ax_R', 0, 1], ['brach_R', 0, 1], ['rad_R', 0, 1]]], ['rbr', [['bct', .2, .7], ['cca_R', 0, 1], ['ica_R', 0, 1]]], ['lbr', [['cca_L', 0, 1], ['ica_L', 0, 1]]], ['larm', [['sub_L', 0, 1], ['ax_L', 0, 1], ['brach_L', 0, 1], ['rad_L', 0, 1]]], ['leg', [['cia_R', 0, 1], ['eia_R', 0, 1], ['cfa_R', 0, 1], ['sfa_R', 0, 1], ['pop_R', 0, 1]]]]) { if (id === 'va-ax' && k === 'rarm') continue; path(seg.flatMap(a => run(...a)), fwd(k), {n: 46, r: .13, on: x => clamp(x.Q, 1, 5), sp: 5, sz: .13, pulse: 1}); }
  path([...run('cfa_L', .6, 1), ...run('sfa_L', 0, 1), ...run('pop_L', 0, 1)], x => x.leg, {n: 46, r: .13, on: x => 5 * x.foot * x.foot, sp: 5, sz: .13});
}
// ================= apply the numbers to the picture =================
function paint(s) {
  const c = new T.Color(), c2 = new T.Color(), B = W.B, art = {asc: 'asc', bct: 'rbr', cca_R: 'rbr', ica_R: 'rbr', vert_R: 'rbr', mca_R: 'rbr', cca_L: 'lbr', ica_L: 'lbr', vert_L: 'lbr', mca_L: 'lbr', basilar: 'rbr', sub_R: 'rarm', ax_R: 'rarm', brach_R: 'rarm', rad_R: 'rarm', uln_R: 'rarm', sub_L: 'larm', ax_L: 'larm', brach_L: 'larm', rad_L: 'larm', uln_L: 'larm'};
  const mu = mixU(s.f);
  for (const k in B.ves) { const v = B.ves[k], a = v.g.attributes.color, A = a.array;
    if (v.au && s.va && !s.cpr && s.k !== 'cen') { satCol(s.k === 'ax' ? s.sn : s.asc, c); satCol(s.k === 'ax' ? s.lbr : 1, c2); const m0 = s.k === 'ax' ? W.archU[0] : mu; for (let i = 0; i < a.count; i++) { const t = ss(m0 - .035, m0 + .035, v.au[i]); A[i * 3] = mix(c.r, c2.r, t); A[i * 3 + 1] = mix(c.g, c2.g, t); A[i * 3 + 2] = mix(c.b, c2.b, t); } a.needsUpdate = true; continue; }
    let st = v.kind === 'a' ? v.au ? s.asc : s[art[k] || (/^(cia|eia|iia|cfa|sfa|pfa|pop|ata|tpt|pta|pera)/.test(k) ? 'leg' : 'gut')] : s.sv, dim = 1;
    if (/^(sfa|pfa|pop|ata|tpt|pta|pera)_L/.test(k) && s.va) { if (s.foot < .5) { st = .5; dim = .55; } }
    if (/^(eia|cia)_L/.test(k) && s.va && !['ax', 'cen'].includes(s.k) && !s.cpr) st = 1;
    satCol(st, c).multiplyScalar(dim); for (let i = 0; i < a.count; i++) { A[i * 3] = c.r; A[i * 3 + 1] = c.g; A[i * 3 + 2] = c.b; } a.needsUpdate = true; }
  satCol(s.pa, W.pa.material.color); satCol(s.sn, W.pv.material.color); const br = (s.rbr + s.lbr) / 2; W.brain.material.color.set(0x3f3a63).lerp(new T.Color(0xe0928c), ss(.55, .93, br));
  const sick = clamp(1 - s.lungBase); W.lung.material.color.set(0xeba7a6).lerp(new T.Color(0x9b6f78), sick * .8); W.lung.material.userData.a0.value = mix(.05, .2, sick); W.lung.material.userData.a1.value = mix(.4, .62, sick);
  const ringOn = s.va && !s.cpr && !['ax', 'cen'].includes(s.k); W.ring.visible = ringOn; if (ringOn) { const u = clamp(mu, .02, .97), a = aoAt(u), b = aoAt(Math.min(1, u + .02)); W.ring.position.copy(a); W.ring.quaternion.setFromUnitVectors(V(0, 0, 1), b.sub(a).normalize()); W.ringP = a; }
  for (const l of W.lines) satCol(l.bm.userData.sat(s), l.bm.color); for (const m of W.sats) satCol(m.userData.sat(s), m.color); if (W.dpc) W.dpc.visible = !!cur.P.dpc; if (W.vent) W.vent.visible = !!cur.P.vent; W.fiber.color.setScalar(s.q < .1 ? .5 : 1);
  screen(s);
}
function screen(s) { const {c, t} = W.screen, g = c.getContext('2d'), k = [s.q.toFixed(1), Math.round(s.drain * 100), cur.P.sw].join(); if (k === W.screen.k) return; W.screen.k = k; g.fillStyle = '#04121a'; g.fillRect(0, 0, 320, 210); g.fillStyle = '#7fe3ff'; g.font = '700 84px system-ui,sans-serif'; g.fillText(s.q.toFixed(s.q < 1 ? 2 : 1), 14, 88); g.font = '600 26px system-ui,sans-serif'; g.fillStyle = '#a9c3d0'; g.fillText('L/min', 190, 86); g.fillStyle = '#ffd36b'; g.fillText('Pump ' + (s.q < .05 ? 0 : Math.round((s.k === 'vv' && s.q < 1 ? 1400 : 1500) + 480 * s.q)) + ' rpm', 14, 128); g.fillStyle = '#8fe6a4'; g.fillText('Sweep ' + (cur.P.sw ?? 0) + ' L/min', 14, 162); g.fillStyle = '#d8a6e8'; g.fillText('Pre-oxygenator ' + Math.round(s.drain * 100) + '%', 14, 196); t.needsUpdate = true; }

// ================= labels =================
function labelSet(k) {
  const S = W.sites, id = cur.t.id, L = [], a = (t, p) => { if (p) L.push([t, p]); }, s = () => cur.S, pc = v => Math.round(v * 100) + '%';
  const circ = () => { a('Pump', W.pt.pump); a('Membrane lung (oxygenator)', W.pt.ox); a('Sweep gas line', W.pt.gas); };
  const sizes = {'vv-fj': ['Drainage 25 Fr', 'Return 19 Fr'], 'vv-ff': ['Drainage 25 Fr', 'Return 19 Fr'], 'va-cen': ['Drainage 32 Fr', 'Return 21 Fr'], vva: ['Femoral drainage 25 Fr', 'Return 17 Fr'], lava: ['Drainage with holes in both atria', 'Return 17 Fr']}[id] || ['Drainage 25 Fr', 'Return 17 Fr'];
  if (k === 'over') { circ(); if (S.fvR) a('Drainage cannula', S.fvR); if (S.jug) a(id === 'vva' ? 'Second drainage cannula' : /dl|vp|ecco/.test(id) ? 'Dual-lumen cannula' : 'Return cannula', S.jug); if (S.fa) a('Return cannula', S.fa); if (S.fvL) a('Return cannula', S.fvL); if (S.graft) a('Return through a graft', S.graft); if (S.chest) a('Through the open chest', S.chest); }
  if (['can', 'arm', 'bleed', 'split', 'chat'].includes(k)) {
    if (/dl|vp|ecco/.test(id)) { a(id === 'ecco2r' ? 'Dual-lumen 15.5 Fr' : id === 'vp' ? 'Dual-lumen 29 to 31 Fr' : 'Dual-lumen 27 to 31 Fr', S.jug); a(id === 'vp' ? 'Tip in the pulmonary artery' : id === 'ecco2r' ? 'Tip near the right atrium' : 'Tip in the IVC', id === 'vp' ? S.vret : S.drain); if (id === 'vv-dl') a('Return port faces the tricuspid valve', S.port); if (id === 'vp') { a('Drainage holes in the right atrium', RAp()); a('Crosses the tricuspid valve', TVp()); a('Crosses the pulmonary valve', PVp()); } }
    else { a(sizes[0], S.fvR || S.chest); a('Drainage tip', S.drain); if (S.fa) { a(sizes[1], S.fa); a('Return tip in the iliac artery', S.ret); if (cur.P.dpc) a('Distal perfusion cannula', S.dpc); } else if (S.ret && !S.graft) a(sizes[1] + ' in the aorta', S.ret); if (S.graft) { a('8 mm graft', S.graft); a('Right axillary artery', S.ret); } if (S.jug) a(id === 'vva' ? 'Jugular drainage 19 Fr' : 'Jugular return ' + (id === 'vav' ? '17 Fr' : '19 Fr'), S.jug); if (S.fvL) a('Return 19 Fr', S.fvL); if (S.vret && id !== 'vav') a('Return tip', S.vret); if (S.y) a('Y connector', S.y); if (S.clamp) a('Clamp and flow sensor', S.clamp); }
    if (k === 'arm') { a(cur.P.arm ? 'Extra flow down the arm: red and swollen' : 'Arm flow back to normal', vp('brach_R', .35)); if (S.snare) a('Band narrows the artery', S.snare); }
    if (k === 'bleed' && S.sac) a('Clot squeezes the heart', S.sac); if (k === 'chat') a(cur.P.one ? 'One cannula sucks on the vein wall' : 'Suction is shared', () => vp('ivc', .55)); }
  if (k === 'perf') { if (S.hole) { a('Wire through the right ventricle', S.hole); a('Blood fills the sac', S.sac); } else a('Hole closed, sac empty', H3(-1.1, -4.3, 1.7)); a('Drainage holes', S.drain); a('Right atrium', RAp()); }
  if (k === 'clot') { circ(); a(cur.P.clot ? 'Dark clots block the membrane' : 'New membrane, no clots', V(W.pt.ox.x + 2.5, W.pt.ox.y - 3, 17)); a(() => 'PaCO₂ ' + Math.round(s().co2) + ' mmHg', W.pt.con); }
  if (k === 'path') { let n = 1; const N = (t, p) => { if (p) a(n++ + '. ' + t, p); }; N('Dark blood drains', S.drain); if (S.svcTip) N('and from the SVC', S.svcTip); N('Pump', W.pt.pump); N('Oxygen in, CO₂ out', W.pt.ox); if (S.vret) N(id === 'vp' ? 'Red blood to the pulmonary artery' : 'Red blood to the right atrium', S.vret); if (S.ret) N('Red blood to the ' + (id === 'va-cen' ? 'aorta' : id === 'va-ax' ? 'arm artery, then the arch' : 'artery'), S.ret); if (cur.S.va && !['ax', 'cen'].includes(cur.S.k)) a('Mixing zone', () => W.ringP); else if (!cur.S.va) { N('Lungs', H3(7, 3, -2)); N('Left heart', LVp()); N('Body', () => aoAt(.3)); } }
  if (k === 'recirc') { a('Drainage holes', S.drain); a(id === 'vv-dl' ? 'Return port' : 'Return tip', S.port || S.vret); a('Tricuspid valve', TVp()); a(() => 'Recirculation ' + pc(s().R), RAp().add(V(-2.4, 2.4, 1))); }
  if (['gas', 'gasL', 'ns'].includes(k)) { a(() => 'Right hand ' + pc(s().rarm), vp('rad_R', .9)); if (s().va) a(() => 'Left hand ' + pc(s().larm), vp('rad_L', .9)); a(() => 'Brain ' + pc((s().rbr + s().lbr) / 2), V(0, 161, 14)); a(() => 'Heart muscle ' + pc(s().cor), H3(4.6, -3, 3)); if (k !== 'ns') { a('Pre-oxygenator port', W.pt.oxIn); a('Post-oxygenator port', W.pt.oxOut); } if (s().va && !['ax', 'cen'].includes(s().k)) a('Mixing zone', () => W.ringP); }
  if (k === 'lv') { a(() => 'LA pressure ' + s().la + ' mmHg', LAp()); a(() => s().dist > .35 ? 'Left ventricle stretched' : 'Left ventricle', LVp()); a(() => s().av || s().imp ? 'Aortic valve opens' : 'Aortic valve stays shut', W.av); a('Right ventricle', H3(-1.35, -1.95, .3)); a(() => s().edema > .25 ? 'Wet lungs' : 'Lungs', H3(8.5, 4, 0)); if (S.impIn && cur.P.vent) a('Impella', S.impIn); }
  if (k === 'imp') { a('Inlet in the left ventricle', S.impIn); a('Outlet in the ascending aorta', S.impOut); a('Aortic valve', W.av); }
  if (k === 'iabp') { a('Balloon tip below the left subclavian', S.bal); a('Lower end above the kidney arteries', S.balLow); a('Left subclavian artery', vp('sub_L', .3)); a('Mixing zone', () => W.ringP); }
  if (k === 'lava') { a('Tip in the left atrium', S.la); a('Through the atrial septum', S.sep); a('Holes in the right atrium', H3(-3.3, -1.3, -.6)); a('Left ventricle', LVp()); }
  if (k === 'leg') { a('Return cannula fills the artery', S.fa); a(() => cur.P.dpc ? 'Distal perfusion cannula' : 'Little flow gets past', () => cur.P.dpc ? S.dpc : vp('sfa_L', .1)); a(() => 'Left foot flow ' + pc(s().foot), vp('pta_L', .9)); a('Other leg for comparison', vp('sfa_R', .6)); }
  if (k === 'ecpr0') { a('Brain gets very little flow', V(0, 161, 14)); a('Heart in arrest', LVp()); a(() => 'Pump flow ' + s().q.toFixed(1) + ' L/min', W.pt.pump); }
  W.labels = L;
}
function labels() {
  const el = q('.lab'), w = el.clientWidth, h = el.clientHeight, on = showLab ? W.labels : [], tx = on.map(l => typeof l[0] === 'function' ? l[0]() : l[0]), small = w < 520;
  if (el.childElementCount !== on.length * 2) el.innerHTML = on.map(() => '<i></i><div></div>').join('');
  const used = [], top = 8, bot = h - 8;
  on.forEach((l, i) => { const dot = el.children[i * 2], d = el.children[i * 2 + 1]; if (d.textContent !== tx[i]) d.textContent = tx[i]; const p3 = typeof l[1] === 'function' ? l[1]() : l[1]; if (!p3) { d.style.display = dot.style.display = 'none'; return; }
    const p = p3.clone().project(W.camera); if (p.z > 1 || Math.abs(p.x) > .97 || Math.abs(p.y) > .95) { d.style.display = dot.style.display = 'none'; return; }
    const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h; dot.style.display = d.style.display = ''; dot.style.left = x + 'px'; dot.style.top = y + 'px'; const lw = d.offsetWidth || tx[i].length * 7, lh = d.offsetHeight || 20;
    let best = null; for (const [dx, dy] of [[0, -lh - 9], [lw / 2 + 12, -lh / 2], [-lw / 2 - 12, -lh / 2], [0, 10], [lw / 2 + 12, -lh - 12], [-lw / 2 - 12, -lh - 12], [0, -2 * lh - 14], [0, lh + 14], [lw / 2 + 12, lh], [-lw / 2 - 12, lh], [0, -3 * lh - 18], [0, 2 * lh + 18]]) { const X = clamp(x + dx, lw / 2 + 3, w - lw / 2 - 3), Y = clamp(y + dy, top, bot - lh); if (!used.some(r => Math.abs(r[0] - X) < (r[2] + lw) / 2 + 3 && Math.abs(r[1] - Y) < lh + 2)) { best = [X, Y]; break; } }
    if (!best) { d.style.display = dot.style.display = 'none'; return; } used.push([...best, lw]); d.style.left = best[0] + 'px'; d.style.top = best[1] + 'px'; });
}

// ================= window =================
const CSS = `#ecmpan{position:fixed;z-index:9996;left:max(8px,calc(50vw - 590px));top:44px;width:min(1180px,calc(100vw - 16px));height:min(800px,calc(100vh - 54px));height:min(800px,calc(100dvh - 54px));min-width:300px;min-height:360px;display:none;flex-direction:column;background:#070b10;color:#e6eef4;border:1px solid #3a5566;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.45 system-ui,-apple-system,sans-serif;overflow:hidden}
#ecmpan.on{display:flex}#ecmpan *{box-sizing:border-box}
#ecmpan .hd{display:flex;align-items:center;gap:6px;padding:7px 9px;background:#13222d;border-bottom:1px solid #253542;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}
#ecmpan .hd b{font-size:15px;white-space:nowrap}#ecmpan .hd select{flex:1;min-width:0;background-color:#0c151c;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px;font:600 14px system-ui,sans-serif}
#ecmpan button{background:#1c2c38;color:#e6eef4;border:1px solid #3a5566;border-radius:8px;padding:6px 10px;font:13.5px/1.25 system-ui,sans-serif;cursor:pointer}#ecmpan button.on{background:#14394a;border-color:#2bc4e0}#ecmpan button:disabled{opacity:.4;cursor:default}#ecmpan button:focus-visible,#ecmpan input:focus-visible,#ecmpan select:focus-visible{outline:2px solid #6fd6ff;outline-offset:1px}
#ecmpan .bd{flex:1;min-height:0;display:flex}#ecmpan .lt{flex:1;min-width:0;display:flex;flex-direction:column}#ecmpan .rt{width:372px;flex:none;border-left:1px solid #1e2d38;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px 16px}
#ecmpan .vw{position:relative;flex:1;min-height:0;background:#05080b;overflow:hidden}#ecmpan canvas.g{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#ecmpan .lab{position:absolute;inset:0;pointer-events:none;overflow:hidden}#ecmpan .lab div{position:absolute;transform:translateX(-50%);font:600 12.5px/1.2 system-ui,sans-serif;color:#eef8ff;background:rgba(6,14,20,.84);border:1px solid rgba(110,200,240,.55);border-radius:6px;padding:2px 7px;white-space:nowrap}
#ecmpan .lab i{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#6fd6ff;box-shadow:0 0 6px #6fd6ff}
#ecmpan .ld{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#a9c3d0;font-weight:600;pointer-events:none}#ecmpan .ld:empty{display:none}
#ecmpan .tb{display:flex;gap:5px;flex-wrap:wrap;padding:6px 8px;border-top:1px solid #1e2d38;background:#0a1118}#ecmpan .tb button{padding:5px 9px;font-size:13px}
#ecmpan .mt{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:7px 8px;border-top:1px solid #1e2d38;background:#0a1118}#ecmpan .mt div{background:#101b24;border:1px solid #20303c;border-radius:8px;padding:3px 7px;min-width:0}#ecmpan .mt span{display:block;font-size:12px;color:#9fb3c2;line-height:1.2}#ecmpan .mt b{font-size:17px;line-height:1.25;color:#8fe6a4;white-space:nowrap}#ecmpan .mt .w b{color:#ffd36b}#ecmpan .mt .r b{color:#ff8a7a}#ecmpan .mt .aw{grid-column:span 2;position:relative}#ecmpan .mt canvas{width:100%;height:27px;display:block}
#ecmpan .code{display:inline-block;font:700 12.5px ui-monospace,monospace;background:#1d3140;border-radius:6px;padding:2px 7px;color:#bfe9ff}#ecmpan .sup{display:flex;gap:6px;flex-wrap:wrap;margin:7px 0}#ecmpan .sup span{background:#101b24;border:1px solid #2a3d4a;border-radius:14px;padding:2px 9px;font-size:13px}
#ecmpan h3{margin:0 0 3px;font-size:18px;line-height:1.25;color:#fff}#ecmpan .one{color:#b9cad5;margin:4px 0}
#ecmpan .stp{display:flex;flex-wrap:wrap;gap:4px;margin:9px 0}#ecmpan .stp button{width:28px;height:28px;padding:0;border-radius:50%;font-weight:700}#ecmpan .stp button.pb{border-color:#d98a3a;color:#ffc98a}#ecmpan .stp button.on{background:#2bc4e0;color:#04121a;border-color:#2bc4e0}
#ecmpan .card{background:#0f1a23;border:1px solid #243644;border-radius:10px;padding:9px 11px;margin-bottom:8px}#ecmpan .card h4{margin:0 0 4px;font-size:15.5px;color:#9fe0ff}#ecmpan .card.pb{border-color:#7a5426}#ecmpan .card.pb h4{color:#ffc98a}#ecmpan .card p{margin:0}#ecmpan .fx{display:block;width:100%;margin-top:9px;background:#1b4a30!important;border-color:#4fbf7d!important;font-weight:600!important;text-align:left}#ecmpan .fxd{margin-top:8px!important;border-left:3px solid #4fbf7d;padding-left:8px}
#ecmpan .nav{display:flex;gap:6px;margin-bottom:10px}#ecmpan .nav button{flex:1;padding:8px;font-weight:600}
#ecmpan details{background:#0f1a23;border:1px solid #243644;border-radius:10px;padding:7px 11px;margin-bottom:8px}#ecmpan summary{cursor:pointer;font-weight:600;color:#cfe6f3}#ecmpan label.sl{display:block;margin-top:8px;font-size:13px}#ecmpan label.sl span{display:flex;justify-content:space-between;gap:8px}#ecmpan label.sl b{color:#8fe6ff;white-space:nowrap}#ecmpan input[type=range]{width:100%;accent-color:#2bc4e0;margin:3px 0 0;height:24px}#ecmpan label.ck{display:flex;gap:8px;align-items:center;margin-top:9px;font-size:13.5px}#ecmpan label.ck input{width:18px;height:18px;accent-color:#2bc4e0}
#ecmpan .qz button{display:block;width:100%;text-align:left;margin-top:5px}#ecmpan .qz .ok{border-color:#4fbf7d;background:#16402a}#ecmpan .qz .no{border-color:#c65a4c;background:#3d1c18}#ecmpan a{color:#8fd8ff}#ecmpan ul{margin:6px 0 0;padding-left:18px}
#ecmpan .all{position:absolute;inset:0;background:#070b10;overflow-y:auto;overscroll-behavior:contain;padding:12px;display:none;z-index:4}#ecmpan .all.on{display:block}#ecmpan .flt{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 10px}#ecmpan .flt button{border-radius:16px}#ecmpan .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}#ecmpan .gr button{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:10px;background:#0f1a23}#ecmpan .gr button b{display:block;font-size:15px;color:#fff}#ecmpan .gr button small{display:block;font-size:13px;color:#b9cad5;margin-top:3px;line-height:1.35}#ecmpan .gh{grid-column:1/-1;margin:8px 0 0;font-size:13.5px;color:#9fe0ff;font-weight:700}
#ecmpan .grip{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#3a5566 50%,#3a5566 60%,transparent 60%,transparent 70%,#3a5566 70%,#3a5566 80%,transparent 80%);z-index:5}
#ecmpan.nw .bd{display:block;overflow-y:auto;overscroll-behavior:contain}#ecmpan.nw .lt{display:block;position:sticky;top:0;z-index:2;background:#070b10}#ecmpan.nw .vw{height:min(43vh,420px)}#ecmpan.nw .rt{width:auto;border-left:0;overflow:visible}#ecmpan.nw .hd b{display:none}#ecmpan.nw .mt{gap:4px;padding:5px 6px}#ecmpan.nw .mt div{padding:2px 5px}#ecmpan.nw .mt b{font-size:15px}#ecmpan.nw .tb{padding:5px 6px}#ecmpan.nw .tb button{padding:5px 7px}#ecmpan.nw .lab div{font-size:12px;padding:1px 5px}
@media(max-width:600px){#ecmpan{left:3px!important;top:auto!important;bottom:3px;width:auto!important;right:3px;height:94vh!important;height:94dvh!important}
#ecmpan .hd .cmp .w{display:none}#ecmpan .hd select{font-size:13px;padding:6px 4px}}`;
let pan, cur = null, raf = 0, last = 0, showLab = true, filter = 'all', vkey = 'full';
const qdone = {};   // picks of "Check yourself", so a step forward and back keeps them
const q = s => pan.querySelector(s), SIM = document.querySelector('script[src*="ecmo.js"]')?.dataset.sim || '';
const DOTS = n => ['none', 'some', 'good', 'full'][n];
function shell() {
  if (pan) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  pan = document.createElement('div'); pan.id = 'ecmpan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'ECMO types');
  const grp = [...new Set(TYPES.map(t => t.grp))];
  pan.innerHTML = `<div class="hd"><b>ECMO types</b><select aria-label="Choose an ECMO type">${grp.map(g => `<optgroup label="${esc(g)}">${TYPES.filter(t => t.grp === g).map(t => `<option value="${t.id}">${esc(t.n)}</option>`).join('')}</optgroup>`).join('')}</select><button type="button" class="cmp">☰ <span class="w">Compare </span>all</button><button type="button" class="x" aria-label="Close" title="Close">✕</button></div>
<div class="bd"><div class="lt"><div class="vw"><canvas class="g"></canvas><div class="lab" aria-hidden="true"></div><div class="ld"></div></div><div class="tb"></div><div class="mt"></div></div><div class="rt"></div></div><div class="all"></div><div class="grip" aria-hidden="true"></div>`;
  document.body.appendChild(pan); q('.x').onclick = close; q('.hd select').onchange = e => load(e.target.value); q('.cmp').onclick = () => compare(!q('.all').classList.contains('on'));
  const tb = q('.tb'); for (const [k, n] of [['full', 'Whole body'], ['heart', 'Heart'], ['aorta', 'Aorta'], ['neck', 'Neck'], ['groin', 'Groin'], ['leg', 'Legs'], ['circuit', 'Circuit']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.v = k; b.onclick = () => view(k); tb.appendChild(b); }
  const tg = (t, get, set) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; const s = () => { b.classList.toggle('on', get()); b.setAttribute('aria-pressed', get()); }; b.onclick = () => { set(!get()); s(); }; s(); tb.appendChild(b); };
  tg('Labels', () => showLab, v => { showLab = v; }); tg('✂ Heart cut open', () => !W || W.cutOn, v => { if (W) { W.cutOn = v; cutState(); } });
  pan.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (/INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') go(cur.step + 1); if (e.key === 'ArrowLeft') go(cur.step - 1); });
  drag(); new ResizeObserver(() => { pan.classList.toggle('nw', pan.clientWidth < 780); size(); }).observe(pan);
}
function cutState() { const c = W.cutOn; U.cut.value = c ? 1 : 0; for (const m of [W.st1, W.st2, W.cap]) m.visible = c; }
function size() { if (!W) return; const r = q('.vw').getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; if (W.sw === r.width && W.shh === r.height) return; W.sw = r.width; W.shh = r.height; W.renderer.setSize(r.width, r.height, false); W.camera.aspect = r.width / r.height; W.camera.updateProjectionMatrix(); if (cur) view(vkey, true); }
function view(k, now) {
  if (!W?.B) return; vkey = k; let [a, b, d] = VW[k]; const cam = W.camera, dir = V(...d).normalize(), A = V(...a), Bx = V(...b), c = A.clone().add(Bx).multiplyScalar(.5), sx = Bx.x - A.x, sy = Bx.y - A.y, t = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(sy / 2 / t, sx / 2 / t / cam.aspect) * 1.05 + (Bx.z - A.z) / 2, pos = c.clone().addScaledVector(dir, dist);
  if (now) { cam.position.copy(pos); W.controls.target.copy(c); W.fly = null; } else W.fly = {p0: cam.position.clone(), t0: W.controls.target.clone(), p: pos, t: c, s: performance.now()};
  pan.querySelectorAll('.tb [data-v]').forEach(x => x.classList.toggle('on', x.dataset.v === k));
}
function calc() { const s = solve(cur.t.id, cur.P); s.lungBase = cur.P.l; cur.S = s; const bk = cur.t.id + '|' + FLAGS.map(k => cur.P[k] || 0).join('') + '|' + (cur.P.d ?? '') + '|' + (cur.P.mal ?? '') + (cur.t.id === 'lava' || cur.t.id === 'va-cen' ? '|' + cur.P.vent : ''); if (W.bk !== bk) { W.bk = bk; build(cur.t.id, cur.P); } paint(s); labelSet(cur.lab); meters(); }
function load(id, step = 0) { const t = byId(id) || TYPES[0]; cur = {t, step: -1, P: {...t.p}, ans: null}; q('.hd select').value = t.id; compare(false); go(step, true); }
function go(i, first) {
  i = clamp(i, 0, cur.t.steps.length - 1); if (i === cur.step) return; const st = cur.t.steps[i], pv = vkey; cur.step = i; cur.fixed = false; cur.P = {...cur.t.p, ...(st.p || {})}; cur.lab = st.lab; calc(); view(st.v, first && !W.seen); W.seen = true; side(); const rt = q('.rt'); rt.scrollTop = 0; if (pan.classList.contains('nw')) q('.bd').scrollTop = 0;
}
const isPb = s => /^(Problem|Danger)/.test(s.t);
const CTL = {q: ['ECMO flow', 0, 6, .1, v => v.toFixed(v < 1 ? 2 : 1) + ' L/min'], h: ['Native heart strength', 0, 1, .01, v => Math.round(v * 100) + '%'], l: ['Native lung function', .03, 1, .01, v => Math.round(v * 100) + '%'], sw: ['Sweep gas', 0, 10, .5, v => v + ' L/min'], d: ['Distance between tips', 2, 18, 1, v => v + ' cm'], ven: ['Share sent to the vein', 0, .9, .05, v => Math.round(v * 100) + '%'], dpc: 'Distal perfusion cannula in place', vent: 'Left heart unloading on', mal: 'Cannula turned the wrong way', arm: 'Too much flow down the arm', tamp: 'Blood around the heart', clot: 'Clots in the membrane lung', wet: 'Lungs flooded by too much flow', one: 'Only one drainage cannula'};
function side() {
  const t = cur.t, st = t.steps[cur.step], n = t.steps.length, rt = q('.rt'), open = q('.rt details.try')?.open ?? !pan.classList.contains('nw');
  rt.innerHTML = `<h3>${esc(t.n)}</h3><span class="code">${esc(t.code)}</span><div class="sup"><span>❤️ Heart support: ${DOTS(t.heart)}</span><span>🫁 ${t.id === 'ecco2r' ? 'CO₂ removal only' : 'Lung support: ' + DOTS(t.lung)}</span></div><p class="one">${esc(t.one)}</p>
<div class="stp">${t.steps.map((s, i) => `<button type="button" class="${i === cur.step ? 'on' : ''}${isPb(s) ? ' pb' : ''}" title="${esc(s.t)}" aria-label="Step ${i + 1}: ${esc(s.t)}">${i + 1}</button>`).join('')}</div>
<div class="card${isPb(st) ? ' pb' : ''}" aria-live="polite"><h4>${cur.step + 1}. ${esc(st.t)}</h4><p>${st.d}</p>${st.fix ? `<button type="button" class="fx">✔ ${esc(st.fix.t)}</button><p class="fxd" hidden></p>` : ''}${st.alt ? `<p style="margin-top:8px">${st.alt}</p>` : ''}</div>
<div class="nav"><button type="button" class="bk"${cur.step ? '' : ' disabled'}>◀ Back</button><button type="button" class="nx"${cur.step < n - 1 ? '' : ' disabled'}>Next ▶</button></div>
<details class="try"${open ? ' open' : ''}><summary>Try it yourself</summary>${(CTL.h && t.ctl).map(k => { const c = CTL[k]; return typeof c === 'string' ? `<label class="ck"><input type="checkbox" data-k="${k}"${cur.P[k] ? ' checked' : ''}> ${c}</label>` : `<label class="sl"><span>${c[0]} <b data-b="${k}">${c[4](cur.P[k])}</b></span><input type="range" data-k="${k}" min="${c[1]}" max="${k === 'q' && t.id === 'ecco2r' ? 1.5 : k === 'h' && t.p.h > .8 ? 1.3 : c[2]}" step="${k === 'q' && t.id === 'ecco2r' ? .05 : c[3]}" value="${cur.P[k]}"></label>`; }).join('')}<button type="button" class="rs" style="margin-top:9px">↺ Reset this step</button></details>
<details class="qz"><summary>❓ Check yourself</summary><p style="margin:6px 0 2px">${esc(t.q[0])}</p>${t.q[1].map((o, i) => `<button type="button" data-o="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}<div class="why"></div></details>
<details class="src"><summary>📚 Sources</summary><ul>${SOURCES.map(s => `<li><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join('')}</ul><p style="margin:6px 0 0;color:#9fb3c2">Teaching model. The numbers come from a simplified calculation and are not for treating patients. Follow your ECMO center’s protocol.</p></details>`;
  rt.querySelectorAll('.stp button').forEach((b, i) => { b.onclick = () => go(i); }); rt.querySelector('.bk').onclick = () => go(cur.step - 1); rt.querySelector('.nx').onclick = () => go(cur.step + 1);
  const fx = rt.querySelector('.fx'); if (fx) fx.onclick = () => { const f = st.fix; if (f.go) return load(f.go); Object.assign(cur.P, f.p); calc(); sync(); const p = rt.querySelector('.fxd'); p.innerHTML = f.d; p.hidden = false; fx.disabled = true; };
  rt.querySelectorAll('[data-k]').forEach(el => { el.oninput = () => { cur.P[el.dataset.k] = el.type === 'checkbox' ? +el.checked : +el.value; calc(); sync(el); }; });
  rt.querySelector('.rs').onclick = () => { const i = cur.step; cur.step = -1; go(i); };
  QPICK({opts: rt.querySelectorAll('.qz button'), texts: t.q[1], right: t.q[2], why: t.q[3], reason: i => t.q[4][i], box: rt.querySelector('.qz .why'), cls: ['ok', 'no'], done: qdone[t.id] ||= []});   // deal.js
}
function sync(skip) { pan.querySelectorAll('.rt [data-k]').forEach(el => { const k = el.dataset.k; if (el !== skip) { if (el.type === 'checkbox') el.checked = !!cur.P[k]; else el.value = cur.P[k]; } const b = pan.querySelector(`[data-b="${k}"]`); if (b) b.textContent = CTL[k][4](cur.P[k]); }); }
const SHORT = {'Right hand SpO₂': 'R SpO₂', 'Left hand SpO₂': 'L SpO₂', 'Brain artery O₂': 'Brain', 'Pre-oxygenator': 'Pre-oxy', 'MAP (mmHg)': 'MAP', 'LA pressure': 'LA press.', 'PaCO₂ (mmHg)': 'PaCO₂', 'Left foot flow': 'L foot', Recirculation: 'Recirc.'};
function meters() {
  const s = cur.S, P = v => Math.round(v * 100) + '%', c = (v, w, r) => v < r ? 'r' : v < w ? 'w' : '', el = q('.mt'), hi = (v, w, r) => v > r ? 'r' : v > w ? 'w' : '';
  const L = [['Right hand SpO₂', P(s.rarm), c(s.rarm, .9, .84)], s.va ? ['Left hand SpO₂', P(s.larm), c(s.larm, .9, .84)] : ['Recirculation', P(s.R), hi(s.R, .25, .35)], ['Brain artery O₂', P((s.rbr + s.lbr) / 2), c((s.rbr + s.lbr) / 2, .9, .84)], ['Pre-oxygenator', P(s.drain), !s.va && s.R > .3 ? 'r' : ''], ['MAP (mmHg)', Math.round(s.map), c(s.map, 65, 55)], ['LA pressure', s.la, hi(s.la, 16, 22)], ['PaCO₂ (mmHg)', Math.round(s.co2), hi(s.co2, 50, 65)], ...(s.va && !['ax', 'cen'].includes(s.k) ? [['Left foot flow', P(s.foot), c(s.foot, .8, .5)]] : [['pH', s.ph.toFixed(2), c(s.ph, 7.3, 7.2)]])];
  if (!el.querySelector('canvas')) el.innerHTML = '<div class="aw"><span></span><canvas width="260" height="54"></canvas></div>' + L.map(() => '<div><span></span><b></b></div>').join('');
  el.querySelector('.aw span').textContent = (s.k === 'ax' ? 'Left' : 'Right') + ' arterial line'; L.forEach((l, i) => { const d = el.children[i + 1]; d.className = l[2]; d.children[0].textContent = pan.classList.contains('nw') ? SHORT[l[0]] || l[0] : l[0]; d.title = l[0]; d.children[1].textContent = l[1]; });
}
function trace(t) { const c = q('.mt canvas'); if (!c) return; const g = c.getContext('2d'), s = cur.S, w = c.width, h = c.height; g.clearRect(0, 0, w, h); g.strokeStyle = '#ff6a5a'; g.lineWidth = 3; g.beginPath(); const y = m => h - 3 - clamp(m / 150) * (h - 6); for (let x = 0; x <= w; x += 3) { const ph = (((t - (w - x) / 95) * HR / 60) % 1 + 1) % 1, a = Math.exp(-(((ph - .16) / .08) ** 2)) + .34 * Math.exp(-(((ph - .4) / .08) ** 2)); const b = s.k && cur.t.id === 'va-iabp' && cur.P.vent ? .8 * Math.exp(-(((ph - .55) / .12) ** 2)) * (16 / Math.max(16, s.pp)) : 0; const v = s.map - s.pp / 3 + s.pp * (a + b); x ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); } g.stroke(); }
const HR = 84;
function compare(on) {
  const el = q('.all'); el.classList.toggle('on', on); q('.cmp').classList.toggle('on', on); if (!on) return; el.style.top = q('.hd').offsetHeight + 'px'; const L = TYPES.filter(t => filter === 'all' || t.fits.includes(filter)), gs = [...new Set(L.map(t => t.grp))];
  el.innerHTML = `<h3>Which ECMO fits the problem?</h3><p class="one">Lungs only: vein to vein. Heart, or heart and lungs: vein to artery. Three cannulas when one simple circuit is not enough.</p><div class="flt" role="group" aria-label="Filter">${FILTERS.map(f => `<button type="button" data-f="${f[0]}" class="${f[0] === filter ? 'on' : ''}">${f[1]}</button>`).join('')}</div><div class="gr">${gs.map(g => `<div class="gh">${esc(g)}</div>` + L.filter(t => t.grp === g).map(t => `<button type="button" data-t="${t.id}"><b>${esc(t.n)}</b><span class="code" style="margin-top:4px">${esc(t.code)}</span><small>${esc(t.one)}</small><small>❤️ ${DOTS(t.heart)} · 🫁 ${t.id === 'ecco2r' ? 'CO₂ only' : DOTS(t.lung)}</small></button>`).join('')).join('')}</div>`;
  el.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => { filter = b.dataset.f; compare(true); }; }); el.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => load(b.dataset.t); });
}
// ================= animation =================
let M4, QT, VP, SC, CO, EU, tt = 0;
function frame(dt) {
  const s = cur.S; tt += dt; U.t.value = tt; const ph = (tt * HR / 60) % 1, sys = Math.exp(-(((ph - .16) / .11) ** 2)); if (!M4) { M4 = new T.Matrix4(); QT = new T.Quaternion(); VP = V(); SC = V(); CO = new T.Color(); EU = new T.Euler(); }
  U.dist.value += (s.dist - U.dist.value) * Math.min(1, dt * 2.5); U.edema.value += (Math.max(s.edema, clamp((.35 - s.lungBase) * 1.6) * .75) - U.edema.value) * Math.min(1, dt * 1.5); U.beat.value = sys; U.sq.value = s.cpr ? 1.4 : clamp(cur.P.h * 1.25 + .06, 0, 1.2);
  const op = s.av ? sys : 0; for (const c of W.cusps) c.rotation.x += ((op * -1.05) - c.rotation.x) * Math.min(1, dt * 24);
  const chat = s.chat ? Math.sin(tt * 47) * .22 : 0; for (const l of W.lines) { l.t.offset.x -= l.dir * dt * l.flow(s) * .42 * (.62 / Math.max(.25, l.r)) ** .6 * .22; if (l.bm.userData.sat(s) < .97 && !(l.flow(s) === 0)) l.g.position.set(chat * .4, chat, 0); }
  if (W.rotor) W.rotor.rotation.z -= dt * (s.q > .05 ? 6 + s.q * 3.2 : 0); W.ring.material.opacity = .6 + .35 * Math.sin(tt * 4); W.ring.scale.setScalar(1 + .06 * Math.sin(tt * 4));
  if (W.iabp) { const f = cur.P.vent ? ss(.36, .44, ph) * (1 - ss(.86, .96, ph)) : 0, k = .25 + .75 * f, {b, p0, ctr} = W.iabp, A = b.geometry.attributes.position.array; for (let i = 0; i < A.length; i++) A[i] = ctr[i] + (p0[i] - ctr[i]) * k; b.geometry.attributes.position.needsUpdate = true; }
  let n = 0; const mx = 1500; for (const p of W.paths) { const on = p.on(s), a = p.u0(s), b = p.u1(s), N = Math.round(p.ph.length * clamp(on / 4, 0, 1) * clamp((b - a) * 1.4 + .1, .04, 1)), v = p.sp * (.35 + .16 * on) / p.L * (p.pulse ? .45 + 1.5 * sys * clamp(s.pp / 20, .15, 1) : 1);
    for (let i = 0; i < N && n < mx; i++, n++) { const c = p.ph[i]; c.u += dt * v / Math.max(.05, b - a); if (c.u > 1) c.u -= Math.floor(c.u); const u = a + c.u * (b - a), x = u * (p.P.length - 1), j = Math.min(p.P.length - 2, Math.floor(x)); VP.lerpVectors(p.P[j], p.P[j + 1], x - j); VP.x += c.x * p.r; VP.y += c.y * p.r; VP.z += c.z * p.r; EU.set(c.a + tt * 1.3, c.a * 2 + tt, c.x * 3); QT.setFromEuler(EU); const e = Math.min(1, c.u * 12, (1 - c.u) * 12) * p.sz; SC.set(e, e, e); W.rbc.setMatrixAt(n, M4.compose(VP, QT, SC)); satCol(clamp(p.satU ? p.satU(s, u) : p.sat(s), .2, 1), CO).multiplyScalar(1.5); W.rbc.setColorAt(n, CO); } }
  W.rbc.count = n; W.rbc.instanceMatrix.needsUpdate = true; W.rbc.instanceColor.needsUpdate = true;
  if (W.fly) { const k = ss(0, 1, (performance.now() - W.fly.s) / 1100); W.camera.position.lerpVectors(W.fly.p0, W.fly.p, k); W.controls.target.lerpVectors(W.fly.t0, W.fly.t, k); if (k >= 1) W.fly = null; }
  { const k = ss(45, 190, W.camera.position.distanceTo(W.controls.target)); for (const [m, a] of [[W.skin, .25], [W.bone, .22], [W.lung, .45]]) m.material.userData.k.value = mix(a, 1, k); }
  W.controls.update(); W.renderer.render(W.scene, W.camera); labels(); trace(tt);
}
function loop(now) { raf = requestAnimationFrame(loop); if (document.hidden || !pan.classList.contains('on') || q('.all').classList.contains('on')) { last = 0; return; } const dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; frame(dt); }
function drag() {
  const hd = q('.hd'), gr = q('.grip'); let m = '', sx, sy, r; const down = (e, k) => { if (innerWidth <= 600 || e.target.closest('select,button')) return; m = k; sx = e.clientX; sy = e.clientY; r = pan.getBoundingClientRect(); e.target.setPointerCapture?.(e.pointerId); e.preventDefault(); };
  hd.addEventListener('pointerdown', e => down(e, 'm')); gr.addEventListener('pointerdown', e => down(e, 's')); addEventListener('pointerup', () => { m = ''; });
  addEventListener('pointermove', e => { if (!m) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (m === 'm') { pan.style.left = clamp(r.left + dx, 90 - r.width, innerWidth - 90) + 'px'; pan.style.top = clamp(r.top + dy, 0, innerHeight - 44) + 'px'; } else { pan.style.width = Math.max(300, r.width + dx) + 'px'; pan.style.height = Math.max(360, r.height + dy) + 'px'; } });
}
export async function open(id, step = 0) {
  shell(); pan.classList.add('on'); pan.classList.toggle('nw', pan.clientWidth < 780); const ld = q('.ld');
  try { if (!W?.B) { ld.textContent = 'Loading the body…'; await libs(); if (!W) makeWorld(q('canvas.g')); W.B = await loadBody(f => { ld.textContent = 'Loading the body… ' + Math.round(clamp(f || 0) * 100) + '%'; }); if (!W.skin) buildBody(); cutState(); ld.textContent = ''; } }
  catch (e) { console.error('ecmo', e); ld.textContent = 'The 3D view could not load. Close this window and try again.'; return; }
  size(); if (id && byId(id)) load(id, step); else if (!cur) load(SIM === 'lungs' ? 'vv-fj' : 'va-fem', 0); if (id === 'all') compare(true); cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop);
}
export function close() { pan?.classList.remove('on'); cancelAnimationFrame(raf); }
window.EcmoTypes = {open, close, list: () => TYPES.map(t => [t.id, t.n]), solve, get state() { return cur && {id: cur.t.id, step: cur.step, P: cur.P, S: cur.S}; }, _t: {frame, stop() { cancelAnimationFrame(raf); }, get W() { return W; }}};

// ================= ways in =================
const pick = tx => /ecpella|impella.*ecmo|ecmo.*impella/i.test(tx) ? 'ecpella' : /ecpr/i.test(tx) ? 'ecpr' : /vv.?-?\s?ecmo|venovenous|ecmo referral/i.test(tx) ? 'vv-fj' : /va.?-?\s?ecmo|venoarterial/i.test(tx) ? 'va-fem' : SIM === 'lungs' ? 'vv-fj' : 'va-fem';
const btn = (cls, t, id) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; b.title = 'All ECMO types in 3D: cannulas, circuit, blood path, problems and gas sampling'; b.onclick = e => { e.stopPropagation(); open(id); }; return b; };
// the ways in are on the page before the window is ever opened, so they carry their own style
{ const st = document.createElement('style'); st.textContent = `.ecbtn{border-color:#ff8f7a!important}.ecchip{display:block;width:max-content;max-width:100%;margin:5px 4px 3px 0;background:#2a1412;color:#ffe3dc;border:1px solid #ff8f7a;border-radius:14px;padding:4px 11px;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:normal;text-align:left}`; document.head.appendChild(st); }
function ways() {
  for (const r of document.querySelectorAll('.sdock,.studyrow')) if (!r.querySelector('.ecbtn')) r.appendChild(btn('ecbtn', '🔴 ECMO types'));
  for (const c of document.querySelectorAll('.dvCap')) { const tx = c.querySelector('b')?.textContent || '', has = c.querySelector('.ecbtn'), y = /ECMO/i.test(tx) && c.classList.contains('on'); if (y && !has) { const b = btn('ecbtn', '🔴 All ECMO types', pick(tx)); c.insertBefore(b, c.lastElementChild); } else if (!y && has) has.remove(); }
  for (const h of document.querySelectorAll('h2,h3,h4,.et,.ttl,.title')) { if (h.closest('#ecmpan,#cvpan,#cwpan,#m3pan,#expanel,#popCut,select')) continue; const tx = h.textContent.trim(); if (h.dataset.ec === tx) continue; h.dataset.ec = tx; const bar = h.closest('.eh'), host = bar || h, old = host.nextElementSibling; if (old?.classList.contains('ecchip')) old.remove(); if (/ECMO|ECPR|still hypoxic after proning/i.test(tx) && tx.length < 120) host.insertAdjacentElement('afterend', btn('ecchip', '🔴 See the ECMO types in 3D', pick(tx))); }
}
setInterval(() => { if (!document.hidden) ways(); }, 1200); ways();
{ let u = new URLSearchParams(location.search); if (!u.has('ecmo')) try { u = new URL(performance.getEntriesByType('navigation')[0].name).searchParams; } catch (e) {}   // the lungs page may already have rewritten its address
  if (u.has('ecmo')) { const g = () => setTimeout(() => open(u.get('ecmo') || 'all', +u.get('estep') || 0), 900); document.readyState === 'complete' ? g() : addEventListener('load', g); } }
