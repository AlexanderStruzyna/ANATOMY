// walktx.js: step pictures made for one treatment each (brain Step by step). Loaded after walkbrain.js.
// Each picture is a real anatomical view in which the thing that moves is the thing the treatment changes.
//   t_airway   intubation (or a breathing mask): the tube passes the vocal cords, the cuff seals, CO2 and oxygen targets
//   t_swallow  the bedside swallow screen: a sip of water going down the right way, then the wrong way
//   t_glucose  glucose control: starving brain cells turn extra sugar into acid; insulin brings it into range
//   t_fever    fever control: thermostat in the hypothalamus, oxygen demand per degree, cooling (or heat made by muscle)
//   t_radiation  focused beams (srs), tumor bed with temozolomide (rt), whole brain with the hippocampi shielded (wbrt)
//   t_watch    watch and rescan: the aneurysm or tumor measured on each scan, with the plan
//   t_points   a list of points beside the part of the brain they are about
//   t_drug     how one drug works, drawn where it acts (statin, thiamine, dantrolene, acyclovir, targeted drugs, vorasidenib, anti-amyloid and anti-CD20 antibodies)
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
    const SPOT = {medulla: [200, 344, 20], pons: [214, 298, 24], midbrain: [208, 260, 18], hypothalamus: [248, 238, 18], cortex: [300, 110, 34], thalamus: [220, 216, 28], callosum: [214, 164, 26], occipital: [84, 196, 34], frontal: [326, 140, 36], motor: [214, 80, 30], cerebellum: [124, 284, 38], pineal: [178, 236, 11], mamm: [238, 252, 11], pituitary: [266, 256, 11], sinus: [382, 204, 15], throat: [258, 384, 22], hippocampus: [228, 258, 15], csf: [158, 338, 18], vent: [214, 192, 22]};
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
    const gx = nar ? 660 : 690, dx = gx + 170, mid = (gx + dx + 44) / 2, dem = mix(1, mus ? 1.45 : 1.18, hot); gauge(G, gx, 150, 44, 320, {name: 'Temperature', v: temp, min: 36, max: mus ? 42 : 40, lo: 36.5, hi: 37.5, fmt: v => (v * 9 / 5 + 32).toFixed(1) + ' °F', band: 'normal'});
    bar(G, dx, 150, 44, 320, (dem - .9) / .6, G.mix('#5fe08a', '#ff7a3a', hot), 'Oxygen the|brain needs', .1 / .6);
    if (G.lab) {
      const h = at(248, 238); G.label(h[0], h[1], mus ? (nar ? 'Thermostat is not the problem' : 'Thermostat is not the problem here') : (nar ? 'Thermostat set too high' : 'Hypothalamus: thermostat set too high'), nar ? 300 : 440, nar ? 62 : 70, {});
      if (mus) G.label(mx, my + 88, nar ? 'Rigid muscle makes heat' : 'Rigid muscle makes the heat', mx, 560, {});
      if (nar) note(G, mid, 516, mus ? 'Acetaminophen will not help' : 'About 4% more oxygen per °F', '#ffd08a');
      else { note(G, mid, 500, mus ? 'Acetaminophen does not work here' : 'Each °F adds about 4% to oxygen use', '#ffd08a'); note(G, mid, 524, mus ? 'Over 106 °F: paralyze, intubate, cool' : 'Find the cause: lungs, urine, lines, clot'); }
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
  // the largest text size (down to 3 steps smaller) at which every point of a list fits the room under it, so none is dropped on a small screen
  const fitFs = (G, items, w, room, fs) => { const k = tk(G); for (let d = 0; d <= 3; d++) { const f = (fs - d) * k, h = items.reduce((a, it) => a + 32 + Math.min(3, lines(it, w - 26, f).length) * f * 1.25, 0); if (h <= room || d === 3) return fs - d; } return fs; };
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
    const c = G.ctx, an = p.kind === 'aneu', T = Math.max(0, G.lt || 0) % 16, fk = G.fk || 1, nar = fk > 1.3; G.bg('#141c24', '#06090d');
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
    const it = (p.items || []).slice(0, 5), px = W + 30; rows(G, px, nar ? 96 : 90, 1000 - px - 14, it, i => (G.lt - .6 - i * .9) / .8, {fs: fitFs(G, it, 1000 - px - 14, nar ? 430 : 440, nar ? 13.5 : 14.5)});
    if (G.lab) G.title(p.tt || p.title || 'Watch and rescan');
  };

  // ---------------------------------------------------------------- a list of points beside the part of the brain they are about (p.hot = [[part, color]], p.cap = label for the first part)
  A.t_points = (G, p) => {
    const fk = G.fk || 1, nar = fk > 1.3; G.bg('#16222c', '#070b10');
    const hot = (p.hot || [['cortex']]).map(h => typeof h === 'string' ? [h, '#ffb040'] : h), at = head(G, nar ? -10 : 16, 52, .8, {hot}), q = at.spot(hot[0][0]);
    const it = (p.items || []).slice(0, 5), px = nar ? 400 : 440; rows(G, px, nar ? 100 : 92, 1000 - px - 14, it, i => (G.lt - .5 - i * .9) / .8, {fs: fitFs(G, it, 1000 - px - 14, nar ? 486 : 496, nar ? 13.5 : 14.5)});
    if (G.lab) { if (q && p.cap) G.label(q[0], q[1], nar && p.capS ? p.capS : p.cap, nar ? 210 : 200, q[1] < 250 ? 62 : 576, {}); G.title(p.tt || p.title || ''); }
  };

  // ---------------------------------------------------------------- how one drug works, drawn where it acts (p.m picks the scene)
  //   statin (liver cell, LDL receptors, plaque), thiamine (fuel gate of the neuron; p.mg = the magnesium partner), dantro (calcium release in muscle),
  //   acy (viral DNA chain), target (targeted and immune drugs at a metastasis), idh (mutant IDH and 2-HG), abeta (antibody, plaque, microglia), cd20 (B cells and myelin),
  //   asa (thromboxane in the platelet), dvt (calf sleeves and vein valves), terat (teratoma, antibody, NMDA receptors)
  const Yab = (c, x, y, col, a = 1, rot = 0, s = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 15); c.lineTo(0, 0); c.lineTo(-9, -13); c.moveTo(0, 0); c.lineTo(9, -13); c.stroke(); c.restore(); };
  const lab2 = (G, x, y, long, short, tx, ty, a = 1) => { if (!G.lab || a <= .03) return; G.label(x, y, (G.fk || 1) > 1.3 ? (short || long) : long, tx, ty, {a}); };
  const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // an enzyme with a pocket (mouth), facing ang
  const enz = (c, x, y, r, col, ang = 0, mouth = .55) => { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, mouth, TAU - mouth); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r * .68, 3.5, 4.9); c.stroke(); c.restore(); };
  const hexa = (c, x, y, r, col, a = 1, rot = 0) => { c.save(); c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 6; i++) { const q = rot + i * TAU / 6; i ? c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r) : c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } c.closePath(); c.fill(); c.stroke(); c.restore(); };
  const badge = (G, x, y, t, col, r = 15, a = 1) => { const c = G.ctx; c.save(); c.globalAlpha *= a; c.shadowColor = col; c.shadowBlur = 10; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); G.text(x, y + 1, t, {fs: r * .95, col: '#10151c', w: 800, raw: 1, a}); };
  const cross = (c, x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = '#ff5050'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.restore(); };
  const DR = {};

  // statin: the liver cell makes less cholesterol, puts out more LDL receptors and clears LDL from the blood; the plaque cap thickens
  DR.statin = (G, p, nar) => {
    const c = G.ctx, k1 = G.k(1, 2.6), f = G.k(2.4, 7); G.bg('#1c1418', '#07060a');
    const vy = nar ? 182 : 150, vr = 44; G.tube(30, 970, vy, vr, {wt: 12});
    const px = 770, pw = 150, ph = 40 - 5 * f, capT = 5 + 8 * f;
    c.fillStyle = '#efe2c0'; c.beginPath(); c.moveTo(px - pw, vy + vr + 2); c.quadraticCurveTo(px, vy + vr - ph * 2, px + pw, vy + vr + 2); c.closePath(); c.fill();
    c.fillStyle = '#e8b83a'; c.beginPath(); c.moveTo(px - pw + 34, vy + vr + 2); c.quadraticCurveTo(px, vy + vr - Math.max(4, ph * 2 - capT * 2.6), px + pw - 34, vy + vr + 2); c.closePath(); c.fill();
    const lane = (x, i) => { const yo = hsh(i * 3.7 + 1) * 64 - 32, bump = ph * Math.exp(-(((x - px) / 95) ** 2)); return vy + Math.min(yo, vr - 12 - bump); };
    G.flow(7, 11, (u, i) => { const x = 30 + u * 940; return [x, lane(x, i + 40)]; }, .07, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    G.flow(Math.round(30 - 20 * f), 3, (u, i) => { const x = 30 + u * 940; return [x, lane(x, i)]; }, .055, (x, y) => G.dot(x, y, 8, '#ffcf4a', 6));
    // the liver cell with its LDL receptors along the top
    const cx = 330, cy = nar ? 440 : 430, rx = 270, ry = 112, top = x => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 3;
    G.cell(cx, cy, rx, ry, {fill: '#b9805e', edge: '#6a3e2a', nx: .5, ny: .1, nr: .34, wob: .02});
    const nR = Math.round(3 + 6 * f); for (let i = 0; i < 9; i++) { const x = cx - 190 + i * 47, y = top(x), on = (i * 5 % 9) < nR; if (!on) continue; c.strokeStyle = '#7fd0ff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x, y - 8); c.moveTo(x - 9, y - 18); c.quadraticCurveTo(x, y - 2, x + 9, y - 18); c.stroke();
      const u = (G.t * .35 + i * .31) % 1; if (f > .08) G.dot(x, mix(vy + vr + 16, y - 14, ez(u)), 7, '#ffcf4a', 5, u < .9 ? 1 : 1 - (u - .9) * 10); }
    // inside: the enzyme that makes cholesterol, blocked by the statin
    const ex = cx - 120, ey = cy + 26; enz(c, ex, ey, 28, '#d8a0d8', 0, .2 + .4 * (1 - k1));
    G.flow(Math.round(9 * (1 - .9 * k1)), 6, u => [ex + 30 + u * 150, ey + Math.sin(u * 9) * 10], .25, (x, y) => G.dot(x, y, 4, '#fff0b0', 3, .9));
    G.flow(k1 < 1 ? 5 : 0, 8, u => [40 + u * (ex - 40), 560 - u * (560 - ey)], .3, (x, y) => G.dot(x, y, 6, '#7af0a0', 6)); if (k1 > .7) { G.dot(ex + 14, ey, 7, '#7af0a0', 8); cross(c, ex + 14, ey, 9, k1); }
    G.text(cx + 170, cy + 56, 'Liver cell', {fs: 15 * tk(G), col: '#3a1e10', w: 700, raw: 1});
    gauge(G, nar ? 900 : 905, nar ? 384 : 390, 34, 150, {min: 40, max: 180, lo: 40, hi: 70, v: mix(142, 62, f), name: 'LDL|mg/dL', band: ''});
    lab2(G, ex, ey, 'Statin blocks the liver cell\'s own cholesterol making', 'Statin blocks this enzyme', nar ? 300 : 250, nar ? 566 : 572, k1);
    lab2(G, cx + 45, top(cx + 45) - 14, 'So the cell puts out more LDL receptors and pulls LDL out of the blood', 'More LDL receptors', nar ? 330 : 400, nar ? 292 : 262, f);
    lab2(G, px, vy + vr - ph + 6, 'Plaque: the cap thickens, so it is less likely to crack', 'Plaque cap thickens', nar ? 700 : 700, nar ? 292 : 300, f);
  };

  // thiamine (and its partner magnesium): the gate that lets fuel into the mitochondrion
  DR.thiamine = (G, p, nar) => {
    const c = G.ctx, mg = !!p.mg, kB = G.k(1.4, 2.8), kM = mg ? G.k(3.6, 5) : 1, open = mg ? kB * .2 + kM * .8 * kB : kB, f = ez((G.lt - (mg ? 4.2 : 2.4)) / 2.6); G.bg('#17181f', '#07070b');
    const top = nar ? 150 : 118; c.fillStyle = 'rgba(120,110,190,.13)'; rr(c, 252, top + 10, 738, 566 - top - 14, 22); c.fill(); G.membrane(250, top, 990, top, {});
    const at = head(G, nar ? -24 : -10, nar ? 190 : 150, .5, {hot: [['mamm'], ['thalamus', '#8fd0ff']]}), qm = at.spot('mamm');
    const gx = 330, py = top + 212, px = 440, ex = 598, mx = 800;
    G.channel(gx, top, {col: '#4aa8d8', open: 1});
    G.flow(6, 2, u => [gx + Math.sin(u * 7) * 4, top - 90 + u * 190], .22, (x, y, i) => hexa(c, x, y, 11, '#ffd9a0', 1, i));
    G.flow(6, 4, u => [gx + u * (px - gx), top + 100 + u * (py - top - 100)], .3, (x, y) => G.dot(x, y, 6, '#ffd9a0', 3));
    G.text(px - 6, py - 46, 'Pyruvate', {fs: 13 * tk(G), col: '#ffd9a0', raw: 1});
    // the gate enzyme: two halves that part when thiamine (and magnesium) sit on it
    const gap = 5 + 20 * open; c.fillStyle = '#9a8ad8'; c.strokeStyle = '#3a2a70'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.arc(ex, py + s * gap, 44, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : TAU); c.closePath(); c.fill(); c.stroke(); }
    badge(G, mix(ex + 120, ex, ez(kB)), mix(top - 70, py - gap - 62, ez(kB)), 'B1', '#ffe066', 18);
    if (mg) badge(G, mix(ex + 170, ex, ez(kM)), mix(566, py + gap + 62, ez(kM)), 'Mg', '#8fd0ff', 18); else badge(G, ex, py + gap + 62, 'Mg', '#8fd0ff', 15, .85);
    G.flow(Math.round(2 + 7 * open), 5, u => [px + u * (mx - 100 - px), py + Math.sin(u * 6) * 3 * open], .3 * (.25 + open), (x, y) => { if (x < ex - 40 || open > .5) G.dot(x, y, 6, '#ffd9a0', 3); });
    // fuel that cannot pass turns into lactic acid
    G.flow(Math.round(8 * (1 - open)), 7, u => [px - 10 + Math.sin(u * 5) * 8, py + u * 130], .22, (x, y) => G.dot(x, y, 6, '#ff7a6a', 4));
    G.swarm(Math.round(30 * (1 - .85 * f)), 9, px - 80, py + 118, 150, 60, (x, y) => G.dot(x, y, 6, '#ff7a6a', 3, .9), 4);
    // mitochondrion with its cycle turning
    c.save(); c.translate(mx, py); c.fillStyle = '#a8553a'; c.strokeStyle = '#e8a080'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 124, 76, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,200,170,.55)'; c.lineWidth = 2.5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 31, -60 + Math.abs(i) * 7); c.quadraticCurveTo(i * 31 + 12, 0, i * 31, 28 - Math.abs(i) * 5); c.stroke(); }
    c.rotate(G.t * 2.2 * open); c.strokeStyle = G.rgba('#ffe066', .35 + .65 * open); c.lineWidth = 6; c.setLineDash([18, 10]); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.setLineDash([]); c.restore();
    G.flow(Math.round(13 * open * f + 1), 3, (u, i) => { const q = -1.1 + (i % 6) * .44; return [mx + Math.cos(q) * (96 + u * 70), py + Math.sin(q) * (70 + u * 90)]; }, .35, (x, y) => G.dot(x, y, 5, '#7af0a0', 6, open));
    bar(G, nar ? 936 : 940, top + 290, 30, 120, .16 + .78 * f * open, '#7af0a0', 'ATP');
    lab2(G, gx, top - 40, 'Glucose enters the neuron', 'Glucose', nar ? 440 : 420, nar ? top - 42 : top - 38);
    lab2(G, ex, py - 10, mg ? 'The gate enzyme needs thiamine and magnesium together' : 'The gate enzyme only works with thiamine on it', mg ? 'Needs B1 and magnesium' : 'Gate needs thiamine (B1)', nar ? 660 : 640, top + 62);
    lab2(G, px, py + 150, 'Without it the fuel piles up as lactic acid', 'Lactic acid', nar ? 440 : 470, nar ? 566 : 560, 1 - .5 * f);
    lab2(G, mx, py + 60, 'Mitochondrion: the fuel is burned for energy', 'Energy returns', nar ? 800 : 800, nar ? 566 : py + 130, open);
    if (qm) lab2(G, qm[0], qm[1], 'Mamillary bodies and inner thalamus are hit first', 'Injured first', nar ? 120 : 150, nar ? 150 : 540);
  };

  // dantrolene: the calcium store of the muscle fiber stops leaking, the filaments let go and the heat falls
  DR.dantro = (G, p, nar) => {
    const c = G.ctx, f = G.k(2.6, 6.2), hot = 1 - f, y0 = nar ? 190 : 160, y1 = 520, x0 = 40, x1 = 850; G.bg('#1d1414', '#080606');
    G.glow(450, (y0 + y1) / 2, 440, '#ff5a2a', .3 * hot * (.8 + .2 * G.pulse(1.2)));
    c.fillStyle = '#7a2f34'; rr(c, x0, y0, x1 - x0, y1 - y0, 40); c.fill(); c.strokeStyle = '#c9858a'; c.lineWidth = 4; c.stroke();
    c.save(); rr(c, x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6, 38); c.clip();
    const sp = mix(58, 94, f), ya = y0 + 112, yb = y1 - 14, sh = Math.sin(G.t * 31) * 1.6 * hot;
    for (let x = x0 - 20, i = 0; x < x1 + sp; x += sp, i++) { const X = x + sh * (i % 2 ? 1 : -1); c.strokeStyle = '#f0d0c8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X, ya); c.lineTo(X, yb); c.stroke();
      for (let y = ya + 10; y < yb - 4; y += 17) { c.strokeStyle = 'rgba(255,190,190,.75)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X - 25, y); c.lineTo(X + 25, y); c.stroke(); c.strokeStyle = '#4a1418'; c.lineWidth = 5.5; c.beginPath(); c.moveTo(X + sp / 2 - 21, y + 8); c.lineTo(X + sp / 2 + 21, y + 8); c.stroke(); } }
    c.restore();
    // the calcium store with its release channels
    const sy = y0 + 18, shh = 62; c.fillStyle = '#1f5a66'; c.strokeStyle = '#7fd6e8'; c.lineWidth = 3; rr(c, x0 + 34, sy, x1 - x0 - 68, shh, 30); c.fill(); c.stroke();
    G.swarm(Math.round(22 + 56 * f), 4, x0 + 60, sy + 12, x1 - x0 - 120, shh - 24, (x, y) => G.dot(x, y, 4, '#ffe066', 3), 3);
    const CH = [230, 450, 670]; CH.forEach((x, j) => { G.channel(x, sy + shh, {col: '#9a8ad8', open: hot, h: 32, w: 40});
      G.flow(Math.round(12 * hot), 5 + j, (u, i) => [x + (hsh(i + j * 9) - .5) * 190 * u, sy + shh + 14 + u * (yb - sy - shh - 30)], .5, (xx, yy) => G.dot(xx, yy, 4, '#ffe066', 4));
      const u = ez(cl((G.lt - 1.4 - j * .35) / 1.6)); c.save(); c.translate(mix(-30, x, u), mix(y0 - 60 + j * 14, sy + shh + 2, u)); c.rotate(Math.PI / 4); c.fillStyle = '#ffb040'; c.shadowColor = '#ffb040'; c.shadowBlur = 8; c.fillRect(-7, -7, 14, 14); c.restore(); });
    G.swarm(Math.round(64 * hot), 12, x0 + 30, ya, x1 - x0 - 60, yb - ya, (x, y) => G.dot(x, y, 3.5, '#ffe066', 3, .9), 5);
    gauge(G, 912, nar ? 300 : 262, 34, 200, {min: 36, max: 42, lo: 36, hi: 38, v: mix(41.2, 38.2, f), name: 'Temp', fmt: v => v.toFixed(1) + ' °C', band: ''});
    lab2(G, 560, sy + 22, 'Calcium store inside the muscle fiber', 'Calcium store', nar ? 640 : 640, y0 - 26);
    lab2(G, CH[0], sy + shh + 4, 'Release channel: dantrolene closes it', 'Dantrolene closes the channel', nar ? 250 : 240, y0 - 26, cl(G.lt - 1.2));
    lab2(G, 450, (ya + yb) / 2 + 30, 'With less calcium the filaments let go: less heat, less muscle breakdown', 'Muscle lets go: less heat', nar ? 440 : 450, nar ? 566 : 560, f);
  };

  // acyclovir: switched on only inside infected cells, then it ends the copy of the viral DNA
  DR.acy = (G, p, nar) => {
    const c = G.ctx, kAct = G.k(1.8, 3.2), tS = 4.6, grow = cl(G.lt / tS), kS = G.k(tS, tS + .6), top = nar ? 250 : 220; G.bg('#181522', '#07060b');
    G.cell(290, top, 240, 118, {fill: '#8a5a78', edge: '#c07a9a', nx: .5, ny: .15, nr: .36, wob: .03}); G.cell(790, top, 170, 110, {fill: '#6a6a94', edge: '#9a9ad0', nx: .25, nr: .36, wob: .03});
    const nV = Math.round(3 + 6 * grow); for (let i = 0; i < nV; i++) { const x = 120 + hsh(i * 2 + 5) * 230, y = top - 70 + hsh(i * 7 + 1) * 130; hexa(c, x + Math.sin(G.t + i) * 3, y + Math.cos(G.t * .8 + i) * 3, 13, '#ff7a5a', .95, i); G.dot(x + Math.sin(G.t + i) * 3, y + Math.cos(G.t * .8 + i) * 3, 4, '#5a1420'); }
    // the viral enzyme that switches the drug on
    const ex = 250, ey = top + 10; enz(c, ex, ey, 24, '#ffd34a', -1.2 + Math.sin(G.t * 4) * .15, .5);
    G.flow(7, 3, u => [150 + u * 100, top - 190 + u * 190], .3, (x, y, i, u) => G.dot(x, y, 6, '#c88aff', u > .85 ? 10 : 2, u > .85 ? 1 : .55));
    G.flow(6, 6, u => [740 + u * 60 + Math.sin(u * 9) * 20, top - 190 + u * 230], .28, (x, y) => G.dot(x, y, 6, '#c88aff', 0, .5));
    G.swarm(7, 13, 700, top - 60, 190, 120, (x, y) => G.dot(x, y, 6, '#c88aff', 0, .4), 5);
    G.flow(Math.round(5 * kAct * (1 - kS)), 9, u => [ex + 10 + u * 60, ey + 20 + u * (nar ? 185 : 200)], .4, (x, y) => G.dot(x, y, 6, '#d8a8ff', 10));
    // the viral DNA being copied: template below, new strand built bead by bead until acyclovir goes in
    const dy = nar ? 470 : 470, dx0 = 70, st = 31, N = 22, stop = 13, nb = Math.min(stop, Math.floor(grow * (stop + .99)));
    c.strokeStyle = '#6a7a9a'; c.lineWidth = 5; c.beginPath(); c.moveTo(dx0 - 14, dy + 18); c.lineTo(dx0 + N * st, dy + 18); c.stroke();
    for (let i = 0; i < N; i++) { const x = dx0 + i * st; c.strokeStyle = 'rgba(150,170,200,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, dy + 18); c.lineTo(x, dy + 6); c.stroke(); if (i < nb) G.dot(x, dy - 2, 10, ['#7ad0ff', '#7af0a0', '#ffd34a', '#ff9a7a'][i * 7 % 4]); else if (i === stop && kS > 0) G.dot(x, dy - 2, 11, '#c88aff', 12, kS); else { c.strokeStyle = 'rgba(150,170,200,.3)'; c.setLineDash([3, 4]); c.beginPath(); c.arc(x, dy - 2, 9, 0, TAU); c.stroke(); c.setLineDash([]); } }
    c.strokeStyle = '#e6eef4'; c.lineWidth = 3; c.beginPath(); c.moveTo(dx0 - 4, dy - 2); c.lineTo(dx0 + Math.max(0, nb - 1 + kS) * st, dy - 2); c.globalAlpha = .35; c.stroke(); c.globalAlpha = 1;
    const hx = dx0 + (nb + (kS > 0 ? 1 : 0)) * st + 4; c.fillStyle = kS > .5 ? '#6a7480' : '#5fe08a'; c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(hx + 14, dy + 2, 26, 30, 0, 0, TAU); c.globalAlpha = .9; c.fill(); c.stroke(); c.globalAlpha = 1; if (kS > .5) cross(c, hx + 14, dy + 2, 11, kS);
    bar(G, 936, nar ? 452 : 440, 30, 100, .12 + .8 * grow * (1 - .92 * G.k(tS, tS + 2)), '#ff7a5a', 'New|virus');
    lab2(G, ex, ey, 'A viral enzyme switches the drug on: only in infected cells', 'Virus enzyme switches it on', nar ? 300 : 290, nar ? 118 : 96, kAct);
    lab2(G, 800, top + 40, 'Healthy cell: no viral enzyme, so the drug stays off', 'Healthy cell: drug stays off', nar ? 680 : 700, nar ? 404 : 376);
    lab2(G, dx0 + stop * st, dy - 2, 'Acyclovir goes in and the chain ends: no more viral DNA', 'Chain ends: copying stops', nar ? 430 : 470, nar ? 566 : 556, kS);
    if (G.lab && kS < .3) lab2(G, dx0 + 2 * st, dy + 18, 'Viral DNA being copied', 'Viral DNA', 150, nar ? 566 : 556, 1 - kS * 3);
  };

  // targeted and immune therapy at a brain metastasis
  DR.target = (G, p, nar) => {
    const c = G.ctx, f = G.k(2.4, 6), kI = G.k(3.2, 6.6), vy = nar ? 176 : 138; G.bg('#161a20', '#06080b');
    G.tube(30, 970, vy, 32, {wt: 14});
    G.flow(8, 11, (u, i) => [30 + u * 940, vy + (hsh(i) - .5) * 40], .07, (x, y, i) => G.rbc(x, y, 11, G.t + i));
    G.flow(14, 4, (u, i) => [30 + u * 940, vy + (hsh(i * 3) - .5) * 48], .06, (x, y) => G.dot(x, y, 6, '#7af0a0', 6));
    // tumor cells with a growth switch stuck on
    const T = [[130, 452, 74], [318, 486, 66], [262, 352, 62]], sc = 1 - .3 * f;
    T.forEach((q, i) => { G.cell(q[0], q[1], q[2] * sc, q[2] * sc * .9, {fill: '#8a5aa8', edge: '#4a2a68', nr: .42, seed: i + 2}); const sx = q[0] + (i === 2 ? 0 : (i ? 30 : -10)), sy = q[1] - q[2] * sc * .9; c.fillStyle = '#ffd34a'; rr(c, sx - 6, sy - 16, 12, 26, 4); c.fill(); c.strokeStyle = '#7a5a10'; c.lineWidth = 1.5; c.stroke();
      const on = (1 - f) * (.5 + .5 * Math.sin(G.t * 9 + i * 2)); G.glow(sx, sy + 12, 34, '#ffe066', .7 * on); if (f > .35) { G.dot(sx, sy - 18, 7, '#7af0a0', 8); } });
    G.flow(9, 9, (u, i) => { const q = T[i % 3], sx = q[0] + (i % 3 === 2 ? 0 : (i % 3 ? 30 : -10)); return [mix(140 + (i % 5) * 50, sx, ez(u)), mix(vy + 46, q[1] - q[2] * sc * .9 - 18, ez(u))]; }, .22, (x, y) => G.dot(x, y, 6, '#7af0a0', 6));
    // a T cell held back by a brake; an antibody takes the brake off
    const tx = 660, ty = nar ? 456 : 440, ta = 1 - .65 * G.k(4.6, 7); c.save(); c.globalAlpha = ta; G.cell(tx + 116, ty, 92 * (1 - .2 * G.k(4.6, 7)), 82 * (1 - .2 * G.k(4.6, 7)), {fill: '#8a5aa8', edge: '#4a2a68', nr: .42, seed: 9}); c.restore();
    G.wbc(tx - 54 + 10 * kI, ty, 44);
    c.save(); c.globalAlpha = 1 - kI; c.strokeStyle = '#ff5a5a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx - 8, ty); c.lineTo(tx + 22, ty); c.stroke(); c.restore();
    Yab(c, mix(tx + 10, tx + 6, kI), mix(vy + 60, ty - 30, ez(kI)), '#7fd0ff', cl(G.lt - 2.4), Math.PI, 1.3);
    G.flow(Math.round(10 * G.k(4.2, 5.6)), 13, (u, i) => [tx + u * 70, ty + (hsh(i) - .5) * 50 * u], .7, (x, y) => G.dot(x, y, 4, '#ffe066', 5));
    lab2(G, 420, vy + 30, 'Small targeted drugs cross from the blood into the brain', 'Drug crosses into the brain', nar ? 560 : 560, nar ? 262 : 222);
    lab2(G, T[2][0], T[2][1] - T[2][2] * sc * .9 - 4, 'Growth switch stuck on (EGFR, ALK, BRAF, HER2): the drug turns it off', 'Growth switch turned off', nar ? 290 : 330, nar ? 566 : 566, f);
    lab2(G, tx + 6, ty - 8, 'Immune therapy takes the brake off the T cell, which attacks', 'Brake off: the T cell attacks', nar ? 700 : 700, nar ? 340 : 330, kI);
  };

  // vorasidenib: the mutant IDH enzyme stops making 2-HG
  DR.idh = (G, p, nar) => {
    const c = G.ctx, kD = G.k(1.4, 3), f = G.k(2.8, 6.4), cy = nar ? 380 : 350, cx = 520; G.bg('#171a16', '#060806');
    const vy = nar ? 150 : 112; G.tube(20, 400, vy, 24, {wt: 11}); G.flow(4, 11, (u, i) => [20 + u * 380, vy + (hsh(i) - .5) * 26], .08, (x, y, i) => G.rbc(x, y, 9, G.t + i)); G.flow(7, 4, (u, i) => [20 + u * 380, vy + (hsh(i * 3) - .5) * 30], .07, (x, y) => G.dot(x, y, 5, '#7af0a0', 5));
    // the tumor cell with its arms
    c.strokeStyle = '#6a5a8a'; c.lineCap = 'round'; [[-1, -.5], [-.95, .55], [.2, 1], [1, .4], [.9, -.75], [-.1, -1]].forEach((d, i) => { c.lineWidth = 26; c.beginPath(); c.moveTo(cx + d[0] * 220, cy + d[1] * 120); c.quadraticCurveTo(cx + d[0] * 360 + Math.sin(i) * 20, cy + d[1] * 190, cx + d[0] * 470, cy + d[1] * 230 + Math.cos(i) * 20); c.stroke(); });
    G.cell(cx, cy, 300, 160, {fill: '#7a6a9a', edge: '#b8a8d8', nx: .48, ny: .05, nr: .4, wob: .04});
    const ex = cx - 150, ey = cy + 6, nx = cx + .48 * 300, ny = cy + 8;
    enz(c, ex, ey, 30, '#ff7a6a', 0, .25 + .35 * (1 - kD));
    G.flow(Math.round(7 * (1 - .8 * f)), 5, u => [ex - 130 + u * 110, ey - 40 + u * 40], .35, (x, y) => G.dot(x, y, 5, '#7ad0ff', 3));
    G.flow(Math.round(14 * (1 - .93 * f)), 7, (u, i) => [ex + 30 + u * (nx - ex - 70), ey + Math.sin(u * 7 + i) * 26], .3, (x, y) => G.dot(x, y, 5, '#ff5a5a', 5));
    G.swarm(Math.round(44 * (1 - .93 * f)), 5, nx - 100, ny - 80, 200, 160, (x, y) => G.dot(x, y, 5, '#ff5a5a', 4, .9), 6);
    // marks on the DNA that keep the cell from maturing
    c.save(); c.globalAlpha = 1 - .85 * f; for (let i = 0; i < 9; i++) { const a = i * .7 + 1, r = 22 + (i % 3) * 12; c.fillStyle = '#1a0a0a'; c.beginPath(); c.arc(nx + Math.cos(a) * r, ny + Math.sin(a) * r * .8, 5, 0, TAU); c.fill(); } c.restore();
    G.flow(kD < 1 ? 5 : 2, 8, u => [mix(200, ex + 16, ez(u)), mix(vy + 30, ey, ez(u))], .3, (x, y) => G.dot(x, y, 6, '#7af0a0', 6)); if (kD > .7) { G.dot(ex + 16, ey, 8, '#7af0a0', 8); cross(c, ex + 16, ey, 10, kD); }
    bar(G, 936, nar ? 250 : 230, 30, 130, 1 - .93 * f, '#ff5a5a', '2-HG');
    lab2(G, ex - 8, ey - 22, 'Mutant IDH enzyme turns normal fuel into 2-HG', 'Mutant IDH makes 2-HG', nar ? 180 : 170, nar ? 566 : 560, 1 - .5 * f);
    lab2(G, nx, ny - 40, '2-HG piles up and keeps the cell young and dividing', '2-HG keeps it growing', nar ? 700 : 700, nar ? 240 : 170, 1 - f);
    lab2(G, nx, ny - 40, 'With 2-HG gone the cell can mature: growth slows', 'Growth slows', nar ? 720 : 700, nar ? 240 : 170, G.k(5.6, 7));
    if (f > .85) pill(G, nar ? 900 : 915, (nar ? 250 : 230) + 156, nar ? '90% less' : 'over 90% less', '#8fe6ae', 13);
    lab2(G, ex + 16, ey, 'Vorasidenib enters the brain and blocks the enzyme', 'Vorasidenib blocks it', nar ? 660 : 650, nar ? 566 : 560, f);
  };

  // anti-amyloid antibody: it tags the plaque, microglia clear it; amyloid in the vessel wall can leak (ARIA)
  DR.abeta = (G, p, nar) => {
    const c = G.ctx, kT = G.k(1.4, 3.2), kM = G.k(2.6, 4.8), f = G.k(3.6, 7.4), kL = G.k(5.6, 7.4), vy = nar ? 176 : 138; G.bg('#1c1814', '#080705');
    G.glow(720, vy + 70, 120, '#6ab0ff', .5 * kL); G.tube(30, 970, vy, 30, {wt: 14});
    for (let i = 0; i < 16; i++) G.dot(650 + i * 9.5, vy + 30 + 7 + (i % 2) * 4, 4.5, '#e8a040', 0, 1 - .6 * f);
    G.flow(Math.round(8 * kL), 12, (u, i) => [660 + (i % 6) * 24, vy + 46 + u * 70], .3, (x, y, i, u) => G.dot(x, y, 4, '#8fd0ff', 3, 1 - u));
    G.flow(7, 11, (u, i) => [30 + u * 940, vy + (hsh(i) - .5) * 36], .07, (x, y, i) => G.rbc(x, y, 10, G.t + i));
    G.flow(10, 4, (u, i) => [30 + u * 940, vy + (hsh(i * 3) - .5) * 40], .06, (x, y, i) => Yab(c, x, y, '#8fd0ff', .95, i, .8));
    [[110, 520], [470, 540], [900, 520]].forEach((q, i) => { c.strokeStyle = '#8a6a8a'; c.lineWidth = 5; c.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a = j * 1.3 + i; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + Math.cos(a) * 50, q[1] + Math.sin(a) * 30 - 20, q[0] + Math.cos(a + .3) * 95, q[1] + Math.sin(a + .3) * 60 - 30); c.stroke(); } G.cell(q[0], q[1], 34, 30, {fill: '#b08aa8', edge: '#6a4a6a', seed: i + 1}); });
    const P = [[250, nar ? 400 : 380, 58], [585, nar ? 420 : 400, 70], [800, nar ? 386 : 360, 46]], s = 1 - .72 * f;
    P.forEach((q, i) => { for (let j = 0; j < 70; j++) { const a = hsh(j * 3 + i) * TAU, r = Math.sqrt(hsh(j * 7 + i * 3)) * q[2] * s; G.dot(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * .85, 5 + hsh(j) * 4, j % 5 ? '#e8a040' : '#b87020', 0, .9); }
      for (let j = 0; j < 5; j++) { const a = j * 1.26 + i, r = q[2] * s + 8; Yab(c, q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * .85, '#8fd0ff', kT, a + Math.PI / 2 + Math.PI, .9); }
      // a microglial cell moves in and eats
      const a0 = 2.4 + i * 1.9, d = mix(q[2] + 130, q[2] * s * .75 + 8, kM), mx = q[0] + Math.cos(a0) * d, my = q[1] + Math.sin(a0) * d * .8; c.strokeStyle = '#7fae8a'; c.lineWidth = 4; c.lineCap = 'round'; for (let j = 0; j < 7; j++) { const a = j * .9 + Math.sin(G.t * 1.5 + j) * .2; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(a) * 44, my + Math.sin(a) * 40); c.stroke(); }
      G.cell(mx, my, 24, 21, {fill: '#7fae8a', edge: '#3a6a4a', seed: i + 5, nr: .4}); for (let j = 0; j < Math.round(5 * f); j++) G.dot(mx + (hsh(j + i) - .5) * 22, my + (hsh(j * 3 + i) - .5) * 18, 3.5, '#e8a040'); });
    G.flow(Math.round(6 * (1 - kT)) + 1, 9, (u, i) => { const q = P[i % 3]; return [mix(q[0] - 60 + (i % 4) * 40, q[0], u), mix(vy + 44, q[1] - q[2] * s, u)]; }, .25, (x, y, i) => Yab(c, x, y, '#8fd0ff', .9, i, .8));
    bar(G, 40, nar ? 300 : 280, 30, 120, 1 - .72 * f, '#e8a040', 'Amyloid');
    lab2(G, P[0][0] + 20, P[0][1] - P[0][2] * s, 'The antibody sticks to the amyloid plaque', 'Antibody tags the plaque', nar ? 330 : 330, nar ? 290 : 250, kT);
    lab2(G, P[1][0] + Math.cos(4.3) * (P[1][2] * s * .75 + 8), P[1][1] + Math.sin(4.3) * (P[1][2] * s * .75 + 8) * .8, 'Microglia eat the tagged amyloid', 'Microglia clear it', nar ? 520 : 470, nar ? 566 : 566, kM);
    lab2(G, 720, vy + 40, 'Amyloid in vessel walls can leak as it is pulled out: ARIA on MRI', 'Vessel wall can leak: ARIA', nar ? 700 : 760, nar ? 290 : 250, kL);
  };

  // anti-CD20 antibody: B cells are removed, the attacks on myelin stop
  DR.cd20 = (G, p, nar) => {
    const c = G.ctx, kT = G.k(1.2, 2.8), f = G.k(3, 6.6), top = nar ? 150 : 110; G.bg('#141a22', '#06090d');
    c.fillStyle = 'rgba(120,24,34,.3)'; c.strokeStyle = '#b5555f'; c.lineWidth = 6; rr(c, 24, top, 440, 560 - top, 26); c.fill(); c.stroke();
    G.swarm(9, 4, 50, top + 20, 380, 540 - top - 40, (x, y, i) => G.rbc(x, y, 10, G.t + i, '#c8242c', .5), 8);
    const B = [[110, top + 80], [250, top + 60], [370, top + 120], [150, top + 210], [300, top + 240], [390, top + 330]];
    B.forEach((q, i) => { const a = 1 - f * (.9 + .1 * hsh(i)), x = q[0] + Math.sin(G.t * .8 + i) * 5, y = q[1] + Math.cos(G.t * .7 + i * 2) * 5; if (a < .04) return; c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd34a'; c.lineWidth = 3; for (let j = 0; j < 6; j++) { const q2 = j * TAU / 6 + i; c.beginPath(); c.moveTo(x + Math.cos(q2) * 28, y + Math.sin(q2) * 28); c.lineTo(x + Math.cos(q2) * 38, y + Math.sin(q2) * 38); c.stroke(); G.dot(x + Math.cos(q2) * 40, y + Math.sin(q2) * 40, 4, '#ffd34a'); }
      G.cell(x, y, 30, 29, {fill: '#7f8fe0', edge: '#3a4a9a', nr: .6, seed: i + 1}); for (let j = 0; j < 3; j++) { const q2 = (j * 2) * TAU / 6 + i; Yab(c, x + Math.cos(q2) * 54, y + Math.sin(q2) * 54, '#7af0e0', kT, q2 - Math.PI / 2, .85); } c.restore(); });
    [[90, top + 330], [230, top + 370], [320, top + 150]].forEach((q, i) => G.cell(q[0] + Math.sin(G.t * .6 + i) * 4, q[1], 22, 21, {fill: '#6ac08a', edge: '#2a6a4a', nr: .6, seed: i + 7}));
    G.flow(Math.round(7 * (1 - kT)), 6, (u, i) => [mix(-10, B[i % 6][0], u), mix(top - 30 + i * 30, B[i % 6][1] - 50, u)], .3, (x, y, i) => Yab(c, x, y, '#7af0e0', .9, i));
    // a nerve fiber with its myelin: one old scar, and attacks that die away
    const ay = nar ? 440 : 420; c.strokeStyle = '#e8d8a0'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(520, ay); c.lineTo(980, ay); c.stroke();
    for (let i = 0; i < 4; i++) { const x = 528 + i * 113, sc = i === 1; c.fillStyle = sc ? 'rgba(242,234,210,.35)' : '#f2ead2'; c.strokeStyle = '#a89a70'; c.lineWidth = 2; rr(c, x, ay - 34, 100, 68, 30); c.fill(); if (sc) c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); if (!sc) { c.strokeStyle = 'rgba(168,154,112,.5)'; c.lineWidth = 1.5; for (const d of [10, 20]) { rr(c, x + d * .6, ay - 34 + d * .55, 100 - d * 1.2, 68 - d * 1.1, 24); c.stroke(); } } }
    G.flow(Math.round(9 * (1 - f)), 12, (u, i) => [mix(470, 620 + (i % 4) * 90, u), mix(top + 60 + (i % 3) * 60, ay - 34, u)], .25, (x, y, i) => G.wbc(x, y, 12, .95, i % 2 ? '#b8c0f0' : '#b8e8c8'));
    G.glow(700, ay, 110, '#ff6a4a', .35 * (1 - f) * (.7 + .3 * G.pulse(1)));
    bar(G, 936, nar ? 220 : 200, 30, 120, 1 - .95 * f, '#ff8a5a', 'New|lesions');
    lab2(G, B[1][0] + 34, B[1][1] - 20, 'B cells carry the CD20 marker', 'B cells: CD20 marker', nar ? 250 : 250, nar ? 124 : 84, 1 - f);
    lab2(G, B[3][0], B[3][1], 'The antibody tags them and they are removed for months', 'Tagged and removed', nar ? 250 : 250, nar ? 574 : 574, f);
    lab2(G, 690, ay - 40, 'Far fewer attacks on myelin: almost no new lesions', 'Attacks on myelin stop', nar ? 730 : 740, nar ? 330 : 290, f);
    lab2(G, 528 + 113 + 50, ay + 30, 'Old scars stay, so it is started early', 'Old scars stay', nar ? 740 : 740, nar ? 530 : 510);
    lab2(G, 230, top + 370, 'T cells are spared', 'T cells stay', nar ? 250 : 250, nar ? 520 : 520, f);
  };

  // aspirin: the enzyme inside the platelet that makes thromboxane is switched off, so fewer platelets pile onto a cracked plaque
  DR.asa = (G, p, nar) => {
    const c = G.ctx, kP = G.k(.4, 2.4), kA = G.k(1.8, 3.2), f = G.k(2.8, 6.4), vy = nar ? 186 : 152, vr = 48, px = 640; G.bg('#1c1418', '#07060a');
    G.tube(30, 970, vy, vr, {wt: 12});
    // the plaque with a crack in its cap
    c.fillStyle = '#efe2c0'; c.beginPath(); c.moveTo(px - 150, vy + vr + 2); c.quadraticCurveTo(px, vy + vr - 62, px + 150, vy + vr + 2); c.closePath(); c.fill();
    c.fillStyle = '#e8b83a'; c.beginPath(); c.moveTo(px - 112, vy + vr + 2); c.quadraticCurveTo(px, vy + vr - 44, px + 112, vy + vr + 2); c.closePath(); c.fill();
    c.strokeStyle = '#5a1418'; c.lineWidth = 3; c.beginPath(); c.moveTo(px - 8, vy + vr - 31); c.lineTo(px + 2, vy + vr - 20); c.lineTo(px - 4, vy + vr - 10); c.stroke();
    G.flow(8, 11, (u, i) => { const x = 30 + u * 940, yo = hsh(i * 3.7) * 60 - 34; return [x, vy + Math.min(yo, vr - 44 * Math.exp(-(((x - px) / 100) ** 2)) - 14)]; }, .08, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    G.flow(12, 5, (u, i) => { const x = 30 + u * 940, yo = hsh(i * 5.1) * 66 - 36; return [x, vy + Math.min(yo, vr - 44 * Math.exp(-(((x - px) / 100) ** 2)) - 12)]; }, .07, (x, y) => G.platelet(x, y, 7, .15 * (1 - f)));
    const nP = Math.round(5 + 13 * kP * (1 - .6 * f)); for (let i = 0; i < nP; i++) { const a = hsh(i * 3 + 2) * Math.PI, r = Math.sqrt(hsh(i * 7 + 1)) * (16 + i * 2.2); G.platelet(px - 4 + Math.cos(a) * r * 1.5, vy + vr - 34 - Math.sin(a) * r * .8, 7.5, .9 * (1 - .7 * f)); }
    G.flow(Math.round(12 * kP * (1 - f)), 9, (u, i) => { const a = Math.PI * (1.1 + hsh(i) * .8); return [px + Math.cos(a) * u * 150, vy + vr - 36 + Math.sin(a) * u * 60]; }, .5, (x, y, i, u) => G.dot(x, y, 3.5, '#ff9a3a', 5, 1 - u));
    // one platelet, enlarged: the enzyme, its thromboxane, and aspirin going in
    const bx = 280, by = nar ? 440 : 420; G.cell(bx, by, 190, 104, {fill: '#d9c088', edge: '#8a6a2a', nuc: false, wob: .05});
    for (let i = 0; i < 9; i++) G.dot(bx - 140 + hsh(i * 3) * 280, by - 60 + hsh(i * 5 + 2) * 120, 7, '#a06a9a', 0, .7);
    const ex = bx - 40, ey = by; enz(c, ex, ey, 32, '#d8a0d8', 0, .2 + .4 * (1 - kA));
    G.flow(Math.round(10 * (1 - .95 * f)), 6, (u, i) => [ex + 34 + u * 190, ey + (hsh(i) - .5) * 70 * u], .35, (x, y) => G.dot(x, y, 5, '#ff9a3a', 5));
    const ax = mix(30, ex + 16, ez(kA)), ay = mix(by + 120, ey, ez(kA)); badge(G, ax, ay, 'A', '#f2f2f2', 11); if (kA > .8) cross(c, ex + 16, ey, 13, kA);
    bar(G, nar ? 936 : 940, nar ? 420 : 400, 30, 120, 1 - .95 * f, '#ff9a3a', 'Thrombo-|xane');
    lab2(G, px - 4, vy + vr - 50, 'Cracked plaque: platelets stick and call for more with thromboxane', 'Platelets pile on the plaque', nar ? 620 : 600, nar ? 292 : 262, 1 - .6 * f);
    lab2(G, ex, ey, 'Aspirin switches off the enzyme that makes thromboxane, for the life of the platelet', 'Aspirin blocks this enzyme', nar ? 330 : 360, nar ? 566 : 562, kA);
    lab2(G, px + 30, vy + vr - 30, 'Fewer platelets join: the clot stops growing', 'The clot stops growing', nar ? 700 : 760, nar ? 350 : 310, f);
    G.text(bx + 60, by - 122, 'One platelet, enlarged', {fs: 14 * tk(G), col: '#d9c9a0', w: 600, raw: 1});
  };

  // clot prevention in a weak leg: sleeves squeeze the calf in turn and push the pooled blood up past the valves
  DR.dvt = (G, p, nar) => {
    const c = G.ctx, kC = G.k(.8, 2.4), kP = G.k(2.6, 3.6), kW = G.k(3.4, 5), vy = nar ? 380 : 350, x0 = 60, x1 = 940; G.bg('#161a22', '#06080c');
    const wave = (G.t * .45) % 1, CH = [0, 1, 2].map(j => ({a: x0 + 60 + j * 268, b: x0 + 60 + j * 268 + 246, on: kP * ez(cl(1 - Math.abs(wave - (.2 + j * .25)) / .2))}));
    const sq = x => CH.reduce((m, h) => Math.max(m, h.on * ez(cl(Math.min(x - h.a, h.b - x) / 50))), 0), R = x => 27 - 13 * sq(x);
    // the calf cut lengthwise: skin, fat, muscle, the bone above, the deep vein in the middle
    const bulge = x => Math.sin(cl((x - x0) / (x1 - x0)) * Math.PI), tp = x => vy - 130 - 30 * bulge(x) + 10 * sq(x), bt = x => vy + 112 + 54 * bulge(x) - 10 * sq(x);
    const shape = d => { c.beginPath(); for (let x = x0; x <= x1; x += 10) x === x0 ? c.moveTo(x, tp(x) + d) : c.lineTo(x, tp(x) + d); for (let x = x1; x >= x0; x -= 10) c.lineTo(x, bt(x) - d); c.closePath(); };
    c.fillStyle = '#ecd9a0'; shape(0); c.fill(); c.save(); shape(0); c.clip(); c.strokeStyle = SKIN; c.lineWidth = 14; shape(0); c.stroke(); c.strokeStyle = SKIND; c.lineWidth = 3; shape(0); c.stroke();
    const mg = c.createLinearGradient(0, vy - 150, 0, vy + 170); mg.addColorStop(0, '#b85858'); mg.addColorStop(.5, '#a04248'); mg.addColorStop(1, '#7c3038'); c.fillStyle = mg; shape(17); c.fill();
    shape(17); c.clip(); c.strokeStyle = 'rgba(70,14,24,.32)'; c.lineWidth = 1.6; for (let k = -6; k < 12; k++) { c.beginPath(); for (let x = x0; x <= x1; x += 20) { const y = vy - 110 + k * 22 + (k < 5 ? -1 : 1) * bulge(x) * (6 + Math.abs(k - 5) * 5); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    const bg = c.createLinearGradient(0, vy - 124, 0, vy - 80); bg.addColorStop(0, '#f4efe0'); bg.addColorStop(.5, '#e2d7bd'); bg.addColorStop(1, '#cbbd9c'); c.fillStyle = bg; c.strokeStyle = '#a89878'; c.lineWidth = 2; c.beginPath(); for (let x = x0 - 10; x <= x1 + 10; x += 10) { const y = tp(x) + 34; x === x0 - 10 ? c.moveTo(x, y) : c.lineTo(x, y); } for (let x = x1 + 10; x >= x0 - 10; x -= 10) c.lineTo(x, tp(x) + 72); c.closePath(); c.fill(); c.stroke(); c.restore();
    // the deep vein, squeezed under an inflated chamber, with its valves
    const vg = c.createLinearGradient(0, vy - 28, 0, vy + 28); vg.addColorStop(0, '#5a2a52'); vg.addColorStop(.5, '#3a1436'); vg.addColorStop(1, '#4a2046'); c.fillStyle = vg; c.beginPath(); for (let x = x0; x <= x1; x += 8) x === x0 ? c.moveTo(x, vy - R(x)) : c.lineTo(x, vy - R(x)); for (let x = x1; x >= x0; x -= 8) c.lineTo(x, vy + R(x)); c.closePath(); c.fill(); c.strokeStyle = '#8a9ae0'; c.lineWidth = 4; c.stroke();
    const VX = [x0 + 190, x0 + 458, x0 + 726]; VX.forEach((x, j) => { const push = CH[j].on, open = Math.max(.1, kP ? push : .28), r = R(x); c.strokeStyle = '#d8dcff'; c.lineWidth = 3.5; c.lineCap = 'round'; for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(x, vy + sgn * r); c.quadraticCurveTo(x + 10, vy + sgn * r * (.35 + .55 * open), x + 34, vy + sgn * r * (.06 + .72 * open)); c.stroke(); } });
    const cells = (n, sp, a, seed) => G.flow(n, seed, (u, i) => { const x = x0 + u * (x1 - x0); return [x, vy + (hsh(i * 3 + seed) - .5) * R(x) * 1.3]; }, sp, (x, y, i) => G.rbc(x, y, 8, G.t + i, '#8a2a4a', a));
    cells(20, .012, 1 - kP, 4); cells(20, .2, kP, 9);
    // a clot starting in the pocket behind a valve, washed away once the blood moves
    const ca = kC * (1 - kW); if (ca > .03) { c.save(); c.globalAlpha = ca; c.fillStyle = '#2a060c'; c.beginPath(); c.ellipse(VX[1] + 16, vy + R(VX[1]) - 8, 16 * kC, 8 * kC, -.3, 0, TAU); c.fill(); c.restore(); }
    // the sleeve: three chambers that fill one after another from the ankle up
    CH.forEach((h, j) => { for (const top of [1, 0]) { const hh = 20 + 16 * h.on; c.fillStyle = G.mix('#3d566e', '#7fb8ea', h.on); c.strokeStyle = '#a8c8e8'; c.lineWidth = 2; c.beginPath(); for (let x = h.a; x <= h.b; x += 10) { const y = top ? tp(x) - 4 : bt(x) + 4; x === h.a ? c.moveTo(x, y) : c.lineTo(x, y); } for (let x = h.b; x >= h.a; x -= 10) c.lineTo(x, top ? tp(x) - 4 - hh : bt(x) + 4 + hh); c.closePath(); c.globalAlpha = .35 + .65 * kP; c.fill(); c.stroke(); c.globalAlpha = 1; } });
    CH.forEach(h => { if (h.on > .25) for (let i = 0; i < 3; i++) { const x = h.b + 16 + i * 16; c.strokeStyle = G.rgba('#8fd0ff', h.on * (1 - i * .28)); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 6, vy - 8); c.lineTo(x, vy); c.lineTo(x - 6, vy + 8); c.stroke(); } });
    bar(G, 950, nar ? 150 : 110, 26, 90, .1 + .85 * kP, '#8fd0ff', 'Flow');
    G.text(x0 + 6, bt(x0) + 62, 'Ankle', {fs: 14 * tk(G), col: '#b9c8d4', al: 'left', raw: 1}); G.text(x1 - 6, bt(x1) + 62, 'Knee', {fs: 14 * tk(G), col: '#b9c8d4', al: 'right', raw: 1});
    lab2(G, VX[1] + 16, vy + R(VX[1]) - 8, 'A weak leg does not pump: blood pools behind the valves and starts to clot', 'Blood pools and clots', nar ? 480 : 480, nar ? 566 : 566, 1 - kP);
    lab2(G, CH[0].a + 120, tp(CH[0].a + 120) - 20, 'Sleeves squeeze the calf in turn, from the ankle up', 'Sleeves squeeze in turn', nar ? 300 : 300, nar ? 130 : 96, kP);
    lab2(G, VX[2] + 20, vy - R(VX[2]) * .4, 'Valves let the blood go up only', 'Valves: one way up', nar ? 660 : 700, nar ? 566 : 566, kP);
  };

  // the teratoma behind anti-NMDA receptor encephalitis: its nerve tissue starts the antibody, removing it stops the supply
  DR.terat = (G, p, nar) => {
    const c = G.ctx, kAb = G.k(1, 3), f = G.k(3.8, 6.6), tx = 210, ty = nar ? 380 : 350, my = nar ? 470 : 450; G.bg('#1a161c', '#070609');
    // the teratoma: fat, hair, a tooth and a patch of nerve tissue
    c.save(); c.globalAlpha = 1 - .82 * f; G.cell(tx, ty, 160, 136, {fill: '#c9a58a', edge: '#7a5a3a', nuc: false, wob: .05});
    for (let i = 0; i < 6; i++) G.dot(tx - 90 + hsh(i * 3) * 90, ty + 10 + hsh(i * 5) * 80, 16, '#f0d878', 0, .9);
    c.strokeStyle = '#3a2a20'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(tx - 100 + i * 12, ty - 70); c.bezierCurveTo(tx - 80 + i * 14, ty - 20, tx - 120 + i * 10, ty - 10, tx - 70 + i * 12, ty + 20); c.stroke(); }
    c.fillStyle = '#f7f3e6'; c.strokeStyle = '#b9ad94'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(tx + 10, ty + 50); c.quadraticCurveTo(tx + 30, ty + 30, tx + 50, ty + 50); c.lineTo(tx + 44, ty + 96); c.lineTo(tx + 30, ty + 70); c.lineTo(tx + 16, ty + 96); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e8a9b6'; c.strokeStyle = '#a85a70'; c.lineWidth = 2; c.beginPath(); c.ellipse(tx + 60, ty - 50, 64, 44, .2, 0, TAU); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) G.channel(tx + 22 + i * 38, ty - 60 + i * 6, {col: '#4aa8d8', open: .6, h: 26, w: 26});
    c.restore(); if (f > .3) { c.save(); c.globalAlpha = f; c.strokeStyle = '#8fd0ff'; c.lineWidth = 2.5; c.setLineDash([8, 8]); c.beginPath(); c.ellipse(tx, ty, 166, 142, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.restore(); }
    // an immune cell meets the nerve tissue and makes the antibody
    const bx = 430, by = nar ? 280 : 240; G.cell(bx, by, 34, 32, {fill: '#7f8fe0', edge: '#3a4a9a', nr: .6, seed: 3, alpha: 1 - .5 * f});
    G.flow(Math.round(12 * kAb * (1 - .85 * f)), 5, (u, i) => [mix(bx + 30, 620 + (i % 5) * 70, u), mix(by, my - 40, u) - Math.sin(u * Math.PI) * 60], .22, (x, y, i) => Yab(c, x, y, '#ff6a7a', .95, i));
    // a synapse in the brain: the antibody caps the receptors and they are pulled inside
    G.membrane(560, my, 980, my, {}); const cap = kAb * (1 - .8 * f);
    for (let i = 0; i < 5; i++) { const x = 620 + i * 72, hit = i < Math.round(5 * cap); G.channel(x, my + (hit ? 18 : 0), {col: '#4aa8d8', open: hit ? .05 : .7 + .3 * Math.sin(G.t * 3 + i), alpha: hit ? .55 : 1}); if (hit) Yab(c, x, my - 30, '#ff6a7a', 1, Math.PI); else G.flow(2, i + 3, u => [x, my - 60 + u * 110], .6, (xx, yy) => G.dot(xx, yy, 3.5, '#ffe066', 3)); }
    bar(G, 940, nar ? 250 : 200, 30, 120, kAb * (1 - .8 * f), '#ff6a7a', 'Antibody');
    lab2(G, tx + 60, ty - 50, 'Teratoma: it holds nerve tissue with NMDA receptors', 'Tumor with nerve tissue', nar ? 250 : 240, nar ? 150 : 110, 1 - f);
    lab2(G, tx, ty, 'Tumor removed: the trigger is gone', 'Tumor removed', nar ? 250 : 240, nar ? 150 : 110, f);
    lab2(G, bx, by, 'Immune cells make an antibody against those receptors', 'Antibody is made', nar ? 560 : 560, nar ? 204 : 150, kAb * (1 - f));
    lab2(G, 620 + 72, my - 30, 'In the brain the antibody caps the same receptors and they are pulled inside', 'Brain receptors capped', nar ? 700 : 660, nar ? 566 : 562, cap);
    lab2(G, 620 + 72 * 3, my, 'Receptors return as the antibody falls', 'Receptors return', nar ? 740 : 780, nar ? 350 : 330, G.k(5.4, 6.8));
  };

  A.t_drug = (G, p) => { const nar = (G.fk || 1) > 1.3, f = DR[p.m]; if (!f) { const g = window.CaseWalk && window.CaseWalk.anims.tx_generic; if (g) g(G, p); return; }
    f(G, p, nar); if (G.lab) { G.title(p.tt || p.title || ''); if (p.sub) note(G, 500, nar ? 66 : 50, p.sub, '#ffe9a8'); } };

  if (!reg()) { const t = setInterval(() => { if (reg()) clearInterval(t); }, 300); }
})();
