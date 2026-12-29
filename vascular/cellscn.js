// Vessel close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lipid = (G, x, y, rx, ry) => { const {ctx} = G; G.blobPath(x, y, rx, ry, 7, .05); const g = ctx.createRadialGradient(x - rx * .3, y - ry * .5, 4, x, y, rx); g.addColorStop(0, '#f4dc88'); g.addColorStop(1, '#a87a28'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); for (let i = 0; i < 60; i++) { const X = x + (hash(i * 3) - .5) * 2 * rx, Y = y + (hash(i * 7) - .5) * 2 * ry, r = 3 + hash(i) * 6; ctx.fillStyle = i % 3 ? 'rgba(255,240,180,.75)' : 'rgba(130,84,20,.5)'; ctx.beginPath(); ctx.arc(X, Y, r, 0, G.TAU); ctx.fill(); } for (let i = 0; i < rx / 7; i++) { const X = x + (hash(i * 5 + 1) - .5) * 1.8 * rx, Y = y + (hash(i * 9 + 2) - .5) * 1.5 * ry, a = hash(i * 11) * 3.1; ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,255,246,.92)'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(0, -2.6); ctx.lineTo(15, 0); ctx.lineTo(0, 2.6); ctx.fill(); ctx.restore(); } ctx.restore(); G.blobPath(x, y, rx, ry, 7, .05); ctx.strokeStyle = 'rgba(120,70,20,.6)'; ctx.lineWidth = 2; ctx.stroke(); };
const ldlp = (G, x, y, r, ox, a = 1) => { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x - r * .4, y - r * .4, 1, x, y, r); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, ox ? '#a86a10' : '#e0b030'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, G.TAU); ctx.fill(); ctx.strokeStyle = ox ? '#c84a20' : '#7a9ad0'; ctx.lineWidth = r * .32; ctx.beginPath(); ctx.arc(x, y, r, -2.4, 1.1); ctx.stroke(); ctx.restore(); };
const foamc = (G, x, y, r, sd, a = 1) => { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; G.blobPath(x, y, r, r * .85, sd + 3, .07); ctx.fillStyle = '#e8c8a0'; ctx.fill(); ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 1.6; ctx.stroke(); for (let k = 0; k < 15; k++) { const q = Math.sqrt((k + .5) / 15) * r * .78, b = k * 2.4; ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.arc(x + Math.cos(b) * q, y + Math.sin(b) * q * .85, r * .15, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,110,50,.6)'; ctx.lineWidth = .9; ctx.stroke(); } ctx.fillStyle = '#5a3490'; ctx.beginPath(); ctx.ellipse(x + r * .5, y - r * .35, r * .26, r * .2, .5, 0, G.TAU); ctx.fill(); ctx.restore(); };
S.push({id: 'dvt-pe', sim: 'vascular', lv: 'Tissue', title: 'Deep vein clot: how it forms and breaks off', zout: 'pe-organ',
  kw: /dvt|deep vein|thromb|embol|\bpe\b|pulmonary embol|heparin|enoxaparin|apixaban|rivaroxaban|warfarin|virchow|clot|coag/i,
  steps: [
    {t: 'Leg vein with a valve', d: 'Calf muscles squeeze the deep veins and one-way <b>valves</b> keep blood moving toward the heart. Behind each valve cusp there is a small pocket where blood swirls slowly.'},
    {t: "Virchow's triad", d: 'Clots form with <b>stasis</b> (bed rest, a long flight, a cast), <b>endothelial injury</b> (surgery, trauma, a line) and <b>hypercoagulability</b> (cancer, pregnancy, estrogen, inherited thrombophilia). Platelets and red cells collect in the valve pocket.'},
    {t: 'The clot grows', d: 'Thrombin turns fibrinogen into <b>fibrin</b>, trapping red cells: a red, fibrin-rich venous clot. It grows along the vein toward the heart. The leg swells and aches.'},
    {t: 'A piece breaks off', d: 'The loose tail of the clot breaks away (an <b>embolus</b>) and travels up the inferior vena cava, through the right atrium and ventricle, into the pulmonary arteries.'}],
  tx: {on: 'Start anticoagulation', d: 'Heparin boosts antithrombin, which switches off thrombin and factor Xa; enoxaparin, apixaban and rivaroxaban mainly block Xa. They stop the clot growing and new clot forming, and the body\'s own plasmin slowly dissolves the existing one over weeks. Anticoagulants do not dissolve the clot themselves.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14101a', '#050407'); G.tissue(0, 0, 1000, 600, '#8a5054', 6, 150);
    const tri = G.on(1), grow = G.on(2) * (1 - G.tx * .6), emb = G.on(3) * (1 - G.tx);
    const y = 300; G.tube(0, 1000, y, 140, {wall: '#5a6ab8', lum: '#2a0c1e', wt: 22});
    // valve cusps
    for (const s of [-1, 1]) { const q = Math.sin(G.t * 1.3) * 5; ctx.beginPath(); ctx.moveTo(400, y + s * 138); ctx.bezierCurveTo(460, y + s * 118, 540, y + s * (70 + q), 610, y + s * (22 + q)); ctx.bezierCurveTo(550, y + s * (62 + q), 500, y + s * 92, 470, y + s * 138); ctx.closePath(); const g = ctx.createLinearGradient(400, 0, 610, 0); g.addColorStop(0, '#8a88c8'); g.addColorStop(1, '#e8e4fa'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4a4488'; ctx.lineWidth = 1.6; ctx.stroke(); }
    G.label(560, y - 50, 'Valve cusp', 560, 110, {fs: 13});
    // flow
    const sp = .18 * (1 - tri * .4);
    G.flow(36, 1, (u, i) => [u * 1050 - 25, y + ((i * 41) % 200 - 100) * (1 - .8 * Math.exp(-(((u * 1000 - 560) / 90) ** 2)))], sp, (x, yy, i) => G.rbc(x, yy, 12, i, '#7a1a3a'));
    // pocket swirl
    G.flow(8, 4, (u, i) => [470 + Math.cos(u * G.TAU + i) * 30, y + 105 + Math.sin(u * G.TAU + i) * 18], .2, (x, yy, i) => G.rbc(x, yy, 11, i, '#7a1a3a', tri));
    // clot
    const cl = tri * .35 + grow * .65;
    if (cl > .03) { G.clot(480 + cl * 120, y + 98 - cl * 34, 40 + cl * 190, 28 + cl * 42, 1, 4); for (let i = 0; i < 10 * cl; i++) G.platelet(460 + hash(i + 3) * 260 * cl, y + 70 + hash(i + 4) * 50, 9, 1);
      G.label(520, y + 110, 'Clot in the valve pocket', 300, 540, {fs: 13}); }
    if (emb > .02) { const u = (G.t * .25) % 1, ex = 700 + u * 340; ctx.save(); ctx.globalAlpha = emb; G.clot(ex, y + 10 - u * 20, 74, 32, 1, 8); ctx.restore();
      G.label(Math.min(ex, 900), y + 20, 'Embolus heading to the lungs', 800, 90, {fs: 13, col: '#ffb0a0', a: emb}); }
    if (G.tx > .05) { G.swarm(14, 7, 200, y - 120, 600, 240, (x, yy) => G.protein(x, yy, 10, '#7af0a0', {seed: 2, a: G.tx})); G.label(300, y - 100, 'Heparin + antithrombin', 200, 60, {fs: 13, col: '#7af0a0', a: G.tx}); }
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
    const beat = G.turn('beat', 1.1 + dil * .5) % 1, sq = beat < .35 ? Math.sin(beat / .35 * Math.PI) : 0;
    const cx = 380, cy = 360;
    { const L = (x0, x1, t) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -20, x1 - x0, 640); ctx.clip(); G.art('lungs', 360, 178, 520, {tint: t}); ctx.restore(); }; L(0, 360, null); L(360, 760, ['#5a6a8a', .5 * lod]); }
    const T = (P, r) => G.pipe(P, r, '#7a84d8', '#2a2c78'); T([[360, 330], [362, 250], [360, 176]], 25); for (const m of [-1, 1]) { const X = q => 360 + m * q; T([[360, 182], [X(60), 168], [X(130), 186]], 18); for (const [a, b, e, f] of [[165, 120, 190, 74], [180, 178, 225, 172], [170, 236, 205, 290], [150, 220, 158, 276]]) { T([[X(122), 184], [X(a), b], [X(e), f]], 9); T([[X(e), f], [X(e + 22), f - 14]], 5); T([[X(e), f], [X(e + 14), f + 24]], 5); } }
    G.sax(330, 440, 1.02, {rv: dil, sq}); G.label(150 + 10, 450, dil > .3 ? 'Dilated right ventricle' : 'Right ventricle', 90, 330, {fs: 13}); G.label(356, 440, dil > .3 ? 'Squashed left ventricle' : 'Left ventricle', 610, 560, {fs: 13}); G.label(560, 230, lod > .3 ? 'Ventilated, not perfused' : 'Left lung', 860, 60, {fs: 13});
    // clot
    if (lod > .02) { ctx.save(); ctx.globalAlpha = lod; G.clot(430, 172, 62, 19, 1, 3); G.clot(352, 180, 40, 15, 1, 6); ctx.restore(); G.label(440, 172, 'Saddle / main PA clot', 440, 26, {fs: 13, col: '#ffb0a0', a: lod}); }
    G.flow(14, 2, u => [360 + Math.sin(u * 9) * 8, 325 - u * 140], .4 * (1 - lod * .7), (x, y) => G.rbc(x, y, 9, 0, '#8a4a98'));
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
    G.tissue(0, 0, 1000, 600, '#8a5054', 6, 150); if (leak > .05) { ctx.fillStyle = G.rgba('#e8d8a0', .16 * leak); ctx.fillRect(0, 0, 1000, 600); } ctx.fillStyle = '#5a1822'; ctx.fillRect(0, y - r - 74, 1000, 2 * r + 148); for (const s of [-1, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) G.spindle(-10 + i * 88 + j * 44, y + s * (r + 34 + j * 24), 52, 14 - dil * 3, {sq: 1 - dil, fill: G.mix('#c85a64', '#d89a9c', dil)});
    G.label(500, y - r - 52, dil > .3 ? 'Relaxed smooth muscle (NO)' : 'Smooth muscle keeping tone', 500, 40, {fs: 13});
    ctx.fillStyle = '#3a0c14'; ctx.fillRect(0, y - r, 1000, 2 * r);
    for (const s of [-1, 1]) { const yy = y + s * (r + 6); G.endo(() => yy, {n: 11, h: 12, gap: leak, up: s > 0}); if (leak < .95) for (let i = 0; i < 125; i++) { const x = i * 8 + 3, q = y + s * (r - 6), h = 15 + hash(i) * 6; ctx.strokeStyle = G.rgba(i % 2 ? '#b8f0d8' : '#8ad0b8', .85 * (1 - leak)); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x, q); ctx.quadraticCurveTo(x + Math.sin(G.t * 2 + i) * 3, q - s * h * .5, x + Math.sin(G.t * 2 + i) * 5, q - s * h); ctx.stroke(); } }
    G.label(260, y + r - 14, 'Glycocalyx', 160, 540, {fs: 13, a: 1 - leak * .7});
    G.flow(28, 2, (u, i) => [u * 1050 - 25, y + ((i * 37) % (2 * r - 40)) - r + 20], .25 * (1 - dil * .4), (x, yy, i) => G.rbc(x, yy, 12, i));
    if (alarm > .05) { G.swarm(10, 5, 100, y - 60, 800, 120, (x, yy, i) => i % 3 ? G.protein(x, yy, 9, '#b8e060', {seed: i, a: alarm}) : G.wbc(x, yy, 18, alarm)); G.label(150, y - 40, 'Cytokines + neutrophils', 150, 130, {fs: 13, col: '#d0ff90', a: alarm}); }
    if (dil > .05) G.swarm(16, 9, 20, y - r - 90, 960, 40, (x, yy) => G.ion(x, yy, 'NO', '#ffa060', 9, dil * .9));
    if (leak > .05) { G.flow(16, 13, (u, i) => [80 + i * 58, y + (i % 2 ? 1 : -1) * (r - 10 + u * 120)], .4, (x, yy) => G.dot(x, yy, 4, '#f0e070', 5, leak)); G.label(560, y + r + 80, 'Plasma leaking into tissue', 480, 560, {fs: 13, col: '#ffe090', a: leak});
      for (let i = 0; i < 3; i++) { const x = 300 + i * 220; for (let k = 0; k < 6; k++) G.platelet(x + hash(k + i) * 30, y - 20 + hash(k * 2 + i) * 40, 6, 1, leak); } }
    if (G.tx > .05) G.swarm(12, 21, 20, y - r - 80, 960, 30, (x, yy) => G.ion(x, yy, 'NE', '#7af0a0', 10, G.tx));
    const map = Math.round(82 - dil * 28 - leak * 6 + G.tx * 12), lac = (1 + leak * 4 * (1 - G.tx * .5)).toFixed(1);
    G.readout(765, 505, 215, [['MAP ' + map + ' mmHg', map < 65 ? '#ff6060' : '#5fe08a'], ['Lactate ' + lac, lac > 2 ? '#ffb03a' : '#5fe08a']], 18);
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
    const pf = x => 212 - Math.exp(-(((x - 500) / 260) ** 2)) * grow * 140; G.artwall(pf, 330, 500, 600);
    G.label(80, 337, 'Internal elastic lamina', 140, 312, {fs: 12}); G.label(900, 410, 'Media (smooth muscle)', 860, 470, {fs: 12}); G.label(900, 545, 'Adventitia', 900, 560, {fs: 12});
    // intima / plaque body
    // necrotic core
    if (cap > .02) { ctx.save(); ctx.globalAlpha = cap; const core = (1 - tx * .45); lipid(G, 500, 268 - grow * 40, 196 * core, 52 * core);
      ctx.restore(); G.label(500, 270 - grow * 40, 'Necrotic lipid core (cholesterol crystals)', 640, 300, {fs: 12, a: cap}); }
    // fibrous cap
    if (cap > .02) { const th = 8 + tx * 14; ctx.save(); ctx.globalAlpha = cap; ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = th; ctx.beginPath();
      for (let x = 260; x <= 740; x += 10) { const b = Math.exp(-(((x - 500) / 260) ** 2)); x === 260 ? ctx.moveTo(x, 214 - b * grow * 140) : ctx.lineTo(x, 214 - b * grow * 140); } ctx.stroke(); ctx.restore();
      G.label(400, 214 - .86 * grow * 140, tx > .3 ? 'Thick, stable fibrous cap' : 'Fibrous cap (collagen)', 230, 120 - grow * 30, {fs: 13, a: cap});
      for (let i = 0; i < 5; i++) G.cell(380 + i * 60, 215 - grow * 105 + (i % 2) * 8, 22, 8, {fill: '#c87880', edge: '#7a3a44', nr: .3, alpha: cap, seed: i + 40}); }
    // endothelium
    G.endo(x => pf(x) - 3, {n: 16, h: 9, col: ldl * (1 - tx) > .5 ? '#d8909c' : undefined});
    // LDL particles entering
    if (ldl > .02) { G.flow(18, 6, (u, i) => [260 + i * 26, 120 + u * 160], .12, (x, y, i, u) => ldlp(G, x, y, 9, u > .55, ldl * (1 - tx * .7)));
      G.label(300, 120, 'LDL', 280, 90, {fs: 13, col: '#ffe080', a: ldl * (1 - tx * .7)}); G.label(330, 285, 'Oxidized LDL', 230, 300, {fs: 12, col: '#ffe080', a: ldl * (1 - cap)}); }
    // monocytes rolling in -> foam cells
    if (foam > .02) { const u = (G.t * .18) % 1; G.wbc(80 + u * 280, 175 + Math.sin(u * 9) * 4, 18, foam * (1 - cap * .6), '#d8d0f0');
      G.label(150, 175, 'Monocyte sticks and crawls in', 170, 60, {fs: 12, a: foam * (1 - cap * .6)});
      for (let i = 0; i < 7; i++) { const x = 360 + i * 46, y = 262 + (i % 2) * 22 - grow * 40; foamc(G, x, y, 24, i, foam * (1 - tx * .5)); }
      G.label(620, 285 - grow * 40, 'Foam cells (fat-filled macrophages)', 760, 250, {fs: 12, a: foam * (1 - cap * .5)}); }
    // stenosis meter
    const st = Math.round(grow * 72);
    G.readout(20, 20, 200, [['Narrowing ' + st + '%', st > 69 ? '#ff7060' : st > 40 ? '#ffb03a' : '#5fe08a'], [tx > .3 ? 'LDL target < 55 mg/dL' : 'Flow ' + (st > 69 ? 'limited on exertion' : 'normal at rest')]], 17);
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
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, 0, 1000, 600);
    // blood flow slows as it occludes
    G.flow(26, 5, (u, i) => [u * 1050 - 25, 40 + ((i * 31) % 230) * (1 - .6 * occ * Math.exp(-(((u * 1000 - 520) / 140) ** 2)))], .24 * (1 - occ * .85), (x, y, i) => G.rbc(x, y, 12, i));
    // plaque
    const pf = x => 470 - 140 * Math.exp(-(((x - 500) / 230) ** 2)); G.artwall(pf, 500, 580, 640); lipid(G, 500, 412, 178, 56);
    G.endo(x => pf(x) - 3, {n: 16, h: 9, skip: x => crack > .1 && Math.abs(x - 455) < 34});
    for (let i = 0; i < 6; i++) foamc(G, 380 + i * 48, 446 + (i % 2) * 12, 19, i);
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
      G.clot(465, 330 - (20 + occ * 105), 150, 20 + occ * 120, 1, 5); ctx.restore();
      G.label(470, 180, 'Fibrin traps red cells: red clot', 620, 120, {fs: 13, col: '#ffb0a0', a: fib * (1 - tx * .8)}); }
    if (tx > .05) { G.swarm(10, 33, 60, 60, 300, 200, (x, y, i) => G.ion(x, y, ['ASA', 'P2Y12', 'Hep'][i % 3], ['#7af0a0', '#80c8ff', '#ffd080'][i % 3], 15, tx)); }
    const fl = Math.round(100 * (1 - occ * .95)); G.readout(20, 20, 160, [['Flow ' + fl + '%', fl < 30 ? '#ff6060' : fl < 70 ? '#ffb03a' : '#5fe08a']], 18);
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
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, y0 - H, 1000, 2 * H - gr * 70); ctx.save(); ctx.translate(0, y0 - H); ctx.scale(1, -1); G.artwall(() => 0, 10, 78, 130); G.endo(() => -3, {n: 16, h: 8}); ctx.restore();
    G.flow(24, 4, (u, i) => [u * 1050 - 25, y0 - H + 15 + ((i * 23) % Math.max(40, 2 * H - 30 - gr * 70))], .3 * (1 - tx * .3) * (.6 + beat * .8), (x, y, i) => G.rbc(x, y, 12, i));
    // wall layers below the lumen: intima, media (lamellae), adventitia
    const yi = y0 + H - gr * 70;
    const fy = yi + 10, fh = gr * (80 + beat * 14); G.artwall(() => yi, yi + 12, yi + 182, 640); G.endo(() => yi - 3, {n: 16, h: 8, skip: x => tear > .1 && Math.abs(x - 300) < 30}); G.label(120, yi + 5, 'Intima', 120, yi - 34, {fs: 12});
    G.label(880, fy + 80, 'Media: elastic lamellae + smooth muscle', 820, fy + 150, {fs: 12});
    G.label(880, fy + 200, 'Adventitia', 880, fy + 200, {fs: 12});
    // tear and false lumen
    const tx0 = 300;
    if (tear > .02) { ctx.fillStyle = '#3a0a12'; ctx.fillRect(tx0 - 14 * tear, yi - 2, 28 * tear, 14); G.label(tx0, yi, 'Intimal tear (entry)', tx0 - 120, yi - 60, {fs: 13, col: '#ffd0a0', a: tear}); G.arrow(tx0 - 30, y0, tx0, yi + 30, '#ffd070', 3, tear * (1 - tx)); }
    if (fl > .02) { const len = 650 * fl; ctx.fillStyle = '#4a0614'; ctx.strokeStyle = '#e89a90'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0 - 14, yi + 8); ctx.lineTo(tx0, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 + fh, tx0 + len, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 - fh * .25, tx0 + 16, fy + 26); ctx.lineTo(tx0 + 12, yi + 6); ctx.fill(); ctx.stroke();
      G.flow(12, 8, (u, i) => [tx0 + u * len, fy + 40 + Math.sin(u * Math.PI) * fh * (.2 + (i % 4) * .15)], .35 * (1 - tx * .9), (x, y, i) => G.rbc(x, y, 10, i, '#b01a28', gr));
      G.label(tx0 + len * .55, fy + 40 + fh * .4, 'False lumen', tx0 + len * .55, fy + 120, {fs: 14, b: 1, col: '#ffb0a0', a: fl});
      G.label(500, y0 - 40, 'True lumen', 500, y0 - H + 22, {fs: 13}); }
    // branch artery being covered
    if (mal > .02) { const bx = 760; ctx.fillStyle = G.mix('#3a0a12', '#262026', mal * (1 - tx)); ctx.fillRect(bx, y0 - H - 80, 46, 80); G.duct([[bx + 23, y0 - H + 4], [bx + 23, y0 - H - 110]], 23, {wall: '#c8505a', lum: mal * (1 - tx) > .4 ? '#2a2024' : '#5a0c18', wt: 14});
      G.label(bx + 23, y0 - H - 40, mal * (1 - tx) > .4 ? 'Branch cut off: no flow (malperfusion)' : 'Branch artery (e.g. renal, SMA)', 640, 30, {fs: 12, col: mal * (1 - tx) > .4 ? '#ff9080' : '#e8f6fa'});
      if (mal * (1 - tx) < .4) G.flow(5, 12, u => [bx + 23, y0 - H - u * 80], .4, (x, y, i) => G.rbc(x, y, 8, i)); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(150, y0 - H + 6, 380, 2 * H - 20); ctx.restore(); G.label(340, y0 - H + 30, 'Stent graft seals the entry tear', 340, 30, {fs: 13, col: '#c8f0ff', a: tx}); }
    const hr = Math.round(108 - tx * 50), sb = Math.round(176 - tx * 62);
    G.readout(20, 520, 230, [['HR ' + hr + '  SBP ' + sb, hr > 60 ? '#ffb03a' : '#5fe08a'], [tx > .5 ? 'Target: HR < 60, SBP 100–120' : 'Shear on the flap: high']], 18);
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
    G.art('heart', 455, 610, 330); const AP = [[420, 560], [404, 440], [398, 330], [420, 235], [470, 170], [545, 140], [615, 150], [656, 200], [662, 270], [656, 420], [650, 620]]; for (const [P, n, lx, ly] of [[[[476, 150], [462, 90], [440, 20]], 'Brachiocephalic', 340, 60], [[[545, 130], [546, 70], [545, 5]], 'Left carotid', 470, 24], [[[612, 142], [646, 90], [684, 22]], 'Left subclavian', 800, 60]]) { G.duct(P, 13, {wall: '#c8444a', lum: '#6a0c16', wt: 8}); G.label(...P[1], n, lx, ly, {fs: 12}); } G.duct(AP, 35, {wall: '#c04a4c', lum: '#5a0a14', wt: 15}); G.flow(26, 61, u => G.along(AP, u), .16, (x, y, i) => G.rbc(x + (hash(i) - .5) * 40, y + (hash(i * 3) - .5) * 24, 9, i));
    G.label(430, 560, 'Aortic valve and coronaries', 190, 560, {fs: 12});
    // flaps
    const flap = (t0, t1, a) => { ctx.save(); ctx.globalAlpha = a; for (const [w, q, off] of [[24, 'rgba(60,4,20,.75)', 22], [6, '#8a4a40', 9], [3.5, '#fbe4d0', 9]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const t = t0 + (t1 - t0) * k / 40; const p = pt(t); const wv = off + Math.sin(k * .9 + G.t * 5) * (off < 20 ? 3 : 1); k ? ctx.lineTo(p[0] + wv, p[1]) : ctx.moveTo(p[0] + wv, p[1]); } ctx.stroke(); } ctx.restore(); };
    const pt = t => t < .5 ? bez([420, 560], [400, 420], [380, 200], [500, 150], t * 2) : t < .75 ? bez([500, 150], [620, 110], [680, 170], [660, 260], (t - .5) * 4) : [660 - (t - .75) * 40, 260 + (t - .75) * 4 * 340];
    const bez = (a, b, c, d, t) => [0, 1].map(j => (1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * d[j]);
    if (A > .02) { flap(.1, 1, A * (1 - tx)); G.label(390, 330, 'Type A: flap in the ascending aorta', 200, 300, {fs: 14, b: 1, col: '#ffb0a0', a: A});
      G.glow(420, 590, 90, '#ffd060', .3 * A * (1 - tx)); G.label(470, 600, 'Tamponade, AR, coronary', 700, 580, {fs: 12, col: '#ffd0a0', a: A * (1 - tx)}); }
    if (B > .02) { flap(.66, 1, B * (1 - tx)); G.label(660, 420, 'Type B: starts past the left subclavian', 820, 380, {fs: 14, b: 1, col: '#ffb0a0', a: B}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(640, 180); ctx.lineTo(655, 420); ctx.stroke(); ctx.restore(); G.label(655, 300, B > .5 ? 'TEVAR' : 'Graft replacement', 820, 250, {fs: 13, col: '#c8f0ff', a: tx}); }
    if (arm > .02) { G.readout(20, 20, 230, [['Right arm 168/94'], ...(arm > .3 ? [['Left arm 132/76 (weak)', '#ffb03a']] : [])], 17);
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
    ctx.save(); ctx.globalAlpha = .5; G.art('spine', cx - 6, 330, 270); ctx.restore(); G.art('kidney', 170, 170, 130, {flip: true}); G.art('kidney', 670, 170, 130); for (const s of [-1, 1]) { G.duct([[cx + s * 30, 128], [cx + s * 110, 132], [cx + s * 205, 172]], 9, {wall: '#c8444a', lum: '#6a0c16', wt: 6}); G.duct([[cx + s * 14, bot - 24], [cx + s * 60, 560], [cx + s * 118, 620]], 19, {wall: '#c8444a', lum: '#6a0c16', wt: 9}); }
    G.label(cx + 120, 134, 'Renal artery', cx + 340, 50, {fs: 12}); G.label(cx + 92, 590, 'Iliac artery', cx + 230, 560, {fs: 12});
    // aorta outline
    const half = y => { const b = Math.exp(-(((y - 330) / 120) ** 2)); return 34 + b * 34 * bulge * 2.2; };
    for (const [e, q] of [[17, '#d8b098'], [13, '#c8505a'], [6, '#f0c890'], [3.5, '#d88a88']]) { ctx.fillStyle = q; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y) - e, y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y) + e - (rup > .3 && y > 320 && y < 380 ? e - 1 : 0), y); ctx.fill(); }
    // mural thrombus then lumen
    ctx.fillStyle = '#8a3a30'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y), y); ctx.fill(); if (lap > .1) for (let k = 1; k < 7; k++) for (const s of [-1, 1]) { const t = k / 7, L = y => 30 + Math.exp(-(((y - 330) / 120) ** 2)) * 30 * Math.min(1, bulge); ctx.strokeStyle = k % 2 ? 'rgba(238,190,150,.55)' : 'rgba(70,14,16,.6)'; ctx.lineWidth = 3.4; ctx.beginPath(); for (let y = top + 90; y <= bot - 30; y += 8) ctx.lineTo(cx + s * (L(y) + (half(y) - L(y)) * t + Math.sin(y * .08 + k) * 2.5), y); ctx.stroke(); }
    const lum = y => 30 + Math.exp(-(((y - 330) / 120) ** 2)) * 30 * Math.min(1, bulge);
    ctx.fillStyle = tx > .3 ? '#2a1a20' : '#4a0a14'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - (lap > .1 ? lum(y) : half(y)), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + (lap > .1 ? lum(y) : half(y)), y); ctx.fill();
    if (lap > .1) G.label(cx - half(330) + 14, 330, 'Mural thrombus', cx - 290, 400, {fs: 12, a: lap});
    G.flow(20, 4, (u, i) => [cx + ((i * 17) % 50 - 25), top + u * (bot - top)], .3, (x, y, i) => G.rbc(x, y, 10, i, '#b81a28', 1 - tx * .6));
    // MMP particles chewing elastin
    if (weak > .05) { G.swarm(16, 11, cx + half(330) - 10, 250, 40, 160, (x, y) => G.dot(x, y, 4, '#c0ff60', 5, weak * (1 - lap * .5))); G.label(cx + half(330) + 10, 290, 'MMPs digest elastin', 780, 230, {fs: 12, col: '#d0ff90', a: weak}); }
    // Laplace readout
    const diam = (2 * (1 + bulge * 1.5)).toFixed(1), T = Math.round(100 * (1 + bulge * 1.5) / (1 - weak * .35));
    G.readout(740, 360, 240, [['Diameter ' + diam + ' cm', diam >= 5.5 ? '#ff6060' : diam >= 3 ? '#ffb03a' : '#5fe08a'], ['Wall tension ' + T + '%'], ['T = P × r ÷ wall', '#9fb3c2']], 18);
    // rupture
    if (rup > .02) { ctx.save(); ctx.globalAlpha = rup; G.clot(cx + half(350) + 80, 380, 120 * rup, 78 * rup, 1, 4); ctx.restore();
      G.flow(10, 17, u => [cx + half(350) + u * 120, 360 + u * 30], .5, (x, y, i) => G.rbc(x, y, 9, i, '#d01a28', rup)); G.label(cx + half(350) + 120, 400, 'Retroperitoneal bleed', 820, 520, {fs: 13, col: '#ff9080', a: rup}); }
    // EVAR graft
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.fillStyle = 'rgba(214,226,236,.5)'; ctx.fillRect(cx - 30, 150, 60, 330); ctx.strokeStyle = '#eaf2f8'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 30, 150); ctx.lineTo(cx + s * 30, 480); ctx.lineTo(cx + s * 100, 590); ctx.stroke(); }
      for (let y = 160; y < 480; y += 18) { ctx.beginPath(); for (let q = 0; q <= 8; q++) ctx.lineTo(cx - 30 + q * 7.5, y + (q % 2) * 14); ctx.stroke(); } ctx.restore(); G.label(cx, 230, 'Stent graft: sac excluded', 140, 330, {fs: 13, col: '#c8f0ff', a: tx}); }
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
    const EL = (a, b, q, s, w = 2) => { ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, G.TAU); ctx.fillStyle = q; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.stroke(); } };
    EL(268, 256, '#c8886c', '#f0c4a8', 4); EL(258, 246, '#ecc878'); for (let i = 0; i < 300; i++) { const a = i * 2.4, q = .885 + G.hash(i) * .1; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 258 * q, cy + Math.sin(a) * 246 * q, 8, 7, 0, 0, G.TAU); ctx.fillStyle = i % 2 ? '#f6dc98' : '#e8c070'; ctx.fill(); ctx.strokeStyle = 'rgba(170,120,50,.5)'; ctx.lineWidth = 1; ctx.stroke(); } EL(226, 214, '#d8a890', '#fbf4e6', 5);
    const s0 = 1 + sw * .06, dc = G.mix('#b84a48', '#5a3a4a', dead), comps = [['Superficial posterior', cx - 14, cy + 124, 178 * s0, 76 * s0, .02, 170, 560], ['Deep posterior', cx - 26, cy + 14, 142 * s0, 46 * s0, -.06, 90, 90], ['Lateral', cx + 172, cy + 8, 44 * s0, 74 * s0, .12, 800, 372], ['Anterior', cx + 96, cy - 118, 104 * (1 + sw * .1), 62 * (1 + sw * .14), .42, 690, 40]]; ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 226, 214, 0, 0, G.TAU); ctx.clip(); ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 40, cy - 80); ctx.lineTo(cx + 116, cy - 14); ctx.stroke(); comps.forEach(([n, x, y, rx, ry, a], i) => G.muscut(x, y, rx, ry, a, {col: i === 3 ? dc : G.mix('#b84a48', '#5a3a4a', dead * .7), seed: i + 2, lw: 4 + sw * 2})); ctx.restore();
    ctx.save(); ctx.translate(cx - 86, cy - 104); ctx.rotate(-.5); G.bonering(0, 0, 76, .8); ctx.restore(); G.bonering(cx + 122, cy - 12, 26, .9); G.label(cx - 86, cy - 104, 'Tibia', 200, 24, {fs: 12}); G.label(cx + 122, cy - 12, 'Fibula', 860, 330, {fs: 12}); comps.forEach(([n, x, y, rx, ry, a, lx, ly]) => G.label(x + (n === 'Anterior' ? 30 : 0), y - (n === 'Anterior' ? 20 : 0), n, lx, ly, {fs: 12}));
    // vessels: artery stays open, vein collapses, capillaries stop
    const vx = cx + 78, vy = cy - 74; G.artery(vx, vy, 13, .2); ctx.fillStyle = '#8a80d0'; ctx.beginPath(); ctx.ellipse(vx + 24, vy + 7, 12, 2.5 + 9 * (1 - ven * .85), 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#2a2070'; ctx.beginPath(); ctx.ellipse(vx + 24, vy + 7, 9, .8 + 6.5 * (1 - ven * .9), 0, 0, G.TAU); ctx.fill(); G.dot(vx - 21, vy - 4, 8, '#8a6a30', 0); G.dot(vx - 21, vy - 4, 6.4, '#f2e0a0', 0); for (const [X, Y, r] of [[-60, 66, 11], [30, 66, 10]]) { G.artery(cx + X, cy + X * 0 + 58, r, .2); ctx.fillStyle = '#7a70c8'; ctx.beginPath(); ctx.ellipse(cx + X + 20, cy + 60, 9, 7, 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#2a2070'; ctx.beginPath(); ctx.ellipse(cx + X + 20, cy + 60, 6, 4.5, 0, 0, G.TAU); ctx.fill(); }
    G.label(vx, vy, 'Anterior tibial artery (open)', 760, 120, {fs: 12}); G.label(vx + 24, vy + 7, ven > .3 ? 'Vein squashed flat' : 'Veins', 760, 160, {fs: 12, col: ven > .3 ? '#ffb0a0' : '#e8f6fa'}); G.label(vx - 21, vy - 4, dead > .3 ? 'Nerve ischemic' : 'Deep fibular nerve', 760, 200, {fs: 12});
    G.flow(18, 7, (u, i) => [cx + 60 + Math.cos(i) * 40 + u * 60, cy - 130 + Math.sin(i * 2) * 34], .4 * (1 - ven * .95), (x, y, i) => G.rbc(x, y, 5, i, '#c8242c', 1 - ven * .8));
    if (sw > .05) for (let i = 0; i < 12; i++) G.arrow(cx + 96 + Math.cos(i / 12 * G.TAU) * 56, cy - 118 + Math.sin(i / 12 * G.TAU) * 34, cx + 96 + Math.cos(i / 12 * G.TAU) * 94, cy - 118 + Math.sin(i / 12 * G.TAU) * 58, '#ffd070', 2, sw * .7);
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(cx + 230, cy - 120); ctx.lineTo(cx + 250, cy + 30); ctx.moveTo(cx - 200, cy + 40); ctx.lineTo(cx - 190, cy + 180); ctx.stroke(); ctx.restore(); G.label(cx + 240, cy - 50, 'Fasciotomy incisions', 760, 300, {fs: 13, col: '#c8f0ff', a: tx}); }
    const cp = Math.round(8 + sw * 30 + ven * 12), dia = 74, dp = dia - cp;
    G.readout(740, 400, 240, [['Compartment ' + cp + ' mmHg', cp > 30 ? '#ff6060' : '#5fe08a'], ['Diastolic BP ' + dia], ['Delta P ' + dp + (dp < 30 ? '  → fasciotomy' : ''), dp < 30 ? '#ff6060' : '#5fe08a'], ['Pulse ' + (dead > .5 ? 'often still present' : 'present'), '#9fb3c2']], 17);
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
    ctx.fillStyle = G.mix('#1c2430', '#24405a', (hp + leak) * .5); ctx.fillRect(0, 0, 1000, 600); G.tissue(0, 0, 1000, 600, G.mix('#7a4e52', '#6a6a80', (hp + leak) * .4), 5, 130, .8);
    // capillary tube tapering
    G.tube(60, 940, y, r, {wall: '#e8a0a8', lum: '#4a1218', wt: 14});
    for (let i = 0; i < 9; i++) { const gx = 100 + i * 100; ctx.fillStyle = '#1c2430'; if (leak > .1) { ctx.fillRect(gx, y - r - 14, 8 * leak, 14); ctx.fillRect(gx, y + r, 8 * leak, 14); } }
    // glycocalyx
    for (let x = 70; x < 930; x += 10) for (const s of [-1, 1]) { ctx.strokeStyle = G.rgba('#9af0d0', .7 * (1 - leak * .8)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + s * (r - 2)); ctx.lineTo(x + Math.sin(G.t * 2 + x) * 2, y + s * (r - 12)); ctx.stroke(); }
    G.label(150, y - r + 8, 'Glycocalyx', 150, 120, {fs: 12, a: 1 - leak * .6});
    G.flow(20, 3, (u, i) => [60 + u * 880, y + ((i * 19) % 80) - 40], .2, (x, yy, i) => G.rbc(x, yy, 12, i));
    // albumin
    const na = Math.round(26 * (1 - alb * .6)); for (let i = 0; i < na; i++) G.protein(80 + hash(i) * 840, y - 42 + hash(i + 5) * 84, 10, '#f0d070', {seed: 3});
    G.label(300, y + 10, alb > .3 ? 'Little albumin: weak pull' : 'Albumin (oncotic pull)', 300, 400, {fs: 12, col: '#ffe090'});
    // fluid out arrows (arterial end) and back in
    const out = .5 + hp * .9 + leak * .6 + alb * .2;
    for (let i = 0; i < 5; i++) { G.arrow(150 + i * 70, y - r - 16, 150 + i * 70, y - r - 40 - out * 40, '#80c8ff', 3, .9); G.arrow(150 + i * 70, y + r + 16, 150 + i * 70, y + r + 40 + out * 40, '#80c8ff', 3, .9); }
    for (let i = 0; i < 3; i++) G.arrow(680 + i * 80, y + r + 70, 680 + i * 80, y + r + 22, '#80c8ff', 2, Math.max(.15, .7 - alb * .5 - leak * .4));
    G.swarm(Math.round(20 + out * 30), 4, 60, 40, 880, 120, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7)); G.swarm(Math.round(20 + out * 30), 8, 60, 400, 880, 130, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7));
    if (leak > .05) G.swarm(14, 12, 100, 420, 800, 100, (x, yy) => G.protein(x, yy, 10, '#f0d070', {seed: 3, a: leak}));
    // lymphatic
    G.duct([[90, 556], [300, 540], [520, 560], [740, 558], [1010, 534]], 15, {wall: '#a8c878', lum: '#3a4a28', wt: 8, cap: 'round'}); G.label(800, 555, 'Lymphatic drains extra fluid', 820, 500, {fs: 12, col: '#d0f0a0'});
    G.text(160, 40, 'Arterial end', {fs: 14, col: '#ff9080'}); G.text(860, 40, 'Venous end', {fs: 14, col: '#a0a0ff'});
    const P = Math.round(35 + hp * 15), O = Math.round(25 - alb * 12 - leak * 6);
      G.readout(740, 360, 240, [['Push out (Pc) ' + P + ' mmHg', P > 40 ? '#ffb03a' : '#cfdbe4'], ['Pull in (πc) ' + O + ' mmHg', O < 20 ? '#ffb03a' : '#cfdbe4'], [(P - O > 14 ? 'Edema forming' : 'Balanced: lymph keeps up'), P - O > 14 ? '#ff7060' : '#5fe08a']], 16);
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
    for (const s of [-1, 1]) { const X = x + s * (w0 + 84 - squeeze * 18), W = 58 + squeeze * 16, mp = () => { ctx.beginPath(); ctx.moveTo(X, -20); ctx.bezierCurveTo(X - W * 1.35, 130, X - W * 1.2, 430, X - 8, 620); ctx.lineTo(X + 8, 620); ctx.bezierCurveTo(X + W * 1.2, 430, X + W * 1.35, 130, X, -20); ctx.closePath(); }; mp(); const g = ctx.createLinearGradient(X - W, 0, X + W, 0); g.addColorStop(0, '#7a2028'); g.addColorStop(.4, '#d0645e'); g.addColorStop(1, '#8a2a30'); ctx.fillStyle = g; ctx.fill(); ctx.save(); mp(); ctx.clip(); for (let i = -7; i <= 7; i++) { ctx.strokeStyle = i % 2 ? 'rgba(255,196,180,.4)' : 'rgba(80,10,18,.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X, -20); ctx.bezierCurveTo(X + i * W * .19, 130, X + i * W * .17, 430, X + i, 620); ctx.stroke(); } for (let y = 40; y < 560; y += 9) { ctx.strokeStyle = 'rgba(90,14,24,.16)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - W, y); ctx.lineTo(X + W, y + 3); ctx.stroke(); } ctx.restore(); mp(); ctx.strokeStyle = '#e8c8bc'; ctx.lineWidth = 2.5; ctx.stroke(); }
    G.label(x + w0 + 60, 150, up ? 'Calf contracts: squeezes the vein' : 'Calf relaxes', 640, 90, {fs: 13});
    // deep vein
    const w = w0 - squeeze * 14; G.duct([[x, -20], [x, 200], [x, 400], [x, 620]], w, {wall: '#8a80c8', lum: '#241848', wt: 13});
    // valves at y 180, 380
    for (const vy of [160, 360]) { const closed = !up; const gap = closed ? fail * w * .9 : w * .8; ctx.strokeStyle = '#5a4a90'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(222,212,246,.94)';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * w, vy + 40); ctx.bezierCurveTo(x + s * w * .7, vy + 34, x + s * (gap / 2 + 6), vy + 20, x + s * gap / 2, vy - (closed ? 26 : 56)); ctx.bezierCurveTo(x + s * (gap / 2 + 14), vy + 2, x + s * w * .82, vy + 14, x + s * w, vy + 22); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      G.label(x + w, vy, closed ? (fail > .3 ? 'Leaflets do not meet: reflux' : 'Valve closed') : 'Valve open', 150, vy - 20, {fs: 12, col: closed && fail > .3 ? '#ffb0a0' : '#e8f6fa'}); }
    // blood moving
    const dir = up ? -1 : (fail > .3 ? 1 : 0); G.flow(18, 5, (u, i) => [x - w + 10 + ((i * 13) % Math.max(10, 2 * w - 20)), dir < 0 ? 560 - u * 520 : 40 + u * 520], dir ? .5 : .02, (xx, yy, i) => G.rbc(xx, yy, 9, i, '#6a2a5a'));
    G.arrow(x, 300, x, dir < 0 ? 200 : dir > 0 ? 400 : 300, dir > 0 ? '#ff8060' : '#80c8ff', 4, dir ? .9 : 0);
    // skin panel
    ctx.save(); ctx.beginPath(); ctx.roundRect(690, 240, 285, 300, 14); ctx.clip(); ctx.save(); ctx.translate(560, 250); ctx.scale(.62, .62); G.skin(20, 480, {}); ctx.restore(); if (skin > .05) { ctx.fillStyle = G.rgba('#5a2c14', .42 * skin); ctx.fillRect(690, 262, 285, 90); G.pipe([[690, 470], [740, 420], [780, 476], [820, 420], [860, 474], [905, 420], [980, 452]], 9 + skin * 6, '#8a80d0', '#2a1c60'); const u = 66 * skin; ctx.fillStyle = '#1a0a0c'; ctx.beginPath(); ctx.moveTo(840 - u, 236); ctx.quadraticCurveTo(840 - u * .8, 300, 840, 304 + 26 * skin); ctx.quadraticCurveTo(840 + u * .8, 300, 840 + u, 236); ctx.fill(); ctx.strokeStyle = '#c84a50'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#f0c890'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#5a4048'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(690, 240, 285, 300, 14); ctx.stroke();
    if (skin > .05) { G.swarm(34, 6, 700, 290, 260, 60, (xx, yy) => G.dot(xx, yy, 4, '#7a3a14', 0, skin)); G.label(840, 316, 'Venous ulcer (medial ankle)', 830, 570, {fs: 12, col: '#ffd0a0', a: skin}); G.label(730, 320, 'Hemosiderin staining', 800, 210, {fs: 12, a: skin});
}
    else G.text(830, 562, 'Healthy skin', {fs: 14});
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx * .5; ctx.fillStyle = '#c8d8e8'; for (let k = 0; k < 10; k++) ctx.fillRect(x - w0 - 140, 60 + k * 50, 2 * (w0 + 140), 6); ctx.restore(); G.label(x - w0 - 120, 520, 'Compression narrows the vein', 140, 560, {fs: 13, col: '#c8f0ff', a: tx}); }
    const p = Math.round(up ? 30 : 30 + fail * 55); G.readout(700, 30, 260, [['Ankle vein pressure ' + p, p > 60 ? '#ff7060' : '#5fe08a']], 17);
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
    ctx.fillStyle = '#dcb498'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, G.TAU); ctx.fill(); for (let i = 0; i < 260; i++) { const a = hash(i * 3) * G.TAU, q = R - 48 + hash(i * 7) * 46, w = .1 + hash(i) * .16; ctx.strokeStyle = i % 3 ? 'rgba(255,240,222,.6)' : 'rgba(140,86,60,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, q, a, a + w); ctx.stroke(); } G.label(cx - R + 20, cy, 'Adventitia', 80, 80, {fs: 12});
    ctx.fillStyle = '#8a2c38'; ctx.beginPath(); ctx.arc(cx, cy, R - 50, 0, G.TAU); ctx.fill(); for (let j = 0; j < 3; j++) { const q = R - 60 - j * 18, n = 20 - j * 2; for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * G.TAU; G.spindle(cx + Math.cos(a) * q, cy + Math.sin(a) * q, G.TAU * q / n * .6, 10, {rot: a + Math.PI / 2, sq: .3}); } } G.label(cx, cy - R + 75, 'Media', 500, 50, {fs: 12});
    ctx.strokeStyle = gc > .4 ? '#c8b080' : '#f0e0a8'; ctx.lineWidth = 6; ctx.setLineDash(gc > .1 ? [18 - gc * 10, 6 + gc * 14] : []); ctx.beginPath(); ctx.arc(cx, cy, R - 110, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]);
    G.label(cx + R - 110, cy, gc > .3 ? 'Broken internal elastic lamina' : 'Internal elastic lamina', 760, 300, {fs: 12});
    const lr = (R - 120) * (1 - clos * .78); ctx.fillStyle = '#e8c4b0'; ctx.beginPath(); ctx.arc(cx, cy, R - 114, 0, G.TAU); ctx.fill(); for (let i = 0; i < 90; i++) { const q = lr + hash(i * 3) * (R - 116 - lr), a = hash(i * 7) * G.TAU; ctx.strokeStyle = i % 2 ? 'rgba(255,246,236,.6)' : 'rgba(160,96,80,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, q, a, a + .3); ctx.stroke(); }
    ctx.fillStyle = '#4a0a14'; ctx.beginPath(); ctx.arc(cx, cy, lr, 0, G.TAU); ctx.fill(); { const n = Math.max(8, Math.round(lr / 6)); for (let i = 0; i < n; i++) { const a = i / n * G.TAU; ctx.save(); ctx.translate(cx + Math.cos(a) * lr, cy + Math.sin(a) * lr); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#f0b8b4'; ctx.beginPath(); ctx.ellipse(0, 0, G.TAU * lr / n * .52, 5.5, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#8a3a4a'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#5a3490'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.4, 0, 0, G.TAU); ctx.fill(); ctx.restore(); } } if (clos > .2) G.label(cx, cy - lr - (R - 114 - lr) / 2, 'Thickened intima', 760, 220, {fs: 12, col: '#ffd0a0'});
    G.flow(Math.round(4 + 14 * (1 - clos)), 3, (u, i) => [cx + Math.cos(i * 2.3) * lr * .6 * u, cy + Math.sin(i * 2.3) * lr * .6 * u], .3, (x, y, i) => G.rbc(x, y, 10, i));
    // vasa vasorum + dendritic cells
    for (let i = 0; i < 8; i++) { const a = i / 8 * G.TAU; G.dot(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18), 5, '#c01a28'); }
    if (inf > .02) { G.swarm(Math.round(34 * inf), 5, cx - R, cy - R, 2 * R, 2 * R, (x, y, i) => { const d = Math.hypot(x - cx, y - cy); if (d < R - 20 && d > R - 120 - clos * 60) i % 2 ? G.wbc(x, y, 11, inf, '#d0e0ff') : G.dot(x, y, 6, '#9ab0ff', 4, inf); });
      G.label(cx - R + 60, cy + 120, 'T cells + macrophages', 80, 540, {fs: 12, col: '#c0d0ff', a: inf}); G.swarm(14, 9, 40, 40, 920, 520, (x, y) => G.ion(x, y, 'IL-6', '#ffa060', 13, inf * .7)); }
    if (gc > .02) for (let i = 0; i < 6; i++) { const a = i / 6 * G.TAU + .3, x = cx + Math.cos(a) * (R - 110), y = cy + Math.sin(a) * (R - 110); G.cell(x, y, 32, 26, {fill: '#d8b8d8', edge: '#7a4a90', nuc: false, alpha: gc, seed: i + 50, org: 0}); for (let k = 0; k < 11; k++) { const b = k / 11 * 5 + .6; G.dot(x + Math.cos(b) * 21, y + Math.sin(b) * 16, 4.4, '#5a2a90', 0, gc); } }
    if (gc > .1) G.label(cx + Math.cos(.3) * (R - 110), cy + Math.sin(.3) * (R - 110), 'Giant cells', 760, 380, {fs: 12, col: '#e0d0ff', a: gc});
    const cr = Math.round(5 + inf * 95 * (1 - tx * .9)), esr = Math.round(10 + inf * 80 * (1 - tx * .7)), fl = Math.round(100 * (1 - clos * .85));
    G.readout(720, 440, 260, [['CRP ' + cr + '  ESR ' + esr, cr > 20 ? '#ffb03a' : '#5fe08a'], ['Lumen flow ' + fl + '%', fl < 40 ? '#ff6060' : '#5fe08a'], [fl < 40 ? 'Risk: sudden blindness' : 'Vision safe so far', fl < 40 ? '#ff9080' : '#cfdbe4']], 17);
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
    G.inblood({a: .3});
    G.flow(16, 2, (u, i) => [u * 1050 - 25, 90 + (i * 23) % 360], .15, (x, y, i) => G.rbc(x, y, 12, i, '#c8242c', .7));
    const n = Math.round(22 * (1 - act * .55));
    for (let i = 0; i < n; i++) { const x = 60 + hash(i) * 880 + Math.sin(G.t + i) * 10, y = 100 + hash(i + 3) * 340; G.platelet(x, y, 19, act, 1);
      if (i % 2 === 0 && tx < .95) { G.protein(x + 26, y - 20, 14, '#e8b84a', {seed: 5, a: 1 - tx}); for (let k = 0; k < 6; k++) G.dot(x + 10 + k * 7, y - 20 + Math.sin(k * 1.9) * 5, 4, k % 2 ? '#8fd4e8' : '#f0e070', 0, 1 - tx); if (ab > .1) for (const [p, q, r, an] of [[0, -2, 6, 1.57], [-10, -15, 7, .9], [10, -15, 7, 2.2]]) G.protein(x + 27 + p, y - 44 + q, r + 2, '#b08ae0', {ry: r * .7, rot: an, seed: 2, a: ab * (1 - tx)}); } }
    G.label(80, 120, 'Platelet + PF4 + Heparin (H)', 200, 20, {fs: 12}); if (ab > .1) G.label(400, 200, 'IgG antibody (Y) on the complex', 520, 20, {fs: 12, col: '#d0ff90', a: ab * (1 - tx)});
    if (thr > .02) { G.swarm(30, 7, 60, 90, 880, 360, (x, y, i) => G.ion(x, y, 'IIa', '#ff8060', 11, thr * .8));
      ctx.save(); ctx.globalAlpha = thr; G.clot(760, 400, 190, 100, 1, 4); ctx.restore();
      G.label(760, 380, 'Clot despite low platelets', 760, 550, {fs: 13, col: '#ffb0a0', a: thr}); }
    if (tx > .05) G.swarm(10, 15, 60, 100, 500, 300, (x, y) => G.ion(x, y, 'Arg', '#7af0a0', 13, tx));
    const plt = Math.round(240 * (1 - G.on(2) * .6 * (1 - tx * .6)));
    G.readout(20, 500, 260, [['Platelets ' + plt + ' K/µL', plt < 150 ? '#ffb03a' : '#5fe08a'], ['Day ' + (5 + Math.round(G.on(1) * 3)) + ' of heparin']], 18);
  }});
})();
