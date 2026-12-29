// cutcap.js: solid, tissue-like cut faces for the slice tools of the 3D simulators that only clipped their models
// (the organs used to look hollow when sliced). Works with a renderer-wide clipping plane or one set on the materials.
// How: while a slice is on, every solid part also draws its inside (back) faces with a shader that paints the picture
// of the cut plane there: organ grain, bone with cortex and marrow, muscle bundles, fat lobules, hollow tubes with
// a wall and a lumen. Follows the Realistic / Simple switch (AnimLook). Needs window.__X3D from the sim's core.js.
//   window.__CUTCAP = {kind(mesh) -> [kind, mainHex, secondHex] | null | false,   optional per-sim override (false = no cap)
//                      skip(mesh) -> true: this part has a cut face of its own just now, so none is painted on the plane}
// Load as a classic script after the sim's module: <script src="../cutcap.js?v=N" defer></script>
(function () {
  if (window.CutCap) return;
  var X, T, U, MATS = {}, CAPS = [], SOL = [], PASS = [], sten = false, plane = null, on = true, ccPl, ccReal, ccSz, uOn = {value: 0};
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
        '  else if (ccK < 1.5) { rim = 1.0 - smoothstep(0.12, 0.5, th); vec3 q = h / ccU + 0.3 * vec3(ccN(uv * 2.7), ccN(uv * 2.7 + 7.0), ccN(uv * 2.7 + 13.0)); float px = length(fwidth(h)) / ccU; vec3 q1 = q * 22.0, q2 = q.yzx * 35.0 + 2.1; float s = max(1.0 - smoothstep(0.2, 0.6, abs(dot(sin(q1), cos(q1.yzx)))), 0.7 - 0.7 * smoothstep(0.12, 0.5, abs(dot(sin(q2), cos(q2.yzx)))));   // spongy bone: two nets of thin struts with marrow in the gaps; they fade when a pixel is wider than them, or they would flicker',
        '    vec3 q3 = q.zxy * 14.0 + 0.7; float fa = 0.34 + 0.26 * (1.0 - smoothstep(0.2, 0.8, abs(dot(sin(q3), cos(q3.yzx))))), g = mix(mix(0.45, fa, 1.0 - smoothstep(0.10, 0.22, px)), s, 1.0 - smoothstep(0.03, 0.10, px)); vec3 mar = mix(ccB * mix(vec3(0.85, 0.6, 0.6), vec3(1.25, 1.7, 1.1), ccN(uv * 1.7)), ccA, 0.62 * g); col = mix(mar, ccA * 0.97, smoothstep(0.25, 0.7, rim)); }',
        '  else if (ccK < 2.5) { rim = 1.0 - smoothstep(0.0, 0.25, th); float c = ccC(uv * 3.8), px = length(fwidth(h)) / ccU, g = 1.0 - smoothstep(0.05, 0.16, px); col = mix(ccA * 1.12, ccA * 0.74, smoothstep(0.15, 0.6, c) * (0.35 + 0.65 * g)) * (0.95 + g * (0.2 * ccN(uv * 16.0) - 0.05)); col = mix(col, ccB, smoothstep(0.6, 0.74, c) * 0.42 * g); col = mix(col, ccB, rim * 0.6); }',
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
    return {vs: 'varying vec3 ccW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); ccW = w.xyz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; }',
      fs: ['uniform vec4 ccPl; uniform vec3 ccA; uniform vec3 ccB; uniform float ccK; uniform float ccU; uniform float ccReal; varying vec3 ccW;',
        FN,
        'void main(){',
        '  if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;',
        BODY,
        '  gl_FragColor = vec4(col, 1.0);', '  #include <tonemapping_fragment>', '  ' + cs, '}'].join('\n')};
  }
  // A closed solid gets a true cut face, painted exactly on the cut plane: the stencil buffer counts the faces behind the plane
  // (inside faces minus outside faces is 1 only where the plane runs through the solid), so overlapping parts no longer show through each other.
  var DEPTH = ['  vec2 nd = gl_FragCoord.xy / ccSz * 2.0 - 1.0; vec3 dw = vec3((nd.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (nd.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0) * mat3(viewMatrix);',
    '  float tt = -(dot(ccPl.xyz, cameraPosition) + ccPl.w) / dot(ccPl.xyz, dw); gl_FragDepth = clamp(0.5 + 0.5 * (projectionMatrix[3][2] - projectionMatrix[2][2] * tt) / tt, 0.0, 1.0);'].join('\n');
  function matSolid(kind, a, b) {
    var key = 'S' + kind + a + '.' + b; if (MATS[key]) return MATS[key]; var m = matFor(kind, a, b, false).clone(), un = matFor(kind, a, b, false).uniforms; m.uniforms = Object.assign({ccSz: ccSz}, un);
    m.fragmentShader = 'uniform vec2 ccSz; uniform mat4 projectionMatrix;\n' + m.fragmentShader.replace('if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;', 'if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;\n' + DEPTH);
    m.stencilWrite = true; m.stencilFunc = T.NotEqualStencilFunc; m.stencilRef = 0; m.stencilZPass = m.stencilZFail = T.ZeroStencilOp; m.stencilFail = T.KeepStencilOp; return MATS[key] = m;
  }
  function pass(side, op) { var m = new T.MeshBasicMaterial({colorWrite: false, depthWrite: false, depthTest: false, side: side}); m.stencilWrite = true; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = m.stencilZFail = op; return m; }
  function closed(g) {   // the area vectors of a closed skin add up to zero
    if (g.userData._closed !== undefined) return g.userData._closed; var p = g.attributes.position.array, ix = g.index && g.index.array, n = ix ? ix.length : p.length / 3, X0 = 0, Y0 = 0, Z0 = 0, W = 0;
    for (var t = 0; t < n; t += 3) { var i = (ix ? ix[t] : t) * 3, j = (ix ? ix[t + 1] : t + 1) * 3, k = (ix ? ix[t + 2] : t + 2) * 3, ax = p[j] - p[i], ay = p[j + 1] - p[i + 1], az = p[j + 2] - p[i + 2], bx = p[k] - p[i], by = p[k + 1] - p[i + 1], bz = p[k + 2] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; X0 += x; Y0 += y; Z0 += z; W += Math.sqrt(x * x + y * y + z * z); }
    return g.userData._closed = W > 0 && Math.sqrt(X0 * X0 + Y0 * Y0 + Z0 * Z0) / W < 0.012;
  }
  var BX = null, CN = null;
  function crosses(m, pl) { var g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); BX = BX || new T.Box3(); CN = CN || new T.Vector3(); BX.copy(g.boundingBox).applyMatrix4(m.matrixWorld); BX.getCenter(CN); var d = pl.distanceToPoint(CN), e = (Math.abs(pl.normal.x) * (BX.max.x - BX.min.x) + Math.abs(pl.normal.y) * (BX.max.y - BX.min.y) + Math.abs(pl.normal.z) * (BX.max.z - BX.min.z)) / 2; return Math.abs(d) < e + 1.5 * U; }
  function passes(pl) {   // one set for the plane of the whole renderer, one for each plane that sits on the materials
    var g = pl === X.renderer.clippingPlanes[0], i = 0; for (; i < PASS.length; i++) if (PASS[i].pl === (g ? null : pl)) return PASS[i];
    var o = {pl: g ? null : pl, up: pass(T.BackSide, T.IncrementWrapStencilOp), down: pass(T.FrontSide, T.DecrementWrapStencilOp), zero: pass(T.FrontSide, T.ZeroStencilOp)}; if (!g) [o.up, o.down, o.zero].forEach(function (m) { m.clippingPlanes = [pl]; }); PASS.push(o); return o;
  }
  function size(r) { r.getDrawingBufferSize(ccSz.value); }      // asked while the picture is being drawn: it may be smaller than the screen (real3d.js, section 14)
  function trueFace(m, k, pl) {
    var P = passes(pl), L = [P.up, P.down, matSolid(k[0], k[1], k[2]), P.zero].map(function (mt) { var c = new T.Mesh(m.geometry, mt); c.userData.cutcap = true; c.raycast = function () {}; c.matrixAutoUpdate = false; c.frustumCulled = m.frustumCulled; c.onBeforeRender = size; m.add(c); return c; });
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); var b = m.geometry.boundingBox, o = {L: L, v: (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z), on: false}; SOL.push(o);
    SOL.sort(function (p, q) { return q.v - p.v; }).forEach(function (o, i) { o.L.forEach(function (c, j) { c.renderOrder = -9000 + i * 4 + j; }); });   // big parts first, small ones over them
    return o;
  }
  function matFor(kind, a, b, late) {
    var key = kind + a + '.' + b + (late ? 'L' : ''); if (MATS[key]) return MATS[key];
    var sh = shader();
    return MATS[key] = new T.ShaderMaterial({vertexShader: sh.vs, fragmentShader: sh.fs, side: T.BackSide, transparent: !!late, depthWrite: true, polygonOffset: !!late, polygonOffsetFactor: 0, polygonOffsetUnits: -2,   // late: in the see-through pass, after its own two-sided part (which draws the same faces, so the cap goes a hair in front; by a fixed step, as one that grows with the slope draws thin lines through the skin)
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
      if (sten) {   // true cut face where the part is a closed solid that the plane runs through; the older way for the rest
        var H = window.__CUTCAP, so = pl && closed(m.geometry) && !(H && H.skip && H.skip(m)), S = m.userData._sol;
        if (so && S === undefined) { var ks = kindOf(m); S = m.userData._sol = ks ? trueFace(m, ks, pl) : false; if (S) S.pl = pl; }
        if (S) { if (so && S.pl !== pl) { var P = passes(pl); S.pl = pl; S.L[0].material = P.up; S.L[1].material = P.down; S.L[3].material = P.zero; } S.on = !!so && crosses(m, pl); if (S.L[0].geometry !== m.geometry) S.L.forEach(function (c) { c.geometry = m.geometry; }); if (S.on) n++; if (so) { found = found || pl; if (cap && cap.visible) { cap.visible = false; if (cap.userData.dp) cap.userData.dp.visible = false; } return; } }
      }
      if (pl) { found = found || pl; if (!cap) { var k = kindOf(m); if (!k) { m.userData._cap = cap = false; } else { var late = m.material.side === T.DoubleSide; cap = new T.Mesh(m.geometry, matFor(k[0], k[1], k[2], late)); cap.userData.cutcap = true; cap.raycast = function () {}; cap.matrixAutoUpdate = false; cap.frustumCulled = m.frustumCulled; cap.renderOrder = late ? (m.renderOrder || 0) + 0.01 : -1; m.add(cap); m.userData._cap = cap; CAPS.push(cap);
          // a see-through part does not write depth, so its inside would show through its own front: lay the front down in depth first
          if (m.material.transparent && !m.material.depthWrite && !m.userData.lesion) { var dm = new T.MeshBasicMaterial({colorWrite: false}); dm.clippingPlanes = m.material.clippingPlanes || null; var dp = new T.Mesh(m.geometry, dm); dp.userData.cutcap = true; dp.raycast = function () {}; dp.matrixAutoUpdate = false; dp.renderOrder = -2; dp.frustumCulled = m.frustumCulled; cap.userData.dp = dp; m.add(dp); } } }
        if (cap) { if (cap.geometry !== m.geometry) cap.geometry = m.geometry; if (!cap.visible) cap.visible = true; if (cap.userData.dp) { cap.userData.dp.visible = true; if (cap.userData.dp.geometry !== m.geometry) cap.userData.dp.geometry = m.geometry; } n++; } }
      else if (cap && cap.visible) { cap.visible = false; if (cap.userData.dp) cap.userData.dp.visible = false; }
    });
    plane = found; uOn.value = found ? 1 : 0; if (n !== lastN) { lastN = n; if (X.redraw) X.redraw(); }
  }
  function face() { if (!SOL.length) return; X.renderer.getDrawingBufferSize(ccSz.value); var c = X.camera, d = plane && c ? plane.distanceToPoint(c.position) < 0 : false; for (var i = 0; i < SOL.length; i++) { var o = SOL[i], v = d && o.on; if (o.L[0].visible !== v) for (var j = 0; j < 4; j++) o.L[j].visible = v; } }   // seen from behind there is no cut face
  function follow() { if (plane) ccPl.value.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); face(); }      // before every picture: the faces keep up with the slider
  function start() {
    X = window.__X3D; if (!X || !X.scene || !X.renderer) return false; T = X.THREE; U = (window.MORE3D && window.MORE3D.unit) || 1;
    ccPl = {value: new T.Vector4(0, 1, 0, 1e9)}; ccSz = {value: new T.Vector2(1, 1)}; try { var ca = X.renderer.getContext().getContextAttributes(); sten = !!(ca && ca.stencil && X.camera && X.camera.isPerspectiveCamera && X.renderer.capabilities.isWebGL2); } catch (e) { sten = false; } ccReal = {value: window.AnimLook && !window.AnimLook.real() ? 0 : 1};
    if (window.AnimLook && window.AnimLook.on) window.AnimLook.on(function () { ccReal.value = window.AnimLook.real() ? 1 : 0; if (X.redraw) X.redraw(); });
    var S = X.scene, before = S.onBeforeRender; S.onBeforeRender = function () { follow(); return before && before.apply(this, arguments); };
    setInterval(function () { try { scan(); } catch (e) { console.warn('cutcap', e); } }, 220);
    return true;
  }
  window.CutCap = {set: function (v) { on = !!v; scan(); }, scan: function () { scan(); follow(); }, count: function () { return CAPS.filter(function (c) { return c.visible; }).length; }};
  if (!start()) { var t = setInterval(function () { if (start()) clearInterval(t); }, 400); }
})();
