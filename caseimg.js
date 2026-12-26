// caseimg.js: pictures for the case builder (casebuild.js), shared by every simulator's buildkit: CT slices (neck, chest,
// belly, thigh, head), brain MRI (DWI), duplex ultrasound with a Doppler trace, plain X-rays, and the drawing helpers
// the kits use for their own cutaways. Each picture is drawn from the numbers of the build (size in cm, percent, side),
// so that it agrees with the report text and the 3D model. Drawings, not real scans.
// All pictures are drawn in a 640 x 360 space; names are in the numbered list under the picture, not on it.
// window.CASEIMG = {film, plain, ctNeck, ctAbd, ctChest, ctThigh, head, duplex, xray, ...helpers}
(() => {
  if (window.CASEIMG) return;
  const TAU = Math.PI * 2;
  const Sn = s => s === 'R' ? 'Right' : 'Left';
  const gy = v => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
  const el = (c, x, y, rx, ry, fill, rot = 0, stroke, lw = 2) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); if (fill != null) { c.fillStyle = typeof fill === 'number' ? gy(fill) : fill; c.fill(); } if (stroke != null) { c.strokeStyle = typeof stroke === 'number' ? gy(stroke) : stroke; c.lineWidth = lw; c.stroke(); } };
  const ln = (c, pts, col, lw = 2, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); c.strokeStyle = typeof col === 'number' ? gy(col) : col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
  const poly = (c, pts, col) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = typeof col === 'number' ? gy(col) : col; c.fill(); };
  const sm = (c, pts, col, lw, fill) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); if (fill) { c.closePath(); c.fillStyle = typeof fill === 'number' ? gy(fill) : fill; c.fill(); } if (col != null) { c.strokeStyle = typeof col === 'number' ? gy(col) : col; c.lineWidth = lw || 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); } };
  const rng = seed => { let s = 0; for (const ch of String(seed)) s = Math.imul(s ^ ch.charCodeAt(0), 16777619); s = s || 7; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const blob = (c, x, y, rx, ry, fill, seed, wob = 0.14, rot = 0, stroke, lw) => { const r = rng(seed), n = 26, ph = [r() * 6, r() * 6, r() * 6]; c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + wob * (Math.sin(a * 2 + ph[0]) * 0.5 + Math.sin(a * 3 + ph[1]) * 0.3 + Math.sin(a * 5 + ph[2]) * 0.2), px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
    c.closePath(); if (fill != null) { c.fillStyle = typeof fill === 'number' ? gy(fill) : fill; c.fill(); } if (stroke != null) { c.strokeStyle = typeof stroke === 'number' ? gy(stroke) : stroke; c.lineWidth = lw || 2; c.stroke(); } c.restore(); };
  // a picture drawn off screen in 640 x 360, softened and given scanner grain, then placed in the middle of the target
  function film(ctx, W, Hh, seed, draw, o = {}) {
    const hh = o.h || 360, cv = document.createElement('canvas'); cv.width = 640; cv.height = hh; const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 640, hh);
    if (hh !== 360) { c.save(); c.scale(1, hh / 360); draw(c); c.restore(); } else draw(c);   // o.h: a taller film (chest X-ray); the drawing is stretched to it
    if (o.soft !== 0 && !c.__real) { const k = o.soft || 1.7, s = document.createElement('canvas'); s.width = Math.round(640 / k); s.height = Math.round(hh / k); s.getContext('2d').drawImage(cv, 0, 0, s.width, s.height); c.imageSmoothingEnabled = true; c.drawImage(s, 0, 0, 640, hh); }
    const r = rng(seed + 'g'), a = o.grain == null ? 0.09 : o.grain; if (!c.__real) for (let i = 0; i < (o.n || 5200); i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${a * r()})`; c.fillRect(r() * 640, r() * hh, 2, 2); }
    if (c.__real) txt(c, c.__real === 'scan' ? 'Real scan' : 'Real scan, finding added', 320, hh - 8, {align: 'center', size: 16, w: 500, color: '#b9c7d2'});
    if (o.over) { if (hh !== 360) { c.save(); c.translate(0, 0); o.over(c, hh); c.restore(); } else o.over(c); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, Hh); ctx.drawImage(cv, 0, (Hh - hh) / 2, 640, hh);
  }
  const plain = (ctx, W, Hh, bg, draw) => { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh); ctx.save(); ctx.translate(0, (Hh - 360) / 2); draw(ctx); ctx.restore(); };
  // text on a picture is drawn larger on a phone, where the 640-wide picture is shown at about half size (13 px rule)
  const big = () => (window.innerWidth < 600 ? 1.4 : 1);
  const txt = (c, t, x, y, o = {}) => { const k = big(), fs = (o.size || 20) * k; if (k > 1) { if (y < 60) y += 8; } c.save(); c.font = `${o.w || 600} ${fs}px system-ui,-apple-system,sans-serif`; c.textAlign = o.align || 'left'; if (o.plate !== 0) { const m = c.measureText(t).width + 12; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(o.align === 'right' ? x - m + 6 : o.align === 'center' ? x - m / 2 : x - 6, y - fs - 1, m, fs + 8); } c.fillStyle = o.color || '#dff3ff'; c.fillText(t, x, y); c.restore(); };
  const corner = (c, a, b) => { txt(c, a, 10, 26, {w: 700}); if (b) txt(c, b, 630, 26, {align: 'right', color: '#ffe08a'}); txt(c, 'R', 10, 352, {color: '#9fd6ff'}); txt(c, 'L', 630, 352, {align: 'right', color: '#9fd6ff'}); };
  const M = (x, y, n, d, to) => ({x: x / 640, y: y / 360, n, d, ...(to ? {to: [to[0] / 640, to[1] / 360]} : {})});
  const r1 = x => Math.round(x * 10) / 10;
  // radiology view: the patient's LEFT is on the right of the picture
  const px = (s, d) => 320 + (s === 'L' ? 1 : -1) * d;

  // =================================================================== CT slices
  function staplesAx(c, x, y, n = 1) { for (let i = 0; i < n; i++) { el(c, x + i * 7, y, 3, 2.2, 255); c.save(); c.globalAlpha = 0.35; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI + 0.3; ln(c, [[x - Math.cos(a) * 26, y - Math.sin(a) * 26], [x + Math.cos(a) * 26, y + Math.sin(a) * 26]], k % 2 ? 235 : 0, 1.2); } c.restore(); } }
  // real slices (realscan.js) take the place of these drawings as soon as they have loaded; same options, same anchors
  const real = (k, c, o) => window.RealScan ? window.RealScan[k](c, o) : null;
  // neck at the level of the thyroid; 21 px = 1 cm
  function ctNeck(c, o) {
    const R = real('neck', c, o); if (R) return R;
    const s = o.side, sh = (o.shift || 0) * 2.1 * (s === 'L' ? -1 : 1);   // the windpipe is pushed away from the side of the blood
    el(c, 320, 185, 150, 128, 62, 0, 150, 3);                                   // skin and fat
    for (const d of [-1, 1]) { el(c, 320 + d * 78, 150, 30, 50, 118, d * 0.5); el(c, 320 + d * 62, 262, 54, 28, 112, d * -0.2); el(c, 320 + d * 100, 228, 26, 40, 110, d * 0.3); }   // sternocleidomastoid, deep neck muscles
    el(c, 320, 238, 34, 28, 228, 0, 250, 3); poly(c, [[300, 262], [340, 262], [352, 286], [320, 306], [288, 286]], 220); el(c, 320, 276, 11, 9, 70);   // vertebra, canal
    for (const d of [-1, 1]) ln(c, [[320 + d * 30, 268], [320 + d * 58, 278]], 222, 8);
    el(c, 320 + sh, 150, 19 - Math.abs(o.narrow || 0), 21, 4, 0, 130, 3);                               // windpipe
    el(c, 320 + sh * 0.6, 186, 12, 7, 105);                                                            // food pipe
    for (const d of [-1, 1]) el(c, 320 + sh + d * 30, 158, 13, 22, 168, d * -0.15);                    // thyroid lobes
    const A = {}; for (const d of [-1, 1]) { const side = d === 1 ? 'L' : 'R', k = side === s ? (o.push || 0) : 0, ax = 320 + sh * 0.5 + d * (54 + k), ay = 180 + k * 0.5;
      el(c, ax + d * 20, ay - 6, 15, 12, side === s && o.ijFlat ? 110 : 205);                          // jugular vein
      el(c, ax, ay, 9.5, 9.5, side === s && o.icaOff ? 92 : 245, 0, side === s && o.patch ? 250 : null, 2); A[side] = [ax, ay]; }
    if (o.hema) { const r = o.hema * 10.5, hx = px(s, 62), hy = 150; blob(c, hx, hy, r * 1.05, r * 0.9, 132, o.seed + 'h', 0.16); blob(c, hx + 4, hy - 3, r * 0.5, r * 0.4, 152, o.seed + 'h2', 0.3); if (o.active) blob(c, hx - 6, hy + 8, 7, 5, 250, o.seed + 'x', 0.4); A.h = [hx, hy]; }
    if (o.coll) { const hx = px(s, 84), hy = 122; blob(c, hx, hy, 24, 16, 78, o.seed + 'c', 0.2, 0, 190, 3); if (o.gas) for (const g of [[-6, -4, 4], [6, 2, 3], [0, 5, 2.4]]) el(c, hx + g[0], hy + g[1], g[2], g[2], 0); A.c = [hx, hy]; }
    if (o.staples) staplesAx(c, px(s, 106), 96, 1);
    return A;
  }
  // belly below the kidney arteries; 10.5 px = 1 cm
  function ctAbd(c, o) {
    const R = real('abd', c, o); if (R) return R;
    const A = {};
    el(c, 320, 185, 190, 132, 58, 0, 150, 3); el(c, 320, 185, 168, 112, 112); el(c, 320, 183, 156, 101, 52);                   // skin, fat, muscle wall, fat inside
    if (o.upper) { blob(c, 222, 150, 86, 70, 128, 'liv', 0.1, -0.2); blob(c, 432, 170, 30, 46, 126, 'spl', 0.1, 0.3); el(c, 388, 132, 44, 26, 96, 0.2, 130, 3); el(c, 388, 132, 34, 17, 24, 0.2); }
    else { const r = rng(o.seed + 'b'); for (let i = 0; i < 13; i++) { const a = -Math.PI * (0.08 + 0.84 * r()), d = 0.35 + r() * 0.5, bx = 320 + Math.cos(a) * 140 * d, by = 150 + Math.sin(a) * 62 * d, rr = 13 + r() * 8; if (o.sac && Math.hypot(bx - 336, by - 200) < o.sac * 5.3 + rr) continue; el(c, bx, by, rr, rr * 0.8, 118, r() * 3); el(c, bx, by, rr * 0.62, rr * 0.45, r() < (o.ileus ? 0.9 : 0.4) ? 8 : 78, r() * 3); } }
    el(c, 320, 262, 34, 26, 226, 0, 250, 3); poly(c, [[302, 284], [338, 284], [348, 304], [320, 322], [292, 304]], 216); el(c, 320, 296, 10, 8, 66);   // vertebra
    for (const d of [-1, 1]) { el(c, 320 + d * 54, 262, 22, 30, 116, d * 0.15); el(c, 320 + d * 74, 300, 46, 22, 112, d * -0.1); }                              // psoas, back muscles
    for (const d of [-1, 1]) { const side = d === 1 ? 'L' : 'R', kx = 320 + d * 112 + (o.rph && side === 'L' ? -16 : 0), ky = 238 - (o.rph && side === 'L' ? 22 : 0); el(c, kx, ky, 26, 36, o.contrast ? 190 : 120, d * 0.3); el(c, kx - d * 9, ky, 9, 14, 70, d * 0.3); A['k' + side] = [kx, ky];
      if (o.infarct === side) poly(c, [[kx - d * 2, ky], [kx + d * 26, ky - 22], [kx + d * 30, ky + 8]], 92); }
    // descending (left) and ascending (right) colon
    for (const d of [-1, 1]) { const side = d === 1 ? 'L' : 'R', cx = 320 + d * 140, cy = 190, th = o.colon && side === 'L'; if (th) { c.save(); c.globalAlpha = 0.5; blob(c, cx, cy, 30, 34, 100, o.seed + 'st', 0.25); c.restore(); } el(c, cx, cy, 17, 20, th ? 150 : 120); el(c, cx, cy, th ? 6 : 12, th ? 8 : 15, th ? 60 : 10); A['c' + side] = [cx, cy]; }
    const ax = 336, ay = 222; A.ao = [ax, ay];
    el(c, 292, 226, 15, o.ivcFlat ? 5 : 11, o.ivcClot ? 100 : (o.contrast ? 200 : 110), 0, o.ivcClot ? 215 : null, 3); A.ivc = [292, 226];   // inferior vena cava
    if (o.rph) { blob(c, 420, 236, 76, 58, 128, o.seed + 'r', 0.2, 0.25); blob(c, 404, 228, 36, 26, 146, o.seed + 'r2', 0.3); if (o.active) blob(c, 372, 222, 12, 7, 250, o.seed + 'r3', 0.4); A.rph = [424, 240]; }
    if (o.sac) { const r = o.sac * 5.25, cy = ay - r + 14; A.sac = [ax, cy, r];
      el(c, ax, cy, r, r * 0.94, o.contrast ? 104 : 96, 0, 236, 2.5);                                            // wall with calcium and the old clot lining it
      const rc = rng(o.seed + 'ca'); for (let i = 0; i < 7; i++) { const a = rc() * TAU; el(c, ax + Math.cos(a) * r, cy + Math.sin(a) * r * 0.94, 4 + rc() * 4, 2, 252, a + 1.57); }
      if (o.graft === 'evar') { for (const d of [-1, 1]) { el(c, ax + d * 9, cy + 2, 8, 8, 246, 0, 255, 2); } A.g = [ax, cy];
        if (o.leak === 2) { blob(c, ax + 6, cy + r * 0.62, r * 0.3, r * 0.16, 240, o.seed + 'e', 0.3); A.leak = [ax + 6, cy + r * 0.62]; }
        if (o.leak === 1) { blob(c, ax - r * 0.45, cy - r * 0.2, r * 0.26, r * 0.5, 240, o.seed + 'e', 0.3, 0.3); A.leak = [ax - r * 0.45, cy - r * 0.2]; } }
      else if (o.graft === 'open') { el(c, ax, cy + 2, 10, 10, 244, 0, 255, 2); A.g = [ax, cy]; }
      else { const lr = Math.max(9, r * (o.clotFrac == null ? 0.62 : 1 - o.clotFrac)); el(c, ax + r * 0.12, cy - r * 0.1, lr, lr * 0.95, o.contrast ? 244 : 110); A.lum = [ax + r * 0.12, cy - r * 0.1]; }
    } else if (o.flap) { el(c, ax, ay, 15, 15, 232); el(c, ax + 4, ay + 3, 9, 10, 178); ln(c, [[ax - 6, ay - 13], [ax - 2, ay], [ax - 5, ay + 13]], 60, 2); }
    else if (o.graft === 'open') { el(c, ax, ay, 16, 15, 100, 0, 200, 2); el(c, ax, ay, 9, 9, 244); A.g = [ax, ay]; }
    else el(c, ax, ay, o.aoR || 11, o.aoR || 11, o.aoOff ? 96 : (o.contrast ? 244 : 112), 0, o.calc ? 250 : null, 2);
    if (o.sma) { el(c, ax - 6, ay - 44, 7, 7, o.sma === 'off' ? 96 : 240); if (o.sma === 'part') el(c, ax - 6, ay - 44, 5, 5, 100); A.sma = [ax - 6, ay - 44]; el(c, ax - 30, ay - 46, 10, 9, o.smv === 'off' ? 96 : 200, 0, o.smv === 'off' ? 220 : null, 2); A.smv = [ax - 30, ay - 46]; }
    if (o.pv) { sm(c, [[300, 150], [270, 140], [236, 142], [206, 150]], o.pv === 'off' ? 92 : 214, 13); A.pv = [256, 141]; }
    if (o.gasWall) { const r = rng(o.seed + 'gw'); for (let i = 0; i < 16; i++) { const a = -Math.PI * r(); el(c, 300 + Math.cos(a) * 60, 150 + Math.sin(a) * 34, 2.2, 2.2, 0); } A.gw = [262, 128]; }
    if (o.free) { blob(c, 196, 204, 22, 50, o.free === 'blood' ? 138 : 84, o.seed + 'f', 0.2, 0.3); blob(c, 452, 196, 20, 48, o.free === 'blood' ? 138 : 84, o.seed + 'f2', 0.2, -0.3); A.free = [196, 204]; }
    if (o.defect) { poly(c, [[300, 74], [340, 74], [336, 96], [304, 96]], 52); el(c, 320, 78, 20, 11, 118); el(c, 320, 78, 12, 6, 20); A.def = [320, 80]; }
    if (o.staples) staplesAx(c, 320, 54, 1);
    return A;
  }
  // chest at the level where the lung artery divides; 9.5 px = 1 cm
  function ctChest(c, o) {
    const R = real('chest', c, o); if (R) return R;
    const A = {};
    el(c, 320, 185, 196, 130, 60, 0, 150, 3); el(c, 320, 185, 178, 114, 116);
    for (const d of [-1, 1]) { blob(c, 320 + d * 96, 182, 72, 94, 6, 'lung' + d, 0.06, d * 0.1); const r = rng('lv' + d); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = r() * 0.85; el(c, 320 + d * 96 + Math.cos(a) * 60 * q, 182 + Math.sin(a) * 80 * q, 1 + r() * 2.2, 1 + r() * 1.4, 150); } }
    blob(c, 320, 176, 62, 78, 96, 'med', 0.05);                                                      // mediastinum
    el(c, 320, 272, 30, 24, 226, 0, 250, 3); el(c, 320, 300, 10, 8, 66); el(c, 320, 82, 26, 9, 222);   // vertebra, breastbone
    for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { const a = Math.PI * (0.1 + i * 0.13); el(c, 320 + d * Math.sin(a) * 186, 190 - Math.cos(a) * 120, 5, 12, 226, d * (a - 1.57)); }
    const ascR = (o.ascCm || 3.2) * 4.75, dR = (o.dtaCm || 2.5) * 4.75;
    const ax = 292, ay = 150, dx = 362, dy = 244; A.asc = [ax, ay]; A.dta = [dx, dy];
    if (o.pcard) { blob(c, 320, 176, 80, 88, o.pcard === 'blood' ? 136 : 80, 'pc', 0.05); blob(c, 320, 176, 62, 76, 96, 'med', 0.05); A.pc = [392, 150]; }
    sm(c, [[336, 160], [356, 150], [392, 158], [420, 176]], 222, 15); sm(c, [[336, 160], [310, 176], [262, 184], [232, 190]], 222, 15); el(c, 338, 152, 17, 17, 222); A.pa = [338, 152]; A.lpa = [396, 160]; A.rpa = [268, 184];
    if (o.pe) { sm(c, [[352, 152], [384, 158], [408, 170]], 96, 8); if (o.pe === 'big') sm(c, [[324, 166], [296, 178], [258, 186]], 96, 8); }
    el(c, 258, 150, 10, 12, 205); A.svc = [258, 150];
    el(c, ax, ay, ascR, ascR, 240, 0, 250, 2); el(c, dx, dy, dR, dR, 240, 0, 250, 2);
    if (o.flapAsc) { el(c, ax + ascR * 0.28, ay + ascR * 0.2, ascR * 0.66, ascR * 0.7, 182); sm(c, [[ax - ascR * 0.2, ay - ascR * 0.92], [ax - ascR * 0.42, ay], [ax - ascR * 0.1, ay + ascR * 0.94]], 50, 2.5); }
    if (o.flapDta) { el(c, dx + dR * 0.3, dy + dR * 0.15, dR * 0.62, dR * 0.7, 182); sm(c, [[dx - dR * 0.1, dy - dR * 0.94], [dx - dR * 0.4, dy], [dx - dR * 0.05, dy + dR * 0.95]], 50, 2.5); }
    if (o.clotDta) { el(c, dx + dR * 0.25, dy + dR * 0.1, dR * 0.72, dR * 0.78, 100); }
    if (o.hemoL) { blob(c, 440, 262, 60, 34, 132, 'hl', 0.2, -0.5); A.hemo = [440, 262]; }
    return A;
  }
  // one thigh at the groin crease, or lower; 17 px = 1 cm. `s` decides which way the inner side faces
  function ctThigh(c, o) {
    const R = real('thigh', c, o); if (R) return R;
    const A = {}, m = o.side === 'L' ? -1 : 1, X = d => 320 + m * d;        // m: the inner side of a LEFT thigh is toward the middle of the picture (its left)
    el(c, 320, 190, 196, 148, 60, 0, 150, 3);
    blob(c, X(-18), 200, 150, 112, 114, 'th', 0.06);                           // muscle mass
    for (const [dx, dy, a] of [[-60, 150, 0.5], [30, 250, -0.3], [-90, 240, 0.2], [60, 150, -0.6]]) ln(c, [[X(dx) - 50 * Math.cos(a), dy - 50 * Math.sin(a)], [X(dx) + 50 * Math.cos(a), dy + 50 * Math.sin(a)]], 78, 2.5);
    el(c, X(-34), 214, 30, 30, 232, 0, 252, 4); el(c, X(-34), 214, 15, 15, 92); A.fem = [X(-34), 214];   // thigh bone
    const ax = X(72), ay = 128; A.a = [ax, ay]; A.v = [X(98), 140];
    el(c, X(98), 140, 15, 12, o.vClot ? 96 : 200, 0, o.vClot ? 222 : null, 3);
    if (o.graft) { el(c, ax, ay, 13, 13, o.aOff ? 96 : 244, 0, 255, 3); } else el(c, ax, ay, 11, 11, o.aOff ? 96 : 244, 0, o.calc ? 252 : null, 2.5);
    el(c, X(50), 150, 6, 6, o.aOff ? 150 : 240);                                // deep thigh artery
    if (o.vClot && o.swell) { c.save(); c.globalAlpha = 0.35; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; ln(c, [[320 + Math.cos(a) * 170, 190 + Math.sin(a) * 124], [320 + Math.cos(a) * 190, 190 + Math.sin(a) * 142]], 120, 2); } c.restore(); }
    if (o.hema) { const r = o.hema * 9; blob(c, X(84), 96 + r * 0.2, r * 1.2, r * 0.85, 134, o.seed + 'h', 0.16); blob(c, X(80), 96, r * 0.5, r * 0.35, 152, o.seed + 'h2', 0.3); A.h = [X(84), 96 + r * 0.2]; if (o.active) { blob(c, X(78), 112, 9, 6, 250, o.seed + 'x', 0.4); A.x = [X(78), 112]; } }
    if (o.psa) { const r = o.psa * 9; el(c, X(92), 92, r, r * 0.9, 110, 0, 170, 2); el(c, X(92), 92, r * 0.66, r * 0.6, 246); ln(c, [[X(84), 108], [X(76), 120]], 246, 4); A.psa = [X(92), 92]; }
    if (o.coll) { blob(c, X(86), 92, 34, 20, o.coll === 'lymph' ? 74 : 84, o.seed + 'c', 0.18, 0, o.coll === 'lymph' ? 96 : 200, o.coll === 'lymph' ? 1.5 : 3.5); A.c = [X(86), 92];
      if (o.gas) for (const g of [[-10, -6, 4.5], [8, -2, 3.2], [0, 6, 2.6], [16, 5, 2]]) el(c, X(86) + g[0], 92 + g[1], g[2], g[2], 0);
      if (o.deep) { blob(c, ax, ay, 26, 24, 84, o.seed + 'd', 0.2, 0, 190, 3); el(c, ax, ay, 12, 12, 244, 0, 255, 3); el(c, ax + 15, ay - 12, 3.5, 3.5, 0); el(c, ax - 16, ay + 9, 2.6, 2.6, 0); c.save(); c.globalAlpha = 0.45; blob(c, X(80), 112, 60, 44, 98, o.seed + 'st', 0.3); c.restore(); el(c, ax, ay, 12, 12, 244, 0, 255, 3); } }
    if (o.staples) staplesAx(c, X(86), 58, 1);
    return A;
  }
  // head: 'ct' or 'dwi'
  function head(c, o) {
    const R = real('head', c, o); if (R) return R;
    const A = {}, mri = o.mode === 'dwi', s = o.side, d = s === 'L' ? 1 : -1;
    if (!mri) el(c, 320, 182, 132, 160, 240, 0, 255, 3);
    el(c, 320, 182, mri ? 128 : 122, mri ? 156 : 150, mri ? 58 : 104);
    if (!mri) { const r = rng('sul'); for (let i = 0; i < 40; i++) { const a = r() * TAU, q = 0.86 + r() * 0.1; if (o.efface && Math.cos(a) * d > 0.2) continue; ln(c, [[320 + Math.cos(a) * 122 * q, 182 + Math.sin(a) * 150 * q], [320 + Math.cos(a) * 122 * (q - 0.12), 182 + Math.sin(a) * 150 * (q - 0.12)]], 70, 2.5); } }
    ln(c, [[320, 36], [320, 328]], mri ? 30 : 150, 2);
    const shift = (o.shift || 0) * -d * 2.4;
    for (const k of [-1, 1]) { const sq = (o.efface && k === d) ? 0.55 : 1; sm(c, [[320 + shift + k * 8, 150], [320 + shift + k * 26 * sq, 132], [320 + shift + k * 30 * sq, 160], [320 + shift + k * 16, 196], [320 + shift + k * 34 * sq, 232], [320 + shift + k * 22, 240]], mri ? 20 : 40, 9 * sq); }
    if (o.mca) { const f = o.mca; c.save(); c.beginPath(); c.ellipse(320, 182, mri ? 124 : 118, mri ? 152 : 146, 0, 0, TAU); c.clip(); c.beginPath(); c.rect(d === 1 ? 344 : 0, 0, 296, 360); c.clip();
      blob(c, 320 + d * 96, 180, 78 * f + 14, 112 * f, mri ? 240 : 78, o.seed + 'mca', 0.16); if (mri) { const q = rng(o.seed + 'mq'); c.globalAlpha = 0.5; for (let i = 0; i < 26; i++) el(c, 320 + d * (40 + q() * 80), 182 + (q() - 0.5) * 190 * f, 5 + q() * 9, 4 + q() * 7, 200 + q() * 55); } c.restore(); A.inf = [320 + d * 80, 182]; }
    if (o.dots) { const r = rng(o.seed + 'dots'); for (let i = 0; i < 9; i++) el(c, 320 + d * (30 + r() * 84), 182 + (r() - 0.5) * 190, 3 + r() * 5, 3 + r() * 4, mri ? 246 : 80); A.inf = [320 + d * 76, 150]; }
    if (o.ich) { const r = o.ich * 9; blob(c, 320 + d * 56, 176, r, r * 0.86, 232, o.seed + 'ich', 0.2); c.save(); c.globalAlpha = 0.5; blob(c, 320 + d * 56, 176, r + 9, r * 0.86 + 9, null, o.seed + 'ich', 0.2, 0, 64, 7); c.restore(); A.ich = [320 + d * 56, 176]; }
    if (o.edema) { c.save(); c.globalAlpha = 0.55; blob(c, 320 + d * 70, 214, 44, 58, 76, o.seed + 'ed', 0.3); c.restore(); A.ed = [320 + d * 70, 214]; }
    return A;
  }

  // =================================================================== ultrasound (duplex)
  // top: the gray picture with the color box; bottom: the Doppler trace. o.mode: 'art' | 'vein' | 'psa' | 'coll' | 'hema' | 'avf'
  function duplex(ctx, W, Hh, o, G) {
    film(ctx, W, Hh, o.seed, c => {
      const r = rng(o.seed + 'sp'); for (let j = 0; j < 232; j += 3) for (let i = 30; i < 610; i += 3) { const fan = 1 - Math.abs(i - 320) / 420, v = (18 + r() * r() * 120) * fan * (0.75 + 0.25 * Math.sin(j / 19 + i / 90)); c.fillStyle = gy(v); c.fillRect(i, j + 4, 3, 3); }
      for (const y of [52, 96, 188]) sm(c, [[30, y], [200, y + 6], [420, y - 5], [610, y + 3]], 150, 1.6);          // tissue planes
      const cy = 140, hw = o.hw || 20, Y = x => cy + Math.sin((x - 60) / 520 * Math.PI) * -7;
      if (o.mode === 'vein') {            // across the vessels, two halves: resting, and pressed with the probe
        for (const [x0, press] of [[170, 0], [470, 1]]) { el(c, x0 - 34, 128, 17, press ? 16 : 17, 6, 0, 200, 2.5); c.save(); c.globalAlpha = 0.9; el(c, x0 - 34, 128, 13, 12, '#c8201c'); c.restore();
          const squash = press ? (o.clot ? 0.94 : 0.12) : 1; el(c, x0 + 22, 134, 25, 23 * squash, o.clot ? 74 : 6, 0, 190, 2.5); if (o.clot) { const q = rng(o.seed + 'cl' + press); for (let i = 0; i < 50; i++) el(c, x0 + 22 + (q() - 0.5) * 36, 134 + (q() - 0.5) * 30, 1.6, 1.6, 100 + q() * 50); if (o.partial && !press) { c.save(); c.globalAlpha = 0.9; el(c, x0 + 34, 124, 7, 5, '#2450c8'); c.restore(); } } else if (!press) { c.save(); c.globalAlpha = 0.9; el(c, x0 + 22, 134, 20, 18, '#2450c8'); c.restore(); } }
        ln(c, [[320, 8], [320, 232]], 190, 2);
      } else {
        // the vessel lengthwise
        const top = [], bot = []; for (let x = 30; x <= 610; x += 10) { let k = 1; if (o.bulge) k = 1 + (o.bulge - 1) * Math.exp(-Math.pow((x - 320) / 90, 2)); top.push([x, Y(x) - hw * k]); bot.push([x, Y(x) + hw * k]); }
        c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); bot.slice().reverse().forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = gy(o.off ? 62 : 5); c.fill();
        if (o.off) { const q = rng(o.seed + 'th'); for (let i = 0; i < 260; i++) { const x = (o.offFrom || 30) + q() * (610 - (o.offFrom || 30)); el(c, x, Y(x) + (q() - 0.5) * hw * 1.7, 2, 1.6, 70 + q() * 60); } if (o.offFrom) { c.fillStyle = gy(5); c.beginPath(); c.moveTo(30, Y(30) - hw); c.lineTo(o.offFrom, Y(o.offFrom) - hw); c.quadraticCurveTo(o.offFrom + (o.menis ? 26 : -4), cy, o.offFrom, Y(o.offFrom) + hw); c.lineTo(30, Y(30) + hw); c.closePath(); c.fill(); } }
        ln(c, top, 215, 3); ln(c, bot, 215, 3);
        // color box
        const bx0 = o.off && !o.offFrom ? 0 : 150, bx1 = o.off ? (o.offFrom ? o.offFrom - 6 : 0) : 500;
        const lum = x => { let n = 1; if (o.pct) n = 1 - (o.pct / 100) * Math.exp(-Math.pow((x - 320) / 34, 2)); return n; };
        if (bx1 > bx0) { c.save(); c.beginPath(); for (let x = bx0; x <= bx1; x += 6) { const k = o.bulge ? 1 + (o.bulge - 1) * Math.exp(-Math.pow((x - 320) / 90, 2)) : 1; c.lineTo(x, Y(x) - (hw * k - 3) * (o.pct ? (x > 320 - 60 && x < 320 + 60 ? 2 * lum(x) - 1 : 1) : 1) * (o.clotFrac && Math.abs(x - 320) < 150 ? 1 - o.clotFrac : 1)); } for (let x = bx1; x >= bx0; x -= 6) { const k = o.bulge ? 1 + (o.bulge - 1) * Math.exp(-Math.pow((x - 320) / 90, 2)) : 1; c.lineTo(x, Y(x) + (hw * k - 3) * (o.clotFrac && Math.abs(x - 320) < 150 ? 1 - o.clotFrac * 0.6 : 1)); } c.closePath();
          const g = c.createLinearGradient(bx0, 0, bx1, 0); g.addColorStop(0, o.ven ? '#1f49c4' : '#c21d18'); g.addColorStop(1, o.ven ? '#2f66e0' : '#e0442a'); c.fillStyle = g; c.globalAlpha = 0.92; c.fill(); c.clip();
          if (o.pct >= 50 || o.fast) { const q = rng(o.seed + 'al'); for (let i = 0; i < 110; i++) { const x = 320 + (o.fast ? (q() - 0.5) * 300 : q() * 130 - 10); c.fillStyle = ['#ffe45c', '#37d6e8', '#f6f7f2', '#2b5fe0'][i % 4]; c.globalAlpha = 0.85; c.fillRect(x, Y(x) + (q() - 0.5) * hw * 1.6, 5 + q() * 6, 3 + q() * 3); } }
          c.restore(); }
        if (o.pct) { for (const sgn of [-1, 1]) { c.beginPath(); for (let x = 250; x <= 390; x += 5) { const y = Y(x) + sgn * hw; if (x === 250) c.moveTo(x, y); else c.lineTo(x, y); } for (let x = 390; x >= 250; x -= 5) c.lineTo(x, Y(x) + sgn * (hw - (sgn === 1 ? 1.25 : 0.75) * hw * (o.pct / 100) * Math.exp(-Math.pow((x - 320) / 34, 2)))); c.closePath(); c.fillStyle = gy(o.soft ? 96 : 205); c.fill(); }
          if (!o.soft) { c.save(); c.globalAlpha = 0.6; poly(c, [[292, Y(320) + hw], [348, Y(320) + hw], [372, 236], [268, 236]], 0); c.restore(); } }                    // hard plaque throws a shadow
        if (o.clotFrac && !o.off) { c.beginPath(); for (let x = 170; x <= 470; x += 6) c.lineTo(x, Y(x) + hw * (1 + ((o.bulge || 1) - 1) * Math.exp(-Math.pow((x - 320) / 90, 2))) - 2); for (let x = 470; x >= 170; x -= 6) c.lineTo(x, Y(x) + hw * (1 + ((o.bulge || 1) - 1) * Math.exp(-Math.pow((x - 320) / 90, 2))) * (1 - o.clotFrac * 1.2)); c.closePath(); c.fillStyle = gy(92); c.fill(); }
        if (o.patch) ln(c, top.filter(p => p[0] > 230 && p[0] < 410).map(p => [p[0], p[1] - 1]), 250, 4.5);
        if (o.graftWall) for (let x = 40; x < 610; x += 12) { ln(c, [[x, Y(x) - hw - 3], [x + 5, Y(x) - hw - 3]], 250, 3); ln(c, [[x, Y(x) + hw + 3], [x + 5, Y(x) + hw + 3]], 250, 3); }
        if (o.mode === 'psa') { const sr = o.sac || 30; ln(c, [[330, Y(330) - hw], [338, 78 + sr * 0.5]], 5, 9); el(c, 340, 72, sr * 1.15, sr * 0.8, 5, 0, 170, 2.5); c.save(); c.beginPath(); c.ellipse(340, 72, sr * 1.15 - 3, sr * 0.8 - 3, 0, 0, TAU); c.clip(); c.globalAlpha = 0.92; if (o.sacClot) { c.fillStyle = gy(84); c.fillRect(260, 30, 160, 90); } else { c.fillStyle = '#c21d18'; c.fillRect(260, 30, 160, 90); c.fillStyle = '#2450c8'; c.beginPath(); c.moveTo(340, 30); c.bezierCurveTo(372, 54, 306, 88, 340, 118); c.lineTo(420, 118); c.lineTo(420, 30); c.fill(); } c.restore(); if (!o.sacClot) { c.save(); c.globalAlpha = 0.9; ln(c, [[331, Y(330) - hw + 2], [337, 78 + sr * 0.5]], '#ffe45c', 5); c.restore(); } }
        if (o.mode === 'hema') { blob(c, 330, 66, 96, 34, 66, o.seed + 'hm', 0.16); const q = rng(o.seed + 'hq'); for (let i = 0; i < 150; i++) el(c, 330 + (q() - 0.5) * 170, 66 + (q() - 0.5) * 54, 2.2, 1.6, 60 + q() * 80); }
        if (o.mode === 'coll') { blob(c, 330, 64, 90, 32, 3, o.seed + 'co', 0.14, 0, o.thick ? 190 : 120, o.thick ? 4 : 1.5); if (o.debris) { const q = rng(o.seed + 'db'); for (let i = 0; i < 90; i++) el(c, 330 + (q() - 0.5) * 150, 70 + (q() - 0.3) * 36, 2, 1.6, 90 + q() * 90); } c.save(); c.globalAlpha = 0.22; poly(c, [[250, 96], [410, 96], [430, 120], [230, 120]], 255); c.restore(); }
      }
      // Doppler strip
      G.wave(c, 30, 244, 580, 110, o.wave || 'tri');
    }, {soft: 1.25, grain: 0.07, n: 2600, over: c => { txt(c, o.tag || 'Duplex ultrasound', 10, 26, {w: 700}); if (o.vel) txt(c, o.vel, 630, 270, {align: 'right', color: '#ffe08a'}); if (o.mode === 'vein') { txt(c, 'At rest', 60, 226); txt(c, 'Pressed', 360, 226); } }});
  }

  // =================================================================== plain X-ray
  // region: 'neck' | 'groin' | 'thigh' | 'leg' | 'forearm' | 'elbow' | 'abd'. staples: [{n, a: 0..1, b: 0..1, path}] drawn where the cut is
  function xray(ctx, W, Hh, o) {
    const A = {}, d = o.side === 'L' ? 1 : -1;
    film(ctx, W, Hh, o.seed, c => {
      const soft = (pts, v) => sm(c, pts, null, 0, v), bone = (pts, w, v = 196) => { sm(c, pts, v, w); sm(c, pts, v - 54, Math.max(1, w - 9)); };
      let path = [];
      if (o.region === 'neck') {
        soft([[190, 360], [196, 250], [232, 170], [226, 60], [250, 0], [390, 0], [414, 60], [408, 170], [444, 250], [450, 360], [190, 360]], 78);
        for (let i = 0; i < 7; i++) { const y = 40 + i * 44; el(c, 320, y, 34, 17, 176, 0, 214, 2.5); el(c, 320, y + 21, 30, 4, 60); for (const k of [-1, 1]) el(c, 320 + k * 44, y + 4, 12, 8, 150); }
        sm(c, [[232, 44], [270, 70], [320, 80], [370, 70], [408, 44]], 190, 13);                               // jaw
        for (const k of [-1, 1]) sm(c, [[320 + k * 20, 322], [320 + k * 90, 306], [320 + k * 170, 300]], 186, 12);   // collar bones
        const sh = (o.shift || 0) * 2.4 * -d; sm(c, [[320, 90], [320 + sh * 0.6, 150], [320 + sh, 220], [320 + sh * 0.5, 300], [320, 360]], 22, 24 - (o.narrow || 0)); A.tr = [320 + sh, 220];
        if (o.swell) { c.save(); c.globalAlpha = 0.5; blob(c, 320 + d * 74, 190, 44, 74, 118, o.seed + 'sw', 0.14); c.restore(); A.sw = [320 + d * 74, 190]; }
        path = [[320 + d * 92, 96], [320 + d * 84, 150], [320 + d * 70, 206], [320 + d * 52, 262]];
      } else if (o.region === 'abd') {
        soft([[120, 0], [520, 0], [540, 180], [520, 360], [120, 360], [100, 180], [120, 0]], 82);
        for (let i = 0; i < 6; i++) { const y = 20 + i * 52; el(c, 320, y, 36, 21, 172, 0, 212, 2.5); for (const k of [-1, 1]) sm(c, [[320 + k * 36, y], [320 + k * 66, y + 6]], 160, 9); }
        for (const k of [-1, 1]) { sm(c, [[320 + k * 60, 330], [320 + k * 130, 268], [320 + k * 184, 290], [320 + k * 170, 360]], 178, 26); sm(c, [[320 + k * 70, 20], [320 + k * 150, 0]], 170, 8); sm(c, [[320 + k * 78, 62], [320 + k * 176, 40]], 170, 8); }
        const r = rng(o.seed + 'gas'); for (let i = 0; i < (o.ileus ? 13 : 6); i++) { const x = 180 + r() * 280, y = 70 + r() * 200; blob(c, x, y, o.ileus ? 34 + r() * 22 : 16 + r() * 14, o.ileus ? 20 + r() * 8 : 10 + r() * 8, 34, o.seed + 'g' + i, 0.2, r() * 3); } A.gas = [230, 150];
        if (o.evar) { c.save(); c.globalAlpha = 0.9; for (let y = 70; y < 200; y += 9) ln(c, [[300, y], [310, y + 5], [320, y], [330, y + 5], [340, y]], 250, 1.8); for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const y = 200 + i * 9, x = 320 + k * (8 + i * 3.2); ln(c, [[x - 9, y], [x, y + 5], [x + 9, y]], 250, 1.8); } c.restore(); A.evar = [320, 140]; }
        path = [[320, 14], [320, 110], [330, 150], [334, 170], [328, 196], [320, 230], [320, 340]];
      } else if (o.region === 'groin' || o.region === 'thigh') {
        const X = x => 320 + d * x;
        soft([[X(-150), 0], [X(200), 0], [X(214), 120], [X(150), 360], [X(-60), 360], [X(-120), 150], [X(-150), 0]], 80);
        sm(c, [[X(-150), 40], [X(-80), 20], [X(0), 60], [X(-40), 130], [X(-130), 150]], 178, 30);            // pelvis
        el(c, X(46), 86, 34, 34, 186, 0, 214, 3); bone([[X(70), 104], [X(110), 150], [X(104), 250], [X(96), 360]], 40); el(c, X(132), 132, 22, 28, 178); A.hip = [X(46), 86];
        if (o.calc) { c.save(); c.globalAlpha = 0.8; for (let i = 0; i < 9; i++) ln(c, [[X(16 - i * 1.5), 80 + i * 30], [X(15 - i * 1.5), 96 + i * 30]], 226, 2.2); c.restore(); A.calc = [X(10), 200]; }
        path = o.region === 'groin' ? [[X(6), 60], [X(10), 110], [X(8), 160], [X(4), 196]] : [[X(4), 20], [X(-2), 130], [X(-6), 240], [X(-4), 350]];
        if (o.gas) { for (const g of [[10, 120, 6], [22, 138, 4], [0, 150, 5], [16, 160, 3], [-6, 128, 3]]) el(c, X(g[0] + 14), g[1], g[2], g[2] * 0.8, 20); A.g = [X(24), 138]; }
      } else if (o.region === 'leg') {
        const X = x => 320 + d * x;
        soft([[X(-96), 0], [X(100), 0], [X(120), 110], [X(86), 280], [X(60), 360], [X(-50), 360], [X(-70), 260], [X(-110), 110], [X(-96), 0]], 82);
        bone([[X(-22), 0], [X(-26), 120], [X(-20), 250], [X(-14), 360]], 42); bone([[X(58), 12], [X(62), 130], [X(52), 260], [X(46), 360]], 16); A.tib = [X(-22), 180]; A.fib = [X(58), 150];
        if (o.frac) { ln(c, [[X(-48), 196], [X(-4), 172]], 12, 5); ln(c, [[X(44), 150], [X(72), 138]], 12, 4); A.fx = [X(-24), 184]; }
        if (o.gas) { for (const g of [[60, 150, 5], [72, 190, 4], [50, 210, 6], [66, 232, 3]]) el(c, X(g[0] + 22), g[1], g[2] * 0.7, g[2] * 1.8, 18, 0.2); A.g = [X(84), 190]; }
        path = [[X(94), 50], [X(100), 130], [X(92), 210], [X(80), 280]]; o.path2 = [[X(-78), 60], [X(-84), 130], [X(-74), 210], [X(-62), 270]];
      } else {   // forearm or elbow
        const X = x => 320 + d * x;
        soft([[X(-86), 0], [X(90), 0], [X(74), 200], [X(60), 360], [X(-56), 360], [X(-64), 200], [X(-86), 0]], 82);
        bone([[X(-30), 30], [X(-34), 180], [X(-30), 360]], 22); bone([[X(34), 40], [X(26), 190], [X(32), 360]], 20); el(c, X(0), 16, 60, 26, 178, 0, 210, 3); A.rad = [X(34), 190];
        path = o.region === 'elbow' ? [[X(-40), 46], [X(0), 58], [X(40), 46]] : [[X(4), 40], [X(-10), 130], [X(6), 220], [X(-4), 330]]; if (o.region === 'forearm') o.path2 = [[X(70), 80], [X(66), 180], [X(60), 280]];
      }
      A.path = path;
    }, {soft: 2.1, grain: 0.07, over: c => {
      // metal is drawn sharp, on top of the blurred film: one mark for every staple in the 3D wound
      const lay = (path, n, a = 0, b = 1) => { if (!n || !path || path.length < 2) return; const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const tot = L[L.length - 1];
        for (let k = 0; k < n; k++) { const s = (a + (b - a) * (k + 0.5) / n) * tot; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t, dx = path[i][0] - path[i - 1][0], dy = path[i][1] - path[i - 1][1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * 5.5, ny = dx / m * 5.5; ln(c, [[x - nx, y - ny], [x + nx, y + ny]], 255, 2.6); } };
      const S = o.staples || []; if (S[0]) for (const seg of S[0]) lay(A.path, seg.n, seg.a, seg.b); if (S[1] && o.path2) for (const seg of S[1]) lay(o.path2, seg.n, seg.a, seg.b);
      if (o.rim && A.path) { const rim = (p) => { if (!p) return; for (const k of [-1, 1]) lay(p.map(q => [q[0] + k * 15, q[1]]), Math.round((o.rim || 0) / 2)); }; rim(A.path); rim(o.path2); }
      if (o.drain && A.path) { const p = A.path[A.path.length - 1]; sm(c, [[p[0], p[1] - 40], [p[0] + 10, p[1] + 10], [p[0] + 40, p[1] + 50]], 214, 4); }
      txt(c, o.tag || 'X-ray', 10, 26, {w: 700}); txt(c, o.side === 'R' ? 'R' : 'L', 600, 60, {color: '#9fd6ff', w: 800, size: 26});
      if (o.count != null) txt(c, o.count + (o.count === 1 ? ' staple' : ' staples'), 630, 350, {align: 'right', color: '#ffe08a'});
    }});
    return A;
  }
  window.CASEIMG = {film, plain, ctNeck, ctAbd, ctChest, ctThigh, head, duplex, xray, el, ln, sm, poly, blob, txt, corner, M, rng, gy, px, r1, Sn, TAU, big};
})();
