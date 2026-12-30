// Detailed body shapes for what is seen up close, in every simulator that has the BodyParts3D body.
// The simulators open with light shapes: small files, quick to load and to tap. Those kept one in twenty of the original
// triangles, and with the rest went the bundles of the muscles, the face, the fine marks and edges of bones. This file brings
// them back while the model is being looked at: it measures which shapes look angular on the screen right now, has their
// detailed version fetched and fitted beside the page (fine/worker.js; the files are made by tools/fine/build.mjs), and lends
// it to the geometry for the length of a picture. Between pictures every geometry holds its own light shape again, so tapping,
// painting by point, labels and cutting work exactly as before. Whatever a simulator keeps on the points of the light shape
// (colors, tendon, fiber courses, how far a place moves) is carried over to the detailed one, and again when it changes.
// real3d.js loads this file after the first pictures and calls it before and after each one. Switch: ?fine=0 in the address.
(function () {
  'use strict';
  var W = window, H = W.__r3dFine; if (!H || W.Fine3D) return;
  var V = 3, VL = 4, BASE = H.base + 'fine/', KEYS = null, OFF = [0, 0, 0], LIST = [], ON = [], IN = [], HERE = [], WAIT = {}, NO = {}, id = 0, open = 0, worker = null, T = null;
  var MAX = H.touch ? 9e5 : 2.4e6;                       // triangles of detail in a picture; what is kept ready may be twice that
  var NEED = H.touch ? 0.8 : 0.5;                        // how far off (in points of the screen) a light shape may be; the middle one half as much again.
                                                         // (1.2 on phones until 2026-12-29: then the detailed shape came so late that it could be seen to jump in)
                                                         // Half a point does not show in the outline, but the fibers and grooves of a muscle do (a computer draws them at almost no cost: 85 shapes 0.1 ms)
  var FIB = 0.07;                                        // a light muscle counts as at least so far off (cm): its outline is good, but its fibers are not the real ones
  var GIVE = 1.6e5, MS = 5;                              // triangles handed to the graphics chip in one picture, and the time (ms) for carrying over
  var LESS = H.touch ? 2.5e4 : 6e4, MS1 = 2;             // the same while the model is being moved: each picture has to be on time
  var aimed = -1e9, camSig = '', came = 0, carried = 0, total = 0, err = null;

  fetch(BASE + H.sim + '.json?v=' + VL).then(function (r) { if (!r.ok) throw new Error('no list ' + r.status); return r.json(); }).then(function (d) {
    KEYS = {}; OFF = d.off; d.parts.forEach(function (p) { var k = p[0] + '/' + p[1]; (KEYS[k] = KEYS[k] || []).push({lo: [p[2], p[3], p[4]], file: p[5], k: p[6], tri: p[7], mid: p[8], e: Math.max(p[9] / 1000, /^muscle/.test(p[5]) ? FIB : 0), name: p[10], size: [p[11], p[12], p[13]], em: p[14] / 1000}); });
    H.changed();
  }).catch(stop);
  function stop(e) { err = String(e && e.message || e); ON.length = 0; LIST.length = 0; KEYS = null; if (worker) { worker.terminate(); worker = null; } H.poke(); }

  // ---- which geometry is which shape
  function know(g) {
    var P = g.attributes.position, I = g.index, c, i, k, a, lo, hi, best = null, bd = 1e9; g.__fine = null;
    if (!I || !P || P.isInterleavedBufferAttribute || !P.array || !(c = KEYS[P.count + '/' + I.count / 3]) || g.groups.length || Object.keys(g.morphAttributes || {}).length) return null;
    a = P.array; lo = [1e9, 1e9, 1e9]; hi = [-1e9, -1e9, -1e9]; for (i = 0; i < P.count * 3; i += 3) for (k = 0; k < 3; k++) { if (a[i + k] < lo[k]) lo[k] = a[i + k]; if (a[i + k] > hi[k]) hi[k] = a[i + k]; }
    c = c.filter(function (s) { return Math.abs(hi[0] - lo[0] - s.size[0]) + Math.abs(hi[1] - lo[1] - s.size[1]) + Math.abs(hi[2] - lo[2] - s.size[2]) < 0.006; }); if (!c.length) return null;
    c.forEach(function (s) { var d = Math.abs(lo[0] - s.lo[0]) + Math.abs(lo[1] - s.lo[1]) + Math.abs(lo[2] - s.lo[2]); if (d < bd) { bd = d; best = s; } });
    // some parts were moved to stand around their own middle: then the way they were moved counts too
    return g.__fine = {g: g, s: best, off: bd < 0.02 ? OFF : [OFF[0] + lo[0] - best.lo[0], OFF[1] + lo[1] - best.lo[1], OFF[2] + lo[2] - best.lo[2]], moved: bd >= 0.02, same: c.length, state: 0, px: 0, cm: 0, at: null, ix: null, full: null, half: null, src: {}, ver: {}, used: false, t: 0, busy: 0};
  }
  function see(o) {                                      // every part of the scene, at each look of real3d.js
    if (!KEYS || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || !o.geometry.attributes) return;
    var s = o.geometry.__fine; if (s === undefined) s = know(o.geometry); if (!s || s.state < 0) return;
    if (s.moved && s.same > 1) { s.state = -1; return; }  // two shapes of the same size, and no way to tell which one this is
    LIST.push(o);
  }

  // ---- what is needed: how many points of the screen the light shape is off, for everything in view
  function aim(r, cam) {
    var t = performance.now(), h = H.tall ? H.tall(r) : r.domElement.height, e = cam.matrixWorldInverse.elements, p = cam.projectionMatrix.elements, sig = [h, e[0], e[1], e[2], e[4], e[12], e[13], e[14], p[0], p[5], LIST.length].join();
    if (t - aimed < 260 || (sig === camSig && t - aimed < 2500)) return; aimed = t; camSig = sig;
    var i, o, g, s, b, m, x, y, z, c, f = p[5] * h / 2, persp = p[11] !== 0, R, want = [], sum = 0, all = 0, k;
    for (i = 0; i < LIST.length; i++) { s = LIST[i].geometry.__fine; if (s) s.now = s.cm = 0; }
    for (i = 0; i < LIST.length; i++) {
      o = LIST[i]; g = o.geometry; s = g.__fine; if (!s || s.state < 0 || !shown(o)) continue;
      b = g.boundingSphere; if (!b) { g.computeBoundingSphere(); b = g.boundingSphere; } m = o.matrixWorld.elements; c = b.center;
      x = m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12]; y = m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13]; z = m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14]; k = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]); R = b.radius * k;
      var vx = e[0] * x + e[4] * y + e[8] * z + e[12], vy = e[1] * x + e[5] * y + e[9] * z + e[13], vz = -(e[2] * x + e[6] * y + e[10] * z + e[14]);
      if (vz < -R) continue; var w = persp ? Math.max(vz, R * 0.3, 0.5) : 1, sx = p[0] / w, sy = p[5] / w; if (Math.abs(vx) * sx > 1 + R * sx || Math.abs(vy) * sy > 1 + R * sy) continue;      // out of view
      s.cm = Math.max(s.cm, k * f / (persp ? Math.max(vz - R * 0.7, vz * 0.25, 0.5) : 1)); s.now = s.cm * s.s.e;            // points of the screen in a centimeter there
    }
    for (i = 0; i < LIST.length; i++) { s = LIST[i].geometry.__fine; if (!s || s.state < 0 || s.mark === aimed) continue; s.mark = aimed; if (s.now) s.far = s.now < NEED * (s.far ? 0.8 : 0.55); s.px = s.now || s.px * 0.8;      // far: seen from so far away again that the light shape does
      if (s.state || s.now > NEED) want.push(s); }
    want.sort(function (a, b) { return b.px - a.px; });
    for (i = 0; i < want.length; i++) {                  // the most needed ones first, as many as fit: all in the middle version ...
      s = want[i]; k = s.s.mid || s.s.tri; s.fits = !i || sum + k <= MAX && all + s.s.tri <= (H.touch ? 1.4 : 2) * MAX; if (s.fits) { sum += k; all += s.s.tri; } else if (s.state) drop(s);
    }
    for (i = 0; i < want.length; i++) {                  // ... and those where that is not enough in the full one, as long as there is room
      s = want[i]; if (!s.fits) continue; if (s.now) s.fine = !s.s.mid || s.cm * s.s.em > NEED * (s.fine ? 1.4 : 1.6); s.lod = 0;
      if (s.s.mid && (!s.fine || sum + s.s.tri - s.s.mid > MAX)) s.lod = 1; else if (s.s.mid) sum += s.s.tri - s.s.mid;
      if (!s.state && s.now > NEED) ask(s); else if (s.state === 2) s.ix = s.lod ? s.half : s.full;
    }
  }
  function shown(o) { var m = o.material; if (!m || m.visible === false || (m.opacity !== undefined && m.opacity < 0.06)) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; }

  // ---- fetching and fitting
  var QUEUE = [];
  function ask(s) { s.state = 1; QUEUE.push(s); QUEUE.sort(function (a, b) { return b.px - a.px; }); next(); }
  function next() {
    if (!worker && worker !== false) start(); if (!worker) return;
    while (QUEUE.length && open < 5) {
      var s = QUEUE.shift(), g = s.g, P = g.attributes.position, n = P.count * 3; if (s.state !== 1) continue;
      s.src.position = P; s.ver.position = P.version; WAIT[++id] = s; open++;
      worker.postMessage({id: id, url: BASE + s.s.file + '.bin?v=' + V, k: s.s.k, off: s.off, p: P.array.length === n ? P.array : P.array.slice(0, n), i: g.index.array});
    }
  }
  function start() {                                     // the worker's text is fetched and run from memory: that also works inside the app
    worker = false;
    fetch(BASE + 'worker.js?v=' + VL).then(function (r) { if (!r.ok) throw new Error('no worker'); return r.text(); }).then(function (x) {
      var u = URL.createObjectURL(new Blob([x], {type: 'text/javascript'})); worker = new Worker(u);
      worker.onmessage = function (e) { var d = e.data, s = WAIT[d.id]; delete WAIT[d.id]; open--; if (s) { if (d.err) { NO[s.s.file] = d.err; s.state = -1; } else if (s.state === 1) take(s, d); } next(); };
      worker.onerror = function (e) { if (e.preventDefault) e.preventDefault(); stop(e); };
      next();
    }).catch(stop);
  }
  function take(s, d) {
    T = T || H.three(); if (d.far > 3) { s.state = -1; NO[s.s.name] = 'far ' + d.far.toFixed(2); return; }       // not the same shape after all
    s.full = new T.BufferAttribute(d.i, 1); s.full.of = s.g.index; if (d.j.length) { s.half = new T.BufferAttribute(d.j, 1); s.half.of = s.g.index; } s.ix = s.lod && s.half || s.full; s.m = d.m; s.w = d.g; s.n = d.p.length / 3;
    s.at = {position: new T.BufferAttribute(d.p, 3), normal: new T.BufferAttribute(d.n, 3)}; s.own = d.q ? {r3dAx: 1, r3dQ: 1} : {}; s.state = 2;
    s.at.r3dAx = new T.BufferAttribute(d.a, 4, true); if (d.q) s.at.r3dQ = new T.BufferAttribute(d.q, 3); if (d.o) { s.own = {hb: 1, hc: 1}; s.at.hb = new T.BufferAttribute(d.o, 4, true); s.at.hc = new T.BufferAttribute(d.h, 4, true); }          // a muscle brings its own fibers, everything else its relief (a nerve or vessel gets the course of the light shape instead)
    s.t = came = performance.now(); ON.push(s); total += s.s.tri; H.poke();
  }
  function drop(s) {                                     // back to the light shape; three.js frees what a geometry holds when it is disposed of
    var i = ON.indexOf(s), g = s.g; if (s.state === 2) { total -= s.s.tri; if (i >= 0) ON.splice(i, 1); if (s.used && !s.in) { var a = g.attributes, x = g.index; g.attributes = Object.assign({fineI: s.full}, s.half ? {fineJ: s.half} : null, s.at); g.index = s.ix; try { g.dispatchEvent({type: 'dispose'}); } finally { g.attributes = a; g.index = x; } } }
    s.state = 0; s.at = s.ix = s.full = s.half = s.m = s.w = null; s.src = {}; s.ver = {}; s.used = false;
  }

  // ---- carrying over what a simulator keeps on the points
  function label(a) {                                    // numbers that name something (a lobe, a zone) must not be mixed
    if (a.__fl !== undefined && a.__flv === a.version) return a.__fl; if (a.normalized) { a.__flv = a.version; return a.__fl = []; } var x = a.array, n = a.count * a.itemSize, S = {}, c = 0, i, r = [], j;
    for (j = 0; j < a.itemSize; j++) { S = {}; c = 0; for (i = j; i < n; i += a.itemSize) { if (x[i] !== Math.round(x[i])) { c = 99; break; } if (!S[x[i]]) { S[x[i]] = 1; if (++c > 40) break; } } r.push(c > 2 && c <= 40); }
    a.__flv = a.version; return a.__fl = r;
  }
  function carry(s, k, a) {
    var m = s.m, w = s.w, z = a.itemSize, x = a.array, n = s.n, b = s.at[k], out, i, j, q, p0, p1, p2, w0, w1, w2, hv, L;
    if (!b || b.itemSize !== z || b.array.constructor !== x.constructor) b = s.at[k] = new T.BufferAttribute(new x.constructor(n * z), z, a.normalized); out = b.array;
    if (k === 'r3dAx' || k === 'r3dQ') {                 // fiber courses: a direction has no front end, and a course may start anew at a seam
      var ax = k === 'r3dAx', D = s.g.attributes.r3dAx.array;
      for (i = 0; i < n; i++) {
        q = i * 3; w0 = w[q]; w1 = w[q + 1]; w2 = w[q + 2]; p0 = m[q]; p1 = m[q + 1]; p2 = m[q + 2]; hv = w0 >= w1 && w0 >= w2 ? p0 : w1 >= w2 ? p1 : p2; var h4 = hv * 4, d0 = dot(D, p0 * 4, h4), d1 = dot(D, p1 * 4, h4), d2 = dot(D, p2 * 4, h4);
        if (ax) { w0 *= d0 < 0 ? -1 : 1; w1 *= d1 < 0 ? -1 : 1; w2 *= d2 < 0 ? -1 : 1; for (j = 0; j < 3; j++) out[i * 4 + j] = (x[p0 * 4 + j] * w0 + x[p1 * 4 + j] * w1 + x[p2 * 4 + j] * w2) / 255; out[i * 4 + 3] = x[h4 + 3]; }
        else { var ok = d0 > 0 && d1 > 0 && d2 > 0 && D[p0 * 4 + 3] === D[h4 + 3] && D[p1 * 4 + 3] === D[h4 + 3] && D[p2 * 4 + 3] === D[h4 + 3]; for (j = 0; j < 3; j++) { var a0 = x[p0 * 3 + j], a1 = x[p1 * 3 + j], a2 = x[p2 * 3 + j]; out[q + j] = ok && Math.abs(a0 - a1) < 4 && Math.abs(a1 - a2) < 4 && Math.abs(a0 - a2) < 4 ? (a0 * w0 + a1 * w1 + a2 * w2) / 255 : x[hv * 3 + j]; } }
      }
    } else {
      L = label(a);
      for (j = 0; j < z; j++) for (i = 0, q = 0; i < n; i++, q += 3) {
        w0 = w[q]; w1 = w[q + 1]; w2 = w[q + 2]; out[i * z + j] = L[j] ? x[(w0 >= w1 && w0 >= w2 ? m[q] : w1 >= w2 ? m[q + 1] : m[q + 2]) * z + j] : (x[m[q] * z + j] * w0 + x[m[q + 1] * z + j] * w1 + x[m[q + 2] * z + j] * w2) / 255;
      }
    }
    b.needsUpdate = true; s.src[k] = a; s.ver[k] = a.version; carried += n;
  }
  function dot(D, a, b) { return D[a] * D[b] + D[a + 1] * D[b + 1] + D[a + 2] * D[b + 2]; }
  function fresh(s, t0) {                                // is the detailed shape up to date? false: this picture still shows the light one
    var A = s.g.attributes, k, a, t;
    if (A.position !== s.src.position || A.position.version !== s.ver.position || s.g.index !== s.ix.of) { if (++s.busy > 3) s.state = -1; else drop(s); return false; }       // the simulator changed the shape itself
    for (k in A) {
      if (k === 'position' || k === 'normal' || s.own[k]) continue; a = A[k]; if (s.src[k] === a && s.ver[k] === a.version) continue;
      if (!a.array || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute) { s.state = -1; return false; }
      t = performance.now(); if (t - t0 > ms) { late = true; if (s.used && s.src[k] && s.at[k]) continue; return false; }      // out of time: yesterday's paint for one more picture, not the light shape (that would flicker)
      if (s.src[k]) { s.many = t - (s.last || 0) < 400 ? (s.many || 0) + 1 : 0; s.last = t; if (s.many > 40) { s.rest = t + 4000; s.many = 0; } }            // painted anew in every picture: too dear, light shape for a while
      carry(s, k, a);
    }
    return true;
  }

  // ---- before and after each picture
  var late = false, depth = 0, hide = false, ms = MS;
  // Does the device keep up? The time from picture to picture is measured while it draws. Under about 42 a second the detail is
  // halved, and once more if need be; if that does not make it faster, something else is slow, and the detail comes back. Later,
  // when everything runs well again, the detail is given another chance (twice): often it was only the page still loading.
  var pace = {on: false, t: 0, n: 0, at: 0, L: [], m: 0, less: 0, max: 0, need: 0, cut: 0, good: 0, up: 0};
  function tick(t) {
    var d = t - pace.t, n = pace.n, m; pace.t = t; pace.n = 0; if (performance.now() - pace.at > 400 || pace.less > 8) { pace.on = false; return; } W.requestAnimationFrame(tick);
    if (!n || d > 500 || !ON.length || performance.now() - came < 900) return; pace.L.push(d); if (pace.L.length < 45) return; m = pace.L.sort(function (a, b) { return a - b; })[22]; pace.L = [];
    if (pace.m && m > pace.m * 0.88) { MAX = pace.max; NEED = pace.need; pace.less = 9; } else if (m > 24 && pace.less < 4 && H.soft && H.soft()) return;      // first the picture gets a little softer (real3d.js, section 14), then the detail goes
    else if (m > 24 && pace.less < 4) { pace.m = m; pace.max = MAX; pace.need = NEED; pace.less++; pace.good = 0; pace.cut = performance.now(); MAX *= 0.5; NEED *= 1.4; }
    else { pace.m = 0; if (m > 19 || !pace.less) { pace.good = 0; return; } if (++pace.good < 4 || pace.up > 1 || performance.now() - pace.cut < 12000) return; pace.up++; pace.less--; pace.good = 0; MAX *= 2; NEED /= 1.4; }
    camSig = ''; aimed = -1e9; came = performance.now();
  }
  function on(first) {                                   // first: a real picture (else the bundles of real3d.js are being put together)
    if (depth++ || hide) return; var t0 = performance.now(), n = 0, i, s, g, give = GIVE; late = false; ms = MS;
    if (H.going && H.going() && GIVE < 1e6) { give = LESS; ms = MS1; }
    if (first) { pace.n++; pace.at = t0; if (!pace.on && pace.less < 9) { pace.on = true; W.requestAnimationFrame(function (t) { pace.t = t; pace.n = 0; W.requestAnimationFrame(tick); }); } }
    for (i = ON.length - 1; i >= 0; i--) {
      s = ON[i]; if (!s || first && s.far) continue; g = s.g; if (s.rest > t0 || g.drawRange.start || g.drawRange.count !== Infinity) continue;
      if (!s.used && (!first || n > give)) { late = late || !!first; continue; }                   // the graphics chip gets a few new ones in each picture
      if (!fresh(s, t0)) { if (s.state < 0) { total -= s.s.tri; ON.splice(ON.indexOf(s), 1); } continue; }
      if (!s.used) { s.used = true; n += s.s.tri; came = t0; }
      s.a0 = g.attributes; s.i0 = g.index; g.attributes = s.at; g.index = s.ix; s.in = true; IN.push(s);
    }
    if (late) setTimeout(H.poke, 30);
  }
  function off() {
    if (--depth > 0) return; depth = 0;
    for (var i = IN.length - 1; i >= 0; i--) { var s = IN[i], g = s.g; if (g.attributes === s.at) g.attributes = s.a0; if (g.index === s.ix) g.index = s.i0; s.in = false; }
    IN.length = 0;
  }
  W.Fine3D = {
    begin: function () { LIST.length = 0; }, see: see, aim: function (r, cam) { if (KEYS && LIST.length && cam && cam.isCamera) aim(r, cam); }, on: on, off: off,
    fine: function (g) { var s = g.__fine; return !!(!hide && s && s.state === 2 && s.used); }, calm: function () { return performance.now() - came > 900; }, tri: function (g) { return g.__fine.s.tri; }, most: function (g) { return g.__fine.full.count; },
    stats: function () { return {list: LIST.length, ready: ON.length, drawn: ON.reduce(function (a, s) { return a + (s.used ? s.ix.count / 3 : 0); }, 0), inUse: ON.filter(function (s) { return s.used && !s.far; }).length, resting: ON.filter(function (s) { return s.far; }).length, triangles: total, asked: QUEUE.length + open, carried: carried, refused: NO, err: err, budget: Math.round(MAX), less: pace.less, pace: Math.round(pace.m)}; },
    show: function (v) { hide = !v; H.changed(); },       // Fine3D.show(false): the light shapes again, to compare
    names: function () { return ON.map(function (s) { return s.s.name + ' ' + s.s.tri; }); }, set: function (m, n, g, ms) { if (m) MAX = m; if (n) NEED = n; if (g) GIVE = g; if (ms) MS = ms; pace.less = 9; camSig = ''; H.poke(); }
  };
  H.ready(W.Fine3D);
})();
