// Vessel close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'dvt-pe', sim: 'vascular', lv: 'Tissue', title: 'Deep vein clot: how it forms and breaks off', zout: 'pe-organ',
  kw: /dvt|deep vein|thromb|embol|\bpe\b|pulmonary embol|heparin|enoxaparin|apixaban|rivaroxaban|warfarin|virchow|clot|coag/i,
  steps: [
    {t: 'Leg vein with a valve', d: 'Calf muscles squeeze the deep veins and one-way <b>valves</b> keep blood moving toward the heart. Behind each valve cusp there is a small pocket where blood swirls slowly.'},
    {t: "Virchow's triad", d: 'Clots form with <b>stasis</b> (bed rest, a long flight, a cast), <b>endothelial injury</b> (surgery, trauma, a line) and <b>hypercoagulability</b> (cancer, pregnancy, estrogen, inherited thrombophilia). Platelets and red cells collect in the valve pocket.'},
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
    {t: 'The embolus lodges', d: 'The clot jams in the pulmonary artery. Lung beyond it is ventilated but not perfused (<b>dead space</b>), and the remaining lung is over-perfused: V/Q mismatch → hypoxia, tachypnea, tachycardia.'},
    {t: 'Right ventricle dilates', d: 'Pulmonary pressure rises. The RV stretches, its wall tension and oxygen demand rise, and the septum bows into the left ventricle (D-sign on echo). Troponin and BNP rise.'},
    {t: 'Obstructive shock', d: 'The squashed LV cannot fill, so cardiac output and blood pressure fall; the RV gets less coronary flow and fails further. This is <b>massive PE</b> (systolic BP < 90).'}],
  tx: {on: 'Thrombolysis / thrombectomy', d: 'In massive PE, systemic alteplase breaks up the clot so the RV can empty again. After recent surgery, stroke or bleeding, a catheter or surgical embolectomy is safer. Give oxygen, small fluid boluses only (an over-stretched RV fails faster), and norepinephrine to protect coronary perfusion.', at: 1},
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
    {t: 'Capillaries leak and clot', d: 'The glycocalyx sheds and junctions open, so plasma leaks into tissues (edema, low circulating volume). Microclots form (DIC). Cells get less oxygen and make <b>lactate</b>.'}],
  tx: {on: 'Antibiotics, fluids, norepinephrine', d: 'Early antibiotics and source control remove the trigger. A crystalloid bolus (at least 30 mL/kg over 3 hours when perfusion is poor) refills the leaky circulation. Norepinephrine acts on α₁ receptors to tighten the smooth muscle and raise MAP to 65 (60 to 65 at first from age 65); vasopressin is added when the dose climbs, and hydrocortisone while a vasopressor is needed.', at: 2},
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

// ---------------- 2026-12-19: nine more detailed scenes ----------------
const wall = (G, y, h, cols, labels, x0 = 0, x1 = 1000) => { // horizontal artery wall layers from y downwards (or upwards if h < 0)
  const {ctx} = G; let yy = y;
  cols.forEach((c, i) => { const hh = h[i]; ctx.fillStyle = c; ctx.fillRect(x0, Math.min(yy, yy + hh), x1 - x0, Math.abs(hh)); yy += hh; });
};
S.push({id: 'athero', sim: 'vascular', lv: 'Cell', title: 'Atherosclerosis: how a plaque is built', zout: 'plaque-rupture',
  kw: /atheroscl|plaque|stenos|claudic|\bpad\b|carotid|statin|cholesterol|ldl|peripheral arter|leriche|renal artery sten|mesenteric isch|chronic mesent/i,
  steps: [
    {t: 'Healthy artery wall', d: 'A single layer of <b>endothelium</b> lines the lumen over the thin intima; the <b>internal elastic lamina</b> separates it from the muscular <b>media</b>. Healthy endothelium makes nitric oxide, which keeps the wall relaxed and non-sticky.'},
    {t: 'LDL gets in and is oxidized', d: 'Where flow is disturbed (branch points, the carotid bulb) the endothelium is stressed. <b>LDL cholesterol</b> slips through, sticks to the matrix and is oxidized. Smoking, high blood pressure and diabetes speed this up.'},
    {t: 'Monocytes become foam cells', d: 'The endothelium puts out adhesion molecules (VCAM-1). <b>Monocytes</b> roll, stick, crawl in and become macrophages that swallow oxidized LDL through scavenger receptors, filling up with fat: <b>foam cells</b>, the fatty streak.'},
    {t: 'Fibrous cap and necrotic core', d: 'Foam cells die and spill lipid into a soft <b>necrotic core</b>. Smooth muscle cells migrate up from the media and lay down collagen: the <b>fibrous cap</b>. The plaque grows inward and narrows the lumen; the artery first remodels outward to hide it.'},
    {t: 'A narrowed artery', d: 'Once the lumen is narrowed by about 70%, flow falls when demand rises: angina or claudication on exertion. Plaques with a thick cap are stable; thin caps over big lipid cores are the ones that rupture.'}],
  tx: {on: 'Statin, stop smoking, BP control', d: 'A high-intensity statin lowers LDL by about 50%, shrinks the lipid core, calms macrophages and thickens the fibrous cap, turning a vulnerable plaque into a stable one. Stopping smoking and controlling blood pressure and glucose protect the endothelium. Aspirin stops platelets sticking if the cap cracks.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#170c10', '#060304');
    const ldl = G.on(1), foam = G.on(2), cap = G.on(3), nar = G.on(4), tx = G.tx;
    const grow = (cap * .55 + nar * .45) * (1 - tx * .25), top = 150 - grow * 70;
    // lumen and blood
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, 0, 1000, 210);
    G.flow(22, 3, (u, i) => [u * 1050 - 25, 30 + ((i * 29) % 150) * (1 - grow * .35 * Math.exp(-(((u * 1000 - 500) / 260) ** 2)))], .22, (x, y, i) => G.rbc(x, y, 12, i));
    // media + IEL
    wall(G, 330, [14, 130, 60], ['#e8d6a8', '#b8454f', '#e2c4b0']);
    for (let i = 0; i < 16; i++) G.cell(30 + i * 62, 410, 30, 12, {fill: '#c05a64', edge: '#7a2a34', nr: .3, seed: i});
    G.label(80, 337, 'Internal elastic lamina', 140, 312, {fs: 12}); G.label(900, 410, 'Media (smooth muscle)', 860, 470, {fs: 12}); G.label(900, 545, 'Adventitia', 900, 560, {fs: 12});
    // intima / plaque body
    ctx.fillStyle = '#e7c9b8'; ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(0, 210);
    for (let x = 0; x <= 1000; x += 20) { const b = Math.exp(-(((x - 500) / 260) ** 2)); ctx.lineTo(x, 210 - b * grow * 140); }
    ctx.lineTo(1000, 330); ctx.closePath(); ctx.fill();
    // necrotic core
    if (cap > .02) { ctx.save(); ctx.globalAlpha = cap; const core = (1 - tx * .45); ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.ellipse(500, 270 - grow * 40, 190 * core, 50 * core, 0, 0, G.TAU); ctx.fill();
      for (let i = 0; i < 26 * core; i++) { ctx.fillStyle = '#f4e8b0'; ctx.fillRect(360 + hash(i) * 280 * core + (1 - core) * 140, 245 - grow * 40 + hash(i + 7) * 40 * core, 12, 3); }
      ctx.restore(); G.label(500, 270 - grow * 40, 'Necrotic lipid core (cholesterol crystals)', 640, 300, {fs: 12, a: cap}); }
    // fibrous cap
    if (cap > .02) { const th = 8 + tx * 14; ctx.save(); ctx.globalAlpha = cap; ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = th; ctx.beginPath();
      for (let x = 260; x <= 740; x += 10) { const b = Math.exp(-(((x - 500) / 260) ** 2)); x === 260 ? ctx.moveTo(x, 214 - b * grow * 140) : ctx.lineTo(x, 214 - b * grow * 140); } ctx.stroke(); ctx.restore();
      G.label(400, 214 - .86 * grow * 140, tx > .3 ? 'Thick, stable fibrous cap' : 'Fibrous cap (collagen)', 230, 120 - grow * 30, {fs: 13, a: cap});
      for (let i = 0; i < 5; i++) G.cell(380 + i * 60, 215 - grow * 105 + (i % 2) * 8, 22, 8, {fill: '#c87880', edge: '#7a3a44', nr: .3, alpha: cap, seed: i + 40}); }
    // endothelium
    for (let i = 0; i < 14; i++) { const x = 35 + i * 72, b = Math.exp(-(((x - 500) / 260) ** 2)); G.cell(x, 206 - b * grow * 140, 32, 7, {fill: G.mix('#f0b8c0', '#d090a0', ldl * (1 - tx)), edge: '#a05060', nr: .3, seed: i + 9}); }
    // LDL particles entering
    if (ldl > .02) { G.flow(18, 6, (u, i) => [260 + i * 26, 120 + u * 160], .12, (x, y, i, u) => G.dot(x, y, 7, u > .55 ? '#c8a020' : '#f0d050', 3, ldl * (1 - tx * .7)));
      G.label(300, 120, 'LDL', 280, 90, {fs: 13, col: '#ffe080', a: ldl * (1 - tx * .7)}); G.label(330, 285, 'Oxidized LDL', 230, 300, {fs: 12, col: '#ffe080', a: ldl * (1 - cap)}); }
    // monocytes rolling in -> foam cells
    if (foam > .02) { const u = (G.t * .18) % 1; G.wbc(80 + u * 280, 175 + Math.sin(u * 9) * 4, 18, foam * (1 - cap * .6), '#d8d0f0');
      G.label(150, 175, 'Monocyte sticks and crawls in', 170, 60, {fs: 12, a: foam * (1 - cap * .6)});
      for (let i = 0; i < 7; i++) { const x = 360 + i * 46, y = 262 + (i % 2) * 22 - grow * 40; G.cell(x, y, 20, 17, {fill: '#f2dca0', edge: '#b09040', nr: .22, alpha: foam * (1 - tx * .5), seed: i + 20}); for (let k = 0; k < 5; k++) G.dot(x - 8 + hash(i * 5 + k) * 16, y - 6 + hash(i * 7 + k) * 12, 3.5, '#fff6c8', 0, foam); }
      G.label(620, 285 - grow * 40, 'Foam cells (fat-filled macrophages)', 760, 250, {fs: 12, a: foam * (1 - cap * .5)}); }
    // stenosis meter
    const st = Math.round(grow * 72);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 20, 200, 60); G.text(35, 42, 'Narrowing ' + st + '%', {al: 'left', fs: 17, col: st > 69 ? '#ff7060' : st > 40 ? '#ffb03a' : '#5fe08a'}); G.text(35, 66, tx > .3 ? 'LDL target < 55 mg/dL' : 'Flow ' + (st > 69 ? 'limited on exertion' : 'normal at rest'), {al: 'left', fs: 13});
  }});
S.push({id: 'plaque-rupture', sim: 'vascular', lv: 'Tissue', title: 'Plaque rupture: from a crack to a blocked artery', zin: 'athero', zout: null,
  kw: /rupture|thromb|occlusion|acute limb|ali\b|stroke|mca|embolus|stemi|acute coronary|aspirin|clopidogrel|platelet|stent|antiplatelet|blue toe|cholesterol embol/i,
  steps: [
    {t: 'Vulnerable plaque', d: 'A large lipid core under a <b>thin fibrous cap</b> (under 65 micrometers), full of inflammatory macrophages that release enzymes (matrix metalloproteinases) that digest the collagen.'},
    {t: 'The cap cracks', d: 'A surge in blood pressure or heart rate (morning, exertion, emotion) splits the weakened shoulder of the cap. The core is exposed to blood: <b>tissue factor</b> and collagen are the strongest clotting triggers in the body.'},
    {t: 'Platelets stick and clump', d: 'Platelets <b>adhere</b> to collagen through von Willebrand factor (GP Ib), <b>activate</b> and release ADP and thromboxane A₂, then <b>aggregate</b> by linking fibrinogen bridges across GP IIb/IIIa: a white platelet plug.'},
    {t: 'Thrombin and fibrin', d: 'Tissue factor starts the clotting cascade: <b>thrombin</b> turns fibrinogen into fibrin strands that trap red cells. The clot can block the artery completely (infarction) or break off downstream (embolism, blue toes, stroke).'}],
  tx: {on: 'Antiplatelets, heparin, open the artery', d: 'Aspirin blocks thromboxane A₂; clopidogrel or ticagrelor blocks the platelet ADP receptor (P2Y12); heparin stops thrombin. In an acute occlusion the artery is opened with thrombolysis, thrombectomy or a stent, which holds the plaque against the wall.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#170c10', '#060304');
    const crack = G.on(1), plt = G.on(2), fib = G.on(3), tx = G.tx;
    const occ = (plt * .35 + fib * .55) * (1 - tx * .85);
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, 0, 1000, 330);
    // blood flow slows as it occludes
    G.flow(26, 5, (u, i) => [u * 1050 - 25, 40 + ((i * 31) % 230) * (1 - .6 * occ * Math.exp(-(((u * 1000 - 520) / 140) ** 2)))], .24 * (1 - occ * .85), (x, y, i) => G.rbc(x, y, 12, i));
    // plaque
    ctx.fillStyle = '#e7c9b8'; ctx.beginPath(); ctx.moveTo(0, 600); ctx.lineTo(0, 470); for (let x = 0; x <= 1000; x += 20) ctx.lineTo(x, 470 - 140 * Math.exp(-(((x - 500) / 230) ** 2))); ctx.lineTo(1000, 600); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8b040'; ctx.beginPath(); ctx.ellipse(500, 410, 170, 55, 0, 0, G.TAU); ctx.fill();
    for (let i = 0; i < 30; i++) { ctx.fillStyle = '#f4e8b0'; ctx.fillRect(360 + hash(i) * 280, 380 + hash(i + 7) * 55, 12, 3); }
    for (let i = 0; i < 6; i++) G.wbc(380 + i * 48, 440 + (i % 2) * 14, 13, 1, '#d8d0f0');
    G.label(560, 430, 'Lipid core + macrophages', 760, 470, {fs: 12});
    // thin cap with a crack
    ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 300; x <= 700; x += 10) { if (crack > .1 && x > 440 && x < 470) { ctx.stroke(); ctx.beginPath(); continue; } const y = 336 - 140 * Math.exp(-(((x - 500) / 230) ** 2)) + 140; x === 300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    G.label(640, 356, crack > .1 ? 'Torn thin cap' : 'Thin fibrous cap', 760, 380, {fs: 13});
    if (crack > .02) { G.glow(455, 345, 60 * crack, '#ffd060', .55 * crack * (1 - fib)); G.label(455, 345, 'Tissue factor + collagen exposed', 250, 365, {fs: 12, col: '#ffe090', a: crack * (1 - fib * .7)}); }
    // platelets
    if (plt > .02) { const n = Math.round(40 * plt * (1 - tx * .8)); for (let i = 0; i < n; i++) { const a = hash(i) * Math.PI, rr = 20 + hash(i + 3) * (30 + occ * 160); G.platelet(455 + Math.cos(a) * rr * 1.4, 345 - Math.sin(a) * rr, 7, 1, plt); }
      G.label(455, 300 - occ * 120, 'Platelet plug (GP IIb/IIIa + fibrinogen)', 260, 230 - occ * 100, {fs: 12, a: plt * (1 - tx * .7)});
      G.flow(6, 9, u => [u * 455, 120 + u * 200], .25, (x, y) => G.platelet(x, y, 6, 0, plt)); }
    // fibrin mesh and trapped red cells
    if (fib > .02) { ctx.save(); ctx.globalAlpha = fib * (1 - tx * .85); ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 46; i++) { const x = 330 + hash(i) * 260, y = 340 - hash(i + 1) * (40 + occ * 250); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + hash(i + 2) * 60, y - 30 + hash(i + 4) * 60); ctx.stroke(); }
      for (let i = 0; i < 26; i++) G.rbc(340 + hash(i + 9) * 250, 330 - hash(i + 11) * (30 + occ * 240), 11, i, '#9a1420'); ctx.restore();
      G.label(470, 180, 'Fibrin traps red cells: red clot', 620, 120, {fs: 13, col: '#ffb0a0', a: fib * (1 - tx * .8)}); }
    if (tx > .05) { G.swarm(10, 33, 60, 60, 300, 200, (x, y, i) => G.ion(x, y, ['ASA', 'P2Y12', 'Hep'][i % 3], ['#7af0a0', '#80c8ff', '#ffd080'][i % 3], 15, tx)); }
    const fl = Math.round(100 * (1 - occ * .95)); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 20, 160, 56); G.text(35, 48, 'Flow ' + fl + '%', {al: 'left', fs: 20, col: fl < 30 ? '#ff6060' : fl < 70 ? '#ffb03a' : '#5fe08a'});
  }});
S.push({id: 'dissect-wall', sim: 'vascular', lv: 'Tissue', title: 'Cutaway: aortic dissection splits the wall', zout: 'dissect-organ',
  kw: /dissect|intramural|false lumen|tear|marfan|imh|penetrating|ulcer|bpboth|tevar/i,
  steps: [
    {t: 'Three layers of the aortic wall', d: 'The <b>intima</b> (endothelium) lines the lumen; the thick <b>media</b> is layers of elastic lamellae and smooth muscle that stretch with each beat; the <b>adventitia</b> outside holds the vasa vasorum and nerves. Hypertension, age, Marfan syndrome and bicuspid valves weaken the media (cystic medial degeneration).'},
    {t: 'The intimal tear', d: 'A tear in the intima, usually on the outer curve just above the aortic valve or just past the left subclavian, lets high-pressure blood punch into the media.'},
    {t: 'A false lumen forms', d: 'Each heartbeat drives blood along the middle of the media, peeling the layers apart for centimeters in seconds: a <b>false lumen</b> separated from the true lumen by the intimal flap. The outer wall is now thin: it can rupture.'},
    {t: 'Malperfusion', d: 'The pressurized false lumen squeezes the <b>true lumen</b> and can cover or shear off branch arteries: stroke (carotids), paraplegia (spinal arteries), dead bowel (SMA), failing kidneys and cold legs. Backwards it reaches the valve and coronaries (aortic regurgitation, MI, tamponade).'}],
  tx: {on: 'Beta-blocker then vasodilator; repair', d: 'Lowering the heart rate first (esmolol or labetalol to under 60) reduces the force of each ejection (dP/dt) that drives the tear; then a vasodilator brings systolic pressure to 100 to 120. Type A needs emergency surgery; complicated type B gets a stent graft that covers the entry tear, so the false lumen stops filling and clots.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#150b0e', '#050304');
    const tear = G.on(1), fl = G.on(2), mal = G.on(3), tx = G.tx;
    const beat = Math.pow(G.pulse(1.25 * (1 - tx * .4)), 4), gr = fl * (1 - tx * .7);
    const y0 = 220, H = 120;
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, y0 - H, 1000, 2 * H - gr * 70);
    G.flow(24, 4, (u, i) => [u * 1050 - 25, y0 - H + 15 + ((i * 23) % Math.max(40, 2 * H - 30 - gr * 70))], .3 * (1 - tx * .3) * (.6 + beat * .8), (x, y, i) => G.rbc(x, y, 12, i));
    // wall layers below the lumen: intima, media (lamellae), adventitia
    const yi = y0 + H - gr * 70;
    ctx.fillStyle = '#f0d6cc'; ctx.fillRect(0, yi, 1000, 10); G.label(120, yi + 5, 'Intima', 120, yi - 20, {fs: 12});
    const fy = yi + 10, fh = gr * (80 + beat * 14);
    ctx.fillStyle = '#b8454f'; ctx.fillRect(0, fy, 1000, 170);
    ctx.strokeStyle = '#f0c8a0'; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); for (let x = 0; x <= 1000; x += 20) ctx.lineTo(x, fy + 14 + k * 17 + Math.sin(x * .03 + k) * 2); ctx.stroke(); }
    G.label(880, fy + 80, 'Media: elastic lamellae + smooth muscle', 820, fy + 150, {fs: 12});
    ctx.fillStyle = '#e2c4b0'; ctx.fillRect(0, fy + 170, 1000, 60); G.label(880, fy + 200, 'Adventitia', 880, fy + 200, {fs: 12});
    // tear and false lumen
    const tx0 = 300;
    if (tear > .02) { ctx.fillStyle = '#3a0a12'; ctx.fillRect(tx0 - 14 * tear, yi - 2, 28 * tear, 14); G.label(tx0, yi, 'Intimal tear (entry)', tx0 - 120, yi - 60, {fs: 13, col: '#ffd0a0', a: tear}); G.arrow(tx0 - 30, y0, tx0, yi + 30, '#ffd070', 3, tear * (1 - tx)); }
    if (fl > .02) { const len = 650 * fl; ctx.fillStyle = '#5a0a1a'; ctx.beginPath(); ctx.moveTo(tx0, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 + fh, tx0 + len, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 - fh * .25, tx0, fy + 40); ctx.fill();
      G.flow(12, 8, (u, i) => [tx0 + u * len, fy + 40 + Math.sin(u * Math.PI) * fh * (.2 + (i % 4) * .15)], .35 * (1 - tx * .9), (x, y, i) => G.rbc(x, y, 10, i, '#b01a28', gr));
      G.label(tx0 + len * .55, fy + 40 + fh * .4, 'False lumen', tx0 + len * .55, fy + 120, {fs: 14, b: 1, col: '#ffb0a0', a: fl});
      G.label(500, y0 - 40, 'True lumen', 500, y0 - H + 22, {fs: 13}); }
    // branch artery being covered
    if (mal > .02) { const bx = 760; ctx.fillStyle = G.mix('#3a0a12', '#262026', mal * (1 - tx)); ctx.fillRect(bx, y0 - H - 80, 46, 80); ctx.fillStyle = '#b8454f'; ctx.fillRect(bx - 8, y0 - H - 80, 8, 80); ctx.fillRect(bx + 46, y0 - H - 80, 8, 80);
      G.label(bx + 23, y0 - H - 40, mal * (1 - tx) > .4 ? 'Branch cut off: no flow (malperfusion)' : 'Branch artery (e.g. renal, SMA)', 640, 30, {fs: 12, col: mal * (1 - tx) > .4 ? '#ff9080' : '#e8f6fa'});
      if (mal * (1 - tx) < .4) G.flow(5, 12, u => [bx + 23, y0 - H - u * 80], .4, (x, y, i) => G.rbc(x, y, 8, i)); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(150, y0 - H + 6, 380, 2 * H - 20); ctx.restore(); G.label(340, y0 - H + 30, 'Stent graft seals the entry tear', 340, 30, {fs: 13, col: '#c8f0ff', a: tx}); }
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 520, 230, 70); const hr = Math.round(108 - tx * 50), sb = Math.round(176 - tx * 62);
    G.text(35, 545, 'HR ' + hr + '  SBP ' + sb, {al: 'left', fs: 18, col: hr > 60 ? '#ffb03a' : '#5fe08a'}); G.text(35, 574, tx > .5 ? 'Target: HR < 60, SBP 100–120' : 'Shear on the flap: high', {al: 'left', fs: 13});
  }});
S.push({id: 'dissect-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: where a dissection goes (Stanford A and B)', zin: 'dissect-wall',
  kw: /dissect|stanford|debakey|type a|type b|aortic regurg|tamponade|tevar|malperfusion/i,
  steps: [
    {t: 'The thoracic aorta', d: 'The ascending aorta rises from the aortic valve (coronary arteries at its root), the arch gives off the brachiocephalic, left carotid and left subclavian arteries, and the descending aorta runs down beside the spine.'},
    {t: 'Type A: ascending aorta', d: '<b>Stanford A</b> involves the ascending aorta whatever the entry point. It can tear back to the valve (aortic regurgitation), the coronaries (often the right: inferior STEMI) and the pericardium (<b>tamponade</b>). Mortality rises 1 to 2% per hour: emergency surgery.'},
    {t: 'Type B: beyond the left subclavian', d: '<b>Stanford B</b> starts after the left subclavian artery. Uncomplicated type B is treated with blood pressure control; complicated (rupture, malperfusion, uncontrolled pain or BP, fast growth) gets a stent graft (TEVAR).'},
    {t: 'Arm pressures and pulses', d: 'If the flap covers the left subclavian or brachiocephalic trunk, the arm pressures differ by more than 20 mmHg and a pulse is weak: check BP in both arms in every patient with chest pain.'}],
  tx: {on: 'Repair', d: 'Type A: replace the ascending aorta (with the valve or root if needed). Type B complicated: TEVAR covers the entry tear, the false lumen stops filling and the true lumen re-expands.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#120c10', '#050304');
    const A = G.only(1) + G.on(3) * .0, B = G.on(2), arm = G.on(3), tx = G.tx;
    const path = (w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(420, 560); ctx.bezierCurveTo(400, 420, 380, 200, 500, 150); ctx.bezierCurveTo(620, 110, 680, 170, 660, 260); ctx.lineTo(650, 600); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.strokeStyle = '#a83a42'; path(86); ctx.strokeStyle = '#5a0a14'; path(66);
    // branches
    for (const [x1, y1, x2, y2, n] of [[480, 150, 440, 30, 'Brachiocephalic'], [545, 130, 545, 20, 'Left carotid'], [600, 135, 680, 40, 'Left subclavian']]) { ctx.strokeStyle = '#a83a42'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = '#5a0a14'; ctx.lineWidth = 14; ctx.stroke(); G.label(x2, y2 + 10, n, x2 + (x2 < 500 ? -60 : 60), y2 + 20, {fs: 12}); }
    // heart and valve
    G.cell(420, 580, 120, 60, {fill: '#8a2a34', edge: '#5a1a20', nuc: false}); G.label(420, 560, 'Aortic valve and coronaries', 230, 560, {fs: 12});
    // flaps
    const flap = (t0, t1, a) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#f4e8d8'; ctx.lineWidth = 4; ctx.setLineDash([2, 0]); ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const t = t0 + (t1 - t0) * k / 40; const p = pt(t); k ? ctx.lineTo(p[0] + 12, p[1]) : ctx.moveTo(p[0] + 12, p[1]); } ctx.stroke(); ctx.restore(); };
    const pt = t => t < .5 ? bez([420, 560], [400, 420], [380, 200], [500, 150], t * 2) : t < .75 ? bez([500, 150], [620, 110], [680, 170], [660, 260], (t - .5) * 4) : [660 - (t - .75) * 40, 260 + (t - .75) * 4 * 340];
    const bez = (a, b, c, d, t) => [0, 1].map(j => (1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * d[j]);
    if (A > .02) { flap(.1, 1, A * (1 - tx)); G.label(390, 330, 'Type A: flap in the ascending aorta', 200, 300, {fs: 14, b: 1, col: '#ffb0a0', a: A});
      G.glow(420, 590, 90, '#ffd060', .3 * A * (1 - tx)); G.label(470, 600, 'Tamponade, AR, coronary', 700, 580, {fs: 12, col: '#ffd0a0', a: A * (1 - tx)}); }
    if (B > .02) { flap(.66, 1, B * (1 - tx)); G.label(660, 420, 'Type B: starts past the left subclavian', 820, 380, {fs: 14, b: 1, col: '#ffb0a0', a: B}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(640, 180); ctx.lineTo(655, 420); ctx.stroke(); ctx.restore(); G.label(655, 300, B > .5 ? 'TEVAR' : 'Graft replacement', 820, 250, {fs: 13, col: '#c8f0ff', a: tx}); }
    if (arm > .02) { ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 20, 230, 70); G.text(35, 45, 'Right arm 168/94', {al: 'left', fs: 17}); G.text(35, 74, 'Left arm 132/76 (weak)', {al: 'left', fs: 17, col: '#ffb03a', a: arm});
      G.arrow(250, 60, 660, 60, '#ffb03a', 2, arm); }
  }});
S.push({id: 'aaa-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: an abdominal aortic aneurysm grows and ruptures', zout: null,
  kw: /aneurysm|aaa|evar|ruptured|iliac aneur|popliteal aneur|mycotic|pulsatile mass/i,
  steps: [
    {t: 'Normal infrarenal aorta', d: 'About 2 cm wide. Elastin in the media lets it stretch and recoil with each beat; collagen in the adventitia stops it over-stretching.'},
    {t: 'The wall weakens', d: 'Smoking, age and male sex drive inflammation in the wall. Macrophages release <b>matrix metalloproteinases</b> that break down elastin; smooth muscle cells die. The aorta widens: an aneurysm is 3 cm or more.'},
    {t: 'Laplace law: bigger means weaker', d: 'Wall tension = pressure × radius ÷ wall thickness. As the aneurysm widens and the wall thins, tension rises, so it grows faster. Laminated <b>mural thrombus</b> lines the sac.'},
    {t: 'Rupture', d: 'Usually into the left retroperitoneum, where the tissues briefly contain it (back or flank pain, shock, a pulsatile mass). Rupture into the free peritoneum is quickly fatal. Risk climbs steeply above 5.5 cm.'}],
  tx: {on: 'EVAR stent graft', d: 'An endovascular stent graft, passed up from the femoral arteries, lands in normal aorta below the renal arteries and in both iliac arteries. Blood runs through the graft, the sac is depressurized and usually shrinks. Endoleaks (blood still entering the sac) need lifelong scans.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#120c10', '#050304');
    const weak = G.on(1), lap = G.on(2), rup = G.on(3) * (1 - G.tx), tx = G.tx;
    const beat = Math.pow(G.pulse(1.2), 3), D = 1 + weak * .9 + lap * .7, bulge = (D - 1) * (1 + beat * .05);
    const cx = 420, top = 60, bot = 520;
    // renal arteries + iliacs
    ctx.strokeStyle = '#a83a42'; ctx.lineCap = 'round'; ctx.lineWidth = 22; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, 130); ctx.lineTo(cx + s * 170, 110); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx, bot); ctx.lineTo(cx + s * 120, 600); ctx.stroke(); }
    G.label(cx + 170, 110, 'Renal artery', cx + 250, 80, {fs: 12}); G.label(cx + 120, 590, 'Iliac artery', cx + 230, 570, {fs: 12});
    // aorta outline
    const half = y => { const b = Math.exp(-(((y - 330) / 120) ** 2)); return 34 + b * 34 * bulge * 2.2; };
    ctx.fillStyle = '#a83a42'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y) - 12, y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y) + 12 - (rup > .3 && y > 320 && y < 380 ? 10 : 0), y); ctx.fill();
    // mural thrombus then lumen
    ctx.fillStyle = '#7a3a2a'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y), y); ctx.fill();
    const lum = y => 30 + Math.exp(-(((y - 330) / 120) ** 2)) * 30 * Math.min(1, bulge);
    ctx.fillStyle = tx > .3 ? '#2a1a20' : '#4a0a14'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - (lap > .1 ? lum(y) : half(y)), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + (lap > .1 ? lum(y) : half(y)), y); ctx.fill();
    if (lap > .1) G.label(cx - half(330) + 14, 330, 'Mural thrombus', cx - 260, 300, {fs: 12, a: lap});
    G.flow(20, 4, (u, i) => [cx + ((i * 17) % 50 - 25), top + u * (bot - top)], .3, (x, y, i) => G.rbc(x, y, 10, i, '#b81a28', 1 - tx * .6));
    // MMP particles chewing elastin
    if (weak > .05) { G.swarm(16, 11, cx + half(330) - 10, 250, 40, 160, (x, y) => G.dot(x, y, 4, '#c0ff60', 5, weak * (1 - lap * .5))); G.label(cx + half(330) + 10, 290, 'MMPs digest elastin', 780, 230, {fs: 12, col: '#d0ff90', a: weak}); }
    // Laplace readout
    const diam = (2 * (1 + bulge * 1.5)).toFixed(1), T = Math.round(100 * (1 + bulge * 1.5) / (1 - weak * .35));
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(740, 360, 240, 110); G.text(755, 388, 'Diameter ' + diam + ' cm', {al: 'left', fs: 18, col: diam >= 5.5 ? '#ff6060' : diam >= 3 ? '#ffb03a' : '#5fe08a'});
    G.text(755, 420, 'Wall tension ' + T + '%', {al: 'left', fs: 16, a: lap > .05 ? 1 : .5}); G.text(755, 450, 'T = P × r ÷ wall', {al: 'left', fs: 14, col: '#9fb3c2'});
    // rupture
    if (rup > .02) { ctx.save(); ctx.globalAlpha = rup; ctx.fillStyle = '#8a0a14'; ctx.beginPath(); ctx.ellipse(cx + half(350) + 80, 380, 110 * rup, 70 * rup, .3, 0, G.TAU); ctx.fill(); ctx.restore();
      G.flow(10, 17, u => [cx + half(350) + u * 120, 360 + u * 30], .5, (x, y, i) => G.rbc(x, y, 9, i, '#d01a28', rup)); G.label(cx + half(350) + 120, 400, 'Retroperitoneal bleed', 820, 520, {fs: 13, col: '#ff9080', a: rup}); }
    // EVAR graft
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#d8e4ee'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 30, 150); ctx.lineTo(cx + s * 30, 480); ctx.lineTo(cx + s * 100, 590); ctx.stroke(); }
      for (let y = 160; y < 480; y += 18) { ctx.beginPath(); ctx.moveTo(cx - 30, y); ctx.lineTo(cx + 30, y + 9); ctx.stroke(); } ctx.restore(); G.label(cx, 200, 'Stent graft: sac excluded', 200, 160, {fs: 13, col: '#c8f0ff', a: tx}); }
  }});
S.push({id: 'compartment', sim: 'vascular', lv: 'Tissue', title: 'Cross-section: compartment syndrome of the leg', zout: null,
  kw: /compart|fasciotom|crush|reperfusion|tibial fracture|tense|pain on passive|swollen calf|ecmo|limb isch/i,
  steps: [
    {t: 'Four compartments of the lower leg', d: 'Tough <b>fascia</b> wraps the leg muscles into four closed boxes: anterior (deep fibular nerve, anterior tibial artery), lateral (superficial fibular nerve), superficial posterior (calf muscles) and deep posterior (posterior tibial artery and tibial nerve). Fascia does not stretch.'},
    {t: 'Swelling in a closed box', d: 'Bleeding from a fracture, crush, burns, a tight cast or <b>reperfusion</b> after an artery is opened makes the muscle swell. The pressure inside the compartment climbs.'},
    {t: 'Veins collapse, then capillaries', d: 'Thin-walled <b>veins</b> close first, so blood cannot leave and swelling worsens. When compartment pressure nears capillary pressure, <b>capillary flow stops</b>, even though the big arteries are open and foot pulses are often still present.'},
    {t: 'Muscle and nerve die', d: 'Nerves become ischemic within about an hour (tingling, numb first web space), muscle in 4 to 6 hours (myoglobin, potassium, kidney injury). Early sign: <b>pain out of proportion</b> and pain on passive stretch. Pulselessness is late.'}],
  tx: {on: 'Four-compartment fasciotomy', d: 'Long incisions through the skin and fascia (two incisions to open all four compartments) let the muscle swell outward. Pressure falls at once, veins and capillaries refill. Diagnose by clinical signs or delta pressure (diastolic BP minus compartment pressure) under 30 mmHg.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#140c10', '#050304');
    const sw = G.on(1) * (1 - G.tx), ven = G.on(2) * (1 - G.tx), dead = G.on(3) * (1 - G.tx), tx = G.tx;
    const cx = 420, cy = 300, R = 240;
    ctx.fillStyle = '#d9a88c'; ctx.beginPath(); ctx.ellipse(cx, cy, R + 18, R * .86 + 18, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#f0e0c0'; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * .86, 0, 0, G.TAU); ctx.fill();
    // bones
    G.cell(cx + 40, cy - 110, 52, 40, {fill: '#f4ecd8', edge: '#b8a888', nuc: false}); G.cell(cx + 170, cy - 10, 24, 22, {fill: '#f4ecd8', edge: '#b8a888', nuc: false});
    G.label(cx + 40, cy - 110, 'Tibia', cx + 40, cy - 190, {fs: 12}); G.label(cx + 170, cy - 10, 'Fibula', cx + 300, cy - 60, {fs: 12});
    // compartments
    const comps = [['Anterior', cx + 110, cy - 160, 70, 52, -0.6], ['Lateral', cx + 220, cy + 40, 48, 60, 0.4], ['Deep posterior', cx + 50, cy + 20, 90, 52, 0], ['Superficial posterior', cx - 40, cy + 140, 170, 70, -0.1]];
    comps.forEach(([n, x, y, rx, ry, a], i) => { const s = 1 + sw * (i === 0 ? .22 : .1); const col = G.mix('#c04a50', '#6a4a5a', dead); ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, rx * s, ry * s, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f8f4ec'; ctx.lineWidth = 4 + sw * 2; ctx.stroke(); ctx.restore();
      G.label(x, y, n, i === 0 ? cx + 250 : i === 1 ? cx + 360 : i === 2 ? cx - 200 : cx - 250, i === 0 ? cy - 230 : i === 1 ? cy + 120 : i === 2 ? cy - 120 : cy + 250, {fs: 12}); });
    // vessels: artery stays open, vein collapses, capillaries stop
    const vx = cx + 90, vy = cy - 150; G.dot(vx, vy, 8, '#d01a28'); ctx.fillStyle = '#4a2a6a'; ctx.beginPath(); ctx.ellipse(vx + 20, vy + 4, 8, 8 * (1 - ven * .85), 0, 0, G.TAU); ctx.fill(); G.dot(vx - 16, vy + 4, 5, '#f0d040');
    G.label(vx, vy, 'Anterior tibial artery (open)', 760, 120, {fs: 12}); G.label(vx + 20, vy + 4, ven > .3 ? 'Vein squashed flat' : 'Veins', 760, 160, {fs: 12, col: ven > .3 ? '#ffb0a0' : '#e8f6fa'}); G.label(vx - 16, vy + 4, dead > .3 ? 'Nerve ischemic' : 'Deep fibular nerve', 760, 200, {fs: 12});
    G.flow(18, 7, (u, i) => [cx + 70 + Math.cos(i) * 40 + u * 60, cy - 180 + Math.sin(i * 2) * 30], .4 * (1 - ven * .95), (x, y, i) => G.rbc(x, y, 5, i, '#c8242c', 1 - ven * .8));
    if (sw > .05) for (let i = 0; i < 12; i++) G.arrow(cx + 110 + Math.cos(i / 12 * G.TAU) * 50, cy - 160 + Math.sin(i / 12 * G.TAU) * 36, cx + 110 + Math.cos(i / 12 * G.TAU) * 80, cy - 160 + Math.sin(i / 12 * G.TAU) * 60, '#ffd070', 2, sw * .7);
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(cx + 230, cy - 120); ctx.lineTo(cx + 250, cy + 30); ctx.moveTo(cx - 200, cy + 40); ctx.lineTo(cx - 190, cy + 180); ctx.stroke(); ctx.restore(); G.label(cx + 240, cy - 50, 'Fasciotomy incisions', 760, 300, {fs: 13, col: '#c8f0ff', a: tx}); }
    const cp = Math.round(8 + sw * 30 + ven * 12), dia = 74, dp = dia - cp;
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(740, 400, 240, 120); G.text(755, 428, 'Compartment ' + cp + ' mmHg', {al: 'left', fs: 17, col: cp > 30 ? '#ff6060' : '#5fe08a'});
    G.text(755, 458, 'Diastolic BP ' + dia, {al: 'left', fs: 16}); G.text(755, 490, 'Delta P ' + dp + (dp < 30 ? '  → fasciotomy' : ''), {al: 'left', fs: 17, col: dp < 30 ? '#ff6060' : '#5fe08a'});
    G.text(755, 512, 'Pulse ' + (dead > .5 ? 'often still present' : 'present'), {al: 'left', fs: 13, col: '#9fb3c2'});
  }});
S.push({id: 'starling', sim: 'vascular', lv: 'Cell', title: 'Capillary: why fluid leaks out (edema)', zout: null,
  kw: /edema|edema|swell|starling|albumin|capillary|nephrotic|heart failure|venous hypert|cvi|venous ulcer|leak|lymph/i,
  steps: [
    {t: 'Forces across a capillary', d: 'At the arterial end <b>hydrostatic pressure</b> (about 35 mmHg) pushes fluid out; <b>oncotic pressure</b> from albumin (about 25 mmHg) pulls it back in. The <b>glycocalyx</b> on the endothelium is the real filter. Most filtered fluid returns through the <b>lymphatics</b>, not at the venous end.'},
    {t: 'High venous pressure', d: 'Heart failure, a DVT, valve failure in leg veins or standing all day raises capillary hydrostatic pressure. More fluid is pushed out than lymph can carry: pitting edema, worst in dependent parts.'},
    {t: 'Low albumin', d: 'Nephrotic syndrome, liver failure and malnutrition lower plasma albumin. With less oncotic pull, fluid stays in the tissues even at normal pressures.'},
    {t: 'Leaky capillaries', d: 'Sepsis, burns and anaphylaxis damage the glycocalyx and open the gaps between endothelial cells: albumin itself leaks out, so giving albumin or more fluid helps less and adds to the edema.'}],
  tx: {on: 'Lower venous pressure', d: 'Diuretics in heart failure, anticoagulation for a DVT, compression and elevation for venous insufficiency bring capillary pressure back down so filtration falls and lymph can keep up. Treat the cause of low albumin or the leak.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#10121a', '#040507');
    const hp = G.on(1) * (1 - G.tx), alb = G.only(2) + G.on(3) * 0, leak = G.on(3), tx = G.tx;
    const y = 260, r = 60;
    // interstitium
    ctx.fillStyle = G.mix('#1c2430', '#24405a', (hp + leak) * .5); ctx.fillRect(0, 0, 1000, 600);
    // capillary tube tapering
    G.tube(60, 940, y, r, {wall: '#e8a0a8', lum: '#4a1218', wt: 14});
    for (let i = 0; i < 9; i++) { const gx = 100 + i * 100; ctx.fillStyle = '#1c2430'; if (leak > .1) { ctx.fillRect(gx, y - r - 14, 8 * leak, 14); ctx.fillRect(gx, y + r, 8 * leak, 14); } }
    // glycocalyx
    for (let x = 70; x < 930; x += 10) for (const s of [-1, 1]) { ctx.strokeStyle = G.rgba('#9af0d0', .7 * (1 - leak * .8)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + s * (r - 2)); ctx.lineTo(x + Math.sin(G.t * 2 + x) * 2, y + s * (r - 12)); ctx.stroke(); }
    G.label(150, y - r + 8, 'Glycocalyx', 150, 120, {fs: 12, a: 1 - leak * .6});
    G.flow(20, 3, (u, i) => [60 + u * 880, y + ((i * 19) % 80) - 40], .2, (x, yy, i) => G.rbc(x, yy, 12, i));
    // albumin
    const na = Math.round(26 * (1 - alb * .6)); for (let i = 0; i < na; i++) G.dot(80 + hash(i) * 840, y - 45 + hash(i + 5) * 90, 4, '#ffe080', 2);
    G.label(300, y + 10, alb > .3 ? 'Little albumin: weak pull' : 'Albumin (oncotic pull)', 300, 400, {fs: 12, col: '#ffe090'});
    // fluid out arrows (arterial end) and back in
    const out = .5 + hp * .9 + leak * .6 + alb * .2;
    for (let i = 0; i < 5; i++) { G.arrow(150 + i * 70, y - r - 16, 150 + i * 70, y - r - 40 - out * 40, '#80c8ff', 3, .9); G.arrow(150 + i * 70, y + r + 16, 150 + i * 70, y + r + 40 + out * 40, '#80c8ff', 3, .9); }
    for (let i = 0; i < 3; i++) G.arrow(680 + i * 80, y + r + 70, 680 + i * 80, y + r + 22, '#80c8ff', 2, Math.max(.15, .7 - alb * .5 - leak * .4));
    G.swarm(Math.round(20 + out * 30), 4, 60, 40, 880, 120, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7)); G.swarm(Math.round(20 + out * 30), 8, 60, 400, 880, 130, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7));
    if (leak > .05) G.swarm(14, 12, 100, 420, 800, 100, (x, yy) => G.dot(x, yy, 4, '#ffe080', 2, leak));
    // lymphatic
    ctx.strokeStyle = '#a8d878'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(100, 560); ctx.bezierCurveTo(400, 520, 600, 590, 950, 540); ctx.stroke(); G.label(800, 555, 'Lymphatic drains extra fluid', 820, 500, {fs: 12, col: '#d0f0a0'});
    G.text(160, 40, 'Arterial end', {fs: 14, col: '#ff9080'}); G.text(860, 40, 'Venous end', {fs: 14, col: '#a0a0ff'});
    const P = Math.round(35 + hp * 15), O = Math.round(25 - alb * 12 - leak * 6); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(740, 360, 240, 90);
    G.text(755, 385, 'Push out (Pc) ' + P + ' mmHg', {al: 'left', fs: 16, col: P > 40 ? '#ffb03a' : '#cfdbe4'}); G.text(755, 412, 'Pull in (πc) ' + O + ' mmHg', {al: 'left', fs: 16, col: O < 20 ? '#ffb03a' : '#cfdbe4'}); G.text(755, 438, (P - O > 14 ? 'Edema forming' : 'Balanced: lymph keeps up'), {al: 'left', fs: 14, col: P - O > 14 ? '#ff7060' : '#5fe08a'});
  }});
S.push({id: 'vein-valve', sim: 'vascular', lv: 'Tissue', title: 'Calf muscle pump, failing valves and varicose veins', zout: null,
  kw: /varicose|venous insuff|venous ulcer|cvi|reflux|saphenous|thrombophleb|compression|post.?thrombotic|ablat/i,
  steps: [
    {t: 'Calf muscle pump', d: 'When the calf contracts it squeezes the deep veins and pushes blood up toward the heart; one-way <b>valves</b> stop it falling back when the muscle relaxes. Walking drops the pressure in the ankle veins from about 90 to about 30 mmHg.'},
    {t: 'Valves fail', d: 'A widened vein (genetics, pregnancy, standing) or a valve scarred by an old DVT can no longer close: <b>reflux</b>. Blood falls back down with every relaxation and the leg veins stay at high pressure when you walk (ambulatory venous hypertension).'},
    {t: 'Varicose veins and skin damage', d: 'Superficial veins stretch and twist (varicose veins). High pressure pushes red cells and fibrinogen out: <b>hemosiderin</b> staining, eczema, hardened skin (lipodermatosclerosis) and finally a <b>venous ulcer</b> above the medial ankle.'}],
  tx: {on: 'Compression and ablation', d: 'Compression stockings or bandages squeeze the leg from outside, narrowing the veins so the valve leaflets meet again and the pump works. Closing the refluxing saphenous vein (heat or glue ablation) removes the leak and helps ulcers heal faster.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#10101a', '#040407');
    const fail = G.on(1) * (1 - G.tx * .8), skin = G.on(2) * (1 - G.tx * .6), tx = G.tx;
    const ph = (G.t * .5) % 1, squeeze = ph < .45 ? Math.sin(ph / .45 * Math.PI) : 0, up = squeeze > .05;
    const x = 380, w0 = 46 + fail * 30 - tx * 14;
    // calf muscle
    ctx.fillStyle = '#b84a52'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * (w0 + 60 - squeeze * 18), 300, 50 + squeeze * 14, 230, 0, 0, G.TAU); ctx.fill(); }
    G.label(x + w0 + 60, 150, up ? 'Calf contracts: squeezes the vein' : 'Calf relaxes', 640, 90, {fs: 13});
    // deep vein
    const w = w0 - squeeze * 14; ctx.fillStyle = '#3a2a5a'; ctx.fillRect(x - w, 40, 2 * w, 520); ctx.strokeStyle = '#7a6ab8'; ctx.lineWidth = 5; ctx.strokeRect(x - w, 40, 2 * w, 520);
    // valves at y 180, 380
    for (const vy of [160, 360]) { const closed = !up; const gap = closed ? fail * w * .9 : w * .8; ctx.fillStyle = '#c8c0f0';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * w, vy + 40); ctx.quadraticCurveTo(x + s * w * .4, vy + 20, x + s * gap / 2, vy - (closed ? 10 : 40)); ctx.lineTo(x + s * w, vy); ctx.fill(); }
      G.label(x + w, vy, closed ? (fail > .3 ? 'Leaflets do not meet: reflux' : 'Valve closed') : 'Valve open', 150, vy - 20, {fs: 12, col: closed && fail > .3 ? '#ffb0a0' : '#e8f6fa'}); }
    // blood moving
    const dir = up ? -1 : (fail > .3 ? 1 : 0); G.flow(18, 5, (u, i) => [x - w + 10 + ((i * 13) % Math.max(10, 2 * w - 20)), dir < 0 ? 560 - u * 520 : 40 + u * 520], dir ? .5 : .02, (xx, yy, i) => G.rbc(xx, yy, 9, i, '#6a2a5a'));
    G.arrow(x, 300, x, dir < 0 ? 200 : dir > 0 ? 400 : 300, dir > 0 ? '#ff8060' : '#80c8ff', 4, dir ? .9 : 0);
    // skin panel
    ctx.fillStyle = G.mix('#d9a88c', '#8a5a3a', skin * .8); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(700, 240, 260, 300, 20) : ctx.rect(700, 240, 260, 300); ctx.fill();
    if (skin > .05) { G.swarm(30, 6, 720, 380, 220, 140, (xx, yy) => G.dot(xx, yy, 5, '#6a3a1a', 0, skin)); ctx.fillStyle = G.rgba('#e8c0a0', skin); ctx.beginPath(); ctx.ellipse(830, 480, 60 * skin, 30 * skin, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = G.rgba('#c0505a', skin); ctx.lineWidth = 3; ctx.stroke();
      G.label(830, 480, 'Venous ulcer (medial ankle)', 830, 570, {fs: 12, col: '#ffd0a0', a: skin}); G.label(760, 400, 'Hemosiderin staining', 800, 210, {fs: 12, a: skin});
      ctx.strokeStyle = G.rgba('#4a3a8a', skin); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(740, 250); for (let k = 0; k < 8; k++) ctx.quadraticCurveTo(760 + (k % 2 ? 40 : -10), 270 + k * 16, 750 + (k % 2 ? -10 : 30), 280 + k * 16); ctx.stroke(); }
    else G.text(830, 390, 'Healthy skin', {fs: 14});
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx * .5; ctx.fillStyle = '#c8d8e8'; for (let k = 0; k < 10; k++) ctx.fillRect(x - w0 - 140, 60 + k * 50, 2 * (w0 + 140), 6); ctx.restore(); G.label(x - w0 - 120, 520, 'Compression narrows the vein', 140, 560, {fs: 13, col: '#c8f0ff', a: tx}); }
    const p = Math.round(up ? 30 : 30 + fail * 55); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(700, 30, 260, 60); G.text(715, 60, 'Ankle vein pressure ' + p, {al: 'left', fs: 17, col: p > 60 ? '#ff7060' : '#5fe08a'});
  }});
S.push({id: 'gca-wall', sim: 'vascular', lv: 'Tissue', title: 'Giant cell arteritis: inflammation closes the artery', zout: null,
  kw: /giant cell|arteritis|temporal|takayasu|vasculitis|polyarteritis|jaw claud|polymyalgia|steroid/i,
  steps: [
    {t: 'Normal temporal artery', d: 'A medium-sized artery with intima, a muscular media and the internal elastic lamina between them. Its adventitia carries tiny vasa vasorum and resident <b>dendritic cells</b> that watch for danger.'},
    {t: 'The immune attack', d: 'In people over 50, adventitial dendritic cells are activated and recruit <b>CD4 T cells</b> (Th1 and Th17) and macrophages, which spread inward. Interleukin-6 drives fever, fatigue, a high CRP and ESR.'},
    {t: 'Giant cells at the elastic lamina', d: 'Macrophages fuse into multinucleated <b>giant cells</b> that cluster at the internal elastic lamina and break it up. The media is damaged, but the main damage is that growth factors make the <b>intima thicken</b>.'},
    {t: 'Lumen closes: ischemia', d: 'Intimal hyperplasia narrows or blocks the lumen: jaw claudication, scalp tenderness and, most feared, the <b>posterior ciliary arteries</b>, causing sudden permanent blindness (arteritic anterior ischemic optic neuropathy).'}],
  tx: {on: 'High-dose steroids now', d: 'Glucocorticoids switch off the T cells and macrophages and stop new intimal growth within days; start before the biopsy or ultrasound if vision is threatened (IV methylprednisolone for visual symptoms). Tocilizumab, which blocks interleukin-6, reduces relapses and steroid dose. Already lost vision rarely returns.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#140c12', '#050305');
    const inf = G.on(1) * (1 - G.tx * .8), gc = G.on(2) * (1 - G.tx * .6), clos = G.on(3) * (1 - G.tx * .5), tx = G.tx;
    const cx = 380, cy = 300, R = 230;
    ctx.fillStyle = '#e2c4b0'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, G.TAU); ctx.fill(); G.label(cx - R + 20, cy, 'Adventitia', 80, 80, {fs: 12});
    ctx.fillStyle = '#b8454f'; ctx.beginPath(); ctx.arc(cx, cy, R - 50, 0, G.TAU); ctx.fill(); G.label(cx, cy - R + 75, 'Media', 500, 50, {fs: 12});
    ctx.strokeStyle = gc > .4 ? '#c8b080' : '#f0e0a8'; ctx.lineWidth = 6; ctx.setLineDash(gc > .1 ? [18 - gc * 10, 6 + gc * 14] : []); ctx.beginPath(); ctx.arc(cx, cy, R - 110, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]);
    G.label(cx + R - 110, cy, gc > .3 ? 'Broken internal elastic lamina' : 'Internal elastic lamina', 760, 300, {fs: 12});
    const lr = (R - 120) * (1 - clos * .78); ctx.fillStyle = '#ecd2c4'; ctx.beginPath(); ctx.arc(cx, cy, R - 114, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#4a0a14'; ctx.beginPath(); ctx.arc(cx, cy, lr, 0, G.TAU); ctx.fill(); if (clos > .2) G.label(cx, cy - lr - (R - 114 - lr) / 2, 'Thickened intima', 760, 220, {fs: 12, col: '#ffd0a0'});
    G.flow(Math.round(4 + 14 * (1 - clos)), 3, (u, i) => [cx + Math.cos(i * 2.3) * lr * .6 * u, cy + Math.sin(i * 2.3) * lr * .6 * u], .3, (x, y, i) => G.rbc(x, y, 10, i));
    // vasa vasorum + dendritic cells
    for (let i = 0; i < 8; i++) { const a = i / 8 * G.TAU; G.dot(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18), 5, '#c01a28'); }
    if (inf > .02) { G.swarm(Math.round(34 * inf), 5, cx - R, cy - R, 2 * R, 2 * R, (x, y, i) => { const d = Math.hypot(x - cx, y - cy); if (d < R - 20 && d > R - 120 - clos * 60) i % 2 ? G.wbc(x, y, 11, inf, '#d0e0ff') : G.dot(x, y, 6, '#9ab0ff', 4, inf); });
      G.label(cx - R + 60, cy + 120, 'T cells + macrophages', 80, 540, {fs: 12, col: '#c0d0ff', a: inf}); G.swarm(14, 9, 40, 40, 920, 520, (x, y) => G.ion(x, y, 'IL-6', '#ffa060', 13, inf * .7)); }
    if (gc > .02) for (let i = 0; i < 6; i++) { const a = i / 6 * G.TAU + .3, x = cx + Math.cos(a) * (R - 110), y = cy + Math.sin(a) * (R - 110); G.cell(x, y, 22, 18, {fill: '#e8d8f0', edge: '#8a6ab0', nuc: false, alpha: gc, seed: i + 50}); for (let k = 0; k < 6; k++) G.dot(x - 12 + k * 5, y - 4 + (k % 2) * 8, 3.5, '#6a4aa0', 0, gc); }
    if (gc > .1) G.label(cx + Math.cos(.3) * (R - 110), cy + Math.sin(.3) * (R - 110), 'Giant cells', 760, 380, {fs: 12, col: '#e0d0ff', a: gc});
    const cr = Math.round(5 + inf * 95 * (1 - tx * .9)), esr = Math.round(10 + inf * 80 * (1 - tx * .7)), fl = Math.round(100 * (1 - clos * .85));
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(720, 440, 260, 110); G.text(735, 468, 'CRP ' + cr + '  ESR ' + esr, {al: 'left', fs: 17, col: cr > 20 ? '#ffb03a' : '#5fe08a'});
    G.text(735, 500, 'Lumen flow ' + fl + '%', {al: 'left', fs: 17, col: fl < 40 ? '#ff6060' : '#5fe08a'}); G.text(735, 530, fl < 40 ? 'Risk: sudden blindness' : 'Vision safe so far', {al: 'left', fs: 14, col: fl < 40 ? '#ff9080' : '#cfdbe4'});
  }});
S.push({id: 'hit-cell', sim: 'vascular', lv: 'Cell', title: 'Heparin-induced thrombocytopenia: low platelets, more clots', zout: null,
  kw: /\bhit\b|heparin.?induced|thrombocytop|argatroban|pf4|4t score|platelet fall/i,
  steps: [
    {t: 'Heparin binds PF4', d: 'Platelets release <b>platelet factor 4</b> (PF4), a positively charged protein. Heparin (negatively charged) binds it, forming large complexes, especially with unfractionated heparin.'},
    {t: 'The body makes antibodies', d: 'In some patients, 5 to 10 days after starting heparin (sooner if exposed in the last 3 months), B cells make <b>IgG antibodies</b> against the PF4-heparin complex.'},
    {t: 'Platelets are switched on', d: 'The antibody-PF4-heparin immune complexes bind platelet <b>FcγRIIa</b> receptors and fire them: platelets release more PF4, shed procoagulant microparticles and are cleared, so the count falls by over 50%.'},
    {t: 'Thrombin storm: clots', d: 'Activated platelets, monocytes and endothelium make huge amounts of <b>thrombin</b>. Despite low platelets, patients clot: DVT and PE most often, also limb arteries, stroke, adrenal veins and skin necrosis at injection sites.'}],
  tx: {on: 'Stop all heparin, start a non-heparin anticoagulant', d: 'Stop every source of heparin (including flushes and coated lines). Start argatroban or bivalirudin (direct thrombin inhibitors) or fondaparinux; a DOAC once stable. Do not give platelets unless bleeding. Do not start warfarin until platelets recover (it can cause venous limb gangrene).', at: 2},
  draw(G) { const {ctx} = G; G.bg('#101420', '#040508');
    const ab = G.on(1), act = G.on(2) * (1 - G.tx), thr = G.on(3) * (1 - G.tx), tx = G.tx;
    ctx.fillStyle = '#3a0a14'; ctx.fillRect(0, 60, 1000, 420); ctx.fillStyle = '#e8a0a8'; ctx.fillRect(0, 40, 1000, 20); ctx.fillRect(0, 480, 1000, 20);
    G.flow(16, 2, (u, i) => [u * 1050 - 25, 90 + (i * 23) % 360], .15, (x, y, i) => G.rbc(x, y, 12, i, '#c8242c', .7));
    const n = Math.round(22 * (1 - act * .55));
    for (let i = 0; i < n; i++) { const x = 60 + hash(i) * 880 + Math.sin(G.t + i) * 10, y = 100 + hash(i + 3) * 340; G.platelet(x, y, 10, act, 1);
      if (i % 2 === 0) { G.dot(x + 14, y - 8, 4, '#ffb060', 0, 1 - tx); G.ion(x + 28, y - 18, 'H', '#80d0ff', 8, (1 - tx) * .9); }
      if (ab > .1 && i % 2 === 0) { ctx.save(); ctx.globalAlpha = ab * (1 - tx); ctx.strokeStyle = '#d0ff90'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 30, y - 22); ctx.lineTo(x + 40, y - 36); ctx.moveTo(x + 40, y - 36); ctx.lineTo(x + 34, y - 46); ctx.moveTo(x + 40, y - 36); ctx.lineTo(x + 50, y - 44); ctx.stroke(); ctx.restore(); } }
    G.label(80, 120, 'Platelet + PF4 + Heparin (H)', 200, 20, {fs: 12}); if (ab > .1) G.label(400, 200, 'IgG antibody (Y) on the complex', 520, 20, {fs: 12, col: '#d0ff90', a: ab * (1 - tx)});
    if (thr > .02) { G.swarm(30, 7, 60, 90, 880, 360, (x, y, i) => G.ion(x, y, 'IIa', '#ff8060', 11, thr * .8));
      ctx.save(); ctx.globalAlpha = thr; ctx.fillStyle = '#5a0a1a'; ctx.beginPath(); ctx.ellipse(760, 380, 150, 70, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 1.5; for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(640 + hash(i) * 220, 340 + hash(i + 2) * 70); ctx.lineTo(680 + hash(i + 4) * 200, 340 + hash(i + 6) * 80); ctx.stroke(); } ctx.restore();
      G.label(760, 380, 'Clot despite low platelets', 760, 550, {fs: 13, col: '#ffb0a0', a: thr}); }
    if (tx > .05) G.swarm(10, 15, 60, 100, 500, 300, (x, y) => G.ion(x, y, 'Arg', '#7af0a0', 13, tx));
    const plt = Math.round(240 * (1 - G.on(2) * .6 * (1 - tx * .6))); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 520, 260, 70);
    G.text(35, 546, 'Platelets ' + plt + ' ×10⁹/L', {al: 'left', fs: 18, col: plt < 150 ? '#ffb03a' : '#5fe08a'}); G.text(35, 574, 'Day ' + (5 + Math.round(G.on(1) * 3)) + ' of heparin', {al: 'left', fs: 14});
  }});
})();
