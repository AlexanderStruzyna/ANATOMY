// cutcap.js: solid, tissue-like cut faces for the slice tools of the 3D simulators that only clipped their models
// (the organs used to look hollow when sliced). Works with a renderer-wide clipping plane or one set on the materials.
// How: while a slice is on, every solid part also draws its inside (back) faces with a shader that paints the picture
// of the cut plane there: organ grain, bone with cortex and marrow, muscle bundles, fat lobules, hollow tubes with
// a wall and a lumen. Follows the Realistic / Simple switch (AnimLook). Needs window.__X3D from the sim's core.js.
//   window.__CUTCAP = {kind(mesh) -> [kind, mainHex, secondHex] | null | false}   optional per-sim override (false = no cap)
// Load as a classic script after the sim's module: <script src="../cutcap.js?v=N" defer></script>
(function () {
  if (window.CutCap) return;
  var X, T, U, MATS = {}, CAPS = [], plane = null, on = true, ccPl, ccReal, uOn = {value: 0};
  var KINDS = {organ: 0, bone: 1, muscle: 2, fat: 3, hollow: 4, lob: 5, lung: 6};
  var BY_C = {lung: ['lung', 0xd99a96, 0x6e2a2c], bone: ['bone', 0xe9dcc0, 0x8f3f34], cart: ['organ', 0xcfd8dc, 0xaab8c0], cartilage: ['organ', 0xcfd8dc, 0xaab8c0], tooth: ['bone', 0xf2ecdc, 0xc9a58f],
    skin: ['fat', 0xe8c77a, 0xd9a58c], wall: ['muscle', 0x9c3f38, 0xd8b9a0], floor: ['muscle', 0x9c3f38, 0xd8b9a0], muscle: ['muscle', 0x9c3f38, 0xd8b9a0], diaph: ['muscle', 0x9c3f38, 0xd8b9a0], mouthm: ['muscle', 0xa3483f, 0xd8b9a0], heart: ['muscle', 0x8a2f2a, 0x4a0f12],
    gut: ['hollow', 0xd9938c, 0x5a2326], gb: ['hollow', 0x7d9a45, 0x33501a], blad: ['hollow', 0xd8b0a0, 0xb9a040], liver: ['organ', 0x7c2f24, 0x4a1a16], spleen: ['organ', 0x5a2238, 0x3a1424], kid: ['organ', 0x8a3a2c, 0xc98a6a], adr: ['organ', 0xd8a24a, 0x7a4a2a],
    panc: ['lob', 0xe0b98c, 0xb98a5a], art: ['hollow', 0xe0b0a0, 0x8a0f14], vein: ['hollow', 0x8a90c0, 0x3a1038], portal: ['hollow', 0xa98ab8, 0x3a1038], pduct: ['hollow', 0xf2d27a, 0x8a6a20],
    brain: ['organ', 0xd9a0a4, 0xc48a90], gyr: ['organ', 0xd9a0a4, 0xc48a90], wm: ['organ', 0xe8c4c0, 0xd9a0a4], cbl: ['lob', 0xd49a9c, 0xb87a80], bs: ['organ', 0xe0b8b0, 0xc8989a], deep: ['organ', 0xc89094, 0xb07a80], cord: ['organ', 0xe8cfc4, 0xb8908c], nerve: ['organ', 0xf0d890, 0xc8a860], organ: ['organ', 0xb5655c, 0x7a3a34]};
  var FN = [
        'float ccH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
        'float ccN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ccH(i), ccH(i + vec2(1.0, 0.0)), f.x), mix(ccH(i + vec2(0.0, 1.0)), ccH(i + 1.0), f.x), f.y); }',
        'float ccF(vec2 p){ return 0.5 * ccN(p) + 0.3 * ccN(p * 2.3 + 7.0) + 0.2 * ccN(p * 5.1 + 3.0); }',
        'float ccC(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = vec2(ccH(i + g), ccH(i + g + 17.3)); d = min(d, length(g + o - f)); } return d; }'].join('\n');
  var BODY = [
        '  vec3 rd = normalize(ccW - cameraPosition); float den = dot(ccPl.xyz, rd);',
        '  float t = -(dot(ccPl.xyz, cameraPosition) + ccPl.w) / (abs(den) < 1e-5 ? 1e-5 : den); vec3 h = t > 0.0 ? cameraPosition + rd * t : ccW;',
        '  float th = length(ccW - h) / ccU;                       // how much tissue lies behind this point of the face (cm)',
        '  vec3 n = ccPl.xyz; vec3 a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))); vec3 b = cross(n, a); vec2 uv = vec2(dot(h, a), dot(h, b)) / ccU;',
        '  vec3 col = ccA; float rim;',
        '  if (ccReal < 0.5) { rim = 1.0 - smoothstep(0.0, 0.5, th); col = ccK > 3.5 && ccK < 4.5 ? mix(ccB, ccA, rim) : ccK > 0.5 && ccK < 1.5 ? mix(ccB * 1.2, ccA, rim) : ccA; }',
        '  else if (ccK < 0.5) { rim = 1.0 - smoothstep(0.0, 0.35, th); col = ccA * (0.84 + 0.3 * ccF(uv * 2.6)); float v = smoothstep(0.86, 0.9, ccN(uv * 5.0 + 11.0)); col = mix(col, ccB * 0.8, v * 0.7); col = mix(col, ccB, rim * 0.55); }',
        '  else if (ccK < 1.5) { rim = 1.0 - smoothstep(0.12, 0.5, th); float c = ccC(uv * 9.0); vec3 mar = mix(ccB * 0.8, ccB * 1.2, ccN(uv * 3.0)); mar = mix(mar, ccA * 0.9, 0.45 * smoothstep(0.14, 0.03, abs(c - 0.42))); col = mix(mar, ccA * (0.94 + 0.08 * ccN(uv * 9.0)), smoothstep(0.25, 0.7, rim)); }',
        '  else if (ccK < 2.5) { rim = 1.0 - smoothstep(0.0, 0.25, th); float c = ccC(uv * 3.2); col = mix(ccA * 1.12, ccA * 0.74, smoothstep(0.15, 0.6, c)) * (0.9 + 0.2 * ccN(uv * 16.0)); col = mix(col, ccB, smoothstep(0.62, 0.72, c) * 0.55); col = mix(col, ccB, rim * 0.6); }',
        '  else if (ccK < 3.5) { rim = 1.0 - smoothstep(0.1, 0.3, th); float c = ccC(uv * 2.6); col = mix(ccA * 1.06, ccA * 0.8, smoothstep(0.5, 0.74, c)); col = mix(col, ccB, rim); }',
        '  else if (ccK < 4.5) { rim = 1.0 - smoothstep(0.18, 0.5, th); col = mix(ccB * (0.75 + 0.4 * ccF(uv * 3.0)), ccA * (0.9 + 0.2 * ccN(uv * 8.0)), rim); }',
        '  else if (ccK > 5.5) { rim = 1.0 - smoothstep(0.0, 0.16, th); float c = ccC(uv * 5.5), g = ccC(uv * 1.15 + 3.7);',          // lung: a fine sponge with cut airways and vessels
        '    col = ccA * (0.86 + 0.26 * ccF(uv * 1.7)) * (0.94 + 0.12 * ccN(uv * 14.0)); col = mix(col, ccB, smoothstep(0.34, 0.16, c) * 0.62);',
        '    float q = ccH(floor(uv * 1.15 + 3.7)); col = mix(col, mix(vec3(0.80, 0.62, 0.56), vec3(0.42, 0.05, 0.06), step(0.5, q)), smoothstep(0.17, 0.14, g)); col = mix(col, vec3(0.10, 0.02, 0.03), smoothstep(0.115, 0.085, g)); col = mix(col, ccA * 0.8, rim * 0.6); }',
        '  else { rim = 1.0 - smoothstep(0.0, 0.3, th); float c = ccC(uv * 3.6); col = mix(ccA * 1.06, ccB, smoothstep(0.55, 0.8, c)) * (0.92 + 0.14 * ccN(uv * 12.0)); col = mix(col, ccB * 0.9, rim * 0.5); }',
        '  vec3 v = -rd; float s = sign(dot(n, v)); float ndv = abs(dot(n, v)); col *= 0.7 + 0.3 * ndv;',
        '  vec3 hv = normalize(normalize(v + vec3(0.25, 0.6, 0.2)) + v); col += pow(max(dot(hv, n * s), 0.0), 42.0) * 0.16 * ccReal * (0.6 + 0.8 * ccN(uv * 7.0));'].join('\n');
  function shader() {
    var cs = parseInt(T.REVISION, 10) >= 154 ? '#include <colorspace_fragment>' : '#include <encodings_fragment>';
    return {vs: 'varying vec3 ccW; void main(){ ccW = (modelMatrix * vec4(position, 1.0)).xyz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; }',       // the place on the screen is worked out as three.js does it for the part itself
      fs: ['uniform vec4 ccPl; uniform vec3 ccA; uniform vec3 ccB; uniform float ccK; uniform float ccU; uniform float ccReal; varying vec3 ccW;',
        FN,
        'void main(){',
        '  if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;',
        BODY,
        '  gl_FragColor = vec4(col, 1.0);', '  #include <tonemapping_fragment>', '  ' + cs, '}'].join('\n')};
  }
  function matFor(kind, a, b, late) {
    var key = kind + a + '.' + b + (late ? 'L' : ''); if (MATS[key]) return MATS[key];
    var sh = shader();
    return MATS[key] = new T.ShaderMaterial({vertexShader: sh.vs, fragmentShader: sh.fs, side: T.BackSide, transparent: !!late, depthWrite: true, polygonOffset: !!late, polygonOffsetFactor: 0, polygonOffsetUnits: -2,   // late: in the see-through pass, after its own two-sided part (which draws the same faces)
      uniforms: {ccPl: ccPl, ccReal: ccReal, ccU: {value: U}, ccK: {value: KINDS[kind] || 0}, ccA: {value: new T.Color(a)}, ccB: {value: new T.Color(b)}}});
  }
  function kindOf(m) {
    var H = window.__CUTCAP; if (H && H.kind) { var r = H.kind(m); if (r === false) return null; if (r) return r; }
    var p = m.userData.part, c = p && (p.c || p.cat || p.k); if (c && BY_C[c]) return BY_C[c];
    var col = m.material.color ? m.material.color.getHex() : 0xc98b80, hsl = {}; new T.Color(col).getHSL(hsl); if (hsl.l > 0.93 || (m.material.map && hsl.l > 0.8)) col = 0xc98b80;
    var d = new T.Color(col).multiplyScalar(0.6).getHex();
    if (m.userData.lesion) return ['organ', col, d];
    if (m.geometry.type === 'TubeGeometry' || m.userData.curve) return ['hollow', col, d];
    return ['organ', col, d];
  }
  function planeOf(m) { var mp = m.material.clippingPlanes; return (mp && mp.length === 1 && mp[0]) || (X.renderer.clippingPlanes.length === 1 && X.renderer.clippingPlanes[0]) || null; }
  // drawn solid now? (real3d.js shows a body solid that its simulator draws as thin glass)
  function solid(a) { return !(a.transparent && a.opacity < 0.3) || !!(window.Real3D && window.Real3D.solid && window.Real3D.solid(a)); }
  function eligible(m) {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.userData.cutcap || Array.isArray(m.material)) return false;
    var a = m.material; if (!a || a.visible === false || a.colorWrite === false || a.wireframe) return false;
    if (a.side === T.BackSide || (a.side === T.DoubleSide && !(m.userData.part && /muscle|bone|cartilage|skin/.test(m.userData.part.c || '') && !a.userData.noCap)) || a.isMeshBasicMaterial || a.isShaderMaterial || a.isMeshDepthMaterial || a.isLineBasicMaterial) return false;
    if (!solid(a)) return false;
    if (m.userData.x3d && (m.userData.x3d.holder || (m.userData.x3d.it && m.userData.x3d.it.type === 'sheet'))) return false;
    var g = m.geometry; if (!g || !g.attributes || !g.attributes.position || g.attributes.position.count < 24) return false;
    return true;
  }
  // Two-sided organ materials (they also move with breathing and peristalsis in their own shader) paint the cut face
  // themselves: their inside faces get the same picture, so the face always fits the moving organ.
  function wrap(mat, k) {
    if (mat.userData._capW) return; mat.userData._capW = 1;
    var prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    var un = {ccPl: ccPl, ccReal: ccReal, ccOn: uOn, ccU: {value: U}, ccK: {value: KINDS[k[0]] || 0}, ccA: {value: new T.Color(k[1])}, ccB: {value: new T.Color(k[2])}};
    mat.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(mat, sh, r);
      for (var n in un) sh.uniforms[n] = un[n];
      sh.vertexShader = 'varying vec3 ccW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n ccW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform vec4 ccPl; uniform vec3 ccA; uniform vec3 ccB; uniform float ccK; uniform float ccU; uniform float ccReal; uniform float ccOn; varying vec3 ccW;\n' + FN + '\n' +
        sh.fragmentShader.replace('#include <tonemapping_fragment>', 'if (ccOn > 0.5 && !gl_FrontFacing) {\n' + BODY + '\n gl_FragColor = vec4(col, 1.0); }\n#include <tonemapping_fragment>');
    };
    mat.customProgramCacheKey = function () { return pk + '|cutcap'; };
    mat.needsUpdate = true;
  }
  var lastN = -1;
  function scan() {
    if (!X) return; var found = null, n = 0;
    X.scene.traverse(function (m) {
      if (!m.isMesh || m.userData.cutcap) return;
      var a0 = m.material;
      if (on && a0 && !Array.isArray(a0) && a0.side === T.DoubleSide && m.userData.part && !a0.userData._capW && (a0.isMeshStandardMaterial || a0.isMeshPhysicalMaterial) && solid(a0) && (!/muscle|bone|cartilage|skin|lung|perit|diaph/.test(m.userData.part.c || '') || m.userData.part.c === 'lung' && window.Real3D && window.Real3D.solid && window.Real3D.solid(a0)) && planeOf(m)) { var k0 = kindOf(m); if (k0) wrap(a0, k0); else a0.userData._capW = 1; }
      if (a0 && a0.userData && a0.userData._capW && planeOf(m)) found = found || planeOf(m);
      var cap = m.userData._cap, pl = on && eligible(m) ? planeOf(m) : null;
      if (pl) { found = found || pl; if (!cap) { var k = kindOf(m); if (!k) { m.userData._cap = cap = false; } else { var late = m.material.side === T.DoubleSide; cap = new T.Mesh(m.geometry, matFor(k[0], k[1], k[2], late)); cap.userData.cutcap = true; cap.raycast = function () {}; cap.matrixAutoUpdate = false; cap.frustumCulled = m.frustumCulled; cap.renderOrder = late ? (m.renderOrder || 0) + 0.01 : -1; m.add(cap); m.userData._cap = cap; CAPS.push(cap);
          // a see-through part does not write depth, so its inside would show through its own front: lay the front down in depth first
          if (m.material.transparent && !m.material.depthWrite && !m.userData.lesion) { var dm = new T.MeshBasicMaterial({colorWrite: false}); dm.clippingPlanes = m.material.clippingPlanes || null; var dp = new T.Mesh(m.geometry, dm); dp.userData.cutcap = true; dp.raycast = function () {}; dp.matrixAutoUpdate = false; dp.renderOrder = -2; dp.frustumCulled = m.frustumCulled; cap.userData.dp = dp; m.add(dp); } } }
        if (cap) { if (cap.geometry !== m.geometry) cap.geometry = m.geometry; if (!cap.visible) cap.visible = true; if (cap.userData.dp) { cap.userData.dp.visible = true; if (cap.userData.dp.geometry !== m.geometry) cap.userData.dp.geometry = m.geometry; } n++; } }
      else if (cap && cap.visible) { cap.visible = false; if (cap.userData.dp) cap.userData.dp.visible = false; }
    });
    plane = found; uOn.value = found ? 1 : 0; if (n !== lastN) { lastN = n; if (X.redraw) X.redraw(); }
  }
  function follow() { if (plane) ccPl.value.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); }      // before every picture: the faces keep up with the slider
  function start() {
    X = window.__X3D; if (!X || !X.scene || !X.renderer) return false; T = X.THREE; U = (window.MORE3D && window.MORE3D.unit) || 1;
    ccPl = {value: new T.Vector4(0, 1, 0, 1e9)}; ccReal = {value: window.AnimLook && !window.AnimLook.real() ? 0 : 1};
    if (window.AnimLook && window.AnimLook.on) window.AnimLook.on(function () { ccReal.value = window.AnimLook.real() ? 1 : 0; if (X.redraw) X.redraw(); });
    var S = X.scene, before = S.onBeforeRender; S.onBeforeRender = function () { follow(); return before && before.apply(this, arguments); };
    setInterval(function () { try { scan(); } catch (e) { console.warn('cutcap', e); } }, 220);
    return true;
  }
  window.CutCap = {set: function (v) { on = !!v; scan(); }, scan: function () { scan(); follow(); }, count: function () { return CAPS.filter(function (c) { return c.visible; }).length; }};
  if (!start()) { var t = setInterval(function () { if (start()) clearInterval(t); }, 400); }
})();
