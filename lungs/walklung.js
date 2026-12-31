// Lung simulator: "🎬 Step by step" walkthroughs for every case (shared engine in casewalk.js).
// For each case: the patient, the cause (cell level), what it does to gas exchange (V/Q), how the body reacts, the X-ray,
// each key treatment with its own animation and its effect on the 3D lungs, then what to watch.
// Typical adult teaching content; check local protocols.
(() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  const BLUE = '#5560c8', RED = '#d0262e';
  const LOBE = ['right upper lobe', 'right middle lobe', 'right lower lobe', 'left upper lobe', 'left lower lobe'];

  // ---------------------------------------------------------------- drawing helpers
  // one alveolus: o.fill 0..1 (o.fc colour, o.speck = pus/cells), o.col collapse 0..1, o.thick wall 0..1, o.big (emphysema)
  function alv(G, x, y, r, o = {}) {
    const c = G.ctx, br = o.still ? 1 : 1 + (o.amp ?? .05) * Math.sin(G.t * TAU * (o.rr || 14) / 60), col = o.col || 0;
    const rx = r * br * (1 - col * .5), ry = r * br * (1 - col * .72);
    c.save();
    G.blobPath(x, y, rx, ry, o.seed || x * .01, .07);
    c.fillStyle = o.air || '#1d3240'; c.fill();
    if (o.fill) { c.save(); G.blobPath(x, y, rx, ry, o.seed || x * .01, .07); c.clip(); const lv = ry * 2 * clamp(o.fill);
      c.fillStyle = o.fc || 'rgba(230,200,90,.85)'; c.beginPath(); c.moveTo(x - rx - 5, y + ry + 5); c.lineTo(x - rx - 5, y + ry - lv + Math.sin(G.t * 2 + x) * 3); c.quadraticCurveTo(x, y + ry - lv - 8 * Math.sin(G.t * 1.3 + x), x + rx + 5, y + ry - lv); c.lineTo(x + rx + 5, y + ry + 5); c.fill();
      if (o.speck) G.swarm(Math.round(26 * o.fill), x, x - rx, y + ry - lv, rx * 2, lv, (px, py, i) => { if (o.speck === 'pmn') G.wbc(px, py, 9, .9); else if (o.speck === 'rbc') G.rbc(px, py, 7, i); else G.dot(px, py, 4, o.speck, 0, .8); }, 4);
      c.restore(); }
    if (o.hyal) { c.save(); G.blobPath(x, y, rx * .9, ry * .9, o.seed || x * .01, .05); c.lineWidth = 9 * o.hyal; c.strokeStyle = 'rgba(240,120,170,.75)'; c.stroke(); c.restore(); }
    G.blobPath(x, y, rx, ry, o.seed || x * .01, .07); c.lineWidth = 6 + (o.thick || 0) * 18; c.strokeStyle = o.wall || '#d98c94'; c.stroke();
    if (G.real && r > 34 && !o.plain) { // cut wall: a capillary full of red cells runs inside it, fibers and cells around
      const w = 13 + r * .05 + (o.thick || 0) * 15, n = Math.round((rx + ry) * TAU / 2 / 21), sd0 = o.seed || x * .01, wob = a => 1 + .07 * (Math.sin(a * 3 + sd0 + G.t * .7) * .6 + Math.sin(a * 5 + sd0 * 2 - G.t * .5) * .4);
      const wc = (o.wall || '#d98c94').length === 7 ? o.wall || '#d98c94' : '#d98c94', loop = (d, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, k = wob(a); c.lineTo(x + Math.cos(a) * (rx * k + d), y + Math.sin(a) * (ry * k + d)); } c.closePath(); c.stroke(); };
      loop(w * .5, G.mix(wc, '#3a1018', .45), w + 5); loop(w * .5, wc, w + 1); loop(w * .5, '#7a2432', w * .52); loop(0, G.mix(wc, '#ffffff', .4), 3); loop(w, G.mix(wc, '#ffffff', .25), 2.5);
      if (o.thick) for (let i = 0; i < 26 * o.thick; i++) { const a = i * 2.4; c.strokeStyle = 'rgba(244,232,214,.75)'; c.lineWidth = 2; c.beginPath(); for (let q = 0; q < 6; q++) { const b = a + q * .06; c.lineTo(x + Math.cos(b) * (rx + w * (.15 + .7 * ((i * .37) % 1)) + Math.sin(q * 2 + i) * 2), y + Math.sin(b) * (ry + w * (.15 + .7 * ((i * .37) % 1)))); } c.stroke(); }
      for (let i = 0; i < n; i++) { const a = i / n * TAU + G.t * .1, k = wob(a), u = (Math.sin(a) + 1) / 2, dead = (o.fill || 0) > .5 || (o.col || 0) > .5; c.save(); c.translate(x + Math.cos(a) * (rx * k + w * .5), y + Math.sin(a) * (ry * k + w * .5)); c.rotate(a + Math.PI / 2); c.fillStyle = G.mix('#565cc0', '#dc2a30', dead ? .12 : clamp(.15 + u)); c.beginPath(); c.ellipse(0, 0, 7.5, 4.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(40,0,10,.25)'; c.beginPath(); c.ellipse(0, 0, 3.4, 1.8, 0, 0, TAU); c.fill(); c.restore(); }
      const g = c.createRadialGradient(x - rx * .35, y - ry * .4, 2, x, y, Math.max(rx, ry)); g.addColorStop(0, 'rgba(190,220,236,.26)'); g.addColorStop(.6, 'rgba(120,160,180,.05)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); G.blobPath(x, y, rx, ry, sd0, .07); c.fillStyle = g; c.fill();
    }
    if (G.real && r > 25) { // realistic: surfactant sheen, flat type I cells with their nuclei, plump type II cells with lamellar bodies, red cells in the septal capillaries
      const sd = o.seed || x * .01, wl = 3 + (o.thick || 0) * 9;
      G.blobPath(x, y, rx - wl - 1, ry - wl - 1, sd, .07); c.lineWidth = 2; c.strokeStyle = 'rgba(200,235,255,.22)'; c.stroke();
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .3, k = 1 + .07 * (Math.sin(a * 3 + sd + G.t * .7) * .6 + Math.sin(a * 5 + sd * 2 - G.t * .5) * .4), px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k;
        c.save(); c.translate(px, py); c.rotate(a + Math.PI / 2);
        if (i % 4 === 1) { c.fillStyle = '#e9b8c0'; c.beginPath(); c.ellipse(0, wl * .8, 9, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#6a3a8a'; c.beginPath(); c.arc(0, wl * .8 + 1, 3, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; for (const d of [-4, 4]) { c.beginPath(); c.arc(d, wl * .8 - 2, 1.6, 0, TAU); c.fill(); } }
        else if (i % 4 === 3) { c.fillStyle = '#c8242c'; c.beginPath(); c.ellipse(0, 0, 5, 3, 0, 0, TAU); c.fill(); }
        else { c.fillStyle = 'rgba(90,50,120,.85)'; c.beginPath(); c.ellipse(0, wl * .25, 6, 1.8, 0, 0, TAU); c.fill(); }
        c.restore(); }
      if (o.mac) { const a = G.t * .3 + sd, px = x + Math.cos(a) * rx * .55, py = y + Math.sin(a) * ry * .55; G.cell(px, py, 13, 11, {fill: '#d8c8b0', edge: '#8a7a60', nr: .35, wob: .15, seed: sd}); }
    }
    c.restore();
  }
  const LF = (G, h = 392) => { if (!G.real) return; G.lungfield(0, 0, 1000, h, {sz: 62}); const c = G.ctx, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(12,8,14,.72)'); g.addColorStop(.7, 'rgba(12,8,14,.6)'); g.addColorStop(1, 'rgba(12,8,14,.8)'); c.fillStyle = g; c.fillRect(0, 0, 1000, h); };
  // capillary under a row of alveoli; ox(x) gives how much oxygen the blood has picked up by x (0..1)
  function cap(G, y, r, ox, o = {}) {
    G.tube(40, 960, y, r, {wall: o.wall || '#b5555f', lum: '#3a1218', wt: 8});
    G.flow(o.n || 34, 3, u => [40 + u * 920, y + Math.sin(u * 50 + 1) * r * .35], (o.sp || .06), (x, yy, i) => G.rbc(x, yy, r * .5, G.t * .3 + i, G.mix(BLUE, RED, clamp(ox(x)))));
  }
  const o2 = (G, x1, y1, x2, y2, n, sp, a = 1, sym = 'O₂', col = '#7fd8ff') => G.flow(n, x1, u => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + Math.sin(u * 9 + x1) * 6], sp, (x, y) => G.ion(x, y, sym, col, 9, a));
  const lbl = (G, x, y, t, tx, ty, a = 1) => G.label(x, y, t, tx, ty, {a});
  // simple chest outline (front view) for X-ray style and organ scenes
  function chestXR(G, o = {}) {
    const c = G.ctx, cx = 500, cy = 330;
    c.save(); c.fillStyle = '#0b0b0b'; c.fillRect(150, 50, 700, 540);
    // soft tissue and lung fields
    c.fillStyle = '#3a3a3a'; c.beginPath(); c.ellipse(cx, cy + 20, 330, 270, 0, 0, TAU); c.fill();
    const lung = (s) => { c.beginPath(); const x = cx + s * 150; c.moveTo(x - s * 40, 110); c.bezierCurveTo(x + s * 120, 120, x + s * 150, 380, x + s * 140, 470 - (s < 0 ? 12 : 0)); c.lineTo(cx + s * 40, 450); c.bezierCurveTo(cx + s * 50, 300, cx + s * 30, 160, x - s * 40, 110); c.closePath(); };
    const hyp = o.hyp ? 1.1 : 1;
    c.save(); c.translate(cx, cy); c.scale(hyp, hyp); c.translate(-cx, -cy);
    for (const s of [-1, 1]) { lung(s); c.fillStyle = '#0d0d0d'; c.fill(); }
    c.restore();
    // ribs
    c.strokeStyle = 'rgba(220,220,220,.35)'; c.lineWidth = 7;
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * 30, 120 + i * 38); c.quadraticCurveTo(cx + s * 230, 100 + i * 38, cx + s * 300, 170 + i * 40); c.stroke(); }
    if (G.real) { // radiograph detail: branching vessel markings fading to the periphery, clavicles, scapular edges, hila, film grain
      c.lineCap = 'round';
      const br = (x, y, a, L, w, d) => { if (d > 5 || L < 6) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; c.strokeStyle = `rgba(200,200,200,${.32 - d * .05})`; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
        br(x2, y2, a - .38 - G.hash(d + x) * .2, L * .72, w * .7, d + 1); br(x2, y2, a + .34 + G.hash(d + y) * .2, L * .68, w * .7, d + 1); };
      for (const sd of [-1, 1]) { const hx = cx + sd * 70 + (o.shift || 0) * 60, hy = 290; c.fillStyle = 'rgba(170,170,170,.35)'; c.beginPath(); c.ellipse(hx, hy, 26, 40, 0, 0, TAU); c.fill();
        for (const a of [-1.2, -.6, 0, .55, 1.1]) br(hx, hy, sd > 0 ? a : Math.PI - a, 55, 6, 0); }
      c.strokeStyle = 'rgba(235,235,235,.7)'; c.lineWidth = 12; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx + sd * 28, 100); c.quadraticCurveTo(cx + sd * 150, 78, cx + sd * 260, 92); c.stroke(); }
      c.strokeStyle = 'rgba(200,200,200,.25)'; c.lineWidth = 5; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx + sd * 250, 110); c.quadraticCurveTo(cx + sd * 230, 220, cx + sd * 280, 330); c.stroke(); }
      c.strokeStyle = 'rgba(160,160,160,.6)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(cx - 20, 80 + i * 42); c.lineTo(cx + 20, 80 + i * 42); c.stroke(); }
    }
    // heart, spine, trachea, diaphragm
    const sh = (o.shift || 0) * 60;
    c.fillStyle = '#9a9a9a'; c.beginPath(); c.ellipse(cx + 40 + sh, 380, 120 * (o.bigHeart ? 1.35 : 1), 95, -.2, 0, TAU); c.fill();
    c.fillStyle = '#7a7a7a'; c.fillRect(cx - 22, 60, 44, 520);
    c.fillStyle = '#111'; c.fillRect(cx - 9 + sh * .6, 60, 18, 120);
    c.fillStyle = '#c8c8c8'; c.beginPath(); c.moveTo(150, 600); c.lineTo(150, 500 - (o.hyp ? -30 : 0)); c.quadraticCurveTo(cx - 160, 420 + (o.hyp ? 60 : 0), cx - 20, 470); c.lineTo(cx + 20, 480); c.quadraticCurveTo(cx + 170, 440 + (o.hyp ? 60 : 0), 850, 510); c.lineTo(850, 600); c.fill();
    if (G.real) for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${G.hash(i * 3.7) * .06})`; c.fillRect(150 + G.hash(i * 1.3) * 700, 50 + G.hash(i * 2.9) * 540, 2, 2); }   // film grain
    c.restore();
  }
  // a whitish patch on the X-ray at lobe k
  const LP = [[350, 200, 80, 70], [380, 340, 70, 50], [340, 420, 90, 55], [650, 230, 85, 90], [660, 420, 90, 55]];
  function xrPatch(G, k, a, kind) {
    const [x, y, rx, ry] = LP[k], c = G.ctx; c.save(); c.globalAlpha *= a;
    const g = c.createRadialGradient(x, y, 5, x, y, Math.max(rx, ry)); g.addColorStop(0, kind === 'ggo' ? 'rgba(200,200,200,.45)' : 'rgba(235,235,235,.9)'); g.addColorStop(1, 'rgba(200,200,200,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    if (kind !== 'ggo') { c.strokeStyle = 'rgba(20,20,20,.8)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 30 + i * 18, y - 20); c.lineTo(x - 10 + i * 18, y + 25); c.stroke(); } }
    c.restore();
  }

  // ---------------------------------------------------------------- animations
  const A = {};
  A.normal_breath = (G, p) => {
    G.bg('#152430', '#060b10'); LF(G);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {rr: 14, seed: i}));
    cap(G, 420, 26, x => (x - 40) / 600);
    [220, 500, 780].forEach(x => { o2(G, x - 30, 200, x - 30, 410, 4, .25); o2(G, x + 30, 410, x + 30, 200, 3, .2, 1, 'CO₂', '#ffb060'); });
    if (G.lab) { lbl(G, 500, 150, 'Alveolus: air side', 500, 110); lbl(G, 700, 420, 'Capillary: red cells turn red as they load oxygen', 700, 520); }
    G.title(p.title || 'Normal gas exchange: oxygen crosses a membrane thinner than a red cell in about 0.25 s; CO₂ goes the other way');
  };
  A.alv_infect = (G, p) => {
    G.bg('#22161a', '#080507'); LF(G);
    const f = G.k(.5, 6), k = p.kind || 'bact', pus = k === 'abscess' ? '#d8c050' : k === 'aspir' ? 'rgba(200,190,110,.9)' : 'rgba(225,200,110,.88)';
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {fill: clamp(f * (i === 2 ? .55 : 1.05)), fc: pus, speck: 'pmn', seed: i, amp: .02}));
    cap(G, 420, 26, x => x > 640 ? (x - 640) / 700 : .05);
    // bacteria in the airspaces
    G.swarm(Math.round(10 + 20 * f), 11, 120, 150, 760, 180, (x, y, i) => { G.ctx.save(); G.ctx.translate(x, y); G.ctx.rotate(i); G.ctx.fillStyle = k === 'aspir' ? '#9a6a30' : '#c04a80'; G.ctx.beginPath(); G.ctx.ellipse(0, 0, 9, 5, 0, 0, TAU); G.ctx.fill(); if (i % 2) { G.ctx.beginPath(); G.ctx.ellipse(13, 0, 9, 5, 0, 0, TAU); G.ctx.fill(); } G.ctx.restore(); }, 8);
    // neutrophils squeezing out of the capillary
    G.flow(6, 5, u => [180 + u * 600, 410 - u * 120], .07, (x, y) => G.wbc(x, y, 16, ease(f * 2)));
    if (k === 'aspir') G.flow(10, 9, u => [100 + u * 700, 60 + u * 140], .1, (x, y) => G.dot(x, y, 7, '#c8b060', 0, .9));
    if (k === 'sickle') G.flow(10, 3, u => [40 + u * 920, 420], .03, (x, y, i) => { G.ctx.save(); G.ctx.translate(x, y + 6); G.ctx.rotate(i); G.ctx.fillStyle = '#8a2030'; G.ctx.beginPath(); G.ctx.arc(0, 0, 13, .3, 2.8); G.ctx.arc(0, 4, 8, 2.8, .3, true); G.ctx.fill(); G.ctx.restore(); });
    if (G.lab) { lbl(G, 220, 260, 'Pus: neutrophils, fibrin, fluid', 230, 120, G.k(1, 2)); lbl(G, 780, 250, 'Still has air', 860, 120, G.k(2, 3)); lbl(G, 300, 420, 'Blood passes without loading O₂', 300, 540, G.k(3, 4)); }
    G.title(p.title || 'Bacteria multiply in the alveoli; neutrophils and fluid flood in and the airspaces fill with pus');
  };
  A.alv_viral = (G, p) => {
    G.bg('#1a1a24', '#07070b'); LF(G);
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {thick: .7 * f, fill: .22 * f, fc: 'rgba(200,210,230,.5)', seed: i, amp: .03}));
    cap(G, 420, 26, x => (x - 40) / 1600);
    if (p.kind === 'pcp') G.swarm(14, 7, 140, 170, 720, 150, (x, y) => { G.ctx.save(); G.ctx.strokeStyle = '#c0d8f0'; G.ctx.lineWidth = 2; G.ctx.beginPath(); G.ctx.arc(x, y, 9, 0, TAU); G.ctx.stroke(); G.ctx.restore(); }, 6);
    else G.swarm(30, 7, 140, 150, 720, 200, (x, y, i) => { G.virus(x, y, 12, '#e0567a', i + G.t * .3); }, 10);
    o2(G, 500, 200, 500, 400, 4, .12, .6);
    if (G.lab) { lbl(G, 500, 145, 'Thick, inflamed wall', 500, 95, G.k(1, 2)); lbl(G, 780, 300, 'Thin fluid haze = ground glass', 820, 520, G.k(2, 3)); }
    G.title(p.title || (p.kind === 'pcp' ? 'Pneumocystis cysts and foamy exudate coat the alveoli: the wall thickens and oxygen diffuses slowly' : 'Virus infects the cells lining the alveoli; the wall swells and leaks: oxygen has further to travel'));
  };
  A.alv_ards = (G, p) => {
    G.bg('#22161c', '#080508'); LF(G);
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {fill: [.9, .45, .1][i] * f, fc: 'rgba(240,150,150,.7)', speck: i === 0 ? 'rbc' : 0, hyal: [.9, .7, 0][i] * f, col: [.35, .1, 0][i] * f, seed: i, amp: .02}));
    cap(G, 420, 26, x => x > 640 ? (x - 640) / 700 : .03);
    G.flow(18, 4, u => [80 + u * 520, 400 - u * 120 * (1 - u)], .1, (x, y) => G.dot(x, y, 4, '#ffd0a0', 3, .8 * f));
    G.swarm(8, 3, 100, 380, 500, 60, (x, y) => G.wbc(x, y, 12, f), 8);
    if (G.lab) { lbl(G, 220, 220, 'Protein-rich fluid floods in', 220, 110, G.k(1, 2)); lbl(G, 500, 240, 'Hyaline membrane', 500, 120, G.k(2, 3)); lbl(G, 780, 250, 'Few open alveoli: the "baby lung"', 830, 120, G.k(3, 4)); }
    G.title(p.title || 'ARDS: inflammation breaks the capillary wall; protein-rich fluid floods the alveoli and surfactant fails, so they collapse');
  };
  A.alv_edema = (G, p) => {
    G.bg('#151c26', '#06090d'); LF(G);
    const f = G.k(.5, 6), k = p.kind || 'cardio';
    // interstitium between alveoli and capillary swells first, then the alveoli flood
    G.tissue(40, 345, 920, 40 + 30 * f, '#8fb0cc', 3, 200, .75);
    [220, 500, 780].forEach((x, i) => alv(G, x, 240, 100, {fill: clamp(f * 1.4 - .3) * [.7, .55, .5][i], fc: k === 'hape' ? 'rgba(220,150,160,.7)' : 'rgba(150,200,255,.6)', seed: i, amp: .03}));
    cap(G, 440, 28 + 6 * f, x => (x - 40) / 1400, {wall: '#c06070'});
    G.flow(26, 6, u => [80 + u * 840, 430 - u * 0 - 70 * ease(u * 3 % 1)], .12, (x, y) => G.dot(x, y, 4, '#9fd8ff', 4, f));
    G.bar(900, 100, 34, 140, .3 + .6 * f, '#ff7a6a', k === 'npe' ? 'Suction' : 'Pressure');
    if (G.lab) { lbl(G, 500, 365, 'Fluid in the interstitium first (Kerley B lines)', 500, 540, G.k(1, 2)); lbl(G, 220, 300, 'Then into the alveoli', 220, 110, G.k(2.5, 3.5)); }
    const T = {cardio: 'Back-pressure from the left heart (high left atrial pressure) pushes fluid out of the lung capillaries', hape: 'High altitude: uneven hypoxic vasoconstriction over-pressurizes some capillaries, which leak', npe: 'Breathing in hard against a closed larynx sucks fluid out of the capillaries into the alveoli', reexp: 'A lung re-expanded too fast after a big tap leaks fluid from stretched, injured capillaries'};
    G.title(p.title || T[k] || T.cardio);
  };
  A.alv_blood = (G, p) => {
    G.bg('#24120f', '#080404'); LF(G);
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {fill: f * [.9, .6, .35][i], fc: 'rgba(150,20,30,.85)', speck: 'rbc', seed: i, amp: .02}));
    cap(G, 420, 26, x => (x - 40) / 1800, {wall: '#c04050'});
    G.flow(14, 2, u => [200 + u * 600, 400 - u * 140], .14, (x, y, i) => G.rbc(x, y, 8, i));
    if (p.kind === 'gbm') G.swarm(10, 5, 120, 380, 760, 60, (x, y) => { G.ctx.save(); G.ctx.fillStyle = '#ffd34a'; G.ctx.beginPath(); G.ctx.moveTo(x, y - 10); G.ctx.lineTo(x - 8, y + 8); G.ctx.moveTo(x, y - 10); G.ctx.lineTo(x + 8, y + 8); G.ctx.lineWidth = 3; G.ctx.strokeStyle = '#ffd34a'; G.ctx.stroke(); G.ctx.restore(); }, 4);
    if (G.lab) { lbl(G, 220, 280, 'Alveoli fill with blood', 220, 110, G.k(1, 2)); if (p.kind === 'gbm') lbl(G, 500, 400, 'Antibodies attack the capillary basement membrane', 560, 540, G.k(2, 3)); }
    G.title(p.title || 'Bleeding into the airspaces: blood fills the alveoli (no gas exchange) and is coughed up');
  };
  A.airway_spasm = (G, p) => {
    G.bg('#1a1620', '#07060a'); LF(G, 600);
    const f = G.k(.5, 5), cx = 350, cy = 316, an = p.kind === 'anaph', rl = G.airway(cx, cy, 238, .85 * f, {sw: .85 * f, mu: an ? 0 : .85 * f});
    G.flow(10, 2, u => [cx - rl * .4 + u * rl * .8, cy + Math.sin(u * 7) * rl * .3], .4 * (1 - .7 * f), (x, y) => G.dot(x, y, 5, '#bfe8ff', 4, .8));
    if (!an && p.kind !== 'copd' || an) for (let i = 0; i < 5; i++) { const a = -1 + i * .5, x = cx + Math.cos(a) * 186, y = cy + Math.sin(a) * 186; G.cell(x, y, 25, 21, {fill: '#b48ad0', edge: '#5a3a80', nr: .4, seed: i}); G.flow(5, 11 + i, u => [x - Math.cos(a) * u * 60 + Math.sin(u * 9) * 8, y - Math.sin(a) * u * 60], .3, (qx, qy) => G.dot(qx, qy, 4, '#ffb04a', 5, f)); }
    G.screen(668, 130, 290, 130, u => u < .35 ? Math.sin(u / .35 * Math.PI) * .95 : -Math.sin((u - .35) / .65 * Math.PI) * (.8 - .5 * f) * (1 - .4 * f * u), 'Flow in and out'); G.text(813, 284, 'Breath out is slow and incomplete', {fs: 15, col: '#ffe9a0'}); G.bar(794, 330, 38, 170, .3 + .6 * f, '#ff7a6a', 'Trapped air');
    if (G.lab) { lbl(G, cx + 206, cy + 60, 'Smooth muscle squeezes', 600, 560, G.k(1, 2)); lbl(G, cx - 60, cy - 150, 'Swollen, inflamed lining', 120, 78, G.k(2, 3)); if (!an) lbl(G, cx - rl * .4, cy + rl * .5, 'Sticky mucus plug', 110, 560, G.k(3, 4)); }
    const T = {asthma: 'Asthma: mast cells and eosinophils release histamine and leukotrienes; airway muscle spasms, the lining swells and mucus plugs the lumen', copd: 'COPD: chronic inflammation narrows small airways and destroys their elastic support, so they close on breathing out', anaph: 'Anaphylaxis: histamine and leukotrienes from mast cells squeeze the airways and leak fluid into their lining'};
    G.title(p.title || T[p.kind] || T.asthma);
  };
  A.emphysema = (G, p) => {
    G.bg('#181c24', '#07080b'); LF(G, 600);
    const f = G.k(.5, 5);
    alv(G, 250, 260, 110, {seed: 1, amp: .04});
    alv(G, 640, 260, 110 + 120 * f, {seed: 2, amp: .015, wall: '#b88088'});
    // broken septa inside the bulla
    G.ctx.save(); G.ctx.strokeStyle = 'rgba(200,130,140,.7)'; G.ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { G.ctx.beginPath(); G.ctx.moveTo(560 + i * 40, 200 + (i % 2) * 30); G.ctx.lineTo(580 + i * 40, 240 + (i % 2) * 30 - 30 * f); G.ctx.stroke(); } G.ctx.restore();
    cap(G, 470, 22, x => x < 420 ? (x - 40) / 380 : .9 - .4 * f);
    G.swarm(10, 4, 520, 170, 260, 160, (x, y) => G.dot(x, y, 5, '#ffb060', 4, .9), 6);
    G.swarm(14, 8, 400, 60, 600, 60, (x, y) => G.dot(x, y, 4, '#222', 0, .9), 6);
    if (G.lab) { lbl(G, 250, 260, 'Normal alveolus', 250, 110); lbl(G, 640, 260, 'Walls destroyed: one big floppy air sac (bulla)', 700, 110, G.k(1, 2)); lbl(G, 680, 320, 'CO₂ trapped: stale air cannot get out', 700, 560, G.k(2, 3)); }
    G.title(p.title || 'Emphysema: proteases from smoke-driven inflammation destroy alveolar walls; less surface, and the floppy airways close on breathing out (air trapping)');
  };
  A.plug = (G, p) => {
    G.bg('#161c22', '#06080b'); LF(G, 600);
    const f = G.k(.5, 6), k = p.kind || 'mucus', c = G.ctx, colA = k === 'atel' ? f * .8 : f;
    // the air sacs at the ends collapse as the trapped gas is absorbed
    [[800, 128], [890, 262], [800, 474], [890, 366]].forEach(([x, y], i) => alv(G, x, y, 74, {col: (k === 'mainstem' ? (i < 2 ? colA : 0) : colA * (i % 2 ? .9 : 1)) * .9, seed: i, amp: .03}));
    G.tree([[[[-20, 300], [240, 300], [400, 300]], 56], [[[330, 300], [470, 262], [600, 170], [742, 130]], 36], [[[330, 300], [470, 338], [600, 430], [742, 472]], 36], [[[560, 196], [700, 200], [830, 256]], 20], [[[560, 404], [700, 400], [830, 370]], 20]]); for (let i = 0; i < 8; i++) { c.strokeStyle = 'rgba(214,232,232,.8)'; c.lineWidth = 9; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(24 + i * 42, 300 + s * 74); c.lineTo(42 + i * 42, 300 + s * 74); c.stroke(); } }
    const bx = 306, gl = (x, y, a, b, hi, lo, sd = 4, w = .14) => { G.blobPath(x, y, a, b, sd, w); const g = c.createRadialGradient(x - a * .3, y - b * .4, 1, x, y, Math.max(a, b)); g.addColorStop(0, hi); g.addColorStop(1, lo); c.fillStyle = g; c.fill(); };
    if (k === 'tumour') { gl(bx, 316, 46 + 30 * f, 38 + 20 * f, '#f6e4d6', '#b88a80', 4, .2); for (let i = 0; i < 16; i++) G.dot(bx + Math.cos(i * 2.4) * 11 * Math.sqrt(i), 316 + Math.sin(i * 2.4) * 8 * Math.sqrt(i), 7, i % 3 ? '#d9b0a4' : '#8a4a70'); c.strokeStyle = '#b8323a'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx - 40, 340); c.bezierCurveTo(bx - 10, 300, bx + 10, 336, bx + 40, 300); c.stroke(); }
    else if (k === 'fb') { const x = bx - 30 + 34 * f; gl(x, 300, 52, 45, '#e6b777', '#8a5a26', 6, .05); c.strokeStyle = 'rgba(90,50,16,.6)'; c.lineWidth = 2.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x - 46, 300 + i * 14); c.quadraticCurveTo(x, 300 + i * 20, x + 46, 300 + i * 14); c.stroke(); } }
    else if (k !== 'atel' && k !== 'mainstem') { gl(bx, 300, 78 * f + 8, 50 * f + 6, '#fbf7cf', '#b9ad5c', 4, .12); c.strokeStyle = 'rgba(255,255,230,.6)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(bx - 60 * f, 270 + i * 12); c.quadraticCurveTo(bx, 262 + i * 14, bx + 60 * f, 274 + i * 11); c.stroke(); } }
    if (k === 'mainstem') for (const [w, col] of [[42, '#7f97a6'], [36, 'rgba(232,244,252,.95)'], [24, '#8fb0c2']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-20, 300); c.lineTo(300, 300); c.quadraticCurveTo(380, 300, 400 + 110 * f, 326 + 70 * f); c.stroke(); }
    if (f < .9 && k !== 'atel') G.flow(14, 2, u => [u * 260, 300 + Math.sin(u * 9) * 30], .3, (x, y) => G.dot(x, y, 5, '#bfe8ff', 4, .8));
    if (G.lab) { lbl(G, bx, 300, {mucus: 'Mucus plug', fb: 'Foreign body', tumour: 'Tumor in the bronchus', atel: 'Small airways close (shallow breaths, pain, obesity)', mainstem: 'Tube too deep: in the right main bronchus'}[k] || 'Blockage', 230, 110); lbl(G, 800, 128, k === 'mainstem' ? 'The other lung gets no air and collapses' : 'Gas behind it is absorbed: the lung collapses', 560, 566, G.k(2, 3)); }
    G.title(p.title || 'Air cannot get past the blockage; the gas trapped beyond is absorbed into the blood within hours, so that part of the lung collapses (atelectasis)');
  };
  A.pleura_air = (G, p) => {
    G.bg('#121820', '#05070a');
    const f = G.k(.5, 6), ten = !!p.tension, side = p.side ?? 0, s = side ? 1 : -1, sick = {k: 1 - (ten ? .66 : .5) * f, tint: ['#5a3a6a', .35 * f], still: 1}, ok = {k: 1 - (ten ? .1 * f : 0)};
    G.chest({[side ? 'l' : 'r']: sick, [side ? 'r' : 'l']: ok, shift: ten ? -s * f : 0, rr: 16 + 14 * f, hr: 80 + 40 * f}); const wx = 500 + s * 150;
    G.flow(ten ? 34 : 18, 3, u => [500 + s * (70 + (150 + 20 * Math.sin(u * 40)) * Math.sqrt(u)) + s * 10, 210 - 60 * u + 330 * u * (Math.sin(u * 57) * .5 + .5)], ten ? .22 : .12, (x, y) => G.dot(x, y, 5, '#bfe8ff', 6, .8 * f)); G.glow(500 + s * 96, 214, 40, '#ff6a4a', .6 * f);
    if (G.lab) { lbl(G, 500 + s * (90 + 40 * (1 - f)), 330, 'Lung collapses toward its root', 500 + s * 370, 440, G.k(1, 2)); lbl(G, 500 + s * 215, 250, 'Air in the pleural space', 500 + s * 370, 190, G.k(1.5, 2.5)); if (ten) lbl(G, 520 - s * 62 * f, 400, 'Heart and trachea pushed across, veins kink: obstructive shock', 500 - s * 370, 330, G.k(3, 4)); else lbl(G, 500 + s * 96, 214, 'The leak', 500 + s * 370, 90, G.k(.8, 1.6)); }
    G.title(p.title || (ten ? 'Tension: a one-way valve lets air in with every breath but never out; pressure builds, collapses the lung and shoves the mediastinum across' : 'A small bleb on the lung surface bursts; air leaks into the pleural space and the lung springs back on itself'));
  };
  A.pleura_fluid = (G, p) => {
    G.bg('#121820', '#05070a');
    const f = G.k(.5, 6), side = p.side ?? 0, s = side ? 1 : -1, k = p.fluid || 'trans', FC = {blood: 'rgba(158,16,26,.92)', pus: 'rgba(214,196,96,.92)', chyle: 'rgba(240,240,225,.94)', trans: 'rgba(150,204,246,.66)', exud: 'rgba(226,204,140,.8)'}[k];
    G.chest({[side ? 'l' : 'r']: {k: 1 - .26 * f, up: .55 * f, fill: .06 + .5 * f, fc: FC, speck: k === 'pus' ? 'pmn' : k === 'blood' ? 'rbc' : 0}, shift: -s * .35 * f, rr: 16 + 10 * f});
    if (G.lab) { lbl(G, 500 + s * 170, 470, {blood: 'Blood (hemothorax)', pus: 'Pus (empyema)', chyle: 'Chyle: milky lymph (chylothorax)', trans: 'Watery fluid (transudate)', exud: 'Protein-rich fluid (exudate)'}[k], 500 + s * 370, 500, G.k(1, 2)); lbl(G, 500 + s * 130, 210, 'Lung squashed upward (compressive collapse)', 500 + s * 370, 170, G.k(2, 3)); }
    G.title(p.title || 'Fluid collects in the pleural space, pools at the base and squashes the lung above it');
  };
  A.flail = (G, p) => {
    G.bg('#151a20', '#060709');
    const c = G.ctx, br = Math.sin(G.turn('fl', 26 / 60) * TAU), seg = -br * 15; G.chest({rr: 26, br, ribs: 0, l: {tint: ['#7a1420', .4]}});
    // the ribs in front; three of them are broken in two places and that piece moves the wrong way
    c.lineCap = 'round'; const rib = (P, a = 1) => { for (const [w, q] of [[21, '#8d7a55'], [17, '#eadfc6'], [6, '#fffaf0']]) { c.strokeStyle = q; c.lineWidth = w; c.globalAlpha = a; c.beginPath(); c.moveTo(P[0], P[1]); c.quadraticCurveTo(P[2], P[3], P[4], P[5]); c.stroke(); } c.globalAlpha = 1; }; for (let i = 0; i < 6; i++) { const y = 130 + i * 58, up = -br * 5, w = 212 + Math.min(44, i * 14); rib([500 - w, y + 6 + up, 500 - 150, y + 50 + up, 500 - 62, y + 26 + up], .92); if (i < 1 || i > 3) { rib([500 + w, y + 6 + up, 650, y + 50 + up, 562, y + 26 + up], .92); continue; }
      rib([500 + w, y + 6 + up, 500 + w - 10, y + 16 + up, 500 + w - 30, y + 20 + up]); rib([586, y + 33 + up, 574, y + 32 + up, 562, y + 26 + up]); c.save(); c.translate(seg * .5, seg); rib([500 + w - 52, y + 30, 648, y + 48, 604, y + 41]); for (const x of [500 + w - 50, 606]) { c.fillStyle = '#b8202a'; c.beginPath(); for (let q = 0; q < 7; q++) c.lineTo(x + (q % 2 ? 7 : -7), y + 26 + q * 4); c.fill(); } c.restore(); }
    c.save(); c.globalAlpha = .5; c.setLineDash([9, 8]); c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.beginPath(); c.roundRect(588 + seg * .5, 178 + seg, 132, 184, 26); c.stroke(); c.restore(); G.arrow(770, 270, 770 + seg * 3.4, 270, '#ffd34a', 6);
    if (G.lab) { lbl(G, 655, 225 + seg, 'Flail segment: 3+ ribs broken in 2+ places', 880, 130, G.k(.5, 1.5)); lbl(G, 660, 430, 'Bruised lung underneath (contusion)', 880, 470, G.k(1.5, 2.5)); }
    G.title(p.title || 'The broken segment moves the wrong way: sucked in as you breathe in, pushed out as you breathe out (paradoxical movement)');
  };
  A.pe_clot = (G, p) => {
    G.bg('#181218', '#060407');
    const c = G.ctx, k = p.kind || 'thrombus', f = G.k(.3, 5), stuck = f >= .99, block = clamp((G.lt - 4.6) / 1.2);
    // leg vein, inferior vena cava, right heart, lung artery over the real organs
    G.art('lungs', 560, 250, 470, {tint: ['#3a3450', .3 * block]}); const V = '#6a62a8', L = '#262040'; G.duct([[60, 590], [80, 470], [190, 440], [330, 470], [430, 460], [488, 420]], 21, {wall: V, lum: L, wt: 9}); G.flow(20, 9, u => G.along([[60, 590], [80, 470], [190, 440], [330, 470], [430, 460], [488, 420]], u), .13, (x, y, i) => G.rbc(x, y + (i % 3 - 1) * 8, 9, i, '#5a5fc0'));
    G.art('heart', 555, 380, 200 * (1 + .05 * block), {tint: ['#5a2a6a', .25 * block]}); G.duct([[566, 300], [580, 236], [650, 214], [712, 230]], 18, {wall: '#7a72b8', lum: L, wt: 8}); G.duct([[566, 300], [560, 236], [490, 220], [430, 240]], 15, {wall: '#7a72b8', lum: L, wt: 8}); if (!stuck) G.flow(9, 5, u => G.along([[566, 300], [580, 236], [650, 214], [712, 230]], u), .3, (x, y, i) => G.rbc(x, y, 8, i, '#5a5fc0'));
    const path = [[70, 560], [84, 470], [190, 442], [330, 468], [430, 458], [500, 410], [560, 360], [568, 290], [590, 236], [640, 217]], [x, y] = G.along(path, f), show = f > .56 && f < .78 ? .55 : 1; c.save(); c.globalAlpha = show; c.translate(x, y); if (k === 'fat') for (let i = 0; i < 9; i++) G.dot((i % 3) * 12 - 12 + (i > 5 ? 5 : 0), Math.floor(i / 3) * 10 - 10, 8, '#f4e07a', 3); else if (k === 'air') for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(214,240,255,.35)'; c.strokeStyle = '#e6f6ff'; c.lineWidth = 2; c.beginPath(); c.arc((i % 3) * 14 - 14, i > 2 ? 9 : -6, 8 + i % 2 * 3, 0, TAU); c.fill(); c.stroke(); } else if (k === 'septic') { G.blobPath(0, 0, 24, 17, 2, .2); c.fillStyle = '#d2bc5a'; c.fill(); for (let i = 0; i < 6; i++) G.germ(Math.cos(i) * 12, Math.sin(i * 2) * 8, 4, i, '#b0508a'); } else { G.blobPath(0, 0, 40, 18, 2, .16); const g = c.createRadialGradient(-10, -6, 2, 0, 0, 40); g.addColorStop(0, '#a8323a'); g.addColorStop(1, '#4a080e'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,222,214,.45)'; c.lineWidth = 1.3; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(-36 + i * 7, -12); c.quadraticCurveTo(-26 + i * 6, 2, -34 + i * 7, 13); c.stroke(); } } c.restore();
    // lung beyond: air but no blood
    c.save(); c.globalAlpha = G.k(4.2, 5.2); c.strokeStyle = '#ffd7c8'; c.lineWidth = 2; c.beginPath(); c.moveTo(716, 236); c.lineTo(800, 330); c.stroke(); c.restore(); alv(G, 868, 400, 92, {seed: 3, amp: .06}); if (block > 0) { c.save(); c.globalAlpha = block * .8; c.strokeStyle = '#1c1420'; c.lineWidth = 11; G.blobPath(868, 400, 103, 103, 3, .07); c.stroke(); c.restore(); }
    if (G.lab) { lbl(G, 84, 500, {thrombus: 'Clot forms in a deep leg vein (stasis, injury, hypercoagulability)', fat: 'Fat globules from broken long-bone marrow', air: 'Air sucked into an open central vein', septic: 'Infected clumps from a valve vegetation'}[k], 150, 320); if (stuck) { lbl(G, 640, 217, 'Wedges in the pulmonary artery', 860, 90); lbl(G, 868, 400, 'Air in, no blood: dead space (EtCO₂ falls)', 830, 560); } }
    G.title(p.title || 'The embolus travels up the vena cava, through the right heart, and lodges in the pulmonary arteries');
  };
  A.vasc_ph = (G, p) => {
    G.bg('#1a1418', '#07050a');
    const f = G.k(.5, 5), c = G.ctx, hps = p.kind === 'hps';
    const lum = hps ? 70 + 50 * f : 70 - 45 * f; LF(G, 600); G.artery(320, 320, 205, hps ? .5 - .75 * f : .3 + .68 * f, {cells: hps ? 26 : 10, seed: 5});
    if (0) G.swarm(hps ? 10 : 4, 3, 330 - lum, 320 - lum * .6, lum * 1.6, lum * 1.2, (x, y, i) => G.rbc(x, y, 12, i, BLUE), 6);
    // right ventricle working against it
    const rv = 1 + .16 * f, hb = Math.sin(G.turn('rv', 1.5) * TAU); G.art('heart', 740, 350, 290 * rv * (1 + .02 * hb)); G.text(700, 420, 'RV', {fs: 22, w: 800});
    G.bar(915, 78, 34, 124, hps ? .2 : .3 + .6 * f, '#ff7a6a', 'PA pressure');
    if (G.lab) lbl(G, 330, 320 - (hps ? lum : lum + 60), hps ? (p.lb || 'Capillaries dilate: blood rushes past too fast to load O₂') : 'Wall thickens, lumen narrows (remodeling)', 330, 90, G.k(1, 2));
    G.title(p.title || (hps ? 'Hepatopulmonary syndrome: liver disease dilates the lung capillaries (worst at the bases, so worse sitting up)' : 'Pulmonary hypertension: the small arteries thicken and narrow; the right ventricle strains, then dilates and fails'));
  };
  A.drive_low = (G, p) => {
    G.bg('#16162a', '#06060c');
    const f = G.k(.5, 5), k = p.kind || 'opioid', rr = Math.round(14 - 9 * f), dim = 1 - .8 * f, c = G.ctx; G.art('brain', 250, 190, 330, {}); const stem = [272, 300]; G.glow(...stem, 60, '#ffd34a', .8 * dim); if (k === 'opioid') for (let i = 0; i < 10; i++) G.mol(stem[0] + Math.cos(i * .63) * (34 + 60 * (1 - f)), stem[1] + Math.sin(i * .63) * (30 + 50 * (1 - f)), 12, '#c070ff', i + G.t * .3);
    const nerve = [[272, 330], [300, 420], [420, 470], [560, 440], [640, 470]]; for (const [w, q] of [[16, '#8a7440'], [11, '#f2d98c']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...nerve[0]); c.bezierCurveTo(300, 450, 460, 500, 640, 474); c.stroke(); } G.flow(5, 3, u => { const m = 1 - u; return [m * m * m * 272 + 3 * m * m * u * 300 + 3 * m * u * u * 460 + u * u * u * 640, m * m * m * 330 + 3 * m * m * u * 450 + 3 * m * u * u * 500 + u * u * u * 474]; }, .5 * dim + .05, (x, y) => G.dot(x, y, 9, '#ffb04a', 10, .3 + .7 * dim));
    const br = Math.sin(G.turn('dl', rr / 60) * TAU), amp = 1 - .6 * f; G.art('lungs', 760, 250, 300 * (1 + .035 * br * amp), {tint: ['#4a4a90', .38 * f]}); for (const s of [-1, 1]) { c.strokeStyle = '#7d2723'; c.lineWidth = 20; c.lineCap = 'butt'; c.beginPath(); c.moveTo(760 + s * 165, 480); c.quadraticCurveTo(760 + s * 84, 392 + 14 * br * amp, 760 + s * 6, 446); c.stroke(); c.strokeStyle = '#c25a4c'; c.lineWidth = 11; c.stroke(); }
    G.bar(70, 420, 34, 140, .4 + .5 * f, '#ff9a4a', 'CO₂'); G.bar(134, 420, 34, 140, .95 - .45 * f, '#5fd0ff', 'O₂'); G.text(500, 90, 'RR ' + rr + ' / min', {fs: 30, w: 800, col: rr < 9 ? '#ff7a6a' : '#a8f0c0'});
    if (G.lab) { lbl(G, ...stem, k === 'opioid' ? 'Opioid on mu receptors: the center ignores rising CO₂' : 'Brainstem breathing center', 440, 330, G.k(.5, 1.2)); lbl(G, 700, 300, k === 'ohs' ? 'Heavy chest wall and blunted CO₂ drive' : 'Slow, shallow breaths', 760, 560, G.k(2, 3)); }
    G.title(p.title || (k === 'ohs' ? 'Obesity hypoventilation: a heavy chest and a blunted brainstem response to CO₂ give too few, too shallow breaths' : 'Opioids dull the brainstem response to CO₂: breaths become slow and shallow, CO₂ rises and the patient drifts off'));
  };
  A.nm_weak = (G, p) => {
    G.bg('#16181e', '#06070a'); G.tissue(0, 0, 1000, 600, '#6a3a40', 7, 90, .35);
    const f = G.k(.5, 5), c = G.ctx, k = p.kind || 'mg';
    // nerve terminal and muscle (neuromuscular junction)
    // the nerve ending over the folded muscle surface: sacs of acetylcholine, the gap, receptors on the crests
    const als = k === 'als' ? f : 0, sig = k === 'gbs' ? 1 - .8 * f : k === 'mg' ? 1 : 1 - .7 * f, nerveC = G.mix('#f2d68e', '#9a8f7a', als); const shape = () => { c.beginPath(); c.moveTo(-20, 96); c.lineTo(330, 96); c.bezierCurveTo(480, 96, 620, 70, 730, 120); c.bezierCurveTo(820, 170, 800, 290, 690, 306); c.bezierCurveTo(560, 320, 420, 300, 360, 236); c.bezierCurveTo(340, 206, 320, 196, 280, 196); c.lineTo(-20, 196); c.closePath(); };
    shape(); const ng = c.createLinearGradient(0, 80, 0, 310); ng.addColorStop(0, G.mix(nerveC, '#ffffff', .4)); ng.addColorStop(1, G.mix(nerveC, '#7a5a20', .4)); c.fillStyle = ng; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(150,110,50,.4)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-20, 108 + i * 13); c.bezierCurveTo(300, 108 + i * 13, 420, 120 + i * 18, 560, 150 + i * 14); c.stroke(); } for (const [x, y, r] of [[470, 150, .3], [600, 140, -.2], [700, 180, .5]]) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = '#c0603a'; c.strokeStyle = '#6a2a14'; c.beginPath(); c.roundRect(-34, -14, 68, 28, 14); c.fill(); c.stroke(); c.strokeStyle = '#f6c49a'; for (let q = -24; q < 28; q += 9) { c.beginPath(); c.moveTo(q, -10); c.lineTo(q + 3, 6); c.stroke(); } c.restore(); } for (let i = 0; i < 34; i++) { const x = 420 + (i * 61 % 340), y = 210 + (i * 37 % 76); G.dot(x, y, 10, '#bfe6f6'); G.dot(x, y, 5, '#58b0dc'); } c.restore(); shape(); c.strokeStyle = '#7a5a20'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 3; i++) { const x = 6 + i * 106, gone = k === 'gbs' ? clamp(f * 2 - i * .3) : als; for (const y of [82, 210]) { c.save(); c.globalAlpha = 1 - .8 * gone; c.fillStyle = '#efe4bd'; c.strokeStyle = '#9a8a5a'; c.lineWidth = 2; for (let q = 0; q < 3; q++) { c.beginPath(); c.roundRect(x + gone * 8 * Math.sin(q * 5), y - 22 + (y > 100 ? 6 : 0) + q * 10 - 4, 92 - 40 * gone, 11, 5); c.fill(); c.stroke(); } c.restore(); } if (k === 'gbs' && f > .3) G.wbc(x + 46, i % 2 ? 252 : 44, 27, f); } G.flow(4, 4, u => [u * 560, 146 + 40 * u * u], .5, (x, y) => { if (k === 'gbs' && x > 160 + 200 * (1 - f)) return; G.dot(x, y, 11, '#ff9a3a', 16, .4 + .6 * sig); });
    // muscle surface with its folds
    c.beginPath(); c.moveTo(300, 610); c.lineTo(300, 390); for (let i = 0; i < 9; i++) { const x = 330 + i * 72; c.quadraticCurveTo(x + 2, 358, x + 22, 360); c.quadraticCurveTo(x + 40, 362, x + 38, 420); c.quadraticCurveTo(x + 40, 446, x + 50, 442); c.quadraticCurveTo(x + 58, 440, x + 54, 400); } c.lineTo(1010, 380); c.lineTo(1010, 610); c.closePath(); const mg = c.createLinearGradient(0, 350, 0, 610); mg.addColorStop(0, '#e08a80'); mg.addColorStop(1, '#8a2c30'); c.fillStyle = mg; c.fill(); c.strokeStyle = '#6a1c24'; c.lineWidth = 4; c.stroke(); c.save(); c.clip(); const tw = Math.sin(G.t * 3) * 6 * sig * (k === 'mg' ? 1 - .7 * f : 1); for (let r = 0; r < 6; r++) for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? 'rgba(110,20,30,.55)' : 'rgba(255,200,180,.28)'; c.fillRect(290 + i * (28 - tw * .3), 470 + r * 24, 20, 19); } c.restore();
    G.flow(Math.round(22 * sig), 3, u => [430 + (u * 71 % 1) * 330, 306 + ((u * 13) % 1) * 50], .3, (x, y) => G.dot(x, y, 5, '#7fd8ff', 5)); for (let i = 0; i < 9; i++) { const x = 352 + i * 72, b = k === 'mg' && i / 9 < f * .85; for (const q of [-6, 6]) { c.fillStyle = b ? '#7a8a80' : '#57d98a'; c.strokeStyle = '#1c4a30'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + q, 360, 5, 13, q * .02, 0, TAU); c.fill(); c.stroke(); } if (b) { for (const [w, q] of [[9, '#7a1a34'], [5.5, '#ff7a9a']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 316); c.lineTo(x, 330); c.lineTo(x - 9, 345); c.moveTo(x, 330); c.lineTo(x + 9, 345); c.stroke(); } } } G.text(640, 580, 'Diaphragm', {fs: 18, w: 700});
    G.bar(900, 90, 34, 150, 1 - .6 * f, '#5fe08a', 'VC');
    if (G.lab) { lbl(G, 260, 210, k === 'gbs' ? 'Immune attack strips the myelin: signals slow and fail' : 'Nerve signal arrives', 260, 80, G.k(1, 2)); if (k === 'mg') lbl(G, 496, 330, 'Antibodies block acetylcholine receptors', 860, 250, G.k(2, 3)); if (k === 'sci') lbl(G, 260, 210, 'Cord injury above C5: intercostals lost, diaphragm weak', 260, 80); if (k === 'als') lbl(G, 260, 210, 'Motor neurons die', 260, 80); }
    const T = {mg: 'Myasthenic crisis: antibodies block acetylcholine receptors, so the breathing muscles tire with use', gbs: 'Guillain–Barré: the immune system attacks peripheral nerves, so weakness climbs to the diaphragm', als: 'ALS: motor neurons die and the breathing muscles weaken, first at night', sci: 'High spinal cord injury: the chest wall muscles are paralyzed, the cough is weak and secretions pool'};
    G.title(p.title || T[k] || T.mg);
  };
  A.acid_drive = (G, p) => {
    G.bg('#1a1614', '#070605');
    const f = G.k(.5, 5), rr = 16 + 16 * f, br = Math.sin(G.turn('ad', rr / 60) * TAU); G.tube(-10, 470, 390, 118, {wall: '#b5555f', lum: '#4a141a', wt: 17}); G.flow(20, 2, u => [u * 470, 390 + Math.sin(u * 22) * 80], .1, (x, y, i) => G.rbc(x, y, 18, i)); G.swarm(Math.round(10 + 22 * f), 3, 20, 296, 420, 180, (x, y) => G.ion(x, y, 'H⁺', '#ff7a6a', 11));
    G.art('brain', 330, 140, 200); G.glow(344, 208, 44, '#ffd34a', .5 + .4 * f); G.flow(7, 6, u => [260 + 80 * u, 300 - 90 * u], .5, (x, y) => G.dot(x, y, 6, '#5fd0ff', 8)); G.flow(9, 8, u => [350 + 250 * u, 214 + 60 * u - 50 * Math.sin(u * Math.PI)], .5 + .3 * f, (x, y) => G.dot(x, y, 7, '#ffb04a', 9));
    G.art('lungs', 740, 340, 380 * (1 + (.03 + .035 * f) * br)); G.flow(20, 7, u => [742 + Math.sin(u * 18) * 26 * u, 180 - 160 * u], .4 + .4 * f, (x, y) => G.ion(x, y, 'CO₂', '#ffb060', 12, f)); 
    if (G.lab) { lbl(G, 230, 420, p.kind === 'sal' ? 'Salicylate: stimulates the center directly AND adds acid' : p.lb || 'Ketoacids (DKA) flood the blood', 200, 566); lbl(G, 260, 296, 'Chemoreceptors', 90, 200, G.k(1, 2)); lbl(G, 742, 110, 'Deep, fast (Kussmaul) breaths blow off CO₂ to buffer the acid', 860, 84, G.k(2, 3)); }
    G.title(p.title || 'Metabolic acidosis: the body breathes off CO₂ to bring the pH back toward normal (respiratory compensation)');
  };
  // branching hyphae growing out of an alveolus into a vessel (invasive mold)
  A.mold = (G, p) => {
    G.bg('#1a1218', '#070508');
    const f = G.k(.3, 5), c = G.ctx;
    LF(G, 600); alv(G, 310, 196, 168, {seed: 2, amp: .02});
    G.tube(0, 1000, 450, 62, {wall: '#a04050', lum: '#3a0c12', wt: 12});
    G.flow(Math.round(16 * (1 - .75 * f)) + 2, 2, u => [u * (f > .6 ? 420 : 1000), 450 + Math.sin(u * 22) * 32], .12, (x, y, i) => G.rbc(x, y, 12, i));
    const hy = (x, y, a, len, d, t0) => { const u = Math.max(0, Math.min(1, (f - t0) / .22)); if (!u) return; const x2 = x + Math.cos(a) * len * u, y2 = y + Math.sin(a) * len * u; c.lineCap = 'round'; for (const [w, q] of [[15 - d * 2, '#4f6e24'], [11 - d * 1.7, '#b4d878'], [4 - d * .7, '#e8f8c4']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); } if (u > .4) for (let q = 1; q < 4; q++) { c.strokeStyle = 'rgba(60,90,24,.7)'; c.lineWidth = 2; const mx = x + (x2 - x) * q / 4, my = y + (y2 - y) * q / 4, r = 5 - d; c.beginPath(); c.moveTo(mx - Math.sin(a) * r, my + Math.cos(a) * r); c.lineTo(mx + Math.sin(a) * r, my - Math.cos(a) * r); c.stroke(); } if (u >= 1 && d < 4) { hy(x2, y2, a - .39, len * .82, d + 1, t0 + .18); hy(x2, y2, a + .39, len * .82, d + 1, t0 + .18); } };
    for (const [x, y, a] of [[230, 190, 1.35], [310, 150, 1.6], [390, 200, 1.8]]) { G.dot(x, y, 13, '#7fae4a', 8); hy(x, y, a, 92, 0, 0); }
    if (f > .6) { const u = (f - .6) / .4; c.globalAlpha = u; c.fillStyle = '#5a1420'; G.blobPath(500, 450, 85, 50, 4, .1); c.fill(); c.globalAlpha = 1; G.swarm(Math.round(14 * u), 5, 330, 300, 300, 70, (x, y) => G.rbc(x, y, 9, 1), 6); }
    if (G.lab) { lbl(G, 300, 150, 'Spores sprout in the air sac: no neutrophils to stop them', 250, 90, G.k(.5, 1.5)); lbl(G, 370, 390, 'Hyphae branch at about 45° and pierce the vessel wall', 760, 260, G.k(2, 3)); lbl(G, 500, 450, 'Clot: the lung beyond it dies and bleeds', 720, 545, G.k(3.6, 4.6)); }
    G.title(p.title || 'Invasive mold: hyphae grow into the vessels, block them and make them bleed');
  };
  // stomach pulled up through a torn left diaphragm
  A.diaph = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.8, 5), br = Math.sin(G.t * 2);
    G.chest({l: {k: 1 - .45 * f, up: .5 * f, tint: ['#5a3a6a', .3 * f]}, shift: -.6 * f, gap: f > .12, rr: 26}); G.art('stomach', 650, 560 - 170 * f, 210 + 20 * f + 5 * br, {sx: 1 - .12 * Math.sin(Math.PI * f)}); if (f > .4) G.glow(660, 350, 70, '#cfeaff', .35 * f); G.art('liver', 380, 606, 250);
    if (G.lab) { lbl(G, 600, 512, 'The left diaphragm splits', 870, 560, G.k(1, 2)); lbl(G, 690, 370, 'Stomach sucked up into the chest, full of gas', 880, 250, G.k(3, 4)); lbl(G, 360, 570, 'The liver protects the right side', 110, 520, G.k(1.5, 2.5)); lbl(G, 480, 400, 'Heart pushed across', 110, 300, G.k(4, 5)); }
    G.title(p.title || 'Ruptured diaphragm: each breath in pulls the stomach up and squashes the left lung');
  };
  // the diaphragm is whole. palsy: the left half does not contract and is sucked up with each breath in. acs: a tight abdomen pushes both halves up
  A.diaphup = (G, p) => {
    G.bg('#16141a', '#060508');
    const c = G.ctx, acs = p.k === 'acs', f = G.k(.6, 3), rr = acs ? 24 : 26, b = Math.sin(G.turn('chest', rr / 60) * TAU), P = c.createLinearGradient(0, 420, 0, 600);
    G.chest({rr, dia: 0, heart: 0, r: {k: acs ? 1 - .12 * f : 1}, l: {k: 1 - (acs ? .14 : .2) * f}});
    // dome of each half: s = -1 the patient's right (screen left). Breathing in moves a working half down and a paralyzed half up
    const dome = s => { const lift = acs ? 62 * f : s > 0 ? 84 * f : 0, go = acs ? 3 * b : s > 0 ? -13 * b * f + 8 * b * (1 - f) : 10 * b; return 466 - lift + go; }, edge = s => { c.moveTo(500 + s * 262, 566); c.bezierCurveTo(500 + s * 246, dome(s) - 14, 500 + s * 78, dome(s) - 34, 500 + s * 16, 534 - (acs ? 26 * f : s > 0 ? 18 * f : 0)); };
    P.addColorStop(0, '#5a2426'); P.addColorStop(1, '#2c1214');
    for (const s of [-1, 1]) { c.save(); c.beginPath(); edge(s); c.lineTo(500 + s * 16, 620); c.lineTo(500 + s * 262, 620); c.closePath(); c.fillStyle = P; c.fill(); c.clip(); if (s < 0) G.art('liver', 366, 600 - (acs ? 40 * f : 0), 280); else if (acs) { G.art('stomach', 600, 560 - 30 * f, 170); } else G.art('stomach', 632, 588 - 74 * f - 10 * b * f, 190); if (acs) for (let i = 0; i < 7; i++) { G.blobPath(500 + s * (40 + i * 34), 590 - (i % 2) * 34 * f, 30, 24, i, .06); c.fillStyle = '#d99a8c'; c.fill(); c.strokeStyle = '#8a4a44'; c.lineWidth = 3; c.stroke(); } c.restore(); }
    // squashed, airless base above the raised half
    for (const s of acs ? [-1, 1] : [1]) { c.save(); c.globalAlpha *= .8 * f; c.beginPath(); edge(s); c.lineTo(500 + s * 30, 496 - (acs ? 40 : 66)); c.bezierCurveTo(500 + s * 90, dome(s) - 74, 500 + s * 220, dome(s) - 60, 500 + s * 256, 520); c.closePath(); c.fillStyle = '#5a2c3c'; c.fill(); c.restore(); }
    for (const s of [-1, 1]) { const dead = !acs && s > 0 ? f : 0; for (const [w, q] of [[24, '#4a1714'], [18, G.mix('#b2463c', '#8d7a80', dead)], [5, G.mix('#e58a78', '#b9a8ac', dead)]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); edge(s); c.stroke(); } }
    G.art('heart', 522 - (acs ? 0 : 10 * f), 392 - (acs ? 34 * f : 12 * f), 172);
    if (!acs) for (const s of [-1, 1]) {   // the two phrenic nerves, from the neck along the sac of the heart
      const N = u => { const v = 1 - u; return [500 + s * (v * v * v * 74 + 3 * v * v * u * 40 + 3 * v * u * u * (s > 0 ? 104 : 74) + u * u * u * 116), v * v * v * -10 + 3 * v * v * u * 170 + 3 * v * u * u * 330 + u * u * u * (dome(s) + 6)]; };
      c.lineCap = 'round'; for (const [w, q] of [[11, '#5a4210'], [7, '#ffd95a']]) { c.strokeStyle = s > 0 && w === 7 ? G.mix('#ffd95a', '#a89a7a', 0) : q; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = N(i / 40); if (s > 0 && w === 7 && i === 24) { c.stroke(); c.strokeStyle = G.mix('#ffd95a', '#7f776c', f); c.beginPath(); } i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
      G.flow(4, 6 + s, u => N(s > 0 ? u * (1 - .42 * f) : u), .5, (x, y) => G.dot(x, y, 7, '#fff2b0', 14)); if (s > 0) { const [x, y] = N(.6); G.glow(x, y, 44, '#8fd0ff', .55 * f); c.strokeStyle = '#bfe6ff'; c.lineWidth = 5; c.globalAlpha = f; c.beginPath(); c.moveTo(x - 13, y - 13); c.lineTo(x + 13, y + 13); c.moveTo(x + 13, y - 13); c.lineTo(x - 13, y + 13); c.stroke(); c.globalAlpha = 1; } }
    if (acs) { for (const x of [350, 650]) G.arrow(x, 610, x, 548, '#ffb36a', 9); if (G.lab) { lbl(G, 650, dome(1) - 6, 'Both halves pushed up', 880, 250, G.k(1, 2)); lbl(G, 640, 440, 'Lung bases squashed airless', 880, 150, G.k(2, 3)); lbl(G, 470, 585, 'Swollen bowel, high pressure', 120, 520, G.k(1.5, 2.5)); } }
    else { G.arrow(350, 500 + 8 * b, 350, 500 + (b > 0 ? 44 : -30) * Math.abs(b), '#7fe8a0', 8); G.arrow(690, 446 - 8 * b, 690, 446 - (b > 0 ? 44 : -30) * Math.abs(b), '#ff9a7a', 8);
      if (G.lab) { const n = [606, 246]; lbl(G, n[0] - 8, n[1] - 4, 'Left phrenic nerve hurt by cold and stretch', 870, 130, G.k(1, 2)); lbl(G, 720, dome(1) + 6, 'Left half: whole, but paralyzed. It stands high', 880, 540, G.k(1.6, 2.6)); lbl(G, 330, 480, 'Right half pulls down', 110, 540, G.k(2, 3)); lbl(G, 640, dome(1) - 46, 'Base of the left lung collapsed', 880, 270, G.k(2.6, 3.6)); } }
    G.title(p.title || (acs ? 'The swollen abdomen pushes the whole diaphragm up' : 'The left half of the diaphragm is paralyzed: each breath in sucks it up'));
  };
  const redcell = (G, x, y, r, col) => { const c = G.ctx, g = c.createRadialGradient(x, y, r * .08, x, y, r); g.addColorStop(0, G.mix(col, '#20040a', .35)); g.addColorStop(.4, G.mix(col, '#20040a', .12)); g.addColorStop(.72, G.mix(col, '#ffffff', .16)); g.addColorStop(.93, col); g.addColorStop(1, G.mix(col, '#20040a', .5)); G.blobPath(x, y, r, r * .93, 3, .015); c.fillStyle = g; c.fill(); c.strokeStyle = G.mix(col, '#ffffff', .3); c.lineWidth = 3; c.stroke(); };
  // hemoglobin: four folded chains, each holding a flat ring with iron in the middle
  const hemo = (G, x, y, r, sites) => { const c = G.ctx; for (let i = 0; i < 4; i++) { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1, px = x + sx * r * .5, py = y + sy * r * .46, col = i === 0 || i === 3 ? '#d98a9a' : '#a9a0dc'; G.blobPath(px, py, r * .54, r * .5, i * 2, .1); const g = c.createRadialGradient(px - r * .2, py - r * .2, 2, px, py, r * .6); g.addColorStop(0, G.mix(col, '#ffffff', .45)); g.addColorStop(1, G.mix(col, '#30102a', .3)); c.fillStyle = g; c.fill(); c.lineCap = 'round'; for (const [w, q] of [[r * .1, G.mix(col, '#30102a', .4)], [r * .055, G.mix(col, '#ffffff', .35)]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, m = .36 + .1 * Math.sin(a * 5 + i); c.lineTo(px + Math.cos(a) * r * m, py + Math.sin(a) * r * m * .92); } c.stroke(); } const hx = x + sx * r * .56, hy = y + sy * r * .5; c.save(); c.translate(hx, hy); c.fillStyle = '#7a1a2a'; c.strokeStyle = '#ffb0a0'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(Math.cos(k * TAU / 8) * r * .2, Math.sin(k * TAU / 8) * r * .2); c.closePath(); c.fill(); c.stroke(); c.restore(); const [sym, sc] = sites[i]; G.ion(hx, hy, sym, sc, r * .125); } };
  A.toxic_co = (G, p) => {
    G.bg('#1c1416', '#070506');
    const f = G.k(.5, 5);
    if (p.met) {
      redcell(G, 280, 310, 240, G.mix('#d02a3a', '#6a3a22', f)); hemo(G, 280, 310, 150, [0, 1, 2, 3].map(i => i / 4 < f ? ['Fe³⁺', '#c09a6a'] : ['O₂', '#7fd8ff']));
      G.flow(8, 3, u => [40 + u * 160, 130 + u * 120], .2, (x, y) => G.dot(x, y, 8, '#ffd34a', 8)); G.text(110, 110, 'Benzocaine', {fs: 15, col: '#ffe9a0'});
      G.bar(620, 170, 46, 240, .86, '#ff9a6a', 'SpO₂ 86%'); G.bar(740, 170, 46, 240, .95, '#7fd8ff', 'PaO₂ 312'); G.bar(860, 170, 46, 240, .34 * f, '#b08a60', 'MetHb 34%');
      if (G.lab) { lbl(G, 260, 300, 'Ferric iron holds no oxygen: brown blood', 230, 520, G.k(1, 2)); lbl(G, 763, 250, 'Low saturation, high PaO₂: the clue', 760, 520, G.k(2, 3)); }
      G.title(p.title || 'Methemoglobin: the oxidized iron cannot carry oxygen, although the lungs are normal'); return;
    }
    redcell(G, 270, 316, 236, G.mix('#c8242c', '#e8203a', f)); hemo(G, 270, 316, 148, [0, 1, 2, 3].map(i => i / 4 < f ? ['CO', '#ff4aa0'] : ['O₂', '#7fd8ff'])); G.flow(8, 3, u => [20 + u * 220, 110 + u * 120], .2, (x, y) => G.ion(x, y, 'CO', '#ff4aa0', 13));
    // a mitochondrion cut open: outer coat, folded inner membrane with the oxidase that cyanide jams
    const c = G.ctx, X = 750, Y = 310; c.save(); c.translate(X, Y); c.rotate(-.12); const bod = (a, b) => { c.beginPath(); c.roundRect(-a, -b, 2 * a, 2 * b, b); }; bod(222, 138); let mg = c.createLinearGradient(0, -138, 0, 138); mg.addColorStop(0, '#f0a878'); mg.addColorStop(1, '#8a3a1e'); c.fillStyle = mg; c.fill(); c.strokeStyle = '#5e2412'; c.lineWidth = 4; c.stroke(); bod(206, 122); c.fillStyle = '#f7d2b0'; c.fill(); bod(198, 114); c.fillStyle = '#c0603a'; c.fill(); c.save(); c.clip(); for (let i = 0; i < 9; i++) { const x = -176 + i * 44, d = i % 2 ? 1 : -1; c.lineCap = 'round'; for (const [w, q] of [[27, '#7a2e16'], [22, '#f7d2b0'], [10, '#9a4626']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x, d * 134); c.bezierCurveTo(x + 8, d * 60, x - 8, 0, x + 4, -d * 56); c.stroke(); } } c.restore(); for (let i = 0; i < 8; i++) { const x = -154 + i * 44, y = (i % 2 ? 1 : -1) * 34, bad = p.cn && i / 8 < f; G.dot(x + 14, y, 12, bad ? '#7a7f8a' : '#5fd0a0', bad ? 0 : 7); if (bad) G.ion(x + 14, y - 20, 'CN', '#b0ff6a', 12); else G.dot(x + 14 + 24 * ((G.t * .8 + i * .3) % 1), y + 22, 5, '#ffe066', 6); } c.restore();
    if (G.lab) { lbl(G, 260, 300, 'CO binds hemoglobin 200x tighter than O₂: cherry-red blood, normal-looking SpO₂', 300, 520, G.k(1, 2)); if (p.cn) lbl(G, 720, 300, 'Cyanide blocks mitochondrial cytochrome oxidase: cells cannot use O₂ (high lactate)', 700, 100, G.k(2, 3)); }
    G.title(p.title || 'Smoke: carbon monoxide steals hemoglobin and cyanide poisons the mitochondria');
  };
  A.upper_airway = (G, p) => {
    G.bg('#161a20', '#060709');
    const f = G.k(.5, 5), k = p.kind || 'epig'; G.throat({epi: k === 'epig' ? f : k === 'angio' ? .5 * f : 0, cords: k === 'epig' ? .2 * f : f, ton: k === 'angio' ? f : 0, back: k === 'angio' ? .7 * f : 0});
    G.flow(18, 2, u => G.along(G.throatway(0), u), .22 * (1 - .7 * f), (x, y) => G.dot(x, y, 5, '#bfe8ff', 4, .85));
    G.screen(690, 170, 280, 150, u => Math.sin(u * TAU * 3 - G.t * 4) * (.3 + .6 * f) * (Math.sin(u * TAU * 40) * .5 * f + 1 - .5 * f), 'Sound of the breath'); G.text(830, 350, f > .5 ? 'Stridor: high-pitched noise breathing in' : 'Air flow', {fs: 16}); G.bar(810, 390, 40, 150, 1 - .82 * f, f > .6 ? '#ff7a6a' : '#5fd0ff', 'Opening left');
    if (G.lab) { const at = {epig: [388, 350], stridor: [360, 462], angio: [300, 300]}[k] || [360, 462]; lbl(G, ...at, {epig: 'Swollen cherry-red epiglottis', stridor: (p.lb || 'Swollen vocal cords after the tube'), angio: 'Tongue and larynx swell'}[k] || 'Swelling', 180, 520, G.k(1, 2)); }
    G.title(p.title || 'Upper airway swelling: resistance rises with the 4th power of narrowing (Poiseuille), so a little more swelling can close it');
  };
  A.fibrosis = (G, p) => {
    G.bg('#1a1a1e', '#07070a'); LF(G);
    const f = G.k(.5, 5);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105 - 25 * f, {thick: .3 + .9 * f, wall: '#c8a8a0', seed: i, amp: .015}));
    G.ctx.save(); G.ctx.strokeStyle = 'rgba(230,220,200,.6)'; G.ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { G.ctx.beginPath(); const x = 80 + i * 50; G.ctx.moveTo(x, 340); G.ctx.quadraticCurveTo(x + 20, 370 - 30 * f, x + 40, 340); G.ctx.stroke(); } G.ctx.restore();
    cap(G, 430, 24, x => (x - 40) / (900 + 1500 * f));
    o2(G, 500, 220, 500, 420, 3, .08, .7);
    if (G.lab) { lbl(G, 500, 250, 'Scar (collagen) thickens the wall: O₂ diffuses slowly', 520, 110, G.k(1, 2)); lbl(G, 780, 250, 'Stiff, small lungs: fast, shallow breaths', 820, 540, G.k(2, 3)); }
    G.title(p.title || 'Pulmonary fibrosis: repeated injury heals with scar; the lungs stiffen and the barrier thickens, so oxygen falls with exercise');
  };
  A.granuloma = (G, p) => {
    G.bg('#1c1a16', '#070605');
    const f = G.k(.5, 5), c = G.ctx;
    LF(G, 600); c.fillStyle = '#c9a894'; G.blobPath(500, 320, 262, 226, 2, .06); c.fill(); for (let q = 0; q < 3; q++) { const n = 20 + q * 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + q, R = 132 + q * 40; c.save(); c.translate(500 + Math.cos(a) * R * 1.12, 320 + Math.sin(a) * R * .96); c.rotate(a + Math.PI / 2); G.cell(0, 0, 25, 15, {fill: q < 2 ? '#e0c0aa' : '#d0a8b8', edge: '#8a6a58', nr: .42, seed: i + q * 9}); c.restore(); } }
    for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + G.t * .02, R = 250 + 12 * Math.sin(i * 5); G.dot(500 + Math.cos(a) * R * 1.1, 320 + Math.sin(a) * R * .94, 11, '#5a3a9a'); }
    c.fillStyle = G.mix('#e8e0c0', '#1b2d3a', f); G.blobPath(500, 320, 110, 90, 4, .1); c.fill();
    G.swarm(14, 5, 420, 250, 160, 140, (x, y, i) => { G.germ(x, y, 5, i, '#e0487a'); }, 4);
    if (G.lab) { lbl(G, 500, 320, f > .5 ? 'Caseous center liquefies and empties into a bronchus: a cavity full of bacilli' : 'Cheese-like (caseous) necrosis', 500, 90); lbl(G, 680, 380, 'Macrophages and T cells wall it off (granuloma)', 760, 550); }
    G.title(p.title || 'Tuberculosis: macrophages wall the bacilli into granulomas; when immunity wanes the center liquefies and coughs out (infectious)');
  };
  A.vent_tube = (G, p) => {
    G.bg('#141a20', '#05070a');
    const c = G.ctx, f = G.k(.5, 4), k = p.kind || 'disp', back = p.fixup ? 1 - f : f, tipY = k === 'disp' ? 360 - 400 * back : 360, X = 400, out = k === 'disp' && back > .55;
    // windpipe and gullet cut open, large
    c.fillStyle = '#7a3a36'; c.fillRect(0, 0, 640, 600); G.tissue(0, 0, 640, 600, '#9a564e', 5, 90, .8); for (const [w, q] of [[78, '#8a3a38'], [66, '#cf8378'], [20, '#4a171b']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(560, -10); c.lineTo(566, 610); c.stroke(); }
    G.tree([[[[X, -30], [X, 200], [X, 440]], 58], [[[X, 400], [X - 30, 470], [X - 170, 630]], 46], [[[X, 400], [X + 30, 470], [X + 150, 630]], 40]], {wall: '#e0a59b'}); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { c.fillStyle = '#c3dadd'; c.strokeStyle = '#6d8f96'; c.lineWidth = 2; c.beginPath(); c.roundRect(X + s * 88 - 10, 12 + i * 47, 20, 30, 9); c.fill(); c.stroke(); }
    if (tipY > 0) { const g = c.createLinearGradient(X - 30, 0, X + 30, 0); g.addColorStop(0, '#9fb8c6'); g.addColorStop(.3, '#f6fbfe'); g.addColorStop(1, '#8aa5b4'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 29, -10); c.lineTo(X + 29, -10); c.lineTo(X + 29, tipY - 14); c.lineTo(X - 29, tipY + 16); c.fill(); c.fillStyle = 'rgba(60,96,116,.5)'; c.fillRect(X - 17, -10, 34, tipY); c.fillStyle = '#3a78b8'; c.fillRect(X + 20, -10, 3, tipY); const cu = k === 'cuff' ? 1 - .7 * f : 1; for (const s of [-1, 1]) { c.fillStyle = 'rgba(196,232,252,.72)'; c.strokeStyle = '#f0faff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X + s * (29 + 17 * cu), tipY - 74, 20 * cu, 42, 0, 0, TAU); c.fill(); c.stroke(); } }
    if (k === 'cuff') G.flow(20, 3, u => [X + (u * 57 % 1 > .5 ? 1 : -1) * 54 + Math.sin(u * 30) * 5, tipY - 40 - u * 330], .4 * f, (x, y) => G.dot(x, y, 5, '#bfe8ff', 4)); if (k === 'obst') { G.blobPath(X, 210, 20 * f + 3, 58 * f + 3, 2, .16); const g = c.createRadialGradient(X - 6, 190, 2, X, 210, 60); g.addColorStop(0, '#fbf7cf'); g.addColorStop(1, '#b0a24e'); c.fillStyle = g; c.fill(); }
    const ok = k === 'equip' ? 1 : k === 'disp' ? 1 - back : k === 'obst' ? 1 - .7 * f : k === 'cuff' ? 1 - .5 * f : 1; if (ok > .3) G.flow(Math.round(16 * ok), 6, u => [X + Math.sin(u * 20) * 10 - (u > .8 ? (u - .8) * 400 : 0), u * 440 + (u > .8 ? (u - .8) * 300 : 0)], .35, (x, y) => G.dot(x, y, 5, '#bfe8ff', 4, .9));
    G.screen(680, 130, 290, 150, u => { const ph = (u * 3 + G.t * .25) % 1; return (ph > .2 && ph < .6 ? 1 : ph > .6 && ph < .66 ? 1 - (ph - .6) / .06 : 0) * ok * .95; }, 'EtCO₂ waveform'); G.text(566, 560, 'Esophagus', {fs: 15}); if (k === 'equip') G.text(825, 350, 'O₂ supply: ' + (f > .5 ? '0 psi' : 'falling'), {fs: 24, w: 800, col: '#ff7a6a'});
    const LL = {disp: 'Tube pulled out of the trachea: no breath sounds, no CO₂ trace', obst: 'Secretions block the tube: peak pressure alarms, low volumes', cuff: 'Cuff leaks: air escapes up past the tube (gurgle, low exhaled volume)', equip: 'Equipment: no oxygen reaching the patient'};
    if (G.lab) lbl(G, X, k === 'obst' ? 200 : Math.max(20, tipY - 30), LL[k], 820, 460, G.k(1, 2));
    G.title(p.title || 'DOPE: Displaced tube, Obstruction, Pneumothorax, Equipment: off the vent and bag by hand while you check each one');
  };
  A.balance = (G, p) => {
    G.bg('#181214', '#070506');
    const f = G.k(.5, 5), c = G.ctx, load = p.fail ? .4 + .45 * f : .45, cap = p.fail ? .6 - .12 * f : .55 + .25 * f, rr = p.fail ? 18 + 20 * f : 18, b = Math.sin(G.turn('wn', rr / 60) * TAU), amp = p.fail ? .4 : 1;
    // the chest working on its own: lungs, heart and the diaphragm that has to carry the load
    c.save(); c.translate(-128, 10); c.scale(.97, .97); G.chest({rr, br: b * amp, r: {k: 1}, l: {k: 1}}); c.restore();
    c.save(); c.lineCap = 'round'; for (const s of [-1, 1]) { const y = 520 + 11 * b * amp, x0 = 357, x1 = 357 + s * 236; for (const [w, q] of [[30, '#4a1210'], [25, G.mix('#b8443c', '#7a4a5a', p.fail ? f * .8 : 0)], [3, 'rgba(255,200,180,.55)']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y + 6); c.quadraticCurveTo(357 + s * 120, y - 62, x1, y + 48); c.stroke(); } for (let i = 1; i < 12; i++) { const u = i / 12, x = x0 + (x1 - x0) * u, yy = y + 6 - 124 * u * (1 - u) + 42 * u * u; c.strokeStyle = 'rgba(255,196,176,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, yy - 10); c.lineTo(x + s * 5, yy + 10); c.stroke(); } } c.restore();
    G.bar(700, 150, 74, 270, load, '#ff9a7a', ''); G.bar(850, 150, 74, 270, cap, '#5fe08a', ''); G.text(737, 440, 'Load', {fs: 19, w: 800, col: '#ffb8a0'}); G.text(887, 440, 'Strength', {fs: 19, w: 800, col: '#a8f0c0'}); G.text(737, 466, 'stiff lungs, CO₂', {fs: 13, col: '#ffb8a0'}); G.text(887, 466, 'muscle, drive', {fs: 13, col: '#a8f0c0'});
    G.readout(650, 500, 330, [[p.fail ? 'RSBI (rate / breath size in L) above 105: likely to fail' : 'RSBI (rate / breath size in L) under 105: likely to succeed', p.fail ? '#ff9a8a' : '#a8f0c0']], 15);
    if (G.lab) { G.label(357 + 120, 494, p.fail ? 'Diaphragm tires' : 'Diaphragm pulls down', 500, 575, {}); G.label(250, 250, p.fail ? 'Fast, small breaths' : 'Calm, deep breaths', 80, 60, {}); }
    G.title(p.title || 'Weaning works when the breathing muscles can carry the load without the ventilator');
  };
  // V/Q: what the disease does to oxygen (step 3)
  A.vq = (G, p) => {
    G.bg('#121c24', '#05090d'); LF(G, 430);
    const m = p.mode || 'shunt', f = G.k(.3, 3), c = G.ctx;
    const unit = (x, air, blood, label) => {
      alv(G, x, 215, 128, {fill: air ? 0 : .95, fc: p.fc || 'rgba(225,200,110,.88)', col: air === 'col' ? .6 : 0, seed: x, amp: air ? .05 : .01});
      G.tube(x - 150, x + 150, 380, blood ? 22 : 8, {wall: '#b5555f', lum: blood ? '#3a1218' : '#1a0c10', wt: 6});
      if (blood) G.flow(9, x, u => [x - 150 + u * 300, 380], .12, (xx, yy, i, u) => G.rbc(xx, yy, 11, i, G.mix(BLUE, RED, air === true ? u * 1.8 : 0)));
      if (air === true && blood) o2(G, x, 190, x, 370, 3, .3);
      G.text(x, 470, label, {fs: 16, w: 700, col: '#dfe9f0'});
    };
    if (m === 'shunt') { unit(270, true, true, 'Normal: V/Q ≈ 1'); unit(730, false, true, 'Shunt: blood, no air'); }
    else if (m === 'dead') { unit(270, true, true, 'Normal: V/Q ≈ 1'); unit(730, true, false, 'Dead space: air, no blood'); }
    else if (m === 'low') { unit(270, true, true, 'Normal'); unit(730, 'col', true, 'Low V/Q: narrowed airway, little air'); }
    else if (m === 'diff') { unit(270, true, true, 'Normal'); alv(G, 730, 215, 128, {thick: 1, seed: 7}); G.tube(580, 880, 380, 22, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(9, 3, u => [580 + u * 300, 380], .12, (xx, yy, i, u) => G.rbc(xx, yy, 11, i, G.mix(BLUE, RED, u * .7))); G.text(730, 470, 'Diffusion: thick barrier', {fs: 16, w: 700}); }
    else if (m === 'hypo') { [270, 500, 730].forEach((x, i) => { alv(G, x, 215, 104, {rr: 5, amp: .02, seed: i}); G.tube(x - 100, x + 100, 380, 18, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(6, x, u => [x - 100 + u * 200, 380], .12, (xx, yy, k, u) => G.rbc(xx, yy, 10, k, G.mix(BLUE, RED, u * 1.1))); G.swarm(8, x, x - 60, 160, 120, 110, (a, b) => G.ion(a, b, 'CO₂', '#ffb060', 8), 4); }); G.text(500, 470, 'Too little fresh air for every unit: CO₂ builds up, O₂ falls with it', {fs: 16, w: 700}); }
    else { unit(500, true, true, 'Matched air and blood: V/Q ≈ 1'); }
    const Lm = {shunt: ['Extra O₂ helps little: shunted blood never meets it', 'Fix: open the alveoli (PEEP, drain, antibiotics, diuretic)'], dead: ['O₂ usually falls modestly; CO₂ rises if minute ventilation cannot rise', 'EtCO₂ drops far below PaCO₂'], low: ['Extra O₂ helps a lot here', 'Fix: open the airways (bronchodilator)'], diff: ['Worse with exercise: less time in the capillary', 'Extra O₂ helps'], hypo: ['A–a gradient stays normal', 'Fix: more ventilation (stimulus, reversal, NIV)'], none: ['Normal A–a gradient', '']}[m] || [];
    if (G.lab) Lm.forEach((s, i) => s && G.text(500, 520 + i * 26, s, {fs: 15, a: G.k(1 + i, 2 + i), col: i ? '#a8f0c0' : '#ffd7a8'}));
    G.title(p.title || 'What it does to gas exchange');
  };
  // the chest X-ray with today's finding appearing
  // The chest X-ray step: a real film with this case's findings added (cxrreal.js). The clean film shows first and the
  // findings fade in. The drawn film below is only what shows until the real scans have loaded.
  A.cxr = (G, p) => {
    const F = window.LungCXR && window.LungCXR.film(p);
    if (!F) return cxrDrawn(G, p);
    G.bg('#000', '#000');
    const c = G.ctx, f = G.k(.8, 3.2), S = 540, x0 = 230, y0 = 54, k = S / 420;
    c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(F.base, x0, y0, S, S); if (!F.plain) { c.globalAlpha = f; c.drawImage(F.cv, x0, y0, S, S); } c.restore();
    G.text(x0 + 34, y0 + 72, 'R', {fs: 24, w: 800, col: '#f2f2f2', al: 'left'});
    G.text(x0 + S / 2, y0 + S - 30, F.plain ? 'Real chest X-ray' : 'Real chest X-ray, this patient\'s findings added', {fs: 12, col: '#9fb0bd'});
    if (G.lab && p.note) { const q = F.at || [210, 200]; G.label(x0 + q[0] * k, y0 + q[1] * k, p.note, p.note.length > 36 ? 500 : q[0] < 210 ? 120 : 880, p.note.length > 36 ? 42 : 300, {a: G.k(1.5, 2.5)}); }
    G.title(p.title || 'Chest X-ray');
  };
  function cxrDrawn(G, p) {
    G.bg('#000', '#000');
    chestXR(G, p);
    const f = G.k(.6, 3), c = G.ctx;
    (p.cons || []).forEach(k => xrPatch(G, k, f, 'cons'));
    (p.ggo || []).forEach(k => xrPatch(G, k, f, 'ggo'));
    if (p.batwing) { c.save(); c.globalAlpha = f; for (const s of [-1, 1]) { const g = c.createRadialGradient(500 + s * 110, 300, 10, 500 + s * 110, 300, 150); g.addColorStop(0, 'rgba(230,230,230,.85)'); g.addColorStop(1, 'rgba(200,200,200,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(500 + s * 120, 300, 150, 120, 0, 0, TAU); c.fill(); } c.restore(); }
    if (p.eff != null) for (const s of [].concat(p.eff)) { const x = s ? 640 : 340; c.save(); c.globalAlpha = f; c.fillStyle = 'rgba(235,235,235,.95)'; c.beginPath(); c.moveTo(x - 160, 600); c.lineTo(x - 160, 470 - 120 * (p.effBig || .6)); c.quadraticCurveTo(x, 470 - 70 * (p.effBig || .6), x + 160, 430 - 20 * (p.effBig || .6)); c.lineTo(x + 160, 600); c.fill(); c.restore(); }
    if (p.ptx != null) { const x = p.ptx ? 690 : 310, s = p.ptx ? 1 : -1; c.save(); c.globalAlpha = f; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x + s * 50, 300, 110, 220, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(240,240,240,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x - s * 10, 320, 70, 150, 0, 0, TAU); c.stroke(); c.restore(); }
    if (p.wedge != null) { c.save(); c.globalAlpha = f; c.fillStyle = 'rgba(230,230,230,.8)'; c.beginPath(); c.moveTo(p.wedge ? 760 : 240, 460); c.lineTo(p.wedge ? 800 : 200, 400); c.lineTo(p.wedge ? 820 : 180, 480); c.fill(); c.restore(); }
    if (p.cavity != null) { const [x, y] = LP[p.cavity]; c.save(); c.globalAlpha = f; c.strokeStyle = 'rgba(240,240,240,.95)'; c.lineWidth = 8; c.beginPath(); c.arc(x, y - 30, 34, 0, TAU); c.stroke(); c.fillStyle = 'rgba(240,240,240,.7)'; c.fillRect(x - 32, y - 26, 64, 28); c.restore(); }
    if (p.mass != null) { const [x, y] = LP[p.mass]; c.save(); c.globalAlpha = f; c.fillStyle = 'rgba(235,235,235,.95)'; G.blobPath(x + 40, y + 30, 40, 36, 3, .2); c.fill(); c.restore(); }
    if (p.collapse != null) xrPatch(G, p.collapse, f, 'cons');
    if (p.lines) { c.save(); c.globalAlpha = f * .8; c.strokeStyle = '#ddd'; c.lineWidth = 2; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(500 + s * 300, 420 + i * 12); c.lineTo(500 + s * 270, 420 + i * 12); c.stroke(); } c.restore(); }
    if (p.ett) { c.save(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(500, 40); c.lineTo(500 - (p.ett === 'deep' ? 60 : 0), p.ett === 'deep' ? 300 : 180); c.stroke(); c.restore(); }   // deep = right main bronchus, which is on the LEFT of the picture
    G.text(170, 70, 'R', {fs: 26, w: 800, col: '#eee', al: 'left'});
    if (G.lab && p.note) G.label(500, 300, p.note, 500, 560, {a: G.k(1.5, 2.5)});
    G.title(p.title || 'Chest X-ray');
  }
  // ---------------------------------------------------------------- treatment animations
  A.tx_o2 = (G, p) => {
    G.bg('#142030', '#05090e');
    const d = p.dev || 'nc', f = G.k(.5, 4), fio2 = {nc: 32, venturi: 28, nrb: 80, hfnc: 60, bvm: 100, hbo: 100, o2down: 28}[d] || 40;
    const DEV = {nc: 'Nasal cannula: 1 to 6 L/min', venturi: 'Venturi mask: a fixed 24 to 60%', nrb: 'Non-rebreather mask: 10 to 15 L/min', hfnc: 'High-flow nasal cannula: up to 60 L/min, warmed', bvm: 'Bag-valve-mask: 15 L/min, 100%', hbo: 'Hyperbaric chamber: 2 to 3 atmospheres', o2down: 'Venturi mask turned down: 24 to 28%'};
    CaseWalk.bed(G, 290, 440, .8, {rr: 22 - 6 * f, spo2: 84 + 10 * f, o2: d === 'hfnc' || d === 'nc' ? d : d === 'venturi' || d === 'o2down' ? 'mask' : d === 'bvm' ? 'bvm' : 'nrb', posture: 'semi'});
    G.flow(14, 2, u => [110 + u * 110, 215 + u * 185], .5, (x, y) => G.ion(x, y, 'O₂', '#7fd8ff', 9, f));
    // the same air sac twice: on room air, and with this device. More oxygen in the sac, redder blood leaving
    const sac = (x, n, red) => { alv(G, x, 205, 84, {seed: 2}); G.swarm(n, 3, x - 58, 155, 116, 100, (a, b) => G.ion(a, b, 'O₂', '#7fd8ff', 9), 6);
      G.tube(x - 100, x + 100, 345, 19, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(7, 5, u => [x - 100 + u * 200, 345], .12, (a, b, i, u) => G.rbc(a, b, 10, i, G.mix(BLUE, RED, Math.min(1, u * red)))); };
    sac(650, 4, .55); sac(880, Math.round(4 + 12 * f * fio2 / 60), .55 + 1.3 * f);
    if (G.lab) { G.text(650, 96, 'Room air: 21%', {fs: 16, col: '#ffb04a', w: 800}); G.text(880, 96, 'Device: about ' + fio2 + '%', {fs: 16, col: '#5fe08a', w: 800});
      G.text(650, 386, 'Blood leaves still dark', {fs: 14, col: '#cfe0ec'}); G.text(880, 386, 'Blood leaves red', {fs: 14, col: '#cfe0ec'}); G.text(250, 96, DEV[d] || '', {fs: 16, col: '#7fd8ff', w: 800}); }
    G.readout(580, 450, 380, [[`FiO₂ ≈ ${fio2}%`, '#7fd8ff'], [p.note || '', '#cfe0ec']], 16);
    if (d === 'hbo') G.text(780, 536, 'CO half-life: about 300 min on room air, about 20 min here', {fs: 15, col: '#ffe9a0', box: [566, 512, 994, 562], top: 1});
    G.title(p.title || 'More oxygen in the alveoli means a bigger pressure gradient pushing it into the blood');
  };
  // oxygen goal: the FiO2 dial is turned down while the saturation settles inside the 92 to 96% band
  A.tx_o2goal = (G, p) => {
    G.bg('#142030', '#05090e');
    const c = G.ctx, f = G.k(1.2, 5), f0 = p.f0 || 80, f1 = p.f1 || 65, s0 = p.s0 || 99, s1 = p.s1 || 95, fi = f0 + (f1 - f0) * f, sp = s0 + (s1 - s0) * f;
    // the dial: 21 to 100%, the pointer travels down
    const dx = 235, dy = 330, R = 150, ang = v => Math.PI * .75 + (v - 21) / 79 * Math.PI * 1.5;
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#243646'; c.lineWidth = 26; c.beginPath(); c.arc(dx, dy, R, ang(21), ang(100)); c.stroke(); c.strokeStyle = '#ff8a6a'; c.globalAlpha = .55; c.beginPath(); c.arc(dx, dy, R, ang(60), ang(100)); c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#7fd8ff'; c.beginPath(); c.arc(dx, dy, R, ang(21), ang(fi)); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(dx + Math.cos(ang(f0)) * (R - 26), dy + Math.sin(ang(f0)) * (R - 26)); c.lineTo(dx + Math.cos(ang(f0)) * (R + 26), dy + Math.sin(ang(f0)) * (R + 26)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(dx, dy); c.lineTo(dx + Math.cos(ang(fi)) * (R - 34), dy + Math.sin(ang(fi)) * (R - 34)); c.stroke(); c.fillStyle = '#cfe0ec'; c.beginPath(); c.arc(dx, dy, 13, 0, TAU); c.fill(); c.restore();
    // the saturation scale: 85 to 100%, the goal band in green
    const bx = 640, by = 120, bw = 70, bh = 380, Y = v => by + bh * (1 - (v - 85) / 15);
    c.save(); c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(bx, by, bw, bh); c.fillStyle = 'rgba(255,138,106,.35)'; c.fillRect(bx, Y(100), bw, Y(96) - Y(100)); c.fillStyle = 'rgba(95,224,138,.45)'; c.fillRect(bx, Y(96), bw, Y(92) - Y(96)); c.fillStyle = 'rgba(255,176,74,.3)'; c.fillRect(bx, Y(92), bw, Y(85) - Y(92)); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.strokeRect(bx, by, bw, bh);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx - 6, Y(sp)); c.lineTo(bx - 30, Y(sp) - 13); c.lineTo(bx - 30, Y(sp) + 13); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, Y(sp)); c.lineTo(bx + bw, Y(sp)); c.stroke(); c.restore(); G.taken(bx - 40, by - 30, bw + 80, bh + 60);
    if (G.lab) {
      G.text(dx, dy + 62, 'FiO₂ ' + Math.round(fi) + '%', {fs: 30, col: '#7fd8ff', w: 800, raw: 1}); G.text(dx, 132, 'Oxygen dial on the ventilator', {fs: 16, col: '#cfe0ec', w: 700}); G.text(dx, dy + R + 44, 'Turned down from ' + f0 + '% in small steps', {fs: 15, col: '#cfe0ec'}); G.text(dx, dy + R + 68, 'Above 60% for long, oxygen itself injures the lung', {fs: 14, col: '#ff9a7a'});
      G.text(bx + bw / 2, by - 18, 'SpO₂', {fs: 16, col: '#cfe0ec', w: 700, raw: 1}); for (const v of [85, 92, 96, 100]) G.text(bx + bw + 10, Y(v), v + '%', {fs: 14, col: v === 92 || v === 96 ? '#5fe08a' : '#9fb0be', al: 'left', raw: 1});
      G.text(bx - 40, Y(sp), Math.round(sp) + '%', {fs: 22, col: '#fff', w: 800, al: 'right', raw: 1});
      G.text(860, Y(98), 'Over 96%: more oxygen than needed', {fs: 14, col: '#ff9a7a', box: [770, Y(100), 996, Y(96)], top: 1}); G.text(860, Y(94), 'Goal 92 to 96%', {fs: 17, col: '#5fe08a', w: 800, box: [770, Y(96), 996, Y(92)], top: 1}); G.text(860, Y(88.5), 'Under 92%: too little reaches the tissues', {fs: 14, col: '#ffb04a', box: [770, Y(92), 996, Y(85)], top: 1}); }
    G.title(p.title || 'Give only as much oxygen as he needs: turn the FiO₂ down until the SpO₂ rests between 92 and 96%');
  };
  // ---- treatments that used to share the generic drug picture: each shows the same structure before and with the treatment
  const two = (G, l, r) => { const c = G.ctx; c.save(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(500, 70); c.lineTo(500, 585); c.stroke(); c.restore(); if (G.lab) { G.text(250, 84, l, {fs: 18, col: '#ffb04a', w: 800}); G.text(750, 84, r, {fs: 18, col: '#5fe08a', w: 800}); } };
  const cap2 = (G, x, y, t, good) => { if (G.lab) G.text(x, y, t, {fs: 14.5, col: good ? '#5fe08a' : '#ffb04a', w: 700, box: [x - 225, y - 22, x + 225, y + 26], top: 1}); };
  // nitroglycerin: vein and artery widen, less blood dams up in the lungs, the air sac dries
  A.tx_ntg = (G, p) => {
    G.bg('#1a1418', '#08060a'); const f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { G.artery(x - 118, 200, 66, .5 - .44 * u, {cells: 10, seed: 3}); G.artery(x + 118, 200, 66, .72 - .6 * u, {cells: 10, seed: 6}); alv(G, x, 425, 72, {still: true, seed: 2, fill: .62 - .52 * u, fc: 'rgba(240,170,150,.7)'});
      if (G.lab) { G.text(x - 118, 292, 'Vein', {fs: 14, col: '#cfe0ec'}); G.text(x + 118, 292, 'Artery', {fs: 14, col: '#cfe0ec'}); } });
    two(G, 'Before', 'With nitroglycerin'); cap2(G, 250, 540, 'Tight vessels: blood dams up in the lungs and fluid fills the air sac', 0); cap2(G, 750, 540, 'Veins hold more blood, the heart pumps against less: the sac dries', 1);
    G.title(p.title || 'Nitroglycerin widens veins and arteries: less blood dams up in the lungs');
  };
  // inhaled nitric oxide or epoprostenol: the gas reaches only the sacs that get air, so only their arteries open
  A.tx_ino = (G, p) => {
    G.bg('#142030', '#05090e'); const f = G.k(1.2, 5.5), nm = p.gas || 'NO';
    [[250, 0], [750, f]].forEach(([x, u]) => { [[x - 116, 0], [x + 116, 1]].forEach(([sx, wet]) => { alv(G, sx, 220, 70, {still: true, seed: wet + 1, fill: wet ? .85 : 0, fc: 'rgba(240,170,150,.7)'});
        const h = wet ? 9 : 9 + 15 * u; G.tube(sx - 100, sx + 100, 350, h, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(wet ? 3 : Math.round(3 + 6 * u), 5 + wet, v => [sx - 100 + v * 200, 350], .12, (a, b, i, v) => G.rbc(a, b, 8, i, wet ? BLUE : G.mix(BLUE, RED, Math.min(1, v * 1.6))));
        if (!wet && u > .05) G.swarm(Math.round(9 * u), 3, sx - 48, 180, 96, 80, (a, b) => G.ion(a, b, nm, '#9fe0ff', 9), 6);
        if (G.lab) G.text(sx, 392, wet ? 'Flooded sac: no air, no gas' : u ? 'Working sac: artery opens' : 'Working sac', {fs: 13.5, col: '#cfe0ec', box: [sx - 108, 374, sx + 108, 420], top: 1}); }); });
    two(G, 'Before', 'With the inhaled gas'); cap2(G, 250, 540, 'Narrow lung arteries: high pressure for the right heart, blood passes flooded sacs', 0); cap2(G, 750, 540, 'Blood is steered to the sacs that have air: more oxygen, less pressure', 1);
    G.title(p.title || 'Inhaled pulmonary vasodilators reach only ventilated alveoli and open the arteries there');
  };
  // neuromuscular blocker: acetylcholine cannot reach its receptor, the muscle stops pulling against the ventilator
  A.tx_nmb = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const tw = (1 - u) * (Math.sin(G.t * 9) > .2 ? 1 : 0);
      G.blobPath(x, 150, 120, 36, 4, .05); c.fillStyle = '#e8d890'; c.fill(); c.strokeStyle = '#8a7430'; c.lineWidth = 3; c.stroke();
      c.save(); const w = 330 - 46 * tw, hh = 70 + 16 * tw; c.fillStyle = '#a8434b'; c.beginPath(); c.roundRect(x - w / 2, 262, w, hh, 18); c.fill(); c.strokeStyle = 'rgba(60,10,20,.55)'; c.lineWidth = 2; for (let i = 1; i < 22; i++) { const xx = x - w / 2 + i * w / 22; c.beginPath(); c.moveTo(xx, 266); c.lineTo(xx, 258 + hh); c.stroke(); } c.restore();
      for (let i = 0; i < 6; i++) { const rx = x - 125 + i * 50, blocked = u * 7 - i > 1; G.recep(rx, 258, -Math.PI / 2, blocked ? 1 : .2, '#8fa8e8', blocked ? '#ffd34a' : null); }
      G.flow(9, 3 + x, v => [x - 110 + (v * 7 % 1) * 220, 186 + (v * 3 % 1) * (52 - 30 * u)], .25, (a, b) => G.dot(a, b, 5, '#7fe8a0', 4));
      G.screen(x - 170, 400, 340, 96, v => { const q = (v * 3 + G.t * .3) % 1, base = q < .33 ? .85 : .1; return base + (1 - u) * (q > .5 && q < .62 ? .55 : q > .8 && q < .86 ? -.35 : 0); }, 'Airway pressure', '#ffe066'); });
    if (G.lab) { lbl(G, 250, 150, 'Nerve ending releases acetylcholine', 250, 212, G.k(.3, 1)); lbl(G, 750 - 125, 250, 'Cisatracurium sits on the receptor', 750, 212, G.k(2, 3)); G.text(250, 350, 'Muscle keeps pulling', {fs: 14, col: '#cfe0ec'}); G.text(750, 350, f > .6 ? 'Muscle at rest' : 'Muscle keeps pulling', {fs: 14, col: '#cfe0ec'}); }
    two(G, 'Before', 'With the blocker'); cap2(G, 250, 540, 'His own efforts land on the ventilator breaths: breaths stack, pressures jump', 0); cap2(G, 750, 540, 'Every breath as set, small and even. He cannot move or show pain: deep sedation first', 1);
    G.title(p.title || 'Neuromuscular blocker: the breathing muscles stop pulling against the ventilator');
  };
  // tranexamic acid: plasmin can no longer cut the fibrin, so the plug on the bleeding vessel holds
  A.tx_txa = (G, p) => {
    G.bg('#1a1216', '#06050a'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const k = .5 + .5 * u;
      c.save(); c.fillStyle = '#b5555f'; c.fillRect(x - 220, 214, 160, 26); c.fillRect(x + 60, 214, 160, 26); c.fillStyle = '#3a1218'; c.fillRect(x - 220, 120, 440, 94); c.restore();
      G.flow(9, 2 + x, v => [x - 220 + v * 440, 166 + Math.sin(v * 20) * 26], .1, (a, b, i) => G.rbc(a, b, 10, i));
      G.clot(x, 228, 92, 46, k, 3); if (u < .85) G.flow(Math.round(6 * (1 - u)), 7, v => [x + Math.sin(v * 9) * 30, 262 + v * 150], .3, (a, b, i) => G.rbc(a, b, 9, i));
      for (let i = 0; i < 5; i++) { const a0 = -2.6 + i * .52, d = 78 + 60 * u, px = x + Math.cos(a0) * d * 1.25, py = 222 + Math.sin(a0) * d * .8 + Math.sin(G.t * 2 + i) * 4; c.save(); c.translate(px, py); c.rotate(a0 + Math.PI + (u ? 0 : Math.sin(G.t * 6 + i) * .3)); c.fillStyle = '#ff9a4a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 13, .5, TAU - .5); c.closePath(); c.fill(); c.restore(); if (u > .3) G.dot(px + Math.cos(a0 + Math.PI) * 9, py + Math.sin(a0 + Math.PI) * 9, 6, '#ffd34a', 6); } });
    if (G.lab) { lbl(G, 250 - 98, 190, 'Plasmin cuts the fibrin', 120, 330, G.k(.3, 1)); lbl(G, 750 + 110, 150, 'Tranexamic acid blocks its grip', 860, 330, G.k(2.5, 3.5)); }
    two(G, 'Before', 'With tranexamic acid'); cap2(G, 250, 540, 'The plug is eaten away as fast as it forms: the vessel keeps bleeding', 0); cap2(G, 750, 540, 'The plug holds and grows: the bleeding stops', 1);
    G.title(p.title || 'Tranexamic acid keeps plasmin off the clot that plugs the bleeding vessel');
  };
  // methylene blue: the iron in hemoglobin goes from Fe3+ back to Fe2+ and carries oxygen again
  A.tx_methb = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const col = G.mix('#6e4a2c', RED, u);
      G.tube(x - 225, x + 225, 180, 70, {wall: '#b5555f', lum: '#2a1014', wt: 8}); G.flow(9, 2 + x, v => [x - 225 + v * 450, 180 + Math.sin(v * 17) * 34], .09, (a, b, i) => G.rbc(a, b, 15, i, col));
      if (u > .02) G.flow(8, 6, v => [x - 225 + v * 450, 180 + Math.cos(v * 23) * 40], .14, (a, b, i) => G.mol(a, b, 8, '#4a7aff', i));
      c.save(); c.beginPath(); c.arc(x, 390, 58, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); c.restore(); G.text(x, 390, u > .5 ? 'Fe²⁺' : 'Fe³⁺', {fs: 28, col: '#fff', w: 800, raw: 1});
      if (u > .5) G.swarm(4, 3, x - 100, 330, 200, 120, (a, b) => G.ion(a, b, 'O₂', '#7fd8ff', 9), 6);
      if (G.lab) G.text(x, 470, u > .5 ? 'Iron in hemoglobin holds oxygen again' : 'Iron in hemoglobin cannot hold oxygen', {fs: 14, col: '#cfe0ec'}); });
    two(G, 'Before', 'With methylene blue'); cap2(G, 250, 540, 'Chocolate-brown blood; the finger probe sticks near 85% whatever oxygen you give', 0); cap2(G, 750, 540, 'Blood turns red within minutes; 1 to 2 mg/kg over 5 minutes', 1);
    G.title(p.title || 'Methylene blue passes an electron to the iron: Fe³⁺ goes back to Fe²⁺');
  };
  // pain relief for broken ribs: deep breaths and a cough return, the collapsed sacs at the base open
  A.tx_pain = (G, p) => {
    G.bg('#142030', '#05090e'); const f = G.k(1.2, 5.5), br = .5 + .5 * Math.sin(G.t * 1.6);
    [[250, 0], [750, f]].forEach(([x, u]) => { const amp = .22 + .7 * u;
      G.screen(x - 170, 110, 340, 96, v => .1 + amp * (.5 + .5 * Math.sin((v * 4 + G.t * .25) * TAU)), 'Size of each breath', '#5fd0ff');
      for (let i = 0; i < 3; i++) alv(G, x - 140 + i * 140, 345, 50 * (1 + br * (.04 + .14 * u)), {still: true, seed: i + 1, col: .75 * (1 - u)});
      if (G.lab) G.text(x, 430, u > .5 ? 'Air sacs at the base open again' : 'Air sacs at the base have collapsed', {fs: 14, col: '#cfe0ec'}); });
    two(G, 'Before', 'With good pain relief'); cap2(G, 250, 540, 'Each breath hurts, so breaths stay shallow and he will not cough: mucus stays, the bases close', 0); cap2(G, 750, 540, 'Deep breaths and a strong cough: the bases open, pneumonia is less likely', 1);
    G.title(p.title || 'Good pain relief lets the patient breathe deeply and cough, which re-opens the collapsed bases');
  };
  // a Y-shaped antibody
  const yab = (c, x, y, ang, col, k = 1, al = 1) => { c.save(); c.globalAlpha *= al; c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.lineWidth = 5 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 16 * k); c.lineTo(0, 0); c.lineTo(-10 * k, -13 * k); c.moveTo(0, 0); c.lineTo(10 * k, -13 * k); c.stroke(); c.restore(); };
  // IVIG or plasma exchange: the harmful antibodies come off the nerve-muscle contact and the signal gets through again
  A.tx_ivig = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { G.blobPath(x, 150, 120, 36, 4, .05); c.fillStyle = '#e8d890'; c.fill(); c.strokeStyle = '#8a7430'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#a8434b'; c.beginPath(); c.roundRect(x - 165, 282, 330, 64, 18); c.fill();
      for (let i = 0; i < 6; i++) { const rx = x - 125 + i * 50, free = u * 7 - i > 1; G.recep(rx, 278, -Math.PI / 2, free ? .2 : 1, '#8fa8e8', null); const d = free ? Math.min(1, u * 7 - i - 1) : 0; yab(c, rx + d * 26, 256 - d * 70 + Math.sin(G.t * 2 + i) * 2, Math.PI + d, '#ff6a5a', 1, 1 - d * .85); }
      G.flow(8, 3 + x, v => [x - 110 + (v * 7 % 1) * 220, 190 + (v * 3 % 1) * 44], .25, (a, b) => G.dot(a, b, 5, '#7fe8a0', 4));
      if (u > .05) for (let i = 0; i < 7; i++) yab(c, x - 190 + i * 62 + Math.sin(G.t + i) * 8, 392 + Math.cos(G.t * 1.3 + i * 2) * 14, i * 1.3, '#c9a0ff', .8, Math.min(1, u * 2));
      G.bar(x + 190, 130, 26, 150, .25 + .65 * u, u > .5 ? '#5fe08a' : '#ffb04a', 'Strength'); });
    if (G.lab) { lbl(G, 250 - 125, 250, 'Harmful antibodies block the receptors', 250, 440, G.k(.3, 1)); lbl(G, 750 - 66, 392, 'Normal donor antibodies (IVIG)', 750, 460, G.k(2.5, 3.5)); }
    two(G, 'Before', 'With IVIG or plasma exchange'); cap2(G, 250, 540, 'The nerve signals, but too few receptors answer: weak breathing, weak cough, weak swallow', 0); cap2(G, 750, 540, 'Harmful antibodies are cleared or filtered out. Strength returns over days, not hours', 1);
    G.title(p.title || 'IVIG floods the system with normal antibodies; plasma exchange filters out the harmful ones');
  };
  // icatibant: bradykinin can no longer open the gaps in the vessel wall, so less fluid leaks into the tissue
  A.tx_icat = (G, p) => {
    G.bg('#1a1418', '#08060a'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const sw = 1 - .45 * u;
      c.fillStyle = '#e2a08c'; G.blobPath(x, 398, 205, 44 + 62 * sw, 6, .04); c.fill(); c.strokeStyle = '#8a4a3c'; c.lineWidth = 3; c.stroke();
      G.tube(x - 225, x + 225, 170, 56, {wall: '#b5555f', lum: '#3a1218', wt: 8}); G.flow(7, 2 + x, v => [x - 225 + v * 450, 170 + Math.sin(v * 17) * 24], .09, (a, b, i) => G.rbc(a, b, 11, i));
      for (let i = 0; i < 6; i++) { const rx = x - 150 + i * 60, bl = u * 7 - i > 1; G.recep(rx, 208, Math.PI / 2, 1, '#8fa8e8', bl ? '#9fe0ff' : '#ff9a4a'); if (!bl) G.flow(2, i + 5, v => [rx + 28 + Math.sin(v * 12 + i) * 6, 214 + v * 110], .35, (a, b) => G.dot(a, b, 5, '#bfe6ff', 3, .85)); }
      if (G.lab) G.text(x, 400, u > .5 ? 'Swelling stops growing' : 'Swollen tongue and throat lining', {fs: 14, col: '#3a1a14', w: 700}); });
    if (G.lab) { lbl(G, 250 - 150, 216, 'Bradykinin on its B2 receptor: the wall leaks', 250, 262, G.k(.3, 1)); lbl(G, 750 - 150, 216, 'Icatibant takes the receptor', 750, 262, G.k(2.5, 3.5)); }
    two(G, 'Before', 'With icatibant'); cap2(G, 250, 540, 'Fluid pours out of small vessels into the tongue and throat. Epinephrine and antihistamines do little here', 0); cap2(G, 750, 540, 'Less new leak. Benefit with ACE inhibitors is uncertain, so secure the airway first', 1);
    G.title(p.title || 'Icatibant sits on the bradykinin B2 receptor: the airway comes first');
  };
  // voriconazole: the mold cannot make ergosterol, its membrane fails and the threads stop growing into the vessel
  A.tx_vori = (G, p) => {
    G.bg('#141a22', '#06090d'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { G.tube(x - 225, x + 225, 168, 40, {wall: '#b5555f', lum: '#3a1218', wt: 7}); G.flow(6, 2 + x, v => [x - 225 + v * 450, 168 + Math.sin(v * 17) * 14], .09, (a, b, i) => G.rbc(a, b, 10, i));
      const col = G.mix('#8fd06a', '#7a7f78', u), grow = 1 - .35 * u, H = p.sph ? [] : [[[x - 150, 470], [x - 90, 380], [x - 40, 300], [x - 20, 300 - 122 * grow]], [[x - 40, 300], [x + 40, 270], [x + 90, 270 - 92 * grow]], [[x - 90, 380], [x + 30, 400], [x + 130, 360], [x + 170, 360 - 60 * grow]]];
      for (const P of H) { c.save(); c.lineCap = c.lineJoin = 'round'; for (const [w, cl, dash] of [[26, '#2e4a22', 0], [20, col, 0], [26, '#141a22', 1]]) { if (dash && u < .3) continue; c.strokeStyle = cl; c.lineWidth = dash ? 7 : w; c.setLineDash(dash ? [3, 30 - 14 * u] : []); c.globalAlpha = dash ? u : 1; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); } c.restore(); }
      if (p.sph) for (const [sx, sy, sr] of [[-120, 300, 46], [20, 360, 58], [130, 280, 40], [-60, 430, 36]]) { c.save(); c.setLineDash(u > .3 ? [10, 4 + 10 * u] : []); c.beginPath(); c.arc(x + sx, sy, sr * (1 - .25 * u), 0, TAU); c.fillStyle = G.mix('#cfe8a0', '#8a8f86', u); c.fill(); c.strokeStyle = '#4a6a2a'; c.lineWidth = 5; c.stroke(); c.restore(); for (let i = 0; i < 9; i++) G.dot(x + sx + Math.cos(i * 2.4) * sr * .5 * (i % 3 + 1) / 3, sy + Math.sin(i * 2.4) * sr * .5 * (i % 3 + 1) / 3, 5, G.mix('#5a8a2a', '#6a6f66', u), 0, 1 - u * .5); }
      if (u > .05) G.flow(8, 6, v => [x - 190 + (v * 5 % 1) * 380, 230 + (v * 3 % 1) * 220], .12, (a, b, i) => G.mol(a, b, 8, '#9aff7a', i));
      if (G.lab) G.text(x + 110, 470, u > .5 ? 'Membrane full of holes' : p.l0 || 'Threads grow into the vessel', {fs: 14, col: '#cfe0ec', box: [x + 10, 446, x + 230, 500], top: 1}); });
    two(G, 'Before', 'With ' + (p.name || 'voriconazole')); cap2(G, 250, 540, p.l || 'Mold threads push through lung tissue into vessels: bleeding and dead lung beyond the block', 0); cap2(G, 750, 540, p.r || 'No ergosterol, no sound membrane: the threads stop growing and die back', 1);
    G.title(p.title || 'Voriconazole stops the mold making ergosterol, so its membrane fails');
  };
  // comfort care: opioid quiets air hunger, a benzodiazepine eases fear; breathing slows and evens out
  A.tx_comfort = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const rr = 34 - 16 * u;
      G.screen(x - 190, 112, 300, 96, v => .5 + (.42 - .1 * u) * Math.sin((v * rr / 5 + G.t * rr / 60) * TAU) * (1 - (1 - u) * .35 * Math.sin(v * 23)), 'Breathing', '#5fd0ff'); G.bar(x + 150, 112, 30, 150, .92 - .7 * u, u > .5 ? '#5fe08a' : '#ff7a6a', 'Air hunger');
      c.fillStyle = '#c9a8b4'; c.beginPath(); c.roundRect(x - 190, 330, 300, 70, 20); c.fill(); for (let i = 0; i < 5; i++) { const rx = x - 150 + i * 55, on = u * 6 - i > 1; G.recep(rx, 326, -Math.PI / 2, on ? 1 : .2, '#8fa8e8', on ? '#c9a0ff' : null); }
      if (G.lab) { G.text(x - 40, 232, Math.round(rr) + ' breaths a minute', {fs: 15, col: u > .5 ? '#a8f0c0' : '#ff9a8a', w: 700}); G.text(x - 40, 368, 'Breathing center in the brainstem', {fs: 13.5, col: '#3a2030', w: 700}); G.text(x - 40, 432, u > .5 ? 'Opioid on its receptors' : 'Receptors empty', {fs: 14, col: '#cfe0ec'}); } });
    two(G, 'Before', 'With opioid and benzodiazepine'); cap2(G, 250, 540, 'Fast, labored breaths and fear: the feeling of not getting air', 0); cap2(G, 750, 540, 'The feeling of air hunger fades, breathing slows and evens. Dose to comfort, then reduce support', 1);
    G.title(p.title || 'Opioids quiet the feeling of air hunger; a benzodiazepine eases fear');
  };
  // glycopyrrolate: the glands in the airway wall stop making new secretions; what is already there stays
  A.tx_glyco = (G, p) => {
    G.bg('#142030', '#05090e'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const lvl = 26 + (u ? 0 : 4 * Math.sin(G.t * 1.5));
      c.fillStyle = '#d9a0a0'; c.fillRect(x - 225, 110, 450, 22); c.fillRect(x - 225, 250, 450, 26); c.fillStyle = '#0c1620'; c.fillRect(x - 225, 132, 450, 118); c.fillStyle = 'rgba(226,214,150,.85)'; c.beginPath(); c.moveTo(x - 225, 250); for (let i = 0; i <= 30; i++) c.lineTo(x - 225 + i * 15, 250 - lvl - Math.sin(i * .9 + G.t * 2.2) * 4 * (1 - u * .6)); c.lineTo(x + 225, 250); c.closePath(); c.fill();
      for (const gx of [x - 110, x + 110]) { G.blobPath(gx, 340, 52 - 10 * u, 40 - 8 * u, 3, .08); c.fillStyle = G.mix('#f0a890', '#a89a96', u); c.fill(); c.strokeStyle = '#8a4a3c'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#e8b0a0'; c.fillRect(gx - 7, 262, 14, 44); const on = u > .5; G.recep(gx + 50, 340, 0, 1, '#8fa8e8', on ? '#9fe0ff' : '#7fe8a0'); if (!on) G.flow(4, gx, v => [gx + Math.sin(v * 9) * 10, 300 - v * 110], .4, (a, b) => G.dot(a, b, 8, '#f2e28a', 6, .95)); }
      if (G.lab) { G.text(x, 160, 'Airway', {fs: 14, col: '#9fb0be'}); G.text(x, 408, u > .5 ? 'Glands switched off' : 'Glands keep pouring mucus', {fs: 14, col: '#cfe0ec'}); } });
    if (G.lab) { lbl(G, 250 - 60, 340, 'Acetylcholine drives the gland', 250, 460, G.k(.3, 1)); lbl(G, 750 - 60, 340, 'Glycopyrrolate blocks it', 750, 460, G.k(2.5, 3.5)); }
    two(G, 'Before', 'With glycopyrrolate'); cap2(G, 250, 540, 'Too weak to cough or swallow: secretions pool and rattle with each breath', 0); cap2(G, 750, 540, 'No new secretions. What is already there stays, so turn the patient to the side as well', 1);
    G.title(p.title || 'Glycopyrrolate dries new secretions and softens the rattle');
  };
  const stitch = (c, x0, y0, x1, y1, n) => { c.save(); c.strokeStyle = '#f4f6f8'; c.lineWidth = 3; c.lineCap = 'round'; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * 9, ny = dx / L * 9; for (let i = 0; i < n; i++) { const u = (i + .5) / n, px = x0 + dx * u, py = y0 + dy * u; c.beginPath(); c.moveTo(px - nx, py - ny); c.lineTo(px + nx, py + ny); c.stroke(); } c.restore(); };
  const lungB = (G, x, y, rx, ry, k, seed) => { const c = G.ctx; G.blobPath(x, y, rx * k, ry * k, seed, .05); c.fillStyle = G.mix('#8a4a58', '#d9909a', k * k); c.fill(); c.strokeStyle = '#5a2030'; c.lineWidth = 3; c.stroke(); };
  // torn bronchus sewn: the air leak stops and the lung fills again
  A.tx_airrepair = (G, p) => {
    G.bg('#142030', '#05090e'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const k = .5 + .5 * u;
      c.fillStyle = '#0a1018'; c.strokeStyle = '#6a7d8c'; c.lineWidth = 3; for (const q of [-1, 1]) { c.beginPath(); c.roundRect(q < 0 ? x - 222 : x + 22, 232, 200, 246, 40); c.fill(); c.stroke(); }
      lungB(G, x - 122, 362, 86, 108, k, 3); lungB(G, x + 122, 362, 86, 108, 1, 5);
      c.save(); c.lineCap = c.lineJoin = 'round'; for (const [w, cl] of [[34, '#dfe8ee'], [22, '#0c1620']]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); c.moveTo(x, 112); c.lineTo(x, 214); c.lineTo(x - 96, 290); c.moveTo(x, 214); c.lineTo(x + 96, 290); c.stroke(); } c.restore();
      if (u < .6) { G.glow(x - 48, 252, 26, '#ff6a5a', .6 * (1 - u)); G.flow(Math.round(9 * (1 - u)), 4, v => [x - 48 - v * 130 + Math.sin(v * 15) * 16, 252 + v * 30 + Math.cos(v * 11) * 60 * v], .5, (a, b) => G.dot(a, b, 5, '#bfe6ff', 4, .9)); } else stitch(c, x - 66, 266, x - 30, 238, 4);
      if (G.lab) G.text(x - 122, 498, u > .5 ? 'Lung fills again' : 'Air around a collapsed lung', {fs: 14, col: '#cfe0ec'}); });
    if (G.lab) { lbl(G, 250 - 48, 252, 'Tear in the bronchus', 120, 160, G.k(.3, 1)); lbl(G, 750 - 48, 252, 'Sewn shut', 620, 160, G.k(3, 4)); }
    two(G, 'Before', 'After the repair'); cap2(G, 250, 548, 'Every breath escapes through the tear: the chest tube bubbles without end and the lung stays down', 0); cap2(G, 750, 548, 'The leak stops, the breath reaches the lung again', 1);
    G.title(p.title || 'The torn bronchus is sewn: the leak stops and the lung fills');
  };
  // torn diaphragm closed: the stomach goes back down and the lung has room again
  A.tx_diaphrepair = (G, p) => {
    G.bg('#1a1418', '#08060a'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const k = .55 + .45 * u, sy = 330 + 134 * u;
      c.fillStyle = '#0a1018'; c.strokeStyle = '#6a7d8c'; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 190, 110, 380, 400, 50); c.fill(); c.stroke();
      lungB(G, x - 20, 150 + 110 * k, 120, 110, k, 4);
      c.save(); c.strokeStyle = '#c0606a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 188, 420); c.quadraticCurveTo(x - 90, 380, x - 20 - 46 * (1 - u), 398); c.stroke(); c.beginPath(); c.moveTo(x + 188, 420); c.quadraticCurveTo(x + 110, 384, x + 30 + 30 * (1 - u), 398); c.stroke(); c.restore(); if (u > .7) stitch(c, x - 22, 398, x + 32, 398, 4);
      G.blobPath(x + 10, sy, 72, 44, 7, .08); c.fillStyle = '#e8b890'; c.fill(); c.strokeStyle = '#8a5a3c'; c.lineWidth = 3; c.stroke();
      if (G.lab) { G.text(x + 10, sy, 'Stomach', {fs: 14, col: '#3a2414', w: 700}); G.text(x - 20, 150 + 110 * k - 30 * k, 'Left lung', {fs: 14, col: '#2a0a14', w: 700}); } });
    if (G.lab) { lbl(G, 250 + 10, 400, 'Tear in the diaphragm', 110, 480, G.k(.3, 1)); lbl(G, 750 + 5, 398, 'Closed with stitches', 900, 458, G.k(3, 4)); }
    two(G, 'Before', 'After the repair'); cap2(G, 250, 548, 'The stomach has slipped into the chest and squeezes the lung; its blood supply can be cut off', 0); cap2(G, 750, 548, 'Stomach back in the abdomen, muscle closed: the lung opens again', 1);
    G.title(p.title || 'The stomach goes back into the abdomen and the tear is closed: the left lung opens again');
  };
  // deep neck infection drained: the pus pocket empties and the squeezed airway widens
  A.tx_neckdrain = (G, p) => {
    G.bg('#1a1418', '#08060a'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const pk = 1 - .65 * u, aw = 12 + 30 * u;
      G.blobPath(x, 340, 200, 148, 5, .03); c.fillStyle = '#d9a090'; c.fill(); c.strokeStyle = '#8a4a3c'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#0c1620'; c.beginPath(); c.ellipse(x + 70 + 20 * (1 - u), 330, aw, 62, 0, 0, TAU); c.fill(); c.strokeStyle = '#f0d8d0'; c.lineWidth = 4; c.stroke();
      G.blobPath(x - 60, 320, 96 * pk, 82 * pk, 9, .09); c.fillStyle = '#d8d070'; c.fill(); c.strokeStyle = '#8a8030'; c.lineWidth = 3; c.stroke();
      if (u > .15) { c.save(); c.lineCap = 'round'; c.strokeStyle = '#dfe8ee'; c.lineWidth = 12; c.beginPath(); c.moveTo(x - 60, 330); c.lineTo(x - 215, 420); c.stroke(); c.strokeStyle = '#d8d070'; c.lineWidth = 5; c.stroke(); c.restore(); G.flow(4, 3, v => [x - 60 - v * 155, 330 + v * 90], .4, (a, b) => G.dot(a, b, 5, '#d8d070', 3)); }
      if (G.lab) { G.text(x - 60, 320, pk > .6 ? 'Pus' : '', {fs: 15, col: '#3a3410', w: 800}); G.text(x + 62, 414, u > .5 ? 'Airway open' : 'Airway squeezed', {fs: 14, col: '#3a1a14', w: 700}); G.text(x, 158, 'Neck, cut across below the jaw', {fs: 13, col: '#9fb0be'}); } });
    if (G.lab) lbl(G, 750 - 180, 400, 'Drain', 610, 470, G.k(2.5, 3.5));
    two(G, 'Before', 'After drainage'); cap2(G, 250, 548, 'Pus under pressure spreads between the neck spaces and pushes the airway shut. Antibiotics alone do not reach it', 0); cap2(G, 750, 548, 'Spaces opened and washed out, the tooth removed: the swelling goes down', 1);
    G.title(p.title || 'The infected spaces are opened and washed out and the tooth is removed');
  };
  // pulse back or not: the 2 minute rhythm of checks and the causes to hunt for
  A.tx_hsts = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, u = (G.lt % 12) / 12;
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#243646'; c.lineWidth = 18; c.beginPath(); c.arc(170, 300, 96, 0, TAU); c.stroke(); c.strokeStyle = '#ffd34a'; c.beginPath(); c.arc(170, 300, 96, -Math.PI / 2, -Math.PI / 2 + u * TAU); c.stroke(); c.restore();
    const sec = Math.round(120 * (1 - u)); G.text(170, 292, Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'), {fs: 34, col: '#fff', w: 800, raw: 1}); G.text(170, 330, 'to the next check', {fs: 14, col: '#cfe0ec'});
    if (G.lab) { G.text(170, 166, 'Compressions run for 2 minutes', {fs: 15, col: '#ffd34a', w: 700, box: [30, 140, 310, 192], top: 1}); G.text(170, 436, 'Then rhythm and pulse: 10 seconds at most', {fs: 14, col: '#cfe0ec', box: [40, 414, 300, 470], top: 1});
      const H = ['Hypoxia', 'Hypovolemia', 'Hydrogen ions (acidosis)', 'Hypokalemia or hyperkalemia', 'Hypothermia'], T = ['Tension pneumothorax', 'Tamponade of the heart', 'Toxins', 'Thrombosis in the lung', 'Thrombosis in the heart'], hot = /Hypoxia|Tension|lung/;
      G.text(480, 130, 'The Hs', {fs: 18, col: '#7fd8ff', w: 800}); G.text(790, 130, 'The Ts', {fs: 18, col: '#7fd8ff', w: 800});
      [H, T].forEach((L, j) => L.forEach((t, i) => { const X = j ? 660 : 350, Y = 170 + i * 66, on = hot.test(t); c.fillStyle = on ? 'rgba(255,211,74,.16)' : 'rgba(255,255,255,.06)'; c.strokeStyle = on ? '#ffd34a' : 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.roundRect(X, Y, 270, 50, 10); c.fill(); c.stroke(); G.text(X + 135, Y + 25, t, {fs: 15, col: on ? '#ffe9a0' : '#e6eef4', w: on ? 800 : 600}); }));
      G.text(650, 520, 'Marked: the causes most likely in a patient with lung disease', {fs: 14, col: '#ffd34a'}); }
    G.title(p.title || 'Pulse check every 2 minutes; treat the reversible causes (Hs and Ts)');
  };
  // a receptor row in the brain with a trace above it and one gauge: used for varenicline and caffeine
  const rcp = (G, p, q) => { G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { G.screen(x - 190, 112, 300, 96, v => q.wave(v, u), q.wn, '#5fd0ff'); G.bar(x + 150, 112, 30, 150, q.b0 + (q.b1 - q.b0) * u, u > .5 ? '#5fe08a' : '#ff7a6a', q.bn);
      c.fillStyle = '#c9a8b4'; c.beginPath(); c.roundRect(x - 190, 330, 300, 70, 20); c.fill(); for (let i = 0; i < 5; i++) { const rx = x - 150 + i * 55, on = u * 6 - i > 1; G.recep(rx, 326, -Math.PI / 2, on ? q.o1 : q.o0, '#8fa8e8', on ? q.c1 : q.c0); }
      if (G.lab) { G.text(x - 40, 232, u > .5 ? q.t1 : q.t0, {fs: 15, col: u > .5 ? '#a8f0c0' : '#ff9a8a', w: 700}); G.text(x - 40, 368, q.where, {fs: 13.5, col: '#3a2030', w: 700}); G.text(x - 40, 432, u > .5 ? q.r1 : q.r0, {fs: 14, col: '#cfe0ec'}); } });
    two(G, 'Before', q.head); cap2(G, 250, 540, q.l, 0); cap2(G, 750, 540, q.r, 1); G.title(p.title || q.title); };
  A.tx_quit = (G, p) => rcp(G, p, {wave: (v, u) => { const q = (v * 3 + G.t * .12) % 1; return .12 + .3 * u + (1 - u) * .8 * Math.exp(-q * 7); }, wn: 'Dopamine reward signal', bn: 'Craving', b0: .9, b1: .3, o0: 1, o1: 1, c0: '#ff9a4a', c1: '#7fe0ff', t0: 'A spike with each cigarette, then a crash', t1: 'A steady, modest signal', where: 'Nicotine receptors in the reward center', r0: 'Nicotine switches them fully on', r1: 'Varenicline holds them half on',
    head: 'With varenicline', l: 'Each cigarette gives a burst of reward. As it fades, craving and irritability drive the next one', r: 'Craving falls, and a cigarette finds the receptors taken, so it gives little reward', title: 'Varenicline half-switches on the nicotine receptor: craving falls and a cigarette gives less reward'});
  A.tx_caffeine = (G, p) => rcp(G, p, {wave: (v, u) => { const q = (v * 2 + G.t * .08) % 1; return .5 + .4 * Math.sin(v * 60 + G.t * 4) * (u > .5 || q < .55 ? 1 : .04); }, wn: 'Breathing', bn: 'Pauses', b0: .85, b1: .15, o0: 1, o1: 1, c0: '#c9a0ff', c1: '#d8b080', t0: 'Breathing stops for 20 seconds or more', t1: 'Regular breathing', where: 'Breathing center in the brainstem', r0: 'Adenosine damps the breathing center', r1: 'Caffeine keeps adenosine off',
    head: 'With caffeine', l: 'The immature breathing center falls silent: pauses, then slow heart rate and falling oxygen', r: 'The center answers carbon dioxide again: fewer pauses, less need for the ventilator', title: 'Caffeine blocks adenosine receptors in the brainstem: the breathing center stops falling asleep'});
  // narrowed windpipe opened: tumor cored out and stented, or a scar ring cut and stretched
  A.tx_lumen = (G, p) => {
    G.bg('#142030', '#05090e'); const c = G.ctx, f = G.k(1.2, 5.5), tum = p.kind !== 'scar';
    [[250, 0], [750, f]].forEach(([x, u]) => { const R = 120, r = 24 + 62 * u;
      c.beginPath(); c.arc(x, 300, R + 16, 0, TAU); c.fillStyle = '#e8e0d0'; c.fill(); c.beginPath(); c.arc(x, 300, R, 0, TAU); c.fillStyle = tum ? '#d9a0a0' : '#e6d2c8'; c.fill();
      if (tum) { G.blobPath(x - 22 * (1 - u), 300 + 12 * (1 - u), (R - 6) * (1 - .8 * u), (R - 12) * (1 - .8 * u), 8, .1); c.fillStyle = '#8a4a6a'; c.fill(); }
      c.beginPath(); c.arc(x + (tum ? 58 * (1 - u) : 0), 300 - (tum ? 40 * (1 - u) : 0), tum ? r * (.7 + .3 * u) : r, 0, TAU); c.fillStyle = '#0a1018'; c.fill();
      if (u > .6) { c.save(); c.strokeStyle = tum ? '#cfd8e0' : '#ffd34a'; c.lineWidth = tum ? 5 : 3; if (tum) { c.setLineDash([9, 6]); c.beginPath(); c.arc(x, 300, r + 4, 0, TAU); c.stroke(); } else for (let i = 0; i < 3; i++) { const a0 = i / 3 * TAU - .5; c.beginPath(); c.moveTo(x + Math.cos(a0) * r, 300 + Math.sin(a0) * r); c.lineTo(x + Math.cos(a0) * (r + 22), 300 + Math.sin(a0) * (r + 22)); c.stroke(); } c.restore(); }
      G.flow(Math.round(3 + 9 * u), 4, v => [x + (tum ? 58 * (1 - u) : 0) + Math.cos(v * 40) * r * .5, 300 - (tum ? 40 * (1 - u) : 0) + Math.sin(v * 31) * r * .5], .3, (a, b) => G.dot(a, b, 4, '#bfe6ff', 3, .8));
      if (G.lab) G.text(x, 470, u > .5 ? 'Air passes freely' : tum ? 'Tumor fills most of the windpipe' : 'A ring of scar leaves a pinhole', {fs: 14, col: '#cfe0ec'}); });
    if (G.lab) lbl(G, 750 + (tum ? 60 : 78), tum ? 240 : 250, tum ? 'Stent holds it open' : 'Three cuts, then a balloon', 880, 150, G.k(3.2, 4.2));
    two(G, 'Before', tum ? 'Cored out and stented' : 'Cut and stretched'); cap2(G, 250, 540, 'Windpipe cut across. Half the width means 16 times the resistance: noisy breathing at rest', 0); cap2(G, 750, 540, tum ? 'Relief within minutes. The stent treats the narrowing, not the tumor' : 'The ring opens without tearing the cartilage. Scars can come back', 1);
    G.title(p.title || (tum ? 'Rigid bronchoscopy cores out the tumor and a stent holds the trachea open' : 'Radial cuts and a balloon open the scar ring without tearing the cartilage'));
  };
  // alpha-1 antitrypsin infusions: elastase is caught before it cuts the elastic fibers of the air sac walls
  A.tx_augment = (G, p) => {
    G.bg('#141a22', '#06090d'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => {
      for (let j = 0; j < 4; j++) { c.save(); c.strokeStyle = '#e8c890'; c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash(j % 2 ? [] : [70, 22]); c.beginPath(); for (let i = 0; i <= 40; i++) { const xx = x - 215 + i * 10.7, yy = 170 + j * 80 + Math.sin(i * .5 + j) * 14; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.restore(); }
      for (let i = 0; i < 6; i++) { const px = x - 180 + i * 72 + Math.sin(G.t + i) * 6, py = 170 + (i * 3 % 4) * 80 - 6 - 34 * u, a0 = Math.PI / 2 + (u > .5 ? 0 : Math.sin(G.t * 6 + i) * .35); c.save(); c.translate(px, py); c.rotate(a0); c.fillStyle = u > .5 ? '#8a7a70' : '#ff7a4a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 14, .5, TAU - .5); c.closePath(); c.fill(); c.restore(); if (u > .4) G.dot(px, py + 10, 7, '#ffe066', 6); }
      if (G.lab) G.text(x, 462, u > .5 ? 'Elastase caught: the fibers that are left stay' : 'Elastase cuts the elastic fibers', {fs: 14, col: '#cfe0ec'}); });
    if (G.lab) { lbl(G, 250 - 180, 160, 'Elastase from neutrophils', 130, 120, G.k(.3, 1)); lbl(G, 750 - 108, 150, 'Alpha-1 antitrypsin', 640, 116, G.k(3, 4)); }
    two(G, 'Before', 'With weekly infusions'); cap2(G, 250, 540, 'Without the protecting protein, elastase eats the walls between air sacs: emphysema at a young age', 0); cap2(G, 750, 540, 'The loss of lung slows. Walls already destroyed do not grow back', 1);
    G.title(p.title || 'Weekly infusions put the missing protein back: elastase is neutralized again');
  };
  // embolization: a plug closes the shortcut between lung artery and vein, so blood passes the capillaries and picks up oxygen
  A.tx_embol = (G, p) => {
    G.bg('#1a1418', '#08060a'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const P = v => v < .25 ? [x - 220 + v * 4 * 110, 300] : v < .75 ? [x - 110 + (v - .25) * 2 * 220, 300 - Math.sin((v - .25) * 2 * Math.PI) * 110] : [x + 110 + (v - .75) * 4 * 110, 300], Q = v => v < .25 ? P(v) : v < .75 ? [x - 110 + (v - .25) * 2 * 220, 300 + Math.sin((v - .25) * 2 * Math.PI) * 120] : P(v);
      c.save(); c.lineCap = c.lineJoin = 'round'; for (const [w, cl] of [[30, '#b5555f'], [20, '#3a1218']]) { c.strokeStyle = cl; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = P(i / 40); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.lineWidth = w * .6; c.beginPath(); for (let i = 10; i <= 30; i++) { const q = Q(i / 40); i > 10 ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); } c.restore();
      G.blobPath(x, 196, 46, 34, 5, .1); c.fillStyle = '#7a2a3a'; c.fill(); alv(G, x, 470, 44, {still: true, seed: 2});
      G.flow(Math.round(8 * (1 - u)), 3, v => P(v), .12, (a, b, i) => G.rbc(a, b, 9, i, BLUE)); G.flow(Math.round(3 + 7 * u), 5, v => Q(v), .12, (a, b, i, v) => G.rbc(a, b, 8, i, v > .5 ? RED : BLUE));
      if (u > .5) { c.save(); c.strokeStyle = '#cfd8e0'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 30; i++) { const a0 = i * .9, rr = 3 + i * .35; c.lineTo(x - 78 + Math.cos(a0) * rr, 236 + Math.sin(a0) * rr); } c.stroke(); c.restore(); }
      if (G.lab) { G.text(x - 165, 334, 'From the heart', {fs: 13, col: '#9fb0be'}); G.text(x + 165, 334, u > .5 ? 'Leaves red' : 'Leaves dark', {fs: 13, col: u > .5 ? '#ff9a9a' : '#9fa8ff'}); G.text(x, 150, 'Shortcut', {fs: 14, col: '#cfe0ec'}); G.text(x + 95, 470, 'Air sac', {fs: 13, col: '#9fb0be'}); } });
    if (G.lab) lbl(G, 750 - 78, 236, 'Plug in the feeding artery', 630, 130, G.k(3, 4));
    two(G, 'Before', 'After embolization'); cap2(G, 250, 548, 'Blood takes the wide shortcut past the air sacs: low oxygen, and clots or bubbles pass straight to the brain', 0); cap2(G, 750, 548, 'All blood goes through capillaries again: it is filtered and picks up oxygen', 1);
    G.title(p.title || 'A plug in the feeding artery closes the shortcut: blood goes through capillaries again');
  };
  // methotrexate: fewer immune cells feed the granulomas, so they shrink over months
  A.tx_mtx = (G, p) => {
    G.bg('#16162a', '#06060c'); const f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const k = 1 - .5 * u;
      for (const [gx, gy, n] of [[-110, 220, 9], [90, 290, 11], [-40, 385, 7]]) { for (let i = 0; i < Math.round(14 * (1 - .6 * u)); i++) { const a0 = i * 2.4; G.wbc(x + gx + Math.cos(a0) * (56 + i % 3 * 8) * k, gy + Math.sin(a0) * (50 + i % 2 * 8) * k, 9, .9, '#b9a8e8'); } for (let i = 0; i < n; i++) { const a0 = i * 2.4, d = Math.sqrt(i / n) * 36 * k; G.wbc(x + gx + Math.cos(a0) * d, gy + Math.sin(a0) * d, 15 * (.75 + .25 * k), 1, '#e8cfa0'); } }
      if (u > .05) G.flow(7, 6, v => [x - 200 + (v * 5 % 1) * 400, 150 + (v * 3 % 1) * 320], .1, (a, b, i) => G.mol(a, b, 8, '#ffe066', i));
      if (G.lab) G.text(x, 492, u > .5 ? 'Granulomas shrink' : 'Granulomas: packed macrophages ringed by lymphocytes', {fs: 14, col: '#cfe0ec', box: [x - 220, 474, x + 220, 512], top: 1}); });
    two(G, 'Before', 'With weekly methotrexate'); cap2(G, 250, 548, 'The balls of immune cells stiffen the lung and crowd the air sacs', 0); cap2(G, 750, 548, 'Fewer cells arrive to feed them. It takes months, and lets the steroid dose come down', 1);
    G.title(p.title || 'Weekly methotrexate slows the immune cells that build granulomas');
  };
  // checkpoint antibodies: the tumor's brake on the T cell is covered, the T cell attacks
  A.tx_immuno = (G, p) => {
    G.bg('#16162a', '#06060c'); const c = G.ctx, f = G.k(1.2, 5.5);
    [[250, 0], [750, f]].forEach(([x, u]) => { const k = 1 - .35 * u;
      G.cell(x + 70, 300, 130 * k, 110 * k, {fill: '#8a4a6a', edge: '#4a1a3a', org: 5, seed: 4, wob: .04}); G.wbc(x - 130 - 6 * u, 300, 54, 1, u > .5 ? '#bfe8ff' : '#9a9aa8');
      c.save(); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#ff9a4a'; c.beginPath(); c.moveTo(x + 70 - 130 * k, 300); c.lineTo(x + 70 - 130 * k - 22, 300); c.stroke(); c.strokeStyle = '#8fa8e8'; c.beginPath(); c.moveTo(x - 78 - 6 * u, 300); c.lineTo(x - 78 - 6 * u + (u > .5 ? 14 : 30 + 46 * (1 - k) / .35 * 0), 300); c.stroke(); c.restore();
      if (u > .5) { yab(c, x - 52, 300, -Math.PI / 2, '#c9a0ff', 1.1); G.flow(6, 3, v => [x - 70 + v * (140 - 130 * k + 60), 300 + Math.sin(v * 9) * 46 * v], .5, (a, b) => G.dot(a, b, 5, '#ffd34a', 5)); }
      if (G.lab) { G.text(x - 130, 384, u > .5 ? 'T cell attacks' : 'T cell switched off', {fs: 14, col: '#cfe0ec'}); G.text(x + 70, 300, 'Tumor cell', {fs: 14, col: '#f0d8e8', w: 700}); } });
    if (G.lab) { lbl(G, 250 - 62, 300, 'PD-1 meets PD-L1: the brake', 250, 170, G.k(.3, 1)); lbl(G, 750 - 52, 290, 'Antibody covers PD-1', 750, 170, G.k(3, 4)); }
    two(G, 'Before', 'With checkpoint antibodies'); cap2(G, 250, 540, 'The tumor presses the T cell’s own off switch and grows unnoticed', 0); cap2(G, 750, 540, 'T cells attack the tumor. They can attack healthy organs too: lungs, gut, thyroid, skin', 1);
    G.title(p.title || 'Nivolumab and ipilimumab take the brakes off T cells (PD-1 and CTLA-4), so they attack the tumor');
  };
  A.tx_niv = (G, p) => {
    G.bg('#142030', '#05090e'); { const c = G.ctx; c.save(); c.beginPath(); c.rect(545, 215, 455, 385); c.clip(); LF(G, 600); c.restore(); }
    const f = G.k(.5, 4), br = (G.t * 18 / 60) % 1, ip = br < .4;
    CaseWalk.bed(G, 320, 420, .85, {rr: 18, spo2: 86 + 8 * f, o2: 'niv', posture: 'semi'});
    G.wave(560, 160, 380, 70, u => { const ph = (u * 2 + G.t * 18 / 60) % 1; return ph < .4 ? 1 : .35; }, '#ffe066', 3); G.text(750, 190, 'IPAP 12 on the breath in, EPAP 5 between', {fs: 14, col: '#ffe9a0'});
    [660, 840].forEach((x, i) => alv(G, x - (i ? -14 : 6), 370, 88 * (ip ? 1.12 : 1), {col: (1 - f) * .5 * (i ? 1 : 0), fill: p.edema ? .4 * (1 - f) : 0, fc: 'rgba(150,200,255,.6)', still: true, seed: i}));
    if (G.lab) { lbl(G, 660, 360, 'EPAP holds alveoli open (like PEEP)', 700, 520); lbl(G, 840, 360, 'IPAP helps tired muscles: bigger breaths, CO₂ falls', 800, 560); }
    G.title(p.title || 'BiPAP: pressure through a tight mask splints the alveoli open and takes over part of the work of breathing');
  };
  A.tx_intubate = (G, p) => {
    G.bg('#151a20', '#05070a');
    const c = G.ctx, u1 = G.k(.3, 2), u2 = G.k(2.2, 4.5), u3 = G.k(4.8, 5.6); G.throat({lift: u1, back: .35 * (1 - u1)});
    const blade = () => { c.beginPath(); c.moveTo(20, 330 - 90 * u1); c.lineTo(110, 282 - 16 * u1); c.quadraticCurveTo(110 + 150 * u1, 262 - 14 * u1, 110 + 232 * u1, 262 + 88 * u1); }; c.lineCap = 'round'; for (const [w, q] of [[20, '#5a6874'], [15, '#d5dee6'], [5, '#ffffff']]) { blade(); c.strokeStyle = q; c.lineWidth = w; c.stroke(); } c.strokeStyle = '#39444e'; c.lineWidth = 34; c.beginPath(); c.moveTo(24, 320 - 90 * u1); c.lineTo(24, 160 - 60 * u1); c.stroke(); G.glow(110 + 232 * u1, 250 + 80 * u1, 60, '#fff6d0', .7 * u1);
    if (u2 > 0) { const P = [[40, 262], [140, 258], [300, 252], [400, 290], [408, 370], [380, 450], [376, 556]], q = () => { c.beginPath(); for (let i = 0; i <= 40; i++) { const v = i / 40 * u2; c.lineTo(...G.along(P, v)); } }; c.lineJoin = 'round'; for (const [w, col] of [[25, '#6f8a9a'], [21, '#eef6fb'], [11, '#a9c8d8']]) { q(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } if (u3 > 0) { c.fillStyle = 'rgba(190,226,250,.85)'; c.strokeStyle = '#e8f6ff'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(376 + s * 19, 520, 11 * u3, 28, 0, 0, TAU); c.fill(); c.stroke(); } G.flow(12, 4, v => [376 + Math.sin(v * 20) * 4, 260 + v * 340 * 1], .4, (x, y) => G.dot(x, y, 4, '#bfe8ff', 4, y > 430 ? .9 : 0)); } }
    G.screen(690, 120, 280, 130, u => { const ph = (u * 3 + G.t * .25) % 1; return (ph > .2 && ph < .6 ? 1 : 0) * u3 * .9; }, 'EtCO₂'); G.text(830, 278, u3 > .5 ? 'EtCO₂ trace: in the trachea' : 'Waiting for EtCO₂', {fs: 16, col: '#ffe9a0'});
    if (G.lab) { lbl(G, 110 + 232 * u1, 262 + 88 * u1, 'Blade lifts the epiglottis to show the cords', 120, 470, G.k(.5, 1.5)); if (u2 > .5) lbl(G, 380, 455, 'Tube through the cords; tip 3–5 cm above the carina', 810, 390, G.k(3, 4)); if (u3 > .5) lbl(G, 392, 520, 'Cuff inflated (20–30 cmH₂O) seals the airway', 810, 520); }
    G.title(p.title || 'Rapid sequence intubation: pre-oxygenate, sedative + paralytic, laryngoscope, tube through the cords, cuff up, confirm with waveform CO₂');
  };
  A.tx_vent = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4), k = p.kind || 'lung', ph = (G.t * (k === 'slow' ? 10 : 20) / 60) % 1, insp = k === 'slow' ? ph < .1 : ph < .33;
    G.wave(80, 170, 420, 80, u => { const q = (u * 2 + G.t * (k === 'slow' ? 10 : 20) / 60) % 1; const ins = k === 'slow' ? q < .1 : q < .33; return ins ? .9 : (k === 'peep' || k === 'lung' ? .3 * f + .08 : .08) + (k === 'slow' ? 0 : 0); }, '#ffe066', 3);
    G.text(290, 200, 'Airway pressure', {fs: 13, col: '#ffe9a0'});
    G.wave(80, 300, 420, 60, u => { const q = (u * 2 + G.t * (k === 'slow' ? 10 : 20) / 60) % 1; const ins = k === 'slow' ? q < .1 : q < .33; return ins ? .9 : k === 'slow' ? -Math.exp(-(q - .1) * 4) * .9 : -Math.exp(-(q - .33) * (k === 'stack' ? 3 : 14)) * .9; }, '#5fd0ff', 3);
    G.text(290, 372, 'Flow (breath out must reach zero)', {fs: 13, col: '#9fe0ff'});
    { const c = G.ctx; c.save(); c.beginPath(); c.rect(530, 60, 470, 540); c.clip(); LF(G, 600); c.restore(); } // two air sacs: left as it was before the change, right with the new setting
    const BA = {lung: [1.34, 1.1, 0, 0, 'Before: large breaths overstretch the sac', '6 mL/kg: a gentle stretch'], peep: [1.1, 1.1, .6, 0, 'Without PEEP: shuts at the end of each breath out', 'With PEEP: stays open'], slow: [1.3, 1.08, 0, 0, 'Before: air trapped, sac overfilled', 'Longer breath out: it empties'], stack: [1.08, 1.12 + .22 * f, 0, 0, 'Empties fully', 'Next breath comes too early: air stacks up'], fio2: [1.1, 1.1, 0, 0, 'Lower oxygen setting', 'On 100% oxygen']}[k];
    [645, 870].forEach((x, i) => { const B = BA || [1.12, 1.12, 0, 0], big = B[i], shut = B[2 + i]; alv(G, x, 300, 84 * (insp ? big : k === 'slow' && !i ? 1.2 : k === 'stack' && i ? 1 + .2 * f : 1), {still: true, col: insp ? 0 : shut, seed: i, fill: p.fill ? .4 * (1 - f) : 0, fc: 'rgba(240,150,150,.6)'});
      if (k === 'fio2') G.swarm(i ? 14 : 4, 3, x - 56, 250, 112, 100, (a, b) => G.ion(a, b, 'O₂', '#7fd8ff', 9), 6);
      if (G.lab && BA) G.text(x, 440, B[4 + i], {fs: 14, col: (i > 0) !== (k === 'stack') ? '#5fe08a' : '#ffb04a', w: 700, box: [x - 108, 414, x + 108, 474], top: 1}); });
    if (G.lab && BA) { G.text(645, 172, k === 'stack' ? 'Normal' : 'Before', {fs: 17, col: k === 'stack' ? '#5fe08a' : '#ffb04a', w: 800}); G.text(870, 172, k === 'stack' ? 'Stacking' : 'Now', {fs: 17, col: k === 'stack' ? '#ffb04a' : '#5fe08a', w: 800}); }
    if (k === 'lung') { const c = G.ctx; c.save(); c.strokeStyle = '#ff8a8a'; c.lineWidth = 2; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(80, 90); c.lineTo(500, 90); c.stroke(); c.restore(); if (G.lab) G.text(290, 74, 'Plateau pressure limit: 30 cmH₂O', {fs: 13, col: '#ff8a8a'}); }
    const L = {lung: 'Low tidal volume (6 mL/kg of predicted body weight), plateau ≤ 30, driving pressure < 15', peep: 'PEEP keeps the collapsed alveoli open at the end of each breath: less shunt, less shear injury', slow: 'Slow rate, short inspiration, long expiration: trapped air has time to empty (auto-PEEP falls)', fio2: '100% oxygen while you find the cause', stack: 'Breath stacking: each breath starts before the last one has emptied', sbt: 'Spontaneous breathing trial: minimal support for 30–120 min', rest: 'Back to full support to rest tired muscles'};
    if (G.lab) G.label(BA ? 870 : 660, 330, L[k] ? L[k].split(':')[0] : 'Ventilator', 720, 540, {});
    G.title(p.title || L[k] || L.lung);
  };
  A.tx_prone = (G, p) => {
    G.bg('#142030', '#05090e');
    // 0 to 2.2 s on the back with the collapsed part marked, then the turn, then the same part on top and open
    const f = G.k(2.2, 5.2), late = G.k(5.2, 6.4), c = G.ctx, cy = 292, K = .9 * (1 - .3 * Math.sin(Math.PI * f));
    G.axial({turn: Math.PI * f, dens: f < .5 ? .62 : .62 - .44 * (f - .5) * 2, y: cy, k: K, rr: 20});
    // outline of the part that was airless: it turns with the chest, red while shut, green once it has opened
    const open = f > .5 ? (f - .5) * 2 : 0, col = G.mix('#ff5c5c', '#5fe08a', open);
    c.save(); c.translate(500, cy); c.scale(K, K); c.rotate(Math.PI * f); c.setLineDash([10, 7]); c.lineWidth = 3.5; c.strokeStyle = col; for (const m of [-1, 1]) { c.beginPath(); c.ellipse(m * 205, 96, 118, 62, m * -.22, 0, TAU); c.stroke(); } c.restore();
    if (G.lab) {
      if (f < .12) { lbl(G, 500 - 205 * K, cy + 96 * K, 'Collapsed and airless: blood passes through without picking up oxygen (shunt)', 300, 548, 1); G.text(500, 30, 'On the back', {fs: 19, col: '#ffb04a', w: 800}); G.text(500, 62, 'Front: open, but less lung here', {fs: 14, col: '#9fb0be'}); }
      else if (f < 1) G.text(500, 44, 'Turning face down', {fs: 19, col: '#cfe0ec', w: 800});
      else { G.text(500, 44, 'Face down (prone)', {fs: 19, col: '#5fe08a', w: 800}); lbl(G, 500 + 205 * K, cy - 96 * K, 'The same part, now on top: the weight is off and it opens', 720, 100, late); G.text(500, 548, 'Blood flow changes little, so the reopened lung now adds oxygen: PaO₂/FiO₂ rises', {fs: 16, w: 700, a: late}); } }
    G.title(p.title || 'Prone positioning 16 h a day in severe ARDS (PaO₂/FiO₂ under 150) improves oxygen and survival (PROSEVA)');
  };
  A.tx_position = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4), k = p.kind || 'situp', c = G.ctx, up = k === 'supine' ? 1 - f : k === 'gooddown' ? .3 : f; 
    if (k === 'gooddown') { G.axial({k: .9, y: 300, turn: Math.PI / 2 * f, dens: .3 * (1 - f), rr: 18}); if (G.lab) lbl(G, 500, 300 + 190 * f, 'Good lung lowest: most blood goes here', 800, 540, G.k(3, 4)); }
    else { CaseWalk.bed(G, 275, 440, .74, {rr: 22 - 6 * f, spo2: 88 + 6 * f, posture: k === 'supine' ? 'supine' : f > .4 ? (k === 'situp' ? 'upright' : 'semi') : 'supine', o2: p.o2});
      c.save(); c.translate(560 - 230 * .72, 60); c.scale(.72, .72); c.beginPath(); c.rect(150, -30, 700, 680); c.clip(); G.chest({rr: 22 - 6 * f, ribs: 0, r: {k: .88 + .12 * up, up: .22 * (1 - up), tint: ['#4a1420', .3 * (1 - up)]}, l: {k: .88 + .12 * up, up: .22 * (1 - up), tint: ['#4a1420', .3 * (1 - up)]}, hy: 30 * (up - 1)}); c.restore(); G.arrow(800, 470 - 40 * (1 - up), 800, 470 + 40 * up, up > .5 ? '#7fe8a0' : '#ff9a7a', 6); if (G.lab) lbl(G, 660, 470 - 20 * (1 - up), up > .5 ? 'Diaphragm drops: the lung bases open' : 'Gut pushes the diaphragm up', 640, 560, G.k(1, 2)); }
    const T = {situp: 'Sitting up: the gut drops, the diaphragm moves down, the lung bases open and venous return falls (good in pulmonary edema)', semi: 'Head of the bed 30–45°: less reflux and aspiration, better lung volumes (VAP bundle)', supine: 'Lying flat: in hepatopulmonary syndrome the dilated vessels at the bases get less blood, so oxygen rises', gooddown: 'Good lung down: gravity sends more blood to the healthy lung, so V/Q improves (for bleeding, bad lung down protects the good one)'};
    G.title(p.title || T[k] || T.situp);
  };
  A.tx_bronchodil = (G, p) => {
    G.bg('#16182a', '#06060c'); LF(G, 600);
    const f = G.k(.5, 5), k = p.kind || 'b2', c = G.ctx, dc = k === 'ipra' ? '#c08aff' : k === 'mag' ? '#9aff7a' : k === 'epi' ? '#ff8a6a' : '#5fd0ff', rl = G.airway(300, 320, 226, 1 - f, {sw: .7 - (k === 'epi' ? .6 : .25) * f, mu: k === 'ipra' ? .6 - .4 * f : .4}); G.flow(12, 5, u => [300 - rl * .5 + u * rl, 320 + Math.sin(u * 7) * rl * .4], .2 + .3 * f, (x, y) => G.dot(x, y, 5, '#bfe8ff', 4, .85));
    // one muscle cell of the wall, large: the drug lands on its receptors, the threads inside let go
    const L = 172 + 34 * f, T0 = 78 - 26 * f, X = 770, Y = 380; c.save(); c.strokeStyle = 'rgba(255,220,200,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(498, 260); c.lineTo(X - L, Y); c.moveTo(498, 380); c.lineTo(X - L, Y); c.stroke(); const cell = () => { c.beginPath(); c.moveTo(X - L, Y); c.bezierCurveTo(X - L * .5, Y - T0 * 1.3, X + L * .5, Y - T0 * 1.3, X + L, Y); c.bezierCurveTo(X + L * .5, Y + T0 * 1.3, X - L * .5, Y + T0 * 1.3, X - L, Y); c.closePath(); }; cell(); const g = c.createLinearGradient(0, Y - T0, 0, Y + T0); g.addColorStop(0, '#f0a49a'); g.addColorStop(.5, G.mix('#e0404a', '#cf7a7a', f)); g.addColorStop(1, '#8a2a34'); c.fillStyle = g; c.fill(); c.save(); c.clip(); for (let i = 0; i < 18; i++) { c.strokeStyle = i % 2 ? 'rgba(255,220,206,.45)' : 'rgba(110,20,34,.45)'; c.lineWidth = 2.4; c.beginPath(); const y = Y - T0 + i * T0 * 2 / 17; c.moveTo(X - L, y + (i % 2 ? 26 : -26) * (1 - f)); c.lineTo(X + L, y - (i % 2 ? 26 : -26) * (1 - f)); c.stroke(); } c.restore(); cell(); c.strokeStyle = '#7a1e28'; c.lineWidth = 4; c.stroke(); c.restore(); G.nucleus(X, Y, 24);
    for (let i = 0; i < 5; i++) { const x = X - 112 + i * 56, y = Y - T0 * (.98 - .13 * Math.abs(i - 2)); G.recep(x, y, -Math.PI / 2, Math.max(0, Math.min(1, f * 6 - i)), '#8fa8e8', f * 6 > i ? dc : null); } G.swarm(Math.round(12 * f), 3, X - 120, Y - 24, 240, 50, (x, y) => G.ion(x, y, k === 'mag' ? 'Mg' : k === 'ipra' ? '' : 'cAMP', '#ffd34a', 11), 6); G.flow(12, 2, u => [560 + u * 420, 130 + Math.sin(u * 12) * 34 + u * 60], .1, (x, y, i) => G.mol(x, y, 13, dc, i + G.t * .4));
    G.bar(930, 440, 32, 120, .3 + .6 * f, '#5fe08a', 'Airway');
    const T = {b2: 'Albuterol: beta-2 receptors → cAMP rises → airway smooth muscle relaxes (minutes)', ipra: 'Ipratropium blocks M3 muscarinic receptors: less vagal squeeze and less mucus', mag: 'Magnesium blocks calcium entry into the smooth muscle: it relaxes', epi: 'Epinephrine: beta-2 opens the airways; alpha-1 shrinks the swollen lining and raises BP', ketamine: 'Ketamine relaxes airway muscle and keeps breathing going'};
    if (G.lab) lbl(G, X, Y + 20, 'Smooth muscle relaxes: the airway widens', 720, 560, G.k(2, 3));
    G.title(p.title || T[k] || T.b2);
  };
  A.tx_chesttube = (G, p) => {
    G.bg('#121820', '#05070a');
    const c = G.ctx, u = G.k(.3, 2.2), dr = G.k(2.4, 7), k = p.kind || 'air', side = p.side ?? 0, s = side ? 1 : -1, ndl = p.needle, FC = k === 'air' ? 0 : k === 'blood' ? 'rgba(158,16,26,.92)' : k === 'pus' ? 'rgba(214,196,96,.92)' : k === 'chyle' ? 'rgba(240,240,225,.94)' : 'rgba(150,204,246,.66)';
    G.chest({[side ? 'l' : 'r']: k === 'air' ? {k: .42 + .57 * dr, tint: ['#5a3a6a', .3 * (1 - dr)]} : {k: .76 + .23 * dr, up: .5 * (1 - dr), fill: .5 * (1 - dr) + .02, fc: FC, speck: k === 'pus' ? 'pmn' : k === 'blood' ? 'rbc' : 0}, shift: -s * .5 * (1 - dr), rr: 28 - 12 * dr});
    if (k === 'air') G.flow(Math.round(26 * (1 - dr)) + 1, 4, q => [500 + s * (120 + q * 150), 180 + 200 * Math.abs(Math.sin(q * 31)) * (1 - q) + 124 * q], .3, (x, y) => G.dot(x, y, 5, '#bfe8ff', 6));
    const y0 = 300, xo = 500 + s * 420, tipx = 500 + s * (420 - 250 * u); if (ndl) { c.strokeStyle = '#dfe8ee'; c.lineWidth = 9; c.beginPath(); c.moveTo(xo, y0); c.lineTo(500 + s * (420 - 190 * u), y0); c.stroke(); c.fillStyle = '#ff9a3a'; c.fillRect(xo - 20 - s * 190 * u + s * 150, y0 - 16, 40, 32); G.flow(12, 7, q => [500 + s * (340 + q * 120), y0 + Math.sin(q * 20) * 9 * q], .9, (x, y) => G.dot(x, y, 4, '#dff6ff', 4, u * (1 - dr * .6))); }
    else { const tube = () => { c.beginPath(); c.moveTo(500 + s * 415, 600); c.bezierCurveTo(500 + s * 415, 420, 500 + s * 400, 330, 500 + s * 300, 316); if (u > .3) c.quadraticCurveTo(500 + s * 236, 306, 500 + s * (300 - 90 * (u - .3) / .7), 316 - 170 * (u - .3) / .7); }; c.lineCap = 'round'; for (const [w, q] of [[26, '#6f8a9a'], [21, '#eaf4fa'], [11, FC ? FC : '#b8d6e6']]) { tube(); c.strokeStyle = q; c.lineWidth = w; c.stroke(); }
      const bx = 500 + s * 415 - 62; c.fillStyle = 'rgba(214,232,242,.24)'; c.strokeStyle = '#d4e6f0'; c.lineWidth = 3; c.beginPath(); c.roundRect(bx, 452, 124, 138, 12); c.fill(); c.save(); c.clip(); c.fillStyle = FC || 'rgba(120,196,250,.6)'; const lv = FC ? 24 + 86 * dr : 44; c.fillRect(bx, 590 - lv, 124, lv); if (!FC) G.flow(12, 2, q => [bx + 62 + Math.sin(q * 30) * 26, 588 - q * 44], .9, (x, y) => G.dot(x, y, 5, '#eafaff', 2, 1 - dr * .8)); c.restore(); c.stroke(); }
    if (G.lab) { lbl(G, 500 + s * 290, ndl ? y0 : 316, ndl ? '14G cannula, 8 cm: 4th or 5th space, just in front of the mid-axillary line' : 'Tube over the top of the rib (vessels run under it), 4th–5th space mid-axillary', 500 + s * 385, 130, G.k(1, 2)); lbl(G, 500 + s * 130, 260, 'Lung re-expands as the space empties', 500 - s * 385, 480, G.k(3, 4)); }
    G.title(p.title || (ndl ? 'Needle decompression: lets the trapped air out under pressure (a hiss); always follow with a chest drain' : 'Chest drain: the air or fluid leaves into an underwater seal and the lung re-expands against the chest wall'));
  };
  A.tx_suction = (G, p) => {
    G.bg('#141a20', '#05070a'); LF(G, 600);
    const c = G.ctx, u = G.k(.3, 2.5), cl = G.k(2.5, 5), bron = p.kind === 'bronch'; [[880, 120], [880, 480]].forEach(([x, y], i) => alv(G, x, y, 80, {col: (1 - cl) * (bron && i === 1 ? .9 : bron ? 0 : .3), seed: i}));
    G.tree([[[[-20, 300], [300, 300], [480, 300]], 60], [[[400, 300], [540, 262], [680, 180], [800, 136]], 40], [[[400, 300], [540, 338], [680, 420], [800, 464]], 40]]);
    const mx = bron ? 700 : 340 - 220 * cl, my = bron ? 426 : 300, m = 1 - cl; if (m > .04) for (let i = 0; i < 4; i++) { const x = mx + (i - 1.5) * 26 * m, y = my + Math.sin(i * 2.4) * 16; G.blobPath(x, y, 40 * m + 3, 34 * m + 3, i + 2, .16); const g = c.createRadialGradient(x - 10, y - 12, 1, x, y, 44); g.addColorStop(0, '#fbf7cf'); g.addColorStop(1, '#b9ad5c'); c.fillStyle = g; c.fill(); }
    const P = bron ? [[-20, 300], [380, 300], [540, 338], [650, 402]] : [[-20, 300], [320, 300]], tip = G.along(P, u), q = () => { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...G.along(P, u * i / 40)); }; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, col] of bron ? [[38, '#0c0f12'], [32, '#30383f'], [8, '#6a7680']] : [[26, '#7f97a6'], [21, '#eef7fc'], [10, '#b0a24e']]) { q(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } if (bron) { G.glow(tip[0] + 20, tip[1] + 12, 90, '#fff6c8', .7); G.dot(tip[0], tip[1], 9, '#fff6c8', 12); } else G.flow(12, 4, v => [tip[0] - v * tip[0], 300], .8, (x, y) => G.dot(x, y, 5, '#e6dc9a', 0, m > .05 ? 1 : 0));
    if (G.lab) lbl(G, tip[0], tip[1], bron ? 'Bronchoscope: see, suction or grab what blocks the airway' : 'Suction catheter: no more than 10–15 s, pre-oxygenate', 330, 520, G.k(.6, 1.6));
    G.title(p.title || (bron ? 'Bronchoscopy: a camera down the airway to clear plugs, remove a foreign body, find a bleed or biopsy' : 'Suction clears the secretions; the airway re-opens and the collapsed alveoli refill'));
  };
  A.tx_anticoag = (G, p) => {
    G.bg('#1a1216', '#070507');
    const c = G.ctx, k = p.kind || 'heparin', f = G.k(.5, 6), lyse = k === 'tpa' || k === 'cdt';
    G.tube(40, 960, 300, 110, {wall: '#6a5aa0', lum: '#2a1f3a'});
    // clot: fibrin mesh with trapped red cells
    const size = lyse ? 1 - .9 * f : 1, grow = lyse ? 0 : (1 - f) * .2;
    c.save(); c.translate(500, 300); c.scale(size + grow, size + grow); c.fillStyle = '#6a0c14'; G.blobPath(0, 0, 160, 100, 4, .2); c.fill();
    c.strokeStyle = 'rgba(255,230,200,.6)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(-150 + i * 20, -90); c.lineTo(-120 + i * 16, 90); c.stroke(); } c.restore();
    G.swarm(Math.round(14 * size), 3, 380, 230, 240, 140, (x, y, i) => G.rbc(x, y, 10, i), 4);
    G.flow(Math.round(4 + 16 * (lyse ? f : .3)), 2, u => [40 + u * 920, 300 + Math.sin(u * 20) * 60 * (lyse ? f : .2) + (u > .3 && u < .7 ? (lyse ? 0 : 140 * Math.sign(Math.sin(u * 30))) : 0)], .1, (x, y, i) => G.rbc(x, y, 10, i));
    G.flow(14, 7, u => [60 + u * 400, 160 + Math.sin(u * 8) * 20], .14, (x, y) => G.dot(x, y, 7, lyse ? '#ffd34a' : '#5fd0ff', 8));
    const L = {heparin: 'Heparin boosts antithrombin: it stops the clot growing (your own system slowly dissolves it)', lmwh: 'Low-molecular-weight heparin: mainly blocks factor Xa; weight-based, safe in pregnancy', doac: 'Apixaban / rivaroxaban block factor Xa directly (oral)', tpa: 'Alteplase turns plasminogen into plasmin, which cuts the fibrin mesh: the clot dissolves in hours (bleeding risk)', cdt: 'Catheter-directed lysis or a suction catheter removes the clot right where it sits'};
    if (G.lab) lbl(G, 500, 300, lyse ? 'Fibrin mesh cut by plasmin' : 'Clot stops growing', 500, 500, G.k(1, 2));
    G.title(p.title || L[k] || L.heparin);
  };
  A.tx_antidote = (G, p) => {
    G.bg('#16162a', '#06060c');
    const f = G.k(.5, 4), k = p.kind || 'naloxone';
    G.tissue(0, 0, 1000, 600, '#5a4a6a', 5, 130, .3);G.coat(500, 1330, 1000, 1000, {org: 0}, '#c9a8b4', '#8a5a78'); for (let i = 0; i < 6; i++) { const x = 170 + i * 130, y = 330 + (x - 500) ** 2 / 2000, on = i / 6 < f; G.recep(x, y, -Math.PI / 2, on ? 0 : 1, on ? '#7aa890' : '#c070ff', on ? '#5fe08a' : '#c070ff'); if (on) G.mol(x - 40 - 160 * f, 210 - 80 * f, 15, '#c070ff', G.t + i); } G.flow(8, 2, u => [40 + u * 900, 120 + Math.sin(u * 14) * 40], .1, (x, y, i) => G.mol(x, y, 13, '#5fe08a', i + G.t * .5));
    const rr = 6 + 10 * f; G.text(500, 520, 'Breathing rate ' + Math.round(rr) + ' / min', {fs: 24, w: 800, col: rr > 10 ? '#a8f0c0' : '#ff9a8a'});
    if (G.lab) lbl(G, 170, 290, k === 'naloxone' ? 'Naloxone knocks the opioid off the mu receptor' : 'Antidote binds the poison', 300, 120, G.k(.5, 1.5));
    const T = {naloxone: 'Naloxone: small doses (0.04–0.1 mg) restore breathing without throwing the patient into withdrawal; it wears off before many opioids (re-dose or infuse)', hydroxo: 'Hydroxocobalamin binds cyanide to form cyanocobalamin (vitamin B12), which the kidneys excrete', hbo: 'High-pressure oxygen pushes CO off hemoglobin much faster'};
    G.title(p.title || T[k] || T.naloxone);
  };
  // a smooth hose with blood cells running through it
  const hose = (G, P, w, col, cell, n = 12, sp = .12) => { const c = G.ctx, q = () => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const e = P[P.length - 1]; c.lineTo(e[0], e[1]); }; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [k, s] of [[w, '#dfe8ee'], [w * .8, col], [w * .24, 'rgba(255,255,255,.35)']]) { q(); c.strokeStyle = s; c.lineWidth = k; c.stroke(); } const S = []; for (let i = 1, a = P[0]; i < P.length - 1; i++) { const m = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]; for (let k = 0; k < 8; k++) { const t = k / 8; S.push([0, 1].map(j => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * P[i][j] + t * t * m[j])); } a = m; } S.push(P[P.length - 1]); G.flow(n, w + n, u => G.along(S, u), sp, (x, y, i) => G.rbc(x, y, w * .3, i, cell)); };
  A.tx_ecmo = (G, p) => {
    G.bg('#141a22', '#05080c');
    const c = G.ctx, f = G.k(.5, 4); c.save(); c.translate(-190, 0); G.chest({rr: 10, l: {tint: ['#3a1420', .45 - .25 * f]}, r: {tint: ['#3a1420', .45 - .25 * f]}, ribs: 0}); c.restore();
    // drainage from the vena cava, membrane lung, return to the right atrium
    hose(G, [[262, 620], [264, 560], [262, 500], [258, 440], [258, 400]].reverse(), 22, '#4a1c4c', '#6a58a8', 7); hose(G, [[264, 590], [330, 590], [560, 590], [640, 560], [664, 470]], 22, '#4a1c4c', '#6a58a8', 12);
    hose(G, [[850, 210], [850, 90], [700, 40], [420, 40], [250, 40], [256, 150], [262, 330]], 20, '#a8141e', RED, 18);
    // pump head with its spinning cone
    const X = 690, Y = 420; const g = c.createRadialGradient(X - 20, Y - 24, 6, X, Y, 74); g.addColorStop(0, '#f2f8fc'); g.addColorStop(1, '#6a7d8c'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, 72, 0, TAU); c.fill(); c.fillStyle = '#4a1c4c'; c.beginPath(); c.arc(X, Y, 56, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + G.t * 6; c.strokeStyle = '#d8c8e8'; c.lineWidth = 6; c.beginPath(); c.moveTo(X + Math.cos(a) * 12, Y + Math.sin(a) * 12); c.quadraticCurveTo(X + Math.cos(a + .5) * 34, Y + Math.sin(a + .5) * 34, X + Math.cos(a + .6) * 52, Y + Math.sin(a + .6) * 52); c.stroke(); } hose(G, [[742, 400], [762, 380], [770, 350], [790, 330]], 20, '#4a1c4c', '#6a58a8', 3);
    // the membrane lung: thousands of hollow fibers, blood outside, oxygen inside
    c.save(); c.translate(870, 300); c.fillStyle = 'rgba(214,232,242,.24)'; c.strokeStyle = '#dcebf4'; c.lineWidth = 5; c.beginPath(); c.roundRect(-92, -110, 190, 220, 16); c.fill(); c.stroke(); const bl = c.createLinearGradient(-80, 60, 80, -60); bl.addColorStop(0, '#4a2450'); bl.addColorStop(.55, '#8a1c34'); bl.addColorStop(1, '#d0202a'); c.fillStyle = bl; c.fillRect(-78, -96, 162, 192); for (let i = 0; i < 17; i++) { const y = -90 + i * 11.4; c.strokeStyle = '#f2f6f8'; c.lineWidth = 5; c.beginPath(); c.moveTo(-78, y); c.lineTo(84, y); c.stroke(); c.strokeStyle = 'rgba(90,120,140,.5)'; c.lineWidth = 1.4; c.stroke(); } c.restore(); G.flow(12, 3, (u, i) => [790 + u * 166, 210 + (i * 5 % 17) * 11.4], .25, (x, y) => G.dot(x, y, 4, '#7fd8ff', 6)); G.text(870, 440, 'Sweep gas: O₂ in, CO₂ out', {fs: 15, w: 700});
    if (G.lab) { lbl(G, 870, 300, 'Membrane lung (oxygenator)', 860, 500, G.k(1, 2)); lbl(G, 690, 420, 'Pump', 560, 480, G.k(.6, 1.4)); lbl(G, 259, 470, 'Drains dark blood from the vena cava', 170, 555, G.k(.3, 1)); lbl(G, 262, 320, 'Returns red blood to the right atrium', 470, 100, G.k(1.4, 2.4)); }
    if (G.lab) { G.text(825, 528, 'Before: high ventilator pressures and 100% oxygen', {fs: 14, col: '#ffb04a', w: 700, box: [660, 508, 990, 552], top: 1}); G.text(825, 574, 'On ECMO: the machine exchanges the gas, the ventilator rests', {fs: 14, col: '#5fe08a', w: 700, box: [660, 554, 990, 598], top: 1}); }
    G.title(p.title || 'VV-ECMO: blood drained from a big vein runs through a membrane lung that adds O₂ and removes CO₂, then returns: the lungs can rest on very gentle settings');
  };
  A.tx_insulin = (G, p) => {
    G.bg('#1a1814', '#070605');
    const f = G.k(.5, 5);
    G.cell(500, 330, 300, 190, {fill: '#c8a080', edge: '#6a4a30', org: 6});
    G.flow(12, 2, u => [80 + u * 260, 200 + u * 100], .15, (x, y) => G.dot(x, y, 9, '#5fe08a', 8));
    G.flow(Math.round(4 + 14 * f), 5, u => [200 + u * 300, 430 - u * 100], .2, (x, y) => G.ion(x, y, 'Glu', '#ffd34a', 11));
    G.flow(Math.round(2 + 8 * f), 9, u => [180 + u * 320, 480 - u * 140], .2, (x, y) => G.ion(x, y, 'K⁺', '#c08aff', 10));
    G.bar(880, 120, 34, 150, 1 - .6 * f, '#ff9a6a', 'Ketones'); G.bar(830, 120, 34, 150, 1 - .4 * f, '#ffd34a', 'Glucose');
    G.title(p.title || 'Insulin moves glucose and potassium into cells and switches off ketone production: watch K⁺ fall (replace it); fluids first');
  };
  A.tx_ettfix = (G, p) => { A.vent_tube(G, Object.assign({}, p, {kind: p.kind || 'disp'})); };

  // ---------------------------------------------------------------- what each case is: cause, gas exchange, reflexes
  const M = {
    normal: {a: 'normal_breath', vq: 'none', comp: 0, d: 'Healthy lungs: about 300 million alveoli give 70 m² of exchange surface. Breathing is driven mainly by CO₂ (central chemoreceptors in the medulla) and, when oxygen falls below about 60 mmHg, by the carotid bodies.'},
    pna: {a: 'alv_infect', vq: 'shunt', comp: 'sepsis', d: 'Bacteria (most often <i>Streptococcus pneumoniae</i>; also <i>Haemophilus</i>, <i>Staph aureus</i>, Gram-negatives, <i>Legionella</i> and atypicals) reach the alveoli by micro-aspiration. Alveolar macrophages are overwhelmed and release IL-1, IL-8 and TNF; neutrophils pour out of the capillaries and, with fibrin, red cells and fluid, fill the airspaces (consolidation). The same cytokines spill into the blood and cause fever and, when severe, sepsis.'},
    aspir: {a: 'alv_infect', ap: {kind: 'aspir'}, vq: 'shunt', comp: 'sepsis', d: 'Stomach contents or mouth bacteria go the wrong way when swallowing or consciousness is impaired. Acid burns the airway lining within minutes (chemical pneumonitis); mouth flora, including anaerobes, can then cause infection over days. Gravity decides where it lands: lying flat, the posterior segments of the upper lobes and superior segments of the lower lobes; upright, the basal segments, usually on the right.'},
    abscess: {a: 'alv_infect', ap: {kind: 'abscess'}, vq: 'shunt', comp: 'sepsis', d: 'Mouth anaerobes aspirated into a dependent segment destroy lung tissue: the center liquefies into pus and, once it drains into a bronchus, leaves a cavity with an air-fluid level. Poor teeth, alcohol and impaired swallowing are the usual set-up.'},
    viral: {a: 'alv_viral', vq: 'diff', comp: 'hypox', d: 'The virus infects the type I and type II cells lining the alveoli. The wall swells and leaks a thin fluid, giving ground-glass haze, and surfactant falls. Oxygen has further to diffuse and some units close: SpO₂ falls while CO₂ is normal, so the patient may feel surprisingly well ("happy hypoxia"). Severe cases progress to ARDS.'},
    pcp: {a: 'alv_viral', ap: {kind: 'pcp'}, vq: 'diff', comp: 'hypox', d: '<i>Pneumocystis jirovecii</i> (a fungus) grows in the alveoli when CD4 counts fall under 200. Its cysts and a foamy exudate coat the alveolar surface; inflammation thickens the interstitium. Classic picture: oxygen drops on walking, near-normal chest sounds, bilateral perihilar haze, high LDH and beta-D-glucan.'},
    tb: {a: 'granuloma', vq: 'shunt', comp: 0, d: '<i>Mycobacterium tuberculosis</i> is inhaled in droplets. Macrophages swallow it but cannot kill it; T cells wall it into granulomas with caseous (cheese-like) centers. Years later, when immunity wanes, the bacilli reactivate where oxygen is highest (the upper lobe apices), the center liquefies and empties into a bronchus, leaving a cavity full of bacilli that are coughed out.'},
    ards: {a: 'alv_ards', vq: 'shunt', comp: 'hypox', d: 'A trigger (sepsis, pneumonia, aspiration, trauma, transfusion, pancreatitis, drowning) sets off inflammation in the lung capillaries. Neutrophils release proteases and oxygen radicals; the alveolar-capillary barrier breaks and protein-rich fluid floods the alveoli. Surfactant is washed out and inactivated, so alveoli collapse, and hyaline membranes (protein and dead cells) line the airspaces. Berlin definition: within 1 week, bilateral opacities, not fully explained by heart failure, PaO₂/FiO₂ ≤ 300 on PEEP ≥ 5.'},
    edema: {a: 'alv_edema', vq: 'shunt', comp: 'hypox', d: 'Starling forces: when lung capillary pressure rises above about 18–20 mmHg (left heart failure, fluid overload, hypertensive crisis, mitral disease) fluid is pushed out faster than the lymphatics can return it. It fills the interstitium first (Kerley B lines, peribronchial cuffing) and then the alveoli, from the hila outward (bat wing). The fluid is low in protein, unlike ARDS.'},
    blood: {a: 'alv_blood', vq: 'shunt', comp: 'hypox', d: 'Bleeding into the airspaces: diffuse alveolar hemorrhage from capillaritis (vasculitis, anti-GBM disease, lupus) or a bleeding bronchial artery (TB, bronchiectasis, cancer, aspergilloma). Blood fills alveoli (shunt) and, if massive, drowns the airway: the danger in massive hemoptysis is asphyxiation, not blood loss.'},
    asthma: {a: 'airway_spasm', ap: {kind: 'asthma'}, vq: 'low', comp: 'hypercap', d: 'A trigger (allergen, virus, cold air, exercise, NSAIDs) activates mast cells and Th2 inflammation. Histamine and leukotrienes contract the airway smooth muscle; eosinophils and edema thicken the lining; thick mucus plugs the small airways. Breathing out becomes slow, air is trapped (dynamic hyperinflation), and the patient breathes at high lung volumes, which is exhausting. A normal or rising CO₂ in a severe attack means tiring.'},
    copd: {a: 'emphysema', vq: 'low', comp: 'hypercap', d: 'Years of smoke cause chronic bronchitis (mucus gland hypertrophy, narrowed small airways) and emphysema (proteases destroy alveolar walls). An exacerbation, usually viral or bacterial, adds bronchospasm, mucus and inflammation. Air is trapped, the diaphragm is flattened and weak, and CO₂ rises. In chronic retainers the kidneys hold bicarbonate, so the pH tells you how acute it is.'},
    plug: {a: 'plug', ap: {kind: 'mucus'}, vq: 'shunt', comp: 'hypox', d: 'Thick secretions that cannot be cleared (pain after surgery, weak cough, sedation) block a bronchus. The gas trapped beyond is absorbed into the blood within hours, so the lobe collapses (resorption atelectasis), pulling the fissures, trachea and heart toward it. Blood still flows through the collapsed lobe: shunt.'},
    fb: {a: 'plug', ap: {kind: 'fb'}, vq: 'shunt', comp: 'hypox', d: 'An inhaled object most often lodges in the right main or right lower lobe bronchus (wider, shorter and more vertical). A partial block can act as a ball valve: air gets in but not out (hyperinflation on the expiratory film); a complete block causes collapse beyond it.'},
    tumour: {a: 'plug', ap: {kind: 'tumour'}, vq: 'shunt', comp: 'hypox', d: 'A central tumor grows inside or presses on a bronchus. The lobe beyond collapses and can become infected (post-obstructive pneumonia). A right upper lobe collapse with a central mass gives the "S sign of Golden".'},
    atel: {a: 'plug', ap: {kind: 'atel'}, vq: 'shunt', comp: 'hypox', d: 'After surgery, anesthesia, pain, obesity and lying flat reduce the functional residual capacity below the closing capacity: small airways in the lung bases close during normal breaths and the alveoli behind them collapse. Commonest cause of low oxygen in the first 48 hours after surgery.'},
    mainstem: {a: 'plug', ap: {kind: 'mainstem'}, vq: 'shunt', comp: 'hypox', d: 'An endotracheal tube pushed too far usually enters the right main bronchus (straighter path). The left lung gets no ventilation and collapses, the right gets all the volume (high pressures, risk of barotrauma). Clues: absent left breath sounds, high peak and plateau, tube mark deeper than 21–23 cm at the teeth.'},
    ptx: {a: 'pleura_air', vq: 'shunt', comp: 'hypox', d: 'Air in the pleural space breaks the seal that holds the lung against the chest wall, so the lung recoils toward its root. Primary: tall, young smokers with small apical blebs. Secondary: underlying lung disease (COPD, cystic fibrosis), which tolerates it far worse. Iatrogenic: central line, pleural tap, ventilation.'},
    tension: {a: 'pleura_air', ap: {tension: true}, vq: 'shunt', comp: 'shockobs', d: 'A flap of tissue acts as a one-way valve: air enters the pleural space with each breath (or each ventilator breath) and cannot leave. Pressure rises until it collapses the lung, pushes the mediastinum across and kinks the great veins, so venous return and cardiac output fall: obstructive shock. It is a clinical diagnosis: decompress before the X-ray.'},
    eff: {a: 'pleura_fluid', vq: 'shunt', comp: 'hypox', d: 'Pleural fluid builds up when production outruns lymphatic drainage. Transudates come from pressure (heart failure, cirrhosis, low albumin); exudates from leaky, inflamed or cancerous pleura (Light\'s criteria: protein or LDH ratios). Fluid pools at the base, blunts the costophrenic angle and compresses the lung above it.'},
    flail: {a: 'flail', vq: 'shunt', comp: 'hypox', d: 'Three or more adjacent ribs broken in two or more places leave a free segment that moves paradoxically. The bigger problem is the bruised lung underneath (pulmonary contusion: bleeding and edema that worsen over 24–72 hours) and pain that stops the patient breathing deeply or coughing.'},
    pe: {a: 'pe_clot', vq: 'dead', comp: 'shockobs', d: 'Virchow\'s triad (stasis, vessel injury, hypercoagulability) makes a clot in a deep leg or pelvic vein. A piece breaks off, travels through the right heart and lodges in the pulmonary arteries. The lung beyond is ventilated but not perfused (dead space); blood is diverted to the rest of the lung, which then has too much blood for its air (low V/Q), so oxygen falls. A large clot raises pulmonary artery pressure: the thin right ventricle dilates, bows the septum into the left and can fail.'},
    fat: {a: 'pe_clot', ap: {kind: 'fat'}, vq: 'shunt', comp: 'hypox', d: 'Marrow fat enters torn veins after long-bone or pelvic fractures. The globules block lung and brain capillaries and are broken down into free fatty acids that injure the capillary wall (an ARDS-like leak). Classic triad 24–72 hours after the injury: hypoxia, confusion and a petechial rash on the upper body.'},
    air: {a: 'pe_clot', ap: {kind: 'air'}, vq: 'dead', comp: 'shockobs', d: 'Air sucked into an open central vein (line insertion or removal with the patient upright, or a disconnected line) collects as foam in the right ventricle and pulmonary arteries. More than about 3–5 mL/kg can block the RV outflow ("air lock") and stop the circulation.'},
    septicemb: {a: 'pe_clot', ap: {kind: 'septic'}, vq: 'dead', comp: 'sepsis', d: 'Infected fragments break off a tricuspid valve vegetation (people who inject drugs, infected lines) and seed the lungs: many small round nodules, often cavitating, at the periphery.'},
    ph: {a: 'vasc_ph', vq: 'low', comp: 'hypox', d: 'In pulmonary arterial hypertension the small pulmonary arteries thicken (smooth muscle and intimal growth) and narrow. Pressure rises; the right ventricle hypertrophies and then dilates and fails, with a raised JVP, liver congestion and leg edema. Low cardiac output and syncope on exertion are late, dangerous signs.'},
    hps: {a: 'vasc_ph', ap: {kind: 'hps'}, vq: 'diff', comp: 'hypox', d: 'Liver disease releases vasodilators (nitric oxide) that widen lung capillaries, mostly at the bases. Red cells rush through the middle of wide vessels too fast to load oxygen. Sitting up sends more blood to the bases, so oxygen falls when upright (orthodeoxia) and breathlessness eases lying down (platypnea).'},
    opioid: {a: 'drive_low', vq: 'hypo', comp: 0, d: 'Opioids act on mu receptors in the brainstem breathing center (pre-Bötzinger complex), blunting the response to CO₂. Breaths become slow and shallow; CO₂ rises and causes drowsiness, which deepens the problem. On oxygen the SpO₂ can look fine while CO₂ climbs: watch the rate, sedation level and EtCO₂, not just the saturation.'},
    ohs: {a: 'drive_low', ap: {kind: 'ohs'}, vq: 'hypo', comp: 'hypercap', d: 'Severe obesity (BMI over 30) with awake hypercapnia (PaCO₂ over 45) without another cause. The heavy chest wall and abdomen reduce lung volumes, the brainstem\'s CO₂ response is blunted, and most also have obstructive sleep apnea. High-flow oxygen can raise CO₂ further.'},
    nm: {a: 'nm_weak', vq: 'hypo', comp: 'hypercap', d: 'The lungs are healthy; the pump is weak. As the diaphragm fails, breaths become shallow, the cough weakens, secretions pool and the bases collapse. CO₂ rises late: track the vital capacity and negative inspiratory force. Danger signs (20/30/40 rule): VC under 20 mL/kg, NIF weaker than −30 cmH₂O, expiratory pressure under 40.'},
    acid: {a: 'acid_drive', vq: 'none', comp: 0, d: 'The lungs are the fast buffer for a metabolic acidosis. Acid stimulates the chemoreceptors and the patient breathes deep and fast (Kussmaul), lowering PaCO₂. Expected PaCO₂ (Winter\'s formula) = 1.5 × HCO₃ + 8 ± 2. If the patient is intubated, the ventilator must match this huge minute ventilation, or the pH crashes.'},
    co: {a: 'toxic_co', ap: {cn: true}, vq: 'none', comp: 0, d: 'Carbon monoxide binds hemoglobin about 200 to 250 times more tightly than oxygen and shifts the dissociation curve left, so less oxygen is carried and less is released. Pulse oximeters read carboxyhemoglobin as oxyhemoglobin (falsely normal SpO₂): use co-oximetry. Cyanide from burning plastics blocks cytochrome oxidase, so cells cannot use oxygen (lactate over 8 suggests it). Hot gases also burn the upper airway, which swells over hours.'},
    methb: {a: 'toxic_co', ap: {met: true}, vq: 'none', comp: 0, d: 'An oxidizing drug (here benzocaine) takes an electron from the iron in hemoglobin: Fe²⁺ becomes Fe³⁺ (methemoglobin), which cannot hold oxygen. The normal hemes in the same molecule grip their oxygen more tightly (curve shifts left), so tissues get even less. The lungs work perfectly and PaO₂ is high, but the blood is chocolate brown. Pulse oximeters drift toward 85% whatever the true value.'},
    mold: {a: 'mold', vq: 'shunt', comp: 'sepsis', d: 'Inhaled <i>Aspergillus</i> spores are normally killed by macrophages and neutrophils. Without neutrophils they sprout into branching hyphae that grow through vessel walls. The vessels clot and bleed: a core of dead lung with a rim of blood (the halo on CT). As neutrophils come back, the dead core shrinks away from the wall (air crescent) and can bleed heavily.'},
    diaph: {a: 'diaph', vq: 'shunt', comp: 'hypox', d: 'A blow to the abdomen raises its pressure so sharply that the diaphragm splits, usually on the left behind the spleen where the liver gives no protection. Breathing in then sucks the stomach, spleen or bowel up into the chest with each breath. The left lower lobe is squashed, half of the breathing pump is lost, and a stomach full of gas can push the heart across like a tension pneumothorax.'},
    upper: {a: 'upper_airway', vq: 'hypo', comp: 'hypox', d: 'Swelling above the trachea (epiglottis, larynx, tongue). Resistance rises with the fourth power of narrowing, so a small change in swelling can turn a noisy airway into a closed one. Stridor, drooling, a muffled voice and sitting forward (tripod) are warnings; do not lie the patient flat or examine the throat with a tongue depressor.'},
    fib: {a: 'fibrosis', vq: 'diff', comp: 'hypox', d: 'Repeated micro-injury to the alveolar lining heals with fibroblasts and collagen instead of normal tissue. The lungs become small and stiff (restrictive), the barrier thickens (low DLCO), and oxygen falls especially with exercise. Acute exacerbations add diffuse alveolar damage on top and carry a high mortality.'},
    dope: {a: 'vent_tube', vq: 'hypo', comp: 0, d: 'When a ventilated patient suddenly gets worse, think DOPE: Displaced tube (esophagus, right main bronchus, out), Obstruction (secretions, kink, biting), Pneumothorax, Equipment (oxygen supply, circuit, ventilator). Take the patient off the ventilator and bag with 100% oxygen: if bagging is easy the problem is the machine; if hard, it is the tube or the patient.'},
    wean: {a: 'balance', vq: 'none', comp: 0, d: 'Weaning succeeds when the breathing muscles can carry the load. Daily: sedation hold, then a spontaneous breathing trial (CPAP or low pressure support) for 30 to 120 minutes. Failure looks like rising RR, falling VT, sweating, agitation and paradoxical breathing.'},
  };
  // which mechanism each case uses (explicit where flags would mislead, then by its diagnosis flags)
  const BYID = {'normal': 'normal', 'normal-vent': 'normal', 'covid': 'viral', 'pcp': 'pcp', 'tb': 'tb', 'abscess': 'abscess', 'fbody': 'fb', 'lungca': 'tumour', 'mucus': 'plug', 'sci-plug': 'plug', 'atelect': 'atel', 'mainstem': 'mainstem',
    'trali': 'ards', 'drowning': 'ards', 'mrsa-flu': 'ards', 'flu-ards-ecmo': 'ards', 'fat-embolism': 'fat', 'air-embolism': 'air', 'septic-emboli': 'septicemb', 'pah': 'ph', 'cteph': 'ph', 'hps': 'hps', 'hape': 'edema', 'npe': 'edema', 'reexp-edema': 'edema',
    'dah': 'blood', 'hemoptysis': 'blood', 'ohs': 'ohs', 'opioid': 'opioid', 'opioid-pca': 'opioid', 'dka': 'acid', 'salicylate': 'acid', 'co': 'co', 'epiglottitis': 'upper', 'postext-stridor': 'upper', 'burn-airway': 'upper', 'burn-eschar': 'atel', 'anaphylaxis': 'asthma', 'ipf': 'fib',
    'dope-disp': 'dope', 'dope-obst': 'dope', 'dope-equip': 'dope', 'cuffleak': 'dope', 'wean': 'wean', 'wean-fail': 'wean', 'flail': 'flail', 'tension': 'tension', 'dope-ptx': 'tension', 'acs-sickle': 'pna', 'boerhaave': 'eff', 'copd-pna': 'copd', 'asthma-vent': 'asthma', 'trach-disp': 'dope', 'trach-block': 'dope', 'trach-bleed': 'blood', 'air-leak': 'ptx', 'ace-angio': 'upper', 'methb': 'methb', 'ipa': 'mold', 'bronch-rupture': 'ptx', 'diaph-rupture': 'diaph', 'ludwig': 'upper', 'comfort-wd': 'fib'};
  // case-specific mechanism text (cases6.js): replaces the general text of the shared animation
  const OWN = {
    'air-leak': 'Dead, infected lung leaves a hole between the small airways and the pleural space (bronchopleural fistula). Each ventilator breath takes the easiest path, and part of it escapes through the hole and out of the chest drain. The alveoli get less than the set tidal volume, so CO₂ rises. Flow through the hole keeps it from healing, which is why lower pressures are the treatment.',
    'bronch-rupture': 'Sudden crushing of the chest with a closed glottis stretches and tears the airway near the carina, where it is fixed in place. Air pours into the pleura, mediastinum and skin faster than a drain can remove it, so the lung stays down. Blood still flows through the collapsed lung: shunt.',
    'ace-angio': 'ACE normally destroys bradykinin as well as making angiotensin II. With an ACE inhibitor, bradykinin builds up and acts on B2 receptors: vessels in the tongue, lips and larynx leak and swell. No mast cells or histamine are involved, so there are no hives, and epinephrine and antihistamines barely help.',
    'ludwig': 'Bacteria from an infected lower molar spread into the submandibular and sublingual spaces on both sides. The tissue swells inside a tight ring of bone and fascia, so the only way to go is up and back: the tongue is pushed against the palate and over the airway. Pus can also track down the neck into the chest.',
    'comfort-wd': 'Repeated micro-injury has replaced her lung tissue with scar. The lungs are small and stiff and oxygen crosses the thick barrier poorly. The ventilator keeps gas moving but cannot reverse the scarring, so more time on it no longer leads toward recovery. Comfort care changes the goal from numbers to the relief of breathlessness, pain and fear.'};
  const OWNT = {'air-leak': 'A hole from the airways to the pleural space: part of every ventilator breath escapes through the drain', 'bronch-rupture': 'The torn bronchus pours air into the chest faster than the drain can take it out', 'ace-angio': 'Bradykinin makes the tongue and larynx leak and swell: the airway narrows', 'ludwig': 'Swelling of the floor of the mouth pushes the tongue up and back over the airway'};
  // stepfit.js: the words of one case where the shared mechanism does not fit it
  function mechOf(c) { const m = mechOf0(c), F = window.LUNGFIT?.m?.[c.id]; if (F) { if (F.d) m.d = F.d; if (F.title) m.ap = Object.assign({}, m.ap, {title: F.title}); if (F.comp !== undefined) m.comp = F.comp; if (F.vq) m.vq = F.vq; } return m; }
  function mechOf0(c) {
    const dx = c.dx || {};
    const L7 = window.LUNG7, L7c = L7?.m[c.id]; let k = BYID[c.id];
    if (!k) k = dx.ards ? 'ards' : dx.pe ? 'pe' : dx.ptx ? (dx.ptx.tension ? 'tension' : 'ptx') : (dx.effusion != null || dx.hemothorax || dx.empyema) ? 'eff' : dx.edema ? 'edema' : dx.asthma ? 'asthma' : dx.copd ? 'copd' : dx.aspiration ? 'aspir' : dx.nm ? 'nm' : dx.opioid ? 'opioid' : dx.infection ? 'pna' : dx.plug != null ? 'plug' : 'normal';
    if (L7c) k = L7c.k;
    const m = Object.assign({}, M[k] || {a: L7c?.a, comp: 0, vq: 'low', d: ''}); m.key = k; m.ap = Object.assign({}, m.ap || {}); if (OWN[c.id]) m.d = OWN[c.id]; if (OWNT[c.id]) m.ap.title = OWNT[c.id]; if (L7c) { for (const q of ['a', 'vq', 'comp', 'd']) if (L7c[q] !== undefined) m[q] = L7c[q]; Object.assign(m.ap, L7c.ap || {}); m.own = 1; return m; } if (c.id === 'ace-angio') m.ap.lb = 'Swollen larynx: bradykinin leak'; if (c.id === 'ludwig') m.ap.lb = 'Airway squeezed from above';
    // case-specific details for the cause animation
    if (k === 'eff') { m.ap.side = dx.badSide ?? (dx.effusion || 0); m.ap.fluid = dx.hemothorax ? 'blood' : dx.empyema ? 'pus' : dx.chyle ? 'chyle' : dx.malignant ? 'exud' : 'trans'; }
    if (k === 'ptx' || k === 'tension') m.ap.side = dx.ptx?.side ?? dx.badSide ?? 0;
    if (k === 'edema') m.ap.kind = c.id === 'hape' ? 'hape' : c.id === 'npe' ? 'npe' : c.id === 'reexp-edema' ? 'reexp' : 'cardio';
    if (k === 'blood' && c.id === 'dah') m.ap.kind = 'gbm';
    if (k === 'asthma' && c.id === 'anaphylaxis') m.ap.kind = 'anaph';
    if (k === 'nm') m.ap.kind = /gbs|guillain/i.test(c.id + c.t) ? 'gbs' : /als/i.test(c.id) ? 'als' : c.id === 'sci-plug' ? 'sci' : 'mg';
    if (k === 'plug' && c.id === 'sci-plug') m.ap.kind = 'mucus';
    if (k === 'upper') m.ap.kind = (c.id === 'postext-stridor' || c.id === 'burn-airway' || c.id === 'ace-angio' || c.id === 'ludwig') ? 'stridor' : 'epig';
    if (k === 'dope') m.ap.kind = {'dope-disp': 'disp', 'dope-obst': 'obst', 'dope-equip': 'equip', cuffleak: 'cuff', 'trach-disp': 'disp', 'trach-block': 'obst'}[c.id];
    if (k === 'wean') m.ap.fail = c.id === 'wean-fail';
    if (k === 'acid') m.ap.kind = c.id === 'salicylate' ? 'sal' : 'dka';
    if (c.id === 'acs-sickle') m.ap.kind = 'sickle';
    return m;
  }
  const VQTXT = {
    shunt: 'Shunt: blood flows past alveoli that are full of fluid, pus or collapsed, so it returns to the left heart still deoxygenated. Shunted blood never meets the extra oxygen, so a big shunt responds poorly to FiO₂: the fix is to open or clear the alveoli (PEEP, drainage, antibiotics, diuretics, re-expansion). A–a gradient is wide.',
    dead: 'Dead space: alveoli get air but no blood, so that ventilation is wasted. The rest of the lung gets more blood than air (low V/Q), which is what drops the oxygen. EtCO₂ falls well below the arterial CO₂ (a wide PaCO₂–EtCO₂ gap). The patient must breathe more to keep CO₂ normal.',
    low: 'Low V/Q: narrowed or plugged airways let in less air than the blood flowing past needs. Extra oxygen corrects this well because some air still reaches those alveoli. Air trapping and tiring muscles then add hypoventilation: CO₂ rises.',
    diff: 'Diffusion limitation: the barrier between air and blood is thicker (or the blood passes too fast), so equilibrium is not reached in the 0.75 s a red cell spends in the capillary. Oxygen falls most during exercise, when the transit time is shortest. Extra oxygen helps.',
    hypo: 'Hypoventilation: not enough fresh air reaches the alveoli in total. CO₂ rises and the alveolar oxygen falls in step (alveolar gas equation), but the A–a gradient stays normal because the lungs themselves are fine. The fix is more ventilation, not just more oxygen.',
    none: 'Gas exchange in the lungs is not the main problem here: the A–a gradient is normal. Watch the CO₂, pH and the work of breathing.'};
  const COMP = {
    hypox: {p: {sensor: 'Carotid bodies sense low O₂', breath: true, hr: 110, lines: ['Low O₂ (PaO₂ under 60) → faster, deeper breathing; CO₂ falls (respiratory alkalosis)', 'Sympathetic drive: heart rate and cardiac output rise to deliver more O₂', 'Hypoxic vasoconstriction diverts blood from bad lung to good']}, d: 'Low oxygen is sensed by the carotid bodies once PaO₂ falls below about 60 mmHg (the knee of the dissociation curve). Breathing speeds up and blows off CO₂ (early respiratory alkalosis); sympathetic drive raises heart rate and cardiac output. In the lung itself, hypoxic pulmonary vasoconstriction narrows arteries to poorly ventilated units and sends blood to better ones. Accessory muscles (sternocleidomastoid, scalenes) join in as the work rises. Signs of tiring: rising CO₂, paradoxical abdominal movement, falling rate, drowsiness.'},
    hypercap: {p: {sensor: 'Medulla senses CO₂ / pH', breath: true, hr: 105, lines: ['CO₂ rises → pH falls (respiratory acidosis)', 'Kidneys hold bicarbonate over 3–5 days (chronic compensation)', 'Tiring muscles: CO₂ climbs, drowsiness (CO₂ narcosis)']}, d: 'Rising CO₂ is sensed mainly by the central chemoreceptors (medulla) through the fall in CSF pH. The patient works harder, but with obstruction or weak muscles the extra effort fails: CO₂ climbs and the pH falls. Acutely, HCO₃ rises about 1 per 10 mmHg of CO₂; chronically, the kidneys hold about 3.5 per 10 over 3 to 5 days. Drowsiness from CO₂ (narcosis) is a late sign.'},
    sepsis: {p: {sensor: 'Immune signals + carotid sensors', vaso: false, hr: 120, breath: true, lines: ['Cytokines → fever, vasodilation and leaky capillaries (low BP)', 'Baroreceptors → faster heart; pressors needed if MAP stays under 65', 'Low O₂ → faster breathing']}, d: 'The infection spills cytokines into the blood: fever, vasodilation and leaky capillaries lower the blood pressure (distributive shock). Baroreceptors raise the heart rate; the kidneys hold salt and water. Lactate rises from poor perfusion and stressed metabolism. Sepsis = suspected infection plus organ dysfunction (SOFA rise of 2 or more); septic shock = pressors needed for MAP 65 plus lactate over 2 after fluids.'},
    shockobs: {p: {sensor: 'Baroreceptors sense low BP', vaso: true, hr: 125, breath: true, lines: ['Blood cannot get through the lungs (or back to the heart): output falls', 'Baroreflex: fast heart, tight arterioles, cool skin', 'Right ventricle dilates and strains (watch for collapse)']}, d: 'Obstructive shock: the blockage (clot in the pulmonary arteries, or pressure in the chest kinking the veins) stops blood getting through, so left heart filling and cardiac output fall. Baroreceptors trigger a fast heart rate and vasoconstriction. With PE the right ventricle dilates, its wall tension rises and its own blood supply falls (RV ischemia: troponin rises), which can spiral into arrest.'}};
  COMP.pe = {p: {sensor: 'Carotid bodies and stretch sensors in the lung', vaso: false, hr: 105, breath: true, lines: ['Blocked arteries → wasted breaths: breathing speeds up, CO₂ falls', 'Heart rate rises to keep the output up', 'Blood pressure holds. The right ventricle shows whether it is coping']}, d: 'The blood pressure is normal, so this is not shock. The body makes up for the blocked arteries: breathing speeds up (a low CO₂ is typical) and the heart beats faster. What matters now is the right ventricle. If the echo or CT shows it stretched, or troponin or BNP is raised, it is under strain and the patient is watched closely; if it is normal, the risk is low.'};
  COMP.lowbp = {p: {sensor: 'Baroreceptors sense low BP', vaso: true, hr: 125, breath: true, lines: ['Less blood reaches the left heart: output and pressure fall', 'Baroreflex: fast heart, tight arterioles, cool mottled skin', 'Kidneys make less urine; lactate rises when flow is too low']}, d: 'Blood pressure falls because too little blood gets through the lungs to the left heart. Baroreceptors in the carotid arteries and the aortic arch answer within seconds: the heart speeds up and the small arteries tighten, so the skin turns cool and mottled. The kidneys hold salt and water and urine output drops. A rising lactate means the organs are not getting enough flow.'};
  function vitals(c) {
    const s = (c.exam || []).join(' | ');
    const g = re => { const m = s.match(re); return m ? m[1] : null; };
    const sp = g(/SpO2\s*(\d+)/i), hr = g(/HR\s*(\d+)/), rr = g(/RR\s*(\d+)/), bp = g(/BP\s*(\d+\/\d+)/), t = g(/T\s*([\d.]+)\s*°/);
    const S = window.__sim?.Sx || {};
    return {spo2: sp ? +sp : Math.round(S.SpO2 || 95), hr: hr ? +hr : Math.round(S.HR || 90), rr: rr ? +rr : Math.round(S.RR || 18), bp: bp || (S.MAP ? Math.round(S.MAP * 1.35) + '/' + Math.round(S.MAP * .8) : null), temp: t};
  }
  function cxrParams(c, m) {
    const dx = c.dx || {}, vs = c.vs || {}, p = {};
    const cons = []; (vs.cons || []).forEach((v, i) => { if (v > .3) cons.push(i); }); (vs.les || []).forEach(l => { if ([1, 2, 8].includes(l.ty) && !cons.includes(l.lobe)) cons.push(l.lobe); if (l.ty === 6) p.cavity = l.lobe; if (l.ty === 3) p.mass = l.lobe; if (l.ty === 4) p.wedge = l.lobe > 2 ? 1 : 0; });
    if (dx.pna != null && !cons.includes(dx.pna)) cons.push(dx.pna);
    if (cons.length) p.cons = cons;
    if (vs.ggo) p.ggo = [0, 1, 2, 3, 4];
    if (['ards'].includes(m.key)) p.ggo = [0, 1, 2, 3, 4], p.cons = [2, 4];
    if (m.key === 'edema') { p.batwing = 1; p.lines = 1; if (dx.chf) p.bigHeart = 1; }
    if (m.key === 'eff') { p.eff = m.ap.side; p.effBig = .8; if (dx.chf) p.eff = [0, 1]; }
    if (dx.effusion != null && m.key !== 'eff') p.eff = dx.effusion;
    if (m.key === 'ptx' || m.key === 'tension') { p.ptx = m.ap.side; if (m.key === 'tension') p.shift = m.ap.side ? -1 : 1; }
    if (m.key === 'copd' || m.key === 'asthma') p.hyp = 1;
    if (m.key === 'plug' || m.key === 'tumour' || m.key === 'mainstem') { const l = dx.plug ?? (dx.tumour != null ? 0 : null); if (l != null) p.collapse = l; if (m.key === 'tumour') p.mass = 0; if (m.key === 'mainstem') { p.ett = 'deep'; p.collapse = 3; } }
    if (m.key === 'pe' && c.id === 'pe-infarct') p.wedge = 0;
    if (c.start?.intubated || vs.dev?.ett) p.ett = p.ett || 'ok';
    if (m.key === 'eff' && !Array.isArray(p.eff)) p.shift = p.eff ? -1 : 1;        // a big effusion pushes the mediastinum away
    if (p.ptx != null && !p.ptxSize) p.ptxSize = m.key === 'tension' ? .95 : .6;
    const o = CXR_OWN[c.id]; if (o) for (const [k, v] of Object.entries(o)) { if (v === null) delete p[k]; else p[k] = v; }
    p.note = (c.cxr || '').replace(/^(Do not wait for an X-ray|Not needed[^.:]*|Not done[^.:]*|Not routine[^.:]*)[.:]\s*(\(?If (taken|done):\s*)?/i, '').split(/\.(?=\s|$)|[;:]/)[0].replace(/^\(/, '').replace(/ \([^)]*\)/g, '').replace(/,\s*$/, '');
    while (p.note.length > 74 && /,|\bwith\b| and /.test(p.note.slice(12))) p.note = p.note.replace(/(.{12,})(,| with\b| and ).*$/, '$1').trim();   // a long finding ends at a comma, never in the middle of a sentence
    p.note = p.note.replace(/,\s*$/, '');
    return p;
  }
  // What the film of each case shows where the general rules above do not say it, written from the case's own X-ray
  // report (c.cxr). null takes a finding away. Sides: 0 = right, 1 = left. Lobes: 0 RUL, 1 RML, 2 RLL, 3 LUL, 4 LLL.
  const CXR_OWN = {
    'postintub-crash': {hyp: 1}, 'ards-acp': {}, 'baro-air': {hyp: 1, ptxSize: .3}, 'abd-acs': {lowvol: 1, plate: 1, eff: [0, 1], effBig: .15, shift: null},
    evali: {ggo: [1, 2, 4]}, aep: {batwing: null, ggo: [0, 1, 2, 3, 4], lines: 1, eff: [0, 1], effBig: .15, shift: null}, cop: {cons: [2, 4], ggo: null},
    'ici-pneumonitis': {ggo: [1, 2, 4], mass: 0}, 'amio-lung': {ggo: [0, 3], retic: 1, cons: [0]}, 'lungtx-pgd': {batwing: 1, lines: null, bigHeart: null},
    'cao-tumor': {mass: 0, cons: null}, 'trach-stenosis': {}, vcd: {}, a1at: {hyp: 1}, abpa: {hyp: 1, tram: 1, ggo: [3], cons: null}, 'ntm-mac': {tram: 1, ggo: null, cons: null, nod: {z: 'mid', n: 14, r: 3}},
    cocci: {eff: 0, effBig: .15, shift: null}, 'para-eff': {effBig: .45, shift: null}, 'trapped-lung': {effBig: .75, shift: null}, 'avm-hht': {cons: null, nod: {z: 'low', n: 1, r: 12}},
    afe: {batwing: 1, lines: null}, organophos: {batwing: 1, lines: null, bigHeart: null}, phrenic: {up: 1, shift: null}, 'peds-asthma': {hyp: 1},
    gpa: {cons: [4], ggo: null, mass: null, cavity: null, nod: {z: 'all', n: 7, r: 9, cav: 1}}, hanta: {batwing: 1, lines: 1, eff: [0, 1], effBig: .15, shift: null, cons: null, bigHeart: null},
    histo: {cons: null, ggo: null, hila: 1, nod: {z: 'all', n: 40, r: 3}}, 'pleural-tb': {effBig: .5, shift: null}, lam: {hyp: 1, retic: 1, ptxSize: .35}, 'cor-pulm': {hyp: 1, pa: 1},
    'pjp-steroid': {ggo: [0, 1, 2, 3, 4], cons: null}, mycoplasma: {cons: [4], ggo: null}, 'kypho-niv': {lowvol: 1, plate: 1, pa: 1}, 'self-extub': {ett: null, cons: [2]}, pneumomed: {hyp: null}, chlorine: {hyp: 1, ggo: [2, 4]},
    abscess: {cavity: 0}, fbody: {collapse: 2}, ohs: {lowvol: 1, bigHeart: 1},
    'pe-massive': {wedge: null}, 'pe-submassive': {wedge: null, eff: 0, effBig: .22, shift: null}, 'pe-infarct': {wedge: 0, eff: 0, effBig: .2, shift: null},
    cteph: {pa: 1}, pah: {pa: 1},
    'septic-emboli': {cons: null, cavity: null, nod: {z: 'all', n: 16, r: 6.5, cav: 1}},
    hemoptysis: {cavity: 0, mass: null}, mainstem: {collapse: null, lungdown: 1},
    'dope-ptx': {ptxSize: .5}, 'dope-equip': {cons: null},
    mg: {lowvol: 1, plate: 1}, 'gbs-lung': {lowvol: 1, plate: 1}, 'als-niv': {lowvol: 1}, atelect: {lowvol: 1, plate: 1}, 'opioid-pca': {lowvol: 1}, 'burn-eschar': {lowvol: 1},
    ipf: {ggo: [2, 4], retic: 1, lowvol: 1}, 'comfort-wd': {retic: 1},
    hape: {batwing: null, lines: null, ggo: [1, 2, 4]}, npe: {lines: null},
    'reexp-edema': {batwing: null, lines: null, eff: 0, effBig: .2, shift: null},
    'cf-exac': {hyp: 1, tram: 1}, 'wean-fail': {hyp: 1}, bronchiolitis: {hyp: 1},
    cardiogenic: {eff: [0, 1], effBig: .2}, 'hf-orthop': {eff: [0, 1], effBig: .2}, 'hf-effusions': {bigHeart: 1, lines: 1, effBig: .42},
    empyema: {shift: null}, 'eff-mal-left': {shift: null}, chylo: {effBig: .5, shift: null, drain: 1}, boerhaave: {effBig: .45, shift: null}, 'hemo-delayed': {shift: null},
    hemothorax: {eff: null, veil: 0, shift: null}, 'hep-hydrothorax': {shift: null},
    sarcoid: {mass: null, ggo: null, hila: 1, nod: {z: 'upper', n: 46, r: 1.7}},
    silicosis: {mass: null, pmf: 1, hila: 1, nod: {z: 'upper', n: 54, r: 2.1}},
    meso: {mass: null, pleural: 0, effBig: .4, shift: null}, nodule: {mass: null, nod1: [132, 112, 5]},
    ipa: {cons: null, nod: {z: 'all', n: 7, r: 7}}, bronchiect: {cons: null, tram: 1},
    rds: {ggo: [0, 1, 2, 3, 4], lowvol: 1}, cdh: {bowel: 1, shift: -1}, 'diaph-rupture': {bowel: 1},
    iatroptx: {ptxSize: .3}, 'ptx-secondary': {ptxSize: .25}, 'ptx-primary': {ptxSize: .6}, 'bronch-rupture': {ptxSize: .9, drain: 0}, 'air-leak': {ptxSize: .2, drain: 0},
    tension: {ptxSize: .95}, lungca: {mass: 0}, tb: {nod: {z: 'all', n: 12, r: 1.8}},
    'trach-disp': {ett: 'trach'}, 'trach-block': {ett: 'trach'}, 'trach-bleed': {ett: 'trach'}, 'flu-ards-ecmo': {cons: [0, 1, 2, 3, 4]},
  };
  // ---------------------------------------------------------------- treatments
  const TXA = {o2goal: ['tx_o2goal', {}], nc: ['tx_o2', {dev: 'nc'}], venturi: ['tx_o2', {dev: 'venturi', note: 'Fixed FiO₂: safe in CO₂ retainers'}], nrb: ['tx_o2', {dev: 'nrb'}], hfnc: ['tx_o2', {dev: 'hfnc', note: 'Warm, humid flow washes out dead space; a little PEEP'}], o2down: ['tx_o2', {dev: 'o2down', title: 'Less oxygen for CO₂ retainers: target SpO₂ 88–92% (too much worsens V/Q and the Haldane effect, CO₂ rises)'}], bvm: ['tx_o2', {dev: 'bvm', title: 'Bag-valve-mask with 100% oxygen: you breathe for the patient while you sort out the cause'}], hbo: ['tx_o2', {dev: 'hbo'}], fio2max: ['tx_vent', {kind: 'fio2'}],
    niv: ['tx_niv', {}], intubate: ['tx_intubate', {}], reintubate: ['tx_intubate', {title: 'Re-intubate: the tube is out or in the esophagus (no CO₂ trace means no tube in the trachea)'}], extubate: ['tx_vent', {kind: 'sbt', title: 'Extubation: when the cause is fixed, the patient is awake, coughs, and passed a breathing trial'}], trach: ['tx_ettfix', {kind: 'cuff', title: 'Tracheostomy: a shorter airway through the neck for long ventilation; easier weaning and mouth care'}],
    suction: ['tx_suction', {}], bronch: ['tx_suction', {kind: 'bronch'}], ettback: ['tx_ettfix', {kind: 'disp', title: 'Pull the tube back until both sides move and breath sounds are equal (tip 3–5 cm above the carina, ~21–23 cm at the teeth)'}], advance: ['tx_ettfix', {kind: 'cuff', title: 'Advance the tube so the cuff sits below the cords again'}], cuff: ['tx_ettfix', {kind: 'cuff', title: 'Re-inflate the cuff to 20–30 cmH₂O: seals the airway without crushing the tracheal lining'}], biteblock: ['tx_ettfix', {kind: 'obst', title: 'Bite block and more sedation: the patient was biting the tube closed'}],
    vt6: ['tx_vent', {kind: 'lung', fill: 1}], peep: ['tx_vent', {kind: 'peep', fill: 1}], peepup: ['tx_vent', {kind: 'peep'}], ventslow: ['tx_vent', {kind: 'slow'}], sbt: ['tx_vent', {kind: 'sbt'}], restsupport: ['tx_vent', {kind: 'rest'}], wake: ['tx_antidote', {kind: 'wake', title: 'Sedation hold (spontaneous awakening trial): wake the patient daily, then try a breathing trial'}],
    needleR: ['tx_chesttube', {needle: 1, side: 0}], needleL: ['tx_chesttube', {needle: 1, side: 1}], ctubeR: ['tx_chesttube', {side: 0}], ctubeL: ['tx_chesttube', {side: 1}], thoraR: ['tx_chesttube', {side: 0, kind: 'trans', title: 'Thoracentesis: a needle and catheter drain the fluid; stop at 1.5 L or if the patient coughs or gets chest tightness (re-expansion edema)'}], thoraL: ['tx_chesttube', {side: 1, kind: 'trans', title: 'Thoracentesis: a needle and catheter drain the fluid; stop at 1.5 L or if the patient coughs or gets chest tightness (re-expansion edema)'}],
    situp: ['tx_position', {kind: 'situp'}], semi: ['tx_position', {kind: 'semi'}], supine: ['tx_position', {kind: 'supine'}], gooddown: ['tx_position', {kind: 'gooddown'}], prone: ['tx_prone', {}], airpos: ['tx_position', {kind: 'gooddown', title: 'Left side down and head down (Durant): the air bubble floats up into the right ventricle apex, away from the outflow tract'}],
    alb: ['tx_bronchodil', {kind: 'b2'}], ipra: ['tx_bronchodil', {kind: 'ipra'}], mag: ['tx_bronchodil', {kind: 'mag'}], epi: ['tx_bronchodil', {kind: 'epi'}], ketamine: ['tx_bronchodil', {kind: 'ketamine'}],
    steroid: ['tx_steroid', {}], abx: ['tx_abx', {}], lasix: ['tx_diuretic', {}], ntg: ['tx_ntg', {drug: 'Nitroglycerin', col: '#ff9ad0', title: 'High-dose nitroglycerin dilates veins (less blood returning to the lungs) and arteries (the heart pumps out more easily)'}], fluids: ['tx_fluids', {}], blood: ['tx_fluids', {blood: 1, title: 'Blood transfusion: replaces the oxygen-carrying red cells that were lost'}], norepi: ['tx_pressor', {}],
    sedate: ['tx_antidote', {kind: 'sedate', title: 'Deeper sedation (propofol + fentanyl): calmer breathing, less oxygen use, synchrony with the ventilator'}], paralyse: ['tx_nmb', {drug: 'Cisatracurium', title: 'Neuromuscular blocker: stops the patient fighting the ventilator, so tidal volumes stay small and oxygen use falls (only with deep sedation)'}],
    heparin: ['tx_anticoag', {kind: 'heparin'}], lmwh: ['tx_anticoag', {kind: 'lmwh'}], doac: ['tx_anticoag', {kind: 'doac'}], tpa: ['tx_anticoag', {kind: 'tpa'}], cdt: ['tx_anticoag', {kind: 'cdt'}], endart: ['tx_anticoag', {kind: 'cdt', title: 'Pulmonary endarterectomy: surgeons peel the old, scarred clot out of the pulmonary arteries (the cure for CTEPH)'}],
    naloxone: ['tx_antidote', {kind: 'naloxone'}], hydroxo: ['tx_antidote', {kind: 'hydroxo'}], insulin: ['tx_insulin', {}], ecmo: ['tx_ecmo', {}], inhaled: ['tx_ino', {drug: 'Inhaled NO / epoprostenol', col: '#9fe0ff', title: 'Inhaled pulmonary vasodilators reach only ventilated alveoli: they open the arteries there, lowering PA pressure and improving V/Q'}],
    descent: ['tx_o2', {dev: 'nrb', title: 'Descend: every 300–1000 m lower raises the oxygen pressure; nifedipine lowers pulmonary artery pressure'}], ivig: ['tx_ivig', {drug: 'IVIG / plasma exchange', col: '#c9a0ff', title: 'IVIG floods the system with normal antibodies; plasma exchange filters out the harmful ones'}], txa: ['tx_txa', {drug: 'Tranexamic acid', col: '#ffd34a', title: 'Tranexamic acid blocks plasminogen, so clots that are plugging bleeding vessels are not broken down'}], pain: ['tx_pain', {drug: 'Analgesia (regional block)', col: '#9fe0ff', title: 'Good pain relief lets the patient breathe deeply and cough, which re-opens the collapsed bases'}],
    ventleak: ['tx_vent', {kind: 'rest', title: 'Low PEEP, small breaths and a slow rate: less gas goes through the hole, so it can seal'}], icat: ['tx_icat', {drug: 'Icatibant', col: '#9fe0ff', title: 'Icatibant sits on the bradykinin B2 receptor. Benefit in ACE inhibitor angioedema is uncertain: the airway comes first'}], methblue: ['tx_methb', {drug: 'Methylene blue', col: '#4a7aff', title: 'Methylene blue passes an electron to the iron: Fe³⁺ goes back to Fe²⁺ and hemoglobin can carry oxygen again'}],
    vori: ['tx_vori', {drug: 'Voriconazole', col: '#9aff7a', title: 'Voriconazole stops the mold making ergosterol, so its membrane fails'}], airrepair: ['tx_airrepair', {drug: 'Airway repair', title: 'The torn bronchus is sewn: the leak stops and the right lung fills'}], diaphrepair: ['tx_diaphrepair', {drug: 'Diaphragm repair', title: 'The stomach goes back into the abdomen and the tear is closed: the left lung opens again'}], neckdrain: ['tx_neckdrain', {drug: 'Neck drainage', title: 'The infected spaces are opened and washed out and the tooth is removed'}],
    comfort: ['tx_comfort', {drug: 'Opioid + benzodiazepine', col: '#c9a0ff', title: 'Opioids quiet the feeling of air hunger; a benzodiazepine eases fear. Comfort first, then less support'}], glyco: ['tx_glyco', {drug: 'Glycopyrrolate', col: '#9fe0ff', title: 'Glycopyrrolate dries new secretions and softens the rattle'}], palext: ['tx_position', {kind: 'semi', title: 'Support comes down in small steps, distress is treated at each one, and then the tube is removed with family close by'}],
    nebepi: ['neb10', {title: 'Nebulized epinephrine tightens the vessels in the swollen lining of the larynx: it shrinks and the airway opens'}], aspR: ['asp10', {title: 'Needle aspiration: air is drawn out through a small cannula with a syringe and a three-way tap'}], bicarb: ['alk10', {title: 'Alkaline blood and urine turn salicylate into its charged form: it leaves the brain and is trapped in the urine'}],
    cpr: ['tx_cpr', {}], rosc: ['tx_hsts', {drug: 'Treat the cause', title: 'Pulse check every 2 minutes; treat the reversible causes (Hs and Ts)'}]};
  const TXD = {ventleak: 'Flow through a fistula depends on the pressure across it and on how long inspiration lasts. Lower PEEP, tidal volume, rate and inspiratory time, with the least drain suction that keeps the lung up.', methblue: 'Methylene blue 1 to 2 mg/kg over 5 minutes works through NADPH made by G6PD. Without G6PD it fails and can cause hemolysis.', vori: 'First-line treatment for invasive aspergillosis; survival was better than with amphotericin B deoxycholate. Check levels, liver tests, QT and drug interactions.', icat: 'Bradykinin B2 receptor blocker licensed for hereditary angioedema. In ACE inhibitor angioedema the trial results conflict.', airrepair: 'Early repair through a right thoracotomy gives the best long-term airway.', diaphrepair: 'Acute tears are usually repaired through the abdomen, so that spleen, bowel and liver injuries are found at the same time.', neckdrain: 'Source control: open the spaces, wash out, leave drains and remove the infected tooth.', comfort: 'Give the medicines first and wait for the effect. Repeat the bolus and raise the infusion for any sign of distress; there is no fixed upper limit when treating symptoms.', glyco: 'Works best before secretions pool. It does not clear what is already there: reposition the head to the side.', palext: 'Lower FiO₂, then PEEP and rate, stopping at each step to treat distress. Then remove the tube, or leave it in and use a T-piece if secretions or swelling would be distressing.',
    nc: 'Nasal prongs give about 24% plus 4% per liter (up to 6 L/min).', venturi: 'A Venturi valve entrains a fixed amount of room air, so the FiO₂ is precise whatever the patient\'s breathing pattern.', nrb: 'A reservoir bag and one-way valves give about 60–80% oxygen at 15 L/min.', hfnc: 'Up to 60 L/min of warmed, humidified gas at up to 100%: matches the patient\'s inspiratory flow, washes CO₂ out of the dead space and gives a little PEEP (about 1 cmH₂O per 10 L/min with the mouth closed).',
    niv: 'Non-invasive ventilation: IPAP supports each breath (lowers CO₂ and work), EPAP holds alveoli open (raises O₂). Best evidence in COPD with acidosis and cardiogenic pulmonary edema. Needs an awake patient who protects the airway.', intubate: 'Indications: cannot protect the airway, cannot oxygenate, cannot ventilate, or the expected course will need it. Pre-oxygenate, prepare for low BP after induction (fluids, pressor ready), check placement with waveform capnography.',
    vt6: 'Lung-protective ventilation (ARDSNet): tidal volume 6 mL/kg of predicted body weight (from height and sex), plateau 30 or less, accept a higher CO₂ (pH 7.30 or more).', peep: 'PEEP recruits collapsed alveoli and keeps them open, reducing shunt and repeated opening-closing injury. Too much over-distends and lowers venous return (BP).', prone: 'In the prone position the weight of the heart comes off the lungs and the larger dorsal lung opens, while perfusion stays dorsal: V/Q matching improves and lung stress is more even.',
    abx: 'Cultures first, then antibiotics within 1 hour when sepsis is likely or there is shock. Choice depends on the likely organism and resistance risk (community vs hospital, MRSA, Pseudomonas). Review at 48–72 h with culture results.', steroid: 'Systemic corticosteroids reduce airway inflammation over hours (asthma, COPD), lower mortality in severe COVID and PCP with hypoxia, are suggested in severe (not mild) community-acquired pneumonia, and treat inflammatory lung diseases.', alb: 'Short-acting beta-2 agonist: relaxes airway smooth muscle within minutes; continuous nebulization in severe asthma. Side effects: tremor, tachycardia, low potassium, lactate.',
    lasix: 'Loop diuretic: blocks the Na-K-2Cl transporter in the thick ascending limb. Venodilation helps within minutes; diuresis within 30–60 minutes. Watch potassium, magnesium and kidney function.', heparin: 'Anticoagulation does not dissolve the clot but stops it growing while the body\'s fibrinolysis breaks it down; it prevents new clots.', tpa: 'Systemic thrombolysis for high-risk (massive) PE with shock, after checking for recent surgery, stroke or bleeding. Risk of major bleeding about 10% and intracranial hemorrhage about 2%.',
    ctubeR: 'A drain in the triangle of safety (lateral edge of pectoralis major, lateral edge of latissimus dorsi, 5th intercostal space) over the top of the rib. Underwater seal or valve: air bubbles out, fluid drains, and nothing gets back in.', ctubeL: 'A drain in the triangle of safety (lateral edge of pectoralis major, lateral edge of latissimus dorsi, 5th intercostal space) over the top of the rib. Underwater seal or valve: air bubbles out, fluid drains, and nothing gets back in.',
    needleR: 'Needle decompression turns a tension pneumothorax into a simple one. In adults: 4th or 5th space just in front of the mid-axillary line, with a cannula long enough to reach (8 cm). The 2nd space in the mid-clavicular line is the alternative, and the usual site in children. A chest drain must follow.', needleL: 'Needle decompression turns a tension pneumothorax into a simple one. In adults: 4th or 5th space just in front of the mid-axillary line, with a cannula long enough to reach (8 cm). The 2nd space in the mid-clavicular line is the alternative, and the usual site in children. A chest drain must follow.',
    naloxone: 'Competitive mu-receptor antagonist, onset 1–2 minutes IV. Titrate to breathing, not to full wakefulness. Its duration (30–90 minutes) is shorter than many opioids: watch for re-sedation.', fluids: 'A crystalloid bolus of 250 to 500 mL restores circulating volume when the patient is dry or the vessels are wide. In septic shock: at least 30 mL/kg within the first 3 hours. Look again after each bolus and stop when the pressure no longer answers.', norepi: 'Norepinephrine tightens the vessels (alpha-1) and supports the heart a little (beta-1). First vasopressor in most kinds of shock. Target MAP 65 for most adults, 60 to 65 at first from age 65.',
    nebepi: 'Epinephrine 1 mg/mL, 5 mL by nebulizer (or racemic epinephrine 0.5 mL of 2.25% in saline). Works within minutes and wears off in 1 to 2 hours: watch for the swelling to return. If stridor is not better within the hour, re-intubate before the airway closes, with a smaller tube and the most skilled person.', aspR: 'For a first spontaneous pneumothorax in a young person with symptoms. A small cannula in the 2nd space in the mid-clavicular line (or the safe triangle), air drawn out with a syringe up to 2.5 liters, then a repeat film. If it fails: a small drain or a one-way valve device. With hardly any symptoms, watching alone is reasonable (BTS 2023).', bicarb: 'Sodium bicarbonate 1 to 2 mEq/kg IV, then 150 mEq in 1 liter of 5% dextrose at about 150 to 250 mL an hour, aiming for a urine pH of 7.5 to 8 and a blood pH no higher than 7.55. Keep potassium at 4 or above, or the urine will not turn alkaline. Hemodialysis for confusion, fluid in the lungs, kidney failure, a level over 90 mg/dL or a patient getting worse.',
    blood: 'Red cells for bleeding, or for a hemoglobin under 7 g/dL (8 with heart disease). In massive bleeding: red cells, plasma and platelets together, with calcium, through a warmer.', txa: 'Tranexamic acid 1 g IV over 10 minutes, within 3 hours of the start of bleeding after injury or childbirth. For coughed-up blood it is given by nebulizer, 500 mg three times a day.', pain: 'Good pain control lets the patient breathe deeply and cough. For rib fractures a nerve block (serratus, erector spinae or epidural) works better than opioids alone and does not slow the breathing.',
    suction: 'Closed in-line suction clears secretions without breaking the circuit; pre-oxygenate and keep each pass short.', bronch: 'Flexible bronchoscopy can suction plugs, retrieve foreign bodies (rigid for larger objects), find the source of bleeding and take samples (BAL).', situp: 'Upright posture increases FRC and lowers preload; in pulmonary edema the patient often does it themselves (orthopnea).',
    epi: 'Epinephrine 0.5 mg IM (1 mg/mL) into the outer thigh, repeat every 5 minutes: alpha-1 reverses vasodilation and swelling, beta-1 supports the heart, beta-2 opens the airways and stops mast cells releasing more.', mag: 'Magnesium sulfate 2 g IV over 20 minutes in severe asthma: calcium-channel blocking relaxes smooth muscle.', ipra: 'Added to albuterol in severe asthma and COPD: blocks acetylcholine at M3 receptors in the airways.', insulin: 'DKA: fluids first, then insulin 0.1 units/kg/h once potassium is 3.5 or more; add dextrose when glucose falls under 250 mg/dL and continue until the anion gap closes.'};
  function txStep(c, k, i, n) {
    const [anim, p0] = window.LUNG7?.own?.[c.id + ':' + k] || TXA[k] || window.LUNG7?.tx[k] || ['tx_generic', {}]; const T = window.__sim?.APP?.TX?.[k];
    const name = T?.n || (window.__sim?.APP?.VENT?.[k]?.n) || k;
    const p = Object.assign({}, p0);
    if (anim === 'tx_chesttube' && !p.needle && !p.kind) { const dx = c.dx || {}; p.kind = dx.hemothorax ? 'blood' : dx.empyema ? 'pus' : dx.chyle ? 'chyle' : dx.effusion != null ? 'trans' : 'air'; }
    if (anim === 'tx_niv' && (c.dx?.edema || c.dx?.chf)) p.edema = 1;
    const harm = c.harm?.[k], F = window.LUNGFIT?.t?.[c.id + ':' + k] || []; if (F[2]) p.title = F[2];
    return {t: `Treatment ${i + 1} of ${n}: ${F[0] || name}`, lv: 'Treatment', anim, p, tx: k, d: (F[1] || TXD[k] || TXD[k.replace(/[RL]$/, 'R')] || window.LUNGFIT?.w?.[k] || window.LUNGWHY7?.[k] || ''), tip: harm ? null : 'Watch the 3D lungs and the live numbers change as this treatment takes effect.', warn: harm ? '<b>Careful here:</b> ' + harm : null, three: 'Treatment applied to the 3D patient: ' + (F[0] || name)};
  }
  // ---------------------------------------------------------------- build the walkthrough for a case
  function build(id) {
    const c = window.__sim?.APP?.case; if (!c || c.id !== id) return null;
    const m = mechOf(c), v = vitals(c), dx = c.dx || {};
    const intub = !!c.start?.intubated;
    const steps = [];
    const sev = v.spo2 < 90 || v.rr > 26 || (v.hr > 120);
    steps.push({t: 'The patient', lv: 'Bedside', anim: 'patient', p: Object.assign({}, v, {posture: c.vs?.posture || 'semi', o2: intub ? 'ett' : c.start?.dev === 'niv' ? 'niv' : c.start?.dev ? 'nc' : 'none', distress: sev ? .6 : 0, signs: (c.exam || []).slice(0, 4), vt: 1}),
      d: c.sum, li: (c.exam || []).slice(0, 5), three: 'Case loaded fresh in the 3D chest', sync: {reset: true, view: c.view || 'front'}});
    steps.push({t: 'What went wrong', lv: 'Cell level', anim: m.a, mech: m.key, p: m.ap, d: m.d, three: 'The 3D view shows where it is happening', sync: {focus: true}});
    if (c.id === 'normal' || c.id === 'normal-vent') steps.push({t: 'Gas exchange', lv: 'Tissue level', anim: 'vq', p: {mode: 'none', title: 'Air and blood meet in equal amounts (V/Q about 0.8–1)'}, d: VQTXT.none + ' ' + (c.pearls || []).slice(0, 2).join(' '), sync: {view: 'front', vq: true}});
    else steps.push({t: 'What it does to oxygen and CO₂', lv: 'Tissue level', anim: 'vq', p: {mode: m.vq, fc: m.key === 'blood' ? 'rgba(150,20,30,.85)' : m.key === 'edema' ? 'rgba(150,200,255,.6)' : null, title: {shunt: 'Shunt: blood passes alveoli that hold no air', dead: 'Dead space: air reaches alveoli that get no blood', low: 'Low V/Q: too little air for the blood flowing past', diff: 'Diffusion: the barrier is too thick for oxygen to cross in time', hypo: 'Hypoventilation: too little fresh air overall', none: 'The lungs exchange gas normally'}[m.vq]}, d: VQTXT[m.vq], three: 'V/Q colors on the 3D lungs: green matched, red shunt, blue dead space', sync: {focus: true, vq: true}});
    if (m.comp) { const C = COMP[m.comp]; steps.push({t: 'How the body reacts', lv: 'Whole body', anim: 'reflex', comp: m.comp, p: Object.assign({}, C.p, {title: 'The body fights back: ' + {hypox: 'low oxygen drives breathing and the heart', hypercap: 'rising CO₂ and the struggle to clear it', sepsis: 'the response to infection', shockobs: 'protecting blood pressure when blood cannot get through', pe: 'keeping up oxygen and output past the blocked arteries', lowbp: 'protecting blood pressure'}[m.comp]}), d: C.d, sync: {view: c.view || 'front'}}); }
    const cxp = cxrParams(c, m); cxp.title = /^(Do not wait|Not needed|Not done|Not routine)/i.test(c.cxr || '') ? 'Chest X-ray: not needed before acting. What it would show' : /^Lateral neck/i.test(c.cxr || '') ? 'Chest X-ray: clear lungs. The swollen epiglottis shows on a lateral neck film' : 'Chest X-ray: ' + (c.cxr ? c.cxr.split(/\.(?=\s|$)/)[0] : 'what you would see');
    steps.push({t: 'What you find', lv: 'Tests', anim: 'cxr', p: cxp, d: '<b>Imaging:</b> ' + (c.cxr || 'Normal.') + (c.labs ? '<br><b>Labs:</b> ' + c.labs : ''), li: (c.exam || []).slice(0, 4), three: 'The 3D view shows the same finding', sync: {focus: true}});
    const keys = (c.key || []).filter((k, i, a) => a.indexOf(k) === i).slice(0, 6);
    keys.forEach((k, i) => steps.push(txStep(c, k, i, keys.length)));
    // what happens next: numbers over time, then pearls and pitfalls
    const s0 = v.spo2, h0 = v.hr, r0 = v.rr;
    steps.push({t: 'What happens next, and what to watch', lv: 'Course', anim: 'trend', p: {series: [{n: 'SpO₂', col: '#5fd0ff', a: s0, b: Math.max(s0, 94), lo: 60, hi: 100, unit: '%'}, {n: 'HR', col: '#5fe08a', a: h0, b: Math.min(h0, Math.max(80, h0 - 25)), lo: 40, hi: 160}, {n: 'RR', col: '#ffe066', a: r0, b: m.key === 'opioid' || m.key === 'nm' ? Math.max(r0, 14) : Math.min(r0, 18), lo: 0, hi: 45}], marks: keys.map((k, i) => ({n: ((window.__sim?.APP?.TX?.[k] || window.__sim?.APP?.VENT?.[k])?.n || k).split(' (')[0], at: (i + 1) / (keys.length + 1.5)}))},
      d: keys.length ? 'With the right treatment the numbers move in the right direction over minutes to hours. Re-check them after every change, and stop or rethink if they do not improve.' : 'Use this case to explore the anatomy and the normal numbers.', li: (c.pearls || []).slice(0, 5), warn: c.harm ? Object.entries(c.harm).slice(0, 3).map(([k, t]) => '<b>' + (((window.__sim?.APP?.TX?.[k] || window.__sim?.APP?.VENT?.[k])?.n || k).split(' (')[0]) + ':</b> ' + t).join('<br>') : null, sync: {view: c.view || 'front'}});
    return {title: c.t, steps};
  }
  // ---------------------------------------------------------------- move the 3D chest with the steps
  let applied = [], caseAt = null;
  function sync(steps, i, w) {
    const APP = window.__sim?.APP; if (!APP) return;
    const target = steps.slice(0, i + 1).filter(s => s.tx).map(s => s.tx);
    const same = caseAt === w.id && applied.length <= target.length && applied.every((k, j) => k === target[j]);
    if (!same) { APP.loadCase(w.id); applied = []; caseAt = w.id; }
    for (let j = applied.length; j < target.length; j++) { try { APP.act(target[j]); } catch (e) { console.warn(e); } applied.push(target[j]); }
    const s = steps[i], y = s.sync || {};
    if (y.vq) APP.vq?.(true); else APP.vq?.(false);
    if (y.focus) APP.focus?.(APP.case); else if (y.view) APP.view?.(y.view);
    try { window.LungStage?.step(steps, i, w); } catch (e) { console.warn('lung stage', e); }   // stage3d.js: the chest acts out the step, with a caption
  }
  const reg = () => window.CaseWalk && window.__sim?.APP ? (Object.assign(A, window.LUNG7?.anims({alv, cap, o2, lbl, clamp}) || {}), window.CaseWalk.register({sim: 'lungs', before: {tx_antidote: 'tr', tx_bronchodil: 'tr', tx_chesttube: p => p.side ? 'bl' : 'br', tx_anticoag: 'tr', tx_suction: 'tl', tx_intubate: 'x', tx_niv: 'x', tx_position: 'x'}, host: '#p-cases > h2', current: () => window.__sim?.APP?.case?.id, build, anims: A, sync, own3d: true, unfollow: () => window.LungStage?.stop(), reset: () => { applied = []; caseAt = null; window.LungStage?.stop(); }, closed: () => { window.__sim?.APP?.vq?.(false); window.LungStage?.stop(); }}), true) : false;
  if (!reg()) { const t = setInterval(() => { if (reg()) clearInterval(t); }, 300); }
})();
