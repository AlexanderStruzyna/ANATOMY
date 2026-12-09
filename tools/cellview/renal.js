// Kidney close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'hyperk', sim: 'renal', lv: 'Cell', title: 'High potassium at the heart cell membrane', zout: 'atn',
  kw: /hyperkal|potassium|k\+|peaked t|calcium gluconate|calcium chloride|insulin.*dextrose|kayexalate|patiromer|lokelma|zirconium|dialysis|arrhythm/i,
  steps: [
    {t: 'Normal resting potential', d: 'Cells hold about 98% of the body\'s potassium inside (~140 mmol/L) against ~4 outside. That gradient sets the resting membrane potential near <b>−90 mV</b>, well below the firing threshold (about −70 mV).'},
    {t: 'Potassium rises outside', d: 'Kidney failure, acidosis, cell breakdown (rhabdo, tumour lysis, haemolysis) or drugs (ACE inhibitors, spironolactone, trimethoprim) raise blood K⁺. The gradient shrinks, so the resting potential becomes <b>less negative</b> (closer to threshold).'},
    {t: 'Sodium channels jam', d: 'Partly depolarised cells keep many fast Na⁺ channels inactivated. Each beat starts slower and conducts slower: <b>peaked T waves</b>, then a long PR and flat P, a wide QRS, and finally a sine wave → VF or asystole.'}],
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
    G.text(700, 458, 'K⁺ ' + (4.2 + kOut * 3.4).toFixed(1) + ' mmol/L' + (sev > .9 ? ' · wide QRS, peaked T' : sev > .4 ? ' · peaked T' : ''), {fs: 14, col: sev > .4 ? '#ffb03a' : '#9fb3c2'});
  }});
S.push({id: 'atn', sim: 'renal', lv: 'Cell', title: 'Acute tubular necrosis: why the kidney stops working', zout: 'nephron-drugs', zin: 'hyperk',
  kw: /aki|acute kidney|atn|tubular|creatinine|oligur|anuria|nephrotox|contrast|vancomycin|aminoglycos|muddy|cast|rhabdo|hypotension|prerenal/i,
  steps: [
    {t: 'Healthy proximal tubule', d: 'Tubule cells are tall, packed with mitochondria and lined with a <b>brush border</b>. They reabsorb about 65% of filtered salt and water using huge amounts of ATP, which makes them the most oxygen-hungry, most fragile cells in the kidney.'},
    {t: 'Ischaemia or toxin', d: 'Low blood pressure, sepsis or toxins (aminoglycosides, contrast, myoglobin, vancomycin with piperacillin-tazobactam) starve or poison the cells. ATP falls, the brush border sheds and cells lose their polarity.'},
    {t: 'Cells slough and form casts', d: 'Dead cells detach and plug the tubule with <b>muddy brown granular casts</b>. Pressure behind the plug opposes filtration, and filtrate leaks back through the bare wall. GFR falls, creatinine rises 1–2 days later, urine output drops.'},
    {t: 'Recovery', d: 'Surviving cells spread and divide to re-line the tubule over 1–3 weeks. There is often a <b>polyuric phase</b> as filtration returns before the new cells can concentrate urine: watch for low K⁺, Mg²⁺ and volume.'}],
  tx: {on: 'Restore perfusion, remove toxins', d: 'There is no drug that heals ATN. Restore blood pressure (MAP ≥ 65), stop or dose-adjust nephrotoxins, avoid more contrast, and treat the cause. Dialysis bridges the dangerous complications (refractory K⁺, acidosis, fluid overload, uraemia, some toxins) while the tubule regrows.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const inj = G.on(1) * (1 - G.tx * .6) * (1 - G.on(3) * .8), sl = G.on(2) * (1 - G.on(3) * .85) * (1 - G.tx * .4), rec = G.on(3);
    const cy = 300;
    ctx.fillStyle = '#20141a'; ctx.fillRect(0, cy - 70, 1000, 140);
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x = 45 + i * 92, gone = (i % 3 === 1) && sl > .3, y = cy + s * 140;
      if (gone) { G.cell(x + (G.t * 20 + i * 40) % 300 * sl, cy + s * 30, 34, 28, {fill: '#7a5058', edge: '#4a3038', nr: .3, alpha: sl, seed: i}); continue; }
      G.cell(x, y, 44, 70, {fill: G.mix('#e8a0b0', '#8a6068', inj), edge: '#a05060', nr: .25, ny: s * .35, org: Math.round(8 * (1 - inj * .7)), seed: i * s});
      if (inj < .7) { ctx.strokeStyle = G.rgba('#fff0f4', .8 * (1 - inj)); ctx.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const bx = x - 36 + k * 9, by = y - s * 70; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - s * 10); ctx.stroke(); } } }
    G.label(45, cy - 210, 'Brush border', 140, 40, {fs: 13, a: 1 - inj * .7}); G.label(200, cy - 140, 'Proximal tubule cell', 380, 40, {fs: 13});
    // filtrate flow
    const block = sl * (1 - rec);
    G.flow(20, 3, (u, i) => [u * 1000 * (1 - block * .5), cy + ((i * 23) % 100 - 50)], .2 * (1 - block * .7), (x, y) => G.dot(x, y, 4, '#f0e070', 4, .9));
    if (sl > .1) { ctx.fillStyle = G.rgba('#7a5a40', sl * (1 - rec)); ctx.beginPath(); ctx.roundRect(520, cy - 60, 150, 120, 30); ctx.fill(); G.label(595, cy, 'Muddy brown cast', 760, 560, {fs: 13, col: '#f0c090', a: sl * (1 - rec)}); }
    if (inj > .05) G.flow(8, 9, (u, i) => [80 + i * 110, cy - 60 - u * 200], .3, (x, y) => G.dot(x, y, 4, '#f0e070', 4, inj * .7));
    if (rec > .05) for (let i = 0; i < 4; i++) G.cell(130 + i * 276, cy + 140, 30, 50, {fill: '#a0e0b0', edge: '#40a060', nr: .3, alpha: rec, seed: i});
    if (rec > .3) G.label(130, cy + 140, 'New cells spreading to re-line the tubule', 600, 570, {fs: 13, col: '#a0f0b0', a: rec});
    const cr = (1 + (G.on(1) * 1.8 + G.on(2) * 2.2) * (1 - rec * .55) * (1 - G.tx * .3)).toFixed(1), uo = Math.round(60 - inj * 30 - sl * 25 + rec * 80);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 515, 225, 75); G.text(35, 540, 'Creatinine ' + cr + ' mg/dL', {al: 'left', fs: 16, col: cr > 2 ? '#ff6060' : '#5fe08a'}); G.text(35, 570, 'Urine ' + uo + ' mL/h' + (rec > .5 ? ' (polyuric)' : ''), {al: 'left', fs: 16, col: uo < 30 ? '#ff6060' : '#5fe08a'});
  }});
S.push({id: 'nephron-drugs', sim: 'renal', lv: 'Organ', title: 'Cutaway nephron: where each diuretic and ADH act', zin: 'atn',
  kw: /nephron|diuretic|furosemide|bumetanide|loop|thiazide|hydrochloro|chlorthal|spironolact|acetazolamide|mannitol|adh|vasopressin|siadh|diabetes insipidus|desmopressin|aquaporin|hyponat|hypernat/i,
  steps: [
    {t: 'Filtration', d: 'The glomerulus filters about <b>180 L/day</b> of plasma (GFR ~125 mL/min). Over 99% of the water and salt is taken back along the tubule; only 1–2 L becomes urine.'},
    {t: 'Proximal tubule', d: 'Reabsorbs ~65% of sodium and water, all glucose and amino acids, and most bicarbonate (via carbonic anhydrase: the site of <b>acetazolamide</b>). Osmotic diuretics like mannitol stay in the tubule and hold water here and in the loop.'},
    {t: 'Thick ascending limb', d: 'The <b>Na⁺-K⁺-2Cl⁻ (NKCC2)</b> cotransporter reabsorbs ~25% of sodium and builds the salty medulla that lets the kidney concentrate urine. <b>Loop diuretics</b> (furosemide, bumetanide) block it: the strongest diuretics. They also waste K⁺, Mg²⁺ and Ca²⁺.'},
    {t: 'Distal tubule', d: 'The <b>Na⁺-Cl⁻ cotransporter</b> takes back ~5% of sodium: the site of <b>thiazides</b>. They also make the kidney keep calcium, and are a classic cause of hyponatraemia.'},
    {t: 'Collecting duct: aldosterone and ADH', d: 'Aldosterone opens ENaC channels (Na⁺ in, K⁺ out): <b>spironolactone</b> blocks the receptor and <b>amiloride</b> blocks ENaC, both K⁺-sparing. <b>ADH</b> (vasopressin) inserts aquaporin-2 water channels so water follows into the salty medulla: too much ADH (SIADH) → dilutional hyponatraemia; too little or no response (diabetes insipidus) → large dilute urine and hypernatraemia.'}],
  tx: {on: 'Give furosemide', d: 'Furosemide reaches the lumen of the thick ascending limb (it is secreted by the proximal tubule, so it needs blood flow and kidney function to work) and blocks NKCC2. Much more sodium and water reach the collecting duct and the medullary concentration gradient washes out: a large, fairly dilute urine within 30 minutes of an IV dose.', at: 0},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const st = G.step, fu = G.tx;
    // path of nephron
    const P = [[140, 120], [260, 110], [330, 160], [300, 220], [360, 270], [380, 520], [420, 560], [460, 520], [470, 300], [520, 200], [600, 180], [660, 230], [700, 280], [720, 560]];
    const seg = (a, b, col, w, hl) => { ctx.strokeStyle = hl ? '#ffe060' : col; ctx.lineWidth = w + (hl ? 4 : 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...P[a]); for (let i = a + 1; i <= b; i++) ctx.lineTo(...P[i]); ctx.stroke(); };
    ctx.fillStyle = 'rgba(255,200,150,.06)'; ctx.fillRect(0, 360, 1000, 240); G.text(940, 590, 'Medulla (salty)', {fs: 12, col: '#c0a080', al: 'right'}); G.text(940, 30, 'Cortex', {fs: 12, col: '#c0a080', al: 'right'});
    seg(1, 5, '#c07a8a', 22, st === 1); seg(5, 7, '#d0a0b0', 12, false); seg(7, 9, '#a06a7a', 20, st === 2); seg(9, 11, '#b07a8a', 18, st === 3); seg(11, 13, '#8a6aa0', 26, st === 4);
    // glomerulus
    ctx.fillStyle = '#c02030'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(130 + Math.cos(i) * 22, 125 + Math.sin(i * 1.7) * 20, 12, 0, G.TAU); ctx.fill(); }
    ctx.strokeStyle = st === 0 ? '#ffe060' : '#e8d0d8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(135, 125, 50, 0, G.TAU); ctx.stroke();
    G.label(135, 125, 'Glomerulus', 120, 40, {fs: 13}); G.label(330, 170, 'Proximal tubule', 300, 320, {fs: 12}); G.label(420, 560, 'Loop of Henle', 300, 590, {fs: 12});
    G.label(470, 380, 'Thick ascending limb', 560, 430, {fs: 12, col: fu > .3 ? '#7af0a0' : undefined}); G.label(600, 180, 'Distal tubule', 640, 110, {fs: 12}); G.label(712, 420, 'Collecting duct', 850, 380, {fs: 12});
    // filtrate along
    const flowRate = .12 * (1 + fu * 1.6);
    G.flow(26, 2, (u, i) => { const L = P.length - 1, t = u * (L - 1) + 1, k = Math.floor(t), f = t - k, a = P[k], b = P[Math.min(L, k + 1)]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }, flowRate, (x, y) => G.dot(x, y, 4, '#f0e070', 4));
    // reabsorption arrows per step
    const arr = (x, y, lab, col, a) => { G.arrow(x, y, x + 60, y - 10, col, 3, a); G.ion(x + 70, y - 12, lab, col, 10, a); };
    arr(300, 200, 'Na', '#4aa8e8', G.only(1) + .25); arr(330, 140, 'Glc', '#60c0ff', G.only(1));
    const nk = (1 - fu * .9); arr(480, 330, 'Na', '#4aa8e8', (G.only(2) + .25) * nk); arr(478, 380, 'Cl', '#80e0a0', (G.only(2) + .2) * nk); arr(476, 430, 'K', '#a07ae8', G.only(2) * nk);
    if (fu > .05) { G.channel(470, 360, {col: '#607080', open: 0, ang: 1.57, x: true, alpha: fu}); }
    arr(600, 190, 'Na', '#4aa8e8', G.only(3) + .2); arr(620, 200, 'Cl', '#80e0a0', G.only(3));
    const adh = G.only(4); for (let i = 0; i < 4; i++) { G.channel(712, 320 + i * 60, {col: '#40b0e0', open: 1, ang: 1.57, h: 20, w: 16, alpha: adh}); if (adh > .1) G.flow(2, i * 3, u => [720 + u * 80, 320 + i * 60], .6, (x, y) => G.dot(x, y, 5, '#6ac0ff', 4, adh)); }
    if (adh > .2) G.label(740, 320, 'Aquaporin-2 (inserted by ADH)', 860, 270, {fs: 12, a: adh});
    // urine
    const uo = Math.round(60 + fu * 400); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(790, 460, 195, 80); G.text(805, 485, 'Urine ' + uo + ' mL/h', {al: 'left', fs: 17, col: fu > .5 ? '#7af0a0' : '#cfdbe4'}); G.text(805, 515, 'Filtered 7.5 L/h', {al: 'left', fs: 13, col: '#9fb3c2'});
  }});
})();
