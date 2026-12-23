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
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const ren = G.on(1), ang = G.on(1) * G.on(1), act = G.on(2), ald = G.on(3), tx = G.tx;
    const a2 = act * (1 - tx * .85);
    // organs as labelled blobs
    const org = (x, y, rx, ry, col, name) => { G.cell(x, y, rx, ry, {fill: col, edge: G.mix(col, '#000000', .4), nuc: false, seed: x}); G.text(x, y, name, {fs: 14, col: '#ffffff'}); };
    org(150, 320, 90, 120, '#a04048', 'Kidney'); org(420, 110, 100, 60, '#8a4a38', 'Liver'); org(700, 120, 110, 70, '#c07a8a', 'Lungs (ACE)'); org(150, 120, 60, 34, '#d0a040', 'Adrenal'); org(850, 360, 90, 90, '#a03040', 'Heart & arteries');
    // renin
    if (ren > .05) G.flow(8, 2, u => G.along([[200, 300], [320, 220], [420, 160]], u), .3, (x, y) => G.ion(x, y, 'Renin', '#e8c04a', 14, ren));
    G.flow(Math.round(6 * ren), 3, u => G.along([[420, 160], [560, 140], [700, 120]], u), .3, (x, y) => G.ion(x, y, 'AI', '#c0d0e0', 10));
    if (act > .05) G.flow(Math.round(12 * a2 + 1), 4, (u, i) => G.along(i % 3 === 0 ? [[700, 160], [800, 260], [850, 300]] : i % 3 === 1 ? [[700, 160], [400, 260], [210, 300]] : [[700, 160], [400, 140], [180, 120]], u), .3, (x, y) => G.ion(x, y, 'AII', '#ff6060', 12));
    if (tx > .05) { G.channel(700, 175, {col: '#5fe08a', open: 0, x: true}); G.label(700, 175, 'ACE inhibitor blocks here', 700, 270, {fs: 13, col: '#9ff0b0', a: tx}); }
    // vessel tone on heart side
    const tone = a2; ctx.strokeStyle = '#d04040'; ctx.lineWidth = 10 - tone * 5; ctx.beginPath(); ctx.moveTo(760, 470); ctx.lineTo(980, 470); ctx.stroke();
    G.label(860, 470, tone > .3 ? 'Arterioles squeezed: BP up' : 'Arterioles', 860, 520, {fs: 13});
    // aldosterone to collecting duct
    const al = ald * (1 - tx * .8);
    if (al > .05) { G.flow(8, 6, u => G.along([[150, 150], [100, 230], [140, 300]], u), .4, (x, y) => G.ion(x, y, 'Aldo', '#f0a040', 13, al)); }
    // collecting duct inset
    ctx.fillStyle = 'rgba(8,12,18,.9)'; ctx.fillRect(280, 380, 420, 200); G.text(490, 398, 'COLLECTING DUCT CELL', {fs: 12, col: '#9fb3c2'});
    G.cell(490, 490, 170, 60, {fill: '#d8a0a8', edge: '#904050', nr: .3, seed: 3});
    G.channel(330, 490, {col: '#4aa8e8', open: .2 + al * .8, w: 26, h: 30}); G.channel(650, 490, {col: '#a07ae8', open: .2 + al * .8, w: 26, h: 30});
    G.flow(Math.round(2 + al * 8), 3, u => [300 + u * 60, 490], .5, (x, y) => G.ion(x, y, 'Na', '#4aa8e8', 9)); G.flow(Math.round(2 + al * 8), 5, u => [640 + u * 50, 490], .5, (x, y) => G.ion(x, y, 'K', '#a07ae8', 9));
    G.text(330, 545, 'ENaC: Na⁺ kept', {fs: 12}); G.text(650, 545, 'K⁺ lost in urine', {fs: 12});
    const bp = Math.round(84 + ren * 6 + a2 * 26 - tx * 8), k = (4.2 - al * .6 + tx * 1.1 * act).toFixed(1), cr = (1.0 + tx * act * .4).toFixed(1);
    G.readout(20, 20 + 420, 230, [['BP ' + bp + '/' + Math.round(bp * .62), bp < 90 ? '#ff6060' : '#5fe08a'], ['K⁺ ' + k + '  Cr ' + cr, k > 5 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'stone', sim: SIM, lv: 'Organ', title: 'Kidney stone: colic, blocked kidney and infection', zin: 'pyelo',
  kw: /stone|calcul|colic|nephrolith|urolith|ureter|hydroneph|flank pain|stent|nephrostomy|obstruct|uric acid|tamsulosin/i,
  steps: [
    {t: 'Normal flow', d: 'Urine leaves the renal pelvis and is pushed down the ureter by peristalsis waves. The ureter narrows at three points: the pelviureteric junction, where it crosses the iliac vessels, and the vesicoureteric junction.'},
    {t: 'A stone lodges', d: 'Most stones are <b>calcium oxalate</b> (also uric acid, struvite from infection, cystine). A stone sticks at a narrow point. The ureter spasms against it: <b>renal colic</b> from loin to groin, writhing, nausea, blood in the urine.'},
    {t: 'Back-pressure: hydronephrosis', d: 'Urine backs up; the pelvis and calyces swell (<b>hydronephrosis</b>). One blocked kidney usually leaves creatinine normal, but a single or both kidneys blocked causes post-renal AKI.'},
    {t: 'Infected and blocked', d: 'Bacteria behind the stone cannot drain: an <b>obstructed infected kidney</b> leads to pyonephrosis and urosepsis within hours. Antibiotics alone will not work.'}],
  tx: {on: 'Decompress: stent or nephrostomy', d: 'Small stones (&lt; 5–6 mm) usually pass with pain relief (NSAIDs) and tamsulosin. An infected obstructed kidney is an emergency: <b>ureteric stent</b> from below or a <b>percutaneous nephrostomy</b> from the back, plus antibiotics. Stones are removed later by ureteroscopy, shock-wave lithotripsy or PCNL. Prevent with fluids (urine &gt; 2.5 L/day), citrate, thiazides or allopurinol depending on the stone.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#141216', '#050406');
    const lodge = G.on(1), hyd = G.on(2) * (1 - G.tx * .8), inf = G.on(3) * (1 - G.tx * .7), tx = G.tx;
    // kidney
    ctx.save(); ctx.translate(300, 200);
    ctx.fillStyle = '#9a3a40'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 175, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#7a2a30'; for (let i = 0; i < 6; i++) { const a = -1.9 + i * .75; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 70); ctx.lineTo(Math.cos(a - .25) * 135, Math.sin(a - .25) * 160); ctx.lineTo(Math.cos(a + .25) * 135, Math.sin(a + .25) * 160); ctx.fill(); }
    // calyces + pelvis
    const cs = 1 + hyd * .9;
    ctx.fillStyle = G.mix('#e8d890', '#c0a060', inf); for (let i = 0; i < 5; i++) { const a = -1.6 + i * .8; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 60, Math.sin(a) * 70, 18 * cs, 12 * cs, a, 0, G.TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(70, 30, 40 * cs, 50 * cs, 0, 0, G.TAU); ctx.fill();
    ctx.restore();
    G.label(300, 200, hyd > .3 ? 'Swollen pelvis and calyces (hydronephrosis)' : 'Renal pelvis and calyces', 300, 30, {fs: 13});
    // ureter
    const ur = [[380, 260], [420, 360], [430, 450], [460, 540], [560, 560]];
    G.duct(ur, 8 + hyd * 5, {wall: '#e0b8a8', lum: G.mix('#e8d890', '#c0a060', inf), wt: 5});
    G.duct([[540, 560], [700, 560], [860, 560]], 26, {wall: '#e0b8a8', lum: '#e8d890', wt: 6}); G.label(760, 560, 'Bladder', 800, 500, {fs: 13});
    const sp = G.along(ur, .55);
    const spasm = lodge * (1 - tx) * G.pulse(1.2);
    if (lodge > .05 && tx < .95) { G.dot(sp[0], sp[1], 13, '#d8c8a0', 0, 1); ctx.strokeStyle = '#a09060'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k; ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(sp[0] + Math.cos(a) * 16, sp[1] + Math.sin(a) * 16); ctx.stroke(); }
      G.label(sp[0], sp[1], 'Calcium oxalate stone', 620, 400, {fs: 13}); G.glow(sp[0], sp[1], 60 + spasm * 40, '#ff4020', .3 * lodge * (1 - tx)); }
    const flow = 1 - lodge * (1 - tx * .9);
    G.flow(Math.round(2 + flow * 10), 3, u => G.along(ur, u), .35, (x, y) => G.dot(x, y, 4, '#f0e070', 3));
    if (inf > .05) { G.swarm(16, 5, 300, 160, 130, 120, (x, y, i) => bug(G, x, y, i, inf)); G.label(370, 230, 'Trapped infection: pyonephrosis', 680, 230, {fs: 13, col: '#ff9090', a: inf}); }
    // stent
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#7ad0f0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(370, 225, 16, 0, 5.5); ctx.stroke(); ctx.beginPath(); ur.forEach((p, i) => i ? ctx.lineTo(p[0] + 4, p[1]) : ctx.moveTo(p[0] + 4, p[1])); ctx.stroke(); ctx.beginPath(); ctx.arc(575, 560, 14, 3, 8); ctx.stroke(); ctx.restore(); G.label(430, 450, 'Double-J stent drains past the stone', 700, 300, {fs: 13, col: '#9ff0b0', a: tx}); }
    const cr = (0.9 + hyd * .3).toFixed(1);
    G.readout(780, 60, 200, [['Pain ' + (lodge > .3 && tx < .5 ? '9/10' : '2/10'), lodge > .3 && tx < .5 ? '#ffb03a' : '#5fe08a'], ['Temp ' + (37 + inf * 2.2).toFixed(1), inf > .3 ? '#ff6060' : '#5fe08a'], ['Cr ' + cr + (hyd > .3 ? ' (other kidney)' : ''), '#9fb3c2']], 15);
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
  draw(G) { const {ctx} = G; G.bg('#16100e', '#050403');
    const inj = G.on(0), rel = G.on(1), tub = G.on(2), tx = G.tx;
    // muscle fibres left
    for (let i = 0; i < 5; i++) { const y = 70 + i * 50, br = rel * (i % 2 ? 1 : .6); ctx.fillStyle = G.mix('#b03840', '#5a2028', br * .7); ctx.fillRect(20, y, 380, 40);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 38; k++) { ctx.beginPath(); ctx.moveTo(26 + k * 10, y + 4); ctx.lineTo(26 + k * 10, y + 36); ctx.stroke(); }
      if (br > .3) { ctx.fillStyle = '#16100e'; ctx.beginPath(); ctx.arc(150 + i * 40, y + 20, 14 * br, 0, G.TAU); ctx.fill(); } }
    G.label(200, 95, rel > .3 ? 'Torn muscle cells' : 'Skeletal muscle fibers', 200, 30, {fs: 13});
    if (rel > .05) G.flow(22, 2, (u, i) => G.along([[150 + (i % 5) * 40, 90 + (i % 5) * 50], [480, 330], [600, 380]], u), .3, (x, y, i) => i % 3 === 0 ? G.ion(x, y, 'K', '#a07ae8', 10, rel) : i % 3 === 1 ? G.ion(x, y, 'Mb', '#8a3020', 12, rel) : G.ion(x, y, 'CK', '#e8c04a', 11, rel));
    // tubule right
    const tw = [[560, 420], [700, 420], [840, 420], [990, 420]];
    G.duct(tw, 40, {wall: '#d8a0a0', lum: '#3a2a1a', wt: 16});
    for (let i = 0; i < 9; i++) G.cell(580 + i * 46, 368, 20, 12, {fill: G.mix('#f0c0b8', '#7a4038', tub * (1 - tx * .5) * (i % 2)), edge: '#a05050', nr: .4, seed: i});
    G.label(800, 420, 'Proximal tubule', 820, 520, {fs: 13});
    const cast = tub * (1 - tx * .8);
    if (cast > .05) { ctx.save(); ctx.globalAlpha = cast; ctx.fillStyle = '#6a2a14'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(760, 396, 160, 48, 20) : ctx.rect(760, 396, 160, 48); ctx.fill(); ctx.restore(); G.label(840, 420, 'Pigment cast blocking the tubule', 760, 300, {fs: 13, col: '#ffb090', a: cast}); }
    G.flow(Math.round(4 + (1 - cast) * 10 + tx * 8), 4, u => G.along(tw, u), .35 + tx * .3, (x, y) => G.ion(x, y, 'Mb', '#8a3020', 10, tub));
    if (tx > .05) G.flow(16, 6, u => G.along([[560, 410], [990, 430]], u), .6, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 10, tx));
    // urine colour
    ctx.fillStyle = G.mix(G.mix('#f0e070', '#5a2a10', tub), '#d8c060', tx * .6); ctx.beginPath(); ctx.moveTo(470, 470); ctx.lineTo(530, 470); ctx.lineTo(520, 570); ctx.lineTo(480, 570); ctx.fill(); ctx.strokeStyle = '#c0d0e0'; ctx.lineWidth = 2; ctx.stroke(); G.text(500, 585, 'Urine', {fs: 12});
    const ck = Math.round(150 + rel * 48000 * (1 - tx * .3)), k = (4.1 + rel * 2.1 * (1 - tx * .5)).toFixed(1), cr = (0.9 + tub * 2.4 * (1 - tx * .6)).toFixed(1);
    G.readout(20, 330, 300, [['CK ' + ck.toLocaleString() + ' U/L', ck > 5000 ? '#ff6060' : '#5fe08a'], ['K⁺ ' + k + '   Cr ' + cr, k > 5.5 ? '#ff6060' : '#5fe08a'], ['Dipstick blood +++, no RBCs', tub > .3 ? '#ffb03a' : '#6a7a88']], 15);
  }});

S.push({id: 'pyelo', sim: SIM, lv: 'Organ', title: 'Urinary infection climbing to the kidney and the blood', zout: 'stone',
  kw: /uti|urinary tract infection|cystitis|pyelonephritis|urosepsis|e\.? ?coli|catheter|cauti|dysuria|nitrite|leukocyte esterase|wbc cast|cva tenderness/i,
  steps: [
    {t: 'A sterile system', d: 'Urine flow flushes the urethra, the bladder lining sheds bacteria and the <b>vesicoureteric valve</b> stops urine going backwards. Women have a short urethra; catheters give bacteria a highway.'},
    {t: 'Cystitis', d: '<b>E. coli</b> (with fimbriae that grip the lining) climbs the urethra and multiplies in the bladder: burning, frequency, urgency, suprapubic pain. Urine dip: leucocyte esterase and nitrites.'},
    {t: 'Pyelonephritis', d: 'Bacteria climb the ureter into the renal pelvis and kidney tissue: fever, rigors, loin pain, costovertebral angle tenderness, vomiting. Urine shows <b>white cell casts</b> (only formed inside the kidney).'},
    {t: 'Urosepsis', d: 'Bacteria and endotoxin enter the blood: vasodilation, capillary leak, hypotension, rising lactate. Always ask whether the kidney is <b>blocked</b> (stone, prostate): an obstructed infected kidney needs draining.'}],
  tx: {on: 'Antibiotics (and drain if blocked)', d: 'Cystitis: nitrofurantoin, fosfomycin or trimethoprim-sulfamethoxazole by local resistance. Pyelonephritis: a fluoroquinolone or IV ceftriaxone; septic shock: blood and urine cultures, broad cover, 30 mL/kg fluid and vasopressors. Imaging if not improving in 48–72 h or if obstruction is suspected. Remove or change catheters.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141216', '#050406');
    const cyst = G.on(1), pye = G.on(2), sep = G.on(3), tx = G.tx;
    const k = 1 - tx * .85;
    // kidney top
    G.cell(260, 140, 110, 120, {fill: G.mix('#9a3a40', '#c04030', pye * k), edge: '#6a2026', nuc: false, seed: 2}); G.text(260, 140, 'Kidney', {fs: 14, col: '#fff'});
    if (pye * k > .2) G.glow(260, 140, 160, '#ff4020', .3 * pye * k);
    const ur = [[300, 240], [330, 330], [360, 420]]; G.duct(ur, 8, {wall: '#e0b8a8', lum: '#e8d890', wt: 4});
    // bladder
    ctx.fillStyle = G.mix('#e0b0a8', '#d06060', cyst * k); ctx.beginPath(); ctx.ellipse(420, 470, 110, 70, 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#e8d890'; ctx.beginPath(); ctx.ellipse(420, 470, 90, 52, 0, 0, G.TAU); ctx.fill();
    G.text(420, 470, 'Bladder', {fs: 14, col: '#3a2a10'});
    G.duct([[420, 540], [420, 600]], 6, {wall: '#e0b8a8', lum: '#e8d890', wt: 4}); G.text(470, 585, 'Urethra', {fs: 12, al: 'left', col: '#9fb3c2'});
    // bacteria climbing
    const nb = Math.round((cyst * 14 + pye * 10) * k) + (G.step === 0 ? 0 : 2);
    G.flow(Math.round(cyst * 6 * k + 1), 2, u => [420 + Math.sin(u * 20) * 3, 600 - u * 70], .3, (x, y, i) => bug(G, x, y, i, cyst));
    G.swarm(Math.round(cyst * 14 * k), 4, 340, 430, 160, 70, (x, y, i) => bug(G, x, y, i, 1));
    if (pye > .05) { G.flow(Math.round(6 * k + 1), 6, u => G.along([[360, 420], [330, 330], [300, 240]], u), .3, (x, y, i) => bug(G, x, y, i, pye)); G.swarm(Math.round(12 * k), 7, 190, 70, 140, 130, (x, y, i) => bug(G, x, y, i, pye)); G.swarm(Math.round(5 * k), 9, 200, 90, 120, 100, (x, y) => G.wbc(x, y, 12, pye)); }
    G.label(360, 420, pye > .3 ? 'E. coli climbing the ureter' : 'Ureter', 140, 330, {fs: 13});
    // blood vessel right
    G.duct([[600, 40], [620, 300], [600, 560]], 30, {wall: '#c43a40', lum: '#7a0c14', wt: 8});
    G.flow(14, 4, u => G.along([[600, 40], [620, 300], [600, 560]], u), .4, (x, y, i) => G.rbc(x, y, 8, i));
    if (sep > .05) { G.flow(Math.round(8 * k + 1), 8, u => G.along([[330, 140], [600, 200], [620, 400]], u), .3, (x, y, i) => bug(G, x, y, i, sep)); G.swarm(10, 3, 560, 80, 80, 440, (x, y) => G.ion(x, y, 'LPS', '#ff6060', 11, sep * k)); G.label(620, 300, 'Bacteria and endotoxin in the blood', 820, 300, {fs: 13, col: '#ff9090', a: sep * k}); }
    if (tx > .05) G.swarm(10, 12, 150, 30, 500, 60, (x, y) => G.ion(x, y, 'Abx', '#5fe08a', 13, tx));
    const t = (37 + pye * 1.8 * k + sep * .4 * k).toFixed(1), map = Math.round(88 - sep * 30 * k);
    G.readout(760, 60, 225, [['Temp ' + t + '°C', t > 38 ? '#ff6060' : '#5fe08a'], ['MAP ' + map, map < 65 ? '#ff6060' : '#5fe08a'], ['Urine: ' + (pye > .3 ? 'WBC casts' : cyst > .3 ? 'nitrite +, LE +' : 'clear'), cyst > .3 ? '#ffb03a' : '#9fb3c2']], 15);
  }});

S.push({id: 'ckd', sim: SIM, lv: 'Organ', title: 'Chronic kidney disease: bones, blood and acid', zin: 'glomerulus',
  kw: /ckd|chronic kidney|egfr|phosph|pth|parathyroid|calcitriol|vitamin d|renal osteodystrophy|epo|erythropoietin|anemia|anemia|sevelamer|calcium acetate|cinacalcet|metabolic acidosis/i,
  steps: [
    {t: 'What a kidney does besides urine', d: 'Healthy kidneys excrete <b>phosphate</b> and acid, make active vitamin D (<b>calcitriol</b>, 1-α-hydroxylase) and <b>erythropoietin</b> (EPO) from cells near the tubules.'},
    {t: 'Nephrons are lost', d: 'Diabetes, hypertension and glomerular disease destroy nephrons. The remaining ones work harder (hyperfiltration), which damages them too. GFR falls over years.'},
    {t: 'Phosphate, calcitriol and PTH', d: 'Phosphate builds up; FGF-23 rises; calcitriol falls so less calcium is absorbed. The parathyroids respond with high <b>PTH</b> that pulls calcium from bone: <b>renal bone disease</b>, itching, vascular calcification.'},
    {t: 'Anemia and acidosis', d: 'Less EPO means a normocytic <b>anemia</b>. Failing acid excretion gives a metabolic <b>acidosis</b> (low bicarbonate), which also wastes muscle and bone. Potassium rises.'}],
  tx: {on: 'Binders, vitamin D, EPO, bicarbonate', d: 'Low-phosphate diet and <b>phosphate binders</b> with meals (calcium acetate, sevelamer, lanthanum); active vitamin D or <b>cinacalcet</b> for high PTH; check iron, then <b>ESA</b> (EPO) to Hb about 10–11.5; <b>oral bicarbonate</b> if HCO₃⁻ &lt; 22. Slow progression with BP control, ACE inhibitor/ARB and SGLT2 inhibitor.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#121418', '#040506');
    const loss = G.on(1), mbd = G.on(2), an = G.on(3), tx = G.tx;
    const fix = 1 - tx * .7;
    // kidney shrinking
    const ks = 1 - loss * .3; ctx.save(); ctx.translate(180, 260); ctx.scale(ks, ks);
    ctx.fillStyle = G.mix('#9a3a40', '#7a5a50', loss); ctx.beginPath(); ctx.ellipse(0, 0, 110, 140, 0, 0, G.TAU); ctx.fill();
    for (let i = 0; i < 26; i++) { const a = hash(i) * G.TAU, r = 30 + hash(i + 3) * 80, dead = hash(i + 7) < loss * .8; ctx.fillStyle = dead ? '#4a3a36' : '#e06070'; ctx.beginPath(); ctx.arc(Math.cos(a) * r * .9, Math.sin(a) * r * 1.1, 7, 0, G.TAU); ctx.fill(); }
    ctx.restore(); G.label(180, 260, loss > .3 ? 'Scarred kidney: fewer working nephrons' : 'Kidney: ~1 million nephrons', 170, 480, {fs: 13});
    // phosphate accumulation in blood
    G.duct([[330, 40], [340, 300], [330, 560]], 34, {wall: '#c43a40', lum: '#6a0c14', wt: 8});
    const hb = 1 - an * .45 * fix;
    G.flow(Math.round(8 + hb * 10), 2, u => G.along([[330, 40], [340, 300], [330, 560]], u), .3, (x, y, i) => G.rbc(x, y, 9, i));
    G.swarm(Math.round(2 + mbd * 14 * fix), 4, 305, 60, 60, 480, (x, y) => G.ion(x, y, 'PO₄', '#f0a040', 12));
    if (an > .05) G.swarm(Math.round(an * 10 * fix), 6, 305, 60, 60, 480, (x, y) => G.ion(x, y, 'H⁺', '#ff6060', 9));
    G.label(340, 300, 'Blood', 420, 580, {fs: 12});
    // EPO arrow to marrow, calcitriol to gut, PTH glands
    const epo = 1 - loss * .7 + tx * an * .7;
    G.flow(Math.round(1 + epo * 6), 3, u => G.along([[230, 330], [480, 470], [600, 500]], u), .3, (x, y) => G.ion(x, y, 'EPO', '#5fe08a', 12));
    // bone
    ctx.save(); ctx.translate(780, 480); const por = mbd * fix;
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-160, -40, 320, 80); for (let i = 0; i < 40; i++) { const x = -150 + hash(i) * 300, y = -30 + hash(i + 2) * 60; ctx.fillStyle = G.rgba('#5a4030', por * .8); ctx.beginPath(); ctx.arc(x, y, 4 + hash(i + 5) * 6, 0, G.TAU); ctx.fill(); }
    ctx.restore(); G.label(780, 480, por > .3 ? 'Bone thinned by high PTH' : 'Bone (marrow makes red cells)', 780, 580, {fs: 13});
    if (mbd > .05) { G.text(780, 520 - 230, '', {}); }
    // parathyroids
    for (let i = 0; i < 4; i++) G.cell(700 + (i % 2) * 70, 100 + Math.floor(i / 2) * 70, 18 + mbd * 12 * fix, 14 + mbd * 10 * fix, {fill: '#d8a060', edge: '#906030', nr: .3, seed: i});
    G.label(735, 135, mbd > .3 ? 'Parathyroids enlarge: PTH ↑' : 'Parathyroid glands', 890, 240, {fs: 13});
    if (mbd > .05) G.flow(Math.round(8 * mbd * fix), 5, u => G.along([[740, 170], [780, 300], [780, 440]], u), .3, (x, y) => G.ion(x, y, 'PTH', '#e8c04a', 12));
    if (mbd > .05) G.flow(Math.round(6 * mbd * fix), 7, u => G.along([[760, 440], [560, 300], [360, 280]], u), .25, (x, y) => G.ion(x, y, 'Ca', '#e8eef5', 10));
    if (tx > .05) { G.swarm(6, 9, 420, 60, 180, 120, (x, y) => G.ion(x, y, 'Binder', '#5fe08a', 15, tx)); G.label(510, 120, 'Phosphate binders with meals', 510, 40, {fs: 13, col: '#9ff0b0', a: tx}); }
    const gfr = Math.round(95 - loss * 75), po4 = (3.5 + mbd * 3 * fix).toFixed(1), pth = Math.round(45 + mbd * 500 * fix), hbv = (13.8 - an * 4.2 * fix).toFixed(1), hco3 = Math.round(25 - an * 8 * fix);
    G.readout(420, 170, 230, [['eGFR ' + gfr, gfr < 30 ? '#ff6060' : gfr < 60 ? '#ffb03a' : '#5fe08a'], ['PO₄ ' + po4 + '  PTH ' + pth, po4 > 4.5 ? '#ffb03a' : '#5fe08a'], ['Hb ' + hbv + '  HCO₃⁻ ' + hco3, hbv < 11 ? '#ffb03a' : '#5fe08a']], 14);
  }});
})();
