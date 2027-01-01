// Step by step, the scenes for "How it progresses" and for the treatments that used to repeat the four-chamber picture.
// 2026-12-27, Alex: "same cutaway ... playing for multiple steps, need better more detailed step by step animations with each
// being unique". Every scene here shows one process (a clot forming, a scar healing, the wiring diagram of a rhythm ...), and
// walkheart9.js says which scene each stage of each case uses. Adds to window.HEART6 like walkheart7.js; load before walkheart.js.
// Drawing area 1000 x 600; the title takes the top 60. Rates that change while a scene plays go through G.turn (see cellview.js).
(() => {
  'use strict';
  const H = window.HEART6; if (!H) return;
  const TAU = Math.PI * 2, BLUE = '#4456cc', RED = '#d4262e', YEL = '#ffd34a', PALE = '#cfe0ec', OK = '#7fe8a0', BAD = '#ff8a7a';
  const anims = K => {
    const {ecgFn, lbl, clamp, heart4} = K, A = {}, lerp = (a, b, u) => a + (b - a) * u, ease = u => (u = clamp(u), u * u * (3 - 2 * u)), g1 = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
    const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const RR = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
    const line = (c, pts, col, w, close) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); c.stroke(); };
    const poly = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
    const rad = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const curve = pts => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3))); } } o.push(pts[pts.length - 1]); return o; };
    const part = (P, u) => P.slice(0, Math.max(2, Math.round(P.length * clamp(u))));
    const vessel = (G, P, r, col, lum) => G.pipe(P, r, col, lum);
    const beat = (G, hr, key = 'beat') => { const ph = G.turn(key, Math.max(0, hr) / 60) % 1; return {ph, sys: ph < .38 ? Math.sin(ph / .38 * Math.PI) : 0}; };
    const box = (c, x, y, w, h, t) => { c.fillStyle = 'rgba(5,10,14,.86)'; RR(c, x, y, w, h, 8); c.fill(); c.strokeStyle = 'rgba(120,150,170,.35)'; c.lineWidth = 1; c.stroke(); };
    const spark = (G, x, y, r, a = 1) => { const c = G.ctx; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x, y, 2, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,240,150,.95)'); g.addColorStop(.35, 'rgba(255,170,40,.55)'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill(); c.restore(); };
    const bg = (G, a = '#171519', b = '#060506') => G.bg(a, b);
    // this patient's numbers at this stage, so every scene also says what the monitor shows
    const vit = (G, p, x = 700, y = 470, w = 280) => { const v = p.v; if (!v || !G.lab) return; const bad = (q, lo, hi) => q < lo || q > hi ? BAD : PALE;
      G.readout(x, y, w, [[`HR ${v.hr ?? '--'}   BP ${v.sbp ?? '--'}/${v.dbp ?? '--'}`, bad(v.sbp ?? 110, 95, 150)], [`CVP ${v.cvp ?? '--'}   PAOP ${v.paop ?? '--'}`, bad(Math.max(v.cvp ?? 5, v.paop ?? 5), 0, 14)], [`SpO₂ ${v.spo2 ?? '--'}%` + (v.ci != null ? `   CI ${v.ci}` : ''), bad(v.spo2 ?? 97, 92, 101)]], 14); };
    // muscle fibers with cross-stripes and nuclei
    const fibers = (G, x0, y0, w, h, n, o = {}) => { const c = G.ctx, hh = h / n, sq = 1 - .05 * (o.sq || 0); c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); const im = window.MyoSheet && window.MyoSheet({h: Math.round(hh), seed: 5}); if (im) { c.save(); c.translate(x0 + w / 2, y0 + h / 2); c.scale(sq, 1 + .03 * (o.sq || 0)); c.drawImage(im, -500, -300, 1000, 600); c.restore(); } else { c.fillStyle = '#a8434b'; c.fillRect(x0, y0, w, h); }
      for (let i = 0; i < n; i++) { const d = o.dead ? clamp(o.dead(i)) : 0; if (d > .02) { c.fillStyle = `rgba(150,136,116,${.8 * d})`; c.beginPath(); c.moveTo(x0, y0 + i * hh + 2); for (let x = 0; x <= w; x += 30) c.lineTo(x0 + x, y0 + i * hh + 2 + Math.sin(x * .0105 + i) * 4); for (let x = w; x >= 0; x -= 30) c.lineTo(x0 + x, y0 + i * hh + hh - 2 + Math.sin(x * .0105 + i) * 4); c.closePath(); c.fill(); } } c.restore(); };

    // ================================================================ the two ventricles in short axis (used by several scenes)
    // o: lvr lumen radius, lvw wall, rv 0..1 stretch, rvw wall, d 0..1 septum pushed left, sys squeeze, kin, col, ghost
    function ring(G, cx, cy, s, o) {
      const c = G.ctx, sys = (o.sys || 0) * (o.kin ?? 1), lvr = o.lvr * (1 - .34 * sys), lvw = o.lvw * (1 + .24 * sys), R = lvr + lvw, d = o.d || 0, rv = o.rv || 0, sr = (o.sys || 0) * (o.rkin ?? 1);
      const shape = r => { const P = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, x = Math.cos(a), y = Math.sin(a); P.push([x * r * (x < 0 ? 1 - .72 * d * Math.pow(-x, .6) : 1), y * r * (1 + .08 * d)]); } return P; };
      c.save(); c.translate(cx, cy); c.scale(s, s);
      const rw = o.rvw || 12, rx = (R * .92 + 74 * rv) * (1 - .12 * sr), ry = R * (.98 + .2 * rv) * (1 - .05 * sr), ox = -R * .5, pth = P => { c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }, hv = G.hash;
      // fat on the outside, with the vessels that run in the grooves
      c.fillStyle = '#dcae52'; for (const [a, r, x0] of [[-1.35, 20, 0], [1.4, 18, 0], [-.4, 13, 0], [.9, 12, 0]]) { G.blobPath(Math.cos(a) * (R + 3), Math.sin(a) * (R + 3) * (1 + .08 * d), r * 1.7, r, a * 3, .16); c.fill(); } for (let i = 0; i < 5; i++) { const a = 2.1 + i * .52; G.blobPath(ox + Math.cos(a) * (rx + rw), Math.sin(a) * (ry + rw), 15, 9, i, .2); c.fill(); }
      // right ventricle: thin wall, dark blood, ridges of muscle on its inner side
      c.fillStyle = rad(c, ox, 0, rx + rw + 10, '#c4595a', '#74242c'); c.beginPath(); c.ellipse(ox, 0, rx + rw, ry + rw, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(244,190,176,.55)'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = rad(c, ox, 0, rx, '#3c2348', '#1a0c22'); c.beginPath(); c.ellipse(ox, 0, rx, ry, 0, 0, TAU); c.fill(); for (let i = 0; i < 15; i++) { const a = 1.75 + i * .2, x = ox + Math.cos(a) * rx, y = Math.sin(a) * ry; c.fillStyle = i % 2 ? '#a5474c' : '#8b343c'; G.blobPath(x + 3, y, 9 + 6 * hv(i), 7 + 4 * hv(i + 3), i, .2); c.fill(); }
      if (o.flow !== 0) G.swarm(Math.round(12 + 10 * rv), 7, ox - rx * .82, -ry * .5, rx * .8, ry, (x, y, i) => G.rbc(x, y, 9, i, BLUE), 8);
      if (o.ghost) { c.setLineDash([6, 7]); c.strokeStyle = 'rgba(200,225,240,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, o.ghost, 0, TAU); c.stroke(); c.setLineDash([]); }
      // left ventricle: bundles of muscle that wind around the chamber in layers
      const O = shape(R), mc = o.col || '#c0545a'; pth(O); c.fillStyle = rad(c, 0, 0, R, G.mix(mc, '#ffb0a0', .25), G.mix(mc, '#4a1018', .45)); c.fill(); c.strokeStyle = 'rgba(248,196,180,.7)'; c.lineWidth = 3; c.stroke();
      c.save(); pth(O); c.clip(); for (let k = 0; k < 9; k++) { const r = lvr + lvw * (k + .5) / 9, n = 13 + k * 2; for (let i = 0; i < n; i++) { const a0 = (i + .5 * (k % 2)) / n * TAU, a1 = a0 + TAU / n * (.72 + .2 * hv(i + k * 31)), sx = (a) => Math.cos(a) < 0 ? 1 - .72 * d * Math.pow(-Math.cos(a), .6) : 1; c.strokeStyle = (i + k) % 3 ? (k % 2 ? 'rgba(96,18,30,.5)' : 'rgba(120,28,38,.42)') : 'rgba(250,182,166,.38)'; c.lineWidth = 1.2 + 1.6 * hv(i * 3 + k); c.beginPath(); for (let u = 0; u <= 1; u += .25) { const a = a0 + (a1 - a0) * u, q = r + 2 * Math.sin(u * 3 + i); c.lineTo(Math.cos(a) * q * sx(a), Math.sin(a) * q * (1 + .08 * d)); } c.stroke(); } }
      for (let i = 0; i < 16; i++) { const a = hv(i + 70) * TAU, q = lvr + lvw * (.35 + .5 * hv(i + 9)); if (Math.cos(a) < -.2 && d > .1) continue; c.fillStyle = '#e9b4a6'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, 3.2, 0, TAU); c.fill(); c.fillStyle = '#8a1620'; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, 1.9, 0, TAU); c.fill(); }
      o.wall && o.wall(c, lvr, lvw, shape); c.restore();
      const L = shape(lvr); pth(L); c.fillStyle = rad(c, 0, 0, lvr + 4, '#7a1620', '#36050b'); c.fill(); c.strokeStyle = 'rgba(244,176,166,.8)'; c.lineWidth = 3; c.stroke();
      const nx = x => x * (x < 0 ? 1 - .6 * d : 1); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, w = Math.min(9, lvr * .13) * (.7 + .6 * hv(i)); c.fillStyle = rad(c, nx(Math.cos(a) * lvr * .97), Math.sin(a) * lvr * .97, w * 1.6, '#d27a76', '#8c323a'); G.blobPath(nx(Math.cos(a) * lvr * .97), Math.sin(a) * lvr * .97, w * 1.25, w, i, .18); c.fill(); }
      for (const a of [.75, 2.4]) { const pr = Math.min(20, lvr * .27), x = nx(Math.cos(a) * lvr * .68), y = Math.sin(a) * lvr * .68; c.fillStyle = rad(c, x, y, pr * 1.3, '#d9817a', '#8c323a'); G.blobPath(x, y, pr * 1.15, pr, a, .13); c.fill(); c.strokeStyle = 'rgba(80,12,22,.6)'; c.lineWidth = 1.4; c.stroke(); for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(x, y, pr * k / 4.6, k, k + 3.6); c.stroke(); } }
      // coronary arteries cut across
      for (const [x, y, r] of [[Math.cos(-1.35) * (R + 6), Math.sin(-1.35) * (R + 6), 7], [Math.cos(1.4) * (R + 6), Math.sin(1.4) * (R + 6), 6]]) { c.fillStyle = '#f0c4b0'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#a4141e'; c.beginPath(); c.arc(x, y, r * .62, 0, TAU); c.fill(); }
      if (o.flow !== 0) G.swarm(Math.round(16 * (o.lvr / 70)), 3, -lvr * (.6 - .4 * d), -lvr * .55, lvr * (1.2 - .4 * d), lvr * 1.1, (x, y, i) => G.rbc(x, y, 9, i, RED), 5);
      c.restore(); return {R: R * s, rx: rx * s, ox: ox * s};
    }

    // ================================================================ pump: short axis cut plus the pressure-volume loop of this patient
    // muscle without blood, painted on the wall of the slice: front (LAD), side (circumflex), bottom (right coronary)
    A.wall = (G, inf) => inf && Object.values(inf).some(x => x > .02) ? (c, lvr, lvw) => { for (const [k, a, b] of [['lad', 2.75, 5.35], ['lcx', -.9, .75], ['rca', .75, 2.75]]) { const q = clamp(inf[k] || 0) * G.k(.3, 2.4); if (q < .02) continue; const g = c.createRadialGradient(0, 0, lvr, 0, 0, lvr + lvw + 8); g.addColorStop(0, `rgba(240,228,208,${.95 * Math.min(1, q + .3)})`); g.addColorStop(1, `rgba(226,204,186,${.8 * q})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, lvr + lvw + 10, a, b); c.arc(0, 0, Math.max(4, lvr - 4), b, a, true); c.closePath(); c.fill(); } } : null;
    A.pump8 = (G, p) => {
      if (p.press && K.A8.press11) return K.A8.press11(G, p);
      bg(G); const c = G.ctx, v = p.v || {}, q = p.h || {}, hr = Math.min(170, v.hr || 75), {ph, sys} = beat(G, hr), dil = q.dil || [0, 0, 0, 0], kin = clamp(q.kin ?? 1, .05, 1);
      const sv = v.co ? v.co * 1000 / Math.max(30, v.hr || 75) : 70, small = p.kid ? 1 : 0, stop = p.still;
      if (q.eff > .05) { const e = Math.min(1.3, q.eff); c.fillStyle = rad(c, 290, 335, 235, '#e2bd62', '#b8893a'); c.beginPath(); c.ellipse(290, 335, 172 + 46 * e, 140 + 46 * e, 0, 0, TAU); c.fill(); c.strokeStyle = '#f0e2bc'; c.lineWidth = 6; c.stroke(); lbl(G, 290 + (152 + 46 * e) * .8, 335 + (128 + 46 * e) * .62, 'Fluid in the sac', 480, 560, G.k(1.5, 2.5)); }
      ring(G, 340, 330, 1.42, {lvr: 72 * (1 + 1.1 * (dil[3] || 0)), lvw: 34 * (1 + 1.1 * (q.sept || 0)), rv: clamp((dil[1] || 0) * 2.4 + (q.rvd || 0) * .6), d: clamp((q.rvd || 0) * .9), sys: stop ? .04 : sys, kin, rkin: q.col ? .4 : 1, flow: 1, col: p.wax, wall: A.wall(G, q.inf)});
      lbl(G, 355, 320, 'Left ventricle', 470, 100, G.k(.3, 1)); lbl(G, 195, 330, 'Right ventricle', 110, 100, G.k(.3, 1));
      // loop: grey = healthy, color = this patient (drawn from pressure and stroke volume; the volumes are typical values)
      box(c, 620, 80, 365, 320); const X = u => 665 + u / 260 * 300, Y = m => 365 - m / 200 * 262; line(c, [[665, 100], [665, 365], [968, 365]], 'rgba(255,255,255,.45)', 1.5);
      G.text(816, 384, 'Volume in the left ventricle', {fs: 13, col: '#9fb3c2'}); G.text(676, 96, 'Pressure', {fs: 13, col: '#9fb3c2', al: 'left'});
      const loop = (ed, s2, es, dp) => { const P = [], es0 = ed - s2; for (let i = 0; i <= 12; i++) P.push([X(es0 + (ed - es0) * i / 12), Y(dp * (.45 + .55 * (i / 12) ** 2))]); for (let i = 1; i <= 8; i++) P.push([X(ed), Y(lerp(dp, es * .72, i / 8))]); for (let i = 1; i <= 14; i++) P.push([X(ed - s2 * i / 14), Y(es * (.72 + .28 * Math.sin(i / 14 * Math.PI * .8)))]); for (let i = 1; i <= 8; i++) P.push([X(es0), Y(lerp(es * .88, dp * .45, i / 8))]); return P; };
      if (!small) { line(c, loop(120, 70, 118, 10), 'rgba(170,190,205,.55)', 2.5, true); }
      const EDV = clamp(120 * (1 + 1.5 * (dil[3] || 0)) + (kin < .7 ? 25 : 0), 45, 235), S2 = stop ? 3 : clamp(sv, 8, EDV * .8), P = loop(EDV, S2, stop ? 25 : clamp(v.sbp || 110, 25, 195), clamp(v.paop || 10, 2, 40)); c.save(); c.globalAlpha *= G.k(.5, 1.8); line(c, P, '#ff8a6a', 4, true); c.restore();
      const u = ph < .08 ? .27 + ph / .08 * .2 : ph < .38 ? .47 + (ph - .08) / .3 * .33 : ph < .48 ? .8 + (ph - .38) / .1 * .2 : (ph - .48) / .52 * .27, d = P[Math.floor((stop ? 0 : u) * (P.length - 1))]; G.dot(d[0], d[1], 7, '#ffe14a', 12);
      if (!small) G.text(960, 104, 'Gray: a healthy heart', {fs: 12, col: '#a9bcc8', al: 'right'});
      G.readout(620, 416, 365, p.nonum ? [[p.note || '', YEL], ...(p.note2 ? [[p.note2, PALE]] : [])] : [[`Each beat about ${Math.round(stop ? 0 : sv)} mL` + (small ? '' : ' (normal 60 to 100)'), sv < 50 && !small || stop ? BAD : OK], [`Filling pressure (PAOP) ${v.paop ?? '--'}  ·  systolic ${v.sbp ?? '--'}`, PALE], ...(p.note ? [[p.note, YEL]] : [])], 14);
      G.title(p.title);
    };

    // ================================================================ lung capillary and alveolus: flooding, or clearing (p.dry)
    A.lung8 = (G, p) => {
      G.bg('#171a22', '#05070b'); const c = G.ctx, f = p.dry ? 1 - G.k(1, 6) : G.k(.8, 6), br = Math.sin(G.t * 1.7), pc = lerp(9, p.peak || 30, f), wet = clamp((pc - 18) / 12);
      const cx = 330, cy = 330, r = 150 + 9 * br * (1 - .6 * wet);
      G.tissue(20, 75, 640, 505, '#6a4650', 4, 90, .8);
      // capillary loop round the alveolus, wider as the pressure rises
      const P = curve([[20, 170], [150, 130], [330, 118], [510, 160], [560, 330], [510, 500], [330, 545], [150, 530], [20, 500]]), rc = 19 + 9 * f; vessel(G, P, rc, '#b05a68', '#3a1030');
      c.fillStyle = G.mix('#a87884', '#8fb4d0', wet); c.beginPath(); c.arc(cx, cy, r + 15 + 12 * f, 0, TAU); c.fill();   // tissue between: thicker when fluid collects
      c.fillStyle = rad(c, cx, cy, r, '#e8eef4', '#a9bccb'); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); const top = cy + r - 2 * r * .72 * wet; c.fillStyle = 'rgba(226,176,176,.88)'; c.beginPath(); c.moveTo(cx - r, cy + r); for (let x = -r; x <= r; x += 10) c.lineTo(cx + x, top + Math.sin(x * .05 + G.t * 2) * 4); c.lineTo(cx + r, cy + r); c.closePath(); c.fill();
      if (wet > .15) G.swarm(Math.round(26 * wet), 9, cx - r * .7, top - 6, r * 1.4, 16, (x, y, i) => { c.strokeStyle = 'rgba(255,240,240,.9)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 5 + (i % 4) * 2, 0, TAU); c.stroke(); }, 4); c.restore();
      const ox = 1 - .75 * wet; G.flow(26, 4, u => G.along(P, u), .09, (x, y, i, u) => G.rbc(x, y, 11, i, G.mix(BLUE, RED, clamp((u - .15) * 1.6) * ox)));
      if (pc > 17) G.flow(Math.round(26 * f), 11, u => { const a = -2.6 + ((u * 13) % 1) * 5.2, k = lerp(r + 46, pc > 24 ? r - 26 : r + 12, u); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; }, .25, (x, y) => G.dot(x, y, 4.5, '#a8dcff', 4, .95));
      G.flow(Math.round(10 * ox), 21, u => { const a = -1.2 + ((u * 17) % 1) * 2.4; return [cx + Math.cos(a) * lerp(20, r + 34, u), cy + Math.sin(a) * lerp(20, r + 34, u)]; }, .22, (x, y) => G.ion(x, y, 'O₂', '#7fd0ff', 9));
      lbl(G, cx, cy - 60, wet > .5 ? 'Air sac: little air left' : 'Air sac full of air', 330, 90, G.k(.5, 1.5)); lbl(G, cx - 90, cy + r + 30, 'Capillary from the heart', 130, 566, G.k(1, 2)); if (wet > .2) lbl(G, cx + 40, top + 30, 'Pink, frothy fluid', 580, 450, wet);
      // pressure column with the two thresholds
      const yb = 520, h = 360, y = q => yb - q / 40 * h; box(c, 690, 90, 130, 470); const g = c.createLinearGradient(0, y(40), 0, yb); g.addColorStop(0, '#ff4a4a'); g.addColorStop(.5, '#ffb04a'); g.addColorStop(1, '#5fe08a'); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(735, y(40), 40, h); c.fillStyle = g; c.fillRect(735, y(pc), 40, yb - y(pc));
      for (const [q, col] of [[18, '#ffb04a'], [25, '#ff6a5a']]) line(c, [[726, y(q)], [784, y(q)]], col, 3);
      G.text(755, 112, 'mmHg', {fs: 13, col: '#9fb3c2'}); G.text(755, 542, Math.round(pc), {fs: 24, w: 800});
      G.text(832, y(18), '18: fluid leaks into the wall', {fs: 14, col: '#ffcf8a', al: 'left', ln: 3, box: [832, y(18) - 14, 996, y(18) + 70]}); G.text(832, y(25) - 12, '25: air sacs flood', {fs: 14, col: '#ff9a8a', al: 'left', ln: 2, box: [832, y(25) - 66, 996, y(25) - 2]});
      G.title(p.title);
    };

    // ================================================================ left atrial appendage: slow swirl, clot, piece breaks off
    A.laa8 = (G, p) => {
      bg(G); const c = G.ctx, k = p.k || 'clot', th = k === 'stasis' ? .25 * G.k(3, 7) : k === 'break' ? 1 : G.k(1, 6), slow = .35;
      // left atrium (right) with the finger-like pouch (left)
      const out = curve([[960, 110], [700, 95], [560, 130], [470, 175], [360, 150], [230, 165], [110, 235], [75, 330], [130, 420], [250, 455], [360, 440], [460, 415], [560, 470], [720, 545], [960, 560]]);
      c.fillStyle = '#8a3a42'; c.beginPath(); out.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fill(); line(c, out, '#e8a090', 5); line(c, out, 'rgba(60,14,20,.6)', 30); line(c, out, '#c4666a', 22); line(c, out, '#f0b8a8', 3);
      c.save(); c.beginPath(); out.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.clip(); c.fillStyle = 'rgba(58,8,16,.78)'; c.fillRect(0, 60, 1000, 540);
      for (let i = 0; i < 9; i++) { const x = 120 + i * 40, s = i % 2 ? 1 : -1, y = s > 0 ? 440 : 170; line(c, curve([[x, y], [x + 14, y - s * 40], [x + 34, y - s * (62 + 10 * Math.sin(G.t * 9 + i))]]), '#b8565c', 12); line(c, curve([[x, y], [x + 14, y - s * 38], [x + 32, y - s * 58]]), '#dc8a84', 4); }   // comb-like muscle ridges
      const quiv = Math.sin(G.t * 11) * 3; for (let i = 0; i < 4; i++) { const a = G.turn('sw' + i, slow * (.25 + i * .06)); c.strokeStyle = `rgba(214,200,214,${.10 + .05 * i})`; c.lineWidth = 16 - i * 3; c.beginPath(); for (let u = 0; u < 5; u += .2) { const r = 20 + u * 24; c.lineTo(250 + Math.cos(u * 1.5 + a * TAU + i) * r * 1.35, 305 + quiv + Math.sin(u * 1.5 + a * TAU + i) * r * .7); } c.stroke(); }
      G.swarm(34, 3, 110, 210, 330, 200, (x, y, i) => G.rbc(x, y, 12, i, '#a01e2a'), 14);
      G.flow(30, 8, u => [960 - u * 430, 180 + ((u * 31) % 1) * 300 + Math.sin(u * 8) * 40], .12, (x, y, i) => G.rbc(x, y, 12, i, RED));
      if (th > .02) { const go = k === 'break' ? G.k(1.5, 6) : 0; for (let i = 0; i < 22 * th; i++) { const a = hash(i) * TAU, r = hash(i + 9) * 95 * th; line(c, [[215 + Math.cos(a) * r, 320 + Math.sin(a) * r * .7], [215 + Math.cos(a + 1.2) * r * .8, 320 + Math.sin(a + 1.2) * r * .6]], 'rgba(255,232,200,.55)', 1.6); }
        c.save(); G.blobPath(205, 322, 105 * th, 74 * th, 5, .16); c.fillStyle = rad(c, 205, 322, 105 * th + 1, 'rgba(150,34,42,.94)', 'rgba(64,8,14,.96)'); c.fill(); c.restore(); G.swarm(Math.round(14 * th), 5, 140, 285, 130 * th, 70, (x, y) => G.platelet(x, y, 6, 1), 2);
        if (k === 'break') { const q = G.along([[300, 322], [440, 300], [620, 330], [800, 470], [985, 520]], go); c.save(); c.translate(...q); c.rotate(go * 7); G.blobPath(0, 0, 32, 20, 7, .2); c.fillStyle = '#6a0c14'; c.fill(); c.strokeStyle = '#e0a090'; c.lineWidth = 2; c.stroke(); c.restore(); lbl(G, q[0], q[1], 'Loose piece heads for the left ventricle', 700, 230, G.k(1.5, 2.2)); } }
      c.restore();
      lbl(G, 130, 250, 'Appendage: a blind pouch', 160, 100, G.k(.4, 1.2)); lbl(G, 420, 300, k === 'stasis' ? 'Slow swirl ("smoke" on echo)' : th > .4 ? 'Clot of fibrin and red cells' : 'Blood stands almost still', 470, 545, G.k(1.4, 2.4)); lbl(G, 800, 330, 'Left atrium', 860, 135, G.k(.4, 1.2));
      G.title(p.title);
    };

    // ================================================================ where a clot starts and where it goes: whole body map
    A.embol8 = (G, p) => {
      G.bg('#121a24', '#04070b'); const c = G.ctx, k = p.k || 'brain', f = G.k(1.2, 6), hx = 300, B = '#22384a';
      const b = 1 + .05 * beat(G, p.v?.hr || 85).sys, K = 1.12, Y = 320, art = curve([[6, -140], [5, -164], [-4, -168], [-7, -155], [-5, 0]]), car = curve([[6, -140], [6, -162], [8, -178], [8, -200], [9, -218], [13, -232]]), leg = curve([[-25, 205], [-24, 110], [-18, 36], [-3, 2], [-2, -60], [1, -120]]), pul = curve([[1, -122], [3, -146], [18, -150], [34, -140]]), way = k === 'brain' ? car : k === 'lungs' || k === 'dvt' ? leg.concat(pul) : art, start = k === 'dvt' ? 0 : f, q = G.along(way, start);
      G.man(hx - 40, Y, K, {org: {brain: [1], heart: [1, 0, b], lungs: [k === 'lungs' || k === 'dvt' ? .95 : .6]}, over: c => { G.pipe(leg, 3.2, '#6d7ad0', '#28337c'); G.pipe(pul, 2.6, '#7a78d8', '#28337c'); G.pipe(art, 3, '#e0686a', '#8a1420'); G.pipe(car, 2, '#e0686a', '#8a1420'); G.flow(9, 3, u => G.along(way, u), .18, (x, y) => G.dot(x, y, 2, '#ffe0d0', 0)); G.glow(q[0], q[1], 22, '#ff5a4a', .7); G.clot(q[0], q[1], 7, 5); }});
      // close-up on the right: vein valve pocket, brain artery, lung artery, or an organ wedge
      box(c, 520, 90, 460, 372); c.save(); RR(c, 526, 96, 448, 360, 6); c.clip(); const e = k === 'dvt' ? G.k(1, 6.5) : G.k(4.5, 7);
      if (k === 'brain') { c.fillStyle = '#d3a0aa'; c.fillRect(526, 96, 448, 360); G.tissue(526, 96, 448, 360, '#cf9aa6', 5, 120, .7); c.fillStyle = `rgba(70,62,96,${.72 * e})`; G.blobPath(850, 260, 150, 130, 3, .12); c.fill();
        const M = curve([[526, 300], [640, 290], [740, 270], [810, 225], [930, 180]]), M2 = curve([[740, 270], [820, 310], [930, 360]]); vessel(G, M, 17, '#c4555e'); vessel(G, M2, 11, '#c4555e'); G.flow(14, 6, u => G.along(M, u * (1 - .66 * e)), .2, (x, y, i) => G.rbc(x, y, 9, i)); if (e > .02) { c.save(); c.globalAlpha *= e; G.clot(735, 271, 40, 20); c.restore(); }
        lbl(G, 735, 270, 'Clot stuck where the artery splits', 690, 400, e); lbl(G, 860, 250, 'Brain beyond it: no blood', 830, 130, e); }
      else if (k === 'dvt') { G.tissue(526, 96, 448, 360, '#7a4a50', 5, 100, .7); vessel(G, [[526, 280], [980, 280]], 88, '#7a78b8', '#1c1a40'); for (const s of [-1, 1]) { const V = curve([[660, 280 + s * 88], [720, 280 + s * 60], [790, 280 + s * (14 + 14 * Math.sin(G.t))]]); line(c, V, '#e8d8e0', 6); }
        G.flow(20, 4, u => [526 + u * 450, 280 + Math.sin(u * 29) * 34 * (1 - .5 * e)], .05, (x, y, i) => G.rbc(x, y, 11, i, BLUE)); c.save(); G.clot(790 + 20 * e, 325, 105, 46, e, 4); c.restore(); G.swarm(Math.round(16 * e), 5, 735, 300, 130, 44, (x, y) => G.platelet(x, y, 5, 1), 2);
        lbl(G, 720, 338, 'Pocket behind a vein valve', 640, 420, G.k(1, 2)); lbl(G, 820, 320, 'Clot grows with the stream', 820, 140, e); }
      else if (k === 'lungs') { G.tissue(526, 96, 448, 360, '#b27880', 5, 120, .7); const M = curve([[526, 200], [640, 215], [730, 260], [950, 210]]), M2 = curve([[730, 260], [820, 340], [940, 410]]); if (p.septic) for (const [x, y] of [[880, 160], [900, 330], [660, 380]]) { c.fillStyle = `rgba(226,214,150,${.9 * e})`; G.blobPath(x, y, 40 * e + 1, 34 * e + 1, x, .1); c.fill(); c.fillStyle = `rgba(30,14,20,${.8 * e})`; G.blobPath(x, y, 17 * e + 1, 13 * e + 1, x, .1); c.fill(); } else { c.fillStyle = `rgba(60,40,66,${.6 * e})`; poly(c, [[740, 250], [974, 110], [974, 456], [840, 456]], c.fillStyle); }
        vessel(G, M, 27, '#8a7ac0', '#22204a'); vessel(G, M2, 20, '#8a7ac0', '#22204a'); G.flow(14, 6, u => G.along(M, u * (1 - .55 * e)), .18, (x, y, i) => G.rbc(x, y, 10, i, BLUE)); c.save(); c.globalAlpha *= e; G.clot(730, 266, 66, 28); c.restore();
        lbl(G, 730, 262, p.septic ? 'Infected piece lodges in a lung artery' : 'Clot blocks the lung artery', 660, 130, e); lbl(G, 890, p.septic ? 330 : 300, p.septic ? 'Lung abscesses with a cavity' : 'Air comes, blood does not', 830, 430, e); }
      else { G.tissue(526, 96, 448, 360, '#8a4a4c', 5, 120, .8); const M = curve([[526, 270], [660, 270], [760, 270]]); for (const [x, y, n] of [[640, 170, 'Kidney'], [850, 170, 'Spleen'], [640, 370, 'Skin and eyes'], [850, 370, 'Brain']]) { { const im = {Kidney: ['kidney', 74], Spleen: ['spleen', 96], Brain: ['brain', 128]}[n]; if (!im || G.art(im[0], x, y, im[1]) === false) { c.fillStyle = '#c98a78'; c.beginPath(); c.ellipse(x, y, 74, 50, 0, 0, TAU); c.fill(); for (let q = 0; q < 9; q++) { c.fillStyle = `rgba(120,20,40,${.7 * e})`; c.beginPath(); c.arc(x - 50 + hash(q) * 90, y - 30 + hash(q + 4) * 60, 3 + 3 * hash(q + 8), 0, TAU); c.fill(); } } } c.fillStyle = `rgba(236,214,190,${.9 * e})`; { const kk = n === 'Kidney' ? .48 : .72; poly(c, [[x - 6, y], [x + 56 * kk, y - 32 * kk], [x + 64 * kk, y + 24 * kk]], c.fillStyle); } G.dot(x - 6, y, 8 * e, '#4a060c', 0); G.text(x, y + 72, n, {fs: 15, w: 700}); } lbl(G, 895, 160, 'Wedge without blood', 760, 270, e); }
      c.restore(); vit(G, p, 520, 478, 460); G.title(p.title);
    };

    // ================================================================ the infarct heals: dead muscle, clean-up, soft phase, scar. p.k: heal | tear | sept | pap
    A.heal8 = (G, p) => {
      bg(G); const c = G.ctx, k = p.k || 'heal', a = p.from ?? 0, b = p.to ?? 1, u = lerp(a, b, G.k(.5, 6.5)), day = u < .5 ? u * 14 : 7 + (u - .5) * 2 * 49, brk = k === 'heal' ? 0 : G.k(3, 5.5), sys = beat(G, p.v?.hr || 90).sys;
      const dead = clamp(u * 6) * (1 - clamp((u - .3) * 3)), scar = clamp((u - .42) * 2.2), neut = g1(u, .14, .11), mac = g1(u, .36, .16);
      box(c, 30, 80, 620, 330); fibers(G, 34, 84, 612, 322, 9, {dead: () => clamp(u * 5) * .95, sq: 0}); c.save(); c.beginPath(); c.rect(34, 84, 612, 322); c.clip();
      if (scar > 0) for (let i = 0; i < 90 * scar; i++) { const x = 34 + hash(i) * 612, y = 84 + hash(i + 50) * 322; line(c, curve([[x - 46, y], [x, y + (hash(i + 7) - .5) * 26], [x + 46, y + (hash(i + 3) - .5) * 18]]), `rgba(236,226,208,${.75 * scar})`, 3.4); }
      if (mac > .1) { c.fillStyle = `rgba(226,190,150,${.45 * mac})`; for (let i = 0; i < 12; i++) { G.blobPath(80 + hash(i) * 520, 110 + hash(i + 4) * 270, 38 * mac, 20 * mac, i, .2); c.fill(); } }
      G.swarm(Math.round(26 * neut), 5, 60, 100, 560, 280, (x, y) => G.wbc(x, y, 14, neut), 16); G.swarm(Math.round(12 * mac), 15, 60, 110, 560, 260, (x, y, i) => G.cell(x, y, 27, 21, {fill: '#d8b070', edge: '#7a5420', seed: i, org: 3}), 14);
      if (scar > .1 && scar < .9) for (let i = 0; i < 4; i++) vessel(G, curve([[34, 130 + i * 74], [200, 150 + i * 70], [420, 120 + i * 76], [648, 140 + i * 72]]), 4, '#d0606a');
      if (brk > 0 && k !== 'pap') { const w = 34 * brk; const T = curve([[330, 406], [310, 330], [352, 250], [322, 170], [345, 84]]), n = Math.round(T.length * brk), L = T.slice(0, n).map((q, i) => [q[0] - w * (.5 + .3 * Math.sin(i)), q[1]]), R = T.slice(0, n).reverse().map((q, i) => [q[0] + w * (.5 + .3 * Math.cos(i)), q[1]]); if (n > 1) { poly(c, L.concat(R), '#2a0408'); G.flow(Math.round(26 * brk), 6, q => G.along(T, q * brk), .35 + .3 * sys, (x, y, i) => G.rbc(x, y, 11, i, k === 'sept' ? RED : '#b01c26')); } }
      c.restore();
      if (k === 'pap') { c.save(); c.beginPath(); c.rect(34, 84, 612, 322); c.clip(); c.fillStyle = '#3a0a12'; c.fillRect(34, 84, 612, 322); poly(c, curve([[180, 406], [200, 300], [250, 250], [310, 300], [330, 406]]), G.mix('#b04a4e', '#8d8272', .8)); const lift = brk * 110 * (.6 + .4 * sys), hx = 250, hy = 262 - lift; if (brk > .1) poly(c, curve([[214, 262 - lift], [250, 232 - lift], [288, 262 - lift], [276, 300 - lift * .9], [228, 296 - lift * .9]]), '#a0565a');
        const tipY = 150 - 46 * brk * sys; for (let i = 0; i < 5; i++) line(c, curve([[hx - 16 + i * 8, hy], [270 + i * 14, (hy + tipY) / 2 + 12], [300 + i * 22, tipY + i * 2]]), '#efe6d6', 3); line(c, curve([[470, 118], [390, 130], [300, tipY]]), '#f2dcc8', 14); line(c, curve([[640, 118], [560, 140], [480, 158 - 6 * sys]]), '#f2dcc8', 14);
        if (brk > .2) G.flow(Math.round(22 * sys * brk), 4, q => [330 + q * 60 + Math.sin(q * 20) * 14, 230 - q * 150], .9, (x, y, i) => G.rbc(x, y, 11, i, RED)); c.restore(); lbl(G, 250, 330, 'Papillary muscle: one artery only', 150, 440, G.k(.5, 1.5)); lbl(G, hx, hy, brk > .3 ? 'Head torn off, leaflet flails' : 'Dead and soft', 480, 330, G.k(2, 3)); lbl(G, 390, 128, 'Mitral leaflet', 520, 210, G.k(.5, 1.5)); }
      else { lbl(G, 180, 230, u < .22 ? 'Neutrophils eat dead muscle' : u < .5 ? 'Macrophages clear it: soft as butter' : 'Collagen scar: strong but it cannot squeeze', 190, 440, G.k(1, 2)); if (brk > .3) lbl(G, 335, 250, k === 'sept' ? 'Hole through the septum' : 'Wall tears open: blood fills the sac', 480, 440, brk); }
      // strength of the wall over time
      box(c, 670, 80, 312, 270); const X = q => 700 + q * 260, Y = s => 305 - s * 165, st = q => 1 - .78 * g1(q, .33, .17) - .18 * clamp(q * 4) * (1 - q), pts = []; for (let i = 0; i <= 50; i++) pts.push([X(i / 50), Y(st(i / 50))]); line(c, pts, 'rgba(160,180,195,.45)', 3); line(c, part(pts, u), '#ffb04a', 5); G.dot(X(u), Y(st(u)), 8, '#ffe14a', 12); G.text(826, 102, 'Strength of the dead wall (sketch)', {fs: 14, w: 700}); G.text(X(.33), 322, 'Days 3 to 7: weakest', {fs: 13, col: BAD}); G.text(X(1), 340, 'Weeks', {fs: 12, col: '#9fb3c2', al: 'right'});
      G.text(826, 385, day < 1.2 ? 'First day' : day < 14 ? 'Day ' + Math.round(day) : 'Week ' + Math.round(day / 7), {fs: 26, w: 800, col: YEL}); vit(G, p, 670, 420, 312); G.title(p.title);
    };

    // ================================================================ the ventricles change shape over months and years. p.k: dilate | thick | rv | shrink | recover | thin
    A.remodel8 = (G, p) => {
      bg(G); const c = G.ctx, k = p.k || 'dilate', f = G.k(.8, 6.5), {sys} = beat(G, p.v?.hr || 78), T = {dilate: [72, 36, 102, 27, .45, 0, 12], thick: [72, 36, 52, 66, 1, 0, 12], rv: [70, 36, 60, 36, 1, .75, 26], shrink: [74, 38, 54, 30, 1, 0, 9], recover: [100, 27, 80, 34, .95, 0, 12], volume: [72, 36, 104, 38, .95, .1, 12], stiff: [72, 36, 66, 46, .95, 0, 12], stun: [74, 36, 74, 36, 1, 0, 12], rvfail: [70, 36, 54, 36, .9, 1, 14]}[k] || [72, 36, 118, 26, .45, 0, 12];
      const lvr = lerp(T[0], T[2], f), lvw = lerp(T[1], T[3], f), kin = lerp(k === 'recover' || k === 'stun' ? .35 : 1, T[4], f), rv = k === 'rvfail' ? lerp(.5, 1, f) : T[5] * f;
      const q = ring(G, 340, 330, 1.35, {lvr, lvw, sys, kin, rv, d: k === 'rv' ? .35 * f : k === 'rvfail' ? .3 + .55 * f : 0, rvw: lerp(k === 'rvfail' ? 24 : 12, T[6], f), rkin: k === 'rvfail' ? 1 - .7 * f : 1, ghost: (T[0] + T[1])});
      lbl(G, 330 + q.R * .8, 335 - q.R * .55, 'Dotted: where it started', 540, 105, G.k(.5, 1.5)); if (k === 'rv' || k === 'rvfail') lbl(G, 330 + q.ox - q.rx * .7, 335, k === 'rv' ? 'Right wall thickens' : 'Right ventricle stretched and weak', 120, 110, G.k(1.5, 2.5)); else lbl(G, 330 - q.R * .3, 335 + q.R * .82, {dilate: 'Wall stretched thin, chamber wide', thick: 'Thick wall, small chamber', shrink: 'Smaller heart, less blood', recover: 'Chamber shrinks back', volume: 'Bigger chamber holds the extra blood', stiff: 'A little thicker and stiffer', stun: 'The tip squeezes again, like the rest'}[k], 330, 568, G.k(1.5, 2.5));
      // sarcomeres: added side by side (thicker) or end to end (longer)
      box(c, 625, 80, 357, 210); G.text(803, 100, 'Inside one muscle cell', {fs: 14, w: 700}); const side = k === 'thick' || k === 'rv' || k === 'stiff', add = k === 'recover' ? 1 - f : k === 'stun' ? .5 : f, nx = side ? 4 : Math.round(3 + 4 * add), ny = side ? Math.round(2 + 4 * add) : k === 'shrink' ? Math.max(1, 3 - Math.round(2 * f)) : 3, sw = 46 * (1 - .14 * sys * kin);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = 803 - nx * sw / 2 + i * sw, y = 200 - ny * 12 + j * 24, nw = side ? j >= 2 : i >= 3; c.fillStyle = nw ? '#f0a050' : '#c4595a'; c.fillRect(x + 1, y, sw - 2, 18); c.fillStyle = 'rgba(40,8,14,.6)'; c.fillRect(x + sw * .3, y + 3, sw * .4, 12); c.fillStyle = '#f4e4d0'; c.fillRect(x, y - 1, 2.5, 20); }
      G.text(803, 274, side ? 'New units added side by side: thicker wall' : k === 'stun' ? 'No units are added or lost: the cell was only stunned' : k === 'recover' ? 'Extra units are taken away again' : k === 'shrink' ? 'Units are lost: muscle wastes' : 'New units added end to end: longer cell', {fs: 13, col: '#ffcf8a'});
      const wall = Math.round(lvw / 36 * 9), dia = Math.round(lvr / 72 * 48), yng = p.age === 'inf' || p.age === 'child',
        ef = Math.round(p.ef ? lerp(p.ef[0], p.ef[1], f) : k === 'dilate' ? lerp(60, 28, f) : k === 'recover' ? lerp(28, 55, f) : 62);
      G.readout(625, 306, 357, k === 'rv' || k === 'rvfail' ? [['Right ventricle: ' + (k === 'rv' ? yng ? 'wall thicker than the left' : 'wall ' + (3 + 5 * f).toFixed(0) + ' mm (normal 3 to 5)' : 'wide, squeezes poorly'), YEL], ['Septum is pushed toward the left side', PALE]]
        : yng ? [[lvw < T[1] - 2 ? 'Wall stretched thin' : lvw > T[1] + 2 ? 'Wall thicker than it was' : 'Wall as it was', lvw < T[1] - 2 ? BAD : PALE],
          [lvr > T[0] + 8 ? 'Chamber wide and round' : lvr < T[0] - 8 ? 'Chamber smaller than it was' : 'Chamber close to its own size', lvr > T[0] + 8 ? BAD : PALE],
          [`Ejection fraction about ${ef}% (usual above 55%)`, ef < 50 ? BAD : OK]]
        : [[`Left wall about ${wall} mm (normal 6 to 11)`, wall > 11 ? BAD : PALE], [`Chamber about ${dia} mm wide in diastole`, dia > 58 ? BAD : PALE], [`Ejection fraction about ${ef}%`, kin < .6 ? BAD : OK]], 14);
      vit(G, p, 625, 462, 357); G.title(p.title);
    };

    // ================================================================ blood flow to the organs. p.lo 0..1 lowest flow, p.warm: high flow, low pressure
    A.organs8 = (G, p) => {
      G.bg('#141820', '#05070a'); const c = G.ctx, f = G.k(.8, 6), lo = p.lo ?? .4, {sys} = beat(G, p.v?.hr || 110), up = p.up, fl = up ? lerp(lo, 1, f) : lerp(1, lo, f), warm = p.warm, none = lo < .2, baby = p.kid?.hr?.[1] >= 160;   // none: no output at all, as in cardiac arrest; p.br: words for the brain of this patient
      const O = [['Brain', 'brain', 122, 96, .75, p.br || (none ? 'unconscious' : baby ? 'sleepy, feeds poorly' : 'confused, sleepy')], ['Heart muscle', 'heart', 222, 74, .7, none ? 'no oxygen' : 'weaker beats'], ['Kidneys', 'kidney', 322, 58, .25, 'little urine'], ['Gut and liver', 'gut', 422, 84, .2, 'lactate rises'], ['Skin', '', 524, 0, .1, warm ? 'warm and red' : 'cold, mottled']], AO = curve([[178, 200], [196, 110], [262, 92], [300, 150], [304, 330], [304, 540]]);
      G.pipe(AO, 21, '#d8867e', '#7a0f1a'); G.flow(Math.round(10 + 18 * fl), 2, u => G.along(AO, u), .1 + .2 * fl, (x, y, i) => G.rbc(x + (i % 3 - 1) * 8, y, 9, i, RED));
      O.forEach(([n, im, y, w, keep, bad], i) => { const q = warm && i === 4 ? 1 : Math.max(lo * (i < 2 ? 1.3 : .6), 1 - (1 - fl) * (1.25 - keep * .7)), ff = clamp(q), r = 4 + 9 * ff, P = curve([[318, y + 4], [400, y - 4], [498, y]]); G.pipe(P, r, '#d8867e', '#7a0f1a'); G.flow(Math.round(3 + 11 * ff), 10 + i, u => G.along(P, u), .1 + .28 * ff, (x, yy, j) => G.rbc(x, yy, Math.min(8, r), j, RED));
        const pale = 1 - ff; if (im) { G.art(im, 566, y, w * 1.12, {tint: ['#56607e', .6 * pale]}); if (i === 3) G.art('liver', 624, y - 18, 78, {tint: ['#56607e', .6 * pale]}); if (i === 2) G.art(im, 622, y, w * 1.12, {flip: true, tint: ['#56607e', .6 * pale]}); } else { c.save(); RR(c, 508, y - 40, 136, 82, 12); c.clip(); G.skin(y - 22, 90); c.fillStyle = `rgba(${warm ? '220,60,50' : '96,84,140'},${warm ? .3 : .55 * pale})`; c.fillRect(500, y - 60, 160, 120); c.restore(); }
        G.text(676, y - 15, n, {fs: 17, w: 700, al: 'left'}); G.text(676, y + 15, ff < .55 ? bad : ff < .85 ? 'too little' : 'enough blood', {fs: 15, al: 'left', col: ff < .55 ? BAD : ff < .85 ? '#ffd27a' : OK}); c.fillStyle = 'rgba(255,255,255,.12)'; RR(c, 866, y - 9, 114, 18, 9); c.fill(); c.fillStyle = ff < .55 ? '#ff6a5a' : ff < .85 ? '#ffc04a' : '#5fe08a'; RR(c, 866, y - 9, Math.max(18, 114 * ff), 18, 9); c.fill(); });
      G.art('heart', 150, 300, 250 * (1 - .035 * sys), {tint: ['#5a4a60', .3 * (1 - fl)]});
      const sv0 = p.v && p.v.svo2; if (p.lac) { const lac = up ? lerp(p.lac, 1.4, f) : lerp(1.2, p.lac, f); G.text(135, 500, 'Lactate ' + lac.toFixed(1), {fs: 24, w: 800, col: lac > 2.5 ? BAD : OK}); G.text(135, 527, 'normal under 2', {fs: 12, col: '#9fb3c2'}); }   // only a number this patient's record has
      else if (sv0) { const sv = up ? lerp(sv0, 70, f) : lerp(70, sv0, f); G.text(135, 500, 'SvO\u2082 ' + Math.round(sv) + '%', {fs: 24, w: 800, col: sv < 60 ? BAD : OK}); G.text(135, 527, 'in the returning blood, normal 65 to 75', {fs: 12, col: '#9fb3c2'}); } G.text(923, 84, 'Flow', {fs: 14, col: '#9fb3c2'}); if (p.v) G.text(135, 560, `BP ${p.v.sbp}/${p.v.dbp}  HR ${p.v.hr}`, {fs: 17, w: 700}); G.title(p.title);
    };

    // ================================================================ blood volume: how full the circulation is
    A.tank8 = (G, p) => {
      G.bg('#141820', '#05070a'); const c = G.ctx, f = G.k(.8, 5), loss = (p.loss ?? 15) * f, full = 1 - loss / 100, {sys} = beat(G, lerp(75, p.v?.hr || 100, f));
      const y0 = 120, h = 400, X = 90, w = 190; c.strokeStyle = '#8aa0b0'; c.lineWidth = 5; RR(c, X, y0, w, h, 26); c.stroke(); c.save(); RR(c, X + 4, y0 + 4, w - 8, h - 8, 22); c.clip(); const top = y0 + h * (1 - full); c.fillStyle = '#8a1420'; c.beginPath(); c.moveTo(X, y0 + h); for (let x = 0; x <= w; x += 8) c.lineTo(X + x, top + Math.sin(x * .05 + G.t * 2.2) * 5); c.lineTo(X + w, y0 + h); c.fill(); G.swarm(40, 4, X + 14, top + 16, w - 28, Math.max(10, y0 + h - top - 30), (x, y, i) => G.rbc(x, y, 12, i), 9); c.restore();
      for (const [q, t] of [[15, '15%'], [30, '30%'], [40, '40%']]) { const y = y0 + h * q / 100; line(c, [[X + w, y], [X + w + 16, y]], '#ffcf8a', 2.5); G.text(X + w + 22, y, t + ' lost', {fs: 13, al: 'left', col: '#ffcf8a'}); }
      const lk = p.src || 'Bleeding'; line(c, curve([[X + 90, y0 + h], [X + 92, y0 + h + 34], [X + 130, y0 + h + 54]]), '#b01c26', 7); G.flow(8, 9, u => [X + 92 + u * 60, y0 + h + 10 + u * 60], .8, (x, y) => G.dot(x, y, 6, '#c8242c')); G.text(X + 200, 562, lk, {fs: 15, col: BAD, al: 'left'});
      // small full/empty ventricle and the vessel that clamps down
      ring(G, 540, 230, .8, {lvr: 72 * (1 - loss / 100), lvw: 38, sys, kin: 1.15, rv: 0}); G.text(520, 348, loss > 12 ? 'Less blood in, smaller beats' : 'Beats still full', {fs: 15, w: 700});
      const sq = clamp(loss / 32), r = 58 - 34 * sq; c.save(); c.translate(540, 468); for (let i = 0; i < 16; i++) { c.save(); c.rotate(i / 16 * TAU); c.fillStyle = G.mix('#b0606a', '#e0404c', sq); c.beginPath(); c.ellipse(r + 16, 0, 13 + 5 * sq, 8, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = '#3a0c14'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); G.swarm(6, 5, 540 - r * .6, 468 - r * .5, r * 1.2, r, (x, y, i) => G.rbc(x, y, 9, i), 4); G.text(540, 566, sq > .3 ? 'Skin and gut arteries clamp down' : 'Arteries relaxed', {fs: 15, w: 700});
      const v = p.v || {}, pp = (v.sbp || 110) - (v.dbp || 70), row = (y, n, a, max, col, t) => { G.text(700, y, n, {fs: 15, al: 'left', w: 700}); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(700, y + 14, 270, 16); c.fillStyle = col; c.fillRect(700, y + 14, 270 * clamp(a / max), 16); G.text(970, y, t, {fs: 16, w: 800, al: 'right', col}); };
      row(120, 'Heart rate', lerp(75, v.hr || 100, f), 180, '#5fe08a', Math.round(lerp(75, v.hr || 100, f))); row(200, 'Systolic pressure', lerp(118, v.sbp || 110, f), 160, '#ff9ab0', Math.round(lerp(118, v.sbp || 110, f))); row(280, 'Pulse pressure', lerp(42, pp, f), 60, '#ffcf6a', Math.round(lerp(42, pp, f))); row(360, 'Urine (mL/h)', lerp(60, p.urine ?? 40, f), 80, '#ffe066', Math.round(lerp(60, p.urine ?? 40, f)));
      G.readout(690, 430, 290, [[p.say || 'Pressure holds while the vessels can still squeeze', YEL]], 14); G.title(p.title);
    };

    // ================================================================ blood backs up into the veins: neck, liver, belly, legs
    A.back8 = (G, p) => {
      G.bg('#141a24', '#05080c'); const c = G.ctx, f = p.dry ? 1 - G.k(1, 6) : G.k(.8, 6), cx = 250, cvp = lerp(6, p.v?.cvp && p.v.cvp > 9 ? p.v.cvp : 18, f);
      const b = 1 + .05 * beat(G, p.v?.hr || 90).sys, K = 1.1, w = 3 + 5 * f, V = [curve([[-5, -205], [-8, -180], [-3, -158], [3, -146]]), curve([[-25, 215], [-24, 120], [-18, 40], [-3, 4], [-2, -60], [2, -120]]), curve([[25, 215], [24, 120], [18, 40], [2, 6], [-1, -20]])], at = G.man(cx, 320, K, {wide: f, legs: f, org: {liver: [1, ['#4a1030', .45 * f], 1 + .2 * f], heart: [1, 0, b * (1 + .12 * f)], lungs: [.55]}, inside: c => { c.fillStyle = `rgba(150,200,236,${.5 * f})`; c.beginPath(); c.ellipse(0, 0, 40 + 8 * f, 34, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 26, 178, 13, 52, 0, 0, TAU); c.fill(); } }, over: c => { for (const q of V) G.pipe(q, w * .62, '#6d7ad0', '#28337c'); for (const [i, q] of V.entries()) G.flow(7, 3 + i, u => G.along(q, u), .12 * (1 - .75 * f), (x, y) => G.dot(x, y, 2, '#cfd8ff', 0)); }});
      lbl(G, ...at(-8, -182), f > .4 ? 'Neck veins stand out' : 'Neck veins flat', 80, 90, G.k(.6, 1.4)); lbl(G, ...at(-26, -76), 'Liver swells', 80, 330, G.k(1.4, 2.4)); lbl(G, ...at(26, 6), 'Fluid in the belly', 420, 420, G.k(2.2, 3.2) * (p.dry ? 1 : f)); lbl(G, ...at(30, 190), 'Swollen legs', 420, 545, G.k(2.2, 3.2));
      // one liver lobule or capillary close-up: pressure pushes water out
      box(c, 520, 80, 462, 280); c.save(); RR(c, 526, 86, 450, 268, 6); c.clip(); G.tissue(526, 86, 450, 268, G.mix('#a06a50', '#7a4a4c', f), 6, 110, .9); vessel(G, curve([[526, 200], [660, 190], [820, 225], [980, 210]]), 26 + 12 * f, '#7078c0', '#1c1c48'); G.flow(16, 7, u => [526 + u * 450, 205 + Math.sin(u * 24) * 16], .16 * (1 - .7 * f), (x, y, i) => G.rbc(x, y, 11, i, BLUE)); G.flow(Math.round(26 * f), 12, u => [540 + ((u * 37) % 1) * 420, 205 + ((u * 19) % 1 > .5 ? 1 : -1) * lerp(30, 118, u)], .25, (x, y) => G.dot(x, y, 4.5, '#a8dcff', 4)); c.restore(); lbl(G, 700, 300, f > .3 ? 'Water is pushed out of the vein' : 'Veins empty easily', 760, 335, G.k(2, 3)); G.text(752, 104, 'Small vein, close up', {fs: 14, w: 700});
      G.readout(520, 376, 462, [['Pressure in the veins (CVP) ' + Math.round(cvp) + ' mmHg', cvp > 10 ? BAD : OK], [p.say || 'The right heart cannot take the blood that waits in front of it', PALE]], 15); vit(G, p, 520, 478, 462); G.title(p.title);
    };

    // ================================================================ septum pushed over. p.k: pe (right side overloaded) | tamp | constrict (the two sides share a fixed space, swings with breathing)
    A.sept8 = (G, p) => {
      bg(G); const c = G.ctx, k = p.k || 'pe', f = G.k(.8, 5.5), {sys} = beat(G, p.v?.hr || 110), br = Math.sin(G.t * TAU / 5), ins = (br + 1) / 2, shared = k !== 'pe', d = shared ? f * (.15 + .6 * ins) : .85 * f, rv = shared ? .1 + .3 * ins * f : .95 * f;
      if (shared) { c.fillStyle = k === 'tamp' ? rad(c, 280, 335, 250, '#8e1f2a', '#4a0a12') : '#efe3bd'; c.beginPath(); c.ellipse(280, 335, 250, 215, 0, 0, TAU); c.fill(); if (k === 'tamp') G.swarm(46, 21, 60, 150, 440, 370, (x, y, i) => { if (((x - 280) / 235) ** 2 + ((y - 335) / 200) ** 2 < 1) G.rbc(x, y, 9, i, '#b02030'); }, 3); c.strokeStyle = '#e6c9a8'; c.lineWidth = k === 'constrict' ? 16 : 5; c.stroke(); }
      const q = ring(G, 330, 335, shared ? 1.05 : 1.35, {lvr: lerp(72, shared ? 62 : 56, f), lvw: 35, rv, d, sys, rkin: k === 'pe' ? 1 - .75 * f : .6, rvw: 11});
      lbl(G, 330 - q.R * .5, 335, 'Septum bows into the left ventricle', 330, 568, G.k(2, 3)); lbl(G, 330 + q.ox - q.rx * .55, 300, k === 'pe' ? 'Right ventricle balloons' : ins > .5 ? 'Breath in: right side fills' : 'Breath out: right side gives way', 130, 100, G.k(.8, 1.6)); lbl(G, 365, 330, 'Left ventricle: less room, smaller beat', 520, 130, G.k(2, 3)); if (shared) lbl(G, 480, 470, k === 'tamp' ? 'Fluid: the total space is fixed' : 'Rigid shell: the total space is fixed', 560, 540, G.k(1, 2));
      box(c, 640, 80, 342, 215); G.text(811, 100, shared ? 'Arterial pressure and breathing' : 'Pressure in the right ventricle', {fs: 14, w: 700});
      if (shared) { const run = G.t * .2, S0 = p.v?.sbp || 95; G.wave(655, 250, 312, 120, u => { const tt = u * 10 / 5 + run * 1, bi = (Math.sin(tt * TAU) + 1) / 2, bt = ((u * 10 + G.t) * 1.8) % 1; return (bt < .2 ? bt / .2 : Math.exp(-(bt - .2) * 2.4)) * (1 - .38 * f * bi); }, '#ff9ab0', 2.6); G.text(811, 276, `Falls ${Math.round(6 + 14 * f)} mmHg with each breath in (normal under 10)`, {fs: 13, col: f > .5 ? BAD : PALE}); }
      else { const m = lerp(25, Math.max(45, p.v?.pas || 55), f); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(670, 150, 280, 26); c.fillStyle = m > 35 ? '#ff6a5a' : '#5fe08a'; c.fillRect(670, 150, 280 * clamp(m / 90), 26); G.text(811, 200, Math.round(m) + ' mmHg', {fs: 24, w: 800}); G.text(811, 240, 'A thin wall made for 25. It stretches,', {fs: 13, col: PALE}); G.text(811, 260, 'and its own blood supply drops', {fs: 13, col: PALE}); }
      vit(G, p, 640, 460, 342); G.readout(640, 312, 342, [[p.say || (shared ? 'What one side gains, the other side loses' : 'Right side full, left side empty'), YEL], ['Less blood leaves for the body', PALE]], 15); G.title(p.title);
    };

    // ================================================================ pressure inside the sac against volume: slow and fast filling
    A.pcurve8 = (G, p) => {
      G.bg('#17171c', '#060609'); const c = G.ctx, k = p.k || 'slow', f = G.k(.8, 6.5), slow = k === 'slow', fast = q => 1.5 + 26 * Math.pow(Math.max(0, (q - .06) / .16), 2.6), sl = q => 1.5 + 26 * Math.pow(Math.max(0, (q - .55) / .4), 2.6);
      const X = q => 90 + q * 500, Y = m => 500 - Math.min(30, m) / 30 * 360; box(c, 30, 80, 600, 490); line(c, [[90, 110], [90, 500], [600, 500]], 'rgba(255,255,255,.5)', 2); G.text(345, 545, 'Fluid in the sac', {fs: 15, col: '#9fb3c2'}); G.text(104, 100, 'Pressure in the sac (mmHg)', {fs: 14, col: '#9fb3c2', al: 'left'});
      for (const [q, t] of [[.1, '100 mL'], [.25, '250'], [.5, '500'], [.75, '1 L'], [1, '2 L']]) G.text(X(q), 520, t, {fs: 13, col: '#9fb3c2'}); for (const m of [10, 20]) { line(c, [[90, Y(m)], [600, Y(m)]], 'rgba(255,255,255,.12)', 1); G.text(76, Y(m), m, {fs: 13, col: '#9fb3c2'}); }
      c.fillStyle = 'rgba(255,90,70,.12)'; c.fillRect(90, 110, 510, Y(14) - 110); G.text(590, 126, 'Right heart collapses here', {fs: 14, col: BAD, al: 'right'});
      const mk = fn => { const P = []; for (let i = 0; i <= 80; i++) { const m = fn(i / 80); if (m > 29.5) break; P.push([X(i / 80), Y(m)]); } return P; }, F = mk(fast), L = mk(sl); line(c, F, slow ? 'rgba(255,138,122,.35)' : '#ff8a7a', slow ? 3 : 6); line(c, L, slow ? '#7fd0ff' : 'rgba(127,208,255,.35)', slow ? 6 : 3); const P = slow ? L : F, d = P[Math.min(P.length - 1, Math.floor((slow ? .82 : .9) * f * P.length))]; G.dot(d[0], d[1], 11, '#ffe14a', 14);
      G.text(X(.27), Y(24), 'Minutes', {fs: 16, w: 800, col: '#ff9a8a', al: 'left'}); G.text(X(.6), Y(20), 'Weeks', {fs: 16, w: 800, col: '#9fdcff', al: 'left'});
      // the heart inside its sac, sac size from the volume
      const e = slow ? f * 1.25 : f * .35, col = slow ? .1 * f : f, {sys} = beat(G, p.v?.hr || 100), hx = 810, hy = 265; c.fillStyle = '#efe3bd'; c.beginPath(); c.ellipse(hx, hy, 104 + 62 * e, 112 + 52 * e, .15, 0, TAU); c.fill(); c.fillStyle = '#d9b45e'; c.beginPath(); c.ellipse(hx, hy, 98 + 60 * e, 106 + 50 * e, .15, 0, TAU); c.fill(); const sw = Math.sin(G.t * 3) * 8 * e; c.fillStyle = rad(c, hx + sw, hy, 105, '#c4595a', '#5a1820'); c.beginPath(); c.ellipse(hx + 12 + sw, hy, 78 - 5 * sys, 98 - 5 * sys, .3, 0, TAU); c.fill(); c.fillStyle = '#4a4a94'; c.beginPath(); c.ellipse(hx - 34 + sw + 16 * col * (1 - sys), hy + 14, 34 * (1 - .5 * col * (1 - sys)), 62, .25, 0, TAU); c.fill();
      lbl(G, hx - 34, hy + 14, col > .5 ? 'Right side caves in' : 'Right side still fills', 700, 100, G.k(2, 3)); lbl(G, hx + 90 + 30 * e, hy + 70, slow ? 'Sac has stretched' : 'Sac cannot stretch in time', 850, 448, G.k(1.5, 2.5)); vit(G, p, 650, 478, 332); G.title(p.title);
    };
    Object.assign(K, {A8: A, H8: {lerp, ease, g1, hash, RR, line, poly, rad, curve, part, vessel, beat, box, spark, bg, vit, fibers, ring, BLUE, RED, YEL, PALE, OK, BAD, TAU}});
    return A;
  };
  const old = H.anims; H.anims = h => Object.assign(old ? old(h) : {}, anims(h));
})();
