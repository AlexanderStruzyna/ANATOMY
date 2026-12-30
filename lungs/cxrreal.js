// cxrreal.js: the chest X-ray of 🎬 Step by step in the lung simulator, on a real film.
// The film is the real PA chest X-ray that ../realscan.js already ships (scans/base.bin, credited in References). The
// findings of the case are painted onto it in film units, inside the real lung outlines, so a pneumothorax stays inside
// the chest wall, fluid has a meniscus, a deep tube runs into the RIGHT main bronchus, and so on.
//   LungCXR.film(p) -> {base, cv, at, plain}   base = the film with nothing added, cv = with the findings, at = where to point
//   null until the real scans have loaded (walklung.js then keeps its drawn picture).
// p is what cxrParams() in walklung.js makes for the case. Sides: 0 = the patient's right (LEFT of the picture), 1 = left.
// Lobes: 0 right upper, 1 right middle, 2 right lower, 3 left upper, 4 left lower.
(() => {
  if (window.LungCXR) return;
  const TAU = Math.PI * 2, CACHE = {};
  // lung outlines on the 420 x 420 film (apex, side wall, costophrenic angle, dome of the diaphragm, heart border, mediastinum)
  const RL = [[150, 48], [112, 68], [82, 118], [65, 190], [57, 260], [53, 336], [92, 319], [132, 309], [154, 301], [159, 250], [171, 200], [183, 150], [186, 90], [171, 55]];
  const LL = [[266, 48], [300, 66], [330, 110], [348, 180], [356, 250], [360, 341], [320, 323], [291, 313], [289, 280], [271, 232], [251, 190], [240, 150], [236, 90], [246, 55]];
  const HIL = [[168, 172], [252, 162]];                                            // right and left hilum
  const Z = [[128, 112, 44, 46], [132, 238, 32, 24], [104, 276, 44, 36], [300, 120, 42, 52], [318, 276, 38, 36]];   // lobes: x, y, rx, ry
  const path = (x, pts) => { pts.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); };
  const W = 800, D = 130;                                                           // film values: white opacity, dark air
  function paint(P, p) {
    const r = P.rnd, x = P.x, list = v => v == null ? [] : [].concat(v);
    const inLung = (s, f) => { P.clip(c => path(c, s ? LL : RL)); f(); P.end(); };
    const inLungs = f => { P.clip(c => { path(c, RL); path(c, LL); }); f(); P.end(); };
    const cloud = (cx, cy, rx, ry, n, a, v = W) => { for (let i = 0; i < n; i++) { const t = r() * TAU, d = Math.pow(r(), .7); P.blob(cx + Math.cos(t) * rx * d, cy + Math.sin(t) * ry * d, 6 + r() * rx * .28, 5 + r() * ry * .28, v, {w: .4, a, s: i}); } };
    if (p.hyp) inLungs(() => { P.poly(RL, 60, .16); P.poly(LL, 60, .16); });   // over-inflated lungs are blacker
    // ground glass: a faint veil that leaves the vessels showing
    inLungs(() => { for (const k of list(p.ggo)) { const [cx, cy, rx, ry] = Z[k]; cloud(cx, cy, rx * 1.15, ry * 1.15, 26, .055, 720); } });
    if (p.veil != null) inLung(p.veil, () => { const q = p.veil ? LL : RL; P.poly(q, 700, .42); });   // supine hemothorax: the whole side is gray-white
    if (p.batwing) inLungs(() => { for (const [hx, hy] of HIL) { const s = hx < 210 ? -1 : 1; cloud(hx + s * 26, hy + 22, 46, 52, 46, .1); cloud(hx + s * 14, hy + 12, 26, 32, 20, .12); } });
    // consolidation with dark air bronchograms
    inLungs(() => { for (const k of list(p.cons)) { const [cx, cy, rx, ry] = Z[k]; cloud(cx, cy, rx, ry, 58, .16);
      const s = cx < 210 ? 1 : -1; for (let i = 0; i < 3; i++) P.line([[cx + s * (rx * .7 - i * 9), cy - ry * .5 + i * 6], [cx + s * (rx * .25 - i * 8), cy - ry * .1 + i * 7], [cx - s * (i * 7), cy + ry * .45 + i * 3]], 330, 2.2, .45); } });
    // collapse: a dense wedge with loss of volume
    const COL = [[[186, 58], [150, 50], [118, 68], [104, 98], [150, 118], [184, 140]], null, [[184, 214], [152, 262], [112, 313], [160, 305], [186, 302]], null, [[236, 214], [262, 262], [301, 319], [250, 324], [234, 324]]];
    for (const k of list(p.collapse)) { if (COL[k]) { x.filter = 'blur(3px)'; P.poly(COL[k], 850, k === 4 ? .5 : .62); x.filter = 'none'; } else if (k === 1) P.blob(150, 246, 26, 17, 820, {a: .5}); else inLung(1, () => cloud(286, 128, 44, 66, 40, .09, 760)); }
    if (p.lungdown != null) inLung(p.lungdown, () => { const q = p.lungdown ? LL : RL; x.filter = 'blur(4px)'; P.poly(q, 830, .66); x.filter = 'none'; cloud(q[4][0] + (p.lungdown ? -40 : 40), 200, 46, 110, 40, .1, 860); });
    // nodules
    if (p.nod) inLungs(() => { const {z = 'all', n = 20, r: R = 2, cav} = p.nod; for (let i = 0; i < n; i++) { const s = r() < .5 ? 0 : 1, q = s ? LL : RL; let X, Y; for (let t = 0; t < 30; t++) { X = (s ? 240 : 60) + r() * 120; Y = z === 'upper' ? 62 + r() * 150 : 70 + r() * 240; x.beginPath(); path(x, q); if (x.isPointInPath(X, Y)) break; }
      const rr = R * (.7 + r() * .7); P.el(X, Y, rr, rr * (.85 + r() * .3), 790, 0, R > 4 ? .62 : .5); if (cav && i % 2 === 0 && rr > 4) P.el(X, Y - 1, rr * .5, rr * .5, D, 0, .7); } });
    if (p.pmf) inLungs(() => { for (const [cx, cy] of [[140, 108], [292, 110]]) { cloud(cx, cy, 15, 21, 16, .2, 820); P.blob(cx, cy, 13, 19, 820, {w: .35, a: .4, rot: cx < 210 ? .3 : -.3}); } });
    if (p.mass != null) { const [cx, cy] = Z[p.mass], s = cx < 210 ? 1 : -1; P.blob(cx + s * 20, cy + 22, 21, 19, 860, {w: .28, a: .88}); }
    if (p.nod1) P.el(p.nod1[0], p.nod1[1], p.nod1[2], p.nod1[2] * .9, 760, 0, .5);
    if (p.cavity != null) { const [cx, cy] = Z[p.cavity], X = cx, Y = cy - 8; P.el(X, Y, 19, 18, D, 0, .78); P.ring(X, Y, 19, 18, 840, 5.5); x.save(); x.beginPath(); x.ellipse(X, Y, 17, 16, 0, 0, TAU); x.clip(); x.fillStyle = P.col(820, .95); x.fillRect(X - 20, Y + 5, 40, 20); x.restore(); }
    if (p.hila) for (const [hx, hy] of HIL) { const s = hx < 210 ? -1 : 1; P.blob(hx + s * 4, hy - 6, 17, 24, 770, {w: .45, a: .46}); P.blob(hx + s * 9, hy + 15, 13, 15, 770, {w: .45, a: .4, s: 2}); }
    if (p.pa) { x.filter = 'blur(2px)'; for (const [hx, hy] of HIL) { const s = hx < 210 ? -1 : 1; P.blob(hx + s * 3, hy + 2, 13, 27, 760, {w: .18, a: .42, rot: s * .4}); P.blob(hx + s * 12, hy + 22, 8, 16, 740, {w: .2, a: .3, rot: s * .7, s: 3}); } P.blob(232, 132, 11, 16, 800, {w: .12, a: .4}); x.filter = 'none'; }
    if (p.retic) inLungs(() => { for (const cx of [102, 320]) { cloud(cx, 268, 40, 42, 22, .05, 720); for (let i = 0; i < 230; i++) { const t = r() * TAU, d = Math.sqrt(r()), X = cx + Math.cos(t) * 46 * d, Y = 262 + Math.sin(t) * 52 * d, a = r() * TAU, L = 3 + r() * 5; P.line([[X, Y], [X + Math.cos(a) * L, Y + Math.sin(a) * L]], 730, .9, .34); } } });
    if (p.plate) inLungs(() => { for (const s of p.up != null ? [] : [0, 1]) { const X = s ? 322 : 104, d = s ? -1 : 1; P.line([[X - 34, 286 + s * 3], [X, 281 + s * 3], [X + 34, 288 + s * 3]], 770, 3, .62); P.line([[X - 22 * d, 300], [X + 14 * d, 297]], 760, 2.4, .5); } });
    if (p.tram) inLungs(() => { for (const cx of [108, 316]) for (let i = 0; i < 7; i++) { const X = cx - 30 + r() * 60, Y = 236 + r() * 60, a = 1 + r() * 1.2, L = 14 + r() * 12, dx = Math.cos(a) * L, dy = Math.sin(a) * L; P.line([[X, Y], [X + dx, Y + dy]], 740, 1, .42); P.line([[X + 3.5, Y - 2], [X + 3.5 + dx, Y - 2 + dy]], 740, 1, .42); if (i % 2) P.ring(X - 6, Y + 8, 4, 4, 750, 1.1, 0, .45); } });
    if (p.pleural != null) { const q = (p.pleural ? LL : RL).slice(1, 6); for (let i = 0; i < q.length - 1; i++) for (let t = 0; t < 3; t++) { const u = (t + .5) / 3, s = p.pleural ? -1 : 1; P.blob(q[i][0] + (q[i + 1][0] - q[i][0]) * u + s * 5, q[i][1] + (q[i + 1][1] - q[i][1]) * u, 7 + r() * 4, 11 + r() * 5, 830, {a: .7, s: i * 3 + t}); } }
    // pleural fluid: white from the base up, with a meniscus that climbs the side wall
    for (const s of list(p.eff)) { const big = p.effBig || .6, d = s ? -1 : 1, wall = s ? 364 : 49, mid = s ? 288 : 160, top = 336 - 235 * big, in1 = 336 - 95 * big;
      const side = (s ? LL : RL).map((q, n) => n === 5 ? [q[0] + (s ? 4 : -4), q[1] + 6] : n === 6 || n === 7 ? [q[0], q[1] + 7] : n === 8 && !s ? [q[0] + 8, q[1] + 7] : q);
      P.clip(c => path(c, side));
      for (const [dy, a] of [[0, .45], [7, .6], [16, .8]]) { x.beginPath(); x.moveTo(wall, top + dy); x.bezierCurveTo(wall + d * 10, top + dy + (in1 - top) * .7, wall + d * 44, in1 + dy - 2, mid, in1 + dy + 5); x.lineTo(mid, 352); x.lineTo(wall, 352); x.closePath(); x.fillStyle = P.col(850, a); x.filter = 'blur(2.5px)'; x.fill(); x.filter = 'none'; }
      P.end(); }
    // one half of the diaphragm stands high (its nerve is paralyzed): a smooth white dome with the stomach's air under it on the left, and flat collapse on top
    if (p.up != null) { const f = X => p.up ? X : 420 - X;
      for (const [dy, bl, al] of [[-1, 4, .5], [2, 1.6, .9]]) { x.filter = `blur(${bl}px)`; x.beginPath(); x.moveTo(f(236), 366); x.lineTo(f(240), 322 + dy); x.bezierCurveTo(f(272), 296 + dy, f(296), 254 + dy, f(326), 256 + dy); x.bezierCurveTo(f(343), 257 + dy, f(353), 272 + dy, f(358), 300 + dy); x.lineTo(f(360), 346); x.bezierCurveTo(f(340), 362, f(300), 368, f(236), 366); x.closePath(); x.fillStyle = P.col(815, al); x.fill(); } x.filter = 'none';
      if (p.up) { P.blob(320, 283, 21, 11, 560, {w: .2, a: .5, rot: .14}); P.blob(314, 281, 12, 7, 470, {w: .2, a: .4, rot: .1, s: 2}); } P.line([[f(290), 247], [f(318), 240], [f(342), 246]], 760, 2.6, .5); P.line([[f(302), 233], [f(328), 230]], 740, 1.8, .35); }
    // pneumothorax: no lung markings outside a thin white pleural line; the lung is pulled toward its hilum
    if (p.ptx != null) { const s = p.ptx, q = s ? LL : RL, [hx, hy] = HIL[s], k = 1 - (p.ptxSize || .5) * .62, inner = q.map(([a, b]) => [hx + (a - hx) * k, hy + 14 + (b - hy - 14) * (k + (1 - k) * .25)]);
      const tc = document.createElement('canvas'); tc.width = tc.height = 420; const tx = tc.getContext('2d');
      tx.beginPath(); path(tx, q); tx.fillStyle = P.col(90, .72); tx.fill(); tx.globalCompositeOperation = 'destination-out'; tx.fillStyle = '#000'; tx.beginPath(); path(tx, inner); tx.fill();
      inLung(s, () => { x.drawImage(tc, 0, 0); P.poly(inner, 560, .08 + (1 - k) * .5); x.beginPath(); path(x, inner); x.strokeStyle = P.col(700, .9); x.lineWidth = 1.5; x.stroke(); }); }
    if (p.wedge != null) { const s = p.wedge; P.poly(s ? [[358, 288], [322, 300], [357, 322]] : [[56, 288], [92, 300], [56, 322]], 790, .7); }
    if (p.lines) for (const s of [0, 1]) for (let i = 0; i < 5; i++) { const X = s ? 352 : 60, d = s ? -1 : 1; P.line([[X, 276 + i * 8], [X + d * 15, 276 + i * 8]], 780, 1.1, .75); }
    // bowel in the left chest (diaphragm hernia or rupture)
    if (p.bowel) inLung(1, () => { x.filter = 'blur(3px)'; P.poly(LL.slice(3, 10), 700, .5); x.filter = 'none'; for (const [cx, cy, rx, ry] of [[314, 292, 27, 17], [298, 256, 22, 16], [330, 236, 20, 15], [303, 212, 21, 14], [327, 188, 17, 13], [300, 176, 14, 11]]) { const a = r() - .5; P.blob(cx, cy, rx, ry, 250, {w: .22, a: .55, rot: a}); P.blob(cx, cy, rx, ry, 740, {w: .22, a: .6, rot: a, lw: 1.7}); P.line([[cx - rx * .5, cy - ry * .2], [cx, cy + ry * .1], [cx + rx * .5, cy - ry * .15]], 640, 1, .4); } });
    // tubes and lines
    if (p.ett === 'trach') { P.line([[207, 30], [206, 52], [206, 76]], 960, 3.4, .9); P.line([[196, 31], [218, 31]], 940, 2.4, .85); }
    else if (p.ett) { const deep = p.ett === 'deep', tip = deep ? [190, 152] : [206, 102]; P.line(deep ? [[205, 6], [206, 60], [207, 124], tip] : [[205, 6], [206, 60], tip], 960, 2.6, .92); P.line(deep ? [[202, 6], [203, 60], [204, 122], [188, 149]] : [[202, 6], [203, 60], [203, 102]], 300, .9, .55); }
    if (p.drain != null) { const s = p.drain, d = s ? -1 : 1, w = s ? 372 : 42; P.line([[w - d * 10, 262], [w + d * 30, 240], [w + d * 62, 170], [w + d * 74, 96]], 950, 2.8, .85); }
  }
  function warp(p) {
    const s = [];
    if (p.shift) s.push([208, 205, 17 * p.shift, 0, 105]);
    if (p.lungdown != null) s.push([208, 205, p.lungdown ? 15 : -15, 0, 105]);
    if (p.bigHeart) s.push([288, 272, 27, 0, 58], [160, 268, -12, 0, 42]);
    if (p.pa) s.push([160, 262, -15, 0, 46]);
    if (p.hyp) s.push([104, 312, 0, 15, 60], [322, 320, 0, 15, 60]);
    if (p.lowvol) s.push([104, 300, 0, -17, 52], [322, 306, 0, -16, 52]);
    return s.length ? s : null;
  }
  function at(p) {
    const z = k => [Z[k][0], Z[k][1]], one = v => [].concat(v)[0];
    if (p.ptx != null) return p.ptx ? [338, 110] : [78, 110];
    if (p.up != null) return p.up ? [326, 256] : [94, 256];
    if (p.eff != null) return one(p.eff) ? [330, 318] : [84, 314];
    if (p.ett === 'deep') return [190, 152];
    if (p.cavity != null) return z(p.cavity);
    if (p.mass != null) return z(p.mass);
    if (p.collapse != null) return z(one(p.collapse));
    if (p.lungdown != null) return z(p.lungdown ? 3 : 0);
    if (p.cons) return z(p.cons[0]);
    if (p.bowel) return [306, 250];
    if (p.wedge != null) return p.wedge ? [345, 302] : [70, 302];
    if (p.batwing || p.hila || p.pa) return HIL[0];
    if (p.nod || p.pmf) return [140, 110];
    if (p.nod1) return [p.nod1[0], p.nod1[1]];
    if (p.retic || p.plate || p.tram || p.lowvol) return [104, 290];
    if (p.ggo) return z(2);
    if (p.bigHeart) return [290, 270];
    return null;
  }
  window.LungCXR = {film(p) {
    const RS = window.RealScan; if (!RS) return null; if (!RS.ready) { RS.load(); return null; }
    const q = Object.assign({}, p); delete q.note; delete q.title; const key = JSON.stringify(q);
    if (CACHE[key]) return CACHE[key];
    const base = CACHE.__base || (CACHE.__base = RS.make('xch', {ol: 0})); if (!base) return null;
    const plain = key === '{}';
    const cv = plain ? base : RS.make('xch', {paint: P => paint(P, q), shift: warp(q), soft: 2.4, noise: 4, ol: 0, seed: 'cxr' + key.length});
    return CACHE[key] = {base, cv, at: at(q), plain};
  }, RL, LL};
})();
