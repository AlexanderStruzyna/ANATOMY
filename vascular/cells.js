// The red cells in the vessels. Where a cell lies inside its vessel is worked out by the graphics chip: the course of every vessel stands in a
// picture of numbers (4 points of it for each place: the middle and the width of the channel, two directions across with the shift of the channel,
// the stream with the size of a cell). The processor only says how far along each cell is. Before, it placed 2,600 cells one by one, which took a
// quarter of the time of a picture.
// The walls are solid. A cell is not drawn inside the vessel but on its wall, at the place where the line from the eye to the cell passes through it: blood that shines through
// a milky coat, clear in the middle and fading toward the edges, and hidden by whatever lies in front of the vessel.
import * as THREE from './three.module.min.js';
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, W = 512, VEIN = 8192, STEP = 0.25;
export const CELL = [[0.95, 0.12, 0.1], [0.42, 0.06, 0.16], [1, 0.15, 0.1], [0.25, 0.4, 1]];      // artery, vein; the same in textbook colors
const UNDER = [[0.47, 0.036, 0.030], [0.085, 0.030, 0.110], [0.60, 0.02, 0.02], [0.04, 0.08, 0.50]];      // seen through the wall
// red cells are discs with a dip in the middle; from close up they are rounder
export function cellGeo(near) {
  const X = near ? [0, 0.2, 0.4, 0.56, 0.72, 0.86, 0.95, 0.99, 1] : [0, 0.7, 1], half = x => Math.sqrt(1 - x * x) * (0.81 + 7.83 * x * x - 4.39 * x ** 4) / 7.82, P = [...X.map(x => [x, -half(x)]), ...X.slice(0, -1).reverse().map(x => [x, half(x)])];   // the measured outline of a human red cell (Evans and Fung)
  return new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), near ? 20 : 8);
}
const HEAD = `
attribute vec4 aCell;            // place in the list of places, angle around the middle, share of the way to the wall, number (${VEIN} more: in a vein)
uniform highp sampler2D uCourse; uniform float uCellT; uniform vec3 uCellA, uCellV; uniform float uCellO; varying vec4 vCellC;
vec4 course(int i) { return texelFetch(uCourse, ivec2(i % ${W}, i / ${W}), 0); }
`;
const PLACE = `
float cI = floor(aCell.x), cF = aCell.x - cI; int c0 = int(cI) * 4;
vec4 cP = mix(course(c0), course(c0 + 4), cF), cN = mix(course(c0 + 1), course(c0 + 5), cF), cB = mix(course(c0 + 2), course(c0 + 6), cF), cS = course(c0 + 3), cQ = course(c0 + 7);
float cW = mix(floor(cS.w), floor(cQ.w), cF) / 200.0; cS = mix(vec4(cS.xyz, fract(cS.w)), vec4(cQ.xyz, fract(cQ.w)), cF);      // the width of the wall (whole numbers) and the size of a cell share one number
float cV = step(${VEIN - 1}.5, aCell.w), cK = aCell.w - cV * ${VEIN}.0, cT = uCellT * (0.9 + mod(cK, 7.0) * 0.13) + cK * 2.4;
vec3 cO = cN.xyz * cos(aCell.y) + cB.xyz * sin(aCell.y);
vec3 cY = normalize(cS.xyz), cX = normalize(cross(cY, cO)), cZ = cross(cX, cY); float cE = 1.9 + 0.9 * sin(cK * 1.7);      // through the wall a cell on its way is a soft streak along the stream, longer or shorter
float cR = cP.w < 0.0 ? max(0.0, -cP.w - cS.w * 0.95) * aCell.z : min(cP.w * aCell.z, max(0.0, cP.w - cS.w * 0.95));                      // it stays inside the wall
vCellC = vec4(mix(uCellA, uCellV, cV), 0.0);
`;
const RISE = `
{ vec3 v = normalize(-mvPosition.xyz), t = normalize(mat3(modelViewMatrix) * cS.xyz), d = mat3(modelViewMatrix) * (transformed - cP.xyz); d -= t * dot(d, t); vec3 u = v - t * dot(v, t);
float a = max(dot(u, u), 0.04), b = dot(d, u), s = min(4.0 * cW, (sqrt(max(0.0, b * b - a * (dot(d, d) - cW * cW * 1.12))) - b) / a);      // the way from the cell to the wall
gl_Position = projectionMatrix * vec4(mvPosition.xyz + v * (s + 0.02), 1.0);
vCellC.a = smoothstep(0.15, 0.85, dot(normalize(d + u * s), v)) * mix(1.0, 0.45, smoothstep(0.5, 1.6, s / cW)) * uCellO; }
`;
export function makeCells(S, root, NP, uT) {
  const at = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4); at.setUsage(THREE.DynamicDrawUsage);
  const U = {course:{value:null}, a:{value:new THREE.Vector3()}, v:{value:new THREE.Vector3()}, o:{value:0.36}}, mat = new THREE.MeshStandardMaterial({color:0xffffff, roughness:0.8, transparent:true, depthWrite:false});
  mat.onBeforeCompile = sh => {
    sh.uniforms.uCourse = U.course; sh.uniforms.uCellT = uT; sh.uniforms.uCellA = U.a; sh.uniforms.uCellV = U.v; sh.uniforms.uCellO = U.o;
    sh.vertexShader = HEAD + sh.vertexShader.replace('#include <beginnormal_vertex>', PLACE + '#include <beginnormal_vertex>\nobjectNormal = cX * objectNormal.x + cY * objectNormal.y + cZ * objectNormal.z;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = cP.xyz + cO * cR + cN.xyz * cN.w + cB.xyz * cB.w + (cX * position.x * 0.52 + cY * position.y * cE + cZ * position.z * 0.52) * cS.w;').replace('#include <project_vertex>', '#include <project_vertex>' + RISE);
    sh.fragmentShader = 'varying vec4 vCellC;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor *= vCellC; diffuseColor.a *= smoothstep(0.05, 0.9, abs(dot(normalize(vNormal), normalize(vViewPosition))));');
  };
  mat.customProgramCacheKey = () => 'cells3';
  const far = new THREE.SphereGeometry(1, 8, 7); let near = null; far.setAttribute('aCell', at);
  const m = new THREE.InstancedMesh(far, mat, NP); m.frustumCulled = false; m.renderOrder = 3; m.raycast = () => {}; m.name = 'cells'; root.add(m);      // (its own matrices stay as they are)
  let tex = null, D = null, fixed = 0, ver = -1;
  const put = (i, P, a, f, N0, N1, B0, B1, T0, T1, w, x, y, s) => {      // one place of a vessel
    let q = i * 16; const l = (p, q, k) => p[k] + (q[k] - p[k]) * f; D[q++] = P[a] + (P[a + 3] - P[a]) * f; D[q++] = P[a + 1] + (P[a + 4] - P[a + 1]) * f; D[q++] = P[a + 2] + (P[a + 5] - P[a + 2]) * f; D[q++] = w;
    D[q++] = l(N0, N1, 'x'); D[q++] = l(N0, N1, 'y'); D[q++] = l(N0, N1, 'z'); D[q++] = x; D[q++] = l(B0, B1, 'x'); D[q++] = l(B0, B1, 'y'); D[q++] = l(B0, B1, 'z'); D[q++] = y; D[q++] = l(T0, T1, 'x'); D[q++] = l(T0, T1, 'y'); D[q++] = l(T0, T1, 'z'); D[q] = s;
  };
  const width = (ob, i) => ob.R[i] * Math.min(1, ob.kw(i / (ob.n - 1) * ob.len)), size = R => Math.min(0.125, Math.max(0.03, R * 0.33)), both = (r, s) => Math.round(r * 200) + s, X0 = {};
  function chart() {                                                    // after every change of the flow, the widths or the sick places
    let n = fixed; if (!fixed) for (const ob of S.ves) { ob.c0 = n; n += ob.n; } const all = !fixed; fixed ||= n;
    for (const ob of S.ves) { ob.cb = ob.c0; ob.cm = ob.n - 1; if (ob.sick) { ob.cb = n; ob.cm = ob.sick.K; n += ob.cm + 1; } }
    const H = Math.ceil((n + 2) * 4 / W); let redo = all;
    if (!tex || tex.image.height < H) { if (tex) tex.dispose(); const h = H + 48; D = new Float32Array(W * h * 4); tex = new THREE.DataTexture(D, W, h, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; U.course.value = tex; redo = true; }
    for (const ob of S.ves) {
      if (redo) for (let i = 0; i < ob.n; i++) { const j = Math.min(ob.n - 2, i), f = i - j, R = width(ob, i); put(ob.c0 + i, ob.P, j * 3, f, ob.N[j], ob.N[j + 1], ob.B[j], ob.B[j + 1], ob.T[j], ob.T[j + 1], R, 0, 0, both(R, size(R))); }
      const X = ob.sick; if (!X) { for (let i = 0; i < ob.n; i++) { const r = width(ob, i), a = (ob.c0 + i) * 16; D[a + 3] = r * ob.gArr[i]; D[a + 15] = both(r * ob.gArr[i], size(r)); } }
      else for (let i = 0, L = X.tab; i <= X.K; i++) { const x = i / X.K * (ob.n - 1), j = Math.min(ob.n - 2, x | 0), f = x - j, lr = L[i * 3 + 2]; put(ob.cb + i, ob.P, j * 3, f, ob.N[j], ob.N[j + 1], ob.B[j], ob.B[j + 1], ob.T[j], ob.T[j + 1], -lr, L[i * 3], L[i * 3 + 1], both(X.out[i], Math.min(size(ob.R[j] + (ob.R[j + 1] - ob.R[j]) * f), lr * 0.5))); }
      // the speed at each place without the pulse (faster through a narrowing, slower in a wide stretch: v ~ 1 / area), and what the stream does there: 1 it leaves a tight place as a jet and tumbles, 2 it turns slowly in a sac
      const V = ob.vArr || (ob.vArr = new Float32Array(ob.n)), E = ob.eArr || (ob.eArr = new Uint8Array(ob.n)), art = ob.kind === 'a';
      for (let i = 0; i < ob.n; i++) { const f = ob.flowArr[i], r = Math.min(1, ob.R[i] / 0.5), g = X ? ob.lArr[i] : ob.gArr[i]; let v = art ? (f < 0.04 ? 0 : 9 * f * (0.35 + 0.65 * r)) : (3.5 + 3 * r) * Math.max(0.05, f) * (1 - 0.85 * (ob.cong || 0)); E[i] = 0; if (v > 0 && f >= 0.04) { v *= clamp(1 / (g * g), 0.3, 3.2); E[i] = g < 0.72 && art ? 1 : g > 1.3 ? 2 : 0; } V[i] = v; }
      if (!ob.fork) { ob.fork = new Uint8Array(ob.n); ob.kids = ob.children.filter(c => c.dir === 'out'); for (const c of ob.kids) for (let i = Math.max(0, Math.floor(c.tpc / STEP) - 6), e = Math.min(ob.n - 1, Math.ceil(c.tpc / STEP) + 6); i <= e; i++) ob.fork[i] = 1; }      // near the start of a branch
    }
    S.revs = S.ves.filter(ob => ob.rev); tex.needsUpdate = true;
  }
  return {mesh:m, chart() { if (ver !== S.fv) { ver = S.fv; chart(); } },
    draw(PT, close) {
      const A = at.array; let c = 0, was = null, ok = false, art = 0, win = null;
      if (S.flowOn) for (let k = 0; k < PT.length; k++) {
        const p = PT[k], ob = p.ob; if (!ob || !ob.mesh.visible) continue; win = ob.sick && ob.sick.W; if (win && win.length) { let in_ = false; for (let i = 0; i < win.length; i++) if (p.s > win[i].a && p.s < win[i].b) { in_ = true; break; } if (in_) continue; }
        const e = Math.max(0, Math.min(p.s, ob.len - p.s)), at_ = p.s + ((k * 0.618034) % 1 - 0.5) * 1.7 * Math.min(1, e / 1.2);      // each a little ahead or behind, so that a beat does not send them on in rows
        const q = c++ * 4; A[q] = ob.cb + clamp(at_ / ob.len, 0, 1) * ob.cm; A[q + 1] = p.a; A[q + 2] = p.rr; A[q + 3] = ob.kind === 'a' ? k : k + VEIN;
      }
      const tb = S.colours === 'text' ? 2 : 0; U.a.value.fromArray(UNDER[tb]); U.v.value.fromArray(UNDER[tb + 1]);
      if (close && !near) { near = new THREE.SphereGeometry(1, 16, 12); near.setAttribute('aCell', at); } const g = close ? near : far; if (m.geometry !== g) m.geometry = g;
      m.count = c; m.visible = c > 0; at.needsUpdate = true;
    }};
}
