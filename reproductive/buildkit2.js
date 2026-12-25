// reproductive/buildkit2.js: pictures for built cases (window.REPCUT). Drawn on a 640 x 360 canvas; each returns anchor
// points {key: [x, y]} for the numbered marks.
//   us(c, o)      ultrasound. o.kind 'pelvis' {side, ring: size 0 to 1, heart, fluid: 0 to 1, iup}, 'testes' {bad: 'tor' | 'epi' | 'app', late: 0 to 1},
//                 'pp' (uterus after birth) {tissue, clot, thin}
//   uterus(c, o)  uterus after birth cut front to back. o = {boggy, tissue, tear, bleed: 0 to 1, balloon, clotless}
//   tubes(c, o)   uterus, tubes and ovaries from the front. o = {side, size: 0 to 1, rupt, blood: 0 to 1}
//   spiral(c, o)  the artery under the placenta, normal against this pregnancy. o = {sev: 0 to 1}
//   scrotum(c, o) both testes from the front. o = {bad: 'tor' | 'epi' | 'app', dark: 0 to 1}
(() => {
  const TAU = Math.PI * 2;
  const rnd = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const el = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const ring = (c, x, y, rx, ry, col, w = 3, rot = 0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.stroke(); };
  const lab = (c, t, x, y, col = '#9fd6ff', al = 'center') => { c.font = '600 20px system-ui, sans-serif'; c.textAlign = al; c.fillStyle = 'rgba(0,0,0,.55)'; const w = c.measureText(t).width; c.fillRect(al === 'center' ? x - w / 2 - 4 : al === 'right' ? x - w - 4 : x - 4, y - 19, w + 8, 25); c.fillStyle = col; c.fillText(t, x, y); };
  function fan(c, seed, body) {
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360);
    c.save(); c.beginPath(); c.moveTo(320, -40); c.arc(320, -40, 392, Math.PI * 0.2, Math.PI * 0.8); c.closePath(); c.clip();
    c.fillStyle = '#2a2a2a'; c.fillRect(0, 0, 640, 360);
    body();
    const r = rnd(seed || 7); for (let i = 0; i < 2600; i++) { const v = r(); c.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.1})` : `rgba(0,0,0,${0.1 + r() * 0.2})`; c.fillRect(r() * 640, r() * 360, 1.5 + r() * 3, 1.2); }
    const g = c.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = g; c.fillRect(0, 0, 640, 360);
    c.restore();
  }
  const flow = (c, x, y, rx, ry, n, seed) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()); el(c, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 3 + r() * 4, 2 + r() * 2, r() > 0.45 ? '#e23b2e' : '#2f6fe0', r() * 3); } };
  function us(c, o) {
    const A = {};
    if (o.kind === 'testes') {
      const bx = 205, gx = 440, late = o.late || 0, tor = o.bad === 'tor', epi = o.bad === 'epi';
      fan(c, 11, () => {
        el(c, 320, 60, 300, 26, '#555'); el(c, 320, 190, 30, 130, '#3a3a3a');
        el(c, bx, 190, 96 + (tor ? 8 : epi ? 6 : 0), 72 + (tor ? 8 : 0), tor ? `rgb(${92 - late * 40},${92 - late * 40},${92 - late * 40})` : '#7a7a7a');
        if (tor && late > 0.5) { el(c, bx - 20, 180, 26, 18, '#3a3a3a'); el(c, bx + 30, 210, 20, 14, '#3f3f3f'); }
        el(c, gx, 190, 92, 68, '#7a7a7a'); ring(c, bx, 190, 100 + (tor ? 8 : 0), 76 + (tor ? 8 : 0), '#bdbdbd', 2); ring(c, gx, 190, 96, 72, '#bdbdbd', 2);
        if (tor || epi) el(c, bx, 282, 70, 9, '#0a0a0a');   // reactive hydrocele
        if (epi) el(c, bx - 96, 150, 34, 46, '#8a8a8a');
        if (tor) { ring(c, bx - 6, 92, 22, 16, '#c8c8c8', 4); ring(c, bx - 6, 92, 11, 8, '#c8c8c8', 3); }
        if (o.bad === 'app') { el(c, bx + 70, 122, 13, 11, '#c9c9c9'); }
      });
      flow(c, gx, 190, 70, 50, 16, 5); if (!tor) flow(c, bx, 190, 72, 52, epi ? 22 : 14, 9); if (epi) flow(c, bx - 96, 150, 28, 38, 26, 3); if (o.bad === 'app') flow(c, bx + 70, 122, 26, 22, 9, 4);
      lab(c, 'SYMPTOM SIDE', bx, 340, '#ffd27f'); lab(c, 'OTHER SIDE', gx, 340);
      return {bad: [bx, 190], good: [gx, 190], whirl: tor ? [bx - 6, 92] : null, epi: epi ? [bx - 96, 150] : null, app: o.bad === 'app' ? [bx + 70, 122] : null, fluid: tor || epi ? [bx, 282] : null};
    }
    if (o.kind === 'pp') {
      fan(c, 23, () => { el(c, 320, 60, 300, 24, '#5a5a5a'); el(c, 320, 196, 215, 112, '#777', -0.08); el(c, 320, 196, o.thin ? 150 : 36, o.thin ? 26 : 5, o.thin ? '#111' : '#d8d8d8', -0.08);
        if (o.tissue) { el(c, 280, 190, 62, 34, '#c9c9c9', 0.2); } if (o.clot) el(c, 330, 196, 130, 24, '#4a4a4a', -0.08); });
      if (o.tissue) flow(c, 262, 200, 30, 16, 9, 6);
      return {wall: [320, 110], cav: [400, 190], tissue: o.tissue ? [280, 190] : null, clot: o.clot ? [330, 196] : null};
    }
    const sx = o.side === 'R' ? 150 : 490, s = 0.5 + (o.ring || 0.5) * 0.7, fl = o.fluid || 0;
    fan(c, 31, () => {
      el(c, 320, 54, 300, 22, '#555'); el(c, 320, 170, 118, 74, '#7d7d7d', 0.12); el(c, 322, 172, 62, 6, '#dcdcdc', 0.12);
      if (o.iup) { el(c, 322, 172, 26, 20, '#050505'); ring(c, 322, 172, 28, 22, '#e6e6e6', 4); }
      if (fl > 0.02) { el(c, 320, 286, 120 + fl * 150, 14 + fl * 36, '#050505'); if (fl > 0.5) { el(c, 150, 200, 40, 70, '#070707', 0.3); el(c, 496, 214, 34, 60, '#070707', -0.3); el(c, 300, 290, 60, 16, '#4c4c4c'); } }
      el(c, sx + (o.side === 'R' ? 58 : -58), 214, 34, 26, '#6a6a6a'); el(c, sx + (o.side === 'R' ? 64 : -64), 210, 9, 8, '#161616');   // ovary beside it
      el(c, sx, 150, 38 * s, 34 * s, '#bdbdbd'); el(c, sx, 150, 24 * s, 21 * s, '#070707'); if (o.heart != null) { ring(c, sx - 6 * s, 152, 6 * s, 6 * s, '#e9e9e9', 2); if (o.heart) el(c, sx + 8 * s, 150, 7 * s, 4 * s, '#d0d0d0'); }
    });
    flow(c, sx, 150, 44 * s, 40 * s, 10, 8);
    return {uterus: [300, 150], stripe: [352, 176], mass: [sx, 150], ovary: [sx + (o.side === 'R' ? 58 : -58), 214], fluid: fl > 0.02 ? [320, 290] : null, heart: o.heart ? [sx + 8 * s, 150] : null};
  }

  function uterus(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const big = o.boggy ? 1.16 : 0.92, cx = 300, cy = 160, w = o.boggy ? 16 : 34;
    el(c, 470, 250, 54, 30, '#d9c36a'); ring(c, 470, 250, 54, 30, '#a8923c', 3);   // bladder
    el(c, cx, cy, 170 * big, 118 * big, '#c96a6a', -0.15); el(c, cx, cy, 170 * big - w, 118 * big - w, o.boggy ? '#5a0f16' : '#7a1c22', -0.15);
    // lower segment, cervix and vagina
    c.fillStyle = '#c96a6a'; c.beginPath(); c.moveTo(420, 222); c.lineTo(520, 300); c.lineTo(600, 350); c.lineTo(560, 356); c.lineTo(470, 318); c.lineTo(392, 262); c.closePath(); c.fill();
    c.strokeStyle = '#5a0f16'; c.lineWidth = 10; c.beginPath(); c.moveTo(418, 240); c.lineTo(500, 306); c.lineTo(590, 352); c.stroke();
    const bed = [196, 96];
    c.fillStyle = '#3a0508'; c.beginPath(); c.ellipse(bed[0] + 16, bed[1] + 12, 62, 22, -0.75, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { const x = bed[0] - 22 + i * 15, y = bed[1] + 44 - i * 14; el(c, x, y, 5, 5, '#ff4b4b'); if (o.bleed > 0.1 && (o.boggy || o.thrombin)) { c.strokeStyle = 'rgba(255,60,60,.8)'; c.lineWidth = 2 + o.bleed * 3; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 50, y + 40, 300 + i * 6, 190 + i * 4); c.stroke(); } }
    if (o.tissue) { el(c, 250, 110, 44, 22, '#8a2a50', -0.5); ring(c, 250, 110, 44, 22, '#d58aa8', 2, -0.5); }
    if (o.bleed > 0.1) { c.strokeStyle = '#ff3b3b'; c.lineWidth = 3 + o.bleed * 7; c.beginPath(); c.moveTo(380, 220); c.lineTo(500, 306); c.lineTo(600, 356); c.stroke(); }
    if (o.tear) { c.strokeStyle = '#ffe04a'; c.lineWidth = 4; c.beginPath(); c.moveTo(488, 286); c.lineTo(500, 300); c.lineTo(492, 310); c.lineTo(508, 322); c.stroke(); el(c, 498, 304, 8, 8, '#ff3b3b'); }
    if (o.balloon) { el(c, cx + 10, cy + 6, 110, 70, 'rgba(140,200,255,.45)', -0.15); ring(c, cx + 10, cy + 6, 110, 70, '#9fd6ff', 3, -0.15); c.strokeStyle = '#9fd6ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(400, 230); c.lineTo(590, 344); c.stroke(); }
    return {wall: [cx + 150 * big, cy - 40], cav: [cx + 40, cy + 30], bed, tissue: o.tissue ? [250, 110] : null, tear: o.tear ? [498, 304] : null, cervix: [455, 276], bladder: [470, 250], out: o.bleed > 0.1 ? [560, 336] : null, balloon: o.balloon ? [cx - 40, cy - 20] : null};
  }

  function tubes(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const sd = o.side === 'R' ? -1 : 1, s = 0.5 + (o.size || 0.5), bl = o.blood || 0;
    if (bl > 0.02) { el(c, 320, 330, 130 + bl * 170, 16 + bl * 40, '#7a0010'); }
    c.fillStyle = '#d98a8a'; c.beginPath(); c.moveTo(250, 96); c.quadraticCurveTo(320, 66, 390, 96); c.quadraticCurveTo(372, 200, 344, 268); c.lineTo(296, 268); c.quadraticCurveTo(268, 200, 250, 96); c.fill();
    c.fillStyle = '#8a2a36'; c.beginPath(); c.moveTo(278, 110); c.lineTo(362, 110); c.lineTo(326, 236); c.lineTo(314, 236); c.closePath(); c.fill();
    c.fillStyle = '#e8b0a8'; c.fillRect(302, 262, 36, 60);
    for (const d of [-1, 1]) { c.strokeStyle = '#e0a090'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(320 + d * 66, 100); c.bezierCurveTo(320 + d * 150, 60, 320 + d * 240, 70, 320 + d * 250, 150); c.stroke();
      el(c, 320 + d * 200, 190, 34, 24, '#f0d8b8'); for (let i = 0; i < 4; i++) el(c, 320 + d * (186 + i * 9), 186 + (i % 2) * 8, 5, 5, '#c9a878');
      c.strokeStyle = '#e0a090'; c.lineWidth = 4; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(320 + d * 250, 150); c.lineTo(320 + d * 250 + i * 7, 176); c.stroke(); } }
    el(c, 320 + sd * 208, 182, 13, 12, '#e8c040');   // corpus luteum
    const mx = 320 + sd * 190, my = 70;
    el(c, mx, my, 30 * s, 24 * s, o.rupt ? '#6a1028' : '#9a2a48'); ring(c, mx, my, 30 * s, 24 * s, '#e0a090', 3); el(c, mx, my, 12 * s, 10 * s, '#2a0a14');
    if (o.rupt) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.moveTo(mx - 8, my + 16 * s); c.lineTo(mx + 10, my + 18 * s); c.lineTo(mx + 4, my + 60 * s); c.closePath(); c.fill(); c.strokeStyle = '#ff3b3b'; c.lineWidth = 4; c.beginPath(); c.moveTo(mx + 3, my + 40); c.quadraticCurveTo(mx - sd * 30, 240, 320 + sd * 60, 322); c.stroke(); }
    return {uterus: [320, 170], cav: [320, 140], mass: [mx, my], tear: o.rupt ? [mx + 3, my + 30 * s] : null, ovary: [320 + sd * 200, 196], cl: [320 + sd * 208, 182], tube2: [320 - sd * 170, 72], blood: bl > 0.02 ? [320, 334] : null};
  }

  function spiral(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const sev = o.sev == null ? 0.7 : o.sev;
    const panel = (x0, bad) => {
      c.fillStyle = '#6a2a3a'; c.fillRect(x0, 40, 280, 70); for (let i = 0; i < 7; i++) el(c, x0 + 24 + i * 38, 96, 15, 24, bad ? '#8a5a66' : '#c9788a');   // placenta villi
      c.fillStyle = bad ? '#40121a' : '#7a1c22'; c.fillRect(x0, 110, 280, 50);   // lake of mother's blood
      c.fillStyle = '#c98a7a'; c.fillRect(x0, 160, 280, 150);   // uterine wall
      const w = bad ? 7 + (1 - sev) * 8 : 34; c.strokeStyle = '#3a0508'; c.lineWidth = w + (bad ? 14 : 6); c.lineCap = 'butt';
      const path = () => { c.beginPath(); c.moveTo(x0 + 140, 310); c.bezierCurveTo(x0 + 60, 280, x0 + 220, 250, x0 + 140, 220); c.bezierCurveTo(x0 + 80, 200, x0 + 190, 180, x0 + 140, 160); };
      path(); c.strokeStyle = bad ? '#b06a50' : '#e9b9a0'; c.stroke(); c.lineWidth = w; c.strokeStyle = '#e23b2e'; path(); c.stroke();
      if (!bad) { c.fillStyle = '#e23b2e'; c.beginPath(); c.moveTo(x0 + 110, 162); c.lineTo(x0 + 170, 162); c.lineTo(x0 + 200, 120); c.lineTo(x0 + 80, 120); c.closePath(); c.fill(); }
      else { c.strokeStyle = '#e23b2e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 140, 158); c.lineTo(x0 + 140, 120); c.stroke(); }
      lab(c, bad ? 'This pregnancy' : 'Normal pregnancy', x0 + 140, 30, bad ? '#ffd27f' : '#9fe0b0');
    };
    panel(20, false); panel(340, true);
    lab(c, 'Starved placenta releases anti-vessel proteins into the mother', 320, 344, '#ff9d94');
    return {norm: [160, 236], bad: [480, 236], mouth: [160, 140], lake: [560, 136], villi: [420, 92], wall: [580, 260]};
  }

  function scrotum(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const dark = o.dark || 0, tor = o.bad === 'tor', epi = o.bad === 'epi', bx = 230, gx = 420;
    c.fillStyle = '#c99a86'; c.beginPath(); c.moveTo(130, 60); c.quadraticCurveTo(320, 20, 510, 60); c.quadraticCurveTo(560, 250, 430, 330); c.quadraticCurveTo(320, 350, 215, 330); c.quadraticCurveTo(80, 250, 130, 60); c.fill();
    c.strokeStyle = '#a87a68'; c.lineWidth = 3; c.beginPath(); c.moveTo(322, 40); c.lineTo(322, 336); c.stroke();
    // other side
    c.strokeStyle = '#d8b48a'; c.lineWidth = 12; c.beginPath(); c.moveTo(gx + 10, 20); c.lineTo(gx, 150); c.stroke(); c.strokeStyle = '#c8202a'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx + 8, 20); c.lineTo(gx - 2, 150); c.stroke();
    el(c, gx + 44, 228, 16, 62, '#e6c9a0'); el(c, gx, 232, 48, 70, '#f1e4d6'); ring(c, gx, 232, 48, 70, '#cdb9a2', 3);
    // symptom side
    const ty = tor ? 190 : 236, rot = tor ? 1.1 : 0, tc = tor ? `rgb(${Math.round(241 - dark * 170)},${Math.round(228 - dark * 190)},${Math.round(214 - dark * 150)})` : epi ? '#f3d5cc' : '#f1e4d6';
    c.strokeStyle = '#d8b48a'; c.lineWidth = 12; c.beginPath(); c.moveTo(bx - 10, 20); c.lineTo(bx, tor ? 110 : 150); c.stroke();
    if (tor) { c.strokeStyle = '#7a3a8a'; c.lineWidth = 5; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(bx - 6 + i * 1.2, 56 + i * 13, 12, 6, 0.5, 0, TAU); c.stroke(); } }
    else { c.strokeStyle = '#c8202a'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 8, 20); c.lineTo(bx + 2, 150); c.stroke(); }
    c.save(); c.translate(bx, ty); c.rotate(rot); el(c, -44, -4, epi ? 26 : 16, epi ? 72 : 62, epi ? '#e04a3a' : tor ? tc : '#e6c9a0'); el(c, 0, 0, tor ? 54 : 48, tor ? 76 : 70, tc); ring(c, 0, 0, tor ? 54 : 48, tor ? 76 : 70, '#cdb9a2', 3); c.restore();
    if (o.bad === 'app') { el(c, bx + 18, 168, 9, 9, '#2c3a9a'); ring(c, bx + 18, 168, 15, 15, '#ffd27f', 2); }
    if (tor || epi) el(c, bx, 314, 74, 10, 'rgba(150,200,240,.5)');
    return {bad: [bx, ty], good: [gx, 232], cord: [bx - 6, tor ? 82 : 90], epi: [bx - 44 * Math.cos(rot), ty - 4 - 44 * Math.sin(rot)], app: o.bad === 'app' ? [bx + 18, 168] : null, cord2: [gx + 4, 90], fluid: tor || epi ? [bx + 40, 314] : null};
  }
  window.REPCUT = {us, uterus, tubes, spiral, scrotum};
})();
