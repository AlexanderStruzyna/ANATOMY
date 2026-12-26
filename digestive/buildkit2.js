// digestive/buildkit2.js: pictures for the digestive case builder, drawn from the numbers of the build.
// All on a 640 x 360 field; the patient's right is on the left of the picture, as on a real scan.
//   endo(c, o)     view down an endoscope: ulcer (Forrest class), varices (grade, red marks), tear, diverticulum
//   ctAx(c, o)     CT slice across the belly, upper (liver, gallbladder, pancreas) or lower (appendix, bowel loops)
//   axr(c, o)      plain abdominal X-ray: small bowel or large bowel obstruction, sigmoid volvulus
//   usGB(c, o)     ultrasound of the gallbladder: stones with shadows, wall, fluid, bile duct width
//   biliary, stomach, rlq, bowel, portal: color cutaways
window.GICUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, poly, rng, gy, TAU} = I, BG = '#141a20';
  const bg = c => { c.fillStyle = BG; c.fillRect(0, 0, 640, 360); };
  const tube = (c, pts, w, wall, lum, lw = 3) => { sm(c, pts, wall, w + lw * 2); sm(c, pts, lum, w); };
  const along = (pts, t) => { const n = pts.length - 1, f = Math.max(0, Math.min(0.999, t)) * n, i = Math.floor(f), u = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; };

  // ---------- endoscope ----------
  function endo(c, o = {}) {
    const A = {}, r = rng(o.seed || 'e'), colon = o.kind === 'divert', lx = 300, ly = 150;
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360); c.save(); c.beginPath(); c.arc(320, 180, 172, 0, TAU); c.clip();
    const g = c.createRadialGradient(lx, ly, 8, 320, 180, 200); g.addColorStop(0, '#2a0806'); g.addColorStop(0.16, '#7c2a22'); g.addColorStop(0.5, colon ? '#e09a84' : '#d9776a'); g.addColorStop(1, colon ? '#f0b8a0' : '#e8907e'); c.fillStyle = g; c.fillRect(0, 0, 640, 360);
    // folds
    for (let i = 0; i < (colon ? 4 : 7); i++) { const rr = 46 + i * (colon ? 40 : 24) + r() * 8; c.beginPath(); if (colon) { for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.5 + i * 0.3; c.lineTo(lx + Math.cos(a) * rr, ly + Math.sin(a) * rr * 0.9); } c.closePath(); } else c.ellipse(lx + i * 3, ly + i * 4, rr, rr * 0.82, r(), r() * 2, r() * 2 + 3.6);
      c.strokeStyle = 'rgba(120,30,24,.45)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(255,220,205,.28)'; c.lineWidth = 2; c.translate(2, 3); c.stroke(); c.translate(-2, -3); }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = 60 + r() * 110; sm(c, [[320 + Math.cos(a) * d, 180 + Math.sin(a) * d], [320 + Math.cos(a + 0.2) * (d + 14), 180 + Math.sin(a + 0.2) * (d + 12)], [320 + Math.cos(a + 0.3) * (d + 30), 180 + Math.sin(a + 0.25) * (d + 26)]], 'rgba(150,30,30,.35)', 1.2); }
    const K = o.kind || 'ulcer', F = o.forrest || 'clean', ux = 392, uy = 214;
    if (K === 'ulcer') { blob(c, ux, uy, 50, 38, '#a8352c', 'ur', 0.12); blob(c, ux, uy, 41, 30, '#efe3b4', 'ub', 0.14); blob(c, ux + 4, uy + 3, 30, 20, '#e2d096', 'ub2', 0.2); A.ulcer = [ux - 26, uy - 12]; A.rim = [ux + 46, uy - 8];
      if (F === 'spot') { for (let i = 0; i < 5; i++) el(c, ux - 18 + r() * 36, uy - 10 + r() * 20, 3, 2.4, '#3c1410'); A.sign = [ux, uy]; }
      if (F === 'clot') { blob(c, ux + 2, uy, 20, 15, '#3a0c0c', 'cl', 0.25); el(c, ux - 4, uy - 5, 5, 3, 'rgba(255,255,255,.25)'); A.sign = [ux + 2, uy]; }
      if (F === 'vessel' || F === 'ooze' || F === 'spurt') { el(c, ux, uy, 7, 6, '#7c1512', 0, '#3a0c0c', 1.5); el(c, ux - 2, uy - 2, 2, 1.5, 'rgba(255,255,255,.5)'); A.sign = [ux, uy]; }
      if (F === 'ooze') { sm(c, [[ux, uy + 4], [ux - 4, uy + 30], [ux - 14, uy + 62], [ux - 30, uy + 100]], '#b01018', 7); blob(c, ux - 40, uy + 110, 46, 20, '#8c0c14', 'pl', 0.2); A.blood = [ux - 12, uy + 56]; }
      if (F === 'spurt') { sm(c, [[ux, uy], [ux - 40, uy - 70], [ux - 100, uy - 78], [ux - 150, uy - 20]], '#d81420', 5); sm(c, [[ux, uy], [ux - 36, uy - 60], [ux - 92, uy - 66]], '#ff5a5a', 1.6); blob(c, ux - 160, uy + 6, 50, 34, '#9c0c14', 'pl', 0.2); A.blood = [ux - 70, uy - 72]; } }
    if (K === 'varix') { const n = 4, gr = o.grade || 2; for (let i = 0; i < n; i++) { const a = 0.5 + i * TAU / n, w = 10 + gr * 9, pts = []; for (let k = 0; k <= 6; k++) { const d = 24 + k * 30, wob = Math.sin(k * 1.3 + i) * (gr > 1 ? 0.12 : 0.04); pts.push([lx + Math.cos(a + wob) * d, ly + Math.sin(a + wob) * d * 0.92]); }
        sm(c, pts, 'rgba(70,40,90,.55)', w + 5); sm(c, pts, '#8a7fb4', w); sm(c, pts.map(p => [p[0] - 3, p[1] - 3]), 'rgba(220,215,245,.5)', w * 0.25);
        if (o.wale) for (let k = 2; k < 6; k += 1.5) { const p = along(pts, k / 6); el(c, p[0], p[1], 9, 3, '#c0202a', a); if (!A.wale) A.wale = p; }
        if (i === 0) { A.varix = along(pts, 0.6); if (o.bleed) { const p = along(pts, 0.45); sm(c, [p, [p[0] - 50, p[1] + 30], [p[0] - 120, p[1] + 90]], '#d81420', 6); el(c, p[0], p[1], 5, 5, '#fff2c0'); blob(c, 210, 300, 80, 28, '#8c0c14', 'pl', 0.2); A.blood = [p[0] - 60, p[1] + 40]; } } } }
    if (K === 'tear') { const p = [[lx + 30, ly + 24], [lx + 50, ly + 44], [lx + 62, ly + 70], [lx + 78, ly + 96]]; sm(c, p, '#5a0c0c', 12); sm(c, p, '#c0202a', 6); sm(c, p, '#efe3b4', 1.6); A.tear = p[2]; if (o.bleed) { sm(c, [p[3], [p[3][0] - 10, p[3][1] + 40], [p[3][0] - 40, p[3][1] + 80]], '#b01018', 6); A.blood = [p[3][0] - 8, p[3][1] + 40]; } }
    if (K === 'divert') { const D = [[420, 230], [236, 250], [392, 112], [250, 96]]; D.forEach((p, i) => { el(c, p[0], p[1], 17, 13, '#2a0806', i); el(c, p[0], p[1], 21, 17, null, i, 'rgba(120,30,24,.6)', 3); }); A.tic = D[1]; A.neck = D[0];
      if (o.bleed) { sm(c, [D[0], [D[0][0] - 8, D[0][1] + 40], [D[0][0] - 30, D[0][1] + 90]], '#b01018', 8); blob(c, 360, 322, 90, 26, '#8c0c14', 'pl', 0.2); A.blood = [D[0][0] - 8, D[0][1] + 42]; } else el(c, D[0][0], D[0][1], 9, 7, '#3a0c0c'); }
    for (let i = 0; i < 7; i++) el(c, 200 + r() * 260, 60 + r() * 240, 3 + r() * 5, 1.5 + r() * 2, 'rgba(255,255,255,.5)', r() * 3);
    const v = c.createRadialGradient(320, 180, 110, 320, 180, 176); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); c.fillStyle = v; c.fillRect(0, 0, 640, 360); c.restore();
    A.lumen = [lx, ly]; A.wall = [200, 250]; return A;
  }

  // ---------- CT across the belly ----------
  function ctAx(c, o = {}) {
    const F = window.RealScan && window.RealScan.ctax && window.RealScan.ctax(c, o); if (F) return F;   // a real slice with the findings added
    const A = {}, r = rng(o.seed || 'c'), fat = 52;
    el(c, 320, 185, 196, 138, fat, 0, 150, 3); el(c, 320, 185, 176, 120, 112); el(c, 320, 183, 164, 109, fat);
    el(c, 320, 272, 32, 25, 226, 0, 250, 3); poly(c, [[303, 292], [337, 292], [346, 310], [320, 326], [294, 310]], 216); el(c, 320, 302, 9, 7, 66);
    for (const d of [-1, 1]) { el(c, 320 + d * 52, 270, 20, 28, 116, d * 0.15); el(c, 320 + d * 74, 308, 44, 20, 112, d * -0.1); }
    const asc = o.asc || 0;
    if (asc) { c.save(); c.beginPath(); c.ellipse(320, 183, 164, 109, 0, 0, TAU); c.clip(); el(c, 320, 183, 164, 109, 78); if (asc < 0.9) el(c, 320, 183 + 30 * (1 - asc), 150 - asc * 20, 100 - asc * 22, fat); c.restore(); A.asc = [182, 250]; }
    const ao = [334, 236], ivc = [296, 238]; el(c, ao[0], ao[1], 13, 13, o.contrast ? 236 : 118); el(c, ivc[0], ivc[1], 15, 10, o.contrast ? 190 : 110); A.ao = ao; A.ivc = ivc;
    if (!o.low) {
      // liver (picture left), stomach, spleen, kidneys
      const ci = o.cirr; blob(c, ci ? 214 : 222, 160, ci ? 76 : 96, ci ? 64 : 80, 128, 'liv', ci ? 0.2 : 0.08, -0.2); A.liver = [200, 140];
      if (ci) for (let i = 0; i < 9; i++) { const a = 1.6 + i * 0.5; el(c, 214 + Math.cos(a) * 74, 160 + Math.sin(a) * 60, 9, 7, 128); }
      blob(c, 444, 196, ci ? 40 : 28, ci ? 64 : 44, 126, 'spl', 0.08, 0.25); A.spleen = [444, 196];
      el(c, 396, 128, 54, 30, 100, 0.15, 132, 3); el(c, 396, 124, 42, 18, 16, 0.15); el(c, 400, 138, 40, 9, 84, 0.15); A.stomach = [396, 128];
      for (const d of [-1, 1]) { const kx = 320 + d * 108, ky = 252; el(c, kx, ky, 24, 32, o.contrast ? 196 : 120, d * 0.3); el(c, kx - d * 8, ky, 8, 12, 66, d * 0.3); }
      // pancreas: head near the duodenum (picture left of midline), tail toward the spleen
      const P = o.panc || {}, sw = P.sw || 0, pp = [[268, 206], [300, 200], [336, 196], [376, 190], [412, 186]];
      if (P.strand) { c.save(); c.globalAlpha = 0.55; sm(c, pp, 92, 54 + sw * 30); c.restore(); for (let i = 0; i < 26; i++) { const p = along(pp, r()), a = r() * TAU; ln(c, [p, [p[0] + Math.cos(a) * (30 + r() * 26), p[1] + Math.sin(a) * (22 + r() * 18)]], 96, 1.3); } A.strand = [356, 162]; }
      sm(c, pp, o.contrast ? 150 : 122, 20 + sw * 16); el(c, 266, 210, 17 + sw * 9, 19 + sw * 9, o.contrast ? 150 : 122); A.panc = along(pp, 0.6); A.head = [266, 210];
      if (P.nec) { const n = P.nec; sm(c, [along(pp, 0.45), along(pp, 0.45 + n * 0.25), along(pp, 0.45 + n * 0.5)], 74, 16 + sw * 14); A.nec = along(pp, 0.45 + n * 0.25); if (P.gas) { for (let i = 0; i < 6; i++) { const p = along(pp, 0.45 + r() * n * 0.5); el(c, p[0], p[1] - 4 + r() * 8, 3 + r() * 3, 3, 6); } A.gas = along(pp, 0.5 + n * 0.2); } }
      if (P.coll) { blob(c, 400, 158, 46, 26, 80, 'col', 0.2, 0.2); el(c, 400, 158, 48, 28, null, 0.2, 140, 2); A.coll = [400, 158]; }
      el(c, 244, 224, 17, 15, 106, 0, 128, 2.5); el(c, 244, 224, 9, 7, 30); A.duo = [244, 224];
      // gallbladder under the liver, bile duct in the head of the pancreas
      const Gb = o.gb; { const gx = 252, gy2 = 150, w = Gb && Gb.wall ? 6 : 2; if (Gb && Gb.fluid) { c.save(); c.globalAlpha = 0.8; blob(c, gx, gy2, 36, 30, 84, 'gf', 0.2); c.restore(); for (let i = 0; i < 10; i++) { const a = r() * TAU; ln(c, [[gx + Math.cos(a) * 30, gy2 + Math.sin(a) * 24], [gx + Math.cos(a) * 46, gy2 + Math.sin(a) * 38]], 96, 1.2); } }
        el(c, gx, gy2, 22 + (Gb && Gb.big ? 5 : 0), 17 + (Gb && Gb.big ? 4 : 0), 70, 0.4, Gb && Gb.wall ? 150 : 110, w); A.gb = [gx, gy2 - 4];
        if (Gb && Gb.stones) { for (let i = 0; i < Gb.stones; i++) el(c, gx - 8 + i * 7, gy2 + 8 - (i % 2) * 3, 4.5, 4, 236); A.stone = [gx - 4, gy2 + 8]; } }
      const cb = o.cbd || 4; el(c, 274, 216, cb * 0.8, cb * 0.8, 70); A.cbd = [274, 216]; if (o.cbdStone) { el(c, 274, 216, 3.5, 3.5, 240); A.cbdStone = [274, 216]; }
      if (cb > 7) { for (let i = 0; i < 6; i++) { const a = 2.6 + i * 0.5; ln(c, [[236, 160], [236 + Math.cos(a) * (30 + i * 5), 160 + Math.sin(a) * 34]], 84, 3); } A.ducts = [212, 170]; }
    } else {
      // lower slice: colon at the sides, small bowel in the middle, appendix off the cecum (picture left)
      const S = o.sbo, L = o.lbo;
      for (const d of [-1, 1]) { const cx = 320 + d * 136, cy = 196, big = L ? (d < 0 ? 40 : 30) : 17, col = S ? 9 : big; el(c, cx, cy, col, col * 1.1, 122); el(c, cx, cy, col * 0.72, col * 0.8, S ? 60 : L ? 12 : 30); if (L) ln(c, [[cx - col * 0.7, cy + 6], [cx + col * 0.7, cy + 6]], 90, 0); A[d < 0 ? 'cecum' : 'desc'] = [cx, cy]; }
      if (L) { c.fillStyle = gy(84); for (const d of [-1, 1]) { const cx = 320 + d * 136, col = d < 0 ? 40 : 30; c.save(); c.beginPath(); c.ellipse(cx, 196, col * 0.72, col * 0.8, 0, 0, TAU); c.clip(); c.fillRect(cx - 50, 204, 100, 60); c.restore(); } A.level = [184, 214]; }
      const n = S ? 9 : 14;
      for (let i = 0; i < n; i++) { const a = -Math.PI * (0.06 + 0.88 * (i + r() * 0.6) / n), d = 0.3 + r() * 0.55, bx = 330 + Math.cos(a) * 96 * d + (r() - 0.5) * 30, by = 176 + Math.sin(a) * 70 * d + (i % 3) * 18, rr = S ? 24 + r() * 8 : 11 + r() * 6;
        const dead = S && S.strang && i < 3; el(c, bx, by, rr, rr * 0.84, dead ? 96 : o.contrast ? 150 : 120, r() * 3); c.save(); c.beginPath(); c.ellipse(bx, by, rr * 0.8, rr * 0.66, 0, 0, TAU); c.clip(); c.fillStyle = gy(S ? 10 : r() < 0.4 ? 10 : 76); c.fillRect(bx - 40, by - 40, 80, 80); if (S) { c.fillStyle = gy(82); c.fillRect(bx - 40, by + 2 - r() * 6, 80, 60); } c.restore();
        if (S && i === 4) A.dil = [bx, by - 8]; if (S && i === 4) A.fluid = [bx, by + 10]; if (dead && i === 1) A.dead = [bx, by]; }
      if (S) { for (let i = 0; i < 4; i++) { const bx = 250 + i * 13, by = 256 - i * 5; el(c, bx, by, 6, 4.5, 118, i); } A.flat = [262, 252]; A.trans = [300, 236]; el(c, 300, 236, 5, 5, 140); if (S.strang) { for (let i = 0; i < 12; i++) { const a = r() * TAU; ln(c, [[360, 190], [360 + Math.cos(a) * 60, 190 + Math.sin(a) * 40]], 92, 1.2); } blob(c, 420, 250, 30, 12, 82, 'ff', 0.2); A.free = [420, 250]; } }
      const P = o.app; if (P) { const ax = P.pos === 'retro' ? 176 : P.pos === 'pelvic' ? 232 : 214, ay = P.pos === 'retro' ? 232 : P.pos === 'pelvic' ? 262 : 238, rr = Math.max(4, P.mm * 0.95);
        if (P.strand) { c.save(); c.globalAlpha = 0.5; blob(c, ax, ay, rr + 22, rr + 16, 96, 'as', 0.25); c.restore(); for (let i = 0; i < 12; i++) { const a = r() * TAU; ln(c, [[ax + Math.cos(a) * rr, ay + Math.sin(a) * rr], [ax + Math.cos(a) * (rr + 22), ay + Math.sin(a) * (rr + 18)]], 100, 1.2); } }
        if (P.abscess) { blob(c, ax + 6, ay + 4, 30, 22, 80, 'ab', 0.2); el(c, ax + 6, ay + 4, 31, 23, null, 0, 168, 3); el(c, ax, ay - 6, 5, 4, 8); el(c, ax + 14, ay - 2, 3, 3, 8); A.abscess = [ax + 20, ay + 12]; }
        else { el(c, ax, ay, rr, rr * 0.9, P.mm > 6 ? 160 : 124); el(c, ax, ay, rr * 0.55, rr * 0.5, P.mm > 6 ? 78 : 20); }
        if (P.lith) { el(c, ax - 1, ay + 1, 3.6, 3.2, 246); A.lith = [ax - 1, ay + 1]; }
        if (P.air) { for (let i = 0; i < 3; i++) el(c, ax + 20 + i * 9, ay - 26 - i * 3, 3.5, 2.5, 6); A.air = [ax + 30, ay - 28]; }
        A.app = [ax, ay - rr * 0.5]; }
    }
    if (o.air) { c.save(); c.beginPath(); c.ellipse(320, 183, 164, 109, 0, 0, TAU); c.clip(); el(c, 320, 60, 120, 30, 4); c.restore(); A.air = [320, 82]; }
    return A;
  }

  // ---------- plain abdominal X-ray ----------
  function axr(c, o = {}) {
    const F = window.RealScan && window.RealScan.axr && window.RealScan.axr(c, o); if (F) return F;
    const A = {}, r = rng(o.seed || 'x'), K = o.kind || 'normal';
    const body = c.createLinearGradient(140, 0, 500, 0); body.addColorStop(0, gy(30)); body.addColorStop(0.2, gy(78)); body.addColorStop(0.5, gy(96)); body.addColorStop(0.8, gy(78)); body.addColorStop(1, gy(30)); c.fillStyle = body; c.fillRect(150, 0, 340, 360);
    c.save(); c.shadowBlur = 6; c.shadowColor = gy(150);
    for (let i = 0; i < 6; i++) { const y = 14 + i * 50; c.fillStyle = gy(168); c.fillRect(300, y, 40, 40); el(c, 308, y + 20, 5, 9, 196); el(c, 332, y + 20, 5, 9, 196); ln(c, [[300, y + 20], [280, y + 24]], 150, 5); ln(c, [[340, y + 20], [360, y + 24]], 150, 5); ln(c, [[320, y + 8], [320, y + 34]], 190, 3); }
    for (const d of [-1, 1]) { sm(c, [[320 + d * 30, 322], [320 + d * 90, 262], [320 + d * 150, 268], [320 + d * 172, 320], [320 + d * 140, 360]], 150, 16); sm(c, [[320 + d * 26, 360], [320 + d * 60, 330], [320 + d * 100, 350]], 140, 8);
      for (let i = 0; i < 3; i++) sm(c, [[320 + d * 24, 6 + i * 26], [320 + d * 100, -4 + i * 26], [320 + d * 160, 22 + i * 26]], 120, 6);
      c.globalAlpha = 0.25; poly(c, [[320 + d * 22, 60], [320 + d * 78, 280], [320 + d * 30, 280]], gy(130)); c.globalAlpha = 1; }
    c.restore(); c.globalAlpha = 0.3; blob(c, 228, 44, 70, 50, gy(140), 'lv', 0.1); c.globalAlpha = 1;
    const gas = (pts, w, lines, full) => { sm(c, pts, gy(22), w); sm(c, pts, gy(34), w * 0.5); const n = Math.round(lines); for (let i = 1; i < n; i++) { const p = along(pts, i / n), q = along(pts, Math.min(1, i / n + 0.02)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, h = w * 0.5 * (full ? 1 : 0.55), s = full ? -1 : (i % 2 ? -1 : 0.25); ln(c, [[p[0] + Math.cos(a) * h * s, p[1] + Math.sin(a) * h * s], [p[0] + Math.cos(a) * h, p[1] + Math.sin(a) * h]], gy(88), full ? 1.6 : 2.4); } };
    if (K === 'sbo') { const rows = [[[228, 120], [300, 108], [380, 118], [420, 130]], [[214, 160], [290, 148], [370, 156], [430, 170]], [[224, 200], [300, 188], [380, 196], [424, 208]], [[244, 238], [310, 228], [392, 240]]]; rows.forEach((p, i) => gas(p, 34 - i, 14, true)); A.loops = [300, 150]; A.valv = [370, 156];
      if (o.erect) { rows.forEach((p, i) => { c.fillStyle = gy(96); const x = p[0][0] + 20 + i * 22; c.fillRect(x, p[1][1] + 4, 70, 12); ln(c, [[x, p[1][1] + 4], [x + 70, p[1][1] + 4]], 130, 1.5); }); A.level = [rows[1][0][0] + 60, rows[1][1][1] + 6]; } A.colon = [200, 290]; }
    else if (K === 'lbo') { gas([[196, 290], [182, 220], [190, 140], [214, 96]], 54, 7); gas([[214, 92], [300, 78], [390, 84], [440, 100]], 44, 9); gas([[446, 104], [456, 170], [450, 230]], 38, 6); el(c, 196, 286, 34, 30, 22); A.cecum = [196, 286]; A.haustra = [300, 80]; A.cut = [448, 240]; el(c, 446, 250, 12, 8, gy(100)); }
    else if (K === 'volv') { const lp = [[300, 330], [240, 250], [220, 150], [258, 70], [320, 50], [374, 84], [392, 170], [370, 260], [336, 330]]; sm(c, lp, gy(20), 70); sm(c, lp, gy(30), 40); sm(c, [[318, 330], [312, 240], [308, 150], [312, 90]], gy(110), 4); A.loop = [250, 110]; A.cleft = [310, 180]; A.apex = [320, 50]; A.twist = [318, 326]; gas([[176, 280], [170, 200], [184, 130]], 30, 5); }
    else { gas([[196, 280], [188, 230], [196, 190]], 20, 4); gas([[250, 110], [320, 104], [380, 112]], 18, 5); gas([[440, 200], [446, 250]], 16, 3); for (let i = 0; i < 5; i++) el(c, 270 + r() * 110, 170 + r() * 90, 8 + r() * 6, 6 + r() * 4, 40, r() * 3); A.colon = [196, 230]; el(c, 330, 330, 22, 14, 44); A.rectum = [330, 330]; }
    if (K !== 'normal' && K !== 'volv' && !o.gasRectum) A.rectum = [330, 336];
    A.spine = [320, 180]; return A;
  }

  // ---------- gallbladder ultrasound ----------
  function usGB(c, o = {}) {
    const A = {}, r = rng(o.seed || 'u'); c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360);
    c.save(); c.beginPath(); c.moveTo(320, -20); c.arc(320, -20, 372, Math.PI * 0.2, Math.PI * 0.8); c.closePath(); c.clip();
    c.fillStyle = gy(74); c.fillRect(0, 0, 640, 360); for (let i = 0; i < 1700; i++) { c.fillStyle = gy(50 + r() * 62); c.fillRect(100 + r() * 440, r() * 350, 2.4, 1.6); }
    ln(c, [[110, 300], [300, 318], [530, 290]], 190, 5);                                                   // diaphragm / back wall
    for (let i = 0; i < 3; i++) { const x = 190 + i * 130, y = 70 + i * 30; el(c, x, y, 16, 6, 14, 0.3, 120, 1.5); }  // liver veins
    const gx = 318, gy2 = 176, w = o.wall || 2, big = o.big ? 1.15 : 1;
    if (o.fluid) { blob(c, gx, gy2, 122 * big, 60 * big, 12, 'pf', 0.12, 0.12); A.fluid = [gx - 96, gy2 + 34]; }
    c.save(); c.translate(gx, gy2); c.rotate(0.12); c.beginPath(); c.moveTo(-104 * big, 0); c.bezierCurveTo(-100 * big, -52 * big, 40, -50 * big, 96 * big, -14); c.bezierCurveTo(112 * big, -4, 110 * big, 12, 96 * big, 16); c.bezierCurveTo(40, 48 * big, -100 * big, 50 * big, -104 * big, 0); c.closePath(); c.fillStyle = gy(6); c.fill(); c.strokeStyle = gy(w > 3 ? 168 : 200); c.lineWidth = w * 1.5; c.stroke();
    if (w > 3) { c.strokeStyle = gy(60); c.lineWidth = 1.5; c.stroke(); }
    c.restore(); A.gb = [gx - 30, gy2 - 16]; A.wall = [gx - 100 * big, gy2 - 14]; A.neck = [gx + 98 * big, gy2 + 10];
    const n = o.stones || 0; for (let i = 0; i < n; i++) { const neck = o.neck && i === 0, x = neck ? gx + 88 * big : gx - 56 + i * 26, y = neck ? gy2 + 10 : gy2 + 30 * big - Math.abs(i - 1.5) * 4, rr = neck ? 11 : 9 + r() * 4;
      const sh = c.createLinearGradient(0, y, 0, 360); sh.addColorStop(0, 'rgba(0,0,0,.92)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = sh; c.beginPath(); c.moveTo(x - rr, y); c.lineTo(x + rr, y); c.lineTo(x + rr * 1.5, 360); c.lineTo(x - rr * 1.5, 360); c.fill();
      c.beginPath(); c.arc(x, y, rr, Math.PI, TAU); c.strokeStyle = gy(250); c.lineWidth = 4; c.stroke(); if (!A.stone || neck) A.stone = [x, y - rr + 2]; if (!A.shadow) A.shadow = [x, y + 80]; }
    if (o.sludge) { c.save(); c.globalAlpha = 0.6; el(c, gx - 20, gy2 + 28, 70, 12, 96, 0.12); c.restore(); A.sludge = [gx - 20, gy2 + 28]; }
    const cb = o.cbd || 4, dy = 268; ln(c, [[200, dy], [440, dy + 14]], 190, cb * 1.6 + 3); ln(c, [[200, dy], [440, dy + 14]], 8, cb * 1.6); ln(c, [[196, dy + 22], [444, dy + 40]], 150, 13); ln(c, [[196, dy + 22], [444, dy + 40]], 14, 10); A.cbd = [300, dy + 6]; A.pv = [380, dy + 36];
    if (o.cbdStone) { el(c, 420, dy + 13, 6, 5, 240); A.cbdStone = [420, dy + 13]; }
    c.restore(); A.liver = [200, 110]; return A;
  }

  // ---------- color cut: liver, gallbladder, bile ducts, pancreas, duodenum ----------
  function biliary(c, o = {}) {
    bg(c); const A = {}, P = o.panc || {}, dil = o.dil || 0, jd = o.jaund;
    c.beginPath(); c.moveTo(40, 120); c.bezierCurveTo(60, 10, 300, -10, 420, 40); c.bezierCurveTo(440, 70, 380, 96, 300, 110); c.bezierCurveTo(240, 124, 160, 190, 80, 180); c.bezierCurveTo(40, 172, 34, 150, 40, 120); c.fillStyle = jd ? '#8a5a2a' : '#8c4030'; c.fill(); c.strokeStyle = '#c98a6a'; c.lineWidth = 2.5; c.stroke(); A.liver = [130, 80];
    // stomach ghost and duodenum C-loop
    c.globalAlpha = 0.45; sm(c, [[470, 30], [520, 90], [500, 170], [420, 196]], '#c47a6a', 60); c.globalAlpha = 1; A.stomach = [500, 110];
    const duo = [[400, 188], [340, 186], [300, 214], [296, 270], [330, 318], [400, 326], [470, 310]]; tube(c, duo, 30, '#a85a4c', '#e0a08c'); A.duo = [318, 300];
    // pancreas tucked into the loop
    const pc = P.inf ? (P.inf > 0.6 ? '#c96a4a' : '#dba060') : '#e6c878', pp = [[340, 262], [400, 250], [470, 232], [540, 214], [590, 196]];
    if (P.inf) { c.globalAlpha = 0.35; sm(c, pp, '#ff8a6b', 70 + P.inf * 30); c.globalAlpha = 1; }
    sm(c, pp, '#8a6a3a', 44 + (P.inf || 0) * 16); sm(c, pp, pc, 40 + (P.inf || 0) * 16); el(c, 340, 264, 26 + (P.inf || 0) * 8, 30 + (P.inf || 0) * 8, pc, 0, '#8a6a3a', 2);
    for (let i = 0; i < 18; i++) { const p = along(pp, i / 18); el(c, p[0], p[1] + (i % 2 ? 8 : -8), 6, 5, 'rgba(120,90,40,.3)'); }
    if (P.nec) { const a = 0.3, b = 0.3 + P.nec * 0.55; sm(c, [along(pp, a), along(pp, (a + b) / 2), along(pp, b)], '#3a2c2a', 34 + (P.inf || 0) * 12); sm(c, [along(pp, a), along(pp, (a + b) / 2), along(pp, b)], '#5c4a44', 20); A.nec = along(pp, (a + b) / 2); if (P.gas) for (let i = 0; i < 5; i++) { const p = along(pp, a + (b - a) * (i + 0.5) / 5); el(c, p[0], p[1] - 4, 4, 4, '#d8e6ee'); } }
    if (P.coll) { blob(c, 500, 164, 62, 34, 'rgba(232,207,92,.55)', 'co', 0.2, -0.2); el(c, 500, 164, 64, 36, null, -0.2, '#e8cf5c', 2); A.coll = [500, 164]; }
    sm(c, [[352, 270], [400, 256], [470, 238], [540, 220], [584, 202]], '#f4eede', 3 + (P.duct ? 3 : 0)); A.pduct = [470, 238]; A.panc = [540, 196]; A.head = [344, 250];
    // ducts: right and left hepatic, common hepatic, cystic, common bile duct to the ampulla
    const dc = o.pus ? '#c9c24a' : '#5c9a4a', w = 7 + dil * 1.6, chd = [[250, 96], [262, 130], [272, 160]], cbd = [[272, 160], [284, 200], [300, 240], [318, 276]];
    sm(c, [[170, 70], [210, 84], [250, 96]], dc, w * 0.7); sm(c, [[330, 60], [290, 80], [250, 96]], dc, w * 0.7); if (dil > 2) { sm(c, [[120, 100], [170, 92], [210, 84]], dc, w * 0.5); sm(c, [[380, 50], [350, 56], [330, 60]], dc, w * 0.5); sm(c, [[160, 40], [190, 60], [210, 84]], dc, w * 0.4); }
    sm(c, chd, '#2f5a2a', w + 3); sm(c, chd, dc, w); sm(c, cbd, '#2f5a2a', w + 3); sm(c, cbd, dc, w); A.chd = chd[1]; A.cbd = cbd[1]; A.amp = [318, 278]; el(c, 318, 280, 6, 5, '#f0c0a0', 0, '#7a3a2a', 1.5);
    // gallbladder and cystic duct
    const inf = o.gbInf, gx = 176, gyy = 176; sm(c, [[214, 150], [240, 144], [256, 150], [272, 160]], '#2f5a2a', 9); sm(c, [[214, 150], [240, 144], [256, 150], [272, 160]], '#5c9a4a', 5); A.cystic = [244, 144];
    if (inf) { c.globalAlpha = 0.4; blob(c, gx, gyy, 62, 46, '#ff6a5a', 'gi', 0.15, -0.5); c.globalAlpha = 1; }
    c.save(); c.translate(gx, gyy); c.rotate(-0.55); c.beginPath(); c.ellipse(0, 0, 46 + (inf ? 6 : 0), 28 + (inf ? 5 : 0), 0, 0, TAU); c.fillStyle = inf ? '#7a8a3a' : '#4f8a3f'; c.fill(); c.strokeStyle = inf ? '#d8584a' : '#2f5a2a'; c.lineWidth = inf ? 7 : 3; c.stroke(); c.restore(); A.gb = [158, 170];
    const stn = (x, y, r) => { blob(c, x, y, r, r * 0.9, '#e8d9a0', 's' + x, 0.2); c.strokeStyle = '#6a5a2a'; c.lineWidth = 1.5; c.stroke(); };
    for (let i = 0; i < (o.n == null ? 3 : o.n); i++) stn(150 + i * 13, 196 - i * 9, 7 - (i % 2));
    const at = o.at; if (at === 'neck') { stn(212, 152, 9); A.stone = [212, 152]; } if (at === 'cbd') { stn(292, 222, 8); A.stone = [292, 222]; } if (at === 'amp') { stn(316, 272, 7); A.stone = [316, 272]; } if (!A.stone) A.stone = [156, 192];
    if (o.stent) { sm(c, [[262, 120], ...cbd, [330, 296]], '#6fd3ff', 3); A.stent = [290, 216]; }
    if (o.drain) { ln(c, [[60, 250], [160, 186]], '#6fd3ff', 4); A.drain = [100, 224]; }
    return A;
  }

  // ---------- color cut: esophagus, stomach and duodenum opened from the front ----------
  function stomach(c, o = {}) {
    bg(c); const A = {}, K = o.kind || 'du';
    tube(c, [[300, -10], [306, 40], [318, 84]], 22, '#a85a4c', '#e6a898'); A.eso = [302, 30];
    c.beginPath(); c.moveTo(304, 84); c.bezierCurveTo(330, 20, 470, 20, 480, 120); c.bezierCurveTo(488, 220, 400, 300, 300, 296); c.bezierCurveTo(262, 294, 240, 280, 226, 262); c.lineTo(236, 232); c.bezierCurveTo(280, 244, 330, 214, 330, 150); c.bezierCurveTo(330, 120, 326, 100, 332, 86); c.closePath(); c.fillStyle = '#d98a7a'; c.fill(); c.strokeStyle = '#a85a4c'; c.lineWidth = 5; c.stroke();
    c.save(); c.clip(); for (let i = 0; i < 7; i++) sm(c, [[350 + i * 16, 60], [372 + i * 15, 140], [340 + i * 10, 230], [270 + i * 6, 280]], 'rgba(150,60,50,.5)', 5); c.restore();
    A.fundus = [420, 50]; A.body = [430, 170]; A.antrum = [300, 270]; A.gej = [318, 86];
    el(c, 226, 248, 7, 19, '#a85a4c', 0.2); A.pyl = [226, 248];
    const duo = [[222, 248], [180, 240], [150, 262], [150, 310], [172, 352]]; tube(c, duo, 28, '#a85a4c', '#e6a898'); A.d1 = [190, 238];
    // arteries behind: celiac, left gastric up the lesser curve, gastroduodenal behind the first part of the duodenum
    sm(c, [[260, 150], [290, 120], [316, 100]], '#c0202a', 5); sm(c, [[260, 150], [220, 170], [200, 200], [196, 250], [200, 300]], '#c0202a', 5); el(c, 258, 152, 9, 9, '#c0202a'); A.lga = [288, 122]; A.gda = [198, 290]; A.celiac = [258, 152];
    const blood = (x, y, rx, ry) => { blob(c, x, y, rx, ry, '#8c0c14', 'bl', 0.2); el(c, x - rx * 0.3, y - ry * 0.3, rx * 0.2, ry * 0.15, 'rgba(255,255,255,.2)'); A.blood = [x, y]; };
    const ulcer = (x, y) => { blob(c, x, y, 17, 13, '#a8352c', 'u1', 0.15); blob(c, x, y, 12, 9, '#efe3b4', 'u2', 0.15); el(c, x, y, 3.5, 3.5, '#7c1512'); A.lesion = [x, y]; };
    if (K === 'du') { ulcer(190, 252); if (o.bleed) { sm(c, [[190, 252], [176, 276], [164, 300]], '#d81420', 5); blood(330, 276, 60 * o.bleed + 20, 14); } A.artery = A.gda; }
    if (K === 'gu') { ulcer(336, 150); if (o.bleed) { sm(c, [[340, 152], [352, 200], [340, 250]], '#d81420', 5); blood(330, 276, 60 * o.bleed + 20, 14); } A.artery = A.lga; }
    if (K === 'mw') { sm(c, [[322, 78], [330, 96], [340, 116]], '#5a0c0c', 9); sm(c, [[322, 78], [330, 96], [340, 116]], '#d81420', 4); A.lesion = [330, 96]; if (o.bleed) blood(330, 276, 40 * o.bleed + 16, 11); }
    if (K === 'var') { const g = o.grade || 2; for (let i = -1; i <= 1; i++) { const p = [[302 + i * 7, 0], [306 + i * 8 + Math.sin(i) * 3, 30], [312 + i * 7, 56], [320 + i * 8, 84]]; sm(c, p, '#4a3a7a', 3 + g * 2); sm(c, p, '#8a7fb4', 1.5 + g * 1.5); } for (let i = 0; i < 3; i++) sm(c, [[340 + i * 14, 70], [372 + i * 12, 54], [400 + i * 10, 62]], '#6a5aa0', 3 + g); A.lesion = [312, 56]; A.gvar = [384, 58];
      sm(c, [[196, 330], [250, 300], [330, 316], [420, 322], [520, 290]], '#3c4f9a', 12); sm(c, [[250, 300], [270, 240], [300, 180], [312, 120]], '#5a5aa8', 5); A.portal = [250, 302]; A.lgv = [286, 210];
      if (o.wale) for (let k = 0; k < 3; k++) el(c, 308 + k * 4, 26 + k * 18, 2.4, 5, '#d81420'); if (o.bleed) { sm(c, [[314, 60], [336, 110], [344, 180], [336, 250]], '#d81420', 5); blood(330, 276, 60 * o.bleed + 20, 14); } }
    return A;
  }

  // ---------- color cut: cecum, end of the small bowel and appendix ----------
  function rlq(c, o = {}) {
    bg(c); const A = {}, st = o.stage || 0, pos = o.pos || 'usual';
    const retro = pos === 'retro';
    const app = retro ? [[232, 258], [214, 220], [206, 170], [212, 120]] : pos === 'pelvic' ? [[250, 264], [290, 296], [340, 320], [392, 328]] : [[250, 262], [296, 280], [338, 300], [372, 332]];
    const drawApp = () => { const w = 12 + Math.min(3, st + 1) * 4, col = st >= 2 ? '#5a3a4a' : st >= 1 ? '#c8463a' : '#e08a78';
      if (st >= 1) { c.globalAlpha = 0.35; sm(c, app, '#ff6a5a', w + 26); c.globalAlpha = 1; }
      sm(c, app, st >= 2 ? '#2a1a22' : '#8a3a30', w + 4); sm(c, app, col, w); sm(c, app, st >= 1 ? '#e8dc8a' : '#f2c0b0', w * 0.3);
      if (st >= 1) for (let i = 0; i < 5; i++) { const p = along(app, 0.2 + i * 0.17); sm(c, [[p[0] - 4, p[1] - w * 0.5], [p[0] + 3, p[1]], [p[0] - 2, p[1] + w * 0.5]], '#7a1512', 1.4); }
      A.app = along(app, 0.5); A.tip = app[3]; A.base = app[0];
      if (o.lith) { const p = along(app, 0.16); blob(c, p[0], p[1], 6, 5, '#c9b06a', 'fl', 0.2); c.strokeStyle = '#5a4a2a'; c.lineWidth = 1.5; c.stroke(); A.lith = p; } };
    if (retro) drawApp();
    // ascending colon with cecum, haustra and taenia
    c.globalAlpha = retro ? 0.82 : 1; tube(c, [[210, -10], [206, 80], [204, 160], [212, 226]], 84, '#a85a4c', '#e09a84', 4); el(c, 214, 236, 50, 44, '#e09a84', 0, '#a85a4c', 4);
    for (let i = 0; i < 5; i++) sm(c, [[162, 20 + i * 48], [206, 30 + i * 48], [250, 20 + i * 48]], 'rgba(150,60,50,.5)', 3); ln(c, [[208, -10], [210, 250]], 'rgba(240,200,180,.5)', 6); c.globalAlpha = 1; A.cecum = [190, 240]; A.taenia = [209, 120]; A.asc = [176, 60];
    tube(c, [[640, 150], [520, 170], [420, 150], [330, 176], [262, 190]], 40, '#a85a4c', '#e6a898'); el(c, 258, 190, 6, 16, '#a85a4c'); A.ti = [430, 152]; A.icv = [258, 190];
    // appendicular artery in its small mesentery
    sm(c, [[420, 190], [380, 230], [340, 262], [300, 276]], '#c0202a', 3); A.artery = [372, 236];
    if (!retro) drawApp();
    if (st >= 2 && st < 3) { const p = along(app, 0.82); el(c, p[0], p[1], 6, 5, '#100808'); for (let i = 0; i < 7; i++) el(c, p[0] + 10 + i * 8, p[1] + (i % 2 ? 10 : -8) + i * 2, 5, 4, '#c9c24a'); A.perf = p; }
    if (st >= 3) { const p = along(app, 0.75); blob(c, p[0] + 10, p[1], 62, 40, 'rgba(201,194,74,.8)', 'ab', 0.2); el(c, p[0] + 10, p[1], 64, 42, null, 0, '#e08a78', 4); A.abscess = [p[0] + 40, p[1] + 10]; A.perf = p; }
    el(c, 300, 226, 7, 7, null, 0, '#6fd3ff', 2); ln(c, [[290, 226], [310, 226]], '#6fd3ff', 1.5); ln(c, [[300, 216], [300, 236]], '#6fd3ff', 1.5); A.mcb = [300, 226];
    return A;
  }

  // ---------- color cut: obstruction ----------
  function bowel(c, o = {}) {
    bg(c); const A = {}, K = o.kind || 'sbo', lb = K === 'lbo', vv = K === 'volv', W = lb || vv ? 1 : 0;
    // colon frame: cecum (picture left), up, across, down (picture right), sigmoid, rectum
    const cw = (t) => lb ? (t < 0.7 ? 50 - t * 20 : 16) : vv ? 30 : K === 'sbo' || K === 'strang' ? 16 : 28;
    const frame = [[150, 290], [140, 200], [150, 100], [200, 56], [320, 44], [440, 56], [490, 100], [500, 200], [480, 270], [420, 300], [370, 320], [330, 352]];
    for (let i = 0; i < 44; i++) { const a = along(frame, i / 44), b = along(frame, (i + 1.3) / 44), w = cw(i / 44); ln(c, [a, b], '#a85a4c', w + 6); }
    for (let i = 0; i < 44; i++) { const a = along(frame, i / 44), b = along(frame, (i + 1.3) / 44), w = cw(i / 44); ln(c, [a, b], lb && i / 44 < 0.7 ? '#e8b4a0' : '#d9937e', w); if (i % 3 === 0) el(c, a[0], a[1], 2, w * 0.5, 'rgba(150,60,50,.45)', Math.atan2(b[1] - a[1], b[0] - a[0])); }
    A.cecum = [150, 280]; A.trv = [320, 44]; A.desc = [500, 200]; A.rectum = [336, 344];
    if (lb) { const p = along(frame, 0.72); el(c, p[0], p[1], 20, 18, '#7a6a5a', 0.6, '#4a3a2a', 3); el(c, p[0], p[1], 5, 14, '#2a1a12', 0.6); A.tumor = p; el(c, 150, 284, 40, 36, '#e8b4a0', 0, '#a85a4c', 5); A.cecum = [150, 284]; }
    if (vv) { const lp = [[352, 330], [300, 240], [270, 150], [300, 90], [340, 80], [380, 100], [400, 170], [372, 250], [330, 330]]; sm(c, lp, '#a85a4c', 62); sm(c, lp, o.dead ? '#8a5a7a' : '#e8b4a0', 54); sm(c, [[340, 320], [338, 240], [336, 160], [338, 110]], '#a85a4c', 4); A.loop = [282, 150]; A.apex = [340, 80]; el(c, 342, 330, 16, 9, '#7a2a2a', 0.3, '#3a0c0c', 2); A.twist = [342, 330]; sm(c, [[342, 330], [340, 250], [338, 180]], '#c0202a', 2.5); A.mes = [339, 220]; return A; }
    // small bowel loops
    const sb = K === 'sbo' || K === 'strang', loops = [[[200, 110], [270, 96], [350, 104], [430, 96]], [[436, 132], [360, 142], [280, 134], [204, 146]], [[200, 180], [280, 172], [360, 182], [436, 174]], [[440, 214], [370, 222], [300, 214]]];
    loops.forEach((p, i) => { const w = sb ? 32 - i * 2 : lb ? 22 : 18; sm(c, p, '#a85a4c', w + 5); sm(c, p, sb ? '#e8b4a0' : '#e09a84', w); const n = sb ? 12 : 8; for (let k = 1; k < n; k++) { const q = along(p, k / n); el(c, q[0], q[1], 1.5, w * 0.5, 'rgba(150,60,50,.5)'); } if (i < 3) { const a = p[p.length - 1], b = loops[i + 1][0]; sm(c, [a, [(a[0] + b[0]) / 2 + (i % 2 ? -18 : 18), (a[1] + b[1]) / 2], b], '#a85a4c', w + 5); sm(c, [a, [(a[0] + b[0]) / 2 + (i % 2 ? -18 : 18), (a[1] + b[1]) / 2], b], sb ? '#e8b4a0' : '#e09a84', w); } });
    A.prox = [350, 104]; A.valv = [280, 134];
    if (sb) { const t = [300, 214]; if (K === 'strang') { const cl = [[300, 214], [262, 232], [240, 262], [270, 284], [300, 262], [296, 230]]; sm(c, cl, '#3a1a2a', 34); sm(c, cl, '#6a3a5a', 28); A.dead = [246, 262]; sm(c, [[330, 150], [310, 190], [296, 220]], '#7a1512', 3); }
      ln(c, [[t[0] - 4, t[1] - 26], [t[0] + 4, t[1] + 26]], '#f4eede', 5); A.band = [t[0] + 3, t[1] + 20]; A.trans = t;
      const d = [[296, 240], [250, 250], [214, 262], [186, 280], [166, 292]]; if (K !== 'strang') { sm(c, d, '#a85a4c', 12); sm(c, d, '#d9937e', 8); } else { const d2 = [[300, 290], [250, 300], [200, 296], [168, 292]]; sm(c, d2, '#a85a4c', 12); sm(c, d2, '#d9937e', 8); } A.distal = [214, K === 'strang' ? 298 : 262]; }
    if (o.ng) { sm(c, [[260, 0], [262, 40], [250, 80]], '#6fd3ff', 3); A.ng = [261, 30]; }
    return A;
  }

  // ---------- color cut: scarred liver and the portal vein system ----------
  function portal(c, o = {}) {
    bg(c); const A = {}, asc = o.asc || 0, r = rng('p');
    if (asc) { c.beginPath(); c.moveTo(60, 360); c.bezierCurveTo(40, 360 - asc * 230, 600, 360 - asc * 230, 580, 360); c.closePath(); c.fillStyle = o.cloudy ? 'rgba(214,200,120,.34)' : 'rgba(232,207,92,.2)'; c.fill(); A.asc = [130, 340 - asc * 60]; }
    // liver: small and knobbly when scarred
    const ci = o.cirr !== 0, lx = 190, ly = 110; blob(c, lx, ly, ci ? 110 : 140, ci ? 70 : 84, ci ? '#8a5a3a' : '#8c4030', 'lv', ci ? 0.05 : 0.08, -0.12); c.strokeStyle = '#c98a6a'; c.lineWidth = 2.5; c.stroke();
    if (ci) for (let i = 0; i < 44; i++) { const a = r() * TAU, d = Math.sqrt(r()); el(c, lx + Math.cos(a) * 100 * d, ly + Math.sin(a) * 60 * d, 9 + r() * 5, 8 + r() * 4, 'rgba(190,140,90,.55)', 0, 'rgba(70,40,20,.6)', 1.5); } A.liver = [150, 80];
    blob(c, 520, 150, o.spl ? 62 : 40, o.spl ? 84 : 54, '#6a2a3a', 'sp', 0.08, 0.3); A.spleen = [530, 130];
    // stomach and esophagus behind
    c.globalAlpha = 0.5; sm(c, [[352, 0], [356, 50], [400, 90], [420, 150], [380, 200]], '#c47a6a', 50); sm(c, [[350, 0], [352, 60]], '#c47a6a', 22); c.globalAlpha = 1;
    const pv = [[250, 130], [300, 180], [340, 220]], sv = [[340, 220], [420, 214], [500, 180]], smv = [[340, 220], [350, 290], [346, 360]], pw = 12 + (o.pht ? 6 : 0);
    sm(c, pv, '#3c4f9a', pw); sm(c, sv, '#3c4f9a', pw * 0.75); sm(c, smv, '#3c4f9a', pw * 0.8); A.pv = pv[1]; A.sv = sv[1]; A.smv = smv[1];
    if (o.pht) { const lg = [[330, 208], [340, 150], [352, 90], [350, 20]]; sm(c, lg, '#5a5aa8', 6); for (let i = -1; i <= 1; i++) sm(c, [[346 + i * 7, 0], [350 + i * 8, 26], [352 + i * 7, 56]], '#8a7fb4', 5); A.varix = [350, 26]; A.lgv = lg[1];
      sm(c, [[250, 130], [270, 200], [290, 260], [300, 320]], '#5a5aa8', 4); A.umb = [282, 240]; if (o.bleed) { sm(c, [[354, 40], [380, 90], [400, 140]], '#d81420', 5); A.blood = [384, 96]; } }
    if (o.tips) { ln(c, [[262, 142], [200, 70]], '#6fd3ff', 7); A.tips = [230, 104]; }
    el(c, 120, 240, 30, 44, '#7a3a34', -0.2); el(c, 560, 262, 30, 44, '#7a3a34', 0.2); A.kid = [120, 240];
    if (o.needle) { ln(c, [[600, 330], [520, 318]], '#d8e6ee', 3); A.needle = [560, 324]; }
    return A;
  }
  return {endo, ctAx, axr, usGB, biliary, stomach, rlq, bowel, portal};
})();
