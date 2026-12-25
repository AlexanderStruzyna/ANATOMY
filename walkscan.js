// walkscan.js: realistic-looking test pictures for the "Tests that confirm it" step of 🎬 Step by step
// (CT, MRI, ultrasound and X-ray), drawn for the body region and the finding of the case. Teaching pictures, not real scans.
//   WalkScan.of(sim, kind, title, tests) -> {reg, fnd}      which region and finding fit the case words
//   WalkScan.img(kind, reg, fnd) -> {cv, fx, fy, lab, tag}  420 x 420 canvas (cached), where the finding is, its label
// Loaded before walkgen.js as a classic script: <script src="../walkscan.js?v=N" defer></script>
(() => {
  if (window.WalkScan) return;
  const N = 420, TAU = Math.PI * 2;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const gy = v => { v = Math.max(0, Math.min(255, v | 0)); return `rgb(${v},${v},${v})`; };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function el(x, cx, cy, rx, ry, v, rot = 0, st, lw) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); if (v != null) { x.fillStyle = gy(v); x.fill(); } if (st != null) { x.strokeStyle = gy(st); x.lineWidth = lw || 3; x.stroke(); } }
  function ln(x, pts, v, lw, close) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); x.strokeStyle = gy(v); x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); }
  function curve(x, pts, v, lw) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } const l = pts[pts.length - 1]; x.lineTo(l[0], l[1]); x.strokeStyle = gy(v); x.lineWidth = lw; x.lineCap = 'round'; x.stroke(); }
  function poly(x, pts, v) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = gy(v); x.fill(); }
  function soften(c, k) { const s = mk(Math.round(c.width / k), Math.round(c.height / k)), sx = s.getContext('2d'); sx.drawImage(c, 0, 0, s.width, s.height); const x = c.getContext('2d'); x.save(); x.globalCompositeOperation = 'copy'; x.drawImage(s, 0, 0, c.width, c.height); x.restore(); }
  // additive film or scanner noise
  function grain(c, amt, seed) { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), a = d.data, r = rng(seed); for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 8) continue; const v = a[i] + (r() + r() - 1) * amt; a[i] = a[i + 1] = a[i + 2] = v; } x.putImageData(d, 0, 0); }
  // ultrasound speckle: coarse multiplicative grain
  function speckle(c, seed) { const h = mk(c.width / 2, c.height / 2), hx = h.getContext('2d'); hx.drawImage(c, 0, 0, h.width, h.height); const d = hx.getImageData(0, 0, h.width, h.height), a = d.data, r = rng(seed);
    for (let i = 0; i < a.length; i += 4) { const m = .6 + r() * r() * 3.4, v = a[i] * m + 4 * r(); a[i] = a[i + 1] = a[i + 2] = v; } hx.putImageData(d, 0, 0); const x = c.getContext('2d'); x.save(); x.globalCompositeOperation = 'copy'; x.drawImage(h, 0, 0, c.width, c.height); x.restore(); }
  function blotch(x, cx, cy, r, v, n, seed, a = .5) { const q = rng(seed); x.save(); x.globalAlpha = a; for (let i = 0; i < n; i++) { const an = q() * TAU, d = q() * r; el(x, cx + Math.cos(an) * d, cy + Math.sin(an) * d * .8, 3 + q() * r * .22, 2 + q() * r * .16, v + (q() - .5) * 24, q() * 3); } x.restore(); }

  // ============================================================ CT and MRI
  // axial slices are shown the radiology way: the patient's right is on the left of the picture, the back is at the bottom
  function spineAx(x, cy, mri) { const B = mri ? 150 : 225, C = mri ? 25 : 250;
    el(x, 165, cy + 30, 36, 24, mri ? 85 : 98); el(x, 255, cy + 30, 36, 24, mri ? 85 : 98);
    el(x, 210, cy, 27, 23, B, 0, C, 4); poly(x, [[196, cy + 20], [224, cy + 20], [232, cy + 44], [214, cy + 62], [206, cy + 62], [188, cy + 44]], B); ln(x, [[196, cy + 20], [188, cy + 44], [206, cy + 62], [214, cy + 62], [232, cy + 44], [224, cy + 20]], C, 3);
    ln(x, [[190, cy + 38], [160, cy + 46]], B, 7); ln(x, [[230, cy + 38], [260, cy + 46]], B, 7);
    el(x, 210, cy + 33, 10, 9, mri ? 235 : 62); if (mri) el(x, 210, cy + 33, 5, 4, 110); }
  function bodyAx(x, rx, ry, mri) { el(x, 210, 215, rx, ry, mri ? 200 : 40, 0, mri ? 60 : 118, 3); el(x, 210, 215, rx - 20, ry - 20, mri ? 150 : 44, 0, mri ? 85 : 98, 9); }
  function ctAbd(x, f, mri) {
    const T = v => mri ? Math.round(v * .82) : v, FL = mri ? 235 : 62; let fx = 210, fy = 215, lab = 'The slice at the level of the problem';
    bodyAx(x, 186, 142, mri);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = .5 + i * .46, cx = 210 + s * Math.cos(a - .9) * 168, cy = 215 + Math.sin(a - .9) * 124; el(x, cx, cy, 9, 4.5, mri ? 40 : 245, s * (a + .6)); }
    spineAx(x, 292, mri); el(x, 176, 300, 15, 18, T(98)); el(x, 244, 300, 15, 18, T(98));
    const low = f === 'app' || f === 'bowel' || f === 'pelvis';
    if (!low) {
      // liver (picture left), stomach and spleen (picture right)
      x.save(); x.beginPath(); x.ellipse(122, 190, 78, 86, .1, 0, TAU); x.ellipse(196, 150, 62, 34, -.15, 0, TAU); x.fillStyle = gy(T(f === 'cirr' ? 112 : 126)); x.fill(); x.restore();
      for (const [a, b, r] of [[110, 170, 5], [135, 205, 4], [90, 215, 3.5], [160, 160, 4.5], [125, 140, 3]]) el(x, a, b, r, r * .8, T(168));
      el(x, 288, 160, 56, 38, T(70), -.2, T(118), 5); x.save(); x.beginPath(); x.ellipse(288, 160, 53, 35, -.2, 0, TAU); x.clip(); x.fillStyle = '#000'; x.fillRect(220, 110, 140, 34); x.restore();
      el(x, 338, 238, 34, 54, T(132), .45);
      el(x, 170, 226, 17, 11, FL, .3, T(110), 2);                                          // gallbladder
      for (const [cx, s] of [[128, 1], [292, -1]]) { el(x, cx, 292, 24, 31, T(168), s * .25); el(x, cx + s * 9, 292, 9, 13, f === 'stone' && s < 0 ? FL : T(78), 0); }   // kidneys
      el(x, 163, 262, 9, 5, T(120), .6); el(x, 262, 260, 10, 5, T(120), -.5);               // adrenals
      curve(x, [[158, 246], [186, 250], [216, 236], [262, 232], [306, 222]], T(f === 'panc' ? 104 : 122), f === 'panc' ? 31 : 20);   // pancreas
      curve(x, [[196, 256], [226, 250], [270, 244], [304, 236]], T(180), 5);                // splenic vein
      el(x, 212, 252, 5, 5, T(215), 0, 30, 3);                                             // SMA in its fat ring
    }
    el(x, 226, 264, 12, 12, T(mri ? 20 : 212)); el(x, 190, 262, 15, 10, T(mri ? 30 : 160));  // aorta, IVC
    // bowel loops in front
    const q = rng(7), loops = low ? [[130, 150, 30], [190, 125, 30], [250, 122, 32], [310, 150, 30], [150, 205, 28], [215, 190, 30], [280, 200, 30], [120, 255, 24], [320, 250, 26], [215, 240, 22]] : [[150, 105, 22], [205, 100, 24], [262, 108, 22]];
    for (const [cx, cy, r0] of loops) { const big = f === 'bowel' ? 1.25 : 1, r = r0 * big * (.85 + q() * .3); el(x, cx, cy, r, r * .78, T(f === 'bowel' ? 66 : 84), q() * 3, T(f === 'bowel' ? 150 : 122), f === 'bowel' ? 4 : 3);
      x.save(); x.beginPath(); x.ellipse(cx, cy, r - 3, r * .78 - 3, 0, 0, TAU); x.clip(); x.fillStyle = '#000'; x.fillRect(cx - r, cy - r, r * 2, f === 'bowel' ? r * .85 : r * (.3 + q() * .5)); x.restore(); }
    // ---- the finding
    if (f === 'panc') { blotch(x, 232, 240, 62, T(78), 46, 3, .55); el(x, 246, 208, 40, 8, FL, -.12); el(x, 318, 290, 12, 26, FL, .3); el(x, 150, 268, 20, 6, FL, .3); fx = 236; fy = 236; lab = 'Swollen pancreas with hazy fat and fluid around it'; }
    else if (f === 'gb') { el(x, 170, 226, 20, 13, FL, .3, T(150), 5); for (const [a, b] of [[164, 230], [171, 232], [178, 229]]) el(x, a, b, 3.5, 3, mri ? 10 : 250); blotch(x, 170, 226, 30, T(80), 14, 5, .4); fx = 170; fy = 227; lab = 'Thick gallbladder wall with stones inside'; }
    else if (f === 'mass') { el(x, 112, 196, 27, 25, T(84), 0, T(160), 4); blotch(x, 112, 196, 20, T(70), 10, 9); fx = 112; fy = 196; lab = 'Lesion in the liver with a bright rim'; }
    else if (f === 'cirr') { ln(x, [[52, 170], [60, 150], [70, 138], [84, 122], [100, 112], [120, 106]], FL, 9); el(x, 362, 250, 9, 50, FL, .45); el(x, 210, 128, 60, 10, FL); blotch(x, 122, 190, 70, T(140), 40, 11, .35); fx = 66; fy = 140; lab = 'Small nodular liver with fluid (ascites) around it'; }
    else if (f === 'fluid') { ln(x, [[52, 170], [62, 146], [84, 122], [120, 106]], FL, 10); el(x, 364, 250, 9, 50, FL, .45); fx = 64; fy = 144; lab = 'Free fluid around the liver and spleen'; }
    else if (f === 'bleed') { ln(x, [[50, 180], [62, 146], [84, 122], [120, 106]], T(mri ? 120 : 150), 11); el(x, 362, 250, 11, 52, T(mri ? 120 : 150), .45); el(x, 352, 232, 6, 4, 250); fx = 356; fy = 240; lab = 'Dense blood around the organs with a bright blush of active bleeding'; }
    else if (f === 'air') { x.save(); x.beginPath(); x.ellipse(210, 215, 164, 120, 0, 0, TAU); x.clip(); x.fillStyle = '#000'; x.beginPath(); x.ellipse(196, 88, 86, 22, 0, 0, TAU); x.fill(); x.restore(); fx = 196; fy = 96; lab = 'Free air in front of the liver: something has perforated'; }
    else if (f === 'stone') { el(x, 301, 292, 19, 24, FL); el(x, 290, 318, 4, 4, mri ? 10 : 252); blotch(x, 296, 296, 40, T(82), 12, 4, .4); fx = 294; fy = 300; lab = 'A bright stone with a swollen, blocked kidney above it'; }
    else if (f === 'adrenal') { el(x, 266, 258, 19, 15, T(138), -.4, T(170), 2); fx = 266; fy = 258; lab = 'A mass in the adrenal gland'; }
    else if (f === 'spleen') { el(x, 340, 240, 46, 70, T(132), .45); fx = 340; fy = 240; lab = 'A large spleen'; }
    else if (f === 'app') { el(x, 132, 262, 13, 13, T(70), 0, T(165), 5); blotch(x, 132, 262, 34, T(86), 22, 8, .5); fx = 132; fy = 262; lab = 'Swollen, thick-walled appendix with hazy fat around it'; }
    else if (f === 'bowel') { fx = 215; fy = 150; lab = 'Wide loops of bowel with air on top of fluid'; }
    else if (f === 'isch') { for (const [cx, cy] of [[215, 190], [280, 200], [250, 122]]) el(x, cx, cy, 32, 26, null, 0, T(60), 7); el(x, 212, 252, 5, 5, T(90)); fx = 248; fy = 190; lab = 'Bowel wall that does not light up with contrast'; }
    return {fx, fy, lab};
  }
  function ctNeck(x, f, mri) { const T = v => mri ? Math.round(v * .85) : v; el(x, 210, 215, 150, 128, mri ? 200 : 40, 0, mri ? 60 : 118, 3); el(x, 210, 215, 132, 110, T(96));
    spineAx(x, 262, mri); x.fillStyle = gy(T(mri ? 150 : 178)); x.fillRect(176, 116, 68, 16);
    for (const s of [-1, 1]) { el(x, 210 + s * 50, 160, 30 * (f === 'goiter' ? 1.35 : 1), 40 * (f === 'goiter' ? 1.3 : 1), T(mri ? 150 : 178), s * .25); el(x, 210 + s * 84, 190, 13, 13, T(mri ? 20 : 214)); el(x, 210 + s * 104, 176, 18, 14, T(mri ? 30 : 160)); el(x, 210 + s * 66, 112, 34, 12, T(110), s * -.4); }
    el(x, 210, 152, 27, 26, 0, 0, T(170), 4); el(x, 210, 196, 13, 8, T(70), 0, T(120), 2);                                // windpipe, esophagus
    if (f === 'nodule') { el(x, 262, 164, 15, 14, T(110), 0, T(70), 2); return {fx: 262, fy: 164, lab: 'A nodule inside the thyroid lobe'}; }
    if (f === 'para') { el(x, 256, 204, 11, 8, T(150), -.3, T(200), 2); return {fx: 256, fy: 204, lab: 'A small bright oval behind the thyroid: the overactive parathyroid gland'}; }
    return {fx: 160, fy: 160, lab: f === 'goiter' ? 'A large thyroid wrapped around the windpipe' : 'The thyroid lobes on each side of the windpipe'}; }
  function ctChest(x, f) { let fx = 210, fy = 215, lab = 'The slice at the level of the problem'; bodyAx(x, 186, 138);
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -1.25 + i * .36, cx = 210 + s * Math.cos(a) * 166, cy = 215 + Math.sin(a) * 119; el(x, cx, cy, 11, 4.5, 245, s * (a + 1.57)); }
    el(x, 210, 100, 26, 7, 235); spineAx(x, 292);
    el(x, 122, 215, 72, 96, 9, .08); el(x, 300, 222, 68, 92, 9, -.08);
    const q = rng(5); for (const [cx, cy, s] of [[150, 215, -1], [270, 222, 1]]) for (let i = 0; i < 9; i++) { const a = (s < 0 ? Math.PI : 0) + (q() - .5) * 2.2, l = 30 + q() * 45; ln(x, [[cx, cy], [cx + Math.cos(a) * l * .5, cy + Math.sin(a) * l * .5 + (q() - .5) * 8], [cx + Math.cos(a) * l, cy + Math.sin(a) * l]], 62, 2.2 - i * .12); }
    el(x, 216, 196, 58, 50, 128, .3); el(x, 196, 180, 22, 18, 205); el(x, 238, 204, 28, 22, 198, .4); el(x, 206, 150, 15, 15, 214); el(x, 232, 268, 12, 12, 214);
    curve(x, [[146, 190], [186, 176], [222, 168], [262, 184], [290, 198]], 205, 13);
    if (f === 'pe') { curve(x, [[150, 190], [176, 180], [196, 174]], 96, 8); el(x, 276, 192, 9, 5, 96, .5); fx = 170; fy = 183; lab = 'Dark clot inside the bright pulmonary arteries'; }
    else if (f === 'fluid') { x.save(); x.beginPath(); x.ellipse(122, 215, 72, 96, .08, 0, TAU); x.clip(); x.fillStyle = gy(70); x.fillRect(40, 268, 180, 60); x.restore(); x.save(); x.beginPath(); x.ellipse(300, 222, 68, 92, -.08, 0, TAU); x.clip(); x.fillStyle = gy(70); x.fillRect(220, 284, 180, 60); x.restore(); fx = 120; fy = 290; lab = 'Fluid layering at the back of the chest'; }
    else if (f === 'consol') { x.save(); x.beginPath(); x.ellipse(122, 215, 72, 96, .08, 0, TAU); x.clip(); blotch(x, 112, 262, 48, 150, 60, 3, .8); ln(x, [[140, 240], [110, 262], [92, 284]], 12, 3); ln(x, [[110, 262], [122, 286]], 12, 2); x.restore(); fx = 112; fy = 262; lab = 'White, filled lung with dark air tubes running through it'; }
    return {fx, fy, lab}; }
  function head(x, f, mri) { let fx = 210, fy = 210, lab = 'The slice at the level of the problem'; const BR = mri ? 122 : 104, WM = mri ? 98 : 92, CSF = mri ? 236 : 38;
    el(x, 210, 212, 150, 176, mri ? 190 : 88); el(x, 210, 212, 142, 168, mri ? 22 : 250); el(x, 210, 212, 130, 156, mri ? CSF : 60); el(x, 210, 212, 127, 153, BR);
    el(x, 162, 205, 52, 92, WM, -.08); el(x, 258, 205, 52, 92, WM, .08);
    const q = rng(11); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + q() * .05, r1 = 1, r0 = .8 + q() * .1; ln(x, [[210 + Math.cos(a) * 127 * r1, 212 + Math.sin(a) * 153 * r1], [210 + Math.cos(a + (q() - .5) * .12) * 127 * r0, 212 + Math.sin(a) * 153 * r0]], CSF, 2.4); }
    ln(x, [[210, 60], [210, 150]], mri ? CSF : 140, 2); ln(x, [[210, 280], [210, 364]], mri ? CSF : 140, 2);
    for (const s of [-1, 1]) { poly(x, [[210 + s * 6, 150], [210 + s * 30, 138], [210 + s * 24, 178], [210 + s * 8, 196]], CSF); poly(x, [[210 + s * 12, 230], [210 + s * 34, 252], [210 + s * 40, 284], [210 + s * 22, 262]], CSF); el(x, 210 + s * 40, 200, 20, 15, BR + 14, s * .5); el(x, 210 + s * 26, 222, 14, 20, BR + 10, s * -.3); }
    el(x, 210, 208, 3.5, 18, CSF);
    const L = 284;   // lesion on the picture right (the patient's left)
    if (f === 'bleed') { el(x, L - 12, 206, 44, 40, mri ? 200 : 76, .2); el(x, L - 12, 206, 30, 26, mri ? 30 : 222, .3); blotch(x, L - 12, 206, 22, mri ? 60 : 205, 10, 2, .5); fx = L - 12; fy = 206; lab = mri ? 'Blood (dark) with swelling (bright) around it' : 'Fresh blood is bright white, with dark swelling around it'; }
    else if (f === 'infarct') { poly(x, [[228, 200], [262, 132], [322, 150], [334, 232], [300, 290], [250, 250]], mri ? 226 : 70); x.globalAlpha = .5; el(x, 284, 206, 46, 64, mri ? 235 : 74, .1); x.globalAlpha = 1; fx = 288; fy = 206; lab = mri ? 'The area with no blood flow lights up' : 'A dark wedge where the artery is blocked'; }
    else if (f === 'mass') { el(x, L - 8, 190, 52, 48, mri ? 214 : 78, .2); el(x, L - 8, 190, 26, 24, mri ? 90 : 60, 0, mri ? 245 : 200, 5); fx = L - 8; fy = 190; lab = 'A ring-shaped mass with swelling around it'; }
    else if (f === 'pit') { el(x, 210, 226, 17, 14, mri ? 200 : 150, 0, mri ? 240 : 190, 2); fx = 210; fy = 226; lab = 'A mass in the pituitary, in the middle of the skull base'; }
    else if (f === 'sdh') { x.save(); x.beginPath(); x.ellipse(210, 212, 130, 156, 0, 0, TAU); x.clip(); x.strokeStyle = gy(mri ? 210 : 200); x.lineWidth = 22; x.beginPath(); x.ellipse(210, 212, 124, 150, 0, -1.1, 1.1); x.stroke(); x.restore(); fx = 328; fy = 212; lab = 'A crescent of blood between the skull and the brain'; }
    return {fx, fy, lab}; }
  function spineSag(x, f) { let fx = 190, fy = 236, lab = 'The spine from the side';
    x.fillStyle = gy(205); x.fillRect(318, 0, 60, N); x.fillStyle = gy(70); x.fillRect(250, 0, 70, N); x.fillStyle = gy(92); x.fillRect(40, 0, 70, N); x.fillStyle = gy(150); x.fillRect(0, 0, 44, N);
    const cx = y => 150 + 26 * Math.sin((y - 60) / 330 * Math.PI) ;   // lordosis: the column bows forward (picture left)
    curve(x, [[cx(0) + 52, -6], [cx(140) + 52, 140], [cx(280) + 52, 280], [cx(430) + 52, 430]], 236, 30);           // CSF
    curve(x, [[cx(0) + 52, -6], [cx(140) + 52, 140], [cx(250) + 53, 250]], 112, 13); for (let i = 0; i < 5; i++) ln(x, [[cx(250) + 50 + i * 1.5, 246], [cx(400) + 42 + i * 5, 418]], 150, 1.2);   // cord, then the nerve roots
    for (let i = 0; i < 7; i++) { const y = 12 + i * 60, c = cx(y + 22), w = f === 'fracture' && i === 3 ? 1 : 0;
      x.save(); x.translate(c, y + 22); x.rotate((y - 200) / 330 * -.28);
      x.beginPath(); if (w) { x.moveTo(-26, -10); x.lineTo(26, -21); x.lineTo(26, 21); x.lineTo(-26, 12); } else x.roundRect(-27, -21, 54, 42, 6); x.closePath(); x.fillStyle = gy(w ? 205 : 150); x.fill(); x.strokeStyle = gy(22); x.lineWidth = 3; x.stroke();
      const bad = (f === 'disc' && (i === 3 || i === 4)); el(x, 0, 30, 25, 8, bad ? 46 : 196); if (f === 'disc' && i === 4) el(x, 28, 30, 12, 9, 46); x.restore();
      el(x, c + 96, y + 30, 22, 13, 150, .5, 22, 2.5); }
    if (f === 'disc') { fx = cx(280) + 34; fy = 282; lab = 'A dark, worn disc bulging back into the canal'; }
    else if (f === 'fracture') { el(x, cx(214) + 30, 214, 9, 16, 150); fx = cx(214) + 4; fy = 214; lab = 'A crushed vertebra, bright with fresh swelling'; }
    else if (f === 'cord') { el(x, cx(150) + 30, 150, 11, 30, 140, .06); curve(x, [[cx(120) + 52, 120], [cx(150) + 54, 150], [cx(182) + 52, 182]], 215, 8); fx = cx(150) + 50; fy = 150; lab = 'Something presses on the cord, and the cord is bright (swollen)'; }
    return {fx, fy, lab}; }
  function knee(x) { x.fillStyle = gy(60); x.fillRect(0, 0, N, N); el(x, 210, 210, 170, 230, 176); el(x, 210, 210, 150, 214, 84);
    poly(x, [[150, -10], [262, -10], [270, 120], [286, 170], [150, 190], [140, 130]], 178); el(x, 214, 170, 72, 54, 178); ln(x, [[142, 170], [150, 214], [214, 226], [280, 208], [286, 168]], 22, 4);
    poly(x, [[146, 250], [286, 250], [268, 300], [262, 430], [166, 430], [162, 300]], 178); ln(x, [[146, 250], [286, 250]], 22, 4); ln(x, [[146, 250], [162, 300], [166, 430]], 22, 3); ln(x, [[286, 250], [268, 300], [262, 430]], 22, 3);
    curve(x, [[146, 214], [214, 232], [284, 212]], 128, 7); ln(x, [[150, 244], [284, 244]], 128, 6);
    poly(x, [[140, 226], [170, 236], [140, 246]], 16); poly(x, [[292, 224], [262, 236], [292, 246]], 16);
    el(x, 96, 150, 20, 44, 178, .1, 22, 3); el(x, 122, 214, 30, 26, 214, .3); ln(x, [[96, 196], [150, 262]], 18, 8);
    ln(x, [[250, 176], [232, 200]], 26, 9); ln(x, [[214, 224], [196, 246]], 26, 9); el(x, 224, 212, 13, 9, 226, -.8);
    el(x, 104, 92, 22, 46, 232, .15); blotch(x, 240, 180, 26, 222, 10, 4, .5);
    return {fx: 224, fy: 212, lab: 'Torn ligament fibers and bright fluid in the joint'}; }

  // ============================================================ X-ray
  function bone(x, pts, w, v = 214) { ln(x, pts, v, w); ln(x, pts, v - 62, w - 9); }
  function xrChest(x, f) { let fx = 300, fy = 250, lab = 'The finding on the film';
    poly(x, [[60, 40], [360, 40], [404, 110], [396, 420], [24, 420], [16, 110]], 74); el(x, 210, 40, 46, 40, 82);
    el(x, 132, 214, 76, 150, 20, .06); el(x, 292, 218, 72, 146, 20, -.06);
    x.fillStyle = gy(112); x.fillRect(196, 30, 28, 400);
    el(x, 236, 272, 66, 74, 142, .3); el(x, 218, 170, 24, 44, 128);
    x.save(); x.globalAlpha = .55; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { x.strokeStyle = gy(150); x.lineWidth = 7; x.beginPath(); x.ellipse(210 + s * 86, 96 + i * 33, 100, 30, s * .32, s > 0 ? -1.45 : Math.PI - .5, s > 0 ? .5 : Math.PI + 1.45); x.stroke(); } x.restore();
    for (const s of [-1, 1]) bone(x, [[210 + s * 14, 76], [210 + s * 150, 58]], 13, 170);
    x.fillStyle = gy(140); x.beginPath(); x.moveTo(20, 420); x.lineTo(28, 356); x.quadraticCurveTo(120, 300, 206, 352); x.quadraticCurveTo(300, 316, 392, 372); x.lineTo(400, 420); x.fill();
    el(x, 296, 368, 26, 11, 34);                                                           // gastric bubble
    const q = rng(4); x.save(); x.globalAlpha = .4; for (const [cx, s] of [[166, -1], [258, 1]]) for (let i = 0; i < 12; i++) { const a = (s < 0 ? Math.PI : 0) + (q() - .5) * 2.4, l = 40 + q() * 60; ln(x, [[cx, 210], [cx + Math.cos(a) * l, 210 + Math.sin(a) * l]], 96, 2.6 - i * .15); } x.restore();
    if (f === 'air') { x.strokeStyle = '#050505'; x.lineWidth = 7; x.beginPath(); x.moveTo(40, 352); x.quadraticCurveTo(120, 304, 198, 350); x.stroke(); fx = 118; fy = 330; lab = 'A dark line of free air under the diaphragm'; }
    else if (f === 'fluid') { x.fillStyle = gy(150); x.beginPath(); x.moveTo(226, 336); x.quadraticCurveTo(310, 340, 364, 262); x.lineTo(376, 400); x.lineTo(226, 400); x.fill(); fx = 320; fy = 316; lab = 'Fluid fills the bottom of the chest and blunts the corner'; }
    else if (f === 'consol') { blotch(x, 124, 276, 52, 150, 70, 3, .6); fx = 124; fy = 276; lab = 'A white patch where the air spaces are filled'; }
    else { fx = 236; fy = 272; lab = 'Heart, lungs and diaphragm on the chest film'; }
    return {fx, fy, lab}; }
  function xrAbd(x, f) { let fx = 210, fy = 200, lab = 'The finding on the film';
    poly(x, [[44, 0], [376, 0], [392, 250], [410, 420], [10, 420], [28, 250]], 78);
    for (let i = 0; i < 5; i++) { const y = 26 + i * 56; x.fillStyle = gy(150); x.beginPath(); x.roundRect(184, y, 52, 44, 5); x.fill(); x.strokeStyle = gy(186); x.lineWidth = 3; x.stroke(); el(x, 196, y + 20, 5, 8, 176); el(x, 224, y + 20, 5, 8, 176); ln(x, [[184, y + 22], [160, y + 26]], 126, 8); ln(x, [[236, y + 22], [260, y + 26]], 126, 8); }
    for (const s of [-1, 1]) { el(x, 210 + s * 112, 330, 74, 64, 124, s * .5); el(x, 210 + s * 96, 338, 50, 40, 96, s * .5); el(x, 210 + s * 128, 408, 30, 28, 150); for (let i = 0; i < 3; i++) { x.strokeStyle = gy(140); x.lineWidth = 7; x.beginPath(); x.ellipse(210 + s * 90, -30 + i * 34, 96, 40, s * .3, s > 0 ? -.2 : Math.PI - 1.2, s > 0 ? 1.2 : Math.PI + .2); x.stroke(); } }
    poly(x, [[170, 296], [250, 296], [236, 400], [184, 400]], 140);
    ln(x, [[184, 50], [120, 300]], 92, 3); ln(x, [[236, 50], [300, 300]], 92, 3);
    if (f === 'bowel') { for (const [cx, cy, w] of [[150, 110, 150], [236, 162, 170], [166, 214, 170], [246, 264, 150]]) { x.save(); x.translate(cx, cy); x.rotate(-.16); x.fillStyle = gy(30); x.beginPath(); x.roundRect(-w / 2, -21, w, 42, 20); x.fill(); for (let k = -w / 2 + 14; k < w / 2 - 8; k += 13) ln(x, [[k, -20], [k, 20]], 100, 2); x.restore(); } fx = 236; fy = 162; lab = 'Wide, stacked loops of small bowel full of air'; }
    else if (f === 'stone') { el(x, 262, 236, 5, 4, 236); el(x, 286, 120, 28, 40, 96, -.2); fx = 262; fy = 236; lab = 'A white stone on the line of the ureter'; }
    else { const q = rng(8); for (let i = 0; i < 9; i++) el(x, 80 + q() * 260, 60 + q() * 220, 14 + q() * 16, 9 + q() * 8, 44, q() * 3); fx = 210; fy = 180; lab = 'The bowel gas pattern on the film'; }
    return {fx, fy, lab}; }
  function xrLimb(x, f) { x.save(); x.translate(210, 210); x.rotate(.1); x.translate(-210, -210);
    x.fillStyle = gy(62); x.beginPath(); x.roundRect(112, -30, 196, 480, 70); x.fill();
    if (f === 'joint') { bone(x, [[210, -20], [210, 168]], 50); el(x, 210, 186, 46, 28, 196, 0, 222, 4); el(x, 210, 226, 48, 22, 196, 0, 222, 4); bone(x, [[204, 246], [200, 440]], 44); bone(x, [[262, 256], [258, 440]], 14);
      el(x, 164, 206, 7, 5, 230); el(x, 257, 205, 7, 5, 230); x.restore(); return {fx: 210, fy: 206, lab: 'Narrow joint space with bony spurs at the edges'}; }
    bone(x, [[212, -20], [208, 196]], 46); bone(x, [[222, 204], [236, 440]], 46);
    poly(x, [[178, 190], [244, 206], [248, 196], [184, 180]], 20); ln(x, [[182, 186], [200, 196], [214, 190], [246, 202]], 12, 3); el(x, 250, 186, 6, 4, 190, .4);
    x.restore(); return {fx: 214, fy: 196, lab: 'The break: a dark line through the bone, with the ends shifted'}; }
  function xrHip(x) { el(x, 210, 210, 240, 220, 66); el(x, 120, 120, 150, 120, 142, -.3); el(x, 96, 232, 60, 44, 60, .2, 150, 14); el(x, 208, 196, 50, 50, 150, 0, 190, 4); el(x, 196, 182, 44, 44, 196, 0, 226, 4);
    bone(x, [[226, 212], [282, 262]], 42); el(x, 310, 262, 34, 44, 190); bone(x, [[296, 286], [282, 440]], 50); el(x, 256, 306, 16, 13, 186);
    ln(x, [[236, 200], [250, 250]], 14, 5); ln(x, [[240, 222], [262, 226]], 12, 2);
    return {fx: 244, fy: 226, lab: 'A dark line through the neck of the femur'}; }

  // ============================================================ ultrasound
  // each scene paints brightness (echoes); sh = acoustic shadows behind stones and bone, en = bright bands behind fluid
  const AP = [210, -34], R0 = 50, R1 = 444, A0 = Math.PI * .5 - .62, A1 = Math.PI * .5 + .62;
  const US = {
    gb(x, f) { x.fillStyle = gy(104); x.fillRect(0, 0, N, N); for (const [a, b, r] of [[90, 150, 9], [300, 130, 7], [320, 250, 10], [120, 280, 6]]) el(x, a, b, r, r * .7, 14, 0, 190, 2.5);
      curve(x, [[20, 330], [140, 372], [280, 380], [410, 340]], 236, 7); x.save(); x.translate(214, 204); x.rotate(-.3); el(x, 0, 0, 78, 38, 6, 0, f === 'thick' ? 214 : 176, f === 'thick' ? 9 : 3.5); if (f === 'thick') el(x, 0, 0, 88, 48, null, 0, 30, 3);
      for (const [a, b, r] of [[-22, 27, 10], [0, 31, 12], [24, 28, 9]]) { x.beginPath(); x.arc(a, b, r, Math.PI, 0); x.strokeStyle = gy(255); x.lineWidth = 5; x.stroke(); } x.restore();
      return {fx: 214, fy: 232, lab: f === 'thick' ? 'Gallstones with dark shadows, and a thick inflamed wall' : 'Bright gallstones that throw dark shadows behind them', sh: [[196, 234, 13], [220, 236, 15], [244, 228, 12]], en: [[150, 200, 20]]}; },
    kidney(x, f) { x.fillStyle = gy(58); x.fillRect(0, 0, N, N); x.fillStyle = gy(100); x.beginPath(); x.moveTo(0, 0); x.lineTo(N, 0); x.lineTo(N, 150); x.quadraticCurveTo(210, 190, 0, 160); x.fill(); curve(x, [[0, 160], [210, 172], [420, 150]], 200, 4);
      x.save(); x.translate(210, 224); x.rotate(-.12); const small = f === 'small'; el(x, 0, 0, small ? 104 : 132, small ? 46 : 64, small ? 132 : 82, 0, 206, 3);
      if (f !== 'cyst' || 1) { for (let i = 0; i < 6; i++) el(x, -82 + i * 33, i % 2 ? 38 : -38, 12, 10, small ? 110 : 46); }
      el(x, 0, 0, small ? 62 : 84, small ? 18 : 28, 214);
      if (f === 'stone') { el(x, -6, 0, 30, 19, 5); for (const [a, b, r] of [[-56, -16, 15], [-58, 16, 15], [-14, -30, 14], [-12, 30, 14], [38, -22, 14], [40, 22, 14]]) { el(x, a, b, r, r * .8, 5); } ln(x, [[20, 2], [92, 10], [140, 22]], 5, 13); el(x, 64, 8, 8, 6, 255); }
      else if (f === 'cyst') { el(x, -60, -26, 34, 30, 4, 0, 190, 2); el(x, 46, 30, 24, 22, 4, 0, 190, 2); el(x, 70, -30, 18, 16, 4, 0, 190, 2); }
      else if (f === 'mass') { el(x, 78, -8, 44, 42, 120, 0, 60, 2); }
      x.restore();
      return f === 'stone' ? {fx: 270, fy: 224, lab: 'Dark, dilated collecting system and a bright stone with a shadow', sh: [[274, 226, 12]], en: [[204, 224, 26]]}
        : f === 'cyst' ? {fx: 152, fy: 204, lab: 'Round black cysts with bright tissue behind them', en: [[152, 206, 26], [256, 250, 18]]}
        : f === 'mass' ? {fx: 288, fy: 208, lab: 'A solid mass bulging from the kidney'}
        : f === 'small' ? {fx: 210, fy: 224, lab: 'A small, bright kidney with a thin rim: long-standing damage'}
        : {fx: 210, fy: 224, lab: 'Kidney: darker rim (cortex) around the bright center'}; },
    liver(x, f) { x.fillStyle = gy(f === 'cirr' ? 124 : 104); x.fillRect(0, 0, N, N); if (f === 'cirr') blotch(x, 210, 200, 190, 80, 130, 2, .5);
      for (const [a, b, r] of [[110, 170, 12], [250, 150, 9], [300, 260, 13], [150, 290, 8]]) el(x, a, b, r, r * .6, 10, .4, 200, 3); curve(x, [[60, 240], [180, 226], [300, 190]], 12, 11);
      curve(x, [[10, 320], [140, 376], [290, 384], [414, 338]], 240, 7);
      if (f === 'cirr' || f === 'fluid') { x.fillStyle = gy(3); x.beginPath(); x.moveTo(0, 0); x.lineTo(N, 0); x.lineTo(N, 62); x.quadraticCurveTo(300, 104, 210, 92); x.quadraticCurveTo(100, 84, 0, 120); x.fill(); const q = rng(3); if (f === 'cirr') for (let i = 0; i < 16; i++) el(x, 14 + i * 26, 108 - 20 * Math.sin(i / 15 * Math.PI) + (i < 8 ? 10 - i : 0) + q() * 4, 15, 8, 170); return {fx: 200, fy: 70, lab: f === 'cirr' ? 'Black fluid (ascites) over a lumpy, coarse liver' : 'Black free fluid next to the liver', en: [[200, 100, 60]]}; }
      if (f === 'mass') { el(x, 220, 210, 46, 42, 56, 0, 30, 4); blotch(x, 220, 210, 30, 90, 14, 6, .6); return {fx: 220, fy: 210, lab: 'A round lesion that looks different from the liver around it'}; }
      return {fx: 250, fy: 150, lab: 'Liver tissue with its veins (black) and portal branches (bright walls)'}; },
    panc(x) { x.fillStyle = gy(52); x.fillRect(0, 0, N, N); poly(x, [[0, 60], [240, 70], [300, 130], [170, 160], [0, 190]], 108); el(x, 318, 120, 60, 30, 40, 0, 120, 3);
      curve(x, [[92, 214], [150, 226], [214, 204], [280, 196], [346, 180]], 46, 44); curve(x, [[92, 214], [150, 226], [214, 204], [280, 196], [346, 180]], 72, 34);
      curve(x, [[60, 250], [150, 258], [220, 236], [330, 216]], 6, 12); el(x, 216, 270, 12, 12, 8, 0, 235, 6); el(x, 236, 318, 24, 23, 8, 0, 170, 3); el(x, 152, 312, 32, 17, 8, .1);
      curve(x, [[150, 398], [210, 368], [270, 398]], 250, 9); curve(x, [[70, 176], [150, 190], [230, 168], [350, 146]], 4, 10);
      return {fx: 214, fy: 206, lab: 'A swollen, dark pancreas with a strip of black fluid in front of it', sh: [[210, 372, 46]]}; },
    fast(x, f) { x.fillStyle = gy(54); x.fillRect(0, 0, N, N); poly(x, [[0, 0], [N, 0], [N, 268], [300, 236], [150, 212], [0, 194]], 100); for (const [a, b, r] of [[110, 120, 10], [280, 110, 8]]) el(x, a, b, r, r * .6, 10, .4, 200, 3);
      x.save(); x.translate(214, 292); x.rotate(.2); el(x, 0, 0, 132, 58, 80, 0, 206, 3); el(x, 0, 0, 82, 24, 210); x.restore();
      curve(x, [[30, 196], [150, 212], [300, 236], [400, 268]], 3, f === 'bleed' || f === 'fluid' ? 22 : 3);
      return {fx: 190, fy: 216, lab: f === 'bleed' ? 'A black stripe of blood between the liver and the kidney' : 'A black stripe of free fluid between the liver and the kidney', en: [[190, 224, 30]]}; },
    app(x) { x.fillStyle = gy(74); x.fillRect(0, 0, N, N); for (let i = 0; i < 3; i++) curve(x, [[0, 40 + i * 26], [210, 48 + i * 26], [420, 38 + i * 26]], i === 1 ? 60 : 130, 5);
      blotch(x, 214, 214, 90, 150, 40, 3, .5); el(x, 214, 214, 46, 46, 150); el(x, 214, 214, 36, 36, 50); el(x, 214, 214, 25, 25, 172); el(x, 214, 214, 15, 15, 8); el(x, 218, 220, 6, 5, 250);
      el(x, 300, 262, 30, 12, 4, .4); return {fx: 214, fy: 214, lab: 'The appendix seen end-on: a thick target that cannot be squashed flat', sh: [[218, 224, 8]]}; },
    pelvis(x, f) { x.fillStyle = gy(70); x.fillRect(0, 0, N, N); el(x, 210, 130, 120, 70, 3, 0, 190, 4); x.save(); x.translate(214, 282); x.rotate(-.3); el(x, 0, 0, 96, 50, 96, 0, 150, 2); el(x, -6, 0, 66, 9, 190); x.restore();
      if (f === 'fluid') el(x, 300, 344, 60, 18, 3, -.3); return {fx: 210, fy: 130, lab: 'A full bladder (black) is the window to the organs behind it', en: [[210, 204, 90]]}; },
    heart(x, f) { x.fillStyle = gy(18); x.fillRect(0, 0, N, N); if (f === 'fluid') el(x, 214, 236, 150, 150, 2, 0, 224, 5);
      x.save(); x.translate(214, 236); x.rotate(-.5); el(x, 0, 0, 104, 132, 140); el(x, -40, -30, 30, 76, 6); el(x, 36, -34, 38, 82, 6, .1); el(x, -44, 86, 34, 30, 6); el(x, 40, 88, 38, 32, 6);
      ln(x, [[-70, 50], [-44, 62], [-16, 50]], 230, 3.5); ln(x, [[4, 50], [38, 64], [74, 50]], 230, 3.5); x.restore();
      return {fx: 214, fy: 236, lab: f === 'fluid' ? 'A black rim of fluid around the heart' : 'The four chambers (black blood, gray muscle, bright valves)'}; },
    // linear probe pictures (rectangular)
    thyroid(x, f) { x.fillStyle = gy(60); x.fillRect(0, 0, N, N); for (let i = 0; i < 3; i++) curve(x, [[0, 26 + i * 22], [210, 34 + i * 22], [420, 26 + i * 22]], i % 2 ? 46 : 132, 5);
      x.beginPath(); x.arc(210, 268, 62, Math.PI, 0); x.strokeStyle = gy(250); x.lineWidth = 7; x.stroke(); const big = f === 'goiter' ? 1.25 : 1, br = f === 'goiter' ? 100 : 148;
      el(x, 112, 196, 70 * big, 62 * big, br, .2); el(x, 308, 196, 70 * big, 62 * big, br, -.2); x.fillStyle = gy(br); x.fillRect(150, 176, 120, 26);
      if (f === 'goiter') { blotch(x, 112, 196, 60, 60, 24, 4, .6); blotch(x, 308, 196, 60, 60, 24, 5, .6); }
      el(x, 30, 236, 26, 26, 6, 0, 200, 3); el(x, 390, 236, 26, 26, 6, 0, 200, 3);
      if (f === 'nodule') { el(x, 302, 198, 34, 30, 84, 0, 30, 3); for (const [a, b] of [[292, 190], [308, 204], [300, 212]]) el(x, a, b, 2.5, 2.5, 255); return {lin: 1, fx: 302, fy: 198, lab: 'A nodule inside the thyroid lobe', sh: [[210, 214, 54]]}; }
      if (f === 'para') { el(x, 322, 270, 20, 12, 46, -.3, 120, 2); return {lin: 1, fx: 322, fy: 270, lab: 'A dark oval behind the thyroid: an enlarged parathyroid gland', sh: [[210, 214, 54]]}; }
      return {lin: 1, fx: f === 'goiter' ? 112 : 210, fy: 196, lab: f === 'goiter' ? 'A large, patchy thyroid gland' : 'Two thyroid lobes around the windpipe, carotid arteries at the sides', sh: [[210, 214, 54]]}; },
    vessel(x) { x.fillStyle = gy(84); x.fillRect(0, 0, N, N); for (let i = 0; i < 9; i++) curve(x, [[0, 30 + i * 46], [210, 38 + i * 46 + (i % 3) * 5], [420, 28 + i * 46]], 142, 2.5);
      el(x, 140, 190, 42, 42, 5, 0, 215, 5); el(x, 268, 214, 62, 54, 5, 0, 170, 3); el(x, 268, 214, 54, 46, 92); blotch(x, 268, 214, 40, 118, 16, 4, .5);
      return {lin: 1, fx: 268, fy: 214, lab: 'The vein is full of gray clot and does not squash flat. The artery beside it pulses.', col: [140, 190, 36]}; },
    soft(x, f) { x.fillStyle = gy(70); x.fillRect(0, 0, N, N); for (let i = 0; i < 4; i++) curve(x, [[0, 24 + i * 16], [420, 28 + i * 16]], i % 2 ? 50 : 126, 4);
      for (let i = 0; i < 14; i++) curve(x, [[0, 116 + i * 6.5], [200, 122 + i * 6.5], [420, 112 + i * 6.5]], i % 2 ? 196 : 120, 2.6);
      curve(x, [[0, 300], [150, 286], [300, 296], [420, 280]], 252, 8);
      if (f === 'nerve') { el(x, 214, 158, 50, 30, 60, 0, 190, 3); const q = rng(2); for (let i = 0; i < 16; i++) el(x, 180 + q() * 68, 142 + q() * 32, 5, 4, 22); return {lin: 1, fx: 214, fy: 158, lab: 'The nerve in cross-section: swollen, with a honeycomb of dark bundles', sh: [[210, 300, 220]]}; }
      el(x, 226, 160, 52, 22, 6, .05); return {lin: 1, fx: 226, fy: 160, lab: 'A dark gap in the bright, striped fibers: a tear or fluid', sh: [[210, 300, 220]], en: [[226, 190, 44]]}; }
  };
  function usImg(reg, f) { const c = mk(N, N), x = c.getContext('2d'); const sc = US[reg] ? reg : 'fast', o = US[sc](x, f) || {}; soften(c, 3);
    // depth: echoes fade with depth; shadows and bright bands run along the beam
    const beam = (px, py, w, col) => { let dx, dy; if (o.lin) { dx = 0; dy = 1; } else { dx = px - AP[0]; dy = py - AP[1]; const l = Math.hypot(dx, dy); dx /= l; dy /= l; } const nx = -dy, ny = dx, L = 460; const g = x.createLinearGradient(px, py, px + dx * 300, py + dy * 300); g.addColorStop(0, col(1)); g.addColorStop(1, col(.55)); x.fillStyle = g; x.beginPath(); x.moveTo(px + nx * w, py + ny * w); x.lineTo(px - nx * w, py - ny * w); x.lineTo(px + dx * L - nx * w * (o.lin ? 1 : 1.9), py + dy * L - ny * w * (o.lin ? 1 : 1.9)); x.lineTo(px + dx * L + nx * w * (o.lin ? 1 : 1.9), py + dy * L + ny * w * (o.lin ? 1 : 1.9)); x.fill(); };
    for (const [px, py, w] of o.en || []) beam(px, py + 26, w, a => `rgba(255,255,255,${.16 * a})`);
    for (const [px, py, w] of o.sh || []) beam(px, py + 5, w, a => `rgba(0,0,0,${.86 * a})`);
    const g = x.createLinearGradient(0, 0, 0, N); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(0, 0, N, N);
    speckle(c, 5); soften(c, 1.35); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .7; x.drawImage(c, 0, 0); x.restore();
    // the picture's shape: a fan for the curved probe, a box for the flat one
    x.save(); x.globalCompositeOperation = 'destination-in'; x.beginPath(); if (o.lin) x.rect(34, 6, N - 68, N - 30); else { x.moveTo(AP[0] + Math.cos(A0) * R0, AP[1] + Math.sin(A0) * R0); x.arc(AP[0], AP[1], R1, A0, A1); x.arc(AP[0], AP[1], R0, A1, A0, true); } x.fill(); x.restore();
    return Object.assign(o, {cv: c}); }

  // ============================================================ which picture fits the case
  const REG = [['head', /brain|head injur|head trauma|headache|skull|stroke|intracran|subdural|epidural hemat|subarach|mening|enceph|cerebr|pituitar|sella|prolactin|acromegal|apoplexy|craniophar/], ['neck', /thyroid|goit|graves|hashimoto|parathyroid|thyrotox|myxedema/], ['chest', /pulmonary embol|\bpe\b|chest|lung|pneumon|pleura|esophag|boerhaave|mediastin/],
    ['spine', /spine|spinal|disc|vertebr|lumbar|cervical|thoracic|cauda|laminect|fusion|sciatica|myelopath|radiculopath|cord/], ['hip', /\bhip\b|femoral neck|pelvic ring|acetabul|intertrochant/], ['vessel', /\bdvt\b|deep vein|venous thrombo|leg swelling/],
    ['gb', /gallbladder|gallstone|cholecyst|biliary|cholangitis|choledoch|bile duct/], ['panc', /pancrea|insulinoma/], ['kidney', /kidney|renal|ureter|hydroneph|nephr|bladder|urin|pyelo/], ['liver', /liver|hepat|cirrho|ascites|portal/], ['adrenal', /adrenal|pheochromo|cushing|aldosteron|conn\b|addison/],
    ['app', /appendi/], ['bowel', /bowel|obstruct|ileus|volvul|colon|colitis|divertic|intestin|mesenteric|hernia|megacolon|crohn/], ['spleen', /spleen|splen/], ['heart', /heart|cardiac|pericard|tamponade|endocard/], ['pelvis', /pelvi|ovar|uter|prostat|testic/]];
  const DEF = {musculoskeletal: 'limb', 'nervous-system': 'limb', renal: 'kidney', endocrine: 'abd', blood: 'abd', digestive: 'abd'};
  function of(sim, kind, title, tests) {
    const a = String(title || '').toLowerCase(), b = String(tests || '').toLowerCase(), t = a + ' ' + b, has = re => re.test(t);
    let reg = null; for (const s of [a, b]) { if (reg) break; let best = 1e9; for (const [r, re0] of REG) { const re = new RegExp('\\b(?:' + re0.source + ')'), m = s.search(re); if (m >= 0 && m < best) { best = m; reg = r; } } }
    reg = reg || DEF[sim] || 'abd'; if (sim === 'musculoskeletal' && !/spine|hip|head|chest/.test(reg)) reg = 'limb';
    if (sim === 'nervous-system' && !/head|spine/.test(reg)) reg = kind === 'us' ? 'limb' : 'spine';
    let f = '';
    if (reg === 'head') f = has(/pituitar|sella|prolactin|acromegal|apoplexy|craniophar|cushing/) ? 'pit' : has(/subdural|epidural hemat/) ? 'sdh' : has(/hemorrh|bleed|hematoma|aneurysm/) ? 'bleed' : has(/stroke|infarct|ischem|occlusion|thrombect/) ? 'infarct' : has(/tumou?r|mass|abscess|glioma|metasta|mening/) ? 'mass' : '';
    else if (reg === 'neck') f = has(/parathyroid|hypercalc|pth/) && !has(/hypoparathyroid/) ? 'para' : has(/nodule|cancer|carcinoma|adenoma/) ? 'nodule' : has(/goit|graves|hashimoto|thyroiditis|storm|thyrotox|myxedema/) ? 'goiter' : '';
    else if (reg === 'chest') f = has(/embol|\bpe\b/) ? 'pe' : has(/perforat|free air|boerhaave/) && kind === 'xray' ? 'air' : has(/effusion|hemothora|fluid/) ? 'fluid' : has(/pneumon|consolid|aspirat/) ? 'consol' : '';
    else if (reg === 'spine') f = has(/fracture|burst|compression fract|wedge/) ? 'fracture' : has(/abscess|tumou?r|metasta|hematoma|myelopath|cord compress|transverse|cord injur|central cord|syrin/) ? 'cord' : 'disc';
    else if (reg === 'gb') f = has(/cholecystitis|cholangitis|fever|murphy/) ? 'thick' : 'stone';
    else if (reg === 'kidney') f = has(/stone|calcul|colic|hydroneph|obstruct|retention|bph|blocked/) ? 'stone' : has(/cyst/) ? 'cyst' : has(/mass|carcinoma|tumou?r|cancer|wilms/) ? 'mass' : has(/chronic|ckd|stage [45]|end.stage|small kidney/) ? 'small' : '';
    else if (reg === 'liver') f = has(/cirrho|ascites|portal hypert|varice|encephalopath|hepatorenal|sbp/) ? 'cirr' : has(/abscess|tumou?r|carcinoma|metasta|mass|hcc|cyst|adenoma/) ? 'mass' : has(/lacerat|trauma|rupture/) ? 'bleed' : '';
    else if (reg === 'limb') f = has(/arthritis|arthros|gout|joint space/) ? 'joint' : has(/nerve|neuropath|tunnel|palsy|entrap|plexus/) ? 'nerve' : 'fracture';
    else if (reg === 'heart') f = has(/effusion|tamponade|pericard/) ? 'fluid' : '';
    else if (reg === 'abd' || reg === 'bowel' || reg === 'spleen' || reg === 'adrenal' || reg === 'app' || reg === 'panc' || reg === 'pelvis')
      f = reg === 'panc' ? 'panc' : reg === 'app' ? 'app' : reg === 'adrenal' ? 'adrenal' : reg === 'spleen' && !has(/rupture|lacerat|trauma/) ? 'spleen' : has(/perforat|free air/) ? 'air' : has(/mesenteric|ischem/) ? 'isch' : has(/obstruct|ileus|volvul|megacolon|distension|distention/) ? 'bowel' : has(/bleed|hemorrh|rupture|lacerat|trauma|hemoperiton/) ? 'bleed' : has(/ascites|fluid|periton/) ? 'fluid' : has(/mass|tumou?r|cancer|carcinoma|lymphoma/) ? 'mass' : reg === 'bowel' ? 'bowel' : '';
    // which bone or joint the X-ray should show
    const part = reg !== 'limb' ? undefined : [[/shoulder|rotator|clavic|collarbone|scapul|glenoid/, 'sho'], [/elbow|olecranon|radial head|supracondylar|epicondyl/, 'elb'], [/humer|upper arm/, 'hum'], [/wrist|colles|smith|distal radi|forearm|radius|ulna|galeazzi|monteggia|hand|finger|scaphoid|metacarp|carpal/, 'arm'], [/femoral shaft|femur|thigh/, 'fem'], [/knee|patell|tibial plateau|menisc|\bacl\b/, 'kne'], [/tibia|fibula|shin|lower leg|ankle|foot|calcane|achilles/, 'tib']].reduce((q, [re, k]) => q || (re.test(a) ? k : ''), '') || undefined;
    return {reg, fnd: f, part};
  }
  const TAG = {ct: 'CT', mri: 'MRI', us: 'Ultrasound', xray: 'X-ray'};
  const CACHE = {};
  function img(kind, reg, f, part) {
    const real = window.RealScan && kind !== 'us' ? window.RealScan.walk(kind, reg, f, part) : null; if (real) return real;   // a real scan when it has loaded (realscan.js)
    const key = [kind, reg, f].join('|'); if (CACHE[key]) return CACHE[key];
    let o;
    if (kind === 'us') { const sc = reg === 'neck' ? 'thyroid' : reg === 'limb' || reg === 'spine' || reg === 'hip' ? 'soft' : reg === 'abd' || reg === 'bowel' || reg === 'spleen' || reg === 'adrenal' || reg === 'chest' || reg === 'head' ? (f === 'cirr' ? 'liver' : 'fast') : reg; o = usImg(sc, sc === 'fast' && f !== 'bleed' ? 'fluid' : f); }
    else { const c = mk(N, N), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, N, N);
      if (kind === 'xray') { o = reg === 'chest' || reg === 'heart' || (f === 'air') ? xrChest(x, f) : reg === 'limb' ? xrLimb(x, f === 'nerve' ? 'fracture' : f) : reg === 'neck' ? xrChest(x, '') : reg === 'hip' ? xrHip(x) : reg === 'spine' ? Object.assign(xrAbd(x, ''), {fx: 210, fy: 160, lab: f === 'fracture' ? 'Look for a vertebra that has lost height' : 'The vertebrae and the spaces between them on the film'}) : xrAbd(x, f === 'stone' ? 'stone' : f === 'bowel' || reg === 'bowel' ? 'bowel' : ''); soften(c, 2.4); grain(c, 14, 3); soften(c, 1.25); }
      else { const mri = kind === 'mri';
        o = reg === 'head' ? head(x, f, mri) : reg === 'neck' ? ctNeck(x, f, mri) : reg === 'spine' ? (mri ? spineSag(x, f) : ctAbd(x, 'pelvis')) : (reg === 'limb' || reg === 'hip') ? (mri ? knee(x) : xrLimbCT(x, f, reg)) : reg === 'chest' || reg === 'heart' ? ctChest(x, f) : ctAbd(x, reg === 'gb' ? 'gb' : reg === 'kidney' ? (f === 'stone' ? 'stone' : f === 'mass' ? 'adrenal' : '') : reg === 'liver' ? (f || '') : f, mri);
        if (reg === 'spine' && !mri) Object.assign(o, {fx: 210, fy: 292, lab: f === 'fracture' ? 'The vertebra on the slice: look for broken bone pushed into the canal' : 'The vertebra and the canal behind it on the slice'});
        soften(c, 2); grain(c, mri ? 16 : 20, 9); soften(c, 1.3); }
      o.cv = c; }
    o.tag = TAG[kind]; return CACHE[key] = o;
  }
  // a limb on CT is shown as a bone window from the side, the same drawing as the film
  function xrLimbCT(x, f, reg) { return reg === 'hip' ? xrHip(x) : xrLimb(x, f === 'nerve' ? 'fracture' : f); }
  window.WalkScan = {of, img, N};
})();
