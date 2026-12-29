// Heart close-ups, set 2: heart failure and the body's response, re-entry circuits
// Living electricity for the heart close-ups: a sheet of excitable tissue computed cell by cell (Barkley's model with the Baer and Eiswirth
// recovery curve), so waves split at scars, circle, break up and die out as they do in muscle, instead of following a drawn path.
//   f = new EPField({w, h, nx, inside:(x, y) => bool})   f.excite(x, y, r)   f.block(fn | null)   f.run(seconds of picture time, chaos 0..1)
//   f.at(x, y) how excited a spot is, f.paint(ctx, alpha) draws front (yellow), firing cells (orange) and resting tail (blue).
window.EPField = window.EPField || class {
  constructor(o) { const nx = this.nx = o.nx || 110, dx = this.dx = o.w / nx, ny = this.ny = Math.round(o.h / dx), n = nx * ny; this.w = o.w; this.h = o.h; this.speed = o.speed || 22; this.dd = o.dd || .5;
    this.u = new Float32Array(n); this.v = new Float32Array(n); this.q = new Float32Array(n); this.m = new Uint8Array(n); this.b = new Uint8Array(n);
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) this.m[j * nx + i] = o.inside((i + .5) * dx, (j + .5) * dx) ? 1 : 0;
    this.c = document.createElement('canvas'); this.c.width = nx; this.c.height = ny; this.g = this.c.getContext('2d'); this.im = this.g.createImageData(nx, ny); this.left = 0; this.hit = new Map(); }
  each(f) { for (let j = 0, k = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++, k++) if (this.m[k]) f((i + .5) * this.dx, (j + .5) * this.dx, k); }
  clear() { this.u.fill(0); this.v.fill(0); }
  block(f) { this.b.fill(0); if (f) this.each((x, y, k) => { if (f(x, y)) { this.b[k] = 1; this.u[k] = 0; this.v[k] = 0; } }); }
  excite(x, y, r) { this.each((a, b, k) => { if (!this.b[k] && (a - x) ** 2 + (b - y) ** 2 < r * r) { this.u[k] = 1; if (this.v[k] > .1) this.v[k] = .1; } }); }
  // waves cut off in mid run: their loose ends curl up into many small circles
  shatter() { const k = this.w / (this.nx * .22); this.each((x, y, i) => { const a = Math.sin(x / k + 1.1 + .6 * Math.sin(y / k * .7)), c = Math.sin(y / k * .8 + .4 + .7 * Math.sin(x / k * .6)); this.u[i] = a > .15 ? 1 : 0; this.v[i] = c > 0 ? .5 : 0; }); }
  at(x, y) { const i = Math.round(x / this.dx - .5), j = Math.round(y / this.dx - .5); return this.u[j * this.nx + i] || 0; }
  // true once each time a wave reaches the spot
  arrives(name, x, y) { const a = this.at(x, y) > .5, was = this.hit.get(name); this.hit.set(name, a); return a && was === false; }
  get alive() { let s = 0; for (let k = 0; k < this.u.length; k += 3) if (this.u[k] > .5) s++; return s; }
  run(sec, chaos = 0) { const dt = .03, {nx, ny, u, v, q, m, b} = this, eps = .035 + .042 * chaos, A = .84, B = .07, D = dt / (this.dd * this.dd); this.left += Math.min(.12, Math.max(0, sec)) * this.speed / dt; let N = Math.floor(this.left); this.left -= N;
    while (N-- > 0) { for (let j = 1; j < ny - 1; j++) for (let k = j * nx + 1, e = k + nx - 2; k < e; k++) { if (!m[k] || b[k]) { q[k] = 0; continue; } const c = u[k], f = z => m[z] && !b[z] ? u[z] - c : 0;
          const L = f(k - 1) + f(k + 1) + f(k - nx) + f(k + nx), w = v[k]; q[k] = c + (c > .0005 || L > .0005 ? dt / eps * c * (1 - c) * (c - (w + B) / A) + D * L : 0); v[k] = w + dt * ((c < 1 / 3 ? 0 : c > 1 ? 1 : 1 - 6.75 * c * (c - 1) * (c - 1)) - w); }
      for (let k = 0; k < u.length; k++) u[k] = q[k] < 0 ? 0 : q[k] > 1.05 ? 1.05 : q[k]; } }
  paint(ctx, a = 1, k = 1) { const d = this.im.data, {u, v, m, b} = this; for (let i = 0, p = 0; i < u.length; i++, p += 4) { if (!m[i] || b[i]) { d[p + 3] = 0; continue; } const c = Math.min(1, u[i]), w = Math.min(1, v[i]), f = c * Math.max(0, 1 - w * 2.1), o = c * Math.min(1, w * 2.1), t = (1 - c) * Math.min(1, w * 1.5);
      const s = f + o + t || 1; d[p] = (255 * f + 255 * o + 70 * t) / s; d[p + 1] = (240 * f + 140 * o + 100 * t) / s; d[p + 2] = (150 * f + 50 * o + 235 * t) / s; d[p + 3] = 255 * Math.min(1, f * 1.05 + o * .72 + t * .5) * k; }
    this.g.putImageData(this.im, 0, 0); ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(this.c, 0, 0, this.w, this.h); ctx.restore(); }
};
// Heart muscle under the microscope, cut along its strands: striped branching cells with one nucleus in the middle, steps (intercalated discs)
// between them, capillaries in the gaps. The strands part around a scar of radius R at cx, cy. Drawn once, then kept.
window.MyoSheet = window.MyoSheet || (() => { const kept = new Map(); return (o = {}) => {
  const {cx = 500, cy = 300, R = 0, h: T = 25, seed = 1} = o, key = [cx, cy, R, T, seed].join(); if (kept.has(key)) return kept.get(key);
  const Z = 1.6, c = document.createElement('canvas'); c.width = 1000 * Z; c.height = 600 * Z; const g = c.getContext('2d'); g.scale(Z, Z); let s = seed * 7919; const rnd = () => (s = (s * 16807) % 2147483647, s / 2147483647), TAU = Math.PI * 2;
  g.fillStyle = '#571c26'; g.fillRect(0, 0, 1000, 600);
  const yAt = (x, psi) => { const X = x - cx, up = psi < 0, p = Math.abs(psi); let lo = R * R > X * X ? Math.sqrt(R * R - X * X) : 0, hi = p + R + 4; for (let i = 0; i < 18; i++) { const y = (lo + hi) / 2; if (y * (1 - R * R / (X * X + y * y || 1)) < p) lo = y; else hi = y; } return cy + (up ? -lo : lo) + Math.sin(x / 95 + psi * .021) * 5 * (R ? .4 : 1); };
  const N = Math.ceil(700 / T), col = ['#b9565e', '#b04c55', '#c0626a', '#aa4750'];
  for (let n = -N; n <= N; n++) { const a = n * T + 1.6, b = (n + 1) * T - 1.6; if (yAt(0, b) < -30 || yAt(0, a) > 630) continue; const P = [], Q = []; for (let x = -12; x <= 1012; x += 7) { P.push([x, yAt(x, a)]); Q.push([x, yAt(x, b)]); }
    g.fillStyle = col[(n + 40) % 4]; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); for (let i = Q.length; i--;) g.lineTo(...Q[i]); g.fill();
    // lengthwise fibrils, cross stripes
    g.lineWidth = .7; for (const f of [.2, .4, .6, .8]) { g.strokeStyle = 'rgba(95,18,30,.28)'; g.beginPath(); P.forEach((p, i) => { const y = p[1] + (Q[i][1] - p[1]) * f; i ? g.lineTo(p[0], y) : g.moveTo(p[0], y); }); g.stroke(); }
    g.lineWidth = 1.1; g.strokeStyle = 'rgba(84,14,26,.42)'; g.beginPath(); for (let i = 1; i < P.length - 1; i++) for (const k of [0, .5]) { const x = P[i][0] + k * 7, y0 = P[i][1] + (P[i + 1][1] - P[i][1]) * k, y1 = Q[i][1] + (Q[i + 1][1] - Q[i][1]) * k, sl = (P[i + 1][1] - P[i][1]) / 7, dx = -sl * (y1 - y0); g.moveTo(x, y0 + .8); g.quadraticCurveTo(x + dx * .5 + 1, (y0 + y1) / 2, x + dx, y1 - .8); } g.stroke();
    // cells: step-shaped discs, one pale-rimmed nucleus halfway
    let x = -rnd() * 90; while (x < 1010) { const L = 95 + rnd() * 60, i = Math.max(0, Math.min(P.length - 2, Math.round((x + 12) / 7))), y0 = P[i][1], y1 = Q[i][1], H = y1 - y0; g.strokeStyle = 'rgba(66,8,20,.95)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y0 + 1); g.lineTo(x + 1, y0 + H * .3); g.lineTo(x + 7, y0 + H * .3); g.lineTo(x + 7, y0 + H * .65); g.lineTo(x + 1, y0 + H * .65); g.lineTo(x + 1, y1 - 1); g.stroke();
      const xm = x + L / 2, j = Math.max(0, Math.min(P.length - 2, Math.round((xm + 12) / 7))), ym = (P[j][1] + Q[j][1]) / 2, an = Math.atan2(P[j + 1][1] - P[j][1], 7); g.save(); g.translate(xm, ym); g.rotate(an); g.fillStyle = 'rgba(232,170,165,.55)'; g.beginPath(); g.ellipse(0, 0, 15, T * .23, 0, 0, TAU); g.fill(); const gr = g.createRadialGradient(-3, -2, 1, 0, 0, 11); gr.addColorStop(0, '#8d6cb8'); gr.addColorStop(1, '#43246e'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 10.5, T * .175, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(30,10,50,.7)'; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(-6 + q * 4, (rnd() - .5) * T * .16, 1.1, 0, TAU); g.fill(); } g.restore();
      // a branch across to the next strand
      if (rnd() < .5) { const bx = x + L * .75, bi = Math.max(0, Math.min(P.length - 5, Math.round((bx + 12) / 7))), y = Q[bi][1]; g.fillStyle = col[(n + 40) % 4]; g.beginPath(); g.moveTo(bx - 6, y - 3); g.quadraticCurveTo(bx + 10, y, bx + 20, y + 7); g.lineTo(bx + 40, y + 7); g.quadraticCurveTo(bx + 24, y, bx + 18, y - 3); g.fill(); }
      x += L; } }
  // capillaries with red cells in the gaps
  for (let k = 0; k < 9; k++) { const n = Math.round((rnd() * 2 - 1) * N * .45) * T, x0 = rnd() * 700, l = 160 + rnd() * 240; g.strokeStyle = '#7d1c28'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let x = x0; x < x0 + l; x += 9) g.lineTo(x, yAt(x, n || 1)); g.stroke(); for (let x = x0 + 4; x < x0 + l - 6; x += 12 + rnd() * 9) { g.fillStyle = '#d23a3c'; g.beginPath(); g.ellipse(x, yAt(x, n || 1), 4.6, 2.6, .1, 0, TAU); g.fill(); } }
  kept.set(key, c); return c; }; })();
(() => { const S = window.CellScenes = window.CellScenes || [];
S.push({id: 'hf-neuro', sim: 'heart', lv: 'Organ', title: 'Heart failure: a weak pump and the hormones that make it worse', zin: 'myo-ap', zout: 'mi-organ',
  kw: /heart failure|hfref|hfpef|cardiomyopathy|ejection fraction|furosemide|diuretic|sacubitril|spironolactone|sglt2|empagliflozin|dapagliflozin|bnp|congestion|pulmonary edema/i,
  src: [['AHA/ACC/HFSA heart failure guideline, 2022', 'https://pubmed.ncbi.nlm.nih.gov/35363500/'], ['Neurohormones in heart failure, review 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5286912/']],
  steps: [
    {t: 'A healthy pump', d: 'The left ventricle empties more than half of its blood with each beat (ejection fraction 55 to 70%). The kidney sees good flow and lets salt and water go.'},
    {t: 'The muscle weakens', d: 'After an infarct, a virus, alcohol or years of high pressure the squeeze falls. The ventricle <b>stretches</b> to keep the stroke volume up, and the pressure in it rises.'},
    {t: 'The body answers as if it were bleeding', d: 'Low flow makes the kidney release <b>renin</b>: angiotensin II tightens the arteries and aldosterone holds salt and water. Nerves release <b>norepinephrine</b>. This helps for hours and harms for years.'},
    {t: 'Fluid backs up and the wall scars', d: 'Extra fluid raises the pressure in the lungs and veins: breathlessness, swollen legs. Angiotensin, aldosterone and norepinephrine also <b>scar</b> the muscle, which gets rounder and weaker. The ventricle releases <b>BNP</b>, the one hormone that pushes salt out.'}],
  tx: {on: 'Diuretic plus the four drug groups', d: 'A <b>loop diuretic</b> removes fluid and relieves symptoms. Four groups lengthen life when the ejection fraction is low: <b>ARNI</b> (or ACE inhibitor), <b>beta-blocker</b>, <b>MRA</b> (spironolactone) and <b>SGLT2 inhibitor</b>. They cut the hormone loop, and over months the ventricle gets smaller and stronger.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1c1014', '#070405');
    const weak = G.on(1) * (1 - G.tx * .45), horm = G.on(2) * (1 - G.tx * .8), wet = G.on(3) * (1 - G.tx * .85), scar = G.on(3) * (1 - G.tx * .4);
    const hr = 1.1 + horm * .5, ph = G.turn('beat', hr) % 1, sq = (ph < .35 ? Math.sin(ph / .35 * Math.PI) : 0) * (1 - weak * .72);
    // lungs behind, filling with fluid
    for (const s of [-1, 1]) { ctx.fillStyle = G.mix('#c88a96', '#6f8fb8', wet * .7); G.blobPath(330 + s * 175, 175, 92, 140, 3 + s, .03); ctx.fill(); ctx.strokeStyle = 'rgba(90,30,50,.6)'; ctx.lineWidth = 3; ctx.stroke(); }
    if (wet > .03) for (const s of [-1, 1]) G.swarm(16, 5 + s, 270 + s * 175, 200, 120, 90, (x, y) => G.dot(x, y, 5, '#9ad0ff', 4, wet), 4);
    // vessels: aorta out, lung veins in
    G.duct([[345, 210], [350, 90], [430, 50], [520, 110], [560, 330], [600, 470]], 17 - horm * 5, {wall: '#c8434a', lum: '#5a0e14', wt: 7 + horm * 3});
    G.duct([[600, 500], [420, 560], [230, 520], [215, 330], [262, 270]], 19 + wet * 7, {wall: '#4a62b0', lum: '#141c48', wt: 6});
    // heart: outer muscle, right and left ventricle
    const rx = 112 + weak * 26, ry = 128 + weak * 6, x = 330, y = 330;
    ctx.save(); ctx.fillStyle = '#a83440'; G.blobPath(x, y, rx, ry, 2, .02); ctx.fill(); ctx.strokeStyle = '#5a1420'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,190,.10)'; ctx.beginPath(); ctx.ellipse(x - 35, y - 50, 45, 38, -.4, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#26307a'; ctx.beginPath(); ctx.ellipse(x - rx * .55, y + 5, 26 + wet * 7, ry * .52 * (1 - sq * .2), .2, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#5c0b12'; ctx.beginPath(); ctx.ellipse(x + rx * .2, y + 5, (46 + weak * 27) * (1 - sq * .52), (78 + weak * 10) * (1 - sq * .3), -.12, 0, G.TAU); ctx.fill();
    if (scar > .03) { ctx.strokeStyle = G.rgba('#e8dcc8', .75 * scar); ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = -1.2 + i * .19, r0 = .82, r1 = .97; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx * r0, y + Math.sin(a) * ry * r0); ctx.lineTo(x + Math.cos(a + .1) * rx * r1, y + Math.sin(a + .1) * ry * r1); ctx.stroke(); } }
    ctx.restore();
    const out = 1 - weak * .6; G.flow(12, 3, u => G.along([[350, 280], [348, 90], [430, 50], [520, 110], [560, 330], [600, 470]], u), .22 * out + .03, (px, py, i) => { if (i / 12 < .35 + out * .65) G.rbc(px, py, 8, i, '#d8323a'); });
    G.flow(12, 8, u => G.along([[600, 500], [420, 560], [230, 520], [215, 330], [262, 270]], u), .1 + .1 * out, (px, py, i) => G.rbc(px, py, 8, i, '#7a4aa0'));
    // kidney
    ctx.save(); ctx.translate(690, 470); ctx.rotate(.25); const kg = ctx.createRadialGradient(-10, -20, 5, 0, 0, 90); kg.addColorStop(0, '#d8786a'); kg.addColorStop(1, '#7a2a2a'); ctx.fillStyle = kg; ctx.beginPath(); ctx.moveTo(-20, -75); ctx.bezierCurveTo(60, -80, 70, 80, -15, 75); ctx.bezierCurveTo(-55, 60, -5, 25, -12, 0); ctx.bezierCurveTo(-5, -25, -55, -60, -20, -75); ctx.fill(); ctx.strokeStyle = '#4a1414'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const ur = 1 - horm * .8 + G.tx * .7; G.flow(8, 4, u => [672 - u * 10, 545 + u * 60], .5, (px, py, i) => { if (i / 8 < ur) G.dot(px, py, 4, '#f0d860', 3); });
    G.label(690, 440, 'Kidney', 800, 560, {fs: 13});
    // hormones travel back to heart and vessels
    if (horm > .03) { G.flow(12, 15, u => G.along([[700, 420], [660, 260], [560, 200], [430, 300]], u), .25, (px, py) => G.dot(px, py, 6, '#ffb84a', 8, horm)); G.flow(9, 21, u => [600 - u * 180, 90 + u * 190], .3, (px, py) => G.dot(px, py, 5, '#8affc0', 8, horm));
      G.label(664, 262, 'Angiotensin II, aldosterone', 850, 250, {fs: 13, col: '#ffcf8a', a: horm}); G.label(590, 100, 'Norepinephrine', 850, 90, {fs: 13, col: '#a0ffd0', a: horm}); }
    G.label(x + rx * .25, y + 10, weak > .3 ? 'Stretched left ventricle' : 'Left ventricle', 90, 580, {fs: 13}); if (scar > .3) G.label(x + rx * .8, y - 40, 'Scar', 480, 250, {fs: 13, col: '#f0e4d0', a: scar}); if (wet > .3) G.label(505, 235, 'Fluid in the lungs', 660, 170, {fs: 13, col: '#a8d8ff', a: wet});
    const ef = Math.round(62 - weak * 38), pw = Math.round(9 + weak * 7 + wet * 12), bnp = Math.round((40 + weak * 350 + wet * 1400) / 10) * 10;
    G.readout(765, 330, 225, [['Ejection fraction ' + ef + '%', ef < 40 ? '#ff7a6a' : '#5fe08a'], ['Lung filling pressure ' + pw, pw > 18 ? '#ff7a6a' : '#5fe08a'], ['BNP ' + bnp + ' pg/mL', bnp > 400 ? '#ffb03a' : '#cfdbe4']], 15);
  }});

S.push({id: 'reentry', sim: 'heart', lv: 'Tissue', title: 'Re-entry: how one beat gets caught in a loop', zin: 'myo-ap', zout: 'mi-organ',
  kw: /re-?entry|svt|avnrt|flutter|wpw|accessory|ventricular tachycardia|\bvt\b|ablation|adenosine|cardioversion|fibrillation|scar/i,
  src: [['ACC/AHA/HRS supraventricular tachycardia guideline, 2015', 'https://pubmed.ncbi.nlm.nih.gov/26409259/'], ['Atrial flutter circuit, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11262378/'], ['Ventricular tachycardia in scar, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10836816/']],
  steps: [
    {t: 'A normal beat goes both ways and dies out', d: 'The electrical wave splits around tissue that cannot conduct: a scar, a valve ring or two paths in the AV node. The two halves <b>meet on the far side and cancel</b>, because the cells behind them are still resting.'},
    {t: 'An early beat finds one side still asleep', d: 'One path recovers slowly. A premature beat arrives before it is ready and is <b>blocked</b> there. It can only travel down the other, slower path.'},
    {t: 'It comes back the other way', d: 'By the time the slow wave reaches the far side, the blocked path has woken up. The wave runs <b>backward</b> through it.'},
    {t: 'The loop keeps itself going', d: 'The wave meets cells that have just recovered, again and again. Each lap sends one beat to the rest of the heart: AV node loop 150 to 250 a minute, atrial flutter about 300 laps, scar VT 120 to 250.'}],
  tx: {on: 'Break the loop', d: 'Anything that makes <b>one gap</b> in the circle stops it. <b>Adenosine</b> and the Valsalva maneuver block the AV node for seconds. A <b>synchronized shock</b> makes all cells rest at once. <b>Ablation</b> burns a line across the narrowest part and cures it.', at: 3},
  draw(G) { const {ctx} = G, T = G.TAU, tx = G.tx, st = G.step; G.bg('#241014', '#080405');
    // the strands of muscle part around the scar; the wave is computed on them (EPField)
    const cx = 430, cy = 262, R = 92; ctx.drawImage(MyoSheet({cx, cy, R, seed: 3}), 0, 0, 1000, 600);
    const F = this.F = this.F || new EPField({w: 1000, h: 600, nx: 100, speed: 15, inside: (x, y) => (x - cx) ** 2 + (y - cy) ** 2 > (R + 4) ** 2}), S = this.S = this.S || {key: '', t: 0, n: 0, beats: [], last: 0};
    const key = st + (tx > .5 ? 't' : ''), slow = (x, y) => Math.abs(x - cx + 16) < 12 && y < cy, line = (x, y) => Math.abs(x - cx) < 11 && y > cy; let dt = G.t - S.last; if (dt < 0 || dt > .3) dt = .016; S.last = G.t;
    if (key !== S.key) { S.key = key; S.t = 0; S.phase = 0; F.clear(); F.block(tx > .5 ? line : st === 1 || st === 2 || st === 3 ? slow : null); }
    const beat = () => { F.excite(-40, cy, 90); }, was = S.t; S.t += dt; const every = (p, o = 0) => Math.floor((was - o) / p) !== Math.floor((S.t - o) / p) || was === 0 && o === 0;
    if (st === 0 || tx > .5) { if (every(2.6)) beat(); }
    else if (st === 1) { if (every(4.4)) { F.clear(); beat(); } }
    else { if (was === 0) beat(); if (!S.phase && F.at(cx + 34, cy - R - 60) > .4) { S.phase = 1; F.block(null); } if (st === 2 && every(6.5) && was > 1) { F.clear(); F.block(slow); S.phase = 0; beat(); } if (st === 3 && S.phase && F.alive < 3) { F.clear(); F.block(slow); S.phase = 0; beat(); } }
    if (this.warm !== key) { this.warm = key; for (let i = 0; i < 10; i++) F.run(.1); }
    F.run(dt); if (F.arrives('out', 900, cy)) S.beats.push(G.t); S.beats = S.beats.filter(b => G.t - b < 8 && b <= G.t);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; F.paint(ctx, .92); ctx.restore();
    // scar: pale, dense, wavy collagen with a few lost cells in it
    const sc = this.sc = this.sc || (() => { const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d'); g.translate(200, 200); g.scale(1.9, 1.9); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * T, r = R + 3 + Math.sin(a * 7) * 3 + Math.sin(a * 13 + 1) * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } const q = g.createRadialGradient(-25, -30, 5, 0, 0, R + 8); q.addColorStop(0, '#efe4d3'); q.addColorStop(.75, '#d3c0ab'); q.addColorStop(1, '#a88876'); g.fillStyle = q; g.fill(); g.clip();
      for (let i = 0; i < 46; i++) { const y = -R + i * 4.1; g.strokeStyle = i % 3 ? 'rgba(150,120,100,.55)' : 'rgba(255,250,240,.6)'; g.lineWidth = 1 + (i % 4) * .5; g.beginPath(); for (let x = -R - 5; x <= R + 5; x += 5) g.lineTo(x, y + Math.sin(x / 13 + i * .7) * 4 + Math.sin(x / 31 + i) * 5); g.stroke(); }
      for (let i = 0; i < 15; i++) { g.save(); g.translate((G.hash(i) - .5) * 150, (G.hash(i + 9) - .5) * 150); g.rotate(G.hash(i + 3) - .5); g.fillStyle = '#5c4270'; g.beginPath(); g.ellipse(0, 0, 6.5, 1.5, 0, 0, T); g.fill(); g.restore(); } return c; })(); ctx.drawImage(sc, cx - 105.3, cy - 105.3, 210.6, 210.6);
    // where the early beat is stopped
    const blk = G.only(1) + G.only(2) * (S.phase ? 0 : 1); if (blk > .05) { ctx.save(); ctx.globalAlpha *= blk * .85; const g = ctx.createLinearGradient(cx - 50, 0, cx + 20, 0); g.addColorStop(0, 'rgba(70,90,200,0)'); g.addColorStop(.5, 'rgba(70,90,200,.75)'); g.addColorStop(1, 'rgba(70,90,200,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 50, 0, 70, cy - R); ctx.restore(); G.label(cx - 16, 84, 'Still resting: blocked', 190, 46, {fs: 16, col: '#a9b8ff', a: blk}); }
    if (tx > .05) { for (let i = 0; i < 11; i++) { const y = cy + R + 8 + i * 23; ctx.save(); ctx.globalAlpha *= G.clamp(tx * 14 - i); const g = ctx.createRadialGradient(cx - 3, y - 3, 1, cx, y, 17); g.addColorStop(0, '#f7ecdc'); g.addColorStop(.6, '#d9b79b'); g.addColorStop(1, '#8c4b3c'); ctx.fillStyle = g; G.blobPath(cx + (i % 2 ? 2 : -2), y, 16, 14, i, .06); ctx.fill(); ctx.restore(); } G.label(cx, cy + 190, 'Ablation line: no way through', 200, 545, {fs: 16, col: '#8affb0', a: tx}); }
    G.label(cx, cy, 'Scar', cx, cy, {fs: 17}); G.label(cx + 70, cy - R - 42, 'Fast path', 640, 56, {fs: 16}); G.label(cx - 60, cy + R + 60, 'Slow path', 150, 440, {fs: 16});
    // the label rides on the wave front itself: the furthest lit spot on a line below the scar
    if (st === 0 && tx < .1) { let wx = 0; for (let x = 20; x < 700; x += 10) if (F.at(x, cy + R + 95) > .5) wx = x; if (wx > 60 && wx < 640) G.label(wx, cy + R + 95, 'The wave', wx + 70, 530, {fs: 16, col: '#ffe9a0'}); }
    G.ecg(660, 430, 325, 155, S.beats.map(b => ({t: b, p: st < 3 || tx > .5, wide: 1})), st === 3 && tx < .5 ? 'Every lap sends out a beat' : 'EKG');
  }});

// The heart cut through all four chambers (the simulator's own 3D heart, heart/img/h4) with its electricity running: both atria are computed as a sheet of
// excitable muscle, the AV node lets beats through or not, the bundles carry them down, the ventricles answer. x, y = middle, w = size.
// o.mode: nsr, af, flutter, avnrt, avrt, vt, vf, tdp, chb, mob2, wenck, sss, asys, pace, nocap; o.hr beats a minute; o.lead draws a pacing lead.
// Returns where things are on the picture and the beats it made, so the EKG beside it (G.ecg) always fits what is seen.
window.HeartEP4 = window.HeartEP4 || (() => { const RA = 'M150 310L185 255 235 200 290 128 345 98 410 112 455 160 470 210 466 320 320 330 190 348Z', LA = 'M512 130L556 128 590 200 622 270 655 322 645 356 498 356 498 300 497 200Z', BR = 'M440 170L520 150 520 200 450 215Z',
    VT = 'M150 420L175 365 300 350 420 345 470 335 520 370 650 372 692 430 722 540 716 640 680 730 620 800 540 848 465 858 380 815 270 725 185 620 150 500Z';
  const RB = [[470, 326], [440, 385], [416, 430], [408, 560], [392, 690], [340, 720], [250, 660], [175, 560]], LB = [[470, 326], [440, 385], [462, 430], [472, 560], [486, 700], [560, 772], [640, 700], [672, 560]];
  const LOOP = {flutter: [[400, 300], [250, 318], [180, 300], [235, 205], [320, 118], [410, 130], [450, 210], [440, 285], [400, 300]], avnrt: [[475, 330], [430, 318], [412, 282], [440, 252], [478, 262], [486, 300], [475, 330]], avrt: [[470, 326], [440, 385], [466, 450], [476, 620], [520, 760], [610, 740], [676, 600], [690, 470], [664, 378], [640, 320], [600, 240], [550, 200], [500, 250], [470, 326]], vt: [[690, 600], [672, 690], [612, 716], [560, 670], [566, 590], [622, 548], [672, 560], [690, 600]]};
  const hold = new Map(), lead = [[250, -30], [262, 70], [300, 230], [330, 420], [356, 600], [388, 728]];
  const mk = (G, m) => { const c = document.createElement('canvas').getContext('2d'), P = [RA, LA, BR].map(d => new Path2D(d)), V = new Path2D(VT), at = (a, b) => P.some(q => c.isPointInPath(q, a + 120, b + 86)), S = {b: [], n: 0, last: G.t, sa: G.t - .5, q: -9, next: 0, aN: 0, u: 0};
    S.A = new EPField({w: 560, h: 280, nx: m === 'af' ? 110 : 84, dd: m === 'af' ? .7 : .55, speed: m === 'af' ? 30 : 34, inside: at}); if (m === 'af') { S.A.shatter(); for (let i = 0; i < 16; i++) S.A.run(.1, 1); }
    if (/vf|tdp|vt|pace|nocap/.test(m)) { S.V = new EPField({w: 620, h: 540, nx: 100, dd: .7, speed: m === 'vf' ? 32 : 44, inside: (a, b) => c.isPointInPath(V, a + 130, b + 325)}); if (m === 'vf' || m === 'tdp') { S.V.shatter(); for (let i = 0; i < 16; i++) S.V.run(.1, 1); } } return S; };
  return (G, x, y, w, o = {}) => { const {ctx} = G, m = o.mode || 'nsr', k = w / 900, P = (a, b) => [x + (a - 432) * k, y + (b - 450) * k], key = (G.scene || '') + m; let S = hold.get(key); if (!S) { if (hold.size > 8) hold.clear(); hold.set(key, S = mk(G, m)); }
    let dt = G.t - S.last; if (dt < 0) { S.b = []; S.sa = G.t - .5; S.q = -9; S.go = 0; dt = .016; } if (dt > .3) dt = .016; S.last = G.t;
    const hr = o.hr || {af: 142, flutter: 150, avnrt: 180, avrt: 190, vt: 170, chb: 34, asys: 0, pace: 70, nocap: 32}[m] || 74, per = 60 / Math.max(1, hr), wide = /chb|vt|pace|nocap/.test(m) || o.wide, qrs = (t, x2 = {}) => { S.b.push({t, wide, ...x2}); S.q = t; }, loop = LOOP[m];
    if (loop && !o.stopped) { const lap = m === 'flutter' ? per / 2 : per, was = Math.floor(S.u); S.u += dt / lap; if (Math.floor(S.u) !== was) { S.n++; if (m === 'flutter') { S.b.push({t: G.t, only: -1.1}); if (S.n % 2) qrs(G.t + .02); } else { if (m === 'vt' && S.V) S.V.excite(500, 300, 60); qrs(G.t); if (m !== 'vt') { S.A.excite(340, 220, 30); S.b.push({t: G.t + .09, only: -.5}); } } } }
    else if (m === 'af') { const lastB = S.q; if (G.t - S.pv > 1.1 || S.pv == null) { S.pv = G.t; S.A.excite(430, 72, 16); } if (S.A.alive < 6) S.A.shatter(); if (S.A.arrives('av', 338, 226) || G.t - lastB > S.next + .25) { if (G.t - lastB > S.next) { qrs(G.t); S.next = per * (.62 + .76 * G.hash(++S.aN * 1.37)); } else S.stop = G.t; } }
    else if (m === 'vf' || m === 'tdp') { if (S.V.alive < 6) S.V.shatter(); }
    else if (m !== 'asys') { const ap = m === 'chb' ? .78 : /mob2|wenck|sss/.test(m) ? .82 : m === 'nocap' ? .85 : per, pause = m === 'sss' && S.aN % 5 === 4 ? 2.1 : 0;
      if (G.t - S.sa > ap + pause && m !== 'pace') { S.sa = G.t; S.aN++; S.A.excite(110, 120, 26); S.b.push({t: G.t + .07, only: 1}); const j = S.aN % 4, d = m === 'wenck' ? .2 + j * .09 : .24; if (m === 'mob2' && S.aN % 3 === 2 || m === 'wenck' && j === 3 || m === 'chb' || m === 'nocap') S.stop = G.t + .2; else S.go = G.t + d; }
      if (S.go && G.t >= S.go) { S.go = 0; qrs(G.t); } if (/chb|nocap/.test(m) && G.t - S.q > per) { qrs(G.t); S.esc = G.t; }
      if (/pace|nocap/.test(m) && G.t - (S.sp ?? -9) > 60 / 70) { S.sp = G.t; S.b.push({t: G.t, spike: 1, only: 1e-6}); if (m === 'pace') { S.V.excite(262, 404, 50); S.b.pop(); qrs(G.t + .03, {spike: 1}); } } }
    S.b = S.b.filter(b => b.t <= G.t + .5 && G.t - b.t < 8); S.A.run(dt, m === 'af' ? 1 : 0); if (S.V) S.V.run(dt, m === 'vf' ? 1 : m === 'tdp' ? .4 : 0);
    const e = G.t - S.q, V = m === 'vf' || m === 'tdp' || m === 'asys' ? 0 : e > .1 && e < .36 ? Math.sin((e - .1) / .26 * Math.PI) * (m === 'vt' ? .4 : .75) : 0, a = G.t - S.sa, A = !loop && m !== 'af' && a > .12 && a < .34 ? Math.sin((a - .12) / .22 * Math.PI) : 0, im = window.CellView.art('../heart/img/h4/n');
    ctx.save(); ctx.translate(...P(0, 0)); ctx.scale(k, k);
    if (im) { const C = im.naturalWidth / 3, cell = i => ctx.drawImage(im, (i % 3) * C, Math.floor(i / 3) * C, C, C, 0, 0, 900, 900), f = V > 0 ? V * 5 : A * 2, i = Math.floor(f), a0 = ctx.globalAlpha, at = j => V > 0 ? j ? 2 + j : 0 : j, q = m === 'vf' ? 2.2 : m === 'af' ? .6 : 0; ctx.save(); ctx.translate(Math.sin(G.t * 37) * q, Math.sin(G.t * 29 + 1) * q); cell(at(i)); if (f - i > .03) { ctx.globalAlpha = a0 * (f - i); cell(at(i + 1)); } ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(120, 86); S.A.paint(ctx, m === 'vf' || m === 'asys' ? 0 : .95); ctx.translate(10, 239); if (S.V) S.V.paint(ctx, m === 'vf' || m === 'tdp' ? .95 : .7); ctx.restore();
    if (m === 'vt') { G.blobPath(626, 636, 40, 58, 3, .1); const g = ctx.createRadialGradient(616, 620, 4, 626, 636, 60); g.addColorStop(0, '#efe4d2'); g.addColorStop(1, '#b89a86'); ctx.fillStyle = g; ctx.fill(); }
    ctx.lineCap = ctx.lineJoin = 'round'; const line = B => { ctx.beginPath(); ctx.moveTo(...B[0]); for (let i = 1; i < B.length - 1; i++) ctx.quadraticCurveTo(...B[i], (B[i][0] + B[i + 1][0]) / 2, (B[i][1] + B[i + 1][1]) / 2); ctx.lineTo(...B[B.length - 1]); };
    for (const B of [RB, LB]) { line(B); ctx.strokeStyle = 'rgba(70,20,10,.6)'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#e9c987'; ctx.lineWidth = 5; ctx.stroke(); }
    const down = !/vf|tdp|vt|pace|asys|nocap/.test(m), u = e / .2; if (down && u < 1.25) for (const B of m === 'chb' ? [RB.slice(3), LB.slice(3)] : [RB, LB]) for (let i = 0; i < 9; i++) { const q = u - i * .035; if (q > 0 && q < 1) { const [a1, b1] = G.along(B, q); G.glow(a1, b1, 34 - i * 2, '#fff1a0', .75 - i * .07); } }
    if (V > .02 && !S.V) { G.glow(260, 600, 190, '#ffe9a0', .16 * V); G.glow(570, 600, 190, '#ffe9a0', .2 * V); }
    if (loop) { line(loop); ctx.strokeStyle = 'rgba(255,210,110,.35)'; ctx.lineWidth = m === 'avnrt' ? 9 : 13; ctx.stroke(); if (!o.stopped) for (let i = 0; i < 22; i++) { const [a1, b1] = G.along(loop, ((S.u - i * .016) % 1 + 1) % 1); G.glow(a1, b1, (m === 'avnrt' ? 24 : 40) - i, i < 5 ? '#fff6c0' : '#ff9a3c', .8 * (1 - i / 22)); } }
    if (/pace|nocap/.test(m) || o.lead) { line(lead); ctx.strokeStyle = '#20303a'; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = '#8fd4ea'; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke(); const z = Math.max(0, 1 - (G.t - (S.sp ?? -9)) / .18); G.dot(388, 728, 11, '#dfe8ee'); G.glow(388, 728, 80, m === 'pace' ? '#fff3a0' : '#ff8a6a', z); }
    const no = S.stop ? Math.max(0, 1 - Math.abs(G.t - S.stop) / .35) : 0, on = down ? Math.max(0, 1 - e / .25) : 0; G.glow(470, 326, 60, on > no ? '#fff1a0' : '#ff8a5a', .3 + .6 * Math.max(on, no)); G.dot(470, 326, 15, on > .1 ? '#ffe27a' : '#e08a4a', 8);
    if (m !== 'af' && !loop) { G.glow(236, 200, 60, '#ffe58a', m === 'asys' ? 0 : .25 + .7 * Math.max(0, 1 - a / .3)); G.dot(236, 200, 13, m === 'asys' ? '#8a7a68' : '#ffd75a', 6); }
    if (/chb|mob2|wenck/.test(m) || o.stopped) { const v = m === 'chb' || o.stopped ? 1 : no; if (v > .05) { const by = m === 'wenck' || o.stopped ? 326 : 380, bx = by === 326 ? 470 : 442; ctx.save(); ctx.globalAlpha *= v; for (const [lw, col] of [[13, '#4a0a0a'], [8, '#ff5a4a']]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(bx - 24, by - 20); ctx.lineTo(bx + 24, by + 20); ctx.moveTo(bx + 24, by - 20); ctx.lineTo(bx - 24, by + 20); ctx.stroke(); } ctx.restore(); } }
    if (m === 'chb') G.glow(388, 690, 90, '#ffb05a', .8 * Math.max(0, 1 - e / .3)); ctx.restore();
    return {av: P(470, 326), sa: P(236, 200), his: P(442, 385), la: P(585, 230), ra: P(330, 200), pv: P(550, 158), lv: P(570, 600), rv: P(270, 560), scar: P(626, 636), tip: P(388, 728), acc: P(676, 420), loop: loop ? P(...loop[3]) : null, lbb: P(478, 620), pur: P(640, 700), beats: S.b, rate: hr}; }; })();
window.HeartAF4 = (G, x, y, w, o = {}) => window.HeartEP4(G, x, y, w, Object.assign({}, o, {mode: 'af'}));
// heart block and pacing on the opened heart (HeartEP4 above)
S.push({id: 'conduct', sim: 'heart', lv: 'Organ', title: 'Heart block: where the signal stops', zin: 'myo-ap', zout: 'mi-organ',
  kw: /heart block|\bav block|atrioventricular block|mobitz|wenckebach|bundle branch|pacemaker|\bpacing\b|sick sinus|sinus pause|escape rhythm|bradycardia/i,
  src: [['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', 'https://pubmed.ncbi.nlm.nih.gov/30412709/'],
        ['AHA adult advanced life support guideline, 2025', 'https://pubmed.ncbi.nlm.nih.gov/41122884/'],
        ['Mobitz type II block, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11390567/'],
        ['Escape rhythms in complete heart block, 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12873679/']],
  steps: [
    {t: 'Normal: a short wait, then fast wiring', d: 'The sinus node fires 60 to 100 times a minute. The wave crosses the atria, then <b>creeps</b> through the AV node. This short wait gives the atria time to empty into the ventricles. The His bundle, its branches and the Purkinje fibers then carry the signal to both ventricles in about a tenth of a second, so the QRS is narrow.'},
    {t: 'Mobitz I: the wait grows until a beat drops', d: 'The <b>AV node</b> tires. Each beat takes longer to get through, so the PR interval grows. Then one P wave finds the node still resting and no QRS follows. The pause lets the node recover and it starts again. It is often harmless: sleep, athletes, drugs that slow the node.'},
    {t: 'Mobitz II: a beat drops without warning', d: 'The trouble sits <b>below the node</b>, in the His bundle or its branches. They carry a beat or they do not. The PR interval stays the same, then a P wave suddenly gets no QRS. It can turn into complete block at any time. That is why a pacemaker is recommended even without symptoms.'},
    {t: 'Complete block: two hearts, two rhythms', d: 'No signal gets through. The atria follow the sinus node, the ventricles do not hear it. P waves march past the QRS complexes with <b>no link between them</b>, and the PR interval is different every time.'},
    {t: 'A backup pacemaker keeps the patient alive', d: 'Cells further down fire on their own, only slower. Near the AV node: about <b>40 to 60</b> a minute with a narrow QRS. In the ventricles: about <b>20 to 40</b> a minute with a wide QRS, and it can stop without warning. Each beat is fuller, but there are too few of them. The patient is dizzy, faints, or goes into shock.'}],
  tx: {on: 'Pace it', d: '<b>Atropine</b> (1 mg IV every 3 to 5 minutes, at most 3 mg) speeds the sinus node and the AV node. When the block lies lower it often does nothing, so it must not delay pacing. <b>Pads on the chest or a wire through a vein</b> send a small current. Every spike must be followed by a wide QRS, and every QRS by a pulse you can feel. A <b>permanent pacemaker</b> follows for Mobitz II, high-grade and complete block that has no cause you can reverse.', at: 4},
  draw(G) { const {ctx} = G, tx = G.tx, st = G.step; G.bg('#1b1014', '#060304');
    let dt = G.t - (this.last ?? G.t); if (dt < 0 || dt > .3) dt = .016; this.last = G.t;
    const m = tx > .5 ? 'pace' : ['nsr', 'wenck', 'mob2', 'chb', 'chb'][st], near = tx > .5 ? 0 : [0, 1, .7, 0, 0][st]; this.z = this.z ?? near; this.z += (near - this.z) * Math.min(1, dt * 2.5); const z = this.z, w = 620 + 640 * z, k = w / 900;
    // closer on the junction for the two partial blocks: its place moves to the middle of the picture
    const x = (1 - z) * 300 + z * (330 - (470 - 432) * k), y = (1 - z) * 306 + z * (290 - (345 - 450) * k), E = window.HeartEP4(G, x, y, w, {dt, mode: m, hr: m === 'nsr' ? 75 : m === 'pace' ? 70 : undefined, wide: m === 'mob2'});
    // the block itself: a pale, scarred stretch of the bundle; and the cells that take over
    if ((m === 'mob2' || m === 'chb' || m === 'pace')) { ctx.save(); ctx.translate(...E.his); ctx.rotate(-1.1); G.blobPath(0, 0, 34 * k, 17 * k, 4, .14); const g = ctx.createRadialGradient(-6 * k, -5 * k, 1, 0, 0, 34 * k); g.addColorStop(0, '#f1ebe2'); g.addColorStop(1, '#8f8780'); ctx.fillStyle = g; ctx.globalAlpha *= .92; ctx.fill(); ctx.strokeStyle = 'rgba(70,58,54,.75)'; ctx.lineWidth = 1.6 * k; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-28 * k, i * 4 * k); ctx.quadraticCurveTo(0, i * 4 * k + 5 * k * Math.sin(i * 2), 28 * k, i * 4 * k); ctx.stroke(); } ctx.restore(); }
    const L = (p, t, a, b, o = {}) => G.label(p[0], p[1], t, a, b, Object.assign({fs: 16}, o));
    if (z < .5) { L(E.sa, 'Sinus node', 78, 60, {col: '#ffe9a0'}); L(E.av, 'AV node', 480, 90, {col: '#ffd7a8'}); }
    if (st === 0 && tx < .5) { L(E.his, 'His bundle', 560, 250); L(E.lbb, 'Left and right branch', 540, 400); L(E.pur, 'Purkinje fibers', 560, 520); }
    if (z > .5) { L(E.av, m === 'wenck' ? 'AV node: slower each time' : 'AV node: same time each beat', 150, 70, {col: '#ffd7a8'}); L(E.his, m === 'mob2' ? 'Block below the node' : 'His bundle: healthy', 540, 540, {col: m === 'mob2' ? '#ff9a8a' : '#dfe8ee'}); }
    if (m === 'chb') { L(E.his, 'Complete block', 560, 230, {col: '#ff9a8a'}); if (st === 4) L(E.tip, 'Escape beat starts here', 150, 565, {col: '#ffcf8a'}); }
    if (m === 'pace') { L([E.tip[0], E.tip[1]], 'Pacing wire: tip in the right ventricle', 220, 570, {col: '#a9e4f6'}); L(E.his, 'Still blocked: the pacer goes around it', 470, 400); }
    const T = {nsr: 'EKG: every P is followed by a narrow QRS', wenck: 'EKG: PR longer, longer, then no QRS', mob2: 'EKG: same PR, then a QRS is missing', chb: 'EKG: P waves and QRS ignore each other', pace: 'EKG: a wide QRS after every spike'}[m];
    G.ecg(640, 40, 345, 190, E.beats, T, 0);
    G.readout(640, 262, 345, m === 'nsr' ? [['Atria 75, ventricles 75 a minute', '#5fe08a'], ['PR interval: the same every time', '#cfdbe4'], ['Narrow QRS: the fast wiring is used', '#cfdbe4']] : m === 'wenck' ? [['The node tires, then rests', '#ffe08a'], ['Often harmless', '#5fe08a']] : m === 'mob2' ? [['The bundle carries the beat or it does not', '#ffe08a'], ['Can become complete block at any time', '#ff9a8a'], ['Pacemaker even without symptoms', '#cfdbe4']] : m === 'pace' ? [['Ventricles: 70 a minute', '#5fe08a'], ['Feel a pulse with every QRS', '#ffe08a'], ['Cardiac output: back up', '#5fe08a']] : st === 4 ? [['Ventricles: 34 a minute, wide QRS', '#ff9a8a'], ['Fuller beats, but far too few', '#ffe08a'], ['Cardiac output: about half', '#ff9a8a'], ['Can stop without warning', '#ff9a8a']] : [['Atria: ' + Math.round(60 / .78) + ' a minute', '#ffe08a'], ['Ventricles: 34 a minute', '#ff9a8a'], ['No link between them', '#cfdbe4']], 17);
  }});
S.push({id: 'af', sim: 'heart', lv: 'Tissue', title: 'Atrial fibrillation: why the atria quiver', zin: 'myo-ap', zout: 'mi-organ',
  kw: /atrial fibrillation|\bafib\b|\ba-?fib\b|irregularly irregular|left atrial appendage|pulmonary vein|holiday heart/i,
  src: [['ACC/AHA/ACCP/HRS atrial fibrillation guideline, 2023', 'https://pubmed.ncbi.nlm.nih.gov/38033089/'],
        ['How atrial fibrillation starts and lasts, review 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12932262/'],
        ['Clots in atrial fibrillation, review 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10607686/']],
  steps: [
    {t: 'Normal rhythm: one wave, one squeeze', d: 'The sinus node fires 60 to 100 times a minute. <b>One smooth wave</b> crosses both atria and they squeeze together. The AV node holds the signal for a moment, then passes every beat on to the ventricles.'},
    {t: 'Early beats fire from the pulmonary veins', d: 'Thin <b>sleeves of heart muscle</b> reach from the left atrium into the pulmonary veins. Their cells recover quickly and can fire on their own. A burst of early beats from a sleeve runs out into the atrium. Many attacks start this way.'},
    {t: 'The wave breaks into many', d: 'Stretched and scarred muscle conducts unevenly. The early beats run into patches that are still resting or walled off by scar, split, and turn back on themselves. Now many small waves chase each other, <b>400 to 600 a minute</b>. The walls only quiver, and the P waves are gone.'},
    {t: 'The AV node lets only some through', d: 'The node needs time to recover, so it passes only some of the waves, at <b>uneven times</b>. The ventricles beat fast and irregularly and have less time to fill. Without the atrial squeeze, cardiac output can fall by up to about 20%.'},
    {t: 'Day by day the atria adapt to it', d: 'To protect themselves from too much calcium, the racing cells let less of it in. Each beat gets <b>shorter</b>, so the muscle is ready for the next wave sooner. Over months scar grows between the strands. Fibrillation makes more fibrillation.'},
    {t: 'Still blood clots in the appendage', d: 'Without a squeeze, blood in the <b>left atrial appendage</b> hardly moves. When there is no rheumatic valve disease, about 9 of 10 left atrial clots form there. A piece that breaks off travels with the blood, often to the brain: a stroke.'}],
  tx: {on: 'Treat it', d: '<b>Rate control</b> with diltiazem or a beta-blocker makes the AV node pass fewer waves. A <b>synchronized shock</b> (biphasic, at least 200 J) makes all atrial cells rest at once, so the sinus node can take over. <b>Ablation</b> closes a ring around the veins, so their early beats cannot get out. <b>Anticoagulation</b> keeps clots from forming. It goes by stroke risk (CHA2DS2-VASc 2 or more in men, 3 or more in women), and it goes on after the rhythm is normal again.', at: 5},
  draw(G) { const {ctx} = G, T = G.TAU, tx = G.tx, st = G.step; G.bg('#1b1014', '#060304');
    const wM = G.only(4), wL = G.only(5) * (1 - tx), w4 = G.only(3), wB = Math.max(0, 1 - wM - wL - w4);
    let dt = G.t - (this.last ?? G.t); if (dt < 0 || dt > .3) dt = .016; this.last = G.t;
    if (wB > .01) { ctx.save(); ctx.globalAlpha *= wB; this.back(G, dt, st, tx); ctx.restore(); }
    if (w4 > .01) { ctx.save(); ctx.globalAlpha *= w4; const E = window.HeartAF4(G, 270, 322, 640, {dt, af: 1}); ctx.restore();
      G.label(E.av[0], E.av[1], 'AV node', 470, 200, {fs: 17, col: '#ffd7a8', a: w4}); G.label(E.sa[0], E.sa[1], 'Sinus node: overrun', 110, 60, {fs: 16, a: w4});
      if (w4 > .5) { G.ecg(575, 40, 410, 190, E.beats, 'EKG: no P waves, uneven beats', 1); G.readout(575, 262, 410, [['Reach the AV node: 400 to 600 a minute', '#ffe08a'], ['Get through: ' + E.rate + ' a minute, uneven', '#ff9a8a'], ['Cardiac output: up to about 20% lower', '#cfdbe4']], 17); } }
    if (wM > .01) { ctx.save(); ctx.globalAlpha *= wM; this.muscle(G); ctx.restore(); }
    if (wL > .01) { ctx.save(); ctx.globalAlpha *= wL; this.pouch(G); ctx.restore(); }
  },
  // both atria from behind (a picture of this simulator's 3D heart), with the waves running over them
  back(G, dt, st, tx) { const {ctx} = G, K = .6, ox = -45, oy = -8, P = (x, y) => [ox + (x - 60) * K, oy + (y - 480) * K];
    const B = this.B = this.B || (() => { const la = new Path2D('M525 860L600 820 700 780 800 772 900 785 1000 825 1100 890 1165 900 1175 950 1140 1040 1150 1090 1195 1100 1200 1250 1080 1230 1000 1280 930 1340 850 1400 740 1400 620 1330 530 1250 515 1130 560 1090 540 990 510 980Z'), ra = new Path2D('M925 640L1050 645 1180 620 1195 780 1235 950 1240 1050 1205 1250 1170 1380 1130 1435 1000 1440 930 1350 1000 1280 1080 1230 1190 1240 1195 1100 1150 1090 1140 1040 1175 950 1165 900 1100 890 1000 825 915 780Z'), ap = new Path2D('M440 690L530 655 620 668 712 772 600 820 525 860 430 790Z'), pv = new Path2D('M430 790L520 855 510 980 330 990 280 810ZM350 1190L520 1130 530 1210 400 1260Z');
      const c = document.createElement('canvas').getContext('2d'), hit = (x, y) => { const X = 60 + x, Y = 480 + y; return c.isPointInPath(la, X, Y) || c.isPointInPath(ra, X, Y) || c.isPointInPath(ap, X, Y) || c.isPointInPath(pv, X, Y); };
      return {F: new EPField({w: 1200, h: 1020, nx: 130, dd: .7, speed: 34, inside: hit}), S: {t: 0, mode: '', ev: [], sa: -9, pv: -9}}; })(), {F, S} = B;
    const mode = tx > .5 ? 'tx' : st === 0 ? 'nsr' : st === 1 ? 'pv' : 'af', ring = (x, y) => { const X = x + 60, Y = y + 480, e = (cx, cy, a, b) => Math.abs(Math.hypot((X - cx) / a, (Y - cy) / b) - 1) < .13; return X > 500 && e(500, 1060, 130, 260) || X < 1230 && e(1190, 1070, 120, 230); };
    if (mode !== S.mode) { if (mode === 'af') { F.block(null); F.shatter(); for (let i = 0; i < 14; i++) F.run(.1, 1); } else F.clear(); F.block(mode === 'tx' ? ring : null); if (mode === 'tx') { S.shock = G.t; S.sa = G.t; } else if (mode !== 'af') S.sa = G.t - .55; S.mode = mode; }
    const per = .82; if (mode !== 'af' && G.t - S.sa > per) { S.sa = G.t; F.excite(1090, 210, 45); S.ev.push({t: G.t, p: 1, q: 0}); S.go = G.t + .17 * 2; }
    if ((mode === 'pv' || mode === 'tx') && G.t - S.pv > (Math.floor(G.t / 3.3) % 2 ? .42 : 1.9)) { S.pv = G.t; F.excite(400, 440, 42); if (mode === 'pv') { S.ev.push({t: G.t, p: .6, q: 0}); S.go = G.t + .3; } }
    if (mode === 'af' && F.alive < 6) F.shatter();
    if (S.go && G.t > S.go) { S.ev.push({t: G.t, p: 0, q: 1}); S.go = 0; } if (mode === 'af' && G.t - (S.v || 0) > (S.gap || .4)) { S.v = G.t; S.gap = .3 + G.hash(Math.floor(G.t * 10)) * .32; S.ev.push({t: G.t, p: 0, q: 1}); } S.ev = S.ev.filter(e => G.t - e.t < 8 && e.t <= G.t);
    F.run(dt, mode === 'af' ? 1 : 0);
    const sq = mode === 'af' ? .5 + .5 * Math.sin(G.t * 31) * Math.sin(G.t * 23) : Math.max(0, Math.sin(G.clamp((G.t - S.sa - .25) / .4) * Math.PI)), z = 1 - sq * (mode === 'af' ? .003 : .022);
    ctx.save(); ctx.translate(...P(840, 1050)); ctx.scale(z, z); ctx.translate(...P(840, 1050).map(v => -v)); const im = G.art('atriaback', ox + 600 * K, oy + 510 * K, 1200 * K, {shadow: false});
    ctx.translate(ox, oy); ctx.scale(K, K); ctx.save(); ctx.globalCompositeOperation = 'screen'; F.paint(ctx, .9, .95); ctx.restore();
    if (mode === 'pv' || mode === 'tx') { const a = Math.max(0, 1 - (G.t - S.pv) / .4); G.glow(400, 440, 150, '#fff2a0', .85 * a); }
    if (tx > .05) for (const [cx, cy, a, b, f, e] of [[440, 580, 130, 260, -1.15, 1.15], [1130, 590, 120, 230, 1.75, 4.45]]) for (let i = 0; i < 17; i++) { const an = f + (e - f) * i / 16, x = cx + Math.cos(an) * a, y = cy + Math.sin(an) * b; ctx.save(); ctx.globalAlpha *= G.clamp(tx * 20 - i); const g = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 21); g.addColorStop(0, '#fbf1e2'); g.addColorStop(.6, '#dcb79d'); g.addColorStop(1, 'rgba(120,50,40,.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 20, 0, G.TAU); ctx.fill(); ctx.restore(); }
    G.glow(1090, 205, 60, '#ffe58a', mode === 'af' ? .12 : .35 + .6 * Math.max(0, 1 - (G.t - S.sa) / .3)); ctx.restore();
    if (S.shock && G.t - S.shock < .5 && tx > .02) { ctx.fillStyle = `rgba(255,255,255,${.7 * (1 - (G.t - S.shock) / .5)})`; ctx.fillRect(0, 0, 1000, 600); }
    const a = ctx.globalAlpha, L = (x, y, t, tx2, ty, o = {}) => G.label(...P(x, y), t, tx2, ty, Object.assign({fs: 16}, o));
    L(1150, 690, mode === 'af' ? 'Sinus node: overrun' : 'Sinus node', 800, 66, {col: '#ffe9a0'}); L(400, 830, 'Pulmonary veins', 96, 70); if (st === 1 || tx > .5) L(470, 925, tx > .5 ? 'Early beats stay inside the ring' : 'Muscle sleeve fires early', 150, 345, {col: '#ffe08a'}); if (st !== 1 || tx > .5) L(600, 720, 'Left atrial appendage', 330, 36);
    L(985, 1310, 'AV node (deep in the septum)', 560, 572); L(760, 1000, 'Left atrium', 400, 300, {fs: 17}); L(1215, 1060, 'Right atrium', 800, 300);
    if (a > .5) { G.ecg(700, 355, 285, 150, S.ev.flatMap(e => e.q ? [{t: e.t}] : [{t: e.t, only: e.p}]), mode === 'af' ? 'EKG: no P waves' : mode === 'pv' ? 'EKG: early beats' : 'EKG: a P wave before every beat', mode === 'af' ? 1 : 0);
      G.readout(700, 100, 285, mode === 'af' ? [['Atria: 400 to 600 a minute', '#ffe08a'], ['The walls only quiver', '#ff9a8a']] : mode === 'pv' ? [['Bursts from a vein sleeve', '#ffe08a'], ['run out into the atrium', '#cfdbe4']] : [['Atria: ' + Math.round(60 / per) + ' a minute', '#5fe08a'], ['One wave, one squeeze', '#cfdbe4']], 16); }
  },
  // the muscle itself after days and months: calcium channels fewer, beats shorter, scar between the strands
  muscle(G) { const {ctx} = G, k = G.ease(((G.t - (this.mt = G.step === 4 ? this.mt ?? G.t : G.t)) - .5) / 5), H = G.hash; ctx.drawImage(MyoSheet({h: 44, seed: 5}), 0, 0, 1000, 600);
    for (let i = 0; i < 15; i++) { const y = 26 + i * 44 - 22, x = H(i) * 720 - 60, l = 180 + H(i + 4) * 330; ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = '#e9dccb'; ctx.lineCap = 'round'; for (let q = 0; q < 6; q++) { ctx.lineWidth = 3.4 - q * .3; ctx.strokeStyle = q % 2 ? '#d5c2ae' : '#f0e6d8'; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .04) ctx.lineTo(x + l * u, y + Math.sin((x + l * u) / 95) * 5 + (q - 2.5) * 3.4 * Math.sin(u * Math.PI) + Math.sin(u * 26 + q + i) * 2); ctx.stroke(); } ctx.restore(); }
    // one wave after another runs along the strands
    const run = G.turn('mw', 1.15); for (let i = -1; i < 3; i++) { const x = ((run + i) % 3) * 420 - 100, g = ctx.createLinearGradient(x - 190, 0, x + 26, 0); g.addColorStop(0, 'rgba(70,100,235,0)'); g.addColorStop(.7, 'rgba(70,100,235,.34)'); g.addColorStop(.88, 'rgba(255,150,60,.5)'); g.addColorStop(.97, 'rgba(255,240,160,.75)'); g.addColorStop(1, 'rgba(255,240,160,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x - 190, 0, 216, 600); ctx.restore(); }
    // a strip of cell membrane, much closer
    ctx.save(); ctx.beginPath(); ctx.roundRect(24, 352, 520, 226, 18); ctx.fillStyle = '#331019'; ctx.fill(); ctx.strokeStyle = '#e8c9b0'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip(); ctx.fillStyle = '#7a2c38'; ctx.fillRect(24, 462, 520, 130); G.membrane(24, 460, 544, 460, {th: 34, sp: 11});
    for (let i = 0; i < 5; i++) { const shut = i === 1 || i === 3 || i === 4, o = shut ? 1 - k : 1, x = 84 + i * 100; G.channel(x, 460, {col: G.mix('#e0a63c', '#6f6a66', shut ? k * .8 : 0), open: o, h: 58, w: 46}); G.flow(5, i * 7 + 1, u => [x + Math.sin(u * 9 + i) * 5, 378 + u * 176], .4, (px, py, j) => { if (j / 5 < o) G.ion(px, py, 'Ca', '#7fe07a', 10); }); } ctx.restore();
    G.label(284, 432, 'Calcium channels: fewer let calcium in', 284, 334, {fs: 16, col: '#b8f0b0'}); G.label(H(3) * 720 + 60, 26 + 3 * 44 - 22, 'Scar between the strands', 330, 80, {fs: 16, a: k, col: '#f3e8d8'});
    if (ctx.globalAlpha > .5) G.later(() => { ctx.fillStyle = 'rgba(5,10,14,.9)'; ctx.fillRect(570, 352, 414, 226); G.taken && G.taken(570, 352, 414, 226); const ap = (u, d) => u < .06 ? 0 : u < .085 ? (u - .06) / .025 : u < d ? 1 - .28 * (u - .085) / (d - .085) : Math.max(0, .72 * (1 - (u - d) / .13));
      G.wave(590, 548, 374, 130, u => ap(u, .62), '#8fb6c9', 3); G.wave(590, 548, 374, 130, u => ap(u, .62 - .33 * k), '#ffd34a', 4); G.text(590, 376, 'One beat of one cell', {al: 'left', fs: 17, w: 700, raw: 1}); G.text(964, 440, 'Before', {al: 'right', fs: 17, col: '#a9cfe0', raw: 1}); G.text(622, 530, 'Now: shorter', {al: 'left', fs: 17, col: '#ffd34a', raw: 1}); });
  },
  // the left atrial appendage opened: comb-like muscle, blood that hardly moves, a layered clot, a piece that leaves
  pouch(G) { const {ctx} = G, T = G.TAU, w = this.w = this.w || (() => { const Z = 1.6, c = document.createElement('canvas'); c.width = 1600; c.height = 960; const g = c.getContext('2d'); g.scale(Z, Z); const H = G.hash;
        const wall = new Path2D('M1020 40C860 30 800 90 720 96C620 100 560 40 440 44C300 48 200 80 130 160C50 250 40 400 130 480C220 560 330 520 420 540C540 566 600 500 700 480C800 470 860 570 1020 566Z'), cav = new Path2D('M1020 92C880 84 820 142 730 148C630 152 560 92 446 96C320 100 236 124 178 196C116 272 112 376 172 436C240 498 340 466 430 486C530 508 590 452 700 430C810 416 880 512 1020 512Z');
        g.fillStyle = '#b4545a'; g.fill(wall); g.save(); g.clip(wall); for (let i = 0; i < 260; i++) { g.strokeStyle = i % 2 ? 'rgba(90,18,30,.3)' : 'rgba(230,150,145,.25)'; g.lineWidth = 1.4; const x = H(i) * 1000, y = H(i + 50) * 600; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + 5 * Math.sin(i), x + 44, y + 3); g.stroke(); } g.restore();
        g.strokeStyle = '#e8c66a'; g.lineWidth = 9; g.stroke(wall); g.fillStyle = '#4a1219'; g.fill(cav); g.save(); g.clip(cav);
        const ridge = (pts, w, d) => { for (const [k, col] of [[1.35, '#2a070c'], [1, '#a34a50'], [.55, '#c26a6c'], [.18, '#dc8f8c']]) { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]); g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); g.stroke(); } };
        for (let i = 0; i < 9; i++) { const x = 205 + i * 58; ridge([[x, 70 + 10 * Math.sin(i)], [x + 30, 170], [x - 26, 250 + 20 * Math.sin(i * 2)], [x + 14, 330 + 30 * Math.sin(i * 1.7)]], 20 - (i % 3) * 3); ridge([[x + 20, 520], [x - 14, 450], [x + 34, 400], [x + 10, 330 + 30 * Math.sin(i * 1.7)]], 16 - (i % 2) * 3); if (i % 2) ridge([[x + 6, 230], [x + 26, 250], [x + 40, 240], [x + 60, 262]], 9); }
        const sh = g.createRadialGradient(470, 290, 90, 470, 290, 420); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,0,2,.45)'); g.fillStyle = sh; g.fillRect(0, 0, 1000, 600);
        // smooth atrial wall and the mitral valve at the right
        const la = g.createLinearGradient(700, 0, 800, 0); la.addColorStop(0, 'rgba(128,48,54,0)'); la.addColorStop(1, '#803036'); g.fillStyle = la; g.fillRect(690, 0, 330, 600); g.restore(); return {c, cav}; })();
    ctx.drawImage(w.c, 0, 0, 1000, 600); ctx.save(); ctx.clip(w.cav);
    const run = G.turn('sl', .035); for (let i = 0; i < 62; i++) { const a = (G.hash(i) + run * (1.4 - G.hash(i + 3))) * T, r = .25 + .75 * Math.sqrt(G.hash(i + 11)), x = 430 + Math.cos(a) * 235 * r, y = 292 + Math.sin(a) * 150 * r + Math.sin(a * 2 + i) * 12; G.rbc(x, y, 12, a + i, '#b8202a', .93); }
    G.flow(26, 5, u => [1010 - u * 60 - Math.sin(u * Math.PI) * 190, 130 + u * 360], .3, (x, y, i) => G.rbc(x + G.hash(i) * 70 - 20, y, 12, i, '#dc343a'));
    // clot: dark red layers with pale lines of platelets and fibrin, seated in the tip
    const j = Math.sin(G.t * 1.1) * 2; for (let i = 0; i < 8; i++) { G.blobPath(262 + i * 5 + j * .4, 322 - i * 6 + j, 132 - i * 15, 98 - i * 11, 3 + i, .07); ctx.fillStyle = ['#4a0a12', '#5a1018', '#430910', '#641420', '#4e0c15', '#6c1722', '#560f18', '#74202a'][i]; ctx.fill(); ctx.strokeStyle = 'rgba(214,176,150,.5)'; ctx.lineWidth = 1.6; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(240,222,190,.55)'; ctx.lineWidth = 1.5; for (let i = 0; i < 34; i++) { const a = G.hash(i) * T, r = 40 + G.hash(i + 5) * 74; ctx.beginPath(); ctx.moveTo(268 + Math.cos(a) * r, 316 + Math.sin(a) * r * .74 + j); ctx.quadraticCurveTo(268 + Math.cos(a + .3) * r * 1.1, 316 + Math.sin(a + .3) * r * .8 + j, 268 + Math.cos(a + .6) * r, 316 + Math.sin(a + .6) * r * .74 + j); ctx.stroke(); }
    const u = (G.turn('emb', .1) % 1), q = G.along([[388, 300], [520, 330], [660, 320], [800, 330], [900, 440], [990, 640]], G.ease(u)); if (u < .98) { G.blobPath(q[0], q[1], 25, 19, 7, .16); ctx.fillStyle = '#6b131d'; ctx.fill(); ctx.strokeStyle = 'rgba(235,205,175,.7)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore(); G.label(268, 316, 'Clot in layers', 150, 540, {fs: 17, col: '#ffc9b8'}); G.label(560, 128, 'Comb-like muscle', 640, 40, {fs: 16}); G.label(q[0], q[1], 'A piece breaks off', q[0] + 20, 560, {fs: 16, col: '#ffc9b8', a: u > .12 && u < .8 ? 1 : 0}); G.label(480, 420, 'Blood that hardly moves', 440, 575, {fs: 16, a: u > .12 && u < .8 ? 0 : 1}); G.label(930, 300, 'Left atrium: to the mitral valve', 850, 250, {fs: 16});
  }});

})();
