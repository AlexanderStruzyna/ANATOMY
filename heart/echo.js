// 🔊 Echo: bedside ultrasound views of the heart on screen, beating in time with the 3D heart.
// Parasternal long axis, parasternal short axis (mid papillary), apical 4-chamber, subcostal 4-chamber and the IVC.
// Each view is drawn from the case's findings: chamber sizes, wall thickness, wall motion by coronary territory,
// pericardial fluid and tamponade collapse, RV pressure overload (D sign), valve disease, vegetations and devices.
// Colour Doppler adds the jets the case would have. Teaching drawing, not a real ultrasound image.
(function () {
  'use strict';
  const H = window.__hbox; if (!H) return;
  const {el} = H;
  let view = 'a4c', dop = false, labels = true, R0, off, octx, noise, info, probe, find, nums, vbtns = {}, lastSig = '';
  const VIEWS = {
    plax:{n:'Parasternal long axis', s:'PLAX', probe:'Left sternal edge, 3rd or 4th intercostal space, marker towards the right shoulder. Shows the RV outflow at the top, the septum, LV, mitral and aortic valves, left atrium and the descending aorta behind it.'},
    psax:{n:'Parasternal short axis (mid)', s:'PSAX', probe:'From PLAX, turn the probe 90° clockwise (marker to the left shoulder) and tilt to the papillary muscles. The LV is a doughnut; every coronary territory is in one picture. The D sign shows RV pressure or volume overload.'},
    a4c:{n:'Apical 4-chamber', s:'A4C', probe:'At the apex beat (5th space, anterior axillary line in many), marker to the patient\'s left (3 o\'clock). Apex at the top; LV and LA on the screen right, RV and RA on the left. Compare RV to LV size (RV normally under two thirds of the LV).'},
    sub:{n:'Subcostal 4-chamber', s:'Sub', probe:'Under the xiphoid, probe almost flat, aiming at the left shoulder, marker to the patient\'s left. The liver is the window. Best view in CPR pauses and for pericardial fluid.'},
    ivc:{n:'Subcostal IVC', s:'IVC', probe:'From the subcostal view, rotate the marker to the head (12 o\'clock). Measure the IVC 1 to 2 cm from the right atrium, watch it with breathing.'},
  };
  // ------------------------------------------------------------ build
  function build(b) {
    R0 = H.canvas('min(56vh,420px)'); R0.c.setAttribute('aria-label', 'Echo view');
    off = document.createElement('canvas'); octx = off.getContext('2d');
    noise = mkNoise();
    const vr = el('div', {class:'hrow', role:'group', 'aria-label':'Echo views'});
    for (const [k, v] of Object.entries(VIEWS)) { const bt = el('button', {class:'hb', 'aria-pressed':String(k === view), title:v.n, on:{click:() => setView(k)}}, v.s, el('span', {class:'hlong'}, ' · ' + v.n.replace(/ \(mid\)/, ''))); vbtns[k] = bt; vr.append(bt); }
    const db = el('button', {class:'hb', 'aria-pressed':'false', title:'Color Doppler: red towards the probe, blue away, mosaic = turbulent (leaks and narrow valves)', on:{click:() => { dop = !dop; db.setAttribute('aria-pressed', dop); }}}, '🌈 Color Doppler');
    const lb = el('button', {class:'hb', 'aria-pressed':'true', on:{click:() => { labels = !labels; lb.setAttribute('aria-pressed', labels); }}}, 'Labels');
    b.append(vr, R0.c, el('div', {class:'hrow'}, db, lb), probe = el('div', {class:'hnote'}), el('h4', {}, 'What this patient\'s echo shows'), find = el('ul', {}), nums = el('div', {class:'hgrid'}),
      el('h4', {}, 'Bedside echo basics'), el('ul', {},
        el('li', {}, 'Fluid around the heart is black (anechoic). Tamponade signs: right atrial collapse in systole, RV collapse in early diastole, a plethoric IVC that does not change with breathing.'),
        el('li', {}, 'RV strain (massive PE, RV infarct, pulmonary hypertension): RV as big as or bigger than the LV in A4C, a flattened septum (D-shaped LV) in PSAX, McConnell\'s sign in PE (RV free wall stops, the apex still moves).'),
        el('li', {}, 'LV function: eyeball the walls thickening and moving in. A wall that stops in one coronary territory suggests ischemia; all walls weak suggests cardiomyopathy, sepsis or drugs.'),
        el('li', {}, 'IVC: under 2.1 cm and collapsing over 50% with a sniff suggests RA pressure about 3; over 2.1 cm and collapsing under 50% suggests about 15 (ASE).'),
        el('li', {}, 'In cardiac arrest, keep pauses under 10 seconds: record a clip and review it while compressions restart.')),
      el('p', {class:'hsm'}, 'Teaching drawing built from the case, not a real scan. Screen orientation follows the usual adult cardiology convention.'));
    setView(view);
  }
  function setView(k) { view = k; for (const [kk, b] of Object.entries(vbtns)) b.setAttribute('aria-pressed', String(kk === k)); probe.innerHTML = `<b>${VIEWS[k].n}.</b> ${VIEWS[k].probe}`; lastSig = ''; }
  function mkNoise() {
    const c = document.createElement('canvas'); c.width = 384; c.height = 384; const g = c.getContext('2d');
    const s = document.createElement('canvas'); s.width = 128; s.height = 192; const sg = s.getContext('2d'), im = sg.createImageData(128, 192);
    for (let i = 0; i < im.data.length; i += 4) { const r = Math.random(), v = 90 + 165 * Math.pow(r, 0.7); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    sg.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, 384, 384); return c;
  }
  // ------------------------------------------------------------ case findings
  function F() {
    const m = H.model(); if (!m) return null;
    const S = H.sim(), st = S.st, vis = st.vis || {}, mods = st.mods || {}, v = S.vit || st.vit, id = S.cur?.id || '', dev = st.dev || [];
    const dil = vis.dil || [0, 0, 0, 0], kin = vis.kin || {};
    const f = {m, id, v, vis, mods, dev,
      ra:dil[0] || 0, rv:dil[1] || 0, la:dil[2] || 0, lv:dil[3] || 0,
      eff:Math.min(0.16, (vis.eff || 0) / 16 * 1.2), col:vis.col || 0, rvd:vis.rvd || 0, thick:vis.sept || 0,
      kin:{lad:kin.lad ?? 1, lcx:kin.lcx ?? 1, rca:kin.rca ?? 1}, sten:vis.sten || 0, areg:vis.areg || 0, mst:vis.mst || 0, mvp:vis.mvp || id === 'mvp',
      mr:m.kind === 'mr', flail:id === 'mrpap', tr:!!mods.tr || /pah|pe$|endocarditis/.test(id), vsd:dev.includes('vsd') && vis.vsd !== 0, asd:dev.includes('asd'),
      vegT:dev.includes('veg') || id === 'endocarditis', vegA:!!vis.vegao, tako:id === 'takotsubo', aneur:id === 'lvaneur', mccon:id === 'pe',
      hcm:id === 'hcm', amyl:id === 'amyloid', diss:id === 'dissection', lead:dev.some(d => ['ppm', 'icd', 'pacer'].includes(d)) || /pace/.test(st.rhythm || ''), lvad:dev.includes('lvad'), cpb:dev.includes('cpb'), ecmo:dev.includes('ecmo'), impella:dev.includes('impella'),
      quiver:(st.rhythm === 'vf' || mods.pulseless === 'vf'), still:['asys'].includes(st.rhythm), pea:st.rhythm === 'pea' || !!mods.pulseless, ef:m.ef, arrest:m.arrest,
      cvp:+v.cvp || 6, pas:+v.pas || 24, rr:+v.rr || 14, hypov:/hypovol|anaphylaxis|septic/.test(id)};
    if (f.hcm) f.thick = Math.max(f.thick, 0.6); if (f.amyl) f.thick = Math.max(f.thick, 0.45);
    // global weakness when the EF is low but no single territory is named
    f.glob = Math.max(0.15, Math.min(1.15, (m.ef || 0.6) / 0.6));
    if (f.arrest) f.glob = 0;
    return f;
  }
  // ------------------------------------------------------------ motion
  function motion() {
    const e = H.sim().eng, t = e.t, mc = e.mech ? e.mech(t) : {A:0, V:0, open:0}, ph = H.phase(t);
    const sys = ph.ph === 'ivc' || ph.ph === 'ej', early = ph.ph === 'fill' && ph.f < 0.45, late = ph.ph === 'fill' && ph.f > 0.7;
    return {t, A:mc.A || 0, V:mc.V || 0, open:mc.open || 0, ph:ph.ph, pf:ph.f, sys, early, late, avOpen:ph.ph === 'ej', mvOpen:ph.ph === 'fill', resp:Math.sin(2 * Math.PI * t * (H.sim().eng.vit.rr || 14) / 60)};
  }
  // ------------------------------------------------------------ drawing helpers (units: fraction of sector depth)
  let G, S0, U;   // ctx, scale, origin
  const P = (u, w) => [U[0] + u * S0, U[1] + w * S0];
  function ell(cx, cy, rx, ry, rot, fill, stroke, lw) { const [x, y] = P(cx, cy); G.beginPath(); G.ellipse(x, y, Math.max(0.5, rx * S0), Math.max(0.5, ry * S0), rot || 0, 0, Math.PI * 2);
    if (fill) { G.fillStyle = fill; G.fill(); } if (stroke) { G.strokeStyle = stroke; G.lineWidth = (lw || 0.01) * S0; G.stroke(); } }
  function poly(pts, fill, stroke, lw) { G.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p[0], p[1]); i ? G.lineTo(x, y) : G.moveTo(x, y); }); G.closePath(); if (fill) { G.fillStyle = fill; G.fill(); } if (stroke) { G.strokeStyle = stroke; G.lineWidth = (lw || 0.008) * S0; G.stroke(); } }
  function line(a, b, col, lw) { const [x1, y1] = P(a[0], a[1]), [x2, y2] = P(b[0], b[1]); G.strokeStyle = col; G.lineWidth = lw * S0; G.lineCap = 'round'; G.beginPath(); G.moveTo(x1, y1); G.lineTo(x2, y2); G.stroke(); }
  function curve(pts, col, lw) { G.strokeStyle = col; G.lineWidth = lw * S0; G.lineCap = 'round'; G.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p[0], p[1]); i ? G.lineTo(x, y) : G.moveTo(x, y); }); G.stroke(); }
  const MY = '#b4b4b4', MYB = '#e6e6e6', BL = '#060606', TS = '#5a5a5a', PER = '#f4f4f4', LIV = '#8a8a8a';
  // the LV as a ring of points: each point squeezes in by its territory's motion. fnSeg(theta) -> territory name or 'apex' etc.
  function lvRing(cx, cy, rx, ry, rot, n, segOf, f, M, opt) {
    const inner = [], outer = [], gap = opt.gap; const wall0 = 0.034 * (1 + 0.9 * f.thick) * (f.lv > 0.25 ? 0.8 : 1);
    for (let i = 0; i <= n; i++) {
      const th = -Math.PI + 2 * Math.PI * i / n; const seg = segOf(th);
      let k = seg === 'apex' ? Math.min(f.kin.lad, f.glob) : seg ? Math.min(f.kin[seg] ?? 1, 1) * f.glob : f.glob;
      if (f.tako && seg === 'apex') k = -0.25; if (f.aneur && seg === 'apex') k = -0.35;
      if (f.mccon && opt.rvFree) k = 0.1;
      const sq = M.V * 0.24 * k, r = 1 - sq;
      let x = Math.cos(th) * rx * r, y = Math.sin(th) * ry * (1 - M.V * 0.09 * Math.max(0, k));
      if (f.tako && seg === 'apex') { x *= 1.18; y *= 1.08; }
      if (opt.flat && opt.flat(th)) { const fx = -rx * (1 - 0.5 * f.rvd); if (x < fx) x = fx + (x - fx) * 0.15; }
      const c = Math.cos(rot), s = Math.sin(rot), X = cx + x * c - y * s, Y = cy + x * s + y * c;
      const thk = wall0 * (1 + 0.55 * M.V * Math.max(0, k)) * (opt.sept && opt.sept(th) ? 1 + 0.7 * f.thick : 1);
      const nx = Math.cos(th) * ry, ny = Math.sin(th) * rx, nl = Math.hypot(nx, ny) || 1, NX = (nx * c - ny * s) / nl, NY = (nx * s + ny * c) / nl;
      inner.push([X, Y, th]); outer.push([X + NX * thk, Y + NY * thk, th]);
    }
    return {inner, outer, gap};
  }
  function drawRing(rg, myoCol) {
    // myocardium: outer ring minus the valve gap, then the cavity
    const keep = p => !(rg.gap && rg.gap(p[2]));
    G.fillStyle = myoCol; G.beginPath(); let started = false;
    for (let i = 0; i < rg.outer.length - 1; i++) { const a = rg.outer[i], b = rg.outer[i + 1], ai = rg.inner[i], bi = rg.inner[i + 1]; if (!keep(a) || !keep(b)) continue;
      const q = [a, b, bi, ai].map(p => P(p[0], p[1])); G.moveTo(q[0][0], q[0][1]); q.slice(1).forEach(p => G.lineTo(p[0], p[1])); G.closePath(); started = true; }
    if (started) { G.fill(); G.strokeStyle = myoCol; G.lineWidth = 1; G.stroke(); }
    poly(rg.inner.map(p => [p[0], p[1]]), BL);
    // bright endocardium line
    G.strokeStyle = 'rgba(255,255,255,.35)'; G.lineWidth = 0.004 * S0; G.beginPath(); let on = false;
    rg.inner.forEach(p => { const [x, y] = P(p[0], p[1]); if (!keep(p)) { on = false; return; } on ? G.lineTo(x, y) : G.moveTo(x, y); on = true; }); G.stroke();
  }
  function leaflet(base, len, ang, col, lw) { const tip = [base[0] + Math.cos(ang) * len, base[1] + Math.sin(ang) * len]; line(base, tip, col, lw); return tip; }
  // ------------------------------------------------------------ colour Doppler blobs
  const DOP = [];   // filled per frame, drawn after the speckle
  function jet(a, b, w, kind) { DOP.push({a, b, w, kind}); }
  function drawDop(ctx) {
    for (const j of DOP) { const [x1, y1] = P(j.a[0], j.a[1]), [x2, y2] = P(j.b[0], j.b[1]); const len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save(); ctx.translate(x1, y1); ctx.rotate(ang); const w = j.w * S0;
      const gr = ctx.createLinearGradient(0, 0, len, 0);
      if (j.kind === 'mosaic') { gr.addColorStop(0, 'rgba(255,255,120,.95)'); gr.addColorStop(0.35, 'rgba(80,255,170,.85)'); gr.addColorStop(0.7, 'rgba(70,140,255,.75)'); gr.addColorStop(1, 'rgba(255,90,60,.2)'); }
      else if (j.kind === 'red') { gr.addColorStop(0, 'rgba(255,190,80,.85)'); gr.addColorStop(1, 'rgba(210,30,30,.15)'); }
      else { gr.addColorStop(0, 'rgba(120,220,255,.85)'); gr.addColorStop(1, 'rgba(20,60,230,.15)'); }
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -w * 0.25); ctx.quadraticCurveTo(len * 0.55, -w * 1.1, len, 0); ctx.quadraticCurveTo(len * 0.55, w * 1.1, 0, w * 0.25); ctx.closePath(); ctx.fill();
      if (j.kind === 'mosaic') { ctx.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { ctx.fillStyle = ['#ff0', '#0f8', '#08f', '#f60', '#fff'][i % 5]; ctx.globalAlpha = 0.35; ctx.fillRect(Math.random() * len, (Math.random() - 0.5) * w * 1.4, 4, 3); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      ctx.restore(); }
  }
  const LBL = [];
  const lab = (t, u, w) => LBL.push([t, u, w]);
  // ------------------------------------------------------------ the views
  // apical 4-chamber, also used (turned on its side) for the subcostal view
  function a4c(f, M) {
    const sR = 1 + 0.75 * f.rv, sL = 1 + 0.6 * f.lv;
    // pericardium and fluid
    const pc = [0.04, 0.42], pr = [0.42 + 0.06 * f.rv + 0.04 * f.lv + f.eff, 0.29 + f.eff * 0.7];
    ell(pc[0], pc[1], pr[0] + 0.012, pr[1] + 0.012, 0, null, PER, 0.016);
    if (f.eff > 0.004) ell(pc[0], pc[1], pr[0] - 0.004, pr[1] - 0.004, 0, BL);
    ell(pc[0], pc[1], pr[0] - f.eff - 0.006, pr[1] - f.eff * 0.7 - 0.006, 0, TS);
    // atria (bottom)
    const aSq = 1 - 0.12 * M.A + 0.06 * M.V;
    const raCol = f.col && (M.sys || M.late) ? 0.45 * f.col : 0;
    const la = [0.28, 0.765, 0.13 * (1 + 0.7 * f.la) * aSq, 0.11 * (1 + 0.5 * f.la) * aSq], ra = [-0.2, 0.765, 0.12 * (1 + 0.7 * f.ra) * aSq, 0.11 * (1 + 0.5 * f.ra) * aSq];
    ell(la[0], la[1], la[2] + 0.018, la[3] + 0.018, 0.1, MY); ell(ra[0], ra[1], ra[2] + 0.018, ra[3] + 0.018, -0.1, MY);
    ell(la[0], la[1], la[2], la[3], 0.1, BL); ell(ra[0] + raCol * 0.05, ra[1], ra[2] * (1 - raCol), ra[3], -0.1, BL);
    if (!f.asd) line([0.04, 0.67], [0.04, 0.86], MY, 0.022);
    // RV (screen left)
    const rvCol = f.col && M.early ? 0.55 * f.col : 0, rvK = f.mccon ? 0.1 : f.rvd > 0.15 ? 0.35 : 1, rvRot = 0.3;
    const rvc = [-0.15 - 0.035 * f.rv, 0.45], rvx = 0.105 * sR * (1 - M.V * 0.2 * rvK) * (1 - rvCol), rvy = 0.2 * (1 + 0.35 * f.rv) * (1 - M.V * 0.06);
    ell(rvc[0], rvc[1], rvx + 0.026, rvy + 0.02, rvRot, MY); ell(rvc[0], rvc[1], rvx, rvy, rvRot, BL);
    if (f.mccon) ell(-0.1, 0.3, 0.045 * (1 - M.V * 0.4), 0.05, rvRot, BL);
    // LV (screen right): septum (left) inferoseptal RCA at the base and LAD higher, apex LAD, lateral wall LCx
    const lvRot = -0.25;
    const segOf = th => th > 1.0 && th < 2.4 ? null : (th >= 2.4 || th < -2.3) ? 'rca' : th < -0.95 ? 'apex' : 'lcx';
    const lvR = lvRing(0.19 + 0.02 * f.lv, 0.41, 0.145 * sL, 0.24 * (1 + 0.25 * f.lv), lvRot, 64, segOf, f, M, {gap:th => th > 1.1 && th < 2.1, sept:th => th > 2.2 || th < -2.3});
    drawRing(lvR, f.amyl ? '#d6d6d6' : MY);
    if (f.rvd > 0.15) curve([[-0.02, 0.2], [0.03 + 0.03 * f.rvd, 0.42], [0.02, 0.62]], MY, 0.03);
    // valve rings: mitral from the edges of the LV opening, tricuspid from the bottom of the RV (slightly nearer the apex)
    const near = th => lvR.inner.reduce((b, p) => Math.abs(p[2] - th) < Math.abs(b[2] - th) ? p : b);
    const mA = near(2.1), mP = near(1.1);
    const ep = (c, rx, ry, rot, a) => { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [c[0] + x * Math.cos(rot) - y * Math.sin(rot), c[1] + x * Math.sin(rot) + y * Math.cos(rot)]; };
    const tS = ep(rvc, rvx, rvy, rvRot, Math.PI / 2 - 0.55), tL = ep(rvc, rvx, rvy, rvRot, Math.PI / 2 + 0.65);
    const mvOpen = M.mvOpen && !f.arrest, tvOpen = mvOpen;
    const up = -Math.PI / 2 + lvRot * 0.6;   // towards the apex
    const toward = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
    const mc = f.mst ? MYB : '#d8d8d8', mw = f.mst ? 0.017 : 0.009, L1 = 0.11, L2 = 0.08;
    let a1 = mvOpen ? (f.mst ? toward(mA, mP) - 0.9 : up + 0.12) : toward(mA, mP) + 0.25, a2 = mvOpen ? (f.mst ? toward(mP, mA) + 0.9 : up - 0.12) : toward(mP, mA) - 0.25;
    if (f.mvp && M.sys) { a1 = toward(mA, mP) + 0.9; a2 = toward(mP, mA) - 0.9; }
    leaflet(mA, L1, a1, mc, mw); leaflet(mP, L2, a2, mc, mw);
    if (f.flail && M.sys) leaflet(mP, L1, Math.PI / 2, MYB, 0.01);
    leaflet(tS, 0.08, tvOpen ? up + 0.3 : toward(tS, tL) + 0.25, '#d0d0d0', 0.008); leaflet(tL, 0.1, tvOpen ? up + 0.1 : toward(tL, tS) - 0.25, '#d0d0d0', 0.008);
    if (f.vegT) { const w = Math.sin(M.t * 18) * 0.02; ell((tS[0] + tL[0]) / 2 + w, (tS[1] + tL[1]) / 2 + (tvOpen ? -0.05 : 0.03), 0.03, 0.022, 0, '#f2f2f2'); }
    if (f.lead) curve([[-0.3, 0.95], [-0.24, 0.72], [-0.17, 0.45], [-0.1, 0.27]], '#ffffff', 0.008);
    if (f.lvad) line([0.07, 0.14], [0.13, 0.3], '#ffffff', 0.02);
    lab('RV', rvc[0], rvc[1]); lab('LV', 0.2, 0.4); lab('RA', ra[0], ra[1]); lab('LA', la[0], la[1]);
    if (f.eff > 0.01) lab('fluid', pc[0] + pr[0] - f.eff / 2, pc[1] - 0.12);
    const mvm = [(mA[0] + mP[0]) / 2, (mA[1] + mP[1]) / 2], tvm = [(tS[0] + tL[0]) / 2, (tS[1] + tL[1]) / 2];
    if (dop && !f.arrest) {
      if (mvOpen) jet(mvm, [mvm[0] - 0.04, mvm[1] - 0.22], 0.07, f.mst ? 'mosaic' : 'red');
      if (tvOpen) jet(tvm, [tvm[0] + 0.03, tvm[1] - 0.18], 0.06, 'red');
      if (M.sys && (f.mr || f.mvp)) jet(mvm, [la[0] + (f.mvp ? 0.05 : 0), la[1] + 0.07], f.mr ? 0.1 : 0.06, 'mosaic');
      if (M.sys && f.tr) jet(tvm, [ra[0] - 0.04, ra[1] + 0.07], 0.09, 'mosaic');
      if (M.sys && f.vsd) jet([0.04, 0.38], [-0.1, 0.36], 0.05, 'mosaic');
      if (f.asd) jet([0.14, 0.8], [-0.06, 0.79], 0.05, 'red');
    }
  }
  function plax(f, M) {
    // anterior RV (top), septum, LV cavity, posterior wall, pericardium, descending aorta; aortic root and LA on the right
    const lvH = 0.13 * (1 + 0.6 * f.lv) * (1 - M.V * 0.28 * f.glob * Math.min(f.kin.lad, f.kin.lcx, 1));
    const sep = 0.032 * (1 + 1.6 * f.thick) * (1 + 0.45 * M.V * Math.min(1, f.kin.lad * f.glob)), pw = 0.03 * (1 + 1.1 * f.thick) * (1 + 0.45 * M.V * Math.min(1, f.kin.lcx * f.glob));
    const rvH = 0.07 * (1 + 0.9 * f.rv) * (1 - (f.col && M.early ? 0.6 * f.col : 0));
    const yS = 0.26 + 0.02 * f.rv, yC = yS + sep / 2 + 0.012 + lvH, yP = yC + lvH;   // septum centre, LV centre, posterior endocardium
    // chest wall soft tissue (top band) and RV
    poly([[-0.6, 0.05], [0.6, 0.05], [0.6, yS - sep / 2 - rvH - 0.03], [-0.6, yS - sep / 2 - rvH - 0.03]], '#6c6c6c');
    poly([[-0.62, yS - sep / 2 - rvH - 0.03], [0.4, yS - sep / 2 - rvH - 0.025], [0.42, yS - sep / 2 - rvH], [-0.62, yS - sep / 2 - rvH]], MY);
    poly([[-0.62, yS - sep / 2 - rvH], [0.38, yS - sep / 2 - rvH], [0.38, yS - sep / 2], [-0.62, yS - sep / 2]], BL);
    // septum
    poly([[-0.62, yS - sep / 2], [0.12, yS - sep / 2], [0.16, yS + sep / 2], [-0.62, yS + sep / 2]], MY);
    // LV cavity (apex off the left of the screen) and posterior wall
    const top = yS + sep / 2, bot = yP;
    poly([[-0.62, top], [0.16, top], [0.2, top + 0.02], [0.2, bot - 0.02], [0.08, bot], [-0.62, bot]], BL);
    poly([[-0.62, bot], [0.08, bot], [0.16, bot + 0.02], [0.18, bot + pw + 0.02], [-0.62, bot + pw]], MY);
    // fluid behind the posterior wall (pericardial) in front of the descending aorta
    const pyy = bot + pw + 0.012 + f.eff;
    if (f.eff > 0.004) poly([[-0.62, bot + pw], [0.3, bot + pw + 0.02], [0.3, pyy + 0.02], [-0.62, pyy]], BL);
    curve([[-0.62, pyy], [0.0, pyy + 0.005], [0.3, pyy + 0.02], [0.5, pyy + 0.06]], PER, 0.016);
    ell(0.22, pyy + 0.07, 0.045, 0.04, 0, BL, MY, 0.008); lab('desc Ao', 0.22, pyy + 0.13);
    // aortic root and aortic valve (right top), LA below it
    const ar = 0.085 * (f.diss ? 1.5 : 1) * (1 + 0.15 * f.areg);
    poly([[0.16, top - 0.005], [0.6, top - 0.02], [0.6, top + 2 * ar], [0.2, top + 2 * ar]], BL);
    curve([[0.16, top - 0.01], [0.6, top - 0.025]], MY, 0.02); curve([[0.2, top + 2 * ar + 0.01], [0.6, top + 2 * ar]], MY, 0.02);
    if (f.diss) curve([[0.24, top + ar * 0.6 + Math.sin(M.t * 9) * 0.015], [0.4, top + ar * 0.8], [0.6, top + ar * 0.6]], '#f0f0f0', 0.007);
    const avOpen = M.avOpen && !f.arrest, aOp = f.sten ? 0.3 * (1 - f.sten * 0.8) : 1, ac = f.sten ? MYB : '#d6d6d6', aw = f.sten ? 0.02 : 0.008;
    const avx = 0.25;
    leaflet([avx, top + 0.005], ar * 0.95, avOpen ? -0.2 * aOp + 0.25 : 1.25, ac, aw); leaflet([avx, top + 2 * ar], ar * 0.95, avOpen ? 0.2 * aOp - 0.25 : -1.25, ac, aw);
    if (f.vegA) ell(avx + 0.06 + Math.sin(M.t * 17) * 0.015, top + ar, 0.025, 0.018, 0, '#f2f2f2');
    if (f.impella) line([-0.1, top + 0.08], [0.5, top + ar], '#fff', 0.012);
    const laTop = top + 2 * ar + 0.025, laR = 0.1 * (1 + 0.8 * f.la) * (1 - 0.1 * M.A + 0.06 * M.V);
    ell(0.38, laTop + laR, 0.17 * (1 + 0.5 * f.la), laR, 0, MY); ell(0.38, laTop + laR, 0.15 * (1 + 0.5 * f.la), laR - 0.015, 0, BL);
    // mitral valve between LV and LA
    const mvOpen = M.mvOpen && !f.arrest;
    let am = mvOpen ? 2.2 : 1.35, pm = mvOpen ? -2.25 : -1.4;
    if (f.mst) { am = mvOpen ? 1.75 : 1.35; pm = mvOpen ? -1.9 : -1.45; }
    if (f.hcm && M.sys) am = 2.6;      // systolic anterior motion of the anterior leaflet towards the septum
    if (f.mvp && M.sys) { am = 0.8; pm = -0.9; }
    leaflet([0.2, top + 2 * ar + 0.01], 0.1, -am, f.mst ? MYB : '#d6d6d6', f.mst ? 0.016 : 0.008);
    leaflet([0.16, bot + 0.01], 0.08, -Math.PI - pm, f.mst ? MYB : '#d6d6d6', f.mst ? 0.016 : 0.008);
    lab('RV', -0.3, yS - sep / 2 - rvH / 2); lab('LV', -0.3, (top + bot) / 2); lab('Ao', 0.45, top + ar); lab('LA', 0.4, laTop + laR);
    if (f.eff > 0.01) lab('fluid', -0.35, bot + pw + f.eff / 2 + 0.01);
    if (dop && !f.arrest) {
      if (M.sys) jet([0.0, (top + bot) / 2], [0.3, top + ar], 0.05, f.sten || f.hcm ? 'mosaic' : 'blue');
      if (!M.sys && f.areg) jet([0.22, top + ar], [-0.05, top + 0.04], 0.07, 'mosaic');
      if (M.sys && (f.mr || f.mvp)) jet([0.18, bot - 0.02], [0.4, laTop + laR * 1.4], 0.08, 'mosaic');
      if (mvOpen) jet([0.2, laTop], [0.0, (top + bot) / 2 + 0.02], 0.05, f.mst ? 'mosaic' : 'red');
    }
  }
  function psax(f, M) {
    const sL = 1 + 0.55 * f.lv, cx = 0.06, cy = 0.56, r = 0.14 * sL;
    // pericardium and fluid
    const pr = r + 0.09 + f.eff;
    if (f.eff > 0.004) ell(cx - 0.05, cy - 0.02, pr + 0.06, pr, 0, BL);
    ell(cx - 0.05, cy - 0.02, pr + 0.07, pr + 0.012, 0, null, PER, 0.016);
    // RV crescent (top left)
    const rvCol = f.col && M.early ? 0.55 * f.col : 0;
    const rs = 1 + 0.8 * f.rv;
    ell(cx - 0.17 - 0.04 * f.rv, cy - 0.12, 0.2 * rs + 0.02, 0.12 * rs * (1 - rvCol) + 0.02, -0.45, MY);
    ell(cx - 0.17 - 0.04 * f.rv, cy - 0.12, 0.2 * rs, 0.12 * rs * (1 - rvCol) * (1 - 0.15 * M.V), -0.45, BL);
    // LV ring: segments (screen: up = anterior, left = septum, right = lateral)
    const seg = th => { const d = th * 180 / Math.PI; if (d >= -120 && d < -60) return 'lad'; if (d >= -180 && d < -120) return 'lad'; if (d >= 120 || d < -180) return 'rca'; if (d >= 60 && d < 120) return 'rca'; if (d >= 0 && d < 60) return 'lcx'; return 'lcx'; };
    const lvR = lvRing(cx, cy, r, r, 0, 72, seg, f, M, {sept:th => Math.abs(th) > 2.1, flat:f.rvd > 0.1 ? th => Math.abs(th) > 1.9 : null});
    drawRing(lvR, f.amyl ? '#d6d6d6' : MY);
    // papillary muscles
    ell(cx + r * 0.55 * (1 - 0.2 * M.V), cy - r * 0.15, 0.03, 0.035, 0, MY); ell(cx - r * 0.1, cy + r * 0.58 * (1 - 0.2 * M.V), 0.03, 0.035, 0, MY);
    lab('RV', cx - 0.22, cy - 0.15); lab('LV', cx, cy); if (f.rvd > 0.1) lab('D-shaped LV', cx, cy + r + 0.07);
    if (f.eff > 0.01) lab('fluid', cx + pr * 0.6, cy + pr * 0.75);
    if (dop && !f.arrest && M.sys && f.vsd) jet([cx - r * 0.8, cy - 0.02], [cx - r * 1.5, cy - 0.08], 0.05, 'mosaic');
    // territory key
    if (labels) { lab('LAD', cx, cy - r - 0.05); lab('RCA', cx - 0.02, cy + r + (f.rvd > 0.1 ? 0.02 : 0.05)); lab('LCx', cx + r + 0.07, cy); }
  }
  function sub(f, M) {
    // liver window on top, then the heart turned on its side: RV nearest the probe, apex to the right, atria to the left
    poly([[-0.7, 0.03], [0.7, 0.03], [0.7, 0.22], [0.2, 0.27], [-0.7, 0.25]], LIV);
    const piv = [0.03, 0.58], c0 = [0.04, 0.55], th = 1.3, sc = 0.82;
    G.save(); const [px, py] = P(piv[0], piv[1]), [cx, cy] = P(c0[0], c0[1]); G.translate(px, py); G.rotate(th); G.scale(sc, sc); G.translate(-cx, -cy);
    a4c(f, M); G.restore();
    const map = ([t, u, w]) => { const x = (u - c0[0]) * sc, y = (w - c0[1]) * sc; return [t, piv[0] + x * Math.cos(th) - y * Math.sin(th), piv[1] + x * Math.sin(th) + y * Math.cos(th)]; };
    const L = LBL.splice(0).map(map); LBL.push(...L); lab('liver', -0.3, 0.13);
  }
  function ivc(f, M) {
    poly([[-0.75, 0.03], [0.75, 0.03], [0.75, 0.95], [-0.75, 0.95]], LIV);
    const d = f.cvp <= 3 ? 1.3 : f.cvp <= 8 ? 1.8 : f.cvp <= 15 ? 2.2 : 2.6;
    const col = f.cvp <= 3 ? 0.65 : f.cvp <= 8 ? 0.45 : f.cvp <= 15 ? 0.15 : 0.04;
    const insp = Math.max(0, M.resp);                       // spontaneous breathing: the IVC narrows on inspiration
    const dNow = d * (1 - col * insp), w = dNow / 16;
    poly([[-0.62, 0.45 - w / 2], [0.38, 0.45 - w / 2 - 0.01], [0.38, 0.45 + w / 2 + 0.01], [-0.62, 0.45 + w / 2]], BL);
    ell(0.5, 0.43, 0.14 * (1 + 0.6 * f.ra), 0.12, 0, MY); ell(0.5, 0.43, 0.12 * (1 + 0.6 * f.ra), 0.1, 0, BL);
    poly([[-0.05, 0.45 - w / 2], [0.05, 0.45 - w / 2], [-0.12, 0.2], [-0.2, 0.2]], BL);   // hepatic vein joining
    line([-0.25, 0.45 - w / 2 - 0.004], [-0.25, 0.45 + w / 2 + 0.004], '#ffde59', 0.005);
    lab('IVC', -0.45, 0.45 - w / 2 - 0.05); lab('RA', 0.5, 0.43); lab('hepatic vein', -0.12, 0.17); lab('liver', -0.45, 0.75);
    return {d, col, dNow};
  }
  // ------------------------------------------------------------ frame
  let ivcInfo = null;
  let fitW = 0;
  function draw() {
    const f = F(); if (!f || !R0.size()) return;
    const W = R0.W, Hh = R0.H; if (off.width !== R0.c.width || off.height !== R0.c.height) { off.width = R0.c.width; off.height = R0.c.height; }
    const d = R0.c.width / W; G = octx; G.setTransform(d, 0, 0, d, 0, 0);
    const half = 0.72, Rw = (W - 10) / (2 * Math.sin(half));
    // a narrow box (phone) would leave an empty band under the sector: fit the canvas height to the sector
    if (fitW !== Math.round(W)) { fitW = Math.round(W); R0.c.style.height = `min(56vh, 420px, ${Math.round(Rw + 34)}px)`; }
    const R = Math.min(Hh - 22, Rw); S0 = R; U = [W / 2, 8];
    G.fillStyle = '#000'; G.fillRect(0, 0, W, Hh);
    // tissue background then the structures
    G.fillStyle = TS; G.fillRect(0, 0, W, Hh);
    let M = motion(); DOP.length = 0; LBL.length = 0;
    if (f.arrest) M = Object.assign({}, M, {V:f.quiver ? 0.06 * Math.abs(Math.sin(M.t * 31)) : 0, A:0, mvOpen:false, avOpen:false});
    ivcInfo = null;
    if (view === 'a4c') a4c(f, M); else if (view === 'plax') plax(f, M); else if (view === 'psax') psax(f, M); else if (view === 'sub') sub(f, M); else ivcInfo = ivc(f, M);
    // speckle
    G.globalCompositeOperation = 'multiply'; const ox = (M.t * 37 % 1) * 6, oy = (M.t * 53 % 1) * 6;
    for (let y = -oy; y < Hh; y += 384) for (let x = -ox; x < W; x += 384) G.drawImage(noise, x, y);
    G.globalCompositeOperation = 'source-over';
    // main canvas: sector mask with depth fall-off
    const ctx = R0.ctx; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh);
    ctx.save(); ctx.beginPath(); ctx.moveTo(U[0], U[1]); ctx.arc(U[0], U[1], R, Math.PI / 2 + half, Math.PI / 2 - half, true); ctx.closePath(); ctx.clip();
    ctx.filter = 'blur(0.6px)'; ctx.drawImage(off, 0, 0, W, Hh); ctx.filter = 'none';
    const gr = ctx.createRadialGradient(U[0], U[1], R * 0.1, U[0], U[1], R); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.75, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, Hh);
    if (dop) drawDop(ctx);
    ctx.restore();
    // overlay text: view name, depth marks, labels, ECG strip
    ctx.fillStyle = '#d7e4ea'; ctx.font = '600 12px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(VIEWS[view].s, 8, 6);
    ctx.fillStyle = '#5fd0e6'; ctx.beginPath(); ctx.arc(U[0] + R * Math.sin(half) * 0.18 + 10, 12, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#9db6c0'; ctx.font = '10px system-ui,sans-serif'; ctx.textAlign = 'right';
    for (let cm = 4; cm <= 16; cm += 4) ctx.fillText(cm + '', W - 6, U[1] + R * cm / 16 - 6);
    if (labels) { ctx.font = '600 12px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [t, u, w] of LBL) { const [x, y] = P(u, w); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(t, x, y); ctx.fillStyle = '#ffe28a'; ctx.fillText(t, x, y); } }
    if (ivcInfo) { ctx.fillStyle = '#ffde59'; ctx.font = '600 12px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(`IVC ${ivcInfo.dNow.toFixed(1)} cm now · max ${ivcInfo.d.toFixed(1)} cm · collapses ${Math.round(ivcInfo.col * 100)}% with a sniff`, 8, Hh - 24); }
    // ECG strip along the bottom
    const e = H.sim().eng; ctx.strokeStyle = '#4cff7a'; ctx.lineWidth = 1.3; ctx.beginPath(); const span = 3, n = 160;
    for (let i = 0; i <= n; i++) { const t = e.t - span + span * i / n, y = Hh - 11 - e.ecg(t, 'II') * 7, x = 8 + (W - 16) * i / n; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    if (f.arrest) { ctx.fillStyle = '#ffb35c'; ctx.font = '700 13px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(f.quiver ? 'Fine quivering, no squeeze (VF)' : f.still ? 'No movement (cardiac standstill)' : 'No effective contraction', W / 2, 24); }
    const sig = [f.id, view, (f.ef * 100) | 0, f.cvp, f.eff.toFixed(3)].join('|');
    if (sig !== lastSig) { lastSig = sig; findings(f); }
  }
  // What the echo shows in cases whose key finding is not one of the drawn features. Shown first in the list.
  const NOTDRAWN = ' (described here; the moving picture shows the chambers and valves only)';
  const OWN = {
    constrict:'Septal bounce: the septum jerks toward the LV on breathing in. Mitral inflow varies over 25% with breathing, the pericardium is thick and bright, and the annulus moves briskly (e′ preserved).',
    myxoma:'A mobile, stalked mass in the left atrium fixed to the atrial septum. It drops into the mitral valve in diastole and blocks filling' + NOTDRAWN + '.',
    lvthrombus:'A rounded mass stuck to the akinetic apex: mural thrombus. Contrast echo shows it best' + NOTDRAWN + '.',
    lvaneur:'Look in the aneurysm for mural thrombus.',
    pvt:'The mechanical mitral disc barely moves and the gradient across it is high (mean well over 10 mmHg): the valve is blocked by clot. Transesophageal echo or cine fluoroscopy shows the stuck disc' + NOTDRAWN + '.',
    pve:'This is a prosthetic valve: look for a vegetation, a rocking valve, a new leak beside the sewing ring and an abscess cavity at the root. Transthoracic echo misses many, so go on to transesophageal echo.',
    devinfect:'Vegetations can sit on the leads as well as the tricuspid valve: transesophageal echo follows the whole lead.',
    arvc:'The RV is dilated with thin, bulging (aneurysmal) segments of its free wall and outflow tract, and it squeezes poorly. The LV is usually spared early on.',
    tr:'The tricuspid leaflets do not meet: a wide jet fills a large right atrium, the IVC and liver veins are distended and their flow reverses in systole.',
    ebstein:'The septal tricuspid leaflet sits far down toward the apex, so part of the RV works as atrium ("atrialized"): a huge right atrium, a small working RV, severe tricuspid regurgitation' + NOTDRAWN + '.',
    tof:'Four findings: a large VSD, an aorta that overrides it, a narrow RV outflow tract and a thick RV. The RV is thick rather than dilated' + NOTDRAWN + '.',
    coarct:'Thick LV walls from the pressure load. From the notch above the breastbone: a narrow shelf just past the left subclavian artery with fast flow that continues into diastole ("diastolic tail"). Check for a bicuspid aortic valve.',
    pda:'Color Doppler shows a continuous jet from the aorta into the pulmonary artery. The left atrium and LV are enlarged (LA to aorta ratio over 1.5) and flow in the descending aorta reverses in diastole' + NOTDRAWN + '.',
    tga:'The two great arteries leave the heart side by side and parallel instead of crossing: the aorta from the RV in front, the pulmonary artery from the LV behind. Check the size of the atrial hole, the only place the blood mixes' + NOTDRAWN + '.',
    hlhs:'A tiny, bright, barely working LV with a thread-like ascending aorta. The RV does all the work and feeds the body through the duct, and flow in the aortic arch runs backward' + NOTDRAWN + '.',
    triatresia:'A solid bright plate where the tricuspid valve should be, a small RV, and all the venous blood crossing the atrial septum right to left' + NOTDRAWN + '.',
    truncus:'One large artery sits over a VSD and gives off both the aorta and the pulmonary arteries; its valve often has more than three leaflets and may leak' + NOTDRAWN + '.',
    tapvr:'A big right heart and a small left heart. No pulmonary veins enter the left atrium: they join behind it and drain elsewhere, and the atrial hole carries right-to-left flow' + NOTDRAWN + '.',
    avcanal:'The center of the heart is missing: a low atrial hole and a high ventricular hole meet, with one common valve bridging both ventricles' + NOTDRAWN + '.',
    pvstenosis:'The pulmonary valve leaflets are thick and dome in systole, with fast flow past them (peak gradient over 64 mmHg is severe) and a widened pulmonary artery beyond. The RV is thick.',
    kawasaki:'Look at the coronary arteries from the short-axis view at the base: bright walls, loss of tapering or widening (z-score 2.5 or more is an aneurysm). Repeat at 1 to 2 and 4 to 6 weeks.',
    bav:'Short axis at the base shows two leaflets with a fish-mouth opening (often a raphe). Measure the root and ascending aorta.',
    arf:'Carditis shows as mitral regurgitation (and sometimes aortic) from swollen, poorly closing leaflets, even when no murmur is heard.',
    sarcoid:'Patchy findings: a thin, bright basal septum, wall motion problems that do not follow one artery, sometimes an aneurysm. Echo can be normal: cardiac MRI or PET finds the granulomas.',
    transplant:'A normal echo does not rule out rejection. Look for new wall thickening, a new effusion or a fall in ejection fraction, and compare with the last study.',
    dissection:'Look for aortic regurgitation and blood in the pericardium: both mean the tear has reached the root.',
    typeb:'The heart itself looks near normal (thick walls from high blood pressure). The tear is in the descending aorta: CT angiography shows it, not this echo.',
    pericarditis:'Often normal. A small effusion supports the diagnosis; no effusion does not rule it out.',
    amyloid:'Strain imaging shows the apex still moving while the base does not ("cherry on top").',
    hcm:'The cavity is small and nearly empties. The outflow gradient rises with Valsalva or standing.',
    as:'Peak velocity 4 m/s or more, mean gradient 40 mmHg or more, valve area 1.0 cm² or less means severe.',
    ms:'Valve area 1.5 cm² or less is severe. Look in the left atrial appendage for clot before cardioversion or balloon valvotomy (needs transesophageal echo).',
    pah:'The pulmonary artery is wide and the thick RV pushes the septum over in both systole and diastole.',
    stabtampo:'After a stab wound the blood may be clotted and look gray rather than black.',
    postopbleed:'After surgery the clot is often localized behind the heart and squeezes one chamber: a normal-looking front view does not rule it out. Transesophageal echo or reopening settles it.',
    rupture:'Clot in the pericardial space, often over the infarcted wall.',
    vsr:'Color Doppler shows the jet through the septum; the RV dilates and pulmonary flow is high.',
    takotsubo:'The pattern crosses artery territories; the coronary arteries are open on angiography.',
    pheo:'Catecholamine cardiomyopathy: globally weak or takotsubo-like, and it recovers once the tumor is blocked and removed.',
    myocarditis:'Walls can look thick from swelling while the cavity is not yet dilated.',
    endocarditis:'Measure the vegetation: over 10 mm and mobile carries a high embolic risk.',
    lyme:'Structure and squeeze are usually normal: the problem is in the conduction system.',
    asd:'Agitated saline ("bubble study") crossing to the left heart confirms the path a clot can take.',
    lmain:'The front, side and septum are all weak at once: one narrowing at the root of the left coronary. Look for a new mitral leak from a stiff papillary muscle.',
    prinz:'During pain the bottom wall stops moving; minutes later it moves normally again. A normal echo between attacks is the rule.',
    aaoca:'In the short-axis view at the base, look for BOTH coronary openings. Here none is seen in the left sinus, and a vessel runs between the aorta and the pulmonary artery' + NOTDRAWN + '. Coronary CT confirms it.',
    ecpr:'Use it only during pulse checks of under 10 seconds: quivering ventricle, no fluid. It also shows the guide wires for ECMO in the vena cava and the aorta.',
    harlequin:'The ejection fraction has recovered and the aortic valve opens with every beat: the heart now pushes lung blood to the brain.',
    lvadsuction:'Small left ventricle with the septum pulled toward the inlet at the apex. Compare the right ventricle: here it is normal, so the tank is empty rather than the right side failing.',
    rvfcrisis:'Right ventricle larger than the left, flat septum in systole, TAPSE 9 mm, wide IVC. The left ventricle is small and squeezes hard.',
    dynlvoto:'The front mitral leaflet touches the thick septum in systole, with a late-peaking jet of 84 mmHg and a leak toward the back wall. Repeat after fluid: the gradient falls as the cavity fills.',
    cardiorenal:'Weak left ventricle, big right side and a wide IVC that does not collapse. Doppler of the kidney veins shows broken-up flow: congestion has reached the kidney.',
    icimyo:'The ejection fraction can be normal: strain falls first. Look for a new effusion.',
    gcm:'Both ventricles are weak but not yet dilated, and the walls look thick from swelling. That mix means acute inflammation, not old cardiomyopathy.',
    lvnc:'Two layers at the apex and side wall: thin solid muscle outside, deep ridges inside (ratio over 2 at the end of systole), with color flow into the pockets' + NOTDRAWN + '. Contrast shows clot.',
    hemochrom:'Early: stiff filling and large atria. Late: a wide, weak ventricle. Echo cannot see iron: MRI T2* can.',
    chemo:'All walls are equally weak. Strain drops by more than 15% before the ejection fraction falls: compare with the scan before treatment.',
    effconst:'Fluid with strands AND a thick, bright inner layer stuck to the heart. After draining, the septal bounce stays: the shell is still there.',
    rejection:'New wall thickening, a small effusion and a falling ejection fraction. A normal echo does not rule out rejection: biopsy decides.',
    lflgas:'Heavy calcium and leaflets that hardly move, area 0.7 cm², but only 24 mmHg because the stroke volume is 22 mL/m². Dobutamine: gradient 44, area still 0.8: truly severe.',
    pvl:'The metal hides the leak from the front of the chest. From the esophagus, 3D color shows a crescent-shaped jet OUTSIDE the ring at 4 to 6 o\'clock, while both discs open well' + NOTDRAWN + '.',
    rvotvt:'Normal. That matters: a wide or bulging right ventricle would mean ARVC.',
    fascvt:'Normal apart from a thin strand across the left ventricle, which is common in this rhythm.',
    tachycm:'A wide ventricle with equally weak walls. Look for clot in the left atrial appendage before restoring the rhythm. Repeat after 3 months: recovery proves the diagnosis.',
    jet:'Repair intact, no fluid, small ventricles: they have no time to fill.',
    pmt:'Normal squeeze. The atria contract against closed valves.',
    leadperf:'Follow the lead: its tip lies beyond the right ventricular wall, with fluid around the heart' + NOTDRAWN + '.',
    aefistula:'NO transesophageal echo: the probe or a puff of gas can push air into the brain. The view through the chest wall may show bubbles in the left heart, or be normal.',
    protamine:'The right ventricle balloons within minutes, the septum flattens and the left ventricle is empty. No air and no new valve leak.',
    fontan:'One pumping ventricle. Look for clot in the slow tunnel, the open fenestration, and the pressure behind the lungs' + NOTDRAWN + '.',
    alcapa:'Big, weak left ventricle, bright papillary muscles, mitral leak, a wide right coronary, and color flow running from the left coronary INTO the pulmonary artery' + NOTDRAWN + '.'
  };
  function findings(f) {
    const L = [], own = OWN[f.id];
    if (own) (Array.isArray(own) ? own : [own]).forEach(x => L.push(x));
    if (f.cpb) L.push('On bypass the heart is emptied and stopped on purpose with cardioplegia: a still, empty heart here is expected, not an arrest.');
    else if (f.arrest) L.push(f.quiver ? 'Fibrillating ventricle: fine flicker, no coordinated squeeze. Shock it.' : f.pea ? 'Organized electrical activity but no effective contraction (true PEA) or a weak squeeze with no pulse (pseudo-PEA): look for tamponade, RV strain, an empty heart.' : 'Cardiac standstill: very low chance of survival when combined with prolonged arrest.');
    if (f.eff > 0.004) L.push(`Pericardial effusion (black stripe) about ${Math.round((f.vis.eff || 0) * 10) / 10} cm.` + (f.col ? ' RA collapses in systole and the RV free wall in early diastole: tamponade physiology.' : ''));
    if ((f.rv > 0.12 || f.rvd > 0.15) && f.id !== 'tof') L.push('Dilated right ventricle' + (f.rvd > 0.15 ? ' with a flattened septum (D-shaped LV in PSAX): RV pressure overload.' : '.') + (f.mccon ? ' McConnell\'s sign: the RV free wall barely moves but the apex still squeezes (acute PE).' : ''));
    if (f.lv > 0.2) L.push('Dilated left ventricle.');
    const terr = Object.entries(f.kin).filter(([, k]) => k < 0.7).map(([k]) => ({lad:'LAD (anterior wall, anterior septum, apex)', lcx:'circumflex (lateral wall)', rca:'RCA (inferior wall, inferior septum)'}[k]));
    if (terr.length === 3 && !f.tako) L.push('Global hypokinesis: every wall squeezes weakly, not just one artery territory.');
    else if (terr.length && !f.tako) L.push('Regional wall motion abnormality in the ' + terr.join(' and ') + ' territory.');
    if (f.tako) L.push('Apical ballooning: the apex bulges while the base squeezes (Takotsubo).');
    if (f.aneur) L.push('Apical aneurysm: the thin apex bulges outwards in systole (dyskinesis).');
    if (!f.arrest && !f.cpb && f.id !== 'hlhs') L.push(`LV ejection fraction looks about ${Math.round(f.ef * 20) * 5}% (normal 52 to 72%).` + (f.m.hr >= 150 && f.ef >= 0.25 ? ' At this rate the ventricle has no time to fill, so it is small and each beat ejects little.' : ''));
    if (f.thick > 0.3) L.push(f.amyl ? 'Thick, bright "sparkly" walls with large atria and a small effusion: infiltrative (amyloid) pattern.' : 'Thick walls' + (f.hcm ? ', especially the septum, with systolic anterior motion (SAM) of the mitral leaflet.' : '.'));
    if (f.sten) L.push('Thick, bright, calcified aortic valve that barely opens.');
    if (f.areg) L.push('Aortic regurgitation: a jet back into the LV in diastole on color Doppler.');
    if (f.mst) L.push('Mitral stenosis: thick leaflets that dome ("hockey stick") and a large left atrium.');
    if (f.mr || f.mvp || f.flail) L.push(f.flail ? 'Flail mitral leaflet whipping into the LA, with a wide jet of regurgitation.' : f.mvp ? 'Mitral leaflets sag back past the annulus into the LA in systole (prolapse).' : 'Mitral regurgitation jet into the LA in systole.');
    if (f.tr) L.push('Tricuspid regurgitation: use its peak velocity to estimate RV systolic pressure (4v² + RA pressure).');
    if (f.vegT || f.vegA) L.push('Mobile echo-bright mass on the ' + (f.vegT ? 'tricuspid' : 'aortic') + ' valve: vegetation. TEE if TTE is unclear.');
    if (f.vsd) L.push(/tof|eisenmenger|truncus|triatresia/.test(f.id) ? 'Ventricular septal defect' + (f.id === 'eisenmenger' ? ' with slow, mostly right-to-left flow: the lung pressure now matches the body pressure.' : f.id === 'tof' ? ' under an aorta that sits over it. During a spell the flow is right to left.' : '.') : 'Septal defect with a turbulent left-to-right jet.'); if (f.asd) L.push('Atrial septal defect: color flow crossing the atrial septum, enlarged RA and RV.');
    if (f.diss) L.push('Dilated aortic root with a flapping intimal flap. TTE cannot rule dissection out: CT angiography or TEE.');
    if (f.lead) L.push('Bright line in the RV: a pacing or defibrillator lead.'); if (f.ecmo) L.push('On VA-ECMO: watch that the aortic valve still opens and the LV does not swell or fill with slow "smoke". A valve that stays shut means the LV needs unloading.'); if (f.lvad) L.push('LVAD inflow cannula at the apex: check the septum stays midline (suction if it bows left, underfilled; bowing right, overfilled or pump too slow).');
    if (f.hypov) L.push('Small, hyperdynamic LV with walls nearly touching in systole ("kissing walls") and a small collapsing IVC.');
    if (f.cvp >= 12) L.push(`Plethoric IVC (about ${f.cvp <= 15 ? '2.2' : '2.6'} cm) with little collapse: RA pressure high (about ${f.cvp} mmHg).`); else if (f.cvp <= 4) L.push('Small IVC that collapses with breathing: low RA pressure, likely fluid responsive.');
    if (L.length - (own ? (Array.isArray(own) ? own.length : 1) : 0) < 2 && !/^(tga|hlhs|triatresia|truncus|tapvr|avcanal|ebstein|tof|pda|myxoma|pvt|arvc|tr|constrict|coarct|pvstenosis|sarcoid|typeb|arf)$/.test(f.id)) L.push('Normal chamber sizes, normal wall thickness and motion, thin leaflets that open fully, no fluid around the heart.');
    find.innerHTML = ''; L.forEach(t => find.append(el('li', {}, t)));
    const tapse = f.arrest ? 0 : Math.round(22 * Math.min(1.1, (f.rvd > 0.15 || f.mccon || /infstemi|pah|arvc/.test(f.id) ? 0.55 : 1) * Math.max(0.6, f.glob)));
    const rows = [['LVEF (eyeball)', f.arrest || f.cpb || f.id === 'hlhs' ? '–' : Math.round(f.ef * 100) + '%', '52-72%'], ['TAPSE (RV)', tapse ? tapse + ' mm' : '–', '17 mm or more'], ['RV:LV size', (0.6 * (1 + 0.75 * f.rv) / (1 + 0.6 * f.lv)).toFixed(1), 'under 0.6'],
      ['RVSP (from TR)', (f.id === 'tof' ? Math.round(+f.v.sbp || 90) : f.id === 'pvstenosis' ? f.pas + 65 : f.pas) + ' mmHg', 'under 35'], ['IVC', (f.cvp <= 3 ? 1.3 : f.cvp <= 8 ? 1.8 : f.cvp <= 15 ? 2.2 : 2.6) + ' cm', 'under 2.1 cm'], ['Effusion', f.eff > 0.004 ? (f.vis.eff || 0) + ' cm' : 'none', 'none']];
    nums.innerHTML = ''; rows.forEach(r => nums.append(el('div', {class:'hcell'}, el('span', {}, r[0]), el('b', {}, r[1]), el('span', {}, 'normal ' + r[2]))));
  }
  H.add({id:'echobox', icon:'🔊', label:'Echo views', title:'Echo: bedside ultrasound of this heart', tip:'Parasternal, apical, subcostal and IVC ultrasound views of the case on screen, with color Doppler',
    w:640, h:720, build, draw, onOpen:o => { lastSig = ''; const id = H.sim()?.cur?.id || ''; if (o.fromCase) setView(/tamponade|pericard|myxed|postopbleed|rupture/.test(id) ? 'sub' : /pe$|pah|arvc|infstemi/.test(id) ? 'psax' : /as$|ar$|aoendo|hcm|dissection|ms$/.test(id) ? 'plax' : /hypovol|septic|anaphylaxis/.test(id) ? 'ivc' : 'a4c'); }, fits:() => true});
})();
