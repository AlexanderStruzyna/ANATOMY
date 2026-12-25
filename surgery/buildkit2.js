// surgery/buildkit2.js: picture for built cases (window.SURGCUT). Drawn on a 640 x 360 canvas; returns anchor points.
//   wound(c, o)  the closed wound and what lies under it, cut across. o = {pus: 'sup' | 'deep', hema, leak, plan (dashed line of the cut to come),
//                join: 1 (a bowel join under the wound), mesh, drain}
(() => {
  const TAU = Math.PI * 2;
  const el = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  function wound(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const band = (y, h, col) => { c.fillStyle = col; c.fillRect(0, y, 640, h); };
    band(40, 14, '#d7a98c'); band(54, 70, '#f0dc9a'); band(124, 10, '#f4f1e6'); band(134, 46, '#a8473f'); band(180, 8, '#f4f1e6'); band(188, 5, '#e6b8c0'); band(193, 167, '#3a1418');
    for (let i = 0; i < 18; i++) el(c, 20 + i * 36, 74 + (i % 3) * 18, 20, 13, '#f6e6b0');
    c.strokeStyle = 'rgba(80,20,20,.45)'; c.lineWidth = 1.5; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * 16, 136); c.lineTo(i * 16 + 6, 178); c.stroke(); }
    // bowel loops in the cavity
    const loops = [[130, 270, 70, 46], [300, 290, 80, 50], [480, 268, 74, 46], [560, 330, 60, 34], [60, 340, 60, 30]]; for (const [x, y, rx, ry] of loops) { el(c, x, y, rx, ry, '#e2a39a'); el(c, x, y, rx - 12, ry - 12, '#b8706a'); }
    if (o.join) { c.strokeStyle = '#d8dde2'; c.lineWidth = 3; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(300, 240); c.lineTo(300, 340); c.stroke(); c.setLineDash([]); }
    if (o.leak) { el(c, 318, 236, 78, 30, 'rgba(150,120,40,.85)'); el(c, 400, 262, 50, 22, 'rgba(150,120,40,.7)'); for (let i = 0; i < 6; i++) el(c, 290 + i * 22, 230 + (i % 2) * 10, 5, 5, 'rgba(240,240,200,.8)'); }
    // the cut and its closure
    const x = 320;
    if (o.plan) { c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x, 30); c.lineTo(x, 196); c.stroke(); c.setLineDash([]); }
    else { c.strokeStyle = '#7a3a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 190); c.stroke();
      c.strokeStyle = '#2f6fe0'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, 129 + i * 0.01, 12, 9, 0, 0, TAU); c.stroke(); }   // fascial stitch
      c.strokeStyle = '#cfd6dc'; c.lineWidth = 4; for (const d of [-1]) { c.beginPath(); c.moveTo(x - 12, 44); c.lineTo(x - 12, 34); c.lineTo(x + 12, 34); c.lineTo(x + 12, 44); c.stroke(); } }
    if (o.mesh) { c.strokeStyle = '#9fd6ff'; c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(170, 183); c.lineTo(470, 183); c.stroke(); c.setLineDash([]); }
    if (o.hema) { el(c, x + 6, 92, 74, 30, '#6a0a14'); el(c, x + 6, 92, 50, 18, '#3a0508'); }
    if (o.pus === 'sup') { el(c, x, 86, 60, 30, '#d9cf7a'); el(c, x, 86, 40, 18, '#efe8a8'); c.fillStyle = 'rgba(220,60,50,.55)'; c.fillRect(x - 110, 38, 220, 16); }
    if (o.pus === 'deep') { el(c, x - 30, 226, 96, 36, '#c9bf6a'); el(c, x - 30, 226, 70, 22, '#e8e09a'); el(c, x - 60, 216, 10, 8, '#10161c'); el(c, x - 6, 232, 8, 6, '#10161c'); c.fillStyle = 'rgba(220,60,50,.4)'; c.fillRect(x - 90, 38, 180, 16); }
    if (o.drain) { c.strokeStyle = '#e8edf0'; c.lineWidth = 7; c.beginPath(); c.moveTo(520, 20); c.bezierCurveTo(520, 120, 470, 200, 380, 236); c.stroke(); }
    return {skin: [90, 47], fat: [90, 90], fascia: [90, 129], muscle: [90, 158], perit: [200, 190], bowel: [480, 268], join: o.join ? [300, 300] : null, cut: [x, o.plan ? 110 : 150], staple: o.plan ? null : [x, 36], stitch: o.plan ? null : [x + 14, 129], pus: o.pus === 'sup' ? [x, 86] : o.pus === 'deep' ? [x - 30, 226] : null, red: o.pus ? [x - 80, 46] : null, hema: o.hema ? [x + 6, 92] : null, leak: o.leak ? [340, 236] : null, mesh: o.mesh ? [200, 183] : null, drain: o.drain ? [505, 110] : null};
  }
  window.SURGCUT = {wound};
})();
