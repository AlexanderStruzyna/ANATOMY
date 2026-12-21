// walk3d.js: the 3D model takes part in every 🎬 Step by step step (all simulators except the brain, which has its own
// stage3d.js). When casewalk.js moves the 3D view for a step, this adds on the model itself: a pulsing marker and a
// label on the spot the step is about, and a slow turn of the model around that spot so depth is easy to read.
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
      '#w3lay .rg{position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px var(--c),inset 0 0 10px var(--c);animation:w3p 1.5s ease-in-out infinite}' +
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
  function step(s, i, n) {
    var X = window.__X3D; if (!X || !X.camera || !X.controls || !s || window.STAGE3D) return;
    build(); hook(X);
    var k = kindOf(s, i, n), c = COL[k];
    st = {t0: performance.now(), base: null, turn: !!c && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), mark: !!c};
    lay.style.display = 'none';
    if (c) { lay.style.setProperty('--c', c); line.setAttribute('stroke', c);
      lab.innerHTML = '<small>Step ' + (i + 1) + ' of ' + n + '</small>' + esc(String(s.t || '').slice(0, 70)); }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stop() { st = null; cancelAnimationFrame(raf); raf = 0; if (lay) lay.style.display = 'none'; }
  window.Walk3D = {step: step, stop: stop, state: function () { return st; }};
})();
