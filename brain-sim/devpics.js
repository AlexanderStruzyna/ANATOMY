// Drawn close-ups for the brain devices (devwalk.js), 1000 x 600. Each one draws the state s it is given and returns the points that can carry a name.
(() => {
  'use strict'; if (!window.DEVWALK) return;
  const P = window.DEVWALK.PIC, {cl, ez} = window.DEVWALK.util, TAU = Math.PI * 2, hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mixp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const stroke = (c, pts, w, col, a = 1) => { c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); };
  // points of a smooth curve through the given points
  const curve = (Q, n = 14) => { const o = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d = Q[Math.min(Q.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); o.push([f(0), f(1)]); } } o.push(Q[Q.length - 1]); return o; };
  const csfCol = (G, s) => G.mix(G.mix('#8fd0f4', '#c9282f', cl(s.red || 0)), '#d8cf86', cl(s.cloud || 0));
  // clear silicone tube with whatever is in it. flow 0..1 moves beads toward the end of pts
  function tube(G, pts, w, s, o = {}) {
    const c = G.ctx, col = csfCol(G, s); stroke(c, pts, w + 5, 'rgba(4,8,12,.55)'); stroke(c, pts, w, '#e6eef2'); stroke(c, pts, w * .62, G.mix(col, '#0c2536', .42)); stroke(c, pts, w * .16, 'rgba(255,255,255,.75)');
    if (o.flow > .01) G.flow(o.n || 12, o.seed || 3, u => G.along(pts, u), .1 + .22 * cl(o.flow), (x, y, i) => { G.dot(x, y, w * .19, G.mix(col, '#ffffff', .35)); if ((s.red || 0) > .35 && i % 3 === 0) G.rbc(x + 2, y, w * .24, i); });
  }
  // the heartbeat on the pressure trace: P1, P2, P3. amp 0 = flat, p2 = how high the second peak stands, soft = rounded by air
  const icp = (G, amp, p2, soft) => u => { const ph = ((u * 4 + G.t * 1.05) % 1 + 1) % 1, g = (m, w, a) => a * Math.exp(-((ph - m) ** 2) / (w * (1 + soft * 5))); return .1 + amp * (g(.14, .0022, 1) + g(.32, .0045, p2) + g(.5, .006, .42)) + Math.sin(u * 5 + G.t * 1.4) * .03 * amp; };
  function monitor(G, x, y, w, h, s) {
    G.later(() => { const c = G.ctx, big = (G.fk || 1) > 1.15; c.save(); c.fillStyle = '#04080b'; c.strokeStyle = '#4a6474'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill(); c.stroke(); c.restore();
      const bad = Math.round(s.shown) > 22, col = bad ? '#ff8a7a' : '#ffd86a'; G.text(x + 14, y + (big ? 26 : 20), 'ICP on the monitor', {fs: big ? 21 : 15, al: 'left', col: '#a9bcc8', raw: 1}); G.text(x + w - 14, y + (big ? 62 : 26), Math.round(s.shown) + ' mmHg', {fs: big ? 30 : 25, al: 'right', w: 800, col, raw: 1});
      G.wave(x + 14, y + h - 16, w - 28, h - (big ? 112 : 88), icp(G, s.wave, cl(.5 + (s.icp - 8) / 26, .5, 1.25), s.soft || 0), col, 3); });
    return [x + w * .55, y + h - 20, y + h + 16];
  }

  // a lumbar drain is judged by how much fluid leaves in an hour
  function volume(G, x, y, w, h, s) {
    G.later(() => { const c = G.ctx, big = (G.fk || 1) > 1.15, v = Math.round(s.rate), bad = v > 20 || v < 2, col = bad ? '#ff8a7a' : '#8fd0f4'; c.save(); c.fillStyle = '#04080b'; c.strokeStyle = '#4a6474'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill(); c.stroke();
      G.text(x + 14, y + 24, 'Drained this hour', {fs: big ? 21 : 15, al: 'left', col: '#a9bcc8', raw: 1}); G.text(x + w - 14, y + (big ? 60 : 32), v + ' mL', {fs: 30, al: 'right', w: 800, col, raw: 1}); const X = x + 16, W2 = w - 32, Y = y + h - 40; c.fillStyle = '#16232d'; c.fillRect(X, Y, W2, 16); c.fillStyle = 'rgba(95,224,138,.35)'; c.fillRect(X + W2 * 5 / 40, Y, W2 * 10 / 40, 16); c.fillStyle = col; c.fillRect(X, Y + 4, W2 * cl(s.rate / 40), 8); c.restore();
      G.text(X + W2 * 10 / 40, Y + 28, 'often ordered: 5 to 15', {fs: big ? 17 : 13, col: '#8ff0b4', raw: 1}); });
    return [x + w * .5, y + h - 4, y + h + 14];
  }

  // ---------------------------------------------------------------- 1. the tip of the catheter in the ventricle, large
  P.tip = (G, s) => {
    const c = G.ctx, col = csfCol(G, s); G.bg('#e2a7a4', '#b9767c'); G.tissue(0, 0, 1000, 600, '#e4aaa4', 5, 260, .8);
    for (let i = 0; i < 26; i++) { const x = hash(i) * 1000, y = hash(i + 50) * 600; G.cell(x, y, 13, 11, {fill: '#d99aa6', edge: '#8e4a5e', org: 2, seed: i, nr: .4}); }
    const R = -.3, T = [560, 470], pull = s.pull || 0, on = f => { c.save(); c.translate(T[0], T[1]); c.rotate(R); f(); c.restore(); }, W2 = (x, y) => [T[0] + x * Math.cos(R) - y * Math.sin(R), T[1] + x * Math.sin(R) + y * Math.cos(R)];
    const k = s.col || 0, v = cl(s.vent, .5, 2.2), rx = (170 + 105 * v) * (1 - k) + 62 * k, ry = (150 + 60 * v) * (1 - k) + 215 * k, cy = -170 * (1 - k) + -165 * k;
    const side = (n = 64) => Array.from({length: n}, (q, i) => { const a = i / n * TAU, w = 1 + .05 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 5) + .012 * Math.sin(G.t * 6.6 + a); return [Math.cos(a) * rx * w * (1 + (1 - k) * .16 * Math.sin(a)), cy + Math.sin(a) * ry * w]; });
    // the fluid space with its lining cells
    const S = side(); on(() => { c.beginPath(); S.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); const g = c.createRadialGradient(0, cy, 20, 0, cy, Math.max(rx, ry)); g.addColorStop(0, G.mix('#2f6d96', col, .35)); g.addColorStop(1, G.mix('#123850', col, .16)); c.fillStyle = g; c.fill(); c.strokeStyle = '#f5cbc2'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#a65a68'; c.lineWidth = 2; c.stroke();
      S.forEach((p, i) => { c.fillStyle = '#6d4a8c'; c.beginPath(); c.arc(p[0], p[1], 3.6, 0, TAU); c.fill(); if (k < .6) { const l = Math.hypot(p[0], p[1] - cy), nx = -p[0] / l, ny = -(p[1] - cy) / l; c.strokeStyle = 'rgba(255,226,216,.7)'; c.lineWidth = 1.6; for (const j of [-4, 0, 4]) { c.beginPath(); c.moveTo(p[0] + nx * 8 - ny * j, p[1] + ny * 8 + nx * j); c.lineTo(p[0] + nx * 17 - ny * j + Math.sin(G.t * 5 + i) * 4, p[1] + ny * 17 + nx * j); c.stroke(); } } });
      c.save(); c.beginPath(); S.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); G.swarm(26, 9, -rx, cy - ry, 2 * rx, 2 * ry, (x, y, i) => G.dot(x, y, 3, G.mix(col, '#ffffff', .4), 0, .6), 16);
      if (s.red > .2) G.swarm(Math.round(34 * s.red), 21, -rx, cy - ry, 2 * rx, 2 * ry, (x, y, i) => G.rbc(x, y, 11, i + G.t * .3), 12);
      if (s.inf > .03) { G.swarm(Math.round(30 * s.inf), 31, -rx, cy - ry, 2 * rx, 2 * ry, (x, y, i) => G.germ(x, y, 8, i, '#b7d14a', 0, true), 14); G.swarm(Math.round(9 * cl(s.wbc ?? s.inf)), 41, -rx, cy - ry, 2 * rx, 2 * ry, (x, y) => G.wbc(x, y, 23), 18); }
      c.restore(); });
    // the catheter: clear wall, a row of holes on each side, blue-black end mark
    const up = -pull * 215, w = 47, holes = [-52, -96, -140, -184, -228], body = () => { c.beginPath(); c.moveTo(-w, -900); c.lineTo(-w, -w + up); c.arc(0, -w + up, w, Math.PI, 0, true); c.lineTo(w, -900); c.closePath(); };
    on(() => { body(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#aebfca'); g.addColorStop(.18, '#f7fbfd'); g.addColorStop(.8, '#d4e0e7'); g.addColorStop(1, '#8b9daa'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4c5f6d'; c.lineWidth = 2; c.stroke();
      const inn = w * .64; c.beginPath(); c.moveTo(-inn, -900); c.lineTo(-inn, -w + up); c.arc(0, -w + up, inn, Math.PI, 0, true); c.lineTo(inn, -900); c.closePath(); c.fillStyle = G.mix('#1d5273', col, .4); c.fill(); c.save(); c.clip();
      const f = s.drip || 0; if (f > .01) G.flow(18, 5, u => [Math.sin(u * 23) * inn * .5, up - 60 - u * 560], .1 + .25 * f, (x, y, i) => { G.dot(x, y, 6, G.mix(col, '#ffffff', .4)); if (s.red > .35 && i % 2) G.rbc(x + 5, y + 8, 10, i); });
      if (s.flush > .02) G.flow(16, 8, u => [Math.sin(u * 19) * inn * .4, -560 + u * (510 + up)], .3, (x, y) => G.dot(x, y, 7, '#f3fbff', 0, s.flush));
      c.restore();
      for (let i = 0; i < holes.length; i++) for (const q of [-1, 1]) { const y = holes[i] + up + (q > 0 ? 20 : 0); c.fillStyle = '#0d3146'; c.beginPath(); c.ellipse(q * (w - 8), y, 11, 14, 0, 0, TAU); c.fill(); c.strokeStyle = '#f7fbfd'; c.lineWidth = 2.5; c.stroke();
        if (f > .01 && !(k > .5)) for (let j = 0; j < 2; j++) { const u = (G.t * (.35 + f * .4) + hash(i * 3 + q + j * 9)) % 1, d = 78 * (1 - u); G.dot(q * (w - 6 + d), y + Math.sin(u * 5 + i) * 7, 4.5, G.mix(col, '#ffffff', .4), 0, cl(u * 4)); } }
      if (s.clot > .02) { const z = s.clot; for (let i = 0; i < 6; i++) G.clot(Math.sin(i * 2) * 5, up - 52 - i * 37, inn * 1.02, 27, cl(z * 1.9 - i * .15), i + 2); G.clot(-w - 4, up - 100, 40, 62, cl(z * 1.4 - .3), 4); G.clot(w + 4, up - 170, 36, 72, cl(z * 1.4 - .4), 7); G.clot(6, up + 4, 58, 30, cl(z * 1.4 - .4), 9); }
      if (s.tpa > .02) { G.flow(16, 14, u => [Math.sin(u * 17) * inn * .4, -560 + u * (540 + up)], .22, (x, y) => G.dot(x, y, 7, '#7af0a0', 8, s.tpa)); }
      if (s.inf > .03) for (let i = 0; i < 46 * s.inf; i++) { const q = i % 2 ? 1 : -1, y = up - 30 - hash(i) * 470; G.germ(q * (w + 5 + hash(i + 7) * 13), y, 7.5, i, '#b7d14a', 0, true); } });
    if (s.sal != null && s.sal > .02) { c.save(); c.globalAlpha *= .9; c.restore(); }
    return {tip: W2(0, up - 14), hole: W2(-w + 8, up - 140), hole2: W2(w - 8, up - 164), lumen: W2(0, up - 250), wall: W2(rx * .92, cy + ry * .3), wall2: W2(-rx * .94, cy + ry * .1), csf: W2(-rx * .55, cy + ry * .55), clot: W2(-w - 14, up - 100), clot2: W2(0, up - 130), brain: [900, 110], germ: W2(w + 14, up - 240), wbc: W2(rx * .6, cy + ry * .5)};
  };

  // ---------------------------------------------------------------- 2. from the scalp down to the brain, cut open
  P.entry = (G, s) => {
    const c = G.ctx, X = 400, Y = {skin: 96, bone: 210, dura: 312, csf: 322, cor: 346, wm: 446}; G.bg('#13202a', '#060a0e');
    // brain, fluid, dura
    c.fillStyle = '#e9c4ba'; c.fillRect(0, Y.wm - 30, 1000, 200); G.tissue(0, Y.wm - 40, 1000, 200, '#ecc8bd', 7, 130, .8); c.fillStyle = '#3f6f9c'; c.fillRect(0, Y.dura, 1000, 60);
    c.save(); c.beginPath(); c.moveTo(0, 620); c.lineTo(0, Y.cor); for (let x = 0; x <= 1000; x += 10) { const f = Math.abs(((x + 95) % 330) - 165) < 16 ? 74 * (1 - Math.abs(((x + 95) % 330) - 165) / 16) : 0; c.lineTo(x, Y.cor + f + Math.sin(x / 70) * 4 + Math.sin(G.t * 6.6) * 1.2); } c.lineTo(1000, Y.wm); for (let x = 1000; x >= 0; x -= 20) c.lineTo(x, Y.wm + Math.sin(x / 105) * 20); c.closePath(); c.clip(); c.fillStyle = '#cf808c'; c.fillRect(0, 320, 1000, 200); G.tissue(0, 330, 1000, 150, '#d28490', 13, 160, .9); for (let i = 0; i < 40; i++) G.cell(hash(i) * 1000, 372 + hash(i + 30) * 70, 9, 11, {fill: '#c06a80', edge: '#6e2c44', org: 0, seed: i, nr: .45}); c.restore();
    // bone in its three layers
    G.compact(0, Y.bone, 1000, 26, {seed: 2}); G.spongy(0, Y.bone + 26, 1000, 50, {d: 24, fat: .3}); G.compact(0, Y.bone + 76, 1000, 24, {seed: 5}); c.fillStyle = '#d9c3b4'; c.fillRect(0, Y.dura - 3, 1000, 12); c.strokeStyle = '#8d6d62'; c.lineWidth = 1.5; c.strokeRect(-4, Y.dura - 3, 1008, 12);
    c.save(); c.translate(0, Y.skin); G.skin(0, Y.bone - Y.skin, {hair: 0}); c.restore();
    const A = {scalp: [265, 140], bone: [265, 262], dura: [300, Y.dura + 3], csf: [700, Y.dura + 22], cortex: [700, 392], white: [700, 540]};
    // the cut in the scalp and the hole in the bone
    if (s.inc > .02) { const w = 34 * s.inc; c.fillStyle = '#2a0c0e'; c.beginPath(); c.moveTo(X - w, Y.skin - 2); c.quadraticCurveTo(X - w * .55, 160, X - w * .8, Y.bone); c.lineTo(X + w * .8, Y.bone); c.quadraticCurveTo(X + w * .55, 160, X + w, Y.skin - 2); c.fill(); c.strokeStyle = '#8c2028'; c.lineWidth = 3; c.stroke(); }
    const dp = cl(s.hole || 0); if (dp > .01) { c.fillStyle = '#1c1210'; c.fillRect(X - 25, Y.bone - 1, 50, 101 * dp + 1); c.strokeStyle = '#8a5a3c'; c.lineWidth = 2; c.strokeRect(X - 25, Y.bone - 1, 50, 101 * dp + 1); A.hole = [X - 25, 262]; }
    if (s.nick > .3) { c.fillStyle = '#3f6f9c'; c.fillRect(X - 17, Y.dura - 5, 34, 17); }
    if (s.drill > .02) { const y = Y.bone + 101 * dp, h = 300; c.save(); c.globalAlpha *= cl(s.drill * 3); const g = c.createLinearGradient(X - 22, 0, X + 22, 0); g.addColorStop(0, '#59646e'); g.addColorStop(.35, '#f2f6f9'); g.addColorStop(1, '#6b7782'); c.fillStyle = g; c.beginPath(); c.moveTo(X - 21, y - h); c.lineTo(X - 21, y - 16); c.lineTo(X, y); c.lineTo(X + 21, y - 16); c.lineTo(X + 21, y - h); c.fill(); c.save(); c.clip(); c.strokeStyle = '#3c4650'; c.lineWidth = 6; for (let i = -1; i < 13; i++) { const q = y - h + i * 28 + (G.t * 90) % 28; c.beginPath(); c.moveTo(X - 24, q); c.lineTo(X + 24, q + 22); c.stroke(); } c.restore(); c.fillStyle = '#2d3a45'; c.fillRect(X - 34, y - h - 40, 68, 90);
      for (let i = 0; i < 16; i++) { const u = (G.t * .9 + hash(i)) % 1; G.dot(X + (hash(i + 4) - .5) * 120 * u, Y.bone - 90 * Math.sin(u * 2.6) * hash(i + 9), 3, '#efe0bf', 0, 1 - u); } c.restore(); A.drill = [X + 20, y - 120]; }
    // blood along the track
    if (s.bleed > .02) { G.clot(X + 18, 470, 105, 92, cl(s.bleed), 5); G.clot(X - 22, 395, 46, 60, cl(s.bleed * 1.3 - .3), 8); A.bleed = [X + 90, 490]; }
    // the catheter: straight up while it goes in, later bent under the scalp and out through its own small hole
    const ins = cl(s.ins ?? 1), pull = s.pull || 0, bot = Y.dura + 12 + (620 - Y.dura) * ins - pull * 100, EX = 730, tun = cl(s.tun ?? 1);
    if (ins > .01) { const down = [X, Math.max(Y.dura - 40, bot)], pth = tun < .02 ? [[X, -20], down] : curve([[EX + 90 + pull * 60, -20], [EX + 40 + pull * 30, 40], [EX, Y.skin + 10], [EX - 60, 172], [EX - 130, 188], [X + 80, 186], [X + 14, 200], [X, 250], [X, 330], down].slice().reverse()).reverse();
      let q = pth; if (tun >= .02 && tun < .98) { const m = cl(tun), n = Math.max(2, Math.round(pth.length * m)); q = pth.slice(pth.length - n); }
      tube(G, tun < .02 ? q.slice().reverse() : q.slice().reverse(), 30, s, {flow: s.drip, n: 16}); if (s.sty > .05) { stroke(c, [[X, -20], [X, bot - 8]], 7, '#8d99a4', s.sty); stroke(c, [[X, -20], [X, bot - 8]], 2, '#fff', s.sty); A.sty = [X, 60]; }
      for (let i = 0; i < 6; i++) { const y = bot - 26 - i * 24; if (y > Y.dura + 20 && y < 600) { c.fillStyle = '#0d3146'; c.beginPath(); c.ellipse(X + (i % 2 ? 12 : -12), y, 4, 6, 0, 0, TAU); c.fill(); } }
      A.cath = [X, 430]; if (tun > .9) { A.tunnel = [X + 170, 187]; A.exit = [EX + 6, Y.skin + 4]; A.mark = [EX + 36 + pull * 30, 46]; }
      if (tun > .5) for (let i = 0; i < 4; i++) stroke(c, [[EX + 24 + i * 9 + pull * 26, 62 - i * 14], [EX + 48 + i * 9 + pull * 26, 68 - i * 14]], 4, '#1c232b', cl(tun * 2 - 1)); }
    // stitches
    if (s.stitch > .05) { for (const x of [X - 13, X + 3, X + 17]) stroke(c, [[x - 9, Y.skin - 7], [x + 9, Y.skin + 9]], 4, '#20303e', s.stitch); stroke(c, curve([[EX - 24, Y.skin + 6], [EX - 12, Y.skin - 20], [EX + 22, Y.skin - 20], [EX + 32, Y.skin + 6]]), 4, '#20303e', s.stitch); A.stitch = [EX + 28, Y.skin - 10]; }
    if (s.dress > .05) { c.save(); c.globalAlpha *= s.dress * .75; c.fillStyle = G.mix('#f4f7f9', '#86bfe0', cl(s.leak || 0) * .7); c.beginPath(); c.roundRect(EX - 120, Y.skin - 20, 230, 22, 8); c.fill(); c.restore(); A.dress = [EX - 90, Y.skin - 10]; }
    if (s.leak > .03) { const Q = curve([[X - 20, 345], [X - 21, 250], [X + 20, 206], [EX - 130, 206], [EX - 40, 172], [EX - 8, 100], [EX - 50, 78], [EX - 140, 74]]); G.flow(Math.round(26 * s.leak), 12, u => G.along(Q, u), .16, (x, y) => G.dot(x, y, 6.5, '#9fdcff', 6)); A.leak = [EX - 70, 76]; }
    if (s.inf > .03) { const Q = curve([[EX + 14, Y.skin - 6], [EX - 20, 158], [EX - 130, 208], [X + 80, 206], [X + 22, 230], [X + 22, 420], [X + 22, 560]]); const n = Math.round(60 * s.inf); for (let i = 0; i < n; i++) { const u = Math.pow(hash(i), 1.2) * cl(s.inf * 1.2), p = G.along(Q, u); G.germ(p[0] + (hash(i + 3) - .5) * 26, p[1] + (hash(i + 5) - .5) * 12, 6.5, i, '#b7d14a', 0, true); } G.glow(EX, Y.skin + 20, 130, '#ff5a4a', .38 * cl(s.inf)); A.germ = G.along(Q, .3); }
    return A;
  };

  // ---------------------------------------------------------------- 3. the whole head cut from ear to ear
  // tgt: where the tip ends, in the units of G.coronal
  const TG = {horn: [-30, -46], third: [-2, 4], contra: [30, -46], short: [-72, -138], lat: [-96, -6], deep: [-8, 58]};
  P.cor = (G, s) => {
    const c = G.ctx; G.bg('#16222c', '#070b10'); const v = cl(s.vent, .3, 2.2) * (1 - (s.col || 0) * .75), D = (s.sdh || 0) * 42, cx = 500, cy = 326, k = 1.0;
    const q = G.coronal(cx, cy, k, {S: D * .35 - (s.shl || 0), D, vl: v * (1 - (s.sdh || 0) * .3), vr: v, tight: cl((s.icp - 20) / 25), over: D > 1 ? c => { c.save(); c.beginPath(); c.ellipse(0, 0, 259, 225, 0, 0, TAU); c.clip(); c.beginPath(); c.ellipse(0, 0, 262, 228, 0, 0, TAU); c.ellipse(26 + D * .4, 12, 262 - D * .55, 222 - D * .1, 0, 0, TAU); c.clip('evenodd'); const g = c.createLinearGradient(-262, 0, -170, 0); g.addColorStop(0, '#5e0f18'); g.addColorStop(1, '#a3222c'); c.fillStyle = g; c.fillRect(-270, -232, 262, 380); c.restore(); } : undefined});
    const E = [cx - 116, cy - 247], O = [cx - 136, cy - 296], hn = TG[s.tgt || 'horn'], T0 = q([hn[0], hn[1]]), T = mixp(T0, E, cl((s.pull || 0) * .42 + (1 - cl(s.ins ?? 1)))), A = {vent: q([-44, -56]), ventL: q([46, -56]), entry: E, tip: T, third: q([0, 14]), scalp: [cx - 250, cy - 150]};
    if ((s.hole ?? 1) > .02) { c.save(); c.translate(...mixp(E, O, .1)); c.rotate(-.42); c.fillStyle = '#140d0b'; c.fillRect(-9, -8, 18, 34 * cl(s.hole ?? 1)); c.restore(); }
    if (s.bleed > .02) { const m = mixp(E, T0, .5); G.clot(m[0] + 6, m[1], 54, 62, cl(s.bleed), 6); A.bleed = [m[0] + 24, m[1] + 10]; }
    if ((s.ins ?? 1) > .01) { const tp = [[O[0] - 34, O[1] - 60], O, E, T], bad = !/horn|contra|third/.test(s.tgt || 'horn') || (s.pull || 0) > .5; tube(G, tp, 12, s, {flow: s.drip, n: 10}); tube(G, tp.slice().reverse(), 12, s, {flow: s.drip, n: 14}); G.glow(T[0], T[1], 34, bad ? '#ff7a5a' : '#8fe0ff', .5 + .25 * Math.sin(G.t * 3)); A.cath = mixp(E, T, .45); }
    if (s.air2 > .05) { for (const x of [-44, 44]) { const p = q([x, -57]); c.save(); c.fillStyle = 'rgba(8,10,14,.92)'; c.beginPath(); c.ellipse(p[0], p[1], 26 * s.air2, 10 * s.air2, 0, 0, TAU); c.fill(); c.strokeStyle = '#cfe2ee'; c.stroke(); c.restore(); } A.air = q([44, -66]); }
    if (s.massL > .02) { G.clot(664, 300, 88, 82, cl(s.massL), 4); A.massL = [690, 300]; }
    if (D > 4) A.sdh = [cx - 238 + D * .25, cy - 40]; A.cn = q([-70, -30]); A.cap = q([-112, -30]); A.hyp = q([0, 48]);
    G.text(40, 40, 'Patient’s right', {fs: 15, al: 'left', col: '#a9bcc8'}); G.text(960, 40, 'Patient’s left', {fs: 15, al: 'right', col: '#a9bcc8'});
    return A;
  };

  // ---------------------------------------------------------------- 4. the whole drain at the bedside
  // the part that matters, large, in a round window. what: which part
  const ZN = {stop: 'Stopcock, close up', filter: 'Air filter, close up', kink: 'Tubing, close up', air: 'Pressure line, close up', disc: 'Joint, close up', drip: 'Drip chamber, close up'};
  function lens(G, s, what, from) {
    const c = G.ctx, X = (G.fk || 1) > 1.15 ? 798 : 842, Y = 440, R = 138, col = csfCol(G, s), wt = (pts, w, f) => tube(G, pts.map(p => [X + p[0], Y + p[1]]), w, s, {flow: f, n: 9, seed: 40 + w});
    stroke(c, [from, mixp([X, Y], from, R / Math.hypot(from[0] - X, from[1] - Y))], 2.5, '#7fd6e8', .4); c.save(); c.strokeStyle = '#7fd6e8'; c.lineWidth = 2.5; c.beginPath(); c.arc(from[0], from[1], 24, 0, TAU); c.stroke(); c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fillStyle = '#101c25'; c.fill(); c.save(); c.clip(); const g = c.createRadialGradient(X - 40, Y - 60, 10, X, Y, R); g.addColorStop(0, '#22394a'); g.addColorStop(1, '#0c151c'); c.fillStyle = g; c.fillRect(X - R, Y - R, 2 * R, 2 * R);
    const past = s.drip * (1 - (s.disc || 0)); let cap = null; const say = (t, q) => { cap = [t, q]; };
    if (what === 'stop') { const off = cl(s.stop); wt([[150, 0], [0, 0]], 34, past); wt([[0, 0], [0, -150]], 34, past); if (off > .5) { c.fillStyle = 'rgba(16,28,37,.45)'; c.fillRect(X - 20, Y - 150, 40, 100); } c.fillStyle = '#dfe9ee'; c.strokeStyle = '#5b7080'; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 48, 0, TAU); c.fill(); c.stroke(); if (off < .5) { stroke(c, [[X, Y - 46], [X, Y], [X + 46, Y]], 13, G.mix(col, '#0c2536', .2)); }
      c.save(); c.translate(X, Y); c.rotate(-Math.PI / 2 * (1 - off)); const h = c.createLinearGradient(-15, 0, 15, 0); h.addColorStop(0, off > .5 ? '#b32c20' : '#1f7d49'); h.addColorStop(.4, off > .5 ? '#ff7a68' : '#5fdc98'); h.addColorStop(1, off > .5 ? '#a3261b' : '#1c7042'); c.fillStyle = h; c.beginPath(); c.roundRect(-15, -104, 30, 118, 13); c.fill(); c.restore(); c.fillStyle = '#f4f8fa'; c.beginPath(); c.arc(X, Y, 14, 0, TAU); c.fill(); say(off > .5 ? 'Handle blocks the way up' : 'Way up is open', off > .5 ? '#ff9b8a' : '#8ff0b4'); }
    if (what === 'filter') { const w = cl(s.filt), y0 = Y - 10; c.fillStyle = 'rgba(210,232,245,.16)'; c.strokeStyle = '#d6e6ef'; c.lineWidth = 5; c.beginPath(); c.roundRect(X - 88, y0, 176, 220, 26); c.fill(); c.stroke(); const f = y0 + 105 - 85 * cl((s.fill ?? .3)); c.fillStyle = G.rgba(G.mix(col, '#1d5273', .25), .9); c.fillRect(X - 84, f, 168, 200); c.fillStyle = G.mix('#f6f9fa', '#d9ae3c', w); c.strokeStyle = '#6c8292'; c.lineWidth = 3; c.beginPath(); c.roundRect(X - 42, y0 - 62, 84, 60, 9); c.fill(); c.stroke(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = w > .5 ? '#7fc4ec' : '#9db0bd'; c.beginPath(); c.arc(X - 32 + i * 13, y0 - 50 + j * 13, w > .5 ? 5 : 2.6, 0, TAU); c.fill(); } if (w < .5) for (let i = 0; i < 4; i++) { const u = (G.t * .5 + i / 4) % 1; G.arrow(X - 24 + i * 16, y0 - 66 - u * 20, X - 24 + i * 16, y0 - 84 - u * 20, '#cfeeff', 2.5, 1 - u); } else say('Air cannot leave', '#ff9b8a'); if (past > .02) { const u = G.turn('zd', .5 + past) % 1; G.dot(X + 40, y0 + 10 + u * u * (f - y0 - 10), 9, G.mix(col, '#ffffff', .3), 6); } }
    if (what === 'kink') { const k = cl(s.kink); const Q = curve([[-150, -70 + 40 * (1 - k)], [-60, 14 - 4 * k], [-20 + 14 * k, 30 + 32 * k], [4, 34 + 32 * k], [26 - 16 * k, 30 + 30 * k], [66, 12 - 2 * k], [150, -70 + 40 * (1 - k)]]); wt(Q, 38, past); if (k > .3) { c.save(); c.translate(X, Y + 62); c.fillStyle = '#e6eef2'; c.beginPath(); c.ellipse(0, 6, 30 * k, 10, 0, 0, TAU); c.fill(); stroke(c, [[-24, 8], [24, 8]], 3, '#5b7080'); stroke(c, [[-14, -2], [0, 12], [14, -2]], 3, '#5b7080'); c.restore(); say('Pinched flat: no way through', '#ff9b8a'); } else say('Round and open', '#8ff0b4'); }
    if (what === 'air') { const a = cl(s.air); wt([[-150, -10], [150, -10]], 58, 0); for (let i = 0; i < 9; i++) if (i / 9 < a) { const x = X - 95 + i * 23 + (1 - a) * 90, y = Y - 10 + Math.sin(i * 2.4) * 8 + Math.sin(G.t * 2 + i) * 2, r = 9 + (i * 7) % 6, sq = 1 + .13 * Math.sin(G.t * 6.6); const h = c.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r * 1.2); h.addColorStop(0, '#fff'); h.addColorStop(.5, 'rgba(220,240,250,.55)'); h.addColorStop(1, 'rgba(255,255,255,.95)'); c.fillStyle = h; c.beginPath(); c.ellipse(x, y, r * sq, r * (2 - sq), 0, 0, TAU); c.fill(); c.strokeStyle = '#dff3ff'; c.lineWidth = 1.5; c.stroke(); } say(a > .4 ? 'Bubbles squeeze and swallow the pulse' : 'Solid fluid carries the pulse', a > .4 ? '#ff9b8a' : '#8ff0b4'); }
    if (what === 'disc') { const d = cl(s.disc) * 46, f = s.clamp > .5 ? 0 : Math.max(past, s.disc); wt([[-150 + 0, 0 + d * 1.1], [-34 - d, 0 + d * .7]], 34, past); wt([[150, -10], [30 + d * .4, 0]], 34, f); c.fillStyle = '#dfe9ee'; c.strokeStyle = '#5b7080'; c.lineWidth = 3; for (const [x, y] of [[-40 - d, d * .7], [6 + d * .4, 0]]) { c.beginPath(); c.roundRect(X + x, Y + y - 27, 40, 54, 7); c.fill(); c.stroke(); } if (s.disc > .4 && s.clamp < .5) for (let i = 0; i < 7; i++) { const u = (G.t * 1.2 + i / 7) % 1; G.dot(X + 8 - u * 14, Y + 12 + u * u * 130, 9, G.mix(col, '#ffffff', .25), 6); } if (s.clamp > .3) { c.fillStyle = '#ff8a3a'; c.beginPath(); c.roundRect(X + 76, Y - 48, 24, 92, 6); c.fill(); say('Clamp on the patient side', '#ffc07a'); } }
    if (what === 'drip') { c.fillStyle = 'rgba(210,232,245,.16)'; c.strokeStyle = '#d6e6ef'; c.lineWidth = 5; c.beginPath(); c.roundRect(X - 74, Y - 98, 148, 186, 24); c.fill(); c.stroke(); const f = Y + 74 - 110 * cl(s.fill ?? .3); c.fillStyle = G.rgba(G.mix(col, '#1d5273', .25), .9); c.beginPath(); c.roundRect(X - 70, f, 140, Y + 84 - f, 12); c.fill(); for (let i = 1; i < 9; i++) stroke(c, [[X + 48, Y + 80 - i * 18], [X + 68, Y + 80 - i * 18]], 2, '#dfe9ee'); wt([[0, -150], [0, -84]], 24, past); if (past > .02) for (let i = 0; i < (past > .7 ? 4 : 1); i++) { const u = (G.turn('zd', .5 + 1.4 * past) + i / 4) % 1; G.dot(X, Y - 78 + u * u * (f - Y + 78), 10, G.mix(col, '#ffffff', .3), 6); } const much = past > .4 && (s.lvl < 4 || s.zfix > .3); say(much ? 'Pouring' : past > .02 ? 'Dripping' : 'No drops', much ? '#ff9b8a' : past > .02 ? '#8ff0b4' : '#ffd86a'); }
    c.restore(); c.strokeStyle = '#7fd6e8'; c.lineWidth = 4; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke(); c.restore(); if (G.taken) G.taken(X - R, Y - R, 2 * R, 2 * R);
    if (cap && G.lab) G.later(() => { const fs = Math.min(25, Math.round(17 * (G.fk || 1))), L = ['']; c.save(); c.font = `700 ${fs}px system-ui,sans-serif`; for (const w of cap[0].split(' ')) { const t = (L[L.length - 1] + ' ' + w).trim(); if (c.measureText(t).width > 215 && L[L.length - 1]) L.push(w); else L[L.length - 1] = t; }
      const w = Math.max(...L.map(t => c.measureText(t).width)) + 22, h = L.length * (fs + 4) + 10, y = Math.min(596, Y + R + 8) - h; c.fillStyle = 'rgba(8,14,20,.92)'; c.strokeStyle = '#46697d'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(X - w / 2, y, w, h, 8); c.fill(); c.stroke(); c.fillStyle = cap[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((t, i) => c.fillText(t, X, y + 5 + (fs + 4) * (i + .5))); c.restore(); });
  }
  P.sys = (G, s, st) => {
    const c = G.ctx, col = csfCol(G, s); G.bg('#16232d', '#080d12'); c.fillStyle = '#0f1920'; c.fillRect(0, 548, 1000, 52);
    // the bed turns at the hips: s.head = how far the head of the bed is raised (radians)
    const bx = 806, by = 452, z = .92, up = s.head ?? .3, own = Object.prototype.hasOwnProperty.call(c, 'rotate'), rot = c.rotate; let n = 0;
    c.rotate = function (a) { return rot.call(c, n++ ? a : up); }; try { window.CaseWalk.bed(G, bx, by, z, {posture: 'semi', eyes: s.eyes || 'closed', yrs: 58, rr: 14, look: {gown: '#7fa6c8'}}); } finally { if (own) c.rotate = rot; else delete c.rotate; }
    const at = (x, y) => { const X = x - 80, Y = y, cs = Math.cos(up), sn = Math.sin(up); return [bx + z * (-22 + X * cs - Y * sn), by + z * (12 + X * sn + Y * cs)]; };
    const ear = at(-180, -40), site = s.lum ? at(26, 26) : at(-216, -62), PXC = 9, zero = s.zfix > .001 ? by + z * (12 - 260 * Math.sin(.12) - 40 * Math.cos(.12)) : ear[1], ch = ear[1] - s.lvl * PXC, px = 262;   // PXC: picture units for 1 cm of height
    // pole, scale in cmH2O from the ear
    c.fillStyle = '#7d8b97'; c.fillRect(px - 64, 34, 9, 520); c.fillRect(px - 100, 546, 82, 9); c.fillStyle = '#e9edf0'; c.fillRect(px - 48, zero - 25 * PXC, 20, 32 * PXC);
    for (let q = -5; q <= 25; q += 5) { const y = zero - q * PXC; c.fillStyle = q ? '#33424e' : '#d8402b'; c.fillRect(px - 48, y - 1, 20, q ? 2 : 4); if (q % 10 === 0) G.text(px - 72, y, String(q), {fs: 14, al: 'right', col: q ? '#c6d3dc' : '#ff9b8a', w: 700}); }
    // level line from the ear
    c.save(); c.setLineDash([10, 7]); c.strokeStyle = '#ff6a55'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(px - 28, zero); c.lineTo(ear[0] - 6, zero); c.stroke(); c.restore(); if (Math.abs(zero - ear[1]) > 8) { G.arrow(ear[0] - 40, zero, ear[0] - 40, ear[1], '#ffd34a', 4); G.dot(ear[0], ear[1], 7, '#ffd34a', 10); }
    // the tubing: head, connector, stopcock with transducer at the zero line, chamber, bag
    const kk = cl(s.kink || 0), dc = cl(s.disc || 0), con = s.lum ? [site[0] - 80, site[1] + 44] : [site[0] - 62, site[1] - 26], stp = [px + 52, zero + 2], low = Math.min(516, Math.max(site[1], zero) + 104), KP = [stp[0] + 74, low - 6];
    let lineA = curve([con, [con[0] - 26, con[1] + 40], [KP[0] + 34, low - 34], KP, [stp[0] + 28, low - 46], stp]); if (kk > .02) lineA = curve([con, [con[0] - 26, con[1] + 40], [KP[0] + 34 * (1 - kk * .4), low - 34], [KP[0] + 10, KP[1] + 10 * kk], [KP[0] - 4, KP[1] + 10 * kk], [KP[0] - 14, KP[1] - 26 * kk], [stp[0] + 26, low - 56], stp]);
    if (dc > .02) lineA = lineA.map(([x, y], i) => [x - 14 * dc * cl(1 - i / 26), y + 86 * dc * cl(1 - i / 26)]);
    const riser = [stp, [px + 52, ch - 74], [px + 14, ch - 84], [px + 8, ch - 48]].reduce((a, p, i, L) => i ? a.concat(curve([L[i - 1], p], 8)) : a, []), bagTop = [px + 8, Math.min(470, Math.max(zero + 96, ch + 110))];
    const past = s.drip * (1 - dc);
    tube(G, [[px + 8, ch + 40], bagTop], 9, s, {flow: past, n: 5, seed: 6}); tube(G, riser, 10, s, {flow: past, n: 9, seed: 4}); tube(G, lineA, 11, s, {flow: past, n: 13, seed: 2}); tube(G, curve([site, s.lum ? [site[0] - 40, site[1] + 34] : [site[0] - 34, site[1] - 34], con]), 11, s, {flow: Math.max(past, dc), n: 5, seed: 1});
    // little swing of the fluid with each heartbeat while the catheter is open
    if (s.swing > .05 && past < .03) { const u = .5 + .06 * Math.sin(G.t * 6.6) * s.swing, p = G.along(riser, u * .8); G.dot(p[0], p[1], 7, '#dff6ff', 12); }
    c.fillStyle = '#e8eef2'; c.beginPath(); c.roundRect(con[0] - 11, con[1] - 7, 22, 14, 4); c.fill();
    if (dc > .4) { for (let i = 0; i < 7; i++) { const u = (G.t * 1.1 + i / 7) % 1; G.dot(con[0] - 6 - u * 8, con[1] + 6 + u * u * 150, 5.5, G.mix(col, '#ffffff', .25), 6, 1 - u * .5); } c.fillStyle = 'rgba(120,190,228,.5)'; c.beginPath(); c.ellipse(con[0] - 4, by + 18, 62 * dc, 9, 0, 0, TAU); c.fill(); }
    if (s.clamp > .3) { const p = mixp(site, con, .55); c.save(); c.translate(p[0], p[1] - 10); c.rotate(.5); c.fillStyle = '#ff8a3a'; c.fillRect(-7, -22, 14, 44); c.restore(); }
    // stopcock and transducer
    c.save(); c.translate(...stp); c.fillStyle = '#d9e4ea'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.strokeStyle = '#53687a'; c.lineWidth = 2; c.stroke(); const off = cl(s.stop || 0); c.rotate(Math.PI / 2 * (1 - off) + 0); c.fillStyle = off > .5 ? '#ff5a4a' : '#35b36d'; c.beginPath(); c.roundRect(-6, -36, 12, 38, 5); c.fill(); c.restore();
    c.fillStyle = '#5a7fb4'; c.beginPath(); c.roundRect(stp[0] + 14, stp[1] - 10, 38, 20, 5); c.fill(); stroke(c, curve([[stp[0] + 52, stp[1]], [stp[0] + 100, stp[1] - 70], [px + 200, 130], [640, 130]]), 3, '#30414d');
    if (s.air > .05) for (let i = 0; i < 7 * s.air; i++) { G.dot(stp[0] + 18 + i * 5, stp[1] + Math.sin(i * 2 + G.t) * 3, 4, '#ffffff', 5); }
    // drip chamber
    const fw = cl(s.filt || 0); c.save(); c.fillStyle = 'rgba(210,232,245,.17)'; c.strokeStyle = '#d6e6ef'; c.lineWidth = 3; c.beginPath(); c.roundRect(px - 20, ch - 48, 56, 90, 12); c.fill(); c.stroke(); const lvlf = 12 + (s.fill ?? .3) * 40; c.fillStyle = G.rgba(G.mix(col, '#1d5273', .25), .85); c.beginPath(); c.roundRect(px - 17, ch + 39 - lvlf, 50, lvlf, 8); c.fill(); c.fillStyle = fw > .1 ? G.mix('#f3f6f8', '#d8b64a', fw) : '#f3f6f8'; c.beginPath(); c.roundRect(px - 16, ch - 64, 18, 15, 3); c.fill(); c.strokeStyle = '#53687a'; c.lineWidth = 1.5; c.stroke(); c.restore();
    if (past > .02) { const u = (G.turn('drop', .5 + 1.4 * past)) % 1; G.dot(px + 8, ch - 42 + u * u * (76 - lvlf), 5.5, G.mix(col, '#ffffff', .3), 6); }
    // bag
    c.save(); c.fillStyle = 'rgba(214,230,240,.24)'; c.strokeStyle = '#c6d6e0'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(px - 26, bagTop[1], 70, 76, 10); c.fill(); c.stroke(); const bf = 12 + 50 * cl(s.bag ?? .35); c.fillStyle = G.rgba(G.mix(col, '#1d5273', .2), .8); c.beginPath(); c.roundRect(px - 22, bagTop[1] + 72 - bf, 62, bf, 8); c.fill(); c.restore();
    const mw = (G.fk || 1) > 1.15 ? 390 : 350, mo = (s.lum ? volume : monitor)(G, 1000 - mw - 14, 66, mw, s.lum ? 128 : 168, s);
    if (st.zoom) lens(G, s, st.zoom, {stop: stp, filter: [px - 6, ch - 57], kink: KP, air: [stp[0] + 33, stp[1]], disc: con, drip: [px + 8, ch - 8]}[st.zoom]);
    if (s.flushx > .05) G.arrow(stp[0] + 20, stp[1] + 26, stp[0] + 90, stp[1] + 26, '#7af0a0', 5, s.flushx);
    return {chamber: [px + 34, ch - 6], filter: [px + 2, ch - 57], stop: [stp[0] + 10, stp[1] - 14], trans: [stp[0] + 44, stp[1]], zero: [ear[0] - 80, zero], ear, kink: [KP[0], KP[1] + 6], disc: [con[0], con[1] + 6], bag: [px + 38, bagTop[1] + 40], drip: [px + 8, ch - 20], mon: mo, site, line: G.along(lineA, .45), clamp: mixp(site, con, .55), bed: at(-60, 0)};
  };
  window.DEVPICS = {tube, curve, monitor, stroke, csfCol, mixp, icp};
})();
