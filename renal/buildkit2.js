// renal/buildkit2.js: pictures for the kidney case builder, drawn from the numbers of the build.
//   tract(c, o)   kidneys, ureters and bladder cut from the front (color): stone by place and size, swelling above a block, kidney states
//   ctCor(c, o)   CT without contrast, front-to-back slice (film): the same build in shades of gray
//   usKid(c, o)   ultrasound of one kidney along its length: grade of swelling, stone with its shadow
//   gamble(c, o)  the charges in the blood as two stacked bars (what fills the anion gap)
//   cellNa(c, o)  a brain cell in this patient's plasma: water moves in or out with the sodium
window.RENALCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, rng, gy, TAU} = I, BG = '#141a20';
  const sx = s => s === 'R' ? -1 : 1, AT = {calyx: 0, pelvis: 0.04, upj: 0.12, mid: 0.52, uvj: 0.96, bladder: 1.1};
  // geometry shared by the color cut and the CT: kidney center, ureter path, bladder
  const G = s => { const d = sx(s), kx = 320 + d * 150, ky = 120; return {d, kx, ky, ur: [[kx - d * 44, ky + 16], [kx - d * 62, ky + 70], [kx - d * 70, ky + 130], [kx - d * 84, ky + 176], [320 + d * 24, 318]]}; };
  const along = (pts, t) => { const n = pts.length - 1, f = Math.max(0, Math.min(0.999, t)) * n, i = Math.floor(f), u = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; };
  // o: {stone: {s, at, mm, type}, hydro: {R: 0..4, L: 0..4}, kid: {R: 'pale' | 'small' | 'pyelo' | 'swell', L: ...}, bladder: 0..1 (how full; 1 = retention), bph, stent: s, neph: s (nephrostomy), foley}
  function tract(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, hy = o.hydro || {}, kid = o.kid || {}, late = [];
    ln(c, [[306, 0], [306, 250]], '#b3202a', 18); ln(c, [[334, 0], [334, 250]], '#3c4f9a', 18);                     // aorta and vena cava
    for (const s of ['R', 'L']) { const g = G(s), d = g.d, h = hy[s] || 0, st = kid[s], k = st === 'small' ? 0.74 : st === 'swell' || st === 'pale' || st === 'pyelo' ? 1.1 : 1 + h * 0.03;
      ln(c, [[320 + d * 14, g.ky + 4], [g.kx - d * 40, g.ky + 6]], '#b3202a', 7); ln(c, [[320 + d * 14, g.ky + 18], [g.kx - d * 40, g.ky + 18]], '#3c4f9a', 8);
      // kidney: capsule, cortex, pyramids, sinus
      c.save(); c.translate(g.kx, g.ky); c.scale(k * d, k);
      c.beginPath(); c.moveTo(-28, -8); c.bezierCurveTo(-34, -70, 46, -84, 50, -10); c.bezierCurveTo(54, 70, -30, 84, -30, 18); c.bezierCurveTo(-18, 12, -18, -2, -28, -8); c.closePath();
      c.fillStyle = st === 'pale' ? '#c9a08c' : st === 'pyelo' ? '#b0453a' : '#9c4a3c'; c.fill(); c.strokeStyle = '#e2c1ae'; c.lineWidth = 2.5; c.stroke(); c.clip();
      const thin = h >= 3 ? 0.55 : h >= 2 ? 0.8 : 1;
      for (let i = 0; i < 7; i++) { const a = -2.0 + i * 0.66, px = 10 + Math.cos(a) * 30, py = Math.sin(a) * 46; c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(-14 * thin, 0); c.lineTo(12, -11); c.lineTo(12, 11); c.closePath(); c.fillStyle = st === 'pale' ? '#8c3f3a' : '#6f2d2a'; c.fill(); c.restore(); }
      if (st === 'pyelo') for (let i = 0; i < 5; i++) blob(c, 6 + (i % 3) * 14, -44 + i * 20, 9, 7, '#e0d27a', 'ab' + s + i, 0.3);
      // collecting system: small and yellow fat when healthy, ballooned and urine-filled above a block
      const cs = 14 + h * 4; blob(c, -4, 4, cs, cs * 1.5, h ? '#e8cf5c' : '#d9b86a', 'sin' + s, 0.16); if (h) for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.9; el(c, 4 + Math.cos(a) * (16 + h * 4.5), 4 + Math.sin(a) * (26 + h * 6), 4 + h * 2.6, 3.5 + h * 2, '#e8cf5c'); }
      c.restore();
      A['kid' + s] = [g.kx + d * 26 * k, g.ky - 40 * k]; A['pel' + s] = [g.kx - d * 4, g.ky + 6]; A['cor' + s] = [g.kx + d * 40 * k, g.ky + 10];
      // ureter: wide above the stone, thin below
      const stn = o.stone && o.stone.s === s ? o.stone : null, t = stn ? AT[stn.at] ?? 0.5 : 2, N = 30;
      for (let i = 0; i < N; i++) { const a = along(g.ur, i / N), b = along(g.ur, (i + 1) / N), above = h && (stn ? i / N < t : o.backup); ln(c, [a, b], '#e2c1ae', above ? 7 + h * 2.4 : 5); ln(c, [a, b], above ? '#e8cf5c' : '#c9a06a', above ? 3.5 + h * 2.4 : 2); }
      A['ur' + s] = along(g.ur, 0.7);
      if (o.stent === s) { sm(c, [[g.kx, g.ky - 6], ...g.ur, [320 + d * 8, 300]], '#6fd3ff', 2.6); A.stent = along(g.ur, 0.4); }
      if (o.neph === s) { ln(c, [[g.kx + d * 120, g.ky + 60], [g.kx + d * 6, g.ky + 10]], '#6fd3ff', 4); A.neph = [g.kx + d * 70, g.ky + 39]; }
      if (stn) { const p = stn.at === 'calyx' ? [g.kx + d * 16, g.ky + 44] : stn.at === 'staghorn' ? [g.kx - d * 2, g.ky + 4] : stn.at === 'pelvis' ? [g.kx - d * 14, g.ky + 8] : stn.at === 'bladder' ? [320, 326] : along(g.ur, t), r = Math.max(3.2, stn.mm * 0.62);
        if (stn.at === 'staghorn') { for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.9; ln(c, [[p[0], p[1]], [p[0] + d * (6 + Math.cos(a) * 20), p[1] + Math.sin(a) * 32]], '#f4eede', 8); } el(c, p[0], p[1], 12, 16, '#f4eede'); }
        else late.push(() => { blob(c, p[0], p[1], r, r * 0.86, stn.type === 'uric' ? '#d9a04a' : '#f4eede', 'st', 0.22); c.strokeStyle = '#5a4a2a'; c.lineWidth = 1.5; c.stroke(); });
        A.stone = p; }
    }
    // bladder and prostate
    const bf = o.bladder == null ? 0.35 : o.bladder, bw = 46 + bf * 44, bh = 26 + bf * 46;
    el(c, 320, 330 - bh * 0.5, bw + 5, bh + 5, '#b86a5c'); el(c, 320, 330 - bh * 0.5, bw, bh, '#e8cf5c'); A.bladder = [320, 330 - bh * 0.6];
    if (o.bph) { el(c, 320, 346, 26, 16, '#a8493f'); A.prostate = [320, 346]; }
    if (o.foley) { ln(c, [[320, 360], [320, 322]], '#f0c36a', 4); el(c, 320, 318, 8, 7, '#f0c36a'); A.foley = [320, 318]; }
    for (const f of late) f();
    A.aorta = [306, 40];
    return A;
  }
  function ctCor(c, o = {}) {
    const A = {}, hy = o.hydro || {}, r = rng((o.seed || 'k') + 'ct');
    sm(c, [[96, 0], [84, 150], [104, 300], [150, 360], [490, 360], [536, 300], [556, 150], [544, 0]], 0, 0, gy(58)); sm(c, [[124, 0], [112, 150], [130, 290], [170, 352], [470, 352], [510, 290], [528, 150], [516, 0]], 0, 0, gy(40));
    for (let i = 0; i < 7; i++) { el(c, 320, 10 + i * 46, 30, 17, 205, 0, 235, 2); el(c, 320, 34 + i * 46, 27, 4, 120); }
    for (const d of [-1, 1]) { sm(c, [[320 + d * 34, 0], [320 + d * 66, 150], [320 + d * 94, 300]], gy(96), 30); el(c, 320 + d * 150, 330, 54, 40, 190, d * 0.5); el(c, 320 + d * 150, 332, 40, 28, 110, d * 0.5); }
    blob(c, 196, 30, 96, 52, gy(112), 'liv', 0.08); blob(c, 462, 28, 46, 36, gy(108), 'spl', 0.1);
    for (const s of ['R', 'L']) { const g = G(s), d = g.d, h = hy[s] || 0, k = 1 + h * 0.04 + (o.swell === s ? 0.1 : 0);
      if (o.strand === s) for (let i = 0; i < 16; i++) { const a = r() * TAU; ln(c, [[g.kx + Math.cos(a) * 52, g.ky + Math.sin(a) * 76], [g.kx + Math.cos(a) * (64 + r() * 14), g.ky + Math.sin(a) * (90 + r() * 14)]], 92, 1.6); }
      c.save(); c.translate(g.kx, g.ky); c.scale(k * d, k); c.beginPath(); c.moveTo(-28, -8); c.bezierCurveTo(-34, -70, 46, -84, 50, -10); c.bezierCurveTo(54, 70, -30, 84, -30, 18); c.bezierCurveTo(-18, 12, -18, -2, -28, -8); c.closePath(); c.fillStyle = gy(118); c.fill(); c.clip();
      const cs = 13 + h * 4; blob(c, -4, 4, cs, cs * 1.5, gy(h ? 62 : 34), 'sin' + s, 0.16); if (h) for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.9; el(c, 4 + Math.cos(a) * (16 + h * 4.5), 4 + Math.sin(a) * (26 + h * 6), 4 + h * 2.6, 3.5 + h * 2, 62); }
      if (o.gas === s) for (let i = 0; i < 9; i++) el(c, -10 + r() * 40, -40 + r() * 80, 3 + r() * 4, 3 + r() * 3, 2);
      c.restore(); A['kid' + s] = [g.kx + d * 30, g.ky - 36]; A['pel' + s] = [g.kx - d * 4, g.ky + 6];
      const stn = o.stone && o.stone.s === s ? o.stone : null, t = stn ? AT[stn.at] ?? 0.5 : 2;
      if (h && (stn || o.backup)) for (let i = 0; i < 30; i++) { if (stn && i / 30 >= t) break; ln(c, [along(g.ur, i / 30), along(g.ur, (i + 1) / 30)], 62, 4 + h * 2.4); }
      if (stn) { const p = stn.at === 'calyx' ? [g.kx + d * 16, g.ky + 44] : stn.at === 'staghorn' ? [g.kx - d * 2, g.ky + 4] : stn.at === 'pelvis' ? [g.kx - d * 14, g.ky + 8] : stn.at === 'bladder' ? [320, 326] : along(g.ur, t), rr = Math.max(2.6, stn.mm * 0.55);
        if (stn.at === 'staghorn') { for (let i = 0; i < 5; i++) { const a = -1.9 + i * 0.9; ln(c, [[p[0], p[1]], [p[0] + d * (6 + Math.cos(a) * 20), p[1] + Math.sin(a) * 32]], 252, 7); } el(c, p[0], p[1], 11, 15, 252); } else el(c, p[0], p[1], rr, rr * 0.9, stn.type === 'uric' ? 200 : 255);
        A.stone = p; A.ur = along(g.ur, Math.max(0.05, t - 0.25)); }
    }
    const bf = o.bladder == null ? 0.35 : o.bladder; el(c, 320, 330 - (26 + bf * 46) * 0.5, 46 + bf * 44, 26 + bf * 46, 70, 0, 110, 3); A.bladder = [320, 318 - bf * 20];
    return A;
  }
  // o: {seed, h: 0..4, stone: mm (in the kidney), small, bright (CKD), swell}
  function usKid(c, o = {}) {
    const A = {}, r = rng((o.seed || 'u') + 'us'), h = o.h || 0, k = o.small ? 0.74 : o.swell ? 1.12 : 1;
    c.save(); c.beginPath(); c.moveTo(320, -40); c.arc(320, -40, 392, Math.PI * 0.27, Math.PI * 0.73); c.closePath(); c.clip();
    c.fillStyle = gy(34); c.fillRect(0, 0, 640, 360); el(c, 320, 60, 300, 70, 74);                                                   // liver or muscle in front
    c.save(); c.translate(320, 200); c.rotate(-0.12); c.scale(k, k);
    el(c, 0, 0, 176, 84, 150, 0); el(c, 0, 0, 170, 78, o.bright ? 120 : 64);                                                        // capsule, cortex
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; el(c, Math.cos(a) * 118, Math.sin(a) * 50, 20, 13, o.bright ? 100 : 40, a); }      // pyramids (darker)
    el(c, 0, 0, 96 + h * 4, 34 + h * 3, 178);                                                                                          // sinus fat (bright)
    if (h) { blob(c, -8, 0, 30 + h * 17, 12 + h * 9, gy(3), 'pel', 0.14); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; el(c, Math.cos(a) * (58 + h * 14), Math.sin(a) * (24 + h * 8), 9 + h * 6, 7 + h * 4.6, 3); ln(c, [[Math.cos(a) * 20, Math.sin(a) * 8], [Math.cos(a) * (54 + h * 12), Math.sin(a) * (22 + h * 7)]], 3, 5 + h * 2); } }
    if (o.stone) { const sr = Math.max(5, o.stone * 0.9); el(c, 70, 22, sr, sr * 0.7, 255); c.fillStyle = 'rgba(0,0,0,.78)'; c.beginPath(); c.moveTo(70 - sr, 26); c.lineTo(70 + sr, 26); c.lineTo(84 + sr * 2, 190); c.lineTo(56 - sr, 190); c.fill(); }
    c.restore();
    for (let i = 0; i < 9000; i++) { c.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.17})` : `rgba(0,0,0,${r() * 0.28})`; c.fillRect(40 + r() * 560, r() * 360, 3.6, 1.5); }
    c.restore();
    A.cortex = [320 - 140 * k, 214]; A.sinus = [320 + 60, 190 - h * 2]; A.pelvis = [312, 200]; A.calyx = [320 - (58 + h * 14) * 0.5 * k - 20, 180]; A.stone = [320 + 70 * k, 214]; A.shadow = [320 + 80 * k, 290];
    return A;
  }
  // o: {na, cl, hco3, k, alb (g/dL), extra: [[name, mEq, color]]}: cations left, anions right
  function gamble(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, na = o.na || 140, kk = o.k || 4, cl = o.cl || 104, hc = o.hco3 || 24, gap = na - cl - hc, albp = (o.alb == null ? 4 : o.alb) * 2.5, ex = o.extra || [];
    const exs = ex.reduce((a, e) => a + e[1], 0), tot = na + kk + 6, y0 = 326, sc = 290 / tot;
    const bar = (x, parts, key) => { let y = y0; for (const [n, v, col] of parts) { if (v <= 0) continue; const hh = v * sc; c.fillStyle = col; c.fillRect(x, y - hh, 150, hh - 2); A[key + n] = [x + 75, y - hh / 2]; if (hh > 24) I.txt(c, String(Math.round(v)), x + 75, y - hh / 2 + 7, {align: 'center', plate: 0, color: '#0b0f13', w: 700}); y -= hh; } };
    bar(150, [['na', na, '#6fb3e0'], ['k', kk, '#b6d77a'], ['oc', 6, '#8fa3b3']], 'c');
    const al = Math.max(0, Math.min(albp, tot - cl - hc - exs)), oth = Math.max(0, tot - cl - hc - al - exs);
    bar(340, [['cl', cl, '#7ad0b2'], ['hco3', hc, '#f0c36a'], ['alb', al, '#c9a0dc'], ...ex.map((e, i) => ['x' + i, e[1], e[2]]), ['oth', oth, '#8fa3b3']], 'a');
    I.txt(c, 'Positive charges', 225, 26, {align: 'center', color: '#9fb4c4'}); I.txt(c, 'Negative charges', 415, 26, {align: 'center', color: '#9fb4c4'});
    A.gap = gap; return A;
  }
  // o: {na}: under 135 water enters the cell (swells), over 145 it leaves (shrinks)
  function cellNa(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, na = o.na || 140, k = Math.max(0.72, Math.min(1.34, 1 + (140 - na) * 0.011)), r = rng('cell');
    c.fillStyle = '#1d2a36'; c.fillRect(0, 36, 640, 324);
    for (let i = 0; i < Math.round(na * 0.5); i++) { const x = r() * 640, y = 40 + r() * 316; if (Math.hypot(x - 320, y - 196) < 118 * k + 8) continue; el(c, x, y, 3.2, 3.2, '#6fb3e0'); }
    c.save(); c.setLineDash([6, 6]); c.strokeStyle = '#8fa3b3'; c.lineWidth = 2; c.beginPath(); c.arc(320, 196, 100, 0, TAU); c.stroke(); c.restore();
    blob(c, 320, 196, 100 * k, 100 * k, '#c98a6a', 'cellb', k < 0.95 ? 0.16 : 0.05); c.strokeStyle = '#f0c9a8'; c.lineWidth = 4; c.stroke(); el(c, 330, 190, 30, 26, '#8a4a3a');
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, r1 = 100 * k + (na < 135 ? 44 : 10), r2 = 100 * k + (na < 135 ? 12 : 44); if (Math.abs(na - 140) < 5) break; const p1 = [320 + Math.cos(a) * r1, 196 + Math.sin(a) * r1 * 0.9], p2 = [320 + Math.cos(a) * r2, 196 + Math.sin(a) * r2 * 0.9]; ln(c, [p1, p2], '#9fe3ff', 4); el(c, p2[0], p2[1], 6, 6, '#9fe3ff'); if (i === 0) A.water = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2]; }
    A.cell = [320, 230]; A.norm = [320 + 100 * 0.71, 196 - 100 * 0.71]; A.plasma = [70, 80]; A.size = Math.round(k * k * k * 100);
    return A;
  }
  return {tract, ctCor, usKid, gamble, cellNa};
})();
