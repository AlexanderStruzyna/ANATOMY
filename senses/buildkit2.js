// senses/buildkit2.js: pictures for built cases (window.SENCUT). Drawn on a 640 x 360 canvas; each returns anchor points.
//   skin(c, o)   skin cut through a melanoma. o = {mm: depth, ulc, w: width in mm}
//   mole(c, o)   the mole from above through the dermatoscope. o = {mm: width, ulc, deep: 0 to 1}
//   throat(c, o) open mouth. o = {red, ton: 0 to 1, exu: 0 to 1, pta}
//   strip(c, o)  rapid strep test cassette. o = {pos}
//   drum(c, o)   eardrum through the otoscope, next to a healthy one. o = {red, bulge: 0 to 1, pus, perf}
//   angle(c, o)  front of the eye in cross-section. o = {closed: 0 to 1, haze: 0 to 1, hole}
(() => {
  const TAU = Math.PI * 2;
  const el = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const ring = (c, x, y, rx, ry, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.stroke(); };
  const lab = (c, t, x, y, col = '#9fd6ff', al = 'center') => { c.font = '600 20px system-ui, sans-serif'; c.textAlign = al; c.fillStyle = 'rgba(0,0,0,.55)'; const w = c.measureText(t).width; c.fillRect(al === 'center' ? x - w / 2 - 4 : al === 'right' ? x - w - 4 : x - 4, y - 19, w + 8, 25); c.fillStyle = col; c.fillText(t, x, y); };
  const rnd = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const bg = c => { c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360); };

  function skin(c, o) {
    bg(c); const mm = o.mm || 1, px = 36, top = 70, ep = 16;   // 36 px per mm; epidermis about 0.1 to 0.4 mm drawn thicker to be seen
    const yD = top + ep, yRet = yD + 2.2 * px, ySub = yD + 5.4 * px;
    c.fillStyle = '#f0c9b0'; c.fillRect(0, yD, 640, yRet - yD); c.fillStyle = '#e3b79c'; c.fillRect(0, yRet, 640, ySub - yRet); c.fillStyle = '#f0dc9a'; c.fillRect(0, ySub, 640, 360 - ySub);
    const r = rnd(5); for (let i = 0; i < 26; i++) el(c, r() * 640, ySub + 14 + r() * (340 - ySub), 22 + r() * 12, 14 + r() * 8, '#f6e6b0');
    c.fillStyle = '#c98f78'; c.beginPath(); c.moveTo(0, top); for (let x = 0; x <= 640; x += 20) c.lineTo(x, top + (x / 20 % 2 ? 0 : 2)); c.lineTo(640, yD); for (let x = 640; x >= 0; x -= 32) c.quadraticCurveTo(x - 8, yD + 14, x - 16, yD), c.lineTo(x - 32, yD); c.closePath(); c.fill();
    c.fillStyle = '#b98a6e'; c.fillRect(0, top - 5, 640, 6);
    c.strokeStyle = '#c8202a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, yRet + 20); c.bezierCurveTo(160, yRet - 6, 300, yRet + 40, 640, yRet + 10); c.stroke(); c.strokeStyle = '#3b61c8'; c.beginPath(); c.moveTo(0, yRet + 30); c.bezierCurveTo(200, yRet + 10, 380, yRet + 54, 640, yRet + 24); c.stroke();
    c.strokeStyle = '#d9c36a'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, ySub + 60); c.bezierCurveTo(540, ySub, 600, yRet + 60, 584, yRet + 30); c.stroke();   // lymph channel
    const cx = 290, w = Math.min(230, 60 + (o.w || 9) * 12), d = Math.min(mm, 7.4) * px;
    c.fillStyle = '#2a1712'; c.beginPath(); c.moveTo(cx - w, top - 4); c.quadraticCurveTo(cx, top - (o.ulc ? 2 : 22), cx + w, top - 4); c.lineTo(cx + w * 0.86, yD + 6); c.bezierCurveTo(cx + w * 0.5, top + 6 + d * 0.5, cx + w * 0.3, top + 4 + d, cx, top + 4 + d); c.bezierCurveTo(cx - w * 0.3, top + 4 + d, cx - w * 0.6, top + 6 + d * 0.4, cx - w * 0.86, yD + 6); c.closePath(); c.fill();
    for (let i = 0; i < 40; i++) { const a = r() * TAU, q = Math.sqrt(r()); el(c, cx + Math.cos(a) * w * 0.7 * q, top + 8 + Math.abs(Math.sin(a)) * d * 0.85 * q, 5, 4, r() > 0.5 ? '#4a2a1c' : '#150b08'); }
    if (o.ulc) { c.fillStyle = '#a8202a'; c.beginPath(); c.moveTo(cx - 44, top - 6); c.quadraticCurveTo(cx, top + 16, cx + 44, top - 6); c.closePath(); c.fill(); }
    c.strokeStyle = '#7dffb0'; c.lineWidth = 3; const rx = cx + w + 26; c.beginPath(); c.moveTo(rx, top + 2); c.lineTo(rx, top + 4 + d); c.moveTo(rx - 8, top + 2); c.lineTo(rx + 8, top + 2); c.moveTo(rx - 8, top + 4 + d); c.lineTo(rx + 8, top + 4 + d); c.stroke();
    lab(c, mm.toFixed(1) + ' mm', rx + 14, top + 12 + d / 2, '#7dffb0', 'left');
    return {tumor: [cx, top + 4 + d * 0.5], deep: [cx, top + 4 + d], ulc: o.ulc ? [cx, top + 2] : null, epi: [70, top + 8], derm: [90, yD + 50], ret: [90, yRet + 50], fat: [90, ySub + 40], ves: [470, yRet + 22], lym: [572, yRet + 50], ruler: [rx, top + 4 + d / 2]};
  }
  function mole(c, o) {
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360); el(c, 320, 180, 172, 172, '#eac4a8');
    const r = rnd(3), k = Math.min(1, (o.mm || 9) / 16), R = 50 + k * 80;
    c.fillStyle = '#6b3d24'; c.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, q = R * (0.72 + 0.34 * Math.sin(a * 3 + 1) * 0.5 + 0.22 * r()) * (Math.cos(a) > 0 ? 1.14 : 0.86); const x = 320 + Math.cos(a) * q, y = 180 + Math.sin(a) * q * 0.82; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill();
    el(c, 320 + R * 0.3, 170, R * 0.42, R * 0.36, '#1c0f0a'); el(c, 320 - R * 0.34, 196, R * 0.3, R * 0.26, '#a0623c'); el(c, 320 - R * 0.1, 150, R * 0.22, R * 0.16, 'rgba(120,140,170,.75)'); if (o.deep > 0.5) el(c, 320 + R * 0.34, 172, R * 0.2, R * 0.18, '#3a2a4a');
    if (o.ulc) { el(c, 320 + R * 0.2, 204, R * 0.2, R * 0.15, '#b0202a'); el(c, 320 + R * 0.2, 204, R * 0.1, R * 0.07, '#5a0a10'); }
    c.save(); c.beginPath(); c.arc(320, 180, 172, 0, TAU); c.clip(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; for (let i = 0; i <= 16; i++) { const x = 320 - 160 + i * 20; c.beginPath(); c.moveTo(x, 330); c.lineTo(x, i % 5 ? 338 : 346); c.stroke(); } c.restore();
    ring(c, 320, 180, 172, 172, '#444', 6);
    return {mole: [320, 180], dark: [320 + R * 0.3, 170], blue: [320 - R * 0.1, 150], edge: [320 + R * 0.95, 190], light: [320 - R * 0.34, 196], ulc: o.ulc ? [320 + R * 0.2, 204] : null, ruler: [320, 338]};
  }
  function throat(c, o) {
    bg(c); const red = o.red || 0, t = o.ton || 0, ex = o.exu || 0;
    el(c, 320, 186, 250, 160, '#d8907e'); el(c, 320, 190, 226, 140, `rgb(${150 + red * 50},${46 - red * 16},${52 - red * 16})`);
    c.fillStyle = '#f4f0e6'; for (let i = 0; i < 10; i++) { c.fillRect(140 + i * 37, 46 + Math.abs(i - 4.5) * 5, 30, 24); }
    el(c, 320, 240, 110, 70, '#2a0a10');   // back of the throat
    el(c, 320, 330, 170, 60, '#d0707a'); el(c, 320, 322, 150, 44, '#de8a90');   // tongue
    const ux = 320 + (o.pta ? 34 : 0); c.fillStyle = '#c85a66'; c.beginPath(); c.moveTo(ux - 16, 120); c.quadraticCurveTo(ux + (o.pta ? 18 : 0), 200, ux + (o.pta ? 12 : 0), 214); c.quadraticCurveTo(ux + (o.pta ? 30 : 14), 190, ux + 16, 120); c.closePath(); c.fill();
    const tr = 30 + t * 34; for (const d of [-1, 1]) { const tx = 320 + d * (128 - t * 26), col = `rgb(${190 + red * 40},${90 - red * 40},${96 - red * 40})`; el(c, tx, 230, tr, tr * 1.3, col);
      if (ex > 0.05) { const r = rnd(7 + d); for (let i = 0; i < 4 + ex * 9; i++) el(c, tx + (r() - 0.5) * tr * 1.2, 230 + (r() - 0.5) * tr * 1.8, 6 + r() * 6, 4 + r() * 4, '#f1ecc8', r() * 3); } }
    if (o.pta) { el(c, 222, 160, 80, 62, '#e0455a'); el(c, 222, 160, 40, 30, '#f08a8a'); }
    if (red > 0.6) { const r = rnd(2); for (let i = 0; i < 12; i++) el(c, 270 + r() * 100, 106 + r() * 30, 3, 3, '#7a0a18'); }
    return {tonR: [320 - (128 - t * 26), 230], tonL: [320 + (128 - t * 26), 230], uvula: [ux + (o.pta ? 12 : 0), 190], pal: [320, 112], bulge: o.pta ? [222, 160] : null, tongue: [320, 322], back: [320, 250]};
  }
  function strip(c, o) {
    bg(c); c.fillStyle = '#e9edf0'; c.beginPath(); c.roundRect(90, 110, 460, 140, 22); c.fill();
    c.fillStyle = '#fbfbf6'; c.fillRect(230, 150, 200, 60); c.strokeStyle = '#b8c0c6'; c.lineWidth = 3; c.strokeRect(230, 150, 200, 60);
    c.fillStyle = '#c2185b'; c.fillRect(292, 154, 9, 52); if (o.pos) { c.fillStyle = 'rgba(194,24,91,.8)'; c.fillRect(362, 154, 9, 52); }
    el(c, 494, 180, 26, 26, '#cfd6da'); el(c, 494, 180, 16, 16, '#f2e9e0');
    c.font = '700 22px system-ui, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#333'; c.fillText('C', 296, 142); c.fillText('T', 366, 142); c.fillText('S', 494, 142);
    lab(c, o.pos ? 'Two lines: positive' : 'One line: negative', 320, 300, o.pos ? '#ffd27f' : '#9fe0b0');
    return {ctrl: [296, 180], test: [366, 180], well: [494, 180]};
  }
  function drum(c, o) {
    c.fillStyle = '#000'; c.fillRect(0, 0, 640, 360);
    const one = (x, sick) => { const red = sick ? o.red || 0 : 0, b = sick ? o.bulge || 0 : 0, pus = sick && o.pus;
      el(c, x, 180, 146, 146, '#3a2018'); const g = c.createRadialGradient(x - 10, 170, 6, x, 180, 128); g.addColorStop(0, pus ? '#f3e6a0' : `rgb(${226 + red * 20},${214 - red * 120},${200 - red * 130})`); g.addColorStop(0.7, `rgb(${214 + red * 30},${196 - red * 130},${184 - red * 130})`); g.addColorStop(1, `rgb(${170 + red * 50},${120 - red * 70},${110 - red * 70})`);
      c.fillStyle = g; c.beginPath(); c.ellipse(x, 180, 124, 128, 0, 0, TAU); c.fill();
      if (b < 0.5) { c.strokeStyle = 'rgba(250,246,230,.9)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 10, 84); c.lineTo(x - 6, 186); c.stroke(); el(c, x + 12, 82, 9, 9, '#fbf7e8');   // malleus handle and short process
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x - 6, 190); c.lineTo(x + 26, 280); c.lineTo(x + 66, 250); c.closePath(); c.fill(); }   // cone of light
      else { c.strokeStyle = 'rgba(160,20,30,.7)'; c.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * 120, 180 + Math.sin(a) * 124); c.quadraticCurveTo(x + Math.cos(a + 0.3) * 70, 180 + Math.sin(a + 0.3) * 70, x + Math.cos(a) * 30, 180 + Math.sin(a) * 30); c.stroke(); }
        const g2 = c.createRadialGradient(x - 24, 150, 4, x, 180, 96); g2.addColorStop(0, 'rgba(255,255,255,.5)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.beginPath(); c.arc(x, 180, 100, 0, TAU); c.fill(); }
      if (sick && o.perf) { el(c, x + 30, 236, 16, 12, '#1a0a08'); c.fillStyle = '#e8dc8a'; c.beginPath(); c.moveTo(x + 22, 244); c.quadraticCurveTo(x + 40, 300, x + 20, 322); c.lineTo(x + 52, 320); c.quadraticCurveTo(x + 56, 280, x + 40, 244); c.closePath(); c.fill(); }
      ring(c, x, 180, 146, 146, '#111', 10); };
    one(170, false); one(470, true); lab(c, 'Healthy', 170, 350, '#9fe0b0'); lab(c, 'This child', 470, 350, '#ffd27f');
    return {mall: [166, 130], light: [200, 250], drum: [470, 180], ves: [560, 150], perf: o.perf ? [500, 236] : null, pus: o.perf ? [506, 300] : null};
  }
  function angle(c, o) {
    bg(c); const k = o.closed == null ? 1 : o.closed, hz = o.haze || 0;
    // cornea arc, sclera, lens, iris (upper half cross-section drawn on both sides)
    c.strokeStyle = '#e8e4da'; c.lineWidth = 26; c.beginPath(); c.moveTo(40, 300); c.lineTo(150, 236); c.stroke(); c.beginPath(); c.moveTo(600, 300); c.lineTo(490, 236); c.stroke();
    c.strokeStyle = `rgb(${190 - hz * 20},${220 - hz * 20},${236 - hz * 10})`; c.lineWidth = 22 + hz * 8; c.beginPath(); c.moveTo(150, 236); c.quadraticCurveTo(320, 10, 490, 236); c.stroke();
    el(c, 320, 300, 118, 62, '#d8d2b8'); el(c, 320, 300, 100, 48, '#e9e4cc');
    const lift = k * 44; c.strokeStyle = '#6b4a2c'; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(168, 250); c.quadraticCurveTo(220, 236 - lift, 268, 236); c.stroke(); c.beginPath(); c.moveTo(472, 250); c.quadraticCurveTo(420, 236 - lift, 372, 236); c.stroke();
    el(c, 150, 262, 22, 30, '#a8644a', 0.5); el(c, 490, 262, 22, 30, '#a8644a', -0.5);   // ciliary body
    el(c, 166, 226, 9, 9, k > 0.5 ? '#5a2a2a' : '#7dffb0'); el(c, 474, 226, 9, 9, k > 0.5 ? '#5a2a2a' : '#7dffb0');   // drain
    const arrow = (pts, col) => { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); const [a, b] = pts.slice(-2), an = Math.atan2(b[1] - a[1], b[0] - a[0]); c.fillStyle = col; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - 14 * Math.cos(an - 0.5), b[1] - 14 * Math.sin(an - 0.5)); c.lineTo(b[0] - 14 * Math.cos(an + 0.5), b[1] - 14 * Math.sin(an + 0.5)); c.closePath(); c.fill(); };
    if (o.hole) { c.fillStyle = '#10161c'; c.fillRect(204, 226 - lift * 0.4, 14, 22); arrow([[196, 270], [211, 244 - lift * 0.4], [200, 200]], '#7dffb0'); arrow([[200, 196], [174, 218]], '#7dffb0'); }
    else if (k > 0.5) { arrow([[210, 286], [250, 262], [272, 250]], '#ff6b5a'); lab(c, 'blocked', 262, 284, '#ff9d94'); } else { arrow([[210, 286], [262, 256], [296, 226], [250, 170], [182, 214]], '#7dffb0'); }
    if (k > 0.5 && !o.hole) for (const x of [214, 426]) arrow([[x, 290], [x, 250 - lift * 0.5]], '#ffd27f');
    return {cornea: [320, 122], iris: [222, 240 - lift * 0.5], lens: [320, 296], drain: [166, 226], cil: [150, 264], pupil: [320, 240], hole: o.hole ? [211, 236 - lift * 0.4] : null, back: [214, 286], drain2: [474, 226]};
  }
  window.SENCUT = {skin, mole, throat, strip, drum, angle};
})();
