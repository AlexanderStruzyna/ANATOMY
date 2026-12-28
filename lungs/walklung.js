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
    G.bg('#152430', '#060b10');
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {rr: 14, seed: i}));
    cap(G, 420, 26, x => (x - 40) / 600);
    [220, 500, 780].forEach(x => { o2(G, x - 30, 200, x - 30, 410, 4, .25); o2(G, x + 30, 410, x + 30, 200, 3, .2, 1, 'CO₂', '#ffb060'); });
    if (G.lab) { lbl(G, 500, 150, 'Alveolus: air side', 500, 110); lbl(G, 700, 420, 'Capillary: red cells turn red as they load oxygen', 700, 520); }
    G.title(p.title || 'Normal gas exchange: oxygen crosses a membrane thinner than a red cell in about 0.25 s; CO₂ goes the other way');
  };
  A.alv_infect = (G, p) => {
    G.bg('#22161a', '#080507');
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
    G.bg('#1a1a24', '#07070b');
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {thick: .7 * f, fill: .22 * f, fc: 'rgba(200,210,230,.5)', seed: i, amp: .03}));
    cap(G, 420, 26, x => (x - 40) / 1600);
    if (p.kind === 'pcp') G.swarm(14, 7, 140, 170, 720, 150, (x, y) => { G.ctx.save(); G.ctx.strokeStyle = '#c0d8f0'; G.ctx.lineWidth = 2; G.ctx.beginPath(); G.ctx.arc(x, y, 9, 0, TAU); G.ctx.stroke(); G.ctx.restore(); }, 6);
    else G.swarm(30, 7, 140, 150, 720, 200, (x, y, i) => { G.dot(x, y, 6, '#ff5a7a', 4); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + G.t; G.dot(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 2, '#ffb0c0'); } }, 10);
    o2(G, 500, 200, 500, 400, 4, .12, .6);
    if (G.lab) { lbl(G, 500, 145, 'Thick, inflamed wall', 500, 95, G.k(1, 2)); lbl(G, 780, 300, 'Thin fluid haze = ground glass', 820, 520, G.k(2, 3)); }
    G.title(p.title || (p.kind === 'pcp' ? 'Pneumocystis cysts and foamy exudate coat the alveoli: the wall thickens and oxygen diffuses slowly' : 'Virus infects the cells lining the alveoli; the wall swells and leaks: oxygen has further to travel'));
  };
  A.alv_ards = (G, p) => {
    G.bg('#22161c', '#080508');
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {fill: [.9, .45, .1][i] * f, fc: 'rgba(240,150,150,.7)', speck: i === 0 ? 'rbc' : 0, hyal: [.9, .7, 0][i] * f, col: [.35, .1, 0][i] * f, seed: i, amp: .02}));
    cap(G, 420, 26, x => x > 640 ? (x - 640) / 700 : .03);
    G.flow(18, 4, u => [80 + u * 520, 400 - u * 120 * (1 - u)], .1, (x, y) => G.dot(x, y, 4, '#ffd0a0', 3, .8 * f));
    G.swarm(8, 3, 100, 380, 500, 60, (x, y) => G.wbc(x, y, 12, f), 8);
    if (G.lab) { lbl(G, 220, 220, 'Protein-rich fluid floods in', 220, 110, G.k(1, 2)); lbl(G, 500, 240, 'Hyaline membrane', 500, 120, G.k(2, 3)); lbl(G, 780, 250, 'Few open alveoli: the "baby lung"', 830, 120, G.k(3, 4)); }
    G.title(p.title || 'ARDS: inflammation breaks the capillary wall; protein-rich fluid floods the alveoli and surfactant fails, so they collapse');
  };
  A.alv_edema = (G, p) => {
    G.bg('#151c26', '#06090d');
    const f = G.k(.5, 6), k = p.kind || 'cardio';
    // interstitium between alveoli and capillary swells first, then the alveoli flood
    G.tissue(40, 345, 920, 40 + 30 * f, 'rgba(120,170,220,.35)', 3, 60);
    [220, 500, 780].forEach((x, i) => alv(G, x, 240, 100, {fill: clamp(f * 1.4 - .3) * [.7, .55, .5][i], fc: k === 'hape' ? 'rgba(220,150,160,.7)' : 'rgba(150,200,255,.6)', seed: i, amp: .03}));
    cap(G, 440, 28 + 6 * f, x => (x - 40) / 1400, {wall: '#c06070'});
    G.flow(26, 6, u => [80 + u * 840, 430 - u * 0 - 70 * ease(u * 3 % 1)], .12, (x, y) => G.dot(x, y, 4, '#9fd8ff', 4, f));
    G.bar(900, 100, 34, 140, .3 + .6 * f, '#ff7a6a', k === 'npe' ? 'Suction' : 'Pressure');
    if (G.lab) { lbl(G, 500, 365, 'Fluid in the interstitium first (Kerley B lines)', 500, 540, G.k(1, 2)); lbl(G, 220, 300, 'Then into the alveoli', 220, 110, G.k(2.5, 3.5)); }
    const T = {cardio: 'Back-pressure from the left heart (high left atrial pressure) pushes fluid out of the lung capillaries', hape: 'High altitude: uneven hypoxic vasoconstriction over-pressurizes some capillaries, which leak', npe: 'Breathing in hard against a closed larynx sucks fluid out of the capillaries into the alveoli', reexp: 'A lung re-expanded too fast after a big tap leaks fluid from stretched, injured capillaries'};
    G.title(p.title || T[k] || T.cardio);
  };
  A.alv_blood = (G, p) => {
    G.bg('#24120f', '#080404');
    const f = G.k(.5, 6);
    [220, 500, 780].forEach((x, i) => alv(G, x, 250, 105, {fill: f * [.9, .6, .35][i], fc: 'rgba(150,20,30,.85)', speck: 'rbc', seed: i, amp: .02}));
    cap(G, 420, 26, x => (x - 40) / 1800, {wall: '#c04050'});
    G.flow(14, 2, u => [200 + u * 600, 400 - u * 140], .14, (x, y, i) => G.rbc(x, y, 8, i));
    if (p.kind === 'gbm') G.swarm(10, 5, 120, 380, 760, 60, (x, y) => { G.ctx.save(); G.ctx.fillStyle = '#ffd34a'; G.ctx.beginPath(); G.ctx.moveTo(x, y - 10); G.ctx.lineTo(x - 8, y + 8); G.ctx.moveTo(x, y - 10); G.ctx.lineTo(x + 8, y + 8); G.ctx.lineWidth = 3; G.ctx.strokeStyle = '#ffd34a'; G.ctx.stroke(); G.ctx.restore(); }, 4);
    if (G.lab) { lbl(G, 220, 280, 'Alveoli fill with blood', 220, 110, G.k(1, 2)); if (p.kind === 'gbm') lbl(G, 500, 400, 'Antibodies attack the capillary basement membrane', 560, 540, G.k(2, 3)); }
    G.title(p.title || 'Bleeding into the airspaces: blood fills the alveoli (no gas exchange) and is coughed up');
  };
  A.airway_spasm = (G, p) => {
    G.bg('#1a1620', '#07060a');
    const f = G.k(.5, 5), br = Math.sin(G.t * TAU * 24 / 60), c = G.ctx, cx = 330, cy = 320;
    // bronchiole cross-section: muscle ring squeezes, mucosa swells, mucus
    const R = 190, lum = 120 * (1 - .62 * f);
    c.save(); c.translate(cx, cy);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; c.save(); c.rotate(a); c.fillStyle = G.mix('#b06070', '#e04050', f); c.beginPath(); c.ellipse(R - 22 - 30 * f, 0, 26, 10, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#e8a8a8'; G.blobPath(0, 0, lum + 40 + 25 * f, lum + 40 + 25 * f, 2, .12 * f + .03); c.fill();
    c.fillStyle = '#1b2d3a'; G.blobPath(0, 0, lum, lum, 3, .25 * f + .03); c.fill();
    if (p.kind !== 'anaph') { c.fillStyle = 'rgba(240,240,200,.85)'; G.blobPath(lum * .35, lum * .3, lum * .45 * f, lum * .35 * f, 5, .2); c.fill(); }
    c.restore();
    // air trying to get out: little arrow pulse
    G.flow(10, 2, u => [cx - lum * .5 + u * lum, cy + Math.sin(u * 7) * lum * .4], .4 * (1 - .7 * f), (x, y) => G.dot(x, y, 4, '#bfe8ff', 4, .8));
    // right: flow-volume / air trapping bar
    G.wave(640, 300, 300, 90, u => Math.sin(u * Math.PI) * (u < .5 ? 1 : 1 - .6 * f) * (1 - .3 * f), '#ffe066', 3);
    G.text(790, 330, 'Breath out is slow and incomplete', {fs: 14, col: '#ffe9a0'});
    G.bar(900, 380, 34, 150, .3 + .6 * f, '#ff7a6a', 'Trapped air');
    if (G.lab) { lbl(G, cx + R - 50, cy, 'Smooth muscle squeezes', 560, 140, G.k(1, 2)); lbl(G, cx, cy - lum - 50, 'Swollen, inflamed lining', 330, 90, G.k(2, 3)); if (p.kind !== 'anaph') lbl(G, cx + lum * .35, cy + lum * .3, 'Sticky mucus plug', 520, 520, G.k(3, 4)); }
    const T = {asthma: 'Asthma: mast cells and eosinophils release histamine and leukotrienes; airway muscle spasms, the lining swells and mucus plugs the lumen', copd: 'COPD: chronic inflammation narrows small airways and destroys their elastic support, so they close on breathing out', anaph: 'Anaphylaxis: histamine and leukotrienes from mast cells squeeze the airways and leak fluid into their lining'};
    G.title(p.title || T[p.kind] || T.asthma);
  };
  A.emphysema = (G, p) => {
    G.bg('#181c24', '#07080b');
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
    G.bg('#161c22', '#06080b');
    const f = G.k(.5, 6), k = p.kind || 'mucus';
    const pts = [[60, 300], [300, 300], [420, 300]];
    G.duct(pts, 46, {wall: '#d8a0a0', lum: '#1b2d3a'});
    G.duct([[420, 300], [560, 220], [640, 180]], 32, {wall: '#d8a0a0', lum: '#1b2d3a'}); G.duct([[420, 300], [560, 380], [640, 420]], 32, {wall: '#d8a0a0', lum: '#1b2d3a'});
    // blockage
    const bx = 330, c = G.ctx;
    if (k === 'tumour') { c.fillStyle = '#e8e0d0'; G.blobPath(bx, 300, 30 + 30 * f, 40 + 10 * f, 4, .2); c.fill(); }
    else if (k === 'fb') { c.save(); c.translate(bx - 20 + 40 * (1 - f), 300); c.fillStyle = '#c89050'; c.beginPath(); c.ellipse(0, 0, 34, 30, 0, 0, TAU); c.fill(); c.restore(); }
    else if (k !== 'atel' && k !== 'mainstem') { c.fillStyle = 'rgba(240,240,190,.95)'; G.blobPath(bx, 300, 40 * f + 4, 44 * f + 4, 4, .2); c.fill(); }
    if (k === 'mainstem') { c.strokeStyle = '#e8f4ff'; c.lineWidth = 22; c.beginPath(); c.moveTo(40, 300); c.lineTo(400 + 120 * f, 300 + 60 * f); c.stroke(); }
    // distal alveoli: the trapped gas is absorbed and they collapse
    const colA = k === 'atel' ? f * .8 : f;
    [[740, 160], [860, 200], [760, 440], [880, 400]].forEach(([x, y], i) => alv(G, x, y, 62, {col: k === 'mainstem' ? (i < 2 ? colA : 0) : colA * (i % 2 ? .9 : 1), seed: i, amp: .03}));
    if (f < .9 && k !== 'atel') G.flow(10, 2, u => [60 + u * 360 * (1 - .8 * f), 300 + Math.sin(u * 9) * 20], .3, (x, y) => G.dot(x, y, 4, '#bfe8ff', 4, .8));
    if (G.lab) { lbl(G, bx, 300, {mucus: 'Mucus plug', fb: 'Foreign body', tumour: 'Tumor in the bronchus', atel: 'Small airways close (shallow breaths, pain, obesity)', mainstem: 'Tube too deep: in the right main bronchus'}[k] || 'Blockage', 330, 120); lbl(G, 820, 300, k === 'mainstem' ? 'The other lung gets no air and collapses' : 'Gas behind it is absorbed: the lung collapses', 800, 540, G.k(2, 3)); }
    G.title(p.title || 'Air cannot get past the blockage; the gas trapped beyond is absorbed into the blood within hours, so that part of the lung collapses (atelectasis)');
  };
  A.pleura_air = (G, p) => {
    G.bg('#121820', '#05070a');
    const f = G.k(.5, 6), c = G.ctx, ten = !!p.tension, side = p.side ?? 0;
    // chest cross-section (axial): left of screen = patient's right
    c.save(); c.fillStyle = '#3a2a24'; c.beginPath(); c.ellipse(500, 330, 420, 250, 0, 0, TAU); c.fill();
    c.fillStyle = '#0d1820'; c.beginPath(); c.ellipse(500, 330, 390, 222, 0, 0, TAU); c.fill(); c.restore();
    const shift = ten ? (side ? -1 : 1) * 110 * f : 0;
    const L = (x, s, col) => { c.fillStyle = '#d89aa0'; G.blobPath(x, 330, 150 * s, 170 * s, x * .01, .05); c.fill(); };
    const badX = side ? 690 : 310, goodX = side ? 310 : 690;
    L(goodX + shift * .5, 1 - (ten ? .25 * f : 0));
    L(badX + (side ? 1 : -1) * 0 + shift * .2, 1 - .62 * f);
    // mediastinum (heart) shifts with tension
    G.cell(500 + shift, 360, 80, 70, {fill: '#a83a3a', edge: '#5a1418', nuc: false});
    c.fillStyle = '#e8e0d0'; c.beginPath(); c.arc(500 + shift * .7, 230, 18, 0, TAU); c.fill();
    // air pouring in through the leak
    const lk = side ? [badX - 120, 250] : [badX + 120, 250];
    G.flow(ten ? 18 : 8, 3, u => [lk[0] + (side ? -1 : 1) * 0 + Math.cos(u * 6) * 120 * u, lk[1] + Math.sin(u * 5) * 140 * u], .2, (x, y) => G.dot(x, y, 5, '#bfe8ff', 6, .8));
    if (G.lab) { lbl(G, badX, 330, 'Lung collapses toward its root', badX, 560, G.k(1, 2)); lbl(G, side ? 860 : 140, 330, 'Air in the pleural space', side ? 860 : 140, 90, G.k(1.5, 2.5)); if (ten) lbl(G, 500 + shift, 360, 'Heart and trachea pushed across, veins kink: obstructive shock', 500, 120, G.k(3, 4)); }
    G.title(p.title || (ten ? 'Tension: a one-way valve lets air in with every breath but never out; pressure builds, collapses the lung and shoves the mediastinum across' : 'A small bleb on the lung surface bursts; air leaks into the pleural space and the lung springs back on itself'));
  };
  A.pleura_fluid = (G, p) => {
    G.bg('#121820', '#05070a');
    const f = G.k(.5, 6), c = G.ctx, side = p.side ?? 0;
    const FC = {blood: 'rgba(170,20,30,.9)', pus: 'rgba(220,200,90,.9)', chyle: 'rgba(240,240,225,.92)', trans: 'rgba(160,210,255,.6)', exud: 'rgba(230,210,150,.75)'}[p.fluid || 'trans'];
    c.fillStyle = '#3a2a24'; c.beginPath(); c.ellipse(500, 320, 360, 270, 0, 0, TAU); c.fill();
    // front view of one hemithorax: lung, pleural space filling from the base
    const x0 = side ? 520 : 160, w = 320;
    c.fillStyle = '#0d1820'; c.beginPath(); c.roundRect ? c.roundRect(x0, 80, w, 460, 120) : c.rect(x0, 80, w, 460); c.fill();
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(x0, 80, w, 460, 120) : c.rect(x0, 80, w, 460); c.clip();
    const lvl = 460 * .62 * f; c.fillStyle = FC; c.beginPath(); c.moveTo(x0, 540); c.lineTo(x0, 540 - lvl + (side ? 30 : -30)); c.quadraticCurveTo(x0 + w / 2, 540 - lvl - 50, x0 + w, 540 - lvl + (side ? -30 : 30)); c.lineTo(x0 + w, 540); c.fill();
    if (p.fluid === 'pus') G.swarm(20, 3, x0, 540 - lvl, w, lvl, (x, y) => G.wbc(x, y, 8, .8), 4);
    if (p.fluid === 'blood') G.swarm(30, 3, x0, 540 - lvl, w, lvl, (x, y, i) => G.rbc(x, y, 6, i), 4);
    c.restore();
    c.fillStyle = '#d89aa0'; G.blobPath(x0 + w / 2, 300 - lvl * .25, w * .38, 180 - lvl * .32, 3, .05); c.fill();
    G.cell(side ? 400 : 600, 360, 80, 70, {fill: '#a83a3a', edge: '#5a1418', nuc: false});
    if (G.lab) { lbl(G, x0 + w / 2, 500, {blood: 'Blood (hemothorax)', pus: 'Pus (empyema)', chyle: 'Chyle: milky lymph (chylothorax)', trans: 'Watery fluid (transudate)', exud: 'Protein-rich fluid (exudate)'}[p.fluid || 'trans'], x0 + w / 2, 575, G.k(1, 2)); lbl(G, x0 + w / 2, 200, 'Lung squashed upward (compressive collapse)', x0 + w / 2, 70, G.k(2, 3)); }
    G.title(p.title || 'Fluid collects in the pleural space, pools at the base and squashes the lung above it');
  };
  A.flail = (G, p) => {
    G.bg('#151a20', '#060709');
    const c = G.ctx, br = Math.sin(G.t * TAU * 26 / 60), seg = -br * 26;
    c.strokeStyle = '#e8dcc8'; c.lineWidth = 14; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = 140 + i * 60, inF = i >= 2 && i <= 4;
      c.beginPath(); c.moveTo(220, y); c.quadraticCurveTo(450, y - 30 + br * 14, 560, y + br * 10); c.stroke();
      if (inF) { c.strokeStyle = '#ff9a8a'; c.beginPath(); c.moveTo(600, y + seg); c.lineTo(700, y + seg + 6); c.stroke(); c.strokeStyle = '#e8dcc8'; c.beginPath(); c.moveTo(740, y + br * 8); c.lineTo(820, y + br * 8 + 10); c.stroke(); }
      else { c.beginPath(); c.moveTo(560, y + br * 10); c.lineTo(820, y + br * 10 + 10); c.stroke(); } }
    // contused lung under the flail
    c.fillStyle = 'rgba(160,30,40,.55)'; G.blobPath(660, 330, 110, 90, 3, .2); c.fill();
    G.arrow(650, 330 + seg * 2, 650, 330 + seg * 3.4, '#ffd34a', 4);
    if (G.lab) { lbl(G, 650, 260 + seg, 'Flail segment: 3+ ribs broken in 2+ places', 650, 80); lbl(G, 660, 380, 'Bruised lung underneath (contusion)', 660, 540, G.k(1.5, 2.5)); }
    G.title(p.title || 'The broken segment moves the wrong way: sucked in as you breathe in, pushed out as you breathe out (paradoxical movement)');
  };
  A.pe_clot = (G, p) => {
    G.bg('#181218', '#060407');
    const c = G.ctx, k = p.kind || 'thrombus', f = G.k(.3, 5);
    // path: leg vein -> IVC -> right heart -> pulmonary artery
    const pts = [[120, 560], [140, 420], [200, 330], [300, 300], [420, 290], [520, 240], [640, 200], [760, 180], [880, 200]];
    G.duct(pts.slice(0, 5), 26, {wall: '#5a4a8a', lum: '#2a1f3a'});
    G.cell(460, 300, 70, 60, {fill: '#a84040', edge: '#5a1418', nuc: false});
    G.duct(pts.slice(5), 22 - 10 * clamp((G.lt - 5) / 2), {wall: '#6a5aa0', lum: '#2a1f3a'});
    G.text(460, 300, 'RV', {fs: 16, col: '#fff', w: 800});
    const pos = G.along(pts, f), stuck = f >= 1;
    const draw = (x, y) => { if (k === 'fat') for (let i = 0; i < 5; i++) G.dot(x + i * 9 - 18, y + (i % 2) * 8, 7, '#f0e070', 4); else if (k === 'air') for (let i = 0; i < 4; i++) { c.save(); c.strokeStyle = '#dff6ff'; c.lineWidth = 2.5; c.beginPath(); c.arc(x + i * 12 - 18, y, 9, 0, TAU); c.stroke(); c.restore(); } else if (k === 'septic') { G.dot(x, y, 14, '#d8c050', 4); G.dot(x + 6, y - 4, 4, '#c04a80'); } else { c.save(); c.translate(x, y); c.fillStyle = '#5a0c10'; G.blobPath(0, 0, 34, 15, 2, .25); c.fill(); c.strokeStyle = 'rgba(255,220,220,.5)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-30 + i * 10, -12); c.lineTo(-20 + i * 10, 12); c.stroke(); } c.restore(); } };
    draw(...(stuck ? [800, 186] : pos));
    // lung beyond: ventilated but no blood (dead space)
    alv(G, 860, 360, 70, {seed: 3, amp: .05}); G.tube(780, 940, 450, 14, {wall: '#6a5aa0', lum: stuck ? '#1a1220' : '#3a1218', wt: 5});
    if (!stuck) G.flow(8, 2, u => [780 + u * 160, 450], .2, (x, y, i) => G.rbc(x, y, 8, i, BLUE));
    if (G.lab) { lbl(G, 140, 500, {thrombus: 'Clot forms in a deep leg vein (stasis, injury, hypercoagulability)', fat: 'Fat globules from broken long-bone marrow', air: 'Air sucked into an open central vein', septic: 'Infected clumps from a valve vegetation'}[k], 360, 540); if (stuck) { lbl(G, 800, 186, 'Wedges in the pulmonary artery', 660, 100); lbl(G, 860, 360, 'Air in, no blood: dead space (EtCO₂ falls)', 760, 290); } }
    G.title(p.title || 'The embolus travels up the vena cava, through the right heart, and lodges in the pulmonary arteries');
  };
  A.vasc_ph = (G, p) => {
    G.bg('#1a1418', '#07050a');
    const f = G.k(.5, 5), c = G.ctx, hps = p.kind === 'hps';
    c.save(); c.translate(330, 320);
    const R = 150, lum = hps ? 70 + 50 * f : 70 - 45 * f;
    c.fillStyle = '#c87a8a'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.fillStyle = '#e8a0a8'; c.beginPath(); c.arc(0, 0, lum + 30 + (hps ? 0 : 50 * f), 0, TAU); c.fill();
    c.fillStyle = '#2a0c14'; c.beginPath(); c.arc(0, 0, lum, 0, TAU); c.fill();
    c.restore();
    G.swarm(hps ? 10 : 4, 3, 330 - lum, 320 - lum * .6, lum * 1.6, lum * 1.2, (x, y, i) => G.rbc(x, y, 12, i, BLUE), 6);
    // right ventricle working against it
    const rv = 1 + .3 * f; G.cell(760, 330, 110 * rv, 90 * rv, {fill: '#a84040', edge: '#5a1418', nuc: false}); G.text(760, 330, 'RV', {fs: 20, w: 800});
    G.bar(915, 78, 34, 124, hps ? .2 : .3 + .6 * f, '#ff7a6a', 'PA pressure');
    if (G.lab) lbl(G, 330, 320 - (hps ? lum : lum + 60), hps ? (p.lb || 'Capillaries dilate: blood rushes past too fast to load O₂') : 'Wall thickens, lumen narrows (remodeling)', 330, 90, G.k(1, 2));
    G.title(p.title || (hps ? 'Hepatopulmonary syndrome: liver disease dilates the lung capillaries (worst at the bases, so worse sitting up)' : 'Pulmonary hypertension: the small arteries thicken and narrow; the right ventricle strains, then dilates and fails'));
  };
  A.drive_low = (G, p) => {
    G.bg('#16161e', '#06060a');
    const f = G.k(.5, 5), c = G.ctx, k = p.kind || 'opioid';
    G.cell(300, 250, 170, 120, {fill: '#c89aa8', edge: '#7a4a5a', nuc: false}); G.text(300, 210, 'Brainstem breathing center', {fs: 16, col: '#20101a', w: 700});
    if (k === 'opioid') G.swarm(Math.round(16 * f), 4, 180, 220, 240, 100, (x, y) => G.dot(x, y, 8, '#c070ff', 8), 6);
    const rr = 16 - 11 * f, ph = G.turn('breath', rr / 60) % 1;
    G.flow(Math.round(6 - 4 * f) + 1, 1, u => [470 + u * 300, 250 + u * 60], .4 * (1 - .7 * f), (x, y) => G.dot(x, y, 6, '#ffe066', 8));
    G.cell(820, 330, 110, 70 + 25 * Math.sin(ph * TAU) * (1 - .6 * f), {fill: '#d8a0a8', edge: '#8a4a5a', nuc: false}); G.text(820, 330, 'Lungs', {fs: 16, col: '#20101a', w: 700});
    G.bar(140, 430, 40, 130, .3 + .6 * f, '#ffb060', 'CO₂'); G.bar(220, 430, 40, 130, .9 - .35 * f, '#5fd0ff', 'O₂');
    G.text(600, 470, 'RR ' + Math.round(rr) + ' / min', {fs: 26, w: 800, col: f > .5 ? '#ff7a6a' : '#e6eef4'});
    if (G.lab) { if (k === 'opioid') lbl(G, 300, 280, 'Opioid on mu receptors: the center ignores rising CO₂', 300, 400, G.k(1, 2)); if (k === 'ohs') lbl(G, 820, 330, 'Heavy chest wall and blunted CO₂ drive', 820, 470, G.k(1, 2)); }
    G.title(p.title || (k === 'ohs' ? 'Obesity hypoventilation: a heavy chest and a blunted brainstem response to CO₂ give too few, too shallow breaths' : 'Opioids dull the brainstem response to CO₂: breaths become slow and shallow, CO₂ rises and the patient drifts off'));
  };
  A.nm_weak = (G, p) => {
    G.bg('#16181e', '#06070a');
    const f = G.k(.5, 5), c = G.ctx, k = p.kind || 'mg';
    // nerve terminal and muscle (neuromuscular junction)
    c.fillStyle = '#e8c87a'; c.beginPath(); c.moveTo(80, 120); c.lineTo(360, 120); c.quadraticCurveTo(470, 120, 470, 220); c.quadraticCurveTo(470, 300, 360, 300); c.lineTo(80, 300); c.fill();
    if (k === 'gbs') { c.fillStyle = `rgba(30,30,40,${.7 * f})`; for (let i = 0; i < 4; i++) c.fillRect(110 + i * 60, 120, 30, 180); }
    G.membrane(500, 380, 940, 380, {});
    G.flow(14, 3, u => [440 + u * 80, 200 + u * 170], .3 * (k === 'gbs' ? 1 - .8 * f : 1), (x, y) => G.dot(x, y, 5, '#7fd8ff', 4));
    for (let i = 0; i < 7; i++) { const x = 540 + i * 56; G.channel(x, 380, {col: '#5fe08a', open: .8}); if (k === 'mg' && i / 7 < f * .8) G.dot(x, 350, 10, '#ff5a7a', 8); }
    const amp = 1 - .7 * f; G.cell(720, 520, 200 * (1 + .05 * Math.sin(G.t * 3) * amp), 50, {fill: '#b04050', edge: '#6a2028', nuc: false}); G.text(720, 520, 'Diaphragm', {fs: 16, w: 700});
    G.bar(900, 90, 34, 150, 1 - .6 * f, '#5fe08a', 'VC');
    if (G.lab) { lbl(G, 260, 210, k === 'gbs' ? 'Immune attack strips the myelin: signals slow and fail' : 'Nerve signal arrives', 260, 80, G.k(1, 2)); if (k === 'mg') lbl(G, 600, 350, 'Antibodies block acetylcholine receptors', 640, 250, G.k(2, 3)); if (k === 'sci') lbl(G, 260, 210, 'Cord injury above C5: intercostals lost, diaphragm weak', 260, 80); if (k === 'als') lbl(G, 260, 210, 'Motor neurons die', 260, 80); }
    const T = {mg: 'Myasthenic crisis: antibodies block acetylcholine receptors, so the breathing muscles tire with use', gbs: 'Guillain–Barré: the immune system attacks peripheral nerves, so weakness climbs to the diaphragm', als: 'ALS: motor neurons die and the breathing muscles weaken, first at night', sci: 'High spinal cord injury: the chest wall muscles are paralyzed, the cough is weak and secretions pool'};
    G.title(p.title || T[k] || T.mg);
  };
  A.acid_drive = (G, p) => {
    G.bg('#1a1818', '#070606');
    const f = G.k(.5, 5), sal = p.kind === 'sal';
    G.swarm(Math.round(12 + 26 * f), 3, 60, 120, 400, 400, (x, y) => G.ion(x, y, 'H⁺', '#ff7a6a', 10), 10);
    if (sal) G.swarm(8, 5, 60, 120, 400, 400, (x, y) => G.dot(x, y, 7, '#ffd34a', 6), 8);
    G.dot(520, 260, 18, '#5fd0ff', 14); G.text(520, 222, 'Chemoreceptors', {fs: 15});
    G.cell(800, 330, 120 + 30 * Math.sin(G.t * TAU * 28 / 60), 90, {fill: '#d8a0a8', edge: '#8a4a5a', nuc: false});
    G.flow(16, 4, u => [800 + u * 0 - 160 * u, 330 - 120 * u], .8, (x, y) => G.ion(x, y, 'CO₂', '#ffb060', 9));
    if (G.lab) { lbl(G, 250, 320, sal ? 'Salicylate: stimulates the center directly AND adds acid' : 'Ketoacids (DKA) flood the blood', 250, 560); lbl(G, 800, 330, 'Deep, fast (Kussmaul) breaths blow off CO₂ to buffer the acid', 760, 120, G.k(1.5, 2.5)); }
    G.title(p.title || 'Metabolic acidosis: the body breathes off CO₂ to bring the pH back toward normal (respiratory compensation)');
  };
  // branching hyphae growing out of an alveolus into a vessel (invasive mold)
  A.mold = (G, p) => {
    G.bg('#1a1218', '#070508');
    const f = G.k(.3, 5), c = G.ctx;
    G.cell(300, 210, 230, 160, {fill: '#1c2a34', edge: '#d88a94', org: 0, nuc: false});
    G.tube(0, 1000, 450, 62, {wall: '#a04050', lum: '#3a0c12', wt: 12});
    G.flow(Math.round(16 * (1 - .75 * f)) + 2, 2, u => [u * (f > .6 ? 420 : 1000), 450 + Math.sin(u * 22) * 32], .12, (x, y, i) => G.rbc(x, y, 12, i));
    const hy = (x, y, a, len, d, t0) => { const u = Math.max(0, Math.min(1, (f - t0) / .22)); if (!u) return; const x2 = x + Math.cos(a) * len * u, y2 = y + Math.sin(a) * len * u; c.strokeStyle = '#b8e07a'; c.lineCap = 'round'; c.lineWidth = 9 - d * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); if (u >= 1 && d < 4) { hy(x2, y2, a - .39, len * .82, d + 1, t0 + .18); hy(x2, y2, a + .39, len * .82, d + 1, t0 + .18); } };
    for (const [x, y, a] of [[230, 190, 1.35], [310, 150, 1.6], [390, 200, 1.8]]) { G.dot(x, y, 13, '#7fae4a', 8); hy(x, y, a, 92, 0, 0); }
    if (f > .6) { const u = (f - .6) / .4; c.globalAlpha = u; c.fillStyle = '#5a1420'; G.blobPath(500, 450, 85, 50, 4, .1); c.fill(); c.globalAlpha = 1; G.swarm(Math.round(14 * u), 5, 330, 300, 300, 70, (x, y) => G.rbc(x, y, 9, 1), 6); }
    if (G.lab) { lbl(G, 300, 150, 'Spores sprout in the air sac: no neutrophils to stop them', 250, 90, G.k(.5, 1.5)); lbl(G, 370, 390, 'Hyphae branch at about 45° and pierce the vessel wall', 760, 260, G.k(2, 3)); lbl(G, 500, 450, 'Clot: the lung beyond it dies and bleeds', 720, 545, G.k(3.6, 4.6)); }
    G.title(p.title || 'Invasive mold: hyphae grow into the vessels, block them and make them bleed');
  };
  // stomach pulled up through a torn left diaphragm
  A.diaph = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.8, 5), c = G.ctx, br = Math.sin(G.t * 2) * 6 * (1 - .5 * f);
    G.cell(330, 230, 130, 190, {fill: '#e8a0a8', edge: '#8a4a54', org: 0, nuc: false});
    G.cell(690, 230 - 60 * f, 130 - 25 * f, 190 - 105 * f, {fill: '#e8a0a8', edge: '#8a4a54', org: 0, nuc: false});
    G.cell(505 - 35 * f, 300, 72, 88, {fill: '#b8323c', edge: '#5a1018', org: 0, nuc: false});
    c.strokeStyle = '#c87860'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(170, 470); c.quadraticCurveTo(330, 370 + br, 500, 440); c.stroke();
    c.beginPath(); c.moveTo(500, 440); c.quadraticCurveTo(560, 400 + br, 610 - 20 * f, 402 + br); c.stroke();
    c.beginPath(); c.moveTo(850, 470); c.quadraticCurveTo(810, 410 + br, 640 + 110 * f, 402 + 12 * f + br); c.stroke();
    G.cell(320, 500, 150, 60, {fill: '#7a3428', edge: '#40180f', org: 0, nuc: false});
    G.cell(690 - 5 * f, 500 - 185 * f, 95 + 10 * f, 60 + 22 * f, {fill: '#e0a088', edge: '#9a5a40', org: 0, nuc: false});
    if (f > .5) G.glow(690, 290, 50, '#9fd8ff', .35);
    if (G.lab) { lbl(G, 640, 405, 'The left diaphragm splits', 840, 545, G.k(1, 2)); lbl(G, 690, 310, 'Stomach sucked up into the chest, full of gas', 780, 90, G.k(3, 4)); lbl(G, 320, 500, 'The liver protects the right side', 230, 575, G.k(1.5, 2.5)); lbl(G, 480, 300, 'Heart pushed across', 440, 80, G.k(4, 5)); }
    G.title(p.title || 'Ruptured diaphragm: each breath in pulls the stomach up and squashes the left lung');
  };
  A.toxic_co = (G, p) => {
    G.bg('#1c1416', '#070506');
    const f = G.k(.5, 5);
    if (p.met) {
      G.cell(260, 300, 170, 150, {fill: G.mix('#d02a3a', '#5a3020', f), edge: '#4a1810', nuc: false});
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, x = 260 + Math.cos(a) * 75, y = 300 + Math.sin(a) * 65, bad = i / 4 < f; G.ion(x, y, bad ? 'Fe³⁺' : 'Fe²⁺', bad ? '#b08a60' : '#ff7a6a', 20); if (!bad) G.ion(x + 26, y - 20, 'O₂', '#7fd8ff', 11); }
      G.flow(8, 3, u => [40 + u * 160, 130 + u * 120], .2, (x, y) => G.dot(x, y, 8, '#ffd34a', 8)); G.text(110, 110, 'Benzocaine', {fs: 15, col: '#ffe9a0'});
      G.bar(620, 170, 46, 240, .86, '#ff9a6a', 'SpO₂ 86%'); G.bar(740, 170, 46, 240, .95, '#7fd8ff', 'PaO₂ 312'); G.bar(860, 170, 46, 240, .34 * f, '#b08a60', 'MetHb 34%');
      if (G.lab) { lbl(G, 260, 300, 'Ferric iron holds no oxygen: brown blood', 230, 520, G.k(1, 2)); lbl(G, 763, 250, 'Low saturation, high PaO₂: the clue', 760, 520, G.k(2, 3)); }
      G.title(p.title || 'Methemoglobin: the oxidized iron cannot carry oxygen, although the lungs are normal'); return;
    }
    G.cell(260, 300, 160, 140, {fill: '#d02a3a', edge: '#7a1018', nuc: false});
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, x = 260 + Math.cos(a) * 70, y = 300 + Math.sin(a) * 60; G.ion(x, y, i / 4 < f ? 'CO' : 'O₂', i / 4 < f ? '#ff4aa0' : '#7fd8ff', 16); }
    G.cell(720, 300, 200, 140, {fill: '#c8a090', edge: '#6a3a30', org: 0});
    for (let i = 0; i < 6; i++) { const x = 620 + i * 40; G.ctx.save(); G.ctx.fillStyle = '#c0603a'; G.ctx.beginPath(); G.ctx.ellipse(x, 300 + (i % 2) * 30, 18, 8, .4, 0, TAU); G.ctx.fill(); G.ctx.restore(); if (p.cn && i / 6 < f) G.dot(x, 290 + (i % 2) * 30, 7, '#9aff5a', 6); }
    if (G.lab) { lbl(G, 260, 300, 'CO binds hemoglobin 200x tighter than O₂: cherry-red blood, normal-looking SpO₂', 300, 520, G.k(1, 2)); if (p.cn) lbl(G, 720, 300, 'Cyanide blocks mitochondrial cytochrome oxidase: cells cannot use O₂ (high lactate)', 700, 100, G.k(2, 3)); }
    G.title(p.title || 'Smoke: carbon monoxide steals hemoglobin and cyanide poisons the mitochondria');
  };
  A.upper_airway = (G, p) => {
    G.bg('#161a20', '#060709');
    const f = G.k(.5, 5), c = G.ctx, k = p.kind || 'epig';
    // side view of the throat
    c.fillStyle = '#e0a8a0'; c.beginPath(); c.moveTo(200, 80); c.quadraticCurveTo(160, 300, 300, 560); c.lineTo(420, 560); c.quadraticCurveTo(320, 320, 360, 80); c.fill();
    c.fillStyle = '#1b2d3a'; c.beginPath(); c.moveTo(250, 80); c.quadraticCurveTo(230, 300, 340, 560); c.lineTo(370, 560); c.quadraticCurveTo(300 + 30 * f, 300, 320, 80); c.fill();
    // epiglottis or swollen cords
    c.fillStyle = G.mix('#e0a0a0', '#ff5a5a', f); c.beginPath(); c.ellipse(300, 300, k === 'epig' ? 24 + 36 * f : 18, k === 'epig' ? 48 + 30 * f : 12 + 22 * f, k === 'epig' ? -.6 : 0, 0, TAU); c.fill();
    G.flow(12, 2, u => [280 + u * 70, 80 + u * 480], .5 * (1 - .75 * f), (x, y) => G.dot(x, y, 4, '#bfe8ff', 4, .8));
    G.wave(560, 300, 380, 80, u => Math.sin(u * TAU * 3) * (.3 + .7 * f) * (Math.sin(u * TAU * 40) * .5 + .5), '#ffe066', 2.5); G.text(750, 360, f > .5 ? 'Stridor: high-pitched noise breathing in' : 'Air flow', {fs: 15});
    if (G.lab) lbl(G, 300, 300, {epig: 'Swollen cherry-red epiglottis', stridor: (p.lb || 'Swollen vocal cords after the tube'), angio: 'Tongue and larynx swell'}[k] || 'Swelling', 520, 160, G.k(1, 2));
    G.title(p.title || 'Upper airway swelling: resistance rises with the 4th power of narrowing (Poiseuille), so a little more swelling can close it');
  };
  A.fibrosis = (G, p) => {
    G.bg('#1a1a1e', '#07070a');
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
    c.fillStyle = '#c8b090'; G.blobPath(500, 320, 220, 190, 2, .08); c.fill();
    G.swarm(30, 3, 300, 150, 400, 340, (x, y) => G.wbc(x, y, 12, .9, '#e8d8f2'), 4);
    c.fillStyle = G.mix('#e8e0c0', '#1b2d3a', f); G.blobPath(500, 320, 110, 90, 4, .1); c.fill();
    G.swarm(14, 5, 420, 250, 160, 140, (x, y, i) => { c.save(); c.translate(x, y); c.rotate(i); c.fillStyle = '#ff5a8a'; c.fillRect(-7, -2, 14, 4); c.restore(); }, 4);
    if (G.lab) { lbl(G, 500, 320, f > .5 ? 'Caseous center liquefies and empties into a bronchus: a cavity full of bacilli' : 'Cheese-like (caseous) necrosis', 500, 90); lbl(G, 680, 380, 'Macrophages and T cells wall it off (granuloma)', 760, 550); }
    G.title(p.title || 'Tuberculosis: macrophages wall the bacilli into granulomas; when immunity wanes the center liquefies and coughs out (infectious)');
  };
  A.vent_tube = (G, p) => {
    G.bg('#141a20', '#05070a');
    const c = G.ctx, f = G.k(.5, 4), k = p.kind || 'disp';
    // trachea with tube
    c.fillStyle = '#d8a0a0'; c.fillRect(380, 60, 120, 380); c.fillStyle = '#1b2d3a'; c.fillRect(400, 60, 80, 380);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#e8dcc8'; c.fillRect(378, 80 + i * 44, 124, 10); }
    G.duct([[440, 430], [330, 540]], 30, {wall: '#d8a0a0', lum: '#1b2d3a'}); G.duct([[440, 430], [560, 540]], 30, {wall: '#d8a0a0', lum: '#1b2d3a'});
    const tipY = k === 'disp' ? 300 - 300 * f : 380;
    c.fillStyle = 'rgba(230,240,250,.9)'; c.fillRect(424, 0, 32, tipY);
    if (k === 'cuff') { c.fillStyle = `rgba(190,230,255,${.8 - .6 * f})`; c.beginPath(); c.ellipse(440, tipY - 30, 30 - 12 * f, 18, 0, 0, TAU); c.fill(); G.flow(10, 3, u => [400 + Math.sin(u * 30) * 6, tipY - 30 - u * 260], .4 * f, (x, y) => G.dot(x, y, 4, '#bfe8ff', 4)); }
    else { c.fillStyle = 'rgba(190,230,255,.8)'; c.beginPath(); c.ellipse(440, tipY - 30, 30, 18, 0, 0, TAU); c.fill(); }
    if (k === 'obst') { c.fillStyle = 'rgba(240,240,190,.95)'; G.blobPath(440, 200, 14 * f + 2, 30 * f + 2, 2, .2); c.fill(); }
    if (k === 'disp' && f > .6) { c.fillStyle = '#c0a080'; c.fillRect(600, 60, 90, 380); G.text(645, 470, 'Esophagus', {fs: 14}); }
    // capnography: waveform present or not
    const ok = k === 'equip' ? 1 : k === 'disp' ? 1 - f : k === 'obst' ? 1 - .7 * f : k === 'cuff' ? 1 - .5 * f : 1;
    G.wave(640, 200, 320, 80, u => { const ph = (u * 3 + G.t * .25) % 1; return (ph > .2 && ph < .6 ? 1 : ph > .6 && ph < .66 ? 1 - (ph - .6) / .06 : 0) * ok; }, '#ffe066', 3);
    G.text(800, 230, 'EtCO₂ waveform', {fs: 14, col: '#ffe9a0'});
    if (k === 'equip') { G.text(800, 330, 'O₂ supply: ' + (f > .5 ? '0 psi' : 'falling'), {fs: 22, w: 800, col: '#ff7a6a'}); }
    const L = {disp: 'Tube pulled out of the trachea: no breath sounds, no CO₂ trace', obst: 'Secretions block the tube: peak pressure alarms, low volumes', cuff: 'Cuff leaks: air escapes up past the tube (gurgle, low exhaled volume)', equip: 'Equipment: no oxygen reaching the patient'};
    if (G.lab) lbl(G, 440, k === 'obst' ? 200 : tipY - 30, L[k], 440, 560, G.k(1, 2));
    G.title(p.title || 'DOPE: Displaced tube, Obstruction, Pneumothorax, Equipment: off the vent and bag by hand while you check each one');
  };
  A.balance = (G, p) => {
    G.bg('#151a20', '#060709');
    const f = G.k(.5, 5), c = G.ctx, load = p.fail ? .4 + .45 * f : .45, cap = p.fail ? .6 : .55 + .2 * f, tilt = (load - cap) * 1.2;
    c.save(); c.translate(500, 300); c.rotate(tilt);
    c.fillStyle = '#c8d4de'; c.fillRect(-320, -8, 640, 16);
    c.fillStyle = '#ff9a7a'; c.fillRect(-300, -8 - 140 * load, 160, 140 * load); c.fillStyle = '#5fe08a'; c.fillRect(140, -8 - 140 * cap, 160, 140 * cap);
    c.restore(); c.fillStyle = '#8aa0b0'; c.beginPath(); c.moveTo(470, 360); c.lineTo(530, 360); c.lineTo(500, 310); c.fill();
    G.text(280, 470, 'Load: resistance, stiffness, CO₂ to clear', {fs: 15, col: '#ffb8a0'}); G.text(720, 470, 'Capacity: muscle strength, drive', {fs: 15, col: '#a8f0c0'});
    G.text(500, 540, p.fail ? 'RSBI = RR / VT (L): above 105 predicts failure' : 'RSBI under 105, calm breathing: likely to succeed', {fs: 17, w: 700, col: p.fail ? '#ff9a8a' : '#a8f0c0'});
    G.title(p.title || 'Weaning works when the breathing muscles can carry the load without the ventilator');
  };
  // V/Q: what the disease does to oxygen (step 3)
  A.vq = (G, p) => {
    G.bg('#121c24', '#05090d');
    const m = p.mode || 'shunt', f = G.k(.3, 3), c = G.ctx;
    const unit = (x, air, blood, label) => {
      alv(G, x, 220, 92, {fill: air ? 0 : .95, fc: p.fc || 'rgba(225,200,110,.88)', col: air === 'col' ? .6 : 0, seed: x, amp: air ? .05 : .01});
      G.tube(x - 150, x + 150, 380, blood ? 22 : 8, {wall: '#b5555f', lum: blood ? '#3a1218' : '#1a0c10', wt: 6});
      if (blood) G.flow(9, x, u => [x - 150 + u * 300, 380], .12, (xx, yy, i, u) => G.rbc(xx, yy, 11, i, G.mix(BLUE, RED, air === true ? u * 1.8 : 0)));
      if (air === true && blood) o2(G, x, 190, x, 370, 3, .3);
      G.text(x, 470, label, {fs: 16, w: 700, col: '#dfe9f0'});
    };
    if (m === 'shunt') { unit(270, true, true, 'Normal: V/Q ≈ 1'); unit(730, false, true, 'Shunt: blood, no air'); }
    else if (m === 'dead') { unit(270, true, true, 'Normal: V/Q ≈ 1'); unit(730, true, false, 'Dead space: air, no blood'); }
    else if (m === 'low') { unit(270, true, true, 'Normal'); unit(730, 'col', true, 'Low V/Q: narrowed airway, little air'); }
    else if (m === 'diff') { unit(270, true, true, 'Normal'); alv(G, 730, 220, 92, {thick: 1, seed: 7}); G.tube(580, 880, 380, 22, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(9, 3, u => [580 + u * 300, 380], .12, (xx, yy, i, u) => G.rbc(xx, yy, 11, i, G.mix(BLUE, RED, u * .7))); G.text(730, 470, 'Diffusion: thick barrier', {fs: 16, w: 700}); }
    else if (m === 'hypo') { [270, 500, 730].forEach((x, i) => { alv(G, x, 220, 80, {rr: 5, amp: .02, seed: i}); G.tube(x - 100, x + 100, 380, 18, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(6, x, u => [x - 100 + u * 200, 380], .12, (xx, yy, k, u) => G.rbc(xx, yy, 10, k, G.mix(BLUE, RED, u * 1.1))); G.swarm(8, x, x - 60, 160, 120, 110, (a, b) => G.ion(a, b, 'CO₂', '#ffb060', 8), 4); }); G.text(500, 470, 'Too little fresh air for every unit: CO₂ builds up, O₂ falls with it', {fs: 16, w: 700}); }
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
    if (G.lab && p.note) { const q = F.at || [210, 200]; G.label(x0 + q[0] * k, y0 + q[1] * k, p.note, q[0] < 210 ? 120 : 880, 300, {a: G.k(1.5, 2.5)}); }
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
    CaseWalk.bed(G, 320, 420, .85, {rr: 22 - 6 * f, spo2: 84 + 10 * f, o2: d === 'hfnc' || d === 'nc' ? d : d === 'venturi' || d === 'o2down' ? 'mask' : d === 'bvm' ? 'bvm' : 'nrb', posture: 'semi'});
    G.flow(14, 2, u => [120 + u * 120, 200 + u * 200], .5, (x, y) => G.ion(x, y, 'O₂', '#7fd8ff', 9, f));
    alv(G, 760, 220, 100, {seed: 2});
    G.swarm(Math.round(4 + 10 * f * fio2 / 60), 3, 690, 160, 140, 120, (x, y) => G.ion(x, y, 'O₂', '#7fd8ff', 9), 6);
    G.tube(620, 900, 380, 22, {wall: '#b5555f', lum: '#3a1218', wt: 6}); G.flow(9, 5, u => [620 + u * 280, 380], .12, (x, y, i, u) => G.rbc(x, y, 11, i, G.mix(BLUE, RED, u * (1 + f))));
    G.readout(580, 450, 380, [[`FiO₂ ≈ ${fio2}%`, '#7fd8ff'], [p.note || '', '#cfe0ec']], 16);
    if (d === 'hbo') G.text(780, 522, '2–3 atmospheres: CO half-life 300 → 20 min', {fs: 15, col: '#ffe9a0', box: [566, 496, 994, 552], top: 1});
    G.title(p.title || 'More oxygen in the alveoli means a bigger pressure gradient pushing it into the blood');
  };
  A.tx_niv = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4), br = (G.t * 18 / 60) % 1, ip = br < .4;
    CaseWalk.bed(G, 320, 420, .85, {rr: 18, spo2: 86 + 8 * f, o2: 'niv', posture: 'semi'});
    G.wave(560, 160, 380, 70, u => { const ph = (u * 2 + G.t * 18 / 60) % 1; return ph < .4 ? 1 : .35; }, '#ffe066', 3); G.text(750, 190, 'IPAP 12 on the breath in, EPAP 5 between', {fs: 14, col: '#ffe9a0'});
    [660, 840].forEach((x, i) => alv(G, x, 360, 80 * (ip ? 1.12 : 1), {col: (1 - f) * .5 * (i ? 1 : 0), fill: p.edema ? .4 * (1 - f) : 0, fc: 'rgba(150,200,255,.6)', still: true, seed: i}));
    if (G.lab) { lbl(G, 660, 360, 'EPAP holds alveoli open (like PEEP)', 660, 500); lbl(G, 840, 360, 'IPAP helps tired muscles: bigger breaths, CO₂ falls', 800, 560); }
    G.title(p.title || 'BiPAP: pressure through a tight mask splints the alveoli open and takes over part of the work of breathing');
  };
  A.tx_intubate = (G, p) => {
    G.bg('#151a20', '#05070a');
    const c = G.ctx, u1 = G.k(.3, 2), u2 = G.k(2.2, 4.5), u3 = G.k(4.8, 5.6);
    // head tilted back: mouth at left, airway path curving down to the trachea
    c.fillStyle = '#e0b090'; c.beginPath(); c.ellipse(230, 230, 170, 140, -.2, 0, TAU); c.fill();
    c.fillStyle = '#c88070'; c.beginPath(); c.moveTo(300, 260); c.quadraticCurveTo(470, 260, 520, 360); c.lineTo(560, 600); c.lineTo(660, 600); c.lineTo(630, 360); c.quadraticCurveTo(560, 210, 300, 210); c.fill();
    c.fillStyle = '#1b2d3a'; c.beginPath(); c.moveTo(310, 232); c.quadraticCurveTo(500, 236, 560, 360); c.lineTo(590, 600); c.lineTo(620, 600); c.lineTo(600, 360); c.quadraticCurveTo(540, 220, 310, 222); c.fill();
    c.fillStyle = '#b0a080'; c.fillRect(640, 300, 80, 300); G.text(680, 590, 'Esophagus', {fs: 13});
    // epiglottis lifted by the blade
    c.save(); c.translate(560, 330); c.rotate(-.9 * u1); c.fillStyle = '#e8a0a0'; c.beginPath(); c.ellipse(0, -20, 12, 30, .3, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#c8d4de'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 150); c.lineTo(250 + 280 * u1, 160 + 150 * u1); c.stroke();
    // tube
    if (u2 > 0) { c.strokeStyle = 'rgba(230,240,250,.95)'; c.lineWidth = 14; c.beginPath(); const pts = [[200, 228], [420, 238], [540, 320], [575, 440], [590, 560]]; const e = G.along(pts, u2); c.moveTo(200, 228); for (let i = 1; i < pts.length; i++) { const q = G.along(pts, Math.min(u2, i / (pts.length - 1))); c.lineTo(q[0], q[1]); } c.lineTo(e[0], e[1]); c.stroke();
      if (u3 > 0) { c.fillStyle = 'rgba(190,230,255,.85)'; c.beginPath(); c.ellipse(e[0] - 3, e[1] - 30, 16 * u3, 22, 0, 0, TAU); c.fill(); } }
    G.wave(760, 150, 210, 60, u => { const ph = (u * 3 + G.t * .25) % 1; return (ph > .2 && ph < .6 ? 1 : 0) * u3; }, '#ffe066', 3); G.text(865, 190, u3 > .5 ? 'EtCO₂ trace: in the trachea' : 'Waiting for EtCO₂', {fs: 13, col: '#ffe9a0'});
    if (G.lab) { lbl(G, 560, 330, 'Blade lifts the epiglottis to show the cords', 760, 330, G.k(.5, 1.5)); if (u2 > .5) lbl(G, 575, 440, 'Tube through the cords; tip 3–5 cm above the carina', 760, 460, G.k(3, 4)); if (u3 > .5) lbl(G, 575, 510, 'Cuff inflated (20–30 cmH₂O) seals the airway', 760, 540); }
    G.title(p.title || 'Rapid sequence intubation: pre-oxygenate, sedative + paralytic, laryngoscope, tube through the cords, cuff up, confirm with waveform CO₂');
  };
  A.tx_vent = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4), k = p.kind || 'lung', ph = (G.t * (k === 'slow' ? 10 : 20) / 60) % 1, insp = k === 'slow' ? ph < .1 : ph < .33;
    G.wave(80, 170, 420, 80, u => { const q = (u * 2 + G.t * (k === 'slow' ? 10 : 20) / 60) % 1; const ins = k === 'slow' ? q < .1 : q < .33; return ins ? .9 : (k === 'peep' || k === 'lung' ? .3 * f + .08 : .08) + (k === 'slow' ? 0 : 0); }, '#ffe066', 3);
    G.text(290, 200, 'Airway pressure', {fs: 13, col: '#ffe9a0'});
    G.wave(80, 300, 420, 60, u => { const q = (u * 2 + G.t * (k === 'slow' ? 10 : 20) / 60) % 1; const ins = k === 'slow' ? q < .1 : q < .33; return ins ? .9 : k === 'slow' ? -Math.exp(-(q - .1) * 4) * .9 : -Math.exp(-(q - .33) * (k === 'stack' ? 3 : 14)) * .9; }, '#5fd0ff', 3);
    G.text(290, 330, 'Flow (breath out must reach zero)', {fs: 13, col: '#9fe0ff'});
    [620, 820].forEach((x, i) => alv(G, x, 330, 90 * (insp ? 1.12 : 1), {still: true, col: k === 'peep' || k === 'lung' ? (insp ? 0 : (i ? .55 * (1 - f) : 0)) : 0, seed: i, fill: p.fill ? .4 * (1 - f) : 0, fc: 'rgba(240,150,150,.6)'}));
    const L = {lung: 'Low tidal volume (6 mL/kg of predicted body weight), plateau ≤ 30, driving pressure < 15', peep: 'PEEP keeps the collapsed alveoli open at the end of each breath: less shunt, less shear injury', slow: 'Slow rate, short inspiration, long expiration: trapped air has time to empty (auto-PEEP falls)', fio2: '100% oxygen while you find the cause', stack: 'Breath stacking: each breath starts before the last one has emptied', sbt: 'Spontaneous breathing trial: minimal support for 30–120 min', rest: 'Back to full support to rest tired muscles'};
    if (G.lab) G.label(720, 330, L[k] ? L[k].split(':')[0] : 'Ventilator', 720, 520, {});
    G.title(p.title || L[k] || L.lung);
  };
  A.tx_prone = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4.5), c = G.ctx;
    c.save(); c.translate(500, 300); c.rotate(Math.PI * f);
    c.fillStyle = '#3a2a24'; c.beginPath(); c.ellipse(0, 0, 360, 200, 0, 0, TAU); c.fill();
    c.fillStyle = '#0d1820'; c.beginPath(); c.ellipse(0, 0, 335, 178, 0, 0, TAU); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = '#d89aa0'; G.blobPath(s * 160, 0, 140, 150, s, .05); c.fill();
      // dense dependent part (back) at +y before turning, clears as it turns
      c.save(); c.beginPath(); c.ellipse(s * 160, 0, 140, 150, 0, 0, TAU); c.clip(); c.fillStyle = `rgba(140,30,40,${.85 * (1 - f * .7)})`; c.fillRect(s * 160 - 150, 150 - 150 * (1 - f * .6) - 0, 300, 170); c.restore(); }
    c.fillStyle = '#e8dcc8'; c.beginPath(); c.arc(0, 150, 26, 0, TAU); c.fill();
    c.restore();
    G.text(500, 560, f < .5 ? 'Lying on the back: the back of the lungs is squashed by the heart and gut' : 'Prone: the back (more lung tissue) opens; blood flow stays similar, so V/Q improves', {fs: 16, w: 700});
    G.title(p.title || 'Prone positioning 16 h a day in severe ARDS (PaO₂/FiO₂ under 150) improves oxygen and survival (PROSEVA)');
  };
  A.tx_position = (G, p) => {
    G.bg('#142030', '#05090e');
    const f = G.k(.5, 4), k = p.kind || 'situp';
    CaseWalk.bed(G, 380, 430, 1, {rr: 22 - 6 * f, spo2: 88 + 6 * f, posture: k === 'supine' ? 'supine' : f > .4 ? (k === 'situp' ? 'upright' : 'semi') : 'supine', o2: p.o2});
    const T = {situp: 'Sitting up: the gut drops, the diaphragm moves down, the lung bases open and venous return falls (good in pulmonary edema)', semi: 'Head of the bed 30–45°: less reflux and aspiration, better lung volumes (VAP bundle)', supine: 'Lying flat: in hepatopulmonary syndrome the dilated vessels at the bases get less blood, so oxygen rises', gooddown: 'Good lung down: gravity sends more blood to the healthy lung, so V/Q improves (for bleeding, bad lung down protects the good one)'};
    G.title(p.title || T[k] || T.situp);
  };
  A.tx_bronchodil = (G, p) => {
    G.bg('#16182a', '#06060c');
    const f = G.k(.5, 5), k = p.kind || 'b2', c = G.ctx;
    G.membrane(80, 200, 920, 200, {});
    for (let i = 0; i < 6; i++) { const x = 160 + i * 130; G.channel(x, 200, {col: k === 'ipra' ? '#c08aff' : k === 'mag' ? '#9aff7a' : '#5fd0ff', open: .6 + .3 * f}); }
    G.flow(14, 2, u => [100 + u * 800, 90 + Math.sin(u * 12) * 30], .12, (x, y) => G.dot(x, y, 8, k === 'ipra' ? '#c08aff' : k === 'mag' ? '#9aff7a' : k === 'epi' ? '#ff7a6a' : '#5fd0ff', 8));
    G.swarm(Math.round(16 * f), 3, 120, 240, 760, 70, (x, y) => G.ion(x, y, k === 'mag' ? 'Mg' : 'cAMP', '#ffd34a', 12), 8);
    // smooth muscle relaxing
    const w = 1 - .55 * f; c.fillStyle = G.mix('#e04050', '#b06070', f); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(180 + i * 130, 450, 60 * w + 20, 22 / (w + .2), 0, 0, TAU); c.fill(); }
    G.bar(900, 380, 34, 140, .3 + .6 * f, '#5fe08a', 'Airway');
    const T = {b2: 'Albuterol: beta-2 receptors → cAMP rises → airway smooth muscle relaxes (minutes)', ipra: 'Ipratropium blocks M3 muscarinic receptors: less vagal squeeze and less mucus', mag: 'Magnesium blocks calcium entry into the smooth muscle: it relaxes', epi: 'Epinephrine: beta-2 opens the airways; alpha-1 shrinks the swollen lining and raises BP', ketamine: 'Ketamine relaxes airway muscle and keeps breathing going'};
    if (G.lab) lbl(G, 180, 450, 'Smooth muscle relaxes: the airway widens', 300, 560, G.k(2, 3));
    G.title(p.title || T[k] || T.b2);
  };
  A.tx_chesttube = (G, p) => {
    G.bg('#121820', '#05070a');
    const c = G.ctx, u = G.k(.3, 2.2), dr = G.k(2.4, 7), k = p.kind || 'air', side = p.side ?? 0, ndl = p.needle;
    // the drain goes into the side being treated: screen left is the patient's right (as on a CT)
    const flip = side === 0; c.save(); if (flip) { c.translate(1000, 0); c.scale(-1, 1); }
    c.fillStyle = '#3a2a24'; c.beginPath(); c.ellipse(420, 330, 330, 250, 0, 0, TAU); c.fill();
    c.fillStyle = '#0d1820'; c.beginPath(); c.ellipse(420, 330, 300, 222, 0, 0, TAU); c.fill();
    const col = k === 'air' ? 0 : k === 'blood' ? 'rgba(170,20,30,.9)' : k === 'pus' ? 'rgba(220,200,90,.9)' : k === 'chyle' ? 'rgba(240,240,225,.92)' : 'rgba(160,210,255,.6)';
    if (col) { c.save(); c.beginPath(); c.ellipse(420, 330, 300, 222, 0, 0, TAU); c.clip(); c.fillStyle = col; c.fillRect(100, 330 + 200 * dr - 40, 640, 300); c.restore(); }
    c.fillStyle = '#d89aa0'; G.blobPath(420, 300, 120 + 150 * dr, 120 + 80 * dr, 3, .05); c.fill();
    if (k === 'air') G.flow(Math.round(10 * (1 - dr)) + 1, 4, uu => [700 - uu * 120, 300 - uu * 80], .3, (x, y) => G.dot(x, y, 6, '#bfe8ff', 6));
    // tube from the side wall
    c.strokeStyle = ndl ? '#c8d4de' : 'rgba(240,240,240,.95)'; c.lineWidth = ndl ? 6 : 14; c.beginPath(); c.moveTo(960, ndl ? 150 : 400); c.lineTo(960 - 260 * u, (ndl ? 150 : 400) - (ndl ? 0 : 140) * u); c.stroke();
    // bottle: bubbles or fluid
    if (!ndl) { c.strokeStyle = '#8aa0b0'; c.lineWidth = 3; c.strokeRect(860, 440, 110, 140); c.fillStyle = col || 'rgba(160,210,255,.4)'; c.fillRect(862, 580 - 30 - (col ? 90 * dr : 0), 106, 30 + (col ? 90 * dr : 0)); if (k === 'air' && dr < .9) G.flow(6, 2, uu => [915, 575 - uu * 40], .9, (x, y) => G.dot(x, y, 4, '#dff6ff', 2)); }
    c.restore(); const X = x => flip ? 1000 - x : x;
    if (G.lab) { lbl(G, X(960 - 260 * u), (ndl ? 150 : 400) - (ndl ? 0 : 140) * u, ndl ? '14G cannula, 4th–5th space mid-axillary (or 2nd midclavicular)' : 'Tube over the top of the rib (vessels run under it), 4th–5th space mid-axillary', 500, 90, G.k(1, 2)); lbl(G, X(420), 300, 'Lung re-expands as the space empties', X(420), 560, G.k(3, 4)); }
    G.title(p.title || (ndl ? 'Needle decompression: lets the trapped air out under pressure (a hiss); always follow with a chest drain' : 'Chest drain: the air or fluid leaves into an underwater seal and the lung re-expands against the chest wall'));
  };
  A.tx_suction = (G, p) => {
    G.bg('#141a20', '#05070a');
    const c = G.ctx, u = G.k(.3, 2.5), cl = G.k(2.5, 5), bron = p.kind === 'bronch';
    G.duct([[60, 300], [520, 300]], 50, {wall: '#d8a0a0', lum: '#1b2d3a'}); G.duct([[520, 300], [700, 200], [900, 150]], 36, {wall: '#d8a0a0', lum: '#1b2d3a'}); G.duct([[520, 300], [700, 400], [900, 460]], 36, {wall: '#d8a0a0', lum: '#1b2d3a'});
    c.fillStyle = 'rgba(240,240,190,.95)'; G.blobPath(bron ? 760 : 360 - 200 * cl, bron ? 410 : 300, 36 * (1 - cl) + 2, 40 * (1 - cl) + 2, 2, .2); c.fill();
    c.strokeStyle = bron ? '#2a2a2a' : 'rgba(240,240,250,.95)'; c.lineWidth = bron ? 20 : 12; c.beginPath(); c.moveTo(0, 300); const tip = bron ? G.along([[0, 300], [520, 300], [700, 400], [740, 410]], u) : [420 * u, 300]; c.lineTo(520 * Math.min(1, u * 1.4), 300); c.lineTo(...tip); c.stroke();
    if (bron) { G.glow(tip[0], tip[1], 40, '#ffffe0', .6); }
    [[900, 150], [900, 460]].forEach(([x, y], i) => alv(G, x, y + (i ? 60 : -60), 50, {col: (1 - cl) * (bron && i === 1 ? .9 : bron ? 0 : .3), seed: i}));
    if (G.lab) lbl(G, 360, 300, bron ? 'Bronchoscope: see, suction or grab what blocks the airway' : 'Suction catheter: no more than 10–15 s, pre-oxygenate', 360, 520, G.k(.6, 1.6));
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
    G.membrane(80, 330, 920, 330, {});
    for (let i = 0; i < 6; i++) { const x = 170 + i * 130; G.channel(x, 330, {col: '#c070ff', open: .4}); G.dot(x, 290 - 50 * (i / 6 < f ? ease(f * 2) : 0), 11, i / 6 < f ? '#5fe08a' : '#c070ff', 8); if (i / 6 < f) G.dot(x - 40 - 200 * f, 200 - 80 * f, 9, '#c070ff', 6, 1 - f); }
    const rr = 6 + 10 * f; G.text(500, 470, 'Breathing rate ' + Math.round(rr) + ' / min', {fs: 24, w: 800, col: rr > 10 ? '#a8f0c0' : '#ff9a8a'});
    if (G.lab) lbl(G, 170, 290, k === 'naloxone' ? 'Naloxone knocks the opioid off the mu receptor' : 'Antidote binds the poison', 300, 120, G.k(.5, 1.5));
    const T = {naloxone: 'Naloxone: small doses (0.04–0.1 mg) restore breathing without throwing the patient into withdrawal; it wears off before many opioids (re-dose or infuse)', hydroxo: 'Hydroxocobalamin binds cyanide to form cyanocobalamin (vitamin B12), which the kidneys excrete', hbo: 'High-pressure oxygen pushes CO off hemoglobin much faster'};
    G.title(p.title || T[k] || T.naloxone);
  };
  A.tx_ecmo = (G, p) => {
    G.bg('#141a22', '#05080c');
    const c = G.ctx;
    CaseWalk.bed(G, 300, 470, .7, {rr: 10, spo2: 92, o2: 'ett'});
    c.strokeStyle = '#7a4aa0'; c.lineWidth = 12; c.beginPath(); c.moveTo(380, 440); c.quadraticCurveTo(520, 520, 640, 420); c.stroke();
    c.strokeStyle = '#d0262e'; c.beginPath(); c.moveTo(700, 300); c.quadraticCurveTo(560, 220, 200, 380); c.stroke();
    c.fillStyle = '#2a3a48'; c.fillRect(620, 300, 200, 140); G.text(720, 330, 'Pump', {fs: 15}); c.fillStyle = '#3a5a70'; c.fillRect(840, 260, 110, 200); G.text(895, 360, 'Oxygenator', {fs: 13});
    G.flow(14, 2, u => G.along([[380, 440], [520, 490], [640, 420], [700, 380], [840, 360]], u), .2, (x, y, i) => G.rbc(x, y, 9, i, BLUE));
    G.flow(14, 6, u => G.along([[840, 300], [700, 300], [560, 240], [200, 380]], u), .2, (x, y, i) => G.rbc(x, y, 9, i, RED));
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
    p.note = (c.cxr || '').replace(/^(Do not wait for an X-ray|Not needed[^.:]*|Not done[^.:]*|Not routine[^.:]*)[.:]\s*(\(?If (taken|done):\s*)?/i, '').split(/\.(?=\s|$)|[;:]/)[0].replace(/^\(/, '').replace(/^(.{0,66}\S)\s.*$/, (s, h) => s.length > 70 ? h + ' …' : s);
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
    afe: {batwing: 1, lines: null}, organophos: {batwing: 1, lines: null, bigHeart: null}, phrenic: {lowvol: 1, plate: 1, eff: 1, effBig: .15, shift: null}, 'peds-asthma': {hyp: 1},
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
  const TXA = {nc: ['tx_o2', {dev: 'nc'}], venturi: ['tx_o2', {dev: 'venturi', note: 'Fixed FiO₂: safe in CO₂ retainers'}], nrb: ['tx_o2', {dev: 'nrb'}], hfnc: ['tx_o2', {dev: 'hfnc', note: 'Warm, humid flow washes out dead space; a little PEEP'}], o2down: ['tx_o2', {dev: 'o2down', title: 'Less oxygen for CO₂ retainers: target SpO₂ 88–92% (too much worsens V/Q and the Haldane effect, CO₂ rises)'}], bvm: ['tx_o2', {dev: 'bvm', title: 'Bag-valve-mask with 100% oxygen: you breathe for the patient while you sort out the cause'}], hbo: ['tx_o2', {dev: 'hbo'}], fio2max: ['tx_vent', {kind: 'fio2'}],
    niv: ['tx_niv', {}], intubate: ['tx_intubate', {}], reintubate: ['tx_intubate', {title: 'Re-intubate: the tube is out or in the esophagus (no CO₂ trace means no tube in the trachea)'}], extubate: ['tx_vent', {kind: 'sbt', title: 'Extubation: when the cause is fixed, the patient is awake, coughs, and passed a breathing trial'}], trach: ['tx_ettfix', {kind: 'cuff', title: 'Tracheostomy: a shorter airway through the neck for long ventilation; easier weaning and mouth care'}],
    suction: ['tx_suction', {}], bronch: ['tx_suction', {kind: 'bronch'}], ettback: ['tx_ettfix', {kind: 'disp', title: 'Pull the tube back until both sides move and breath sounds are equal (tip 3–5 cm above the carina, ~21–23 cm at the teeth)'}], advance: ['tx_ettfix', {kind: 'cuff', title: 'Advance the tube so the cuff sits below the cords again'}], cuff: ['tx_ettfix', {kind: 'cuff', title: 'Re-inflate the cuff to 20–30 cmH₂O: seals the airway without crushing the tracheal lining'}], biteblock: ['tx_ettfix', {kind: 'obst', title: 'Bite block and more sedation: the patient was biting the tube closed'}],
    vt6: ['tx_vent', {kind: 'lung', fill: 1}], peep: ['tx_vent', {kind: 'peep', fill: 1}], peepup: ['tx_vent', {kind: 'peep'}], ventslow: ['tx_vent', {kind: 'slow'}], sbt: ['tx_vent', {kind: 'sbt'}], restsupport: ['tx_vent', {kind: 'rest'}], wake: ['tx_antidote', {kind: 'wake', title: 'Sedation hold (spontaneous awakening trial): wake the patient daily, then try a breathing trial'}],
    needleR: ['tx_chesttube', {needle: 1, side: 0}], needleL: ['tx_chesttube', {needle: 1, side: 1}], ctubeR: ['tx_chesttube', {side: 0}], ctubeL: ['tx_chesttube', {side: 1}], thoraR: ['tx_chesttube', {side: 0, kind: 'trans', title: 'Thoracentesis: a needle and catheter drain the fluid; stop at 1.5 L or if the patient coughs or gets chest tightness (re-expansion edema)'}], thoraL: ['tx_chesttube', {side: 1, kind: 'trans', title: 'Thoracentesis: a needle and catheter drain the fluid; stop at 1.5 L or if the patient coughs or gets chest tightness (re-expansion edema)'}],
    situp: ['tx_position', {kind: 'situp'}], semi: ['tx_position', {kind: 'semi'}], supine: ['tx_position', {kind: 'supine'}], gooddown: ['tx_position', {kind: 'gooddown'}], prone: ['tx_prone', {}], airpos: ['tx_position', {kind: 'gooddown', title: 'Left side down and head down (Durant): the air bubble floats up into the right ventricle apex, away from the outflow tract'}],
    alb: ['tx_bronchodil', {kind: 'b2'}], ipra: ['tx_bronchodil', {kind: 'ipra'}], mag: ['tx_bronchodil', {kind: 'mag'}], epi: ['tx_bronchodil', {kind: 'epi'}], ketamine: ['tx_bronchodil', {kind: 'ketamine'}],
    steroid: ['tx_steroid', {}], abx: ['tx_abx', {}], lasix: ['tx_diuretic', {}], ntg: ['tx_generic', {drug: 'Nitroglycerin', col: '#ff9ad0', title: 'High-dose nitroglycerin dilates veins (less blood returning to the lungs) and arteries (the heart pumps out more easily)'}], fluids: ['tx_fluids', {}], blood: ['tx_fluids', {blood: 1, title: 'Blood transfusion: replaces the oxygen-carrying red cells that were lost'}], norepi: ['tx_pressor', {}],
    sedate: ['tx_antidote', {kind: 'sedate', title: 'Deeper sedation (propofol + fentanyl): calmer breathing, less oxygen use, synchrony with the ventilator'}], paralyse: ['tx_generic', {drug: 'Cisatracurium', title: 'Neuromuscular blocker: stops the patient fighting the ventilator, so tidal volumes stay small and oxygen use falls (only with deep sedation)'}],
    heparin: ['tx_anticoag', {kind: 'heparin'}], lmwh: ['tx_anticoag', {kind: 'lmwh'}], doac: ['tx_anticoag', {kind: 'doac'}], tpa: ['tx_anticoag', {kind: 'tpa'}], cdt: ['tx_anticoag', {kind: 'cdt'}], endart: ['tx_anticoag', {kind: 'cdt', title: 'Pulmonary endarterectomy: surgeons peel the old, scarred clot out of the pulmonary arteries (the cure for CTEPH)'}],
    naloxone: ['tx_antidote', {kind: 'naloxone'}], hydroxo: ['tx_antidote', {kind: 'hydroxo'}], insulin: ['tx_insulin', {}], ecmo: ['tx_ecmo', {}], inhaled: ['tx_generic', {drug: 'Inhaled NO / epoprostenol', col: '#9fe0ff', title: 'Inhaled pulmonary vasodilators reach only ventilated alveoli: they open the arteries there, lowering PA pressure and improving V/Q'}],
    descent: ['tx_o2', {dev: 'nrb', title: 'Descend: every 300–1000 m lower raises the oxygen pressure; nifedipine lowers pulmonary artery pressure'}], ivig: ['tx_generic', {drug: 'IVIG / plasma exchange', col: '#c9a0ff', title: 'IVIG floods the system with normal antibodies; plasma exchange filters out the harmful ones'}], txa: ['tx_generic', {drug: 'Tranexamic acid', col: '#ffd34a', title: 'Tranexamic acid blocks plasminogen, so clots that are plugging bleeding vessels are not broken down'}], pain: ['tx_generic', {drug: 'Analgesia (regional block)', col: '#9fe0ff', title: 'Good pain relief lets the patient breathe deeply and cough, which re-opens the collapsed bases'}],
    ventleak: ['tx_vent', {kind: 'rest', title: 'Low PEEP, small breaths and a slow rate: less gas goes through the hole, so it can seal'}], icat: ['tx_generic', {drug: 'Icatibant', col: '#9fe0ff', title: 'Icatibant sits on the bradykinin B2 receptor. Benefit in ACE inhibitor angioedema is uncertain: the airway comes first'}], methblue: ['tx_generic', {drug: 'Methylene blue', col: '#4a7aff', title: 'Methylene blue passes an electron to the iron: Fe³⁺ goes back to Fe²⁺ and hemoglobin can carry oxygen again'}],
    vori: ['tx_generic', {drug: 'Voriconazole', col: '#9aff7a', title: 'Voriconazole stops the mold making ergosterol, so its membrane fails'}], airrepair: ['tx_generic', {drug: 'Airway repair', title: 'The torn bronchus is sewn: the leak stops and the right lung fills'}], diaphrepair: ['tx_generic', {drug: 'Diaphragm repair', title: 'The stomach goes back into the abdomen and the tear is closed: the left lung opens again'}], neckdrain: ['tx_generic', {drug: 'Neck drainage', title: 'The infected spaces are opened and washed out and the tooth is removed'}],
    comfort: ['tx_generic', {drug: 'Opioid + benzodiazepine', col: '#c9a0ff', title: 'Opioids quiet the feeling of air hunger; a benzodiazepine eases fear. Comfort first, then less support'}], glyco: ['tx_generic', {drug: 'Glycopyrrolate', col: '#9fe0ff', title: 'Glycopyrrolate dries new secretions and softens the rattle'}], palext: ['tx_position', {kind: 'semi', title: 'Support comes down in small steps, distress is treated at each one, and then the tube is removed with family close by'}],
    nebepi: ['tx_bronchodil', {kind: 'epi', title: 'Nebulized epinephrine tightens the vessels in the swollen lining of the larynx: it shrinks and the airway opens'}], aspR: ['tx_chesttube', {needle: 1, side: 0, title: 'Needle aspiration: air is drawn out through a small cannula with a syringe and a three-way tap'}], bicarb: ['tx_generic', {drug: 'Sodium bicarbonate', col: '#9fe0ff', title: 'Alkaline blood and urine turn salicylate into its charged form: it leaves the brain and is trapped in the urine'}],
    cpr: ['tx_cpr', {}], rosc: ['tx_generic', {drug: 'Treat the cause', title: 'Pulse check every 2 minutes; treat the reversible causes (Hs and Ts)'}]};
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
    const [anim, p0] = TXA[k] || window.LUNG7?.tx[k] || ['tx_generic', {}]; const T = window.__sim?.APP?.TX?.[k];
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
    steps.push({t: 'What went wrong', lv: 'Cell level', anim: m.a, p: m.ap, d: m.d, three: 'The 3D view shows where it is happening', sync: {focus: true}});
    if (c.id === 'normal' || c.id === 'normal-vent') steps.push({t: 'Gas exchange', lv: 'Tissue level', anim: 'vq', p: {mode: 'none', title: 'Air and blood meet in equal amounts (V/Q about 0.8–1)'}, d: VQTXT.none + ' ' + (c.pearls || []).slice(0, 2).join(' '), sync: {view: 'front', vq: true}});
    else steps.push({t: 'What it does to oxygen and CO₂', lv: 'Tissue level', anim: 'vq', p: {mode: m.vq, fc: m.key === 'blood' ? 'rgba(150,20,30,.85)' : m.key === 'edema' ? 'rgba(150,200,255,.6)' : null, title: {shunt: 'Shunt: blood passes alveoli that hold no air', dead: 'Dead space: air reaches alveoli that get no blood', low: 'Low V/Q: too little air for the blood flowing past', diff: 'Diffusion: the barrier is too thick for oxygen to cross in time', hypo: 'Hypoventilation: too little fresh air overall', none: 'The lungs exchange gas normally'}[m.vq]}, d: VQTXT[m.vq], three: 'V/Q colors on the 3D lungs: green matched, red shunt, blue dead space', sync: {focus: true, vq: true}});
    if (m.comp) { const C = COMP[m.comp]; steps.push({t: 'How the body reacts', lv: 'Whole body', anim: 'reflex', p: Object.assign({}, C.p, {title: 'The body fights back: ' + {hypox: 'low oxygen drives breathing and the heart', hypercap: 'rising CO₂ and the struggle to clear it', sepsis: 'the response to infection', shockobs: 'protecting blood pressure when blood cannot get through', pe: 'keeping up oxygen and output past the blocked arteries', lowbp: 'protecting blood pressure'}[m.comp]}), d: C.d, sync: {view: c.view || 'front'}}); }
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
  }
  const reg = () => window.CaseWalk && window.__sim?.APP ? (Object.assign(A, window.LUNG7?.anims({alv, cap, o2, lbl, clamp}) || {}), window.CaseWalk.register({sim: 'lungs', host: '#p-cases > h2', current: () => window.__sim?.APP?.case?.id, build, anims: A, sync, reset: () => { applied = []; caseAt = null; }, closed: () => { window.__sim?.APP?.vq?.(false); }}), true) : false;
  if (!reg()) { const t = setInterval(() => { if (reg()) clearInterval(t); }, 300); }
})();
