// A long bone opened lengthwise toward the eye, so that a nail, a stem or screws are seen lying inside it, and the callus that grows around a break.
// The opened half always faces the camera: the front of the bone is left out in the shader of the bone (uCut in core.js) and this module draws the
// cut face (hard bone at both sides, marrow between them) and moves it along with every turn of the view (S.pre in core.js).
import {THREE, S, get, boneMat, BONECAP} from './core.js?v=1223';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const NA = 40, NS = 72;

/** What a disease looks like on a cut face. a = middle (xyz) and how far it has grown (w, 0 to 1), b = half sizes along x, y, z and the kind (w); a crack runs from a to b. Every bone has its own list.
    1 dead bone with a red rim, 2 cyst, 3 dense bone, 4 tumor, 5 pus, 6 swollen marrow, 7 gritty fibrous tissue, 8 a small core in a thick hard shell, 9 a crack */
export const KIND = {dead:1, cyst:2, dense:3, tumor:4, pus:5, marrow:6, fibrous:7, core:8, crack:9};
const spotU = p => p._spots ||= {a:Array.from({length:5}, () => new THREE.Vector4()), b:Array.from({length:5}, () => new THREE.Vector4())}, spotted = new Set();
/** list: [{p: bone, k: kind, a, b}], k: how far they have grown */
export function setSpots(list, k) { for (const s of list || []) spotted.add(s.p); for (const p of spotted) { const u = spotU(p), L = (list || []).filter(s => s.p === p); u.a.forEach((v, i) => { const s = L[i]; if (!s) { u.b[i].w = 0; return; } v.set(s.a.x, s.a.y, s.a.z, k); u.b[i].set(s.b.x, s.b.y, s.b.z, KIND[s.k] || 0); }); } }
const SPOT = `
uniform vec4 uSpA[5]; uniform vec4 uSpB[5];
float spN(vec3 p) { return sin(p.x * 5.1 + 1.3 * sin(p.y * 4.3)) * sin(p.y * 4.7 + 1.1 * sin(p.z * 5.3)) + 0.6 * sin(p.z * 4.9 + 1.7 * sin(p.x * 3.7)) * sin(p.x * 2.3 - p.y * 3.1); }
vec3 spots(vec3 c, vec3 p, float inner) {   // inner: 1 in the marrow, 0 in the hard outer bone
  for (int i = 0; i < 5; i++) {
    float k = uSpB[i].w, g = uSpA[i].w; if (k < 0.5 || g < 0.02) continue;
    if (k > 8.5) { vec3 e = uSpB[i].xyz - uSpA[i].xyz, q = p + 0.05 * vec3(sin(p.y * 9.0), sin(p.x * 8.0 + 1.0), 0.0) - uSpA[i].xyz; float t = clamp(dot(q, e) / dot(e, e), 0.0, g), d = length(q - e * t); c = mix(c, vec3(0.92, 0.84, 0.68), 0.85 * (1.0 - smoothstep(0.12, 0.2, d))); c = mix(c, vec3(0.04, 0.0, 0.0), 1.0 - smoothstep(0.045, 0.085, d)); continue; }
    float d = length((p - uSpA[i].xyz) / max(uSpB[i].xyz * (0.25 + 0.75 * g), vec3(1e-3))) + 0.09 * spN(p * 1.3), in1 = 1.0 - smoothstep(0.94, 1.0, d), n = spN(p * 2.3); vec3 o = c;
    if (k < 1.5) { o = mix(o, vec3(0.30, 0.02, 0.02), 1.0 - smoothstep(1.06, 1.34, d)); o = mix(o, vec3(0.90, 0.84, 0.70), 1.0 - smoothstep(1.0, 1.05, d)); o = mix(o, vec3(0.52, 0.44, 0.24) * (0.9 + 0.12 * spN(p * 5.0)), 1.0 - smoothstep(0.86, 0.90, d)); }
    else if (k < 2.5) { o = mix(o, vec3(0.92, 0.86, 0.72), 1.0 - smoothstep(1.05, 1.3, d)); o = mix(o, vec3(0.20, 0.07, 0.06), 1.0 - smoothstep(0.82, 0.96, d)); }
    else if (k < 3.5) o = mix(o, vec3(0.92, 0.86, 0.73) * (0.97 + 0.04 * n), 0.9 * (1.0 - smoothstep(0.7, 1.05, d)));
    else if (k < 4.5) { float u = spN(p * 0.55 + vec3(0.4, 1.1, 0.2)) + 0.12 * n; o = mix(o, vec3(0.45, 0.05, 0.05), 1.0 - smoothstep(1.02, 1.2, d)); o = mix(o, mix(vec3(0.58, 0.38, 0.33) * (0.95 + 0.07 * n), u > 0.0 ? vec3(0.32, 0.03, 0.05) : vec3(0.64, 0.52, 0.27), 0.85 * smoothstep(0.28, 0.55, abs(u))), in1); }
    else if (k < 5.5) { o = mix(o, vec3(0.45, 0.04, 0.04), 1.0 - smoothstep(1.02, 1.5, d)); o = mix(o, vec3(0.72, 0.63, 0.24) * (0.92 + 0.10 * n), in1); }
    else if (k < 6.5) o = mix(o, vec3(0.40, 0.02, 0.04), 0.85 * inner * (1.0 - smoothstep(0.35, 1.0, d)));
    else if (k < 7.5) { o = mix(o, vec3(0.88, 0.80, 0.64), 1.0 - smoothstep(1.0, 1.06, d)); o = mix(o, vec3(0.47, 0.37, 0.31) * (0.92 + 0.13 * spN(p * 5.3 + 1.7 * n) + 0.08 * spN(p.zxy * 11.0)), in1 * inner); }
    else { o = mix(o, vec3(0.92, 0.86, 0.73), 1.0 - smoothstep(2.2, 2.6, d)); o = mix(o, vec3(0.50, 0.07, 0.07), in1); }
    c = mix(c, o, min(1.0, g * 1.4));
  }
  return c;
}
`;

/** The shape of a long bone: at NS + 1 places along it the middle and the radius in NA directions. Worked out once from the unbroken mesh. */
export function profile(p, fr) {
  if (p._prof) return p._prof;
  const g = p.origGeo || p.geo, a = g.userData.base || g.attributes.position.array, ix = g.index.array, ax = fr.ax;
  const u = V().crossVectors(ax, Math.abs(ax.z) < 0.9 ? V(0, 0, 1) : V(1, 0, 0)).normalize(), w = V().crossVectors(ax, u).normalize(), n = a.length / 3, H = new Float32Array(n), X = new Float32Array(n), Y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = a[i*3] - fr.c.x, y = a[i*3+1] - fr.c.y, z = a[i*3+2] - fr.c.z; H[i] = (x * ax.x + y * ax.y + z * ax.z - fr.lo) / fr.len; X[i] = x * u.x + y * u.y + z * u.z; Y[i] = x * w.x + y * w.y + z * w.z; }
  const rows = Array.from({length:NS + 1}, () => []);
  for (let t = 0; t < ix.length; t += 3) { const q = [ix[t], ix[t+1], ix[t+2]], lo = Math.min(H[q[0]], H[q[1]], H[q[2]]), hi = Math.max(H[q[0]], H[q[1]], H[q[2]]);
    for (let r = Math.max(0, Math.ceil(lo * NS)); r <= Math.min(NS, Math.floor(hi * NS)); r++) { const f = r / NS, pt = []; for (let j = 0; j < 3; j++) { const i = q[j], k = q[(j + 1) % 3]; if ((H[i] - f) * (H[k] - f) < 0) { const e = (f - H[i]) / (H[k] - H[i]); pt.push([X[i] + (X[k] - X[i]) * e, Y[i] + (Y[k] - Y[i]) * e]); } } if (pt.length === 2) rows[r].push(pt); } }
  const out = rows.map((L, r) => { let cx = 0, cy = 0, W = 0; for (const [p1, p2] of L) { const l = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); cx += (p1[0] + p2[0]) / 2 * l; cy += (p1[1] + p2[1]) / 2 * l; W += l; } return {f:r / NS, L, x:W ? cx / W : 0, y:W ? cy / W : 0, ok:L.length > 5}; });
  const ok = out.filter(o => o.ok); for (const o of out) if (!o.ok) { const m = ok.reduce((b, k) => Math.abs(k.f - o.f) < Math.abs(b.f - o.f) ? k : b, ok[0]); o.x = m.x; o.y = m.y; o.L = m.L; }
  for (let k = 0; k < 3; k++) { const c = out.map(o => [o.x, o.y]); for (let i = 1; i < NS; i++) { out[i].x = (c[i-1][0] + 2 * c[i][0] + c[i+1][0]) / 4; out[i].y = (c[i-1][1] + 2 * c[i][1] + c[i+1][1]) / 4; } }
  for (const o of out) { const r = new Float32Array(NA); for (const [p1, p2] of o.L) for (let k = 0; k <= 4; k++) { const x = p1[0] + (p2[0] - p1[0]) * k / 4 - o.x, y = p1[1] + (p2[1] - p1[1]) * k / 4 - o.y, j = Math.round((Math.atan2(y, x) / (2 * Math.PI) + 1) * NA) % NA; r[j] = Math.max(r[j], Math.hypot(x, y)); }
    for (let j = 0; j < NA; j++) if (!r[j]) { let a1 = 1, b1 = 1; while (!r[(j - a1 + NA) % NA] && a1 < NA) a1++; while (!r[(j + b1) % NA] && b1 < NA) b1++; r[j] = (r[(j - a1 + NA) % NA] * b1 + r[(j + b1) % NA] * a1) / (a1 + b1) || 0.5; }
    o.r = r; o.R = r.reduce((a, b) => a + b, 0) / NA; o.c = fr.c.clone().addScaledVector(ax, fr.lo + o.f * fr.len).addScaledVector(u, o.x).addScaledVector(w, o.y); delete o.L; }
  // how thick the hard outer bone is: a third of the radius in the shaft, a thin shell at the ends
  for (const o of out) o.hard = Math.max(0.1, o.R * (0.42 - 0.33 * sm(0.2, 0.42, Math.abs(o.f - 0.5))));
  const at = f => { const x = Math.min(NS, Math.max(0, f * NS)), i = Math.min(NS - 1, Math.floor(x)); return out[i].c.clone().lerp(out[i + 1].c, x - i); };
  return p._prof = {rows:out, u, w, ax, at, row:f => out[Math.round(Math.min(1, Math.max(0, f)) * NS)], canal:(f0, f1) => Math.min(...out.filter(o => o.f >= f0 && o.f <= f1).map(o => Math.min(...o.r) - o.hard * 0.9))};
}

/** Opens bone p between f0 and f1 (parts of its length). Returns {open(k), off()}: k 0 closed, 1 opened to its middle. lines: the breaks to draw on the cut face, {f: about where, in(x, y, z): true on the upper side}. */
export function cutBone(p, fr, f0, f1, {lines = [], hollow = 0.5} = {}) {
  const P = profile(p, fr), g = p.geo, a = g.userData.base || g.attributes.position.array, n = a.length / 3, C = new Float32Array(n * 4), SOFT = 0.045, ax = fr.ax, U = p.mat.userData;
  for (let i = 0; i < n; i++) { const f = Math.min(1, Math.max(0, ((a[i*3] - fr.c.x) * ax.x + (a[i*3+1] - fr.c.y) * ax.y + (a[i*3+2] - fr.c.z) * ax.z - fr.lo) / fr.len)), c = P.at(f); C[i*4] = c.x; C[i*4+1] = c.y; C[i*4+2] = c.z; C[i*4+3] = f; }
  g.setAttribute('aCut', new THREE.BufferAttribute(C, 4)); U.cutAx.value.copy(ax); U.cut.value.set(f0, f1, SOFT, 0); U.cutK.value = 0;
  // the cut face: rows along the bone, eleven points across (hard, hard | marrow x 7 | hard, hard)
  const fa = Math.max(0.002, f0 - SOFT), fb = Math.min(0.998, f1 + SOFT), NR = Math.max(12, Math.round((fb - fa) * NS * 1.4)), NC = 11, geo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * NC * 3), nor = new Float32Array(pos.length), cap = new Float32Array((NR + 1) * NC), idx = [];
  for (let r = 0; r <= NR; r++) for (let c = 0; c < NC; c++) cap[r * NC + c] = c < 2 || c > 8 ? 1 : 2;
  for (let r = 0; r < NR; r++) for (const c of [0, 2, 3, 4, 5, 6, 7, 9]) { const i = r * NC + c; idx.push(i, i + NC, i + 1, i + 1, i + NC, i + NC + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aCap', new THREE.BufferAttribute(cap, 1)); geo.setIndex(idx);
  const mat = boneMat(), bone0 = mat.onBeforeCompile; mat.onBeforeCompile = sh => { bone0(sh); Object.assign(sh.uniforms, {uSpA:{value:spotU(p).a}, uSpB:{value:spotU(p).b}}); sh.fragmentShader = SPOT + sh.fragmentShader.replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb = spots(diffuseColor.rgb, vBP, smoothstep(1.35, 1.65, vCap));\n#include <roughnessmap_fragment>'); }; mat.customProgramCacheKey = () => 'boneopen';
  const face = new THREE.Mesh(geo, mat); face.frustumCulled = false; face.userData = {layer:'bone', mat, label:'Cut through the bone: hard outer bone at the sides, marrow in the middle', pick:true, face:1};
  const NL = 30, lm = new THREE.MeshBasicMaterial({color:'#4a0b0b', side:THREE.DoubleSide}), {fxGroup} = get(), li = []; for (let i = 0; i < NL; i++) li.push(i*2, i*2+1, i*2+2, i*2+2, i*2+1, i*2+3);
  const cracks = lines.map(l => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NL + 1) * 6), 3)); g.setIndex(li); const m = new THREE.Mesh(g, lm); m.frustumCulled = false; m.userData = {layer:'bone', mat:lm, label:'The break', face:1}; m.l = l; fxGroup.add(m); return m; });
  fxGroup.add(face);
  const chord = (row, th, h, cut) => { let x0 = Infinity, x1 = -Infinity, pj, px; for (let j = 0; j <= NA; j++) { const an = j / NA * 2 * Math.PI - th, r = Math.max(0.12, row.r[j % NA] - cut), y = r * Math.cos(an), x = r * Math.sin(an); if (j && (pj - h) * (y - h) <= 0 && pj !== y) { const e = px + (x - px) * (h - pj) / (y - pj); x0 = Math.min(x0, e); x1 = Math.max(x1, e); } pj = y; px = x; } return x0 < x1 ? [x0, x1] : null; };
  let key = '';
  const pre = cam => {
    const k = U.cut.value.w > 0.5 ? U.cutK.value : 0; face.visible = k > 0.02 && !S.xray && !S.explode && p.mesh.visible; for (const c of cracks) c.visible = face.visible && c.has; if (!face.visible) return;
    const now = k + ',' + cam.position.toArray().map(x => x.toFixed(2)).join(); if (now === key) return; key = now;
    const e = V(), b = V(), q = V(), mid = {};
    for (let r = 0; r <= NR; r++) {
      const f = fa + (fb - fa) * r / NR, row = P.row(f), c = P.at(f), h = 4.5 * (1 - k * sm(f0 - SOFT, f0, f) * (1 - sm(f1, f1 + SOFT, f)));
      e.subVectors(cam.position, c).addScaledVector(ax, -V().subVectors(cam.position, c).dot(ax)).normalize(); b.crossVectors(e, ax).normalize();
      const th = Math.atan2(e.dot(P.w), e.dot(P.u)), s = Math.sign(Math.cos(th + Math.PI / 2) * b.dot(P.u) + Math.sin(th + Math.PI / 2) * b.dot(P.w)) || 1, flip = I => I && s < 0 ? [-I[1], -I[0]] : I, A = flip(chord(row, th, h, 0)), B = A && flip(chord(row, th, h, row.hard));
      for (let j = 0; j < NC; j++) { let x = 0, d = 0, t = 0; if (A) { const I = B || [(A[0] + A[1]) / 2, (A[0] + A[1]) / 2]; x = j === 0 ? A[0] : j === 10 ? A[1] : j === 1 || j === 2 ? I[0] : j === 8 || j === 9 ? I[1] : I[0] + (I[1] - I[0]) * (j - 2) / 6; if (j > 1 && j < 9) { t = (j - 5) / 3; d = -hollow * (I[1] - I[0]) / 2 * Math.sqrt(Math.max(0, 1 - t * t)); } }
        const o = (r * NC + j) * 3; q.copy(c).addScaledVector(e, h + d - 0.004).addScaledVector(b, x); pos[o] = q.x; pos[o+1] = q.y; pos[o+2] = q.z; q.copy(e).addScaledVector(b, -t * hollow * 1.2).normalize(); nor[o] = q.x; nor[o+1] = q.y; nor[o+2] = q.z; }
      if (A) mid[r] = [A[0], A[1], h];
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    for (const C of cracks) {   // the break on the cut face
      const l = C.l, lp = C.geometry.attributes.position.array, side = (f, x) => { const r = Math.round((f - fa) / (fb - fa) * NR), c = P.at(f); e.subVectors(cam.position, c).addScaledVector(ax, -V().subVectors(cam.position, c).dot(ax)).normalize(); b.crossVectors(e, ax).normalize(); q.copy(c).addScaledVector(e, (mid[r]?.[2] || 0) + 0.02).addScaledVector(b, x); return l.in(q.x, q.y, q.z); };
      const m = mid[Math.round((l.f - fa) / (fb - fa) * NR)]; C.visible = C.has = !!m; if (!m) continue;
      for (let i = 0; i <= NL; i++) { const x = m[0] + (m[1] - m[0]) * (0.01 + 0.98 * i / NL); let lo = Math.max(fa, l.f - 0.13), hi = Math.min(fb, l.f + 0.13); const s0 = side(lo, x); if (side(hi, x) === s0) hi = lo; for (let z = 0; z < 11; z++) { const c = (lo + hi) / 2; side(c, x) === s0 ? lo = c : hi = c; } side((lo + hi) / 2, x);
        for (const z of [0, 1]) { const o = (i * 2 + z) * 3; lp[o] = q.x + ax.x * (z ? 0.045 : -0.045); lp[o+1] = q.y + ax.y * (z ? 0.045 : -0.045); lp[o+2] = q.z + ax.z * (z ? 0.045 : -0.045); } }
      C.geometry.attributes.position.needsUpdate = true;
    }
  };
  S.pre.push(pre);
  return {face, open(k) { U.cutK.value = k; U.cut.value.w = k > 0.001 ? 1 : 0; key = ''; }, off() { U.cut.value.w = 0; U.cutK.value = 0; S.pre.splice(S.pre.indexOf(pre), 1); for (const m of [face, ...cracks]) { fxGroup.remove(m); m.geometry.dispose(); m.material.dispose(); } }};
}

/** What grows around a break at f. set(k, much): k 0 a clot, about 0.33 soft callus of cartilage, 0.62 hard callus, 1 the bone has its old shape again. much: less when the pieces are pressed together. */
export function callus(p, fr, f) {
  const P = profile(p, fr), HL = Math.min(0.22 * fr.len, 3 * P.row(f).R + 1), NR = 60, NB = 72, geo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 1) * (NB + 1) * 3), idx = [];
  for (let r = 0; r < NR; r++) for (let j = 0; j < NB; j++) { const i = r * (NB + 1) + j; idx.push(i, i + 1, i + NB + 1, i + 1, i + NB + 2, i + NB + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({color:'#3f060b', roughness:0.35, side:THREE.DoubleSide}), m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.userData = {layer:'bone', mat, label:'Callus: new bone around the break', pick:true, op:1}; get().fxGroup.add(m);
  const COL = [[0, '#4a070d'], [0.14, '#64161a'], [0.33, '#bfa8a0'], [0.48, '#d2c8bd'], [0.62, '#dccdb0'], [1, '#ddd4bf']].map(([t, c]) => [t, new THREE.Color(c)]), BIG = [[0, 0.34], [0.33, 0.42], [0.62, 0.46], [0.82, 0.24], [1, 0.05]];
  const mix = (L, k) => { let i = 0; while (i < L.length - 2 && k > L[i + 1][0]) i++; return [L[i][1], L[i + 1][1], sm(L[i][0], L[i + 1][0], k)]; };
  return {mesh:m, off() { get().fxGroup.remove(m); geo.dispose(); mat.dispose(); }, set(k, much = 1) {
    const [a, b, e] = mix(BIG, k), T = P.row(f).R * (a + (b - a) * e) * much, clot = 1 - sm(0.1, 0.32, k), q = V(), sm2 = 1 - 0.6 * sm(0.62, 1, k);
    for (let r = 0; r <= NR; r++) { const s = r / NR * 2 - 1, ff = f + s * HL * (1 - 0.3 * clot) / fr.len, row = P.row(ff), c = P.at(ff), env = Math.pow(Math.max(0, 1 - s * s), 1.25 + 0.5 * clot);
      for (let j = 0; j <= NB; j++) { const an = j / NB * 2 * Math.PI, x = an / (2 * Math.PI) * NA, i = Math.floor(x) % NA, rr = row.r[i] + (row.r[(i + 1) % NA] - row.r[i]) * (x - Math.floor(x));
        const l = 1 + sm2 * ((0.18 + 0.2 * clot) * Math.sin(an * 3 + s * 4 + 0.6) + 0.13 * Math.sin(an * 5 - s * 7 + 1) + 0.09 * Math.sin(an * 9 + s * 13) + 0.05 * Math.sin(an * 14 - s * 23)), d = rr + T * env * l - 0.05 * (1 - env);
        q.copy(c).addScaledVector(P.u, Math.cos(an) * d).addScaledVector(P.w, Math.sin(an) * d); const o = (r * (NB + 1) + j) * 3; pos[o] = q.x; pos[o+1] = q.y; pos[o+2] = q.z; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    const [ca, cb, ce] = mix(COL, k); mat.color.copy(ca).lerp(cb, ce); mat.roughness = 0.3 + 0.45 * sm(0.2, 0.62, k); }};
}

/** Cuts bones flat through a point, so that screws, wires or cement lying in that plane are seen inside them. n: the side that is taken away (toward the eye).
 *  sweep: the direction in which the cut opens. cls(p): the fragments of a broken bone, to draw the break on the face. Returns {open(k), off(), faces}. */
export function cutFlat(parts, at, n, sweep, {cls} = {}) {
  n = n.clone().normalize(); const d = n.dot(at) + 1e-4, u = V().crossVectors(Math.abs(n.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), n).normalize(), w = V().crossVectors(n, u), {fxGroup} = get(), out = []; let lo = Infinity, hi = -Infinity; sweep = (sweep || V(0, -1, 0)).clone().normalize();
  for (const p of parts) {
    const g = p.geo, a = g.userData.base || g.attributes.position.array, cap = g.attributes.aCap?.array, ix = g.index ? g.index.array : null, nt = (ix ? ix.length : a.length / 3) / 3, seg = [], D = i => a[i*3] * n.x + a[i*3+1] * n.y + a[i*3+2] * n.z - d;
    for (let t = 0; t < nt; t++) { const q = ix ? [ix[t*3], ix[t*3+1], ix[t*3+2]] : [t*3, t*3+1, t*3+2]; if (cap && cap[q[0]] > 0.5) continue; const h = q.map(D), P = [];
      for (let j = 0; j < 3; j++) { const k = (j + 1) % 3; if (h[j] * h[k] < 0) { const e = h[j] / (h[j] - h[k]), i = q[j], l = q[k], x = a[i*3] + (a[l*3] - a[i*3]) * e, y = a[i*3+1] + (a[l*3+1] - a[i*3+1]) * e, z = a[i*3+2] + (a[l*3+2] - a[i*3+2]) * e; P.push(x * u.x + y * u.y + z * u.z, x * w.x + y * w.y + z * w.z); } }
      if (P.length === 4) seg.push(P); }
    if (seg.length < 6) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const s of seg) { x0 = Math.min(x0, s[0], s[2]); x1 = Math.max(x1, s[0], s[2]); y0 = Math.min(y0, s[1], s[3]); y1 = Math.max(y1, s[1], s[3]); }
    // a small picture of the cut face: distance to the outline (red, 0.5 = on it) and to the break (green), 0.5 cm to each side
    const m = 0.15; x0 -= m; x1 += m; y0 -= m; y1 += m; const px = Math.max(0.02, Math.max(x1 - x0, y1 - y0) / 230), W = Math.ceil((x1 - x0) / px) + 1, H = Math.ceil((y1 - y0) / px) + 1, T = new Uint8Array(W * H * 4), F = cls && cls(p), fr = F && new Uint8Array(W * H), B = Array.from({length:H}, () => []);
    for (const s of seg) { const a1 = Math.max(0, Math.floor((Math.min(s[1], s[3]) - y0 - 0.5) / px)), b1 = Math.min(H - 1, Math.ceil((Math.max(s[1], s[3]) - y0 + 0.5) / px)); for (let r = a1; r <= b1; r++) B[r].push(s); }
    for (let r = 0; r < H; r++) { const y = y0 + r * px, X = []; for (const s of B[r]) if ((s[1] > y) !== (s[3] > y)) X.push(s[0] + (s[2] - s[0]) * (y - s[1]) / (s[3] - s[1])); X.sort((i, j) => i - j);
      for (let c = 0; c < W; c++) { const x = x0 + c * px; let k = 0; while (k < X.length && X[k] < x) k++; let b = 0.25; for (const s of B[r]) { const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.min(1, Math.max(0, ((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey || 1))), q = (x - s[0] - ex * t) ** 2 + (y - s[1] - ey * t) ** 2; if (q < b) b = q; }
        const o = (r * W + c) * 4; T[o] = 127.5 + (k & 1 ? 1 : -1) * Math.sqrt(b) * 2 * 127.5; T[o+1] = 255; T[o+3] = 255; if (F) fr[r * W + c] = F(u.x * x + w.x * y + n.x * d, u.y * x + w.y * y + n.y * d, u.z * x + w.z * y + n.z * d); } }
    if (F) { const R = Math.ceil(0.1 / px); for (let r = 1; r < H; r++) for (let c = 1; c < W; c++) { const i = r * W + c; if (fr[i] === fr[i - 1] && fr[i] === fr[i - W]) continue; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const j = (r + y) * W + c + x; if (r + y < 0 || r + y >= H || c + x < 0 || c + x >= W) continue; T[j*4+1] = Math.min(T[j*4+1], Math.hypot(x, y) * px * 2 * 255); } } }
    const tx = new THREE.DataTexture(T, W, H); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
    const geo = new THREE.BufferGeometry(), c4 = [[x0, y0], [x0 + (W - 1) * px, y0], [x0 + (W - 1) * px, y0 + (H - 1) * px], [x0, y0 + (H - 1) * px]].map(([x, y]) => V().addScaledVector(u, x).addScaledVector(w, y).addScaledVector(n, d - 0.004)), hx = 0.5 / W, hy = 0.5 / H;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(c4.flatMap(v => v.toArray()), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute([...n.toArray(), ...n.toArray(), ...n.toArray(), ...n.toArray()], 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([hx, hy, 1 - hx, hy, 1 - hx, 1 - hy, hx, 1 - hy], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const R = Math.min(x1 - x0, y1 - y0) / 2, hard = {value:Math.min(0.3, Math.max(0.07, 0.085 * R + 0.03))}, mat = new THREE.MeshStandardMaterial({color:'#ffffff', roughness:0.7, side:THREE.DoubleSide}), sw = {value:new THREE.Vector4(sweep.x, sweep.y, sweep.z, -1e4)}, crack = p.mat.userData.crack || {value:1};
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, {uFace:{value:tx}, uHard:hard, uSw:sw, uCrack:crack, uSpA:{value:spotU(p).a}, uSpB:{value:spotU(p).b}});
      sh.vertexShader = 'varying vec2 vFU; varying vec3 vFP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFU = uv; vFP = position;');
      sh.fragmentShader = 'varying vec2 vFU; varying vec3 vFP; uniform sampler2D uFace; uniform float uHard; uniform vec4 uSw; uniform float uCrack;\n' + BONECAP + SPOT + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        vec4 fT = texture2D(uFace, vFU); float fD = (fT.r - 0.5); if (fD < 0.0 || dot(vFP, uSw.xyz) > uSw.w) discard;
        diffuseColor.rgb = capCol(vFP, smoothstep(uHard * 0.85, uHard * 1.25, fD)); diffuseColor.rgb = spots(diffuseColor.rgb, vFP, smoothstep(uHard * 0.85, uHard * 1.25, fD));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.21, 0.025, 0.02), 0.92 * uCrack * (1.0 - smoothstep(0.02, 0.045, fT.g * 0.5)));`); };
    mat.customProgramCacheKey = () => 'boneface';
    const f = new THREE.Mesh(geo, mat); f.name = 'device'; f.userData = {layer:'bone', mat, label:'Cut through the bone: hard outer bone at the edge, spongy bone inside', pick:true, face:1}; fxGroup.add(f); out.push({f, p, tx, sw});
    p.mat.userData.pl.value.set(n.x, n.y, n.z, d); p.mat.userData.sw.value.set(sweep.x, sweep.y, sweep.z, -1e4);
    for (const x of [x0, x1]) for (const y of [y0, y1]) { const s = V().addScaledVector(u, x).addScaledVector(w, y).addScaledVector(n, d).dot(sweep); lo = Math.min(lo, s); hi = Math.max(hi, s); }
  }
  const pre = () => { for (const o of out) o.f.visible = !S.xray && !S.explode && o.p.mesh.visible && o.sw.value.w > -9e3; }; S.pre.push(pre);
  return {faces:out.map(o => o.f), of:out.map(o => o.p), at:at.clone(), n, d, open(k) { const s = k < 0.001 ? -1e4 : k > 0.999 ? 1e4 : lo + (hi - lo) * k; for (const o of out) { o.sw.value.w = s; o.p.mat.userData.sw.value.w = s; } },
    off() { S.pre.splice(S.pre.indexOf(pre), 1); for (const o of out) { o.p.mat.userData.pl.value.set(0, 0, 1, 1e4); o.p.mat.userData.sw.value.w = 1e4; fxGroup.remove(o.f); o.f.geometry.dispose(); o.f.material.dispose(); o.tx.dispose(); } }};
}
