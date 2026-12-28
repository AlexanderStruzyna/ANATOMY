// Core viewer: loads the BodyParts3D meshes, materials, layers, picking, camera views, X-ray and cutaway.
// Designed to extend to other body systems later: each part has a system category (c) and layers are data driven.
import * as THREE from './three.module.min.js';

// selection glow (shared selglow.js): the tapped part pulses cyan with an outline ring and a see-through ghost
let GLOW = null;
export function glow(x, o) { if (!GLOW && window.SelGlow) GLOW = window.SelGlow(THREE, {kick: () => { S.dirty = true; }}); if (!GLOW) return; if (x) GLOW.show(x, o); else GLOW.clear(); }
const glowHit = (o, skin) => glow(o && !skin ? o : null, o && /ves|nerve|duct|vessel|art|vein/.test(JSON.stringify(Object.keys(o.userData || {}))) ? {px:4.5} : undefined);
import {OrbitControls} from './OrbitControls.js?v=662';
export {THREE};

export const LAYERS = [
  {id:'skin', name:'Skin', on:false, op:0.32},
  {id:'muscle', name:'Muscles', on:true, op:1},
  {id:'connective', name:'Tendons, ligaments and fascia', on:true, op:1},
  {id:'cartilage', name:'Cartilage and discs', on:true, op:1},
  {id:'bone', name:'Bones', on:true, op:1},
  {id:'lig', name:'Joint ligaments and capsules (drawn)', on:true, op:1},
  {id:'nerve', name:'Nerves (drawn)', on:true, op:1},
  {id:'artery', name:'Arteries (drawn)', on:true, op:1},
  {id:'vein', name:'Veins (drawn)', on:false, op:1},
  {id:'bursa', name:'Bursae and fat pads (drawn)', on:true, op:1},
  {id:'organ', name:'Eyes, ears, glands and sinuses', on:true, op:1},
  {id:'fx', name:'Injury markers and hardware', on:true, op:1},
];
export const S = {parts:[], byId:{}, meshes:[], layer:{}, hidden:new Set(), iso:null, xray:false, picked:null,
  clip:{on:false, axis:'x', pos:0}, listeners:{}, dirty:true};
for (const l of LAYERS) S.layer[l.id] = {on:l.on, op:l.op};

export const on = (ev, fn) => (S.listeners[ev] ||= []).push(fn);
export const emit = (ev, d) => (S.listeners[ev] || []).forEach(f => f(d));
export const redraw = () => { S.dirty = true; };

const COL = {bone:0xe6dcc4, muscle:0x9e372e, connective:0xe4ddcf, cartilage:0xbfd6dc, skin:0xd9a68c, organ:0xf2efe8, lig:0xeae4d4};

let renderer, scene, camera, controls, clipPlane, xrayBone, xraySoft, xrayHw, fxGroup, light;
export const get = () => ({renderer, scene, camera, controls, fxGroup});

function boneMat() {
  const m = new THREE.MeshStandardMaterial({color:COL.bone, roughness:0.62, metalness:0, side:THREE.DoubleSide});
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb = vec3(0.58,0.24,0.19);');
  };
  m.customProgramCacheKey = () => 'bone';
  return m;
}
export const RIM = {value:0.55};
const TENCOL = {value:new THREE.Color(0xe6e1d3)};   // glistening white-cream of tendon and aponeurosis
const SHOW = {value:new THREE.Vector2(1, 1)};         // are the muscles and the tendons switched on
function muscleMat(axis, hue) {
  const c = new THREE.Color(COL.muscle); c.offsetHSL(hue, 0, hue * 0.6);
  const m = new THREE.MeshStandardMaterial({color:c, roughness:0.48, metalness:0, side:THREE.DoubleSide});
  const a = new THREE.Vector3(1, 0, 0); if (Math.abs(axis.x) > 0.8) a.set(0, 1, 0);
  const u = new THREE.Vector3().crossVectors(axis, a).normalize(), v = new THREE.Vector3().crossVectors(axis, u).normalize();
  m.userData.u = u; m.userData.v = v;
  m.onBeforeCompile = sh => {
    sh.uniforms.uU = {value:u, r3dOwn:true}; sh.uniforms.uV = {value:v, r3dOwn:true}; sh.uniforms.uShow = SHOW;      // r3dOwn: not used in the real3d.js look, so muscles can be drawn together
    sh.vertexShader = 'attribute float aT; varying float vT; varying vec3 vOP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOP = position; vT = aT;');
    sh.fragmentShader = 'varying vec3 vOP; varying float vT; uniform vec3 uU; uniform vec3 uV; uniform vec2 uShow;\nfloat sNoise(float x) { float i = floor(x), f = fract(x); return mix(fract(sin(i * 12.9898) * 43758.5453), fract(sin((i + 1.0) * 12.9898) * 43758.5453), f * f * (3.0 - 2.0 * f)); }\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
#ifdef R3D_TONE
       float q1 = vR3dP.x, q2 = vR3dP.z;                 // across the fibers, from real3d.js
       float qs = q1 + q2*0.7, tk = smoothstep(0.3, 0.6, vT + 0.2*sNoise(qs*4.0) + 0.14*sNoise(qs*13.0 + 5.0) - 0.17);      // strands of red run out into the white
#else
       float q1 = dot(vOP,uU), q2 = dot(vOP,uV), tk = smoothstep(0.3, 0.6, vT);
#endif
       if (uShow.x < 0.5) {                                // muscles hidden: the tendon ends in strands of uneven length, all of it tendon
         float sa = q1 + q2*0.7, sb = q1*0.6 - q2;        // smooth from strand to strand, so that every strand ends in a point
         if (vT < 0.32 + 0.22*sNoise(sb*1.6 + 5.0) + 0.16*sNoise(sa*5.0) + 0.08*sNoise(sa*16.0 + 9.0)) discard; tk = 1.0;
       }
       if (tk > 0.5 && uShow.y < 0.5) discard;
#ifdef R3D_TONE
 #define R3D_SOFT tk   // real3d.js draws the fibers; on tendon they are finer and paler
       diffuseColor.rgb = mix(diffuseColor.rgb, uTenCol, tk);
#else
       float a1 = q1*9.0, a2 = q2*9.0;
       float st = 0.5+0.5*sin(a1+1.7*sin(a2*0.37))*sin(a2*1.13+0.8*sin(a1*0.41));
       diffuseColor.rgb *= 0.86 + 0.2*st*(1.0-tk);
       diffuseColor.rgb = mix(diffuseColor.rgb, uTenCol * (0.93 + 0.1*sin(q1*30.0)), tk);
#endif
       if(!gl_FrontFacing) diffuseColor.rgb *= 0.55;`).replace('#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
       float rimK = 1.0 - abs(dot(normal, normalize(vViewPosition)));
       diffuseColor.rgb *= 1.0 - uRim * smoothstep(0.55, 0.98, rimK);`);
    sh.fragmentShader = 'uniform float uRim; uniform vec3 uTenCol;\n' + sh.fragmentShader;
    sh.uniforms.uRim = RIM; sh.uniforms.uTenCol = TENCOL;
  };
  m.customProgramCacheKey = () => 'muscle';
  return m;
}
function plainMat(c, rough = 0.4) {
  return new THREE.MeshStandardMaterial({color:c, roughness:rough, metalness:0, side:THREE.DoubleSide});
}
function xrayMat(strength, tint) {
  return new THREE.ShaderMaterial({
    uniforms:{uS:{value:strength}, uC:{value:new THREE.Color(tint)}},
    vertexShader:`#include <common>\n#include <clipping_planes_pars_vertex>\nvarying vec3 vN; varying vec3 vV;
      void main(){ vec4 mvPosition = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mvPosition.xyz);
      gl_Position = projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}`,
    fragmentShader:`#include <common>\n#include <clipping_planes_pars_fragment>\nuniform float uS; uniform vec3 uC; varying vec3 vN; varying vec3 vV;
      void main(){\n#include <clipping_planes_fragment>\n float f = 1.0-abs(dot(normalize(vN),normalize(vV)));
      float i = uS*(0.16+0.84*pow(f,1.6)); gl_FragColor = vec4(uC*i,1.0); }`,
    transparent:true, depthWrite:false, depthTest:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, clipping:true});
}

export function principal(pos) {
  // PCA of a Float32Array of xyz; returns {c, axis, len}
  const n = pos.length / 3, c = new THREE.Vector3();
  for (let i = 0; i < n; i++) { c.x += pos[i*3]; c.y += pos[i*3+1]; c.z += pos[i*3+2]; }
  c.divideScalar(n);
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;
  for (let i = 0; i < n; i++) { const x=pos[i*3]-c.x, y=pos[i*3+1]-c.y, z=pos[i*3+2]-c.z; xx+=x*x; xy+=x*y; xz+=x*z; yy+=y*y; yz+=y*z; zz+=z*z; }
  let v = new THREE.Vector3(0.3, 1, 0.2).normalize();
  for (let k = 0; k < 40; k++) { v = new THREE.Vector3(xx*v.x+xy*v.y+xz*v.z, xy*v.x+yy*v.y+yz*v.z, xz*v.x+yz*v.y+zz*v.z).normalize(); }
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) { const d = (pos[i*3]-c.x)*v.x + (pos[i*3+1]-c.y)*v.y + (pos[i*3+2]-c.z)*v.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  return {c, axis:v, lo, hi, len:hi - lo};
}

export async function load(onProgress) {
  const meta = await (await fetch('meta.json?v=662')).json();
  let buf = null;
  // compressed pack first (about half the download); the .bin and the packed .js stay as fallbacks
  try { buf = await (await import('./meshpack.js?v=662')).unpackMesh('body.mpk?v=2', onProgress); } catch (e) { console.warn('mesh pack', e); buf = null; }
  if (!buf) {
    let res = null;
    try { res = await fetch('body.bin?v=24'); if (!res.ok) res = null; } catch (e) { res = null; }
    if (!res) {   // packed copy (gzip + base64) for hosts that cannot serve .bin files
      onProgress(0.2);
      const b64 = (await import('./body.js?v=32')).default; onProgress(0.6);
      const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      res = new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')));
    }
    const total = +res.headers.get('content-length') || 8606916;
    if (res.body && res.body.getReader) {
      const rd = res.body.getReader(), chunks = []; let got = 0;
      for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress(Math.min(1, got / total)); }
      buf = new Uint8Array(got); let o = 0; for (const ch of chunks) { buf.set(ch, o); o += ch.length; }
      buf = buf.buffer;
    } else buf = await res.arrayBuffer();
  }
  let off = 0;
  for (const p of meta) {
    const q = new Uint16Array(buf, off, p.v * 3); off += p.v * 6;
    const idx = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
    const pos = new Float32Array(p.v * 3), s = [0,1,2].map(k => (p.hi[k] - p.lo[k]) / 65535);
    for (let i = 0; i < p.v; i++) {
      const x = p.lo[0] + q[i*3] * s[0], y = p.lo[1] + q[i*3+1] * s[1], z = p.lo[2] + q[i*3+2] * s[2];
      pos[i*3] = x * 0.1; pos[i*3+1] = z * 0.1; pos[i*3+2] = -y * 0.1;   // mm -> cm, z-up -> y-up, anterior = +z
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    const part = {id:p.id, name:p.n, c:p.c, geo:g, box:g.boundingBox.clone()};
    part.center = part.box.getCenter(new THREE.Vector3());
    const ln = p.n.toLowerCase();
    part.side = /\bright\b/.test(ln) ? 'R' : /\bleft\b/.test(ln) ? 'L' : 'M';
    part.base = ln.replace(/\b(right|left)\b ?/g, '').replace(/\s+/g, ' ').trim();
    S.parts.push(part); S.byId[p.id] = part;
  }
  // tendon portions of each muscle (precomputed per vertex: thin parts near the muscle ends)
  try {
    const {default:b64, FLAT} = await import('./tendon.js?v=662');
    const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const w = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    let o = 0;
    for (const part of S.parts) { if (part.c !== 'muscle') continue; const n = part.geo.attributes.position.count, a = new Float32Array(n); let t = 0;
      for (let i = 0; i < n; i++) { a[i] = w[o + i] / 255; if (a[i] > 0.5) t++; } o += n;
      part.geo.setAttribute('aT', new THREE.BufferAttribute(a, 1)); part.ten = t > 8 && !FLAT.has(part.id); }
  } catch (e) { console.warn('tendon data', e); }
  for (const part of S.parts) if (part.c === 'muscle' && !part.geo.attributes.aT) part.geo.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(part.geo.attributes.position.count), 1));
}

export function build(canvas) {
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); import('./perf.js?v=662').then(m => m.tune(renderer, () => { S.dirty = true; })).catch(() => {});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.localClippingEnabled = true;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0e1217);
  camera = new THREE.PerspectiveCamera(32, 1, 1, 2000);
  controls = new OrbitControls(camera, canvas);
  window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw:redraw};   // hook for the shared extra anatomy and realism module (anat3d.js)
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.minDistance = 2.5; controls.maxDistance = 600;
  controls.zoomToCursor = true; controls.screenSpacePanning = true; controls.enablePan = true; controls.panSpeed = 1.1;   // zoom toward the pointer; right-drag or two fingers to move
  controls.addEventListener('change', redraw);
  scene.add(new THREE.HemisphereLight(0xf4f1ec, 0x3a2b28, 0.85));
  light = new THREE.DirectionalLight(0xffffff, 1.6); light.position.set(60, 120, 160); scene.add(light);
  const rim = new THREE.DirectionalLight(0x9fc6ff, 0.55); rim.position.set(-120, 60, -140); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe2cc, 0.35); fill.position.set(-80, -40, 120); scene.add(fill);
  camera.add(new THREE.PointLight(0xffffff, 0.25, 0, 0)); scene.add(camera);
  clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  xrayBone = xrayMat(0.62, 0xdfe9f2); xraySoft = xrayMat(0.07, 0xb9c8d6); xrayHw = xrayMat(1.6, 0xffffff);
  fxGroup = new THREE.Group(); fxGroup.name = 'fx'; scene.add(fxGroup);

  for (const p of S.parts) {
    let mat;
    if (p.c === 'bone') mat = boneMat();
    else if (p.c === 'muscle') {
      const pc = principal(p.geo.attributes.position.array);
      mat = muscleMat(pc.axis, ((p.id.charCodeAt(5) * 37 + p.id.length * 13) % 21 - 10) / 600);
    } else if (p.c === 'skin') mat = plainMat(COL.skin, 0.55);
    else if (p.c === 'cartilage') mat = plainMat(COL.cartilage, 0.28);
    else if (p.c === 'organ') mat = plainMat(COL.organ, 0.2);
    else mat = plainMat(COL.connective, 0.32);
    mat.userData.base = mat.color.clone();
    const m = new THREE.Mesh(p.geo, mat);
    m.userData.part = p; p.mesh = m; p.mat = mat;
    if (p.c === 'skin') m.renderOrder = 10;
    scene.add(m); S.meshes.push(m);
  }
  setMuscleColors(S.mcol);
  applyLayers();
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);
  view('front', true);
  picking(canvas);
  const tick = () => {
    requestAnimationFrame(tick);
    if (tween) stepTween();
    controls.update();
    if (S.dirty) { S.dirty = false; renderer.render(scene, camera); }
  };
  tick();
}

function resize() {
  const el = renderer.domElement.parentElement, w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 42 : 32;
  camera.updateProjectionMatrix(); redraw();
}
export const resizeNow = resize;

// ---------- visibility, layers, materials ----------
export function setMatOpacity(mat, op) {
  mat.opacity = op; const tr = op < 0.999; mat.transparent = tr; mat.depthWrite = !tr || op > 0.6; mat.needsUpdate = true;
}
export function applyLayers() {
  for (const m of S.meshes) {
    const p = m.userData.part; let L = S.layer[p.c] || {on:true, op:1};
    if (p.c === 'muscle') { const Lm = S.layer.muscle, Lt = S.layer.connective;
      SHOW.value.set(Lm.on ? 1 : 0, Lt.on ? 1 : 0);
      L = Lm.on ? Lm : {on:Lt.on && !!p.ten, op:Lt.op}; }
    let vis = L.on && !S.hidden.has(p.id) && (!S.iso || S.iso.has(p.id));
    if (p.forceHide) vis = false;
    m.visible = vis;
    if (S.xray) {
      m.material = p.c === 'bone' ? xrayBone : (p.c === 'skin' ? xraySoft : xraySoft);
      if (p.c !== 'bone' && p.c !== 'skin' && !p.hl) m.visible = vis && p.c !== 'connective';
      if (p.hl && p.c !== 'bone') { m.material = p.xrHl ||= xrayMat(0.5, 0xff6a5a); }
    } else {
      m.material = p.mat;
      const op = Math.min(L.op, p.opOverride ?? 1);
      setMatOpacity(p.mat, op);
    }
  }
  fxGroup.traverse(o => {
    if (!o.isMesh) return;
    const L = S.layer[o.userData.layer || 'fx'];
    o.visible = !!(L && L.on) && !o.userData.off;
    const bs = o.userData.bones; if (bs && o.visible && (S.iso ? !bs.some(id => S.iso.has(id)) : bs.every(id => S.hidden.has(id)) || (S.way && o.userData.amb && !o.userData.hi && bs.filter(id => S.way.has(id)).length > bs.length * S.way.min))) o.visible = false;
    if (o.userData.mat) {
      if (S.xray) o.material = o.userData.hw ? xrayHw : o.userData.layer === 'bone' ? xrayBone : /muscle|cartilage|bursa|organ/.test(o.userData.layer) ? xraySoft : (o.userData.xr ||= xrayMat(o.userData.layer === 'lig' ? 0.18 : 0.35, o.userData.layer === 'lig' ? 0xcfe0ea : 0xff8f7a));
      else { o.material = o.userData.mat; setMatOpacity(o.material, Math.min(L ? L.op : 1, o.userData.op ?? 1)); }
    }
  });
  scene.background.set(S.xray ? 0x020304 : 0x0e1217);
  renderer.toneMapping = S.xray ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  redraw();
}
export function setXray(v) { S.xray = v; applyLayers(); emit('xray', v); }
export function setClip(on, axis, pos) {
  Object.assign(S.clip, {on, axis: axis ?? S.clip.axis, pos: pos ?? S.clip.pos});
  const n = {x:[-1,0,0], z:[0,0,-1], y:[0,-1,0]}[S.clip.axis];
  clipPlane.normal.set(...n);
  const b = bodyBox(), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
  const k = S.clip.axis, span = sz[k] / 2;
  // keeps points where p[k] < centre + pos*span
  clipPlane.constant = c[k] + S.clip.pos * span;
  renderer.clippingPlanes = on ? [clipPlane] : [];
  redraw();
}
let _bb;
export function bodyBox() {
  if (_bb) return _bb;
  _bb = new THREE.Box3();
  for (const p of S.parts) if (p.c !== 'skin') _bb.union(p.box);
  return _bb;
}

// ---------- name lookup ----------
const SIDEW = {R:'right', L:'left'};
export function find(base, side = 'R', opts = {}) {
  // base: plain name without side (e.g. 'femur', 'supraspinatus', 'third lumbar vertebra'). Returns matching parts.
  const b = base.toLowerCase();
  const exact = S.parts.filter(p => p.base === b && (p.side === side || p.side === 'M'));
  if (exact.length && !opts.loose) return exact;
  return S.parts.filter(p => (p.side === side || p.side === 'M') && (opts.re ? new RegExp(b).test(p.base) : p.base.includes(b)));
}
export const find1 = (base, side) => find(base, side)[0];

// landmark: point on/in part using fractions of the bbox of a y-slice (anatomical axes: med 0=lateral..1=medial, up, ant)
export function landmark(base, side, spec) {
  const p = typeof base === 'string' ? find1(base, side) : base;
  if (!p) return new THREE.Vector3();
  const pos = p.geo.userData.base || p.geo.attributes.position.array;
  const [y0, y1] = spec.sl || [0, 1], bb = p.box, H = bb.max.y - bb.min.y;
  const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9);
  const ya = bb.min.y + y0 * H, yb = bb.min.y + y1 * H;
  for (let i = 0; i < pos.length; i += 3) { const y = pos[i+1]; if (y < ya || y > yb) continue; lo.min(new THREE.Vector3(pos[i], y, pos[i+2])); hi.max(new THREE.Vector3(pos[i], y, pos[i+2])); }
  const [fm, fy, fa] = spec.f;
  const sgn = (p.side === 'L') ? 1 : -1;          // lateral is -x on the right side, +x on the left
  const fx = sgn < 0 ? fm : 1 - fm;                // fraction along +x
  const pt = new THREE.Vector3(lo.x + fx * (hi.x - lo.x), lo.y + fy * (hi.y - lo.y), lo.z + fa * (hi.z - lo.z));
  if (spec.snap) {
    let best = 1e18, bi = 0;
    for (let i = 0; i < pos.length; i += 3) { const d = (pos[i]-pt.x)**2 + (pos[i+1]-pt.y)**2 + (pos[i+2]-pt.z)**2; if (d < best) { best = d; bi = i; } }
    pt.set(pos[bi], pos[bi+1], pos[bi+2]);
  }
  if (spec.o) pt.add(new THREE.Vector3(sgn * spec.o[0], spec.o[1], spec.o[2]));
  return pt;
}

// ---------- camera ----------
let tween = null;
export function flyTo(target, dist, dir, instant) {
  const d = (dir || new THREE.Vector3(0, 0.08, 1)).clone().normalize();
  const to = {t:target.clone(), p:target.clone().add(d.multiplyScalar(dist))};
  if (instant) { controls.target.copy(to.t); camera.position.copy(to.p); controls.update(); redraw(); return; }
  tween = {t0:performance.now(), ft:controls.target.clone(), fp:camera.position.clone(), to};
}
function stepTween() {
  const k = Math.min(1, (performance.now() - tween.t0) / 650), e = k < 0.5 ? 2*k*k : 1 - (-2*k + 2)**2 / 2;
  controls.target.lerpVectors(tween.ft, tween.to.t, e); camera.position.lerpVectors(tween.fp, tween.to.p, e);
  redraw(); if (k >= 1) tween = null;
}
export const DIRS = {front:[0,0.06,1], back:[0,0.06,-1], right:[-1,0.06,0], left:[1,0.06,0], top:[0,1,0.02], below:[0,-1,0.02]};
let curRegion = null;
export function view(dir, instant) {
  const r = curRegion || REGIONS.whole;
  const v = new THREE.Vector3(...DIRS[dir]);
  flyTo(r.t(), r.d * fitK(), v, instant);
}
function fitK() { const a = camera.aspect || 1; return a < 0.8 ? 1.25 / Math.max(a, 0.45) * 0.75 : 1; }
const LM = (b, s, f, sl) => () => landmark(b, s, {f, sl});
export const REGIONS = {
  whole:{n:'Whole body', t:() => new THREE.Vector3(0, 86, 0), d:300},
  head:{n:'Skull and face', t:LM('frontal bone','M',[0.5,0.2,0.3]), d:77},
  cspine:{n:'Neck (cervical spine)', t:LM('fourth cervical vertebra','M',[0.5,0.5,0.5]), d:69},
  chest:{n:'Chest and ribs', t:LM('body of sternum','M',[0.5,0.5,0.0]), d:133},
  tlspine:{n:'Thoracolumbar spine', t:LM('first lumbar vertebra','M',[0.5,0.5,0.5]), d:121},
  pelvis:{n:'Pelvis and hips', t:LM('sacrum','M',[0.5,0.4,1]), d:133},
  shoulder:{n:'Shoulder', t:LM('humerus','R',[0.5,0.5,0.5],[0.9,1]), d:69},
  arm:{n:'Upper arm', t:LM('humerus','R',[0.5,0.5,0.5],[0.3,0.7]), d:89},
  elbow:{n:'Elbow', t:LM('humerus','R',[0.5,0.5,0.5],[0,0.06]), d:57},
  forearm:{n:'Forearm', t:LM('radius','R',[0.5,0.5,0.5],[0.3,0.7]), d:82},
  wrist:{n:'Wrist', t:LM('capitate','R',[0.5,0.5,0.5]), d:40},
  hand:{n:'Hand and fingers', t:LM('third metacarpal bone','R',[0.5,0.2,0.5]), d:51},
  hip:{n:'Hip', t:LM('femur','R',[0.5,0.5,0.5],[0.85,1]), d:73},
  thigh:{n:'Thigh', t:LM('femur','R',[0.5,0.5,0.5],[0.3,0.7]), d:121},
  knee:{n:'Knee', t:LM('femur','R',[0.5,0.5,0.5],[0,0.04]), d:62},
  leg:{n:'Lower leg', t:LM('tibia','R',[0.5,0.5,0.5],[0.3,0.7]), d:111},
  ankle:{n:'Ankle', t:LM('talus','R',[0.5,0.5,0.5]), d:48},
  foot:{n:'Foot and toes', t:LM('second metatarsal bone','R',[0.5,0.5,0.5]), d:57},
};
// centre the camera on a point (the injury itself) at a given distance
export function focusAt(p, d, dir) { curRegion = {t:() => p.clone(), d}; view(dir || 'front'); }
export function focus(key, side = 'R', dir, zoom = 1) {
  const r = REGIONS[key] || REGIONS.whole;
  curRegion = {t:() => { const v = r.t(); if (side === 'L' && Math.abs(v.x) > 2) v.x = -v.x; return v; }, d:r.d * zoom};
  view(dir || 'front');
}

// ---------- picking ----------
// move mode: one finger or the left mouse button slides the view instead of turning it
export function setMoveMode(on) {
  S.moveMode = on;
  controls.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; controls.mouseButtons.RIGHT = on ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN;
  controls.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
}
function picking(canvas) {
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  // double-click or double-tap: centre the view on that spot and move in closer
  const hitAt = e => { const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hs = ray.intersectObjects(S.meshes.filter(m => m.visible && (m.userData.part.c !== 'skin' || m.material.opacity > 0.5)), false).filter(h => !S.clip.on || clipPlane.distanceToPoint(h.point) >= -0.01); return hs[0]; };
  const centre = e => { const h = hitAt(e); if (!h) return; const d = camera.position.distanceTo(controls.target); flyTo(h.point, Math.max(controls.minDistance * 2, d * 0.6), camera.position.clone().sub(controls.target)); };
  canvas.addEventListener('dblclick', centre);
  let lastTap = null;
  canvas.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; const n = performance.now();
    if (lastTap && n - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { centre(e); lastTap = null; } else lastTap = {t:n, x:e.clientX, y:e.clientY}; });
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY, t:performance.now()}; });
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 600) return;
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const cand = S.meshes.filter(m => m.visible && (S.xray ? m.userData.part.c === 'bone' : (m.material.opacity > 0.2 || m.userData.part.c !== 'skin')));
    const fxc = []; fxGroup.traverse(o => { if (o.isMesh && o.visible && o.userData.pick) fxc.push(o); });
    const hits = ray.intersectObjects([...cand, ...fxc], false).filter(h => !S.clip.on || clipPlane.distanceToPoint(h.point) >= -0.01);
    let h = hits[0];
    if (h && h.object.userData.part && h.object.userData.part.c === 'skin' && h.object.material.opacity < 0.5 && hits[1]) h = hits[1];
    pick(h ? h.object : null);
  });
}
const HL = new THREE.Color(0x1fb6d6);
export function pick(obj) {
  if (S.picked && S.picked.material && S.picked.material.emissive) S.picked.material.emissive.setHex(0);
  S.picked = obj;
  if (obj && obj.material && obj.material.emissive) obj.material.emissive.copy(HL).multiplyScalar(0.35);
  glowHit(obj, obj?.userData.part?.c === 'skin');
  emit('pick', obj); redraw();
}
export function hidePart(id) { S.hidden.add(id); if (S.picked && S.picked.userData.part?.id === id) pick(null); applyLayers(); }
// ---------- pull apart ----------
// Bones spread out from the centre of what is shown, so every joint opens by the same proportion.
// Each soft part rides with the bone it lies on and also slides straight out from it; parts are ranked
// from deepest to most superficial around each bone so the layers peel apart evenly, scaled to the region's size.
const EXF = {muscle:1, connective:0.85, cartilage:0.5, organ:0.5};
const BONE_SPREAD = 0.3;
let exPrep = null;
function prepExplode() {
  const V3 = THREE.Vector3;
  const bones = S.parts.filter(p => p.c === 'bone').map(b => { const sz = b.box.getSize(new V3()); const ax = sz.x > sz.y && sz.x > sz.z ? new V3(1, 0, 0) : sz.z > sz.y ? new V3(0, 0, 1) : new V3(0, 1, 0); return {b, ax, h:Math.max(sz.x, sz.y, sz.z) / 2}; });
  exPrep = new Map(); const groups = new Map();
  for (const p of S.parts) { if (!EXF[p.c]) continue; let best = null, bd = 1e9, bdir = null;
    for (const B of bones) { const d = p.center.clone().sub(B.b.center); const along = Math.max(-B.h, Math.min(B.h, d.dot(B.ax))); d.addScaledVector(B.ax, -along); const L = d.length(); if (L < bd) { bd = L; best = B; bdir = d; } }
    if (!best) continue;
    if (bdir.lengthSq() < 1e-4) bdir.copy(p.center).sub(bodyBox().getCenter(new V3())).setY(0);
    if (bdir.lengthSq() < 1e-4) bdir.set(0, 0, 1);
    const sz = p.box.getSize(new V3()), size = Math.max(sz.x, sz.y, sz.z);
    const e = {dir:bdir.normalize(), depth:bd, bone:best.b, scale:Math.max(2.5, Math.min(16, Math.max(best.h, size / 2) * 0.8)), rank:0.6};
    exPrep.set(p.id, e); if (!groups.has(best.b)) groups.set(best.b, []); groups.get(best.b).push(e); }
  for (const g of groups.values()) { if (g.length < 2) continue; g.sort((x, y) => x.depth - y.depth); g.forEach((e, i) => e.rank = i / (g.length - 1)); }
}
// centre of what is currently shown (whole body, a zone or the isolated injured area)
function exAnchor() {
  const bb = new THREE.Box3();
  for (const p of S.parts) if (p.c !== 'skin' && !S.hidden.has(p.id) && (!S.iso || S.iso.has(p.id)) && !p.forceHide) bb.union(p.box);
  return bb.isEmpty() ? bodyBox().getCenter(new THREE.Vector3()) : bb.getCenter(new THREE.Vector3());
}
export function boneShift(part, k = S.explode || 0, out = new THREE.Vector3()) {
  if (!k || !part || !S.exAnc) return out.set(0, 0, 0);
  return out.copy(part.center).sub(S.exAnc).multiplyScalar(k * BONE_SPREAD);
}
export function setExplode(k) {
  const k0 = S.explode || 0; S.explode = k; if (k && !exPrep) prepExplode();
  if (!k0 || !S.exAnc) S.exAnc = exAnchor();
  const anc = S.exAnc, shift = new Map();
  // spread in the plane you are looking at, so the layers visibly separate from any angle
  const vd = new THREE.Vector3().subVectors(controls.target, camera.position).normalize(), tmp = new THREE.Vector3();
  // zoom out as things spread so everything stays in view
  { const off = new THREE.Vector3().subVectors(camera.position, controls.target); off.multiplyScalar((1 + 0.45 * k) / (1 + 0.45 * k0)); camera.position.copy(controls.target).add(off); }
  for (const p of S.parts) if (p.c === 'bone') shift.set(p, k ? p.center.clone().sub(anc).multiplyScalar(k * BONE_SPREAD) : null);
  for (const m of S.meshes) { const p = m.userData.part;
    if (!k) { m.position.set(0, 0, 0); continue; }
    if (p.c === 'bone') { m.position.copy(shift.get(p)); continue; }
    const e = exPrep.get(p.id); if (!e) { m.position.set(0, 0, 0); continue; }
    tmp.copy(e.dir).addScaledVector(vd, -0.8 * e.dir.dot(vd));
    if (tmp.length() < 0.4) { const r = p.center.clone().sub(anc); r.addScaledVector(vd, -r.dot(vd)); if (r.lengthSq() > 1e-4) tmp.addScaledVector(r.normalize(), 0.6); }
    tmp.normalize();
    m.position.copy(shift.get(e.bone)).addScaledVector(tmp, k * EXF[p.c] * e.scale * (0.35 + 0.9 * e.rank)); }
  // hardware and other loose 3D extras ride with the nearest bone
  fxGroup.children.forEach(o => { if (!o.userData.hw && o.userData.hw !== false) return; const prev = o.userData.exOff || new THREE.Vector3();
    let nb = o.userData.exBone; if (!nb) { const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).sub(prev); let bd = 1e9; for (const p of S.parts) if (p.c === 'bone') { const d = p.box.distanceToPoint(c); if (d < bd) { bd = d; nb = p; } } o.userData.exBone = nb; }
    const now = nb && k ? shift.get(nb).clone() : new THREE.Vector3(); o.position.sub(prev).add(now); o.userData.exOff = now; });
  if (S.layer.skin && k > 0.02 && S.layer.skin.on) { S.layer.skin.on = false; applyLayers(); }
  emit('explode', k); redraw();
}
export const target = () => controls.target.clone();
const reExplode = () => { if (S.explode) { S.exAnc = null; setExplode(S.explode); } };
export function isolate(ids) { S.iso = ids ? new Set(ids) : null; applyLayers(); reExplode(); }
export function showAll() { S.hidden.clear(); S.iso = null; S.zone = null; applyLayers(); reExplode(); }

// ---------- muscle colour modes ----------
export const MGROUPS = [
  ['Face and jaw', 0xe7a33e, /(frontalis|occipitalis|temporoparietalis|orbicularis|nasalis|procerus|zygomaticus|levator labii|levator anguli|depressor|risorius|mentalis|buccinator|corrugator|masseter|temporalis|pterygoid)/],
  ['Neck', 0x5fb3a1, /(platysma|sternocleidomastoid|scalen|hyoid|digastric|sternothyroid|longus colli|longus capitis|rectus capitis|obliquus capitis|splenius|semispinalis c|longissimus c|iliocostalis cervicis|spinalis cervicis|cervical rotator|levator scapulae)/],
  ['Hand', 0xd979c4, /(of hand|(flexor|abductor) pollicis brevis|opponens pollicis|adductor pollicis|palmar interosse|dorsal interosse.*hand|lumbrical.*hand|palmaris brevis)/],
  ['Foot', 0x9b7be0, /(of foot|hallucis brevis|abductor hallucis|adductor hallucis|digitorum brevis|flexor accessorius|quadratus plantae)/],
  ['Shoulder and rotator cuff', 0xe0603a, /(deltoid|supraspinatus|infraspinatus|teres|subscapularis|coracobrachialis)/],
  ['Chest', 0xc23b5a, /(pectoralis|subclavius|serratus anterior|intercostal|transversus thoracis|levator costarum)/],
  ['Upper back', 0x3f8fd8, /(trapezius|latissimus|rhomboid|serratus posterior)/],
  ['Spine (deep back)', 0x2f5fb0, /(iliocostalis|longissimus|spinalis|multifidus|rotator|semispinalis|interspinal|intertransvers)/],
  ['Abdomen and core', 0xe3c44a, /(rectus abdominis|oblique|transversus abdominis|pyramidalis|quadratus lumborum|diaphragm|cremaster)/],
  ['Pelvic floor', 0x8c6d5a, /(coccygeus|iliococcygeus|pubococcygeus|puborectalis|sphincter|levator ani|perine)/],
  ['Arm flexors (biceps)', 0xf08a5d, /(biceps brachii|brachialis)/],
  ['Arm extensors (triceps)', 0x4fb0e0, /(triceps|anconeus)/],
  ['Forearm flexors', 0xd65b78, /(flexor carpi|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus|palmaris longus|pronator)/],
  ['Forearm extensors', 0x47c08a, /(extensor carpi|extensor digitorum$|extensor digiti minimi|extensor indicis|extensor pollicis|abductor pollicis longus|brachioradialis|supinator)/],
  ['Hip and gluteal', 0xb0559e, /(gluteus|piriformis|gemellus|obturator|quadratus femoris|tensor fasciae latae|iliacus|psoas)/],
  ['Quadriceps', 0xe85c40, /(rectus femoris|vastus|articularis genus|sartorius)/],
  ['Adductors', 0x6c9ee8, /(adductor (longus|brevis|magnus|minimus)|gracilis|pectineus)/],
  ['Hamstrings', 0x3fb6b0, /(biceps femoris|semitendinosus|semimembranosus)/],
  ['Calf', 0xd18a3c, /(gastrocnemius|soleus|plantaris|popliteus|tibialis posterior|flexor digitorum longus|flexor hallucis longus)/],
  ['Front of shin', 0x7fbf4a, /(tibialis anterior|extensor digitorum longus|extensor hallucis longus|fibularis tertius)/],
  ['Outer leg (fibularis)', 0xc9a227, /(fibularis (longus|brevis))/],
];
export function groupOf(p) { for (let i = 0; i < MGROUPS.length; i++) if (MGROUPS[i][2].test(p.base)) return i; return -1; }
const mbase = p => p.base.replace(/^(.* (part|head|belly) of) /, '');
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
S.mcol = 'natural';
export function setMuscleColors(mode) {
  S.mcol = mode;
  const names = [...new Set(S.parts.filter(p => p.c === 'muscle').map(mbase))].sort();
  const idx = new Map(names.map((n, i) => [n, i]));
  for (const p of S.parts) {
    if (p.c !== 'muscle') continue;
    const c = new THREE.Color(), h = hash(p.base), j = idx.get(mbase(p));
    if (mode === 'distinct') {
      c.setHSL((j * 0.618034) % 1, 0.5 + ((h >>> 4) % 5) * 0.06, 0.44 + ((h >>> 9) % 5) * 0.035);
      if (mbase(p) !== p.base) c.offsetHSL(0, 0, ((h >>> 13) % 3 - 1) * 0.06);   // heads/parts of one muscle: same hue, different shade
    } else if (mode === 'group') {
      const g = groupOf(p);
      if (g < 0) c.setHex(0x9a8f88); else c.setHex(MGROUPS[g][1]);
      c.offsetHSL(0, 0, ((h % 7) - 3) * 0.018);
    } else {
      c.setHex(COL.muscle); c.offsetHSL(((h % 21) - 10) / 2000, ((h >>> 5) % 9 - 4) * 0.014, ((h >>> 10) % 11 - 5) * 0.009);   // fresh muscle: one deep red, a little lighter or darker from belly to belly
    }
    p.mat.userData.base = c;
    if (!p.hl) p.mat.color.copy(c);
  }
  redraw();
}

// ---------- body-part zones ----------
export const ZONES = [
  {k:'head', n:'Head and face', subs:[['skull', 'Skull'], ['face', 'Face and jaw']]},
  {k:'neck', n:'Neck', subs:[['neck', 'Neck']]},
  {k:'trunk', n:'Trunk', subs:[['chest', 'Chest'], ['abdomen', 'Abdomen'], ['back', 'Back'], ['pelvis', 'Pelvis']]},
  {k:'armR', n:'Right upper limb', side:'R', subs:[['shoulder', 'Shoulder'], ['arm', 'Upper arm'], ['forearm', 'Forearm'], ['hand', 'Hand']]},
  {k:'armL', n:'Left upper limb', side:'L', subs:[['shoulder', 'Shoulder'], ['arm', 'Upper arm'], ['forearm', 'Forearm'], ['hand', 'Hand']]},
  {k:'legR', n:'Right lower limb', side:'R', subs:[['hip', 'Hip and buttock'], ['thigh', 'Thigh'], ['leg', 'Lower leg'], ['foot', 'Foot']]},
  {k:'legL', n:'Left lower limb', side:'L', subs:[['hip', 'Hip and buttock'], ['thigh', 'Thigh'], ['leg', 'Lower leg'], ['foot', 'Foot']]},
];
// keys: 'head' (whole zone) or 'armR:hand' (one sub-part) -> list of zone tags like 'hand.R'
export function zoneTags(key) {
  const [zk, sk] = key.split(':'); const z = ZONES.find(x => x.k === zk); if (!z) return [];
  return z.subs.filter(s => !sk || s[0] === sk).map(s => s[0] + (z.side ? '.' + z.side : ''));
}
export function zoneLabel(key) {
  const [zk, sk] = key.split(':'); const z = ZONES.find(x => x.k === zk); if (!z) return '';
  const s = sk && z.subs.find(x => x[0] === sk); return s ? `${s[1]} (${z.n.toLowerCase()})` : z.n;
}
S.zoneMap = null; S.zone = null;
export async function loadZones() { try { S.zoneMap = await (await fetch('zones.json?v=662')).json(); } catch (e) { S.zoneMap = {}; } }
export function showZone(key, dir) {
  S.zone = key || null;
  if (!key) { S.iso = null; applyLayers(); reExplode(); curRegion = null; view(dir || 'front'); emit('zone', null); return; }
  const tags = new Set(zoneTags(key)); const ids = [];
  for (const p of S.parts) { const zs = S.zoneMap?.[p.id]; if (zs && zs.some(t => tags.has(t))) ids.push(p.id); }
  S.iso = new Set(ids); applyLayers(); reExplode();
  const box = new THREE.Box3(); for (const id of ids) box.union(S.byId[id].box);
  if (!box.isEmpty()) {
    const c = box.getCenter(new THREE.Vector3()), r = box.getBoundingSphere(new THREE.Sphere()).radius;
    const d = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.0;
    curRegion = {t:() => c.clone(), d};
    const zk = key.split(':')[0];
    view(dir || (zk === 'armR' || zk === 'legR' ? 'front' : 'front'));
  }
  emit('zone', key);
}

// ---------- skin tone ----------
export const SKIN_TONES = [['Very light', 0xf1d3bf], ['Light', 0xe0b393], ['Medium', 0xc68e6b], ['Tan', 0xa26a48], ['Brown', 0x7a4a31], ['Deep brown', 0x4f3022]];
export function setSkinTone(hex) {
  const p = S.parts.find(q => q.c === 'skin'); if (!p) return;
  p.mat.color.setHex(hex); p.mat.userData.base = p.mat.color.clone(); S.skin = hex; redraw();
}
