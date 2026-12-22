// walktx.js: step pictures made for one treatment each (brain Step by step). Loaded after walkbrain.js.
// Each picture is a real anatomical view in which the thing that moves is the thing the treatment changes.
//   t_airway   intubation (or a breathing mask): the tube passes the vocal cords, the cuff seals, CO2 and oxygen targets
//   t_swallow  the bedside swallow screen: a sip of water going down the right way, then the wrong way
//   t_glucose  glucose control: starving brain cells turn extra sugar into acid; insulin brings it into range
//   t_fever    fever control: thermostat in the hypothalamus, oxygen demand per degree, cooling (or heat made by muscle)
//   t_radiation  focused beams (srs), tumor bed with temozolomide (rt), whole brain with the hippocampi shielded (wbrt)
//   t_watch    watch and rescan: the aneurysm or tumor measured on each scan, with the plan
// All draw on the 1000 x 600 canvas of casewalk.js with its kit G (G.lt = seconds since the step opened).
(() => {
  'use strict';
  const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const reg = () => { const W = window.CaseWalk; if (!W || !W.anims) return false; Object.assign(W.anims, A); return true; };
  const A = {};
  const SKIN = '#e3b796', SKIND = '#c99878', BONE = '#e9e2d0', BRAIN = '#e8a9b6', AIR = '#101a24', MUC = '#c9737c', TONG = '#d0606e', CART = '#cfd8e0';
  // a point a fraction u (0 to 1) along a polyline, by length
  const along = (pts, u) => { let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(l); L += l; } let t = cl(u) * L; for (let i = 0; i < d.length; i++) { if (t <= d[i] || i === d.length - 1) { const k = d[i] ? t / d[i] : 0; return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)]; } t -= d[i]; } return pts[0]; };
  const trace = (c, pts, u0, u1, n = 40) => { c.beginPath(); for (let i = 0; i <= n; i++) { const q = along(pts, mix(u0, u1, i / n)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  // a number in a dark pill, readable over any picture
  const pill = (G, x, y, t, col = '#e6eef4', fs = 15) => { const c = G.ctx, k = G.fk || 1, f = fs * Math.min(k, 1.45), w = String(t).length * f * .56 + 18; c.fillStyle = 'rgba(6,12,18,.9)'; c.strokeStyle = col; c.lineWidth = 1.5; rr(c, x - w / 2, y - f * .8, w, f * 1.6, 8); c.fill(); c.stroke(); G.text(x, y + 1, t, {fs: f, col, w: 700, raw: 1}); };
  // text sizes on phones: the words in these pictures are sized here (raw), up to 1.5 times
  const tk = G => Math.min(G.fk || 1, 1.5);
  // caption lines stacked upward from y (split on |)
  const cap = (G, x, y, s, col = '#b9c8d4') => { const k = tk(G), L = String(s).split('|'); L.forEach((t, i) => G.text(x, y - (L.length - 1 - i) * 18 * k, t, {fs: 14 * k, col, w: 600, raw: 1})); };
  // a line of plain words under the picture
  const note = (G, x, y, s, col = '#b9c8d4', a = 1) => G.text(x, y, s, {fs: 14 * tk(G), col, raw: 1, a});
  // a vertical gauge with a target band; v, lo, hi in the same unit
  const gauge = (G, x, y, w, h, o) => { const c = G.ctx, f = v => y + h - cl((v - o.min) / (o.max - o.min)) * h;
    c.fillStyle = '#0b1218'; c.strokeStyle = '#3a4a58'; c.lineWidth = 2; rr(c, x, y, w, h, 6); c.fill(); c.stroke();
    if (o.bad) for (const b of o.bad) { c.fillStyle = 'rgba(255,90,90,.22)'; c.fillRect(x + 2, f(b[1]), w - 4, f(b[0]) - f(b[1])); }
    c.fillStyle = 'rgba(95,224,138,.3)'; c.fillRect(x + 2, f(o.hi), w - 4, f(o.lo) - f(o.hi)); c.strokeStyle = '#5fe08a'; c.lineWidth = 1.5; c.strokeRect(x + 2, f(o.hi), w - 4, f(o.lo) - f(o.hi));
    const ok = o.v >= o.lo && o.v <= o.hi, col = ok ? '#5fe08a' : '#ff8a5a', yy = f(o.v); c.fillStyle = col; c.beginPath(); c.moveTo(x - 10, yy - 8); c.lineTo(x + 4, yy); c.lineTo(x - 10, yy + 8); c.closePath(); c.fill(); c.fillRect(x + 2, yy - 2, w - 4, 4);
    const kk = tk(G); cap(G, x + w / 2, y - 22 - 15 * kk, o.name); G.text(x + w / 2, y - 14, o.fmt ? o.fmt(o.v) : Math.round(o.v) + (o.unit || ''), {fs: 20 * kk, col, w: 800, raw: 1});
    if (G.lab && o.band) G.text(x + w + 8, (f(o.hi) + f(o.lo)) / 2, o.band, {fs: 12.5 * kk, col: '#8fe6ae', al: 'left', raw: 1}); };
  // a plain level bar (0 to 1) with a caption
  const bar = (G, x, y, w, h, u, col, name, mark) => { const c = G.ctx; c.fillStyle = '#0b1218'; c.strokeStyle = '#3a4a58'; c.lineWidth = 2; rr(c, x, y, w, h, 6); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(x + 3, y + h * (1 - cl(u)), w - 6, h * cl(u) - 3);
    if (mark != null) { c.strokeStyle = '#8aa0b0'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x - 6, y + h * (1 - mark)); c.lineTo(x + w + 6, y + h * (1 - mark)); c.stroke(); c.setLineDash([]); } cap(G, x + w / 2, y - 14, name); };

  // ---------------------------------------------------------------- the head and neck cut down the middle, face to the right
  // o.back 0..1 tongue fallen back, o.epi 0..1 epiglottis folded over the airway, o.brainOnly, o.hot = [[name, color, strength]] parts to light
  function head(G, ox, oy, s, o = {}) {
    const c = G.ctx, back = o.back || 0, epi = o.epi || 0, B = 664; c.save(); c.translate(ox, oy); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    const face = () => { c.beginPath(); c.moveTo(104, B); c.quadraticCurveTo(96, 470, 70, 400); c.bezierCurveTo(30, 330, 28, 200, 90, 120); c.bezierCurveTo(150, 40, 300, 30, 360, 100); c.bezierCurveTo(384, 130, 398, 160, 400, 196);
      c.quadraticCurveTo(392, 206, 394, 218); c.bezierCurveTo(408, 244, 440, 262, 442, 282); c.quadraticCurveTo(442, 298, 414, 300); c.bezierCurveTo(430, 306, 428, 322, 404, 328); c.bezierCurveTo(430, 334, 424, 352, 408, 358);
      c.bezierCurveTo(404, 372, 424, 380, 420, 404); c.quadraticCurveTo(414, 430, 380, 436); c.quadraticCurveTo(340, 442, 324, 458); c.bezierCurveTo(318, 500, 330, 600, 336, B); c.closePath(); };
    // soft tissue, with the skin as a darker rim
    const g = c.createLinearGradient(40, 0, 440, 0); g.addColorStop(0, '#b98a6c'); g.addColorStop(.45, '#d9a888'); g.addColorStop(1, '#e6bb9c'); c.fillStyle = g; face(); c.fill();
    c.save(); face(); c.clip(); c.strokeStyle = 'rgba(120,70,50,.55)'; c.lineWidth = 9; face(); c.stroke(); c.strokeStyle = 'rgba(255,225,200,.35)'; c.lineWidth = 2; face(); c.stroke();
    // muscle at the back of the neck and under the tongue
    c.fillStyle = 'rgba(170,70,70,.45)'; c.beginPath(); c.moveTo(92, 330); c.quadraticCurveTo(120, 420, 122, B); c.lineTo(150, B); c.quadraticCurveTo(150, 430, 140, 332); c.closePath(); c.fill();
    c.fillStyle = 'rgba(170,70,70,.5)'; c.beginPath(); c.moveTo(310, 418); c.quadraticCurveTo(360, 432, 396, 412); c.lineTo(388, 428); c.quadraticCurveTo(346, 440, 314, 434); c.closePath(); c.fill(); c.restore();
    // hair
    c.fillStyle = '#4e3c2e'; c.beginPath(); c.moveTo(70, 398); c.bezierCurveTo(26, 330, 22, 196, 88, 116); c.bezierCurveTo(150, 34, 302, 24, 362, 98); c.quadraticCurveTo(300, 60, 210, 64); c.bezierCurveTo(108, 74, 60, 190, 82, 330); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(20,12,8,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(64 + i * 6, 380 - i * 44); c.bezierCurveTo(40 + i * 12, 300 - i * 40, 60 + i * 26, 150 - i * 16, 130 + i * 34, 80 - i * 4); c.stroke(); }
    // skull: vault (outer table, spongy middle, inner table), then the base and the face bones
    c.fillStyle = BONE; c.beginPath(); c.ellipse(208, 190, 173, 143, -.04, 0, TAU); c.fill(); c.strokeStyle = '#b9ad94'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(190,160,120,.55)'; c.lineWidth = 4; c.setLineDash([3, 5]); c.beginPath(); c.ellipse(208, 190, 166, 136, -.04, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = BONE; c.beginPath(); c.moveTo(228, 300); c.lineTo(296, 258); c.lineTo(396, 204); c.lineTo(400, 300); c.lineTo(290, 304); c.lineTo(250, 320); c.closePath(); c.fill();   // skull base and upper jaw
    c.fillStyle = '#2a1d24'; c.beginPath(); c.ellipse(208, 190, 159, 129, -.04, 0, TAU); c.fill();
    c.fillStyle = AIR; c.beginPath(); c.ellipse(382, 204, 8, 14, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(300, 272, 20, 13, -.2, 0, TAU); c.fill();   // frontal and sphenoid sinuses
    c.fillStyle = BONE; c.strokeStyle = '#b9ad94'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(402, 398, 13, 24, .1, 0, TAU); c.fill(); c.stroke();   // chin: the jaw cut at the midline
    c.fillStyle = '#f7f3e6'; c.beginPath(); c.moveTo(404, 304); c.lineTo(412, 304); c.lineTo(408, 326); c.closePath(); c.fill(); c.beginPath(); c.moveTo(400, 376); c.lineTo(408, 376); c.lineTo(404, 352); c.closePath(); c.fill();   // front teeth
    for (let i = 0; i < 9; i++) { const y = 318 + i * 39, x = 204 - i * 1.2; c.fillStyle = BONE; c.strokeStyle = '#b9ad94'; c.lineWidth = 1.2; rr(c, x, y, 36, 30, 6); c.fill(); c.stroke(); c.fillStyle = '#9db8c8'; c.fillRect(x + 2, y + 30, 32, 9); c.fillStyle = BONE; rr(c, x - 62, y + 8, 30, 12, 5); c.fill(); }   // vertebrae, discs, spinous processes
    // brain: cerebrum with folds, cerebellum, brainstem running into the cord
    const hot = o.hot || [];
    const bg = c.createRadialGradient(190, 130, 20, 208, 178, 170); bg.addColorStop(0, '#f2bcc6'); bg.addColorStop(1, '#d98f9f'); c.fillStyle = bg; c.beginPath(); c.ellipse(208, 176, 150, 112, -.04, 0, TAU); c.fill(); c.strokeStyle = '#a85a70'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(140,50,75,.55)'; c.lineWidth = 2.2; for (let i = 0; i < 13; i++) { const a = -3.3 + i * .29, x = 208 + Math.cos(a) * 122, y = 176 + Math.sin(a) * 88; c.beginPath(); c.arc(x, y, 20, a + .7, a + 2.5); c.stroke(); c.beginPath(); c.arc(208 + Math.cos(a + .15) * 84, 176 + Math.sin(a + .15) * 58, 17, a + 3.5, a + 5.3); c.stroke(); }
    c.strokeStyle = '#f6dce2'; c.lineWidth = 10; c.beginPath(); c.moveTo(146, 200); c.bezierCurveTo(160, 150, 260, 146, 282, 196); c.stroke();   // corpus callosum
    c.fillStyle = '#2a1d24'; c.beginPath(); c.moveTo(160, 200); c.quadraticCurveTo(210, 168, 268, 198); c.quadraticCurveTo(210, 186, 160, 200); c.fill();   // lateral ventricle
    c.fillStyle = '#d58a9c'; c.strokeStyle = '#a85a70'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(220, 216, 34, 19, 0, 0, TAU); c.fill(); c.stroke();   // thalamus
    c.fillStyle = '#c9788c'; c.beginPath(); c.ellipse(248, 238, 14, 10, .3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#e0889a'; c.beginPath(); c.arc(266, 256, 6, 0, TAU); c.fill();   // hypothalamus, pituitary
    c.fillStyle = '#dc97a6'; c.beginPath(); c.ellipse(124, 284, 62, 40, .15, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(140,50,75,.5)'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(124, 284, 56 - i * 8, 36 - i * 5, .15, 2.2, 4.4); c.stroke(); }
    c.fillStyle = '#e4a6b4'; c.strokeStyle = '#a85a70'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(196, 244); c.quadraticCurveTo(226, 248, 230, 274); c.quadraticCurveTo(248, 300, 222, 322); c.quadraticCurveTo(206, 340, 200, 372); c.lineTo(188, B); c.lineTo(170, B); c.lineTo(180, 372); c.quadraticCurveTo(178, 330, 186, 300); c.quadraticCurveTo(184, 262, 196, 244); c.fill(); c.stroke();
    const SPOT = {medulla: [200, 344, 20], pons: [214, 298, 24], midbrain: [208, 260, 18], hypothalamus: [248, 238, 18], cortex: [300, 110, 34], thalamus: [220, 216, 28], callosum: [214, 164, 26], occipital: [84, 196, 34], frontal: [326, 140, 36], motor: [214, 80, 30], cerebellum: [124, 284, 38], pineal: [178, 236, 11], mamm: [238, 252, 11], pituitary: [266, 256, 11], sinus: [382, 204, 15], throat: [258, 384, 22], csf: [158, 338, 18], vent: [214, 192, 22]};
    if (hot.some(h => h[0] === 'meninges')) { const pu = .5 + .5 * Math.sin(G.t * 4); c.save(); c.shadowColor = '#ffb040'; c.shadowBlur = 14; c.strokeStyle = G.rgba('#ffb040', .75 + .25 * pu); c.lineWidth = 7; c.beginPath(); c.ellipse(208, 176, 154, 116, -.04, 0, TAU); c.stroke(); c.restore(); }
    for (const h of hot) { const q = SPOT[h[0]]; if (!q) continue; const pu = .5 + .5 * Math.sin(G.t * 4), st = h[2] == null ? 1 : h[2]; c.fillStyle = G.rgba(h[1] || '#ffe066', st * (.35 + .25 * pu)); c.beginPath(); c.arc(q[0], q[1], q[2] * (1 + .12 * pu), 0, TAU); c.fill(); c.strokeStyle = G.rgba(h[1] || '#ffe066', st * .9); c.lineWidth = 2; c.stroke(); }
    if (!o.brainOnly) {
      // air spaces: nose, mouth, throat, voice box, windpipe
      c.fillStyle = AIR; c.beginPath(); c.moveTo(398, 242); c.quadraticCurveTo(330, 234, 296, 264); c.lineTo(262, 300); c.lineTo(394, 296); c.closePath(); c.fill();   // nasal cavity
      c.strokeStyle = MUC; c.lineWidth = 5; for (const y of [258, 276]) { c.beginPath(); c.moveTo(380, y); c.quadraticCurveTo(340, y - 8, 306, y + 6); c.stroke(); }   // turbinates
      c.fillStyle = AIR; c.beginPath(); c.moveTo(402, 330); c.lineTo(394, 306); c.lineTo(290, 306); c.quadraticCurveTo(262, 300, 240, 304); c.lineTo(238, 440); c.lineTo(272, 472); c.lineTo(286, B); c.lineTo(320, B); c.lineTo(306, 470); c.lineTo(300, 430); c.lineTo(392, 420); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(210,120,130,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(240, 306); c.lineTo(238, 440); c.lineTo(272, 472); c.stroke();   // lining of the back of the throat
      c.fillStyle = BONE; c.beginPath(); c.moveTo(398, 298); c.lineTo(296, 298); c.lineTo(296, 308); c.lineTo(398, 310); c.closePath(); c.fill();   // hard palate
      c.strokeStyle = MUC; c.lineWidth = 9; c.beginPath(); c.moveTo(296, 303); c.quadraticCurveTo(272, 306, 266, 334); c.stroke();   // soft palate and uvula
      // tongue: falls back against the throat when the patient is deeply drowsy
      const tb = 272 - 30 * back, tg = c.createLinearGradient(0, 316, 0, 414); tg.addColorStop(0, '#e07a86'); tg.addColorStop(1, '#b84a5a'); c.fillStyle = tg; c.strokeStyle = '#8a2a3a'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(396, 350); c.quadraticCurveTo(386, 320, 334, 318); c.quadraticCurveTo(tb + 12, 316, tb, 352); c.quadraticCurveTo(tb - 6, 392, 300, 414); c.lineTo(380, 414); c.quadraticCurveTo(402, 392, 396, 350); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(120,30,50,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(376 - i * 8, 404); c.quadraticCurveTo(340 - i * 6, 372, tb + 18 + i * 5, 340 + i * 6); c.stroke(); }
      c.fillStyle = BONE; rr(c, 298, 422, 26, 9, 4); c.fill();   // hyoid
      // esophagus (collapsed, behind) and windpipe (held open by rings, in front)
      c.strokeStyle = '#b85a6a'; c.lineWidth = 10; c.beginPath(); c.moveTo(246, 440); c.bezierCurveTo(250, 500, 256, 580, 262, B); c.stroke(); c.strokeStyle = '#5a1826'; c.lineWidth = 2; c.beginPath(); c.moveTo(246, 440); c.bezierCurveTo(250, 500, 256, 580, 262, B); c.stroke();
      c.strokeStyle = CART; c.lineWidth = 6; for (let i = 0; i < 10; i++) { const y = 484 + i * 18, x = 309 + i * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + 3); c.stroke(); }
      c.fillStyle = CART; c.strokeStyle = '#8a98a6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(304, 436); c.lineTo(320, 448); c.lineTo(318, 476); c.lineTo(305, 471); c.closePath(); c.fill(); c.stroke();   // thyroid cartilage
      c.strokeStyle = '#f4e6c8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(303, 462); c.lineTo(276, 464); c.stroke();   // vocal cord
      // epiglottis: a leaf that folds down over the airway during a swallow
      const ea = mix(-2.0, -3.35, epi); c.strokeStyle = '#e8c9a0'; c.lineWidth = 7; c.beginPath(); c.moveTo(298, 436); c.lineTo(298 + Math.cos(ea) * 40, 436 + Math.sin(ea) * 40); c.stroke();
      c.fillStyle = '#c96a72'; c.beginPath(); c.ellipse(416, 316, 7, 9, .2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(414, 344, 7, 9, -.2, 0, TAU); c.fill();   // lips
    }
    c.restore();
    const f = (x, y) => [ox + x * s, oy + y * s]; f.spot = n => n === 'meninges' ? f(330, 96) : SPOT[n] ? f(SPOT[n][0], SPOT[n][1]) : null; return f;
  }
  // a smooth curve through the given points, as a dense polyline
  const spl = pts => { const out = [], P = i => pts[cl(i, 0, pts.length - 1)]; for (let i = 0; i < pts.length - 1; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2); for (let j = 0; j < 10; j++) { const t = j / 10, t2 = t * t, t3 = t2 * t; out.push([.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3), .5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)]); } } out.push(pts[pts.length - 1]); return out; };

  // ---------------------------------------------------------------- airway
  A.t_airway = (G, p) => {
    const c = G.ctx, niv = p.o2 === 'niv' || p.mode === 'niv', weak = p.why === 'muscle', T = G.lt % 16, k = (a, b) => ez((T - a) / (b - a)), fk = G.fk || 1, nar = fk > 1.3; G.bg('#16222c', '#070b10');
    const s = .8, ox = nar ? 0 : 24, oy = 50, tubeU = niv ? 0 : k(3.4, 6.4), blade = niv ? 0 : k(2.2, 3.2) * (1 - k(7, 7.8)), sealed = niv ? k(3, 4.5) : k(6.6, 7.6);
    const at = head(G, ox, oy, s, {back: (1 - .9 * Math.max(blade, sealed)), hot: weak ? [] : [['medulla', '#ffb040', 1 - .6 * sealed]]});
    const L = pts => spl(pts.map(q => at(q[0], q[1])));
    // secretions pooling in the throat and running into the windpipe until the cuff seals it
    const drip = L([[262, 380], [258, 420], [280, 446], [292, 470], [300, 540], [306, 650]]);
    for (let i = 0; i < 7; i++) { const u = ((G.t * .22 + i / 7) % 1), q = along(drip, Math.min(u, niv ? 1 : mix(1, .34, sealed))); G.dot(q[0], q[1], 4, u > .45 && sealed < .5 ? '#ff7a6a' : '#8fd8c8', 4, .9); }
    const tp = L([[540, 312], [470, 322], [404, 329], [334, 313], [274, 322], [254, 378], [272, 434], [290, 464], [298, 520], [304, 580]]);
    if (!niv) {
      // laryngoscope: the blade lifts the tongue forward so the cords can be seen
      if (blade > .02) { const bp = L([[500, 236], [462, 296], [404, 324], [336, 326], [296, 366], [290, 408]]); c.save(); c.globalAlpha = blade; c.strokeStyle = '#aab6c2'; c.lineWidth = 9; c.lineCap = 'round'; trace(c, bp, .3, 1); c.stroke(); c.strokeStyle = '#6c7884'; c.lineWidth = 17; trace(c, bp, 0, .3); c.stroke(); const tip = bp[bp.length - 1]; G.glow(tip[0], tip[1], 34, '#fff6c8', .5 * blade); c.restore(); }
      // the tube: through the mouth, past the cords, tip in the windpipe; then the cuff
      if (tubeU > .01) { c.lineCap = 'round'; c.strokeStyle = '#dfeefa'; c.lineWidth = 9; trace(c, tp, 0, tubeU); c.stroke(); c.strokeStyle = '#8fc4ee'; c.lineWidth = 4; trace(c, tp, 0, tubeU); c.stroke();
        if (sealed > .02) { const q = along(tp, .9); c.fillStyle = 'rgba(160,215,255,.75)'; c.strokeStyle = '#dff1ff'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(q[0], q[1], 13 * sealed + 3, 11, .1, 0, TAU); c.fill(); c.stroke(); }
        if (sealed > .6) { const br = Math.sin(G.t * TAU / 3.6); for (let i = 0; i < 6; i++) { const u = ((G.t * .28 * (br > 0 ? 1 : -1) + i / 6) % 1 + 1) % 1, q = along(tp, u); G.dot(q[0], q[1], 3, br > 0 ? '#bfe8ff' : '#9ab0c0', 5, .9); } } }
    } else {
      // a tight mask: pressure holds the throat open and takes over part of the work of breathing
      const m = [[452, 236], [470, 290], [458, 372], [420, 404], [398, 330]].map(q => at(q[0], q[1])); c.save(); c.globalAlpha = sealed; c.fillStyle = 'rgba(190,230,255,.35)'; c.strokeStyle = '#bfe6ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(m[0][0], m[0][1]); c.quadraticCurveTo(m[1][0] + 30, m[1][1], m[2][0], m[2][1]); c.lineTo(m[3][0], m[3][1]); c.quadraticCurveTo(m[4][0] - 6, m[4][1], m[0][0] - 30, m[0][1] + 6); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(m[1][0] + 14, m[1][1]); c.quadraticCurveTo(m[1][0] + 90, m[1][1] - 30, m[1][0] + 150, m[1][1] + 60); c.stroke(); c.restore();
      const ap = L([[470, 300], [404, 329], [332, 312], [262, 330], [254, 400], [282, 444], [292, 470], [300, 540], [306, 650]]); const br = Math.sin(G.t * TAU / 3); for (let i = 0; i < 9; i++) { const u = ((G.t * .3 * (br > 0 ? 1 : -1) + i / 9) % 1 + 1) % 1, q = along(ap, u); G.dot(q[0], q[1], 3.2, '#bfe8ff', 5, .85 * sealed); }
    }
    // numbers that the tube (or mask) is there to protect
    const gx = nar ? 600 : 690, g2 = gx + (nar ? 180 : 160), mid = (gx + g2 + 44) / 2, done = niv ? sealed : k(7.4, 10.5), spo = mix(p.s0 || 88, p.spo2 || 99, done), co2 = mix(p.c0 || 54, niv ? 46 : 40, done);
    gauge(G, gx, 150, 44, 300, {name: 'SpO₂', v: spo, min: 80, max: 100, lo: 94, hi: 100, unit: '%', band: nar ? '94+' : 'over 94%'});
    gauge(G, g2, 150, 44, 300, {name: 'PaCO₂', v: co2, min: 20, max: 60, lo: 35, hi: 45, unit: nar ? '' : ' mmHg', band: '35 to 45', bad: [[20, 30]]});
    if (G.lab) {
      const q = at(200, 344), ty = nar ? 64 : 96, tx = nar ? 330 : 470; if (weak) { const z = at(250, 420); G.label(z[0], z[1], nar ? 'Weak throat muscles' : 'Weak throat and breathing muscles', nar ? 200 : 170, 574, {}); } else G.label(q[0], q[1], nar ? 'Medulla: breathing, cough' : 'Medulla: breathing, cough, gag', nar ? 230 : 150, 574, {});
      if (!niv) { if (T < 2.6) { const z = at(252, 360); G.label(z[0], z[1], nar ? 'Tongue blocks the throat' : 'Tongue falls back; saliva runs into the windpipe', tx, ty, {}); } else if (sealed > .5) { const z = along(tp, .9); G.label(z[0] + 8, z[1], nar ? 'Cuff seals the windpipe' : 'Cuff seals the windpipe below the vocal cords', tx, ty, {}); } else { const z = at(290, 462); G.label(z[0], z[1], nar ? 'Tube passes the vocal cords' : 'Tube passes between the vocal cords', tx, ty, {}); } }
      else { const z = at(440, 320); G.label(z[0], z[1], nar ? 'Pressure holds the throat open' : 'Pressure splints the throat open and rests the breathing muscles', nar ? 330 : 500, ty, {}); }
      const S = (p.signs || []).filter(x => String(x).length < (nar ? 32 : 60)).slice(0, nar ? 2 : 4);
      if (S.length) S.forEach((t, i) => note(G, mid, (nar ? 500 : 484) + i * (nar ? 34 : 23), t, i === S.length - 1 ? '#ffd08a' : '#c8d6e0'));
      else if (nar) note(G, mid, 510, niv ? 'Not if secretions pool' : 'Normal CO₂, keep the BP up', '#ffd08a');
      else { note(G, mid, 492, niv ? 'Started early, before the CO₂ climbs' : 'Normal CO₂: no routine hyperventilation'); note(G, mid, 516, niv ? 'Not if secretions cannot be cleared' : 'Keep the blood pressure up while the tube goes in', '#ffd08a'); }
      G.title(p.tt || (niv ? 'A breathing mask rests tiring muscles and buys time' : weak ? 'Breathing muscles are tiring: the tube goes in before they give out' : 'A brain that cannot stay awake cannot guard the airway: the tube does it instead'));
    }
  };

  // ---------------------------------------------------------------- swallow screen
  A.t_swallow = (G, p) => {
    const c = G.ctx, T = G.lt % 15, bad = T > 7.2, t = bad ? T - 7.2 : T, k = (a, b) => ez((t - a) / (b - a)), fk = G.fk || 1, nar = fk > 1.3; G.bg('#16222c', '#070b10');
    const s = .8, ox = nar ? 0 : 24, oy = 50, go = k(1.2, 5.2), sw = bad ? .15 * k(2.4, 3.2) : k(2.4, 3.2) * (1 - k(4.6, 5.4));
    const at = head(G, ox, oy, s, {epi: sw, hot: [['medulla', bad ? '#ff7a6a' : '#5fe08a']]});
    const L = pts => spl(pts.map(q => at(q[0], q[1])));
    // the cup at the lips, then the sip: over the tongue, down the throat, and into the food pipe (or the windpipe)
    const cup = at(470, 318); c.save(); c.translate(cup[0], cup[1]); c.rotate(-.5 - .5 * k(.2, 1.2) * (1 - k(2, 3))); c.fillStyle = 'rgba(210,235,250,.35)'; c.strokeStyle = '#cfe6f8'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, -22); c.lineTo(34, -26); c.lineTo(30, 24); c.lineTo(-2, 22); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(90,170,255,.7)'; c.fillRect(0, -4, 30, 24); c.restore();
    const safe = L([[404, 329], [336, 312], [272, 320], [250, 372], [246, 440], [250, 500], [256, 580], [262, 656]]), wrong = L([[404, 329], [336, 312], [272, 320], [252, 372], [276, 438], [292, 468], [300, 540], [306, 650]]);
    for (let i = 0; i < 9; i++) { const u = go - i * .035; if (u <= 0 || u >= 1) continue; const astray = bad && i % 3 === 0, q = along(astray ? wrong : safe, u), deep = u > .58; G.dot(q[0], q[1], 6.5 - i * .25, astray && deep ? '#ff6a5a' : '#5aaaff', 6, .95); }
    if (bad && go > .7) { const q = at(300, 560); G.glow(q[0], q[1], 46, '#ff5a5a', .35 + .25 * G.pulse(2)); }
    // the three steps of the screen, and the result
    const px = nar ? 470 : 500, pw = 1000 - px - 14, rh = nar ? 70 : 60, row = (i, txt, on, col) => { const y = 150 + i * (rh + 14), a = .35 + .65 * on; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,20,28,.9)'; c.strokeStyle = col || '#3a5566'; c.lineWidth = 1.5; rr(c, px, y, pw, rh, 8); c.fill(); c.stroke(); c.restore(); G.text(px + 14, y + rh / 2, txt, {fs: 14.5 * tk(G), al: 'left', a, col: '#e6eef4', raw: 1}); };
    row(0, nar ? '1. Awake, upright, can cough' : '1. Awake, sitting up, can cough on command', 1);
    row(1, nar ? '2. Sips of water, then a glass' : '2. Sips of water, then a full glass', ez((t - .8) / 1));
    row(2, nar ? '3. Cough? Wet voice? Drooling?' : '3. Watch: cough, wet voice, drooling, falling SpO₂', ez((t - 3) / 1));
    const res = ez((t - 5.2) / .8); row(3, bad ? (nar ? 'Fails: nothing by mouth' : 'Fails: nothing by mouth, call speech therapy') : (nar ? 'Passes: normal diet' : 'Passes: start a normal diet'), res, bad ? '#ff7a6a' : '#5fe08a');
    if (G.lab) {
      const m = at(200, 344), ly = nar ? 548 : 520; G.label(m[0], m[1], nar ? 'Swallowing center' : 'Swallowing center (medulla)', nar ? 200 : 150, 574, {});
      if (bad && go > .55) { const z = at(300, 540); G.label(z[0], z[1], nar ? 'Water in the windpipe' : 'Water in the windpipe: aspiration', 730, ly, {}); } else if (!bad && sw > .3) { const z = at(270, 440); G.label(z[0], z[1], nar ? 'Epiglottis covers the airway' : 'Epiglottis folds down over the airway', 730, ly, {}); }
      pill(G, px + pw / 2, 110, bad ? 'A weak swallow' : 'A safe swallow', bad ? '#ff8a7a' : '#5fe08a', 16);
      G.title(p.tt || 'Nothing by mouth until the swallow is checked: about half of stroke patients cannot swallow safely at first');
    }
  };

  // ---------------------------------------------------------------- glucose
  A.t_glucose = (G, p) => {
    const c = G.ctx, T = G.lt % 16, k = (a, b) => ez((T - a) / (b - a)), fk = G.fk || 1, nar = fk > 1.3, sr = (p.series && p.series[0]) || {}, g0 = p.a || sr.a || 250, g1 = p.b || sr.b || 160, fall = k(5, 11), glu = mix(g0, g1, fall), hi = cl((glu - 150) / 100); G.bg('#1a1418', '#07070b');
    const W = nar ? 600 : 640;
    // a capillary across the top: red cells, and sugar in the plasma
    const vy = 150, vr = 46; const vg = c.createLinearGradient(0, vy - vr, 0, vy + vr); vg.addColorStop(0, '#5a1a22'); vg.addColorStop(.5, '#8a2832'); vg.addColorStop(1, '#5a1a22'); c.fillStyle = vg; c.fillRect(0, vy - vr, W, vr * 2); c.strokeStyle = '#e8a0a8'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, vy - vr); c.lineTo(W, vy - vr); c.moveTo(0, vy + vr); c.lineTo(W, vy + vr); c.stroke();
    for (let i = 0; i < 7; i++) { const x = ((G.t * 30 + i * 97) % (W + 60)) - 30; G.rbc(x, vy + Math.sin(i * 2.1) * 20, 13, i + G.t * .5, '#c8242c', .9); }
    const hex = (x, y, r, a) => { c.save(); c.globalAlpha = a; c.fillStyle = '#ffd34a'; c.strokeStyle = '#8a6a10'; c.lineWidth = 1; c.beginPath(); for (let j = 0; j < 6; j++) { const an = j * TAU / 6; j ? c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : c.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); };
    const nG = Math.round(mix(9, 26, hi)); for (let i = 0; i < nG; i++) { const x = ((G.t * 22 + i * 53.7) % (W + 20)) - 10, y = vy + Math.sin(i * 1.7 + G.t * .6) * 32; hex(x, y, 5.5, .95); }
    // the neuron at the edge of the stroke: short of oxygen, so its mitochondria idle and sugar is burned to lactic acid
    const cx = nar ? 290 : 320, cy = 400, sw = 1 + .1 * hi;     c.strokeStyle = '#b79ad0'; c.lineWidth = 12; c.lineCap = 'round'; for (const [dx, dy] of [[-170, -60], [-150, 90], [170, -70], [190, 80], [10, 150]]) { c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + dx * .5, cy + dy * .2, cx + dx, cy + dy); c.stroke(); }
    const cg = c.createRadialGradient(cx - 20, cy - 20, 10, cx, cy, 120 * sw); cg.addColorStop(0, '#d8c2ea'); cg.addColorStop(1, '#9a7cc0'); c.fillStyle = cg; c.beginPath(); c.ellipse(cx, cy, 118 * sw, 92 * sw, 0, 0, TAU); c.fill(); c.strokeStyle = '#6a4c90'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#6a4c90'; c.beginPath(); c.ellipse(cx - 30, cy - 6, 34, 28, 0, 0, TAU); c.fill(); c.fillStyle = '#4a3070'; c.beginPath(); c.arc(cx - 34, cy - 8, 9, 0, TAU); c.fill();
    for (const [mx, my, ma] of [[56, -30, .4], [62, 30, -.3], [-10, 54, .1]]) { c.save(); c.translate(cx + mx, cy + my); c.rotate(ma); c.fillStyle = '#7a8a9a'; c.strokeStyle = '#4a5866'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 26, 12, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); for (let j = -2; j <= 2; j++) { c.moveTo(j * 8, -9); c.lineTo(j * 8 + 4, 9); } c.stroke(); c.restore(); }
    // sugar entering, and acid leaving it
    const rate = mix(.5, 1.6, hi); for (let i = 0; i < Math.round(mix(3, 9, hi)); i++) { const u = ((G.t * .16 * rate + i * .137) % 1), x = mix(cx - 120 + i * 30, cx - 40 + i * 12, u), y = mix(vy + vr, cy - 40, u); hex(x, y, 5.5, 1 - u * .3); }
    const nA = Math.round(mix(5, 30, hi)); for (let i = 0; i < nA; i++) { const an = i * 2.4, r = 40 + ((i * 37 + G.t * 14) % 120), x = cx + Math.cos(an) * r * 1.2, y = cy + Math.sin(an) * r * .95; G.dot(x, y, 3.6, '#ff6a5a', 5, .85); }
    // insulin, when it starts
    if (T > 4.4) { const a = k(4.4, 5.2); c.save(); c.globalAlpha = a; c.fillStyle = '#dfeefa'; rr(c, 20, 30, 64, 44, 8); c.fill(); c.fillStyle = '#5aaaff'; c.fillRect(26, 48, 52, 20); c.strokeStyle = '#bfe6ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(52, 74); c.lineTo(52, vy - vr); c.stroke(); c.restore(); for (let i = 0; i < 3; i++) { const u = (G.t * .8 + i / 3) % 1; G.dot(52, mix(76, vy - vr, u), 3, '#8fd0ff', 4, a); } if (G.lab) G.text(96, 52, 'Insulin', {fs: 15 * tk(G), al: 'left', col: '#bfe6ff', w: 700, a, raw: 1}); }
    // the numbers
    const gx = W + (nar ? 50 : 60), ax = gx + (nar ? 200 : 200), mid = (gx + ax + 40) / 2; gauge(G, gx, 150, 48, 320, {name: 'Blood glucose', v: glu, min: 40, max: 300, lo: 140, hi: 180, unit: nar ? '' : ' mg/dL', band: nar ? '140 to 180' : 'target 140 to 180', bad: [[40, 60]]});
    bar(G, ax, 150, 40, 320, mix(.15, .9, hi), G.mix('#5fe08a', '#ff5a5a', mix(.15, .9, hi)), 'Acid in|the tissue');
    if (G.lab) {
      G.label(cx + 62, cy + 30, nar ? 'Mitochondria idle: no oxygen' : 'Mitochondria idle without oxygen', nar ? 300 : 470, 566, {});
      G.label(cx + 110, cy - 64, nar ? 'Sugar burned to lactic acid' : 'Sugar is burned to lactic acid instead', nar ? 320 : 470, 250, {});
      if (nar) note(G, mid, 516, 'Never under 60 mg/dL', '#ffd08a');
      else { note(G, mid, 500, 'Under 60 mg/dL starves the brain too', '#ffd08a'); note(G, mid, 524, 'Check hourly on an insulin drip'); }
      G.title(p.tt || 'High sugar feeds acid production in brain that is short of oxygen: treat above 180, aim for 140 to 180');
    }
  };

  // ---------------------------------------------------------------- fever (or heat made by rigid muscle)
  A.t_fever = (G, p) => {
    const c = G.ctx, T = G.lt % 16, k = (a, b) => ez((T - a) / (b - a)), fk = G.fk || 1, nar = fk > 1.3, mus = p.mode === 'muscle', sr = (p.series && p.series[0]) || {}, t0 = p.a || sr.a || (mus ? 40.6 : 38.6), t1 = p.b || sr.b || (mus ? 38.2 : 37.1), cool = k(5, 11.5), temp = mix(t0, t1, cool), hot = cl((temp - 37) / (t0 - 37)); G.bg('#1c1614', '#08070a');
    const at = head(G, nar ? -30 : 0, 70, .78, { hot: [['hypothalamus', mus ? '#8fd0ff' : G.mix('#5fe08a', '#ff7a3a', hot)]]});
    G.glow(...at(208, 178), 150, '#ff7a3a', .28 * hot);
    // heat made by muscle that will not relax (serotonin syndrome, neuroleptic malignant syndrome, malignant hyperthermia)
    const mx = nar ? 470 : 490, my = 400;
    if (mus) { for (let i = 0; i < 5; i++) { const y = my + i * 22, sh = Math.sin(G.t * 26 + i) * 2.5 * hot; c.strokeStyle = G.mix('#b85a5a', '#ff7a3a', hot); c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx - 110 + sh, y); c.lineTo(mx + 110 + sh, y); c.stroke(); c.strokeStyle = 'rgba(80,20,20,.5)'; c.lineWidth = 2; for (let j = -5; j <= 5; j++) { c.beginPath(); c.moveTo(mx + j * 20 + sh, y - 7); c.lineTo(mx + j * 20 + sh, y + 7); c.stroke(); } }
      for (let i = 0; i < 8; i++) { const u = (G.t * .5 + i / 8) % 1; G.dot(mx - 100 + i * 28, my - 16 - u * 60, 4 * (1 - u) + 1, '#ff9a4a', 6, hot * (1 - u)); } }
    // cooling: pads with cold water running through them
    const by = mus ? 250 : 420, bx = mx - 124;
    if (T > 4.4) { const a = k(4.4, 5.4); c.save(); c.globalAlpha = a; for (let i = 0; i < 2; i++) { c.fillStyle = 'rgba(90,170,255,.28)'; c.strokeStyle = '#8fd0ff'; c.lineWidth = 2; rr(c, bx + i * 130, by, 118, 46, 10); c.fill(); c.stroke(); for (let j = 0; j < 4; j++) { const u = (G.t * .5 + j / 4 + i * .2) % 1; G.dot(bx + i * 130 + 12 + u * 94, by + 23 + Math.sin(u * 9) * 8, 3, '#dff1ff', 4, a); } } c.restore();
      if (G.lab) { note(G, mx, by + 68, nar ? (mus ? 'Cool from outside' : 'Cooling pads') : mus ? 'Cooling pads and cold IV fluid' : 'Cooling pads if it does not settle', '#bfe6ff', a); if (mus && !nar) note(G, mx, by + 90, 'Stop the shivering', '#bfe6ff', a); } }
    // acetaminophen: resets the thermostat (fever only)
    if (!mus && T > 3.2) { const a = k(3.2, 4) * (1 - k(6.4, 7.4)), q = at(248, 238), u = k(3.4, 5.4), x = mix(mx, q[0] + 14, u), y = mix(300, q[1], u); c.save(); c.globalAlpha = a; c.fillStyle = '#f4f7fa'; c.strokeStyle = '#aab6c2'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 15, 8, -.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 4, y - 7); c.lineTo(x + 4, y + 7); c.stroke(); c.restore(); if (G.lab) note(G, mx + 10, 270, nar ? 'Acetaminophen' : 'Acetaminophen resets the thermostat', '#e6eef4', a); }
    // thermometer and the oxygen the brain needs
    const gx = nar ? 660 : 690, dx = gx + 170, mid = (gx + dx + 44) / 2, dem = mix(1, mus ? 1.45 : 1.18, hot); gauge(G, gx, 150, 44, 320, {name: 'Temperature', v: temp, min: 36, max: mus ? 42 : 40, lo: 36.5, hi: 37.5, fmt: v => v.toFixed(1) + ' °C', band: 'normal'});
    bar(G, dx, 150, 44, 320, (dem - .9) / .6, G.mix('#5fe08a', '#ff7a3a', hot), 'Oxygen the|brain needs', .1 / .6);
    if (G.lab) {
      const h = at(248, 238); G.label(h[0], h[1], mus ? (nar ? 'Thermostat is not the problem' : 'Thermostat is not the problem here') : (nar ? 'Thermostat set too high' : 'Hypothalamus: thermostat set too high'), nar ? 300 : 440, nar ? 62 : 70, {});
      if (mus) G.label(mx, my + 88, nar ? 'Rigid muscle makes heat' : 'Rigid muscle makes the heat', mx, 560, {});
      if (nar) note(G, mid, 516, mus ? 'Acetaminophen will not help' : 'About 7% more oxygen per °C', '#ffd08a');
      else { note(G, mid, 500, mus ? 'Acetaminophen does not work here' : 'Each °C adds about 7% to oxygen use', '#ffd08a'); note(G, mid, 524, mus ? 'Over 41 °C: paralyze, intubate, cool' : 'Find the cause: lungs, urine, lines, clot'); }
      G.title(p.tt || (mus ? 'The heat comes from muscle, not from the thermostat: cool from outside and relax the muscle' : 'Fever makes injured brain use more oxygen than it can get: treat it and find the cause'));
    }
  };

  // ---------------------------------------------------------------- the head cut across, as on a scan (front at the top)
  function axial(G, cx, cy, s) {
    const c = G.ctx; c.save(); c.translate(cx, cy); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#d9a888'; c.beginPath(); c.ellipse(0, 0, 196, 232, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,70,50,.6)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = BONE; c.beginPath(); c.ellipse(0, 0, 186, 222, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(190,160,120,.55)'; c.lineWidth = 4; c.setLineDash([3, 5]); c.beginPath(); c.ellipse(0, 0, 179, 215, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#1c1418'; c.beginPath(); c.ellipse(0, 0, 172, 208, 0, 0, TAU); c.fill();
    const bg = c.createRadialGradient(0, -20, 30, 0, 0, 210); bg.addColorStop(0, '#f0c0c8'); bg.addColorStop(1, '#d48c9c'); c.fillStyle = bg; c.strokeStyle = '#a85a70'; c.lineWidth = 2;
    c.beginPath(); for (let i = 0; i <= 144; i++) { const a = i / 144 * TAU, w = 1 + .026 * Math.sin(a * 22) + .014 * Math.sin(a * 9 + 1), x = Math.sin(a) * 164 * w, y = -Math.cos(a) * 200 * w; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(250,232,226,.7)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 80, 4, 56, 134, sx * .08, 0, TAU); c.fill(); }   // white matter
    c.strokeStyle = 'rgba(140,50,75,.5)'; c.lineWidth = 2; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + .11, x = Math.sin(a) * 158, y = -Math.cos(a) * 192; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x * .88 + Math.cos(i * 3) * 9, y * .88 + Math.sin(i * 5) * 9, x * .76, y * .78); c.stroke(); }
    c.strokeStyle = '#7a3a50'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -200); c.lineTo(0, -104); c.moveTo(0, 132); c.lineTo(0, 202); c.stroke();   // falx
    c.fillStyle = '#c98496'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 34, -58, 12, 24, sx * .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sx * 64, -14, 17, 42, sx * -.25, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sx * 26, 30, 20, 28, sx * .2, 0, TAU); c.fill(); }   // caudate, putamen, thalamus
    c.fillStyle = '#20161c'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 4, -42); c.quadraticCurveTo(sx * 28, -98, sx * 40, -104); c.quadraticCurveTo(sx * 22, -52, sx * 7, -16); c.closePath(); c.fill(); c.beginPath(); c.moveTo(sx * 10, 62); c.quadraticCurveTo(sx * 46, 80, sx * 60, 132); c.quadraticCurveTo(sx * 30, 100, sx * 8, 74); c.closePath(); c.fill(); }   // ventricles
    c.beginPath(); c.ellipse(0, 12, 4, 20, 0, 0, TAU); c.fill();
    c.restore(); return (x, y) => [cx + x * s, cy + y * s];
  }
  // words broken into lines that fit a width (sizes are estimated: the kit has no measure call)
  const lines = (t, maxW, fs) => { const out = []; let cur = ''; for (const w of String(t).split(' ')) { if ((cur + ' ' + w).trim().length * fs * .54 > maxW && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) out.push(cur); return out; };
  // a list of points in boxes, each appearing in turn
  const rows = (G, x, y, w, items, tOn, o = {}) => { const c = G.ctx, k = tk(G), fs = (o.fs || 14.5) * k; let yy = y; items.forEach((it, i) => { const L = lines(it, w - 26, fs).slice(0, 3), h = 22 + L.length * fs * 1.25, a = .3 + .7 * ez(tOn(i)); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(10,20,28,.9)'; c.strokeStyle = o.col && i === items.length - 1 ? o.col : '#3a5566'; c.lineWidth = 1.5; rr(c, x, yy, w, h, 8); c.fill(); c.stroke(); c.restore(); L.forEach((t, j) => G.text(x + 13, yy + 11 + fs * .62 + j * fs * 1.25, t, {fs, al: 'left', a, col: '#e6eef4', raw: 1})); yy += h + 10; }); return yy; };

  // ---------------------------------------------------------------- radiation: focused (srs), to the tumor bed with temozolomide (rt), whole brain (wbrt)
  A.t_radiation = (G, p) => {
    const c = G.ctx, mode = p.mode || 'srs', T = G.lt % 16, k = (a, b) => ez((T - a) / (b - a)), fk = G.fk || 1, nar = fk > 1.3; G.bg('#161a26', '#07080d');
    const cx = nar ? 250 : 300, cy = 322, s = nar ? .98 : 1.04, at = axial(G, cx, cy, s), tu = at(92, -62), on = k(1, 2.2), dose = k(2.2, 9), late = k(9.5, 14);
    const blob = (q, r, a = 1) => { c.save(); c.globalAlpha = a; const g = c.createRadialGradient(q[0] - r * .3, q[1] - r * .3, 1, q[0], q[1], r); g.addColorStop(0, '#f6f2ee'); g.addColorStop(1, '#b9a9a2'); c.fillStyle = g; c.strokeStyle = '#6a5a58'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 20; i++) { const an = i / 20 * TAU, rr2 = r * (1 + .12 * Math.sin(an * 5 + q[0])); i ? c.lineTo(q[0] + Math.cos(an) * rr2, q[1] + Math.sin(an) * rr2) : c.moveTo(q[0] + Math.cos(an) * rr2, q[1] + Math.sin(an) * rr2); } c.closePath(); c.fill(); c.stroke(); c.restore(); };
    const beam = (a, w, al, len = 330) => { const x0 = tu[0] + Math.cos(a) * len, y0 = tu[1] + Math.sin(a) * len, x1 = tu[0] - Math.cos(a) * (mode === 'srs' ? 60 : 30), y1 = tu[1] - Math.sin(a) * (mode === 'srs' ? 60 : 30), g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, G.rgba('#ffcf70', 0)); g.addColorStop(.25, G.rgba('#ffcf70', al)); g.addColorStop(1, G.rgba('#ffcf70', al * .5)); c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    let tumorDose = 0, brainDose = 0, n1 = 'Dose at|the tumor', n2 = 'Dose to the|brain around';
    if (mode === 'srs') {
      const N = 13, shown = Math.round(N * on + .4); for (let i = 0; i < shown; i++) beam(-2.9 + i * (TAU * .86 / N), 5, .2 + .1 * G.pulse(1.2, i));
      blob(tu, 26 * (1 - .55 * late)); G.glow(tu[0], tu[1], 46, '#ffd070', (.25 + .5 * dose) * (shown / N)); tumorDose = dose * shown / N; brainDose = .1 * dose * shown / N;
      c.strokeStyle = '#8fd0ff'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.ellipse(cx, cy, 214 * s, 250 * s, 0, 0, TAU); c.stroke(); c.setLineDash([]);   // mask or frame holds the head still
    } else if (mode === 'rt') {
      const sess = Math.max(1, Math.round(30 * dose)), flash = .5 + .5 * Math.sin(G.t * 6); for (const a of [-1.9, -.5, .75]) beam(a, 62, on * (.2 + .1 * flash));
      c.fillStyle = '#20161c'; c.strokeStyle = '#6a5a58'; c.lineWidth = 2; c.beginPath(); c.ellipse(tu[0], tu[1], 24, 20, .3, 0, TAU); c.fill(); c.stroke();   // the cavity left by surgery
      c.strokeStyle = '#ffd070'; c.lineWidth = 2.5; c.setLineDash([7, 5]); c.beginPath(); c.ellipse(tu[0], tu[1], 50, 46, .3, 0, TAU); c.stroke(); c.setLineDash([]);
      for (let i = 0; i < 16; i++) { const an = i * 2.4, r = 30 + (i * 7) % 16, a = (1 - late * (i % 4 ? 1 : .2)) * (.5 + .5 * Math.sin(G.t * 3 + i)); G.dot(tu[0] + Math.cos(an) * r, tu[1] + Math.sin(an) * r * .92, 3.2, '#ff8a7a', 4, a); }   // tumor cells hiding in the rim
      tumorDose = dose; brainDose = .3 * dose; n2 = 'Dose to the|far side';
      pill(G, cx, nar ? 574 : 578, 'Session ' + sess + ' of 30', '#ffd08a', 15);
    } else {
      const flash = .5 + .5 * Math.sin(G.t * 6); c.save(); c.beginPath(); c.ellipse(cx, cy, 200 * s, 236 * s, 0, 0, TAU); c.clip(); c.fillStyle = G.rgba('#ffcf70', on * (.1 + .06 * flash)); c.fillRect(cx - 240, cy - 226 * s, 480, 452 * s); c.restore();
      for (const sx of [-1, 1]) { for (let i = 0; i < 5; i++) { const y = cy - 170 + i * 85, u = (G.t * .9 + i * .2) % 1; G.arrow(cx + sx * (246 - u * 20), y, cx + sx * (208 - u * 20), y, '#ffcf70', 3, on * .7); } }
      const mets = [[92, -62, 15], [-70, -110, 9], [-104, 40, 11], [60, 96, 8], [-30, 150, 9], [118, 30, 7]]; for (const m of mets) blob(at(m[0], m[1]), m[2] * s * (1 - .7 * late), 1 - .3 * late);
      for (const sx of [-1, 1]) { const q = at(sx * 62, 62); c.save(); c.translate(q[0], q[1]); c.rotate(sx * .5); c.fillStyle = '#b06a8a'; c.strokeStyle = '#5fe08a'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, 13 * s, 34 * s, 0, 0, TAU); c.fill(); c.setLineDash([5, 4]); c.beginPath(); c.ellipse(0, 0, 21 * s, 42 * s, 0, 0, TAU); c.stroke(); c.restore(); }   // hippocampi inside their shields
      tumorDose = .62 * dose; brainDose = .14 * dose; n1 = 'Dose to the|whole brain'; n2 = 'Dose to the|hippocampi';
    }
    const gx = nar ? 640 : 700, g2 = gx + (nar ? 180 : 150), mid = (gx + g2 + 44) / 2; bar(G, gx, 160, 44, 290, tumorDose, '#ffb040', n1); bar(G, g2, 160, 44, 290, brainDose, '#5fe08a', n2);
    if (G.lab) {
      const tx = nar ? 300 : 470, ty = nar ? 64 : 74;
      if (mode === 'srs') { G.label(tu[0], tu[1], nar ? 'All the beams cross here' : 'All the beams cross here: one high dose', tx, ty, {}); if (!nar) note(G, mid, 492, 'Each beam alone is too weak to harm'); note(G, mid, nar ? 510 : 516, late > .2 ? 'Shrinks over months' : (nar ? '1 to 5 sessions' : 'One to five sessions, no incision'), '#ffd08a'); }
      else if (mode === 'rt') { G.label(tu[0] + 44, tu[1] + 20, nar ? 'Cavity plus a margin' : 'The cavity plus a margin where cells hide', tx, ty, {}); if (!nar) note(G, mid, 492, '60 Gy in 30 sessions over 6 weeks'); note(G, mid, nar ? 510 : 516, nar ? 'Temozolomide daily' : 'Temozolomide daily stops the DNA repair', '#ffd08a'); }
      else { const q = at(62, 62); G.label(q[0] + 14, q[1], nar ? 'Hippocampi shielded' : 'Hippocampi shielded: memory is protected', nar ? 300 : 470, nar ? 566 : 574, {}); if (!nar) note(G, mid, 492, 'For too many spots to aim at one by one'); note(G, mid, nar ? 510 : 516, nar ? 'Memantine added' : 'Memantine is added to protect memory', '#ffd08a'); }
      G.title(p.tt || p.title || (mode === 'srs' ? 'Radiosurgery: many weak beams meet at the tumor' : mode === 'rt' ? 'Radiation breaks tumor DNA; temozolomide stops the repair' : 'Whole-brain radiation with the hippocampi shielded'));
    }
  };

  // ---------------------------------------------------------------- watch and rescan: the lesion measured on each scan (p.kind 'aneu' or a tumor), with the points of the plan
  A.t_watch = (G, p) => {
    const c = G.ctx, an = p.kind === 'aneu', T = G.lt % 16, fk = G.fk || 1, nar = fk > 1.3; G.bg('#141c24', '#06090d');
    const SC = an ? [['Now', 4], ['6 to 12 months', 4], ['2 years', 4.2], ['4 years', 5.6]] : [['Now', 18], ['3 to 6 months', 18], ['1 year', 19], ['2 years', 24]], seg = 3.6, i0 = Math.min(3, Math.floor(T / seg)), u = ez((T - i0 * seg - seg * .55) / (seg * .45)), mm = i0 < 3 ? mix(SC[i0][1], SC[i0 + 1][1], u) : SC[3][1], grew = mm > SC[0][1] * 1.2;
    const W = nar ? 460 : 470, cx = W / 2 + 10, cy = 280;
    if (an) {
      // an artery fork with the sac at the fork; the wall beats with the pulse
      const beat = 1 + .025 * Math.sin(G.t * 7), r = mm * 13 * beat, vess = (pts, w) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#7a1a22'; c.lineWidth = w + 6; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); c.stroke(); c.strokeStyle = '#c8343c'; c.lineWidth = w; c.stroke(); c.strokeStyle = 'rgba(255,170,170,.35)'; c.lineWidth = w * .3; c.stroke(); };
      vess([[cx, 520], [cx - 6, 420], [cx, 340]], 40); vess([[cx, 340], [cx - 60, 290], [cx - 170, 250]], 28); vess([[cx, 340], [cx + 60, 290], [cx + 170, 240]], 28);
      const sy = 330 - r * .8; c.fillStyle = '#7a1a22'; c.beginPath(); c.arc(cx, sy, r + 3, 0, TAU); c.fill(); const g = c.createRadialGradient(cx - r * .3, sy - r * .3, 2, cx, sy, r); g.addColorStop(0, '#f06a70'); g.addColorStop(1, '#b02a34'); c.fillStyle = g; c.beginPath(); c.arc(cx, sy, r, 0, TAU); c.fill();
      if (i0 >= 3 || (i0 === 2 && u > .5)) { const b = i0 >= 3 ? 1 : (u - .5) * 2; c.fillStyle = '#7a1a22'; c.beginPath(); c.arc(cx + r * .62, sy - r * .72, r * .34 * b + 2, 0, TAU); c.fill(); c.fillStyle = '#e0565e'; c.beginPath(); c.arc(cx + r * .62, sy - r * .72, r * .34 * b, 0, TAU); c.fill(); }
      for (let i = 0; i < 7; i++) { const q = (G.t * .35 + i / 7) % 1, a2 = q * TAU; G.dot(cx + Math.cos(a2) * r * .55, sy + Math.sin(a2) * r * .55, 3, '#ffb0b0', 3, .6); }   // blood swirling in the sac
      c.strokeStyle = '#ffe066'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - r, sy); c.lineTo(cx + r, sy); c.moveTo(cx - r, sy - 8); c.lineTo(cx - r, sy + 8); c.moveTo(cx + r, sy - 8); c.lineTo(cx + r, sy + 8); c.stroke(); pill(G, cx, sy - r - 26, mm.toFixed(1) + ' mm', grew ? '#ff8a7a' : '#ffe066', 16);
      if (G.lab) { if (grew) G.label(cx + r * .62, sy - r * .72, nar ? 'New bulge: treat' : 'It grew and has a new bulge: treat', nar ? 250 : 240, 70, {}); else G.label(cx - 150, 256, 'Artery fork', nar ? 130 : 110, 180, {}); }
    } else {
      const at = axial(G, cx, cy + 10, nar ? .84 : .9), q = at(-128, -70), r = mm * 1.9; c.fillStyle = '#f4f1ee'; c.strokeStyle = '#7a6a66'; c.lineWidth = 2; c.beginPath(); c.ellipse(q[0], q[1], r * .8, r, -.5, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#ffe066'; c.lineWidth = 2; c.beginPath(); c.moveTo(q[0] - r * .5, q[1] - r * .8); c.lineTo(q[0] + r * .5, q[1] + r * .8); c.stroke(); pill(G, q[0] - 6, q[1] - r - 26, Math.round(mm) + ' mm', grew ? '#ff8a7a' : '#ffe066', 16);
      if (G.lab) G.label(q[0], q[1], grew ? (nar ? 'It grew: treat' : 'It grew: now it is treated') : (nar ? 'Small, no symptoms' : 'Small and causing no symptoms'), nar ? 250 : 250, nar ? 66 : 70, {});
    }
    // the scans along the bottom
    const x0 = 50, x1 = W - 30, ty = 552; c.strokeStyle = '#3a4a58'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, ty); c.lineTo(x1, ty); c.stroke();
    SC.forEach((sc, i) => { const x = mix(x0, x1, i / 3), cur = i === i0 + (u > .9 ? 1 : 0) || (i === 3 && i0 === 3); c.fillStyle = i <= i0 ? (i === 3 ? '#ff8a7a' : '#ffe066') : '#3a4a58'; c.beginPath(); c.arc(x, ty, cur ? 9 : 6, 0, TAU); c.fill(); if (G.lab && (!nar || i === 0 || i === 3 || cur)) G.text(cl(x, 70, W - 60), ty + 24, sc[0], {fs: 13 * tk(G), col: i <= i0 ? '#e6eef4' : '#8194a4', raw: 1}); });
    const it = (p.items || []).slice(0, nar ? 3 : 5), px = W + 30; rows(G, px, nar ? 96 : 90, 1000 - px - 14, it, i => (G.lt - .6 - i * .9) / .8, {fs: nar ? 13.5 : 14.5});
    if (G.lab) G.title(p.tt || p.title || 'Watch and rescan');
  };

  // ---------------------------------------------------------------- a list of points beside the part of the brain they are about (p.hot = [[part, color]], p.cap = label for the first part)
  A.t_points = (G, p) => {
    const fk = G.fk || 1, nar = fk > 1.3; G.bg('#16222c', '#070b10');
    const hot = (p.hot || [['cortex']]).map(h => typeof h === 'string' ? [h, '#ffb040'] : h), at = head(G, nar ? -10 : 16, 52, .8, {hot}), q = at.spot(hot[0][0]);
    const it = (p.items || []).slice(0, nar ? 3 : 5), px = nar ? 400 : 440; rows(G, px, nar ? 100 : 92, 1000 - px - 14, it, i => (G.lt - .5 - i * .9) / .8, {fs: nar ? 13.5 : 14.5});
    if (G.lab) { if (q && p.cap) G.label(q[0], q[1], nar && p.capS ? p.capS : p.cap, nar ? 210 : 200, q[1] < 250 ? 62 : 576, {}); G.title(p.tt || p.title || ''); }
  };

  if (!reg()) { const t = setInterval(() => { if (reg()) clearInterval(t); }, 300); }
})();
