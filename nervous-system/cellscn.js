// Nerve close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'axon-gbs', sim: 'nervous-system', lv: 'Cell', title: 'Nerve signal along a myelinated axon, and Guillain-Barré', zout: 'cord-organ', zin: 'nmj-mg',
  kw: /axon|myelin|guillain|gbs|demyelin|neuropath|conduction|action potential|ivig|plasmapheresis|multiple sclerosis|\bms\b|saltatory|node/i,
  steps: [
    {t: 'Myelinated axon', d: 'A motor axon is wrapped in <b>myelin</b> (Schwann cells in peripheral nerves, oligodendrocytes in brain and cord). Gaps between wraps are <b>nodes of Ranvier</b>, packed with voltage-gated Na⁺ channels.'},
    {t: 'Saltatory conduction', d: 'Sodium enters at one node, current flows quickly under the insulating myelin and triggers the next node. The signal "jumps" node to node at up to <b>120 m/s</b>.'},
    {t: 'Guillain-Barré: antibodies attack', d: 'After an infection (often Campylobacter or a virus) the immune system makes antibodies that cross-react with nerve myelin or axon (molecular mimicry). Macrophages strip the myelin.'},
    {t: 'Conduction slows and blocks', d: 'Without myelin, current leaks out and the next node is not reached: <b>conduction block</b>. Weakness rises from the legs over days, reflexes are lost, and the diaphragm can fail. Watch vital capacity (< 20 mL/kg is a warning) and negative inspiratory force.'}],
  tx: {on: 'IVIG or plasma exchange', d: 'IVIG floods the blood with normal antibodies that block the harmful ones and their receptors; plasma exchange filters the harmful antibodies out. Both shorten the illness. Schwann cells then remyelinate over weeks to months. Steroids do not help in GBS.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#121620', '#04060a');
    const atk = G.on(2) * (1 - G.tx * .7), blk = G.on(3) * (1 - G.tx * .8), y = 280;
    // axon core
    ctx.fillStyle = '#e0c8f0'; ctx.fillRect(0, y - 22, 1000, 44); ctx.fillStyle = 'rgba(160,120,200,.4)'; ctx.fillRect(0, y - 4, 1000, 8);
    // myelin segments
    const nodes = [];
    for (let i = 0; i < 6; i++) { const x0 = 20 + i * 170, x1 = x0 + 140; nodes.push(x1 + 15);
      const lost = (i === 3 || i === 4) ? blk : (i === 2 ? atk * .4 : 0);
      for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = 1 - lost * .9; const g = ctx.createLinearGradient(0, y + s * 22, 0, y + s * 70); g.addColorStop(0, '#f8f0e0'); g.addColorStop(1, '#d8c8a8'); ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(x0, s > 0 ? y + 22 : y - 70, 140, 48, 22); ctx.fill(); ctx.strokeStyle = 'rgba(160,140,110,.5)'; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x0 + 10, y + s * (22 + k * 9)); ctx.lineTo(x1 - 10, y + s * (22 + k * 9)); ctx.stroke(); } ctx.restore(); }
      if (lost > .3) for (let k = 0; k < 4; k++) G.dot(x0 + 20 + k * 35, y + (k % 2 ? 60 : -60), 6, '#f0e0c0', 0, lost);
    }
    G.label(90, y - 60, 'Myelin', 90, 150, {fs: 13}); G.label(nodes[0], y, 'Node of Ranvier', nodes[0], 420, {fs: 13});
    // signal
    const sig = G.on(1);
    if (sig > .05) { const v = (G.t * .45) % 1; let px = v * 1000; const blockAt = nodes[3];
      if (blk > .5 && px > blockAt - 140) px = blockAt - 140 + (px - blockAt + 140) * .15;
      const fade = blk > .5 && px > blockAt - 140 ? 1 - (v * 1000 - (blockAt - 140)) / 400 : 1;
      G.glow(px, y, 60, '#60e0ff', .7 * sig * G.clamp(fade)); for (const nx of nodes) if (Math.abs(nx - px) < 30) G.flow(5, nx, u => [nx + (hash(u * 10) - .5) * 10, y - 80 + u * 80], 1, (x, yy) => G.ion(x, yy, 'Na', '#4aa8e8', 8, sig * G.clamp(fade)));
      G.text(500, 560, blk > .5 ? 'Signal fades where myelin is lost: conduction block' : 'Signal jumping node to node', {fs: 15, col: blk > .5 ? '#ffb03a' : '#9fe8ff'}); }
    if (atk > .05) { for (let i = 0; i < 3; i++) G.cell(540 + i * 130 + Math.sin(G.t + i) * 8, y - 120 - (i % 2) * 20, 30, 24, {fill: '#c8b0e0', edge: '#8060a0', nr: .35, alpha: atk, seed: i});
      G.swarm(14, 3, 480, y - 180, 420, 60, (x, yy) => { ctx.save(); ctx.globalAlpha = atk; ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yy + 8); ctx.lineTo(x, yy); ctx.lineTo(x - 6, yy - 7); ctx.moveTo(x, yy); ctx.lineTo(x + 6, yy - 7); ctx.stroke(); ctx.restore(); });
      G.label(650, y - 130, 'Macrophages + antibodies stripping myelin', 680, 50, {fs: 13, col: '#ffe090', a: atk}); }
    if (G.tx > .05) G.swarm(14, 11, 460, y - 190, 440, 60, (x, yy) => G.dot(x, yy, 5, '#7af0a0', 6, G.tx));
    const vc = Math.min(60, Math.round(60 - blk * 45 + G.tx * 10 * G.on(3))); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 470, 240, 60);
    G.text(35, 500, 'Vital capacity ~' + vc + ' mL/kg', {al: 'left', fs: 16, col: vc < 20 ? '#ff6060' : vc < 30 ? '#ffb03a' : '#5fe08a'});
  }});
S.push({id: 'nmj-mg', sim: 'nervous-system', lv: 'Cell', title: 'Nerve-to-muscle junction and myasthenia gravis', zout: 'axon-gbs',
  kw: /neuromuscular|nmj|myasthen|acetylcholine|pyridostigmine|neostigmine|rocuronium|succinylcholine|sugammadex|paraly|botul/i,
  steps: [
    {t: 'The junction', d: 'The motor nerve ending sits in a folded groove on the muscle fibre. Vesicles in the terminal hold <b>acetylcholine (ACh)</b>; the muscle side is packed with nicotinic ACh receptors.'},
    {t: 'ACh is released', d: 'The nerve impulse opens Ca²⁺ channels, calcium entry makes vesicles fuse, and ACh crosses the 50 nm cleft.'},
    {t: 'Receptors open and the muscle fires', d: 'ACh opens the receptor channels; Na⁺ flows in, the end-plate depolarises and an action potential spreads along the fibre, which contracts. <b>Acetylcholinesterase</b> in the cleft breaks ACh down within milliseconds.'},
    {t: 'Myasthenia gravis', d: 'Antibodies against the ACh receptor block it and mark it for destruction. Fewer receptors means the end-plate signal barely reaches threshold, and with repeated use it fails: <b>fatigable weakness</b> (ptosis, double vision, swallowing, then breathing: myasthenic crisis).'}],
  tx: {on: 'Pyridostigmine (cholinesterase inhibitor)', d: 'Pyridostigmine blocks acetylcholinesterase, so each ACh molecule lasts longer and has more chances to find a free receptor. Strength improves within an hour. In crisis: IVIG or plasma exchange to remove antibodies, then steroids or other immunosuppression; protect the airway.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#14121c', '#050408');
    const rel = G.on(1), fire = G.on(2), mg = G.on(3), tx = G.tx;
    // terminal
    ctx.fillStyle = '#c8b8e8'; ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(620, 0); ctx.bezierCurveTo(780, 100, 760, 230, 700, 250); ctx.lineTo(300, 250); ctx.bezierCurveTo(240, 230, 220, 100, 380, 0); ctx.fill();
    G.label(500, 60, 'Motor nerve terminal', 500, 25, {fs: 13});
    for (let i = 0; i < 12; i++) { const x = 330 + (i % 6) * 70, y = 130 + Math.floor(i / 6) * 60 + (rel * ((G.t * 1.2 + i * .3) % 1) * 50) * (i % 2); G.cell(x, y, 20, 20, {fill: '#f0e0ff', edge: '#a080d0', nuc: false, seed: i}); G.swarm(4, i, x - 10, y - 10, 20, 20, (px, py) => G.dot(px, py, 3, '#40e0a0'), 2); }
    G.label(400, 130, 'Vesicles of ACh', 160, 110, {fs: 13});
    // cleft & muscle
    ctx.fillStyle = '#c05060'; ctx.beginPath(); ctx.moveTo(0, 340); for (let x = 0; x <= 1000; x += 10) ctx.lineTo(x, 320 + (x > 280 && x < 720 ? Math.max(0, Math.sin((x - 280) / 440 * Math.PI * 8)) * 50 : 0)); ctx.lineTo(1000, 600); ctx.lineTo(0, 600); ctx.fill();
    // stripes
    ctx.strokeStyle = 'rgba(255,200,210,.25)'; ctx.lineWidth = 6; for (let x = 10; x < 1000; x += 26) { ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x, 600); ctx.stroke(); }
    G.label(150, 480, 'Muscle fibre', 150, 540, {fs: 13});
    // receptors
    for (let i = 0; i < 12; i++) { const x = 300 + i * 36, blocked = i % 3 !== 0 && mg > .3, gone = i % 3 === 1 && mg > .3;
      if (gone) continue; G.channel(x, 322, {col: blocked ? '#806070' : '#f0a040', open: fire * (blocked ? 0 : 1) * (.5 + .5 * Math.sin(G.t * 5 + i)), h: 30, w: 22});
      if (blocked) { ctx.save(); ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 290); ctx.lineTo(x - 6, 282); ctx.moveTo(x, 290); ctx.lineTo(x + 6, 282); ctx.stroke(); ctx.restore(); } }
    G.label(570, 322, mg > .3 ? 'Receptors blocked or destroyed by antibodies' : 'ACh receptors', 820, 290, {fs: 13, col: mg > .3 ? '#ffe090' : undefined});
    // ACh crossing
    const n = Math.round(18 + tx * 16);
    if (rel > .05) G.flow(n, 3, (u, i) => [310 + (i % 12) * 36 + Math.sin(u * 8 + i) * 8, 255 + u * 60], .7 * (1 - tx * .4), (x, y) => G.dot(x, y, 4, '#40e0a0', 6, rel));
    G.swarm(6, 5, 300, 268, 420, 30, (x, y) => G.dot(x, y, 6, '#ff70a0', 0, (1 - tx * .8)));
    if (fire > .05) G.label(360, 285, 'Acetylcholinesterase', 120, 300, {fs: 13, a: fire * (1 - tx * .7)});
    // contraction wave
    const strength = fire * (1 - mg * .6 + tx * mg * .45);
    if (fire > .05) G.glow(500, 470, 300 * strength + 40, '#ffe060', .35 * strength);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 470, 225, 110);
    G.text(775, 495, 'Repeated twitches', {al: 'left', fs: 12, col: '#9fb3c2'});
    for (let k = 0; k < 8; k++) { const h = fire * 60 * (mg > .3 ? Math.max(.15, 1 - k * .1) * (1 - mg * .4 + tx * .35) : 1); ctx.fillStyle = '#5fe08a'; ctx.fillRect(780 + k * 25, 570 - h, 14, h); }
  }});
S.push({id: 'cord-organ', sim: 'nervous-system', lv: 'Organ', title: 'Cutaway: spinal cord injury, the first hours', zin: 'axon-gbs',
  kw: /spinal cord|sci|cord injury|quadripleg|tetrapleg|parapleg|neurogenic shock|central cord|anterior cord|brown.?s[eé]quard|vertebra|c-?spine|cauda/i,
  steps: [
    {t: 'Cross-section of the cervical cord', d: 'Butterfly-shaped <b>grey matter</b> (cell bodies: motor neurons in the anterior horns) is surrounded by <b>white matter</b> tracts: corticospinal (movement), dorsal columns (fine touch, position), spinothalamic (pain, temperature).'},
    {t: 'Primary injury', d: 'A burst fracture or dislocation crushes the cord. Axons tear and small vessels in the grey matter rupture: haemorrhage starts in the centre, where the grey matter is.'},
    {t: 'Secondary injury: swelling and ischaemia', d: 'Over hours, oedema, loss of autoregulation, low blood pressure, glutamate and inflammation spread the damage outward and up and down the cord. This is the part that can still be limited.'},
    {t: 'Neurogenic shock', d: 'Injury above about T6 cuts sympathetic outflow: vessels relax (hypotension) and unopposed vagal tone slows the heart (bradycardia). Skin stays warm and dry, unlike haemorrhagic shock.'}],
  tx: {on: 'Protect the cord (MAP 85–90, immobilise, decompress)', d: 'Keep the spine still, give fluid then norepinephrine to hold MAP around 85–90 mmHg for the first days, treat bradycardia (atropine, pacing), avoid hypoxia, and decompress surgically when indicated. Better perfusion limits the spread of secondary injury.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#121418', '#040506');
    const inj = G.on(1), sec = G.on(2) * (1 - G.tx * .6), ns = G.on(3) * (1 - G.tx * .7);
    const cx = 400, cy = 300;
    // vertebral canal
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(cx, cy, 250, 210, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#1a2a38'; ctx.beginPath(); ctx.ellipse(cx, cy, 215, 175, 0, 0, G.TAU); ctx.fill();
    // bone fragment
    if (inj > .05) { ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(cx - 60, cy + 175); ctx.lineTo(cx + 50, cy + 175); ctx.lineTo(cx + 10, cy + 175 - inj * 85); ctx.closePath(); ctx.fill(); G.label(cx, cy + 150, 'Bone fragment', cx - 300, cy + 250, {fs: 13}); }
    // white matter
    const sw = 1 + sec * .12; ctx.fillStyle = '#f4ecdc'; ctx.beginPath(); ctx.ellipse(cx, cy, 170 * sw, 130 * sw, 0, 0, G.TAU); ctx.fill();
    // tracts
    const tract = (x, y, rx, ry, col, lab, lx, ly) => { ctx.fillStyle = G.rgba(col, .35); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, G.TAU); ctx.fill(); G.label(x, y, lab, lx, ly, {fs: 12}); };
    tract(cx - 120, cy - 20, 34, 55, '#6080ff', 'Corticospinal', 120, 160); tract(cx + 120, cy - 20, 34, 55, '#6080ff', 'Corticospinal', 700, 140);
    tract(cx - 30, cy - 95, 24, 30, '#60d0a0', 'Dorsal columns', cx - 30, 40); tract(cx + 30, cy - 95, 24, 30, '#60d0a0', '', cx, cy);
    tract(cx - 120, cy + 70, 34, 34, '#ff9050', 'Spinothalamic', 120, 470); tract(cx + 120, cy + 70, 34, 34, '#ff9050', '', cx, cy);
    // grey butterfly
    ctx.fillStyle = '#c8a0a8'; ctx.beginPath(); ctx.moveTo(cx, cy - 20);
    ctx.bezierCurveTo(cx - 40, cy - 120, cx - 100, cy - 100, cx - 60, cy - 30); ctx.bezierCurveTo(cx - 120, cy + 60, cx - 90, cy + 110, cx - 30, cy + 40); ctx.lineTo(cx, cy + 30); ctx.lineTo(cx + 30, cy + 40);
    ctx.bezierCurveTo(cx + 90, cy + 110, cx + 120, cy + 60, cx + 60, cy - 30); ctx.bezierCurveTo(cx + 100, cy - 100, cx + 40, cy - 120, cx, cy - 20); ctx.fill();
    G.label(cx - 75, cy + 60, 'Anterior horn (motor neurons)', 120, 540, {fs: 12});
    // haemorrhage + oedema
    const hr = inj * 35 + sec * 70; if (hr > 2) { G.glow(cx, cy + 20, hr * 1.8, '#ff2030', .7); ctx.fillStyle = G.rgba('#8a0a18', .8); G.blobPath(cx, cy + 20, hr, hr * .8, 3, .15); ctx.fill(); }
    if (sec > .05) { ctx.strokeStyle = G.rgba('#9ad0ff', sec * .7); ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx, cy, 170 * sw, 130 * sw, 0, 0, G.TAU); ctx.stroke(); G.label(cx + 160, cy + 60, 'Swelling spreads the injury', 760, 420, {fs: 13, col: '#9ad0ff', a: sec}); }
    if (G.tx > .05) G.flow(10, 7, (u, i) => [cx + Math.cos(i) * (230 - u * 120), cy + Math.sin(i) * (200 - u * 100)], .4, (x, y) => G.rbc(x, y, 9, 0, '#d02a30', G.tx));
    const map = Math.round(85 - ns * 30 + G.tx * 8), hr2 = Math.round(80 - ns * 32);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 470, 225, 110);
    G.text(775, 500, 'MAP ' + map + ' mmHg', {al: 'left', fs: 19, col: map < 65 ? '#ff6060' : map < 85 ? '#ffb03a' : '#5fe08a'}); G.text(775, 532, 'HR ' + hr2, {al: 'left', fs: 19, col: hr2 < 55 ? '#ff6060' : '#5fe08a'});
    G.text(775, 562, ns > .3 ? 'Skin warm and dry' : 'Skin normal', {al: 'left', fs: 14, col: '#cfdbe4'});
  }});
})();
