// Brain device cutaways for cellview.js: one animated scene per device in the 🧰 Brain devices section (devinfo.js).
// Each scene cuts the head (or neck, spine, artery or tissue) open at the level where the device works and animates
// what it does. Scene ids are 'dv-<device id>'. lv 'Device'. No kw, so they never take over the "What's happening"
// suggestions; devinfo.js opens them from each device card. Virtual canvas 1000 x 600.
(() => { const S = window.CellScenes = window.CellScenes || [];
const TAU = Math.PI * 2;
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const C = {skin: '#d9a087', skinD: '#a8685a', bone: '#eadfc6', boneD: '#bfae8a', dura: '#8fa6c4', csf: '#123a55', csfL: '#7fc8f0', grey: '#d98ca0', white: '#f1cfd8',
  dev: '#f4f1ea', ti: '#b9c2cc', drug: '#7af0a0', o2: '#6fd0ff', blood: '#c8242c', vein: '#5a2a6a'};

// ---------- shared drawing ----------
// coronal cut of the head. o: cx, cy, s (scale), vent (ventricle size 1 normal), shift (midline shift px, + moves to viewer right),
// swell (right hemisphere swelling 0..1, viewer left), flap (0..1 skull piece removed on viewer left), sink (scalp sinking), sdh (0..1 crescent on viewer right)
function coronal(G, o = {}) {
  const {ctx} = G, cx = o.cx ?? 500, cy = o.cy ?? 330, s = o.s ?? 1, R = 215 * s, v = o.vent ?? 1, sh = o.shift || 0, sw = o.swell || 0, flap = o.flap || 0;
  const Rx = R * 1.06, Ry = R * .96;
  const inFlap = a => flap > 0 && Math.cos(a) < -.15 && Math.sin(a) < .55; // viewer-left upper side
  const ell = (rx, ry, fn, wob = 0, n = 160) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU; const k = fn ? fn(a) : 0; const px = cx + Math.cos(a) * (rx + k), py = cy + Math.sin(a) * (ry + k) + (wob ? Math.sin(a * 23) * wob : 0); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  // brain bulge outward through a flap
  const bulge = a => inFlap(a) ? sw * 34 * s * Math.max(0, -Math.cos(a) - .15) : 0;
  const sink = a => inFlap(a) ? -(o.sink || 0) * 26 * s * Math.max(0, -Math.cos(a) - .15) : 0;
  // scalp
  ctx.fillStyle = C.skin; ell(Rx + 46 * s, Ry + 46 * s, a => Math.max(bulge(a), sink(a))); ctx.fill(); ctx.strokeStyle = C.skinD; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#c98c78'; ell(Rx + 36 * s, Ry + 36 * s, a => Math.max(bulge(a), sink(a))); ctx.fill();
  // skull (with diploe)
  ctx.fillStyle = C.bone; ell(Rx + 30 * s, Ry + 30 * s); ctx.fill();
  ctx.fillStyle = '#d8c7a2'; ell(Rx + 21 * s, Ry + 21 * s); ctx.fill();
  ctx.save(); ctx.fillStyle = 'rgba(160,120,90,.45)'; for (let i = 0; i < 120; i++) { const a = hash(i) * TAU, r = 1 + (19 + hash(i + 7) * 6) / R * s; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * Rx * r, cy + Math.sin(a) * Ry * r, 2.2 * s, 0, TAU); ctx.fill(); } ctx.restore();
  ctx.fillStyle = C.bone; ell(Rx + 12 * s, Ry + 12 * s); ctx.fill();
  if (flap > 0) { // remove bone over the viewer-left upper side
    ctx.save(); ctx.globalAlpha = flap; ctx.fillStyle = '#b97e6c'; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = Math.PI * .7 + i / 60 * Math.PI * .72; const r = 1 + 31 * s / R; i ? ctx.lineTo(cx + Math.cos(a) * Rx * r, cy + Math.sin(a) * Ry * r) : ctx.moveTo(cx + Math.cos(a) * Rx * r, cy + Math.sin(a) * Ry * r); }
    for (let i = 60; i >= 0; i--) { const a = Math.PI * .7 + i / 60 * Math.PI * .72; const r = 1 + 2 * s / R; ctx.lineTo(cx + Math.cos(a) * Rx * r, cy + Math.sin(a) * Ry * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  // dura and CSF space
  ctx.fillStyle = C.dura; ell(Rx + 5 * s, Ry + 5 * s, a => bulge(a) * .8); ctx.fill();
  ctx.fillStyle = C.csf; ell(Rx, Ry, a => bulge(a) * .8); ctx.fill();
  // brain: two hemispheres with gyri, shifted by sh
  const gy = (a, k) => Math.sin(a * 26 + k) * 6 * s + Math.sin(a * 11 + k * 2) * 3 * s;
  ctx.save(); ctx.beginPath(); ell(Rx - 2, Ry - 2, a => bulge(a) * .8); ctx.clip();
  for (const side of [-1, 1]) {
    const hx = cx + side * 6 * s + sh, extra = side < 0 ? sw * 14 * s : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(side < 0 ? 0 : hx, 0, side < 0 ? hx : 1000, 1000); ctx.clip();
    ctx.fillStyle = C.grey; ell(Rx - 8 * s + extra, Ry - 8 * s, a => gy(a, side) + bulge(a) * .8); ctx.fill();
    ctx.fillStyle = C.white; ell(Rx - 34 * s + extra, Ry - 36 * s, a => gy(a, side + 3) * .8 + bulge(a) * .7); ctx.fill();
    ctx.restore();
  }
  // interhemispheric fissure and falx
  ctx.strokeStyle = C.csf; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(cx + sh * .2, cy - Ry); ctx.quadraticCurveTo(cx + sh, cy - Ry * .45, cx + sh, cy - 40 * s); ctx.stroke();
  ctx.strokeStyle = C.dura; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(cx + sh * .2, cy - Ry - 4); ctx.quadraticCurveTo(cx + sh * .9, cy - Ry * .45, cx + sh * .9, cy - 70 * s); ctx.stroke();
  // sylvian fissures
  for (const side of [-1, 1]) { ctx.strokeStyle = C.csf; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(cx + side * (Rx - 10), cy + 30 * s); ctx.quadraticCurveTo(cx + side * Rx * .65 + sh, cy + 20 * s, cx + side * Rx * .45 + sh, cy + 40 * s); ctx.stroke(); }
  // basal ganglia and thalami
  for (const side of [-1, 1]) { const bx = cx + side * 70 * s + sh; ctx.fillStyle = '#cf8aa0'; ctx.beginPath(); ctx.ellipse(bx, cy + 30 * s, 26 * s, 42 * s, side * .2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c98298'; ctx.beginPath(); ctx.ellipse(cx + side * 30 * s + sh, cy + 55 * s, 26 * s, 30 * s, 0, 0, TAU); ctx.fill(); }
  // lateral ventricles + third ventricle
  const vent = [];
  ctx.fillStyle = C.csfL;
  for (const side of [-1, 1]) { const vx = cx + side * 30 * s * (.8 + .2 * v) + sh * (side < 0 ? 1.1 : .9), vy = cy - 8 * s; const vs = side < 0 ? v * (1 - sw * .45) : v;
    ctx.save(); ctx.translate(vx, vy); ctx.rotate(side * .5); ctx.beginPath(); ctx.ellipse(0, 0, 13 * s * vs + 4, 38 * s * Math.sqrt(vs), 0, 0, TAU); ctx.fill(); ctx.restore(); vent.push([vx, vy]); }
  ctx.beginPath(); ctx.ellipse(cx + sh, cy + 50 * s, 5 * s * v + 1, 24 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // sdh crescent (viewer right)
  if (o.sdh) { ctx.save(); ctx.globalAlpha = o.sdh; ctx.fillStyle = o.sdhCol || '#5b3a1e'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = -1.1 + i / 40 * 1.9; const px = cx + Math.cos(a) * (Rx - 1), py = cy + Math.sin(a) * (Ry - 1); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    for (let i = 40; i >= 0; i--) { const a = -1.1 + i / 40 * 1.9; const th = Math.sin((i / 40) * Math.PI) * 34 * s * o.sdh; ctx.lineTo(cx + Math.cos(a) * (Rx - th), cy + Math.sin(a) * (Ry - th)); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (G.lab && o.rl !== false) { G.text(cx - Rx - 40 * s, cy - Ry - 10 * s, 'R', {fs: 18, col: '#9fb3c2'}); G.text(cx + Rx + 40 * s, cy - Ry - 10 * s, 'L', {fs: 18, col: '#9fb3c2'}); }
  return {cx, cy, Rx, Ry, s, vent, top: a => [cx + Math.cos(a) * (Rx + 46 * s), cy + Math.sin(a) * (Ry + 46 * s)], at: (a, k) => [cx + Math.cos(a) * (Rx + k * s), cy + Math.sin(a) * (Ry + k * s)]};
}
// tube or catheter along points
function line(G, pts, w, col, a = 1, dash) { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore(); }
function catheter(G, pts, w = 9, col = C.dev, a = 1) { line(G, pts, w + 3, 'rgba(0,0,0,.45)', a); line(G, pts, w, col, a); line(G, pts, Math.max(1.5, w * .25), 'rgba(255,255,255,.6)', a); }
// point along a polyline, u 0..1
function along(pts, u) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let d = Math.max(0, Math.min(1, u)) * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? d / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= seg[i]; } return pts[pts.length - 1]; }
function partial(pts, u) { if (u >= 1) return pts; let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let d = Math.max(0, u) * L; const out = [pts[0]]; for (let i = 0; i < seg.length; i++) { if (d >= seg[i]) { out.push(pts[i + 1]); d -= seg[i]; } else { const k = seg[i] ? d / seg[i] : 0; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]); break; } } return out; }
// monitor box with a value and an optional waveform
function monitor(G, x, y, w, h, title, val, col, fn) { const {ctx} = G; ctx.save(); ctx.fillStyle = 'rgba(6,12,18,.9)'; ctx.strokeStyle = 'rgba(127,214,232,.5)'; ctx.lineWidth = 1.5; ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h); ctx.restore();
  G.text(x + 10, y + 16, title, {fs: 13, al: 'left', col: '#9fb3c2'}); G.text(x + w - 10, y + 16, val, {fs: 20, al: 'right', col, w: 700});
  if (fn) G.wave(x + 10, y + h - 14, w - 20, h - 46, fn, col, 2.2); }
// ICP-like waveform with P1 P2 P3; poor = 0..1 makes P2 dominant
const icpWave = (G, poor, sp = 1) => u => { const ph = ((u * 3 + G.t * sp) % 1 + 1) % 1; const g = (c, w, a) => a * Math.exp(-((ph - c) ** 2) / w); return g(.12, .002, 1 - poor * .35) + g(.3, .004, .6 + poor * .7) + g(.5, .005, .45) + .05; };
function brainTissue(G, ox = 0, oy = 0, hypo = 0) { const {ctx} = G; G.bg(G.mix('#3a1e2a', '#2a2a36', hypo), '#0a0608');
  for (let i = 0; i < 9; i++) { const x = 80 + hash(i * 3) * 840 + ox, y = 120 + hash(i * 5) * 420 + oy; ctx.save(); ctx.strokeStyle = G.mix('#d890aa', '#806070', hypo); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let d = 0; d < 5; d++) { const a = d / 5 * TAU + i; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a + .4) * 40, y + Math.sin(a + .4) * 40, x + Math.cos(a) * 70, y + Math.sin(a) * 70); ctx.stroke(); } ctx.restore();
    G.cell(x, y, 24, 21, {fill: G.mix('#e0a0b8', '#8a7080', hypo), edge: '#904868', org: 3, seed: i, nr: .32}); } }
// artery helpers (endovascular scenes)
function vessel(G, pts, r, o = {}) { line(G, pts, 2 * r + 10, o.wall || '#b5555f'); line(G, pts, 2 * r, o.lum || '#5a1018'); line(G, pts, r * .5, 'rgba(255,255,255,.05)'); }
function sac(G, x, y, r, o = {}) { const {ctx} = G; G.blobPath(x, y, r, r * .92, 4, .03); ctx.fillStyle = o.wall || '#b5555f'; ctx.fill(); G.blobPath(x, y, r - 5, r * .92 - 5, 4, .03); ctx.fillStyle = o.lum || '#5a1018'; ctx.fill(); }

// ---------- scenes ----------
const add = (id, title, steps, draw, tx, extra) => S.push(Object.assign({id: 'dv-' + id, sim: 'brain-sim', lv: 'Device', title, steps, draw, tx}, extra || {}));

// 1 EVD
add('evd', 'EVD: catheter into the frontal horn, CSF draining to the chamber', [
  {t: 'Hydrocephalus: the ventricles are swollen', d: 'Blood or a mass blocks CSF outflow, so the <b>lateral ventricles</b> balloon and ICP rises. The cut is coronal, through the frontal horns, seen from the front (patient right on your left).'},
  {t: 'A burr hole at Kocher point', d: 'A twist drill makes a hole about 11 cm behind the nasion and 3 cm from the midline (right side). The dura is opened with a needle.'},
  {t: 'The catheter goes to the frontal horn', d: 'Aimed at the medial canthus and tragus, the catheter passes about <b>6 to 7 cm</b> through the frontal lobe until CSF flows back. The tip rests near the foramen of Monro.'},
  {t: 'CSF drains when ICP beats the drip chamber', d: 'The chamber is set (for example 10 cmH2O) above the <b>tragus</b>. CSF only drips when the pressure inside is higher. The transducer shows the ICP waveform: normally P1 > P2 > P3.'}],
  G => { const {ctx} = G; G.bg('#16202a', '#05080c'); const dr = G.on(3) * (.4 + .6 * G.tx), v = 2.1 - dr * .9;
    const H = coronal(G, {cx: 430, cy: 330, s: 1.05, vent: v});
    const [vx, vy] = H.vent[0]; const ent = H.at(-2.05, 34), out = H.at(-2.05, 70);
    if (G.on(1) > .05) { G.dot(ent[0], ent[1], 12 * G.on(1), '#1a1210'); G.label(ent[0], ent[1], 'Burr hole (Kocher point)', ent[0] - 40, ent[1] - 50, {a: G.on(1)}); }
    const path = [[out[0] - 90, out[1] - 60], out, ent, [vx - 4, vy - 6]];
    if (G.on(2) > 0) { catheter(G, partial(path, .45 + .55 * G.on(2)), 8); if (G.on(2) > .9) { G.glow(vx, vy, 30, C.csfL, .4); G.label(vx, vy, 'Tip in the frontal horn', vx - 150, vy + 110); } }
    if (G.on(3) > 0) { // chamber
      const chx = 880, chy = 140 - dr * 0, a = G.on(3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#cfd8e2'; ctx.lineWidth = 2; ctx.strokeRect(chx - 22, chy - 50, 44, 100); ctx.fillStyle = 'rgba(127,200,240,.35)'; ctx.fillRect(chx - 20, chy + 20, 40, 28); ctx.restore();
      line(G, [[out[0] - 90, out[1] - 60], [700, 70], [chx, 70], [chx, chy - 50]], 5, C.dev, a);
      G.flow(8, 3, u => along([[vx, vy], ent, out, [out[0] - 90, out[1] - 60], [700, 70], [chx, 70], [chx, chy - 30]], u), .22 * dr, (x, y) => G.dot(x, y, 4, C.csfL, 6, a * dr));
      const dp = (G.t * (1 + 2 * dr)) % 1; G.dot(chx, chy - 30 + dp * 48, 5, C.csfL, 6, a * dr);
      line(G, [[chx - 40, 330], [chx + 40, 330]], 2, '#ff6a5a', a, [6, 5]); G.text(chx, 348, 'zero = tragus', {fs: 12, col: '#ffb3a8', a});
      G.text(chx, chy + 70, (G.tx > .5 ? '10' : '20') + ' cmH2O', {fs: 14, a}); G.label(chx, chy - 50, 'Drip chamber', chx - 10, chy - 85, {a});
      monitor(G, 690, 430, 290, 140, 'ICP', Math.round(26 - dr * 14) + ' mmHg', '#ffd35a', icpWave(G, .8 - dr * .7)); } },
  {on: 'Open the drain (lower to 10 cmH2O)', d: 'Lowering the chamber lets more CSF drain: the ventricles shrink and ICP falls, and the waveform returns to P1 > P2. Drain too much and the ventricles collapse, which can tear bridging veins (subdural) or rebleed an aneurysm.', at: 3});

// 2 ICP bolt
add('icp', 'ICP bolt: a pressure sensor in the white matter', [
  {t: 'A twist-drill hole and a bolt', d: 'A small hole is drilled in the right frontal bone and a hollow bolt is screwed into the skull. The fiber-optic sensor is zeroed to air <b>before</b> it goes in.'},
  {t: 'The sensor sits about 2 cm deep', d: 'The probe passes through the dura and cortex into the <b>frontal white matter</b>. Only the tip senses pressure. It cannot drain CSF.'},
  {t: 'It shows the ICP waveform', d: 'Each heartbeat sends a pulse through the brain: <b>P1</b> (percussion, arterial), <b>P2</b> (tidal, reflects brain compliance), <b>P3</b> (dicrotic). Normal: P1 is the tallest.'},
  {t: 'Swelling: P2 rises above P1', d: 'As the brain swells, the same pulse raises pressure more (poor compliance): <b>P2 becomes taller than P1</b> and the mean ICP climbs. Treat over 22 mmHg in severe TBI.'}],
  G => { G.bg('#16202a', '#05080c'); const sw = G.on(3); const H = coronal(G, {cx: 420, cy: 330, s: 1.05, vent: 1 - sw * .45});
    const a0 = -1.85, ent = H.at(a0, 30), out = H.at(a0, 80), tip = H.at(a0, -70);
    G.dot(ent[0], ent[1], 8, '#1a1210'); const bolt = [out, H.at(a0, 36)]; line(G, bolt, 22, C.ti); line(G, bolt, 6, '#6a7480'); G.label(out[0], out[1], 'Bolt', out[0] - 60, out[1] - 40);
    if (G.on(1) > 0) { const p = partial([H.at(a0, 36), tip], G.on(1)); line(G, p, 4, '#ffd35a'); line(G, [[out[0], out[1]], [out[0] + 80, out[1] - 120], [700, 60]], 4, '#2a2d33');
      if (G.on(1) > .9) { G.glow(tip[0], tip[1], 26, '#ffd35a', .5 + .3 * G.pulse(1.2)); G.label(tip[0], tip[1], 'Sensor tip (white matter)', tip[0] + 130, tip[1] + 120); } }
    if (G.on(2) > 0) monitor(G, 680, 380, 300, 170, 'ICP', Math.round(11 + sw * 17) + ' mmHg', '#ffd35a', icpWave(G, sw));
  });

// 3 Lumbar drain
add('ld', 'Lumbar drain: catheter in the lumbar CSF sac', [
  {t: 'Below the end of the spinal cord', d: 'Side view of the lower spine. The cord ends at <b>L1-L2</b> (conus). Below it the CSF sac holds only the floating nerve roots of the <b>cauda equina</b>, so a needle there does not hit the cord.'},
  {t: 'A Tuohy needle between L3 and L4', d: 'With the patient curled on their side, the needle passes skin, ligaments and the dura into the CSF sac.'},
  {t: 'A catheter threads upward and CSF drains', d: 'A soft catheter is threaded a few centimeters up the sac and the needle is withdrawn. CSF drips out to a chamber and bag, set by height or by mL per hour.'},
  {t: 'Never with mass effect', d: 'Draining from below drops the pressure under the brain. If there is a mass or a blocked ventricle above, the brain is pushed down and the <b>cerebellar tonsils herniate</b> through the foramen magnum, compressing the medulla.'}],
  G => { const {ctx} = G; G.bg('#1c1a24', '#06050a'); const xs = 330;
    // vertebrae L1..S1 (vertical spine, anterior to the left)
    const names = ['L1', 'L2', 'L3', 'L4', 'L5', 'S1'];
    for (let i = 0; i < 6; i++) { const y = 70 + i * 88; ctx.fillStyle = C.bone; ctx.fillRect(xs - 150, y, 110, 70); ctx.fillStyle = '#d8c7a2'; ctx.fillRect(xs - 140, y + 8, 90, 54);
      if (i < 5) { ctx.fillStyle = '#9fb2c0'; ctx.fillRect(xs - 146, y + 72, 102, 14); } ctx.fillStyle = C.bone; ctx.beginPath(); ctx.moveTo(xs + 50, y + 10); ctx.lineTo(xs + 150, y + 30); ctx.lineTo(xs + 150, y + 55); ctx.lineTo(xs + 50, y + 60); ctx.fill();
      G.text(xs - 95, y + 35, names[i], {fs: 15, col: '#5a4a30'}); }
    // thecal sac
    ctx.fillStyle = C.dura; ctx.fillRect(xs - 30, 40, 76, 470); ctx.fillStyle = '#163a55'; ctx.fillRect(xs - 25, 40, 66, 465);
    ctx.fillStyle = '#e8c9a8'; ctx.beginPath(); ctx.moveTo(xs - 6, 40); ctx.lineTo(xs + 24, 40); ctx.lineTo(xs + 9, 205); ctx.closePath(); ctx.fill(); G.label(xs + 9, 150, 'Spinal cord ends (conus, L1-L2)', xs + 260, 70);
    ctx.strokeStyle = '#e8d8b8'; ctx.lineWidth = 1.5; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(xs + 9, 190); ctx.quadraticCurveTo(xs - 18 + i * 6, 350, xs - 20 + i * 7 + Math.sin(G.t + i) * 2, 505); ctx.stroke(); }
    G.label(xs, 420, 'Cauda equina in CSF', xs - 230, 560);
    // skin line on the back
    line(G, [[xs + 210, 30], [xs + 210, 570]], 10, C.skin);
    const gap = 70 + 2 * 88 + 79; // L3-L4
    const needle = [[xs + 330, gap - 40], [xs + 210, gap - 10], [xs + 20, gap + 8]];
    if (G.on(1) > 0) { const k = G.on(1) * (1 - G.on(2) * .9); line(G, partial(needle, Math.min(1, G.on(1))), 6, '#cfd8e2', Math.max(.25, 1 - G.on(2))); G.label(xs + 260, gap - 25, 'Tuohy needle, L3-L4', xs + 330, gap - 90, {a: k}); }
    if (G.on(2) > 0) { const cath = [[xs + 420, gap - 70], [xs + 210, gap - 10], [xs + 20, gap + 8], [xs + 4, gap - 40], [xs + 4, gap - 40 - 100 * G.on(2)]]; catheter(G, cath, 6);
      G.flow(7, 4, u => along([[xs + 4, gap - 100], [xs + 20, gap + 8], [xs + 210, gap - 10], [xs + 420, gap - 70], [880, 60]], u), .25, (x, y) => G.dot(x, y, 4, C.csfL, 6, G.on(2)));
      line(G, [[xs + 420, gap - 70], [880, 60]], 5, C.dev, G.on(2)); G.label(880, 60, 'To chamber and bag', 860, 110, {a: G.on(2)}); }
    if (G.on(3) > 0) { const a = G.on(3), bx = 830, by = 420; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(6,12,18,.9)'; ctx.fillRect(bx - 150, by - 140, 300, 280); ctx.strokeStyle = '#ff6a5a'; ctx.strokeRect(bx - 150, by - 140, 300, 280);
      ctx.fillStyle = C.grey; ctx.beginPath(); ctx.ellipse(bx, by - 50, 110, 70, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a3040'; ctx.beginPath(); ctx.ellipse(bx - 30, by - 70, 26, 22, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c98298'; const dn = 26 * a * (.6 + .4 * G.pulse(.5)); ctx.beginPath(); ctx.ellipse(bx + 10, by + 30 + dn * .3, 60, 30, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#b06a80'; ctx.beginPath(); ctx.ellipse(bx + 25, by + 62 + dn, 16, 22, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = C.bone; ctx.fillRect(bx - 60, by + 70, 50, 14); ctx.fillRect(bx + 50, by + 70, 50, 14); ctx.restore();
      G.arrow(bx + 25, by + 40, bx + 25, by + 100, '#ff6a5a', 4, a); G.text(bx, by - 120, 'Mass above + drain below', {fs: 14, col: '#ffb3a8', a}); G.label(bx + 25, by + 85, 'Tonsils pushed into the foramen magnum', bx, by + 125, {a, col: '#ffb3a8'}); } });

// 4 VP shunt
add('vps', 'VP shunt: ventricle to valve to abdomen', [
  {t: 'The whole route', d: 'Side view. The <b>ventricular catheter</b> enters through a burr hole at the back of the head into the lateral ventricle. A <b>valve and reservoir</b> sit under the scalp behind the ear. The <b>distal catheter</b> runs under the skin of the neck and chest into the abdomen.'},
  {t: 'The valve opens at a set pressure', d: 'When ventricular pressure exceeds the valve setting (fixed or magnet-programmable), CSF flows through. Many valves add an anti-siphon part so standing up does not over-drain.'},
  {t: 'The peritoneum absorbs the CSF', d: 'CSF pours out among the bowel loops and is absorbed by the peritoneum back into the blood. Extra tubing is left coiled so a child can grow.'},
  {t: 'Failure: the catheter blocks', d: 'Choroid plexus, debris or protein can block the ventricular catheter. CSF backs up, the ventricles enlarge and ICP rises: headache, vomiting, drowsiness. A shunt patient who is drowsy has a blocked shunt until proven otherwise.'}],
  G => { const {ctx} = G; G.bg('#1a1e26', '#05070a'); const blk = G.on(3) * (1 - G.tx);
    // body silhouette (facing right)
    ctx.fillStyle = '#c98c78'; ctx.beginPath(); ctx.ellipse(250, 150, 120, 110, 0, 0, TAU); ctx.fill(); ctx.fillRect(210, 230, 90, 80); ctx.beginPath(); ctx.moveTo(150, 300); ctx.lineTo(380, 300); ctx.lineTo(420, 580); ctx.lineTo(120, 580); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.grey; ctx.beginPath(); ctx.ellipse(250, 145, 100, 88, 0, 0, TAU); ctx.fill();
    const vs = 1 + blk * .8; ctx.fillStyle = C.csfL; ctx.beginPath(); ctx.ellipse(250, 140, 50 * vs, 15 * vs, -.15, 0, TAU); ctx.fill(); G.label(240, 140, 'Lateral ventricle', 300, 40);
    // abdomen and bowel
    ctx.fillStyle = '#b8707a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(200 + (i % 3) * 65, 455 + Math.floor(i / 3) * 40, 32, 17, i, 0, TAU); ctx.fill(); }
    const route = [[230, 140], [175, 160], [158, 176], [170, 215], [205, 260], [215, 320], [235, 380], [230, 440]];
    catheter(G, route, 7, C.dev); G.dot(165, 170, 9, '#1a1210');
    const vx = 168, vy = 212; ctx.save(); ctx.translate(vx, vy); ctx.rotate(.7); ctx.fillStyle = '#8fb6d9'; ctx.fillRect(-14, -26, 28, 52); ctx.fillStyle = '#d7e6f2'; ctx.beginPath(); ctx.ellipse(0, -14, 12, 10, 0, 0, TAU); ctx.fill();
    const open = G.on(1) * (1 - blk) * (.5 + .5 * G.pulse(.8)); ctx.fillStyle = '#2a4a6a'; ctx.fillRect(-3 - open * 4, 4, 6 + open * 8, 14); ctx.restore(); G.label(vx, vy, 'Valve + reservoir', 70, 280);
    // coil in abdomen
    const coil = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.2; coil.push([230 + Math.cos(a) * 40 + i * .3, 470 + Math.sin(a) * 22]); } catheter(G, [[230, 440], ...coil], 6, C.dev);
    if (blk > .05) { G.dot(232, 140, 10, '#b98a6a', 0, blk); G.label(232, 140, 'Blocked tip', 330, 210, {a: blk, col: '#ffb3a8'}); }
    const fl = G.on(1) * (1 - blk); G.flow(14, 7, u => along([...route, ...coil], u), .12, (x, y) => G.dot(x, y, 4, C.csfL, 6, fl));
    if (G.on(2) > 0) { G.swarm(14, 9, 150, 430, 180, 90, (x, y) => G.dot(x, y, 3, C.csfL, 4, G.on(2) * .8 * (1 - blk)), 10); G.label(260, 500, 'Absorbed by the peritoneum', 520, 520, {a: G.on(2)}); }
    monitor(G, 620, 80, 330, 150, 'Ventricular pressure', blk > .5 ? '28 mmHg' : '8 mmHg', blk > .5 ? '#ff8a7a' : '#7fe0a0', icpWave(G, blk));
    G.text(785, 290, 'Valve opening pressure: medium', {fs: 14, col: '#cfe3ee'}); G.bar(640, 320, 40, 200, .25 + blk * .6, blk > .5 ? '#ff8a7a' : '#7fc8f0', 'ICP'); G.text(810, 420, blk > .5 ? 'CSF backs up: ventricles grow' : 'CSF flows when pressure > valve', {fs: 15, col: blk > .5 ? '#ffb3a8' : '#bfe6f2'}); },
  {on: 'Neurosurgeon replaces the blocked catheter', d: 'Shunt revision: the blocked ventricular catheter is swapped, CSF flows again and the ventricles shrink back.', at: 3});

// 5 Ommaya
add('omm', 'Ommaya reservoir: giving a drug straight into the ventricle', [
  {t: 'A dome under the scalp', d: 'The reservoir sits under the scalp over a burr hole, with a catheter running down into the <b>frontal horn</b> of the lateral ventricle.'},
  {t: 'A small needle enters the dome', d: 'With strict sterile technique, a 25 G non-coring needle goes through the scalp into the dome. CSF is drawn back first (often about the volume to be given) and can be sent for tests.'},
  {t: 'The drug goes in and spreads', d: 'The chemotherapy or antibiotic is injected slowly. Pumping the dome pushes it into the ventricle, and normal CSF flow carries it through the ventricles and over the brain and spinal cord.'}],
  G => { G.bg('#16202a', '#05080c'); const H = coronal(G, {cx: 470, cy: 340, s: 1.05});
    const [vx, vy] = H.vent[0]; const a0 = -1.95, dome = H.at(a0, 40), ent = H.at(a0, 22);
    catheter(G, [dome, ent, [vx, vy - 6]], 7); const {ctx} = G; ctx.fillStyle = '#d7e6f2'; ctx.beginPath(); ctx.ellipse(dome[0], dome[1], 30, 16, a0 + Math.PI / 2, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8fb6d9'; ctx.lineWidth = 2; ctx.stroke();
    G.label(dome[0], dome[1], 'Ommaya dome', dome[0] - 120, dome[1] - 40);
    const nd = G.on(1); if (nd > 0) { const tipN = [dome[0] + 4, dome[1] + 2], start = [dome[0] - 140, dome[1] - 150]; line(G, [start, [start[0] + (tipN[0] - start[0]) * nd, start[1] + (tipN[1] - start[1]) * nd]], 4, '#cfd8e2'); line(G, [[start[0] - 30, start[1] - 30], start], 14, '#3a8ad8', nd);
      const wd = G.only(1); G.flow(5, 2, u => along([[vx, vy], ent, dome, start], u), .3, (x, y) => G.dot(x, y, 4, C.csfL, 5, wd)); }
    const inj = G.on(2); if (inj > 0) { G.flow(8, 5, u => along([[dome[0] - 140, dome[1] - 150], dome, ent, [vx, vy]], u), .3, (x, y) => G.dot(x, y, 4, C.drug, 6, inj));
      for (let i = 0; i < 26; i++) { const sp = ((hash(i) + G.t * .08) % 1) * inj; const a = hash(i + 3) * TAU, r = 30 + sp * 180; G.dot(H.cx + Math.cos(a) * Math.min(H.Rx - 6, r * 1.2), H.cy + Math.sin(a) * Math.min(H.Ry - 6, r), 3.5, C.drug, 5, inj * (1 - sp * .5)); }
      G.label(H.cx, H.cy + 60, 'Drug spreads with the CSF', 820, 520, {a: inj}); } });

// 6 Subdural drain
add('sdd', 'Chronic subdural: burr holes, washout and a drain', [
  {t: 'A chronic subdural hematoma', d: 'Old blood turned to dark "motor oil" fluid collects between the <b>dura and arachnoid</b>, often after a minor fall in an older person on antithrombotics. It slowly compresses the brain and shifts the midline.'},
  {t: 'Two burr holes and washout', d: 'Two holes are drilled over the collection, the outer membrane opened, and warm saline irrigates the fluid out.'},
  {t: 'A soft drain is left in', d: 'A silicone drain lies in the subdural space for about <b>48 h</b>, draining by gravity to a bag below head level. It halves the chance of the collection coming back.'},
  {t: 'The brain re-expands', d: 'As fluid leaves, the brain slowly re-expands and the midline returns. Fluid in the bag clears from dark brown to yellow.'}],
  G => { G.bg('#16202a', '#05080c'); const rem = G.on(3) * .85 + G.on(2) * .1, sd = 1 - rem; const H = coronal(G, {cx: 440, cy: 330, s: 1.05, sdh: sd, shift: -26 * sd, sdhCol: '#4e3018'});
    G.label(H.cx + H.Rx - 20, H.cy - 40, 'Chronic subdural fluid', 850, 160, {a: Math.max(.3, sd)});
    const holes = [H.at(-.95, 34), H.at(-.25, 34)]; if (G.on(1) > 0) holes.forEach(p => G.dot(p[0], p[1], 11 * G.on(1), '#1a1210'));
    if (G.only(1) > .05) G.flow(10, 1, u => along([[holes[0][0] + 80, holes[0][1] - 80], holes[0], H.at(-.6, -14), holes[1], [holes[1][0] + 110, holes[1][1]]], u), .3, (x, y, i) => G.dot(x, y, 4, i % 2 ? '#bfe6ff' : '#6a4020', 4, G.only(1)));
    if (G.on(2) > 0) { const dr = [H.at(-.95, -6), H.at(-.6, -10), H.at(-.25, -8), holes[1], [880, 470]]; catheter(G, partial([...dr].reverse(), G.on(2)).reverse(), 6);
      G.flow(7, 3, u => along([H.at(-.6, -10), H.at(-.25, -8), holes[1], [880, 470]], u), .2, (x, y) => G.dot(x, y, 4, G.mix('#5b3a1e', '#c9a64a', G.on(3)), 4, G.on(2)));
      const {ctx} = G; ctx.fillStyle = 'rgba(220,232,240,.25)'; ctx.fillRect(850, 470, 70, 100); ctx.fillStyle = G.mix('#5b3a1e', '#c9a64a', G.on(3)); ctx.fillRect(853, 530 - 30 * G.on(3), 64, 38 + 30 * G.on(3)); G.label(885, 470, 'Bag below head level', 840, 430); } });

// 7 PbtO2
add('pbto2', 'Brain oxygen probe: measuring O2 in the white matter', [
  {t: 'The probe tip sits among living cells', d: 'Close-up of white matter around the tip of a <b>PbtO2 probe</b> (Licox), about 2 to 3 cm deep. Capillaries bring red cells; oxygen diffuses out to neurons and glia.'},
  {t: 'Oxygen diffuses into the sensor', d: 'Through a thin membrane the sensor measures how much dissolved oxygen is in the tissue: the <b>partial pressure</b>, normally about 20 to 35 mmHg. It reflects delivery (flow, Hb, PaO2) minus use.'},
  {t: 'Low CPP: brain hypoxia', d: 'With low CPP or high ICP, flow falls, fewer red cells pass, the cells extract more, and PbtO2 drops <b>below 20 mmHg</b> (hypoxia under 15, severe under 10) even if ICP looks acceptable.'}],
  G => { const hy = G.on(2) * (1 - G.tx), {ctx} = G; brainTissue(G, 0, 0, hy * .7);
    const capY = [150, 470]; for (const y of capY) { G.tube(0, 1000, y, 30, {wall: '#c06a78', lum: '#3a0c14', wt: 8}); G.flow(Math.round(14 - hy * 10), y, (u, i) => [u * 1040 - 20, y + ((i * 17) % 30 - 15)], .18 * (1 - hy * .6), (x, yy, i) => G.rbc(x, yy, 11, i, G.mix(C.blood, '#6a2040', hy))); }
    for (let i = 0; i < 40; i++) { const u = (hash(i) + G.t * .15) % 1, y0 = hash(i + 2) > .5 ? 150 : 470; const x = hash(i + 4) * 1000, y = y0 + (y0 < 300 ? 1 : -1) * u * 150; G.dot(x, y, 3.5, C.o2, 4, (1 - hy * .75) * (1 - u * .5)); }
    // probe
    const px = 520, py = 310; ctx.save(); ctx.fillStyle = '#3a4250'; ctx.fillRect(px - 600, py - 14, 600, 28); ctx.fillStyle = '#58c4ff'; ctx.fillRect(px - 30, py - 14, 30, 28); ctx.beginPath(); ctx.arc(px, py, 14, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.restore();
    G.label(px - 200, py, 'PbtO2 probe', px - 200, py - 60); G.label(px, py, 'Oxygen-sensing tip', px + 140, py - 60, {a: G.on(1)});
    if (G.on(1) > 0) G.flow(10, 6, u => [px + 120 - u * 110, py + Math.sin(u * 7 + G.t) * 26 * (1 - u)], .35, (x, y) => G.dot(x, y, 3.5, C.o2, 6, G.on(1) * (1 - hy * .7)));
    const val = Math.round(28 - hy * 17); monitor(G, 690, 380, 270, 90, 'PbtO2', val + ' mmHg', val < 15 ? '#ff8a7a' : val < 20 ? '#ffc56b' : '#7fe0a0'); G.bar(690, 490, 270, 16, val / 40, val < 20 ? '#ff8a7a' : '#7fe0a0'); },
  {on: 'Raise CPP and FiO2', d: 'Raising CPP (fluids, vasopressor), raising FiO2 or PEEP, correcting anemia and avoiding hyperventilation bring more oxygen: PbtO2 climbs back above 20 mmHg.', at: 2});

// 8 Microdialysis
add('md', 'Microdialysis: sampling the fluid between brain cells', [
  {t: 'A membrane in the tissue', d: 'The catheter tip is a tiny tube of <b>semi-permeable membrane</b>. Fluid is pumped through it very slowly (about 0.3 microlitres a minute).'},
  {t: 'Small molecules cross into the fluid', d: 'Glucose (yellow), lactate (red), pyruvate (blue) and glutamate cross from the space between cells into the fluid, which is collected in a vial and read at the bedside about every hour.'},
  {t: 'Ischemia: lactate up, glucose down', d: 'When cells lack oxygen they switch to anaerobic metabolism: glucose falls, lactate rises and the <b>lactate/pyruvate ratio</b> climbs above 25 (above 40 with low glucose is a metabolic crisis).'}],
  G => { const isc = G.on(2) * (1 - G.tx), {ctx} = G; brainTissue(G, 0, 0, isc * .6);
    const y = 300; ctx.save(); ctx.fillStyle = 'rgba(200,230,255,.18)'; ctx.strokeStyle = '#cfe3ee'; ctx.setLineDash([3, 4]); ctx.lineWidth = 2; ctx.fillRect(250, y - 40, 420, 80); ctx.strokeRect(250, y - 40, 420, 80); ctx.restore();
    line(G, [[0, y - 20], [250, y - 20]], 14, '#3a4250'); line(G, [[0, y + 20], [250, y + 20]], 14, '#3a4250'); G.label(450, y - 40, 'Semi-permeable membrane', 450, y - 100);
    G.flow(10, 1, u => u < .5 ? [u * 2 * 640, y - 18] : [640 - (u - .5) * 2 * 640, y + 18], .1, (x, yy) => G.dot(x, yy, 3, '#dfefff', 3, .7));
    const mol = [['#ffd35a', 1 - isc * .8], ['#ff6a5a', .5 + isc], ['#5aa8ff', .6 - isc * .3]];
    mol.forEach(([col, n], k) => { const cnt = Math.round(10 * n); for (let i = 0; i < cnt; i++) { const u = (hash(i * 7 + k) + G.t * .12) % 1; const x0 = 270 + hash(i + k * 11) * 380, y0 = hash(i * 3 + k) > .5 ? y - 150 : y + 150; G.dot(x0, y0 + (y - y0) * Math.min(1, u * 1.4), 5, col, 4, G.on(1) || .3); } });
    if (G.lab) { G.text(800, 100, 'Glucose', {fs: 14, col: '#ffd35a'}); G.text(800, 125, 'Lactate', {fs: 14, col: '#ff8a7a'}); G.text(800, 150, 'Pyruvate', {fs: 14, col: '#7fb8ff'}); }
    const lpr = Math.round(20 + isc * 32), glu = (1.6 - isc * 1.2).toFixed(1); monitor(G, 690, 420, 280, 70, 'L/P ratio', String(lpr), lpr > 40 ? '#ff8a7a' : lpr > 25 ? '#ffc56b' : '#7fe0a0'); monitor(G, 690, 500, 280, 70, 'Glucose', Math.round(glu * 18) + ' mg/dL', glu < .8 ? '#ff8a7a' : '#7fe0a0'); },
  {on: 'Restore flow and glucose', d: 'Treating the cause (raising CPP, easing insulin that drove brain glucose too low) brings the lactate/pyruvate ratio back under 25.', at: 2});

// 9 SjvO2
add('sjv', 'Jugular bulb catheter: oxygen in blood leaving the brain', [
  {t: 'Venous blood leaves through the jugular bulb', d: 'Side view of the skull base and neck. Blood from the brain drains through the sinuses to the <b>jugular bulb</b>, the swelling where the sigmoid sinus becomes the internal jugular vein.'},
  {t: 'A catheter is passed upward', d: 'From the neck the catheter is passed <b>up</b> (against the flow) so the tip sits in the bulb, at about C1 on a lateral X-ray. There it samples only brain blood.'},
  {t: 'The brain extracts more: SjvO2 falls', d: 'Normal SjvO2 is about <b>55 to 75%</b>. If brain blood flow drops (low CPP, over-hyperventilation) or the brain burns more (seizures, fever), each red cell gives up more oxygen and SjvO2 falls below 50%.'},
  {t: 'Tip too low: false high reading', d: 'If the tip slips down below the facial vein, well-oxygenated blood from the face mixes in and SjvO2 looks falsely high. Check the tip position on X-ray.'}],
  G => { const {ctx} = G; G.bg('#1a1e26', '#05070a'); const low = G.only(2) * (1 - G.tx), mix = G.on(3);
    ctx.fillStyle = C.grey; ctx.beginPath(); ctx.ellipse(380, 130, 330, 140, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = C.bone; ctx.fillRect(40, 130, 680, 34); G.label(300, 147, 'Skull base', 150, 200);
    const sinus = [[120, 60], [220, 110], [430, 120], [500, 160], [505, 230]]; vessel(G, sinus, 16, {wall: '#4a3a6a', lum: G.mix('#6a3a8a', '#2a1a4a', low)});
    const ij = [[505, 230], [500, 600]]; vessel(G, ij, 24, {wall: '#4a3a6a', lum: G.mix('#6a3a8a', '#2a1a4a', low)}); G.dot(505, 240, 30, G.mix('#6a3a8a', '#2a1a4a', low)); G.label(505, 240, 'Jugular bulb', 680, 230);
    const fac = [[820, 330], [650, 360], [505, 380]]; vessel(G, fac, 10, {wall: '#8a5a6a', lum: '#a0304a'}); G.label(680, 350, 'Facial vein (blood from the face)', 760, 420);
    G.flow(16, 2, u => along([...sinus, ...ij], u), .15, (x, y, i) => G.rbc(x, y, 9, i, G.mix('#8a2a5a', '#4a1a4a', low)));
    G.flow(6, 8, u => along([...fac, [505, 600]], u), .2, (x, y, i) => G.rbc(x, y, 9, i, '#d8303a'));
    const tipY = 250 + mix * 160; if (G.on(1) > 0) { catheter(G, [[540, 600], [512, 560], [506, 560 - (560 - tipY) * G.on(1)]], 6, '#e8e4d8'); G.glow(506, tipY, 20, '#ffd35a', .6 * G.on(1)); G.label(506, tipY, mix > .5 ? 'Tip too low' : 'Catheter tip', 300, tipY + 40, {col: mix > .5 ? '#ffb3a8' : undefined}); }
    const v = Math.round(65 - low * 22 + mix * 20); monitor(G, 740, 470, 230, 90, 'SjvO2', v + '%', v < 50 ? '#ff8a7a' : v > 75 ? '#ffc56b' : '#7fe0a0'); },
  {on: 'Raise CPP, stop hyperventilating', d: 'More brain blood flow means each red cell needs to give up less oxygen: SjvO2 returns to the normal 55 to 75% range.', at: 2});

// 10 cEEG
add('eeg', 'Continuous EEG: catching seizures you cannot see', [
  {t: 'Electrodes read the cortex', d: 'Scalp electrodes in the 10-20 layout pick up the summed electrical activity of millions of cortical neurons beneath them.'},
  {t: 'Normal background', d: 'Awake or lightly sedated: a mix of rhythms with no repeating spikes.'},
  {t: 'A non-convulsive seizure', d: 'A group of neurons starts firing in synchrony and spreads. On EEG: rhythmic, evolving <b>spikes</b>. The patient may only look drowsy or confused; no jerking. Many ICU seizures are like this.'}],
  G => { const {ctx} = G; G.bg('#16202a', '#05080c'); const sz = G.on(2) * (1 - G.tx);
    ctx.fillStyle = '#c98c78'; ctx.beginPath(); ctx.ellipse(250, 300, 210, 240, 0, 0, TAU); ctx.fill(); ctx.fillStyle = C.grey; ctx.beginPath(); ctx.ellipse(250, 300, 180, 210, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#b86a82'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(110 + hash(i) * 280, 120 + hash(i + 1) * 360); ctx.quadraticCurveTo(110 + hash(i + 2) * 280, 120 + hash(i + 3) * 360, 110 + hash(i + 4) * 280, 120 + hash(i + 5) * 360); ctx.stroke(); }
    const el = [[200, 110], [300, 110], [150, 200], [250, 190], [350, 200], [120, 300], [250, 300], [380, 300], [150, 400], [250, 410], [350, 400], [200, 490], [300, 490]];
    if (sz > .05) G.glow(340, 230, 80 + 90 * sz * (.6 + .4 * G.pulse(3)), '#ff5050', .45 * sz);
    el.forEach(([x, y], i) => { G.dot(x, y, 10, '#c9b35a', 6); line(G, [[x, y], [470, 120 + i * 30]], 1.5, '#37506b', .7); });
    G.label(250, 110, 'Scalp electrodes (10-20)', 250, 40);
    const ch = ['Fp2-F4', 'F4-C4', 'C4-P4', 'P4-O2', 'Fp1-F3', 'F3-C3', 'C3-P3', 'P3-O1'];
    ch.forEach((n, i) => { const y = 100 + i * 60, near = i < 3 ? 1 : i < 4 ? .6 : .15;
      G.text(500, y, n, {fs: 12, al: 'left', col: '#9fb3c2'});
      G.wave(560, y + 10, 420, 20, u => { const x = u * 6 + G.t * 1.2; const bg = Math.sin(x * 9 + i) * .35 + Math.sin(x * 23 + i * 2) * .25 + Math.sin(x * 41 + i) * .12; const sp = Math.pow(Math.max(0, Math.sin(x * 2.5 * TAU / 3)), 14) * 1.6; return (bg * (1 - sz * near * .6) + sp * sz * near) * .9; }, i < 4 ? '#7fe0a0' : '#8fd0ff', 1.6); });
    if (sz > .3) G.text(760, 580, 'Rhythmic spikes, right hemisphere', {fs: 15, col: '#ff9b8a', a: sz}); },
  {on: 'Give a benzodiazepine, then levetiracetam', d: 'Benzodiazepines boost GABA-A inhibition and stop the synchronous firing; a second-line drug (levetiracetam, fosphenytoin or valproate) keeps it from returning. cEEG confirms the spikes have stopped.', at: 2});

// 11 TCD
add('tcd', 'Transcranial Doppler: ultrasound speed of blood in the MCA', [
  {t: 'The probe at the temporal window', d: 'The squamous temporal bone above the zygomatic arch is thin enough for a <b>2 MHz</b> beam. Aimed inward, it reaches the <b>middle cerebral artery</b> at about 45 to 65 mm depth.'},
  {t: 'Echoes from moving red cells', d: 'Red cells moving toward the probe shift the echo frequency (Doppler shift). The machine turns that into a velocity waveform. Normal MCA mean velocity is roughly 40 to 80 cm/s.'},
  {t: 'Vasospasm: narrow artery, faster flow', d: 'Days 3 to 14 after SAH the artery can spasm. Like squeezing a hose, the blood speeds up: mean velocity <b>over 120 cm/s</b> suggests spasm, over 200 severe. Lindegaard ratio over 3 confirms it is spasm, not just high flow.'}],
  G => { const {ctx} = G; G.bg('#16202a', '#05080c'); const sp = G.on(2) * (1 - G.tx);
    const H = coronal(G, {cx: 360, cy: 330, s: .95, rl: false}); const pr = H.at(Math.PI + .12, 70);
    ctx.save(); ctx.translate(pr[0], pr[1]); ctx.fillStyle = '#3a4250'; ctx.fillRect(-50, -26, 60, 52); ctx.fillStyle = '#58c4ff'; ctx.fillRect(10, -20, 10, 40); ctx.restore(); G.label(pr[0] - 20, pr[1], 'TCD probe (temporal window)', pr[0] + 20, 40);
    const mca = [H.cx - 40, H.cy + 40]; const r = 16 * (1 - sp * .55);
    for (let i = 0; i < 5; i++) { const k = ((G.t * .8 + i / 5) % 1); ctx.save(); ctx.strokeStyle = G.rgba('#58c4ff', .5 * (1 - k)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(pr[0] + 20, pr[1], 30 + k * (mca[0] - pr[0]), -.15, .15); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.fillStyle = 'rgba(88,196,255,.12)'; ctx.beginPath(); ctx.moveTo(pr[0] + 20, pr[1] - 8); ctx.lineTo(mca[0], mca[1] - 30); ctx.lineTo(mca[0], mca[1] + 30); ctx.lineTo(pr[0] + 20, pr[1] + 8); ctx.fill(); ctx.restore();
    // zoomed MCA segment
    const zx = 690, zy = 140; ctx.save(); ctx.fillStyle = 'rgba(6,12,18,.85)'; ctx.fillRect(zx - 10, zy - 80, 310, 160); ctx.restore(); G.text(zx + 145, zy - 62, 'MCA close-up', {fs: 13, col: '#9fb3c2'});
    const nr = 40 * (1 - sp * .55); ctx.fillStyle = '#b5555f'; ctx.fillRect(zx, zy - 46, 290, 92); ctx.fillStyle = '#5a1018'; ctx.beginPath(); ctx.moveTo(zx, zy - 34); ctx.quadraticCurveTo(zx + 145, zy - 34 + (34 - nr * .85), zx + 290, zy - 34); ctx.lineTo(zx + 290, zy + 34); ctx.quadraticCurveTo(zx + 145, zy + 34 - (34 - nr * .85), zx, zy + 34); ctx.fill();
    G.flow(10, 3, (u, i) => [zx + u * 290, zy + ((i * 13) % 30 - 15) * (u > .3 && u < .7 ? nr / 40 : 1)], .35 * (1 + sp * 1.8), (x, y, i) => G.rbc(x, y, 7, i));
    G.dot(mca[0], mca[1], r, '#c8242c', 8); G.label(mca[0], mca[1], 'MCA', mca[0] + 40, mca[1] + 80);
    const vel = Math.round(65 + sp * 130); monitor(G, 680, 280, 300, 200, 'MCA mean velocity', vel + ' cm/s', vel > 200 ? '#ff8a7a' : vel > 120 ? '#ffc56b' : '#7fe0a0',
      u => { const ph = ((u * 3 + G.t) % 1 + 1) % 1; const env = ph < .15 ? ph / .15 : Math.exp(-(ph - .15) * 3.2); return (.25 + .75 * env) * (.4 + .6 * vel / 200); }); },
  {on: 'Treat vasospasm (intra-arterial vasodilator or angioplasty)', d: 'Intra-arterial verapamil or nimodipine, or balloon angioplasty, opens the artery: velocity falls back toward normal and flow to the brain improves. Oral nimodipine is given to all SAH patients to improve outcome.', at: 2});

// 12 NIRS
add('nirs', 'NIRS: near-infrared light through the forehead', [
  {t: 'Light source and two detectors', d: 'The forehead pad shines near-infrared light (700 to 850 nm), which passes through skin and bone. Two detectors catch light coming back at different distances.'},
  {t: 'The banana-shaped light paths', d: 'Light reaching the <b>near detector</b> has only traveled through scalp and skull; light at the <b>far detector</b> also went through the outer 1 to 2 cm of cortex. Subtracting one from the other leaves the cortex.'},
  {t: 'Low delivery: rSO2 falls', d: 'Oxygenated and deoxygenated hemoglobin absorb the wavelengths differently. With hypotension or low cardiac output the cortex gets less oxygen and the <b>rSO2</b> falls; more than a 20% drop from baseline is a warning.'}],
  G => { const {ctx} = G; G.bg('#1a1e26', '#05070a'); const low = G.on(2) * (1 - G.tx);
    const lay = [['Skin', C.skin, 70], ['Skull', C.bone, 60], ['CSF', C.csf, 30], ['Cortex', G.mix(C.grey, '#9a6a80', low), 130], ['White matter', C.white, 200]]; let y = 170;
    lay.forEach(([n, col, h]) => { ctx.fillStyle = col; ctx.fillRect(0, y, 1000, h); G.text(960, y + h / 2, n, {fs: 13, al: 'right', col: '#20262e'}); y += h; });
    ctx.fillStyle = '#f0f0ea'; ctx.fillRect(160, 130, 520, 40); const src = [220, 170], near = [380, 170], far = [620, 170];
    G.dot(src[0], src[1] - 18, 14, '#ff4a4a', 14); G.dot(near[0], near[1] - 18, 12, '#5a6a7a'); G.dot(far[0], far[1] - 18, 12, '#5a6a7a');
    G.label(src[0], src[1] - 18, 'Light source', src[0], 70); G.label(near[0], near[1] - 18, 'Near detector', near[0], 70); G.label(far[0], far[1] - 18, 'Far detector', far[0], 70);
    const banana = (x2, d) => u => [src[0] + (x2 - src[0]) * u, 170 + Math.sin(u * Math.PI) * d];
    if (G.on(1) > 0) { const a = G.on(1); [[near[0], 110], [far[0], 240]].forEach(([x2, d]) => { ctx.save(); ctx.globalAlpha = a * .35; ctx.strokeStyle = '#ff6a6a'; ctx.lineWidth = d / 5; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const [px, py] = banana(x2, d)(i / 30); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }); }
    G.flow(10, 1, u => banana(near[0], 110)(u), .35, (x, yy) => G.dot(x, yy, 3, '#ff7a7a', 8));
    G.flow(14, 4, u => banana(far[0], 240)(u), .3, (x, yy) => G.dot(x, yy, 3, '#ff7a7a', 8, 1 - low * .5 * (yy > 330 ? 1 : 0)));
    const v = Math.round(70 - low * 24); monitor(G, 720, 20, 250, 80, 'rSO2', v + '%', v < 50 ? '#ff8a7a' : '#7fe0a0'); },
  {on: 'Restore blood pressure and cardiac output', d: 'Fluids, vasopressors or more bypass flow restore delivery and rSO2 climbs back toward baseline.', at: 2});

// 13 Hemicraniectomy
add('dhc', 'Decompressive hemicraniectomy: letting the swollen brain out', [
  {t: 'Malignant swelling', d: 'A large right MCA infarct (or severe TBI) swells over 2 to 4 days. In the closed skull it pushes the brain across the midline and down: <b>subfalcine and uncal herniation</b>.'},
  {t: 'A large bone flap is removed', d: 'At least 12 x 15 cm of skull is removed, down to the floor of the middle fossa. The bone is stored frozen or in an abdominal pocket.'},
  {t: 'The dura is opened and patched', d: 'With the dura opened and widened by a patch, the swollen brain bulges outward instead of inward. The midline shift falls and ICP drops.'}],
  G => { G.bg('#16202a', '#05080c'); const fl = G.on(1), op = G.on(2); const H = coronal(G, {cx: 500, cy: 320, s: 1.05, swell: 1, flap: fl, shift: 46 * (1 - op * .8)});
    if (fl > .05 && fl < .95) { const p = H.at(Math.PI * 1.05, 70); G.label(p[0], p[1], 'Bone flap lifting off', 140, 60); }
    G.glow(H.cx - 120, H.cy - 20, 160, '#ff5050', .2 * (1 - op * .6)); G.label(H.cx - 130, H.cy + 20, 'Swollen right hemisphere', 150, 560);
    G.arrow(H.cx + 30, H.cy - 60, H.cx + 30 + 40 * (1 - op), H.cy - 60, '#ff6a5a', 4, 1 - op); if (op > .3) G.arrow(H.cx - 220, H.cy - 120, H.cx - 290, H.cy - 160, '#7fe0a0', 5, op);
    monitor(G, 760, 40, 220, 80, 'ICP', Math.round(34 - op * 20) + ' mmHg', op > .5 ? '#7fe0a0' : '#ff8a7a'); G.text(870, 150, 'Midline shift ' + Math.round(12 - op * 9) + ' mm', {fs: 15}); });

// 14 Cranioplasty
add('cpl', 'Cranioplasty: putting the skull back', [
  {t: 'Months after craniectomy', d: 'Once the swelling settles the scalp over the bone gap <b>sinks</b>. Atmospheric pressure pushes on the brain; some patients get new weakness or confusion (sinking skin flap syndrome).'},
  {t: 'The bone or an implant is fitted', d: 'The stored bone flap, or a custom titanium, PMMA or PEEK implant, is placed into the defect.'},
  {t: 'Plates and screws hold it', d: 'Small titanium plates fix it. The skull contour is restored and the brain is protected; symptoms of the sunken flap often improve.'}],
  G => { G.bg('#16202a', '#05080c'); const pl = G.on(1); const H = coronal(G, {cx: 500, cy: 320, s: 1.05, flap: 1 - pl, sink: 1 - pl});
    if (pl < .98) G.label(H.cx - H.Rx - 20, H.cy - 80, 'Sunken scalp over the gap', 170, 60, {a: 1 - pl});
    if (G.on(2) > 0) for (const a of [Math.PI * .73, Math.PI * 1.05, Math.PI * 1.38]) { const p = H.at(a, 24); G.dot(p[0], p[1], 7, '#aab4be', 4, G.on(2)); }
    if (G.on(2) > .5) G.label(H.at(Math.PI * 1.05, 24)[0], H.at(Math.PI * 1.05, 24)[1], 'Titanium mini-plates', 150, 520, {a: G.on(2)}); });

// 15 DBS
add('dbs', 'Deep brain stimulation: a lead in the subthalamic nucleus', [
  {t: 'Deep targets', d: 'Coronal cut through the deep nuclei: <b>thalamus</b>, <b>subthalamic nucleus (STN)</b> just below it, <b>globus pallidus</b>, and the internal capsule between them.'},
  {t: 'The lead goes in through a burr hole', d: 'Guided by MRI and a stereotactic frame (often with the patient awake for testing), a lead with 4 to 8 contacts is passed to the STN.'},
  {t: 'High-frequency pulses', d: 'A battery under the collarbone sends pulses (often about 130 per second) through chosen contacts. This overrides the abnormal rhythmic firing of the basal ganglia circuit.'}],
  G => { const {ctx} = G; G.bg('#16202a', '#05080c'); const on = G.tx * G.on(2);
    const H = coronal(G, {cx: 380, cy: 330, s: 1.1, rl: true}); const stn = [H.cx + 40 * H.s, H.cy + 90 * H.s];
    ctx.fillStyle = '#6a3fa0'; ctx.beginPath(); ctx.ellipse(stn[0], stn[1], 22, 11, -.3, 0, TAU); ctx.fill(); G.label(stn[0], stn[1], 'Subthalamic nucleus', 760, 300);
    G.label(H.cx + 33 * H.s, H.cy + 55 * H.s, 'Thalamus', 760, 250); G.label(H.cx + 77 * H.s, H.cy + 30 * H.s, 'Globus pallidus / putamen', 760, 200);
    const ent = H.at(-1.35, 30), top = H.at(-1.35, 90); if (G.on(1) > 0) { const p = partial([top, ent, stn], G.on(1)); line(G, p, 7, '#2a2d33'); if (G.on(1) > .95) for (let k = 0; k < 4; k++) { const q = along([stn, ent], k * .035); G.dot(q[0], q[1], 4.5, '#d8dde4'); } G.dot(ent[0], ent[1], 10, '#1a1210'); }
    if (G.on(2) > 0) { const k = (G.t * 4) % 1; G.glow(stn[0], stn[1], 30 + 30 * k, '#7fd6ff', .6 * on * (1 - k)); }
    monitor(G, 700, 420, 280, 140, 'Hand tremor', on > .5 ? 'stim ON' : 'stim OFF', on > .5 ? '#7fe0a0' : '#ffc56b', u => Math.sin((u * 6 + G.t) * TAU * 1.6) * .45 * (1 - on * .85) + .5); },
  {on: 'Switch the stimulator on', d: 'Stimulation of the STN steadies the circuit: tremor, rigidity and slowness improve within seconds to minutes, so less levodopa is needed. It does not fix balance or memory problems.', at: 2});

// 16 VNS
add('vns', 'Vagus nerve stimulator: pulses up the left vagus', [
  {t: 'The left vagus in the neck', d: 'In the carotid sheath the vagus nerve lies between and behind the <b>carotid artery</b> and the <b>internal jugular vein</b>. The left side is used because the right vagus carries more fibers to the heart\'s pacemaker.'},
  {t: 'Helical electrodes and a chest battery', d: 'Two soft helical coils wrap the nerve; a wire runs under the skin to a generator in the left upper chest.'},
  {t: 'Pulses travel up to the brainstem', d: 'Regular bursts (for example 30 s on, 5 min off) travel up sensory vagal fibers to the <b>nucleus tractus solitarius</b>, which spreads the effect to the thalamus and cortex and makes seizures less likely. A magnet swipe gives an extra burst at seizure onset.'}],
  G => { const {ctx} = G; G.bg('#1a1e26', '#05070a');
    vessel(G, [[380, 0], [370, 600]], 26, {wall: '#b5555f', lum: '#8a1a24'}); G.label(370, 120, 'Carotid artery', 230, 60);
    vessel(G, [[560, 0], [580, 600]], 32, {wall: '#4a3a6a', lum: '#4a2a6a'}); G.label(570, 120, 'Internal jugular', 720, 60);
    line(G, [[470, 0], [472, 600]], 12, '#f0dc90'); G.label(471, 300, 'Left vagus nerve', 760, 200);
    if (G.on(1) > 0) { for (const y0 of [260, 330]) { ctx.save(); ctx.globalAlpha = G.on(1); ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2; ctx.lineTo(472 + Math.cos(a) * 14, y0 + i * 1.1 + Math.sin(a) * 4); } ctx.stroke(); ctx.restore(); }
      line(G, [[486, 300], [620, 420], [800, 520]], 4, '#e8eef5', G.on(1)); ctx.save(); ctx.globalAlpha = G.on(1); ctx.fillStyle = '#9aa6b2'; ctx.beginPath(); ctx.ellipse(850, 540, 70, 46, 0, 0, TAU); ctx.fill(); ctx.restore(); G.label(850, 540, 'Generator (left chest)', 820, 450, {a: G.on(1)}); }
    if (G.on(2) > 0) { const burst = (G.t % 4) < 2.2 ? 1 : 0; G.flow(6, 2, u => [471, 300 - u * 300], .9, (x, y) => G.dot(x, y, 6, '#7fd6ff', 12, G.on(2) * burst)); G.label(471, 20, 'To nucleus tractus solitarius (medulla)', 230, 560, {a: G.on(2)}); } });

// 17 Clip
add('clip', 'Aneurysm clip: closing the neck from outside', [
  {t: 'A berry aneurysm at a branch point', d: 'Blood jets into a thin-walled sac at an arterial fork (here the MCA bifurcation). Each pulse stretches it; rupture causes subarachnoid hemorrhage.'},
  {t: 'The clip is opened across the neck', d: 'Through a craniotomy the surgeon dissects the neck under the microscope and slides the open clip blades around it, sparing the branches.'},
  {t: 'The blades close: the sac is excluded', d: 'The spring clip closes, flow into the sac stops and it collapses. Indocyanine green angiography checks that the branches stay open.'}],
  G => { const {ctx} = G; G.bg('#26161c', '#0a0406'); const cl = G.on(2);
    const parent = [[0, 400], [420, 380]], b1 = [[420, 380], [600, 200], [1000, 110]], b2 = [[420, 380], [600, 560], [1000, 610]];
    vessel(G, parent, 34); vessel(G, b1, 26); vessel(G, b2, 26);
    const sr = 72 * (1 - cl * .4), sx = 470 + sr, sy = 380; sac(G, sx, sy, sr, {lum: G.mix('#8a1a24', '#4a2226', cl)}); ctx.fillStyle = '#5a1018'; ctx.beginPath(); ctx.ellipse(458, 380, 30, 20 * (1 - cl * .8) + 2, 0, 0, TAU); ctx.fill();
    G.flow(18, 1, (u, i) => u < .45 ? along(parent, u / .45) : along(i % 2 ? b1 : b2, (u - .45) / .55), .2, (x, y, i) => G.rbc(x, y, 10, i));
    if (cl < .8) G.flow(6, 9, u => [sx + Math.cos(u * TAU) * sr * .55, sy + Math.sin(u * TAU) * sr * .55], .5, (x, y, i) => G.rbc(x, y, 8, i, '#c8242c', 1 - cl));
    G.label(sx, sy - sr * .6, 'Aneurysm sac (at the fork)', sx + 230, 330);
    if (G.on(1) > 0) { const gap = 30 * (1 - cl) + 2, cx = 478, cy = 380; ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2); ctx.globalAlpha = G.on(1); ctx.fillStyle = '#c6ccd4';
      ctx.fillRect(-120, -gap - 8, 140, 8); ctx.fillRect(-120, gap, 140, 8); ctx.fillStyle = '#9aa6b2'; ctx.beginPath(); ctx.arc(-130, 0, 22, 0, TAU); ctx.fill(); ctx.restore(); G.label(cx, cy + 40, 'Titanium clip across the neck', 260, 560, {a: G.on(1)}); } });

// 18 Coils
add('coil', 'Coiling: filling the sac from inside the artery', [
  {t: 'A microcatheter into the sac', d: 'From the groin or wrist, a guide catheter goes to the neck arteries and a <b>microcatheter</b> is steered over a wire into the aneurysm.'},
  {t: 'Platinum coils are packed in', d: 'Soft platinum coils are pushed out one at a time; each curls into loops that line and then fill the sac. Each is detached once it sits well.'},
  {t: 'The sac clots off', d: 'Blood trapped between the loops stagnates and clots. Flow into the sac stops while the parent artery stays open. Follow-up imaging checks for coil compaction.'}],
  G => { const {ctx} = G; G.bg('#26161c', '#0a0406'); const fill = G.on(1), clot = G.on(2);
    const parent = [[0, 440], [1000, 440]]; vessel(G, parent, 40); const sx = 520, sy = 290, sr = 95; sac(G, sx, sy, sr, {lum: G.mix('#5a1018', '#3a0a10', clot)}); ctx.fillStyle = '#5a1018'; ctx.fillRect(480, 360, 80, 50);
    G.flow(16, 2, (u, i) => [u * 1040 - 20, 440 + ((i * 19) % 50 - 25)], .2, (x, y, i) => G.rbc(x, y, 11, i));
    G.flow(8, 7, u => [sx + Math.cos(u * TAU) * 55, sy + Math.sin(u * TAU) * 50], .5, (x, y, i) => G.rbc(x, y, 9, i, '#c8242c', 1 - Math.min(1, fill * .6 + clot)));
    catheter(G, [[0, 430], [470, 430], [505, 400], [515, 330]], 5, '#f2f2ee'); G.label(300, 430, 'Microcatheter', 250, 540);
    const n = Math.floor(300 * fill); ctx.save(); ctx.strokeStyle = '#d8dce2'; ctx.lineWidth = 2.4; ctx.beginPath(); let px = 515, py = 330; ctx.moveTo(px, py);
    for (let i = 0; i < n; i++) { const a = i * .37 + Math.sin(i * .11) * 2, r = (sr - 14) * (.95 - (i / 300) * .75) * (.7 + .3 * hash(i)); px = sx + Math.cos(a) * r; py = sy + Math.sin(a) * r * .92; ctx.lineTo(px, py); } ctx.stroke(); ctx.restore();
    if (fill > .2) G.label(sx + 50, sy - 30, 'Platinum coils', sx + 220, 110, {a: fill});
    if (clot > .2) { ctx.save(); ctx.globalAlpha = clot * .55; ctx.fillStyle = '#6a1a20'; G.blobPath(sx, sy, sr - 8, sr * .92 - 8, 2, .04); ctx.fill(); ctx.restore(); G.label(sx - 60, sy + 20, 'Clotted sac', sx - 260, 120, {a: clot}); } });

// 19 Flow diverter
add('fd', 'Flow diverter: rebuilding the artery wall', [
  {t: 'A wide-neck aneurysm', d: 'The neck is too wide to hold coils. Blood swirls in and out of the sac with each beat.'},
  {t: 'A dense braided stent is opened', d: 'A <b>flow diverter</b> is unsheathed along the parent artery across the neck. Its fine mesh covers about 30% of the wall.'},
  {t: 'Flow into the sac slows', d: 'Blood is guided along the artery; the jet into the sac weakens and stagnates. Dual antiplatelet drugs stop clot forming on the metal.'},
  {t: 'Over months the sac clots and shrinks', d: 'The sac thromboses and shrinks, and a new lining (endothelium) grows over the mesh, sealing the neck. Complete occlusion takes months.'}],
  G => { const {ctx} = G; G.bg('#26161c', '#0a0406'); const dep = G.on(1), slow = G.on(2), mo = G.on(3);
    vessel(G, [[0, 400], [1000, 400]], 46); const sx = 500, sy = 260 - mo * 10, sr = 120 * (1 - mo * .5); sac(G, sx, sy, sr, {lum: G.mix('#5a1018', '#3a0a10', mo)}); ctx.fillStyle = '#5a1018'; ctx.fillRect(400, 300, 200, 60);
    G.flow(18, 2, (u, i) => [u * 1040 - 20, 400 + ((i * 19) % 60 - 30)], .2, (x, y, i) => G.rbc(x, y, 11, i));
    const inS = 1 - slow * .85 - mo * .15; G.flow(10, 9, u => [sx + Math.cos(u * TAU) * sr * .6, sy + Math.sin(u * TAU) * sr * .55], .45 * (1 - slow * .7), (x, y, i) => G.rbc(x, y, 9, i, '#c8242c', Math.max(0, inS)));
    if (dep > 0) { const L = 900 * dep; ctx.save(); ctx.strokeStyle = 'rgba(220,226,232,.85)'; ctx.lineWidth = 1.2; for (let k = -30; k < L / 6; k++) { const x = 50 + k * 6; if (x > 50 + L) break; ctx.beginPath(); ctx.moveTo(x, 352); ctx.lineTo(x + 46, 448); ctx.moveTo(x + 46, 352); ctx.lineTo(x, 448); ctx.stroke(); } ctx.restore(); G.label(250, 360, 'Flow diverter (braided mesh)', 250, 540, {a: dep}); }
    if (mo > .2) { line(G, [[400, 352], [600, 352]], 6, '#f0b0a8', mo); G.label(500, 352, 'New lining over the neck', 760, 120, {a: mo}); }
    G.text(860, 560, mo > .5 ? 'Months later' : slow > .5 ? 'Days later' : 'Now', {fs: 16, col: '#cfe3ee'}); });

// 20 Thrombectomy
add('mt', 'Thrombectomy: pulling the clot out of the MCA', [
  {t: 'A clot blocks the M1', d: 'An embolus lodges in the middle cerebral artery. Beyond it the brain is starved (the penumbra still salvageable).'},
  {t: 'The microcatheter crosses the clot', d: 'Through a large guide or aspiration catheter, a microwire and microcatheter are passed through and beyond the clot.'},
  {t: 'The stent retriever opens in the clot', d: 'Pulling back the microcatheter unsheathes a self-expanding mesh <b>stent retriever</b>, which pushes into the clot and grips it. Flow often returns at once.'},
  {t: 'Clot out, flow restored', d: 'The stent and clot are pulled back into the aspiration catheter under suction. Success is reperfusion of eTICI 2b to 3; the downstream brain pinks up.'}],
  G => { const {ctx} = G; G.bg('#26161c', '#0a0406'); const cross = G.on(1), open = G.on(2), out = G.on(3);
    const art = [[0, 330], [380, 320], [700, 300], [1000, 250]]; vessel(G, art, 34);
    const cx = 560 - out * 420; const cX = 560 - out * 380;
    ctx.save(); ctx.globalAlpha = 1 - Math.max(0, out - .8) * 5; ctx.fillStyle = '#2a0a0e'; G.blobPath(cX, 312, 66, 31, 5, .1); ctx.fill(); ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 1.3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(cX - 55 + hash(i) * 110, 290 + hash(i + 1) * 44); ctx.lineTo(cX - 55 + hash(i + 2) * 110, 290 + hash(i + 3) * 44); ctx.stroke(); } ctx.restore(); if (out < .9) G.label(cX, 300, 'Clot', cX, 200);
    const fl = out > .5 ? 1 : open * .5; G.flow(20, 3, (u, i) => along(art, u), .2, (x, y, i) => { if (fl < .2 && x > 500) return; if (out < .5 && x > cX - 70 && x < cX + 70 && open < .5) return; G.rbc(x, y + ((i * 13) % 30 - 15), 10, i); });
    ctx.save(); ctx.globalAlpha = .9 - fl * .6; ctx.fillStyle = '#20141a'; ctx.fillRect(700, 380, 300, 220); ctx.restore(); G.text(850, 490, fl > .6 ? 'Brain reperfused' : 'Starved brain (penumbra)', {fs: 15, col: fl > .6 ? '#7fe0a0' : '#ffb3a8'});
    line(G, [[0, 328], [260 - out * 200, 326]], 22, '#3a7bd5'); G.label(120, 328, 'Aspiration catheter', 140, 440);
    if (cross > 0 && out < .95) line(G, [[260, 326], [260 + 440 * cross, 316 - 10 * cross]], 4, '#f2f2ee');
    if (open > 0) { ctx.save(); ctx.strokeStyle = '#d6dde6'; ctx.lineWidth = 1.6; const x0 = cx - 80, h = 12 + 16 * open; for (let k = 0; k < 16; k++) { const x = x0 + k * 10; ctx.beginPath(); ctx.moveTo(x, 312 - h); ctx.lineTo(x + 10, 312 + h); ctx.moveTo(x + 10, 312 - h); ctx.lineTo(x, 312 + h); ctx.stroke(); } ctx.restore(); G.label(cx, 312 + 28, 'Stent retriever', cx + 60, 470, {a: open * (1 - out)}); }
    if (out > 0 && out < 1) G.flow(8, 5, u => [260 - u * 260, 328 + Math.sin(u * 20) * 4], .6, (x, y) => G.dot(x, y, 3, '#ff9b8a', 4, out)); });

})();
