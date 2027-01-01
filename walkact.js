// walkact.js: what really happens, shown on the real structures of the case during 🎬 Step by step (called by walk3d.js).
// Replaces the generic "blob at the view center" in the simulators listed in PARTS below:
//   - the organs the case involves change on their own surface: they swell and take the color of what is happening
//     (red inflamed, dusky purple without blood flow, dark red bleeding, amber stretched behind a blockage, violet for a
//     gland that is not working normally), and settle again as the treatment steps play;
//   - the case's own lesions on the model (fluid, stones, masses, clots) grow in at the "what goes wrong" step;
//   - every involved part gets a label that names it and says in words what its color means.
// Needs window.__X3D = {THREE, scene, camera, renderer, S, redraw}.   WalkAct.step(kind, mech, title) / WalkAct.stop()
(function () {
  if (window.WalkAct) return;
  var SIM = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1];
  // which meshes a case involves, read from each simulator's own focus state
  function has(set, v) { return !!set && (set.has ? set.has(v) : set.indexOf(v) >= 0); }
  var PARTS = {
    digestive: function (S) { var f = S.focus; if (!f || !f.orgs) return []; var out = [], per = {}; (S.parts || []).forEach(function (p) { if (!p.mesh || !p.org || !has(f.orgs, p.org) || has(f.ghost, p.org)) return; per[p.org] = (per[p.org] || 0) + 1; out.push([p.mesh, p.n, per[p.org] === 1]); }); return out; },
    renal: function (S) { var f = S.focus, ks = f && (f.outline && f.outline.length ? f.outline : f.keys); if (!ks) return []; return [].concat(Array.from(ks)).slice(0, 4).map(function (k) { var p = S.byK && S.byK[k]; return p && p.mesh ? [p.mesh, p.n, true] : null; }).filter(Boolean); }
  };
  // [surface color, strength, swelling, what leaves the surface, its color]
  var LOOK = {inflam: [0xe8201a, .5, .04, 'leak', 0xffe9a8], infect: [0xe8401a, .5, .045, 'leak', 0xe9f0a0], clot: [0x3d2470, .62, .012, '', 0], bleed: [0x8a0f1c, .55, .03, 'drip', 0xc4161f],
    obstruct: [0xffa733, .45, .07, '', 0], hormone: [0x9d6bff, .42, .0, 'release', 0xc9a8ff], tumor: [0xe2cfb4, .0, .0, '', 0], gland: [0x9d6bff, .4, 0, '', 0], focus: [0xffd34a, .3, 0, '', 0], injury: [0xe8201a, .48, .04, 'drip', 0xc4161f]};
  var DOTS = {leak: 'Pale dots: fluid leaking out of the swollen tissue', drip: 'Red drops: blood escaping', release: 'Violet dots: what the gland releases into the blood'};
  var SAY = {
    inflam: ['Inflamed and swollen (red)', 'Swelling settles as treatment works', 'Settled'], infect: ['Infected: red, swollen and leaking fluid', 'Infection being cleared', 'Settled'],
    clot: ['Blood flow cut off: the tissue turns dusky purple', 'Flow coming back: the color returns', 'Flow restored'], bleed: ['Bleeding here (dark red)', 'Bleeding being controlled', 'Bleeding stopped'],
    obstruct: ['Blocked: it stretches as pressure builds (amber)', 'Blockage relieved: the pressure falls', 'Draining again'], hormone: ['Not working normally in this case (violet)', 'Being corrected by treatment', 'Back in balance'],
    tumor: ['Where the mass is', 'Being treated', 'After treatment'], gland: ['The gland this case is about (violet)', 'Treatment acts on what this gland controls', 'After treatment'], focus: ['The part this case is about (yellow)', 'Being treated', 'After treatment'], injury: ['Injured: swollen and bleeding (red)', 'Being repaired', 'Healing']};
  // only say what the case title clearly states; anything else gets a plain "this is the part" highlight
  var STRICT = [['bleed', /bleed|hemorrh|hematoma|ruptur|laceration/i], ['clot', /thromb|embol|infarct|ischemi|gangren|torsion|strangulat/i], ['infect', /infect|sepsis|septic|abscess|pyeloneph|cholangitis|osteomyelitis|cellulitis|peritonitis/i],
    ['obstruct', /obstruct|\bstones?\b|calcul|stricture|hydroneph|volvulus|urinary retention/i], ['injury', /fracture|contusion|trauma/i], ['inflam', /itis\b|inflam/i]];
  function mechOf(title) { for (var i = 0; i < STRICT.length; i++) if (STRICT[i][1].test(title || '')) return STRICT[i][0]; return 'focus'; }
  var GLAND = /^(hypothal|pituitary|pineal|thyroid|parathyroid|adrenal|pancreas|ovar|test|gonad)/;
  var X, T, items = [], les = [], lay, raf = 0, st = null, LVL = 0, nT = 0;
  function css() { if (document.getElementById('wacss')) return; var s = document.createElement('style'); s.id = 'wacss';
    s.textContent = '#walay{position:fixed;left:0;top:0;width:0;height:0;z-index:59;pointer-events:none}html.cwsplit #walay{z-index:9991}#walay svg{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible}' +
      '#walay .wl{position:fixed;max-width:min(230px,56vw);padding:5px 9px;border-radius:9px;background:rgba(8,14,20,.92);border:1.5px solid var(--c);color:#eef4f8;font:700 13px/1.25 system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.5)}' +
      '#walay .wl small{display:block;font-weight:600;font-size:13px;color:#c9d6df}body.waon #w3lay .rg,body.waon #w3lay svg{display:none!important}body.waon #w3lay .lb{left:var(--wax)!important;top:var(--way)!important}#walay .wl em{display:block;font-style:normal;font-weight:600;font-size:13px;color:#9fb3c0}#walay .wl i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--c);margin-right:6px}html.cwsplit #walay .wl{padding:2px 7px;max-width:46vw}.lbl.waoff{visibility:hidden!important}';
    document.head.appendChild(s); }
  function dots(m, L) {
    var pa = m.geometry.attributes.position, na = m.geometry.attributes.normal; if (!pa || !na || !L[3]) return null;
    var N = Math.min(90, pa.count), b = new Float32Array(N * 3), nn = new Float32Array(N * 3), ph = new Float32Array(N), pos = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) { var j = Math.floor(Math.random() * pa.count); b[i*3] = pa.getX(j); b[i*3+1] = pa.getY(j); b[i*3+2] = pa.getZ(j); nn[i*3] = na.getX(j); nn[i*3+1] = na.getY(j); nn[i*3+2] = na.getZ(j); ph[i] = Math.random(); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    var cv = document.createElement('canvas'); cv.width = cv.height = 32; var c = cv.getContext('2d'), gr = c.createRadialGradient(13, 12, 1, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 32, 32);
    var size = m.geometry.boundingSphere ? m.geometry.boundingSphere.radius : 6;
    var P = new T.Points(g, new T.PointsMaterial({color: L[4], map: new T.CanvasTexture(cv), size: Math.max(.25, size * .1), transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true}));
    P.frustumCulled = false; P.raycast = function () {}; P.userData = {b: b, n: nn, ph: ph, N: N, r: size, mode: L[3]}; m.add(P); return P;
  }
  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
  function clear() {
    items.forEach(function (it) { if (it.shell.parent) it.shell.parent.remove(it.shell); it.shell.material.dispose(); if (it.pts) { if (it.pts.parent) it.pts.parent.remove(it.pts); it.pts.geometry.dispose(); it.pts.material.map.dispose(); it.pts.material.dispose(); } if (it.el) it.el.remove(); if (it.ln) it.ln.remove(); });
    les.forEach(function (l) { l.m.scale.copy(l.s0); if (l.el) l.el.remove(); if (l.ln) l.ln.remove(); }); items = []; les = [];
  }
  function mkLabel(name, col) { var el = document.createElement('div'); el.className = 'wl'; el.style.setProperty('--c', col); lay.appendChild(el); var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('stroke', col); ln.setAttribute('stroke-width', '2'); lay.querySelector('svg').appendChild(ln); el.dataset.n = name; return [el, ln]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  var hooks = [];
  function hookBuild(kind) { hooks.forEach(function (h) { if (h.el) h.el.remove(); if (h.ln) h.ln.remove(); }); hooks = [];
    var H = window.__WALKACT, L = []; try { L = (H && H.labels && H.labels(kind)) || []; } catch (e) { console.warn('walkact', e); }
    L.slice(0, document.documentElement.classList.contains('cwsplit') ? 5 : 6).forEach(function (o) { var lb = mkLabel(o.name, (typeof o.col === 'function' ? o.col() : o.col) || '#ffd34a'); hooks.push({o: o, el: lb[0], ln: lb[1]}); }); }
  function build(mech) {
    clear(); var L = LOOK[mech] || LOOK.inflam, fn = PARTS[SIM], list = fn ? fn(X.S || {}) : [], seen = new Set();
    list.forEach(function (pr) { var m = pr[0]; if (!m || !m.isMesh || seen.has(m) || items.length >= 14) return; seen.add(m);
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      var sh = new T.Mesh(m.geometry, new T.MeshBasicMaterial({color: L[0], transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
      sh.userData.cutcap = true; sh.raycast = function () {}; sh.renderOrder = (m.renderOrder || 0) + 1; m.add(sh);
      var lb = pr[2] && items.filter(function (q) { return q.el; }).length < 4 ? mkLabel(pr[1] || 'Involved part', hex(L[0])) : [null, null];
      items.push({m: m, shell: sh, pts: items.length < 6 ? dots(m, L) : null, c: m.geometry.boundingBox.getCenter(new T.Vector3()), el: lb[0], ln: lb[1], name: pr[1]}); });
    // the case's own lesions on the model
    X.scene.traverse(function (o) { if (o.isMesh && o.userData && o.userData.lesion && les.length < 12) { var key = o.userData.key || ''; var first = key && !les.some(function (l) { return l.key === key; }); var lb = [null, null]; les.push({m: o, s0: o.scale.clone(), key: key, el: lb[0], ln: lb[1]}); } });
  }
  function tick() {
    raf = requestAnimationFrame(tick); if (!st || !X) return; var now = performance.now(), t = now / 1000, el = (now - st.t0) / 1000, k = st.kind, L = LOOK[st.mech] || LOOK.inflam;
    var tgt = k === 'cause' ? Math.min(1, .1 + el / 6) : k === 'tx' ? Math.max(.15, st.l0 - .35 * Math.min(1, Math.max(0, el - 1.5) / 5)) : k === 'after' ? 0 : k === 'wide' ? Math.min(LVL, .4) : 1;
    LVL += (tgt - LVL) * .06;
    var say = (SAY[st.mech] || SAY.inflam)[k === 'tx' ? 1 : k === 'after' ? 2 : 0], r = X.renderer.domElement.getBoundingClientRect(), v = new T.Vector3(), rows = [];
    items.forEach(function (it) { var s = 1 + L[2] * LVL * (1 + .25 * Math.sin(t * 2.2)); it.shell.scale.setScalar(s); it.shell.position.copy(it.c).multiplyScalar(1 - s);
      it.shell.material.opacity = L[1] * LVL * (.8 + .2 * Math.sin(t * 2.2)); it.shell.visible = LVL > .02;
      if (it.pts) { var u = it.pts.userData, pa = it.pts.geometry.attributes.position, act = k === 'tx' ? LVL * .6 : k === 'after' ? 0 : LVL; it.pts.material.opacity = Math.min(1, act * 1.2); it.pts.visible = act > .03;
        for (var i = 0; i < u.N; i++) { var f = (t * .22 + u.ph[i]) % 1, d = u.r * (u.mode === 'release' ? .9 : .28) * f, dy = u.mode === 'drip' ? -u.r * .9 * f * f : 0;
          pa.setXYZ(i, u.b[i*3] + u.n[i*3] * d, u.b[i*3+1] + u.n[i*3+1] * d + dy, u.b[i*3+2] + u.n[i*3+2] * d); } pa.needsUpdate = true; }
      if (it.el) { v.copy(it.c); it.m.localToWorld(v); v.project(X.camera); rows.push({el: it.el, ln: it.ln, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, z: v.z, vis: it.m.visible, html: '<i></i>' + esc(it.name) + '<small>' + esc(say) + '</small>' + (it.pts && k !== 'after' && DOTS[L[3]] ? '<em>' + esc(DOTS[L[3]]) + '</em>' : '')}); } });
    les.forEach(function (l) { var g = k === 'cause' ? Math.min(1, .05 + el / 6) : 1; l.m.scale.copy(l.s0).multiplyScalar(g);
      if (l.el) { l.m.getWorldPosition(v); v.project(X.camera); rows.push({el: l.el, ln: l.ln, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, z: v.z, vis: l.m.visible, html: '<i></i>' + esc(l.key) + (k === 'cause' ? '<small>Forming now</small>' : '')}); } });
    hooks.forEach(function (h) { var o = h.o, w = typeof o.at === 'function' ? o.at() : o.at, sy = typeof o.say === 'function' ? o.say() : o.say; if (!w) return;
      if (typeof o.col === 'function') { var cc = o.col(); if (h.cc !== cc) { h.cc = cc; h.el.style.setProperty('--c', cc); h.ln.setAttribute('stroke', cc); } } v.copy(w).project(X.camera);
      rows.push({el: h.el, ln: h.ln, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, z: v.z, vis: true, html: '<i></i>' + esc(o.name) + (sy ? '<small>' + esc(sy) + '</small>' : '')}); });
    // labels in a column on the free side of the 3D view, leader lines to the parts
    var pan = document.getElementById('cwpan'), pr = pan && pan.classList.contains('on') ? pan.getBoundingClientRect() : null, right = pr && pr.left > r.left + 200 ? Math.min(r.right, pr.left) : r.right;
    document.body.style.setProperty('--wax', Math.max(r.left + 8, right - 272) + 'px'); document.body.style.setProperty('--way', (r.top + (SIM === 'lungs' ? 54 : 10)) + 'px');
    rows.sort(function (a, b) { return a.y - b.y; }); var put = [], show = el > 1.2 && r.width > 60;
    rows.forEach(function (w) { var ok = show && w.vis && w.z < 1 && w.x > r.left && w.x < right && w.y > r.top && w.y < r.bottom && (k !== 'wide' || w.hook);
      w.el.style.display = ok ? '' : 'none'; w.ln.style.display = ok ? '' : 'none'; if (!ok) return;
      if (w.el._h !== w.html) { w.el._h = w.html; w.el.innerHTML = w.html; }
      var lw = w.el.offsetWidth, lh = w.el.offsetHeight, side = w.x > (r.left + right) / 2, lx = side ? Math.max(r.left + 8, Math.min(right - lw - 8, w.x + 110)) : Math.max(r.left + 8, w.x - 110 - lw), ly = Math.max(r.top + 96, Math.min(r.bottom - lh - 60, w.y - lh - 30));
      put.forEach(function (q) { if (lx < q[1] + 6 && lx + lw > q[0] - 6 && ly < q[2]) ly = q[2]; }); put.push([lx, lx + lw, ly + lh + 6]);   // each side of the picture has its own column
      w.el.style.left = lx + 'px'; w.el.style.top = ly + 'px'; var ax = lx > w.x ? lx : lx + lw, ay = ly + lh / 2;
      w.ln.setAttribute('x1', w.x); w.ln.setAttribute('y1', w.y); w.ln.setAttribute('x2', ax); w.ln.setAttribute('y2', ay); });
    if (++nT % 8 === 0) under(rows.filter(function (w) { return w.el.style.display !== 'none'; }).map(function (w) { return w.el.getBoundingClientRect(); }));
    if (X.redraw) X.redraw();
  }
  // the simulator's own names that a step label covers step aside (half readable text under a box)
  function under(R) { document.querySelectorAll('.lbl').forEach(function (e) { var q = e.getBoundingClientRect(), hit = q.width > 0 && R.some(function (r) { return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }); if (e.classList.contains('waoff') !== hit) e.classList.toggle('waoff', hit); }); }
  function step(kind, mech, title) {
    X = window.__X3D; // lungs already recolors the affected lobe and captions it: there only the step label moves out of the way
    if (!X || !(PARTS[SIM] || window.__WALKACT || SIM === 'lungs')) return false; T = X.THREE; css();
    if (!lay) { lay = document.createElement('div'); lay.id = 'walay'; lay.innerHTML = '<svg></svg>'; document.body.appendChild(lay); }
    mech = mechOf(title); var fresh = !st || st.title !== title; if (fresh) LVL = 0;
    st = {kind: kind, mech: mech, title: title, t0: performance.now(), l0: LVL};
    // the simulator sets up its own view first; read the involved parts once that has happened
    setTimeout(function () { if (st && st.title === title) { try { hookBuild(kind); if (PARTS[SIM]) build(mech); } catch (e) { console.warn('walkact', e); } } }, 700);
    document.body.classList.add('waon'); if (!raf) raf = requestAnimationFrame(tick); return true;
  }
  function stop() { document.body.classList.remove('waon'); st = null; cancelAnimationFrame(raf); raf = 0; under([]); clear(); hooks.forEach(function (h) { if (h.el) h.el.remove(); if (h.ln) h.ln.remove(); }); hooks = []; LVL = 0; try { window.__WALKACT && window.__WALKACT.stop && window.__WALKACT.stop(); } catch (e) {} }
  window.WalkAct = {step: step, stop: stop, relabel: function (kind) { if (st && st.kind === kind) hookBuild(kind); }, handles: function () { return !!PARTS[SIM]; }, state: function () { return {n: items.length, les: les.length, lvl: LVL}; }};
})();
