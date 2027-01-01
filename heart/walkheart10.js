// Step by step, third set of scenes: treatments that used the generic "drug reaches its target" picture. See walkheart8.js.
// walkmap.js says which case uses which scene. Load after walkheart9.js and before walkmap.js.
(() => {
  'use strict';
  const H = window.HEART6; if (!H) return;
  const anims = K => {
    const {lbl, clamp} = K, {lerp, ease, g1, hash, RR, line, poly, rad, curve, part, vessel, beat, box, spark, BLUE, RED, YEL, PALE, OK, BAD, TAU} = K.H8, A = {};

    // ================================================================ dialysis: one hollow fiber of the filter, blood one way, clean fluid the other way
    A.dial8 = (G, p) => {
      G.bg('#141a20', '#050709'); const c = G.ctx, f = G.k(1, 7), x0 = 30, x1 = 640;
      c.fillStyle = '#12303c'; c.fillRect(x0, 90, x1 - x0, 460); c.fillStyle = '#5a1018'; c.fillRect(x0, 225, x1 - x0, 190);
      for (const y of [205, 415]) { c.fillStyle = '#d8dfe4'; c.fillRect(x0, y, x1 - x0, 20); c.fillStyle = '#12303c'; for (let x = x0 + 14; x < x1 - 6; x += 26) c.fillRect(x, y, 8, 20); }
      G.flow(16, 3, u => [x0 + 14 + u * (x1 - x0 - 28), 320 + Math.sin(u * 17 + 2) * 62], .12, (x, y, i) => G.rbc(x, y, 17, i, RED));
      G.flow(9, 5, u => [x0 + 14 + u * (x1 - x0 - 28), 320 + Math.sin(u * 11) * 70], .12, (x, y) => { c.fillStyle = '#7fe0a0'; G.blobPath(x, y, 12, 9, 3, .15); c.fill(); });
      // urea and potassium go through the pores, cells and protein stay
      G.flow(Math.round(44 * (1 - .6 * f)), 7, (u, i) => { const s = i % 2 ? 1 : -1, x = x0 + 20 + ((i * 97) % 560) + u * 30; return [Math.min(x1 - 14, x), 320 + s * (20 + u * 190)]; }, .16, (x, y) => G.dot(x, y, 6, '#ffd34a', 5));
      for (const y of [140, 500]) G.flow(8, y, u => [x1 - 20 - u * (x1 - x0 - 40), y + Math.sin(u * 9) * 16], .1, (x, yy) => { line(c, [[x + 16, yy], [x, yy]], 'rgba(150,215,245,.75)', 4); line(c, [[x + 8, yy - 7], [x, yy], [x + 8, yy + 7]], 'rgba(150,215,245,.75)', 4); });
      lbl(G, 210, 262, 'Red cells and protein are too big: they stay', 230, 118, G.k(.4, 1.4)); lbl(G, 420, 430, 'Urea passes through the pores', 420, 520, G.k(1.4, 2.4));
      const bun = Math.round(lerp(140, 45, f)); box(c, 662, 90, 320, 150); G.text(822, 114, 'Urea in the blood (BUN)', {fs: 15, w: 700}); G.text(822, 158, bun + ' mg/dL', {fs: 32, w: 800, col: bun > 80 ? BAD : YEL}); G.text(822, 210, 'example, after several sessions', {fs: 13, col: PALE});
      // the two inflamed layers of the sac settle
      c.save(); RR(c, 662, 254, 320, 190, 8); c.clip(); c.fillStyle = '#1a0c10'; c.fillRect(662, 254, 320, 190); const gap = lerp(58, 26, f), rough = 1 - f, slide = Math.sin(G.t * 5) * 7;
      const edge = (y, s, o) => { const P = []; for (let i = 0; i <= 32; i++) P.push([662 + i * 10 + o, y + s * (3 + 13 * rough * hash(i + (s > 0 ? 40 : 0)))]); return P; };
      poly(c, [[640, 254], [1000, 254], ...edge(349 - gap / 2, 1, 0).reverse()], G.mix('#c98a80', '#d8443c', rough)); poly(c, [[640, 444], [1000, 444], ...edge(349 + gap / 2, -1, slide).reverse()], G.mix('#b0525a', '#c8302c', rough));
      c.globalAlpha = rough; for (let i = 0; i < 15; i++) line(c, [[680 + i * 20, 349 - gap / 2], [686 + i * 20 + slide, 349 + gap / 2]], '#f4e2b0', 3); c.globalAlpha = 1; c.restore();
      G.readout(662, 456, 320, [[f > .6 ? 'The two layers of the sac slide again' : 'Rough, sticky layers rub: pain', f > .6 ? OK : BAD], ['Heparin is left out: the raw sac can bleed', YEL]], 14); G.title(p.title);
    };

    // ================================================================ albumin holds water inside a vessel whose leak is closing
    A.alb8 = (G, p) => {
      G.bg('#181519', '#070608'); const c = G.ctx, f = G.k(1, 7), T = 210, B = 420; G.tissue(20, 75, 960, 505, '#6e4a4a', 4, 150, .7);
      c.fillStyle = `rgba(120,190,230,${.3 * (1 - .65 * f)})`; c.fillRect(20, 75, 960, 505); c.fillStyle = '#5a1018'; c.fillRect(20, T, 960, B - T);
      for (const [y, s] of [[T, -1], [B, 1]]) for (let i = 0; i < 7; i++) { const g = lerp(24, 5, f), x = 20 + i * 138; c.fillStyle = '#e8b4a8'; RR(c, x + g / 2, y - 11, 137 - g, 22, 10); c.fill(); c.fillStyle = '#6a3a7a'; c.beginPath(); c.ellipse(x + 69, y + s * 2, 17, 8, 0, 0, TAU); c.fill(); }
      G.flow(13, 3, u => [20 + u * 960, 315 + Math.sin(u * 14) * 62], .12, (x, y, i) => G.rbc(x, y, 17, i, RED));
      // water leaves through the gaps, less and less; some is drawn back in
      G.flow(Math.round(34 * (1 - .75 * f)), 8, (u, i) => { const s = i % 2 ? 1 : -1; return [20 + (i % 7) * 138 + 2 + Math.sin(u * 6 + i) * 6, 315 + s * (60 + u * 185)]; }, .22, (x, y) => G.dot(x, y, 6, '#8fd4ff', 5));
      G.flow(Math.round(20 * f), 9, (u, i) => { const s = i % 2 ? 1 : -1; return [70 + (i * 131) % 880, 315 + s * (230 - u * 170)]; }, .14, (x, y) => G.dot(x, y, 6, '#8fd4ff', 5));
      G.flow(Math.round(4 + 16 * f), 5, u => [20 + u * 960, 315 + Math.sin(u * 9 + 1) * 74], .1, (x, y, i) => { c.fillStyle = rad(c, x, y, 20, '#fff0b8', '#c8973a'); G.blobPath(x, y, 21, 14, i, .22); c.fill(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + G.t * .6; G.dot(x + Math.cos(a) * 27, y + Math.sin(a) * 20, 4, '#8fd4ff', 2); } });
      lbl(G, 158, T, f > .55 ? 'Gaps between the lining cells close' : 'Burn: gaps let water and protein out', 200, 120, G.k(.3, 1.2)); lbl(G, 520, 315, 'Albumin: too big to slip out, holds water around it', 560, 520, G.k(1.5, 2.6));
      G.readout(690, 86, 280, [['Before 8 to 12 hours: it leaks out too', YEL], ['After that: it stays and pulls water in', OK]], 14); G.title(p.title);
    };

    // ================================================================ low oxygen and acid trap a local anesthetic inside the cell; breathing for the patient lets it out
    A.trap8 = (G, p) => {
      G.bg('#15181d', '#060708'); const c = G.ctx, f = G.k(1.4, 7), {ph} = beat(G, 16, 'breath'), br = .5 - .5 * Math.cos(ph * TAU);
      // bag, mask, lungs
      box(c, 20, 80, 330, 330); c.save(); RR(c, 24, 84, 322, 322, 6); c.clip(); G.art('lungs', 185, 275, 236 * (1 + .05 * br), {tint: ['#4a3a5a', .4 * (1 - f)]}); G.art('airway', 185, 226, 150); c.restore(); line(c, [[185, 122], [185, 160]], '#cfe6f0', 12); c.fillStyle = rad(c, 275, 118, 50, '#7fd0ea', '#1f6f92'); c.beginPath(); c.ellipse(285, 118, 50, 27 - 11 * br, .1, 0, TAU); c.fill(); line(c, [[234, 118], [185, 122]], '#cfe6f0', 12);
      G.flow(9, 4, u => [280 - Math.min(1, u * 3) * 95, 118 + Math.max(0, u - .33) * 200], .3, (x, y) => G.dot(x, y, 5, '#7fe0ff', 5)); G.text(185, 392, 'Breathe for the patient: 100% oxygen', {fs: 14, w: 700, col: '#9fe0ff', max: 310});
      const pH = lerp(7.08, 7.38, f), co = Math.round(lerp(72, 40, f)); G.readout(20, 424, 330, [[`pH ${pH.toFixed(2)}   CO₂ ${co} mmHg`, pH < 7.3 ? BAD : OK], [f > .3 ? 'Midazolam: the seizure stops making acid' : 'The seizure makes acid and burns oxygen', f > .3 ? OK : BAD]], 14);
      // heart cell: neutral form (plain) crosses the membrane, charged form (+) cannot
      G.cell(690, 335, 270, 205, {fill: G.mix('#8a5a6a', '#b86a64', f), edge: '#e8b0a0', seed: 3, org: 5}); const trapped = Math.round(lerp(30, 5, f));
      G.swarm(trapped, 6, 520, 200, 330, 260, (x, y) => { G.dot(x, y, 11, '#ff9a4a', 6); G.text(x, y, '+', {fs: 15, w: 800, col: '#401000', raw: 1}); }, 8);
      G.flow(9, 7, u => [lerp(400, 560, u), 250 + Math.sin(u * 5) * 26], .22 * (1 - .6 * f), (x, y) => G.dot(x, y, 8, '#ffe08a', 4)); G.flow(Math.round(16 * f), 8, u => [lerp(840, 992, u), 400 + Math.sin(u * 5) * 26], .22, (x, y) => G.dot(x, y, 8, '#ffe08a', 4));
      lbl(G, 480, 262, 'Uncharged drug slips in', 470, 100, G.k(.3, 1.2)); lbl(G, 650, 330, f > .55 ? 'Less acid: the drug loses its charge and leaves' : 'Acid inside gives it a charge: trapped', 690, 565, G.k(1, 2)); G.title(p.title);
    };

    // ================================================================ chest from above: the gap in the breastbone is filled with living muscle
    A.flap8 = (G, p) => {
      G.bg('#1a1614', '#070605'); const c = G.ctx, u = G.k(1.6, 5), heal = G.k(5, 8), {sys} = beat(G, 88);
      G.tissue(20, 80, 640, 500, '#a8685e', 6, 90, .5); c.fillStyle = '#e8c4a4'; c.fillRect(20, 80, 640, 26); c.fillStyle = '#f0d888'; c.fillRect(20, 106, 640, 40);
      // open wound narrows as the skin is closed over the flap
      const w = lerp(120, 6, heal); poly(c, [[340 - w, 78], [340 + w, 78], [340 + 92, 270], [340 - 92, 270]], '#2a0a0e');
      for (const s of [-1, 1]) { c.fillStyle = rad(c, 340 + s * 175, 220, 100, '#f4ead2', '#b8a684'); RR(c, s < 0 ? 90 : 432, 180, 158, 80, 22); c.fill(); for (let i = 0; i < 22; i++) { c.fillStyle = 'rgba(140,60,50,.5)'; c.beginPath(); c.arc((s < 0 ? 104 : 446) + hash(i) * 130, 192 + hash(i + 9) * 56, 3 + hash(i + 5) * 4, 0, TAU); c.fill(); } }
      const hs = 1 - .05 * sys; c.save(); c.translate(340, 440); c.scale(hs, hs); c.fillStyle = rad(c, 0, 0, 190, '#d06a66', '#5e1a22'); c.beginPath(); c.ellipse(0, 0, 210, 118, 0, 0, TAU); c.fill(); line(c, curve([[-90, -70], [-20, -20], [30, 60]]), '#f0c860', 9); line(c, curve([[-86, -70], [-16, -20], [34, 60]]), '#c02a30', 5); c.restore();
      // the flap keeps its own artery while it turns into the gap
      const px = lerp(590, 340, u), py = lerp(150, 232, u), F = curve([[640, 150], [lerp(630, 520, u), lerp(140, 150, u)], [px + 60, py - 40], [px, py]]); line(c, F, '#7a2228', 92); line(c, F, '#b8444a', 80); for (const o of [-24, -8, 8, 24]) line(c, F.map(q => [q[0], q[1] + o]), 'rgba(240,150,140,.45)', 4); if (u > .7) { c.fillStyle = rad(c, 340, 235, 90, '#c8545a', '#7a2228'); c.globalAlpha = (u - .7) / .3; G.blobPath(340, 236, 88, 62, 4, .07); c.fill(); c.globalAlpha = 1; }
      line(c, F, '#ff5a5a', 7); G.flow(10, 4, q => G.along(F, q), .25, (x, y, i) => G.rbc(x, y, 8, i, RED)); if (u > .9) { G.swarm(Math.round(16 * heal), 6, 270, 190, 140, 90, (x, y) => G.dot(x, y, 5, '#7fe8a0', 6), 6); G.swarm(6, 9, 270, 190, 140, 90, (x, y) => G.wbc(x, y, 11, .9), 6); }
      lbl(G, 170, 220, 'Cleaned edge of the breastbone', 160, 330, G.k(.3, 1.2)); lbl(G, px + 40, py - 20, 'Chest muscle turned in, still on its own artery', 480, 330, G.k(2.4, 3.4)); lbl(G, 340, 470, 'Heart', 340, 555, G.k(.3, 1.2));
      box(c, 680, 84, 302, 200); G.text(831, 108, 'Blood supply in the gap', {fs: 15, w: 700}); G.bar(720, 126, 40, 136, .05 + .9 * u, '#ff6a6a', ''); G.text(870, 160, u > .8 ? 'Antibiotics get in' : 'Empty space:', {fs: 15, col: u > .8 ? OK : BAD}); G.text(870, 186, u > .8 ? 'White cells get in' : 'no blood, no drug', {fs: 15, col: u > .8 ? OK : BAD}); G.readout(680, 300, 302, [['No empty space left for pus', OK], ['Omentum (fat apron of the belly) works too', PALE], ['Soft cover shields the heart', PALE]], 14); G.title(p.title);
    };

    // ================================================================ ablation of an extra pathway at the ring of the tricuspid valve
    A.abl8 = (G, p) => {
      G.bg('#181519', '#070608'); const c = G.ctx, mv = G.k(.6, 2.6), burn = G.k(3.4, 6), cut = burn > .55, {ph, sys} = beat(G, 80), cx = 315, cy = 335, R = 165, T = [cx + R + 14, cy + 40];
      c.fillStyle = rad(c, cx, cy, 270, '#b86a68', '#5a2226'); c.beginPath(); c.arc(cx, cy, 245, 0, TAU); c.fill(); c.fillStyle = '#e6c9b6'; c.beginPath(); c.arc(cx, cy, R + 14, 0, TAU); c.fill(); c.fillStyle = '#23204e'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      for (let i = 0; i < 3; i++) { const a = -1.9 + i * TAU / 3, b = a + TAU / 3, m = (a + b) / 2, r = R * (.15 + .5 * (1 - sys)); c.fillStyle = rad(c, cx + Math.cos(m) * 90, cy + Math.sin(m) * 90, 130, '#f8e6d8', '#c89a88'); c.beginPath(); c.arc(cx, cy, R, a + .02, b - .02); c.lineTo(cx + Math.cos(m) * r, cy + Math.sin(m) * r); c.closePath(); c.fill(); }
      // normal wiring at the top left, extra pathway on the free wall
      const N = [cx - 118, cy - 172], W = curve([[cx + R + 66, cy - 6], T, [cx + R - 34, cy + 84]]); line(c, W, 'rgba(20,8,10,.6)', 17); line(c, W, cut ? '#6a625c' : '#ffb03a', 9); spark(G, N[0], N[1], 11, ph < .25 ? 1 - ph * 3 : .15); if (!cut) { const q = W[Math.floor(clamp(ph * 3) * (W.length - 1))]; spark(G, q[0], q[1], 11, ph < .34 ? 1 : 0); } c.fillStyle = `rgba(250,240,225,${.95 * burn})`; c.beginPath(); c.ellipse(T[0], T[1], 26 * burn + 1, 20 * burn + 1, 0, 0, TAU); c.fill();
      // catheter from the vein below
      const P = curve([[170, 640], [210, 540], [330, 490], [lerp(330, T[0] - 40, mv), lerp(460, T[1] + 60, mv)], [lerp(340, T[0] - 4, mv), lerp(430, T[1] + 8, mv)]]); line(c, P, '#0c2a3a', 17); line(c, P, '#3f9ad0', 12); line(c, P.slice(-4), '#e8eef2', 13); if (burn > .02 && burn < .98) spark(G, T[0], T[1], 20 + 5 * Math.sin(G.t * 20), .9);
      lbl(G, N[0], N[1], 'AV node: normal way down', 170, 95, G.k(.3, 1.2)); lbl(G, W[2][0], W[2][1], cut ? 'Extra pathway: silent' : 'Extra pathway', 560, 215, G.k(.3, 1.2)); lbl(G, P[P.length - 6][0], P[P.length - 6][1], 'Heated catheter tip', 520, 550, G.k(1.6, 2.6));
      box(c, 650, 84, 332, 220);
      // this patient's own rhythm, before the ablation and after it: a bundle branch block that the pathway was hiding shows up here
      const eng = H.own && p.id ? H.own(G, p.id, cut ? (p.ti ?? 0) : -1) : null, mods = cut && window.__simBuild?.get(p.id)?.tx?.[p.ti ?? 0]?.set?.mods || {}, bbb = mods.rbbb ? 'right' : mods.lbbb ? 'left' : '';
      G.text(816, 108, cut ? (bbb ? 'EKG: delta wave gone, ' + bbb + ' bundle branch block now shows' : 'EKG: delta wave gone') : 'EKG: slurred start (delta wave)', {fs: 15, w: 700, col: cut ? OK : YEL});
      if (eng) H.liveStrip(G, 666, 140, 300, 120, eng, 'Lead ' + (window.__simBuild?.get(p.id)?.lead || 'V1'), {lead: window.__simBuild?.get(p.id)?.lead || 'V1', pps: 90});
      else { const pr = cut ? .17 : .09; G.wave(666, 240, 300, 100, u => { const q = u * 1.6 % .8; return .12 * g1(q, .12, .025) + (cut ? 0 : .3 * g1(q, .12 + pr, .03)) + 1.0 * g1(q, .15 + pr, .014) - .2 * g1(q, .19 + pr, .012) + .2 * g1(q, .43 + pr * .5, .04); }, '#5fe08a', 3); }
      G.readout(650, 320, 332, [['Often more than one pathway here: map again', PALE], ['It comes back in about 1 in 4', YEL]], 14); G.title(p.title);
    };
    return A;
  };
  const old = H.anims; H.anims = K => { const base = old(K); return Object.assign(base, anims(K)); };
})();
