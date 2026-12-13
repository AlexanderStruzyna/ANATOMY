// 📉 Lines: the arterial line and the pulmonary artery catheter at the bedside.
// Arterial line: the case's pressure passes through a modelled tubing-transducer system (natural frequency and damping),
// so you can see optimal, overdamped and underdamped traces, do a square-wave (fast flush) test, move the transducer
// off the phlebostatic axis, and watch pulse pressure variation on the ventilator.
// PA catheter: float it (or let it float itself) through RA, RV, PA and wedge, see common trace problems,
// and read every number a PA catheter gives with its formula and the shock pattern it fits.
(function () {
  'use strict';
  const H = window.__hbox; if (!H) return;
  const {el} = H;
  const DAMP = {opt:{n:'Optimal', fn:22, z:0.6}, over:{n:'Overdamped', fn:11, z:1.7}, under:{n:'Underdamped', fn:13, z:0.11}};
  let damp = 'opt', vent = false, hgt = 0, flushAt = -9, cA, cP, rA, rP, rCalc, pNote, pSel, pSl, pInf, trap = 'none', auto = null;
  const BUF = 7, HZ = 250; let buf = [], st = {y:80, v:0, t:null};
  const TRAPS = {
    none:['Normal trace', ''],
    over:['Overwedge', 'The balloon is over-inflated or the tip is too far out: the tip presses on the vessel wall and the flush pressure builds up, so the trace climbs steadily with no waveform. Deflate, pull back 1 to 2 cm, and re-wedge with less air (stop as soon as the trace changes; never more than 1.5 ml).'],
    spont:['Catheter migrated (spontaneous wedge)', 'A wedge trace with the balloon DOWN means the catheter has drifted forward into a small branch. Risk of pulmonary infarction or PA rupture: pull it back until a PA trace returns, and get a chest X-ray.'],
    whip:['Catheter whip (fling)', 'Large spikes with every beat from the catheter tip being thrown around in a big, hyperdynamic heart, or a loop in the RV. Read the mean, or reposition the catheter.'],
    damped:['Damped PA trace', 'Rounded, small trace: a clot at the tip, air in the line, a kink, or the tip against a wall. Flush, check the bag at 300 mmHg, check all connections, aspirate before flushing if a clot is suspected.'],
    vwave:['Giant v waves', 'Big v waves on the wedge (often over 10 mmHg above the mean) from acute mitral regurgitation or a stiff, overfilled left atrium. The v wave can make the wedge look like a PA trace: time it against the ECG (the PA peak comes before the T wave, the v wave after it).'],
    rvback:['Slipped back into the RV', 'A square trace with diastolic pressure near zero: the "PA" port has fallen back into the right ventricle. It can trigger ventricular ectopy or VT. Advance it with the balloon inflated, or pull it out to the RA.'],
  };
  const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));

  function build(b) {
    cA = H.canvas('min(30vh,190px)'); cP = H.canvas('min(30vh,190px)');
    cA.c.setAttribute('aria-label', 'Arterial line trace'); cP.c.setAttribute('aria-label', 'PA catheter tip trace');
    // arterial line controls
    const ds = el('select', {'aria-label':'Damping', on:{change:e => { damp = e.target.value; note(); }}}, ...Object.entries(DAMP).map(([k, d]) => el('option', {value:k}, d.n + ' trace')));
    const fl = el('button', {class:'hb go', title:'Pull the flush tab: 300 mmHg for a moment, then let go and count the oscillations', on:{click:() => { flushAt = H.sim().eng.t; }}}, '💧 Fast flush (square-wave test)');
    const vb = el('button', {class:'hb', 'aria-pressed':'false', title:'Controlled ventilation makes the pulse pressure swing with each breath when the patient is preload dependent', on:{click:() => { vent = !vent; vb.setAttribute('aria-pressed', vent); }}}, '🫁 On the ventilator');
    const hs = el('input', {type:'range', min:-20, max:20, step:1, value:0, 'aria-label':'Transducer height', on:{input:e => { hgt = +e.target.value; ho.textContent = (hgt > 0 ? '+' : '') + hgt + ' cm'; note(); }}});
    const ho = el('output', {}, '0 cm');
    b.append(el('h4', {style:'margin-top:2px'}, 'Arterial line'), cA.c, el('div', {class:'hrow'}, ds, fl, vb),
      el('label', {class:'hsl', title:'Height of the transducer above (+) or below (−) the phlebostatic axis (4th intercostal space, mid-axillary line)'}, 'Transducer height', hs, ho),
      rA = el('div', {class:'hgrid'}), pNote = el('div', {class:'hnote'}));
    // PA catheter controls
    pSl = el('input', {type:'range', min:0.05, max:1, step:0.005, value:0.05, 'aria-label':'Advance the PA catheter', on:{input:e => { stopAuto(); place(+e.target.value); }}});
    pInf = el('input', {type:'checkbox', checked:'', on:{change:() => place(+pSl.value)}});
    pSel = el('select', {'aria-label':'Trace problem', on:{change:e => { trap = e.target.value; note(); }}}, ...Object.entries(TRAPS).map(([k, t]) => el('option', {value:k}, k === 'none' ? 'Trace problems: none' : t[0])));
    b.append(el('h4', {}, 'Pulmonary artery catheter'),
      el('div', {class:'hrow'}, el('button', {class:'hb go', on:{click:floatAuto}}, '▶ Float it for me'), el('button', {class:'hb', on:{click:() => { stopAuto(); place(+pSl.value || 0.05); if (!H.sim().S.see) H.sim().toggleSee(true); }}}, 'Insert and show in 3D'),
        el('button', {class:'hb warn', on:{click:() => { stopAuto(); H.sim().removePA(); }}}, 'Remove')),
      el('label', {class:'hsl'}, 'Advance', pSl, el('output', {id:'lncm'}, '')), el('label', {style:'display:flex;gap:8px;align-items:center;font-size:13px'}, pInf, 'Balloon inflated (1.5 ml)'),
      cP.c, el('div', {class:'hrow'}, pSel), rP = el('div', {class:'hnote'}),
      el('h4', {}, 'Numbers from the PA catheter, with formulas'), rCalc = el('div', {class:'hgrid'}), el('div', {class:'hnote', id:'lnpat'}),
      el('p', {class:'hsm'}, 'Read every pressure at end-expiration, with the transducer levelled and zeroed at the phlebostatic axis. Teaching model: values come from the case on screen.'));
    note();
  }
  function cmOf(f) { return Math.round(15 + f * 42); }
  function place(f, infl) {
    const S = H.sim(); if (!S) return; const inflated = infl ?? pInf.checked; pInf.checked = inflated;
    S.setPAfrac(f, inflated); pSl.value = f; const o = document.getElementById('lncm'); if (o) o.textContent = cmOf(f) + ' cm';
  }
  function stopAuto() { if (auto) { clearInterval(auto.id); auto = null; } }
  function floatAuto() {
    stopAuto(); const S = H.sim(); if (!S.S.see) S.toggleSee(true); trap = 'none'; pSel.value = 'none';
    let f = 0.05, last = null, holdTo = 0, prev = performance.now(); place(f, true);
    // advances about 10 cm a second, pausing 2.5 s each time the tip enters a new chamber; deflates after 3 s in wedge
    auto = {id:setInterval(() => {
      const now = performance.now(), dt = Math.min(0.3, (now - prev) / 1000); prev = now;
      const mode = S.mon.paMode;
      if (mode !== last) { last = mode; holdTo = now + (mode === 'wedge' ? 3000 : 2500); }
      if (now < holdTo) return;
      if (mode === 'wedge') { place(f, false); stopAuto(); return; }
      f = Math.min(1, f + 0.1 * dt); place(f, true);
      if (f >= 1) stopAuto();
    }, 80)};
  }
  // ------------------------------------------------------------ arterial line simulation
  function artIn(e, t) {
    let p = e.art(t);
    if (vent) { const v = H.sim().vit || e.vit, k = ppvK(v), ph = Math.sin(2 * Math.PI * t * (e.vit.rr || 14) / 60); const d = e.vit.dbp || 60; p = d + (p - d) * (1 + k * ph) + 4 * k * ph; }
    if (t >= flushAt && t < flushAt + 0.35) p = 300;
    return p;
  }
  function ppvK(v) { const c = +v.cvp || 6; let k = c <= 3 ? 0.13 : c <= 6 ? 0.09 : c <= 9 ? 0.05 : c <= 13 ? 0.03 : 0.015; const id = H.sim().cur?.id || ''; if (/hypovol|septic|anaphylaxis/.test(id)) k = Math.max(k, 0.12); if (/tamponade/.test(id)) k = 0.16; return k; }
  function stepArt() {
    const e = H.sim().eng, t1 = e.t; if (st.t === null || t1 < st.t || t1 - st.t > 2) { st = {y:artIn(e, t1), v:0, t:t1}; buf = []; }
    const D = DAMP[damp], w = 2 * Math.PI * D.fn, dt = 0.00025;
    let nextS = buf.length ? buf[buf.length - 1].t + 1 / HZ : st.t;
    while (st.t < t1) { const u = artIn(e, st.t); for (let k = 0; k < 4; k++) { const a = w * w * (u - st.y) - 2 * D.z * w * st.v; st.v += a * dt; st.y += st.v * dt; } st.t += 0.001;
      if (st.t >= nextS) { buf.push({t:st.t, y:st.y}); nextS += 1 / HZ; } }
    const cut = t1 - BUF; while (buf.length && buf[0].t < cut) buf.shift();
  }
  function drawArt() {
    stepArt(); const R = cA; if (!R.size()) return; const ctx = R.ctx, W = R.W, Hh = R.H, e = H.sim().eng;
    ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, W, Hh);
    const off = -0.74 * hgt, x0 = 34, w = W - x0 - 8, top = 8, h = Hh - 20;
    const vis = buf.filter(s => !(s.t >= flushAt && s.t < flushAt + 1.6));
    const mx = Math.max(160, ...vis.map(s => s.y + off)) + 10, mn = 0;
    const Y = p => top + h - (Math.max(mn, Math.min(mx, p)) - mn) / (mx - mn) * h;
    ctx.strokeStyle = 'rgba(80,120,130,.3)'; ctx.fillStyle = '#9db6c0'; ctx.font = '10.5px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let p = 0; p <= mx; p += mx > 200 ? 50 : 40) { const y = Y(p); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.fillText(p, x0 - 3, y); }
    const span = 6, t1 = e.t, X = t => x0 + (t - (t1 - span)) / span * w;
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 2; ctx.beginPath(); let on = false;
    for (const s of buf) { if (s.t < t1 - span) continue; const x = X(s.t), y = Y(s.y + off); on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } ctx.stroke();
    if (t1 - flushAt < 6) { const x = X(flushAt); ctx.fillStyle = '#ffd23c'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('flush', Math.max(x0 + 2, x + 3), top + 2); }
    // numbers (last 4 s, flush excluded)
    const rec = vis.filter(s => s.t > t1 - 4); if (!rec.length) return;
    let hi = -1e9, lo = 1e9, sum = 0; rec.forEach(s => { const y = s.y + off; hi = Math.max(hi, y); lo = Math.min(lo, y); sum += y; });
    const map = sum / rec.length;
    // pulse pressure variation over the last 8 s, beat by beat
    const pps = []; const rr = 60 / Math.max(e.hr || 60, 30);
    for (const bt of e.beats) { if (bt.q === null || !(bt.stroke > 0) || bt.q < t1 - 8 || bt.q + rr > t1) continue; let a = -1e9, c = 1e9; for (const s of buf) if (s.t >= bt.q && s.t < bt.q + rr && !(s.t >= flushAt && s.t < flushAt + 1.6)) { a = Math.max(a, s.y); c = Math.min(c, s.y); } if (a > c) pps.push(a - c); }
    const ppv = pps.length > 3 ? (Math.max(...pps) - Math.min(...pps)) / ((Math.max(...pps) + Math.min(...pps)) / 2) * 100 : null;
    const sig = [Math.round(hi), Math.round(lo), Math.round(map), ppv == null ? '' : Math.round(ppv)].join('|');
    if (sig !== rA.dataset.sig) { rA.dataset.sig = sig; const arrest = ['vf', 'asys'].includes(e.rhythm);
      const cells = [['Systolic', arrest ? '–' : Math.round(hi), 'mmHg'], ['Diastolic', arrest ? '–' : Math.round(lo), 'mmHg'], ['MAP', Math.round(map), 'mmHg (aim 65+)'],
        ['Pulse pressure', arrest ? '–' : Math.round(hi - lo), 'mmHg'], ['PPV', vent ? (ppv == null ? '…' : Math.round(ppv) + '%') : 'ventilator off', vent && ppv > 13 ? 'over 13%: fluid responsive' : 'over 13% = fluid responsive']];
      rA.innerHTML = ''; cells.forEach(c => rA.append(el('div', {class:'hcell' + (c[0] === 'PPV' && vent && ppv > 13 ? ' hi' : c[0] === 'MAP' && map < 65 ? ' lo' : '')}, el('span', {}, c[0]), el('b', {}, String(c[1])), el('span', {}, c[2])))); }
  }
  // ------------------------------------------------------------ PA catheter tip trace
  function paVal(e, t, mode) {
    const S = H.sim(); let p;
    if (trap === 'rvback') mode = 'rv'; if (trap === 'spont' || trap === 'vwave') mode = 'wedge';
    p = mode === 'rv' ? e.rv(t) : mode === 'pa' ? e.pa(t) : mode === 'wedge' ? e.wedge(t) : e.ra(t);
    if (trap === 'vwave') for (const b of e.beats) if (b.q !== null) p += 16 * g(t - b.q - 0.42, 0, 0.07);
    if (trap === 'whip') for (const b of e.beats) if (b.q !== null) { const x = t - b.q - 0.1; if (x > 0 && x < 0.12) p += 9 * Math.sin(x * 160) * Math.exp(-x * 25); }
    if (trap === 'over') { const v = S.vit || e.vit; p = Math.min(48, (v.paop || 10) + 6 + ((t * 6) % 30)); }
    return p;
  }
  let pDamp = null;
  function drawPA() {
    const R = cP; if (!R.size()) return; const ctx = R.ctx, W = R.W, Hh = R.H, S = H.sim(), e = S.eng;
    ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, W, Hh);
    const mode = S.paOn ? (S.mon.paMode || 'ra') : null;
    const x0 = 30, w = W - x0 - 8, top = 8, h = Hh - 20, v = S.vit || e.vit, mx = Math.max(40, (v.pas || 25) + 14);
    const Y = p => top + h - Math.max(-2, Math.min(mx, p)) / mx * h;
    ctx.strokeStyle = 'rgba(80,120,130,.3)'; ctx.fillStyle = '#9db6c0'; ctx.font = '10.5px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let p = 0; p <= mx; p += 10) { const y = Y(p); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.fillText(p, x0 - 3, y); }
    if (!mode && trap === 'none') { ctx.fillStyle = '#c9d6dc'; ctx.textAlign = 'center'; ctx.font = '600 13px system-ui,sans-serif'; ctx.fillText('No PA catheter in: press ▶ Float it for me, or Insert', x0 + w / 2, top + h / 2); upd(null); return; }
    const span = 5, n = Math.floor(w), t1 = e.t; ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 2; ctx.beginPath(); let yv = null, hi = -1e9, lo = 1e9, sum = 0, cnt = 0;
    for (let i = 0; i <= n; i++) { const t = t1 - span + span * i / n; let p = paVal(e, t, mode || 'pa');
      if (trap === 'damped') { yv = yv == null ? p : yv + (p - yv) * 0.08; p = yv; }
      if (t > t1 - 3) { hi = Math.max(hi, p); lo = Math.min(lo, p); sum += p; cnt++; }
      const x = x0 + i, y = Y(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const shown = trap === 'rvback' ? 'rv' : trap === 'spont' || trap === 'vwave' ? 'wedge' : mode || 'pa';
    ctx.fillStyle = '#ffd23c'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = '700 12px system-ui,sans-serif';
    const nm = {ra:'RA (CVP)', rv:'RV', pa:'PA', wedge:'PAOP (wedge)'}[shown];
    ctx.fillText(`${nm}: ${shown === 'ra' || shown === 'wedge' ? 'mean ' + Math.round(sum / Math.max(1, cnt)) : Math.round(hi) + '/' + Math.round(lo)} mmHg`, x0 + 4, top + 2);
    upd(shown);
  }
  function upd(mode) {
    const S = H.sim(), key = [mode, trap, pInf?.checked, S.cur?.id].join('|'); if (rP.dataset.k === key) return; rP.dataset.k = key;
    const where = {ra:'<b>Right atrium</b> (15 to 25 cm from the right IJ): a, c and v waves, mean 2 to 8 mmHg. Inflate the balloon (1.5 ml) and advance.',
      rv:'<b>Right ventricle</b> (30 to 35 cm): tall square peaks, diastolic near zero (15-30 / 0-8). Keep moving: the tip can trigger PVCs or VT here.',
      pa:'<b>Pulmonary artery</b> (40 to 45 cm): the diastolic pressure steps UP and a dicrotic notch appears (15-30 / 4-12).',
      wedge:'<b>Wedge</b> (45 to 55 cm): the balloon blocks a branch, the tip reads left atrial pressure through the still blood (PAOP 6 to 12, with a and v waves). Read it, then deflate: the PA trace must come back.'}[mode] || '';
    const tr = TRAPS[trap];
    rP.innerHTML = (trap !== 'none' ? `<b style="color:#ffb35c">${tr[0]}.</b> ${tr[1]}` : where) + (mode === 'wedge' && pInf && !pInf.checked && trap === 'none' ? '<br><b style="color:#ffb35c">Wedge trace with the balloon down: the catheter has migrated. Pull back.</b>' : '');
    if (rP) rP.className = 'hnote' + (trap !== 'none' ? ' w' : '');
  }
  function calc() {
    const S = H.sim(); if (!S?.st) return; const v = S.vit || S.st.vit, id = S.cur?.id || '';
    const map = Math.round((v.sbp + 2 * v.dbp) / 3), mpap = Math.round((+v.pas + 2 * v.pad) / 3), co = +v.co || 0, ci = +v.ci || 0;
    const svr = co > 0.3 ? Math.round((map - v.cvp) * 80 / co) : null, pvr = co > 0.3 ? Math.round((mpap - v.paop) * 80 / co) : null;
    const cpo = co ? (map * co / 451) : 0, papi = v.cvp > 0 ? (v.pas - v.pad) / v.cvp : null;
    const key = [id, map, mpap, co, v.cvp, v.paop, v.svo2].join('|'); if (rCalc.dataset.k === key) return; rCalc.dataset.k = key;
    const R = [['MAP', map, 'mmHg', '(SBP + 2×DBP) ÷ 3', '70-105', map < 65 ? 'lo' : ''], ['Cardiac output', co || '–', 'L/min', 'thermodilution or Fick', '4-8', co < 4 ? 'lo' : co > 8 ? 'hi' : ''],
      ['Cardiac index', ci || '–', 'L/min/m²', 'CO ÷ body surface area', '2.5-4', ci < 2.2 ? 'lo' : ci > 4 ? 'hi' : ''], ['SVR', svr ?? '–', 'dyn·s/cm⁵', '(MAP − CVP) × 80 ÷ CO', '800-1200', svr > 1300 ? 'hi' : svr != null && svr < 800 ? 'lo' : ''],
      ['Mean PA', mpap, 'mmHg', '(PAS + 2×PAD) ÷ 3', 'under 20', mpap > 20 ? 'hi' : ''], ['PVR', pvr ?? '–', 'dyn·s/cm⁵', '(mPAP − PAOP) × 80 ÷ CO', 'under 160 (2 WU)', pvr > 240 ? 'hi' : ''],
      ['Transpulmonary gradient', mpap - v.paop, 'mmHg', 'mPAP − PAOP', 'under 12', mpap - v.paop > 12 ? 'hi' : ''], ['Diastolic gradient', v.pad - v.paop, 'mmHg', 'PAD − PAOP', 'under 7', v.pad - v.paop >= 7 ? 'hi' : ''],
      ['Cardiac power output', cpo ? cpo.toFixed(2) : '–', 'W', 'MAP × CO ÷ 451', 'over 0.6', cpo && cpo < 0.6 ? 'lo' : ''], ['PAPi', papi ? papi.toFixed(1) : '–', '', '(PAS − PAD) ÷ RAP', 'over 0.9', papi != null && papi < 0.9 ? 'lo' : ''],
      ['RAP : PAOP', v.paop ? (v.cvp / v.paop).toFixed(2) : '–', '', 'CVP ÷ PAOP', 'under 0.63', v.paop && v.cvp / v.paop > 0.63 ? 'hi' : ''], ['SvO₂', (v.svo2 ?? '–') + '%', '', 'mixed venous, PA blood', '60-75', v.svo2 < 60 ? 'lo' : v.svo2 > 78 ? 'hi' : '']];
    rCalc.innerHTML = ''; R.forEach(r => rCalc.append(el('div', {class:'hcell ' + r[5], title:r[3]}, el('span', {}, r[0]), el('b', {}, r[1] + ' ', el('small', {}, r[2])), el('span', {}, r[3]), el('span', {}, 'normal ' + r[4]))));
    // which shock pattern?
    let pat = '';
    if (co && ci >= 2.2 && svr != null && svr < 800) pat = '<b>Distributive</b> (sepsis, anaphylaxis, neurogenic): low SVR with normal or high output, low to normal filling pressures. Vasopressors after fluids.';
    else if (ci < 2.2 && v.paop >= 15 && v.cvp >= 12 && Math.abs(v.cvp - v.paop) <= 5 && Math.abs(v.pad - v.paop) <= 5) pat = '<b>Obstructive: equalised diastolic pressures</b> (CVP ≈ PAD ≈ PAOP): tamponade or constriction. Drain the fluid; fluids only buy time.';
    else if (ci < 2.2 && v.cvp >= 12 && v.paop < 15 && v.pas >= 35) pat = '<b>Obstructive: right heart</b> (massive PE, RV failure): high CVP and PA pressure with a normal or low wedge. Thrombolysis or embolectomy for PE; protect the RV.';
    else if (ci < 2.2 && v.paop >= 15) pat = '<b>Cardiogenic</b>: low output, high wedge, high SVR. Inotropes, afterload reduction if the pressure allows, mechanical support, treat the cause (PCI).' + (v.cvp / v.paop > 0.63 ? ' RAP:PAOP over 0.63 points to RV involvement.' : '');
    else if (ci < 2.2 && v.cvp <= 6 && v.paop <= 10) pat = '<b>Hypovolaemic</b>: low output with low filling pressures and high SVR. Stop the loss, give blood or fluids.';
    else if (ci < 2.2 && v.cvp >= 12 && v.paop < 15) pat = '<b>Right ventricular failure</b>: high CVP, low or normal wedge, low output (RV infarct, pulmonary hypertension). Keep preload, avoid nitrates, inotropes, pulmonary vasodilators.';
    else pat = 'Output and pressures are within or near the normal ranges: no shock pattern.';
    const pe = document.getElementById('lnpat'); if (pe) pe.innerHTML = 'Pattern: ' + pat;
  }
  function note() {
    if (!pNote) return; const D = DAMP[damp];
    const txt = {opt:'<b>Optimal damping</b>: after a fast flush the trace drops, overshoots once or twice and settles (about 1.5 oscillations). Systolic, diastolic and mean are accurate.',
      over:'<b>Overdamped</b>: slurred upstroke, no dicrotic notch, flush returns slowly with no oscillation. Systolic reads falsely LOW and diastolic falsely HIGH, the mean stays about right. Causes: air bubbles, clot, kinks, loose connections, a soft or long tubing, empty pressure bag.',
      under:'<b>Underdamped</b> (ringing): a sharp spike with extra waves; many oscillations after a flush. Systolic reads falsely HIGH, diastolic falsely LOW, mean about right. Causes: long or stiff tubing, too many stopcocks, a hyperdynamic or tachycardic patient. A damping device or shorter tubing helps.'}[damp];
    const h = hgt ? `<br><b>Transducer ${hgt > 0 ? 'above' : 'below'} the heart by ${Math.abs(hgt)} cm</b>: every reading is about ${Math.abs(Math.round(0.74 * hgt))} mmHg too ${hgt > 0 ? 'LOW' : 'HIGH'} (0.74 mmHg per cm, 1 mmHg per 1.36 cm of water). Level it at the 4th intercostal space, mid-axillary line, and re-zero.` : '';
    pNote.innerHTML = txt + h + (vent ? '<br><b>Pulse pressure variation</b> needs controlled ventilation with tidal volumes of 8 ml/kg or more, a regular rhythm and a closed chest. Over 13% predicts a rise in output with fluids; 9 to 13% is a grey zone.' : '');
    if (rP) rP.dataset.k = '';
  }
  function draw() { drawArt(); drawPA(); calc(); }
  H.add({id:'linebox', icon:'📉', label:'Lines: A-line & PA', title:'Lines: arterial line and PA catheter', tip:'Arterial line damping, flush test, transducer level and PPV; float a PA catheter and read its numbers',
    w:620, h:740, build, draw, onOpen:() => { st.t = null; if (rCalc) rCalc.dataset.k = ''; }, onClose:stopAuto, fits:() => true});
})();
