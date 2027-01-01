// caseimg2.js: more computed pictures for the case builder, added to window.CASEIMG (see caseimg.js):
//   cxr(c, o)        front chest X-ray: pneumothorax by percent, effusion by volume, consolidation by zone, edema, tubes and lines
//   ecg(ctx, W, H, o) 12-lead ECG with a rhythm strip, made from the rhythm, the rate and the ST / T / QRS changes of the build
//   echo(c, o)       ultrasound of the heart, four chambers from the apex: size, pumping (end-systole dashed), fluid, clot
// Drawings worked out from the numbers of the build, not real studies.
(() => {
  const I = window.CASEIMG; if (!I || I.cxr) return;
  const {el, ln, sm, poly, blob, rng, gy, TAU} = I;
  const sx = s => s === 'R' ? -1 : 1;                       // the patient's right is on the left of the picture

  // ---------- chest X-ray ----------
  // o: {seed, ptx: {s, pct, tension}, eff: {s, ml} | [..], cons: [{s, z: 'u' | 'm' | 'l', a}], edema 0..1, ards 0..1, hyper, cardio 0..1, wide,
  //     white: s (whole lung white, shift toward = collapse, away = fluid: set shift), shift (+ toward patient's left, in px),
  //     ett: 'ok' | 'deep' | 'high', cvc, ng, tube: s (chest drain), wires, pacer, ribs: s (broken ribs), emph (air under the skin), mass: {s, z, r}, bowel: s}
  function cxr(c, o) {
    const F = window.RealScan && window.RealScan.cxr && window.RealScan.cxr(c, o); if (F) return F;   // a real film with the findings added
    const A = {}, r = rng((o.seed || 'x') + 'cxr');
    const ten = o.ptx && o.ptx.tension ? 1 : 0, shift = (o.shift || 0) + (ten ? -sx(o.ptx.s) * 26 : 0), hyp = o.hyper ? 1 : 0;
    const cx = 320 + shift * 0.5, hx = 320 + shift;
    // body
    poly(c, [[70, 360], [84, 120], [150, 66], [262, 40], [286, 0], [354, 0], [378, 40], [490, 66], [556, 120], [570, 360]], 62);
    const soft = (b, col) => { c.shadowColor = col; c.shadowBlur = b; }, hard = () => { c.shadowBlur = 0; };
    const dome = s => 276 + (s === 'L' ? 12 : 0) + hyp * 24 + (ten && o.ptx.s === s ? 22 : 0) - (o.white === s && (o.shift || 0) * sx(s) > 0 ? 26 : 0);
    const lung = (s, inset = 0) => { const d = sx(s), dm = dome(s), w = 132 - inset, m = s === 'L' ? 26 + (o.cardio || 0) * 8 : 22;
      return [[cx + d * (m + 6), 60], [cx + d * (m + 40), 40 + inset * 0.3], [cx + d * (m + w * 0.74), 78 + inset * 0.2], [cx + d * (m + w), 160], [cx + d * (m + w + 4), dm - 4], [cx + d * (m + w + 2), dm + 14], [cx + d * (m + w * 0.55), dm - 6 + hyp * 6], [cx + d * (m + 8), dm + 8], [cx + d * m, 170], [cx + d * (m + 6), 60]]; };
    const lp = s => { const p = lung(s); c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); };
    for (const s of ['R', 'L']) {
      const d = sx(s), dm = dome(s), mid = cx + d * 96;
      c.save(); lp(s); c.clip();
      c.fillStyle = gy(hyp ? 10 : 20); c.fillRect(0, 0, 640, 360);
      // vessels fanning from the hilum
      c.globalAlpha = 0.5; for (let i = 0; i < 46; i++) { const a = (r() - 0.5) * 2.5, L = 40 + r() * 90, x0 = cx + d * 40, y0 = 150 + (r() - 0.5) * 36; let x = x0, y = y0; const pts = [[x, y]]; for (let k = 1; k <= 4; k++) { x += d * Math.cos(a) * L / 4; y += Math.sin(a) * L / 4 + (r() - 0.5) * 6; pts.push([x, y]); } ln(c, pts, 78 - hyp * 22, 2.6 - r() * 1.6); }
      c.globalAlpha = 1; el(c, cx + d * 44, 152, 20, 34, 'rgba(120,120,120,.55)');
      // whole-lung states
      if (o.white === s) { c.fillStyle = gy(132); c.fillRect(0, 0, 640, 360); A.white = [mid, 170]; }
      if (o.edema) { const g = c.createRadialGradient(cx + d * 44, 170, 8, cx + d * 60, 175, 120); g.addColorStop(0, `rgba(170,170,170,${0.75 * o.edema})`); g.addColorStop(0.6, `rgba(150,150,150,${0.4 * o.edema})`); g.addColorStop(1, 'rgba(150,150,150,0)'); c.fillStyle = g; c.fillRect(0, 0, 640, 360);
        if (o.edema > 0.3) for (let i = 0; i < 6; i++) ln(c, [[cx + d * 150, dm - 26 - i * 9], [cx + d * 132, dm - 26 - i * 9]], 150, 1.3); A.edema = [cx + d * 70, 178]; A.kerley = [cx + d * 141, dm - 48]; }
      if (o.ards) { for (let i = 0; i < 16; i++) { soft(22, 'rgba(160,160,160,.9)'); blob(c, mid + (r() - 0.5) * 130, 64 + r() * 210, 20 + r() * 26, 16 + r() * 20, `rgba(150,150,150,${0.26 * o.ards + 0.08})`, 'ar' + s + i, 0.3); hard(); } A.ards = [mid, 190]; }
      for (const q of (o.cons || [])) if (q.s === s) { const y = q.z === 'u' ? 92 : q.z === 'm' ? 168 : dm - 46, w = q.z === 'u' ? 44 : 56; soft(26, 'rgba(158,158,158,1)'); blob(c, mid + d * (q.z === 'u' ? -18 : 6), y, w - 8, 32 * (q.a || 1), 'rgba(158,158,158,.8)', 'cons' + s + q.z, 0.22); hard();
        c.globalAlpha = 0.7; for (let i = 0; i < 4; i++) ln(c, [[mid - d * 26 + i * 4, y - 14 + i * 9], [mid + d * 4, y - 6 + i * 8], [mid + d * 30, y - 12 + i * 9]], 28, 2); c.globalAlpha = 1; (A.cons = A.cons || []).push([mid + d * 6, y]);
        if (q.cav) { el(c, mid, y - 4, 15, 13, 18, 0, 170, 2); ln(c, [[mid - 13, y + 2], [mid + 13, y + 2]], 190, 2); c.fillStyle = gy(140); c.beginPath(); c.ellipse(mid, y - 4, 14, 12, 0, 0.15, Math.PI - 0.15); c.fill(); A.cav = [mid, y - 4]; } }
      if (o.mass && o.mass.s === s) { const y = o.mass.z === 'u' ? 96 : o.mass.z === 'm' ? 160 : dm - 50, mx = mid - d * (o.mass.hilar ? 44 : 0); soft(7, 'rgba(165,165,165,1)'); blob(c, mx, y, o.mass.r || 22, (o.mass.r || 22) * 0.92, 'rgba(165,165,165,.92)', 'mass', 0.16); hard(); A.mass = [mx, y]; }
      if (o.bowel === s) { for (let i = 0; i < 5; i++) { el(c, mid + (r() - 0.5) * 70, dm - 30 - i * 26, 30, 17, 8, r(), 150, 2); } A.bowel = [mid, dm - 70]; }
      const efs = [].concat(o.eff || []).filter(e => e.s === s);
      for (const e of efs) { const f = Math.min(1, e.ml / 2400), top = dm + 6 - 8 - f * (dm - 70); c.beginPath(); c.moveTo(cx + d * 10, top + 26 + f * 10); c.quadraticCurveTo(mid + d * 20, top + 52, cx + d * 172, top - 30 - f * 34); c.lineTo(cx + d * 190, 360); c.lineTo(cx, 360); c.closePath(); soft(8, 'rgba(126,126,126,1)'); c.fillStyle = gy(126); c.fill(); hard(); A['eff' + s] = [mid + d * 30, Math.min(dm - 6, top + 34)]; A['men' + s] = [cx + d * 150, top - 10]; }
      if (o.ptx && o.ptx.s === s) { const f = Math.min(0.92, o.ptx.pct / 100), ins = 12 + f * 96, p = lung(s, ins).map(q => [q[0] - d * ins * 0.35 * (ten ? 1.5 : 1), q[1] + ins * 0.22]);
        c.save(); c.beginPath(); c.rect(0, 0, 640, 360); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); c.fillStyle = gy(3); c.fill('evenodd'); c.restore();
        sm(c, p.slice(1, 7), 175, 1.6); if (f > 0.35) { c.save(); c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); c.fillStyle = `rgba(120,120,120,${(f - 0.3) * 0.7})`; c.fill(); c.restore(); }
        if (f > 0.55) { soft(10, 'rgba(96,96,96,1)'); blob(c, cx + d * (40 + (1 - f) * 60), 170, 14 + (1 - f) * 90, 30 + (1 - f) * 120, 'rgba(96,96,96,.95)', 'stump', 0.12); hard(); }
        A.ptx = [cx + d * (150 - ins * 0.2), 120]; A.edge = [p[3][0], p[3][1]]; A.lungS = [cx + d * 70 - d * ins * 0.3, 190]; }
      c.restore();
      // ribs (behind and in front), clavicle
      c.save(); c.globalAlpha = 0.2; for (let i = 0; i < 10; i++) { const y = 34 + i * 26 + hyp * i * 1.5; if (o.ribs === s && i > 3 && i < 8) { sm(c, [[cx + d * 24, y], [cx + d * 90, y + 2], [cx + d * 128, y + 12]], 215, 6); sm(c, [[cx + d * 136, y + 22], [cx + d * 160, y + 34], [cx + d * 166, y + 46]], 215, 6); (A.ribs = A.ribs || []).push([cx + d * 132, y + 17]); } else sm(c, [[cx + d * 24, y], [cx + d * 90, y + 2], [cx + d * 148, y + 20], [cx + d * 166, y + 46]], 215, 6); }
      c.globalAlpha = 0.11; for (let i = 0; i < 7; i++) { const y = 96 + i * 30; sm(c, [[cx + d * 168, y - 10], [cx + d * 120, y + 26], [cx + d * 60, y + 40]], 215, 7); } c.restore();
      c.save(); c.globalAlpha = 0.5; sm(c, [[cx + d * 14, 66], [cx + d * 90, 56], [cx + d * 196, 44]], 190, 9); c.restore();
      A['lung' + s] = [mid, 150]; A['cp' + s] = [cx + d * 160, dm + 6]; A['dome' + s] = [mid, dm - 2]; A['apex' + s] = [cx + d * 66, 56];
    }
    // belly under the diaphragm, stomach bubble
    c.save(); c.globalCompositeOperation = 'destination-over'; c.restore();
    for (const s of ['R', 'L']) { const d = sx(s), dm = dome(s); c.beginPath(); c.moveTo(cx + d * 6, dm + 12); c.quadraticCurveTo(cx + d * 90, dm - 22 + hyp * 12, cx + d * 176, dm + 22); c.lineTo(cx + d * 190, 360); c.lineTo(cx, 360); c.closePath(); c.fillStyle = gy(126); c.fill(); }
    if (o.bowel !== 'L') el(c, cx + 84, dome('L') + 30, 26, 12, 40, -0.15);
    if (o.free) { c.beginPath(); c.moveTo(cx - 150, dome('R') + 10); c.quadraticCurveTo(cx - 90, dome('R') - 20, cx - 20, dome('R') + 8); c.quadraticCurveTo(cx - 90, dome('R') - 8, cx - 150, dome('R') + 10); c.fillStyle = gy(8); c.fill(); A.free = [cx - 90, dome('R') - 8]; }
    // spine, mediastinum, heart
    c.save(); c.globalAlpha = 0.55; c.fillStyle = gy(150); c.fillRect(302, 0, 36, 360); c.globalAlpha = 0.35; for (let y = 8; y < 360; y += 25) ln(c, [[304, y], [336, y]], 40, 2); c.restore();
    const mw = o.wide ? 62 : 30; sm(c, [[hx - mw * 0.8, 40], [hx - mw, 110], [hx - 34, 190], [hx - 44 - (o.cardio || 0) * 22, 262], [hx - 20, 300], [hx + 60, 300], [hx + mw * 0.9 + 6, 130], [hx + mw * 0.8, 40]], 'rgba(0,0,0,0)', 0, 'rgba(142,142,142,.9)');
    el(c, hx + 28 + (o.wide ? 26 : 0), 112, 19 + (o.wide ? 10 : 0), 21, 'rgba(148,148,148,.95)'); A.knob = [hx + 34 + (o.wide ? 26 : 0), 112];
    const hw = (hyp ? 46 : 62) * (1 + (o.cardio || 0) * 0.55), hh = (o.globe ? 78 : 64) * (1 + (o.cardio || 0) * 0.12);
    blob(c, hx + 26 + (o.cardio || 0) * 10, 236 + hyp * 14, hw, hh, 'rgba(146,146,146,.97)', 'heart', o.globe ? 0.03 : 0.08, -0.35); A.heart = [hx + 30, 240 + hyp * 14]; A.heartL = [hx + 26 + (o.cardio || 0) * 10 + hw * 0.92, 250];
    c.save(); c.globalAlpha = 0.8; ln(c, [[hx - 4, 0], [hx - 4 + (ten ? 0 : 0), 96], [hx - 2, 124]], 30, 13); ln(c, [[hx - 2, 124], [hx - 26, 146]], 30, 9); ln(c, [[hx - 2, 124], [hx + 26, 150]], 30, 9); c.restore(); A.trachea = [hx - 4, 70]; A.carina = [hx - 2, 124];
    // lines and tubes
    const tube = (pts, w = 3) => { ln(c, pts, 'rgba(0,0,0,.5)', w + 2); ln(c, pts, 232, w); };
    if (o.wires) { for (let i = 0; i < 6; i++) { const y = 84 + i * 30; c.strokeStyle = gy(245); c.lineWidth = 2; c.beginPath(); c.ellipse(320 + shift * 0.3, y, 7, 5, 0.4, 0, TAU); c.stroke(); ln(c, [[324, y - 5], [330, y - 11]], 245, 2); } A.wires = [320, 144]; }
    if (o.valve) { c.strokeStyle = gy(250); c.lineWidth = 3; c.beginPath(); c.ellipse(hx + 14, 214, 15, 8, -0.7, 0, TAU); c.stroke(); A.valve = [hx + 14, 214]; }
    if (o.ett) { const tip = o.ett === 'high' ? 44 : o.ett === 'deep' ? 150 : 96; tube(o.ett === 'deep' ? [[hx - 4, 0], [hx - 4, 118], [hx - 24, 148]] : [[hx - 4, 0], [hx - 4, tip]], 4); A.ett = o.ett === 'deep' ? [hx - 24, 148] : [hx - 4, tip]; }
    if (o.ng) tube([[hx + 4, 0], [hx + 6, 150], [hx + 16, 270], [hx + 60, dome('L') + 34]], 2);
    if (o.cvc) { tube([[hx - 60, 0], [hx - 44, 60], [hx - 34, o.cvc === 'low' ? 214 : 150]], 2.4); A.cvc = [hx - 34, o.cvc === 'low' ? 214 : 150]; }
    if (o.pac) { tube([[hx - 66, 0], [hx - 46, 70], [hx - 30, 190], [hx + 6, 236], [hx + 20, 190], [hx + 40, 150], [hx + 86, 140]], 2); A.pac = [hx + 86, 140]; }
    if (o.pacer) { c.fillStyle = gy(238); c.beginPath(); c.roundRect(430, 62, 50, 40, 12); c.fill(); tube([[432, 84], [372, 60], [300, 96], [292, 200], [330, 268], [372, 276]], 2); A.pacer = [455, 82]; A.lead = [372, 276]; }
    if (o.iabp) { tube([[hx + 22, 360], [hx + 24, 150]], 2); el(c, hx + 24, 146, 4, 6, 250); A.iabp = [hx + 24, 146]; }
    if (o.tube) for (const s of [].concat(o.tube)) { const d = sx(s); tube([[cx + d * 214, 250], [cx + d * 160, 226], [cx + d * 120, 150], [cx + d * 92, 76]], 5); c.save(); c.setLineDash([3, 9]); ln(c, [[cx + d * 150, 205], [cx + d * 92, 76]], 20, 2); c.restore(); A['tube' + s] = [cx + d * 108, 112]; }
    if (o.medtube) { tube([[hx - 8, 360], [hx - 10, 190]], 5); tube([[hx + 14, 360], [hx + 12, 210]], 5); A.medtube = [hx - 10, 200]; }
    if (o.emph) { const d = sx(o.emph); c.save(); c.globalAlpha = 0.75; for (let i = 0; i < 26; i++) { const y = 60 + r() * 220, x = cx + d * (176 + r() * 40); ln(c, [[x, y], [x + d * (6 + r() * 10), y + 14 + r() * 18]], 12, 2 + r() * 2); } c.restore(); A.emph = [cx + d * 196, 160]; }
    return A;
  }

  // ---------- 12-lead ECG ----------
  // o: {rate, rhythm: 'sinus' | 'af' | 'flutter' | 'svt' | 'vt' | 'tdp' | 'pmvt' | 'sine' | 'vf' | 'chb' | 'mob2' | 'junc' | 'paced' | 'asys', st: {lead: mV} (+ up), tinv: [leads], q: [leads],
  //     spk: pacing spikes a minute that the heart does not follow, under: the same, but a spike captures when the muscle has recovered, gap: one long pause (s), naR: sodium channel block, rvh, rad: right axis,
  //     peaked 0..1, wide 1..2.6, pr (s), prdep, lowv 0..1, alt, lvh, bbb: 'l' | 'r', qt (s at 60/min), u, osborn, delta, s1q3t3, pvc}
  const LEADS = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
  const BASE = {I: [.1, 0, .6, -.1, .2], II: [.15, -.03, 1, -.15, .3], III: [.06, 0, .4, -.15, .1], aVR: [-.1, 0, -.8, 0, -.25], aVL: [.05, -.02, .3, -.1, .1], aVF: [.1, 0, .7, -.15, .2],
    V1: [.06, 0, .2, -1, -.08], V2: [.07, 0, .4, -1.4, .4], V3: [.08, 0, .8, -1, .45], V4: [.09, -.04, 1.4, -.5, .45], V5: [.09, -.06, 1.3, -.25, .35], V6: [.09, -.06, 1, -.15, .25]};
  // right axis and a thick right ventricle; a ventricular tachycardia from the left ventricle (upright from V1 to V6, pointing away from II, III and aVF); an extra beat from the right ventricle
  const RAX = {I: [.08, 0, .25, -.65, .15], II: [.15, 0, .8, -.3, .25], III: [.1, 0, 1.05, -.1, .1], aVR: [-.1, 0, .2, -.35, -.2], aVL: [.03, 0, .1, -.8, .05], aVF: [.12, 0, .9, -.15, .18]};
  const RVH = {V1: [.06, 0, .95, -.2, -.25], V2: [.07, 0, .8, -.5, -.3], V3: [.08, 0, .8, -.7, -.2], V4: [.09, 0, .9, -.8, .15], V5: [.09, 0, .8, -.75, .2], V6: [.09, 0, .55, -.7, .2]};
  const VTA = {I: -.45, II: -1, III: -.55, aVR: .72, aVL: .05, aVF: -.78, V1: .9, V2: 1.1, V3: 1.15, V4: 1.1, V5: .9, V6: .7}, PVA = {I: .35, II: 1.05, III: .7, aVR: -.7, aVL: -.2, aVF: .88, V1: -.9, V2: -1, V3: .3, V4: .9, V5: 1.05, V6: .95};
  const PHS = {I: 0, II: .9, III: 1.5, aVR: 3.5, aVL: -.6, aVF: 1.2, V1: 2.6, V2: 2.2, V3: 1.8, V4: 1.2, V5: .8, V6: .4};
  const gs = (t, m, s, a) => a * Math.exp(-((t - m) * (t - m)) / (2 * s * s));
  function ecgWave(o) {
    const rate = o.rate || 75, rr = 60 / rate, r = rng((o.seed || 'e') + 'ecg'), T = 11, beats = [], ps = [], sp = [], pb = new Set();
    const rh = o.rhythm || 'sinus';
    if (rh === 'af') { let t = 0.2; while (t < T) { beats.push(t); t += rr * (0.62 + r() * 0.76); } }
    else if (o.under) { const p1 = 60 / o.under; let n = 0.3, s = 0.72, last = -9, pc = 0;   // own beats and the blind pacemaker in the order in which they come
      while (n < T || s < T) { if (n <= s) { if (n - last > (pc ? 0.6 : 0.3)) { beats.push(n); last = n; pc = 0; ps.push(n - 0.16); } n += rr; } else { sp.push(s); if (s - last > 0.4) { beats.push(s + 0.03); pb.add(s + 0.03); last = s; pc = 1; } s += p1; } } }
    else if (rh === 'chb') { let t = 0.3, i = 0; while (t < T) { beats.push(t); t += o.gap && i++ === 2 ? o.gap : rr; } if (o.spk) for (let i = 0; i < beats.length; i++) for (let s = beats[i] + 60 / o.spk; s < (beats[i + 1] || T) - 0.12; s += 60 / o.spk) sp.push(s); for (let p = 0.12; p < T; p += 60 / (o.prate || 88)) ps.push(p); }
    else if (rh === 'mob2') { let t = 0.3, i = 0; while (t < T) { ps.push(t - (o.pr || 0.18)); if (i % 3 !== 2) beats.push(t); t += 60 / (o.prate || 78); i++; } }
    else if (rh !== 'vf' && rh !== 'asys') { let t = 0.3, i = 0; while (t < T) { beats.push(t); if (o.pvc && i % o.pvc === o.pvc - 1) { beats.push(-(t + rr * 0.62)); t += rr; } t += rr; i++; } }   // after an early beat the next normal one is skipped: the pause
    const wide = o.wide || (o.bbb ? 1.7 : rh === 'vt' ? 2.5 : rh === 'chb' ? (o.narrow ? 1 : 1.9) : rh === 'paced' ? 2 : 1), qt = (o.qt || 0.4) * Math.sqrt(Math.min(1.3, rr)) * (1 + (wide - 1) * 0.12), pr = o.pr || 0.16;
    const noP = o.under || ['af', 'flutter', 'svt', 'vt', 'junc', 'chb', 'mob2', 'paced', 'sine'].includes(rh) || o.peaked > 0.85;
    return (lead, t) => {
      const B = ((o.rad || o.rvh) && RAX[lead] || o.rvh && RVH[lead] || BASE[lead]).slice(), up = B[2] + B[3] >= 0, lat = ['I', 'aVL', 'V5', 'V6'].includes(lead), rv = lead === 'V1' || lead === 'V2';
      let v = 0, k = (o.lowv ? 1 - o.lowv * 0.6 : 1) * (o.lvh && /V/.test(lead) ? 1.75 : 1);
      if (rh === 'vf') return 0.35 * Math.sin(t * 31 + Math.sin(t * 5.1) * 2.4 + LEADS.indexOf(lead)) * (0.6 + 0.4 * Math.sin(t * 2.3)) + 0.12 * Math.sin(t * 57);
      if (rh === 'asys') return 0.02 * Math.sin(t * 3);
      if (rh === 'sine') { const x = t / rr * TAU, a = VTA[lead]; return a * 0.95 * (Math.sin(x) - 0.18 * Math.sin(2 * x)); }
      if (rh === 'tdp') { const x = t / rr * TAU; return (0.2 + 0.85 * Math.abs(Math.sin(t * 1.45 + PHS[lead]))) * Math.sign(Math.sin(t * 1.45 + PHS[lead])) * Math.sin(x); }   // the points turn from up to down and back
      if (rh === 'pmvt') { const n = Math.floor(t / rr), x = (t / rr - n) * TAU, q = Math.sin(n * 78.233 + PHS[lead] * 7) * 437.585, h = (q - Math.floor(q)) * 2 - 1, k = Math.sin(n * 31.7 + PHS[lead]); return (0.35 + 0.7 * Math.abs(h)) * (h > -0.45 ? 1 : -1) * (Math.sin(x) + 0.3 * k * Math.sin(2 * x)); }   // every beat has another shape
      for (const s of sp) if (Math.abs(t - s) < 0.005) v += 0.75;
      if (rh === 'af') v += 0.035 * Math.sin(t * 41 + Math.sin(t * 13) * 2) * (rv ? 1.6 : 1);
      if (rh === 'flutter') { const f = (t * 5) % 1; v += (lead === 'II' || lead === 'III' || lead === 'aVF' ? -0.26 : rv ? 0.14 : 0.04) * (f < 0.7 ? f / 0.7 : (1 - f) / 0.3) ; }
      for (const p of ps) v += gs(t, p, 0.026, B[0]);
      for (let bi = 0; bi < beats.length; bi++) { let b = beats[bi], pv = b < 0; if (pv) b = -b; const d = t - b; if (d < -0.4 || d > 0.8) continue;
        const w = pv ? 2.4 : pb.has(b) ? 2 : wide, a = k * (o.alt && bi % 2 ? 0.6 : 1);
        if (!noP && !pv) v += gs(d, -pr, 0.026, B[0] * (1 - (o.peaked || 0) * 0.8)) + (o.prdep && lead !== 'aVR' ? -o.prdep * (d > -pr + 0.03 && d < -0.03 ? 1 : 0) : 0);
        if (rh === 'paced') v += Math.abs(d + 0.03) < 0.004 ? 0.9 : 0;
        let q = B[1], R = B[2], S = B[3], Tw = B[4];
        if (o.q && o.q.includes(lead)) { q = -0.35; R *= 0.45; }
        if (o.s1q3t3) { if (lead === 'I') S = -0.45; if (lead === 'III') { q = -0.3; Tw = -0.2; } if (rv || lead === 'V3') Tw = -0.3; }
        if (pv || rh === 'vt') { const sg = (pv ? PVA : VTA)[lead]; v += a * (gs(d, 0.02, 0.05, 1.1 * sg) + gs(d, 0.2, 0.08, -0.55 * sg)); continue; }
        if (o.bbb === 'l' || rh === 'paced' || pb.has(b) || (rh === 'chb' && !o.narrow)) { if (rv || lead === 'V3') { R = 0.08; S = -1.5; Tw = 0.45; } else if (lat) { q = 0; R = 0.95; S = 0; Tw = -0.3; } }
        if (o.bbb === 'r') { if (rv) { R = 0.3; S = -0.3; Tw = -0.2; } else if (lat) S = -0.4; }
        if (o.naR) { if (lead === 'aVR') v += a * gs(d, 0.085, 0.02, 0.42); else if (lead === 'I' || lead === 'aVL') v += a * gs(d, 0.085, 0.022, -0.4); }
        if (o.delta) v += a * gs(d, -0.035, 0.02, R * 0.3);
        v += a * (gs(d, -0.026 * w, 0.009, q) + gs(d, 0, 0.011 * w, R) + gs(d, 0.03 * w, 0.012 * w, S));
        if (o.bbb === 'r' && rv) v += a * gs(d, 0.05, 0.016, 0.75);
        if (o.bbb === 'r' && lat) v += a * gs(d, 0.06, 0.024, -0.12);
        if ((o.bbb === 'l' || rh === 'paced') && lat) v += a * gs(d, 0.035, 0.016, 0.3);
        if (o.osborn) v += a * gs(d, 0.045 * w, 0.014, 0.28 * o.osborn * (lead === 'aVR' || lead === 'V1' ? -1 : 1));
        let st = (o.st && o.st[lead]) || 0; if (o.strain && lat) { st -= 0.1; Tw = -0.25; } if (o.lvh && lat) { st -= 0.08; Tw = -0.2; }
        if (o.tinv && o.tinv.includes(lead)) Tw = -Math.abs(Tw) - 0.12; else if (o.tinv && lead === 'aVR' && o.tinv.includes('II')) Tw = 0.3;   // aVR is the mirror of I and II
        if (o.peaked) Tw = Tw * (1 + o.peaked * 2.2) + (up ? 0.25 : 0.1) * o.peaked;
        if (o.flat) Tw *= 1 - o.flat;
        const ts = 0.05 * w + 0.02, te = qt - 0.11;
        v += st * (1 / (1 + Math.exp(-(d - ts) / 0.008)) - 1 / (1 + Math.exp(-(d - te) / 0.03))) + gs(d, qt - 0.07, o.peaked ? 0.03 : 0.045, Tw + st * 0.6);
        if (o.u) v += gs(d, qt + 0.1, 0.035, 0.12 * o.u * (up ? 1 : 0.4));
      }
      return v;
    };
  }
  function ecg(ctx, W, Hh, o) {
    const k = W / 640, c = ctx; c.save(); c.scale(k, k); const H2 = Hh / k;
    c.fillStyle = '#0b0f13'; c.fillRect(0, 0, 640, H2);
    const mm = 2.56; c.lineWidth = 1;
    for (let x = 0; x < 640; x += mm) { c.strokeStyle = Math.round(x / mm) % 5 ? 'rgba(160,60,70,.16)' : 'rgba(190,70,80,.38)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H2); c.stroke(); }
    for (let y = 0; y < H2; y += mm) { c.strokeStyle = Math.round(y / mm) % 5 ? 'rgba(160,60,70,.16)' : 'rgba(190,70,80,.38)'; c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); }
    const f = ecgWave(o), rh = (H2 - 70) / 3, pxs = 64, big = I.big();
    const trace = (lead, x0, y0, w, t0) => { c.beginPath(); for (let x = 0; x <= w; x += 0.5) { const v = f(lead, t0 + x / pxs), y = y0 - Math.max(-1.45, Math.min(1.45, v)) * 25.6; x ? c.lineTo(x0 + x, y) : c.moveTo(x0 + x, y); } c.strokeStyle = '#eef4f7'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); };
    LEADS.forEach((L, i) => { const col = Math.floor(i / 3), row = i % 3, x0 = col * 160, y0 = row * rh + rh * 0.58; trace(L, x0, y0, 158, 0.15 + col * 2.5);
      c.font = `700 ${13 * big}px system-ui,sans-serif`; c.fillStyle = '#ffe08a'; c.fillText(L, x0 + 4, row * rh + 15 * big); });
    for (let i = 1; i < 4; i++) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(i * 160, 0); c.lineTo(i * 160, H2 - 70); c.stroke(); }
    trace('II', 0, H2 - 32, 640, 0.15); c.font = `700 ${13 * big}px system-ui,sans-serif`; c.fillStyle = '#ffe08a'; c.fillText('II (10 seconds)', 4, H2 - 70 + 15 * big);
    c.restore();
  }
  // where a lead sits in the 12-lead picture (fractions), for numbered marks
  const leadAt = (L, ratio = 0.72) => { const i = LEADS.indexOf(L), H2 = 640 * ratio, rh = (H2 - 70) / 3; return [(Math.floor(i / 3) * 160 + 96) / 640, ((i % 3) * rh + rh * 0.3) / H2]; };

  // ---------- echo: four chambers from the apex ----------
  // o: {seed, ef (%), lvd (1 = normal size), rvd (1 = normal), eff (cm of fluid), lvh, thr (clot in the apex), veg: 'mv' | 'tv', la (1 = normal), col (right heart collapse), wm: 'apex' | 'sept' | 'lat' (wall that does not move), d (D-shaped septum)}
  function echo(c, o) {
    const A = {}, r = rng((o.seed || 'e') + 'echo'), ax = 320, ay = 34;
    c.save(); c.beginPath(); c.moveTo(ax, ay - 14); c.arc(ax, ay - 14, 318, Math.PI * 0.22, Math.PI * 0.78); c.closePath(); c.clip();
    c.fillStyle = gy(26); c.fillRect(0, 0, 640, 360); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.09})`; c.fillRect(60 + r() * 520, 20 + r() * 330, 5 + r() * 9, 1.6); }
    const eff = o.eff || 0, lvd = o.lvd || 1, rvd = o.rvd || 1, la = o.la || 1, wall = o.lvh ? 24 : 15;
    const hx = 320, top = 62 + eff * 10;
    if (eff) { blob(c, hx, 200, 116 + eff * 16, 138 + eff * 10, gy(2), 'peri', 0.04); c.save(); c.strokeStyle = gy(190); c.lineWidth = 3; c.beginPath(); c.ellipse(hx, 200, 118 + eff * 16, 140 + eff * 10, 0, 0, TAU); c.stroke(); c.restore(); A.eff = [hx + 104 + eff * 12, 130]; }
    // heart muscle mass, then the four cavities
    sm(c, [[hx, top], [hx + 88 * lvd, top + 70], [hx + 106 * lvd, 196], [hx + 118 * la, 270], [hx + 60, 322], [hx - 60, 322], [hx - 112 * Math.max(1, rvd * 0.9), 270], [hx - 96 * rvd, 196], [hx - 74 * rvd, top + 76], [hx, top]], 0, 0, gy(104));
    const sept = hx - 14 + (o.d ? 22 : 0) - (rvd > 1.2 ? 0 : 0);
    const LV = [[sept + wall * 0.5 + 6, top + wall + 8], [hx + 60 * lvd, top + 62], [hx + 86 * lvd, 150], [hx + 78 * lvd, 212], [sept + 12 + (o.d ? 16 : 0), 212], [sept + 10 + (o.d ? 26 : 0), 140], [sept + wall * 0.5 + 6, top + wall + 8]];
    const RV = [[sept - wall * 0.6 - 2, top + 44], [sept - 8 - (o.d ? -14 : 0), 140], [sept - 8, 212], [hx - 80 * rvd, 212], [hx - 80 * rvd, 150], [hx - 52 * rvd, top + 74], [sept - wall * 0.6 - 2, top + 44]];
    const col = o.col ? 0.55 : 1;
    sm(c, LV, 0, 0, gy(4)); sm(c, RV.map(p => [sept - 8 + (p[0] - (sept - 8)) * col, p[1]]), 0, 0, gy(4));
    blob(c, hx + 52 * la, 268, 48 * la, 40 * la, gy(4), 'la', 0.06); blob(c, hx - 60, 268, 46 * Math.max(1, rvd * 0.85) * (o.col ? 0.7 : 1), 38, gy(4), 'ra', 0.06);
    // valves
    ln(c, [[sept + 14, 218], [hx + 34, 232]], 200, 3); ln(c, [[hx + 80 * lvd - 4, 218], [hx + 44, 232]], 200, 3); ln(c, [[sept - 10, 216], [hx - 46, 230]], 190, 2.4); ln(c, [[hx - 78 * rvd, 216], [hx - 56, 230]], 190, 2.4);
    if (o.veg === 'mv') { blob(c, hx + 36, 240, 11, 9, gy(215), 'veg', 0.3); A.veg = [hx + 36, 240]; }
    if (o.veg === 'tv') { blob(c, hx - 50, 238, 12, 10, gy(215), 'veg', 0.3); A.veg = [hx - 50, 238]; }
    if (o.thr) { blob(c, sept + 30, top + wall + 26, 22, 15, gy(150), 'thr', 0.2); A.thr = [sept + 30, top + wall + 26]; }
    // end-systole outline of the left ventricle (dashed): the smaller it is next to the cavity, the better the pump
    const ef = Math.max(8, Math.min(75, o.ef || 60)), kk = Math.sqrt(1 - ef / 100), lcx = (sept + hx + 80 * lvd) / 2 + 6, lcy = 150;
    const sys = LV.map((p, i) => { let q = kk; if (o.wm === 'apex' && p[1] < top + 80) q = 0.98; if (o.wm === 'sept' && p[0] < lcx) q = 0.97; if (o.wm === 'lat' && p[0] > lcx) q = 0.97; return [lcx + (p[0] - lcx) * q, 212 + (p[1] - 212) * (q * 0.5 + 0.5)]; });
    c.save(); c.setLineDash([7, 6]); sm(c, sys, '#ffd86b', 2.4); c.restore();
    // speckle
    for (let i = 0; i < 9000; i++) { const x = 60 + r() * 520, y = 20 + r() * 330; c.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.2})` : `rgba(0,0,0,${r() * 0.3})`; c.fillRect(x, y, 3.4, 1.5); }
    const dg = c.createLinearGradient(0, 40, 0, 350); dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = dg; c.fillRect(0, 0, 640, 360);
    c.restore();
    c.save(); c.strokeStyle = gy(60); c.lineWidth = 2; c.beginPath(); c.moveTo(ax, ay - 14); c.arc(ax, ay - 14, 318, Math.PI * 0.22, Math.PI * 0.78); c.closePath(); c.stroke(); c.restore();
    A.lv = [lcx, 150]; A.rv = [hx - 50 * rvd, 160]; A.la = [hx + 52 * la, 268]; A.ra = [hx - 60, 268]; A.sept = [sept, 150]; A.apex = [sept + 20, top + wall]; A.sys = [sys[2][0], sys[2][1]]; A.lat = [hx + 92 * lvd, 150]; A.rvw = [hx - 84 * rvd, 170];
    return A;
  }
  Object.assign(I, {cxr, ecg, ecgWave, leadAt, LEADS, echo});
})();
