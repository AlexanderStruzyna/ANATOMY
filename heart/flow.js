// Blood flow through this heart. The path of every cell comes from a flow computed inside the model's own cavities:
// the chambers and great vessels were filled with small cubes (2 mm), the walls squeeze and relax through one beat, the valves
// open and shut, and the equations of flow were solved for each moment (tools/flow/ in the repo). So the blood fills each
// chamber to its wall, jets through the open valve, swirls under the mitral leaflets, waits near the apex, and turns up into
// the outflow. Separate solutions exist for a leaking or narrow valve. Each cell moves with the same squeeze as the walls
// (core.js deform) and is cut by the same plane, so it stays lined up in every view and every cutaway.
import {THREE, S, U, get} from './core.js?v=1224';

const FILES = 'flow/', VER = '?v=1';
const LITE = !!(window.__lite && window.__lite.on) || (navigator.hardwareConcurrency || 8) < 4;
const N = LITE ? 2600 : 6000, R0 = 0.092;
let J = null, sides = {}, mesh = null, on = false, look = 'cells', ready = null, teAttr = null;
const cells = [], pool = [];

// ---------------------------------------------------------------- loading
const bin = f => fetch(FILES + f + VER).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
async function loadSide(k) {
  const d = J[k], a = new Uint8Array(await bin(k + '.bin')), n = d.cells, [nx, ny, nz] = d.n, idx = new Int32Array(nx * ny * nz).fill(-1);
  const sd = {k, d, n, nx, ny, nz, idx, ix:a.subarray(0, n), iy:a.subarray(n, 2 * n), iz:a.subarray(2 * n, 3 * n), fl:a.subarray(3 * n, 4 * n), vel:new Float32Array(3 * n), fields:{}, mode:'normal', inl:[], tau:-1};
  for (let i = 0; i < n; i++) { idx[(sd.ix[i] * ny + sd.iy[i]) * nz + sd.iz[i]] = i; if (sd.fl[i] & 16) sd.inl.push(i); }
  sides[k] = sd; await loadMode(sd, 'normal'); return sd;
}
async function loadMode(sd, m) { if (sd.fields[m] || !sd.d.modes[m]) return; sd.fields[m] = 'loading'; try { sd.fields[m] = new Int8Array(await bin(sd.k + '_' + m + '.bin')); } catch (e) { sd.fields[m] = null; } }
export const loaded = () => !!mesh;
function start() { return ready ||= (async () => { J = await (await fetch(FILES + 'flow.json' + VER)).json(); await Promise.all(['L', 'R'].map(loadSide)); make(); })().catch(e => { console.warn('blood flow', e); ready = null; }); }

// ---------------------------------------------------------------- the velocity of the whole side at time tau of the beat
function field(sd, tau, k) {
  const co = sd.d.modes[sd.mode], f = sd.fields[sd.mode]; if (!co || !f || f === 'loading') { if (sd.mode !== 'normal') { sd.mode = 'normal'; } return; }
  const B = co[0].length, x = tau / sd.d.T * B - 0.5, b0 = ((Math.floor(x) % B) + B) % B, b1 = (b0 + 1) % B, u = x - Math.floor(x), n3 = sd.n * 3, v = sd.vel; v.fill(0);
  for (let m = 0; m < co.length; m++) { const c = (co[m][b0] * (1 - u) + co[m][b1] * u) * k, o = m * n3; if (Math.abs(c) < 1e-3) continue; for (let i = 0; i < n3; i++) v[i] += c * f[o + i]; }
}
const out = new Float32Array(3);
// velocity at a point, from the eight cubes around it; cubes of wall do not count, so blood slides along the wall. Returns the cube, or -1 outside
function at(sd, x, y, z) {
  const {d, nx, ny, nz, idx, n, vel} = sd, h = J.h, fx = (x - d.lo[0]) / h - 0.5, fy = (y - d.lo[1]) / h - 0.5, fz = (z - d.lo[2]) / h - 0.5, i = Math.floor(fx), j = Math.floor(fy), k = Math.floor(fz);
  if (i < 0 || j < 0 || k < 0 || i > nx - 2 || j > ny - 2 || k > nz - 2) return -1;
  const own = idx[(Math.round(fx) * ny + Math.round(fy)) * nz + Math.round(fz)]; if (own < 0) return -1;
  const a = fx - i, b = fy - j, c = fz - k; let w = 0, vx = 0, vy = 0, vz = 0;
  for (let q = 0; q < 8; q++) { const g = idx[((i + (q & 1)) * ny + j + (q >> 1 & 1)) * nz + k + (q >> 2)]; if (g < 0) continue; const s = (q & 1 ? a : 1 - a) * (q & 2 ? b : 1 - b) * (q & 4 ? c : 1 - c); w += s; vx += s * vel[g]; vy += s * vel[n + g]; vz += s * vel[2 * n + g]; }
  if (w < 1e-4) { out[0] = out[1] = out[2] = 0; return own; } out[0] = vx / w; out[1] = vy / w; out[2] = vz / w; return own;
}

// ---------------------------------------------------------------- the cells
function rbc() {   // biconcave disc, thin along y
  const g = new THREE.SphereGeometry(1, LITE ? 8 : 10, LITE ? 5 : 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r2 = Math.min(1, x * x + z * z); p.setXYZ(i, x, Math.sign(y) * Math.sqrt(1 - r2) * (0.3 + 0.72 * r2) * 0.62, z); }
  g.computeVertexNormals(); return g;
}
function make() {
  const {glsl, U:uu} = window.__X3D.deform, geo = rbc();
  teAttr = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); geo.setAttribute('aTe', teAttr);
  const mat = new THREE.MeshPhysicalMaterial({roughness:0.38, metalness:0, clearcoat:0.35, clearcoatRoughness:0.3, clippingPlanes:window.__X3D.clip});
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, uu);
    sh.vertexShader = glsl.replace('attribute vec4 aw; varying vec4 vAw; varying vec3 vOP;', 'attribute float aTe; varying vec3 vOP; vec4 aw;') + sh.vertexShader
      .replace('void main() {', 'void main() {\n aw = vec4(0.0, aTe/255.0, 0.0, 1.0);')
      .replace('#include <project_vertex>', 'vOP = instanceMatrix[3].xyz; vec3 moved = deform(vOP);\n vec4 mvPosition = modelViewMatrix*vec4(mat3(instanceMatrix)*transformed + moved, 1.0);\n gl_Position = projectionMatrix*mvPosition;');
    sh.fragmentShader = 'uniform vec4 uTrim; varying vec3 vOP;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if(uTrim.w>0.0 && distance(vOP,uTrim.xyz)>uTrim.w) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*0.22;'); };
  mat.customProgramCacheKey = () => 'blood-cells';
  mesh = new THREE.InstancedMesh(geo, mat, N); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  mesh.renderOrder = 9; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.visible = on && look !== 'slice'; mesh.userData = {id:'FLOW', name:'Blood flow (computed)', cat:'flow'}; get().root.add(mesh);
  const tot = sides.L.n + sides.R.n;
  for (let i = 0; i < N; i++) { const sd = sides[i < N * sides.L.n / tot ? 'L' : 'R'], c = {sd, x:0, y:0, z:0, vx:0, vy:0, vz:0, a:Math.random() * 6.28, b:Math.random() * 6.28, s:0, r:0.85 + 0.3 * Math.random(), tint:(Math.random() - 0.5) * 0.16, live:true, slow:0};
    drop(c, Math.floor(Math.random() * sd.n)); c.s = 1; cells.push(c); }
}
// the cubes of blood in a layer just behind the cut
const SLAB = 1.5; let nearKey = '';
function near() {
  const {n, d} = S.cut, key = [n.x, n.y, n.z, d].map(v => v.toFixed(2)).join(); if (key === nearKey) return; nearKey = key;
  for (const s of ['L', 'R']) { const sd = sides[s], lo = sd.d.lo, h = J.h, L = sd.near = []; for (let i = 0; i < sd.n; i++) { if (sd.fl[i] & 64) continue; const f = (lo[0] + (sd.ix[i] + 0.5) * h) * n.x + (lo[1] + (sd.iy[i] + 0.5) * h) * n.y + (lo[2] + (sd.iz[i] + 0.5) * h) * n.z + d; if (f > 0 && f < SLAB) L.push(i); } }
}
function drop(c, g) { const sd = c.sd, h = J.h, d = sd.d; c.x = d.lo[0] + (sd.ix[g] + Math.random()) * h; c.y = d.lo[1] + (sd.iy[g] + Math.random()) * h; c.z = d.lo[2] + (sd.iz[g] + Math.random()) * h; c.vx = c.vy = c.vz = 0; c.s = 0; c.g = g; c.live = true; }

export function build() {}
export function setOn(v) { on = v; if (v) start(); if (mesh) mesh.visible = v && look !== 'slice'; slice.on(v && look !== 'cells' && look !== 'speed'); }
export const isOn = () => on;
export const LOOKS = [['cells', 'Blood cells'], ['speed', 'Speed colors'], ['slice', 'Color Doppler']];
export function setLook(k) { look = k; setOn(on); }
export const getLook = () => look;

// ---------------------------------------------------------------- where in the beat are we? sim time tau: 0.03-0.33 s ejection, 0.38 on filling, 0.775 atrial kick
const T = 0.857;
function clock(e, t) {
  let q = null, nq = null; for (const b of e.beats) if (b.q !== null && b.stroke > 0) { if (b.q <= t && (q === null || b.q > q.q)) q = b; if (b.q > t && (nq === null || b.q < nq)) nq = b.q; }
  if (!q) return null; const rr = 60 / Math.max(e.hr || 60, 30), sd = Math.min(0.36, 0.3 * Math.sqrt(rr) + 0.05), x = t - (q.q + 0.03), len = Math.max(0.05, (nq ?? (q.q + rr)) + 0.03 - (q.q + 0.03 + sd + 0.07));
  const kick = !['af', 'vt', 'flutter', 'junc', 'svt', 'tdp', 'pmvt', 'mat', 'bidir', 'preaf', 'afchb', 'vtcap', 'flut4', 'flutv'].includes(e.rhythm), end = kick ? T : 0.7;
  if (x < 0) return {tau:end - 0.01, k:0, b:q}; if (x < 0.05) return {tau:0.03 * x / 0.05, k:0.6, b:q};
  if (x < sd) return {tau:0.03 + 0.3 * (x - 0.05) / (sd - 0.05), k:0.3 / (sd - 0.05), b:q, ej:true}; if (x < sd + 0.07) return {tau:0.33 + 0.05 * (x - sd) / 0.07, k:0.7, b:q};
  // filling: a slow heart rests in mid-diastole, a fast one loses that rest first
  const f = Math.min(1, (x - sd - 0.07) / len), dur = end - 0.38; return {tau:0.38 + dur * f, k:Math.min(1.8, dur / len), b:q};
}
const m4 = new THREE.Matrix4(), dir = new THREE.Vector3(), ax = new THREE.Vector3(), nn = new THREE.Vector3(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), col = new THREE.Color();
const RAMP = [[0, 0x2346b8], [25, 0x2f9fd6], [60, 0x3fcf7a], [110, 0xf2d53c], [180, 0xf07a2a], [300, 0xffffff]];
function ramp(v) { for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) return col.setHex(RAMP[i - 1][1]).lerp(tmpC.setHex(RAMP[i][1]), (v - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return col.setHex(0xffffff); }
const tmpC = new THREE.Color();
let last = {tau:0, k:0};
// st: {eng, stroke 0..1.2 (output for this heart), L: 'normal'|'mr'|'ar'|'ms'|'as', R: 'normal'|'tr', still}
export function update(dt, mech, st) {
  if (!on || !mesh || !st.eng) return;
  const c = st.still ? null : clock(st.eng, st.eng.t), k = c ? c.k * Math.max(0.3, Math.min(1.35, st.stroke)) * (c.b.stroke > 0 ? 0.4 + 0.6 * Math.min(1.2, c.b.stroke) : 1) : 0; last = {tau:c ? c.tau : 0.7, k};
  for (const s of ['L', 'R']) { const sd = sides[s], m = st[s] || 'normal'; if (sd.mode !== m) { if (sd.fields[m] && sd.fields[m] !== 'loading') sd.mode = m; else loadMode(sd, m); } field(sd, last.tau, k); }
  if (look !== 'slice') move(dt, st); if (slice.vis) slice.update();
}
function move(dt, st) {
  const steps = Math.max(1, Math.ceil(dt / 0.012)), h = dt / steps, hy = J.h, cut = S.cut.on && !S.see, cn = S.cut.n, cd = S.cut.d;
  if (cut) near();
  for (let i = 0; i < N; i++) {
    const c = cells[i], sd = c.sd; if (!c.live) pool.push(c);
    // a cell in the part that is cut away would never be seen: put it into the blood just behind the cut instead, so the opened chambers look full
    if (cut) { const f = c.x * cn.x + c.y * cn.y + c.z * cn.z + cd; if (f < -0.45 || (f > SLAB + 0.8 && (i & 3))) { const L = sd.near; if (L.length) { drop(c, L[Math.floor(Math.random() * L.length)]); c.s = 1; } } }
    if (c.live) for (let q = 0; q < steps; q++) {
      const g = at(sd, c.x, c.y, c.z); if (g < 0) { c.live = false; break; }
      if (sd.fl[g] & 32 && (last.k > 0) && Math.hypot(...out) * h > 0.004 && Math.random() < 0.25) { c.live = false; break; }   // left through the far end of the artery
      c.g = g; const vx = out[0], vy = out[1], vz = out[2]; let x = c.x + vx * h, y = c.y + vy * h, z = c.z + vz * h;
      if (at(sd, x, y, z) < 0) { const d = sd.d.lo;   // bumped into the wall: stay in this cube and slide back toward its middle
        x = c.x + (d[0] + (sd.ix[g] + 0.5) * hy - c.x) * 0.3; y = c.y + (d[1] + (sd.iy[g] + 0.5) * hy - c.y) * 0.3; z = c.z + (d[2] + (sd.iz[g] + 0.5) * hy - c.z) * 0.3; }
      c.x = x; c.y = y; c.z = z; const w = Math.min(1, h * 22); c.vx += (vx - c.vx) * w; c.vy += (vy - c.vy) * w; c.vz += (vz - c.vz) * w;
    }
    c.s += ((c.live ? 1 : 0) - c.s) * Math.min(1, dt * 7);
    const sp = Math.hypot(c.vx, c.vy, c.vz); c.a += dt * (0.5 + Math.min(9, sp * 0.12)) * (i & 1 ? 1 : -1); c.b += dt * 0.6;
    // slow cells tumble freely; fast ones line up edge-on with the stream and blur into a short streak
    dir.set(Math.sin(c.b) * Math.cos(c.a), Math.cos(c.b), Math.sin(c.b) * Math.sin(c.a)); if (sp > 0.5) dir.lerp(ax.set(c.vx, c.vy, c.vz).multiplyScalar(1 / sp), Math.min(1, sp / 30)); if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0); dir.normalize();
    nn.set(Math.cos(c.a * 0.7 + i), Math.sin(c.a * 0.7 + i), Math.sin(i * 2.1)).cross(dir); if (nn.lengthSq() < 1e-6) nn.set(0, 1, 0).cross(dir); nn.normalize(); ax.crossVectors(dir, nn);
    const r = R0 * c.r * Math.max(0.0001, cut && sd.fl[c.g] & 64 ? 0 : c.s) * (look === 'speed' ? 0.8 : 1), str = 1 + Math.min(look === 'speed' ? 3.4 : 1.5, sp * (look === 'speed' ? 0.03 : 0.011)), e = m4.elements;
    e[0] = dir.x * r * str; e[1] = dir.y * r * str; e[2] = dir.z * r * str; e[4] = nn.x * r; e[5] = nn.y * r; e[6] = nn.z * r; e[8] = ax.x * r; e[9] = ax.y * r; e[10] = ax.z * r; e[12] = c.x; e[13] = c.y; e[14] = c.z;
    mesh.setMatrixAt(i, m4); teAttr.array[i] = c.live ? (sd.fl[c.g] >> 2 & 3) : teAttr.array[i];
    if (look === 'speed') ramp(sp); else col.setHex(sd.k === 'L' ? 0xc91d1c : 0x3350c4).offsetHSL(0, 0, c.tint * 0.6);
    mesh.setColorAt(i, col);
  }
  // blood that left through the arteries comes back in through the veins, as fast as the veins deliver it
  for (const s of ['L', 'R']) { const sd = sides[s], P = pool.filter(c => c.sd === sd && c.s < 0.08); let m = Math.min(P.length, Math.ceil(P.length * Math.min(1, dt * 6))); if (st.still) m = 0;
    for (let q = 0; q < m; q++) drop(P[q], Math.random() < 0.8 ? sd.inl[Math.floor(Math.random() * sd.inl.length)] : Math.floor(Math.random() * sd.n)); }
  pool.length = 0;
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; teAttr.needsUpdate = true;
}

// ---------------------------------------------------------------- color Doppler on the cut face: the same flow, painted where the plane cuts the blood
const slice = {vis:false, m:null, tex:null, data:null,
  on(v) { this.vis = v; if (this.m) this.m.visible = v; },
  make() {
    const d = sides.L.d, [nx, ny, nz] = d.n; this.data = new Uint8Array(nx * ny * nz * 4).fill(128); for (let i = 3; i < this.data.length; i += 4) this.data[i] = 0;
    const t = this.tex = new THREE.Data3DTexture(this.data, nx, ny, nz); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
    const at3 = sd => { const o = new Int32Array(sd.n); for (let i = 0; i < sd.n; i++) o[i] = 4 * ((sd.iz[i] * ny + sd.iy[i]) * nx + sd.ix[i]); return o; }; this.o = {L:at3(sides.L), R:at3(sides.R)};
    for (const s of ['L', 'R']) this.o[s].forEach((o, i) => { this.data[o + 3] = sides[s].fl[i] & 64 ? 0 : 255; });
    const {glsl, U:uu} = window.__X3D.deform, h = J.h;
    const m = new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.DoubleSide, uniforms:Object.assign({uVel:{value:t}, uLo:{value:new THREE.Vector3(...d.lo)}, uSz:{value:new THREE.Vector3(nx * h, ny * h, nz * h)}, uTrim:null}, uu),
      vertexShader:'varying vec3 vW; void main(){ vW=(modelMatrix*vec4(position,1.0)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.0); }',
      fragmentShader:'precision highp float; precision highp sampler3D; varying vec3 vW; uniform sampler3D uVel; uniform vec3 uLo,uSz; uniform vec4 uTrim;\n' + glsl.replace('attribute vec4 aw; varying vec4 vAw; varying vec3 vOP;', 'vec4 aw = vec4(0.0);') + `
      float gn(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec3 p=vW; for(int i=0;i<4;i++) p=vW-(deform(p)-p); vec3 q=(p-uLo)/uSz; if(any(lessThan(q,vec3(0.0)))||any(greaterThan(q,vec3(1.0)))||distance(p,uTrim.xyz)>5.9) discard;
        vec4 s=texture(uVel,q); if(s.a<0.5) discard; vec3 v=(s.rgb-0.50196)/s.a*2.0; v=sign(v)*v*v*400.0;      // cm per second
        vec3 beam=normalize(cameraPosition-vW); vec3 up=normalize(apex-vW); float a=dot(v,up);                       // the probe sits at the apex, as in the apical echo views
        float n=a/70.0, sp=length(v); float al=smoothstep(0.08,0.2,abs(n)); vec3 c;
        if(abs(n)>1.0){ float m=fract(abs(n)*0.5+0.25)*2.0-1.0; c=mix(vec3(0.95,0.85,0.2),vec3(0.25,0.85,0.75),gn(floor(p.xy*14.0)+floor(p.z*14.0))); c=mix(c,m>0.0?vec3(1.0,0.45,0.1):vec3(0.2,0.6,1.0),0.35); }
        else c = n>0.0 ? mix(vec3(0.45,0.0,0.0),vec3(1.0,0.8,0.15),n*n+0.25*n) : mix(vec3(0.0,0.05,0.5),vec3(0.35,0.85,1.0),n*n-0.25*n);
        vec3 pool=vec3(0.06,0.015,0.02)*(0.8+0.5*gn(floor(p.xy*30.0)+p.z)); gl_FragColor=vec4(mix(pool,c,al),mix(0.2,0.95,al)); }`});
    m.uniforms.uTrim = {value:new THREE.Vector4(...S.lmk.avc, 5.9)};
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), m); this.m.renderOrder = 23; this.m.raycast = () => {}; this.m.frustumCulled = false; this.m.visible = this.vis; get().scene.add(this.m);
  },
  update() {
    if (!this.m) this.make(); const c = S.cut, D = this.data; this.m.visible = this.vis && c.on && !S.see; if (!this.m.visible) return;
    const o = pos.copy(c.n).multiplyScalar(-c.d); this.m.position.copy(o).addScaledVector(c.n, -0.004); this.m.lookAt(ax.copy(this.m.position).sub(c.n));
    for (const s of ['L', 'R']) { const sd = sides[s], v = sd.vel, n = sd.n, w = this.o[s]; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const x = v[a * n + i] / 400; D[w[i] + a] = 128 + Math.max(-127, Math.min(127, Math.sign(x) * Math.sqrt(Math.abs(x)) * 127)); } }
    this.tex.needsUpdate = true;
  }};
export const dbg = {cells, sides, state:() => last, slice};
