/* Shared body controls for every simulator (copy of the root bodyctl.js in each sim folder; the brain loads ../bodyctl.js).
   Load it last with data-sim="<folder>". It adds, without touching the sim's own code:
   1. Travel bar (not in MSK, digestive, kidney and reproductive, which have their own body map or travel bar): a slim rail on the right of the 3D view that glides the camera up and down the body (head to feet,
      or great vessels to apex in the heart). Tap a landmark to go there, drag the handle, or use the ▲ ▼ buttons.
      It can be folded to a small ↕ button; the choice is remembered.
   2. Double-tap (or double-click) the skin to turn the skin off. In the heart the same works on the pericardium,
      in the lungs on the ribs and chest wall muscles, in the brain on the skull.
   3. Vitals: every vitals monitor gets ▾ Hide and ⤢ Bigger buttons; hidden vitals leave a small "▴ Vitals" button.
   4. Highlight off: while a picked part glows, a "Highlight off" chip clears the glow (the info card stays open).
   Module sims expose their core module as window.__simC (one line in ui.js); the brain sets window.__simAd itself
   (brain-sim/bodywire.js). Heart vitals already have their own Hide and Bigger buttons, so vit is null there. */
(function () {
  const me = document.currentScript, SIM = (me && me.dataset.sim) || '';
  // body landmarks for the full-body sims (cm above the soles, model is about 164 cm tall; anthropometric proportions)
  const BODY = [[158, 'Head'], [143, 'Neck'], [133, 'Shoulders'], [119, 'Chest'], [107, 'Upper abdomen'], [97, 'Navel'],
    [86, 'Pelvis'], [70, 'Thigh'], [47, 'Knee'], [28, 'Leg'], [6, 'Ankle and foot']];
  const CFG = {
    heart: {marks: [[12.5, 'Neck vessels'], [8.5, 'Aortic arch'], [5, 'SVC and ascending aorta'], [1, 'Valves (base)'], [-2, 'Ventricles'], [-4.8, 'Apex']],
      range: [-6, 13.5], cover: {cats: ['peri'], label: /^Pericardium/i, what: 'pericardium'}, vit: null},
    lungs: {marks: [[18, 'Larynx'], [13, 'Lung apices'], [9, 'Aortic arch'], [6, 'Carina'], [1, 'Hila and heart'], [-6, 'Lower lobes'], [-12, 'Costophrenic angles']],
      range: [-14, 19.5], cover: {cats: ['rib', 'cart', 'vert', 'bone', 'icm', 'acc', 'abd'], label: null, what: 'chest wall'}, vit: '#monrow'},
    musculoskeletal: {marks: BODY, vit: '#mon', travel: false},   // has its own body map (bodymap.js)
    'nervous-system': {marks: BODY, vit: null},
    vascular: {marks: BODY, vit: '#monbox', travel: false},   // own body map (bodymap.js)
    reproductive: {marks: BODY, vit: '#monbox', travel: false},   // own travel bar (travel.js)
    renal: {marks: BODY, vit: '#monbox', vit2: '#labs', travel: false, ownHide: true},   // own travel rail (rail.js) and ✕ Hide vitals
    digestive: {marks: BODY, vit: '#monbox', travel: false},   // own body map (bodymap.js)
    endocrine: {marks: BODY, vit: '#monbox'},
    whole: {marks: [[155, 'Head'], [141, 'Neck'], [122, 'Chest'], [110, 'Upper abdomen'], [100, 'Navel'], [86, 'Pelvis'], [64, 'Thigh'], [45, 'Knee'], [24, 'Leg'], [6, 'Ankle and foot']], vit: null, small: true, clear: '#mon'},   // camera from whole/ui.js (__simAd)
    'brain-sim': {vit: 'brain', right: 30, small: true},   // compact bar (Alex 2026-12-10)   // clear of the brain's Hide panel tab
  };
  const cfg = CFG[SIM]; if (!cfg) return;
  const store = {get(k) { try { return localStorage.getItem('bc:' + SIM + ':' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('bc:' + SIM + ':' + k, v); } catch (e) {} }};
  const mem = {};
  const sget = k => k in mem ? mem[k] : (mem[k] = store.get(k)), sset = (k, v) => { mem[k] = v; store.set(k, v); };

  const css = document.createElement('style');
  css.textContent = `
#bctrav{position:absolute;right:6px;top:50%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;align-items:center;gap:3px;
  background:rgba(8,14,18,.72);border:1px solid rgba(120,160,180,.28);border-radius:14px;padding:5px 4px;touch-action:none;user-select:none;-webkit-user-select:none;
  font:11px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#cfe3ee;backdrop-filter:blur(4px)}
#bctrav button{all:unset;cursor:pointer;width:26px;height:22px;display:grid;place-items:center;border-radius:8px;color:#cfe3ee;font-size:12px}
#bctrav button:hover,#bctrav button:focus-visible{background:rgba(70,140,170,.35)}
#bctrav .bt-t{font-size:9.5px;letter-spacing:.04em;opacity:.75;text-transform:uppercase}
#bctrav .bt-rail{position:relative;width:26px;height:200px;cursor:pointer}
#bctrav .bt-rail::before{content:"";position:absolute;left:12px;top:0;bottom:0;width:3px;border-radius:2px;background:linear-gradient(#5fc4e0,#2b5866)}
#bctrav .bt-th{position:absolute;left:4px;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:#3ff0ff;box-shadow:0 0 0 3px rgba(63,240,255,.25),0 1px 4px #000;cursor:grab}
#bctrav .bt-m{position:absolute;right:30px;transform:translateY(-50%);white-space:nowrap;padding:1px 6px;border-radius:7px;background:rgba(8,14,18,.78);
  color:#9fb7c3;cursor:pointer;opacity:0;transition:opacity .15s;pointer-events:none}
#bctrav .bt-m::after{content:"";position:absolute;right:-8px;top:50%;width:6px;height:1px;background:#5f8796}
#bctrav:hover .bt-m,#bctrav.bt-show .bt-m{opacity:1;pointer-events:auto}
#bctrav .bt-m.on{color:#fff;background:rgba(30,90,110,.9)}
#bctrav .bt-now{max-width:68px;overflow-wrap:normal;text-align:center;font-size:10px;color:#bff3ff;min-height:12px}
#bctrav .bt-kill{display:none}#bctrav.bt-fold .bt-kill{display:grid;position:absolute;top:-9px;right:-7px;width:17px;height:17px;border-radius:50%;background:#2a3a48;border:1px solid #5f8796;color:#cfe3ee;font-size:9px;line-height:1}#bctrav.bt-fold .bt-kill{min-width:0!important;min-height:0!important;width:18px!important;height:18px!important;padding:0!important;font-size:10px!important;line-height:1!important;top:-13px!important;right:-11px!important}
@media (max-width:760px){#bctrav.bt-fold .bt-kill{width:30px!important;height:30px!important;font-size:14px!important;top:-36px!important;right:calc(50% - 16px)!important}}
.bt-tip{position:absolute;right:8px;top:50%;transform:translateY(-50%);z-index:9;max-width:220px;padding:7px 10px;border-radius:9px;background:rgba(10,18,24,.95);border:1px solid #2bc4e0;color:#e6eef3;font:13px/1.35 system-ui,-apple-system,sans-serif}
#bctrav.bt-fold .bt-rail,#bctrav.bt-fold .bt-up,#bctrav.bt-fold .bt-dn,#bctrav.bt-fold .bt-now,#bctrav.bt-fold .bt-t{display:none}
@media (max-width:760px){#bctrav{right:3px;padding:4px 3px}}
#bctrav.bt-sm{gap:1px;padding:3px 2px;border-radius:11px;font-size:10px}
#bctrav.bt-sm button{width:20px;height:17px;font-size:10px;border-radius:6px}
#bctrav.bt-sm .bt-t{font-size:7.5px}
#bctrav.bt-sm .bt-rail{width:20px}
#bctrav.bt-sm .bt-rail::before{left:9px;width:2px}
#bctrav.bt-sm .bt-th{left:3px;width:14px;height:14px;margin-top:-7px;box-shadow:0 0 0 2px rgba(63,240,255,.25),0 1px 3px #000}
#bctrav.bt-sm .bt-m{right:24px;font-size:10px}
#bctrav.bt-sm .bt-now{max-width:72px;font-size:10px;min-height:10px}
.bcv-ctl{position:absolute;top:4px;right:4px;z-index:5;display:flex;gap:4px}.bcv-ctl.bcv-up{top:auto;bottom:calc(100% + 3px)}.bcv-ctl.bcv-row{position:static;justify-content:flex-end;align-self:flex-end;margin:0 4px 3px auto;width:max-content}
.bcv-ctl button,#bcvshow{all:unset;cursor:pointer;font:11px/1 system-ui,sans-serif;color:#cfe3ee;background:rgba(10,20,26,.82);border:1px solid rgba(120,160,180,.35);
  border-radius:8px;padding:4px 7px;white-space:nowrap}
.bcv-ctl button:hover,#bcvshow:hover{border-color:#2bc4e0;color:#fff}
.bcv-ctl button[aria-pressed="true"]{border-color:#2bc4e0;color:#bff3ff}
#bcvshow{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);z-index:6;display:none}
body.bcv-hide #bcvshow{display:block}body.bcv-hide .bcv-ctl{display:none}
#bchl{all:unset;position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:7;display:none;cursor:pointer;font:12px/1 system-ui,sans-serif;
  color:#d8fbff;background:rgba(8,40,48,.88);border:1px solid #3ff0ff;border-radius:999px;padding:6px 11px;box-shadow:0 2px 10px rgba(0,0,0,.4)}
#bchl.on{display:block}
#bctoast{position:absolute;left:50%;bottom:44px;transform:translateX(-50%);z-index:8;pointer-events:none;font:12.5px/1.3 system-ui,sans-serif;color:#fff;
  background:rgba(10,20,26,.9);border:1px solid rgba(120,160,180,.4);border-radius:10px;padding:7px 12px;opacity:0;transition:opacity .25s;max-width:86%;text-align:center}
#bctoast.on{opacity:1}
.chhead{margin:6px 0 2px;color:#9fb7c3;text-transform:uppercase;letter-spacing:.04em;font-size:10.5px}
.chhead:has(+ .chlog:empty),.chhead:has(+ #trlog:empty){display:none}
`;
  document.head.appendChild(css);

  // ---------------- adapter: camera, scene, vertical move ----------------
  function adapter() {
    if (window.__simAd) return window.__simAd;
    const C = window.__simC; if (!C || !C.get) return null;
    const g = C.get(); if (!g || !g.camera || !g.controls) return null;
    const {camera, controls} = g;
    return window.__simAd = {
      THREE: C.THREE, camera, get scene() { return C.get().scene; }, canvas: (g.renderer && g.renderer.domElement) || controls.domElement,
      getY: () => controls.target.y,
      shiftY(dy) {
        camera.position.y += dy; controls.target.y += dy; controls.update();
        controls.dispatchEvent && controls.dispatchEvent({type: 'change'});
        if (C.S) C.S.dirty = true; if (C.redraw) try { C.redraw(); } catch (e) {}
      },
      layers: C.LAYERS, S: C.S, C,
    };
  }

  let A = null, stage = null;
  function boot() {
    A = adapter(); if (!A || !A.canvas) return setTimeout(boot, 400);
    stage = A.canvas.parentElement;
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    if (cfg.travel !== false && (cfg.marks || A.marks)) travel();
    cover();
    highlight();
  }
  // vitals do not need the 3D view
  vitals();

  // ---------------- 1. travel bar ----------------
  function travel() {
    const marks = (A.marks || cfg.marks).slice().sort((a, b) => b[0] - a[0]);
    let lo, hi;
    const range = () => {
      if (A.range) return A.range();
      if (cfg.range) return cfg.range;
      // the body that is loaded: visible meshes (reproductive has no head, so its rail stops at the chest)
      const T = A.THREE, box = new T.Box3(), bb = new T.Box3();
      A.scene.traverse(o => {
        if (!o.isMesh || !o.geometry) return; let q = o; while (q) { if (!q.visible) return; q = q.parent; }
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (bb.max.y - bb.min.y < 400) box.union(bb);
      });
      return box.isEmpty() ? [marks[marks.length - 1][0], marks[0][0]] : [box.min.y, box.max.y];
    };
    const el = document.createElement('div'); el.id = 'bctrav'; if (cfg.right) el.style.right = cfg.right + 'px'; if (cfg.small) el.classList.add('bt-sm');
    el.innerHTML = '<span class="bt-t">Travel</span><button class="bt-up" aria-label="Move up the body" title="Move up">▲</button><div class="bt-rail" role="slider" aria-label="Travel up and down the body" tabindex="0"><div class="bt-th"></div></div><button class="bt-dn" aria-label="Move down the body" title="Move down">▼</button><div class="bt-now"></div><button class="bt-fold" aria-label="Hide the travel bar" title="Hide the travel bar">✕</button>';
    stage.appendChild(el);
    // a small ✕ on the folded ↕ hides the whole control; the Simulators menu brings it back
    const kill = document.createElement('button'); kill.className = 'bt-kill'; kill.textContent = '✕'; kill.title = 'Hide the travel button (bring it back from the Simulators menu)'; kill.setAttribute('aria-label', 'Hide the travel button');
    kill.onclick = e => { e.stopPropagation(); if (window.__simTravel) window.__simTravel.set(true); else el.style.display = 'none';
      const tip = document.createElement('div'); tip.className = 'bt-tip'; tip.textContent = 'Travel bar hidden. Simulators menu → Show travel bar brings it back.'; stage.appendChild(tip); setTimeout(() => tip.remove(), 3500); };
    el.appendChild(kill);
    const rail = el.querySelector('.bt-rail'), th = el.querySelector('.bt-th'), now = el.querySelector('.bt-now'), fold = el.querySelector('.bt-fold');
    const setFold = f => { el.classList.toggle('bt-fold', f); fold.textContent = f ? '↕' : '✕'; fold.setAttribute('aria-label', f ? 'Show the travel bar' : 'Hide the travel bar'); fold.title = f ? 'Travel up and down the body' : 'Hide the travel bar'; sset('trav', f ? '0' : '1'); };
    fold.onclick = () => { setFold(!el.classList.contains('bt-fold')); try { build(); } catch (e) {} };
    // on phones start folded so it never covers the model; desktop starts open
    const saved = sget('trav'); setFold(saved ? saved === '0' : matchMedia('(max-width:760px)').matches);
    let mEls = [];
    // keep the bar off the stage's own buttons (Enlarge, Hide panel tabs): slide it left of a thin edge tab, shorten it above corner buttons
    const baseRight = cfg.right || 0;
    const fit = () => {
      const folded = el.classList.contains('bt-fold');
      const sr = stage.getBoundingClientRect();
      const obs = [...stage.querySelectorAll('button,select,input,.btn')].filter(o => !el.contains(o) && o.offsetParent !== null && getComputedStyle(o).visibility !== 'hidden')
        .map(o => o.getBoundingClientRect()).filter(r => r.width > 4 && r.height > 4 && r.right > sr.right - 140);
      const over = (a, b) => a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2;
      el.style.right = (baseRight || (innerWidth <= 760 ? 3 : 6)) + 'px';
      let r = el.getBoundingClientRect();
      // narrow controls hugging the right edge (Hide panel tab, zoom/move column): slide the bar to their left
      const side = obs.filter(o => o.width < 60 && o.right > sr.right - 70 && o.top < r.bottom && o.bottom > r.top);
      if (side.some(o => over(o, {left: r.left - 2, right: r.right, top: r.top, bottom: r.bottom}))) { const L = Math.min(...side.map(o => o.left)); el.style.right = Math.round(sr.right - L + 4) + 'px'; r = el.getBoundingClientRect(); }
      // a monitor box over the right side of the view (cfg.clear): stay under it when there is room, else to its left
      const box = cfg.clear && document.querySelector(cfg.clear), c = box && box.offsetParent !== null ? box.getBoundingClientRect() : null; el.style.top = '';
      if (c && c.right > sr.right - 60) {
        const room = sr.bottom - c.bottom - 12, extra = folded ? r.height : r.height - rail.offsetHeight;
        if (room >= extra + (folded ? 0 : 50)) { if (!folded) rail.style.height = Math.round(Math.min(parseFloat(rail.style.height) || 150, room - extra)) + 'px'; el.style.top = Math.round((c.bottom + sr.bottom) / 2 - sr.top) + 'px'; }
        else el.style.right = Math.round(sr.right - c.left + 6) + 'px';
      }
      if (folded) return;
      for (let i = 0; i < 14; i++) {
        r = el.getBoundingClientRect(); const hit = obs.filter(o => over(o, r)); if (!hit.length) break;
        const h = parseFloat(rail.style.height) || 200; if (h <= 50) break; rail.style.height = Math.max(50, h - 20) + 'px';
      }
    };
    const build = () => {
      rail.style.height = Math.round(Math.max(50, Math.min(cfg.small ? 150 : 300, (stage.clientHeight - 125) * (cfg.small ? 0.7 : 1)))) + 'px';
      fit();
      [lo, hi] = range(); if (!(hi > lo)) { lo = 0; hi = 1; }
      mEls.forEach(m => m.remove()); mEls = [];
      for (const [y, n] of marks) {
        if (y < lo - 2 || y > hi + 2) continue;
        const m = document.createElement('span'); m.className = 'bt-m'; m.textContent = n; m.dataset.y = y;
        m.style.top = (100 * (hi - Math.min(hi, Math.max(lo, y))) / (hi - lo)) + '%';
        m.onclick = e => { e.stopPropagation(); go(y); flashMarks(); };
        rail.appendChild(m); mEls.push(m);
      }
    };
    build();
    const yToF = y => (hi - y) / (hi - lo), fToY = f => hi - Math.min(1, Math.max(0, f)) * (hi - lo);
    let anim = 0;
    const go = (y, ms = 420) => {
      y = Math.min(hi, Math.max(lo, y)); cancelAnimationFrame(anim);
      const y0 = A.getY(), t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        A.shiftY(y0 + (y - y0) * e - A.getY()); sync(); if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    };
    const near = y => { let best = null, d = 1e9; for (const [my, n] of marks) { const dd = Math.abs(my - y); if (dd < d) { d = dd; best = n; } } return best; };
    const sync = () => {
      const y = A.getY(); th.style.top = (100 * Math.min(1, Math.max(0, yToF(y)))) + '%';
      const n = near(y); if (now.textContent !== n) now.textContent = n;
      for (const m of mEls) m.classList.toggle('on', m.textContent === n);
      rail.setAttribute('aria-valuetext', n || '');
    };
    let flashT = 0; const flashMarks = () => { el.classList.add('bt-show'); clearTimeout(flashT); flashT = setTimeout(() => el.classList.remove('bt-show'), 1600); };
    // drag on the rail
    let drag = false;
    const fromEv = e => { const r = rail.getBoundingClientRect(); return fToY((e.clientY - r.top) / r.height); };
    rail.addEventListener('pointerdown', e => {
      if (e.target.classList.contains('bt-m')) return;
      e.preventDefault(); e.stopPropagation(); drag = true; rail.setPointerCapture(e.pointerId); build(); flashMarks();
      cancelAnimationFrame(anim); if (e.target === th) return; go(fromEv(e), 250);
    });
    rail.addEventListener('pointermove', e => { if (!drag) return; cancelAnimationFrame(anim); A.shiftY(fromEv(e) - A.getY()); sync(); flashMarks(); });
    const up = () => { drag = false; }; rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
    rail.addEventListener('keydown', e => { const s = (hi - lo) / 20; if (e.key === 'ArrowUp') { go(A.getY() + s, 200); e.preventDefault(); } if (e.key === 'ArrowDown') { go(A.getY() - s, 200); e.preventDefault(); } });
    // ▲ ▼ jump to the next landmark
    const stepMark = dir => { build(); const y = A.getY(); const cand = marks.map(m => m[0]).filter(v => v >= lo - 2 && v <= hi + 2).filter(v => dir > 0 ? v > y + 0.5 : v < y - 0.5);
      const t = cand.length ? (dir > 0 ? Math.min(...cand) : Math.max(...cand)) : (dir > 0 ? hi : lo); go(t); flashMarks(); };
    el.querySelector('.bt-up').onclick = () => stepMark(1); el.querySelector('.bt-dn').onclick = () => stepMark(-1);
    // the wheel over the rail scrolls the body, not the page
    el.addEventListener('wheel', e => { e.preventDefault(); e.stopPropagation(); A.shiftY(-Math.sign(e.deltaY) * (hi - lo) / 40); sync(); }, {passive: false});
    ['pointerdown', 'click', 'dblclick'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
    // follow camera moves made by the sim (best view, presets) a few times a second
    setInterval(() => { if (!drag && !document.hidden && !el.classList.contains('bt-fold')) sync(); }, 250);
    setInterval(() => { if (!document.hidden && !drag) build(); }, 6000);
    if (window.ResizeObserver) new ResizeObserver(() => { if (!drag) { build(); sync(); } }).observe(stage);
    sync();
  }

  // ---------------- toast ----------------
  let toastT = 0;
  function toast(msg) {
    if (!stage) return; let t = document.getElementById('bctoast');
    if (!t) { t = document.createElement('div'); t.id = 'bctoast'; stage.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // ---------------- 2. double-tap the skin (or the outer layer) to turn it off ----------------
  function partOf(o) { const u = o.userData || {}; return [u.part, u.p, u].find(x => x && typeof x === 'object') || {}; }
  function isSkin(o) {
    if (A.isCover) return A.isCover(o);
    const p = partOf(o); if (!p) return false;
    if (cfg.cover) return cfg.cover.cats.includes(p.cat || p.c);
    return p.c === 'skin' || p.id === 'skin' || p.layer === 'skin' || p.g === 'skin';
  }
  // the checkbox that drives a layer, found by its label text (keeps the sim's own UI in step)
  function layerBox(re) {
    for (const i of document.querySelectorAll('input[type=checkbox]')) {
      const l = i.closest('label') || i.parentElement; if (!l) continue;
      if (re.test(l.textContent.trim())) return i;
    }
    return null;
  }
  function coverOff(hit) {
    if (A.coverOff) return A.coverOff(hit);
    if (cfg.cover) {   // heart and lungs: switch off the layer that owns the tapped part
      const p = partOf(hit), cat = p.cat || p.c; const L = (A.layers || []).find(l => (l.cats || []).includes(cat)); if (!L) return false;
      const box = layerBox(new RegExp('^' + L.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
      if (box && box.checked) box.click();
      else if (A.S && A.S.layer) { A.S.layer[L.id] = false; try { (A.C.applyVis || A.C.applyLayers)(); } catch (e) {} }
      return L.name;
    }
    const box = layerBox(/^skin\b/i);
    if (box) { if (box.checked) box.click(); return 'Skin'; }
    if (A.C && A.C.setLayer) { A.C.setLayer('skin', false); return 'Skin'; }
    return false;
  }
  function cover() {
    const cv = A.canvas, T = A.THREE, ray = new T.Raycaster(), v2 = new T.Vector2();
    let down = null, lastTap = null, swallow = 0;
    // listen on window in the capture phase so this runs before the sim's own pick handler, and time with the
    // events' own timestamps (a slow pick or redraw between the taps must not break the double-tap)
    addEventListener('pointerdown', e => { if (e.target !== cv) return; down = {x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId}; }, true);
    addEventListener('pointerup', e => {
      if (e.target !== cv && !(down && e.pointerId === down.id)) return;
      if (!down || down.id !== e.pointerId) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dur = e.timeStamp - down.t; down = null;
      if (moved > 10 || dur > 350) { lastTap = null; return; }
      const t = e.timeStamp;
      if (lastTap && t - lastTap.t < 450 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap = null; if (dbl(e)) swallow = performance.now();
      } else lastTap = {t, x: e.clientX, y: e.clientY};
    }, true);
    // a double-click that hid the skin should not also re-centre the view (MSK, vascular)
    addEventListener('dblclick', e => { if (e.target === cv && performance.now() - swallow < 1500) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    function dbl(e) {
      const r = cv.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      A.camera.updateMatrixWorld(); ray.setFromCamera(v2, A.camera);
      const hits = ray.intersectObjects(A.pickables ? A.pickables() : A.scene.children, true);
      // the first visible thing under the finger, or the skin further along the ray (zoomed in close, the front skin
      // can be behind the camera, so a tap anywhere on the body that crosses visible skin turns it off)
      const live = hits.filter(h => {
        const o = h.object; if (!o.isMesh) return false; let q = o; while (q) { if (!q.visible) return false; q = q.parent; }
        const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (m.visible === false || (m.transparent && m.opacity < 0.03) || m.colorWrite === false)) return false;
        return !(o.userData && (o.userData.__glow || o.userData.glow));
      });
      let hit = live.find(h => isSkin(h.object));
      if (!hit) {   // covers some sims make un-pickable (heart pericardium), or skin seen from inside when zoomed right in
        const out = [], cands = [];
        A.scene.traverse(o => { if (o.isMesh && isSkin(o)) { let q = o; while (q) { if (!q.visible) return; q = q.parent; } cands.push(o); } });
        for (const o of cands) { const m = Array.isArray(o.material) ? o.material[0] : o.material; const side = m && m.side; if (m) m.side = T.DoubleSide;
          try { T.Mesh.prototype.raycast.call(o, ray, out); } catch (err) {} if (m) m.side = side; if (out.length) { hit = out[0]; break; } }
      }
      if (!hit) return false;
      const what = coverOff(hit.object); if (!what) return false;
      toast(`${what} off. Turn it back on in the layers list.`);
      try { window.__selglow && window.__selglow.clear(); } catch (err) {}
      return true;
    }
  }

  // ---------------- 3. vitals: hide or make bigger ----------------
  function vitals() {
    if (!cfg.vit) return;
    if (cfg.vit === 'brain') return brainVitals();
    const css2 = document.createElement('style'), S = cfg.vit, S2 = cfg.vit2 ? ',body.bcv-hide ' + cfg.vit2 : '';
    css2.textContent = `body.bcv-hide ${S}${S2}{display:none!important}
body.bcv-big ${S},body.bcv-big ${S} .mon{--mh:min(36vh,300px)}body.bcv-big ${S}.mon,body.bcv-big ${S} .mon{height:var(--mh)!important}
body.bcv-big ${S} b{font-size:clamp(18px,2.4vw,28px)!important}body.bcv-big ${S} span{font-size:12px}
${S}{position:relative}`;
    document.head.appendChild(css2);
    const fit = () => setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    const set = z => {
      document.body.classList.toggle('bcv-hide', z === 'hide'); document.body.classList.toggle('bcv-big', z === 'big'); sset('vit', z);
      const b = document.querySelector('.bcv-ctl .bcv-big'); if (b) { b.setAttribute('aria-pressed', z === 'big'); b.textContent = z === 'big' ? '⤡ Smaller' : '⤢ Bigger'; }
      fit();
    };
    const attach = () => {
      const box = document.querySelector(S); if (!box) return setTimeout(attach, 500);
      if (!box.querySelector('.bcv-ctl')) {
        const c = document.createElement('div'); c.className = 'bcv-ctl';
        c.innerHTML = '<button class="bcv-big" aria-pressed="false" title="Make the vitals bigger">⤢ Bigger</button>' + (cfg.ownHide ? '' : '<button class="bcv-hid" title="Hide the vitals">▾ Hide</button>');
        c.querySelector('.bcv-big').onclick = e => { e.stopPropagation(); set(document.body.classList.contains('bcv-big') ? 'norm' : 'big'); };
        if (!cfg.ownHide) c.querySelector('.bcv-hid').onclick = e => { e.stopPropagation(); set('hide'); };
        // MSK fills #mon with tiles that are re-rendered often: the buttons sit in a row just under it
        if (SIM === 'musculoskeletal') { c.style.cssText = 'position:static;justify-content:flex-end;margin-top:4px'; box.after(c);
          const vis = () => { c.style.display = box.children.length ? '' : 'none'; }; new MutationObserver(vis).observe(box, {childList: true}); vis(); }
        else box.appendChild(c);
      }
      let sh = document.getElementById('bcvshow');
      if (!sh) { sh = document.createElement('button'); sh.id = 'bcvshow'; sh.textContent = '▴ Vitals'; sh.title = 'Show the vitals again'; sh.onclick = () => set('norm');
        const host = document.querySelector('#stage') || (window.__simC && window.__simC.get && window.__simC.get().renderer && window.__simC.get().renderer.domElement.parentElement) || document.body; host.appendChild(sh); }
      set(sget('vit') || 'norm');
      const c = SIM === 'musculoskeletal' ? null : box.querySelector('.bcv-ctl');
      if (c && !c.dataset.placed) { c.dataset.placed = '1'; const go = () => placeCtl(box, c); setTimeout(go, 400); setTimeout(go, 2000); addEventListener('resize', () => setTimeout(go, 150)); setInterval(() => { if (!document.hidden) go(); }, 3000); }
    };
    // the Bigger / Hide buttons must not sit on top of a vital sign: try just above the monitor, else give the monitor a strip at the top
    const over = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    const placeCtl = (box, c) => {
      if (!box.isConnected || box.offsetParent === null || c.dataset.moved) return;
      const was = c.classList.contains('bcv-up');
      c.classList.remove('bcv-up');
      const scope = (box.parentElement && box.parentElement.parentElement) || box, leaves = () => [...scope.querySelectorAll('*')].filter(e => !c.contains(e) && e.childElementCount === 0 && (e.textContent || '').trim() && e.offsetParent !== null).map(e => e.getBoundingClientRect());
      const hits = () => { const r = c.getBoundingClientRect(); return leaves().some(l => over(l, r)) || [...box.querySelectorAll('canvas')].some(k => k.offsetParent !== null && over(k.getBoundingClientRect(), r)); };
      const btns = () => [...document.querySelectorAll('button,select,input,a')].filter(b => !c.contains(b) && b.offsetParent !== null).map(b => b.getBoundingClientRect());
      if (hits()) {
        c.classList.add('bcv-up');
        const r = c.getBoundingClientRect();
        const shown = [...c.children].every(b => { const q = b.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return t && b.contains(t); });
        if (!shown || r.top < 0 || btns().some(b => over(b, r))) {
          c.classList.remove('bcv-up');
          // the monitor draws its numbers edge to edge: put the buttons at the right end of the row above it (the view buttons), or in a slim row of their own
          const prev = box.previousElementSibling, ps = prev && getComputedStyle(prev);
          c.dataset.moved = '1'; c.classList.add('bcv-row');
          if (prev && /flex/.test(ps.display) && prev.querySelector('button')) { const pr = prev.getBoundingClientRect(), used = Math.max(...[...prev.children].map(k => k.getBoundingClientRect().right)); if (pr.right - used > 130) { prev.appendChild(c); c.style.marginLeft = 'auto'; } else box.before(c); }
          else box.before(c);
          window.dispatchEvent(new Event('resize')); return;
        }
      }
      if (was !== c.classList.contains('bcv-up')) window.dispatchEvent(new Event('resize'));
    };
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', attach); else attach();
  }
  // the brain shows its vitals in the Clinical tab: fold or enlarge that block
  function brainVitals() {
    const css3 = document.createElement('style');
    css3.textContent = `body.bcv-hide #clin .vit{display:none}body.bcv-big #clin .vit{grid-template-columns:repeat(2,minmax(0,1fr))}body.bcv-big #clin .vit div{font-size:1.25em}
#clin .bcv-h{display:flex;align-items:center;gap:6px}#clin .bcv-h .bcv-ctl{position:static;margin-left:auto}`;
    document.head.appendChild(css3);
    const set = z => { document.body.classList.toggle('bcv-hide', z === 'hide'); document.body.classList.toggle('bcv-big', z === 'big'); sset('vit', z); dress(); };
    const dress = () => {
      const clin = document.getElementById('clin'); if (!clin) return;
      for (const h of clin.querySelectorAll('h2')) {
        if (!/^Vitals/.test(h.textContent) || h.querySelector('.bcv-ctl')) continue;
        h.classList.add('bcv-h'); const c = document.createElement('span'); c.className = 'bcv-ctl';
        c.innerHTML = '<button class="bcv-big"></button><button class="bcv-hid"></button>'; h.appendChild(c);
      }
      const z = document.body.classList.contains('bcv-hide') ? 'hide' : document.body.classList.contains('bcv-big') ? 'big' : 'norm';
      const tx = (b, s) => { if (b.textContent !== s) b.textContent = s; };
      for (const b of clin.querySelectorAll('.bcv-big')) { tx(b, z === 'big' ? '⤡ Smaller' : '⤢ Bigger'); b.setAttribute('aria-pressed', z === 'big'); b.onclick = () => set(z === 'big' ? 'norm' : 'big'); }
      for (const b of clin.querySelectorAll('.bcv-hid')) { tx(b, z === 'hide' ? '▴ Show' : '▾ Hide'); b.onclick = () => set(z === 'hide' ? 'norm' : 'hide'); }
    };
    const start = () => {
      const clin = document.getElementById('clin'); if (!clin) return setTimeout(start, 600);
      // only when the panel was re-drawn with a Vitals heading that has no buttons yet (dress itself must not re-trigger)
      new MutationObserver(() => { if ([...clin.querySelectorAll('h2:not(.bcv-h)')].some(h => /^Vitals/.test(h.textContent))) dress(); }).observe(clin, {childList: true, subtree: true});
      set(sget('vit') || 'norm');
    };
    start();
  }

  // ---------------- 4. highlight off chip ----------------
  function highlight() {
    const chip = document.createElement('button'); chip.id = 'bchl'; chip.type = 'button'; chip.textContent = '◌ Highlight off'; chip.title = 'Stop the glow on the selected part (the info card stays open)';
    stage.appendChild(chip);
    chip.addEventListener('pointerdown', e => e.stopPropagation());
    chip.onclick = e => { e.stopPropagation(); try { window.__selglow && window.__selglow.clear(); } catch (err) {} if (A.hlOff) try { A.hlOff(); } catch (err) {} chip.classList.remove('on'); };
    const wrap = () => {
      const g = window.__selglow; if (!g) return setTimeout(wrap, 700); if (g.__bc) return; g.__bc = 1;
      const show = g.show.bind(g), clear = g.clear.bind(g);
      g.show = (x, o) => { const r = show(x, o); chip.classList.toggle('on', !!r || g.active); return r; };
      g.clear = () => { clear(); chip.classList.remove('on'); };
    };
    wrap();
    // the first pick can make the glow before the wrap above is in place: keep the chip in step with it
    setInterval(() => { const g = window.__selglow; const on = !!(g && g.active); if (chip.classList.contains('on') !== on) chip.classList.toggle('on', on); }, 300);
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(boot, 300)); else setTimeout(boot, 300);
})();
