// Smooth 3D on weak computers (2026-12-23), shared by every simulator. Loaded first in <head>, before any 3D is made.
// Hospital PCs often draw 3D without a graphics card (hardware acceleration locked off, remote desktops, "Microsoft Basic
// Render Driver"), where one picture takes 0.2 to 0.8 s. The simulators asked for 60 a second, so the queue never emptied
// and clicks, menus and typing waited behind it. Nothing here changes how the anatomy looks; it changes how often it is drawn.
// On a computer like that ("light" mode):
//   1. a new picture is only started when the last one is finished, with a short rest in between, so the page stays free;
//   2. nothing is drawn while nothing in the scene has changed;
//   3. while things move, the picture is a little softer (60 to 100% of full, by measured speed); once still it is drawn sharp;
//   5. see "shaders" below: the surface effects are prepared in the background (this one is on for every computer).
//   4. multisampling (4x the work) is off, and the page's own animation timers run at up to 30 a second.
// Light mode is on when the browser reports software graphics, or when a computer with a graphics card measures as too slow
// (remembered for 3 days). On every other device this file only watches: the drawing calls pass straight through.
// Home page > Settings > 3D graphics: Automatic / Full / Light (localStorage 'anat.gfx').
// It finds each three.js renderer through three's own devtools event, so no simulator needs to call it. Code that draws and
// then reads the picture back in the same step must ask __lite.ok(renderer) first (nervous-system/stage3d.js does).
(function () {
  'use strict';
  if (window.__lite) return;
  var W = window, now = function () { return performance.now(); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var SOFT = /swiftshader|llvmpipe|softpipe|software|basic render/i, DAY = 864e5, SLOW = 'anat.gfx.slow3';
  var pref = get('anat.gfx') || 'auto', coarse = false; try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}
  // which graphics does this browser use? asked once per tab
  function gpu() {
    var n = null; try { n = sessionStorage.getItem('anat.gpu'); } catch (e) {} if (n) return n;
    try {
      var gl = document.createElement('canvas').getContext('webgl');
      if (!gl) n = 'none'; else {
        var x = gl.getExtension('WEBGL_debug_renderer_info'); n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || 'unknown');
        var l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      }
    } catch (e) { n = 'unknown'; }
    try { sessionStorage.setItem('anat.gpu', n); } catch (e) {} return n;
  }
  var name = gpu(), soft = SOFT.test(name), slow = !coarse && Date.now() - (+get(SLOW) || 0) < 3 * DAY;
  var on = pref === 'light' || (pref !== 'full' && (soft || slow));

  // ---- 1. contexts made in light mode have no multisampling
  var _ctx = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, a) {
    if (/^webgl/.test(t)) this.__3d = true;
    if (on && /^webgl/.test(t) && a && a.antialias) { var b = {}; for (var k in a) b[k] = a[k]; b.antialias = false; return _ctx.call(this, t, b); }
    return _ctx.apply(this, arguments);
  };

  // ---- 2. animation timers: at most ~30 a second, and never more than about half of the processor's time
  var _raf = W.requestAnimationFrame.bind(W), _caf = W.cancelAnimationFrame.bind(W), Q = [], ids = 1e9, armed = false, lastRun = 0, gap = 30;
  function pump(t) {
    if (t - lastRun < gap - 3) { _raf(pump); return; }
    lastRun = t; armed = false; var q = Q, t0 = now(); Q = [];
    for (var i = 0; i < q.length; i++) if (q[i].f) { try { q[i].f(t); } catch (e) { setTimeout(function (er) { throw er; }, 0, e); } }
    gap = Math.min(100, Math.max(30, gap * 0.7 + (now() - t0) * 2 * 0.3));
  }
  W.requestAnimationFrame = function (f) { if (!on) return _raf(f); Q.push({id: ++ids, f: f}); if (!armed) { armed = true; _raf(pump); } return ids; };
  W.cancelAnimationFrame = function (id) { if (id < 1e9) return _caf(id); for (var i = 0; i < Q.length; i++) if (Q[i].id === id) Q[i].f = null; };

  // ---- 3. has anything in the scene changed since the last picture? (a cheap number made from everything that moves or recolors)
  var F = new Float32Array(1), I = new Int32Array(F.buffer), H = 0, V = 0, stamp = 0;   // H: everything, V: only the running clocks
  function n(v) { F[0] = v; H = Math.imul(H ^ I[0], 16777619); H ^= H >>> 15; }
  function r4(v) { n(Math.round(v * 2e3)); }                    // camera: ignore the last crumbs of an ease-out
  function vec(o) { if (o.isColor) { n(o.r); n(o.g); n(o.b); } else if (o.elements) { for (var i = 0; i < o.elements.length; i++) n(o.elements[i]); } else { n(o.x); n(o.y); if (o.z !== undefined) n(o.z); if (o.w !== undefined) n(o.w); } }
  var STD = /^(diffuse|emissive|specular\w*|opacity|\w*[mM]ap\w*|roughness|metalness|ior|clearcoat\w*|sheen\w*|iridescence\w*|transmission\w*|thickness|attenuation\w*|anisotropy\w*|fog\w*|ambientLight\w*|lightProbe|directional\w*|spot\w*|point\w*|rect\w*|hemi\w*|ltc\w*|reflectivity|refractionRatio|bump\w*|normal\w*|displacement\w*|receiveShadow|toneMapping\w*|alphaTest|shininess|clippingPlanes|size|scale|uvTransform|uv2Transform|center|rotation|boneTexture\w*|bindMatrix\w*|morph\w*|modelViewMatrix|projectionMatrix)$/;
  var CLOCK = /^u?(T|Time|time|Beat|t)$/;
  function tex(t) { if (!t) return; n(t.id); n(t.version); if (t.offset) { n(t.offset.x); n(t.offset.y); n(t.rotation); n(t.repeat.x); n(t.repeat.y); } }
  function uni(u) { if (!u || u.__s === stamp) return; try { u.__s = stamp; } catch (e) {} var v = u.value; if (u.__clock) V = V * 31 % 1e9 + v; else if (typeof v === 'number') n(v); else if (v === true) n(1); else if (v && typeof v === 'object') {
    if (v.isTexture) tex(v); else if (v.isColor || v.elements || v.x !== undefined) vec(v); else if (v.length && v.length < 65) for (var i = 0; i < v.length; i++) { var e = v[i]; if (typeof e === 'number') n(e); else if (e && (e.isColor || e.elements || e.x !== undefined)) vec(e); } } }
  function plane(p) { vec(p.normal); n(p.constant); }
  function mat(m, props) {
    if (!m || m.__s === stamp) return; m.__s = stamp;
    n(m.id); if (!(m.transparent && m.side === 2 && !m.forceSinglePass)) n(m.version); n(m.opacity);   // (three itself bumps the version of see-through two-sided materials on every picture)
    n(m.visible ? 1 : 0); n(m.side); if (m.color) vec(m.color); if (m.emissive) { vec(m.emissive); n(m.emissiveIntensity); }
    if (m.size !== undefined) n(m.size); if (m.dashOffset !== undefined) n(m.dashOffset); if (m.roughness !== undefined) { n(m.roughness); n(m.metalness); }
    tex(m.map); tex(m.alphaMap); tex(m.emissiveMap); if (m.clippingPlanes) for (var i = 0; i < m.clippingPlanes.length; i++) plane(m.clippingPlanes[i]);
    var us = m.isShaderMaterial ? m.uniforms : null, L, k;
    if (!us) { try { us = props.get(m).uniforms; } catch (e) {} }
    if (!us) return;
    if (m.__uo !== us) { L = []; for (k in us) { if (!us[k]) continue; if (CLOCK.test(k) && typeof us[k].value === 'number') us[k].__clock = 1; if (m.isShaderMaterial || !STD.test(k)) L.push(us[k]); } m.__uo = us; m.__ul = L; }
    for (L = m.__ul, k = 0; k < L.length; k++) uni(L[k]);
  }
  function geo(g) { if (!g || g.__s === stamp) return; g.__s = stamp; n(g.id); n(g.drawRange.start); n(g.drawRange.count === Infinity ? -1 : g.drawRange.count); if (g.index) n(g.index.version); var a = g.attributes, k, s = 0; for (k in a) s += a[k].version || (a[k].data && a[k].data.version) || 0; n(s); }
  function obj(o, props) {
    if (!o.visible) return; n(o.id);
    var p = o.position, q = o.quaternion, s = o.scale; if (o.matrixAutoUpdate === false) vec(o.matrix); else { n(p.x); n(p.y); n(p.z); n(q.x); n(q.y); n(q.z); n(q.w); n(s.x); n(s.y); n(s.z); }
    if (o.isLight) { n(o.intensity); vec(o.color); }
    if (o.geometry) { geo(o.geometry); var m = o.material; if (m) { if (m.length !== undefined) for (var j = 0; j < m.length; j++) mat(m[j], props); else mat(m, props); } n(o.renderOrder); n(o.layers.mask);
      if (o.isInstancedMesh) { n(o.count); n(o.instanceMatrix.version); if (o.instanceColor) n(o.instanceColor.version); } if (o.morphTargetInfluences) for (var i = 0; i < o.morphTargetInfluences.length; i++) n(o.morphTargetInfluences[i]); }
    for (var c = o.children, i2 = 0; i2 < c.length; i2++) obj(c[i2], props);
  }
  function sign(r, sc, cam) {
    H = 5381; V = 0; stamp++; var p = cam.position, q = cam.quaternion, i; r4(p.x); r4(p.y); r4(p.z); r4(q.x); r4(q.y); r4(q.z); r4(q.w); r4(cam.zoom || 1); r4(cam.fov || 0); r4(cam.aspect || 0);
    if (cam.view && cam.view.enabled) { r4(cam.view.offsetX); r4(cam.view.offsetY); } n(cam.layers.mask);
    var b = sc.background; if (b) { if (b.isColor) vec(b); else tex(b); } if (sc.environment) n(sc.environment.id); if (sc.overrideMaterial) n(sc.overrideMaterial.id);
    n(r.toneMappingExposure); if (r.clippingPlanes) for (i = 0; i < r.clippingPlanes.length; i++) plane(r.clippingPlanes[i]);
    obj(sc, r.properties); return H;
  }

  // ---- shaders. Each kind of surface has its own small graphics program. Three.js asks for it to be built and then waits for
  // it with the whole page frozen: 5 to 15 s without a graphics card, and seconds on Windows even with one. Instead, a dry run
  // of the picture (nothing is drawn) orders every program that is missing, the browser builds them side by side in the
  // background, and the picture is drawn when they are ready. Until then the last picture stays and the page keeps working.
  // Needs three r160's late program check and the browser's KHR_parallel_shader_compile (Chrome and Edge on Windows have it);
  // without them (the brain's older three.js) everything works as it always did.
  var WAIT = {}, NOP = function () {}, DRAWS = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'clear'], DONE = 0x91B1;
  function can(st) {
    if (st.can !== undefined) return st.can; var r = st.r, gl = r.getContext(); st.can = false;
    if (coarse || pref === 'full' || !r.renderBufferDirect || !r.compileAsync || !r.debug || !r.debug.checkShaderErrors || !gl.getExtension('KHR_parallel_shader_compile')) return false;
    var _b = r.renderBufferDirect, _l = gl.getProgramInfoLog;
    gl.getProgramInfoLog = function (p) { if (st.skip && !gl.getProgramParameter(p, DONE)) throw WAIT; return _l.call(gl, p); };   // three's first question about a new program
    r.renderBufferDirect = function () { if (!st.skip) return _b.apply(r, arguments); try { return _b.apply(r, arguments); } catch (e) { if (e !== WAIT) throw e; st.lack++; } };
    return st.can = true;
  }
  function needs(st, sc) {             // a number that says which surfaces have no program yet (0: none)
    var props = st.r.properties, k = 0;
    function one(m) { if (!m || !m.visible) return; var p = props.get(m); if (!p.currentProgram || (p.__version !== m.version && !(m.transparent && m.side === 2 && !m.forceSinglePass))) k = (k * 31 + m.id + 1) % 1e9; }
    (function walk(o) { if (!o.visible) return; var m = o.material; if (m) { if (m.length !== undefined) for (var j = 0; j < m.length; j++) one(m[j]); else one(m); } for (var c = o.children, i = 0; i < c.length; i++) walk(c[i]); })(sc);
    return k;
  }
  function dry(st, sc, cam) {          // order the missing programs; returns how many surfaces must wait
    var r = st.r, gl = r.getContext(), sm = r.shadowMap, nu = sm && sm.needsUpdate, i; st.lack = 0; st.skip = st.dry = true;
    for (i = 0; i < DRAWS.length; i++) gl[DRAWS[i]] = NOP;
    try { st._r.call(r, sc, cam); } catch (e) { st.lack = 0; st.can = false; console.warn('lite: dry run', e); }
    for (i = 0; i < DRAWS.length; i++) delete gl[DRAWS[i]];
    st.skip = st.dry = false; if (sm) sm.needsUpdate = nu; return st.lack;
  }
  function wet(st, f, a) {             // drawing into a texture (reflections, thumbnails) during a dry run is real
    var r = st.r, gl = r.getContext(), i; for (i = 0; i < DRAWS.length; i++) delete gl[DRAWS[i]]; st.skip = st.dry = false;
    try { return f.apply(r, a); } finally { for (i = 0; i < DRAWS.length; i++) gl[DRAWS[i]] = NOP; st.skip = st.dry = true; }
  }
  function built(st) { var P = st.r.info.programs, ok = true; for (var i = 0; i < P.length; i++) if (P[i].isReady && !P[i].isReady()) ok = false; return ok; }
  function note(st, show) {            // first opening only: say what the empty view is waiting for
    var d = st.note; if (!show) { if (d) { d.remove(); st.note = null; } return; } if (d || st.n) return; var box = st.r.domElement.parentElement; if (!box) return;
    d = st.note = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = 'Preparing the 3D model\u2026';
    d.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;pointer-events:none;background:rgba(8,12,16,.85);color:#dfe8ef;border:1px solid #2a3542;border-radius:10px;padding:8px 14px;font:14px/1.3 system-ui,sans-serif'; box.appendChild(d);
  }
  function prep(st, sc, cam) {         // may this picture be drawn now?
    if (!can(st)) return true; var t = now();
    if (st.wait) {
      if (built(st)) st.wait = 0; else { if (t - st.wait > (st.n ? 6000 : 2500)) { st.part = true; return true; } return false; }   // long wait: show what is ready
    }
    st.part = false; var k = needs(st, sc); if (!k || k === st.needed) return true;
    if (!dry(st, sc, cam)) { st.needed = k; return true; }
    st.wait = t; note(st, true); (function poll() { if (!st.wait) return; if (!built(st) && now() - st.wait < 60000) return setTimeout(poll, 60); st.wait = 0; st.dirty = st.miss = true; if (st.last && now() - st.t > 60) st.r.render(st.last[0], st.last[1]); })();
    return false;
  }

  // ---- 4. one queue for all 3D windows on the page
  var ALL = [], busy = false, busyT = 0, openAt = 0, input = -1e9, ui = 0, STEP = [1, 0.85, 0.72, 0.6];
  ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove'].forEach(function (k) { addEventListener(k, function (e) { if (k === 'pointermove' && !e.buttons) return; var c = e.target && e.target.tagName === 'CANVAS'; if (c) input = now(); else if (on) { ui = ui && now() - ui < 900 ? ui : now(); if (now() - ui < 700) openAt = Math.max(openAt, now() + 160); } ALL.forEach(function (s) { if (s.same) s.same = 0; }); }, {capture: true, passive: true}); });
  function fence(st, t0, done) {      // calls done(ms) when the graphics have really finished this picture
    var gl = st.r.getContext(), s = null; try { s = gl.fenceSync && gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } catch (e) {}
    if (!s) { setTimeout(function () { done(now() - t0); }, 0); return; }
    (function poll() {
      var ok = true; try { ok = gl.isContextLost() || gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED; } catch (e) {}
      if (!ok && now() - t0 < 4000) return setTimeout(poll, 5); try { gl.deleteSync(s); } catch (e) {} done(now() - t0);
    })();
  }
  // two sharpness levels, each learned from measured speed: st.q while a hand turns the model (aims at 45 to 95 ms a picture),
  // st.qi for a scene that moves by itself, like a beating heart (sharper: aims at 100 to 170 ms)
  function hand() { return now() - input < 1200; }
  function settled(st, ms) {
    busy = false; st.cost = ms; var h = st.h, key = h ? 'q' : 'qi', q = st[key]; openAt = Math.max(openAt, now() + Math.min(220, Math.max(4, ms * (h ? 0.2 : 0.6))));
    if (st.at !== STEP[q]) return;
    st.up = ms < (h ? 45 : 100) ? st.up + 1 : 0; st.dn = ms > (h ? 95 : 170) ? st.dn + 1 : 0;
    if (st.dn > 1 && q < (soft ? (h ? 3 : 2) : 1)) { st[key]++; st.up = st.dn = 0; } else if (st.up > (h ? 8 : 4) && q > 0) { st[key]--; st.up = st.dn = 0; }
  }
  function ratio(st, k) {              // the size only changes right before a picture is drawn, so the view never flashes empty
    st.at = k; var v = Math.max(0.5, st.want * k); if (Math.abs(v - st.r.getPixelRatio()) > 0.01) { st.own = true; st._pr.call(st.r, v); st.own = false; }
  }
  function decide(st, sc, cam) {
    var t = now(); st.calls = 0; st.t = t;
    if (busy && t - busyT > 5000) busy = false;
    if (busy || (t < openAt && !st.force)) { st.miss = true; return false; }
    for (var i = 0; i < ALL.length; i++) { var o = ALL[i]; if (o !== st && o.miss && o.r.domElement.isConnected && t - o.t < 250 && o.drew < st.drew) { st.miss = true; return false; } }   // take turns
    st.h = hand(); var k = STEP[st.h ? st.q : st.qi];
    if (sc && !st.force) {
      if (!st.dirty && !st.miss && t - st.hash < (t - input < 1000 ? 0 : 70)) return false;
      st.hash = t; var s = sign(st.r, sc, cam);
      var tick = V !== st.clock; st.clock = V;
      // only a clock moved on: worth a new picture unless the last ones came out identical (many clocks drive nothing on screen)
      if (s === st.sig && tick && !st.dirty && st.same < 3) { st.moved = t; st.check = true; }
      else if (s === st.sig && !st.dirty) {
        st.miss = false; if (st.at >= 1) { if (t - st.drew < 5000) return false; if (tick) { st.same = 2; st.check = true; } } else if (t - st.moved < 260) return false;
        k = 1;
      } else { st.moved = t; st.sig = s; st.same = 0; st.pix = 0; }
    } else st.moved = t;
    if (sc && !prep(st, sc, cam)) { st.miss = true; return false; }
    ratio(st, k); st.force = st.dirty = st.miss = false; st.drew = t; busy = true; busyT = t; st.n++; L.drawn++;
    return true;
  }
  function ask(st, sc, cam) {          // one answer for everything a simulator draws in the same step
    if (!st.open) { st.open = true; st.go = decide(st, sc, cam); Promise.resolve().then(function () { st.open = false; if (st.go && st.check) same(st); st.check = false; if (st.go) fence(st, st.drew, function (ms) { settled(st, ms); }); later(st); }); }
    return st.go;
  }
  function same(st) {                  // is this picture the same as the one before it? (read back in the step that drew it)
    if (st.r.getRenderTarget()) return; var gl = st.r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, n4 = w * h * 4, x = 7;
    if (!st.buf || st.buf.length !== n4) { st.buf = new Uint8Array(n4); st.b32 = new Uint32Array(st.buf.buffer); st.pix = 0; }
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, st.buf); for (var i = 0, b = st.b32; i < b.length; i += 3) x = Math.imul(x ^ b[i], 16777619);
    if (x === st.pix) st.same++; else st.same = 0; st.pix = x;
  }
  function later(st) {                 // views that only draw on demand never ask again: finish the picture for them
    if (st.timer) return; st.timer = setTimeout(function () {
      st.timer = 0; if (!on || !st.last || document.hidden || !st.r.domElement.isConnected) return; var idle = now() - st.t > 110;
      if (idle && st.single && (st.miss || st.at < 1)) st.r.render(st.last[0], st.last[1]); if (st.miss || st.at < 1) later(st);
    }, 130);
  }
  function paint(st, a) {              // the real picture; surfaces still being built are left out for now when st.part is set
    if (st.note) note(st, false); if (!st.part) return st._r.apply(st.r, a);
    st.skip = true; try { return st._r.apply(st.r, a); } finally { st.skip = false; st.part = false; }
  }
  function attach(r) {
    if (!r || r.__lite || !r.render || !r.domElement) return;
    var st = r.__lite = {r: r, want: r.getPixelRatio(), at: 1, q: soft ? 3 : 0, qi: soft ? 1 : 0, h: false, up: 0, dn: 0, drew: -1e9, moved: -1e9, hash: -1e9, t: -1e9, sig: 0, clock: 0, same: 0, pix: 0, check: false, sub: 0, n: 0, calls: 0, single: true, force: true, sizes: '', slowN: 0, seen: 0, js: 0, fin: -1e9, news: now(), sum: 0, must: false, probe: false, line: false, lt: 0};
    ALL.push(st); var _r = st._r = r.render, _s = r.setSize, _c = r.clear; st._pr = r.setPixelRatio;
    r.setPixelRatio = function (v) { if (!on || st.own) return st._pr.apply(r, arguments); if (v === undefined) return; if (Math.abs(v - st.want) < 0.01 && st.n) return; st.want = v; st.force = true; st.own = true; st._pr.call(r, v * (st.n ? st.at : 1)); st.own = false; };
    r.setSize = function (w, h, css) {
      if (on && !st.own) { var k = w + 'x' + h + (css === false); if (k === st.sizes && st.n) return; st.sizes = k; st.force = true; }
      return _s.apply(r, arguments);
    };
    r.clear = function () { if (st.dry && r.getRenderTarget()) return wet(st, _c, arguments); if (on && st.open && !st.go && !r.getRenderTarget()) return; return _c.apply(r, arguments); };
    r.render = function (sc, cam) {
      if (st.dry) return r.getRenderTarget() ? wet(st, _r, arguments) : undefined;
      if (st.skip) { st.skip = false; try { return _r.apply(r, arguments); } finally { st.skip = true; } }
      if (!r.domElement.isConnected || r.getRenderTarget()) return _r.apply(r, arguments); if (unseen(st)) { if (!st.away) st.away = [sc, cam]; return; } eye(st, cam);
      if (!on) {
        if (!st.open) {
          st.open = true; st.last = [sc, cam]; var b0 = st.t = now(); st.go = !st.probe && !(starting(st, b0) && rests(st, b0)) && prep(st, sc, cam); st.must = false; if (st.go) { st.n++; st.miss = false; watch(st); } else late(st);
          Promise.resolve().then(function () { st.open = false; if (!st.go) return; st.fin = now(); st.js = st.js ? st.js * 0.7 + (st.fin - b0) * 0.3 : st.fin - b0; });
        }
        return st.go ? paint(st, arguments) : undefined;
      }
      var go = ask(st, sc, cam); st.calls++;
      if (st.calls > 1) { st.single = false; if (!go && sc !== st.last[0] && !busy && now() - st.sub > 70) { st.sub = now(); var s = sign(r, sc, cam); if (s !== st.sig2) { st.sig2 = s; st.dirty = true; } } }
      else st.last = [sc, cam];
      if (go) return paint(st, arguments);
    };
    if (on) r.__tuned = true;          // perf.js (sharpness while dragging) steps aside
  }
  var DT = W.__THREE_DEVTOOLS__; if (!DT) DT = W.__THREE_DEVTOOLS__ = new EventTarget();
  DT.addEventListener('observe', function (e) { try { attach(e.detail); } catch (err) { console.warn('lite', err); } });

  // ---- 5. a graphics card that turns out to be too slow: measured, not guessed. Computers only; phones keep their own rules.
  // A browser may also hand out few pictures by its own choice (a window behind others, a side panel that is not in front, about
  // one a second then). A card that is really slow is busy for most of the time between two pictures; otherwise nothing is wrong
  // with it. (2026-12-28: a fast Mac had been put in light mode that way; the mark got a new name so that such old ones are void.)
  // (2027-01-01: computers with a slow processor but a sound graphics card were put in light mode 13 s after opening, which then built
  // every surface anew. The time of a picture now starts when the program has handed it over, a program that takes long
  // itself to put the picture together does not count, and nothing is judged while the simulator is still starting. Where real3d.js draws, it first makes the moving
  // picture smaller and keeps the full look (its section 14), so light mode is only for what stays slow even then. New mark again.)
  var last = 0, mean = 16, t0 = now();
  function watch(st) {
    if (coarse || document.hidden || W.__boot) { last = 0; return; }
    var t = now(); if (last && t - last > 1 && t - last < 1500) mean = mean * 0.9 + (t - last) * 0.1; last = t;
    if (mean < 40) { st.slowN = 0; st.line = false; return; }
    var ask = t - st.seen >= 400; if (!ask && !st.line) return; if (ask) st.seen = t;
    var judge = ask && pref === 'auto' && mean >= 50 && t - t0 > 9000 && t - st.news > 3000 && document.hasFocus();
    // real3d.js makes a moving picture smaller by itself. With it: slow is over 80 ms in its smallest picture, or over 300 at rest
    var top = t - (st.r.__r3dPace || -1e9) > 1500 ? 60 : hand() && st.r.__r3dLow ? 80 : 300;
    // One picture at a time: pictures waiting in line behind a slow chip hold the page, follow the hand late and come in uneven pairs.
    st.probe = true;
    Promise.resolve().then(function () { fence(st, now(), function (ms) {
      var chip = st.js < mean * 0.35; st.probe = false; st.line = chip && ms > 25; if (!judge) return;      // chip: the program had its share of the picture ready quickly, so it is not the processor that is slow
      if (chip && ms > top && ms > mean * 0.45) { if (++st.slowN >= 8) { put(SLOW, Date.now()); start(); } } else st.slowN = 0;
    }); });
  }
  // ---- 9. while a simulator is starting, drawing must not hold the rest back (every device). Until the many parts are bundled, one picture
  // takes a slow processor 50 to 150 ms. Drawn without a pause, they left nothing for the work that is still to be done: bundling,
  // simpler shapes, pictures of the tissues, menus. So for as long as new things keep arriving, a picture that took long is followed by
  // a rest of one and a half times its length, unless a hand is moving the model. Quick devices never rest.
  // (The brain sets __boot while it starts and spaces its pictures itself.)
  function starting(st, t) {
    if (t - t0 > 30000 || W.__boot) return false; var i = st.r.info, s = i.memory.geometries + i.memory.textures * 1e4 + (i.programs ? i.programs.length : 0) * 1e7;
    if (s !== st.sum) { st.sum = s; st.news = t; } return t - st.news < 2500;
  }
  function rests(st, t) { return st.n > 2 && !st.must && st.js > 12 && t - st.fin < Math.min(350, st.js * 1.5) && !hand(); }
  function late(st) {                  // views that only draw on demand get the picture that was left out
    st.miss = true; if (st.lt) return; st.lt = setTimeout(function () { st.lt = 0; if (st.miss && !on && st.last && !document.hidden && st.r.domElement.isConnected) { if (now() - st.t > 90) st.r.render(st.last[0], st.last[1]); if (st.miss) late(st); } }, now() - st.news < 2500 ? 500 : 120);
  }
  function start() { if (on) return; on = true; look(); ALL.forEach(function (s) { s.want = Math.max(s.want, s.r.getPixelRatio()); s.force = true; }); }
  function look() { document.documentElement.classList.toggle('lite', on); }
  look(); var css = document.createElement('style'); css.textContent = 'html.lite *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'; (document.head || document.documentElement).appendChild(css);

  // ---- 6. moving a model is never a tap (every device). The simulators compared where a finger went down with where it was
  // lifted: a turn that ended near its start, or two fingers that zoomed, counted as a tap, and the view jumped to a part in the
  // middle of the movement. Here every finger is followed. If it was ever away from its place, or not alone, the end of it is
  // reported from far away, so each simulator's own test for a tap says no; a click that a mouse sends after a drag is dropped.
  var FNG = {}, nF = 0, dragT = -1e9, XY = ['clientX', 'clientY', 'pageX', 'pageY', 'x', 'y', 'offsetX', 'offsetY'];
  function finger(e) {
    var c = e.target, p = FNG[e.pointerId], k;
    if (e.type === 'pointerdown') {
      if (!c || !c.__3d) return; if (!p) nF++; FNG[e.pointerId] = p = {x: e.clientX, y: e.clientY, r: e.pointerType === 'touch' ? 9 : 5, far: false};
      if (nF > 1) for (k in FNG) FNG[k].far = true;
      return;
    }
    if (!p) return;
    if (!p.far && Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) > p.r && Math.hypot(e.clientX - p.x, e.clientY - p.y) > p.r) p.far = true;
    if (e.type === 'pointermove') return;
    delete FNG[e.pointerId]; nF--;
    if (p.far && e.type === 'pointerup') { dragT = now(); for (k = 0; k < XY.length; k++) try { Object.defineProperty(e, XY[k], {value: -1e5}); } catch (x) {} }
  }
  ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, finger, {capture: true, passive: true}); });
  addEventListener('click', function (e) { if (e.target && e.target.__3d && now() - dragT < 350) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  // ---- 8. a model that nobody sees is not drawn (every device). A guided lesson can fill its frame with the picture of a step (class
  // g-pic of the page) or with a molecule (g-mol, institution/drive.js). The body behind it, inside the part marked data-gs, is invisible
  // then, but it went on costing as much as before. It is drawn again in the first picture after the class is gone.
  var veil = false;
  function unseen(st) {
    if (!veil || st.n < 3) return false; if (st.veil == null) { var c = st.r.domElement; st.veil = !!(c.closest && c.closest('[data-gs]')); } return st.veil;
  }
  function veils() {
    var c = document.documentElement.classList, v = c.contains('g-pic') || c.contains('g-mol'); if (v === veil) return; veil = v;
    ALL.forEach(function (st) {
      st.veil = null; if (v || !st.away) return; var a = st.away, n = st.n; st.away = null; st.force = true;      // views that only draw on demand would not notice
      setTimeout(function () { if (st.n === n && st.single && !unseen(st) && st.r.domElement.isConnected) st.r.render(a[0], a[1]); }, 60);
    });
  }
  try { new MutationObserver(veils).observe(document.documentElement, {attributes: true, attributeFilter: ['class']}); } catch (e) {}

  // ---- 7. repeating jobs wait while the model is being moved (every device). Some 25 small jobs look over the page again and again:
  // is this button covered, does that row fit, which case is open? Single ones take 5 to 40 ms on a phone, and each of those was a
  // hitch in the movement. A job that has taken longer than 1 ms now waits until the model stands still, then they run one by one
  // with a picture in between. None waits longer than 5 seconds. Quick ones (clocks, counters) are never held.
  var camT = -1e9, HELD = [], JOB = {}, wk = 0, _si = W.setInterval, _ci = W.clearInterval, KEEP = 5000;
  function moving() { return now() - camT < 180; }
  function eye(st, cam) {              // has the view changed since the last picture?
    if (!cam || !cam.position) return; var p = cam.position, q = cam.quaternion, o = st.eye || (st.eye = {});
    if (o.c === cam && Math.abs(o.x - p.x) + Math.abs(o.y - p.y) + Math.abs(o.z - p.z) > 1e-4 * (1 + Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.z)) || o.c === cam && Math.abs(o.a - q.x) + Math.abs(o.b - q.y) + Math.abs(o.d - q.z) > 1e-4) camT = now();
    o.c = cam; o.x = p.x; o.y = p.y; o.z = p.z; o.a = q.x; o.b = q.y; o.d = q.z;
  }
  function wake() {
    wk = 0; if (!HELD.length) return; var J = moving() && now() - HELD[0].at < KEEP ? null : HELD.shift(); if (J || HELD.length) wk = setTimeout(wake, moving() ? 80 : 24); if (J) J.run();
  }
  W.setInterval = function (f, ms) {
    if (typeof f !== 'function' || !(ms >= 150)) return _si.apply(W, arguments);
    var a = Array.prototype.slice.call(arguments, 2), J = {cost: 0, at: 0, due: false, dead: false}, id;
    J.run = function () { J.due = false; if (J.dead) return; var t = now(); try { f.apply(W, a); } finally { J.cost = Math.max(now() - t, J.cost * 0.8); } };
    id = _si.call(W, function () { if (J.due) return; if (J.cost > 1 && moving()) { J.due = true; J.at = now(); HELD.push(J); if (!wk) wk = setTimeout(wake, 80); } else J.run(); }, ms);
    JOB[id] = J; return id;
  };
  W.clearInterval = function (id) { var J = JOB[id]; if (J) { J.dead = true; delete JOB[id]; } return _ci.call(W, id); };
  // The size of an element without asking the page: clientWidth makes the browser work out styles and layout of the whole page again
  // when anything has been written since (names over the model, numbers), in the middle of every picture.
  var RO = null; try { RO = new ResizeObserver(function (es) { for (var i = 0; i < es.length; i++) { var e = es[i].target, s = e.__size; if (s) { s.w = e.clientWidth; s.h = e.clientHeight; } } }); } catch (e) {}
  function size(e) { var s = e.__size; if (s && RO) return s; s = e.__size = {w: e.clientWidth, h: e.clientHeight}; if (RO) RO.observe(e); return s; }

  var L = W.__lite = {drawn: 0, moving: moving, size: size, get on() { return on; }, soft: soft, gpu: name, pref: pref, all: ALL, start: start,
    ready: function (r, sc, cam) { return !r.__lite || prep(r.__lite, sc, cam); },   // for one-off pictures: false = ask again next frame
    unseen: function (r) { return !!r.__lite && unseen(r.__lite); },              // hidden behind the picture of a lesson: nothing to prepare
    ok: function (r) { var s = r.__lite; if (!s || !r.domElement.isConnected) return true; if (on) return ask(s); if (s.open) return s.go; return s.must = true; }};
})();
