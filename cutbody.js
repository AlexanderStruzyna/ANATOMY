// "View in body" and zoom for the insertion cutaways (used by the shared cutaway.js and renal/cutaway.js).
// The cutaway block and a light whole-body model share one camera: zooming out shrinks the block into the place where it
// really sits and shows the skin, bones, organs, vessels and the full path of the device. Sites are in cutsites.js.
//   body model: cutbody.mpk + cutbody.json (tools/cutbody/build.mjs), loaded the first time someone zooms out.
//   const B = makeBody({THREE, R3, st:() => st, key, spec, esc});   B.ui(wrap) adds the buttons, B.frame(now, v) moves the
//   camera and draws (returns true when it also handled the labels), B.active() is true once the body is on screen.
import {SITE} from './cutsites.js?v=310';
const here = f => new URL(f, import.meta.url).href;
const COL = {bone:0xe9dcc0, rib:0xe9dcc0, brain:0xe59aa2, csf:0x6fd6ff, air:0xbfe3ee, gut:0xd99a80, lung:0xf0a9a4, heart:0xc0393f, liver:0x8e3b2f, gb:0x5d9a4a, panc:0xe8c080, spleen:0x7d2f4a, bowel:0xe0a58e, kidney:0x9c4a3a, uro:0xe9c65a, pros:0xc98f7a, uterus:0xe58ba0, ovary:0xf0c0b0, vagina:0xe7a0a8, skin:0xe8b49e};
const FEM = /^(uterus|tubes|vagina)$/, MALE = /^(prostate|urethra)$/, ALWAYS_GHOST = /^(ribs|lungR|lungL|skull|bowel|colon|stomach|liver)$/;
let DATA = null;
function load(THREE) {
  return DATA || (DATA = (async () => {
    const meta = await (await fetch(here('cutbody.json?v=310'))).json();
    const buf = await (await import(here('nervous-system/meshpack.js?v=2'))).unpackMesh(here('cutbody.mpk?v=310'));
    if (!buf) throw new Error('body model not available');
    let off = 0; const P = {};
    for (const p of meta.parts) {
      const q = new Uint16Array(buf.slice(off, off + p.v * 6)); off += p.v * 6; const ix = new Uint16Array(buf.slice(off, off + p.t * 6)); off += p.t * 6;
      const pos = new Float32Array(p.v * 3); for (let i = 0; i < pos.length; i++) pos[i] = p.lo[i % 3] + q[i] * (p.hi[i % 3] - p.lo[i % 3]) / 65535;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
      P[p.id] = {...p, g};
    }
    const L = {}; for (const [k, l] of Object.entries(meta.lines)) L[k] = {...l, k, curve:new THREE.CatmullRomCurve3(l.p.map(p => new THREE.Vector3(...p)), false, 'centripetal')};
    return {P, L};
  })().catch(e => { DATA = null; throw e; }));
}
export const hasSite = k => !!SITE[k];

export function makeBody({THREE, R3, st, key, spec, esc}) {
  const site = SITE[key] || spec.site, V3 = (x, y, z) => new THREE.Vector3(x, y, z), vec = a => V3(...a);
  let mode = 'close', T = 0, from = 0, to = 0, t0 = 0, D = null, built = null, busy = false, zoomTo = 0, close = null, wrap = null, picked = null, lastNow = 0, lvl = '';
  const {camera, controls, scene} = R3, homeDist = () => vec(R3.home.pos).distanceTo(vec(R3.home.at));
  const dist = () => camera.position.distanceTo(controls.target);

  // ---------- build the body around the block ----------
  function point(a) { return typeof a[0] === 'string' ? D.L[a[0]].curve.getPointAt(a[1]) : vec(a); }
  function skinFrom(t, up) {
    if (up === 'near') { const p = D.P.skin.g.attributes.position, v = V3(0, 0, 0), b = V3(0, 0, 0); let m = 1e9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const d = v.distanceToSquared(t); if (d < m) { m = d; b.copy(v); } } return {S:b, up:b.clone().sub(t).normalize()}; }
    const u = vec(up).normalize(), m = new THREE.Mesh(D.P.skin.g, new THREE.MeshBasicMaterial({side:THREE.DoubleSide})), h = new THREE.Raycaster(t, u, 0, 18).intersectObject(m).filter((x, i, a) => x.distance < a[0].distance + 1.2);
    return {S:h.length ? h[h.length - 1].point.clone() : t.clone().addScaledVector(u, 2), up:u};
  }
  // joins fixed points and stretches of vessel into one smooth line
  function line(items, S) {
    let pts = []; for (const it of items) { if (it === 'skin') pts.push(S.clone()); else if (typeof it[0] === 'string') { const c = D.L[it[0]].curve, a = it[1], b = it[2], n = Math.max(2, Math.ceil(c.getLength() * Math.abs(b - a) / 1.2)); for (let i = 0; i <= n; i++) pts.push(c.getPointAt(a + (b - a) * i / n)); } else pts.push(vec(it)); }
    pts = pts.filter((p, i) => !i || p.distanceTo(pts[i - 1]) > 0.35); if (pts.length < 2) return null;
    const c0 = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(8, Math.ceil(c0.getLength() / 0.7)); let q = c0.getSpacedPoints(n);
    for (let k = 0; k < 3; k++) q = q.map((p, i) => i && i < q.length - 1 ? p.clone().multiplyScalar(0.5).addScaledVector(q[i - 1], 0.25).addScaledVector(q[i + 1], 0.25) : p);
    return new THREE.CatmullRomCurve3(q, false, 'centripetal');
  }
  const ghostMat = (col, base, rim) => new THREE.ShaderMaterial({transparent:true, depthWrite:false, side:THREE.FrontSide, uniforms:{c:{value:new THREE.Color(col)}, b:{value:base}, r:{value:rim}, o:{value:0}},
    vertexShader:'varying vec3 n;varying vec3 e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 c;uniform float b,r,o;varying vec3 n;varying vec3 e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c,(b+r*f*f)*o);\n#include <colorspace_fragment>\n}'});
  function build() {
    const bs = new THREE.Scene(), g = new THREE.Group(), rs = new THREE.Scene(), rg = new THREE.Group(); bs.add(g); rs.add(rg);
    for (const s of [bs, rs]) { s.add(new THREE.HemisphereLight(0xffffff, 0x39424c, 1.5)); const d = new THREE.DirectionalLight(0xffffff, 1.7); d.position.set(5, 9, 12); s.add(d); const e = new THREE.DirectionalLight(0xbfd8ff, 0.7); e.position.set(-8, 3, -10); s.add(e); }
    let S, up; const t = site.t ? point(site.t) : null;
    if (site.hide) { S = vec(site.at); up = V3(0, 1, 0); } else ({S, up} = skinFrom(t, site.up));
    const x = vec(site.x || [0, 0, -1]); x.addScaledVector(up, -x.dot(up)).normalize(); const z = V3(0, 0, 0).crossVectors(x, up);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)), s = site.hide ? 1 : site.s || 0.4;
    // the block point that sits on the skin: where the needle or catheter crosses the surface (y = 0)
    let ox = 0; if (!site.hide) for (const pth of [spec.npath, spec.path]) { if (!pth) continue; let f = false; for (let i = 1; i < pth.length; i++) { const a = pth[i - 1], b = pth[i]; if (a[1] >= 0 && b[1] < 0) { ox = a[0] + (b[0] - a[0]) * a[1] / (a[1] - b[1]); f = true; break; } } if (f) break; }
    const mats = [], meshes = [], show = new Set(site.show || []), forced = new Set(site.ghost || []);
    for (const p of Object.values(D.P)) {
      if (FEM.test(p.id) && !site.f || MALE.test(p.id) && site.f) continue;
      const solid = p.id !== 'skin' && !forced.has(p.id) && (show.has(p.id) || p.c === 'bone' && !ALWAYS_GHOST.test(p.id)) && !(p.id === 'brain' && site.ghostBrain);
      const m = solid ? new THREE.MeshStandardMaterial({color:COL[p.c] || 0xcccccc, roughness:0.55}) : p.id === 'skin' ? ghostMat(COL.skin, 0.05, 0.42) : ghostMat(COL[p.c] || 0xcccccc, show.has(p.id) ? 0.2 : 0.05, show.has(p.id) ? 0.7 : 0.3);
      const o = new THREE.Mesh(p.g, m); o.renderOrder = p.id === 'skin' ? 5 : solid ? 0 : 3; o.userData = {n:p.n, id:p.id, solid}; g.add(o); mats.push(m); meshes.push(o);
    }
    const vm = {a:new THREE.MeshStandardMaterial({color:0xc4312f, roughness:0.4}), v:new THREE.MeshStandardMaterial({color:0x4668c8, roughness:0.4})}; mats.push(vm.a, vm.v);
    if (!site.nv) for (const l of Object.values(D.L)) { const o = new THREE.Mesh(l.geo || (l.geo = new THREE.TubeGeometry(l.curve, l.p.length * 4, Math.max(0.14, l.r), 8, false)), l.a ? vm.a : vm.v); o.userData = {n:l.n, solid:true}; g.add(o); meshes.push(o); }
    for (const a of site.add || []) { const m = ghostMat(a.col, 0.08, 0.6), o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), m); o.position.copy(vec(a.at)); o.scale.set(...a.s); o.userData = {n:a.n}; o.renderOrder = 4; g.add(o); mats.push(m); meshes.push(o); }
    const labs = [], routes = [], pts = [S.clone()];
    const lm = (col, op) => { const m = new THREE.MeshBasicMaterial({color:col, transparent:true, depthTest:false, depthWrite:false}); m.userData.op = op; mats.push(m); return m; };
    for (const r of site.r || []) {
      const c = r.p.length === 1 && r.p[0] === 'skin' ? new THREE.LineCurve3(S.clone().addScaledVector(up, 1), S.clone().addScaledVector(up, -1)) : line(r.p, S); if (!c) continue;
      const len = c.getLength(), n = Math.max(12, Math.ceil(len * 2)), R = {r, c, len, thin:[], fat:[]};
      for (const [k, rad] of [['thin', 0.24], ['fat', 0.55]]) { const geo = new THREE.TubeGeometry(c, n, rad, 8, false), a = new THREE.Mesh(geo, lm(r.c, r.ghost ? 0.6 : 0.45)), b = new THREE.Mesh(geo.clone(), lm(r.c, 1)); a.renderOrder = 1; b.renderOrder = 2; rg.add(a); if (!r.ghost) rg.add(b); R[k] = [a, b]; }
      R.n = n; R.tip = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), lm(r.c, 1)); R.tip.renderOrder = 3; rg.add(R.tip); if (r.ghost) R.tip.visible = false;
      R.beads = r.ghost ? [] : Array.from({length:7}, (_, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), lm(0xffffff, 0.95)); b.userData.u = i / 7; b.renderOrder = 4; rg.add(b); return b; });
      routes.push(R); if (r.n) labs.push([r.n, c.getPointAt(r.ghost ? 0.6 : 1), 1, r.c]); for (let i = 0; i <= 8; i++) pts.push(c.getPointAt(i / 8));
    }
    const start = routes[0] && site.hide ? routes[0].c.getPointAt(0) : routes[0] && key === 'k:hd' ? routes[0].c.getPointAt(0) : S.clone();
    if (site.e) labs.unshift([site.e, start, 1, 0xffffff]); if (site.hide) pts[0] = start;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 10, 40), lm(0xffffff, 1)); ring.position.copy(start); ring.renderOrder = 5; rg.add(ring);
    const bals = (site.bal || []).map(b => { let o; if (b.v) { const c = line([b.v], S); o = new THREE.Mesh(new THREE.TubeGeometry(c, 40, b.r, 14, false), lm(0x9fd8ff, 0.6)); } else { o = new THREE.Mesh(new THREE.SphereGeometry(b.r, 24, 16), lm(0x9fd8ff, 0.6)); o.position.copy(vec(b.at)); } o.renderOrder = 2; rg.add(o); return {b, o}; });
    for (const id of site.show || []) { const p = D.P[id]; if (p && !/^(legs|arms|ribs|pelvis|girdle|tubes)$/.test(id)) labs.push([p.n, p.g.boundingBox.getCenter(V3(0, 0, 0)), 0, 0]); }
    for (const a of site.add || []) labs.push([a.n, vec(a.at).add(V3(0, a.s[1] * 0.8, 0)), 0, a.col]);
    // framing: the area holds the whole path, the whole-body view holds everything
    const box = new THREE.Box3().setFromPoints(pts), ctr = box.getCenter(V3(0, 0, 0)), sz = box.getSize(V3(0, 0, 0)), H = Math.max(site.area || 40, Math.max(sz.x, sz.y, sz.z) * 1.45);
    let v = site.v ? vec(site.v) : z.clone().multiplyScalar(0.8).addScaledVector(up, 0.65); if (!site.v) v.y = Math.max(-0.2, Math.min(0.3, v.y)); v.normalize();
    const vw = V3(v.x * 0.5, 0.06, v.z < -0.4 ? -1 : 1).normalize();   // whole body: closer to a plain front (or back) view
    return {vw, bs, g, rs, rg, S, q, s, ox, mats, meshes, routes, labs, ring, bals, v, view:{area:{c:ctr, h:H}, whole:{c:V3(0, 81, 9), h:178}}};
  }
  // body point -> world point when the body stands upright (block units, origin where the block meets the skin)
  const world = p => { const o = V3(built.ox, 0, 0).applyQuaternion(built.q); return p.clone().sub(built.S).multiplyScalar(1 / built.s).add(o); };
  function camFor(level) {
    const w = built.view[level], f = Math.tan(camera.fov * Math.PI / 360), a = camera.aspect || 1, h = level === 'whole' ? w.h : w.h * Math.max(1, 0.9 / a), d = h / 2 / f / built.s, tgt = world(w.c);
    return {t:tgt, p:tgt.clone().addScaledVector(level === 'whole' ? built.vw : built.v, d), d};
  }
  let c0 = null, c1 = null;
  function fly(next, target) { c0 = {p:camera.position.clone(), t:controls.target.clone()}; c1 = target; from = T; to = next; t0 = 0; busy = true; zoomTo = 0; controls.enabled = false; controls.minDistance = 0; controls.maxDistance = Infinity; paint(); }
  async function show(level = 'area') {
    if (!site || busy) return; const s0 = st(); lvl = level;
    if (!D) { note('Loading the body…'); busy = true; try { D = await load(THREE); } catch (e) { console.warn('cutaway body', e); busy = false; lvl = ''; note('The body view could not load. Check the connection and try again.'); return; } busy = false; if (st() !== s0) return; note(''); }
    if (!built) built = build();
    if (mode === 'close') close = {p:vec(R3.home.pos), t:vec(R3.home.at)};
    if (s0) s0.camTo = null; mode = 'body'; info(); fly(1, camFor(level));
  }
  function hide() { if (mode === 'close' || busy) return; mode = 'close'; picked = null; lvl = ''; info(); fly(0, close); }
  function info() { const h = st()?.host, box = h && h.querySelector('#cutinfo'); if (box) box.innerHTML = mode === 'body' ? `<b>Where it goes</b><br>${esc(site.w || '')}` : '<span class="small">Tap a layer, vessel or part of the device to read about it.</span>'; hint(); }
  const hint = () => { const e = wrap && wrap.querySelector('.cuthint'); if (e) e.textContent = mode === 'body' ? 'Drag to turn · + − to zoom · tap a part' : 'Drag to turn · pinch or + − to zoom · tap a layer'; };
  const note = t => { const e = wrap && wrap.querySelector('.cutnote'); if (e) { e.textContent = t; e.style.display = t ? '' : 'none'; } };
  const span = () => ({area:camFor('area').d, whole:camFor('whole').d});
  function zoom(dir) {   // dir > 0 out, < 0 in; going out past the block opens the body, coming in past the area returns to the block
    if (busy) return; const cur = zoomTo || dist(), n = cur * (dir > 0 ? 1.4 : 1 / 1.4);
    if (mode === 'close') { if (dir > 0 && site && n > homeDist() * 1.75) { show('area'); return; } zoomTo = Math.max(3, Math.min(n, homeDist() * 2.1)); return; }
    const s = span(); if (dir < 0 && n < s.area * 0.3) { hide(); return; } zoomTo = Math.min(n, s.whole * 1.15); lvl = zoomTo > s.whole * 0.8 ? 'whole' : 'area'; paint();
  }
  function paint() { if (!wrap) return; wrap.querySelectorAll('[data-lv]').forEach(b => b.setAttribute('aria-pressed', String((lvl || 'close') === b.dataset.lv))); }
  function ui(w) {
    wrap = w;
    if (!document.getElementById('cutbodycss')) { const c = document.createElement('style'); c.id = 'cutbodycss'; c.textContent = `
.cutseg{position:absolute;left:6px;top:6px;right:52px;display:flex;gap:4px;flex-wrap:wrap;z-index:3;pointer-events:none}.cutseg button,.cutzoom button{pointer-events:auto;font:600 12.5px/1.2 system-ui,sans-serif;color:#eaf6ff;background:rgba(14,28,38,.94);border:1px solid #3a5a6c;border-radius:9px;padding:7px 9px;cursor:pointer;white-space:nowrap}
.cutseg button[aria-pressed=true]{background:#1d4a5a;border-color:#ffd166;color:#fff3c4}.cutseg button:hover,.cutzoom button:hover{border-color:#6fd6ff}
.cutzoom{position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:5px;z-index:3}.cutzoom button{width:40px;height:40px;padding:0;font-size:21px;line-height:1}
.cutnote{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(8,18,26,.92);color:#eaf6ff;border:1px solid #3a5a6c;border-radius:10px;padding:8px 14px;font:600 14px system-ui,sans-serif;z-index:3;max-width:86%;text-align:center}
.cutlab .cl.bd{border-color:rgba(255,255,255,.75);width:max-content;max-width:min(62%,210px);white-space:normal;text-align:center}.cutlab .cl.og{opacity:.85;font-weight:500}
@media (max-width:700px){.cutseg .ic{display:none}.cutseg button{padding:7px 7px}}`; document.head.appendChild(c); }
    const z = document.createElement('div'); z.className = 'cutzoom'; z.innerHTML = '<button type="button" data-z="-1" aria-label="Zoom in" title="Zoom in">+</button><button type="button" data-z="1" aria-label="Zoom out" title="Zoom out">−</button>'; z.onclick = e => { const b = e.target.closest('[data-z]'); if (b) zoom(+b.dataset.z); };
    const s = document.createElement('div'); s.className = 'cutseg'; s.innerHTML = site ? '<button type="button" data-lv="close"><span class="ic">🔍 </span>Close-up</button><button type="button" data-lv="area"><span class="ic">🧍 </span>View in body</button><button type="button" data-lv="whole">Whole body</button>' : '';
    s.onclick = e => { const b = e.target.closest('[data-lv]'); if (!b) return; if (b.dataset.lv === 'close') { if (mode === 'close') home(); else hide(); } else show(b.dataset.lv); };
    const n = document.createElement('div'); n.className = 'cutnote'; n.style.display = 'none'; w.append(z, s, n); hint(); paint();
  }
  function home() { if (busy) return; zoomTo = 0; if (mode === 'body') fly(1, camFor(lvl || 'area')); else fly(0, {p:vec(R3.home.pos), t:vec(R3.home.at)}); }

  // ---------- every frame ----------
  const e3 = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, id = new THREE.Quaternion(), base = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const maxOf = k => Math.max(0, ...spec.steps.map(s => typeof s.s?.[k] === 'number' ? s.s[k] : 0));
  function progress(r, v) { const ks = r.k ? [r.k] : ['wire', 'cath'], m = ks.map(k => maxOf(k)).reduce((a, b) => Math.max(a, b), 0); if (!m) return 1; return Math.min(1, Math.max(...ks.map(k => (v[k] || 0) / m))); }
  function frame(now, v) {
    const dt = Math.min(0.05, (now - (lastNow || now)) / 1000); lastNow = now;
    if (busy && c1) {
      if (!t0) t0 = now; const u = Math.min(1, (now - t0) / 1300), k = e3(u); T = from + (to - from) * k;
      const a = c0.p.clone().sub(c0.t), b = c1.p.clone().sub(c1.t), d = Math.exp(Math.log(a.length()) * (1 - k) + Math.log(b.length()) * k), dir = a.normalize().lerp(b.normalize(), k).normalize();
      // the target moves with the zoom, so the block stays in view while the body appears around it
      const kt = Math.abs(d - c0.p.distanceTo(c0.t)) / (Math.abs(c1.p.distanceTo(c1.t) - c0.p.distanceTo(c0.t)) || 1), tt = Math.abs(from - to) > 0.5 ? Math.min(1, kt) : k;
      controls.target.lerpVectors(c0.t, c1.t, tt); camera.position.copy(controls.target).addScaledVector(dir, d);
      if (u >= 1) { busy = false; c1 = null; controls.enabled = true; if (mode === 'body') { const s = span(); controls.minDistance = s.area * 0.12; controls.maxDistance = s.whole * 1.25; } }
    } else if (zoomTo) { const d = dist(), n = d + (zoomTo - d) * Math.min(1, dt * 9); camera.position.sub(controls.target).setLength(n).add(controls.target); if (Math.abs(n - zoomTo) < zoomTo * 0.01) zoomTo = 0; }
    else if (mode === 'close' && site && dist() > homeDist() * 2.3) show('area');   // pinched or scrolled out past the block
    controls.update();
    const {renderer, pivot} = R3;
    if (!built || (T <= 0.001 && mode === 'close')) { pivot.quaternion.copy(id); pivot.updateMatrixWorld(true); R3.clip[0].copy(base); camera.near = 0.1; camera.far = 400; camera.updateProjectionMatrix(); renderer.render(scene, camera); return false; }
    pivot.quaternion.slerpQuaternions(id, built.q, T); pivot.updateMatrixWorld(true); R3.clip[0].copy(base).applyMatrix4(pivot.matrixWorld);
    const gq = pivot.quaternion.clone().multiply(built.q.clone().invert()), o = V3(built.ox, 0, 0).applyQuaternion(pivot.quaternion).sub(built.S.clone().multiplyScalar(1 / built.s).applyQuaternion(gq));
    for (const g of [built.g, built.rg]) { g.quaternion.copy(gq); g.scale.setScalar(1 / built.s); g.position.copy(o); g.updateMatrixWorld(true); }
    const d = dist(), fade = Math.min(1, T * 1.4); camera.near = Math.max(0.05, d / 60); camera.far = d * 8 + 600; camera.updateProjectionMatrix();
    for (const m of built.mats) { if (m.uniforms) m.uniforms.o.value = fade; else { const op = m.userData.op ?? 1; m.opacity = op * fade; if (m.userData.op === undefined) { const tr = fade < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } } } }
    // the path: a faint full line, and a bright one as far as the device has gone in this step
    const cmD = d * built.s, fat = cmD > 210, mk = cmD * 0.0085; const beat = (now / 1000) % 1.2 / 1.2;
    for (const R of built.routes) {
      const p = R.r.ghost ? 1 : progress(R.r, v); for (const [k, on] of [['thin', !fat], ['fat', fat]]) { R[k].forEach(m => { m.visible = on; }); R[k][1].geometry.setDrawRange(0, Math.round(p * R.n) * 48); }
      if (!R.r.ghost) { R.tip.position.copy(R.c.getPointAt(Math.max(0.001, p))); R.tip.scale.setScalar(mk * (0.9 + 0.25 * Math.sin(now / 260))); }
      const on = p > 0.98 && Math.abs(v.flow || 0) > 0.05; for (const b of R.beads) { b.visible = on; if (!on) continue; b.userData.u = ((b.userData.u + dt * Math.sign(v.flow) * Math.min(0.4, 9 / R.len)) % 1 + 1) % 1; b.position.copy(R.c.getPointAt(b.userData.u)); b.scale.setScalar(mk * 0.5); }
    }
    built.ring.quaternion.copy(camera.quaternion).premultiply(gq.clone().invert()); built.ring.scale.setScalar(mk * (1.3 + beat * 1.6)); built.ring.material.opacity = fade * (1 - beat);
    for (const {b, o:m} of built.bals) { const k = maxOf(b.k) ? Math.min(1, (v[b.k] || 0) / maxOf(b.k)) : 1; m.visible = k > 0.03; if (!b.v) m.scale.setScalar(0.3 + 0.7 * k); m.material.opacity = 0.6 * fade * k; }
    renderer.autoClear = false; renderer.clear(); renderer.render(built.bs, camera); renderer.clearDepth();
    if (!site.hide || T < 0.4) renderer.render(scene, camera);
    renderer.clearDepth(); renderer.render(built.rs, camera); renderer.autoClear = true;
    labels(); return true;
  }
  function labels() {
    const el = R3.labEl; if (!el) return; const list = picked ? [[picked.n, picked.p, 2, 0xffd166], ...built.labs] : built.labs, k = 'body' + list.length + (picked?.n || '');
    if (el.dataset.k !== k) { el.dataset.k = k; el.innerHTML = list.map(l => `<div class="cl ${l[2] ? 'bd' : 'og'}">${esc(l[0])}</div>`).join(''); }
    const used = []; list.forEach((l, i) => {
      const e = el.children[i]; if (!e) return; if (T < 0.75) { e.style.display = 'none'; return; }
      e.style.display = ''; if (l[3]) e.style.borderColor = '#' + new THREE.Color(l[3]).getHexString();
      const p = world(l[1]).project(camera), x = (p.x + 1) / 2 * R3.w, y = (1 - p.y) / 2 * R3.h, w = e.offsetWidth, h = e.offsetHeight; if (p.z > 1 || x < -10 || x > R3.w + 10 || y < 0 || y > R3.h) { e.style.display = 'none'; return; }
      let pos = null; for (const [dx, dy] of [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1.6], [0, -1.6], [1, 2.2], [-1, 2.2], [1, -2.2], [-1, -2.2]]) {
        const cx = Math.max(w / 2 + 3, Math.min(R3.w - w / 2 - 3, x + dx * (w / 2 + 12))), cy = Math.max(h / 2 + 46, Math.min(R3.h - h / 2 - 24, y + dy * (h / 2 + 10)));
        if (!used.some(r => Math.abs(r[0] - cx) < (r[2] + w) / 2 + 2 && Math.abs(r[1] - cy) < (r[3] + h) / 2 + 2) && !(cx + w / 2 > R3.w - 50 && cy - h / 2 < 96) && !(Math.abs(cx - x) < w / 2 && Math.abs(cy - y) < h / 2)) { pos = [cx, cy]; break; } }
      if (!pos) { e.style.display = 'none'; return; } used.push([pos[0], pos[1], w, h]); e.style.left = pos[0] + 'px'; e.style.top = pos[1] + 'px'; });
  }
  function pick(e) {
    const r = R3.canvas.getBoundingClientRect(), m = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); R3.ray.setFromCamera(m, camera);
    const hits = R3.ray.intersectObjects(built.meshes, false).filter(h => h.object.userData.id !== 'skin'), h = hits.find(x => x.object.userData.solid) || hits[0]; picked = h ? {n:h.object.userData.n, p:built.g.worldToLocal(h.point.clone())} : null;
  }
  return {ui, frame, pick, show, hide, home, zoom, active:() => mode === 'body', busy:() => busy, has:!!site, state:() => ({mode, T, busy, lvl})};
}
