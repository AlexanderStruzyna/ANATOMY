// lungs/flow.js: air and blood moving through the real 3D airways, pulmonary arteries and pulmonary veins.
// The paths are the centerlines of the model's own tubes (flowpaths.json, built by tools/lungflow/skel.py), and every
// dot is moved by the same breathing / collapse / shift code as the meshes (core.js DEFORM) and cut by the same slicing
// plane, so the flow stays inside the tubes in every view and every cutaway.
//   air:   in on inspiration (pale blue), out on expiration (amber), speed follows the real flow of the breath (Sx.Q),
//          shared between the lobes by their ventilation (vq.js V). A plugged or collapsed lobe gets almost none.
//   blood: pulmonary arteries carry dark blue blood out with every heartbeat, shared by perfusion (vq.js Q: clots and
//          hypoxic vasoconstriction); pulmonary veins bring it back, red where the lobe is ventilated and purple where it
//          is not (shunt).
import * as C from './core.js?v=872';
import {Sx} from './phys.js?v=872';
import {VQ} from './vq.js?v=872';
import {LOBES} from './path.js?v=872';
const THREE = C.THREE, U = C.U, S = C.S;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const F = {air:false, blood:false, ready:false, trees:null, pts:null, t:0, beat:0};
export {F as FLOW};

function prep(d) {
  const n = d.par.length, T = {n, p:new Float32Array(d.p), r:new Float32Array(d.r), l:d.l, par:d.par, kids:Array.from({length:n}, () => []), roots:[], tips:[], tl:[], len:new Float32Array(n)};
  for (let i = 0; i < n; i++) { const q = d.par[i]; if (q < 0) T.roots.push(i); else { T.kids[q].push(i); T.len[i] = Math.hypot(T.p[3 * i] - T.p[3 * q], T.p[3 * i + 1] - T.p[3 * q + 1], T.p[3 * i + 2] - T.p[3 * q + 2]) || 0.01; } }
  // how many end branches of each lobe lie beyond each node: this shares the flow out at every fork
  T.tl = Array.from({length:n}, () => [0, 0, 0, 0, 0]);
  const order = []; const st = T.roots.slice(); while (st.length) { const i = st.pop(); order.push(i); for (const c of T.kids[i]) st.push(c); }
  for (let k = order.length - 1; k >= 0; k--) { const i = order[k]; if (!T.kids[i].length) { T.tips.push(i); const lb = T.l[i] < 5 ? T.l[i] : (T.p[3 * i] < 0 ? 2 : 4); T.tl[i][lb] = 1; T.l[i] = lb; } const q = T.par[i]; if (q >= 0) for (let j = 0; j < 5; j++) T.tl[q][j] += T.tl[i][j]; }
  T.tipLobe = T.tips.map(i => T.l[i]);
  return T;
}
const share = (T, i, W) => { let s = 0; const a = T.tl[i]; for (let j = 0; j < 5; j++) s += a[j] * W[j]; return s; };
function pickKid(T, i, W) {
  const ks = T.kids[i]; if (ks.length === 1) return ks[0];
  let tot = 0; const w = ks.map(c => { const v = share(T, c, W) + 1e-4; tot += v; return v; });
  let r = Math.random() * tot; for (let k = 0; k < ks.length; k++) { r -= w[k]; if (r <= 0) return ks[k]; } return ks[ks.length - 1];
}
function pickTip(T, W) {
  let tot = 0; for (const lb of T.tipLobe) tot += W[lb] + 1e-4;
  let r = Math.random() * tot; for (let k = 0; k < T.tips.length; k++) { r -= W[T.tipLobe[k]] + 1e-4; if (r <= 0) return T.tips[k]; } return T.tips[T.tips.length - 1];
}

// one particle set per tree. dir +1 = away from the root, -1 = toward it
function makeSet(T, n, size) {
  const g = new THREE.BufferGeometry();
  const P = {T, n, node:new Int32Array(n), u:new Float32Array(n), off:new Float32Array(n * 3), on:new Uint8Array(n), dir:new Int8Array(n), lob:new Int8Array(n),
    pos:new Float32Array(n * 3), col:new Float32Array(n * 3), lc:new Float32Array(n), sz:new Float32Array(n)};
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), r = Math.cbrt(Math.random()); P.off[3 * i] = r * Math.sin(b) * Math.cos(a); P.off[3 * i + 1] = r * Math.sin(b) * Math.sin(a); P.off[3 * i + 2] = r * Math.cos(b); P.sz[i] = size * (0.75 + 0.5 * Math.random()); }
  g.setAttribute('position', new THREE.BufferAttribute(P.pos, 3)); g.setAttribute('aCol', new THREE.BufferAttribute(P.col, 3));
  g.setAttribute('aLob', new THREE.BufferAttribute(P.lc, 1)); g.setAttribute('aSz', new THREE.BufferAttribute(P.sz, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60);
  P.geo = g; return P;
}
const MAT = () => new THREE.ShaderMaterial({uniforms:Object.assign({}, U, {uPx:{value:600}}),
  vertexShader:C.DEFORM + `uniform vec4 uCut; uniform float uCutOn, uPx; attribute vec3 aCol; attribute float aLob, aSz; varying vec3 vC; varying float vK;
    void main(){ int lc=int(aLob+0.5); vec3 q = lc<5 ? lungDef(position, lc) : midDef(position, lc<7 ? 0.35 : 0.0);
      vec4 w = modelMatrix*vec4(q,1.0); vK = uCutOn>0.5 ? dot(w.xyz,uCut.xyz)+uCut.w : 1.0;
      if(uCutOn>0.5 && vK>0.0 && vK<1.5) w.xyz -= uCut.xyz*(vK+0.06);      // flow just behind the slice is drawn on the cut face, inside the cut tubes
      vec4 mv = viewMatrix*w; gl_Position = projectionMatrix*mv; gl_PointSize = max(3.0, aSz*uPx/max(0.1,-mv.z)); vC = aCol; }`,
  fragmentShader:`varying vec3 vC; varying float vK; void main(){ if(vK<0.0) discard; vec2 d=gl_PointCoord-0.5; float r=length(d)*2.0; if(r>1.0) discard;
      float z=sqrt(1.0-r*r); float li=0.6+0.55*z+0.35*pow(max(0.0,dot(normalize(vec3(d.x*-2.0,d.y*2.0,z)),normalize(vec3(-0.4,0.5,0.75)))),8.0);
      gl_FragColor = vec4(pow(vC*li, vec3(2.2)), 1.0);
      #include <colorspace_fragment>
    }`});

const AIR_IN = [0.62, 0.9, 1.0], AIR_OUT = [1.0, 0.72, 0.3], BLUE = [0.2, 0.36, 1.0], RED = [1.0, 0.16, 0.12], PURPLE = [0.6, 0.22, 0.85];
function place(P, i) {
  const T = P.T, k = P.node[i], q = T.par[k], u = P.u[i];
  const ax = T.p[3 * k], ay = T.p[3 * k + 1], az = T.p[3 * k + 2];
  let x = ax, y = ay, z = az, r = T.r[k];
  if (q >= 0) { x = T.p[3 * q] + (ax - T.p[3 * q]) * u; y = T.p[3 * q + 1] + (ay - T.p[3 * q + 1]) * u; z = T.p[3 * q + 2] + (az - T.p[3 * q + 2]) * u; r = T.r[q] + (T.r[k] - T.r[q]) * u; }
  const rr = Math.min(r, 0.9) * 0.55;
  P.pos[3 * i] = x + P.off[3 * i] * rr; P.pos[3 * i + 1] = y + P.off[3 * i + 1] * rr; P.pos[3 * i + 2] = z + P.off[3 * i + 2] * rr; P.lc[i] = T.l[k];
}
// with a breathing tube in the picture (airview.js) no dot is shown where no air runs: beside the tube, or in the lung that it does not reach
const seat = (P, i) => { place(P, i); if (F.hide && F.hide(P.lc[i], P.pos[3 * i], P.pos[3 * i + 1])) P.pos[3 * i + 1] = -999; };
const setCol = (P, i, c, k = 1) => { P.col[3 * i] = c[0] * k; P.col[3 * i + 1] = c[1] * k; P.col[3 * i + 2] = c[2] * k; };
function hide(P, i) { P.on[i] = 0; P.pos[3 * i + 1] = -999; }
// move one particle by ds cm along its tree; returns false when it has left the tree (reached a tip or the root)
function advance(P, i, ds, W) {
  const T = P.T; let k = P.node[i], u = P.u[i], guard = 0;
  while (guard++ < 40) {
    const L = T.len[k] || 0.01;
    if (P.dir[i] > 0) { u += ds / L; if (u < 1) break; ds = (u - 1) * L; if (!T.kids[k].length) return false; k = pickKid(T, k, W); u = 0; }
    else { u -= ds / L; if (u > 0) break; ds = -u * L; const q = T.par[k]; if (q < 0 || T.par[q] < 0) return false; k = q; u = 1; }
  }
  P.node[i] = k; P.u[i] = u; return true;
}

function stepAir(P, dt) {
  const V = VQ.V, q = Sx.Q || 0, insp = q > 0.02, exp = q < -0.02;
  const blocked = Sx.intubated && (Sx.ett.pos === 'out' || Sx.ett.pos === 'eso');
  const v = clamp(Math.abs(q), 0, 1.6) * 34 + 1.5;                    // cm/s on screen: about one second from mouth to lobe at peak flow
  const want = insp || exp ? (blocked ? 0.04 : 1) : 0.25, T = P.T;
  let spawn = Math.ceil(P.n * dt * (insp || exp ? 1.6 : 0.3));
  for (let i = 0; i < P.n; i++) {
    if (!P.on[i]) {
      if (spawn > 0 && Math.random() < want) { spawn--;
        if (insp || (!exp && Math.random() < 0.5)) { P.dir[i] = 1; P.node[i] = T.kids[T.roots[0]][0] ?? T.roots[0]; P.u[i] = Math.random() * 0.5; setCol(P, i, AIR_IN); }
        else { const tp = pickTip(T, V); P.dir[i] = -1; P.node[i] = tp; P.u[i] = 1; P.lob[i] = T.l[tp]; setCol(P, i, AIR_OUT); }
        P.on[i] = 1; seat(P, i); }
      continue;
    }
    // a dot keeps its direction for the whole breath phase: when the flow turns, it turns
    if (insp && P.dir[i] < 0) { P.dir[i] = 1; setCol(P, i, AIR_IN); } else if (exp && P.dir[i] > 0) { P.dir[i] = -1; setCol(P, i, AIR_OUT); }
    const lb = T.l[P.node[i]], vk = lb < 5 ? clamp(V[lb], 0.03, 1.3) : 1;
    if (!advance(P, i, v * dt * (0.55 + 0.45 * vk) * (0.7 + 0.6 * Math.abs(P.off[3 * i])), V)) { hide(P, i); continue; }
    seat(P, i);
  }
}
function stepBlood(PA, PV, dt) {
  const Q = VQ.Q, V = VQ.V, hr = clamp(Sx.HR || 70, 20, 220);
  F.beat = (F.beat + dt * hr / 60) % 1;
  const co = Sx.arrest ? 0 : clamp((Sx.CO || 5) / 5, 0.15, 1.8);
  const pulse = 0.35 + 1.5 * Math.exp(-Math.pow((F.beat - 0.18) / 0.13, 2)), v = 13 * co;
  let T = PA.T, spawn = Math.ceil(PA.n * dt * 1.3 * co);
  for (let i = 0; i < PA.n; i++) {
    if (!PA.on[i]) { if (spawn > 0 && co > 0) { spawn--; PA.on[i] = 1; PA.dir[i] = 1; PA.node[i] = T.roots[0]; PA.u[i] = Math.random(); setCol(PA, i, BLUE, 0.8 + 0.3 * Math.random()); place(PA, i); } continue; }
    const k = PA.node[i], lb = T.l[k]; let slow = 1;
    if (lb < 5) slow = clamp(Q[lb], 0.02, 1.5); else slow = clamp(share(T, k, Q) / Math.max(1, share(T, k, [1, 1, 1, 1, 1])), 0.05, 1.5);
    if (!advance(PA, i, v * pulse * dt * (0.35 + 0.65 * slow) * (0.6 + 0.8 * Math.abs(PA.off[3 * i + 1])), Q)) { hide(PA, i); continue; }
    place(PA, i);
  }
  T = PV.T; spawn = Math.ceil(PV.n * dt * 1.3 * co);
  for (let i = 0; i < PV.n; i++) {
    if (!PV.on[i]) { if (spawn > 0 && co > 0) { spawn--; const tp = pickTip(T, Q), lb = T.l[tp]; PV.on[i] = 1; PV.dir[i] = -1; PV.node[i] = tp; PV.u[i] = 1; PV.lob[i] = lb;
      const ox = clamp(V[lb] / Math.max(Q[lb], 0.08) * 1.6 - 0.1, 0, 1) * clamp((Sx.SaO2 || 0.97) * 1.05, 0.6, 1);       // well ventilated lobe: red. Blood that passed airless lung stays dark
      setCol(PV, i, [PURPLE[0] + (RED[0] - PURPLE[0]) * ox, PURPLE[1] + (RED[1] - PURPLE[1]) * ox, PURPLE[2] + (RED[2] - PURPLE[2]) * ox], 0.85 + 0.25 * Math.random()); place(PV, i); } continue; }
    if (!advance(PV, i, v * (0.7 + 0.3 * pulse) * dt * (0.6 + 0.8 * Math.abs(PV.off[3 * i + 1])), Q)) { hide(PV, i); continue; }
    place(PV, i);
  }
}

let tubes0 = null, see0 = null, legend = null;
function tubesClear(on) {
  // the tube walls turn to glass while flow is shown, so the moving air and blood inside can be seen
  const want = {air:F.air, trach:F.air, pa:F.blood, pv:F.blood};
  for (const k in want) { const m = C.matFor(k); const w = on && want[k]; m.transparent = w; m.opacity = w ? 0.34 : 1; m.depthWrite = !w; m.needsUpdate = true; }
}
function legendBox() {
  if (legend) return legend;
  legend = document.createElement('div'); legend.id = 'flowkey';
  const css = document.createElement('style');
  css.textContent = '#flowkey{position:absolute;left:10px;bottom:44px;z-index:6;max-width:min(300px,62%);background:rgba(8,14,22,.86);border:1px solid #27455c;border-radius:10px;padding:7px 9px;font-size:12.5px;line-height:1.35;color:#dbe7f0;pointer-events:auto}' +
    '#flowkey b{color:#fff}#flowkey i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}#flowkey .r{display:block}#flowkey .w{color:#ffd27a;margin-top:3px;display:block}#flowkey .x{position:absolute;right:4px;top:0;background:none;border:0;color:#9db3c4;font-size:16px;cursor:pointer;padding:2px 6px}' +
    '@media(max-width:700px){#flowkey{font-size:13px;bottom:40px;max-width:74%}}';
  if (matchMedia('(max-width: 700px)').matches) legend.classList.add('min');   // phones: folded until tapped, so it does not cover the picture
  document.head.append(css); document.getElementById('stage').append(legend);
  legend.addEventListener('click', e => { if (e.target.classList.contains('x')) legend.classList.toggle('min'); renderLegend(true); });
  return legend;
}
const pct = x => Math.round(clamp(x, 0, 2) * 100);
let lastKey = '';
function renderLegend(force) {
  const el = legendBox(); el.style.display = F.air || F.blood ? '' : 'none'; if (!F.air && !F.blood) return;
  const V = VQ.V, Q = VQ.Q, notes = [];
  for (let k = 0; k < 5; k++) {
    if (F.air && V[k] < 0.35) notes.push(`${LOBES[k]}: little air gets in (${pct(V[k])}%)`);
    if (F.blood && Q[k] < 0.35) notes.push(`${LOBES[k]}: little blood gets through (${pct(Q[k])}%): wasted breath (dead space)`);
    else if (F.blood && V[k] < 0.35 && Q[k] > 0.3) notes.push(`${LOBES[k]}: blood passes airless lung and returns dark (shunt)`);
  }
  if (F.blood && Sx.arrest) notes.unshift('No heartbeat: the blood has stopped');
  const key = [F.air, F.blood, el.classList.contains('min'), notes.join('|')].join('~'); if (key === lastKey && !force) return; lastKey = key;
  if (el.classList.contains('min')) { el.innerHTML = '<button class="x" aria-label="Show the flow key">▸</button><b style="padding-right:18px">Flow key' + (notes.length ? ' ⚠' : '') + '</b>'; return; }
  const dot = c => `<i style="background:rgb(${c.map(x => Math.round(x * 255)).join(',')})"></i>`;
  el.innerHTML = '<button class="x" aria-label="Fold the flow key">▾</button>' +
    (F.air ? `<span class="r">${dot(AIR_IN)}<b>Air in</b> (breathing in)</span><span class="r">${dot(AIR_OUT)}<b>Air out</b>, carrying CO₂</span>` : '') +
    (F.blood ? `<span class="r">${dot(BLUE)}<b>Blue blood</b> out to the lungs (arteries)</span><span class="r">${dot(RED)}<b>Red blood</b> back to the heart (veins)</span><span class="r">${dot(PURPLE)}<b>Dark blood</b> that met no air (shunt)</span>` : '') +
    notes.slice(0, matchMedia('(max-width: 700px)').matches ? 2 : 4).map(n => `<span class="w">⚠ ${n}</span>`).join('');
}

async function load() {
  if (F.ready || F.loading) return F.loading;
  F.loading = (async () => {
    const d = await (await fetch(new URL('flowpaths.json?v=1', import.meta.url))).json();
    const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches, k = phone ? 0.55 : 1;
    F.trees = {air:prep(d.air), pa:prep(d.pa), pv:prep(d.pv)};
    const mat = MAT(); F.mat = mat;
    F.sets = {air:makeSet(F.trees.air, Math.round(1500 * k), 0.36), pa:makeSet(F.trees.pa, Math.round(1500 * k), 0.32), pv:makeSet(F.trees.pv, Math.round(1300 * k), 0.32)};
    F.pts = {};
    for (const key in F.sets) { const P = F.sets[key]; for (let i = 0; i < P.n; i++) hide(P, i); const m = new THREE.Points(P.geo, mat); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; m.userData.flow = key; C.get().root.add(m); F.pts[key] = m; }
    F.ready = true;
  })();
  return F.loading;
}
export async function setFlow(kind, on) {
  await load();
  const was = F.air || F.blood;
  F[kind] = on === undefined ? !F[kind] : !!on;
  const any = F.air || F.blood;
  if (any && !was) { see0 = S.see; if (!S.see && !S.cut.on) { S.see = true; C.applyVis(); } }
  if (!any && was && see0 === false && S.see) { S.see = false; C.applyVis(); }
  F.pts.air.visible = F.air; F.pts.pa.visible = F.pts.pv.visible = F.blood;
  tubesClear(true); renderLegend(true);
  for (const k of ['air', 'blood']) { const b = document.getElementById('t-flow' + k); if (b) b.setAttribute('aria-pressed', F[k] ? 'true' : 'false'); }
  window.dispatchEvent(new CustomEvent('lung-flow', {detail:{air:F.air, blood:F.blood}}));
  return F[kind];
}
let legT = 0;
export function flowTick(dt) {
  if (!F.ready || !(F.air || F.blood)) return;
  const r = C.get().renderer, cam = C.get().camera; const hpx = r.domElement.height;
  F.mat.uniforms.uPx.value = hpx / (2 * Math.tan(cam.fov * Math.PI / 360));
  dt = Math.min(dt, 0.08);
  if (F.air) { stepAir(F.sets.air, dt); const g = F.sets.air.geo.attributes; g.position.needsUpdate = g.aCol.needsUpdate = g.aLob.needsUpdate = true; }
  if (F.blood) { stepBlood(F.sets.pa, F.sets.pv, dt); for (const k of ['pa', 'pv']) { const g = F.sets[k].geo.attributes; g.position.needsUpdate = g.aCol.needsUpdate = g.aLob.needsUpdate = true; } }
  legT += dt; if (legT > 0.6) { legT = 0; renderLegend(); }
}
export const flowState = () => ({air:F.air, blood:F.blood, ready:F.ready,
  count:F.ready ? Object.fromEntries(Object.entries(F.sets).map(([k, P]) => [k, P.on.reduce((a, b) => a + b, 0)])) : null});
