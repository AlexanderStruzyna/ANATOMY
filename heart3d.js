// heart3d.js: the outside of a real heart, for every simulator that shows one. What a surgeon sees after opening the pericardium: pale yellow fat in the
// grooves that thins out over the muscle until the red shimmers through, coronary arteries and veins half sunk in it, a net of fine vessels, and all of it
// under one thin wet skin (the epicardium) that breaks every light into small glints. Used by heart/core.js and by the simulators that borrow the heart.
//   net(THREE, renderer, base)  draws the fine vessels (fine/heartnet.bin, made by tools/heart/net.py) once into a cube picture around the heart
//   U                           what the shader needs; PARS, OUTSIDE, VESSEL: the shader itself
// Places are those of the heart simulator (1 unit = 1 cm). A simulator with another origin hands its own place minus its offset.
export const U = {h3Net:{value:null}, h3C:{value:null}};
const CENTER = [1.6, -1.1, 0.7];                       // from here every place on the outside of the ventricles is seen once

export const PARS = `
uniform samplerCube h3Net; uniform vec4 h3C; vec3 h3W = vec3(0.0); float h3Fat = 0.0, h3In = 0.0;
vec3 h3s(float r, float g, float b){ vec3 c = vec3(r,g,b); return c*c*(0.68+0.32*c); }     // from the color on the screen to amounts of light
// the wet skin over everything: it is never quite even, so a lamp comes back as a swarm of small glints
#define R3D_WET(n) normalize((n) + mat3(viewMatrix)*h3W)
// streaks along the heart, from its base to its tip: bundles of muscle and the fibers in them. At three points, for the relief
const vec3 h3L = vec3(-0.6777,0.4877,-0.5503);
vec3 h3St(vec3 p, vec3 a, vec3 b, float f){ p -= h3L*(dot(p,h3L)*0.88); a -= h3L*(dot(a,h3L)*0.88); b -= h3L*(dot(b,h3L)*0.88); return vec3(vn(p*f), vn((p+a)*f), vn((p+b)*f)); }
`;

// wants: vOP, pa, pb (how the place changes to the next point of the screen), px, fk (1 = close enough for fine marks), ao, w1, w4, n6 (noise 1.1, 4, 6), cw (how much of
// each chamber: right atrium, right ventricle, left atrium, left ventricle), fat (its thickness in cm), lobes(), vn(). Gives: oc color, oh height in cm at three points, h3Fat, h3W
export const OUTSIDE = `
  vec3 oc, oh = vec3(0.0); {
    // the muscle under the skin: the left ventricle a deep red brown, the right one thinner and lighter, the right atrium dark because blood stands behind its thin wall, the left one pale
    #ifdef H3_WALL
    vec3 mus = H3_WALL; float at = 0.0;
    #else
    vec3 mus = h3s(0.555,0.205,0.160)*cw.w + h3s(0.600,0.250,0.185)*cw.y + h3s(0.445,0.185,0.200)*cw.x + h3s(0.560,0.290,0.265)*cw.z;
    float blot = vn(vOP*0.55+3.0), at = cw.x + cw.z;
    mus *= mix(vec3(0.84,0.76,0.86), vec3(1.14,1.13,1.06), blot) * (0.92 + 0.16*w4);
    // the thin wall of the right atrium: ridges of muscle shine through as pale streaks, dark blood between them
    if(cw.x > 0.05){ vec3 sd = vec3(0.34,0.46,0.82), sp = vOP + 0.35*(vec3(w1,w4,n6)-0.5); sp -= sd*dot(sp,sd)*0.86; float st = vn(sp*4.6+2.0)*0.62 + vn(sp*10.0+5.0)*0.38; mus = mix(mus, mix(h3s(0.365,0.140,0.165), h3s(0.610,0.350,0.320), smoothstep(0.36,0.86,st)), cw.x*0.60); }
    #endif
    vec2 nt = vec2(0.0), na = nt, nb = nt;
    #ifndef H3_WALL
    if(h3C.w > 0.5){ nt = texture(h3Net, vOP-h3C.xyz).rg; if(px < 0.05){ na = texture(h3Net, vOP+pa-h3C.xyz).rg; nb = texture(h3Net, vOP+pb-h3C.xyz).rg; } else { na = nb = nt; } }
    #endif
    // fat: soft cushions of 4 and 2 millimeters. Where it is thin the cushions come first as islands, and between them the muscle shows
    vec3 g1 = vec3(0.0), g2 = g1, q1 = vec3(1.0), q2 = q1; vec2 lb = vec2(0.6,0.5), ls = lb; float T = 0.0;
    if(fat > 0.003){ vec3 wp = vOP + 0.22*(vec3(w1,w4,n6)-0.5), wa = dFdx(wp), wb = dFdy(wp);
      lb = lobes(wp*2.1, g1); if(px < 0.08) ls = lobes(wp*5.2+7.3, g2);
      q1 = clamp((lb.x + vec3(0.0, dot(g1,wa), dot(g1,wb))*2.1)/0.62, 0.0, 1.0); q2 = clamp((ls.x + vec3(0.0, dot(g2,wa), dot(g2,wb))*5.2)/0.62, 0.0, 1.0);
      T = fat*(0.78 + 0.44*lb.y) + smoothstep(0.003,0.022,fat)*((0.42-q1.x*q1.x)*0.022 + (0.42-q2.x*q2.x)*0.010 + (w1-0.5)*0.024 + (w4-0.5)*0.012); }
    float cov = 1.0 - exp(-max(T-0.004, 0.0)/0.024); h3Fat = cov;
    vec3 fc = mix(h3s(0.865,0.610,0.340), h3s(0.925,0.760,0.460), smoothstep(0.006,0.085,T)); fc = mix(fc, h3s(0.955,0.840,0.600), 0.5*smoothstep(0.08,0.17,T));
    fc *= (0.90 + 0.20*lb.y)*(0.95 + 0.10*ls.y) * mix(vec3(1.0), vec3(0.90,0.74,0.58), smoothstep(0.55,1.0,q1.x)*0.55 + smoothstep(0.6,1.0,q2.x)*0.22);
    // a thin layer does not turn the red into brown: light goes through it twice and comes back orange
    #ifdef H3_WALL
    oc = mix(mus, fc, cov);
    #else
    oc = mix(mix(mus, h3s(0.735,0.395,0.275)*(0.92+0.16*w4), 0.85*smoothstep(0.0,0.55,cov)), fc, smoothstep(0.28,0.96,cov));
    #endif
    // the epicardium itself: a thin whitish veil, a little thicker over the atria
    oc = mix(oc, h3s(0.80,0.66,0.60), 0.055 + 0.05*at + 0.05*n6);
    // fine vessels in it: veins dark and bluish, arteries lighter red with a pale wall
    oc = mix(oc, mix(oc*0.45, h3s(0.360,0.135,0.170), 0.55), nt.x*0.74); oc = mix(oc, mix(oc, h3s(0.655,0.225,0.170), 0.62), nt.y*0.80);
    oc *= 0.40 + 0.60*ao;
    vec3 dm = (1.0-q1*q1)*0.7 + (1.0-q2*q2)*0.3;
    oh = dm*0.024*cov + (vec3(nt.x,na.x,nb.x) + vec3(nt.y,na.y,nb.y))*0.005;
    #ifdef R3D_NZ
    vec3 u1 = vOP*0.0719+0.13, u2 = vOP*0.1637+0.41, u3 = vOP*0.41+0.77;
    h3W = (texture(r3dNz,u1).yzw-0.5)*0.34 + (texture(r3dNz,u2).yzw-0.5)*0.30 + (texture(r3dNz,u3).yzw-0.5)*0.20*fk;
    #endif
  }
`;

// a coronary artery (art = 1) or a cardiac vein (0). The points of its wall know how high they stand over the fat (vAw.z) and how thick the fat is there (vAw.y): along that line
// the skin of the heart runs from the fat over the vessel, so the fat thins out over its flanks and nothing looks laid on top
const COAT = ['mix(h3s(0.265,0.150,0.265), h3s(0.400,0.235,0.330), 0.6*vn(vOP*vec3(2.7)+3.0))', 'mix(h3s(0.640,0.185,0.150), h3s(0.765,0.340,0.265), 0.55*vn(vOP*vec3(3.1)+7.0))'];
const VES = (coat, veil) => `
  { float px = length(abs(dFdx(vOP))+abs(dFdy(vOP))), fk = 1.0-smoothstep(0.02,0.07,px), hh = vAw.z*0.4-0.1, T = vAw.y*0.2, w4 = vn(vOP*4.0), w9 = vn(vOP*9.0);
    vec3 wall = ${coat};
    wall = mix(wall, h3s(0.86,0.70,0.62), ${veil} + 0.05*w9);      // its white outer coat and the skin over it
    float bc = 1.0-exp(-T/0.024); vec3 bed = mix(mix(h3s(0.565,0.215,0.165), h3s(0.735,0.395,0.275), 0.85*smoothstep(0.0,0.55,bc)), mix(h3s(0.865,0.610,0.340), h3s(0.925,0.760,0.460), smoothstep(0.006,0.085,T)), smoothstep(0.28,0.96,bc));
    float k = (1.0-smoothstep(-0.012, 0.040, hh + (w4-0.5)*0.030 + (w9-0.5)*0.014))*(1.0-0.94*uSee);      // through a glassy heart the vessels show without their bed of fat
    diffuseColor.rgb = mix(wall, bed*(0.80+0.20*w9), k*0.92)*(0.42+0.58*vAw.w); h3Fat = k*0.8;
    #ifdef R3D_NZ
    h3W = (texture(r3dNz,vOP*0.0719+0.13).yzw-0.5)*0.26 + (texture(r3dNz,vOP*0.1637+0.41).yzw-0.5)*0.22 + (texture(r3dNz,vOP*0.41+0.77).yzw-0.5)*0.16*fk;
    #endif
    roughMod = 0.95; }
`;
export const VESSEL = art => VES(COAT[+art], art ? '0.10' : '0.07') + '  #define R3D_SOFT h3Fat\n';

// The inside of the chambers, after photographs of opened hearts: brown red muscle whose ridges and clefts glisten in small points, under a thin lining that is clear over the
// ridges and milky where the wall is smooth and on the tips of the papillary muscles; the left atrium pale, the right one in between. wants: vOP, px, fk, w1, w4, n6, eC (weights of the
// four chambers), eF (how milky, 0..1), eR (1 = root of the aorta), eA (light). Gives ec color, eh relief in cm at three points, eW for the wet lining
export const ENDO = `
  vec3 ec, eh = vec3(0.0), eW = vec3(0.0); {
    float n14 = mix(0.5, vn(vOP*14.0), fk), at = clamp(eC.x+eC.z, 0.0, 1.0), fi = 1.0-smoothstep(0.008,0.03,px), fr = 1.0-abs(dot(normalize(vNormal), normalize(vViewPosition)));
    vec3 e1 = dFdx(vOP), e2 = dFdy(vOP), q = vOP + 0.16*(vec3(w1,w4,n6)-0.5), s1 = h3St(q, e1, e2, 7.0), s2 = mix(vec3(0.5), h3St(q+3.1, e1, e2, 18.0), fk), s3 = mix(vec3(0.5), h3St(q+7.7, e1, e2, 41.0), fi);
    float g = 0.36*w4 + 0.16*n6 + 0.28*s1.x + 0.20*s2.x;
    vec3 m = mix(h3s(0.400,0.160,0.120), h3s(0.640,0.335,0.255), smoothstep(0.24,0.76,g)) * mix(vec3(0.90,0.84,0.93), vec3(1.08,1.08,1.02), vn(vOP*0.7+9.0)) * (0.90 + 0.20*s3.x);
    // the lining over it: a thin whitish veil, more of it where one looks along the surface
    m = mix(m, h3s(0.720,0.570,0.535), 0.07 + 0.16*smoothstep(0.35,0.80,w1)*(0.5+0.5*s1.x) + 0.26*fr*fr);
    vec3 ra = mix(h3s(0.455,0.215,0.185), h3s(0.660,0.420,0.360), 0.40*w1+0.30*w4+0.30*s1.x), la = mix(h3s(0.640,0.430,0.390), h3s(0.785,0.625,0.555), 0.45*w1+0.35*w4+0.20*s1.x); la = mix(la, h3s(0.58,0.34,0.36), 0.35*smoothstep(0.55,0.85,vn(vOP*0.9+2.0)));
    ec = m*(eC.y+eC.w) + mix(ra, h3s(0.760,0.610,0.570), 0.08+0.24*fr*fr)*eC.x + la*eC.z;
    vec3 film = mix(h3s(0.700,0.570,0.545), h3s(0.850,0.775,0.715), 0.4*w4+0.3*n14+0.3*s1.x); ec = mix(ec, film, clamp(eF*(0.70+0.35*w4+0.30*s1.x), 0.0, 0.92));
    ec = mix(ec, mix(h3s(0.800,0.570,0.450), h3s(0.880,0.715,0.590), 0.5*w1+0.5*w4), eR);
    ec *= mix(vec3(0.19,0.080,0.070), vec3(1.0), clamp(eA*1.08, 0.0, 1.0));
    float hh = 1.0-max(max(eR, at*0.6), eF*0.7); eh = (s1*0.50 + s2*0.34 + s3*0.16)*0.024*hh;
    #ifdef R3D_NZ
    { vec3 u1 = vOP*0.1637+0.41, u2 = vOP*0.41+0.77, u3 = vOP*0.93+0.21; eW = (texture(r3dNz,u1).yzw-0.5)*0.42 + (texture(r3dNz,u2).yzw-0.5)*(0.30+0.22*hh)*fk + (texture(r3dNz,u3).yzw-0.5)*0.34*hh*fi; }
    #endif
  }
`;

// Papillary muscles and the muscle ridges: vAw.x how milky (toward the tips), vAw.z 1 = a comb muscle of the right atrium
export const RIDGE = `
  { vec3 pa = dFdx(vOP), pb = dFdy(vOP); float px = length(abs(pa)+abs(pb)), fk = 1.0-smoothstep(0.02,0.07,px), w1 = vn(vOP*1.1), w4 = vn(vOP*4.0), n6 = vn(vOP*6.0), eF = smoothstep(0.05,0.95,vAw.x)*0.85, eR = 0.0, eA = vAw.w; vec4 eC = vec4(vAw.z,0.0,0.0,1.0-vAw.z);
${ENDO}
    diffuseColor.rgb = ec; bumpH = eh*1.5; bumpK = 1.0; roughMod = 0.95; h3W = eW;
    if(uInf.y+uInf.z+uInf.w > 0.0 && vAw.z < 0.5) diffuseColor.rgb = infarct(diffuseColor.rgb, vOP, uInf, vn(vOP*2.6)*0.65+vn(vOP*7.0)*0.35, vn(vOP*18.0)); }
  #define R3D_SOFT 0.8
`;

// Leaflets and tendon cords: vAw.x way from the ring to the free edge (1 = a cord), vAw.z the rough zone where the leaflets touch. Thin where it is clear, so it takes on the red of what lies behind
export const VALVE = `
  { vec3 pa = dFdx(vOP), pb = dFdy(vOP); float px = length(abs(pa)+abs(pb)), fk = 1.0-smoothstep(0.02,0.07,px), v = vAw.x/0.9, co = step(1.05, v), w1 = vn(vOP*1.6+3.0), w4 = vn(vOP*5.0), n14 = mix(0.5, vn(vOP*15.0), fk), n30 = mix(0.5, vn(vOP*31.0), 1.0-smoothstep(0.008,0.03,px));
    float th = clamp(0.34 + 0.65*vAw.z + 0.45*(1.0-smoothstep(0.0,0.22,v)) + 0.62*(w1-0.5) + 0.42*(w4-0.5), 0.0, 1.0);
    vec3 c = mix(h3s(0.770,0.575,0.530), h3s(0.885,0.795,0.715), th); c = mix(c, h3s(0.880,0.755,0.600), 0.30*smoothstep(0.50,0.85,vn(vOP*2.3+8.0))); c *= 0.93+0.14*n14;
    vec3 k = mix(h3s(0.780,0.700,0.660), h3s(0.905,0.830,0.730), smoothstep(0.1,0.7,vAw.z))*(0.90+0.16*w4);
    diffuseColor.rgb = mix(c, k, co)*(0.35+0.65*vAw.w); float r = (0.55*n14 + 0.45*n30)*(0.004 + 0.010*vAw.z)*(1.0-co); bumpH = vec3(r); bumpK = 1.0; roughMod = 0.95;
    #ifdef R3D_NZ
    h3W = (texture(r3dNz,vOP*0.1637+0.41).yzw-0.5)*0.40 + (texture(r3dNz,vOP*0.41+0.77).yzw-0.5)*0.34*fk + (texture(r3dNz,vOP*0.93+0.21).yzw-0.5)*0.26*(1.0-smoothstep(0.008,0.03,px));
    #endif
  }
  #define R3D_SOFT 0.94
`;

// The great vessels where they leave the heart: the same skin and fat run up on them and thin out. vAw.x marks the cut edge of the wall (0.5) and the inside of an open end (1)
const TUBE = {aorta:['h3s(0.845,0.665,0.565)', 'h3s(0.905,0.775,0.680)', 'h3s(0.890,0.760,0.660)', 'h3s(0.80,0.56,0.47)'], pa:['h3s(0.765,0.575,0.560)', 'h3s(0.850,0.700,0.650)', 'h3s(0.850,0.700,0.625)', 'h3s(0.755,0.550,0.525)'],
  cava:['h3s(0.375,0.285,0.420)', 'h3s(0.505,0.400,0.510)', 'h3s(0.700,0.520,0.550)', 'h3s(0.40,0.20,0.27)'], pv:['h3s(0.600,0.330,0.330)', 'h3s(0.715,0.475,0.455)', 'h3s(0.780,0.580,0.550)', 'h3s(0.55,0.27,0.27)']};
export const GREAT = cat => { const [a, b, edge, ins] = TUBE[cat]; return `
      float fat = vAw.y*0.2; vec3 pa = dFdx(vOP), pb = dFdy(vOP); float px = length(abs(pa)+abs(pb)), fk = 1.0-smoothstep(0.02,0.07,px), w1 = vn(vOP*1.1), w4 = vn(vOP*4.0), n6 = vn(vOP*6.0); vec4 cw = vec4(0.0);
      #define H3_WALL mix(${a}, ${b}, 0.62*vn(vOP*0.8+4.0)+0.38*w4)
${OUTSIDE}
      { float cutE = step(0.25, vAw.x), ins = step(0.75, vAw.x); float li = uTrim.w > 0.0 ? 0.35+0.65*vAw.z : vAw.w; vec3 lin = mix(h3s(0.115,0.020,0.025), ${ins}*(0.86+0.20*w1+0.10*w4), li)*(0.25+0.75*li); if(!gl_FrontFacing) { cutE = 1.0; ins = 0.0; } oc = mix(oc, ${edge}*(0.86+0.22*w4), cutE); oc = mix(oc, lin, ins); oh *= 1.0-cutE; h3Fat = max(h3Fat*(1.0-cutE), 0.45*cutE); h3In = ins; }
      diffuseColor.rgb = oc; bumpH = oh; bumpK = 1.0; roughMod = mix(1.05, 0.9, h3Fat);
      #define R3D_SOFT max(0.30, max(h3Fat, 0.93*h3In))
      #define R3D_BARE h3In > 0.5
`; };

// The muscle fibers of the outside wind around the heart as a left-handed spiral and meet in a whorl at the tip. real3d.js lays its picture along them (wants hax, hr, he, h2, hx, hy, hs, hrr, lu, ld, ls2)
export const LAID = '#define R3D_LAID r3p = vec3(lu, 0.0); r3dx = vec3(0.6366*(ld.x+ld.z*ls2.x), ls2.x*0.1924, 0.0); r3dy = vec3(0.6366*(ld.y+ld.z*ls2.y), ls2.y*0.1924, 0.0); r3dLe = log2(hrr*0.2267); { vec3 n = normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))), a = mat3(viewMatrix)*(hr/hs*0.866 - cross(hax,hr)/hrr*0.5); if(dot(n,vViewPosition)<0.0) n = -n; a = normalize(a - n*dot(a,n)); r3dTa = a; r3dTb = n; r3dTt = cross(a,n)*(gl_FrontFacing ? 1.0 : -1.0); }';

// The fine vessels are lines in space. Seen from the middle of the heart each is a narrow band; six pictures around that point hold them all.
export async function net(THREE, renderer, base, size) {
  if (U.h3Net.value || !renderer.capabilities.isWebGL2) return U.h3Net.value;
  const b = await fetch(new URL('fine/heartnet.bin?v=2', base || import.meta.url)).then(r => { if (!r.ok) throw Error('heart net ' + r.status); return r.arrayBuffer(); });
  let [nc, np] = new Uint32Array(b, 0, 2); const head = new Uint8Array(b, 8, nc * 2), D = new Int16Array(b.slice(8 + nc * 2, 8 + nc * 2 + np * 6)), bytes = new Uint8Array(b, 8 + nc * 2 + np * 6, np); let R = bytes, P = new Float32Array(np * 3);
  for (let k = 0; k < 3; k++) { let s = 0; for (let i = 0; i < np; i++) { s = (s + D[k * np + i]) << 16 >> 16; P[3 * i + k] = s / 32767 * 8; } }
  // the points lie 1.3 mm apart: two more between them, on a smooth curve
  const K = 3, H2 = [], P2 = [], R2 = []; for (let c = 0, q = 0; c < nc; c++) { const n = head[2 * c]; for (let i = 0; i < n; i++) for (let u = 0; u < (i < n - 1 ? K : 1); u++) { const t = u / K, a = q + Math.max(0, i - 1), b = q + i, d = q + Math.min(n - 1, i + 1), e = q + Math.min(n - 1, i + 2);
    for (let k = 0; k < 3; k++) { const A = P[3 * a + k], B = P[3 * b + k], D_ = P[3 * d + k], E_ = P[3 * e + k]; P2.push(B + 0.5 * t * (D_ - A + t * (2 * A - 5 * B + 4 * D_ - E_ + t * (3 * (B - D_) + E_ - A)))); } const w_ = Math.min(1, (Math.min(i + t, n - 1 - i - t) + 0.35) / Math.min(5, n * 0.3)); R2.push((R[b] + (R[d] - R[b]) * t) * (0.25 + 0.75 * Math.pow(w_, 0.7))); } H2.push((n - 1) * K + 1); q += n; }
  P = P2; R = R2; np = R2.length;
  const pos = new Float32Array(np * 6), at = new Float32Array(np * 6), idx = [], C = new THREE.Vector3(...CENTER), t = new THREE.Vector3(), v = new THREE.Vector3(), s = new THREE.Vector3(), SOFT = 0.012; let q = 0;
  for (let c = 0; c < nc; c++) { const n = H2[c], kind = head[2 * c + 1];
    for (let i = 0; i < n; i++) { const j = q + i, a = q + Math.max(0, i - 1), e = q + Math.min(n - 1, i + 1), r = R[j] / 2000; t.set(P[3 * e] - P[3 * a], P[3 * e + 1] - P[3 * a + 1], P[3 * e + 2] - P[3 * a + 2]); v.set(P[3 * j], P[3 * j + 1], P[3 * j + 2]); s.copy(v).sub(C).cross(t).normalize();
      for (let u = 0; u < 2; u++) { const w = (u ? 1 : -1) * (r + SOFT), o = (j * 2 + u) * 3; pos[o] = v.x + s.x * w; pos[o + 1] = v.y + s.y * w; pos[o + 2] = v.z + s.z * w; at[o] = w; at[o + 1] = r; at[o + 2] = kind; }
      if (i) idx.push(j * 2 - 2, j * 2 - 1, j * 2, j * 2 - 1, j * 2 + 1, j * 2); }
    q += n; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('at', new THREE.BufferAttribute(at, 3)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({side:THREE.DoubleSide, depthTest:false, depthWrite:false, blending:THREE.CustomBlending, blendEquation:THREE.MaxEquation, blendSrc:THREE.OneFactor, blendDst:THREE.OneFactor, transparent:true,
    vertexShader:'attribute vec3 at; varying vec3 vA; void main(){ vA = at; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:'varying vec3 vA; void main(){ float c = 1.0-smoothstep(vA.y*0.72, vA.y+0.006, abs(vA.x)); gl_FragColor = vec4(vA.z > 0.5 ? c : 0.0, vA.z > 0.5 ? 0.0 : c, 0.0, 1.0); }'});
  const mesh = new THREE.Mesh(g, m), scene = new THREE.Scene(); mesh.frustumCulled = false; mesh.name = 'device overlay'; scene.add(mesh);
  const rt = new THREE.WebGLCubeRenderTarget(size || (matchMedia('(pointer:coarse)').matches ? 768 : 1024), {generateMipmaps:true, minFilter:THREE.LinearMipmapLinearFilter, magFilter:THREE.LinearFilter, depthBuffer:false, stencilBuffer:false}), cam = new THREE.CubeCamera(0.2, 40, rt); cam.position.copy(C); scene.add(cam); cam.updateMatrixWorld();
  const draw = () => { const was = renderer.getClearColor(new THREE.Color()), wa = renderer.getClearAlpha(), au = renderer.autoClear; renderer.setClearColor(0x000000, 1); renderer.autoClear = true; cam.update(renderer, scene); renderer.setClearColor(was, wa); renderer.autoClear = au; };
  draw(); renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(draw, 50));
  rt.texture.anisotropy = 4; U.h3Net.value = rt.texture; U.h3C.value.set(...CENTER, 1); return rt.texture;
}
export const start = THREE => { if (!U.h3C.value) U.h3C.value = new THREE.Vector4(...CENTER, 0); return U; };      // 0: not drawn yet

// ---- a borrowed heart ----
// The vessels, lungs, hormones and digestive simulators show the same heart: a light copy of its wall and its coronary vessels lies in their own models, the detailed one comes
// from fine/heart01.bin or heart02.bin when one looks closer (fine3d.js). tools/heart/borrow.mjs makes all of them and explains the 8 bytes of every point.
//   dress(THREE, geometry, A, a)   puts them on the geometry: A holds a bytes for every point, the last 8 are these
//   wear(sh, o)                    the look, called in onBeforeCompile of the simulator's own material. o.at: where the zero of the heart simulator lies in this one; o.beat: shader
//                                  text for how far the ventricles are squeezed (0..1); o.move: what the simulator does to a place (text with P for the place); o.loss: the
//                                  geometry carries how much of its blood supply every point has lost (attribute loss, 0..1)
//                                  o.cut: true where a cut can take away the near side of the heart (see SUNK)
//   ready(THREE, renderer)         noise and the net of fine vessels; false on slow devices, which get the plain colors
//   near(point, meshes, r)         the coronary vessel next to a tapped place
//   CUT                            heartCut(P), the color of the cut wall for simulators that paint cut faces themselves
export function dress(THREE, g, A, a) {
  const n = g.attributes.position.count, B = new Uint8Array(n * 4), C = new Uint8Array(n * 4), N = g.attributes.normal.array;
  for (let i = 0; i < n; i++) { const o = i * a + a - 8; for (let k = 0; k < 4; k++) { B[i * 4 + k] = A[o + k]; if (!A[o]) C[i * 4 + k] = A[o + 4 + k]; } if (!A[o]) continue;
    let x = (A[o + 4] - 128) / 127, y = (A[o + 5] - 128) / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
  g.setAttribute('hb', new THREE.BufferAttribute(B, 4, true)); g.setAttribute('hc', new THREE.BufferAttribute(C, 4, true)); return g;
}
// a valve that comes with the heart: only its light is known
export const leaflet = (light, n) => { const A = new Uint8Array(n * 8); for (let i = 0; i < n; i++) { A[i * 8] = 38; A[i * 8 + 3] = light[i]; } return A; };
// A finger is wider than a coronary vessel: a tap on the wall less than r cm beside one means the vessel
export function near(point, meshes, r) {
  let best = r * r, hit = null;
  for (const m of meshes) { const g = m.geometry, p = m.worldToLocal(point.clone()), a = g.attributes.position.array; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.distanceToPoint(p) > r) continue;
    for (let i = 0; i < a.length; i += 3) { const x = a[i] - p.x, y = a[i + 1] - p.y, z = a[i + 2] - p.z, d = x * x + y * y + z * z; if (d < best) { best = d; hit = m; } } }
  return hit;
}
// how far the ventricles are squeezed at a moment of the beat (0..1): they tighten within a third of a second and let go faster; at a high rate the rest between two beats gets short, not the squeeze
export function pulse(ph, hr = 72) { const T = 60 / Math.max(20, hr), t = ph * T, a = Math.min(0.30, T * 0.42), b = Math.min(0.16, T * 0.25); return t < a ? Math.sin(t / a * Math.PI / 2) ** 2 : t < a + b ? Math.cos((t - a) / b * Math.PI / 2) ** 2 : 0; }
// kinds (0, 1, 2 ...) at the points of a shape become soft shares: the borders between them run out over a few rows of triangles
export function shares(kind, I, k, rounds = 6) {
  const n = kind.length; let a = new Float32Array(n * k); const c = new Float32Array(n); for (let i = 0; i < n; i++) a[i * k + kind[i]] = 1; for (let i = 0; i < I.length; i++) c[I[i]]++;
  for (let r = 0; r < rounds; r++) { const b = new Float32Array(n * k); for (let t = 0; t < I.length; t += 3) for (let q = 0; q < k; q++) { const x = I[t] * k + q, y = I[t + 1] * k + q, z = I[t + 2] * k + q, m = a[x] + a[y] + a[z]; b[x] += m; b[y] += m; b[z] += m; } for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) b[i * k + q] /= 3 * (c[i] || 1); a = b; }
  return a;
}
// the cut wall for simulators that paint cut faces themselves (color in screen values; P: place in the heart simulator; wants their fbm and vn). The bundles of muscle run around the long axis: rings in a cut across it, grains in a cut along it
export const CUT = `vec3 heartCut(vec3 P){
  vec3 tip=vec3(4.741,-4.308,3.527), ax=normalize(vec3(0.228,-1.060,-0.138)-tip), r=P-tip; float h=dot(r,ax); vec3 w=r-ax*h, e=normalize(cross(ax,vec3(0.0,0.0,1.0))); float R=length(w), a=atan(dot(w,cross(ax,e)),dot(w,e));
  vec3 s=vec3(cos(a),sin(a),0.0)*2.2; float turn=fbm(P*0.9)*3.0, f=fbm(vec3(s.xy*2.0,0.0)+vec3(0.0,0.0,R*11.0+turn)+vec3(h*9.0,0.0,h*4.0)), g=vn(vec3(s.xy*5.0,R*26.0+turn*2.0)+h*17.0), px=length(fwidth(P));
  vec3 c=mix(vec3(0.43,0.125,0.105),vec3(0.62,0.25,0.195),smoothstep(0.28,0.72,f)); c=mix(c,vec3(0.70,0.42,0.34),0.5*smoothstep(0.66,0.80,g)*(1.0-smoothstep(0.02,0.07,px))); return c*(0.90+0.2*vn(P*2.1)); }`;
let NOISE = null;
export function ready(THREE, renderer) {                 // the net waits until the page has settled: from far away it cannot be seen anyway
  start(THREE); if (!NOISE) NOISE = window.Real3D && window.Real3D.noise ? window.Real3D.noise(THREE, renderer) : null;
  if (NOISE) setTimeout(() => net(THREE, renderer, null, matchMedia('(pointer:coarse)').matches ? 512 : 768).catch(e => console.warn('heart net', e)), 4000); return !!NOISE;
}
const HELP = `
#define vOP h3P
#define vn h3vn
#define rnd3 h3rnd
#define lobes h3lob
#define uSee 0.0
#define roughMod h3R
#ifdef R3D_NZ
float vn(vec3 p){ vec3 i=floor(p), f=p-i; return texture(r3dNz,(i+f*f*(3.0-2.0*f)+0.5)*0.03125).x; }
vec3 rnd3(vec3 c){ return texelFetch(r3dNz,ivec3(c)&31,0).yzw; }
vec2 lobes(vec3 p, out vec3 g){ vec3 i=floor(p-0.5), f=p-i; float e=0.0, id=0.0; g=vec3(0.0);
  for(int a=0;a<8;a++){ vec3 o=vec3(float(a&1), float((a>>1)&1), float((a>>2)&1)), h=rnd3(i+o), r=o+0.5+(h-0.5)*0.8-f; float l=length(r)+1e-4, w=exp(-13.0*l); e+=w; id+=h.x*w; g-=w*r/l; }
  g/=e; return vec2(-log(e)/13.0, id/e); }
#else
// no noise picture (the realism module is off or the graphics died, real3d.js "safe"): the same three helpers from a hash, so every shader still compiles (2026-12-31)
float h3hF(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=p-i; f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h3hF(i),h3hF(i+vec3(1,0,0)),f.x),mix(h3hF(i+vec3(0,1,0)),h3hF(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3hF(i+vec3(0,0,1)),h3hF(i+vec3(1,0,1)),f.x),mix(h3hF(i+vec3(0,1,1)),h3hF(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 rnd3(vec3 c){ return vec3(h3hF(c), h3hF(c+11.3), h3hF(c+27.7)); }
vec2 lobes(vec3 p, out vec3 g){ vec3 i=floor(p-0.5), f=p-i; float e=0.0, id=0.0; g=vec3(0.0);
  for(int a=0;a<8;a++){ vec3 o=vec3(float(a&1), float((a>>1)&1), float((a>>2)&1)), h=rnd3(i+o), r=o+0.5+(h-0.5)*0.8-f; float l=length(r)+1e-4, w=exp(-13.0*l); e+=w; id+=h.x*w; g-=w*r/l; }
  g/=e; return vec2(-log(e)/13.0, id/e); }
#endif
vec3 h3Bump(vec3 n, vec3 h, vec3 vp){ vec3 dpx=dFdx(-vp), dpy=dFdy(-vp); float dhx=h.y-h.x, dhy=h.z-h.x; vec3 r1=cross(dpy,n), r2=cross(n,dpx); float det=dot(dpx,r1); vec3 g=sign(det)*(dhx*r1+dhy*r2); return normalize(abs(det)*n - g); }
`;
const LV = {avc:'vec3(0.228,-1.060,-0.138)', avn:'vec3(-0.371,0.500,-0.782)', apex:'vec3(4.741,-4.308,3.527)'};
// the squeeze of the ventricles: the wall comes in, the tip twists against the base, and the floor of the atria is pulled toward the tip
const BEAT = `
vec3 h3Beat(vec3 p, float v){ if(v < 0.001) return p; vec3 avc=${LV.avc}, apex=${LV.apex}, ax=normalize(avc-apex), r=p-apex, q=p; float s=dot(p-avc,${LV.avn}), fade=1.0-smoothstep(4.0,7.5,length(p-avc)), wV=(1.0-smoothstep(-0.6,0.8,s))*fade, h=dot(r,ax); vec3 rad=r-ax*h;
  float hn=clamp(h/length(avc-apex),0.0,1.0), th=v*wV*(0.16*(1.0-hn)-0.06*hn); vec3 rt=rad*cos(th)+cross(ax,rad)*sin(th); q += rt-rad; q -= v*wV*(rt*0.15 + ax*h*0.05); return q - ax*v*0.32*smoothstep(-0.6,0.9,s)*fade*(1.0-smoothstep(2.5,5.0,s)); }
`;
// Vessels on the far side of the heart are sunk into its wall. Where a cut takes the near side away one would look at them right through the cut wall: they step back along the line of sight, behind the wall
const SUNK = ` if(hb.x > 0.25){ vec3 a = ${LV.avc}-${LV.apex}, u = h3P-${LV.apex}; u -= a*clamp(dot(u,a)/dot(a,a), 0.25, 0.85); transformed += normalize(transformed-cameraPosition+modelMatrix[3].xyz)*0.8*smoothstep(-0.05, -0.35, dot(normalize((modelViewMatrix*vec4(u,0.0)).xyz), -normalize((modelViewMatrix*vec4(transformed,1.0)).xyz))); }`;
export function wear(sh, o) {
  Object.assign(sh.uniforms, U); if (NOISE) sh.uniforms.r3dNz = NOISE; const at = `vec3(${o.at.map(x => (+x).toFixed(4)).join(',')})`, P = o.beat ? `(h3Beat(position-${at}, ${o.beat})+${at})` : 'position';
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 hb, hc; varying vec4 vHb, vHc; varying vec3 h3P;' + (o.loss ? ' attribute float loss; varying float vLoss;' : '')).replace('void main() {', (o.beat ? BEAT : '') + 'void main() {')
    .replace('#include <begin_vertex>', `#include <begin_vertex>\n h3P = position-${at}; vHb = hb; vHc = hc;${o.loss ? ' vLoss = loss;' : ''} vec3 h3Q = ${P}; ${o.move ? o.move.replace(/\bP\b/g, 'h3Q') : 'transformed = h3Q;'}${o.cut ? SUNK : ''}`);
  const body = `#include <color_fragment>
    vec3 h3H = vec3(0.0), hax = normalize(${LV.avc}-${LV.apex}), hr = vOP-${LV.apex}, he = normalize(cross(hax, vec3(0.0,0.0,1.0))), h2 = cross(hax, he), pa = dFdx(vOP), pb = dFdy(vOP); float h3R = 1.0, h3So = 0.34, h3Li = 0.0, px = length(abs(pa)+abs(pb)), fk = 1.0-smoothstep(0.02,0.07,px);
    float hx = dot(hr,he), hy = dot(hr,h2), hs = max(length(hr), 0.05), hrr = max(length(vec2(hx,hy)), 0.05);      // the course of the muscle fibers, see heart/core.js
#ifdef R3D_NZ
    if(vHb.x > 0.25){ vec4 vAw = vHb; float ao = vHb.w;
${VES(`(vHb.x > 0.75 ? ${COAT[1]} : ${COAT[0]})`, '0.08')}
      h3So = max(h3Fat, 0.7); }
    else if(vHb.x > 0.1){ diffuseColor.rgb = mix(h3s(0.700,0.480,0.440), h3s(0.830,0.700,0.610), 0.75*vn(vOP*3.0)+0.2*vn(vOP*11.0))*(0.30+0.65*vHb.w); h3So = 0.8; h3Li = 1.0; }
    else { float ao = vHb.w, w1 = vn(vOP*1.1), w4 = vn(vOP*4.0), n6 = vn(vOP*6.0), fat = vHb.y*0.2; vec4 cw = vHc/(vHc.x+vHc.y+vHc.z+vHc.w+1e-4); h3Li = gl_FrontFacing ? smoothstep(0.35, 0.65, vHb.z) : 1.0;
      if(h3Li < 0.99){
${OUTSIDE}
        diffuseColor.rgb = oc; h3H = oh; h3R = mix(1.05, 0.9, h3Fat); h3So = max(mix(0.34, 1.0, h3Fat), h3Li*0.75); }
      if(h3Li > 0.01){ vec4 eC = cw; float eF = 0.12, eR = 0.0, eA = ao;
${ENDO}
        diffuseColor.rgb = mix(diffuseColor.rgb, ec, h3Li); h3H = mix(h3H, eh, h3Li); h3R = mix(h3R, 0.95, h3Li); h3W = mix(h3W, eW, h3Li); }
    }
#else
    { float ao = vHb.w, T = vHb.y*0.2, cov = 1.0-exp(-max(T-0.004, 0.0)/0.024); vec4 cw = vHc/(vHc.x+vHc.y+vHc.z+vHc.w+1e-4);
      vec3 mus = h3s(0.555,0.205,0.160)*cw.w + h3s(0.600,0.250,0.185)*cw.y + h3s(0.445,0.185,0.200)*cw.x + h3s(0.560,0.290,0.265)*cw.z, fc = mix(h3s(0.865,0.610,0.340), h3s(0.925,0.760,0.460), smoothstep(0.006,0.085,T));
      vec3 c = mix(mix(mus, h3s(0.735,0.395,0.275), 0.85*smoothstep(0.0,0.55,cov)), fc, smoothstep(0.28,0.96,cov)); if(vHb.z > 0.5 && vHb.x < 0.25) c = mus;
      if(vHb.x > 0.25){ float k = 1.0-smoothstep(-0.012,0.040,vHb.z*0.4-0.1); vec3 bed = mix(h3s(0.735,0.395,0.275), fc, smoothstep(0.28,0.96,cov)); c = mix(vHb.x > 0.75 ? h3s(0.70,0.26,0.21) : h3s(0.33,0.19,0.30), bed, k*0.9); }
      diffuseColor.rgb = c*(0.40+0.60*ao); }
#endif${o.loss ? `
    if(vLoss > 0.02 && vHb.x < 0.25){   // muscle without blood: pale and mottled in the middle, dusky toward the healthy part, no straight border (as in the heart simulator)
      #ifdef R3D_NZ
      float mo = vn(vOP*2.6)*0.65+vn(vOP*7.0)*0.35, fi = vn(vOP*18.0);
      #else
      float mo = 0.5, fi = 0.5;
      #endif
      float x = vLoss + (mo-0.5)*0.40 + 0.13*sin(vOP.x*2.1+vOP.y*1.4+1.3*sin(vOP.z*2.3+vOP.y)), co = smoothstep(0.5,0.78,x), ed = smoothstep(0.3,0.5,x)*(1.0-co);
      vec3 pale = mix(vec3(0.36,0.17,0.15), vec3(0.22,0.075,0.095), smoothstep(0.35,0.8,mo))*(0.8+0.4*fi), c = mix(diffuseColor.rgb, vec3(0.13,0.018,0.028), ed*0.7); diffuseColor.rgb = mix(mix(c, pale, co*0.9), diffuseColor.rgb, h3Fat*0.8); }` : ''}
#ifdef R3D_TONE
    vec2 lu = vec2(0.6366*(atan(hy,hx) + 0.577*log(sinh(hs*0.25))), hs*0.1924);
    vec3 ld = vec3((hx*dot(pa,h2)-hy*dot(pa,he))/(hrr*hrr), (hx*dot(pb,h2)-hy*dot(pb,he))/(hrr*hrr), 0.14425/tanh(hs*0.25)); vec2 ls2 = vec2(dot(pa,hr), dot(pb,hr))/hs;
    ${LAID}
    #define R3D_SOFT h3So
    #define R3D_BARE h3Li > 0.95
#endif`;
  const HEAD = NOISE && !/define R3D_NZ/.test(sh.fragmentShader) ? '#define R3D_NZ 1\nuniform highp sampler3D r3dNz;\n' : '';
  sh.fragmentShader = HEAD + sh.fragmentShader.replace('#include <color_fragment>', body).replace('void main() {', 'varying vec4 vHb, vHc; varying vec3 h3P;' + (o.loss ? ' varying float vLoss;' : '') + HELP + PARS + 'void main() {')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor*h3R, 0.05, 1.0);')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n#ifdef R3D_NZ\n if(px < 0.12) normal = h3Bump(normal, h3H, vViewPosition);\n#endif');
}
