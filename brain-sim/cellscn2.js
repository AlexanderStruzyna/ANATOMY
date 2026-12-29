// Brain close-ups, set 2: seizure at the synapse, aneurysm rupture and vasospasm
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'seizure-syn', sim: 'brain-sim', lv: 'Cell', title: 'Seizure: when the brakes of the brain fail', zout: 'icp-organ', zin: 'stroke-cell',
  kw: /seiz|epilep|status|convuls|lorazepam|midazolam|levetiracetam|phenytoin|valproate|\bgaba|glutamate|benzodiazepine|postictal/i,
  src: [['American Epilepsy Society guideline, 2016', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4749120/'], ['Status epilepticus, review 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9491413/'], ['GABA receptors leave the surface, 2008', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2880323/']],
  steps: [
    {t: 'Gas and brake in balance', d: '<b>Glutamate</b> excites the next cell by letting sodium and calcium in. <b>GABA</b> calms it by letting chloride in. Normally the two are balanced and cells fire one by one.'},
    {t: 'A group of cells fires together', d: 'A scar, tumor, low sodium, low sugar, fever or alcohol withdrawal tips the balance. Many cells fire in <b>one rhythm</b> and pull their neighbors along: a seizure.'},
    {t: 'The brakes are pulled inside', d: 'After minutes of firing the cell takes its <b>GABA receptors in</b> from the surface and puts more glutamate receptors out. This is why a seizure over 5 minutes rarely stops alone, and why benzodiazepines work less the longer you wait.'},
    {t: 'Calcium injures the cell', d: 'With constant firing, calcium floods in and energy runs out. After about 30 minutes neurons start to die. The body adds acid, heat and low oxygen.'}],
  tx: {on: 'Benzodiazepine now, second drug right after', d: '<b>Lorazepam</b> 4 mg IV or <b>midazolam</b> 10 mg IM makes each remaining GABA channel open more often: give the full dose at 5 minutes. Then <b>levetiracetam, valproate or fosphenytoin</b> to keep it stopped. Still seizing: anesthetic infusion with EEG. Check glucose first.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#10141e', '#040508');
    const fire = G.on(1) * (1 - G.tx * .92), inn = G.on(2) * (1 - G.tx * .35), dmg = G.on(3) * (1 - G.tx * .6);
    const f = fire > .3 ? 4.5 : .8, sp = Math.pow(G.pulse(f), 3), br = 1 - inn * .75;
    // receiving cell
    ctx.save(); const g = ctx.createLinearGradient(0, 330, 0, 600); g.addColorStop(0, G.mix('#5a7ab0', '#a05a4a', dmg)); g.addColorStop(1, '#1c2a44'); ctx.fillStyle = g; ctx.fillRect(0, 345, 700, 255); ctx.restore(); G.membrane(0, 345, 700, 345);
    G.glow(350, 430, 260, '#ffe080', .12 + fire * sp * .4);
    // two endings above
    const bulb = (x, col, name, act) => { ctx.save(); ctx.fillStyle = G.mix(col, '#101828', .25); ctx.beginPath(); ctx.moveTo(x - 28, 0); ctx.lineTo(x - 28, 60); ctx.bezierCurveTo(x - 130, 90, x - 130, 235, x - 95, 245); ctx.lineTo(x + 95, 245); ctx.bezierCurveTo(x + 130, 235, x + 130, 90, x + 28, 60); ctx.lineTo(x + 28, 0); ctx.fill(); ctx.strokeStyle = G.mix(col, '#ffffff', .4); ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      if (act > .05) G.glow(x, 90, 110, '#fff0a0', act * .5); for (let i = 0; i < 15; i++) { const vx = x - 80 + hash(i + x) * 160, vy = 130 + hash(i * 3 + x) * 95 + Math.sin(G.t * 2 + i) * 3; G.dot(vx, vy, 10, G.mix(col, '#ffffff', .25)); G.dot(vx, vy, 4, col); } G.label(x, 110, name, x, 28, {fs: 14}); };
    bulb(190, '#e8904a', 'Glutamate: gas', fire * sp); bulb(500, '#4ab8d8', 'GABA: brake', .15);
    const glu = .35 + fire * .65; G.flow(26, 2, (u, i) => [115 + (i / 26) * 150 + Math.sin(u * 7 + i) * 6, 248 + u * 85], .7 + fire * .8, (x, y, i) => { if (i / 26 < glu) G.dot(x, y, 5, '#ffb060', 5); });
    G.flow(16, 9, (u, i) => [430 + (i / 16) * 145 + Math.sin(u * 6 + i) * 6, 248 + u * 85], .6, (x, y) => G.dot(x, y, 5, '#7fe0f8', 5));
    // receptors
    for (let i = 0; i < 4; i++) { const more = i === 3 ? inn : 1; if (more > .05) G.channel(120 + i * 48, 345, {col: '#e8904a', open: .3 + fire * sp, w: 28, h: 46, alpha: more}); }
    for (let i = 0; i < 4; i++) { const out = i === 0 ? 0 : inn * (1 - 0), y = 345 + out * (90 + i * 22), x = 430 + i * 48; if (out > .2) { ctx.save(); ctx.globalAlpha = out; ctx.fillStyle = 'rgba(160,200,230,.35)'; ctx.strokeStyle = '#a8d0e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 31, 0, T); ctx.fill(); ctx.stroke(); ctx.restore(); } G.channel(x, y, {col: '#4ab8d8', open: out > .5 ? 0 : .5 + G.tx * .5, w: 28, h: 46}); }
    // ions in
    G.flow(14, 4, (u, i) => [120 + (i % 4) * 48, 300 + u * 190], .8, (x, y, i) => { const ca = i % 3 === 0; if (ca ? fire > .3 : 1) G.ion(x, y, ca ? 'Ca' : 'Na', ca ? '#e8c84a' : '#6aa8f0', 9, ca ? .4 + dmg * .6 : .25 + fire * .75); });
    const cl = br * (.45 + G.tx * .55); G.flow(9, 6, (u, i) => [430 + (inn > .5 ? 0 : (i % 4) * 48), 300 + u * 160], .5 + G.tx * .5, (x, y, i) => { if (i / 9 < cl + .15) G.ion(x, y, 'Cl', '#8af0b0', 9); });
    if (dmg > .05) { G.swarm(34, 21, 40, 400, 620, 180, (x, y) => G.dot(x, y, 4, '#ffd84a', 6, dmg)); for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = dmg; ctx.fillStyle = '#a04a30'; ctx.beginPath(); ctx.ellipse(130 + i * 210, 545, 38, 17, .2, 0, T); ctx.fill(); ctx.strokeStyle = '#ffb090'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); } G.label(340, 545, 'Swollen mitochondria', 340, 585, {fs: 13, a: dmg}); }
    if (inn > .3) G.label(530, 480, 'GABA receptors pulled inside', 560, 570, {fs: 13, col: '#a8e8ff', a: inn}); if (G.tx > .1) { for (let i = 0; i < 4; i++) if (i === 0 || inn < .5) G.dot(446 + i * 48, 318, 8, '#c08aff', 10, G.tx); G.dot(446, 318, 9, '#c08aff', 12, G.tx); G.label(446, 318, 'Benzodiazepine holds the brake open', 330, 300, {fs: 13, col: '#dcb8ff', a: G.tx}); }
    // EEG
    ctx.fillStyle = 'rgba(5,10,14,.9)'; ctx.fillRect(720, 60, 268, 330); G.text(854, 84, 'EEG', {fs: 15, col: '#9fb3c2'});
    for (let k = 0; k < 4; k++) G.wave(735, 135 + k * 66, 240, 26, u => { const a = Math.sin(u * 60 + k * 2 + G.t * 5) * .14 + Math.sin(u * 23 + G.t * 3 + k) * .12, q = (u * 5 + G.t * 2.4) % 1; return a * (1 - fire * .5) + fire * (q < .12 ? Math.sin(q / .12 * Math.PI) : -.35 * Math.sin((q - .12) / .88 * Math.PI)); }, fire > .4 ? '#ff9a70' : '#7fe0a8', 2);
    G.readout(720, 420, 268, [[fire > .4 ? 'Cells fire together' : 'Cells fire one by one', fire > .4 ? '#ff7a6a' : '#5fe08a'], ['Brakes at the surface ' + Math.round(100 * br) + '%', br < .6 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'aneurysm', sim: 'brain-sim', lv: 'Organ', title: 'Aneurysm: a weak spot, a rupture and the spasm that follows', zout: 'icp-organ', zin: 'bbb-tissue',
  kw: /aneurysm|subarachnoid|\bsah\b|vasospasm|nimodipine|coil|clip|thunderclap|hydroceph|delayed cerebral/i,
  src: [['AHA/ASA subarachnoid hemorrhage guideline, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37212182/'], ['Intensive care of aneurysm bleeding, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11078858/']],
  steps: [
    {t: 'A weak spot at a fork', d: 'Where arteries of the circle of Willis divide, blood hits the wall hard. Smoking, high pressure and family risk thin the muscle layer. The wall bulges into a <b>sac with a neck</b>.'},
    {t: 'The sac tears', d: 'The dome bursts and blood at arterial pressure fills the <b>subarachnoid space</b>: the worst headache of life, within a minute. Pressure in the head jumps and the patient may pass out. The clot that seals it can fail: rebleeding is most likely in the <b>first 24 hours</b>.'},
    {t: 'Blood blocks the drains', d: 'Red cells plug the granulations that absorb spinal fluid. The ventricles swell (<b>hydrocephalus</b>): sleepy, slow, eyes looking down. A drain treats it.'},
    {t: 'Day 4 to 14: arteries tighten', d: 'As red cells break down, free hemoglobin removes nitric oxide and the arteries <b>narrow</b>. Brain tissue beyond gets too little blood: new weakness or confusion days after the bleed (delayed cerebral ischemia).'}],
  tx: {on: 'Coil or clip early, nimodipine for 21 days', d: 'Closing the sac by <b>coils</b> or a <b>clip</b>, best within 24 hours, prevents rebleeding. <b>Nimodipine</b> 60 mg every 4 hours for 21 days improves outcome. Keep blood volume normal. For spasm with symptoms: raise the blood pressure, then open the artery by balloon or drug through a catheter.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#1a1216', '#060406');
    const tear = G.on(1), hyd = G.on(2) * (1 - G.tx * .8), sp = G.on(3) * (1 - G.tx * .8), pu = G.pulse(1.2);
    // brain surface with folds, and the fluid space in front of it
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 720, 600); ctx.clip(); G.gyri(0, 0, 720, 600); ctx.fillStyle = 'rgba(60,20,34,.32)'; ctx.fillRect(0, 0, 720, 600); ctx.restore();
    if (sp > .02) { ctx.fillStyle = G.rgba('#5a5a88', .6 * sp); ctx.beginPath(); ctx.ellipse(575, 150, 143, 130, 0, 0, T); ctx.fill(); G.label(620, 120, 'Too little blood here', 600, 40, {fs: 13, col: '#c8c8ff', a: sp}); }
    // blood in the space
    if (tear > .02) { ctx.save(); ctx.globalAlpha = tear * .78; { const g = ctx.createRadialGradient(330, 240, 30, 330, 250, 90 + tear * 230); g.addColorStop(0, 'rgba(130,10,20,1)'); g.addColorStop(.7, 'rgba(110,8,18,.8)'); g.addColorStop(1, 'rgba(90,6,14,0)'); ctx.fillStyle = g; } G.blobPath(330, 250, 90 + tear * 230, 60 + tear * 190, 3, .1); ctx.fill(); ctx.restore(); G.swarm(46, 7, 90, 90, 480, 330, (x, y, i) => G.rbc(x, y, 9, i, sp > .5 ? '#8a3a28' : '#c8242c', tear * .9), 8); }
    // artery fork
    const r = 26 - sp * 13, L = [[330, 640], [332, 450], [325, 380], [230, 270], [90, 190], [-20, 170]], R = [[330, 640], [332, 450], [340, 380], [450, 280], [580, 200], [740, 130]];
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 720, 600); ctx.clip(); G.pipe(L, r, '#cc4a50', '#6a0e16'); G.pipe(R, r, '#cc4a50', '#6a0e16'); for (const P of [[[150, 222], [120, 290], [60, 330], [-20, 350]], [[470, 266], [520, 330], [600, 370], [730, 380]], [[590, 196], [600, 130], [660, 70], [690, -10]]]) G.pipe(P, 7 - sp * 2.5, '#c04a50', '#6a0e16'); ctx.restore();
    const k = 1 + pu * .03, sx = 335, sy = 262; { const p = (q, w = 0) => { ctx.beginPath(); ctx.moveTo(sx - 26 + w, 372); ctx.bezierCurveTo(sx - 34 + w, 335, sx - 92 * k * q, 320, sx - 80 * k * q, 250); ctx.bezierCurveTo(sx - 66 * k * q, 262 - 92 * q, sx + 66 * k * q, 262 - 92 * q, sx + 80 * k * q, 250); ctx.bezierCurveTo(sx + 92 * k * q, 320, sx + 34 - w, 335, sx + 26 - w, 372); }; p(1.03, -2); ctx.fillStyle = '#5a1018'; ctx.fill(); p(1); const g = ctx.createRadialGradient(sx - 30, sy - 40, 5, sx, sy, 110); g.addColorStop(0, '#f0948c'); g.addColorStop(.6, '#c4444a'); g.addColorStop(1, '#8a1c26'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#f4b8ac'; ctx.lineWidth = 2; ctx.stroke(); p(.82, 7); const h = ctx.createRadialGradient(sx, sy, 8, sx, sy, 80); h.addColorStop(0, '#8a1820'); h.addColorStop(1, '#4a0810'); ctx.fillStyle = h; ctx.fill(); }
    if (G.tx < .5) G.flow(10, 5, u => [sx + Math.cos(u * T) * 42, sy + Math.sin(u * T) * 38], .35, (x, y, i) => G.rbc(x, y, 9, i));
    else { ctx.save(); ctx.globalAlpha = G.tx; for (let i = 0; i < 17; i++) for (const [q, w] of [['#4a5058', 6], ['#c8ced8', 4], ['#ffffff', 1.2]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(sx + (hash(i) - .5) * 24, sy + (hash(i + 5) - .5) * 22, 26 + hash(i + 2) * 24, 14 + hash(i + 8) * 30, hash(i) * 3, 0, T); ctx.stroke(); } ctx.restore(); G.label(sx, sy, 'Platinum coils', 120, 60, {fs: 13, col: '#d8f0ff', a: G.tx}); }
    // jet from the dome
    const jet = G.only(1) * (1 - G.tx); if (jet > .02) { G.flow(26, 3, (u, i) => [sx + 10 + (hash(i) - .5) * 190 * u, 195 - u * 175], 1.1, (x, y, i, u) => G.rbc(x, y, 10, i, '#e02a30', jet * (1 - u * .6))); G.label(sx + 10, 195, 'Rupture at the dome', 540, 60, {fs: 13, col: '#ffb0a0', a: jet}); }
    G.flow(12, 1, u => G.along(L, u), .3 - sp * .14, (x, y, i) => G.rbc(x, y, 10 - sp * 3, i, '#e03038')); G.flow(12, 2, u => G.along(R, u), .3 - sp * .14, (x, y, i) => G.rbc(x, y, 10 - sp * 3, i, '#e03038'));
    if (tear < .5) { G.label(sx - 50, sy, 'Aneurysm', 110, 60, {fs: 13}); G.label(sx + 16, 345, 'Neck', 500, 440, {fs: 13}); } if (sp > .3) G.label(470, 270, 'Narrowed artery', 600, 440, {fs: 13, col: '#ffc0a0', a: sp});
    // ventricles inset
    ctx.fillStyle = 'rgba(5,10,14,.92)'; ctx.fillRect(735, 20, 252, 250); G.coronal(861, 134, .4, {vl: 1 + hyd * .75, vr: 1 + hyd * .75, tight: hyd * .7}); G.text(861, 252, hyd > .3 ? 'Ventricles swollen' : 'Ventricles normal', {fs: 14, col: hyd > .3 ? '#ffb03a' : '#9fb3c2'});
    const icp = Math.round(9 + G.only(1) * 22 * (1 - G.tx * .5) + hyd * 17 + sp * 3), fl = Math.round(52 - sp * 30); G.readout(735, 300, 252, [['ICP ' + icp + ' mmHg', icp > 22 ? '#ff6060' : '#5fe08a'], ['Flow beyond ' + fl + ' mL/100 g/min', fl < 25 ? '#ff6060' : '#5fe08a'], [G.step === 3 ? 'Day 4 to 14' : G.step === 2 ? 'Day 1 to 3' : G.step === 1 ? 'First minutes' : 'Before', '#cfdbe4']], 14);
  }});
})();
