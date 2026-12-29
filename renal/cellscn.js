// Kidney close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'hyperk', sim: 'renal', lv: 'Cell', title: 'High potassium at the heart cell membrane', zout: 'atn',
  kw: /hyperkal|potassium|k\+|peaked t|calcium gluconate|calcium chloride|insulin.*dextrose|kayexalate|patiromer|lokelma|zirconium|dialysis|arrhythm/i,
  steps: [
    {t: 'Normal resting potential', d: 'Cells hold about 98% of the body\'s potassium inside (~140 mEq/L) against ~4 outside. That gradient sets the resting membrane potential near <b>−90 mV</b>, well below the firing threshold (about −70 mV).'},
    {t: 'Potassium rises outside', d: 'Kidney failure, acidosis, cell breakdown (rhabdo, tumor lysis, hemolysis) or drugs (ACE inhibitors, spironolactone, trimethoprim) raise blood K⁺. The gradient shrinks, so the resting potential becomes <b>less negative</b> (closer to threshold).'},
    {t: 'Sodium channels jam', d: 'Partly depolarized cells keep many fast Na⁺ channels inactivated. Each beat starts slower and conducts slower: <b>peaked T waves</b>, then a long PR and flat P, a wide QRS, and finally a sine wave → VF or asystole.'}],
  tx: {on: 'Calcium, then shift, then remove', d: '<b>Calcium gluconate or chloride</b> raises the threshold back away from the resting potential, protecting the heart within minutes (it does not lower K⁺). <b>Insulin + dextrose</b> and <b>albuterol</b> drive the Na⁺/K⁺ pump to move K⁺ into cells within 15–30 minutes. Then <b>remove</b> it: loop diuretics, binders (sodium zirconium cyclosilicate, patiromer) or dialysis.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const hi = G.on(1), jam = G.on(2), tx = G.tx;
    const kOut = hi * (1 - tx * .55);
    G.membrane(0, 260, 1000, 260); G.text(60, 40, 'OUTSIDE (blood)', {fs: 14, col: '#9fb3c2', al: 'left'}); G.text(60, 320, 'INSIDE the heart cell', {fs: 14, col: '#9fb3c2', al: 'left'});
    G.swarm(8 + Math.round(kOut * 22), 3, 20, 60, 960, 160, (x, y) => G.ion(x, y, 'K', '#a07ae8', 10));
    G.swarm(40, 5, 20, 300, 960, 120, (x, y) => G.ion(x, y, 'K', '#a07ae8', 10));
    G.channel(300, 260, {col: '#3a8fd0', open: .3 * (1 - jam * (1 - tx * .3)), x: jam > .5 && tx < .5}); G.label(300, 236, jam > .5 && tx < .5 ? 'Na⁺ channels inactivated' : 'Fast Na⁺ channel', 300, 200, {fs: 13});
    G.channel(720, 260, {col: '#3ac08a', open: .5 + tx * .5, w: 44}); G.label(720, 236, 'Na⁺/K⁺ pump', 720, 200, {fs: 13});
    if (tx > .05) { G.flow(6, 7, u => [720 + Math.sin(u * 8) * 5, 60 + u * 280], .6, (x, y) => G.ion(x, y, 'K', '#a07ae8', 10, tx)); G.swarm(4, 9, 600, 40, 200, 40, (x, y) => G.ion(x, y, 'Ins', '#40e0a0', 13, tx)); G.swarm(5, 11, 80, 40, 260, 40, (x, y) => G.ion(x, y, 'Ca', '#e8c04a', 10, tx)); }
    // voltage scale
    const rest = -90 + kOut * 16, thr = -70 + tx * 12;
    const vy = v => 560 - (v + 100) * 2.4;
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(40, 440, 320, 150);
    ctx.strokeStyle = '#ff6060'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, vy(thr)); ctx.lineTo(340, vy(thr)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#7fd6e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, vy(rest)); ctx.lineTo(340, vy(rest)); ctx.stroke();
    G.text(200, vy(thr) - 10, 'Threshold ' + Math.round(thr) + ' mV', {fs: 12, col: '#ff9090'}); G.text(200, vy(rest) + 14, 'Resting ' + Math.round(rest) + ' mV', {fs: 12, col: '#9fe8ff'});
    // ECG
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(420, 440, 560, 150);
    const sev = kOut + jam * (1 - tx) * .6;
    G.wave(440, 530, 520, 60, u => { const p = (u * 2) % 1; const w = 1 + sev * 1.5; const P = Math.exp(-(((p - .12) / .03) ** 2)) * .15 * (1 - sev * .7); const Q = Math.exp(-(((p - .3) / (.012 * w)) ** 2)) * (1 - sev * .3); const T = Math.exp(-(((p - .55) / (.06 - sev * .02)) ** 2)) * (.25 + sev * .6); return P + Q + T; }, '#5fe08a', 2.5);
    G.text(700, 458, 'K⁺ ' + (4.2 + kOut * 3.4).toFixed(1) + ' mEq/L' + (sev > .9 ? ' · wide QRS, peaked T' : sev > .4 ? ' · peaked T' : ''), {fs: 14, col: sev > .4 ? '#ffb03a' : '#9fb3c2'});
  }});
S.push({id: 'atn', sim: 'renal', lv: 'Cell', title: 'Acute tubular necrosis: why the kidney stops working', zout: 'nephron-drugs', zin: 'hyperk',
  kw: /aki|acute kidney|atn|tubular|creatinine|oligur|anuria|nephrotox|contrast|vancomycin|aminoglycos|muddy|cast|rhabdo|hypotension|prerenal/i,
  steps: [
    {t: 'Healthy proximal tubule', d: 'Tubule cells are tall, packed with mitochondria and lined with a <b>brush border</b>. They reabsorb about 65% of filtered salt and water using huge amounts of ATP, which makes them the most oxygen-hungry, most fragile cells in the kidney.'},
    {t: 'Ischemia or toxin', d: 'Low blood pressure, sepsis or toxins (aminoglycosides, contrast, myoglobin, vancomycin with piperacillin-tazobactam) starve or poison the cells. ATP falls, the brush border sheds and cells lose their polarity.'},
    {t: 'Cells slough and form casts', d: 'Dead cells detach and plug the tubule with <b>muddy brown granular casts</b>. Pressure behind the plug opposes filtration, and filtrate leaks back through the bare wall. GFR falls, creatinine rises 1–2 days later, urine output drops.'},
    {t: 'Recovery', d: 'Surviving cells spread and divide to re-line the tubule over 1–3 weeks. There is often a <b>polyuric phase</b> as filtration returns before the new cells can concentrate urine: watch for low K⁺, Mg²⁺ and volume.'}],
  tx: {on: 'Restore perfusion, remove toxins', d: 'There is no drug that heals ATN. Restore blood pressure (MAP ≥ 65), stop or dose-adjust nephrotoxins, avoid more contrast, and treat the cause. Dialysis bridges the dangerous complications (refractory K⁺, acidosis, fluid overload, uremia, some toxins) while the tubule regrows.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const inj = G.on(1) * (1 - G.tx * .6) * (1 - G.on(3) * .8), sl = G.on(2) * (1 - G.on(3) * .85) * (1 - G.tx * .4), rec = G.on(3);
    const cy = 300;
    ctx.fillStyle = '#6a2c30'; ctx.fillRect(0, 0, 1000, 600); G.tissue(0, 0, 1000, 600, '#6a2c30', 4, 120, .5); ctx.fillStyle = '#c8b056'; ctx.fillRect(0, cy - 92, 1000, 184);
    for (const s of [-1, 1]) G.columnar(-8, 1008, cy + s * 86, 128, s, {w: 73, brush: 1 - inj, sick: () => inj, gone: i => (i + (s > 0 ? 1 : 0)) % 4 === 1 && sl > .3});
    if (sl > .1) for (let i = 0; i < 7; i++) { const x = (i * 139 + G.t * 14 * (1 - sl * .6)) % 1080 - 40; if (x > 500 && x < 690) continue; ctx.save(); ctx.globalAlpha *= sl; G.cell(x, cy + (hash(i) - .5) * 100, 36, 30, {fill: '#a08078', edge: '#5a3c38', nr: .3, seed: i}); ctx.restore(); }
    G.label(102, cy - 82, 'Brush border', 130, 32, {fs: 13, a: 1 - inj * .7}); G.label(320, cy - 160, 'Proximal tubule cell', 400, 32, {fs: 13});
    // filtrate flow
    const block = sl * (1 - rec);
    G.flow(20, 3, (u, i) => [u * 1000 * (1 - block * .5), cy + ((i * 23) % 100 - 50)], .2 * (1 - block * .7), (x, y) => G.dot(x, y, 4, '#f0e070', 4, .9));
    if (sl > .1) { ctx.save(); ctx.globalAlpha *= sl * (1 - rec); const cg = ctx.createLinearGradient(0, cy - 72, 0, cy + 72); cg.addColorStop(0, '#6a4a2c'); cg.addColorStop(.4, '#a27a4c'); cg.addColorStop(1, '#4a3018'); ctx.fillStyle = cg; G.blobPath(595, cy, 120, 74, 5, .07); ctx.fill(); for (let i = 0; i < 220; i++) { const a = hash(i) * G.TAU, q = Math.sqrt(hash(i + 60)); ctx.fillStyle = i % 2 ? 'rgba(50,28,10,.6)' : 'rgba(226,190,140,.55)'; ctx.beginPath(); ctx.arc(595 + Math.cos(a) * 112 * q, cy + Math.sin(a) * 66 * q, 1.5 + hash(i + 9) * 4, 0, G.TAU); ctx.fill(); } ctx.restore(); G.label(595, cy, 'Muddy brown cast', 760, 560, {fs: 13, col: '#f0c090', a: sl * (1 - rec)}); }
    if (inj > .05) G.flow(8, 9, (u, i) => [80 + i * 110, cy - 60 - u * 200], .3, (x, y) => G.dot(x, y, 4, '#f0e070', 4, inj * .7));
    if (rec > .05) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) G.glow(-8 + 73 * (i * 4 + (s > 0 ? 0 : 1)) + 36, cy + s * 150, 80, '#5fe08a', .4 * rec);
    if (rec > .3) G.label(130, cy + 140, 'New cells spreading to re-line the tubule', 600, 570, {fs: 13, col: '#a0f0b0', a: rec});
    const cr = (1 + (G.on(1) * 1.8 + G.on(2) * 2.2) * (1 - rec * .55) * (1 - G.tx * .3)).toFixed(1), uo = Math.round(60 - inj * 30 - sl * 25 + rec * 80);
    G.readout(20, 515, 225, [['Creatinine ' + cr + ' mg/dL', cr > 2 ? '#ff6060' : '#5fe08a'], ['Urine ' + uo + ' mL/h' + (rec > .5 ? ' (polyuric)' : ''), uo < 30 ? '#ff6060' : '#5fe08a']], 16);
  }});
S.push({id: 'nephron-drugs', sim: 'renal', lv: 'Organ', title: 'Cutaway nephron: where each diuretic and ADH act', zin: 'atn',
  kw: /nephron|diuretic|furosemide|bumetanide|loop|thiazide|hydrochloro|chlorthal|spironolact|acetazolamide|mannitol|adh|vasopressin|siadh|diabetes insipidus|desmopressin|aquaporin|hyponat|hypernat/i,
  steps: [
    {t: 'Filtration', d: 'The glomerulus filters about <b>180 L/day</b> of plasma (GFR ~125 mL/min). Over 99% of the water and salt is taken back along the tubule; only 1–2 L becomes urine.'},
    {t: 'Proximal tubule', d: 'Reabsorbs ~65% of sodium and water, all glucose and amino acids, and most bicarbonate (via carbonic anhydrase: the site of <b>acetazolamide</b>). Osmotic diuretics like mannitol stay in the tubule and hold water here and in the loop.'},
    {t: 'Thick ascending limb', d: 'The <b>Na⁺-K⁺-2Cl⁻ (NKCC2)</b> cotransporter reabsorbs ~25% of sodium and builds the salty medulla that lets the kidney concentrate urine. <b>Loop diuretics</b> (furosemide, bumetanide) block it: the strongest diuretics. They also waste K⁺, Mg²⁺ and Ca²⁺.'},
    {t: 'Distal tubule', d: 'The <b>Na⁺-Cl⁻ cotransporter</b> takes back ~5% of sodium: the site of <b>thiazides</b>. They also make the kidney keep calcium, and are a classic cause of hyponatremia.'},
    {t: 'Collecting duct: aldosterone and ADH', d: 'Aldosterone opens ENaC channels (Na⁺ in, K⁺ out): <b>spironolactone</b> blocks the receptor and <b>amiloride</b> blocks ENaC, both K⁺-sparing. <b>ADH</b> (vasopressin) inserts aquaporin-2 water channels so water follows into the salty medulla: too much ADH (SIADH) → dilutional hyponatremia; too little or no response (diabetes insipidus) → large dilute urine and hypernatremia.'}],
  tx: {on: 'Give furosemide', d: 'Furosemide reaches the lumen of the thick ascending limb (it is secreted by the proximal tubule, so it needs blood flow and kidney function to work) and blocks NKCC2. Much more sodium and water reach the collecting duct and the medullary concentration gradient washes out: a large, fairly dilute urine within 30 minutes of an IV dose.', at: 0},
  draw(G) {
    const {ctx} = G; const h2 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; const st = G.step, fu = G.tx, TAU = G.TAU;
    const bg = ctx.createLinearGradient(0, 0, 0, 600); bg.addColorStop(0, '#6e2c2c'); bg.addColorStop(.42, '#5a2226'); bg.addColorStop(.5, '#4a1a26'); bg.addColorStop(1, G.mix('#3a0e24', '#4a2630', fu)); ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 600); G.tissue(0, 0, 1000, 600, '#5a2228', 8, 220, .5);
    ctx.strokeStyle = 'rgba(255,190,170,.12)'; ctx.lineWidth = 2; for (let i = 0; i < 34; i++) { ctx.beginPath(); ctx.moveTo(i * 31, 300); ctx.lineTo(i * 31 + (h2(i) - .5) * 20, 600); ctx.stroke(); }
    // blood vessels hugging the loop
    const ves = [[250, 330], [250, 560], [330, 590], [420, 588], [505, 560], [510, 330]]; G.pipe(ves, 8, '#b84a4e', '#8a1822'); G.pipe([[10, 140], [70, 130]], 15, '#c04a48', '#9a1420'); G.pipe([[10, 85], [70, 105]], 11, '#c04a48', '#9a1420');
    const PT = [[178, 112], [250, 70], [330, 62], [345, 120], [270, 150], [262, 205], [340, 220], [352, 270], [340, 330]], DL = [[340, 330], [336, 430], [340, 520], [372, 556], [410, 548], [424, 500]], AL = [[424, 500], [430, 400], [436, 290], [444, 190], [500, 128]], DT = [[500, 128], [560, 86], [630, 110], [640, 168], [700, 190], [742, 220]], CD = [[770, -10], [770, 610]];
    const hl = (n, col) => st === n ? G.mix(col, '#ffe070', .4) : col, lum = '#ead9a4';
    if (st > 0) { const P = [, PT, AL, DT, CD][st]; for (let i = 0; i <= 8; i++) { const q = G.along(P, i / 8); G.glow(q[0], q[1], 75, '#ffd050', .13); } }
    G.duct(DL, 9, {wall: '#dba898', lum, wt: 6}); G.tubule(DT, 13, {wall: hl(3, '#d8a0a8'), lum, wt: 15}); G.tubule(PT, 14, {wall: hl(1, '#dfa088'), lum, wt: 19}); G.tubule(AL, 12, {wall: hl(2, '#c88a90'), lum, wt: 15}); G.tubule(CD, 21, {wall: hl(4, '#b898c8'), lum: G.mix(lum, '#d8b040', .4 * (1 - fu)), wt: 20}); G.duct([[736, 217], [752, 224]], 12, {wall: '#d8a0a8', lum, wt: 4});
    // the filter: a tuft of capillaries in its capsule
    if (st === 0) G.glow(125, 112, 120, '#ffd050', .4); G.blobPath(125, 112, 72, 70, 3, .02); ctx.fillStyle = '#dfa088'; ctx.fill(); G.blobPath(125, 112, 63, 61, 3, .02); ctx.fillStyle = '#f0e0b0'; ctx.fill(); for (let i = 0; i < 24; i++) { const a = i * 2.4, q = 44 * Math.sqrt((i + 1) / 24), x = 116 + Math.cos(a) * q, y = 113 + Math.sin(a) * q, g = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 14); g.addColorStop(0, '#ee7a74'); g.addColorStop(1, '#8a1420'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(70,0,10,.5)'; ctx.lineWidth = 1; ctx.stroke(); if (i % 2) { ctx.fillStyle = '#6a4a9a'; ctx.beginPath(); ctx.ellipse(x + 8, y - 8, 4, 2.4, a, 0, TAU); ctx.fill(); } }
    G.flow(6, 51, u => [20 + u * 70, 140 - u * 10], .4, (x, y, i) => G.rbc(x, y, 8, i)); G.flow(12, 52, u => G.along(ves, u), .08, (x, y, i) => G.rbc(x, y, 6, i));
    const all = [...PT, ...DL.slice(1), ...AL.slice(1), ...DT.slice(1), [770, 240], [770, 600]]; G.flow(34, 2, u => G.along(all, u), .05 * (1 + fu * 1.6), (x, y) => G.dot(x, y, 4, '#fff6b0', 4)); G.flow(Math.round(6 + 14 * fu), 53, u => [764 + Math.sin(u * 20) * 9, 240 + u * 360], .2 * (1 + fu), (x, y) => G.dot(x, y, 4, '#fff6b0', 4));
    const arr = (x, y, lab, col, a, dx = 62) => { if (a > .05) { G.arrow(x, y, x + dx, y - 8, col, 3, a); G.ion(x + dx * 1.2, y - 10, lab, col, 11, a); } };
    arr(300, 95, 'Na', '#4aa8e8', G.only(1) + .25, 10); arr(352, 205, 'Glc', '#60c0ff', G.only(1), 45); arr(262, 178, 'B', '#7ad0ff', G.only(1), -50); const nk = 1 - fu * .9; arr(452, 300, 'Na', '#4aa8e8', (G.only(2) + .25) * nk); arr(450, 355, 'Cl', '#80e0a0', (G.only(2) + .2) * nk); arr(446, 410, 'K', '#a07ae8', G.only(2) * nk);
    G.channel(410, 330, {col: G.mix('#e0a040', '#607080', fu), open: 1 - fu, ang: 1.66, w: 30, h: 34, x: fu > .3}); if (fu > .05) G.swarm(5, 54, 416, 260, 24, 170, (x, y, i) => G.mol(x, y, 8, '#6affa0', i, fu));
    arr(622, 80, 'Na', '#4aa8e8', G.only(3) + .2, 40); arr(660, 160, 'Cl', '#80e0a0', G.only(3), 40);
    const adh = G.only(4); if (adh > .05) for (let i = 0; i < 4; i++) { G.channel(800, 300 + i * 68, {col: '#40b0e0', open: 1, ang: 1.57, h: 38, w: 28, alpha: adh}); G.flow(3, 60 + i, u => [782 + u * 105, 300 + i * 68], .5, (x, y) => G.dot(x, y, 5, '#6ac0ff', 4, adh)); }
    G.label(110, 105, 'Filter (glomerulus)', 120, 28, {fs: 13}); G.label(275, 68, 'Proximal tubule', 300, 28, {fs: 13}); G.label(372, 556, 'Loop of Henle', 160, 500, {fs: 13}); G.label(431, 380, fu > .3 ? 'Furosemide blocks the salt pump' : 'Thick ascending limb', 600, 470, {fs: 13, col: fu > .3 ? '#7af0a0' : undefined}); G.label(600, 92, 'Distal tubule', 640, 28, {fs: 13}); G.label(790, 170, 'Collecting duct', 900, 130, {fs: 13}); if (adh > .2) G.label(806, 300, 'Water channels placed by ADH', 890, 245, {fs: 13, a: adh});
    G.text(20, 272, 'Cortex', {fs: 13, col: '#f0c8b0', al: 'left'}); G.text(20, 580, 'Medulla (salty)', {fs: 13, col: '#f0c8b0', al: 'left'}); ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,220,200,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 295); ctx.lineTo(1000, 295); ctx.stroke(); ctx.setLineDash([]);
    const uo = Math.round(60 + fu * 400); G.readout(815, 20, 172, [['Urine ' + uo + ' mL/h', fu > .5 ? '#7af0a0' : '#cfdbe4'], ['Filtered 7.5 L/h', '#9fb3c2']], 16);
  }});
})();
