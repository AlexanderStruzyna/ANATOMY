// Cell close-up animation engine for the endocrine simulator.
// Each scene (cellscenes.js) builds cells, organelles, membrane proteins, blood vessels and particle streams in a
// 1000 x 625 world. Steps switch streams on one by one and move the camera in for a close look; drugs and diseases
// override the state so the cell visibly reacts (a channel shuts, granules stop fusing, ions pile up behind a block).
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const rng = seed => { let s = seed % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const hex2 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lighten = (c, f) => c.map(x => Math.round(x + (255 - x) * f));
const darken = (c, f) => c.map(x => Math.round(x * (1 - f)));

// ---------------- particle looks ----------------
// sizes are in world units; a molecule is drawn much larger than life so it can be followed
const ION = {K:['#b58cff', 'K+'], Na:['#ffd23f', 'Na+'], Ca:['#6cf08a', 'Ca2+'], H:['#ff5a5a', 'H+'], I:['#c77dff', 'I-'], Cl:['#7fe0d0', 'Cl-'], P:['#ffa94d', 'PO4']};
function drawShape(g, sh, x, y, s, col, ang, a, t) {
  g.globalAlpha = a;
  switch (sh) {
    case 'glc': { // hexagon ring sugar
      g.beginPath(); for (let i = 0; i < 6; i++) { const q = ang + i * TAU / 6; g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } g.closePath();
      g.fillStyle = col || '#e9f6ff'; g.fill(); g.lineWidth = s * 0.28; g.strokeStyle = '#5aa9d6'; g.stroke(); break; }
    case 'g6p': {
      g.beginPath(); for (let i = 0; i < 6; i++) { const q = ang + i * TAU / 6; g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } g.closePath();
      g.fillStyle = '#ffe7a8'; g.fill(); g.lineWidth = s * 0.28; g.strokeStyle = '#d18f1f'; g.stroke();
      g.fillStyle = '#ffa94d'; g.beginPath(); g.arc(x + Math.cos(ang) * s * 1.5, y + Math.sin(ang) * s * 1.5, s * 0.45, 0, TAU); g.fill(); break; }
    case 'ion': { const c = col || '#b58cff';
      const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s * 1.6); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, c); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, s * 1.6, 0, TAU); g.fill(); break; }
    case 'pep': { // peptide hormone: short bead chain
      const c = col || '#66c8ff'; g.fillStyle = c; g.strokeStyle = darken(hex2(c), 0.4).join ? `rgb(${darken(hex2(c), 0.45)})` : c; g.lineWidth = s * 0.25;
      for (let i = 0; i < 4; i++) { const px = x + Math.cos(ang + i * 0.9) * s * (i * 0.55), py = y + Math.sin(ang + i * 1.3) * s * (i * 0.5); g.beginPath(); g.arc(px, py, s * 0.55, 0, TAU); g.fill(); g.stroke(); }
      break; }
    case 'hex': { // insulin hexamer: six beads around a zinc
      const c = col || '#66c8ff'; for (let i = 0; i < 6; i++) { const q = ang + i * TAU / 6; g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(q) * s * 0.75, y + Math.sin(q) * s * 0.75, s * 0.48, 0, TAU); g.fill(); }
      g.fillStyle = '#cfd8e1'; g.beginPath(); g.arc(x, y, s * 0.3, 0, TAU); g.fill(); break; }
    case 'ster': { // steroid: three hexagons and a pentagon
      const c = col || '#ffb347'; g.fillStyle = c; g.strokeStyle = 'rgba(60,30,0,.75)'; g.lineWidth = s * 0.16;
      const r = s * 0.48, ca = Math.cos(ang), sa = Math.sin(ang), P = (u, v) => [x + (u * ca - v * sa), y + (u * sa + v * ca)];
      const ring = (u, v, n) => { g.beginPath(); for (let i = 0; i < n; i++) { const q = i * TAU / n + Math.PI / 6; const [px, py] = P(u + Math.cos(q) * r, v + Math.sin(q) * r); g.lineTo(px, py); } g.closePath(); g.fill(); g.stroke(); };
      ring(-s * 1.2, s * 0.25, 6); ring(-s * 0.4, -s * 0.2, 6); ring(s * 0.42, s * 0.25, 6); ring(s * 1.15, -s * 0.15, 5); break; }
    case 'amine': { const c = col || '#ff6b8a'; g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.8, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.8, y); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + Math.cos(ang) * s, y + Math.sin(ang) * s, s * 0.3, 0, TAU); g.fill(); break; }
    case 'thy': { // thyroid hormone: two rings with iodines
      g.fillStyle = col || '#ffd166'; g.beginPath(); g.arc(x - s * 0.55, y, s * 0.55, 0, TAU); g.arc(x + s * 0.55, y, s * 0.55, 0, TAU); g.fill();
      g.fillStyle = '#c77dff'; const n = col === '#ffb4e0' ? 3 : 4; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + (i < 2 ? -s * 0.55 : s * 0.55) + (i % 2 ? 0.1 : -0.1) * s, y + (i % 2 ? s * 0.7 : -s * 0.7), s * 0.28, 0, TAU); g.fill(); } break; }
    case 'h2o': { g.fillStyle = '#ff6b6b'; g.beginPath(); g.arc(x, y, s * 0.6, 0, TAU); g.fill(); g.fillStyle = '#f2f6fa';
      g.beginPath(); g.arc(x + Math.cos(ang + 0.9) * s * 0.75, y + Math.sin(ang + 0.9) * s * 0.75, s * 0.38, 0, TAU); g.arc(x + Math.cos(ang - 0.9) * s * 0.75, y + Math.sin(ang - 0.9) * s * 0.75, s * 0.38, 0, TAU); g.fill(); break; }
    case 'atp': { g.fillStyle = col || '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i++) { const q = ang + i * TAU / 10, rr = i % 2 ? s * 0.45 : s; g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } g.closePath(); g.fill(); break; }
    case 'camp': { g.fillStyle = col || '#8cff9e'; g.shadowColor = col || '#8cff9e'; g.shadowBlur = 8; g.beginPath(); for (let i = 0; i < 5; i++) { const q = ang + i * TAU / 5; g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s); } g.closePath(); g.fill(); g.shadowBlur = 0; break; }
    case 'ffa': { g.strokeStyle = col || '#ffe08a'; g.lineWidth = s * 0.35; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 6; i++) { const u = (i - 3) * s * 0.4; g.lineTo(x + Math.cos(ang) * u - Math.sin(ang) * (i % 2 ? s * 0.25 : -s * 0.25), y + Math.sin(ang) * u + Math.cos(ang) * (i % 2 ? s * 0.25 : -s * 0.25)); } g.stroke();
      g.fillStyle = '#ff8a5a'; g.beginPath(); g.arc(x + Math.cos(ang) * s * 1.3, y + Math.sin(ang) * s * 1.3, s * 0.35, 0, TAU); g.fill(); break; }
    case 'ket': { g.fillStyle = col || '#ff9f43'; g.beginPath(); g.moveTo(x + Math.cos(ang) * s, y + Math.sin(ang) * s); g.lineTo(x + Math.cos(ang + 2.1) * s, y + Math.sin(ang + 2.1) * s); g.lineTo(x + Math.cos(ang + 4.2) * s, y + Math.sin(ang + 4.2) * s); g.closePath(); g.fill();
      g.fillStyle = '#ff5a5a'; g.beginPath(); g.arc(x, y, s * 0.3, 0, TAU); g.fill(); break; }
    case 'drug': { const c = col || '#ffffff'; g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, s * 1.2, s * 0.6, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-s * 0.05, -s * 0.6, s * 0.1, s * 1.2); g.restore(); break; }
    case 'tcell': { const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.2, x, y, s); gr.addColorStop(0, '#d8f0ff'); gr.addColorStop(1, '#3f7fb0'); g.fillStyle = gr; g.beginPath();
      for (let i = 0; i < 16; i++) { const q = i * TAU / 16, rr = s * (1 + 0.12 * Math.sin(i * 3 + t * 4)); g.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr); } g.closePath(); g.fill();
      g.fillStyle = '#2a3f8f'; g.beginPath(); g.arc(x + s * 0.15, y, s * 0.6, 0, TAU); g.fill(); break; }
    case 'rbc': { g.save(); g.translate(x, y); g.rotate(ang); const gr = g.createRadialGradient(0, 0, s * 0.1, 0, 0, s); gr.addColorStop(0, '#a3262e'); gr.addColorStop(0.45, '#c8323a'); gr.addColorStop(0.8, '#e0444a'); gr.addColorStop(1, '#8a1a22');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s, s * 0.82, 0, 0, TAU); g.fill(); g.restore(); break; }
    default: { g.fillStyle = col || '#fff'; g.beginPath(); g.arc(x, y, s * 0.6, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;
}
function drawVesicle(g, x, y, s, col, core, a, t, fuse) {
  g.globalAlpha = a;
  const c = hex2(col || '#cfe6ff');
  const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.35, s * 0.1, x, y, s);
  gr.addColorStop(0, rgba(lighten(c, 0.5), 0.95)); gr.addColorStop(0.7, rgba(c, 0.75)); gr.addColorStop(1, rgba(darken(c, 0.3), 0.9));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,236,200,.85)'; g.lineWidth = s * 0.16; g.stroke();
  if (core) { g.fillStyle = core; g.beginPath(); g.arc(x + s * 0.1, y + s * 0.05, s * 0.48, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}

// ---------------- cell outline (superellipse with gentle organic bumps) ----------------
function makeCell(o) {
  const n = o.n || 2, k = 2 / n, r = rng(o.seed || 11), bumps = [[2 + Math.floor(r() * 2), r() * TAU, 0.018 + r() * 0.02], [5 + Math.floor(r() * 3), r() * TAU, 0.01]];
  const at0 = (deg, wob = 0) => {
    const q = deg * Math.PI / 180, c = Math.cos(q), s = Math.sin(q);
    let m = 1; if (!o.smooth) for (const [f, p, a] of bumps) m += a * Math.sin(f * q + p + wob);
    return [o.cx + o.rx * m * Math.sign(c) * Math.abs(c) ** k, o.cy + o.ry * m * Math.sign(s) * Math.abs(s) ** k];
  };
  const at = (deg, d = 0, wob = 0) => {
    const p = at0(deg, wob), p1 = at0(deg - 0.6, wob), p2 = at0(deg + 0.6, wob);
    let nx = p2[1] - p1[1], ny = -(p2[0] - p1[0]); const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    return [p[0] + nx * d, p[1] + ny * d, Math.atan2(ny, nx)];
  };
  return {...o, at, n, seed:o.seed || 11};
}

// ---------------- the engine ----------------
export function createPlayer(host, scene, opts = {}) {
  const cv = document.createElement('canvas'); cv.className = 'cacv'; host.appendChild(cv);
  const g = cv.getContext('2d');
  const W0 = 1000, H0 = 625;
  const P = {scene, step:0, playing:false, speed:1, labels:opts.labels ?? true, drug:null, t:0, stepT:0, cam:{x:500, y:312, z:1}, camT:{x:500, y:312, z:1}, user:false, F:{}, hud:{}, onStep:null, alive:true, tap:null};
  // build the world
  const K = makeKit();
  scene.build(K);
  const flows = K.flows, parts = [], fxs = [];
  const flowById = Object.fromEntries(flows.map(f => [f.id, f]));
  for (const f of flows) prepPath(f);
  const texCache = {};
  // ---------- state ----------
  function computeF() {
    const F = {step:P.step};
    for (let i = 0; i <= P.step; i++) Object.assign(F, scene.steps[i]?.set || {});
    if (P.drug && scene.drugs?.[P.drug]) { Object.assign(F, scene.drugs[P.drug].set || {}); F.drug = P.drug; }
    if (scene.derive) scene.derive(F);
    P.F = F;
  }
  function setStep(i, user) {
    P.step = clamp(i, 0, scene.steps.length - 1); P.stepT = 0; P.user = false;
    computeF(); const s = scene.steps[P.step];
    const cam = (P.drug && scene.drugs[P.drug].cam && P.drugCam) ? scene.drugs[P.drug].cam : s.cam || [500, 312, 1];
    P.camT = {x:cam[0], y:cam[1], z:cam[2] || 1};
    if (user) P.playing = false;
    P.onStep?.(P.step);
  }
  function setDrug(k) {
    P.drug = k && scene.drugs?.[k] ? k : null; P.drugCam = !!P.drug; computeF();
    const d = P.drug && scene.drugs[P.drug];
    if (d) { if (d.cam) P.camT = {x:d.cam[0], y:d.cam[1], z:d.cam[2] || 1}; P.user = false; P.drugT = 0; }
    else { const s = scene.steps[P.step]; const cam = s.cam || [500, 312, 1]; P.camT = {x:cam[0], y:cam[1], z:cam[2] || 1}; }
    // a clean slate for the changed streams so the new state shows quickly
    prewarm(2.5);
  }
  // ---------- particles ----------
  function prepPath(f) {
    const pts = f.pts; f.cum = [0]; for (let i = 1; i < pts.length; i++) f.cum.push(f.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    f.L = f.cum[f.cum.length - 1] || 1; f.acc = 0;
  }
  function posOn(f, s) {
    s = clamp(s, 0, f.L); let i = 1; while (i < f.cum.length - 1 && f.cum[i] < s) i++;
    const a = f.pts[i - 1], b = f.pts[i], seg = (f.cum[i] - f.cum[i - 1]) || 1, u = (s - f.cum[i - 1]) / seg;
    return [mix(a[0], b[0], u), mix(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  const val = (v, F) => typeof v === 'function' ? v(F) : v;
  function spawn(f, s0 = 0) { if (parts.filter(p => p.f === f).length >= (f.max || 40)) return; parts.push({f, s:s0, off:(Math.random() - 0.5) * (f.spread ?? 8), ang:Math.random() * TAU, spin:(Math.random() - 0.5) * 2, age:0, sp:0.75 + Math.random() * 0.5}); }
  function update(dt) {
    const F = P.F;
    for (const f of flows) {
      const on = f.on ? !!f.on(F) : true;
      if (on) { f.acc += val(f.rate ?? 1, F) * dt; while (f.acc >= 1) { f.acc -= 1; spawn(f); } } else f.acc = 0;
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i], f = p.f; p.age += dt;
      const on = f.on ? !!f.on(F) : true;
      const blk = f.block ? f.block(F) : null; // fraction where the stream is stopped
      let sp = val(f.speed ?? 50, F) * p.sp;
      if (f.wander) sp *= 0.4 + 0.6 * Math.abs(Math.sin(p.age * 1.7 + p.ang));
      p.s += sp * dt;
      if (blk != null && p.s > blk * f.L - Math.abs(p.off) * 0.8) { p.s = blk * f.L - Math.abs(p.off) * 0.8 - Math.random() * 2; p.stuck = true; } else p.stuck = false;
      p.off += (Math.random() - 0.5) * (f.jit ?? 10) * dt * 6; const sp2 = f.spread ?? 8; p.off = clamp(p.off, -sp2, sp2);
      p.ang += p.spin * dt;
      if (!on && !f.keep && p.age > 0.2) p.fade = (p.fade || 0) + dt * 2;
      if (p.s >= f.L || (p.fade || 0) >= 1) {
        if (p.s >= f.L) {
          const [x, y] = f.pts[f.pts.length - 1];
          if (f.fuse) fxs.push({k:'fuse', x, y, r:f.size || 10, t:0, col:f.col, ang:f.fuseAng});
          if (f.emit) { const tf = flowById[f.emit]; if (tf) for (let j = 0; j < (f.emitN || 3); j++) spawn(tf, Math.random() * 6); }
          if (f.pop) fxs.push({k:'pop', x, y, r:(f.size || 6) * 1.6, t:0, col:f.popCol || f.col});
        }
        parts.splice(i, 1);
      }
    }
    for (let i = fxs.length - 1; i >= 0; i--) { fxs[i].t += dt; if (fxs[i].t > 1.2) fxs.splice(i, 1); }
    // HUD values ease toward their targets
    for (const h of scene.hud || []) { const v = clamp(h.v(F), 0, 1); P.hud[h.n] = P.hud[h.n] == null ? v : mix(P.hud[h.n], v, 1 - Math.exp(-dt * 1.6)); }
  }
  function prewarm(sec) { const n = Math.round(sec * 20); for (let i = 0; i < n; i++) update(0.05); }
  // ---------- drawing ----------
  let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
  const toS = (x, y) => [x * sc + ox, y * sc + oy];
  function resize() {
    const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  const ro = new ResizeObserver(resize); ro.observe(cv);
  function bgTex(key, c1, c2) {
    // fine speckle used inside cytoplasm and lumens
    if (texCache[key]) return texCache[key];
    const t = document.createElement('canvas'); t.width = t.height = 128; const q = t.getContext('2d'); const r = rng(key.length * 97 + 3);
    for (let i = 0; i < 260; i++) { q.fillStyle = (r() < 0.5 ? c1 : c2); q.globalAlpha = 0.08 + r() * 0.18; q.beginPath(); q.arc(r() * 128, r() * 128, 0.6 + r() * 1.8, 0, TAU); q.fill(); }
    q.globalAlpha = 0.07; q.strokeStyle = c1; q.lineWidth = 0.7;
    for (let i = 0; i < 14; i++) { q.beginPath(); let x = r() * 128, y = r() * 128; q.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; q.lineTo(x, y); } q.stroke(); }
    return (texCache[key] = g.createPattern(t, 'repeat'));
  }
  function background() {
    const gr = g.createLinearGradient(0, 0, 0, H); const b = scene.bg || ['#0d1a22', '#131224'];
    gr.addColorStop(0, b[0]); gr.addColorStop(1, b[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // out-of-focus particles drifting behind, moving a little with the camera for depth
    const r = rng(5);
    for (let i = 0; i < 26; i++) {
      const x = ((r() * W * 1.4 - P.cam.x * sc * 0.15 + P.t * 4 * (r() - 0.5)) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = ((r() * H * 1.4 - P.cam.y * sc * 0.15) % (H * 1.2) + H * 1.2) % (H * 1.2) - H * 0.1, rr = 6 + r() * 26;
      const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, 'rgba(160,190,220,.07)'); q.addColorStop(1, 'rgba(160,190,220,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
    }
  }
  function outline(c, wob, d = 0) { const pts = []; for (let a = 0; a < 360; a += 3) pts.push(c.at(a, d, wob)); return pts; }
  function pathPts(pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
  function drawRegion(R) {
    if (R.on && !R.on(P.F)) return;
    const wob = P.t * 0.3; const pts = outline(R.c, wob);
    const cc = hex2(R.col), gr = g.createRadialGradient(R.c.cx, R.c.cy - R.c.ry * 0.3, 4, R.c.cx, R.c.cy, Math.max(R.c.rx, R.c.ry) * 1.1);
    gr.addColorStop(0, rgba(lighten(cc, 0.25), R.a ?? 0.9)); gr.addColorStop(1, rgba(darken(cc, 0.25), R.a ?? 0.9));
    pathPts(pts); g.fillStyle = gr; g.fill();
    g.save(); pathPts(pts); g.clip(); g.fillStyle = bgTex('r' + R.col, '#ffffff', '#000000'); g.fill(); g.restore();
    if (R.edge) { g.strokeStyle = R.edge; g.lineWidth = 2; pathPts(pts); g.stroke(); }
  }
  function drawVessel(V) {
    const pts = V.pts, w = V.w;
    g.lineJoin = 'round'; g.lineCap = 'round';
    const line = (lw, st) => { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
    line(w + 16, V.wall || '#9c5560'); line(w + 9, '#d58a8f'); line(w, V.lumen || '#4a0d16'); line(w * 0.55, 'rgba(120,20,34,.6)');
    // endothelial nuclei along the wall
    g.fillStyle = 'rgba(110,60,130,.8)';
    for (let i = 0; i < V.cum.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = V.cum[i + 1] - V.cum[i], nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      for (let s = 60; s < L; s += 170) { const x = a[0] + (b[0] - a[0]) * s / L, y = a[1] + (b[1] - a[1]) * s / L; for (const sg of [1, -1]) { g.beginPath(); g.ellipse(x + nx * sg * (w / 2 + 4), y + ny * sg * (w / 2 + 4), 16, 4, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); g.fill(); } } }
    if (V.fen) { g.setLineDash([2, 14]); line(w + 12, 'rgba(20,0,0,.55)'); g.setLineDash([]); }
  }
  function drawCell(c) {
    const F = P.F, sick = c.sick ? c.sick(F) : 0, gone = c.gone ? c.gone(F) : 0;
    if (gone >= 1) return;
    const wob = P.t * 0.6 + c.seed;
    g.globalAlpha = 1 - gone * 0.8;
    const pts = outline(c, wob), tint = hex2(c.tint || '#e8d6dc');
    // shadow underneath for depth
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30 * sc; g.shadowOffsetY = 8 * sc; pathPts(pts); g.fillStyle = rgba(darken(tint, 0.5), 1); g.fill(); g.restore();
    const gr = g.createRadialGradient(c.cx - c.rx * 0.25, c.cy - c.ry * 0.35, 10, c.cx, c.cy, Math.max(c.rx, c.ry) * 1.15);
    const t2 = sick ? tint.map((x, i) => Math.round(mix(x, [150, 90, 80][i], sick))) : tint;
    gr.addColorStop(0, rgba(lighten(t2, 0.35), 1)); gr.addColorStop(0.6, rgba(t2, 1)); gr.addColorStop(1, rgba(darken(t2, 0.35), 1));
    pathPts(pts); g.fillStyle = gr; g.fill();
    g.save(); pathPts(pts); g.clip(); g.fillStyle = bgTex('c' + c.tint, '#5a3a50', '#ffffff'); g.globalAlpha = 0.9 - gone * 0.8; g.fill(); g.restore();
    g.save(); pathPts(pts); g.clip(); pathPts(pts); g.strokeStyle = 'rgba(70,30,60,.22)'; g.lineWidth = 34; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 60; g.beginPath(); g.ellipse(c.cx - c.rx * 0.2, c.cy - c.ry * 0.25, c.rx * 0.55, c.ry * 0.45, -0.3, 0, Math.PI * 2); g.stroke(); g.restore();
    g.globalAlpha = 1 - gone * 0.8;
    // membrane: a bright band with two leaflets of lipid heads
    g.lineJoin = 'round'; pathPts(pts); g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 11; g.stroke();
    const z = sc; const heads = z > 0.55;
    for (const d of [-4, 4]) {
      const q = outline(c, wob, d); pathPts(q);
      if (heads) { g.setLineDash([0.01, 4.2]); g.lineCap = 'round'; g.lineWidth = 3.6; g.strokeStyle = '#ffd9a0'; g.stroke(); g.setLineDash([]); g.lineCap = 'butt'; }
      else { g.lineWidth = 2.2; g.strokeStyle = '#f5c98a'; g.stroke(); }
    }
    if (sick > 0.4) { g.setLineDash([10, 8]); pathPts(pts); g.strokeStyle = `rgba(255,90,80,${sick * 0.7})`; g.lineWidth = 3; g.stroke(); g.setLineDash([]); }
    g.globalAlpha = 1;
  }
  function drawNucleus(N) {
    const {x, y, rx, ry} = N, r = rng(N.seed || 3);
    g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 14 * sc; const gr = g.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 5, x, y, Math.max(rx, ry));
    gr.addColorStop(0, '#9c86c9'); gr.addColorStop(0.7, '#6a4f9c'); gr.addColorStop(1, '#3e2a68');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, N.rot || 0, 0, TAU); g.fill(); g.restore();
    // chromatin clumps
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.85; g.fillStyle = `rgba(40,20,70,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, TAU); g.fill(); }
    g.fillStyle = '#2a1648'; g.beginPath(); g.arc(x + rx * 0.25, y - ry * 0.1, Math.min(rx, ry) * 0.22, 0, TAU); g.fill();
    // envelope with pores
    g.strokeStyle = 'rgba(230,210,255,.75)'; g.lineWidth = 2.4; g.setLineDash([16, 5]); g.beginPath(); g.ellipse(x, y, rx, ry, N.rot || 0, 0, TAU); g.stroke(); g.setLineDash([]);
    if (N.glow && N.glow(P.F)) { g.strokeStyle = `rgba(140,255,170,${0.5 + 0.4 * Math.sin(P.t * 4)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, rx + 6, ry + 6, 0, 0, TAU); g.stroke(); }
  }
  function drawMito(m) {
    const {x, y, l, a} = m; g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, -l * 0.3, 0, l * 0.3); gr.addColorStop(0, '#ff9a7a'); gr.addColorStop(1, '#b8463a');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, l / 2, l * 0.22, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffd0b8'; g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = 'rgba(255,225,200,.85)'; g.lineWidth = 1.4; g.beginPath();
    const n = Math.max(4, Math.round(l / 9)); for (let i = 0; i <= n; i++) { const u = -l * 0.42 + i * l * 0.84 / n; g.lineTo(u, (i % 2 ? 1 : -1) * l * 0.15); } g.stroke();
    if (m.glow && m.glow(P.F)) { g.strokeStyle = `rgba(255,230,90,${0.45 + 0.35 * Math.sin(P.t * 5)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, l / 2 + 5, l * 0.22 + 5, 0, 0, TAU); g.stroke(); }
    g.restore();
  }
  function drawER(e) {
    g.strokeStyle = 'rgba(170,140,220,.55)'; g.lineWidth = 3;
    for (let k = 0; k < e.n; k++) { const R = e.r + k * 13; g.beginPath(); for (let a = e.a0; a <= e.a1; a += 3) { const q = a * Math.PI / 180, w = Math.sin(a * 0.25 + k) * 4; g.lineTo(e.x + Math.cos(q) * (R + w) * e.sx, e.y + Math.sin(q) * (R + w)); } g.stroke(); }
    g.fillStyle = 'rgba(90,60,140,.9)';
    for (let k = 0; k < e.n; k++) { const R = e.r + k * 13 + 3; for (let a = e.a0; a <= e.a1; a += 5) { const q = a * Math.PI / 180, w = Math.sin(a * 0.25 + k) * 4; g.beginPath(); g.arc(e.x + Math.cos(q) * (R + w) * e.sx, e.y + Math.sin(q) * (R + w), 1.5, 0, TAU); g.fill(); } }
  }
  function drawGolgi(G0) {
    g.save(); g.translate(G0.x, G0.y); g.rotate(G0.a || 0);
    for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(${150 + k * 12},${200 - k * 8},255,.8)`; g.lineWidth = 6 - k * 0.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 40 + k * 9, 46 - k * 3, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    g.restore();
  }
  function drawProt(p) {
    const F = P.F, st = typeof p.state === 'function' ? p.state(F) : (p.state ?? 1), [x, y, nrm] = p.c.at(p.deg, 0, P.t * 0.6 + p.c.seed); const ang = nrm;
    g.save(); g.translate(x, y); g.rotate(ang);
    const col = p.col || '#7fd3ff', cc = hex2(col);
    const box = (u, v, w, h, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(u - w / 2, v - h / 2, w, h, Math.min(w, h) * 0.45); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke(); };
    const gr = g.createLinearGradient(-18, 0, 18, 0); gr.addColorStop(0, rgba(lighten(cc, 0.35), 1)); gr.addColorStop(1, rgba(darken(cc, 0.3), 1));
    switch (p.kind) {
      case 'channel': { const gap = 3 + st * 7; box(0, -gap - 6, 30, 12, gr); box(0, gap + 6, 30, 12, gr);
        if (st > 0.5) { g.fillStyle = rgba(cc, 0.25 + 0.2 * Math.sin(P.t * 6)); g.fillRect(-14, -gap, 28, gap * 2); }
        if (p.gate && st < 0.5) { g.fillStyle = p.gate; g.beginPath(); g.arc(-14, 0, 6, 0, TAU); g.fill(); }
        break; }
      case 'pump': { const r = P.t * 2.4 * (st > 0.5 ? 1 : 0.1); box(0, 0, 34, 40, gr); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9, r, r + 4.5); g.stroke();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(-22, 12, 4, 0, TAU); g.fill(); break; }
      case 'transporter': { const rock = Math.sin(P.t * 3.2) * (st > 0.5 ? 4 : 0.5); box(-7 - rock * 0.3, 0, 13, 38, gr); box(7 + rock * 0.3, 0, 13, 38, gr);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(0, rock, 3, 9, 0, 0, TAU); g.fill(); break; }
      case 'gpcr': { g.strokeStyle = col; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath();
        for (let i = 0; i < 7; i++) { const u = -21 + i * 7; g.lineTo(u, i % 2 ? -14 : 14); g.lineTo(u + 3.5, i % 2 ? 14 : -14); } g.stroke();
        if (st > 0.5) { g.fillStyle = p.lig || '#fff'; g.beginPath(); g.arc(0, 23, 6, 0, TAU); g.fill(); g.fillStyle = `rgba(140,255,170,${0.6 + 0.3 * Math.sin(P.t * 5)})`; g.beginPath(); g.arc(0, -22, 7, 0, TAU); g.fill(); }
        break; }
      case 'rtk': { g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round';
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, -24); g.lineTo(s * 7, 10); g.lineTo(s * 16, 26); g.stroke(); }
        if (st > 0.5) { g.fillStyle = p.lig || '#66c8ff'; g.beginPath(); g.arc(0, 28, 7, 0, TAU); g.fill();
          g.fillStyle = '#ffd23f'; for (const s of [-1, 1]) for (const v of [-12, -22]) { g.beginPath(); g.arc(s * 13, v, 3.4, 0, TAU); g.fill(); } }
        break; }
      case 'aqp': { const on = st > 0.5; box(-9, 0, 9, 36, gr); box(0, 0, 9, 36, gr); box(9, 0, 9, 36, gr); if (on) { g.fillStyle = 'rgba(120,200,255,.5)'; g.fillRect(-2, -18, 4, 36); } break; }
      default: box(0, 0, 24, 30, gr);
    }
    if (p.drugX && p.drugX(F)) { g.strokeStyle = '#ff4d4d'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -14); g.lineTo(14, 14); g.moveTo(14, -14); g.lineTo(-14, 14); g.stroke(); }
    if (p.hi && p.hi(F)) { g.strokeStyle = `rgba(255,255,140,${0.5 + 0.4 * Math.sin(P.t * 5)})`; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); }
    g.restore();
  }
  function drawParticles() {
    for (const p of parts) {
      const f = p.f, [x0, y0, a] = posOn(f, p.s), x = x0 - Math.sin(a) * p.off, y = y0 + Math.cos(a) * p.off;
      let al = Math.min(1, p.age * 3, (f.L - p.s) / 14 + 0.15) * (1 - (p.fade || 0)); if (al <= 0) continue;
      if (f.fadeOut) al *= clamp((f.L - p.s) / (f.L * f.fadeOut), 0, 1);
      if (f.shape === 'ves') drawVesicle(g, x, y, f.size || 11, f.col, f.core, al, P.t);
      else drawShape(g, f.shape, x, y, f.size || 6, f.col, f.shape === 'rbc' ? a + Math.PI / 2 : p.ang, al, P.t);
      if (p.stuck && f.shape !== 'rbc') { g.strokeStyle = 'rgba(255,90,90,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, (f.size || 6) + 3, 0, TAU); g.stroke(); }
    }
  }
  function drawFx() {
    for (const e of fxs) {
      const u = e.t / 1.2;
      if (e.k === 'fuse') { g.strokeStyle = `rgba(255,240,200,${1 - u})`; g.lineWidth = 2.5; g.beginPath(); g.arc(e.x, e.y, e.r * (0.8 + u * 1.6), 0, TAU); g.stroke(); }
      else { g.fillStyle = rgba(hex2(e.col || '#ffffff'), 0.5 * (1 - u)); g.beginPath(); g.arc(e.x, e.y, e.r * (1 + u * 2), 0, TAU); g.fill(); }
    }
  }
  function drawLabels() {
    if (!P.labels) return;
    const F = P.F, small = W < 520, fs = small ? 10.5 : 12.5; g.font = `600 ${fs}px system-ui,-apple-system,Segoe UI,Roboto,sans-serif`; g.textBaseline = 'middle';
    const boxes = [];
    for (const L of K.labels) {
      if (L.on && !L.on(F)) continue;
      const [sx, sy] = toS(L.x, L.y); if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 20) continue;
      const tw = g.measureText(L.t).width + 10, th = fs + 7;
      let lx = sx + (L.dx ?? 0) * (small ? 0.7 : 1), ly = sy + (L.dy ?? -26) * (small ? 0.7 : 1);
      lx = clamp(lx - tw / 2, 4, W - tw - 4); ly = clamp(ly - th / 2, 4, H - th - 4);
      for (const b of boxes) if (lx < b[0] + b[2] && lx + tw > b[0] && ly < b[1] + b[3] && ly + th > b[1]) ly = b[1] + b[3] + 2;
      boxes.push([lx, ly, tw, th]);
      if (!L.region) { g.strokeStyle = 'rgba(200,240,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); g.lineTo(clamp(sx, lx, lx + tw), clamp(sy, ly, ly + th)); g.stroke(); g.fillStyle = '#40e8ff'; g.beginPath(); g.arc(sx, sy, 2.4, 0, TAU); g.fill(); }
      g.fillStyle = L.region ? 'rgba(0,0,0,.35)' : 'rgba(6,14,20,.82)'; g.beginPath(); g.roundRect(lx, ly, tw, th, 6); g.fill();
      g.strokeStyle = L.col || (L.region ? 'rgba(255,255,255,.15)' : 'rgba(64,232,255,.5)'); g.stroke();
      g.fillStyle = L.region ? '#e8eef4' : '#fff'; g.fillText(L.t, lx + 5, ly + th / 2 + 0.5);
    }
  }
  function drawHud() {
    const hs = scene.hud || []; if (!hs.length) return;
    const small = W < 520, bw = small ? 104 : 150, rh = small ? 26 : 30, x = 8, y0 = 8;
    g.fillStyle = 'rgba(5,10,14,.78)'; g.beginPath(); g.roundRect(x, y0, bw + 12, hs.length * rh + 8, 8); g.fill();
    g.font = `600 ${small ? 9.5 : 11}px system-ui,sans-serif`; g.textBaseline = 'alphabetic';
    hs.forEach((h, i) => { const v = P.hud[h.n] ?? 0, y = y0 + 6 + i * rh;
      g.fillStyle = '#c8d6e2'; g.fillText(h.n + (h.txt ? ': ' + h.txt(v, P.F) : ''), x + 6, y + 11);
      g.fillStyle = '#1d2a36'; g.fillRect(x + 6, y + 15, bw, 6); g.fillStyle = h.col || '#40e8ff'; g.fillRect(x + 6, y + 15, bw * v, 6); });
  }
  function drawFocus() {
    const s = scene.steps[P.step]; const fc = (P.drug && scene.drugs[P.drug].focus) || s.focus; if (!fc) return;
    const [sx, sy] = toS(fc[0], fc[1]), r = fc[2] * sc;
    const gr = g.createRadialGradient(sx, sy, r * 0.9, sx, sy, r * 2.6); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.42)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(255,230,120,${0.55 + 0.3 * Math.sin(P.t * 3)})`; g.lineWidth = 2; g.setLineDash([7, 6]); g.lineDashOffset = -P.t * 12; g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.stroke(); g.setLineDash([]);
  }
  function drawDrugBadge() {
    const d = P.drug && scene.drugs[P.drug]; if (!d || !d.at) return;
    const [sx, sy] = toS(d.at[0], d.at[1]); const pulse = 1 + 0.08 * Math.sin(P.t * 5);
    const bad = d.mark === 'block', col = bad ? '#ff4d4d' : d.mark === 'harm' ? '#ff9f43' : '#4fcf86';
    g.strokeStyle = col; g.lineWidth = 3; g.globalAlpha = 0.55 + 0.35 * Math.sin(P.t * 5); g.beginPath(); g.arc(sx, sy, 26 * pulse, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
    g.save(); g.translate(W / 2, 20);
    g.fillStyle = 'rgba(5,10,14,.85)'; g.strokeStyle = col; g.lineWidth = 2; const txt = d.badge || d.n; g.font = '700 12px system-ui,sans-serif'; const tw = g.measureText(txt).width + 26;
    g.beginPath(); g.roundRect(-tw / 2, -12, tw, 24, 12); g.fill(); g.stroke();
    g.fillStyle = col; g.textBaseline = 'middle'; g.fillText((bad ? '✖ ' : d.mark === 'harm' ? '! ' : '+ ') + txt, -tw / 2 + 8, 1); g.restore();
  }
  function frame() {
    if (!W || !H) { resize(); if (!W || !H) return; }
    // camera: fit the 1000-wide world, then zoom
    const fit = Math.min(W / W0, H / H0); sc = fit * P.cam.z; ox = W / 2 - P.cam.x * sc; oy = H / 2 - P.cam.y * sc;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); background();
    g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * ox, dpr * oy);
    for (const R of K.regions) drawRegion(R);
    for (const V of K.vessels) drawVessel(V);
    for (const c of K.cells) drawCell(c);
    for (const c of K.cells) { if (c.gone && c.gone(P.F) >= 1) continue; g.save(); g.beginPath(); outline(c, P.t * 0.6 + c.seed).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.clip();
      for (const e of K.ers.filter(e => e.c === c)) drawER(e); for (const G0 of K.golgis.filter(e => e.c === c)) drawGolgi(G0);
      for (const N of K.nuclei.filter(e => e.c === c)) drawNucleus(N); for (const m of K.mitoList.filter(e => e.c === c)) drawMito(m); g.restore(); }
    for (const N of K.nuclei.filter(e => !e.c)) drawNucleus(N);
    for (const d of K.draws) d(g, P.F, P.t);
    drawParticles();
    for (const p of K.prots) drawProt(p);
    drawFx();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFocus(); drawLabels(); drawDrugBadge();
  }
  // ---------- loop ----------
  let last = performance.now(), raf = 0;
  function loop(now) {
    if (!P.alive) return; raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!cv.isConnected) { destroy(); return; }
    if (cv.offsetParent === null) return; // hidden
    const sdt = dt * P.speed; P.t += sdt; update(sdt);
    const k = 1 - Math.exp(-dt * 2.2); if (!P.user) { P.cam.x = mix(P.cam.x, P.camT.x, k); P.cam.y = mix(P.cam.y, P.camT.y, k); P.cam.z = mix(P.cam.z, P.camT.z, k); }
    if (P.playing) { P.stepT += sdt; const s = scene.steps[P.step]; const dur = s.dur || clamp(4 + (s.d || '').length / 32, 6, 13);
      if (P.stepT > dur) { if (P.step < scene.steps.length - 1) setStep(P.step + 1); else { P.playing = false; P.onStep?.(P.step); } } }
    frame();
  }
  // ---------- touch / mouse: pan, zoom, tap a protein ----------
  const ptrs = new Map(); let pinch0 = null, moved = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = [Math.hypot(a[0] - b[0], a[1] - b[1]), P.cam.z]; } });
  cv.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 2 && pinch0) { const [a, b] = [...ptrs.values()]; P.user = true; P.cam.z = clamp(pinch0[1] * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch0[0], 0.7, 4.5); }
    else if (ptrs.size === 1 && moved > 4) { P.user = true; P.cam.x -= dx / sc; P.cam.y -= dy / sc; } });
  const up = e => { const was = ptrs.size; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = null;
    if (was === 1 && moved < 6) { const r = cv.getBoundingClientRect(), wx = (e.clientX - r.left - ox) / sc, wy = (e.clientY - r.top - oy) / sc; tapAt(wx, wy); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch0 = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); P.user = true; P.cam.z = clamp(P.cam.z * Math.exp(-e.deltaY * 0.0015), 0.7, 4.5); }, {passive:false});
  cv.addEventListener('dblclick', () => { P.user = false; });
  function tapAt(x, y) {
    let best = null, bd = 46 / Math.max(0.6, P.cam.z);
    for (const p of K.prots) { const [px, py] = p.c.at(p.deg, 0); const d = Math.hypot(px - x, py - y); if (d < bd && p.info) { bd = d; best = {n:p.n, d:p.info}; } }
    for (const t of K.taps) { const d = Math.hypot(t.x - x, t.y - y); if (d < (t.r || 40) && d < bd + 20) { bd = d; best = {n:t.n, d:t.d}; } }
    if (best) P.tap?.(best);
  }
  function destroy() { P.alive = false; cancelAnimationFrame(raf); ro.disconnect(); }
  computeF(); prewarm(6); setStep(0); P.cam = {...P.camT};
  raf = requestAnimationFrame(loop);
  return {P, setStep, setDrug, play:on => { P.playing = on ?? !P.playing; if (P.playing && P.step === scene.steps.length - 1 && P.stepT > 2) setStep(0); }, destroy, resetCam:() => { P.user = false; }, frame};
}

// ---------------- kit used by scenes to build their world ----------------
function makeKit() {
  const K = {cells:[], regions:[], vessels:[], nuclei:[], mitoList:[], ers:[], golgis:[], prots:[], flows:[], labels:[], taps:[], draws:[]};
  K.cell = (o) => { const c = makeCell(o); K.cells.push(c); return c; };
  K.region = (o, col, extra = {}) => { const c = makeCell({...o, smooth:o.smooth ?? false}); K.regions.push({c, col, ...extra}); return c; };
  K.vessel = (pts, w, extra = {}) => { const V = {pts, w, ...extra, cum:[0]}; for (let i = 1; i < pts.length; i++) V.cum.push(V.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); K.vessels.push(V);
    // red cells streaming through
    K.flows.push({id:'rbc' + K.vessels.length, pts, shape:'rbc', size:w * 0.24, rate:extra.rbc ?? 1.4, speed:extra.v ?? 70, spread:w * 0.28, jit:4, max:30, col:'#c8323a'}); return V; };
  K.nucleus = (c, x, y, rx, ry, extra = {}) => { K.nuclei.push({c, x, y, rx, ry, seed:Math.round(x + y), ...extra}); };
  K.mitos = (c, list, extra = {}) => { for (const [x, y, a, l] of list) K.mitoList.push({c, x, y, a, l:l || 58, ...extra}); };
  K.er = (c, x, y, r, a0 = 200, a1 = 340, n = 3, sx = 1) => K.ers.push({c, x, y, r, a0, a1, n, sx});
  K.golgi = (c, x, y, a = 0) => K.golgis.push({c, x, y, a});
  K.prot = (id, c, deg, kind, col, n, extra = {}) => { const p = {id, c, deg, kind, col, n, ...extra}; K.prots.push(p); return p; };
  K.at = (c, deg, d = 0) => { const p = c.at(deg, d); return [p[0], p[1]]; };
  K.flow = (id, pts, o = {}) => { K.flows.push({id, pts, ...o}); };
  K.label = (x, y, t, o = {}) => { K.labels.push({x, y, t, ...o}); };
  K.region_label = (x, y, t, o = {}) => { K.labels.push({x, y, t, region:true, dx:0, dy:0, ...o}); };
  K.tap = (x, y, n, d, r) => K.taps.push({x, y, n, d, r});
  K.draw = fn => K.draws.push(fn);
  return K;
}

// ---------------- the panel around a player: controls, step list, drug chips, facts, real images ----------------
export function mountScene(host, scene, o = {}) {
  host.innerHTML = '';
  const wrap = document.createElement('div'); wrap.className = 'ca'; host.appendChild(wrap);
  wrap.innerHTML = `<div class="castage"></div>
    <div class="cabar"><button class="btn sm" data-a="first" aria-label="First step">|&#9664;</button><button class="btn sm" data-a="prev" aria-label="Previous step">&#9664;</button>
      <button class="btn sm go" data-a="play">Play</button><button class="btn sm" data-a="next" aria-label="Next step">&#9654;</button>
      <span class="cacount"></span><span class="caflex"></span>
      <button class="btn sm" data-a="speed" title="Animation speed">1x</button><button class="btn sm" data-a="lab" aria-pressed="true">Labels</button><button class="btn sm" data-a="cam" title="Back to the guided view">Re-centre</button></div>
    <div class="cahud"></div><div class="catap"></div>
    <div class="castep"></div>
    <details class="grp caall"${o.compact ? '' : ' open'}><summary>All steps (${scene.steps.length})</summary><ol class="calist">${scene.steps.map((s, i) => `<li><a href="#" data-s="${i}">${esc(s.t)}</a></li>`).join('')}</ol></details>
    ${scene.drugs ? `<h3>Drugs and disease: watch the cell react</h3><div class="cadrugs"><button class="btn sm" data-d="" aria-pressed="true">Normal</button>${Object.entries(scene.drugs).map(([k, d]) => `<button class="btn sm" data-d="${k}" aria-pressed="false">${esc(d.n)}</button>`).join('')}</div><div class="note cadrug"></div>` : ''}
    ${o.compact ? '' : `${scene.facts ? `<h3>Key facts</h3><ul class="cafacts">${scene.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    ${scene.bedside ? `<h3>At the bedside</h3><ul class="cafacts">${scene.bedside.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <div class="caimgs">${(o.imgs || []).join('')}</div>`}
    <p class="small">Molecules and proteins are drawn hundreds of times larger than life so you can follow them. Drag to move, pinch or scroll to zoom, tap a channel or receptor to name it.</p>`;
  const pl = createPlayer(wrap.querySelector('.castage'), scene, o);
  const $w = s => wrap.querySelector(s);
  const showStep = i => {
    const s = scene.steps[i], d = pl.P.drug && scene.drugs[pl.P.drug];
    $w('.castep').innerHTML = d ? `<b>Now showing: ${esc(d.n)}</b><p>${esc(d.d)}</p><p class="small" style="margin-top:6px">Tap Normal under "Drugs and disease" to go back to the step-by-step story.</p>` : `<b>Step ${i + 1} of ${scene.steps.length}. ${esc(s.t)}</b><p>${esc(s.d)}</p>`;
    $w('.castep').classList.toggle('drug', !!d);
    $w('.cacount').textContent = `${i + 1} / ${scene.steps.length}`;
    for (const a of wrap.querySelectorAll('.calist a')) a.classList.toggle('on', +a.dataset.s === i);
    $w('[data-a=play]').textContent = pl.P.playing ? 'Pause' : (i === scene.steps.length - 1 ? 'Replay' : 'Play');
  };
  pl.P.onStep = showStep; showStep(0);
  const hud = $w('.cahud');
  hud.innerHTML = (scene.hud || []).map((h, i) => `<div><span>${esc(h.n)}<b data-h="${i}"></b></span><i><em data-b="${i}" style="background:${h.col || '#40e8ff'}"></em></i></div>`).join('');
  const hudT = setInterval(() => { if (!wrap.isConnected) { clearInterval(hudT); return; } (scene.hud || []).forEach((h, i) => { const v = pl.P.hud[h.n] ?? 0; const b = hud.querySelector(`[data-b="${i}"]`), t = hud.querySelector(`[data-h="${i}"]`); if (b) b.style.width = Math.round(v * 100) + '%'; if (t) t.textContent = h.txt ? h.txt(v, pl.P.F) : ''; }); }, 200);
  pl.P.tap = t => { const el = $w('.catap'); el.innerHTML = `<b>${esc(t.n)}</b>: ${esc(t.d)}`; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 9000); };
  const speeds = [0.5, 1, 2];
  wrap.querySelector('.cabar').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'first') pl.setStep(0, true); else if (a === 'prev') pl.setStep(pl.P.step - 1, true); else if (a === 'next') pl.setStep(pl.P.step + 1, true);
    else if (a === 'play') { pl.play(); showStep(pl.P.step); }
    else if (a === 'speed') { const i = (speeds.indexOf(pl.P.speed) + 1) % speeds.length; pl.P.speed = speeds[i]; b.textContent = speeds[i] + 'x'; }
    else if (a === 'lab') { pl.P.labels = !pl.P.labels; b.setAttribute('aria-pressed', pl.P.labels); }
    else if (a === 'cam') pl.resetCam(); };
  for (const a of wrap.querySelectorAll('.calist a')) a.onclick = e => { e.preventDefault(); pl.setStep(+a.dataset.s, true); };
  const drugNote = k => { const el = $w('.cadrug'); if (!el) return; const d = k && scene.drugs[k]; el.className = 'note cadrug' + (d ? (d.mark === 'block' || d.mark === 'harm' ? ' bad' : ' ok') : '');
    el.innerHTML = d ? `<b>${esc(d.n)}</b>${d.tx ? '' : ''}: ${esc(d.d)}` : ''; };
  const setDrug = k => { pl.setDrug(k); showStep(pl.P.step); for (const b of wrap.querySelectorAll('[data-d]')) b.setAttribute('aria-pressed', b.dataset.d === (k || '')); drugNote(k);
    const d = k && scene.drugs[k]; if (d?.step != null) pl.setStep(d.step); };
  for (const b of wrap.querySelectorAll('[data-d]')) b.onclick = () => setDrug(b.dataset.d);
  if (o.drug) setDrug(o.drug);
  if (o.step != null && !o.drug) pl.setStep(o.step);
  if (o.autoplay) { pl.play(true); showStep(pl.P.step); }
  return {pl, setDrug, wrap};
}
