// heart/buildkit2.js: cutaway drawings for the heart case builder (colored, drawn from the numbers of the build).
//   four(c, o)   the heart cut open through all four chambers, seen from the front (patient's right on the left)
//   shortAx(c, o) a slice across both ventricles with the territory of each coronary artery and how deep the damage goes
//   root(c, o)   the way out of the left ventricle: aortic valve and the start of the aorta
//   peCut(c, o)  the lung artery where it divides, with the clot, and the right ventricle behind it
//   apCurve(c, o) one heart muscle cell: its action potential at this potassium level
window.HEARTCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, rng, TAU} = I;
  const MUS = '#a8493f', MUS2 = '#8f3a33', BL = '#5b0f14', BLO = '#b3202a', BLD = '#3c4f9a', FAT = '#d9b86a', PERI = '#e9d9c3', BG = '#141a20';
  const bg = c => { c.fillStyle = BG; c.fillRect(0, 0, 640, 360); };
  // o: {lvd, rvd, la, ra (1 = normal), wall (LV wall, 1 = normal), eff (cm), col, clotp (clot beside the right atrium), thr, veg: 'mv' | 'tv' | 'av', ms, mr, tr, scar: 'apex' | 'sept' | 'lat',
  //     cond: 'af' | 'flutter' | 'svt' | 'vt' | 'chb' | 'mob2' | 'brady' | 'sinus', lead (pacing wire), ef}
  function four(c, o = {}) {
    bg(c); const A = {}, r = rng('four'), lvd = o.lvd || 1, rvd = o.rvd || 1, la = o.la || 1, ra = (o.ra || 1) * (o.col ? 0.62 : 1), wl = 17 * (o.wall || 1), cx = 320, col = o.col ? 0.7 : 1;
    const eff = o.eff || 0, sc = eff > 2.2 ? 0.9 : 1; c.save(); c.translate(cx, 178); c.scale(sc, sc); c.translate(-cx, -178);
    const out = [[cx - 30, 44], [cx + 70 * la, 40], [cx + 118 * Math.max(la, lvd * 0.9), 96], [cx + 124 * lvd, 170], [cx + 92 * lvd, 262], [cx + 30 * lvd, 322], [cx + 10, 330], [cx - 60 * rvd, 290], [cx - 122 * rvd * col, 214], [cx - 132 * Math.max(ra, rvd * 0.8) * col, 130], [cx - 100 * ra, 62], [cx - 30, 44]];
    if (eff) { const k = 1 + eff * 0.11; sm(c, out.map(p => [cx + (p[0] - cx) * k + (p[0] < cx ? -eff * 5 : eff * 5), 184 + (p[1] - 184) * (1 + eff * 0.07)]), PERI, 3, o.blood ? '#7a1a1f' : '#c9a646'); A.eff = [cx + 132 * lvd + eff * 8, 190]; A.peri = [cx + 108 * lvd + eff * 14, 112]; }
    else { sm(c, out.map(p => [cx + (p[0] - cx) * 1.035, 184 + (p[1] - 184) * 1.03]), PERI, 2); }
    sm(c, out, MUS2, 2, MUS);
    c.save(); c.globalAlpha = 0.16; for (let i = 0; i < 260; i++) { const x = cx - 150 + r() * 300, y = 40 + r() * 290; ln(c, [[x, y], [x + 5 + r() * 8, y + 3 + r() * 6]], '#4a1512', 1.2); } c.restore();
    const sp = cx - 10;                                                                      // septum
    const LV = [[sp + wl * 0.6, 150], [sp + wl * 0.7 + 4, 250], [cx + 22 * lvd, 300 - wl * 0.4], [cx + 78 * lvd - wl * 0.2, 250], [cx + 110 * lvd - wl, 176], [cx + 98 * lvd - wl * 0.5, 140], [sp + wl * 0.6, 150]];
    const RV = [[sp - wl * 0.55, 150], [sp - wl * 0.5 - 2, 250], [cx - 52 * rvd, 270], [cx - 108 * rvd * col, 208], [cx - 112 * rvd * col, 150], [sp - wl * 0.55, 150]];
    sm(c, LV, 0, 0, BLO); sm(c, RV, 0, 0, BLD);
    blob(c, cx + 58 * la, 92, 50 * la, 36 * la, BLO, 'la', 0.07); blob(c, cx - 72 * ra, 100, 46 * ra, 40 * (o.col ? 0.8 : 1) * Math.min(1.3, ra + 0.2), BLD, 'ra', 0.07);
    if (o.scar) { const z = o.scar === 'apex' ? [[cx + 60 * lvd, 280], [cx + 24 * lvd, 316], [sp + 4, 286]] : o.scar === 'sept' ? [[sp, 150], [sp - 2, 220], [sp + 4, 280]] : [[cx + 116 * lvd, 150], [cx + 110 * lvd, 216], [cx + 84 * lvd, 268]]; sm(c, z, '#e7dccb', wl * 0.8); A.scar = z[1]; }
    // valves
    const mv = [[sp + wl * 0.6, 146], [cx + 98 * lvd - wl * 0.5, 138]], tv = [[sp - wl * 0.55, 148], [cx - 112 * rvd * col, 148]];
    const leaf = (a, b, t, colr, w) => ln(c, [a, [a[0] + (b[0] - a[0]) * t, a[1] + 22 + (b[1] - a[1]) * t]], colr, w);
    leaf(mv[0], mv[1], o.ms ? 0.4 : 0.47, o.ms ? '#f5f0e0' : '#f1e3c8', o.ms ? 7 : 3.5); leaf(mv[1], mv[0], o.ms ? 0.4 : o.mr ? 0.3 : 0.47, o.ms ? '#f5f0e0' : '#f1e3c8', o.ms ? 7 : 3.5);
    leaf(tv[0], tv[1], 0.46, '#e8dcc4', 3); leaf(tv[1], tv[0], o.tr ? 0.3 : 0.46, '#e8dcc4', 3);
    A.mv = [(mv[0][0] + mv[1][0]) / 2, 160]; A.tv = [(tv[0][0] + tv[1][0]) / 2, 162];
    for (const [x0, x1] of [[cx + 30 * lvd, cx + 40 * lvd], [cx + 62 * lvd, cx + 52 * lvd]]) { ln(c, [[x0, 262], [x1, 172]], '#f1e3c8', 1.4); blob(c, x0, 262, 7, 12, MUS2, 'pap' + x0, 0.1); }
    const jet = (x, y, dx, dy, colr) => { c.save(); const g = c.createLinearGradient(x, y, x + dx, y + dy); g.addColorStop(0, colr); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + dx - 22, y + dy); c.lineTo(x + dx + 22, y + dy); c.lineTo(x + 4, y); c.fill(); c.restore(); };
    if (o.mr) { jet(A.mv[0] + 6, 152, 14, -84 * la, 'rgba(255,214,80,.95)'); A.jet = [A.mv[0] + 14, 104]; }
    if (o.tr) { jet(A.tv[0] - 8, 152, -10, -80, 'rgba(255,214,80,.95)'); A.jet = [A.tv[0] - 14, 106]; }
    if (o.ms) { jet(A.mv[0], 170, 4, 70, 'rgba(255,214,80,.9)'); A.jet = [A.mv[0] + 2, 214]; }
    if (o.veg === 'mv') { blob(c, A.mv[0] - 6, 150, 10, 8, '#d8d2a0', 'veg', 0.35); A.veg = [A.mv[0] - 6, 150]; }
    if (o.veg === 'tv') { blob(c, A.tv[0] + 4, 152, 11, 9, '#d8d2a0', 'veg', 0.35); A.veg = [A.tv[0] + 4, 152]; }
    if (o.thr) { blob(c, cx + 26 * lvd, 284 - wl * 0.3, 24, 14, '#4a1a12', 'thr', 0.22); A.thr = [cx + 26 * lvd, 282 - wl * 0.3]; }
    if (o.clotp) { blob(c, cx - 150 * ra, 120, 26, 58, '#3d0c10', 'clotp', 0.2, 0.15); A.clotp = [cx - 150 * ra, 120]; }
    if (o.lead) { ln(c, [[cx - 96, 30], [cx - 84 * ra, 80], [cx - 60, 170], [cx - 40 * rvd, 256]], '#dfe7ee', 2.4); el(c, cx - 40 * rvd, 256, 4, 4, '#fff'); A.lead = [cx - 40 * rvd, 256]; }
    // wiring of the heart
    if (o.cond) { const Y = '#ffe14d', san = [cx - 100 * ra, 70], avn = [sp - 4, 138];
      el(c, san[0], san[1], 7, 5, o.cond === 'sinus' || o.cond === 'brady' || o.cond === 'chb' || o.cond === 'mob2' ? Y : '#7d6a2a'); el(c, avn[0], avn[1], 6, 6, Y); A.san = san; A.avn = avn;
      const his = [[avn[0], avn[1]], [sp, 170]], lb = [[sp, 170], [sp + wl, 250], [cx + 24 * lvd, 300]], rb = [[sp, 170], [sp - wl * 0.8, 250], [cx - 50 * rvd, 268]];
      const dim = o.cond === 'chb' ? 0.25 : 1; c.save(); c.globalAlpha = dim; ln(c, his, Y, 3); sm(c, lb, Y, 2.4); sm(c, rb, Y, 2.4); c.restore();
      if (o.cond === 'chb' || o.cond === 'mob2') { ln(c, [[avn[0] - 12, avn[1] + 14], [avn[0] + 12, avn[1] + 22]], '#ff5a4d', 5); A.block = [avn[0], avn[1] + 18]; if (o.cond === 'chb') { el(c, sp + 2, 226, 6, 6, '#ff9d3c'); A.esc = [sp + 2, 226]; } }
      if (o.cond === 'af') { c.save(); c.strokeStyle = Y; c.lineWidth = 2; for (let i = 0; i < 22; i++) { const x = (i % 2 ? cx + 58 * la : cx - 72 * ra) + (r() - 0.5) * 70, y = 96 + (r() - 0.5) * 50; c.beginPath(); c.arc(x, y, 5 + r() * 7, r() * 6, r() * 6 + 4); c.stroke(); } c.restore(); A.af = [cx + 58 * la, 92]; }
      if (o.cond === 'flutter') { c.save(); c.strokeStyle = Y; c.lineWidth = 4; c.beginPath(); c.ellipse(cx - 72 * ra, 106, 34 * ra, 30, 0, 0.5, 6.1); c.stroke(); c.fillStyle = Y; c.beginPath(); c.moveTo(cx - 72 * ra + 34 * ra, 96); c.lineTo(cx - 72 * ra + 34 * ra - 9, 112); c.lineTo(cx - 72 * ra + 34 * ra + 9, 112); c.fill(); c.restore(); A.loop = [cx - 72 * ra - 30, 100]; }
      if (o.cond === 'svt') { c.save(); c.strokeStyle = Y; c.lineWidth = 3.5; c.beginPath(); c.ellipse(avn[0], avn[1], 15, 13, 0, 0.4, 6); c.stroke(); c.restore(); A.loop = [avn[0] + 15, avn[1]]; }
      if (o.cond === 'vt') { const f = [cx + 74 * lvd, 248]; el(c, f[0], f[1], 9, 9, '#ff9d3c'); c.save(); c.strokeStyle = '#ff9d3c'; c.lineWidth = 2.5; for (const rr of [18, 30, 44]) { c.beginPath(); c.arc(f[0], f[1], rr, 2.2, 4.6); c.stroke(); } c.restore(); A.focus = f; }
    }
    c.restore();
    A.lv = [cx + 56 * lvd, 210]; A.rv = [cx - 62 * rvd * col, 200]; A.la = [cx + 58 * la, 92]; A.ra = [cx - 72 * ra, 100]; A.sept = [sp, 206]; A.lvw = [cx + 108 * lvd, 196]; A.rvw = [cx - 118 * rvd * col, 190]; A.apex = [cx + 24 * lvd, 316];
    for (const k in A) A[k] = [cx + (A[k][0] - cx) * sc, 178 + (A[k][1] - 178) * sc];
    return A;
  }
  // o: {art: 'lad' | 'rca' | 'lcx' | 'lm', rv (right ventricle wall too), depth 0..1 (how far the death has spread from the inner layer to the outer), risk (show the area at risk), big (1 = proximal: larger territory)}
  function shortAx(c, o = {}) {
    bg(c); const A = {}, cx = 350, cy = 184, Ro = 118, Ri = 66;
    // right ventricle crescent on the left, left ventricle ring
    c.beginPath(); c.ellipse(cx - 72, cy + 4, 136, 122, 0, 0, TAU); c.fillStyle = MUS2; c.fill(); c.beginPath(); c.ellipse(cx - 76, cy + 4, 124, 108, 0, 0, TAU); c.fillStyle = BLD; c.fill();
    el(c, cx, cy, Ro, Ro, MUS, 0, MUS2, 2); 
    const seg = (a0, a1, r0, r1, colr) => { c.beginPath(); c.arc(cx, cy, r1, a0, a1); c.arc(cx, cy, r0, a1, a0, true); c.closePath(); c.fillStyle = colr; c.fill(); };
    // angles (canvas: 0 = patient's left / lateral wall, -90 = front, 180 = septum, 90 = bottom)
    const D = Math.PI / 180, T = {lad: [-150 - (o.big ? 25 : 0), -50 + (o.big ? 10 : 0)], rca: [50, 160], lcx: [-50, 50], lm: [-175, 50]}[o.art] || null;
    if (T) { const a0 = T[0] * D, a1 = T[1] * D; if (o.risk !== 0) seg(a0, a1, Ri, Ro, '#8d6a8f'); const d = Math.max(0.06, Math.min(1, o.depth == null ? 1 : o.depth)); seg(a0 + 0.05, a1 - 0.05, Ri, Ri + (Ro - Ri) * d, '#d9cfa9');
      const am = (a0 + a1) / 2; A.dead = [cx + Math.cos(am) * (Ri + (Ro - Ri) * d * 0.5), cy + Math.sin(am) * (Ri + (Ro - Ri) * d * 0.5)]; A.risk = [cx + Math.cos(am + 0.5) * (Ro - 8), cy + Math.sin(am + 0.5) * (Ro - 8)]; }
    if (o.rv) { c.save(); c.beginPath(); c.ellipse(cx - 72, cy + 4, 136, 122, 0, 0.5, 2.2); c.lineWidth = 13; c.strokeStyle = '#d9cfa9'; c.stroke(); c.restore(); A.rvw = [cx - 110, cy + 118]; }
    el(c, cx, cy, Ri, Ri, BLO); blob(c, cx + 30, cy - 34, 12, 16, MUS2, 'p1', 0.1); blob(c, cx + 24, cy + 38, 12, 16, MUS2, 'p2', 0.1);
    // the arteries on the surface
    const art = (ang, name, blocked) => { const x = cx + Math.cos(ang * D) * (Ro + 10), y = cy + Math.sin(ang * D) * (Ro + 10); el(c, x, y, 13, 11, FAT); el(c, x, y, 7, 7, blocked ? '#2b0507' : '#e0303c', 0, '#7a1016', 2); A[name] = [x, y]; };
    art(-112, 'lad', o.art === 'lad' || o.art === 'lm'); art(112, 'rca', o.art === 'rca'); art(8, 'lcx', o.art === 'lcx' || o.art === 'lm');
    A.lv = [cx, cy]; A.rv = [cx - 160, cy]; A.sept = [cx - Ro + 24, cy]; A.wall = [cx + Ro - 20, cy + 60];
    I.txt(c, 'front', cx, 26, {align: 'center', color: '#9fb4c4'}); I.txt(c, 'back', cx, 350, {align: 'center', color: '#9fb4c4'});
    return A;
  }
  // o: {as 0..3, ar 0..3, veg, bicusp, lvh, lvd, root (cm)}
  function root(c, o = {}) {
    bg(c); const A = {}, lvd = o.lvd || 1, wl = 20 * (o.lvh ? 1.6 : 1), rt = (o.root || 3.2) * 13;
    // left ventricle
    sm(c, [[280, 150], [200 - 30 * lvd, 180], [150 - 40 * lvd, 260], [210, 340], [330, 330], [392, 240], [388, 150], [280, 150]], MUS2, 2, MUS);
    sm(c, [[290, 162], [214 - 26 * lvd + wl * 0.5, 190], [172 - 36 * lvd + wl, 258], [220, 322 - wl * 0.5], [318, 312 - wl * 0.4], [370 - wl * 0.5, 236], [366 - wl * 0.4, 164], [290, 162]], 0, 0, BLO);
    // aorta
    sm(c, [[300 - rt * 0.5, 160], [296 - rt * 0.62, 110], [300 - rt * 0.5, 40], [306 - rt * 0.5, 10]], '#c9434b', 9); sm(c, [[356 + rt * 0.0, 160], [366 + rt * 0.2, 110], [352, 40], [350, 10]], '#c9434b', 9);
    c.fillStyle = BLO; c.beginPath(); c.moveTo(304 - rt * 0.5, 160); c.quadraticCurveTo(298 - rt * 0.62, 110, 306 - rt * 0.5, 10); c.lineTo(346, 10); c.quadraticCurveTo(364 + rt * 0.2, 110, 352, 160); c.fill();
    // valve cusps
    const as = o.as || 0, ar = o.ar || 0, lx = 304 - rt * 0.5, rx = 352, my = 150, th = 3 + as * 3.2, open = 1 - as * 0.27;
    const cusp = (x0, dir) => { const tipx = x0 + dir * (10 + (1 - open) * 14), tipy = my - 44 * open - 6; sm(c, [[x0, my], [x0 + dir * 4, my - 22], [tipx, tipy]], as ? '#f3ecd6' : '#f1e3c8', th); if (as > 1) { blob(c, tipx, tipy + 6, 4 + as * 2, 4 + as * 1.6, '#fbf6e6', 'ca' + dir, 0.4); } return [tipx, tipy]; };
    const t1 = cusp(lx, 1), t2 = cusp(rx, -1); A.valve = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2 + 10]; A.cusp = t1;
    const jet = (x, y, dx, dy, w, colr) => { c.save(); const g = c.createLinearGradient(x, y, x + dx, y + dy); g.addColorStop(0, colr); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + dx - w, y + dy); c.lineTo(x + dx + w, y + dy); c.lineTo(x + 3, y); c.fill(); c.restore(); };
    if (as) { jet(A.valve[0], A.valve[1] - 8, 6, -100, 8 + (3 - as) * 6, 'rgba(255,214,80,.95)'); A.jet = [A.valve[0] + 4, 60]; }
    if (ar) { jet(A.valve[0], my + 2, -40, 110, 8 + ar * 9, 'rgba(255,214,80,.95)'); A.jet = [A.valve[0] - 26, my + 76]; }
    if (o.veg) { blob(c, t1[0] + 4, t1[1] + 12, 11, 9, '#d8d2a0', 'veg', 0.35); A.veg = [t1[0] + 4, t1[1] + 12]; }
    A.lv = [280, 250]; A.wall = [384 - wl * 0.3, 210]; A.aorta = [330 - rt * 0.2, 70]; A.sept = [190 - 30 * lvd, 200];
    return A;
  }
  // o: {load 0..1 (how much of the lung arteries is blocked), saddle, rvd, side}
  function peCut(c, o = {}) {
    bg(c); const A = {}, rvd = o.rvd || 1;
    // right ventricle below, main lung artery rising and dividing
    sm(c, [[240, 350], [190 - 40 * rvd, 290], [220 - 30 * rvd, 220], [300, 200], [392, 224], [420 + 30 * rvd, 290], [380, 350]], MUS2, 2, MUS);
    sm(c, [[254, 350], [214 - 34 * rvd, 290], [238 - 24 * rvd, 236], [300, 220], [374, 240], [398 + 24 * rvd, 290], [366, 350]], 0, 0, BLD);
    const tube = (pts, w) => { sm(c, pts, '#5a6fb8', w + 8); sm(c, pts, BLD, w); };
    tube([[300, 232], [304, 170], [310, 120]], 46); tube([[310, 124], [230, 96], [130, 78], [40, 84]], 34); tube([[310, 124], [400, 92], [510, 76], [600, 84]], 34);
    tube([[130, 78], [90, 40], [50, 22]], 16); tube([[130, 80], [90, 120], [40, 140]], 16); tube([[510, 76], [550, 40], [596, 24]], 16); tube([[510, 78], [552, 118], [600, 140]], 16);
    const CL = '#3a0a0e', ld = o.load == null ? 0.5 : o.load;
    if (o.saddle) { sm(c, [[196, 92], [262, 104], [310, 126], [360, 104], [430, 88]], CL, 20); A.clot = [310, 122]; }
    else { sm(c, o.side === 'L' ? [[470, 80], [520, 76], [560, 50]] : [[170, 82], [124, 78], [84, 50]], CL, 12 + ld * 8); A.clot = o.side === 'L' ? [520, 74] : [124, 76]; }
    if (ld > 0.4) { sm(c, [[90, 120], [60, 132]], CL, 11); sm(c, [[552, 118], [584, 132]], CL, 11); A.clot2 = [570, 126]; }
    A.rv = [306, 296]; A.pa = [304, 176]; A.rvw = [206 - 36 * rvd, 290]; A.right = [70, 84]; A.left = [590, 84];
    return A;
  }
  // o: {k (mEq/L)}: the action potential of a ventricle cell, normal (dashed) and at this potassium
  function apCurve(c, o = {}) {
    bg(c); const A = {}, k = o.k || 4.2, x0 = 70, x1 = 600, y = v => 50 + (40 - v) * 1.95, X = t => x0 + t * (x1 - x0) / 500;
    c.strokeStyle = '#2b3a46'; c.lineWidth = 1; for (const v of [40, 0, -40, -80]) { c.beginPath(); c.moveTo(x0, y(v)); c.lineTo(x1, y(v)); c.stroke(); I.txt(c, String(v), x0 - 8, y(v) + 7, {align: 'right', color: '#9fb4c4', plate: 0}); }
    const ap = kk => { const rest = Math.max(-102, Math.min(-55, 61.5 * Math.log10(kk / 140) + 4)), up = kk > 5.5 ? Math.max(0.25, 1 - (kk - 5.5) * 0.28) : 1, dur = kk > 5 ? Math.max(170, 290 - (kk - 5) * 45) : kk < 3.5 ? 290 + (3.5 - kk) * 110 : 290, pk = 30 * up - (1 - up) * 20;
      return {rest, dur, f: t => t < 40 ? rest : t < 40 + 4 / up ? rest + (pk - rest) * (t - 40) / (4 / up) : t < 60 ? pk - (pk - 10 * up) * (t - 44) / 16 : t < 40 + dur * 0.7 ? 10 * up - (t - 60) * 0.06 : t < 40 + dur ? (10 * up - (dur * 0.7 - 20) * 0.06) + (rest - (10 * up - (dur * 0.7 - 20) * 0.06)) * ((t - 40 - dur * 0.7) / (dur * 0.3)) ** 1.6 : rest}; };
    const draw = (kk, colr, dash, w) => { const a = ap(kk); c.save(); if (dash) c.setLineDash([7, 6]); c.beginPath(); for (let t = 0; t <= 500; t += 2) { const px = X(t), py = y(a.f(t)); t ? c.lineTo(px, py) : c.moveTo(px, py); } c.strokeStyle = colr; c.lineWidth = w; c.stroke(); c.restore(); return a; };
    draw(4.2, '#8fa3b3', 1, 2); const a = draw(k, '#ffd86b', 0, 3.4);
    A.rest = [X(20), y(a.rest)]; A.up = [X(44), y(a.f(43))]; A.plat = [X(150), y(a.f(150))]; A.end = [X(40 + a.dur), y(a.rest)]; A.norm = [X(360), y(-88)]; A.restmv = Math.round(a.rest); A.dur = Math.round(a.dur);
    I.txt(c, 'mV', x0 - 8, 44, {align: 'right', color: '#9fb4c4', plate: 0}); I.txt(c, '0.5 second', x1, y(-104) + 26, {align: 'right', color: '#9fb4c4', plate: 0});
    return A;
  }
  return {four, shortAx, root, peCut, apCurve};
})();
