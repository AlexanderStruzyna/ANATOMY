// endocrine/buildkit2.js: pictures for the endocrine case builder, drawn from the numbers of the build.
//   axis(c, o)     cutaway of a hormone loop: pituitary on top, the gland below, three level gauges on the right
//   thyScan(c, o)  radioactive iodine uptake scan of the thyroid
//   ctAdr(c, o)    CT slice through the adrenal glands
window.ENDOCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, poly, rng, gy, TAU} = I, BG = '#141a20';
  const arrow = (c, a, b, col, w, dash) => { c.save(); if (dash) c.setLineDash([7, 6]); ln(c, [a, b], col, w); c.restore(); const an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 7 + w * 1.6; poly(c, [b, [b[0] - Math.cos(an - 0.45) * s, b[1] - Math.sin(an - 0.45) * s], [b[0] - Math.cos(an + 0.45) * s, b[1] - Math.sin(an + 0.45) * s]], col); };
  // o: {gland: 'thyroid'|'adrenal'|'parathyroid'|'pancreas', size (1 = normal), tone: 'hot'|'cold'|'bleed'|'', top: -1..1 (pituitary hormone; null = no pituitary control),
  //     out: -1..1 (gland hormone), eff: -1..1 (what it controls), ab (antibody driving the gland), tumor (extra source elsewhere), adenoma, pit: 'dead'|'tumor'}
  function axis(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, g = o.gland || 'thyroid', hasTop = o.top != null, sz = o.size || 1;
    const col = o.tone === 'hot' ? '#d8463a' : o.tone === 'cold' ? '#8a8a90' : o.tone === 'bleed' ? '#4a0608' : '#b86a5a';
    // head in profile with hypothalamus and pituitary
    if (hasTop) { c.globalAlpha = 0.5; sm(c, [[60, 120], [50, 60], [90, 16], [150, 12], [196, 40], [204, 84], [190, 108]], '#6a7c8a', 2.5); c.globalAlpha = 1; blob(c, 128, 58, 60, 36, '#c9a0a8', 'br', 0.08); el(c, 138, 84, 12, 7, '#e0b0b8'); ln(c, [[140, 90], [142, 100]], '#e0b0b8', 3);
      el(c, 143, 106, o.pit === 'tumor' ? 13 : 8, o.pit === 'tumor' ? 11 : 6, o.pit === 'dead' ? '#5a4a4a' : '#d8707a', 0, '#f0c0c8', 1.5); A.pit = [143, 106]; A.hypo = [138, 84]; }
    const gx = 130, gy2 = 250;
    if (g === 'thyroid') { for (const d of [-1, 1]) blob(c, gx + d * 30 * sz, gy2, 24 * sz, 42 * sz, col, 'th' + d, 0.08, d * 0.12); el(c, gx, gy2 + 14 * sz, 14 * sz, 9 * sz, col); ln(c, [[gx, gy2 - 80], [gx, gy2 + 80]], 'rgba(200,220,235,.35)', 22); for (let i = 0; i < 6; i++) ln(c, [[gx - 11, gy2 - 70 + i * 26], [gx + 11, gy2 - 70 + i * 26]], 'rgba(200,220,235,.5)', 2); if (o.nodule) { el(c, gx + 30 * sz, gy2 - 6, 13, 13, '#f0a060', 0, '#fff', 1.5); A.nodule = [gx + 30 * sz, gy2 - 6]; } A.trachea = [gx, gy2 - 60]; }
    if (g === 'parathyroid') { c.globalAlpha = 0.45; for (const d of [-1, 1]) blob(c, gx + d * 30, gy2, 24, 42, '#b86a5a', 'th' + d, 0.08, d * 0.12); c.globalAlpha = 1; [[-34, -22], [34, -22], [-32, 24], [32, 24]].forEach((p, i) => { const big = o.adenoma && i === 3; el(c, gx + p[0], gy2 + p[1], big ? 15 : 6 * sz, big ? 12 : 4.5 * sz, big ? '#e0a040' : o.tone === 'bleed' ? '#6a4a4a' : '#e8c070', 0, '#fff', 1); if (big) A.adenoma = [gx + p[0], gy2 + p[1]]; }); A.thy = [gx - 30, gy2 + 50]; }
    if (g === 'adrenal') { for (const d of [-1, 1]) { el(c, gx + d * 46, gy2 + 26, 26, 40, '#7a3a34', d * 0.2); const ax = gx + d * 42, ay = gy2 - 22; c.beginPath(); c.moveTo(ax - 20 * sz, ay + 12 * sz); c.lineTo(ax, ay - 16 * sz); c.lineTo(ax + 20 * sz, ay + 12 * sz); c.closePath(); c.fillStyle = o.tone === 'bleed' ? '#4a0608' : o.tone === 'cold' ? '#9a8a6a' : '#e8b040'; c.fill(); c.strokeStyle = '#f4d890'; c.lineWidth = 1.5; c.stroke(); if (o.tone !== 'bleed') el(c, ax, ay + 3 * sz, 7 * sz, 4 * sz, '#8a4a3a'); if (o.tone === 'bleed') blob(c, ax, ay, 26, 22, 'rgba(120,10,14,.6)', 'bl' + d, 0.2); } A.kid = [gx + 46, gy2 + 40]; if (o.adenoma) { el(c, gx - 42, gy2 - 24, 15, 13, '#f0c040', 0, '#fff', 1.5); A.adenoma = [gx - 42, gy2 - 24]; } }
    if (g === 'pancreas') { sm(c, [[60, gy2 + 10], [110, gy2 - 6], [170, gy2 - 12], [220, gy2 - 24]], '#8a6a3a', 46); sm(c, [[60, gy2 + 10], [110, gy2 - 6], [170, gy2 - 12], [220, gy2 - 24]], '#e6c878', 42); const r = rng('is'); for (let i = 0; i < 9; i++) { const x = 66 + i * 18, y = gy2 + 8 - i * 3.6 + (r() - 0.5) * 20; el(c, x, y, 7, 6, o.tone === 'cold' ? '#6a6a70' : '#c06a9a', 0, '#fff', 1); if (i === 4) A.islet = [x, y]; } }
    if (g === 'kidney') { for (const d of [-1, 1]) { el(c, gx + d * 46, gy2, 28, 46, '#8a4038', d * 0.18); el(c, gx + d * 38, gy2, 10, 22, '#e8c070', d * 0.18); ln(c, [[gx + d * 34, gy2 + 14], [gx + d * 22, gy2 + 70]], '#e8c070', 5); } if (o.block) { ln(c, [[gx + 30, gy2 - 60], [gx + 62, gy2 - 36]], '#ff5a4a', 4); ln(c, [[gx + 62, gy2 - 60], [gx + 30, gy2 - 36]], '#ff5a4a', 4); A.block = [gx + 46, gy2 - 48]; } }
    if (g === 'body') { el(c, gx, gy2 - 34, 16, 18, '#c9a58c'); c.fillStyle = '#c9a58c'; c.beginPath(); c.moveTo(gx - 34, gy2 - 10); c.lineTo(gx + 34, gy2 - 10); c.lineTo(gx + 26, gy2 + 70); c.lineTo(gx - 26, gy2 + 70); c.closePath(); c.fill(); }
    A.gland = g === 'kidney' ? [gx + 46, gy2] : g === 'body' ? [gx, gy2 + 20] : g === 'adrenal' ? [gx + 42, gy2 - 22] : g === 'parathyroid' ? [gx - 34, gy2 - 22] : g === 'pancreas' ? [200, gy2 - 20] : [gx - 30 * sz, gy2];
    if (o.ab) { for (let i = 0; i < 6; i++) { const x = gx + 60 + (i % 2) * 14, y = gy2 - 50 + i * 20; ln(c, [[x + 16, y], [x, y]], '#ffd76a', 2.5); ln(c, [[x, y], [x - 7, y - 6]], '#ffd76a', 2.5); ln(c, [[x, y], [x - 7, y + 6]], '#ffd76a', 2.5); } A.ab = [gx + 68, gy2 - 30]; }
    if (o.tumor) { blob(c, 250, 180, 24, 20, '#7a6a5a', 'tu', 0.25); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); A.tumor = [250, 180]; }
    // gauges
    const G = [['top', o.top], ['out', o.out], ['eff', o.eff]].filter(q => q[1] != null), gx0 = 380, gw = 52, gap = (640 - gx0 - 20 - gw * G.length) / Math.max(1, G.length - 1), cols = {top: '#6fd3ff', out: '#ffb04a', eff: '#b9f27a'};
    G.forEach((q, i) => { const x = gx0 + i * (gw + gap), y0 = 60, h = 240, v = Math.max(-1, Math.min(1, q[1])), fh = h * (0.5 + v * 0.46);
      c.fillStyle = '#1c242c'; c.fillRect(x, y0, gw, h); c.fillStyle = 'rgba(120,200,140,.22)'; c.fillRect(x, y0 + h * 0.38, gw, h * 0.24); c.fillStyle = cols[q[0]]; c.globalAlpha = 0.9; c.fillRect(x + 6, y0 + h - fh, gw - 12, fh); c.globalAlpha = 1; c.strokeStyle = '#6a7c8a'; c.lineWidth = 1.5; c.strokeRect(x, y0, gw, h);
      A[q[0]] = [x + gw / 2, y0 + h - fh + 12]; if (i === 0) A.normal = [x + gw + 8, y0 + h * 0.5]; });
    // arrows: pituitary to gland, gland to gauge, feedback
    const wOf = v => 2 + (v + 1) * 4;
    if (hasTop) { arrow(c, [143, 118], [gx, gy2 - (g === 'adrenal' ? 52 : 62) * Math.max(1, sz * 0.8)], cols.top, wOf(o.top)); A.drive = [138, 160]; arrow(c, [gx + 90, gy2 - 60], [176, 104], cols.out, wOf(o.out) * 0.7, 1); A.feedback = [176, 150]; }
    arrow(c, [gx + 100, gy2 + 4], [360, gy2 + 4], cols.out, wOf(o.out)); A.release = [300, gy2 + 4]; if (o.tumor) arrow(c, [272, 190], [360, 220], cols.out, 5);
    return A;
  }

  // radioactive iodine scan: bright where the gland takes iodine up
  function thyScan(c, o = {}) {
    const A = {}, r = rng(o.seed || 't'), up = o.uptake == null ? 0.5 : o.uptake, sz = o.size || 1;
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,170,60,${0.03 + r() * 0.07})`; c.fillRect(r() * 640, r() * 360, 2, 2); }
    const dots = (x, y, rx, ry, n, a) => { for (let i = 0; i < n; i++) { const t = r() * TAU, d = Math.sqrt(r()); c.fillStyle = `rgba(255,${150 + r() * 80 | 0},${40 + r() * 40 | 0},${a})`; c.fillRect(x + Math.cos(t) * rx * d, y + Math.sin(t) * ry * d, 2.6, 2.6); } };
    for (const d of [-1, 1]) dots(320 + d * 48 * sz, 180, 34 * sz, 78 * sz, 5200 * up * sz, 0.25 + up * 0.55); dots(320, 226 * (0.9 + sz * 0.1), 30 * sz, 16 * sz, 900 * up, 0.25 + up * 0.5);
    A.lobeR = [320 - 48 * sz, 150]; A.lobeL = [320 + 48 * sz, 150]; A.isth = [320, 226];
    if (o.hot) { dots(320 + 50 * sz, 170, 26, 28, 3600, 0.9); A.hot = [320 + 50 * sz, 170]; }
    dots(320, 30, 30, 10, 200, 0.25); A.saliva = [320, 30];
    return A;
  }

  // CT across the upper belly at the level of the adrenal glands
  function ctAdr(c, o = {}) {
    const A = {};
    el(c, 320, 185, 196, 138, 52, 0, 150, 3); el(c, 320, 185, 176, 120, 112); el(c, 320, 183, 164, 109, 52);
    el(c, 320, 272, 32, 25, 226, 0, 250, 3); poly(c, [[303, 292], [337, 292], [346, 310], [320, 326], [294, 310]], 216); el(c, 320, 302, 9, 7, 66);
    for (const d of [-1, 1]) el(c, 320 + d * 74, 308, 44, 20, 112, d * -0.1);
    blob(c, 222, 160, 96, 80, 128, 'liv', 0.08, -0.2); blob(c, 444, 190, 28, 48, 126, 'spl', 0.08, 0.25); el(c, 396, 128, 54, 30, 100, 0.15, 132, 3); el(c, 396, 124, 42, 18, 16, 0.15);
    el(c, 334, 236, 13, 13, 200); el(c, 296, 232, 15, 10, 170); A.ao = [334, 236];
    for (const d of [-1, 1]) { const s = d < 0 ? 'R' : 'L', kx = 320 + d * 112, ky = 262; el(c, kx, ky, 22, 26, 170, d * 0.3); const ax = 320 + d * 62, ay = 214;
      if (o.bleed) { blob(c, ax, ay, 24, 18, 150, 'ah' + s, 0.2); for (let i = 0; i < 8; i++) { const t = i * 0.8; ln(c, [[ax + Math.cos(t) * 22, ay + Math.sin(t) * 16], [ax + Math.cos(t) * 34, ay + Math.sin(t) * 26]], 96, 1.2); } }
      else if (o.small) { ln(c, [[ax - d * 8, ay + 8], [ax, ay - 4], [ax + d * 6, ay + 8]], 120, 1.6); }
      else if (o.mass && s === 'L') { const rr = Math.max(9, o.mass * 6); el(c, ax + 6, ay - 2, rr, rr * 0.86, o.bright ? 168 : 84, 0, 130, 1.5); if (o.bright) el(c, ax + 6, ay - 2, rr * 0.35, rr * 0.3, 70); A.mass = [ax + 6, ay - 2]; }
      else if (o.adenoma === s) { el(c, ax, ay, 15, 13, 84, 0, 130, 1.5); }
      else { ln(c, [[ax - d * 13, ay + 12], [ax, ay - 8], [ax + d * 10, ay + 12]], 136, 4); }
      A['adr' + s] = [ax, ay]; A['kid' + s] = [kx, ky]; }
    A.liver = [200, 140]; return A;
  }
  return {axis, thyScan, ctAdr};
})();
