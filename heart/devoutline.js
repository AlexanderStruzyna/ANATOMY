// How devices, lines and drains stand out in the heart simulator: a glowing outline round the edge only, never a glow over
// the device itself, so steel looks like steel and a catheter like a catheter.
// Per device part:
//  - an outline in the device's color: a crisp line, then two softer rings that fade out (drawn once per pixel with a
//    stencil bit, outside the silhouette of all shown devices, so crossing leads get one clean contour);
//  - a copy of the part in its own color with normal shading, drawn over the tissue, so it can be followed inside the heart.
// Uses stencil bit 7, like selglow.js, and clears it before and after: the cut faces use bits 0-6.
import {THREE, get} from './core.js?v=1223';
const BIT = 0x80, RINGS = [[2.2, 1], [4.6, 0.42], [8, 0.16]];   // [pixels out from the edge, opacity]
const parts = [], wipes = [], all = [];   // all: [device key, mesh] of every device mesh
let framedNow = null;
const res = {value:new THREE.Vector2(1, 1)};
const clip = () => window.__X3D?.clip || null;
const KEEP = THREE.KeepStencilOp, SET = THREE.ReplaceStencilOp;

function wipe(order) {   // full-screen pass that clears the stencil bit and draws nothing
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.ShaderMaterial({vertexShader:'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader:'void main(){ gl_FragColor = vec4(0.0); }',
    transparent:true, depthTest:false, depthWrite:false, colorWrite:false, stencilWrite:true, stencilWriteMask:BIT, stencilRef:0, stencilFunc:THREE.AlwaysStencilFunc, stencilZPass:SET, stencilZFail:SET, stencilFail:SET});
  const o = new THREE.Mesh(g, m); overlay(o, order); get().root.add(o); wipes.push(o);
}
function overlay(o, order) { o.renderOrder = order; o.raycast = () => {}; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.name = 'device overlay';   // 'device': anat3d.js adds no tissue relief to it
  o.userData = {ghost:true, selglowOv:true}; return o; }

// Grafts lie on the surface like any other vessel: no copy through the walls, the outline only where the graft can be seen, and it rides on the beating wall with it
const SURFACE = {cabg:1};
function ride(m, key) { const old = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { old?.call(m, sh, r); const D = window.__X3D.deform; Object.assign(sh.uniforms, D.U); sh.vertexShader = D.glsl + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAw = aw; vOP = position; transformed = deform(position);'); };
  m.customProgramCacheKey = () => key; m.depthTest = true; return m; }
function markMat() {
  return new THREE.MeshBasicMaterial({side:THREE.DoubleSide, transparent:true, depthTest:false, depthWrite:false, colorWrite:false, clippingPlanes:clip(),
    stencilWrite:true, stencilWriteMask:BIT, stencilRef:BIT, stencilFunc:THREE.AlwaysStencilFunc, stencilZPass:SET, stencilZFail:SET, stencilFail:SET});
}
function ringMat(col, i) {
  const w = {value:0};
  const m = new THREE.MeshBasicMaterial({color:col, side:THREE.DoubleSide, transparent:true, opacity:RINGS[i][1], depthTest:false, depthWrite:false, toneMapped:false, clippingPlanes:clip(),
    stencilWrite:true, stencilWriteMask:BIT, stencilFuncMask:BIT, stencilRef:0, stencilFunc:THREE.EqualStencilFunc, stencilZPass:THREE.InvertStencilOp, stencilZFail:KEEP, stencilFail:KEEP});
  m.onBeforeCompile = sh => { sh.uniforms.uPx = w; sh.uniforms.uRes = res;
    sh.vertexShader = 'uniform float uPx;\nuniform vec2 uRes;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec2 oD = (projectionMatrix * vec4(normalize(normalMatrix * normal), 0.0)).xy; float oL = length(oD);
      if (oL > 1e-5) gl_Position.xy += oD / oL * uPx * 2.0 / uRes * gl_Position.w;`); };
  m.customProgramCacheKey = () => 'devoutline'; m.userData.w = w;
  return m;
}
// the device's own color and shading. It is squeezed into the front of the depth range: always in front of the tissue, while
// the parts of the device still cover each other correctly
function bodyMat(src) {
  const see = src.transparent && src.opacity < 1;
  const m = new THREE.MeshStandardMaterial({color:src.color ? src.color.clone() : 0xffffff, roughness:src.roughness ?? 0.4, metalness:Math.min(src.metalness ?? 0, 0.6), wireframe:!!src.wireframe,
    side:src.side, transparent:true, depthWrite:!see, clippingPlanes:clip()});
  m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'devbody';   // its own hook: animlook.js then leaves this copy alone
  m.userData.k = see ? src.opacity * 0.6 : 1;
  return m;
}
const front = function (r) { const gl = r.getContext(); gl.depthRange(0, 0.05); }, back = function (r) { const gl = r.getContext(); gl.depthRange(0, 1); };

// boxes and discs have hard edges, where each face would push its own piece of the ring away: point the ring straight out from the middle instead
function ringGeo(g) {
  if (!/^(Box|Cylinder|Extrude)/.test(g.type)) return null;
  const c = g.clone(), p = c.attributes.position, n = c.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
  return c;
}
const THIN = {tavr:0.4};   // a fine mesh: full-width rings would fill its holes

// k: device key, g: its group, colorOf(mesh): outline color of that part
export function addOutline(k, g, colorOf) {
  if (!wipes.length) { wipe(21); wipe(21.9); }
  const ms = []; g.traverse(o => { if (o.isMesh && o.userData.name && !o.userData.ghost) ms.push(o); });
  for (const m of ms) all.push([k, m]);
  if (k === 'pads') return;   // on the skin, never hidden
  for (const m of ms) {
    const col = colorOf(m), src = Array.isArray(m.material) ? m.material[0] : m.material;
    const rg = ringGeo(m.geometry), mk = (mat, order, geo) => { const o = overlay(new THREE.Mesh(geo || m.geometry, mat), order); (m.parent || g).add(o); return o; };
    const top = SURFACE[k]; if (top && !src.userData.graft) continue;      // the stitches and clips of a graft need no outline of their own
    const body = top ? null : mk(bodyMat(src), src.transparent ? 22.1 : 22); if (body) { body.onBeforeRender = front; body.onAfterRender = back; }
    parts.push({k, g, m, body, mark:mk(top ? ride(markMat(), 'devmarkride') : markMat(), 21.2), rings:RINGS.map((_, i) => mk(top ? ride(ringMat(col, i), 'devringride') : ringMat(col, i), 21.4 + i * 0.1, rg)), own:!!rg});
  }
}
// st: {framed: device shown in its best view, hi: device just picked, tapped: device with the selection outline, off: highlights off, see: see-through}
export function outlineFrame(st) {
  const c = get().renderer.domElement; res.value.set(Math.max(1, c.clientWidth), Math.max(1, c.clientHeight));
  const beat = 1 + 0.18 * Math.sin(performance.now() / 420), main = st.framed || st.hi; let any = false;
  // while one device is framed the others step aside (a camera layer nothing draws), without touching what the case has switched on
  if (framedNow !== (st.framed || null)) { framedNow = st.framed || null; for (const [k, m] of all) m.layers.set(framedNow && k !== framedNow ? 30 : 0); }
  for (const p of parts) {
    if (!p.g.visible) continue;
    const mine = p.k === main, line = !st.off && p.m.visible && p.k !== st.tapped && (!st.framed || mine);
    any ||= line; p.mark.visible = line;
    p.rings.forEach((r, i) => { r.visible = line; r.material.userData.w.value = RINGS[i][0] * (mine ? (i ? beat : 1) * 1.1 : 0.8) * (THIN[p.k] || 1); });
    if (p.body) { p.body.visible = p.m.visible && (!st.framed || mine) && (!st.off || mine);
    p.body.material.opacity = p.body.material.userData.k * (mine ? (st.see || st.framed ? 0.92 : 0.7) : st.see ? 0.7 : 0.45); }
    for (const o of p.body ? [p.body, p.mark, ...p.rings] : [p.mark, ...p.rings]) { if (o.geometry !== p.m.geometry && !(p.own && p.rings.includes(o))) o.geometry = p.m.geometry; o.position.copy(p.m.position); o.quaternion.copy(p.m.quaternion); o.scale.copy(p.m.scale); }
  }
  for (const w of wipes) w.visible = any;
}
