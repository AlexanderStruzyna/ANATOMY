// walk3d.js: the 3D model takes part in every 🎬 Step by step step (all simulators except the brain, which has its own
// stage3d.js). When a step moves the 3D view, this plays the step on the model itself, at the spot the view centers on:
// the problem appears and grows (bleeding spills, infection swarms, a mass enlarges, a clot starves tissue dark, a stone
// blocks and pressure builds), it spreads at the organ step, the treatment streams in and the problem shrinks, and the
// spot is left calm at the end. A label names the step and the model turns slowly so depth is easy to read.
// It stops as soon as the person touches the 3D view, turns "3D follows" off or closes the player.
// Needs window.__X3D = {THREE, camera, controls, renderer, redraw} from the sim's core.js.
//   Walk3D.step(step, i, n)   called by casewalk.js after the sim's own sync
//   Walk3D.stop()
(function () {
  if (window.Walk3D) return;
  var lay, ring, lab, line, raf = 0, st = null, hooked = false;
  var COL = {cause: '#ff6b5e', organ: '#ff9a4a', find: '#ffd34a', test: '#5fd0ff', tx: '#5fe08a'};
  function css() {
    if (document.getElementById('w3css')) return; var s = document.createElement('style'); s.id = 'w3css';
    s.textContent = '#w3lay{position:fixed;left:0;top:0;width:0;height:0;z-index:60;pointer-events:none}' +
      '#w3lay .rg{position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;border:2px dashed var(--c);opacity:.7;animation:w3p 1.5s ease-in-out infinite}' +
      '#w3lay .lb{position:fixed;max-width:min(260px,60vw);padding:6px 10px;border-radius:10px;background:rgba(8,14,20,.92);border:1.5px solid var(--c);color:#eef4f8;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5)}' +
      '#w3lay .lb small{display:block;font-weight:600;font-size:13px;color:var(--c)}' +
      '#w3lay svg{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:visible}' +
      '@keyframes w3p{0%,100%{transform:scale(.8);opacity:1}50%{transform:scale(1.25);opacity:.55}}' +
      '@media (prefers-reduced-motion:reduce){#w3lay .rg{animation:none}}';
    document.head.appendChild(s);
  }
  function build() {
    css(); if (lay) return;
    lay = document.createElement('div'); lay.id = 'w3lay';
    lay.innerHTML = '<svg><line stroke-width="2" stroke-linecap="round"/></svg><div class="rg"></div><div class="lb"></div>';
    document.body.appendChild(lay); ring = lay.querySelector('.rg'); lab = lay.querySelector('.lb'); line = lay.querySelector('line');
  }
  function kindOf(s, i, n) {
    var k = s.sy && s.sy.k; if (k) return k;
    if (i === 0) return 'wide'; if (i === n - 1) return 'after';
    var t = (s.t || '') + ' ' + (s.lv || '');
    if (s.tx || (s.sync && s.sync.tx != null && s.sync.tx >= 0) || /treat|drug|give |start |surgery|repair|drain|shock|pacing|ventilat/i.test(t)) return 'tx';
    if (/test|scan|ecg|echo|x-ray|ct\b|lab/i.test(t)) return 'test';
    if (/find|exam|sign/i.test(t)) return 'find';
    if (/organ|pump|whole|progress|over time|body/i.test(t)) return 'organ';
    return 'cause';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function hook(X) {
    if (hooked) return; hooked = true; var el = X.renderer.domElement;
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { el.addEventListener(ev, function () { if (st) st.turn = false; }, {passive: true}); });
  }
  function tick() {
    raf = requestAnimationFrame(tick); var X = window.__X3D; if (!st || !X) return;
    var now = performance.now(), T = X.THREE, cam = X.camera, tg = X.controls && X.controls.target; if (!tg) return;
    if (!st.base && now - st.t0 > 1500) { st.base = cam.position.clone().sub(tg); st.tg = tg.clone(); st.t1 = now; }
    if (FX && st.fresh && now - st.t0 > 1150) { st.fresh = false; FX.at = tg.clone(); if (!FX.Rset || st.kind !== 'after') { FX.R = cam.position.distanceTo(tg) * .075; FX.Rset = 1; } }
    try { fxTick(X, now); } catch (e) { if (!tick.w) { tick.w = 1; console.warn('walk3d fx', e); } }
    if (st.base && st.turn) {
      if (tg.distanceTo(st.tg) > st.base.length() * 0.02) { st.base = null; st.t0 = now - 900; }   // the simulator moved the view itself: start again from there
      else { var a = 0.2 * Math.sin((now - st.t1) / 1000 * 0.5), q = new T.Quaternion().setFromAxisAngle(cam.up.clone().normalize(), a);
        cam.position.copy(st.base.clone().applyQuaternion(q).add(tg)); cam.lookAt(tg); if (X.controls.update) X.controls.update(); if (X.redraw) X.redraw(); }
    }
    if (!st.mark) { lay.style.display = 'none'; return; }
    var r = X.renderer.domElement.getBoundingClientRect(), v = tg.clone().project(cam);
    var x = r.left + (v.x + 1) / 2 * r.width, y = r.top + (1 - v.y) / 2 * r.height, show = now - st.t0 > 1100 && v.z < 1 && r.width > 40;
    // keep the marker on the part of the 3D view that the player does not cover
    var pan = document.getElementById('cwpan'), pr = pan && pan.classList.contains('on') ? pan.getBoundingClientRect() : null;
    if (pr && x > pr.left && x < pr.right && y > pr.top && y < pr.bottom) show = false;
    lay.style.display = show ? '' : 'none'; if (!show) return;
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    var lw = lab.offsetWidth, lh = lab.offsetHeight, lx = x + 46, ly = y - 70;
    if (lx + lw > Math.min(r.right, pr && pr.left > x ? pr.left : 1e9) - 6) lx = x - 46 - lw; if (lx < r.left + 6) lx = r.left + 6;
    if (ly < r.top + 50) ly = y + 44; if (ly + lh > r.bottom - 6) ly = r.bottom - 6 - lh;
    lab.style.left = lx + 'px'; lab.style.top = ly + 'px';
    var ax = lx + (lx > x ? 0 : lw), ay = ly + lh / 2, d = Math.hypot(ax - x, ay - y) || 1;
    line.setAttribute('x1', x + (ax - x) / d * 27); line.setAttribute('y1', y + (ay - y) / d * 27); line.setAttribute('x2', ax); line.setAttribute('y2', ay);
  }
  // ---------------------------------------------------------------- the act-out in the 3D scene
  var MECH = [['bleed', /bleed|hemorrh|haemorrh|hematoma|hemothorax|rupture|varice|blood loss|dissect|aneurysm|laceration/i], ['clot', /thromb|embol|\bclot|occlusion|\bdvt\b|infarct|stemi|ischemi|necros|gangren|torsion/i],
    ['infect', /infect|sepsis|septic|abscess|bacteri|pneumonia|cellulitis|osteomyelitis|pyelo|cholangitis|meningitis|tubercul|viral|zoster|appendicitis|diverticulitis|cystitis|endocarditis|chorioamnionitis|mastitis|pid\b/i],
    ['tumor', /tumou?r|cancer|carcinoma|adenoma|lymphoma|myeloma|metasta|neoplas|malignan|pheochromocytoma|insulinoma|\bmass\b|nodule|cyst\b|fibroid|mole\b/i],
    ['obstruct', /obstruct|\bstone|calcul|stricture|retention|hydroneph|volvulus|hernia|blocked|ileus|stenosis|compress|entrap|herniat|impinge|\bdisc\b/i],
    ['hormone', /hormone|thyro|cortisol|adrenal|addison|cushing|insulin|pituitar|\badh\b|aldoster|\bpth\b|parathyroid|prolactin|acromegal|diabetes|siadh|ketoac|sodium|potassium|calcium|overdose|toxic|poison/i],
    ['injury', /fracture|dislocat|sprain|tear|rupture of|strain|contusion|trauma|injur|avulsion/i]];
  var LOOK = {bleed: [0x8a0f1c, 0xd0202a, 'spill'], clot: [0x2a1a3a, 0x5a3f8a, 'swarm'], infect: [0xc9c26a, 0x9fd04a, 'swarm'], tumor: [0xe2cfb4, 0xf0e0c0, 'none'], obstruct: [0xb8913a, 0xffb04a, 'pulse'], hormone: [0x9a6ad8, 0xc8a0ff, 'out'], injury: [0xb02a2a, 0xff7a5a, 'spill'], inflam: [0xc8403a, 0xff8a7a, 'swarm']};
  var FX = null, LVL = 0, NP = 150;
  function dot(T, soft) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (soft === 2) { g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(255,255,255,0)'); g.addColorStop(.86, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(soft ? .25 : .55, 'rgba(255,255,255,' + (soft ? .45 : .9) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); var t = new T.CanvasTexture(c); return t; }
  function fxBuild(X, mech) {
    var T = X.THREE, L = LOOK[mech] || LOOK.inflam, g = new T.Group(); g.name = 'walk3d'; g.renderOrder = 990;
    var geo = new T.IcosahedronGeometry(1, 3), pos = geo.attributes.position, bump = mech === 'tumor' ? .3 : mech === 'obstruct' ? .16 : .12;
    for (var i = 0; i < pos.count; i++) { var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), k = 1 + bump * Math.sin(x * 4.1 + y * 2.3) * Math.cos(z * 3.7 + x * 1.9) + bump * .5 * Math.sin(y * 7.3 + z * 5.1); pos.setXYZ(i, x * k, y * k * (mech === 'bleed' ? .8 : 1), z * k); }
    geo.computeVertexNormals();
    var core = new T.Mesh(geo, new T.MeshStandardMaterial({color: L[0], roughness: mech === 'bleed' || mech === 'infect' ? .25 : .6, metalness: 0, emissive: L[0], emissiveIntensity: .18, transparent: true, opacity: mech === 'clot' ? .7 : .92, depthTest: false, depthWrite: false})); core.renderOrder = 991;
    var soft = dot(T, 1), hard = dot(T, 0), ringT = dot(T, 2);
    var halo = new T.Sprite(new T.SpriteMaterial({map: soft, color: L[1], transparent: true, opacity: .5, depthTest: false, depthWrite: false, blending: T.AdditiveBlending})); halo.renderOrder = 990;
    var rings = [0, 1, 2].map(function () { var r = new T.Sprite(new T.SpriteMaterial({map: ringT, color: L[1], transparent: true, opacity: 0, depthTest: false, depthWrite: false})); r.renderOrder = 992; g.add(r); return r; });
    function pts(col) { var bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3), 3)); var m = new T.PointsMaterial({map: hard, color: col, size: 1, sizeAttenuation: true, transparent: true, opacity: .95, depthTest: false, depthWrite: false, alphaTest: .05}); var p = new T.Points(bg, m); p.frustumCulled = false; p.renderOrder = 993; g.add(p);
      var st = []; for (var i = 0; i < NP; i++) st.push({a: Math.random() * 6.283, b: Math.acos(2 * Math.random() - 1), r: Math.random(), ph: Math.random(), sp: .5 + Math.random()}); return {p: p, st: st}; }
    g.add(halo); g.add(core);
    var o = {g: g, core: core, halo: halo, rings: rings, dis: pts(L[1]), drug: pts(0x5fe0c8), mode: L[2], mech: mech, R: 1, at: null, lvl: 0};
    o.dis.p.material.color.setHex(mech === 'bleed' || mech === 'injury' ? 0xc8242c : L[1]);
    X.scene.add(g); g.visible = false; return o;
  }
  function fxTick(X, now) {
    var f = FX; if (!f || !f.at) return; var t = now / 1000, k = st ? st.kind : 'after';
    // how big the problem is at this step
    var el = st ? (now - st.t0) / 1000 : 9, tgt = k === 'cause' ? Math.min(1, .15 + el / 7) : k === 'tx' ? Math.max(.22, (st.l0 || 1) - .3 * Math.min(1, Math.max(0, el - 1.5) / 5)) : k === 'after' ? .1 : k === 'wide' ? Math.min(LVL, .35) : 1;
    LVL += (tgt - LVL) * .06; var L = LVL, R = f.R;
    f.g.visible = true; f.g.position.copy(f.at);
    var healed = k === 'after', s = R * .55 * Math.max(.05, L) * (1 + .04 * Math.sin(t * (f.mech === 'bleed' ? 5 : 2)));
    f.core.scale.setScalar(s); f.core.rotation.y = t * .15; f.core.material.opacity = (f.mech === 'clot' ? .7 : .92) * Math.min(1, L * 3);
    f.halo.scale.setScalar(R * (1.4 + 1.6 * L) * (1 + .08 * Math.sin(t * 3))); f.halo.material.opacity = healed ? .3 : .28 + .3 * L; f.halo.material.color.setHex(healed || (k === 'tx' && el > 3) ? 0x5fe08a : (LOOK[f.mech] || LOOK.inflam)[1]);
    // spread at the organ step, pressure pulses for a blockage
    var ringOn = k === 'organ' || (f.mode === 'pulse' && k !== 'after' && k !== 'tx');
    f.rings.forEach(function (r, i) { var u = (t * (k === 'organ' ? .28 : .5) + i / 3) % 1; r.scale.setScalar(R * (1 + u * (k === 'organ' ? 6 : 3))); r.material.opacity = ringOn ? (1 - u) * .7 : 0; });
    // particles of the disease
    var P = f.dis.p.geometry.attributes.position, S = f.dis.st, show = healed ? 0 : L, mode = k === 'organ' && f.mode !== 'spill' ? 'out' : f.mode;
    f.dis.p.material.size = R * (f.mech === 'bleed' || f.mech === 'injury' ? .16 : .12); f.dis.p.material.opacity = Math.min(1, show * 1.4);
    for (var i = 0; i < NP; i++) { var q = S[i], u = (t * .22 * q.sp + q.ph) % 1, x = 0, y = 0, z = 0, on = i < NP * show && mode !== 'none' && mode !== 'pulse';
      if (on && mode === 'spill') { var v = R * (1.2 + q.r * 1.6) * u; x = Math.sin(q.b) * Math.cos(q.a) * v; z = Math.sin(q.b) * Math.sin(q.a) * v; y = Math.cos(q.b) * v * .6 - R * 2.4 * u * u; }
      else if (on && mode === 'swarm') { var rr = R * (.5 + 1.3 * q.r) * (.6 + .4 * L), a = q.a + t * q.sp * (i % 2 ? .7 : -.7), b = q.b + .4 * Math.sin(t * q.sp + q.ph * 6); x = Math.sin(b) * Math.cos(a) * rr; z = Math.sin(b) * Math.sin(a) * rr; y = Math.cos(b) * rr; }
      else if (on && mode === 'out') { var w = R * (.4 + 5 * u); x = Math.sin(q.b) * Math.cos(q.a) * w; z = Math.sin(q.b) * Math.sin(q.a) * w; y = Math.cos(q.b) * w; }
      else { x = y = z = 1e6; }
      P.setXYZ(i, x, y, z); }
    P.needsUpdate = true;
    // the treatment arrives from the bloodstream and closes in on the spot
    var D = f.drug.p.geometry.attributes.position, txOn = k === 'tx' && el > .8; f.drug.p.material.size = R * .13;
    for (var j = 0; j < NP; j++) { var d = f.drug.st[j], uu = (t * .3 * d.sp + d.ph) % 1, far = R * 5 * (1 - uu) * (1 - uu) + R * .3;
      if (txOn && j < NP * .7) D.setXYZ(j, Math.sin(d.b) * Math.cos(d.a) * far, Math.abs(Math.cos(d.b)) * far * 1.2, Math.sin(d.b) * Math.sin(d.a) * far); else D.setXYZ(j, 1e6, 1e6, 1e6); }
    D.needsUpdate = true;
    if (X.redraw) X.redraw();
  }
  function fxDrop() { if (FX) { var g = FX.g; if (g.parent) g.parent.remove(g); g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } FX = null; LVL = 0; }
  function step(s, i, n, title) {
    var X = window.__X3D; if (!X || !X.camera || !X.controls || !s || window.STAGE3D) return;
    build(); hook(X);
    var k = kindOf(s, i, n), c = COL[k], text = String(title || '') + ' ';
    var mech = 'inflam'; for (var m = 0; m < MECH.length; m++) if (MECH[m][1].test(text)) { mech = MECH[m][0]; break; }
    if (FX && (FX.mech !== mech || FX.title !== title)) fxDrop();
    // lungs: the view centers on the chest, not on the diseased spot, and the model already shows the airways and lung changes itself
    // where walkact.js shows the change on the real organs, or the simulator's own player already does (vascular, bones), there is no generic shape
    var real = false; try { real = !!(window.WalkAct && window.WalkAct.step(k, mech, title)); } catch (e) {}
    if (real || /\/(vascular|musculoskeletal|digestive|endocrine|renal)\//.test(location.pathname)) fxDrop();
    else if (!FX && !/\/lungs\//.test(location.pathname)) { try { FX = fxBuild(X, mech); FX.title = title; } catch (e) { console.warn('walk3d', e); FX = null; } }
    st = {t0: performance.now(), base: null, turn: !!c && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), mark: !!c, kind: k, l0: LVL, fresh: !!c};
    lay.style.display = 'none';
    if (c) { lay.style.setProperty('--c', c); line.setAttribute('stroke', c);
      lab.innerHTML = '<small>Step ' + (i + 1) + ' of ' + n + '</small>' + esc(String(s.t || '').slice(0, 70)); }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stop() { st = null; cancelAnimationFrame(raf); raf = 0; if (lay) lay.style.display = 'none'; fxDrop(); try { window.WalkAct && window.WalkAct.stop(); } catch (e) {} }
  window.Walk3D = {step: step, stop: stop, state: function () { return st; }};
})();
