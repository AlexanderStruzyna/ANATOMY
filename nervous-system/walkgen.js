// walkgen.js: "🎬 Step by step" for every case in the simulators that have no hand-written walkthrough (endocrine,
// nerves, bones, blood, digestive, kidney). Built on casewalk.js (the player) and cellview.js (the drawing kit and the
// cell scenes). Every step gets its own animation and, when "🧊 3D follows" is on, its own view of the 3D model.
//
// A case is turned into steps from its own words:
//   1 The patient (bed and monitor with the case's numbers and signs)
//   2 Cell level: what goes wrong (the sim's own animated cell scene that matches the case, else a mechanism animation)
//   3 Tissue or organ level: how it spreads (an organ or tissue scene, else the same mechanism later on)
//   4 How the body reacts (reflexes, when the numbers are off)
//   5 What you find (exam signs and abnormal labs)
//   6 Tests that confirm it
//   7.. each treatment, with an animation of how it works
//   last What to watch afterward (numbers recovering, or healing over weeks)
// Each simulator registers an adapter:
//   WalkGen.setup({sim, host, current:() => id, get:id => case, norm:c => {...}, sync:(sy, c, step) => void, close})
//   norm returns {title, story, v:{hr, sbp, dbp, rr, spo2, temp}, signs:[], find:[], mech:'', dx:[], labs:[[name, value]],
//                 tx:[{n, why, k}], pearl:'', after:{hr, sbp, ...}, text:'all words for matching', heal:true for injuries}
//   sy (what the 3D view should do) = {k:'wide'|'cause'|'organ'|'find'|'test'|'tx'|'after', i, tx}
// Load after casewalk.js (classic script): <script src="walkgen.js?v=N" defer></script>
(() => {
  if (window.WalkGen) return;
  const W = 1000, H = 600, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const A = {};
  // too long for a picture (the whole text is in the panel): stop after a full sentence or clause when there is one, else at a word with "…"
  const short = (s, n = 90) => { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length > n) { const t = s.slice(0, n), i = Math.max(t.lastIndexOf('. '), t.lastIndexOf('; ')), j = i > n * .4 ? i : t.lastIndexOf(': ') > n * .55 ? t.lastIndexOf(': ') : -1; if (j > 0) return t.slice(0, j) + (t[j] === '.' && n > 100 ? '.' : ''); } return s.length > n ? s.slice(0, n - 1).replace(/[ ,;:.]+\S*$/, '') + '…' : s; };
  const sentences = s => String(s || '').replace(/->/g, '→').split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map(x => x.trim()).filter(Boolean);

  // ---------------------------------------------------------------- the sim's own cell scenes
  const scenes = () => { try { const sim = (location.pathname.match(/\/([^/]+)\/(index\.html)?$/) || [])[1]; return (window.CellScenes || []).filter(s => !s.sim || s.sim === sim); } catch (e) { return []; } };
  const sceneById = id => scenes().find(s => s.id === id);
  // scenes whose keywords fit the case: words in the case title count three times; weak matches are dropped
  // Words that show up in many unrelated cases (a symptom, a lab, a habit) never pick a scene on their own.
  const WEAK = /^(confus|vomiting|diarrh|alcohol|distension|distention|lactate|albumin|alt|ast|feeding|absorb|acid|overdose|endoscop|jaundice|bilirubin|shunt|pain|fever|liver|stomach|gastric|embol|af |fluid|swelling|weak|fatigue|nausea|thirst|bleed|infection|sepsis|shock)$/i;
  function matchScenes(title, rest = '') {
    const out = [];
    for (const s of scenes()) { if (!s.kw || s.own) continue; /* own: only for cases that name it */ const re = new RegExp(s.kw.source, 'gi');
      const hits = t => { const all = String(t).match(re) || [], strong = new Set(all.map(w => w.toLowerCase()).filter(w => !WEAK.test(w))); return [all.length, strong.size]; };
      const [a, as] = hits(title), [b, bs] = hits(rest);
      const sc = a * 3 + Math.min(b, 4); if (as || bs >= 2 || (bs && a)) out.push([sc + (s.lv === 'Cell' ? .1 : 0), s]); }
    return out.sort((x, y) => y[0] - x[0]).map(x => x[1]);
  }
  // play a cell scene inside a step: its own steps come in one after another (p.from .. p.to), p.tx switches the treatment on
  A.scene = (G, p, st) => {
    const sc = sceneById(p.id); if (!sc) return A.mech(G, p);
    if (G._scn !== sc.id) { G._scn = sc.id; try { sc.init && sc.init(G); } catch (e) {} }
    const n = sc.steps.length, from = clamp(p.from ?? 0, 0, n - 1), to = clamp(p.to ?? n - 1, from, n - 1), per = p.per || 4.2;
    const cur = Math.min(to, from + Math.floor(G.lt / per));
    const on = i => i < from ? 1 : i > cur ? 0 : ease((G.lt - (i - from) * per) / 1.1);
    G.step = cur; G.on = on; G.only = i => on(i) * (1 - on(i + 1)); G.n = n;
    G.tx = sc.tx && p.tx ? ease((G.lt - (p.txAt ?? 1.2)) / 2.5) : 0;
    G.foot = G.lab ? 42 : 0;   // the caption strip at the bottom
    sc.draw(G);
    if (G.lab) { const t = sc.steps[cur]?.t; if (t) { const c = G.ctx; c.save(); c.fillStyle = 'rgba(5,9,13,.78)'; c.fillRect(0, H - 40, W, 40); c.restore(); G.taken(0, H - 40, W, 40); G.text(W / 2, H - 20, (cur + 1) + '/' + n + ' · ' + t + (G.tx > .5 ? ' · ' + sc.tx.on : ''), {fs: 16, w: 700, col: '#cfe8f2', box: [8, H - 40, W - 8, H], top: 1}); } }
  };

  // ---------------------------------------------------------------- mechanism animations (what goes wrong)
  // p.m = kind, p.late = 1 shows the later, organ-level picture of the same process
  const BG = (G, a = '#16202a', b = '#06090d') => G.bg(a, b);
  const vessel = (G, y, r, o = {}) => { G.tube(0, W, y, r, {wall: o.wall || '#a8505a', lum: o.lum || '#3a0e14', wt: 9}); };
  const tis = (G, x, y, w, h, col, seed) => G.tissue(x, y, w, h, col, seed, 150, 1);
  const M = {};
  M.infect = (G, p) => { BG(G, '#1d1618', '#080506');
    const late = p.late ? 1 : 0, g = clamp(G.k(.3, 6) + late * .6);
    tis(G, 0, 300, W, 300, '#c07a7a', 3); vessel(G, 140, 60);
    G.flow(34, 2, u => [u * W, 140 + Math.sin(u * 40) * 30], .1, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    const nb = Math.round(8 + 40 * g); G.swarm(nb, 5, 120, 330, 760, 230, (x, y, i) => { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(i * 1.3 + G.t * .2); c.fillStyle = '#7a3fa0'; c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, TAU); c.fill(); c.strokeStyle = '#2a1030'; c.lineWidth = 1.5; c.stroke(); c.restore(); }, 6);
    // white cells leave the vessel (diapedesis) and move toward the bacteria
    for (let i = 0; i < 6; i++) { const u = clamp((G.lt * .25 + i * .17 + late) % 1.4), x = 160 + i * 130, y = 140 + u * 280; G.wbc(x, y, 22, clamp(u * 3), '#ece6f4'); }
    if (late) { G.glow(500, 450, 180, '#e0b030', .35); G.swarm(30, 9, 380, 380, 240, 140, (x, y) => G.dot(x, y, 5, '#e8c040', 3, .8)); }
    if (G.lab) { G.label(500, 420, late ? 'Pus: dead white cells, bacteria and fluid' : 'Bacteria multiply in the tissue', 640, 540, {}); G.label(300, 200, 'Neutrophils squeeze out of the vessel', 300, 250, {}); G.title(p.title || (late ? 'The infection spreads through the organ: swelling, pus and toxins in the blood' : 'Germs invade and multiply; white cells leave the blood to fight them')); }
  };
  M.inflam = (G, p) => { BG(G, '#1d1716', '#080606');
    const f = clamp(G.k(.5, 5) + (p.late ? .7 : 0));
    tis(G, 0, 250, W, 350, G.mix('#c08a80', '#d0605a', f), 7); vessel(G, 130, 50 + 16 * f);
    G.flow(30, 3, u => [u * W, 130 + Math.sin(u * 37) * 30], .09, (x, y, i) => G.rbc(x, y, 12, G.t + i));
    // gaps open in the capillary wall: fluid and proteins leak out, the tissue swells
    G.flow(Math.round(28 * f), 8, u => [100 + (u * 7 % 1) * 800, 190 + u * 300], .07, (x, y) => G.dot(x, y, 4, '#9fd8ff', 3, .75));
    G.swarm(Math.round(30 * f), 11, 60, 270, 880, 300, (x, y) => G.dot(x, y, 4, '#ffb050', 5, .85), 8);
    G.wbc(300 + Math.sin(G.t * .6) * 40, 380, 24, f); G.wbc(680 + Math.cos(G.t * .5) * 40, 460, 24, f);
    if (G.lab) { G.label(500, 300, 'Leaky capillary: fluid seeps out (swelling)', 640, 220, {}); G.label(700, 480, 'Cytokines call in white cells', 820, 540, {}); G.title(p.title || 'Inflammation: blood vessels widen and leak, the tissue swells, hurts and stops working well'); }
  };
  M.bleed = (G, p) => { BG(G, '#1a1214', '#070405');
    const f = clamp(G.k(.4, 6) + (p.late ? .6 : 0));
    tis(G, 0, 0, W, H, '#b88078', 5); vessel(G, 200, 70, {wall: '#b04050'});
    G.flow(40, 1, u => [u * W, 200 + Math.sin(u * 30) * 40], .14, (x, y, i) => G.rbc(x, y, 13, G.t + i));
    // the wall gives way: blood pours out and pools
    const c = G.ctx; c.save(); c.fillStyle = '#05080b'; c.beginPath(); c.ellipse(520, 270, 26, 12 + 6 * f, 0, 0, TAU); c.fill(); c.restore();
    const r = 40 + 190 * f; G.cell(540, 400, r * 1.3, r * .7, {fill: '#5a0a12', edge: '#2a0408', nuc: false, wob: .1});
    G.flow(Math.round(10 + 30 * f), 4, u => [520 + Math.sin(u * 9) * 30 * u, 280 + u * 120 * (.5 + f)], .5, (x, y, i) => G.rbc(x, y, 11, i));
    G.bar(880, 80, 34, 180, .9 - .6 * f, f > .5 ? '#ff6a5a' : '#ffb04a', 'Volume');
    if (G.lab) { G.label(540, 400, p.late ? 'Blood collects and presses on the tissue' : 'Blood escapes through the torn wall', 720, 540, {}); G.title(p.title || (p.late ? 'The bleeding builds up: the pool of blood grows and the circulation loses volume' : 'A vessel wall gives way and blood leaks out')); }
  };
  M.clot = (G, p) => { BG(G, '#16141c', '#06060a');
    const f = clamp(G.k(.5, 6) + (p.late ? .8 : 0)), r = 90;
    vessel(G, 300, r);
    const cl = 30 + 100 * Math.min(1, f);
    G.flow(48, 2, u => [u * W, 300 + Math.sin(u * 35 + 2) * r * .6], .1 * (1 - .8 * Math.min(1, f)), (x, y, i) => { if (x > 420 && x < 420 + cl * 1.6 && Math.min(1, f) > .9) return; G.rbc(x, y, 14, G.t + i, x > 600 ? G.mix('#c8242c', '#5a3070', Math.min(1, f)) : '#c8242c'); });
    // fibrin mesh and platelets build the clot
    const c = G.ctx; c.save(); c.strokeStyle = 'rgba(240,230,200,.7)'; c.lineWidth = 2; for (let i = 0; i < 18 * Math.min(1, f); i++) { c.beginPath(); c.moveTo(420 + (i * 37 % cl), 300 - r + 8 + (i * 53 % (r * 2 - 16))); c.lineTo(440 + ((i * 71) % cl), 300 - r + 8 + ((i * 29) % (r * 2 - 16))); c.stroke(); } c.restore();
    G.swarm(Math.round(30 * Math.min(1, f)), 6, 420, 300 - r + 10, cl, r * 2 - 20, (x, y, i) => G.platelet(x, y, 7, 1), 2);
    G.swarm(Math.round(14 * Math.min(1, f)), 7, 420, 300 - r + 10, cl, r * 2 - 20, (x, y, i) => G.rbc(x, y, 12, i), 1);
    if (p.late) G.tissue(700, 420, 300, 180, '#4a3a5a', 3, 80, .8);
    if (G.lab) { G.label(440, 300, 'Clot: platelets, fibrin and trapped red cells', 380, 500, {}); if (p.late) G.label(820, 480, 'Tissue beyond it starves of oxygen', 760, 560, {}); G.title(p.title || 'A clot forms inside the vessel and blocks the flow'); }
  };
  M.ischemia = (G, p) => { BG(G, '#151820', '#05070a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0));
    vessel(G, 110, 50 - 30 * Math.min(1, f));
    G.flow(Math.round(30 * (1 - .7 * f)), 2, u => [u * W, 110 + Math.sin(u * 30) * 20], .08, (x, y, i) => G.rbc(x, y, 11, G.t + i));
    for (let i = 0; i < 12; i++) { const x = 90 + (i % 6) * 160, y = 300 + Math.floor(i / 6) * 160, dead = f > .3 + (i % 6) * .1;
      G.cell(x, y, 62, 52, {fill: dead ? G.mix('#b87878', '#4a3a40', clamp((f - .3) * 2)) : '#c08080', edge: '#6a2a3a', seed: i, wob: dead ? .12 : .05});
      if (!dead) G.dot(x + 20 * Math.sin(G.t + i), y - 10, 5, '#ff4a4a', 4); }
    if (G.lab) { G.label(500, 110, 'Narrowed or blocked artery: little blood gets through', 500, 200, {}); G.label(780, 460, 'Cells run out of oxygen and die', 820, 560, {}); G.title(p.title || 'Too little blood flow: the tissue starves of oxygen, switches to lactate and starts to die'); }
  };
  M.autoimmune = (G, p) => { BG(G, '#18161e', '#06060a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0));
    for (let i = 0; i < 3; i++) G.cell(250 + i * 250, 380, 100, 80, {fill: G.mix('#c89090', '#806070', f * (i === 1 ? 1 : .6)), edge: '#6a3a4a', seed: i + 2});
    // antibodies (Y shapes) drift in and stick to the cell surfaces
    const Y = (x, y, a, col) => { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 0); c.lineTo(-8, -10); c.moveTo(0, 0); c.lineTo(8, -10); c.stroke(); c.restore(); };
    for (let i = 0; i < 24; i++) { const k = clamp(G.lt * .3 - i * .05), tx = 250 + (i % 3) * 250 + Math.cos(i) * 100, ty = 380 + Math.sin(i * 2.3) * 80; Y(tx * k + (i * 41 % W) * (1 - k), ty * k + 60 * (1 - k), i, '#ffd34a'); }
    G.swarm(Math.round(6 * f), 4, 120, 200, 760, 300, (x, y) => G.wbc(x, y, 20, f, '#d8e0ff'), 10);
    if (G.lab) { G.label(500, 300, 'Antibodies against the body\'s own cells', 500, 160, {}); G.title(p.title || 'The immune system mistakes the body\'s own tissue for an invader and attacks it'); }
  };
  M.tumor = (G, p) => { BG(G, '#18141a', '#060508');
    const f = clamp(G.k(.4, 7) + (p.late ? .6 : 0));
    tis(G, 0, 0, W, H, '#b89090', 9);
    const n = Math.round(3 + 40 * f);
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * 26, x = 480 + Math.cos(a) * r, y = 300 + Math.sin(a) * r * .8; G.cell(x, y, 22, 19, {fill: '#a05a8a', edge: '#4a1a40', seed: i, nr: .55, wob: .1}); }
    if (p.late) { G.flow(10, 3, u => [480 + u * 480, 300 + Math.sin(u * 4) * 60], .12, (x, y) => G.cell(x, y, 12, 10, {fill: '#a05a8a', edge: '#4a1a40', nr: .5})); }
    if (G.lab) { G.label(480, 300, 'Cells divide without stopping', 220, 520, {}); if (p.late) G.label(800, 320, 'Spread or pressure on neighbors', 820, 520, {}); G.title(p.title || 'Abnormal cells keep dividing: the mass grows, presses on what is around it and may make hormones'); }
  };
  M.compress = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = clamp(G.k(.5, 5) + (p.late ? .6 : 0)), sq = 1 - .55 * Math.min(1, f);
    const c = G.ctx;
    // a nerve (bundle of axons) squeezed between a mass or disc and bone
    c.fillStyle = '#e8d8a8'; c.beginPath(); c.moveTo(0, 300 - 40); for (let x = 0; x <= W; x += 20) c.lineTo(x, 300 - 40 * (Math.abs(x - 500) < 120 ? sq : 1)); for (let x = W; x >= 0; x -= 20) c.lineTo(x, 300 + 40 * (Math.abs(x - 500) < 120 ? sq : 1)); c.fill();
    c.fillStyle = '#d8d0c0'; c.fillRect(380, 180 - 60 * (1 - f), 240, 80 + 50 * f * 0 ); G.cell(500, 190 + 30 * f, 130, 50, {fill: '#7aa0c8', edge: '#3a5a7a', nuc: false});
    c.fillStyle = '#e6e0d2'; c.fillRect(360, 360, 280, 60);
    // nerve signals: they slow and fade where the nerve is squeezed
    G.flow(10, 2, u => [u * W, 300], .18, (x, y) => { const inZ = Math.abs(x - 500) < 120, past = x > 620; G.dot(x, y, 7, '#5fd0ff', 10, past ? 1 - .9 * Math.min(1, f) : 1); });
    if (G.lab) { G.label(500, 190 + 30 * f, p.what || 'Disc, bone spur or swelling presses in', 800, 120, {}); G.label(800, 300, 'Signals weaken beyond the pinch', 820, 460, {}); G.title(p.title || 'Pressure on a nerve or tube: signals or flow get through less and less'); }
  };
  M.obstruct = (G, p) => { BG(G, '#161a1e', '#06080a');
    const f = clamp(G.k(.5, 6) + (p.late ? .7 : 0)), up = 30 + 30 * Math.min(1, f);
    const pts = [[40, 300], [300, 300], [520, 300], [960, 300]];
    G.duct([[40, 300], [480, 300]], up, {wall: '#b08070', lum: p.fluid === 'urine' ? '#e8d870' : p.fluid === 'bile' ? '#7a9a30' : '#d8c0a0'});
    G.duct([[480, 300], [960, 300]], 26, {wall: '#b08070', lum: '#6a5040'});
    G.cell(500, 300, 34, 30, {fill: p.stone ? '#d8c890' : '#8a6a50', edge: '#5a4030', nuc: false, wob: .2});
    G.flow(24, 3, u => [40 + u * 430, 300 + Math.sin(u * 30) * up * .5], .12 * (1 - .6 * f), (x, y) => G.dot(x, y, 6, p.fluid === 'urine' ? '#fff07a' : p.fluid === 'bile' ? '#b0d040' : '#ffe0b0', 4));
    G.bar(80, 90, 34, 150, .2 + .7 * Math.min(1, f), '#ff8a5a', 'Pressure');
    if (G.lab) { G.label(500, 300, p.what || 'Blockage', 560, 450, {}); G.label(260, 300 - up, 'Everything above it backs up and stretches', 320, 160, {}); G.title(p.title || 'A blockage: pressure builds behind it, the tube stretches and the organ upstream suffers'); }
  };
  M.hormone = (G, p) => { BG(G, '#17161f', '#06060a');
    const hi = p.dir !== 'low', f = G.k(.4, 5);
    G.cell(200, 300, 120, 100, {fill: '#d0a080', edge: '#7a4a3a', seed: 2}); G.text(200, 420, p.gland || 'Gland', {fs: 15, col: '#ffd8a8'});
    G.cell(780, 300, 130, 110, {fill: '#a0a8c8', edge: '#4a5a7a', seed: 4}); G.text(780, 430, p.target || 'Target cells', {fs: 15, col: '#c8d8ff'});
    vessel(G, 160, 40);
    const n = hi ? 12 + Math.round(30 * f) : Math.max(1, 12 - Math.round(11 * f));
    G.flow(n, 5, u => [240 + u * 520, 160 + Math.sin(u * 20) * 20], .1, (x, y) => G.dot(x, y, 8, '#ffd34a', 10));
    for (let i = 0; i < 6; i++) { const a = -2.4 + i * .5, x = 780 + Math.cos(a) * 134, y = 300 + Math.sin(a) * 114; G.dot(x, y, 9, hi ? (G.pulse(2, i) > .5 ? '#ff7a3a' : '#ffd34a') : '#4a5a6a', 6); }
    G.bar(952, 80, 34, 160, hi ? .5 + .45 * f : .5 - .4 * f, hi ? '#ff7a3a' : '#5fa0ff', 'Effect');
    if (G.lab) { G.label(500, 160, p.h || 'Hormone in the blood', 500, 80, {}); G.title(p.title || (hi ? 'Too much hormone: every target cell is pushed too hard' : 'Too little hormone: the target cells lose their signal and slow down')); }
  };
  M.metabolic = (G, p) => { BG(G, '#141a20', '#05080b');
    const f = G.k(.5, 5), ion = p.ion || 'H', low = p.low;   // low: the level falls instead of rising
    G.cell(500, 320, 300, 200, {fill: '#c09090', edge: '#7a4a4a', org: 8, seed: 3});
    G.membrane(200, 120, 800, 120, {th: 24});
    G.swarm(low ? Math.round(34 - 28 * f) : 10 + Math.round(30 * f), 3, 60, 20, 880, 80, (x, y, i) => G.ion(x, y, p.sym || (ion === 'H' ? 'H⁺' : ion), ion === 'K' ? '#b07aff' : ion === 'Na' ? '#ffd34a' : ion === 'Ca' ? '#e0e0e0' : '#ff6a5a', 9), 10);
    G.swarm(8, 5, 300, 220, 400, 200, (x, y) => G.ion(x, y, p.sym || (ion === 'H' ? 'H⁺' : ion), ion === 'K' ? '#b07aff' : '#ffd34a', 8), 6);
    G.bar(900, 140, 34, 200, low ? .7 - .55 * f : .3 + .6 * f, low ? '#5fa0ff' : '#ff6a5a', p.gauge || (ion === 'H' ? 'Acid' : ion));
    if (G.lab) { G.title(p.title || 'The chemistry of the blood drifts off: the cells, nerves and heart all feel it'); }
  };
  M.toxin = (G, p) => { BG(G, '#18171a', '#060608');
    const f = G.k(.5, 6);
    for (let i = 0; i < 4; i++) G.cell(170 + i * 220, 340, 90, 80, {fill: G.mix('#c09090', '#6a5a50', clamp(f * 1.3 - i * .15)), edge: '#5a3a3a', seed: i, wob: .05 + .1 * f});
    G.flow(30, 3, u => [u * W, 160 + Math.sin(u * 12) * 50], .1, (x, y, i) => G.dot(x, y, 7, '#a0ff60', 8));
    G.swarm(Math.round(30 * f), 6, 90, 280, 820, 140, (x, y) => G.dot(x, y, 5, '#a0ff60', 6, .9), 8);
    if (G.lab) { G.label(500, 160, p.what || 'Drug or toxin in the blood', 500, 80, {}); G.label(830, 340, 'Cells poisoned from the inside', 830, 480, {}); G.title(p.title || 'A drug or toxin builds up and injures the cells that take it in'); }
  };
  M.nerve = (G, p) => { BG(G, '#131820', '#05070a');
    const f = clamp(G.k(.5, 6) + (p.late ? .6 : 0));
    G.tube(40, 960, 300, 26, {wall: '#e8e0c8', lum: '#3a4a5a', wt: 4});
    for (let i = 0; i < 7; i++) { const x = 80 + i * 130, gone = (i % 2 === 1) && f > .3 + i * .05; G.ctx.save(); G.ctx.globalAlpha = gone ? .15 : 1; G.ctx.fillStyle = '#f2ead2'; G.ctx.beginPath(); G.ctx.ellipse(x + 55, 300, 55, 38, 0, 0, TAU); G.ctx.fill(); G.ctx.restore(); }
    const sp = .2 * (1 - .75 * Math.min(1, f));
    G.flow(3, 2, u => [40 + u * 920, 300], sp, (x, y) => { G.glow(x, y, 40, '#5fd0ff', .6); G.dot(x, y, 9, '#9fe8ff', 12, 1 - .7 * f * (x > 600)); });
    if (G.lab) { G.label(340, 300, 'Myelin (insulation) damaged', 340, 440, {}); G.label(780, 300, 'Signal slows, weakens or stops', 760, 160, {}); G.title(p.title || 'The nerve fiber is damaged: signals travel slowly or not at all, so muscles weaken and feeling fades'); }
  };
  M.fracture = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.6, 2.2), d = p.late ? 1 : f, c = G.ctx;
    tis(G, 0, 120, W, 360, '#b07070', 4);
    const bone = (x0, x1, dy, rot) => { c.save(); c.translate((x0 + x1) / 2, 300 + dy); c.rotate(rot); c.fillStyle = '#efe6d2'; c.fillRect(-(x1 - x0) / 2, -55, x1 - x0, 110); c.fillStyle = '#c9a070'; c.fillRect(-(x1 - x0) / 2, -35, x1 - x0, 70); c.restore(); };
    bone(40, 490, 0, 0); bone(510, 960, 30 * d, .12 * d);
    G.cell(500, 300 + 15 * d, 30 + 70 * d, 60 + 50 * d, {fill: '#6a0e18', edge: '#3a0408', nuc: false, alpha: .85 * d});
    if (G.lab) { G.label(500, 300, 'Break: fragments shift, bleeding forms a hematoma', 500, 520, {}); G.title(p.title || 'The bone breaks: the pieces are pulled out of line by the muscles, and blood collects around the break'); }
  };
  M.dislocate = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = p.late ? 1 : G.k(.6, 2.4), c = G.ctx;
    c.fillStyle = '#e8dcc4'; c.beginPath(); c.arc(420, 300, 120, -1.2, 1.2); c.lineTo(420, 300); c.fill();
    c.fillStyle = '#05080b'; c.beginPath(); c.arc(420, 300, 90, -1.1, 1.1); c.lineTo(420, 300); c.fill();
    c.fillStyle = '#efe6d2'; const bx = 470 + 140 * f, by = 300 + 90 * f; c.beginPath(); c.arc(bx, by, 80, 0, TAU); c.fill(); c.fillRect(bx, by - 40, 420, 80);
    c.strokeStyle = G.mix('#e0c0a0', '#ff6a5a', f); c.lineWidth = 6; c.beginPath(); c.moveTo(510, 210); c.quadraticCurveTo(600, 220, bx, by - 70); c.stroke();
    if (G.lab) { G.label(bx, by, 'Ball out of its socket', 760, 520, {}); G.label(560, 215, 'Capsule and ligaments stretched or torn', 650, 110, {}); G.title(p.title || 'The joint surfaces lose contact: capsule, ligaments, nerves and vessels around it are stretched'); }
  };
  M.tear = (G, p) => { BG(G, '#18141a', '#060508');
    const f = p.late ? 1 : G.k(.6, 3), c = G.ctx;
    for (let i = 0; i < 16; i++) { const y = 200 + i * 13, cut = i / 16 < f * .85; c.strokeStyle = '#f0d8c0'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(60, y); c.lineTo(cut ? 470 - 30 * f * (i % 3) : 940, y); c.stroke();
      if (cut) { c.beginPath(); c.moveTo(530 + 30 * f * (i % 2), y); c.lineTo(940, y); c.stroke(); } }
    G.cell(500, 300, 60 * f, 90 * f, {fill: '#7a1420', edge: '#3a0408', nuc: false, alpha: .8});
    if (G.lab) { G.label(500, 300, 'Fibers torn, bleeding and swelling', 500, 520, {}); G.title(p.title || 'Collagen fibers of the ligament or tendon pull apart: the joint loses its restraint or the muscle its pull'); }
  };
  M.degen = (G, p) => { BG(G, '#151a20', '#05080b');
    const f = clamp(G.k(.5, 6) + (p.late ? .6 : 0)), c = G.ctx, gap = 60 - 45 * Math.min(1, f);
    c.fillStyle = '#efe6d2'; c.fillRect(150, 60, 700, 200 - gap / 2); c.fillRect(150, 340 + gap / 2, 700, 200);
    c.fillStyle = G.mix('#a8d8e8', '#c8b890', f); c.fillRect(150, 260 - gap / 2, 700, 22 * (1 - .7 * f)); c.fillRect(150, 318 + gap / 2, 700, 22 * (1 - .7 * f));
    for (let i = 0; i < 5 * f; i++) { c.fillStyle = '#e8e0cc'; c.beginPath(); c.moveTo(150 + i * 160, 260 - gap / 2); c.lineTo(170 + i * 160, 290); c.lineTo(190 + i * 160, 260 - gap / 2); c.fill(); }
    G.swarm(Math.round(12 * f), 3, 200, 280, 600, 40, (x, y) => G.dot(x, y, 4, '#ffb050', 4, .8));
    if (G.lab) { G.label(500, 300, 'Cartilage thins, bone rubs and spurs grow', 500, 570, {}); G.title(p.title || 'Slow wear and tear: the cushioning wears away and the bone underneath reacts'); }
  };
  A.mech = (G, p) => {
    const f = M[p.m] || M.inflam; if (!p.lb) return f(G, p);   // p.lb: the case's own words for the picture's labels, in drawing order
    const o = G.label; let i = 0; G.label = (x, y, t, ...r) => o.call(G, x, y, p.lb[i++] || t, ...r);
    try { return f(G, p); } finally { G.label = o; }
  };

  // ---------------------------------------------------------------- where it shows up in the body
  // a figure with the organ or region involved glowing, and what it causes coming out of it one by one
  // (positions on the figure: x to the viewer's right is the patient's left)
  const ORG = [['brain', /brain|cerebr|stroke|mening|enceph|seizure|ammonia|confus/i, 0, -228, 26, 18, '#e8a0b0'], ['pituitary', /pituitar|sella|chiasm|prolactin|acromegal|sheehan|\badh\b|insipidus|siadh/i, 0, -222, 8, 6, '#ffd34a'],
    ['eye', /\beye|vision|optic|retina/i, 9, -232, 5, 4, '#9fd8ff'], ['neck', /neck|cervical|c[1-8]\b|thyroid|parathyroid|larynx|trachea|carotid/i, 0, -186, 12, 12, '#d8a070'],
    ['thyroid', /thyro|graves|hashimoto|goiter|parathyroid/i, 0, -180, 14, 7, '#c86a6a'], ['heart', /heart|cardi|coronary|arrhythm|\bmi\b|pericard|valve/i, 10, -122, 20, 18, '#c84040'],
    ['lungs', /lung|pulmon|pneum|pleur|respir|breath|asthma|copd|ards/i, 0, -128, 52, 34, '#d890a0'], ['liver', /liver|hepat|cirrho|bilirubin|jaund|ascites/i, -22, -78, 30, 16, '#8a3a30'],
    ['gallbladder', /gallbladder|biliar|bile|cholecyst|cholang|gallstone/i, -18, -66, 8, 6, '#6a9a30'], ['stomach', /stomach|gastric|ulcer|duoden|esophag|reflux|varice/i, 16, -78, 18, 12, '#d08070'],
    ['pancreas', /pancrea|islet|insulin|diabet|dka|hhs|glucose/i, 6, -64, 24, 6, '#e0b070'], ['adrenal', /adrenal|cortisol|addison|cushing|aldoster|pheo/i, 0, -60, 34, 5, '#e0c040'],
    ['kidneys', /kidney|renal|nephr|glomerul|tubul|aki|ckd|dialys|uremi|creatinine|potassium|sodium|acid/i, 0, -50, 34, 10, '#a04a40'], ['spleen', /spleen|splen/i, 28, -74, 10, 8, '#7a3a5a'],
    ['bowel', /bowel|intestin|colon|ileum|jejun|appendic|diverticul|crohn|colitis|rectum|anal|hernia|obstruct/i, 0, -30, 34, 22, '#d89a80'], ['bladder', /bladder|urin|ureter|urethra|prostat|cystitis/i, 0, -2, 12, 9, '#e0d060'],
    ['pelvis', /uterus|ovar|pregnan|placent|cervix|vagin|testi|scrot|pelvi|sacr|cauda|sacral/i, 0, 2, 30, 14, '#c070a0'], ['spine', /spine|spinal|cord|vertebr|lumbar|thoracic|disc|radicul|l[1-5]\b|t\d+\b|s1\b/i, 0, -90, 5, 80, '#e8e0c0'],
    ['shoulder', /shoulder|clavic|scapul|rotator|acromio|humeral head/i, -46, -160, 14, 12, '#e8e0c0'], ['arm', /humer|biceps|triceps|upper arm|deltoid|axill|brachial|radial nerve/i, -58, -118, 10, 30, '#e8e0c0'],
    ['elbow', /elbow|olecran|ulnar nerve|radial head/i, -62, -84, 10, 10, '#e8e0c0'], ['forearm', /forearm|radius|ulna|wrist|scaphoid|carpal|colles|hand|finger|thumb|metacarp|median/i, -70, -46, 10, 30, '#e8e0c0'],
    ['hip', /hip|femoral neck|acetab|trochant|pelvic fracture|groin/i, -22, 10, 14, 12, '#e8e0c0'], ['thigh', /femur|thigh|quadriceps|hamstring|sciatic/i, -22, 62, 12, 38, '#e8e0c0'],
    ['knee', /knee|patell|menisc|cruciate|\bacl\b|\bpcl\b|\bmcl\b|tibial plateau/i, -22, 108, 12, 12, '#e8e0c0'], ['leg', /tibia|fibula|shin|calf|achilles|ankle|foot|toe|heel|calcane|peroneal|compartment|dvt/i, -22, 170, 10, 46, '#e8e0c0'],
    ['skin', /skin|rash|burn|wound|cellulitis|derm/i, 30, -40, 10, 10, '#f0b090'], ['blood', /blood|anemia|platelet|clot|bleed|transfus|sepsis|leuk|lymph|myeloma|sickle|marrow/i, 34, -118, 8, 8, '#c8242c']];
  A.body = (G, p) => { BG(G, '#111a22', '#04070a');
    const c = G.ctx, nar = (G.fk || 1) > 1.3, X = nar ? 205 : 250, Y = nar ? 352 : 334, k = nar ? 1 : 1.08 /* on a narrow picture the heading takes two lines: the figure starts below it */, at = (x, y) => [X + x * k, Y + y * k];   // the whole figure, head to feet (at 1.55 the head, knees and feet were outside the picture)
    // the figure
    c.save(); c.translate(X, Y); c.scale(k, k); c.fillStyle = 'rgba(120,150,175,.22)'; c.strokeStyle = 'rgba(160,200,225,.55)'; c.lineWidth = 1.6;
    // a real outline instead of a peg doll: head, neck, shoulders, arms with hands, waist, legs with feet (drawn once per side)
    const half = m => { const q = (cx, cy, x, y) => c.quadraticCurveTo(m * cx, cy, m * x, y), l = (x, y) => c.lineTo(m * x, y);
      l(9, -203); q(10, -192, 14, -188); q(40, -184, 50, -174); q(62, -166, 63, -146); q(66, -110, 70, -84); q(76, -50, 80, -22); q(84, -8, 84, 6); q(84, 20, 76, 24); q(70, 22, 69, 8); q(66, -4, 66, -20);
      q(60, -52, 56, -84); q(52, -110, 49, -128); q(46, -100, 42, -72); q(38, -46, 43, -14); q(50, 30, 44, 76); q(40, 110, 38, 122); q(42, 150, 36, 186); q(33, 208, 33, 220); q(40, 226, 42, 232); q(30, 238, 14, 234); q(12, 226, 14, 214);
      q(10, 180, 12, 150); q(14, 132, 11, 120); q(8, 80, 3, 34); l(0, 30); };
    const sh = () => { c.beginPath(); c.moveTo(0, -203); half(1); c.moveTo(0, -203); half(-1); c.moveTo(21, -226); c.ellipse(0, -226, 21, 25, 0, 0, TAU); };
    sh(); c.fill(); c.stroke();
    // surface landmarks: face, collarbones, chest, ribs, navel, knees
    c.lineWidth = 1; c.strokeStyle = 'rgba(160,200,225,.32)'; c.beginPath();
    for (const m of [-1, 1]) { c.moveTo(m * 5, -230); c.lineTo(m * 11, -230); c.moveTo(m * 5, -190); c.quadraticCurveTo(m * 26, -184, m * 46, -178); c.moveTo(m * 6, -150); c.quadraticCurveTo(m * 26, -138, m * 44, -150);
      for (let i = 0; i < 4; i++) { c.moveTo(m * 8, -128 + i * 11); c.quadraticCurveTo(m * 26, -118 + i * 11, m * 40, -126 + i * 11); } c.moveTo(m * 18, 112); c.quadraticCurveTo(m * 25, 122, m * 32, 112); c.moveTo(m * 30, 12); c.quadraticCurveTo(m * 14, 24, m * 3, 30); c.moveTo(m * 22, -228); c.quadraticCurveTo(m * 27, -224, m * 22, -218); }
    c.moveTo(-5, -214); c.quadraticCurveTo(0, -211, 5, -214); c.moveTo(0, -228); c.lineTo(-2, -219); c.lineTo(2, -219); c.moveTo(0, -150); c.lineTo(0, -92); c.moveTo(2, -36); c.arc(0, -36, 2, 0, TAU); c.stroke();
    c.restore();
    const hits = (p.where && p.where.length ? p.where : []).map(n => ORG.find(o => o[0] === n)).filter(Boolean).slice(0, 3);
    const side = p.side === 'L' ? -1 : 1;
    // faint context organs, then the involved one glowing and pulsing
    for (const o of ORG) if (['heart', 'lungs', 'liver', 'stomach', 'kidneys', 'bowel', 'brain'].includes(o[0]) && !hits.includes(o)) { const [x, y] = at(o[2], o[3]); c.save(); c.globalAlpha = .18; c.fillStyle = o[6]; c.beginPath(); c.ellipse(x, y, o[4] * k, o[5] * k, 0, 0, TAU); c.fill(); c.restore(); }
    hits.forEach((o, j) => { const sx = /shoulder|arm|elbow|forearm|hip|thigh|knee|leg/.test(o[0]) ? side : 1, [x, y] = at(o[2] * sx, o[3]), pu = .5 + .5 * Math.sin(G.t * 3 + j);
      G.glow(x, y, (Math.max(o[4], o[5]) * k + 30) * (1 + .15 * pu), '#ff6a5a', .55 * G.k(.2 + j * .3, 1 + j * .3));
      c.save(); c.globalAlpha = G.k(.2 + j * .3, 1 + j * .3); c.fillStyle = o[6]; c.strokeStyle = '#ffd0c0'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, o[4] * k, o[5] * k, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); });
    // what it causes, appearing one by one, each joined to the involved part
    const [ox, oy] = hits.length ? at(hits[0][2] * (/shoulder|arm|elbow|forearm|hip|thigh|knee|leg/.test(hits[0][0]) ? side : 1), hits[0][3]) : at(0, -90);
    const L = (p.lines || []).slice(0, nar ? 4 : 5), bx = nar ? 400 : 500, bw = 978 - bx, B = stack(G, L.map(t => short(t, 420)), bw - 28, 16, nar ? 100 : 78, 592, 10);
    B.forEach((b, i) => { const a = G.k(1 + i * .9, 1.6 + i * .9), y = b.y, bh = b.bh;
      c.save(); c.globalAlpha = a * .8; c.strokeStyle = '#ff8a6a'; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -G.t * 20; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bx, y + bh / 2); c.stroke(); c.restore();
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(30,18,20,.92)'; c.strokeStyle = '#8a4a3a'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(bx, y, bw, bh, 10) : c.rect(bx, y, bw, bh); c.fill(); c.stroke(); c.restore();
      drawLines(G, b.lines, bx + 14, b.ty, bw - 28, b.fs, '#ffe8dc', a, b.n); });
    if (G.lab) G.title(p.title || 'Where it shows up in the body, and what it causes');
  };
  const whereOf = t => { const out = []; for (const o of ORG) if (o[1].test(t) && !out.includes(o[0])) out.push(o[0]); return out; };

  // ---------------------------------------------------------------- what you find, and the tests
  A.findings = (G, p) => { BG(G, '#121a22', '#05080c');
    const fk = G.fk || 1, signs = (p.signs || []).slice(0, fk > 1.3 ? 4 : 5), labs = (p.labs || []).slice(0, fk > 1.3 ? 6 : 7);
    const lw = labs.length ? 520 : 940, B = stack(G, signs.map(t => short(t, 420)), lw - 72, 17, 64, 592, 12);
    B.forEach((b, i) => { const a = G.k(.3 + i * .6, .9 + i * .6), y = b.y, sh = b.bh;
      const c = G.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(20,40,52,.9)'; c.strokeStyle = '#3a6a80'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(30, y, lw, sh, 10) : c.rect(30, y, lw, sh); c.fill(); c.stroke(); c.restore();
      G.dot(58, y + sh / 2, 10, '#7fd6e8', 8, a);
      drawLines(G, b.lines, 84, b.ty, lw - 72, b.fs, '#e6eef4', a, b.n); });
    if (labs.length) { const x = 580, c = G.ctx, val = ([, v, fl]) => short(String(v), 120) + (fl === 'hi' ? ' ↑' : fl === 'lo' ? ' ↓' : ''), base = fk > 1.3 ? 66 : 56;
      let H = labs.map(l => Math.max(base, labFit(G, 354, String(l[0]), val(l)).h + 18)), sum = H.reduce((q, h) => q + h, 0); if (sum > 480) { H = H.map(h => h * 480 / sum); sum = 480; }   // a row is as tall as its words
      c.save(); c.fillStyle = 'rgba(5,10,14,.9)'; c.strokeStyle = '#3a5566'; c.lineWidth = 2; c.fillRect(x, 60, 390, 52 + sum); c.strokeRect(x, 60, 390, 52 + sum); c.restore();
      G.text(x + 195, 84, 'Labs', {fs: 17, w: 800, col: '#9fd8e8'}); let y = 106;
      labs.forEach((l, i) => { const a = G.k(.6 + i * .4, 1.1 + i * .4), fl = l[2]; labRow(G, x + 18, y + H[i] / 2, 354, String(l[0]), val(l), fl === 'hi' ? '#ff8a7a' : fl === 'lo' ? '#7fb8ff' : '#e6eef4', a); y += H[i]; }); }
    if (G.lab) G.title(p.title || p.title || 'What you find at the bedside and in the blood', 2);
  };
  // Words wrapped into a box. The size is measured in the very font the words are then drawn in (same whole-pixel size): measured at a fractional size the
  // lines came out longer than the box on some computers, ran past its edge and were pushed left onto their dot. Each line also has a hard width limit.
  const wfont = (G, fs) => `600 ${Math.round(fs * (G.fk || 1) * (G.ts || 1))}px system-ui,sans-serif`;
  function wrapLines(G, s, w, fs) {
    const c = G.ctx; c.save(); c.font = wfont(G, fs); const lines = []; let ln = '';
    for (const wd of String(s).split(' ')) { const t = ln ? ln + ' ' + wd : wd; if (c.measureText(t).width > w && ln) { lines.push(ln); ln = wd; } else ln = t; } if (ln) lines.push(ln); c.restore(); return lines;
  }
  function drawLines(G, lines, x, y, w, fs, col, a, max = 3) {
    const c = G.ctx, lh = fs * 1.3 * (G.fk || 1); c.save(); c.font = wfont(G, fs); c.globalAlpha *= a ?? 1; c.fillStyle = col || '#e8eef5'; c.textBaseline = 'middle'; c.textAlign = 'left';
    lines.slice(0, max).forEach((l, i) => { if (i === max - 1 && lines.length > max) { while (l.includes(' ') && c.measureText(l + '…').width > w) l = l.slice(0, l.lastIndexOf(' ')); l = l.replace(/[ ,;:.]+$/, '') + '…'; } c.fillText(l, x, y + i * lh, w); });
    c.restore();
  }
  // One lab: the number with its unit is never cut (it used to read "6.5…"). The name takes the room that is left and goes onto two lines when it is long.
  // one result laid out: V its lines, f the letter size, vw how wide it is, h the height the row needs
  function labFit(G, w, n, v) {
    const c = G.ctx, k = (G.fk || 1) * (G.ts || 1); v = String(v).replace(/ ([↑↓])$/, '\u00a0$1'); c.save();
    c.font = `600 ${Math.round(15 * k)}px system-ui,sans-serif`; const nw = c.measureText(n).width, vm = Math.max(w * (n.length > 16 ? .56 : .64), Math.min(w - nw - 16, w * .82)), W = () => Math.max(...V.map(q => c.measureText(q).width));
    let f = Math.round(18 * k), V = [v]; const small = Math.max(12, Math.round(13 * k)); c.font = `800 ${f}px system-ui,sans-serif`;
    if (W() > vm) for (; ; f--) { c.font = `800 ${f}px system-ui,sans-serif`; V = ['']; for (const q of v.split(' ')) { const l = V[V.length - 1], t = l ? l + ' ' + q : q; if (l && c.measureText(t).width > vm) V.push(q); else V[V.length - 1] = t; } if (f <= small || V.length <= (f > 16 * k ? 1 : 2) && W() <= vm) break; }   // a long result gets a little smaller, then takes more lines
    const vw = Math.min(W(), vm); c.restore(); return {V, f, vw, vm, h: V.length * f * 1.12};
  }
  function labRow(G, x, y, w, n, v, col, a) {
    const c = G.ctx, k = (G.fk || 1) * (G.ts || 1), {V, f: vf, vw, vm} = labFit(G, w, n, v); c.save(); c.globalAlpha *= a ?? 1; c.textBaseline = 'middle';
    c.font = `800 ${vf}px system-ui,sans-serif`; c.textAlign = 'right'; c.fillStyle = col; V.forEach((q, i) => c.fillText(q, x + w, y + (i - (V.length - 1) / 2) * vf * 1.12, vm));
    // the name: up to three lines beside the result, its size going down until the longest word fits
    const room = w - vw - 14; let f = Math.round(15 * k), L; c.textAlign = 'left'; c.fillStyle = '#c8d4de';
    for (;; f--) { c.font = `600 ${f}px system-ui,sans-serif`; L = []; let ln = ''; for (const part of n.match(/[^ -]+[ -]*/g) || [n]) { if (ln && c.measureText((ln + part).trim()).width > room) { L.push(ln.trim()); ln = part; } else ln += part; } if (ln.trim()) L.push(ln.trim());
      if (f <= 11 || (L.length * f * 1.12 <= 62 && L.every(l => c.measureText(l).width <= room))) break; }
    L.forEach((l, i) => c.fillText(l, x, y + (i - (L.length - 1) / 2) * f * 1.12, room));
    c.restore();
  }
  function wrapText(G, s, x, y, w, fs, col, a, max = 3) { drawLines(G, wrapLines(G, s, w, fs), x, y, w, fs, col, a, max); }
  // A column of text boxes: each box is as tall as its own words and all of them fit the height there is. Only when they cannot all fit are the longest
  // ones cut to fewer lines (they used to be two lines each, whatever the text, so most sentences ended in "…").
  function stack(G, texts, w, fs, y0, y1, gap) {
    let L, lh, pad; const lay = () => { lh = fs * 1.3 * (G.fk || 1); pad = Math.round((10 + 3 * (G.fk || 1)) * (fs / 17)); L = texts.map(t => wrapLines(G, t, w, fs)); }; let cap = 9; lay();
    const tot = () => L.reduce((q, l) => q + Math.min(l.length, cap) * lh + 2 * pad, 0) + gap * (L.length - 1);
    while (fs * (G.fk || 1) > 14.5 && tot() > y1 - y0) { fs -= .5; lay(); }   // slightly smaller words first, so sentences are shown whole
    while (cap > 1 && tot() > y1 - y0) cap--;
    let y = y0; return L.map(l => { const n = Math.min(l.length, cap), bh = n * lh + 2 * pad, o = {y, bh, lines: l, n, fs, ty: y + pad + lh / 2}; y += bh + gap; return o; });
  }
  // the test that confirms it: a scanner, ultrasound, X-ray, tracing, scope or lab tube, picked from the test's words
  A.tests = (G, p) => { BG(G, '#101820', '#04070a');
    const kind = p.kind || 'lab', c = G.ctx, f = G.k(.3, 4);
    const SC = window.WalkScan && /^(ct|mri|us|xray)$/.test(kind) ? (() => { try { return window.WalkScan.img(kind, p.reg || 'abd', p.fnd || '', p.part); } catch (e) { return null; } })() : null;
    if (SC) { // a monitor with the picture for this case's region and finding; the small drawing on the left shows how it is taken
      const ph = (G.fk || 1) > 1.2, S = ph ? 470 : 440, X0 = ph ? 500 : 520, Y0 = ph ? 84 : 96, k = S / 420;
      c.save(); c.fillStyle = '#0c1117'; c.strokeStyle = '#2b3a47'; c.lineWidth = 3; c.beginPath(); c.roundRect(X0 - 14, Y0 - 14, S + 28, S + 28, 12); c.fill(); c.stroke(); c.fillStyle = '#000'; c.fillRect(X0, Y0, S, S);
      c.beginPath(); c.rect(X0, Y0, S, kind === 'us' ? S : S * clamp(f * 1.25)); c.clip(); c.globalAlpha = kind === 'us' ? clamp(f * 2) : 1;
      if (kind === 'us') { const w = 1 + .004 * Math.sin(G.t * 5); c.drawImage(SC.cv, X0 - (w - 1) * S / 2, Y0, S * w, S * (2 - w)); c.globalAlpha = .05 + .04 * Math.sin(G.t * 31); c.fillStyle = '#fff'; c.fillRect(X0, Y0, S, S); }
      else c.drawImage(SC.cv, X0, Y0, S, S);
      c.restore();
      if (kind !== 'us' && f < .8) { c.fillStyle = 'rgba(95,208,255,.8)'; c.fillRect(X0, Y0 + S * clamp(f * 1.25) - 2, S, 3); }
      if (SC.col && f > .5) { const [a, b, r] = SC.col, pu = .5 + .5 * Math.sin(G.t * 7); c.save(); c.globalAlpha = .55 + .35 * pu; c.fillStyle = '#e8402a'; c.beginPath(); c.arc(X0 + a * k, Y0 + b * k, r * k * (.92 + .08 * pu), 0, TAU); c.fill(); c.restore(); }
      G.text(X0 + 8, Y0 + 20, SC.tag + (SC.view ? ' · ' + SC.view : kind === 'ct' || kind === 'mri' ? (p.reg === 'spine' && kind === 'mri' || p.reg === 'limb' ? ' · side view' : ' · slice seen from the feet') : ''), {fs: 13, al: 'left', col: '#9fd8e8'});
      if (!/side/.test(SC.view || '') && (kind === 'ct' || (kind === 'mri' && p.reg !== 'spine' && p.reg !== 'limb'))) { if (window.SCANMARK) { window.SCANMARK.letter(c, 'R', X0 + 16, Y0 + S / 2, ph ? 26 : 20); window.SCANMARK.letter(c, 'L', X0 + S - 16, Y0 + S / 2, ph ? 26 : 20); } else { G.text(X0 + 12, Y0 + S / 2, 'R', {fs: 15, w: 800, col: '#ffd34a', raw: 1}); G.text(X0 + S - 12, Y0 + S / 2, 'L', {fs: 15, w: 800, col: '#ffd34a', raw: 1}); } }
      const fx = X0 + SC.fx * k, fy = Y0 + SC.fy * k, a = G.k(2.6, 3.4);
      if (a > 0) { const SM = window.SCANMARK, ty0 = Y0 + S + (ph ? 6 : 26); if (SM) { if (SC.ol) SM.outline(c, SC.ol, x => X0 + x * k, y => Y0 + y * k, {a, lw: 2.4, off: -G.t * 10}); if (G.lab) { const e = SC.ol && SC.ol.length ? SM.edge(SC.ol, 210, 460) : null, tx = e ? X0 + e[0] * k : fx, ty = e ? Y0 + e[1] * k : fy, sx = X0 + S / 2 + (tx < X0 + S / 2 ? -1 : 1) * Math.min(120, Math.abs(tx - X0 - S / 2)); SM.arrow(c, sx, ty0, tx, ty, {a, lw: 3, head: 16}); } } else { c.save(); c.globalAlpha = a; c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.setLineDash([7, 5]); c.lineDashOffset = -G.t * 14; c.beginPath(); c.arc(fx, fy, 30 + 3 * Math.sin(G.t * 3), 0, TAU); c.stroke(); c.restore(); } }
      // how the picture is taken
      if (kind === 'us') { c.fillStyle = '#c99a86'; c.beginPath(); c.ellipse(250, 360, 190, 120, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(250, 392, 170, 84, 0, 0, TAU); c.fill();
        const px = 250 + 26 * Math.sin(G.t * .8); c.save(); c.translate(px, 236); c.rotate(.12 * Math.sin(G.t * .8)); c.fillStyle = 'rgba(95,208,255,.16)'; c.beginPath(); c.moveTo(-16, 22); c.lineTo(16, 22); c.lineTo(84, 190); c.lineTo(-84, 190); c.fill(); c.fillStyle = '#e6ebf0'; c.beginPath(); c.roundRect(-22, -64, 44, 88, 10); c.fill(); c.fillStyle = '#5a6a78'; c.fillRect(-22, 12, 44, 12); c.strokeStyle = '#3a4650'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -64); c.quadraticCurveTo(-30, -130, -120, -120); c.stroke(); c.restore();
        if (G.lab && !ph) wrapText(G, 'Sound waves bounce back from each layer: fluid is black, stones and bone are bright', 40, 506, 440, 13, '#9fb0bd', 1, 3); }
      else if (kind === 'xray') { c.fillStyle = '#39434d'; c.fillRect(120, 110, 60, 46); c.fillStyle = 'rgba(255,240,170,.13)'; c.beginPath(); c.moveTo(180, 133); c.lineTo(420, 190); c.lineTo(420, 470); c.fill(); c.fillStyle = '#a8b4bf'; c.beginPath(); c.ellipse(330, 330, 44, 120, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(330, 186, 30, 0, TAU); c.fill(); c.fillStyle = '#20282f'; c.fillRect(414, 180, 14, 300);
        if (G.lab && !ph) wrapText(G, 'X-rays pass through air (black) and are stopped by bone (white)', 40, 506, 440, 13, '#9fb0bd', 1, 3); }
      else { const g = .62; c.save(); c.translate(70, 140); c.scale(g, g); c.fillStyle = '#d8dde2'; c.beginPath(); c.arc(330, 300, 200, 0, TAU); c.fill(); c.fillStyle = '#0a1016'; c.beginPath(); c.arc(330, 300, 110, 0, TAU); c.fill();
        c.fillStyle = '#7a8a9a'; c.fillRect(60 + 260 * f, 330, 520, 26); c.fillStyle = '#7fa6c8'; c.beginPath(); c.ellipse(260 + 260 * f, 318, 170, 22, 0, 0, TAU); c.fill(); c.save(); c.translate(330, 300); c.rotate(G.t * 3); c.fillStyle = '#5fd0ff'; c.fillRect(100, -6, 18, 12); c.restore(); c.restore();
        if (G.lab && !ph) wrapText(G, kind === 'mri' ? 'MRI: fluid and swelling are bright on this kind of picture' : 'CT: bone and contrast are white, fluid is dark gray, air is black', 40, 506, 440, 13, '#9fb0bd', 1, 3); }
      if (G.lab && a > 0) { const lx = X0 + S / 2, ly = Y0 + S + (ph ? 6 : 26); G.label(window.SCANMARK ? lx : fx, window.SCANMARK ? ly : fy, SC.lab, lx, ly, {}); }
    } else if (kind === 'ecg') { c.fillStyle = '#071008'; c.fillRect(60, 120, 880, 360); c.strokeStyle = 'rgba(255,80,80,.15)'; for (let x = 60; x < 940; x += 22) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x, 480); c.stroke(); }
      G.wave(60, 300, 880 * f, 90, u => { const ph = (u * 6) % 1; return ph > .2 && ph < .24 ? 1 : ph > .24 && ph < .28 ? -.3 : ph > .4 && ph < .55 ? Math.sin((ph - .4) / .15 * Math.PI) * (p.peak ? .7 : .25) : 0; }, '#5fe08a', 3);
    } else if (kind === 'scope') { c.fillStyle = '#2a0a0e'; c.beginPath(); c.arc(500, 300, 250, 0, TAU); c.fill(); const g = c.createRadialGradient(500, 300, 20, 500, 300, 250); g.addColorStop(0, '#f0a0a0'); g.addColorStop(.6, '#c05a60'); g.addColorStop(1, '#3a0a10'); c.fillStyle = g; c.beginPath(); c.arc(500, 300, 245, 0, TAU); c.fill();
      c.fillStyle = '#1a0408'; c.beginPath(); c.ellipse(500 + 20 * Math.sin(G.t * .5), 300, 60 + 20 * f, 50, 0, 0, TAU); c.fill(); G.glow(560, 340, 40, '#ffffff', .4); if (G.lab) G.label(560, 340, 'Seen directly through the scope', 780, 560, {});
    } else if (kind === 'nerve') { c.fillStyle = '#060b10'; c.fillRect(60, 120, 880, 360); G.wave(80, 230, 840, 60, u => u > .15 && u < .3 ? Math.sin((u - .15) / .15 * TAU) : 0, '#5fd0ff', 3); G.wave(80, 380, 840, 60 * (1 - .6 * f), u => u > .15 + .15 * f && u < .3 + .15 * f ? Math.sin((u - .15 - .15 * f) / .15 * TAU) : 0, '#ffb04a', 3);
      if (G.lab) { G.text(120, 160, 'Normal nerve', {fs: 15, al: 'left', col: '#5fd0ff'}); G.text(120, 310, 'This patient: smaller and later', {fs: 15, al: 'left', col: '#ffb04a'}); }
    } else { // blood draw into tubes, then the analyzer reading out
      const cols = ['#c8242c', '#7a3fa0', '#2a7ac8', '#f0c020', '#5a8a5a'], big = (G.fk || 1) > 1.3, sx = big ? 40 : 160, dx = big ? 66 : 90, px = big ? 390 : 640, pw = big ? 580 : 300, rh = big ? 78 : 38, rows = (p.lines || ['Results coming']).slice(0, 4);   // on a phone the tubes move closer together and the results get the room
      cols.forEach((col, i) => { const x = sx + i * dx, fill = clamp(f * 1.6 - i * .15); c.fillStyle = 'rgba(220,235,245,.25)'; c.fillRect(x, 160, 50, 240); c.fillStyle = col; c.fillRect(x, 160, 50, 30); c.fillStyle = '#8a1018'; c.fillRect(x + 4, 400 - 200 * fill, 42, 200 * fill); });
      c.fillStyle = '#1c2a36'; c.fillRect(px, 140, pw, big ? 360 : 300); c.fillStyle = '#0a1418'; c.fillRect(px + 20, 160, pw - 40, rh * 4 + 8);
      rows.forEach((l, i) => G.text(px + 30, 165 + rh * (i + .5), short(l, 60), {fs: 15, al: 'left', col: '#5fe08a', a: G.k(2 + i * .5, 2.6 + i * .5), box: [px + 24, 165 + i * rh, px + pw - 24, 164 + (i + 1) * rh]}));
    }
    if (G.lab) G.title(p.title || 'The test that confirms it');
  };

  // ---------------------------------------------------------------- treatments that casewalk.js does not already draw
  function T_(k, f) { A['tx_' + k] = f; }
  T_('insulin', (G, p) => { BG(G, '#151a22', '#06090d');
    const f = G.k(.8, 6); G.cell(560, 330, 330, 210, {fill: '#c89a8a', edge: '#7a4a3a', org: 8, seed: 5});
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * .42, x = 560 + Math.cos(a) * 334, y = 330 + Math.sin(a) * 212; G.channel(x, y, {ang: a + Math.PI / 2, col: '#4aa8d8', open: clamp(f * 1.5 - i * .1)}); }
    G.flow(10, 2, u => [40 + u * 280, 120 + u * 60], .12, (x, y) => G.dot(x, y, 10, '#ffd34a', 10)); G.text(120, 90, 'Insulin', {fs: 16, col: '#ffd34a'});
    G.swarm(Math.round(30 * (1 - f)) + 6, 4, 60, 380, 200, 180, (x, y) => G.dot(x, y, 7, '#ffffff', 6, .9)); G.swarm(Math.round(26 * f), 7, 400, 260, 300, 140, (x, y) => G.dot(x, y, 7, '#ffffff', 6, .9));
    G.swarm(Math.round(14 * f), 9, 420, 380, 260, 80, (x, y) => G.ion(x, y, 'K', '#b07aff', 9), 6);
    if (G.lab) { G.label(150, 470, 'Glucose in the blood', 260, 560, {}); G.label(700, 400, 'Glucose and potassium move into the cell', 760, 570, {}); G.title(p.title || 'Insulin opens the way for glucose into cells, switches off ketone making, and carries potassium in with it'); }
  });
  T_('surgery', (G, p) => { BG(G, '#141c20', '#05080a');
    const f = G.k(.6, 6), c = G.ctx; tis(G, 0, 200, W, 400, '#c08878', 2);
    c.fillStyle = '#3a0c12'; c.beginPath(); c.ellipse(500, 300, 260 * Math.min(1, f * 2), 26 * (1 - clamp(f * 2 - 1)), 0, 0, TAU); c.fill();
    for (let i = 0; i < 8 * clamp(f * 2 - 1); i++) { c.strokeStyle = '#2a8acf'; c.lineWidth = 4; c.beginPath(); c.arc(300 + i * 56, 300, 18, Math.PI * .2, Math.PI * .8, true); c.stroke(); }
    const sx = 240 + 520 * Math.min(1, f * 2); c.save(); c.translate(sx, 250); c.rotate(-.6); c.fillStyle = '#d8dde2'; c.fillRect(0, -6, 150, 12); c.beginPath(); c.moveTo(-40, 0); c.lineTo(0, -10); c.lineTo(0, 10); c.fill(); c.restore();
    if (G.lab) G.title(p.title || (p.n ? p.n + ': the surgeon opens, removes or repairs the problem, then closes' : 'Surgery: open, remove or repair, then close'));
  });
  T_('scope', (G, p) => { BG(G, '#1a0c0e', '#060304');
    const f = G.k(.8, 6), c = G.ctx; const g = c.createRadialGradient(500, 300, 20, 500, 300, 300); g.addColorStop(0, '#f0a0a0'); g.addColorStop(.6, '#b85058'); g.addColorStop(1, '#2a060a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.cell(520, 330, 60, 44, {fill: '#5a0a12', edge: '#2a0408', nuc: false});
    if (f < .5) G.flow(14, 2, u => [520 + Math.sin(u * 9) * 20, 330 + u * 160], .6, (x, y, i) => G.rbc(x, y, 9, i));
    for (let i = 0; i < 3 * clamp(f * 2 - .6); i++) { c.fillStyle = '#c8d0d8'; c.save(); c.translate(490 + i * 30, 320); c.rotate(.3 * i); c.fillRect(-4, -26, 8, 40); c.restore(); }
    c.fillStyle = '#d8dde2'; c.beginPath(); c.moveTo(1000, 600); c.lineTo(620 + 80 * (1 - f), 380); c.lineTo(640 + 80 * (1 - f), 360); c.lineTo(1000, 560); c.fill();
    if (G.lab) G.title(p.title || 'Through the scope: the bleeding point is injected, clipped or burned, or the blockage removed, with no cut in the skin');
  });
  T_('splint', (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.6, 5), c = G.ctx; const off = 30 * (1 - f);
    if (p.soft) {   // nothing is broken: the sore tendon, ligament or joint is rested, and calms down
      c.fillStyle = '#efe6d2'; c.fillRect(80, 318, 385, 56); c.fillRect(505, 318, 415, 56); c.fillStyle = '#e8dcc8'; c.beginPath(); c.moveTo(80, 262); c.quadraticCurveTo(500, 236, 920, 262); c.lineTo(920, 290); c.quadraticCurveTo(500, 268, 80, 290); c.fill();
      G.glow(500, 268, 90, '#ff5a3a', .55 * (1 - .8 * f)); c.fillStyle = G.rgba('#f0f0f0', .3 * f); c.fillRect(60, 200, 880, 200); c.strokeStyle = G.rgba('#ffffff', .6 * f); c.lineWidth = 3; for (let x = 70; x < 940; x += 36) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 20, 400); c.stroke(); }
      if (G.lab) { G.label(500, 268, 'Sore tissue rests and calms down', 500, 500, {}); G.title(p.title || 'Splint, sling, brace or boot: takes the strain off while the soft tissue heals'); } return; }
    c.fillStyle = '#efe6d2'; c.fillRect(80, 270, 400, 60); c.save(); c.translate(720, 300 + off); c.rotate(.1 * (1 - f)); c.fillRect(-200, -30, 400, 60); c.restore();
    c.fillStyle = G.rgba('#f0f0f0', .35 * f); c.fillRect(60, 200, 880, 200); c.strokeStyle = G.rgba('#ffffff', .7 * f); c.lineWidth = 3; for (let x = 70; x < 940; x += 36) { c.beginPath(); c.moveTo(x, 200); c.lineTo(x + 20, 400); c.stroke(); }
    G.glow(500, 300, 60 + 20 * G.pulse(.5), '#5fe08a', .3 * clamp(G.k(4, 7)));
    if (G.lab) { G.label(500, 300, 'Held still in line: callus can bridge the gap', 500, 520, {}); G.title(p.title || 'Splint, sling or cast: keeps the pieces still and in line while they heal over weeks'); }
  });
  T_('fixation', (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.6, 6), c = G.ctx, kind = p.kind || 'plate';
    if (kind === 'replace') {
      c.fillStyle = '#efe6d2'; c.fillRect(420, 300, 160, 260); c.beginPath(); c.arc(500, 250, 80, 0, 7); c.fillStyle = '#05080b'; c.fill();
      c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(500, 130, 120, 0, Math.PI); c.fill();
      const y = 470 - 220 * Math.min(1, f * 1.2); c.fillStyle = '#9ab0c4'; c.fillRect(478, y, 44, 230); c.beginPath(); c.arc(500, y - 20, 62, 0, 7); c.fillStyle = '#d6dee6'; c.fill();
      if (G.lab) { G.label(500, y - 20, p.what || 'A metal stem and ball replace the broken joint surface', 760, 470, {}); G.title(p.title || 'Joint replacement: the damaged joint is swapped for metal and plastic parts'); }
      return; }
    if (kind === 'fusion') {
      for (let i = 0; i < 3; i++) { c.fillStyle = '#efe6d2'; c.fillRect(380, 90 + i * 150, 240, 100); if (i < 2) { c.fillStyle = f > .5 ? '#c9b98f' : '#6a5a7a'; c.fillRect(395, 190 + i * 150, 210, 50); } }
      for (let i = 0; i < 3; i++) { const d = clamp(f * 2 - i * .2); c.fillStyle = '#c8d4de'; c.fillRect(330, 130 + i * 150, 60 * d, 14); c.fillRect(670 - 60 * d, 130 + i * 150, 60 * d, 14); }
      c.fillStyle = '#9ab0c4'; const h = 320 * clamp(f * 1.4 - .3); c.fillRect(320, 130, 14, h); c.fillRect(666, 130, 14, h);
      if (G.lab) { G.label(500, 300, p.what || 'Screws and rods lock the bones together while bone graft grows across', 790, 540, {}); G.title(p.title || 'Spinal fusion: the moving segment is held still until it heals into one bone'); }
      return; }
    c.fillStyle = '#efe6d2'; c.fillRect(80, 270, 830, 60); c.fillStyle = '#05080b'; c.fillRect(495, 266, 10 * (1 - f), 68);
    if (kind === 'nail') {
      c.fillStyle = '#9ab0c4'; c.fillRect(80, 290, 830 * Math.min(1, f * 1.3), 20);
      for (let i = 0; i < 2; i++) { const d = clamp(f * 2 - .8 - i * .2); c.fillStyle = '#c8d4de'; c.fillRect(160 + i * 640, 250, 12, 100 * d); }
      if (G.lab) { G.label(500, 300, p.what || 'A rod runs down the middle of the bone, locked with screws at each end', 500, 480, {}); G.title(p.title || 'Intramedullary nail: a rod inside the bone carries the load while it heals'); }
      return; }
    if (kind === 'screw') {
      for (let i = 0; i < 3; i++) { const d = clamp(f * 2 - .3 - i * .25); c.save(); c.translate(430 + i * 70, 220); c.rotate(.5); c.fillStyle = '#c8d4de'; c.fillRect(0, 0, 14, 170 * d); c.fillStyle = '#e8eef4'; c.fillRect(-8, -6, 30, 10); c.restore(); }
      if (G.lab) { G.label(500, 300, p.what || 'Screws cross the break and squeeze the pieces together', 500, 480, {}); G.title(p.title || 'Screw fixation: compression across the fracture so it knits'); }
      return; }
    if (kind === 'wire') {
      for (let i = 0; i < 3; i++) { const d = clamp(f * 2 - .3 - i * .25); c.strokeStyle = '#c8d4de'; c.lineWidth = 6; c.beginPath(); c.moveTo(380 + i * 80, 200); c.lineTo(380 + i * 80 + 160 * d, 200 + 200 * d); c.stroke(); }
      if (G.lab) { G.label(500, 300, p.what || 'Thin wires pin the pieces in line through the skin', 500, 480, {}); G.title(p.title || 'Pinning: wires hold the fragments until they knit'); }
      return; }
    c.fillStyle = '#9ab0c4'; c.fillRect(260, 238, 480 * Math.min(1, f * 1.3), 26);
    for (let i = 0; i < 6; i++) { const d = clamp(f * 2 - .3 - i * .1); c.fillStyle = '#c8d4de'; c.fillRect(290 + i * 80, 210, 12, 40 + 90 * d); }
    if (G.lab) { G.label(500, 250, p.what || 'Plate and screws hold the pieces exactly in place', 500, 480, {}); G.title(p.title || 'Surgical fixation: the fragments are lined up and held with metal so the bone heals straight'); }
  });
  T_('reduce', (G, p) => { BG(G, '#151a20', '#05080b');
    const f = G.k(.8, 4), c = G.ctx; c.fillStyle = '#efe6d2'; c.fillRect(80, 270, 400, 60); c.save(); c.translate(720 - 20 * f, 300 + 60 * (1 - f)); c.rotate(.25 * (1 - f)); c.fillRect(-220, -30, 420, 60); c.restore();
    G.arrow(860, 450, 860, 330, '#ffd34a', 5, 1 - f); G.arrow(940, 300, 990, 300, '#ffd34a', 5, 1 - f);
    if (G.lab) G.title(p.title || 'Reduction: gentle traction pulls the pieces (or the joint) back into line, under pain relief or sedation');
  });
  T_('anticoag', (G, p) => { BG(G, '#16141c', '#06060a');
    const f = G.k(.8, 7), r = 90, cl = 130 * (1 - (p.lysis ? f : f * .15)); G.tube(0, W, 300, r, {wall: '#a8505a', lum: '#3a0e14', wt: 9});
    G.flow(48, 2, u => [u * W, 300 + Math.sin(u * 35 + 2) * r * .6], .03 + .1 * (p.lysis ? f : .2), (x, y, i) => { if (x > 420 && x < 420 + cl && i % 3) return; G.rbc(x, y, 14, G.t + i); });
    G.swarm(Math.round(30 * cl / 130), 6, 420, 220, Math.max(10, cl), 160, (x, y) => G.platelet(x, y, 7, 1), 2);
    G.flow(14, 4, u => [u * 420, 300 + Math.cos(u * 20) * 50], .14, (x, y) => G.dot(x, y, 6, '#40e0ff', 8));
    if (G.lab) G.title(p.title || (p.lysis ? 'Clot-dissolving drug: plasmin cuts the fibrin and flow returns' : 'Anticoagulant: stops new fibrin forming, so the clot stops growing and the body slowly clears it'));
  });
  T_('analgesia', (G, p) => { BG(G, '#131820', '#05070a');
    const f = G.k(.8, 5); G.tube(40, 960, 300, 18, {wall: '#e8e0c8', lum: '#4a5a6a', wt: 4});
    G.flow(6, 2, u => [40 + u * 920, 300], .3, (x, y) => G.dot(x, y, 10, '#ff6a3a', 12, x > 500 ? 1 - .85 * f : 1));
    G.swarm(Math.round(16 * f), 4, 460, 250, 100, 100, (x, y) => G.dot(x, y, 6, '#7fe0a0', 6), 6);
    G.bar(880, 90, 34, 160, .9 - .65 * f, '#ff6a3a', 'Pain');
    if (G.lab) G.title(p.title || 'Pain relief: the drug quiets the pain signals on their way to the brain, so the patient can move and breathe');
  });
  T_('electrolyte', (G, p) => { BG(G, '#141a20', '#05080b');
    const f = G.k(.8, 6), ion = p.ion || 'K'; G.cell(560, 340, 300, 200, {fill: '#c09090', edge: '#7a4a4a', org: 8});
    G.flow(14, 3, u => [40 + u * 220, 120 + u * 80], .14, (x, y) => G.ion(x, y, ion, ion === 'K' ? '#b07aff' : ion === 'Ca' ? '#e8e8e8' : ion === 'Mg' ? '#7fe0a0' : '#ffd34a', 9));
    G.swarm(Math.round(6 + 20 * f), 5, 360, 260, 400, 160, (x, y) => G.ion(x, y, ion, ion === 'K' ? '#b07aff' : ion === 'Ca' ? '#e8e8e8' : ion === 'Mg' ? '#7fe0a0' : '#ffd34a', 8), 6);
    G.bar(900, 120, 34, 200, (p.down ? .9 - .55 * f : .2 + .55 * f), '#5fe08a', ion);
    if (G.lab) G.title(p.title || (p.down ? 'The level is brought down: shifted into cells or removed from the body' : 'The missing mineral is replaced, slowly and with checks, back toward normal'));
  });
  T_('hormone', (G, p) => { BG(G, '#17161f', '#06060a');
    const f = G.k(.8, 6); G.cell(600, 320, 260, 180, {fill: '#a0a8c8', edge: '#4a5a7a', org: 6});
    G.flow(12, 5, u => [60 + u * 300, 200 + u * 80], .12, (x, y) => G.dot(x, y, 9, '#ffd34a', 10));
    for (let i = 0; i < 7; i++) { const a = -2.8 + i * .5, x = 600 + Math.cos(a) * 264, y = 320 + Math.sin(a) * 184; G.dot(x, y, 10, i / 7 < f ? '#5fe08a' : '#4a5a6a', 6); }
    if (G.lab) G.title(p.title || ((p.n || 'The hormone') + ': it binds the receptors again and the cells get their signal back'));
  });
  T_('block', (G, p) => { BG(G, '#17161f', '#06060a');
    const f = G.k(.8, 6); G.cell(600, 320, 260, 180, {fill: '#c8a090', edge: '#7a4a3a', org: 6});
    for (let i = 0; i < 7; i++) { const a = -2.8 + i * .5, x = 600 + Math.cos(a) * 264, y = 320 + Math.sin(a) * 184; G.dot(x, y, 10, '#ff7a3a', 6); if (i / 7 < f) G.dot(x - Math.cos(a) * 14, y - Math.sin(a) * 14, 9, '#40e0ff', 6); }
    G.flow(Math.round(30 * (1 - f)) + 3, 3, u => [60 + u * 280, 120 + u * 140], .12, (x, y) => G.dot(x, y, 7, '#ffd34a', 6));
    G.bar(900, 120, 34, 200, .9 - .6 * f, '#ff7a3a', 'Effect');
    if (G.lab) G.title(p.title || ((p.n || 'The drug') + ' blocks the overactive signal at its receptor or source'));
  });
  T_('dialysis', (G, p) => { BG(G, '#121a22', '#05080c');
    const f = G.k(.6, 6), c = G.ctx; G.tube(0, 420, 200, 34); G.tube(580, W, 200, 34);
    c.fillStyle = '#cfd8e0'; c.fillRect(420, 120, 160, 360); c.fillStyle = '#e8f0f8'; for (let i = 0; i < 9; i++) c.fillRect(430 + i * 16, 130, 6, 340);
    G.flow(24, 2, u => [u * W, 200 + Math.sin(u * 30) * 12], .14, (x, y, i) => G.rbc(x, y, 10, G.t + i));
    G.flow(Math.round(20 * (1 - .7 * f)) + 2, 4, u => [u * 420, 200 + Math.cos(u * 20) * 14], .14, (x, y) => G.ion(x, y, 'K', '#b07aff', 7));
    G.flow(16, 6, u => [500, 140 + u * 330], .2, (x, y) => G.dot(x + Math.sin(y) * 30, y, 5, '#ffd34a', 4, .9));
    if (G.lab) { G.label(500, 300, 'Membrane: wastes, potassium, acid and water cross out', 500, 560, {}); G.title(p.title || 'Dialysis: blood runs past a membrane and the waste and extra fluid the kidneys cannot clear are drawn off'); }
  });
  T_('oxygen', (G, p) => { BG(G, '#121c24', '#05080c');
    const f = G.k(.6, 5); for (let i = 0; i < 3; i++) G.cell(250 + i * 250, 250, 100, 90, {fill: '#1d3240', edge: '#d98c94', nuc: false, seed: i});
    G.swarm(Math.round(10 + 30 * f), 3, 160, 180, 680, 140, (x, y) => G.dot(x, y, 6, '#9fe8ff', 6), 8);
    G.tube(40, 960, 430, 40, {wall: '#b5555f', lum: '#3a1218', wt: 8});
    G.flow(30, 3, u => [40 + u * 920, 430 + Math.sin(u * 40) * 14], .08, (x, y, i) => G.rbc(x, y, 12, G.t + i, G.mix('#5560c8', '#d0262e', clamp(f + (x - 40) / 1800))));
    if (G.lab) G.title(p.title || 'Oxygen: more oxygen in the air sacs, so the red cells leave the lungs fully loaded');
  });
  T_('drain', (G, p) => { BG(G, '#161a1e', '#06080a');
    const f = G.k(.8, 6), c = G.ctx; tis(G, 0, 0, W, H, '#b88a80', 6);
    G.cell(480, 340, 200 * (1 - .75 * f) + 20, 120 * (1 - .75 * f) + 14, {fill: p.col || '#c8b040', edge: '#6a5a20', nuc: false, wob: .12});
    c.strokeStyle = '#e8f0f8'; c.lineWidth = 10; c.beginPath(); c.moveTo(980, 40); c.lineTo(520, 320); c.stroke();
    G.flow(14, 4, u => [520 + u * 460, 320 - u * 280], .25, (x, y) => G.dot(x, y, 6, p.col || '#e0c040', 4));
    if (G.lab) G.title(p.title || 'A needle or tube drains the collection: pressure falls and the tissue recovers');
  });
  T_('acid', (G, p) => { BG(G, '#16161c', '#06060a');
    const f = G.k(.8, 6); G.cell(400, 320, 260, 200, {fill: '#d0a0a0', edge: '#7a4a4a', org: 6});
    for (let i = 0; i < 6; i++) { const y = 200 + i * 48; G.channel(660, y, {col: i / 6 < f ? '#4a5a6a' : '#ff7a3a', open: 1 - f, ang: Math.PI / 2}); }
    G.flow(Math.round(26 * (1 - f)) + 2, 3, u => [680 + u * 300, 220 + (u * 13 % 1) * 200], .12, (x, y) => G.ion(x, y, 'H⁺', '#ff6a5a', 9));
    if (G.lab) G.title(p.title || 'Proton pump inhibitor: switches off the acid pumps, so the ulcer or inflamed lining can heal and the clot stays put');
  });
  T_('immune', (G, p) => { BG(G, '#18161e', '#06060a');
    const f = G.k(.8, 6); G.cell(500, 380, 160, 110, {fill: G.mix('#806070', '#c89090', f), edge: '#6a3a4a'});
    const Y = (x, y, a, col, al) => { const c = G.ctx; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, 0); c.lineTo(-8, -10); c.moveTo(0, 0); c.lineTo(8, -10); c.stroke(); c.restore(); };
    for (let i = 0; i < 22; i++) Y(360 + (i * 47 % 300), 300 + Math.sin(i) * 40 - 200 * clamp(f * 1.4 - i * .02), i, '#ffd34a', 1 - clamp(f * 1.4 - i * .02));
    if (G.lab) G.title(p.title || 'Calming or clearing the immune attack: the harmful antibodies and immune cells are removed, blocked or turned down');
  });
  T_('rehab', (G, p) => { BG(G, '#141c20', '#05080a');
    const f = G.k(.5, 8), c = G.ctx, a = Math.sin(G.t * 1.6) * .7 * (.4 + .6 * f);
    c.strokeStyle = '#efe6d2'; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(300, 200); c.lineTo(500, 360); c.stroke(); c.beginPath(); c.moveTo(500, 360); c.lineTo(500 + Math.cos(-.6 + a) * 220, 360 + Math.sin(-.6 + a) * 220); c.stroke();
    G.cell(400, 270, 90 * (0.8 + .3 * f), 30 * (0.8 + .3 * f), {fill: '#c0504a', edge: '#6a2a2a', nuc: false});
    G.bar(860, 120, 34, 200, .2 + .7 * f, '#5fe08a', 'Strength');
    if (G.lab) G.title(p.title || 'Rehabilitation: guided movement and strengthening bring back motion, strength and function over weeks');
  });
  T_('assess', (G, p) => { BG(G, '#111b22', '#05080c');
    window.CaseWalk && window.CaseWalk.monitor(G, 520, 80, 440, 320, p.v || {hr: 90, rr: 16, spo2: 97, bp: '120/75'});
    stack(G, (p.items || ['Airway', 'Breathing', 'Circulation', 'Labs drawn']).slice(0, 5).map(t => '✓ ' + t), 436, 17, 88, 588, 12).forEach((b, i) => { const a = G.k(.3 + i * .6, .8 + i * .6), c = G.ctx; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(20,40,52,.9)'; c.beginPath(); c.roundRect ? c.roundRect(30, b.y, 466, b.bh, 10) : c.rect(30, b.y, 466, b.bh); c.fill(); c.restore(); drawLines(G, b.lines, 46, b.ty, 436, b.fs, '#bff0cf', a, b.n); });
    if (G.lab) G.title(p.title || 'First: secure the basics, monitor closely and confirm the diagnosis');
  });
  T_('reverse', (G, p) => { BG(G, '#16161c', '#06060a');
    const f = G.k(.8, 5); G.swarm(20, 3, 160, 180, 680, 240, (x, y, i) => { const bound = i / 20 < f; G.dot(x, y, 9, bound ? '#5a6a7a' : '#ff6a5a', 6); if (bound) G.dot(x + 10, y, 7, '#40e0ff', 6); }, 8);
    if (G.lab) G.title(p.title || ((p.n || 'The antidote') + ' binds or reverses the drug so its effect wears off'));
  });
  T_('relax', (G, p) => { BG(G, '#1a1418', '#08060a');
    const f = G.k(1, 5), r = 75 + 45 * f, c = G.ctx; c.save(); c.translate(500, 320);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; c.save(); c.rotate(a); c.fillStyle = G.mix('#d04050', '#b0606a', f); c.beginPath(); c.ellipse(r + 26, 0, 22, 9, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#e8c0b8'; c.beginPath(); c.arc(0, 0, r + 8, 0, TAU); c.fill(); c.fillStyle = '#3a0c14'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
    G.swarm(14, 5, 380, 200, 240, 240, (x, y, i) => { if (Math.hypot(x - 500, y - 320) < r - 14) G.rbc(x, y, 14, G.t + i); }, 8);
    G.bar(860, 120, 36, 200, .85 - .45 * f, f > .5 ? '#5fe08a' : '#ffb04a', 'BP');
    if (G.lab) G.title(p.title || ((p.n || 'The drug') + ' relaxes the vessel or the muscle: pressure and spasm ease'));
  });
  // what happens afterward when there are no bedside numbers: healing over days and weeks
  A.heal = (G, p) => { BG(G, '#121c18', '#05080a');
    const f = G.k(.3, 7), stages = p.stages || ['Day 1', 'Week 1', 'Week 3', 'Week 6', 'Month 3'];
    const c = G.ctx; c.strokeStyle = '#3a5566'; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 420); c.lineTo(920, 420); c.stroke();
    stages.forEach((s, i) => { const x = 80 + i * 840 / (stages.length - 1), on = f >= i / (stages.length - 1) - .01; G.dot(x, 420, 12, on ? '#5fe08a' : '#3a4a58', on ? 10 : 0); G.text(x, 460, s, {fs: 15, col: on ? '#cfe' : '#789'}); });
    G.bar(470, 120, 60, 240, .15 + .8 * f, '#5fe08a', p.what || 'Healing');
    if (G.lab) G.title(p.title || 'Afterward: healing over the following weeks, and what to watch for');
  };

  // ---------------------------------------------------------------- picking the right animation from the words
  const MECH = [
    ['fracture', /fractur|broken|\bbreak\b|crack/i], ['dislocate', /dislocat|sublux/i], ['tear', /\btear\b|tears\b|torn|rupture of the (achilles|tendon|ligament|biceps|quadriceps|rotator)|sprain|strain\b|ligament (injury|rupture)|meniscus|labral/i],
    ['bleed', /bleed|hemorrh|haemorrh|hematoma|haematoma|hemothorax|melena|hematemesis|hemoptysis|blood loss/i],
    ['clot', /thromb|embol|\bclot|occlusion|\bdvt\b|infarct/i], ['ischemia', /ischemi|ischaemi|necros|gangren|low flow|shock/i],
    ['autoimmune', /autoimmun|antibod|lupus|graves|hashimoto|myasthen|guillain|vasculitis|type 1 diab|\bitp\b|aiha|sarcoid|celiac|crohn|colitis|multiple sclerosis/i],
    ['tumor', /tumou?r|cancer|carcinoma|adenoma|lymphoma|leuka?emi|myeloma|metasta|neoplas|malignan|pheochromocytoma|insulinoma|\bmass\b|nodule|cyst\b/i],
    ['nerve', /demyelin|neuropath|axon|motor neuron|\bals\b|neuritis/i],
    ['compress', /compress|entrap|radiculopath|stenosis|\bdisc\b|herniat|carpal tunnel|cauda equina|impinge|palsy|pinched/i],
    ['obstruct', /obstruct|\bstone|calcul|stricture|retention|hydroneph|volvulus|hernia|blocked|ileus/i],
    ['infect', /infect|sepsis|septic|abscess|bacteri|pneumonia|cellulitis|osteomyelitis|pyelo|cholangitis|meningitis|tubercul|viral|zoster|herpes|\bhiv\b|fung|appendicitis|diverticulitis|cystitis|endocarditis/i],
    ['hormone', /hormone|thyro|cortisol|adrenal|addison|cushing|insulin|glucagon|pituitar|\badh\b|vasopressin|aldoster|\bpth\b|parathyroid|prolactin|growth hormone|acromegal|testosteron|estrogen|diabetes insipidus|siadh/i],
    ['metabolic', /sodium|potassium|calcium|magnesium|phosph|acidosis|alkalosis|ketoac|glucose|osmol|ammonia|anemia|iron|b12|folate/i],
    ['toxin', /overdose|toxic|poison|drug.induced|alcohol|nsaid|acetaminophen|lithium|digoxin|statin|contrast/i],
    ['degen', /arthritis|osteoarth|degenerat|wear|osteopor|spondyl/i],
  ];
  function mechOf(text) { for (const [k, re] of MECH) if (re.test(text)) return k; return 'inflam'; }
  const ionOf = t => /potassium|\bk\b|hyperkal|hypokal/i.test(t) ? 'K' : /sodium|hyponat|hypernat/i.test(t) ? 'Na' : /calcium|hypercalc|hypocalc/i.test(t) ? 'Ca' : /magnes/i.test(t) ? 'Mg' : /phosph/i.test(t) ? 'PO₄' : 'H';
  const TXC = [
    ['cpr', /\bcpr\b|compressions|cardiac arrest/i], ['dialysis', /dialys|crrt|cvvh|hemodialysis|plasma exchange|plasmapheresis/i],
    ['insulin', /insulin/i], ['abx', /antibiot|cillin|cef[a-z]+|vancomycin|meropenem|piperacillin|metronidazole|doxycycline|azithro|levoflox|cipro|nitrofurantoin|antimicrob|antiviral|acyclovir|antifung|source control/i],
    ['fluids', /fluid|crystalloid|saline|bolus|lactated|ringer|albumin|volume|hydrat/i], ['fluidsB', /transfus|red cells|\bprbc\b|\brbc\b|blood products|platelets|plasma\b|\bffp\b|cryo|massive transfusion|whole blood/i],
    ['pressor', /norepinephrine|vasopressor|pressor|phenylephrine|epinephrine infusion|vasopressin infusion/i],
    ['diuretic', /furosemide|diuretic|bumetanide|thiazide|torsemide|chlorthalidone|spironolactone|acetazolamide|mannitol/i],
    ['steroid', /steroid|hydrocortisone|prednison|methylpred|dexameth|fludrocort|budesonide|cortisone/i],
    ['scope', /endoscop|\begd\b|ercp|colonoscop|banding|clip|sclerother|cystoscop|bronchoscop|arthroscop/i],
    ['fixation', /\borif\b|\bplate\b|screws?\b|intramedullary nail|\bnail\b(?! bed)|fixation|arthroplasty|joint replacement|hip replacement|knee replacement|spinal fusion|\bfusion\b|pinning|k.?wire/i],
    ['reduce', /closed reduction|open reduction|reduc(e|tion)( of)?( the)? (fracture|joint|dislocation|shoulder|hip|elbow|knee|patella|finger|ankle)|realign|relocat|traction/i], ['splint', /splint|cast|sling|brace|boot|immobili|collar|crutch|non.?weight|walker/i],
    ['surgery', /surger|surgical|operat|resect|ectomy|otomy|repair|decompress|laminect|discectomy|fasciotomy|amputat|debride|transplant|bypass|graft|ligation|excision|tips\b/i],
    ['drain', /drain|aspirat|paracentesis|thoracentesis|nephrostomy|catheter|foley|tap\b|chest tube|stent/i],
    ['anticoagL', /alteplase|tenecteplase|thromboly|\btpa\b|\btnk\b/i], ['anticoag', /heparin|enoxaparin|apixaban|rivaroxaban|warfarin|anticoag|dabigatran|argatroban/i],
    ['reverse', /naloxone|antidote|reversal|vitamin k|protamine|idarucizumab|andexanet|prothrombin complex|\bpcc\b|acetylcysteine|\bnac\b|flumazenil|charcoal|fomepizole|octreotide for/i],
    ['acid', /\bppi\b|pantoprazole|omeprazole|esomeprazole|famotidine|proton pump/i],
    ['immune', /ivig|immunoglobulin|rituximab|immunosuppress|infliximab|adalimumab|biologic|cyclophosphamide|azathioprine|mycophenol|tacrolimus|eculizumab/i],
    ['hormoneR', /levothyrox|thyroxine|desmopressin|ddavp|testosterone|estrogen|growth hormone|replacement|calcitriol|vitamin d\b|liothyronine/i],
    ['block', /methimazole|propylthiouracil|\bptu\b|beta.?block|propranolol|metoprolol|esmolol|labetalol|alpha.?block|phenoxybenzamine|doxazosin|cabergoline|bromocriptine|octreotide|ketoconazole|metyrapone|cinacalcet|bisphosph|zoledron|alendron|denosumab|calcitonin|tolvaptan|allopurinol|rasburicase|antiemetic|ondansetron/i],
    ['relax', /nitro|hydralazine|nicardipine|clevidipine|amlodipine|vasodilat|antihypertens|lower the bp|magnesium sulfate|baclofen|tamsulosin|muscle relax|bronchodilat|albuterol/i],
    ['electrolyte', /potassium|kcl|calcium gluconate|calcium chloride|magnesium|phosphate|bicarbonate|hypertonic|3%|sodium|electrolyte|dextrose|glucose|thiamine|iron|b12|folate|zinc/i],
    ['oxygen', /oxygen|o2\b|intubat|ventilat|bipap|cpap|airway|high.?flow/i],
    ['analgesia', /analges|pain relief|morphine|fentanyl|ketamine|acetaminophen|ibuprofen|nsaid|opioid|nerve block|lidocaine|ice\b|rest\b|elevat/i],
    ['rehab', /physio|physical therapy|rehab|exercise|strength|range of motion|mobiliz|occupational|stretch|weight.?bearing|walk/i],
    ['assess', /\babc\b|airway, breathing|monitor|assess|exam|history|labs|imaging|\bct\b|mri|ultrasound|x.?ray|ecg|blood gas|cultures|check|neuro check|screen|consult|refer|educat|counsel|follow.?up|stop the|hold the|avoid/i],
  ];
  const FIRST = [['assess', /^(volume (exam|status)|airway|abc|a-?b-?c|assess|monitor|check|blood gas|labs?\b|history|exam|confirm|look for|stop |hold |avoid |patient education|education|consult|refer|cbc|bmp|cmp|coag|type and|blood culture|cultures|lactate|ecg|ekg|ct\b|mri|ultrasound|x-?ray|imaging|pocus|bladder scan|urinalysis|urine|serial|neuro check|vbg|abg|poc|point-of-care|glasgow|score|stool|biopsy|lp\b|lumbar puncture|eeg|emg|nerve conduction|echo|duplex|doppler)/i],
    ['glucose', /dextrose|\bd50\b|\bd10\b|glucose gel|oral glucose|glucagon/i]];
  function txAnim(name, why) {
    const s = name + ' ' + (why || '');
    for (const [k, re] of FIRST) if (re.test(name.trim())) return k;
    for (const [k, re] of TXC) if (re.test(name)) return k;
    for (const [k, re] of TXC) if (re.test(s)) return k;
    return 'generic';
  }
  const TXMAP = {fluidsB: ['tx_fluids', {blood: true}], anticoagL: ['tx_anticoag', {lysis: true}], hormoneR: ['tx_hormone', {}], glucose: ['tx_electrolyte', {ion: 'Glc', title: 'Glucose is given: the blood level rises and the brain gets its fuel back'}]};
  function txStep(t, i, ctx) {
    const k = txAnim(t.n, t.why), m = TXMAP[k], key = m ? m[0] : 'tx_' + k, p = Object.assign({drug: t.n, n: t.n}, m ? m[1] : {});
    if (k === 'electrolyte') { p.ion = ionOf(t.n + ' ' + (t.why || '')); p.down = /lower|shift|remove|binder|kayexalate|patiromer|zirconium|insulin|albuterol/i.test(t.n + ' ' + t.why) && !/replace|give potassium|add potassium|kcl/i.test(t.n); }
    if (k === 'assess') { p.items = [t.n, ...(ctx.dx || []).slice(0, 3)].map(x => short(x, 240)); p.v = ctx.mon; }
    if (k === 'fixation') p.kind = /arthroplast|replacement|hemiarthro/i.test(t.n) ? 'replace' : /fusion/i.test(t.n) ? 'fusion' : /nail|intramedullary|cephalomedullary|\bim\b/i.test(t.n) ? 'nail' : /pinning|k.?wire|\bpins?\b/i.test(t.n) ? 'wire' : /screw/i.test(t.n) && !/plate/i.test(t.n) ? 'screw' : 'plate';
    if (k === 'splint' && ctx.mt && !/fracture|dislocate/.test(ctx.mt)) p.soft = 1;
    if (k === 'scope' || k === 'surgery' || k === 'fixation') p.title = short(t.n, 60) + ': ' + (k === 'scope' ? 'treated through the scope' : k === 'fixation' ? 'the pieces are held in place with metal' : 'the problem is removed or repaired');
    return {t: short(t.n, 70), lv: 'Treatment', anim: key in A || (window.CaseWalk && key in window.CaseWalk.anims) ? key : 'tx_generic', p, d: esc(t.why || ''), tx: true, sy: {k: 'tx', i, tx: t.k}};
  }
  // which test to draw from the words
  function testKind(s) { return /\bct\b|ct scan|cta\b|ct angio/i.test(s) ? 'ct' : /\bmri\b|mra\b/i.test(s) ? 'mri' : /ultrasound|\bus\b|echo|doppler|duplex|fast\b|pocus/i.test(s) ? 'us' : /x.?ray|radiograph|film|kub/i.test(s) ? 'xray' : /\becg\b|\bekg\b/i.test(s) ? 'ecg' : /endoscop|\begd\b|colonoscop|ercp|cystoscop|scope/i.test(s) ? 'scope' : /emg|nerve conduction|\bncs\b/i.test(s) ? 'nerve' : 'lab'; }

  // ---------------------------------------------------------------- building the steps for one case
  // reference ranges (US units) to flag a value high or low from its number
  const REF = [[/glucose|^glu/i, 70, 140], [/^ph\b/i, 7.35, 7.45], [/hco3|bicarb|^co2|total co2/i, 22, 28], [/anion gap|^ag\b/i, 4, 12], [/^k\b|potassium/i, 3.5, 5], [/^na\b|sodium/i, 135, 145],
    [/^cl\b|chloride/i, 98, 107], [/creat|^cr\b/i, 0.6, 1.2], [/bun|urea/i, 7, 20], [/^hb\b|hgb|hemoglobin|haemoglobin/i, 12, 17.5], [/wbc|white/i, 4, 11], [/plt|platelet/i, 150, 400],
    [/lact/i, 0, 2], [/^ca\b|calcium/i, 8.5, 10.5], [/^mg\b|magnes/i, 1.7, 2.4], [/phos/i, 2.5, 4.5], [/inr/i, 0.8, 1.2], [/lipase/i, 0, 160], [/bili/i, 0.1, 1.2], [/^alt\b/i, 7, 56], [/^ast\b/i, 10, 40],
    [/album/i, 3.5, 5], [/tsh/i, 0.4, 4.5], [/hydroxybut|ketone|^ket/i, 0, 0.6], [/osm/i, 275, 295], [/^ck\b|creatine kinase/i, 0, 300], [/ammonia/i, 15, 45], [/pco2|paco2/i, 35, 45], [/po2|pao2/i, 80, 100],
    [/troponin/i, 0, 0.04], [/ferritin/i, 30, 300], [/mcv/i, 80, 100], [/fibrinogen/i, 200, 400], [/d-?dimer/i, 0, 0.5], [/crp/i, 0, 10], [/procalc/i, 0, 0.5], [/free t4|ft4|^t4/i, 0.8, 1.8], [/cortisol/i, 5, 25], [/pth/i, 15, 65], [/uric|urate/i, 3.5, 7.2]];
  function flag(v, n = '') { const s = String(v); if (/↑|\bhigh\b|raised|elevated/i.test(s)) return 'hi'; if (/↓|\blow\b/i.test(s)) return 'lo';
    const r = REF.find(([re]) => re.test(String(n).trim())), m = s.match(/-?\d+(\.\d+)?/); if (!r || !m) return ''; const x = +m[0]; return x > r[2] ? 'hi' : x < r[1] ? 'lo' : ''; }
  function build(cfg, id) {
    const raw = cfg.get(id); if (!raw) return null;
    let c; try { c = cfg.norm(raw); } catch (e) { console.warn('walkgen norm', e); return null; }
    if (!c) return null;
    // casescn.js names the scenes of every case; where a simulator has that table, a case without a line gets no scene (never a keyword guess)
    const tbl = (window.CASE_SCN || {})[cfg.sim]; if (tbl && !c.sc) c.sc = tbl[c.id || id] || tbl[raw.base] || {s: [], tx: 0};
    const text = [c.title, c.story, c.mech, (c.find || []).join(' '), (c.signs || []).join(' ')].join(' ');
    const mt = c.mechKind || c.sc?.k || mechOf([c.title, c.mech].join(' ')) , v = c.v || {};
    const hasV = v.hr != null || v.sbp != null;
    const mon = {hr: v.hr ?? 82, rr: v.rr ?? 16, spo2: v.spo2 ?? 97, bp: v.sbp ? v.sbp + '/' + (v.dbp ?? Math.round(v.sbp * .6)) : '122/76', temp: v.temp};
    const distress = (v.hr > 110 || v.sbp < 95 || v.rr > 24 || v.spo2 < 92) ? .6 : 0;
    const steps = [];
    // 1 the patient
    steps.push({t: 'The patient', lv: 'The patient', anim: 'patient', p: {...mon, signs: (c.signs?.length ? c.signs : c.find || []).slice(0, 4).map(s => short(s, 240)), distress, o2: v.spo2 && v.spo2 < 92 ? 'nc' : null, posture: mon.rr > 24 ? 'semi' : null}, d: esc(c.story || ''), ...(c.signs?.length && c.signs.join('').length > 330 ? {li: c.signs.map(esc)} : {}), sy: {k: 'wide'}});
    // 2-3 what goes wrong: the sim's own scenes first
    const ms = sentences(c.mech), sc = c.noScene ? [] : matchScenes(c.title, [c.mech, c.story].join(' '));
    // healing scenes belong after the treatment, not under "what goes wrong"
    const healS = c.sc ? null : sc.find(s => /heal|remodel|recover/i.test(s.title)), sc2 = c.mechKind ? [] : sc.filter(s => s !== healS);
    // a case can name its own scenes: sc = {s: [cell scene id or null, organ scene id], k: mechanism kind, tx: 0 = leave out the scene's treatment,
    // p: {title, lb: [labels], what, gland, target, h, gauge, dir} = the case's own words on the mechanism picture}
    const own = c.sc && c.sc.s, rng = c.sc?.r || [], cellS = own ? sceneById(own[0]) : sc2.find(s => s.lv === 'Cell') || sc2[0], orgS = own ? sceneById(own[1]) : sc2.find(s => s !== cellS && s.lv !== 'Cell') || (sc2[1] !== cellS ? sc2[1] : null);
    const mp = {m: mt, ion: ionOf(text), dir: /hypo|deficien|insufficien|failure|low |too little|addison|myxedema|destroyed|after (thyroid|adrenal)|removed/i.test(c.title + ' ' + c.mech) ? 'low' : 'high',
      fluid: /urin|ureter|bladder|kidney|renal|prostat/i.test(text) ? 'urine' : /bile|biliar|gallbladder|cholang|jaund/i.test(text) ? 'bile' : null, stone: /stone|calcul/i.test(text), ...(c.sc?.p || {})};
    const half = Math.max(1, Math.ceil(ms.length / 2));
    const cellD = esc(ms.slice(0, half).join(' ') || c.mech || c.title), orgD = esc(ms.slice(half).join(' ') || (c.find || []).slice(0, 2).join('. '));
    if (cellS) { const n = cellS.steps.length; steps.push({t: 'What goes wrong: ' + short(cellS.title, 60), lv: cellS.lv === 'Cell' ? 'Cell level' : cellS.lv + ' level', anim: 'scene', p: {id: cellS.id, from: rng[0]?.[0] ?? 0, to: rng[0]?.[1] ?? Math.max(0, Math.min(n - 1, Math.ceil(n * .6) - 1))}, d: cellD, sy: {k: 'cause'}}); }
    else steps.push({t: 'What goes wrong', lv: 'Cell level', anim: 'mech', p: {...mp}, d: cellD, sy: {k: 'cause'}});
    if (orgS) steps.push({t: 'How it spreads: ' + short(orgS.title, 60), lv: orgS.lv + ' level', anim: 'scene', p: {id: orgS.id, from: rng[1]?.[0] ?? 0, to: rng[1]?.[1]}, d: orgD, sy: {k: 'organ'}});
    else if (cellS && cellS.steps.length > 2 && !rng[0]) steps.push({t: 'How it spreads', lv: 'Tissue level', anim: 'scene', p: {id: cellS.id, from: Math.ceil(cellS.steps.length * .6) - 1}, d: orgD, sy: {k: 'organ'}});
    else steps.push({t: 'Where it shows up', lv: 'Organ level', anim: 'body', p: {where: c.where || whereOf(c.title + ' ' + c.mech), side: c.side, lines: (c.find?.length ? c.find : c.signs || []).slice(0, 4), title: short(c.title, 80) + ': where it is and what it causes'}, d: orgD, sy: {k: 'organ'}});
    // 4 the body's reaction, when the numbers show it
    if (hasV && (distress || v.temp >= 38 || v.hr > 100)) {
      const L = []; if (v.hr > 100) L.push('Heart rate ' + v.hr + ': the heart speeds up to keep output'); if (v.sbp && v.sbp < 100) L.push('BP ' + mon.bp + ': too little pressure, so the vessels squeeze'); if (v.rr > 22) L.push('Breathing ' + v.rr + '/min: blowing off acid or chasing oxygen'); if (v.temp >= 38) L.push('Temperature ' + v.temp + ' °C: the body is fighting infection or inflammation');
      steps.push({t: 'How the body reacts', lv: 'Whole body', anim: 'reflex', p: {hr: v.hr, vaso: v.sbp < 100, breath: v.rr > 22, lines: L.slice(0, 3), title: 'The body fights back: nerves and hormones push the heart, vessels and breathing'}, d: esc(L.join('. ') + (L.length ? '.' : '')), sy: {k: 'find', i: 0}});
    }
    // 5 what you find
    const labs = (c.labs || []).map(([n, val, f]) => [n, String(val).replace(/\s*\(.*$/, ''), f || flag(val, n)]);
    steps.push({t: 'What you find', lv: 'Exam and labs', anim: 'findings', p: {signs: (c.find?.length ? c.find : c.signs || []).slice(0, 5), labs: labs.slice(0, 7)}, li: (c.find?.length ? c.find : c.signs || []).slice(0, 6).map(esc), sy: {k: 'find', i: 1}});
    // 6 tests
    // a diagnosis made from the story and the exam alone: no blood tubes or scan in the picture
    const bed = c.bedside && c.dx?.length && (c.find || c.signs || []).length;
    if (bed) steps.push({t: 'How the diagnosis is made', lv: 'Tests', anim: 'findings', p: {title: 'Made from the story and the exam', signs: (c.find?.length ? c.find : c.signs).slice(0, 4).map(x => short(x, 240)), labs: []}, li: c.dx.map(x => String(x).replace(/^clinical( diagnosis)?\b[.;]?\s*/i, '')).filter(Boolean).map(x => esc(x[0].toUpperCase() + x.slice(1))), d: 'The story and the exam are enough. A test is added only when something does not fit.', sy: {k: 'test'}});
    else if (c.dx?.length) { const k = testKind(c.dx.join(' ')); steps.push({t: 'Tests that confirm it', lv: 'Tests', anim: 'tests', p: {kind: k, ...(window.WalkScan ? window.WalkScan.of(cfg.sim, k, c.title, c.dx.join(' ')) : {}), lines: labs.slice(0, 4).map(([n, val]) => n + ' ' + val), title: short(c.dx[0], 180)}, li: c.dx.slice(0, 5).map(esc), sy: {k: 'test'}}); }
    // 7.. treatments
    const ctx = {dx: c.dx, mon, mt};
    const seenTx = new Set(); (c.tx || []).filter(t => t.n && !seenTx.has(t.n) && seenTx.add(t.n)).slice(0, 7).forEach((t, i) => steps.push(txStep(t, i, ctx)));
    // the whole treatment as an ordered list, when the case has one
    if (c.plan?.length) { const at = steps.findIndex(s => s.tx); steps.splice(at < 0 ? steps.length : at, 0, {t: 'The treatment, in order', lv: 'Treatment', anim: 'findings', p: {title: 'The treatment, in order', signs: c.plan.map((x, i) => (i + 1) + '. ' + x), labs: []}, li: c.plan.map(esc), sy: {k: 'wide'}}); }
    // the scene's treatment switch, when the cell scene has one: show the treatment working at cell level
    if (cellS?.tx && c.sc?.tx !== 0 && (c.tx || []).length) { let at = steps.findIndex(s => s.tx && s.anim !== 'tx_assess'); if (at < 0) at = steps.findIndex(s => s.tx); steps.splice(at + 1, 0, {t: 'Inside the cells: ' + short(cellS.tx.on, 50), lv: 'Cell level', anim: 'scene', p: {id: cellS.id, from: Math.max(0, cellS.tx.at ?? cellS.steps.length - 1), tx: 1}, d: cellS.tx.d, tx: true, sy: {k: 'tx', i: 0, tx: c.tx[0]?.k}}); }
    if (healS) steps.push({t: 'Healing: ' + short(healS.title, 60), lv: healS.lv + ' level', anim: 'scene', p: {id: healS.id, from: 0, per: 3.6}, d: esc(healS.steps.map(x => x.t).join(' → ')), sy: {k: 'after'}});
    // last: afterward
    const after = c.after || {};
    if (hasV) {
      const S = []; const a = (n, k, col, lo, hi, unit = '') => { if (v[k] == null) return; const b = after[k] ?? (k === 'hr' ? 84 : k === 'sbp' ? 118 : k === 'rr' ? 16 : k === 'spo2' ? 97 : v[k]); if (Math.abs(b - v[k]) < 1) return; S.push({n, a: v[k], b, col, lo, hi, unit}); };
      a('HR', 'hr', '#5fe08a', 30, 180); a('SBP', 'sbp', '#ff9ab0', 40, 200); a('RR', 'rr', '#ffe066', 0, 50); a('SpO₂', 'spo2', '#5fd0ff', 60, 100, '%');
      steps.push({t: 'What to watch afterward', lv: 'Afterward', anim: S.length ? 'trend' : 'heal', p: {series: S, marks: (c.tx || []).slice(0, 3).map((t, i) => ({at: (i + 1) / 4, n: short(t.n, 150)})), xlab: 'Hours after treatment starts'}, d: esc(c.watch || ''), tip: c.pearl ? '🩺 ' + esc(c.pearl) : '', sy: {k: 'after'}});
    } else steps.push({t: 'Afterward', lv: 'Afterward', anim: 'heal', p: {what: c.heal ? 'Healing' : 'Function', stages: c.stages}, d: esc(c.watch || (c.comp?.length ? 'Watch for: ' + c.comp.slice(0, 3).join('; ') + '.' : '')), tip: c.pearl ? '🩺 ' + esc(c.pearl) : '', sy: {k: 'after'}});
    if (cfg.tune) try { cfg.tune(steps, c, raw); } catch (e) { console.warn('walkgen tune', e); }   // a simulator can swap in its own pictures
    // every step says which part of the 3D model it moves to
    for (const s of steps) s.three = s.three || ({wide: 'The whole patient', cause: 'Close-up on the problem', organ: 'The organ around it', find: 'Where the findings are', test: 'What the test looks at', tx: 'The treatment on the model', heal: 'The problem as it heals', after: 'Back to the whole view'})[s.sy.k];
    return {title: c.title, steps, _c: c, _raw: raw};
  }

  function setup(cfg) {
    window.WalkGen.cfg = cfg;
    const go = () => {
      if (!window.CaseWalk) return false;
      window.CaseWalk.register({sim: cfg.sim, host: cfg.host, current: cfg.current, anims: A,
        build: id => build(cfg, id),
        sync: (steps, i, cur) => { const s = steps[i]; if (!s || !cfg.sync) return; try { cfg.sync(s.sy || {}, cur._raw, i, s); } catch (e) { console.warn('walkgen sync', e); } },
        reset: cur => { try { cfg.reset && cfg.reset(cur._raw); } catch (e) {} },
        unfollow: () => { try { cfg.unfollow && cfg.unfollow(); } catch (e) {} },
        closed: () => { try { cfg.close && cfg.close(); } catch (e) {} }});
      return true;
    };
    if (!go()) { const t = setInterval(() => { if (go()) clearInterval(t); }, 300); }
  }
  window.WalkGen = {setup, build, anims: A, mechOf, txAnim, matchScenes, short, sentences};
  // the shared animations are also there for the walkthroughs that are written by hand
  const put = () => { if (window.CaseWalk) { for (const k in A) if (!(k in window.CaseWalk.anims)) window.CaseWalk.anims[k] = A[k]; return true; } return false; };
  if (!put()) { const t = setInterval(() => { if (put()) clearInterval(t); }, 300); }
})();
