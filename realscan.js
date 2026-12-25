// realscan.js: real CT, MRI and X-ray pictures behind the test pictures of every simulator.
// scans/base.bin holds de-identified slices from open collections (licenses that allow commercial use; credits in References).
// Findings of a case are added on top in scanner units and keep the noise of the real scan underneath, so they sit in the picture.
// Until the file has loaded, and for the views without a real slice, the drawn pictures of walkscan.js and caseimg.js stay in place.
//   RealScan.walk(kind, reg, fnd) -> same shape as WalkScan.img, plus {real: 1, src: 'scan'|'added'}   (null: use the drawing)
//   RealScan.neck|abd|chest|thigh|head(c, o) -> anchors, drawn into a 640 x 360 context                (null: use the drawing)
//   RealScan.make(base, {c, w, shift, paint, mirror}) -> 420 x 420 canvas     RealScan.ready
(() => {
  if (window.RealScan) return;
  const HERE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), V = 1, N = 420, TAU = Math.PI * 2;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rng = s => { let q = 0; for (const ch of String(s)) q = Math.imul(q ^ ch.charCodeAt(0), 16777619); q = q || 7; return () => { q |= 0; q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const IM = {}, RS = window.RealScan = {ready: false, N};
  let MAP = null, started = null;

  // ------------------------------------------------------------ loading
  const interp = (v, x, y) => { let i = 1; while (i < x.length - 1 && v > x[i]) i++; return y[i - 1] + (v - x[i - 1]) / (x[i] - x[i - 1]) * (y[i] - y[i - 1]); };
  async function decode(bytes) {
    const blob = new Blob([bytes], {type: 'image/webp'});
    if (window.createImageBitmap) try { return await createImageBitmap(blob); } catch (e) { /* older Safari: use an <img> */ }
    return await new Promise((ok, no) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => { ok(im); URL.revokeObjectURL(u); }; im.onerror = no; im.src = u; });
  }
  RS.decode = decode;
  RS.load = () => started || (started = (async () => {
    const b = await (await fetch(HERE + 'scans/base.bin?v=' + V)).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); MAP = h.map;
    const c = mk(N, N), x = c.getContext('2d', {willReadFrequently: true});
    for (const [k, [o, l, t, pc]] of Object.entries(h.im)) { const im = await decode(new Uint8Array(b, 4 + n + o, l)); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, N, N).data, a = new Uint8Array(N * N); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; IM[k] = {a, t, pc}; }
    RS.ready = true; window.dispatchEvent(new Event('realscan'));
  })().catch(e => { started = null; console.warn('real scans not loaded', e); }));
  const idle = () => setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => RS.load(), {timeout: 4000}), 2500);
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);

  // ------------------------------------------------------------ putting a finding into a slice
  const WIN = {head: [40, 95], body: [50, 400], lin: [500, 1000]};
  function soften(c, k) { const s = mk(Math.round(c.width / k), Math.round(c.height / k)), q = s.getContext('2d'); q.drawImage(c, 0, 0, s.width, s.height); const x = c.getContext('2d'); x.save(); x.globalCompositeOperation = 'copy'; x.drawImage(s, 0, 0, c.width, c.height); x.restore(); }
  // painter for one layer; v is a scanner value (HU for CT, 0 to 1000 for MRI and film)
  function painter(x, gray, seed) {
    const col = (v, a = 1) => { const g = gray(v) | 0; return `rgba(${g},${g},${g},${a})`; };
    const P = {x, col,
      el(cx, cy, rx, ry, v, rot = 0, a = 1) { x.beginPath(); x.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); x.fillStyle = col(v, a); x.fill(); },
      ring(cx, cy, rx, ry, v, lw, rot = 0, a = 1) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, TAU); x.strokeStyle = col(v, a); x.lineWidth = lw; x.stroke(); },
      line(p, v, lw, a = 1) { x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); const l = p[p.length - 1]; x.lineTo(l[0], l[1]); x.strokeStyle = col(v, a); x.lineWidth = lw; x.lineCap = x.lineJoin = 'round'; x.stroke(); },
      poly(p, v, a = 1) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fillStyle = col(v, a); x.fill(); },
      blob(cx, cy, rx, ry, v, o = {}) { const r = rng(seed + cx + (o.s || '')), ph = [r() * 6, r() * 6, r() * 6], w = o.w == null ? .16 : o.w; x.save(); x.translate(cx, cy); x.rotate(o.rot || 0); x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, k = 1 + w * (Math.sin(t * 2 + ph[0]) * .5 + Math.sin(t * 3 + ph[1]) * .3 + Math.sin(t * 5 + ph[2]) * .25); x.lineTo(Math.cos(t) * rx * k, Math.sin(t) * ry * k); } x.closePath(); if (o.lw) { x.strokeStyle = col(v, o.a); x.lineWidth = o.lw; x.stroke(); } else { x.fillStyle = col(v, o.a); x.fill(); } x.restore(); },
      // hazy, streaky fat (swelling and inflammation)
      haze(cx, cy, rx, ry, v, n = 40, a = .3) { const r = rng(seed + 'hz' + cx); for (let i = 0; i < n; i++) { const t = r() * TAU, d = Math.sqrt(r()), X = cx + Math.cos(t) * rx * d, Y = cy + Math.sin(t) * ry * d, q = r() * 3; P.line([[X - Math.cos(q) * rx * .22, Y - Math.sin(q) * ry * .16], [X + 2, Y - 2], [X + Math.cos(q) * rx * .22, Y + Math.sin(q) * ry * .16]], v, 1.5 + r() * 4, a * (.5 + r() * .7)); } },
      clip(f) { x.save(); x.beginPath(); f(x); x.clip(); }, end() { x.restore(); }, rnd: rng(seed + 'q')};
    return P;
  }
  // o: {c, w: window; shift: [[x, y, dx, dy, R, box?]] pushes tissue; paint(P); soft; mirror; noise}
  RS.make = (name, o = {}) => {
    const B = IM[name]; if (!B) return null; const [mx, my] = MAP[B.t], [wc, ww] = o.c != null ? [o.c, o.w] : WIN[B.t], lut = new Float32Array(256);
    const gray = v => Math.max(0, Math.min(255, (v - wc + ww / 2) / ww * 255)); for (let i = 0; i < 256; i++) lut[i] = gray(interp(i, my, mx));
    let g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = lut[B.a[i]];
    if (o.shift) { const s = g; g = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let ux = 0, uy = 0; for (const s1 of o.shift) { if (s1.step) { const [cx, cy, nx, ny, dx, dy, w] = s1.step, q = ((x - cx) * nx + (y - cy) * ny) / w; if (q > -1) { const k = q >= 1 ? 1 : (q + 1) / 2; ux += dx * k; uy += dy * k; } continue; } const [cx, cy, dx, dy, R, lim] = s1, q = ((x - cx) ** 2 + (y - cy) ** 2) / (R * R); if (q > 9) continue; let k = Math.exp(-q); if (lim) k *= Math.max(0, 1 - ((x - lim[0]) / lim[2]) ** 2 - ((y - lim[1]) / lim[3]) ** 2); ux += dx * k; uy += dy * k; }
      const X = Math.max(0, Math.min(N - 2, x - ux)), Y = Math.max(0, Math.min(N - 2, y - uy)), i = X | 0, j = Y | 0, a = X - i, b = Y - j, p = j * N + i; g[y * N + x] = (s[p] * (1 - a) + s[p + 1] * a) * (1 - b) + (s[p + N] * (1 - a) + s[p + N + 1] * a) * b; } }
    let L = null; if (o.paint) { const c = mk(N, N), x = c.getContext('2d', {willReadFrequently: true}); o.paint(painter(x, gray, o.seed || name)); { let k = o.soft || 1.6; while (k > 3) { soften(c, 3); k /= 1.6; } soften(c, k); } L = x.getImageData(0, 0, N, N).data; }
    const cv = mk(N, N), cx = cv.getContext('2d'), D = cx.createImageData(N, N), d = D.data, lim = o.noise == null ? 9 : o.noise;
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { let v = g[i]; const a = !L || (B.t === 'head' && o.bone !== 0 && v > 246) ? 0 : L[i * 4 + 3];   // the skull stays in front of what is added inside it
      if (a) { let m = 0, n = 0; for (let yy = Math.max(0, y - 2); yy <= Math.min(N - 1, y + 2); yy += 2) for (let xx = Math.max(0, x - 2); xx <= Math.min(N - 1, x + 2); xx += 2) { m += g[yy * N + xx]; n++; } const h = Math.max(-lim, Math.min(lim, (v - m / n) * 1.1)); v = v * (1 - a / 255) + (L[i * 4] + (L[i * 4] > 3 ? h : 0)) * a / 255; }
      const k = (o.mirror ? y * N + N - 1 - x : i) * 4; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; }
    cx.putImageData(D, 0, 0); return cv;
  };

  // ------------------------------------------------------------ one slice for each region and finding (WalkScan)
  const SK = [208, 201, 122, 168];      // inside of the skull on the slice through the ventricles
  const inSkull = P => P.clip(x => x.ellipse(209, 201, 130, 176, 0, 0, TAU));
  const S = {}, put = (keys, v) => keys.split(' ').forEach(k => S[k] = v);
  const PW = {c: 150, w: 650};
  put('ct|panc', {b: 'panc', at: [232, 172], lab: 'Swollen pancreas with hazy fat and fluid around it', paint: P => { P.haze(228, 178, 92, 40, 0, 70, .34); P.blob(222, 166, 52, 17, 62, {rot: -.12, w: .2}); P.blob(192, 184, 18, 15, 60); P.blob(250, 150, 58, 6, 12, {rot: -.1, a: .8}); P.blob(282, 214, 30, 8, 12, {rot: .5, a: .85}); P.blob(150, 200, 7, 24, 12, {a: .7}); P.el(205, 180, 8, 8, 165); P.el(212, 192, 5, 5, 190); }});
  put('ct|gb', {b: 'panc', at: [116, 141], lab: 'Thick gallbladder wall with a stone and fluid around it', paint: P => { P.haze(122, 142, 44, 40, 20, 34, .35); P.blob(114, 142, 27, 35, 14, {rot: -.5, a: .75}); P.blob(114, 142, 21, 29, 80, {rot: -.5}); P.blob(114, 142, 15, 23, 14, {rot: -.5}); for (const [a, b, r] of [[119, 158, 5], [110, 157, 3.6], [126, 152, 3.2]]) { P.el(a, b, r, r, 420); P.el(a, b, r * .45, r * .45, 150); } }});
  put('ct|liver ct|mass', {b: 'liv', at: [112, 170], lab: 'Lesion in the liver with a bright rim', paint: P => { P.blob(112, 170, 28, 26, 128, {w: .1}); P.blob(112, 170, 23, 21, 62, {w: .1, s: 'a'}); P.blob(110, 172, 12, 10, 34, {w: .3, s: 'b'}); P.blob(160, 246, 9, 8, 70, {w: .1}); }});
  put('ct|cirr', {b: 'liv', at: [62, 170], lab: 'Shrunken, bumpy liver with fluid (ascites) around it', shift: [[62, 180, 13, 0, 60], [120, 116, 0, 9, 55], [200, 112, 0, 8, 50]], paint: P => { const r = P.rnd; P.line([[62, 262], [44, 222], [42, 180], [52, 146], [80, 122], [118, 110], [170, 107], [222, 109]], 8, 17); for (let i = 0; i < 17; i++) { const t = i / 16, a = 2.55 + t * 2.15; P.el(148 + Math.cos(a) * 95, 200 + Math.sin(a) * 82, 7 + r() * 4, 7 + r() * 3, 96, 0, .8); } P.line([[372, 188], [380, 226], [364, 268], [340, 292]], 8, 13); P.haze(120, 190, 60, 60, 60, 26, .18); P.blob(330, 246, 47, 46, 122, {w: .08}); }});
  put('ct|fluid', {b: 'liv', at: [50, 160], lab: 'Free fluid around the liver and spleen', shift: [[56, 180, 9, 0, 60]], paint: P => { P.line([[60, 262], [42, 222], [40, 180], [52, 144], [82, 120], [118, 111]], 8, 13); P.line([[374, 192], [381, 226], [366, 268], [340, 294]], 8, 13); }});
  put('ct|bleed', {b: 'liv', at: [345, 232], lab: 'Dense blood around the organs, with a bright spot of active bleeding', shift: [[56, 180, 9, 0, 60]], paint: P => { P.line([[60, 262], [42, 222], [40, 180], [52, 144], [82, 120], [118, 111]], 46, 13); P.line([[368, 180], [382, 226], [368, 270], [336, 296]], 52, 18); P.line([[352, 214], [334, 236], [344, 262]], 45, 7); P.blob(352, 232, 9, 6, 290, {w: .4}); P.haze(356, 240, 20, 40, 66, 18, .4); }});
  put('ct|air', {b: 'liv', at: [170, 112], lab: 'Free air in front of the liver', paint: P => { P.poly([[92, 122], [120, 109], [170, 104], [222, 107], [236, 112], [214, 117], [170, 120], [122, 124]], -1000); P.poly([[262, 106], [292, 104], [318, 112], [292, 115]], -1000); }});
  put('ct|stone', {b: 'kid', at: [252, 226], lab: 'A bright stone with a swollen, blocked kidney above it', paint: P => { P.haze(286, 236, 52, 56, 0, 44, .3); P.blob(262, 222, 17, 15, 8, {w: .2}); for (const [a, b, r] of [[277, 208, 8], [284, 226, 9], [276, 243, 8]]) P.el(a, b, r, r, 8); P.el(247, 228, 5.5, 5, 900); }});
  put('ct|kidney', {b: 'kid', at: [283, 228], lab: 'The kidneys on the slice, lit up by contrast'});
  put('ct|adrenal', {b: 'adr', at: [285, 215], src: 'scan', lab: 'A large tumor of the left adrenal gland, above the kidney'});
  put('ct|spleen', {b: 'liv', at: [322, 214], lab: 'A large spleen', paint: P => { P.blob(320, 214, 48, 78, 118, {rot: -.12, w: .1}); P.line([[276, 196], [292, 206], [306, 204]], 170, 4); P.line([[278, 226], [296, 228], [310, 236]], 165, 3.4); }});
  put('ct|app', {b: 'low', at: [124, 206], lab: 'Swollen, thick-walled appendix with hazy fat around it', paint: P => { P.haze(122, 206, 32, 24, 10, 44, .4); P.blob(124, 206, 14, 12, 105, {rot: .5, w: .08}); P.blob(124, 206, 8, 6.5, 14, {rot: .5, w: .08}); P.el(127, 208, 2.6, 2.4, 500); }});
  put('ct|bowel', {b: 'low', at: [212, 158], lab: 'Wide loops of bowel with air on top of fluid', paint: P => { for (const [a, b, r, h, t] of [[104, 162, 31, 25, .3], [168, 146, 33, 25, 0], [238, 146, 35, 26, .05], [304, 158, 31, 25, -.3], [212, 186, 30, 17, 0]]) { P.el(a, b, r, h, 92, t); P.clip(x => x.ellipse(a, b, r - 3.5, h - 3.5, t, 0, TAU)); P.x.fillStyle = P.col(16); P.x.fillRect(a - 40, b - 40, 80, 80); P.x.fillStyle = P.col(-1000); P.x.fillRect(a - 40, b - 40, 80, b === 186 ? 32 : 37); P.end(); } }, soft: 1.3});
  put('ct|isch', {b: 'kid', at: [207, 185], lab: 'The main bowel artery (SMA) is dark: a clot blocks it, and no contrast gets past', paint: P => { P.el(207, 185, 5.6, 5.6, 38); P.ring(207, 185, 5.6, 5.6, 85, 1.4); P.blob(205, 152, 25, 13, 20); P.blob(205, 152, 25, 13, 42, {lw: 4}); P.blob(262, 146, 24, 13, 18); P.blob(262, 146, 24, 13, 40, {lw: 4}); P.haze(210, 172, 60, 26, -10, 30, .3); }});
  // the aorta (vascular simulator)
  const sac = P => { P.blob(214, 190, 27, 25, 46, {w: .05}); P.ring(214, 190, 27, 25, 90, 1.6, 0, .7); for (const a of [.4, .7, 2.1, 2.5, 3.6, 5.3]) P.line([[214 + Math.cos(a) * 27, 190 + Math.sin(a) * 25], [214 + Math.cos(a + .16) * 27, 190 + Math.sin(a + .16) * 25]], 700, 2); P.blob(219, 186, 13, 12, 230, {w: .07}); };
  put('ct|aaa', {b: 'kid', at: [219, 186], lab: 'The aorta is ballooned: bright blood in the middle, gray old clot around it', shift: [[212, 178, 0, -16, 34]], paint: sac});
  put('ct|aaar', {b: 'kid', at: [262, 212], lab: 'A ballooned aorta with gray blood leaking beside it', shift: [[212, 178, 0, -16, 34], [270, 216, 14, 4, 40]], paint: P => { P.haze(256, 210, 30, 34, 40, 50, .4); P.blob(252, 212, 22, 30, 56, {rot: .2, a: .9}); P.blob(236, 222, 16, 18, 54, {a: .85}); sac(P); P.blob(244, 198, 5, 4, 210, {w: .2}); }});
  const flap = (P, x, y, r, a) => P.line([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.sin(a) * r * .35, y - Math.cos(a) * r * .35], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 30, 1.7);
  put('ct|dissA', {b: 'pa', c: 180, w: 620, at: [199, 176], lab: 'A dark flap splits the first part of the aorta (and the part beside the spine) into two channels', paint: P => { flap(P, 199, 176, 20, .5); flap(P, 227, 253, 12, 1.1); }});
  put('ct|dissB', {b: 'pa', c: 180, w: 620, at: [227, 253], lab: 'A dark flap splits the aorta beside the spine into two channels', paint: P => { P.x.save(); P.x.beginPath(); P.x.ellipse(227, 253, 12.5, 13, 0, 0, TAU); P.x.clip(); P.poly([[214, 250], [240, 262], [240, 270], [210, 270]], 210, .8); P.x.restore(); flap(P, 227, 253, 12, .45); }});
  put('ct|taa', {b: 'pa', c: 120, w: 620, at: [240, 262], lab: 'The aorta beside the spine is ballooned, with gray old clot along its wall', paint: P => { P.blob(243, 264, 29, 28, 48, {w: .05}); P.ring(243, 264, 29, 28, 95, 1.5, 0, .7); P.blob(237, 259, 17, 17, 330, {w: .06}); }});
  put('ct|pelvis', {b: 'pel', at: [205, 190], lab: 'The slice through the pelvis'}); put('ct|abd', {b: 'panc', at: [212, 200], lab: 'The slice at the level of the pancreas and the kidneys'});
  put('ct|neck ct|goiter', {b: 'neck', c: 80, w: 330, at: [164, 132], lab: 'A large thyroid wrapped around the windpipe', shift: [[217, 122, 0, 0, 40]], paint: P => { for (const d of [-1, 1]) { P.blob(217 + d * 52, 132, 33, 42, 150, {rot: d * .15, w: .08}); P.el(217 + d * 88, 146, 12, 12, 175); P.blob(217 + d * 112, 134, 17, 13, 150); P.blob(217 + d * 55, 146, 9, 7, 95, {s: 'n'}); } P.blob(217, 82, 24, 9, 148, {w: .06}); }});
  const thy = P => { for (const d of [-1, 1]) { P.blob(217 + d * 39, 128, 17, 30, 150, {rot: d * .14, w: .08}); P.el(217 + d * 68, 146, 12, 12, 180); P.blob(217 + d * 92, 136, 17, 13, 155); } P.blob(217, 90, 20, 6, 148, {w: .05}); };
  put('ct|nodule', {b: 'neck', c: 80, w: 330, at: [258, 130], lab: 'A nodule inside the thyroid lobe', paint: P => { thy(P); P.blob(259, 128, 20, 24, 150, {w: .05}); P.blob(259, 128, 15, 16, 62, {w: .06, s: 'k'}); P.el(264, 122, 2.4, 1.8, 420); }});
  put('ct|para', {b: 'neck', c: 80, w: 330, at: [247, 163], lab: 'A small bright oval behind the thyroid: the overactive parathyroid gland', paint: P => { thy(P); P.blob(246, 164, 13, 8, 190, {rot: -.3, w: .08}); }});
  put('ct|pe', {b: 'pa', ...PW, at: [172, 215], lab: 'Dark clot inside the bright pulmonary arteries', paint: P => { P.line([[156, 214], [172, 214], [186, 219], [202, 219], [216, 208]], 45, 7.5); P.line([[158, 216], [152, 224], [149, 233]], 45, 5); P.line([[238, 218], [250, 222], [258, 226]], 45, 6); P.line([[250, 240], [255, 249]], 45, 6); }, noise: 12});
  put('ct|cfluid', {b: 'eff', at: [82, 250], src: 'scan', lab: 'Gray fluid behind both lungs (pleural effusions)'});
  put('ct|consol', {b: 'pa', c: -350, w: 1500, at: [104, 262], lab: 'Solid, gray lung with dark air tubes running through it', paint: P => { P.clip(x => x.ellipse(124, 216, 62, 82, .06, 0, TAU)); P.haze(108, 246, 52, 46, -300, 60, .4); P.blob(104, 264, 42, 30, 35, {w: .3}); P.blob(92, 244, 24, 24, 20, {w: .35, s: 'b'}); for (const l of [[[142, 240], [118, 254], [92, 268]], [[120, 254], [112, 268], [106, 284]], [[106, 258], [92, 252], [80, 252]]]) P.line(l, -900, 2.6); P.end(); }});
  put('ct|chest', {b: 'pa', c: 60, w: 450, at: [212, 205], lab: 'The slice where the lung artery divides'}); put('ct|heart', {b: 'hrt', c: 120, w: 520, at: [255, 180], lab: 'The slice through the heart chambers'});
  put('ct|hfluid', {b: 'hrt', c: 80, w: 450, at: [300, 214], lab: 'Fluid in the sac around the heart', paint: P => { P.line([[176, 158], [196, 124], [240, 108], [284, 122], [306, 160], [300, 204], [272, 230], [226, 232]], 14, 17); }});
  put('ct|head', {b: 'hv', at: [208, 200], lab: 'The slice through the fluid spaces (ventricles) of the brain'});
  put('ct|hbleed', {b: 'hv', at: [272, 196], lab: 'Fresh blood is bright on CT; the dark ring around it is swelling', shift: [[262, 196, -13, 0, 74, SK]], paint: P => { P.blob(272, 196, 42, 48, 22, {w: .2, a: .9}); P.blob(272, 196, 30, 36, 66, {w: .22, s: 'b'}); P.blob(276, 190, 15, 18, 74, {w: .3, s: 'c', a: .7}); }, noise: 12});
  put('ct|infarct', {b: 'hv', at: [288, 196], lab: 'The area without blood flow turns dark, and its folds are lost', shift: [[262, 196, -7, 0, 80, SK]], paint: P => { inSkull(P); P.poly([[236, 176], [262, 128], [306, 104], [336, 150], [338, 232], [312, 282], [276, 262], [250, 226]], 21, .82); P.end(); }, soft: 5, noise: 12});
  put('ct|hmass', {b: 'hv', at: [270, 150], lab: 'A ring-shaped mass with dark swelling around it (contrast given)', shift: [[262, 158, -11, 6, 70, SK]], paint: P => { inSkull(P); P.blob(272, 156, 50, 56, 19, {w: .3, a: .85}); P.blob(270, 150, 25, 24, 88, {w: .12, s: 'b'}); P.blob(270, 151, 18, 17, 18, {w: .16, s: 'c'}); P.end(); }, noise: 12});
  put('ct|pit', {b: 'hb', at: [205, 186], lab: 'A mass in the pituitary, in the middle of the skull base', paint: P => { P.blob(205, 186, 19, 16, 72, {w: .1}); }});
  put('ct|sdh', {b: 'hv', at: [322, 196], lab: 'A bright crescent of blood between the skull and the brain, pushing the brain across', shift: [[300, 200, -26, 0, 90, [208, 201, 150, 200]], [210, 200, -8, 0, 70, SK]], paint: P => { inSkull(P); const x = P.x; x.beginPath(); x.ellipse(209, 201, 132, 178, 0, -1.25, 1.15); x.ellipse(196, 204, 112, 158, 0, 1.05, -1.2, true); x.closePath(); x.fillStyle = P.col(66); x.fill(); P.end(); }, noise: 12});
  put('mri|infarct', {b: 'dwiL', at: [296, 190], src: 'scan', lab: 'The area without blood flow is bright on this diffusion MRI (a real stroke, left middle cerebral artery)'});
  put('mri|hmass', {b: 'gbt', at: [150, 200], src: 'scan', lab: 'A ring-shaped tumor that lights up with contrast (a real glioblastoma, right side)'});
  put('mri|hbleed', {b: 'fl', at: [268, 196], lab: 'Blood (dark) with swelling (bright) around it', shift: [[262, 196, -10, 0, 70, SK]], paint: P => { P.blob(268, 196, 42, 46, 900, {w: .22, a: .85}); P.blob(268, 196, 30, 34, 150, {w: .2, s: 'b'}); P.blob(270, 192, 18, 20, 330, {w: .3, s: 'c'}); }});
  put('mri|sdh', {b: 'fl', at: [324, 200], lab: 'A bright crescent of blood between the skull and the brain', shift: [[300, 205, -22, 0, 90, [212, 210, 156, 176]], [212, 205, -7, 0, 70, SK]], paint: P => { const x = P.x; P.clip(q => q.ellipse(212, 210, 132, 150, 0, 0, TAU)); x.beginPath(); x.ellipse(212, 210, 134, 152, 0, -1.2, 1.1); x.ellipse(200, 212, 122, 142, 0, 1, -1.15, true); x.closePath(); x.fillStyle = P.col(880); x.fill(); P.end(); }});
  put('mri|pit', {b: 'sag', at: [181, 228], side: 1, lab: 'A mass in the pituitary, pushing up toward the crossing of the optic nerves', paint: P => { P.blob(181, 236, 16, 14, 620, {w: .08}); P.blob(182, 221, 13, 11, 640, {w: .08, s: 'b'}); }});
  put('mri|head', {b: 'fl', at: [210, 200], src: 'scan', lab: 'The brain on a fluid-dark (FLAIR) MRI'});
  put('mri|disc', {b: 'lum', at: [240, 200], src: 'scan', lab: 'Dark, worn discs bulge back and pinch the canal'});
  put('mri|cord', {b: 'cS', at: [174, 212], lab: 'The canal is pinched and the cord inside it is bright (swollen)', paint: P => { P.blob(171, 214, 5, 24, 760, {w: .1, rot: .05, a: .8}); }});
  put('mri|fracture', {b: 'lum', at: [212, 122], lab: 'A crushed vertebra, bright with fresh swelling', shift: [[196, 104, 0, 15, 17], [198, 142, 0, -6, 16]], paint: P => { P.poly([[190, 118], [236, 104], [234, 140], [186, 139]], 860, .75); P.line([[190, 126], [210, 122], [234, 120]], 250, 2.4); P.el(239, 122, 5, 13, 560); }, soft: 2});
  put('mri|spine', {b: 'lum', at: [250, 130], src: 'scan', lab: 'The lower spine from the side'});
  put('xray|chest xray|heart xray|neck', {b: 'xch', at: [205, 210], src: 'scan', lab: 'A normal chest film to compare with'});
  put('xray|xair', {b: 'xch', at: [104, 312], lab: 'A dark crescent of free air under the diaphragm', paint: P => { P.poly([[54, 330], [72, 317], [96, 309], [124, 309], [142, 317], [124, 316], [98, 318], [76, 325]], 90); }, soft: 2});
  put('xray|xfluid', {b: 'xch', at: [322, 282], lab: 'White fluid hides the lung base and climbs up the side', paint: P => { P.poly([[352, 214], [342, 246], [322, 262], [296, 270], [282, 272], [286, 300], [300, 334], [356, 334]], 860, .92); P.poly([[353, 196], [349, 222], [340, 250], [352, 262]], 800, .5); }, noise: 1, soft: 11});
  put('xray|xconsol', {b: 'xch', at: [104, 262], lab: 'A white patch in the lower lung: air spaces filled with pus', paint: P => { P.haze(106, 256, 42, 46, 760, 60, .3); P.blob(100, 266, 32, 34, 780, {w: .4, a: .62}); P.blob(116, 246, 20, 20, 760, {w: .4, a: .4, s: 'b'}); }, soft: 6});
  put('xray|abd', {b: 'xab', c: 500, w: 900, at: [205, 200], src: 'scan', lab: 'A plain film of the belly'});
  put('xray|xstone', {b: 'xab', c: 500, w: 900, at: [262, 166], lab: 'A white stone beside the spine, in the path of the ureter', paint: P => { P.blob(262, 166, 6, 5, 990, {w: .2}); }, soft: 1.3});
  put('xray|xbowel', {b: 'xab', c: 500, w: 900, at: [170, 200], lab: 'Wide, air-filled loops of bowel stacked across the belly', paint: P => { for (const [a, b, l, t] of [[186, 128, 78, -.1], [168, 172, 84, .14], [214, 216, 72, -.16]]) { P.blob(a, b, l, 19, 240, {rot: t, w: .12, a: .42}); P.blob(a, b - 2, l * .8, 13, 160, {rot: t, w: .14, a: .3, s: 'i'}); P.blob(a, b, l, 19, 700, {rot: t, w: .12, a: .35, lw: 2}); for (let i = -4; i <= 4; i++) { const X = a + Math.cos(t) * i * l / 5.2, Y = b + Math.sin(t) * i * l / 5.2; P.line([[X, Y - 16], [X + 3, Y], [X, Y + 16]], 660, 1.6, .3); } } }, soft: 2.4});
  put('xray|hip', {b: 'xpe', at: [104, 288], lab: 'A dark break line across the neck of the thigh bone', shift: [[84, 330, -2, -9, 40]], paint: P => { P.line([[90, 272], [97, 283], [94, 293], [106, 305]], 230, 2.2, .85); P.line([[93, 270], [100, 282], [97, 292], [109, 303]], 940, 1.2, .5); }, soft: 1.3});
  put('xray|xspine', {b: 'xls', at: [172, 208], src: 'scan', lab: 'The lower spine from the side'});
  put('xray|xvert', {b: 'xls', at: [172, 204], lab: 'A wedge-shaped, crushed vertebra', shift: [[158, 190, 0, 9, 15]], paint: P => { P.line([[152, 194], [172, 190], [192, 186]], 900, 3, .8); P.line([[154, 200], [172, 197], [190, 194]], 330, 2, .7); }, soft: 1.5});
  put('xray|xhead', {b: 'xsk', at: [230, 150], src: 'scan', lab: 'The skull from the side'});
  // the long bones and joints; brk: the break line, off: how far the far end has slipped
  const brk = (b, at, l, sh, lab) => ({b, at, lab: lab || 'A dark break line with a step in the bone edge', shift: [sh], paint: P => { P.line(l, 150, 2.1, .85); P.line(l.map(([a, c]) => [a + 1.8, c + 1.8]), 900, 1, .45); }, soft: 1.25});
  put('xray|sho', brk('xsh', [316, 214], [[290, 214], [304, 208], [318, 218], [334, 212], [352, 218]], {step: [316, 214, 0, 1, 7, 0, 3]})); put('xray|hum', brk('xhu', [172, 186], [[158, 190], [168, 182], [174, 190], [188, 182]], {step: [172, 186, .4, .92, 7, 1, 3]})); put('xray|elb', brk('xel', [102, 206], [[82, 200], [94, 208], [106, 202], [122, 210]], {step: [102, 206, 0, 1, 4, 0, 3]}));
  put('xray|arm', brk('xfo', [150, 262], [[126, 262], [136, 256], [144, 266], [154, 262]], {step: [140, 260, -.55, .83, -6, -3, 3]}, 'A break near the wrist, with the hand side tilted back')); put('xray|fem', brk('xfe', [206, 216], [[186, 222], [198, 212], [208, 222], [224, 210]], {step: [206, 216, 0, 1, 9, -4, 3]})); put('xray|kne', brk('xkn', [230, 262], [[196, 256], [214, 264], [232, 258], [250, 270], [268, 262]], {step: [230, 262, .1, 1, 3, 3, 3]}, 'A break through the top of the shin bone')); put('xray|tib', brk('xti', [200, 196], [[186, 202], [196, 192], [204, 202], [216, 194]], {step: [200, 196, 0, 1, 6, 0, 3]}));
  put('xray|joint', {b: 'xkn', at: [212, 247], lab: 'The joint space is narrowed and the bone edges are white and spurred', shift: [[208, 272, 0, -6, 30]], paint: P => { P.line([[186, 246], [208, 249], [230, 247]], 990, 4, .8); P.poly([[182, 240], [172, 246], [184, 252]], 820); P.poly([[288, 240], [297, 247], [286, 252]], 800); }, soft: 1.5});

  const CACHE = {}, KIND = {ct: 'CT', mri: 'MRI', xray: 'X-ray'};
  const LIMB = {sho: 'sho', hum: 'hum', elb: 'elb', arm: 'arm', fem: 'fem', kne: 'kne', tib: 'tib'};
  // which entry fits; the region decides between findings that share a name
  function pick(kind, reg, f, part) {
    if (kind === 'ct') { const m = {head: {'': 'head', bleed: 'hbleed', mass: 'hmass'}, chest: {'': 'chest', fluid: 'cfluid'}, heart: {'': 'heart', fluid: 'hfluid'}, neck: {'': 'neck'}, kidney: {'': 'kidney', cyst: 'kidney', small: 'kidney'}, pelvis: {'': 'pelvis'}, gb: {'': 'gb', stone: 'gb', thick: 'gb'}, spine: {}, limb: {}, hip: {}}[reg]; if (reg === 'limb' || reg === 'hip' || reg === 'spine') return null; const k = (m && m[f]) || f || 'abd'; return S['ct|' + k] ? 'ct|' + k : S['ct|' + reg] ? 'ct|' + reg : null; }
    if (kind === 'mri') { const k = reg === 'head' ? ({'': 'head', bleed: 'hbleed', mass: 'hmass'}[f] || f) : reg === 'spine' ? (f || 'spine') : null; return k && S['mri|' + k] ? 'mri|' + k : null; }
    if (kind === 'xray') { const k = reg === 'chest' || reg === 'heart' || reg === 'neck' ? ({air: 'xair', fluid: 'xfluid', consol: 'xconsol'}[f] || 'chest') : f === 'air' ? 'xair' : reg === 'limb' ? (f === 'joint' ? 'joint' : LIMB[part] || 'tib') : reg === 'hip' ? 'hip' : reg === 'spine' ? (f === 'fracture' ? 'xvert' : 'xspine') : reg === 'head' ? 'xhead' : f === 'stone' ? 'xstone' : f === 'bowel' ? 'xbowel' : 'abd'; return S['xray|' + k] ? 'xray|' + k : null; }
    return null;
  }
  RS.walk = (kind, reg, f, part) => { if (!RS.ready) { RS.load(); return null; } const k = pick(kind, reg, f, part); if (!k) return null; if (CACHE[k]) return CACHE[k]; const o = S[k], cv = RS.make(o.b, o); if (!cv) return null;
    const src = o.src || (o.paint ? 'added' : 'scan'); return CACHE[k] = {cv, fx: o.at[0], fy: o.at[1], lab: o.lab, tag: KIND[kind] + (src === 'scan' ? ' · real scan' : ' · real scan, finding added'), real: 1, src, side: o.side}; };
  RS.get = k => { if (!RS.ready) { RS.load(); return null; } const o = S[k]; return o ? CACHE[k] || (CACHE[k] = {cv: RS.make(o.b, o), fx: o.at[0], fy: o.at[1], lab: o.lab, src: o.src}) : null; };
  RS.keys = () => Object.keys(S); RS.spec = S;

  // ------------------------------------------------------------ the case builder's CT and MRI (caseimg.js), 640 x 360
  // Each function puts a slice in the picture and returns where things are, for the numbered marks. z: picture px per slice px.
  const use = o => { if (RS.pin != null) return RS.pin && RS.ready; if (o.__real == null) { o.__real = RS.ready; if (!RS.ready) RS.load(); } return o.__real; };
  function place(c, base, o, z, cy, args) { const cv = RS.make(base, {seed: String(o.seed || base), ...args}); c.save(); c.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high'; c.drawImage(cv, 320 - 210 * z, 182 - cy * z, N * z, N * z); c.restore(); c.__real = o.__plain || (base === 'dwiL' || base === 'dwiR') ? 'scan' : 'added'; return (x, y) => [320 + ((args.mirror ? N - x : x) - 210) * z, 182 + (y - cy) * z]; }
  const staples = (P, x, y) => { P.el(x, y, 2.6, 2, 2500); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI + .3; P.line([[x - Math.cos(a) * 20, y - Math.sin(a) * 20], [x, y], [x + Math.cos(a) * 20, y + Math.sin(a) * 20]], k % 2 ? 500 : -900, 1, .35); } };
  RS.neck = (c, o) => { if (!use(o)) return null; const L = o.side === 'L', d = L ? 1 : -1, cx = 217, k = 30.1, X = q => cx + d * q, sh = (o.shift || 0) * k / 10 * -d, A = {}, pu = (o.push || 0) * 1.4;
    const cca = s => [cx + sh * .5 + s * (68 + (s === d ? pu : 0)), 148], ijv = s => [cx + sh * .4 + s * (92 + (s === d ? pu : 0)), 138];
    const T = place(c, 'neck', o, .84, 214, {c: 110, w: 420, shift: sh ? [[cx, 128, sh, 0, 56]] : null, paint: P => {
      if (o.narrow) P.el(cx + sh + d * 22, 122, 6 + o.narrow, 24, 60);
      for (const s of [-1, 1]) P.blob(cx + sh + s * 39, 128, 16, 29, 165, {rot: s * .14, w: .08});
      const m = o.side ? d : 0; for (const s of [-1, 1]) { const [vx, vy] = ijv(s), [ax, ay] = cca(s); P.blob(vx, vy, 18, s === m && o.ijFlat ? 5 : 14, 175, {w: .06}); P.el(ax, ay, 11, 11, s === m && o.icaOff ? 45 : 330); if (s === m && o.icaOff) P.ring(ax, ay, 11, 11, 105, 2); if (s === m && o.patch) P.ring(ax, ay, 12, 12, 520, 2); }
      if (o.hema) { const r = o.hema * k / 2, hx = X(98), hy = 112; P.blob(hx, hy, r * 1.05, r * .82, 58, {w: .16}); P.blob(hx + 5, hy - 4, r * .55, r * .4, 74, {w: .3, s: 'b'}); P.haze(hx, hy, r * 1.25, r, 40, 22, .3); if (o.active) P.blob(hx - 8, hy + 9, 9, 6, 380, {w: .45, s: 'c'}); }
      if (o.coll) { P.haze(X(104), 96, 46, 30, 30, 30, .4); P.blob(X(104), 98, 33, 20, 110, {w: .14}); P.blob(X(104), 98, 28, 15, 14, {w: .14}); if (o.gas) for (const g of [[-8, -5, 4.5], [8, 3, 3.6], [0, 6, 2.6]]) P.el(X(104) + g[0], 98 + g[1], g[2], g[2], -1000); }
      if (o.staples) staples(P, X(128), 76); }});
    A.R = T(...cca(-1)); A.L = T(...cca(1)); if (o.hema) A.h = T(X(98), 112); if (o.coll) A.c = T(X(104), 98); return A; };

  RS.abd = (c, o) => { if (!use(o)) return null; const A = {}, up = !!o.upper, art = o.contrast, base = up ? 'liv' : 'kid', z = up ? 1.12 : 1.16, cy = up ? 205 : 206, k = (up ? 12 : 10.3), ao = up ? [222, 215] : [216, 213], ivc = up ? [172, 212] : [188, 214], r = o.sac ? o.sac * k / 2 : 0, sac = [ao[0] + 2, ao[1] - Math.max(0, r - 13)];
    const KR = [132, 232], KL = o.rph ? [274, 206] : [283, 228], cr = [108, 168], cl = [330, 182], sma = up ? [222, 190] : [207, 185], smv = up ? [204, 188] : [195, 186];
    const sh = []; if (r > 14) sh.push([sac[0], sac[1] - r, 0, -r * .62, r * 1.5], [sac[0] - r, sac[1], -r * .3, 0, r], [sac[0] + r, sac[1], r * .3, 0, r]); if (o.rph) sh.push([286, 232, -14, -30, 52]);
    const T = place(c, base, o, z, cy, {c: 60, w: 430, shift: sh.length ? sh : null, paint: P => {
      if (!art && !up) { P.el(...ao, 10, 10, 42); P.el(...ivc, 12, 10, 40); for (const q of [KR, KL]) P.blob(q[0], q[1], 27, 36, 36, {w: .08}); }
      if (o.ivcFlat) { P.el(...ivc, 14, 12, -90); P.el(...ivc, 13, 4, 130); } if (o.ivcClot) { P.el(...ivc, 14, 12, 150); P.el(...ivc, 11, 9, 42); }
      if (o.infarct) { const q = o.infarct === 'L' ? KL : KR, s = o.infarct === 'L' ? 1 : -1; P.poly([[q[0] + s * 4, q[1]], [q[0] + s * 19, q[1] - 22], [q[0] + s * 25, q[1] - 8], [q[0] + s * 24, q[1] + 8]], 42); }
      if (o.colon) { P.haze(cl[0], cl[1], 32, 32, 0, 40, .4); P.blob(cl[0], cl[1], 19, 21, 95, {w: .12}); P.blob(cl[0], cl[1], 11, 13, 32, {w: .12}); P.el(cl[0], cl[1] - 2, 5, 6, -900); }
      if (o.ileus) { for (const [a, b, q, h] of [[146, 142, 26, 19], [204, 138, 30, 20], [262, 142, 28, 20], [300, 176, 20, 20]]) { if (r && Math.hypot(a - sac[0], b - sac[1]) < r + 20) continue; P.el(a, b, q, h, 90); P.clip(x => x.ellipse(a, b, q - 3, h - 3, 0, 0, TAU)); P.x.fillStyle = P.col(16); P.x.fillRect(a - 40, b - 40, 80, 80); P.x.fillStyle = P.col(-1000); P.x.fillRect(a - 40, b - 40, 80, 38); P.end(); } }
      if (o.rph) { P.haze(286, 240, 54, 44, 45, 50, .34); P.blob(290, 240, 40, 35, 52, {w: .2, rot: .5}); P.blob(276, 234, 23, 17, 72, {w: .3, s: 'b'}); if (o.active) P.blob(250, 226, 12, 6, 380, {w: .45, s: 'c'}); }
      const [ax, ay] = ao;
      if (o.sac) { const [sx, sy] = sac; P.el(sx, sy, r, r * .94, 46); P.ring(sx, sy, r, r * .94, 100, 1.6); const q = P.rnd; for (let i = 0; i < 8; i++) { const a = q() * TAU; P.el(sx + Math.cos(a) * r, sy + Math.sin(a) * r * .94, 3 + q() * 4, 1.6, 700, a + 1.57); }
        if (o.graft === 'evar') { for (const s of [-1, 1]) { P.el(sx + s * 9, sy + 2, 8, 8, 360); P.ring(sx + s * 9, sy + 2, 8, 8, 1400, 1.5); } if (o.leak === 2) P.blob(sx + 6, sy + r * .62, r * .3, r * .15, 230, {w: .3}); if (o.leak === 1) P.blob(sx - r * .5, sy - r * .2, r * .22, r * .5, 330, {w: .3, rot: .3}); }
        else if (o.graft === 'open') { P.el(sx, sy + 2, 10, 10, 330); P.ring(sx, sy + 2, 10, 10, 600, 1.5); } else { const lr = Math.max(9, r * (o.clotFrac == null ? .62 : 1 - o.clotFrac)); P.el(sx + r * .12, sy - r * .1, lr, lr * .95, art ? 320 : 42); } }
      else if (o.flap) { P.el(ax, ay, 14, 14, 330); P.el(ax + 4, ay + 3, 9, 10, 190); P.line([[ax - 6, ay - 13], [ax - 1, ay], [ax - 5, ay + 13]], 40, 2); }
      else if (o.graft === 'open') { P.el(ax, ay, 16, 15, 40); P.ring(ax, ay, 16, 15, 120, 1.6); P.el(ax, ay, 9, 9, 330); }
      else if (o.aoOff || o.aoR || o.calc) { const q = o.aoR || 10.5; P.el(ax, ay, q, q, o.aoOff ? 44 : art ? 320 : 42); if (o.aoOff) P.ring(ax, ay, q, q, 105, 1.6); if (o.calc) { P.el(ax - q, ay, 1.8, 5, 800); P.el(ax + 4, ay + q, 5, 1.8, 800); } }
      else if (art) P.el(ax, ay, 9.5, 9.5, 290);
      if (o.sma) { P.el(...sma, 6, 6, o.sma === 'off' ? 42 : 300); if (o.sma === 'off') P.ring(...sma, 6, 6, 100, 1.4); if (o.sma === 'part') P.el(sma[0] - 1, sma[1], 3.6, 4, 42); P.el(...smv, 8, 7.5, o.smv === 'off' ? 42 : 165); if (o.smv === 'off') P.ring(...smv, 8, 7.5, 130, 1.6); }
      if (o.pv) P.line([[206, 190], [186, 178], [164, 170], [140, 172]], o.pv === 'off' ? 48 : 210, 12);
      if (o.gasWall) { const q = P.rnd; for (let i = 0; i < 30; i++) { const a = Math.PI + Math.PI * q(); P.el(204 + Math.cos(a) * 31, 142 + Math.sin(a) * 21, 1.7, 1.5, -900); } }
      if (o.free) { const v = o.free === 'blood' ? 50 : 10; if (up) { P.line([[58, 250], [43, 210], [46, 168], [70, 130]], v, 13); P.line([[374, 196], [380, 232], [360, 276]], v, 13); } else { P.line([[84, 236], [72, 206], [76, 176], [92, 152]], v, 15); P.line([[352, 232], [356, 204], [346, 172]], v, 15); } }
      if (o.defect) { P.poly([[190, 78], [232, 78], [226, 108], [196, 108]], -95); P.blob(211, 90, 21, 13, 60, {w: .1}); P.blob(211, 90, 14, 7, -950, {w: .1}); }
      if (o.staples) staples(P, 211, up ? 70 : 66); }});
    A.kR = T(...KR); A.kL = T(...KL); A.cR = T(...cr); A.cL = T(...cl); A.ao = T(...ao); A.ivc = T(...ivc); if (o.rph) A.rph = T(294, 244); if (o.sac) { A.sac = [...T(...sac), r * z]; A.lum = T(sac[0] + r * .12, sac[1] - r * .1); if (o.graft) A.g = T(sac[0], sac[1] + 2); if (o.leak) A.leak = o.leak === 2 ? T(sac[0] + 6, sac[1] + r * .62) : T(sac[0] - r * .5, sac[1] - r * .2); } else if (o.graft) A.g = T(...ao);
    if (o.sma) { A.sma = T(...sma); A.smv = T(...smv); } if (o.pv) A.pv = T(170, 172); if (o.gasWall) A.gw = T(182, 126); if (o.free) A.free = up ? T(46, 190) : T(74, 200); if (o.defect) A.def = T(211, 90); return A; };

  RS.chest = (c, o) => { if (!use(o)) return null; const A = {}, k = 11, z = 1.14, asc = [200, 180], dta = [227, 253], ar = (o.ascCm || 3.3) * k / 2, dr = (o.dtaCm || 2.4) * k / 2, big = o.pe === 'big' || o.pe === 'saddle';
    const T = place(c, 'pa', o, z, 206, {c: 140, w: 620, noise: 12, shift: ar > 20 ? [[asc[0] - ar * .6, asc[1] - ar * .6, -(ar - 18) * .7, -(ar - 18) * .7, ar * 1.6]] : null, paint: P => {
      if (o.pcard) { P.line([[176, 206], [172, 176], [190, 150], [222, 134], [252, 138], [266, 160]], o.pcard === 'blood' ? 52 : 12, 13); }
      if (o.ascCm > 3.6 || o.flapAsc) { P.el(...asc, ar + 1.5, ar + 1.5, 60); P.el(...asc, ar, ar, 330); } if (o.dtaCm > 2.7 || o.flapDta || o.clotDta) { P.el(...dta, dr + 1.5, dr + 1.5, 60); P.el(...dta, dr, dr, 330); }
      if (o.flapAsc) { P.el(asc[0] + ar * .28, asc[1] + ar * .16, ar * .66, ar * .72, 200); P.line([[asc[0] - ar * .15, asc[1] - ar * .95], [asc[0] - ar * .42, asc[1]], [asc[0] - ar * .05, asc[1] + ar * .96]], 40, 2.4); }
      if (o.flapDta) { P.el(dta[0] + dr * .28, dta[1] + dr * .12, dr * .64, dr * .74, 200); P.line([[dta[0] - dr * .1, dta[1] - dr * .95], [dta[0] - dr * .42, dta[1]], [dta[0] - dr * .05, dta[1] + dr * .96]], 40, 2); }
      if (o.clotDta) P.el(dta[0] + dr * .25, dta[1] + dr * .1, dr * .72, dr * .78, 45);
      if (o.pe) { P.line([[238, 218], [250, 222], [259, 226]], 45, 6); P.line([[250, 240], [255, 250]], 45, 6); if (big || o.pe === 'R' || o.pe === 'yes') P.line([[156, 214], [172, 214], [186, 219], [202, 219]], 45, big ? 9 : 5); if (big) P.line([[202, 219], [218, 206], [232, 196], [240, 184]], 45, 8); }
      if (o.hemoL) { P.poly([[250, 300], [262, 284], [290, 268], [324, 232], [334, 252], [320, 282], [292, 299]], 54); P.haze(292, 276, 34, 18, 70, 18, .3); } }});
    A.asc = T(...asc); A.dta = T(...dta); A.pc = T(262, 152); A.pa = T(235, 180); A.lpa = T(250, 222); A.rpa = T(172, 215); A.svc = T(186, 200); if (o.hemoL) A.hemo = T(304, 274); return A; };

  // the slice shows a right groin; a left one is its mirror picture
  RS.thigh = (c, o) => { if (!use(o)) return null; const A = {}, a = [266, 141], v = [296, 150], z = .86, k = 19.4;
    const T = place(c, 'leg', o, z, 210, {c: 90, w: 480, mirror: o.side === 'L', noise: 12, paint: P => {
      P.el(...v, 17, 14, o.vClot ? 150 : 185); if (o.vClot) P.el(...v, 13.5, 11, 45);
      if (o.graft) { P.el(...a, 13, 13, o.aOff ? 45 : 360); P.ring(...a, 13, 13, 700, 2); } else if (o.aOff) { P.el(...a, 11, 11, 45); P.ring(...a, 11, 11, 110, 1.8); }
      if (o.calc) { P.el(a[0] - 10, a[1], 2, 6, 900); P.el(a[0] + 3, a[1] + 10, 6, 2, 900); }
      if (o.vClot && o.swell) P.haze(200, 90, 150, 50, 10, 70, .25);
      const hy = 104; if (o.hema) { const r = o.hema * k / 2; P.blob(252, hy - r * .15, r * 1.2, r * .8, 55, {w: .16}); P.blob(246, hy - r * .2, r * .55, r * .35, 74, {w: .3, s: 'b'}); P.haze(252, hy, r * 1.5, r, 40, 26, .3); if (o.active) P.blob(262, 122, 11, 7, 400, {w: .45, s: 'c'}); }
      if (o.psa) { const r = o.psa * k / 2; P.el(260, 98, r, r * .9, 55); P.ring(260, 98, r, r * .9, 95, 1.6); P.el(262, 99, r * .66, r * .6, 340); P.line([[264, 98 + r * .5], [266, 124], [266, 132]], 340, 4); }
      if (o.coll) { const ly = o.coll === 'lymph'; if (!ly) P.haze(254, 96, 62, 34, 25, 40, .4); if (!ly) P.blob(254, 98, 42, 25, 115, {w: .16}); P.blob(254, 98, ly ? 40 : 36, ly ? 23 : 19, ly ? 6 : 16, {w: .16}); if (o.gas) for (const g of [[-12, -7, 5], [9, -3, 4], [0, 7, 3], [19, 6, 2.4]]) P.el(254 + g[0], 98 + g[1], g[2], g[2], -1000);
        if (o.deep) { P.haze(262, 136, 60, 44, 25, 40, .35); P.blob(...a, 29, 26, 100, {w: .18}); P.blob(...a, 25, 22, 18, {w: .18}); P.el(...a, 12, 12, o.aOff ? 45 : 360); P.ring(...a, 12, 12, 700, 2); P.el(a[0] + 18, a[1] - 13, 4, 4, -1000); P.el(a[0] - 18, a[1] + 9, 3, 3, -1000); } }
      if (o.staples) staples(P, 250, 60); }});
    A.fem = T(236, 214); A.a = T(...a); A.v = T(...v); if (o.hema) { A.h = T(252, 104 - o.hema * k * .075); if (o.active) A.x = T(262, 122); } if (o.psa) A.psa = T(260, 98); if (o.coll) A.c = T(254, 98); return A; };

  RS.head = (c, o) => { if (!use(o)) return null; const A = {}; o.__plain = !(o.mca || o.dots || o.ich || o.edema); const L = o.side === 'L', mri = o.mode === 'dwi', z = .86, X = q => L ? q : 416 - q, d = L ? 1 : -1;
    if (mri) { if (o.mca) { const T = place(c, L ? 'dwiL' : 'dwiR', o, z, 208, {}); A.inf = T(L ? 296 : 132, 186); } else { const T = place(c, 'dwi', o, z, 208, {paint: P => { const r = rng(o.seed + 'dots'); if (o.dots) for (let i = 0; i < 10; i++) P.blob(210 + d * (30 + r() * 78), 200 + (r() - .5) * 200, 3 + r() * 6, 3 + r() * 5, 980, {w: .35}); }}); A.inf = T(210 + d * 70, 170); } return A; }
    const sh = (o.shift || 0) * 2.01 * -d; const T = place(c, 'hv', o, z, 203, {noise: 12, soft: o.ich ? 1.8 : 4, shift: sh || o.efface ? [[208 + d * 30, 200, sh || -d * 5, 0, 90, SK]] : null, paint: P => { inSkull(P);
      if (o.mca) { const f = o.mca; P.blob(X(286), 194, 34 + 30 * f, 92 * f + 16, 21, {w: .22, a: .85}); }
      if (o.dots) { const r = rng(o.seed + 'dots'); for (let i = 0; i < 9; i++) P.blob(208 + d * (32 + r() * 76), 200 + (r() - .5) * 210, 4 + r() * 5, 4 + r() * 4, 18, {w: .3}); }
      if (o.ich) { const r = o.ich * 10; P.blob(X(268), 194, r + 11, r * .9 + 11, 20, {w: .2, a: .85}); P.blob(X(268), 194, r, r * .9, 66, {w: .2, s: 'b'}); }
      if (o.edema) P.blob(X(282), 236, 44, 58, 23, {w: .35, a: .8}); P.end(); }});
    if (o.mca) A.inf = T(X(290), 194); if (o.dots) A.inf = T(208 + d * 74, 168); if (o.ich) A.ich = T(X(268), 194); if (o.edema) A.ed = T(X(282), 236); return A; };
})();
