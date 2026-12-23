// Pictures for Step by step of the cases in scn-more5.js (2026-12-23). A case names them in pic: {cause: [drawing, settings, caption],
// tx: [drawing, settings]}. ui.js passes every case through window.MSK7.tune. Each drawing shows the healthy part on the left and
// what happens to this patient on the right, moving. Canvas is 1000 by 600 (casewalk.js).
(() => {
  'use strict';
  const TAU = Math.PI * 2, BONE = '#ead9b8', EDGE = '#8a7450', CART = '#a9d3e0', RED = '#e0503c', OKC = '#5fe0a0', BAD = '#ff8a7a';
  const poly = (c, pts, close) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); if (close) c.closePath(); };
  // smooth closed or open shape through points
  const smooth = (c, pts, close) => { const n = pts.length, at = i => close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } if (close) c.closePath(); };
  const shape = (c, pts, fill, edge = EDGE, w = 3) => { smooth(c, pts, true); c.fillStyle = fill; c.fill(); if (w) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); } };
  const rope = (c, pts, w, col, edge) => { c.lineCap = 'round'; c.lineJoin = 'round'; if (edge) { smooth(c, pts); c.strokeStyle = edge; c.lineWidth = w + 5; c.stroke(); } smooth(c, pts); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const spongy = (c, x, y, w, h, s = 1) => { c.strokeStyle = 'rgba(150,120,70,.35)'; c.lineWidth = 2; for (let i = 0; i < 26 * s; i++) { const a = x + ((i * 73) % 100) / 100 * w, b = y + ((i * 41) % 100) / 100 * h; c.beginPath(); c.ellipse(a, b, 9, 6, i, 0, TAU); c.stroke(); } };
  const lab = (G, x, y, s, X, Y, k = 1) => { if (G.lab && k > .02) { const c = G.ctx; c.save(); c.globalAlpha *= k; G.label(x, y, s, X, Y, {}); c.restore(); } };
  const heads = (G, a, b) => { const c = G.ctx; c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(500, 60); c.lineTo(500, 585); c.stroke(); c.setLineDash([]); if (G.lab) { c.fillStyle = 'rgba(5,9,13,.66)'; c.fillRect(0, 558, 1000, 42); G.text(250, 578, a, {fs: 18, w: 700, col: OKC}); G.text(750, 578, b, {fs: 18, w: 700, col: BAD}); } };
  const pain = (G, x, y, r = 30) => { const c = G.ctx; for (let i = 0; i < 3; i++) { const u = (G.t * .6 + i / 3) % 1; c.strokeStyle = `rgba(255,120,90,${.8 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * (.4 + u), 0, TAU); c.stroke(); } };

  const A = {};
  // ------------------------------------------------------------------ the arch of the foot, seen from the inner side
  A.arch7 = (G, p) => {
    G.bg('#141a20', '#05080b'); const c = G.ctx, f = G.k(1.2, 4.5), walk = (Math.sin(G.t * 1.6) + 1) / 2;
    const foot = (ox, s) => { c.save(); c.translate(ox, 0); const load = walk * .35, sag = 46 * s + 10 * load * (1 + s), Y = 470;
      c.fillStyle = 'rgba(214,160,130,.20)'; smooth(c, [[-105, 150], [-55, 150], [-40, 300], [30, 350], [170, 415], [190, 455], [150, Y + 6], [40, Y - 30 + sag * .7], [-60, Y + 6], [-140, Y + 2], [-150, 420], [-120, 330]], true); c.fill();
      shape(c, [[-112, 150], [-62, 150], [-58, 290], [-44, 318], [-122, 318], [-112, 290]], BONE);                                                    // tibia
      const t = sag * .55; shape(c, [[-118, 330 + t * .3], [-60, 322 + t * .3], [-28, 345 + t], [-26, 380 + t], [-70, 384 + t * .5], [-120, 368 + t * .3]], '#e2cfa6'); // talus
      shape(c, [[-150, 385], [-110, 376], [-50, 392 + t * .6], [-46, 420 + t * .6], [-90, 440], [-140, Y - 2], [-158, 440]], BONE);                             // heel
      shape(c, [[-22, 350 + sag], [8, 356 + sag], [10, 396 + sag], [-20, 396 + sag]], '#f0e0bc');                                                          // navicular
      shape(c, [[14, 360 + sag * .85], [50, 372 + sag * .8], [50, 408 + sag * .8], [14, 400 + sag * .9]], BONE);
      shape(c, [[54, 374 + sag * .75], [130, 412 + sag * .3], [146, 440], [128, 456], [54, 408 + sag * .75]], '#e2cfa6'); shape(c, [[150, 438], [196, 446], [196, 462], [150, 462]], BONE);
      const col = s > .3 ? G.mix('#d9a07a', RED, .4 + .4 * Math.abs(Math.sin(G.t * 3))) : '#e8dcc6'; const slack = 14 * s;
      rope(c, [[-140, 150], [-136, 250], [-126, 318], [-96, 352 + slack], [-50, 372 + sag * .7 + slack], [-8, 384 + sag]], s > .3 ? 8 : 13, col, '#5a3a30');
      if (s > .3) { c.strokeStyle = '#fff2e0'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const u = i / 9; c.beginPath(); c.moveTo(-122 + 60 * u, 326 + 44 * u + slack); c.lineTo(-114 + 60 * u, 340 + 40 * u + slack); c.stroke(); } pain(G, -104, 344 + slack, 42); }
      c.strokeStyle = s > .3 ? 'rgba(255,138,122,.9)' : 'rgba(95,224,160,.9)'; c.lineWidth = 4; c.setLineDash([9, 7]); smooth(c, [[-126, Y + 14], [-50, Y - 34 + sag * .85], [30, Y - 40 + sag * .85], [140, Y + 14]]); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-200, Y + 22); c.lineTo(215, Y + 22); c.stroke();
      const F = 40 + 40 * walk; c.strokeStyle = '#ffd34a'; c.lineWidth = 6; c.beginPath(); c.moveTo(-87, 90); c.lineTo(-87, 90 + F * .6); c.stroke(); poly(c, [[-100, 88 + F * .6], [-74, 88 + F * .6], [-87, 108 + F * .6]], true); c.fillStyle = '#ffd34a'; c.fill(); c.restore(); };
    foot(250, 0); foot(745, f);
    lab(G, 125, 330, 'Tendon behind the inner ankle', 250, 215, G.k(.4, 1.2)); lab(G, 280, 440, 'Arch held up', 330, 535, G.k(.6, 1.4)); lab(G, 640, 344, 'Poor blood supply here: it frays', 790, 200, G.k(2.5, 3.5)); lab(G, 737, 430, 'Bones sink inward', 850, 330, G.k(3.5, 4.5));
    heads(G, 'Healthy foot, seen from the inside', 'Arch falling with every step'); G.title(p.title);
  };
  // ------------------------------------------------------------------ wry neck, seen from the front
  A.neck7 = (G, p) => {
    G.bg('#161a22', '#06080c'); const c = G.ctx, f = G.k(1, 3);
    const head = (ox, s) => { c.save(); c.translate(ox, 0); const wob = s ? Math.sin(G.t * 5) * .008 : 0, tilt = -.36 * s + wob, turn = 34 * s;
      shape(c, [[-190, 560], [-170, 470], [-70, 440], [-44, 400], [44, 400], [70, 440], [170, 470], [190, 560]], '#5d7fa0', '#2c4256');
      shape(c, [[-52, 300], [52, 300], [54, 420], [80, 446], [-80, 446], [-54, 420]], '#d8a98c', '#8a5a40'); c.fillStyle = BONE; for (let i = 0; i < 5; i++) { const y = 412 - i * 26; c.save(); c.translate(-14 * s * i * .5, y); c.rotate(tilt * i / 5); c.fillRect(-20, -9, 40, 18); c.restore(); }
      rope(c, [[-150, 470], [-60, 445], [-10, 446]], 9, BONE, EDGE); rope(c, [[150, 470], [60, 445], [10, 446]], 9, BONE, EDGE);
      c.save(); c.translate(-16 * s, 300); c.rotate(tilt); c.translate(0, -20);
      const L = [-66 - turn * .1, -28], R = [66 - turn * .4, -28];
      shape(c, [[0, 30], [-50, 8], [-80, -60], [-78, -150], [0, -190], [78, -150], [80, -60], [50, 8]], '#e6b89a', '#8a5a40'); shape(c, [[-80, -110], [-74, -160], [0, -200], [74, -160], [80, -110], [40, -150], [-40, -150]], '#3b2c24', '#20140e', 2);
      c.fillStyle = '#2a1a14'; for (const x of [-28, 28]) { c.beginPath(); c.ellipse(x + turn, -86, 7, s > .5 ? 3 : 6, 0, 0, TAU); c.fill(); } c.strokeStyle = '#a06a50'; c.lineWidth = 4; c.beginPath(); c.moveTo(turn, -80); c.lineTo(turn * 1.25 + 4, -48); c.lineTo(turn - 4, -46); c.stroke(); c.beginPath(); c.moveTo(turn - 16, s > .5 ? -16 : -20); c.quadraticCurveTo(turn, s > .5 ? -26 : -8, turn + 16, s > .5 ? -16 : -20); c.stroke();
      const m = c.getTransform(); c.restore(); const inv = c.getTransform().inverse(), to = q => { const v = new DOMPoint(...q).matrixTransform(m).matrixTransform(inv); return [v.x, v.y]; };
      const a = to(L), b = to(R), hot = s ? G.mix('#c8605a', '#ff4a30', Math.abs(Math.sin(G.t * 4))) : '#c8706a';
      rope(c, [[-10, 446], [-34 + (s ? 10 : 0), 390], a], s ? 26 : 18, hot, '#5a2020'); rope(c, [[10, 446], [36, 385], b], 15, '#c8706a', '#5a2020'); if (s) pain(G, ox * 0 - 36, 384, 46); c.restore(); };
    head(250, 0); head(750, f);
    lab(G, 218, 385, 'Sternocleidomastoid', 120, 330, G.k(.3, 1)); lab(G, 722, 385, 'This muscle is in spasm', 610, 505, G.k(1.8, 2.8)); lab(G, 700, 200, 'Head tilts to the tight side', 640, 90, G.k(2.4, 3.4)); lab(G, 765, 215, 'Chin turns away from it', 895, 250, G.k(3, 4));
    heads(G, 'Both sides pull evenly', 'One side pulls too hard'); G.title(p.title);
  };
  // ------------------------------------------------------------------ giant cell tumor: bone end, then the cells
  A.gct7 = (G, p) => {
    G.bg('#1a1618', '#070506'); const c = G.ctx, f = G.k(1, 5), t = G.t;
    const fem = [[150, 70], [300, 70], [306, 230], [350, 340], [372, 430], [340, 492], [262, 482], [226, 470], [190, 482], [108, 492], [78, 430], [100, 340], [144, 230]]; shape(c, fem, BONE, EDGE, 7); c.save(); smooth(c, fem, true); c.clip(); spongy(c, 90, 300, 280, 180, 2); c.fillStyle = '#c98a6a'; c.fillRect(186, 60, 80, 200);
    const R = 22 + 74 * f, hx = 288, hy = 405; c.fillStyle = '#4a2222'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = R * (1 + .1 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9)); c.lineTo(hx + r * Math.cos(a), hy + r * Math.sin(a) * .92); } c.fill();
    c.strokeStyle = 'rgba(234,217,184,.5)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(hx - 30 + i * 24, hy - 24 + (i % 2) * 40, 16 + 14 * f, i, i + 2.2); c.stroke(); } c.restore();
    c.strokeStyle = CART; c.lineWidth = 11; c.lineCap = 'round'; smooth(c, [[84, 450], [110, 494], [190, 486], [226, 474], [262, 486], [338, 496], [368, 446]]); c.stroke(); if (f > .8) pain(G, hx, hy, 90);
    // the cells
    c.save(); c.beginPath(); c.arc(730, 320, 215, 0, TAU); c.clip(); c.fillStyle = '#2c1a1e'; c.fillRect(500, 90, 460, 460); c.fillStyle = BONE; const eat = 62 * f; smooth(c, [[500, 560], [500, 440], [600, 430], [660, 446 + eat], [760, 436 + eat], [830, 440 + eat * .4], [970, 430], [970, 560]], true); c.fill(); c.strokeStyle = EDGE; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 20; i++) { const x = 575 + (i % 6) * 62 + (Math.floor(i / 6) % 2) * 26 + Math.sin(i * 7) * 12, y = 150 + Math.floor(i / 6) * 54 + Math.cos(i * 5) * 12; G.cell(x + Math.sin(t + i) * 3, y, 21, 16, {fill: '#b887b0', edge: '#5a3a5a'}); if (f > .1) { const u = (t * .3 + i / 20) % 1; G.dot(x + (720 - x) * u, y + (400 - y) * u, 4, '#ffd34a', 8); } }
    for (const [x, n] of [[690, 9], [800, 7]]) { const y = 398 + eat; c.fillStyle = '#d8707a'; c.beginPath(); for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU; c.lineTo(x + (62 + 5 * Math.sin(a * 11 + t * 3) * (Math.sin(a) > 0 ? 1.6 : .4)) * Math.cos(a) * f, y + 42 * f * Math.sin(a) + (Math.sin(a) > 0 ? 3 * Math.sin(a * 20 + t * 5) : 0)); } c.fill(); for (let i = 0; i < n; i++) if (f > .3) { c.fillStyle = '#5a2040'; c.beginPath(); c.arc(x - 30 + (i % 4) * 19, y - 14 + Math.floor(i / 4) * 15, 7, 0, TAU); c.fill(); } }
    c.restore(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.beginPath(); c.arc(730, 320, 215, 0, TAU); c.stroke(); c.setLineDash([6, 6]); c.beginPath(); c.moveTo(hx + 30, hy - 40); c.lineTo(540, 220); c.moveTo(hx + 30, hy + 40); c.lineTo(545, 430); c.stroke(); c.setLineDash([]);
    lab(G, hx, hy + 40, 'Hole reaches the joint surface', 210, 548, G.k(2.5, 3.5)); lab(G, 640, 170, 'Tumor cells send RANKL', 690, 82, G.k(1.5, 2.5)); lab(G, 700, 400 + eat, 'Giant cells dissolve bone', 850, 540, G.k(3, 4)); G.title(p.title);
  };
  // ------------------------------------------------------------------ boutonnière finger, side view
  A.finger7 = (G, p) => {
    G.bg('#161a1e', '#06080a'); const c = G.ctx, spl = p.mode === 'splint', f = spl ? 1 - G.k(1, 3) : G.k(1.4, 4.2);
    const finger = (oy, s, torn, splint) => { const P = [470, oy], a1 = .95 * s, L2 = 150, D = [P[0] + L2 * Math.cos(a1), P[1] + L2 * Math.sin(a1)], a2 = a1 - .62 * s + (splint ? .55 * (Math.sin(G.t * 1.8) + 1) / 2 : 0), E = [D[0] + 95 * Math.cos(a2), D[1] + 95 * Math.sin(a2)];
      const off = (A0, a, d) => [A0[0] + Math.sin(a) * d, A0[1] - Math.cos(a) * d]; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(222,170,140,.28)'; c.lineWidth = 104; poly(c, [[60, oy], P, D]); c.stroke(); c.lineWidth = 88; poly(c, [D, E]); c.stroke();
      const bone = (A1, B1, w) => { const an = Math.atan2(B1[1] - A1[1], B1[0] - A1[0]), l = Math.hypot(B1[0] - A1[0], B1[1] - A1[1]); c.save(); c.translate(...A1); c.rotate(an); shape(c, [[4, -w], [l * .2, -w * .62], [l * .8, -w * .62], [l - 6, -w], [l - 2, 0], [l - 6, w], [l * .8, w * .62], [l * .2, w * .62], [4, w], [0, 0]], BONE); c.restore(); };
      bone([70, oy], P, 27); bone(P, D, 23); bone(D, E, 17);
      const mid = a1 / 2, dorsal = 36, gap = torn ? 26 : 0; rope(c, [[60, oy - 40], [300, oy - 40], [P[0] - 40 - gap, P[1] - 38]], 13, '#f1e7d0', '#8a7a60');
      const slip = off(P, a1, 34), s2 = [slip[0] + 24 * Math.cos(a1), slip[1] + 24 * Math.sin(a1)]; if (!torn) rope(c, [[P[0] - 44, P[1] - 38], off(P, mid, 40), s2], 12, '#f1e7d0', '#8a7a60'); else { rope(c, [[slip[0] + 6 * Math.cos(a1), slip[1] + 6 * Math.sin(a1)], s2], 12, '#e8a090', '#8a3a30'); if (!splint) pain(G, P[0] - 20, P[1] - 38, 34); }
      const bandAt = off(P, mid, 30 - 46 * s), dEnd = off(D, a2, 20); rope(c, [[P[0] - 130, oy - 34], [P[0] - 50, oy - 28 + 14 * s], bandAt, off([P[0] + L2 * .55 * Math.cos(a1), P[1] + L2 * .55 * Math.sin(a1)], a1, 24), dEnd, off([D[0] + 26 * Math.cos(a2), D[1] + 26 * Math.sin(a2)], a2, 18)], 8, s > .25 ? '#ff9a6a' : '#cfe8d8', '#4a4a40');
      if (splint) { c.save(); c.globalAlpha *= G.k(.3, 1.2); c.strokeStyle = '#7fc8f0'; c.lineWidth = 12; poly(c, [[330, oy + 60], [P[0], P[1] + 60], [P[0] + 105, P[1] + 60]]); c.stroke(); c.fillStyle = 'rgba(127,200,240,.35)'; c.fillRect(350, oy - 58, 26, 120); c.fillRect(P[0] + 62, oy - 58, 26, 120); c.restore(); } return {P, D, bandAt, E}; };
    if (spl) { const q = finger(300, f, true, true); lab(G, 420, 358, 'Splint holds only the middle joint', 300, 450, G.k(1, 2)); lab(G, 440, 262, 'Torn ends touch and heal', 420, 150, G.k(2.5, 3.5)); lab(G, q.E[0], q.E[1], 'Tip bends freely', 820, 180, G.k(3, 4)); G.title(p.title || 'Six weeks straight, day and night: the slip heals. Bending the tip lifts the side bands back up'); return; }
    finger(170, 0, false); const q = finger(400, f, true); lab(G, 470, 132, 'Central slip straightens the joint', 640, 90, G.k(.4, 1.2)); lab(G, 432, 362, 'Slip torn off', 330, 300, G.k(1.2, 2)); lab(G, ...q.bandAt, 'Side band slides down: now it bends the joint', 300, 520, G.k(3, 4)); lab(G, ...q.E, 'Tip tilts back', 800, 400, G.k(3.6, 4.6));
    if (G.lab) { G.text(150, 240, 'Healthy', {fs: 18, w: 700, col: OKC}); G.text(160, 470, 'This patient', {fs: 18, w: 700, col: BAD}); } G.title(p.title);
  };
  // ------------------------------------------------------------------ JIA: lining and growth plate of the knee
  A.joint7 = (G, p) => {
    G.bg('#171b1f', '#06080a'); const c = G.ctx, f = G.k(1, 4.5), t = G.t;
    const knee = (ox, s) => { c.save(); c.translate(ox, 0); const g = 12 * s; const bulge = 34 * s;
      c.fillStyle = 'rgba(214,160,130,.22)'; smooth(c, [[-90, 70], [90, 70], [104 + bulge * .4, 220], [126 + bulge, 310], [100 + bulge * .3, 400], [84, 560], [-84, 560], [-100 - bulge * .3, 400], [-126 - bulge, 310], [-104 - bulge * .4, 220]], true); c.fill();
      shape(c, [[-48, 70], [48, 70], [56, 190 - g], [96, 222 - g], [-96, 222 - g], [-56, 190 - g]], BONE); c.fillStyle = s ? G.mix('#8fd0e8', '#ff9a5a', .5 + .5 * Math.sin(t * 3)) : '#8fd0e8'; c.fillRect(-96, 224 - g, 192, 10 + g * .6);
      shape(c, [[-98, 236], [98, 236], [104, 280], [60, 304], [0, 290], [-60, 304], [-104, 280]], '#f0e2c4'); c.strokeStyle = CART; c.lineWidth = 12 - 4 * s; smooth(c, [[-102, 284], [-60, 306], [0, 293], [60, 306], [102, 284]]); c.stroke();
      shape(c, [[-98, 336], [98, 336], [100, 376], [-100, 376]], '#f0e2c4'); c.beginPath(); c.moveTo(-94, 332); c.lineTo(94, 332); c.stroke(); c.fillStyle = '#8fd0e8'; c.fillRect(-94, 380, 188, 9); shape(c, [[-94, 392], [94, 392], [54, 430], [46, 560], [-46, 560], [-54, 430]], BONE);
      const w = 7 + 26 * s; for (const q of [-1, 1]) { rope(c, [[q * 100, 236], [q * (122 + bulge * .7), 278], [q * (126 + bulge * .8), 320], [q * (118 + bulge * .4), 350], [q * 100, 376]], w, s ? '#d8606a' : '#e0a0a0', '#5a2028'); if (s) for (let i = 0; i < 10; i++) { const u = ((t * .12 + i / 10) % 1); G.dot(q * (118 + bulge * .7 - 46 * u), 282 + 60 * ((i * 37 % 10) / 10), 5, i % 2 ? '#c8b0ff' : '#ffd34a', 6); } }
      c.fillStyle = `rgba(255,225,150,${.16 + .3 * s})`; c.beginPath(); c.ellipse(0, 318, 104, 12 + 6 * s, 0, 0, TAU); c.fill(); c.restore(); };
    knee(250, 0); knee(750, f);
    lab(G, 370, 320, 'Thin joint lining', 430, 430, G.k(.4, 1.2)); lab(G, 898, 300, 'Lining thick and full of immune cells', 850, 480, G.k(2, 3)); lab(G, 700, 222, 'Growth plate speeds up: longer leg', 640, 130, G.k(3, 4)); lab(G, 700, 300, 'Cartilage softens', 610, 450, G.k(3.6, 4.6));
    // the eye, silent
    const e = G.k(4.5, 5.5); if (e > 0) { c.save(); c.globalAlpha *= e; c.translate(500, 190); c.fillStyle = '#0d1418'; c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.fill(); c.fillStyle = '#f4f2ec'; c.beginPath(); c.arc(0, 0, 54, 0, TAU); c.fill(); c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.fill(); c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); for (let i = 0; i < 12; i++) G.dot(24 * Math.cos(i * 2 + t * .5), 24 * Math.sin(i * 1.3 + t * .5), 2.6, '#ffffff'); c.restore(); if (G.lab) { G.text(500, 274, 'White eye,', {fs: 14, w: 700, col: '#ffd34a'}); G.text(500, 293, 'inflamed inside', {fs: 14, w: 700, col: '#ffd34a'}); } }
    heads(G, 'Healthy knee', 'Juvenile arthritis'); G.title(p.title);
  };
  // ------------------------------------------------------------------ lateral condyle fracture
  A.elbow7 = (G, p) => {
    G.bg('#14181d', '#05070a'); const c = G.ctx, f = G.k(1.6, 3), pull = f * (12 + 5 * Math.sin(G.t * 2));
    const X = 400; shape(c, [[X - 40, 60], [X + 40, 60], [X + 46, 230], [X + 96, 300], [X + 128, 340], [X + 60, 352], [X - 60, 352], [X - 128, 340], [X - 96, 300], [X - 46, 230]], BONE);
    shape(c, [[X + 6, 356], [X + 64, 352], [X + 118, 346], [X + 112, 400], [X + 40, 412], [X + 4, 396]], '#bfe0ea', '#5a8a9a');                                     // inner cartilage end (trochlea)
    c.save(); c.translate(X - pull * 1.5, pull * .7); c.rotate(-.012 * pull); shape(c, [[-102, 296], [-130, 340], [-124, 400], [-60, 424], [-4, 398], [-2, 360], [-60, 340]], '#bfe0ea', '#5a8a9a'); shape(c, [[-82, 366], [-52, 356], [-34, 378], [-52, 402], [-80, 396]], BONE); shape(c, [[-100, 298], [-124, 338], [-66, 340]], BONE, EDGE, 2); rope(c, [[-122, 338], [-190, 420], [-214, 580]], 22, '#c8605a', '#5a2020'); c.restore();
    c.strokeStyle = RED; c.lineWidth = 5; c.setLineDash([10, 6]); poly(c, [[X - 98, 292], [X - 56, 342], [X, 356], [X, 412]]); c.globalAlpha = G.k(1.2, 2); c.stroke(); c.globalAlpha = 1; c.setLineDash([]);
    const push = 14 * Math.max(0, 1 - Math.abs(G.lt - 1.7) * 1.6); shape(c, [[X - 100, 440 - push], [X - 20, 440 - push], [X - 34, 480 - push], [X - 42, 595], [X - 84, 595], [X - 88, 480 - push]], '#e2cfa6'); shape(c, [[X + 4, 428], [X + 110, 418], [X + 100, 480], [X + 74, 595], [X + 28, 595], [X + 14, 480]], BONE);
    c.fillStyle = '#ffd34a'; if (G.lt < 2.6) { poly(c, [[X - 60, 500], [X - 78, 530], [X - 42, 530]], true); c.fill(); } if (f > .9) pain(G, X - 110, 330, 46);
    lab(G, X - 90, 376, 'Loose piece: mostly cartilage, invisible on X-ray', 170, 240, G.k(2, 3)); lab(G, X - 166, 452, 'Wrist muscles keep pulling', 130, 380, G.k(3, 4)); lab(G, X, 400, 'Break enters the joint', 600, 500, G.k(2.4, 3.4)); lab(G, X - 60, 520, 'Radius pushes up in the fall', 190, 540, G.k(.6, 1.4) * (1 - G.k(3, 4) * .3));
    G.readout(650, 110, 330, [['Gap under 2 mm: cast, X-ray weekly', OKC], ['Gap 2 mm or more: pins', '#ffd34a'], ['Missed: no healing, crooked elbow, weak hand years later', BAD]], 17); G.title(p.title);
  };
  // ------------------------------------------------------------------ Scheuermann: wedge vertebrae
  A.spine7 = (G, p) => {
    G.bg('#151a20', '#05080b'); const c = G.ctx, f = G.k(1, 5);
    const spine = (ox, s) => { let x = 0, y = 0, a = -.12; c.save(); c.translate(ox - 30 * s, 545); c.scale(.8, .8); const n = 9; for (let i = 0; i < n; i++) { const w = i >= 3 && i <= 5 ? s : 0, H = 40, front = H - 17 * w, bend = i >= 2 && i <= 7 ? .03 + .11 * s : -.02 + .0 * s; c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = '#9fc4d0'; c.beginPath(); c.roundRect(-40, -7, 80, 10, 4); c.fill();
        shape(c, [[-40, -8], [0, -10], [40, -8], [42, -8 - front / 2], [40, -8 - front], [0, -8 - (H + front) / 2 + 3], [-40, -8 - H], [-37, -8 - H / 2]], w > .3 ? '#f4c890' : BONE); if (w > .4) { c.fillStyle = '#7a4a30'; c.beginPath(); c.arc(6, -10, 7 * w, 0, TAU); c.fill(); }
        rope(c, [[-42, -30], [-70, -22], [-96, -4]], 11, '#dcc8a0', EDGE); c.restore();
        x += Math.sin(a) * 52; y -= Math.cos(a) * 52 * (1 - .12 * w); a += bend; }
      c.save(); c.translate(x + 10, y - 30); c.rotate(a * .4); shape(c, [[0, 26], [-40, 6], [-44, -40], [0, -64], [40, -44], [48, -8], [30, 22]], '#e6b89a', '#8a5a40'); c.restore(); c.restore(); };
    spine(210, 0); spine(660, f);
    lab(G, 230, 380, 'Even blocks', 380, 420, G.k(.4, 1.2)); lab(G, 672, 330, 'Front stops growing: 3 wedges in a row', 830, 440, G.k(2.4, 3.4)); lab(G, 640, 368, 'Disc pushes into the bone', 860, 510, G.k(3.4, 4.4));
    heads(G, 'Growing evenly', 'Growing into wedges'); G.title(p.title);
  };
  // ------------------------------------------------------------------ growing pains against the warning signs
  A.grow7 = (G, p) => {
    G.bg('#12161f', '#05070c'); const c = G.ctx, t = G.t;
    const kid = (ox, bad) => { c.save(); c.translate(ox, 40); shape(c, [[0, 120], [-34, 100], [-40, 60], [0, 30], [40, 60], [34, 100]], '#e0b090', '#8a5a40'); shape(c, [[-38, 60], [-30, 34], [0, 24], [30, 34], [38, 60], [0, 50]], '#2e2018', '#1a100a', 1); shape(c, [[-46, 130], [46, 130], [54, 250], [-54, 250]], bad ? '#7a6a90' : '#4f8f80', '#20303a'); rope(c, [[-46, 146], [-78, 210], [-72, 260]], 17, '#e0b090', '#8a5a40'); rope(c, [[46, 146], [78, 210], [72, 260]], 17, '#e0b090', '#8a5a40');
      const lift = bad ? 14 : 0; rope(c, [[-26, 250], [-30, 350], [-28, 450]], 30, '#e0b090', '#8a5a40'); rope(c, [[26, 250], [32, 350 - lift], [30, 450 - lift]], 30, '#e0b090', '#8a5a40');
      const pulse = .45 + .35 * Math.sin(t * 2.4); if (!bad) { c.fillStyle = `rgba(255,170,80,${pulse})`; for (const [x, y, h] of [[-29, 300, 40], [29, 300, 40], [-29, 404, 40], [30, 404, 40]]) { c.beginPath(); c.ellipse(x, y, 17, h, 0, 0, TAU); c.fill(); } } else { c.fillStyle = '#c84a50'; c.beginPath(); c.arc(32, 336, 22, 0, TAU); c.fill(); pain(G, 32, 336, 50); c.fillStyle = 'rgba(90,60,140,.7)'; for (const [x, y] of [[-34, 390], [-24, 420], [-70, 236]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } } c.restore(); };
    kid(125, false); kid(620, true); c.fillStyle = '#f4e6a0'; c.beginPath(); c.arc(60, 100, 24, 0, TAU); c.fill(); c.fillStyle = '#12161f'; c.beginPath(); c.arc(72, 92, 22, 0, TAU); c.fill();
    const row = (x, y, s, col, k) => { c.save(); c.globalAlpha *= k; c.font = `600 ${Math.round(18 * Math.min(1.25, G.fk || 1))}px system-ui,sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
    ['Both legs', 'Evening and night only', 'Gone by morning', 'Runs and plays', 'Normal exam'].forEach((s, i) => row(222, 160 + i * 56, '✓ ' + s, OKC, G.k(.4 + i * .5, 1 + i * .5))); ['One leg only', 'Limp, or pain by day', 'Swelling or a sore spot', 'Fever, weight loss', 'Pale skin, bruises'].forEach((s, i) => row(722, 160 + i * 56, '! ' + s, BAD, G.k(3 + i * .5, 3.6 + i * .5)));
    heads(G, 'Growing pains: reassure', 'Not growing pains: test today'); G.title(p.title);
  };

  function tune(steps, c, raw) {
    const pc = raw && raw.pic; if (!pc) return;
    if (pc.cause) { const s = steps.find(x => x.sy && x.sy.k === 'cause'); if (s) { s.anim = pc.cause[0]; s.p = {...pc.cause[1], title: pc.cause[2]}; s.lv = 'Inside'; s.d = String(raw.mech || s.d); } }
    if (pc.tx) { const s = steps.find(x => x.tx && x.sy.tx === (raw.tx || [])[0]); if (s) { s.anim = pc.tx[0]; s.p = {...pc.tx[1]}; } }
  }
  const put = () => { if (!window.WalkGen) return false; Object.assign(window.WalkGen.anims, A); if (window.CaseWalk) Object.assign(window.CaseWalk.anims, A); return true; };
  if (!put()) { const t = setInterval(() => { if (put()) clearInterval(t); }, 200); }
  window.MSK7 = {tune, anims: A};
})();
