// blood3d.js: blood that has left its vessel, sacs on a vessel and clots in the lung arteries, shown the way an opened specimen shows them.
// A pool of clotted blood is broken open toward the viewer at the depth of the vessel: dark jelly inside, fresh blood where it comes out, stained tissue with fat around it. Blood under the skull
// takes the shape of a lens (outside the dura) or of a crescent over the brain (under it) and presses the brain in; blood around the arteries at the base of the brain lies on them like a cast; blood in
// the stomach stands level. A sac on a neck is opened: layered clot against its wall, the channel, and the neck where the blood comes in. Everything is in cm. Used by lesions3d.js only.
import * as THREE from './three.module.min.js';
import {GL, grid, mesh, lobes, bulge, lump, seam, place, clamp, mix, ease, wrap, TAU} from './lesions3d.js?v=927';

// ---- a tile of clot jelly: rounded lumps with cracks between them, that repeats without a seam ----
const TN = 256, TC = 8; let TILE = null, TEX = null;
const hs = i => { const h = Math.sin(i * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); };
function tile() {                                        // heights from 0 to 1
  if (TILE) return TILE; TILE = new Float32Array(TN * TN); const P = []; for (let c = 0; c < TC * TC; c++) P.push(0.10 + 0.80 * hs(c), 0.10 + 0.80 * hs(c + 71), hs(c + 133));
  for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) {
    const u = x / TN * TC, v = y / TN * TC, w = 0.10 * Math.sin(v * TAU / TC * 5 + 1) + 0.06 * Math.sin(u * TAU / TC * 9), u1 = u + w, v1 = v + 0.10 * Math.sin(u * TAU / TC * 4) + 0.05 * Math.sin(v * TAU / TC * 11), X = Math.floor(u1), Y = Math.floor(v1); let a = 9, b = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = ((X + i + TC) % TC) + ((Y + j + TC) % TC) * TC, dx = X + i + P[c * 3] - u1, dy = Y + j + P[c * 3 + 1] - v1, d = dx * dx + dy * dy - 0.16 * P[c * 3 + 2]; if (d < a) { b = a; a = d; id = c; } else if (d < b) b = d; }
    const e = Math.sqrt(b + 0.2) - Math.sqrt(a + 0.2); TILE[y * TN + x] = clamp((0.44 + 0.34 * P[id * 3 + 2] + 0.26 * (1 - Math.max(0, a) * 1.2)) * (0.30 + 0.70 * ease(e / 0.30)), 0, 1);
  }
  return TILE;
}
function tex() {                                         // the same as a picture: red height, green and blue the slope
  if (TEX) return TEX; const T = tile(), D = new Uint8Array(TN * TN * 4), k = TN / TC; for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const i = (y * TN + x) * 4, dx = (T[y * TN + (x + 1) % TN] - T[y * TN + (x + TN - 1) % TN]) * k / 2, dy = (T[(y + 1) % TN * TN + x] - T[(y + TN - 1) % TN * TN + x]) * k / 2; D[i] = T[y * TN + x] * 255; D[i + 1] = clamp(dx / 6 + 0.5, 0, 1) * 255; D[i + 2] = clamp(dy / 6 + 0.5, 0, 1) * 255; D[i + 3] = 255; }
  TEX = new THREE.DataTexture(D, TN, TN); TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.magFilter = THREE.LinearFilter; TEX.minFilter = THREE.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = 4; TEX.needsUpdate = true; return TEX;
}
function lumps(u, v) { const T = tile(); u = (u / TC % 1 + 1) % 1 * TN; v = (v / TC % 1 + 1) % 1 * TN; const x = u | 0, y = v | 0, f = u - x, g = v - y, x1 = (x + 1) % TN, y1 = (y + 1) % TN; return (T[y * TN + x] * (1 - f) + T[y * TN + x1] * f) * (1 - g) + (T[y1 * TN + x] * (1 - f) + T[y1 * TN + x1] * f) * g; }      // height at a place, u and v in lumps

// ---- how it looks. lP: place in cm. lQ and lK mean different things for each kind, see where they are filled ----
const LOOK = `
// clot: dark jelly. h: 1 on top of a lump, 0 in a crack; old: 1 for blood that has stood for weeks (brown, like old oil)
vec3 jelly(vec3 p, float h, float old) {
  float n = lf(p*1.25), m = mix(.5, ln(p*8.0+2.0), lsee(p, 8.0));
  vec3 q = mix(sr(.10,.004,.012), sr(.36,.024,.032), smoothstep(.12, 1.0, h*.85 + .55*(n-.5) + .16*(m-.5)));
  float st = 1.0 - smoothstep(.0, .035, abs(ln(p*vec3(2.1,1.0,2.1)+11.0) - .5)); q = mix(q, sr(.62,.34,.29), .42*st*smoothstep(.55,.72,lf(p*.8+5.0)));      // a few pale strands of fibrin
  vec3 o = mix(sr(.17,.055,.025), sr(.40,.17,.085), smoothstep(.2,.8,h*.5+n*.6)); q = mix(q, o, old);
  return q;
}
// the tissue it has pushed aside: a thin skin soaked with blood, with lobules of fat
vec3 stained(vec3 p, float fat) {
  float m = ln(p*4.6+3.0), g = mix(.5, ln(p*19.0), lsee(p, 19.0)), f = smoothstep(.54,.66, ln(p*vec3(5.7,4.9,5.7)+41.0)*.7+ln(p*2.1+7.0)*.3)*fat;
  vec3 q = mix(sr(.33,.055,.05), sr(.55,.20,.16), m); q = mix(q, mix(sr(.70,.40,.20), sr(.82,.62,.36), ln(p*8.0+9.0)), f*.8); return q*(.86+.28*g);
}
`;
const FINE = `
// thin vessels on a surface: the lines where a noise passes its middle, equally wide everywhere (distance = value / slope), broken up so that they do not close to cells. k: size, w: half width in cells
float fn(vec3 u) { return .56*ln(u) + .29*ln(u.yzx*1.87+5.3) + .15*ln(u.zxy*3.7+11.0); }
float fine(vec3 p, float k, float w) { vec3 u = mat3(.80,.36,-.48, -.60,.48,-.64, .0,.80,.60)*p*k; float s = length(fwidth(u)); if (s > .9) return 0.0; float a = fn(u), d = abs(a - .5)/max(length(vec3(fn(u+vec3(.06,0.,0.)), fn(u+vec3(0.,.06,0.)), fn(u+vec3(0.,0.,.06))) - a)/.06, .45); w *= .4 + 1.2*ln(u*.37+7.0);
  return (1.0 - smoothstep(w*.6, w + .006 + s*.8, d))*min(1.0, w*2.2/max(s, 1e-4) + .2)*smoothstep(.9,.5,s)*smoothstep(.36,.46, ln(u*.57+61.0)); }
`;
const LAYERS = `
// the wall of a sac and the clot laid down in it, cut across. e: 0 at the channel, 1 at the outside; w: share of the wall itself; k: 1 clean, 2 infected
vec3 layers(vec3 p, float e, float w, float th, float k) {
  float n = lf(p*2.4), m = mix(.5, ln(p*9.0+4.0), lsee(p, 9.0)), g = mix(.5, ln(p*31.0), lsee(p, 31.0)), d = e*th;
  float l = smoothstep(.15,.95,.5+.5*sin(d*34.0 + 3.4*n)); vec3 old = mix(sr(.50,.22,.17), sr(.72,.46,.36), l), yo = mix(sr(.26,.03,.035), sr(.48,.12,.11), l);
  vec3 q = mix(yo, old, smoothstep(.1,.85,e+.35*(n-.5)));
  if (k > 1.5) { vec3 u = p*2.3 + 1.5*vec3(lf(p*1.7+3.0), lf(p*1.7+13.0), lf(p*1.7+23.0)); q = mix(q, mix(sr(.58,.32,.20), sr(.80,.68,.42), ln(u*3.0)), .72*smoothstep(.36,.72,lf(u+7.0))); q = mix(q, sr(.24,.03,.03), .6*smoothstep(.56,.68,lf(p*2.2+27.0))); }
  vec3 wall = mix(sr(.90,.70,.58), sr(.74,.36,.30), smoothstep(.35,.75,m)); if (k > 1.5) wall = mix(wall, sr(.62,.20,.17), .55);
  return mix(q, wall, smoothstep(1.0-w-.02, 1.0-w+.02, e))*(.88+.24*g);
}
`;
const shared = {};
function look(kind, U, sz, cut, hole) {
  const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.3, clearcoat: 0.75, clearcoatRoughness: 0.16, side: THREE.FrontSide, transparent: kind === 'cist' || kind === 'cyst', depthWrite: kind !== 'cist' && kind !== 'cyst'}); m.name = 'lesion ' + kind; m.envMapIntensity = 0.6;
  const own = {uSz: {value: new THREE.Vector3(...(sz || [1, 1, 1]))}, uCut: cut || {value: new THREE.Vector4(0, 0, 1, 99)}, uHole: hole || {value: new THREE.Vector4(0, 0, 0, 0)}, uE: {value: new THREE.Vector4()}, uF: {value: new THREE.Vector4()}, uTile: {value: kind === 'pool' ? tex() : null}, uSc: {value: 1}}; m.userData.own = own;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, own, U && U.uT ? {uT: U.uT} : {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aQ, aK; attribute vec3 aC; varying vec3 lP, lO, lC; varying vec4 lQ, lK; uniform vec3 uSz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nlO = position; lP = position*uSz; lQ = aQ; lK = aK; lC = aC - position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lP, lO, lC; varying vec4 lQ, lK; uniform vec4 uCut, uHole;' + (kind === 'pool' ? 'uniform vec4 uE, uF; uniform float uSc; uniform sampler2D uTile; vec3 lTilt;' : '') + GL.slice(0, GL.indexOf('// lQ: x depth')) + LOOK + FINE + LAYERS)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + BODY[kind])
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = lRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 lb = lP*7.0, l2 = lP*25.0; float s1 = lsee(lb, 1.0), s2 = lsee(l2, 1.0); normal = normalize(normal + (vec3(ln(lb), ln(lb+9.1), ln(lb+17.7)) - 0.5)*lBump*1.7*s1 + (vec3(ln(l2), ln(l2+9.1), ln(l2+17.7)) - 0.5)*lBump*s2' + (kind === 'pool' ? ' - (viewMatrix*vec4(lTilt, 0.0)).xyz' : '') + '); }');
  };
  m.customProgramCacheKey = () => 'vas-blood-' + kind; return m;
}
const BODY = {
  // the broken face of a pool. lQ: x way from the middle to the edge (0 to 1), y height of the lump, z distance to the edge at x = 0 in cm, w fresh blood; lK: x fat around it, y old
  pool: `{ if (distance(lP, uHole.xyz) < uHole.w) discard; float f = lQ.x, n = lf(lP*1.1+3.0), fr = lQ.w*smoothstep(.15,.75, lQ.w + .5*(n-.5)), rim = 1.0 - pow(f, 6.0); vec2 u = vec2(dot(lP, uE.xyz) + uE.w, dot(lP, uF.xyz) + uF.w)*uSc;
    vec4 a = texture2D(uTile, u), b = texture2D(uTile, u*2.37 + vec2(.46,.24)); float big = smoothstep(.38,.72, lf(lP*uSc*5.2+17.0)), fine = smoothstep(.45,.75, lf(lP*uSc*7.0+3.0)), k = rim*(1.0-.85*fr), k1 = k*(.16+.84*big), k2 = k*.6*fine; vec2 g = ((a.gb-.5)*k1 + (b.gb-.5)*k2)*6.0; lTilt = (uE.xyz*g.x + uF.xyz*g.y)*.40; float h = .62 + (a.r-.62)*k1*.8 + (b.r-.62)*k2*.7;
    vec3 q = jelly(lP, h, lK.y); q = mix(q, sr(.50,.014,.018), .85*fr);
    float se = smoothstep(.42,.16,a.r)*smoothstep(.45,.8,f)*smoothstep(.45,.62,ln(lP*1.5+23.0)); q = mix(q, sr(.52,.25,.10), .5*se);
    float e = (1.0-f)*lQ.z, w = .03 + .20*smoothstep(.35,.8,ln(lP*2.6+31.0)), t = 1.0 - smoothstep(w*.4, w, e); q = mix(q, stained(lP, lK.x), t); lRough = mix(mix(.26,.10,fr), .46, t); lBump = mix(.07, .20, t)*(1.0-.8*fr); diffuseColor.rgb = q; }`,
  // its outside. The part in front of the cut is taken away
  peel: `{ if (dot(lO, uCut.xyz) > uCut.w || distance(lP, uHole.xyz) < uHole.w) discard; float c = smoothstep(.40,.60, lf(lP*.85+13.0)); diffuseColor.rgb = mix(jelly(lP, .62+.5*(lf(lP*2.1)-.5), lK.y), stained(lP, lK.x), c*lK.z); lRough = mix(.16,.40,c*lK.z); lBump = .13; }`,
  // blood that lies on the arteries like a cast, the arteries show through it. lQ.x: how thick it is there (0 to 1)
  cist: `{ float n = lf(lP*2.6), v = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.rgb = mix(sr(.20,.010,.016), sr(.50,.030,.034), smoothstep(.25,.75,n)); diffuseColor.a = clamp((.40 + .45*v*v + .35*smoothstep(.45,.7,n))*smoothstep(.0,.35,lQ.x), 0.0, .92); lRough = .2; lBump = .18; }`,
  // blood in the stomach. lQ.x: 1 on the level surface
  level: `{ float n = lf(lP*1.6); vec3 q = mix(sr(.22,.010,.014), sr(.42,.020,.022), smoothstep(.3,.7,n)); q = mix(q, sr(.09,.01,.01), .6*smoothstep(.56,.68,lf(lP*2.7+8.0))); diffuseColor.rgb = q; lRough = mix(.22,.05,lQ.x); lBump = mix(.045,.015,lQ.x); }`,
  // the inside of a sac. lQ: x way from the channel to the outside, y thickness in cm, z share of the wall, w 1 on the cut face; lK: x infected, y how near the neck, z clot here
  sac: `{ vec3 q; float n = lf(lP*2.3); if (lQ.w > .5) { q = layers(lP, lQ.x, lQ.z, lQ.y, lK.x); lRough = .40; lBump = .22; }
    else { vec3 li = mix(sr(.88,.56,.45), sr(.76,.32,.27), smoothstep(.3,.7,n)), cl = mix(jelly(lP, .4+.6*lf(lP*2.0), 0.0), sr(.58,.26,.21), .55*smoothstep(.48,.66,lf(lP*1.7+4.0))); if (lK.x > 1.5) { vec3 u = lP*2.1 + 1.5*vec3(lf(lP*1.6+3.0), lf(lP*1.6+13.0), lf(lP*1.6+23.0)); cl = mix(cl, mix(sr(.58,.32,.20), sr(.80,.68,.42), ln(u*3.0)), .75*smoothstep(.36,.70,lf(u+7.0))); }
      q = mix(li, cl, smoothstep(.2,.7,lK.z + .5*(n-.5))); float h = smoothstep(.75, 1.0, lK.y); q = mix(q, mix(sr(.80,.36,.30), sr(.24,.008,.014), smoothstep(.80,.94,lK.y)), h); lRough = mix(.30,.12,h); lBump = .20*(1.0-h); }
    diffuseColor.rgb = q; }`,
  worm: `{ diffuseColor.rgb = clotW(lP, lQ); }`,
  // a hard, knobbly mass of cancer and matted lymph nodes: gray-tan, with pale firm patches, dark spots of old blood, black specks of soot from the lung and a few thin vessels
  mass: `{ vec3 p = lP, w = vec3(ln(p*1.3+3.0), ln(p*1.3+13.0), ln(p*1.3+23.0)); float n = lf(p*.9), g = mix(.5, ln(p*17.0), lsee(p, 17.0)), m = ln(p*4.7+7.0); vec3 q = mix(sr(.47,.27,.24), sr(.70,.53,.45), smoothstep(.25,.75, n + .25*(m-.5))); q = mix(q, sr(.55,.20,.18), .50*smoothstep(.48,.74, lf(p*1.3+31.0)));
    q = mix(q, sr(.22,.06,.07), .55*smoothstep(.60,.74, lf(p*1.5+51.0))); q = mix(q, sr(.13,.12,.13), .50*smoothstep(.68,.76, ln(p*6.0+3.0))*smoothstep(.45,.6,lf(p*1.2+70.0)));
    float a = max(fine(p + .25*w, 1.3, .020), .8*fine(p + .16*w + 9.0, 2.9, .020)); q = mix(q, sr(.50,.05,.055), .80*a); q = mix(q, sr(.24,.05,.12), .6*fine(p + .2*w + 19.0, 1.2, .024)); diffuseColor.rgb = q*(.88+.24*g); lRough = .40; lBump = .26; }`,
  // carotid body tumor: red-brown, firm, smooth, covered by a dense net of thin arteries and veins
  glomus: `{ vec3 p = lP, w = vec3(ln(p*2.1+3.0), ln(p*2.1+13.0), ln(p*2.1+23.0)); float n = lf(p*1.7), g = mix(.5, ln(p*24.0), lsee(p, 24.0)); vec3 q = mix(sr(.34,.085,.070), sr(.55,.20,.15), smoothstep(.25,.75, n)); q = mix(q, sr(.70,.40,.31), .35*smoothstep(.52,.72,lf(p*2.6+41.0)));
    float a = max(fine(p + .20*w, 2.2, .022), .85*fine(p + .13*w + 5.0, 4.6, .024)), b = max(fine(p + .20*w + 17.0, 1.8, .026), .8*fine(p + .13*w + 27.0, 4.9, .024)); q = mix(q, sr(.20,.04,.09), .75*b); q = mix(q, sr(.68,.06,.05), .85*a); diffuseColor.rgb = q*(.88+.24*g); lRough = .30; lBump = .16; }`,
  // a cyst in the wall of an artery: a thin tight skin with small vessels, clear yellow jelly behind it
  cyst: `{ vec3 p = lP, w = vec3(ln(p*2.6+3.0), ln(p*2.6+13.0), ln(p*2.6+23.0)); float n = lf(p*2.0), e = 1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))); vec3 q = mix(sr(.60,.40,.21), sr(.80,.64,.40), smoothstep(.2,.8,n)); float a = max(fine(p + .15*w, 3.4, .020), .8*fine(p + .1*w + 9.0, 6.5, .022)); q = mix(q, sr(.60,.07,.06), .75*a); q = mix(q, sr(.90,.76,.60), .55*e*e); diffuseColor.rgb = q; diffuseColor.a = clamp(.82 + .18*e*e + .2*a, 0.0, 1.0); lRough = .10; lBump = .05; }`,
};
const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
export const body = (kind, U, size) => look(kind, U, size);          // a tumor or a cyst (lesions3d.js gives the shape)

// ---- a pool of clotted blood ----
const CA = 96, DN = 48; let DISC = null;
function disc() {                                          // a square net bent into a circle: [way from the middle, angle] of every point
  if (DISC) return DISC; DISC = []; for (let i = 0; i <= DN; i++) for (let j = 0; j <= DN; j++) { const x = i / DN * 2 - 1, y = j / DN * 2 - 1; let r = 0, a = 0; if (x || y) { if (Math.abs(x) > Math.abs(y)) { r = x; a = Math.PI / 4 * y / x; } else { r = y; a = Math.PI / 2 - Math.PI / 4 * x / y; } } if (r < 0) { r = -r; a += Math.PI; } DISC.push([r, ((a / TAU) % 1 + 1) % 1]); } return DISC;
}
export function addPool(b, G, ctx) {                      // b: {l, c: middle, size, V: where the vessel bleeds, r: its width there, seed}
  const as = b.l.as, sac = b.sac, hole = {value: sac ? new THREE.Vector4(sac.c[0] - b.c[0], sac.c[1] - b.c[1], sac.c[2] - b.c[2], sac.rd * 0.96) : new THREE.Vector4(0, 0, 0, 0)}; if (as === 'lens' || as === 'crescent') { const P = under(b, G, ctx); if (P) return P; } if (as === 'cast') return casts(b, G, ctx); if (as === 'level') { const P = level(b, G, ctx); if (P) return P; }
  const W = lobes(b.seed * 9), cut = {value: new THREE.Vector4(0, 0, 1, 9)}, fat = b.l.fat ?? 1, g = lump(W, 26), n = g.attributes.position.count, K = new Float32Array(n * 4); for (let i = 0; i < n; i++) { K[i * 4] = fat; K[i * 4 + 1] = b.l.old || 0; K[i * 4 + 2] = 1; }
  g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aK', new THREE.BufferAttribute(K, 4)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const m = new THREE.Mesh(g, look('peel', ctx.U, b.size, cut, hole)); m.position.set(...b.c); m.scale.set(...b.size); m.name = 'hematoma'; m.raycast = () => {}; G.add(m);
  const idx = []; grid(DN + 1, DN + 1, 0, idx, true);
  const A = mesh(m, (DN + 1) * (DN + 1), idx, look('pool', ctx.U, b.size, null, hole)); A.m.name = 'hematoma'; return {b, W, cut, m, A, d: null, slice};
}
function frame(D) { const e1 = V3(D).cross(Math.abs(D[1]) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(); return [e1, V3(D).cross(e1).normalize()]; }
function slice(P, D) {                                    // break it open across the direction D to the viewer
  const {b, W, cut, A} = P, S = b.size, n = [D[0] * S[0], D[1] * S[1], D[2] * S[2]], l = Math.hypot(...n), v = [0, 1, 2].map(k => b.V[k] - b.c[k]), rel = v[0] * D[0] + v[1] * D[1] + v[2] * D[2], inside = Math.hypot(v[0] / S[0], v[1] / S[1], v[2] / S[2]) < 1.15, d = b.sac ? clamp(([0, 1, 2].reduce((s, k) => s + (b.sac.c[k] - b.c[k]) * D[k], 0) + 0.12 * b.sac.rd) / l, -0.6, 0.6) : inside ? clamp((rel - 0.3 * b.r) / l, -0.5, 0.4) : 0.1; for (let k = 0; k < 3; k++) n[k] /= l;
  const [E, F] = frame(D), O = [D[0] * d * l, D[1] * d * l, D[2] * d * l], small = Math.min(...S), cs = clamp(small * 0.40, 0.16, 1.5), vx = v[0] * E.x + v[1] * E.y + v[2] * E.z, vy = v[0] * F.x + v[1] * F.y + v[2] * F.z, deep = 0.30 * small, wide = Math.max(0.36 * small, 2.4 * b.r); let i4 = 0, i3 = 0;
  cut.value.set(n[0], n[1], n[2], d); const T = [];
  for (let j = 0; j < CA; j++) { const a = j / CA * TAU, c = Math.cos(a), s = Math.sin(a), x = E.x * c + F.x * s, y = E.y * c + F.y * s, z = E.z * c + F.z * s; let lo = 0, hi = 2.4 * Math.max(...S); for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2, px = (O[0] + x * t) / S[0], py = (O[1] + y * t) / S[1], pz = (O[2] + z * t) / S[2], r = Math.hypot(px, py, pz) || 1e-6; if (r < bulge(W, px / r, py / r, pz / r)) lo = t; else hi = t; } T.push([x, y, z, lo, c, s]); }
  for (const [g, an] of disc()) {
    const f = 1 - Math.pow(1 - g, 1.25), rim = 1 - f ** 6, jx = an * CA, j0 = Math.floor(jx) % CA, jf = jx - Math.floor(jx), t = T[j0], t2 = T[(j0 + 1) % CA], R = t[3] + (t2[3] - t[3]) * jf, r = R * f, u = r * Math.cos(an * TAU), w = r * Math.sin(an * TAU), q = inside ? Math.exp(-(((u - vx) ** 2 + (w - vy) ** 2) / (wide * wide))) : 0;
    const z = -deep * q * rim - 0.14 * small * (1 - f * f) + 0.60 * cs * (lumps(u / cs * 0.36 + b.seed * 9, w / cs * 0.36 + b.seed * 4) - 0.6) * rim * (1 - 0.7 * q) - 0.12 * cs * (1 - rim) * lumps(u / cs * 1.3 + 3, w / cs * 1.3);
    A.pos[i3] = (O[0] + E.x * u + F.x * w + D[0] * z) / S[0]; A.pos[i3 + 1] = (O[1] + E.y * u + F.y * w + D[1] * z) / S[1]; A.pos[i3 + 2] = (O[2] + E.z * u + F.z * w + D[2] * z) / S[2];
    A.Q[i4] = f; A.Q[i4 + 1] = 0; A.Q[i4 + 2] = R; A.Q[i4 + 3] = q; A.K[i4] = b.l.fat ?? 1; A.K[i4 + 1] = b.l.old || 0; i3 += 3; i4 += 4;
  }
  A.g.computeVertexNormals(); { const w = A.m.material.userData.own; w.uE.value.set(E.x, E.y, E.z, b.seed * 5 * cs); w.uF.value.set(F.x, F.y, F.z, b.seed * 3 * cs); w.uSc.value = 1 / (cs * TC); }
  for (const k of ['position', 'normal', 'aQ', 'aK']) A.g.attributes[k].needsUpdate = true;
}

// ---- blood under the skull ----
// how far the brain reaches in every direction, smoothed over the furrows (this is where the dura lies)
export function envelope(geos) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const g of geos) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { if (p[i + k] < lo[k]) lo[k] = p[i + k]; if (p[i + k] > hi[k]) hi[k] = p[i + k]; } }
  if (lo[0] > 1e8) return null; const c = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2), NA = 72, NB = 36; let M = new Float32Array(NA * NB);
  for (const g of geos) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const x = p[i] - c[0], y = p[i + 1] - c[1], z = p[i + 2] - c[2], r = Math.hypot(x, y, z) || 1, a = Math.min(NA - 1, (Math.atan2(z, x) / TAU + 0.5) * NA | 0), b = Math.min(NB - 1, Math.acos(clamp(y / r, -1, 1)) / Math.PI * NB | 0), j = b * NA + a; if (r > M[j]) M[j] = r; } }
  for (let it = 0; it < 40 && M.includes(0); it++) { const Q = M.slice(); for (let b = 0; b < NB; b++) for (let a = 0; a < NA; a++) if (!M[b * NA + a]) { let s = 0, n = 0; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const y = b + j; if (y < 0 || y >= NB) continue; const v = M[y * NA + (a + i + NA) % NA]; if (v) { s += v; n++; } } if (n) Q[b * NA + a] = s / n; } M = Q; }
  for (let it = 0; it < 3; it++) { const Q = M.slice(); for (let b = 0; b < NB; b++) for (let a = 0; a < NA; a++) { let s = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const y = clamp(b + j, 0, NB - 1), v = M[y * NA + (a + i + NA) % NA], w = it ? 1 : Math.max(0.2, v - M[b * NA + a] + 0.6); s += v * w; n += w; } Q[b * NA + a] = s / n; } M = Q; }
  return {c, at(x, y, z) { const r = Math.hypot(x, y, z) || 1, u = ((Math.atan2(z, x) / TAU + 0.5) * NA - 0.5 + NA) % NA, v = clamp(Math.acos(clamp(y / r, -1, 1)) / Math.PI * NB - 0.5, 0, NB - 1.001), a = u | 0, b = v | 0, f = u - a, g = v - b, a1 = (a + 1) % NA; return (M[b * NA + a] * (1 - f) + M[b * NA + a1] * f) * (1 - g) + (M[(b + 1) * NA + a] * (1 - f) + M[(b + 1) * NA + a1] * f) * g; }};
}
// l.at: direction from the middle of the brain; size: thickness, half height, half length. lens: thick in the middle, blunt edge, held by the sutures. crescent: thin and wide, follows the brain, never crosses the middle
export const PROFILE = {lens: s => Math.pow(Math.max(0, 1 - s * s), 0.72), crescent: s => Math.pow(Math.max(0, 1 - Math.pow(s, 2.6)), 0.9)};
function under(b, G, ctx) {
  const M = ctx.brain && ctx.brain(); if (!M) return null; const l = b.l, c = M.c, d0 = (l.at ? V3(l.at) : V3(b.V).add(V3(l.off || [0, 0, 0])).sub(V3(c))).normalize(), R0 = M.at(d0.x, d0.y, d0.z), up = new THREE.Vector3(0, 1, 0).addScaledVector(d0, -d0.y).normalize(), ap = d0.clone().cross(up).normalize(), A = l.size[1], B = l.size[2], T = l.size[0], prof = PROFILE[l.as], N = 30, S = 72, side = Math.sign(d0.x) || 1, idx = [];
  const mm = mesh(G, 2 * (N + 1) * (S + 1), (grid(N + 1, S + 1, 0, idx, false), grid(N + 1, S + 1, (N + 1) * (S + 1), idx, true), idx), look('peel', ctx.U)); mm.m.name = 'hematoma'; const o = new THREE.Vector3(), mid = d0.clone().multiplyScalar(R0).add(V3(c)); let v = 0;
  for (const inn of [0, 1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++, v++) {
    const s = Math.sin(i / N * Math.PI / 2), a = j / S * TAU, wob = 1 + 0.05 * Math.sin(3 * a + b.seed * 9) + 0.035 * Math.sin(5 * a + 2 + b.seed * 5), u = s * A * wob * Math.cos(a), w = s * B * wob * Math.sin(a), th = Math.hypot(u, w) / R0, k = Math.hypot(u, w) || 1;
    o.copy(d0).multiplyScalar(Math.cos(th)).addScaledVector(up, Math.sin(th) * u / k).addScaledVector(ap, Math.sin(th) * w / k); const R = M.at(o.x, o.y, o.z) + 0.10, keep = ease((o.x * side * R - 0.25) / 1.4), t = T * prof(s) * keep * (1 + 0.10 * Math.sin(u * 1.7 + 1) * Math.sin(w * 1.3 + b.seed * 7)), r = R - (inn ? t : 0) + (inn ? 0 : 0.03 * prof(s));
    const i3 = v * 3, i4 = v * 4; mm.pos[i3] = c[0] + o.x * r - mid.x; mm.pos[i3 + 1] = c[1] + o.y * r - mid.y; mm.pos[i3 + 2] = c[2] + o.z * r - mid.z; mm.K[i4] = 0; mm.K[i4 + 1] = l.old || 0; mm.K[i4 + 2] = inn ? 0 : 0.35;
  }
  mm.g.computeVertexNormals(); { const q = 4 * (S + 1) + 3, a = mm.nor; if (a[q * 3] * d0.x + a[q * 3 + 1] * d0.y + a[q * 3 + 2] * d0.z < 0) flip(mm); } seam(mm, 2 * (N + 1), S + 1); mm.m.position.copy(mid); mm.m.renderOrder = 5; b.size = [1, 1, 1];
  if (ctx.press) ctx.press({c, d: d0, up, ap, A, B, T, R: R0, lens: l.as === 'lens', side}); return {b, m: mm.m, d: 1};
}
export function flip(A) { const I = A.g.index.array, N = A.g.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; } for (let i = 0; i < N.length; i++) N[i] *= -1; }

// ---- blood in the spaces at the base of the brain: it lies on the arteries like a cast, thickest at the leak ----
function casts(b, G, ctx) {
  const list = ctx.near(b.V, b.l.wide || 3.4, b.l.on), S = 18, pos = [], ctr = [], Q = [], K = [], idx = [], o = new Float64Array(12), wide = b.l.wide || 3.4;
  for (const ob of list) {
    const n = Math.max(4, Math.round(ob.len / 0.14)), at = pos.length / 3; let rows = 0, last = 0;
    for (let i = 0; i <= n; i++) {
      const w = i / n * ob.len; place(ob.L, w, o); const d = Math.hypot(o[0] - b.V[0], o[1] - b.V[1], o[2] - b.V[2]), f = ease((1 - d / wide) * 1.5), R = ob.R[Math.min(ob.n - 1, Math.round(i / n * (ob.n - 1)))], sh = R + 0.015 + 0.34 * f * (0.75 + 0.35 * Math.sin(w * 3.1 + ob.len) + 0.2 * Math.sin(w * 7.3 + 1)); if (f <= 0.001) { last = 0; continue; }
      for (let j = 0; j <= S; j++) { const h = j / S * TAU, k = sh * (1 + 0.12 * Math.sin(3 * h + w * 4) + 0.10 * Math.sin(5 * h - w * 6.1)); for (let e = 0; e < 3; e++) { pos.push(o[e] + (o[6 + e] * Math.cos(h) + o[9 + e] * Math.sin(h)) * k); ctr.push(o[e]); } Q.push(f, 0, 0, 0); K.push(0, 0, 0, 0); }
      if (last) grid(2, S + 1, at + (rows - 1) * (S + 1), idx, false); last = 1; rows++;
    }
  }
  const A = mesh(G, pos.length / 3, idx, look('cist', ctx.U)); A.pos.set(pos); A.ctr.set(ctr); A.Q.set(Q); A.K.set(K); A.g.computeVertexNormals(); for (let i = 0; i < A.pos.length; i++) { A.pos[i] -= b.V[i % 3]; A.ctr[i] -= b.V[i % 3]; } A.m.position.set(...b.V);      // around its own place, so that it can grow
  A.m.name = 'hematoma'; A.m.renderOrder = 5; b.size = [1, 1, 1]; return {b, m: A.m, d: 1};
}

// ---- blood that stands in the stomach: the shape of the stomach a little smaller, level at the top ----
function level(b, G, ctx) {
  const src = ctx.organ && ctx.organ(b.l.of || 'Stomach'); if (!src) return null; const p = src.attributes.position, N = src.attributes.normal, n = p.count, id = src.index ? Array.from(src.index.array) : Array.from({length: n}, (_, i) => i), lo = [1e9, 1e9], c = [0, 0, 0]; let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const y = p.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); c[0] += p.getX(i) / n; c[1] += y / n; c[2] += p.getZ(i) / n; }
  const top = y0 + (y1 - y0) * (b.l.fill || 0.5), A = mesh(G, n, id, look('level', ctx.U)), sh = b.l.wall || 0.35;
  for (let i = 0; i < n; i++) { const y = p.getY(i) - N.getY(i) * sh, up = y > top; A.pos[i * 3] = p.getX(i) - N.getX(i) * sh - c[0]; A.pos[i * 3 + 1] = Math.min(top, y) - c[1]; A.pos[i * 3 + 2] = p.getZ(i) - N.getZ(i) * sh - c[2]; A.Q[i * 4] = up ? 1 : 0; }
  A.g.computeVertexNormals(); for (let i = 0; i < n; i++) if (A.Q[i * 4]) { A.nor[i * 3] = 0; A.nor[i * 3 + 1] = 1; A.nor[i * 3 + 2] = 0; }
  // the organ's own wall: only the half behind the blood is drawn, so from every side one looks into the opened organ and its edge stands around the blood
  if (b.l.of) { const w = new THREE.Mesh(src.clone(), shared.gut ||= new THREE.MeshPhysicalMaterial({color:0xdba79a, side:THREE.BackSide, roughness:0.45, clearcoat:0.5})); w.name = 'bowel wall'; w.userData.look = 'mucosa'; w.raycast = () => {}; G.add(w); }
  A.m.name = 'hematoma'; A.m.position.set(...c); A.m.renderOrder = 1; b.size = [1, 1, 1]; return {b, m: A.m, d: 1};
}

// ---- a sac on a neck, opened toward the viewer ----
// geo: the outside as lesions3d.js has built it, s: {mid, rd, ax (direction from the vessel to the top), neck}. The part of the outside in front of the cut is taken away (attribute aW, see core.js)
const SA = 72, SF = 9, SB = 20;
export function openSac(X, c, G, ctx, outer) {
  const s = c.sac, M = envelope([outer.geometry]), idx = []; for (let j = 0; j < SA; j++) { const j1 = (j + 1) % SA; for (let i = 0; i < SF - 1; i++) { const a = i * SA + j, e = i * SA + j1; idx.push(a, a + SA, e, e, a + SA, e + SA); } for (let i = 0; i < SB - 1; i++) { const o = SF * SA, a = o + i * SA + j, e = o + i * SA + j1; idx.push(a, e, a + SA, e, e + SA, a + SA); } }
  const n = outer.geometry.attributes.position.count; outer.geometry.setAttribute('aW', new THREE.BufferAttribute(new Float32Array(n * 2).fill(-1), 2)); const A = mesh(G, (SF + SB) * SA, idx, shared.sac || (shared.sac = look('sac', ctx.U))); A.m.name = 'sac'; A.m.userData.ves = X.ob;
  return {b: {c: M.c, V: M.c, l: c.l}, X, c, M, A, outer, d: null, slice: cutSac};
}
function cutSac(P, D) {
  const {c, M, A, outer} = P, s = c.sac, rd = s.rd, [E, F] = frame(D), off = 0.16 * rd, O = M.c, wall = Math.max(0.035, 0.05 * rd), bad = c.how === 'sac' && c.l.bad ? 2 : 1, fill = c.l.clot ?? 0.42, dir = new THREE.Vector3(), T = [], nk = [0, 1, 2].map(k => -s.ax[k]), na = Math.atan2(s.neck * 0.92, Math.max(0.3 * rd, rd * 0.95));
  // clot lies thickest on the side away from the neck
  const thick = (x, y, z) => { const h = -(x * nk[0] + y * nk[1] + z * nk[2]), g = Math.acos(clamp(-h, -1, 1)); return rd * fill * (0.32 + 0.30 * h + 0.13 * Math.sin(x * 4.1 + z * 3 + c.f * 9) + 0.08 * Math.sin(y * 7 + x * 5)) * ease((g - na * 1.15) / 0.55); };
  for (let j = 0; j < SA; j++) { const a = j / SA * TAU, x = E.x * Math.cos(a) + F.x * Math.sin(a), y = E.y * Math.cos(a) + F.y * Math.sin(a), z = E.z * Math.cos(a) + F.z * Math.sin(a); let lo = 0, hi = 4 * rd; for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2, px = D[0] * off + x * t, py = D[1] * off + y * t, pz = D[2] * off + z * t; if (Math.hypot(px, py, pz) < M.at(px, py, pz)) lo = t; else hi = t; } T.push([x, y, z, lo]); }
  let v = 0; const put = (x, y, z, q0, q1, q2, q3, k0, k1, k2) => { const a = v * 3, b = v * 4; A.pos[a] = O[0] + x; A.pos[a + 1] = O[1] + y; A.pos[a + 2] = O[2] + z; A.Q[b] = q0; A.Q[b + 1] = q1; A.Q[b + 2] = q2; A.Q[b + 3] = q3; A.K[b] = k0; A.K[b + 1] = k1; A.K[b + 2] = k2; v++; }, near = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return clamp(1.55 - Math.acos(clamp((x * nk[0] + y * nk[1] + z * nk[2]) / l, -1, 1)) / na * 0.62, 0, 1); };
  for (const t of T) { const l = Math.hypot(t[3], off), x = (t[0] * t[3] + D[0] * off) / l, y = (t[1] * t[3] + D[1] * off) / l, z = (t[2] * t[3] + D[2] * off) / l; t.th = Math.min(0.8 * t[3], wall + thick(x, y, z)); }
  for (let i = 0; i < SF; i++) { const e = i / (SF - 1); for (const t of T) { const r = t[3] - t.th * (1 - e), dip = -0.05 * rd * Math.sin(e * Math.PI) * clamp(t.th / wall / 6, 0, 1); put(D[0] * (off + dip) + t[0] * r, D[1] * (off + dip) + t[1] * r, D[2] * (off + dip) + t[2] * r, e, t.th, clamp(wall / t.th, 0, 1), 1, bad, 0, 1); } }
  for (let i = 0; i < SB; i++) { const g = i / (SB - 1); for (const t of T) {      // from the edge of the channel down to its deepest place
    const r0 = t[3] - t.th, a0 = Math.atan2(off, r0), an = mix(a0, -Math.PI / 2, g), ca = Math.cos(an), sa = Math.sin(an); dir.set(t[0] * ca + D[0] * sa, t[1] * ca + D[1] * sa, t[2] * ca + D[2] * sa); const k = near(dir.x, dir.y, dir.z), th = wall + thick(dir.x, dir.y, dir.z), full = M.at(dir.x, dir.y, dir.z), r = mix(Math.hypot(r0, off), k > 0.9 ? Math.min(full, rd * 1.25) : full - th, ease(g * 5)); put(dir.x * r, dir.y * r, dir.z * r, 0, th, 0, 0, bad, k, clamp((th - wall) / (0.10 * rd), 0, 1)); } }
  A.g.computeVertexNormals(); for (const k of ['position', 'normal', 'aQ', 'aK']) A.g.attributes[k].needsUpdate = true;
  const W = outer.geometry.attributes.aW, p = outer.geometry.attributes.position.array; for (let i = 0, a = 0; i < W.count; i++, a += 3) { const h = (p[a] - O[0]) * D[0] + (p[a + 1] - O[1]) * D[1] + (p[a + 2] - O[2]) * D[2] - off; W.array[i * 2] = h; W.array[i * 2 + 1] = ease((h + 0.9 * rd) / (0.6 * rd)); } W.needsUpdate = true;
}
