// musculoskeletal/buildkit2.js: pictures for built cases (window.MSKCUT). All are drawn on a 640 x 360 canvas and return
// anchor points {key: [x, y]} for the numbered marks.
//   xr(c, o)    X-ray of a broken or dislocated part. o = {kind: 'shaft' | 'two' | 'hip' | 'shoulder' | 'wrist' | 'ankle' | 'knee' | 'elbow',
//               k: displacement 0 to 1.6, ang: degrees, pat, open, where ('neck' | 'troch'), dis ('ant' | 'post' | 'pat'), frx: extra chip}
//   sec(c, o)   cross-section of a limb. o = {kind: 'leg' | 'forearm' | 'thigh' | 'arm', hot: [compartment keys], pr: {key: mmHg},
//               fasc: 1 (release cuts), brk: 1 (bone broken, blood around it), open: 1 (wound down to the bone), nv: 'key' (bundle in trouble)}
//   joint(c, o) a joint out of its socket, cut open. o = {out: 0 to 1, nerve: 1, vessel: 1, chip: 1}
//   gauge(c, o) compartment pressure against the diastolic pressure. o = {pr, dbp}
(() => {
  const TAU = Math.PI * 2, BONE = '#d9d9d2', MED = '#9c9c96';
  const soft = (c, x, y, rx, ry, a = 0.2) => { c.fillStyle = `rgba(150,150,150,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
  function tube(c, pts, w, o = {}) {
    c.save(); c.lineCap = o.cap || 'butt'; c.lineJoin = 'round';
    const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
    c.strokeStyle = o.col || BONE; c.lineWidth = w; path(); c.stroke();
    if (w > 12) { c.strokeStyle = o.med || MED; c.lineWidth = w * 0.52; path(); c.stroke(); }
    c.restore();
  }
  function disc(c, x, y, r, ry, o = {}) {
    const g = c.createRadialGradient(x, y, 1, x, y, Math.max(r, ry || r)); g.addColorStop(0, o.med || '#a9a9a2'); g.addColorStop(0.78, o.med || '#a9a9a2'); g.addColorStop(1, o.col || BONE);
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, ry || r, o.rot || 0, 0, TAU); c.fill();
  }
  const crack = (c, pts, w = 3) => { c.save(); c.strokeStyle = '#0a0a0a'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.restore(); };
  const gas = (c, x, y, n = 5) => { c.fillStyle = 'rgba(0,0,0,.75)'; for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x + (i * 37 % 34) - 17, y + (i * 53 % 30) - 15, 4 + i % 3 * 2, 2.5 + i % 2 * 2, i, 0, TAU); c.fill(); } };
  const lab = (c, t, x, y, col = '#9fd6ff', al = 'center') => { c.font = '600 20px system-ui, sans-serif'; c.textAlign = al; c.fillStyle = 'rgba(0,0,0,.55)'; const w = c.measureText(t).width; c.fillRect(al === 'center' ? x - w / 2 - 4 : al === 'right' ? x - w - 4 : x - 4, y - 19, w + 8, 25); c.fillStyle = col; c.fillText(t, x, y); };

  // one long bone (or two side by side), front or side view
  function shaftPanel(c, cx, o, side, two) {
    const k = o.k || 0, yf = 180, w = two ? 34 : 46, sh = 16 * Math.max(0, k - 0.6) * 2.2, dx = side ? 6 * k : 22 * k, an = (side ? o.ang || 0 : (o.ang || 0) * 0.35) * Math.PI / 180;
    soft(c, cx + (two ? 16 : 0), 180, two ? 92 : 78, 176);
    const one = (x0, w, y0, p) => {
      const sl = p === 'oblique' ? 20 : p === 'spiral' ? 38 : 0;
      tube(c, [[x0, 24], [x0, y0 + sl * 0.2]], w);
      const X = x0 + dx, Y = y0 - sh; tube(c, [[X, Y - sl * 0.2], [X + Math.tan(an) * 150, 338]], w);
      if (k < 0.5) { if (p === 'spiral') { c.save(); c.strokeStyle = '#0a0a0a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - w / 2, y0 - sl); c.bezierCurveTo(x0 + w / 2, y0 - sl / 2, x0 - w / 2, y0 + sl / 2, x0 + w / 2, y0 + sl); c.stroke(); c.restore(); } else crack(c, [[x0 - w / 2 - 2, y0 - sl * 0.6], [x0 + w / 2 + 2, y0 + sl * 0.6]], 2 + 3 * k); }
      if (p === 'comminuted') { c.fillStyle = BONE; [[-w * 0.7, -6, 0.5], [w * 0.75, 10, -0.4], [w * 0.2, -20, 1.1]].forEach(([a, b, r]) => { c.save(); c.translate(x0 + dx / 2 + a, y0 - sh / 2 + b); c.rotate(r); c.fillRect(-9, -5, 18 + w * 0.15, 9); c.restore(); }); }
    };
    one(cx, w, yf, o.pat);
    if (two) one(cx + (side ? 10 : 50), two === 'thin' ? 16 : 26, yf + 14, 'transverse');
    if (o.open) gas(c, cx - (two ? 40 : 46), yf - 6);
    return {fx: [cx, yf - sh / 2], frag: [cx + dx + Math.tan(an) * 80, yf + 80], gas: o.open ? [cx - 46, yf - 6] : null, b2: two ? [cx + (side ? 10 : 50), yf + 60] : null};
  }
  function hip(c, o) {
    const k = o.k || 0, dis = o.dis, hx = 286, hy = 138;
    soft(c, 330, 200, 210, 170);
    // pelvis: wing, socket, pubic bone, sit bone
    c.fillStyle = 'rgba(205,205,198,.8)'; c.beginPath(); c.moveTo(150, 20); c.quadraticCurveTo(250, 0, 330, 40); c.quadraticCurveTo(300, 90, 296, 96); c.quadraticCurveTo(240, 110, 238, 150); c.lineTo(150, 150); c.closePath(); c.fill();
    tube(c, [[150, 176], [250, 196]], 26, {cap: 'round'}); tube(c, [[176, 262], [262, 208]], 24, {cap: 'round'});
    c.strokeStyle = BONE; c.lineWidth = 7; c.beginPath(); c.arc(hx, hy, 49, Math.PI * 0.72, Math.PI * 1.78); c.stroke();
    const g = dis ? [34 * k + 12, -52 * k - 8] : [0, 0], gd = dis ? g : o.where === 'troch' ? [-10 * k, -18 * k] : [-8 * k, -20 * k];
    const head = () => disc(c, hx + g[0], hy + g[1], 40), neck = d => tube(c, [[hx + 26 + d[0], hy + 20 + d[1]], [372 + d[0], 196 + d[1]]], 36);
    const dist = d => { tube(c, [[386 + d[0], 196 + d[1]], [408 + d[0], 350]], 46); disc(c, 398 + d[0], 176 + d[1], 27, 32); disc(c, 356 + d[0], 246 + d[1], 15); };
    if (dis) { dist(g); neck(g); head(); }
    else if (o.where === 'troch') { tube(c, [[386 + gd[0], 230 + gd[1]], [408 + gd[0], 350]], 46); disc(c, 356 + gd[0], 250 + gd[1], 15); neck([0, 0]); disc(c, 398, 176, 27, 32); head(); crack(c, [[420, 168], [392, 206], [350, 236]], 3 + 4 * k); }
    else { dist(gd); neck(gd); head(); crack(c, [[hx + 22, hy + 44], [hx + 52, hy + 6]], 3 + 5 * k); }
    return {head: [hx + g[0], hy + g[1]], socket: [hx - 30, hy - 30], fx: dis ? null : o.where === 'troch' ? [392, 206] : [hx + 37, hy + 25], gt: [398 + gd[0], 172 + gd[1]], lt: [356 + gd[0], 248 + gd[1]], shaft: [404 + gd[0] * 0.5, 300], chip: o.frx ? [hx - 44, hy - 20] : null};
  }
  function shoulder(c, o) {
    const k = o.k || 0, dis = o.dis, gx = 282, gy = 152;
    soft(c, 320, 190, 220, 170);
    tube(c, [[96, 96], [296, 82]], 22, {cap: 'round'}); tube(c, [[262, 84], [372, 78]], 20, {cap: 'round'}); tube(c, [[250, 112], [276, 128]], 18, {cap: 'round'});   // clavicle, acromion, coracoid
    c.fillStyle = 'rgba(205,205,198,.55)'; c.beginPath(); c.moveTo(gx, 112); c.lineTo(gx, 196); c.lineTo(214, 330); c.lineTo(170, 150); c.closePath(); c.fill();
    c.strokeStyle = BONE; c.lineWidth = 8; c.beginPath(); c.moveTo(gx, 116); c.quadraticCurveTo(gx + 8, 154, gx, 192); c.stroke();
    const g = dis === 'ant' ? [-46 * k, 48 * k] : dis === 'post' ? [8, -2] : [0, 0], d = dis ? g : [-22 * k, -6 * k], hx = 332 + g[0], hy = 150 + g[1];
    tube(c, [[346 + d[0], 190 + d[1]], [380 + d[0] * 0.3, 350]], 42);
    disc(c, hx, hy, dis === 'post' ? 40 : 44, dis === 'post' ? 44 : 0);
    if (!dis) { disc(c, 372, 150, 14, 20); crack(c, [[318 + d[0] * 0.5, 196], [376 + d[0] * 0.5, 186]], 3 + 5 * k); }
    if (dis === 'post') crack(c, [[hx - 12, hy - 26], [hx - 14, hy + 24]], 3);
    if (o.frx && dis === 'ant') { c.fillStyle = BONE; c.fillRect(hx + 34, hy - 34, 16, 12); }
    return {head: [hx, hy], socket: [gx, gy], fx: dis ? null : [347, 191], shaft: [372 + d[0] * 0.5, 290], acro: [330, 80], chip: o.frx && dis === 'ant' ? [hx + 42, hy - 28] : null, trough: dis === 'post' ? [hx - 13, hy] : null};
  }
  function wrist(c, o) {
    const k = o.k || 0, an = (o.ang || 0) * Math.PI / 180;
    soft(c, 172, 180, 100, 176); soft(c, 470, 180, 70, 176);
    tube(c, [[150, 24], [152, 226]], 46); tube(c, [[206, 24], [206, 236]], 24); disc(c, 206, 240, 12);
    const d = -12 * k; c.save(); c.translate(d, -8 * Math.max(0, k - 0.6));
    c.fillStyle = BONE; c.beginPath(); c.moveTo(124, 230); c.lineTo(182, 230); c.lineTo(184, 262); c.lineTo(120, 252); c.closePath(); c.fill();
    [[140, 282], [166, 286], [190, 280], [208, 268], [142, 310], [166, 314], [190, 310], [210, 300]].forEach(p => disc(c, p[0], p[1], 12));
    [[132, 338], [156, 342], [180, 342], [204, 336]].forEach(p => tube(c, [[p[0], p[1]], [p[0] - 2, 360]], 13)); c.restore();
    if (k < 0.5) crack(c, [[124, 228], [182, 228]], 2 + 3 * k);
    tube(c, [[470, 24], [470, 226]], 40);
    c.save(); c.translate(470, 228); c.rotate(an); c.translate(-9 * k, 0);
    c.fillStyle = BONE; c.fillRect(-22, 2, 44, 28); disc(c, 0, 52, 17); disc(c, 0, 82, 15); tube(c, [[0, 100], [0, 134]], 14); c.restore();
    if (k < 0.5) crack(c, [[448, 228], [492, 228]], 2 + 3 * k);
    if (o.pat === 'comminuted') { c.fillStyle = BONE; c.fillRect(440, 216, 12, 9); c.fillRect(118 + d, 216, 14, 9); }
    return {fx: [152, 228], frag: [150 + d, 246], carp: [166 + d, 296], uln: [206, 236], tilt: [470 - 30 * Math.sin(an) - 9 * k, 262]};
  }
  function ankle(c, o) {
    const k = o.k || 0, t = 16 * k;
    soft(c, 180, 180, 110, 176); soft(c, 468, 190, 96, 166);
    tube(c, [[160, 20], [160, 238]], 58); tube(c, [[228, 20], [228, 222]], 20);
    c.save(); c.translate(t, 0); tube(c, [[229, 232], [230, 288]], 20, {cap: 'round'}); disc(c, 176, 288, 42, 26); c.restore();
    disc(c, 124 + t * 0.5, 262 + 8 * k, 15, 18); crack(c, [[110, 244], [140, 246]], 2 + 5 * k); crack(c, [[216, 214], [240, 236]], 2 + 4 * k);
    disc(c, 150 + t, 334, 60, 18);
    tube(c, [[470, 20], [470, 240]], 54); tube(c, [[496, 20], [498, 280]], 14, {col: 'rgba(217,217,210,.6)'});
    c.save(); c.translate(8 * k, 0); disc(c, 478, 272, 40, 24); disc(c, 450, 318, 66, 24, {rot: -0.12}); tube(c, [[520, 286], [590, 318]], 24, {cap: 'round'}); c.restore();
    if (o.pat === 'comminuted' || k > 1.2) { c.fillStyle = BONE; c.beginPath(); c.moveTo(442 - 6 * k, 222); c.lineTo(456 - 6 * k, 246); c.lineTo(440 - 6 * k, 248); c.closePath(); c.fill(); }
    return {fib: [228, 224], mm: [124 + t * 0.5, 262 + 8 * k], talus: [176 + t, 288], gap: [140 + t * 0.5, 268], lat: [478 + 8 * k, 272], pm: o.pat === 'comminuted' || k > 1.2 ? [446 - 6 * k, 238] : null};
  }
  function knee(c, o) {
    const k = o.k || 0, dis = o.dis, g = dis === 'post' ? 46 * k : dis === 'ant' ? -46 * k : 0;
    soft(c, 176, 180, 104, 176); soft(c, 468, 180, 110, 176);
    tube(c, [[170, 14], [170, 128]], 60); disc(c, 142, 160, 31); disc(c, 198, 160, 31);
    const dp = dis ? 0 : 14 * k;
    c.save(); if (dis && dis !== 'pat') c.translate(10 * k, -6 * k);
    tube(c, [[170, 228], [170, 352]], 54); disc(c, 150, 214, 34, 14);
    c.save(); c.translate(0, dp); disc(c, 200, 214, 26, 12); c.restore();
    tube(c, [[228, 236], [228, 352]], 14); disc(c, 228, 232, 10); c.restore();
    if (!dis) { crack(c, [[180, 204], [186, 240], [214, 276]], 2 + 3 * k); if (dp > 4) crack(c, [[176, 226 + dp * 0.3], [226, 224 + dp * 0.5]], 2); }
    disc(c, dis === 'pat' ? 246 : 170, dis === 'pat' ? 156 : 150, 22, 26, {col: 'rgba(217,217,210,.75)', med: 'rgba(169,169,162,.6)'});
    tube(c, [[470, 14], [470, 130]], 52); disc(c, 474, 162, 36);
    c.save(); c.translate(g, dis && dis !== 'pat' ? -14 * k : 0); tube(c, [[476, 226], [478, 352]], 50); disc(c, 478, 214, 40, 13); tube(c, [[508, 240], [510, 352]], 12); c.restore();
    disc(c, 420, 150, 11, 24);
    if (!dis && k > 0.2) { c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(398, 112); c.lineTo(436, 112); c.stroke(); soft(c, 417, 104, 20, 9, 0.12); soft(c, 417, 122, 20, 10, 0.5); }
    return {fx: dis ? null : [200, 214 + dp], split: [200, 250], fib: [228, 250], pat: [dis === 'pat' ? 246 : 170, dis === 'pat' ? 156 : 150], fem: [474, 162], tib: [478 + g, 240], fluid: !dis && k > 0.2 ? [417, 112] : null, groove: dis === 'pat' ? [170, 150] : null};
  }
  function elbow(c, o) {
    const k = o.k || 0, g = [-58 * k, -30 * k];
    soft(c, 320, 190, 260, 150);
    tube(c, [[120, 40], [292, 168]], 44); disc(c, 306, 180, 28);
    c.save(); c.translate(g[0], g[1]); tube(c, [[338, 226], [560, 318]], 30); disc(c, 330, 214, 22, 26, {rot: 0.5}); tube(c, [[352, 186], [566, 276]], 22); disc(c, 348, 186, 14); c.restore();
    if (o.frx) { c.fillStyle = BONE; c.fillRect(346, 204, 14, 10); c.fillRect(366 + g[0], 160 + g[1], 12, 10); }
    return {hum: [306, 180], ole: [330 + g[0], 214 + g[1]], rad: [348 + g[0], 186 + g[1]], chip: o.frx ? [353, 209] : null};
  }
  function xr(c, o) {
    c.fillStyle = '#050607'; c.fillRect(0, 0, 640, 360);
    if (o.kind === 'hip') return hip(c, o); if (o.kind === 'shoulder') return shoulder(c, o); if (o.kind === 'wrist') return wrist(c, o); if (o.kind === 'ankle') return ankle(c, o); if (o.kind === 'knee') return knee(c, o); if (o.kind === 'elbow') return elbow(c, o);
    const two = o.kind === 'two' ? (o.thin ? 'thin' : 1) : 0, a = shaftPanel(c, 170, o, 0, two), b = shaftPanel(c, 470, o, 1, two);
    return {...a, lat: b.fx, tilt: b.frag};
  }

  // ---- cross-sections (top of the picture is the front of the limb) ----
  const MUS = '#a8473f', HOT = '#6d1f3a', FAT = '#e2c27a', SKIN = '#d7a98c';
  const LAY = {
    leg: {r: [150, 138], bones: [[286, 118, 34, 0], [398, 196, 15, 0]], names: ['Tibia', 'Fibula'],
      comp: {ant: ['Anterior', [[318, 84], [392, 100], [408, 172], [330, 160]], [362, 128]], lat: ['Lateral', [[410, 108], [446, 150], [440, 226], [414, 214], [416, 172]], [432, 180]], dp: ['Deep posterior', [[262, 160], [330, 166], [392, 214], [352, 240], [264, 226]], [318, 204]], sp: ['Superficial posterior', [[212, 196], [262, 232], [354, 246], [430, 236], [404, 292], [320, 312], [232, 286]], [320, 276]]},
      nv: {ata: [356, 160, 'Anterior tibial vessels and deep fibular nerve'], spn: [428, 140, 'Superficial fibular nerve'], pt: [300, 232, 'Posterior tibial vessels and tibial nerve'], per: [376, 222, 'Fibular vessels']},
      cuts: [[406, 66, 'Front and outer side cut: anterior and lateral compartments'], [222, 184, 'Inner side cut: both posterior compartments']]},
    forearm: {r: [158, 112], bones: [[392, 176, 21, 0], [246, 190, 18, 0]], names: ['Radius', 'Ulna'],
      comp: {vol: ['Volar (flexors)', [[196, 96], [320, 76], [436, 104], [404, 152], [320, 164], [236, 160]], [318, 122]], dor: ['Dorsal (extensors)', [[222, 214], [320, 196], [414, 208], [398, 262], [320, 276], [240, 262]], [320, 238]], wad: ['Mobile wad', [[420, 150], [458, 150], [468, 196], [430, 204]], [444, 176]]},
      nv: {med: [318, 150, 'Median nerve'], uln: [232, 138, 'Ulnar nerve and artery'], rad: [420, 126, 'Radial artery'], ain: [322, 180, 'Interosseous vessels and nerves']},
      cuts: [[320, 62, 'Palm-side cut from elbow crease through the carpal tunnel'], [320, 294, 'Back-of-forearm cut, if still tight']]},
    thigh: {r: [164, 152], bones: [[320, 168, 30, 1]], names: ['Femur'],
      comp: {ant: ['Anterior (quadriceps)', [[210, 110], [320, 44], [430, 110], [404, 178], [352, 150], [288, 150], [236, 178]], [320, 100]], post: ['Posterior (hamstrings)', [[240, 196], [300, 200], [356, 204], [424, 214], [392, 298], [320, 314], [250, 280]], [330, 258]], med: ['Medial (adductors)', [[176, 150], [232, 186], [240, 266], [190, 232], [166, 190]], [204, 200]]},
      nv: {fem: [226, 142, 'Femoral artery and vein'], sci: [322, 222, 'Sciatic nerve'], pfa: [276, 186, 'Deep femoral vessels']},
      cuts: [[470, 150, 'One long outer side cut: anterior and posterior compartments']]},
    arm: {r: [132, 128], bones: [[320, 184, 24, 1]], names: ['Humerus'],
      comp: {ant: ['Anterior (biceps, brachialis)', [[226, 130], [320, 70], [414, 130], [388, 176], [346, 160], [294, 160], [252, 176]], [320, 116]], post: ['Posterior (triceps)', [[232, 200], [296, 212], [344, 212], [408, 200], [392, 268], [320, 296], [248, 268]], [320, 252]]},
      nv: {bra: [236, 176, 'Brachial artery and median nerve'], rad: [356, 206, 'Radial nerve, on the bone'], uln: [226, 206, 'Ulnar nerve']},
      cuts: [[430, 110, 'Outer side cut'], [214, 150, 'Inner side cut, if needed']]}};
  function sec(c, o) {
    const L = LAY[o.kind] || LAY.leg, cx = 320, cy = 180, [rx, ry] = L.r, hot = o.hot || [], A = {};
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const swell = hot.length ? 1.04 : 1;
    c.fillStyle = SKIN; c.beginPath(); c.ellipse(cx, cy, rx * swell + 8, ry * swell + 8, 0, 0, TAU); c.fill();
    c.fillStyle = FAT; c.beginPath(); c.ellipse(cx, cy, rx * swell + 3, ry * swell + 3, 0, 0, TAU); c.fill();
    c.fillStyle = '#5b2a2a'; c.beginPath(); c.ellipse(cx, cy, rx * swell - 12, ry * swell - 12, 0, 0, TAU); c.fill();
    for (const [key, [, pts, at]] of Object.entries(L.comp)) {
      const h = hot.includes(key), s = h ? 1.06 : 1;
      c.fillStyle = h ? HOT : MUS; c.strokeStyle = h ? '#f2f2e6' : 'rgba(240,240,225,.75)'; c.lineWidth = h ? 4 : 2.5;
      c.beginPath(); pts.forEach((p, i) => { const x = at[0] + (p[0] - at[0]) * s, y = at[1] + (p[1] - at[1]) * s; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = h ? 'rgba(30,0,10,.5)' : 'rgba(80,20,20,.45)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 8 + (i * 7) % 22; c.beginPath(); c.arc(at[0] + Math.cos(a) * r * 0.9, at[1] + Math.sin(a) * r * 0.6, 7, a, a + 2.2); c.stroke(); }
      A[key] = at;
      if (o.pr && o.pr[key] != null) lab(c, o.pr[key] + ' mmHg', at[0], at[1] + 36, h ? '#ffd27f' : '#cfe8cf');
    }
    L.bones.forEach(([x, y, r, mid], i) => {
      c.fillStyle = '#efe9d6'; c.beginPath(); if (i === 0 && o.kind === 'leg') { c.moveTo(x - 6, y - r - 6); c.lineTo(x + r + 4, y + r * 0.5); c.lineTo(x - r - 6, y + r); c.closePath(); } else c.ellipse(x, y, r, r, 0, 0, TAU); c.fill();
      c.fillStyle = '#b98f6a'; c.beginPath(); c.ellipse(x + (i === 0 && o.kind === 'leg' ? -3 : 0), y + (i === 0 && o.kind === 'leg' ? 6 : 0), r * 0.48, r * 0.48, 0, 0, TAU); c.fill();
      A['b' + i] = [x, y];
      if (o.brk && (i === 0 || o.brk > 1)) { c.fillStyle = 'rgba(120,0,10,.78)'; c.beginPath(); c.ellipse(x, y, r + 22, r + 16, 0.4, 0, TAU); c.fill(); c.fillStyle = '#efe9d6'; c.beginPath(); c.ellipse(x - 5, y - 3, r * 0.9, r * 0.75, 0.3, 0, TAU); c.fill(); c.fillStyle = '#b98f6a'; c.beginPath(); c.ellipse(x - 5, y - 3, r * 0.4, r * 0.36, 0, 0, TAU); c.fill(); crack(c, [[x - r, y - r * 0.6], [x - 2, y + 2], [x + r * 0.9, y + r * 0.2]], 3); c.fillStyle = '#efe9d6'; c.fillRect(x + r * 0.7, y - r - 4, 12, 8); A.blood = [x + r + 10, y + r + 4]; }
    });
    for (const [key, [x, y]] of Object.entries(L.nv)) {
      const bad = o.nv === key;
      c.fillStyle = '#c8202a'; c.beginPath(); c.arc(x - 6, y, 5.5, 0, TAU); c.fill(); c.fillStyle = '#3b61c8'; c.beginPath(); c.arc(x + 5, y - 3, 5, 0, TAU); c.fill(); c.fillStyle = '#f0d54a'; c.beginPath(); c.arc(x + 1, y + 8, 4.5, 0, TAU); c.fill();
      if (bad) { c.strokeStyle = '#ffd27f'; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.arc(x, y + 2, 17, 0, TAU); c.stroke(); c.setLineDash([]); }
      A[key] = [x, y];
    }
    if (o.open) { const [bx, by, br] = L.bones[0]; const ex = bx - (bx > cx ? -1 : 1) * 4, top = cy - ry * swell - 8; c.fillStyle = '#7a0010'; c.beginPath(); c.moveTo(ex - 16, top + (by - top) * 0.02); c.lineTo(ex + 16, top + 2); c.lineTo(bx + 5, by - br + 4); c.lineTo(bx - 5, by - br + 4); c.closePath(); c.fill(); A.wound = [ex, top + 8]; }
    if (o.fasc) L.cuts.forEach(([x, y], i) => { const a = Math.atan2(y - cy, x - cx), ex = cx + Math.cos(a) * (rx * swell + 10), ey = cy + Math.sin(a) * (ry * swell + 10), ix = cx + Math.cos(a) * (rx * swell - 34), iy = cy + Math.sin(a) * (ry * swell - 34), nx = -Math.sin(a) * 15, ny = Math.cos(a) * 15;
      c.fillStyle = '#3a0d12'; c.beginPath(); c.moveTo(ex + nx, ey + ny); c.lineTo(ex - nx, ey - ny); c.lineTo(ix - nx * 0.5, iy - ny * 0.5); c.lineTo(ix + nx * 0.5, iy + ny * 0.5); c.closePath(); c.fill(); c.strokeStyle = '#7dffb0'; c.lineWidth = 3; c.stroke(); A['cut' + i] = [ex, ey]; });
    return A;
  }
  const secInfo = kind => LAY[kind] || LAY.leg;

  // a ball-and-socket (or hinge) joint cut open: capsule, rim, nerve and artery
  function joint(c, o) {
    const k = o.out == null ? 1 : o.out, hx = 330 + 70 * k, hy = 170 + 46 * k;
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#e6dfc8'; c.beginPath(); c.moveTo(120, 40); c.lineTo(300, 60); c.quadraticCurveTo(250, 170, 300, 290); c.lineTo(120, 320); c.closePath(); c.fill();   // socket bone
    c.strokeStyle = '#8fc7e8'; c.lineWidth = 9; c.beginPath(); c.moveTo(298, 62); c.quadraticCurveTo(250, 170, 298, 288); c.stroke();   // cartilage
    c.fillStyle = '#5aa0c8'; c.beginPath(); c.arc(302, 66, 9, 0, TAU); c.fill(); c.beginPath(); c.arc(o.chip ? 322 : 302, o.chip ? 300 : 286, 9, 0, TAU); c.fill();   // rim (labrum)
    c.fillStyle = '#e6dfc8'; c.beginPath(); c.arc(hx, hy, 74, 0, TAU); c.fill(); c.fillRect(hx + 30, hy - 34, 240, 68);
    c.strokeStyle = '#8fc7e8'; c.lineWidth = 8; c.beginPath(); c.arc(hx, hy, 72, Math.PI * 0.55, Math.PI * 1.45); c.stroke();
    if (o.chip) { c.fillStyle = '#10161c'; c.beginPath(); c.moveTo(hx - 30, hy - 70); c.lineTo(hx - 4, hy - 46); c.lineTo(hx + 20, hy - 74); c.closePath(); c.fill(); }
    c.strokeStyle = '#d98f6b'; c.lineWidth = 5; c.beginPath(); c.moveTo(304, 52); c.quadraticCurveTo(380, 30 - 20 * k, hx + 60, hy - 76); c.stroke();   // capsule, top (stretched)
    c.strokeStyle = '#ff5d5d'; c.setLineDash([9, 7]); c.beginPath(); c.moveTo(306, 300); c.quadraticCurveTo(340, 330, hx + 40, hy + 78); c.stroke(); c.setLineDash([]);   // capsule, torn
    c.strokeStyle = o.nerve ? '#ffe04a' : '#bfa93a'; c.lineWidth = o.nerve ? 6 : 4; c.beginPath(); c.moveTo(200, 350); c.quadraticCurveTo(hx - 40, hy + 120, hx + 80, hy + 92); c.lineTo(620, hy + 96); c.stroke();
    c.strokeStyle = o.vessel ? '#ff3b3b' : '#b02a30'; c.lineWidth = o.vessel ? 8 : 6; c.beginPath(); c.moveTo(160, 352); c.quadraticCurveTo(hx - 70, hy + 150, hx + 80, hy + 114); c.lineTo(620, hy + 118); c.stroke();
    if (o.vessel) { c.fillStyle = '#10161c'; c.fillRect(hx - 6, hy + 108, 22, 22); }
    return {socket: [262, 170], rim: [o.chip ? 322 : 302, o.chip ? 300 : 286], head: [hx, hy], cap: [360, 318], nerve: [hx + 120, hy + 94], vessel: [hx + 5, hy + 120], dent: o.chip ? [hx - 4, hy - 62] : null};
  }
  function gauge(c, o) {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    const X = v => 60 + v / 110 * 520, y = 150;
    c.fillStyle = '#23303c'; c.fillRect(60, y, 520, 46);
    c.fillStyle = '#2f7d4f'; c.fillRect(X(0), y, X(Math.max(0, o.dbp - 30)) - X(0), 46); c.fillStyle = '#a8322c'; c.fillRect(X(Math.max(0, o.dbp - 30)), y, X(o.dbp) - X(Math.max(0, o.dbp - 30)), 46);
    for (let v = 0; v <= 110; v += 10) { c.fillStyle = '#9fb3c8'; c.fillRect(X(v) - 1, y + 46, 2, 8); c.font = '600 20px system-ui, sans-serif'; c.textAlign = 'center'; if (v % 20 === 0) c.fillText(v, X(v), y + 78); }
    c.fillStyle = '#ffd27f'; c.beginPath(); c.moveTo(X(o.pr), y - 6); c.lineTo(X(o.pr) - 12, y - 30); c.lineTo(X(o.pr) + 12, y - 30); c.closePath(); c.fill(); c.fillRect(X(o.pr) - 2, y, 4, 46);
    c.fillStyle = '#9fd6ff'; c.fillRect(X(o.dbp) - 2, y - 14, 4, 74);
    lab(c, 'Compartment ' + o.pr, X(o.pr), y - 40, '#ffd27f'); lab(c, 'Diastolic ' + o.dbp, X(o.dbp), y + 112, '#9fd6ff');
    lab(c, 'mmHg', 580, y + 108, '#9fb3c8', 'right'); lab(c, 'Red zone: within 30 mmHg of the diastolic pressure', 320, 322, '#ff9d94');
    return {pr: [X(o.pr), y + 22], dbp: [X(o.dbp), y + 22], zone: [X(o.dbp - 15), y + 22]};
  }
  // ---- pictures for infection, crystal and soft tissue builds ----
  const E2 = (c, x, y, rx, ry, fill, stroke, lw, rot) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); } };
  const rnd = seed => { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  // fluid(c, o) joint fluid under the microscope. o = {kind: 'septic'|'gout'|'pseudo'|'pji'|'clear', wbc (cells per microliter), germs}
  function fluid(c, o) {
    const r = rnd('fl' + o.kind), A = {}, n = Math.round(Math.min(90, 6 + Math.sqrt(o.wbc || 500) / 4.2)), pol = o.kind === 'gout' || o.kind === 'pseudo';
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360); c.save(); c.beginPath(); c.arc(320, 180, 170, 0, TAU); c.clip(); c.fillStyle = pol ? '#7a2f6a' : '#efe6d2'; c.fillRect(0, 0, 640, 360);
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 158, x = 320 + Math.cos(a) * d, y = 180 + Math.sin(a) * d; E2(c, x, y, 11, 11, pol ? 'rgba(235,215,235,.8)' : '#e9c6d8', pol ? '#c9a6c9' : '#b888a8', 1.2); for (let j = 0; j < 3; j++) E2(c, x + (j - 1) * 5, y + (j % 2 ? -3 : 3), 3.6, 3.6, pol ? '#5a2a6a' : '#5a3a8a'); if (i === 2) A.cell = [x, y]; }
    if (o.kind === 'gout') for (let i = 0; i < 16; i++) { const x = 220 + r() * 200, y = 80 + r() * 200, a = r() * Math.PI, L = 26 + r() * 16, par = Math.abs(Math.cos(a - 0.6)) > 0.7; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = par ? '#ffe14a' : '#4aa8ff'; c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, -2.4); c.lineTo(L, 0); c.lineTo(0, 2.4); c.closePath(); c.fill(); c.restore(); if (par && !A.cry) A.cry = [x, y]; if (!par && !A.cry2) A.cry2 = [x, y]; }
    if (o.kind === 'pseudo') for (let i = 0; i < 14; i++) { const x = 220 + r() * 200, y = 80 + r() * 200, a = r() * Math.PI, par = Math.abs(Math.cos(a - 0.6)) > 0.7; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = par ? '#6ab8ff' : '#e8d86a'; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-9, -5); c.lineTo(11, -5); c.lineTo(9, 5); c.lineTo(-11, 5); c.closePath(); c.fill(); c.restore(); if (par && !A.cry) A.cry = [x, y]; }
    if (o.germs) for (let i = 0; i < 7; i++) { const x = 200 + r() * 240, y = 70 + r() * 220; for (let j = 0; j < 7; j++) E2(c, x + (r() - 0.5) * 14, y + (r() - 0.5) * 14, 2.8, 2.8, '#3a1f7a'); if (i === 0) A.germ = [x, y]; }
    c.restore(); c.strokeStyle = '#3a4a5a'; c.lineWidth = 6; c.beginPath(); c.arc(320, 180, 170, 0, TAU); c.stroke();
    if (pol) { c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(540 - 50, 300 + 34); c.lineTo(540 + 50, 300 - 34); c.stroke(); c.setLineDash([]); A.axis = [540, 300]; }
    return A;
  }
  // kneecut(c, o) the knee cut front to back. o = {kind: 'septic'|'gout'|'pseudo'|'pji'}
  function kneecut(c, o) {
    const A = {}, k = o.kind, r = rnd('kn' + k), FL = {septic: '#c9c26a', pji: '#c9c26a', gout: '#e9e3c2', pseudo: '#e9e3c2'}[k] || '#f0e8b8';
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#e8b89a'; c.beginPath(); c.moveTo(150, 0); c.lineTo(470, 0); c.quadraticCurveTo(560, 150, 500, 360); c.lineTo(190, 360); c.quadraticCurveTo(120, 180, 150, 0); c.closePath(); c.fill(); A.skin = [506, 300];
    if (k !== 'pseudo') { c.fillStyle = 'rgba(230,70,50,.35)'; c.beginPath(); c.ellipse(468, 150, 40, 118, 0, 0, TAU); c.fill(); A.red = [494, 250]; }
    // joint space swollen with fluid
    c.fillStyle = FL; c.beginPath(); c.moveTo(300, 20); c.quadraticCurveTo(520, 40, 500, 190); c.quadraticCurveTo(480, 250, 400, 236); c.lineTo(250, 228); c.quadraticCurveTo(200, 180, 240, 120); c.closePath(); c.fill(); c.strokeStyle = k === 'pseudo' ? '#d98f6b' : '#e0503a'; c.lineWidth = 7; c.stroke(); A.fluid = [452, 78]; A.lining = [498, 190];
    // bones
    c.fillStyle = '#e6dfc8'; c.beginPath(); c.moveTo(230, 0); c.lineTo(370, 0); c.lineTo(384, 90); c.quadraticCurveTo(400, 170, 320, 176); c.quadraticCurveTo(232, 172, 240, 96); c.closePath(); c.fill(); A.femur = [300, 50];
    c.beginPath(); c.moveTo(240, 360); c.lineTo(244, 262); c.quadraticCurveTo(250, 214, 320, 212); c.quadraticCurveTo(398, 214, 396, 262); c.lineTo(384, 360); c.closePath(); c.fill(); A.tibia = [310, 320];
    c.beginPath(); c.ellipse(452, 150, 24, 44, 0.12, 0, TAU); c.fill(); A.patella = [452, 150];
    // cartilage
    const cart = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(244, 110); c.quadraticCurveTo(240, 174, 320, 178); c.quadraticCurveTo(392, 174, 386, 110); c.stroke(); c.beginPath(); c.moveTo(250, 222); c.quadraticCurveTo(320, 204, 392, 222); c.stroke(); };
    if (k === 'pji') { c.fillStyle = '#b8c4d0'; c.beginPath(); c.moveTo(236, 104); c.quadraticCurveTo(232, 186, 320, 188); c.quadraticCurveTo(404, 184, 396, 104); c.lineTo(372, 104); c.quadraticCurveTo(372, 160, 320, 162); c.quadraticCurveTo(262, 160, 260, 104); c.closePath(); c.fill(); c.fillRect(246, 214, 150, 12); c.fillRect(308, 226, 24, 70); c.fillStyle = '#f4f4f0'; c.fillRect(250, 198, 142, 16); A.metal = [250, 140]; A.poly = [372, 206]; c.strokeStyle = '#6a8a3a'; c.lineWidth = 4; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(236, 104); c.quadraticCurveTo(232, 186, 320, 188); c.quadraticCurveTo(404, 184, 396, 104); c.stroke(); c.setLineDash([]); A.film = [392, 150]; }
    else { cart('#8fc7e8', 9); A.cart = [262, 160]; if (k === 'septic') { c.strokeStyle = '#10161c'; c.lineWidth = 9; c.setLineDash([10, 16]); c.beginPath(); c.moveTo(280, 170); c.quadraticCurveTo(330, 184, 380, 150); c.stroke(); c.setLineDash([]); A.eaten = [352, 172]; }
      if (k === 'pseudo') { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(262, 200); c.quadraticCurveTo(320, 190, 380, 200); c.stroke(); A.chondro = [320, 195]; } }
    for (let i = 0; i < (k === 'septic' || k === 'pji' ? 46 : 22); i++) { const x = 400 + r() * 90, y = 40 + r() * 180; if (k === 'gout') { c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = '#fff'; c.fillRect(-6, -0.8, 12, 1.6); c.restore(); if (!A.cry) A.cry = [x, y]; } else E2(c, x, y, 2.4, 2.4, k === 'pseudo' ? '#fff' : '#8a8a3a'); }
    if (k === 'gout') { E2(c, 396, 232, 12, 8, '#fdfdf6', '#c8c8b0', 1.5); A.tophus = [396, 232]; }
    return A;
  }
  // bonecut(c, o) a long bone cut lengthwise with infection inside. o = {kind: 'osteo'|'dfo', days}
  function bonecut(c, o) {
    const A = {}, late = (o.days || 5) > 10 || o.kind === 'dfo';
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360); c.fillStyle = '#e8b89a'; c.fillRect(0, 40, 640, 290); c.fillStyle = '#c96a5a'; c.fillRect(0, 76, 640, 218); A.muscle = [60, 96]; A.skin = [60, 54];
    c.fillStyle = '#e6dfc8'; c.fillRect(0, 130, 640, 110); c.fillStyle = '#f2d9a0'; c.fillRect(0, 152, 640, 66); A.cortex = [90, 141]; A.marrow = [90, 185];
    c.strokeStyle = '#d98f6b'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 128); c.lineTo(250, 128); c.quadraticCurveTo(340, 70, 440, 128); c.lineTo(640, 128); c.stroke(); c.beginPath(); c.moveTo(0, 242); c.lineTo(640, 242); c.stroke(); A.peri = [560, 128];
    c.fillStyle = '#c9c26a'; c.beginPath(); c.moveTo(252, 128); c.quadraticCurveTo(340, 74, 438, 128); c.closePath(); c.fill(); A.sub = [345, 108];
    c.beginPath(); c.ellipse(340, 185, 86, 30, 0, 0, TAU); c.fill(); A.pus = [300, 190];
    c.fillStyle = '#c9c26a'; c.fillRect(332, 128, 14, 26); A.track = [339, 142];
    c.fillStyle = 'rgba(230,70,50,.4)'; c.beginPath(); c.ellipse(340, 100, 150, 30, 0, 0, TAU); c.fill();
    if (late) { c.fillStyle = '#fbfbf2'; c.beginPath(); c.moveTo(360, 176); c.lineTo(400, 172); c.lineTo(406, 190); c.lineTo(366, 196); c.closePath(); c.fill(); c.strokeStyle = '#9a9a8a'; c.lineWidth = 1.5; c.stroke(); A.seq = [384, 184]; c.strokeStyle = '#fbfbf2'; c.lineWidth = 5; c.beginPath(); c.moveTo(244, 122); c.quadraticCurveTo(340, 60, 446, 122); c.stroke(); A.invol = [410, 96]; }
    if (o.kind === 'dfo') { c.fillStyle = '#10161c'; c.beginPath(); c.moveTo(300, 330); c.lineTo(316, 244); c.lineTo(364, 244); c.lineTo(380, 330); c.closePath(); c.fill(); c.fillStyle = '#c9c26a'; c.fillRect(316, 236, 48, 10); A.ulcer = [340, 300]; A.probe = [340, 240]; c.strokeStyle = '#b8c4d0'; c.lineWidth = 3; c.beginPath(); c.moveTo(352, 352); c.lineTo(342, 242); c.stroke(); }
    return A;
  }
  // deepcut(c, o) skin to muscle with a spreading infection of the deep layer. o = {gas}
  function deepcut(c, o) {
    const A = {}, r = rnd('nf');
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    c.fillStyle = '#e8b89a'; c.fillRect(0, 30, 640, 40); c.fillStyle = '#b06a8a'; c.fillRect(170, 30, 330, 40); A.skin = [60, 50]; A.dusky = [330, 46];
    for (const x of [250, 380]) { E2(c, x, 30, 26, 12, '#5a3a5a', '#3a2a3a', 2); } A.blister = [250, 26];
    c.fillStyle = '#f2d98a'; c.fillRect(0, 70, 640, 90); A.fat = [60, 110]; for (let i = 0; i < 60; i++) E2(c, r() * 640, 76 + r() * 78, 9, 7, null, '#d8b85a', 1);
    c.fillStyle = '#e8e4dc'; c.fillRect(0, 160, 640, 22); c.fillStyle = '#7a7a6a'; c.fillRect(90, 158, 490, 26); A.fascia = [40, 171]; A.dead = [330, 171];
    c.fillStyle = 'rgba(180,170,120,.8)'; c.fillRect(90, 184, 490, 8); A.dish = [520, 188];
    c.fillStyle = '#c96a5a'; c.fillRect(0, 192, 640, 168); c.strokeStyle = 'rgba(120,40,30,.5)'; c.lineWidth = 2; for (let y = 214; y < 360; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); } A.muscle = [60, 290];
    for (const x of [200, 430]) { c.strokeStyle = '#3a1a2a'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, 184); c.lineTo(x + 10, 70); c.stroke(); } A.clot = [206, 120];
    if (o.gas) for (let i = 0; i < 18; i++) { const x = 110 + r() * 440, y = 150 + r() * 50; E2(c, x, y, 5 + r() * 5, 5 + r() * 5, '#10161c', '#6a7a8a', 1.5); if (!A.gas) A.gas = [x, y]; }
    c.strokeStyle = '#ffb04a'; c.lineWidth = 3; c.setLineDash([8, 6]); for (const [x0, x1] of [[90, 30], [580, 630]]) { c.beginPath(); c.moveTo(x0, 171); c.lineTo(x1, 171); c.stroke(); } c.setLineDash([]); A.spread = [606, 171];
    return A;
  }
  // tear(c, o) a band of fibers between its two anchors. o = {kind: 'lig'|'tendon'|'meniscus', grade: 1|2|3}
  function tear(c, o) {
    const A = {}, g = o.grade || 3, r = rnd('tr' + o.kind + g), ten = o.kind === 'tendon';
    c.fillStyle = '#10161c'; c.fillRect(0, 0, 640, 360);
    if (o.kind === 'meniscus') { c.fillStyle = '#e6dfc8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(640, 0); c.lineTo(640, 80); c.quadraticCurveTo(320, 190, 0, 80); c.closePath(); c.fill(); c.fillRect(0, 262, 640, 98); A.femur = [320, 50]; A.tibia = [320, 320];
      c.strokeStyle = '#8fc7e8'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(320, 194, 640, 84); c.stroke(); c.beginPath(); c.moveTo(0, 258); c.lineTo(640, 258); c.stroke(); A.cart = [320, 258];
      for (const s of [-1, 1]) { const x0 = 320 + s * 300, x1 = 320 + s * 110; c.fillStyle = '#d8cfa8'; c.beginPath(); c.moveTo(x0, 250); c.lineTo(x0, 110); c.quadraticCurveTo(320 + s * 190, 190, x1, 250); c.closePath(); c.fill(); c.strokeStyle = '#a89a6a'; c.lineWidth = 2; c.stroke(); if (s === -1) { A.men = [x0 + 40, 214]; c.fillStyle = 'rgba(224,80,58,.5)'; c.fillRect(x0, 110, 34, 140); A.redz = [x0 + 16, 150]; c.strokeStyle = '#10161c'; c.lineWidth = g >= 3 ? 7 : 4; c.beginPath(); if (g === 1) { c.moveTo(x0 + 60, 226); c.lineTo(x0 + 110, 236); } else if (g === 2) { c.moveTo(x0 + 70, 178); c.lineTo(x0 + 76, 250); } else { c.moveTo(x0 + 30, 200); c.lineTo(x0 + 150, 240); } c.stroke(); A.tear = [x0 + (g === 3 ? 90 : 74), g === 1 ? 232 : 220]; } }
      return A; }
    c.fillStyle = '#e6dfc8'; c.beginPath(); c.moveTo(0, 90); c.lineTo(110, 110); c.quadraticCurveTo(150, 180, 110, 250); c.lineTo(0, 270); c.closePath(); c.fill(); A.boneA = [50, 180];
    if (ten) { c.fillStyle = '#c96a5a'; c.beginPath(); c.moveTo(640, 80); c.lineTo(520, 110); c.quadraticCurveTo(470, 180, 520, 250); c.lineTo(640, 280); c.closePath(); c.fill(); A.muscle = [580, 180]; } else { c.beginPath(); c.moveTo(640, 90); c.lineTo(530, 110); c.quadraticCurveTo(490, 180, 530, 250); c.lineTo(640, 270); c.closePath(); c.fill(); A.boneB = [590, 180]; }
    const x0 = 124, x1 = ten ? 500 : 510, gap = g === 3 ? (ten ? 70 : 40) : 0, mid = ten ? 250 : 320, N = 14;
    for (let i = 0; i < N; i++) { const y = 128 + i * 8, torn = g === 3 || (g === 2 && i > 3 && i < 11), j = (r() - 0.5) * 22; c.strokeStyle = i % 2 ? '#f4ecd0' : '#e2d6ac'; c.lineWidth = 6; c.lineCap = 'round';
      if (!torn) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); if (g === 1 && i % 3 === 0) { c.strokeStyle = '#e0503a'; c.lineWidth = 2; c.beginPath(); c.moveTo(mid - 14 + j, y - 3); c.lineTo(mid + 6 + j, y + 3); c.stroke(); if (!A.micro) A.micro = [mid + j, y]; } }
      else { const a = mid - gap / 2 - 8 + j, b = mid + gap / 2 + 8 + j; c.beginPath(); c.moveTo(x0, y); c.lineTo(a, y); c.quadraticCurveTo(a + 8, y + (r() - 0.5) * 16, a + 4, y + (r() - 0.5) * 10); c.stroke(); c.beginPath(); c.moveTo(x1, y); c.lineTo(b, y); c.quadraticCurveTo(b - 8, y + (r() - 0.5) * 16, b - 4, y + (r() - 0.5) * 10); c.stroke(); } }
    c.lineCap = 'butt'; A.band = [ten ? 420 : 430, 124];
    if (g >= 2) { c.fillStyle = 'rgba(200,40,40,.55)'; c.beginPath(); c.ellipse(mid, 182, 30 + gap / 2, g === 3 ? 66 : 40, 0, 0, TAU); c.fill(); A.blood = [mid, 236]; A.gap = [mid, 180]; }
    c.strokeStyle = '#6fd3ff'; c.lineWidth = 2; for (const s of [-1, 1]) { const x = 320 + s * 250; c.beginPath(); c.moveTo(320 + s * 190, 312); c.lineTo(x, 312); c.stroke(); c.beginPath(); c.moveTo(x, 312); c.lineTo(x - s * 12, 306); c.lineTo(x - s * 12, 318); c.closePath(); c.fillStyle = '#6fd3ff'; c.fill(); } A.pull = [320, 312];
    return A;
  }
  window.MSKCUT = {xr, sec, secInfo, joint, gauge, fluid, kneecut, bonecut, deepcut, tear};
})();
