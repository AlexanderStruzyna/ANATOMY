// Heart simulator: "🎬 Step by step" walkthroughs for every case (shared engine in casewalk.js).
// For each case: the patient, the cause (cell level), what it does to the heart (4-chamber view), how it progresses
// (each stage also changes the 3D heart), how the body reacts, the EKG and numbers, each treatment with its own
// animation (applied to the 3D heart), then what to watch. Typical adult teaching content; follow local protocols.
(() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  const BLUE = '#5560c8', RED = '#d0262e';
  const lbl = (G, x, y, t, tx, ty, a = 1) => G.label(x, y, t, tx, ty, {a});

  // ---------------------------------------------------------------- four-chamber picture used by many steps
  // The picture is the 3D heart of this simulator, cut through all four chambers and photographed at eight moments of the
  // beat (img/h4/<look>.webp, 3 x 3 cells: rest, atrial squeeze 50 and 100%, ventricular squeeze 20 to 100%), so the drawing
  // and the model match. Looks: n normal, lv big weak left ventricle, rv big right ventricle, hcm thick septum, col squeezed
  // right side, lad / rca pale muscle, asd / vsd open septum, occ closure device. Made by tools/heart4/atlas.txt.
  // p: dil [RA,RV,LA,LV] (-.1..+.4), eff (0..1.5), sept (0..1 thickness), inf {lad,lcx,rca}, kin, jets {ms,as,ar,mr,tr},
  //    vsd, asd, occ, clot ('laa'|'lv'), veg, rate, col (RV collapse), qa (atria quiver), rvd (septum bows left)
  const H4 = {}, K4 = 600, OX = .48, OY = .5;
  function pic(n) { let i = H4[n]; if (!i) { i = H4[n] = new Image(); i.decoding = 'async'; i.src = 'img/h4/' + n + '.webp?v=2'; } return i.complete && i.naturalWidth ? i : null; }
  let SIL = null;
  function sil() { if (SIL) return SIL; const im = pic('n'); if (!im) return null; const CELL = im.naturalWidth / 3; SIL = {}; for (const [k, col] of [['fluid', '#d9b45e'], ['sac', '#efe3bd']]) { const c = document.createElement('canvas'); c.width = c.height = CELL; const x = c.getContext('2d'); x.drawImage(im, 0, 0, CELL, CELL, 0, 0, CELL, CELL); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, CELL, CELL); SIL[k] = c; } return SIL; }
  function beat(c, im, A, V) {   // the two nearest moments of the beat, blended. The atria let go while the ventricles begin to squeeze, so nothing jumps between the two
    const CELL = im.naturalWidth / 3, cell = i => c.drawImage(im, (i % 3) * CELL, Math.floor(i / 3) * CELL, CELL, CELL, -OX * K4, -OY * K4, K4, K4), a0 = c.globalAlpha;
    const put = (i, a) => { if (a < .012) return; c.globalAlpha = a0 * Math.min(1, a); cell(i); c.globalAlpha = a0; };
    const v = clamp(V, 0, .999) * 5, i = Math.floor(v), f = v - i;
    if (i > 0) { put(2 + i, 1); put(3 + i, f); return; }
    const a = clamp(A, 0, .999) * 2, j = Math.floor(a); put(j, 1); put(j + 1, a - j); put(3, f);
  }
  function look4(p) {
    const d = p.dil || [0, 0, 0, 0], L = [];
    if (p.occ) return ['occ', 1]; if (p.asd > .02) return ['asd', 1]; if (Math.abs(p.vsd || 0) > .02) return ['vsd', 1];
    if (p.inf) { const l = Math.max(p.inf.lad || 0, p.inf.lcx || 0), q = p.inf.rca || 0; if (Math.max(l, q) > .05) L.push([l >= q ? 'lad' : 'rca', Math.max(l, q) + .3]); }
    if (p.col) L.push(['col', p.col]); if (p.sept) L.push(['hcm', p.sept * 1.3]); if (p.rvd || d[1] > .12) L.push(['rv', Math.max(p.rvd || 0, d[1] / .3)]); if (d[3] > .05) L.push(['lv', d[3] / .26]);
    return L.sort((a, b) => b[1] - a[1])[0] || ['n', 1];
  }
  function heart4(G, cx, cy, s, p = {}) {
    const c = G.ctx, hr = p.rate || 72, mm = heartNow(G, hr, p.qa), sys = mm.V, atr = mm.A;
    if (cx >= 280 && cx <= 380) cx = Math.min(cx, 290); if (G.clean && cy > 300 && cy < 350) { cy = 306; s = Math.max(s, .98); }   // leaves the right half for the readings
    const kin = p.kin ?? 1, V = sys * (kin < .15 ? kin : .3 + .7 * kin), A = p.qa ? .3 + .1 * Math.sin(G.t * 21) + .07 * Math.sin(G.t * 13) : atr;   // fibrillating atria only quiver
    c.save(); c.translate(cx, cy); c.scale(s, s);
    // fluid or a thick sac around the heart: the outline of the heart itself, a little larger
    const around = (k, z, a) => { const S = sil(); if (!S) return; c.save(); c.globalAlpha *= a; c.scale(z, z); c.drawImage(S[k], -OX * K4, -OY * K4, K4, K4); c.restore(); };
    if (p.eff > .02) { const z = 1 + .15 * Math.min(1.3, p.eff); around('sac', z + .018, .95); around('fluid', z, .95); }
    if (p.thick) { around('sac', 1 + .07 * p.thick, .95); }
    const base = pic('n'), [nm, w0] = look4(p), w = ease((w0 - .15) * 1.8), im = nm === 'n' ? null : pic(nm);
    if (base && !(im && w > .98)) beat(c, base, A, V);
    if (im && w > .02) { c.save(); c.globalAlpha *= w; beat(c, im, A, V); c.restore(); }
    if (!base && !im) G.text(0, 0, 'Loading the picture', {fs: 18});
    if (p.diss) { c.strokeStyle = '#ffd34a'; c.lineWidth = 4; c.beginPath(); c.moveTo(25, -290); c.quadraticCurveTo(45, -240, 30, -200); c.stroke(); }
    // blood: blue through the right heart, red through the left
    const path = (pts, colr, n, sp) => G.flow(n, pts[0][0], u => G.along(pts, u), sp * hr / 72, (x, y, i) => G.rbc(x, y, 9, i, colr));
    const fl = p.flow ?? 1;
    if (fl > 0) { path([[-120, -250], [-85, -165], [-66, -45], [-112, 50], [-70, 120], [-52, 30]], BLUE, Math.round(10 * fl), .18); path([[95, -235], [84, -150], [84, -40], [78, 110], [50, 70], [42, -40]], RED, Math.round(10 * fl), .18); }
    // leaks, narrowed valves and shunts
    const jet = (x1, y1, x2, y2, on, colj = '#ffd34a') => { if (on <= 0) return; G.flow(12, x1, u => [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u + Math.sin(u * 20 + G.t * 10) * 8 * u], 1.2, (x, y, i) => G.rbc(x, y, 8, i, colj)); };
    const R = '#e8402e', B = '#5a68d8';
    if (p.jets?.mr) jet(84, -40, 92, -170, sys, R); if (p.jets?.ar) jet(40, -50, 80, 70, 1 - sys, R); if (p.jets?.as) jet(45, 20, 34, -90, sys, R); if (p.jets?.ms) jet(84, -70, 78, 60, 1 - sys, R); if (p.jets?.tr) jet(-66, -45, -90, -170, sys, B);
    if (p.vsd) p.vsd < 0 ? jet(-60, 60, 60, 60, sys, B) : jet(50, 60, -80, 60, .2 + sys, R); if (p.asd > .02 && !p.occ) jet(70, -140, -75, -120, .7, R);
    const lump = (x, y, a, b, seed, col, lite) => { c.save(); G.blobPath(x, y, a, b, seed, .2); const g = c.createRadialGradient(x - a * .3, y - b * .4, 2, x, y, a * 1.2); g.addColorStop(0, lite); g.addColorStop(1, col); c.fillStyle = g; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8; c.fill(); c.restore(); };
    if (p.clot === 'laa') lump(128, -170, 24, 17, 3, '#3a060a', '#8a2028'); if (p.clot === 'lv') lump(66, 170, 34, 20, 3, '#3a060a', '#8a2028');
    if (p.veg) lump(p.veg === 'tv' ? -66 : 70, p.veg === 'tv' ? -30 : -40, 16, 12, 3, '#a88a3a', '#f0dc90');
    if (p.myxoma) lump(88, -120 + 30 * (1 - sys), 32, 26, 3, '#a89058', '#f2e6c0');
    c.restore();
    if (G.lab && !p.nolab) for (const [t, x, y] of [['RA', -86, -190], ['RV', -140, 20], ['LA', 92, -190], ['LV', 98, 60]]) G.text(cx + x * s, cy + y * s, t, {fs: 15, w: 800});
    // what is wrong gets its name, two at most, in the free corners under the heart
    if (G.lab && p.tags) { const j = p.jets || {}, d = p.dil || [0, 0, 0, 0], T = [[p.myxoma, 'Tumor in the left atrium', 88, -100], [p.veg, 'Infected growth on the valve', p.veg === 'tv' ? -66 : 70, p.veg === 'tv' ? -30 : -40], [p.occ, 'Two discs close the hole', 26, -120], [p.asd > .02 && !p.occ, 'Hole between the atria', 2, -130], [p.vsd < 0, 'Blood crosses right to left', 0, 60], [p.vsd > .05, 'Hole between the ventricles', 0, 60],
      [j.as, 'Aortic valve opens only a slit', 40, -20], [j.ar, 'Aortic valve leaks back', 56, -10], [j.ms, 'Mitral valve opens only a slit', 84, -30], [j.mr, 'Mitral valve leaks back', 88, -90], [p.clot, p.clot === 'lv' ? 'Clot in the ventricle' : 'Clot in the left atrium', p.clot === 'lv' ? 66 : 128, p.clot === 'lv' ? 170 : -170], [p.thick > .2, 'Thick, stiff sac', -222, 40], [p.eff > .15, 'Fluid in the sac', -232, 40], [p.sept > .5, 'Thick septum', 12, 110],
      [d[1] > .15, 'Right ventricle stretched', -150, 90], [d[3] > .15, 'Left ventricle stretched', 130, 120], [d[2] > .15, 'Left atrium stretched', 100, -150], [j.tr, 'Tricuspid valve leaks back', -76, -90], ...(p.also || [])].filter(t => t[0]).slice(0, 2);
      const side = T.map(t => t[2] > 0 ? 1 : 0); if (T.length > 1 && side[0] === side[1]) side[T[0][2] > T[1][2] === !!side[0] ? 1 : 0] ^= 1;
      T.forEach((t, i) => lbl(G, cx + t[2] * s, cy + t[3] * s, t[1], side[i] ? 430 : 130, side[i] ? 566 : 540, G.k(1 + i * .8, 1.8 + i * .8))); }
  }
  // things drawn on top of a heart asked for at 330, cy, s: moved to where heart4 really puts it
  const on4 = (G, s, cy = 330) => { const cl = G.clean && cy > 300 && cy < 350, S = cl ? Math.max(s, .98) : s, c = G.ctx; c.translate(290, cl ? 306 : cy); c.scale(S / s, S / s); c.translate(-330, -cy); };
  // EKG strips. The curve comes from the rhythm engine of this simulator (rhythm.js), so every lead has its own true shape and the beats are
  // those of the monitor. RH: pattern key -> rhythm, ST segment (st) and changes (mods)
  const RH = {vf: {rhythm: 'vf'}, tdp: {rhythm: 'tdp'}, asys: {rhythm: 'asys'}, af: {rhythm: 'af'}, flutter: {rhythm: 'flutter'}, svt: {rhythm: 'svt'}, vt: {rhythm: 'vt'}, vtfa: {rhythm: 'vt', mods: {fasc: 1, pdis: 95}}, chb: {rhythm: 'chb'}, jetp: {rhythm: 'junc', mods: {pdis: 148}}, mob2: {rhythm: 'mob2'}, wenck: {rhythm: 'mob1'}, stemi: {st: 'rca'}, stdep: {st: 'isch'},
    peak: {mods: {peakedT: true}}, u: {mods: {uWave: 1}}, longqt: {mods: {longQT: true}}, longst: {mods: {longST: 1}}, shortqt: {mods: {shortQT: 1}}, delta: {mods: {delta: 1}}, osborn: {mods: {jwave: 1}}, lbbb: {mods: {lbbb: 1}}, paced: {rhythm: 'vpace'}, nocap: {rhythm: 'vpacefail'}, lowv: {mods: {lowVolt: 1}}, pea: {rhythm: 'pea'}, mat: {rhythm: 'mat'}, bigem: {rhythm: 'bigem'}, bidir: {rhythm: 'bidir'}, inv: {mods: {invT: 1}}};
  const ENG = new Map(), MAIN = new Map();   // one rhythm for each picture and pattern; MAIN: the one whose strip stands beside the heart
  function rhythmOf(G, key, o) {
    const k = G.scene + '|' + key; let r = ENG.get(k);
    if (!r || G.t < r.t - .001) { if (!window.__sim?.newRhythm) return null; if (ENG.size > 40) { ENG.clear(); MAIN.clear(); } ENG.set(k, r = {e: window.__sim.newRhythm(o), t: G.t, hr: o.hr, a: null}); }
    if (o.hr && Math.abs(o.hr - r.hr) >= 1 && !o.id) { r.hr = o.hr; r.e.set({hr: o.hr}); }
    let d = Math.min(1, G.t - r.t); r.t = G.t; if (d > 0) r.e.step(d); return r;
  }
  function ecgFn(k, hr, G, lead = 'II', sec = 3) {
    const o = Object.assign({hr, rhythm: 'nsr'}, RH[k]), r = rhythmOf(G, 'ecg' + k, o); if (!r) return u => G.beats(u * sec + G.t, hr);
    MAIN.set(G.scene, r); const e = r.e; return u => e.ecg(e.t - sec * (1 - u), lead);
  }
  // the rhythm of one case, before treatment (i = -1) or after treatment i, as a running engine: it moves the opened heart (ep4 with eng) and writes the strip
  const own = (G, id, i = -1, x) => { if (!id || !window.__simBuild?.get(id)) return null; const r = rhythmOf(G, 'own' + id + i + (x ? JSON.stringify(x) : ''), Object.assign({id, tx: i}, x)); return r && r.e; };
  const caseLead = id => window.__simBuild?.get(id)?.lead || 'II';
  // strip of running engines. segs = [{e, a, z}]: from a to z seconds ago this engine writes (e null = flat line); o.zap = the shock, seconds ago; o.sync = marks over the R waves;
  // o.pps = pixels a second. Every sample stays at the same moment of the beat and is worked out once, so a spike keeps its height while it moves
  const BUF = new WeakMap(), DT = .006;
  const sampled = (e, lead, k) => { let q = BUF.get(e); if (!q) BUF.set(e, q = {}); let m = q[lead]; if (!m || m.size > 6000) m = q[lead] = new Map(); let v = m.get(k); if (v === undefined) m.set(k, v = e.ecg(k * DT, lead)); return v; };
  const liveStrip = (G, x, y, w, h, segs, name, o = {}) => { if (!Array.isArray(segs)) segs = [{e: segs, a: 99, z: 0}]; const pps = o.pps || 105, sec = w / pps, lead = o.lead || 'II', now = G.t; G.later(() => {
    const c = G.ctx; c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(x, y, w, h); G.taken(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(95,224,138,.11)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < sec * 5 + 1; k++) { const px = x + w - ((now * 5) % 1 + k) * pps / 5; c.moveTo(px, y); c.lineTo(px, y + h); } for (let yy = y + 16; yy < y + h; yy += 21) { c.moveTo(x, yy); c.lineTo(x + w, yy); } c.stroke();
    const A = h * (o.amp || .42), base = y + h * (o.base || .7), lo = (y + h - 4 - base) / A, hi = (base - y - 27) / A, Y = v => base - Math.max(-lo, Math.min(hi, v)) * A, X = ago => x + w - ago * pps; c.strokeStyle = '#6cf09a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); let first = 1, last = 0; const P = (a, v) => { first ? c.moveTo(X(a), Y(v)) : c.lineTo(X(a), Y(v)); first = 0; };
    for (const g of segs) { const a = Math.min(g.a, sec + .02), z = Math.max(0, g.z); if (a <= z) continue; if (!g.e) { if (g.a >= sec) P(a, 0); else for (let q = 0; q < .13 && a - q > z; q += .012) P(a - q, last * (1 - q / .13) ** 2); P(z, 0); continue; } const e = g.e, t0 = e.t - a, t1 = e.t - z, T = []; for (let k = Math.ceil(t0 / DT); k <= Math.floor(t1 / DT); k++) T.push([k * DT, sampled(e, lead, k)]); for (const s of e.spikes(t0, t1)) for (const d of [-.005, 0, .005]) T.push([s + d, e.ecg(s + d, lead)]); T.sort((p, q) => p[0] - q[0]); const fd = g.f ? t => Math.min(1, Math.max(0, (g.a - (e.t - t)) / g.f)) : () => 1; for (const [t, v] of T) P(e.t - t, v * fd(t)); last = e.ecg(t1, lead); P(z, last * fd(t1)); }
    c.stroke(); if (o.zap != null && o.zap < sec) { c.strokeStyle = '#ffffff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X(o.zap), y + 24); c.lineTo(X(o.zap), y + h - 4); c.stroke(); }
    if (o.sync) for (const g of segs) if (g.e) for (const b of g.e.beats) if (b.q != null) { const a = g.e.t - b.q - .03; if (a < g.a && a > g.z && a < sec) { c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(X(a), y + 42); c.lineTo(X(a) - 7, y + 30); c.lineTo(X(a) + 7, y + 30); c.fill(); } }
    c.restore(); if (name) { const fs = Math.min(15 * Math.min(1.4, G.fk || 1), (w - 18) / (name.length * .53)); G.text(x + 10, y + 8 + fs / 2, name, {al: 'left', fs, w: 700, col: '#a8f0c0', raw: 1}); } }); };
  const side = G => G.clean ? 375 : 246;   // in the large view the cause picture stands beside the strip, so it covers no words
  // a rhythm in plain words
  const sayR = e => { const m = e.mods, n = Math.round(e.hr), r = e.rhythm; return m.delta && !/af/.test(r) ? `Sinus ${n}: short PR, slurred start` : m.longQT && /^(nsr|stach|sbrady)$/.test(r) ? `Sinus ${n}, the QT is still long` : m.brugada && r === 'nsr' ? `Sinus ${n}, ST still coved` : m.wideQRS && /^(nsr|stach)$/.test(r) ? `Sinus ${n}, still a wide QRS` : r === 'nsr' ? `Sinus rhythm ${n}` : r === 'stach' ? `Sinus rhythm, fast: ${n}` : r === 'sbrady' ? `Slow sinus rhythm ${n}` : r === 'ddd' ? (m.asense ? `P wave, spike, wide beat: ${n}` : `Two spikes, paced at ${n}`) : r === 'apace' ? `Spike, P wave, narrow beat: ${n}` : /^(vpace|biv)$/.test(r) ? `Spike, then a wide beat: ${n}` : r === 'vf' ? 'Fibrillation is back' : r === 'af' ? `Uneven, about ${n}` : String(n); };
  // the monitor beside the bed: the rhythm of this case as long as the rate is the one it came with
  function strip(G, hr, id) { const c = window.__simBuild?.get(id), h = c && (c.vit?.hr || c.hr); if (!c || !(h > 0) || Math.abs(h - hr) > 6) return null; const r = rhythmOf(G, 'own', {id, hr: c.hr}); if (!r) return null; const e = r.e, l = c.lead || 'II'; return {ecg: u => Math.max(-1.1, Math.min(1.5, e.ecg(e.t - 3 * (1 - u), l))) * .85, pleth: u => e.pleth(e.t - 3 * (1 - u))}; }
  // how hard the atria (A) and ventricles (V) squeeze at this moment: with the strip in the same picture, or with a rhythm of their own
  function heartNow(G, hr, af) {
    if (!(hr > 0)) return {A: 0, V: 0}; const m = MAIN.get(G.scene), ok = m && Math.abs(m.hr - hr) < 8 && (m.e.kind === 'af') === !!af && !/^(vf|asys|tdp|pmvt)$/.test(m.e.kind) && G.t - m.t < .5;
    const r = ok ? m : rhythmOf(G, af ? 'h4af' : 'h4', {rhythm: af ? 'af' : 'nsr', hr}); if (!r) return {A: 0, V: 0}; return r.e.mech(G.t - r.t + r.e.t);
  }
  // ---------------------------------------------------------------- animations
  const A = {};
  // the opened 3D heart with its electricity running (HeartEP4 in cellscn2.js), big on the left; x and size follow the room there is
  const ep4 = (G, o) => { const c = G.clean, E = window.HeartEP4 ? window.HeartEP4(G, c ? 320 : 290, c ? 306 : 322, c ? 640 : 590, o) : null; return E || {beats: [], rate: 70, av: [330, 300], sa: [200, 150], his: [330, 380], la: [450, 180], ra: [260, 180], pv: [430, 120], lv: [400, 400], rv: [220, 400], scar: [420, 420], tip: [280, 480], acc: [450, 280], lbb: [330, 420], pur: [420, 460]}; };
  A.normal_cycle = (G, p) => {
    G.bg('#1a1418', '#070507');
    heart4(G, 380, 330, .9, {rate: 70});
    G.wave(680, 200, 290, 110, ecgFn('nsr', 70, G), '#5fe08a', 2.5);
    G.text(825, 250, 'EKG: P (atria), QRS (ventricles), T (recovery)', {fs: 13, col: '#a8f0c0', ln: 2, box: [650, 226, 992, 300]});
    G.readout(680, 320, 290, [['CO 5 L/min = SV 70 × HR 72', '#ffd7a8'], ['CVP 2–8, PAOP 6–12 mmHg', '#cfe0ec'], ['EF 55–70%', '#cfe0ec']], 15);
    G.title(p.title || 'Each beat: the sinus node fires, the atria squeeze, the AV node pauses ~0.1 s, the ventricles squeeze, then relax and fill');
  };
  A.cor_occl = (G, p) => {
    G.bg('#1c1214', '#070405');
    const c = G.ctx, k = p.kind || 'rupture', f = G.k(.4, 5.5), art = p.art || 'LAD';
    const r = 70, y = 290;
    G.tube(40, 960, y, r, {wall: '#c06060', lum: '#3a0c12', wt: 18});
    let blockF = 0;
    if (k === 'spasm' || k === 'kawasaki') { // smooth muscle squeezes the whole segment / aneurysm
      const sq = k === 'spasm' ? .75 * f : 0; c.fillStyle = '#c06060'; c.fillRect(300, y - r - 18, 400, 18 + r * sq); c.fillRect(300, y + r - r * sq, 400, 18 + r * sq); blockF = sq;
      if (k === 'kawasaki') { c.fillStyle = '#3a0c12'; c.beginPath(); c.ellipse(500, y, 180, r + 60 * f, 0, 0, TAU); c.fill(); c.strokeStyle = '#ff9a7a'; c.lineWidth = 8; c.stroke(); }
    } else if (k === 'scad') { c.fillStyle = '#5a0c10'; c.beginPath(); c.moveTo(300, y - r); c.quadraticCurveTo(500, y - r + 110 * f, 700, y - r); c.lineTo(700, y - r - 2); c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.beginPath(); c.moveTo(300, y - r); c.quadraticCurveTo(500, y - r + 110 * f, 700, y - r); c.stroke(); blockF = .75 * f; }
    else {
      // plaque with a lipid core and fibrous cap
      const ph = k === 'stenosis' || k === 'demand' ? .55 : .5; c.fillStyle = '#e8d090'; G.blobPath(500, y - r + 30, 180, 40 + 20 * ph, 3, .1); c.fill(); c.fillStyle = '#f0e0a0'; G.blobPath(500, y + r - 20, 160, 22, 4, .1); c.fill();
      if (k !== 'stenosis' && k !== 'demand') {
        // cap ruptures, platelets stick, thrombus fills the lumen
        const rup = G.k(1, 2); if (rup > 0) { c.strokeStyle = '#ff6a5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(480, y - r + 60); c.lineTo(500, y - r + 72); c.lineTo(520, y - r + 60); c.stroke(); }
        const th = G.k(1.8, 5.5); G.swarm(Math.round(30 * th), 3, 420, y - 40, 160, 90, (x, yy) => G.platelet(x, yy, 7, 1), 4);
        c.fillStyle = `rgba(110,10,20,${.9 * th})`; G.blobPath(500, y + 5, 110 * th, (r - 10) * th, 5, .2); c.fill();
        c.strokeStyle = `rgba(255,230,200,${.5 * th})`; c.lineWidth = 1.5; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(420 + i * 16, y - 50 * th); c.lineTo(440 + i * 14, y + 50 * th); c.stroke(); }
        blockF = k === 'stent' ? th : th * (p.partial ? .7 : 1);
        if (k === 'stent') { c.strokeStyle = '#c8d4de'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(380 + i * 22, y - r + 4); c.lineTo(392 + i * 22, y + r - 4); c.moveTo(392 + i * 22, y - r + 4); c.lineTo(380 + i * 22, y + r - 4); c.stroke(); } }
      } else blockF = .5;
    }
    // flow: upstream normal, downstream falls with the block
    G.flow(14, 1, u => [40 + u * 340, y + Math.sin(u * 30) * 30], .2, (x, yy, i) => G.rbc(x, yy, 13, i));
    G.flow(Math.round(14 * (1 - blockF)) + (blockF < .95 ? 1 : 0), 4, u => [640 + u * 320, y + Math.sin(u * 30) * 30], .2 * (1 - blockF * .8), (x, yy, i) => G.rbc(x, yy, 13, i));
    if (k === 'demand') { G.bar(860, 120, 34, 140, .9, '#ff7a6a', 'Demand'); G.bar(800, 120, 34, 140, .4, '#5fd0ff', 'Supply'); }
    // muscle downstream turning pale
    c.fillStyle = G.mix('#a03030', '#e0d0c0', blockF * .8); c.fillRect(706, 440, 254, 120); G.text(833, 486, art, {fs: 14, col: '#20101a', w: 700}); G.text(833, 510, 'territory muscle', {fs: 13, col: '#20101a', w: 700});
    const L = {rupture: 'Fibrous cap ruptures → platelets stick and activate → fibrin thrombus blocks the artery', stent: 'Stent thrombosis: platelets clot on the bare struts when antiplatelets stop', spasm: 'Coronary vasospasm: the artery wall itself squeezes shut', scad: 'Spontaneous dissection: blood splits the wall and the flap/hematoma closes the lumen', stenosis: 'Fixed narrowing: enough flow at rest, not enough with exercise', demand: 'Supply–demand mismatch (type 2 MI): no new clot, but low O₂ delivery or high demand', kawasaki: 'Vasculitis weakens the wall: coronary aneurysms that can clot'};
    if (G.lab) lbl(G, 500, y - r + 40, k === 'rupture' || k === 'stent' ? 'Lipid-rich plaque' : 'Lesion', 300, 120, G.k(.5, 1.5));
    G.title(p.title || art + ': ' + (L[k] || L.rupture));
  };
  A.myo_isch = (G, p) => {
    G.bg('#1c1214', '#070405');
    const f = G.k(.5, 6), c = G.ctx, a0 = p.a0 ?? -.5, a1 = p.a1 ?? 1.4;
    // left: the muscle itself, turning pale and losing its stripes; right: the 3D heart cut across, with the dead zone spreading outward
    c.save(); c.beginPath(); c.roundRect(24, 96, 420, 380, 22); c.clip(); if (window.MyoSheet) c.drawImage(window.MyoSheet({h: 44, seed: 5}), 90, 0, 420 / .72, 380 / .72 * .96, 24, 96, 420, 380); c.fillStyle = `rgba(196,176,164,${.62 * f})`; c.fillRect(24, 96, 420, 380);
    for (let i = 0; i < 6; i++) G.ion(70 + i * 64, 150 + 26 * Math.sin(i * 2), 'ATP', '#ffd34a', 17, 1 - f); G.swarm(Math.round(22 * f), 3, 50, 120, 370, 330, (x, y) => G.ion(x, y, 'Ca', '#9aff7a', 11), 6); c.restore();
    G.text(234, 512, p.sub ? 'Too little oxygen: the inner cells weaken first' : f > .6 ? 'Na/K pump fails, calcium floods in, cell swells and dies' : 'No oxygen: ATP falls within seconds', {fs: 16, col: '#ffd7a8', ln: 2, box: [20, 474, 450, 566]});
    if (!G.art('heartsax', 716, 312, 500)) { c.fillStyle = '#9a2a2a'; c.beginPath(); c.arc(700, 320, 200, 0, TAU); c.fill(); }
    // the left ventricle is the thick ring at the right of the slice
    c.save(); c.translate(812, 318); c.scale(.62, .94); const g = c.createRadialGradient(0, 0, 118, 0, 0, 215); g.addColorStop(0, `rgba(238,226,206,${.95 * f})`); if (p.sub) { g.addColorStop(.3, `rgba(226,206,186,${.8 * f})`); g.addColorStop(.46, 'rgba(150,40,50,.12)'); } else g.addColorStop(Math.min(.98, .15 + .8 * f), `rgba(226,206,186,${.85 * f})`); g.addColorStop(1, 'rgba(120,20,40,.25)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 205, a0, a1); c.arc(0, 0, 120, a1, a0, true); c.closePath(); c.fill(); c.restore();
    if (G.lab) { lbl(G, 812 + Math.cos((a0 + a1) / 2) * (p.sub ? 80 : 100), 318 + Math.sin((a0 + a1) / 2) * (p.sub ? 118 : 150), p.sub ? 'Inner layer only: no full-thickness damage' : f > .7 ? 'Transmural: full thickness (STEMI)' : 'Starts under the endocardium', 700, 560, G.k(1, 2)); G.text(700, 90, 'LV wall, short axis', {fs: 14, col: '#cfe0ec'}); }
    G.title(p.title || 'Ischemia spreads from the inner wall outward like a wavefront: "time is muscle" (most is lost in the first 2–3 hours)');
  };
  A.heart4 = (G, p) => { G.bg('#1a1418', '#070507'); heart4(G, G.clean && !(G.vw < 1000) ? 500 : 380, 330, .95, Object.assign({tags: 1}, p)); if (p.side) G.readout(680, 120, 300, p.side, 15); G.title(p.title || 'What it does to the heart'); };
  A.pump = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5), k = p.kind || 'sys';
    heart4(G, 300, 340, .72, {dil: k === 'dias' ? [.05, 0, .2, -.1] : [.05, .08, .15, .3 * f], kin: k === 'dias' ? 1 : 1 - .7 * f, sept: k === 'dias' ? .4 : 0, rate: 100, flow: .6});
    // Frank-Starling curves
    const x0 = 600, y0 = 470, w = 330, h = 300, c = G.ctx;
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0 - h); c.lineTo(x0, y0); c.lineTo(x0 + w, y0); c.stroke();
    G.text(x0 + w / 2, y0 + 20, 'Filling pressure (preload)', {fs: 13, col: '#9fb3c2'}); G.text(x0 - 14, y0 - h / 2, 'SV', {fs: 13, col: '#9fb3c2'});
    G.wave(x0, y0, w, h * .85, u => 1 - Math.exp(-u * 4), '#5fe08a', 3);
    G.wave(x0, y0, w, h * .85, u => (1 - Math.exp(-u * 3)) * (1 - .55 * f), '#ff7a6a', 3);
    const pt = .35 + .45 * f; G.dot(x0 + w * pt, y0 - h * .85 * (1 - Math.exp(-pt * 3)) * (1 - .55 * f), 8, '#ffd34a', 10);
    if (G.lab) { G.text(x0 + w - 40, y0 - h * .85 + 10, 'Normal', {fs: 13, col: '#a8f0c0'}); G.text(x0 + w - 40, y0 - h * .85 * .45 + 10, 'Failing', {fs: 13, col: '#ffb0a0'}); lbl(G, x0 + w * pt, y0 - h * .4, 'High pressure, low output', x0 + w / 2, 90, G.k(1.5, 2.5)); }
    const T = {sys: 'Weak muscle (low ejection fraction): each beat ejects less, the LV dilates and pressures back up into the lungs', dias: 'Stiff muscle: it squeezes, but it cannot fill without high pressure', stress: 'Takotsubo: a catecholamine surge stuns the apex, which balloons while the base keeps squeezing', inflam: 'Myocarditis: inflammation inside the muscle stuns it; it can recover if supported'};
    G.title(p.title || T[k] || T.sys);
  };
  A.shock_vol = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5), k = p.kind || 'hypo', c = G.ctx;
    heart4(G, 280, 340, .7, {dil: k === 'hypo' ? [-.1 * f, -.12 * f, -.1 * f, -.12 * f] : [-.05, -.05, -.05, -.05], rate: 120, flow: k === 'hypo' ? 1 - .5 * f : 1});
    // vessel: hypovolaemia empty lumen; distributive dilated and leaky
    const r = k === 'hypo' ? 60 - 25 * f : 60 + 35 * f; G.tube(560, 960, 330, r, {wall: '#a04050', lum: '#3a0c12', wt: 10});
    G.flow(Math.round(k === 'hypo' ? 14 * (1 - .6 * f) : 14), 2, u => [560 + u * 400, 330 + Math.sin(u * 25) * r * .5], .2, (x, y, i) => G.rbc(x, y, 12, i));
    if (k !== 'hypo') { G.flow(16, 6, u => [600 + u * 340, 330 + r + 10 + u * 0 + 60 * ((u * 7) % 1)], .2, (x, y) => G.dot(x, y, 4, '#9fd8ff', 4, f)); if (k === 'anaph') G.swarm(8, 3, 600, 150, 300, 80, (x, y) => G.dot(x, y, 8, '#c070ff', 6), 6); }
    G.bar(900, 90, 34, 130, .8 - .5 * f, f > .5 ? '#ff7a6a' : '#5fe08a', 'MAP');
    if (G.lab) lbl(G, 760, 330 - r, k === 'hypo' ? 'Too little blood: veins collapse, preload falls' : 'Vessels dilate and leak: blood pools and fluid escapes', 760, 120, G.k(1, 2));
    const T = {hypo: 'Hypovolemic shock: lost blood volume means less return to the heart; small, hyperdynamic chambers', dist: 'Distributive (septic) shock: vasodilation and leaky capillaries; output is often high but pressure is low', anaph: 'Anaphylaxis: histamine floods the vessels, they dilate and leak up to a third of the plasma within minutes'};
    G.title(p.title || T[k] || T.hypo);
  };
  A.tamponade = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5), br = Math.sin(G.t * TAU * 20 / 60), slow = !!p.slow;
    heart4(G, 330, 330, .78, {eff: (p.eff || 1) * f, col: slow ? 0 : f, rate: p.rate || 120, flow: slow ? 1 : 1 - .5 * f});
    G.wave(640, 200, 330, 70, u => { const tt = u * 3 + G.t * .4; return (Math.sin(tt * 2 * TAU) * .5 + .5) * (1 - (slow ? .07 : .35) * f * (Math.sin(tt * .5 * TAU) * .5 + .5)); }, '#ff9ab0', 3);
    G.text(805, 262, slow ? 'The top number falls by less than 10 mmHg on breathing in: this is not tamponade' : 'Arterial pressure falls >10 mmHg on breathing in (pulsus paradoxus)', {fs: 13, col: '#ffc0d0', ln: 3, box: [625, 222, 992, 310]});
    G.readout(640, 320, 330, slow ? [['Grown over months:', '#ffd34a'], ['the sac stretched as it came', '#e6eef4'], ['The chambers keep their shape', '#cfe0ec']] : [['Beck\'s triad:', '#ffd34a'], ['Low BP · high JVP · quiet heart', '#e6eef4'], ['CVP = RA = PAOP (equalized)', '#cfe0ec']], 15);
    if (G.lab) lbl(G, 330 - 120 * .78, 330 + 95 * .78, slow ? 'The right ventricle keeps its shape and fills' : 'RV collapses in diastole: it cannot fill', 330, 570, G.k(1.5, 2.5));
    G.title(p.title || (slow ? 'A large effusion that grew over months: the sac stretched with it, so it does not squeeze the heart' : 'Tamponade: fluid in the stiff pericardial sac raises the pressure around the heart until the right side cannot fill'));
  };
  A.pericard = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5), k = p.kind || 'inflam';
    heart4(G, 330, 330, .78, {eff: k === 'inflam' ? .15 : 0, thick: k === 'constrict' ? f : 0, dil: k === 'constrict' ? [.18, 0, .16, -.08] : [0, 0, 0, 0], rate: 95});
    if (k === 'inflam') G.swarm(30, 3, 90, 90, 480, 480, (x, y) => { const d = Math.hypot(x - 330, (y - 345) * 1.2); if (d > 200 && d < 260) G.wbc(x, y, 10, .9); }, 6);
    G.wave(640, 200, 330, 90, ecgFn(k === 'inflam' ? 'stemi' : 'lowv', 95, G), '#5fe08a', 2.5);
    G.text(805, 250, k === 'inflam' ? 'Diffuse concave ST elevation + PR depression' : 'Low voltage; square-root sign on RV pressure', {fs: 13, col: '#a8f0c0', ln: 2, box: [625, 232, 992, 300]});
    G.title(p.title || (k === 'constrict' ? 'Constriction: a thick, scarred (sometimes calcified) pericardium stops the heart filling after early diastole' : 'Pericarditis: the two pericardial layers are inflamed and rub (friction rub); pain is sharp, better sitting forward'));
  };
  A.valve = (G, p) => {
    G.bg('#16141a', '#060508');
    const k = p.kind || 'as', f = G.k(.5, 4);
    const P = {as: {jets: {as: 1}, sept: .3}, ms: {jets: {ms: 1}, dil: [0, .05, .38, 0], qa: 1, clot: 'laa'}, ar: {jets: {ar: 1}, dil: [0, 0, .05, .36]}, mr: {jets: {mr: 1}, dil: [0, 0, .2, .1]}, mracute: {jets: {mr: 1}, dil: [0, 0, 0, .02], also: [[1, 'Left atrium: small, pressure high', 100, -150]]}, tr: {jets: {tr: 1}, dil: [.38, .26, .1, 0]}, mvp: {jets: {mr: 1}, dil: [0, 0, .12, .05]}, pvt: {jets: {ms: 1}, dil: [0, .05, .3, 0], clot: 'laa'}, veg: {jets: {ar: 1}, veg: 'ao'}, tveg: {jets: {tr: 1}, veg: 'tv'}, myxoma: {myxoma: 1, dil: [0, .05, .15, 0]}}[k];
    heart4(G, 330, 330, .8, Object.assign({rate: 80, tags: 1}, P, {dil: (P.dil || [0, 0, 0, 0]).map(v => v * f)}));
    const T = {as: ['Aortic stenosis: calcified cusps open only a slit', 'The LV thickens to push through (pressure overload)', 'Harsh systolic murmur to the carotids; angina, syncope, heart failure'], ms: ['Mitral stenosis (rheumatic): the valve opens only a slit', 'The LA dilates, quivers (AF) and grows clots', 'Lung congestion; opening snap and diastolic rumble'], ar: ['Aortic regurgitation: blood falls back into the LV in diastole', 'The LV dilates to hold the extra volume (volume overload)', 'Wide pulse pressure, bounding pulses, early diastolic murmur'], mr: ['Mitral regurgitation: blood squirts back into the LA in systole', 'Acute: sudden lung edema and shock (small LA)', 'Pansystolic murmur to the axilla'], mracute: ['Acute mitral regurgitation: a torn papillary muscle head, one leaflet flails', 'The left atrium is still small and stiff, so its pressure shoots up', 'The murmur can be soft or absent: lung edema and shock within minutes'], tr: ['Tricuspid regurgitation: blood squirts back into the RA in systole', 'The ring is stretched, so the leaflets cannot meet', 'Neck veins pulse, the liver swells, legs and belly fill with fluid'], mvp: ['Floppy mitral leaflet bulges back into the LA', 'Mid-systolic click, then a late systolic murmur', 'Chordal rupture can make it acute'], pvt: ['A clot sticks to the mechanical valve and jams the leaflets', 'Muffled clicks; sudden breathlessness or emboli', 'Often after low or missed anticoagulation'], veg: ['Bacteria and fibrin grow on the valve: a vegetation', 'The valve is eaten away: acute regurgitation', 'Pieces break off as emboli (brain, kidneys, spleen, skin)'], tveg: ['Vegetation on the tricuspid valve (people who inject drugs, lines)', 'Septic emboli go to the lungs', 'Tricuspid regurgitation, big V waves in the JVP'], myxoma: ['A jelly-like tumor on a stalk in the LA', 'It plops into the mitral valve in diastole (tumor plop)', 'Fever, weight loss and emboli']}[k] || [];
    G.readout(640, 140, 340, T.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 14);
    G.title(p.title || T[0] || 'Valve disease');
  };
  const HRN = id => { try { const c = id && window.__simBuild && window.__simBuild.get(id); return c && c.hr ? Math.round(c.hr) + ' a minute' : ''; } catch (e) { return ''; } };
  A.reentry = (G, p) => {
    G.bg('#1b1116', '#050305');
    const k = p.kind || 'avnrt', e = own(G, p.id), E = ep4(G, e ? {eng: e, spot: k === 'vt' ? 'lv' : null} : {mode: k}), hr = e ? Math.round(e.hr) : 0; const L = {avnrt: ['AVNRT: two pathways in the AV node (fast and slow)', 'An early beat goes down the slow path and back up the fast one', 'Narrow regular tachycardia 150–250, P hidden in the QRS'], avrt: ['AVRT (WPW): an extra wire (accessory pathway) joins atria and ventricles', 'Orthodromic: down the AV node, back up the pathway (narrow)', 'Delta wave when in sinus rhythm'], flutter: ['Atrial flutter: one big loop round the right atrium', 'Through the cavo-tricuspid isthmus about 300 times a minute', hr ? `Sawtooth waves; every second one gets through: ${hr} a minute` : 'Sawtooth waves; usually 2:1 block → rate 150'], vt: ['VT: a loop round a scar (old MI)', 'The impulse spreads through muscle, not the conduction system', 'Wide regular QRS, AV dissociation']}[k] || [];
    if (G.lab) { if (k === 'avnrt') { lbl(G, E.av[0] - 26, E.av[1] - 24, 'Loop inside the AV node', 90, 90); lbl(G, E.lbb[0], E.lbb[1], 'A beat goes down on every lap', 570, 500); } else if (k === 'avrt') { lbl(G, E.acc[0], E.acc[1], 'Extra pathway: back up', 575, 420); lbl(G, E.av[0], E.av[1], 'AV node: down', 110, 80); } else if (k === 'flutter') { lbl(G, E.loop[0], E.loop[1], 'One big loop in the right atrium', 130, 80); lbl(G, E.av[0], E.av[1], 'AV node: every second lap gets through', 570, 500); } else { lbl(G, E.scar[0], E.scar[1], 'Old scar', 575, 530); lbl(G, E.scar[0] + 26, E.scar[1] - 50, 'Loop round it', 590, 330); } }
    { const N = {avnrt: 'Narrow, regular, ' + (HRN(p.id) || 'about 180'), avrt: 'Narrow, regular, ' + (HRN(p.id) || 'about 190'), flutter: 'Sawtooth waves, ' + (HRN(p.id) || 'about 150'), vt: 'Wide, regular, ' + (HRN(p.id) || 'about 170')}[k]; if (e) liveStrip(G, 610, 90, side(G), 190, e, N, Object.assign({lead: caseLead(p.id)}, k === 'vt' ? {base: .56, amp: .34} : {})); else G.ecg(610, 90, 375, 190, E.beats, N); }
    G.readout(610, 330, 375, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 15);
    G.title(p.title || 'Re-entry: the impulse chases its own tail round a circuit, firing the heart on every lap');
  };
  // multifocal atrial tachycardia: three spots take turns, every beat starts with a real (but different) P wave
  A.mat11 = (G, p) => {
    G.bg('#1b1116', '#050305'); const hr = p.hr || 122, q = G.turn('mat', hr / 60), n = Math.floor(q), u = q - n, E = ep4(G, {mode: 'nsr', hr}), S = [[E.ra[0], E.ra[1], '#ffd34a', 'Spot 1'], [E.la[0] - 14, E.la[1] + 16, '#7fd8ff', 'Spot 2'], [E.ra[0] - 34, E.ra[1] + 104, '#ff8ad0', 'Spot 3']], w = [0, 2, 1, 0, 1, 2, 0, 1][n % 8];
    S.forEach((a, i) => { const on = i === w ? 1 - Math.min(1, u * 1.5) : 0, c = G.ctx; G.glow(a[0], a[1], 26 + 60 * on, a[2], .35 + .6 * on); G.dot(a[0], a[1], 9, a[2], 8); if (on > .02) { c.strokeStyle = a[2]; c.lineWidth = 4; c.globalAlpha = on; for (const k of [1, .6]) { c.beginPath(); c.arc(a[0], a[1], 20 + 130 * u * 1.5 * k, 0, TAU); c.stroke(); } c.globalAlpha = 1; } });
    if (G.lab) { S.forEach((a, i) => lbl(G, a[0], a[1], a[3], [90, 560, 90][i], [80, 90, 470][i])); lbl(G, E.av[0], E.av[1], 'AV node: passes each beat on', 570, 340); }
    G.wave(650, G.clean ? 562 : 520, 330, 105, ecgFn('mat', hr, G, 'II', 4), '#5fe08a', 2.6); G.text(815, 385, 'P waves with three or more shapes', {fs: 15, w: 700, col: '#a8f0c0', ln: 2, box: [640, 356, 990, 424]});
    G.title(p.title || 'Several irritated spots in the atria fire in turn; low oxygen, COPD and theophylline irritate them');
  };
  A.af = (G, p) => {   // the 3D heart opened, waves computed over both atria; this patient's own rhythm drives the beats and the strip
    G.bg('#1b1116', '#050305');
    const e = own(G, p.id), pre = p.id === 'wpwaf', E = ep4(G, e ? {eng: e} : {mode: 'af', hr: p.hr || 142}), old = !p.id || p.id === 'afrvr', vr = window.__simBuild?.get(p.id)?.vit?.hr;
    const cl = [E.la[0] + 34, E.la[1] - 8], c = G.ctx, j = Math.sin(G.t * 2) * 1.2;   // blood that stands still in the mouth of the appendage; in an older, stretched atrium a clot
    if (old) for (let i = 0; i < 4; i++) { G.blobPath(cl[0] + i + j * .5, cl[1] - i + j, 17 - i * 4, 23 - i * 5, 3 + i, .12); c.fillStyle = ['#38060d', '#5c1019', '#450a12', '#71202a'][i]; c.fill(); }
    else if (!pre) G.swarm(10, 9, cl[0] - 40, cl[1] - 24, 36, 46, (x, y, i) => G.rbc(x, y, 7, i), 3);
    if (G.lab) { lbl(G, E.pv[0], E.pv[1], 'Early beats from the veins', E.pv[0] + 150, 60); if (pre) lbl(G, E.acc[0], E.acc[1], 'Extra pathway: no filter', 600, 236); else lbl(G, cl[0] + (old ? 8 : -22), cl[1], old ? 'A clot can form here' : 'Blood stands still here', 600, 190); lbl(G, E.av[0], E.av[1], pre ? 'AV node: slower, overtaken' : 'AV node', pre ? 600 : 560, 330); lbl(G, E.ra[0], E.ra[1], 'Many small waves', 120, 70); }
    const Y = G.clean ? 380 : 438, YH = G.clean ? 190 : 140; if (e) liveStrip(G, 640, Y, 345, YH, e, pre ? 'Wide, uneven, no P waves' : 'No P waves, uneven beats'); else G.ecg(640, Y, 345, YH, E.beats, 'No P waves, uneven beats', 1);
    G.readout(640, G.clean ? 100 : 264, 345, pre ? [[`${vr || 210} a minute: waves run down the extra pathway`, '#ffd34a'], ['Width changes from beat to beat', '#cfe0ec'], ['Two beats less than 0.25 s apart: can turn into ventricular fibrillation', '#ff9a8a']] : [['400 to 600 waves a minute: the atria quiver', '#ffd34a'], [vr ? `The AV node lets ${vr} a minute through` : 'No atrial squeeze: up to 20% less output', '#cfe0ec'], [old ? 'Still blood in the appendage: clot, stroke' : 'No atrial squeeze: less output; clots form when it lasts', '#ff9a8a']], 15);
    G.title(p.title || (pre ? 'Atrial fibrillation with an extra pathway: the waves reach the ventricles around the AV node, with no filter' : !old ? 'Atrial fibrillation: many small waves from the pulmonary veins whirl through the atria' : 'Atrial fibrillation: many small waves from the pulmonary veins whirl through stretched, scarred atria'));
  };
  // the spiral bacteria of Lyme disease and white cells in and around the AV node
  const lymeNode = (G, x, y, a = 1) => { const c = G.ctx; c.save(); c.globalAlpha *= a; G.glow(x, y, 96, '#ff5a3a', .5 + .12 * Math.sin(G.t * 2)); G.swarm(7, 4, x - 52, y - 46, 104, 92, (q, r) => G.wbc(q, r, 11, .95), 5); c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const an = i * 1.3 + .3 * Math.sin(G.t * .7 + i), px = x + Math.cos(i * 2.4) * 34, py = y + Math.sin(i * 2.4) * 30; c.save(); c.translate(px, py); c.rotate(an); for (const [lw, col] of [[5.5, '#1c3a1e'], [3, '#b6f58a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let q = -20; q <= 20; q += 2) { const v = Math.sin(q * .62 + G.t * 7 + i) * 4; q > -20 ? c.lineTo(q, v) : c.moveTo(q, v); } c.stroke(); } c.restore(); } c.restore(); };
  // Lyme carditis: the block of one and the same AV node changes within minutes. One engine runs through it: long PR, Wenckebach, no beat gets through, and back
  const LY = [[0, {rhythm: 'nsr', hr: 72, mods: {pr: .32}}, 'PR 0.32 s, every beat gets through', 'Long PR'], [6, null, 'Longer, longer, then a beat is dropped', 'Dropped beats'], [14, {rhythm: 'chb', hr: 36, mods: {prate: 74}}, 'Nothing gets through: slow escape beats', 'Complete block']];
  const lymeBlock = (G, p) => {
    const r = rhythmOf(G, 'lyme', {rhythm: 'nsr', hr: 72, mods: {pr: .32}}), per = 22, t = G.lt % per, n = t < LY[1][0] ? 0 : t < LY[2][0] ? 1 : 2, e = r.e; LY[1][1] = LY[1][1] || {rhythm: 'mob1', hr: 69, mods: {prs: [.32, .38, .42]}};
    if (r.ly == null && n === 0) r.ly = 0; if (r.ly !== n) { r.ly = n; const last = Math.max(e.t - 1, ...e.beats.filter(b => b.p != null && b.p <= e.t).map(b => b.p)); e.set(LY[n][1]); const nx = Math.max(e.t + .1, last + 60 / LY[n][1].hr); e.nextP = nx; e.nextBeat = n === 0 ? nx + .32 : n === 1 ? nx : e.t + 1.3; if (n === 2) e.nextP = nx; }
    const E = ep4(G, {eng: e, node: 1}); lymeNode(G, E.av[0], E.av[1]);
    if (G.lab) { lbl(G, E.sa[0], E.sa[1], 'Sinus node: keeps its pace', 110, 80); lbl(G, E.av[0] + 20, E.av[1], 'AV node: bacteria and white cells', 560, 250); if (n === 2) lbl(G, E.tip[0], E.tip[1] - 24, 'Slow escape beats start here', 130, 560); else lbl(G, E.lbb[0], E.lbb[1], 'Wiring below the node is healthy', 560, 470); }
    liveStrip(G, 610, 90, 375, 190, e, LY[n][2], {pps: 75});
    G.readout(610, 330, 375, [...LY.map((q, i) => [(i === n ? '▶ ' : '') + q[3], i === n ? '#ffd34a' : '#8fa3b2']), ['The same node changes within minutes: PR over 0.30 s needs a monitor', '#cfe0ec']], 15);
    G.title(p.title || 'Lyme carditis: the inflamed AV node passes each beat on late, then drops some, then lets none through');
  };
  A.block = (G, p) => {
    G.bg('#1b1116', '#050305'); if (p.id === 'lyme' && own(G, 'lyme')) return lymeBlock(G, p);
    const k = p.kind || 'chb', e = own(G, p.id), v = window.__simBuild?.get(p.id)?.vit || {}, E = ep4(G, e ? {eng: e} : {mode: k === 'brady' ? 'nsr' : k, hr: k === 'brady' ? 42 : k === 'chb' ? 34 : 0}), bb = e && e.mods.rbbb, paf = e && E.m === 'af';
    const L = {chb: ['Complete (3rd degree) block: nothing gets through', 'Atria and ventricles beat on their own (AV dissociation)', `Slow wide escape${v.hr ? ' at ' + v.hr + ' a minute' : ''}: needs pacing`], mob2: bb ? ['Mobitz II: sudden dropped beats, fixed PR', 'His right bundle is dead and one of the two left branches too: the QRS is wide', 'When the last branch stops, no beat gets through: pace'] : ['Mobitz II: sudden dropped beats, fixed PR', 'Block below the AV node (His–Purkinje)', 'Can progress to complete block: pace'], wenck: ['Wenckebach (Mobitz I): PR lengthens, then a beat drops', p.id === 'wenck' ? 'The blocked right coronary artery also feeds the AV node' : 'Block in the AV node (often inferior MI, drugs, vagal)', 'Usually passes; atropine works'], sss: ['Sick sinus: the sinus node pauses or stops', 'Fast AF first. When it stops, the sinus node sleeps for seconds', 'Pacemaker, then rate control drugs'], brady: ['Slow sinus rate: vagal tone or drugs', 'Lie flat, raise the legs', 'Atropine if needed']}[k] || [];
    if (G.lab) { lbl(G, E.sa[0], E.sa[1], k === 'sss' ? paf ? 'Sinus node: overrun by AF' : 'Sinus node: pauses' : 'Sinus node', 80, 90); lbl(G, E.av[0], E.av[1], 'AV node', 560, 250); if (k === 'chb' || k === 'mob2') lbl(G, E.his[0], E.his[1], 'Blocked here', 560, 330); if (k === 'chb') { lbl(G, E.tip[0], E.tip[1] - 24, 'Escape beats start here', 130, 560); lbl(G, E.lbb[0], E.lbb[1], 'Both branches are out too', 560, 470); } else if (bb) { lbl(G, E.rb[0], E.rb[1], 'Right bundle: dead', 120, 560); lbl(G, E.lbb[0], E.lbb[1], 'The last working branch', 560, 470); } else lbl(G, E.lbb[0], E.lbb[1], 'Left bundle', 560, 470); }
    const N = {chb: 'P waves and beats go their own way', mob2: 'A P wave with no beat after it', wenck: 'P to beat: longer, longer, dropped', sss: 'Long pause: no P wave', brady: 'Slow, a P wave before every beat'}[k] || 'EKG';
    if (e) liveStrip(G, 610, 90, 375, 190, e, k === 'sss' ? 'Fast AF, a long pause, slow beats' : N, {pps: k === 'sss' ? 40 : k === 'mob2' || k === 'chb' ? 85 : 75, lead: caseLead(p.id)}); else G.ecg(610, 90, 375, 190, E.beats, N);
    G.readout(610, 330, 375, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 15);
    G.title(p.title || (k === 'sss' ? 'Sick sinus syndrome: after a burst of fast atrial fibrillation the sinus node takes seconds to wake up' : 'Heart block: the impulse from the sinus node is delayed or stopped on its way to the ventricles'));
  };
  A.vf = (G, p) => {
    G.bg('#1b1014', '#060305');
    const k = p.kind || 'vf', poly = k === 'tdp' || k === 'pmvt', e = own(G, p.id), E = ep4(G, e ? {eng: e} : {mode: k === 'vf' ? 'vf' : 'tdp'}); const L = {vf: ['Chaotic electrical activity: the ventricles quiver', 'No output, no pulse: cardiac arrest', 'Every minute without a shock cuts survival ~7–10%'], tdp: ['Torsades: polymorphic VT twisting round the baseline', 'Triggered by early afterdepolarizations in a long QT', 'Unstable or pulseless: shock first, then magnesium'], pmvt: ['Polymorphic VT storm from ongoing ischemia', 'QT between the runs is normal: not torsades', 'Shock, amiodarone, and open the artery', 'Beta-blockade calms the storm']}[k] || [];
    if (G.lab) { lbl(G, E.lv[0], E.lv[1], poly ? 'One wave whose path changes with every beat' : 'Many waves at once', 570, 520); lbl(G, E.sa[0], E.sa[1], 'Sinus node: not in charge', 110, 80); }
    { const N = k === 'tdp' ? 'Twists around the baseline' : k === 'pmvt' ? 'A wide beat every time, each a new shape' : 'Chaos: no beats at all'; if (e) liveStrip(G, 610, 90, side(G), 190, e, k === 'pmvt' && !G.clean ? 'Each beat a new shape' : N, {base: .58, amp: poly ? .3 : .42}); else G.screen(610, 90, 375, 190, ecgFn(poly ? 'tdp' : 'vf', k === 'pmvt' ? 220 : 250, G), N); }
    G.readout(610, 330, 375, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 15);
    G.title(p.title || (k === 'pmvt' ? 'Polymorphic ventricular tachycardia: a wide beat every time, but its shape and direction change from beat to beat; too fast to fill, so no pulse' : k === 'tdp' ? 'Torsades de pointes: wide beats that twist around the baseline after a long QT' : 'Ventricular fibrillation: thousands of tiny wavelets, no coordinated squeeze, no cardiac output'));
  };
  A.pea = (G, p) => {
    G.bg('#17141a', '#050506');
    const k = p.kind || 'pea', neo = p.id === 'neoresus', e = own(G, p.id), v = window.__simBuild?.get(p.id)?.vit || {}, E = ep4(G, e ? {eng: e, weak: neo ? .6 : .14} : k === 'asys' ? {mode: 'asys'} : {mode: 'nsr', hr: 62, weak: .14});
    if (G.lab) lbl(G, E.lv[0], E.lv[1], neo ? 'The squeeze gets slow and weak' : k === 'asys' ? 'No signal, no squeeze' : 'Signal arrives, but no useful squeeze', 570, 500);
    const w = p.id ? side(G) : 375, N = neo ? `Slow: ${v.hr} a minute` : k === 'asys' ? 'Flat line' : w < 300 ? 'Beats, but no pulse' : 'Looks almost normal, but no pulse'; if (e) liveStrip(G, 610, 90, w, 180, e, N, {pps: 85}); else if (k === 'asys') G.screen(610, 90, w, 180, ecgFn('asys', 60, G), N); else G.ecg(610, 90, w, 180, E.beats, N);
    G.readout(610, 320, 375, neo ? [['No first breath: the lungs are still full of fluid', '#ffd34a'], [`Oxygen in the blood ${v.spo2}%: the starved heart slows down`, '#cfe0ec'], ['Air into the lungs comes first', '#8affb0'], ['Under 60 a minute after 30 s of good breaths: chest compressions', '#cfe0ec']] : [['Hs: hypoxia, hypovolemia, H⁺ (acidosis),', '#ffd34a'], ['hypo/hyperkalemia, hypothermia', '#ffd34a'], ['Ts: tension pneumothorax, tamponade,', '#9fe0ff'], ['toxins, thrombosis (coronary, PE)', '#9fe0ff']], 15);
    G.title(p.title || (neo ? `A newborn who has not taken a breath: without oxygen the heart slows to ${v.hr} a minute` : k === 'asys' ? 'Asystole: no electrical activity at all; not shockable: CPR, epinephrine, find the cause' : 'PEA: organized electrical activity but no pulse; find and fix the cause (Hs and Ts)'));
  };
  // the membrane of a heart muscle cell, large: striped muscle below, blood side above, ion channels standing in it
  const sarc = (G, n, o = {}) => { const c = G.ctx, Y = o.y || 270, im = window.MyoSheet && window.MyoSheet({h: 70, seed: 3}); if (im) { c.save(); c.beginPath(); c.rect(0, Y, 1000, 600 - Y); c.clip(); c.drawImage(im, 0, 0, 1000, 600); const g = c.createLinearGradient(0, Y, 0, 600); g.addColorStop(0, 'rgba(20,4,10,.15)'); g.addColorStop(1, 'rgba(10,2,6,.72)'); c.fillStyle = g; c.fillRect(0, Y, 1000, 600 - Y); c.restore(); } G.membrane(-10, Y, 1010, Y, {th: 44, sp: 14}); const P = []; for (let i = 0; i < n; i++) { const x = (o.x0 || 90) + i * ((o.w || 820) / Math.max(1, n - 1)); P.push(x); G.channel(x, Y, Object.assign({h: 84, w: 62}, o.ch(i))); } return P; };
  A.ion = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'hyperk', c = G.ctx, f = G.k(.5, 4);
    const Y = 230;
    const ch = {hyperk: ['K⁺', '#c08aff'], hypok: ['K⁺', '#c08aff'], hypoca: ['Ca²⁺', '#9aff7a'], hypercal: ['Ca²⁺', '#9aff7a'], dig: ['Na⁺', '#ffd34a'], tca: ['Na⁺', '#ffd34a'], bbccb: ['Ca²⁺', '#9aff7a'], lqt: ['K⁺', '#c08aff'], hypotherm: ['', '#9fd8ff'], last: ['Na⁺', '#ffd34a']}[k] || ['K⁺', '#c08aff'];
    const X = sarc(G, 5, {y: Y, x0: 80, w: 480, ch: i => ({col: ch[1], open: k === 'tca' || k === 'last' || k === 'bbccb' || k === 'lqt' ? .3 : .8, x: (k === 'tca' || k === 'last' || k === 'bbccb' || k === 'lqt' || k === 'dig') && i % 2 === 0 && f > .5})});
    const outN = k === 'hyperk' || k === 'hypercal' ? 30 : k === 'hypok' || k === 'hypoca' ? 6 : 14;
    G.swarm(outN, 3, 30, 60, 590, 120, (x, y) => G.ion(x, y, ch[0], ch[1], 14), 8);
    G.swarm(12, 7, 30, 290, 590, 150, (x, y) => G.ion(x, y, ch[0] === 'K⁺' ? 'K⁺' : 'Na⁺', ch[0] === 'K⁺' ? '#c08aff' : '#ffd34a', 13, .85), 8);
    G.text(330, G.fk > 1.3 ? 108 : 60, 'Outside the cell', {fs: 13, col: '#9fb3c2', ...(G.fk > 1.3 ? {top: 1} : {})}); G.text(330, 470, 'Inside the heart muscle cell', {fs: 13, col: '#9fb3c2'});
    { const c = G.ctx; c.fillStyle = 'rgba(5,10,14,.9)'; c.beginPath(); c.roundRect(636, 84, 346, 420, 12); c.fill(); }
    const ap = u => { const L = {lqt: .7, hypok: .6, hypoca: .65, hypercal: .3, dig: .32}[k] || .45, up = {hyperk: .55, tca: .4, last: .35}[k] || 1; return u < .05 ? u / .05 * up : u < L ? up * (.85 - .1 * (u / L)) : u < L + .12 ? up * .75 * (1 - (u - L) / .12) : 0; };
    G.wave(650, 300, 318, 180, ap, '#ffe066', 3); G.text(800, 330, 'Action potential', {fs: 13, col: '#ffe9a0'});
    const e = own(G, p.id), eL = caseLead(p.id); if (e) G.wave(650, 460, 318, 80, u => Math.max(-.6, Math.min(1.5, e.ecg(e.t - 3 * (1 - u), eL))), '#5fe08a', 2.5); else G.wave(650, 460, 318, 80, ecgFn({hyperk: 'peak', hypok: 'u', hypoca: 'longst', hypercal: 'shortqt', dig: 'stdep', tca: 'lbbb', last: 'lbbb', lqt: 'longqt', hypotherm: 'osborn', bbccb: 'chb'}[k] || 'nsr', k === 'bbccb' || k === 'last' ? 40 : 70, G), '#5fe08a', 2.5);
    const T = {last: 'Local anesthetic plugs the sodium channels from inside the cell: slow conduction, wide QRS and a weak squeeze', hyperk: 'High potassium makes the resting potential less negative: sodium channels inactivate, conduction slows (peaked T, wide QRS, sine wave, arrest)', hypok: 'Low potassium slows repolarization: U waves, ectopics, torsades (replace Mg too)', hypoca: 'Low calcium lengthens the plateau: long QT; tetany, tingling, Chvostek and Trousseau signs', hypercal: 'High calcium shortens the plateau: short QT; confusion, constipation, kidney stones', dig: 'Digoxin blocks the Na/K pump: more calcium inside (stronger beat) but toxic afterdepolarizations and AV block; high K⁺ in acute overdose', tca: 'Tricyclics block fast sodium channels: wide QRS, R in aVR, seizures, low BP; sodium bicarbonate overrides the block', bbccb: 'Beta-blocker and calcium channel blocker overdose: less calcium enters, so the heart slows, blocks and squeezes weakly', lqt: 'Congenital long QT: faulty potassium channels prolong repolarization; a sudden fright or alarm (epinephrine) triggers torsades', hypotherm: 'Cold slows every channel: bradycardia, Osborn (J) waves, long intervals; VF risk under 82.4 °F (28 °C)'};
    G.title(p.title || T[k] || T.hyperk);
  };
  // a round magnifier on the wall of the right ventricle (arvc): fat cells and scar take over from the outer surface inward
  let FW = null;
  const fatWall = G => {
    const c = G.ctx, n = G.clean, k = n ? .98 : .82, cy = n ? 306 : 330, r = n ? 74 : 80, x = n ? 80 : 88, y = n ? 82 : 140, wx = 290 - 217 * k, wy = cy + 50 * k, on = G.k(.3, .8), g = G.k(.9, 3.6), T = Math.PI * 2, h = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
    if (!FW) { const L = []; for (let i = 0; i < 2600 && L.length < 90; i++) { const q = {x: -.8 + h(i) * 1.2, y: -1.05 + h(i + 5000) * 2.1, r: .055 + .075 * h(i + 9000)}; if (L.every(o => Math.hypot(o.x - q.x, o.y - q.y) > (o.r + q.r) * .97)) L.push(q); }
      const s = document.createElement('canvas'); s.width = s.height = 64; const z = s.getContext('2d'), a = z.createRadialGradient(25, 22, 2, 32, 32, 31); a.addColorStop(0, '#fff8d8'); a.addColorStop(.55, '#f2da8c'); a.addColorStop(.92, '#d2a94c'); a.addColorStop(1, '#8a6a30'); z.fillStyle = a; z.beginPath(); z.arc(32, 32, 31, 0, T); z.fill(); z.fillStyle = '#4a3a5a'; z.beginPath(); z.ellipse(55, 40, 3.4, 7, .4, 0, T); z.fill(); FW = {L, s}; }
    c.save(); c.globalAlpha *= on; c.strokeStyle = '#ffd98a'; c.lineWidth = 2.6; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 5;
    const d = Math.hypot(wx - x, wy - y), ux = (wx - x) / d, uy = (wy - y) / d; c.beginPath(); c.arc(wx, wy, 15, 0, T); c.moveTo(x + ux * r, y + uy * r); c.lineTo(wx - ux * 15, wy - uy * 15); c.stroke(); c.shadowBlur = 0;
    c.save(); c.beginPath(); c.arc(x, y, r, 0, T); c.clip(); c.translate(x, y); c.scale(r * (1 - .05 * G.pulse(1.4)), r);
    c.fillStyle = '#120a0e'; c.fillRect(-1.2, -1.2, 2.4, 2.4); c.fillStyle = '#4a0f1a'; c.fillRect(.62, -1.2, 1, 2.4);
    const m = c.createLinearGradient(-.8, 0, .64, 0); m.addColorStop(0, '#8c3038'); m.addColorStop(.5, '#b84a4e'); m.addColorStop(1, '#a03c44'); c.fillStyle = m; c.fillRect(-.82, -1.2, 1.46, 2.4);
    for (let i = 0; i < 9; i++) { const u = -.74 + i * .165; c.strokeStyle = 'rgba(60,10,18,.75)'; c.lineWidth = .016; c.beginPath(); for (let v = -1.1; v <= 1.11; v += .2) c.lineTo(u + .018 * Math.sin(v * 5 + i), v); c.stroke(); c.fillStyle = '#4a3a7a'; for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(u + .08, -.85 + j * .56 + .28 * (i % 2), .024, .075, 0, 0, T); c.fill(); } }
    const e = v => -.82 + g * (1.16 + .07 * Math.sin(v * 6) + .05 * Math.sin(v * 13 + 2));   // how far fat and scar have come
    if (g > .01) { c.beginPath(); c.moveTo(-.82, -1.2); for (let v = -1.2; v <= 1.21; v += .08) c.lineTo(e(v), v); c.lineTo(-.82, 1.2); c.closePath(); c.fillStyle = '#e3bdb4'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,246,240,.8)'; c.lineWidth = .014; for (let i = 0; i < 16; i++) { c.beginPath(); for (let v = -1.1; v <= 1.11; v += .1) c.lineTo(-.8 + i * .08 + .035 * Math.sin(v * 9 + i * 1.7), v); c.stroke(); } c.restore();
      c.strokeStyle = '#a8434a'; c.lineCap = 'round'; c.lineWidth = .1; c.globalAlpha *= G.clamp(g * 3); for (const S of [[[.34, -.62], [-.02, -.5], [-.3, -.18], [-.16, .2], [.36, .42]]]) { c.beginPath(); S.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineJoin = 'round'; c.stroke(); } c.globalAlpha = on;
      const near = q => [[.34, -.62, -.02, -.5], [-.02, -.5, -.3, -.18], [-.3, -.18, -.16, .2], [-.16, .2, .36, .42]].some(([a, b, f, w]) => { const l = G.clamp(((q.x - a) * (f - a) + (q.y - b) * (w - b)) / ((f - a) ** 2 + (w - b) ** 2)); return Math.hypot(q.x - a - l * (f - a), q.y - b - l * (w - b)) < q.r + .04; });
      for (const q of FW.L) { q.n ??= near(q); if (q.n) continue; const w = G.clamp((e(q.y) - q.x - q.r * .5) * 6); if (w > .03) { const a = q.r * w; c.drawImage(FW.s, q.x - a, q.y - a, 2 * a, 2 * a); } } }
    c.strokeStyle = '#f0d0b8'; c.lineWidth = .035; for (const u of [-.82, .63]) { c.beginPath(); c.moveTo(u, -1.2); c.lineTo(u, 1.2); c.stroke(); } c.restore();
    c.strokeStyle = '#ffd98a'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, T); c.stroke(); c.restore();
    if (G.lab) ['Fat and scar', 'in the wall'].forEach((q, i) => G.text(x + r + 62, y - r + 14 + i * 16 * Math.min(1.5, G.fk || 1), q, {fs: 15, w: 700, col: '#ffe9b0', a: on}));
  };
  A.cardiomyo = (G, p) => {
    G.bg('#16141a', '#060508');
    const k = p.kind || 'hcm', c = G.ctx;
    const P = {hcm: {sept: .7, jets: {mr: 1}}, amyloid: {sept: .6, dil: [.2, .05, .22, -.1]}, arvc: {dil: [.1, .35, 0, 0]}, sarcoid: {sept: .3}, dcm: {dil: [.06, .1, .16, .3], kin: .4}, peripartum: {dil: [.04, .06, .14, .3], kin: .4}};
    heart4(G, 330, 330, .82, Object.assign({rate: 85, tags: 1, also: {amyloid: [[1, 'Misfolded protein in the walls', 12, 60]], sarcoid: [[1, 'Clumps of immune cells', 18, 90]]}[k]}, P[k] || {}));
    // what sits in the muscle stays in the muscle: [x, y, w, h] in the measure of heart4
    const inWall = (n, sd, B, f) => { const s = G.clean ? .98 : .82, y0 = G.clean ? 306 : 330; B.forEach((b, i) => G.swarm(Math.round(n * b[4]), sd + i * 7, 290 + b[0] * s, y0 + b[1] * s, b[2] * s, b[3] * s, f, 3)); };
    if (k === 'amyloid') inWall(60, 3, [[-8, -40, 50, 210, .45], [142, 20, 32, 125, .3], [60, 196, 70, 34, .2]], (x, y) => G.dot(x, y, 4.5, '#f4e2a0', 3, .95));
    if (k === 'arvc') fatWall(G);
    if (k === 'sarcoid') inWall(11, 5, [[-4, -60, 42, 220, 1]], (x, y) => G.wbc(x, y, 12, .95));
    const L = {hcm: ['Inherited sarcomere gene variant: the septum is very thick', 'In systole it narrows the outflow; the stream pushes the mitral leaflet forward (SAM)', 'Worse with low preload, fast rates and inotropes; sudden death in the young'], amyloid: ['Misfolded protein (transthyretin or light chains) stiffens the walls', 'Thick walls but LOW voltage on the EKG', 'Restrictive filling; avoid big diuretic and rate-control doses'], arvc: ['Inherited desmosome defect: RV muscle replaced by fat and scar', 'Epsilon waves, T inversion V1–V3', 'VT from the RV, worse with exercise'], sarcoid: ['Granulomas infiltrate the septum and conduction system', 'Heart block first, then VT from scar', 'Steroids and often an ICD'], dcm: ['Big, weak heart (low EF)', 'Causes: ischemia, genes, alcohol, myocarditis, toxins', 'Treat with the four pillars of GDMT'], peripartum: ['Heart failure in late pregnancy or the months after', 'Low EF without another cause', 'Most recover; bromocriptine sometimes; avoid ACEi before delivery']}[k] || [];
    G.readout(640, 160, 340, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 14);
    G.title(p.title || L[0] || 'Cardiomyopathy');
  };
  A.aorta = (G, p) => {
    G.bg('#16141a', '#060508');
    const k = p.kind || 'A', f = G.k(.5, 5), c = G.ctx;
    // aorta outline: root, arch, descending
    const pts = [[330, 520], [330, 300], [380, 160], [520, 120], [640, 170], [660, 300], [660, 560]];
    G.duct(pts, 48, {wall: '#c87070', lum: '#5a0c14'});
    if (k === 'coarct') { c.fillStyle = '#c87070'; c.fillRect(612, 230, 96, 22 * f + 4); c.fillRect(612, 270 - 22 * f, 96, 22 * f + 4); G.flow(10, 2, u => G.along(pts, u), .2, (x, y, i) => G.rbc(x, y, 9, i)); }
    else {
      const startU = k === 'A' ? .12 : .62, endU = startU + .35 * f;
      for (let u = startU; u < Math.min(1, endU); u += .01) { const [x, y] = G.along(pts, u); G.dot(x + 22, y + 8, 22, '#3a0608', 0, .9); }
      c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.beginPath(); for (let u = startU; u < Math.min(1, endU); u += .01) { const [x, y] = G.along(pts, u); u === startU ? c.moveTo(x + 8, y) : c.lineTo(x + 8, y); } c.stroke();
      G.flow(14, 2, u => G.along(pts, u), .2, (x, y, i) => G.rbc(x, y, 9, i));
      if (G.lab) { const [x, y] = G.along(pts, startU); lbl(G, x + 10, y, 'Intimal tear: blood splits the media (false lumen)', 760, 420, G.k(1, 2)); }
    }
    const L = {A: 'Type A dissection: the tear involves the ascending aorta; it can rupture into the pericardium (tamponade), shear off the coronaries or make the aortic valve leak: emergency surgery', B: 'Type B dissection: starts beyond the left subclavian; treat with rate then pressure control (HR 60 to 80, SBP 100–120); stent if branches are cut off', coarct: 'Coarctation: a narrowing near the ductus; high BP in the arms, weak delayed femoral pulses, rib notching from collateral arteries'};
    G.title(p.title || L[k] || L.A);
  };
  A.pe_rv = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5), k = p.kind || 'pe';
    heart4(G, 330, 340, .8, {dil: [.1 * f, .25 * f, 0, -.05 * f], rvd: f, rate: 115, tags: 1, jets: {tr: 1}, vsd: k === 'eisen' ? -1 : 0});
    G.readout(640, 150, 340, ({pe: [['Clot in the pulmonary arteries', '#ffd34a'], ['RV afterload jumps: the thin RV dilates', '#cfe0ec'], ['Septum bows into the LV (D-shape): LV underfills', '#cfe0ec'], ['RV ischemia → spiral to shock', '#ff9a8a']], pah: [['High pulmonary vascular resistance', '#ffd34a'], ['RV hypertrophies, then dilates', '#cfe0ec'], ['Tricuspid regurgitation, raised CVP', '#cfe0ec'], ['Avoid hypoxia, acidosis, high PEEP (raise PVR)', '#ff9a8a']], eisen: [['Long-standing VSD: lung arteries remodel', '#ffd34a'], ['Right pressures exceed left', '#cfe0ec'], ['The shunt reverses (right to left): cyanosis', '#cfe0ec'], ['Avoid vasodilators that drop SVR', '#ff9a8a']]})[k], 14);
    G.title(p.title || 'The right ventricle is built for low pressure: a sudden rise in lung resistance makes it dilate and fail');
  };
  A.congenital = (G, p) => {
    G.bg('#16141a', '#060508');
    const k = p.kind || 'asd'; if ((k === 'pda' || k === 'tga') && A.chd6) { A.chd6(G, {kind: k, mode: 'open', title: p.title || (k === 'pda' ? 'The fetal duct stays open: blood runs from the aorta into the lungs' : 'The aorta comes from the right ventricle and the lung artery from the left: two separate circuits')}); return; }   // the great vessels are what is wrong
    const P = {asd: {asd: 1, dil: [.2, .22, 0, -.04]}, vsd: {vsd: 1}, pda: {dil: [0, .05, .22, .18]}, tof: {vsd: -1, rvd: .4, jets: {as: 0}}, tga: {}}[k] || {};
    heart4(G, 330, 330, .82, Object.assign({rate: k === 'pda' || k === 'tga' ? 140 : 90, tags: 1, also: k === 'tof' ? [[1, 'Thick right ventricle', -150, 90]] : null}, P));
    const L = {asd: ['Hole in the atrial septum: left-to-right shunt', 'RA and RV volume overload, fixed split S2', 'A clot from the legs can cross to the brain (paradoxical embolism)'], vsd: ['Hole in the ventricular septum', 'Loud holosystolic murmur; lungs overloaded', 'Present from birth, or a sudden tear after a heart attack'], pda: ['The fetal duct stays open: aorta → pulmonary artery', 'Machinery murmur; lungs flooded, wide pulse pressure', 'Prostaglandins keep it open; NSAIDs close it'], tof: ['VSD, RV outflow obstruction, overriding aorta, RV hypertrophy', 'Tet spell: outflow spasms, blue blood shunts right to left', 'Knee-chest raises SVR and pushes blood to the lungs'], tga: ['Aorta from the RV, pulmonary artery from the LV', 'Two separate circuits: survival needs mixing (ASD, PDA)', 'Prostaglandin, septostomy, then arterial switch']}[k] || [];
    G.readout(640, 150, 340, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 14);
    G.title(p.title || L[0] || 'Congenital heart disease');
  };
  // the frame of the new aortic valve (TAVR): its lower edge sits on the wall in which the bundle runs
  const tavrFrame = (G, E) => { const c = G.ctx, [hx, hy] = E.his, k = .68 * (G.clean ? 1.08 : 1), cx = hx + 46 * k, y0 = hy - 128 * k, H = 150 * k, W = u => (44 - 12 * Math.sin(u * Math.PI)) * k; c.save(); c.globalAlpha *= G.k(.2, 1.2); c.lineCap = 'round'; for (const [lw, col] of [[5.5, 'rgba(20,26,32,.9)'], [3, '#d5dee6']]) { c.strokeStyle = col; c.lineWidth = lw; for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) { const u0 = r / 5, u1 = (r + 1) / 5, x = (q, u) => cx + (q / 4 * 2 - 1) * W(u); c.beginPath(); c.moveTo(x(i + (r % 2 ? .5 : 0), u0), y0 + u0 * H); c.lineTo(x(i + (r % 2 ? 0 : .5), u1), y0 + u1 * H); c.moveTo(x(i + (r % 2 ? .5 : 1), u0), y0 + u0 * H); c.lineTo(x(i + (r % 2 ? 1 : .5), u1), y0 + u1 * H); c.stroke(); } } G.glow(hx + 8, hy + 4, 46, '#ff6a4a', .45 + .2 * Math.sin(G.t * 3)); c.restore(); if (G.lab) lbl(G, cx + W(.1), y0 + 14, 'Frame of the new aortic valve', 560, 300); };
  A.device = (G, p) => {
    G.bg('#1b1116', '#050305');
    const k = p.kind || 'pacefail', c = G.ctx, mode = {pacefail: 'nocap', oversense: 'asys', undersense: 'pace', icd: 'vt', tavrchb: 'chb', cied: 'pace'}[k] || 'nsr', e = own(G, p.id), E = ep4(G, e ? {eng: e, leads: k === 'tavrchb' ? null : k === 'cied' ? 'av' : 'v', blk: /oversense|pacefail|cied/.test(k) ? 'chb' : null} : {mode, lead: true});
    if (k === 'tavrchb') tavrFrame(G, E); else {
    c.beginPath(); c.roundRect(22, 56, 136, 98, 36); const g = c.createLinearGradient(22, 56, 120, 154); g.addColorStop(0, '#dfe6eb'); g.addColorStop(1, '#8d99a3'); c.fillStyle = g; c.fill(); c.strokeStyle = '#66737e'; c.lineWidth = 3; c.stroke(); G.text(90, 106, k === 'icd' ? 'ICD' : 'Pacemaker', {fs: 16, w: 700, col: '#1c2730', raw: 1}); }
    if (k === 'cied') { G.swarm(26, 5, 30, 62, 122, 88, (x, y) => G.dot(x, y, 6, '#d8b24a'), 5); for (let i = 0; i < 12; i++) { const u = G.k(.5 + i * .3, 1.5 + i * .3), x = E.sa[0] + (E.tip[0] - E.sa[0]) * i / 11 + 30 * Math.sin(i / 11 * Math.PI), y = E.sa[1] + (E.tip[1] - E.sa[1]) * i / 11; G.blobPath(x, y, 13 * u, 9 * u, i, .2); c.fillStyle = '#d8b765'; c.fill(); } }
    const L = {cied: ['Infected device: a biofilm coats the generator and the leads', 'It spreads down the lead to the right heart and tricuspid valve', 'Antibiotics cannot clear it: everything must come out'], pacefail: ['Failure to capture: spikes with no QRS after them', 'Causes: lead moved, threshold rose (ischemia, K⁺, drugs), battery', 'Raise the output; transcutaneous pacing as backup'], oversense: e ? ['Oversensing: the pacemaker takes the drill noise for heartbeats', 'So it holds back. Her own escape beats are only 30 a minute',] .concat('A magnet makes it pace at a fixed rate (asynchronous)') : ['Oversensing: the pacer sees noise (muscle, T waves) as beats', 'It holds back: long pauses', 'A magnet makes it pace at a fixed rate (asynchronous)'], undersense: ['Undersensing: the pacer misses real beats', 'It fires anyway: spikes land on T waves (R-on-T risk)', 'Raise the sensitivity (lower mV number)'], icd: ['Electrical storm: 3 or more VT/VF episodes in 24 h', 'The ICD shocks (painful, frightening)', 'Find triggers: ischemia, K⁺/Mg, heart failure'], tavrchb: ['The new valve frame presses on the AV bundle under the aortic valve', 'Heart block after TAVR (in up to 1 in 10)', 'Temporary then permanent pacemaker']}[k] || [];
    if (G.lab) { if (k === 'tavrchb') { lbl(G, E.his[0], E.his[1], 'The wiring is pressed here', 560, 400); lbl(G, E.sa[0], E.sa[1], 'Sinus node: normal', 110, 560); lbl(G, E.tip[0], E.tip[1], 'Slow escape beats start here', 330, 590); } else lbl(G, E.tip[0], E.tip[1], {pacefail: 'The spike does not catch the muscle', oversense: 'No pulse is sent', undersense: 'Fires on top of real beats', icd: 'VT keeps coming back', cied: 'Biofilm along the lead'}[k] || 'Lead tip', 150, 566); if (e && /oversense|pacefail/.test(k)) lbl(G, E.his[0], E.his[1], 'Her own wiring is blocked', 560, 330); }
    const N = {pacefail: 'Spikes without a beat', oversense: e ? 'Noise, and only slow escape beats' : 'Noise, and no beats', icd: 'Wide and fast', tavrchb: 'P waves and beats go their own way', undersense: 'Spikes in the wrong place', cied: e ? sayR(e) : 'Paced beats'}[k] || 'EKG';
    if (e) liveStrip(G, 610, 90, 375, 190, e, N, {pps: k === 'cied' ? 105 : 80}); else if (k === 'oversense') G.screen(610, 90, 375, 190, u => Math.sin(u * 160 + G.t * 9) * .05 * (Math.sin(u * 9 + G.t) > .2 ? 1 : .2), N); else G.ecg(610, 90, 375, 190, E.beats, N);
    G.readout(610, 330, 375, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 15);
    G.title(p.title || L[0] || 'Device problem');
  };
  A.support = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'lvad', c = G.ctx;
    heart4(G, 300, 320, .86, {dil: [0, .05, .05, .12], kin: .3, rate: 80, flow: .5});
    if (k === 'lvad') { G.pipe([[388, 430], [412, 500]], 13, '#c8d2da', '#6a1420'); G.pipe([[430, 528], [500, 480], [540, 360], [510, 220], [430, 120], [350, 88]], 14, '#eef0ea', '#a8141e'); const g = c.createRadialGradient(404, 504, 4, 418, 520, 52); g.addColorStop(0, '#f6fafc'); g.addColorStop(.6, '#9aa8b4'); g.addColorStop(1, '#4c5964'); c.fillStyle = g; c.beginPath(); c.arc(418, 520, 50, 0, TAU); c.fill(); c.strokeStyle = '#2f3a44'; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + G.t * 9; c.strokeStyle = 'rgba(40,52,64,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(418 + Math.cos(a) * 8, 520 + Math.sin(a) * 8); c.quadraticCurveTo(418 + Math.cos(a + .5) * 22, 520 + Math.sin(a + .5) * 22, 418 + Math.cos(a + .7) * 34, 520 + Math.sin(a + .7) * 34); c.stroke(); } c.strokeStyle = '#1b2228'; c.lineWidth = 7; c.beginPath(); c.moveTo(460, 546); c.quadraticCurveTo(560, 600, 640, 580); c.stroke(); G.flow(10, 2, u => G.along([[430, 528], [500, 480], [535, 360], [508, 225], [430, 125], [350, 88]], u), .5, (x, y, i) => G.rbc(x, y, 8, i)); }
    if (k === 'ecmo' || k === 'cpb') { const q = (a, b, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; o.push([v * v * a[0][0] + 2 * v * u * a[1][0] + u * u * a[2][0], v * v * a[0][1] + 2 * v * u * a[1][1] + u * u * a[2][1]]); } return o; }, V = q([[190, 230], [80, 590], [660, 520]]), W = q([[720, 430], [640, 30], [345, 84]]); G.pipe(V, 13, '#dfe8ee', '#4a1c4c'); G.pipe(W, 13, '#dfe8ee', '#a8141e'); G.flow(14, 3, u => G.along(V, u), .16, (x, y, i) => G.rbc(x, y, 8, i, '#6a58a8')); G.flow(14, 4, u => G.along(W, u), .16, (x, y, i) => G.rbc(x, y, 8, i)); c.fillStyle = 'rgba(214,232,242,.24)'; c.strokeStyle = '#dcebf4'; c.lineWidth = 4; c.beginPath(); c.roundRect(640, 424, 190, 128, 14); c.fill(); c.stroke(); const bg2 = c.createLinearGradient(650, 0, 820, 0); bg2.addColorStop(0, '#4a2450'); bg2.addColorStop(1, '#d0202a'); c.fillStyle = bg2; c.fillRect(652, 436, 166, 104); for (let i = 0; i < 10; i++) { c.strokeStyle = 'rgba(244,248,250,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(652, 442 + i * 10.2); c.lineTo(818, 442 + i * 10.2); c.stroke(); } G.text(735, 572, k === 'cpb' ? 'Heart-lung machine' : 'Pump + oxygenator', {fs: 14}); }
    if (k === 'cabg') { G.pipe([[330, 90], [400, 120], [440, 190], [440, 280], [410, 380]], 7, '#e8857c', '#9c1824'); G.pipe([[340, 100], [260, 150], [220, 240], [214, 330], [230, 420]], 8, '#a595cc', '#8c1624'); }
    if (k === 'transplant') { G.text(300, 560, 'No nerves: no vagal slowing, no sympathetic speeding', {fs: 15, col: '#ffd7a8'}); }
    const L = {lvad: ['Continuous-flow pump: little or no pulse', 'Check MAP by Doppler (target 70–90)', 'Watch: suction events, pump thrombosis, driveline infection, RV failure, bleeding'], ecmo: ['VA-ECMO: drains venous blood, oxygenates it and pumps it into an artery', 'Supports heart and lungs together', 'Watch the LV distending, limb ischemia, north-south hypoxia'], cpb: ['Bypass: blood is drained from the RA, oxygenated and returned to the aorta', 'Cross-clamp: the heart is stopped with cold cardioplegia', 'Coming off bypass: rewarm, reperfuse, restart'], cabg: ['Grafts bypass the blocked arteries', 'LIMA to LAD lasts best (>90% open at 10 years)', 'Post-op: bleeding, tamponade, AF, low output'], transplant: ['The donor heart has no nerve supply', 'Resting rate ~100; atropine does nothing', 'Use direct beta agonists (isoproterenol) or pacing']}[k] || [];
    G.readout(600, 150, 380, L.map((t, i) => [t, i ? '#cfe0ec' : '#ffd34a']), 14);
    G.title(p.title || L[0] || 'Mechanical support');
  };
  A.auto = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'vaso', f = G.k(.5, 5);
    (A.reflex || window.CaseWalk.anims.reflex)(G, k === 'vaso' ? {sensor: 'Trigger: needle, pain, standing', hr: 40, vaso: false, kidney: false, title: 'Vasovagal: a reflex surge of vagal tone slows the heart and widens the vessels; the brain loses perfusion briefly', lines: ['Vagus → slow heart (cardioinhibitory)', 'Sympathetic withdrawal → vessels dilate (vasodepressor)', 'Lie flat, legs up: recovers in seconds']} : {sensor: 'Tumor releases epinephrine', hr: 140, vaso: true, title: 'Pheochromocytoma: bursts of catecholamines from an adrenal tumor: spells of headache, sweating, palpitations, very high BP', lines: ['Alpha-1 → severe vasoconstriction (hypertensive crisis)', 'Beta-1 → fast, strong heart; catecholamine cardiomyopathy', 'Alpha-block FIRST, beta-block only after']});
  };
  // Two leads of this patient on EKG paper, drawn like a bedside monitor: the curve stands still and a bright point writes the next beats over it.
  // Small box 0.04 s and 0.1 mV, large box 0.2 s and 0.5 mV. The time between two beats is written above the first lead.
  A.ecg = (G, p) => {
    G.bg('#06100a', '#020604'); const L = [p.lead || 'II', p.lead2 || 'V2'], SEC = 5, HZ = 250, N = SEC * HZ, x0 = 78, w = 906, y0 = 34, y1 = G.clean ? 574 : 436, S = w / SEC;
    const r = rhythmOf(G, 'strip', p.id ? {id: p.id} : Object.assign({hr: p.hr || 75, rhythm: 'nsr'}, RH[p.pat])); if (!r) return; const e = r.e;
    if (!r.a) r.a = {n: -1e9, b: L.map(() => new Float32Array(N))}; const B = r.a, now = Math.floor(e.t * HZ);
    for (let k = Math.max(B.n + 1, now - N + 1); k <= now; k++) for (let j = 0; j < 2; j++) B.b[j][((k % N) + N) % N] = e.ecg(k / HZ, L[j]);
    if (!B.y) { const tall = B.b.map(b => { let lo = 0, hi = 0; for (const v of b) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; }), room = (y1 - y0 - 36) / (S / 2.5); B.g = tall.reduce((q, t) => q + t[1] - t[0], 0) + .7 > room ? .5 : 1; const sp = tall.map(t => Math.max(.8, t[1] - t[0]) + .35), all = sp[0] + sp[1], H = y1 - y0 - 36; let y = y0 + 36; B.y = tall.map((t, i) => { const h = H * sp[i] / all, mid = y + h / 2 + (t[1] + t[0]) / 2 * B.g * S / 2.5; y += h; return mid; }); B.top = B.y.map((q, i) => q - tall[i][1] * B.g * S / 2.5); }
    B.n = now; const mV = S / 2.5 * B.g, head = ((e.t / SEC) % 1 + 1) % 1 * w, gap = 26;
    G.later(() => { const c = G.ctx, box = S / 25;
      c.fillStyle = '#04100b'; c.fillRect(14, y0, x0 + w - 14, y1 - y0); c.save(); c.beginPath(); c.rect(x0, y0, w, y1 - y0); c.clip();
      for (const [q, col, lw] of [[box, 'rgba(255,110,110,.15)', .7], [box * 5, 'rgba(255,110,110,.36)', 1.1]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= w + .1; x += q) { c.moveTo(x0 + x, y0); c.lineTo(x0 + x, y1); } for (let y = 0; y <= y1 - y0; y += q) { c.moveTo(x0, y0 + y); c.lineTo(x0 + w, y0 + y); } c.stroke(); }
      L.forEach((ld, j) => { const b = B.b[j], Y = v => B.y[j] - v * mV, f = head / w * N, hi = Math.floor(f); c.strokeStyle = '#6cf59a'; c.lineWidth = 2.6; c.lineJoin = c.lineCap = 'round';
        const run = (i0, i1, end) => { if (i1 <= i0) return; c.beginPath(); for (let i = i0; i <= i1; i++) { const x = x0 + i / N * w; i > i0 ? c.lineTo(x, Y(b[i % N])) : c.moveTo(x, Y(b[i % N])); } if (end) c.lineTo(x0 + head, Y(e.ecg(e.t, ld))); c.stroke(); };
        run(0, Math.min(N - 1, hi), 1); c.globalAlpha = .62; run(Math.min(N, hi + Math.ceil(gap / w * N)), N - 1); c.globalAlpha = 1;
        const hy = Y(e.ecg(e.t, ld)), g = c.createRadialGradient(x0 + head, hy, 0, x0 + head, hy, 13); g.addColorStop(0, '#f2fff6'); g.addColorStop(.3, 'rgba(150,255,190,.75)'); g.addColorStop(1, 'rgba(108,245,154,0)'); c.fillStyle = g; c.beginPath(); c.arc(x0 + head, hy, 13, 0, TAU); c.fill(); });
      // the time from beat to beat
      const X = t => x0 + (((t / SEC) % 1 + 1) % 1) * w, qs = e.beats.filter(b => b.q != null && b.q < e.t && b.q > e.t - SEC + .15).map(b => b.q + .035).sort((a, b) => a - b); c.strokeStyle = '#ffd97a'; c.lineWidth = 1.4; c.font = `600 ${Math.round(15 * Math.min(1.5, G.fk || 1))}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const yb = y0 + 17;
      if (!/^(vf|asys|tdp|pmvt)$/.test(e.kind)) qs.forEach((q, i) => { const n = qs[i + 1], a = X(q); c.beginPath(); c.moveTo(a, yb - 7); c.lineTo(a, yb + 7); c.stroke(); if (!n) return; const z = X(n); if (z < a || z - a < 30) return; const s = (n - q).toFixed(2) + ' s', t = c.measureText(s).width + 8, fit = t < z - a - 8; c.beginPath(); c.moveTo(a, yb); if (fit) { c.lineTo((a + z - t) / 2, yb); c.moveTo((a + z + t) / 2, yb); } c.lineTo(z, yb); c.stroke(); if (fit) { c.fillStyle = '#ffe6a8'; c.fillText(s, (a + z) / 2, yb + .5); } });
      c.restore(); });
    L.forEach((ld, j) => { G.text(46, B.y[j] - 8, ld, {fs: 24, w: 800, col: '#c8ffd8', raw: 1}); if (B.g < 1) G.text(46, B.y[j] + 20, 'half size', {fs: 12, w: 600, col: '#9fd8b4', raw: 1}); });
    const v = p.vit || {};
    G.readout(30, 450, 940, [[`HR ${v.hr ?? '--'}   BP ${v.sbp ?? '--'}/${v.dbp ?? '--'}   SpO₂ ${v.spo2 ?? '--'}%   CVP ${v.cvp ?? '--'}   PAOP ${v.paop ?? '--'}`, '#e6eef4'], [`CI ${v.ci ?? '--'}   ${v.svr === '' ? '' : 'SVR ' + (v.svr ?? '--') + '   '}SvO₂ ${v.svo2 ?? '--'}%   ${p.sub || ''}`, '#cfe0ec']], 17);
    G.title(p.title || 'EKG and numbers');
  };
  // ---------------------------------------------------------------- treatment animations
  A.tx_pci = (G, p) => {
    G.bg('#1c1214', '#070405');
    const c = G.ctx, y = 300, r = 70, w1 = G.k(.3, 2), b = G.k(2.2, 3.4) * (1 - G.k(4.2, 4.8)), st = G.k(2.6, 3.4), fl = G.k(4.5, 6);
    G.tube(40, 960, y, r, {wall: '#c06060', lum: '#3a0c12', wt: 18});
    c.fillStyle = '#e8d090'; G.blobPath(500, y - r + 30, 180, 50, 3, .1); c.fill();
    c.fillStyle = `rgba(110,10,20,${.9 * (1 - G.k(2.2, 3.4))})`; G.blobPath(500, y + 5, 110, r - 10, 5, .2); c.fill();
    // wire then balloon then stent
    c.strokeStyle = '#e8eef5'; c.lineWidth = 3; c.beginPath(); c.moveTo(40, y); c.lineTo(40 + 900 * w1, y); c.stroke();
    if (b > 0) { c.fillStyle = 'rgba(190,230,255,.7)'; c.beginPath(); c.ellipse(500, y, 140, (r - 8) * b + 6, 0, 0, TAU); c.fill(); }
    if (st > 0) { c.strokeStyle = '#c8d4de'; c.lineWidth = 3; const rr = 10 + (r - 14) * st; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(380 + i * 22, y - rr); c.lineTo(392 + i * 22, y + rr); c.moveTo(392 + i * 22, y - rr); c.lineTo(380 + i * 22, y + rr); c.stroke(); } }
    G.flow(Math.round(2 + 14 * fl), 4, u => [40 + u * 920, y + Math.sin(u * 30) * 30], .2, (x, yy, i) => G.rbc(x, yy, 13, i));
    c.fillStyle = G.mix('#e0d0c0', '#b03a3a', fl); c.fillRect(720, 440, 240, 120); G.text(840, 500, fl > .5 ? 'Flow back: muscle saved' : 'Downstream muscle', {fs: 14, col: '#20101a', w: 700});
    if (G.lab) { lbl(G, 120, y, 'Catheter from the radial (wrist) or femoral artery', 220, 110, G.k(.3, 1)); if (b > .3) lbl(G, 500, y, 'Balloon crushes the clot and plaque', 500, 520); if (st > .5 && b < .3) lbl(G, 500, y - r + 10, 'Drug-eluting stent holds it open', 500, 120); }
    G.title(p.title || 'Primary PCI: wire across the blockage, balloon, then a stent; TIMI 3 flow restores oxygen to the muscle');
  };
  A.tx_lysis = (G, p) => {
    G.bg('#1c1214', '#070405');
    const c = G.ctx, f = G.k(.8, 6);
    { const c = G.ctx; G.tissue(0, 0, 1000, 600, '#7a4648', 6, 110, .5); G.pipe([[-40, 300], [1040, 300]], 130, '#d08a80', '#4a0c16'); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = 20 + i * 70, y = 300 + s * (130 + 3); c.fillStyle = '#f4c6b8'; c.beginPath(); c.ellipse(x, y, 34, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#6a3c8e'; c.beginPath(); c.ellipse(x, y, 10, 4, 0, 0, TAU); c.fill(); } }
    G.clot(500, 300, 190, 128, 1 - .9 * f, 4); if (f > .1) G.flow(16, 11, u => [520 + u * 460, 300 + Math.sin(u * 17) * 90], .2, (x, y, i) => { c.strokeStyle = 'rgba(255,240,214,.8)'; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 9, i, i + 2.2); c.stroke(); });
    G.flow(16, 7, u => [60 + u * 440 * (1 - .2 * f), 300 + Math.sin(u * 12) * 60], .15, (x, y) => G.mol(x, y, 13, '#ffd34a', x * .02));
    G.flow(Math.round(2 + 14 * f), 2, u => [40 + u * 920, 300 + Math.sin(u * 20) * 60], .15, (x, y, i) => G.rbc(x, y, 16, i));
    if (G.lab) lbl(G, 300, 300, 'tPA activates plasmin, which cuts fibrin strands', 300, 470, G.k(.5, 1.5));
    G.title(p.title || 'Thrombolysis: tenecteplase or alteplase dissolves the fibrin in the clot (works best in the first 3 hours; bleeding risk)');
  };
  A.tx_antiplt = (G, p) => {
    G.bg('#1c1214', '#070405');
    const f = G.k(.5, 5);
    { const c = G.ctx; G.tissue(0, 0, 1000, 600, '#7a4648', 6, 110, .5); G.pipe([[-40, 300], [1040, 300]], 150, '#d08a80', '#4a0c16'); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const x = 20 + i * 70, y = 300 + s * (150 + 3); c.fillStyle = '#f4c6b8'; c.beginPath(); c.ellipse(x, y, 34, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#6a3c8e'; c.beginPath(); c.ellipse(x, y, 10, 4, 0, 0, TAU); c.fill(); } } { const c = G.ctx; G.blobPath(500, 442, 190, 34, 3, .16); c.fillStyle = '#e6cf8e'; c.fill(); G.clot(500, 398, 130, 46, 1 - .45 * f); }
    G.swarm(26, 3, 320, 190, 360, 190, (x, y, i) => G.platelet(x, y, 13, i / 26 < f ? 0 : 1), 6);
    G.flow(10, 4, u => [60 + u * 300, 220 + u * 60], .2, (x, y, i) => G.mol(x, y, 13, i % 2 ? '#5fd0ff' : '#ffd34a', i + x * .02));
    G.flow(12, 2, u => [40 + u * 920, 300 + Math.sin(u * 20) * 110], .15, (x, y, i) => G.rbc(x, y, 16, i));
    G.title(p.title || 'Antiplatelets and heparin: aspirin blocks thromboxane, P2Y12 inhibitors block ADP signaling, heparin stops thrombin: the clot stops growing');
  };
  // the moment of the shock and the first beat after it, kept for one round of the picture
  const RD = new Map(), roundOf = (G, per) => { const n = Math.floor(G.lt / per), t = G.lt - n * per; let q = RD.get(G.scene); if (!q || q.n !== n || t < q.t - .05) { if (RD.size > 20) RD.clear(); RD.set(G.scene, q = {n}); } q.t = t; return q; };
  const firstBeat = (e, t, t0) => { const L = e.beats.map(b => t + (b.aspike ?? b.p ?? b.q ?? 1e9) - .04 - e.t).filter(v => v >= t0 && v < 1e6); return L.length ? Math.min(...L) : null; };   // on the clock of the picture
  const SPOTV = {arvc: 'rv', sarcoid: 'sept'};
  A.tx_shock = (G, p) => {
    G.bg('#16151a', '#050506');
    const c = G.ctx, per = 9, R = roundOf(G, per), t = R.t, base = own(G, p.id), run = e => e && /^(af|flutter|svt|vt|vf|tdp|pmvt)$/.test(e.kind), e0 = run(base) ? base : p.ti > 0 ? own(G, p.id, p.ti - 1) : null, e1 = p.ti != null ? own(G, p.id, p.ti) : null, live = run(e0) && e1, back = live && run(e1);
    if (live && R.ts == null && t > 1.2) { const q = p.sync ? e0.beats.filter(b => b.q != null).map(b => t + b.q - e0.t).filter(v => v >= Math.max(1.5, t - .02)).sort((a, b) => a - b)[0] : 1.7; R.ts = Math.min(2.8, (q ?? 1.7) + (p.sync ? .03 : 0)); }   // a timed shock lands on an R wave
    const ts = live ? R.ts ?? 1e3 : 2.2, after = t > ts, zap = after && t < ts + .22; if (live && after && R.tb == null) R.tb = back ? ts + 1.1 : firstBeat(e1, t, Math.max(ts + .9, t - .02)); const tb = R.tb ?? 1e3, quiet = after && t < tb;
    const from = p.from === 'af' ? 'af' : p.from === 'flutter' ? 'flutter' : p.from === 'svt' ? 'avnrt' : p.from === 'vt' ? 'vt' : 'vf', spot = live && e0.kind === 'vt' ? SPOTV[p.id] || 'lv' : null, leads = live && e1.rhythm === 'ddd' ? 'av' : null;
    const E = ep4(G, live ? !after ? {eng: e0, spot, leads} : quiet && back ? {mode: 'asys'} : {eng: e1, mute: quiet, spot, leads, blk: leads ? 'chb' : null} : after ? {mode: 'nsr', hr: 80} : {mode: from}), ap = p.id === 'ecpr' || p.id === 'fontan', pad = (x, y, r, w, h, a = 1, dash) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); if (dash) { c.setLineDash([12, 9]); c.lineWidth = 5; c.strokeStyle = '#f0c070'; c.stroke(); } else { c.fillStyle = '#e8eef2'; c.fill(); c.beginPath(); c.roundRect(-w / 2 + 14, -h / 2 + 16, w - 28, h - 32, 12); c.fillStyle = '#e0a23c'; c.fill(); } c.restore(); };
    if (ap) { const m = [(E.lv[0] + E.rv[0]) / 2, (E.lv[1] + E.rv[1]) / 2 - 20]; pad(m[0] + 46, m[1] - 34, .06, 190, 236, .8, 1); pad(m[0], m[1], -.06, 150, 190, .42); R.m = m; } else { pad(70, 116, -.2, 116, 156); pad(540, 500, .15, 116, 156); }
    if (zap) { if (!ap) for (let b = 0; b < 3; b++) { c.strokeStyle = ['rgba(120,190,255,.5)', '#bfe4ff', '#ffffff'][b]; c.lineWidth = [22, 9, 3][b]; c.beginPath(); c.moveTo(90, 150); for (let i = 1; i <= 9; i++) c.lineTo(90 + 430 * i / 9, 150 + 330 * i / 9 + (i < 9 ? (i % 2 ? 34 : -34) : 0)); c.stroke(); } G.glow(...(ap ? R.m : [E.av[0], E.av[1] + 60]), 330, '#fff6d0', .9); }
    if (G.lab) { if (ap) { lbl(G, R.m[0], R.m[1] + 60, 'Front pad: over the heart', 150, 566); lbl(G, R.m[0] + 134, R.m[1] - 130, 'Back pad: behind the heart', 560, 150); } else lbl(G, 70, 160, 'Pad: right of the breastbone', 150, 560);
      if (!ap || after) lbl(G, E.av[0], E.av[1], !after ? 'Before the shock' : quiet ? 'All cells rest at once' : back ? 'The artery is still blocked: fibrillation comes back' : leads ? 'The pacemaker follows the sinus node again' : live && e1.mods.delta ? 'Sinus node leads again; the pathway is still there' : 'All cells rest at once, then the sinus node takes over', 570, 330); }
    if (live) { const na = t - ts, lead = caseLead(p.id), segs = after ? [{e: e0, a: 99, z: na}, {e: null, a: na, z: Math.max(0, t - tb)}, ...(t > tb ? [{e: e1, a: t - tb, z: 0, f: .09}] : [])] : [{e: e0, a: 99, z: 0}]; liveStrip(G, 630, 90, 355, 170, segs, !after ? (e0.rhythm === 'preaf' ? 'Before: wide, uneven' : 'Before') : quiet ? 'Shock: everything stops' : 'After: ' + sayR(e1), {zap: after ? na : null, sync: p.sync && !after, lead, base: /^(vf|tdp|pmvt)$/.test(e0.kind) ? .6 : lead !== 'II' ? .62 : .7, amp: /^(vf|tdp|pmvt)$/.test(e0.kind) ? .28 : lead === 'II' ? .42 : .36}); }
    else if (!after && from === 'vf') G.screen(630, 90, 355, 170, ecgFn(p.from === 'tdp' ? 'tdp' : 'vf', 200, G), 'Before'); else G.ecg(630, 90, 355, 170, after ? E.beats.filter(b => b.t > G.t - t + 3.1) : E.beats, after ? 'After: normal beats' : 'Before', from === 'af' && !after ? 1 : 0);
    if (p.sync) G.text(808, 288, 'SYNC: the shock lands on the R wave', {fs: 16, col: '#ffd34a', ln: 1, box: [632, 268, 984, 306]}); G.text(808, p.sync ? 330 : 300, p.j || '200 J biphasic', {fs: 20, w: 700, col: '#e6eef4'});
    G.title(p.title || (p.sync ? 'Synchronized cardioversion: the shock is timed to the QRS so it never lands on the vulnerable T wave' : 'Defibrillation: a big current depolarizes the whole heart at once, so organized rhythm can restart'));
  };
  // compressions and shock with the patient on the belly: where the hands and the pads go
  A.tx_prone = (G, p) => {
    G.bg('#16151a', '#050506');
    const c = G.ctx, t = G.lt % 9, zap = t > 6 && t < 6.25, after = t > 6, b = t < 5.6 ? Math.max(0, Math.sin(G.t * TAU * 1.83)) : 0, dy = 13 * b, X = 262, Y = 376;
    c.save(); if (zap) c.translate(0, -6); CaseWalk.bed(G, 452, 470, 1.2, {posture: 'prone', o2: 'ett', rr: 10, spo2: 80}); c.restore();
    // drape with the open wound, below the hands
    c.fillStyle = '#2f7f78'; c.beginPath(); c.moveTo(322, 366); c.quadraticCurveTo(400, 356, 470, 376); c.lineTo(474, 436); c.lineTo(326, 436); c.closePath(); c.fill(); c.fillStyle = '#7a1c22'; c.beginPath(); c.ellipse(394, 366, 44, 9, .03, 0, TAU); c.fill(); c.strokeStyle = '#d9808a'; c.lineWidth = 3; c.stroke();
    // pads: one under each armpit; the near one is seen
    for (const [x, y] of [[236, 408]]) { c.save(); c.translate(x, y); c.rotate(-.06); c.beginPath(); c.roundRect(-34, -24, 68, 46, 10); c.fillStyle = '#e8eef2'; c.fill(); c.beginPath(); c.roundRect(-26, -17, 52, 32, 7); c.fillStyle = '#e0a23c'; c.fill(); c.restore(); }
    // two arms from above, the heel of the hand on the spine
    c.lineCap = 'round'; c.lineJoin = 'round'; if (t < 5.6) for (const [s, q] of [[-1, '#c98f70'], [1, '#e0a888']]) { c.strokeStyle = '#3f6f9a'; c.lineWidth = 48; c.beginPath(); c.moveTo(X + s * 78, 40 + dy); c.lineTo(X + s * 48, 150 + dy); c.stroke(); c.strokeStyle = q; c.lineWidth = 33; c.beginPath(); c.moveTo(X + s * 44, 166 + dy); c.lineTo(X + s * 7, Y - 32 + dy); c.stroke(); } if (t < 5.6) { c.fillStyle = '#e0a888'; c.beginPath(); c.roundRect(X - 46, Y - 34 + dy, 92, 30, 14); c.fill(); c.strokeStyle = '#a86f54'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X - 40, Y - 27 + i * 8 + dy); c.lineTo(X - 14, Y - 27 + i * 8 + dy); c.stroke(); } G.arrow(X - 110, 250, X - 110, 320, '#7fe8a0', 9); }
    if (zap) G.glow(X, 400, 240, '#fff6d0', .9);
    if (G.lab) { if (t < 5.6) lbl(G, X + 24, Y - 14, 'On the spine, at the lower tips of the shoulder blades', 680, 262, G.k(.3, 1)); lbl(G, 236, 410, 'One pad under each armpit', 150, 566, G.k(1, 2)); lbl(G, 400, 366, 'Open wound: hands stay above it', 640, 566, G.k(1.6, 2.6)); }
    G.ecg ? (after ? G.ecg(660, 70, 325, 130, ep4(G, {mode: 'nsr', hr: 80}).beats.filter(q => q.t > G.t - t + 6.8), 'After the shock') : G.screen(660, 70, 325, 130, ecgFn('vf', 200, G), 'Before')) : 0;
    G.title(p.title || 'Arrest on the belly: compressions and shock start at once, in this position');
  };
  A.tx_pace = (G, p) => {
    G.bg('#1b1116', '#050305');
    const c = G.ctx, k = p.kind || 'tv', over = p.id === 'tdp', wait = p.id === 'carsinus', e = over ? own(G, p.id, p.ti, {id: undefined, rhythm: 'vpace', hr: 96}) : p.ti != null ? own(G, p.id, p.ti) : null, r = e ? e.rhythm : 'vpace', atr = r === 'apace', epi = p.id === 'cabg';
    const E = ep4(G, e ? {eng: e, leads: epi ? 'e' : atr || wait || r === 'ddd' ? 'av' : 'v', blk: /^(chb|mob2|tavrchb|oversense|pacefail|devinfect|icimyo)$/.test(p.id) ? 'chb' : null} : {mode: 'pace', hr: 70});
    if (k === 'tc') for (const [x, y, r] of [[78, 110, -.15], [520, 520, .12]]) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.roundRect(-62, -46, 124, 92, 16); c.fillStyle = '#e6edf2'; c.fill(); c.beginPath(); c.roundRect(-50, -35, 100, 70, 10); c.fillStyle = '#9fb4c2'; c.fill(); c.restore(); }
    if (k === 'ppm') { c.beginPath(); c.roundRect(24, 56, 128, 92, 34); c.fillStyle = '#c3ccd4'; c.fill(); c.strokeStyle = '#7e8b96'; c.lineWidth = 3; c.stroke(); G.text(88, 102, 'Pacemaker', {fs: 16, w: 700, col: '#1c2730', raw: 1}); }
    if (G.lab) { if (epi) { lbl(G, E.epiA[0], E.epiA[1], 'Wire on the right atrium', 110, 90); lbl(G, E.epi[0], E.epi[1], 'Wire on the right ventricle', 130, 566); } else { if (atr || wait) lbl(G, E.atip[0], E.atip[1], 'Lead tip in the right atrium', 120, 470); lbl(G, E.tip[0], E.tip[1], 'Lead tip in the right ventricle', 130, 566); } lbl(G, E.lv[0], E.lv[1], atr || wait ? 'Down the normal wiring: narrow QRS' : 'The wave spreads muscle to muscle: wide QRS', G.clean || !p.v0 ? 575 : 440, G.clean || !p.v0 ? 500 : 568); }
    if (e) liveStrip(G, 610, 90, 375, 190, e, wait ? 'His own beats: the pacemaker waits' : sayR(e), {pps: 95}); else G.ecg(610, 90, 375, 190, E.beats, 'A spike, then a wide beat');
    G.readout(610, G.clean || !p.v0 ? 330 : 462, 375, atr ? [['The spike wakes the atrium, the AV node does the rest', '#ffd34a'], ['If a beat does not come down in time, the second wire helps', '#cfe0ec'], ['No more long pauses: now metoprolol is safe', '#cfe0ec']] : wait ? [['It watches every beat and stays silent', '#ffd34a'], ['When his sinus node pauses, it fires within about a second', '#cfe0ec'], ['So the 5-second pause cannot happen again', '#cfe0ec']] : epi ? [['Two wires sewn on the heart: first the atria, then the ventricles', '#ffd34a'], ['The atria still fill the ventricles before each beat', '#cfe0ec'], ['Check a pulse with every wide QRS', '#cfe0ec']] : over ? [['96 paced beats a minute: no long pause, so the QT stays shorter', '#ffd34a'], ['Torsades starts after a pause', '#cfe0ec'], ['Check a pulse with every wide QRS', '#cfe0ec']] : [[k === 'tc' ? 'Pads: raise mA until every spike gives a QRS' : 'Lead tip in the RV: low threshold (<1 V)', '#ffd34a'], ['Electrical capture: wide QRS after each spike', '#cfe0ec'], [e && e.mods.prate ? 'P waves march on by themselves: the block is still there' : 'Mechanical capture: check a femoral pulse', '#cfe0ec']], 15);
    G.title(p.title || (k === 'tc' ? 'Transcutaneous pacing: a bridge; painful, so give analgesia and sedation' : atr ? 'Pacing the atrium: a spike replaces the tired sinus node, and the beat goes down the normal way' : 'Pacing: a small electrical pulse at the lead tip starts each beat'));
  };
  A.tx_adenosine = (G, p) => {
    G.bg('#1b1116', '#050305');
    const e0 = own(G, p.id), e1 = p.ti != null ? own(G, p.id, p.ti) : null, live = e0 && e0.kind === 'svt' && e1, per = live ? 9 : 8, R = roundOf(G, per), t = R.t, side = p.id === 'ebstein' ? 'r' : 'l', wp = live && e0.mods.avrt;
    if (live && R.ts == null && t > 1.4) { const q = e0.beats.filter(b => b.q != null).map(b => t + b.q - e0.t).filter(v => v >= Math.max(1.9, t)).sort((a, b) => a - b)[0]; R.ts = Math.min(2.8, (q ?? 1.95) - .05); }   // the loop stops just before its next beat
    const ts = live ? R.ts ?? 1e3 : 2.5; if (live && t > ts && R.tb == null) R.tb = firstBeat(e1, t, Math.max(ts + 1.8, t - .02)); const tb = live ? R.tb ?? 1e3 : 4.3, on = t < ts, gap = !on && t < tb, path = wp ? side : null;
    const E = ep4(G, live ? on ? {eng: e0, path} : gap ? {eng: e0, path, stopped: true} : {eng: e1, path} : on ? {mode: 'avnrt'} : gap ? {mode: 'avnrt', stopped: true} : {mode: 'nsr', hr: 80}); let bs;
    if (!live) { const s0 = G.lt - t; if (A._ad !== s0 || t < 2.5) { if (A._ad !== s0) { A._ad = s0; A._ab = []; } } for (const b of E.beats) if (!A._ab.some(q => Math.abs(q.t - b.t) < .001)) A._ab.push(b); const T0 = G.t - t; bs = A._ab.filter(b => G.t - b.t < 8 && (b.t < T0 + 2.5 || b.t > T0 + 4.3)); }
    if (on) G.flow(9, 3, u => G.along([[E.sa[0] - 40, 60], [E.sa[0] + 30, 190], E.av], u), .5, (x, y) => G.dot(x, y, 6, '#7fd8ff', 8));
    if (G.lab) { lbl(G, E.av[0], E.av[1], on ? wp ? 'AV node: the way down' : 'Loop inside the AV node' : gap ? 'AV node blocked for a few seconds' : 'Sinus node is back in charge', 560, 500); if (wp) lbl(G, E.acc[0], E.acc[1], on ? 'Extra pathway: the way back up' : gap ? 'Nothing comes back up: the loop is cut' : 'Part of each beat takes the pathway: delta wave', side === 'r' ? 130 : 575, side === 'r' ? 566 : 330); }
    const N = on ? `Fast rhythm${live ? ': ' + Math.round(e0.hr) + ' a minute' : ''}` : gap ? 'A pause of a few seconds' : live ? sayR(e1) : 'Normal rhythm again', lead = caseLead(p.id);
    if (live) liveStrip(G, 610, 90, 375, 190, on ? e0 : [{e: e0, a: 99, z: t - ts}, {e: null, a: t - ts, z: gap ? 0 : t - tb}, ...(gap ? [] : [{e: e1, a: t - tb, z: 0, f: .09}])], N, {lead, amp: lead === 'II' ? .42 : .34, base: lead === 'II' ? .7 : .6}); else G.ecg(610, 90, 375, 190, bs, N);
    G.readout(610, 330, 375, [['6 mg rapid push + 20 mL flush (12 mg if needed)', '#ffd34a'], ['Warn the patient: a few seconds of awful feeling', '#cfe0ec'], [wp ? 'Have a defibrillator ready: it can set off atrial fibrillation' : 'Run a strip: it also unmasks flutter waves', '#cfe0ec']], 15);
    G.title(p.title || (wp ? 'Adenosine (or a vagal maneuver) blocks the AV node for a moment: the loop over the extra pathway loses its way down and stops' : 'Adenosine (or a vagal maneuver) blocks the AV node for a moment; a circuit that needs the node breaks and sinus rhythm returns'));
  };
  // a transplanted heart: the vagus was cut at the operation, so atropine finds nothing to block and the rate stays where it was
  const noNerve = (G, p) => {
    const e = own(G, p.id, p.ti), E = ep4(G, {eng: e}), c = G.ctx, n = Math.round(e.hr), N = [[16, 130], [70, 96], [124, 110], [162, 132]], M = [[E.sa[0] - 22, E.sa[1] - 14], [E.sa[0] - 6, E.sa[1] - 2], [(E.sa[0] + E.av[0]) / 2, (E.sa[1] + E.av[1]) / 2 - 20], [E.av[0] - 12, E.av[1] - 6]];
    c.lineCap = c.lineJoin = 'round'; for (const [B, a] of [[N, 1], [M, .55]]) { c.save(); c.globalAlpha *= a; for (const [lw, col] of [[13, 'rgba(30,20,8,.85)'], [8, '#e8cf7a'], [2.5, '#fff3c0']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(...B[0]); for (let i = 1; i < B.length - 1; i++) c.quadraticCurveTo(...B[i], ...(i === B.length - 2 ? B[i + 1] : [(B[i][0] + B[i + 1][0]) / 2, (B[i][1] + B[i + 1][1]) / 2])); c.stroke(); } c.restore(); }
    for (let i = -2; i < 3; i++) { c.strokeStyle = '#f4dc92'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(162, 132); c.quadraticCurveTo(172, 134 + i * 4, 180 + Math.abs(i) * -2, 136 + i * 8); c.stroke(); }   // the cut end, frayed
    G.flow(5, 3, u => G.along(N, u), .3, (x, y) => G.glow(x, y, 20, '#fff6b0', .8)); G.flow(12, 5, u => [40 + 420 * u, 560 - 210 * u + 26 * Math.sin(u * 8)], .14, (x, y) => G.dot(x, y, 7, '#c79bff', 8));
    if (G.lab) { lbl(G, 150, 126, 'Vagus nerve: cut at the operation', 180, 40); lbl(G, E.sa[0], E.sa[1], 'His new sinus node: no nerve reaches it', 150, 470); lbl(G, 250, 436, 'Atropine: nothing here to block', 200, 566); }
    liveStrip(G, 610, 90, 375, 180, e, 'Heart rate ' + n + ': no change');
    G.text(797, 320, 'Atropine only speeds the heart by blocking the vagus. Without a vagus nothing happens.', {fs: 17, col: '#ffd7a8', ln: 3, box: [610, 280, 985, 386]});
    G.title(p.title || `Atropine in a transplanted heart: the rate stays ${n}, because the vagus nerve was cut`);
  };
  A.tx_ratectl = (G, p) => {
    G.bg('#1b1116', '#050305');
    if (p.id === 'transplant' && p.ti != null && own(G, p.id, p.ti)) return noNerve(G, p); const k = p.kind || 'bb', f = G.k(.5, 6), slow = k === 'atropine', trig = k === 'trig', ha = p.v0?.hr > 0 ? p.v0.hr : 150, hb = p.v?.hr > 0 ? p.v.hr : 88, hr = trig ? (p.hr0 || 64) + ((p.hr1 || 56) - (p.hr0 || 64)) * f : slow ? 42 + 38 * f : ha + (hb - ha) * f, af = !slow && (p.pat || 'af') === 'af', E = ep4(G, {mode: af ? 'af' : 'nsr', hr}), col = slow ? '#c79bff' : k === 'ccb' ? '#8fef8a' : '#7fd8ff';
    G.flow(14, 3, u => G.along([[30, 90], [130, 150], [E.sa[0] + 40, E.sa[1] + 20], [E.av[0], E.av[1] - 8]], u), .16, (x, y) => G.dot(x, y, 7, col, 8)); G.glow(E.av[0], E.av[1], 80, col, .5 * f);
    if (G.lab) { if (trig) lbl(G, E.sa[0], E.sa[1], 'Sinus node: an epinephrine surge no longer whips it up', 200, 560); else lbl(G, E.av[0], E.av[1], slow ? 'AV node: passes beats faster' : 'AV node: passes fewer beats', p.v0 ? 300 : 570, p.v0 ? 576 : 330); if (slow) lbl(G, E.sa[0], E.sa[1], 'Sinus node speeds up', 110, 560); }
    if (trig) G.screen(610, 90, 375, 180, ecgFn(p.ecg || 'longqt', hr, G), 'Sinus rhythm ' + Math.round(hr) + (p.scr ?? ': the QT stays long')); else G.ecg(610, 90, 375, 180, E.beats, 'Heart rate ' + Math.round(hr), af ? 1 : 0);
    G.text(797, 420, trig ? p.say || 'Nadolol covers the beta receptors, so a fright, a loud noise or exercise cannot set off the early beat that starts torsades' : slow ? 'Atropine blocks the vagus (M2) at the SA and AV nodes' : k === 'ccb' ? 'Diltiazem blocks L-type Ca²⁺ channels in the AV node' : 'Beta-blocker blocks beta-1 receptors on the nodes', {fs: 17, col: '#ffd7a8', box: p.v0 ? [610, 278, 985, 386] : [610, 370, 985, 480]});
    G.title(p.title || (trig ? 'Beta-blocker in long QT: it does not shorten the QT, it blunts the epinephrine surge that triggers torsades' : slow ? 'Atropine speeds the sinus node and AV conduction (useless in a denervated transplant heart or block below the node)' : (p.v && p.v0 && p.v.ci < p.v0.ci ? 'Rate control: slowing the AV node gives the ventricles time to fill; the output settles from its driven high toward normal' : 'Rate control: slowing the AV node gives the ventricles time to fill, so output rises even though the rate falls')));
  };
  A.tx_antiarr = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'amio', f = G.k(.5, 5);
    
    sarc(G, 4, {y: 250, x0: 90, w: 430, ch: () => ({col: k === 'mag' ? '#9aff7a' : '#c08aff', open: .9 - .5 * f})}); G.swarm(14, 5, 40, 310, 540, 130, (x, y) => G.ion(x, y, 'K⁺', '#c08aff', 13)); { const c = G.ctx; c.fillStyle = 'rgba(5,10,14,.9)'; c.beginPath(); c.roundRect(606, 100, 376, 260, 12); c.fill(); }
    G.flow(10, 3, u => [80 + u * 480, 120 + Math.sin(u * 9) * 30], .14, (x, y) => k === 'mag' ? G.ion(x, y, 'Mg²⁺', '#9aff7a', 16) : G.mol(x, y, 15, '#ff9ad0', x * .02));
    const ap = u => u < .05 ? u / .05 : u < .45 + .1 * f * (k === 'amio' ? 1 : 0) ? .85 : u < .6 + .1 * f ? .85 * (1 - (u - .45) / .15) : 0;
    G.wave(622, 300, 344, 160, ap, '#ffe066', 3); G.text(785, 330, 'Action potential', {fs: 13, col: '#ffe9a0'});
    G.text(330, 500, k === 'mag' ? 'Magnesium stabilizes the membrane and stops afterdepolarizations' : 'Amiodarone blocks K⁺ (and Na⁺, Ca²⁺, beta): longer refractory period', {fs: 15, col: '#ffd7a8'});
    G.title(p.title || (k === 'mag' ? (p.cid && !/^(tdp|lqt|pmvt)/.test(p.cid) ? 'Magnesium: a low level keeps heart cells irritable, so it is replaced along with potassium' : 'Magnesium 2 g IV: first-line for torsades whatever the Mg level') : 'Antiarrhythmics make the muscle refractory for longer, so a re-entry wave runs into tissue that cannot fire'));
  };
  A.tx_inotrope = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 5);
    heart4(G, 330, 340, .8, {dil: [.05, .08, .15, .3 - .15 * f], kin: .3 + .6 * f, rate: 95, flow: .5 + .5 * f});
    G.readout(640, 150, 340, [[p.drug || 'Dobutamine / milrinone', '#ffd34a'], ['More calcium in the cell each beat: stronger squeeze', '#cfe0ec'], ['Cardiac output rises, filling pressures fall', '#cfe0ec'], ['Cost: more O₂ demand, arrhythmias, low BP (milrinone)', '#ff9a8a']], 14);
    G.bar(700, 380, 40, 150, .3 + .5 * f, '#5fe08a', 'CI'); G.bar(780, 380, 40, 150, .8 - .4 * f, '#ff9a6a', 'PAOP');
    G.title(p.title || 'Inotropes: beta-1 stimulation (dobutamine) or PDE-3 inhibition (milrinone) raises cAMP and the strength of each beat');
  };
  A.tx_vasodil = (G, p) => {
    G.bg('#1a1418', '#08060a');
    const f = G.k(1, 5); G.tissue(0, 0, 1000, 600, '#5c2c36', 6, 240, .45); G.artery(300, 318, 205, .95 - .95 * f, {cells: 16});
    G.flow(12, 4, u => [560 - u * 60 * f - u * 40, 90 + u * 200], .22, (x, y) => G.dot(x, y, 6, '#8fd8ff', 7)); if (G.lab) lbl(G, 300 + 150, 318, 'Muscle cells let go', 500, 560);
    const VD = [[p.drug || 'Nitroglycerin', '#ffd34a'], [p.l1 || 'It releases NO, and the vessel muscle lets go', '#cfe0ec'],
      [p.l2 || 'Veins widen first: less blood comes back', '#cfe0ec'],
      [p.l3 || 'Then the arteries: less for the LV to push against', '#cfe0ec']];
    G.readout(600, 150, 380, G.clean ? VD.slice(0, 3) : VD, 14);   // a phone shows three, so the fourth line is never cut
    if (!p.v0) G.bar(900, 380, 34, 150, .8 - .35 * f, '#ff9a6a', 'BP');
    G.title(p.title || 'Vasodilators: relax the vessel muscle so the heart pumps against less resistance and the lungs drain');
  };
  A.tx_pericardio = (G, p) => {
    G.bg('#16141a', '#060508');
    const c = G.ctx, u = G.k(.3, 2), dr = G.k(2.2, 6);
    heart4(G, 330, 330, .78, {eff: 1 - dr, col: 1 - dr, rate: 120 - 30 * dr, flow: .5 + .5 * dr});
    c.strokeStyle = '#c8d4de'; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 600); c.lineTo(560 - 110 * u, 600 - 100 * u); c.stroke(); if (u > .9) G.glow(450, 500, 30 * dr + 10, '#e8d070', .5);
    c.fillStyle = 'rgba(230,200,120,.85)'; c.fillRect(760, 420 - 120 * dr, 90, 120 * dr + 20); c.strokeStyle = '#8aa0b0'; c.strokeRect(760, 300, 90, 140); G.text(805, 460, 'Drained', {fs: 13});
    if (G.lab) lbl(G, 560 - 110 * u, 600 - 100 * u, 'Needle from below the xiphoid toward the left shoulder, under echo: tip stops in the fluid, not the muscle', 330, 100, G.k(.5, 1.5));
    G.title(p.title || 'Pericardiocentesis: removing even 50–100 mL drops the pressure in the sac and the right heart fills again');
  };
  A.tx_sacquiet = (G, p) => {                                                        // pericarditis: the two layers calm down
    G.bg('#1a1418', '#060407');
    const c = G.ctx, f = G.k(.8, 5.5), X0 = 40, X1 = 960, CY = 330, BOW = 30,
      base = x => CY + BOW * Math.pow((x - (X0 + X1) / 2) / ((X1 - X0) / 2), 2),
      sk = 26, gap = 54 - 30 * f, pt = 46, ang = 1 - f,
      band = (lo, hi, fill, line) => { c.beginPath();
        for (let x = X0; x <= X1 + 4; x += 6) { const y = base(x) + lo(x); x === X0 ? c.moveTo(x, y) : c.lineTo(x, y); }
        for (let x = X1 + 4; x >= X0; x -= 6) c.lineTo(x, base(x) + hi(x));
        c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 1.8; c.stroke(); } },
      rough = x => ang * 4 * (Math.sin(x * .09 + 1.3) * .6 + Math.sin(x * .23) * .4);
    band(() => 0, () => 300, '#8c2733', null);                                       // the muscle
    c.save(); band(() => 0, () => 300, null, null); c.clip();
    c.strokeStyle = 'rgba(255,186,176,.16)'; c.lineWidth = 2;
    for (let j = 1; j <= 7; j++) { c.beginPath(); for (let x = X0 - 10; x <= X1 + 10; x += 10) { const y = base(x) + j * 34 + Math.sin(x * .04 + j) * 4; x === X0 - 10 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    c.restore();
    band(x => -sk - gap, x => -sk, '#24323c', null);                                  // the gap and its fluid
    band(x => -sk - gap, x => -sk, `rgba(180,224,242,${.34 - .12 * f})`, null);
    band(x => -sk + rough(x), () => 0, G.mix('#f0e2cf', '#d05a52', ang * .72), 'rgba(255,240,221,.5)');     // the thin inner skin
    band(x => -sk - gap - pt, x => -sk - gap - rough(x), G.mix('#ddcdbd', '#d05a52', ang * .6), 'rgba(255,240,221,.45)');   // the outer sac
    for (let i = 0; i < 11; i++) { const x = X0 + 60 + i * (X1 - X0 - 120) / 10, yb = base(x) - sk, yt = base(x) - sk - gap;  // fibrin, breaking down
      if (ang < .12) continue; c.strokeStyle = `rgba(244,227,207,${.85 * ang})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, yb);
      for (let k = 1; k <= 4; k++) c.lineTo(x + (k % 2 ? 7 : -7), yb + (yt - yb) * k / 4); c.stroke(); }
    for (let i = 0; i < 14; i++) { const x = X0 + 30 + i * (X1 - X0 - 60) / 13, y = base(x) - sk - gap - pt - 16 - 10 * ((i * 7) % 5) / 5;   // fat outside
      c.fillStyle = 'rgba(232,206,140,.5)'; c.beginPath(); c.ellipse(x, y, 20, 12, (i % 3) * .4, 0, TAU); c.fill(); }
    { const vx = 300, vy = base(300) + 150;                                           // a white cell that can no longer crawl in
      c.strokeStyle = '#6a1822'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.moveTo(vx - 150, vy); c.lineTo(vx + 150, vy - 10); c.stroke();
      c.strokeStyle = '#3a0a10'; c.lineWidth = 27; c.beginPath(); c.moveTo(vx - 150, vy); c.lineTo(vx + 150, vy - 10); c.stroke();
      c.fillStyle = '#eef4fb'; c.beginPath(); c.arc(vx + 20, vy - 14, 24, 0, TAU); c.fill();
      c.fillStyle = '#9fb4cc'; c.beginPath(); c.arc(vx + 14, vy - 18, 11, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(127,147,171,.9)'; c.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; c.beginPath(); c.moveTo(vx + 20 + Math.cos(a) * 9, vy - 14 + Math.sin(a) * 9); c.lineTo(vx + 20 + Math.cos(a) * 17, vy - 14 + Math.sin(a) * 17); c.stroke(); }
      c.strokeStyle = `rgba(255,122,106,${.4 + .6 * f})`; c.lineWidth = 5;
      c.beginPath(); c.moveTo(vx + 2, vy - 54); c.lineTo(vx + 38, vy - 86); c.moveTo(vx + 38, vy - 54); c.lineTo(vx + 2, vy - 86); c.stroke(); }
    { const px = 690, py = base(690) + 150;                                           // the two medicines
      c.fillStyle = '#f0ece4'; c.beginPath(); c.arc(px, py, 30, 0, TAU); c.fill();
      c.strokeStyle = '#bdb6aa'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(px - 20, py); c.lineTo(px + 20, py); c.stroke();
      G.text(px, py + 52, 'aspirin', {fs: 14, col: '#e8eef4'});
      c.save(); c.translate(px + 120, py); c.rotate(-.35);
      c.fillStyle = '#efe6fb'; c.beginPath(); c.roundRect(-38, -17, 76, 34, 17); c.fill();
      c.save(); c.beginPath(); c.rect(-38, -17, 38, 34); c.clip(); c.fillStyle = '#b98ede'; c.beginPath(); c.roundRect(-38, -17, 76, 34, 17); c.fill(); c.restore();
      c.strokeStyle = 'rgba(70,40,100,.4)'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(-38, -17, 76, 34, 17); c.stroke(); c.restore();
      G.text(px + 120, py + 52, 'colchicine', {fs: 14, col: '#d9bef5'}); }
    if (G.lab) { lbl(G, 560, base(560) - sk - gap / 2, f > .5 ? 'Surfaces pale and smooth again, the fluid shrinking' : 'Red, rough, strands between the layers', 640, 120, G.k(.4, 1.4));
      lbl(G, 320, base(320) + 136, 'Colchicine jams the scaffolding a white cell needs to crawl', 230, 560, G.k(1, 2)); }
    G.title(p.title || 'Aspirin quiets what the inflamed surfaces make, colchicine keeps white cells from crawling in: the layers calm down, the strands break up and the fluid shrinks');
  };
  A.tx_mcs = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'iabp', c = G.ctx, ph = (G.t * 80 / 60) % 1, dia = ph > .45;
    heart4(G, 280, 300, .65, {dil: [0, .02, .06, .14], kin: .3, rate: 80, flow: .7});
    if (k === 'iabp') { G.duct([[300, 110], [420, 70], [520, 120], [540, 560]], 30, {wall: '#c87070', lum: '#5a0c14'}); c.fillStyle = 'rgba(190,230,255,.85)'; c.beginPath(); c.ellipse(540, 330, dia ? 24 : 6, 120, 0, 0, TAU); c.fill(); G.text(640, 330, dia ? 'Inflates in diastole: pushes blood to the coronaries' : 'Deflates just before systole: less afterload', {fs: 14, col: '#ffd7a8', al: 'left', ln: 4, box: [610, 240, 992, 420]}); }
    if (k === 'impella') { c.strokeStyle = '#5cff9d'; c.lineWidth = 10; c.beginPath(); c.moveTo(360, 380); c.lineTo(300, 160); c.lineTo(320, 60); c.stroke(); G.flow(10, 2, u => [360 - 60 * u, 380 - 220 * u], .8, (x, y, i) => G.rbc(x, y, 7, i)); G.text(640, 300, 'Pulls blood from the LV, pushes it into the aorta (2.5–5.5 L/min)', {fs: 14, col: '#ffd7a8', al: 'left', ln: 4, box: [610, 220, 992, 400]}); }
    if (k === 'ecmo') A.support(G, {kind: 'ecmo'});
    G.title(p.title || {iabp: 'Intra-aortic balloon pump: counterpulsation raises coronary perfusion and lowers afterload a little', impella: 'Impella: a microaxial pump across the aortic valve unloads the LV and adds forward flow', ecmo: 'VA-ECMO: full heart and lung support while the heart recovers or a decision is made'}[k]);
  };
  A.tx_surgery = (G, p) => {
    G.bg('#16141a', '#060508');
    const f = G.k(.5, 4), k = p.kind || 'valve';
    heart4(G, 330, 330, .82, Object.assign({rate: 80, tags: 1}, k === 'valve' ? {} : k === 'patch' ? {vsd: 1 - f} : k === 'asd' ? (f > .5 ? {occ: 1} : {asd: 1}) : k === 'myxoma' ? {myxoma: f < .5 ? 1 : 0} : k === 'peri' ? {thick: 1 - f} : {}));
    const c = G.ctx; if (k === 'valve' || k === 'tavr') { c.save(); on4(G, .82); c.strokeStyle = '#c8d4de'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(330 + (-10 + i * 6) * .82 + 25, 330 - 165 * .82); c.lineTo(330 + (-4 + i * 6) * .82 + 25, 330 - 135 * .82); c.stroke(); } G.glow(330 + 30 * .82, 330 - 150 * .82, 60 * f, '#c8d4de', .5); c.restore(); }
    const T = {valve: 'Valve replacement or repair: mechanical (lifelong warfarin) or tissue valve; repair keeps the patient\'s own mitral valve', tavr: 'TAVR: a valve on a stent is pushed up from the femoral artery and expanded inside the old one', patch: 'The hole is closed with a patch; the shunt stops', asd: 'A device (two discs) is pushed up from the femoral vein and clamps the hole shut', peri: 'Pericardiectomy: the thick shell is peeled away and the heart can fill again', myxoma: 'The tumor is cut out with its stalk', cabg: 'Bypass grafts carry blood past the blockages', other: 'Definitive repair'};
    G.title(p.title || T[k] || T.valve);
  };
  A.tx_ion = (G, p) => {
    G.bg('#141822', '#05070c');
    const k = p.kind || 'ca', f = G.k(.5, 5), low = p.cid === 'hypoca', say = {fs: 15, col: '#ffd7a8', ln: 2, box: [134, 402, 866, 474]};
    sarc(G, 6, {y: 270, ch: i => ({col: i % 2 ? '#c08aff' : '#ffd34a', open: .6})}); { const c = G.ctx; c.fillStyle = 'rgba(5,10,14,.86)'; c.beginPath(); c.roundRect(120, 398, 760, 186, 12); c.fill(); }
    if (k === 'ca') { G.swarm(Math.round(6 + 20 * f), 3, 80, 90, 840, 120, (x, y) => G.ion(x, y, 'Ca²⁺', '#9aff7a', 16), 8); G.text(500, 428, low ? 'Calcium quiets the nerves and shortens the QT within minutes' : 'Calcium raises the threshold: the membrane is stable again within minutes (does not lower K⁺)', say); }
    if (k === 'insulin') { G.flow(Math.round(4 + 14 * f), 5, u => [200 + u * 300, 120 + u * 260], .2, (x, y) => G.ion(x, y, 'K⁺', '#c08aff', 15)); G.text(500, 428, 'Insulin + dextrose drive K⁺ into cells (Na/K pump): falls 0.5–1.2 in 30–60 min', say); }
    if (k === 'bicarb') { G.swarm(Math.round(6 + 18 * f), 3, 80, 90, 840, 120, (x, y) => G.ion(x, y, 'Na⁺', '#ffd34a', 15), 8); G.text(500, 428, 'Sodium bicarbonate: a sodium load overcomes the channel block and alkalosis frees the channel; QRS narrows', say); }
    if (k === 'k') { G.flow(Math.round(4 + 14 * f), 5, u => [200 + u * 300, 120 + u * 260], .2, (x, y) => G.ion(x, y, 'K⁺', '#c08aff', 15)); G.text(500, 428, 'Replace potassium (10 mEq an hour through an arm vein) and magnesium first', say); }
    if (k === 'digifab') { G.swarm(16, 3, 80, 90, 840, 120, (x, y, i) => { G.mol(x, y, 15, '#ffd34a', x * .02); if (i / 16 < f) G.dot(x + 12, y, 12, '#9fe0ff', 6, .8); }, 8); G.text(500, 428, 'Digoxin-specific antibody fragments bind digoxin and pull it off the Na/K pump', say); }
    if (k === 'hormone') { G.swarm(16, 3, 80, 90, 840, 120, (x, y) => G.mol(x, y, 15, '#c9a0ff', x * .02), 8); G.text(500, 428, p.sub || 'Hormone replacement restores metabolism and heart rate', say); }
    if (k === 'warm') { G.glow(500, 300, 300 * f + 50, '#ff9a5a', .5); G.text(500, 428, 'Active rewarming: warm fluids, forced air, ECMO if arrested; "not dead until warm and dead"', say); }
    if (low) { const c = G.ctx, u = G.clamp(f * 2.4 - .7); [['longst', 1 - u, '#ffb04a', 'QTc 510 ms, long ST'], ['nsr', u, '#5fe08a', 'QTc 440 ms, normal']].forEach(([q, a, col, t]) => { if (a < .01) return; c.save(); c.globalAlpha *= a; G.wave(150, 558, 440, 74, ecgFn(q, 88, G, 'II', 2), col, 3); c.restore(); G.text(735, 528, t, {fs: 16, w: 700, col, a, ln: 2, box: [604, 484, 866, 574]}); }); }
    else if (p.ti != null && own(G, p.cid, p.ti)) { const e = own(G, p.cid, p.ti), eL = caseLead(p.cid); G.wave(250, 556, 500, 80, u => Math.max(-.5, Math.min(1.3, e.ecg(e.t - 4 * (1 - u), eL))), '#5fe08a', 2.5); }
    else G.wave(250, 556, 500, 80, ecgFn({ca: 'peak', insulin: 'nsr', bicarb: 'nsr', k: 'nsr', digifab: 'nsr', warm: 'nsr'}[k] || 'nsr', 75, G), '#5fe08a', 2.5);
    G.title(p.title || 'Correcting the ions restores normal electrical activity');
  };

  // ---------------------------------------------------------------- what each case is
  const MECH = {
    normal: ['normal_cycle', {}, 'A healthy heart: the sinus node fires 60 to 100 times a minute; the atria contract and top up the ventricles; the AV node delays the signal about 0.1 s so the ventricles fill; the His-Purkinje system then spreads it so both ventricles contract together from the apex up. Cardiac output = stroke volume × heart rate.'],
    stemi: ['cor_occl', {kind: 'rupture'}, 'A lipid-rich plaque with a thin fibrous cap ruptures. Collagen and tissue factor are exposed; platelets stick (GP Ib), activate and clump (GP IIb/IIIa), and the coagulation cascade lays down fibrin: a red thrombus blocks the artery completely. Without blood the muscle beyond stops contracting within a minute and starts to die after about 20 minutes.'],
    nstemi: ['cor_occl', {kind: 'rupture', partial: 1}, 'A plaque ruptures or erodes but the clot only partly blocks the artery, or blocks it intermittently. The inner layer (subendocardium), furthest from the coronary arteries and squeezed hardest in systole, becomes ischemic first: ST depression or T inversion rather than ST elevation; troponin rises if muscle dies (NSTEMI) or not (unstable angina).'],
    stable: ['cor_occl', {kind: 'stenosis'}, 'A fixed plaque narrows the artery by 70% or more. At rest, the small vessels downstream dilate enough to compensate; on exertion demand rises (heart rate, contractility, wall stress) and supply cannot keep up: predictable chest tightness that settles within minutes of rest or nitrate.'],
    type2: ['cor_occl', {kind: 'demand'}, 'Type 2 MI: no new clot. Oxygen supply falls (anemia, low BP, hypoxia) or demand rises (fast heart rate, hypertension) on top of fixed coronary narrowing. Treat the cause (transfuse, stop the bleeding, slow the rate) rather than with anticoagulants and the cath lab.'],
    spasm: ['cor_occl', {kind: 'spasm'}, 'Cocaine blocks norepinephrine reuptake and stimulates alpha receptors in the coronary wall: the artery squeezes shut (vasospasm), while heart rate and BP rise (more demand). It also activates platelets and speeds atherosclerosis.'],
    scad: ['cor_occl', {kind: 'scad'}, 'Spontaneous coronary artery dissection: a tear or bleed inside the artery wall (often in young women, peripartum, fibromuscular dysplasia) lifts a flap and hematoma that compress the lumen. Most heal by themselves: stents can extend the tear, so conservative care is preferred if flow is OK.'],
    stentthr: ['cor_occl', {kind: 'stent'}, 'A new stent has bare metal struts until the lining grows over them (weeks to months). Dual antiplatelet therapy keeps platelets from sticking to them; stopping it early can cause sudden stent thrombosis: a large STEMI with high mortality.'],
    kawasaki: ['cor_occl', {kind: 'kawasaki'}, 'Kawasaki disease: a medium-vessel vasculitis of young children. Inflammation weakens the coronary artery walls, which balloon into aneurysms in about a quarter of untreated children; clots in them can cause MI. IVIG within 10 days of fever onset cuts that risk to about 5%.'],
    pump: ['pump', {kind: 'sys'}, 'The weakened muscle ejects less with each beat (low ejection fraction). To keep output up the LV dilates (Frank-Starling) and neurohormones kick in: sympathetic drive, renin-angiotensin-aldosterone and ADH retain salt and water and constrict vessels. That helps at first but raises filling pressures, which back up into the lungs (congestion) and over time remodel the heart further.'],
    dias: ['pump', {kind: 'dias'}, 'Heart failure with preserved ejection fraction: the LV squeezes normally but is stiff (age, hypertension, diabetes, obesity), so it needs a high pressure to fill. Fast rates and AF (lost atrial kick, shorter diastole) make it much worse. Pressure backs up into the LA and lungs: breathless on exertion.'],
    takotsubo: ['pump', {kind: 'stress'}, 'A surge of catecholamines (emotional or physical stress) stuns the apex, which is rich in beta receptors, while the base keeps contracting: the LV looks like a Japanese octopus pot (takotsubo). The coronary arteries are open. It can mimic STEMI and cause shock or LVOT obstruction; most recover within weeks.'],
    myocarditis: ['pump', {kind: 'inflam'}, 'Usually viral (or immune, or drug-related): lymphocytes infiltrate the muscle, killing myocytes and causing edema. Fulminant myocarditis gives sudden shock and arrhythmias but, if the patient is supported through it (inotropes, mechanical support), often recovers well.'],
    hypovol: ['shock_vol', {kind: 'hypo'}, 'Losing blood or fluid lowers venous return; the ventricles fill less, so stroke volume falls (Frank-Starling). Baroreceptors trigger tachycardia and vasoconstriction (cool, pale, narrow pulse pressure). Blood pressure is defended until about 30% is lost, so a normal BP does not exclude shock.'],
    septic: ['shock_vol', {kind: 'dist'}, 'Infection triggers a systemic response: nitric oxide and cytokines dilate arterioles and veins, the capillaries leak, and the heart itself can be depressed. Early on the output is high and the skin warm; the problem is low resistance and maldistributed flow. Lactate rises.'],
    anaph: ['shock_vol', {kind: 'anaph'}, 'An IgE-mediated (or direct) trigger makes mast cells and basophils degranulate: histamine, tryptase and leukotrienes dilate vessels and make capillaries leak so fast that up to a third of plasma volume moves into the tissues within minutes. Airway swelling and bronchospasm add hypoxia.'],
    tamponade: ['tamponade', {}, 'The pericardium is stiff: once its reserve is used up, a little more fluid makes the pressure inside it rise steeply. When it exceeds the filling pressure of the thin-walled right heart, the RA and RV collapse in diastole, venous return falls and stroke volume drops. With breathing in, the RV fills a bit more and pushes the septum into the LV: pulsus paradoxus.'],
    pericarditis: ['pericard', {kind: 'inflam'}, 'Inflammation of the pericardium (viral, after MI or surgery, uremia, autoimmune): sharp chest pain that is worse lying flat and better sitting forward, a friction rub, and diffuse ST elevation with PR depression. A small effusion is common.'],
    constrict: ['pericard', {kind: 'constrict'}, 'After years of inflammation (TB, radiation, surgery) the pericardium becomes thick, fibrous and sometimes calcified. Early diastolic filling is fast, then stops abruptly against the rigid shell ("dip and plateau"); pressures equalize and the JVP rises on breathing in (Kussmaul sign).'],
    as: ['valve', {kind: 'as'}, 'Age-related calcification (or a bicuspid valve) stiffens the aortic cusps. The LV must generate more pressure to push through, so it thickens (concentric hypertrophy). Symptoms (angina, syncope, heart failure) mark severe disease, with a high risk of death without valve replacement.'],
    ms: ['valve', {kind: 'ms'}, 'Rheumatic fever scars the mitral leaflets: they fuse at the edges and open like a fish mouth. Left atrial pressure rises, the LA dilates and fibrillates, blood stagnates and clots, and pressure backs up into the lungs. Faster heart rates (less time to fill) worsen it.'],
    ar: ['valve', {kind: 'ar'}, 'The aortic valve leaks in diastole: blood falls back into the LV, which dilates to hold both the normal filling and the leak (volume overload). Diastolic pressure falls, so the pulse pressure widens (bounding pulses). Acute AR (endocarditis, dissection) gives no time to adapt and causes shock and pulmonary edema.'],
    mr: ['valve', {kind: 'mr'}, 'The mitral valve leaks in systole. If acute (papillary muscle rupture after MI, chordal rupture, endocarditis), the small, unprepared left atrium cannot absorb the jet: lung edema and cardiogenic shock. Reducing afterload sends more blood forward.'],
    mracute: ['valve', {kind: 'mracute'}, 'Acute mitral regurgitation: a papillary muscle head tears off days after an inferior MI and one leaflet flails. The left atrium has had no time to stretch, so the whole regurgitant volume becomes pressure: a giant V wave, lung edema and shock within minutes. The murmur can be soft or absent.'],
    mvp: ['valve', {kind: 'mvp'}, 'Myxomatous degeneration makes the mitral leaflets floppy and redundant: they bulge back into the LA in systole (click), and may leak (late systolic murmur). Usually benign; a ruptured chord can turn it into severe acute MR.'],
    pvt: ['valve', {kind: 'pvt'}, 'Mechanical valves need lifelong warfarin. If anticoagulation lapses, a clot (or pannus) grows on the hinge and jams the leaflets: the valve becomes stenotic and/or leaky, the clicks muffle, and pieces can embolize.'],
    endo: ['valve', {kind: 'veg'}, 'Bacteria (Staph aureus, streptococci, enterococci) stick to damaged endothelium or prosthetic material and grow inside a fibrin-platelet clump: a vegetation. Immune cells cannot reach them well, so prolonged IV antibiotics are needed. Valve destruction causes regurgitation; fragments embolize.'],
    tveg: ['valve', {kind: 'tveg'}, 'Right-sided endocarditis (people who inject drugs, lines, pacemaker leads): vegetations on the tricuspid valve cause tricuspid regurgitation and shower the lungs with septic emboli.'],
    myxoma: ['valve', {kind: 'myxoma'}, 'Atrial myxoma: a benign, gelatinous tumor on a stalk, usually attached to the atrial septum in the LA. It can fall into the mitral valve in diastole (obstruction, worse with position), release cytokines (fever, weight loss, high ESR) and shed tumor emboli.'],
    af: ['af', {}, 'Ectopic beats from the muscle sleeves in the pulmonary veins trigger many small re-entrant wavelets in atria that are stretched and scarred (age, hypertension, valve disease, alcohol, thyroid, sepsis, surgery). The atria quiver; the AV node lets through an irregular, often fast, ventricular response. The atrial kick is lost and blood stagnates in the LA appendage.'],
    flutter: ['reentry', {kind: 'flutter'}, 'Typical flutter: a single macro-re-entrant loop running counter-clockwise around the tricuspid annulus through the cavo-tricuspid isthmus at about 300 per minute. The AV node usually blocks every second wave, so the ventricular rate is very close to 150.'],
    avnrt: ['reentry', {kind: 'avnrt'}, 'AV nodal re-entry: the AV node has a fast pathway (long refractory period) and a slow one (short). A premature beat finds the fast path refractory, travels down the slow path and returns up the fast one, setting up a loop that fires the ventricles and atria at the same time: narrow, regular tachycardia, P waves hidden.'],
    avrt: ['reentry', {kind: 'avrt'}, 'Wolff-Parkinson-White: an accessory pathway (bundle of Kent) conducts between atria and ventricles without the AV node\'s delay (short PR, delta wave). It can form a circuit with the AV node (AVRT). In AF, very fast impulses can race down the pathway to the ventricles: AV-nodal blockers make this worse.'],
    vt: ['reentry', {kind: 'vt'}, 'Scar from an old infarct (or cardiomyopathy) leaves channels of surviving muscle that conduct slowly: a re-entrant circuit forms around the scar. The impulse spreads through muscle rather than the Purkinje system, so the QRS is wide; the atria beat independently (AV dissociation, capture and fusion beats).'],
    vf: ['vf', {kind: 'vf'}, 'Ventricular fibrillation: many chaotic wavelets with no coordinated contraction and no output. Commonest causes: acute ischemia, scar, cardiomyopathy, electrolyte disturbance, drugs, and in a healthy chest a blow at the wrong moment (commotio cordis). Survival depends on CPR and early defibrillation.'],
    tdp: ['vf', {kind: 'tdp'}, 'A long QT (drugs, low K⁺/Mg²⁺/Ca²⁺, congenital) lets early afterdepolarizations fire during repolarization. A pause followed by an early beat (short-long-short) triggers polymorphic VT that twists around the baseline.'],
    pmvt: ['vf', {kind: 'pmvt'}, 'Ongoing ischemia makes the muscle electrically unstable: recurrent polymorphic VT and VF (electrical storm). Shocks and drugs buy time; opening the artery fixes the cause.'],
    pea: ['pea', {kind: 'pea'}, 'Pulseless electrical activity: the electrical system works but the heart produces no palpable pulse. It is a sign of a severe mechanical or metabolic problem: empty heart (hypovolemia), blocked outflow (PE, tension, tamponade), or muscle that cannot contract (hypoxia, acidosis, potassium, toxins).'],
    asys: ['pea', {kind: 'asys'}, 'Asystole: no electrical activity. Usually the end stage of prolonged arrest, hypoxia or a metabolic cause; rarely extreme vagal tone or complete block without an escape rhythm. Confirm in two leads at maximum gain (fine VF can look flat).'],
    chb: ['block', {kind: 'chb'}, 'Complete heart block: no atrial impulse reaches the ventricles. A subsidiary pacemaker takes over: junctional (narrow, 40–60) or ventricular (wide, 20–40). Causes: degeneration of the conduction system with age, inferior MI (AV node), anterior MI (bundle branches), drugs, Lyme, sarcoid, after valve surgery or TAVR.'],
    mob2: ['block', {kind: 'mob2'}, 'Mobitz II: the PR stays constant but some P waves suddenly fail to conduct. The block is below the AV node (in the His-Purkinje system), so it is unpredictable and can progress to complete block with a slow, unreliable escape: pace.'],
    wenck: ['block', {kind: 'wenck'}, 'Mobitz I (Wenckebach): the AV node conducts each beat a little more slowly until one fails, then it recovers. Common with high vagal tone, nodal blocking drugs and inferior MI (the RCA supplies the node). Usually benign and transient.'],
    sss: ['block', {kind: 'sss'}, 'Sick sinus syndrome: fibrosis of the sinus node and atria gives pauses, sinus arrest and slow rates, often alternating with AF or flutter (tachy-brady). The drugs that control the fast part worsen the slow part, so a pacemaker usually comes first.'],
    brady: ['block', {kind: 'brady'}, 'Slow rhythm from too much vagal tone or from drugs and metabolic causes acting on the sinus and AV nodes.'],
    ion: ['ion', {kind: 'hyperk'}, ''],
    hcm: ['cardiomyo', {kind: 'hcm'}, 'Hypertrophic cardiomyopathy: an inherited sarcomere protein variant makes the muscle thick and disorganized, especially the septum. In systole the narrowed outflow tract speeds up blood and drags the anterior mitral leaflet into it (systolic anterior motion): dynamic obstruction and MR. Less filling (dehydration, vasodilators) or more squeeze (inotropes, fast rates) makes the obstruction worse.'],
    amyloid: ['cardiomyo', {kind: 'amyloid'}, 'Amyloid fibrils (transthyretin with age or a genetic variant, or light chains from a plasma cell disorder) deposit between the muscle cells. The walls thicken and stiffen (restrictive filling) while the EKG voltage is low: a classic mismatch. Patients tolerate fast rates and big diuretic doses poorly.'],
    arvc: ['cardiomyo', {kind: 'arvc'}, 'Arrhythmogenic right ventricular cardiomyopathy: faulty desmosomes (the glue between cells) let RV muscle cells separate and die; fat and scar replace them. Scar creates VT circuits, typically with exercise in young people.'],
    sarcoid: ['cardiomyo', {kind: 'sarcoid'}, 'Granulomas infiltrate the heart, especially the basal septum where the conduction system runs (heart block) and leave patchy scar (VT). In a young adult with unexplained heart block, think sarcoid.'],
    dcm: ['cardiomyo', {kind: 'dcm'}, 'Dilated cardiomyopathy: the LV is big and weak (low EF).'],
    peripartum: ['cardiomyo', {kind: 'peripartum'}, 'Peripartum cardiomyopathy: heart failure with reduced EF in the last month of pregnancy or months after delivery. A cleaved fragment of prolactin is thought to damage the heart\'s small vessels and muscle.'],
    dissA: ['aorta', {kind: 'A'}, 'A tear in the intima lets blood under high pressure split the media, creating a false lumen that can propagate along the aorta. Type A involves the ascending aorta: it can rupture into the pericardium (tamponade), extend into a coronary (usually the RCA), make the aortic valve leak or cut off the carotid and limb arteries.'],
    dissB: ['aorta', {kind: 'B'}, 'Type B dissection starts beyond the left subclavian artery. Most are managed with drugs: reduce the force of each ejection (dP/dt) with a beta-blocker first, then lower BP. Complicated cases (malperfusion, rupture, expansion) get an endovascular stent graft.'],
    coarct: ['aorta', {kind: 'coarct'}, 'Coarctation: a narrowing of the aorta near the ductus arteriosus. Pressure is high above it (arms, head) and low below it (legs, kidneys, which then make renin). Collateral arteries enlarge around it and notch the ribs.'],
    pe: ['pe_rv', {kind: 'pe'}, 'A large clot in the pulmonary arteries suddenly raises the RV afterload. The thin RV dilates, its wall tension and oxygen demand rise while its perfusion falls; the septum bows into the LV, which underfills. Output and BP fall, which further reduces RV coronary flow: a spiral to arrest.'],
    pah: ['pe_rv', {kind: 'pah'}, 'Chronic pulmonary hypertension makes the RV hypertrophy; when it fails it dilates, the tricuspid valve leaks, the CVP rises and output falls. Anything that raises pulmonary vascular resistance (hypoxia, acidosis, high PEEP, hypercapnia) or lowers systemic pressure (RV coronary perfusion) can tip it over.'],
    eisen: ['pe_rv', {kind: 'eisen'}, 'Years of high flow through a left-to-right shunt (VSD, ASD, PDA) remodel the lung arteries until their resistance exceeds systemic resistance. The shunt reverses (right to left): cyanosis, clubbing and high hematocrit. Surgical closure is no longer possible.'],
    asd: ['congenital', {kind: 'asd'}, 'A hole in the atrial septum (most often secundum type) shunts blood from the LA to the RA, overloading the right heart. Because the shunt is at atrial level, a clot from the leg veins can cross to the left side during a cough or strain and cause a stroke (paradoxical embolism).'],
    vsr: ['congenital', {kind: 'vsd'}, 'Ventricular septal rupture 3 to 5 days after a large MI: dead septal muscle tears. Blood shunts left to right, the lungs are flooded and the systemic output falls: sudden shock with a new loud pansystolic murmur.'],
    vsdc: ['congenital', {kind: 'vsd'}, 'The wall between the ventricles did not close fully before birth. Pressure in the left ventricle is about five times that in the right, so blood jets across in every systole. The extra blood goes round the lungs and back to the left heart: it is the left atrium and left ventricle that enlarge, not the right. Years of high flow and pressure scar the lung arteries, until their resistance is so high that the flow turns round (Eisenmenger syndrome).'],
    vplegia: ['shock_vol', {kind: 'dist', title: 'Vasoplegia: high output, wide-open vessels, low pressure'}, 'Blood touching the bypass circuit, and blood returning to the reopened heart and lungs, sets off complement and cytokines. These switch on inducible nitric oxide synthase: nitric oxide raises cyclic GMP and the arteriole muscle relaxes. ATP-sensitive potassium channels open as well, so calcium cannot enter and catecholamine receptors stop responding. Stores of vasopressin run low. The pump is working; the resistance has gone.'],
    sternal: ['shock_vol', {kind: 'dist', title: 'Mediastinitis: infection behind the sternum spills into the blood'}, 'Skin or nasal bacteria (mostly staphylococci) get into the wound at surgery. The sternum lost part of its blood supply when the mammary arteries were taken for grafts, so antibiotics and white cells reach it poorly. Movement between the bone halves lets fluid and bacteria track into the space around the heart, and wires carry a biofilm. From there bacteria enter the blood and open up the vessels: sepsis.'],
    cied: ['device', {kind: 'cied'}, 'Bacteria reach the pocket during surgery, or settle on a lead from the bloodstream. Staphylococci stick to metal and plastic and build a biofilm, a slime layer that antibiotics and white cells cannot get through. The infection creeps along the lead into the vein, the right heart and the tricuspid valve, and pieces break off into the lungs.'],
    tr: ['valve', {kind: 'tr'}, 'The leaflets themselves are usually normal. A stretched right atrium (long-standing AF) or right ventricle (lung hypertension, left heart disease) pulls the valve ring wide, and the leaflets no longer meet. In systole blood goes back into the right atrium and the great veins: liver, gut and kidneys are congested while less blood reaches the lungs and the left heart. The extra volume stretches the ring further, so tricuspid regurgitation feeds itself.'],
    pda: ['congenital', {kind: 'pda'}, 'Before birth the ductus arteriosus sends blood from the pulmonary artery to the aorta, kept open by prostaglandins. In preterm babies it often stays open: blood shunts from the aorta to the lungs (pulmonary over-circulation), stealing flow from the gut and kidneys.'],
    tof: ['congenital', {kind: 'tof'}, 'Tetralogy of Fallot: VSD, RV outflow obstruction, an aorta that overrides the septum, and RV hypertrophy. During a "tet spell" the outflow tract spasms (crying, dehydration): more blue blood shunts right to left through the VSD and the child becomes deeply cyanosed.'],
    tga: ['congenital', {kind: 'tga'}, 'Transposition: the aorta arises from the RV and the pulmonary artery from the LV, giving two parallel circulations. Blue blood goes back to the body; oxygenated blood goes back to the lungs. Survival depends on mixing through an open ductus or atrial septum.'],
    device: ['device', {kind: 'pacefail'}, ''],
    lvad: ['support', {kind: 'lvad'}, 'Left ventricular assist device: a continuous-flow pump draws blood from the LV apex and returns it to the ascending aorta. With little pulsatility, the pulse may be absent and automated BP cuffs may fail.'],
    ecmo: ['support', {kind: 'ecmo'}, 'VA-ECMO drains blood from a large vein, adds oxygen and removes CO₂ in a membrane lung, and pumps it into an artery, supporting heart and lungs together while the heart rests or recovers.'],
    cpb: ['support', {kind: 'cpb'}, 'Cardiopulmonary bypass takes over the heart and lungs so surgeons can stop the heart (cross-clamp and cardioplegia) and work on a still, bloodless field.'],
    cabg: ['support', {kind: 'cabg'}, 'Coronary artery bypass grafting: arteries (left internal mammary, radial) or veins (saphenous) are sewn past the blockages. The early post-operative period brings bleeding, tamponade, AF, vasoplegia and low output.'],
    transplant: ['support', {kind: 'transplant'}, 'A transplanted heart has no nerve connections. Its resting rate is higher (no vagal tone), it responds slowly to exercise (only via circulating catecholamines), and drugs that work through the vagus (atropine) have no effect.'],
    vaso: ['auto', {kind: 'vaso'}, 'Vasovagal syncope: a trigger (pain, a needle, prolonged standing, fear) sets off a reflex: vagal discharge slows the heart and sympathetic withdrawal dilates the vessels. BP falls, the brain is briefly underperfused and the patient faints; lying flat restores it quickly.'],
    pheo: ['auto', {kind: 'pheo'}, 'A pheochromocytoma (adrenal medulla tumor) releases epinephrine and norepinephrine in bursts: hypertensive crises, tachycardia, sweating and headache. Prolonged surges cause a catecholamine cardiomyopathy. Unopposed alpha stimulation after a beta-blocker can make BP worse, so alpha-block first.'],
  };
  const ION = {last: 'Bupivacaine is a fat-soluble drug that slips into cells and blocks sodium channels from the inside. In the brain it first silences the calming nerve cells: excitation, then a seizure, then coma. In the heart it holds on to the channel and lets go slowly, so each beat adds more block: long PR, wide QRS, arrest. It also blocks potassium and calcium channels and starves the mitochondria of their fat fuel, so the heart squeezes weakly. Acidosis traps the drug inside the cells.', hyperk: 'Potassium above about 6.5 makes the resting membrane potential less negative. Sodium channels partly inactivate, so conduction slows and the heart becomes irritable: peaked T waves, then a flattened P, long PR, wide QRS, sine wave, VF or asystole. Kidney failure, missed dialysis, ACE inhibitors, spironolactone, tissue breakdown.', hypok: 'Low potassium slows repolarization and makes the muscle irritable: flat T waves, U waves, ST depression, ectopics, VT and torsades. Low magnesium usually comes with it and stops potassium being held in cells.', hypoca: 'Low ionized calcium (after thyroid or parathyroid surgery, pancreatitis, massive transfusion) lengthens the plateau of the action potential (long QT) and makes nerves twitchy: tingling lips, cramps, tetany, seizures.', hypercal: 'High calcium (hyperparathyroidism, cancer) shortens the plateau (short QT) and depresses nerves: "stones, bones, groans and psychiatric moans", with dehydration from the kidneys losing water.', dig: 'Digoxin blocks the Na/K-ATPase: sodium builds up inside, so the Na/Ca exchanger leaves more calcium in the cell (stronger contraction). Too much causes calcium overload (afterdepolarizations, ectopics, bidirectional VT) and strong vagal effects (AV block). Low K⁺ and kidney failure increase toxicity.', tca: 'Tricyclic antidepressants block fast sodium channels in the heart (like class I antiarrhythmics): wide QRS, a tall R in aVR, VT; they also block alpha receptors (low BP), muscarinic receptors (anticholinergic) and cause seizures.', bbccb: 'Beta-blockers lower cAMP and calcium channel blockers block L-type channels: either way less calcium enters the cells. The nodes slow and block, the muscle weakens and (with dihydropyridines or vasodilating beta-blockers) the vessels dilate. Calcium channel blockers also block insulin release: high glucose.', lqt: 'Congenital long QT: variants in potassium (LQT1, LQT2) or sodium (LQT3) channel genes prolong repolarization. LQT1 is triggered by exercise and swimming, LQT2 by a sudden noise or emotion (an alarm clock), LQT3 at rest or asleep.', hypotherm: 'Below about 90 °F every ion channel slows: sinus bradycardia, long PR, QRS and QT, Osborn (J) waves at the end of the QRS, AF, and VF below about 82 °F. The cold heart may not respond to drugs or shocks until rewarmed.'};
  const BYID = {normal: 'normal', antstemi: 'stemi', infstemi: 'stemi', latstemi: 'stemi', dewinter: 'stemi', sgarb: 'stemi', atypmi: 'stemi', nstemi: 'nstemi', wellens: 'nstemi', stableangina: 'stable', type2mi: 'type2', cocaine: 'spasm', scad: 'scad', stentthromb: 'stentthr', kawasaki: 'kawasaki',
    cshock: 'pump', hfref: 'pump', flash: 'dias', icdshocks: 'vt', lvthrombus: 'pump', rupture: 'tamponade', mrpap: 'mracute', vsr: 'vsr', lvaneur: 'vt', aivr: 'stemi', pmvt: 'pmvt', wenck: 'wenck',
    hypovol: 'hypovol', septic: 'septic', anaphylaxis: 'anaph', tamponade: 'tamponade', postopbleed: 'tamponade', stabtampo: 'tamponade', myxed: 'tamponade', uremicperi: 'pericarditis', pericarditis: 'pericarditis', dressler: 'pericarditis', constrict: 'constrict', contusion: 'pump',
    pe: 'pe', pah: 'pah', eisenmenger: 'eisen', hcm: 'hcm', amyloid: 'amyloid', arvc: 'arvc', sarcoid: 'sarcoid', peripartum: 'peripartum', takotsubo: 'takotsubo', myocarditis: 'myocarditis', hfpef: 'dias', pheo: 'pheo',
    as: 'as', ms: 'ms', ar: 'ar', aoendo: 'endo', pve: 'endo', endocarditis: 'tveg', mvp: 'mvp', pvt: 'pvt', myxoma: 'myxoma',
    afrvr: 'af', postopaf: 'af', holiday: 'af', storm: 'af', wpwaf: 'af', aflutter: 'flutter', svt: 'avnrt', svtwpw: 'avrt', mat: 'af', vtpulse: 'vt', vf: 'vf', commotio: 'vf', pronearrest: 'vf', brugada: 'vf', tdp: 'tdp', lqt: 'ion',
    pea: 'pea', asystole: 'asys', pregarrest: 'pea', hyperkarrest: 'ion', rosc: 'pump', neoresus: 'pea', burnshock: 'hypovol', dtaf: 'af',
    chb: 'chb', mob2: 'mob2', sss: 'sss', lyme: 'chb', tavrchb: 'device', brady_drugs: 'ion', 'brady-drugs': 'ion', vasovagal: 'vaso', transplant: 'transplant',
    pacefail: 'device', oversense: 'device', undersense: 'device', hyperk: 'ion', hypok: 'ion', hypoca: 'ion', hypercal: 'ion', digoxin: 'ion', tca: 'ion', bbccb: 'ion', hypothermia: 'ion',
    dissection: 'dissA', typeb: 'dissB', coarct: 'coarct', asd: 'asd', pda: 'pda', tof: 'tof', tga: 'tga', lvad: 'lvad', ecmo: 'ecmo', cpb: 'cpb', cabg: 'cabg', last: 'ion', vasoplegia: 'vplegia', mediastinitis: 'sternal', devinfect: 'cied', vsd: 'vsdc', tr: 'tr'};
  const IONK = {hyperk: 'hyperk', hyperkarrest: 'hyperk', 'brady-drugs': 'hyperk', hypok: 'hypok', hypoca: 'hypoca', hypercal: 'hypercal', digoxin: 'dig', tca: 'tca', bbccb: 'bbccb', lqt: 'lqt', hypothermia: 'hypotherm', last: 'last'};
  const DEVK = {pacefail: 'pacefail', oversense: 'oversense', undersense: 'undersense', icdshocks: 'icd', tavrchb: 'tavrchb'};
  const ART = s => { const c = (s.vis?.clot || [])[0] || Object.entries(s.vis?.inf || {}).sort((a, b) => b[1] - a[1])[0]?.[0]; return {lad: 'LAD', lcx: 'Circumflex', rca: 'Right coronary'}[c] || 'Coronary'; };
  const SUB = /^(nstemi|wellens|type2mi|lmain|stableangina)$/, WALL = {lad: 'the front wall and septum (LAD)', lcx: 'the side wall (circumflex)', rca: 'the bottom wall (right coronary artery)'};
  const TERR = {lad: [.2, 1.6], lcx: [-1.2, .2], rca: [1.4, 2.6]};
  const H6 = window.HEART6 || {m: {}, stage: {}, pat: {}, chd: {}};
  // other picture files can draw this patient's own rhythm: H6.own(G, id, after treatment i) and H6.liveStrip(...)
  H6.own = (G, id, i, x) => own(G, id, i, x); H6.liveStrip = (...a) => liveStrip(...a);
  function mechOf(s) {
    const x = H6.m[s.id]; if (x) return {a: x.a, p: Object.assign({}, x.p), d: x.d, key: s.id};
    const key = BYID[s.id] || (s.g === 'Arrhythmias' ? 'af' : s.g === 'Cardiac arrest' ? 'pea' : s.g === 'Acute coronary syndromes' ? 'stemi' : 'pump');
    const [a, p0, d0] = MECH[key] || MECH.pump; const p = Object.assign({}, p0); let d = d0;
    if (s.id === 'mat') return {a: 'mat11', p, d: window.HEARTFIT?.mat || d0, key: 'mat'};
    if (a === 'cor_occl') p.art = ART(s);
    if (key === 'ion') { p.kind = IONK[s.id] || 'hyperk'; d = ION[p.kind]; if (s.id === 'brady-drugs') d = 'BRASH: Bradycardia, Renal failure, AV-nodal blockade, Shock and Hyperkalemia feed each other: AV-nodal drugs slow the heart, low output worsens the kidneys, potassium rises and slows the heart further. Each one alone may look mild.'; }
    if (key === 'device') { p.kind = DEVK[s.id] || 'pacefail'; d = {pacefail: 'The pacemaker fires but the heart does not respond (failure to capture): the lead may have moved, the tissue threshold may have risen (ischemia, high potassium, antiarrhythmics) or the battery may be low.', oversense: 'The pacemaker senses electrical noise (muscle activity, T waves, a lead fracture) as heartbeats and withholds pacing: long pauses in a pacemaker-dependent patient.', undersense: 'The pacemaker fails to see the patient\'s own beats and paces on top of them; a spike landing on the T wave can trigger VT/VF.', icd: 'An electrical storm is 3 or more sustained VT/VF episodes in 24 hours. Each shock is painful and adds sympathetic drive, which provokes more VT. Triggers: ischemia, heart failure, low K⁺ or Mg²⁺, drugs, thyroid.', tavrchb: 'The AV node and His bundle run just under the aortic valve, between the non-coronary and right coronary cusps. A TAVR frame expanded there can compress or injure them, causing new heart block hours to days later.'}[p.kind]; }
    if (key === 'vt' && (s.id === 'lvaneur' || s.id === 'icdshocks')) p.kind = 'vt';
    if (window.HEARTFIT?.[s.id]) d = window.HEARTFIT[s.id];   // stepfit.js: this case's own words
    return {a, p, d, key};
  }
  // 4-chamber parameters from the case's own 3D settings
  function h4From(s, st) {
    const v = Object.assign({}, s.vis || {}, st?.vis || {});
    const kin = v.kin ? Math.min(...Object.values(v.kin)) : 1;
    return {dil: v.dil || [0, 0, 0, 0], eff: v.eff || 0, col: v.col || 0, sept: v.sept || 0, inf: v.inf, kin, rvd: v.rvd || 0, rate: Math.min(160, (st?.vit?.hr ?? s.vit?.hr) || 75),
      jets: {as: v.sten, ms: v.mst, ar: v.areg, mr: v.mr || v.mvp}, vsd: v.vsd ? 1 : 0, clot: v.laa ? 'laa' : null, veg: v.vegao ? 'ao' : v.veg ? 'tv' : null, qa: v.qa, flow: (st?.vit?.co ?? s.vit?.co ?? 5) / 5};
  }
  const art3 = s => { const k = (s.vis?.clot || [])[0] || Object.entries(s.vis?.inf || {}).sort((a, b) => b[1] - a[1])[0]?.[0], q = {lad: 'LAD', lcx: 'circumflex', rca: 'right coronary'}; return q[k] ? [k, q[k]] : ['lad', 'LAD']; };
  // shared treatment pictures: where the box with this patient's numbers goes [x, y, width]
  const CARD = {tx_pressor: 0, tx_pci: 0, tx_vasodil: [600, 350, 385], tx_ratectl: [610, 392, 375], tx_fluids: [222, 78, 316], tx_diuretic: [10, 424, 276], tx_abx: [690, 408, 296], tx_shock: [690, 352, 296], tx_pace: [640, 296, 345], tx_inotrope: [600, 80, 385]};
  for (const k in CARD) CARD[k] = CARD[k] || [];
  // cause pictures: where what set it off in this patient goes [x, y, radius]
  const SPOT = {af: [850, 148, 66], mat11: [850, 190, 70], reentry: [800, 430, 74], vf: [800, 430, 74], tamponade: [820, 420, 78], pump: [930, 112, 54, {w: 134}], shock_vol: [860, 440, 74], pea: [800, 430, 74], cor_occl: [130, 480, 60], pericard: [820, 420, 74], pe_rv: [820, 440, 70], cardiomyo: [820, 440, 70]};
  const SPOTL = {reentry: [924, 148, 58, {w: 138}], vf: [924, 148, 58, {w: 138}], pea: [924, 148, 58, {w: 138}], tamponade: [820, 486, 56]};   // the same in the large view, where the words stand in the picture
  const PAT = id => H6.pat[id] || ({pvt: 'af', constrict: 'af', dtaf: 'af', cpb: 'asys', afrvr: 'af', postopaf: 'af', holiday: 'af', storm: 'af', wpwaf: 'af', mat: 'mat', ms: 'af', hfpef: 'af', aflutter: 'flutter', svt: 'svt', svtwpw: 'svt', vtpulse: 'vt', lvaneur: 'vt', arvc: 'vt', sarcoid: 'vt', icdshocks: 'vt', vf: 'vf', commotio: 'vf', pronearrest: 'vf', brugada: 'stemi', pmvt: 'vf', tdp: 'tdp', asystole: 'asys', pea: 'pea', pregarrest: 'pea', hyperkarrest: 'peak', chb: 'chb', lyme: 'wenck', tavrchb: 'chb', mob2: 'mob2', wenck: 'wenck', hyperk: 'peak', 'brady-drugs': 'peak', hypok: 'u', hypoca: 'longst', lqt: 'longqt', hypercal: 'shortqt', digoxin: 'stdep', tca: 'lbbb', last: 'lbbb', tr: 'af', devinfect: 'paced', hypothermia: 'osborn', pacefail: 'nocap', undersense: 'paced', oversense: 'asys', pericarditis: 'stemi', bigeminy: 'bigem', wellens: 'inv', nstemi: 'stdep', type2mi: 'stdep', stableangina: 'stdep', sgarb: 'lbbb', amyloid: 'lowv', myxed: 'lowv', tamponade: 'lowv'})[id];
  // ---------------------------------------------------------------- treatments: label → animation
  function txAnim(t, s, i) {
    const own = H6.tx?.(t, s, i); if (own) return [own[0], Object.assign({}, own[1])];
    if (t.wa) return [t.wa[0], Object.assign(t.wa[0] === 'heart4' ? h4From(s, t.set) : {}, t.wa[1])];
    const L = t.label;
    const R = [
      [/PCI|stent|angiograph|cath lab/i, 'tx_pci', {}], [/thromboly|alteplase|tenecteplase/i, 'tx_lysis', {}],
      [/^Prone CPR/i, 'tx_prone', {}], [/defibrillat/i, 'tx_shock', {from: PAT(s.id) === 'tdp' ? 'tdp' : 'vf'}], [/cardioversion/i, 'tx_shock', {sync: true, from: PAT(s.id) || 'af', j: /svt|vt|sarcoid|arvc|lvaneur/i.test(s.id) ? '100 J synchronized' : '200 J synchronized'}],
      [/transcutaneous/i, 'tx_pace', {kind: 'tc'}], [/permanent pacemaker|dual-chamber pacemaker/i, 'tx_pace', {kind: 'ppm'}], [/pacing|Increase output|epicardial/i, 'tx_pace', {kind: 'tv'}], [/Reprogram|Magnet/i, 'device', {kind: s.id}],
      [/Adenosine|Valsalva/i, 'tx_adenosine', {}], [/Atropine|Isoproterenol/i, 'tx_ratectl', {kind: 'atropine', pat: 'wenck'}],
      [/diltiazem/i, 'tx_ratectl', {kind: 'ccb'}], [/beta-?blocker|esmolol|propranolol|nadolol|Rate control/i, 'tx_ratectl', /^(lqt|cpvt)$/.test(s.id) ? {kind: 'trig', hr0: s.hr > 150 ? 70 : s.hr, hr1: t.set?.hr, ecg: s.id === 'lqt' ? 'longqt' : 'nsr'} : {kind: 'bb', pat: PAT(s.id) === 'af' ? 'af' : 'nsr'}],
      [/Magnesium/i, 'tx_antiarr', {kind: 'mag'}], [/amiodarone|procainamide/i, 'tx_antiarr', {kind: 'amio'}],
      [/^Lipid emulsion/i, 'tx_generic', {drug: 'Lipid emulsion 20%', col: '#fff2c0', title: 'Fat droplets soak up the drug, pull it off the heart and carry it to muscle and liver'}], [/^Oxygen, ventilate/i, 'tx_generic', {drug: 'Oxygen and midazolam', title: 'Good oxygen and normal CO₂ keep the drug from being trapped in the cells'}],
      [/^Methylene blue/i, 'tx_pressor', {}], [/Return to the OR: washout/i, 'tx_generic', {drug: 'Open washout', title: 'Dead bone, wires and pus come out: antibiotics and white cells can now reach the area'}], [/flap closure/i, 'tx_generic', {drug: 'Muscle or omental flap', title: 'Living tissue fills the space and brings its own blood supply'}], [/Remove the whole system/i, 'tx_pace', {kind: 'tv'}], [/edge-to-edge/i, 'tx_generic', {drug: 'Edge-to-edge clip', title: 'A clip through the leg vein holds the leaflets together: the gap and the leak shrink'}],
      [/CPR/i, 'tx_cpr', {}], [/Pericardiocentesis|thoracotomy|evacuate|Return to the OR/i, 'tx_pericardio', {}],
      [/balloon pump|IABP/i, 'tx_mcs', {kind: 'iabp'}], [/Impella/i, 'tx_mcs', {kind: 'impella'}], [/ECMO/i, 'tx_mcs', {kind: 'ecmo'}],
      [/TAVR/i, 'tx_surgery', {kind: 'tavr'}], [/device closure/i, 'tx_surgery', {kind: 'asd'}], [/patch/i, 'tx_surgery', {kind: 'patch'}], [/Pericardiectomy/i, 'tx_surgery', {kind: 'peri'}], [/excision/i, 'tx_surgery', {kind: 'myxoma'}],
      [/valve replac|valve repair|valvuloplasty|redo valve|surgery|switch|septostomy|cross-clamp|bypass|Stent across/i, 'tx_surgery', {kind: 'valve'}],
      [/Calcium|calcium/i, 'tx_ion', {kind: 'ca'}], [/bicarbonate/i, 'tx_ion', {kind: 'bicarb'}], [/potassium/i, 'tx_ion', {kind: 'k'}], [/DigiFab/i, 'tx_ion', {kind: 'digifab'}], [/rewarm/i, 'tx_ion', {kind: 'warm'}], [/levothy|Hydrocortisone|PTU/i, 'tx_ion', {kind: 'hormone'}], [/insulin/i, 'tx_ion', {kind: 'insulin'}],
      [/Inotrope|dobutamine|milrinone/i, 'tx_inotrope', {}], [/norepinephrine|phenylephrine|vasopressin|epinephrine/i, 'tx_pressor', {}],
      [/Transfuse|blood products/i, 'tx_fluids', {blood: 1}], [/fluid|Lie flat/i, 'tx_fluids', {}],
      [/Diures|furosemide|diuretic/i, 'tx_diuretic', {}], [/dialysis/i, 'tx_generic', {drug: 'Dialysis', title: 'Dialysis removes urea and fluid: the uremic inflammation settles'}],
      [/nitro|nitroprusside|nicardipine|phentolamine|afterload|nitroglycerin|vasodilator|nitric oxide/i, 'tx_vasodil', {}],
      [/Antibiotic|ceftriaxone/i, 'tx_abx', {}], [/colchicine/i, 'tx_sacquiet', {}], [/Heparin|Anticoag|aspirin|antiplatelet|IVIG/i, 'tx_antiplt', {}],
    ];
    for (const [re, a, p] of R) if (re.test(L)) { const q = Object.assign({}, p); if (a === 'tx_vasodil') { if (/phentolamine/i.test(L)) Object.assign(q, {drug: 'Phentolamine', l1: 'Blocks alpha-1 receptors: the squeezed arterioles relax', l2: 'BP falls within minutes', l3: 'Then a beta-blocker can be added safely'}); else if (/nitric oxide/i.test(L)) Object.assign(q, {drug: 'Inhaled nitric oxide', l1: 'Reaches only ventilated alveoli', l2: 'Relaxes pulmonary arteries: RV afterload falls', l3: 'No drop in systemic BP'}); else if (/nicardipine|nitroprusside/i.test(L)) Object.assign(q, {drug: /nicardipine/i.test(L) ? 'Nicardipine' : 'Nitroprusside', l1: 'Arterial dilator: afterload falls', l2: 'The LV ejects more easily', l3: 'Titrate to the BP target'}); } if (a === 'device') q.kind = DEVK[s.id] || 'pacefail'; if (a === 'tx_pressor' && /\bepinephrine/i.test(L)) q.drug = 'Epinephrine'; if (a === 'tx_pressor' && /phenylephrine/i.test(L)) q.drug = 'Phenylephrine'; return [a, q]; }
    return ['tx_generic', {drug: L.split(/[,(]/)[0]}];
  }
  // ---------------------------------------------------------------- build the walkthrough
  // the patient's own signs, posture and look, read from the exam of the story (patients.js)
  const SIGN = [['driveline', /pump hum|driveline/i, 'Driveline site, pump hum'], ['wound', /stab wound/i, 'Stab wound beside the sternum'], ['tube', /intubated|on a ventilator|GCS 3|endotracheal/i, 'Breathing tube'], ['rash', /hives|urticaria|wheal|\brash/i, 'Skin rash'], ['foam', /frothy|froth/i, 'Pink froth at the lips'], ['goiter', /goiter|thyroid (is )?(large|enlarged|swollen|diffusely)/i, 'Swollen thyroid'],
    ['urine', /purulent urine|cloudy urine|urine in the bag/i, 'Cloudy urine in the bag'], ['calf', /calf (swollen|swelling|tender)|calf.{0,20}(swollen|larger)/i, 'One calf swollen'], ['scar', /sternotomy|sternal (wound|incision|dressing)|breastbone|wound edges|chest tube/i, 'Wound over the breastbone'], ['pocket', /pocket|generator/i, 'Pacemaker under the skin'], ['red', /red eyes|conjunctivitis|conjunctival injection|bloodshot/i, 'Red eyes'], ['mott', /mottl/i, 'Mottled knees'],
    ['jvp', /JVP|neck veins?|jugular/i, 'Neck veins stand out'], ['blue', /cyano|\bblue\b|dusky/i, 'Blue lips'], ['edema', /edema|swelling of (the|both) (legs|ankles)|ankles? (are )?swollen/i, 'Thumb leaves a pit'], ['crackle', /crackles|crepitations|rales/i, 'Crackles: wet lungs'], ['nourine', /no urine|little urine|anuri|oligur|urine output/i, 'Almost no urine'], ['warm', /warm.{0,14}(skin|hand|feet|periph|extrem|pink|trunk)|(skin|hands|periph\w*).{0,12}warm|flushed/i, 'Warm, flushed hands'], ['sweat', /sweat|diaphor|clammy/i, 'Sweating'],
    ['cool', /\bcool\b|\bcold\b|refill/i, 'Cold hands, slow refill'], ['pale', /\bpale|pallor|gray\b/i, 'Pale'], ['murmur', /murmur|\brub\b|gallop|S3|S4|heart sounds/i, 'Listen here'], ['pulse', /pulse/i, 'Feel the pulse']];
  const SPX = (id, d) => +(/SpO2 (\d+) ?%/.exec(window.__heartPT?.[id]?.ex || '') || [])[1] || d;   // the saturation of the written exam wins over the engine's value
  function signsOf(id) {
    const ex = window.__heartPT?.[id]?.ex; if (!ex) return []; const cl = ex.replace(/\([^)]*\)/g, ' ').split(/[.;](?!\d)|,(?! ?\d)/).map(q => q.trim()).filter(Boolean), out = [], used = new Set();
    for (const [k, re, w] of SIGN) { const q = cl.find(q => re.test(q) && !/\b(no|not|without|clear|normal|never|warm and dry|absent|minimal|only mildly)\b/i.test(k === 'jvp' ? q.split(' with ')[0] : q) || re.test(q) && k === 'nourine' && !/normal/i.test(q)); if (!q || used.has(q) || k === 'jvp' && /flat|low|empty|not vis|collaps/i.test(q) || k === 'cool' && out.some(o => o[0] === 'mott') || k === 'warm' && /cool|cold/i.test(q)) continue;
      const own = q.replace(/^(and|with|a|an|the) /i, ''), t = own.length <= 38 && !/^(HR|BP|GCS|SpO)/.test(own) ? own[0].toUpperCase() + own.slice(1) : k === 'murmur' ? (/rub/i.test(q) ? 'Rub heard here' : /S3|gallop/i.test(q) ? 'Extra heart sound' : /quiet|muffled|distant/i.test(q) ? 'Quiet heart sounds' : 'Murmur heard here') : w; out.push([k, t]); used.add(q); if (out.length > 1) break; }
    if (out.length < 2 && id !== 'normal' && H6.cause?.[id]?.[1]) out.push(['cause', H6.cause[id][1]]);
    return out;
  }
  const postOf = (id, v) => { const e = window.__heartPT?.[id]?.ex || ''; return /upright|orthopn|leaning forward|sitting/i.test(e) || (v.paop > 24 && v.sbp > 60) ? 'upright' : (v.sbp || 120) < 70 || /unrespons|lying flat/i.test(e) ? 'flat' : 'semi'; };
  const lookOf = id => { const w = window.__heartPT?.[id]?.who; if (!w || !window.CaseWalk?.lookOf) return undefined; const m = /(\d+)[- ](day|week|month|year)/.exec(w); return window.CaseWalk.lookOf(w, id, m ? m[2] === 'year' ? +m[1] : 0 : /newborn|term baby|baby/i.test(w) ? 0 : 40); };
  // the pump step for cases whose pressure curves say most: title and words, with the numbers of this patient
  const PD = {
    as: ['The narrow valve slows the pulse', v => `The left ventricle pushes against a narrow way out, so the artery curve rises slowly and peaks late. BP is ${v.sbp}/${v.dbp}: the two numbers are close together because each beat gets out slowly. The thick wall fills poorly, so the pressure in the left atrium is ${v.paop} mmHg.`],
    ar: ['Blood falls back: the pulse collapses', v => `The aortic valve leaks, so blood falls back into the ventricle between beats. The artery curve drops fast and the diastolic pressure (the lower number) is ${v.dbp} mmHg. The left ventricle now fills from two sides, and the pressure behind it is ${v.paop} mmHg (normal 6 to 12).`],
    ms: ['The left atrium cannot empty', v => `Blood has to squeeze through a tight mitral opening. The pressure in the left atrium stays high after the valve opens and falls slowly: ${v.paop} mmHg here. The ventricle beyond it is underfilled, so BP is ${v.sbp}/${v.dbp}. At a rate of ${v.hr} there is even less time to fill.`],
    mr: ['The leak writes a tall wave', v => `Part of every beat goes the wrong way. Look at the lowest curve: each squeeze sends a tall v wave into the left atrium, and the average there is ${v.paop} mmHg. What is left goes forward, so BP is ${v.sbp}/${v.dbp}.`],
    hcm: ['The way out shuts in the middle of the beat', v => `The first part of each beat leaves fast: the spike. Then the mitral leaflet is pulled against the thick septum and blocks the way out: the dip. The rest leaves slowly: the dome. BP is ${v.sbp}/${v.dbp} at a rate of ${v.hr}. Less blood in the heart or a stronger squeeze makes the block worse.`],
    tamp: ['The sac squeezes the heart: both sides show the same pressure', v => `Fluid in the sac presses on all chambers. The right atrium is ${v.cvp} mmHg and the left atrium ${v.paop} mmHg: almost the same, because the sac sets both. The y descent is missing, since the ventricles cannot take in blood quickly. With each breath in, the top number of BP (${v.sbp}/${v.dbp}) sinks.`],
    eff: ['Fluid in the sac, but the heart still fills', v => `Fluid collected around the heart over months, and the sac stretched as it came, so the pressure inside the sac stays low. The right atrium holds ${v.cvp} mmHg. The y descent is still there, because the ventricles can take in blood. With each breath in the top number of BP (${v.sbp}/${v.dbp}) sinks by less than 10 mmHg, which is why this is not tamponade.`],
    con: ['A stiff shell stops filling early', v => `The heart fills fast for a moment and then stops, as if it hit a wall. That makes the sharp dips in the right atrial curve. The right side is ${v.cvp} mmHg and the left ${v.paop} mmHg. BP is ${v.sbp}/${v.dbp}.`],
    dist: ['The vessels are open: high flow, low pressure', v => `The pump itself works: cardiac index ${v.ci} (normal 2.5 to 4). But the vessels have relaxed, with a resistance of ${v.svr} (normal 800 to 1200), so blood runs off fast and the diastolic pressure (the lower number) is only ${v.dbp}. Little blood waits in front of the heart: right atrium ${v.cvp} mmHg.`],
    hypo: ['The heart squeezes an almost empty chamber', v => `The ring closes almost completely with each beat, because there is little blood in it. The right atrium holds ${v.cvp} mmHg and the left ${v.paop} mmHg: both close to empty. The artery curve is thin (BP ${v.sbp}/${v.dbp}) and swings with each breath, a sign that fluid or blood will help.`],
    rv: ['The right side fights the lungs, the left side runs dry', v => `The right ventricle pushes against a high pressure in the lung artery (${v.pas}/${v.pad} mmHg, normal about 25/10). It stretches and presses the septum into the left ventricle. Blood waits behind it (right atrium ${v.cvp} mmHg) while the left side gets too little: BP ${v.sbp}/${v.dbp}.`],
    tr: ['Every beat pushes blood back into the veins', v => `The tricuspid valve leaks, so the right ventricle squeezes blood back into the right atrium. The middle curve shows one tall wave with each beat, and the average is ${v.cvp} mmHg (normal 2 to 8). That pressure reaches the neck veins and the liver.`],
    pump: ['A weak squeeze: low in front, high behind', v => `The ring hardly closes. Little blood goes forward: cardiac index ${v.ci} (normal 2.5 to 4) and BP ${v.sbp}/${v.dbp}. What does not leave waits behind the heart: the left atrium is at ${v.paop} mmHg (normal 6 to 12), so fluid leaks into the lungs.`],
    rvp: ['The bruised right side passes on too little', v => `The right ventricle lies just behind the breastbone and takes the blow. It squeezes weakly, so blood waits in front of it (right atrium ${v.cvp} mmHg) and the left side gets too little. BP is ${v.sbp}/${v.dbp}.`]};
  // how this body answers: the state comes from the numbers of the case
  function react(id, s, v, h) {
    const map = Math.round((v.sbp + 2 * v.dbp) / 3), age = /(\d+)[- ]?(day|week|month)|newborn|baby/i.test(window.__heartPT?.[id]?.who || ''), dist = /septic|anaph|vasopleg|mediast|aefist/.test(id), ma = /^(cpb|ecmo|lvad|harlequin)$/.test(id);
    const neu = /^(orthohypo)$/.test(id);   // the order is written, but the nerve endings cannot answer it
    const st = !(v.sbp > 30) || (v.ci != null && v.ci <= .6 && !(v.hr > 0)) ? 'stop' : dist ? 'open' : v.sbp >= 150 ? 'high' : ma ? 'mach' : neu ? 'neuro' : v.hr > 0 && v.hr < 60 ? 'block' : 'cold', wet = v.paop > 20 && st !== 'stop';
    const cau = (H6.cause?.[id]?.[1] || s.title).replace(/^./, q => q.toUpperCase()), sv = v.svr && !age ? `, SVR ${v.svr}` : '';
    const T = {stop: 'No flow: no reflex can help until the heart is restarted', open: 'Heart races, but the open vessels do not obey', high: 'The alarm system is stuck on: pressure is already too high', mach: 'The machine carries the flow, the vessels still react', block: 'The body calls for more beats, but the heart cannot answer', neuro: 'The order goes out, and nothing answers it', cold: wet ? 'Blood goes to the brain first, while the lungs fill' : 'Blood goes to the brain first, the skin and kidneys wait'}[st];
    const D = {
      stop: `<b>What set it off:</b> ${cau}. The heart gives no useful flow, so the alarm from the pressure sensors has nothing to work with. The brain uses up its oxygen in about 10 to 20 seconds and the person passes out. After 4 to 6 minutes without flow brain cells start to die. Chest compressions give only a part of the normal flow, so every pause counts.`,
      open: `<b>What set it off:</b> ${cau}. BP ${v.sbp}/${v.dbp} (mean ${map}) tells the sensors in the neck and the aorta that pressure is low. The brainstem drives the heart to ${v.hr} a minute, and the output is high (cardiac index ${v.ci}). But the small arteries are held open${v.svr ? ` (resistance ${v.svr}, normal 800 to 1200)` : ''} and do not tighten on command. That is why the skin is warm although the organs are short of pressure. The kidneys get too little push to filter.`,
      high: `<b>What set it off:</b> ${cau}. Here the pressure is too high, not too low: ${v.sbp}/${v.dbp} (mean ${map}). Stress hormones squeeze the small arteries${v.svr ? ` (resistance ${v.svr}, normal 800 to 1200)` : ''}, and the kidneys add angiotensin, which squeezes them more. The heart has to push against all of that${wet ? `, so pressure backs up into the lungs (${v.paop} mmHg)` : ''}. Treatment works by calming this loop.`,
      mach: `<b>What set it off:</b> ${cau}. The machine now sets most of the flow (index ${v.ci}), so the pulse can be weak or missing: ${v.sbp}/${v.dbp}. Judge by the mean arterial pressure (MAP) (${map}). The vessels still answer to stress hormones and drugs, and the kidneys still react to a low pressure.`,
      block: `<b>What set it off:</b> ${cau}. BP ${v.sbp}/${v.dbp} (mean ${map}) sets off the alarm. Normally the heart would speed up at once, but it stays at ${v.hr} a minute. So the body can only tighten the vessels: the hands get cold and the kidneys hold back salt and water. Output stays low${v.ci ? ` (cardiac index ${v.ci})` : ''} until the rate is fixed.`,
      neuro: `<b>What set it off:</b> ${cau}. BP ${v.sbp}/${v.dbp} (mean ${map}) unloads the pressure sensors in the neck and the aorta, and they report it correctly. The brainstem writes the right order and sends it down the spinal cord. What is missing is the last step: the nerve endings at the vessels and on the heart itself hold clumps of alpha-synuclein and have almost no norepinephrine left to release. So the small arteries never tighten${v.svr ? ` (resistance ${v.svr}, normal 800 to 1200, where it should be far higher while he is upright)` : ''}, blood stays in the belly and legs, and the heart speeds up by only a few beats, to ${v.hr} a minute. A healthy person losing this much pressure would be running at 110 or more.`,
      cold: `<b>What set it off:</b> ${cau}. BP ${v.sbp}/${v.dbp} (mean ${map}) unloads the pressure sensors in the neck and the aorta. The brainstem drives the heart to ${v.hr} a minute and tightens the small arteries${v.svr && !age ? ` (resistance ${v.svr}, normal 800 to 1200)` : ''}. That keeps blood for the brain and heart. ${/warm (hand|trunk)|warm and wet/i.test(window.__heartPT?.[id]?.ex || '') ? 'Her hands stay warm, which is the usual picture when the blood still moves but the veins are full, and the kidneys still hold back salt and water.' : 'The skin turns cold and the kidneys make little urine.'} ${wet ? `The price: the squeezed vessels make a weak left side push harder, and the pressure behind it (${v.paop} mmHg) floods the lungs.` : v.cvp > 12 ? `Blood is not missing: it waits in front of the heart (right atrium ${v.cvp} mmHg).` : v.cvp < 5 ? `The tank is low: the right atrium holds only ${v.cvp} mmHg, so the heart has little to pump.` : `This works for a while only: each hour of low flow lets acid build up.`}`};
    const he = {stop: 'Heart: no useful beat', open: `Heart: ${v.hr} a minute, high flow`, high: `Heart: ${v.hr} a minute against high pressure`, mach: `Machine flow, index ${v.ci}`, block: `Heart: stuck at ${v.hr} a minute`, neuro: `Heart: only ${v.hr} a minute`, cold: `Heart: ${v.hr} a minute, low flow`}[st];
    return {t: 'How the body reacts', lv: 'Whole body', anim: 'react11', d: D[st], sync: {tx: -1, view: s.view || 'front', see: false, flow: false},
      p: {id, s: st, v, h, skin: lookOf(id)?.skin, mott: /mottl/i.test(window.__heartPT?.[id]?.ex || ''), title: T, he, br: st === 'stop' ? 'Brain: no flow' : st === 'high' ? `Brain: mean ${map}, too high` : `Brain: mean BP ${map}` + (age || map >= 65 ? '' : ', needs 65'), ve: {stop: 'Arteries: empty', open: 'Arteries open' + sv, high: 'Arteries squeezed' + sv, mach: 'Arteries' + sv, neuro: 'Arteries stay wide' + sv}[st] || 'Arteries tight' + sv, sk: {stop: 'Skin gray, no pulse', open: 'Skin warm and red', high: 'Skin: vessels tight', mach: 'Skin: check refill, not pulse', neuro: 'Skin warm and dry'}[st] || (/warm (hand|trunk)|warm and wet/i.test(window.__heartPT?.[id]?.ex || '') ? 'Skin warm, veins full' : 'Skin cold, slow refill'), ki: {stop: 'Kidney: no urine', open: 'Kidney: too little push', high: 'Kidney adds angiotensin', mach: 'Kidney: watch the urine', neuro: 'Kidney: too little push'}[st] || (v.cvp > 14 ? 'Kidney: low flow, full veins' : 'Kidney holds back water'), rows: []}};
  }
  // the third line of the outcome graph: oxygen, or the number that changes most in this patient
  function trend3(v, l) {
    const o = [['paop', 'Left atrial pressure', '#ffd34a', 0, 45, 10, ' mmHg'], ['cvp', 'Right atrial pressure', '#8ab4ff', 0, 35, 8, ' mmHg'], ['ci', 'Cardiac index', '#ffb06a', 0, 6, 1.1, '']].map(q => [Math.abs((l[q[0]] ?? v[q[0]] ?? 0) - (v[q[0]] ?? 0)) / q[5], q]).sort((a, b) => b[0] - a[0])[0], ds = Math.abs((l.spo2 ?? v.spo2 ?? 97) - (v.spo2 ?? 97)) / 6;
    if (o[0] > ds && o[0] > .25 && v[o[1][0]] != null) { const [k, n, col, lo, hi, , unit] = o[1]; return {n, col, a: v[k], b: l[k] ?? v[k], lo, hi, unit, k}; }
    const none = v.spo2 === 0;   // no pulse: the clip on the finger reads nothing
    return {n: 'SpO₂', col: '#5fd0ff', a: none ? 0 : v.spo2 || 97, b: l.spo2 || Math.max(94, v.spo2 || 97), lo: none ? 0 : 50, hi: 100, unit: '%', k: 'spo2'};
  }
  // the outcome curves pass through the numbers each treatment leaves behind, in the order the treatments are given
  function via(S, k, txs) { const n = txs.length, P = [[0, S.a]]; let cur = S.a; txs.forEach((t, i) => { const at = (i + 1) / (n + 1.5), val = t.set?.vit?.[k]; if (val == null) return; P.push([at, cur], [Math.min(.99, at + .5 / (n + 1.5)), val]); cur = val; }); if (P.length < 2) return S; P.push([1, cur]); S.b = cur; S.f = f => { for (let i = 1; i < P.length; i++) if (f <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], u = x1 > x0 ? (f - x0) / (x1 - x0) : 1; return y0 + (y1 - y0) * u * u * (3 - 2 * u); } return cur; }; return S; }
  function build(id) {
    const sim = window.__sim, s = sim?.cur; if (!s || s.id !== id) return null;
    const v = s.vit || {}, m = mechOf(s), sd = sim.study?.(id) || {}, steps = [];
    const signs = (s.find || []).slice(0, 4);
    steps.push({t: 'The patient', lv: 'Bedside', anim: 'patient', p: {id, hr: v.hr, spo2: SPX(id, v.spo2), rr: v.rr, bp: v.sbp ? v.sbp + '/' + v.dbp : null, posture: id === 'pronearrest' ? 'prone' : postOf(id, v), sg: signsOf(id), look: lookOf(id), o2: id === 'pronearrest' ? 'ett' : (SPX(id, v.spo2) || 98) < 92 ? 'mask' : 'none', distress: (v.sbp || 120) < 90 || (v.hr || 70) > 130 ? .6 : 0, signs: [s.title], flat: /asys/.test(PAT(id) || '') || ['pea', 'pregarrest'].includes(id), vf: PAT(id) === 'vf' || PAT(id) === 'tdp', st: PAT(id) === 'stemi' || s.st ? .3 : 0, pleth: (v.sbp || 120) < 80 ? .3 : 1},
      d: (window.__heartPT?.[id] ? '<b>' + window.__heartPT[id].who + '.</b> ' + window.__heartPT[id].story : s.sum), li: [window.__heartPT?.[id]?.ex ? 'Exam: ' + window.__heartPT[id].ex : '', `HR ${v.hr ?? '--'}, BP ${v.sbp ?? '--'}/${v.dbp ?? '--'}, SpO₂ ${v.spo2 ?? '--'}%, RR ${v.rr ?? '--'}`, v.ci != null ? `Cardiac index ${v.ci}, CVP ${v.cvp}, PAOP ${v.paop}, SvO₂ ${v.svo2}%` : ''].filter(Boolean), three: 'The 3D heart shows this patient before treatment', sync: {tx: -1, view: s.view || 'front'}});
    steps.push({t: 'What went wrong', lv: m.a === 'cor_occl' || m.a === 'ion' || m.a === 'myo_isch' ? 'Cell level' : 'Inside the heart', anim: H6.pic1?.[id]?.[0] || m.a, p: H6.pic1?.[id]?.[1] || (SPOT[m.a] || /^(block|device|ion)$/.test(m.a) ? Object.assign({id}, m.p) : m.p), d: m.d || s.sum, three: 'The 3D view moves to where it is happening', sync: {tx: -1, focus: true}});
    if (m.a === 'cor_occl' && !['stable', 'kawasaki'].includes(m.key)) { const cx = (s.vis?.clot || [])[0] || Object.entries(s.vis?.inf || {}).sort((a, b) => b[1] - a[1])[0]?.[0], c0 = TERR[cx] ? cx : 'lad'; const tr = TERR[c0] || TERR.lad;
      steps.push({t: 'Inside the heart muscle', lv: 'Tissue level', anim: 'myo_isch', p: {a0: tr[0], a1: tr[1], sub: SUB.test(id) ? 1 : 0, id, title: SUB.test(id) ? 'Only the inner layer of the wall runs short: ' + WALL[c0] : 'The damage spreads outward: ' + WALL[c0]}, d: '<b>In this patient:</b> ' + WALL[c0] + (SUB.test(id) ? ' is short of blood, and only its inner layer is hurt. ' : ' is losing its blood supply. ') + 'Within seconds of losing flow the muscle switches to anaerobic metabolism: ATP falls, lactate and H⁺ build up and contraction stops (the wall goes still: hypokinesis). The Na/K pump fails, calcium floods in and, after about 20 to 40 minutes, cells start to die, first under the endocardium and then outward toward the epicardium over 3 to 6 hours. Dying cells leak troponin. Potassium leaking from injured cells changes the ST segment on the EKG.', three: 'The pale area on the 3D heart is the infarcting territory', sync: {tx: -1, focus: true, see: false}}); }
    const h4 = h4From(s);
    // the four-chamber picture is used once: cases whose first picture already shows the chambers get the short-axis slice and the pressure-volume loop here
    const own = H6.pumpOwn?.[id], usedPump = (H6.prog?.[id] || []).some(x => x[0] === 'pump8'), slice = !usedPump && H6.pump8?.has(m.a) && !H6.chd[id], pumpA = H6.chd[id] ? 'organs8' : slice ? 'pump8' : 'heart4', lowOut = Math.max(.15, Math.min(1, (v.ci ?? 2.8) / 2.8));
    steps.push({t: 'What it does to the heart as a pump', lv: 'Organ level', anim: pumpA, p: pumpA === 'pump8' ? {id, press: H6.press?.[id], af: PAT(id) === 'af', wax: id === 'amyloid' ? '#c89a86' : undefined, blood: /rupture|stabtampo|postopbleed/.test(id), h: h4, v, kid: s.kid, still: !(v.sbp > 0) && s.g === 'Cardiac arrest', title: PD[H6.press?.[id]] ? PD[H6.press[id]][0] : 'One beat of this heart: the squeeze, and the pressure it makes'} : pumpA === 'organs8' ? {lo: lowOut, v, kid: s.kid, title: 'What this heart delivers to the organs'} : Object.assign({}, h4, {title: 'The four chambers in this patient: ' + s.title.split('(')[0].trim(), side: [[s.kid ? `Cardiac index ${v.ci ?? '--'} L/min/m² (normal 2.5–4)` : `CO ${v.co ?? '--'} L/min (normal 4–8)`, '#ffd7a8'], [`CVP ${v.cvp ?? '--'} · PAOP ${v.paop ?? '--'} mmHg`, '#cfe0ec'], [s.kid ? `SvO₂ ${v.svo2 ?? '--'}% · SpO₂ ${v.spo2 ?? '--'}%` : `SVR ${v.svr || '--'} · SvO₂ ${v.svo2 ?? '--'}%`, '#cfe0ec']]}), d: (pumpA === 'pump8' && PD[H6.press?.[id]] ? PD[H6.press[id]][1](v) + ' ' : pumpA === 'pump8' ? 'The ring is the left ventricle cut across, with the right ventricle beside it. The loop on the right is one heartbeat: its width is the blood pumped, its height is the pressure. The gray loop is a healthy heart. ' : pumpA === 'organs8' ? 'Every organ takes its share of the output. The brain and heart are served first; the gut, kidneys and skin give up their share when there is too little. ' : 'Blue beads are deoxygenated blood (right heart to the lungs), red beads oxygenated blood (left heart to the body). ') + (s.find || []).slice(0, 2).join('. ') + '.', three: 'The 3D heart shows this step, with blood flow on', sync: {tx: -1, see: true, flow: true}});
    if (own) Object.assign(steps[steps.length - 1], {anim: own[0], p: own[1], d: own[2]});
    (sd.course || []).slice(0, 3).forEach((c, i) => steps.push({t: 'How it progresses: ' + c.when, lv: 'Over time', ...stageScene(id, i, s, c), d: c.text, three: c.set ? 'The 3D heart and monitor change to this stage' : null, sync: {stage: i}}));
    const comp = /shock|tamponade|pe$|hypovol|septic|anaph|cshock/i.test(m.key + s.g + s.id) || (v.sbp && v.sbp < 95);
    if (s.id === 'vasovagal') steps.push({t: 'How the body reacts', lv: 'Whole body', anim: 'reflex', p: {sensor: 'Trigger: needle, pain, standing', hr: Math.min(48, v.hr || 40), vaso: false, kidney: false, vagal: 1, title: 'Vasovagal: the reflex runs the wrong way for a moment', lines: ['Vagus nerve: the heart slows', 'Sympathetic nerves go quiet: vessels open, pressure falls', 'Lie flat, legs up: recovers in seconds']},
      d: 'A trigger (a needle, pain, fear, long standing) sets off a burst in the <b>vagus nerve</b>, so the heart slows, while the <b>sympathetic nerves go quiet</b>, so the vessels open. Pressure falls and the brain is short of blood for some seconds. Lying flat with the legs up brings blood back to the heart and the person wakes quickly.', sync: {view: 'front'}});
    else if (comp || m.a === 'pump') steps.push(react(id, s, v, h4));
    steps.push({t: 'What you find', lv: 'Tests', anim: 'ecg', p: {pat: PAT(id) || (s.st ? 'stemi' : 'nsr'), hr: Math.min(220, v.hr || 75), lead: s.lead || 'II', id, lead2: s.lead === 'V1' ? 'II' : /^lad/.test(s.st || '') ? 'V3' : /^rca/.test(s.st || '') ? 'III' : s.st ? 'aVL' : 'V1', vit: v, title: 'EKG and hemodynamics: ' + ((s.find || [])[0] || '').split(/[,;]/)[0], sub: ''}, d: '<b>Key findings</b>', li: [...(s.find || []).slice(0, 7), ...(window.__heartPT?.[id] ? ['<b>This patient\'s labs:</b> ' + window.__heartPT[id].labs, '<b>This patient\'s EKG and imaging:</b> ' + window.__heartPT[id].img] : [])], three: 'Open the 12-lead (EKG menu) to see every lead live', sync: {tx: -1, view: s.view || 'front'}});
    (s.tx || []).slice(0, 5).forEach((t, i, arr) => { const [a, p] = txAnim(t, s, i); if (/^(tx_(shock|pace|adenosine|ratectl|ion)|abl8)$/.test(a)) Object.assign(p, {id, ti: i}); if (CARD[a]) { const vb = a === 'tx_shock' && i > 0 && !/^(preaf|af|flutter|svt|vt|vf|tdp|pmvt)/.test(s.rhythm) ? Object.assign({}, v, s.tx[i - 1].set?.vit) : v; Object.assign(p, {id, v0: vb, v: Object.assign({}, v, t.set?.vit), press: H6.press?.[id], af: PAT(id) === 'af', s: /septic|anaph|vasopleg|mediast|aefist/.test(id) ? 'open' : ''}); if (a === 'tx_pci') { const o = art3(s); Object.assign(p, {k: {tight: 'tight', tear: 'tear', stent: 'stent'}[H6.cause?.[id]?.[0]] || 'clot', terr: o[0], name: id === 'lmain' ? 'left main' : o[1]}); } } if (/8$/.test(a) && a !== 'cabg7') { p.v0 = v; p.v = Object.assign({}, v, t.set?.vit); if (!p.title) p.title = t.label; } steps.push({t: `Treatment ${i + 1} of ${arr.length}: ${t.label}`, lv: 'Treatment', anim: a, p, tx: 1, d: t.note, li: i === 0 ? (s.mgmt || []).slice(0, 7) : null, three: 'Applied to the 3D heart and the monitor: ' + t.label, sync: {tx: i, focus: 'quiet'}}); const x = H6.more?.[id]?.[i]; if (x) steps.push({t: x.t, lv: x.lv || 'Tests', anim: x.a, p: x.p, d: x.d, li: x.li || null, sync: {tx: i, focus: 'quiet'}}); });
    if (!(s.tx || []).length && (s.mgmt || []).length) steps.push({t: 'Management', lv: 'Treatment', anim: H6.mgmt?.[id]?.[0] || 'tx_generic', p: H6.mgmt?.[id] ? Object.assign({}, H6.mgmt[id][1]) : {drug: (s.mgmt[0] || '').split(/[,:(]/)[0], title: (s.mgmt[0] || '').split('.')[0]}, d: '', li: s.mgmt.slice(0, 6), sync: {tx: -1, view: s.view || 'front'}});
    const last = s.tx?.length ? s.tx[Math.min(4, s.tx.length - 1)].set?.vit || {} : {}, TX5 = (s.tx || []).slice(0, 5);
    steps.push({t: (sd.avoid || []).length ? 'What to watch, and which drugs to avoid' : 'What to watch', lv: 'Course', anim: 'trend', p: {series: [via({n: v.hr === 0 ? 'Pulse' : 'HR', col: '#5fe08a', a: v.hr ?? 75, b: last.hr || Math.max(60, Math.min(100, v.hr || 75)), lo: 0, hi: v.hr > 190 ? 250 : 200}, 'hr', TX5), via({n: 'SBP', col: '#ff9ab0', a: v.sbp === 0 ? 0 : v.sbp || 110, b: last.sbp || Math.max(100, Math.min(140, v.sbp || 110)), lo: 0, hi: 220}, 'sbp', TX5), (q => via(q, q.k, TX5))(trend3(v, last))], marks: (s.tx || []).slice(0, 5).map((t, i, a) => ({n: t.label.split(/[,(]/)[0].trim(), at: (i + 1) / (a.length + 1.5)}))},
      d: (s.watch || []).length ? '<b>Watch for:</b>' : '', li: (s.watch || []).slice(0, 6).concat((sd.use || []).slice(0, 2).map(x => '✓ ' + x)), warn: (sd.avoid || []).length ? '<b>Avoid or use with care:</b><br>' + sd.avoid.slice(0, 3).join('<br>') : null, sync: {keep: true}});
    if (H6.assign) { const cause = stageOf(s, false), org = stageOf(s, true), ok = id !== 'normal', base = {view: [cause, org].some(x => x && H6.sig(x) === 'front||') ? 'left' : 'front', tags: [], cap: ''};
      steps.forEach(st => { if (st.p && /^tx_(antiarr|ion)$/.test(st.anim) && !st.p.cid) st.p = Object.assign({cid: id}, st.p); }); H6.id = id; H6.assign(steps, steps.map((st, i) => i === 0 ? ok ? null : base : !ok ? null : st.t === 'What went wrong' ? cause : /as a pump/.test(st.t) ? (org && cause && H6.sig(org) !== H6.sig(cause) && st.anim !== 'pump8' && !own ? org : null) : /device closure/i.test(st.t) ? Object.assign({}, cause, {zoom: 'septum'}) : null), !!H6.chd[id] || ['tga', 'pda', 'fontan'].includes(id), {LAD: 'lad', RCA: 'rca', LCx: 'lcx', 'Right coronary': 'rca', Circumflex: 'lcx'}[ART(s)] || 'lad'); }
    if (H6.chd[id]) for (const st of steps) if (st.anim === 'heart4') { st.anim = 'chd6'; st.p = {kind: H6.chd[id], mode: 'open', title: st.p.title}; }
    return {title: s.title, steps};
  }
  // the scene for one stage of 'How it progresses'
  // headings stay readable: a long sentence is cut at a natural break (the step text below has all of it)
  function short(s, max = 95) {
    if (s.length <= max) return s;
    const at = [...s.matchAll(/, | \(|; |: /g)].map(m => m.index).filter(i => i > 35 && i <= max && (s.slice(0, i).split('(').length === s.slice(0, i).split(')').length));
    return at.length ? s.slice(0, at[at.length - 1]) : s;
  }
  function stageScene(id, i, s, c) {
    const x = H6.prog?.[id]?.[i], title = short(c.when + ': ' + c.text.split('.')[0]), v = Object.assign({}, s.vit, c.set?.vit);
    if (!x) return {anim: 'heart4', p: Object.assign({}, h4From(s, c.set), {title})};
    return {anim: x[0], p: Object.assign({v: c.set?.vit || x[0] === 'pump8' ? v : undefined, title, age: ageBand(id, s)},
      x[0] === 'pump8' ? {h: h4From(s, c.set), kid: s.kid} : x[0] === 'organs8' ? {kid: s.kid} : {}, x[1])};
  }
  // how old this patient is, so a picture never shows adult normals to a baby: '' adult, 'inf' under a year, 'child' 1 to 12
  function ageBand(id, s) {
    const who = window.__heartPT?.[id]?.who || '';
    if (s?.kid || /\b\d+[- ]?(day|week|month)s?[- ]old|newborn|\bbaby\b|\binfant\b/i.test(who)) return 'inf';
    const y = who.match(/\b(\d{1,2})[- ]year[- ]old/i);
    return y && +y[1] <= 12 ? 'child' : '';
  }
  H6.ageBand = ageBand;
  // ---------------------------------------------------------------- move the 3D heart with the steps
  function sync(steps, i, w) {
    const sim = window.__sim; if (!sim || sim.cur?.id !== w.id) return;
    const y = steps[i].sync || {};
    if (y.keep) { const x = y.shot; if (x) { sim.walkSync?.(true); try { stage(sim, x); } finally { sim.walkSync?.(false); } } sim.caption?.({head: `Step ${i + 1} of ${steps.length}: ${steps[i].t}`, cap: x?.cap || '', keys: x?.flow ? FLOWK : []}); return; }
    sim.walkSync?.(true); try { move(sim, y, steps[i], i, steps.length); } finally { sim.walkSync?.(false); }
  }
  const REDK = '#e0302a', BLUEK = '#4a68e8', YEL = '#ffc83a', PALE = '#cfae9c', MUS = '#a8483c';
  const FLOWK = [[REDK, 'Oxygen-rich blood'], [BLUEK, 'Oxygen-poor blood']], WIRE = [[YEL, "Conduction system: the heart's wiring"]];
  const ARTN = {LAD: ['lad', 'LAD'], RCA: ['rca', 'Right coronary artery'], LCx: ['lcx', 'Circumflex artery']};
  // How the 3D heart shows each kind of problem: which cutaway or view, which layers, what is labeled and what the colors mean.
  function stageOf(s, organ) {
    if (H6.stage[s.id]) return H6.stage[s.id];
    const {a, p, key} = mechOf(s), k = p.kind, f = (cut, tags, cap, keys = FLOWK) => ({cut, flow: true, tags, cap, keys}), w = (tags, cap, view) => ({see: true, cond: true, view: view || 'front', tags, cap, keys: WIRE});
    const pump4 = f('4ch', [['cLV', 'Left ventricle'], ['cRV', 'Right ventricle']], 'Cut open from the front: right heart on the left of the picture, left heart on the right. Watch how far the walls move in.');
    if (a === 'cor_occl') { if (organ) return Object.assign(pump4, {cap: 'Cut open: the wall fed by the diseased artery squeezes less than the rest.', keys: [...FLOWK, [PALE, 'Muscle short of blood']]});
      const an = Object.entries({LAD: /lad|descending|left main/i, RCA: /rca|right coronary/i, LCx: /lcx|circumflex/i}).filter(([, re]) => re.test(p.art || s.title)).map(([n]) => [n, ARTN[n]])[0]; const [fk, nm] = an ? an[1] : ARTN.LAD, w1 = {stenosis: 'narrowed here', spasm: 'spasm here', scad: 'torn wall here', demand: 'supply too low', kawasaki: 'aneurysm'}[k] || (s.id === 'aivr' ? 'just opened with a balloon' : 'blocked here');
      return {focus: fk, see: false, tags: [[fk, nm + ': ' + w1]], cap: s.id === 'aivr' ? 'The outside of the heart. The artery is open again, and blood returns to the muscle that was starved.' : 'The outside of the heart. The muscle beyond the problem in the artery is short of blood.', keys: [[REDK, 'Coronary artery'], [PALE, s.id === 'aivr' ? 'Muscle that was short of blood' : 'Muscle short of blood'], ['#6a5a98', 'Cardiac vein']]}; }
    if (a === 'pump') return f('4ch', [['cLV', {sys: 'Weak left ventricle', dias: 'Stiff left ventricle', stress: 'Stunned apex', inflam: 'Inflamed muscle'}[k] || 'Weak left ventricle'], ['cLA', 'Pressure backs up here']], {dias: 'The left ventricle squeezes well but is too stiff to fill, so pressure rises behind it.', stress: 'The apex barely moves while the base squeezes hard.'}[k] || 'The left ventricle moves in only a little with each beat, so blood waits behind it.');
    if (a === 'shock_vol') return f('4ch', [['cLV', k === 'hypo' ? 'Underfilled left ventricle' : 'Left ventricle'], ['cRA', k === 'hypo' ? 'Little blood returning' : 'Venous return falls']], k === 'hypo' ? 'The heart squeezes hard, but there is too little blood in it.' : 'The pump works. The vessels of the body have opened up, so too little blood comes back to it.');
    if (a === 'tamponade') return f('4ch', p.slow ? [['cRV', 'Right ventricle: keeps its shape'], ['cRA', 'Right atrium: pressure 12 mmHg']] : [['cRV', 'Right ventricle squeezed'], ['cRA', 'Right atrium squeezed']], p.slow ? 'Fluid has collected around the heart over months. The sac stretched as it came, so the chambers keep their shape and still fill.' : 'Fluid in the sac around the heart presses on the thin right side, which cannot fill.', [...FLOWK, ['#e8cf86', 'Fluid in the pericardium']]);
    if (a === 'pericard') return organ ? pump4 : {view: 'front', see: false, layer: 'peri', tags: [['peri', k === 'constrict' ? 'Thick, stiff pericardium' : 'Inflamed pericardium']], cap: k === 'constrict' ? 'The pericardium is a rigid shell: the heart cannot stretch to fill.' : 'The pericardium is the sac around the heart. It rubs on the heart with each beat.', keys: [['#e9d9b0', 'Pericardium']]};
    if (a === 'valve') { const T = {as: ['AV', 'Narrowed aortic valve'], ar: ['AV', 'Leaking aortic valve'], ms: ['MV', 'Narrowed mitral valve'], mr: ['MV', 'Leaking mitral valve'], tr: ['TV', 'Leaking tricuspid valve'], mvp: ['MV', 'Floppy mitral valve'], pvt: ['MV', 'Clot on the valve'], veg: ['AV', 'Infected growth (vegetation)'], tveg: ['TV', 'Infected growth (vegetation)'], myxoma: ['cLA', 'Tumor in the left atrium']}[k] || ['AV', 'Diseased valve'];
      return f(k === 'tveg' || k === 'tr' || k === 'myxoma' || /^M/.test(T[0]) ? '4ch' : 'lax', [T, ['cLV', 'Left ventricle']], {as: 'The stiff valve opens only a slit, so the left ventricle has to push much harder.', ar: 'Blood falls back into the left ventricle after each beat.', ms: 'Blood struggles to get from the left atrium into the left ventricle.', mr: 'With each squeeze some blood shoots back into the left atrium.', tr: 'With each squeeze blood shoots back into the right atrium and on into the veins of the body.', mvp: 'The leaflets billow back into the left atrium with each squeeze.'}[k] || 'The cut passes through the diseased valve so you can watch it open and close.', [...FLOWK, ['#eadcc4', 'Valve leaflets and their cords']]); }
    if (s.id === 'mat') return organ ? f('4ch', [['cLA', 'Atria squeeze, but at uneven times'], ['cLV', 'Fast, uneven beats']], 'Every beat still starts with a squeeze of the atria. The ventricles have little time to fill.') : w([['cRA', 'Several spots fire in turn'], ['avn', 'AV node: passes each beat on']], 'See-through heart. Several irritated spots in the atria fire one after the other. Each of them starts a whole beat, so the atria still squeeze.');
    if (a === 'af') return organ ? f('4ch', [['cLA', 'Atria quiver, no squeeze'], ['cLV', 'Irregular beats']], 'Without the atrial squeeze the ventricles fill less.') : w([['cLA', 'Atria quiver'], ['avn', 'AV node: lets some beats through']], 'See-through heart. The atria shake instead of squeezing, and the AV node passes beats on irregularly.');
    if (a === 'reentry') return organ ? f('4ch', [['cLV', 'Too little time to fill']], 'At this rate the ventricles have little time to fill between beats.') : w({flutter: [['cRA', 'Loop around the right atrium'], ['avn', 'AV node']], avnrt: [['avn', 'Loop inside the AV node']], avrt: [['avn', 'Down the AV node'], ['cLA', 'Back up an extra pathway']], vt: s.id === 'lvaneur' ? [['apex', 'Loop around the thin scar at the tip']] : [['cLV', 'Loop around a scar']]}[k] || [['avn', 'AV node']], 'See-through heart. The signal runs round and round in a loop, and each lap makes a beat.');
    if (s.id === 'brugada' && organ) return Object.assign(pump4, {cap: 'Cut open: between two attacks the pump is healthy. All four chambers have their normal size and squeeze.'});
    if (a === 'vf') return organ ? f('4ch', [['cLV', 'No useful squeeze']], 'The walls quiver and no blood is pumped.') : w([['cLV', 'Chaotic signals'], ['sn', 'Sinus node: overridden']], 'See-through heart. Many signals wander through the ventricles at once, so they shake instead of squeezing.');
    if (a === 'pea') return f('4ch', [['cLV', 'Left ventricle: no output'], ['cRV', 'Right ventricle']], 'The blood is standing still: no pulse until compressions or the heart itself move it.');
    if (a === 'block') return organ ? f('4ch', [['cLV', 'Slow, full beats']], 'Each beat is large, but there are too few of them.') : w([['sn', 'Sinus node: starts each beat'], ['avn', k === 'sss' || k === 'brady' ? 'AV node' : 'AV node: signal blocked near here']], 'See-through heart. Follow the yellow wiring from the sinus node through the AV node to the ventricles.');
    if (a === 'ion') return organ ? pump4 : w([['sn', 'Sinus node: starts each beat'], ['avn', 'AV node'], ['septum', s.id === 'tca' || s.id === 'last' ? 'Bundle branches: signal slowed' : 'Bundle branches']], s.id === 'tca' || s.id === 'last' ? "See-through heart. The yellow lines are the heart's wiring. The drug blocks sodium channels in it, so the signal travels slowly and the QRS gets wide." : "See-through heart. The yellow lines are the heart's wiring. The abnormal salt level or drug changes how every one of these cells fires.");
    if (a === 'cardiomyo') return f(k === 'hcm' ? 'lax' : '4ch', {hcm: [['septum', 'Thick septum'], ['AV', 'Narrow way out to the aorta']], amyloid: [['cLV', 'Thick, stiff walls'], ['cLA', 'Big left atrium']], arvc: [['wRV', 'Fat and scar in this wall']], sarcoid: [['septum', 'Granulomas in the septum']]}[k] || [['cLV', 'Big, weak left ventricle']], {hcm: 'The thick septum crowds the way out of the left ventricle.', arvc: 'The right ventricle is thin, fatty and dilated.'}[k] || 'Cut open to compare wall thickness and squeeze.');
    if (a === 'aorta') return organ ? pump4 : {focus: 'aorta', see: false, tags: [['aorta', {A: 'Tear in the ascending aorta', B: 'Tear beyond the arch', coarct: 'Narrowed aorta'}[k] || 'Aorta']], cap: k === 'coarct' ? 'A narrow segment of the aorta: high pressure before it, low pressure after it.' : 'Blood has split the wall of the aorta into a true and a false channel.', keys: [['#d7a293', 'Aorta'], ['#ffa040', 'Tear and flap']]};
    if (a === 'pe_rv') return organ ? f('sax', [['cRV', 'Right ventricle stretched'], ['septum', 'Septum pushed left'], ['cLV', 'Left ventricle squashed']], 'A slice across both ventricles: the overloaded right side pushes the septum into the left.') : k === 'pe' ? {view: 'peview', see: true, tags: [['pa', 'Pulmonary artery']], cap: 'See-through heart. The clot lies across the fork of the pulmonary artery and reaches into both lungs, so little blood gets through.', keys: [['#d9a7a0', 'Arteries inside the lungs'], ['#d8302c', 'Clot']]} : f('4ch', [['cRV', 'Thick, stretched right ventricle'], ['pa', 'High lung pressure']], 'The right ventricle has to push against high pressure in the lungs.');
    if (a === 'congenital') { if (k === 'asd') return f('4ch', [], 'Cut through the hole between the two atria. Red blood crosses from the left atrium to the right; the dark clot from a leg vein crosses the other way and heads for the brain.', [[REDK, 'Oxygen-rich blood crossing the hole'], [BLUEK, 'Oxygen-poor blood'], ['#6a1a1c', 'Clot from the leg vein']]);
      if (k === 'vsd') return f('4ch', [], 'Cut through the hole between the ventricles. With each squeeze blood jets from left to right.'); if (k === 'tof') return f('4ch', [['cRV', 'Thick right ventricle'], ['septum', 'Hole high in the septum'], ['PV', 'Narrow way to the lungs']], 'Oxygen-poor blood cannot reach the lungs easily, so some crosses to the left side.');
      return {focus: 'aorta', see: false, tags: [['aorta', 'Aorta'], ['pa', 'Pulmonary artery']], cap: k === 'pda' ? 'A leftover fetal vessel joins the aorta to the pulmonary artery.' : 'In this condition the aorta and pulmonary artery are swapped. The model shows normal anatomy for comparison.', keys: [['#d7a293', 'Aorta'], ['#c99488', 'Pulmonary artery']]}; }
    return null;
  }
  // the arteries inside the lungs, only shown where a clot travels into them
  const lungTree = (sim, on) => { for (const m of sim.S?.meshes || []) if (m.userData.cat === 'patree' && !!m.userData.forceShow !== on) { m.userData.forceShow = on; m.visible = on; } };
  function stage(sim, g) {
    lungTree(sim, g.view === 'peview');
    if (g.cut) { if (sim.S.see) sim.toggleSee(false); sim.goView(g.cut); }
    else { if (sim.S.cut.on || g.view) sim.goView(g.view || 'front'); sim.toggleSee(!!g.see); if (g.focus) sim.focusOn?.(g.focus, null, true); }
    if (g.zoom) sim.zoomAt?.(g.zoom);
    sim.setCond?.(!!g.cond); if (g.layer) sim.showLayer?.(g.layer); sim.setFlow?.(!!g.flow); sim.callouts?.(g.tags || []);
  }
  function move(sim, y, st, i, n) {
    if (y.stage != null) sim.showStage?.(y.stage); else if (y.tx != null) sim.applyTx(y.tx);
    const s = sim.cur, organ = /pump|progress/i.test(st.t), g = y.shot || ((y.focus || y.flow || y.stage != null || organ || y.tx >= 0) && s.id !== 'normal' ? stageOf(s, organ || y.stage != null) : null);
    const head = `Step ${i + 1} of ${n}: ${st.t}`;
    if (g) { stage(sim, g); const occ = y.tx >= 0 && /device closure/i.test(st.t);
      sim.caption?.({head, cap: occ ? 'The catheter comes up from the leg vein, through the hole. One woven metal disc opens on each side and they clamp the septum shut.' : y.tx >= 0 ? 'After this treatment. ' + g.cap : g.cap || st.three || '', keys: occ ? [['#dfe5ea', 'Closure device'], ['#4f8fd0', 'Delivery catheter'], [REDK, 'Blood still leaking']] : g.keys || (g.cond ? [...WIRE, ...FLOWK] : g.flow ? FLOWK : [[REDK, 'Coronary artery'], ['#6a5a98', 'Cardiac vein']])}); return; }
    lungTree(sim, false); sim.callouts?.([]); sim.setCond?.(false); sim.caption?.({head, cap: st.three || '', keys: []});
    if (y.see != null) sim.toggleSee(!!y.see);
    if (y.flow != null) sim.setFlow?.(!!y.flow);
    if (y.focus) { const f = sim.focusKey?.(); if (f) sim.focusOn?.(f, null, true); else sim.goView(s.view || 'front'); } else if (y.view) sim.goView(y.view);
  }
  function closed() { const sim = window.__sim; if (sim) lungTree(sim, false); sim?.callouts?.([]); sim?.caption?.(null); }
  if (H6.anims) Object.assign(A, H6.anims({ecgFn, lbl, clamp, heart4, rhythmOf}));
  for (const k in CARD) if (CARD[k].length && A.card11) { const f = A[k] || window.CaseWalk?.anims?.[k]; if (f) A[k] = (G, p, s) => { f(G, p, s); if (p.v0) A.card11(G, p, ...CARD[k]); }; }
  for (const k in SPOT) if (A.cause11 && A[k]) { const f = A[k]; A[k] = (G, p, s) => { f(G, p, s); if (p.id) A.cause11(G, p.id, ...(G.vw < 700 ? [492, 62, 52, {w: 128}] : !G.clean && SPOTL[k] || SPOT[k])); }; }   // a narrow picture (beside the words, phone) keeps it in the free corner at the top right
  const reg = () => window.CaseWalk && window.__sim?.cur ? (window.CaseWalk.register({sim: 'heart', before: {tx_diuretic: 0}, frame: {pe_rv: 560, tx_surgery: 560, valve: 560, congenital: x => /pda|tga/.test(x.kind) ? 0 : 560, cardiomyo: 560, heart4: 560, fontan7: 740, suck7: 740, fiber8: 664}, host: '#cbody > h2', current: () => window.__sim?.cur?.id, build, anims: A, sync, own3d: true, strip, speed: v => { const q = window.__ui?.sp; if (q && +q.value !== v) { q.value = String(v); q.dispatchEvent(new Event('change')); } }, fast: id => { const q = window.__simBuild?.get(id); return !!q && ((q.hr ?? 0) >= 120 || (q.vit?.hr ?? 0) >= 120); }, reset: () => {}, closed, unfollow: closed}), true) : false;
  if (!reg()) { const t = setInterval(() => { if (reg()) clearInterval(t); }, 300); }
})();
