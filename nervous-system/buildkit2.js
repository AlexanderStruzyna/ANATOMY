// nervous-system/buildkit2.js: pictures for the nervous system case builder, drawn from the numbers of the build.
//   mriSag(c, o)   MRI of the spine from the side (fluid bright): cord injury signal, fracture, disc, at the chosen level
//   cordAx(c, o)   the spinal cord cut across, in color: which tracts the chosen syndrome destroys
//   discAx(c, o)   one spinal level cut across: slipped disc pressing on a root (o.film = gray MRI look, else color)
//   ncs(c, o)      nerve conduction traces across the trapped segment, healthy side beside the affected side
//   tunnel(c, o)   a nerve under a tight band, cut lengthwise: squeezed, myelin stripped, fibers dying by severity
window.NEUROCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, poly, rng, gy, TAU} = I, BG = '#141a20';
  const SEG = {C: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'T1', 'T2', 'T3'], T: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'], L: ['T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2']};
  const regionOf = lv => /^C/.test(lv) ? 'C' : /^T(1[12])$/.test(lv) || /^[LS]/.test(lv) ? 'L' : 'T';
  // o: {level: 'C5', kind: 'contusion'|'central'|'disc'|'none', frac (broken, shifted vertebra), ext (how many segments the signal spans), hema}
  function mriSag(c, o = {}) {
    const A = {}, reg = regionOf(o.level || 'C5'), seg = SEG[reg], n = seg.length, li = Math.max(0, seg.indexOf(o.level || 'C5')), lord = reg === 'T' ? -1 : 1;
    const y0 = 16, dy = (360 - 32) / n, xAt = t => 300 + lord * Math.sin(t * Math.PI) * 34 * (reg === 'T' ? 1 : 1) - (reg === 'L' ? 10 : 0);
    // soft tissue front and back
    c.fillStyle = gy(46); c.fillRect(0, 0, 640, 360); blob(c, 470, 180, 110, 200, gy(88), 'm', 0.04); blob(c, 150, 180, 120, 200, gy(70), 'f', 0.05);
    const P = t => { const x = xAt(t), y = y0 + t * (360 - 32); return [x, y]; };
    // canal: bright fluid, then the cord in it
    const canal = [], cord = []; const end = reg === 'L' ? (2.3 / n) : 1.02;
    for (let i = 0; i <= 24; i++) { const t = i / 24, p = P(t); canal.push([p[0] + 58, p[1]]); if (t <= end) cord.push([p[0] + 58, p[1]]); }
    sm(c, canal, gy(232), 30); if (reg === 'L') { for (let k = -2; k <= 2; k++) sm(c, canal.filter((_, i) => i / 24 > end - 0.02).map((p, i) => [p[0] + k * 4.5 + Math.sin(i * 0.5 + k) * 1.5, p[1]]), gy(120), 1.6); A.roots = canal[18]; }
    sm(c, cord, gy(118), 15); if (reg === 'L') { const e = cord[cord.length - 1]; el(c, e[0], e[1] + 4, 5, 10, gy(118)); A.conus = e; }
    A.csf = [canal[3][0] + 12, canal[3][1]]; A.cord = cord[Math.min(cord.length - 1, 5)];
    // vertebrae and discs
    seg.forEach((s, i) => { const t = (i + 0.5) / n, p = P(t), a = Math.atan2(P(t + 0.05)[1] - P(t - 0.05)[1], P(t + 0.05)[0] - P(t - 0.05)[0]) - Math.PI / 2, w = reg === 'C' ? 40 : reg === 'T' ? 50 : 62, h = dy * 0.7, hit = o.frac && i === li, sh = hit ? 9 : 0, sac = /^S/.test(s);
      c.save(); c.translate(p[0] + sh, p[1]); c.rotate(a + (hit ? 0.12 : 0)); c.fillStyle = gy(hit ? 196 : 150); c.strokeStyle = gy(60); c.lineWidth = 2;
      if (s === 'C1') { el(c, -8, 0, 9, 6, gy(150)); } else { c.beginPath(); if (hit) { c.moveTo(-w / 2, -h / 2 + 5); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2 - 5); } else c.rect(-w / 2, -h / 2, w * (sac ? 0.8 : 1), h); c.closePath(); c.fill(); c.stroke(); }
      if (hit) { ln(c, [[-w / 2 + 4, -2], [w / 2 - 4, 3]], 40, 2); }
      c.restore(); A['v' + s] = [p[0] - 6, p[1]]; if (i === li) A.vert = [p[0] - 8 + sh, p[1]];
      // disc below
      if (i < n - 1 && s !== 'C1' && !sac) { const q = P((i + 1) / n), bulge = o.kind === 'disc' && i === li; el(c, q[0], q[1], w / 2, dy * 0.13, gy(bulge ? 70 : 200), a + Math.PI / 2 - Math.PI / 2); if (bulge) { blob(c, q[0] + w / 2 + 6, q[1], 12, 9, gy(74), 'hd', 0.2); A.disc = [q[0] + w / 2 + 6, q[1]]; } }
      // spinous process
      const sp = [p[0] + 58 + 22, p[1]]; c.save(); c.translate(sp[0], sp[1]); c.rotate(0.5 * (reg === 'T' ? 1.3 : 0.6)); c.fillStyle = gy(140); c.fillRect(0, -5, reg === 'L' ? 46 : 36, 10); c.restore(); });
    // injury inside the cord
    const lp = P((li + 0.5) / n), cx = lp[0] + 58, cy = lp[1];
    if (o.kind === 'contusion') { const ext = (o.ext || 2) * dy * 0.5; el(c, cx, cy, 6.5, ext, gy(222)); if (o.hema) el(c, cx, cy, 3, ext * 0.4, gy(36)); A.lesion = [cx, cy]; el(c, cx + 2, cy, 11, ext * 1.1, null, 0, gy(150), 0); }
    if (o.kind === 'central') { el(c, cx, cy, 2.6, dy * 1.4, gy(214)); A.lesion = [cx, cy]; for (let k = -1; k <= 1; k++) { const q = P((li + 0.5 + k) / n); blob(c, q[0] + 30, q[1] + dy / 2, 9, 5, gy(150), 'os' + k, 0.3); } A.spur = [P((li + 0.5) / n)[0] + 30, cy + dy / 2]; }
    if (o.frac) { blob(c, lp[0] - 40, cy, 16, dy * 0.9, gy(150), 'pv', 0.2); A.swell = [lp[0] - 40, cy]; }
    A.label = [lp[0] - 70, cy]; return A;
  }

  // o: {syn: 'complete'|'incomplete'|'central'|'anterior'|'brown'|'posterior', side: 'R'|'L'}  (patient's right on the picture's left)
  function cordAx(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, cx = 320, cy = 184, syn = o.syn || 'complete', sd = o.side === 'L' ? 1 : -1;
    el(c, cx, cy, 218, 152, '#2a3640', 0, '#6a8494', 2); el(c, cx, cy, 196, 134, '#f1e6d8', 0, '#b9a48e', 3);
    // tracts as colored regions (both sides)
    const reg = (d, pts, col) => { poly(c, pts.map(p => [cx + d * p[0], cy + p[1]]), col); };
    for (const d of [-1, 1]) { reg(d, [[4, 20], [58, 38], [44, 124], [4, 130]], '#8fb7e8'); reg(d, [[84, -6], [168, -20], [176, 44], [96, 54]], '#f0a070'); reg(d, [[60, -64], [150, -80], [170, -32], [84, -20]], '#9fd69a'); reg(d, [[6, -130], [54, -120], [40, -44], [6, -30]], '#f0d070'); }
    // gray matter butterfly
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(cx, cy - 8); c.bezierCurveTo(cx + d * 30, cy - 30, cx + d * 62, cy - 96, cx + d * 86, cy - 84); c.bezierCurveTo(cx + d * 100, cy - 60, cx + d * 66, cy - 20, cx + d * 60, cy + 4); c.bezierCurveTo(cx + d * 66, cy + 40, cx + d * 82, cy + 104, cx + d * 66, cy + 112); c.bezierCurveTo(cx + d * 40, cy + 100, cx + d * 30, cy + 30, cx, cy + 12); } c.closePath(); c.fillStyle = '#b88a94'; c.fill(); c.strokeStyle = '#7a5a66'; c.lineWidth = 2; c.stroke(); el(c, cx, cy + 2, 4, 3, '#3a2a30');
    // the front of the cord is DOWN in this picture? No: by convention the back (dorsal) is up on the page.
    // damage mask
    c.save(); c.beginPath(); c.ellipse(cx, cy, 196, 134, 0, 0, TAU); c.clip(); c.fillStyle = 'rgba(40,10,14,.78)';
    if (syn === 'complete') c.fillRect(0, 0, 640, 360);
    if (syn === 'incomplete') { c.fillStyle = 'rgba(40,10,14,.55)'; c.fillRect(0, 0, 640, 360); }
    if (syn === 'central') { c.beginPath(); c.ellipse(cx, cy + 6, 116, 82, 0, 0, TAU); c.fill(); }
    if (syn === 'anterior') { c.fillRect(0, cy - 24, 640, 220); c.fillRect(0, 0, cx - 58, 360); c.fillRect(cx + 58, 0, 320, 360); }
    if (syn === 'posterior') c.fillRect(cx - 58, 0, 116, cy - 26);
    if (syn === 'brown') c.fillRect(sd < 0 ? 0 : cx, 0, 320, 360);
    c.restore();
    el(c, cx, cy + 148, 9, 9, '#c0202a'); A.asa = [cx, cy + 148]; for (const d of [-1, 1]) el(c, cx + d * 60, cy - 140, 6, 6, '#c0202a'); A.psa = [cx + 60, cy - 140];
    A.dc = [cx + 22, cy - 100]; A.cst = [cx + 130, cy - 50]; A.stt = [cx + 134, cy + 20]; A.ant = [cx + 30, cy + 80]; A.gray = [cx + 70, cy + 70]; A.dcR = [cx - 22, cy - 100]; A.cstR = [cx - 130, cy - 50]; A.sttR = [cx - 134, cy + 20];
    A.hit = syn === 'central' ? [cx, cy + 6] : syn === 'anterior' ? [cx, cy + 70] : syn === 'posterior' ? [cx, cy - 100] : syn === 'brown' ? [cx + sd * 100, cy] : [cx, cy];
    return A;
  }

  // o: {side: 'R'|'L', sev 0..1, central (big midline disc: cauda equina), film}
  function discAx(c, o = {}) {
    const A = {}, F = !!o.film, cx = 320, sd = o.side === 'L' ? 1 : -1, K = (col, g) => F ? gy(g) : col;
    if (!F) { c.fillStyle = BG; c.fillRect(0, 0, 640, 360); } else { c.fillStyle = gy(40); c.fillRect(0, 0, 640, 360); blob(c, cx, 190, 260, 170, gy(92), 'mm', 0.04); }
    for (const d of [-1, 1]) blob(c, cx + d * 150, 120, 60, 74, K('#8a3a34', 104), 'ps' + d, 0.08);   // psoas
    for (const d of [-1, 1]) blob(c, cx + d * 92, 300, 72, 44, K('#8a3a34', 100), 'es' + d, 0.08);    // back muscles
    // disc: ring and soft centre
    el(c, cx, 124, 112, 82, K('#d9c9a8', 64), 0, K('#8a7a5a', 40), 3); el(c, cx, 118, 62, 44, K('#9fc4d8', F ? 150 : 0));
    // bony ring behind
    c.strokeStyle = K('#e8e0cc', 30); c.lineWidth = 20; c.beginPath(); c.moveTo(cx - 74, 190); c.quadraticCurveTo(cx - 96, 262, cx, 280); c.quadraticCurveTo(cx + 96, 262, cx + 74, 190); c.stroke();
    for (const d of [-1, 1]) { el(c, cx + d * 100, 216, 26, 18, K('#e8e0cc', 34), d * 0.5); ln(c, [[cx + d * 96, 226], [cx + d * 170, 250]], K('#e8e0cc', 34), 16); } ln(c, [[cx, 284], [cx, 350]], K('#e8e0cc', 34), 16);
    // canal with fluid and roots
    el(c, cx, 228, 50, 36, K('#bfe1f2', 228)); const r = rng('rt'); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = Math.sqrt(r()); el(c, cx + Math.cos(a) * 36 * d, 232 + Math.sin(a) * 24 * d, 3, 3, K('#e8c84a', 120)); }
    A.canal = [cx, 236]; A.disc = [cx, 96]; A.ring = [cx + 100, 124];
    // roots leaving at each side
    for (const d of [-1, 1]) { sm(c, [[cx + d * 40, 214], [cx + d * 72, 196], [cx + d * 120, 186], [cx + d * 190, 196]], K('#e8c84a', 130), d === sd && !o.central ? 6 : 8); A[d < 0 ? 'rootR' : 'rootL'] = [cx + d * 150, 188]; }
    // the slipped part
    const sev = o.sev == null ? 0.8 : o.sev;
    if (o.central) { blob(c, cx, 208, 44, 22 + sev * 14, K('#9fc4d8', 60), 'hc', 0.15); c.strokeStyle = K('#5a8aa8', 40); c.lineWidth = 2; c.stroke(); A.hern = [cx, 206]; }
    else { blob(c, cx + sd * 50, 196, 22 + sev * 12, 14 + sev * 10, K('#9fc4d8', 60), 'hl', 0.18, sd * 0.5); c.strokeStyle = K('#5a8aa8', 40); c.lineWidth = 2; c.stroke(); A.hern = [cx + sd * 50, 196]; if (!F) { c.globalAlpha = 0.5; el(c, cx + sd * 76, 194, 18, 12, '#ff6a5a'); c.globalAlpha = 1; } A.pinch = [cx + sd * 78, 194]; }
    A.facet = [cx - sd * 100, 216]; A.spinous = [cx, 330]; return A;
  }

  // o: {sev 0..1, name, kind: 'demy'|'axon'}
  function ncs(c, o = {}) {
    c.fillStyle = '#0c1218'; c.fillRect(0, 0, 640, 360); const A = {}, sev = o.sev == null ? 0.6 : o.sev;
    c.strokeStyle = 'rgba(90,130,150,.25)'; c.lineWidth = 1; for (let x = 20; x < 640; x += 30) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x, 340); c.stroke(); } for (let y = 20; y < 350; y += 30) { c.beginPath(); c.moveTo(20, y); c.lineTo(620, y); c.stroke(); }
    const tr = (y, lat, amp, wide, col, key) => { c.beginPath(); for (let x = 40; x <= 600; x += 2) { const t = (x - 40) / 560 * 20, d = t - lat, w = 1.1 * wide, v = d > -w ? amp * (Math.exp(-((d - w * 0.5) ** 2) / (w * w * 0.18)) - 0.55 * Math.exp(-((d - w * 1.7) ** 2) / (w * w * 0.4))) : 0, yy = y - v * 46 - (Math.abs(t - 1) < 0.12 ? 22 : 0); x === 40 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); A[key] = [40 + (lat + wide * 0.55) / 20 * 560, y - amp * 46]; A[key + 'on'] = [40 + (lat - wide * 0.4) / 20 * 560, y + 6]; };
    tr(110, 3.4, 1, 1, '#7ee0a0', 'ok'); tr(270, 3.4 + sev * 3.6, 1 - sev * (o.kind === 'axon' ? 0.85 : 0.5), 1 + sev * 0.9, '#ffb04a', 'bad');
    A.stim = [40 + 1 / 20 * 560, 86]; return A;
  }

  // o: {sev 0..1}
  function tunnel(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, sev = o.sev == null ? 0.6 : o.sev, r = rng('tn'), sq = 1 - sev * 0.6;
    c.fillStyle = '#e8dcc0'; c.fillRect(0, 300, 640, 60); A.bone = [90, 328];
    // nerve outline, pinched in the middle
    const top = x => 150 + (1 - sq) * 62 * Math.exp(-(((x - 320) / 80) ** 2)), bot = x => 270 - (1 - sq) * 16 * Math.exp(-(((x - 320) / 80) ** 2));
    c.beginPath(); for (let x = 0; x <= 640; x += 8) c.lineTo(x, top(x)); for (let x = 640; x >= 0; x -= 8) c.lineTo(x, bot(x)); c.closePath(); c.fillStyle = '#f4e6b0'; c.fill(); c.strokeStyle = '#b89a4a'; c.lineWidth = 3; c.stroke();
    if (sev > 0.3) { c.globalAlpha = 0.5; blob(c, 200, 200, 60, 50, '#ffb0a0', 'sw', 0.1); c.globalAlpha = 1; A.swell = [190, 170]; }
    // fibers with myelin beads; stripped under the band; broken beyond it when severe
    for (let i = 0; i < 7; i++) { const f = (i + 0.5) / 7, dead = i < Math.round((sev - 0.55) * 14); for (let x = 6; x < 640; x += 22) { const y = top(x + 10) + (bot(x + 10) - top(x + 10)) * (0.12 + f * 0.76), under = Math.abs(x + 10 - 320) < 70 + sev * 30;
        if (dead && x > 300) { if (r() < 0.5) el(c, x + 10, y + (r() - 0.5) * 4, 4, 3, '#8a7a5a'); if (!A.dead) A.dead = [x + 60, y]; continue; }
        ln(c, [[x, y], [x + 22, y]], '#c9a04a', 1.5); if (!(under && sev > 0.25 && (i + x) % (sev > 0.6 ? 1 : 2) === 0)) el(c, x + 11, y, 9, 4.2, '#fff6d8', 0, '#c9a04a', 1); else if (!A.bare) A.bare = [x + 11, y]; } }
    // the band on top
    c.fillStyle = '#d8d0c0'; c.beginPath(); c.moveTo(250, 112); c.lineTo(390, 112); c.lineTo(384, top(320) + 2); c.lineTo(256, top(320) + 2); c.closePath(); c.fill(); c.strokeStyle = '#8a8272'; c.lineWidth = 2; c.stroke(); for (let x = 262; x < 384; x += 12) ln(c, [[x, 118], [x, top(320) - 2]], '#a8a090', 1.5);
    A.band = [320, 126]; A.nerve = [80, 200]; A.myelin = [540, top(540) + 24]; A.pinch = [320, top(320) + 14];
    ln(c, [[40, 96], [600, 96]], '#6fd3ff', 1.5); poly(c, [[600, 96], [588, 90], [588, 102]], '#6fd3ff'); A.dir = [520, 96];
    return A;
  }
  // o: {mode: 'demy' (patchy stripping along the whole length) | 'axon' (fibers broken up) | 'length' (dying back from the far end), sev}
  function fibers(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, sev = o.sev == null ? 0.6 : o.sev, mode = o.mode || 'demy', r = rng('fb' + mode);
    c.fillStyle = '#f4e6b0'; c.fillRect(0, 96, 640, 200); ln(c, [[0, 96], [640, 96]], '#b89a4a', 3); ln(c, [[0, 296], [640, 296]], '#b89a4a', 3);
    for (let i = 0; i < 8; i++) { const y = 112 + i * 24, reach = mode === 'length' ? 640 * (1 - sev * (0.3 + r() * 0.5)) : 640, gone = mode === 'axon' && r() < sev * 0.8, from = 60 + r() * 120;
      for (let x = 6; x < 640; x += 22) {
        if (x > reach || (gone && x > from)) { if (r() < 0.45) el(c, x + 10, y + (r() - 0.5) * 5, 4, 3, '#8a7a5a'); if (!A.dead) A.dead = [x + 30, y]; continue; }
        ln(c, [[x, y], [x + 22, y]], '#c9a04a', 1.5);
        if (mode === 'demy' && r() < sev * 0.6) { if (!A.bare && x > 80) A.bare = [x + 11, y]; if (r() < 0.35) { el(c, x + 11, y - 7, 7, 5, '#b48ad8', 0, '#7a52a8', 1); if (!A.mac && x > 220) A.mac = [x + 11, y - 7]; } }
        else { el(c, x + 11, y, 9, 4.2, '#fff6d8', 0, '#c9a04a', 1); if (!A.myelin && x < 60 && i > 4) A.myelin = [x + 11, y]; } } }
    A.nerve = [330, 104]; ln(c, [[40, 70], [600, 70]], '#6fd3ff', 1.5); poly(c, [[600, 70], [588, 64], [588, 76]], '#6fd3ff'); A.dir = [520, 70];
    c.fillStyle = '#9fb3c8'; c.font = '20px system-ui'; c.textAlign = 'left'; c.fillText('spinal cord end', 14, 330); c.textAlign = 'right'; c.fillText(mode === 'length' ? 'toes' : 'muscle end', 626, 330); c.textAlign = 'left';
    return A;
  }

  // o: {kind: 'mg'|'lems'|'botulism'|'op'}: ten shocks at 3 a second; second row = the same again straight after 10 seconds of hard effort
  function rns(c, o = {}) {
    c.fillStyle = '#0c1218'; c.fillRect(0, 0, 640, 360); const A = {}, k = o.kind || 'mg';
    c.strokeStyle = 'rgba(90,130,150,.25)'; c.lineWidth = 1; for (let x = 20; x < 640; x += 30) { c.beginPath(); c.moveTo(x, 20); c.lineTo(x, 340); c.stroke(); } for (let y = 20; y < 350; y += 30) { c.beginPath(); c.moveTo(20, y); c.lineTo(620, y); c.stroke(); }
    const train = (y, amps, col, key) => amps.forEach((a, i) => { const x = 70 + i * 56; c.beginPath(); for (let d = -18; d <= 30; d += 2) { const v = a * (Math.exp(-(d * d) / 40) - 0.5 * Math.exp(-((d - 13) ** 2) / 70)); d === -18 ? c.moveTo(x + d, y - v * 84) : c.lineTo(x + d, y - v * 84); } c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); if (i === 0) A[key + '1'] = [x, y - a * 84]; if (i === 3) A[key + '4'] = [x, y - a * 84]; });
    const rest = {mg: [1, .86, .76, .7, .7, .72, .74, .76, .77, .78], lems: [.2, .18, .17, .16, .16, .16, .17, .17, .17, .17], botulism: [.3, .29, .28, .27, .27, .27, .27, .27, .27, .27], op: [1, .78, .68, .7, .78, .85, .9, .93, .95, .96]}[k] || [];
    const after = {mg: [1, .96, .92, .9, .9, .9, .91, .91, .92, .92], lems: rest.map(() => .78), botulism: rest.map(() => .46)}[k];
    train(150, rest, '#ffb04a', 'a'); if (after) train(320, after, '#7ee0a0', 'b');
    c.fillStyle = '#9fb3c8'; c.font = '20px system-ui'; c.textAlign = 'left'; c.fillText('At rest, 3 shocks a second', 30, 44); if (after) c.fillText('Straight after 10 seconds of hard effort', 30, 214);
    return A;
  }

  // o: {kind: 'mg'|'lems'|'botulism'|'op'}: one nerve ending (top) on its muscle fiber (bottom)
  function junction(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, k = o.kind || 'mg', r = rng('nj' + k);
    const Y = (x, y, col, up) => { const d = up ? -1 : 1; ln(c, [[x, y], [x, y + 9 * d]], col, 2.5); ln(c, [[x, y + 9 * d], [x - 6, y + 16 * d]], col, 2.5); ln(c, [[x, y + 9 * d], [x + 6, y + 16 * d]], col, 2.5); };
    // nerve ending
    c.fillStyle = '#f4e6b0'; c.strokeStyle = '#b89a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(270, 0); c.lineTo(270, 34); c.quadraticCurveTo(110, 40, 110, 110); c.quadraticCurveTo(110, 172, 180, 172); c.lineTo(460, 172); c.quadraticCurveTo(530, 172, 530, 110); c.quadraticCurveTo(530, 40, 370, 34); c.lineTo(370, 0); c.closePath(); c.fill(); c.stroke(); A.end = [320, 20];
    // muscle with folds
    c.fillStyle = '#c96a5a'; c.fillRect(0, 232, 640, 128); c.fillStyle = BG; for (let x = 96; x < 560; x += 44) c.fillRect(x + 28, 232, 10, 30); A.musc = [60, 300];
    c.strokeStyle = 'rgba(120,40,30,.5)'; c.lineWidth = 2; for (let y = 286; y < 360; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); }
    // calcium channels on the ending
    for (let x = 170; x <= 470; x += 100) { c.fillStyle = k === 'lems' ? '#77808a' : '#ffd24a'; c.fillRect(x - 7, 164, 14, 12); if (k === 'lems') { Y(x, 180, '#ff7a7a', false); if (!A.ab) A.ab = [x, 190]; } if (!A.ca) A.ca = [x, 168]; }
    // vesicles
    for (let i = 0; i < 12; i++) { const x = 150 + (i % 6) * 68 + (r() - 0.5) * 14, y = 74 + (i / 6 | 0) * 44 + (r() - 0.5) * 10; el(c, x, y, 12, 12, '#6fd3ff', 0, '#2a7fa8', 1.5); if (i === 1) A.ves = [x, y]; }
    const fused = k === 'botulism' ? 0 : k === 'lems' ? 1 : 3;
    for (let i = 0; i < 3; i++) { const x = 220 + i * 100; if (i < fused) { c.fillStyle = '#6fd3ff'; c.beginPath(); c.arc(x, 172, 12, Math.PI, 0); c.fill(); if (!A.rel) A.rel = [x, 168]; } else { el(c, x, 156, 12, 12, '#6fd3ff', 0, '#2a7fa8', 1.5); if (k === 'botulism') { ln(c, [[x - 9, 166], [x + 9, 184]], '#ff5a4a', 3); ln(c, [[x + 9, 166], [x - 9, 184]], '#ff5a4a', 3); if (!A.cutp) A.cutp = [x, 176]; } } }
    // acetylcholine in the gap
    const n = {mg: 42, lems: 10, botulism: 0, op: 130}[k] || 42; for (let i = 0; i < n; i++) el(c, 150 + r() * 340, 182 + r() * 42, 2.6, 2.6, '#e8f6ff'); A.cleft = [560, 204];
    // the enzyme that clears it
    for (let x = 140; x < 520; x += 88) { poly(c, [[x, 214], [x + 7, 221], [x, 228], [x - 7, 221]], k === 'op' ? '#77808a' : '#c79bff'); if (k === 'op') { ln(c, [[x - 8, 213], [x + 8, 229]], '#ff5a4a', 3); } if (!A.ache) A.ache = [x, 221]; }
    // receptors on the crests of the folds
    let j = 0; for (let x = 96; x < 560; x += 44) for (const dx of [6, 20]) { const lost = k === 'mg' && j++ % 3 !== 0; if (lost) { Y(x + dx, 232, '#ff7a7a', true); if (!A.ab) A.ab = [x + dx, 222]; } else { c.fillStyle = '#7ee0a0'; c.fillRect(x + dx - 4, 226, 8, 10); if (!A.rec && x > 180) A.rec = [x + dx, 230]; } }
    return A;
  }

  // The patient faces you, so the patient's RIGHT is on the LEFT of the picture.
  // o: {cn: 3|4|5|6|7|12, side: 'R'|'L', pupil (third nerve: pupil blown)}
  function face(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, cn = o.cn || 7, q = o.side === 'L' ? 1 : -1, SK = '#e0b89a', SD = '#a8826a';
    el(c, 320, 176, 150, 172, SK, 0, SD, 2); el(c, 168, 180, 16, 34, SK, 0, SD, 2); el(c, 472, 180, 16, 34, SK, 0, SD, 2);
    for (const s of [-1, 1]) { const bad = s === q, x = 320 + s * 64, y = 150; let dx = 0, dy = 0, pr = 6, ry = 17, lid = 0;
      if (bad && cn === 3) { dx = s * 15; dy = 6; pr = o.pupil ? 11 : 6; lid = 0.58; }
      if (bad && cn === 4) { dy = -7; dx = -s * 3; }
      if (bad && cn === 6) dx = -s * 16;
      if (bad && cn === 7) ry = 21;
      el(c, x, y, 34, ry, '#fbfbf6', 0, SD, 1.5); c.save(); c.beginPath(); c.ellipse(x, y, 34, ry, 0, 0, TAU); c.clip(); el(c, x + dx, y + dy, 13, 13, '#5a7a9a'); el(c, x + dx, y + dy, pr, pr, '#0a0a0a');
      if (lid) { c.fillStyle = SK; c.fillRect(x - 36, y - ry - 2, 72, ry * 2 * lid + 2); ln(c, [[x - 34, y - ry + ry * 2 * lid], [x + 34, y - ry + ry * 2 * lid]], SD, 2); } c.restore();
      if (bad) { A.eye = [x + s * 50, y]; if (lid) A.lid = [x + s * 48, y - 16]; if (cn === 3) { A.pupil = [x + s * 48, y + 16]; delete A.eye; } }
      else A.okeye = [x + s * 50, y];
      const flat = bad && cn === 7; ln(c, [[x - 34, y - (flat ? 30 : 36)], [x, y - (flat ? 34 : 44)], [x + 34, y - (flat ? 30 : 36)]], '#6a4a3a', 5);
      if (!flat) for (const yy of [64, 80]) ln(c, [[x - 30, yy], [x, yy - 4], [x + 30, yy]], SD, 1.6); else A.brow = [x, 72]; }
    ln(c, [[320, 160], [308, 222], [332, 222]], SD, 2);
    const yl = 268 + (cn === 7 ? (q === -1 ? 14 : -6) : 0), yr = 268 + (cn === 7 ? (q === 1 ? 14 : -6) : 0);
    if (cn === 12) { el(c, 320, 272, 46, 22, '#5a1f24', 0, '#8a3a3a', 3); c.fillStyle = '#e07a86'; c.beginPath(); c.moveTo(296, 270); c.quadraticCurveTo(300 + q * 20, 318, 320 + q * 34, 326); c.quadraticCurveTo(346 + q * 30, 312, 344, 270); c.closePath(); c.fill(); c.strokeStyle = '#a84a58'; c.lineWidth = 2; c.stroke(); A.tongue = [320 + q * 30, 318]; for (let i = 0; i < 4; i++) ln(c, [[320 + q * (6 + i * 6), 282 + i * 6], [320 + q * (10 + i * 6), 290 + i * 6]], '#a84a58', 1.5); A.waste = [320 + q * 16, 294]; }
    else { c.strokeStyle = '#8a3a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(262, yl); c.quadraticCurveTo(320, 284, 378, yr); c.stroke(); if (cn === 7) { A.mouth = [320 + q * 58, q === -1 ? yl : yr]; ln(c, [[320 - q * 76, 226], [320 - q * 66, 262]], SD, 1.6); A.fold = [320 + q * 70, 240]; } }
    if (cn === 5) { c.globalAlpha = 0.45; blob(c, 320 + q * 78, 214, 46, 34, '#ff5a4a', 'tn', 0.12); c.globalAlpha = 1; A.zone = [320 + q * 78, 214]; ln(c, [[320 + q * 60, 190], [320 + q * 74, 206], [320 + q * 64, 212], [320 + q * 84, 236]], '#ffe14a', 3); A.trig = [320 + q * 44, 236]; el(c, 320 + q * 44, 236, 5, 5, '#ffe14a'); }
    c.fillStyle = '#9fb3c8'; c.font = '20px system-ui'; c.textAlign = 'left'; c.fillText("Patient's right", 12, 348); c.textAlign = 'right'; c.fillText("Patient's left", 628, 348); c.textAlign = 'left';
    return A;
  }

  // o: {part: 'upper'|'lower'|'pan'|'lumbar', avulsion}: the plexus as a wiring diagram, spinal cord on the left
  function plex(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, part = o.part || 'upper', OKC = '#f4e6b0', BAD = '#ff6a5a', WK = '#ffb04a';
    c.fillStyle = '#d8c8a0'; c.fillRect(14, 20, 30, 320); A.cord = [29, 180];
    const lum = part === 'lumbar';
    const roots = lum ? ['L2', 'L3', 'L4', 'L5', 'S1', 'S2'] : ['C5', 'C6', 'C7', 'C8', 'T1'], ry = i => lum ? 46 + i * 54 : 50 + i * 65;
    const mids = lum ? {lp: [300, 110], ls: [300, 270]} : {ut: [220, 82], mt: [220, 180], lt: [220, 278], lc: [400, 110], pc: [400, 180], mc: [400, 250]};
    const ends = lum ? {fem: [590, 70], obt: [590, 150], sci: [590, 270]} : {musc: [590, 60], ax: [590, 120], rad: [590, 180], med: [590, 240], uln: [590, 300]};
    const W = lum ? [['L2', 'lp'], ['L3', 'lp'], ['L4', 'lp'], ['L4', 'ls'], ['L5', 'ls'], ['S1', 'ls'], ['S2', 'ls'], ['lp', 'fem'], ['lp', 'obt'], ['ls', 'sci']]
      : [['C5', 'ut'], ['C6', 'ut'], ['C7', 'mt'], ['C8', 'lt'], ['T1', 'lt'], ['ut', 'lc'], ['ut', 'pc'], ['mt', 'lc'], ['mt', 'pc'], ['lt', 'mc'], ['lt', 'pc'], ['lc', 'musc'], ['lc', 'med'], ['pc', 'ax'], ['pc', 'rad'], ['mc', 'med'], ['mc', 'uln']];
    const badR = new Set(lum ? roots : part === 'upper' ? ['C5', 'C6'] : part === 'lower' ? ['C8', 'T1'] : roots), st = {};
    roots.forEach(k => st[k] = badR.has(k) ? 2 : 0);
    if (lum) { st.lp = 2; st.ls = 2; } else if (part === 'upper') st.ut = 2; else if (part === 'lower') st.lt = 2; else for (const k in mids) st[k] = 2;
    for (let pass = 0; pass < 3; pass++) for (const [a, b] of W) if (st[a] && !st[b]) st[b] = 1;
    const P = k => roots.includes(k) ? [60, ry(roots.indexOf(k))] : mids[k] || ends[k], col = k => st[k] === 2 ? BAD : st[k] === 1 ? WK : OKC;
    for (const [a, b] of W) { const p = P(a), q = P(b); c.strokeStyle = st[a] === 2 ? (st[b] === 2 ? BAD : WK) : st[a] === 1 && st[b] ? WK : OKC; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo((p[0] + q[0]) / 2, p[1], (p[0] + q[0]) / 2, q[1], q[0], q[1]); c.stroke(); }
    roots.forEach((k, i) => { const y = ry(i), b = badR.has(k); if (b && o.avulsion) { ln(c, [[44, y], [50, y - 6], [54, y + 6], [60, y]], BAD, 3); if (!A.avul) A.avul = [52, y]; } else ln(c, [[44, y], [60, y]], b ? BAD : OKC, 8); el(c, 60, y, 7, 7, col(k)); c.fillStyle = '#e8f0f8'; c.font = '20px system-ui'; c.textAlign = 'left'; c.fillText(k, 70, y - 12); if (b && !A.root) A.root = [60, y]; });
    for (const k in mids) { el(c, mids[k][0], mids[k][1], 9, 9, col(k)); A[k] = mids[k]; } for (const k in ends) { el(c, ends[k][0], ends[k][1], 9, 9, col(k)); A[k] = [ends[k][0] - 4, ends[k][1]]; }
    return A;
  }
  return {mriSag, cordAx, discAx, ncs, tunnel, regionOf, fibers, rns, junction, face, plex};
})();
