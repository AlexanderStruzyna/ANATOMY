/* anat3d.js: shared "More 3D anatomy" and realism module for every 3D simulator (2026-12-20).
   Alex: "simulators are missing a lot of anatomical parts ... make simulators look more realistic".
   - Each sim folder has more3d.js (window.MORE3D = {groups:[...]}) describing extra structures as real 3D parts:
     nerves, small vessels, lymphatics, ligaments, chordae, fat pads, peritoneal folds, intercostal bundles...
   - Points are anchored to the sim's own meshes so they sit in the right place whatever the model's scale:
       [x,y,z]                      absolute world point
       ['Name regex', u, v, w]      point inside that mesh's bounding box (0..1 on x, y, z)
       ['@Name regex', u, v, w, d]  nearest point on that mesh's surface to the box point, pushed out d along the normal
       {p:spec, d:[dx,dy,dz]}       any of the above plus an offset
     '{S}' / '{s}' in a name become Right/right or Left/left for items with sides:['R','L']. Author the right side;
     the left copy mirrors u (x) inside each anchor box.
   - A group or item with follow:true shows only while its anchor mesh is shown (intercostal bundles with the ribs);
     when:'Name regex' shows it only while that mesh is shown (female-only parts in the reproductive sim).
   - Item types: tube, nodes, fan (chordae), sheet (loft between curves), ribvan (vein/artery/nerve under each rib).
   - Tap any added part: movable, resizable info card (what it is, what it does, why it matters) with Best view.
   - "🧩 More 3D anatomy" button in the study dock (or heart study row) opens a list with search and show/hide per group.
   - Realism: soft tissue gets a wet clearcoat sheen and fine surface relief (procedural bump), bone a porous relief,
     the new parts their own textures (fascicles, fibres, lobules), plus a soft vignette.
     Toggle under the list ("✨ Realistic tissue shine"), remembered per device.
   Needs window.__X3D = {THREE, scene, camera, controls, renderer, S, redraw} from the sim's core.js. */
(function () {
  if (window.__anat3d) return; window.__anat3d = 1;
  var SIM = (location.pathname.match(/\/([\w-]+)\/(index\.html)?$/) || [])[1] || 'sim';
  var LS = 'anat3d:' + SIM, PREF = {};
  try { PREF = JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { PREF = {}; }
  function save() { try { localStorage.setItem(LS, JSON.stringify(PREF)); } catch (e) {} }
  var X, T, D, ITEMS = [], MESHES = [], HOLDERS = new Map(), NAMEIDX = null, built = false, sel = null;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };

  // ---------------- finding the sim's meshes ----------------
  function nameOf(o) {
    var u = o.userData || {}, c = [u.part && u.part.n, u.part && u.part.name, u.p && u.p.n, u.ves && u.ves.name, u.ves && u.ves.n, u.nerve && u.nerve.n, u.info && u.info.n, u.n, u.name, o.name];
    for (var i = 0; i < c.length; i++) if (typeof c[i] === 'string' && c[i]) return c[i];
    return '';
  }
  function buildIndex() {
    NAMEIDX = [];
    X.scene.traverse(function (o) { if (o.isMesh && !o.userData.x3d && o.geometry && o.geometry.attributes.position) { var n = nameOf(o); if (n) NAMEIDX.push([n, o]); } });
  }
  var RX = {};
  function findMesh(key) {
    if (!NAMEIDX) buildIndex();
    var exact = key.charAt(0) === '=';
    var k = exact ? key.slice(1) : key;
    var rx = RX[key] || (RX[key] = exact ? null : new RegExp(k, 'i'));
    var best = null;
    for (var i = 0; i < NAMEIDX.length; i++) {
      var n = NAMEIDX[i][0];
      if (exact ? n === k : rx.test(n)) { var o = NAMEIDX[i][1]; if (!best || o.geometry.attributes.position.count > best.geometry.attributes.position.count) best = o; }
    }
    return best;
  }
  var BOX = new Map(), VERTS = new Map();
  function boxOf(m) {
    var b = BOX.get(m); if (b) return b;
    m.updateWorldMatrix(true, false); b = new T.Box3().setFromObject(m, true); BOX.set(m, b); return b;
  }
  function vertsOf(m) {
    var v = VERTS.get(m); if (v) return v;
    var g = m.geometry, p = g.attributes.position, nAttr = g.attributes.normal, n = p.count, step = n > 60000 ? 2 : 1;
    var P = new Float32Array(Math.ceil(n / step) * 3), N = new Float32Array(Math.ceil(n / step) * 3), a = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m.matrixWorld), k = 0;
    for (var i = 0; i < n; i += step) {
      a.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P[k * 3] = a.x; P[k * 3 + 1] = a.y; P[k * 3 + 2] = a.z;
      if (nAttr) { a.fromBufferAttribute(nAttr, i).applyMatrix3(nm).normalize(); N[k * 3] = a.x; N[k * 3 + 1] = a.y; N[k * 3 + 2] = a.z; }
      k++;
    }
    v = {P: P, N: N, n: k}; VERTS.set(m, v); return v;
  }
  function nearest(m, q) {
    var v = vertsOf(m), bi = 0, bd = Infinity;
    for (var i = 0; i < v.n; i++) { var dx = v.P[i * 3] - q.x, dy = v.P[i * 3 + 1] - q.y, dz = v.P[i * 3 + 2] - q.z, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; bi = i; } }
    return {p: new T.Vector3(v.P[bi * 3], v.P[bi * 3 + 1], v.P[bi * 3 + 2]), n: new T.Vector3(v.N[bi * 3], v.N[bi * 3 + 1], v.N[bi * 3 + 2])};
  }
  function sideName(s, side) { return !side ? s : s.replace(/\{S\}/g, side === 'L' ? 'Left' : 'Right').replace(/\{s\}/g, side === 'L' ? 'left' : 'right'); }
  // resolve one point spec to a world point; returns null when the anchor is missing
  function P(spec, side, ctx) {
    if (spec && !Array.isArray(spec) && spec.p) { var b = P(spec.p, side, ctx); if (!b) return null; var d = spec.d || [0, 0, 0]; return b.add(new T.Vector3(ctx && ctx.mx ? -d[0] : d[0], d[1], d[2])); }
    if (typeof spec[0] === 'number') return new T.Vector3(ctx && ctx.mx ? -spec[0] : spec[0], spec[1], spec[2]);
    var key = spec[0], surf = key.charAt(0) === '@'; if (surf) key = key.slice(1);
    var sided = /\{[Ss]\}/.test(key), name = sideName(key, side), m = findMesh(name);
    if (!m) { if (ctx) ctx.miss = name; return null; }
    if (ctx && !ctx.anchor) ctx.anchor = m;
    var u = spec[1]; if (side === 'L') u = 1 - u;   // left copies are authored on the right and mirrored
    var bb = boxOf(m), q = new T.Vector3(bb.min.x + (bb.max.x - bb.min.x) * u, bb.min.y + (bb.max.y - bb.min.y) * spec[2], bb.min.z + (bb.max.z - bb.min.z) * spec[3]);
    if (!surf) return q;
    var h = nearest(m, q); return h.p.add(h.n.multiplyScalar(spec[4] || 0));
  }

  // ---------------- materials (procedural surface detail) ----------------
  var KIND = {
    nerve:   {c: 0xf1dc93, r: 0.45, cc: 0.35, st: 9, sa: 0.16},
    ganglion:{c: 0xe9c873, r: 0.5, cc: 0.3, n: 3.0, na: 0.18},
    artery:  {c: 0xc22a2a, r: 0.38, cc: 0.6, n: 1.5, na: 0.1},
    vein:    {c: 0x34489e, r: 0.42, cc: 0.55, n: 1.5, na: 0.1},
    lymph:   {c: 0xc9dc8f, r: 0.35, cc: 0.6, o: 0.88, n: 4, na: 0.12},
    node:    {c: 0xc89a78, r: 0.55, cc: 0.35, n: 5, na: 0.22, cell: 1},
    ligament:{c: 0xe9e2cf, r: 0.35, cc: 0.55, st: 14, sa: 0.14},
    chorda:  {c: 0xf2e9d6, r: 0.3, cc: 0.6, st: 5, sa: 0.08},
    muscle:  {c: 0xa8433d, r: 0.5, cc: 0.35, st: 18, sa: 0.2},
    fat:     {c: 0xe9c25a, r: 0.45, cc: 0.4, n: 6, na: 0.2, cell: 1},
    sheet:   {c: 0xf0d2b8, r: 0.4, cc: 0.5, o: 0.5, n: 3, na: 0.12},
    sheath:  {c: 0xe9e2cf, r: 0.5, cc: 0.3, o: 0.32, n: 3, na: 0.1},   // a thin fascial or peritoneal film: see-through, what runs inside stays visible (2026-12-31)
    duct:    {c: 0x6e9a48, r: 0.4, cc: 0.55, n: 2, na: 0.1},
    gland:   {c: 0xc47a66, r: 0.5, cc: 0.35, n: 7, na: 0.2, cell: 1},
    cartilage:{c: 0xc7d5df, r: 0.3, cc: 0.6, o: 0.95, n: 3, na: 0.08},
    bone:    {c: 0xe8dcc2, r: 0.6, cc: 0.1, n: 6, na: 0.15},
    mucosa:  {c: 0x9b2f45, r: 0.45, cc: 0.6, n: 5, na: 0.2},
    marker:  {c: 0x2bc4e0, r: 0.4, cc: 0.2, o: 0.55}
  };
  var MATS = {};
  var NOISE = 'float x3h(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}' +
    'float x3n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(x3h(i),x3h(i+vec3(1,0,0)),f.x),mix(x3h(i+vec3(0,1,0)),x3h(i+vec3(1,1,0)),f.x),f.y),mix(mix(x3h(i+vec3(0,0,1)),x3h(i+vec3(1,0,1)),f.x),mix(x3h(i+vec3(0,1,1)),x3h(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    'float x3f(vec3 p){return x3n(p)*0.5+x3n(p*2.03+3.1)*0.3+x3n(p*4.07+7.7)*0.2;}';
  function mat(kind, color) {
    var key = kind + ':' + (color || ''); if (MATS[key]) return MATS[key];
    var k = KIND[kind] || KIND.sheet;
    var m = new T.MeshPhysicalMaterial({color: color || k.c, roughness: k.r, metalness: 0, clearcoat: k.cc, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new T.Color(0xffffff).multiplyScalar(0.25), sheenRoughness: 0.6,
      transparent: !!k.o, opacity: k.o || 1, depthWrite: !k.o || k.o > 0.8, side: kind === 'sheet' || kind === 'sheath' ? T.DoubleSide : T.FrontSide});
    var sc = 1 / (window.MORE3D && window.MORE3D.unit || 1);
    m.onBeforeCompile = function (sh) {
      sh.uniforms.x3Hl = HL;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aX3; varying vec2 vX3; varying vec3 vX3W;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvX3 = aX3; vX3W = (modelMatrix * vec4(position, 1.0)).xyz;' + (X.deform ? '\nvAw = aw; vOP = position; transformed = deform(position);' : ''));
      if (X.deform) { Object.assign(sh.uniforms, X.deform.U); sh.vertexShader = X.deform.glsl + sh.vertexShader; }   // beat together with the organ
      var body = 'vec3 x3w = vX3W * ' + sc.toFixed(4) + ';';
      if (k.st) body += 'float x3s = 0.5 + 0.5 * sin(vX3.y * 6.2832 * ' + k.st.toFixed(1) + ' + x3f(x3w * 3.0) * 2.0); diffuseColor.rgb *= 1.0 - ' + k.sa.toFixed(3) + ' + ' + k.sa.toFixed(3) + ' * 2.0 * x3s;';
      if (k.n) body += 'float x3g = x3f(x3w * ' + k.n.toFixed(2) + '); diffuseColor.rgb *= 1.0 - ' + k.na.toFixed(3) + ' + ' + (k.na * 2).toFixed(3) + ' * x3g;';
      if (k.cell) body += 'float x3c = smoothstep(0.35, 0.75, x3f(x3w * ' + (k.n * 2.2).toFixed(2) + ')); diffuseColor.rgb *= 0.88 + 0.16 * x3c;';
      body += 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.95, 1.0), x3Hl * vX3Sel);';
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float x3Hl; uniform float vX3Sel; varying vec2 vX3; varying vec3 vX3W;\n' + NOISE)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
      sh.uniforms.vX3Sel = m.userData.selU;
    };
    if (X.clip) m.clippingPlanes = X.clip;   // cutaways slice the extra parts too
    m.userData.selU = {value: 0};
    m.customProgramCacheKey = function () { return 'x3:' + kind; };
    MATS[key] = m; return m;
  }
  var HL = {value: 0};
  function addUV(g) { if (g.attributes.uv && !g.attributes.aX3) g.setAttribute('aX3', g.attributes.uv); else if (!g.attributes.aX3) g.setAttribute('aX3', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }

  // ---------------- geometry builders ----------------
  // a round cord: rings lie close together only where it bends (so bends are smooth and straight stretches cheap), its ends are half balls. uv as three.js gives it: x along, y around
  function tubeGeo(pts, r, r2, closed, caps) {
    var curve = new T.CatmullRomCurve3(pts, !!closed, 'centripetal', 0.5), un = window.MORE3D.unit || 1, len = curve.getLength(), q = r / un, rad = q > 0.3 ? 24 : q > 0.14 ? 18 : q > 0.07 ? 14 : 10;   // 2026-12-31: more sides on thin cords, their corners showed on the outline in close-ups
    if (r2 == null) r2 = r;
    if (closed || len < 1e-4 * un) return new T.TubeGeometry(curve, Math.max(24, Math.min(260, Math.round(len / Math.max(r, 1e-3) * 1.2))), r, rad, !!closed);
    var M = Math.max(12, Math.min(900, Math.ceil(len / Math.max(r * 0.6, 0.05 * un)))), C = curve.getSpacedPoints(M), D = [], i, j, R = [0], last = 0;
    for (i = 0; i <= M; i++) D.push(C[Math.min(M, i + 1)].clone().sub(C[Math.max(0, i - 1)]).normalize());
    for (i = 1; i < M; i++) if (Math.acos(Math.min(1, D[i].dot(D[last]))) > 0.1 || (i - last) * len / M > Math.max(1.6 * un, r * 5)) { R.push(i); last = i; }
    R.push(M); var rows = [], h = caps === false ? [] : [0, 0.45, 0.8]; // place, shift along the direction, width
    h.forEach(function (z) { rows.push([0, -Math.sqrt(1 - z * z) * r, z * r]); }); R.forEach(function (k) { rows.push([k, 0, r + (r2 - r) * k / M]); }); h.slice().reverse().forEach(function (z) { rows.push([M, Math.sqrt(1 - z * z) * r2, z * r2]); });
    var n = rows.length, P2 = new Float32Array(n * (rad + 1) * 3), N2 = new Float32Array(n * (rad + 1) * 3), U2 = new Float32Array(n * (rad + 1) * 2), I2 = [], u = new T.Vector3(), w = new T.Vector3(), t, o = 0;
    u.set(0, 0, 1); if (Math.abs(D[0].z) > 0.9) u.set(1, 0, 0);
    for (i = 0; i < n; i++) {
      var k = rows[i][0], e = rows[i][1], rr = rows[i][2], base = i < h.length ? r : i >= n - h.length ? r2 : 0; t = D[k]; u.addScaledVector(t, -u.dot(t)).normalize(); w.crossVectors(t, u);
      for (j = 0; j <= rad; j++, o++) { var a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nx = u.x * c + w.x * s, ny = u.y * c + w.y * s, nz = u.z * c + w.z * s, f = base ? e / base : 0, g2 = base ? rr / base : 1;
        P2[o * 3] = C[k].x + t.x * e + nx * rr; P2[o * 3 + 1] = C[k].y + t.y * e + ny * rr; P2[o * 3 + 2] = C[k].z + t.z * e + nz * rr; N2[o * 3] = nx * g2 + t.x * f; N2[o * 3 + 1] = ny * g2 + t.y * f; N2[o * 3 + 2] = nz * g2 + t.z * f; U2[o * 2] = k / M; U2[o * 2 + 1] = j / rad; }
      if (i) for (j = 0; j < rad; j++) { var x0 = (i - 1) * (rad + 1) + j, y0 = i * (rad + 1) + j; I2.push(x0, x0 + 1, y0, x0 + 1, y0 + 1, y0); }
    }
    var G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P2, 3)); G.setAttribute('normal', new T.BufferAttribute(N2, 3)); G.setAttribute('uv', new T.BufferAttribute(U2, 2)); G.setIndex(I2); return G;
  }
  // a lymph node: a smooth bean with a dent (the hilum) where its vessels go in and out, every one turned another way
  function nodeGeo(p, s, seed) {
    var g = new T.SphereGeometry(1, 26, 18), pos = g.attributes.position, v = new T.Vector3(), q = new T.Quaternion().setFromEuler(new T.Euler(seed * 1.3, seed * 2.1, seed * 0.7)), w;
    for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); w = Math.exp(-((v.x - 1) * (v.x - 1) * 2.2 + v.y * v.y * 3.2 + v.z * v.z * 2.4)); v.x = v.x * 0.86 - w * 0.42 - 0.16 * (1 - v.y * v.y); v.z *= 0.9; v.multiplyScalar(1 + 0.03 * Math.sin(v.y * 4.1 + seed) * Math.sin(v.z * 3.7 + seed * 2.3));
      v.applyQuaternion(q); pos.setXYZ(i, v.x * s[0] + p.x, v.y * s[1] + p.y, v.z * s[2] + p.z); }
    g.computeVertexNormals(); return g;
  }
  function blobGeo(p, s, seed) {
    var g = new T.SphereGeometry(1, 24, 18), pos = g.attributes.position, v = new T.Vector3();
    for (var i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); var w = 1 + 0.09 * Math.sin(v.x * 5.1 + seed) * Math.sin(v.y * 4.3 + seed * 1.7) + 0.05 * Math.sin(v.z * 7.7 + seed * 2.3); pos.setXYZ(i, v.x * s[0] * w + p.x, v.y * s[1] * w + p.y, v.z * s[2] * w + p.z); }
    g.computeVertexNormals(); return g;
  }
  function merge(geos) {
    var tot = 0, ti = 0; geos.forEach(function (g) { g = g.index ? g : g; tot += g.attributes.position.count; ti += g.index ? g.index.count : g.attributes.position.count; });
    var P2 = new Float32Array(tot * 3), N2 = new Float32Array(tot * 3), U2 = new Float32Array(tot * 2), I2 = new Uint32Array(ti), o = 0, oi = 0;
    geos.forEach(function (g) {
      var n = g.attributes.position.count; P2.set(g.attributes.position.array, o * 3); N2.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U2.set(g.attributes.uv.array, o * 2);
      if (g.index) { for (var i = 0; i < g.index.count; i++) I2[oi + i] = g.index.array[i] + o; oi += g.index.count; } else { for (var j = 0; j < n; j++) I2[oi + j] = o + j; oi += n; }
      o += n; g.dispose();
    });
    var m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(P2, 3)); m.setAttribute('normal', new T.BufferAttribute(N2, 3)); m.setAttribute('uv', new T.BufferAttribute(U2, 2)); m.setIndex(new T.BufferAttribute(I2, 1));
    return m;
  }
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function hashStr(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) + 1; }

  // inferior border of a rib, as a curve going round the chest (for the intercostal vein, artery and nerve)
  function ribBorder(m, cx, cz) {
    var v = vertsOf(m), bins = 22, lo = [], best = [];
    var a0 = Infinity, a1 = -Infinity, ang = new Float32Array(v.n);
    for (var i = 0; i < v.n; i++) { var a = Math.atan2(v.P[i * 3 + 2] - cz, Math.abs(v.P[i * 3] - cx)); ang[i] = a; if (a < a0) a0 = a; if (a > a1) a1 = a; }
    for (var b = 0; b < bins; b++) { lo[b] = Infinity; best[b] = -1; }
    for (i = 0; i < v.n; i++) { var bi = Math.min(bins - 1, Math.floor((ang[i] - a0) / (a1 - a0 + 1e-6) * bins)); if (v.P[i * 3 + 1] < lo[bi]) { lo[bi] = v.P[i * 3 + 1]; best[bi] = i; } }
    var out = [];
    for (b = 1; b < bins - 1; b++) if (best[b] >= 0) { var k = best[b]; out.push(new T.Vector3(v.P[k * 3], v.P[k * 3 + 1], v.P[k * 3 + 2])); }
    return out;
  }

  // ---------------- building one item ----------------
  function holderFor(parent) {
    if (!parent || parent === X.scene) parent = X.scene;
    var h = HOLDERS.get(parent); if (h) return h;
    h = new T.Group(); h.name = 'anat3d'; h.matrixAutoUpdate = false; h.userData.x3d = {holder: true}; h.userData.src = parent;
    X.scene.add(h); HOLDERS.set(parent, h); return h;
  }
  function build1(it, side) {
    var ctx = {mx: side === 'L' && !!it.mirrorX}, name = sideName(it.n, side), geos = [], u = D.unit || 1;
    var pts = function (arr) { var out = []; for (var i = 0; i < arr.length; i++) { var q = P(arr[i], side, ctx); if (!q) return null; out.push(q); } return out; };
    var t = it.type || 'tube';
    if (t === 'tube') {
      var lines = it.paths || [it.pts];
      for (var li = 0; li < lines.length; li++) {
        var p = pts(lines[li]); if (!p) return {miss: ctx.miss};
        var r = (it.rs ? it.rs[li] : it.r) * u; geos.push(tubeGeo(p, r, it.r2 != null ? it.r2 * u : null, it.closed, it.caps));
        if (it.beads) it.beads.forEach(function (b) { var c = new T.CatmullRomCurve3(p, false, 'centripetal').getPointAt(b[0]); geos.push(blobGeo(c, [b[1] * u, (b[2] || b[1] * 1.5) * u, b[1] * u], b[0] * 9)); });
      }
    } else if (t === 'nodes') {
      for (var ni = 0; ni < it.at.length; ni++) {
        var a = it.at[ni], q = P(a[0], side, ctx); if (!q) return {miss: ctx.miss};
        var s = a[1] || it.s || 0.5, sv = Array.isArray(s) ? s : [s, s * 1.3, s];
        geos.push((it.kind === 'node' ? nodeGeo : blobGeo)(q, sv.map(function (x) { return x * u; }), ni * 3.7 + hashStr(name) % 17));
      }
    } else if (t === 'fan') {
      var A = P(it.from, side, ctx); if (!A) return {miss: ctx.miss};
      var mm = findMesh(sideName(it.to, side)); if (!mm) return {miss: it.to};
      var tgt = P(it.near, side, ctx); if (!tgt) return {miss: ctx.miss};
      var vv = vertsOf(mm), cand = [], R2 = Math.pow(it.within * u, 2);
      for (var vi = 0; vi < vv.n; vi++) { var dx = vv.P[vi * 3] - tgt.x, dy = vv.P[vi * 3 + 1] - tgt.y, dz = vv.P[vi * 3 + 2] - tgt.z; if (dx * dx + dy * dy + dz * dz < R2) cand.push(vi); }
      if (!cand.length) return {miss: it.to + ' (no surface near the target)'};
      var R = rng(hashStr(name)), nn = it.count || 8;
      for (var ci = 0; ci < nn; ci++) {
        var k = cand[Math.floor(R() * cand.length)], E = new T.Vector3(vv.P[k * 3], vv.P[k * 3 + 1], vv.P[k * 3 + 2]);
        var S0 = A.clone().add(new T.Vector3((R() - 0.5), (R() - 0.5), (R() - 0.5)).multiplyScalar((it.spread || 0.15) * u));
        var M = S0.clone().lerp(E, 0.55).add(new T.Vector3((R() - 0.5), (R() - 0.5), (R() - 0.5)).multiplyScalar((it.bow || 0.1) * u));
        geos.push(tubeGeo([S0, M, E], it.r * u, (it.r2 || it.r) * u));
      }
    } else if (t === 'sheet') {
      var rows = []; for (var ri = 0; ri < it.rows.length; ri++) { var rp = pts(it.rows[ri]); if (!rp) return {miss: ctx.miss}; rows.push(new T.CatmullRomCurve3(rp, false, 'centripetal')); }
      var NU = 24, NV = Math.max(8, (rows.length - 1) * 8), grid = [];
      for (var i2 = 0; i2 <= NU; i2++) { var col = rows.map(function (c) { return c.getPointAt(i2 / NU); }); grid.push(new T.CatmullRomCurve3(col, false, 'centripetal')); }
      var pos = [], uv = [], idx = [];
      for (var i3 = 0; i3 <= NU; i3++) for (var j3 = 0; j3 <= NV; j3++) { var pp = grid[i3].getPointAt(j3 / NV); pos.push(pp.x, pp.y, pp.z); uv.push(i3 / NU, j3 / NV); }
      for (i3 = 0; i3 < NU; i3++) for (j3 = 0; j3 < NV; j3++) { var a0 = i3 * (NV + 1) + j3, b0 = a0 + NV + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
      var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); sg.computeVertexNormals();
      geos.push(sg);
    } else if (t === 'ribvan') {
      // it.ribs: list of rib names (with {S}); it.part: 'vein' | 'artery' | 'nerve'; it.drop: distance below the border
      var cxz = P(it.centre, side, ctx); if (!cxz) return {miss: ctx.miss};
      var order = {vein: 0, artery: 1, nerve: 2}[it.part];
      for (var bi2 = 0; bi2 < it.ribs.length; bi2++) {
        var rm = findMesh(sideName(it.ribs[bi2], side)); if (!rm) continue; if (!ctx.anchor) ctx.anchor = rm;
        var bp = ribBorder(rm, cxz.x, cxz.z); if (bp.length < 4) continue;
        var dropv = (it.drop + order * it.gap) * u, inward = it.inward * u;
        var path = bp.map(function (q) { var dir = new T.Vector3(cxz.x - q.x, 0, cxz.z - q.z).normalize(); return q.clone().add(new T.Vector3(0, -dropv, 0)).add(dir.multiplyScalar(inward)); });
        var a2 = it.trim ? Math.floor(path.length * it.trim[0]) : 0, b2 = it.trim ? Math.ceil(path.length * it.trim[1]) : path.length;
        path = path.slice(a2, b2); if (path.length < 3) continue;
        geos.push(tubeGeo(path, it.r * u, (it.r2 || it.r) * u));
      }
      if (!geos.length) return {miss: it.ribs[0]};
    }
    var g = geos.length > 1 ? merge(geos.map(function (x) { return x.index ? x : x; })) : geos[0];
    addUV(g); g.computeBoundingSphere();
    var mesh = new T.Mesh(g, mat(it.kind || 'nerve', it.color || (window.MORE3D.colors || {})[it.kind])); mesh.name = name;
    mesh.userData.x3d = {it: it, side: side, n: name};
    mesh.renderOrder = it.kind === 'sheet' || it.kind === 'sheath' ? 2 : 0;
    var parent = ctx.anchor ? ctx.anchor.parent : X.scene, h = holderFor(parent);
    // geometry is in world space; the holder follows the parent, so convert into the parent's frame
    parent.updateWorldMatrix(true, false);
    var inv = new T.Matrix4().copy(parent.matrixWorld).invert(); g.applyMatrix4(inv); g.computeBoundingSphere();
    h.add(mesh); return {mesh: mesh, anchor: ctx.anchor};
  }

  function buildAll() {
    if (built) return; built = true; NAMEIDX = null; buildIndex();
    var miss = [];
    D.groups.forEach(function (gr) {
      gr.items.forEach(function (it) {
        (it.sides || [null]).forEach(function (side) {
          var r; try { r = build1(it, side); } catch (e) { r = {miss: 'error ' + e.message}; }
          if (r.mesh) { r.mesh.userData.x3d.g = gr.id; var wn = it.when || gr.when, wm = wn ? findMesh(sideName(wn, side)) : null; ITEMS.push({it: it, g: gr, side: side, mesh: r.mesh, n: r.mesh.name, anchor: wm || r.anchor, follow: !!(it.follow || gr.follow || wm)}); MESHES.push(r.mesh); }
          else miss.push(sideName(it.n, side) + ' <- ' + r.miss);
        });
      });
    });
    window.__anat3dMiss = miss; if (miss.length) console.warn('anat3d: not placed', miss);
    applyGroups(); sync(); realism(); dockButton(); redraw();
  }

  // ---------------- per-frame sync: holders follow their parent's transform and visibility ----------------
  function visChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
  function sync() {
    HOLDERS.forEach(function (h, parent) {
      if (parent === X.scene) { h.matrix.identity(); h.visible = true; }
      else { parent.updateWorldMatrix(true, false); h.matrix.copy(parent.matrixWorld); h.visible = visChain(parent); }
      if (window.__anat3dCover) h.visible = false;   // a simulator is showing solid skin with nothing under it (a built wound case)
      h.matrixWorldNeedsUpdate = true;
    });
    // while the simulator shows a few parts on their own (a case close-up), extras stay only where their own organ is still solid:
    // loose sheets and lymph nodes hanging in empty space look like debris
    var iso = !!(X.S && ((X.S.focus && X.S.focus.mode === 'hide') || X.S.iso));
    var hide = X.hideGroups ? X.hideGroups(PREF.g || {}) : null;
    for (var i = 0; i < ITEMS.length; i++) { var x = ITEMS[i], am = x.anchor && x.anchor.material;
      // cutaways and case walkthroughs: surrounding nerves, vessels and lymph nodes stay out of the way unless one is picked
      var out = !!(hide && hide.indexOf(x.g.id) >= 0 && x.mesh !== sel);
      if (out) { if (x.mesh.visible) { x.mesh.visible = false; redraw(); } x.wasOut = true; continue; }
      if (x.wasOut) { x.wasOut = false; if (!(x.follow && x.anchor) && !iso) { if (x.mesh.visible !== x.on) { x.mesh.visible = x.on; redraw(); } continue; } }
      if (!(x.follow && x.anchor) && !iso && !x.isoOff) continue;
      var v = x.on && (!(x.follow && x.anchor) || (visChain(x.anchor) && (!am || am.visible !== false)));
      if (v && iso && x.mesh !== sel) v = !!x.anchor && visChain(x.anchor) && !!am && am.visible !== false && !(am.transparent && am.opacity < 0.3);
      x.isoOff = iso; if (x.mesh.visible !== v) { x.mesh.visible = v; redraw(); } }
    if (sel) { var t = performance.now() / 1000; sel.material.userData.selU.value = 0.35 + 0.3 * Math.sin(t * 5); }
  }
  function loop() { if (built) sync(); requestAnimationFrame(loop); }
  function redraw() { if (X && X.redraw) X.redraw(); }
  function applyGroups() {
    var g = PREF.g || {};
    ITEMS.forEach(function (x) { x.on = g[x.g.id] != null ? !!g[x.g.id] : !x.g.off; x.mesh.visible = x.on; });
    redraw();
  }
  function groupOn(id) { var gr = D.groups.find(function (x) { return x.id === id; }); var g = PREF.g || {}; return g[id] != null ? !!g[id] : !(gr && gr.off); }

  // ---------------- tapping an added part ----------------
  var down = null, ray = null;
  function hitAt(e) {
    var el = X.renderer.domElement, r = el.getBoundingClientRect();
    var v = new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray = ray || new T.Raycaster(); ray.setFromCamera(v, X.camera);
    var hits = ray.intersectObject(X.scene, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object; if (!o.isMesh || !visChain(o)) continue;
      var m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || m.visible === false || m.colorWrite === false) continue;
      if (m.transparent && m.opacity < 0.5 && !o.userData.x3d) continue;
      if (o.userData.x3d && o.userData.x3d.holder) continue;
      return o.userData.x3d && o.userData.x3d.it ? o : null;
    }
    return null;
  }
  function onDown(e) { if (!X || e.target !== X.renderer.domElement) return; down = [e.clientX, e.clientY, performance.now()]; }
  function onUp(e) {
    if (!X || e.target !== X.renderer.domElement || !down || !MESHES.length) return;
    var moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || performance.now() - down[2] > 650; down = null; if (moved) return;
    var o = hitAt(e); if (!o) return;
    e.stopImmediatePropagation(); e.stopPropagation(); swallowClick = performance.now();
    select(o); card(o.userData.x3d);
  }
  var swallowClick = 0;
  function onClick(e) { if (X && e.target === X.renderer.domElement && performance.now() - swallowClick < 400) { e.stopImmediatePropagation(); e.stopPropagation(); } }
  addEventListener('pointerdown', onDown, true); addEventListener('pointerup', onUp, true); addEventListener('click', onClick, true);

  function select(o) {
    if (sel) sel.material.userData.selU.value = 0;
    if (sel && sel.userData.selMat) { sel.material = sel.userData.selMat; }
    sel = null; HL.value = 0;
    if (!o) { redraw(); return; }
    // give the chosen mesh its own material copy so only it glows
    o.userData.selMat = o.material; var mm = o.material.clone(); mm.userData = {selU: {value: 0.5}};
    mm.onBeforeCompile = o.material.onBeforeCompile; mm.customProgramCacheKey = o.material.customProgramCacheKey;
    var base = o.material.onBeforeCompile; mm.onBeforeCompile = function (sh) { base(sh); sh.uniforms.vX3Sel = mm.userData.selU; sh.uniforms.x3Hl = {value: 1}; };
    o.material = mm; sel = o; redraw();
  }
  function fly(o) {
    var s = o.geometry.boundingSphere.clone(); s.applyMatrix4(o.matrixWorld);
    var c = X.camera, ct = X.controls, from = ct.target.clone(), to = s.center.clone();
    var dir = c.position.clone().sub(from).normalize(), dist = Math.max(s.radius * 2.6 / Math.tan(c.fov * Math.PI / 360), (D.minDist || 3) * (D.unit || 1));
    var p0 = c.position.clone(), p1 = to.clone().add(dir.multiplyScalar(dist)), t0 = performance.now();
    (function step() { var k = Math.min(1, (performance.now() - t0) / 650), e = k * k * (3 - 2 * k); ct.target.lerpVectors(from, to, e); c.position.lerpVectors(p0, p1, e); ct.update && ct.update(); redraw(); if (k < 1) requestAnimationFrame(step); })();
  }

  // ---------------- UI: info card and list panel ----------------
  var CSS = '.x3card,.x3pan{position:fixed;z-index:9600;background:#0e1a22;color:#e6eef4;border:1px solid #2bc4e0;border-radius:12px;box-shadow:0 10px 34px rgba(0,0,0,.55);font:14px/1.45 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;overflow:hidden}' +
    '.x3card{width:330px;max-width:calc(100vw - 16px);max-height:70vh;right:14px;top:90px}.x3pan{width:350px;max-width:calc(100vw - 16px);height:70vh;left:14px;top:80px}' +
    '.x3hd{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#13283a;cursor:move;touch-action:none;user-select:none}.x3hd b{flex:1;font-size:15px;line-height:1.25}' +
    '.x3hd button,.x3bar button{background:#10202a;color:#e6eef4;border:1px solid #2bc4e0;border-radius:8px;min-height:32px;padding:4px 10px;font:600 13.5px system-ui,sans-serif;cursor:pointer}' +
    '.x3bd{padding:10px 12px;overflow:auto;flex:1}.x3bd p{margin:0 0 8px}.x3bd .lb{color:#7fd6ea;font-weight:700;margin-right:4px}.x3bd .cl{background:#2a1f10;border-left:3px solid #f0b54a;padding:6px 8px;border-radius:6px}' +
    '.x3bar{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.x3rz{position:absolute;right:0;bottom:0;width:22px;height:22px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#2bc4e0 50%,#2bc4e0 58%,transparent 58%,transparent 70%,#2bc4e0 70%,#2bc4e0 78%,transparent 78%)}' +
    '.x3grp{border-top:1px solid rgba(120,150,170,.25);padding:6px 0}.x3grp h4{display:flex;align-items:center;gap:8px;margin:2px 0 4px;font-size:14px}.x3grp h4 span{flex:1}' +
    '.x3it{display:block;width:100%;text-align:left;background:none;border:0;color:#cfe3ee;padding:5px 6px;border-radius:6px;font:13.5px system-ui,sans-serif;cursor:pointer}.x3it:hover{background:#163244}' +
    '.x3pan input[type=search]{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid #2c4658;background:#0a141b;color:#e6eef4;font-size:14px;margin-bottom:6px}' +
    '.x3pan label{display:flex;align-items:center;gap:8px;cursor:pointer}.x3pan input[type=checkbox]{width:18px;height:18px;accent-color:#2bc4e0}.x3note{color:#9fb3c1;font-size:12.5px;margin:4px 0 8px}' +
    '.x3vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.32) 100%);z-index:1}' +
    '@media (max-width:760px){.x3card{left:8px!important;right:8px!important;top:auto!important;bottom:8px;width:auto!important;max-height:52vh}.x3pan{left:8px!important;right:8px!important;top:auto!important;bottom:8px;width:auto!important;height:60vh!important}}';
  function css() { if (document.getElementById('x3css')) return; var s = document.createElement('style'); s.id = 'x3css'; s.textContent = CSS; document.head.appendChild(s); }
  function movable(box) {
    var hd = box.querySelector('.x3hd'), rz = box.querySelector('.x3rz'), d = null, r0 = null;
    hd.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; var r = box.getBoundingClientRect(); d = [e.clientX - r.left, e.clientY - r.top]; hd.setPointerCapture(e.pointerId); });
    hd.addEventListener('pointermove', function (e) { if (!d) return; box.style.left = Math.max(0, Math.min(innerWidth - 60, e.clientX - d[0])) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - d[1])) + 'px'; box.style.right = 'auto'; box.style.bottom = 'auto'; });
    hd.addEventListener('pointerup', function () { d = null; });
    rz.addEventListener('pointerdown', function (e) { var r = box.getBoundingClientRect(); r0 = [e.clientX, e.clientY, r.width, r.height]; rz.setPointerCapture(e.pointerId); e.stopPropagation(); });
    rz.addEventListener('pointermove', function (e) { if (!r0) return; box.style.width = Math.max(240, r0[2] + e.clientX - r0[0]) + 'px'; box.style.height = Math.max(160, r0[3] + e.clientY - r0[1]) + 'px'; box.style.maxHeight = 'none'; });
    rz.addEventListener('pointerup', function () { r0 = null; });
  }
  var cardEl = null;
  function card(x) {
    css(); var it = x.it, gr = D.groups.find(function (g) { return g.id === x.g; });
    if (!cardEl) {
      cardEl = document.createElement('div'); cardEl.className = 'x3card'; cardEl.setAttribute('role', 'dialog');
      cardEl.innerHTML = '<div class="x3hd"><b></b><button type="button" class="x" aria-label="Close">✕</button></div><div class="x3bd"></div><div class="x3rz"></div>';
      document.body.appendChild(cardEl); movable(cardEl);
      cardEl.querySelector('.x').onclick = function () { cardEl.style.display = 'none'; select(null); };
    }
    cardEl.style.display = '';
    cardEl.querySelector('.x3hd b').textContent = x.n;
    var sideTxt = x.side ? (x.side === 'L' ? 'Left side shown. ' : 'Right side shown. ') : '';
    cardEl.querySelector('.x3bd').innerHTML = '<div class="x3note">' + esc((gr ? gr.name : '') + ' · ' + sideTxt + 'Added 3D part') + '</div>' +
      (it.what ? '<p><span class="lb">What it is:</span>' + esc(it.what) + '</p>' : '') + (it.does ? '<p><span class="lb">What it does:</span>' + esc(it.does) + '</p>' : '') +
      (it.clin ? '<p class="cl"><span class="lb" style="color:#f0b54a">Why it matters:</span>' + esc(it.clin) + '</p>' : '') +
      '<div class="x3bar"><button type="button" class="bv">🎯 Best view</button><button type="button" class="hg">Hide this group</button><button type="button" class="ls">🧩 All added parts</button></div>';
    var bd = cardEl.querySelector('.x3bd');
    bd.querySelector('.bv').onclick = function () { var m = ITEMS.find(function (y) { return y.n === x.n; }); if (m) fly(m.mesh); };
    bd.querySelector('.hg').onclick = function () { PREF.g = PREF.g || {}; PREF.g[x.g] = false; save(); applyGroups(); select(null); cardEl.style.display = 'none'; if (panEl) listRender(); };
    bd.querySelector('.ls').onclick = function () { panel(); };
  }
  var panEl = null;
  function panel() {
    css();
    if (!panEl) {
      panEl = document.createElement('div'); panEl.className = 'x3pan'; panEl.setAttribute('role', 'dialog');
      panEl.innerHTML = '<div class="x3hd"><b>🧩 More 3D anatomy</b><button type="button" class="x" aria-label="Close">✕</button></div><div class="x3bd">' +
        '<div class="x3note">Structures added to this model as real 3D parts. Tap one here or on the model for its card. Tick a group to show or hide it.</div>' +
        '<input type="search" placeholder="Find an added part (e.g. phrenic, node, chordae)"><label style="margin:2px 0 8px"><input type="checkbox" class="rl"> ✨ Realistic tissue shine</label><div class="lst"></div></div><div class="x3rz"></div>';
      document.body.appendChild(panEl); movable(panEl);
      panEl.querySelector('.x').onclick = function () { panEl.style.display = 'none'; };
      panEl.querySelector('input[type=search]').oninput = listRender;
      var rl = panEl.querySelector('.rl'); rl.checked = PREF.real !== false; rl.onchange = function () { PREF.real = rl.checked; save(); if (window.Real3D) window.Real3D.set(PREF.real); realism(); };
    }
    panEl.style.display = ''; listRender();
  }
  function listRender() {
    var q = (panEl.querySelector('input[type=search]').value || '').toLowerCase().trim(), out = '';
    var match = function (x) { if (!q) return true; var s = (x.n + ' ' + (x.it.what || '') + ' ' + (x.it.aka || '')).toLowerCase(); return q.split(/\s+/).every(function (w) { return s.indexOf(w) >= 0 || (w.length > 4 && s.indexOf(w.slice(0, w.length - 1)) >= 0); }); };
    D.groups.forEach(function (gr) {
      var its = ITEMS.filter(function (x) { return x.g === gr && match(x); }); if (!its.length) return;
      out += '<div class="x3grp"><h4><label><input type="checkbox" data-g="' + esc(gr.id) + '"' + (groupOn(gr.id) ? ' checked' : '') + '><span>' + esc(gr.name) + ' (' + its.length + ')</span></label></h4>' +
        its.map(function (x) { return '<button type="button" class="x3it" data-n="' + esc(x.n) + '">' + esc(x.n) + '</button>'; }).join('') + '</div>';
    });
    var l = panEl.querySelector('.lst'); l.innerHTML = out || '<p class="x3note">No added part matches.</p>';
    l.querySelectorAll('input[data-g]').forEach(function (c) { c.onchange = function () { PREF.g = PREF.g || {}; PREF.g[c.dataset.g] = c.checked; save(); applyGroups(); }; });
    l.querySelectorAll('.x3it').forEach(function (b) { b.onclick = function () {
      var x = ITEMS.find(function (y) { return y.n === b.dataset.n; }); if (!x) return;
      if (!x.mesh.visible) { PREF.g = PREF.g || {}; PREF.g[x.g.id] = true; save(); applyGroups(); listRender(); }
      if (window.__X3D_beforeFly) window.__X3D_beforeFly(x);
      if (innerWidth <= 760) panEl.style.display = 'none';
      select(x.mesh); card(x.mesh.userData.x3d); fly(x.mesh);
    }; });
  }
  window.Anat3D = {real: function (on) { PREF.real = !!on; save(); if (window.Real3D) window.Real3D.set(PREF.real); realism(); }, open: panel, items: function () { return ITEMS; }, miss: function () { return window.__anat3dMiss; }, rebuild: function () { ITEMS.forEach(function (x) { x.mesh.parent && x.mesh.parent.remove(x.mesh); }); ITEMS = []; MESHES = []; built = false; BOX.clear(); VERTS.clear(); buildAll(); }};

  // button in the study dock (or the heart's study row), next to Anatomy and physiology
  function dockButton() {
    var tries = 0;
    (function place() {
      var host = document.querySelector('.sdock') || document.querySelector('.studyrow');
      if (host && ITEMS.length && !host.querySelector('.x3btn')) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'x3btn' + (host.classList.contains('studyrow') ? ' btn' : '');
        b.textContent = '🧩 More 3D anatomy (' + ITEMS.length + ')'; b.title = 'Extra nerves, vessels, lymphatics, ligaments and other parts added to this model';
        b.onclick = panel; host.appendChild(b);
      }
      if (++tries < 60) setTimeout(place, 1500);
    })();
  }

  // ---------------- realism: wet sheen on soft tissue, soft vignette ----------------
  var DRY = /bone|skull|vertebra|rib\b|ribs|sternum|manubrium|xiphoid|clavicle|scapula|humerus|radius|ulna|femur|tibia|fibula|patella|pelvis|hip bone|sacrum|coccyx|phalan|carpal|tarsal|metacarp|metatars|talus|calcaneus|cuneiform|cuboid|navicular|scaphoid|lunate|triquetr|pisiform|trapez|capitate|hamate|mandible|maxilla|teeth|tooth|incisor|molar|canine|premolar|skin|atlas|axis|disk|disc|cartilage|frontal|parietal|occipital|temporal bone|sphenoid|ethmoid|vomer|zygomatic|nasal|lacrimal|palatine|concha|hyoid|sesamoid|device|catheter|tube|wire|lead|needle|stent|pump|cannula|drain|pad/i;
  // fine surface relief (procedural bump) added on top of each sim's own shader; soft tissue also gets a wet clearcoat
  var BUMP_V = 'varying vec3 vX3R;', BUMP_F = 'varying vec3 vX3R;\n' + NOISE;
  function bumpCode(freq, amp) {
    return '\n{ vec3 x3p = vX3R * ' + freq.toFixed(3) + '; float x3hh = x3n(x3p) * 0.55 + x3n(x3p * 2.7 + 1.3) * 0.3 + x3n(x3p * 6.1 + 4.1) * 0.15;' +
      ' vec3 x3sp = -vViewPosition; vec3 x3dx = dFdx(x3sp), x3dy = dFdy(x3sp); float x3hx = dFdx(x3hh), x3hy = dFdy(x3hh);' +
      ' vec3 x3r1 = cross(x3dy, normal), x3r2 = cross(normal, x3dx); float x3det = dot(x3dx, x3r1);' +
      ' vec3 x3g = sign(x3det) * (x3hx * x3r1 + x3hy * x3r2); normal = normalize(abs(x3det) * normal - ' + amp.toFixed(3) + ' * x3g); }\n';
  }
  function addBump(m, freq, amp) {
    if (m.userData.x3b) return;
    var ob = m.onBeforeCompile, ok = m.customProgramCacheKey, hadKey = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey');
    var baseKey = hadKey ? ok.call(m) : ob.toString();
    m.userData.x3b = {ob: ob, ok: ok, hadKey: hadKey};
    m.onBeforeCompile = function (sh, r) {
      ob.call(this, sh, r);
      if (sh.vertexShader.indexOf('#include <project_vertex>') < 0 || sh.fragmentShader.indexOf('#include <normal_fragment_maps>') < 0) return;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + BUMP_V).replace('#include <project_vertex>', 'vX3R = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + BUMP_F).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + bumpCode(freq, amp));
    };
    m.customProgramCacheKey = function () { return baseKey + '|x3b' + freq + ':' + amp; };
    m.needsUpdate = true;
  }
  function dropBump(m) {
    var b = m.userData.x3b; if (!b) return;
    m.onBeforeCompile = b.ob; if (b.hadKey) m.customProgramCacheKey = b.ok; else delete m.customProgramCacheKey;
    delete m.userData.x3b; m.needsUpdate = true;
  }
  var done = new Map();
  function realism() {
    if (!X) return; var on = PREF.real !== false && !(D && D.noShine), u = D.unit || 1;
    X.scene.traverse(function (o) {
      if (!o.isMesh || o.isInstancedMesh || o.userData.x3d) return; var m = o.material;   // blood cells and other swarms stay smooth: the speckle is bigger than they are
 if (!m || Array.isArray(m) || !(m.isMeshPhysicalMaterial || m.isMeshStandardMaterial)) return;
      if (m.transparent && m.opacity < 0.9) return;
      if (m.__r3d && window.Real3D && window.Real3D.look) { dropBump(m); return; }   // real3d.js gives this part its real tissue surface: no speckle or shine on top
      var nm = nameOf(o), dry = DRY.test(nm), bone = dry && !/skin|device|catheter|tube|wire|lead|needle|stent|pump|cannula|drain|pad|tooth|teeth|incisor|molar|canine/i.test(nm);
      if (!done.has(m)) done.set(m, {cc: m.isMeshPhysicalMaterial ? m.clearcoat : 0, ccr: m.clearcoatRoughness, kind: dry ? (bone ? 'bone' : 'dry') : 'soft'});
      var base = done.get(m);
      if (base.kind === 'dry') return;
      if (on) { if (base.kind === 'bone') addBump(m, 2.0 / u, 0.1 * u); else addBump(m, 1.3 / u, 0.16 * u); } else dropBump(m);
      if (base.kind === 'soft' && m.isMeshPhysicalMaterial && base.cc <= 0.05) {
        var want = on ? (D.shine || 0.32) : base.cc;
        if (Math.abs(m.clearcoat - want) > 1e-3) { var flip = (m.clearcoat > 0) !== (want > 0); m.clearcoat = want; m.clearcoatRoughness = on ? 0.42 : base.ccr; if (flip) m.needsUpdate = true; }
      }
    });
    var el = X.renderer.domElement.parentElement;
    if (el && !D.noVignette) {
      var v = el.querySelector(':scope > .x3vig');
      if (on && !v) { v = document.createElement('div'); v.className = 'x3vig'; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(v); css(); }
      if (!on && v) v.remove();
    }
    redraw();
  }

  // ---------------- start: wait for the sim's scene and its anchor meshes ----------------
  function ready() {
    X = window.__X3D; D = window.MORE3D; if (!X || !D) return false; T = X.THREE;
    // wait until the first anchor of the first group exists (the model has loaded)
    var probe = D.ready || (D.groups[0] && D.groups[0].items[0] && JSON.stringify(D.groups[0].items[0]).match(/"@?([^"]{3,})",\s*[\d.]/));
    NAMEIDX = null; buildIndex();
    var key = typeof probe === 'string' ? probe : probe ? probe[1] : null;
    if (key && !findMesh(sideName(key, 'R'))) return false;
    return true;
  }
  var n = 0;
  (function wait() {
    if (ready()) { setTimeout(function () { try { buildAll(); } catch (e) { console.error('anat3d', e); } requestAnimationFrame(loop); }, 400); setInterval(function () { try { realism(); } catch (e) {} }, 4000); return; }
    if (++n < 240) setTimeout(wait, 500);
  })();
})();
