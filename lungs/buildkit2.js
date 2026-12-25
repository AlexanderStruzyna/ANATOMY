// lungs/buildkit2.js: cutaway drawings for the lung case builder (colored, drawn from the numbers of the build).
//   chest(c, o)  the chest cut from the front: both lungs with their lobes, the pleural space (air, fluid, blood, pus),
//                the heart and windpipe (pushed across when the pressure is one-sided), a drain or a needle
//   airway(c, o) one small airway cut across, normal beside this patient's (muscle spasm, swollen lining, mucus, lost walls)
window.LUNGCUT = (() => {
  const I = window.CASEIMG, {el, ln, sm, blob, rng} = I;
  const BG = '#141a20', LUNG = '#d9959a', LUNG2 = '#c47f86', WALL = '#b9805c', RIB = '#eadfc8', AIR = '#0b0f13';
  const sx = s => s === 'R' ? -1 : 1;
  // o: {ptx: {s, pct, tension}, eff: {s, ml, kind: 'clear' | 'blood' | 'pus'}, cons: [0..4 lobe numbers RUL RML RLL LUL LLL], ards 0..1, hyper, tube: s, needle: s, shiftTo (px, + = patient's left)}
  function chest(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, r = rng('chestcut'), ten = o.ptx && o.ptx.tension;
    const shift = (o.shiftTo || 0) + (ten ? -sx(o.ptx.s) * 26 : 0), cx = 320, hyp = o.hyper ? 1 : 0;
    // chest wall with ribs cut across
    sm(c, [[cx - 40, 14], [cx - 150, 40], [cx - 214, 150], [cx - 222, 300], [cx - 200, 350], [cx + 200, 350], [cx + 222, 300], [cx + 214, 150], [cx + 150, 40], [cx + 40, 14], [cx - 40, 14]], '#8a5a3e', 2, WALL);
    for (const d of [-1, 1]) for (let i = 0; i < 9; i++) el(c, cx + d * (160 + Math.sin(i / 8 * 2.6) * 50), 50 + i * 32, 7, 10, RIB, d * 0.3, '#a8977a', 1.5);
    // the two pleural cavities
    const cav = s => { const d = sx(s), dm = 286 + hyp * 22 + (ten && o.ptx.s === s ? 20 : 0), m = 26 + (s === 'L' ? 4 : 0); return [[cx + d * m, 60], [cx + d * (m + 50), 32], [cx + d * (m + 120), 80], [cx + d * (m + 152), 180], [cx + d * (m + 156), dm + 14], [cx + d * (m + 90), dm - 16], [cx + d * (m + 10), dm + 4], [cx + d * (m - 2), 180], [cx + d * m, 60]]; };
    const path = pts => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); };
    for (const s of ['R', 'L']) {
      const d = sx(s), P = cav(s), mid = cx + d * 104, dm = P[4][1] - 14, hasP = o.ptx && o.ptx.s === s, hasE = o.eff && o.eff.s === s;
      path(P); c.fillStyle = AIR; c.fill(); c.save(); path(P); c.clip();
      // the lung: full size, or shrunk toward its root when air or fluid surrounds it
      const f = hasP ? Math.min(0.92, o.ptx.pct / 100) : 0, k = 1 - f * 0.72, hx = cx + d * 34, hy = 170;
      const L = P.map(p => [hx + (p[0] - hx) * k + (hasP ? 0 : 0), hy + (p[1] - hy) * (hasP ? k : 1)]);
      path(L); c.fillStyle = hyp ? '#e3aeb0' : LUNG; c.fill(); c.save(); path(L); c.clip();
      // lobes: fissures, and lobe states
      const fis = s === 'R' ? [[[hx, 150], [mid + d * 60, 170]], [[hx + d * 10, 130], [mid + d * 70, 250]]] : [[[hx + d * 6, 120], [mid + d * 70, 250]]];
      const lobeBox = i => ({0: [mid, 92, 80, 60], 1: [mid - d * 30, 186, 54, 34], 2: [mid + d * 14, 244, 78, 50], 3: [mid, 110, 80, 76], 4: [mid + d * 10, 240, 80, 54]}[i]);
      for (const i of (o.cons || [])) if ((i < 3) === (s === 'R')) { const b = lobeBox(i); blob(c, hx + (b[0] - hx) * k, hy + (b[1] - hy) * (hasP ? k : 1), b[2] * k, b[3] * k, '#a9623d', 'cons' + i, 0.14); (A.cons = A.cons || []).push([hx + (b[0] - hx) * k, hy + (b[1] - hy) * (hasP ? k : 1)]); }
      if (o.ards) { const g = c.createLinearGradient(0, 60, 0, 300); g.addColorStop(0, 'rgba(150,80,70,' + 0.25 * o.ards + ')'); g.addColorStop(1, 'rgba(120,56,48,' + (0.55 + 0.4 * o.ards) + ')'); c.fillStyle = g; c.fillRect(0, 0, 640, 360); for (let i = 0; i < 30; i++) blob(c, mid + (r() - 0.5) * 150, 70 + r() * 210, 10 + r() * 16, 8 + r() * 12, 'rgba(120,56,48,.5)', 'ar' + s + i, 0.3); A.ards = [mid, 236]; A.baby = [mid, 92]; }
      if (hyp) { for (let i = 0; i < 9; i++) el(c, mid + (r() - 0.5) * 110, 46 + r() * 90, 9 + r() * 12, 8 + r() * 10, '#f0cfd0', 0, '#c9959a', 1); A.bulla = [mid, 70]; }
      for (const q of fis) ln(c, q.map(p => [hx + (p[0] - hx) * k, hy + (p[1] - hy) * (hasP ? k : 1)]), '#9c5c64', 1.6);
      c.globalAlpha = 0.5; for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.4; ln(c, [[hx, hy], [hx + d * Math.cos(a) * 60 * k, hy + Math.sin(a) * 70 * k], [hx + d * Math.cos(a * 1.1) * 110 * k, hy + Math.sin(a * 1.1) * 120 * k]], '#f4d9da', 4 - Math.abs(a)); } c.globalAlpha = 1;
      c.restore(); path(L); c.strokeStyle = LUNG2; c.lineWidth = 2; c.stroke();
      if (hasP) { A.air = [cx + d * (150 - f * 20), 100]; A.lung = [hx + d * 56 * k, hy]; }
      if (hasE) { const fr = Math.min(1, o.eff.ml / 2600), top = dm + 10 - fr * (dm - 60), col = o.eff.kind === 'blood' ? '#7c1418' : o.eff.kind === 'pus' ? '#c9b85a' : '#d9c069';
        c.beginPath(); c.moveTo(cx + d * 10, top + 14); c.quadraticCurveTo(mid, top + 26, cx + d * 190, top - 22); c.lineTo(cx + d * 200, 360); c.lineTo(cx, 360); c.closePath(); c.fillStyle = col; c.globalAlpha = 0.93; c.fill(); c.globalAlpha = 1;
        if (o.eff.kind === 'pus') { c.strokeStyle = '#efe6b8'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(cx + d * (40 + i * 26), top + 30 + r() * 20); c.lineTo(cx + d * (60 + i * 26), dm + 6); c.stroke(); } A.loc = [cx + d * 110, (top + dm) / 2 + 20]; }
        A.fluid = [mid + d * 20, Math.min(dm - 4, top + 50)]; A.level = [cx + d * 150, top - 4]; }
      c.restore(); path(P); c.strokeStyle = '#f0d9c8'; c.lineWidth = 2; c.stroke();
      A['lung' + s] = A['lung' + s] || [mid - d * 20, 170]; A['pl' + s] = [cx + d * 180, 150]; A['dia' + s] = [mid, dm + 4];
      if (o.tube === s) { sm(c, [[cx + d * 240, 232], [cx + d * 196, 214], [cx + d * 150, 120], [cx + d * 110, 56]], '#e9f1f6', 6); sm(c, [[cx + d * 240, 232], [cx + d * 196, 214], [cx + d * 150, 120], [cx + d * 110, 56]], '#9db7c7', 2); A.tube = [cx + d * 150, 120]; A.entry = [cx + d * 204, 218]; }
      if (o.needle === s) { ln(c, [[cx + d * 250, 150], [cx + d * 178, 162]], '#e9f1f6', 4); A.needle = [cx + d * 196, 160]; }
    }
    // diaphragm, heart, windpipe
    for (const s of ['R', 'L']) { const P = cav(s); sm(c, [P[4], P[5], P[6]], '#8c3a34', 6); }
    const hx = cx + shift; blob(c, hx + 16, 230, 58, 62, '#a8493f', 'hrt', 0.08, -0.3); ln(c, [[hx - 2, 14], [hx - 2, 120]], '#f2e6d0', 16); ln(c, [[hx - 2, 14], [hx - 2, 120]], AIR, 9); ln(c, [[hx - 2, 118], [hx - 30, 150]], '#f2e6d0', 10); ln(c, [[hx - 2, 118], [hx + 30, 152]], '#f2e6d0', 10); ln(c, [[hx - 2, 118], [hx - 30, 150]], AIR, 5); ln(c, [[hx - 2, 118], [hx + 30, 152]], AIR, 5);
    A.heart = [hx + 16, 236]; A.trachea = [hx - 2, 60];
    return A;
  }
  // o: {spasm 0..1, swell 0..1, mucus 0..1, emph 0..1 (walls around it lost), kind}
  function airway(c, o = {}) {
    c.fillStyle = BG; c.fillRect(0, 0, 640, 360); const A = {}, r = rng('aw');
    const one = (x, y, R, sp, sw, mu, em, key) => {
      // surrounding air sacs (they hold the airway open by pulling on it)
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = R + 34 + (i % 2) * 26, big = em && i % 3 === 0; if (em && i % 3 === 1) continue; el(c, x + Math.cos(a) * d, y + Math.sin(a) * d, big ? 26 : 13, big ? 22 : 12, '#1b222a', a, '#d9959a', 2); }
      const mus = 7 + sp * 13, lum = R * (1 - sp * 0.5 - sw * 0.22) - 8;
      el(c, x, y, R + mus, R + mus, '#a8493f', 0, '#7c2f2a', 2); el(c, x, y, R, R, '#f0b9a8'); 
      c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, rr = Math.max(4, lum) * (1 + (sp > 0.3 ? 0.16 * Math.sin(a * 9) : 0.04 * Math.sin(a * 9))); i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = AIR; c.fill(); c.strokeStyle = '#e07f6e'; c.lineWidth = 2; c.stroke();
      if (mu > 0.05) { blob(c, x + lum * 0.2, y + lum * 0.25, Math.max(3, lum * (0.35 + mu * 0.6)), Math.max(3, lum * (0.3 + mu * 0.55)), '#cdbf63', 'mu' + key, 0.3); A[key + 'mu'] = [x + lum * 0.2, y + lum * 0.25]; }
      A[key] = [x, y - Math.max(4, lum) * 0.5]; A[key + 'm'] = [x + R + mus * 0.5, y]; A[key + 'l'] = [x - R + 5, y]; A[key + 's'] = [x + Math.cos(0.8) * (R + 60), y - Math.sin(0.8) * (R + 60)]; return lum;
    };
    one(170, 190, 62, 0, 0, 0, 0, 'n'); const lum = one(470, 190, 62, o.spasm || 0, o.swell || 0, o.mucus || 0, o.emph || 0, 'p');
    A.open = Math.max(4, Math.round(Math.max(4, lum) ** 2 / (54 * 54) * 100));
    I.txt(c, 'Healthy', 170, 28, {align: 'center', color: '#9fb4c4'}); I.txt(c, 'This patient', 470, 28, {align: 'center', color: '#ffe08a'});
    return A;
  }
  return {chest, airway};
})();
