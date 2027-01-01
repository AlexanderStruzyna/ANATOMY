// Heart close-ups for cellview.js
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
(() => { const S = window.CellScenes = window.CellScenes || [];
S.push({id: 'myo-ap', sim: 'heart', lv: 'Cell', title: 'Heart muscle cell: action potential and contraction', zout: 'mi-organ',
  kw: /myocyte|action potential|contraction|calcium|digoxin|inotrop|diltiazem|verapamil|beta.?block|metoprolol|amiodarone|hyperkal|qt/i,
  steps: [
    {t: 'Resting cell', d: 'A ventricular myocyte rests at about <b>−90 mV</b>. The Na⁺/K⁺ pump keeps sodium outside and potassium inside, and potassium leaking out through K⁺ channels holds the inside negative.'},
    {t: 'Phase 0: sodium rushes in', d: 'The impulse from the neighbouring cell opens fast <b>Na⁺ channels</b>. Sodium floods in and the voltage jumps to about +20 mV in a millisecond. This upstroke is the QRS on the ECG.'},
    {t: 'Phase 2: calcium plateau', d: '<b>L-type Ca²⁺ channels</b> open and calcium trickles in while K⁺ leaks out, so the voltage holds level (the plateau, the ST segment). The small calcium entry triggers the <b>sarcoplasmic reticulum</b> to release a much larger burst of calcium (calcium-induced calcium release).'},
    {t: 'Calcium makes the sarcomere shorten', d: 'Calcium binds <b>troponin C</b>, tropomyosin moves aside, and myosin heads grab actin and pull (cross-bridge cycling, which uses ATP). The Z-lines draw together and the cell shortens: this is systole.'},
    {t: 'Phase 3: repolarisation and relaxation', d: 'K⁺ channels open wide and potassium leaves, bringing the cell back to −90 mV (the T wave). <b>SERCA</b> pumps calcium back into the SR and the Na⁺/Ca²⁺ exchanger moves it out, so the muscle relaxes: diastole. Relaxation also needs ATP.'}],
  tx: {on: 'Give a beta-blocker', d: 'Beta-blockers stop epinephrine from raising cAMP, so fewer L-type Ca²⁺ channels open and less calcium is released. Each beat is a little weaker and slower (lower oxygen demand). Calcium channel blockers (diltiazem, verapamil) act on the same channel directly. Inotropes like dobutamine or milrinone do the opposite: more cAMP, more calcium, stronger squeeze.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#2a1016', '#0b0507');
    const ca = G.on(2) * (1 - G.on(4) * .85) * (1 - G.tx * .45), na = G.only(1) + G.on(1) * (1 - G.on(2)) * 0;
    // membrane top
    G.membrane(0, 150, 1000, 150);
    G.text(70, 60, 'OUTSIDE (blood side)', {fs: 14, col: '#9fb3c2', al: 'left'}); G.text(70, 210, 'INSIDE the myocyte', {fs: 14, col: '#9fb3c2', al: 'left'});
    // channels
    G.channel(200, 150, {col: '#3a8fd0', open: G.on(1) * (1 - G.on(2))}); G.label(200, 128, 'Fast Na⁺ channel', 200, 95, {fs: 13});
    G.channel(440, 150, {col: '#d0a03a', open: ca}); G.label(440, 128, 'L-type Ca²⁺ channel', 440, 95, {fs: 13});
    G.channel(660, 150, {col: '#7a5ad0', open: .3 + G.on(4) * .7}); G.label(660, 128, 'K⁺ channel', 660, 95, {fs: 13});
    G.channel(860, 150, {col: '#3ac08a', open: .5, w: 44}); G.label(860, 128, 'Na⁺/K⁺ pump', 860, 95, {fs: 13});
    // ions outside
    G.swarm(26, 3, 20, 20, 960, 50, (x, y, i) => G.ion(x, y, i % 3 ? 'Na' : 'Ca', i % 3 ? '#4aa8e8' : '#e8c04a', 9));
    // Na influx
    if (G.only(1) > .02) G.flow(10, 7, u => [200 + Math.sin(u * 9) * 4, 80 + u * 170], .9, (x, y) => G.ion(x, y, 'Na', '#4aa8e8', 9, G.only(1)));
    if (ca > .02) G.flow(8, 9, u => [440 + Math.sin(u * 7) * 4, 80 + u * 170], .5 * ca + .1, (x, y) => G.ion(x, y, 'Ca', '#e8c04a', 9, ca));
    if (G.on(4) > .02) G.flow(10, 11, u => [660 + Math.sin(u * 8) * 4, 250 - u * 180], .8, (x, y) => G.ion(x, y, 'K', '#a07ae8', 9, G.on(4)));
    // SR
    ctx.save(); ctx.fillStyle = '#3a1a4a'; ctx.strokeStyle = '#9a6ad0'; ctx.lineWidth = 2;
    G.blobPath(500, 265, 260, 26, 2, .03); ctx.fill(); ctx.stroke(); ctx.restore();
    G.label(300, 265, 'Sarcoplasmic reticulum (calcium store)', 230, 232, {fs: 13});
    const rel = G.on(2) * (1 - G.on(4)) * (1 - G.tx * .45);
    if (rel > .02) G.flow(30, 13, (u, i) => [280 + (i / 30) * 440, 285 + u * 100], .7, (x, y, i, u) => G.ion(x, y, '', '#ffd84a', 5, rel * (1 - u * .5)));
    if (G.on(4) > .02) G.flow(14, 17, (u, i) => [300 + (i / 14) * 400, 390 - u * 100], .6, (x, y) => G.ion(x, y, '', '#ffd84a', 5, G.on(4) * .9));
    // sarcomere
    const sh = G.on(3) * (1 - G.on(4)) * (1 - G.tx * .35) * (.6 + .4 * G.pulse(1.1)), zl = 160 + sh * 60, zr = 840 - sh * 60, y0 = 410, y1 = 560;
    ctx.fillStyle = '#5a1e2a'; ctx.fillRect(100, y0 - 10, 800, y1 - y0 + 20);
    for (const zx of [zl, zr]) { ctx.fillStyle = '#e8e0f0'; ctx.fillRect(zx - 5, y0 - 8, 10, y1 - y0 + 16); }
    for (let r = 0; r < 5; r++) {
      const y = y0 + 15 + r * 30;
      ctx.strokeStyle = '#e88a9a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(zl, y - 8); ctx.lineTo(zl + 270, y - 8); ctx.moveTo(zr, y - 8); ctx.lineTo(zr - 270, y - 8); ctx.stroke();
      ctx.strokeStyle = '#7a3ab0'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(330, y + 4); ctx.lineTo(670, y + 4); ctx.stroke();
      for (let k = 0; k < 9; k++) { const hx = 345 + k * 37, dir = hx < 500 ? -1 : 1, sw = sh > .1 ? Math.sin(G.t * 9 + k + r) * 6 * sh : 0;
        ctx.strokeStyle = '#c08ae8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, y + 2); ctx.lineTo(hx + dir * (8 + sw), y - 6); ctx.stroke(); }
      for (let k = 0; k < 8; k++) { G.dot(zl + 30 + k * 30, y - 8, 3, '#ffd84a', 4, ca * .9); G.dot(zr - 30 - k * 30, y - 8, 3, '#ffd84a', 4, ca * .9); }
    }
    G.label(zl, y0 - 8, 'Z-line', zl, y0 - 30, {fs: 13}); G.label(500, y0 + 19, 'Myosin (thick)', 500, y1 + 22, {fs: 13}); G.label(zl + 150, y0 + 7, 'Actin + troponin (thin)', zl + 120, y1 + 22, {fs: 13});
    // AP trace
    const ap = u => u < .05 ? -.9 : u < .08 ? lerpAP(u) : u < .55 ? .05 - (u - .08) * .1 : u < .8 ? .0 - (u - .55) / .25 * .9 : -.9;
    function lerpAP(u) { return -.9 + (u - .05) / .03 * 1.1; }
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 220, 225, 120); G.wave(770, 300, 205, 45, u => ap(u) + .9 - .9, '#5fe08a', 2);
    const prog = [0, .07, .3, .45, .72][G.step]; G.dot(770 + prog * 205, 300 - (ap(prog)) * 45, 5, '#ffffff', 8);
    G.text(872, 235, 'Membrane voltage', {fs: 12, col: '#9fb3c2'});
  }});
S.push({id: 'mi-cell', sim: 'heart', lv: 'Cell', title: 'Heart attack: plaque rupture to dying muscle', zout: 'mi-organ', zin: 'myo-ap',
  kw: /stemi|nstemi|\bmi\b|infarct|acs|acute coronary|plaque|thromb|heparin|aspirin|clopidogrel|ticagrelor|tenecteplase|alteplase|pci|troponin|lad|rca|circumflex/i,
  steps: [
    {t: 'Coronary artery with a plaque', d: 'Inside the artery wall sits an <b>atherosclerotic plaque</b>: a lipid core full of foam cells (macrophages stuffed with LDL) under a <b>fibrous cap</b>. Blood still flows past.'},
    {t: 'The cap ruptures', d: 'Inflammation thins the cap until it tears. Collagen and tissue factor from the core are exposed to blood.'},
    {t: 'Platelets stick and clump', d: 'Platelets bind collagen (via GP Ib and von Willebrand factor), activate, change shape and release ADP and thromboxane A₂, which call in more platelets. <b>GP IIb/IIIa</b> receptors link them together with fibrinogen.'},
    {t: 'Fibrin locks the clot and the artery closes', d: 'Tissue factor starts the clotting cascade: thrombin turns fibrinogen into <b>fibrin</b> strands that trap red cells. When the lumen closes completely, the muscle downstream gets no oxygen (STEMI pattern).'},
    {t: 'Downstream muscle starves', d: 'Within seconds myocytes switch to anaerobic metabolism, ATP falls and contraction stops (hypokinesis). After about <b>20–40 minutes</b> cells start to die from the inside (subendocardium) outward. Dying cells leak <b>troponin</b> into the blood. "Time is muscle."'}],
  tx: {on: 'Open it (antiplatelets, heparin, PCI)', d: 'Aspirin blocks thromboxane A₂ and a P2Y12 blocker (clopidogrel, ticagrelor) blocks ADP, so fewer platelets join. Heparin stops thrombin making more fibrin. PCI pushes a wire and balloon through and props the artery open with a stent (or a fibrinolytic dissolves fibrin when PCI is far away). Flow returns and muscle that is stunned but alive recovers.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#200a0e', '#070304');
    const occ = G.on(3) * (1 - G.tx), open = 1 - occ;
    G.tube(0, 1000, 220, 120, {wall: '#c46a6a', lum: '#3a0a10', wt: 26});
    // plaque
    ctx.save(); ctx.fillStyle = '#e8c870'; ctx.strokeStyle = '#f0e0b0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(300, 100); ctx.bezierCurveTo(380, 100 + 0, 430, 180, 500, 185); ctx.bezierCurveTo(570, 180, 620, 100, 700, 100); ctx.closePath(); ctx.fill();
    if (G.on(1) < .5) ctx.stroke(); else { ctx.setLineDash([20, 10]); ctx.strokeStyle = '#ff6040'; ctx.stroke(); }
    ctx.restore();
    G.swarm(8, 4, 380, 110, 220, 40, (x, y) => G.cell(x, y, 13, 10, {fill: '#f0d890', edge: '#c0a050', nr: .3, nuc: '#b08a40', nhi: '#d0b060'}), 2);
    G.label(500, 125, 'Lipid core with foam cells', 500, 60, {fs: 13}); G.label(640, 110, 'Fibrous cap', 760, 60, {fs: 13, a: 1 - G.on(1) * .5});
    // blood flow
    const sp = .25 * (open * .95 + .05);
    G.flow(40, 1, (u, i) => [u * 1050 - 25, 220 + ((i * 37) % 160 - 80) * (1 - .55 * Math.exp(-(((u * 1000 - 500) / 120) ** 2)))], sp, (x, y, i) => {
      if (occ > .5 && x > 470 && x < 560) return; G.rbc(x, y, 13, i, '#c8242c'); });
    // platelets
    const pl = G.on(2) * (1 - G.tx * .7);
    for (let i = 0; i < 30; i++) { const a = hash(i) * Math.PI, r = 20 + hash(i + 9) * 60 * (.4 + G.on(3) * .9); const x = 500 + Math.cos(a) * r * 1.3, y = 190 + Math.sin(a) * r * .9;
      G.platelet(x, y, 7, pl, pl); }
    // fibrin
    if (G.on(3) > .02) { ctx.save(); ctx.globalAlpha = G.on(3) * (1 - G.tx); ctx.strokeStyle = '#f4f0e0'; ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(420 + hash(i) * 160, 110 + hash(i + 3) * 220); ctx.lineTo(420 + hash(i + 7) * 160, 110 + hash(i + 5) * 220); ctx.stroke(); } ctx.restore();
      G.label(540, 300, 'Fibrin mesh trapping red cells', 650, 370, {fs: 13, a: G.on(3) * (1 - G.tx)}); }
    if (G.tx > .05) { ctx.save(); ctx.globalAlpha = G.tx; ctx.strokeStyle = '#b8c8d8'; ctx.lineWidth = 4; for (let x = 400; x < 600; x += 22) { ctx.beginPath(); ctx.moveTo(x, 110); ctx.lineTo(x + 22, 330); ctx.moveTo(x + 22, 110); ctx.lineTo(x, 330); ctx.stroke(); } ctx.restore();
      G.label(500, 330, 'Stent holding the artery open', 500, 380, {fs: 13, a: G.tx}); }
    // myocardium strip
    const isch = G.on(4) * (1 - G.tx * .8);
    for (let i = 0; i < 9; i++) { const x = 70 + i * 106, dying = isch * G.clamp((G.t % 20) / 6 - i * .15 + 1.2);
      const col = G.mix('#c0505a', '#5a4048', G.clamp(dying)); const sq = G.on(4) ? (1 - isch) : 1;
      G.cell(x + 40, 500 + Math.sin(G.t * 7 + i) * 3 * sq, 48, 30, {fill: col, edge: G.mix('#802030', '#403038', dying), org: 4, seed: i});
      if (isch > .3) G.flow(3, i * 3, u => [x + 40 + (hash(i) - .5) * 40, 500 - u * 90], .3, (px, py, k, u) => G.dot(px, py, 4, '#ffb03a', 6, isch * (1 - u)));
    }
    G.label(500, 465, isch > .3 ? 'Starved myocytes stop squeezing and leak troponin' : 'Heart muscle fed by this artery', 500, 420, {fs: 13});
  }});
S.push({id: 'mi-organ', sim: 'heart', lv: 'Organ', title: 'Cutaway: heart pumping, and what an infarct does to it', zin: 'mi-cell',
  kw: /heart failure|cardiogenic|shock|ejection|lvef|pulmonary edema|dobutamine|milrinone|norepinephrine|stemi|infarct|wall motion/i,
  steps: [
    {t: 'Healthy cutaway', d: 'Four-chamber cutaway. Blue blood returns to the right side and goes to the lungs; red blood from the lungs fills the left ventricle, which squeezes it into the aorta. A normal left ventricle ejects about <b>55–70%</b> of its volume each beat.'},
    {t: 'The front wall stops moving', d: 'A blocked LAD starves the front wall and apex. That segment stops thickening (akinesis) while the rest squeezes harder. Ejection fraction falls and stroke volume drops.'},
    {t: 'Pressure backs up into the lungs', d: 'The weak ventricle cannot empty, so left ventricular end-diastolic pressure rises, then left atrial and pulmonary capillary pressure. Fluid is pushed out into the alveoli: <b>pulmonary oedema</b> (crackles, hypoxia).'},
    {t: 'Cardiogenic shock', d: 'If enough muscle is lost (around 40% of the LV) cardiac output falls so far that blood pressure drops, the coronary arteries are perfused even less, and more muscle dies: a downward spiral. Skin is cold and mottled, lactate rises, urine falls.'}],
  tx: {on: 'Reperfuse + support', d: 'Reopening the artery is the main fix. Inotropes (dobutamine, milrinone) make surviving muscle squeeze harder; norepinephrine keeps coronary perfusion pressure up; diuretics take fluid off the lungs; a balloon pump or Impella can unload the ventricle.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a0d10', '#060304');
    const beat = G.t * 1.2 % 1, sys = beat < .35 ? Math.sin(beat / .35 * Math.PI) : 0, weak = G.on(1) * (1 - G.tx * .7), sq = sys * (1 - weak * .55);
    const cx = 430, cy = 320;
    // pericardium/heart outline
    ctx.save(); ctx.translate(cx, cy);
    const wall = (path, col) => { ctx.fillStyle = col; ctx.beginPath(); path(); ctx.fill(); };
    ctx.fillStyle = '#7a2a32'; ctx.beginPath(); ctx.moveTo(-210, -120); ctx.bezierCurveTo(-260, 40, -120, 210, 40 - sq * 6, 250 - sq * 18); ctx.bezierCurveTo(170, 150, 240, 20, 200, -130); ctx.bezierCurveTo(120, -200, -140, -200, -210, -120); ctx.fill();
    // RV cavity
    const rvs = 1 - sq * .25; ctx.fillStyle = '#3a4a9a'; ctx.beginPath(); ctx.ellipse(-110, 50, 70 * rvs, 120 * rvs, .25, 0, G.TAU); ctx.fill();
    // LV cavity
    const lvs = 1 - sq * .3; ctx.fillStyle = '#b8202a'; ctx.beginPath(); ctx.ellipse(70, 60, 85 * lvs, 140 * lvs, -.25, 0, G.TAU); ctx.fill();
    // atria
    ctx.fillStyle = '#4a5ab0'; ctx.beginPath(); ctx.ellipse(-120, -120, 70, 50 + sq * 8, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#c03038'; ctx.beginPath(); ctx.ellipse(90, -125, 75, 48 + sq * 8, 0, 0, G.TAU); ctx.fill();
    // infarct zone on anterior wall/apex
    if (weak > .02) { ctx.globalAlpha = weak; ctx.fillStyle = '#6a5a60'; ctx.beginPath(); ctx.ellipse(110, 190, 90, 55, -.6, 0, G.TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    // aorta / PA
    G.ctx.fillStyle = '#c8303a'; ctx.fillRect(cx + 40, cy - 280, 50, 120); ctx.fillStyle = '#4050a8'; ctx.fillRect(cx - 40, cy - 290, 45, 120);
    G.label(cx + 70, cy + 60, 'Left ventricle', cx + 330, cy + 40, {fs: 13}); G.label(cx - 110, cy + 50, 'Right ventricle', cx - 330, cy + 80, {fs: 13});
    G.label(cx + 65, cy - 250, 'Aorta', cx + 200, cy - 260, {fs: 13}); G.label(cx - 20, cy - 260, 'Pulmonary artery', cx - 230, cy - 260, {fs: 13});
    if (weak > .1) G.label(cx + 130, cy + 200, 'Akinetic infarcted wall (LAD territory)', cx + 300, cy + 250, {fs: 13, a: weak, col: '#ffb0a0'});
    // ejection particles
    G.flow(14, 3, u => [cx + 65 + Math.sin(u * 20) * 6, cy - 160 - u * 140], .5 * (sq + .1), (x, y) => G.rbc(x, y, 9, 0, '#d02a30', sq));
    // lungs on right with oedema
    const oed = G.on(2) * (1 - G.tx * .8);
    for (let i = 0; i < 6; i++) { const x = 820 + (i % 2) * 70, y = 140 + Math.floor(i / 2) * 110;
      G.cell(x, y, 38, 38, {fill: '#e8a0a8', edge: '#a05058', nuc: false, wob: .04, seed: i});
      if (oed > .02) { ctx.save(); ctx.globalAlpha = oed * .85; ctx.fillStyle = '#9ac8f0'; ctx.beginPath(); ctx.ellipse(x, y + 38 - oed * 30, 34, oed * 30, 0, 0, G.TAU); ctx.fill(); ctx.restore(); } }
    G.label(855, 100, oed > .3 ? 'Alveoli filling with fluid' : 'Alveoli (lungs)', 855, 60, {fs: 13});
    // monitor
    const ef = Math.round(60 - weak * 30 - G.on(3) * (1 - G.tx) * 12), map = Math.round(88 - weak * 10 - G.on(3) * (1 - G.tx) * 28);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 470, 230, 110);
    G.text(35, 495, 'EF ' + ef + '%', {al: 'left', fs: 20, col: ef < 40 ? '#ffb03a' : '#5fe08a'}); G.text(35, 530, 'MAP ' + map + ' mmHg', {al: 'left', fs: 20, col: map < 65 ? '#ff5050' : '#5fe08a'});
    G.text(35, 562, 'Lactate ' + (1 + G.on(3) * (1 - G.tx) * 5).toFixed(1), {al: 'left', fs: 16, col: '#cfdbe4'});
  }});
})();
