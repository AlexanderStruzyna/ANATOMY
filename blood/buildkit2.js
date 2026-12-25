// blood/buildkit2.js: pictures for the blood case builder, drawn from the numbers of the build.
//   vessel(c, o)  left: a tube of this patient's blood after spinning (plasma color, white layer, packed red cells = hematocrit);
//                 right: a small vessel cut lengthwise with cells in proportion to the counts
//   film(c, key, seed)  the simulator's own drawn blood film (smear.js) on the report canvas
window.BLOODCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, rng, TAU} = I, BG = '#141a20';
  // o: {hct %, wbc x1000, plt x1000, size (1 = normal red cell), pale 0..1, shape: 'sphero'|'schisto'|'target'|'macro'|'', plasma: 'normal'|'icteric'|'pink',
  //     blasts 0..1 (share of white cells), neut 0..1 (share that are neutrophils), fibrin 0..1, ab (antibody on red cells), clump (platelet clumps), leak (bleeding through the wall)}
  function vessel(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, r = rng(o.seed || 'v'), hct = Math.max(6, Math.min(70, o.hct == null ? 42 : o.hct));
    // spun tube
    const tx = 58, tw = 62, top = 40, bot = 320, Hh = bot - top - 20, red = Hh * hct / 100, buf = Math.max(2, Math.min(40, (o.wbc || 7) * 0.22 + (o.plt || 250) * 0.006)), pc = {icteric: '#d9a520', pink: '#e08a8a', normal: '#e8d58a'}[o.plasma || 'normal'];
    c.save(); c.beginPath(); c.moveTo(tx, top); c.lineTo(tx, bot - 30); c.quadraticCurveTo(tx, bot, tx + tw / 2, bot); c.quadraticCurveTo(tx + tw, bot, tx + tw, bot - 30); c.lineTo(tx + tw, top); c.closePath(); c.clip();
    c.fillStyle = '#1c242c'; c.fillRect(tx, top, tw, 300); c.fillStyle = pc; c.globalAlpha = 0.85; c.fillRect(tx, top + 20, tw, Hh - red - buf); c.globalAlpha = 1;
    c.fillStyle = '#efe9dc'; c.fillRect(tx, bot - red - buf, tw, buf); c.fillStyle = o.pale > 0.4 ? '#b8443c' : '#8c1418'; c.fillRect(tx, bot - red, tw, red + 4);
    c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(tx + 8, top, 8, 300); c.restore();
    c.beginPath(); c.moveTo(tx, top); c.lineTo(tx, bot - 30); c.quadraticCurveTo(tx, bot, tx + tw / 2, bot); c.quadraticCurveTo(tx + tw, bot, tx + tw, bot - 30); c.lineTo(tx + tw, top); c.strokeStyle = '#9fb3c2'; c.lineWidth = 2.5; c.stroke();
    for (let i = 0; i <= 4; i++) { const y = bot - Hh * i / 4; ln(c, [[tx + tw + 4, y], [tx + tw + 12, y]], '#6a7c8a', 1.5); }
    A.plasma = [tx + tw / 2, top + 20 + (Hh - red - buf) / 2]; A.buffy = [tx + tw / 2, bot - red - buf / 2]; A.packed = [tx + tw / 2, bot - red / 2];
    // vessel cut lengthwise
    const x0 = 190, x1 = 630, yT = 70, yB = 290;
    const lg = c.createLinearGradient(0, yT, 0, yB); lg.addColorStop(0, '#3a2226'); lg.addColorStop(0.5, o.plasma === 'icteric' ? '#4a3a1c' : o.plasma === 'pink' ? '#4a2a2c' : '#3a3226'); lg.addColorStop(1, '#3a2226'); c.fillStyle = lg; c.fillRect(x0, yT, x1 - x0, yB - yT);
    for (const y of [yT, yB]) { c.fillStyle = '#c47a6a'; c.fillRect(x0, y - (y === yT ? 22 : 0), x1 - x0, 22); for (let x = x0 + 6; x < x1; x += 44) { el(c, x + 16, y + (y === yT ? -4 : 4), 20, 6, '#e0a08c'); el(c, x + 16, y + (y === yT ? -5 : 5), 6, 3, '#8a4a5a'); } }
    A.wall = [x0 + 60, yT - 12];
    if (o.leak) { const gx = 470; c.fillStyle = BG; c.fillRect(gx, yB, 26, 24); for (let i = 0; i < 9; i++) el(c, gx + 4 + r() * 22, yB + 8 + r() * 50, 7, 6, '#b01018', r() * 3); A.leak = [gx + 13, yB + 12]; }
    if (o.fibrin) { for (let i = 0; i < 26 * o.fibrin; i++) { const x = x0 + 120 + r() * 240, y = yT + 10 + r() * (yB - yT - 20); sm(c, [[x, y], [x + 30 + r() * 30, y + (r() - 0.5) * 70], [x + 70 + r() * 40, y + (r() - 0.5) * 50]], 'rgba(240,230,200,.55)', 1.6); } A.fibrin = [x0 + 240, yT + 40]; }
    const nR = Math.round(hct * 1.5), sz = 13 * (o.size || 1);
    for (let i = 0; i < nR; i++) { const x = x0 + 14 + r() * (x1 - x0 - 28), y = yT + 14 + r() * (yB - yT - 28), a = r() * 3, col = o.pale ? `rgb(${200 + o.pale * 30 | 0},${70 + o.pale * 70 | 0},${70 + o.pale * 70 | 0})` : '#c8323a';
      if (o.shape === 'schisto' && r() < 0.3) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-sz * 0.8, 0); c.lineTo(sz * 0.7, -sz * 0.5); c.lineTo(sz * 0.3, sz * 0.5); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); if (!A.frag) A.frag = [x, y]; continue; }
      if (o.shape === 'sphero' && r() < 0.5) { el(c, x, y, sz * 0.7, sz * 0.7, '#a81c26'); if (!A.sphere) A.sphere = [x, y]; if (o.ab) for (let k = 0; k < 4; k++) { const b = k * 1.57 + a; ln(c, [[x + Math.cos(b) * sz * 0.7, y + Math.sin(b) * sz * 0.7], [x + Math.cos(b) * sz * 1.15, y + Math.sin(b) * sz * 1.15]], '#ffd76a', 2); } continue; }
      el(c, x, y, sz, sz * 0.52, col, a); el(c, x, y, sz * (0.42 + (o.pale || 0) * 0.3), sz * 0.2, 'rgba(60,10,14,.35)', a); if (o.shape === 'target' && i % 3 === 0) el(c, x, y, sz * 0.18, sz * 0.1, col, a);
      if (i === 3) A.rbc = [x, y]; }
    const nW = Math.max(o.wbc < 1.5 ? 1 : 2, Math.min(60, Math.round((o.wbc || 7) * 0.45)));
    for (let i = 0; i < nW; i++) { const x = x0 + 24 + r() * (x1 - x0 - 48), y = yT + 22 + r() * (yB - yT - 44), bl = r() < (o.blasts || 0);
      if (bl) { el(c, x, y, 17, 16, '#b9a8e0', 0, '#5a4a8a', 1.5); el(c, x + 1, y, 13, 12, '#6a4aa8'); el(c, x - 3, y - 3, 3, 2.5, '#d8c8f4'); if (!A.blast) A.blast = [x, y]; }
      else { el(c, x, y, 15, 14, '#e6dcec', 0, '#8a7aa0', 1.5); for (let k = 0; k < 3; k++) el(c, x - 6 + k * 6, y + (k % 2 ? -3 : 2), 4.5, 4, '#5a3a9a'); if (!A.wbc) A.wbc = [x, y]; } }
    const nP = Math.max(o.plt < 20 ? 1 : 2, Math.min(90, Math.round((o.plt || 250) * 0.18)));
    for (let i = 0; i < nP; i++) { let x = x0 + 12 + r() * (x1 - x0 - 24), y = yT + 10 + r() * (yB - yT - 20); if (o.clump && i < nP * 0.7) { x = x0 + 300 + (r() - 0.5) * 60; y = yT + 30 + r() * 40; A.clump = [x0 + 300, yT + 50]; } el(c, x, y, 3.6, 2.8, '#c9a0e0', r() * 3); if (i === 0 && !o.clump) A.plt = [x, y]; else if (i === nP - 1) A.plt = [x, y]; }
    return A;
  }
  function film(c, key, seed) {
    const S = window.BSmear, cv = document.createElement('canvas'); cv.width = 960; cv.height = 540;
    if (S) { S.draw(cv, key, {seed: seed || 7}); c.drawImage(cv, 0, 0, 640, 360); } else { c.fillStyle = '#121b26'; c.fillRect(0, 0, 640, 360); }
    return {};
  }
  return {vessel, film};
})();
