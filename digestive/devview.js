// Shared device best-view overlay (copied into each simulator folder; loaded as a classic script).
// window.DevView(opts) returns a controller that, for one line, tube, drain or implant at a time:
//  - flies the camera so the device AND the body parts it passes through fill the 3D view (fit points + direction),
//    leaving room for the level buttons at the top and the caption bar at the bottom;
//  - pins short labels on the parts that matter (they follow the model as it turns; overlapping labels hide);
//  - shows a caption bar with the device name, a one-line "what is moving" note and Labels / Slow / Exit buttons.
// opts: {THREE, stage (element over the canvas), canvas, camera(), fly(target, pos), project(v) -> [x, y] or null,
//        onSlow(on) optional}. Each simulator supplies its own fit points, labels and highlighting.
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  let cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style'); st.textContent = `
.dvLab{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
.dvLab .dl{position:absolute;transform:translate(-50%,-100%);font:600 12px/1.15 system-ui,sans-serif;color:#eaf6ff;background:rgba(8,18,26,.84);border:1px solid rgba(110,200,240,.55);border-radius:6px;padding:2px 6px;text-align:center;width:max-content;max-width:min(46%,220px)}
.dvLab .dl::after{content:'';position:absolute;left:calc(50% + var(--dx,0px));top:100%;width:1px;height:var(--dy,7px);background:rgba(110,200,240,.75)}
.dvLab .dd{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#6fd6ff;box-shadow:0 0 6px #6fd6ff}
.dvCap{position:absolute;left:8px;right:8px;bottom:8px;z-index:7;display:none;gap:6px;align-items:center;flex-wrap:wrap;background:rgba(8,16,22,.88);border:1px solid rgba(110,200,240,.4);border-radius:10px;padding:6px 8px;font:13px/1.3 system-ui,sans-serif;color:#dfeaf2}
.dvCap.on{display:flex}.dvCap b{color:#9fe6f4}.dvCap .ph{color:#ffd166;font-weight:700}.dvCap .sp{flex:1 1 140px;min-width:0}
.dvCap button{font:600 12.5px system-ui;color:#dfeaf2;background:#16242e;border:1px solid #2c4452;border-radius:8px;padding:4px 9px;cursor:pointer}
.dvCap button[aria-pressed=true]{background:#1d4a5a;border-color:#4fb6d8}
@media (max-width:700px){.dvLab .dl{font-size:11px;padding:1px 5px}.dvCap{font-size:12px;padding:4px 6px;gap:4px;left:4px;right:4px;bottom:4px}.dvCap button{padding:3px 7px;font-size:12px}.dvCap .sp{flex-basis:100%}.dvCap .sep{display:none}.dvCap .lng{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11.5px;font-weight:600;line-height:1.25}}`;
    document.head.appendChild(st);
  }
  window.DevView = function (o) {
    css();
    const T = o.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
    if (getComputedStyle(o.stage).position === 'static') o.stage.style.position = 'relative';
    const lab = document.createElement('div'); lab.className = 'dvLab'; lab.setAttribute('aria-hidden', 'true'); o.stage.appendChild(lab);
    const cap = document.createElement('div'); cap.className = 'dvCap'; o.stage.appendChild(cap);
    let cur = null, raf = 0;
    const phone = () => innerWidth <= 700;
    function draw() {
      raf = 0; if (!cur) return;
      const W = lab.clientWidth, H = lab.clientHeight, used = [];
      if (!cur.show) { lab.innerHTML = ''; lab.dataset.k = ''; raf = requestAnimationFrame(draw); return; }
      if (lab.dataset.k !== cur.key || lab.childElementCount !== cur.labels.length * 2) { lab.dataset.k = cur.key; lab.innerHTML = cur.labels.map(([t]) => `<div class="dd"></div><div class="dl">${esc(t)}</div>`).join(''); }
      const kids = lab.children, bot = H - (cap.offsetHeight || 50) - 10;
      if (cur.mw !== W || cur.mk !== lab.dataset.k) { for (const e of kids) e.style.display = ''; cur.size = cur.labels.map((_, i) => [kids[i * 2 + 1].offsetWidth, kids[i * 2 + 1].offsetHeight]); cur.mw = W; cur.mk = lab.dataset.k; }   // real sizes: long labels can take two lines
      cur.labels.forEach(([t, p], i) => {
        const dd = kids[i * 2], dl = kids[i * 2 + 1]; if (!dd) return;
        const q = p && o.project(typeof p === 'function' ? p() : p);
        if (!q || q[0] < 4 || q[1] < 4 || q[0] > W - 4 || q[1] > H - 4) { dd.style.display = dl.style.display = 'none'; return; }
        const [x, y] = q; dd.style.display = ''; dd.style.left = x + 'px'; dd.style.top = y + 'px';
        const w = cur.size[i][0] || Math.min(W * 0.46, t.length * (phone() ? 6 : 6.6) + 14), h = cur.size[i][1] || 19, lx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
        const clash = yy => used.find(r => Math.abs(r[0] - lx) < (r[2] + w) / 2 + 3 && yy - h < r[1] + 2 && yy > r[1] - r[3] - 2);
        let ly = y - 8, n = 0; while (n < 4 && clash(ly)) { const c = clash(ly); ly = n === 1 ? y + h + 8 : (n === 2 ? Math.min(y - 8, c[1]) : c[1]) - c[3] - 3; n++; }
        if (clash(ly) || ly - h < (o.top ? o.top() : phone() ? 96 : 40) || ly > bot) { dl.style.display = 'none'; return; }
        used.push([lx, ly, w, h]); dl.style.display = ''; dl.style.left = lx + 'px'; dl.style.top = ly + 'px'; dl.style.setProperty('--dx', Math.round(x - lx) + 'px'); dl.style.setProperty('--dy', Math.max(0, Math.round(y - ly - 3)) + 'px');
      });
      if (cur.tick) cur.tick(cap);
      raf = requestAnimationFrame(draw);
    }
    // fit: frame every point from dir, with room for the top buttons and the caption, optionally clear of a card
    function fit(pts, dir, card) {
      const cam = o.camera(), box = new T.Box3(); for (const p of pts) if (p) box.expandByPoint(p);
      if (box.isEmpty()) return;
      const c = box.getCenter(V()), size = box.getSize(V()), d0 = V(...dir).normalize(), up = V(0, 1, 0), right = up.clone().cross(d0).normalize();
      const cv = o.canvas, effH = Math.max(0.5, (cv.clientHeight - 112) / cv.clientHeight), effW = 1;
      const vfov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * effH), hfov = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect * effW);
      const halfH = size.y / 2 + 1, halfW = (Math.abs(size.x * right.x) + Math.abs(size.z * right.z)) / 2 + 1;
      let d = Math.max(halfH / Math.tan(vfov / 2), halfW / Math.tan(hfov / 2)) * 1.1 + (Math.abs(size.x * d0.x) + Math.abs(size.z * d0.z)) / 2;
      d = Math.max(d, o.minD || 6);
      let shift = 0;
      if (card && card.offsetParent !== null) { const r = cv.getBoundingClientRect(), cr = card.getBoundingClientRect();
        const cover = Math.max(0, Math.min(r.right, cr.right) - Math.max(r.left, cr.left)) * Math.max(0, Math.min(r.bottom, cr.bottom) - Math.max(r.top, cr.top));
        if (cover > r.width * r.height * 0.18 && !phone() && cr.width < r.width * 0.55) { shift = cr.left > r.left + r.width / 2 ? (r.right - cr.left) / r.width * 0.5 : -(cr.right - r.left) / r.width * 0.5; d *= 1 + Math.abs(shift) * 0.6; } }
      const visW = 2 * d * Math.tan(hfov / 2), t = c.clone().add(right.clone().multiplyScalar(shift * visW));
      o.fly(t, t.clone().add(d0.multiplyScalar(d)));
    }
    function show(spec) {
      if (cur && cur.onExit && cur.key !== spec.key) cur.onExit();
      cur = {...spec, key:spec.key + ':' + Date.now(), show:true};
      fit(spec.fit, spec.dir || [0, 0.1, 1], spec.card);
      const ph = phone(), name = ph ? String(spec.title || '').replace(/\s*\(.*\)/, '') : spec.title;
      cap.innerHTML = `<span class="sp"><b>🎯 ${esc(name)}</b>${spec.note ? `<span class="sep"> · </span><span class="ph lng">${esc(spec.note)}</span>` : ''}${spec.live ? ` <span class="ph live"></span>` : ''}</span>
        <button data-dv="lab" aria-pressed="true">Labels</button>${o.onSlow ? `<button data-dv="slow" aria-pressed="false">🐢 ${ph ? 'Slow' : 'Slow flow'}</button>` : ''}${(spec.extra || []).map((e, i) => `<button data-dv="x${i}">${esc(e.t)}</button>`).join('')}${window.__cut?.has(spec.key) ? `<button data-dv="cut">🔍 ${ph ? 'Cutaway' : 'Insertion cutaway'}</button>` : ''}${window.DEVBOOT?.old?.(spec.key) ? `<button data-dv="walk">🧰 Step by step</button>` : ''}<button data-dv="x">✕ ${ph ? 'Exit' : 'Exit view'}</button>`;
      cap.classList.add('on'); document.body.classList.add('dvbest');
      cap.onclick = e => { const b = e.target.closest('[data-dv]'); if (!b || !cur) return; const a = b.dataset.dv;
        if (a === 'lab') { cur.show = !cur.show; b.setAttribute('aria-pressed', cur.show); }
        else if (a === 'slow') { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); o.onSlow(v); }
        else if (a === 'x') exit();
        else if (a === 'walk') { const k = spec.key; exit(); window.DEVBOOT.open(window.DEVBOOT.old(k)); }
        else if (a === 'cut') window.__cut?.open(spec.key);
        else if (a[0] === 'x') spec.extra[+a.slice(1)]?.fn?.(); };
      if (!raf) raf = requestAnimationFrame(draw);
      // realistic look: steel and glossy plastic device parts while framed (shared switch in animlook.js)
      const X = window.__X3D; if (window.AnimLook && X && X.scene) { rl = rl || window.AnimLook.devReal(); setTimeout(() => cur && rl.start(X.scene, X.THREE || T), 80); }
    }
    let rl = null;
    function exit(quiet) {
      rl && rl.stop();
      if (!cur) return; const c = cur; cur = null; cap.classList.remove('on'); cap.onclick = null; lab.innerHTML = ''; lab.dataset.k = ''; document.body.classList.remove('dvbest');
      if (raf) cancelAnimationFrame(raf); raf = 0; c.onExit?.(quiet); o.onSlow?.(false);
    }
    return {show, exit, fit, get active() { return cur; }, relabel(labels) { if (cur) { cur.labels = labels; lab.dataset.k = ''; } }};
  };
})();
