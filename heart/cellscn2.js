// Heart close-ups, set 2: heart failure and the body's response, re-entry circuits
(() => { const S = window.CellScenes = window.CellScenes || [];
S.push({id: 'hf-neuro', sim: 'heart', lv: 'Organ', title: 'Heart failure: a weak pump and the hormones that make it worse', zin: 'myo-ap', zout: 'mi-organ',
  kw: /heart failure|hfref|hfpef|cardiomyopathy|ejection fraction|furosemide|diuretic|sacubitril|spironolactone|sglt2|empagliflozin|dapagliflozin|bnp|congestion|pulmonary edema/i,
  src: [['AHA/ACC/HFSA heart failure guideline, 2022', 'https://pubmed.ncbi.nlm.nih.gov/35363500/'], ['Neurohormones in heart failure, review 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5286912/']],
  steps: [
    {t: 'A healthy pump', d: 'The left ventricle empties more than half of its blood with each beat (ejection fraction 55 to 70%). The kidney sees good flow and lets salt and water go.'},
    {t: 'The muscle weakens', d: 'After an infarct, a virus, alcohol or years of high pressure the squeeze falls. The ventricle <b>stretches</b> to keep the stroke volume up, and the pressure in it rises.'},
    {t: 'The body answers as if it were bleeding', d: 'Low flow makes the kidney release <b>renin</b>: angiotensin II tightens the arteries and aldosterone holds salt and water. Nerves release <b>norepinephrine</b>. This helps for hours and harms for years.'},
    {t: 'Fluid backs up and the wall scars', d: 'Extra fluid raises the pressure in the lungs and veins: breathlessness, swollen legs. Angiotensin, aldosterone and norepinephrine also <b>scar</b> the muscle, which gets rounder and weaker. The ventricle releases <b>BNP</b>, the one hormone that pushes salt out.'}],
  tx: {on: 'Diuretic plus the four drug groups', d: 'A <b>loop diuretic</b> removes fluid and relieves symptoms. Four groups lengthen life when the ejection fraction is low: <b>ARNI</b> (or ACE inhibitor), <b>beta-blocker</b>, <b>MRA</b> (spironolactone) and <b>SGLT2 inhibitor</b>. They cut the hormone loop, and over months the ventricle gets smaller and stronger.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1c1014', '#070405');
    const weak = G.on(1) * (1 - G.tx * .45), horm = G.on(2) * (1 - G.tx * .8), wet = G.on(3) * (1 - G.tx * .85), scar = G.on(3) * (1 - G.tx * .4);
    const hr = 1.1 + horm * .5, ph = G.turn('beat', hr) % 1, sq = (ph < .35 ? Math.sin(ph / .35 * Math.PI) : 0) * (1 - weak * .72);
    // lungs behind, filling with fluid
    for (const s of [-1, 1]) { ctx.fillStyle = G.mix('#c88a96', '#6f8fb8', wet * .7); G.blobPath(330 + s * 175, 175, 92, 140, 3 + s, .03); ctx.fill(); ctx.strokeStyle = 'rgba(90,30,50,.6)'; ctx.lineWidth = 3; ctx.stroke(); }
    if (wet > .03) for (const s of [-1, 1]) G.swarm(16, 5 + s, 270 + s * 175, 200, 120, 90, (x, y) => G.dot(x, y, 5, '#9ad0ff', 4, wet), 4);
    // vessels: aorta out, lung veins in
    G.duct([[345, 210], [350, 90], [430, 50], [520, 110], [560, 330], [600, 470]], 17 - horm * 5, {wall: '#c8434a', lum: '#5a0e14', wt: 7 + horm * 3});
    G.duct([[600, 500], [420, 560], [230, 520], [215, 330], [262, 270]], 19 + wet * 7, {wall: '#4a62b0', lum: '#141c48', wt: 6});
    // heart: outer muscle, right and left ventricle
    const rx = 112 + weak * 26, ry = 128 + weak * 6, x = 330, y = 330;
    ctx.save(); ctx.fillStyle = '#a83440'; G.blobPath(x, y, rx, ry, 2, .02); ctx.fill(); ctx.strokeStyle = '#5a1420'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,190,.10)'; ctx.beginPath(); ctx.ellipse(x - 35, y - 50, 45, 38, -.4, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#26307a'; ctx.beginPath(); ctx.ellipse(x - rx * .55, y + 5, 26 + wet * 7, ry * .52 * (1 - sq * .2), .2, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#5c0b12'; ctx.beginPath(); ctx.ellipse(x + rx * .2, y + 5, (46 + weak * 27) * (1 - sq * .52), (78 + weak * 10) * (1 - sq * .3), -.12, 0, G.TAU); ctx.fill();
    if (scar > .03) { ctx.strokeStyle = G.rgba('#e8dcc8', .75 * scar); ctx.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = -1.2 + i * .19, r0 = .82, r1 = .97; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx * r0, y + Math.sin(a) * ry * r0); ctx.lineTo(x + Math.cos(a + .1) * rx * r1, y + Math.sin(a + .1) * ry * r1); ctx.stroke(); } }
    ctx.restore();
    const out = 1 - weak * .6; G.flow(12, 3, u => G.along([[350, 280], [348, 90], [430, 50], [520, 110], [560, 330], [600, 470]], u), .22 * out + .03, (px, py, i) => { if (i / 12 < .35 + out * .65) G.rbc(px, py, 8, i, '#d8323a'); });
    G.flow(12, 8, u => G.along([[600, 500], [420, 560], [230, 520], [215, 330], [262, 270]], u), .1 + .1 * out, (px, py, i) => G.rbc(px, py, 8, i, '#7a4aa0'));
    // kidney
    ctx.save(); ctx.translate(690, 470); ctx.rotate(.25); const kg = ctx.createRadialGradient(-10, -20, 5, 0, 0, 90); kg.addColorStop(0, '#d8786a'); kg.addColorStop(1, '#7a2a2a'); ctx.fillStyle = kg; ctx.beginPath(); ctx.moveTo(-20, -75); ctx.bezierCurveTo(60, -80, 70, 80, -15, 75); ctx.bezierCurveTo(-55, 60, -5, 25, -12, 0); ctx.bezierCurveTo(-5, -25, -55, -60, -20, -75); ctx.fill(); ctx.strokeStyle = '#4a1414'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    const ur = 1 - horm * .8 + G.tx * .7; G.flow(8, 4, u => [672 - u * 10, 545 + u * 60], .5, (px, py, i) => { if (i / 8 < ur) G.dot(px, py, 4, '#f0d860', 3); });
    G.label(690, 440, 'Kidney', 800, 560, {fs: 13});
    // hormones travel back to heart and vessels
    if (horm > .03) { G.flow(12, 15, u => G.along([[700, 420], [660, 260], [560, 200], [430, 300]], u), .25, (px, py) => G.dot(px, py, 6, '#ffb84a', 8, horm)); G.flow(9, 21, u => [600 - u * 180, 90 + u * 190], .3, (px, py) => G.dot(px, py, 5, '#8affc0', 8, horm));
      G.label(664, 262, 'Angiotensin II, aldosterone', 850, 250, {fs: 13, col: '#ffcf8a', a: horm}); G.label(590, 100, 'Norepinephrine', 850, 90, {fs: 13, col: '#a0ffd0', a: horm}); }
    G.label(x + rx * .25, y + 10, weak > .3 ? 'Stretched left ventricle' : 'Left ventricle', 90, 580, {fs: 13}); if (scar > .3) G.label(x + rx * .8, y - 40, 'Scar', 480, 250, {fs: 13, col: '#f0e4d0', a: scar}); if (wet > .3) G.label(505, 235, 'Fluid in the lungs', 660, 170, {fs: 13, col: '#a8d8ff', a: wet});
    const ef = Math.round(62 - weak * 38), pw = Math.round(9 + weak * 7 + wet * 12), bnp = Math.round((40 + weak * 350 + wet * 1400) / 10) * 10;
    G.readout(765, 330, 225, [['Ejection fraction ' + ef + '%', ef < 40 ? '#ff7a6a' : '#5fe08a'], ['Lung filling pressure ' + pw, pw > 18 ? '#ff7a6a' : '#5fe08a'], ['BNP ' + bnp + ' pg/mL', bnp > 400 ? '#ffb03a' : '#cfdbe4']], 15);
  }});

S.push({id: 'reentry', sim: 'heart', lv: 'Tissue', title: 'Re-entry: how one beat gets caught in a loop', zin: 'myo-ap', zout: 'mi-organ',
  kw: /re-?entry|svt|avnrt|flutter|wpw|accessory|ventricular tachycardia|\bvt\b|ablation|adenosine|cardioversion|fibrillation|scar/i,
  src: [['ACC/AHA/HRS supraventricular tachycardia guideline, 2015', 'https://pubmed.ncbi.nlm.nih.gov/26409259/'], ['Atrial flutter circuit, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11262378/'], ['Ventricular tachycardia in scar, review 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10836816/']],
  steps: [
    {t: 'A normal beat goes both ways and dies out', d: 'The electrical wave splits around tissue that cannot conduct: a scar, a valve ring or two paths in the AV node. The two halves <b>meet on the far side and cancel</b>, because the cells behind them are still resting.'},
    {t: 'An early beat finds one side still asleep', d: 'One path recovers slowly. A premature beat arrives before it is ready and is <b>blocked</b> there. It can only travel down the other, slower path.'},
    {t: 'It comes back the other way', d: 'By the time the slow wave reaches the far side, the blocked path has woken up. The wave runs <b>backward</b> through it.'},
    {t: 'The loop keeps itself going', d: 'The wave meets cells that have just recovered, again and again. Each lap sends one beat to the rest of the heart: AV node loop 150 to 250 a minute, atrial flutter about 300 laps, scar VT 120 to 250.'}],
  tx: {on: 'Break the loop', d: 'Anything that makes <b>one gap</b> in the circle stops it. <b>Adenosine</b> and the Valsalva maneuver block the AV node for seconds. A <b>synchronized shock</b> makes all cells rest at once. <b>Ablation</b> burns a line across the narrowest part and cures it.', at: 3},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#241014', '#080405'); G.tissue(0, 0, 1000, 600, '#8a3340', 4, 300, .55);
    const cx = 380, cy = 300, R = 165, tx = G.tx, loop = G.on(3) * (1 - tx);
    // ring of conducting fibers
    ctx.save(); ctx.lineWidth = 92; ctx.strokeStyle = '#b8505c'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, T); ctx.stroke(); ctx.strokeStyle = 'rgba(255,200,200,.18)'; ctx.lineWidth = 1.5; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, R + k * 10, 0, T); ctx.stroke(); }
    ctx.fillStyle = '#b8505c'; ctx.fillRect(cx - 40, 0, 80, 110); ctx.fillRect(cx - 40, 490, 80, 110);
    ctx.fillStyle = 'rgba(70,35,100,.55)'; for (let i = 0; i < 46; i++) { const a = i / 46 * T, r = R + ((i * 37) % 70) - 35; ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.4, 0, 0, T); ctx.fill(); ctx.restore(); }
    // scar core
    const g = ctx.createRadialGradient(cx - 20, cy - 25, 5, cx, cy, 118); g.addColorStop(0, '#f0e8d8'); g.addColorStop(1, '#a89a88'); ctx.fillStyle = g; G.blobPath(cx, cy, 116, 116, 6, .03); ctx.fill(); ctx.strokeStyle = 'rgba(120,100,80,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(cx - 90 + i * 8, cy - 60 + i * 9); ctx.bezierCurveTo(cx - 30, cy - 40 + i * 8, cx + 20, cy - 70 + i * 14, cx + 80 - i * 3, cy - 40 + i * 8); ctx.stroke(); } ctx.restore();
    // a wave front at angle a (0 = top, + clockwise), with a refractory tail behind it
    const front = (a, dir, al = 1, tail = 1.5) => { if (al < .02) return; ctx.save(); ctx.lineWidth = 88; for (let i = 24; i >= 0; i--) { const a0 = a - dir * tail * i / 24 - Math.PI / 2; ctx.strokeStyle = G.rgba(i < 3 ? '#fff0a0' : '#4a70e0', al * (i < 3 ? .85 : .5 * (1 - i / 25))); ctx.beginPath(); ctx.arc(cx, cy, R, Math.min(a0, a0 - dir * tail / 23), Math.max(a0, a0 - dir * tail / 23)); ctx.stroke(); } ctx.restore(); };
    const stem = (u, top, al = 1) => { if (al > .02) { const y = top ? u * 110 : 490 + u * 110; ctx.fillStyle = G.rgba('#fff0a0', .85 * al); ctx.fillRect(cx - 40, y - 7, 80, 14); G.glow(cx, y, 60, '#fff0a0', .3 * al); } };
    const p = (G.t * .3) % 1, s0 = G.only(0), s1 = G.only(1), s2 = G.only(2);
    const nrm = Math.max(s0, tx * G.on(3));
    if (nrm > .02) { if (p < .15) stem(p / .15, 1, nrm); else if (p < .7) { const u = (p - .15) / .55; front(u * Math.PI, 1, nrm, Math.min(1.5, u * 3)); front(-u * Math.PI, -1, nrm * (tx > .5 ? 0 : 1), Math.min(1.5, u * 3)); } else if (p < .85) stem((p - .7) / .15, 0, nrm); }
    if (s1 > .02) { if (p < .15) stem(p / .15, 1, s1); else { const u = Math.min(1, (p - .15) / .8); front(-Math.min(u, .12) * Math.PI, -1, s1 * (u < .16 ? 1 : 0), .2); front(u * Math.PI * .75, 1, s1, Math.min(1.5, u * 2.4)); } }
    if (s2 > .02) front(Math.PI * (.75 + p * 1.1), 1, s2, 1.5);
    if (loop > .02) { const a = G.t * 3.2; front(a % T, 1, loop, 2.2); const e = (a % T) / T; if (e > .5 && e < .68) stem((e - .5) / .18, 0, loop); if (e > .97 || e < .12) stem(1 - ((e + .03) % 1) / .15, 1, loop * .7); }
    // blocked spot on the fast path
    const blk = s1; if (blk > .05) { ctx.save(); ctx.globalAlpha = blk; ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - 205, cy - 85); ctx.lineTo(cx - 95, cy - 50); ctx.stroke(); ctx.restore(); G.label(cx - 150, cy - 70, 'Still resting: blocked', 120, 70, {fs: 13, col: '#ff9a8a', a: blk}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; for (let i = 0; i < 6; i++) { const x = cx - 212 + i * 22; ctx.fillStyle = '#f4ead8'; G.blobPath(x, cy + 10, 14, 17, i, .06); ctx.fill(); ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); G.label(cx - 160, cy + 10, 'Ablation line: no way through', 120, 560, {fs: 13, col: '#8affb0', a: tx}); }
    G.label(cx, cy, 'Tissue that does not conduct', cx, cy, {fs: 13}); G.label(cx + R, cy + 20, 'Slow path', 640, 210, {fs: 13}); G.label(cx - R, cy + 90, 'Fast path', 80, 470, {fs: 13});
    // ECG
    ctx.fillStyle = 'rgba(5,10,14,.88)'; ctx.fillRect(690, 300, 295, 200); const rate = loop > .5 ? 190 : 75, n = loop > .5 ? 8 : 3, run = G.turn('ecg', rate / 60);
    G.wave(705, 420, 265, 70, u => { const q = ((u * n + run) % 1); return q > .45 && q < .5 ? 1 : q >= .5 && q < .54 ? -.3 : loop < .5 && q > .25 && q < .33 ? .16 : q > .68 && q < .85 ? .22 * Math.sin((q - .68) / .17 * Math.PI) : 0; }, '#5fe08a', 2.4);
    G.text(837, 322, loop > .5 ? 'Fast and regular' : 'Normal rhythm', {fs: 14, col: '#9fb3c2'}); G.text(837, 475, 'Rate ' + rate, {fs: 20, col: rate > 100 ? '#ff7a6a' : '#5fe08a'});
    G.label(760, 150, 'Yellow: the wave. Blue: cells still resting behind it', 800, 90, {fs: 13});
  }});
})();
