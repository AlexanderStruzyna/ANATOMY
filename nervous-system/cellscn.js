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
    const segs = [], nodes = []; for (let i = 0; i < 5; i++) { const x0 = -60 + i * 224, x1 = x0 + 196, lost = i === 3 ? blk : i === 2 ? Math.max(atk * .35, blk * .8) : 0; nodes.push(x1 + 14); segs.push([x0, x1, {loss: lost}]); }
    ctx.fillStyle = '#2a1a2c'; ctx.fillRect(0, y - 106, 1000, 212); for (let i = 0; i < 60; i++) { ctx.strokeStyle = i % 2 ? 'rgba(200,170,180,.16)' : 'rgba(150,120,150,.2)'; ctx.lineWidth = 1 + hash(i) * 2; ctx.beginPath(); const q = y + (i % 2 ? 1 : -1) * (84 + hash(i * 3) * 34); ctx.moveTo(0, q); ctx.bezierCurveTo(300, q + 8, 700, q - 8, 1000, q + 3); ctx.stroke(); }
    G.fiber(y, {r: 25, m: 46, segs});
    for (const i of [2, 3]) { const l = segs[i][2].loss; if (l > .25) for (let k = 0; k < 9; k++) { const X = segs[i][0] + 12 + hash(k + i) * 170, Y = y + (k % 2 ? 1 : -1) * (36 + hash(k * 3) * 46); ctx.save(); ctx.globalAlpha *= l; ctx.fillStyle = '#ecd9b0'; ctx.strokeStyle = '#a08458'; G.blobPath(X, Y, 9 + hash(k) * 6, 6, k, .25, 10); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    G.label(100, y + 48, 'Myelin, many layers', 130, 440, {fs: 13}); G.label(nodes[0], y, 'Node of Ranvier', 330, 430, {fs: 13}); G.label(52, y - 73, 'Schwann cell', 110, 130, {fs: 13});
    // signal
    const sig = G.on(1);
    if (sig > .05) { const v = (G.t * .45) % 1; let px = v * 1000; const blockAt = nodes[2];
      if (blk > .5 && px > blockAt - 140) px = blockAt - 140 + (px - blockAt + 140) * .15;
      const fade = blk > .5 && px > blockAt - 140 ? 1 - (v * 1000 - (blockAt - 140)) / 400 : 1;
      G.glow(px, y, 60, '#60e0ff', .7 * sig * G.clamp(fade)); for (const nx of nodes) if (Math.abs(nx - px) < 30) G.flow(5, nx, u => [nx + (hash(u * 10) - .5) * 10, y - 80 + u * 80], 1, (x, yy) => G.ion(x, yy, 'Na', '#4aa8e8', 8, sig * G.clamp(fade)));
      G.text(500, 560, blk > .5 ? 'Signal fades where myelin is lost: conduction block' : 'Signal jumping node to node', {fs: 15, col: blk > .5 ? '#ffb03a' : '#9fe8ff'}); }
    if (atk > .05) { for (let i = 0; i < 3; i++) G.cell(450 + i * 122 + Math.sin(G.t + i) * 8, y - 96 - (i % 2) * 14, 44, 32, {fill: '#c8a8d8', edge: '#7a5a9a', nr: .36, alpha: atk, seed: i + 2, org: 5, wob: .12});
      G.swarm(16, 3, 400, y - 80, 400, 50, (x, yy) => { ctx.save(); ctx.globalAlpha = atk; ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yy + 8); ctx.lineTo(x, yy); ctx.lineTo(x - 6, yy - 7); ctx.moveTo(x, yy); ctx.lineTo(x + 6, yy - 7); ctx.stroke(); ctx.restore(); });
      G.label(572, y - 116, 'Macrophages + antibodies stripping myelin', 640, 60, {fs: 13, col: '#ffe090', a: atk}); }
    if (G.tx > .05) G.swarm(14, 11, 460, y - 190, 440, 60, (x, yy) => G.dot(x, yy, 5, '#7af0a0', 6, G.tx));
    const vc = Math.min(60, Math.round(60 - blk * 45 + G.tx * 10 * G.on(3)));
    G.readout(20, 470, 240, [['Vital capacity ~' + vc + ' mL/kg', vc < 20 ? '#ff6060' : vc < 30 ? '#ffb03a' : '#5fe08a']], 16);
  }});
S.push({id: 'nmj-mg', sim: 'nervous-system', lv: 'Cell', title: 'Nerve-to-muscle junction and myasthenia gravis', zout: 'axon-gbs',
  kw: /neuromuscular|nmj|myasthen|acetylcholine|pyridostigmine|neostigmine|rocuronium|succinylcholine|sugammadex|paraly|botul/i,
  steps: [
    {t: 'The junction', d: 'The motor nerve ending sits in a folded groove on the muscle fiber. Vesicles in the terminal hold <b>acetylcholine (ACh)</b>; the muscle side is packed with nicotinic ACh receptors.'},
    {t: 'ACh is released', d: 'The nerve impulse opens Ca²⁺ channels, calcium entry makes vesicles fuse, and ACh crosses the 50 nm cleft.'},
    {t: 'Receptors open and the muscle fires', d: 'ACh opens the receptor channels; Na⁺ flows in, the end-plate depolarizes and an action potential spreads along the fiber, which contracts. <b>Acetylcholinesterase</b> in the cleft breaks ACh down within milliseconds.'},
    {t: 'Myasthenia gravis', d: 'Antibodies against the ACh receptor block it and mark it for destruction. Fewer receptors means the end-plate signal barely reaches threshold, and with repeated use it fails: <b>fatigable weakness</b> (ptosis, double vision, swallowing, then breathing: myasthenic crisis).'}],
  tx: {on: 'Pyridostigmine (cholinesterase inhibitor)', d: 'Pyridostigmine blocks acetylcholinesterase, so each ACh molecule lasts longer and has more chances to find a free receptor. Strength improves within an hour. In crisis: IVIG or plasma exchange to remove antibodies, then steroids or other immunosuppression; protect the airway.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#14121c', '#050408');
    const rel = G.on(1), fire = G.on(2), mg = G.on(3), tx = G.tx;
    ctx.save(); ctx.translate(500, 0); ctx.rotate(Math.PI / 2); ctx.translate(0, 0); G.fiber(0, {r: 50, m: 40, x0: -30, x1: 60, segs: [[-60, 34, {nuc: 0}]]}); ctx.restore();
    const T0 = () => { ctx.beginPath(); ctx.moveTo(450, 26); ctx.lineTo(550, 26); ctx.bezierCurveTo(560, 70, 790, 60, 790, 170); ctx.bezierCurveTo(790, 232, 740, 246, 700, 246); ctx.lineTo(300, 246); ctx.bezierCurveTo(260, 246, 210, 232, 210, 170); ctx.bezierCurveTo(210, 60, 440, 70, 450, 26); ctx.closePath(); };
    ctx.save(); ctx.translate(0, -9); T0(); ctx.strokeStyle = '#7a4a5e'; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = '#d89aa8'; ctx.lineWidth = 28; ctx.stroke(); ctx.restore(); for (const [x, y] of [[262, 82], [740, 84]]) { ctx.fillStyle = '#6a4a9c'; ctx.beginPath(); ctx.ellipse(x, y, 20, 8, x < 500 ? -.6 : .6, 0, G.TAU); ctx.fill(); }
    { const g = ctx.createRadialGradient(500, 288, 60, 500, 288, 330); g.addColorStop(0, 'rgba(60,28,44,.9)'); g.addColorStop(1, 'rgba(60,28,44,0)'); ctx.fillStyle = g; ctx.fillRect(170, 244, 660, 92); } T0(); { const g = ctx.createRadialGradient(440, 110, 10, 500, 150, 320); g.addColorStop(0, '#f0dcf4'); g.addColorStop(.7, '#c8a8d8'); g.addColorStop(1, '#8a6aa4'); ctx.fillStyle = g; } ctx.fill(); ctx.strokeStyle = '#5a3a70'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); T0(); ctx.clip(); for (let i = 0; i < 7; i++) { ctx.strokeStyle = 'rgba(90,60,140,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(470 + i * 10, 20); ctx.quadraticCurveTo(480 + i * 7, 90, 400 + i * 34, 118); ctx.stroke(); } for (let i = 0; i < 9; i++) { const x = 262 + i * 60, y = 92 + hash(i * 3) * 26; if (Math.abs(x - 500) < 30) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i) - .5); ctx.fillStyle = '#c86a48'; ctx.strokeStyle = '#6a2818'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, 0, 25, 11, 0, 0, G.TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffd8b8'; ctx.beginPath(); for (let k = -3; k < 4; k++) { ctx.moveTo(k * 6, -8); ctx.lineTo(k * 6 + 2, k % 2 ? 5 : 0); } ctx.stroke(); ctx.restore(); } ctx.restore();
    G.label(500, 60, 'Motor nerve ending', 700, 24, {fs: 13});
    for (let i = 0; i < 18; i++) { const x = 262 + (i % 9) * 60, k = i % 9, q = i < 9 ? 0 : 1, y = 160 + q * 48 + (q && k % 2 ? rel * ((G.t * 1.1 + i * .3) % 1) * 22 : 0) + hash(i) * 8, g = ctx.createRadialGradient(x - 5, y - 6, 1, x, y, 17); g.addColorStop(0, '#fff6ff'); g.addColorStop(1, '#c0a0dc'); ctx.fillStyle = g; ctx.strokeStyle = '#6a4a94'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, 16, 0, G.TAU); ctx.fill(); ctx.stroke(); for (let m = 0; m < 7; m++) { ctx.fillStyle = '#20a874'; ctx.beginPath(); ctx.arc(x + Math.cos(m * .9) * (m ? 8 : 0), y + Math.sin(m * .9) * (m ? 8 : 0), 3, 0, G.TAU); ctx.fill(); } }
    G.label(262, 164, 'Vesicles of ACh', 95, 110, {fs: 13});
    const tw = fire * (1 - mg * .6 + tx * mg * .45) * Math.max(0, Math.sin(G.t * 2.4)), top = x => 330 + (x > 236 && x < 764 ? 74 * Math.pow(.5 - .5 * Math.cos((x - 236) / 528 * Math.PI * 24), 3) : 0);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-10, 610); for (let x = -10; x <= 1010; x += 4) ctx.lineTo(x, top(x)); ctx.lineTo(1010, 610); ctx.closePath(); ctx.save(); ctx.clip(); ctx.fillStyle = '#b25058'; ctx.fillRect(0, 320, 1000, 280); G.stripes(0, 428, 1000, 82, tw, 1); G.stripes(0, 516, 1000, 90, tw, 5); for (let i = 0; i < 16; i++) { const x = 30 + i * 62; ctx.fillStyle = '#d07850'; ctx.strokeStyle = '#6a2818'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, 419, 20, 7, 0, 0, G.TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#f4b8b0'; ctx.lineWidth = 4; ctx.beginPath(); for (let x = -10; x <= 1010; x += 4) ctx.lineTo(x, top(x)); ctx.stroke(); ctx.strokeStyle = '#6a1e2a'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    G.label(150, 480, 'Muscle fiber', 150, 540, {fs: 13});
    // receptors
    for (let i = 0; i < 12; i++) { const x = 258 + i * 44, blocked = i % 3 !== 0 && mg > .3, gone = i % 3 === 1 && mg > .3;
      if (gone) continue; G.channel(x, 322, {col: blocked ? '#806070' : '#f0a040', open: fire * (blocked ? 0 : 1) * (.5 + .5 * Math.sin(G.t * 5 + i)), h: 34, w: 24});
      if (blocked) { ctx.save(); ctx.strokeStyle = '#ffd040'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 290); ctx.lineTo(x - 6, 282); ctx.moveTo(x, 290); ctx.lineTo(x + 6, 282); ctx.stroke(); ctx.restore(); } }
    G.label(610, 326, mg > .3 ? 'Receptors blocked or destroyed by antibodies' : 'ACh receptors', 850, 290, {fs: 13, col: mg > .3 ? '#ffe090' : undefined});
    // ACh crossing
    const n = Math.round(18 + tx * 16);
    if (rel > .05) G.flow(n, 3, (u, i) => [258 + (i % 12) * 44 + Math.sin(u * 8 + i) * 8, 255 + u * 60], .7 * (1 - tx * .4), (x, y) => G.dot(x, y, 4, '#40e0a0', 6, rel));
    G.swarm(7, 5, 270, 272, 460, 24, (x, y) => G.protein(x, y, 11, '#e07aa8', {seed: 2, a: 1 - tx * .8}));
    if (fire > .05) G.label(330, 284, 'Acetylcholinesterase', 95, 290, {fs: 13, a: fire * (1 - tx * .7)});
    // contraction wave
    const strength = fire * (1 - mg * .6 + tx * mg * .45);
    if (fire > .05) G.glow(500, 470, 300 * strength + 40, '#ffe060', .35 * strength);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 470, 225, 110); G.text(775, 490, 'Repeated twitches', {al: 'left', fs: 13, col: '#9fb3c2'});
    for (let k = 0; k < 8; k++) { const h = fire * 60 * (mg > .3 ? Math.max(.15, 1 - k * .1) * (1 - mg * .4 + tx * .35) : 1); ctx.fillStyle = '#5fe08a'; ctx.fillRect(780 + k * 25, 570 - h, 14, h); }
  }});
S.push({id: 'cord-organ', sim: 'nervous-system', lv: 'Organ', title: 'Cutaway: spinal cord injury, the first hours', zin: 'axon-gbs',
  kw: /spinal cord|sci|cord injury|quadripleg|tetrapleg|parapleg|neurogenic shock|central cord|anterior cord|brown.?s[eé]quard|vertebra|c-?spine|cauda/i,
  steps: [
    {t: 'Cross-section of the cervical cord', d: 'Butterfly-shaped <b>gray matter</b> (cell bodies: motor neurons in the anterior horns) is surrounded by <b>white matter</b> tracts: corticospinal (movement), dorsal columns (fine touch, position), spinothalamic (pain, temperature).'},
    {t: 'Primary injury', d: 'A burst fracture or dislocation crushes the cord. Axons tear and small vessels in the gray matter rupture: hemorrhage starts in the center, where the gray matter is.'},
    {t: 'Secondary injury: swelling and ischemia', d: 'Over hours, edema, loss of autoregulation, low blood pressure, glutamate and inflammation spread the damage outward and up and down the cord. This is the part that can still be limited.'},
    {t: 'Neurogenic shock', d: 'Injury above about T6 cuts sympathetic outflow: vessels relax (hypotension) and unopposed vagal tone slows the heart (bradycardia). Skin stays warm and dry, unlike hemorrhagic shock.'}],
  tx: {on: 'Protect the cord (MAP 75–95, immobilize, decompress)', d: 'Keep the spine still, give fluid then norepinephrine to hold MAP at least 75 to 80 and no higher than 90 to 95 mmHg for the first 3 to 7 days, treat bradycardia (atropine, pacing), avoid hypoxia, and decompress surgically when indicated. Better perfusion limits the spread of secondary injury.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#121418', '#040506');
    const inj = G.on(1), sec = G.on(2) * (1 - G.tx * .6), ns = G.on(3) * (1 - G.tx * .7);
    const cx = 400, cy = 318;
    G.vert(cx, cy - 8, 1.5, {}); ctx.fillStyle = '#3a4a68'; ctx.save(); ctx.translate(cx, cy - 27); ctx.beginPath(); ctx.ellipse(0, 0, 118, 92, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#d8b8a0'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    const cy0 = cy - 29, sw = 1 + sec * .12;
    G.cord(cx, cy0, .64, {sw: sec, over: c => { const tr = (x, y, rx, ry, q) => { for (const s of [-1, 1]) { c.fillStyle = G.rgba(q, .42); c.beginPath(); c.ellipse(s * x, y, rx, ry, 0, 0, G.TAU); c.fill(); } }; tr(112, -18, 26, 44, '#5a78f0'); tr(24, -84, 20, 34, '#38b088'); tr(116, 58, 24, 26, '#f08040'); }});
    if (inj > .05) { ctx.save(); ctx.translate(cx, cy); ctx.scale(1.27, 1.27); ctx.translate(-cx, -cy); ctx.fillStyle = '#eadbb8'; ctx.strokeStyle = '#8a7048'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 52, cy + 62); ctx.lineTo(cx - 20, cy + 60 - inj * 42); ctx.lineTo(cx + 4, cy + 54 - inj * 54); ctx.lineTo(cx + 26, cy + 60 - inj * 30); ctx.lineTo(cx + 44, cy + 64); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#4a1418'; ctx.lineWidth = 4 * inj; ctx.beginPath(); ctx.moveTo(cx - 60, cy + 90); ctx.lineTo(cx - 20, cy + 130); ctx.lineTo(cx + 10, cy + 170); ctx.lineTo(cx - 4, cy + 240); ctx.moveTo(cx + 4, cy + 150); ctx.lineTo(cx + 70, cy + 120); ctx.stroke(); ctx.restore(); G.label(cx + 4, cy + 62, 'Bone fragment', cx + 300, cy + 130, {fs: 13}); }
    G.label(cx - 72, cy0 - 11, 'Corticospinal tract', 100, 90, {fs: 12}); G.label(cx + 15, cy0 - 55, 'Dorsal columns', cx + 230, 40, {fs: 12}); G.label(cx - 74, cy0 + 37, 'Spinothalamic tract', 85, 400, {fs: 12}); G.label(cx + 42, cy0 + 38, 'Anterior horn (motor cells)', 850, 370, {fs: 12}); G.label(cx + 125, cy0 - 30, 'Dorsal root ganglion', 760, 110, {fs: 12}); G.label(cx, cy + 180, 'Vertebral body', 110, 560, {fs: 12});
    // haemorrhage + oedema
    const hr = inj * 20 + sec * 43; if (hr > 2) { G.glow(cx, cy0 + 6, hr * 1.5, '#ff2030', .5); G.clot(cx, cy0 + 8, hr, hr * .72, 1, 3); }
    if (sec > .05) { ctx.strokeStyle = G.rgba('#9ad0ff', sec * .7); ctx.lineWidth = 10; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(cx, cy0, 110 * sw, 84 * sw, 0, 0, G.TAU); ctx.stroke(); G.label(cx + 98, cy0 - 46, 'Swelling spreads the injury', 830, 190, {fs: 13, col: '#9ad0ff', a: sec}); }
    if (G.tx > .05) G.flow(10, 7, (u, i) => [cx + Math.cos(i) * (150 - u * 70), cy0 + Math.sin(i) * (116 - u * 60)], .4, (x, y) => G.rbc(x, y, 6, 0, '#d02a30', G.tx));
    const map = Math.round(85 - ns * 30 + G.tx * 8), hr2 = Math.round(80 - ns * 32);
    G.readout(760, 470, 225, [['MAP ' + map + ' mmHg', map < 65 ? '#ff6060' : map < 85 ? '#ffb03a' : '#5fe08a'], ['HR ' + hr2, hr2 < 55 ? '#ff6060' : '#5fe08a'], [ns > .3 ? 'Skin warm and dry' : 'Skin normal', '#cfdbe4']], 18);
  }});
})();
