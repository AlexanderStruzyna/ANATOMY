// Kidney close-ups, set 2 (2026-12-20): glomerulus, RAAS, stones, dialysis, ADH, rhabdo, pyelonephritis, CKD
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'renal';
const bug = (G, x, y, i, a = 1, col = '#ff9060') => { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(i * 1.3 + G.t * .3); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = G.mix(col, '#000000', .3); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-15, 4 * Math.sin(G.t * 6 + i), -19, 0); ctx.stroke(); ctx.restore(); };

S.push({id: 'glomerulus', sim: SIM, lv: 'Tissue', title: 'The glomerulus: filtration, nephrotic and nephritic', zout: 'raas', zin: 'atn',
  kw: /glomerul|gfr|egfr|protein|albumin|nephrotic|nephritic|hematuria|hematuria|rbc cast|podocyte|iga|lupus|anca|minimal change|membranous|fsgs|edema|edema|proteinuria|acr|pcr/i,
  steps: [
    {t: 'Blood enters the tuft', d: 'The <b>afferent arteriole</b> feeds a ball of capillaries; the narrower <b>efferent arteriole</b> drains it, holding pressure inside at about 50 mmHg. About 20% of the plasma is pushed out into Bowman\'s space: 180 L a day, a GFR of about 120 mL/min.'},
    {t: 'The three-layer filter', d: 'Fenestrated endothelium, the negatively charged <b>basement membrane</b>, and the interlocking foot processes of <b>podocytes</b> with slit diaphragms. Water, salt, glucose and urea pass; albumin (negative and large) and blood cells stay in.'},
    {t: 'Nephrotic: the podocytes fail', d: 'In minimal change, FSGS, membranous and diabetic disease the foot processes flatten (<b>effacement</b>). Albumin pours through: protein &gt; 3.5 g/day, low albumin, edema, high cholesterol, frothy urine and a tendency to clot (lost antithrombin).'},
    {t: 'Nephritic: the wall is inflamed', d: 'In IgA nephropathy, post-infectious, lupus, anti-GBM and ANCA vasculitis, immune attack breaks the capillary wall. Red cells squeeze through and get molded into <b>red cell casts</b>: blood in urine, hypertension, edema, falling GFR. Rapidly progressive forms make crescents and can destroy the kidney in weeks.'}],
  tx: {on: 'ACE inhibitor / immunosuppression', d: 'An <b>ACE inhibitor or ARB</b> (and an SGLT2 inhibitor) widens the efferent arteriole, lowering pressure in the tuft and cutting protein leak long term. Steroids treat minimal change; rapidly progressive nephritis needs urgent biopsy, pulse steroids, cyclophosphamide or rituximab, and plasma exchange for anti-GBM.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const zoom = G.on(1), neph = G.only(2), nit = G.on(3), tx = G.tx;
    const leakA = neph * (1 - tx * .6), leakR = nit * (1 - tx * .5);
    // Bowman's capsule
    ctx.fillStyle = '#2a1a1e'; ctx.beginPath(); ctx.arc(330, 300, 210, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#d8a0a8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(330, 300, 210, -2.6, 2.5); ctx.stroke();
    // afferent / efferent
    const effR = 10 + tx * 4;
    G.duct([[40, 200], [130, 230], [200, 260]], 16, {wall: '#c43a40', lum: '#7a0c14', wt: 5}); G.duct([[200, 340], [130, 370], [40, 400]], effR, {wall: '#c43a40', lum: '#7a0c14', wt: 5});
    G.label(80, 215, 'Afferent arteriole', 120, 120, {fs: 13}); G.label(80, 385, tx > .5 ? 'Efferent widened (ACE inhibitor)' : 'Efferent arteriole', 150, 470, {fs: 13, col: tx > .5 ? '#9ff0b0' : undefined});
    // capillary loops
    for (let i = 0; i < 7; i++) { const a = -1.1 + i * .37, r = 110 + (i % 2) * 40; const px = 330 + Math.cos(a) * r * .9, py = 300 + Math.sin(a) * r;
      G.duct([[210, 290], [px - 30, py], [px + 20, py + 10], [220, 310]], 12, {wall: G.mix('#d06070', '#e02040', leakR), lum: '#8a1420', wt: 4}); }
    G.flow(24, 2, (u, i) => { const a = -1.1 + (i % 7) * .37, r = 110 + (i % 2) * 40; const px = 330 + Math.cos(a) * r * .9, py = 300 + Math.sin(a) * r; return G.along([[210, 290], [px - 30, py], [px + 20, py + 10], [220, 310]], u); }, .35, (x, y, i) => G.rbc(x, y, 6, i));
    // filtrate into Bowman space and to tubule
    G.duct([[500, 420], [620, 470], [760, 470], [980, 470]], 22, {wall: '#d8b0a0', lum: '#3a3020', wt: 8});
    G.label(800, 470, 'Proximal tubule', 860, 560, {fs: 13});
    G.flow(14, 4, (u, i) => [260 + hash(i) * 200 + u * 120, 240 + hash(i + 1) * 140 + u * 100], .3, (x, y) => G.ion(x, y, 'Na', '#4aa8e8', 8));
    if (leakA > .05) G.flow(Math.round(20 * leakA), 6, (u, i) => G.along([[300 + hash(i) * 150, 260 + hash(i + 2) * 100], [500, 420], [980, 470]], u), .25, (x, y) => G.ion(x, y, 'Alb', '#f0e060', 13));
    if (leakR > .05) G.flow(Math.round(10 * leakR), 8, (u, i) => G.along([[300 + hash(i) * 150, 260 + hash(i + 2) * 100], [500, 420], [980, 470]], u), .25, (x, y, i) => G.rbc(x, y, 7, i, '#d0303c'));
    if (leakR > .3) { ctx.save(); ctx.globalAlpha = leakR; ctx.fillStyle = '#b02030'; ctx.beginPath(); ctx.ellipse(880, 470, 60, 14, 0, 0, G.TAU); ctx.fill(); ctx.restore(); G.label(880, 470, 'Red cell cast', 900, 400, {fs: 13, col: '#ff9090'}); }
    // magnified filter inset
    if (zoom > .05) { ctx.save(); ctx.globalAlpha = zoom; ctx.fillStyle = 'rgba(8,12,18,.92)'; ctx.fillRect(600, 40, 380, 260); ctx.strokeStyle = '#3a5566'; ctx.strokeRect(600, 40, 380, 260);
      G.text(790, 60, 'THE FILTER, MAGNIFIED', {fs: 12, col: '#9fb3c2'});
      ctx.fillStyle = '#c84a58'; ctx.fillRect(610, 80, 360, 30); for (let k = 0; k < 9; k++) { ctx.fillStyle = '#05090d'; ctx.fillRect(625 + k * 40, 88, 14, 14); } // endothelium pores
      ctx.fillStyle = '#7a6aa0'; ctx.fillRect(610, 115, 360, 22 + nit * 10 * (1 - tx * .5)); // GBM
      const eff = neph * (1 - tx * .7);
      for (let k = 0; k < 12; k++) { const fx = 620 + k * 30, w = 12 + eff * 18; ctx.fillStyle = '#e0b0d8'; ctx.beginPath(); ctx.ellipse(fx + 6, 150 + 8, w / 2, 10 - eff * 4, 0, 0, G.TAU); ctx.fill(); }
      ctx.fillStyle = '#e0b0d8'; ctx.beginPath(); ctx.ellipse(790, 220, 90, 40, 0, 0, G.TAU); ctx.fill(); G.dot(790, 220, 18, '#6a4a90');
      G.text(612, 96, 'Endothelium', {fs: 11, al: 'left', col: '#ffe0e0'}); G.text(612, 126, 'Basement membrane (–)', {fs: 11, al: 'left', col: '#ffffff'}); G.text(790, 278, eff > .3 ? 'Foot processes flattened' : 'Podocyte foot processes', {fs: 12, col: eff > .3 ? '#ffb090' : '#e8eef5', box: [606, 262, 974, 292]});
      if (nit > .3) for (let k = 0; k < 3; k++) { G.wbc(660 + k * 120, 70, 12, nit * (1 - tx * .5)); }
      ctx.restore(); }
    const prot = (0.1 + leakA * 6 + leakR * 1.2).toFixed(1), alb = (4.2 - leakA * 2.2).toFixed(1);
    G.readout(20, 500, 380, [['Urine protein ' + prot + ' g/day   Albumin ' + alb, prot > 3.5 ? '#ff6060' : prot > .3 ? '#ffb03a' : '#5fe08a'], ['RBC in urine ' + (leakR > .3 ? 'many, dysmorphic' : 'none') + '   GFR ' + Math.round(110 - leakR * 60), leakR > .3 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'raas', sim: SIM, lv: 'Organ', title: 'Renin–angiotensin–aldosterone: how the kidney defends blood pressure', zin: 'glomerulus',
  kw: /renin|angiotensin|aldosteron|raas|ace inhibitor|acei|\barb\b|lisinopril|losartan|spironolactone|hypotension|blood pressure|renal artery stenosis|juxtaglomerular|macula densa|hyperkal/i,
  steps: [
    {t: 'The kidney senses low pressure', d: 'When blood pressure or volume falls (bleeding, dehydration, heart failure, sepsis), the <b>juxtaglomerular cells</b> in the afferent arteriole sense the drop, the <b>macula densa</b> senses less salt and sympathetic nerves fire. Renin is released.'},
    {t: 'Renin → angiotensin II', d: 'Renin cuts angiotensinogen (from the liver) to angiotensin I; <b>ACE</b>, mostly in the lung capillaries, turns it into <b>angiotensin II</b>.'},
    {t: 'Angiotensin II acts everywhere', d: 'It constricts arterioles (BP up), squeezes the <b>efferent</b> arteriole to keep GFR up, makes the proximal tubule reabsorb salt, triggers thirst and ADH, and makes the adrenal cortex release <b>aldosterone</b>.'},
    {t: 'Aldosterone saves salt, spends potassium', d: 'Aldosterone opens ENaC sodium channels and potassium channels in the collecting duct: sodium and water are kept, potassium and acid are lost.'}],
  tx: {on: 'ACE inhibitor / ARB', d: 'Blocking the system lowers BP, protects the heart and kidney long term, and reduces protein leak. But it removes the efferent squeeze: when the kidney is depending on it (dehydration, bilateral renal artery stenosis, with NSAIDs and diuretics, the "triple whammy"), <b>GFR falls</b>, creatinine rises and <b>potassium climbs</b>. Hold them in AKI and sick days.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#14121a', '#050408');
    const ren = G.on(1), act = G.on(2), ald = G.on(3), tx = G.tx, a2 = act * (1 - tx * .85), al = ald * (1 - tx * .8), s = G.step;
    const hot = (n, c) => [1, [c, .22 * n]];
    G.art('adrenal', 0, 0, .01);
    const at = G.man(265, 470, 1.62, {rest: 0, org: {kidneys: hot(s === 1 ? 1 : 0, '#ffd060'), liver: [.62 + .38 * G.only(1)], lungs: [.55 + .45 * G.only(2)], heart: [1]}, over: c => { for (const m of [-1, 1]) G.art('adrenal', m * 23, -65, 13, {flip: m < 0, tint: ['#ffc040', .5 * ald]}); G.pipe([[2, -112], [2, -60], [0, -8]], 4.2 - 1.2 * a2, '#c04a48', '#9a1420'); for (const m of [-1, 1]) { G.pipe([[0, -52], [m * 16, -51]], 2.4 - .7 * a2, '#c04a48', '#9a1420'); G.pipe([[0, -8], [m * 17, 24], [m * 22, 80]], 3 - 1 * a2, '#c04a48', '#9a1420'); } }});
    const K = at(24, -50), Lv = at(-14, -80), Lu = at(22, -140), Ad = at(23, -67), Ao = at(1, -20);
    if (ren > .05) G.flow(8, 2, u => G.along([K, at(4, -58), Lv], u), .3, (x, y) => G.ion(x, y, 'R', '#e8c04a', 10, ren));
    G.flow(Math.round(7 * ren), 3, u => G.along([Lv, at(2, -112), Lu], u), .3, (x, y) => G.ion(x, y, 'AI', '#c0d0e0', 9));
    if (act > .05) G.flow(Math.round(12 * a2 + 1), 4, (u, i) => G.along(i % 2 ? [Lu, at(3, -112), Ao] : [Lu, at(4, -100), Ad], u), .3, (x, y) => G.ion(x, y, 'AII', '#ff6060', 10));
    if (al > .05) G.flow(7, 6, u => G.along([Ad, at(30, -58), K], u), .4, (x, y) => G.ion(x, y, 'Al', '#f0a040', 9, al));
    G.label(...at(-30, -82), 'Liver: angiotensinogen', 105, 400, {fs: 13}); G.label(...at(36, -146), tx > .3 ? 'ACE blocked in the lungs' : 'Lungs: ACE', 440, 130, {fs: 13, col: tx > .3 ? '#9ff0b0' : undefined}); G.label(...at(32, -48), ren > .3 ? 'Kidney releases renin' : 'Kidney', 455, 330, {fs: 13}); G.label(...at(27, -69), 'Adrenal gland', 455, 255, {fs: 13});
    // an arteriole under the lens
    G.artery(660, 165, 118, a2 * .95); for (let i = 0; i < 9; i++) { const a = i / 9 * G.TAU + .2; if (a2 > .1) G.dot(660 + Math.cos(a) * 134, 165 + Math.sin(a) * 134, 6, '#ff6060', 6, a2); }
    G.label(728, 230, a2 > .3 ? 'Arteriole squeezed: pressure up' : 'Arteriole', 870, 275, {fs: 13});
    // a collecting duct cell between urine and blood
    ctx.fillStyle = '#5a4a1c'; ctx.fillRect(520, 340, 92, 260); ctx.fillStyle = '#5a0f18'; ctx.fillRect(900, 340, 100, 260); G.cell(755, 470, 148, 104, {fill: '#d8a0a8', edge: '#904050', nr: .3, seed: 3, wob: .012}); G.flow(6, 41, u => [950 + Math.sin(u * 7) * 22, 340 + u * 260], .25, (x, y, i) => G.rbc(x, y, 12, i));
    G.channel(609, 430, {col: '#4aa8e8', open: .2 + al * .8, w: 32, h: 46, ang: 1.57}); G.channel(609, 510, {col: '#a07ae8', open: .2 + al * .8, w: 32, h: 46, ang: 1.57}); G.channel(900, 470, {col: '#e0a050', open: .3 + al * .7, w: 34, h: 48, ang: 1.57});
    G.flow(Math.round(3 + al * 9), 3, u => [540 + u * 330, 430 + 36 * Math.sin(u * 3)], .3, (x, y) => G.ion(x, y, 'Na', '#4aa8e8', 10)); G.flow(Math.round(2 + al * 8), 5, u => [860 - u * 315, 510], .3, (x, y) => G.ion(x, y, 'K', '#a07ae8', 10));
    G.label(609, 418, 'Na⁺ channel: salt kept', 650, 325, {fs: 13}); G.label(609, 520, 'K⁺ lost in urine', 640, 588, {fs: 13}); G.text(560, 588, 'Urine', {fs: 13, col: '#f0e0a0'}); G.text(950, 588, 'Blood', {fs: 13, col: '#ffb0b0'});
    const bp = Math.round(84 + ren * 6 + a2 * 26 - tx * 8), k = (4.2 - al * .6 + tx * 1.1 * act).toFixed(1), cr = (1.0 + tx * act * .4).toFixed(1);
    G.readout(800, 20, 185, [['BP ' + bp + '/' + Math.round(bp * .62), bp < 90 ? '#ff6060' : '#5fe08a'], ['K⁺ ' + k + '  Cr ' + cr, k > 5 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'stone', sim: SIM, lv: 'Organ', title: 'Kidney stone: colic, blocked kidney and infection', zin: 'pyelo',
  kw: /stone|calcul|colic|nephrolith|urolith|ureter|hydroneph|flank pain|stent|nephrostomy|obstruct|uric acid|tamsulosin/i,
  steps: [
    {t: 'Normal flow', d: 'Urine leaves the renal pelvis and is pushed down the ureter by peristalsis waves. The ureter narrows at three points: the pelviureteric junction, where it crosses the iliac vessels, and the vesicoureteric junction.'},
    {t: 'A stone lodges', d: 'Most stones are <b>calcium oxalate</b> (also uric acid, struvite from infection, cystine). A stone sticks at a narrow point. The ureter spasms against it: <b>renal colic</b> from loin to groin, writhing, nausea, blood in the urine.'},
    {t: 'Back-pressure: hydronephrosis', d: 'Urine backs up; the pelvis and calyces swell (<b>hydronephrosis</b>). One blocked kidney usually leaves creatinine normal, but a single or both kidneys blocked causes post-renal AKI.'},
    {t: 'Infected and blocked', d: 'Bacteria behind the stone cannot drain: an <b>obstructed infected kidney</b> leads to pyonephrosis and urosepsis within hours. Antibiotics alone will not work.'}],
  tx: {on: 'Decompress: stent or nephrostomy', d: 'Small stones (&lt; 5–6 mm) usually pass with pain relief (NSAIDs) and tamsulosin. An infected obstructed kidney is an emergency: <b>ureteric stent</b> from below or a <b>percutaneous nephrostomy</b> from the back, plus antibiotics. Stones are removed later by ureteroscopy, shock-wave lithotripsy or PCNL. Prevent with fluids (urine &gt; 2.5 L/day), citrate, thiazides or allopurinol depending on the stone.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#1c1418', '#070507');
    const lodge = G.on(1), hyd = G.on(2) * (1 - G.tx * .8), inf = G.on(3) * (1 - G.tx * .7), tx = G.tx, ur = G.mix('#e6cf7a', '#b8a868', inf);
    const at = G.kidcut(250, 215, 1.18, {dil: hyd, ur, tint: ['#ff5030', .22 * inf]}), U0 = at(64, 92), U = [U0, [336, 400], [372, 470], [470, 520], [600, 522]];
    // ureter widened above the stone, narrow below
    const cut = .5, up = [], dn = []; for (let i = 0; i <= 12; i++) { up.push(G.along(U, i / 12 * cut)); dn.push(G.along(U, cut + i / 12 * (1 - cut))); }
    G.duct(dn, 7, {wall: '#d9a796', lum: ur, wt: 7}); G.duct(up, 7 + hyd * 9, {wall: '#d9a796', lum: ur, wt: 7});
    // bladder
    ctx.save(); ctx.translate(715, 505); for (const [q, col] of [[1, '#7a3a3a'], [.97, '#c9807a'], [.86, '#e8b8a4'], [.81, ur]]) { ctx.beginPath(); ctx.ellipse(0, 0, 128 * q, 82 * q, 0, 0, G.TAU); ctx.fillStyle = col; ctx.fill(); } ctx.strokeStyle = 'rgba(120,50,50,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 22; i++) { const a = i / 22 * G.TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 108, Math.sin(a) * 69); ctx.lineTo(Math.cos(a + .12) * 122, Math.sin(a + .12) * 78); ctx.stroke(); } ctx.restore(); G.label(715, 505, 'Bladder', 900, 470, {fs: 13});
    G.label(...at(-34, 0), hyd > .3 ? 'Swollen pelvis and cups (hydronephrosis)' : 'Cups and renal pelvis', 215, 25, {fs: 13}); if (lodge < .5) G.label(...G.along(U, .3), 'Ureter', 480, 400, {fs: 13});
    const sp = G.along(U, cut), spasm = lodge * (1 - tx) * G.pulse(1.2);
    const flow = 1 - lodge * (1 - tx * .9); G.flow(Math.round(2 + flow * 10), 3, u => G.along(U, u), .3, (x, y) => G.dot(x, y, 4, '#fff0a0', 3));
    // the stone, spiky calcium oxalate
    const rock = (x, y, R, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); for (let i = 0; i < 46; i++) { const an = hash(i) * G.TAU, q = Math.sqrt(hash(i + 7)) * R * .72, r = R * (.2 + hash(i + 3) * .2), X = Math.cos(an) * q, Y = Math.sin(an) * q * .86, g = ctx.createRadialGradient(X - r * .4, Y - r * .5, .5, X, Y, r); g.addColorStop(0, '#f0dcae'); g.addColorStop(.6, '#a88448'); g.addColorStop(1, '#5a3e1c'); ctx.fillStyle = g; ctx.beginPath(); for (let j = 0; j < 6; j++) ctx.lineTo(X + Math.cos(j * 1.05 + i) * r * (j % 2 ? 1.15 : .8), Y + Math.sin(j * 1.05 + i) * r * (j % 2 ? 1.15 : .8)); ctx.closePath(); ctx.fill(); } ctx.restore(); };
    if (lodge > .05 && tx < .95) { G.glow(sp[0], sp[1], 60 + spasm * 40, '#ff4020', .34 * lodge * (1 - tx)); rock(sp[0], sp[1], 15, lodge * (1 - tx)); }
    // lens on the stuck place
    { ctx.save(); ctx.beginPath(); ctx.arc(640, 215, 165, 0, G.TAU); ctx.fillStyle = '#150b0d'; ctx.fill(); ctx.save(); ctx.clip(); G.tissue(470, 50, 340, 340, '#7a4640', 5, 90); G.duct([[640, 40], [640, 215]], 44 + 18 * hyd, {wall: '#d9a796', lum: ur, wt: 34}); G.duct([[640, 214], [640, 400]], 44 - 18 * lodge * (1 - tx) - 8 * spasm, {wall: '#d9a796', lum: ur, wt: 34 + 18 * hyd + 18 * lodge * (1 - tx) + 8 * spasm}); if (tx < .95 && lodge > .05) { G.glow(640, 222, 90, '#ff3020', lodge * (.3 * (1 - tx) + .2 * spasm)); rock(640, 212, 52, lodge * (1 - tx)); } if (lodge < .5) G.flow(12, 14, (u, i) => [614 + hash(i) * 52, 40 + u * 340], .4, (x, y) => G.dot(x, y, 4, '#fff0a0', 0)); if (inf > .05) for (let i = 0; i < 12; i++) G.germ(598 + hash(i) * 84, 66 + hash(i + 5) * 90, 6, i + G.t * .3, '#d86a50'); if (tx > .05) { ctx.globalAlpha *= tx; ctx.lineCap = 'round'; for (const [w, c] of [[17, '#2a6a90'], [14, '#8ad4f4'], [7, '#d8d090']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(648, 30); ctx.lineTo(648, 400); ctx.stroke(); } G.flow(7, 12, u => [648, 50 + u * 330], .5, (x, y) => G.dot(x, y, 3, '#fff0a0', 0)); } ctx.restore(); ctx.strokeStyle = '#e8d8c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(640, 215, 165, 0, G.TAU); ctx.stroke(); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(sp[0] + 14, sp[1] - 12); ctx.lineTo(530, 338); ctx.stroke(); ctx.restore();
      G.label(tx > .5 ? 648 : 668, tx > .5 ? 260 : 205, tx > .5 ? 'Stent drains past the narrow place' : lodge > .3 ? 'Calcium oxalate stone' : 'Inside the ureter: muscle squeezes urine down', 855, 385, {fs: 13, col: tx > .5 ? '#9ff0b0' : undefined}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.lineCap = 'round'; for (const [w, c] of [[7, '#2a6a90'], [4.5, '#8ad4f4']]) { ctx.strokeStyle = c; ctx.lineWidth = w; const P = at(40, 14); ctx.beginPath(); ctx.arc(P[0], P[1], 13, 1, 6.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(P[0] + 13, P[1]); for (let i = 1; i <= 24; i++) ctx.lineTo(...G.along(U, i / 24)); ctx.lineTo(655, 515); ctx.stroke(); ctx.beginPath(); ctx.arc(669, 520, 14, 3.4, 8.6); ctx.stroke(); } ctx.restore(); }
    if (inf > .05) { for (let i = 0; i < 14; i++) { const q = at(-22 + hash(i) * 74, -66 + hash(i + 3) * 130); G.germ(q[0], q[1], 4.5, i + G.t * .4, '#d86a50', 1 - inf); } G.label(...at(40, 30), 'Trapped infection', 110, 470, {fs: 13, col: '#ff9090', a: inf}); }
    const cr = (0.9 + hyd * .3).toFixed(1);
    G.readout(815, 60, 175, [['Pain ' + (lodge > .3 && tx < .5 ? '9/10' : '2/10'), lodge > .3 && tx < .5 ? '#ffb03a' : '#5fe08a'], ['Temp ' + (98.6 + inf * 4).toFixed(1) + '°F', inf > .3 ? '#ff6060' : '#5fe08a'], ['Cr ' + cr, '#9fb3c2']], 15);
  }});

S.push({id: 'dialysis', sim: SIM, lv: 'Tissue', title: 'Hemodialysis: across the membrane', zout: 'nephron-drugs',
  kw: /dialys|hemodialysis|hemodialysis|crrt|cvvh|ultrafiltr|uraem|uremi|aeiou|disequilibrium|fistula|dialyzer|dialyzer|esrd|eskd/i,
  steps: [
    {t: 'The dialyzer', d: 'Blood flows through thousands of hollow fibers; <b>dialysate</b> flows the other way around them (<b>countercurrent</b>), so there is a concentration gradient all along the fiber.'},
    {t: 'Diffusion', d: 'Small solutes move down their gradient: <b>urea, creatinine, potassium</b> and phosphate leave the blood; <b>bicarbonate</b> (and calcium) move in from the dialysate. Albumin and cells are too big to cross.'},
    {t: 'Ultrafiltration', d: 'A pressure difference pushes <b>water</b> out of the blood (and solutes dragged with it, <b>convection</b>). This removes fluid overload. Removing too fast drops the blood pressure.'},
    {t: 'Too fast: disequilibrium', d: 'If urea falls quickly in the blood on a first session, the brain lags behind and water moves into brain cells: headache, nausea, seizures. First sessions are short and gentle.'}],
  tx: {on: 'Indications (AEIOU)', d: 'Emergency dialysis for: <b>A</b>cidosis that will not correct, <b>E</b>lectrolytes (K⁺ refractory to treatment), <b>I</b>ntoxication (lithium, methanol, ethylene glycol, salicylate, metformin), <b>O</b>verload not responding to diuretics, <b>U</b>remia (pericarditis, encephalopathy, bleeding). CRRT runs slowly 24 hours a day for unstable ICU patients.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#101418', '#040608');
    const dif = G.on(1), uf = G.on(2), deq = G.on(3);
    // dialysate above and below, blood in the middle
    ctx.fillStyle = '#0e2a3a'; ctx.fillRect(0, 70, 1000, 130); ctx.fillRect(0, 380, 1000, 110);
    ctx.fillStyle = '#3a0c14'; ctx.fillRect(0, 210, 1000, 160);
    G.text(20, 88, 'DIALYSATE  →→→', {fs: 13, al: 'left', col: '#7fd6e8'}); G.text(980, 472, 'DIALYSATE  →→→', {fs: 13, al: 'right', col: '#7fd6e8'});
    G.text(980, 228, '←←←  BLOOD', {fs: 13, al: 'right', col: '#ff9090'});
    for (const y of [205, 375]) { ctx.strokeStyle = '#d8e4ec'; ctx.lineWidth = 6; ctx.setLineDash([16, 6]); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1000, y); ctx.stroke(); ctx.setLineDash([]); }
    G.label(860, 205, 'Membrane (pores pass small molecules only)', 700, 40, {fs: 13});
    // blood moves right to left
    G.flow(16, 2, (u, i) => [1000 - u * 1000, 250 + hash(i) * 90], .1, (x, y, i) => G.rbc(x, y, 10, i));
    G.flow(5, 4, (u, i) => [1000 - u * 1000, 300 + hash(i + 9) * 30], .1, (x, y) => G.ion(x, y, 'Alb', '#f0e060', 13));
    // urea and K inside blood; fewer to the left (cleaned)
    G.flow(14, 6, (u, i) => [1000 - u * 1000, 240 + hash(i * 3) * 110], .1, (x, y, i, u) => G.ion(x, y, i % 2 ? 'K' : 'Urea', i % 2 ? '#a07ae8' : '#c0d0e0', i % 2 ? 10 : 13, 1 - dif * u * .9));
    if (dif > .05) {
      // crossing out of blood into dialysate (vertical drift), then carried right
      G.flow(12, 8, (u, i) => { const x0 = 60 + hash(i * 7 + 3) * 860, up = i % 2; return u < .5 ? [x0, up ? 260 - u * 2 * 110 : 330 + u * 2 * 110] : [x0 + (u - .5) * 2 * 120, up ? 150 : 430]; }, .35, (x, y, i) => G.ion(x, y, i % 4 < 2 ? 'Urea' : 'K', i % 4 < 2 ? '#c0d0e0' : '#a07ae8', i % 4 < 2 ? 13 : 10, dif));
      G.flow(8, 10, (u, i) => { const x0 = 60 + hash(i * 5 + 11) * 860, up = i % 2; return [x0, up ? 130 + u * 150 : 450 - u * 150]; }, .3, (x, y) => G.ion(x, y, 'HCO₃', '#5fe08a', 12, dif));
      G.label(500, 150, 'Urea and K⁺ out, bicarbonate in', 360, 40, {fs: 13}); }
    if (uf > .05) G.flow(12, 16, (u, i) => { const x = 60 + hash(i) * 880, up = i % 2; return [x, up ? 280 - u * 160 : 320 + u * 160]; }, .5, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 11, uf));
    if (deq > .05) { ctx.fillStyle = 'rgba(8,12,18,.92)'; ctx.fillRect(760, 495, 230, 95); G.cell(810, 542, 34 + deq * 12, 30 + deq * 10, {fill: '#c8a0d8', edge: '#7a4a90', nr: .3}); G.flow(5, 3, u => [900 - u * 70, 542], .5, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 10, deq)); G.text(930, 525, 'Brain cell', {fs: 12}); G.text(930, 550, 'swells', {fs: 12, col: '#ffb090'}); }
    const urea = Math.round(110 - dif * 60 - deq * 20), k = (6.8 - dif * 2.6).toFixed(1);
    G.readout(20, 500, 400, [['Urea (BUN) ' + urea + '   K⁺ ' + k + '   HCO₃⁻ ' + Math.round(14 + dif * 9), k > 5.5 ? '#ffb03a' : '#5fe08a'], ['Fluid removed ' + (uf * 2.5).toFixed(1) + ' L', '#9fe8ff']], 15);
  }});

S.push({id: 'adh-water', sim: SIM, lv: 'Cell', title: 'ADH and aquaporins: SIADH, diabetes insipidus and sodium', zout: 'nephron-drugs',
  kw: /adh|vasopressin|siadh|diabetes insipidus|aquaporin|hyponatr|hypernatr|sodium|tolvaptan|desmopressin|ddavp|lithium|osmolal|free water|polyuria/i,
  steps: [
    {t: 'Collecting duct without ADH', d: 'Without ADH the cell has few water channels in its urine-facing membrane. Dilute urine passes through: up to about 15–20 L a day if ADH were absent completely.'},
    {t: 'ADH arrives', d: 'When plasma osmolality rises (or volume falls) the posterior pituitary releases <b>ADH</b>. It binds the <b>V2 receptor</b>, cAMP rises and vesicles carrying <b>aquaporin-2</b> fuse with the luminal membrane. Water flows out into the salty medulla: concentrated urine.'},
    {t: 'SIADH: too much ADH', d: 'Lung disease, brain injury, cancer, pain, nausea and drugs (SSRIs, carbamazepine, cyclophosphamide) make ADH without a need. Water is kept, sodium is diluted: <b>hyponatremia</b> with concentrated urine (urine osm &gt; 100) and urine Na⁺ &gt; 30, in a patient who is not dry.'},
    {t: 'Diabetes insipidus: no ADH effect', d: '<b>Central</b> DI (pituitary surgery, head injury, brain death): no ADH. <b>Nephrogenic</b> DI (lithium, high calcium, low potassium): the receptor does not respond. Liters of dilute urine (osm &lt; 300); if the patient cannot drink, sodium rises fast.'}],
  tx: {on: 'Fluid restriction / tolvaptan', d: 'SIADH: restrict fluid, treat the cause; salt tablets, urea or a <b>vaptan</b> (V2 blocker) if needed. Severe symptoms (seizures, coma): 100–150 mL of <b>3% saline</b> boluses. Correct no more than <b>10–12 mEq/L in 24 h (8 if high risk)</b> to avoid osmotic demyelination. Central DI: <b>desmopressin</b> puts the aquaporins back.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#101418', '#040608');
    const adh = G.on(1), si = G.only(2), di = G.on(3), tx = G.tx;
    const eff = Math.max(0, adh + si * .3 - di) * (1 - tx * si * .8) * (di > .5 ? 0 : 1);
    ctx.fillStyle = '#2a2814'; ctx.fillRect(0, 0, 220, 600); ctx.fillStyle = '#2a0c14'; ctx.fillRect(780, 0, 220, 600);
    G.text(110, 34, 'URINE IN THE DUCT', {fs: 13, col: '#e8d890'}); G.text(880, 34, 'BLOOD / MEDULLA', {fs: 13, col: '#ff9090'});
    G.cell(500, 300, 270, 230, {fill: '#d8a8b0', edge: '#904050', nr: .25, nx: .3, ny: .3, seed: 5});
    // V2 receptor on blood side
    G.channel(760, 220, {col: '#e8c04a', open: 1, w: 26, h: 40}); G.label(760, 220, 'V2 receptor', 880, 120, {fs: 13});
    if (adh > .05) G.flow(Math.round(4 + (adh + si * 1.2) * 6), 2, u => [980 - u * 200, 220], .4, (x, y) => G.ion(x, y, 'ADH', '#e8c04a', 13, di > .5 && G.step >= 3 ? .3 : 1));
    // aquaporin vesicles moving to luminal membrane
    for (let i = 0; i < 6; i++) { const y = 150 + i * 60, x = G.lerp(420, 242, eff);
      if (eff > .7) G.channel(236, y, {col: '#60c0ff', open: 1, h: 30, w: 20}); else { ctx.strokeStyle = '#d8eef8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 18, 0, G.TAU); ctx.stroke(); G.channel(x, y, {col: '#60c0ff', open: .3, h: 18, w: 14}); } }
    G.label(260, 300, eff > .6 ? 'Aquaporin-2 in the membrane' : 'Aquaporin-2 stored in vesicles', 420, 400, {fs: 13});
    // water flow through cell
    G.flow(Math.round(2 + eff * 18), 4, (u, i) => [120 + u * 760, 150 + (i % 6) * 60 + Math.sin(u * 9) * 6], .35, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 10));
    // urine column concentration
    G.swarm(Math.round(8 + eff * 20), 7, 20, 60, 180, 500, (x, y) => G.dot(x, y, 4, '#f0d040', 0, .9));
    if (tx > .05 && si > .3) { G.channel(760, 220, {col: '#5fe08a', open: 0, x: true, w: 26, h: 40}); G.label(760, 260, 'Vaptan blocks V2', 880, 330, {fs: 13, col: '#9ff0b0', a: tx}); }
    if (di > .3) G.label(760, 220, 'Central DI: no ADH arrives · Nephrogenic: receptor deaf', 600, 40, {fs: 12, col: '#ffb090', a: di});
    const na = Math.round(140 - si * 16 * (1 - tx * .5) + di * 14), uosm = Math.round(300 + eff * 500 - di * 220), uo = (1.5 - eff * .7 + di * 8).toFixed(1);
    G.readout(20, 470, 360, [['Na⁺ ' + na + ' mEq/L', na < 133 || na > 147 ? '#ff6060' : '#5fe08a'], ['Urine osm ' + uosm + '   Output ' + uo + ' L/day', uosm < 200 ? '#ffb03a' : '#9fb3c2']], 15);
  }});

S.push({id: 'rhabdo', sim: SIM, lv: 'Tissue', title: 'Rhabdomyolysis: muscle breakdown clogs the tubules', zout: 'atn',
  kw: /rhabdo|myoglobin|\bck\b|creatine kinase|crush|compartment|tea.?colou|tea.?color|cola|statin|exertion|heat stroke/i,
  steps: [
    {t: 'Muscle injury', d: 'Crush, prolonged lying after a fall, extreme exertion, heat stroke, seizures, statins, cocaine or compartment syndrome breaks muscle cell membranes.'},
    {t: 'Contents pour out', d: 'Muscle releases <b>myoglobin</b>, <b>potassium</b>, phosphate, uric acid and <b>CK</b> (often &gt; 5× normal, can be over 100 000). Calcium is pulled into damaged muscle: low calcium early, high later. Fluid moves into the muscle: hypovolemia.'},
    {t: 'Myoglobin hits the tubule', d: 'Myoglobin is filtered. In acidic, concentrated urine it precipitates into <b>pigment casts</b> that block tubules, and its heme iron generates free radicals that injure tubule cells. Dipstick shows "blood" but the microscope shows no red cells; urine looks like tea or cola.'}],
  tx: {on: 'Aggressive IV fluid', d: 'Large-volume isotonic fluid early, aiming for urine output of about <b>200–300 mL/h</b> (watch for overload). This dilutes myoglobin and washes casts through. Treat hyperkalemia; do not give calcium for low calcium unless symptomatic (it deposits in muscle). Check compartments. Bicarbonate and mannitol are not proven. Dialysis for refractory K⁺, acidosis or anuria.', at: 1},
  draw(G) {
    const {ctx} = G; G.bg('#1c100e', '#070404');
    const rel = G.on(1), tub = G.on(2), tx = G.tx;
    // muscle: whole fibers, then torn ones
    const im = window.MyoSheet && window.MyoSheet({h: 62, seed: 4}); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 470, 345); ctx.clip(); ctx.fillStyle = '#4a1216'; ctx.fillRect(0, 0, 470, 345);
    for (let i = 0; i < 5; i++) { const y = 2 + i * 69, br = rel * (i % 2 ? 1 : .55), gap = 30 * br + 26 * br * (i % 3); const part = (x0, x1, off) => { ctx.save(); ctx.beginPath(); ctx.moveTo(x0, y); const zig = (x, d) => { for (let j = 0; j <= 8; j++) ctx.lineTo(x + (br > .05 ? (hash(i * 9 + j + d) - .5) * 26 : 0), d ? y + 62 - j * 7.75 : y + j * 7.75); }; zig(x1, 0); zig(x0, 1); ctx.closePath(); ctx.clip(); if (im) ctx.drawImage(im, off, y, 1000, 62); else { ctx.fillStyle = '#b04a4e'; ctx.fillRect(0, y, 470, 62); } const g = ctx.createLinearGradient(0, y, 0, y + 62); g.addColorStop(0, 'rgba(30,0,4,.55)'); g.addColorStop(.3, 'rgba(255,200,180,.14)'); g.addColorStop(1, 'rgba(20,0,4,.6)'); ctx.fillStyle = g; ctx.fillRect(0, y, 470, 62); if (br > .02) { ctx.fillStyle = `rgba(120,96,84,${.4 * br})`; ctx.fillRect(0, y, 470, 62); } ctx.restore(); }; const cx = 150 + i * 42; if (br > .05) { part(-30, cx - gap, -gap); part(cx + gap, 500, gap * .4 - 200); } else part(-30, 500, -200); for (let j = 0; j < 4; j++) { ctx.fillStyle = 'rgba(80,44,120,.8)'; ctx.beginPath(); ctx.ellipse(40 + j * 120 + i * 20, y + 5, 13, 3, 0, 0, G.TAU); ctx.fill(); } }
    ctx.restore(); G.label(190, 100, rel > .3 ? 'Torn muscle fibers spill out' : 'Skeletal muscle fibers', 200, 385, {fs: 13});
    if (rel > .05) G.flow(24, 2, (u, i) => G.along([[170 + (i % 5) * 42, 30 + (i % 5) * 69], [500, 200 + (i % 4) * 30], [585, 300], [600, 470]], u), .18, (x, y, i) => i % 3 === 0 ? G.ion(x, y, 'K', '#a07ae8', 10, rel) : i % 3 === 1 ? G.ion(x, y, 'Mb', '#a84a30', 12, rel) : G.ion(x, y, 'CK', '#e8c04a', 11, rel));
    // blood vessel into the filter, then the tubule
    G.duct([[600, -10], [600, 215]], 22, {wall: '#c43a40', lum: '#6a0c14', wt: 8}); G.flow(6, 31, u => [600, u * 220], .25, (x, y, i) => G.rbc(x, y, 10, i));
    const cast = tub * (1 - tx * .8), T = [[640, 470], [760, 470], [860, 470], [1010, 470]]; G.blobPath(605, 290, 82, 76, 2, .03); ctx.fillStyle = '#e8d8a8'; ctx.fill(); ctx.strokeStyle = '#a07050'; ctx.lineWidth = 5; ctx.stroke(); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 48 * Math.sqrt((i + 1) / 16), x = 605 + Math.cos(a) * q, y = 284 + Math.sin(a) * q * .9, g = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 17); g.addColorStop(0, '#e86a68'); g.addColorStop(1, '#8a1420'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(60,0,10,.5)'; ctx.lineWidth = 1; ctx.stroke(); } G.label(625, 262, 'Kidney filter', 775, 205, {fs: 13});
    G.tubule([[600, 362], [600, 420], [640, 462], [720, 466], [1010, 466]], 42, {wt: 32, wall: G.mix('#d9a08e', '#8a5a4c', tub * (1 - tx * .5)), lum: G.mix('#ead9a4', '#8a5a38', tub * (1 - tx * .6))}); G.label(760, 530, tub > .3 ? 'Injured tubule cells' : 'Tubule', 720, 580, {fs: 13});
    if (cast > .05) { ctx.save(); ctx.globalAlpha *= cast; const g = ctx.createLinearGradient(0, 428, 0, 504); g.addColorStop(0, '#7a3018'); g.addColorStop(.4, '#a04c26'); g.addColorStop(1, '#3a1208'); ctx.fillStyle = g; G.blobPath(860, 466, 105, 38, 5, .08); ctx.fill(); for (let i = 0; i < 110; i++) { const a = hash(i) * G.TAU, q = Math.sqrt(hash(i + 50)); ctx.fillStyle = i % 2 ? 'rgba(40,10,4,.6)' : 'rgba(224,140,90,.6)'; ctx.beginPath(); ctx.arc(860 + Math.cos(a) * 98 * q, 466 + Math.sin(a) * 33 * q, 1.5 + hash(i + 9) * 3, 0, G.TAU); ctx.fill(); } ctx.restore(); G.label(860, 440, 'Brown myoglobin plug', 860, 350, {fs: 13, col: '#ffb090', a: cast}); }
    G.flow(Math.round(4 + (1 - cast) * 8 + tx * 8), 4, u => G.along([[600, 350], [600, 420], [650, 464], [750 + 250 * (1 - cast * .9), 466]], u), .2 + tx * .3, (x, y, i) => tub > .05 ? G.ion(x, y, 'Mb', '#a84a30', 10, tub) : G.dot(x, y, 4, '#fff0a0', 3)); if (tx > .05) G.flow(18, 6, (u, i) => G.along([[600, 350], [600, 420], [650, 456 + (i % 5) * 6], [1000, 440 + (i % 5) * 13]], u), .45, (x, y) => G.dot(x, y, 5, '#7ad0ff', 5, tx));
    // urine cup
    const uc = G.mix(G.mix('#f0dc70', '#5a2410', tub), '#d8b850', tx * .6); ctx.save(); const cup = () => { ctx.beginPath(); ctx.moveTo(382, 440); ctx.lineTo(498, 440); ctx.lineTo(486, 575); ctx.quadraticCurveTo(440, 586, 394, 575); ctx.closePath(); }; cup(); ctx.fillStyle = 'rgba(200,220,235,.16)'; ctx.fill(); ctx.save(); ctx.clip(); const ug = ctx.createLinearGradient(382, 0, 498, 0); ug.addColorStop(0, G.mix(uc, '#000000', .35)); ug.addColorStop(.35, G.mix(uc, '#ffffff', .15)); ug.addColorStop(1, G.mix(uc, '#000000', .4)); ctx.fillStyle = ug; ctx.fillRect(370, 482, 140, 120); ctx.fillStyle = G.mix(uc, '#ffffff', .35); ctx.beginPath(); ctx.ellipse(440, 482, 56, 6, 0, 0, G.TAU); ctx.fill(); ctx.restore(); cup(); ctx.strokeStyle = 'rgba(220,235,245,.8)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.beginPath(); ctx.ellipse(440, 440, 58, 7, 0, 0, G.TAU); ctx.stroke(); ctx.restore(); G.text(440, 592, tub > .3 && tx < .5 ? 'Cola-colored urine' : 'Urine', {fs: 13});
    const ck = Math.round(150 + rel * 48000 * (1 - tx * .3)), k = (4.1 + rel * 2.1 * (1 - tx * .5)).toFixed(1), cr = (0.9 + tub * 2.4 * (1 - tx * .6)).toFixed(1);
    G.readout(20, 425, 300, [['CK ' + ck.toLocaleString() + ' U/L', ck > 5000 ? '#ff6060' : '#5fe08a'], ['K⁺ ' + k + '   Cr ' + cr, k > 5.5 ? '#ff6060' : '#5fe08a'], [tub > .3 ? 'Dipstick blood +++, no red cells' : 'Dipstick clear', tub > .3 ? '#ffb03a' : '#6a7a88']], 15);
  }});

S.push({id: 'pyelo', sim: SIM, lv: 'Organ', title: 'Urinary infection climbing to the kidney and the blood', zout: 'stone',
  kw: /uti|urinary tract infection|cystitis|pyelonephritis|urosepsis|e\.? ?coli|catheter|cauti|dysuria|nitrite|leukocyte esterase|wbc cast|cva tenderness/i,
  steps: [
    {t: 'A sterile system', d: 'Urine flow flushes the urethra, the bladder lining sheds bacteria and the <b>vesicoureteric valve</b> stops urine going backwards. Women have a short urethra; catheters give bacteria a highway.'},
    {t: 'Cystitis', d: '<b>E. coli</b> (with fimbriae that grip the lining) climbs the urethra and multiplies in the bladder: burning, frequency, urgency, suprapubic pain. Urine dip: leucocyte esterase and nitrites.'},
    {t: 'Pyelonephritis', d: 'Bacteria climb the ureter into the renal pelvis and kidney tissue: fever, rigors, loin pain, costovertebral angle tenderness, vomiting. Urine shows <b>white cell casts</b> (only formed inside the kidney).'},
    {t: 'Urosepsis', d: 'Bacteria and endotoxin enter the blood: vasodilation, capillary leak, hypotension, rising lactate. Always ask whether the kidney is <b>blocked</b> (stone, prostate): an obstructed infected kidney needs draining.'}],
  tx: {on: 'Antibiotics (and drain if blocked)', d: 'Cystitis: nitrofurantoin, fosfomycin or trimethoprim-sulfamethoxazole by local resistance. Pyelonephritis: a fluoroquinolone or IV ceftriaxone; septic shock: blood and urine cultures, broad cover, 30 mL/kg fluid and vasopressors. Imaging if not improving in 48–72 h or if obstruction is suspected. Remove or change catheters.', at: 1},
  draw(G) {
    const {ctx} = G; G.bg('#1c1418', '#070507');
    const cyst = G.on(1), pye = G.on(2), sep = G.on(3), tx = G.tx, k = 1 - tx * .85, ur = G.mix('#e6cf7a', '#c8b080', cyst * k), sw = cyst * k;
    const at = G.kidcut(215, 185, 1.02, {ur, tint: ['#ff4a28', .24 * pye * k], over: c => { for (let i = 0; i < 5; i++) { const a = 1.7 + i * .7; c.fillStyle = `rgba(255,214,150,${.5 * pye * k})`; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 50); c.lineTo(Math.cos(a - .16) * 122, Math.sin(a - .16) * 160); c.lineTo(Math.cos(a + .16) * 122, Math.sin(a + .16) * 160); c.fill(); } for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(248,232,170,${.9 * pye * k})`; const a = 1.5 + i * .42; c.beginPath(); c.arc(Math.cos(a) * 100, Math.sin(a) * 138, 4 + i % 3, 0, G.TAU); c.fill(); } }});
    if (pye * k > .2) G.glow(200, 185, 190, '#ff4020', .2 * pye * k);
    const U = [at(64, 92), [292, 350], [330, 420], [366, 452]]; G.duct([[430, 545], [430, 610]], 8, {wall: '#d9a796', lum: ur, wt: 9}); G.duct(U, 7, {wall: G.mix('#d9a796', '#d86a5a', pye * k), lum: ur, wt: 7});
    ctx.save(); ctx.translate(430, 482); for (const [q, c] of [[1, '#7a3a3a'], [.97, G.mix('#c9807a', '#c84a44', sw)], [.86 - .05 * sw, G.mix('#e8b8a4', '#e05a50', sw)], [.8 - .06 * sw, ur]]) { ctx.beginPath(); ctx.ellipse(0, 0, 118 * q, 76 * q, 0, 0, G.TAU); ctx.fillStyle = c; ctx.fill(); } for (let i = 0; i < 26 * sw; i++) { const a = hash(i) * G.TAU; ctx.fillStyle = 'rgba(150,10,20,.6)'; ctx.beginPath(); ctx.arc(Math.cos(a) * 95, Math.sin(a) * 60, 2 + hash(i + 2) * 3, 0, G.TAU); ctx.fill(); } ctx.restore();
    G.label(430, 482, cyst * k > .3 ? 'Bladder lining red and swollen' : 'Bladder', 190, 545, {fs: 13}); G.label(436, 580, 'Urethra', 560, 575, {fs: 13}); G.label(...at(-60, -60), pye * k > .3 ? 'Streaks of pus in the kidney' : 'Kidney', 130, 25, {fs: 13});
    G.flow(Math.round(cyst * 6 * k + 1), 2, u => [430 + Math.sin(u * 20) * 3, 604 - u * 66], .25, (x, y, i) => G.germ(x, y, 3.6, 1.57, '#7ac05a', 1 - cyst)); G.swarm(Math.round(cyst * 16 * k), 4, 362, 446, 130, 66, (x, y, i) => G.germ(x, y, 4.5, i, '#7ac05a'));
    if (pye > .05) { G.flow(Math.round(7 * k + 1), 6, u => G.along([...U].reverse(), u), .25, (x, y, i) => G.germ(x, y, 3.8, 1.2, '#7ac05a', 1 - pye)); for (let i = 0; i < 12 * k; i++) { const q = at(-20 + hash(i) * 66, -60 + hash(i + 9) * 120); G.germ(q[0], q[1], 3.8, i, '#7ac05a', 1 - pye); } }
    G.label(...G.along(U, .5), pye > .3 ? 'Germs climb the ureter' : 'Ureter', 120, 400, {fs: 13});
    // lens: germs on the lining, later inside the kidney tubule
    ctx.save(); ctx.beginPath(); ctx.arc(625, 200, 170, 0, G.TAU); ctx.fillStyle = '#4c4018'; ctx.fill(); ctx.save(); ctx.clip(); const row = 292; ctx.fillStyle = '#6a2c30'; ctx.fillRect(450, row, 350, 90); for (let r = 1; r >= 0; r--) for (let i = 0; i < 7; i++) G.cell(478 + i * 52 + r * 26, row + r * 44, 30, 28 - r * 4, {fill: G.mix('#e0a89a', '#e07a68', sw), edge: '#8a4a44', nr: .36, seed: i + r * 9, wob: .03});
    for (let i = 0; i < Math.round(14 * cyst * k) + 1; i++) { const x = 470 + hash(i * 3) * 310, y = i % 2 ? row - 38 - hash(i) * 14 : 70 + hash(i + 4) * 160; G.germ(x + Math.sin(G.t * .8 + i) * 6, y, 13, i % 2 ? 1.57 + Math.sin(i) * .3 : i + G.t * .15, '#7ac05a', tx * .7); } for (let i = 0; i < Math.round(5 * cyst); i++) G.wbc(500 + i * 62, 120 + hash(i) * 110 + Math.sin(G.t + i) * 5, 23); if (tx > .05) G.swarm(12, 12, 470, 50, 310, 190, (x, y, i) => G.mol(x, y, 9, '#5fe08a', i + G.t * .4, tx)); ctx.restore(); ctx.strokeStyle = '#e8d8c8'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(500, 436); ctx.lineTo(556, 356); ctx.stroke(); ctx.restore();
    G.label(560, row + 6, cyst > .3 ? 'E. coli grips the lining with fine hairs' : 'Bladder lining, magnified', 640, 400, {fs: 13});
    // blood
    G.duct([[905, 200], [905, 610]], 44, {wall: '#c43a40', lum: '#6a0c14', wt: 12}); G.flow(12, 4, u => [905 + Math.sin(u * 9) * 20, 200 + u * 410], .3 + .2 * sep * k, (x, y, i) => G.rbc(x, y, 13, i)); if (sep > .05) { G.flow(Math.round(9 * k + 1), 8, u => [905 + Math.sin(u * 11 + 2) * 26, 200 + u * 410], .3, (x, y, i) => G.germ(x, y, 6.5, i, '#7ac05a', 1 - sep)); G.swarm(9, 3, 868, 220, 74, 370, (x, y) => G.dot(x, y, 4, '#ffb060', 6, sep * k)); G.label(890, 420, 'Germs and their toxin in the blood', 700, 480, {fs: 13, col: '#ff9090', a: sep}); } G.text(905, 185, 'Bloodstream', {fs: 13, col: '#ffb0b0'});
    const t = (98.6 + pye * 3.2 * k + sep * .8 * k).toFixed(1), map = Math.round(88 - sep * 30 * k);
    G.readout(812, 20, 178, [['Temp ' + t + '°F', t > 100.4 ? '#ff6060' : '#5fe08a'], ['MAP ' + map, map < 65 ? '#ff6060' : '#5fe08a'], [pye > .3 ? 'White cell casts' : cyst > .3 ? 'Nitrite +, LE +' : 'Urine clear', cyst > .3 ? '#ffb03a' : '#9fb3c2']], 15);
  }});

S.push({id: 'ckd', sim: SIM, lv: 'Organ', title: 'Chronic kidney disease: bones, blood and acid', zin: 'glomerulus',
  kw: /ckd|chronic kidney|egfr|phosph|pth|parathyroid|calcitriol|vitamin d|renal osteodystrophy|epo|erythropoietin|anemia|anemia|sevelamer|calcium acetate|cinacalcet|metabolic acidosis/i,
  steps: [
    {t: 'What a kidney does besides urine', d: 'Healthy kidneys excrete <b>phosphate</b> and acid, make active vitamin D (<b>calcitriol</b>, 1-α-hydroxylase) and <b>erythropoietin</b> (EPO) from cells near the tubules.'},
    {t: 'Nephrons are lost', d: 'Diabetes, hypertension and glomerular disease destroy nephrons. The remaining ones work harder (hyperfiltration), which damages them too. GFR falls over years.'},
    {t: 'Phosphate, calcitriol and PTH', d: 'Phosphate builds up; FGF-23 rises; calcitriol falls so less calcium is absorbed. The parathyroids respond with high <b>PTH</b> that pulls calcium from bone: <b>renal bone disease</b>, itching, vascular calcification.'},
    {t: 'Anemia and acidosis', d: 'Less EPO means a normocytic <b>anemia</b>. Failing acid excretion gives a metabolic <b>acidosis</b> (low bicarbonate), which also wastes muscle and bone. Potassium rises.'}],
  tx: {on: 'Binders, vitamin D, EPO, bicarbonate', d: 'Low-phosphate diet and <b>phosphate binders</b> with meals (calcium acetate, sevelamer, lanthanum); active vitamin D or <b>cinacalcet</b> for high PTH; check iron, then <b>ESA</b> (EPO) to Hb about 10–11.5; <b>oral bicarbonate</b> if HCO₃⁻ &lt; 22. Slow progression with BP control, ACE inhibitor/ARB and SGLT2 inhibitor.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#121418', '#040506');
    const loss = G.on(1), mbd = G.on(2), an = G.on(3), tx = G.tx, fix = 1 - tx * .7;
    const at = G.kidcut(170, 215, 1.05 - .26 * loss, {sick: loss, dil: 0, tint: ['#6a6058', .22 * loss]});
    G.label(...at(-88, 30), loss > .3 ? 'Shrunken, scarred kidney' : 'Kidney: about 1 million filters', 150, 440, {fs: 13});
    // blood
    const V = [[440, -10], [440, 610]]; G.duct(V, 46, {wall: '#c43a40', lum: '#6a0c14', wt: 13}); const hb = 1 - an * .5 * fix;
    G.flow(Math.round(20 * hb), 2, (u, i) => [440 + Math.sin(i * 2.3) * 28, u * 620 - 10], .2, (x, y, i) => G.rbc(x, y, 14, i, G.mix('#c8242c', '#d87a78', an * fix * .6)));
    G.swarm(Math.round(2 + mbd * 14 * fix), 4, 402, 40, 76, 520, (x, y) => G.ion(x, y, 'P', '#f0a040', 9)); if (an > .05) G.swarm(Math.round(an * 11 * fix), 6, 402, 40, 76, 520, (x, y) => G.ion(x, y, 'H⁺', '#ff6060', 9));
    G.label(408, 520, an > .3 ? 'Fewer red cells, more acid' : mbd > .3 ? 'Phosphate piles up (P)' : 'Blood', 285, 560, {fs: 13});
    const epo = 1 - loss * .7 + tx * an * .7; G.flow(Math.round(1 + epo * 7), 3, u => G.along([at(60, 40), [300, 350], [560, 470], [650, 490]], u), .2, (x, y) => G.ion(x, y, 'EPO', '#5fe08a', 11));
    // parathyroids on the back of the thyroid
    G.art('thyroid', 640, 160, 118, {tint: ['#5a2030', .15]}); const pth = 1 + mbd * 1.3 * fix; for (const [x, y, i] of [[611, 118, 0], [671, 116, 1], [610, 186, 2], [672, 188, 3]]) { const r = 8 * pth, g = ctx.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r); g.addColorStop(0, '#ffe2a8'); g.addColorStop(.6, '#d8a050'); g.addColorStop(1, '#8a5a20'); ctx.fillStyle = g; G.blobPath(x, y, r * 1.1, r, i, .07); ctx.fill(); ctx.strokeStyle = '#6a4418'; ctx.lineWidth = 1.2; ctx.stroke(); }
    G.label(676, 186, mbd > .3 ? 'Parathyroids swell: PTH up' : 'Parathyroid glands', 660, 285, {fs: 13});
    // bone
    G.bonecut(560, 385, 420, 165, {por: mbd * fix}); if (mbd > .05) for (let i = 0; i < 3; i++) G.cell(640 + i * 125, 381, 38, 22, {fill: '#c87ab0', edge: '#6a2a5a', alpha: mbd * fix, seed: i, org: 0, nuc: false}), [0, 1, 2].forEach(j => G.dot(626 + i * 125 + j * 14, 379 + (j % 2) * 4, 5, '#5a3a90', 0, mbd * fix));
    G.label(860, 470, mbd * fix > .3 ? 'High PTH dissolves bone' : 'Bone and red marrow', 850, 580, {fs: 13});
    if (mbd > .05) { G.flow(Math.round(8 * mbd * fix), 5, u => G.along([[690, 180], [770, 270], [780, 365]], u), .25, (x, y) => G.ion(x, y, 'PTH', '#e8c04a', 11)); G.flow(Math.round(7 * mbd * fix), 7, u => G.along([[640, 372], [560, 320], [480, 300]], u), .2, (x, y) => G.ion(x, y, 'Ca', '#e8eef5', 10)); }
    if (tx > .05) { G.swarm(9, 9, 500, 40, 60, 130, (x, y, i) => G.mol(x, y, 9, '#5fe08a', i + G.t * .3, tx)); G.label(520, 110, 'Binders hold phosphate', 590, 28, {fs: 13, col: '#9ff0b0', a: tx}); }
    const gfr = Math.round(95 - loss * 75), po4 = (3.5 + mbd * 3 * fix).toFixed(1), pv = Math.round(45 + mbd * 500 * fix), hbv = (13.8 - an * 4.2 * fix).toFixed(1), hco3 = Math.round(25 - an * 8 * fix);
    G.readout(795, 25, 190, [['eGFR ' + gfr, gfr < 30 ? '#ff6060' : gfr < 60 ? '#ffb03a' : '#5fe08a'], ['PO₄ ' + po4 + '  PTH ' + pv, po4 > 4.5 ? '#ffb03a' : '#5fe08a'], ['Hb ' + hbv + '  HCO₃⁻ ' + hco3, hbv < 11 ? '#ffb03a' : '#5fe08a']], 14);
  }});
})();
