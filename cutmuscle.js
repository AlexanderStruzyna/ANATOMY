// cutmuscle.js: all 424 muscles of the bones simulator, only for the step "Cut through at the problem" (cutstep.js) of simulators whose own
// model has few or no muscles (kidney, reproductive, vessels). Without them a cut limb would be bone in fat. Same body, same place (cm, y up).
// The file is fetched the first time a cut is shown, and only the muscles that the plane crosses are put into the scene.
//   CutMuscle.show({unpack: () => import('./meshpack.js'), root, ax: 'x'|'y'|'z', at, own: RegExp|null, near: [x, y, z], R, clip: planes on the material}) -> Promise(parts)
//   CutMuscle.hide()          takes them out again;   CutMuscle.parts()   the ones shown now, for the names
// Built from musculoskeletal/body.bin: see tools/README.md, 'The step "Cut through at the problem"'.
(function () {
  if (window.CutMuscle) return;
  var here = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), data = null, shown = [], mat = null, turn = 0;
  function load(unpack) {
    return data = data || Promise.all([fetch(here + 'cutmuscle.json?v=1').then(function (r) { return r.json(); }), unpack().then(function (m) { return m.unpackMesh(here + 'cutmuscle.mpk?v=1'); })]).then(function (a) {
      if (!a[1]) throw new Error('muscles not unpacked'); var off = 0; a[0].forEach(function (p) { p.off = off; off += p.v * 6 + p.t * 6; p.buf = a[1]; }); return a[0]; }).catch(function (e) { data = null; throw e; });
  }
  function mesh(T, p) {
    if (p.mesh) return p.mesh; var q = new Uint16Array(p.buf, p.off, p.v * 3), P = new Float32Array(p.v * 3), g = new T.BufferGeometry();
    for (var i = 0; i < P.length; i++) { var k = i % 3; P[i] = p.lo[k] + q[i] * (p.hi[k] - p.lo[k]) / 65535; }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(new Uint16Array(p.buf, p.off + p.v * 6, p.t * 3), 1)); g.computeVertexNormals(); g.computeBoundingBox();
    mat = mat || new T.MeshPhysicalMaterial({color: 0x9c3a32, roughness: 0.55, clearcoat: 0.2});
    p.mesh = new T.Mesh(g, mat); p.mesh.userData.part = p; p.mesh.raycast = function () {}; return p.mesh;
  }
  function hide() { turn++; shown.forEach(function (p) { if (p.mesh.parent) p.mesh.parent.remove(p.mesh); }); shown = []; }
  window.CutMuscle = {hide: hide, parts: function () { return shown; },
    show: function (o) {
      hide(); var my = turn; return load(o.unpack).then(function (L) {
        if (my !== turn) return shown; var i = {x: 0, y: 1, z: 2}[o.ax];
        L.forEach(function (p) { if (p.lo[i] > o.at || p.hi[i] < o.at || (o.own && o.own.test(p.n))) return;
          if (o.near) for (var k = 0; k < 3; k++) if (k !== i && (p.lo[k] > o.near[k] + o.R || p.hi[k] < o.near[k] - o.R)) return;
          o.root.add(mesh(window.__X3D.THREE, p)); shown.push(p); });
        if (mat) mat.clippingPlanes = o.clip || null;
        if (window.CutCap) window.CutCap.scan(); if (window.CutStep && window.CutStep.renew) window.CutStep.renew(); if (window.__X3D.redraw) window.__X3D.redraw(); return shown; });
    }};
})();
