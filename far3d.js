// Simpler shapes for what is far away, in every simulator (2026-12-29).
// A body has over a million triangles. Seen as a whole most of them are far smaller than one point of the screen, and the
// graphics chip still works on each: that was half of the time a picture took, on phones and hospital computers even more.
// This file has simpler versions of every shape worked out beside the page (fine/far.js, a few tenths of a second after the
// simulator has opened) and lends them to the picture where the difference is under half a point of the screen. A version is
// only a shorter list of triangles over the same points, so colors, fibers, tendons, beating and pulsing stay as they are.
// Between pictures every shape holds its own list again: tapping, painting, labels and cutting work exactly as before.
// real3d.js loads this file after the first pictures and calls it for each one; it also works in light mode.
// Switch: ?far=0 in the address. Far3D.stats() tells what it does, Far3D.show(false) turns it off to compare.
(function () {
  'use strict';
  var W = window, H = W.__r3dFar; if (!H || W.Far3D) return;
  var V = 2, E = [0, 0.015, 0.04, 0.1, 0.25];            // how far off a simpler shape is at most (cm), one value for each level; 0 is the shape itself
  var FEW = 600;                                         // shapes with fewer corners than this (200 triangles) stay as they are
  var OWN = /^(position|normal|uv\d?|tangent|aC|aD|r3d(?!T$|Q$|Ax$).*)$/;      // these belong to the points themselves; everything else is painted on them
  var LIST = [], IN = [], QUEUE = [], WAIT = {}, id = 0, open = 0, worker = null, T = null, hide = false, err = null, news = 0, told = 0, done = 0, work = 0, tri0 = 0, tri1 = 0;
  var F = W.Far3D = {ver: 1, on: on, off: off, see: see, begin: function () { LIST.length = 0; }, level: level, list: list, touch: touch,
    show: function (v) { hide = !v; F.ver++; H.poke(); }, stats: function () { return {shapes: LIST.length, ready: done, waiting: QUEUE.length + open, ms: Math.round(work), triangles: [Math.round(tri0), Math.round(tri1)], err: err, single: single}; }};
  var single = 0, load = 0;                              // load: triangle corners the worker has in hand

  // ---- which shapes
  function see(o) {                                      // every part of the scene, at each look of real3d.js
    if (o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || Array.isArray(o.material)) return;
    var g = o.geometry, s = g.__far; if (s === undefined) s = know(g); if (!s) return;
    LIST.push(o); if (!s.state && s.t < performance.now() && shown(o)) ask(s);
  }
  function know(g) {
    var P = g.attributes && g.attributes.position, I = g.index; g.__far = null;
    if (!I || !P || !P.array || P.isInterleavedBufferAttribute || I.count < FEW || g.groups.length || Object.keys(g.morphAttributes || {}).length) return null;
    return g.__far = {g: g, state: 0, t: 0, n: 0, L: null, I: I, iv: 0, P: P, pv: 0, A: {}, at: []};
  }
  function shown(o) { var m = o.material; if (!m || m.visible === false || m.opacity !== undefined && m.opacity < 0.02) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; }
  function even(a) {                                     // is this painted the same all over the part?
    if (a.__ev === a.version && a.__ea === a.array) return a.__e; var x = a.array, z = a.itemSize, n = a.count * z, i, j, r = true;
    for (j = 0; j < z && r; j++) { var v = x[j], d = a.normalized ? 3 : 0.004 + Math.abs(v) * 0.004; for (i = j + z; i < n; i += z) if (x[i] - v > d || v - x[i] > d) { r = false; break; } }
    a.__ev = a.version; a.__ea = a.array; return a.__e = r;
  }
  function touch(g, k) {                                 // a part was painted or changed: are its simpler versions still right?
    var s = g.__far; if (!s || s.state !== 2 || OWN.test(k) && k !== 'position') return;
    if (!right(s)) { s.L = null; F.ver++; }
  }
  function right(s) {
    var g = s.g, A = g.attributes, k, a, q, n = 0;
    if (g.index !== s.I || s.I.version !== s.iv || A.position !== s.P || s.P.version !== s.pv) return again(s);
    for (k in A) {
      if (OWN.test(k)) continue; a = A[k]; q = s.A[k]; n++; if (q && q.a === a && q.v === a.version) continue;
      if (!a.array || a.isInterleavedBufferAttribute) return again(s); if (even(a)) { s.A[k] = {a: a, v: a.version}; continue; }
      if (q && q.same && same(q, a)) { q.a = a; q.v = a.version; continue; }
      return again(s);
    }
    return true;
  }
  function same(q, a) { var x = a.array, y = q.same, n = a.count * a.itemSize, i; if (y.length !== n) return false; for (i = 0; i < n; i++) if (Math.abs(x[i] - y[i]) > q.d) return false; return true; }
  function again(s) {                                    // worked out anew once the part has come to rest. One that never does stays as it is
    s.state = 0; s.n++; s.t = performance.now() + Math.min(20000, 600 * Math.pow(1.7, s.n)); s.I = s.g.index; s.P = s.g.attributes.position; if (!s.I || !s.P || s.I.count < FEW || s.P.isInterleavedBufferAttribute) s.state = -1; else tri(s, -1); done--; return false;
  }
  function tri(s, k) { tri0 += k * s.I.count / 3; tri1 += k * (s.L && s.L[2] ? s.L[2].length : s.I.count) / 3; }

  // ---- the work beside the page
  function ask(s) { s.state = 1; QUEUE.push(s); if (!F.tick) F.tick = setTimeout(next, 80); }
  function next() {
    F.tick = 0; if (err || !QUEUE.length) return; if (!worker) { if (worker === null) start(); return; }
    if (H.busy()) { F.tick = setTimeout(next, 250); return; }      // fiber courses are still being laid
    var t = performance.now(), s; if (QUEUE.length > 1 && !QUEUE.sorted) { QUEUE.sort(function (a, b) { return a.I.count - b.I.count; }); QUEUE.sorted = true; }
    while (QUEUE.length && open < 80 && load < 6e5 && performance.now() - t < 5) { s = QUEUE.pop(); if (s.state === 1) try { send(s); } catch (e) { s.state = -1; } }
    if (QUEUE.length && open < 80 && load < 6e5) F.tick = setTimeout(next, 12); if (!QUEUE.length) QUEUE.sorted = false;
  }
  function send(s) {
    var g = s.g, A = g.attributes, P = A.position, n = P.count, p = new Float32Array(n * 3), C = [], k, a, i, j, z, x, y, w = 0;
    s.I = g.index; s.iv = s.I.version; s.P = P; s.pv = P.version; s.A = {}; s.L = null;
    if (P.array instanceof Float32Array && P.itemSize === 3 && !P.normalized) p.set(P.array.length === n * 3 ? P.array : P.array.subarray(0, n * 3)); else for (i = 0; i < n; i++) { p[i * 3] = P.getX(i); p[i * 3 + 1] = P.getY(i); p[i * 3 + 2] = P.getZ(i); }
    if (A.normal && A.normal.array && !A.normal.isInterleavedBufferAttribute) C.push([A.normal, 0, 1, A.normal.normalized ? 1 / 127 : 1], [A.normal, 1, 1, A.normal.normalized ? 1 / 127 : 1], [A.normal, 2, 1, A.normal.normalized ? 1 / 127 : 1]);
    for (k in A) {
      if (OWN.test(k)) continue; a = A[k]; if (!a.array || a.isInterleavedBufferAttribute) { s.state = -1; return; } s.A[k] = {a: a, v: a.version}; if (even(a)) continue;
      z = a.itemSize; x = a.array; if (k === 'r3dQ') { for (j = 0; j < z; j++) C.push([a, j, 3, 1 / 3]); continue; } if (k === 'r3dAx') { C.push([a, 3, 3, 1 / 40]); continue; }
      var d = 0; for (j = 0; j < z; j++) { var lo = 1e9, hi = -1e9; for (i = j; i < n * z; i += z) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i]; } if (hi - lo > 1e-6 && C.length < 24) { C.push([a, j, 3, 1 / (hi - lo)]); d = Math.max(d, hi - lo); } }
      if (n * z < 4e5) { s.A[k].same = x.slice(0, n * z); s.A[k].d = d * 0.03; }      // to notice a coat of paint that changes nothing
    }
    y = new Float32Array(n * C.length); w = C.map(function (c) { return c[2]; });
    C.forEach(function (c, q) { var x = c[0].array, z = c[0].itemSize, f = c[3], m = C.length; for (var i = 0, a = c[1], b = q; i < n; i++, a += z, b += m) y[b] = x[a] * f; });
    i = new Uint32Array(s.I.array.length === s.I.count ? s.I.array : s.I.array.subarray(0, s.I.count)); WAIT[++id] = s; open++; load += s.c = i.length; y = {id: id, i: i, p: p, a: y, w: w, e: E.slice(1), r: thick(A, p, n), r3: H.wide * (H.k || 1)}; worker.postMessage(y, y.r ? [i.buffer, p.buffer, y.a.buffer, y.r.buffer] : [i.buffer, p.buffer, y.a.buffer]);
  }
  // Nerves, small vessels and tendons are never drawn thinner than about one point of the screen (real3d.js, section 3). The simpler
  // versions have to fit that thicker tube: worked out from the thin one they would be flat ribbons with gaps.
  function thick(A, p, n) {                              // how thick the tube is at each point (cm), 0: not a thin tube
    var C = A.aC, R = A.r3dT, r, i, x, y, z, any = false; if (!A.normal || !H.wide || !(C && C.array || R && R.array)) return null; r = new Float32Array(n);
    if (C && C.array) for (i = 0; i < n; i++) { x = p[i * 3] - C.getX(i); y = p[i * 3 + 1] - C.getY(i); z = p[i * 3 + 2] - C.getZ(i); r[i] = Math.sqrt(x * x + y * y + z * z); if (r[i] < E[4] * H.wide * (H.k || 1)) any = true; }
    else for (x = R.array, y = R.itemSize, i = 0; i < n; i++) if (x[i * y]) { r[i] = x[i * y] / 255 * H.thin; any = true; }
    return any ? r : null;
  }
  function start() {                                     // the worker's text is fetched and run from memory: that also works inside the app
    worker = false;
    fetch(H.base + 'fine/far.js?v=' + V).then(function (r) { if (!r.ok) throw new Error('no worker'); return r.text(); }).then(function (x) {
      worker = new Worker(URL.createObjectURL(new Blob([x], {type: 'text/javascript'})));
      worker.onmessage = function (e) {
        var d = e.data, s = WAIT[d.id]; delete WAIT[d.id]; open--; if (s) load -= s.c; work += d.ms || 0;
        if (s) { if (d.err || !d.L) { s.state = -1; if (d.err) err = d.err; } else if (s.state === 1) { s.L = [null].concat(d.L); s.at = []; s.state = 2; done++; tri(s, 1); if (right(s)) tell(); else s.L = null; } }
        if (QUEUE.length && !F.tick) F.tick = setTimeout(next, 0);
      };
      worker.onerror = function (e) { if (e.preventDefault) e.preventDefault(); stop(e); }; next();
    }).catch(stop);
  }
  function tell() { news++; var t = performance.now(); if (!QUEUE.length && !open || t - told > 700) { told = t; news = 0; F.ver++; H.poke(); } else if (!F.late) F.late = setTimeout(function () { F.late = 0; if (news) { news = 0; told = performance.now(); F.ver++; H.poke(); } }, 300); }
  function stop(e) { err = String(e && e.message || e); if (worker) worker.terminate(); worker = false; QUEUE.length = 0; }

  // ---- how far away is it: which level may stand in
  var PX = 0.5;                                          // points of the picture (not of the page: a sharp screen has two of them in each)
  function level(b, m, r, cam, old) {                    // b: a box, m: where it stands, old: the level it had (it must be clearly better to change)
    if (hide || !b || b.min.x > b.max.x) return 0;
    var p = cam.projectionMatrix.elements, h = H.tall ? H.tall(r) : r.domElement.height, c = cam.matrixWorld.elements, e = m.elements, k = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]) || 1, f, l;
    if (p[11] === 0) f = p[5] * h / 2 * k;
    else {
      var x = c[12] - e[12], y = c[13] - e[13], z = c[14] - e[14], q = 1 / (k * k), dx = (x * e[0] + y * e[1] + z * e[2]) * q, dy = (x * e[4] + y * e[5] + z * e[6]) * q, dz = (x * e[8] + y * e[9] + z * e[10]) * q;
      dx = Math.max(b.min.x - dx, 0, dx - b.max.x); dy = Math.max(b.min.y - dy, 0, dy - b.max.y); dz = Math.max(b.min.z - dz, 0, dz - b.max.z);
      f = p[5] * h / 2 * 1.1 / Math.max(Math.sqrt(dx * dx + dy * dy + dz * dz), 1e-3);
    }
    f *= H.k || 1; for (l = E.length - 1; l > 0; l--) if (E[l] * f <= PX * (l <= old ? 1.1 : 0.95)) break; return l;
  }
  function list(g, l) { var s = g.__far; return l && s && s.state === 2 && s.L && s.L[l] || null; }      // the shorter list of triangles, or none

  // ---- before and after each picture: the parts that are drawn by themselves (bundles ask for their lists on their own)
  function on(r, cam) {
    if (hide || !done || !cam || !cam.isCamera) return; T = T || H.three(); if (!T) return; single = 0;
    for (var i = 0; i < LIST.length; i++) {
      var o = LIST[i], g = o.geometry, s = g.__far, l, a; if (!s || s.state !== 2 || o.layers.mask === 0 || H.held(o) || s.in || g.index !== s.I || g.drawRange.start || g.drawRange.count !== Infinity || !shown(o) || o.material.wireframe) continue;
      if (!right(s)) { s.L = null; F.ver++; continue; }
      if (!g.boundingBox) g.computeBoundingBox(); l = s.l = level(g.boundingBox, o.matrixWorld, r, cam, s.l || 0); if (!l || !(a = s.L[l])) continue;
      while (l > 1 && s.L[l - 1] === a) l--; if (!s.at[l]) s.at[l] = new T.BufferAttribute(a, 1); s.o = o; s.in = true; g.index = s.at[l]; IN.push(s); single++;
    }
  }
  function off() { for (var i = 0; i < IN.length; i++) { var s = IN[i]; if (s.at.indexOf(s.g.index) >= 0) s.g.index = s.I; s.in = false; } IN.length = 0; }
  H.ready(F);
})();
