// Vessel close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'dvt-pe', sim: 'vascular', lv: 'Tissue', title: 'Deep vein clot: how it forms and breaks off', zout: 'pe-organ',
  kw: /dvt|deep vein|thromb|embol|\bpe\b|pulmonary embol|heparin|enoxaparin|apixaban|rivaroxaban|warfarin|virchow|clot|coag/i,
  steps: [
    {t: 'Leg vein with a valve', d: 'Calf muscles squeeze the deep veins and one-way <b>valves</b> keep blood moving toward the heart. Behind each valve cusp there is a small pocket where blood swirls slowly.'},
    {t: "Virchow's triad", d: 'Clots form with <b>stasis</b> (bed rest, a long flight, a cast), <b>endothelial injury</b> (surgery, trauma, a line) and <b>hypercoagulability</b> (cancer, pregnancy, oestrogen, inherited thrombophilia). Platelets and red cells collect in the valve pocket.'},
    {t: 'The clot grows', d: 'Thrombin turns fibrinogen into <b>fibrin</b>, trapping red cells: a red, fibrin-rich venous clot. It grows along the vein toward the heart. The leg swells and aches.'},
    {t: 'A piece breaks off', d: 'The loose tail of the clot breaks away (an <b>embolus</b>) and travels up the inferior vena cava, through the right atrium and ventricle, into the pulmonary arteries.'}],
  tx: {on: 'Start anticoagulation', d: 'Heparin boosts antithrombin, which switches off thrombin and factor Xa; enoxaparin, apixaban and rivaroxaban mainly block Xa. They stop the clot growing and new clot forming, and the body\'s own plasmin slowly dissolves the existing one over weeks. Anticoagulants do not dissolve the clot themselves.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14101a', '#050407');
    const tri = G.on(1), grow = G.on(2) * (1 - G.tx * .6), emb = G.on(3) * (1 - G.tx);
    const y = 300; G.tube(0, 1000, y, 140, {wall: '#5a6ab8', lum: '#2a0c1e', wt: 22});
    // valve cusps
    ctx.fillStyle = '#a8b4e8'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(420, y + s * 140); ctx.quadraticCurveTo(520, y + s * 90, 600, y + s * 18); ctx.quadraticCurveTo(470, y + s * 70, 450, y + s * 140); ctx.fill(); }
    G.label(560, y - 50, 'Valve cusp', 560, 110, {fs: 13});
    // flow
    const sp = .18 * (1 - tri * .4);
    G.flow(36, 1, (u, i) => [u * 1050 - 25, y + ((i * 41) % 200 - 100) * (1 - .8 * Math.exp(-(((u * 1000 - 560) / 90) ** 2)))], sp, (x, yy, i) => G.rbc(x, yy, 12, i, '#7a1a3a'));
    // pocket swirl
    G.flow(8, 4, (u, i) => [470 + Math.cos(u * G.TAU + i) * 30, y + 105 + Math.sin(u * G.TAU + i) * 18], .2, (x, yy, i) => G.rbc(x, yy, 11, i, '#7a1a3a', tri));
    // clot
    const cl = tri * .35 + grow * .65;
    if (cl > .03) { ctx.save(); ctx.fillStyle = '#5a0a1a'; ctx.beginPath(); ctx.ellipse(480 + cl * 120, y + 100 - cl * 30, 40 + cl * 180, 26 + cl * 30, -.1, 0, G.TAU); ctx.fill();
      ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 1.5; ctx.globalAlpha = .8; for (let i = 0; i < 24 * cl; i++) { ctx.beginPath(); const x0 = 450 + hash(i) * 330 * cl; ctx.moveTo(x0, y + 70 + hash(i + 1) * 60); ctx.lineTo(x0 + 40, y + 70 + hash(i + 2) * 60); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 10 * cl; i++) G.platelet(460 + hash(i + 3) * 200 * cl, y + 80 + hash(i + 4) * 40, 6, 1);
      G.label(520, y + 110, 'Clot in the valve pocket', 300, 540, {fs: 13}); }
    if (emb > .02) { const u = (G.t * .25) % 1, ex = 700 + u * 340; ctx.save(); ctx.globalAlpha = emb; ctx.fillStyle = '#5a0a1a'; ctx.beginPath(); ctx.ellipse(ex, y + 20 - u * 20, 60, 24, 0, 0, G.TAU); ctx.fill(); ctx.restore();
      G.label(Math.min(ex, 900), y + 20, 'Embolus heading to the lungs', 800, 90, {fs: 13, col: '#ffb0a0', a: emb}); }
    if (G.tx > .05) { G.swarm(14, 7, 200, y - 120, 600, 240, (x, yy) => G.dot(x, yy, 5, '#7af0a0', 8, G.tx)); G.label(300, y - 100, 'Heparin + antithrombin', 200, 60, {fs: 13, col: '#7af0a0', a: G.tx}); }
    G.text(80, 560, 'Muscle pump / blood flow →', {al: 'left', fs: 13, col: '#9fb3c2'});
  }});
S.push({id: 'pe-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: a pulmonary embolus strains the right heart', zin: 'dvt-pe',
  kw: /\bpe\b|pulmonary embol|massive|submassive|rv strain|right heart|tpa|alteplase|catheter.?direct|obstructive shock/i,
  steps: [
    {t: 'Normal circulation', d: 'The thin-walled <b>right ventricle</b> pumps into the low-pressure pulmonary arteries (mean ~15 mmHg). It is built for volume, not pressure.'},
    {t: 'The embolus lodges', d: 'The clot jams in the pulmonary artery. Lung beyond it is ventilated but not perfused (<b>dead space</b>), and the remaining lung is over-perfused: V/Q mismatch → hypoxia, tachypnoea, tachycardia.'},
    {t: 'Right ventricle dilates', d: 'Pulmonary pressure rises. The RV stretches, its wall tension and oxygen demand rise, and the septum bows into the left ventricle (D-sign on echo). Troponin and BNP rise.'},
    {t: 'Obstructive shock', d: 'The squashed LV cannot fill, so cardiac output and blood pressure fall; the RV gets less coronary flow and fails further. This is <b>massive PE</b> (systolic BP < 90).'}],
  tx: {on: 'Thrombolysis / thrombectomy', d: 'In massive PE, systemic alteplase (or catheter-directed lysis or embolectomy) breaks up the clot so the RV can empty again. Give oxygen, small fluid boluses only (an over-stretched RV fails faster), and norepinephrine to protect coronary perfusion.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14101a', '#050407');
    const lod = G.on(1) * (1 - G.tx), dil = G.on(2) * (1 - G.tx * .8), shock = G.on(3) * (1 - G.tx);
    const beat = (G.t * (1.1 + dil * .5)) % 1, sq = beat < .35 ? Math.sin(beat / .35 * Math.PI) : 0;
    const cx = 380, cy = 360;
    ctx.fillStyle = '#7a2a32'; ctx.beginPath(); ctx.ellipse(cx, cy, 210 + dil * 30, 180, 0, 0, G.TAU); ctx.fill();
    const rv = 1 + dil * .6 - sq * .2 * (1 - dil * .6); ctx.fillStyle = '#3a4a9a'; ctx.beginPath(); ctx.ellipse(cx - 90 - dil * 20, cy + 10, 70 * rv, 120 * Math.min(1.2, rv), .1, 0, G.TAU); ctx.fill();
    const lv = 1 - dil * .35 - sq * .25; ctx.fillStyle = '#b8202a'; ctx.beginPath(); ctx.ellipse(cx + 90, cy + 10, 60 * lv, 120 * lv, -.1, 0, G.TAU); ctx.fill();
    G.label(cx - 90, cy + 10, dil > .3 ? 'Dilated right ventricle' : 'Right ventricle', 120, 560, {fs: 13}); G.label(cx + 90, cy + 10, dil > .3 ? 'Squashed left ventricle' : 'Left ventricle', 560, 560, {fs: 13});
    // PA tree
    ctx.strokeStyle = '#4a5ac0'; ctx.lineCap = 'round';
    const br = (x1, y1, x2, y2, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    br(cx - 60, cy - 120, cx - 20, cy - 250, 40); br(cx - 20, cy - 250, cx - 240, cy - 280, 28); br(cx - 20, cy - 250, cx + 260, cy - 270, 28);
    for (let i = 0; i < 4; i++) { br(cx - 240, cy - 280, cx - 330 - i * 20, cy - 330 + i * 40, 12); br(cx + 260, cy - 270, cx + 360 + i * 20, cy - 320 + i * 40, 12); }
    // lungs perfusion
    for (const [x, side] of [[cx - 380, -1], [cx + 440, 1]]) { const perf = side > 0 ? 1 - lod * .85 : 1; ctx.fillStyle = G.rgba(G.mix('#606a80', '#e890a0', perf), .5); ctx.beginPath(); ctx.ellipse(x, cy - 260, 90, 140, 0, 0, G.TAU); ctx.fill(); }
    G.label(cx + 440, cy - 260, lod > .3 ? 'Ventilated, not perfused' : 'Left lung', 860, 60, {fs: 13});
    // clot
    if (lod > .02) { ctx.save(); ctx.globalAlpha = lod; ctx.fillStyle = '#4a0812'; ctx.beginPath(); ctx.ellipse(cx + 150, cy - 260, 70, 20, -.05, 0, G.TAU); ctx.fill(); ctx.restore(); G.label(cx + 150, cy - 260, 'Saddle / main PA clot', cx + 120, cy - 330, {fs: 13, col: '#ffb0a0', a: lod}); }
    G.flow(14, 2, u => [cx - 60 + u * 40, cy - 120 - u * 130], .4 * (1 - lod * .7), (x, y) => G.rbc(x, y, 9, 0, '#5a2a6a'));
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 380, 225, 200);
    const sbp = Math.round(124 - shock * 50 - dil * 8), hr = Math.round(80 + lod * 30 + shock * 15), sp = Math.round(97 - lod * 6 - shock * 4);
    G.text(775, 410, 'BP ' + sbp + '/' + Math.round(sbp * .6), {al: 'left', fs: 19, col: sbp < 90 ? '#ff6060' : '#5fe08a'}); G.text(775, 445, 'HR ' + hr, {al: 'left', fs: 19, col: hr > 100 ? '#ffb03a' : '#5fe08a'});
    G.text(775, 480, 'SpO₂ ' + sp + '%', {al: 'left', fs: 19, col: sp < 92 ? '#ffb03a' : '#5fe08a'}); G.text(775, 515, 'PA mean ' + Math.round(15 + lod * 15 + dil * 10) + ' mmHg', {al: 'left', fs: 16});
    G.text(775, 548, 'RV:LV ' + (0.7 + dil * .6).toFixed(1), {al: 'left', fs: 16, col: dil > .3 ? '#ffb03a' : '#cfdbe4'});
  }});
S.push({id: 'sepsis-endo', sim: 'vascular', lv: 'Cell', title: 'Septic shock at the vessel wall', zout: null,
  kw: /sepsis|septic|distributive|vasopleg|norepinephrine|vasopressin|lactate|capillary leak|anaphyla|shock/i,
  steps: [
    {t: 'Healthy arteriole', d: 'Endothelial cells are coated with a sugary <b>glycocalyx</b>, sealed together, and wrapped by smooth muscle that keeps vascular tone. Plasma stays inside the vessel.'},
    {t: 'Bacteria trigger alarm', d: 'Bacterial products (e.g. endotoxin) bind immune receptors. Macrophages and neutrophils release cytokines (TNF-α, IL-1, IL-6). The response, not the bug, does most of the damage.'},
    {t: 'Vessels relax: blood pressure falls', d: 'Inducible <b>nitric oxide</b> synthase floods the wall with NO, smooth muscle relaxes and stops responding to catecholamines (vasoplegia). Systemic vascular resistance falls and MAP drops.'},
    {t: 'Capillaries leak and clot', d: 'The glycocalyx sheds and junctions open, so plasma leaks into tissues (oedema, low circulating volume). Microclots form (DIC). Cells get less oxygen and make <b>lactate</b>.'}],
  tx: {on: 'Antibiotics, fluids, norepinephrine', d: 'Early antibiotics and source control remove the trigger. A crystalloid bolus (about 30 mL/kg for hypotension or lactate ≥ 4) refills the leaky circulation. Norepinephrine acts on α₁ receptors to tighten the smooth muscle and raise MAP to ≥ 65; vasopressin is added when the dose climbs, and hydrocortisone for refractory shock.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#180e14', '#060305');
    const alarm = G.on(1), dil = G.on(2) * (1 - G.tx * .8), leak = G.on(3) * (1 - G.tx * .5);
    const y = 280, r = 110 + dil * 50;
    // smooth muscle
    for (const s of [-1, 1]) for (let i = 0; i < 14; i++) G.cell(40 + i * 70, y + s * (r + 52), 34, 14 - dil * 4, {fill: G.mix('#c05060', '#d88890', dil), edge: '#803040', nr: .3, seed: i + s});
    G.label(500, y - r - 52, dil > .3 ? 'Relaxed smooth muscle (NO)' : 'Smooth muscle keeping tone', 500, 40, {fs: 13});
    // endothelium
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const gap = leak * 18; G.cell(50 + i * 100, y + s * (r + 16), 46 - gap / 2, 12, {fill: '#f0b8c0', edge: '#b06070', nr: .35, seed: i * s});
      if ((1 - leak) > .05) for (let k = 0; k < 6; k++) { ctx.strokeStyle = G.rgba('#9af0d0', .8 * (1 - leak)); ctx.lineWidth = 2; ctx.beginPath(); const x = 20 + i * 100 + k * 12, yy = y + s * (r + 4); ctx.moveTo(x, yy); ctx.lineTo(x + Math.sin(G.t * 2 + k) * 3, yy - s * 12); ctx.stroke(); } }
    G.label(260, y + r + 4, 'Glycocalyx', 160, 470, {fs: 13, a: 1 - leak * .7});
    ctx.fillStyle = '#3a0c14'; ctx.fillRect(0, y - r + 4, 1000, 2 * r - 8);
    G.flow(28, 2, (u, i) => [u * 1050 - 25, y + ((i * 37) % (2 * r - 40)) - r + 20], .25 * (1 - dil * .4), (x, yy, i) => G.rbc(x, yy, 12, i));
    if (alarm > .05) { G.swarm(10, 5, 100, y - 60, 800, 120, (x, yy, i) => i % 3 ? G.dot(x, yy, 5, '#c0ff60', 6, alarm) : G.wbc(x, yy, 18, alarm)); G.label(150, y - 40, 'Cytokines + neutrophils', 150, 130, {fs: 13, col: '#d0ff90', a: alarm}); }
    if (dil > .05) G.swarm(16, 9, 20, y - r - 90, 960, 40, (x, yy) => G.ion(x, yy, 'NO', '#ffa060', 9, dil * .9));
    if (leak > .05) { G.flow(16, 13, (u, i) => [80 + i * 58, y + (i % 2 ? 1 : -1) * (r - 10 + u * 120)], .4, (x, yy) => G.dot(x, yy, 4, '#f0e070', 5, leak)); G.label(700, y + r + 80, 'Plasma leaking into tissue', 750, 560, {fs: 13, col: '#ffe090', a: leak});
      for (let i = 0; i < 3; i++) { const x = 300 + i * 220; for (let k = 0; k < 6; k++) G.platelet(x + hash(k + i) * 30, y - 20 + hash(k * 2 + i) * 40, 6, 1, leak); } }
    if (G.tx > .05) G.swarm(12, 21, 20, y - r - 80, 960, 30, (x, yy) => G.ion(x, yy, 'NE', '#7af0a0', 10, G.tx));
    const map = Math.round(82 - dil * 28 - leak * 6 + G.tx * 12), lac = (1 + leak * 4 * (1 - G.tx * .5)).toFixed(1);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 512, 190, 80); G.text(35, 537, 'MAP ' + map + ' mmHg', {al: 'left', fs: 18, col: map < 65 ? '#ff6060' : '#5fe08a'}); G.text(35, 570, 'Lactate ' + lac, {al: 'left', fs: 17, col: lac > 2 ? '#ffb03a' : '#5fe08a'});
  }});
})();
