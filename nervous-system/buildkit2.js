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
  return {mriSag, cordAx, discAx, ncs, tunnel, regionOf};
})();
