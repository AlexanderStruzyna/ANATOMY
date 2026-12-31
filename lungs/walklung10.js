// Step by step: pictures of their own for four treatments and one cause that used to borrow another picture.
//   neb10  nebulized epinephrine on a swollen larynx     asp10  needle aspiration of a simple pneumothorax
//   alk10  bicarbonate traps salicylate in the urine     tif10  tracheostomy tube worn into the innominate artery
// Loaded after walklung9.js; adds to window.LUNG7. own = {'case:treatment': [scene, parameters]} wins over the shared table.
(function () {
  'use strict';
  const L = window.LUNG7; if (!L) return;
  const TAU = Math.PI * 2, RED = '#d0262e', OK = '#7fe8a0', BAD = '#ff8a7a', YEL = '#ffd34a', PALE = '#cfe0ec', lerp = (a, b, u) => a + (b - a) * u;
  const line = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
  const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
  const rad = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const curve = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10; o.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t))); } } o.push(P[P.length - 1]); return o; };
  const panel = (c, x, y, w, h) => { c.fillStyle = 'rgba(5,10,14,.86)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(120,150,170,.35)'; c.lineWidth = 1; c.strokeRect(x, y, w, h); };

  const anims = K => {
    const {lbl} = K, A = {};

    // the larynx seen from above: the swollen lining below the cords shrinks as the mist lands
    A.neb10 = (G, p) => {
      G.bg('#1a1214', '#060405'); const c = G.ctx, f = G.k(2, 7.5), cx = 310, cy = 340, sw = 1 - .72 * f;
      c.fillStyle = rad(c, cx, cy, 290, '#d07a78', '#4a1a20'); c.beginPath(); c.ellipse(cx, cy, 285, 235, 0, 0, TAU); c.fill();
      poly(c, curve([[cx - 150, cy - 128], [cx - 70, cy - 205], [cx + 70, cy - 205], [cx + 150, cy - 128], [cx, cy - 158], [cx - 150, cy - 128]]), '#eeb0a4');
      c.fillStyle = '#8a3a40'; c.beginPath(); c.ellipse(cx, cy + 20, 150, 158, 0, 0, TAU); c.fill(); c.fillStyle = '#12080a'; c.beginPath(); c.ellipse(cx, cy + 20, 92, 138, 0, 0, TAU); c.fill();
      // swollen ring below the cords, then the cords
      const op = lerp(16, 66, f); c.fillStyle = rad(c, cx, cy + 20, 130, G.mix('#e88a88', '#ff6a6a', sw), '#9a343a'); c.beginPath(); c.ellipse(cx, cy + 25, 90, 134, 0, 0, TAU); c.ellipse(cx, cy + 25, op, op * 1.75, 0, 0, TAU, true); c.fill('evenodd');
      for (const s of [-1, 1]) { const P = curve([[cx + s * 8, cy - 118], [cx + s * 46, cy - 20], [cx + s * 78, cy + 104]]); line(c, P, '#d8c8b8', 20); line(c, P, '#fdf4ea', 11); c.fillStyle = '#e89a94'; c.beginPath(); c.ellipse(cx + s * 72, cy + 142, 32, 26, 0, 0, TAU); c.fill(); }
      G.flow(26, 4, (u, i) => { const a = (i * 2.4) % TAU, r = lerp(270, 70, u); return [cx + Math.cos(a) * r * 1.05, cy + 20 + Math.sin(a) * r * .9]; }, .2, (x, y) => G.dot(x, y, 5, '#aef0ff', 6)); G.flow(Math.round(4 + 14 * f), 6, (u, i) => [cx + Math.sin(i * 2.1) * op * .6 * (1 - u), cy + 25 + Math.cos(i * 1.7) * op * (1 - u)], .5, (x, y) => G.dot(x, y, 4, '#e8f8ff', 3));
      lbl(G, cx - 40, cy - 20, 'Vocal cord', 110, 130, G.k(.3, 1.2)); lbl(G, cx + op + 14, cy + 60, f > .55 ? 'Swelling below the cords goes down' : 'Swollen lining below the cords', 420, 565, G.k(.8, 1.8)); lbl(G, cx + 170, cy - 60, 'Epinephrine mist lands here', 480, 108, G.k(1.4, 2.4));
      // close-up: the vessel tightens and stops leaking
      panel(c, 632, 84, 350, 225); G.text(807, 106, 'Vessel in the lining', {fs: 15, w: 700}); const r = lerp(52, 27, f); c.fillStyle = '#c8545c'; c.beginPath(); c.arc(735, 205, r + 17 + 8 * f, 0, TAU); c.fill(); c.fillStyle = '#3a0a10'; c.beginPath(); c.arc(735, 205, r, 0, TAU); c.fill(); G.swarm(Math.round(r / 7), 3, 735 - r * .5, 205 - r * .5, r, r, (x, y, i) => G.rbc(x, y, 10, i, RED), 4); G.flow(Math.round(16 * (1 - f)), 9, (u, i) => { const a = i * 1.9, q = r + 10 + u * 48; return [735 + Math.cos(a) * q, 205 + Math.sin(a) * q * .85]; }, .3, (x, y) => G.dot(x, y, 5, '#8fd4ff', 4));
      G.text(895, 175, f > .5 ? 'Squeezed' : 'Wide', {fs: 17, w: 700, col: f > .5 ? OK : BAD}); G.text(895, 203, f > .5 ? 'leak stops' : 'and leaking', {fs: 15, col: f > .5 ? OK : BAD}); G.text(895, 250, 'Alpha-1 effect', {fs: 13, col: PALE});
      G.readout(632, 324, 350, [[f > .55 ? 'Stridor gets quieter' : 'Stridor: a high noise on breathing in', f > .55 ? OK : BAD], ['Twice as wide: far less work to breathe', PALE], ['Wears off in 1 to 2 hours: keep watching', YEL]], 14); G.title(p.title);
    };

    // right side of the chest from the front: air pulled out by hand through a small cannula, three-way tap and syringe
    A.asp10 = (G, p) => {
      G.bg('#121820', '#05070a'); const c = G.ctx, ins = G.k(.4, 1.6), f = G.k(2.2, 8), cyc = ins < 1 ? 0 : (G.t * .55) % 1, pull = cyc < .6 ? cyc / .6 : 1 - (cyc - .6) / .4, out = cyc >= .6;
      const W = curve([[640, 95], [500, 88], [350, 125], [255, 240], [222, 400], [232, 560], [640, 575]]); poly(c, W.map(q => [q[0] - (640 - q[0]) * .12, q[1]]), '#8a5a4a'); poly(c, W, '#0d1a24');
      for (let i = 0; i < 6; i++) { const y = 165 + i * 72, x = [330, 262, 236, 224, 224, 228][i]; line(c, curve([[x - 28, y], [430, y + 6], [640, y - 26]]), 'rgba(232,220,190,.22)', 15); c.fillStyle = '#eadfc2'; c.beginPath(); c.ellipse(x - 18, y, 15, 12, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 6; i++) { const y = 200 + i * 66, x = [286, 234, 212, 204, 206, 210][i]; G.muscut(x - 8, y, 13, 24, 0, {col: '#b04440', seed: i}); } const k = lerp(.52, .97, f), px = q => [640 - (640 - q[0]) * k, 340 + (q[1] - 340) * lerp(.62, .97, f)]; const lung = W.map(px); poly(c, lung, rad(c, 470, 320, 330, '#eab0b0', '#8a4a56')); c.save(); poly(c, lung, 'rgba(0,0,0,0)'); c.clip(); c.globalAlpha *= .8; G.lungfield(210, 80, 440, 505, {sz: 13}); c.restore(); line(c, lung, '#ffd8d0', 5); { const br = [[[640, 300], [560, 320], [470, 380], [420, 460]], [[575, 315], [500, 270], [450, 220]], [[520, 350], [440, 340], [380, 350]]].map(q => q.map(v => [640 - (640 - v[0]) * k / .97, v[1]])); for (const [o, i] of [['#e8b8a8', '#1b2d3a']]) { br.forEach((q, j) => line(c, curve(q), o, 19 - j * 4)); br.forEach((q, j) => line(c, curve(q), i, 9 - j * 2)); } }
      G.swarm(Math.round(24 * (1 - f)), 5, 262, 160, 120, 360, (x, y) => G.dot(x, y, 6, '#bfe8ff', 5), 9);
      // cannula in the safe triangle, tubing, tap, syringe
      const tip = [lerp(150, 272 - 44 * f, ins), 418], tap = [118, 418]; line(c, [tap, tip], '#cfe6f0', 9); line(c, [tap, tip], '#7ab8d8', 4); c.fillStyle = '#3a8ac0'; c.fillRect(tap[0] - 16, tap[1] - 13, 32, 26); line(c, [[118, 405], [118, 372]], out ? '#7fe8a0' : '#ff8a7a', 9); c.save(); c.translate(100, 418); c.fillStyle = 'rgba(210,232,245,.35)'; c.fillRect(-88, -20, 84, 40); c.strokeStyle = '#d8e8f0'; c.lineWidth = 3; c.strokeRect(-88, -20, 84, 40); c.fillStyle = '#34424c'; c.fillRect(-12 - 66 * pull, -18, 9, 36); c.restore();
      if (ins === 1 && f < 1) { if (!out) G.flow(8, 8, u => [lerp(300, 60, u), 418], .9, (x, y) => G.dot(x, y, 5, '#bfe8ff', 5)); else G.flow(6, 9, u => [118 + Math.sin(u * 9) * 8, 372 - u * 90], .9, (x, y) => G.dot(x, y, 5, '#bfe8ff', 5)); }
      lbl(G, 330, 200, f > .7 ? 'Lung back against the wall' : 'Air around the lung', 120, 130, G.k(.3, 1.2)); lbl(G, 118, 418, out ? 'Tap turned: the air is pushed out' : 'Tap open to the chest: draw air', 190, 540, G.k(1.4, 2.4)); lbl(G, 520, 350, 'Right lung', 540, 520, G.k(.3, 1.2));
      const ml = Math.round(1400 * f / 50) * 50; panel(c, 672, 84, 310, 210); G.text(827, 108, 'Air removed', {fs: 15, w: 700}); G.text(827, 154, ml.toLocaleString('en-US') + ' mL', {fs: 34, w: 800, col: ml < 2500 ? OK : BAD}); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(700, 192, 254, 18); c.fillStyle = OK; c.fillRect(700, 192, 254 * ml / 2500, 18); line(c, [[954, 186], [954, 216]], BAD, 4); G.text(827, 240, 'Stop at 2,500 mL: more means', {fs: 14, col: YEL}); G.text(827, 262, 'the leak is still open', {fs: 14, col: YEL});
      G.readout(672, 308, 310, [['4th or 5th space at the side (shown),', PALE], ['or 2nd space at the front', PALE], ['Then a chest film: is the lung up?', YEL], ['If not: small drain or valve device', PALE]], 14); G.title(p.title);
    };

    // brain, blood, urine: only the uncharged form crosses; alkali turns it into the charged form
    A.alk10 = (G, p) => {
      G.bg('#14181e', '#050709'); const c = G.ctx, f = G.k(1.4, 7.5), X = [20, 344, 668], w = 314, nm = ['Brain', 'Blood', 'Urine'], pH = [lerp(6.95, 7.1, f), lerp(7.3, 7.5, f), lerp(5.5, 7.8, f)], n = [lerp(20, 4, f), lerp(24, 13, f), lerp(5, 30, f)], col = ['#4a3444', '#4a141c', '#5a4a1c'];
      X.forEach((x, i) => { c.fillStyle = col[i]; c.fillRect(x, 84, w, 370); G.text(x + w / 2, 108, nm[i], {fs: 20, w: 800}); });
      for (let j = 0; j < 6; j++) { const x = 70 + (j % 3) * 105, y = 200 + (j > 2 ? 150 : 0); G.cell(x, y, 40, 30, {fill: G.mix('#c88a9a', '#d8a0b0', f), edge: '#6a3a50', seed: j}); }
      G.flow(10, 3, u => [370 + u * 262, 270 + Math.sin(u * 8) * 110], .12, (x, y, i) => G.rbc(x, y, 15, i, RED));
      for (const x of [339, 663]) { c.fillStyle = '#e8b8a8'; c.fillRect(x - 6, 84, 17, 370); c.fillStyle = '#6a3a4a'; for (let y = 116; y < 450; y += 64) { c.beginPath(); c.ellipse(x + 2, y, 5, 15, 0, 0, TAU); c.fill(); } }
      X.forEach((x, i) => { const tot = Math.round(n[i]), ch = i === 0 ? .55 : i === 1 ? lerp(.7, .95, f) : lerp(.25, .97, f); G.swarm(tot, 11 + i * 7, x + 34, 140, w - 68, 255, (q, y, j) => { const on = (j * .618) % 1 < ch; G.dot(q, y, 11, on ? '#5fd0ff' : '#ffb04a', 4); if (on) G.text(q, y, '−', {fs: 17, w: 800, col: '#042030', raw: 1}); }, 8); });
      G.flow(Math.round(5 + 6 * f), 5, u => [lerp(300, 385, u), 190 + Math.sin(u * 4) * 8], .35, (x, y) => G.dot(x, y, 9, '#ffb04a', 6)); G.flow(Math.round(3 + 9 * f), 6, u => [lerp(624, 712, u), 330 + Math.sin(u * 4) * 8], .35, (x, y) => G.dot(x, y, 9, '#ffb04a', 6)); if (f < .5) G.flow(6, 7, u => [lerp(712, 624, u), 400], .35, (x, y) => G.dot(x, y, 9, '#ffb04a', 6));
      const cap = [[f > .5 ? 'Drug leaves' : 'Drug slips in', f > .5 ? OK : BAD], [`pH ${pH[1].toFixed(2)}`, f > .8 ? OK : YEL], [`pH ${pH[2].toFixed(1)}: ` + (f > .6 ? 'trapped' : 'drifts back'), f > .6 ? OK : BAD]]; X.forEach((x, i) => { c.fillStyle = 'rgba(5,10,14,.8)'; c.fillRect(x, 412, w, 42); G.text(x + w / 2, 433, cap[i][0], {fs: 16, w: 700, col: cap[i][1]}); });
      G.dot(38, 484, 10, '#ffb04a', 4); G.text(60, 484, 'No charge: crosses', {fs: 14, al: 'left'}); G.dot(530, 484, 10, '#5fd0ff', 4); G.text(552, 484, 'Charged: cannot cross', {fs: 14, al: 'left'}); G.text(500, 526, 'Goals: blood pH 7.45 to 7.55, urine pH 7.5 to 8', {fs: 14, col: PALE}); G.text(500, 566, 'Keep potassium normal: when it is low, the urine stays acid', {fs: 14, col: YEL}); G.title(p.title);
    };

    // neck and upper chest cut down the middle, front on the left. p.k: '' (cause) | press (cuff blown up) | oral (tube from above, finger on the artery)
    A.tif10 = (G, p) => {
      G.bg('#17141a', '#060507'); const c = G.ctx, k = p.k || '', f = G.k(1, 6), run = G.turn('hr', (k && f > .6 ? 112 : 132) / 60) % 1, sys = run < .35 ? Math.sin(run / .35 * Math.PI) : 0;
      G.tissue(20, 78, 640, 505, '#a8645a', 5, 130, .5); poly(c, curve([[20, 78], [120, 78], [112, 180], [92, 290], [70, 400], [58, 583], [20, 583]]), '#17141a'); line(c, curve([[120, 78], [112, 180], [92, 290], [70, 400], [58, 583]]), '#e8b898', 12);
      // breastbone, spine, esophagus, trachea with rings
      c.fillStyle = rad(c, 110, 470, 120, '#f4ead2', '#b0a084'); c.beginPath(); c.roundRect ? c.roundRect(86, 372, 44, 220, 16) : c.rect(86, 372, 44, 220); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = '#d8ccae'; c.beginPath(); c.roundRect ? c.roundRect(560, 90 + i * 84, 90, 68, 12) : c.rect(560, 90 + i * 84, 90, 68); c.fill(); }
      c.fillStyle = '#b86a6a'; c.fillRect(486, 78, 40, 505); c.fillStyle = '#5a2a30'; c.fillRect(502, 78, 8, 505); const TL = 300, TR = 440; c.fillStyle = '#e0a49c'; c.fillRect(TL - 18, 78, TR - TL + 36, 505); c.fillStyle = '#1c2a34'; c.fillRect(TL, 78, TR - TL, 505); for (let y = 100; y < 580; y += 38) { c.fillStyle = '#cfe0e4'; c.beginPath(); c.ellipse(TL - 9, y, 8, 13, 0, 0, TAU); c.fill(); }
      // innominate artery in cross-section, between breastbone and trachea
      const ax = 214, ay = 430, ar = 52 * (1 + .05 * sys), hole = k ? 1 : f, tubeOut = k === 'oral' ? G.k(3, 4.2) : 0, stop = k ? G.k(2.2, 5) : 0;
      c.fillStyle = '#8a1c24'; c.beginPath(); c.arc(ax, ay, ar + 17, 0, TAU); c.fill(); c.fillStyle = '#e0605a'; c.beginPath(); c.arc(ax, ay, ar + 10, 0, TAU); c.fill(); c.save(); const sq = 1 - .55 * stop; c.fillStyle = '#5a0a12'; c.beginPath(); c.ellipse(ax - (1 - sq) * 18, ay, ar * sq, ar, 0, 0, TAU); c.fill(); G.swarm(Math.round(11 * sq), 3, ax - 30 * sq, ay - 30, 60 * sq, 60, (x, y, i) => G.rbc(x, y, 11, i, RED), 6); c.restore();
      if (hole > .05) { c.fillStyle = '#4a060c'; c.beginPath(); c.ellipse((ax + ar + TL) / 2 + 4, ay, (TL - ax - ar) / 2 + 12, 15 * hole, 0, 0, TAU); c.fill(); }
      const bl = clamp01((k ? 1 : G.k(3.4, 7)) * (1 - .93 * stop));
      if (bl > .04) { const lv = lerp(583, 330, k ? .75 * (1 - .5 * stop) : bl); c.save(); c.beginPath(); c.rect(TL, 78, TR - TL, 505); c.clip(); c.fillStyle = 'rgba(150,12,24,.86)'; c.fillRect(TL, lv + Math.sin(G.t * 3) * 4, TR - TL, 600 - lv); G.swarm(Math.round(26 * bl), 6, TL + 8, lv + 10, TR - TL - 16, 570 - lv, (x, y, i) => G.rbc(x, y, 10, i, RED), 7); c.restore(); G.flow(Math.round(26 * bl), 7, (u, i) => [lerp(ax + 40, TL + 30 + (i % 5) * 20, u), ay - 6 + Math.sin(i) * 14 - 60 * u * (1 - u) + 60 * u * u], .7 + .9 * sys, (x, y, i) => G.rbc(x, y, 9, i, RED)); }
      // tracheostomy tube through the neck; its cuff and tip lean on the front wall
      if (tubeOut < 1) { const dx = -260 * tubeOut, P = curve([[70, 176], [170, 182], [290, 212], [348, 292], [346, 400], [338, 470]]).map(q => [q[0] + dx, q[1]]); c.globalAlpha = 1 - tubeOut; line(c, P, '#8fa4b2', 44); line(c, P, '#eef4f8', 36); line(c, P, '#2a3a46', 20); c.fillStyle = '#6aa7e0'; c.fillRect(66 + dx, 130, 13, 96); const big = k === 'press' ? G.k(1.4, 4) : 0; c.fillStyle = 'rgba(190,226,248,.72)'; c.strokeStyle = '#eaf6ff'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(342 + dx + s * (32 + (s < 0 ? -4 : 12) * big) - 4 * (1 - big), 418, 20 + (s < 0 ? 8 : 16) * big, 36 + 26 * big, 0, 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1; }
      if (k === 'oral') { const d = G.k(.6, 2.6), P = curve([[395, 98], [392, 200], [380, 380], [376, 548]]), Q = P.slice(0, Math.max(2, Math.round(P.length * d))); line(c, Q, '#8fb8cc', 40); line(c, Q, '#e8f6fc', 32); line(c, Q, '#24404e', 18); if (d > .95) { c.fillStyle = 'rgba(190,226,248,.75)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(374 + s * 42, 516, 28, 34, 0, 0, TAU); c.fill(); } } const g = G.k(4.2, 5.4); if (g > .01) { const F = curve([[-60 + 60 * g, 190], [lerp(0, 150, g), 196], [lerp(20, 262, g), 250], [lerp(20, 284, g), 420]]); line(c, F, '#a87860', 50); line(c, F, '#e8b898', 42); } }
      lbl(G, 108, 520, 'Breastbone', 190, 560, G.k(.3, 1.2)); lbl(G, ax - 10, ay - 40, 'Innominate artery', 165, 318, G.k(.3, 1.2)); if (!k) { lbl(G, 338, 452, 'Low tube: tip and cuff rub the front wall', 480, 130, G.k(.8, 1.8)); lbl(G, TL - 14, ay, 'Hole from the airway into the artery', 470, 556, G.k(2.6, 3.6)); } else lbl(G, k === 'press' ? 306 : 284, k === 'press' ? 418 : 400, k === 'press' ? 'Full cuff presses on the artery' : 'Finger through the stoma presses it forward', 470, 130, G.k(k === 'press' ? 2.4 : 5, k === 'press' ? 3.4 : 6)); if (k === 'oral') lbl(G, 400, 520, 'Cuff below the hole keeps blood out', 470, 556, G.k(2.6, 3.6));
      G.readout(680, 90, 302, k === 'press' ? [['Up to 50 mL of air in the cuff', YEL], ['Slows most bleeds', OK], ['It buys minutes, not a cure', BAD]] : k === 'oral' ? [['1. Oral tube, cuff past the hole', PALE], ['2. Tracheostomy tube out', PALE], ['3. Finger pulls the artery forward', PALE], ['Hold it all the way to the OR', YEL]] : [['Day 3 to week 6 after surgery', PALE], ['Often a small bright bleed first', YEL], [G.k(3.4, 5) > .5 ? 'Then blood fills the airway' : 'Tube moves with every heartbeat', BAD]], 14);
      panel(c, 680, 300, 302, 150); G.text(696, 322, 'Blood going into the lungs', {fs: 14, w: 700, al: 'left'}); G.wave(696, 424, 270, 78, u => bl * ((q => q < .35 ? Math.sin(q / .35 * Math.PI) : .06)((u * 3 + run) % 1)), '#ff5a5a', 4); G.title(p.title);
    };
    return A;
  };
  const clamp01 = v => Math.max(0, Math.min(1, v)), old = L.anims; L.anims = K => Object.assign(old ? old(K) : {}, anims(K));
  L.m['trach-bleed'] = {k: 'blood', a: 'tif10'};
  L.own = Object.assign(L.own || {}, {'ards:o2goal': ['tx_o2goal', {f0: 80, f1: 66, s0: 97, s1: 95}], 'trach-bleed:cuff': ['tif10', {k: 'press'}], 'trach-bleed:reintubate': ['tif10', {k: 'oral'}]});
})();
