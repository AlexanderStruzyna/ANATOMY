// 📈 Pump: the left ventricle's pressure-volume loop and a live Wiggers diagram, both driven by the beating heart.
// The loop is built from the case's vital signs (hbox.js model): preload, afterload, contractility, valve leaks and stiffness
// change its shape. "What if" sliders and drug buttons draw a second loop to show what a treatment would do.
(function () {
  'use strict';
  const H = window.__hbox; if (!H) return;
  const {el} = H;
  const WI = {pre:1, aft:1, con:1}; let wiOn = false, showNorm = true, wiLabel = '';
  let cPV, cWg, out, wiOut, teach, lastSig = '';
  const PRESET = [
    ['Fluid bolus', {pre:1.22, aft:1, con:1}, 'More volume stretches the LV (Frank-Starling): EDV and stroke volume rise, as long as the heart is on the steep part of its curve. On a stiff or failing LV, EDP rises a lot for little gain.'],
    ['Diuretic / nitroglycerin', {pre:0.8, aft:0.93, con:1}, 'Less preload: the loop shifts left and EDP falls (less lung congestion). Stroke volume falls only a little when the LV was overfilled.'],
    ['Norepinephrine', {pre:1.06, aft:1.3, con:1.12}, 'Mainly alpha: afterload (Ea) rises, so the loop gets taller and narrower; beta-1 adds a little contractility. Raises MAP; a weak LV may eject less.'],
    ['Dobutamine / milrinone', {pre:0.95, aft:0.85, con:1.45}, 'Inotropes make the end-systolic line steeper: the LV empties further (smaller ESV), stroke volume and EF rise. Milrinone also dilates vessels (lower afterload).'],
    ['Nitroprusside / afterload drop', {pre:0.92, aft:0.68, con:1}, 'Lower afterload lets the LV eject more for the same contractility: the loop widens to the left with a lower peak pressure. Very helpful in acute MR and failing LVs.'],
    ['Beta-blocker', {pre:1.08, aft:0.97, con:0.78}, 'Less contractility (flatter end-systolic line) and a slower rate (more filling time): ESV rises. Avoid in shock and decompensated failure.'],
  ];
  const PHC = {ivc:'#ffb34d', ej:'#ff5a5a', ivr:'#c07cff', fill:'#4fb6ff'};

  function build(b) {
    cPV = H.canvas('min(52vh,330px)'); cWg = H.canvas('min(46vh,300px)');
    cPV.c.setAttribute('aria-label', 'Pressure-volume loop of the left ventricle'); cWg.c.setAttribute('aria-label', 'Wiggers diagram: pressures, volume and ECG over time');
    const nb = el('button', {class:'hb', 'aria-pressed':'true', on:{click:() => { showNorm = !showNorm; nb.setAttribute('aria-pressed', showNorm); }}}, 'Normal loop for comparison');
    b.append(el('div', {class:'hsm'}, 'The dot runs round the loop in time with the 3D heart. Colors: ', el('b', {style:'color:#ffb34d'}, 'isovolumic contraction'), ', ', el('b', {style:'color:#ff5a5a'}, 'ejection'), ', ', el('b', {style:'color:#c07cff'}, 'isovolumic relaxation'), ', ', el('b', {style:'color:#4fb6ff'}, 'filling'), '.'),
      el('div', {class:'twocol'}, el('div', {}, cPV.c), el('div', {}, cWg.c)),
      el('div', {class:'hsm'}, 'Wiggers diagram (right or below): S1 = mitral and tricuspid valves shut, AVO = aortic valve opens, S2 = aortic and pulmonary valves shut, MVO = mitral valve opens. Shading shows each phase.'),
      el('div', {class:'hrow'}, nb),
      out = el('div', {class:'hgrid'}), teach = el('div', {class:'hnote'}));
    b.append(el('h4', {}, 'What if? Change one thing and watch the loop'));
    const sl = (k, lab, tip) => { const o = el('output', {}, '100%'); const i = el('input', {type:'range', min:0.5, max:1.6, step:0.01, value:1, 'aria-label':lab, title:tip,
      on:{input:e => { WI[k] = +e.target.value; o.textContent = Math.round(WI[k] * 100) + '%'; wiOn = true; wiLabel = 'Your settings'; }}}); i.dataset.k = k; return el('label', {class:'hsl', title:tip}, lab, i, o); };
    b.append(sl('pre', 'Preload (filling)', 'End-diastolic volume: fluids raise it, diuretics and venodilators lower it'),
      sl('aft', 'Afterload', 'Arterial elastance (Ea): vasoconstrictors raise it, vasodilators lower it'),
      sl('con', 'Contractility', 'Slope of the end-systolic pressure-volume line (Ees): inotropes raise it, ischemia and beta-blockers lower it'));
    const pr = el('div', {class:'hrow'});
    PRESET.forEach(([n, w, txt]) => pr.append(el('button', {class:'hb', on:{click:() => setWI(w, n, txt)}}, n)));
    pr.append(el('button', {class:'hb warn', on:{click:() => { setWI({pre:1, aft:1, con:1}, '', ''); wiOn = false; }}}, 'Clear'));
    b.append(pr, wiOut = el('div', {class:'hnote', style:'display:none'}));
    b.append(el('h4', {}, 'How to read a pressure-volume loop'), el('ul', {},
      el('li', {}, 'Bottom right corner: the mitral valve closes (end-diastole, EDV and EDP). The first heart sound (S1).'),
      el('li', {}, 'Straight up: isovolumic contraction, all four valves shut. When LV pressure passes aortic diastolic pressure the aortic valve opens.'),
      el('li', {}, 'Across the top, right to left: ejection. Width = stroke volume. Top left corner: the aortic valve closes (S2).'),
      el('li', {}, 'Straight down: isovolumic relaxation. Bottom left: the mitral valve opens and the LV fills along its passive filling curve (EDPVR).'),
      el('li', {}, 'Steep dashed line through the top left corner: end-systolic pressure-volume relation (ESPVR), the best single measure of contractility. Dotted line from EDV to the top left: arterial elastance (Ea), the afterload the LV sees.'),
      el('li', {}, 'Area inside the loop = stroke work. Ejection fraction = stroke volume ÷ EDV (normal 52 to 72%).')),
      el('p', {class:'hsm'}, 'Teaching model built from the case\'s numbers, not a measured loop. Real loops come from conductance catheters in the cath lab or research.'));
  }
  function setWI(w, name, txt) {
    Object.assign(WI, w); wiOn = true; wiLabel = name;
    H.T?.pvbox; document.querySelectorAll('#pvbox input[type=range]').forEach(i => { i.value = WI[i.dataset.k]; i.nextSibling.textContent = Math.round(WI[i.dataset.k] * 100) + '%'; });
    wiOut.dataset.txt = txt || '';
  }

  function axes(ctx, x0, y0, w, h, vmax, pmax) {
    ctx.strokeStyle = '#25414b'; ctx.lineWidth = 1; ctx.fillStyle = '#9db6c0'; ctx.font = '11px system-ui,sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    const ps = pmax > 220 ? 50 : pmax > 110 ? 25 : 10;
    for (let p = 0; p <= pmax; p += ps) { const y = y0 + h - p / pmax * h; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.globalAlpha = p ? 0.35 : 1; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillText(p, x0 - 4, y); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const vs = vmax > 260 ? 50 : 25;
    for (let v = 0; v <= vmax; v += vs) { const x = x0 + v / vmax * w; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.globalAlpha = v ? 0.2 : 1; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillText(v, x, y0 + h + 3); }
    ctx.fillText('LV volume (ml)', x0 + w / 2, y0 + h + 16);
    ctx.save(); ctx.translate(11, y0 + h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('LV pressure (mmHg)', 0, -6); ctx.restore();
  }
  function drawLoop(ctx, pts, X, Y, opt) {
    if (!pts.length) return;
    if (opt.fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p.V), Y(p.P)) : ctx.moveTo(X(p.V), Y(p.P))); ctx.closePath(); ctx.fillStyle = opt.fill; ctx.fill(); }
    ctx.setLineDash(opt.dash || []); ctx.lineWidth = opt.lw || 2.5;
    for (let i = 1; i < pts.length; i++) { ctx.strokeStyle = opt.col || PHC[pts[i].ph]; ctx.beginPath(); ctx.moveTo(X(pts[i - 1].V), Y(pts[i - 1].P)); ctx.lineTo(X(pts[i].V), Y(pts[i].P)); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  function drawPV(m, mw) {
    const R = cPV; if (!R.size()) return; const ctx = R.ctx, W = R.W, Hh = R.H;
    ctx.fillStyle = '#05090c'; ctx.fillRect(0, 0, W, Hh);
    const vmax = Math.ceil(Math.max(180, m.edv * 1.18, mw ? mw.edv * 1.12 : 0) / 25) * 25, pmax = Math.ceil(Math.max(150, m.lvPeak * 1.12, mw ? mw.lvPeak * 1.1 : 0) / 10) * 10;
    const x0 = 40, y0 = 10, w = W - x0 - 10, h = Hh - y0 - 34;
    const X = v => x0 + v / vmax * w, Y = p => y0 + h - Math.max(-4, Math.min(pmax * 1.02, p)) / pmax * h;
    axes(ctx, x0, y0, w, h, vmax, pmax);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    if (showNorm) { const n = H.model ? normModel(m) : null; if (n) { drawLoop(ctx, H.loop(n), X, Y, {col:'rgba(200,210,220,.45)', dash:[5, 4], lw:1.6}); } }
    // EDPVR and ESPVR
    ctx.strokeStyle = 'rgba(79,182,255,.55)'; ctx.lineWidth = 1.3; ctx.setLineDash([3, 3]); ctx.beginPath();
    for (let v = m.V0; v <= vmax; v += 2) { const p = m.edpvr(v); v === m.V0 ? ctx.moveTo(X(v), Y(p)) : ctx.lineTo(X(v), Y(p)); if (p > pmax) break; } ctx.stroke();
    if (!m.arrest) { const Ees = m.esp / Math.max(4, m.esv - m.V0); ctx.strokeStyle = 'rgba(255,120,120,.7)'; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(X(m.V0), Y(0)); ctx.lineTo(X(m.V0 + pmax / Ees), Y(pmax)); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,120,.6)'; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(X(m.edv), Y(0)); ctx.lineTo(X(m.esv), Y(m.esp)); ctx.stroke(); }
    ctx.setLineDash([]);
    const pts = H.loop(m, 0);
    drawLoop(ctx, pts, X, Y, {fill:'rgba(255,90,90,.08)'});
    if (mw) drawLoop(ctx, H.loop(mw), X, Y, {col:'#5fe08a', dash:[7, 4], lw:2.2});
    // moving dot
    const e = H.sim().eng, p = H.pv(m, H.phase(e.t));
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(p.V), Y(p.P), 6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    // corner labels
    ctx.font = '600 11px system-ui,sans-serif'; ctx.fillStyle = '#e6f2f7'; ctx.textBaseline = 'middle';
    if (!m.arrest) {
      const lab = (t, v, pp, dx, dy, al) => { ctx.textAlign = al; const x = Math.max(x0 + 4, Math.min(W - 6, X(v) + dx)); ctx.fillText(t, x, Math.max(y0 + 8, Math.min(y0 + h - 6, Y(pp) + dy))); };
      lab('MV closes (S1)', m.edv, m.edp, 6, -10, X(m.edv) > W - 110 ? 'right' : 'left');
      lab('AV opens', m.edv - (m.kind === 'mr' || m.kind === 'vsd' ? 0.14 * m.tsv : 0), m.dbp, 6, 0, X(m.edv) > W - 80 ? 'right' : 'left');
      lab('AV closes (S2)', m.esv, m.esp, -6, -10, 'right');
      lab('MV opens', m.esv, m.pmin, -6, 8, 'right');
    } else { ctx.textAlign = 'center'; ctx.fillStyle = '#ffb35c'; ctx.fillText('No organized contraction: no loop, no stroke volume', x0 + w / 2, y0 + 18); }
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,120,120,.9)'; ctx.font = '11px system-ui,sans-serif'; ctx.fillText('ESPVR', x0 + 6, y0 + 10);
    ctx.fillStyle = 'rgba(79,182,255,.9)'; ctx.fillText('EDPVR', Math.min(W - 50, X(m.edv) + 8), Math.max(y0 + 22, Y(m.edpvr(Math.min(vmax, m.edv * 1.12))) - 4));
    if (mw) { ctx.fillStyle = '#5fe08a'; ctx.textAlign = 'right'; ctx.fillText('- - ' + (wiLabel || 'what if'), W - 12, y0 + 10); }
  }
  function normModel(m) {
    const k = 0.03, edv = 120, esv = 50, V0 = 12, ed = H.edpvrMake(V0, edv, 8, k);
    return {arrest:false, edv, esv, tsv:70, edp:8, dbp:72, sbp:118, lvPeak:120, esp:106, pmin:4.5, kind:'', af:false, V0, edpvr:ed};
  }
  function drawWiggers(m) {
    const R = cWg; if (!R.size()) return; const ctx = R.ctx, W = R.W, Hh = R.H, e = H.sim().eng;
    ctx.fillStyle = '#05090c'; ctx.fillRect(0, 0, W, Hh);
    const rr = 60 / Math.max(m.hr || 60, 30), span = Math.min(4, Math.max(1.8, rr * 2.2)), t1 = e.t, t0 = t1 - span, N = Math.max(120, Math.floor(W / 2));
    const x0 = 34, w = W - x0 - 6, hP = Hh * 0.5, hV = Hh * 0.22, hE = Hh * 0.18, yP = 16, yV = yP + hP + 6, yE = yV + hV + 6;
    const pmax = Math.ceil(Math.max(140, m.lvPeak + 15) / 20) * 20;
    const X = t => x0 + (t - t0) / span * w;
    // phase shading
    let prev = null, sx = x0;
    const sh = {ivc:'rgba(255,179,77,.13)', ej:'rgba(255,90,90,.12)', ivr:'rgba(192,124,255,.13)', fill:'rgba(0,0,0,0)'};
    const ev = [];
    const S = [];
    for (let i = 0; i <= N; i++) { const t = t0 + span * i / N, ph = H.phase(t), q = H.pv(m, ph); S.push({t, ph:ph.ph, P:q.P, V:q.V, ao:e.art(t), la:e.wedge(t), ecg:e.ecg(t, 'II')});
      if (prev !== ph.ph) { if (prev) { ctx.fillStyle = sh[prev]; ctx.fillRect(sx, yP, X(t) - sx, Hh - yP - 4); ev.push({t, from:prev, to:ph.ph}); } prev = ph.ph; sx = X(t); } }
    ctx.fillStyle = sh[prev]; ctx.fillRect(sx, yP, x0 + w - sx, Hh - yP - 4);
    // grid + labels
    ctx.font = '10.5px system-ui,sans-serif'; ctx.fillStyle = '#9db6c0'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.strokeStyle = 'rgba(80,120,130,.25)';
    for (let p = 0; p <= pmax; p += pmax > 160 ? 40 : 20) { const y = yP + hP - p / pmax * hP; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); ctx.fillText(p, x0 - 3, y); }
    const line = (k, Y, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw || 2; ctx.beginPath(); S.forEach((s, i) => { const y = Y(s[k]); i ? ctx.lineTo(X(s.t), y) : ctx.moveTo(X(s.t), y); }); ctx.stroke(); };
    const YP = p => yP + hP - Math.max(-2, Math.min(pmax, p)) / pmax * hP;
    line('la', YP, '#ffd23c', 1.6); line('ao', YP, '#ff4d4d', 2); line('P', YP, '#5fe08a', 2.2);
    const vmax = Math.max(160, m.edv * 1.1), YV = v => yV + hV - v / vmax * hV;
    line('V', YV, '#38d6ff', 2);
    let emn = 1e9, emx = -1e9; S.forEach(s => { emn = Math.min(emn, s.ecg); emx = Math.max(emx, s.ecg); }); const er = Math.max(1.2, emx - emn);
    line('ecg', v => yE + hE - (v - emn) / er * hE, '#4cff7a', 1.4);
    // valve events and heart sounds
    ctx.font = '600 10.5px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    let lastX = -99; if (!m.arrest) for (const k of ev) { const x = X(k.t); let txt = '';
      if (k.to === 'ivc') txt = 'S1'; else if (k.to === 'ej') txt = 'AVO'; else if (k.to === 'ivr') txt = 'S2'; else if (k.to === 'fill') txt = 'MVO';
      if (x < x0 + 10 || x > W - 12) continue; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, yP); ctx.lineTo(x, Hh - 4); ctx.stroke(); ctx.setLineDash([]);
      if (x - lastX < 22) continue; lastX = x; ctx.fillStyle = /S1|S2/.test(txt) ? '#fff' : '#9fb4bd'; ctx.fillText(txt, x, 2); }
    ctx.textAlign = 'left'; ctx.font = '600 10.5px system-ui,sans-serif';
    ctx.fillStyle = '#ff4d4d'; ctx.fillText('Aorta', x0 + 4, yP + 2); ctx.fillStyle = '#5fe08a'; ctx.fillText('LV', x0 + 44, yP + 2); ctx.fillStyle = '#ffd23c'; ctx.fillText('LA', x0 + 66, yP + 2);
    ctx.fillStyle = '#38d6ff'; ctx.fillText('LV volume', x0 + 4, yV); ctx.fillStyle = '#4cff7a'; ctx.fillText('ECG II', x0 + 4, yE);
  }
  function cells(m, mw) {
    const f = (v, d = 0) => isFinite(v) ? (+v).toFixed(d) : '–';
    const rows = [['Stroke volume (forward)', f(m.fwd), 'ml', '60-100', m.fwd < 50 ? 'lo' : ''], ['LV total stroke volume', f(m.tsv), 'ml', m.rf ? 'includes leak' : 'same', ''],
      ['EDV', f(m.edv), 'ml', '100-160', m.edv > 180 ? 'hi' : m.edv < 90 ? 'lo' : ''], ['ESV', f(m.esv), 'ml', '35-65', m.esv > 80 ? 'hi' : ''],
      ['Ejection fraction', f(m.ef * 100), '%', '52-72', m.ef < 0.4 ? 'lo' : m.ef > 0.75 ? 'hi' : ''], ['LVEDP', f(m.edp), 'mmHg', '4-12', m.edp > 15 ? 'hi' : m.edp < 4 ? 'lo' : ''],
      ['Cardiac output', f(m.co, 1), 'L/min', '4-8', m.co < 4 ? 'lo' : m.co > 8 ? 'hi' : ''], ['Stroke work', f(m.sw), 'g·m', '~70-90', m.sw < 50 ? 'lo' : ''],
      ['Ea / Ees coupling', m.arrest ? '–' : f(m.Ea / m.Ees, 2), '', '0.5-1.0', m.Ea / m.Ees > 1.3 ? 'hi' : '']];
    if (m.grad) rows.push(['LV-aortic gradient', f(m.grad), 'mmHg', 'under 10', 'hi']);
    out.innerHTML = ''; rows.forEach(r => out.append(el('div', {class:'hcell ' + r[4]}, el('span', {}, r[0]), el('b', {}, r[1] + ' ', el('small', {}, r[2])), el('span', {}, 'normal ' + r[3]))));
    if (mw) { wiOut.style.display = ''; const d = (a, b, u, dd = 0) => `${(+a).toFixed(dd)} → <b>${(+b).toFixed(dd)}</b>${u}`;
      wiOut.innerHTML = `<b style="color:#5fe08a">${wiLabel || 'What if'}</b> (green dashed loop): stroke volume ${d(m.tsv, mw.tsv, ' ml')}, EF ${d(m.ef * 100, mw.ef * 100, '%')}, EDP ${d(m.edp, mw.edp, ' mmHg')}, peak LV pressure ${d(m.lvPeak, mw.lvPeak, ' mmHg')}.` + (wiOut.dataset.txt ? '<br>' + wiOut.dataset.txt : '') + '<br><span class="hsm">The case itself does not change: use Treat, Meds or Drips to treat the patient.</span>'; }
    else wiOut.style.display = 'none';
  }
  function teachText(m) {
    const s = [];
    if (m.arrest) return 'No effective beats, so there is no loop: the ventricle only quivers or sits still. Cardiac output depends on CPR until a perfusing rhythm returns.';
    if (m.kind === 'mr') s.push('Mitral regurgitation: the LV starts emptying backwards into the left atrium before the aortic valve opens, so there is no true isovolumic contraction (the right side of the loop leans left). A big total stroke volume, but much of it goes back into the LA; forward output is small. Afterload reduction helps.');
    if (m.kind === 'ar') s.push('Aortic regurgitation: blood leaks back from the aorta during relaxation, so the LV fills before the mitral valve opens (the left side of the loop leans right). Huge end-diastolic volume and a wide pulse pressure.');
    if (m.kind === 'vsd') s.push('Hole in the ventricular septum: part of every beat crosses the septum into the RV, so, like MR, volume falls before the aortic valve opens.');
    if (m.grad) s.push(`Outflow obstruction: the LV must generate about ${Math.round(m.grad)} mmHg more than the aorta to push blood out, so the loop is very tall while the arterial pressure stays normal or low.`);
    if (m.restrict) s.push('Stiff ventricle (diastolic dysfunction): the filling curve (EDPVR) is steep, so a small rise in volume makes pressure climb fast. Small EDV, high EDP: careful with fluids, and keep the rate slow enough to fill.');
    if (m.ef < 0.4 && !m.kind) s.push('Systolic failure: the end-systolic line is flat (weak contractility), so the loop is wide-bottomed and shifted right, with a large ESV and low EF. The LV runs on high filling pressures (Frank-Starling) and is very sensitive to afterload.');
    if (m.edv < 95 && !m.restrict) s.push('Underfilled: a small loop shifted left. Low preload limits stroke volume (Frank-Starling): fluids move the loop right and widen it.');
    if (m.Ea / m.Ees > 1.4 && !m.grad) s.push('High afterload relative to contractility (Ea/Ees over 1.4): the heart is working against a stiff, constricted arterial tree. Vasodilators or mechanical unloading widen the loop.');
    if (m.af) s.push('No atrial kick in AF: the last part of filling is missing, so EDV falls, especially in stiff ventricles.');
    if (m.dev.includes('iabp')) s.push('IABP: inflates in diastole (raises coronary perfusion) and deflates just before systole, lowering the pressure the LV must open the aortic valve against.');
    if (m.dev.includes('impella') || m.dev.includes('lvad') || m.mods.vad) s.push('A pump is drawing blood out of the LV continuously, so the loop is small and shifted left (unloaded LV): less wall stress and oxygen use.');
    if (m.dev.includes('ecmo')) s.push('VA-ECMO returns blood into the aorta, raising afterload: watch for a distended LV that cannot open its aortic valve (loop shifts right and up).');
    if (!s.length) s.push('A normal loop: EDV about 120 ml, ESV about 50 ml, stroke volume about 70 ml, EF about 60%, EDP under 12 mmHg. Try the what-if buttons below to see preload, afterload and contractility in action.');
    return s.join(' ');
  }
  function draw() {
    const m = H.model(); if (!m) return;
    const mw = wiOn ? H.model(WI) : null;
    drawPV(m, mw); drawWiggers(m);
    const sig = [m.id, m.edv | 0, m.esv | 0, m.edp | 0, mw ? (mw.edv | 0) + ':' + (mw.esv | 0) : '', wiLabel].join('|');
    if (sig !== lastSig) { lastSig = sig; cells(m, mw); teach.textContent = teachText(m); }
  }
  H.add({id:'pvbox', icon:'📈', label:'PV loop & Wiggers', title:'Pump: pressure-volume loop and Wiggers diagram', tip:'The left ventricle\'s pressure-volume loop and the cardiac cycle, live, with what-if preload, afterload and contractility',
    w:900, h:640, build, draw, onOpen:() => { lastSig = ''; }, fits:() => true});
})();
