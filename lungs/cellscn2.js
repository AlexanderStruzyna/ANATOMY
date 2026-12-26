// Lung close-ups, set 2: pulmonary embolism, pneumonia
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'pe-organ', sim: 'lungs', lv: 'Organ', title: 'Pulmonary embolism: a clot blocks the lung and strains the right heart', zin: 'alv-ards', zout: 'vent-organ',
  kw: /embol|\bpe\b|\bdvt\b|thromb|heparin|anticoag|alteplase|tenecteplase|dead space|right (heart|ventric)|d-?dimer|enoxaparin|apixaban/i,
  src: [['AHA/ACC pulmonary embolism guideline, 2026', 'https://pubmed.ncbi.nlm.nih.gov/41712677/'], ['Pulmonary embolism, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11428250/']],
  steps: [
    {t: 'A clot forms in a leg vein', d: 'Slow flow, an injured vein wall or blood that clots easily (surgery, cancer, long travel, estrogen) lets a clot grow behind a valve in a deep vein. Often it gives no sign.'},
    {t: 'It breaks loose and travels', d: 'The clot floats up the inferior vena cava, through the right side of the heart, and <b>sticks where the lung arteries divide</b>.'},
    {t: 'Air without blood', d: 'The lung beyond the clot still gets air but no blood: <b>dead space</b>. Blood is forced through the rest too fast to load well, so oxygen falls. The patient breathes fast and CO₂ is often low.'},
    {t: 'The right ventricle fails', d: 'The thin right ventricle pushes against a blocked exit. It <b>stretches</b>, bows into the left ventricle and leaks troponin. The left side gets little blood, so blood pressure falls. This is what kills.'}],
  tx: {on: 'Anticoagulate; dissolve or remove when in shock', d: '<b>Heparin</b> (low molecular weight preferred) or a direct oral anticoagulant stops growth while the body dissolves the clot over weeks. In shock: <b>thrombolysis</b>, or removal by catheter or surgery. Norepinephrine keeps the right ventricle fed. Avoid large fluid boluses.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#14101a', '#050407');
    const go = G.on(1), jam = G.on(2) * (1 - G.tx * .85), rv = G.on(3) * (1 - G.tx * .85), beat = G.pulse(1.2 + G.on(2) * .5);
    // lungs
    for (const s of [-1, 1]) { ctx.save(); const g = ctx.createRadialGradient(400 + s * 190, 150, 10, 400 + s * 190, 210, 210); g.addColorStop(0, '#f0b8c2'); g.addColorStop(1, '#9a5062'); ctx.fillStyle = g; G.blobPath(400 + s * 200, 205, 130, 175, 4 + s, .02); ctx.fill(); ctx.restore(); }
    if (jam > .02) { ctx.save(); G.blobPath(600, 205, 130, 175, 5, .02); ctx.clip(); ctx.fillStyle = G.rgba('#3a4660', .72 * jam); ctx.beginPath(); ctx.ellipse(655, 265, 105, 130, .3, 0, T); ctx.fill(); ctx.restore(); G.label(660, 290, 'Air but no blood', 860, 250, {fs: 13, col: '#b8c8e8', a: jam}); }
    // leg vein and vena cava
    const path = [[120, 590], [150, 490], [250, 470], [340, 470], [352, 400]]; G.duct(path, 17, {wall: '#4a62b0', lum: '#161e4c', wt: 6});
    // pulmonary arteries
    const tr = [[425, 330], [425, 235], [405, 175]]; const rt = [[405, 190], [500, 165], [570, 190], [640, 250]], lf = [[405, 190], [300, 165], [240, 200], [180, 260]];
    G.duct(rt, 16, {wall: '#5a72c0', lum: '#1a2458', wt: 5}); G.duct(lf, 16, {wall: '#5a72c0', lum: '#1a2458', wt: 5}); G.duct([[570, 190], [610, 130], [650, 90]], 9, {wall: '#5a72c0', lum: '#1a2458', wt: 4}); G.duct([[240, 200], [205, 130], [190, 80]], 9, {wall: '#5a72c0', lum: '#1a2458', wt: 4}); G.duct(tr, 20, {wall: '#5a72c0', lum: '#1a2458', wt: 6});
    // heart
    ctx.fillStyle = '#a03440'; G.blobPath(430, 390, 125 + rv * 12, 105, 3, .02); ctx.fill(); ctx.strokeStyle = '#561420'; ctx.lineWidth = 4; ctx.stroke();
    const q = 1 - beat * .16; ctx.fillStyle = '#26307a'; ctx.beginPath(); ctx.ellipse(388 - rv * 4, 390, (40 + rv * 26) * (1 - beat * .16 * (1 - rv * .7)), 68 * q + rv * 8, .12, 0, T); ctx.fill();
    ctx.fillStyle = '#6a0c14'; ctx.beginPath(); ctx.ellipse(488 + rv * 10, 392, (36 - rv * 15) * q, (66 - rv * 8) * q, -.1, 0, T); ctx.fill();
    G.label(388, 410, rv > .3 ? 'Stretched right ventricle' : 'Right ventricle', 250, 560, {fs: 13, col: rv > .3 ? '#ffb0a0' : undefined}); G.label(492, 400, rv > .3 ? 'Left ventricle squeezed, half empty' : 'Left ventricle', 660, 480, {fs: 13});
    // blood
    G.flow(10, 2, u => G.along(path, u), .16, (x, y, i) => G.rbc(x, y, 8, i, '#7a4aa8')); const f = 1 - rv * .5;
    G.flow(12, 5, u => G.along([[425, 330], [425, 235], [405, 185], [300, 165], [240, 200], [180, 260]], u), .26 * f, (x, y, i) => G.rbc(x, y, 8, i, '#7a4aa8')); G.flow(12, 7, u => G.along([[425, 330], [425, 235], [405, 185], [500, 165], [570, 190], [640, 250]], u), .26 * f, (x, y, i, u) => { if (jam < .3 || u < .62) G.rbc(x, y, 8, i, '#7a4aa8'); });
    // clot: in the vein, on its way, then jammed
    const clot = (x, y, k, a) => { if (a < .03 || k < .05) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = '#5a1018'; G.blobPath(0, 0, 30, 15, 2, .12); ctx.fill(); ctx.strokeStyle = '#c86a6a'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = 'rgba(240,220,200,.6)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-24 + i * 8, -9); ctx.lineTo(-16 + i * 7, 9); ctx.stroke(); } ctx.restore(); };
    clot(153, 500, .7 + .25 * G.on(0), 1 - go); if (G.only(0) > .3) G.label(153, 500, 'Clot behind a valve', 90, 400, {fs: 13, a: G.only(0)});
    const trip = [[153, 500], [250, 470], [345, 470], [370, 400], [425, 330], [425, 235], [410, 185], [500, 165], [560, 182]];
    if (G.only(1) > .02) { const [x, y] = G.along(trip, Math.min(1, (G.t * .16) % 1.2)); clot(x, y, .8, G.only(1)); }
    if (G.on(2) > .02) { const k = 1 - G.tx * .9; clot(568, 188, 1.05 * k, G.on(2)); clot(600, 215, .75 * k, G.on(2)); if (k > .3) G.label(570, 188, 'Clot at the fork', 760, 60, {fs: 13, col: '#ffb0a0', a: G.on(2)}); if (G.tx > .1) G.label(570, 188, 'Clot dissolving', 760, 60, {fs: 13, col: '#8affb0', a: G.tx}); }
    G.label(425, 270, 'Lung artery', 330, 40, {fs: 13});
    const sbp = Math.round(124 - G.on(2) * 6 * (1 - G.tx) - rv * 38), hr = Math.round(78 + jam * 30 + rv * 14), sp = Math.round(98 - jam * 8 - rv * 3);
    G.readout(790, 380, 200, [['BP ' + sbp + '/' + Math.round(sbp * .62), sbp < 90 ? '#ff6060' : '#5fe08a'], ['HR ' + hr, hr > 100 ? '#ffb03a' : '#5fe08a'], ['SpO₂ ' + sp + '%', sp < 92 ? '#ffb03a' : '#5fe08a'], ['PaCO₂ ' + Math.round(40 - jam * 9), '#cfdbe4']], 17);
  }});

S.push({id: 'pneumonia', sim: 'lungs', lv: 'Cell', title: 'Pneumonia: an air sac fills with germs, white cells and fluid', zout: 'vent-organ', zin: null,
  kw: /pneumon|infect|bacteri|consolidat|aspirat|empyema|sputum|antibiotic|ceftriaxone|azithromycin|legionella|influenza|covid|vap\b|septic/i,
  src: [['Pneumonia, Nature Reviews primer 2021', 'https://pubmed.ncbi.nlm.nih.gov/33833230/'], ['X-ray clearing after pneumonia, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11952742/'], ['X-ray clearing in older adults, 2004', 'https://pubmed.ncbi.nlm.nih.gov/14728631/']],
  steps: [
    {t: 'A clean air sac', d: 'Air and blood are separated by a wall thinner than a red cell. One <b>alveolar macrophage</b> patrols each sac and removes the few germs that get this far.'},
    {t: 'Germs get past the guards', d: 'After a virus, aspiration, smoking or with a breathing tube, bacteria reach the sac in numbers. The macrophage calls for help with <b>cytokines</b>, which also cause fever.'},
    {t: 'The sac fills', d: 'Capillaries open and leak. Protein-rich fluid, fibrin, red cells and <b>neutrophils</b> pour in. The lung turns solid: dull to tap, bronchial breath sounds, white on the X-ray.'},
    {t: 'Blood passes without oxygen', d: 'Blood still flows past a sac with no air: a <b>shunt</b>. It mixes with good blood and pulls the saturation down, and extra oxygen helps only partly. If germs enter the blood, sepsis follows.'}],
  tx: {on: 'Antibiotics, oxygen and time', d: 'The right <b>antibiotic</b> early kills the bacteria. Macrophages then clear the debris and the wall heals, usually without a scar. Fever and heart rate settle in 2 to 3 days, the X-ray lags: clear in about two thirds by 4 weeks, slower in smokers and older people. Lying with the <b>good lung down</b> sends blood to the part that has air.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#1a1014', '#070405');
    const bug = G.on(1) * (1 - G.tx * .92), fill = G.on(2) * (1 - G.tx * .8), sh = G.on(3) * (1 - G.tx * .85), cx = 420, cy = 260, br = 1 + .025 * Math.sin(G.t * 1.6) * (1 - fill);
    G.tissue(0, 0, 1000, 600, '#7a3a48', 9, 260, .45);
    // capillary under the sac
    const cap = [[0, 470], [180, 505], [420, 520], [660, 500], [1000, 440]]; G.duct(cap, 34, {wall: '#b85a68', lum: '#4a0e18', wt: 6});
    // sac
    ctx.save(); ctx.fillStyle = '#d89aa4'; G.blobPath(cx, cy, 262 * br, 215 * br, 2, .025); ctx.fill(); ctx.fillStyle = '#122430'; G.blobPath(cx, cy, 246 * br, 199 * br, 2, .025); ctx.fill(); ctx.clip();
    G.glow(cx - 60, cy - 60, 240, '#8ad8ff', .16 * (1 - fill));
    if (fill > .01) { const top = cy + 200 - fill * 350; const g = ctx.createLinearGradient(0, top, 0, cy + 200); g.addColorStop(0, '#c8a070'); g.addColorStop(1, '#8a4a40'); ctx.fillStyle = g; ctx.globalAlpha = .82; ctx.beginPath(); ctx.moveTo(100, 480); for (let x = 140; x <= 700; x += 20) ctx.lineTo(x, top + Math.sin(x / 40 + G.t * 1.2) * 6); ctx.lineTo(720, 480); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = G.rgba('#f0e0c0', .4 * fill); ctx.lineWidth = 1.6; for (let i = 0; i < 26; i++) { const x = 180 + hash(i) * 470, y = top + 20 + hash(i + 9) * (460 - top); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 20 + hash(i + 3) * 40, x + 80, y + 8); ctx.stroke(); }
      G.swarm(15, 11, 200, top + 25, 430, Math.max(10, 420 - top), (x, y, i) => G.wbc(x, y, 17, fill), 6); G.swarm(9, 31, 210, top + 30, 420, Math.max(10, 400 - top), (x, y, i) => G.rbc(x, y, 9, i, '#b83038', fill), 5); }
    ctx.restore();
    // flat lining cells, one plump cell, macrophage
    for (let i = 0; i < 13; i++) { const a = i / 13 * T; ctx.save(); ctx.translate(cx + Math.cos(a) * 254 * br, cy + Math.sin(a) * 207 * br); ctx.rotate(Math.atan2(Math.cos(a) * 207, -Math.sin(a) * 254)); ctx.fillStyle = '#6a4a98'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 5, 0, 0, T); ctx.fill(); ctx.restore(); }
    const mx = 330 + Math.sin(G.t * .4) * 40, my = 180 + Math.cos(G.t * .5) * 18; G.cell(mx, my, 40, 33, {fill: '#c8b0e0', edge: '#6a4a90', nr: .36, nx: .2, seed: 3}); G.label(mx, my, 'Macrophage', 110, 60, {fs: 13});
    if (bug > .02) G.swarm(34, 3, 240, 130, 360, 260, (x, y, i) => { ctx.save(); ctx.globalAlpha *= bug; for (const d of [-5, 5]) G.dot(x + d, y, 5.5, '#7ad06a', 3); ctx.restore(); }, 12);
    if (bug > .3) G.label(470, 190, 'Bacteria', 760, 60, {fs: 13, col: '#a8f098', a: bug}); if (fill > .4) G.label(540, 350, 'Fluid, fibrin and neutrophils', 800, 180, {fs: 13, col: '#f0d0a0', a: fill});
    // oxygen moving down
    const o2 = 1 - Math.max(fill * .75, sh * .95); if (o2 > .03) G.flow(12, 6, (u, i) => [240 + i * 32, 330 + u * 175], .35, (x, y) => G.ion(x, y, 'O₂', '#7fdcff', 9, o2));
    if (G.tx > .05) { G.flow(14, 44, (u, i) => [260 + i * 26 + Math.sin(u * 8 + i) * 12, 500 - u * 300], .3, (x, y) => G.dot(x, y, 6, '#ffe070', 9, G.tx * (1 - fill * .2))); G.label(480, 420, 'Antibiotic', 800, 330, {fs: 13, col: '#ffe890', a: G.tx}); }
    G.flow(17, 8, u => G.along(cap, u), .1, (x, y, i, u) => G.rbc(x, y + (i % 3 - 1) * 14, 12, i, G.mix('#6a3a90', '#e03038', u > .35 ? Math.min(1, (u - .35) * 3) * o2 : 0)));
    G.label(200, 508, 'Blood arrives low in oxygen', 170, 580, {fs: 13}); G.label(860, 465, o2 < .4 ? 'Leaves still low: shunt' : 'Leaves full of oxygen', 850, 570, {fs: 13, col: o2 < .4 ? '#c0a0ff' : '#ffb0a0'});
    const sp = Math.round(98 - fill * 6 - sh * 6), tp = (98.4 + G.on(1) * 3.6 * (1 - G.tx * .85)).toFixed(1); G.readout(780, 385, 205, [['SpO₂ ' + sp + '%', sp < 92 ? '#ff7a6a' : '#5fe08a']], 18); G.readout(780, 235, 205, [['Temp ' + tp + ' °F', tp > 100.4 ? '#ffb03a' : '#5fe08a']], 16);
  }});
})();
