// What a case shows on the skin: white, blue and black fingers and toes, ulcers, dead skin, red cords, brown stained legs,
// blisters, bulging veins, bruises. Up to 32 findings are worked out for every point of the picture in the shader of the skin,
// because the points of the skin model are far too coarse for a sharp edge on a finger. The same shader colors the nails.
// A case lists them under `sk`: {k: kind, on: 'R3' (finger) or 'Rt1' (toe), from: 0 web, 1 middle joint, 2 end joint, 3 tip}, or
// {k, at: [x, y, z], r}, or {k, way: [[x, y, z], ...], r}, or {k, v: 'gsv_R', u: [from, to], r} along a vessel.
// s: how strong (1), dep: vessel whose returning flow makes it fade, p and q: see the kinds below
import * as THREE from './three.module.min.js';
export const FN = 32;
const v4 = () => Array.from({length: FN}, () => new THREE.Vector4());
export const UF = {uFn: {value: 0}, uFa: {value: v4()}, uFb: {value: v4()}, uFk: {value: v4()}};
const KIND = {white: 1, blue: 2, black: 3, ulcer: 4, red: 5, cord: 6, stain: 7, eschar: 8, livedo: 9, blister: 10, bruise: 11, vein: 12};
const EDGE = {white: 0.10, blue: 0.35, black: 0.10};

export const GL = `
#define FN ${FN}
uniform int uFn; uniform vec4 uFa[FN], uFb[FN], uFk[FN];
float skA = 0.0, skW = 0.0, skR = 0.6, skH = 0.0;      // share that is no longer skin, share of any finding, its roughness, 1: it stands out or sinks in here
vec3 skc(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
// a net of soft rings (the borders of cells): livedo and mottled skin
vec3 skCell(vec3 p) { p = fract(p*vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx)*p.zyx) - .5; }
float skNet(vec3 p, float w) { p += .75*(vec3(vn(p*1.3 + 3.0), vn(p*1.3 + 13.0), vn(p*1.3 + 23.0)) - .5); vec3 q = p - .5, b = floor(q), f = q - b; float a = 9.0, c = 9.0;
  for (int i = 0; i < 8; i++) { vec3 g = vec3(float(i & 1), float((i >> 1) & 1), float(i >> 2)), h = g + .8*skCell(b + g + 57.0) - f; float d = dot(h, h); if (d < a) { c = a; a = d; } else if (d < c) c = d; }
  float e = sqrt(c) - sqrt(a); return exp(-e*e/(w*w))*(.5 + .8*vn(p*.7 + 9.0)); }
// distance to finding i (1 = its edge). Cords and veins lie under the skin: there only the way sideways counts
float skD(int i, vec3 p, vec3 n) { vec3 a = uFa[i].xyz, ab = uFb[i].xyz - a, ap = p - a; float l = max(dot(ab, ab), 1e-6), u = dot(ap, ab)/l, t = clamp(u, 0.0, 1.0), k = uFk[i].x; vec3 q = ap - ab*t; if (k < 5.5 || (k > 6.5 && k < 11.5)) return length(q)/uFa[i].w;
  float h = dot(q, n); if (abs(h) > 2.4) return 9.0; q -= n*h; if (k < 11.5) return length(q)/uFa[i].w;
  l = sqrt(l); vec3 T = ab/l; float L = uFb[i].w + t*l, o = (u - t)*l, z = uFk[i].z, y = (dot(q, normalize(cross(T, n))) - z*(sin(L*1.15) + .60*sin(L*.67 + 1.0) + .16*sin(L*2.3 + 2.0)))/sqrt(1.0 + pow(z*(1.15*cos(L*1.15) + .40*cos(L*.67 + 1.0) + .37*cos(L*2.3 + 2.0)), 2.0)); return length(vec2(y, o))/(uFa[i].w*(.80 + .30*sin(L*.93 + 2.0) + .14*sin(L*2.3))); }      // a varicose vein winds from side to side, with wider and narrower stretches
float skJag(vec3 p, float k) { return (k < 3.5 ? .30 : k < 4.5 ? .24 : .55)*(fbm(p*(k < 3.5 ? 1.7 : k < 4.5 ? 2.6 : 1.3)) - .5) + .10*(vn(p*7.0) - .5); }
void findings(inout vec3 c, vec3 p, vec3 N) {
  float run = 9.0;
  for (int i = 0; i < FN; i++) { if (i >= uFn) break; float d = min(run, skD(i, p, N)); vec4 K = uFk[i]; if (K.y < 0.0) { run = d; continue; } run = 9.0; if (d > 2.6) continue; float k = K.x, s = K.y, e = uFb[i].w, r = uFa[i].w, o = float(i)*3.7, n = vn(p*2.3 + o), m = vn(p*7.0 + o), g = vn(p*21.0), w = 0.0;
    if (k < 1.5) { w = s*(1.0 - smoothstep(1.0 - e, 1.0 + .3*e, d + .10*(n - .5))); c = mix(c, skc(.76,.42,.40), .38*s*smoothstep(2.2*e, 0.0, abs(d - 1.0 - 1.3*e))); c = mix(c, mix(skc(.80,.72,.60), skc(.90,.85,.76), .5*n + .3*m + .2*g), .92*w); }                      // white, bloodless
    else if (k < 2.5) { float z = 1.0/clamp(r*.42, 1.0, 5.0); w = s*(1.0 - smoothstep(1.0 - e, 1.0 + e, d + 1.1*e*(vn(p*2.3*z + o) - .5))); vec3 q = mix(skc(.39,.29,.40), skc(.60,.46,.52), smoothstep(.2,.85, .62*vn(p*1.5*z + 3.0) + .28*vn(p*4.1*z) + .10*m)); q = mix(q, skc(.82,.70,.64), .6*K.z*smoothstep(.50,.76, .7*vn(p*1.25*z + 9.0) + .3*vn(p*3.3*z + 19.0))); c = mix(c, q, .84*w); }      // blue, dusky. p: pale spots
    else if (k < 3.5) { float a = d + skJag(p, k); w = s*(1.0 - smoothstep(.96, 1.02, a)); c = mix(c, skc(.70,.31,.28), .60*s*(1.0 - smoothstep(1.0, 1.45, a))); c = mix(c, skc(.38,.21,.25), .8*s*(1.0 - smoothstep(.98, 1.14, a)));
      vec3 q = mix(skc(.10,.075,.075), skc(.25,.16,.15), smoothstep(.45,.85,.6*n + .4*m)); q = mix(q, skc(.34,.20,.20), .7*smoothstep(.72,.98,a)); c = mix(c, q*(.8 + .4*g), w); if (w > .5) { skA = max(skA, w); skR = .50 + .25*m; } if (a < 1.1) skH = 1.0; }                              // black, dry, with a red line where the living skin begins
    else if (k < 4.5) { float a = d + skJag(p, k), z = clamp(1.5/r, .8, 3.0); w = s*(1.0 - smoothstep(.93, .99, a)); c = mix(c, skc(.74,.38,.33), .55*s*(1.0 - smoothstep(1.0, 1.7, a))); c = mix(c, skc(.86,.70,.60), .65*s*smoothstep(.13, .03, abs(a - 1.05)));
      float y = .62*vn(p*1.7*z + o) + .26*vn(p*4.6*z + o) + .12*g; vec3 q = mix(skc(.47,.16,.14), skc(.66,.31,.27), .55*g + .45*m); q = mix(q, mix(skc(.60,.47,.31), skc(.75,.66,.49), m), .85*smoothstep(.80 - K.z*.75, 1.06 - K.z*.75, y)); q = mix(q, skc(.12,.085,.08), smoothstep(.98 - K.w, 1.06 - K.w, .7*vn(p*1.3*z + o + 5.0) + .3*m)); q *= .74 + .26*smoothstep(.98,.72,a); c = mix(c, q, w); if (w > .5) { skA = max(skA, w); skR = mix(.34, .66, step(1.0 - K.w, vn(p*1.3*z + o + 5.0))); } if (a < 1.4) skH = 1.0; }      // open wound. p: yellow slough, q: black dead tissue
    else if (k < 5.5) { w = s*(1.0 - smoothstep(.45, 1.15, d + .40*(vn(p*.9 + o) - .5))); c = mix(c, mix(skc(.70,.30,.27), skc(.85,.45,.38), m), .72*w); }                                       // red and warm
    else if (k < 6.5) { w = s*exp(-d*d*1.9); c = mix(c, mix(skc(.62,.20,.19), skc(.80,.36,.31), m), .85*w); skH = max(skH, step(d, 2.0)); }                                                       // red cord: an inflamed vein
    else if (k < 7.5) { w = s*(1.0 - smoothstep(.55, 1.15, d + .45*(vn(p*.55 + o) - .5) + .12*(vn(p*2.1) - .5))); float f = smoothstep(.25,.80, .60*vn(p*.9 + 4.0) + .28*vn(p*2.4) + .12*m); c = mix(c, mix(skc(.63,.41,.29), skc(.40,.23,.17), f), w*(.45 + .42*f)); c = mix(c, skc(.33,.16,.12), .40*w*smoothstep(.62,.80,vn(p*6.5))); c = mix(c, skc(.88,.76,.68), .55*w*smoothstep(.62,.74,.6*vn(p*1.15 + 41.0) + .4*vn(p*2.9 + 17.0))); skH = max(skH, step(d, 1.2)); }      // brown stain of old blood, with a few white scars
    else if (k < 8.5) { float a = d + skJag(p, k); w = s*(1.0 - smoothstep(.95, 1.02, a)); float z = s*(1.0 - smoothstep(1.0, 2.1, d)); c = mix(c, skc(.55,.27,.40), .8*z*skNet(p*.62, .20)); c = mix(c, skc(.46,.17,.27), .85*s*(1.0 - smoothstep(1.0, 1.34, a))); vec3 q = mix(skc(.085,.065,.065), skc(.23,.14,.13), smoothstep(.5,.85,m)); c = mix(c, q*(.8 + .4*g), w); if (w > .5) { skA = max(skA, w); skR = .42 + .25*g; } if (a < 1.15) skH = 1.0; }      // a hard black crust with violet lace around it
    else if (k < 9.5) { w = s*(1.0 - smoothstep(.55, 1.1, d + .4*(vn(p*.6 + o) - .5)))*skNet(p*.55, .20); c = mix(c, skc(.54,.31,.42), .78*clamp(w, 0.0, 1.0)); }                                                    // violet lace
    else if (k < 10.5) { float a = d + .34*(vn(p*2.3 + o) - .5); w = s*(1.0 - smoothstep(.95, 1.0, a)); vec3 q = mix(mix(skc(.80,.56,.38), skc(.90,.74,.54), n), mix(skc(.27,.08,.12), skc(.46,.17,.20), .5*n + .5*m), K.z); q = mix(q, skc(.88,.66,.56), .45*smoothstep(.55, 1.0, a)); c = mix(c, skc(.72,.34,.31), .6*s*(1.0 - smoothstep(1.0, 1.5, a))); c = mix(c, q, .90*w); if (w > .5) { skA = max(skA, w); skR = .16; } if (a < 1.2) skH = 1.0; }      // a blister. p: 1 filled with blood
    else if (k < 11.5) { float a = d + .55*(fbm(p*.8 + o) - .5); w = s*(1.0 - smoothstep(.55, 1.15, a)); vec3 q = mix(skc(.34,.17,.33), skc(.55,.27,.38), smoothstep(.1,.6,a + .3*(m - .5))); q = mix(q, skc(.72,.62,.36), smoothstep(.62,.98,a)); c = mix(c, q, .74*w); }      // bruise
    else { w = s*exp(-d*d*1.5); c = mix(c, c*vec3(.52,.66,.96), .78*w); skH = max(skH, step(d, 2.0)); }      // a vein that bulges under the skin
    skW = max(skW, clamp(w, 0.0, 1.0)); }
}
// how far the skin stands out here, in cm
float skHigh(vec3 p, vec3 N, float sm) { float h = 0.0;
  float run = 9.0;
  for (int i = 0; i < FN; i++) { if (i >= uFn) break; float k = uFk[i].x; if (k < 2.5 || (k > 4.5 && k < 5.5) || (k > 8.5 && k < 9.5) || (k > 10.5 && k < 11.5)) continue; float d = min(run, skD(i, p, N)), s = uFk[i].y, r = uFa[i].w; if (s < 0.0) { run = d; continue; } run = 9.0; if (d > 2.0) continue;
    if (k < 3.5) { float a = d + skJag(p, k); h += s*(1.0 - smoothstep(.93, 1.04, a))*(-.05 + .05*abs(vn(p*4.6) - .5) + sm*.022*vn(p*13.0)); }
    else if (k < 4.5) { float a = d + skJag(p, k); h += s*(-min(.09, .14*r)*(1.0 - smoothstep(.86, 1.02, a)) + .035*exp(-pow((a - 1.12)/.10, 2.0)) + sm*(1.0 - smoothstep(.8, .95, a))*.018*vn(p*17.0)); }
    else if (k < 6.5) h += s*.13*exp(-d*d*2.4);
    else if (k < 7.5) h += s*(1.0 - smoothstep(.8, 1.15, d))*.020*vn(p*5.0);
    else if (k < 8.5) { float a = d + skJag(p, k); h += s*(1.0 - smoothstep(.94, 1.02, a))*(.03 + .03*abs(vn(p*3.1) - .5) + sm*.014*vn(p*15.0)); }
    else if (k < 10.5) { float a = d + .34*(vn(p*2.3 + float(i)*3.7) - .5); h += s*.55*r*sqrt(max(0.0, 1.0 - a*a))*(1.0 - .10*vn(p*3.0)); }
    else h += s*.34*exp(-d*d*1.5); }
  return h; }
`;
export const COLOR = `if (uFn > 0) { vec3 skN = inverseTransformDirection(normalize(vNormal), viewMatrix); findings(diffuseColor.rgb, vW, skN); if (diffuseColor.a < .9) diffuseColor.a = mix(diffuseColor.a, 1.0, .9*skW); }`;
export const ROUGH = `if (skA > .0) roughnessFactor = mix(roughnessFactor, skR, skA);`;
export const RELIEF = `if (skH > .5) { vec3 skN = inverseTransformDirection(normalize(vNormal), viewMatrix); float px = length(fwidth(vW)), sm = smoothstep(.10, .03, px), e = max(.016, .8*px), h0 = skHigh(vW, skN, sm); vec3 q = (viewMatrix*vec4(vec3(skHigh(vW + vec3(e,0.,0.), skN, sm), skHigh(vW + vec3(0.,e,0.), skN, sm), skHigh(vW + vec3(0.,0.,e), skN, sm)) - h0, 0.0)).xyz/e; float l = length(q); if (l > 1.1) q *= 1.1/l; normal = normalize(normal - smoothstep(.5, .12, px)*(q - normal*dot(q, normal))); }`;

// ---- where they are ----
const SIDE = {R: 'right', L: 'left'}, FIN = ['', 'thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'], TOE = ['', 'big toe', 'second toe', 'third toe', 'fourth toe', 'little toe'];
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function mid(S, name) { const p = S.parts.find(q => q.n === name); if (!p) return null; const g = p.geo; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; return [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2]; }
const memo = {};
export function digit(S, on) {                             // the joints of a finger or toe from the web to the tip
  if (memo[on]) return memo[on]; const m = /^([RL])(t?)(\d)$/.exec(on), end = SIDE[m[1]] + ' ' + (m[2] ? TOE : FIN)[+m[3]], a = mid(S, 'Proximal phalanx of ' + end), b = mid(S, 'Middle phalanx of ' + end), c = mid(S, 'Distal phalanx of ' + end); if (!a || !c) return null;
  const j1 = mix3(a, b || c, 0.6), j2 = b ? mix3(b, c, 0.6) : mix3(j1, c, 0.55), j0 = mix3(a, j1, -1), tip = mix3(j2, c, 2.2); return memo[on] = [j0, j1, j2, tip];
}
const at = (J, f) => { const i = Math.max(0, Math.min(2, Math.floor(f))); return mix3(J[i], J[i + 1], f - i); };
function onto(S, p) { const a = S.skin.geo.attributes.position; let b = 1e9, k = 0; for (let i = 0; i < a.count; i++) { const d = (a.getX(i) - p[0]) ** 2 + (a.getY(i) - p[1]) ** 2 + (a.getZ(i) - p[2]) ** 2; if (d < b) { b = d; k = i; } } return [a.getX(k), a.getY(k), a.getZ(k)]; }      // the nearest place on the skin
export function set(S, list, path) {
  const rows = []; const put = (f, a, b, r) => rows.push({f, a, b: b || a, r});
  for (const f of list || []) {
    if (f.on) { const J = digit(S, f.on); if (!J) continue; const toe = f.on[1] === 't', big = f.on.endsWith('1'), r = f.r || (toe ? (big ? 1.45 : 0.85) : big ? 1.45 : 1.25);
      if (f.tip) { const b = at(J, f.from ?? 2.6), l = (big ? 2.2 : 1.5) / Math.hypot(...f.tip), q = onto(S, [b[0] + f.tip[0] * l, b[1] + f.tip[1] * l, b[2] + f.tip[2] * l]); put(f, q, q, f.r || 0.3); }      // one spot on it: tip = which way it faces
      else if ((f.from ?? 1) < 1.6) { put(f, at(J, f.from ?? 1), J[2], r); put(f, J[2], at(J, f.to ?? 3), r); } else put(f, at(J, f.from), at(J, f.to ?? 3), r); }
    else if (f.limb) for (let i = 0; i + 1 < f.limb.length; i++) put(f, f.limb[i].slice(0, 3), f.limb[i + 1].slice(0, 3), (f.limb[i][3] + f.limb[i + 1][3]) / 2);      // a whole limb: points of its axis with the radius
    else if (f.at) { const q = f.in ? f.at : onto(S, f.at); put(f, q, f.to3 || q, f.r || 1); }
    else if (f.v) { const P = path(f.v), n = f.n || 8, [u0, u1] = f.u || [0, 1]; if (!P) continue; let a = null; for (let i = 0; i <= n; i++) { const q = P(u0 + (u1 - u0) * i / n); if (a) put(f, a, q, f.r || 0.6); a = q; } }
    else if (f.way) for (let i = 0; i + 1 < f.way.length; i++) put(f, f.way[i], f.way[i + 1], f.r || 1);
  }
  S.skRows = rows.slice(0, FN); UF.uFn.value = S.skRows.length;
  let len = 0;                                           // how far along its vein a piece begins
  S.skRows.forEach((w, i) => { UF.uFa.value[i].set(...w.a, w.r); UF.uFb.value[i].set(...w.b, w.f.k === 'vein' ? len : w.f.e || EDGE[w.f.k] || 0.2); len = S.skRows[i + 1]?.f === w.f ? len + Math.hypot(...w.b.map((v, j) => v - w.a[j])) : 0; UF.uFk.value[i].set(KIND[w.f.k] || 1, (S.skRows[i + 1]?.f === w.f ? -1 : 1) * (w.f.s ?? 1), w.f.k === 'vein' ? w.f.wind ?? 0.45 : w.f.p || 0, w.f.q || 0); });      // s < 0: goes on in the next row
  return S.skRows.length;
}
// white and blue skin gets its color back with its blood
export function follow(S, flow) { (S.skRows || []).forEach((w, i) => { if (!w.f.dep) return; const f = flow(w.f.dep); w.f0 ??= f; UF.uFk.value[i].y = (S.skRows[i + 1]?.f === w.f ? -1 : 1) * Math.max(1e-3, (w.f.s ?? 1)) * Math.min(1, Math.max(0, (0.92 - f) / Math.max(0.1, 0.92 - w.f0))); }); }
