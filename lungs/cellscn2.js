// Lung close-ups, set 2: pulmonary embolism, pneumonia
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'pe-organ', sim: 'lungs', lv: 'Organ', title: 'Pulmonary embolism: a clot blocks the lung and strains the right heart', zin: 'alv-ards', zout: 'vent-organ',
  kw: /embol|\bpe\b|\bdvt\b|thromb|heparin|anticoag|alteplase|tenecteplase|dead space|right (heart|ventric)|d-?dimer|enoxaparin|apixaban/i,
  src: [['AHA/ACC pulmonary embolism guideline, 2026', 'https://pubmed.ncbi.nlm.nih.gov/41712677/'], ['Pulmonary embolism, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11428250/']],
  steps: [
    {t: 'A clot forms in a leg vein', d: '<b>What you see:</b> a clot sits behind a small valve in a deep leg vein. The blue vessels take blood from the body to the right heart and on to the lungs.<br><b>Why it forms:</b> blood that hardly moves (surgery, bed rest, a long flight), an injured vein wall, or blood that clots too easily (cancer, estrogen, pregnancy, inherited traits). Often two of the three come together.<br><b>At the bedside:</b> one leg that is swollen, warm or sore. About as often there is no sign at all.'},
    {t: 'It breaks loose and travels', d: '<b>What you see:</b> the clot has gone up the large vein, through the right atrium and right ventricle, and is stuck where the lung artery divides.<br><b>Why there:</b> all blood from the body has to pass the lungs before it reaches the left heart. The arteries get narrower with each branch, so they catch the clot like a filter.<br><b>What size means:</b> a small clot reaches the edge of the lung and causes sharp pain with each breath. A large one blocks a main branch.'},
    {t: 'Air without blood', d: '<b>What you see:</b> the gray part of the lung still gets air, but no blood passes.<br><b>Why oxygen falls:</b> the breaths that go there are wasted. This is <b>dead space</b>. All the blood now rushes through the rest of the lung, too fast to pick up a full load.<br><b>At the bedside:</b> sudden breathlessness, a fast pulse and a chest that sounds clear. Carbon dioxide is often low, because the patient breathes fast. A normal X-ray in someone this breathless should make you think of a clot.'},
    {t: 'The right ventricle gives out', d: '<b>What you see:</b> the right ventricle is swollen and pushes the wall into the left one, which is half empty.<br><b>Why:</b> the right ventricle is thin and built for low pressure. Against a blocked exit it stretches and weakens. Less blood reaches the left side, blood pressure falls, and then the right ventricle gets too little blood itself. That circle is what kills.<br><b>At the bedside:</b> low blood pressure, fainting, full neck veins, raised troponin, and a large right heart on ultrasound.'}],
  tx: {on: 'Blood thinner; dissolve or remove the clot in shock', d: 'A <b>blood thinner</b> (heparin or a tablet such as apixaban) stops the clot from growing, while the body dissolves it over weeks. If the patient is in shock, the clot has to go now: a <b>clot-dissolving drug</b>, or removal through a catheter or by surgery. Norepinephrine keeps the blood pressure up so the right ventricle is fed. Large amounts of fluid only stretch it more.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#14101a', '#050407');
    const go = G.on(1), jam = G.on(2) * (1 - G.tx * .85), rv = G.on(3) * (1 - G.tx * .85), beat = G.pulse(1.2 + G.on(2) * .5);
    { const L = (x0, x1, t) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -20, x1 - x0, 640); ctx.clip(); G.art('lungs', 410, 262, 560, {tint: t}); ctx.restore(); }; L(0, 410, null); L(410, 760, ['#4a5a80', .55 * jam]); } if (jam > .02) G.label(620, 330, 'Air but no blood', 860, 250, {fs: 13, col: '#b8c8e8', a: jam});
    // leg vein and vena cava
    const path = [[120, 590], [150, 490], [250, 470], [340, 470], [352, 400]]; G.pipe(path, 15, '#6a72b8', '#23245e');
    // pulmonary arteries
    const tr = [[425, 330], [425, 235], [405, 175]]; const rt = [[405, 190], [500, 165], [570, 190], [640, 250]], lf = [[405, 190], [300, 165], [240, 200], [180, 260]];
    const PA = (P, r) => G.pipe(P, r, '#7a84d8', '#2a2c78'); for (const P of [[[640, 250], [660, 300], [650, 360]], [[640, 250], [690, 280], [720, 330]], [[180, 260], [160, 310], [170, 370]], [[180, 260], [130, 290], [100, 340]], [[650, 90], [668, 60]], [[190, 80], [178, 52]]]) PA(P, 6); PA([[570, 190], [610, 130], [650, 90]], 9); PA([[240, 200], [205, 130], [190, 80]], 9); PA(rt, 15); PA(lf, 15); PA(tr, 19);
    // heart
    const at = G.fourch(440, 425, .74, {sq: beat * .8, rv, sep: rv, press: 0}); G.label(...at('rv'), rv > .3 ? 'Stretched right ventricle' : 'Right ventricle', 220, 575, {fs: 13, col: rv > .3 ? '#ffb0a0' : undefined}); G.label(...at('lv'), rv > .3 ? 'Left ventricle squeezed, half empty' : 'Left ventricle', 660, 575, {fs: 13});
    // blood
    G.flow(10, 2, u => G.along(path, u), .16, (x, y, i) => G.rbc(x, y, 8, i, '#7a4aa8')); const f = 1 - rv * .5;
    G.flow(12, 5, u => G.along([[425, 330], [425, 235], [405, 185], [300, 165], [240, 200], [180, 260]], u), .26 * f, (x, y, i) => G.rbc(x, y, 8, i, '#7a4aa8')); G.flow(12, 7, u => G.along([[425, 330], [425, 235], [405, 185], [500, 165], [570, 190], [640, 250]], u), .26 * f, (x, y, i, u) => { if (jam < .3 || u < .62) G.rbc(x, y, 8, i, '#7a4aa8'); });
    // clot: in the vein, on its way, then jammed
    const clot = (x, y, k, a) => { if (a < .03 || k < .05) return; ctx.save(); ctx.globalAlpha *= a; G.clot(x, y, 32 * k, 17 * k, 1, 2); ctx.restore(); };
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
    {t: 'A clean air sac', d: '<b>What you see:</b> an air sac with one guard cell, the <b>macrophage</b>, and a capillary below it. Oxygen crosses easily.<br><b>Why it stays clean:</b> the nose, the cough and the moving hairs in the airways stop most germs. The macrophage eats the few that get this far.<br><b>Why it matters:</b> pneumonia begins when these defenses are weak or when too many germs arrive at once.'},
    {t: 'Germs get past the guards', d: '<b>What you see:</b> bacteria (green pairs) multiply in the sac.<br><b>Why now:</b> a cold or flu has damaged the hairs, food or stomach fluid went down the wrong way, the patient smokes, or a breathing tube bypasses the cough. The macrophage is overwhelmed and sends chemical alarm signals.<br><b>At the bedside:</b> these signals reach the brain and raise the temperature. Fever, shivering and tiredness can come before the cough. Older people may only be confused.'},
    {t: 'The sac fills', d: '<b>What you see:</b> yellow fluid with fibrin threads and many <b>neutrophils</b> fills the sac, and the air is gone.<br><b>Why:</b> the alarm signals open the capillaries so that white cells can get out. Water and protein come with them.<br><b>At the bedside:</b> this part of the lung is now solid. It sounds dull when you tap, you hear crackles or harsh breath sounds, the sputum is thick, and the X-ray shows a white area.'},
    {t: 'Blood passes without oxygen', d: '<b>What you see:</b> the blood below leaves as dark as it came.<br><b>Why:</b> there is no air in this sac to take oxygen from. This is a <b>shunt</b>. The dark blood mixes with blood from healthy parts and lowers the saturation of all of it. Extra oxygen helps only partly, because it cannot reach a full sac.<br><b>Watch for sepsis:</b> fast breathing, confusion, low blood pressure or little urine means that the whole body is reacting.'}],
  tx: {on: 'Antibiotics, oxygen and time', d: 'The right <b>antibiotic</b>, given early, kills the bacteria. Then macrophages clear the debris, and the wall usually heals without a scar. Fever and pulse should settle in 2 to 3 days. If they do not, think of a different germ, a pocket of pus or another diagnosis. The X-ray is slow and may need weeks to clear. Lying with the <b>good lung down</b> sends more blood to the part that has air.', at: 1},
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
