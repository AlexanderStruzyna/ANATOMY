// lesions3d.js: what is wrong with a vessel, shown the way an opened specimen shows it. The wall of the sick stretch is cut open on the side that faces the viewer: cut edges
// with their layers, the plaque, clot or torn lining inside, and the channel that is left for the blood. core.js hands over the list of lesions; a lesion says with "how" what
// it looks like in that disease (see HOW), with "dir" where in the body it points to (x left, y up, z front). Everything is measured in cm along and across the vessel.
import * as THREE from './three.module.min.js';
import {place, girth, lip} from '../vesseltree.js?v=5';
import * as BL from './blood3d.js?v=928';
export const TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
export {place};
const bell = (x, L) => Math.abs(x) < L ? 0.5 + 0.5 * Math.cos(Math.PI * x / L) : 0, flat = (x, L, e) => ease((L - Math.abs(x)) / Math.min(e, L) + 1e-6);
// the usual look of each kind of lesion
const HOW = {sten: 'plaque', occl: 'embolus', clot: 'red', aneur: 'dil', dissect: 'flap', compress: 'press', comp: 'soft', spasm: 'spasm'};
// what is opened, and what lies in it: 1 plaque, 2 scar (smooth pale lining), 3 inflamed wall, 4 layered clot against the wall, 5 blood inside the wall, 6 chalk, 7 old closed artery
const IN = {plaque: 1, ulcer: 1, web: 2, shelf: 2, beads: 2, scar: 2, wall: 3, aaa: 4, popa: 4, imh: 5, calc: 6, cto: 7, pau: 5, flap: 0, embolus: 0, red: 0, white: 0, septic: 0, chol: 0, bare: 0, tear: 0, open: 0};      // open: a healthy vessel, opened for what lies in it (a line, a stent)
export const CAST = {embolus: 1, red: 2, white: 3, septic: 4, chol: 5, tear: 1};
export const SAC = {berry: 1, sac: 1}; const STEN = {plaque: 1, ulcer: 1, calc: 1, scar: 1, wall: 1, web: 1, embolus: 1};
// a lesion that does not say how it looks: aneurysms by their place, clots by the kind of vessel
const usual = (l, ob) => l.t === 'aneur' ? (ob.kind !== 'a' ? 'dil' : /^(desc|cia|iia)/.test(ob.k) ? 'aaa' : /^(asc|arch)/.test(ob.k) ? 'bare' : /^(pop|sub|ax)/.test(ob.k) ? 'popa' : /^(acom|pcom|mca|aca|ica|basilar|pca|pica|vert|sca|aica)/.test(ob.k) ? 'berry' : 'sac') : l.t === 'clot' && ob.kind === 'a' ? 'embolus' : HOW[l.t];
const num = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return (h % 9973) / 9973; };

// ---- one sick vessel: its lesions in cm ----
export function sick(ob, list) {
  const q = [], o = new Float64Array(12); let i = 0;
  for (const l of list) {
    const how = l.how || usual(l, ob); if (!how || how === 'none') continue; const w = clamp(l.u, 0, 1) * ob.len; place(ob.L, w, o); const f = num(ob.k.replace(/_[RL]$/, '') + l.t + i++), d = l.dir;
    q.push({l, how, w, R: girth(ob, w), L: Math.max(0.2, (l.len || 2) / 2), sev: l.sev ?? 0.6, s: l.s ?? 1.6, f, a: d ? Math.atan2(d[0] * o[9] + d[1] * o[10] + d[2] * o[11], d[0] * o[6] + d[1] * o[7] + d[2] * o[8]) : f * TAU});
  }
  if (!q.length) return null;
  const X = {ob, q, art: ob.kind === 'a', win: []}, w0 = Math.min(ob.J ? lip(ob, 0) + 0.02 : 0.02, 0.4 * ob.len), w1 = ob.len - Math.min(ob.J ? lip(ob, 1) + 0.02 : 0.02, 0.4 * ob.len); X.go = [0, 1].map(i => !!(ob.J && ob.J[i] && ob.J[i].e >= 0 || ob.kin && ob.kin[i].length)); for (const c of q) if (STEN[c.how]) { const m = 0.8 * c.L + 0.5 * c.R; c.w = Math.max(Math.min(c.w, w1 - m), Math.min(w0 + m, 0.5 * ob.len)); }      // the rounded edge where a branch leaves its parent stays closed
  for (const c of q) if (IN[c.how] !== undefined) { const m = c.how === 'open' ? 0.5 * c.R : 0.9 * c.R + (c.how === 'aaa' ? 0.2 * c.L : 0.25), a = Math.max(X.go[0] ? Math.min(c.w - c.L * 0.8, w0 + 0.9 * c.R) : w0, c.w - c.L - m), b = Math.min(X.go[1] ? Math.max(c.w + c.L * 0.8, w1 - 0.9 * c.R) : w1, c.w + c.L + m); if (b - a > 0.2) X.win.push([a, b]); }
  X.win.sort((a, b) => a[0] - b[0]); for (let k = 1; k < X.win.length;) if (X.win[k][0] < X.win[k - 1][1] + 0.6 * girth(ob, X.win[k][0])) { X.win[k - 1][1] = Math.max(X.win[k - 1][1], X.win[k][1]); X.win.splice(k, 1); } else k++;
  return X;
}
const long = (c, w) => (w - c.w) / c.L;
const puff = x => { x += 0.14 * (1 - x * x); return Math.abs(x) < 1 ? Math.pow(1 - x * x, 1.25) : 0; };        // outline of a spindle-shaped aneurysm, fuller below
// the cross-section at the way w: outer wall (circle with center x, y and radius r, pressed flat by sq in the direction sa), wall thickness t, channel (lx, ly, lr), what is in it (code, amt)
export function cross(X, w, o = {}) {
  const ob = X.ob, R = girth(ob, clamp(w, 0, ob.len)); let r = R, x = 0, y = 0, sq = 0, sa = 0, bump = 0, thin = 1, pit = 0, pa = 0;
  for (const c of X.q) {
    const d = w - c.w, u = d / c.L; let b;
    switch (c.how) {
      case 'aaa': case 'popa': case 'bare': b = puff(u / 1.12); { const g = (c.s - 1) * R * b, off = g * (c.l.lop ?? 0.6); r += g; x += Math.cos(c.a) * off; y += Math.sin(c.a) * off; bump = Math.max(bump, 0.05 * b); thin = Math.min(thin, mix(1, 0.62, b)); } break;
      case 'dil': b = flat(d, c.L * 1.1, Math.min(c.L, 3 * R)); r *= 1 + (c.s - 1) * b; break;
      case 'varix': b = flat(d, c.L * 1.05, Math.min(c.L * 0.5, 4 * R)); r *= 1 + b * ((c.s - 1) * (0.62 + 0.5 * Math.sin(w * 1.35 / Math.max(R, 0.18) * 0.32 + c.f * 9) + 0.22 * Math.sin(w * 0.61 / Math.max(R, 0.18) + 2))); { const m = b * R * 1.5; x += m * Math.sin(w * 0.42 / Math.max(R, 0.18) + c.f * 6); y += m * Math.cos(w * 0.35 / Math.max(R, 0.18) + 1); } break;
      case 'micro': b = Math.max(0, bell(d, c.L * 1.15)); { const g = (c.s - 1) * R * b * 1.5; r += g; x += Math.cos(c.a) * g * 0.7; y += Math.sin(c.a) * g * 0.7; } break;
      case 'pau': pit = ease(1.7 * (1 - Math.abs(d) / (0.72 * c.L)) + 0.12 * Math.sin(d * 17)); pa = c.a; break;
      case 'spasm': r *= 1 - 0.62 * c.sev * flat(d, c.L, Math.min(c.L * 0.6, 5 * R)) * (0.93 + 0.07 * Math.sin(w / R * 1.7)); break;
      case 'small': r *= 1 - 0.7 * c.sev * flat(d, c.L * 1.2, c.L * 0.8); break;
      case 'soft': r *= 1 - 0.36 * c.sev * flat(d, c.L, c.L * 0.5); break;
      case 'shelf': r *= (1 - 0.44 * bell(d, 1.5 * R)) * (1 + 0.16 * bell(d - 2.6 * R, 2.4 * R)); break;
      case 'beads': b = flat(d, c.L * 1.15, 1.5 * R); r *= 1 + b * (0.2 + 0.36 * Math.cos(TAU * d / (1.55 * R))) * (0.85 + 0.15 * Math.sin(d * 3 + c.f * 9)); break;
      case 'press': b = bell(d, c.L * 1.15); { const k = 0.82 * c.sev * b; if (k > sq) { sq = k; sa = c.a; } } break;
      case 'red': case 'septic': if (!X.art) r *= 1 + 0.2 * flat(d, c.L, 1.5 * R); break;
      case 'plaque': case 'ulcer': case 'cto': r *= 1 + 0.05 * bell(d, c.L * 1.3); bump = Math.max(bump, 0.012); break;
      case 'wall': r *= 1 + 0.1 * flat(d, c.L * 1.1, c.L * 0.4); break;
      case 'imh': r *= 1 + 0.16 * flat(d, c.L * 1.1, c.L * 0.6); break;
      case 'flap': r *= 1 + (c.s - 1) * flat(d, c.L, 2.5 * R); break;
    }
  }
  const t = (X.art ? 0.15 * R + 0.014 : 0.075 * R + 0.01) * thin; let lx = x, ly = y, lr = Math.max(0.2 * R, r - t), code = 0, amt = 0, sharp = 0; const ri = lr;
  for (const c of X.q) {
    const d = w - c.w; let k = 0, e = 0.62, n = IN[c.how]; if (n === undefined) continue;
    switch (c.how) {
      case 'plaque': case 'ulcer': case 'calc': { const v = d / c.L; k = 0.9 * c.sev * Math.pow(bell(d + 0.12 * c.L, c.L * 1.05), 0.75) + 0.1 * flat(d, c.L * 1.35, c.L * 0.5) * (1 + 0.5 * Math.sin(v * 7 + c.f * 9)); if (c.how === 'calc') { k *= 0.7; e = 0.2; } break; }
      case 'scar': k = 0.92 * c.sev * Math.pow(bell(d, c.L * 1.1), 0.8); e = 0.15; break;
      case 'wall': k = 0.9 * c.sev * flat(d, c.L * 1.1, c.L * 0.6) * (0.94 + 0.06 * Math.sin(d * 2.3)); e = 0.1; break;
      case 'web': k = 0.95 * c.sev * Math.pow(bell(d + 0.1, 0.42 * R + 0.06), 0.6); e = 0.98; break;
      case 'shelf': k = clamp(1.02 * c.sev - 0.44, 0.2, 0.7) * 1.5 * Math.pow(bell(d, 0.55 * R), 0.8); e = 0.75; break;
      case 'beads': k = 0.42 * c.sev * Math.pow(0.5 - 0.5 * Math.cos(TAU * d / (1.55 * R)), 5) * flat(d, c.L * 1.1, R); e = 0.05; break;
      case 'imh': k = 0.92 * c.sev * Math.pow(flat(d, c.L * 1.12, c.L * 0.95), 0.9); e = 0.85; break;
      case 'aaa': case 'popa': { const goal = R * (c.l.graft ? 1.28 : 1) * (1.02 + 0.1 * Math.sin(d * 0.9 + c.f * 7)) - t; if (ri > goal * 1.12 && !c.l.bare) { k = (1 - goal / ri) * 0.92 * ease((ri / goal - 1.12) * 2.2); e = 0.72; } break; }
      case 'cto': k = 0.94 * flat(d, c.L * 1.05, 1.2 * R); e = 0.3; break;
    }
    if (k <= 0 && !n) continue; k = clamp(k, 0, 0.95); const nr = Math.min(lr, ri * (1 - k)), m = (lr - nr) * e; if (nr < lr) { lx -= Math.cos(c.a) * m; ly -= Math.sin(c.a) * m; lr = nr; } if (k > amt) { amt = k; code = n; }
  }
  o.w = w; o.R = R; o.r = r; o.x = x; o.y = y; o.sq = sq; o.sa = sa; o.bump = bump; o.t = t; o.lx = lx; o.ly = ly; o.lr = lr; o.code = code; o.amt = amt; o.pit = pit; o.pa = pa; o.f = X.q[0].f * 6; return o;
}
// how far the outer wall is from the middle line in the direction h
export function reach(o, h) {
  const e = Math.hypot(o.x, o.y); let r = o.r; if (e > 1e-5) { const c = (o.x * Math.cos(h) + o.y * Math.sin(h)), s = e * e - c * c; r = c + Math.sqrt(Math.max(0.01, o.r * o.r - s)); }
  if (o.bump) { const v = o.w / Math.max(0.4, o.R); r *= 1 + o.bump * (0.55 * Math.sin(2 * h + 1.1 * v + o.f) + 0.45 * Math.sin(3 * h - 1.7 * v + 2 * o.f) + 0.3 * Math.sin(5 * h + 2.3 * v + 3 * o.f)); }
  if (o.pit) r *= 1 + 0.30 * o.pit * Math.exp(-((wrap(h - o.pa) / 0.62) ** 2));
  if (o.sq) { const p = h - o.sa, a = Math.cos(p) / (1 - o.sq), b = Math.sin(p) / (1 + 0.32 * o.sq); r /= Math.sqrt(a * a + b * b); }
  return r;
}
// a point of the inner surface in the direction h, across the vessel: [along N, along B]
const LP = [0, 0];
export function inner(o, h) {
  const m = ease(o.amt * 12), c = Math.cos(h), s = Math.sin(h), a = Math.max(0.1 * o.R, reach(o, h) - o.t); let k = o.lr;
  if (m > 0) { const v = o.w / Math.max(0.15, o.R), g = o.code === 1 || o.code === 4 || o.code === 7 ? 0.1 : o.code === 3 || o.code === 5 ? 0.04 : 0.012; k *= 1 + g * o.amt * (0.8 * Math.sin(2 * h + 3.1 * v + o.f) + 0.6 * Math.sin(3 * h - 4.3 * v + 1.7) + 0.5 * Math.sin(5 * h + 6.1 * v + 2 * o.f) + 0.3 * Math.sin(8 * h - 9 * v)); }
  LP[0] = mix(a * c, o.lx + k * c, m); LP[1] = mix(a * s, o.ly + k * s, m);
  if (o.pit) { const z = o.pit * Math.exp(-((wrap(h - o.pa) / 0.42) ** 6)), q = reach(o, h) - (0.42 + 0.10 * Math.sin(h * 13 + o.w * 11) + 0.07 * Math.sin(h * 23 - o.w * 19)) * o.t; LP[0] = mix(LP[0], q * c, Math.min(1, z)); LP[1] = mix(LP[1], q * s, Math.min(1, z)); }      // the crater of a penetrating ulcer
  return LP;
}

// ---- how the opened tissue looks ----
export const GL = `
float lh(vec3 p){ p = fract(p*0.3183099 + vec3(.71,.113,.419)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ln(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(lh(i),lh(i+vec3(1,0,0)),f.x),mix(lh(i+vec3(0,1,0)),lh(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh(i+vec3(0,0,1)),lh(i+vec3(1,0,1)),f.x),mix(lh(i+vec3(0,1,1)),lh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float lf(vec3 p){ return ln(p)*0.55+ln(p*2.07+3.1)*0.29+ln(p*4.3+7.7)*0.16; }
vec3 sr(float r,float g,float b){ return pow(vec3(r,g,b), vec3(2.2)); }
float lRough, lBump, lCoat = 1.0;
float lsee(vec3 p, float k){ return 1.0 - smoothstep(.35, 1.0, length(fwidth(p))*k); }
float lgr(vec3 p, float s){ return mix(0.5, ln(p*s*37.0+2.0), lsee(p, s*37.0)); }   // the finest grain
// lQ: x depth below the inner surface in cm, y whole depth here, z thickness of the wall itself, w one over the vessel's radius. lK: x what lies in it, y strength, z 1 on a cut face, w artery
vec3 tissue(vec3 p) {
  float d = lQ.x, t = max(lQ.z, 1e-4), D = lQ.y, c = max(D - t, 0.0), s = lQ.w, n = lf(p*s*3.2), g = lgr(p, s), m = mix(mix(0.5, ln(p*s*11.0+5.0), lsee(p, s*11.0)), g, 0.32); int k = int(lK.x + 0.5); vec3 q; lRough = 0.42; lBump = 0.10;
  if (lK.z > 0.5) {                                              // a cut face
    float y = (D - d)/t;                                         // 0 at the outside of the wall, 1 at its inner face
    vec3 adv = mix(sr(.83,.60,.50), sr(.90,.76,.58), smoothstep(.5,.75,m)), med = lK.w > 0.5 ? sr(.77,.33,.28) : sr(.62,.36,.44);
    med *= 0.86 + 0.18*sin(y*34.0 + n*5.0) + 0.16*(m-0.5);
    q = mix(adv, med, smoothstep(.24,.34,y + .14*(n-.5))); q = mix(q, sr(.95,.83,.72), smoothstep(.86,.95,y));
    if (d < c && lK.y > 0.02) {
      float e = clamp(d/max(c,1e-4),0.0,1.0), z = c*s; vec3 r = q;
      if (k == 1 || k == 7) {                                    // fat core under a fibrous cap, chalk at its base
        float cap = min(0.34*c, 0.13/s)*(0.8+0.6*n); r = mix(sr(.95,.86,.76), sr(.86,.66,.55), smoothstep(.35,.75,m));
        float core = smoothstep(cap*0.85, cap*1.15, d)*smoothstep(1.0, .86, e + .22*(n-.5))*smoothstep(.10,.24,z);
        vec3 fat = mix(sr(.90,.73,.41), sr(.96,.87,.61), smoothstep(.35,.75,ln(p*s*14.0)*.6+g*.4)); fat *= .90+.20*g; fat = mix(fat, sr(.78,.55,.30), .6*smoothstep(.58,.80,lf(p*s*4.0+9.0)));
        if (k == 7) fat = mix(sr(.80,.60,.48), sr(.55,.24,.20), smoothstep(.4,.68,lf(p*s*5.0+2.0)));
        r = mix(r, fat, core); float bl = smoothstep(.66,.74,lf(p*s*1.9+21.0))*core; r = mix(r, sr(.45,.08,.07), bl*0.75);
        float cq = lf(p*s*1.7+vec3(4.0,17.0,2.0)) + .05*(g-.5), ch = smoothstep(.605,.622,cq)*smoothstep(.42,.52,e)*smoothstep(.12,.22,z); r = mix(r, sr(.62,.40,.24), .55*smoothstep(.57,.605,cq)*(1.0-ch)*smoothstep(.42,.58,e)*core); r = mix(r, sr(.93,.91,.86)*(0.80+0.30*g), ch); lRough = mix(mix(.4,.62,core), .8, ch); lBump = mix(.16,.42,max(core,ch));
      } else if (k == 2) { r = mix(sr(.95,.84,.76), sr(.86,.62,.55), 0.5+0.5*sin(d*s*40.0+n*7.0)); r = mix(r, sr(.96,.90,.84), 0.4); }
      else if (k == 3) { r = mix(sr(.88,.62,.55), sr(.70,.24,.22), smoothstep(.45,.7,lf(p*s*4.0))); r = mix(r, sr(.93,.78,.70), smoothstep(.35,.0,e)); r *= .9+.14*sin(d*s*30.0+n*8.0); lBump = .2; }
      else if (k == 4) {                                         // clot laid down in layers
        float a = d*s*12.0 + 2.6*n; float l = smoothstep(.2,.95,0.5+0.5*sin(a)); vec3 old = mix(sr(.56,.27,.20), sr(.74,.48,.37), l), young = mix(sr(.34,.05,.05), sr(.54,.16,.14), l); r = mix(young, old, smoothstep(.15,.95,e+.3*(n-.5))); r *= .88+.24*m; lRough = .55; lBump = .30; lCoat = .45;
      } else if (k == 5) { r = mix(sr(.17,.015,.03), sr(.38,.05,.06), smoothstep(.35,.7,n)); r = mix(sr(.93,.76,.66), r, smoothstep(.0,.12/s,d)*1.0); lRough = .62; lBump = .10; lCoat = .16; }
      else if (k == 6) { r = mix(sr(.94,.92,.87)*(.85+.25*m), sr(.86,.62,.52), smoothstep(.55,.65,lf(p*s*3.0+3.0))); lRough = .75; lBump = .35; }
      q = mix(q, r, smoothstep(.0,.05,c*s));
    }
    q *= 0.93 + 0.14*m;
  } else {                                                       // the inner surface: healthy lining, or what covers it
    vec3 h = lK.w > 0.5 ? mix(sr(.86,.47,.38), sr(.80,.34,.28), smoothstep(.3,.7,n)) : mix(sr(.62,.33,.42), sr(.50,.22,.33), smoothstep(.3,.7,n)); h = mix(h, sr(.93,.68,.55), .25*smoothstep(.5,.8,lf(p*s*vec3(1.6)+8.0)));
    q = h; float z = c*s; vec3 r = h; lRough = .3; lBump = .05;
    if (k == 1 || k == 7) { r = mix(sr(.93,.78,.52), sr(.97,.90,.74), smoothstep(.35,.7,m)); r = mix(r, sr(.83,.52,.34), smoothstep(.55,.75,lf(p*s*3.4+31.0))); float u = lK.y > 1.5 ? smoothstep(.60,.66,lf(p*s*2.2+13.0)) : 0.0; r = mix(r, sr(.33,.05,.05), u); lRough = .48; lBump = .24; }
    else if (k == 2) r = mix(sr(.95,.80,.71), sr(.90,.66,.58), n);
    else if (k == 3) { r = mix(sr(.86,.48,.42), sr(.72,.24,.22), smoothstep(.4,.7,lf(p*s*4.0))); lBump = .16; }
    else if (k == 4) { r = mix(sr(.33,.06,.06), sr(.58,.22,.18), smoothstep(.35,.75,lf(p*s*5.0))); r = mix(r, sr(.78,.52,.42), .7*smoothstep(.62,.74,ln(p*s*vec3(7.0,3.0,7.0)+3.0))); lRough = .45; lBump = .34; }
    else if (k == 5) r = mix(h, sr(.45,.10,.13), .65*smoothstep(.3,.7,n));
    else if (k == 6) { r = mix(sr(.93,.80,.68), sr(.96,.94,.90), smoothstep(.45,.6,m)); lBump = .2; }
    q = mix(q, r, smoothstep(.02,.16,z)); q *= .9+.18*m;
  }
  return q;
}
// a clot: lK.x says which. Dark red with pale lines of fibrin across the stream (lines of Zahn), white ones of platelets, yellow ones of fat crystals or pus
vec3 clot(vec3 p) {
  float s = lQ.w, n = lf(p*s*1.7), m = mix(mix(.5, ln(p*s*8.0), lsee(p, s*8.0)), lgr(p, s*.7), .3), a = lQ.x*s*1.9 + 3.6*n + lQ.y; float l = smoothstep(.72,1.0,.5+.5*sin(a*2.2))*smoothstep(.30,.62,lf(p*s*1.1+4.0)); int k = int(lK.x+0.5); lRough = .24; lBump = .20;
  vec3 dark = mix(sr(.20,.015,.03), sr(.44,.05,.055), smoothstep(.28,.72,n)), pale = mix(sr(.62,.27,.24), sr(.80,.52,.45), m); vec3 q = mix(dark, pale, l*.62); q = mix(q, sr(.52,.10,.10), .35*smoothstep(.6,.8,m));
  if (k == 1 || k == 5) q = mix(q, mix(sr(.56,.27,.23), sr(.74,.47,.39), m), .50*smoothstep(.54,.70,lf(p*s*1.25+19.0)));      // older clot from the heart: mixed red and tan
  if (k == 9) { lRough = .13; lBump = .03; return mix(sr(.50,.030,.035), sr(.24,.020,.075), lK.z)*(.85+.25*n); }      // blood that stands in a cut vessel
  if (k == 3) { q = mix(sr(.93,.88,.80), sr(.82,.68,.60), smoothstep(.4,.75,n)); q = mix(q, sr(.62,.24,.22), .55*smoothstep(.62,.8,lf(p*s*2.6+5.0))); }
  if (k == 4) { vec3 w = p*s*1.5 + 1.6*vec3(lf(p*s*1.1+3.0), lf(p*s*1.1+13.0), lf(p*s*1.1+23.0)); float u = smoothstep(.36,.74,lf(w+11.0)); q = mix(q, mix(sr(.60,.34,.22), sr(.80,.68,.42), smoothstep(.3,.8,ln(w*3.1)*.6+m*.5)), .72*u); q = mix(q, sr(.86,.78,.54), .5*smoothstep(.66,.80,ln(w*5.3+5.0))*u); }
  if (k == 5) { q = mix(sr(.66,.47,.24), sr(.84,.70,.42), smoothstep(.25,.8,m)); q = mix(q, sr(.92,.86,.66), .7*smoothstep(.62,.80,ln(p*s*vec3(17.0,5.0,17.0)))); q = mix(q, sr(.40,.06,.06), smoothstep(.44,.60,n)); lRough = .5; }   // grit from a plaque: yellow fat with crystals, held in clot
  return q*(.88+.24*m);
}
// the torn lining: smooth on the side of the true channel, raw on the other
vec3 torn(vec3 p, bool front) {
  float s = lQ.w, n = lf(p*s*3.0), m = mix(.5, ln(p*s*12.0), lsee(p, s*12.0)); vec3 a = mix(sr(.97,.84,.74), sr(.90,.62,.53), n), b = mix(sr(.80,.34,.29), sr(.60,.14,.14), n); lRough = .32; lBump = front ? .06 : .13; if (!front) lRough = .5; vec3 q = front ? a : b*(.85+.2*sin(lQ.z*60.0+n*6.0));
  float e = min(lQ.x, -lQ.y*s*1.4); return mix(sr(.93,.55,.47), q, smoothstep(.0,.10,e))*(.92+.16*m);
}`;
let UN = null;
function bloodMat(U) {                                   // the blood that stands in the opened channel: a wet surface, clearer at its edge
  const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, depthWrite: false}); m.name = 'lesion blood'; m.envMapIntensity = 0.9;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aC; attribute vec2 aP; attribute vec4 aQ, aK; varying vec3 lP; varying vec4 lQ; uniform float uT,uHR,uPWV,uAmp,uPP;
float lw(float ph){ return exp(-pow((ph-0.11)/0.065,2.0)) + 0.32*exp(-pow((ph-0.34)/0.07,2.0)); }`).replace('#include <begin_vertex>', `#include <begin_vertex>
float lpw = lw(fract(uT*uHR/60.0 - aP.x/uPWV)); transformed = aC + (transformed - aC)*(1.0 + aP.y*uAmp*uPP*0.075*lpw); lP = vec3(aQ.x*3.0, aP.x*aQ.w, aK.x) + position*0.0; lQ = aQ;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lP; varying vec4 lQ; uniform float uT;' + GL.slice(0, GL.indexOf('float lRough')).replace(/\n[^\n]*$/, '\n'))
      .replace('#include <color_fragment>', `#include <color_fragment>
float lu = clamp(1.0 - lQ.x*lQ.x, 0.0, 1.0); diffuseColor.rgb = mix(sr(.66,.025,.03), sr(.27,.012,.045), lQ.y); diffuseColor.a = lQ.z*pow(lu, .4);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 lb = vec3(lP.x*1.3, lP.y*1.6 - uT*2.4*(1.0-0.7*lQ.y), lP.z); normal = normalize(normal + (vec3(ln(lb), ln(lb+9.1), 0.5) - 0.5)*0.30); }');
  };
  m.customProgramCacheKey = () => 'vas-lesion-blood'; return m;
}
function fleshMat(kind, U) {
  const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28, side: kind === 'torn' ? THREE.DoubleSide : THREE.FrontSide}); m.name = 'lesion ' + kind; m.envMapIntensity = 0.75;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aC; attribute vec2 aP; attribute vec4 aQ, aK; ${kind === 'torn' ? 'attribute vec3 aV;' : ''} varying vec3 lP; varying vec4 lQ; ${kind === 'torn' ? '' : 'flat'} varying vec4 lK; uniform float uT,uHR,uPWV,uAmp,uPP;
float lw(float ph){ return exp(-pow((ph-0.11)/0.065,2.0)) + 0.32*exp(-pow((ph-0.34)/0.07,2.0)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
float lpw = lw(fract(uT*uHR/60.0 - aP.x/uPWV)); transformed = aC + (transformed - aC)*(1.0 + aP.y*uAmp*uPP*0.075*lpw); lP = position; lQ = aQ; lK = aK;
${kind === 'torn' ? 'transformed += aV*(uAmp*lpw + 0.18*sin(uT*3.1 + aP.x*0.8));' : ''}
${kind === 'clot' ? 'if (aK.w > 0.0) { float sw = aK.w*aK.w; transformed += (normal*0.0 + vec3(sin(uT*2.3), 0.35*sin(uT*1.7+1.0), cos(uT*1.9)))*sw*0.16/aQ.w; }' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 lP; varying vec4 lQ; ${kind === 'torn' ? '' : 'flat'} varying vec4 lK;` + GL)
      .replace('#include <color_fragment>', `#include <color_fragment>
${kind === 'torn' ? 'if (lQ.x < 0.0 || lQ.y > 0.0) discard; diffuseColor.rgb = torn(lP, gl_FrontFacing);' : kind === 'clot' ? 'diffuseColor.rgb = clot(lP);' : 'diffuseColor.rgb = tissue(lP);'}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = lRough;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= lCoat;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 lb = lP*lQ.w*9.0, l2 = lb*3.3; float s1 = lsee(lb, 1.0), s2 = lsee(l2, 1.0); normal = normalize(normal + (vec3(ln(lb), ln(lb+9.1), ln(lb+17.7)) - 0.5)*lBump*2.0*s1 + (vec3(ln(l2), ln(l2+9.1), ln(l2+17.7)) - 0.5)*lBump*1.1*s2); }');
  };
  m.customProgramCacheKey = () => 'vas-lesion-' + kind; return m;
}
const M = {};

// ---- building ----
export function grid(rows, cols, off, idx, flip) { for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) { const a = off + i * cols + j, b = a + 1, c = a + cols, d = c + 1; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); } }
export function mesh(G, n, idx, mat, extra) {
  const g = new THREE.BufferGeometry(), at = (k, z) => { const a = new THREE.BufferAttribute(new Float32Array(n * z), z); g.setAttribute(k, a); return a.array; }; const A = {pos: at('position', 3), nor: at('normal', 3), ctr: at('aC', 3), P: at('aP', 2), Q: at('aQ', 4), K: at('aK', 4)}; if (extra) A.V = at('aV', 3);
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1)); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.userData.lesion = true; m.raycast = () => {}; G.add(m); A.m = m; A.g = g; return A;
}
function done(A) { A.g.computeVertexNormals(); for (const k of ['position', 'normal', 'aC', 'aP', 'aQ', 'aK', 'aV']) if (A.g.attributes[k]) A.g.attributes[k].needsUpdate = true; }
const pulse = (X, w) => { const ob = X.ob, i = Math.min(ob.n - 1, Math.round(w / ob.len * (ob.n - 1))); return [ob.dir === 'out' ? ob.dist0 + w : 0, X.art ? ob.flowArr[i] : 0]; };

// the ways of the rings between a and b: close together at both ends, where the opening narrows
function rings(X, a, b) {
  const R = girth(X.ob, (a + b) / 2), e = Math.min((b - a) / 2, 1.7 * R + 0.25), o = [], small = X.q.some(c => c.how === 'web' || c.how === 'beads' || c.how === 'shelf'), st = Math.max(R * (small ? 0.09 : 0.16), (b - a) / 150), n = 9;
  for (let i = 0; i < n; i++) o.push(a + e * (1 - Math.cos(i / n * Math.PI / 2))); const m = Math.max(1, Math.round((b - a - 2 * e) / st)); for (let i = 0; i <= m; i++) o.push(a + e + (b - a - 2 * e) * i / m); for (let i = n - 1; i >= 0; i--) o.push(b - e * (1 - Math.cos(i / n * Math.PI / 2))); return {w: o, e};
}
const HM = 1.42, half = (w, W) => { const x = Math.min(w - W.a, W.b - w); return x >= W.e ? HM : x <= 0 ? 0 : HM * Math.sqrt(1 - (1 - x / W.e) ** 2); };
const S = 44, KC = 9, BC = 21;

// Opens the sick stretches of one vessel. Gives back what has to be done when the opening turns.
function open(X, G) {
  const ob = X.ob; X.W = [];
  for (const [a, b] of X.win) {
    const r = rings(X, a, b), R = girth(ob, (a + b) / 2), W = {a, b, e: r.e, X}, ext = 2.2 * R, w = []; for (let i = 6; i > 0; i--) { const v = a - ext * i / 6; if (v > 0.01) w.push(v); } const i0 = w.length; w.push(...r.w); const i1 = w.length - 1; for (let i = 1; i <= 6; i++) { const v = b + ext * i / 6; if (v < ob.len - 0.01) w.push(v); }
    W.R = R; W.rows = w.map((v, i) => { const o = new Float64Array(12); place(ob.L, v, o); return {w: v, p: o, c: cross(X, v), h: i < i0 || i > i1 ? 0 : half(v, W), k: 0, cut: i >= i0 && i <= i1, fade: i < i0 ? (a - v) / ext : i > i1 ? (v - b) / ext : 0}; }); W.i0 = i0; W.i1 = i1;
    const n = w.length, nc = i1 - i0 + 1, idx = []; grid(n, S + 1, 0, idx, true); const base = n * (S + 1); grid(nc, KC, base, idx, false); grid(nc, KC, base + nc * KC, idx, true); W.A = mesh(G, base + 2 * nc * KC, idx, M.flesh || (M.flesh = fleshMat('flesh', UN))); W.base = base; X.W.push(W);
    const ib = []; grid(nc, BC, 0, ib, true); W.B = mesh(G, nc * BC, ib, M.blood || (M.blood = bloodMat(UN))); W.B.m.renderOrder = 4;
  }
}
function face(W, eye, set) {                             // the direction to the viewer in every ring
  let last = null; const d = [0, 0, 0]; const T = W.rows.map(q => { const p = q.p; for (let k = 0; k < 3; k++) d[k] = eye[k] - p[k]; const l = Math.hypot(...d) || 1, x = (d[0] * p[6] + d[1] * p[7] + d[2] * p[8]) / l, y = (d[0] * p[9] + d[1] * p[10] + d[2] * p[11]) / l, m = Math.hypot(x, y); return {h: Math.atan2(y, x), m}; });
  let best = 0; T.forEach((t, i) => { if (t.m > T[best].m) best = i; }); const go = s => { last = T[best].h; for (let i = best; i >= 0 && i < T.length; i += s) { const t = T[i]; last = t.h = last + wrap(t.h - last) * clamp((t.m - 0.12) * 4, 0, 1); } }; go(1); const keep = T[best].h; go(-1); T[best].h = keep;
  W.rows.forEach((q, i) => { if (set) q.k = T[i].h; q.to = T[i].h; }); return W.rows[(W.i0 + W.i1) >> 1].to;
}
function carve(W) {
  const {rows, A, base, i0, i1, X} = W, ob = X.ob; let v = 0; const put = (q, x, y, d, D, cut) => { const p = q.p, c = q.c, a = v * 3, b = v * 4; for (let k = 0; k < 3; k++) { A.pos[a + k] = p[k] + p[6 + k] * x + p[9 + k] * y; A.ctr[a + k] = p[k]; } const u = q.pu || (q.pu = pulse(X, q.w)); A.P[v * 2] = u[0]; A.P[v * 2 + 1] = u[1]; A.Q[b] = d; A.Q[b + 1] = D; A.Q[b + 2] = c.t; A.Q[b + 3] = 1 / c.R; A.K[b] = c.code; A.K[b + 1] = c.amt > 0 ? (X.ulcer ? 2 : 1) : 0; A.K[b + 2] = cut; A.K[b + 3] = X.art ? 1 : 0; v++; };
  for (const q of rows) for (let j = 0; j <= S; j++) { const h = q.k + q.h + (TAU - 2 * q.h) * j / S, l = inner(q.c, h), x = l[0], y = l[1], r = reach(q.c, h), D = Math.max(q.c.t, Math.hypot(r * Math.cos(h) - x, r * Math.sin(h) - y)); put(q, x, y, 0, D, 0); }
  for (const s of [1, -1]) for (let i = i0; i <= i1; i++) { const q = rows[i], h = q.k + s * q.h, l = inner(q.c, h), x = l[0], y = l[1], r = reach(q.c, h) * 1.004, X1 = r * Math.cos(h), Y1 = r * Math.sin(h), D = Math.max(1e-4, Math.hypot(X1 - x, Y1 - y)); for (let j = 0; j < KC; j++) { const f = j / (KC - 1); put(q, mix(x, X1, f), mix(y, Y1, f), f * D, D, 1); } }
  done(A); wet(W);
}
// nothing but a line or a stent in this opening: less blood, so that one sees it
const plain = W => !W.X.q.some(c => c.how !== 'open' && c.w > W.a && c.w < W.b);
// the surface of the blood, from cut edge to cut edge. In a dissection the false channel is darker
function wet(W) {
  const {rows, B, i0, i1, X} = W, ob = X.ob, o = [0, 0, 0, 0, 0, 0], thin = plain(W) ? 0.45 : 1; let v = 0;
  for (let i = i0; i <= i1; i++) {
    const q = rows[i], p = q.p, A = inner(q.c, q.k + q.h), x0 = A[0], y0 = A[1], C = inner(q.c, q.k - q.h), x1 = C[0], y1 = C[1], u = q.pu || (q.pu = pulse(X, q.w)), fl = X.q.find(c => c.how === 'flap' && Math.abs(q.w - c.w) < c.L), n = Math.min(ob.n - 1, Math.round(q.w / ob.len * (ob.n - 1))), f = ob.flowArr[n], al = (X.art ? 0.30 + 0.34 * f : 0.62) * ease(q.h * 2.5) * thin; let L = null;
    if (fl) { L = []; for (let j = 0; j <= 10; j++) { flapAt(X, fl, q.c, j / 10, o); L.push([o[0], o[1]]); } L.ph = o[4]; L.g = o[5]; }
    for (let j = 0; j < BC; j++) {
      const t = j / (BC - 1), x = mix(x0, x1, t), y = mix(y0, y1, t), a = v * 3, b = v * 4; let dark = X.art ? (1 - f) * 0.7 : 1;
      if (L && L.g > 0.05) { const cp = Math.cos(L.ph), sp = Math.sin(L.ph), across = -x * sp + y * cp; let best = 1e9, h = 0; for (const e of L) { const d = Math.abs(-e[0] * sp + e[1] * cp - across); if (d < best) { best = d; h = e[0] * cp + e[1] * sp; } } if (x * cp + y * sp > h) dark = 0.92; }
      for (let k = 0; k < 3; k++) { B.pos[a + k] = p[k] + p[6 + k] * x + p[9 + k] * y; B.ctr[a + k] = p[k]; } B.P[v * 2] = u[0]; B.P[v * 2 + 1] = u[1]; B.Q[b] = t * 2 - 1; B.Q[b + 1] = dark; B.Q[b + 2] = al; B.Q[b + 3] = 1 / q.c.R; B.K[b] = X.q[0].f * 9; v++;
    }
  }
  done(B);
}

// ---- clots that lie loose in the channel ----
function cast(X, c, G) {
  const ob = X.ob, k = CAST[c.how], long2 = c.L * 2, a = Math.max(0.03, c.w - c.L), b = Math.min(ob.len - 0.03, c.w + c.L), R = c.R, n = clamp(Math.round((b - a) / (0.17 * R)), 14, 130), s = 30, idx = []; grid(n + 1, s + 1, 0, idx, false); const A = mesh(G, (n + 1) * (s + 1), idx, M.clot || (M.clot = fleshMat('clot', UN))), o = new Float64Array(12); let v = 0;
  const tail = c.l.tail ? 1 : 0, dn = ob.dir === 'out' ? 1 : 1, e0 = Math.min((b - a) * 0.45, (k === 2 ? 1.1 : 0.85) * R), e1 = Math.min((b - a) * 0.5, tail ? 5 * R : (k === 2 ? 1.8 : 0.85) * R);
  for (let i = 0; i <= n; i++) {
    const y = i / n, w = mix(a, b, y * y * (3 - 2 * y) * 0.35 + y * 0.65), x0 = w - a, x1 = b - w; place(ob.L, w, o); const q = cross(X, w), g = Math.min(x0 < e0 ? Math.sqrt(Math.max(0, 1 - (1 - x0 / e0) ** 2)) : 1, x1 < e1 ? (tail || k === 2 ? Math.pow(x1 / e1, tail ? 0.62 : 0.5) * (tail ? 0.8 : 1) : Math.sqrt(Math.max(0, 1 - (1 - x1 / e1) ** 2))) : 1), u = pulse(X, w), z = w / R;
    const sway = tail && x1 < e1 ? 1 - x1 / e1 : 0, fill = (0.86 + 0.1 * c.sev);
    for (let j = 0; j <= s; j++) {
      const h = j / s * TAU, l = inner(q, h), f = 1 + 0.07 * (Math.sin(2 * h + 1.9 * z + c.f * 6) + 0.7 * Math.sin(3 * h - 3.1 * z + 2) + 0.5 * Math.sin(5 * h + 5.3 * z + c.f * 11) + 0.35 * Math.sin(7 * h - 8.7 * z)) - 0.05, r = g * fill * f, x = q.lx + (l[0] - q.lx) * r, yy = q.ly + (l[1] - q.ly) * r, i3 = v * 3, i4 = v * 4;
      for (let m = 0; m < 3; m++) { A.pos[i3 + m] = o[m] + o[6 + m] * x + o[9 + m] * yy; A.ctr[i3 + m] = o[m]; } A.P[v * 2] = u[0]; A.P[v * 2 + 1] = u[1] * 0.4; A.Q[i4] = w; A.Q[i4 + 1] = 2.2 * r * r; A.Q[i4 + 2] = 0; A.Q[i4 + 3] = 1 / R; A.K[i4] = k; A.K[i4 + 1] = 1; A.K[i4 + 2] = 0; A.K[i4 + 3] = sway; v++;
    }
  }
  done(A); seam(A, n + 1, s + 1); c.a0 = a; c.b0 = b;
}
export function seam(A, n, s) { const N = A.g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * s, b = a + s - 1, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }

// ---- the torn lining of a dissection: a sheet that winds down the vessel, with the tear where the blood got in ----
const FK = 16;
export function flapAt(X, c, q, v, o) {                          // the sheet at the way of ring q, v from 0 to 1 across it: point and push
  const d = q.w - c.w, g = flat(d, c.L, 3 * c.R), ph = c.a + 0.085 * d / Math.max(0.6, c.R) * 1.1, be = 1.72 * Math.pow(g, 0.7), a = ph - be, b = ph + be, A = inner(q, a), x0 = A[0], y0 = A[1], B = inner(q, b), x1 = B[0], y1 = B[1], z = d / c.R, s = 4 * v * (1 - v), r = q.lr, bu = g * r * (0.2 + 0.1 * Math.sin(z * 0.9 + c.f * 5) + 0.05 * Math.sin(z * 2.3)) * s;
  const wob = g * r * 0.05 * Math.sin(v * 9 + z * 1.4) * s; o[0] = mix(x0, x1, v) + Math.cos(ph) * (bu + wob); o[1] = mix(y0, y1, v) + Math.sin(ph) * (bu + wob); o[2] = Math.cos(ph) * 0.13 * r * s * g; o[3] = Math.sin(ph) * 0.13 * r * s * g; o[4] = ph; o[5] = g; return o;
}
function flap(X, c, W, G) {
  const F = {c, W, A: null}, rows = W.rows.filter(q => q.cut && Math.abs(q.w - c.w) <= c.L), idx = []; if (rows.length < 4) return; F.rows = rows; grid(rows.length, FK, 0, idx, false); F.A = mesh(G, rows.length * FK, idx, M.torn || (M.torn = fleshMat('torn', UN)), true); (W.flaps ||= []).push(F);
}
function sheet(F) {
  const {A, rows, c, W} = F, X = W.X, o = [0, 0, 0, 0, 0, 0]; let v = 0; const a = c.w - c.L, b = c.w + c.L, t1 = a + 2.6 * c.R, t2 = b - 3 * c.R;
  for (const q of rows) for (let j = 0; j < FK; j++) {
    const u = j / (FK - 1), p = q.p, i3 = v * 3, i4 = v * 4; flapAt(X, c, q.c, u, o); const x = o[0], y = o[1], Q = pulse(X, q.w);
    for (let m = 0; m < 3; m++) { A.pos[i3 + m] = p[m] + p[6 + m] * x + p[9 + m] * y; A.ctr[i3 + m] = p[m]; A.V[i3 + m] = p[6 + m] * o[2] + p[9 + m] * o[3]; }
    A.P[v * 2] = Q[0]; A.P[v * 2 + 1] = Q[1];
    const hole = (w0, L, H, k) => { const e = Math.hypot((q.w - w0) / L, (u - 0.5) / H) - 1; return e + 0.12 * Math.sin(u * 40 + q.w * 7 / c.R + k); }, tear = Math.min(hole(t1, 0.8 * c.R, 0.27, 0), c.l.short ? 9 : hole(t2, 0.55 * c.R, 0.2, 2));
    A.Q[i4] = tear * 0.35; A.Q[i4 + 1] = q.h > 0 ? (x * Math.cos(q.k) + y * Math.sin(q.k)) - reach(q.c, q.k + q.h) * Math.cos(q.h) - 0.02 * c.R : -1; A.Q[i4 + 2] = u; A.Q[i4 + 3] = 1 / c.R; A.K[i4] = 0; A.K[i4 + 1] = 1; A.K[i4 + 2] = 0; A.K[i4 + 3] = 1; v++;
  }
  done(A);
}

// ---- cut ends: a vessel whose neighbor is not shown ends like one in a specimen, with the ring of its wall and dark blood in it ----
// list: {ob, P: points around the end one after the other, c: middle, d: direction out of the vessel, w: way along the vessel}
export function ends(list, G, U) {
  UN = U; const KW = 5, KB = 7; let nw = 0, nb = 0; for (const e of list) { nw += (e.P.length + 1) * KW; nb += (e.P.length + 1) * KB; }
  const iw = [], ib = []; let a = 0, b = 0; for (const e of list) { const n = e.P.length + 1; grid(n, KW, a, iw, true); grid(n, KB, b, ib, true); a += n * KW; b += n * KB; }
  const A = mesh(G, nw, iw, M.flesh || (M.flesh = fleshMat('flesh', UN))), B = mesh(G, nb, ib, M.clot || (M.clot = fleshMat('clot', UN))); a = b = 0; const v = [0, 0, 0];
  for (const e of list) {
    const X = {ob: e.ob, art: e.ob.kind === 'a'}, n = e.P.length, u = pulse(X, e.w); let R = 0; for (const p of e.P) R += Math.hypot(p[0] - e.c[0], p[1] - e.c[1], p[2] - e.c[2]) / n; const t = X.art ? 0.15 * R + 0.014 : 0.075 * R + 0.012;
    const put = (T, i, p, q, z, Q, K) => { for (let k = 0; k < 3; k++) { v[k] = e.c[k] + (p[k] - e.c[k]) * q + e.d[k] * z; T.pos[i * 3 + k] = v[k]; T.ctr[i * 3 + k] = e.c[k]; } T.P[i * 2] = u[0]; T.P[i * 2 + 1] = u[1]; T.Q.set(Q, i * 4); T.K.set(K, i * 4); };
    for (let j = 0; j <= n; j++) {
      const p = e.P[j % n];
      for (let k = 0; k < KW; k++) { const f = k / (KW - 1); put(A, a++, p, 1 - f * t / R, (0.35 * Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.12)) - 0.25 * f) * t, [t * (1 - f), t, t, 1 / R], [0, 0, 1, X.art ? 1 : 0]); }
      for (let k = 0; k < KB; k++) { const f = k / (KB - 1); put(B, b++, p, (1 - t / R) * (1 - f) + 1e-4, -0.42 * R * (1 - Math.pow(1 - f, 2.6)) * 0.8 - 0.25 * t, [e.w, 0, 0, 1 / R], [9, 1, X.art ? 0 : 1, 0]); }
    }
  }
  done(A); done(B); a = b = 0; for (const e of list) { const n = e.P.length + 1; for (const [T, K, o] of [[A, KW, a], [B, KB, b]]) { const N = T.g.attributes.normal; for (let k = 0; k < K; k++) { const x = o + k, y = o + (n - 1) * K + k, q = [N.getX(x) + N.getX(y), N.getY(x) + N.getY(y), N.getZ(x) + N.getZ(y)], l = Math.hypot(...q) || 1; N.setXYZ(x, q[0] / l, q[1] / l, q[2] / l); N.setXYZ(y, q[0] / l, q[1] / l, q[2] / l); } } a += n * KW; b += n * KB; }
  A.m.renderOrder = B.m.renderOrder = 2; return [A.m, B.m];
}

// ---- a sac on a neck: berry aneurysms of the brain, false aneurysms, infected ones ----
function sac(X, c, G, vesMat, finish) {
  const ob = X.ob, o = place(ob.L, c.w, new Float64Array(12)), R = c.R, rd = c.l.dome || R * c.s * 0.95, neck = Math.min(R * 0.95, rd * (c.l.neck || 0.55)), H = c.l.high || rd * 1.95, S2 = 32, N = 26, C = [o[0], o[1], o[2]], T = [o[3], o[4], o[5]], ca = Math.cos(c.a), sa = Math.sin(c.a), ax = [0, 1, 2].map(k => o[6 + k] * ca + o[9 + k] * sa), sd = [T[1] * ax[2] - T[2] * ax[1], T[2] * ax[0] - T[0] * ax[2], T[0] * ax[1] - T[1] * ax[0]];
  const pos = [], ctr = [], idx = [], prof = y => { const u = y / H; return u <= 0 ? neck : Math.max(0, mix(neck * (1 - ease(u / 0.35)) + rd * ease(u / 0.35), 0, 0) * 1) * 1; }; const mid = [0, 1, 2].map(k => C[k] + ax[k] * (R + H * 0.5));
  // outline: a neck that widens into a ball, round at the top
  const line = []; const cy = H - rd; for (let i = 0; i <= N; i++) { const f = i / N; let y, r; if (f < 0.34) { const g = f / 0.34, a0 = Math.asin(clamp(neck / rd, 0.2, 0.98)); y = g * Math.max(0.02, cy - rd * Math.cos(a0)); r = neck * (1 + 0.45 * Math.exp(-g * 5) * (1 - g)); } else { const g = (f - 0.34) / 0.66, a0 = Math.asin(clamp(neck / rd, 0.2, 0.98)), a = a0 + (Math.PI - a0) * g; y = Math.max(0.02, cy - rd * Math.cos(a)); r = rd * Math.sin(a); } line.push([y, r]); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= S2; j++) {
    const b = j / S2 * TAU, cb = Math.cos(b), sb = Math.sin(b); let [y, r] = line[i]; const f = i / N; const lump = f > 0.4 ? 1 + 0.07 * Math.sin(2 * b + c.f * 7) * Math.sin(f * 5) + 0.05 * Math.sin(3 * b + f * 6 + 1) : 1; r *= lump;
    const bl = f > 0.45 && !c.l.smooth ? 0.42 * rd * Math.exp(-((((f - 0.8) * 4.2) ** 2) + (wrap(b - c.f * 5) / 0.62) ** 2)) : 0;       // the weak spot: a small daughter bulge
    const h0 = Math.sqrt(Math.max(0.05 * R * R, R * R - (r * sb) ** 2)), h = mix(h0 * 0.985, R, ease(f * 4)) + y;
    const nx = cb, ny = sb; for (let k = 0; k < 3; k++) { const p = C[k] + ax[k] * (h + bl * 0.55) + (T[k] * nx + sd[k] * ny) * (r + bl * 0.8); pos.push(p); ctr.push(mid[k]); }
  }
  grid(N + 1, S2 + 1, 0, idx, true); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); seam({g}, N + 1, S2 + 1);
  { const nn = g.attributes.normal; let t = 0; for (let i = 0; i < nn.count; i += 7) t += nn.getX(i) * (pos[i * 3] - mid[0]) + nn.getY(i) * (pos[i * 3 + 1] - mid[1]) + nn.getZ(i) * (pos[i * 3 + 2] - mid[2]); if (t < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x; } for (let i = 0; i < nn.array.length; i++) nn.array[i] *= -1; } }
  g.setAttribute('aC', new THREE.Float32BufferAttribute(ctr, 3)); g.userData.si = new Float32Array(pos.length / 3).fill(c.w / ob.len * (ob.n - 1)); finish(ob, g); g.attributes.aG.array.fill(1); const u = pulse(X, c.w); g.attributes.aF.array.fill(u[1]);
  const col = g.attributes.color.array, base = X.art ? [0.52, 0.05, 0.045] : [0.2, 0.07, 0.24]; for (let i = 0; i < col.length / 3; i++) { const p = i * 3, x = pos[p] / rd, y = pos[p + 1] / rd, z = pos[p + 2] / rd, w = ease((Math.sin(x * 3.1 + c.f * 9) + Math.sin(y * 3.7 + 1) + Math.sin(z * 2.9 + 4)) * 0.8 - 0.35) * 0.55; col[p] = mix(base[0], 0.80, w); col[p + 1] = mix(base[1], 0.52, w); col[p + 2] = mix(base[2], 0.36, w); }
  const m = new THREE.Mesh(g, vesMat); m.userData.ves = ob; m.renderOrder = 2; m.name = 'sac'; G.add(m); c.sac = {mid, rd, ax, T, sd, neck}; return m;
}

// ---- a lumpy body: pools of blood (blood3d.js), tumors and cysts ----
// its surface: lobes of clot lying against each other, as a distance from the middle in every direction (1 = the size the case gives)
export const lobes = f => { const W = []; for (let i = 0; i < 16; i++) { const y = 1 - 2 * (i + 0.5) / 16, a = i * 2.399963 + f, r = Math.sqrt(1 - y * y); W.push([Math.cos(a) * r, y, Math.sin(a) * r, 1 / (0.55 * (0.42 + 0.22 * Math.sin(i * 7.3 + f)) ** 2), 0.10 + 0.10 * Math.sin(i * 3.1 + f * 2)]); } W.f = f; return W; };
export function bulge(W, x, y, z) { let k = 0.86; for (const w of W) { const d = (1 - (x * w[0] + y * w[1] + z * w[2])) * w[3]; if (d < 7) k += w[4] * Math.exp(-d); } if (W.plain) return k + W.plain * Math.sin(x * 4.3 + y * 2.1 + W.f) * Math.sin(y * 3.7 - z * 3.1 + 1); return k + 0.018 * Math.sin(x * 13 + y * 5 + W.f) * Math.sin(y * 11 - z * 6) + 0.010 * Math.sin(z * 23 + x * 9) * Math.sin(y * 19 + W.f); }
export function lump(W, n) { const g = new THREE.IcosahedronGeometry(1, n), p = g.attributes.position, N = g.attributes.normal, e = 0.02, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), at = (d, o) => { d.normalize(); return o.copy(d).multiplyScalar(bulge(W, d.x, d.y, d.z)); };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); u.set(Math.abs(v.y) > 0.9 ? 1 : 0, Math.abs(v.y) > 0.9 ? 0 : 1, 0).cross(v).normalize(); w.crossVectors(v, u); const k = bulge(W, v.x, v.y, v.z); at(a.copy(v).addScaledVector(u, e), a); at(b.copy(v).addScaledVector(w, e), b); const c = v.clone().multiplyScalar(k); a.sub(c); b.sub(c); a.cross(b).normalize(); N.setXYZ(i, a.x, a.y, a.z); p.setXYZ(i, c.x, c.y, c.z); } return g; }

// ---- what presses on a vessel from outside, and a knot of vessels ----
const tissueMat = (c, o) => { const m = new THREE.MeshPhysicalMaterial(Object.assign({color: c, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3}, o)); return m; };
// a muscle belly: bundles of fibers along it with thin septa between them, pale tendon at its ends. aB: x way along in cm, y once around, z share of tendon
let FM = null, FG = null;
function fiberMat(see) {
  if (see ? FG : FM) return see ? FG : FM; const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, transparent: !!see, opacity: see || 1, depthWrite: !see}); m.name = 'lesion muscle'; m.envMapIntensity = 0.7;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aB; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;' + GL.slice(0, GL.indexOf('// lQ: x depth')) + 'float lH(vec2 u){ return ln(vec3(u.y*13.0, u.x*.35, 2.0))*.45 + ln(vec3(u.y*41.0, u.x*.7, 5.0))*.35 + ln(vec3(u.y*110.0, u.x*1.4, 9.0))*.20; }')
      .replace('#include <color_fragment>', `#include <color_fragment>
{ float s = fwidth(vB.y)*41.0, h = mix(lH(vB.xy), .5, smoothstep(.4,1.2,s)), u = vB.y*15.0, sp = (1.0 - smoothstep(.0, .05 + fwidth(u)*1.2, abs(ln(vec3(u, vB.x*.22, 1.0)) - .5)))*smoothstep(1.2,.3,s); vec3 q = mix(${see ? 'sr(.30,.07,.10), sr(.56,.17,.19)' : 'sr(.38,.080,.070), sr(.64,.21,.17)'}, smoothstep(.3,.75,h)); q = mix(q, sr(.80,.55,.47), .42*sp); q = mix(q, sr(.90,.84,.74)*(.86+.2*h), vB.z); diffuseColor.rgb = q; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float a = lH(vB.xy), s = smoothstep(1.2, .3, fwidth(vB.y)*41.0); vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float hx = lH(vB.xy + dFdx(vB.xy)) - a, hy = lH(vB.xy + dFdy(vB.xy)) - a; vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); normal = normalize(abs(dt)*normal - sign(dt)*(hx*r1 + hy*r2)*0.055*s); }');
  };
  m.customProgramCacheKey = () => 'vas-lesion-muscle' + (see ? 1 : 0); if (see) FG = m; else FM = m; return m;
}
// a belly along points: [x, y, z, half width, half thickness]; dir: where its thickness points to
function belly(add, P, dir, see, ten = 0.13, arch = 0) {
  const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), L = cv.getLength(), n = 80, s = 28, pos = [], uv = [], idx = [], D = new THREE.Vector3(...dir); grid(n + 1, s + 1, 0, idx, false);
  for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPointAt(t), d = cv.getTangentAt(t), x = cv.getUtoTmapping(t) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(x)), f = ease(x - k), cl = Math.sqrt(1 - (1 - Math.min(1, Math.min(t, 1 - t) * L / 0.3)) ** 2) + 0.001, w = mix(P[k][3], P[k + 1][3], f) * cl, h = mix(P[k][4], P[k + 1][4], f) * cl, b = D.clone().addScaledVector(d, -D.dot(d)).normalize(), a = d.clone().cross(b);
    for (let j = 0; j <= s; j++) { const e = j / s * TAU, q = 1 + 0.03 * Math.sin(3 * e + t * 9), X = Math.cos(e) * w * q, Y = Math.sin(e) * h * q; pos.push(p.x + a.x * X + b.x * Y, p.y + a.y * X + b.y * Y, p.z + a.z * X + b.z * Y); uv.push(t * L, j / s, arch ? ease((arch - Math.abs(t - 0.5) + 0.03 * Math.sin(j * 2.7)) / 0.06 + 0.5) : ease(1 - Math.min(t, 1 - t) / ten)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(uv, 3)); g.setIndex(idx); g.computeVertexNormals(); seam({g}, n + 1, s + 1); const N = g.attributes.normal, m = (n >> 1) * (s + 1), c = cv.getPointAt(0.5); if ((pos[m * 3] - c.x) * N.getX(m) + (pos[m * 3 + 1] - c.y) * N.getY(m) + (pos[m * 3 + 2] - c.z) * N.getZ(m) < 0) BL.flip({g}); return add(g, fiberMat(see), 'muscle');
}
function presser(X, c, G, S0) {
  const ob = X.ob, o = place(ob.L, c.w, new Float64Array(12)), by = c.l.by, ca = Math.cos(c.a), sa = Math.sin(c.a), v3 = a => new THREE.Vector3(a[0], a[1], a[2]), D = v3([0, 1, 2].map(k => o[6 + k] * ca + o[9 + k] * sa)), C = v3(o), T = v3([o[3], o[4], o[5]]), B = T.clone().cross(D), R = c.R, face = R * (1 - 0.82 * c.sev), add = (g, m, cat) => { const x = new THREE.Mesh(g, m); x.userData.cat = cat; x.raycast = () => {}; x.name = by; G.add(x); return x; };
  if (by === 'swell') {                                    // the front compartment of the leg, swollen and dusky: tibialis anterior, extensor digitorum longus, extensor hallucis longus around the artery
    for (const P of [[[-8.6, 39, 8.2, 0.5, 0.4], [-8.9, 35, 9.0, 1.15, 0.95], [-8.8, 29, 9.1, 1.4, 1.2], [-8.5, 22, 8.7, 1.25, 1.05], [-8.0, 16, 8.4, 0.6, 0.55], [-7.4, 11, 8.6, 0.32, 0.25]], [[-10.6, 39, 6.6, 0.5, 0.4], [-11.3, 35, 7.2, 1.0, 0.85], [-11.3, 28, 7.5, 1.1, 1.05], [-10.8, 21, 7.6, 0.95, 0.9], [-10.0, 15, 7.7, 0.5, 0.45], [-9.2, 10.5, 8.2, 0.35, 0.22]], [[-10.3, 27, 7.1, 0.35, 0.3], [-10.0, 22, 7.6, 0.7, 0.6], [-9.4, 17, 7.7, 0.6, 0.5], [-8.5, 11.5, 8.4, 0.25, 0.2]]]) belly(add, P, [0, 0, 1], 0.62).renderOrder = 5;
  } else if (by === 'muscle' && c.l.belly) { belly(add, c.l.belly, c.l.back || [0, 0, 1], 0, 0.09);
  } else if (by === 'muscle') {
    const Q = (c.l.path || [[-2.4, -1.9], [-1.3, -0.45], [-0.5, 0.02], [0.5, 0.02], [1.3, -0.45], [2.4, -1.9]]).map(q => q.length === 3 ? C.clone().add(v3(q)) : C.clone().addScaledVector(B, q[0]).addScaledVector(D, face + 0.1 + q[1])), w = c.l.wide || 0.55, h = c.l.thick || 0.34, n = Q.length - 1; belly(add, Q.map((p, i) => [p.x, p.y, p.z, w * (1 + 0.5 * Math.abs(2 * i / n - 1)), h * (0.7 + 0.6 * Math.abs(2 * i / n - 1))]), D.toArray(), 0, 0.05);
  } else if (by === 'tumor' || by === 'cyst') {
    const z = c.l.size || [1, 1.4, 1], W = lobes(c.f * 9 + 2), k = Math.hypot(D.x * z[0], D.y * z[1], D.z * z[2]), kind = by === 'cyst' ? 'cyst' : c.l.kind || 'mass'; W.plain = kind === 'mass' ? 0.03 : 0.012; for (const w of W) w[4] *= kind === 'cyst' ? 0.55 : kind === 'mass' ? 1.45 : 0.8;
    const m = add(lump(W, 26), BL.body(kind, UN, z)); m.userData.lesion = true; if (kind === 'cyst') m.renderOrder = 4; m.scale.set(...z); const at = c.l.at; m.position.copy(at ? v3(at) : C.clone().addScaledVector(D, face + k * 0.86));
  } else if (by === 'band') {                              // the two crura of the diaphragm and the tendon arch between them
    const Q = c.l.path.map(q => C.clone().add(v3(q))), n = Q.length - 1, w = c.l.wide || 0.55, h = c.l.thick || 0.14; belly(add, Q.map((p, i) => { const e = Math.abs(2 * i / n - 1); return [p.x, p.y, p.z, w * (0.8 + 0.75 * e), h * (0.8 + 1.9 * e)]; }), D.toArray(), 0, 0.02, c.l.arch || 0.2);
  } else if (by === 'rib') {                               // an extra rib of the neck: flat, thicker at its root, with a blunt tip and a tight band that ties it to the first rib
    const pts = c.l.path.map(q => C.clone().add(v3(q))), cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cv.getLength(), n = 90, s = 24, wide = c.l.wide || 0.40, thick = c.l.thick || 0.25, pos = [], idx = []; grid(n + 1, s + 1, 0, idx, false);
    for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPointAt(t), d = cv.getTangentAt(t), a = T.clone().addScaledVector(d, -T.dot(d)).normalize(), b = d.clone().cross(a), z = Math.min(1, Math.min(t * L / 0.4, (1 - t) * L / 0.34)), e = Math.sqrt(1 - (1 - z) ** 2) * (1.18 - 0.36 * t + 0.14 * Math.exp(-((((1 - t) * L - 0.35) / 0.3) ** 2)) + 0.03 * Math.sin(t * 21)); for (let j = 0; j <= s; j++) { const h = j / s * TAU, k = 1 / Math.pow(Math.abs(Math.cos(h)) ** 2.6 + Math.abs(Math.sin(h)) ** 2.6, 1 / 2.6), x = Math.cos(h) * k * wide * e, y = Math.sin(h) * k * thick * e; pos.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); seam({g}, n + 1, s + 1); add(g, tissueMat(0xc2ad84, {roughness: 0.62, clearcoat: 0.12}), 'bone');
    if (c.l.tie) { const e = pts[pts.length - 1], q = C.clone().add(v3(c.l.tie)), m = e.clone().lerp(q, 0.5); const u = e.clone().lerp(cv.getPointAt(0.86), 0.9); belly(add, [[u.x, u.y, u.z, 0.16, 0.12], [e.x, e.y, e.z, 0.14, 0.10], [m.x, m.y, m.z, 0.09, 0.06], [q.x, q.y, q.z, 0.17, 0.07]], D.toArray(), 0, 1.4); }
  } else if (by === 'nidus') {                             // arteries that run straight into veins through a tangle
    let q = c.f * 1e4; const rnd = () => { q = (q * 16807 + 11) % 2147483647; return q / 2147483647; }, r0 = c.l.size || 0.85, mid = C.clone().addScaledVector(D, r0 * 0.8), red = tissueMat(0xa31712), blue = tissueMat(0x4a2a63), tube = (pts, r, m, cat) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), pts.length * 9, r, 8, false), m, cat);
    for (let i = 0; i < 15; i++) { const pts = []; let a = rnd() * TAU, y = rnd() * 2 - 1; for (let j = 0; j < 9; j++) { a += 0.9 + rnd() * 1.3; y = clamp(y + (rnd() - 0.5) * 1.3, -0.95, 0.95); const w = Math.sqrt(1 - y * y), k = r0 * (0.45 + 0.6 * rnd()); pts.push(mid.clone().add(new THREE.Vector3(Math.cos(a) * w * k, y * k, Math.sin(a) * w * k))); } tube(pts, 0.05 + 0.05 * rnd(), i % 3 ? red : blue, i % 3 ? 'artery' : 'vein'); }
    tube([C.clone(), C.clone().lerp(mid, 0.4).add(new THREE.Vector3(0.1, 0.1, 0.12)), mid.clone()], 0.13, red, 'artery');
    const to = c.l.drain && S0(c.l.drain); if (to) { const e = v3(to), pts = [mid.clone()], up = e.clone().sub(mid), side = up.clone().cross(new THREE.Vector3(0, 0, 1)).normalize(); for (let j = 1; j < 9; j++) { const t = j / 9, out = Math.sin(t * Math.PI); pts.push(mid.clone().addScaledVector(up, t).addScaledVector(side, 0.32 * Math.sin(j * 1.9) * out + (c.l.arc || 0) * out)); } pts.push(e); tube(pts, 0.16, blue, 'vein'); }
  }
}

// ---- clots that have traveled to the lung arteries: long casts of a leg vein, folded, with the marks of its valves ----
export function emboli(list, U) {                         // list: {p: [[x, y, z], ...] along the artery, r: thickness}
  UN = U; const G = new THREE.Group();
  list.forEach((e, k) => {
    const c = new THREE.CatmullRomCurve3(e.p.map(p => new THREE.Vector3(...p)), false, 'centripetal'), L = c.getLength(), n = Math.round(L / 0.07), S = 26, F = c.computeFrenetFrames(n, false), idx = [], p = new THREE.Vector3(); grid(n + 1, S + 1, 0, idx, false); const A = mesh(G, (n + 1) * (S + 1), idx, M.clot || (M.clot = fleshMat('clot', U))); let v = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, w = t * L, R = e.r * (1 - (e.thin || 0.25) * t), end = Math.min(1, Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, w / (0.9 * R))) ** 2)), Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, (L - w) / (1.3 * R))) ** 2))), ring = 1 + 0.10 * Math.sin(w * 3.3 + k * 2) + 0.07 * Math.sin(w * 7.9 + k) - 0.16 * Math.exp(-((((w * 0.62 + 0.3 * k) % 1 - 0.5) * 9) ** 2)), A0 = F.normals[i], B0 = F.binormals[i], s1 = 0.30 * R * Math.sin(w * 1.9 + k * 3), s2 = 0.30 * R * Math.sin(w * 1.5 + 1 + k); c.getPointAt(t, p);
      for (let j = 0; j <= S; j++, v++) { const h = j / S * TAU, r = R * end * ring * (1 + 0.09 * Math.sin(2 * h + w * 2.7) + 0.07 * Math.sin(3 * h - w * 4.1 + k) + 0.035 * Math.sin(7 * h + w * 9)), x = s1 + Math.cos(h) * r, y = s2 + Math.sin(h) * r; for (let m = 0; m < 3; m++) { const a = A0.getComponent(m), b = B0.getComponent(m); A.pos[v * 3 + m] = p.getComponent(m) + a * x + b * y; A.ctr[v * 3 + m] = p.getComponent(m); } A.P[v * 2] = 0; A.P[v * 2 + 1] = 0; A.Q[v * 4] = w; A.Q[v * 4 + 1] = 2; A.Q[v * 4 + 3] = 1 / e.r; A.K[v * 4] = 2; A.K[v * 4 + 1] = 1; }
    }
    done(A); seam(A, n + 1, S + 1); { const q = (n >> 1) * (S + 1), a = A.nor, x = A.pos, o = A.ctr; if (a[q * 3] * (x[q * 3] - o[q * 3]) + a[q * 3 + 1] * (x[q * 3 + 1] - o[q * 3 + 1]) + a[q * 3 + 2] * (x[q * 3 + 2] - o[q * 3 + 2]) < 0) BL.flip(A); } A.m.name = 'embolus';
  });
  return G;
}

// ---- everything for a list of lesions ----
// ctx: {U, vesMat, finish}: the shared uniforms, the material of the vessel wall and the function that gives a wall its attributes; bleeds: the pools of blood; point(vessel, u): a place on a vessel;
// openMat(): the wall material that can be cut away; brain(): the outline of the brain (blood3d.js envelope); press(o): the brain gives way; near(V, wide): arteries around a place; organ(name): its shape
export function build(sicks, G, ctx) {
  UN = ctx.U; const all = [], open2 = [];
  for (const X of sicks) {
    const H = new THREE.Group(); H.userData.ves = X.ob; G.add(H); X.ulcer = X.q.some(c => c.how === 'ulcer'); if (X.win.length) open(X, H);      // one group for each vessel: it is hidden together with it
    for (const c of X.q) {
      if (CAST[c.how]) cast(X, c, H); if (c.how === 'flap') { const W = X.W.find(W => c.w > W.a && c.w < W.b); if (W) flap(X, c, W, H); }
      if (SAC[c.how]) { const big = (c.l.dome || 0) > 0.6 && ctx.openMat, m = sac(X, c, H, big ? ctx.openMat() : ctx.vesMat, ctx.finish); if (big) open2.push(BL.openSac(X, c, H, ctx, m)); }
      if (c.l.by) presser(X, c, H, ctx.point);
    }
    if (X.win.length) all.push(X);
  }
  for (const b of ctx.bleeds || []) { const P = open2.find(P => P.X.ob.k === b.l.v && Math.hypot(P.M.c[0] - b.c[0], P.M.c[1] - b.c[1], P.M.c[2] - b.c[2]) < Math.max(...b.size)); if (P) b.sac = {c: P.M.c, rd: P.c.sac.rd}; }     // a sac inside a pool
  return {all, pools: [...(ctx.bleeds || []).map(b => BL.addPool(b, G, ctx)), ...open2]};
}
// where on the tube (sample s, angle h) the wall is cut away (> 0), and how solid it is drawn there (0 to 1)
export function edge(X, w, h, out) {
  let e = -1, so = 0; const len = X.ob.len; for (const W of X.W) { const x = Math.min(w - W.a, W.b - w), z = Math.min(X.go[0] ? w : 9, X.go[1] ? len - w : 9); so = Math.max(so, Math.min(ease((x + 3.4 * W.R) / (1.9 * W.R)), ease(z / (1.6 * W.R) + 0.02))); if (x < -1.2 * W.R) continue;
    if (x <= 0) { e = Math.max(e, x / W.e * 2 - 0.02); continue; } let i = 0; const Q = W.rows; let lo = W.i0, hi = W.i1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Q[m].w > w) hi = m; else lo = m; } const f = clamp((w - Q[lo].w) / (Q[hi].w - Q[lo].w || 1), 0, 1), k = Q[lo].k + (Q[hi].k - Q[lo].k) * f; e = Math.max(e, half(w, W) - Math.abs(wrap(h - k))); }
  out[0] = e; out[1] = so; return out;
}
const NEAR = 0.62;                                        // the opening stays where it is until the view has turned by about 35 degrees
export function turn(B, eye, now, redo) {                 // called for every picture: lets the openings follow the viewer
  let ch = false;
  for (const P of B.pools) {
    if (!P.slice) continue; const c = P.b.c, d = [eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]], l = Math.hypot(...d) || 1; for (let k = 0; k < 3; k++) d[k] /= l;
    if (!P.d) { P.d = d; P.slice(P, d); continue; }
    if (!P.t0 && d[0] * P.d[0] + d[1] * P.d[1] + d[2] * P.d[2] < 0.80) { P.t0 = now; P.from = P.d.slice(); }
    if (P.t0) { const f = ease((now - P.t0) / 420), q = [0, 1, 2].map(k => mix(P.from[k], d[k], f)), m = Math.hypot(...q) || 1; P.d = q.map(x => x / m); if (f >= 1) P.t0 = 0; P.slice(P, P.d); }
  }
  for (const X of B.all) { let hit = false; for (const W of X.W) {
    const q = W.rows[(W.i0 + W.i1) >> 1];
    if (!W.set) { face(W, eye, true); W.set = true; carve(W); for (const F of W.flaps || []) sheet(F); hit = true; continue; }
    if (!W.t0) { const p = q.p, d = [eye[0] - p[0], eye[1] - p[1], eye[2] - p[2]], l = Math.hypot(...d) || 1, x = (d[0] * p[6] + d[1] * p[7] + d[2] * p[8]) / l, y = (d[0] * p[9] + d[1] * p[10] + d[2] * p[11]) / l; if (Math.hypot(x, y) > 0.3 && Math.abs(wrap(Math.atan2(y, x) - q.k)) > NEAR) { W.t0 = now; W.rows.forEach(r => { r.from = r.k; }); } }
    if (W.t0) { face(W, eye, false); const f = ease((now - W.t0) / 420); for (const r of W.rows) r.k = r.from + wrap(r.to - r.from) * f; if (f >= 1) W.t0 = 0; carve(W); for (const F of W.flaps || []) sheet(F); hit = true; }
  } if (hit) { redo(X); ch = true; } }
  return ch;
}
// the channel for the blood cells at the way w: center and radius across the vessel
export function channel(X, w, o) {
  const c = cross(X, w, X.tmp || (X.tmp = {})); o[0] = c.lx; o[1] = c.ly; o[2] = c.sq ? c.lr * (1 - 0.8 * c.sq) : c.lr; o[3] = c.R; return o;
}

// ---- red cells that stream through the opened stretch, faster where it is narrow ----
const SM = 640;
export function stream(B, G, cell, few) {
  const L = [], o = new Float64Array(12); let want = 0; const need = []; for (const X of B.all) for (const W of X.W) { const R = W.R, sz = clamp(R * 0.17, 0.02, 0.1); let vol = 0; for (let i = W.i0; i < W.i1; i++) { const c = W.rows[i].c; vol += Math.PI * c.lr * c.lr * (W.rows[i + 1].w - W.rows[i].w); } const n = Math.min(260, vol / (30 * sz * sz * sz)) * (plain(W) ? 0.3 : 1); need.push([X, W, sz, n]); want += n; }
  if (!want) return null; const k = Math.min(1, (few ? 160 : SM) / want); for (const [X, W, sz, n] of need) { const fl = X.q.find(c => c.how === 'flap'), a = W.a + 0.02, b = W.b - 0.02, plugs = X.q.filter(c => CAST[c.how] && c.sev > 0.55).map(c => [c.w - c.L - sz, c.w + c.L + sz]); for (let i = 0; i < n * k; i++) L.push({X, W, sz, w: a + Math.random() * (b - a), a: Math.random() * TAU, r: Math.sqrt(Math.random()), f: Math.random(), fl, side: fl && Math.random() < 0.55 ? 1 : 0, plugs}); }
  const m = new THREE.InstancedMesh(cell, new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 0.4, emissive: 0x220000}), L.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); m.frustumCulled = false; m.renderOrder = 3; m.raycast = () => {}; m.name = 'cells'; G.add(m); return {L, m, o};
}
const FO = [0, 0, 0, 0, 0, 0], TM = {};
export function flow(ST, dt, t, S, color) {
  const {L, m, o} = ST, A = m.instanceMatrix.array, C = m.instanceColor.array; let c = 0; const beat = (t * S.hr / 60) % 1;
  for (let i = 0; i < L.length; i++) {
    const p = L[i], X = p.X, ob = X.ob, W = p.W; if (!ob.mesh.visible) continue; const R = W.R, n = Math.min(ob.n - 1, Math.round(p.w / ob.len * (ob.n - 1))), f = ob.flowArr[n], y = clamp(p.w / ob.len, 0, 1) * X.K, e = Math.min(X.K - 1, y | 0), d = y - e, q = e * 3, tb = X.tab; let lr = tb[q + 2] + (tb[q + 5] - tb[q + 2]) * d;
    let v; if (X.art) { const ph = ((beat - (ob.dist0 + p.w) / S.pwv) % 1 + 1) % 1, pw = Math.exp(-(((ph - 0.11) / 0.09) ** 2)) * 1.6 + 0.35; v = 6 * pw * (0.35 + 0.65 * Math.min(1, R / 0.5)) * f; if (f < 0.05) v = 1.1 * (Math.exp(-(((ph - 0.11) / 0.07) ** 2)) - Math.exp(-(((ph - 0.33) / 0.09) ** 2)) * 0.78); } else v = (2.6 + 2.4 * Math.min(1, R / 0.5)) * Math.max(0.03, f) * (1 - 0.8 * (ob.cong || 0));
    if (f >= 0.05 || !X.art) v *= clamp((0.8 * R / Math.max(0.05 * R, lr)) ** 2, 0.3, 5) * (0.45 + 0.75 * (1 - p.r * p.r)); if (p.fl) v *= p.side ? 0.28 : 1.25; if (ob.rev) v = -v;
    let w = p.w + v * dt * S.speed * S.flowMul; for (const g of p.plugs) if (w > g[0] && w < g[1]) { w = p.w <= g[0] ? g[0] - 0.02 * R : p.w >= g[1] ? g[1] + 0.02 * R : g[0] - Math.random() * 0.8 * R; p.a += dt * 2; } if (w > W.b) w = W.a + (w - W.b) % (W.b - W.a); if (w < W.a) w = W.b - 0.01; p.w = w;
    place(ob.L, w, o); let x, yy; const sz0 = Math.min(p.sz, lr * 0.45);
    if (p.fl && Math.abs(w - p.fl.w) < p.fl.L * 0.97) { const cr = cross(X, w, TM), u = 0.1 + 0.8 * p.f, z = 0.12 + 0.76 * p.r; flapAt(X, p.fl, cr, u, FO); const be = 1.72 * Math.pow(FO[5], 0.7), h = p.side ? FO[4] - be + 2 * be * u : FO[4] - be - (TAU - 2 * be) * u, l = inner(cr, h); x = mix(FO[0], l[0], z); yy = mix(FO[1], l[1], z); if (FO[5] < 0.25 && p.side) continue; }
    else { const rr = Math.max(0, lr - sz0) * p.r; x = tb[q] + (tb[q + 3] - tb[q]) * d + Math.cos(p.a) * rr; yy = tb[q + 1] + (tb[q + 4] - tb[q + 1]) * d + Math.sin(p.a) * rr; }
    const g = t * (0.8 + p.f) + p.f * 40, s1 = Math.cos(g) * 0.8, s2 = Math.sin(g) * 0.8; let ax = o[3] + o[6] * s1 + o[9] * s2, ay = o[4] + o[7] * s1 + o[10] * s2, az = o[5] + o[8] * s1 + o[11] * s2, l = 1 / Math.hypot(ax, ay, az); ax *= l; ay *= l; az *= l; let ex = ay * o[8] - az * o[7], ey = az * o[6] - ax * o[8], ez = ax * o[7] - ay * o[6]; l = 1 / (Math.hypot(ex, ey, ez) || 1); ex *= l; ey *= l; ez *= l; const j = c * 16, h = c * 3, z = sz0;
    A[j] = ex * z; A[j + 1] = ey * z; A[j + 2] = ez * z; A[j + 4] = ax * z; A[j + 5] = ay * z; A[j + 6] = az * z; A[j + 8] = (ey * az - ez * ay) * z; A[j + 9] = (ez * ax - ex * az) * z; A[j + 10] = (ex * ay - ey * ax) * z; A[j + 12] = o[0] + o[6] * x + o[9] * yy; A[j + 13] = o[1] + o[7] * x + o[10] * yy; A[j + 14] = o[2] + o[8] * x + o[11] * yy; A[j + 15] = 1;
    const k = color(X.art ? 0 : 1), q2 = p.fl && p.side ? 0.52 : 1; C[h] = k[0] * q2; C[h + 1] = k[1] * q2; C[h + 2] = k[2] * q2; c++;
  }
  m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
}
