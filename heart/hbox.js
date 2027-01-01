// Shared floating boxes and haemodynamic model for the heart's study tools:
// 📈 PV loop and Wiggers diagram (pv.js), 🔊 Echo views (echo.js), 📉 Lines: arterial and PA catheter (lines.js),
// 🎞 Cath lab angiogram (cath.js). Each tool registers itself with window.__hbox.add({id, icon, label, title, build, draw, fits}).
// Boxes: drag by the title bar, resize from the corner, ⤢ fills the window, – folds to the title bar, × closes.
// On a phone they open as a sheet along the bottom. Every box only draws while it is open and not folded.
(function () {
  'use strict';
  const css = `
.hbx{position:fixed;left:14px;top:72px;width:min(580px,calc(100vw - 16px));height:min(560px,calc(100vh - 90px));display:none;flex-direction:column;
  background:#0b1419;border:1px solid #2a5566;border-radius:12px;z-index:47;box-shadow:0 12px 34px rgba(0,0,0,.55);color:#e6f2f7;font:14px/1.4 system-ui,sans-serif}
.hbx.on{display:flex}
.hbx .eh{display:flex;align-items:center;gap:6px;padding:5px 6px 5px 9px;background:#123a48;border-radius:12px 12px 0 0;user-select:none;flex:none}
.hbx .eh .et{flex:1;min-width:0;font-size:15px;line-height:1.2;overflow-wrap:anywhere}
.hbx .eh .grip{color:#8fc7d6}
.hbx .eh button{background:none;border:0;color:#fff;font-size:19px;min-width:34px;height:34px;border-radius:8px;cursor:pointer;flex:none}
.hbx .eh button:hover{background:rgba(255,255,255,.12)}
.hbx .eb{flex:1;min-height:0;overflow:auto;padding:8px 10px 26px;overscroll-behavior:contain}
.hbx.min{height:auto!important;max-height:none!important}.hbx.min .eb,.hbx.min .rsz{display:none}
.hbx.big{left:6px!important;top:6px!important;right:6px!important;bottom:6px!important;width:auto!important;height:auto!important;max-height:none!important}
.hbx.big .rsz{display:none}
.hbx canvas{display:block;width:100%;border-radius:8px;background:#000;touch-action:pan-y}
.hbx .hrow{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.hbx .hrow .btn,.hbx .hb{background:#10232c;color:#e6f2f7;border:1px solid #2f6f80;border-radius:8px;padding:6px 10px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:34px;white-space:normal;text-align:center}
.hbx .hb[aria-pressed=true]{background:#1d6a7e;border-color:#5fd0e6}
.hbx .hb.warn{border-color:#f0b54a}.hbx .hb.go{border-color:#5fe08a}
.hbx .hnote{background:#0f2129;border-left:3px solid #2bc4e0;border-radius:6px;padding:7px 9px;margin:8px 0;font-size:13.5px}
.hbx .hnote.w{border-left-color:#f0b54a}
.hbx .hsm{font-size:12.5px;color:#a9c0ca}
.hbx h4{margin:12px 0 4px;font-size:14px;color:#9fe3f2}
.hbx ul{margin:4px 0 6px;padding-left:20px}.hbx li{margin:2px 0}
.hbx .hgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px;margin:6px 0}
.hbx .hcell{background:#0f2129;border:1px solid #1f3d49;border-radius:8px;padding:5px 7px}
.hbx .hcell b{display:block;font-size:17px}.hbx .hcell span{font-size:11.5px;color:#9db6c0}
.hbx .hcell.lo b{color:#7fc4ff}.hbx .hcell.hi b{color:#ffb35c}
.hbx label.hsl{display:grid;grid-template-columns:minmax(88px,auto) 1fr 44px;gap:8px;align-items:center;font-size:13px;margin:4px 0}
.hbx label.hsl input{width:100%;accent-color:#2bc4e0}
.hbx select{background:#10232c;color:#e6f2f7;border:1px solid #2f6f80;border-radius:8px;padding:6px;font:13px system-ui,sans-serif;min-height:34px;max-width:100%}
.hbx .twocol{display:grid;grid-template-columns:1fr;gap:8px}
.hbx.wide .twocol{grid-template-columns:1.15fr 1fr}
@media (max-width:640px){.hbx:not(.big){left:6px!important;right:6px!important;width:auto!important;top:auto!important;bottom:6px!important;height:min(74vh,620px)!important}}
.hbx:not(.wide) .hlong{display:none}
.hbrow{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px;align-items:center}
.hbrow .hl{font-size:12.5px;color:#9db6c0;width:100%}
.hbrow button{flex:1 1 auto;min-height:34px;border-radius:9px;background:#10202a;color:#e6eef4;border:1px solid #2bc4e0;font:600 13px system-ui,sans-serif;cursor:pointer;padding:4px 9px}
.hbrow button:hover{background:#163244}
`;
  const st = document.createElement('style'); st.id = 'hboxcss'; st.textContent = css; document.head.append(st);

  const T = {};      // registered tools
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v); }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e; };
  const sim = () => window.__sim;

  // ------------------------------------------------------------ haemodynamic model shared by the tools
  // Builds the left ventricle's pressure-volume relations for the case on screen from its vital signs and findings.
  const NORM = {edv:120, esv:50, edp:8, sbp:118, dbp:72};
  function edpvrMake(V0, edv, edp, k) { const a = Math.max(0.05, edp) / (Math.exp(k * (edv - V0)) - 1); return V => a * (Math.exp(k * Math.max(0, V - V0)) - 1); }
  function model(whatIf) {
    const S = sim(); if (!S || !S.st) return null;
    const st = S.st, v = S.vit || st.vit, vis = st.vis || {}, mods = st.mods || {}, id = S.cur?.id || '', e = S.eng;
    const dev = st.dev || [];
    let hr = (e && e.hrNow && e.hrNow()) || v.hr || 75; if (!isFinite(hr) || hr <= 0) hr = v.hr || 0;
    const arrest = ['vf', 'asys', 'pea'].includes(e?.rhythm) || mods.pulseless || (v.co != null && v.co < 0.4) || !hr;
    const co = +v.co || 0, fwd = hr > 0 ? co * 1000 / hr : 0;          // forward stroke volume (ml)
    const dl = (vis.dil && vis.dil[3]) || 0, thick = vis.sept || 0;
    const restrict = /amyloid|hcm|constrict|tamponade|hypertrophic/.test(id) || thick > 0.2 || (vis.eff || 0) > 0.3;
    const V0 = 12;
    let edv = 120 * (1 + 1.7 * dl) * (1 - 0.32 * Math.min(1, thick)) * ((vis.eff || 0) > 0.3 ? 0.78 : 1);
    if (/hypovol|anaphylaxis/.test(id)) edv *= 0.72;
    if (id === 'septic') edv *= 0.9;
    let edp = vis.mst ? Math.max(4, Math.min(12, (v.paop || 10) * 0.45)) : (v.paop || 10);
    if (/constrict|tamponade/.test(id)) edp = Math.max(edp, v.cvp || edp);
    edp = Math.max(2, Math.min(42, edp));
    // regurgitant and shunt volumes the LV also has to eject
    let rf = 0, kind = '';
    if (mods.mr || /^mrpap$|^mvp$/.test(id)) { rf = id === 'mrpap' ? 0.55 : 0.4; kind = 'mr'; }
    if (vis.areg) { rf = Math.max(rf, Math.min(0.6, 0.25 + 0.4 * vis.areg)); kind = kind || 'ar'; }
    if (dev.includes('vsd') && vis.vsd !== 0) { rf = Math.max(rf, 0.45); kind = kind || 'vsd'; }
    let tsv = arrest ? 4 : fwd / (1 - rf);
    if (dev.includes('lvad') || mods.vad) tsv = Math.min(tsv, 18);
    // The ejection fraction this heart should show: set by how the muscle squeezes (wall motion, dilation, disease),
    // not by the forward flow alone. A fast or underfilled heart is small, it is not weak.
    if (!arrest) {
      const kn = vis.kin || {}, k1 = x => Math.max(0, Math.min(1, x ?? 1));
      const g = 0.45 * k1(kn.lad) + 0.25 * k1(kn.lcx) + 0.30 * k1(kn.rca);
      let efT = 0.6 * g * (g < 0.95 ? 1 - 0.8 * Math.max(0, dl) : 1);
      if (/hypovol|septic|anaphylaxis|^hcm$|burnshock|vasoplegia|^storm$|^pots$|orthohypo|type2mi|^dtaf$/.test(id) && g > 0.9) efT = 0.7;
      if (/amyloid/.test(id)) efT = 0.5; if (id === 'tca') efT = 0.45; if (id === 'tdp' || id === 'pmvt') efT = Math.min(efT, 0.3);
      if (kind === 'mr' && efT > 0.4) efT = Math.min(0.72, efT + 0.1);
      const EFO = {hfref:0.2, icdshocks:0.25, peripartum:0.25, lvad:0.15, ecmo:0.15, cshock:0.2, takotsubo:0.3, myocarditis:0.2, hfpef:0.6, flash:0.55, sarcoid:0.4, lvthrombus:0.3, lvaneur:0.28,
        lmain:0.35, prinz:0.5, harlequin:0.48, lvadsuction:0.15, dynlvoto:0.75, cardiorenal:0.3, icimyo:0.45, gcm:0.18, lvnc:0.32, hemochrom:0.35, chemo:0.36, rejection:0.45, lflgas:0.3, tachycm:0.25, fontan:0.48, alcapa:0.25};
      if (EFO[id]) efT = EFO[id];
      const want = tsv / Math.max(0.08, efT), lo = edv * (/hypovol|anaphylaxis|tamponade|burnshock|stabtampo|rupture|postopbleed/.test(id) ? 0.34 : 0.4), hi = rf > 0 ? Math.max(edv * 1.3, Math.min(300, want)) : edv * 1.3;
      edv = Math.max(lo, Math.min(hi, want), tsv + V0 + 2);
    }
    if (tsv > edv - 14) edv = tsv + 14 + 20 * Math.max(0, dl);
    let grad = 0; if (vis.sten) grad = Math.round(25 + 55 * Math.min(1, vis.sten)); if (/^hcm$/.test(id)) grad = Math.max(grad, 50);
    let sbp = v.sbp || 0, dbp = v.dbp || 0;
    if (dev.includes('lvad') || mods.vad) { tsv = Math.min(tsv, 18); }
    // what-if knobs: preload (EDV), afterload (Ea), contractility (Ees)
    let esv = edv - tsv;
    const espBase = Math.max(30, (sbp + grad) * 0.9);
    let Ees = espBase / Math.max(5, esv - V0), Ea = tsv > 1 ? espBase / tsv : 3;
    const k = restrict ? 0.055 : dl > 0.2 ? 0.018 : 0.03;
    let edpvr = edpvrMake(V0, edv, edp, k);
    if (whatIf && !arrest) {
      edv = Math.max(V0 + 30, edv * whatIf.pre); edp = edpvr(edv);
      Ees *= whatIf.con; Ea *= whatIf.aft;
      esv = (Ea * edv + Ees * V0) / (Ea + Ees); tsv = edv - esv;
      const esp = Ees * (esv - V0); sbp = esp / 0.9 - grad; dbp = Math.max(25, dbp * (0.55 + 0.45 * whatIf.aft) * (0.85 + 0.15 * whatIf.con));
    }
    const lvPeak = arrest ? edp + 6 : Math.max(sbp + grad, dbp + 8), esp = arrest ? edp + 4 : Math.max(dbp + 2, (sbp + grad) * 0.9);
    const ef = edv > 0 ? Math.max(0, tsv / edv) : 0;
    const af = ['af', 'mat', 'preaf', 'afchb'].includes(e?.rhythm) || e?.rhythm === 'flutter';
    return {hr, co, fwd, tsv, edv, esv, edp, sbp, dbp, grad, lvPeak, esp, ef, rf, kind, af, arrest, V0, k, edpvr, Ees, Ea, restrict, id, v, vis, mods, dev,
      pmin: Math.max(1, Math.min(edp - 2, edp * 0.45 + 1.5)), sw:Math.round(tsv * ((sbp + 2 * dbp) / 3 - edp) * 0.0136)};
  }
  // cardiac phase at time t from the engine's beats, using the same timing as the 3D heart (rhythm.js vAt)
  function phase(t) {
    const e = sim()?.eng; if (!e) return {ph:'fill', f:0.5, x:0};
    let q = null, nq = null; for (const b of e.beats) if (b.q !== null && b.stroke > 0) { if (b.q <= t && (q === null || b.q > q)) q = b.q; if (b.q > t && (nq === null || b.q < nq)) nq = b.q; }
    if (q === null) return {ph:'fill', f:0.6, x:0, none:true};
    const rr = 60 / Math.max(e.hr || 60, 30), sd = Math.min(0.36, 0.3 * Math.sqrt(rr) + 0.05), x = t - (q + 0.03);
    if (x < 0) return {ph:'fill', f:0.99, x};
    if (x < 0.05) return {ph:'ivc', f:x / 0.05, x};
    if (x < sd) return {ph:'ej', f:(x - 0.05) / (sd - 0.05), x};
    if (x < sd + 0.07) return {ph:'ivr', f:(x - sd) / 0.07, x};
    const end = (nq ?? (q + rr)) + 0.03, fl = Math.max(0.05, end - (q + 0.03 + sd + 0.07));
    return {ph:'fill', f:Math.max(0, Math.min(1, (x - sd - 0.07) / fl)), x};
  }
  // LV pressure and volume for a phase, on the model's loop
  function pv(m, p) {
    if (!m) return {P:0, V:0};
    if (m.arrest) { const w = 0.5 + 0.5 * Math.sin((p.x || 0) * 9); return {P:m.edp + 2 * w, V:m.edv - 3 * w}; }
    const leakIVC = m.kind === 'mr' || m.kind === 'vsd' ? 0.14 * m.tsv : 0, leakIVR = m.kind === 'mr' || m.kind === 'vsd' ? -0.05 * m.tsv : m.kind === 'ar' ? 0.12 * m.tsv : 0;
    const vEj0 = m.edv - leakIVC, vEj1 = m.esv, vF0 = m.esv + leakIVR;
    switch (p.ph) {
      case 'ivc': return {V:m.edv - leakIVC * p.f, P:m.edp + (m.dbp + (m.grad ? 4 : 1) - m.edp) * (p.f * p.f * (3 - 2 * p.f))};
      case 'ej': { const s = p.f, V = vEj0 - (vEj0 - vEj1) * (1 - Math.pow(1 - s, 1.7));
        const P = s < 0.42 ? m.dbp + (m.lvPeak - m.dbp) * Math.sin(Math.PI / 2 * s / 0.42) : m.lvPeak - (m.lvPeak - m.esp) * ((s - 0.42) / 0.58) ** 1.3; return {V, P}; }
      case 'ivr': { const s = p.f; return {V:m.esv + leakIVR * s, P:m.esp - (m.esp - m.pmin) * (s * s * (3 - 2 * s))}; }
      default: { const s = p.f, kick = m.af ? 0 : 0.17, vfill = m.edv - vF0;
        let fv; if (s < 0.38) fv = 0.72 * Math.sin(Math.PI / 2 * s / 0.38); else if (s < 1 - kick) fv = 0.72 + (1 - kick > 0.38 ? (s - 0.38) / (1 - kick - 0.38) : 0) * (kick ? 0.12 : 0.28); else fv = 0.84 + 0.16 * Math.sin(Math.PI / 2 * (s - (1 - kick)) / kick);
        fv = Math.min(1, fv); const V = vF0 + vfill * fv;
        let P = Math.max(m.pmin, m.edpvr(V)); if (s < 0.25) P = m.pmin + (P - m.pmin) * (s / 0.25) * 0.7 + 0.3 * (P - m.pmin) * (s / 0.25);
        return {V, P}; }
    }
  }
  // the whole loop as points, for drawing
  function loop(m, n) {
    const out = []; if (!m) return out;
    const seg = [['ivc', 10], ['ej', 40], ['ivr', 10], ['fill', 50]];
    for (const [ph, k] of seg) for (let i = 0; i <= k; i++) out.push(Object.assign(pv(m, {ph, f:i / k, x:i / k}), {ph}));
    return out;
  }

  // ------------------------------------------------------------ boxes
  function make(t) {
    const p = el('div', {id:t.id, class:'float hbx', role:'dialog', 'aria-label':t.title});
    const big = el('button', {class:'hbig', 'aria-label':'Fill the window', title:'Fill the window / back to a box', on:{click:() => { p.classList.toggle('big'); p.classList.remove('min'); big.textContent = p.classList.contains('big') ? '🗗' : '⤢'; fit(t); }}}, '⤢');
    const mn = el('button', {class:'emin', 'aria-label':'Fold to the title bar', title:'Fold to the title bar', on:{click:() => { p.classList.toggle('min'); fit(t); }}}, '–');
    const x = el('button', {class:'ex', 'aria-label':'Close', title:'Close', on:{click:() => close(t.id)}}, '×');
    const h = el('div', {class:'eh'}, el('span', {class:'grip', 'aria-hidden':'true'}, '⠿'), el('b', {class:'et'}, t.icon + ' ' + t.title), big, mn, x);
    const b = el('div', {class:'eb'}); p.append(h, b); document.body.append(p);
    h.addEventListener('dblclick', e => { if (!e.target.closest('button')) big.click(); });
    if (sim()?.makeDrag) sim().makeDrag(p, h);
    if (t.w && innerWidth > 640) p.style.width = `min(${t.w}px, calc(100vw - 16px))`; if (t.h && innerWidth > 640) p.style.height = `min(${t.h}px, calc(100vh - 80px))`;
    t.box = p; t.body = b; t.build(b, p);
    new ResizeObserver(() => fit(t)).observe(p);
    return p;
  }
  function fit(t) { if (t.box) t.box.classList.toggle('wide', t.box.getBoundingClientRect().width >= 720); if (t.fit) requestAnimationFrame(() => t.fit()); }
  function open(id, opt) {
    const t = T[id]; if (!t) return; if (!t.box) make(t);
    t.box.classList.add('on'); t.box.classList.remove('min'); if (t.onOpen) t.onOpen(opt || {}); fit(t);
    document.querySelectorAll(`[data-hbox="${id}"]`).forEach(b => b.setAttribute('aria-pressed', 'true'));
  }
  function close(id) { const t = T[id]; if (!t?.box) return; t.box.classList.remove('on', 'big'); t.box.querySelector('.hbig').textContent = '⤢'; if (t.onClose) t.onClose();
    document.querySelectorAll(`[data-hbox="${id}"]`).forEach(b => b.setAttribute('aria-pressed', 'false')); }
  const isOn = id => !!T[id]?.box && T[id].box.classList.contains('on') && !T[id].box.classList.contains('min');
  function add(t) { T[t.id] = t; addEntry(t); }

  // canvas helper: sized to its CSS box at the device pixel ratio
  function canvas(h) { const c = el('canvas', {}); c.style.height = h; const ctx = c.getContext('2d');
    const r = {c, ctx, W:0, H:0, size() { const b = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (b.width < 2) return false;
      if (Math.abs(b.width - r.W) > 0.5 || Math.abs(b.height - r.H) > 0.5) { r.W = b.width; r.H = b.height; c.width = Math.round(b.width * d); c.height = Math.round(b.height * d); }
      ctx.setTransform(c.width / r.W, 0, 0, c.height / r.H, 0, 0); return true; }};
    return r; }

  // ------------------------------------------------------------ entry points: More menu, case page row, Explore tab
  const ORDER = ['pvbox', 'echobox', 'linebox', 'cathbox'];
  function addEntry(t) {
    const mm = document.getElementById('pmmorep');
    if (mm && !mm.querySelector(`[data-hbox="${t.id}"]`)) {
      const b = el('button', {class:'btn', 'data-hbox':t.id, 'aria-pressed':'false', title:t.tip || t.title, on:{click:() => isOn(t.id) ? close(t.id) : open(t.id)}}, t.icon + ' ' + t.label);
      const heads = [...mm.querySelectorAll('.pmh')], disp = heads.find(h => /Display/.test(h.textContent));
      mm.insertBefore(b, disp || null);
    }
    caseRow(); exploreRow();
  }
  function rowFor(sc) {
    const r = el('div', {class:'hbrow'}, el('span', {class:'hl'}, 'See inside this patient:'));
    for (const id of ORDER) { const t = T[id]; if (!t) continue; if (t.fits && sc && !t.fits(sc)) continue;
      r.append(el('button', {type:'button', 'data-hbox':id, title:t.tip || t.title, on:{click:() => open(id, {fromCase:true})}}, t.icon + ' ' + t.label)); }
    return r;
  }
  function caseRow() {
    const b = document.getElementById('cbody'); if (!b || !b.firstChild) return;
    b.querySelector('.hbrow')?.remove();
    const sum = b.querySelector('p.sum'); if (!sum) return;
    const after = b.querySelector('.cimg') || sum; after.after(rowFor(sim()?.cur));
  }
  function exploreRow() {
    const p = document.getElementById('p-exp'); if (!p) return; p.querySelector(':scope > .hbrow')?.remove();
    const r = rowFor(null); r.querySelector('.hl').textContent = 'How the heart works as a pump:'; p.prepend(r);
  }
  const wait = setInterval(() => {
    if (!sim() || !document.getElementById('cbody')) return; clearInterval(wait);
    Object.values(T).forEach(addEntry);
    new MutationObserver(() => { const b = document.getElementById('cbody'); if (b && !b.querySelector('.hbrow')) caseRow(); }).observe(document.getElementById('cbody'), {childList:true});
    // redraw open boxes about 30 times a second
    let last = 0; const loopF = now => { requestAnimationFrame(loopF); if (now - last < 32) return; last = now;
      for (const t of Object.values(T)) if (isOn(t.id) && t.draw) { try { t.draw(now); } catch (err) { if (!t.err) { t.err = 1; console.warn(t.id, err); } } } };
    requestAnimationFrame(loopF);
  }, 300);

  window.__hbox = {add, open, close, isOn, el, canvas, model, phase, pv, loop, NORM, edpvrMake, sim};
})();
