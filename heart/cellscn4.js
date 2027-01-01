// Heart close-ups, set 4: aortic stenosis over the years, and the spiral of cardiogenic shock
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const P = i => `https://pubmed.ncbi.nlm.nih.gov/${i}/`, M = i => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${i}/`, g1 = "#5fe08a", am = "#ffb03a", rd = "#ff7a6a", wt = "#cfdbe4";
S.push({id: 'as-valve', sim: 'heart', own: 1, lv: 'Organ', title: 'Aortic stenosis: a valve turns to stone over decades', zin: null, zout: 'mi-organ', kw: /aortic stenosis|\btavr\b|\bsavr\b|calcific aortic|bicuspid/i,
  src: [['Calcific aortic stenosis, Nature Reviews primer 2016', M('5127286')], ['ACC/AHA valve disease guideline, 2020', P('33332150')]],
  steps: [{t: 'A door that opens wide', d: '<b>What you see:</b> left, the <b>aortic valve</b> from above with three thin leaflets. Right, the left ventricle that pumps through it.<br><b>The numbers:</b> opening 3 to 4 cm², about the size of a quarter. Blood passes at about 1 m/s and hardly any pressure is lost.<br><b>Good to know:</b> the valve opens and closes about 100,000 times a day.<br><b>How the numbers are measured:</b> with ultrasound. The speed of the jet gives the pressure difference: 4 times the speed squared. At 1 m/s that is 4 mmHg, at 4 m/s it is 64 mmHg at the peak.'},
    {t: 'Calcium settles in the leaflets', d: '<b>What you see:</b> pale lumps of calcium in the leaflets, and a smaller opening.<br><b>Why:</b> it is more than wear. Cholesterol gets in, inflammation follows, and cells in the leaflet begin to build something like bone. A valve with only <b>two</b> leaflets, found in about 1 in 100 people, gets there 10 to 20 years earlier.<br><b>At the bedside:</b> a harsh murmur at the right upper edge of the breastbone that spreads to the neck. The patient feels nothing.<br><b>How the stages differ:</b> <table class="cmp"><thead><tr><th>Stage</th><th>Jet</th><th>Mean difference</th><th>Opening</th></tr></thead><tbody><tr><th>Mild</th><td data-h="Jet">2.0 to 2.9 m/s</td><td data-h="Mean difference">Below 20 mmHg</td><td data-h="Opening">Above 1.5 cm²</td></tr><tr><th>Moderate</th><td data-h="Jet">3.0 to 3.9</td><td data-h="Mean difference">20 to 39</td><td data-h="Opening">1.0 to 1.5</td></tr><tr><th>Severe</th><td data-h="Jet">4.0 or more</td><td data-h="Mean difference">40 or more</td><td data-h="Opening">1.0 or less</td></tr></tbody></table> <b>How fast it goes:</b> the jet gains about 0.3 m/s a year. Ultrasound every 3 to 5 years when mild, every 1 to 2 years when moderate, every 6 to 12 months when severe.'},
    {t: 'The ventricle grows thick', d: '<b>What you see:</b> a narrow, fast jet and a much thicker wall.<br><b>Why:</b> the ventricle has to press harder and builds muscle, like an arm lifting weights.<br><b>When it is severe:</b> a jet of <b>4 m/s</b> or more, a mean pressure difference of 40 mmHg or more, an opening of 1 cm² or less.<br><b>At the bedside:</b> many people have adapted without noticing. Ask what they <b>no longer</b> do, such as taking the stairs.<br><b>Signs you can find:</b> a pulse at the neck that rises slowly and weakly, a murmur that peaks <b>late</b>, and a soft second heart sound. A loud murmur does not mean a severe narrowing. With a weak heart the murmur can become quiet.<br><b>A trap:</b> with a low ejection fraction the jet can be below 4 m/s although the valve is severely narrowed. A stress ultrasound or the calcium score on CT answers it.'},
    {t: 'The reserve is used up', d: '<b>What you see:</b> scars (white) in the thick wall. The jet is faster and the opening smaller.<br><b>Three warning signs:</b> <b>chest pain, fainting on effort, breathlessness</b>.<br><b>Why it is urgent now:</b> without a new valve about half of these patients die within 2 years.<br><b>At the bedside:</b> this heart depends on enough filling and a normal rhythm. Nitroglycerin, too much diuretic or new atrial fibrillation can make the pressure collapse.<br><b>Survival without a new valve, on average:</b> <table class="cmp"><thead><tr><th>First sign</th><th>Years</th></tr></thead><tbody><tr><th>Chest pain</th><td data-h="Years">About 5</td></tr><tr><th>Fainting</th><td data-h="Years">About 3</td></tr><tr><th>Heart failure</th><td data-h="Years">About 2</td></tr></tbody></table> <b>If the pressure falls:</b> treat it at once, because the thick muscle has no reserve. Phenylephrine or norepinephrine and some fluid, a normal heart rate of 60 to 80, and a shock if new atrial fibrillation is the cause.'}],
  tx: {on: 'Replace the valve', d: '<b>What changes:</b> the jet is slow again and the wall gets thinner over months.<br><b>Which way:</b> through an artery in the groin (<b>TAVR</b>), usually from about age 80 or with a high surgical risk. Open surgery, usually under 65. In between, decide together.<br><b>Good to know:</b> no drug opens the valve or stops the calcium.<br><b>Afterwards:</b> watch the EKG for a new <b>heart block</b> for some days, because the new valve can press on the wires.<br><b>After TAVR, what to check:</b> the groin or wrist for bleeding, speech and strength for a stroke (about 2 to 3 in 100), the EKG for a new wide QRS or a longer PR, kidney function after contrast. A pacemaker is needed in about 1 in 10.<br><b>Which valve lasts:</b> a mechanical valve lasts for life but needs warfarin for life. A tissue valve lasts about 10 to 20 years without it. DOACs must not be used with a mechanical valve.<br><b>Before dental work</b> with an artificial valve: 2 g amoxicillin 30 to 60 minutes before.', at: 3},
  draw(G) { const {ctx} = G, T = G.TAU, tx = G.tx; G.bg('#1a1014', '#060405'); const ca = (G.on(1) * .45 + G.on(2) * .35 + G.on(3) * .2) * (1 - tx), thick = (G.on(2) * .7 + G.on(3) * .3) * (1 - tx * .4), wk = G.on(3) * (1 - tx * .8), ph = (G.t * 1.05) % 1, sys = ph < .4 ? Math.sin(ph / .4 * Math.PI) : 0, cx = 190, cy = 270, R = 150;
    // valve seen from above
    ctx.fillStyle = '#e8b0a8'; ctx.beginPath(); ctx.arc(cx, cy, R + 20, 0, T); ctx.fill(); ctx.fillStyle = '#b84a50'; ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, T); ctx.fill(); ctx.fillStyle = '#5a0c16'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, T); ctx.fill();
    const op = sys * (1 - ca * .78); if (tx > .4) { ctx.strokeStyle = '#c8d4de'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, T); ctx.stroke(); ctx.lineWidth = 4; for (let i = 0; i < 18; i++) { const a = i / 18 * T; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); ctx.lineTo(cx + Math.cos(a + .17) * (R + 8), cy + Math.sin(a + .17) * (R + 8)); ctx.stroke(); } }
    for (let k = 0; k < 3; k++) { const a0 = -1.57 + k * T / 3, a1 = a0 + T / 3, am2 = (a0 + a1) / 2, r = R - 3, e = 6 + op * (r * .82); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, a0 + .02, a1 - .02); const q = r * op; ctx.lineTo(cx + Math.cos(a1) * q, cy + Math.sin(a1) * q); ctx.quadraticCurveTo(cx + Math.cos(am2) * e, cy + Math.sin(am2) * e, cx + Math.cos(a0) * q, cy + Math.sin(a0) * q); ctx.closePath(); ctx.fillStyle = G.mix('#f0d0c0', '#d8c088', ca); ctx.fill(); ctx.strokeStyle = '#a06a58'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
      { const hx = cx + Math.cos(am2) * r * .72, hy = cy + Math.sin(am2) * r * .72, sh = ctx.createRadialGradient(hx, hy, 6, hx, hy, r * .85); sh.addColorStop(0, 'rgba(120,48,40,.42)'); sh.addColorStop(.5, 'rgba(170,96,80,.12)'); sh.addColorStop(1, 'rgba(255,244,232,.38)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
      // collagen fibers hang between the two ends of the leaflet like a hammock
      for (let j = 0; j < 17; j++) { const d = r * (1.02 - j * .055), sg = r * (1.5 - j * .105); ctx.strokeStyle = j % 2 ? 'rgba(255,248,238,.4)' : 'rgba(150,88,72,.3)'; ctx.lineWidth = 1 + (j % 3) * .6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * d, cy + Math.sin(a0) * d); ctx.quadraticCurveTo(cx + Math.cos(am2) * sg, cy + Math.sin(am2) * sg, cx + Math.cos(a1) * d, cy + Math.sin(a1) * d); ctx.stroke(); } if (ca > .05) for (let j = 0; j < 22; j++) { const a = a0 + .12 + hash(j + k * 40) * (a1 - a0 - .24), rr = r * (1 - hash(j * 3 + k) * .85), s = (5 + hash(j + 9) * 17) * ca * 1.2; ctx.fillStyle = j % 3 ? '#f8f0dc' : '#e0cfa0'; ctx.strokeStyle = '#8a7a50'; ctx.lineWidth = 1.5; G.blobPath(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, s, s * .8, j, .16); ctx.fill(); ctx.stroke(); } ctx.restore(); }
    G.text(cx, 48, 'THE VALVE FROM ABOVE', {fs: 13, col: '#9fb3c2'});
    // ventricle and aorta, cut
    const vx = 545, vy = 370, w = 38 + thick * 34, ir = 104 - thick * 24 - sys * 26 + wk * 10, ih = 150 - thick * 14 - sys * 22; // the aorta with its three pockets above the valve, then the ventricle: cone shaped, thick wall, muscle ridges, two papillary muscles with cords
    G.duct([[vx, vy - 150], [vx, 150], [vx + 45, 60], [vx + 120, 20]], 34, {wall: '#e08a80', lum: '#7a0c16', wt: 9}); const top0 = vy - ih - w * .5 - 14; for (const [e, c] of [[9, '#e08a80'], [0, '#7a0c16']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(vx, top0 - 34, 47 + e, 34 + e, 0, 0, T); ctx.fill(); } ctx.fillStyle = '#7a0c16'; ctx.fillRect(vx - 34, top0 - 90, 68, 60);
    const cone = (rx, ry, up) => { const y0 = vy + 15, t = y0 - ry + up, b = y0 + ry; ctx.beginPath(); ctx.moveTo(vx - 36, t); ctx.bezierCurveTo(vx - rx * 1.02, t + ry * .1, vx - rx * 1.12, y0 - ry * .1, vx - rx * .86, y0 + ry * .36); ctx.bezierCurveTo(vx - rx * .62, y0 + ry * .74, vx - rx * .3, b, vx - rx * .02, b); ctx.bezierCurveTo(vx + rx * .34, b, vx + rx * .74, y0 + ry * .7, vx + rx * .95, y0 + ry * .26); ctx.bezierCurveTo(vx + rx * 1.12, y0 - ry * .14, vx + rx * .98, t + ry * .12, vx + 36, t); ctx.closePath(); };
    cone(ir + w, ih + w, w * .5); const mg = ctx.createRadialGradient(vx - 30, vy - 30, ir * .6, vx, vy + 20, ih + w); mg.addColorStop(0, G.mix('#c8545a', '#b08078', wk * .5)); mg.addColorStop(1, G.mix('#8e2c36', '#7c4a48', wk * .5)); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = '#4a101a'; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); cone(ir + w, ih + w, w * .5); ctx.clip();
    for (let k = 1; k < 9; k++) { const q = k / 9; ctx.setLineDash([26 + k * 3, 7]); ctx.lineDashOffset = k * 17; cone(ir + w * q, ih + w * q, w * .5 * q); ctx.strokeStyle = k % 2 ? 'rgba(255,190,176,.4)' : 'rgba(70,8,20,.45)'; ctx.lineWidth = 2; ctx.stroke(); } ctx.setLineDash([]); ctx.restore();
    for (const [x, y, r] of [[vx - ir - w + 2, vy - 60, 13], [vx + ir + w - 6, vy - 30, 15], [vx + ir * .8 + w, vy + 66, 10]]) { ctx.fillStyle = '#ecc868'; G.blobPath(x, y, r * .7, r * 1.6, x, .16, 30); ctx.fill(); }
    if (wk > .1) for (let i = 0; i < 24; i++) { const a = hash(i) * T, r1 = .5 + hash(i + 3) * .35; ctx.strokeStyle = G.rgba('#f0e4d0', .7 * wk); ctx.lineWidth = 4; const x = vx + Math.cos(a) * (ir + w * r1) * .93, y = vy + 15 + Math.sin(a) * (ih + w * r1) * .93; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.sin(a) * 22, y + Math.cos(a) * 22); ctx.stroke(); }
    cone(ir, ih, 0); ctx.fillStyle = '#5c0a14'; ctx.fill(); ctx.strokeStyle = '#f0b8ac'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.save(); cone(ir - 1, ih - 1, 0); ctx.clip(); ctx.lineCap = 'round'; for (let i = 0; i < 26; i++) { const u = i / 26, sd = i % 2 ? 1 : -1, y = vy - ih * .2 + u * ih * 1.15, e = ir * (1.02 - Math.max(0, u - .35) * 1.15); for (const [lw, c] of [[11, 'rgba(60,4,14,.9)'], [7, '#a83a44'], [2.4, 'rgba(255,184,170,.45)']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(vx + sd * e, y); ctx.quadraticCurveTo(vx + sd * e * .82, y + 12, vx + sd * e * (.7 - hash(i) * .16), y + 30); ctx.stroke(); } }
    for (const sd of [-1, 1]) { ctx.strokeStyle = 'rgba(250,232,214,.85)'; ctx.lineWidth = 1.8; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(vx + sd * ir * .52 + i * 4 - 6, vy + ih * .3); ctx.quadraticCurveTo(vx + sd * ir * .6, vy - ih * .1, vx + sd * ir * (.5 + i * .12), vy - ih * .5); ctx.stroke(); } const x = vx + sd * ir * .5, pg = ctx.createLinearGradient(x - 16, 0, x + 16, 0); pg.addColorStop(0, '#d0656a'); pg.addColorStop(1, '#8a2832'); ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(x - 15 + sd * 8, vy + ih * .86); ctx.quadraticCurveTo(x - 16, vy + ih * .4, x, vy + ih * .26); ctx.quadraticCurveTo(x + 16, vy + ih * .4, x + 15 + sd * 8, vy + ih * .86); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.fillStyle = '#6c0c16'; ctx.fillRect(vx - 33, vy - ih - w * .5 - 12, 66, w * .5 + 34);
    G.swarm(20, 3, vx - ir * .42, vy - ih * .5, ir * .84, ih * 1.15, (x, y, i) => G.rbc(x, y, 10, i), 9);
    const vy0 = vy - ih - w * .5 - 14, gap = 5 + op * 26; ctx.strokeStyle = G.mix('#f8e0d0', '#f0e8c8', ca); ctx.lineWidth = 6 + ca * 11; ctx.lineCap = 'round'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(vx + s * 34, vy0 + 12); ctx.lineTo(vx + s * gap, vy0 - 14); ctx.stroke(); } if (sys > .1) G.flow(12, 5, u => { const p = G.along([[vx, vy0], [vx, 150], [vx + 45, 60], [vx + 120, 20]], u); return [p[0] + (hash(Math.round(u * 12)) - .5) * (8 + u * 40), p[1]]; }, 1 + ca * 1.4, (x, y) => G.dot(x, y, 5, ca > .5 ? '#ffd0a0' : '#ff8a80', 5, sys));
    G.label(cx + 70, cy + 40, ca > .3 ? 'Calcium lumps in the leaflet' : tx > .5 ? 'New valve in a metal frame' : 'Thin leaflet', 190, 505, {fs: 13, col: tx > .5 ? '#8affb0' : '#ffe8c0'}); G.label(vx - ir - w * .5, vy + 60, thick > .4 ? 'Thick wall' : 'Left ventricle', 400, 575, {fs: 13}); if (ca > .4) G.label(vx + 12, 180, 'Fast, narrow jet', 440, 60, {fs: 13, a: ca, col: '#ffd0a0'}); if (wk > .4) G.label(vx + ir + w * .5, vy + 60, 'Scar in the wall', 730, 575, {fs: 13, a: wk});
    const s = G.step, v = tx > .5 ? 2 : [1.2, 2.2, 4.2, 4.8][s], gr = tx > .5 ? 10 : [4, 11, 43, 56][s], ar = tx > .5 ? 1.7 : [3.5, 1.9, .9, .7][s]; G.readout(745, 200, 240, [['Jet ' + v.toFixed(1) + ' m/s', v >= 4 ? rd : v > 2 ? am : g1], ['Mean gradient ' + gr + ' mmHg', gr >= 40 ? rd : gr > 10 ? am : g1], ['Valve area ' + ar.toFixed(1) + ' cm²', ar <= 1 ? rd : ar < 2 ? am : g1], [['Healthy', 'Decades', 'Severe, no symptoms', tx > .5 ? 'After TAVR' : 'Severe, with symptoms'][s], wt]], 15); }});

S.push({id: 'shock-spiral', src: [['Prediction, prevention, and management of right ventricular failure after left ventricular assi', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9671519/']], sim: 'heart', own: 1, lv: 'Organ', title: 'Cardiogenic shock: a failing pump that starves itself', zin: 'mi-cell', zout: 'hf-neuro', kw: /cardiogenic shock|impella|low output/i,
 
  steps: [{t: 'A large part of the pump stops', d: '<b>What you see:</b> a blocked artery, a dying front wall and the artery to the kidney. Mean arterial pressure is still 82 mmHg (normal 70 to 100) and the lactate 2.0 mmol/L, the upper limit of normal.<br><b>How often:</b> in about 5 to 10% of heart attacks. Other causes are an inflamed heart, a torn valve and the last stage of heart failure.<br><b>At the bedside:</b> the blood pressure can still look normal. Cool hands, a narrow gap between the two pressure values and less urine come first.<br><b>How to use the gap between the two values:</b> the pulse pressure is systolic minus diastolic. If it is less than a quarter of the systolic pressure, the output is probably low. Example: 100/82 has a gap of 18, that is 18%.<br><b>The five stages (SCAI):</b> <table class="cmp"><thead><tr><th>Stage</th><th>Patient</th></tr></thead><tbody><tr><th>A</th><td data-h="Patient">At risk, looks well</td></tr><tr><th>B</th><td data-h="Patient">Beginning: fast pulse or low pressure, warm</td></tr><tr><th>C</th><td data-h="Patient">Classic: cold, needs drugs or a pump</td></tr><tr><th>D</th><td data-h="Patient">Getting worse in spite of treatment</td></tr><tr><th>E</th><td data-h="Patient">Extreme: arrest or close to it</td></tr></tbody></table>'},
    {t: 'The spiral begins', d: '<b>What you see:</b> the pressure wave gets smaller and fluid appears in the lungs.<br><b>Why the heart starves itself:</b> its own arteries fill between two beats, pushed by the pressure in the aorta. Low pressure and a fast pulse mean less blood for the heart just when it needs more.<br><b>At the bedside:</b> a <b>lactate</b> above 2 that keeps rising says that organs are short of oxygen, whatever the blood pressure is.<br><b>What the heart lives on:</b> diastolic pressure in the aorta minus the pressure inside the ventricle. At a diastolic pressure of 45 and a filling pressure of 28, only 17 mmHg are left to feed the muscle. Normal is about 60 to 70.<br><b>Repeat the lactate every 2 to 4 hours.</b> If it does not fall, the plan is not working.'},
    {t: 'The body clamps down', d: '<b>What you see:</b> the artery to the kidney gets narrow, and the kidney makes no urine.<br><b>Why it backfires:</b> the body saves brain and heart by closing the other vessels. The weak heart now has to push against more resistance.<br><b>At the bedside:</b> knees with a purple pattern, cold feet, confusion. This is "cold and wet": cold skin, wet lungs. In septic shock the skin is often warm at first.<br><b>How to test the skin:</b> press on the knee or finger for 5 seconds. Color should be back within 3 seconds.<br><b>Why creatinine lags behind:</b> it rises only after 24 to 48 hours. The urine per hour (goal at least 0.5 mL per kg) shows the trouble at once.'},
    {t: 'Organs fail together', d: '<b>What you see:</b> the pressure wave is almost flat, and heart, lungs and kidney are pale.<br><b>Why drugs stop working:</b> starved tissue releases substances that open the vessels, so the pressure falls in spite of high doses.<br><b>At the bedside:</b> 30 to 50% of patients die in the hospital. What helps is going <b>early</b> to a center with a catheter lab, a heart team and pumps, not a third drug.<br><b>What a catheter in the lung artery shows:</b> <table class="cmp"><thead><tr><th>Value</th><th>Normal</th><th>Cardiogenic shock</th></tr></thead><tbody><tr><th>Cardiac index</th><td data-h="Normal">2.5 to 4</td><td data-h="Cardiogenic shock">Below 2.2</td></tr><tr><th>Wedge pressure</th><td data-h="Normal">6 to 12 mmHg</td><td data-h="Cardiogenic shock">Above 15</td></tr><tr><th>Vessel resistance (SVR)</th><td data-h="Normal">800 to 1,200</td><td data-h="Cardiogenic shock">High at first, low late</td></tr><tr><th>Oxygen in venous blood (SvO₂)</th><td data-h="Normal">65 to 75%</td><td data-h="Cardiogenic shock">Below 60%</td></tr></tbody></table> <b>Compare septic shock:</b> cardiac index high or normal, resistance low, SvO₂ often above 70%.'}],
  tx: {on: 'Open the artery, support the flow', d: '<b>What changes:</b> pressure, lungs and kidney recover step by step.<br><b>First:</b> if a heart attack is the cause, open the artery that caused it, now.<br><b>To support:</b> <b>norepinephrine</b> first, then dobutamine or milrinone if the output stays low. A catheter in the lung artery shows what is missing.<br><b>Small heart pumps:</b> in selected patients after a large heart attack they lowered deaths at 180 days from 58.5% to 45.8%, but with more bleeding and leg problems.<br><b>Avoid</b> large amounts of fluid as a routine.<br><b>Which drug when:</b> norepinephrine when the pressure is low, because it causes fewer rhythm problems than dopamine. Dobutamine 2 to 10 mcg per kg a minute when the pressure is fair but the flow is poor. Milrinone 0.125 to 0.375 mcg per kg a minute lasts for hours and builds up when the kidneys fail.<br><b>With a pump in the groin:</b> check foot pulses and color every hour, keep the leg straight, look for red urine (broken red cells) and bleeding, and check platelets every day.<br><b>The balloon pump</b> does not lower deaths in a heart attack with shock. It is no longer routine.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU, tx = G.tx; G.bg('#160e14', '#050305'); const s = G.step, dead = (.45 + G.on(1) * .25 + G.on(2) * .15 + G.on(3) * .15) * (1 - tx * .65), low = (.2 + G.on(1) * .3 + G.on(2) * .2 + G.on(3) * .3) * (1 - tx * .7), cl = G.on(2) * (1 - tx * .7), ph = G.turn('beat', 1.3 + low * .6) % 1, sq = ph < .35 ? Math.sin(ph / .35 * Math.PI) : 0, cx = 300, cy = 300;
    // lungs behind
    const wet = (G.on(1) * .4 + G.on(2) * .6) * (1 - tx * .7); G.art('lungs', cx, 250, 560, {tint: ['#5a78a8', .5 * wet]}); if (wet > .05) for (const d of [-1, 1]) G.swarm(20, 5 + d, cx + d * 185 - 65, 250, 130, 170, (x, y) => G.dot(x, y, 7, '#8ac8f0', 5, wet * .8));
    const AK = [[cx - 60, 90], [cx - 30, 24], [cx + 80, 8], [cx + 175, 90], [530, 290], [580, 400], [612, 440]]; G.pipe(AK, 14 - cl * 6, '#c8434a', '#6a1018'); const HW = 372, b = sq * (1 - dead * .75), sx = 1 - b * .05 + dead * .03, sy = 1 - b * .035, HH = HW * 760 / 606, u0 = (a, q) => [cx + (a / 500 - .5) * HW * sx, cy + 20 + (q / 627 - .5) * HH * sy]; G.art('heart', cx, cy + 20, HW, {sx, sy}); { const [ix, iy] = u0(420, 500); G.patch(ix, iy, 250 * dead, 280 * dead, .95, () => G.art('heart', cx, cy + 20, HW, {sx, sy, tint: ['#4a3450', .8], shadow: false})); }
    { const [x, y] = u0(384, 325); if (tx < .5) { G.clot(x, y, 15, 11, 1, 3); G.label(x, y, 'Blocked coronary artery', 585, 60, {fs: 13}); } }
    if (tx > .1) { ctx.save(); ctx.globalAlpha *= tx; ctx.strokeStyle = '#d8e4f0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx + 140, 60); ctx.bezierCurveTo(cx + 60, 30, cx - 60, 40, cx - 56, 150); ctx.quadraticCurveTo(cx - 40, 300, cx + 70, cy + 110); ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = '#8aa0b8'; ctx.beginPath(); ctx.moveTo(cx - 56, 140); ctx.lineTo(cx - 53, 178); ctx.stroke(); ctx.restore(); G.flow(14, 9, u => G.along([[cx + 70, cy + 110], [cx - 20, 300], [cx - 52, 190], [cx - 56, 110]], u), .9, (x, y) => G.dot(x, y, 5, '#ff8a80', 5, tx)); G.label(cx - 20, 300, 'Pump: blood from ventricle to aorta', 300, 565, {fs: 13, a: tx, col: '#8affb0'}); }
    // arm artery and kidney
    const kx = 650, ky = 440; G.art('kidney', kx + 12, ky, 140, {flip: true, tint: ['#6a6a80', .55 * low]}); G.flow(Math.round(14 - low * 8), 6, u => G.along(AK, u), .3, (x, y, i) => G.rbc(x, y, 6, i)); G.label(kx, ky + 40, low > .5 ? 'Kidney: urine stops' : 'Kidney', 650, 570, {fs: 13}); if (cl > .3) G.label(520, 270, 'Arteries clamp down', 640, 250, {fs: 13, a: cl, col: '#ffc090'}); if (wet > .3) G.label(cx - 185, 300, 'Fluid in the lungs', 110, 565, {fs: 13, a: wet, col: '#a8d8ff'}); G.label(cx + 118, cy + 130, 'Dying muscle', 470, 555, {fs: 13});
    // pressure trace
    const m = [82, 68, 60, 47][s] + tx * [0, 6, 9, 14][s]; ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(735, 40, 250, 140); G.text(860, 58, 'Pressure in the aorta', {fs: 13, col: '#9fb3c2'}); G.wave(745, 175, 230, 100, x => { const u = ((x * 3.2 + G.t * 1.2) % 1 + 1) % 1, a = u < .35 ? Math.sin(u / .35 * Math.PI) : u < .45 ? .2 : 0, k = .55 - low * .35; return m / 130 * .75 + a * k * .6; }, m < 65 ? '#ff6060' : g1);
    const l = tx > .5 ? [1.6, 2.2, 2.8, 4.5][s] : [2.0, 3.4, 6.1, 10.8][s], ci = tx > .5 ? [2.4, 2.4, 2.3, 2.1][s] : [2.2, 1.9, 1.6, 1.3][s]; G.readout(735, 200, 250, [['MAP ' + Math.round(m) + ' mmHg', m < 65 ? rd : m < 75 ? am : g1], ['Cardiac index ' + ci.toFixed(1), ci < 2.2 ? rd : g1], ['Lactate ' + l.toFixed(1) + ' mmol/L', l > 4 ? rd : l > 2 ? am : g1], [['First hour', 'Hours', 'Hours', 'A day or more'][s], wt]], 15); }});

// Arrhythmogenic right ventricular cardiomyopathy, from the rivet between two muscle cells to the loop in the wall (2027-01-01). Steps 0 to 2: two cells end to end, huge;
// steps 3 and 4: the wall of the right ventricle under the microscope, outer surface at the top, blood at the bottom.
S.push({id: 'desmosome', sim: 'heart', lv: 'Cell', title: 'Right ventricular cardiomyopathy: the rivets between the muscle cells give way', zin: null, zout: 'reentry',
  kw: /desmosom|plakophilin|arvc|arrhythmogenic|right ventricular cardiomyopathy|epsilon wave|naxos/i,
  src: [['Arrhythmogenic right ventricular cardiomyopathy, review (N Engl J Med 2017)', P('28052233')], ['Plakophilin-2 gene in 32 of 120 patients (Nature Genetics 2004)', P('15489853')], ['Without plakophilin-2 there are fewer gap junctions (Circulation Research 2007)', P('17673670')], ['Exercise loads the right ventricle most (Med Sci Sports Exerc 2011)', P('21085033')], ['Endurance sport in 87 carriers of a desmosome gene (J Am Coll Cardiol 2013)', P('23871885')], ['From the outside to the inside: review of the disease and its look-alikes (J Clin Med 2022)', M('8911116')]],
  steps: [
    {t: 'Two cells, held by rivets', d: '<b>What you see:</b> the ends of two heart muscle cells. Two <b>rivets</b> (desmosomes) hold them together. Between the rivets lie small <b>doors</b> (gap junctions).<br><b>What the rivet does:</b> strands from both cells grip each other in the gap. Inside each cell a stack of plates ties these strands to tough ropes that run through the whole cell. So the pull of each heartbeat goes into the ropes and not into the thin cell membrane.<br><b>What the door does:</b> it lets the electrical charge pass. That is why the signal runs straight from cell to cell.<br><b>The yellow plate</b> is called <b>plakophilin-2</b>. Remember it for the next step.'},
    {t: 'One plate is missing', d: '<b>What you see:</b> some of the yellow plates are gone. The ropes behind them hang loose.<br><b>Why:</b> the building plan for plakophilin-2 has a mistake in one of its two copies, so the cell has too few good plates. This gene was changed in 32 of 120 patients in the first large study.<br><b>At rest</b> the cells still hold, and the person feels nothing, often for many years.<br><b>The doors suffer too:</b> in heart cells with little plakophilin-2 there are fewer gap junctions, and less passes from cell to cell. This was measured in cells from newborn rats.'},
    {t: 'Hard running pulls them apart', d: '<b>What you see:</b> the gap opens, strands tear off, and some doors lose their partner on the other side. Bottom right: a slice through the heart, with the thin right ventricle on the left.<br><b>Why the right side:</b> during hard exercise the pressure in the lung arteries rises a lot, and the right wall is thin. In one study the stress in the right wall rose by <b>125%</b> with hard exercise, and in the left wall by 14%.<br><b>Why it matters:</b> of 87 people with a change in a rivet gene, 82% of those who did endurance sport had the full disease, against 35% of the others.'},
    {t: 'Fat and scar take their place', d: '<b>What you see:</b> the wall of the right ventricle under the microscope. At the top is the outer surface, at the bottom the blood inside. Muscle cells that were torn loose die, and <b>fat</b> (yellow) and <b>scar</b> (pale strands) fill the space.<br><b>Which way it grows:</b> from the outer surface inward. That is why a small sample taken from the inside can look normal.<br><b>What is left:</b> a layer of muscle near the blood, and thin strands of living muscle inside the fat.<br><b>What the heart loses:</b> the wall gets thin, bulges and squeezes less.'},
    {t: 'The signal runs in a circle', d: '<b>What you see:</b> the signal creeps through a thin, winding strand of muscle that is left in the fat. When it comes out at the other end, the healthy muscle has already rested and can fire again. So the signal goes around and around, in slow motion here.<br><b>What it makes:</b> every lap sends one beat through the heart. That is <b>ventricular tachycardia</b>: fast, regular, with wide beats.<br><b>Between the attacks</b> the strand still fires late, after the rest of the heart. On the EKG this can show as a small notch behind the QRS, the <b>epsilon wave</b>.<br><b>Why rest helps:</b> less pull means fewer torn cells, and less epinephrine means fewer early beats that can start the loop.'}],
  draw(G) { const {ctx: c} = G, T = G.TAU, lerp = (a, b, u) => a + (b - a) * u, sm = (a, b, x) => { const u = G.clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const miss = G.on(1), pull = G.on(2), tis = G.on(3), D = this.D = this.D || {last: G.t, g: 0}; let dt = G.t - D.last; if (dt < 0 || dt > .3) dt = .016; D.last = G.t;
    G.bg('#1c0e14', '#060304');
    if (tis < .99) { c.save(); c.globalAlpha *= 1 - tis; this.cells(G, c, miss, pull, tis, lerp, sm, T); c.restore(); }
    if (tis > .01) { D.g = G.step > 3 ? 1 : G.step < 3 ? D.g : Math.min(1, D.g + dt / 7); c.save(); c.globalAlpha *= tis; this.wall(G, c, D.g, dt, sm, T); c.restore(); } else D.g = 0; },
  // ---- two cells end to end
  cells(G, c, miss, pull, tis, lerp, sm, T) { const K = this.K = this.K || {}, Z = 1.6, mk = (w, h, f) => { const q = document.createElement('canvas'); q.width = w * Z; q.height = h * Z; const g = q.getContext('2d'); g.scale(Z, Z); f(g); return q; };
    // the inside of a muscle cell: contractile strands with their stripes, power plants between them
    K.fib = K.fib || mk(560, 600, g => { g.fillStyle = '#4d1722'; g.fillRect(0, 0, 560, 600); for (let r = -1; r < 11; r++) { const y = r * 58 + 8, h = 41; for (let s = -1; s < 6; s++) { const x = s * 112 + (r % 2 ? 9 : 0), q = g.createLinearGradient(x, 0, x + 112, 0); [[0, '#d98a86'], [.16, '#cf7a78'], [.2, '#a33c47'], [.44, '#93323e'], [.47, '#b65560'], [.53, '#b65560'], [.56, '#93323e'], [.8, '#a33c47'], [.84, '#cf7a78'], [1, '#d98a86']].forEach(z => q.addColorStop(...z)); g.fillStyle = q; g.fillRect(x, y, 112.5, h); }
        const sh = g.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(255,225,215,.32)'); sh.addColorStop(.35, 'rgba(255,225,215,.04)'); sh.addColorStop(1, 'rgba(30,0,8,.5)'); g.fillStyle = sh; g.fillRect(0, y, 560, h); g.lineWidth = .7; for (let j = 1; j < 10; j++) { g.strokeStyle = j % 2 ? 'rgba(60,8,18,.38)' : 'rgba(255,205,195,.22)'; g.beginPath(); g.moveTo(0, y + j * h / 10); g.lineTo(560, y + j * h / 10); g.stroke(); }
        for (let s = -1; s < 6; s++) { const x = s * 112 + (r % 2 ? 9 : 0); g.strokeStyle = '#3c0a16'; g.lineWidth = 2.6; g.beginPath(); for (let j = 0; j <= 8; j++) g.lineTo(x + (j % 2 ? 1.6 : -1.6), y + j * h / 8); g.stroke(); g.strokeStyle = 'rgba(70,10,22,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 56, y + 2); g.lineTo(x + 56, y + h - 2); g.stroke(); }
        for (let s = 0; s < 6; s++) { const x = s * 104 + hash(r * 7 + s) * 34 - 10, L = 52 + hash(s * 3 + r) * 26, yy = y + h + 8.5; const q = g.createLinearGradient(0, yy - 7, 0, yy + 7); q.addColorStop(0, '#d99a5e'); q.addColorStop(1, '#7c4020'); g.fillStyle = q; g.beginPath(); g.roundRect(x, yy - 6.5, L, 13, 6.5); g.fill(); g.strokeStyle = 'rgba(70,26,8,.75)'; g.lineWidth = 1.3; for (let j = 7; j < L - 5; j += 6) { g.beginPath(); g.moveTo(x + j, yy - 5); g.quadraticCurveTo(x + j + 3, yy, x + j - 1, yy + 4.5); g.stroke(); } } } });
    K.lip = K.lip || mk(24, 9, g => { g.strokeStyle = '#d9b878'; g.lineWidth = 1; for (const s of [3, 5.6]) { g.beginPath(); g.moveTo(3, s); g.quadraticCurveTo(8, s + 1, 11.4, s); g.moveTo(21, s); g.quadraticCurveTo(16, s - 1, 12.6, s); g.stroke(); } for (const x of [3.6, 20.4]) { const q = g.createRadialGradient(x - 1, 3.4, .3, x, 4.4, 3.8); q.addColorStop(0, '#fff0c0'); q.addColorStop(1, '#d99a3c'); g.fillStyle = q; g.beginPath(); g.arc(x, 4.4, 3.5, 0, T); g.fill(); } });
    const run = G.turn('dsrun', .95), str = pull * (.74 + .26 * Math.sin(run * T)), beat = Math.pow(Math.max(0, Math.sin(G.turn('dsbeat', .42) * T)), 3) * (1 - pull), Y = [158, 446], DY = 300, ex = (y, a, w) => Math.exp(-(((y - a) / w) ** 2));
    const hw = y => 31 - 19 * Math.exp(-(((y - DY) / 66) ** 4)) + miss * 2 + str * (56 * ex(y, Y[0], 150) + 34 * ex(y, DY, 80) + 15 * ex(y, Y[1], 120) + 30 * ex(y, 620, 70)) + (Math.sin(y / 23) * 1.6 + Math.sin(y / 61 + 1) * 2.4) * (1 - Math.exp(-(((y - DY) / 60) ** 4))), MEM = 22;
    // signal: runs through the left cell, waits at the doors, runs on
    const wait = .1 + miss * .07 + pull * .2, cy = 2.9, u = (G.turn('dssig', 1 / cy) % 1) * (1.12 + wait), xw = u < .5 ? -80 + u / .5 * 560 : u < .5 + wait ? 480 : 520 + (u - .5 - wait) / .5 * 620, cross = u > .46 && u < .5 + wait + .05;
    for (const s of [-1, 1]) { const X = (x, y) => 500 + s * (hw(y) + x); c.save(); c.beginPath(); for (let y = -6; y <= 606; y += 9) c.lineTo(X(MEM - 4, y), y); c.lineTo(500 + s * 540, 606); c.lineTo(500 + s * 540, -6); c.closePath(); c.clip(); const q = c.createLinearGradient(500 + s * 40, 0, 500 + s * 240, 0); q.addColorStop(0, '#a65c62'); q.addColorStop(1, '#5c1d2a'); c.fillStyle = q; c.fillRect(0, 0, 1000, 600);
      // contractile strands end a little before the membrane and hang on it with fine threads
      c.save(); const off = 150 + str * 34 - beat * 9; c.translate(500 + s * off, 0); c.scale(s * (1 - beat * .03), 1); c.drawImage(K.fib, 0, 0, 560, 600); const e = c.createLinearGradient(-2, 0, 34, 0); e.addColorStop(0, '#8a4049'); e.addColorStop(1, 'rgba(138,64,73,0)'); c.fillStyle = e; c.fillRect(-3, 0, 38, 600); c.restore();
      c.strokeStyle = 'rgba(236,178,168,.4)'; c.lineWidth = 1.2; for (let i = 0; i < 74; i++) { const y = i * 8.2, d = Math.min(Math.abs(y - Y[0]), Math.abs(y - Y[1])); if (d < 76 || Math.abs(y - DY) < 52) continue; c.beginPath(); c.moveTo(500 + s * (off + 6), y); c.quadraticCurveTo(500 + s * (off - 36), y + Math.sin(i + G.t) * 2, X(MEM, y), y); c.stroke(); }
      // the charge that runs along
      const a = s < 0 ? G.clamp(1.2 - Math.max(0, xw - 480) / 260) : xw > 515 ? 1 : 0; if (a > .01) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * (s > 0 ? 1 - pull * .35 : 1); const w = c.createLinearGradient(xw - 300, 0, xw + 34, 0); w.addColorStop(0, 'rgba(90,60,200,0)'); w.addColorStop(.35, 'rgba(120,60,190,.3)'); w.addColorStop(.72, 'rgba(255,130,40,.52)'); w.addColorStop(.92, 'rgba(255,226,120,.8)'); w.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = w; c.fillRect(xw - 300, 0, 334, 600); c.restore(); }
      c.restore();
      // the membrane: two rows of fat molecules
      c.beginPath(); for (let y = -6; y <= 606; y += 9) c.lineTo(X(MEM / 2, y), y); c.strokeStyle = '#7a5226'; c.lineWidth = 15; c.stroke();
      for (let y = 2; y < 606; y += 8.4) { const sl = Math.atan((hw(y + 4) - hw(y - 4)) / 8) * s; c.save(); c.translate(X(MEM / 2, y), y + Math.sin(G.t * 3 + y) * .5); c.rotate(-sl); c.drawImage(K.lip, -12, -4.5, 24, 9); c.restore(); } }
    // ropes, plates and strands of the two rivets
    const line = (L, col, w) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const gone = [[1, 3, 4, 6], [0, 2, 5]], tear = [[.35, .5, .3, .6, .45, .7, .55], [9, 9, .8, 9, 9, .9, 9]];
    Y.forEach((y0, d) => { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const y = y0 - 63 + i * 21, h = hw(y), x = v => 500 + s * (h + MEM + v), no = gone[d].includes((i + (s > 0 ? 1 : 0)) % 7), lost = no ? miss : 0, torn = sm(tear[d][i] - .12, tear[d][i] + .12, pull), sag = lost * (10 + 4 * Math.sin(G.t * 1.3 + i));
        // rope
        const R = [], x1 = 104 + lost * 16, yy = y0 + (i - 3) * 31; for (let j = 0; j <= 14; j++) { const v = j / 14; R.push([x(x1 + v * 400), lerp(y + sag, yy, sm(0, .5, v)) + Math.sin(v * 9 + i + G.t * .6) * (2 + lost * 7 * (1 - v))]); } line(R, 'rgba(40,10,10,.5)', 6.5); line(R, '#dcc59a', 4.2); c.save(); c.setLineDash([2, 5]); line(R, 'rgba(120,84,44,.75)', 3.4); c.restore();
        // link between plate and rope
        line([[x(44 + lost * 12), y + sag * .4], [x(74), y + sag * .8 + 2], [x(x1), y + sag]], '#5a3f92', 7); line([[x(44 + lost * 12), y + sag * .4], [x(74), y + sag * .8 + 2], [x(x1), y + sag]], '#b79cf0', 4.4); G.dot(x(44 + lost * 12), y + sag * .4, 6.5, '#9a7be0'); G.dot(x(x1), y + sag, 7, '#9a7be0');
        // plates: orange and yellow
        G.dot(x(9), y, 10.5, '#c8743a'); if (lost < .99) { c.save(); c.globalAlpha *= 1 - lost; c.translate(x(29), y + lost * 26); const g = c.createLinearGradient(-10, -9, 10, 9); g.addColorStop(0, '#fff0a0'); g.addColorStop(.5, '#ffcb3a'); g.addColorStop(1, '#b9780e'); c.fillStyle = g; c.beginPath(); c.roundRect(-11, -9.5, 22, 19, 6); c.fill(); c.strokeStyle = 'rgba(90,50,0,.7)'; c.lineWidth = 1.2; c.stroke(); c.restore(); } if (lost > .05) { c.save(); c.globalAlpha *= lost; c.setLineDash([4, 4]); c.strokeStyle = '#ffe9a0'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(x(18), y - 9.5, s * 22, 19, 5); c.stroke(); c.restore(); }
        // strand that grips in the gap: five beads
        const n = 5, yo = y + s * 4.6, col = s < 0 ? '#8fc4f2' : '#9be0b4', P2 = []; for (let j = 0; j < n; j++) { const f = (j + .6) / n, full = h + 9, g0 = 500 + s * (h - f * full), loose = 500 + s * (h - f * 34 + Math.sin(j * .9 + G.t * 1.7 + i) * 3 * f), ly = yo + f * 15 * Math.sin(i * 2.1 + s + G.t * .8); P2.push([lerp(g0, loose, torn), lerp(yo, ly, torn)]); } line([[500 + s * (h + 4), yo], ...P2], s < 0 ? '#3c6c9c' : '#3c8a5c', 3); for (const q of P2) G.dot(q[0], q[1], 4.7, col); } });
    // doors: half a channel in each cell, they meet in the gap
    for (let i = 0; i < 5; i++) { const y = DY - 42 + i * 21, h = hw(y), lost = i === 1 || i === 4 ? miss : 0, apart = sm(17, 30, h), pass = (1 - lost) * (1 - apart); c.save(); c.globalAlpha *= 1 - lost * .92; for (const s of [-1, 1]) { const x0 = 500 + s * Math.max(1, h - 12 - 0), x1 = 500 + s * (h + MEM + 6), xa = Math.min(x0, x1), w = Math.abs(x1 - x0), g = c.createLinearGradient(0, y - 9, 0, y + 9); g.addColorStop(0, '#a8ecff'); g.addColorStop(.3, '#3f9fd0'); g.addColorStop(1, '#123e66'); c.fillStyle = g; c.beginPath(); c.roundRect(xa, y - 9, w, 18, 5); c.fill(); c.fillStyle = apart > .5 ? '#5a2630' : '#06202e'; c.fillRect(xa, y - 2.6, w, 5.2); c.strokeStyle = 'rgba(190,240,255,.5)'; c.lineWidth = 1; for (const k of [.33, .66]) { c.beginPath(); c.moveTo(xa + w * k, y - 8); c.lineTo(xa + w * k, y + 8); c.stroke(); } } c.restore();
      if (pass > .1 && cross) for (let k = 0; k < 4; k++) { const v = (G.turn('dsion', 1.5) + k / 4 + i * .17) % 1; G.dot(452 + v * 96, y, 4, '#ffe86a', 8, pass); } }
    if (cross) G.glow(500, DY, 110, '#ffd860', .34 * (1 - pull * .6));
    // hard running: what the whole heart does
    const ins = pull * (1 - tis); if (ins > .03) { c.save(); c.globalAlpha *= ins; c.fillStyle = 'rgba(10,6,10,.9)'; c.beginPath(); c.roundRect(716, 226, 272, 272, 12); c.fill(); c.strokeStyle = 'rgba(255,200,160,.5)'; c.lineWidth = 1.5; c.stroke(); const w = .5 + .5 * Math.sin(run * T); G.sax(868, 336, .56, {rv: .2 + .5 * w, sq: 1 - w}); for (const a of [2.55, 3.14, 3.73]) { const r = 104 + w * 12; G.arrow(868 + Math.cos(a) * r, 336 + Math.sin(a) * r * .9, 868 + Math.cos(a) * (r + 22), 336 + Math.sin(a) * (r + 22) * .9, '#ffb070', 4, .35 + .65 * w); } c.restore();
      G.text(852, 242, 'Stress in the wall, hard running', {fs: 14, w: 700, col: '#ffe0c0', a: ins}); G.text(780, 442, 'Right', {fs: 15, w: 700, col: '#ffb070', a: ins}); G.text(780, 478, '+125%', {fs: 21, w: 800, col: '#ff8a6a', a: ins}); G.text(918, 442, 'Left', {fs: 15, w: 700, col: '#cfdbe4', a: ins}); G.text(918, 478, '+14%', {fs: 21, w: 800, col: '#cfdbe4', a: ins}); }
    const A = 1 - tis, h0 = hw(Y[0]), q0 = G.only(0), q1 = G.only(1), q2 = G.only(2);
    G.label(500, Y[0] - 68, 'Rivet', 500, 32, {fs: 17, a: A * (1 - pull)}); G.label(500 + 40, DY, 'Doors', 690, 300, {fs: 17, col: '#a8ecff', a: A * (1 - pull)}); G.label(500 - hw(Y[0] - 42) - MEM - 29, Y[0] - 42, 'Plate: plakophilin-2', 250, 60, {fs: 17, col: '#ffe27a', a: q0 * A}); G.label(500 - hw(Y[1]) - 190, Y[1] + 6, 'Rope', 210, 560, {fs: 16, col: '#efdcb0', a: q0 * A});
    G.label(500 - hw(Y[0]) - MEM - 29, Y[0] - 21 * 2, 'Plate missing', 250, 60, {fs: 17, col: '#ffe27a', a: q1 * A}); G.label(500, Y[1] + 20, 'Still holds', 760, 540, {fs: 17, col: '#8affb0', a: q1 * A}); G.label(500 + hw(DY - 21) + 12, DY - 21, 'Fewer doors', 690, 250, {fs: 15, col: '#a8ecff', a: 0});
    G.label(500 - 8, Y[0] + 10, 'Torn', 300, 40, {fs: 18, col: '#ff9a8a', a: q2 * A}); G.label(500 - hw(DY) - 8, DY + 2, 'Doors apart', 290, 268, {fs: 16, col: '#a8ecff', a: q2 * A}); if (xw > 60 && xw < 400) G.label(xw - 6, 582, 'Signal', xw - 6, 582, {fs: 15, col: '#ffe9a0', a: A * .95}); },
  // ---- the wall of the right ventricle
  wall(G, c, g, dt, sm, T) { const W = this.W = this.W || {}, Z = 1.6, mk = f => { const q = document.createElement('canvas'); q.width = 1000 * Z; q.height = 600 * Z; const x = q.getContext('2d'); x.scale(Z, Z); f && f(x); return q; }, top = x => 74 + Math.sin(x / 90) * 5 + Math.sin(x / 37 + 1) * 2, bot = x => 512 + Math.sin(x / 110 + 2) * 6 + Math.sin(x / 41) * 3, rim = x => 404 + Math.sin(x / 70) * 13 + Math.sin(x / 29 + 2) * 6;
    if (!W.fat) { const sp = Q => { const o = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(0, i - 1)], b = Q[i], d = Q[i + 1], e = Q[Math.min(Q.length - 1, i + 2)]; for (let k = 0; k < 12; k++) { const t = k / 12, f = j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(Q[Q.length - 1]); return o; };
      W.main = sp([[176, 450], [160, 372], [184, 300], [246, 262], [300, 300], [352, 250], [398, 180], [462, 172], [494, 236], [556, 226], [610, 268], [630, 350], [614, 450]]); W.side = [sp([[770, 450], [776, 378], [822, 330], [884, 352], [940, 318]]), sp([[60, 180], [110, 150], [168, 168]]), sp([[690, 300], [740, 268], [800, 276]])]; W.len = [W.main, ...W.side];
      W.near = (x, y) => { let m = 1e9; for (const L of W.len) for (let i = 0; i < L.length; i += 2) { const d = (L[i][0] - x) ** 2 + (L[i][1] - y) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
      W.fat = []; for (let i = 0; i < 5200; i++) { const r = 20 - 9 * Math.min(1, i / 3600) + hash(i * 1.3) * 5, x = hash(i * 2.1 + 5) * 1040 - 20, y = 60 + hash(i * 3.7 + 9) * 360; if (y - r < top(x) + 3 || y + r > rim(x) || W.near(x, y) < 17 + r) continue; if (W.fat.some(f => (f.x - x) ** 2 + (f.y - y) ** 2 < ((f.r + r) * .96) ** 2)) continue; W.fat.push({x, y, r, th: .02 + .78 * G.clamp((y - 84) / 310) ** .85 + (hash(i * 5.3) - .5) * .16, k: i % 4}); }
      W.dots = []; for (let y = 84; y < 420; y += 13) for (let x = 4; x < 1000; x += 13) { const X = x + hash(x * 3 + y) * 7, Y2 = y + hash(y * 5 + x) * 7; if (Y2 < rim(X) - 4 && W.near(X, Y2) > 21) W.dots.push({x: X, y: Y2, r: 13, th: .02 + .78 * G.clamp((Y2 - 84) / 310) ** .85 + (hash(x + y * 7) - .5) * .12}); }
      { let m = 0; for (let x = 690; x < 930; x += 5) for (let y = 190; y < 390; y += 5) { if (W.near(x, y) < 26) continue; const d = Math.min(...W.fat.map(f => Math.hypot(f.x - x, f.y - y) - f.r)); if (d > m) { m = d; W.sp = [x, y]; } } }
      W.soft = document.createElement('canvas'); W.soft.width = W.soft.height = 64; { const x = W.soft.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#000'); q.addColorStop(.62, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }
      W.spr = [0, 1, 2, 3].map(k => { const q = document.createElement('canvas'); q.width = q.height = 96; const x = q.getContext('2d'); x.translate(48, 48); x.scale(1.9, 1.9); G.hash; x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * T, r = 22.4 + Math.sin(a * 3 + k) * .9 + Math.sin(a * 5 + k * 2) * .7; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); const g2 = x.createRadialGradient(-8, -9, 2, 0, 0, 24); g2.addColorStop(0, '#fffbe2'); g2.addColorStop(.55, '#fbe7a6'); g2.addColorStop(1, '#dca94a'); x.fillStyle = g2; x.fill(); x.strokeStyle = '#a8702c'; x.lineWidth = 1.5; x.stroke(); const a = k * 1.7 + .6; x.save(); x.translate(Math.cos(a) * 20.4, Math.sin(a) * 20.4); x.rotate(a + 1.57); x.fillStyle = '#51306e'; x.beginPath(); x.ellipse(0, 0, 5.2, 1.9, 0, 0, T); x.fill(); x.restore(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(-8, -10, 5, 2.6, -.7, 0, T); x.fill(); return q; });
      // scar tissue: wavy bundles of collagen with a few thin cells
      W.col = mk(x => { x.fillStyle = '#d3aaa4'; x.fillRect(0, 0, 1000, 600); for (let i = 0; i < 260; i++) { const y = i * 2.4, a = hash(i) * 6; x.strokeStyle = ['rgba(250,232,224,.75)', 'rgba(188,132,130,.6)', 'rgba(232,200,192,.8)', 'rgba(160,104,108,.45)'][i % 4]; x.lineWidth = 1 + hash(i * 3) * 1.6; x.beginPath(); for (let X = -10; X <= 1010; X += 9) x.lineTo(X, y + Math.sin(X / 17 + a) * 3.4 + Math.sin(X / 53 + a * 2) * 7); x.stroke(); } for (let i = 0; i < 150; i++) { x.save(); x.translate(hash(i * 2) * 1000, hash(i * 7) * 460); x.rotate((hash(i) - .5) * .9); x.fillStyle = '#5b3a78'; x.beginPath(); x.ellipse(0, 0, 7, 1.8, 0, 0, T); x.fill(); x.restore(); } });
      // strands of living muscle that are left in the fat, striped along their own course
      W.str = mk(x => { const ln = (L, col, w, da) => { x.setLineDash(da || []); x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = da ? 'butt' : 'round'; x.beginPath(); L.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); x.setLineDash([]); }, off = (L, d) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], n = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.5708; return [p[0] + Math.cos(n) * d, p[1] + Math.sin(n) * d]; });
        for (const L of W.len) { ln(L, '#571c26', 35); ln(L, '#b5525b', 31); for (const d of [-7.7, 7.7]) { ln(off(L, d), d < 0 ? '#c0626a' : '#aa4750', 14); } ln(L, '#571c26', 1.8); for (const d of [-11, -4.5, 4.5, 11]) ln(off(L, d), 'rgba(95,18,30,.35)', .8); ln(L, 'rgba(84,14,26,.42)', 30, [1.2, 2.4]); for (const s of [-7.7, 7.7]) { const Q = off(L, s); for (let i = s < 0 ? 5 : 11; i < Q.length - 3; i += 13) { const a = Math.atan2(Q[i + 1][1] - Q[i - 1][1], Q[i + 1][0] - Q[i - 1][0]); x.save(); x.translate(...Q[i]); x.rotate(a); x.fillStyle = 'rgba(232,170,165,.55)'; x.beginPath(); x.ellipse(0, 0, 11, 4.6, 0, 0, T); x.fill(); x.fillStyle = '#54318a'; x.beginPath(); x.ellipse(0, 0, 7.6, 3.2, 0, 0, T); x.fill(); x.restore(); const k = Math.min(Q.length - 2, i + 6), b = Math.atan2(Q[k + 1][1] - Q[k - 1][1], Q[k + 1][0] - Q[k - 1][0]); x.save(); x.translate(...Q[k]); x.rotate(b); x.strokeStyle = 'rgba(66,8,20,.95)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-2, -6.6); x.lineTo(-2, -2); x.lineTo(3, -2); x.lineTo(3, 2); x.lineTo(-2, 2); x.lineTo(-2, 6.6); x.stroke(); x.restore(); } } } });
      W.lay = mk(); W.q = -1; }
    const q = Math.round(g * 60); if (q !== W.q) { W.q = q; const x = W.lay.getContext('2d'), L = W.fat.map(f => [f, sm(f.th, f.th + .2, q / 60)]).filter(f => f[1] > .02); x.save(); x.setTransform(Z, 0, 0, Z, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 1000, 600); for (const f of [...W.dots, ...W.fat]) { const k = sm(f.th - .05, f.th + .14, q / 60); if (k < .02) continue; const r = (f.r + 9) * Math.sqrt(k); x.drawImage(W.soft, f.x - r, f.y - r, 2 * r, 2 * r); } x.globalCompositeOperation = 'source-in'; x.drawImage(W.col, 0, 0, 1000, 600); x.globalCompositeOperation = 'source-over'; const sa = sm(.35, .9, q / 60); if (sa > .01) { x.globalAlpha = sa; x.save(); x.beginPath(); x.moveTo(-5, 0); x.lineTo(1005, 0); for (let X = 1005; X >= -5; X -= 10) x.lineTo(X, rim(X) + 22); x.clip(); x.drawImage(W.str, 0, 0, 1000, 600); x.restore(); x.globalAlpha = 1; } for (const [f, k] of L) { const r = f.r * Math.sqrt(k) * 1.1; x.drawImage(W.spr[f.k], f.x - r, f.y - r, 2 * r, 2 * r); } x.restore(); }
    c.save(); c.beginPath(); for (let x = -5; x <= 1005; x += 10) c.lineTo(x, top(x)); for (let x = 1005; x >= -5; x -= 10) c.lineTo(x, bot(x)); c.closePath(); c.clip(); c.drawImage(window.MyoSheet({cx: 500, cy: 300, R: 0, h: 25, seed: 5}), 0, 0, 1000, 600); c.drawImage(W.lay, 0, 0, 1000, 600); const loop = G.on(4);
    if (loop > .02 && window.EPField) { const F = W.F = W.F || new window.EPField({w: 1000, h: 600, nx: 112, dd: .5, speed: 40, slow: (x, y) => y < rim(x) - 6 ? .5 : 1, inside: (x, y) => y > top(x) && y < bot(x) - 2 && (y > rim(x) || W.near(x, y) < 18)}), foot = (x, y) => Math.abs(x - 622) < 40 && y > 326 && y < 372, S2 = W.S = W.S || {on: 0, b: []};
      if (!S2.on || S2.ph && F.alive < 2) { S2.on = 1; S2.ph = 0; S2.b = []; S2.n = 0; S2.lap = 3; S2.at = G.t; F.clear(); F.block(foot); F.excite(20, 460, 70); for (let i = 0; i < 6; i++) F.run(.1); } if (!S2.ph && F.at(556, 226) > .5) { S2.ph = 1; F.block(null); } F.run(dt); if (G.t < S2.at) S2.at = G.t; if (F.arrives('out', 930, 460)) { if (S2.n) S2.lap = G.clamp(G.t - S2.at, 1, 8); S2.n++; S2.at = G.t; } c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= loop; F.paint(c, .95); c.restore(); } else if (W.S) W.S.on = 0;
    c.restore();
    // outer skin of the heart, inner lining, blood
    const ln = (f, col, w) => { c.beginPath(); for (let x = -5; x <= 1005; x += 10) c.lineTo(x, f(x)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }; ln(top, '#6e3a34', 9); ln(top, '#f0d2b8', 5); c.save(); c.beginPath(); for (let x = -5; x <= 1005; x += 10) c.lineTo(x, bot(x)); c.lineTo(1005, 606); c.lineTo(-5, 606); c.clip(); const bl = c.createLinearGradient(0, 505, 0, 600); bl.addColorStop(0, '#3c0a20'); bl.addColorStop(1, '#1c0410'); c.fillStyle = bl; c.fillRect(0, 490, 1000, 116); G.flow(26, 31, (u, i) => [-30 + u * 1060, 534 + hash(i * 3 + 1) * 58], .05, (x, y, i) => G.rbc(x, y, 12, i + G.t * .6, '#8a3a78')); c.restore(); ln(bot, '#5a1c28', 9); ln(bot, '#eab8ac', 4.5);
    const a3 = G.only(3), lp = loop, big = W.fat.find(f => f.x > 690 && f.y > 170 && f.y < 240 && f.r > 17) || W.fat[0];
    G.text(12, 44, 'Outer surface', {al: 'left', fs: 16, w: 700, col: '#f0d2b8'}); G.text(12, 584, 'Blood inside', {al: 'left', fs: 16, w: 700, col: '#e8b8d8'});
    if (a3 > .03) { const y = 100 + 250 * g; G.arrow(964, 92, 964, Math.max(140, y), '#2a0c10', 15, a3 * .8); G.arrow(964, 94, 964, Math.max(136, y - 4), '#ffffff', 6, a3); G.label(big.x, big.y, 'Fat', 850, 40, {fs: 17, col: '#ffe9a0', a: a3 * sm(.35, .6, g)}); G.label(W.sp[0], W.sp[1], 'Scar', 720, 40, {fs: 17, col: '#ffdcd4', a: a3 * sm(.7, .95, g)}); G.label(430, 176, 'Muscle that is left', 450, 40, {fs: 17, col: '#ffb0aa', a: a3 * sm(.6, .9, g)}); }
    if (lp > .03) { G.label(410, 178, 'Slow through the thin strand', 300, 36, {fs: 17, col: '#ffe9a0', a: lp}); G.label(390, 462, 'Fast through the muscle', 420, 560, {fs: 17, col: '#ffd0c0', a: lp}); 
      // one lap in the picture = one beat on the strip (slow motion)
      const ex = 664, ey = 88, ew = 322, eh = 146, S3 = W.S || {n: 0, at: G.t, lap: 3}, now = S3.n + Math.min(.97, (G.t - S3.at) / S3.lap), v = q => { const p = ((q % 1) + 1) % 1; return 1.05 * Math.exp(-(((p - .2) / .085) ** 2)) + .35 * Math.exp(-(((p - .33) / .07) ** 2)) - .5 * Math.exp(-(((p - .66) / .13) ** 2)); };
      G.later(() => { c.save(); c.globalAlpha *= lp; c.fillStyle = 'rgba(6,16,14,.93)'; c.beginPath(); c.roundRect(ex, ey, ew, eh, 10); c.fill(); c.strokeStyle = 'rgba(110,220,170,.4)'; c.lineWidth = 1.4; c.stroke(); c.beginPath(); for (let i = 0; i <= 200; i++) c.lineTo(ex + 10 + i / 200 * (ew - 20), ey + 98 - 46 * v(now - 5.2 * (1 - i / 200))); c.strokeStyle = '#7ff0a8'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.restore(); });
      G.text(ex + ew / 2, ey + 20, 'One lap, one wide beat', {fs: 16, w: 700, col: '#a8f0c4', a: lp, box: [ex + 6, ey + 4, ex + ew - 6, ey + 40]}); G.dot(ex + ew - 10, ey + 98 - 46 * v(now), 5, '#eafff0', 8, lp); } }});
// Too little calcium in the blood: nerve wall, cramping hand, heart muscle cell, calcium back (heart:hypoca, a choir director one day after his thyroid was removed)
S.push({id: 'lowca', sim: 'heart', lv: 'Cell', title: 'Low calcium: nerves fire by themselves, and the heart cell takes longer', zin: null, zout: 'myo-ap',
  kw: /hypocalc|low calcium|tetany|trousseau|chvostek|hypoparathyroid|carpopedal/i,
  src: [['Low calcium outside moves the opening point of sodium gates (eLife 2021)', P('33973519')], ['Low calcium after thyroid surgery: American Thyroid Association statement 2018', P('29848235')], ['The posture of the hand, and seizures with low calcium (review 2016)', M('4712283')], ['Hand cramp, numb lips and a long QT with low calcium (case report 2026)', M('13130596')], ['Why the heart cell takes longer: calcium closes its own gates (J Mol Cell Cardiol 2009)', P('19121322')], ['The same in a newer model of the human heart cell (Front Physiol 2020)', M('7174690')], ['Long ST segment and torsades with low calcium (case report 2022)', M('9296802')]],
  steps: [
    {t: 'Calcium keeps the nerve calm', d: '<b>What you see:</b> the wall of a nerve, hugely enlarged. At the top is the outside, at the bottom the inside. The blue proteins in the wall are <b>gates for sodium</b>. The yellow balls are <b>calcium</b>. They sit on the outside of the wall and around the gates.<br><b>Why it is quiet:</b> a gate opens only when the voltage reaches a certain level, the dashed line in the strip below. Calcium on the wall keeps this line far away from rest.<br><b>When something touches the skin:</b> a real signal lifts the voltage over the line. The gates open, sodium rushes in, and the signal runs along the nerve. Then it is quiet again.<br><b>Healthy calcium in the blood:</b> about 8.5 to 10.5 mg/dL.'},
    {t: 'Too little calcium: the gates open too early', d: '<b>What you see:</b> only a few yellow balls are left on the wall. In the strip the dashed line has dropped close to rest. Now a tiny swing is enough to reach it. The gates open and the nerve fires, although nothing touched it.<br><b>How we know:</b> in nerve cells of mice, low calcium outside moved the opening point of the sodium gates. That was the main reason for the extra signals.<br><b>What he feels:</b> his lips and fingertips tingle. The brain receives touch signals that no touch has sent.<br><b>Why his calcium is 6.9 mg/dL:</b> four tiny glands lie right behind the thyroid. Their hormone (PTH) holds the calcium up. After the operation they can be stunned or damaged, and the calcium falls within a day or two.'},
    {t: 'The hand cramps', d: '<b>What you see:</b> the nerve to the hand fires without a pause. In the circle, every signal releases a messenger onto the muscle. The next order comes before the muscle can let go, so it stays tight.<br><b>The typical hand:</b> the wrist and the knuckles bend, the fingers stay straight and stiff, and the thumb pulls into the palm. This is called <b>carpopedal spasm</b>. It hurts.<br><b>How to find it early:</b> pump a blood pressure cuff above the systolic pressure and wait 3 minutes. If the hand goes into this posture, the test is positive (<b>Trousseau sign</b>).<br><b>The danger:</b> the muscles of the voice box can cramp in the same way. A tight throat or noisy breathing is an emergency.'},
    {t: 'The heart cell takes longer', d: '<b>What you see:</b> the wall of a heart muscle cell with calcium gates (orange) and a potassium gate (purple). Below are the voltage of this cell and the EKG on the same clock, in slow motion. The gray lines show a heart with healthy calcium.<br><b>Why it takes longer:</b> calcium that flows in helps to close its own gates. Now less flows in, so this brake comes late. The gates stay open longer, and the flat part of the curve gets longer. This is what models of the human heart cell show.<br><b>On his EKG:</b> the flat <b>ST segment is long</b>, and the T wave comes later but looks normal. At 88 beats a minute his QT is 0.42 s instead of 0.36 s (QTc 510 instead of 440 ms).<br><b>Why it matters:</b> a long QT can set off a dangerous fast rhythm, <b>torsades de pointes</b>.'},
    {t: 'Calcium comes back, and both are quiet', d: '<b>What you see:</b> calcium from the infusion settles on the nerve wall again. The dashed line moves away from rest, and the nerve fires only when something really touches the skin. The hand lets go. On the EKG the ST segment gets shorter.<br><b>What he gets:</b> calcium gluconate slowly into a vein, with the EKG running. It works within minutes.<br><b>What comes next:</b> one dose wears off. That is why he also takes calcium tablets and active vitamin D (calcitriol) until his glands work again, and his calcium is measured again and again.'}],
  // ---- curves of the heart, in milliseconds after the start of the QRS at 88 a minute: late = 1 with low calcium (58 ms longer)
  V: (t, late) => { const A = 330 + 58 * late; if (t < 0) return -85; const p = t < 6 ? -85 + 120 * t / 6 : 9 - 11 * t / A + 26 * Math.exp(-(t - 6) / 9); return -85 + (p + 85) / (1 + Math.exp((t - A + 45) / 12)); },
  E: (t, late) => { const g = (a, s) => Math.exp(-(((t - a) / s) ** 2)), q = 295 + 58 * late; return .13 * g(-118, 25) - .07 * g(17, 7) + g(38, 11) - .2 * g(61, 9) + .3 * g(q, t < q ? 52 : 36); },
  hand(c, u, x, y, w, crop) { const im = window.CellView.art('../heart/img/h4/hand'); if (!im) return; const f = Math.max(0, Math.min(14.999, u * 15)), i = Math.floor(f), r = f - i, W = im.naturalWidth / 4, H = im.naturalHeight / 4, a0 = c.globalAlpha, hh = crop || 1; for (const [k, a] of [[i, Math.min(1, 2 - 2 * r)], [i + 1, Math.min(1, 2 * r)]]) if (a > .01) { c.globalAlpha = a0 * a; c.drawImage(im, k % 4 * W, Math.floor(k / 4) * H, W, H * hh, x, y, w, w * H * hh / W); } c.globalAlpha = a0; },
  draw(G) { const {ctx: c} = G, D = this.D = this.D || {last: G.t, ca: 1, ev: [], cramp: 0, step: -1, hz: []}; let dt = G.t - D.last; dt = dt < 0 ? .016 : Math.min(dt, .3); D.last = G.t;
    if (D.step !== G.step) { if (G.step === 4) { D.cramp = 1; D.ca = Math.min(D.ca, .3); } if (G.step === 2) D.cramp = 0; if (G.step < 2) D.cramp = 0; D.step = G.step; D.at = G.t; D.ev = D.ev.filter(e => e.t < G.t + .1); D.next = G.t + (G.step ? .9 : 1.6); }
    const since = G.t - D.at, goal = G.step % 4 ? .3 : 1; D.ca += Math.max(-dt * .4, Math.min(dt * (since > 1 ? .19 : 0), goal - D.ca));
    D.cramp = G.step === 2 ? (since > 1.2 ? Math.min(1, D.cramp + dt / 3.2) : D.cramp) : G.step === 4 && D.ca > .72 ? Math.max(0, D.cramp - dt / 3.4) : D.cramp;
    // the nerve: a real touch now and then, or signals of its own when calcium is low
    while (D.next < G.t + 1) { const own = D.ca < .7, k = D.ev.length ? D.ev[D.ev.length - 1].k + 1 : 0; D.ev.push({t: D.next, own, k, x: own ? [405, 785, 215, 595][k % 4] : -40}); D.next += own ? 1.15 + .35 * hash(k) : 4.4; } if (D.ev.length > 14) D.ev.shift();
    const a = Math.max(0, Math.min(1, 1 - G.on(2) + G.on(4))), b = G.only(2), h = G.only(3); G.bg('#0b1a26', '#04080e');
    for (const [v, f] of [[a, 'nerve'], [b, 'cramped'], [h, 'heart']]) if (v > .01) { c.save(); c.globalAlpha *= v; this[f](G, c, D, v, since, dt); c.restore(); } },
  mk(w, h, f) { const q = document.createElement('canvas'), z = 1.7; q.width = w * z; q.height = h * z; const g = q.getContext('2d'); g.scale(z, z); f(g); return q; },
  // the two flaps in the middle of a gate: shut they meet, open they hang down along the pore
  flaps(G, c, x, y, open, col) { for (const q of [-1, 1]) { c.save(); c.translate(x + q * (15 + open * 9), y - 4); c.rotate(q * (.12 - 1.35 * open)); const g = c.createLinearGradient(0, -8, 0, 9); g.addColorStop(0, G.mix(col, '#ffffff', .5)); g.addColorStop(1, G.mix(col, '#000000', .35)); c.fillStyle = g; c.beginPath(); c.roundRect(q > 0 ? -16 : -1, -7, 17, 14, 6); c.fill(); c.strokeStyle = 'rgba(6,20,32,.7)'; c.lineWidth = 1.4; c.stroke(); c.restore(); } },
  panel(G, c, a, x, y, w, h, f) { G.later(() => { c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(5,13,18,.93)'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); c.strokeStyle = 'rgba(130,190,220,.38)'; c.lineWidth = 1.3; c.stroke(); c.lineJoin = c.lineCap = 'round'; f(); c.restore(); }); },
  // ---- the wall of the nerve
  nerve(G, c, D, a, since) { const T = G.TAU, MY = 292, X = [215, 405, 595, 785], K = this.K = this.K || {}, ca = D.ca, four = G.on(4), ting = G.only(1), sm = (p, q, x) => { const u = G.clamp((x - p) / (q - p)); return u * u * (3 - 2 * u); };
    // inside of the nerve: fine tubes and threads that run along it, a few power plants and packets on their way
    K.in = K.in || this.mk(1000, 320, g => { const q = g.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, '#4a3550'); q.addColorStop(.35, '#33233c'); q.addColorStop(1, '#1a1022'); g.fillStyle = q; g.fillRect(0, 0, 1000, 320);
      for (let i = 0; i < 46; i++) { const y = 8 + hash(i) * 306, t = i % 4 === 0; g.lineWidth = t ? 5.5 : 1.3; g.strokeStyle = t ? `rgba(${150 + hash(i * 3) * 50},${112 + hash(i * 5) * 40},165,.34)` : 'rgba(214,180,214,.2)'; g.beginPath(); for (let x = -10; x <= 1010; x += 30) g.lineTo(x, y + Math.sin(x / 130 + i * 1.7) * 5); g.stroke(); if (t) { g.strokeStyle = 'rgba(40,20,50,.5)'; g.lineWidth = 1; for (let x = 0; x < 1000; x += 7) { g.beginPath(); g.moveTo(x, y + Math.sin(x / 130 + i * 1.7) * 5 - 2.6); g.lineTo(x + 2, y + Math.sin(x / 130 + i * 1.7) * 5 + 2.6); g.stroke(); } } }
      for (const [x, y, L] of [[300, 120, 120], [690, 96, 104], [90, 190, 96]]) { const p = g.createLinearGradient(0, y - 17, 0, y + 17); p.addColorStop(0, '#d99a66'); p.addColorStop(1, '#6a3420'); g.fillStyle = p; g.beginPath(); g.roundRect(x, y - 16, L, 32, 16); g.fill(); g.strokeStyle = 'rgba(70,26,10,.75)'; g.lineWidth = 2; for (let j = 13; j < L - 9; j += 10) { g.beginPath(); g.moveTo(x + j, y - 12); g.quadraticCurveTo(x + j + 5, y, x + j - 2, y + 11); g.stroke(); } } });
    c.drawImage(K.in, 0, MY, 1000, 320);
    const o = c.createLinearGradient(0, 0, 0, MY); o.addColorStop(0, '#0d2836'); o.addColorStop(1, '#1d4a5c'); c.fillStyle = o; c.fillRect(0, 0, 1000, MY); K.sp = K.sp || this.mk(1000, 292, g => { g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = hash(i * 9) * 250; g.strokeStyle = `rgba(190,226,236,${.03 + hash(i) * .05})`; g.lineWidth = 2 + hash(i * 4) * 6; g.beginPath(); g.moveTo(hash(i * 2) * 1000 - 200, y); g.bezierCurveTo(300, y + 60 - hash(i * 3) * 120, 620, y - 50 + hash(i * 6) * 100, 1100, y + 30 - hash(i * 7) * 60); g.stroke(); } }); c.drawImage(K.sp, 0, 0, 1000, 292);
    const op = X.map((x, i) => { let v = 0; for (const e of D.ev) { const u = G.t - e.t - Math.abs(x - e.x) / 640; if (u > 0 && u < .75) v = Math.max(v, sm(0, .1, u) * (1 - sm(.42, .66, u))); } return Math.max(v, (1 - sm(.35, .75, ca)) * (.1 + .09 * Math.sin(G.t * 9 + i * 2.1))); });
    G.swarm(22, 3, 20, 18, 960, MY - 110, (x, y, i) => G.ion(x, y, 'Na', '#4aa8e8', 12, .9), 9);
    X.forEach((x, i) => { if (op[i] > .25) { G.glow(x, MY + 74, 130, '#ffd23a', .42 * op[i]); } });
    c.save(); c.scale(2, 2); G.membrane(0, MY / 2, 500, MY / 2, {th: 27, sp: 9.5, glyco: false}); X.forEach((x, i) => G.channel(x / 2, MY / 2, {open: op[i], h: 47, w: 36, col: '#3f9fd6'})); c.restore(); X.forEach((x, i) => this.flaps(G, c, x, MY, op[i], '#2f7fb4'));
    // sodium rushes in through an open gate
    X.forEach((x, i) => { if (op[i] > .3) G.flow(8, 40 + i * 9, u => [x + (u < .3 ? (.3 - u) * (hash(i * 7 + Math.floor(u * 99) * 0 + 2) - .5) * 160 : u > .62 ? (u - .62) * 190 * Math.sin(i * 3 + u * 6) : 0), MY - 96 + u * 236], 1.35, (px, py, k, u) => G.ion(px, py, 'Na', '#62bcf8', 11, sm(.3, .6, op[i]) * Math.min(1, u * 7, (1 - u) * 4))); });
    // calcium on the outside of the wall
    for (let i = 0; i < 17; i++) { const x = 128 + i * 47.5, near = Math.min(...X.map(q => Math.abs(q - x))), y = MY - (near < 42 ? 66 : 42), rank = ((i * 7) % 17) / 17, on = sm(rank - .04, rank + .1, ca * 1.04 - .0), from = four > .5 ? [-190, -150] : [(hash(i) - .5) * 90, -130]; if (on > .02) { G.glow(x, y, 26, '#f0b83a', .28 * on); G.ion(x + from[0] * (1 - on) + Math.sin(G.t * 2.3 + i) * 1.6, y + from[1] * (1 - on) + Math.cos(G.t * 2 + i * 1.3) * 1.4, 'Ca', '#f0b83a', 14, on); } }
    const free = Math.round(7 * sm(.25, 1, ca)); G.swarm(free, 71, 60, 60, 880, 120, (x, y) => G.ion(x, y, 'Ca', '#f0b83a', 13, .95), 12);
    if (four > .05 && ca < .97) G.flow(9, 130, u => [-20 + u * 620, 60 + Math.sin(u * 7) * 26 + u * 90], .17, (x, y, i, u) => G.ion(x, y + (hash(i) - .5) * 80, 'Ca', '#f0b83a', 14, four * Math.min(1, u * 8, (1 - u) * 3) * Math.min(1, (1 - ca) * 8)));
    // a touch on the skin sends a real signal from the left
    for (const e of D.ev) { const u = G.t - e.t; if (!e.own && u > -.35 && u < .8) { const q = sm(-.35, -.05, u) * (1 - sm(.5, .8, u)); G.arrow(128, MY + 62, 176, MY + 62, '#ffe27a', 5, q); G.text(150, MY + 96, 'Touch', {fs: 18, w: 700, col: '#ffe27a', a: q}); } }
    // what the nerve does: last six seconds, with the level at which the gates open
    const px = 120, py = 448, pw = 760 - 385 * four, ph = 140, base = py + 114, thr = 11 + 26 * sm(.25, 1, ca), W6 = four > .5 ? 4.2 : 6.4, TH = D.ev.forEach(e => { if (e.t > G.t - .03 || !e.th) e.th = thr; }), V = t => { let v = Math.sin(t * 23) * 1.1 + Math.sin(t * 37 + 1) * .9; for (const e of D.ev) { const u = t - e.t, r = e.own ? .8 : .14; if (u > -r && u < 0) v += e.th * Math.pow((u + r) / r, 1.6); else if (u >= 0 && u < .7) v += Math.max(u < .07 ? e.th : 0, 76 * Math.exp(-(((u - .07) / .055) ** 2))) - 7 * Math.exp(-(((u - .27) / .09) ** 2)); } return v; };
    this.panel(G, c, a, px, py, pw, ph, () => { c.setLineDash([7, 6]); c.strokeStyle = '#ffd27a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 12, base - thr); c.lineTo(px + pw - 12, base - thr); c.stroke(); c.setLineDash([]); c.beginPath(); for (let i = 0; i <= 260; i++) c.lineTo(px + 12 + i / 260 * (pw - 24), base - V(G.t - W6 * (1 - i / 260))); c.strokeStyle = '#7fd4ff'; c.lineWidth = 2.8; c.stroke(); });
    G.text(px + 14, py + 18, 'What the nerve sends', {fs: 16, w: 700, col: '#bfe6ff', al: 'left', a, box: [px + 8, py + 4, px + pw * .6, py + 34]});
    G.text(px + pw - 14, py + 18, ting > .3 ? 'Gates open here: too early' : 'Gates open here', {fs: 16, w: 600, col: '#ffd27a', al: 'right', a: a * (1 - four) * (G.step === 1 ? ting : 1 - G.on(1)), box: [px + pw * .5, py + 4, px + pw - 8, py + 34]});
    G.label(128 + 47.5 * 5, MY - 46, 'Calcium on the wall', 330, 150, {fs: 18, col: '#ffdf8a', a: a * (1 - G.on(1))}); G.label(785, MY - 30, 'Sodium gate, shut', 800, 130, {fs: 18, col: '#a8dcff', a: a * (1 - G.on(1))});
    G.text(20, 24, 'Outside', {fs: 17, col: '#bfe3ee', al: 'left', a: a * .9}); G.text(20, MY + 128, 'Inside the nerve', {fs: 17, col: '#e3c8ea', al: 'left', a: a * .9});
    G.label(405, MY - 30, 'The gate opens by itself', 330, 110, {fs: 18, col: '#ffb0a0', a: a * ting});
    // his hand
    const hd = Math.max(ting, four); if (hd > .02) { const big = four > .5, x = big ? 712 : 660, y = 12, w = big ? 274 : 326, hh = big ? 1 : .66, H = w * .875 * hh; G.later(() => { c.save(); c.globalAlpha *= a * hd; c.beginPath(); c.roundRect(x, y, w, H, 12); const q = c.createLinearGradient(0, y, 0, y + H); q.addColorStop(0, '#16242e'); q.addColorStop(1, '#0a1117'); c.fillStyle = q; c.fill(); c.strokeStyle = 'rgba(160,205,225,.5)'; c.lineWidth = 1.5; c.stroke(); c.clip(); this.hand(c, D.cramp, x, y, w, hh); c.restore(); });
      if (!big) { const s = w / 640; for (const [i, [fx, fy]] of this.TIPS.entries()) { const u = (G.t * 1.5 + i * .37) % 1; G.later(() => { c.save(); c.globalAlpha *= a * ting * (1 - u); c.strokeStyle = '#ffd84a'; c.lineWidth = 2.4; c.beginPath(); c.arc(x + fx * s, y + fy * s, 4 + u * 17, 0, T); c.stroke(); for (let k = 0; k < 5; k++) { const an = hash(k + i * 9) * T, r = 5 + u * 19; c.fillStyle = '#fff0a0'; c.beginPath(); c.arc(x + fx * s + Math.cos(an) * r, y + fy * s + Math.sin(an) * r, 2.1, 0, T); c.fill(); } c.restore(); }); }
        G.text(x + w / 2 + 44, y + H - 20, 'Fingertips tingle', {fs: 18, w: 700, col: '#ffe27a', a: a * ting, box: [x + 60, y + H - 42, x + w - 8, y + H - 4]}); }
      else G.text(x + w * .7, y + H - 26, D.cramp > .5 ? 'Still tight' : 'The hand lets go', {fs: 19, w: 700, col: D.cramp > .5 ? '#ffb0a0' : '#9df0b8', a: a * four, box: [x + w * .4, y + H - 84, x + w - 4, y + H - 2]}); }
    // his EKG next to the nerve: the flat part gets shorter as calcium returns
    if (four > .02) { const ex = 513, ew = 367, late = 1 - sm(.4, .95, ca), RR = 682, run = G.turn('lcekg', 1.25) * 1000, E = this.E; this.panel(G, c, a * four, ex, py, ew, ph, () => { c.beginPath(); for (let i = 0; i <= 300; i++) { const t = run - (1 - i / 300) * 1750, p = ((t % RR) + RR) % RR; c.lineTo(ex + 12 + i / 300 * (ew - 24), base - 4 - 62 * (this.E(p, late) + this.E(p - RR, late))); } c.strokeStyle = '#7ff0a8'; c.lineWidth = 2.8; c.stroke(); });
      G.text(ex + 14, py + 18, 'EKG', {fs: 16, w: 700, col: '#a8f0c4', al: 'left', a: a * four}); G.text(ex + ew - 14, py + 18, 'QTc ' + Math.round((440 + 70 * late) / 5) * 5 + ' ms', {fs: 17, w: 700, col: late > .5 ? '#ffc48a' : '#a8f0c4', al: 'right', a: a * four, box: [ex + 90, py + 1, ex + ew - 6, py + 46]}); } },
  TIPS: [[22, 275], [28, 312], [68, 328], [112, 310], [150, 228]],
  // ---- the hand
  cramped(G, c, D, a, since) { const T = G.TAU, u = D.cramp, K = this.K = this.K || {}, sh = u > .97 ? Math.sin(G.t * 47) * .9 + Math.sin(G.t * 31) * .6 : 0, HX = 360, HY = 22, w = u > .97 ? .965 + .03 * Math.sin(G.t * 21) : u, L = ([x0, y0], [x1, y1], [x2, y2]) => { const k = w / .533, v = Math.max(0, (w - .533) / .467); return [HX + sh + (k < 1 ? x0 + (x1 - x0) * k : x1 + (x2 - x1) * v), HY + sh * .6 + (k < 1 ? y0 + (y1 - y0) * k : y1 + (y2 - y1) * v)]; };   // a point of the hand in pictures 0, 8 and 15
    const q0 = c.createRadialGradient(640, 250, 60, 600, 280, 620); q0.addColorStop(0, '#2c2230'); q0.addColorStop(1, '#0a070d'); c.fillStyle = q0; c.fillRect(0, 0, 1000, 600);
    this.hand(c, w, HX + sh, HY + sh * .6, 640);
    // the nerve under the skin: from the forearm through the wrist into the palm, with a branch to the thumb; signals run without a pause
    const N = this.NV.map(r => r.map(q => L(...q))), path = r => { c.beginPath(); c.moveTo(...r[0]); for (let i = 1; i < r.length - 1; i++) c.quadraticCurveTo(...r[i], (r[i][0] + r[i + 1][0]) / 2, (r[i][1] + r[i + 1][1]) / 2); c.lineTo(...r[r.length - 1]); };
    const TH = L([288, 200], [302, 228], [352, 282]); for (const [x, y, r] of [[...TH, 60], [...L([190, 190], [215, 245], [270, 318]), 52], [...L([480, 160], [480, 160], [480, 160]), 60]]) G.glow(x, y, r, '#e0262c', (.2 + .4 * u) * (.8 + .2 * Math.sin(G.t * 25)));
    c.lineCap = c.lineJoin = 'round'; for (const r of N) { path(r); c.strokeStyle = 'rgba(80,50,10,.35)'; c.lineWidth = 9; c.stroke(); path(r); c.strokeStyle = 'rgba(255,214,92,.72)'; c.lineWidth = 5; c.stroke(); path(r); c.strokeStyle = 'rgba(255,246,206,.75)'; c.lineWidth = 1.6; c.stroke(); }
    N.forEach((r, i) => G.flow(i ? 4 : 11, 210 + i * 7, v => G.along(r, v), i ? .9 : .42, (x, y, k, v) => { G.glow(x, y, 15, '#fff08a', .8); G.dot(x, y, 4.2, '#fffbe0', 8, Math.min(1, v * 8 + .2)); }));
    // what this nerve sends
    const hz = 3.1, run = G.turn('lcfire', hz), px = 22, py = 24, pw = 326, ph = 150, V = n => { const f = ((n % 1) + 1) % 1; return 78 * Math.exp(-(((f - .3) / .09) ** 2)) - 9 * Math.exp(-(((f - .62) / .12) ** 2)) + 7 * f * f; };
    this.panel(G, c, a, px, py, pw, ph, () => { c.beginPath(); for (let i = 0; i <= 280; i++) c.lineTo(px + 12 + i / 280 * (pw - 24), py + 128 - V(run - 9.5 * (1 - i / 280))); c.strokeStyle = '#7fd4ff'; c.lineWidth = 2.6; c.stroke(); });
    G.text(px + pw / 2, py + 20, 'This nerve never rests', {fs: 18, w: 700, col: '#bfe6ff', a, box: [px + 4, py + 2, px + pw - 4, py + 46]});
    // nerve ending on the muscle
    const cx = 232, cy = 424, R = 132, f = ((run % 1) + 1) % 1; c.save(); c.beginPath(); c.arc(cx, cy, R, 0, T); c.clip(); c.fillStyle = '#16222a'; c.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    K.mus = K.mus || this.mk(560, 190, g => { for (let r = 0; r < 4; r++) { const y = r * 48, h = 45; for (let s = 0; s < 16; s++) { const x = s * 36, q = g.createLinearGradient(x, 0, x + 36, 0); [[0, '#e39a92'], [.2, '#d5807b'], [.26, '#a53b43'], [.5, '#8d2c36'], [.74, '#a53b43'], [.8, '#d5807b'], [1, '#e39a92']].forEach(z => q.addColorStop(...z)); g.fillStyle = q; g.fillRect(x, y, 36.5, h); g.strokeStyle = '#4a0e18'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); }
      const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(255,226,216,.34)'); s.addColorStop(.4, 'rgba(255,226,216,0)'); s.addColorStop(1, 'rgba(30,0,8,.55)'); g.fillStyle = s; g.fillRect(0, y, 560, h); g.fillStyle = '#5a1a24'; g.fillRect(0, y + h, 560, 3); g.fillStyle = 'rgba(86,46,110,.85)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(50 + k * 150 + r * 40, y + 5, 15, 4, 0, 0, T); g.fill(); } } });
    const sc = 1 - .3 * u - .02 * Math.sin(f * T) * u, top = cy + 16; c.drawImage(K.mus, cx - 280 * sc, top, 560 * sc, 190 * (1 + .1 * u));
    // the ending itself: white sheath, then a foot full of packets
    const hit = Math.exp(-(((f - .34) / .12) ** 2)); G.glow(cx, top + 6, 120, '#ffe27a', .2 + .5 * hit); c.save(); c.translate(cx, top); for (let k = 0; k < 2; k++) { const y = -152 + k * 46; const g = c.createLinearGradient(-17, 0, 17, 0); g.addColorStop(0, '#8d845e'); g.addColorStop(.35, '#f7efcf'); g.addColorStop(1, '#8f8256'); c.fillStyle = g; c.beginPath(); c.roundRect(-16, y, 32, 42, 9); c.fill(); }
    c.fillStyle = '#e9bd55'; c.fillRect(-6, -150, 12, 96); const ft = c.createLinearGradient(0, -66, 0, -6); ft.addColorStop(0, '#f2cd70'); ft.addColorStop(1, '#b27f2c'); c.fillStyle = ft; c.beginPath(); c.moveTo(-7, -64); c.bezierCurveTo(-14, -44, -84, -46, -84, -24); c.bezierCurveTo(-84, -6, -40, -8, 0, -8); c.bezierCurveTo(40, -8, 84, -6, 84, -24); c.bezierCurveTo(84, -46, 14, -44, 7, -64); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,56,12,.8)'; c.lineWidth = 1.6; c.stroke();
    for (let k = 0; k < 22; k++) { const x = -70 + k * 6.7, y = -13 - hash(k * 17.3 + 2) * 24; G.dot(x, y, 4.2, '#8fe0a8', 0, .95); } c.restore();
    for (let k = 0; k < 20; k++) { const v = f - .28 - hash(k) * .06; if (v > 0 && v < .34) G.dot(cx - 72 + k * 7.6 + Math.sin(k * 3 + G.t * 8) * 2, top - 7 + v * 42, 3, '#a8ffc0', 5, 1 - v / .34); } c.restore();
    c.beginPath(); c.arc(cx, cy, R, 0, T); c.strokeStyle = 'rgba(255,226,150,.85)'; c.lineWidth = 3; c.stroke(); const th = TH; c.setLineDash([6, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(cx + R * .97, cy - R * .24); c.lineTo(...th); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(...th, 15, 0, T); c.stroke();
    G.text(cx, cy + R + 22, 'The muscle stays tight', {fs: 17, w: 700, col: '#ffc4b4', a: a * u, box: [60, cy + R + 6, 410, cy + R + 42]}); G.text(cx + 8, cy - R - 20, 'Nerve ending on the muscle', {fs: 17, w: 700, col: '#ffe9a0', a, box: [116, cy - R - 42, 470, cy - R - 2]});
    const ok = Math.max(0, (u - .8) / .2) * a, lb = (p, tx, ty, s) => G.label(...L(p, p, p), s, tx, ty, {fs: 18, col: '#ffe0b0', a: ok}); lb([338, 118], 520, 62, 'Wrist bends'); lb([232, 322], 486, 232, 'Knuckles bend'); lb([350, 360], 850, 322, 'Thumb pulls in'); lb([290, 430], 840, 462, 'Fingers straight and stiff'); },
  NV: [[[[640, 112], [640, 112], [640, 112]], [[520, 140], [520, 136], [520, 136]], [[430, 158], [440, 154], [440, 152]], [[366, 172], [368, 168], [366, 164]], [[300, 180], [310, 200], [345, 226]], [[236, 184], [256, 226], [306, 284]], [[176, 180], [206, 250], [262, 322]]], [[[366, 172], [368, 168], [366, 164]], [[330, 184], [340, 196], [358, 214]], [[288, 200], [302, 228], [352, 282]]]],
  // ---- the heart muscle cell
  heart(G, c, D, a, since) { const T = G.TAU, K = this.K = this.K || {}, MY = 128, CX = [235, 420, 605], KX = 800, per = 8.2, n = (since % per) / per, tc = Math.min(560, -175 + n * 860), A = 388, sm = (p, q, x) => { const u = G.clamp((x - p) / (q - p)); return u * u * (3 - 2 * u); }, slow = tc < 560;
    const o = c.createLinearGradient(0, 0, 0, MY); o.addColorStop(0, '#0e2733'); o.addColorStop(1, '#1f4656'); c.fillStyle = o; c.fillRect(0, 0, 1000, MY);
    K.hc = K.hc || this.mk(1000, 480, g => { g.fillStyle = '#5a1d28'; g.fillRect(0, 0, 1000, 480); const q0 = g.createLinearGradient(0, 0, 0, 60); q0.addColorStop(0, '#a4626a'); q0.addColorStop(1, 'rgba(106,37,48,0)'); g.fillStyle = q0; g.fillRect(0, 0, 1000, 60); for (let r = 0; r < 9; r++) { const y = 62 + r * 46, h = 36; for (let s = -1; s < 12; s++) { const x = s * 92 + r * 8, q = g.createLinearGradient(x, 0, x + 92, 0); [[0, '#d98a86'], [.17, '#cb7674'], [.21, '#9f3a45'], [.45, '#8c2e3a'], [.5, '#b2525c'], [.55, '#8c2e3a'], [.79, '#9f3a45'], [.83, '#cb7674'], [1, '#d98a86']].forEach(z => q.addColorStop(...z)); g.fillStyle = q; g.fillRect(x, y, 92.5, h); g.strokeStyle = '#3c0a16'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); }
      const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(255,225,215,.3)'); s.addColorStop(.4, 'rgba(255,225,215,0)'); s.addColorStop(1, 'rgba(30,0,8,.5)'); g.fillStyle = s; g.fillRect(0, y, 1000, h); } });
    c.drawImage(K.hc, 0, MY, 1000, 480);
    const co = tc > 8 ? sm(8, 22, tc) * (1 - sm(A - 92, A - 52, tc)) : 0, ko = sm(A - 120, A - 70, tc) * (1 - sm(A + 20, A + 70, tc)); G.swarm(9, 9, 20, 14, 960, MY - 74, (x, y, i) => G.ion(x, y, 'Ca', '#f0b83a', 12, i < 5 ? .95 : 0), 8);
    if (ko > .1) G.glow(KX, MY + 30, 90, '#b48ae8', .3 * ko);
    c.save(); c.scale(2, 2); G.membrane(0, MY / 2, 500, MY / 2, {th: 26, sp: 9.5, glyco: false}); CX.forEach(x => G.channel(x / 2, MY / 2, {open: co, h: 46, w: 36, col: '#e0813a'})); G.channel(KX / 2, MY / 2, {open: ko, h: 46, w: 36, col: '#9a6fe0'}); c.restore(); CX.forEach(x => this.flaps(G, c, x, MY, co, '#b85f22')); this.flaps(G, c, KX, MY, ko, '#7448bc');
    CX.forEach((x, i) => { if (co > .1) G.flow(2, 300 + i * 11, u => [x + (u > .6 ? (u - .6) * 60 * Math.sin(i * 2 + 1) : 0), MY - 84 + u * 176], .5, (px, py, k, u) => G.ion(px, py, 'Ca', '#f0b83a', 12, co * Math.min(1, u * 6, (1 - u) * 4))); }); if (ko > .1) G.flow(6, 340, u => [KX + (u > .6 ? (u - .6) * 120 : 0), MY + 88 - u * 170], .8, (px, py, k, u) => G.ion(px, py, 'K', '#c29cf4', 11, ko * Math.min(1, u * 6, (1 - u) * 4)));
    G.label(CX[1], MY - 34, 'Calcium gates: open longer', 430, 30, {fs: 18, col: '#ffd0a0', a: a * (.8 + .2 * co)}); G.label(KX, MY - 34, 'Potassium gate ends the beat', 820, 30, {fs: 17, col: '#dcc4ff', a: a * (.8 + .2 * ko)});
    // two curves on one clock, healthy in gray
    const px = 118, py = 232, pw = 764, ph = 356, X = t => px + 18 + (t + 180) / 740 * (pw - 36), v0 = py + 158, e0 = py + 318, e1 = sm(288, 320, tc), e2 = sm(425, 450, tc), YV = v => v0 - (v + 85) * .88, YE = e => e0 - e * 92, line = (f, late, t1, Y) => { c.beginPath(); for (let t = -180; t <= t1; t += 2) c.lineTo(X(t), Y(f(t, late))); c.stroke(); };
    this.panel(G, c, a, px, py, pw, ph, () => { c.fillStyle = `rgba(255,190,120,${.13 * e1})`; c.fillRect(X(88), py + 44, X(286) - X(88), ph - 64); c.strokeStyle = 'rgba(150,170,180,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(px + 10, py + 178); c.lineTo(px + pw - 10, py + 178); c.stroke(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(176,190,198,.8)'; c.lineWidth = 2.2; line(this.V, 0, 560, YV); line(this.E, 0, 560, YE); c.setLineDash([]); c.lineWidth = 3.4; c.strokeStyle = '#ffb45a'; line(this.V, 1, tc, YV); c.strokeStyle = '#7ff0a8'; line(this.E, 1, tc, YE);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X(tc), py + 40); c.lineTo(X(tc), py + ph - 12); c.stroke(); for (const [Y, f, k] of [[YV, this.V, '#ffe0b8'], [YE, this.E, '#e6fff0']]) { c.fillStyle = k; c.beginPath(); c.arc(X(tc), Y(f(tc, 1)), 6, 0, T); c.fill(); } });
    G.text(px + 14, py + 20, 'Voltage of the heart cell', {fs: 17, w: 700, col: '#ffd0a0', al: 'left', a, box: [px + 8, py + 4, px + 330, py + 38]}); G.text(px + 14, py + 196, 'EKG', {fs: 17, w: 700, col: '#a8f0c4', al: 'left', a});
    G.text(px + pw - 14, py + 20, 'Gray: healthy calcium', {fs: 16, col: '#c6d0d6', al: 'right', a, box: [px + 400, py + 4, px + pw - 8, py + 38]}); G.text((X(88) + X(286)) / 2, py + 214, 'Long flat ST', {fs: 17, w: 700, col: '#ffcf9a', a: a * e1, box: [X(88), py + 196, X(286), py + 236]});
    G.text(X(430), py + 214, 'T: late, but normal', {fs: 17, w: 700, col: '#a8f0c4', a: a * e2, box: [X(296), py + 196, X(560), py + 236]}); G.text(X(480), py + 84, 'QT 0.42 s', {fs: 19, w: 700, col: '#ffb45a', a: a * e2, box: [X(408), py + 64, X(558), py + 104]}); G.text(X(480), py + 112, 'healthy 0.36 s', {fs: 16, col: '#c6d0d6', a: a * e2, box: [X(408), py + 96, X(558), py + 130]}); }});
// heart:fontan, 24 years, tricuspid atresia: the lungs with no pump behind them, and what helps or stops the drift
S.push({id: 'fontanflow', sim: 'heart', own: 1, lv: 'Organ', title: 'Fontan circulation: blood drifts through the lungs with no pump', zin: null, zout: 'hf-neuro',
  kw: /fontan|single ventricle|univentricular|tricuspid atresia|glenn|cavopulmonary|fenestration/i,
  src: [['The Fontan circulation after 45 years: update in physiology (Heart 2016)', P('27220691')],
    ['Negative pressure ventilation raised the blood flow through the lungs by 42% after Fontan operations (Circulation 1997)', P('9403618')],
    ['Breathing moves the flow up and down, but changes the total far less than was believed (Front Cardiovasc Med 2021)', M('8374887')],
    ['Low against high tidal volume during positive pressure ventilation in a Fontan circulation (Paediatr Anaesth 2025)', P('40105302')]],
  steps: [
    {t: 'A healthy heart has two pumps in a row', d: '<b>What you see:</b> blue blood from the body arrives on the right. The <b>right ventricle</b> squeezes and pushes it through the lungs, where it gives off carbon dioxide and takes up oxygen. It comes back red, and the left ventricle sends it to the body.<br><b>The numbers:</b> the right ventricle makes about <b>25 mmHg</b> with every squeeze, the pressure in the body veins stays around <b>5 mmHg</b>, and the whole output of the heart, about 5 L a minute, passes the lungs every minute.<br><b>Why it is shown first:</b> this second pump is exactly what the patient in the next step does not have. Keep your eye on the chamber in front of the lungs.'},
    {t: 'Her Fontan: the pump for the lungs is gone', d: '<b>What you see:</b> she was born with <b>tricuspid atresia</b>. The way from the right atrium into the right ventricle never formed, so that ventricle stayed a small pouch and only one ventricle works. In three operations her body veins were sewn <b>straight onto the lung arteries</b> (Glenn for the upper body, then a tunnel for the lower body). There is no chamber in front of the lungs any more.<br><b>What moves the blood:</b> only the <b>difference</b> between the pressure in her veins, about <b>14 mmHg</b>, and the pressure in the atrium behind the lungs, about <b>7</b>. That gap of roughly 7 mmHg is her entire lung circulation. The single ventricle cannot suck the blood through: it sits downstream of the bottleneck (Heart 2016).<br><b>Why her veins must stay full:</b> a central venous pressure of 12 to 15 is <b>normal for her</b>, not overload. A diuretic, nitroglycerin, bleeding or an anesthetic that opens the veins takes away the only push she has.<br><b>The small hole:</b> a <b>fenestration</b> was left between the tunnel and the atrium as a safety valve. A little blue blood takes this short cut, which is why her oxygen saturation sits around 92% instead of 98%, and why her output does not collapse when the pressure rises.'},
    {t: 'Breathing in helps, for a moment', d: '<b>What you see:</b> the chest widens and the diaphragm moves down. The pressure inside the chest falls below the pressure in the belly and the limbs, blood is drawn toward the lungs, and the beads speed up.<br><b>How much it really adds:</b> MRI studies show that breathing mostly makes the flow <b>pulse</b>. Over a whole minute it adds far less than was once believed (Front Cardiovasc Med 2021). Still, a Fontan patient who breathes for herself does better than one a machine breathes for.<br><b>At the bedside:</b> let her breathe on her own whenever it is safe, sit her up, treat pain, and keep her calm. Her own quiet, deep breaths are a part of her circulation.'},
    {t: 'A machine breath does the opposite', d: '<b>What you see:</b> the ventilator pushes air in. Now the pressure inside the chest goes <b>up</b>, the small vessels in the lungs are pressed flat, and the beads nearly stop. The blood does not come back to the ventricle, so the blood pressure falls with every breath the machine gives.<br><b>The hard number:</b> when Fontan patients after surgery were changed from positive pressure to negative pressure ventilation, the blood flow through the lungs rose from 2.4 to 3.5 L/min/m², a gain of <b>42%</b>, with an unchanged heart rate. It fell back when the machine took over again (Circulation 1997).<br><b>If she must be ventilated:</b> the lowest mean airway pressure that works, a short breath in, low PEEP, normal CO₂, no acid and no low oxygen (both squeeze the lung vessels), and out with the tube as early as it is safe. A randomized crossover trial in 2025 found no difference between 5 and 10 mL/kg, so it is the <b>mean pressure and the resistance in the lung vessels</b> that count, not one single setting.'},
    {t: 'Her fast rhythm: the gap shrinks', d: '<b>What you see:</b> her atria circle an old surgical scar 272 times a minute and every second wave gets through, so her pulse is 136. The single ventricle has no time to fill, and the atrial kick is lost.<br><b>What that does to the gap:</b> the pressure behind the lungs rises to <b>14</b> and her vein pressure to <b>20</b>, so the push falls to about 6 mmHg. Less blood crosses the lungs: her cardiac index drops to <b>1.8 L/min/m²</b>. More blue blood takes the short cut through the fenestration, so her oxygen saturation falls from 92 to <b>88%</b>.<br><b>Why this is an emergency even though she looks fairly well:</b> a Fontan circulation has no reserve to wait out a fast rhythm, and a clot forms easily in the slow tunnel. Echo through the esophagus for clots if the rhythm has lasted more than 24 to 48 hours or nobody knows, then a synchronized shock, and anticoagulation. Rate-slowing drugs that weaken the single ventricle (verapamil, diltiazem) are a trap.'}],
  // one lung, seen from the front: apex at the top, wide base on the diaphragm, a notch on the side that faces the heart
  // one lung seen from the front: apex at the top, wide base, the notch on the side that faces the heart
  lungPath(G, x, y, w, h, s) { const c = G.ctx; c.save(); c.translate(x, y); c.scale(s, 1); c.translate(-x, -y); c.beginPath(); c.moveTo(x - w * .1, y - h);
    c.bezierCurveTo(x - w * .86, y - h * .56, x - w * 1.02, y + h * .3, x - w * .72, y + h * .9); c.quadraticCurveTo(x - w * .1, y + h * 1.06, x + w * .5, y + h * .82);
    c.bezierCurveTo(x + w * .74, y + h * .3, x + w * .3, y + h * .06, x + w * .42, y - h * .42); c.quadraticCurveTo(x + w * .34, y - h * .86, x - w * .1, y - h); c.closePath(); c.restore(); },
  lung(G, x, y, w, h, s, k) { const c = G.ctx; w *= k; h *= k; c.save(); this.lungPath(G, x, y, w, h, s); c.save(); c.clip();
    const g = c.createRadialGradient(x - s * w * .25, y - h * .34, 16, x, y, w * 1.9); g.addColorStop(0, '#f0c0c2'); g.addColorStop(.55, '#d2949c'); g.addColorStop(1, '#8a4a58'); c.fillStyle = g; c.fillRect(x - w - 9, y - h - 9, w * 2 + 18, h * 2 + 18);
    c.globalAlpha *= .3; G.lungfield(x - w - 6, y - h - 6, w * 2 + 12, h * 2 + 12, {col: '#d49aa0', sz: 17}); c.globalAlpha /= .3;
    c.strokeStyle = 'rgba(120,60,70,.3)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - w, y - h + i * h * .52); c.quadraticCurveTo(x, y - h + i * h * .52 + 18, x + w, y - h + i * h * .52 - 10); c.stroke(); } c.restore();
    c.strokeStyle = 'rgba(255,218,214,.45)'; c.lineWidth = 2.5; this.lungPath(G, x, y, w, h, s); c.stroke(); c.restore(); },
  // a small vessel that arches from the artery side of the lung to the vein side
  arc(ax, ay, bx, by, h, n = 16) { const p = []; for (let i = 0; i <= n; i++) { const u = i / n; p.push([ax + (bx - ax) * u, ay + (by - ay) * u - Math.sin(u * Math.PI) * h]); } return p; },
  draw(G) { const c = G.ctx, T = G.TAU, S0 = G.only(0), S1 = G.only(1), S2 = G.only(2), S3 = G.only(3), S4 = G.on(4), mx = a => a[0] * S0 + a[1] * S1 + a[2] * S2 + a[3] * S3 + a[4] * S4;
    G.bg('#151c24', '#05080c');
    const hr = mx([76, 78, 78, 80, 136]), hb = Math.max(0, Math.sin(G.turn('ff_b', hr / 60) * T)), rr = mx([14, 15, 15, 12, 22]), ph = Math.sin(G.turn('ff_r', rr / 60) * T), insp = Math.max(0, ph),
      pump = S0, open = 1 - S0, sq = S3 * insp, spd = mx([1, .5, .5, .45, .3]) * (1 + .6 * hb * S0) * (1 + .95 * insp * S2) * (1 - .92 * sq),
      blue = '#4a62d8', red = '#e03038', grow = 1 + .05 * (insp * (S1 + S2) - sq * .6);
    // the chest wall moves out with a breath in, and is pushed out by the machine
    for (const [x, s] of [[235, -1], [505, 1]]) { c.strokeStyle = 'rgba(220,210,196,.12)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + s * (108 + (grow - 1) * 180), 120); c.bezierCurveTo(x + s * (132 + (grow - 1) * 180), 186, x + s * (126 + (grow - 1) * 180), 252, x + s * 96, 306); c.stroke(); }
    for (const [x, s] of [[235, -1], [505, 1]]) this.lung(G, x, 182, 96, 108, s, grow);
    G.duct([[370, -16], [370, 46], [370, 100]], 12, {wall: '#8a4a48', lum: '#20313d', wt: 6}); G.duct([[370, 100], [326, 114], [298, 128]], 8, {wall: '#8a4a48', lum: '#20313d', wt: 5}); G.duct([[370, 100], [414, 114], [442, 128]], 8, {wall: '#8a4a48', lum: '#20313d', wt: 5});
    if (S2 + S3 > .02) G.flow(8, 21, u => [370, -20 + u * 120], .9, (x, y, i) => G.dot(x + (hash(i) - .5) * 12, y, 5, S3 > .4 ? '#9fd8ff' : '#bfe8ff', 6, (S2 + S3) * Math.max(.12, insp)));
    if (S3 > .02) { c.save(); c.globalAlpha *= S3; c.fillStyle = 'rgba(10,20,28,.95)'; c.beginPath(); c.roundRect(24, 14, 178, 90, 12); c.fill(); c.strokeStyle = 'rgba(150,200,230,.5)'; c.lineWidth = 2; c.stroke(); G.text(113, 40, 'Ventilator', {fs: 17, w: 700, col: '#bfe6ff', raw: 1}); G.text(113, 68, 'Breath in +' + Math.round(8 + 20 * insp) + ' cmH\u2082O', {fs: 15, col: '#ffd27a', raw: 1}); G.text(113, 92, 'PEEP 8', {fs: 15, col: '#cfdbe4', raw: 1}); c.restore(); G.duct([[202, 52], [300, 14], [364, -6]], 8, {wall: '#5a6a78', lum: '#16202a', wt: 4, a: S3}); }
    // the lung arteries out to both lungs, and the small vessels inside each lung
    const PA = [[150, 338], [370, 318], [652, 330]];
    G.duct(PA, 13, {wall: '#6d6fae', lum: '#1c2454', wt: 8});
    for (const [x, s] of [[235, -1], [505, 1]]) { const ax = x + s * 70, vx2 = x - s * 72;
      G.duct([[ax, 334], [ax, 306], [ax, 282]], 8, {wall: '#6d6fae', lum: '#1c2454', wt: 5});
      const caps = [0, 1, 2, 3].map(i => this.arc(ax, 280, vx2, 282, [46, 74, 100, 62][i] + i * 2));
      caps.forEach((p, i) => G.duct(p, (3.6 - 2.2 * sq) * (1 + .05 * Math.sin(G.t * 2 + i)), {wall: '#9a7aa8', lum: '#34265e', wt: Math.max(1.4, 3.2 - 2 * sq)}));
      caps.forEach((p, i) => G.flow(Math.round(3 + 3 * (1 - sq)), 30 + i + (s > 0 ? 7 : 0), u => G.along(p, u), .2 + .55 * spd, (px, py, k, u) => G.rbc(px, py, 6 - 2 * sq, k, G.mix(blue, red, Math.min(1, u * 1.7)), 1 - sq * .45)));
      G.duct([[vx2, 282], [vx2 - s * 4, 306], [vx2 - s * 8, 330]], 8, {wall: '#c0606a', lum: '#5a1018', wt: 5}); }
    // the veins back from the lungs to the one atrium
    const PVL = [[315, 324], [382, 372], [486, 396], [566, 404]], PVR = [[425, 324], [452, 360], [520, 390], [572, 402]];
    G.duct(PVL, 11, {wall: '#c0606a', lum: '#5a1018', wt: 7}); G.duct(PVR, 11, {wall: '#c0606a', lum: '#5a1018', wt: 7});
    // the body veins: upper body from above, lower body through the tunnel, both onto the lung artery
    const SVC = [[950, 92], [864, 176], [772, 258], [670, 322]], IVC = [[950, 580], [872, 496], [796, 410], [680, 338]];
    G.duct(SVC, 13, {wall: '#6d6fae', lum: '#1c2454', wt: 8}); G.duct(IVC, 14, {wall: '#c9cfd8', lum: '#1c2454', wt: 8});
    // a healthy heart has a right ventricle here, and it pumps
    if (pump > .02) { c.save(); c.globalAlpha *= pump; const k = 1 - .1 * hb; c.translate(770, 372); c.scale(k, k); c.translate(-770, -372); G.blobPath(770, 372, 72, 56, 5, .08); const g = c.createRadialGradient(754, 358, 12, 770, 372, 84); g.addColorStop(0, '#9a3a44'); g.addColorStop(1, '#6a1c26'); c.fillStyle = g; c.fill(); c.strokeStyle = '#4a101a'; c.lineWidth = 3; c.stroke(); c.restore(); }
    // the one atrium and the one working ventricle
    const vx = 548, vy = 468, k = 1 - .07 * hb; c.save(); c.translate(vx, vy); c.scale(k, k); c.translate(-vx, -vy); const gv = c.createRadialGradient(vx - 22, vy - 26, 14, vx, vy, 108); gv.addColorStop(0, '#5a1018'); gv.addColorStop(.5, '#4a0e15'); gv.addColorStop(.57, '#d07a74'); gv.addColorStop(1, '#7a262c'); c.fillStyle = gv; c.beginPath(); c.moveTo(vx - 82, vy - 66); c.bezierCurveTo(vx - 110, vy + 18, vx - 38, vy + 100, vx + 24, vy + 98); c.bezierCurveTo(vx + 94, vy + 76, vx + 102, vy - 30, vx + 66, vy - 74); c.closePath(); c.fill(); c.restore();
    G.blobPath(608, 396, 48, 32, 9, .07); const ga = c.createRadialGradient(596, 388, 8, 608, 396, 54); ga.addColorStop(0, '#a84a52'); ga.addColorStop(1, '#6e2028'); c.fillStyle = ga; c.fill(); c.strokeStyle = '#4a101a'; c.lineWidth = 2.5; c.stroke();
    const FEN = [[796, 408], [722, 404], [652, 396]]; if (open > .02) G.duct(FEN, 7, {wall: '#b07a86', lum: '#2c2448', wt: 5, a: open});
    const AO = [[vx - 62, vy - 40], [400, 468], [220, 506], [40, 520]]; G.duct(AO, 13, {wall: '#c0606a', lum: '#5a1018', wt: 8});
    // the blood on its way
    const run = (P, n, seed, col, k2) => G.flow(n, seed, u => { const e = G.along(P, u); return [e[0] + Math.sin(u * 31 + seed) * 6, e[1] + Math.cos(u * 27) * 5]; }, .04 + .34 * spd * (k2 || 1), (x, y, i) => G.rbc(x, y, 9, i, col));
    run(SVC, 9, 1, blue); run(IVC, 12, 2, blue); run(PA.slice(0, 2).reverse(), 6, 3, blue); run(PA.slice(1).reverse(), 7, 4, blue);
    run(PVL, 9, 5, red, 1); run(PVR, 6, 6, red, 1); run(AO, 10, 7, red, 1.4);
    { const cr = open * (S4 + (S1 + S2 + S3) * .34); if (cr > .04) G.flow(5, 8, u => G.along(FEN, u), .45 + .5 * S4, (x, y, i) => G.rbc(x, y, 8, i, blue, cr)); }
    // what the picture shows
    G.label(180, 140, 'Lungs', 96, 76, {fs: 18, col: '#ffd0d0', a: 1 - S3});
    G.label(vx - 6, vy + 30, 'One ventricle: it pumps the body, not the lungs', 420, 566, {fs: 17});
    G.label(872, 496, 'Tunnel from the lower body', 790, 562, {fs: 16, col: '#cfe0ec', a: open});
    G.label(864, 176, 'Upper body vein, sewn onto the lung artery', 706, 130, {fs: 16, col: '#cfe0ec', a: open});
    G.label(722, 404, S4 > .4 ? 'Small hole: more blue blood crosses here' : 'Small hole: a safety valve', 756, 462, {fs: 16, col: '#9fd8ff', a: open * .9});
    G.label(46, 520, 'To the body', 112, 566, {fs: 16, col: '#ffc0b8'});
    if (pump > .1) G.label(770, 372, 'Right ventricle: the pump for the lungs', 706, 462, {fs: 17, col: '#ffd0c0', a: pump});
    else G.label(672, 326, 'No pump here: the veins open into the lung arteries', 626, 254, {fs: 17, col: '#ffd34a', a: open * (S1 + S2)});
    if (sq > .2) G.label(505, 200, 'Lung vessels pressed flat', 498, 126, {fs: 17, col: '#ff9a8a', a: sq});
    if (S2 * insp > .2) G.label(235, 252, 'Breathing in draws blood toward the lungs', 250, 112, {fs: 17, col: '#8affb0', a: S2 * insp});
    const n = G.step, vP = [5, 14, 14, 17, 20][n], aP = [5, 7, 7, 9, 14][n], fl = ['Through the lungs 5.0 L/min, pumped', 'Through the lungs: slow and steady', 'Flow rises with every breath in', 'Flow almost stops with each machine breath', 'Through the lungs: cardiac index 1.8'][n], sat = [98, 92, 93, 90, 88][n];
    G.readout(650, 36, 300, [[n ? 'Vein pressure ' + vP + ' mmHg' : 'Body veins 5 mmHg, lung artery 25/10', n > 2 ? rd : n ? am : g1], ['Pressure behind the lungs ' + aP, wt], [n ? 'Push through the lungs ' + (vP - aP) + ' mmHg' : 'The right ventricle does the pushing', n && vP - aP < 7 ? rd : g1], [fl, n > 2 ? rd : wt], ['SpO\u2082 ' + sat + '%', sat < 92 ? rd : sat < 96 ? am : g1]], 15); }});
// heart:ebstein, 24 years: the valve that never came loose from the wall, the huge right atrium, the hole between the atria, and the cone repair
S.push({id: 'ebsteinvalve', sim: 'heart', own: 1, lv: 'Organ', title: 'Ebstein anomaly: a tricuspid valve that stayed stuck to the wall', zin: null, zout: 'conduct',
  kw: /ebstein|delamination|atrialized|cone repair|tricuspid valve displaced/i,
  src: [['Ebstein anomaly in the adult patient (Cardiol Clin 2020)', P('32622490')],
    ['The congenital tricuspid valve spectrum: from Ebstein to dysplasia (World J Pediatr Congenit Heart Surg 2020)', P('33164686')],
    ['The cone repair, 100 patients (Semin Thorac Cardiovasc Surg Pediatr Card Surg Annu 2012)', P('22424507')],
    ['Closing the atrial hole in an adult with Ebstein anomaly and low oxygen on exercise (Int Heart J 2020)', P('32418968')]],
  steps: [
    {t: 'Before birth: the leaflets peel off the wall', d: '<b>What you see:</b> the right ventricle of an unborn child. The three leaflets of the tricuspid valve are not sewn on from outside. They are <b>cut free from the inner layer of the muscle</b> between about week 5 and week 12, like peeling a layer off a wall. When the peeling is finished each leaflet hangs from the <b>true valve ring</b>, the line where atrium and ventricle meet, and can open and shut.<br><b>Why this matters:</b> in Ebstein anomaly this peeling stops halfway. The leaflets stay partly glued to the muscle, far below the ring (Cardiol Clin 2020).'},
    {t: 'Her valve: stuck far too low', d: '<b>What you see:</b> her septal and posterior leaflets never came loose. They sit on the wall about <b>24 mm below the true ring</b>. The front leaflet did come free and grew large, like a sail.<br><b>How it is measured:</b> on ultrasound, the distance between the mitral and the tricuspid hinge, divided by body surface area. <b>8 mm/m² or more</b> makes the diagnosis; hers is far past that.<br><b>The part in between:</b> the piece of ventricle above the working valve now belongs to the atrium (it is called <b>atrialized</b>). Its wall is thin and it does not pump. The part of the ventricle that is left to do the work is small.<br><b>What this costs her:</b> a smaller pumping chamber, a valve that leaks, and a huge right atrium.'},
    {t: 'One beat: the blood runs backward', d: '<b>What you see:</b> the ventricle squeezes. The leaflets cannot meet, so a large part of the blood is pushed <b>back into the right atrium</b> instead of on to the lungs. The thin atrialized part bulges with it.<br><b>What it sounds and feels like:</b> a murmur at the left lower edge of the breastbone that gets louder when she breathes in, and big waves in the veins of her neck.<br><b>The slow circle:</b> every beat that goes backward is a beat that does not reach her lungs. The right atrium stretches, and a stretched atrium makes extra pathways and rhythm problems easier, which is why so many of these patients have both.'},
    {t: 'The hole between the atria', d: '<b>What you see:</b> a hole in the wall between the two atria, which about <b>half</b> of these patients have. With every backward beat the pressure in the right atrium climbs above the pressure in the left, and blue blood crosses to the red side, straight past the lungs.<br><b>Her numbers:</b> when she strains, right 15 and left 8 mmHg, roughly 26 of every 100 drops cross, and her oxygen saturation falls to <b>86%</b>. When she is calm, 11 against 8, about 19 of 100, and <b>91%</b>.<br><b>Why she goes blue on effort and not at rest:</b> exercise raises the pressure in the right atrium more than in the left, so the crossing gets bigger exactly when she needs oxygen most (Int Heart J 2020).<br><b>Careful:</b> closing the hole can help the blueness, but it takes away a safety valve in a heart with a weak right side, so it is tested first with a balloon.'},
    {t: 'A bubble in the line goes the wrong way', d: '<b>What you see:</b> a small air bubble from an intravenous line drifts into the right atrium. In a normal heart the lungs would catch it. Here the hole lets it cross to the left side, and from there it travels with the blood to the <b>brain</b>.<br><b>What it does:</b> a bubble big enough can block a small artery and cause a stroke. The same is true for a clot from a leg vein (a paradoxical embolism).<br><b>What prevents it:</b> an <b>air filter</b> on every intravenous line, all air cleared from syringes and tubing, and care with any central line. For a patient with a known right-to-left shunt this is a standing order, not a preference.'},
    {t: 'Cone repair: the valve is rebuilt', d: '<b>What you see:</b> the surgeon frees all the leaflet tissue from the wall, rolls it into a <b>cone</b> and sews the rim back onto the <b>true ring</b>, where it should have been. The hole between the atria is closed at the same time, and the huge atrium is trimmed.<br><b>What it gives back:</b> a valve that shuts, the atrialized part returned to the ventricle, and no more blue blood crossing: her saturation goes to <b>98%</b>.<br><b>The numbers behind it:</b> in the first series of 100 cone repairs, 3 of 100 died in hospital and no patient needed an artificial valve afterwards. It is now the preferred operation (2012, 2020).<br><b>After the operation:</b> rhythm problems can stay, so the extra pathway is usually ablated before or during the operation, and she keeps lifelong follow-up.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at;
    const S0 = G.only(0), S1 = G.only(1), S2 = G.only(2), S3 = G.only(3), S4 = G.only(4), S5 = G.on(5), mx = a => a[0] * S0 + a[1] * S1 + a[2] * S2 + a[3] * S3 + a[4] * S4 + a[5] * S5;
    G.bg('#1b1016', '#05080c');
    const peel = S0 ? 1 - Math.min(1, Math.max(0, (since - 1.6) / 4)) : 0,          // before birth the leaflet comes away from the muscle
      stuck = Math.max(mx([0, 1, 1, 1, 1, 0]), peel), bg = mx([.96, 1.06, 1.12, 1.12, 1.12, .98]), hole = mx([0, 0, 0, 1, 1, 0]), leak = mx([0, .3, 1, .8, .7, .04]),
      hr = 78, ph = G.turn('eb_h', hr / 60) % 1, sys = ph < .4 ? Math.sin(ph / .4 * Math.PI) : 0, blue = '#4a62d8', red = '#e03038', RING = 296, LOW = RING + 120 * stuck,
      ARX = 152 * bg, ARY = 108 * bg, AX = 318, AY = 170, SPX = 466, SPW = 58, MUS = '#93353c', LUM = '#490d16';
    const RA = (k = 0) => { c.beginPath(); c.ellipse(AX, AY, ARX - k, ARY - k, 0, 0, T); };
    const RV = (k = 0) => { c.beginPath(); c.moveTo(194 + k, RING - 40); c.bezierCurveTo(200 + k, 400, 258 + k, 524, 344, 556 - k); c.bezierCurveTo(424, 520, 466 - k, 414, 470 - k, RING - 40); c.closePath(); };
    const LA = (k = 0) => { c.beginPath(); c.ellipse(650, 188, 126 - k, 96 - k, 0, 0, T); };
    // muscle first, then the space inside: atrium and the stretched part above the valve share one space
    const wall = c.createLinearGradient(120, 40, 700, 560); wall.addColorStop(0, '#9c3a42'); wall.addColorStop(.5, '#84313a'); wall.addColorStop(1, '#5d1c22');
    c.save(); c.beginPath(); c.rect(0, 0, SPX + 2, 600); c.clip(); c.fillStyle = wall; RA(); c.fill(); RV(); c.fill(); c.restore();
    c.save(); c.beginPath(); c.rect(SPX + SPW - 2, 0, 1000, 600); c.clip(); c.fillStyle = wall; LA(); c.fill(); c.restore();
    c.fillStyle = wall; c.beginPath(); c.moveTo(SPX, 92); c.lineTo(SPX + SPW, 92); c.lineTo(SPX + SPW, 404); c.quadraticCurveTo(SPX + SPW / 2, 456, SPX, 404); c.closePath(); c.fill();
    G.duct([[212, 392], [126, 366], [92, 258], [108, 142]], 17, {wall: '#7f87c8', lum: '#1d2658', wt: 9});   // the way on to the lungs
    G.duct([[742, 274], [800, 322], [858, 366]], 17, {wall: '#c4666f', lum: '#5a1018', wt: 9});               // and from the left atrium on to the body
    c.save(); RV(9); c.clip(); c.fillStyle = LUM; c.fillRect(150, RING - 60, 360, 340);
    c.fillStyle = G.rgba('#b07482', .5 * stuck); c.fillRect(150, RING - 60, 360, LOW - RING + 60);            // the stretched part: paler and thinner
    c.restore();
    c.save(); c.beginPath(); c.rect(0, 0, SPX - 7, 600); c.clip(); c.fillStyle = LUM; RA(9); c.fill(); c.restore();
    c.save(); c.beginPath(); c.rect(SPX + SPW + 7, 0, 1000, 600); c.clip(); c.fillStyle = '#5c1019'; LA(8); c.fill(); c.restore();
    c.save(); c.globalAlpha *= .3; c.strokeStyle = '#ffd8c8'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const u = i / 8; c.beginPath(); c.moveTo(210 + u * 16, LOW + 20 + u * 60); c.quadraticCurveTo(300, LOW + 120 + u * 90, 440 - u * 20, LOW + 30 + u * 70); c.stroke(); } c.restore();   // muscle bands inside the pumping chamber
    if (stuck > .04) { c.save(); c.globalAlpha *= stuck; c.strokeStyle = '#ffd0c0'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(186, RING); c.lineTo(SPX - 2, RING); c.stroke(); c.restore(); }
    // the hole between the atria, and the patch that closes it
    if (hole > .04) { c.save(); c.globalAlpha *= hole; c.fillStyle = '#100711'; c.fillRect(SPX - 3, 150, SPW + 6, 42); c.strokeStyle = 'rgba(255,220,200,.35)'; c.lineWidth = 2; c.strokeRect(SPX - 3, 150, SPW + 6, 42); c.restore(); }
    if (S5 > .2) { c.save(); c.globalAlpha *= S5; c.fillStyle = '#d8e4ec'; c.fillRect(SPX - 6, 146, SPW + 12, 50); c.strokeStyle = '#8fa3b2'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(SPX - 10, 154 + i * 12); c.lineTo(SPX + SPW + 10, 154 + i * 12); c.stroke(); } c.restore(); }
    // the leaflets: a sail that hangs from the ring, and two that never came off the wall
    const open = sys < .18 ? 1 : 0, ax = 196 + 30 * stuck, tipx = 368 + 30 * (1 - open), tipy = LOW - 54 * open;
    const sail = (x0, y0, x1, y1, w0, w1) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mxp = (x0 + x1) / 2 + nx * 18, myp = (y0 + y1) / 2 + ny * 18;
      c.beginPath(); c.moveTo(x0 + nx * w0, y0 + ny * w0); c.quadraticCurveTo(mxp + nx * w1, myp + ny * w1, x1 + nx * w1 * .5, y1 + ny * w1 * .5); c.lineTo(x1 - nx * w1 * .5, y1 - ny * w1 * .5); c.quadraticCurveTo(mxp - nx * w1, myp - ny * w1, x0 - nx * w0, y0 - ny * w0); c.closePath();
      c.fillStyle = '#f2e0cc'; c.fill(); c.strokeStyle = '#c9a98c'; c.lineWidth = 1.5; c.stroke(); };
    sail(ax, LOW, tipx, tipy, 7, 5); sail(SPX - 6, LOW, 430 - 34 * open, LOW - 18 * open, 6, 4);
    if (stuck > .04) { c.save(); c.globalAlpha *= stuck; c.fillStyle = 'rgba(244,228,210,.9)';
      for (const [x0, x1] of [[199, 219], [471, 455]]) { c.beginPath(); c.moveTo(x0, RING + 4); c.lineTo(x1, LOW); c.lineTo(x1 + (x1 > x0 ? -9 : 9), LOW); c.lineTo(x0 + (x1 > x0 ? 9 : -9), RING + 4); c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(255,240,226,.55)'; c.lineWidth = 1.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(206 + i * 4, RING + 18 + i * 20); c.lineTo(224 + i * 5, RING + 26 + i * 20); c.stroke(); } c.restore(); }
    for (const [x, y] of [[196, RING], [SPX - 4, RING]]) G.dot(x, y, 7, '#ffe8c0', 7);
    // blood: in from the body, through the valve, out to the lungs, and the part that is pushed back
    const IN = [[0, 58], [118, 92], [236, 126]];
    G.duct(IN, 15, {wall: '#6d6fae', lum: '#1c2454', wt: 8});
    G.flow(6, 1, u => G.along(IN, u), .26, (x, y, i) => G.rbc(x, y, 9, i, blue));
    G.flow(9, 2, u => [268 + u * 90 + Math.sin(u * 16) * 12, 168 + u * (LOW - 168)], .3 * (1 - sys * .8), (x, y, i) => G.rbc(x, y, 9, i, blue, open * .9 + .1));
    G.flow(7, 6, u => G.along([[300, LOW + 60], [240, 460], [196, 398], [124, 366], [94, 252], [108, 142]], u), .3 * (1 - leak * .6), (x, y, i) => G.rbc(x, y, 9, i, blue));
    if (leak > .08) { c.save(); c.globalAlpha *= leak * (.2 + .8 * sys) * .5; const jg = c.createLinearGradient(tipx - 20, LOW, 250, 140); jg.addColorStop(0, 'rgba(120,150,255,.8)'); jg.addColorStop(1, 'rgba(120,150,255,0)'); c.fillStyle = jg; c.beginPath(); c.moveTo(tipx - 10, LOW + 4); c.lineTo(tipx - 44, LOW - 4); c.lineTo(214, 126); c.lineTo(330, 112); c.closePath(); c.fill(); c.restore(); }
    if (leak > .05) G.flow(Math.round(5 + 9 * leak), 3, u => [tipx - 34 - u * 66 + Math.sin(u * 9) * 14, LOW - u * (LOW - 140)], .5, (x, y, i) => G.rbc(x, y, 10, i, blue, leak * (.35 + .65 * sys)));
    if (hole > .05) { const cr = hole * (S3 && since >= 8 ? .6 : 1); G.flow(7, 4, u => [SPX - 20 + u * 200, 170 + Math.sin(u * 8) * 14], .45, (x, y, i) => G.rbc(x, y, 9, i, blue, cr)); }
    G.flow(6, 5, u => G.along([[742, 274], [800, 322], [858, 366]], u), .3, (x, y, i) => G.rbc(x, y, 10, i, G.mix(red, blue, .3 * hole)));
    // a bubble from the line, and the filter that stops it
    if (S4 > .04) { const filt = Math.min(1, Math.max(0, (since - 8) / 1.5)), BP = [[0, 58], [118, 92], [236, 126], [380, 150], [SPX + 29, 171], [650, 188], [812, 330], [876, 254], [898, 172]];
      c.save(); c.globalAlpha *= S4;
      if (filt > .05) { c.save(); c.globalAlpha *= filt; c.fillStyle = '#cfe0ec'; c.beginPath(); c.ellipse(96, 84, 19, 13, .3, 0, T); c.fill(); c.strokeStyle = '#6a7a88'; c.lineWidth = 3; c.stroke(); c.restore(); }
      G.flow(2, 9, u => G.along(BP, filt > .5 ? Math.min(u, .105) : u), .16, (x, y) => { G.glow(x, y, 26, '#bfe8ff', .65); G.dot(x, y, 10, '#eaf6ff', 9); });
      c.strokeStyle = 'rgba(190,226,255,.55)'; c.lineWidth = 3; c.beginPath(); c.ellipse(906, 118, 76, 62, 0, 0, T); c.stroke(); c.globalAlpha *= .8; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(876 + (i % 3) * 30, 94 + Math.floor(i / 3) * 26, 17, .3 + i, 3.6 + i); c.stroke(); } c.restore(); }
    G.label(AX - 20, AY, 'Right atrium', 230, 58, {fs: 17, col: '#cfe0ec'});
    G.label(650, 188, 'Left atrium', 700, 72, {fs: 17, col: '#ffd0d0'});
    G.label(98, 200, 'To the lungs', 86, 70, {fs: 15, col: '#bfc8ff'});
    G.label(856, 362, 'To the body', 904, 306, {fs: 15, col: '#ffc0c0'});
    G.label(344, 470, stuck > .5 ? 'What is left of the pumping chamber' : 'Right ventricle', 338, 572, {fs: 16, col: '#ffd0c0'});
    if (stuck > .4) { G.label(300, (RING + LOW) / 2, 'Thin wall: this part now works as atrium', 150, 252, {fs: 16, col: '#ffd34a', a: stuck});
      c.save(); c.globalAlpha *= stuck; G.arrow(262, RING + 6, 262, LOW - 6, '#ffd34a', 4); G.arrow(262, LOW - 6, 262, RING + 6, '#ffd34a', 4); G.text(262, (RING + LOW) / 2 - 10, '24 mm', {fs: 16, w: 700, col: '#ffd34a'}); c.restore(); }
    if (S1 > .3) G.label(196, RING, 'True valve ring', 180, 212, {fs: 15, col: '#ffe8c0', a: S1});
    if (S0 > .3) G.label(216, (RING + LOW) / 2 || RING + 30, peel > .5 ? 'Still glued to the muscle' : 'Peeled free: it hangs from the ring', 252, 572, {fs: 17, col: '#8affb0', a: S0});
    if (hole * (1 - S5) > .3) G.label(SPX + 29, 171, 'Hole between the atria', 580, 74, {fs: 16, col: '#9fd8ff', a: hole * (1 - S5)});
    if (S5 > .3) G.label(SPX + 29, 171, 'Hole closed with a patch', 580, 74, {fs: 16, col: '#8affb0', a: S5});
    if (S4 > .3) G.label(906, 118, 'To the brain', 890, 236, {fs: 16, col: '#bfe6ff', a: S4});
    if (leak * sys > .25) G.label(tipx - 70, LOW - 86, 'Blood runs back into the atrium', 426, 96, {fs: 17, col: '#ff9a8a', a: Math.min(1, leak * sys * 1.6)});
    const n = G.step, hard = !(n === 3 && since >= 8), ra = n === 3 ? (hard ? 15 : 11) : n === 4 ? 14 : 12, la = 8, cross = n === 3 ? (hard ? 26 : 19) : n === 4 ? 22 : 0, sat = n === 5 ? 98 : n === 3 ? (hard ? 86 : 91) : n === 4 ? 88 : n ? 91 : 98;
    const rows = n === 0 ? [['Week 5 to 12: the valve is being made', wt], ['Each leaflet is cut free from the muscle', wt], ['It ends up hanging from the true ring', g1]]
      : n === 1 ? [['Valve 24 mm below the true ring', rd], ['8 mm/m\u00b2 or more makes the diagnosis', wt], ['SpO\u2082 ' + sat + '%', am]]
      : n === 2 ? [['A large part of each beat goes backward', rd], ['Right atrium: big and stretched', am], ['SpO\u2082 ' + sat + '%', am]]
      : n === 3 ? [[hard ? 'When she strains' : 'When she is calm', hard ? rd : g1], ['Right atrium ' + ra + ' mmHg, left atrium ' + la, ra > la + 4 ? rd : wt], [cross + ' of every 100 drops cross the hole', cross > 20 ? rd : am], ['SpO\u2082 ' + sat + '%', sat < 90 ? rd : am]]
      : n === 4 ? [['An air filter belongs on every line', g1], ['A bubble that crosses goes to the brain', rd], ['A clot from a leg vein travels the same way', wt]]
      : [['Leaflets freed and sewn at the true ring', g1], ['Hole closed, big atrium trimmed', g1], ['No blue blood crossing: SpO\u2082 98%', g1]];
    G.readout(612, 430, 368, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:chb, 84 years: the one bridge between atria and ventricles, how it is lost, and what is left
S.push({id: 'hisbridge', sim: 'heart', lv: 'Organ', title: 'The only bridge: the His bundle under the aortic valve', zin: 'myo-ap', zout: 'conduct',
  kw: /his bundle|conduction axis|escape rhythm|complete heart block|stokes.?adams|pacemaker wire|dual chamber/i,
  src: [['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', P('30412709')],
    ['The septal atrioventricular junction region, imaging review 2016', P('27740897')],
    ['Escape rhythms in complete heart block, 2026', M('12873679')],
    ['AHA adult advanced life support guideline, 2025', P('41122884')]],
  steps: [
    {t: 'One bridge, right under the aortic valve', d: '<b>What you see:</b> the muscle of the atria and the muscle of the ventricles are separated by a ring of fibrous tissue that carries no signal. Only one strand of cells crosses it: the <b>His bundle</b>. It leaves the AV node, pierces the membranous part of the septum <b>directly under the aortic valve</b>, runs a centimeter along the crest of the septum and then splits into a right branch and a left one, which itself fans out into a front and a back half.<br><b>Why that spot matters:</b> the bundle lies a few millimeters from the aortic and the tricuspid valve, which is why valve surgery, TAVR and an abscess there can all cut it.<br><b>The numbers here:</b> his atria fire 82 times a minute, each beat waits 0.16 s in the node, and the ventricles answer 82 times. The beat is narrow, because the wires deliver the signal everywhere at almost the same moment.'},
    {t: 'Calcium and scar take the first branch', d: '<b>What you see:</b> pale lumps of calcium and scar in the skeleton of the heart, right where the bundle and its branches run. Over decades the fibrous ring stiffens and grows into the wires beside it.<br><b>What it does first:</b> the <b>right branch</b> is thin and alone in the right ventricle, so it usually goes first. The signal then has to cross from left to right through ordinary muscle, which is slow: the beat becomes <b>wide</b>, 0.12 s or more.<br><b>At the bedside:</b> nothing is felt. An EKG taken for another reason shows a right bundle branch block, often with one half of the left branch gone as well.<br><b>Why it is a warning:</b> two of the three ways down are already lost. Everything now depends on the last half branch.'},
    {t: 'The last branch fails: nothing gets through', d: '<b>What you see:</b> the wave from the atria reaches the bundle and stops at the scar. The red cross is where it dies. Above it the atria go on at <b>82 a minute</b>, undisturbed; below it, silence.<br><b>On the EKG:</b> P waves march through at their own pace and have no relation to what the ventricles do. This is <b>complete (third degree) block</b>.<br><b>How to recognize it in seconds:</b> the distance from P to P is regular, the distance from beat to beat is regular, and the distance between a P and the next beat changes all the time.<br><b>What it is not:</b> a slow pulse with a P wave before every beat is only sinus bradycardia. The test is whether the P waves keep their own rhythm through the beats.'},
    {t: 'A cell deep in the wall takes over at 34', d: '<b>What you see:</b> a single cell low in the septum on the right side, beside the dead right branch, starts to fire on its own. His twelve leads say where it is: the spare beat points down in V1 and up in lead I, which is what a beat starting on the right side looks like. Every heart muscle cell can do this, but the lower the cell sits, the slower and the less reliable it is: cells near the AV node manage 40 to 60 a minute, cells down here only <b>20 to 40</b>.<br><b>Why the beat is wide and late:</b> the signal does not use the wires at all. It creeps from cell to cell through ordinary muscle, so the two ventricles squeeze one after the other instead of together.<br><b>What it costs him:</b> 34 beats a minute with fuller beats gives roughly 3.4 liters a minute instead of 5. His pressure is 82/50, he is dizzy, cold and slow to answer.<br><b>Why atropine often fails:</b> atropine works on the AV node. This block is below it, and this escape source does not listen to the vagus nerve at all.'},
    {t: 'The escape source stops: seven seconds', d: '<b>What you see:</b> the escape cell falls silent. The atria carry on, the ventricles do nothing, and the clock runs. After <b>6 to 8 seconds</b> without a beat the brain has used up its oxygen and he drops where he stands. This is a Stokes-Adams attack.<br><b>Why he comes round:</b> lying flat, blood reaches the head again and the escape source usually restarts, so he wakes within seconds, often with no warning of the next one.<br><b>What has to happen now:</b> pads on the chest, pacing started, atropine tried but not waited for, and a temporary wire or a permanent pacemaker without delay. An escape rhythm this low can stop for good.<br><b>What not to give:</b> beta blockers, diltiazem, verapamil and digoxin. Check the potassium and the drug list first, because a reversible cause changes the plan.'},
    {t: 'Two wires: 82 for 82', d: '<b>What you see:</b> two leads through a vein from the shoulder. One tip sits in the right atrium, the other at the tip of the right ventricle. The upper one <b>listens</b>. Each time his own P wave arrives, the device waits 0.16 s, exactly the pause the AV node used to make, and then fires the lower wire.<br><b>Why not simply pace at a fixed rate:</b> because his sinus node is healthy. Following it keeps the atrium and the ventricle in step and lets his rate rise when he walks. At rest that means 82 P waves and 82 beats.<br><b>Why the beat is still wide:</b> the signal starts in one spot in the right ventricle and spreads through muscle, like the escape beat did. Pressure and mind recover anyway: 112/66.<br><b>What to check afterwards:</b> a wide beat after every spike, a pulse you can feel with each one, and a chest X-ray for the position of the leads.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    G.bg('#1b1014', '#050307');
    const pd = 60 / 82, ed = 60 / 34, pace = n === 5, live = n <= 1 || pace, rbDead = n >= 1, allDead = n >= 2,
      quiet = n === 4 ? (since % 9.5) < 7 : false, esc = (n === 2 && since > 3) || n === 3 || (n === 4 && !quiet),
      u = (G.turn('hb_a', 1 / pd)) % 1, eu = (G.turn('hb_e', 1 / ed)) % 1, trav = cl((u - .1) / .26);
    const HIS = [[400, 182], [364, 204], [342, 244], [330, 292]], RB = [[330, 292], [354, 330], [366, 400], [378, 466], [400, 516]],
      LBA = [[330, 292], [296, 306], [262, 316], [222, 332]], LBP = [[330, 292], [294, 330], [272, 410], [250, 470]], LBS = [[330, 292], [300, 350], [286, 440], [284, 512]],
      SCAR = G.along(HIS, .8), ECC = [356, 486];   // his spare beat points down in V1 and up in lead I: it starts on the right side, low in the septum
    // the ventricles in section: muscle, then the two cavities, with the septum left standing between them
    c.save(); const mg = c.createLinearGradient(60, 120, 520, 560); mg.addColorStop(0, '#9c3a42'); mg.addColorStop(.6, '#7e2f37'); mg.addColorStop(1, '#5a1b21');
    c.fillStyle = mg; c.beginPath(); c.moveTo(262, 140); c.bezierCurveTo(96, 168, 54, 384, 196, 532); c.bezierCurveTo(258, 576, 396, 572, 446, 512); c.bezierCurveTo(520, 420, 498, 214, 404, 156); c.closePath(); c.fill();
    c.fillStyle = '#44101a'; c.beginPath(); c.ellipse(176, 372, 84, 152, .06, 0, T); c.fill(); c.beginPath(); c.ellipse(432, 362, 54, 126, -.08, 0, T); c.fill();
    c.strokeStyle = 'rgba(255,190,170,.18)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(108 + i * 5, 300 + i * 34); c.quadraticCurveTo(200, 340 + i * 30, 252 - i * 4, 300 + i * 32); c.stroke(); } c.restore();
    // right atrium above, with the sinus node, and the ring of fibrous tissue that carries no signal
    c.save(); c.fillStyle = '#8e3038'; c.beginPath(); c.ellipse(452, 116, 96, 58, -.12, 0, T); c.fill(); c.fillStyle = '#4e1018'; c.beginPath(); c.ellipse(452, 116, 84, 46, -.12, 0, T); c.fill(); c.restore();
    c.save(); c.strokeStyle = '#e8dcc8'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 168); c.quadraticCurveTo(360, 196, 462, 172); c.stroke(); c.restore();
    G.label(300, 176, 'Fibrous ring: carries no signal', 140, 126, {fs: 15, col: '#e8dcc8'});
    // the aortic valve sits right on top of the bundle
    c.save(); c.translate(330, 126); c.fillStyle = '#c96a70'; c.beginPath(); c.ellipse(0, 0, 46, 22, 0, 0, T); c.fill(); c.fillStyle = '#f2e0cc';
    for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 30 - 14, -4); c.quadraticCurveTo(i * 30, 20, i * 30 + 14, -4); c.closePath(); c.fill(); } c.restore();
    G.label(330, 126, 'Aortic valve', 208, 74, {fs: 15, col: '#ffd9c8'});
    // the wires: gold where they work, gray where scar has taken them
    const cord = (P, dead, w = 7) => { c.save(); c.strokeStyle = dead ? '#8b8178' : '#f2c450'; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; if (!dead) { c.shadowColor = 'rgba(242,196,80,.8)'; c.shadowBlur = 10; }
      c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.stroke();
      const e = P[P.length - 1]; for (let i = 0; i < 3; i++) { const a = -.7 + i * .7; c.lineWidth = w * .45; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] + Math.cos(a) * 26 * (P === RB ? 1 : -1), e[1] + Math.sin(a) * 26 + 10); c.stroke(); } c.restore(); };
    cord(HIS, allDead && false, 9); cord(LBA, allDead); cord(LBP, allDead); cord(LBS, allDead); cord(RB, rbDead);
    G.dot(400, 182, 11, '#ffd77a', 9); G.label(400, 182, 'AV node', 478, 66, {fs: 15, col: '#ffd7a8'});
    G.dot(520, 92, 9, '#ffe9a0', 8); G.label(520, 92, 'Sinus node: 82 a minute', 372, 22, {fs: 15, col: '#ffe9a0'});
    if (n === 0) { G.label(G.along(HIS, .55)[0], G.along(HIS, .55)[1], 'His bundle', 470, 236, {fs: 16, col: '#ffe0a0'}); G.label(250, 470, 'Left branch: front and back half', 96, 556, {fs: 15, col: '#ffe0a0'}); G.label(378, 466, 'Right branch', 468, 520, {fs: 15, col: '#ffe0a0'}); }
    // calcium and scar in the skeleton, from step 1 on
    if (n >= 1) { c.save(); for (let i = 0; i < 9; i++) { const q = .5 + i * .06, P = i < 5 ? HIS : RB, [x, y] = G.along(P, i < 5 ? q : (i - 5) * .12 + .05), s = 7 + hash(i * 3) * 9;
      c.fillStyle = i % 2 ? '#f4eedd' : '#ddd2b8'; c.strokeStyle = 'rgba(120,108,88,.7)'; c.lineWidth = 1.4; G.blobPath(x + (hash(i) - .5) * 10, y + (hash(i + 7) - .5) * 10, s, s * .8, i, .2); c.fill(); c.stroke(); } c.restore();
      G.label(SCAR[0], SCAR[1], 'Calcium and scar', 442, 296, {fs: 15, col: '#efe6d2'}); }
    // the wave on its way down, or the red cross where it dies
    if (live && trav > 0 && trav < 1) { const sp = (x, y) => { G.glow(x, y, 26, '#fff0b0', .7); G.dot(x, y, 9, '#fffbe8', 10); };
      if (trav < .45) { const [x, y] = G.along(HIS, trav / .45); sp(x, y); } else { const q = (trav - .45) / .55; for (const P of [LBA, LBP, LBS, ...(rbDead ? [] : [RB])]) { const [x, y] = G.along(P, q); sp(x, y); } if (rbDead) { const [x, y] = G.along(RB, q * .7); G.glow(x, y, 20, '#ff9a6a', .4); } } }
    if (allDead && !pace) { const w2 = cl((u - .1) / .18); if (w2 > 0 && w2 < 1) { const [x, y] = G.along(HIS, w2 * .8); G.glow(x, y, 24, '#fff0b0', .6); G.dot(x, y, 9, '#fffbe8', 10); }
      c.save(); for (const [lw, col] of [[13, '#4a0a0a'], [8, '#ff5a4a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(SCAR[0] - 22, SCAR[1] - 18); c.lineTo(SCAR[0] + 22, SCAR[1] + 18); c.moveTo(SCAR[0] + 22, SCAR[1] - 18); c.lineTo(SCAR[0] - 22, SCAR[1] + 18); c.stroke(); } c.restore();
      G.label(SCAR[0], SCAR[1] + 30, 'The wave dies here', 430, 362, {fs: 16, col: '#ff9a8a'}); }
    // the escape cell deep in the wall, and its slow wave through plain muscle
    if (esc) { const r = eu * 300; G.dot(ECC[0], ECC[1], 13, '#ffd77a', 12 * (1 - eu));
      c.save(); c.globalAlpha *= .5 * (1 - eu); c.strokeStyle = '#ffc060'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(ECC[0], ECC[1], Math.max(1, r - i * 26), 0, T); c.stroke(); } c.restore();
      G.label(ECC[0], ECC[1], n === 4 ? 'The escape cell: now silent' : 'One cell fires on its own: 34 a minute', 210, 560, {fs: 15, col: '#ffcf8a'}); }
    if (n === 4 && quiet) { const s = since % 9.5; c.save(); c.globalAlpha *= cl(s / 1.5); G.text(176, 372, s.toFixed(1) + ' s', {fs: 46, w: 800, col: s > 5 ? '#ff6a5a' : '#ffb03a'}); G.text(176, 414, 'without a beat', {fs: 17, col: '#ffd0c0'}); c.restore(); }
    // two pacemaker wires from the vein above
    if (pace) { const AL = [[528, 10], [506, 62], [486, 104], [466, 126], [452, 110]], VL = [[512, 8], [486, 70], [458, 130], [444, 196], [440, 270], [430, 352], [418, 444], [406, 494]];
      for (const P of [VL, AL]) G.duct(P, 3.5, {wall: '#c2cedа'.replace('а', 'a'), lum: '#66707a', wt: 2});
      const sensed = u > .02 && u < .1, fire = u > .24 && u < .3;
      G.dot(452, 110, 9, sensed ? '#7fe8ff' : '#9fb3c2', sensed ? 14 : 4); G.dot(406, 496, 9, fire ? '#ffffff' : '#9fb3c2', fire ? 16 : 4);
      if (fire) { c.save(); c.globalAlpha *= .6; c.strokeStyle = '#eaf6ff'; c.lineWidth = 5; c.beginPath(); c.arc(406, 496, 30 + (u - .24) * 700, -2.6, .8); c.stroke(); c.restore(); }
      G.label(452, 110, 'Upper wire: listens for his own P wave', 318, 180, {fs: 15, col: '#a9e4f6'});
      G.label(406, 496, 'Lower wire: makes the beat 0.16 s later', 470, 562, {fs: 15, col: '#a9e4f6'}); }
    // his strip, built from what the picture is doing
    const B = [], t0 = G.t - 5;
    for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) { const t = k * pd;
      if (live) B.push({t: t + (pace ? .16 : n === 1 ? .2 : .16), p: 1, wide: n >= 1 ? 1 : 0, spike: pace ? 1 : 0}); else B.push({t, only: 1}); }
    if (allDead && !pace) for (let k = Math.ceil(t0 / ed); k * ed <= G.t; k++) { const t = k * ed; const act = n === 4 ? ((t - D.at) % 9.5) >= 7 : (n === 2 ? t - D.at > 3 : true); if (act) B.push({t, wide: 1}); }
    G.ecg(620, 44, 356, 180, B, n === 0 ? 'EKG: narrow beat' : n === 1 ? 'EKG: wide beat' : n === 5 ? 'EKG: spike, wide beat' : n === 3 ? 'EKG: P waves, wide spare beats' : n === 4 ? 'EKG: P waves, then a long pause' : 'EKG: P waves alone');
    const rows = n === 0 ? [['Atria 82, ventricles 82', g1], ['Waits 0.16 s in the AV node', wt], ['Narrow beat: the wires did the work', g1]]
      : n === 1 ? [['Right branch gone: beat 0.13 s wide', am], ['Calcium grows into the wiring', wt], ['He feels nothing yet', wt]]
      : n === 2 ? [['Not one wave gets through', rd], ['Atria 82, ventricles: whatever is left', am], ['P and QRS have no relation', wt]]
      : n === 3 ? [['Escape from the right side, low: 34', rd], ['Wide beat, about 3.4 L a minute', am], ['BP 82/50, dizzy and cold', rd], ['Atropine often fails below the node', wt]]
      : n === 4 ? [['No beat at all', rd], ['6 to 8 seconds and he drops', rd], ['Pads on, pace now', am]]
      : [['Atria 82, paced ventricles 82', g1], ['Every P sensed, beat 0.16 s later', wt], ['BP 112/66', g1], ['Wide beat: it starts in one spot', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:mob2, 77 years: three ways down, two already gone, and what the last one does
S.push({id: 'threewires', sim: 'heart', lv: 'Organ', title: 'Three ways down: right branch, front half, back half', zin: 'myo-ap', zout: 'conduct',
  kw: /bundle branch|fascicular|bifascicular|mobitz|trifascicular|left anterior|pacemaker wire/i,
  src: [['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', P('30412709')],
    ['Mobitz type II block, review 2024', M('11390567')],
    ['The septal atrioventricular junction region, imaging review 2016', P('27740897')],
    ['AHA adult advanced life support guideline, 2025', P('41122884')]],
  steps: [
    {t: 'Three ways down, and all three work', d: '<b>What you see:</b> below the His bundle the wiring splits three ways: the <b>right branch</b>, a thin cord alone in the right ventricle, and the left branch, which at once divides into a <b>front half</b> and a <b>back half</b> spread over the left side of the septum.<br><b>Why three:</b> the two ventricles have to squeeze together. Each way carries the signal at about 2 to 4 meters a second, four times faster than plain muscle, so the whole job is done in under a tenth of a second.<br><b>What the beat looks like:</b> narrow, about 0.09 s. A narrow beat is proof that at least one fast way is still delivering on time.'},
    {t: 'The right branch dies: the beat gets wide', d: '<b>What you see:</b> the right branch is gray. The signal now reaches the right ventricle only by crossing the septum through ordinary muscle, and muscle carries it at about 0.5 meters a second.<br><b>What that costs:</b> the right ventricle is about <b>80 milliseconds late</b>, and the beat on the EKG widens to 0.12 s or more. In V1 it ends in a second upward spike, and lead I and V6 show a wide sloppy S.<br><b>Does he feel it:</b> no. A right bundle branch block alone is common in old hearts and needs nothing.<br><b>Why it is still worth noting:</b> one of the three ways is gone. What happens next depends on the other two.'},
    {t: 'The front half goes too: only the back half is left', d: '<b>What you see:</b> the front half of the left branch is gray as well. Everything now enters through the <b>back half</b>, low and behind, and spreads <b>upward</b> across the left ventricle.<br><b>On the EKG:</b> the main direction of the beat swings up and to the left, about <b>minus 60 degrees</b>: lead I points up, leads II, III and aVF point down. With the wide right bundle pattern beside it, this is a <b>bifascicular block</b>.<br><b>What it means for him:</b> two of three ways are gone and everything rests on one half branch, which is also fed by the same worn arteries.<br><b>The warning signs:</b> fainting without warning, or a PR that is also long, mean the last way is failing too.'},
    {t: 'The last half drops every third wave', d: '<b>What you see:</b> a wave arrives at the last half branch and simply does not pass. The red cross marks it. Two waves get through, the third does not.<br><b>His numbers:</b> P waves <b>84</b> a minute, beats <b>56</b>, and the PR before every conducted beat is <b>exactly 0.18 s</b>, never longer.<br><b>Why the fixed PR matters:</b> a tired AV node gives warning by stretching the PR first (that is Wenckebach). Wiring does not get tired: it either carries a beat or it does not. A fixed PR with a dropped beat means the block is <b>below</b> the node, in the wiring itself.<br><b>What it demands:</b> pacing pads on the chest and a pacemaker, even if he feels well, because the step from here to complete block has no warning.'},
    {t: 'Faster above means slower below', d: '<b>What you see:</b> his atria speed up to <b>120</b> a minute, for instance when he walks or runs a fever. The waves now arrive while the sick branch is still recovering, so only <b>one in three</b> gets through: <b>40</b> beats a minute.<br><b>Why this is the opposite of normal:</b> in a healthy heart a faster atrium means a faster pulse. Here the pulse falls exactly when the body asks for more.<br><b>A bedside test you can see:</b> with a block inside the node, exercise or atropine improves conduction. With a block below the node, it makes it worse. That is one of the clearest ways to tell them apart.<br><b>What not to do:</b> do not give atropine and wait. It speeds the atria, and here that can drop the pulse further.'},
    {t: 'A wire makes the third beat', d: '<b>What you see:</b> two leads. The upper one sits in the right atrium and <b>listens</b>. Two of his waves still reach the ventricles through the last half branch, and the device stays quiet for them. The third does not arrive, so after waiting 0.18 s the lower wire makes that beat itself.<br><b>Why this setting:</b> the device only fills in what is missing, so his own wiring is used whenever it works, and the atrium and the ventricle stay in step.<br><b>His numbers afterwards:</b> 84 P waves and 84 beats, pressure back from 96/58 to about 118/70.<br><b>What to check:</b> a wide beat after every spike, a pulse you can feel with each one, and the EKG for a spike landing on a beat of his own, which would mean the device is not sensing properly.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const n = G.step, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    G.bg('#1b1014', '#050307');
    const fast = n === 4, pd = fast ? .5 : 60 / 84, pace = n === 5, rbDead = n >= 1, laDead = n >= 2,
      u = G.turn('tw_a', 1 / pd) % 1, kP = Math.floor(G.turn('tw_a', 1 / pd)), drop = (n === 3 || pace) ? kP % 3 === 2 : fast ? kP % 3 !== 0 : false, paced = pace && kP % 3 === 2,
      go = !drop || paced, QRS = [.09, .14, .16, .16, .16, .17][n];
    const HIS = [[400, 182], [364, 204], [342, 244], [330, 292]], RB = [[330, 292], [354, 330], [366, 400], [378, 466], [400, 516]],
      LBA = [[330, 292], [296, 306], [262, 316], [222, 332]], LBP = [[330, 292], [294, 330], [272, 410], [250, 470]], LBS = [[330, 292], [300, 350], [286, 440], [284, 512]];
    const SIL = () => { c.beginPath(); c.moveTo(262, 140); c.bezierCurveTo(96, 168, 54, 384, 196, 532); c.bezierCurveTo(258, 576, 396, 572, 446, 512); c.bezierCurveTo(520, 420, 498, 214, 404, 156); c.closePath(); };
    c.save(); const mg = c.createLinearGradient(60, 120, 520, 560); mg.addColorStop(0, '#9c3a42'); mg.addColorStop(.6, '#7e2f37'); mg.addColorStop(1, '#5a1b21');
    c.fillStyle = mg; SIL(); c.fill();
    c.fillStyle = '#44101a'; c.beginPath(); c.ellipse(176, 372, 84, 152, .06, 0, T); c.fill(); c.beginPath(); c.ellipse(432, 362, 54, 126, -.08, 0, T); c.fill(); c.restore();
    c.save(); c.fillStyle = '#8e3038'; c.beginPath(); c.ellipse(452, 116, 96, 58, -.12, 0, T); c.fill(); c.fillStyle = '#4e1018'; c.beginPath(); c.ellipse(452, 116, 84, 46, -.12, 0, T); c.fill(); c.restore();
    c.save(); c.strokeStyle = '#e8dcc8'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(250, 168); c.quadraticCurveTo(360, 196, 462, 172); c.stroke(); c.restore();
    const cord = (P, dead, w = 7) => { c.save(); c.strokeStyle = dead ? '#8b8178' : '#f2c450'; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; if (!dead) { c.shadowColor = 'rgba(242,196,80,.8)'; c.shadowBlur = 10; }
      c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.stroke();
      const e = P[P.length - 1]; for (let i = 0; i < 3; i++) { const a = -.7 + i * .7; c.lineWidth = w * .45; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(e[0] + Math.cos(a) * 26 * (P === RB ? 1 : -1), e[1] + Math.sin(a) * 26 + 10); c.stroke(); } c.restore(); };
    cord(HIS, false, 9); cord(LBA, laDead); cord(LBP, false); cord(LBS, laDead); cord(RB, rbDead);
    G.dot(400, 182, 11, '#ffd77a', 9); G.label(400, 182, 'AV node', 478, 66, {fs: 15, col: '#ffd7a8'});
    G.dot(520, 92, 9, '#ffe9a0', 8); G.label(520, 92, fast ? 'Sinus node: 120 a minute' : 'Sinus node: 84 a minute', 372, 22, {fs: 15, col: '#ffe9a0'});
    // the wave on its way down the ways that still work, and the fronts it sets off
    const tr = cl((u - .08) / .2), front = (x, y, q, col) => { if (q <= 0 || q >= 1) return; c.save(); SIL(); c.clip(); c.globalAlpha *= .55 * (1 - q); c.strokeStyle = col; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, Math.max(1, q * 210 - i * 24), 0, T); c.stroke(); } c.restore(); };
    if (go && tr > 0 && tr < 1) { const sp = (x, y) => { G.glow(x, y, 24, '#fff0b0', .7); G.dot(x, y, 9, '#fffbe8', 10); };
      if (tr < .4) { const [x, y] = G.along(HIS, tr / .4); sp(x, y); }
      else { const q = (tr - .4) / .6, live = [...(laDead ? [] : [LBA, LBS]), LBP, ...(rbDead ? [] : [RB])]; for (const Pp of live) { const [x, y] = G.along(Pp, q); sp(x, y); } } }
    const beat = cl((u - .26) / .5);
    if (go) { front(laDead ? 250 : 222, laDead ? 470 : 332, beat, '#ffd37a');                    // the left ventricle starts where the wiring ends
      if (rbDead) { front(392, 300, cl((u - .34) / .5), '#ff9a6a'); if (beat > .05 && beat < .9) { G.arrow(300, 318, 392, 306, '#ff9a6a', 5); G.text(344, 286, 'through the muscle', {fs: 14, col: '#ffb09a'}); } }
      else front(400, 470, beat, '#ffd37a');
      if (laDead && beat > .05 && beat < .9) { G.arrow(244, 452, 212, 344, '#ffd37a', 5); G.text(160, 400, 'spreads upward', {fs: 14, col: '#ffd9a0'}); } }
    if (drop && !paced) { const x = LBP[1][0], y = LBP[1][1]; c.save(); for (const [lw, col] of [[12, '#4a0a0a'], [7, '#ff5a4a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - 20, y - 16); c.lineTo(x + 20, y + 16); c.moveTo(x + 20, y - 16); c.lineTo(x - 20, y + 16); c.stroke(); } c.restore();
      G.label(x, y + 26, fast ? 'Two waves in three die here' : 'Every third wave dies here', 150, 250, {fs: 16, col: '#ff9a8a'}); }
    if (n === 0) { G.label(G.along(RB, .6)[0], G.along(RB, .6)[1], 'Right branch', 468, 520, {fs: 15, col: '#ffe0a0'}); G.label(222, 332, 'Front half of the left branch', 120, 250, {fs: 15, col: '#ffe0a0'}); G.label(250, 470, 'Back half', 96, 556, {fs: 15, col: '#ffe0a0'}); }
    if (n === 1) G.label(G.along(RB, .5)[0], G.along(RB, .5)[1], 'Right branch: dead', 470, 520, {fs: 15, col: '#c8bfb4'});
    if (n === 2) { G.label(222, 332, 'Front half: silent', 130, 252, {fs: 15, col: '#c8bfb4'}); G.label(250, 470, 'The last way down', 96, 556, {fs: 15, col: '#ffe0a0'}); }
    // two wires, when he has them
    if (pace) { const AL = [[528, 10], [506, 62], [486, 104], [466, 126], [452, 110]], VL = [[512, 8], [486, 70], [458, 130], [444, 196], [440, 270], [430, 352], [418, 444], [406, 494]];
      for (const Pp of [VL, AL]) G.duct(Pp, 3.5, {wall: '#c2ced8', lum: '#66707a', wt: 2});
      const sensed = u > .02 && u < .1, fire = paced && u > .26 && u < .32;
      G.dot(452, 110, 9, sensed ? '#7fe8ff' : '#9fb3c2', sensed ? 14 : 4); G.dot(406, 494, 9, fire ? '#ffffff' : '#9fb3c2', fire ? 16 : 4);
      if (fire) { c.save(); c.globalAlpha *= .6; c.strokeStyle = '#eaf6ff'; c.lineWidth = 5; c.beginPath(); c.arc(406, 494, 30 + (u - .26) * 700, -2.6, .8); c.stroke(); c.restore(); }
      G.label(452, 110, 'Upper wire: listens', 318, 180, {fs: 15, col: '#a9e4f6'});
      G.label(406, 494, paced ? 'This beat is made by the device' : 'Quiet: his own wiring did it', 470, 562, {fs: 15, col: '#a9e4f6'}); }
    // his strip, and how wide the beat is
    const B = [], t0 = G.t - 5;
    for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) { const t = k * pd, dr = (n === 3 || pace) ? k % 3 === 2 : fast ? k % 3 !== 0 : false, pc = pace && k % 3 === 2;
      if (dr && !pc) B.push({t, only: 1}); else B.push({t: t + .18, p: 1, wide: n >= 1 ? 1 : 0, spike: pc ? 1 : 0}); }
    G.ecg(620, 44, 356, 180, B, n === 0 ? 'EKG: narrow beat' : n === 3 ? 'EKG: same PR, then a P alone' : n === 4 ? 'EKG: one wave in three' : n === 5 ? 'EKG: two his own, one paced' : 'EKG: wide beat');
    c.save(); c.fillStyle = 'rgba(5,10,14,.86)'; c.fillRect(620, 236, 356, 54); G.taken && G.taken(620, 236, 356, 54);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(636, 266, 324, 14); c.fillStyle = QRS >= .12 ? '#ff8a6a' : '#5fe08a'; c.fillRect(636, 266, 324 * (QRS / .2), 14);
    c.fillStyle = '#ffd34a'; c.fillRect(636 + 324 * .6 - 2, 262, 3, 22); G.text(798, 252, 'Beat ' + QRS.toFixed(2) + ' s   (wide from 0.12)', {fs: 14, col: '#cfdbe4'}); c.restore();
    const rows = n === 0 ? [['Atria 84, beats 84', g1], ['All three ways deliver on time', g1], ['Narrow beat: 0.09 s', g1]]
      : n === 1 ? [['Right ventricle about 80 ms late', am], ['Beat 0.14 s wide', am], ['He feels nothing', wt]]
      : n === 2 ? [['Everything through the back half', am], ['Axis about minus 60 degrees', am], ['Two of three ways gone', rd]]
      : n === 3 ? [['P waves 84, beats 56', rd], ['PR 0.18 s every time, never longer', am], ['Fixed PR plus a dropped beat: below the node', rd], ['BP 96/58', am]]
      : n === 4 ? [['Atria 120, beats 40', rd], ['Faster above, slower below', rd], ['Atropine can make this worse', am]]
      : [['Atria 84, beats 84', g1], ['Two of his own, the third from the wire', wt], ['BP 118/70', g1]];
    G.readout(620, 300, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:wenck, 59 years: the AV node, its own small artery from the right coronary, and the two things that slow it after a lower heart attack
S.push({id: 'avnode', sim: 'heart', lv: 'Tissue', title: 'Inside the AV node: adenosine, the vagus, and a wait that grows', zin: 'myo-ap', zout: 'conduct',
  kw: /\bav node|atrioventricular node|wenckebach|mobitz i\b|adenosine|vagal|atropine|aminophylline|theophylline|inferior (mi|infarct)/i,
  src: [['Atropine-resistant AV block in inferior infarction: the role of adenosine (JACC 1986)', P('3760393')],
    ['Aminophylline in atropine-resistant atrioventricular block', P('1885491')],
    ['The two faces of adenosine in the heart, review 2015', P('25354187')],
    ['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', P('30412709')]],
  steps: [
    {t: 'The node and its own small artery', d: '<b>What you see:</b> the AV node, a flat nest of small, slow cells in the floor of the right atrium. Every beat of the atria has to cross it, and it is fed by <b>one thin artery</b>, which in about 9 of 10 people branches from the <b>right coronary artery</b> where it turns at the back of the heart.<br><b>Why the node is slow on purpose:</b> its cells are small, poorly connected and work with calcium rather than sodium, so the signal crawls. That built-in delay of about 0.16 s is what lets the atria empty into the ventricles before they squeeze.<br><b>Why this patient:</b> his blocked artery was the right coronary, and a stent was placed last night. The same vessel feeds this node, which is why his wait is now longer than it was.'},
    {t: 'The hurt wall leaks adenosine', d: '<b>What you see:</b> purple adenosine drifting up from the lower wall and sitting down on the node cells. A cell short of oxygen burns its energy store, and what is left over is <b>adenosine</b>.<br><b>What it does to the node:</b> it lands on A1 receptors, opens potassium channels and shuts calcium channels. The cell becomes harder to excite, so the signal takes longer to cross: the PR interval grows.<br><b>Why this block is not dangerous like the others:</b> the hold-up is <b>inside the node</b>, above the wiring, so the beats stay narrow and a reliable backup at 40 to 60 a minute sits just below.<br><b>And it passes:</b> as the stented wall recovers over hours to days, the adenosine stops coming. Most of these blocks are gone within 2 to 3 days.'},
    {t: 'The vagus nerve pulls on it as well', d: '<b>What you see:</b> green acetylcholine from vagus endings on the same cells. The lower wall of the heart is full of vagal receptors, and a fresh infarct there sets them off (the Bezold-Jarisch reflex).<br><b>What the patient feels:</b> nausea, sweating, yawning, a slow pulse and a falling blood pressure, often right after the artery is opened.<br><b>Two brakes, one node:</b> adenosine and acetylcholine use different receptors but end on the same potassium channel, so they add up. That is why this wait grows so much further than either alone.<br><b>Useful at the bedside:</b> this part answers to atropine within a minute, which is how it can be told apart from the adenosine part.'},
    {t: 'Three waves, then one dies in the node', d: '<b>What you see:</b> each wave leaves the node a little later than the last, until one gets no further. The cross sits <b>inside the node</b>, not below it.<br><b>His numbers:</b> P waves every 0.78 s (77 a minute), waits of <b>0.20, then 0.30, then 0.36 s</b>, then a P wave with nothing after it. Beat to beat: 0.88, 0.84, then a hole of 1.40 s. Pulse 58, pressure 112/68, beats narrow.<br><b>Why the waits grow:</b> each wave leaves the cells a little less recovered than the one before, so the next needs longer. The dropped beat gives the node the rest it needed, and the next wait is the shortest of the group.<br><b>How to read the strip quickly:</b> the beats come in groups, the gap is shorter than two of the other gaps, and the first PR after the gap is the shortest one.'},
    {t: 'Atropine and aminophylline clear the node', d: '<b>What you see:</b> blue atropine sitting in the acetylcholine places and orange aminophylline in the adenosine places. Neither is a stimulant: both simply take the brakes off.<br><b>The doses:</b> atropine <b>1 mg</b> into a vein, repeated every 3 to 5 minutes up to 3 mg. It works here because this block sits in the node. Where atropine is not enough and the cause is a fresh lower infarct, <b>aminophylline</b> is the drug that blocks adenosine, and has brought back conduction where atropine failed.<br><b>The numbers afterwards:</b> every P wave is followed by a beat again, the wait is back to about 0.16 s, and the pulse and pressure come up.<br><b>What still matters:</b> pads on the chest while the infarct is fresh, check the potassium and the drug list, and remember that this block almost always goes away by itself. A permanent pacemaker is rarely needed for it.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const n = G.step, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    G.bg('#1a1218', '#050307');
    const pd = .78, ado = n >= 1 && n <= 3, ach = n >= 2 && n <= 3, drug = n === 4, sick = n >= 1 ? 1 : 0,
      kP = Math.floor(G.turn('av_a', 1 / pd)), u = G.turn('av_a', 1 / pd) % 1, s = u * pd, g = kP % 4,
      PR = n === 3 ? [.2, .3, .36, .36][g] : [.16, .24, .3, .3, .16][n], drop = n === 3 && g === 3;
    const IN = [[214, 62], [244, 140], [268, 196], [300, 248]], ND = [[300, 248], [348, 286], [398, 316], [442, 342]], OUT = [[442, 342], [492, 420], [524, 516]];
    // the tissue the node lies in, then the floor of the right atrium above and the lower wall below
    c.save(); const tg = c.createLinearGradient(0, 40, 620, 560); tg.addColorStop(0, '#6d2a30'); tg.addColorStop(.5, '#5a2128'); tg.addColorStop(1, '#45181f');
    c.fillStyle = tg; c.fillRect(0, 0, 620, 600); c.strokeStyle = 'rgba(255,190,170,.12)'; c.lineWidth = 3;
    for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(-20, 60 + i * 46); c.bezierCurveTo(180, 30 + i * 48, 420, 96 + i * 44, 640, 50 + i * 47); c.stroke(); } c.restore();
    c.save(); c.fillStyle = '#8e3038'; c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(300, 96, 600, 58); c.lineTo(600, 16); c.lineTo(0, 0); c.closePath(); c.fill();
    c.fillStyle = sick ? G.mix('#7e2f37', '#5a5060', .75) : '#7e2f37'; c.beginPath(); c.moveTo(0, 524); c.quadraticCurveTo(300, 486, 620, 530); c.lineTo(620, 600); c.lineTo(0, 600); c.closePath(); c.fill(); c.clip(); c.strokeStyle = G.rgba(sick ? '#b8a8c8' : '#ffb0a0', .22); c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-20, 520 + i * 16); c.quadraticCurveTo(300, 486 + i * 16, 640, 532 + i * 16); c.stroke(); } c.restore();
    G.label(120, 60, 'Floor of the right atrium', 150, 22, {fs: 15, col: '#ffd0c0'});
    G.label(150, 556, sick ? 'Lower wall: short of oxygen since last night' : 'Lower wall of the heart', 200, 586, {fs: 15, col: sick ? '#c8b0d8' : '#ffd0c0'});
    // his right coronary artery with the stent, and the thin branch that feeds the node
    const RCA = [[0, 566], [140, 548], [300, 542], [420, 556]], NA = [[316, 542], [330, 470], [344, 400], [360, 352]];
    G.duct(RCA, 16, {wall: '#c4666f', lum: '#5a1018', wt: 8}); G.duct(NA, 7, {wall: '#c4666f', lum: '#5a1018', wt: 4});
    c.save(); c.strokeStyle = '#c4666f'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = -1.9 + i * .5; c.beginPath(); c.moveTo(360, 352); c.lineTo(360 + Math.cos(a) * 54, 352 + Math.sin(a) * 40); c.stroke(); } c.restore();
    c.save(); c.strokeStyle = '#cfe0ec'; c.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = 92 + i * 12; c.beginPath(); c.moveTo(x, 536); c.lineTo(x + 10, 566); c.moveTo(x + 10, 536); c.lineTo(x, 566); c.stroke(); } c.restore();
    G.label(136, 552, 'His stent, put in last night', 130, 500, {fs: 14, col: '#cfe0ec'});
    G.flow(7, 1, v => G.along(RCA, v), .22, (x, y, i) => G.rbc(x, y, 9, i, '#d8323c'));
    G.flow(3, 2, v => G.along(NA, v), .18, (x, y, i) => G.rbc(x, y, 7, i, '#d8323c'));
    G.label(352, 404, 'The node has one small artery of its own', 470, 470, {fs: 15, col: '#ffb0a0'});
    // the node: many small slow cells
    c.save(); c.translate(362, 288); c.rotate(-.18); const ng = c.createRadialGradient(-30, -20, 10, 0, 0, 170); ng.addColorStop(0, '#f6e2b0'); ng.addColorStop(1, '#c79a62');
    c.fillStyle = ng; c.beginPath(); c.ellipse(0, 0, 168, 92, 0, 0, T); c.fill(); c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 2;
    for (let i = 0; i < 64; i++) { const a = hash(i) * T, r = Math.sqrt(hash(i + 5)) * .92, x = Math.cos(a) * 152 * r, y = Math.sin(a) * 80 * r; c.save(); c.translate(x, y); c.rotate(Math.sin(x / 48 + y / 30) * .9 + hash(i + 9) * .5); c.fillStyle = G.mix('#fff0cc', '#cfa76a', hash(i + 3)); c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 19 + hash(i + 2) * 7, 6.5, 0, 0, T); c.fill(); c.stroke(); c.restore(); }
    c.strokeStyle = 'rgba(120,84,40,.8)'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 168, 92, 0, 0, T); c.stroke(); c.restore();
    G.label(362, 288, 'AV node', 300, 214, {fs: 17, col: '#ffe9a0'});
    // the cords in from the atria and out to the bundle
    const cord = (Pp, col, w) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(Pp[0][0], Pp[0][1]); for (let i = 1; i < Pp.length; i++) c.lineTo(Pp[i][0], Pp[i][1]); c.stroke(); c.restore(); };
    cord(IN, '#e0b06a', 8); cord(OUT, '#f2c450', 9);
    G.label(500, 430, 'On to the His bundle', 520, 500, {fs: 15, col: '#ffe0a0'});
    // what sits on the cells
    const dock = (i, col) => { const a = hash(i * 7) * T, r = Math.sqrt(hash(i * 3 + 1)) * .8; return [362 + Math.cos(a) * 150 * r - Math.sin(-.18) * 0, 288 + Math.sin(a) * 76 * r]; };
    if (ado) G.flow(9, 3, v => { const [dx, dy] = dock(Math.floor(v * 9) + 1, 0); return [dx + (v < .5 ? 0 : 0), 520 - v * (520 - dy)]; }, .14, (x, y, i) => { c.save(); c.fillStyle = '#b07ae0'; c.strokeStyle = '#e0c0ff'; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * T; c[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 9, y + Math.sin(a) * 9); } c.closePath(); c.fill(); c.stroke(); c.restore(); });
    if (ach) { const V = [[0, 70], [110, 140], [210, 196], [286, 228]]; G.duct(V, 6, {wall: '#bfe8c8', lum: '#2a5a3a', wt: 3}); G.label(150, 170, 'Vagus nerve', 120, 124, {fs: 15, col: '#9fe8b0'});
      G.flow(7, 4, v => { const [dx, dy] = dock(Math.floor(v * 7) + 20, 0); return [286 + (dx - 286) * v, 228 + (dy - 228) * v]; }, .2, (x, y, i) => G.dot(x, y, 7, '#7fe8a0', 5)); }
    if (drug) { G.flow(6, 5, v => { const [dx, dy] = dock(Math.floor(v * 6) + 20, 0); return [120 + (dx - 120) * v, 470 - v * (470 - dy)]; }, .2, (x, y) => G.dot(x, y, 8, '#7fc8ff', 6));
      G.flow(6, 6, v => { const [dx, dy] = dock(Math.floor(v * 6) + 1, 0); return [560 - v * (560 - dx), 520 - v * (520 - dy)]; }, .2, (x, y) => G.dot(x, y, 8, '#ffb03a', 6));
      G.label(150, 470, 'Atropine takes the nerve place', 140, 430, {fs: 15, col: '#9fd8ff'});
      G.label(560, 520, 'Aminophylline takes the adenosine place', 520, 566, {fs: 15, col: '#ffc060'}); }
    // the wave on its way through, and where it stops
    const sp = (x, y, a = 1) => { c.save(); c.globalAlpha *= a; G.glow(x, y, 26, '#fff0b0', .7); G.dot(x, y, 10, '#fffbe8', 10); c.restore(); };
    const died = drop && s > .06 + (PR - .06) * .62;
    if (s < .06) { const [x, y] = G.along(IN, s / .06); sp(x, y); }
    else if (s < PR) { const q = (s - .06) / (PR - .06); if (drop && q > .62) { const [x, y] = G.along(ND, .62); sp(x, y, cl(2 - (q - .62) * 6)); }
      else { const [x, y] = G.along(ND, q); sp(x, y); } }
    else if (s < PR + .12 && !drop) { const [x, y] = G.along(OUT, (s - PR) / .12); sp(x, y); }
    if (died) { const [x, y] = G.along(ND, .62); c.save(); for (const [lw, col] of [[12, '#4a0a0a'], [7, '#ff5a4a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - 20, y - 16); c.lineTo(x + 20, y + 16); c.moveTo(x + 20, y - 16); c.lineTo(x - 20, y + 16); c.stroke(); } c.restore();
      G.label(x, y, 'This wave dies inside the node', 468, 172, {fs: 16, col: '#ff9a8a'}); }
    // his strip and the wait meter
    const B = [], t0 = G.t - 5;
    for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) { const t = k * pd, gg = ((k % 4) + 4) % 4, pr = n === 3 ? [.2, .3, .36, 0][gg] : PR;
      if (n === 3 && gg === 3) B.push({t, only: 1}); else B.push({t: t + pr, p: 1}); }
    G.ecg(620, 44, 356, 180, B, n === 3 ? 'EKG: longer, longer, dropped' : n === 4 ? 'EKG: a beat after each P' : 'EKG: late beat after each P');
    c.save(); c.fillStyle = 'rgba(5,10,14,.86)'; c.fillRect(620, 236, 356, 54); if (G.taken) G.taken(620, 236, 356, 54);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(636, 266, 324, 14); c.fillStyle = PR > .2 ? '#ff8a6a' : '#5fe08a'; c.fillRect(636, 266, 324 * (PR / .45), 14);
    c.fillStyle = '#ffd34a'; c.fillRect(636 + 324 * (.2 / .45) - 2, 262, 3, 22); G.text(798, 252, 'Wait in the node ' + PR.toFixed(2) + ' s   (normal to 0.20)', {fs: 14, col: '#cfdbe4'}); c.restore();
    const rows = n === 0 ? [['Every beat has to cross this one nest', wt], ['Fed by one branch of the right coronary', wt], ['Its delay is 0.16 s on purpose', g1]]
      : n === 1 ? [['Adenosine from the hurt wall', am], ['Potassium out, calcium shut: harder to excite', wt], ['The wait grows, the beats stay narrow', am]]
      : n === 2 ? [['Vagus on top of the adenosine', am], ['Both end on the same potassium channel', wt], ['Nausea, sweating, slow pulse', am]]
      : n === 3 ? [['P waves 77, beats 58', am], ['Waits 0.20, 0.30, 0.36, then a hole of 1.40 s', rd], ['The wave dies in the node: beats stay narrow', am], ['BP 112/68', wt]]
      : [['Atropine 1 mg, up to 3 mg', g1], ['Aminophylline where atropine is not enough', g1], ['Every P has a beat again, wait 0.16 s', g1], ['It usually goes away in 2 to 3 days', wt]];
    G.readout(620, 300, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:sss, 79 years: the sinus node wears out, a run of fibrillation holds it down, and the pause that follows
S.push({id: 'sinusnode', sim: 'heart', lv: 'Tissue', title: 'The sinus node: the clock that wears out', zin: 'myo-ap', zout: 'conduct',
  kw: /sinus node|sick sinus|sinus pause|sinus arrest|tachy.?brady|chronotropic|sinoatrial|atrial lead/i,
  src: [['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', P('30412709')],
    ['Sinus node dysfunction, review 2021', M('8021055')],
    ['The two faces of adenosine in the heart, review 2015', P('25354187')],
    ['AHA adult advanced life support guideline, 2025', P('41122884')]],
  steps: [
    {t: 'A healthy clock at the top of the right atrium', d: '<b>What you see:</b> the sinus node, a flat cigar of small pale cells lying where the <b>vein from above</b> meets the right atrium. There is no wire from outside: these cells leak sodium and calcium inward between beats, drift up to their firing point and go off by themselves.<br><b>Why one of them leads:</b> thousands of cells drift at slightly different speeds. The quickest fires first and drags the rest with it, which is why the rate is steady. The leading spot moves a little up or down the node with breathing and with exercise.<br><b>The numbers:</b> at rest about 60 to 100 a minute, here 70. The wave then crosses the atria in about 0.08 s and reaches the AV node at the bottom of the picture.<br><b>Reserve:</b> a healthy node can go to around 150 on effort, which is what gets lost first when it ages.'},
    {t: 'At 79 the node is mostly scar', d: '<b>What you see:</b> gray strands of fibrous tissue between the cells and only a few living ones left. With age the node loses most of its working cells and its own little artery narrows.<br><b>What that does:</b> the drift up to the firing point is slower, and the signal has further to travel around the scar before it escapes into the atrium (an exit block). The rate falls, especially at night, and the node needs longer to get going after anything that stops it.<br><b>His numbers:</b> 70 a minute by day, <b>38</b> while asleep, and he cannot get far above 90 on the stairs.<br><b>What it feels like:</b> tiredness, breathlessness on effort and light-headedness, which at his age is easy to put down to age itself.'},
    {t: 'A run of fibrillation holds the node down', d: '<b>What you see:</b> the atria break into fibrillation: hundreds of small waves a minute, of which enough reach the ventricles to give a pulse of about <b>140</b>. Those waves also run into the sinus node, again and again.<br><b>What that does to the clock:</b> every wave that arrives discharges the node before it has drifted up to its own firing point, and a cell held down like this gets slower still. This is <b>overdrive suppression</b>, and a worn node recovers from it very badly.<br><b>Why the two belong together:</b> a sick node and atrial fibrillation are the same disease in one atrium. The fast runs and the slow spells alternate, which is the tachy-brady pattern.<br><b>The trap in treatment:</b> the drugs that slow the fast run, beta blockers, diltiazem and digoxin, make the pause afterwards worse.'},
    {t: 'The run stops, and nothing comes', d: '<b>What you see:</b> the fibrillation ends and the line stays flat. The node has been held down and now takes seconds to climb back to its firing point, and there is no escape from lower down either.<br><b>His pause:</b> <b>5.8 seconds</b>. Anything over 3 seconds while awake counts, and past about 6 seconds most people faint.<br><b>What he noticed:</b> a few seconds of gray vision at the end of a fast, fluttering spell. Many patients describe only the fast part and miss the pause.<br><b>How it is caught:</b> a monitor worn for days or an implanted recorder, because a single EKG in the clinic is almost always normal.'},
    {t: 'The node wakes up slowly', d: '<b>What you see:</b> a first, small P wave, then a few more, and only then a steady rhythm of about <b>44</b> a minute. The first beats are weak and slightly different in shape, because the leading spot has moved to a corner of the node that is still alive.<br><b>What it means:</b> this climb back is the corrected sinus node recovery time, the number the electrophysiologist measures directly. A node that needs more than about 550 ms more than its own cycle to restart is failing.<br><b>His numbers now:</b> 70 a minute between spells, 112/68, cardiac index 2.5. He is not in danger at this moment, but the next run will end the same way.<br><b>What does not help:</b> no drug reliably speeds a worn node. Theophylline is tried now and then, and a pacemaker is the answer.'},
    {t: 'A wire that waits one second', d: '<b>What you see:</b> a lead through the vein under his <b>right</b> collarbone, with its tip hooked into the right atrium. Because he plays the violin, the box is placed on the right side, away from the chin rest and the bow arm.<br><b>What it does:</b> it listens. While his own P waves come, it stays quiet. When nothing arrives for one second, it sends a small spike and the atrium answers with a P wave: <b>60 a minute</b>, never lower.<br><b>Why that changes everything:</b> the pauses disappear, and the drugs needed to control the fast runs can now be given safely, because the floor is fixed.<br><b>His numbers with it:</b> 118/70 and a cardiac index of 2.8, and he keeps the feeling in his fingers because nothing is tight over his left shoulder.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    G.bg('#1a1218', '#050307');
    const scar = n >= 1 ? 1 : 0, afib = n === 2 || (n === 5 && (since % 11) < 3), pace = n === 5,
      cyc3 = since % 9.4, cyc5 = since % 11, pausing = (n === 3 && cyc3 < 5.8) || (n === 5 && cyc5 >= 3 && cyc5 < 4),
      rate = n === 0 ? 70 : n === 1 ? 38 : n === 2 ? 140 : n === 3 ? 44 : n === 4 ? 44 : 60,
      NODE = [402, 214], TIP = [266, 300];
    // the vein from above and the right atrium it opens into
    c.save(); const tg = c.createLinearGradient(40, 40, 600, 560); tg.addColorStop(0, '#6d2a30'); tg.addColorStop(1, '#45181f'); c.fillStyle = tg; c.fillRect(0, 0, 620, 600); c.restore();
    G.duct([[296, -30], [318, 60], [334, 146]], 56, {wall: '#7f87c8', lum: '#23305e', wt: 16});
    c.save(); c.fillStyle = '#8e3038'; c.beginPath(); c.ellipse(312, 372, 246, 190, .04, 0, T); c.fill(); c.fillStyle = '#4e1018'; c.beginPath(); c.ellipse(312, 372, 224, 168, .04, 0, T); c.fill();
    c.strokeStyle = 'rgba(255,190,170,.1)'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(110 + i * 14, 268 + i * 58); c.bezierCurveTo(250, 300 + i * 52, 400, 250 + i * 60, 506 - i * 12, 300 + i * 54); c.stroke(); } c.restore();
    G.label(160, 150, 'Vein from above', 130, 86, {fs: 15, col: '#bfc8ff'});
    G.label(300, 500, 'Right atrium', 230, 566, {fs: 16, col: '#ffd0c0'});
    G.dot(250, 556, 10, '#ffd77a', 7); G.label(250, 556, 'On to the AV node', 430, 572, {fs: 15, col: '#ffd7a8'});
    // the wave the node sends out, or the chaos of fibrillation
    const beatU = G.turn('sn_b', rate / 60) % 1, go = !pausing && !afib;
    if (go) { const q = cl(beatU / .45); if (q > 0 && q < 1) { c.save(); c.beginPath(); c.ellipse(312, 372, 224, 168, .04, 0, T); c.clip(); c.globalAlpha *= .5 * (1 - q); c.strokeStyle = '#ffd37a'; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(NODE[0], NODE[1], Math.max(1, q * 460 - i * 30), 0, T); c.stroke(); } c.restore(); } }
    if (afib) { c.save(); c.beginPath(); c.ellipse(312, 372, 224, 168, .04, 0, T); c.clip(); c.globalAlpha *= .6;
      for (let i = 0; i < 11; i++) { const a = G.t * (.7 + hash(i) * .9) + hash(i * 3) * T, R = 34 + hash(i + 2) * 40, x = 140 + hash(i * 7) * 350, y = 250 + hash(i * 5) * 250;
        c.strokeStyle = G.rgba('#ff9ad0', .8); c.lineWidth = 5; c.beginPath(); c.arc(x, y, R, a, a + 2.4); c.stroke(); } c.restore();
      const aa = (G.t * 6) % 1; c.save(); c.globalAlpha *= .8; G.arrow(240 + aa * 90, 280 - aa * 50, 330 + aa * 40, 230 - aa * 30, '#ff9ad0', 5); c.restore();
      G.label(200, 300, 'Fibrillation: hundreds of waves a minute', 150, 232, {fs: 15, col: '#ffb0d8'}); }
    // the node itself: small pale cells, with scar between them when it is old
    c.save(); c.translate(NODE[0], NODE[1]); c.rotate(.82); const ng = c.createRadialGradient(-20, -10, 6, 0, 0, 130); ng.addColorStop(0, '#f6e6bc'); ng.addColorStop(1, '#c8a06a');
    c.fillStyle = ng; c.beginPath(); c.ellipse(0, 0, 126, 44, 0, 0, T); c.fill(); c.strokeStyle = 'rgba(120,84,40,.8)'; c.lineWidth = 3.5; c.stroke();
    for (let i = 0; i < 40; i++) { const a = hash(i) * T, r = Math.sqrt(hash(i + 5)) * .86, x = Math.cos(a) * 112 * r, y = Math.sin(a) * 34 * r, dead = scar && hash(i + 11) < .62;
      c.fillStyle = dead ? '#9b9186' : G.mix('#fff4d8', '#d9b277', hash(i + 3)); c.strokeStyle = 'rgba(100,70,34,.7)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, 9, 7.5, 0, 0, T); c.fill(); c.stroke(); }
    if (scar) { c.strokeStyle = 'rgba(214,206,196,.85)'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y0 = -30 + i * 10; c.beginPath(); c.moveTo(-116, y0 + Math.sin(i) * 8); c.bezierCurveTo(-40, y0 - 14, 40, y0 + 16, 116, y0 + Math.sin(i + 2) * 8); c.stroke(); } }
    if (go) { const q = cl(beatU / .45); c.save(); c.globalAlpha *= 1 - q * .6; G.glow(-40, 0, 40, '#fff0b0', .8); G.dot(-40, 0, 11, '#fffbe8', 10); c.restore(); }
    c.restore();
    G.label(NODE[0], NODE[1], scar ? 'Sinus node: few cells left between the scars' : 'Sinus node: the cells that fire by themselves', 470, 92, {fs: 16, col: '#ffe9a0'});
    if (n === 0) G.label(NODE[0] - 34, NODE[1] - 22, 'The quickest cell leads', 520, 180, {fs: 15, col: '#ffe9a0'});
    // the pause, counted on the picture
    if (pausing) { const s = n === 3 ? cyc3 : cyc5 - 3; c.save(); c.globalAlpha *= cl(s / 1.2); G.text(312, 372, s.toFixed(1) + ' s', {fs: 54, w: 800, col: s > 3 ? '#ff6a5a' : '#ffb03a'}); G.text(312, 420, n === 3 ? 'no beat at all' : 'the wire is waiting', {fs: 18, col: '#ffd0c0'}); c.restore(); }
    if (n === 4 && beatU < .45) G.label(NODE[0] - 34, NODE[1] - 22, 'A corner of the node still alive', 520, 180, {fs: 15, col: '#ffcf8a'});
    // his lead, from under the right collarbone
    if (pace) { const LD = [[620, 10], [520, 22], [420, 44], [348, 86], [322, 150], [312, 230], [292, 286], [266, 300], [244, 276]];
      G.duct(LD, 4, {wall: '#c2ced8', lum: '#66707a', wt: 2});
      const fire = !pausing && cyc5 >= 4 && beatU < .08; G.dot(TIP[0], TIP[1], 9, fire ? '#ffffff' : '#9fb3c2', fire ? 16 : 4);
      if (fire) { c.save(); c.globalAlpha *= .6; c.strokeStyle = '#eaf6ff'; c.lineWidth = 5; c.beginPath(); c.arc(TIP[0], TIP[1], 30 + beatU * 900, 0, T); c.stroke(); c.restore(); }
      G.label(470, 34, 'From the vein under his right collarbone', 430, 76, {fs: 15, col: '#a9e4f6'});
      G.label(TIP[0], TIP[1], 'Tip in the right atrium: it waits one second', 180, 560, {fs: 15, col: '#a9e4f6'}); }
    // his strip
    const B = [], t0 = G.t - 5;
    if (n === 2) { let t = Math.ceil(t0 * 2.33) / 2.33; for (let k = 0; k < 14; k++) { t += .3 + hash(k * 3 + Math.floor(t)) * .3; if (t > G.t) break; B.push({t}); } }
    else if (n === 3) { for (let k = Math.floor((t0 - D.at) / 9.4) - 1; k <= Math.ceil((G.t - D.at) / 9.4); k++) { const st = D.at + k * 9.4; for (let j = 0; j < 9; j++) { const bt = st - 4 + j * .42; if (bt > st - 4 && bt < st) B.push({t: bt}); } for (let j = 0; j < 3; j++) { const bt = st + 5.8 + j * 1.36; if (bt < st + 9.4) B.push({t: bt, p: 1}); } } }
    else if (pace) { for (let k = Math.floor((t0 - D.at) / 11) - 1; k <= Math.ceil((G.t - D.at) / 11); k++) { const st = D.at + k * 11; for (let j = 0; j < 9; j++) { const bt = st + j * .37 + hash(j) * .1; if (bt < st + 3) B.push({t: bt}); } for (let j = 0; j < 8; j++) { const bt = st + 4 + j; if (bt < st + 11) B.push({t: bt, p: 1, spike: 1}); } } }
    else { const pd = 60 / rate; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1}); }
    G.ecg(620, 44, 356, 180, B.filter(b => b.t > t0 - 1 && b.t <= G.t), n === 2 ? 'EKG: fast and irregular' : n === 3 ? 'EKG: a long flat line' : n === 4 ? 'EKG: slow, a P before each beat' : n === 5 ? 'EKG: spike, then a P wave' : 'EKG: a P before every beat', n === 2 || (n === 5 && afib) ? 1 : 0);
    const rows = n === 0 ? [['About 70 a minute at rest', g1], ['Up to about 150 on effort', g1], ['The wave crosses the atria in 0.08 s', wt]]
      : n === 1 ? [['70 by day, 38 asleep', am], ['Cannot get above about 90 on the stairs', am], ['Scar between the few cells left', wt]]
      : n === 2 ? [['Fibrillation, pulse about 140', rd], ['Every wave sets the clock back', am], ['Rate-slowing drugs make the pause worse', rd]]
      : n === 3 ? [['Pause 5.8 seconds', rd], ['Over 3 s awake counts, 6 s and most faint', rd], ['Caught only by days of monitoring', wt]]
      : n === 4 ? [['Back at about 44, then 70 between spells', am], ['112/68, cardiac index 2.5', wt], ['No drug speeds a worn node', wt]]
      : [['Never below 60 a minute', g1], ['118/70, cardiac index 2.8', g1], ['Box on the right, away from the violin', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:tavrchb, 84 years: the new valve frame and the wiring that runs under it
S.push({id: 'tavrframe', sim: 'heart', lv: 'Organ', title: 'The new valve frame and the wiring under it', zin: 'myo-ap', zout: 'conduct',
  kw: /TAVR|TAVI|aortic valve replacement|membranous septum|bundle of His|new left bundle|pacemaker after|aortic stenosis/i,
  src: [['Conduction disturbances after TAVR, update 2024', P('39603774')],
    ['Management of conduction disturbances with TAVR, JACC 2019', P('31439219')],
    ['Membranous septum length predicts conduction disturbance, 2022', P('32891451')],
    ['The clinical anatomy of the atrioventricular conduction axis, 2024', P('38364795')],
    ['ACC/AHA/HRS bradycardia and conduction delay guideline, 2018', P('30412709')]],
  steps: [
    {t: 'Her valve and her wiring the day before', d: '<b>What you see:</b> the way out of the left ventricle, opened like a book. At the top is the aortic valve, its leaflets thickened and studded with calcium so that only a narrow slot opens. The wall facing you is the septum. Just under the valve ring there is a thin pale place about <b>5 mm</b> across with no muscle in it: the membranous septum. The size here is an example; on a real patient it is measured on the CT before the procedure.<br><b>The wire underneath:</b> the bundle of His runs along the lower edge of that thin place, and about <b>3 mm</b> below the edge of the leaflets it divides. The left branch fans out over the surface you are looking at; the right branch dives through the wall to the far side.<br><b>Why she is not an ordinary case:</b> her right branch has been blocked for years, drawn gray here. Everything she beats with already depends on the left branch alone, and that branch lies directly under the place where a valve frame has to sit.<br><b>Her numbers now:</b> 88 a minute, a P wave before every beat, and every beat wide because one of the two branches is already gone.<br><b>Why the valve is being replaced:</b> the leaflets have stiffened with calcium over years. Every beat the ventricle has to push through a slot, which thickens the muscle and, once symptoms start, is what makes people faint and breathless.'},
    {t: 'Yesterday: the frame opens', d: '<b>What you see:</b> a metal frame, squeezed thin on the end of a tube, comes up from the artery in her groin, sits across the old valve and opens. It presses the old calcified leaflets flat against the wall of the aortic root, where they stay for good, and three new thin leaflets inside the frame take over the opening and closing.<br><b>The part that matters:</b> the lower end of the frame finishes about <b>6 mm</b> below the valve ring (an example depth), and that is exactly where the membranous septum and the start of the left branch lie. Metal now rests on them.<br><b>The rule operators use:</b> compare how deep the frame sits with how long that thin pale place is. When the frame goes deeper than the membranous septum is long, the conduction axis is under the metal and the chance of block rises sharply. Hers is a self-expanding valve, which keeps pushing outward for days instead of only at the moment it is placed.<br><b>Straight afterwards:</b> still 88 a minute, the beat no wider than it already was, the EKG unchanged. Nothing yet says anything has happened.<br><b>Why it looked like a success:</b> the new valve works immediately. The pressure the ventricle has to make falls at once, which is why she felt better the same evening.'},
    {t: 'Last evening: the temporary wire comes out', d: '<b>What you see:</b> the thin pacing wire that sat in her right ventricle through the procedure is pulled out, because her EKG had not changed all day. At the same time, around the lower rim of the frame, the tissue begins to swell. Pressure from metal does not cut anything: it squeezes small vessels, and the tissue answers with fluid over hours.<br><b>Where the swelling sits:</b> in the thin pale place and along the first few millimeters of the left branch, the part that is already carrying everything she has.<br><b>Her numbers:</b> still 88 a minute, still the same wide beat. That is what makes this evening dangerous: the monitor lags behind what is happening in the tissue.<br><b>Why she stays on telemetry:</b> block after this operation often appears a day or two later, not on the table. With a right bundle branch block to begin with she is in the group watched for at least 24 to 48 hours, and anyone whose EKG changes is watched longer.<br><b>What would have warned:</b> a PR interval that stretches from one strip to the next, or a new left bundle branch block, is the last step before the wave stops altogether.'},
    {t: 'This morning: nothing gets through', d: '<b>What you see:</b> the swelling is at its worst and the left branch has gone gray. Her atria carry on exactly as before, <b>88</b> a minute, every P wave in its place, and not one of them reaches the ventricle. Both branches are out now: the right for years, the left since this morning. That is complete heart block.<br><b>What keeps her alive:</b> one place low in the septum starts firing on its own at <b>36</b> a minute. It is slow, it is not reliable, and because it starts outside the wiring the beat is wide and the two ventricles squeeze one after the other.<br><b>Her numbers:</b> 84/48, pale and dizzy when she sits up for breakfast, with cannon A waves in her neck each time an atrium squeezes against a shut tricuspid valve.<br><b>Why atropine is not the answer:</b> atropine lifts the AV node by taking the brake of the vagus nerve off it. Her block is below the node, in the branches, where the vagus has no say. It may speed her atria and do nothing at all for the beat.<br><b>What she needs instead:</b> pacing. Pads on her chest if she deteriorates in the next minutes, then a wire inside.'},
    {t: 'Now: a wire in each chamber', d: '<b>What you see:</b> two wires on the far side of this wall, in her right heart: one hooked into the right atrium, one resting against the floor of the right ventricle. The atrial wire listens for her own P wave, and 0.16 s later the ventricular wire sends a small spike, which the ventricle answers.<br><b>Her numbers:</b> her own atria have settled to about <b>70</b> now that her blood pressure is back, and every P wave is followed by a spike and a beat. <b>118/66</b>, and the dizziness is gone.<br><b>Why the beat is still wide:</b> the wire starts the beat in one spot in the right ventricle instead of handing it to the branches, so the two sides still squeeze one after the other. That is the price of a rate you can rely on, and for most people it is a fair trade.<br><b>The valve itself:</b> untouched by any of this. The new leaflets open and close cleanly on every beat at the top of the picture, and the murmur she has now is the soft flow murmur of a valve that works.<br><b>Will the block recover?</b> some blocks settle as the swelling goes down over days. With a right bundle branch block before the procedure and a frame this deep it usually does not, which is why about 10 to 20 in 100 people with a self-expanding valve go home with a permanent pacemaker.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), RING = 196, MM = 10,
      frame = n >= 1, op = n === 1 ? cl((since - 1.6) / 2.4) : frame ? 1 : 0,
      swell = n === 2 ? cl(since / 7) * .5 : n >= 3 ? 1 : 0, lbDead = n >= 3, pace = n === 4,
      rate = n === 3 ? 36 : n === 4 ? 70 : 88;
    G.bg('#180f12', '#040205');
    // the cavity of the ventricle on the near side, then the wall of the septum facing us
    c.save(); c.fillStyle = '#3d0f17'; c.beginPath(); c.moveTo(0, 120); c.lineTo(152, 134); c.bezierCurveTo(112, 286, 74, 444, 48, 602); c.lineTo(0, 602); c.fill(); c.restore();
    c.save(); const mg = c.createLinearGradient(140, 140, 600, 600); mg.addColorStop(0, '#8e3c39'); mg.addColorStop(1, '#4d1b1f'); c.fillStyle = mg;
    c.beginPath(); c.moveTo(152, 134); c.lineTo(614, 134); c.lineTo(614, 604); c.lineTo(48, 604); c.bezierCurveTo(74, 444, 112, 286, 152, 134); c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(255,200,176,.11)'; c.lineWidth = 7;
    for (let i = 0; i < 8; i++) { const y = 180 + i * 56; c.beginPath(); c.moveTo(60, y + 30); c.bezierCurveTo(240, y - 14, 400, y + 26, 616, y - 6); c.stroke(); }
    const fgr = c.createLinearGradient(420, 0, 616, 0); fgr.addColorStop(0, 'rgba(18,6,10,0)'); fgr.addColorStop(1, 'rgba(18,6,10,.62)'); c.fillStyle = fgr; c.fillRect(420, 130, 200, 476); c.restore(); c.restore();
    // the aortic root above the ring
    c.save(); c.beginPath(); c.moveTo(198, 8); c.bezierCurveTo(168, 64, 176, 128, 198, RING); c.lineTo(420, RING); c.bezierCurveTo(444, 128, 452, 64, 422, 8); c.closePath();
    const rl = c.createLinearGradient(0, 0, 0, RING); rl.addColorStop(0, '#742430'); rl.addColorStop(1, '#4a1420'); c.fillStyle = rl; c.fill(); c.restore();
    c.save(); c.strokeStyle = '#c7a294'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(198, 4); c.bezierCurveTo(168, 64, 176, 128, 198, RING + 4); c.stroke();
    c.beginPath(); c.moveTo(422, 4); c.bezierCurveTo(452, 64, 444, 128, 420, RING + 4); c.stroke();
    c.strokeStyle = 'rgba(236,206,190,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(192, RING); c.lineTo(428, RING); c.stroke(); c.restore();
    G.label2(310, 26, 'To the aorta', 126, 24, {fs: 15, col: '#ffc9bb'});
    // the wiring on the wall: the His bundle, then the two branches
    const HIS = [[410, 222], [376, 227], [348, 230], [322, 234]],
      LBA = [[322, 234], [288, 268], [248, 340], [214, 428]], LBM = [[322, 234], [300, 286], [284, 370], [276, 456]],
      LBP = [[322, 234], [328, 284], [338, 374], [352, 464]], RB = [[322, 234], [372, 258], [400, 318], [416, 396], [424, 464]],
      ECC = [288, 490];
    const curve = pts => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); };
    const cord = (pts, dead, w) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(30,14,10,.45)'; c.lineWidth = w + 5; curve(pts); c.stroke();
      c.strokeStyle = dead ? '#9c968d' : '#f2e3bb'; c.lineWidth = w; curve(pts); c.stroke();
      if (!dead) { c.strokeStyle = 'rgba(255,250,224,.55)'; c.lineWidth = Math.max(1, w - 4); curve(pts); c.stroke(); } c.restore(); };
    // the thin pale place under the valve
    c.save(); c.fillStyle = 'rgba(238,230,212,.55)'; c.beginPath(); c.ellipse(318, 212, 28, 17, -.1, 0, T); c.fill();
    c.strokeStyle = 'rgba(242,234,216,.9)'; c.lineWidth = 2.5; c.stroke();
    c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(318 + s * 28, 204); c.lineTo(318 + s * 28, 220); c.stroke(); } c.restore();
    (n === 0 ? G.label : G.label2)(318, 206, 'Membranous septum: about 5 mm (example)', 30, 112, {fs: 14, col: '#f0e6cc'});
    c.save(); c.globalAlpha *= .5; cord(RB, true, 7);
    cord([[466, 186], [446, 196], [428, 208], [410, 222]], false, 8);
    c.fillStyle = '#ead9ab'; c.strokeStyle = 'rgba(40,28,16,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(480, 180, 22, 14, -.45, 0, T); c.fill(); c.stroke(); c.restore();
    if (n === 0) G.label2(480, 180, 'AV node, behind this wall', 424, 96, {fs: 14, col: '#e6dcc0'}); cord(HIS, false, 9); cord(LBA, lbDead, 7); cord(LBM, lbDead, 7); cord(LBP, lbDead, 7);
    c.save(); c.lineCap = 'round'; c.strokeStyle = lbDead ? 'rgba(156,150,141,.8)' : 'rgba(242,227,187,.8)'; c.lineWidth = 3;
    for (const L of [LBA, LBM, LBP]) for (let i = 0; i < 4; i++) { const p = G.along(L, .62 + i * .11), d = (i % 2 ? 1 : -1) * (16 + i * 5);
      c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + d, p[1] + 16, p[0] + d * 1.3, p[1] + 34); c.stroke(); } c.restore();
    (n === 0 ? G.label : G.label2)(404, 330, 'Right branch: blocked for years, behind this wall', 424, 546, {fs: 14, col: '#c8c2b6'});
    (n === 0 ? G.label : G.label2)(376, 228, 'Bundle of His, along its lower edge', 30, 152, {fs: 14, col: '#ffe9a0'});
    (n === 3 ? G.label : G.label2)(284, 330, lbDead ? 'Left branch: swollen and silent' : 'Left branch: everything she beats with', 26, 424, {fs: 14, col: lbDead ? '#c8c2b6' : '#ffe9a0'});
    // the old leaflets, then the frame that flattens them
    const beatU = G.turn('tv_b', rate / 60) % 1, sys = beatU < .34, oq = cl(beatU / .12) * cl((.34 - beatU) / .08);
    if (!frame) { c.save(); c.fillStyle = '#e8dcc0'; c.strokeStyle = '#b8a078'; c.lineWidth = 3;
      for (const s of [-1, 1]) { const hx = 310 + s * 106, tx = 310 + s * (20 + oq * 10), ty = 74;
        c.beginPath(); c.moveTo(hx, RING); c.bezierCurveTo(hx + s * 2, 132, tx + s * 28, 84, tx, ty);
        c.bezierCurveTo(tx + s * 20, ty + 82, hx - s * 52, RING + 14, hx, RING); c.closePath(); c.fill(); c.stroke();
        c.save(); c.strokeStyle = '#fffbe8'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty + 2); c.quadraticCurveTo(tx + s * 22, ty + 76, hx - s * 44, RING + 10); c.stroke(); c.restore(); }
      for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, u = hash(i) * .78 + .12; G.dot(310 + s * (26 + hash(i + 3) * 70), 86 + u * 96, 4 + hash(i + 7) * 3.5, '#fffbe8', 3, .92); } c.restore();
      G.label2(310, 104, 'Stiff leaflets, calcium, a narrow slot', 180, 56, {fs: 14, col: '#ffe9c0'}); }
    if (frame) { const w0 = 22 + op * 82, top = 56 - (1 - op) * 26, bot = RING + 6 * MM - (1 - op) * 42, H = bot - top,
        wAt = y => w0 * (1 - .26 * Math.sin(Math.PI * cl((y - top) / H)));
      c.save();
      if (op < .98) { c.strokeStyle = '#9fb0bd'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(310, -20); c.lineTo(310, top + 6); c.stroke(); }
      if (op > .05) { c.save(); c.globalAlpha *= .9 * op; c.fillStyle = '#e4ded0'; c.strokeStyle = '#b9a98c'; c.lineWidth = 2;
        for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(310 + s2 * 108, RING); c.bezierCurveTo(310 + s2 * 114, 150, 310 + s2 * 106, 110, 310 + s2 * 96, 88);
          c.lineTo(310 + s2 * 114, 84); c.bezierCurveTo(310 + s2 * 126, 124, 310 + s2 * 124, 164, 310 + s2 * 118, RING); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
      c.globalAlpha *= .86; c.lineCap = 'round';
      c.strokeStyle = '#dbe5ed'; c.lineWidth = 4;
      for (const s2 of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 20; i++) { const y = top + H * i / 20, x = 310 + s2 * wAt(y); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
      c.lineWidth = 2.8; c.strokeStyle = '#aebbc8';
      for (let r = 0; r < 4; r++) { const y0 = top + H * r / 4, y1 = top + H * (r + 1) / 4, wa = wAt(y0), wb = wAt(y1);
        for (let k = 0; k < 5; k++) { const xa0 = 310 - wa + 2 * wa * k / 5, xb0 = xa0 + 2 * wa / 5, xa1 = 310 - wb + 2 * wb * k / 5, xb1 = xa1 + 2 * wb / 5;
          c.beginPath(); c.moveTo(xa0, y0); c.lineTo(xb1, y1); c.moveTo(xb0, y0); c.lineTo(xa1, y1); c.stroke(); } }
      c.strokeStyle = '#f2f8ff'; c.lineWidth = 5; c.globalAlpha = 1; c.beginPath(); c.moveTo(310 - wAt(bot), bot); c.lineTo(310 + wAt(bot), bot); c.stroke();
      if (op > .5) { c.save(); c.globalAlpha *= op; c.fillStyle = 'rgba(246,241,222,.95)'; c.strokeStyle = '#bfb28c'; c.lineWidth = 2.2; const wl = wAt(140);
        for (const s2 of [-1, 1]) { const hx = 310 + s2 * (wl - 4), tx = 310 + s2 * (sys ? wl - 30 : 11), ty = 92;
          c.beginPath(); c.moveTo(hx, 172); c.bezierCurveTo(hx + s2 * 2, 136, tx + s2 * 20, 106, tx, ty);
          c.bezierCurveTo(tx + s2 * 16, ty + 54, hx - s2 * 34, 184, hx, 172); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
      c.restore();
      if (op > .9 && n <= 2) { c.save(); c.strokeStyle = '#9fe0ff'; c.lineWidth = 2.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(430, RING); c.lineTo(500, RING); c.moveTo(430, RING + 6 * MM); c.lineTo(500, RING + 6 * MM); c.stroke(); c.restore();
        G.arrow(486, RING + 3, 486, RING + 6 * MM - 3, '#9fe0ff', 3); G.arrow(486, RING + 6 * MM - 3, 486, RING + 3, '#9fe0ff', 3);
        G.label(486, RING + 30, 'The frame ends about 6 mm below the ring (example)', 396, 498, {fs: 14, col: '#9fe0ff'}); }
      if (op > .3 && n === 1) G.label(310, 120, 'New leaflets inside the frame', 160, 56, {fs: 14, col: '#eaf3ff'}); }
    // the swelling around the lower rim of the frame
    if (swell > 0) { c.save(); const pulse = .84 + .16 * Math.sin(G.t * 1.6);
      for (const s of [-1, 1]) { const x = 310 + s * 94, y = RING + 6 * MM, r = 54 * swell * pulse + 16;
        const gd = c.createRadialGradient(x, y, 4, x, y, r); gd.addColorStop(0, G.rgba('#ffb03a', .5 * swell)); gd.addColorStop(1, 'rgba(255,176,58,0)');
        c.fillStyle = gd; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); }
      const r2 = 88 * swell + 20, gd2 = c.createRadialGradient(320, 204, 6, 320, 204, r2);
      gd2.addColorStop(0, G.rgba('#ffb03a', .4 * swell)); gd2.addColorStop(1, 'rgba(255,176,58,0)');
      c.fillStyle = gd2; c.beginPath(); c.arc(320, 204, r2, 0, T); c.fill(); c.restore();
      G.label(364, 240, swell < .9 ? 'Swelling starts where the metal presses' : 'Swelling at its worst', 420, 292, {fs: 14, col: '#ffc46a'}); }
    // blood on its way out through the valve
    const FLOW = [[88, 566], [152, 462], [226, 352], [290, 262], [306, 150], [310, 14]];
    if (sys) { c.save(); c.globalAlpha *= .8;
      for (let i = 0; i < 9; i++) { const u = (G.t * (frame ? .55 : .8) + i / 9) % 1, pt = G.along(FLOW, u);
        G.dot(pt[0], pt[1], frame ? 7 : 5, '#ff8a7a', 4, .85 - u * .4); } c.restore(); }
    // the wave: down the His bundle, then the left branch, unless it is blocked
    const front = cl(beatU / .3);
    if (n <= 2) { const hq = cl(front / .34), bq = cl((front - .34) / .66);
      if (hq > 0 && hq < 1) { const p = G.along(HIS, hq); G.glow(p[0], p[1], 26, '#ffe88a', .8); G.dot(p[0], p[1], 9, '#fffbe0', 12); }
      if (bq > 0 && bq < 1) for (const L of [LBA, LBM, LBP]) { const p = G.along(L, bq); G.glow(p[0], p[1], 24, '#ffe88a', .7); G.dot(p[0], p[1], 8, '#fffbe0', 10); }
      if (bq > .2) { c.save(); c.globalAlpha *= .3 * (1 - bq); c.beginPath(); c.arc(322, 234, bq * 300, 0, T); c.strokeStyle = '#ffd37a'; c.lineWidth = 6; c.stroke(); c.restore(); } }
    if (n >= 3) { const pq = cl((G.turn('tv_p', 88 / 60) % 1) / .22);
      if (pq < 1) { const p = G.along(HIS, pq); G.glow(p[0], p[1], 24, '#ffe88a', .8); G.dot(p[0], p[1], 9, '#fffbe0', 12); }
      else { c.save(); c.strokeStyle = '#ff6a5a'; c.lineWidth = 7; c.lineCap = 'round'; const x = 322, y = 240, s = 17;
        c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore(); }
      G.label(322, 254, 'Every wave stops here', 140, 552, {fs: 14, col: '#ff9a8a'}); }
    if (n === 3) { const eq = cl(beatU / .34);
      G.dot(ECC[0], ECC[1], 11, eq < .5 ? '#fff0b0' : '#d8c08a', eq < .5 ? 18 : 4);
      if (eq < 1) { c.save(); c.globalAlpha *= .45 * (1 - eq); c.strokeStyle = '#ffd37a'; c.lineWidth = 6;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(ECC[0], ECC[1], Math.max(1, eq * 260 - i * 26), 0, T); c.stroke(); } c.restore(); }
      G.label(ECC[0], ECC[1], 'One cell low in the septum: 36 a minute', 200, 584, {fs: 14, col: '#ffcf8a'}); }
    // the two wires, on the far side of the septum
    if (pace) { c.save(); c.globalAlpha *= .5; c.setLineDash([7, 6]); c.strokeStyle = '#e0bcbc'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(548, 150, 62, 48, 0, 0, T); c.stroke(); c.beginPath(); c.ellipse(546, 436, 64, 96, 0, 0, T); c.stroke(); c.restore();
      const AL = [[614, 36], [592, 62], [570, 102], [552, 138], [528, 160], [546, 178]],
        VL = [[614, 24], [588, 68], [562, 150], [550, 272], [544, 390], [538, 494]];
      G.duct(AL, 3.5, {wall: '#c2ced8', lum: '#66707a', wt: 2}); G.duct(VL, 3.5, {wall: '#c2ced8', lum: '#66707a', wt: 2});
      const sen = beatU < .08, spk = beatU > .18 && beatU < .26;
      G.dot(546, 178, 8, sen ? '#7fe8ff' : '#9fb3c2', sen ? 14 : 3); G.dot(538, 494, 9, spk ? '#ffffff' : '#9fb3c2', spk ? 16 : 4);
      if (spk) { c.save(); c.globalAlpha *= .5; c.strokeStyle = '#eaf6ff'; c.lineWidth = 5; c.beginPath(); c.arc(538, 494, 20 + (beatU - .18) * 1600, 0, T); c.stroke(); c.restore(); }
      G.label(548, 134, 'Two wires in her right heart, behind this wall', 150, 56, {fs: 14, col: '#a9e4f6'});
      G.label(538, 494, 'Tip in the right ventricle: the spike starts the beat here', 262, 584, {fs: 14, col: '#a9e4f6'}); }
    // her strip
    const B = [], t0 = G.t - 5;
    if (n === 4) { const pd = 60 / 70; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1, spike: 1, wide: 1}); }
    else if (n === 3) { const pd = 60 / 88, vd = 60 / 36;
      for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, only: 1});
      for (let k = Math.ceil(t0 / vd); k * vd <= G.t; k++) B.push({t: k * vd, wide: 1}); }
    else { const pd = 60 / 88; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1, wide: 1}); }
    G.ecg(620, 44, 356, 180, B.filter(b => b.t > t0 - 1 && b.t <= G.t).sort((a, b) => a.t - b.t),
      n === 3 ? 'EKG: P waves and beats apart' : n === 4 ? 'EKG: P, spike, wide beat' : 'EKG: a P before every wide beat', 0);
    const rows = n === 0 ? [['88 a minute, a P before every beat', g1], ['Right branch gone for years: every beat wide', am], ['The old valve is stiff with calcium', am]]
      : n === 1 ? [['The frame ends 6 mm below the ring (example)', am], ['New leaflets open and close well', g1], ['Still 88 a minute, the beat no wider', g1]]
      : n === 2 ? [['Temporary wire out in the evening', wt], ['Still 88 a minute, EKG unchanged', g1], ['Swelling starts where the metal presses', am]]
      : n === 3 ? [['P waves 88, beats 36, no relation', rd], ['84/48, pale and dizzy at breakfast', rd], ['One cell low in the septum keeps her going', am], ['Atropine works above this level, not here', wt]]
      : [['Every P followed 0.16 s later by a beat, 70', g1], ['118/66, the dizziness gone', g1], ['Wide beat: it starts in one spot', wt], ['10 to 20 in 100 need this with this valve', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:lyme, 26 years: from a tick on the thigh to the AV node, and back again with antibiotics
S.push({id: 'lymenode', sim: 'heart', lv: 'Tissue', title: 'From the tick to the AV node', zin: 'myo-ap', zout: 'conduct',
  kw: /lyme|borrelia|tick|erythema migrans|carditis|spirochete|ceftriaxone|doxycycline/i,
  src: [['Diagnosis and treatment of Lyme carditis, JACC 2019', P('30765038')],
    ['Lyme carditis, review 2015', P('25999222')],
    ['Transmission time after tick attachment, review 2015', P('25565881')],
    ['Lyme borreliosis, Nature Reviews Disease Primers 2016', P('27976670')],
    ['How the spirochete crosses a vessel wall, 2015', P('26684456')],
    ['Suspicious Index in Lyme Carditis (SILC score), 2018', P('30350436')]],
  steps: [
    {t: 'A tick on his thigh, feeding', d: '<b>What you see:</b> a tick with its mouthparts held in the skin. The barbed shaft it drives in is not a needle; it is an anchor, and it sits there for days. Inside the tick, coiled spiral bacteria (<i>Borrelia burgdorferi</i>) leave the gut, travel to the salivary glands and go down into the skin with the saliva.<br><b>Why time matters:</b> the spirals have to wake up, change their coat and move through the tick before they can be passed on. The longer a tick feeds the greater the risk, and most infections follow more than a day of attachment. A short time is not a safe time: in animals it has happened faster, and the shortest time that can infect a person has never been pinned down.<br><b>What it looks like to him:</b> nothing. A feeding nymph is the size of a poppy seed and its saliva numbs the skin, which is why he never saw it.<br><b>In the skin:</b> the spirals do not swim in blood like most bacteria. They corkscrew through the thick gel between the collagen fibers of the skin, which is what they are built for.'},
    {t: 'The ring on the skin', d: '<b>What you see:</b> the same patch of skin from above, days later. The spirals crawl outward from the bite in every direction. Where they arrive, white cells follow and the skin turns red; in the middle, where they have already gone, the skin calms down. A red ring spreads outward with a paler centre: <b>erythema migrans</b>.<br><b>How fast:</b> the edge moves a few centimeters a day, and the rash is often bigger than a hand before anyone notices. It is usually flat and barely itchy, which is why it is so easy to ignore.<br><b>What happened to his:</b> it faded on its own after a few weeks. The rash going away does not mean the infection has gone; it means the spirals have left the skin and are travelling.<br><b>The trap:</b> the blood test can still be negative while the rash is there. A typical ring in a place where the tick lives is enough on its own to treat.'},
    {t: 'Out of a small vessel, beside the node', d: '<b>What you see:</b> a small vessel cut open lengthwise. A few spirals travel in the blood, but they do not float along: they catch on the inner wall with sticky surface proteins, let go, catch again, and so drag themselves slowly along against the flow.<br><b>Getting out:</b> where one finds a join between two lining cells it pushes its head in and screws its way through the wall into the tissue outside, which takes it only a minute or two. Very few spirals are ever in the blood at one time; it is this slow crawling and crossing that gets them everywhere.<br><b>Where they settle:</b> in the tissue they hold on to collagen fibers, exactly as they did in the skin, and move along them. Collagen is thick around the heart valves and through the little triangle of tissue that holds the AV node, which is one reason the node is hit so often.<br><b>What the EKG shows at this moment:</b> nothing at all. The spirals are there for days before anything changes.'},
    {t: 'The node pushed apart', d: '<b>What you see:</b> the AV node itself. Its small pale cells normally lie woven together so that a wave can hand itself on from cell to cell. Here white cells (lymphocytes and plasma cells) have pushed in between them and fluid has widened every gap.<br><b>The important part:</b> the node cells are not dead. Nothing is burnt, nothing is scarred. The wave simply has further to jump and arrives late, and sometimes does not arrive at all.<br><b>His numbers:</b> P waves 69 a minute; the wait stretches 0.32, then 0.38, then 0.42 s, and then one wave is lost altogether. His pulse is 52 and the beats stay narrow, because the block is in the node and the wiring below it is healthy.<br><b>The frightening part:</b> for half an hour on the monitor nothing got through at all, and then it went back to a long wait. Lyme block changes level by the hour, which is why he is watched on telemetry and not sent home.<br><b>Why no pacemaker:</b> a box and a lead would be permanent; this block is not. Block at the node also answers to atropine, and a temporary wire covers the worst hours.'},
    {t: 'Ceftriaxone, and the node opens again', d: '<b>What you see:</b> the antibiotic arrives in the same small vessel and spreads into the tissue. Ceftriaxone blocks the tool the spiral uses to stitch its own wall together, so the wall fails as the bacterium grows and the spiral falls apart. White cells stop being called in, the fluid drains away and the gaps between the node cells close.<br><b>What the strip does:</b> the wait shortens day by day until every P wave has its beat again: <b>72 a minute, 118/70</b>. Most people are back to normal conduction within a week, and high-grade block usually settles within days.<br><b>How long and with what:</b> IV ceftriaxone while the block is high-grade or the PR is over 0.30 s, then tablets (doxycycline) to finish two to three weeks in all.<br><b>The one that matters:</b> a young person with new heart block and no other reason is the picture of Lyme carditis. The SILC score, with the COSTAR mnemonic (constitutional symptoms, outdoor activity, sex male, tick bite, age under 50, rash), is the reminder to test before anyone implants a pacemaker they will never need.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    // one spiral bacterium: a flat wave, as it really moves
    const spiro = (x, y, ang, len, col, w, ph, amp) => { c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.lineWidth = w || 3.2; c.lineCap = 'round';
      c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, px = (u - .5) * len, py = Math.sin(u * Math.PI * 4 + (ph || 0)) * (amp == null ? 6 : amp); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); };
    const wbc = (x, y, r, col) => { c.save(); c.fillStyle = col || '#bcd0e0'; c.strokeStyle = 'rgba(40,60,80,.5)'; c.lineWidth = 2;
      c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * T, rr = r * (1 + .16 * Math.sin(a * 3 + x)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(70,96,128,.75)'; c.beginPath(); c.ellipse(x - r * .2, y, r * .52, r * .46, .4, 0, T); c.fill(); c.restore(); };
    if (n === 0) { G.bg('#1b1410', '#060406');
      // skin: horny layer, epidermis, dermis with its collagen
      c.save(); const dg = c.createLinearGradient(0, 330, 0, 604); dg.addColorStop(0, '#c98d72'); dg.addColorStop(1, '#8a4f44'); c.fillStyle = dg; c.fillRect(0, 330, 614, 274);
      c.fillStyle = '#e8c4a4'; c.fillRect(0, 300, 614, 34); c.fillStyle = '#f3ddc4'; c.fillRect(0, 294, 614, 9);
      c.strokeStyle = 'rgba(255,238,216,.4)'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const y = 368 + i * 26; c.beginPath(); c.moveTo(-10, y + 8); c.bezierCurveTo(160, y - 14, 340, y + 20, 624, y - 4); c.stroke(); }
      c.strokeStyle = '#a23c3c'; c.lineWidth = 13; c.beginPath(); c.moveTo(-10, 520); c.bezierCurveTo(180, 542, 380, 498, 624, 524); c.stroke();
      c.strokeStyle = '#d85a52'; c.lineWidth = 7; c.stroke(); c.restore();
      G.label2(96, 396, 'Collagen fibers of the skin', 110, 338, {fs: 14, col: '#ffd9bb'});
      G.label2(470, 516, 'A small vessel', 492, 584, {fs: 14, col: '#ff9a8a'});
      // the tick: body, shield, legs, and the barbed mouthpart held in the skin
      c.save(); c.strokeStyle = '#4a3322'; c.lineWidth = 7; c.lineCap = 'round';
      for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4, x0 = 300 + s * 70, y0 = 150 + k * 30;
        c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + s * 70, y0 - 26 + k * 12, x0 + s * 112, y0 + 16 + k * 16); c.stroke(); }
      const bg2 = c.createRadialGradient(272, 150, 12, 300, 186, 130); bg2.addColorStop(0, '#9a6e43'); bg2.addColorStop(1, '#4e3320');
      c.fillStyle = bg2; c.beginPath(); c.ellipse(300, 186, 112, 84, 0, 0, T); c.fill(); c.strokeStyle = '#2d1d10'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#6b4526'; c.beginPath(); c.ellipse(300, 144, 54, 34, 0, 0, T); c.fill();
      c.fillStyle = '#3a2614'; c.beginPath(); c.moveTo(286, 262); c.lineTo(314, 262); c.lineTo(308, 352); c.lineTo(292, 352); c.closePath(); c.fill();
      c.strokeStyle = '#3a2614'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(300 + s * 22, 256); c.quadraticCurveTo(300 + s * 30, 290, 300 + s * 20, 320); c.stroke(); }
      c.strokeStyle = '#2d1d10'; c.lineWidth = 3; for (let i = 0; i < 5; i++) { const y = 278 + i * 16; c.beginPath(); c.moveTo(292, y); c.lineTo(282, y + 9); c.moveTo(308, y); c.lineTo(318, y + 9); c.stroke(); }
      // the gut and the salivary glands inside it
      c.fillStyle = 'rgba(58,28,28,.85)'; c.beginPath(); c.ellipse(346, 196, 48, 40, .3, 0, T); c.fill();
      c.fillStyle = 'rgba(226,216,188,.6)'; for (const p of [[250, 214], [238, 244], [262, 250]]) { c.beginPath(); c.ellipse(p[0], p[1], 20, 15, .4, 0, T); c.fill(); } c.restore();
      G.label(346, 196, 'Its gut: the spirals wait here', 420, 92, {fs: 14, col: '#ffc9a8'});
      G.label(250, 226, 'Salivary glands', 126, 78, {fs: 14, col: '#f0e4c4'});
      G.label(300, 300, 'The mouthpart is an anchor, not a needle', 230, 584, {fs: 14, col: '#ffd9bb'});
      // spirals: gut, glands, down the shaft, out between the fibers
      const PATH = [[350, 200], [306, 218], [262, 232], [286, 286], [300, 340], [304, 392], [286, 440], [240, 470]];
      for (let i = 0; i < 7; i++) { const u = (G.t * .1 + i / 7) % 1, p = G.along(PATH, u), p2 = G.along(PATH, Math.min(1, u + .02));
        spiro(p[0], p[1], Math.atan2(p2[1] - p[1], p2[0] - p[0]), 30, '#9ef7b0', 3, G.t * 9 + i, 5); }
      for (let i = 0; i < 4; i++) { const x = 120 + i * 96 + Math.sin(G.t * .5 + i) * 14, y = 420 + (i % 2) * 64;
        spiro(x, y, .2 + Math.sin(G.t * .3 + i) * .4, 32, '#9ef7b0', 3, G.t * 9 + i * 2, 5); }
      G.label(240, 470, 'Into the skin, between the fibers', 170, 514, {fs: 14, col: '#9ef7b0'}); }
    if (n === 1) { G.bg('#1b1410', '#060406');
      c.save(); const sg = c.createRadialGradient(300, 320, 40, 300, 320, 420); sg.addColorStop(0, '#e0b193'); sg.addColorStop(1, '#bd8468'); c.fillStyle = sg; c.fillRect(0, 0, 614, 604);
      c.strokeStyle = 'rgba(120,70,50,.25)'; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = hash(i) * 614, y = hash(i + 7) * 604, a = hash(i + 3) * T;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke(); }
      const R = 72 + (since % 13) * 15, Rr = Math.min(R, 250);
      const rg = c.createRadialGradient(300, 320, Math.max(1, Rr - 54), 300, 320, Rr + 16);
      rg.addColorStop(0, 'rgba(196,72,60,0)'); rg.addColorStop(.6, 'rgba(206,64,54,.5)'); rg.addColorStop(1, 'rgba(206,64,54,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(300, 320, Rr + 16, 0, T); c.fill();
      c.fillStyle = 'rgba(180,60,50,.35)'; c.beginPath(); c.arc(300, 320, 26, 0, T); c.fill(); c.restore();
      for (let i = 0; i < 10; i++) { const a = i / 10 * T + G.t * .05, x = 300 + Math.cos(a) * (Rr + 6), y = 320 + Math.sin(a) * (Rr + 6);
        spiro(x, y, a, 30, '#9ef7b0', 3, G.t * 9 + i, 5); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * T + .26, x = 300 + Math.cos(a) * (Rr - 26), y = 320 + Math.sin(a) * (Rr - 26); wbc(x, y, 11, '#cfe0ee'); }
      G.label(300, 320, 'The bite, weeks ago', 150, 556, {fs: 14, col: '#ffd9bb'});
      G.label(300 + (Rr + 6), 320, 'Spirals crawl outward', 470, 100, {fs: 14, col: '#9ef7b0'});
      G.label(300, 320 - (Rr - 26), 'Red where they meet the white cells', 260, 58, {fs: 14, col: '#ffb0a4'});
      G.label(300 - 40, 320 + 40, 'Calm skin in the middle', 120, 430, {fs: 14, col: '#ffd9bb'});
      c.save(); c.strokeStyle = '#fff2dc'; c.lineWidth = 3; c.beginPath(); c.moveTo(430, 560); c.lineTo(550, 560); c.moveTo(430, 552); c.lineTo(430, 568); c.moveTo(550, 552); c.lineTo(550, 568); c.stroke(); c.restore();
      G.text(490, 540, '5 cm', {fs: 14, col: '#fff2dc', w: 700}); }
    if (n === 2) { G.bg('#140e12', '#050306');
      // tissue with its collagen, and the corner of the node it leads to
      c.save(); const tg = c.createLinearGradient(0, 200, 614, 604); tg.addColorStop(0, '#7e3a3c'); tg.addColorStop(1, '#4a1c22'); c.fillStyle = tg; c.fillRect(0, 150, 614, 454);
      c.strokeStyle = 'rgba(255,240,214,.3)'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const y = 300 + i * 44; c.beginPath(); c.moveTo(-10, y + 10); c.bezierCurveTo(180, y - 16, 380, y + 24, 624, y - 6); c.stroke(); }
      c.fillStyle = 'rgba(240,228,190,.5)'; c.beginPath(); c.ellipse(470, 520, 120, 62, -.2, 0, T); c.fill();
      for (let i = 0; i < 40; i++) { const a = hash(i) * T, r = Math.sqrt(hash(i + 5)) * .88;
        c.save(); c.translate(470 + Math.cos(a) * 106 * r, 520 + Math.sin(a) * 52 * r); c.rotate(-.2 + hash(i + 9) - .5);
        c.fillStyle = G.rgba(G.mix('#fff4d8', '#d9b277', hash(i + 3)), .75); c.beginPath(); c.ellipse(0, 0, 13, 6, 0, 0, T); c.fill(); c.restore(); } c.restore();
      G.label(470, 520, 'The AV node, a little further on', 420, 576, {fs: 14, col: '#f0e6cc'});
      // the vessel, cut open along its length
      c.save(); c.fillStyle = '#5d1420'; c.beginPath(); c.moveTo(-10, 96); c.bezierCurveTo(180, 120, 380, 74, 624, 104); c.lineTo(624, 252); c.bezierCurveTo(380, 226, 180, 272, -10, 248); c.closePath(); c.fill();
      for (const sgn of [0, 1]) { c.strokeStyle = '#e8c6b4'; c.lineWidth = 12; c.beginPath();
        if (!sgn) { c.moveTo(-10, 96); c.bezierCurveTo(180, 120, 380, 74, 624, 104); } else { c.moveTo(-10, 248); c.bezierCurveTo(180, 272, 380, 226, 624, 252); } c.stroke(); }
      c.strokeStyle = 'rgba(120,70,60,.8)'; c.lineWidth = 2.5;
      for (let i = 0; i < 9; i++) { const x = i * 70; c.beginPath(); c.moveTo(x, 90); c.lineTo(x + 8, 108); c.moveTo(x, 256); c.lineTo(x + 8, 238); c.stroke();
        c.fillStyle = 'rgba(96,54,48,.8)'; c.beginPath(); c.ellipse(x + 34, 100 + Math.sin(i) * 6, 9, 5, 0, 0, T); c.fill(); c.beginPath(); c.ellipse(x + 34, 246 + Math.sin(i + 2) * 6, 9, 5, 0, 0, T); c.fill(); } c.restore();
      G.label(300, 172, 'Blood: very few spirals are in it at any moment', 230, 58, {fs: 14, col: '#ffb0a4'});
      for (let i = 0; i < 7; i++) { const u = (G.t * .16 + i / 7) % 1; G.rbc(u * 640 - 20, 150 + Math.sin(i * 2 + G.t) * 36, 17, i, '#c4402e', .85); }
      // spirals: rolling along the wall, one through it, two out on the fibers
      for (let i = 0; i < 3; i++) { const u = (G.t * .07 + i / 3) % 1, x = u * 620 - 10, y = 112 + Math.sin(u * 9 + i) * 5;
        spiro(x, y, .08, 30, '#9ef7b0', 3, G.t * 9 + i, 5); }
      const q = (G.t * .2) % 1, cx = 300, cy = 226 + q * 78;
      spiro(cx, cy, 1.4, 34, '#9ef7b0', 3.4, G.t * 9, 5);
      G.label(cx, cy, 'Out between two cells of the wall', 220, 330, {fs: 14, col: '#9ef7b0'});
      for (let i = 0; i < 4; i++) { const u = (G.t * .05 + i / 4) % 1, p = [60 + u * 420, 388 + i * 48 + Math.sin(u * 7) * 8];
        spiro(p[0], p[1], .1 + Math.sin(u * 6) * .2, 32, '#9ef7b0', 3, G.t * 9 + i, 5); }
      G.label(300, 436, 'Along the collagen fibers, toward the node', 200, 554, {fs: 14, col: '#9ef7b0'}); }
    if (n >= 3) { G.bg('#140e12', '#050306');
      const heal = n === 4 ? cl((since - 1) / 8) : 0, gap = n === 3 ? 1 : 1 - heal;
      c.save(); const tg = c.createLinearGradient(0, 80, 614, 604); tg.addColorStop(0, '#7e3a3c'); tg.addColorStop(1, '#4a1c22'); c.fillStyle = tg; c.fillRect(0, 0, 614, 604);
      c.strokeStyle = 'rgba(255,200,176,.1)'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { const y = 80 + i * 118; c.beginPath(); c.moveTo(-10, y + 12); c.bezierCurveTo(200, y - 18, 400, y + 26, 624, y - 8); c.stroke(); } c.restore();
      // the vessel the drug comes in by
      c.save(); c.strokeStyle = '#a23c3c'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 78); c.bezierCurveTo(200, 104, 400, 58, 624, 92); c.stroke();
      c.strokeStyle = '#d85a52'; c.lineWidth = 16; c.stroke(); c.restore();
      // the node: small pale cells woven together, pushed apart while it is inflamed
      c.save(); c.translate(300, 350); c.rotate(-.16);
      const ng = c.createRadialGradient(-40, -20, 10, 0, 0, 230); ng.addColorStop(0, '#f6e6bc'); ng.addColorStop(1, '#c09a64');
      c.fillStyle = ng; c.beginPath(); c.ellipse(0, 0, 232, 128, 0, 0, T); c.fill(); c.strokeStyle = 'rgba(120,84,40,.8)'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 124; i++) { const a = hash(i) * T, r = Math.sqrt(hash(i + 5)) * .94, bx = Math.cos(a) * 214 * r, by = Math.sin(a) * 112 * r,
          push = gap * (hash(i + 2) - .5) * 24;
        c.save(); c.translate(bx + push, by + push * .5); c.rotate(Math.sin(bx * .012) * .7 + (hash(i + 9) - .5) * .5);
        c.fillStyle = G.mix('#fff4d8', '#d2a96e', hash(i + 3)); c.strokeStyle = 'rgba(100,70,34,.55)'; c.lineWidth = 1.1;
        c.beginPath(); c.ellipse(0, 0, 13, 4.6, 0, 0, T); c.fill(); c.stroke(); c.restore(); }
      c.strokeStyle = 'rgba(150,110,56,.22)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, 0, 232 - i * 42, 128 - i * 23, 0, 0, T); c.stroke(); } c.restore();
      G.label(300, 350, gap > .5 ? 'The node cells are alive: nothing is scarred' : 'The gaps close again', 150, 566, {fs: 14, col: '#ffe9a0'});
      // the white cells and the fluid between them, and the spirals among them
      const cells = 26;
      for (let i = 0; i < cells; i++) { const a = hash(i * 3) * T, r = Math.sqrt(hash(i * 5 + 1)) * .92,
          x = 300 + Math.cos(a) * 200 * r, y = 350 + Math.sin(a) * 104 * r, out = heal * (120 + hash(i) * 90);
        c.save(); c.globalAlpha *= cl(1 - heal * 1.1); wbc(x + Math.cos(a) * out, y + Math.sin(a) * out, 8 + hash(i + 6) * 4, hash(i + 4) > .6 ? '#cfe0ee' : '#aec6dc'); c.restore(); }
      for (let i = 0; i < 5; i++) { const a = hash(i * 7) * T, r = Math.sqrt(hash(i * 2 + 3)) * .8, x = 300 + Math.cos(a) * 180 * r, y = 350 + Math.sin(a) * 92 * r;
        if (n === 3) spiro(x, y, a, 30, '#9ef7b0', 3, G.t * 9 + i, 5);
        else { c.save(); c.globalAlpha *= cl(1 - heal * 1.4); spiro(x, y, a, 30, '#9ef7b0', 3, G.t * 9 + i, 5 * cl(1 - heal));
          if (heal > .25) { c.globalAlpha *= .8; c.fillStyle = '#9ef7b0'; for (let k = 0; k < 4; k++) G.dot(x - 14 + k * 9, y + (hash(k + i) - .5) * 16, 3, '#9ef7b0', 3, .8); } c.restore(); } }
      if (n === 3) G.label(300 + 150, 350 - 70, 'White cells and fluid push them apart', 420, 96, {fs: 14, col: '#bcd0e0'});
      // the antibiotic arriving
      if (n === 4) { for (let i = 0; i < 12; i++) { const u = cl((since - .4 - i * .12) / 3.2), x = 60 + hash(i) * 500, y = 92 + u * (220 + hash(i + 3) * 200);
          if (u <= 0) continue; c.save(); c.globalAlpha *= .85; c.fillStyle = 'rgba(126,226,255,.75)'; c.strokeStyle = '#bff0ff'; c.lineWidth = 1.6;
          c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * T + .3, px = x + Math.cos(a) * 11, py = y + Math.sin(a) * 11; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
        G.label(180, 150, 'Ceftriaxone: the wall the spiral builds will not hold', 200, 96, {fs: 14, col: '#9fe0ff'});
        if (heal > .3) G.label(470, 250, 'The white cells leave', 470, 200, {fs: 14, col: '#bcd0e0'}); }
      // the wave crossing the node, with the wait it takes today
      const pd = 60 / (n === 4 ? 72 : 69), cyc = since % 14, allBlock = n === 3 && cyc > 10 && cyc < 13.4,
        k = Math.floor(G.t / pd), idx = ((k % 4) + 4) % 4,
        wait = n === 4 ? .16 : [.32, .38, .42, 0][idx], lost = n === 3 && (idx === 3 || allBlock),
        u = (G.t / pd) % 1, tSec = u * pd;
      const IN = [[96, 214], [160, 256], [212, 292], [268, 320]], OUT = [[332, 380], [392, 424], [448, 470], [502, 520]];
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      for (const L of [IN, OUT]) { c.strokeStyle = 'rgba(40,24,12,.4)'; c.lineWidth = 11; c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const p of L.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
        c.strokeStyle = 'rgba(244,226,176,.75)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,250,224,.5)'; c.lineWidth = 2.5; c.stroke(); } c.restore();
      G.label2(120, 230, 'From the atria', 60, 92, {fs: 14, col: '#ffe9a0'});
      G.label2(494, 512, 'On to the ventricles', 470, 566, {fs: 14, col: '#ffe9a0'});
      if (tSec < .08) { const p = G.along(IN, cl(tSec / .08)); G.glow(p[0], p[1], 26, '#ffe88a', .8); G.dot(p[0], p[1], 9, '#fffbe0', 12); }
      else if (!lost && tSec < wait) { const p = [268 + (332 - 268) * cl((tSec - .08) / (wait - .08)), 320 + 60 * cl((tSec - .08) / (wait - .08))];
        G.glow(p[0], p[1], 22, '#ffd37a', .7); G.dot(p[0], p[1], 8, '#fff2c0', 10); }
      else if (!lost && tSec < wait + .1) { const p = G.along(OUT, cl((tSec - wait) / .1)); G.glow(p[0], p[1], 26, '#ffe88a', .8); G.dot(p[0], p[1], 9, '#fffbe0', 12); }
      else if (lost && tSec > .08) { c.save(); c.strokeStyle = '#ff6a5a'; c.lineWidth = 7; c.lineCap = 'round'; const x = 300, y = 350, s = 20;
        c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore();
        G.label(300, 350 + 30, allBlock ? 'For half an hour, nothing got through' : 'This wave is lost', 230, 96, {fs: 14, col: '#ff9a8a'}); }
      // the wait, measured against a healthy 0.20 s
      c.save(); const bx = 620, by = 236, bw = 356; c.fillStyle = 'rgba(12,18,26,.8)'; c.fillRect(bx, by, bw, 48);
      c.fillStyle = lost ? '#ff6a5a' : wait > .3 ? '#ffb03a' : '#5fe08a'; c.fillRect(bx + 6, by + 22, (bw - 12) * cl((lost ? .5 : wait) / .5), 16);
      c.strokeStyle = '#eaf2ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx + 6 + (bw - 12) * .4, by + 18); c.lineTo(bx + 6 + (bw - 12) * .4, by + 44); c.stroke(); c.restore();
      G.text(bx + 80, by + 12, lost ? 'no beat' : 'wait ' + wait.toFixed(2) + ' s', {fs: 14, col: '#eaf2ff', w: 700});
      G.text(bx + 250, by + 12, 'healthy 0.20 s', {fs: 13, col: '#9fb3c2', w: 500}); }
    // the strip
    const B = [], t0 = G.t - 5;
    if (n <= 2) { const pd = 60 / 69; for (let q2 = Math.ceil(t0 / pd); q2 * pd <= G.t; q2++) B.push({t: q2 * pd, p: 1}); }
    else if (n === 4) { const pd = 60 / 72; for (let q2 = Math.ceil(t0 / pd); q2 * pd <= G.t; q2++) B.push({t: q2 * pd, p: 1}); }
    else { const pd = 60 / 69, PR = [.32, .38, .42, 0], cyc = since % 14;
      for (let q2 = Math.ceil(t0 / pd); q2 * pd <= G.t; q2++) { const t = q2 * pd, i2 = ((q2 % 4) + 4) % 4, blk = ((t - D.at) % 14) > 10 && ((t - D.at) % 14) < 13.4;
        B.push({t, only: 1}); if (!blk && PR[i2]) B.push({t: t + PR[i2]}); } }
    G.ecg(620, 44, 356, 180, B.filter(b => b.t > t0 - 1 && b.t <= G.t).sort((a, b) => a.t - b.t),
      n === 3 ? 'EKG: each wait longer, then a gap' : n === 4 ? 'EKG: a P before every beat again' : 'EKG: still normal', 0);
    const rows = n === 0 ? [['He never saw the tick', wt], ['A feeding nymph is the size of a poppy seed', wt], ['The longer it feeds, the greater the risk', am]]
      : n === 1 ? [['The edge moves a few centimeters a day', am], ['It faded on its own after a few weeks', wt], ['The blood test can still be negative', am]]
      : n === 2 ? [['Nothing on the EKG yet, for days', g1], ['They cross a vessel wall in a minute or two', wt], ['Collagen is thick around the node', wt]]
      : n === 3 ? [['P waves 69, pulse 52, beats narrow', am], ['Waits 0.32, 0.38, 0.42, then one is lost', rd], ['112/68, light-headed on the trail', am], ['Block at the node, so atropine can help', wt]]
      : [['A P before every beat again: 72 a minute', g1], ['118/70, cardiac index 2.8', g1], ['IV first, then tablets, two to three weeks', wt], ['No permanent pacemaker: this block goes', g1]];
    G.readout(620, n >= 3 ? 300 : 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:sarcoid, 45 years: clumps of cells in the top of the wall, then scar, then a loop
S.push({id: 'granuloma', sim: 'heart', lv: 'Tissue', title: 'Clumps in the wall, scar, and a loop', zin: 'myo-ap', zout: 'conduct',
  kw: /sarcoid|granuloma|giant cell|heart block young|scar|ventricular tachycardia|septal scar|ICD upgrade/i,
  src: [['Diagnosis and management of cardiac sarcoidosis, AHA statement 2024', P('38634276')],
    ['Management of cardiac sarcoidosis, European Heart Journal 2024', P('38923509')],
    ['The immunopathogenesis of sarcoidosis, 2024', P('38734536')],
    ['Ventricular tachycardia in cardiac sarcoidosis, 2021', P('34430947')],
    ['HRS consensus on arrhythmias in cardiac sarcoidosis, 2014', P('24819193')]],
  steps: [
    {t: 'The top of the wall, four years ago', d: '<b>What you see:</b> the top of the wall between the two ventricles, cut so that you can see through it. The left ventricle is on the left, the right ventricle on the right. Running down inside the muscle are the bundle of His and, just below it, the start of the left and the right branch. Everything the ventricles do has to come through this small piece of wall.<br><b>How fast it normally goes:</b> the wave crosses from the top of the wall to both branches in about 0.05 s, which is why the beat on the EKG is narrow (0.08 s). Nothing in the picture is fragile; it is simply all in one place.<br><b>What is already happening:</b> a few white cells travel in a small vessel through the muscle: T cells, which hand out orders, and macrophages, which do the work. In her lungs they have been gathering for four years.<br><b>Why the heart is the danger:</b> sarcoid in the lungs is often quiet and can settle by itself. The same clumps in this small piece of wall stop the beat or start a fast rhythm, and that is what kills people with sarcoidosis.'},
    {t: 'The macrophages build a clump', d: '<b>What you see:</b> T cells settle in the muscle and call macrophages in. The macrophages crowd together, flatten against each other and some of them fuse: several cells become one large cell with its nuclei pushed around the rim. Around the outside sits a collar of T cells. That ball of cells is a <b>granuloma</b>.<br><b>What is not in it:</b> no bacteria, no virus, nothing to kill, and no dead mush in the middle. That dead middle is what tuberculosis makes; sarcoid clumps stay solid, which is one way a pathologist tells them apart.<br><b>Why it happens:</b> nobody knows what the immune system is answering. Something inhaled, some protein the body no longer recognizes. What is clear is that the clumps are the reaction, not the cause.<br><b>What it does to the muscle:</b> nothing at first. The clump pushes the muscle cells aside and they go on working around it. Her heart is normal on an echo at this point.'},
    {t: 'Clumps around the bundle: the block', d: '<b>What you see:</b> three clumps have grown around the bundle of His. The wave comes down from the atria, reaches them and stops: the clumps push the conducting cells apart and swell the tissue between them, and the signal has nowhere to jump to. Nothing below is being told to beat.<br><b>What it looked like a year ago:</b> she fainted at work. The EKG showed P waves marching on their own with nothing following them, and she was given a dual-chamber pacemaker: one wire in the atrium, one in the right ventricle. The wire takes over and the ventricle answers it.<br><b>The question that was not asked:</b> complete heart block in someone under 60, with no heart attack and no valve operation behind it, is sarcoid until proved otherwise. An MRI or a PET scan at that moment shows the clumps, and steroids started then can bring conduction back in some people.<br><b>Why a pacemaker is not enough:</b> it keeps the rate up, and it does nothing about what the clumps leave behind.'},
    {t: 'The clumps shrink, the scar stays', d: '<b>What you see:</b> a year of steroids later, the clumps are smaller and quieter. Where they sat there are now white bands of scar running through the muscle, and between the bands a few strands of living muscle have survived.<br><b>What scar is:</b> collagen. It carries no signal at all, so the wave has to go around it. Those surviving strands between the bands become narrow alleys where the wave can only crawl.<br><b>Her scans:</b> the MRI before her pacemaker showed patchy enhancement right here, in the upper part of the septum, and the PET showed the clumps were still active. Steroids calm the inflammation; they do not take away the scar.<br><b>Why this step matters more than the block:</b> a blocked heart can be paced. This pattern, islands of dead tissue with living alleys between them, is the thing that makes a fast rhythm possible, and a pacemaker cannot protect her from that.'},
    {t: 'The loop: 176 a minute', d: '<b>What you see:</b> a beat enters one of those narrow alleys. Inside the alley it crawls, because there is so little muscle to carry it. By the time it comes out the other end, the muscle all around has finished its beat and is ready again, so the wave turns and goes straight back in. Around and around: that is <b>reentry</b>.<br><b>The arithmetic:</b> one lap takes 0.34 s. Sixty seconds divided by 0.34 gives about <b>176</b> laps, and every lap sends one beat out into the ventricles. Because it starts in the muscle and not in the wiring, the beat is wide.<br><b>Her numbers:</b> 176 a minute, 92/60, dizzy in the middle of a staff meeting. The ventricles have about a third of a second to fill, so little blood is moved and her pressure falls.<br><b>Why her pacemaker does nothing:</b> it is built to make beats when they are missing, not to stop them. It can see this rhythm but it cannot end it. Only a shock, or a drug, or an ablation of the alley can.'},
    {t: 'One shock, and what is left', d: '<b>What you see:</b> the shock fires every cell in the picture at the same moment, including the alley. With every cell busy at once, the wave at the head of the loop runs into tissue that cannot answer, and the loop stops. The rhythm that comes back is her own sinus node, with the pacemaker following it.<br><b>Timed, not random:</b> the shock is synchronized to her own beat, so that it cannot land on a T wave and start something worse. With a pressure of 92/60 and a patient who is awake, this is the treatment, with sedation first.<br><b>Her numbers after it:</b> 78 a minute, 116/70, and the dizziness gone.<br><b>What has not changed:</b> the scar is still there and so are the clumps. That is why she needs an implantable defibrillator rather than the pacemaker she has, and immunosuppression for the active inflammation. In cardiac sarcoid, if pacing is needed at all, the device put in should be a defibrillator.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
      SX0 = 150, SX1 = 468, blocked = n >= 2, scar = n >= 3, pace = n >= 2, loop = n === 4,
      cyc2 = since % 12, pacedNow = n !== 2 || cyc2 > 4.4;
    G.bg('#140e12', '#050306');
    // the two cavities and the wall between them
    c.save(); c.fillStyle = '#3a0f17'; c.fillRect(0, 0, SX0, 604); c.fillRect(SX1, 0, 614 - SX1, 604);
    const mg = c.createLinearGradient(SX0, 0, SX1, 604); mg.addColorStop(0, '#9a4440'); mg.addColorStop(1, '#5e2126'); c.fillStyle = mg; c.fillRect(SX0, 0, SX1 - SX0, 604);
    c.save(); c.beginPath(); c.rect(SX0, 0, SX1 - SX0, 604); c.clip();
    c.strokeStyle = 'rgba(255,206,182,.16)'; c.lineWidth = 9; c.lineCap = 'round';
    for (let i = 0; i < 11; i++) { const x = SX0 + 14 + i * 29; c.beginPath(); c.moveTo(x, -10); c.bezierCurveTo(x + 16, 180, x - 16, 400, x + 8, 614); c.stroke(); }
    c.strokeStyle = 'rgba(255,226,206,.1)'; c.lineWidth = 2;
    for (let i = 0; i < 120; i++) { const x = SX0 + hash(i) * (SX1 - SX0), y = hash(i + 3) * 604; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.stroke(); }
    c.restore(); c.restore();
    if (n <= 2) G.label2(SX0 + 40, 560, 'Muscle of the wall between the ventricles', 180, 584, {fs: 14, col: '#ffd0c0'});
    G.label2(70, 300, 'Left ventricle', 66, 272, {fs: 14, col: '#ff9a8a'});
    G.label2(550, 300, 'Right ventricle', 556, 272, {fs: 14, col: '#ff9a8a'});
    // the wiring inside the wall
    const HIS = [[306, 40], [302, 96], [298, 140], [296, 186]], SPL = [296, 186],
      LB = [[296, 186], [268, 240], [238, 320], [216, 430]], LB2 = [[296, 186], [244, 226], [200, 286], [176, 378]],
      RB = [[296, 186], [340, 242], [376, 330], [398, 440]];
    const curve = pts => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); };
    const cord = (pts, w, dead) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(30,14,10,.45)'; c.lineWidth = w + 5; curve(pts); c.stroke();
      c.strokeStyle = dead ? '#9c968d' : '#f2e3bb'; c.lineWidth = w; curve(pts); c.stroke();
      if (!dead) { c.strokeStyle = 'rgba(255,250,224,.55)'; c.lineWidth = Math.max(1, w - 4); curve(pts); c.stroke(); } c.restore(); };
    cord(HIS, 11, blocked); cord(LB, 8, blocked); cord(LB2, 7, blocked); cord(RB, 8, blocked);
    (n <= 2 ? G.label : G.label2)(302, 110, 'Bundle of His', 96, 96, {fs: 14, col: '#ffe9a0'});
    G.label2(214, 420, 'Left branch', 84, 448, {fs: 14, col: '#ffe9a0'});
    G.label2(396, 430, 'Right branch', 470, 452, {fs: 14, col: '#ffe9a0'});
    // a small vessel through the muscle, with the cells that will build the clumps
    if (n <= 1) { c.save(); c.strokeStyle = '#8e2f32'; c.lineWidth = 20; c.lineCap = 'round';
      c.beginPath(); c.moveTo(SX0 - 20, 470); c.bezierCurveTo(250, 520, 330, 380, SX1 + 20, 360); c.stroke();
      c.strokeStyle = '#c4474a'; c.lineWidth = 13; c.stroke(); c.restore();
      const VES = [[SX0 - 20, 470], [250, 505], [340, 396], [SX1 + 20, 360]];
      for (let i = 0; i < 5; i++) { const u = (G.t * .09 + i / 5) % 1, p = G.along(VES, u), big = i % 2 === 0;
        c.save(); c.fillStyle = big ? '#d7c7e8' : '#9fc0e0'; c.strokeStyle = 'rgba(40,40,70,.5)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(p[0], p[1], big ? 13 : 9, big ? 11 : 8, 0, 0, T); c.fill(); c.stroke();
        c.fillStyle = big ? 'rgba(90,70,120,.7)' : 'rgba(50,70,110,.85)'; c.beginPath(); c.ellipse(p[0] - 2, p[1], big ? 5 : 6, big ? 4 : 5, 0, 0, T); c.fill(); c.restore(); }
      G.label2(300, 450, 'T cells and macrophages passing through', 250, 522, {fs: 14, col: '#cfd8ee'}); }
    // one clump of cells: fused macrophages with their nuclei at the rim, a collar of T cells, nothing in the middle
    const clump = (x, y, r, a) => { c.save(); c.globalAlpha *= a == null ? 1 : a;
      const gd = c.createRadialGradient(x - r * .3, y - r * .3, r * .2, x, y, r); gd.addColorStop(0, '#e9d9ea'); gd.addColorStop(1, '#b49ec0');
      c.fillStyle = gd; c.beginPath(); c.arc(x, y, r, 0, T); c.fill(); c.strokeStyle = 'rgba(70,50,80,.6)'; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(120,96,130,.7)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const aa = i / 6 * T + .4; c.beginPath(); c.arc(x + Math.cos(aa) * r * .45, y + Math.sin(aa) * r * .45, r * .42, 0, T); c.stroke(); }
      c.fillStyle = 'rgba(86,62,98,.85)';
      for (let i = 0; i < 9; i++) { const aa = i / 9 * T + .2, rr = r * .62; c.beginPath(); c.ellipse(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr, r * .14, r * .11, aa, 0, T); c.fill(); }
      for (let i = 0; i < 12; i++) { const aa = i / 12 * T + .1, rr = r + 11 + Math.sin(G.t * .6 + i) * 3, px = x + Math.cos(aa) * rr, py = y + Math.sin(aa) * rr;
        c.fillStyle = '#9fc0e0'; c.beginPath(); c.ellipse(px, py, 7, 6, 0, 0, T); c.fill(); c.fillStyle = 'rgba(50,70,110,.85)'; c.beginPath(); c.ellipse(px, py, 4, 3.4, 0, 0, T); c.fill(); }
      c.restore(); };
    if (n === 1) { const grow = cl(since / 5);
      for (let i = 0; i < 9; i++) { const u = cl((since - .3 - i * .25) / 2.4), a = hash(i) * T, r0 = 130 + hash(i + 3) * 60,
          x = 300 + Math.cos(a) * r0 * (1 - u), y = 330 + Math.sin(a) * r0 * .6 * (1 - u);
        if (u >= 1) continue; c.save(); c.globalAlpha *= .9; c.fillStyle = '#d7c7e8'; c.strokeStyle = 'rgba(40,40,70,.5)'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(x, y, 13, 11, 0, 0, T); c.fill(); c.stroke(); c.fillStyle = 'rgba(90,70,120,.7)'; c.beginPath(); c.ellipse(x - 2, y, 5, 4, 0, 0, T); c.fill(); c.restore(); }
      clump(300, 330, 30 + grow * 34);
      G.label(300, 330, 'Macrophages merge into one large cell', 180, 106, {fs: 14, col: '#e0cfe8'});
      G.label(300 + 78, 330 + 40, 'A collar of T cells around it', 450, 562, {fs: 14, col: '#9fc0e0'});
      G.label(300, 330 - 30, 'No germ inside, and no dead middle', 440, 96, {fs: 14, col: '#e0cfe8'}); }
    if (n === 2) { clump(236, 150, 44); clump(372, 164, 38); clump(300, 252, 40);
      G.label(372, 164, 'Three clumps around the bundle', 430, 96, {fs: 14, col: '#e0cfe8'}); }
    // the scar the clumps leave, with living alleys between the bands
    const BANDS = [[[160, 300], [226, 328], [296, 308], [364, 336], [432, 320]], [[168, 474], [240, 456], [316, 486], [390, 462], [448, 484]],
      [[418, 338], [440, 386], [428, 434], [446, 474]]], ALLEY = [[198, 322], [188, 390], [200, 458]];
    if (scar) { c.save();
      const band = (pts, r0, seed) => { const N = 30, A = [], B3 = [];
        for (let i = 0; i <= N; i++) { const u = i / N, p = G.along(pts, u), p2 = G.along(pts, Math.min(1, u + .03)), p0 = G.along(pts, Math.max(0, u - .03)),
            dx = p2[0] - p0[0], dy = p2[1] - p0[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m,
            w = r0 * (.5 + .5 * Math.abs(Math.sin(i * .83 + seed)) + .34 * hash(i + seed)) * (i === 0 || i === N ? .3 : 1);
          A.push([p[0] + nx * w, p[1] + ny * w]); B3.push([p[0] - nx * w, p[1] - ny * w]); }
        c.beginPath(); c.moveTo(A[0][0], A[0][1]); for (const q of A.slice(1)) c.lineTo(q[0], q[1]);
        for (let i = B3.length - 1; i >= 0; i--) c.lineTo(B3[i][0], B3[i][1]); c.closePath();
        c.fillStyle = '#edebe3'; c.fill(); c.strokeStyle = 'rgba(160,158,150,.85)'; c.lineWidth = 2.5; c.stroke();
        c.save(); c.clip(); c.strokeStyle = 'rgba(196,194,186,.9)'; c.lineWidth = 2;
        for (let i = 0; i < 14; i++) { const p = G.along(pts, i / 14); c.beginPath(); c.moveTo(p[0] - 16, p[1] - 12 + hash(i + seed) * 22); c.lineTo(p[0] + 18, p[1] - 14 + hash(i + seed * 2) * 26); c.stroke(); } c.restore(); };
      BANDS.forEach((B2, i) => band(B2, 19, i * 4 + 1));
      band(ALLEY, 12, 9); c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(166,60,56,.95)'; c.lineWidth = 8; curve(ALLEY); c.stroke();
      c.strokeStyle = 'rgba(226,120,100,.5)'; c.lineWidth = 3; curve(ALLEY); c.stroke(); c.restore(); c.restore();
      clump(348, 402, 20, .75); clump(262, 230, 17, .7);
      G.label(300, 336, 'White scar: it carries no signal', 168, 92, {fs: 14, col: '#e6e4dc'});
      G.label(194, 396, 'A living alley through the scar', 150, 562, {fs: 14, col: '#ffb0a4'});
      if (n === 3) G.label(348, 402, 'The clumps are smaller now', 430, 562, {fs: 14, col: '#e0cfe8'}); }
    // the pacing wire in the right ventricle
    if (pace) { const WL = [[614, 36], [584, 110], [558, 220], [542, 340], [520, 444], [492, 486]];
      G.duct(WL, 4, {wall: '#c2ced8', lum: '#66707a', wt: 2});
      const u = (G.turn('gr_p', (n === 4 ? 78 : 78) / 60) % 1), spk = pacedNow && !loop && u > .18 && u < .26;
      G.dot(492, 486, 9, spk ? '#ffffff' : '#9fb3c2', spk ? 16 : 4);
      if (spk) { c.save(); c.globalAlpha *= .5; c.strokeStyle = '#eaf6ff'; c.lineWidth = 5; c.beginPath(); c.arc(492, 486, 20 + (u - .18) * 1500, 0, T); c.stroke(); c.restore(); }
      G.label(492, 486, 'The wire in the right ventricle', 440, 520, {fs: 14, col: '#a9e4f6'}); }
    // what the wave is doing in this step
    const shock = n === 5 && (since % 5) < .3;
    if (n <= 1) { const u = G.turn('gr_w', 72 / 60) % 1, q = cl(u / .18);
      if (q < 1) { for (const L of [HIS, LB, LB2, RB]) { const p = G.along(L, q); G.glow(p[0], p[1], 22, '#ffe88a', .7); G.dot(p[0], p[1], 8, '#fffbe0', 10); } } }
    if (n === 2 || n === 3) { const u = G.turn('gr_w2', 78 / 60) % 1, q = cl(u / .1);
      if (q < 1) { const p = G.along(HIS, q * .6); G.glow(p[0], p[1], 22, '#ffe88a', .7); G.dot(p[0], p[1], 8, '#fffbe0', 10); }
      else if (u < .5) { c.save(); c.strokeStyle = '#ff6a5a'; c.lineWidth = 7; c.lineCap = 'round'; const x = 298, y = 152, s = 18;
        c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore(); }
      if (pacedNow) { const pu = G.turn('gr_p', 78 / 60) % 1, pq = cl((pu - .22) / .5);
        if (pq > 0 && pq < 1) { c.save(); c.globalAlpha *= .3 * (1 - pq); c.strokeStyle = '#ffd37a'; c.lineWidth = 5;
          c.beginPath(); c.arc(492, 486, pq * 520, 0, T); c.stroke(); c.restore(); } }
      if (n === 2) G.label(298, 176, 'The signal stops here', 160, 300, {fs: 14, col: '#ff9a8a'}); }
    if (loop || n === 5) {
      const LOOP = [[196, 330], [190, 396], [198, 462], [268, 496], [350, 494], [408, 458], [424, 396], [406, 334], [340, 306], [262, 306]];
      c.save(); c.globalAlpha *= .55; c.strokeStyle = '#ffd37a'; c.lineWidth = 6; c.setLineDash([10, 8]);
      c.beginPath(); c.moveTo(LOOP[0][0], LOOP[0][1]); for (const p of LOOP.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.stroke(); c.restore();
      if (loop) { const ph = (G.t % .34) / .34, u = ph < .55 ? (ph / .55) * .26 : .26 + ((ph - .55) / .45) * .74,
          p = G.along(LOOP.concat([LOOP[0]]), u);
        G.glow(p[0], p[1], 30, '#ffe88a', .85); G.dot(p[0], p[1], 10, '#fffbe0', 14);
        c.save(); c.globalAlpha *= .5; c.strokeStyle = '#ffd37a'; c.lineWidth = 6;
        for (let i = 1; i < 5; i++) { const q2 = G.along(LOOP.concat([LOOP[0]]), (u - i * .03 + 1) % 1); G.dot(q2[0], q2[1], 7 - i, '#ffd37a', 4, .5 - i * .08); } c.restore();
        G.label(194, 396, 'In the alley it crawls', 130, 520, {fs: 14, col: '#ffe9a0'});
        G.label(360, 494, 'Out, and straight back in', 300, 566, {fs: 14, col: '#ffe9a0'});
        G.text(300, 396, 'one lap 0.34 s', {fs: 17, col: '#ffd37a', w: 700}); } }
    if (n === 5) { if (shock) { c.save(); c.globalAlpha *= .8 * (1 - (since % 5) / .3); c.fillStyle = '#ffffff'; c.fillRect(0, 0, 614, 604); c.restore(); }
      if ((since % 5) < 3.2) { c.save(); c.globalAlpha *= cl((3.2 - (since % 5)) / .6); G.label(300, 300, 'Every cell fires at once: the loop has nowhere to go', 230, 96, {fs: 15, col: '#ffffff'}); c.restore(); } }
    // her strip
    const B = [], t0 = G.t - 5;
    if (n <= 1) { const pd = 60 / 72; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1}); }
    else if (n === 2) { const pd = 60 / 78; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) { const t = k * pd, on = ((t - D.at) % 12) > 4.4;
        if (on) B.push({t, p: 1, spike: 1, wide: 1}); else B.push({t, only: 1}); } }
    else if (n === 4) { const pd = 60 / 176; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, wide: 1}); }
    else if (n === 5) { const pd = 60 / 78; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) { const t = k * pd; if (((t - D.at) % 5) > .3 || (t - D.at) < .3) B.push({t, p: 1, spike: 1, wide: 1}); } }
    else { const pd = 60 / 78; for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1, spike: 1, wide: 1}); }
    G.ecg(620, 44, 356, 180, B.filter(b => b.t > t0 - 1 && b.t <= G.t).sort((a, b) => a.t - b.t),
      n <= 1 ? 'EKG: a P before every narrow beat' : n === 2 ? 'EKG: P waves alone, then the wire' : n === 4 ? 'EKG: wide and fast, 176' : 'EKG: P, spike, wide beat', 0);
    const rows = n === 0 ? [['Top of the wall to both branches in 0.05 s', g1], ['QRS 0.08 s: narrow', g1], ['Four years of sarcoid in her lungs', wt]]
      : n === 1 ? [['The clump is cells, not infection', wt], ['Nobody knows what starts it', wt], ['Her echo is still normal', g1]]
      : n === 2 ? [['A year ago, at 44: complete block', rd], ['Block under 60: look for this', am], ['Dual-chamber pacemaker then', wt]]
      : n === 3 ? [['Steroids calm the clumps', g1], ['Scar does not go away', am], ['PET still active in the septum', am]]
      : n === 4 ? [['176 a minute, wide beats', rd], ['92/60, dizzy in a staff meeting', rd], ['One lap 0.34 s is 176 a minute', am], ['A pacemaker cannot stop this', wt]]
      : [['Synchronized shock, with sedation', wt], ['Back to 78 a minute', g1], ['116/70, the dizziness gone', g1], ['She needs a defibrillator, not a pacemaker', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
// heart:icimyo, 63 years: the brake that was taken off, and what her T cells did with it
S.push({id: 'tcellbrake', sim: 'heart', lv: 'Tissue', title: 'The brake taken off a T cell', zin: 'myo-ap', zout: 'conduct',
  kw: /checkpoint|nivolumab|ipilimumab|PD-1|PD-L1|immunotherapy|myocarditis|abatacept|myositis|myasthenia/i,
  src: [['Checkpoint inhibitor cardiotoxicity, systematic review 2024', P('39172480')],
    ['Abatacept and ruxolitinib, with screening for respiratory muscle failure, 2023', P('36815259')],
    ['Myocarditis with myositis and myasthenia overlap, 2021', P('34378270')],
    ['Immune checkpoints in cardiovascular disease, 2022', P('36263134')],
    ['Management of the triple M syndrome, 2025', P('40647363')]],
  steps: [
    {t: 'How a T cell is normally turned away', d: '<b>What you see:</b> a single T cell touching a heart muscle cell. The T cell is a patrol: it presses its receptor against whatever the other cell is holding up and reads it. Every cell in the body gets checked this way, all day.<br><b>The brake:</b> on the T cell sits a receptor called <b>PD-1</b>. The muscle cell answers by putting out its partner, <b>PD-L1</b>. When the two lock together the T cell is told, in effect, this one is ours, and it lets go and moves on.<br><b>Why the heart needs it:</b> heart muscle cannot be replaced. The checkpoint is how the body keeps its own patrols off a tissue it cannot afford to lose, and stressed or inflamed heart cells put out more PD-L1, not less.<br><b>The same trick in a tumor:</b> melanoma cells learn to hold out PD-L1 too, and that is exactly why they are invisible to the immune system. That is the brake her cancer treatment was designed to take off.'},
    {t: 'The brake covered, and the T cell stays', d: '<b>What you see:</b> the same touch three weeks after her second infusion. An antibody, <b>nivolumab</b>, is sitting on PD-1. The brake is still there, but it cannot reach PD-L1 any more, so the message never arrives.<br><b>What happens instead:</b> the T cell stays pressed against the muscle cell and does what it is built to do: it empties its granules into the gap. The contents punch holes in the membrane and tell the cell to take itself apart.<br><b>Why her, and why now:</b> two checkpoint drugs were given together (ipilimumab works on a second brake, CTLA-4), and that combination carries the highest risk. Most of these cases start in the first twelve weeks, with a median of about five, and hers began after the second dose.<br><b>The part that makes it dangerous:</b> the same protein that the T cells recognize on the melanoma is also carried by heart muscle and by skeletal muscle. There is nothing foreign in this picture: no virus, no tumor cell. The target is her own muscle.'},
    {t: 'Between the muscle fibers', d: '<b>What you see:</b> a piece of heart muscle from the wall, fibers lying side by side. T cells and a few macrophages have pushed in between them, and one fiber at a time is dying: the stripes break up and the cell falls apart. The fibers on either side are still working.<br><b>What leaks out:</b> troponin, the protein that sits on the thin filament of the muscle. When a muscle cell breaks open it spills into the small vessel beside it, and that is what the blood test measures: <b>troponin I 9.8 ng/mL</b>.<br><b>The other number:</b> CK 6,400 U/L, which comes mostly from her skeletal muscle. The two together, in someone on immunotherapy, are the whole diagnosis, and a biopsy shows exactly this picture: T cells and macrophages between dying muscle cells.<br><b>The trap:</b> the pumping can still look normal. About half of these patients have a normal ejection fraction on the echo and an MRI that is normal early, while the wiring is already being destroyed.'},
    {t: 'The same cells in the wiring', d: '<b>What you see:</b> the AV node and the bundle of His, with the same T cells and macrophages in among the conducting cells. These cells are far fewer and far more delicate than working muscle, so the same attack that one fiber of muscle survives stops conduction altogether.<br><b>What the strip shows:</b> her atria carry on at <b>82</b> a minute; nothing gets through; and a spot below the block fires on its own at <b>44</b>, wide, because it starts outside the wiring. Her pressure is <b>92/54</b> and she was dizzy on the stairs.<br><b>Why this block frightens people:</b> it is below the node, in tissue that is being eaten as you watch. It can fail completely without warning, which is why she is on a monitor in intensive care with a temporary pacing wire ready.<br><b>What has to happen the same day:</b> the checkpoint drug stops for good, and high-dose methylprednisolone starts as soon as it is suspected. Every day of delay costs heart muscle, and starting within a day of admission is linked to fewer deaths.'},
    {t: 'Three muscles, the same attack', d: '<b>What you see:</b> three muscles far from the heart, with the same T cells in them. The muscle that lifts the eyelid, the flexors at the front of the neck, and the diaphragm.<br><b>What she notices:</b> the eyelids sag by evening, combing her hair tires her arms, and she can count only to <b>14</b> in one breath. That last one is not a detail; it is the measurement. Counting in one breath is a bedside guide to how much air she can move, and her negative inspiratory force is <b>-24 cmH2O</b>, which is weak.<br><b>The overlap:</b> myocarditis, myositis and a myasthenia-like weakness often arrive together after these drugs. The eyelids and the swallowing make it look like myasthenia gravis, but it is the same attack on muscle, and her acetylcholine receptor antibody is only weakly positive.<br><b>The warning that is missed:</b> the breathing muscles can fail while the heart is getting better. Her breathing strength is measured twice a day, not once.'},
    {t: 'Putting a brake back on', d: '<b>What you see:</b> a third cell, the one that presents the target and switches T cells on. It holds out <b>CD80/CD86</b>, and that is the second signal a T cell needs: the receptor alone is not enough to start it. <b>Abatacept</b> is a made-up molecule that covers CD80/CD86 like a cap, so the switch cannot be reached. Without the second signal the T cell goes quiet.<br><b>Where it fits:</b> steroids first, always. When troponin will not fall in one to three days, a second drug is added, and abatacept, often with ruxolitinib, is the one most used. There is no agreed protocol yet; these are the best reports we have.<br><b>What comes back:</b> the inflammation in the node settles and conduction returns: a P wave before every beat at <b>82</b> a minute, <b>118/68</b>, and the dizziness gone.<br><b>What does not come back:</b> the immunotherapy. After a severe case the checkpoint drug is never given again, and that is a real loss for someone with melanoma in her lungs. Steroids are weaned over four to six weeks with troponin checked along the way.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    // a T cell: a round cell with a ruffled edge and a big nucleus
    const tcell = (x, y, r, hot) => { c.save();
      const gd = c.createRadialGradient(x - r * .3, y - r * .3, r * .2, x, y, r); gd.addColorStop(0, hot ? '#cfe6ff' : '#bcd6ee'); gd.addColorStop(1, hot ? '#7fa8d8' : '#8fb0cc');
      c.fillStyle = gd; c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * T, rr = r * (1 + .07 * Math.sin(a * 7 + x * .1 + G.t * (hot ? 2 : .6)));
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,60,90,.6)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(62,86,128,.85)'; c.beginPath(); c.ellipse(x - r * .12, y, r * .56, r * .5, .3, 0, T); c.fill(); c.restore(); };
    // a heart muscle cell: a long striped fiber
    const myo = (x, y, w, h, sick) => { c.save(); c.translate(x, y);
      const gd = c.createLinearGradient(0, -h / 2, 0, h / 2); gd.addColorStop(0, sick ? '#9a7b72' : '#c4625a'); gd.addColorStop(1, sick ? '#6f554f' : '#8d3a38');
      const rad = Math.min(w, h) * .3, tall = h > w;
      c.fillStyle = gd; c.beginPath(); c.moveTo(-w / 2 + rad, -h / 2); c.arcTo(w / 2, -h / 2, w / 2, h / 2, rad); c.arcTo(w / 2, h / 2, -w / 2, h / 2, rad);
      c.arcTo(-w / 2, h / 2, -w / 2, -h / 2, rad); c.arcTo(-w / 2, -h / 2, w / 2, -h / 2, rad); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,16,16,.6)'; c.lineWidth = 3; c.stroke();
      c.save(); c.clip();
      c.strokeStyle = sick ? 'rgba(255,220,200,.16)' : 'rgba(255,214,190,.45)'; c.lineWidth = 3;
      const span = tall ? h : w, across = tall ? w : h;
      for (let i = 0; i * 17 < span + 20; i++) { const u = -span / 2 + i * 17 + (sick ? (hash(i) - .5) * 9 : 0), j = sick ? (hash(i + 3) - .5) * 10 : 0;
        c.beginPath(); if (tall) { c.moveTo(-across / 2, u); c.lineTo(across / 2, u + j); } else { c.moveTo(u, -across / 2); c.lineTo(u + j, across / 2); } c.stroke(); }
      c.restore(); c.fillStyle = 'rgba(70,24,24,.8)'; c.beginPath(); c.ellipse(0, 0, 16, 11, 0, 0, T); c.fill(); c.restore(); };
    G.bg('#140e12', '#050306');
    if (n <= 1 || n === 5) {
      // the meeting: muscle cell below, T cell above, the receptors between them
      c.save(); const bgd = c.createLinearGradient(0, 0, 614, 604); bgd.addColorStop(0, '#2a1a22'); bgd.addColorStop(1, '#160d14'); c.fillStyle = bgd; c.fillRect(0, 0, 614, 604); c.restore();
      const MY = 470, cyc = since % 9, go = n === 0 && cyc > 5.5, away = go ? cl((cyc - 5.5) / 3.5) : 0;
      myo(300, MY, 560, 150, n === 1 && since > 4);
      G.label2(300, MY + 60, 'Heart muscle cell', 150, 584, {fs: 14, col: '#ffc9bb'});
      const tx = 252 + away * 230, ty = 250 - away * 120;
      tcell(tx, ty, 64, n === 1);
      G.label(tx, ty - 50, 'T cell', 90, 96, {fs: 15, col: '#bcd6ee'});
      // the receptor that reads, and the brake beside it
      c.save(); c.lineCap = 'round'; c.globalAlpha *= 1 - away;
      c.strokeStyle = '#e8d08a'; c.lineWidth = 7; c.beginPath(); c.moveTo(226, 310); c.lineTo(226, 372); c.moveTo(226, 310); c.lineTo(212, 292); c.moveTo(226, 310); c.lineTo(240, 292); c.stroke();
      c.strokeStyle = '#f0e0a8'; c.lineWidth = 9; c.beginPath(); c.moveTo(226, 396); c.lineTo(226, MY - 76); c.stroke();
      c.fillStyle = '#f0e0a8'; c.beginPath(); c.ellipse(226, 388, 16, 10, 0, 0, T); c.fill();
      // PD-1 on the T cell and PD-L1 on the muscle cell
      const lock = n === 0 && cyc > 2.6 && !go;
      c.strokeStyle = lock ? '#7fe0a0' : '#9fd0ff'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, 306); c.lineTo(330, 368); c.stroke();
      c.fillStyle = lock ? '#7fe0a0' : '#9fd0ff'; c.beginPath(); c.arc(330, 378, 15, 0, T); c.fill();
      c.strokeStyle = '#ffc06a'; c.lineWidth = 8; c.beginPath(); c.moveTo(330, MY - 76); c.lineTo(330, 414); c.stroke();
      c.fillStyle = '#ffc06a'; c.beginPath(); c.arc(330, 404, 17, Math.PI * 1.15, Math.PI * 1.85, true); c.lineTo(330 - 17, 404); c.fill();
      if (lock) { G.glow(330, 392, 34, '#7fe0a0', .8); }
      c.restore();
      G.label2(226, 340, 'It reads what the cell holds up', 130, 160, {fs: 14, col: '#f0e0a8'});
      if (n !== 5) { G.label(330, 330, 'PD-1: the brake', 452, 160, {fs: 14, col: '#9fd0ff'});
        G.label(330, 420, 'PD-L1: its partner on the muscle cell', 430, 230, {fs: 14, col: '#ffc06a'}); }
      if (n === 0) { if (cyc > 2.6 && !go) G.text(300, 556, 'The brake locks in: the T cell is told to leave', {fs: 17, col: '#7fe0a0', w: 700});
        if (go) G.text(300, 556, 'It lets go and moves on', {fs: 17, col: '#9ef7b0', w: 700}); }
      if (n === 1) { // the antibody sitting on the brake, and the granules going out
        c.save(); c.strokeStyle = '#7fe8ff'; c.lineWidth = 9; c.lineCap = 'round';
        c.beginPath(); c.moveTo(330, 318); c.lineTo(330, 300); c.moveTo(330, 300); c.lineTo(310, 278); c.moveTo(330, 300); c.lineTo(350, 278); c.stroke();
        c.fillStyle = 'rgba(127,232,255,.35)'; c.beginPath(); c.arc(330, 306, 26, 0, T); c.fill(); c.restore();
        G.label(330, 292, 'Nivolumab sits on the brake', 180, 230, {fs: 14, col: '#7fe8ff'});
        c.save(); c.strokeStyle = '#ff6a5a'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.arc(330, 392, 26, 0, T); c.moveTo(312, 374); c.lineTo(348, 410); c.stroke(); c.restore();
        for (let i = 0; i < 7; i++) { const u = (G.t * .55 + i / 7) % 1, x = 252 + (hash(i) - .5) * 80 + u * 20, y = 314 + u * (MY - 90 - 314);
          G.dot(x, y, 7, '#ffd37a', 8, .9 - u * .3); }
        G.text(300, 556, 'The T cell stays, and empties its granules', {fs: 17, col: '#ffb03a', w: 700}); }
      if (n === 5) { // the cell that switches T cells on, and the cap over its switch
        c.save(); const px = 500, py = 200;
        const gd = c.createRadialGradient(px - 16, py - 16, 8, px, py, 74); gd.addColorStop(0, '#e6d8ea'); gd.addColorStop(1, '#b49ec0'); c.fillStyle = gd;
        c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * T, rr = 70 * (1 + .12 * Math.sin(a * 5 + 1)); const qx = px + Math.cos(a) * rr, qy = py + Math.sin(a) * rr; i ? c.lineTo(qx, qy) : c.moveTo(qx, qy); } c.closePath(); c.fill();
        c.strokeStyle = 'rgba(70,50,80,.6)'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = 'rgba(86,62,98,.8)'; c.beginPath(); c.ellipse(px, py, 30, 24, .3, 0, T); c.fill();
        c.strokeStyle = '#ffc06a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(px - 54, py + 46); c.lineTo(px - 86, py + 74); c.stroke();
        c.fillStyle = '#ffc06a'; c.beginPath(); c.arc(px - 90, py + 78, 14, 0, T); c.fill();
        const cap = cl((since - 1) / 2.5);
        if (cap > 0) { c.save(); c.globalAlpha *= cap; c.fillStyle = 'rgba(127,232,255,.8)'; c.beginPath(); c.arc(px - 90, py + 78, 22, 0, T); c.fill();
          c.strokeStyle = '#bff0ff'; c.lineWidth = 3; c.stroke(); c.restore(); }
        c.restore();
        c.save(); c.strokeStyle = '#9fd0ff'; c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(322, 256); c.lineTo(392, 272); c.stroke(); c.fillStyle = '#9fd0ff'; c.beginPath(); c.arc(398, 274, 13, 0, T); c.fill(); c.restore();
        G.label(500, 200, 'The cell that switches T cells on', 430, 96, {fs: 14, col: '#e0cfe8'});
        G.label(358, 262, 'CD28: the T cell needs this second signal', 160, 160, {fs: 14, col: '#9fd0ff'});
        G.label(410, 278, cl((since - 1) / 2.5) > .5 ? 'Abatacept caps the switch (CD80/86)' : 'The switch: CD80/86', 420, 330, {fs: 14, col: '#7fe8ff'});
        if (since > 4) G.text(300, 556, 'No second signal: the T cell goes quiet', {fs: 17, col: '#5fe08a', w: 700}); } }
    if (n === 2) { // muscle fibers with the cells in between, and what leaks into the vessel
      c.save(); c.fillStyle = '#23141a'; c.fillRect(0, 0, 614, 604); c.restore();
      for (let i = 0; i < 4; i++) myo(110 + i * 134, 250, 96, 420, i === 2);
      G.label2(110, 250, 'Working fibers', 96, 96, {fs: 14, col: '#ffc9bb'});
      G.label(378, 250, 'This one is dying', 430, 96, {fs: 14, col: '#d8c0b4'});
      for (let i = 0; i < 9; i++) { const x = 176 + (i % 3) * 134 + Math.sin(G.t * .3 + i) * 9, y = 90 + (i % 5) * 92;
        if (i % 4 === 3) { c.save(); c.fillStyle = '#d7c7e8'; c.strokeStyle = 'rgba(40,40,70,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 17, 14, 0, 0, T); c.fill(); c.stroke();
          c.fillStyle = 'rgba(90,70,120,.7)'; c.beginPath(); c.ellipse(x - 3, y, 7, 6, 0, 0, T); c.fill(); c.restore(); }
        else tcell(x, y, 19, true); }
      c.save(); c.strokeStyle = '#8e2f32'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(-10, 530); c.bezierCurveTo(200, 556, 400, 508, 624, 536); c.stroke();
      c.strokeStyle = '#c4474a'; c.lineWidth = 24; c.stroke(); c.restore();
      G.label2(120, 532, 'A small vessel', 110, 584, {fs: 14, col: '#ff9a8a'});
      for (let i = 0; i < 8; i++) { const u = cl(((G.t * .4 + i / 8) % 1) * 1.4), x = 378 + (hash(i) - .5) * 60, y = 430 + u * 110;
        G.dot(x, y, 6, '#ffd37a', 7, .9 - u * .2); }
      for (let i = 0; i < 6; i++) { const u = (G.t * .2 + i / 6) % 1; G.dot(u * 640 - 20, 524 + Math.sin(i * 2 + G.t) * 12, 6, '#ffd37a', 6, .8); }
      G.label(378, 470, 'Troponin leaks out: 9.8', 300, 470, {fs: 14, col: '#ffd37a'}); }
    if (n === 3) { // the same cells in the node and the bundle
      c.save(); const tg = c.createLinearGradient(0, 0, 614, 604); tg.addColorStop(0, '#7e3a3c'); tg.addColorStop(1, '#4a1c22'); c.fillStyle = tg; c.fillRect(0, 0, 614, 604);
      c.strokeStyle = 'rgba(255,200,176,.1)'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { const y = 70 + i * 120; c.beginPath(); c.moveTo(-10, y + 12); c.bezierCurveTo(200, y - 18, 400, y + 26, 624, y - 8); c.stroke(); } c.restore();
      c.save(); c.translate(250, 250); c.rotate(-.3);
      const ng = c.createRadialGradient(-30, -16, 8, 0, 0, 170); ng.addColorStop(0, '#f6e6bc'); ng.addColorStop(1, '#c09a64');
      c.fillStyle = ng; c.beginPath(); c.ellipse(0, 0, 166, 86, 0, 0, T); c.fill(); c.strokeStyle = 'rgba(120,84,40,.8)'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 74; i++) { const a = hash(i) * T, r = Math.sqrt(hash(i + 5)) * .92;
        c.save(); c.translate(Math.cos(a) * 150 * r, Math.sin(a) * 74 * r); c.rotate(Math.sin(i) * .6);
        c.fillStyle = G.mix('#fff4d8', '#d2a96e', hash(i + 3)); c.strokeStyle = 'rgba(100,70,34,.55)'; c.lineWidth = 1.1;
        c.beginPath(); c.ellipse(0, 0, 12, 4.4, 0, 0, T); c.fill(); c.stroke(); c.restore(); } c.restore();
      const HIS = [[346, 300], [382, 368], [404, 444], [416, 520]];
      c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(30,14,10,.45)'; c.lineWidth = 16;
      c.beginPath(); c.moveTo(HIS[0][0], HIS[0][1]); for (const p of HIS.slice(1)) c.lineTo(p[0], p[1]); c.stroke();
      c.strokeStyle = '#f2e3bb'; c.lineWidth = 11; c.stroke(); c.restore();
      G.label(250, 250, 'The AV node', 130, 96, {fs: 15, col: '#ffe9a0'});
      G.label(400, 440, 'The bundle of His', 470, 520, {fs: 15, col: '#ffe9a0'});
      for (let i = 0; i < 12; i++) { const a = hash(i * 3) * T, r = Math.sqrt(hash(i * 5 + 1)) * .95,
          x = 250 + Math.cos(a) * 150 * r, y = 250 + Math.sin(a) * 80 * r; tcell(x, y, 15, true); }
      for (let i = 0; i < 4; i++) { const p = G.along(HIS, .2 + i * .22); tcell(p[0] + (hash(i) - .5) * 40, p[1] + (hash(i + 2) - .5) * 26, 14, true); }
      const u = G.turn('tb_p', 82 / 60) % 1, q = cl(u / .14);
      if (q < 1) { const p = [120 + q * 110, 180 + q * 40]; G.glow(p[0], p[1], 24, '#ffe88a', .8); G.dot(p[0], p[1], 9, '#fffbe0', 12); }
      else if (u < .6) { c.save(); c.strokeStyle = '#ff6a5a'; c.lineWidth = 7; c.lineCap = 'round'; const x = 250, y = 250, s = 22;
        c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); c.restore(); }
      G.label(160, 200, 'From the atria: 82 a minute', 130, 560, {fs: 14, col: '#ffe9a0'});
      const eu = G.turn('tb_e', 44 / 60) % 1, eq = cl(eu / .3);
      G.dot(470, 560, 11, eq < .5 ? '#fff0b0' : '#d8c08a', eq < .5 ? 18 : 4);
      if (eq < 1) { c.save(); c.globalAlpha *= .4 * (1 - eq); c.strokeStyle = '#ffd37a'; c.lineWidth = 6;
        for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(470, 560, Math.max(1, eq * 300 - i * 30), 0, T); c.stroke(); } c.restore(); }
      G.label(470, 560, 'Escape from below: 44, and wide', 380, 584, {fs: 14, col: '#ffcf8a'}); }
    if (n === 4) { // three muscles, far apart, with the same cells in them
      c.save(); c.fillStyle = '#23141a'; c.fillRect(0, 0, 614, 604); c.restore();
      const br = (since % 5) / 5, open = .5 + .5 * Math.sin(G.t * .9);
      // the eyelid
      c.save(); c.translate(112, 150); const droop = .3 + .1 * Math.sin(G.t * .5);
      c.fillStyle = '#f4e6da'; c.beginPath(); c.ellipse(0, 0, 80, 48, 0, 0, T); c.fill();
      c.save(); c.beginPath(); c.ellipse(0, 0, 80, 48, 0, 0, T); c.clip();
      c.fillStyle = '#6b4a30'; c.beginPath(); c.arc(0, 4, 28, 0, T); c.fill(); c.fillStyle = '#140d0a'; c.beginPath(); c.arc(0, 4, 12, 0, T); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-9, -5, 5, 0, T); c.fill();
      const lid = -48 + 96 * droop;
      c.fillStyle = '#d9b89c'; c.beginPath(); c.moveTo(-84, -52); c.lineTo(84, -52); c.lineTo(84, lid - 8); c.quadraticCurveTo(0, lid + 14, -84, lid - 8); c.closePath(); c.fill();
      c.strokeStyle = '#6b4633'; c.lineWidth = 4; c.beginPath(); c.moveTo(84, lid - 8); c.quadraticCurveTo(0, lid + 14, -84, lid - 8); c.stroke(); c.restore();
      c.strokeStyle = '#8a6048'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 80, 48, 0, 0, T); c.stroke(); c.restore();
      G.label(112, 202, 'The lid hangs lower by evening', 120, 250, {fs: 14, col: '#ffd9bb'});
      for (let i = 0; i < 3; i++) tcell(70 + i * 40, 106 + (i % 2) * 18, 13, true);
      // the neck
      c.save(); c.translate(300, 150); c.rotate(.5); c.fillStyle = '#b5504a'; c.beginPath(); c.ellipse(0, 0, 34, 94, 0, 0, T); c.fill();
      c.strokeStyle = 'rgba(40,16,16,.5)'; c.lineWidth = 3; c.stroke();
      c.save(); c.clip(); c.strokeStyle = 'rgba(255,214,190,.4)'; c.lineWidth = 3;
      for (let i = 0; i < 12; i++) { const y = -92 + i * 16; c.beginPath(); c.moveTo(-34, y); c.lineTo(34, y + 3); c.stroke(); } c.restore(); c.restore();
      G.label(310, 200, 'The flexors at the front of the neck', 320, 250, {fs: 14, col: '#ffd9bb'});
      for (let i = 0; i < 3; i++) tcell(286 + i * 26, 104 + i * 32, 13, true);
      // the diaphragm
      c.save(); c.translate(500, 160); c.strokeStyle = '#b5504a'; c.lineWidth = 30; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-96, 48); c.quadraticCurveTo(0, -74 + br * 22, 96, 48); c.stroke();
      c.strokeStyle = 'rgba(255,214,190,.35)'; c.lineWidth = 4;
      for (let i = 0; i < 9; i++) { const u = i / 8, x = -96 + u * 192, y = 48 + (-122 + br * 22) * (1 - (2 * u - 1) * (2 * u - 1)) * .5;
        c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.stroke(); } c.restore();
      G.label(500, 200, 'The diaphragm', 500, 250, {fs: 14, col: '#ffd9bb'});
      for (let i = 0; i < 3; i++) tcell(452 + i * 48, 150 + (i % 2) * 22, 13, true);
      // counting in one breath
      const k = Math.min(14, Math.floor((since % 9) * 2.6));
      c.save(); c.fillStyle = 'rgba(12,18,26,.75)'; c.fillRect(70, 330, 470, 150); c.strokeStyle = 'rgba(160,190,220,.4)'; c.lineWidth = 2; c.strokeRect(70, 330, 470, 150); c.restore();
      G.text(305, 380, 'One breath, counting out loud', {fs: 16, col: '#cfe0ee', w: 600});
      G.text(305, 430, String(k), {fs: 54, col: k < 14 ? '#ffb03a' : '#ff6a5a', w: 800});
      G.text(305, 466, k < 14 ? '' : 'and there she has to breathe again', {fs: 15, col: '#ff9a8a', w: 600});
      G.text(305, 526, 'Healthy is past 25. Hers is 14, with a breathing force of -24 cmH2O', {fs: 15, col: '#cfe0ee', w: 600}); }
    // her strip
    const B = [], t0 = G.t - 5;
    if (n === 3 || n === 4) { const pd = 60 / 82, ed = 60 / 44;
      for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, only: 1});
      for (let k = Math.ceil(t0 / ed); k * ed <= G.t; k++) B.push({t: k * ed, wide: 1}); }
    else { const pd = 60 / (n === 5 ? 82 : 76); for (let k = Math.ceil(t0 / pd); k * pd <= G.t; k++) B.push({t: k * pd, p: 1}); }
    G.ecg(620, 44, 356, 180, B.filter(b => b.t > t0 - 1 && b.t <= G.t).sort((a, b) => a.t - b.t),
      n === 3 || n === 4 ? 'EKG: P waves and wide beats apart' : n === 5 ? 'EKG: a P before every beat again' : 'EKG: normal, before any of this', 0);
    const rows = n === 0 ? [['Heart cells show PD-L1 when stressed', wt], ['The brake says: this one is ours', g1], ['A melanoma cell learns the same trick', am]]
      : n === 1 ? [['Second infusion three weeks ago', am], ['Two checkpoint drugs together: the highest risk', rd], ['Most start in the first 12 weeks', wt]]
      : n === 2 ? [['Troponin I 9.8 ng/mL', rd], ['CK 6,400 U/L from her other muscles', rd], ['Half have a normal ejection fraction', am]]
      : n === 3 ? [['Atria 82, beats 44 and wide', rd], ['92/54, dizzy on the stairs', rd], ['Below the node: it can stop without warning', am], ['Stop the drug, steroids the same day', wt]]
      : n === 4 ? [['Counts to 14 in one breath', rd], ['Breathing force -24 cmH2O', rd], ['Measured twice a day, not once', am], ['Breathing can fail while the heart improves', wt]]
      : [['A P before every beat: 82 a minute', g1], ['118/68, the dizziness gone', g1], ['Steroids first; abatacept if troponin will not fall', wt], ['The checkpoint drug is never given again', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'brashloop', sim: 'heart', lv: 'Tissue', title: 'BRASH: five small problems that feed each other', zin: 'myo-ap', zout: 'conduct',
  kw: /\bbrash\b|bradycardia.{0,24}(renal|kidney|hyperkal)|spironolactone|lisinopril|hyperkal.{0,20}brady/i,
  src: [['BRASH syndrome: bradycardia, renal failure, AV blockade, shock and hyperkalemia, 2020', P('32565167')],
    ['Acute hyperkalemia in emergency care, 2026', P('41506858')],
    ['Metoprolol is broken down by the liver, so its level hardly changes when the kidneys fail', P('7363534')],
    ['The renin-angiotensin system and the pressure that drives filtering', P('2483424')]],
  steps: [{t: 'A kidney filter on a good day', d: '<b>What you see:</b> one filter out of the million in each kidney. Blood arrives through the wide vessel on the upper left, winds through a tuft of leaky capillary loops, and leaves through a <b>narrower</b> vessel below it. Fluid pressed out of the loops collects in the capsule around them and drips on into the tubule on the right.<br><b>Why the way out is narrower:</b> <b>angiotensin II</b> keeps a squeeze on it. Like a thumb over the end of a hose, it holds the pressure up <b>inside</b> the loops, and that pressure is what pushes fluid through the filter.<br><b>His own normal:</b> creatinine <b>1.4 mg/dL</b>. He already has chronic kidney disease, so he starts with less reserve than most 80-year-olds.<br><b>His tablets:</b> metoprolol succinate 100 mg, lisinopril 20 mg, spironolactone 25 mg. Each of them is a good drug for his heart and his blood pressure. The trouble starts when he cannot keep fluid down.'},
    {t: 'Three days of vomiting, and a tablet that opens the way out', d: '<b>What you see:</b> less blood arriving (<b>82/48</b>), and the vessel out hanging open.<br><b>Why:</b> <b>lisinopril</b> stops angiotensin II being made. With plenty of blood arriving that hardly matters. When the supply falls, that squeeze at the exit is the one thing that was holding the pressure up, and now it is gone. The pressure inside the loops falls and filtering almost stops.<br><b>His numbers in three days:</b> creatinine <b>1.4 to 2.9 mg/dL</b>, BUN 64 mg/dL, bicarbonate 18 mEq/L. The kidney itself is not destroyed: it is a kidney that cannot work at this pressure.<br><b>At the bedside:</b> this is why ACE inhibitors, ARBs, NSAIDs and diuretics are the tablets to hold on sick days, when someone cannot eat or drink. Ask what they have taken, not what they were prescribed.<br><b>What to look for:</b> dry mouth, cool hands, a weight down by a few pounds, and urine that has become small and dark.'},
    {t: 'The cell that should be getting rid of potassium', d: '<b>What you see:</b> one cell of a collecting duct, the last part of the tubule. Above it is the urine, below it the blood.<br><b>How it normally works:</b> <b>aldosterone</b> docks in a seat inside the cell and tells it to put out <b>sodium doors</b>. Sodium moves from the urine into the cell, which leaves the inside of the tube <b>negative</b>, and that negative pull is what drags potassium out of the cell into the urine. The pump on the blood side keeps the cell loaded with potassium and low in sodium.<br><b>What is different in him:</b> <b>spironolactone</b> is sitting in the aldosterone seat, and lisinopril lowers aldosterone as well. Fewer sodium doors, a lumen that is less negative, and so potassium is not pushed out. It stays in the blood: <b>6.3 mEq/L</b>.<br><b>A trap:</b> three days of vomiting and diarrhea usually make potassium <b>low</b>. His is high, because the one route out of the body is shut.'},
    {t: 'A pacemaker cell with two brakes', d: '<b>What you see:</b> a cell whose job is to set the rhythm. Between beats its voltage drifts up by itself until it reaches the firing level. The steeper that drift, the faster the heart.<br><b>The first brake:</b> <b>metoprolol</b> is sitting on the beta-1 receptor, so adrenaline cannot reach it. The currents that make the drift climb are smaller and the drift is flatter.<br><b>The second brake:</b> <b>potassium 6.3</b> outside the cell. It holds the resting level higher (less negative), which leaves the sodium gates unable to reset. Atrial muscle is the first to go quiet, so the <b>P waves disappear</b>, and what is left is a slow escape beat from the junction at <b>38</b> a minute with peaked T waves.<br><b>A common mistake:</b> metoprolol does <b>not</b> pile up in a dry kidney. It is broken down by the liver, and its level in kidney failure is much the same as in anyone else. What rises is potassium, and its brake is added to the drug\'s.<br><b>On the monitor:</b> no P waves, a narrow QRS at 38, tall pointed T waves, BP 82/48.'},
    {t: 'The circle', d: '<b>What you see:</b> the five parts of <b>BRASH</b> arranged in the circle they make: <b>B</b>radycardia, <b>R</b>enal failure, <b>A</b>V nodal blockade, <b>S</b>hock, <b>H</b>yperkalemia.<br><b>How a lap goes:</b> 38 beats a minute gives 82/48. That low pressure reaches a kidney that is already struggling, so even less is filtered. Potassium climbs, and its brake is added to the metoprolol that is still in him. The heart slows a little more, and the next lap starts lower than the last.<br><b>The point of the name:</b> none of the five is extreme on its own. A potassium of 6.3 alone would not stop the atria. A rate of 38 alone would not cause shock. It is the circle that is dangerous.<br><b>Who it happens to:</b> older people on an AV nodal blocker with some kidney disease who hit a simple illness, a diuretic or a new dose. Mortality in the reported cases is not small, and the cases that do badly are the ones treated as a rhythm problem alone.<br><b>Why pacing alone disappoints:</b> a paced beat in a heart with a potassium of 6.3 often will not capture, and nothing about the kidney or the potassium has changed.'},
    {t: 'The circle broken', d: '<b>What you see, left to right, in the order it is done:</b><br><b>1. Calcium</b> into a vein (calcium gluconate 1 to 2 g, or chloride through a central line). It does not lower potassium by a single point. It steadies the membrane so the cell can fire again, in minutes, for about 30 to 60 minutes, and it is repeated if the EKG does not improve.<br><b>2. Insulin 10 units with dextrose</b>, and <b>epinephrine</b> (or albuterol). Both drive the pump that carries potassium into muscle cells. This moves potassium out of the blood; it does not remove it from the body, so it wears off in hours. Check the glucose at 30 minutes and hourly: this is the commonest cause of harm in hyperkalemia treatment.<br><b>3. Fluid</b> fills the vessels again, so the kidney gets the pressure it needs and starts to clear potassium itself.<br><b>And the tablets:</b> metoprolol, lisinopril and spironolactone are all held. Epinephrine also lifts the rate, and pacing is rarely needed once the circle is broken.<br><b>Where he ends up:</b> a P wave before every beat at <b>72</b> a minute, <b>116/68</b>, awake and warm. The creatinine takes days to come back.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      KC = '#c89cff', NAC = '#8fd0ff', CAC = '#ffe08a', beats = [];
    G.bg(n <= 1 ? '#161019' : n === 4 ? '#0c1016' : '#14121b', '#05060a');
    // a small ion: a coloured dot with its sign
    const ion = (x, y, r, col, s) => { G.dot(x, y, r, col, r * .9); if (r > 6) G.text(x, y + 4, s, {fs: 11, col: '#10131a', raw: 1}); };
    // a patch of cell membrane, heads out, with gaps where something sits in it
    const memb = (x0, x1, y, gaps = []) => { for (const sd of [-1, 1]) { const yy = y + sd * 7;
      for (let x = x0; x <= x1; x += 9) { if (gaps.some(g => x > g[0] - 8 && x < g[1] + 8)) continue;
        c.strokeStyle = 'rgba(206,176,128,.55)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, yy); c.lineTo(x - 1.6, yy - sd * 6); c.stroke();
        c.fillStyle = '#e9d5ad'; c.beginPath(); c.arc(x, yy, 3.4, 0, T); c.fill(); } } };

    // ---------------------------------------------------------------- steps 0 and 1: one filter in the kidney
    if (n <= 1) { const dry = G.on(1), flow = 1 - .6 * dry, filt = 1 - .88 * dry, pr = 1 - .72 * dry,
        CX = 300, CY = 270, CR = 148,
        AFF = [[0, 114], [56, 142], [116, 178], [182, 208]],
        EFF = [[186, 338], [140, 376], [104, 430], [88, 482]],
        TUB = [[448, 300], [524, 326], [560, 392], [534, 462], [452, 498], [396, 512]],
        LOB = [[[176, 240], [206, 198], [258, 178], [314, 186], [346, 216], [326, 248], [278, 256], [230, 250], [196, 264]],
          [[184, 254], [238, 228], [298, 216], [354, 230], [392, 266], [374, 300], [322, 306], [268, 298], [216, 292], [188, 278]],
          [[188, 288], [244, 308], [302, 322], [356, 334], [388, 364], [352, 392], [296, 396], [242, 380], [202, 350], [180, 318]],
          [[176, 306], [214, 342], [252, 368], [236, 396], [196, 364], [168, 334]]];
      // the capsule around the tuft, and the space inside it
      c.fillStyle = '#e4d3b2'; c.beginPath(); c.arc(CX, CY, CR + 7, 0, T); c.fill();
      c.fillStyle = '#45504a'; c.beginPath(); c.arc(CX, CY, CR, 0, T); c.fill();
      c.save(); c.beginPath(); c.arc(CX, CY, CR, 0, T); c.clip();
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(214,232,216,.06)'; c.beginPath(); c.arc(CX - CR + hash(i) * CR * 2, CY - CR + hash(i + 7) * CR * 2, 16 + hash(i + 3) * 30, 0, T); c.fill(); } c.restore();
      c.save(); c.beginPath(); c.arc(CX, CY, CR + 8, 0, T); c.clip();   // flat lining cells on the capsule wall
      for (let i = 0; i < 46; i++) { const a = i / 46 * T; c.save(); c.translate(CX + Math.cos(a) * (CR + 3), CY + Math.sin(a) * (CR + 3)); c.rotate(a + Math.PI / 2);
        c.fillStyle = i % 2 ? '#f2e3c6' : '#e8d6b4'; c.beginPath(); c.ellipse(0, 0, 10, 5, 0, 0, T); c.fill();
        c.fillStyle = 'rgba(92,70,120,.6)'; c.beginPath(); c.ellipse(0, 0, 3.4, 2.2, 0, 0, T); c.fill(); c.restore(); } c.restore();
      G.duct(TUB, 26, {wall: '#dcc6a0', lum: '#39463f', wt: 5});
      for (const L of LOB) G.duct(L, 9, {wall: '#e49a8c', lum: '#7e0f1a', wt: 2.5});
      G.duct(AFF, 20 - 4 * dry, {wall: '#e8a096', lum: '#8e1420', wt: 6});
      G.duct(EFF, 10 + 10 * dry, {wall: '#e8a096', lum: '#8e1420', wt: 6});
      // podocytes sitting on the loops, their feet wrapped round
      for (let i = 0; i < 14; i++) { const L = LOB[i % 4], u = (Math.floor(i / 4) + .3 + hash(i) * .5) / 4, p = G.along(L, Math.min(.97, u)), q = G.along(L, Math.min(.99, u + .02)),
          a0 = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, sd = i % 2 ? 1 : -1, bx = p[0] + Math.cos(a0) * 12 * sd, by = p[1] + Math.sin(a0) * 12 * sd;
        c.strokeStyle = 'rgba(120,96,170,.85)'; c.lineWidth = 2.4; c.lineCap = 'round';
        for (let k = -2; k <= 2; k++) { const a = a0 + k * .42; c.beginPath(); c.moveTo(bx, by); c.lineTo(p[0] - Math.cos(a) * 11 * sd, p[1] - Math.sin(a) * 11 * sd); c.stroke(); }
        c.fillStyle = '#8f74c4'; c.beginPath(); c.ellipse(bx, by, 9, 6.5, a0, 0, T); c.fill();
        c.fillStyle = 'rgba(52,34,86,.9)'; c.beginPath(); c.ellipse(bx, by, 4, 2.8, a0, 0, T); c.fill(); }
      // red cells through the loops and the two vessels
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const u = (G.t * .1 * flow + (i + j * .37) / 4) % 1, p = G.along(LOB[j], u); G.rbc(p[0], p[1], 6, u * 9); }
      for (const [path, k, sp] of [[AFF, 5, .16], [EFF, 4, .15]]) for (let i = 0; i < k; i++) { const u = (G.t * sp * flow + i / k) % 1, p = G.along(path, u); G.rbc(p[0], p[1], path === AFF ? 8 : 6, u * 7); }
      // angiotensin II holding the way out narrow, or lisinopril stopping it being made
      if (dry < .7) { const a = 1 - dry / .7; for (let i = 0; i < 6; i++) { const u = .1 + i * .13, p = G.along(EFF, u), w = 1 + Math.sin(G.t * 2 + i) * .3, sd = i % 2 ? 1 : -1;
        ion(p[0] + sd * 16, p[1] - 4, 6, '#ffb03a', ''); G.arrow(p[0] + sd * 30, p[1] - 4, p[0] + sd * 17, p[1] - 4, G.rgba('#ffb03a', .85 * a * w), 2.5); } }
      if (dry > .3) for (let i = 0; i < 5; i++) { const p = G.along(EFF, .14 + i * .16); ion(p[0] + (i % 2 ? 24 : -24), p[1] - 6, 7, '#9fd0ff', ''); }
      // fluid pressed out of the loops, gathering in the capsule and dripping on into the tubule
      const nd = Math.round(14 * (.12 + filt * .88));
      for (let i = 0; i < nd; i++) { const st = G.along(LOB[i % 4], hash(i * 7) * .94 + .03), ph = (G.t * (.3 + filt * .3) + hash(i + 5)) % 1;
        G.dot(lp(st[0], 448, ph), lp(st[1], 302, ph), 4.6, '#cfe8d8', 4, .85 - ph * .25); }
      for (let i = 0; i < 9; i++) { const u = (G.t * (.05 + filt * .12) + i / 9) % 1, p = G.along(TUB, u); G.dot(p[0], p[1], 5, '#cfe8d8', 3, .5 + filt * .4); }
      // how hard the blood presses inside the loops
      c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(30, 520, 180, 18); c.fillStyle = pr > .55 ? '#5fe08a' : '#ff7a6a'; c.fillRect(30, 520, 180 * pr, 18);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; c.strokeRect(30, 520, 180, 18);
      G.text(120, 554, 'Pressure inside the loops', {fs: 13, col: '#cfdbe4'});
      G.label2(300, 216, 'One filter: a tuft of leaky loops', 300, 92, {fs: 14, col: '#ffd0c0'});
      G.label2(356, 334, 'Podocytes wrap every loop', 430, 180, {fs: 14, col: '#c4a8f0'});
      G.label(110, 178, dry > .5 ? 'Less blood arrives: 82/48' : 'Blood in, the wide way', 40, 110, {fs: 14, col: dry > .5 ? '#ffcf8a' : '#ffd0c0'});
      G.label(106, 400, dry > .5 ? 'Lisinopril: nothing holds the way out narrow' : 'Angiotensin II holds the way out narrow', 30, 466, {fs: 14, col: dry > .5 ? '#9fd0ff' : '#ffb03a'});
      G.label(534, 420, dry > .5 ? 'A few drops: creatinine 1.4 to 2.9' : 'Filtrate drips on into the tubule', 420, 570, {fs: 14, col: dry > .5 ? '#ff9a8a' : '#cfe8d8'});
      for (let k = 0; k < 5; k++) { const t0 = Math.floor((G.t - D.at) / .81) - k, tt = D.at + t0 * .81; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, dry > .5 ? 'EKG: still 74, nothing has changed yet' : 'EKG: 74, a P before every beat'); }

    // ---------------------------------------------------------------- step 2: the collecting duct cell
    if (n === 2) { const X0 = 96, X1 = 500, YT = 188, YB = 400, ENA = [196, 236], ROM = [346, 386], PMP = [268, 324];
      c.fillStyle = '#20282c'; c.fillRect(0, 40, 610, YT - 40);   // the urine side
      c.fillStyle = '#2c1016'; c.fillRect(0, YB, 610, 200);        // the blood side
      for (let i = 0; i < 9; i++) { const u = (G.t * .07 + i / 9) % 1; G.rbc(u * 640 - 20, 452 + Math.sin(i * 2.1) * 34, 13, i); }
      c.fillStyle = 'rgba(180,220,240,.1)'; for (let i = 0; i < 16; i++) { const u = (G.t * .05 + i / 16) % 1; c.beginPath(); c.arc(u * 640 - 20, 80 + hash(i) * 86, 9 + hash(i + 3) * 8, 0, T); c.fill(); }
      G.text(60, 68, 'THE URINE SIDE', {fs: 13, col: '#9fb3c2'}); G.text(62, 556, 'THE BLOOD SIDE', {fs: 13, col: '#e0a0a0'});
      // the cell
      c.fillStyle = '#c28c7e'; c.beginPath(); c.moveTo(X0, YT); c.lineTo(X1, YT); c.quadraticCurveTo(X1 + 26, (YT + YB) / 2, X1, YB); c.lineTo(X0, YB); c.quadraticCurveTo(X0 - 26, (YT + YB) / 2, X0, YT); c.closePath();
      const cg = c.createLinearGradient(0, YT, 0, YB); cg.addColorStop(0, '#d8a294'); cg.addColorStop(1, '#ab6f66'); c.fillStyle = cg; c.fill();
      c.save(); c.clip(); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,230,210,.1)'; c.beginPath(); c.ellipse(X0 + hash(i) * (X1 - X0), YT + hash(i + 9) * (YB - YT), 14 + hash(i + 2) * 22, 8 + hash(i + 4) * 12, hash(i) * 3, 0, T); c.fill(); } c.restore();
      c.fillStyle = 'rgba(86,58,112,.9)'; c.beginPath(); c.ellipse(170, 344, 42, 30, -.2, 0, T); c.fill();
      c.fillStyle = 'rgba(40,24,60,.8)'; c.beginPath(); c.ellipse(166, 340, 14, 10, -.2, 0, T); c.fill();
      memb(X0, X1, YT, [ENA, ROM]); memb(X0, X1, YB, [PMP]);
      // the sodium door, shut because there are fewer of them
      const shut = cl((since - 1.5) / 2.5);
      c.fillStyle = G.mix('#6fbcf0', '#40607a', shut); c.strokeStyle = '#cfe8ff'; c.lineWidth = 2;
      for (const sd of [0, 1]) { c.beginPath(); c.roundRect(ENA[0] + sd * 26 - 4, YT - 20, 14, 40, 5); c.fill(); c.stroke(); }
      if (shut > .4) { c.strokeStyle = G.rgba('#ff7a6a', shut); c.lineWidth = 4; c.beginPath(); c.moveTo(ENA[0] - 10, YT - 22); c.lineTo(ENA[1] + 10, YT + 22); c.stroke(); }
      // the potassium door, shut for the same reason
      c.fillStyle = G.mix('#a07fd0', '#4a4060', shut); c.strokeStyle = '#e0d0ff'; c.lineWidth = 2;
      for (const sd of [0, 1]) { c.beginPath(); c.roundRect(ROM[0] + sd * 26 - 4, YT - 20, 14, 40, 5); c.fill(); c.stroke(); }
      // the pump on the blood side: 3 sodium out, 2 potassium in
      c.fillStyle = '#d8c46a'; c.strokeStyle = '#fff0b0'; c.lineWidth = 2; c.beginPath(); c.roundRect(PMP[0] - 6, YB - 24, 62, 48, 10); c.fill(); c.stroke();
      G.text(PMP[0] + 25, YB + 5, 'PUMP', {fs: 11, col: '#3a3010', raw: 1});
      // sodium trying to get in and bouncing off, potassium piling up in the blood
      for (let i = 0; i < 7; i++) { const ph = (G.t * .5 + i / 7) % 1, x = ENA[0] + 10 + Math.sin(i * 2.3) * 26, y = lp(120, YT - 26, Math.min(1, ph * 2)) + (ph > .5 ? (ph - .5) * 90 : 0);
        ion(x, y, 9, NAC, 'Na'); }
      for (let i = 0; i < 5; i++) { const ph = (G.t * .4 + i / 5) % 1; ion(ROM[0] + 12 + Math.sin(i * 1.7) * 22, lp(YT + 40, YT + 4, ph) + (ph > .6 ? (ph - .6) * 70 : 0), 9, KC, 'K'); }
      for (let i = 0; i < 12; i++) { const a = G.t * .25 + i, x = 60 + ((i * 47 + G.t * 9) % 520), y = YB + 34 + (hash(i) * 120); ion(x, y, 10, KC, 'K'); }
      // the seat inside the cell, with spironolactone in it
      const seat = [350, 330], cap = cl((since - .6) / 1.6);
      c.strokeStyle = '#f0d890'; c.lineWidth = 7; c.beginPath(); c.arc(seat[0], seat[1], 24, .7, T - .7); c.stroke();
      c.fillStyle = G.rgba('#9fd0ff', cap); c.strokeStyle = G.rgba('#d8ecff', cap); c.lineWidth = 2;
      G.blobPath(seat[0], seat[1], 17, 15, 4, .12); c.fill(); c.stroke();
      for (let i = 0; i < 3; i++) { const a = G.t * .6 + i * 2.1, x = seat[0] + 80 + Math.cos(a) * 30, y = seat[1] + Math.sin(a * 1.3) * 34;
        c.fillStyle = G.rgba('#ffd37a', .9); c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.lineTo(x - 9, y); c.closePath(); c.fill(); }
      G.label(seat[0], seat[1], cap > .5 ? 'Spironolactone sits in the aldosterone seat' : 'The aldosterone seat', 200, 584, {fs: 14, col: '#9fd0ff'});
      G.label2(440, 330, 'Aldosterone, with nowhere to dock', 430, 252, {fs: 14, col: '#ffd37a'});
      G.label(ENA[0] + 10, YT - 26, 'Fewer sodium doors', 96, 118, {fs: 14, col: '#8fd0ff'});
      G.label(ROM[0] + 12, YT - 26, 'So potassium is not pushed out', 330, 96, {fs: 14, col: '#c89cff'});
      G.label(300, YB + 80, 'It stays in the blood: 6.3', 230, 584, {fs: 15, col: '#c89cff'});
      G.label2(170, 344, 'One cell of a collecting duct', 40, 252, {fs: 14, col: '#ffc9bb'});
      for (let k = 0; k < 5; k++) { const t0 = Math.floor((G.t - D.at) / .81) - k, tt = D.at + t0 * .81; if (tt > 0) beats.push({t: tt, p: 1, tall: 1}); }
      G.ecg(620, 44, 356, 180, beats, 'EKG: the T waves grow pointed'); }

    // ---------------------------------------------------------------- step 3: a pacemaker cell with two brakes
    if (n === 3) { const CX = 250, CY = 214, per = 1.58;
      // the cell
      c.save(); c.translate(CX, CY); c.rotate(-.16);
      const gd = c.createRadialGradient(-30, -24, 20, 0, 0, 140); gd.addColorStop(0, '#f0b4a4'); gd.addColorStop(1, '#b46c62'); c.fillStyle = gd;
      c.beginPath(); c.ellipse(0, 0, 134, 72, 0, 0, T); c.fill(); c.strokeStyle = '#ffd8c8'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = 'rgba(86,58,112,.92)'; c.beginPath(); c.ellipse(-6, 4, 44, 28, .1, 0, T); c.fill();
      c.fillStyle = 'rgba(38,22,58,.8)'; c.beginPath(); c.ellipse(-12, 0, 15, 10, .1, 0, T); c.fill();
      for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(255,226,200,.16)'; c.beginPath(); c.ellipse(-110 + hash(i) * 220, -54 + hash(i + 7) * 108, 12 + hash(i + 2) * 16, 6 + hash(i + 4) * 7, hash(i) * 3, 0, T); c.fill(); } c.restore();
      // the beta-1 receptor with metoprolol on it, and the channel that makes the drift
      const BR = [168, 150], IF = [304, 146], onB = cl((since - .8) / 1.8);
      c.fillStyle = '#c8a8e0'; c.strokeStyle = '#efe0ff'; c.lineWidth = 2;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(BR[0] - 16 + i * 13, BR[1] - 14, 10, 34, 4); c.fill(); c.stroke(); }
      c.fillStyle = G.rgba('#9fd0ff', onB); c.strokeStyle = G.rgba('#d8ecff', onB); G.blobPath(BR[0] + 2, BR[1] - 26, 22, 14, 6, .12); c.fill(); c.stroke();
      c.fillStyle = '#7fc8b0'; c.strokeStyle = '#d8fff0'; for (const sd of [0, 1]) { c.beginPath(); c.roundRect(IF[0] + sd * 24 - 5, IF[1] - 14, 13, 36, 5); c.fill(); c.stroke(); }
      for (let i = 0; i < 4; i++) { const ph = (G.t * .45 + i / 4) % 1; ion(IF[0] + 12, lp(IF[1] - 52, IF[1] + 24, ph), 8, NAC, ''); }
      // potassium crowding outside the cell
      for (let i = 0; i < 16; i++) { const x = 30 + ((i * 71 + G.t * 7) % 560), y = 56 + hash(i) * 56 + (i % 3) * 14; ion(x, y, 10, KC, 'K'); }
      for (let i = 0; i < 6; i++) ion(60 + i * 84, 334 + Math.sin(G.t + i) * 8, 10, KC, 'K');
      // the atria, gone quiet
      c.save(); c.globalAlpha = .55; c.fillStyle = '#6a6a72'; c.beginPath(); c.ellipse(492, 150, 62, 44, -.2, 0, T); c.fill();
      c.strokeStyle = '#9a9aa4'; c.lineWidth = 2; c.stroke(); c.restore();
      G.label(492, 150, 'Atrial muscle: silent, no P waves', 440, 62, {fs: 14, col: '#b0b0bc'});
      G.label(BR[0] + 2, BR[1] - 26, 'Metoprolol on the beta-1 receptor', 30, 112, {fs: 14, col: '#9fd0ff'});
      G.label(96, 334, 'Potassium outside: 6.3', 40, 386, {fs: 14, col: '#c89cff'});
      G.label2(IF[0] + 12, IF[1] + 26, 'The current that makes the drift climb', 180, 96, {fs: 14, col: '#7fe8c8'});
      // the cell's own voltage, drifting up to the firing level
      const pm = u => u < .78 ? .08 + .38 * Math.pow(u / .78, 1.4) : u < .84 ? .46 + .5 * ((u - .78) / .06) : u < .97 ? .96 - .88 * ((u - .84) / .13) : .08;
      G.screen(30, 398, 560, 154, u => pm(((G.t * .9 + u * 4.6) % per) / per), 'The cell drifting up to the level where it fires');
      G.later(() => { c.save(); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(255,180,120,.7)'; c.lineWidth = 2;
        const base = 398 + 154 * .68, A = 154 * .42; c.beginPath(); c.moveTo(38, base - .46 * A); c.lineTo(582, base - .46 * A); c.stroke();
        c.strokeStyle = 'rgba(200,156,255,.7)'; c.beginPath(); c.moveTo(38, base - .08 * A); c.lineTo(582, base - .08 * A); c.stroke(); c.restore();
        G.text(520, 462, 'Firing level', {fs: 12, col: '#ffb478', raw: 1}); G.text(430, 520, 'Resting level, held up by the potassium', {fs: 12, col: '#c89cff', raw: 1}); });
      for (let k = 0; k < 4; k++) { const t0 = Math.floor((G.t - D.at) / per) - k, tt = D.at + t0 * per; if (tt > 0) beats.push({t: tt, tall: 1}); }
      G.ecg(620, 44, 356, 180, beats, 'EKG: 38, no P waves, pointed T'); }

    // ---------------------------------------------------------------- step 4: the circle
    if (n === 4) { const CX = 292, CY = 300, R = 158, lap = (since * .34) % 1,
        ST = [[-Math.PI / 2, '#ff7a6a', '38 a minute', 'Junction alone'],
          [0, '#ffb03a', '82/48', 'Too little pressure'],
          [Math.PI / 2, '#9fd0ff', 'Kidney gets less', 'Creatinine 2.9'],
          [Math.PI, '#c89cff', 'Potassium 6.3', 'Adds to metoprolol']];
      c.strokeStyle = 'rgba(180,200,220,.16)'; c.lineWidth = 30; c.beginPath(); c.arc(CX, CY, R, 0, T); c.stroke();
      for (let i = 0; i < 4; i++) { const a0 = ST[i][0] + .46, a1 = ST[(i + 1) % 4][0] - .46;
        c.strokeStyle = G.rgba(ST[i][1], .5); c.lineWidth = 9; c.beginPath(); c.arc(CX, CY, R, a0, a1); c.stroke();
        const ae = a1, ex = CX + Math.cos(ae) * R, ey = CY + Math.sin(ae) * R;
        G.arrow(CX + Math.cos(ae - .12) * R, CY + Math.sin(ae - .12) * R, ex, ey, G.rgba(ST[i][1], .9), 5); }
      { const a = -Math.PI / 2 + lap * T, x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R; G.glow(x, y, 34, '#ffffff', .5); G.dot(x, y, 9, '#ffffff', 10); }
      const bw = G.narrow ? 112 : 92, bh = G.narrow ? 44 : 36;   // on a phone every word is drawn larger, so the boxes grow with them
      for (let i = 0; i < 4; i++) { const [a, col, t1, t2] = ST[i], x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R, hot = cl(1 - Math.abs(((lap - i / 4) % 1 + 1) % 1) * 7);
        G.glow(x, y, 86, col, .14 + hot * .26);
        c.fillStyle = 'rgba(10,14,20,.94)'; c.strokeStyle = col; c.lineWidth = 3;
        c.beginPath(); c.roundRect(x - bw, y - bh, bw * 2, bh * 2, 16); c.fill(); c.stroke();
        G.text(x, y - (G.narrow ? 8 : 6), t1, {fs: 17, col: col, w: bw * 2 - 16}); G.text(x, y + (G.narrow ? 24 : 20), t2, {fs: 13, col: '#cfdbe4', w: bw * 2 - 16}); }
      if (!G.narrow) G.text(CX, CY + 10, 'BRASH', {fs: 30, col: '#e8eef4', raw: 1});
      // what the five letters stand for: a key in the corner, where a big stage has room for it
      if (!G.narrow) { const KEY = [['B', 'Bradycardia', '#ff7a6a'], ['R', 'Renal failure', '#9fd0ff'], ['A', 'AV nodal block', '#c89cff'],
          ['S', 'Shock', '#ffb03a'], ['H', 'Hyperkalemia', '#c89cff']];
        for (let i = 0; i < 5; i++) { const [k, word, col] = KEY[i], y = 104 + i * 32;
          c.fillStyle = 'rgba(10,14,20,.9)'; c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.arc(44, y, 14, 0, T); c.fill(); c.stroke();
          G.text(44, y + 6, k, {fs: 17, col: col, raw: 1}); G.text(66, y + 5, word, {fs: 13, col: '#cfdbe4', al: 'left', raw: 1}); } }
      for (let k = 0; k < 4; k++) { const t0 = Math.floor((G.t - D.at) / 1.58) - k, tt = D.at + t0 * 1.58; if (tt > 0) beats.push({t: tt, tall: 1}); }
      G.ecg(620, 44, 356, 180, beats, 'EKG: 38, 82/48, creatinine 2.9'); }

    // ---------------------------------------------------------------- step 5: the circle broken
    if (n === 5) { const on1 = cl((since - .3) / 1), on2 = cl((since - 2.4) / 1.2), on3 = cl((since - 4.4) / 1.2), done = since > 6.4, PX = [104, 300, 496];
      // a muscle cell with rounded ends, cross striations and a nucleus
      const fib = (x, y, w, h, col, edge) => { c.save(); c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * .3); c.fill();
        c.strokeStyle = edge; c.lineWidth = 2.5; c.stroke(); c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h * .3); c.clip();
        for (let i = 0; i * 11 < w; i++) { c.strokeStyle = 'rgba(70,16,26,.45)'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - w / 2 + 6 + i * 11, y - h / 2); c.lineTo(x - w / 2 + 6 + i * 11, y + h / 2); c.stroke();
          c.strokeStyle = 'rgba(255,214,196,.22)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w / 2 + 11 + i * 11, y - h / 2); c.lineTo(x - w / 2 + 11 + i * 11, y + h / 2); c.stroke(); } c.restore();
        c.fillStyle = 'rgba(86,58,112,.9)'; c.beginPath(); c.ellipse(x - w * .2, y, 15, 10, 0, 0, T); c.fill();
        c.fillStyle = 'rgba(38,22,58,.85)'; c.beginPath(); c.ellipse(x - w * .2, y, 6, 4, 0, 0, T); c.fill(); c.restore(); };
      // 1: calcium steadies the heart cell, and the wave crosses it again
      c.save(); c.globalAlpha = .34 + on1 * .66;
      fib(PX[0], 224, 168, 116, '#c8837a', '#ffd8c8');
      for (let i = 0; i < 5; i++) { const ph = (G.t * .5 + i / 5) % 1; ion(PX[0] - 62 + i * 31, lp(112, 162, ph), 10, CAC, 'Ca'); }
      if (on1 > .5) { const u = (G.t * .8) % 1; G.glow(PX[0] - 84 + u * 168, 224, 46, '#ffe08a', .34);
        c.strokeStyle = G.rgba('#ffe08a', .8); c.lineWidth = 3; c.beginPath(); c.roundRect(PX[0] - 84, 166, 168, 116, 34); c.stroke(); }
      c.restore();
      // 2: insulin and epinephrine drive potassium into a muscle cell
      c.save(); c.globalAlpha = .3 + on2 * .7;
      fib(PX[1], 224, 168, 116, '#b46a78', '#ffc8d8');
      for (let i = 0; i < 6; i++) { const ph = (G.t * .55 + i / 6) % 1; ion(PX[1] - 66 + (i % 3) * 66, lp(104, 206, ph), 10, KC, 'K'); }
      c.fillStyle = '#d8c46a'; c.strokeStyle = '#fff0b0'; c.lineWidth = 2; c.beginPath(); c.roundRect(PX[1] - 32, 150, 64, 34, 9); c.fill(); c.stroke();
      G.text(PX[1], 172, 'PUMP', {fs: 11, col: '#3a3010', raw: 1});
      for (let i = 0; i < 2; i++) { const x = PX[1] - 58 + i * 116, y = 124 + Math.sin(G.t * 1.4 + i * 2) * 7;
        c.fillStyle = i ? '#9ff0c8' : '#ffd37a'; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; G.blobPath(x, y, 16, 12, 3 + i, .14); c.fill(); c.stroke();
        G.text(x, y + 5, i ? 'Epi' : 'Ins', {fs: 11, col: '#20180c', raw: 1}); }
      c.restore();
      // 3: fluid fills the vessel again
      c.save(); c.globalAlpha = .3 + on3 * .7;
      const VES = [[PX[2] - 88, 296], [PX[2] - 26, 262], [PX[2] + 40, 240], [PX[2] + 96, 236]];
      G.duct(VES, 15 + on3 * 17, {wall: '#e8a096', lum: '#8e1420', wt: 6});
      for (let i = 0; i < 7; i++) { const u = (G.t * (.1 + on3 * .16) + i / 7) % 1, p = G.along(VES, u); G.rbc(p[0], p[1], 7 + on3 * 3, u * 6); }
      c.fillStyle = 'rgba(206,234,255,.9)'; c.beginPath(); c.roundRect(PX[2] - 36, 74, 54, 76, 12); c.fill();
      c.strokeStyle = '#eaf4ff'; c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(150,196,230,.85)'; c.fillRect(PX[2] - 32, 78 + 52 * (1 - on3) * .5, 46, 68 - 52 * (1 - on3) * .5);
      c.strokeStyle = '#cfe8ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(PX[2] - 9, 150); c.lineTo(PX[2] - 9, 176); c.quadraticCurveTo(PX[2] - 9, 212, PX[2] - 26, 240); c.stroke();
      c.fillStyle = 'rgba(210,238,255,.5)'; c.beginPath(); c.roundRect(PX[2] - 19, 156, 20, 30, 7); c.fill();
      for (let i = 0; i < 3; i++) { const ph = (G.t * .9 + i / 3) % 1; G.dot(PX[2] - 9, lp(160, 182, ph), 4.5, '#eaf6ff', 4, 1 - ph * .3); }
      c.restore();
      G.label(PX[0], 224, '1. Calcium steadies the cell', 40, 340, {fs: 14, col: '#ffe08a'});
      G.label2(PX[0], 282, 'It does not lower the potassium', 40, 372, {fs: 13, col: '#cfdbe4'});
      G.label(PX[1], 224, '2. Insulin and epinephrine: potassium goes into the cells', 200, 404, {fs: 14, col: '#c89cff'});
      G.label(PX[2] + 20, 244, '3. Fluid fills the vessels', 430, 340, {fs: 14, col: '#9fd0ff'});
      G.label2(PX[2] - 9, 110, 'And all three tablets are held', 420, 372, {fs: 13, col: '#cfdbe4'});
      G.text(300, 474, done ? 'A P wave before every beat: 72 a minute, 116/68' : 'The circle is broken in three places at once', {fs: 17, col: done ? '#5fe08a' : '#cfdbe4', w: 560});
      const per5 = done ? .83 : 1.58;
      for (let k = 0; k < 6; k++) { const t0 = Math.floor((G.t - D.at) / per5) - k, tt = D.at + t0 * per5; if (tt > 0) beats.push(done ? {t: tt, p: 1} : {t: tt, tall: 1}); }
      G.ecg(620, 44, 356, 180, beats, done ? 'EKG: 72, a P before every beat' : 'EKG: still 38 while the drugs go in'); }

    const rows = n === 0 ? [['Creatinine 1.4: his own baseline', wt], ['74 a minute, 128/72 on a good day', g1], ['Metoprolol, lisinopril, spironolactone', wt], ['Angiotensin II holds the filtering pressure up', am]]
      : n === 1 ? [['Creatinine 1.4 to 2.9 in three days', rd], ['82/48, dry mouth, cool hands', rd], ['BUN 64, bicarbonate 18', am], ['Hold these tablets on sick days', wt]]
      : n === 2 ? [['Potassium 6.3', rd], ['Spironolactone blocks the aldosterone seat', am], ['Lisinopril lowers aldosterone as well', am], ['Vomiting usually lowers potassium: his cannot leave', wt]]
      : n === 3 ? [['38 a minute, no P waves', rd], ['Two brakes: potassium 6.3 and metoprolol', rd], ['Metoprolol does not pile up: the liver clears it', am], ['Peaked T waves, narrow beats, 82/48', wt]]
      : n === 4 ? [['38 a minute, 82/48', rd], ['Creatinine 2.9, potassium 6.3', rd], ['None of the five is extreme alone', am], ['Pacing alone often will not capture at 6.3', wt]]
      : [['72 a minute, a P before every beat', g1], ['116/68, awake and warm', g1], ['Calcium first, then insulin with dextrose', wt], ['Check the glucose at 30 minutes and hourly', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'leadtip', sim: 'heart', lv: 'Tissue', title: 'The tip of a pacing wire, and what it takes to start a beat', zin: 'myo-ap', zout: 'conduct',
  kw: /failure to capture|lead dislodg|pacing threshold|pacemaker.{0,20}(capture|output)|flecainide.{0,20}pac/i,
  src: [['Flecainide raising the capture threshold, 2024', P('38514158')],
    ['Flecainide toxicity with latency and failure to capture, 2019', P('31467262')],
    ['What high potassium does to pacemakers and defibrillators, 2014', P('24465006')],
    ['What makes a lead come loose early in older patients, 2022', P('36429483')]],
  steps: [{t: 'The day it was put in', d: '<b>What you see:</b> the floor of her right ventricle, cut open, with the muscle below and blood above. The pacing wire comes down from the tricuspid valve, and a tiny screw at its tip is turned into the muscle.<br><b>What a pulse has to do:</b> the wire pushes a small current into the muscle right at the tip. If enough cells there reach their firing level, the wave spreads from cell to cell across the whole ventricle and she gets a beat. That is called <b>capture</b>.<br><b>The two numbers that matter:</b> the <b>threshold</b>, what the muscle asks for, and the <b>output</b>, what the device gives. On the day of implant the threshold was <b>0.7 V</b> and the device was set to <b>3.5 V</b>, about five times more. That wide margin is deliberate, because the threshold rises and falls over the weeks that follow.<br><b>On the strip:</b> a spike and a wide beat, one a second, at her set rate of 60. The beat is wide because it starts in the muscle of one ventricle, not in her own wiring. Her own P waves march past at their own rate, unconnected, because she is in complete heart block.'},
    {t: 'She reaches up into a cupboard', d: '<b>What you see:</b> the loop of slack that was left inside the heart is pulled straight, and the screw comes out of the muscle. The tip drifts back toward the tricuspid valve and sits in blood.<br><b>Why so soon:</b> the wire is held by that screw and by scar that has not yet formed. Most dislodgements happen in the <b>first weeks</b>, before the tissue grows around the tip, and reaching above the shoulder on that side is one of the usual causes, which is why arm movement is limited for about six weeks.<br><b>What it does to the numbers:</b> blood is a poor place to pace from. The current spreads out and only a little of it reaches muscle, so the threshold climbs. Her <b>0.7 V</b> becomes <b>4.5 V</b>, more than the 3.5 V the device is set to give.<br><b>The other clue on the device:</b> the lead impedance changes, and the device can no longer see her own beats properly either, because the tip is no longer against the wall.'},
    {t: 'A spike, and no answer', d: '<b>What you see:</b> each pulse leaves the tip and fades out in the blood. The cells of the wall stay at rest, grey and quiet. Nothing spreads.<br><b>What the monitor shows:</b> a spike with <b>no QRS after it</b>. That is failure to capture, and it is not the same as failure to pace (no spikes at all) or failure to sense (spikes landing on her own beats).<br><b>Her rhythm underneath:</b> P waves march on alone, and every 2.5 seconds a slow wide <b>escape</b> beat comes from somewhere in the ventricle: 24 a minute. Each time the device sees one of those beats it starts its clock again, so the next two spikes come one and two seconds later, both empty.<br><b>Where that leaves her:</b> 24 a minute, BP 78/46, drowsy, cold hands. This is an emergency: transcutaneous pads go on while the device is sorted out.'},
    {t: 'Why the muscle asks for more', d: '<b>What you see:</b> the membrane of a muscle cell near the tip, with its sodium channels. A current starts a beat by opening enough of these at once.<br><b>Potassium 6.0:</b> a high potassium outside holds the resting voltage up (less negative). Channels at that voltage sit <b>inactivated</b>: they cannot open until the cell is brought back down, so fewer are available and a stronger pulse is needed. High potassium raises the pacing threshold and can stop capture on its own.<br><b>Flecainide:</b> this drug plugs sodium channels from the inside, and it hangs on longest at fast rates. It is well described as a cause of a rising threshold, sometimes enough to lose capture; she was started on it by another doctor.<br><b>Three causes, one number:</b> the tip out of the wall, the potassium and the drug all push the same threshold up. Her 4.5 V is all three together, which is why no single number can be given for the drug alone.<br><b>What to do with the causes:</b> treat the potassium, stop the flecainide, and put the tip back where it belongs.'},
    {t: 'Turn the output up', d: '<b>What you see:</b> with the output at <b>7.5 V</b> the pulse is strong enough to reach the wall from where the tip now lies. The cells near it fire, and the wave spreads across the ventricle again. Every spike is followed by a wide beat.<br><b>Where she is now:</b> <b>70</b> a minute, <b>110/66</b>, awake and warm.<br><b>Why this is a patch and not a repair:</b> a device at 7.5 V burns through its battery far faster than one at 3.5 V, and the tip is still loose, so the threshold can climb again at any moment. Pacing pads stay on her, and the wire is repositioned.<br><b>The same three dials, in the same order:</b> check connections and battery, raise the output, reposition the patient onto the left side for a temporary wire, and get a chest film for the lead position.<br><b>And the causes underneath:</b> calcium, insulin with dextrose for the potassium of 6.0, and the flecainide stopped.'},
    {t: 'The tip put back, in a better place', d: '<b>What you see:</b> the wire repositioned, the screw turned into the <b>septum</b>, the thick wall between the ventricles. A small ring of healing tissue is already forming around it.<br><b>The numbers again:</b> threshold <b>0.8 V</b> with the output back to <b>3.5 V</b>, a margin of four times. 70 a minute, and she is awake.<br><b>Why the septum:</b> it is thick, it moves less than the thin floor of the apex, and the tip is less likely to be pulled out by an arm. Over the first weeks a thin collar of scar grows around the screw and holds it, and the threshold usually settles a little above its first value.<br><b>What she is told:</b> no reaching above the shoulder on that side for about six weeks, and no lifting that arm over her head.<br><b>What the team checks:</b> the threshold, the sensing and the impedance at the first check, then at six weeks and yearly, because a number that moves is the first sign of a wire in trouble.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [], KC = '#c89cff', NAC = '#8fd0ff';
    G.bg(n === 3 ? '#15121c' : '#1a0f14', '#05060a');
    // the two numbers: what the muscle asks for, and what the device gives
    const gauge = (need, got, x = 150) => { const w = 180, V = 8;
      G.text(x, 30, 'VOLTS AT THE TIP', {fs: 13, col: '#9fb3c2', al: 'left', raw: 1});
      G.taken(x - 76, 16, w + 150, 86);   // so no label is laid over the two bars
      for (const [i, [lab, v, col]] of [['Needs', need, need > got ? '#ff7a6a' : '#ffb03a'], ['Gets', got, got >= need ? '#5fe08a' : '#9fd0ff']].entries()) {
        const y = 44 + i * 32; c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(x, y, w, 16);
        c.fillStyle = col; c.fillRect(x, y, w * cl(v / V), 16);
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.strokeRect(x, y, w, 16);
        G.text(x - 8, y + 13, lab, {fs: 13, col: '#cfdbe4', al: 'right', raw: 1});
        G.text(x + w + 8, y + 13, v.toFixed(1) + ' V', {fs: 14, col: col, al: 'left', raw: 1}); } };

    if (n !== 3) { const out = n === 0 ? 0 : n === 1 ? cl((since - 1) / 3) : n >= 4 ? 0 : 1, sept = n === 5 ? 1 : 0,
        WALL = [[56, 120], [66, 244], [98, 360], [172, 418], [300, 438], [450, 446], [610, 450]],
        L0 = [[560, 20], [470, 80], [400, 160], [350, 250], [330, 340], [330, 432]],
        L1 = [[560, 20], [486, 72], [430, 140], [392, 212], [366, 276], [348, 330]],
        L2 = [[560, 20], [462, 72], [370, 130], [258, 196], [156, 256], [88, 300]],
        LEAD = L0.map((p, i) => sept ? L2[i] : [lp(p[0], L1[i][0], out), lp(p[1], L1[i][1], out)]),
        TIP = LEAD[5], onWall = sept || out < .5;
      // blood in the chamber
      c.fillStyle = '#3a0c14'; c.fillRect(0, 0, 610, 600);
      for (let i = 0; i < 13; i++) { const u = (G.t * .04 + i / 13) % 1; G.rbc(60 + u * 560, 80 + hash(i) * 300 + Math.sin(G.t * .6 + i) * 12, 11, i, '#8e1a22', .75); }
      // the muscle of the wall: the septum on the left, the floor of the ventricle below
      c.beginPath(); c.moveTo(WALL[0][0], 0); for (const p of WALL) c.lineTo(p[0], p[1]); c.lineTo(610, 600); c.lineTo(0, 600); c.lineTo(0, 0); c.closePath();
      const wg = c.createLinearGradient(0, 380, 0, 600); wg.addColorStop(0, '#b4505a'); wg.addColorStop(1, '#6e1c28'); c.fillStyle = wg; c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 90; i++) { const x = hash(i) * 620, y = 130 + hash(i + 7) * 460, a = x < 120 ? 1.5 : .2 + hash(i + 3) * .5;
        c.strokeStyle = i % 3 ? 'rgba(96,20,32,.5)' : 'rgba(240,170,158,.22)'; c.lineWidth = 5 + hash(i + 2) * 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 42, y + Math.sin(a) * 42); c.stroke(); }
      // the muscle cells just under the lining, lit one after another when the pulse catches them
      const fire = onWall ? (G.t * (n >= 4 ? 70 : 60) / 60) % 1 : -1, front = fire >= 0 ? fire * 620 : 0, uTip = sept ? .2 : .63;
      for (let i = 0; i < 36; i++) { const u = (i + .5) / 36, p = G.along(WALL, u), q = G.along(WALL, Math.min(.999, u + .008)),
          al = Math.atan2(q[1] - p[1], q[0] - p[0]), d = Math.abs(u - uTip) * 700,
          lit = onWall && fire >= 0 && d < front && d > front - 150 ? cl(1 - (front - d) / 150) : 0;
        for (let r = 0; r < 2; r++) { const k = 22 + r * 25, nx = -Math.sin(al), ny = Math.cos(al), sl = r ? 9 : 0;   // the normal points into the muscle
          c.save(); c.translate(p[0] + nx * k + Math.cos(al) * sl, p[1] + ny * k + Math.sin(al) * sl); c.rotate(al);
          c.fillStyle = lit > .05 ? G.mix('#bb5a62', '#ffe9a0', lit) : '#a84c56'; c.strokeStyle = 'rgba(60,8,18,.55)'; c.lineWidth = 1.4;
          c.beginPath(); c.roundRect(-14, -9 + r * 2, 26, 18, 7); c.fill(); c.stroke();
          if (lit > .2) { c.fillStyle = G.rgba('#ffe9a0', lit * .5); c.beginPath(); c.roundRect(-14, -9 + r * 2, 26, 18, 7); c.fill(); }
          c.fillStyle = 'rgba(52,18,48,.65)'; c.beginPath(); c.ellipse(-1, r * 2, 4.5, 3, 0, 0, T); c.fill(); c.restore(); } }
      c.restore();
      // the lining of the chamber
      c.strokeStyle = '#f0d0c0'; c.lineWidth = 3; c.beginPath(); c.moveTo(WALL[0][0], 0); for (const p of WALL) c.lineTo(p[0], p[1]); c.stroke();
      // trabeculae: the fleshy ridges on the inside of the right ventricle
      for (let i = 0; i < 7; i++) { const x = 150 + i * 72, y = G.along(WALL, .55 + i * .06)[1];
        c.fillStyle = '#9e434e'; c.strokeStyle = 'rgba(240,200,190,.5)'; c.lineWidth = 1.5;
        G.blobPath(x, y - 9, 26 + hash(i) * 12, 11, i + 2, .2); c.fill(); c.stroke(); }
      // the wire, its insulation, the ring electrode and the screw at the tip
      G.duct(LEAD, 11, {wall: '#cbd2d8', lum: '#6d747c', wt: 3});
      { const r = G.along(LEAD, .86); c.fillStyle = '#9aa2aa'; c.strokeStyle = '#e8eef4'; c.lineWidth = 1.5;
        c.save(); c.translate(r[0], r[1]); c.rotate(Math.atan2(TIP[1] - r[1], TIP[0] - r[0])); c.beginPath(); c.roundRect(-11, -12, 22, 24, 5); c.fill(); c.stroke(); c.restore(); }
      { const a0 = sept ? Math.PI : Math.PI / 2; c.save(); c.translate(TIP[0], TIP[1]); c.rotate(a0);
        c.strokeStyle = '#e4e9ee'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 36; i++) { const u = i / 36, x = u * 30, y = Math.sin(u * T * 2.4) * 9; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
      // the pulse: a small glow at the tip, which either reaches the muscle or fades in the blood
      { const ph = (G.t * (n >= 4 ? 70 : 60) / 60) % 1, k = cl(1 - ph * 5);
        if (k > .02) { if (onWall) { G.glow(TIP[0], TIP[1] + (sept ? 0 : 14), 40 + k * 26, '#ffe9a0', .5 * k); }
          else { G.glow(TIP[0], TIP[1], 30 + (1 - k) * 70, '#ffe9a0', .34 * k * k); } } }
      if (sept) { c.strokeStyle = 'rgba(240,226,200,.85)'; c.lineWidth = 3; c.beginPath(); c.ellipse(TIP[0] - 16, TIP[1], 26, 21, 0, 0, T); c.stroke();
        G.label(TIP[0] - 16, TIP[1] - 22, 'A ring of healing tissue is already forming', 340, 150, {fs: 14, col: '#f0e2c8'}); }
      G.label2(470, 520, 'Muscle of the ventricle', 430, 584, {fs: 14, col: '#ffc9bb'});
      G.label2(60, 180, 'The septum', 96, 140, {fs: 14, col: '#ffc9bb'});
      G.label2(540, 40, 'The wire, down from the tricuspid valve', 430, 26, {fs: 14, col: '#cbd2d8'});
      if (n === 0) G.label(TIP[0], TIP[1] + 14, 'The screw turned into the muscle', 150, 520, {fs: 14, col: '#e4e9ee'});
      if (n === 1) { G.label(TIP[0], TIP[1], out > .5 ? 'The tip is out, and drifting back to the valve' : 'The slack loop is pulled straight', 150, 140, {fs: 14, col: '#ffcf8a'});
        if (out > .2) G.arrow(TIP[0] + 16, TIP[1] + 40, TIP[0] + 30, TIP[1] - 10, G.rgba('#ffcf8a', .9), 4); }
      if (n === 2) { G.label(TIP[0], TIP[1] + 10, 'The pulse spreads out in the blood', 140, 180, {fs: 14, col: '#ffcf8a'});
        G.label(300, 500, 'The cells of the wall stay at rest', 210, 584, {fs: 14, col: '#c8bfb4'}); }
      if (n === 4) G.label(TIP[0], TIP[1] + 14, '7.5 V: strong enough to reach the wall', 150, 520, {fs: 14, col: '#5fe08a'});
      if (n === 5) G.label(TIP[0] - 6, TIP[1] + 26, 'The screw, now in the septum', 120, 430, {fs: 14, col: '#e4e9ee'});
      gauge(n === 0 ? .7 : n === 1 ? lp(.7, 4.5, out) : n === 5 ? .8 : 4.5, n === 4 ? 7.5 : 3.5); }

    // ---------------------------------------------------------------- step 3: the membrane of a cell near the tip
    if (n === 3) { const Y = 300, X0 = 40, X1 = 570, CH = [[110, 'open'], [190, 'k'], [268, 'flec'], [346, 'open'], [424, 'k'], [502, 'flec']];
      c.fillStyle = '#241a2c'; c.fillRect(0, 0, 610, Y); c.fillStyle = '#2e1a22'; c.fillRect(0, Y, 610, 600 - Y);
      c.save(); c.globalAlpha = .5; for (let i = 0; i < 22; i++) { c.strokeStyle = i % 2 ? 'rgba(120,40,54,.6)' : 'rgba(240,180,170,.12)'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(-10 + i * 30, Y + 40); c.lineTo(-10 + i * 30 + 14, 600); c.stroke(); } c.restore();
      if (!G.narrow) { G.text(30, 110, 'OUTSIDE THE CELL', {fs: 13, col: '#9fb3c2', al: 'left', raw: 1});
        G.text(30, 560, 'INSIDE THE CELL', {fs: 13, col: '#9fb3c2', al: 'left', raw: 1}); }
      for (const sd of [-1, 1]) { const yy = Y + sd * 15;
        for (let x = X0; x <= X1; x += 9) { if (CH.some(g => Math.abs(x - g[0]) < 26)) continue;
          c.strokeStyle = 'rgba(206,176,128,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x - 2, yy - sd * 12); c.stroke();
          c.fillStyle = '#e9d5ad'; c.beginPath(); c.arc(x, yy, 4, 0, T); c.fill(); } }
      for (let i = 0; i < 14; i++) { const x = 30 + ((i * 53 + G.t * 6) % 560), y = 146 + hash(i) * 92; G.dot(x, y, 11, KC, 9); G.text(x, y + 4, 'K', {fs: 12, col: '#14101c', raw: 1}); }
      for (let i = 0; i < 8; i++) { const x = 40 + ((i * 87 + G.t * 9) % 540); G.dot(x, 200 + hash(i + 4) * 56, 10, NAC, 8); G.text(x, 204 + hash(i + 4) * 56, 'Na', {fs: 11, col: '#0c1824', raw: 1}); }
      for (const [x, kind] of CH) { const open = kind === 'open' ? (G.t * 1.2 + x) % 1 < .4 : false;
        c.fillStyle = kind === 'open' ? '#6fbcf0' : '#4a6880'; c.strokeStyle = '#d8ecff'; c.lineWidth = 2;
        for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(x + sd * (open ? 20 : 11) - 8, Y - 30, 16, 60, 6); c.fill(); c.stroke(); }
        if (kind === 'k') { G.dot(x, Y - 44, 12, KC, 10); G.text(x, Y - 40, 'K', {fs: 12, col: '#14101c', raw: 1});
          c.strokeStyle = G.rgba('#c89cff', .9); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, Y + 34); c.lineTo(x + 20, Y + 34); c.stroke(); }
        if (kind === 'flec') { c.fillStyle = '#ffb03a'; c.strokeStyle = '#fff0c8'; c.lineWidth = 1.8; G.blobPath(x, Y + 6, 13, 16, x, .14); c.fill(); c.stroke(); }
        if (open) for (let i = 0; i < 2; i++) { const ph = (G.t * .8 + i / 2 + x) % 1; G.dot(x, lp(Y - 60, Y + 54, ph), 9, NAC, 7, 1 - ph * .3); } }
      G.label(190, Y - 44, 'Potassium 6.0 holds these shut', 80, 120, {fs: 14, col: '#c89cff'});
      G.label(268, Y + 6, 'Flecainide plugs these from the inside', 250, 584, {fs: 14, col: '#ffb03a'});
      G.label(346, Y - 30, 'The few that are still free', 400, 120, {fs: 14, col: '#8fd0ff'});
      // where the cell rests, and where its channels can no longer open
      { const x = 172, w = 260, y = 398, u = .72;
        c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(x, y, w, 16); const bg = c.createLinearGradient(x, 0, x + w, 0);
        bg.addColorStop(0, '#5fe08a'); bg.addColorStop(.55, '#ffb03a'); bg.addColorStop(1, '#ff7a6a'); c.fillStyle = bg; c.fillRect(x, y, w, 16);
        c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.strokeRect(x, y, w, 16);
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x + w * u, y - 9); c.lineTo(x + w * u + 8, y - 20); c.lineTo(x + w * u - 8, y - 20); c.closePath(); c.fill();
        c.fillRect(x + w * u - 2, y - 9, 4, 34);
        G.text(x - 8, y + 13, '-90 mV', {fs: 12, col: '#9fb3c2', al: 'right', raw: 1}); G.text(x + w + 8, y + 13, '-60 mV', {fs: 12, col: '#9fb3c2', al: 'left', raw: 1});
        G.text(x + w * u, y + 46, 'Her cells rest here, held up by potassium 6.0', {fs: 13, col: '#c89cff', w: 300}); }
      G.text(300, 516, 'So the muscle asks for more: the threshold rises', {fs: 17, col: '#ffcf8a', w: 520});
      G.label2(470, Y, 'The membrane of a muscle cell near the tip', 420, 226, {fs: 13, col: '#e9d5ad'});
      gauge(4.5, 3.5); }

    // ---------------------------------------------------------------- the strip
    { const esc = 2.5, pr = 60 / 82, t0 = D.at, el = G.t - D.at;
      if (n === 0 || n === 1 || n >= 4) { const per = n >= 4 ? 60 / 70 : 1, lost = n === 1 ? cl((el - 4) / .1) : 0;
        for (let k = 0; k < 8; k++) { const tt = t0 + (Math.floor(el / per) - k) * per; if (tt <= 0) continue;
          beats.push(lost > .5 && tt > t0 + 4 ? {t: tt, spike: 1, only: .001} : {t: tt, spike: 1, wide: 1}); }
        if (n === 1 && el > 6.5) for (let k = 0; k < 3; k++) { const tt = t0 + 4 + (Math.floor((el - 4) / esc) - k) * esc; if (tt > t0 + 4) beats.push({t: tt, wide: 1}); } }
      else { for (let k = 0; k < 4; k++) { const q = t0 + (Math.floor(el / esc) - k) * esc; if (q <= 0) continue;
          beats.push({t: q, wide: 1}); for (let j = 1; j * 1 < esc - .12; j++) beats.push({t: q + j, spike: 1, only: .001}); } }
      for (let k = 0; k < 14; k++) { const tt = t0 + (Math.floor(el / pr) - k) * pr; if (tt > 0) beats.push({t: tt, only: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 0 ? 'EKG: a spike and a beat, 60 a minute' : n === 1 ? 'EKG: capture, and then none' :
        n === 2 || n === 3 ? 'EKG: spikes with no answer, escape at 24' : n === 4 ? 'EKG: every spike catches, 70 a minute' : 'EKG: 70 a minute, each spike catches'); }

    const rows = n === 0 ? [['Threshold 0.7 V, output 3.5 V', g1], ['60 a minute, every spike catches', g1], ['Margin of five times, on purpose', wt], ['Her own P waves march past at 82', wt]]
      : n === 1 ? [['The tip is out of the wall', rd], ['Threshold 0.7 to 4.5 V', rd], ['Most come loose in the first weeks', am], ['Lead impedance has changed too', wt]]
      : n === 2 ? [['Spikes with no QRS: failure to capture', rd], ['24 a minute, 78/46, drowsy', rd], ['Needs 4.5 V, gets 3.5 V', am], ['Pads on while the device is sorted out', wt]]
      : n === 3 ? [['Potassium 6.0 raises the threshold', am], ['Flecainide raises it as well', am], ['Tip, potassium and drug: one number', rd], ['Treat the potassium, stop the drug', wt]]
      : n === 4 ? [['Output 7.5 V: every spike catches', g1], ['70 a minute, 110/66, awake', g1], ['The battery drains far faster', am], ['A patch: the wire still has to be moved', wt]]
      : [['Threshold 0.8 V, output 3.5 V', g1], ['70 a minute, 110/66', g1], ['The septum is thick and moves less', wt], ['No reaching overhead for six weeks', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'hearsnoise', sim: 'heart', lv: 'Tissue', title: 'A pacemaker that hears the wrong thing', zin: 'myo-ap', zout: 'conduct',
  kw: /oversens|myopotential|subclavian crush|insulation break|magnet.{0,20}pacemaker|pacemaker.{0,20}(noise|pause)/i,
  src: [['Subclavian crush, where a lead is squeezed between the collarbone and the first rib, 1995', P('7659570')],
    ['Going in through the axillary vein instead, further out from the bones, 2016', P('25252042')],
    ['How much muscle signal a unipolar setting hears, and how sensitivity is chosen, 1998', P('9869994')],
    ['What a magnet does to a pacemaker and to a defibrillator, 2025', P('41022207')]],
  steps: [{t: 'Listen, then act', d: '<b>What you see:</b> her pacemaker under the skin below the left collarbone, and its one wire running up into the vein, across the gap between the <b>collarbone and the first rib</b>, and down to the right ventricle. On the right is the clock the device keeps, and the fence it listens over.<br><b>How a demand pacemaker works:</b> after every beat it starts a clock of <b>one second</b> (its lower rate of 60). If a beat of her own arrives before the clock runs out, the clock starts again and nothing is paced. If the clock runs out, it fires. That is why a healthy pacemaker is silent in someone with a good rhythm of their own.<br><b>The fence:</b> the device only counts a signal as a beat if it is bigger than the sensitivity setting, here <b>2 mV</b>. One of her own beats measures about <b>9 mV</b>, well over it.<br><b>Where she is:</b> paced at 60, every spike followed by a wide beat, and her own P waves marching past at their own rate, because she is in complete heart block.'},
    {t: 'The worn coat', d: '<b>What you see:</b> every time she lifts that arm, the collarbone and the first rib close on the wire like a pair of scissors. Nine years of that has rubbed the insulation through.<br><b>The name for it:</b> <b>subclavian crush</b>. It happens when the wire was put in through the vein close to the breastbone, where it has to pass through the narrow gap between the bones and the ligament there. Going in further out, nearer the shoulder, avoids it.<br><b>What it does electrically:</b> the wire is a conductor in a coat. With the coat worn through, current leaks out into the tissue and signals leak in. The device measures that as a fall in <b>lead impedance</b>, here from about <b>620 to 240 ohms</b>.<br><b>What the numbers mean:</b> a sudden drop means the insulation has failed; a sudden rise, often over 2,000 ohms, means the metal itself has broken. Either way the next step is a chest film and a device check, and usually a new lead.'},
    {t: 'The motor and the muscle', d: '<b>What you see:</b> the drill she is holding against her chest, and the big chest muscle under the device working as she presses. Both make electrical noise, and at the worn place it gets into the wire.<br><b>The two sources:</b> <b>myopotentials</b>, the signals of her own chest muscle, which a single-wire device with a unipolar setting picks up easily, and <b>interference</b> from the motor. The signals are small and fast, up to about <b>4 mV</b>.<br><b>Why that is enough:</b> the fence is at 2 mV. Anything above it is counted as a heartbeat, and 4 is above 2. The device cannot tell the shape of a beat from the shape of noise; it only measures size.<br><b>At the bedside:</b> this is why the test is to have her use the tool, or to press her hands together hard, while the monitor runs. The pauses appear exactly when the muscle works.'},
    {t: 'The clock that never runs out', d: '<b>What you see:</b> each burst of noise crosses the fence, and each time the device says "that was a beat" and sets its clock back to zero. The clock never reaches one second, so <b>no spike is ever sent</b>.<br><b>What is left:</b> nothing from the pacemaker at all, her P waves marching on at 82 because of the complete block, and a slow wide <b>escape</b> beat every two seconds, <b>30</b> a minute, with a pressure of <b>82/48</b>. That is why she faints at the bench and feels fine again on the floor, once the drill is out of her hand.<br><b>What it is not:</b> this is not failure to capture (spikes with no beat after them) and not failure to pace from a flat battery. The clue is <b>pauses with no spikes at all</b> while the rate is far below the set rate.<br><b>What the device check shows:</b> sensed events recorded where there was no beat, at the exact moments the noise came.'},
    {t: 'A magnet on the skin', d: '<b>What you see:</b> a magnet laid on the skin over the device. Inside, a small switch closes, and the device stops listening altogether: no sensing, no inhibition.<br><b>What that gives:</b> <b>asynchronous pacing</b>, called VOO in a single-chamber device: a spike at a fixed rate whatever else is happening. Most pacemakers use a set magnet rate, often <b>85</b> a minute in a device with a good battery, and a lower rate as the battery ages, which is one way the battery is checked.<br><b>Her numbers:</b> 85 a minute, <b>114/66</b>, awake, and the noise no longer matters.<br><b>The risk to know:</b> a spike that lands on a T wave can start a dangerous rhythm. In a heart that is pacemaker dependent and has no rhythm of its own, as hers is, that risk is small and the magnet is the right answer.<br><b>The trap:</b> a magnet over a <b>defibrillator</b> is a different thing entirely. It suspends shock therapy and does <b>not</b> make it pace asynchronously.'},
    {t: 'A new wire, in a better place', d: '<b>What you see:</b> a new wire entering the vein further out, near the shoulder, where no bone can close on it. The old wire is capped and left where it is.<br><b>Why it is left:</b> after nine years a lead is held by scar along the vein wall. Pulling it out is a bigger operation than putting a new one in, so unless it is infected it is capped and abandoned.<br><b>Her numbers:</b> the fence back at 2 mV with a clean wire, paced at <b>70</b>, <b>118/70</b>.<br><b>The other way to fix it:</b> reprogramming the device to be <b>less sensitive</b>, so that a 4 mV signal no longer counts as a beat, and switching a unipolar setting to bipolar, which hears much less muscle. That can be done in the clinic in minutes and is often the first move. It does not mend the wire, and a wire with a broken coat will go on getting worse.<br><b>What she is told:</b> the workshop is fine; the device is not harmed by the tools, it is the worn wire that let their noise in.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [];
    G.bg('#1a1218', '#05060a');
    const pinch = n === 1 ? .5 + .5 * Math.sin(since * 1.5) : n >= 2 && n <= 4 ? .45 + .25 * Math.sin(G.t * 2.4) : 0,
      worn = n >= 1 ? 1 : 0, noisy = n === 2 || n === 3 || n === 4, mag = n === 4 ? cl((since - .8) / 1) : 0, fresh = n === 5;
    // ---- the chest: skin, the big chest muscle, the two bones and the vein between them
    c.fillStyle = '#2a1a1e'; c.fillRect(0, 0, 610, 600);
    c.save(); c.globalAlpha = n === 2 ? .85 : .4;   // the big chest muscle, working when she presses
    const push = n === 2 ? .5 + .5 * Math.sin(G.t * 3.4) : 0;
    for (let i = 0; i < 16; i++) { const y = 300 + i * 20; c.strokeStyle = G.mix('#8e4450', '#d06a68', push * (i % 3 ? .4 : .8));
      c.lineWidth = 7 + (i % 3) * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(170, y - 30 - push * 8, 340, y - 76 - push * 14); c.stroke(); } c.restore();
    const BONE = (pts, w, sh) => { c.save(); c.translate(0, sh); G.duct(pts, w, {wall: '#efe4cc', lum: '#d8c8a8', wt: 3});
      c.restore(); };
    BONE([[112, 176], [180, 158], [252, 154], [318, 160], [360, 176]], 17, pinch * 16);
    BONE([[146, 286], [212, 278], [272, 264], [322, 246], [352, 224]], 15, -pinch * 14);
    // the vein, and the wire inside it
    const VEIN = [[0, 224], [100, 222], [206, 220], [286, 230], [322, 290], [336, 420], [330, 560]];
    G.duct(VEIN, 22, {wall: '#7a86c8', lum: '#2a2f5e', wt: 4});
    // the device under the skin, and the wire from it
    const DEV = [118, 452], LEAD = [[DEV[0] + 34, DEV[1] - 26], [150, 380], [168, 300], [192, 244], [230, 222], [300, 236], [326, 300], [338, 420], [332, 560]];
    G.duct(LEAD, 9, {wall: fresh ? '#8b9198' : '#cbd2d8', lum: fresh ? '#4e545a' : '#6d747c', wt: 3});
    c.fillStyle = '#b8bfc6'; c.strokeStyle = '#eef3f7'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(DEV[0] - 52, DEV[1] - 34, 104, 68, 16); c.fill(); c.stroke();
    const dg = c.createLinearGradient(DEV[0] - 52, 0, DEV[0] + 52, 0); dg.addColorStop(0, 'rgba(255,255,255,.35)'); dg.addColorStop(.5, 'rgba(255,255,255,0)');
    c.fillStyle = dg; c.beginPath(); c.roundRect(DEV[0] - 52, DEV[1] - 34, 104, 68, 16); c.fill();
    c.fillStyle = '#8b939b'; c.beginPath(); c.roundRect(DEV[0] + 16, DEV[1] - 30, 34, 26, 7); c.fill(); c.stroke();
    // the ear: what the device listens with
    { const ex = DEV[0] - 22, ey = DEV[1] + 4; c.strokeStyle = mag > .4 ? '#ff7a6a' : '#3a4048'; c.lineWidth = 3;
      for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(ex, ey, i * 7, -1.1, 1.1); c.stroke(); }
      c.fillStyle = mag > .4 ? '#ff7a6a' : '#3a4048'; c.beginPath(); c.arc(ex - 4, ey, 4, 0, T); c.fill();
      if (mag > .4) { c.strokeStyle = G.rgba('#ff7a6a', mag); c.lineWidth = 4.5; c.beginPath(); c.moveTo(ex - 20, ey - 20); c.lineTo(ex + 24, ey + 20); c.stroke(); } }
    // the worn place, where the bones close on the wire
    const WP = G.along(LEAD, .42);
    if (worn && !fresh) { c.save(); c.strokeStyle = '#ffd37a'; c.lineWidth = 3; c.beginPath(); c.arc(WP[0], WP[1], 17 + pinch * 4, 0, T); c.stroke();
      c.fillStyle = '#e8eef4'; for (let i = 0; i < 3; i++) { const a = -.6 + i * .6; c.beginPath(); c.ellipse(WP[0] + Math.cos(a) * 3, WP[1] + Math.sin(a) * 3, 6, 2.5, a, 0, T); c.fill(); }
      if (noisy) for (let i = 0; i < 5; i++) { const ph = (G.t * .9 + i / 5) % 1, a = i * 1.3 + G.t;
        G.dot(WP[0] + Math.cos(a) * ph * 52, WP[1] + Math.sin(a) * ph * 52, 5, '#ffd37a', 5, 1 - ph); }
      c.restore(); }
    if (fresh) { // the old wire, capped, and a new one that enters the vein further out
      const CAP = G.along(LEAD, .18); c.fillStyle = '#6a7078'; c.strokeStyle = '#cbd2d8'; c.lineWidth = 2;
      c.beginPath(); c.arc(CAP[0], CAP[1], 11, 0, T); c.fill(); c.stroke();
      const NEW = [[DEV[0] + 20, DEV[1] - 34], [110, 370], [86, 300], [82, 252], [104, 228], [206, 226], [292, 240], [324, 304], [340, 430], [334, 560]];
      G.duct(NEW, 9, {wall: '#dfe6ec', lum: '#7d848c', wt: 3});
      G.label(86, 286, 'The new wire goes in further out, clear of the bones', 210, 584, {fs: 14, col: '#dfe6ec'});
      G.label(CAP[0], CAP[1], 'The old wire, capped and left', 30, 406, {fs: 14, col: '#9aa2aa'}); }
    if (n === 2) { // the drill she holds against her chest
      c.save(); c.translate(150, 476); c.rotate(-.5); c.scale(.8, .8);
      c.fillStyle = '#2f3a46'; c.strokeStyle = '#9fb3c2'; c.lineWidth = 2; c.beginPath(); c.roundRect(-46, -26, 92, 52, 12); c.fill(); c.stroke();
      c.fillStyle = '#ffb03a'; c.beginPath(); c.roundRect(-30, 16, 34, 54, 9); c.fill(); c.stroke();
      c.strokeStyle = '#cbd2d8'; c.lineWidth = 6; c.beginPath(); c.moveTo(46, 0); c.lineTo(96, 0); c.stroke();
      c.restore();
      for (let i = 0; i < 3; i++) { const ph = (G.t * 1.6 + i / 3) % 1; c.strokeStyle = G.rgba('#ffd37a', .8 * (1 - ph)); c.lineWidth = 3;
        c.beginPath(); c.arc(168, 444, 26 + ph * 54, -1.6, .3); c.stroke(); }
      G.label2(150, 476, 'The drill, held against her chest', 130, 584, {fs: 14, col: '#cbd2d8'}); }
    if (mag > .3) { // the magnet on the skin over the device
      c.save(); c.globalAlpha = mag; c.translate(DEV[0], DEV[1] - 92); c.fillStyle = '#c0c6cc'; c.strokeStyle = '#eef3f7'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 34, Math.PI, 0); c.lineTo(34, 22); c.lineTo(12, 22); c.lineTo(12, 0); c.arc(0, 0, 12, 0, Math.PI, true); c.lineTo(-12, 22); c.lineTo(-34, 22); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff7a6a'; c.fillRect(-34, 10, 22, 12); c.fillStyle = '#9fd0ff'; c.fillRect(12, 10, 22, 12); c.restore();
      G.label(DEV[0], DEV[1] - 92, 'A magnet on the skin closes a switch inside', 180, 96, {fs: 14, col: '#cbd2d8'}); }
    G.label2(252, 154, 'Collarbone', 190, 96, {fs: 14, col: '#efe4cc'});
    G.label2(240, 272, 'First rib', 120, 330, {fs: 14, col: '#efe4cc'});
    G.label2(DEV[0], DEV[1], 'The pacemaker, nine years old', 40, 560, {fs: 14, col: '#cbd2d8'});
    G.label2(120, 222, 'The vein, and the wire inside it', 60, 112, {fs: 14, col: '#9aa6e0'});
    if (n === 1) { G.label(WP[0], WP[1], 'The coat is rubbed through here', 230, 112, {fs: 14, col: '#ffd37a'});
      G.text(300, 584, 'Impedance ' + Math.round(lp(620, 240, cl((since - 1) / 3))) + ' ohms', {fs: 16, col: '#ff9a8a', w: 300}); }
    if (n === 2) G.label(WP[0], WP[1], 'Noise gets in at the hole', 250, 112, {fs: 14, col: '#ffd37a'});
    if (n === 3) { G.label(WP[0], WP[1], 'Every burst counts as a beat', 240, 112, {fs: 14, col: '#ff9a8a'});
      c.strokeStyle = '#9fb3c2'; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(262, 520); c.lineTo(262, 560); c.stroke();
      c.strokeStyle = '#ff7a6a'; c.lineWidth = 5; c.beginPath(); c.moveTo(244, 522); c.lineTo(280, 558); c.stroke();
      G.label(262, 540, 'Nothing is sent to the heart', 180, 584, {fs: 14, col: '#ff9a8a'}); }

    // ---------------------------------------------------------------- the clock the device keeps
    { const CX = 486, CY = 136, R = 56, per = n === 4 ? 60 / 85 : n === 5 ? 60 / 70 : 1,
        hits = n === 3 ? .26 : 0, el = since, u = hits ? (el % hits) / per : (el % per) / per, fired = !hits && (el % per) < .14;
      c.fillStyle = 'rgba(8,14,20,.9)'; c.strokeStyle = '#9fb3c2'; c.lineWidth = 2.5; c.beginPath(); c.arc(CX, CY, R, 0, T); c.fill(); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * T - Math.PI / 2; c.strokeStyle = 'rgba(159,179,194,.6)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(CX + Math.cos(a) * (R - 9), CY + Math.sin(a) * (R - 9)); c.lineTo(CX + Math.cos(a) * (R - 3), CY + Math.sin(a) * (R - 3)); c.stroke(); }
      c.strokeStyle = G.rgba(hits ? '#ff7a6a' : '#5fe08a', .9); c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.arc(CX, CY, R - 18, -Math.PI / 2, -Math.PI / 2 + cl(u) * T); c.stroke();
      const a2 = -Math.PI / 2 + cl(u) * T; c.strokeStyle = '#e8eef4'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(CX, CY); c.lineTo(CX + Math.cos(a2) * (R - 14), CY + Math.sin(a2) * (R - 14)); c.stroke();
      c.fillStyle = '#e8eef4'; c.beginPath(); c.arc(CX, CY, 5, 0, T); c.fill();
      if (fired) G.glow(CX, CY, 74, '#5fe08a', .4);
      G.text(CX, CY + R + 24, n === 4 ? 'No clock now: a spike every ' + (60 / 85).toFixed(2) + ' s' : hits ? 'Set back to zero, again and again' : 'It waits ' + per.toFixed(2) + ' s, then fires', {fs: 13, col: hits ? '#ff9a8a' : '#cfdbe4', w: 230});
      G.label2(CX, CY - R, 'The clock inside the device', 470, 40, {fs: 13, col: '#9fb3c2'}); }

    // ---------------------------------------------------------------- the fence: how big a signal has to be to count
    { const x = 392, y0 = 498, H = 160, mv = v => y0 - v / 10 * H, fence = 2;
      c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(x, mv(10), 54, H); c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.4; c.strokeRect(x, mv(10), 54, H);
      // her own beat, and the noise that comes in at the worn place
      const own = 9, nz = noisy ? 2.4 + 1.6 * Math.abs(Math.sin(G.t * 6.2)) : 0;
      if (own) { c.fillStyle = '#5fe08a'; c.fillRect(x + 6, mv(own), 18, y0 - mv(own)); }
      if (nz) { c.fillStyle = '#ff7a6a'; c.fillRect(x + 30, mv(nz), 18, y0 - mv(nz)); }
      c.strokeStyle = '#ffd37a'; c.lineWidth = 3; c.setLineDash([8, 5]); c.beginPath(); c.moveTo(x - 10, mv(fence)); c.lineTo(x + 64, mv(fence)); c.stroke(); c.setLineDash([]);
      G.text(x + 64, mv(fence) + 5, 'Fence: 2 mV', {fs: 13, col: '#ffd37a', al: 'left', raw: 1});
      G.text(x + 64, mv(9.2) + 5, 'Her own beat: 9 mV', {fs: 13, col: '#5fe08a', al: 'left', raw: 1});
      if (nz) G.text(x + 64, mv(4.6) + 5, 'Noise: up to 4 mV', {fs: 13, col: '#ff9a8a', al: 'left', raw: 1});
      G.text(x + 27, y0 + 22, 'WHAT IT HEARS', {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(x - 14, mv(10) - 10, 210, H + 44); }

    // ---------------------------------------------------------------- the strip
    { const t0 = D.at, el = G.t - t0, pr = 60 / 82,
        per = n === 3 ? 0 : n === 4 ? 60 / 85 : n === 5 ? 60 / 70 : 1;
      if (per) for (let k = 0; k < 8; k++) { const tt = t0 + (Math.floor(el / per) - k) * per; if (tt > 0) beats.push({t: tt, spike: 1, wide: 1}); }
      else for (let k = 0; k < 4; k++) { const tt = t0 + (Math.floor(el / 2) - k) * 2; if (tt > 0) beats.push({t: tt, wide: 1}); }
      for (let k = 0; k < 14; k++) { const tt = t0 + (Math.floor(el / pr) - k) * pr; if (tt > 0) beats.push({t: tt, only: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 0 ? 'EKG: paced at 60, every spike catches' : n === 1 ? 'EKG: still paced at 60' :
        n === 2 ? 'EKG: noise on the baseline, still paced' : n === 3 ? 'EKG: no spikes at all, escape at 30' :
        n === 4 ? 'EKG: a fixed 85, whatever the noise does' : 'EKG: paced at 70, a clean wire', noisy ? 1 : 0); }

    const rows = n === 0 ? [['Paced at 60, every spike catches', g1], ['It listens one second, then fires', wt], ['Fence 2 mV; her own beat is 9 mV', wt], ['One wire, nine years old', wt]]
      : n === 1 ? [['Lead impedance 620 down to 240 ohms', rd], ['The coat is worn through under the bones', am], ['Worse each time she lifts that arm', am], ['A sudden rise instead would mean a broken wire', wt]]
      : n === 2 ? [['Noise of up to 4 mV gets in', rd], ['The drill and her own chest muscle', am], ['Her own beat is 9 mV, the fence is 2', wt], ['The test: use the tool while the monitor runs', wt]]
      : n === 3 ? [['Pauses with no spikes at all', rd], ['30 a minute, 82/48', rd], ['P waves march at 82', wt], ['Device check: sensed events with no beat', wt]]
      : n === 4 ? [['Magnet on: a fixed 85 a minute', g1], ['114/66, awake, noise or no noise', g1], ['No sensing at all while it is on', am], ['On a defibrillator a magnet stops shocks instead', wt]]
      : [['New wire: 70 a minute, 118/70', g1], ['It enters the vein clear of the bones', wt], ['The old wire is capped and left', wt], ['Less sensitive programming is the other fix', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'missedbeat', sim: 'heart', lv: 'Tissue', title: 'A pacemaker that misses his own beats', zin: 'myo-ap', zout: 'conduct',
  kw: /undersens|fail.{0,14}to sense|sensitivity.{0,24}mV|R.?on.?T|spike.{0,20}T wave/i,
  src: [['How a sensing failure is recognized and what causes it, 1993', P('8379604')],
    ['How much the signal at a ventricular lead varies from beat to beat, 1993', P('8354808')],
    ['The vulnerable part of the T wave, measured in people at implant, 1995', P('7586357')],
    ['A pacing spike on the T wave starting ventricular fibrillation, 2016', P('29497660')]],
  steps: [{t: 'What it listens for', d: '<b>What you see:</b> his pacemaker cut open on the left, and its one wire running down to the tip, screwed into the wall of his right ventricle. Each of his own beats sweeps along that wall, passes the tip and makes a signal there of <b>11 mV</b>.<br><b>The fence:</b> the device counts a signal as a beat only if it is taller than the <b>sensitivity setting, 2.8 mV</b>. Think of that number as the height of a fence.<br><b>The clock:</b> every beat it hears sets the clock back to zero. The clock is set for one second, which is 60 a minute. His own beats come every 0.83 s, so the clock never runs out and <b>no spike is ever sent</b>. A pacemaker that is working properly mostly sits and watches.'},
    {t: 'Two weeks ago', d: '<b>What you see:</b> the muscle right around the tip turning pale. Two weeks ago he had a heart attack, and the part of the wall the tip sits in died. Dead muscle makes no electrical signal of its own, and it blocks some of what passes through it.<br><b>What changed:</b> the same beat that made <b>11 mV</b> at the tip now makes <b>2.4 mV</b>. The wire has not moved a millimeter, the chest X-ray is normal, and the impedance is unchanged.<br><b>Why this matters:</b> the fence was set when his signal was tall. Nobody moved the fence, but the thing it has to clear has shrunk.'},
    {t: 'Under the fence', d: '<b>What you see:</b> his beat reaching the device as <b>2.4 mV</b>, under the <b>2.8 mV</b> fence. The device hears nothing at all, so the clock is never set back.<br><b>What follows:</b> the clock runs out at one second and a spike goes out, <b>60 a minute, while his own heart is beating 72</b>. The two rates drift past each other, so the spikes march through his rhythm and land in a different place each time.<br><b>The name for it:</b> <b>undersensing</b>, or failure to sense. On the strip you see spikes that come too soon after his own beats, where a pacemaker that could hear him would have stayed quiet.'},
    {t: 'Where the spike lands', d: '<b>What you see:</b> one of his own beats stretched out in time, and a spike sliding across it.<br><b>Inside his own QRS:</b> nothing happens. Those cells are firing already.<br><b>Up to about 0.4 s after it:</b> still nothing. The muscle is in its refractory period, which is to say the cells have fired and cannot fire again yet, however hard they are pushed. The spike is drawn on the strip with no beat after it.<br><b>Later than 0.4 s:</b> the muscle is ready, and the spike starts an extra beat. It starts in the wall of the ventricle instead of the normal wiring, so it is <b>wide</b>, and it comes early. That is what he feels as the fluttering, and that is what his smartwatch called irregular.'},
    {t: 'The one dangerous moment', d: '<b>What you see:</b> the same beat, with the last part of the <b>T wave</b> marked. In that short window the muscle is halfway back: some cells have recovered and can fire, the ones beside them have not.<br><b>Why that is dangerous:</b> a beat started in a patchy muscle can run in circles instead of sweeping across once. A spike landing there can start <b>ventricular tachycardia or ventricular fibrillation</b>. This is what <b>R on T</b> means.<br><b>Being fair about the risk:</b> it is uncommon at the low outputs modern pacemakers use, and <b>it has not happened to him</b>. It is the reason his undersensing is fixed the same day rather than watched, and the reason the pads stay on him until it is fixed.'},
    {t: 'A lower fence', d: '<b>What you see:</b> the sensitivity changed from <b>2.8 mV to 1.0 mV</b> at the device check. The bar for the fence drops while his own beat stays the same height.<br><b>The confusing part:</b> a <b>lower number means a lower fence, so the device hears more</b>. More sensitive is a smaller number. It catches people out every time.<br><b>What follows:</b> his 2.4 mV beat now clears 1.0 mV easily. Every beat sets the clock back to zero, the clock never runs out, and the device goes quiet. He is in his own rhythm at <b>72, 124/74</b>, and the pacemaker only steps in if he drops below 60.<br><b>The cost of a low fence:</b> it can begin to hear things that are not beats, which is the opposite problem, oversensing. That is why the fence is set low enough to hear him with room to spare, and no lower.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [];
    G.bg(n === 3 || n === 4 ? '#15121c' : '#1a0f14', '#05060a');
    const timing = n === 3 || n === 4, grow = n === 1 ? cl((since - .8) / 2.2) : 1,
      sig = n === 0 ? 11 : n === 1 ? lp(11, 2.4, grow) : 2.4,
      fence = n === 5 ? lp(2.8, 1, cl((since - .8) / 2)) : 2.8, heard = sig > fence,
      own = 60 / 72, el = G.t - D.at;

    if (!timing) {
      // ---- the chamber, the wall of the right ventricle, and the wire in it
      c.fillStyle = '#3a0c14'; c.fillRect(0, 0, 610, 600);
      for (let i = 0; i < 15; i++) { const u = (G.t * .05 + i / 15) % 1, x = 16 + u * 580;
        G.rbc(x, x > 350 ? 64 + hash(i) * 280 : 290 + hash(i) * 66, 11, i, '#8e1a22', .7); }
      const WALL = [[0, 436], [110, 414], [230, 386], [340, 378], [460, 390], [610, 412]],
        wy = x => { for (let i = 1; i < WALL.length; i++) if (x <= WALL[i][0]) return lp(WALL[i - 1][1], WALL[i][1], (x - WALL[i - 1][0]) / (WALL[i][0] - WALL[i - 1][0])); return 412; };
      c.beginPath(); c.moveTo(0, 600); for (const p of WALL) c.lineTo(p[0], p[1]); c.lineTo(610, 600); c.closePath();
      const wg = c.createLinearGradient(0, 370, 0, 600); wg.addColorStop(0, '#b4505a'); wg.addColorStop(1, '#6e1c28'); c.fillStyle = wg; c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 70; i++) { const x = hash(i) * 630, y = 384 + hash(i + 5) * 220, a = .1 + hash(i + 2) * .3;
        c.strokeStyle = i % 3 ? 'rgba(96,20,32,.5)' : 'rgba(240,170,158,.2)'; c.lineWidth = 5 + hash(i + 1) * 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 46, y + Math.sin(a) * 46); c.stroke(); }
      if (n >= 1) { c.save(); c.fillStyle = G.rgba('#b9ab92', .8 * grow); G.blobPath(332, 454, 136 * grow, 62 * grow, 4, .2); c.fill();
        c.strokeStyle = G.rgba('#8e8470', .85 * grow); c.lineWidth = 2; c.stroke(); c.clip();
        for (let i = 0; i < 26; i++) { const x = 196 + hash(i) * 272, y = 396 + hash(i + 9) * 116;
          c.strokeStyle = G.rgba(i % 2 ? '#8e8470' : '#d8cdb8', .55 * grow); c.lineWidth = 2 + hash(i + 4) * 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34 + hash(i + 2) * 22, y + 8 - hash(i + 5) * 16); c.stroke(); } c.restore(); }
      c.restore();
      // his own beat sweeping along the wall, and the cells it lights
      const ph = (el % own) / own, front = -70 + ph * 760;
      for (let i = 0; i < 21; i++) { const x = 18 + i * 28, y = wy(x) + 28, d = x - front,
          lit = d < 0 && d > -90 ? cl(1 - Math.abs(d + 45) / 45) : 0, scar = n >= 1 && Math.abs(x - 332) < 132 * grow;
        c.save(); c.translate(x, y); c.fillStyle = scar ? '#c6baa2' : G.mix('#a04a54', '#ff9a8a', lit);
        c.strokeStyle = 'rgba(28,10,14,.6)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-12, -15, 24, 30, 8); c.fill(); c.stroke(); c.restore(); }
      if (front > 0 && front < 610) G.glow(front, wy(cl(front, 2, 608)) + 28, 44, '#ff9a8a', .22);
      // the wire, its tip screwed into the wall, and the signal travelling up it
      const TIP = [336, wy(336) + 6], LEAD = [[110, 252], [164, 292], [232, 330], [294, 356], TIP];
      G.duct(LEAD, 9, {wall: '#cbd2d8', lum: '#6d747c', wt: 3});
      c.save(); c.translate(TIP[0], TIP[1]); c.strokeStyle = '#e8eef4'; c.lineWidth = 4.5; c.lineCap = 'round';
      c.beginPath(); for (let i = 0; i < 22; i++) c.lineTo(Math.sin(i * .9) * 10, i * 1.6); c.stroke(); c.restore();
      const dt = (front - TIP[0]) / 760 * own;
      if (dt > 0 && dt < .34) for (const o of [0, .1, .2]) { const q = (dt - o) / .3; if (q > 0 && q < 1) {
        const Pp = G.along(LEAD, 1 - q); G.dot(Pp[0], Pp[1], 3 + sig * .42, heard ? '#5fe08a' : '#ff9a8a', 6, 1 - q * .5); } }
      // the spike the device sends when it has heard nothing
      if (n === 2) { const fu = (el % 1) / .22; if (fu < 1) { const Pp = G.along(LEAD, fu); G.dot(Pp[0], Pp[1], 7, '#ffd76a', 10); }
        const ru = (el % 1) - .22; if (ru > 0 && ru < .5) { c.strokeStyle = G.rgba('#ffd76a', .8 * (1 - ru * 2)); c.lineWidth = 4;
          c.beginPath(); c.arc(TIP[0], TIP[1], 14 + ru * 150, 0, T); c.stroke(); } }
      // ---- inside the pacemaker: the clock it keeps and the fence it listens over
      { const PX = 14, PY = 14, PW = 330, PH = 238, CX = PX + 68, CY = PY + 92, R = 38,
          shown = n === 1 || heard, per = shown ? own : 1, u = (el % per) / 1;
        c.fillStyle = 'rgba(8,14,20,.92)'; c.strokeStyle = '#9fb3c2'; c.lineWidth = 2;
        c.beginPath(); c.roundRect(PX, PY, PW, PH, 18); c.fill(); c.stroke(); G.taken(PX - 6, PY - 6, PW + 12, PH + 14);
        G.text(PX + PW / 2, PY + 26, 'INSIDE THE PACEMAKER', {fs: 13, col: '#9fb3c2', raw: 1});
        c.fillStyle = 'rgba(4,8,12,.9)'; c.strokeStyle = '#9fb3c2'; c.lineWidth = 2; c.beginPath(); c.arc(CX, CY, R, 0, T); c.fill(); c.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * T - Math.PI / 2; c.strokeStyle = 'rgba(159,179,194,.55)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(CX + Math.cos(a) * (R - 8), CY + Math.sin(a) * (R - 8)); c.lineTo(CX + Math.cos(a) * (R - 3), CY + Math.sin(a) * (R - 3)); c.stroke(); }
        c.strokeStyle = G.rgba(shown ? '#5fe08a' : '#ff7a6a', .9); c.lineWidth = 8; c.lineCap = 'round';
        c.beginPath(); c.arc(CX, CY, R - 16, -Math.PI / 2, -Math.PI / 2 + cl(u) * T); c.stroke();
        const a2 = -Math.PI / 2 + cl(u) * T; c.strokeStyle = '#e8eef4'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(CX, CY); c.lineTo(CX + Math.cos(a2) * (R - 12), CY + Math.sin(a2) * (R - 12)); c.stroke();
        c.fillStyle = '#e8eef4'; c.beginPath(); c.arc(CX, CY, 5, 0, T); c.fill();
        if (!shown && (el % 1) < .16) G.glow(CX, CY, 72, '#ffd76a', .4);
        if (!G.narrow) G.text(PX + 224, PY + 84, shown ? 'Every beat he makes resets it' : 'Nothing heard: it runs out and fires', {fs: 14, col: shown ? '#cfdbe4' : '#ff9a8a', w: 196});
        const V = 12, BX = PX + 104, BW = 148;
        for (const [i, row] of [['His beat', sig, heard ? '#5fe08a' : '#ff9a8a'], ['Fence', fence, '#ffd76a']].entries()) {
          const y = PY + 142 + i * 30; c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(BX, y, BW, 16);
          c.fillStyle = row[2]; c.fillRect(BX, y, BW * cl(row[1] / V), 16);
          c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.strokeRect(BX, y, BW, 16);
          G.text(BX - 8, y + 13, row[0], {fs: 13, col: '#cfdbe4', al: 'right', raw: 1});
          G.text(BX + BW + 8, y + 13, row[1].toFixed(1) + ' mV', {fs: 13, col: row[2], al: 'left', raw: 1}); }
        G.text(PX + PW / 2, PY + 214, n === 1 ? 'The same beat now gives 2.4 mV' : heard ? 'Heard: the clock restarts' : 'Not heard: the clock runs on', {fs: 14, col: n === 1 ? am : heard ? g1 : rd, raw: 1}); }
      if (n === 0) G.label(TIP[0], TIP[1], 'The tip, screwed into the wall', 420, 560, {fs: 14, col: '#cbd2d8'});
      if (n === 1) G.label(336, 466, 'The muscle here died two weeks ago', 330, 576, {fs: 14, col: '#e8dcc0'});
      if (n === 2) G.label(TIP[0], TIP[1] - 10, 'A spike every second, wanted or not', 430, 556, {fs: 14, col: '#ffd76a'});
      if (n === 5) G.label(TIP[0], TIP[1], 'The wire and the scar are unchanged', 430, 560, {fs: 14, col: '#cbd2d8'});
    } else {
      // ---- one of his own beats, stretched out, with a spike sliding across it
      const X = t => 40 + t / .8 * 530, Y0 = 272, gs = (t, m, w) => Math.exp(-(((t - m) / w) ** 2));
      c.fillStyle = 'rgba(8,14,20,.85)'; c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.4;
      c.beginPath(); c.roundRect(20, 140, 570, 260, 14); c.fill(); c.stroke();
      G.text(305, 66, n === 4 ? 'The one dangerous moment' : 'Where each spike lands', {fs: 19, col: '#e8eef4', w: 560});
      if (!G.narrow) G.text(305, 104, n === 4 ? 'The same beat of his, with the risky window marked. This is a risk, not something that has happened to him.' : 'One of his own beats, stretched out in time. The spike slides a little later in it each time, because 60 and 72 do not match.', {fs: 14, col: '#9fb3c2', w: 560});
      for (const z of [[.05, .17, 'rgba(120,140,160,.22)', G.narrow ? 'His beat' : 'In his own beat'], [.17, .4, 'rgba(255,122,106,.16)', G.narrow ? 'Asleep' : 'The cells are asleep'], [.4, .8, 'rgba(95,224,138,.14)', G.narrow ? 'Ready' : 'Ready again']]) {
        c.fillStyle = z[2]; c.fillRect(X(z[0]), 156, X(z[1]) - X(z[0]), 200);
        G.text(n === 4 && z[0] === .17 ? (X(.17) + X(.3)) / 2 : (X(z[0]) + X(z[1])) / 2, 318, z[3], {fs: 14, col: '#cfdbe4', w: X(z[1]) - X(z[0]) - 10}); }
      if (n === 4) { c.fillStyle = 'rgba(255,122,106,.3)'; c.fillRect(X(.3), 156, X(.4) - X(.3), 200);
        c.save(); c.setLineDash([6, 4]); c.strokeStyle = '#ff7a6a'; c.lineWidth = 2; c.strokeRect(X(.3), 156, X(.4) - X(.3), 200); c.restore(); }
      G.wave(40, Y0, 530, 104, u => { const t = u * .8; return -.16 * gs(t, .072, .011) + gs(t, .1, .015) - .3 * gs(t, .132, .018) + .3 * gs(t, .33, .052); }, '#5fe08a', 3);
      for (let i = 0; i <= 4; i++) { const t = i * .2; c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(X(t), 356); c.lineTo(X(t), 364); c.stroke();
        G.text(X(t), 382, i ? t.toFixed(1) + ' s' : '0', {fs: 13, col: '#9fb3c2', raw: 1}); }
      const mt = n === 3 ? .04 + ((since * .14) % 1) * .74 : .35 + .012 * Math.sin(G.t * 2), out = mt < .17 ? 0 : mt < .4 ? 1 : 2;
      c.save(); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,215,106,.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X(mt), 156); c.lineTo(X(mt), 356); c.stroke(); c.restore();
      c.strokeStyle = '#ffd76a'; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(X(mt), Y0); c.lineTo(X(mt), Y0 - 58); c.stroke();
      G.text(X(mt), Y0 - 68, 'SPIKE', {fs: 12, col: '#ffd76a', raw: 1});
      G.text(cl(X(mt), 160, 460), 428, n === 4 ? (G.narrow ? 'A spike here can start a run' : 'A spike in this window is the one that can start a run') : (G.narrow ? ['In his own beat: nothing', 'The cells cannot answer yet: nothing', 'The muscle is ready: a wide beat'][out] : ['It lands inside his own beat: nothing happens', 'The cells have fired and cannot answer yet: nothing happens', 'The muscle is ready: the spike starts a wide beat'][out]), {fs: 15, col: n === 4 ? rd : out === 2 ? am : '#9fb3c2', w: 340});
      // the muscle at the tip, and what it does about the spike
      const sp = n === 3 && out === 2 ? (G.t * 1.2) % 1 : -1;
      for (let i = 0; i < 16; i++) { const x = 56 + i * 34, d = Math.abs(i - 8) / 8,
          on = sp >= 0 ? cl(1 - Math.abs(sp - d) * 4) : 0, ready = n === 4 ? hash(i * 3 + 1) : 0;
        c.save(); c.translate(x, 468); c.fillStyle = n === 4 ? (ready > .5 ? '#f09aa4' : '#5e2832') : G.mix('#8e4450', '#ff9a8a', on);
        c.strokeStyle = 'rgba(28,10,14,.6)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-14, -28, 28, 56, 9); c.fill(); c.stroke();
        if (n === 4 && ready > .5) { c.strokeStyle = G.rgba('#ffd76a', .6 + .3 * Math.sin(G.t * 3 + i)); c.lineWidth = 2.5; c.stroke(); } c.restore(); }
      G.text(305, 528, n === 4 ? (G.narrow ? 'Some are ready, some are not' : 'The muscle at the tip: some cells are ready again, the ones beside them are not') : out === 2 ? 'The muscle at the tip answers' : 'The muscle at the tip cannot answer', {fs: 15, col: n === 4 ? am : out === 2 ? am : '#9fb3c2', w: 520});
      if (n === 4) G.text(305, 566, G.narrow ? 'R on T: it can start VT or VF. Not seen in him.' : 'A beat started in a patchy muscle can run in circles: VT or VF. It has not happened to him.', {fs: 14, col: rd, w: 520});
    }
    // ---------------------------------------------------------------- the strip
    { const t0 = D.at;
      for (let k = 0; k < 14; k++) { const tt = t0 + (Math.floor(el / own) - k) * own; if (tt > 0) beats.push({t: tt, p: 1}); }
      if (n >= 2 && n <= 4) for (let k = 0; k < 10; k++) { const tt = t0 + (Math.floor(el / 1) - k) * 1;
        if (tt > 0) beats.push(((tt - t0) % own) > .4 ? {t: tt, spike: 1, wide: 1} : {t: tt, spike: 1, only: .001}); }
      G.ecg(620, 44, 356, 180, beats, n === 0 ? 'EKG: his own beats at 72, no spikes' : n === 1 ? 'EKG: two weeks ago, still his own 72' :
        n === 2 ? 'EKG: spikes at 60 marching through his beats' : n === 3 ? 'EKG: most spikes do nothing, one starts a wide beat' :
        n === 4 ? 'EKG: the same strip, with the risk marked' : 'EKG: silent again, his own beats at 72'); }
    const rows = n === 0 ? [['His own beat at the tip: 11 mV', g1], ['Fence 2.8 mV: every beat is heard', g1], ['The clock never reaches one second', wt], ['72 a minute, 124/74', wt]]
      : n === 1 ? [['A heart attack two weeks ago', am], ['Dead muscle at the tip makes no signal', am], ['The same beat now gives 2.4 mV', rd], ['The wire has not moved: the signal shrank', wt]]
      : n === 2 ? [['2.4 mV under a 2.8 mV fence', rd], ['Nothing heard, so the clock runs out', rd], ['Spikes at 60 while he beats 72', rd], ['Undersensing, not failure to capture', wt]]
      : n === 3 ? [['Where the spike lands decides', am], ['In his beat, or up to 0.4 s after: nothing', wt], ['Later than 0.4 s: a wide extra beat', am], ['That is the fluttering he feels', wt]]
      : n === 4 ? [['The risk: a spike on the T wave', rd], ['Some cells ready, some not yet', am], ['R on T can start VT or VF', rd], ['Not seen in him: pads on until it is fixed', wt]]
      : [['Sensitivity 2.8 mV down to 1.0 mV', g1], ['His 2.4 mV beat now clears it', g1], ['Silent again: 72 a minute, 124/74', g1], ['Lower number, lower fence, hears more', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'throughwall', sim: 'heart', lv: 'Tissue', title: 'A pacing wire that went through the wall', zin: 'myo-ap', zout: 'conduct',
  kw: /perforat|through the wall|tamponade.{0,24}(lead|pacemaker)|hiccup|diaphragm.{0,20}(twitch|stimul)/i,
  src: [['How a lead works its way through the wall, how it is found and what is done, 2026', P('41695519')],
    ['Measuring the wall of the right ventricle: it is a few millimeters thick, 1977', P('872322')],
    ['Filling of both ventricles while the sac is full of blood, 1991', P('2019079')],
    ['Pulsus paradoxus: why the pressure falls on breathing in, 2018', P('29873194')]],
  steps: [{t: 'Yesterday, at the end of the operation', d: '<b>What you see:</b> the screw at the tip of her pacing wire, turned into the wall of the right ventricle near the apex. That wall is the thinnest muscle in the heart, <b>about 3 mm</b>, and you can see the septum on the left for comparison: several times thicker.<br><b>Why her wall gives way:</b> she is 83, 5 ft 0 in and 105 lb, and she has taken <b>prednisone 10 mg for two years</b>. Steroids thin the collagen that holds muscle fibers together, so the screw has less to bite on. Small, old, female, on steroids, screw-in lead at the apex: that is the list of people this happens to.<br><b>At the end of the case:</b> <b>0.6 V</b> at the tip was enough to start a beat, which is a good, firm position.'},
    {t: 'Overnight', d: '<b>What you see:</b> the same screw, a little further through the wall with each beat. The heart moves about 100,000 times a day, and the stiff wire does not move with it.<br><b>Where it is now:</b> the CT this morning shows the tip <b>6 mm beyond the wall</b>, in the sac around the heart. The X-ray shows it outside the heart shadow.<br><b>The bleeding:</b> blood <b>seeps</b> along the wire through the small tunnel. It does not spray: the hole is the width of the wire, and the wire is partly plugging it. <b>Apixaban was restarted last night</b>, so it seeps more freely than it would have. Her hemoglobin is 10.4 g/dL this morning and was 12.1 g/dL yesterday.'},
    {t: 'The spike lands outside', d: '<b>What you see:</b> the spike leaving a tip that is no longer in muscle. The muscle it has to reach is now a few millimeters away with blood in between, so it asks for <b>more than 5 V</b> where <b>0.6 V</b> was enough yesterday. Most spikes are followed by no beat at all.<br><b>The hiccups:</b> the diaphragm lies right under the apex of the heart. The spike reaches it easily, and it jumps with every one: <b>60 a minute, in perfect time with the monitor</b>. Hiccups or a twitch you can see in the lower left ribs after a new pacemaker means the tip is where it should not be, until proved otherwise.'},
    {t: 'A tight sac', d: '<b>What you see:</b> <b>1.4 cm</b> of blood between the heart and the sac, and the thin wall of the right ventricle being pressed inward by it.<br><b>Why so little matters:</b> the sac is tough and stretches over weeks, not hours. A slow effusion can reach a liter with no trouble; <b>this one has had one night</b>, so a few hundred milliliters is enough to raise the pressure inside the sac above the pressure inside the right ventricle. The thin-walled right side is squeezed first, and it is squeezed in <b>diastole</b>, when it should be filling.<br><b>Her numbers:</b> <b>92/66</b>, neck veins full, a scratchy rub, and the top number falls <b>16 mmHg</b> when she breathes in, which is the <b>pulsus paradoxus</b>: breathing in pulls more blood into a right side that has nowhere to put it, so it bulges into the left side and the left side sends out less.'},
    {t: 'The blood comes out', d: '<b>What you see:</b> a thin tube into the sac, under the breastbone and guided by ultrasound, and the blood coming out. <b>Fifty milliliters is enough</b> to bring the pressure down, because the sac is on the steep part of its curve: the first few spoonfuls out buy back the most room.<br><b>What changes:</b> the wall springs back, the right ventricle fills again, <b>110/68</b>.<br><b>The wire stays where it is for now:</b> it is sitting in the hole <b>like a cork</b>. Pulling it out at the bedside can turn a seep into a flood, so it is pulled back in the operating room or the lab, with a surgeon standing by and the drain already in.'},
    {t: 'A new home in the septum', d: '<b>What you see:</b> the wire drawn back out of the hole and screwed into the <b>septum</b>, the wall between the two ventricles. It is several times thicker than the free wall and has the right ventricle on one side and the left on the other, so there is nowhere to perforate into.<br><b>The hole:</b> it is the width of the wire, and the muscle closes it by itself. A few people need an operation to close it; most do not.<br><b>Where she is now:</b> paced at <b>70 a minute, 124/70</b>, the drain out once nothing more comes, and a chest X-ray in two views, which is how you see a tip beyond the heart border.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [], el = G.t - D.at;
    G.bg('#1a0f14', '#05060a');
    const sh = (a, b) => G.narrow ? b : a, thru = n >= 1, fixed = n === 5, mv = fixed ? cl((since - .8) / 2.6) : 0,
      fluid = n === 1 ? .34 * cl((since - 1) / 2.6) : n === 2 ? .62 : n === 3 ? 1 : n === 4 ? 1 - .92 * cl((since - 1) / 2.8) : .05,
      WT = 296, WB = 344, bow = fluid * 26, gap = 10 + fluid * 88,
      top = x => WT - bow * Math.sin(cl((x - 104) / 506) * Math.PI), bot = x => WB - bow * Math.sin(cl((x - 104) / 506) * Math.PI),
      work = n === 1 ? cl((since - .6) / 3.2) : thru ? 1 : 0,
      tipY = thru ? lp(326, WB - bow + Math.min(46, (10 + fluid * 88) * .55), work) + (n === 1 ? Math.sin(el * 6) * 1.5 * (1 - work) : 0) : 326,
      hole = fixed ? 1 - cl((mv - .45) / .35) : thru ? 1 : 0, pace = 60 / (fixed ? 70 : 60), kick = n === 2 ? Math.max(0, Math.sin(cl((el % pace) / .2) * Math.PI)) : 0;
    // ---- the chamber, the septum on the left and the thin free wall below
    c.fillStyle = '#2c0810'; c.fillRect(104, 20, 506, 330);
    for (let i = 0; i < 12; i++) { const u = (G.t * .05 + i / 12) % 1; G.rbc(130 + u * 450, 50 + hash(i) * 200, 11, i, '#8e1a22', .7); }
    const band = (x0, x1, fy0, fy1, g0, g1c) => { c.beginPath(); for (let x = x0; x <= x1; x += 12) c.lineTo(x, fy0(x));
      for (let x = x1; x >= x0; x -= 12) c.lineTo(x, fy1(x)); c.closePath();
      const gg = c.createLinearGradient(0, fy0(x1 / 2), 0, fy1(x1 / 2)); gg.addColorStop(0, g0); gg.addColorStop(1, g1c); c.fillStyle = gg; c.fill(); };
    band(104, 610, top, bot, '#d2666e', '#9c3440');
    c.save(); c.beginPath(); for (let x = 104; x <= 610; x += 12) c.lineTo(x, top(x)); for (let x = 610; x >= 104; x -= 12) c.lineTo(x, bot(x)); c.closePath(); c.clip();
    for (let i = 0; i < 34; i++) { const x = 104 + hash(i) * 500, y = top(x) + 8 + hash(i + 3) * 32;
      c.strokeStyle = i % 4 ? 'rgba(96,20,32,.5)' : 'rgba(240,170,158,.22)'; c.lineWidth = 5 + hash(i + 1) * 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y + 3); c.stroke(); }
    if (n === 0) for (let i = 0; i < 20; i++) { const x = 116 + i * 25, y = top(x) + 14 + (i % 3) * 14;   // the collagen between the fibers, thinned by the steroid
      c.strokeStyle = 'rgba(232,220,192,.34)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y + 16); c.stroke(); }
    c.restore();
    c.strokeStyle = '#f0e2c0'; c.lineWidth = 3; c.beginPath(); for (let x = 104; x <= 610; x += 12) c.lineTo(x, bot(x)); c.stroke();
    // the septum: much thicker muscle
    c.fillStyle = '#b44a54'; c.fillRect(0, 20, 104, 552);
    for (let i = 0; i < 26; i++) { const y = 26 + i * 21; c.strokeStyle = i % 4 ? 'rgba(96,20,32,.5)' : 'rgba(240,170,158,.2)';
      c.lineWidth = 6 + hash(i) * 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8 + hash(i + 2) * 30, y); c.lineTo(58 + hash(i + 5) * 40, y + 6); c.stroke(); }
    // ---- the sac, the blood in it, the fat and the diaphragm below
    const SY = x => bot(x) + gap;
    if (fluid > .02) { c.fillStyle = '#5e0c16'; c.beginPath(); for (let x = 104; x <= 610; x += 12) c.lineTo(x, bot(x));
      for (let x = 610; x >= 104; x -= 12) c.lineTo(x, SY(x)); c.closePath(); c.fill();
      for (let i = 0; i < 18; i++) { const x = 120 + hash(i) * 470, y = bot(x) + 10 + hash(i + 4) * (gap - 18); if (gap > 26) G.rbc(x, y, 10, i, '#8e1a22', .8); } }
    band(104, 610, SY, x => SY(x) + 14, '#efe4cc', '#c8b795');
    c.fillStyle = '#dcc488'; c.beginPath(); for (let x = 104; x <= 610; x += 12) c.lineTo(x, SY(x) + 14); for (let x = 610; x >= 104; x -= 12) c.lineTo(x, SY(x) + 26); c.closePath(); c.fill();
    { const dy = SY(340) + 64 - kick * 14; c.fillStyle = G.mix('#9e4a54', '#d86a68', kick * .7); c.fillRect(0, dy, 610, 60);
      for (let i = 0; i < 22; i++) { c.strokeStyle = 'rgba(40,14,18,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i * 29, dy); c.lineTo(i * 29 + 6, dy + 60); c.stroke(); }
      c.strokeStyle = 'rgba(240,226,192,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, dy); c.lineTo(610, dy); c.stroke();
      if (kick > .2) { c.strokeStyle = G.rgba('#ffd76a', kick); c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath();
        c.arc(340, dy + 6, 20 + i * 26 + kick * 14, -2.5, -.6); c.stroke(); } }
      G.label2(150, dy + 30, 'The diaphragm', 120, dy + 52, {fs: 13, col: '#ffd0c4'}); }
    // ---- the wire, its screw, and the tunnel it has made
    const LF = [[252, 0], [276, 74], [300, 148], [322, 222], [336, 282], [340, tipY]],
      LS = [[252, 0], [262, 78], [250, 150], [210, 212], [160, 262], [108, 296]],
      LEAD = LF.map((p, i) => [lp(p[0], LS[i][0], mv), lp(p[1], LS[i][1], mv)]), TIP = LEAD[5];
    if (hole > .1 && !fixed) { c.fillStyle = G.rgba('#4a0e16', hole); c.beginPath(); c.ellipse(340, (top(340) + bot(340)) / 2, 13, 26, 0, 0, T); c.fill(); }
    if (thru && hole > .3 && fluid < .98 && !fixed) for (let i = 0; i < 5; i++) { const u = (G.t * .22 + i / 5) % 1;   // blood seeping along the wire
      G.dot(340 + Math.sin(u * 5 + i) * 8, lp(bot(340) - 6, bot(340) + 42, u), 5, '#c0303a', 6, .85 * (1 - u * .5)); }
    G.duct(LEAD, 9, {wall: '#cbd2d8', lum: '#6d747c', wt: 3});
    c.save(); c.translate(TIP[0], TIP[1]); c.rotate(mv * Math.PI / 2); c.strokeStyle = '#e8eef4'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); for (let i = 0; i < 20; i++) c.lineTo(Math.sin(i * .9) * 9, i * 1.5); c.stroke(); c.restore();
    if (n === 2) { const u = (el % pace) / .22; if (u < 1) { c.strokeStyle = G.rgba('#ffd76a', .9 - u * .6); c.lineWidth = 4;
      c.beginPath(); c.arc(TIP[0], TIP[1] + 6, 10 + u * 90, 0, T); c.stroke(); } }
    if (n === 0 || n === 5) { const u = (el % pace) / .3; if (u < 1) G.glow(TIP[0], TIP[1], 60 * (1 - u * .4), '#ff9a8a', .4 * (1 - u)); }
    // ---- a thin tube takes the blood out
    if (n === 4) { const ty = bot(200) + Math.max(13, gap * .45), TUBE = [[0, ty + 66], [70, ty + 40], [150, ty + 14], [210, ty]];
      G.duct(TUBE, 11, {wall: '#dfe6ec', lum: '#8c939b', wt: 3});
      for (let i = 0; i < 5; i++) { const u = (G.t * .5 + i / 5) % 1, Pp = G.along(TUBE, 1 - u); G.dot(Pp[0], Pp[1], 5, '#c0303a', 6, .9); } }
    // ---- the numbers
    if (n === 0 || n === 2) { const need = n === 0 ? .6 : 5.4, col = n === 0 ? '#5fe08a' : '#ff7a6a';
      c.fillStyle = 'rgba(8,14,20,.9)'; c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(352, 40, 242, 100, 12); c.fill(); c.stroke(); G.taken(346, 34, 254, 112);
      G.text(473, 64, sh('VOLTS TO START A BEAT', 'VOLTS NEEDED'), {fs: 12, col: '#9fb3c2', w: 206});
      c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(368, 76, 210, 18); c.fillStyle = col; c.fillRect(368, 76, 210 * cl(need / 6), 18);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.strokeRect(368, 76, 210, 18);
      G.text(473, 124, n === 0 ? sh('0.6 V: a firm position', '0.6 V') : sh('More than 5 V: most spikes miss', 'More than 5 V'), {fs: 15, col, w: 214}); }
    if (n === 3) { c.fillStyle = 'rgba(8,14,20,.9)'; c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(352, 40, 242, 126, 12); c.fill(); c.stroke(); G.taken(346, 34, 254, 138);
      G.text(473, 62, sh('PRESSURE IN HER ARTERY', 'HER ARTERY'), {fs: 12, col: '#9fb3c2', w: 206});
      const br = u => .5 + .5 * Math.sin((u * 2.2 + G.t * .22) * T);
      G.wave(366, 130, 214, 54, u => { const b = ((u * 3.4 + G.t * .3) % .45) / .45, h = .5 + .5 * (1 - br(u));
        return (b < .5 ? Math.sin(b / .5 * Math.PI) * h : .18 * h); }, '#ff9a8a', 2.5);
      G.text(473, 152, sh('92/66, and the top falls 16 when she breathes in', '92/66, top falls 16 on breathing in'), {fs: 13, col: '#ff9a8a', w: 226}); }
    // ---- labels
    if (n === 0) { G.label(470, (top(470) + bot(470)) / 2, sh('About 3 mm of muscle: the thinnest wall in the heart', 'About 3 mm of muscle'), 420, 230, {fs: 14, col: '#ffd0c4'});
      G.label(52, 150, sh('The septum: several times thicker', 'The septum: thicker'), 210, 126, {fs: 14, col: '#ffd0c4'});
      G.label2(200, 330, sh('Two years of prednisone: thin collagen between the fibers', 'Prednisone: thin collagen'), 300, 566, {fs: 13, col: '#e8dcc0'}); }
    if (n === 1) { G.label(TIP[0], TIP[1], sh('A little further with every beat: 6 mm beyond the wall now', '6 mm beyond the wall now'), 420, 234, {fs: 14, col: '#ff9a8a'});
      G.label(340, bot(340) + 30, sh('Blood seeps along the wire: it does not spray', 'Blood seeps along the wire'), 250, 566, {fs: 14, col: '#ff9a8a'}); }
    if (n === 2) { G.label(TIP[0], TIP[1] + 10, 'The spike lands outside the muscle', 200, 240, {fs: 14, col: '#ffd76a'});
      G.label(340, 520, sh('The diaphragm jumps with every spike: her hiccups, 60 a minute', 'It jumps with every spike: her hiccups'), 300, 566, {fs: 14, col: '#ffd76a'}); }
    if (n === 3) { const x0 = 520; c.strokeStyle = '#e8eef4'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x0, bot(x0)); c.lineTo(x0, SY(x0)); c.moveTo(x0 - 9, bot(x0)); c.lineTo(x0 + 9, bot(x0)); c.moveTo(x0 - 9, SY(x0)); c.lineTo(x0 + 9, SY(x0)); c.stroke();
      G.label(x0, (bot(x0) + SY(x0)) / 2, '1.4 cm of blood', 470, 260, {fs: 14, col: '#e8eef4'});
      G.label(300, top(300) + 6, sh('The thin wall is pressed in while it should be filling', 'Pressed in while it should fill'), 250, 566, {fs: 14, col: '#ff9a8a'}); }
    if (n === 4) { G.label(120, bot(120) + Math.max(16, gap * .5), sh('The drain takes the blood out: 50 mL is enough', 'The drain: 50 mL is enough'), 250, 566, {fs: 14, col: '#dfe6ec'});
      G.label(TIP[0], TIP[1], sh('The wire stays in the hole for now, like a cork', 'Still in the hole, like a cork'), 430, 240, {fs: 14, col: '#ffd76a'}); }
    if (n === 5) { G.label(TIP[0], TIP[1], sh('Screwed into the septum, where the muscle is thick', 'Screwed into the septum'), 330, 210, {fs: 14, col: '#9fe0b0'});
      if (hole < .5) G.label(340, (top(340) + bot(340)) / 2, 'The small hole closes by itself', 420, 566, {fs: 14, col: '#cfdbe4'}); }
    G.label2(180, 140, 'Inside the right ventricle', 230, 60, {fs: 13, col: '#c08090'});
    G.label2(540, SY(540) + 7, 'The sac around the heart', 486, SY(540) + 48, {fs: 13, col: '#e8d8b4'});
    // ---------------------------------------------------------------- the strip
    { const t0 = D.at, sp = fixed ? 60 / 70 : 1;
      for (let k = 0; k < 9; k++) { const tt = t0 + (Math.floor(el / sp) - k) * sp;
        if (tt > 0) beats.push(n === 0 || fixed ? {t: tt, spike: 1, wide: 1} : {t: tt, spike: 1, only: .001}); }
      if (n >= 1 && !fixed) for (let k = 0; k < 9; k++) { const q = 60 / 58, tt = t0 + (Math.floor(el / q) - k) * q; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 0 ? 'EKG: paced at 60, every spike catches' : n === 1 ? 'EKG: spikes that no longer catch' :
        n === 2 ? 'EKG: spikes with no beat, her own at 58' : n === 3 ? 'EKG: her own at 58, pressure 92/66' :
        n === 4 ? 'EKG: unchanged: the wire is still through' : 'EKG: paced at 70 from the septum'); }
    const rows = n === 0 ? [['A pacemaker yesterday for sinus pauses', wt], ['The wall at the apex is about 3 mm', wt], ['0.6 V starts a beat: a firm position', g1], ['83 years, 105 lb, prednisone for two years', am]]
      : n === 1 ? [['The tip is 6 mm beyond the wall', rd], ['It worked through with each beat overnight', am], ['Blood seeps along the wire', wt], ['Apixaban restarted last night; hemoglobin 10.4', am]]
      : n === 2 ? [['More than 5 V now: most spikes miss', rd], ['Hiccups in time with the pacing, 60 a minute', am], ['The diaphragm lies right under the tip', wt], ['Sharp pain, worse with a deep breath', wt]]
      : n === 3 ? [['1.4 cm of blood around the heart', rd], ['92/66, the top falls 16 on breathing in', rd], ['Neck veins full, a scratchy rub', am], ['The sac has had one night, not weeks', wt]]
      : n === 4 ? [['50 mL out and the pressure comes back', g1], ['110/68 after the drain', g1], ['The wire is still plugging the hole', am], ['Never pull it at the bedside', rd]]
      : [['Moved to the septum: 70 a minute, 124/70', g1], ['The hole closes by itself in most people', wt], ['The drain comes out when nothing more drains', wt], ['A chest X-ray in two views after every device', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'devslime', sim: 'heart', lv: 'Cell', title: 'Slime on a pacemaker, and where it goes', zin: 'myo-ap', zout: 'conduct',
  kw: /device.{0,16}infect|pocket infect|biofilm|lead.{0,16}vegetat|extraction.{0,16}lead|pacemaker.{0,20}endocarditis/i,
  src: [['Biofilm grows on an implanted pacing device, shown in an animal model, 2010', P('20963727')],
    ['Why bacteria in a biofilm survive an antibiotic that kills the swimming ones, 2021', P('32013708')],
    ['Device endocarditis over 31 years: vegetations on the leads and what follows, 2013', P('23165147')],
    ['Taking the whole system out through the vein, and what is put back, 2023', P('38023760')]],
  steps: [{t: 'Seven weeks ago, at the battery change', d: '<b>What you see:</b> the pocket under the skin below his left collarbone, opened along the old scar, and the new generator going in. The two wires are eleven years old and stay where they are.<br><b>The few that fall in:</b> a handful of round bacteria in grape-like clusters from his own skin, <b>Staphylococcus aureus</b>, land on the metal. A handful is enough, because of where they land.<br><b>Why there is no defense there:</b> after eleven years the pocket is lined with a shell of scar. Scar has <b>almost no blood vessels</b>, and white cells and antibiotics arrive in the blood. Inside that shell there is very little of either, and the metal itself has no defenses at all.'},
    {t: 'They build a roof', d: '<b>What you see:</b> the surface of the generator, very close. The bacteria stick to it, divide, and wrap themselves in a layer of slime they make themselves. That layer is a <b>biofilm</b>.<br><b>What the slime does:</b> a white cell that arrives cannot get a grip on it and stops at the surface. Antibiotic molecules soak into it slowly and are used up at the top.<br><b>And underneath:</b> the bacteria inside divide slowly, and slow bacteria are hard to kill, because most antibiotics work on cells that are busy building themselves. This is why the skin over the pocket has been red for two weeks through a course of cephalexin, and why his fevers started anyway.'},
    {t: 'Down the wires', d: '<b>What you see:</b> the slime creeping along the two wires, out of the pocket, into the vein and down into the right heart. Where the wire crosses the <b>tricuspid valve</b> it is knocked about with every beat, and that is where things settle.<br><b>What settles:</b> fibrin and platelets from the blood land on the rough surface and build up with the bacteria into a clump. On his echo it measures <b>9 mm</b> and swings with every beat.<br><b>What that makes it:</b> an infection on the inside of the heart, which is <b>endocarditis</b>, not just an infected pocket. His pulse is 84 and there is a soft murmur at the lower left edge of the breastbone, where a leaking tricuspid valve is heard.'},
    {t: 'Crumbs to the lungs', d: '<b>What you see:</b> pieces breaking off the clump. Everything in the right heart goes to the lungs, so they fly through the pulmonary artery and stop where the vessels become too narrow, at the edges of both lungs.<br><b>What they leave:</b> small round spots, several of them, on both sides. They are not ordinary pneumonia: each one is a lump of bacteria that arrived by blood, and one of his has already been eaten hollow in the middle (a <b>cavity</b>).<br><b>Where he is:</b> temperature <b>101.8 °F</b>, pressure <b>104/56</b>, white cells 16,200, and a new cough. His four bottles of blood culture all grew the same Staphylococcus.'},
    {t: 'The antibiotic goes in', d: '<b>What you see:</b> vancomycin in the blood. The bacteria swimming free burst, and the blood cultures turn negative.<br><b>What it does not reach:</b> the ones under the slime on the wires and on the metal. The drug reaches the top of the layer, is used up there, and the slow cells underneath survive it.<br><b>What that means for him:</b> the fever settles and the pressure comes up to <b>108/60</b>, and the infection is not cured. Treating a device infection with antibiotics alone and leaving the hardware in is the way this comes back.'},
    {t: 'All of it comes out', d: '<b>What you see:</b> the generator lifted out and both wires drawn out through the vein. After eleven years a wire is held by scar along the vein wall, so a <b>sheath</b> is passed over it that cuts that scar as it goes. It is done with a surgeon ready, because the vein or the heart can tear.<br><b>Meanwhile:</b> he is in complete heart block and needs a beat, so a temporary wire goes in from the <b>right side of the neck</b>, far away from the infected side, and paces at <b>70 a minute</b>. His pressure is <b>112/64</b>.<br><b>Afterwards:</b> a new permanent device goes on the other side, and not until the blood cultures have been clear for some days.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [], el = G.t - D.at,
      sh = (a, b) => G.narrow ? b : a, GOLD = '#f0c24a', SLM = 'rgba(150,198,170,.3)';
    G.bg(n === 1 ? '#10161a' : '#1a1016', '#05060a');
    const coccus = (x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; for (let i = 0; i < 4; i++) { const an = i * 1.7;
      c.fillStyle = GOLD; c.beginPath(); c.arc(x + Math.cos(an) * r * .8, y + Math.sin(an) * r * .8, r, 0, T); c.fill();
      c.strokeStyle = '#8a6a1a'; c.lineWidth = 1.2; c.stroke(); } c.restore(); };

    if (n === 0) {   // ---- the pocket, opened at the old scar
      c.fillStyle = '#e8b49a'; c.fillRect(0, 40, 610, 56);   // skin
      c.fillStyle = '#c98a72'; c.fillRect(0, 88, 610, 10);
      c.fillStyle = '#e8cf86'; c.fillRect(0, 98, 610, 86);   // fat
      for (let i = 0; i < 34; i++) { c.fillStyle = 'rgba(214,184,96,.8)'; c.beginPath();
        c.arc(14 + hash(i) * 590, 106 + hash(i + 4) * 68, 9 + hash(i + 2) * 8, 0, T); c.fill(); }
      c.fillStyle = '#9e4a54'; c.fillRect(0, 400, 610, 200);   // the chest muscle below
      for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(40,14,18,.4)'; c.lineWidth = 3; c.beginPath();
        c.moveTo(0, 410 + i * 12); c.lineTo(610, 402 + i * 12); c.stroke(); }
      c.fillStyle = '#2a1a1e'; c.beginPath(); c.ellipse(300, 292, 256, 112, 0, 0, T); c.fill();   // the pocket
      c.strokeStyle = '#e8dcc4'; c.lineWidth = 9; c.stroke();
      const drop = cl((since - .4) / 2.4), bx = 300, by = lp(150, 290, drop);   // the new generator going in
      c.save(); c.translate(bx, by); c.fillStyle = '#b8bfc6'; c.strokeStyle = '#eef3f7'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(-118, -52, 236, 104, 20); c.fill(); c.stroke();
      const g2 = c.createLinearGradient(-118, 0, 118, 0); g2.addColorStop(0, 'rgba(255,255,255,.4)'); g2.addColorStop(.6, 'rgba(255,255,255,0)');
      c.fillStyle = g2; c.beginPath(); c.roundRect(-118, -52, 236, 104, 20); c.fill();
      c.fillStyle = '#8b939b'; c.beginPath(); c.roundRect(62, -44, 48, 34, 9); c.fill(); c.stroke(); c.restore();
      for (let i = 0; i < 5; i++) { const u = cl((since - .6 - i * .5) / 2.2); if (u > 0) coccus(196 + i * 54 + Math.sin(i) * 10, lp(70, by + 44 - (i % 2) * 14, u), 5.5, 1); }
      for (const vx of [74, 540]) { G.duct([[vx, 98], [vx + 14, 130], [vx - 6, 164], [vx + 10, 184]], 9, {wall: '#c06a70', lum: '#7a1a24', wt: 2});
        for (let i = 0; i < 2; i++) { const u = (G.t * .22 + i / 2) % 1; G.wbc(vx + Math.sin(u * 6) * 10, 100 + u * 80, 11); } }
      G.label(300, 404, sh('Eleven years of scar around the pocket: almost no vessels', 'Scar: almost no vessels'), 300, 566, {fs: 14, col: '#e8dcc4'});
      G.label(250, 96, sh('Bacteria from his own skin land on the metal', 'From his own skin'), 230, 20, {fs: 14, col: GOLD});
      G.label2(74, 150, 'White cells arrive in the blood, and stop at the shell', 120, 230, {fs: 13, col: '#cfdbe4'});
    } else if (n === 1) {   // ---- the surface of the metal, very close
      const mg = c.createLinearGradient(0, 430, 0, 600); mg.addColorStop(0, '#aeb6bd'); mg.addColorStop(1, '#6e767e');
      c.fillStyle = mg; c.fillRect(0, 430, 610, 170);
      for (let i = 0; i < 40; i++) { c.strokeStyle = i % 2 ? 'rgba(255,255,255,.14)' : 'rgba(40,50,60,.18)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, 436 + i * 4); c.lineTo(610, 436 + i * 4); c.stroke(); }
      G.text(92, 580, 'THE METAL OF THE DEVICE', {fs: 13, col: '#3a4750', raw: 1});
      const grow = cl(since / 5), nb = 4 + Math.round(grow * 16);
      for (let i = 0; i < nb; i++) { const x = 78 + (i % 9) * 52, y = 414 - Math.floor(i / 9) * 30; coccus(x, y, 6, cl((grow * 20 - i) / 2)); }
      if (grow > .1) { c.fillStyle = SLM; c.beginPath(); c.moveTo(60, 430);   // the slime they make, over them
        for (let x = 60; x <= 550; x += 14) c.lineTo(x, 430 - (80 + Math.sin(x * .02 + 1) * 16) * grow);
        c.lineTo(550, 430); c.closePath(); c.fill(); c.strokeStyle = G.rgba('#b8d8c0', .75 * grow); c.lineWidth = 4; c.stroke(); }
      { const u = (G.t * .26) % 1, wy = lp(70, 286, Math.min(1, u * 2.2)); G.wbc(180, wy + (u > .45 ? (u - .45) * 80 : 0), 34);   // a white cell that cannot get in
        if (u > .35 && u < .8) G.text(180, wy - 52, 'no grip on it', {fs: 14, col: '#cfdbe4', raw: 1}); }
      for (let i = 0; i < 9; i++) { const u = (G.t * .22 + i / 9) % 1, x = 300 + (i - 4) * 36, yy = lp(40, 430 - 58 * grow, Math.min(1, u * 1.6));
        G.dot(x + Math.sin(u * 7 + i) * 6, yy, 6, '#7fd0ff', 5, u < .62 ? 1 : .5); }
      G.label(420, 380, sh('Slime: the roof they build over themselves', 'Slime (biofilm)'), 430, 250, {fs: 14, col: '#b8d8c0'});
      G.label(300, 120, sh('Antibiotic soaks in slowly and is used up at the top', 'Antibiotic stops at the top'), 330, 56, {fs: 14, col: '#7fd0ff'});
      G.label2(120, 402, 'Inside, they divide slowly', 90, 340, {fs: 13, col: GOLD});
    } else if (n === 2) {   // ---- down the wires, to the tricuspid valve
      const bt = (el % (60 / 84)) / (60 / 84), open = bt < .45 ? Math.sin(bt / .45 * Math.PI) : 0;
      G.duct([[0, 60], [120, 96], [210, 150], [262, 214]], 46, {wall: '#7a86c8', lum: '#2a2f5e', wt: 4});
      c.fillStyle = '#6e121c'; G.blobPath(300, 272, 132, 92, 3, .1); c.fill(); c.strokeStyle = '#b4505a'; c.lineWidth = 7; c.stroke();
      c.fillStyle = '#5e0c16'; G.blobPath(330, 470, 168, 116, 3, .12); c.fill(); c.strokeStyle = '#b4505a'; c.lineWidth = 8; c.stroke();
      for (let i = 0; i < 10; i++) { const u = (G.t * .1 + i / 10) % 1; G.rbc(lp(120, 340, u) + Math.sin(u * 6 + i) * 20, lp(110, 440, u), 11, i, '#8e1a22', .7); }
      for (const d of [-1, 1]) { c.strokeStyle = '#f0c8b4'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath();   // the tricuspid leaflets
        c.moveTo(300 + d * 26, 350); c.lineTo(300 + d * (34 + open * 70), 350 + 78 - open * 28); c.stroke();
        c.strokeStyle = '#b4505a'; c.lineWidth = 9; c.beginPath(); c.moveTo(300 + d * 26, 350); c.lineTo(300 + d * 132, 338); c.stroke(); }
      const LD = [[36, 36], [150, 116], [232, 196], [276, 300], [300, 366], [326, 468]];
      for (const o of [-9, 9]) { G.duct(LD.map(p => [p[0] + o, p[1]]), 8, {wall: '#cbd2d8', lum: '#6d747c', wt: 2}); }
      const creep = cl((since - .4) / 3.4);
      if (creep > .02) { c.save(); c.strokeStyle = SLM; c.lineWidth = 26; c.lineJoin = c.lineCap = 'round'; c.beginPath();
        for (let u = 0; u <= creep; u += .02) { const Pp = G.along(LD, u); u ? c.lineTo(Pp[0], Pp[1]) : c.moveTo(Pp[0], Pp[1]); } c.stroke(); c.restore(); }
      if (creep > .75) { const V = G.along(LD, .82), sw = Math.sin(el * 4.4) * 9;   // the clump at the valve
        c.save(); c.translate(V[0] + sw, V[1]); c.fillStyle = '#d8c0a8'; G.blobPath(0, 0, 40, 30, 4, .22); c.fill();
        c.strokeStyle = '#a89070'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 9; i++) coccus(-22 + hash(i) * 44, -16 + hash(i + 3) * 32, 3.8, .9);
        for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(232,238,244,.6)'; c.lineWidth = 1.6; c.beginPath();
          c.moveTo(-26 + i * 9, -22); c.lineTo(-20 + i * 9, 22); c.stroke(); } c.restore();
        G.label(V[0], V[1], sh('A clump 9 mm across, swinging with every beat', '9 mm, swinging'), 450, 300, {fs: 14, col: '#e8dcc4'}); }
      G.label(G.along(LD, .4)[0], G.along(LD, .4)[1], sh('Slime creeps along the wires into the heart', 'Slime along the wires'), 180, 560, {fs: 14, col: '#b8d8c0'});
      G.label2(120, 80, 'The vein under the collarbone', 200, 40, {fs: 13, col: '#9aa6e0'});
      G.label2(300, 380, 'The tricuspid valve', 460, 400, {fs: 13, col: '#d8b0a0'});
    } else if (n === 3) {   // ---- crumbs to both lungs
      for (const d of [-1, 1]) { c.fillStyle = 'rgba(210,150,160,.22)'; G.blobPath(300 + d * 168, 250, 140, 200, 3, .1); c.fill();
        c.strokeStyle = 'rgba(232,180,188,.5)'; c.lineWidth = 3; c.stroke(); }
      c.fillStyle = '#5e0c16'; G.blobPath(300, 516, 120, 72, 3, .1); c.fill(); c.strokeStyle = '#b4505a'; c.lineWidth = 6; c.stroke();
      const PA = [[300, 470], [300, 390], [300, 300]], LT = [[300, 300], [230, 260], [170, 240]], RT = [[300, 300], [370, 260], [430, 240]];
      for (const P of [PA, LT, RT]) G.duct(P, 26, {wall: '#8a8ad0', lum: '#32366a', wt: 3});
      for (let i = 0; i < 8; i++) { const u = (G.t * .12 + i / 8) % 1, P = i % 2 ? LT : RT, Pp = u < .5 ? G.along(PA, u * 2) : G.along(P, (u - .5) * 2);
        G.rbc(Pp[0], Pp[1], 10, i, '#8e1a22', .8); }
      const fly = (el * .3 + 0) % 1, side = Math.floor((el * .3) % 2) ? 1 : -1;
      { const Pp = fly < .5 ? G.along(PA, fly * 2) : G.along(side > 0 ? RT : LT, (fly - .5) * 2);
        c.fillStyle = '#d8c0a8'; G.blobPath(Pp[0], Pp[1], 13, 10, 4, .3); c.fill(); for (let i = 0; i < 3; i++) coccus(Pp[0] - 5 + i * 5, Pp[1], 2.6, .9); }
      const SP = [[-1, -90, -60], [-1, -40, 90], [-1, 60, 10], [1, 40, -70], [1, 90, 40], [1, -20, 120]];
      SP.forEach((s, i) => { const x = 300 + s[0] * 168 + s[1], y = 250 + s[2], vis = cl((since - .6 - i * .5) / 1.2);
        if (vis <= 0) return; c.fillStyle = G.rgba('#e8a090', .85 * vis); c.beginPath(); c.arc(x, y, 17, 0, T); c.fill();
        c.strokeStyle = G.rgba('#c07060', vis); c.lineWidth = 2; c.stroke();
        if (i === 4) { c.fillStyle = G.rgba('#1a1016', vis); c.beginPath(); c.arc(x, y, 9, 0, T); c.fill(); } });
      G.label(300 + 168 + 90, 290, sh('One spot has been eaten hollow', 'One is hollow'), 470, 430, {fs: 14, col: '#e8a090'});
      G.label(300, 330, sh('Crumbs break off and fly to both lungs', 'Crumbs fly to the lungs'), 300, 566, {fs: 14, col: '#d8c0a8'});
      G.label2(300, 516, 'The right ventricle', 150, 556, {fs: 13, col: '#c08090'});
    } else if (n === 4) {   // ---- vancomycin in the blood
      c.fillStyle = '#3a0c14'; c.fillRect(0, 60, 610, 480);
      c.strokeStyle = '#b4505a'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 62); c.lineTo(610, 62); c.moveTo(0, 538); c.lineTo(610, 538); c.stroke();
      G.duct([[0, 470], [200, 430], [420, 400], [610, 386]], 30, {wall: '#cbd2d8', lum: '#6d747c', wt: 3});
      for (let i = 0; i < 9; i++) coccus(40 + i * 64, 448 - i * 9 - (i % 2) * 12, 5, 1);
      c.save(); c.strokeStyle = SLM; c.lineWidth = 56; c.lineJoin = c.lineCap = 'round'; c.beginPath();
      c.moveTo(0, 470); c.lineTo(200, 430); c.lineTo(420, 400); c.lineTo(610, 386); c.stroke(); c.restore();
      for (let i = 0; i < 12; i++) { const u = (G.t * .14 + i / 12) % 1; G.rbc(30 + ((i * 97) % 560), 100 + hash(i) * 240 + Math.sin(u * T) * 14, 11, i, '#8e1a22', .6); }
      for (let i = 0; i < 7; i++) { const ph = (el * .5 + i / 7) % 1, x = 56 + i * 80, y = 140 + hash(i) * 180;
        if (ph < .5) coccus(x, y, 5.5, 1);
        else { const b = (ph - .5) * 2; for (let k = 0; k < 6; k++) { const a = k * 1.05;
          G.dot(x + Math.cos(a) * b * 30, y + Math.sin(a) * b * 30, 3.4, GOLD, 4, 1 - b); } } }
      for (let i = 0; i < 14; i++) { const u = (G.t * .2 + i / 14) % 1; G.dot(24 + ((i * 131) % 570), lp(70, 390, u), 6, '#7fd0ff', 5, u > .9 ? .3 : .9); }
      G.label(300, 200, sh('Vancomycin kills the ones swimming free', 'It kills the free ones'), 300, 92, {fs: 14, col: '#7fd0ff'});
      G.label(330, 420, sh('Under the slime on the wire, they go on', 'Under the slime they go on'), 300, 566, {fs: 14, col: GOLD});
    } else {   // ---- everything out, and a wire from the neck
      const out = cl((since - 1.2) / 5);
      c.fillStyle = '#e8b49a'; c.fillRect(0, 40, 610, 48); c.fillStyle = '#e8cf86'; c.fillRect(0, 88, 610, 54);
      c.fillStyle = '#2a1a1e'; c.beginPath(); c.ellipse(170, 196, 150, 76, 0, 0, T); c.fill(); c.strokeStyle = '#e8dcc4'; c.lineWidth = 8; c.stroke();
      const VEIN = [[200, 196], [300, 240], [360, 330], [372, 470]];
      G.duct(VEIN, 40, {wall: '#7a86c8', lum: '#2a2f5e', wt: 4});
      c.fillStyle = '#5e0c16'; G.blobPath(330, 520, 150, 74, 3, .1); c.fill(); c.strokeStyle = '#b4505a'; c.lineWidth = 7; c.stroke();
      { const OLD = [[170, 196], [270, 250], [340, 340], [356, 468]], u = 1 - out * .88;   // the old wires, drawn back
        for (const o of [-8, 8]) { const P = [];
          for (let k = 0; k <= 12; k++) { const q = k / 12 * u, Pp = G.along(OLD, q); P.push([Pp[0] + o, Pp[1]]); }
          if (P.length > 1) G.duct(P, 8, {wall: '#b8bfc6', lum: '#5e656c', wt: 2}); }
        const SHx = G.along(OLD, cl(out * 1.05)); c.save(); c.translate(SHx[0], SHx[1]); c.rotate(.9);   // the sheath that cuts the scar
        c.strokeStyle = '#dfe6ec'; c.lineWidth = 4; c.beginPath(); c.roundRect(-26, -22, 52, 48, 8); c.stroke(); c.restore();
        for (let i = 0; i < 5; i++) { const q = cl(out * 1.05) + .03 + i * .03; if (q > 1) break; const Pp = G.along(OLD, q);
          c.strokeStyle = G.rgba('#e8dcc4', .7); c.lineWidth = 2; c.beginPath(); c.moveTo(Pp[0] - 22, Pp[1] - 6); c.lineTo(Pp[0] + 22, Pp[1] + 6); c.stroke(); } }
      { const bx = lp(170, 146, out), by = lp(196, 66, out); c.save(); c.translate(bx, by); c.rotate(-out * .55);   // the generator, lifted out
        c.fillStyle = '#b8bfc6'; c.strokeStyle = '#eef3f7'; c.lineWidth = 2; c.beginPath(); c.roundRect(-96, -42, 192, 84, 18); c.fill(); c.stroke();
        c.save(); c.globalAlpha = .5; c.fillStyle = SLM; c.beginPath(); c.roundRect(-96, -42, 192, 84, 18); c.fill(); c.restore(); c.restore(); }
      { const NEW = [[596, 16], [562, 112], [516, 216], [458, 332], [406, 446], [358, 514]];   // a clean wire from the right side of the neck
        G.duct(NEW, 26, {wall: '#6a76b0', lum: '#262b52', wt: 3});
        G.duct(NEW, 8, {wall: '#dfe6ec', lum: '#7d848c', wt: 2});
        const u = (el % (60 / 70)) / (60 / 70); if (u < .2) G.glow(358, 516, 70, '#ffd76a', .4 * (1 - u * 5)); }
      G.label(170, 150, sh('The generator and both wires come out', 'The box and wires come out'), 200, 566, {fs: 14, col: '#dfe6ec'});
      G.label(546, 146, sh('A clean wire from the right side of the neck, 70 a minute', 'A clean wire from the neck'), 420, 250, {fs: 14, col: '#9fe0b0'});
      G.label2(300, 300, 'A sheath cuts the scar along the vein', 180, 380, {fs: 13, col: '#e8dcc4'});
    }
    // ---------------------------------------------------------------- the strip
    { const t0 = D.at, per = n === 5 ? 60 / 70 : 60 / 84;
      for (let k = 0; k < 10; k++) { const tt = t0 + (Math.floor(el / per) - k) * per;
        if (tt > 0) beats.push(n === 5 ? {t: tt, spike: 1, wide: 1} : {t: tt, p: 1, spike: 1, wide: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 5 ? 'EKG: the temporary wire, 70 a minute' : n === 3 ? 'EKG: his own P, then a spike, 84 a minute' : 'EKG: P, spike, wide beat, 84 a minute'); }
    const rows = n === 0 ? [['A new generator seven weeks ago', wt], ['Bacteria from his own skin land on it', am], ['The scar shell has almost no vessels', am], ['The old wires stayed in place', wt]]
      : n === 1 ? [['Slime (biofilm) over the bacteria', rd], ['White cells and antibiotic stop at its surface', rd], ['Inside they divide slowly and are hard to kill', am], ['Red skin through a course of cephalexin', wt]]
      : n === 2 ? [['9 mm clump on the wire at the valve', rd], ['It swings with every beat: 84 a minute', wt], ['Fibrin and platelets settle on the slime', wt], ['Now it is endocarditis, not only a pocket', am]]
      : n === 3 ? [['Spots at the edges of both lungs', rd], ['One has been eaten hollow', rd], ['101.8 °F, 104/56, white cells 16,200', rd], ['Four bottles of four grew the same germ', am]]
      : n === 4 ? [['The ones swimming free are killed', g1], ['The ones in the slime survive', rd], ['108/60, the fever settles', g1], ['Antibiotics alone with the hardware in: it returns', am]]
      : [['Generator and both wires out', g1], ['A temporary wire from the right side of the neck', g1], ['70 a minute, 112/64', g1], ['A new device later, on the other side', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});
S.push({id: 'coldheart', sim: 'heart', lv: 'Cell', title: 'A heart in the cold, and the J wave', zin: 'myo-ap', zout: 'conduct',
  kw: /hypotherm|osborn|J wave|cold.{0,20}(heart|exposure)|rewarm/i,
  src: [['Accidental hypothermia: the stages, the slow heart and rewarming (NEJM 2012)', P('23150960')],
    ['Cellular basis for the electrocardiographic J wave (Circulation 1996)', P('8548912')],
    ['Cooling the outer layer deepens the notch (dog hearts, 2004)', P('15333091')],
    ['Fatal accidental hypothermia and alcohol (1984)', P('6497949')],
    ['Out-of-hospital treatment of accidental hypothermia, 2019 update', P('31740369')]],
  steps: [{t: 'A cold night on a bench', d: '<b>What you see:</b> a man lying still in wet clothes in freezing rain. Heat leaves him four ways at once: into the cold air, into the wet bench, by the wind carrying warm air off his skin, and by water taking heat out of wet cloth far faster than dry cloth would.<br><b>Why he does not get up:</b> his blood alcohol is <b>210 mg/dL</b>. Alcohol keeps the small vessels of the skin open, so more warm blood runs where the heat is lost, and it keeps him asleep while it happens. That is why this is an illness of alcohol and homelessness more often than of mountains.<br><b>Where it starts:</b> <b>98.6 °F</b> falling through <b>95 °F</b>, which is where the word hypothermia begins.'},
    {t: 'Shivering, and then none', d: '<b>What you see:</b> his muscles shivering. Shivering is the body making heat the only quick way it can, by working the muscles without moving the joints, and it can make several times the heat of a body at rest.<br><b>What it costs:</b> sugar. His glucose is <b>54 mg/dL</b>: hours of shivering on an empty stomach, with alcohol blocking the liver from making more.<br><b>Where it stops:</b> below about <b>86 °F</b> the shivering stops altogether. The muscles are too cold to work and the part of the brain that orders it has slowed down. After that he makes almost no heat of his own, and he can only get colder. A person found cold and <b>not</b> shivering is colder than one who is.'},
    {t: 'One heart cell in the cold', d: '<b>What you see:</b> the wall of a single heart cell, with the gates that let sodium, calcium and potassium through. Every one of them opens and shuts more slowly in the cold, because they are proteins that bend to work, and bending is slower when it is cold.<br><b>What follows:</b> the sinus node fires more slowly, and every step of the wiring takes longer. His pulse has come down <b>90, then 60, then 38</b>. On the strip the <b>PR is 0.24 s</b>, the QRS is wide and the <b>QT is long</b>.<br><b>Leave it alone:</b> this slow beat is the right beat for that temperature. It is not a block to be paced or a rhythm to be pushed with atropine; it comes back as he warms.'},
    {t: 'Where the J wave comes from', d: '<b>What you see:</b> the wall of the left ventricle, cut open, with the <b>outer layer</b> and the <b>inner layer</b> drawn separately, and the electrical beat of each one beside it.<br><b>The difference:</b> the outer layer has more of a particular potassium gate that snaps open the instant the cell fires, so its beat has a deep <b>notch</b> just after the spike. The inner layer has fewer of them and almost no notch. The cold makes that notch deeper.<br><b>What the EKG draws:</b> the EKG does not draw either one. It draws the <b>difference between them</b>, and for the moment of that notch the difference is a hump right after the QRS: the <b>J wave</b>, also called the <b>Osborn wave</b>. It is tallest in V3 to V6 and the inferior leads, and it grows as the temperature falls.'},
    {t: 'Why he is moved gently', d: '<b>What you see:</b> cells that have recovered beside cells that are still asleep. At this temperature they no longer recover together, and the difference between neighbors is wide.<br><b>Why that matters:</b> a wave arriving in a patchy muscle can be stopped in one direction and let through in another, and a wave like that can turn and <b>run in circles</b>, which is ventricular fibrillation. At this temperature it is very hard to stop: the drugs work poorly and a shock often will not hold until the core is warmer.<br><b>What sets it off:</b> a jolt. Rough lifting, a hard bump, sitting him up quickly. That is the reason his wet clothes were cut away rather than pulled off and he is kept flat and still.<br><b>Being fair about the risk:</b> it has <b>not</b> happened to him. This is why he is handled the way he is.'},
    {t: 'Warming him back', d: '<b>What you see:</b> a warm-air blanket over his chest and belly, and warmed fluid running in. Both put heat into the middle of him rather than the surface, which is the point.<br><b>How fast:</b> about <b>2 °F an hour</b>. As he warms, the small vessels of the skin, which alcohol had already relaxed, open further. The space inside his vessels grows, so warmed fluid goes in to fill it.<br><b>What comes back, in order:</b> the shivering can return, the pulse climbs, the intervals shorten and the J wave shrinks and disappears. At <b>96 °F</b> it is gone, he is at <b>76 a minute and 110/66</b>, and his glucose has been corrected.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [], el = G.t - D.at,
      sh = (a, b) => G.narrow ? b : a, CLD = '#9fd0ff', WRM = '#ffb03a';
    G.bg(n === 5 ? '#1a1410' : '#0e141c', '#05060a');
    const temp = n === 0 ? lp(98.6, 95, cl((since - .6) / 4)) : n === 1 ? lp(95, 86, cl((since - .6) / 4)) : n === 5 ? lp(83.1, 96, cl((since - .8) / 4.4)) : 83.1;
    const tcol = () => { const X = 566, Y = t => 524 - (t - 80) / 26 * 424;   // the thermometer at the edge
      c.fillStyle = 'rgba(8,14,20,.9)'; c.fillRect(X, Y(106), 30, 424); c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.4; c.strokeRect(X, Y(106), 30, 424);
      const g2 = c.createLinearGradient(0, Y(106), 0, Y(80)); g2.addColorStop(0, '#ff8a6a'); g2.addColorStop(.5, '#ffd76a'); g2.addColorStop(1, CLD);
      c.fillStyle = g2; c.fillRect(X + 6, Y(106), 18, 424);
      for (const [t, lab] of [[98.6, '98.6'], [95, '95'], [86, '86']]) { c.strokeStyle = 'rgba(232,238,244,.5)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(X - 8, Y(t)); c.lineTo(X + 30, Y(t)); c.stroke(); G.text(X - 12, Y(t) + 5, lab, {fs: 12, col: '#9fb3c2', al: 'right', raw: 1}); }
      c.fillStyle = '#e8eef4'; c.beginPath(); c.moveTo(X - 2, Y(temp)); c.lineTo(X - 20, Y(temp) - 11); c.lineTo(X - 20, Y(temp) + 11); c.closePath(); c.fill();
      G.text(X - 24, Y(temp) + 6, temp.toFixed(1) + ' °F', {fs: 15, col: '#e8eef4', al: 'right', raw: 1}); G.taken(X - 120, Y(106) - 8, 160, 440); };

    if (n === 0) {   // ---- the bench in the freezing rain
      c.fillStyle = '#161d26'; c.fillRect(0, 516, 610, 84);
      for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(130,180,210,.10)';
        c.beginPath(); c.ellipse((i * 97 + 40) % 600, 536 + (i % 3) * 20, 52, 10, 0, 0, T); c.fill(); }
      for (let i = 0; i < 130; i++) { const u = (G.t * 1.15 + hash(i)) % 1, x = hash(i + 3) * 650 - 24;
        c.strokeStyle = G.rgba(CLD, .3); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, u * 640 - 56); c.lineTo(x - 12, u * 640 - 12); c.stroke(); }
      for (let i = 0; i < 16; i++) { const u = (G.t * 1.7 + hash(i * 7)) % 1; if (u > .45) continue;
        c.strokeStyle = G.rgba(CLD, (.45 - u) * 1.3); c.lineWidth = 1.3;
        c.beginPath(); c.arc(hash(i * 5) * 590 + 10, 524 + hash(i * 9) * 56, 3 + u * 34, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      c.fillStyle = '#6b5440'; for (const y of [452, 478]) { c.beginPath(); c.roundRect(44, y, 440, 17, 4); c.fill();
        c.strokeStyle = 'rgba(30,20,12,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(60 + i * 48, y + 3); c.lineTo(96 + i * 48, y + 14); c.stroke(); } }
      c.fillStyle = '#3c3026'; c.fillRect(96, 486, 15, 72); c.fillRect(418, 486, 15, 72);
      c.fillStyle = '#5c6f8e'; c.beginPath(); c.roundRect(156, 386, 214, 68, 28); c.fill();   // coat
      c.strokeStyle = 'rgba(20,28,40,.45)'; c.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(196 + i * 44, 388); c.lineTo(188 + i * 44, 452); c.stroke(); }
      c.strokeStyle = '#4a5c78'; c.lineWidth = 19; c.lineCap = 'round';   // an arm across the chest
      c.beginPath(); c.moveTo(196, 404); c.lineTo(248, 432); c.lineTo(300, 426); c.stroke();
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(308, 426, 11, 0, T); c.fill();
      c.strokeStyle = '#46566f'; c.lineWidth = 27;   // legs, over the coat
      c.beginPath(); c.moveTo(344, 418); c.lineTo(470, 414); c.stroke();
      c.beginPath(); c.moveTo(344, 444); c.lineTo(466, 448); c.stroke();
      c.fillStyle = '#20262f'; c.beginPath(); c.roundRect(466, 400, 36, 22, 8); c.fill(); c.beginPath(); c.roundRect(462, 438, 36, 22, 8); c.fill();
      c.fillStyle = '#5a6b86'; c.beginPath(); c.moveTo(156, 390); c.lineTo(198, 384); c.lineTo(186, 422); c.closePath(); c.fill();
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(138, 410, 33, 0, T); c.fill();
      c.fillStyle = '#2b2420'; c.beginPath(); c.arc(138, 404, 33, Math.PI * .98, Math.PI * 2.04); c.fill();
      c.fillStyle = '#8c6a56'; c.beginPath(); c.ellipse(126, 424, 5, 7, 0, 0, T); c.fill();
      c.strokeStyle = 'rgba(180,220,245,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(176, 390); c.lineTo(348, 388); c.stroke();
      for (let i = 0; i < 5; i++) { const x = 182 + i * 44; c.strokeStyle = G.rgba(WRM, .4); c.lineWidth = 3;
        c.beginPath(); for (let q = 0; q < 20; q++) c.lineTo(x + Math.sin(q * .55 + G.t * 2.2 + i) * 10, 382 - q * 6); c.stroke(); }
      for (let i = 0; i < 7; i++) { const u = (G.t * .5 + i / 7) % 1; G.dot(196 + i * 36 + Math.sin(u * 5 + i) * 9, 380 - u * 150, 6, WRM, 7, (1 - u) * .75); }
      for (let i = 0; i < 4; i++) { const u = (G.t * .7 + i / 4) % 1; c.strokeStyle = G.rgba('#cfe4f4', .3); c.lineWidth = 3;
        c.beginPath(); c.moveTo(u * 660 - 70, 120 + i * 40); c.lineTo(u * 660 + 54, 116 + i * 40); c.stroke(); }
      tcol();
      G.label(292, 370, sh('Heat goes into the air, the wet bench and the wind', 'Heat leaves him four ways'), 270, 118, {fs: 14, col: WRM});
      G.label(262, 524, sh('Alcohol hides the cold, and keeps him asleep', 'Alcohol: 210 mg/dL'), 240, 576, {fs: 14, col: '#9be08a'});
      G.label2(140, 410, 'Wet clothes carry the heat away fastest of all', 120, 178, {fs: 13, col: CLD});
    } else if (n === 1) {   // ---- shivering, and the point where it stops
      const shiv = temp > 86.4 ? 1 : temp > 85.4 ? (temp - 85.4) : 0, amp = shiv * 6;
      c.fillStyle = 'rgba(236,224,198,.07)'; c.beginPath(); c.roundRect(26, 92, 502, 380, 56); c.fill();
      c.strokeStyle = 'rgba(236,224,198,.45)'; c.lineWidth = 5; c.stroke();
      for (let f = 0; f < 4; f++) { const y0 = 126 + f * 90, w = Math.sin(G.t * 24 + f * 1.7) * amp;
        c.save(); c.translate(w, 0);
        c.fillStyle = 'rgba(128,74,84,.3)'; c.beginPath(); c.roundRect(50, y0 - 14, 442, 76, 24); c.fill();
        for (let i = 0; i < 3; i++) { const y = y0 + i * 24;
          c.strokeStyle = G.mix('#9c4a54', '#e08078', .2 + shiv * .5); c.lineWidth = 20; c.lineCap = 'round';
          c.beginPath(); c.moveTo(68, y); c.lineTo(474, y); c.stroke();
          c.strokeStyle = 'rgba(38,12,16,.3)'; c.lineWidth = 2;
          for (let s = 0; s < 35; s++) { const x = 74 + s * 11.5; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x, y + 9); c.stroke(); }
          c.fillStyle = '#3c1a22'; c.beginPath(); c.ellipse(110 + ((i * 137 + f * 71) % 320), y - 7, 9, 4, 0, 0, T); c.fill(); }
        c.restore();
        if (f < 3) { const yy = y0 + 74; G.duct([[60, yy], [180, yy + 5], [320, yy - 4], [486, yy + 2]], 7, {wall: '#b4565e', lum: '#6a1018', wt: 1.5});
          for (let i = 0; i < 3; i++) { const u = (G.t * .25 + i / 3 + f * .3) % 1; G.rbc(lp(64, 482, u), yy + Math.sin(u * 7 + f) * 4, 7, i + f * 3, '#8e1a22', .85); } } }
      if (shiv > .1) for (let i = 0; i < 9; i++) { const u = (G.t * .6 + i / 9) % 1; G.dot(70 + i * 48, 92 - u * 74, 6, WRM, 6, (1 - u) * shiv); }
      { const gl = lp(92, 54, cl((since - .6) / 4)), x = 54, y = 516, w = 330;
        c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(x, y, w, 22); c.fillStyle = gl < 70 ? '#ff7a6a' : '#5fe08a';
        c.fillRect(x, y, w * cl((gl - 30) / 90), 22); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.2; c.strokeRect(x, y, w, 22);
        G.text(x, y - 9, 'SUGAR IN THE BLOOD', {fs: 12, col: '#9fb3c2', al: 'left', raw: 1});
        G.text(x + w + 10, y + 18, Math.round(gl) + ' mg/dL', {fs: 16, col: gl < 70 ? '#ff7a6a' : '#5fe08a', al: 'left', raw: 1}); G.taken(x - 6, y - 24, w + 170, 54); }
      tcol();
      G.label(276, 198, shiv > .15 ? sh('Shivering: the muscles work without moving him', 'Shivering makes heat') : sh('Below 86 °F the shivering stops', 'No shivering below 86 °F'), 256, 58, {fs: 15, col: shiv > .15 ? WRM : CLD});
      if (shiv < .15) G.label(276, 378, sh('From here he makes almost no heat of his own', 'He makes no heat now'), 256, 584, {fs: 14, col: CLD});
    } else if (n === 2) {   // ---- one heart cell, with gates that move slowly
      c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(26, 132, 508, 250, 44); c.fill();
      c.strokeStyle = '#e8c0a8'; c.lineWidth = 9; c.stroke();
      c.strokeStyle = 'rgba(58,28,38,.9)'; c.lineWidth = 3; c.beginPath(); c.roundRect(31, 137, 498, 240, 40); c.stroke();
      for (let b = 0; b < 3; b++) { const y = 172 + b * 68;
        c.fillStyle = '#8e4450'; c.beginPath(); c.roundRect(58, y, 390, 38, 13); c.fill();
        for (let s = 0; s < 27; s++) { const x = 64 + s * 14.2; c.fillStyle = s % 2 ? 'rgba(28,8,12,.45)' : 'rgba(255,198,188,.16)'; c.fillRect(x, y + 3, 6, 32); } }
      for (let i = 0; i < 6; i++) { const x = 92 + (i % 3) * 140, y = 214 + Math.floor(i / 3) * 68;
        c.fillStyle = '#c88a50'; c.beginPath(); c.ellipse(x, y, 20, 11, 0, 0, T); c.fill();
        c.strokeStyle = '#7a4a20'; c.lineWidth = 1.6; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x - 12 + k * 8, y - 8); c.lineTo(x - 8 + k * 8, y + 8); c.stroke(); } }
      c.fillStyle = '#6a3a52'; c.beginPath(); c.ellipse(486, 256, 32, 48, 0, 0, T); c.fill();
      c.strokeStyle = '#c890b0'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#44203a'; c.beginPath(); c.arc(486, 248, 12, 0, T); c.fill();
      c.strokeStyle = 'rgba(166,212,250,.34)'; c.lineWidth = 2.4;   // the calcium store, wrapped round the bands
      for (let b = 0; b < 3; b++) { const y = 172 + b * 68; c.beginPath();
        for (let s = 0; s <= 26; s++) c.lineTo(62 + s * 15, y + 19 + Math.sin(s * .9 + b) * 23); c.stroke(); }
      const gate = (x, lab, col, per, ion) => { const u = ((G.t - D.at) / per) % 1, open = u < .34;
        c.fillStyle = 'rgba(58,36,48,.95)'; c.fillRect(x - 12, 132, 24, 26);
        c.save(); c.translate(x, 132); c.fillStyle = '#e8dcc4'; c.fillRect(-26, -13, 52, 36);
        c.fillStyle = col; c.fillRect(-20, -7, 40, 24);
        c.fillStyle = '#9b8a74'; const g = open ? 16 : 2.5; c.fillRect(-20, -7, 20 - g / 2, 24); c.fillRect(g / 2, -7, 20 - g / 2, 24); c.restore();
        if (open) for (let i = 0; i < 3; i++) { const q = cl(u / .34 - i * .22); if (q <= 0) continue; G.ion(x, lp(152, 236, q), ion, col, 11); }
        G.text(x, 104, lab, {fs: 13, col, raw: 1}); };
      gate(118, 'Sodium', '#8fd0ff', 3.4, 'Na'); gate(276, 'Calcium', '#ffd76a', 4.6, 'Ca'); gate(430, 'Potassium', '#c89cff', 5.6, 'K');
      G.screen(26, 402, 508, 150, u => { const q = (u * 1.4 + G.t * .1) % 1;
        return q < .02 ? q / .02 : q < .72 ? .88 - q * .12 : q < .92 ? (.92 - q) / .2 * .8 : 0; }, 'One beat of this cell: long, and slow to end');
      tcol();
      G.label(276, 132, sh('Every gate opens and shuts more slowly in the cold', 'Every gate is slow in the cold'), 276, 60, {fs: 15, col: CLD});
      G.label2(276, 210, 'The bands that shorten the cell', 180, 328, {fs: 13, col: '#ffd0c4'});
      G.label2(182, 229, 'The calcium store', 130, 368, {fs: 13, col: '#bcd8f4'});
    } else if (n === 3) {   // ---- where the J wave comes from
      c.fillStyle = '#dcc488'; c.beginPath(); c.roundRect(38, 84, 154, 16, 5); c.fill();
      const wg = c.createLinearGradient(0, 100, 0, 516); wg.addColorStop(0, '#d2707a'); wg.addColorStop(.48, '#b4505a'); wg.addColorStop(.52, '#9c3c48'); wg.addColorStop(1, '#8a3040');
      c.fillStyle = wg; c.fillRect(38, 100, 154, 416);
      c.save(); c.beginPath(); c.rect(38, 100, 154, 416); c.clip(); c.lineWidth = 5;
      for (let i = 0; i < 24; i++) { c.strokeStyle = 'rgba(248,190,178,.16)'; c.beginPath();
        c.moveTo(30, 96 + i * 18); c.lineTo(200, 96 + i * 18 + (i * 18 < 206 ? 12 : -12)); c.stroke(); } c.restore();
      c.fillStyle = '#9c3c48'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(50 + i * 24, 516, 13, Math.PI, 0); c.fill(); }
      c.fillStyle = '#44060e'; c.fillRect(38, 516, 154, 62);
      for (let i = 0; i < 5; i++) { const u = (G.t * .2 + i / 5) % 1; G.rbc(46 + u * 140, 532 + (i % 3) * 16, 9, i, '#8e1a22', .85); }
      c.strokeStyle = '#e8eef4'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(38, 306); c.lineTo(192, 306); c.stroke(); c.setLineDash([]);
      G.text(115, 74, 'THE WALL, CUT', {fs: 12, col: '#9fb3c2', raw: 1});
      G.text(115, 200, 'Outer', {fs: 16, col: '#ffe0d4', raw: 1}); G.text(115, 420, 'Inner', {fs: 16, col: '#ffe0d4', raw: 1});
      G.text(115, 556, 'Blood', {fs: 13, col: '#ff9a8a', raw: 1});
      const ap = (notch) => u => { const q = (u * 1.25 + G.t * .12) % 1;
        if (q < .02) return q / .02; if (q < .07) return 1 - notch * (q - .02) / .05;
        if (q < .12) return 1 - notch + notch * (q - .07) / .05 * .7; if (q < .62) return .92 - notch * .2 - q * .14;
        if (q < .8) return (.8 - q) / .18 * .74; return 0; };
      G.screen(214, 96, 380, 130, ap(.72), 'The outer layer: a deep notch');
      G.screen(214, 240, 380, 130, ap(.06), 'The inner layer: almost none');
      G.screen(214, 388, 380, 150, u => { const A = ap(.72)(u), B = ap(.06)(u); return (B - A) * 1.5 + .06; }, 'The difference, which is what the EKG draws', '#ffd76a');
      G.label(404, 472, sh('That hump is the J wave, right behind the QRS', 'This hump is the J wave'), 380, 574, {fs: 15, col: '#ffd76a'});
      G.label2(115, 160, 'The outer layer has more of the fast potassium gate', 330, 54, {fs: 13, col: '#ffd0c4'});
    } else if (n === 4) {   // ---- ready cells beside sleeping cells, and the circle a wave can make
      const CX = 300, CY = 312, R = 122, hd = (G.t * 1.3) % T;
      for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) { const i = r * 5 + q, x = 64 + q * 106 + (r % 2) * 26, y = 126 + r * 62,
          far = Math.hypot(x - CX, y - CY), rd = far > R - 42 && far < R + 42 ? true : hash(i * 3 + 1) > .42;
        c.save(); c.translate(x, y); c.rotate(Math.sin(i * 2.3) * .05);
        c.fillStyle = rd ? '#e08a92' : '#56262f'; c.beginPath(); c.roundRect(-44, -20, 88, 40, 13); c.fill();
        for (let s = 0; s < 8; s++) { c.fillStyle = rd ? 'rgba(92,20,30,.3)' : 'rgba(18,6,10,.45)'; c.fillRect(-38 + s * 10, -15, 4, 30); }
        c.strokeStyle = rd ? '#ffd0c4' : '#38141e'; c.lineWidth = 3; c.lineCap = 'butt';
        c.beginPath(); c.moveTo(44, -20); c.lineTo(37, -8); c.lineTo(45, 3); c.lineTo(39, 20); c.stroke();
        if (rd) { c.strokeStyle = G.rgba('#ffd76a', .25 + .28 * Math.sin(G.t * 2.6 + i)); c.lineWidth = 2.5;
          c.beginPath(); c.roundRect(-46, -22, 92, 44, 14); c.stroke(); }
        else { c.strokeStyle = 'rgba(160,180,200,.5)'; c.lineWidth = 2.6; c.beginPath();
          c.moveTo(-10, -10); c.lineTo(10, 10); c.moveTo(10, -10); c.lineTo(-10, 10); c.stroke(); }
        c.restore(); }
      c.strokeStyle = 'rgba(255,215,106,.3)'; c.lineWidth = 3; c.setLineDash([9, 8]); c.beginPath(); c.arc(CX, CY, R, 0, T); c.stroke(); c.setLineDash([]);
      c.lineCap = 'round';
      for (let k = 0; k < 16; k++) { c.strokeStyle = G.rgba('#ffd76a', .1 + .8 * (k / 15)); c.lineWidth = 5 + 9 * (k / 15);
        c.beginPath(); c.arc(CX, CY, R, hd + 1.9 * k / 16, hd + 1.9 * (k + 1.2) / 16); c.stroke(); }
      G.glow(CX + Math.cos(hd + 1.9) * R, CY + Math.sin(hd + 1.9) * R, 50, '#ffd76a', .55);
      G.arrow(CX + Math.cos(hd + 1.75) * R, CY + Math.sin(hd + 1.75) * R, CX + Math.cos(hd + 2.1) * R, CY + Math.sin(hd + 2.1) * R, '#ffd76a', 4);
      G.text(300, 76, sh('Cells ready to fire beside cells still asleep', 'Ready beside asleep'), {fs: 17, col: WRM, w: 520});
      G.text(300, 560, sh('A jolt can let a wave turn and run in circles. It has not happened to him.', 'A jolt can start a circling wave. Not in him.'), {fs: 15, col: '#ff9a8a', w: 540});
    } else {   // ---- warming him from the middle
      c.fillStyle = '#2a3340'; c.beginPath(); c.roundRect(34, 336, 504, 36, 9); c.fill();
      c.fillStyle = '#1d252f'; c.fillRect(74, 372, 14, 44); c.fillRect(472, 372, 14, 44);
      c.strokeStyle = '#49586c'; c.lineWidth = 5; c.beginPath(); c.moveTo(56, 330); c.lineTo(56, 300); c.lineTo(150, 300); c.stroke();
      c.strokeStyle = '#46566f'; c.lineWidth = 26; c.lineCap = 'round';
      c.beginPath(); c.moveTo(392, 300); c.lineTo(512, 298); c.stroke();
      c.fillStyle = '#5c6f8e'; c.beginPath(); c.roundRect(142, 272, 258, 60, 26); c.fill();
      c.strokeStyle = '#4a5c78'; c.lineWidth = 19; c.beginPath(); c.moveTo(210, 322); c.lineTo(320, 342); c.lineTo(392, 348); c.stroke();
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(408, 350, 12, 0, T); c.fill();
      c.beginPath(); c.arc(102, 296, 33, 0, T); c.fill();
      c.fillStyle = '#2b2420'; c.beginPath(); c.arc(102, 290, 33, Math.PI * .98, Math.PI * 2.04); c.fill();
      c.fillStyle = '#8c6a56'; c.beginPath(); c.ellipse(90, 310, 5, 7, 0, 0, T); c.fill();
      { c.save(); c.fillStyle = 'rgba(255,176,58,.2)'; c.strokeStyle = WRM; c.lineWidth = 3;
        c.beginPath(); c.roundRect(146, 228, 252, 94, 18); c.fill(); c.stroke();
        for (let i = 0; i < 6; i++) { c.strokeStyle = G.rgba(WRM, .4); c.lineWidth = 2; c.beginPath();
          c.moveTo(154 + i * 47, 230); c.lineTo(154 + i * 47, 320); c.stroke(); } c.restore();
        for (let i = 0; i < 9; i++) { const u = (G.t * .7 + i / 9) % 1; G.dot(160 + i * 28, lp(248, 312, u), 6, WRM, 6, 1 - u * .6); } }
      { c.fillStyle = '#2a333f'; c.beginPath(); c.roundRect(26, 72, 100, 76, 12); c.fill();
        c.strokeStyle = '#5b6b80'; c.lineWidth = 2; c.stroke(); G.glow(76, 110, 56, WRM, .18);
        c.fillStyle = '#14191f'; c.beginPath(); c.roundRect(36, 82, 80, 42, 7); c.fill();
        for (let k = 0; k < 5; k++) { const gy = 88 + k * 8;   // the heating coil behind the grille
          c.strokeStyle = G.rgba('#ff8a4a', .55 + .35 * Math.sin(G.t * 2 + k)); c.lineWidth = 3;
          c.beginPath(); c.moveTo(42, gy); c.lineTo(110, gy); c.stroke(); }
        c.strokeStyle = 'rgba(20,26,32,.9)'; c.lineWidth = 3;
        for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(40 + k * 9, 82); c.lineTo(40 + k * 9, 124); c.stroke(); }
        c.fillStyle = '#3a4554'; c.beginPath(); c.roundRect(36, 130, 48, 12, 4); c.fill();
        for (let i = 0; i < 3; i++) { const u = (G.t * .9 + i / 3) % 1; G.dot(lp(120, 150, u), lp(120, 136, u), 5, WRM, 5, (1 - u) * .8); }
        const HS = [[126, 126], [168, 160], [188, 206], [176, 248]]; G.duct(HS, 16, {wall: '#8e9aa8', lum: '#56606c', wt: 2});
        c.strokeStyle = 'rgba(30,38,48,.5)'; c.lineWidth = 2;
        for (let i = 1; i < 8; i++) { const Pp = G.along(HS, i / 8); c.beginPath(); c.arc(Pp[0], Pp[1], 8.5, 0, T); c.stroke(); }
        G.text(92, 62, 'Warm air', {fs: 13, col: WRM, raw: 1}); }
      { const BG = [[458, 136], [470, 200], [462, 262], [440, 314], [424, 344]];
        c.fillStyle = 'rgba(255,184,160,.85)'; c.beginPath(); c.roundRect(434, 62, 46, 72, 9); c.fill();
        c.strokeStyle = '#e8dcc4'; c.lineWidth = 2; c.stroke();
        G.duct(BG, 7, {wall: '#dfe6ec', lum: '#8c939b', wt: 1.6});
        for (let i = 0; i < 4; i++) { const u = (G.t * .4 + i / 4) % 1, Pp = G.along(BG, u); G.dot(Pp[0], Pp[1], 5, '#ffb8a0', 5, .9); }
        G.text(457, 52, 'Warmed fluid', {fs: 13, col: '#ffb8a0', raw: 1}); }
      { const w = lp(8, 22, cl((since - 1) / 4));
        c.fillStyle = 'rgba(8,14,20,.85)'; c.beginPath(); c.roundRect(34, 428, 306, 112, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(28, 422, 318, 124);
        G.text(187, 452, 'THE SKIN VESSELS, OPENING', {fs: 12, col: '#9fb3c2', w: 280});
        for (const [yy, k] of [[486, 0], [518, 1]]) { G.duct([[52, yy], [148, yy + (k ? 7 : -5)], [244, yy], [322, yy + 3]], w, {wall: '#c06a70', lum: '#7a1a24', wt: 2});
          for (let i = 0; i < 4; i++) { const u = (G.t * .3 + i / 4 + k * .2) % 1; G.rbc(lp(56, 318, u), yy + Math.sin(u * 6) * 4, 8, i + k * 3, '#8e1a22', .8); } } }
      tcol();
      G.label(272, 228, sh('Warm air over the chest and belly: about 2 °F an hour', 'Warm air: about 2 °F an hour'), 300, 166, {fs: 15, col: WRM});
      G.label2(102, 296, 'Flat, still, and warmed from the middle', 126, 396, {fs: 13, col: '#cfdbe4'});
    }
    // ---------------------------------------------------------------- the strip
    { const t0 = D.at, hr = n === 0 ? 90 : n === 1 ? 60 : n === 5 ? 76 : 38, per = 60 / hr, cold = n >= 2 && n <= 4;
      for (let k = 0; k < 10; k++) { const tt = t0 + (Math.floor(el / per) - k) * per; if (tt <= 0) continue;
        if (cold) { beats.push({t: tt, only: 1}); beats.push({t: tt + .24, j: 1, wide: 1}); } else beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 0 ? 'EKG: 90 a minute, he still shivers' : n === 1 ? 'EKG: 60 a minute, the shivering has stopped' :
        n === 2 ? 'EKG: 38 a minute, PR 0.24 s, long QT' : n === 3 ? 'EKG: the J wave behind every QRS, V4' :
        n === 4 ? 'EKG: 38 a minute, and easily upset' : 'EKG: 76 a minute, the J wave is gone'); }
    const rows = n === 0 ? [['Found on a bench in freezing rain', wt], ['Wet clothes, wind, no shelter', am], ['Alcohol 210 mg/dL: he does not get up', am], ['98.6 down through 95 °F', wt]]
      : n === 1 ? [['Shivering makes heat and burns sugar', wt], ['Glucose 54 mg/dL', rd], ['Below 86 °F the shivering stops', rd], ['After that he only gets colder', am]]
      : n === 2 ? [['Core 83.1 °F, 38 a minute, 84/50', rd], ['PR 0.24 s, wide QRS, long QT', am], ['Every gate moves more slowly', wt], ['The slow beat is right for the temperature', wt]]
      : n === 3 ? [['A J wave behind every QRS', am], ['Tallest in V3 to V6 and below', wt], ['The outer layer notches, the inner does not', wt], ['It grows as the temperature falls', am]]
      : n === 4 ? [['Ready cells beside sleeping cells', am], ['A jolt can start a wave that circles', rd], ['Hard to stop until he is warmer', rd], ['It has not happened to him', wt]]
      : [['Warm air over chest and belly', g1], ['About 2 °F an hour', g1], ['96 °F: the J wave is gone', g1], ['76 a minute, 110/66', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'myxheart', sim: 'heart', lv: 'Cell', title: 'Myxedema: the hormone runs out, and the heart slows', zin: 'myo-ap', zout: 'conduct',
  kw: /myxed|hypothyroid|thyroid.{0,20}(heart|coma)|levothyroxine/i,
  src: [['Thyroid hormone and the cardiovascular system (NEJM 2001)', P('11172193')],
    ['Myxedema coma (StatPearls, 2025)', P('31424777')],
    ['A diagnostic scoring system for myxedema coma (2014)', P('24518183')],
    ['Thyroid hormone receptor at the DNA: the phospholamban gene (2010)', P('20392835')],
    ['ATA guidelines for the treatment of hypothyroidism (2014)', P('25266247')]],
  steps: [{t: 'The store runs dry', d: '<b>What you see:</b> her thyroid on the left, scarred and shrunken by years of Hashimoto disease, and a vessel carrying thyroxine (T4). Almost all of the T4 in blood rides on carrier proteins; only a tiny free fraction can enter a cell.<br><b>Why it took months:</b> half of the T4 in the body is still there after 9 to 10 days, so when she stopped her levothyroxine the level fell slowly. The calendar below follows it: at day 10 she felt only a little slower, at day 30 constipated and cold, at day 60 there is almost nothing left.<br><b>The numbers:</b> TSH <b>98 mIU/L</b>, free T4 <b>0.2 ng/dL</b>. The pituitary is shouting at a gland that cannot answer.'},
    {t: 'Switches in the nucleus', d: '<b>What you see:</b> one heart muscle cell. T4 is the storage form; inside the cell an enzyme takes one iodine off it and makes <b>T3</b>, the active form.<br><b>Where T3 works:</b> not on the surface. It goes into the nucleus and sits on a receptor that is already holding the DNA. With T3 on it, that receptor turns genes <b>on</b>: the calcium pump of the store (SERCA2a) and the fast form of the motor protein myosin, among others.<br><b>Her cell:</b> the receptors sit empty. An empty receptor does not simply do nothing; it actively holds those genes quiet. So she makes fewer calcium pumps and slower myosin, and every heart cell works the way the genes now tell it to.'},
    {t: 'Calcium goes home slowly', d: '<b>What you see:</b> one unit of heart muscle. Each beat, calcium floods out of the store and the filaments pull. To relax, the calcium must be pumped back, and that pump is the one her genes have stopped making enough of.<br><b>What follows:</b> the squeeze is weaker and, more noticeably, the <b>relaxation is slow</b>. The same slow relaxation shows in her ankle: the reflex kicks normally and then creeps back, which is the classic bedside sign.<br><b>On the strip:</b> <b>46 a minute</b>, small QRS complexes, flat T waves and a long QT. The slow rate is not a block in the wiring; the sinus node itself has lost its drive.'},
    {t: 'Fluid in the sac', d: '<b>What you see:</b> a large ring of fluid around the heart. Without thyroid hormone the small vessels leak a protein-rich fluid, and sugar chains in the tissues hold water; the same process puffs her face and hands.<br><b>Why it is not tamponade:</b> the fluid came over <b>months</b>. A sac filled that slowly stretches as it goes, so the pressure inside stays on the flat part of its curve. The chambers keep their shape, the right side still fills, and the top number of the blood pressure sinks by <b>less than 10 mmHg</b> on breathing in. The same volume arriving in an hour would kill her.<br><b>What it does do:</b> it muffles the heart sounds, and with the low voltage of myxedema it makes the QRS small in every lead. It is not drained for its size alone.'},
    {t: 'Infection and cold', d: '<b>What you see:</b> the two things that tipped her over. In the left lung, a pneumonia. Around her, a kitchen with the heating off.<br><b>Why she could not cope:</b> a body without thyroid hormone makes very little heat of its own and has no reserve to raise. Her skin vessels are clamped tight, which is why she is <b>93.6 °F</b> and does not look flushed with the infection. Her temperature may not rise at all with a pneumonia; a normal temperature here is a warning, not a reassurance.<br><b>Her breathing:</b> <b>9 a minute</b> and shallow. The drive to breathe on a rising carbon dioxide is blunted, so the CO₂ climbs: <b>PaCO₂ 58 mmHg</b>. That, with the sodium of 124 and the glucose of 62, is why she is drowsy.'},
    {t: 'The hormone is back', d: '<b>What you see:</b> the order of treatment, which matters. <b>Hydrocortisone goes in first.</b> If her adrenal glands are failing too, thyroid hormone speeds up the body\'s use of cortisol and can push her into an adrenal crisis. The steroid is given until adrenal failure has been ruled out; her cortisol of 9 mcg/dL in this state is not reassuring.<br><b>Then levothyroxine</b>, intravenously, because a gut this slow absorbs a tablet poorly.<br><b>Warming:</b> blankets, and <b>no hot air</b>. Warming the skin of someone whose vessels are clamped opens them all at once, and the blood pressure she was holding disappears.<br><b>What comes back:</b> over days, <b>64 a minute, 114/72</b>, cardiac index <b>2.4</b>, breathing <b>14</b>. The ring of fluid shrinks over weeks and the QRS grows taller.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, el = since,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, T4C = '#ffd76a', T3C = '#7fe0a0', FLU = '#d8d0a0';
    G.bg(n === 4 ? '#0c1018' : '#14101a', '#05060a');

    if (n === 0) {   // ---- the gland, the carriers, and the calendar
      c.save(); c.translate(132, 168);   // the thyroid, scarred
      for (const sx of [-1, 1]) { c.fillStyle = '#a85a50'; c.beginPath();
        c.ellipse(sx * 52, 0, 40, 68, sx * .18, 0, T); c.fill(); }
      c.fillStyle = '#a85a50'; c.beginPath(); c.roundRect(-24, -18, 48, 34, 10); c.fill();
      for (let i = 0; i < 26; i++) { const a = hash(i) * T, r = 22 + hash(i + 9) * 46, x = (hash(i + 3) > .5 ? 52 : -52) + Math.cos(a) * r * .6, y = Math.sin(a) * r;
        c.fillStyle = hash(i + 5) > .45 ? '#d8c068' : '#8e4a46'; c.beginPath(); c.arc(x, y, 7 + hash(i + 2) * 5, 0, T); c.fill();
        c.strokeStyle = 'rgba(60,20,20,.5)'; c.lineWidth = 1.4; c.stroke(); }
      for (let i = 0; i < 16; i++) { const a = hash(i * 7) * T, r = 16 + hash(i * 3) * 52;
        G.dot((hash(i + 4) > .5 ? 52 : -52) + Math.cos(a) * r * .6, Math.sin(a) * r, 5, '#8fb8ff', 4, .8); }
      c.strokeStyle = 'rgba(40,14,14,.5)'; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-86 + i * 44, -56 + hash(i) * 20); c.lineTo(-62 + i * 44, 58 - hash(i + 1) * 20); c.stroke(); }
      c.restore();
      { const VS = [[4, 318], [140, 306], [300, 322], [450, 308], [610, 320]];   // T4 in the blood, nearly all of it on carriers
        G.duct(VS, 54, {wall: '#b4565e', lum: '#3a0a12', wt: 3});
        const left = lp(1, .34, cl(since / 5));
        for (let i = 0; i < 6; i++) { const u = ((G.t * .08 + i / 6) % 1), Pp = G.along(VS, u);
          c.fillStyle = 'rgba(226,216,190,.85)'; c.beginPath(); c.ellipse(Pp[0], Pp[1], 26, 15, 0, 0, T); c.fill();
          c.strokeStyle = 'rgba(120,112,92,.8)'; c.lineWidth = 1.5; c.stroke();
          const keep = Math.max(i < 3 ? 1 : 0, Math.round(3 * left));
          for (let k = 0; k < keep; k++) G.dot(Pp[0] - 12 + k * 12, Pp[1], 5, T4C, 5, .95); }
        for (let i = 0; i < 3; i++) { const u = ((G.t * .16 + i / 3) % 1), Pp = G.along(VS, u);
          if (i / 3 < left) G.dot(Pp[0], Pp[1] + 26, 6, T4C, 7, .9); } }
      { const days = [0, 10, 30, 60], pct = [1, .48, .12, .01], mk = cl((since - .4) / 4);
        c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(292, 374, 300, 32, 9); c.fill();
        c.strokeStyle = 'rgba(143,184,255,.5)'; c.lineWidth = 1.2; c.stroke(); G.taken(288, 370, 308, 40);
        G.text(442, 396, 'Half of the T4 is gone after 9 to 10 days', {fs: 13, col: T4C, raw: 1});
        for (let i = 0; i < 4; i++) { const x = 34 + i * 144, hgt = pct[i], col = i > 2 ? '#ff7a6a' : i > 1 ? '#ffb03a' : T4C;
          c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(x, 420, 124, 150, 12); c.fill();
          c.strokeStyle = mk * 3 >= i ? 'rgba(255,215,106,.8)' : 'rgba(150,170,190,.3)'; c.lineWidth = mk * 3 >= i ? 2.4 : 1.2; c.stroke();
          G.text(x + 62, 442, 'Day ' + days[i], {fs: 14, col: '#cfdbe4', raw: 1});
          c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x + 44, 452, 36, 86);
          c.fillStyle = col; c.fillRect(x + 44, 452 + 86 * (1 - hgt), 36, Math.max(3, 86 * hgt));
          G.text(x + 62, 562, Math.round(hgt * 100) + '%', {fs: 15, col: col, raw: 1});
          G.taken(x - 4, 414, 132, 162); } }
      G.label(132, 168, sh('Hashimoto: the gland is scarred and cannot answer', 'The gland is scarred'), 210, 72, {fs: 14, col: '#ff9a8a'});
      G.label(300, 322, sh('Almost all T4 rides on carrier proteins', 'T4 rides on carriers'), 330, 242, {fs: 14, col: T4C});
      G.label2(300, 348, 'Only the free part can enter a cell', 134, 396, {fs: 13, col: T4C});
    } else if (n === 1) {   // ---- T4 to T3, and the switch at the DNA
      c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(20, 96, 572, 420, 44); c.fill();
      c.strokeStyle = '#e8c0a8'; c.lineWidth = 8; c.stroke();
      for (let b2 = 0; b2 < 2; b2++) { const y = 368 + b2 * 62;
        c.fillStyle = '#8e4450'; c.beginPath(); c.roundRect(52, y, 210, 40, 13); c.fill();
        for (let q = 0; q < 14; q++) { const x = 58 + q * 14.6; c.fillStyle = q % 2 ? 'rgba(28,8,12,.45)' : 'rgba(255,198,188,.16)'; c.fillRect(x, y + 3, 6, 34); } }
      const cyc = (el * .5) % 1, ring = (x, y, r, io, col, a = 1) => { c.fillStyle = G.rgba(col, a); c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
        c.strokeStyle = G.rgba('#1a1014', a * .8); c.lineWidth = 2; c.stroke();
        for (let i = 0; i < io; i++) { const an = -Math.PI / 2 + i * T / 4; G.dot(x + Math.cos(an) * r, y + Math.sin(an) * r, 4, '#c890ff', 3, a); } };
      ring(70, 180, 17, 4, T4C); G.text(70, 144, 'T4', {fs: 14, col: T4C, raw: 1});
      { c.fillStyle = '#5a7a9a'; c.beginPath(); c.roundRect(138, 158, 58, 46, 10); c.fill();
        c.strokeStyle = '#a8c8e8'; c.lineWidth = 2; c.stroke(); G.text(167, 186, 'D2', {fs: 15, col: '#e8f4ff', raw: 1});
        const u = cl(cyc / .3); if (u > 0 && u < 1) ring(lp(92, 138, u), 180, 17, 4, T4C, 1);
        if (cyc > .3) { const v = cl((cyc - .3) / .35); ring(lp(200, 386, v), lp(180, 236, v), 15, 3, T3C); } }
      ring(250, 134, 15, 3, T3C, .35); G.text(250, 102, 'T3', {fs: 14, col: T3C, raw: 1});
      { c.fillStyle = 'rgba(106,58,82,.9)'; c.beginPath(); c.ellipse(420, 306, 150, 146, 0, 0, T); c.fill();
        c.strokeStyle = '#c890b0'; c.lineWidth = 5; c.stroke();
        c.strokeStyle = 'rgba(236,210,226,.75)'; c.lineWidth = 4;   // the DNA
        for (const ph of [0, Math.PI]) { c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(310 + i * 5.5, 300 + Math.sin(i * .38 + ph) * 26); c.stroke(); }
        c.strokeStyle = 'rgba(236,210,226,.4)'; c.lineWidth = 2;
        for (let i = 0; i <= 40; i += 3) { c.beginPath(); c.moveTo(310 + i * 5.5, 300 + Math.sin(i * .38) * 26); c.lineTo(310 + i * 5.5, 300 + Math.sin(i * .38 + Math.PI) * 26); c.stroke(); }
        const on = cyc > .65;   // the receptor sits on the DNA either way; with T3 it switches the genes on
        c.fillStyle = on ? '#3a6a52' : '#4a3a52'; c.beginPath(); c.roundRect(366, 226, 68, 48, 12); c.fill();
        c.strokeStyle = on ? T3C : '#a890b8'; c.lineWidth = 3; c.stroke();
        if (on) ring(400, 250, 14, 3, T3C); else { c.strokeStyle = 'rgba(200,176,216,.7)'; c.lineWidth = 2.5;
          c.beginPath(); c.arc(400, 250, 14, 0, T); c.stroke(); }
        for (let i = 0; i < 2; i++) { const y = 368 + i * 52, lit = on;
          c.fillStyle = 'rgba(10,14,20,.8)'; c.beginPath(); c.roundRect(312, y, 216, 42, 10); c.fill();
          c.strokeStyle = lit ? G.rgba(T3C, .9) : 'rgba(150,170,190,.3)'; c.lineWidth = lit ? 2.4 : 1.2; c.stroke();
          G.dot(336, y + 21, 9, lit ? T3C : '#3a4450', lit ? 10 : 0, 1);
          G.text(438, y + 27, ['Calcium pump', 'Fast myosin'][i], {fs: 14, col: lit ? '#dff6e6' : '#8a94a0', raw: 1}); } }
      G.label(400, 250, sh(cyc > .65 ? 'With T3 on it, the receptor turns the genes on' : 'Her receptors sit empty, and hold the genes quiet', cyc > .65 ? 'T3 on: genes on' : 'Empty: genes quiet'), 300, 556, {fs: 14, col: cyc > .65 ? T3C : '#ff9a8a'});
      G.label2(167, 181, 'One iodine comes off: T4 becomes T3', 150, 64, {fs: 13, col: T3C});
      G.label2(157, 388, 'The bands this cell squeezes with', 150, 556, {fs: 13, col: '#ffd0c4'});
    } else if (n === 2) {   // ---- calcium goes back into the store slowly
      c.fillStyle = '#8e4450'; c.beginPath(); c.roundRect(26, 104, 566, 122, 16); c.fill();
      for (let s = 0; s < 38; s++) { const x = 32 + s * 14.6; c.fillStyle = s % 2 ? 'rgba(28,8,12,.45)' : 'rgba(255,198,188,.16)'; c.fillRect(x, 110, 6, 110); }
      c.fillStyle = 'rgba(166,212,250,.16)'; c.beginPath(); c.roundRect(26, 252, 566, 76, 14); c.fill();
      c.strokeStyle = 'rgba(166,212,250,.6)'; c.lineWidth = 2.5; c.stroke();
      G.text(308, 306, 'THE CALCIUM STORE', {fs: 13, col: '#bcd8f4', w: 300});
      const cyc2 = (el * .42) % 1, out = cyc2 < .12, back = cl((cyc2 - .12) / .84);
      for (let i = 0; i < 12; i++) { const u = cl(back - i * .055), y = lp(190, 262, u);
        G.ion(62 + i * 46, out ? lp(256, 190, cl(cyc2 / .12)) : y, 'Ca', '#ffd76a', 12); }
      for (let i = 0; i < 3; i++) { const px = 140 + i * 180;
        c.fillStyle = '#5a7a9a'; c.beginPath(); c.roundRect(px - 24, 240, 48, 30, 8); c.fill();
        c.strokeStyle = '#a8c8e8'; c.lineWidth = 2; c.stroke(); G.text(px, 262, 'pump', {fs: 11, col: '#e8f4ff', raw: 1}); }
      G.screen(330, 372, 262, 128, u => { const q = (u * 1.3 + G.t * .12) % 1;
        return q < .06 ? q / .06 : q < .88 ? 1 - (q - .06) / .82 * .98 : 0; }, 'One twitch: it lets go slowly', T4C);
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(26, 372, 282, 200, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(20, 366, 294, 212);
        G.text(167, 396, 'THE ANKLE REFLEX', {fs: 12, col: '#9fb3c2', raw: 1});
        const kk = (el * .42) % 1, ang = kk < .07 ? kk / .07 * .6 : .6 * cl(1 - (kk - .07) / .78);
        c.save(); c.translate(96, 414);
        c.strokeStyle = '#b4866e'; c.lineWidth = 34; c.lineCap = 'round';   // the shin, from the knee down
        c.beginPath(); c.moveTo(0, 0); c.lineTo(22, 92); c.stroke();
        c.strokeStyle = 'rgba(70,40,30,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 14); c.lineTo(12, 92); c.stroke();
        c.strokeStyle = '#e8dcc4'; c.lineWidth = 8; c.beginPath(); c.moveTo(30, 48); c.lineTo(34, 86); c.stroke();   // the tendon
        c.save(); c.translate(22, 92); c.rotate(-ang);
        c.strokeStyle = '#c89a82'; c.lineWidth = 26; c.beginPath(); c.moveTo(0, 0); c.lineTo(62, 10); c.stroke();
        c.fillStyle = '#c89a82'; c.beginPath(); c.ellipse(70, 12, 18, 13, 0, 0, T); c.fill();
        c.fillStyle = 'rgba(70,40,30,.25)'; c.beginPath(); c.ellipse(74, 6, 7, 5, 0, 0, T); c.fill(); c.restore();
        c.restore();
        { const sw = kk < .07 ? 1 - kk / .07 : 0;   // the hammer: it taps the tendon, then rests
          c.save(); c.translate(150 + sw * 30, 482 - sw * 34); c.rotate(-.45 + sw * .5);
          c.strokeStyle = '#8a94a0'; c.lineWidth = 5; c.lineCap = 'round';
          c.beginPath(); c.moveTo(34, -34); c.lineTo(2, 2); c.stroke();
          c.fillStyle = '#cfdbe4'; c.beginPath(); c.roundRect(-14, -4, 30, 22, 9); c.fill(); c.restore(); }
        G.text(244, 430, kk < .12 ? 'Kick' : 'Creeps back', {fs: 15, col: kk < .12 ? T3C : '#ffb03a', raw: 1});
        G.text(244, 456, kk < .12 ? '' : 'slowly', {fs: 15, col: '#ffb03a', raw: 1});
        G.text(167, 556, sh('The tap, and the slow return', 'Slow to come back'), {fs: 13, col: '#cfdbe4', raw: 1}); }
      G.label(308, 160, sh('The filaments pull while calcium is out', 'Calcium is out: it pulls'), 300, 66, {fs: 14, col: T4C});
      G.label2(140, 255, 'Too few pumps: it takes longer to let go', 380, 340, {fs: 13, col: '#bcd8f4'});
    } else if (n === 3) {   // ---- a large ring of fluid that the sac had time to stretch around
      const grow = cl((since - .4) / 4), gap = 16 + grow * 34, bt = Math.sin(G.t * T * 46 / 60);
      c.fillStyle = '#efe4cc'; c.beginPath(); c.ellipse(210, 300, 168 + gap, 196 + gap, 0, 0, T); c.fill();
      c.fillStyle = '#c8b795'; c.beginPath(); c.ellipse(210, 300, 160 + gap, 188 + gap, 0, 0, T); c.fill();
      c.fillStyle = FLU; c.beginPath(); c.ellipse(210, 300, 152 + gap, 180 + gap, 0, 0, T); c.fill();
      for (let i = 0; i < 26; i++) { const a = hash(i) * T, r = .72 + hash(i + 5) * .3;
        G.dot(210 + Math.cos(a) * (152 + gap) * r, 300 + Math.sin(a) * (180 + gap) * r, 4, '#fff6d8', 3, .5); }
      c.fillStyle = '#8e2430'; c.beginPath(); c.ellipse(210, 300, 146, 172, 0, 0, T); c.fill();
      { const s = 1 + bt * .02; c.save(); c.translate(210, 300); c.scale(s, 1 / s);
        c.fillStyle = '#b4505a'; c.beginPath(); c.ellipse(0, 0, 140, 166, 0, 0, T); c.fill();
        for (const [x, y, rx, ry, lab] of [[-62, -74, 44, 46, 'RA'], [62, -74, 42, 44, 'LA'], [-56, 54, 56, 70, 'RV'], [58, 54, 50, 64, 'LV']]) {
          c.fillStyle = '#4a0c14'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, T); c.fill();
          c.strokeStyle = 'rgba(240,170,158,.35)'; c.lineWidth = 3; c.stroke();
          G.text(x, y + 6, lab, {fs: 14, col: '#ffd0c4', raw: 1}); }
        c.restore(); }
      { const X = 414, Y = 470, W = 182, H = 200;   // how a sac answers fluid: slowly, or fast
        c.fillStyle = 'rgba(8,14,20,.85)'; c.fillRect(X, Y - H, W, H); c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.strokeRect(X, Y - H, W, H);
        G.taken(X - 4, Y - H - 30, W + 8, H + 36);
        const fy = u => Y - H * Math.min(1, .06 + Math.pow(u, 4.4) * 1.5), fy2 = u => Y - H * Math.min(1, .06 + Math.pow(u, 1.5) * 1.6);
        c.strokeStyle = 'rgba(180,196,212,.5)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath();
        for (let i = 0; i <= 30; i++) c.lineTo(X + W * i / 30, fy2(i / 30)); c.stroke(); c.setLineDash([]);
        c.strokeStyle = T3C; c.lineWidth = 3; c.beginPath();
        for (let i = 0; i <= 30; i++) c.lineTo(X + W * i / 30, fy(i / 30)); c.stroke();
        G.dot(X + W * (.2 + grow * .48), fy(.2 + grow * .48), 8, T3C, 9, 1);
        G.text(X + W / 2, Y - H - 12, 'PRESSURE IN THE SAC', {fs: 12, col: '#9fb3c2', w: 210});
        G.text(X + 8, Y + 18, sh('Slowly: it stretches', 'Slow'), {fs: 13, col: T3C, al: 'left', raw: 1});
        G.text(X + 8, Y + 38, sh('In an hour: tamponade', 'Fast: tamponade'), {fs: 13, col: '#9fb3c2', al: 'left', raw: 1}); }
      G.label(210, 150, sh('Grown over months: the sac stretched as it came', 'Grown over months'), 230, 64, {fs: 15, col: FLU});
      G.label2(210, 300, 'The chambers keep their shape and still fill', 170, 560, {fs: 13, col: T3C});
    } else if (n === 4) {   // ---- what tipped her over: a pneumonia, and a cold kitchen
      c.fillStyle = '#1a2230'; c.beginPath(); c.roundRect(382, 40, 214, 180, 10); c.fill();
      c.strokeStyle = '#5b6b80'; c.lineWidth = 5; c.stroke();
      c.strokeStyle = '#3c4a5c'; c.lineWidth = 4; c.beginPath(); c.moveTo(489, 40); c.lineTo(489, 220); c.moveTo(382, 130); c.lineTo(596, 130); c.stroke();
      for (let i = 0; i < 22; i++) { const u = (G.t * .22 + hash(i)) % 1; G.dot(392 + hash(i + 3) * 194, 44 + u * 172, 3, '#dff0ff', 3, .55 * (1 - u)); }
      c.fillStyle = 'rgba(180,220,255,.12)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(410 + i * 62, 212, 30, 9, 0, 0, T); c.fill(); }
      G.text(489, 246, sh('The kitchen, with the heating off', 'The heating was off'), {fs: 14, col: '#9fd0ff', w: 230});
      for (const sx of [-1, 1]) { c.fillStyle = sx < 0 ? '#9c6a74' : '#a87a84'; c.beginPath();
        c.ellipse(186 + sx * 86, 252, 74, 134, sx * .06, 0, T); c.fill();
        c.strokeStyle = 'rgba(40,20,26,.4)'; c.lineWidth = 2;
        for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(186 + sx * 40, 170 + i * 42); c.lineTo(186 + sx * 150, 186 + i * 42); c.stroke(); } }
      { c.save(); c.beginPath(); c.ellipse(100, 252, 74, 134, -.06, 0, T); c.clip();   // the consolidated left lung
        c.fillStyle = '#6a7a50'; c.beginPath(); c.ellipse(96, 282, 62, 86, 0, 0, T); c.fill();
        for (let i = 0; i < 40; i++) { const a = hash(i) * T, r = hash(i + 7);
          G.dot(96 + Math.cos(a) * 58 * r, 282 + Math.sin(a) * 82 * r, 4 + hash(i + 2) * 4, '#c8d09a', 2, .5); }
        for (let i = 0; i < 9; i++) { const a = hash(i * 5) * T, r = hash(i * 3);
          G.germ(96 + Math.cos(a) * 54 * r, 282 + Math.sin(a) * 76 * r, 9, i, '#8fe07a'); } c.restore(); }
      G.duct([[186, 92], [186, 150]], 26, {wall: '#dfe6ec', lum: '#8c939b', wt: 2});
      { const br = (el * .15) % 1, dy = Math.sin(br * T) * 10;   // 9 breaths a minute, shallow
        c.strokeStyle = '#b4565e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 20; i++) c.lineTo(34 + i * 15.2, 402 + Math.sin(i / 20 * Math.PI) * (18 + dy)); c.stroke();
        G.text(186, 442, sh('The diaphragm moves 9 times a minute', '9 breaths a minute'), {fs: 14, col: '#ffb03a', w: 330}); }
      { const co = cl((since - .6) / 4); c.fillStyle = 'rgba(8,14,20,.85)'; c.beginPath(); c.roundRect(34, 470, 300, 106, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(28, 464, 312, 118);
        G.text(184, 494, 'CARBON DIOXIDE IN THE BLOOD', {fs: 12, col: '#9fb3c2', w: 290});
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(52, 514, 264, 22);
        c.fillStyle = '#ff9a6a'; c.fillRect(52, 514, 264 * (lp(40, 58, co) - 30) / 36, 22);
        G.text(184, 560, 'PaCO₂ ' + Math.round(lp(40, 58, co)) + ' mmHg', {fs: 15, col: '#ff9a6a', w: 280}); }
      { const w = lp(18, 7, cl((since - .6) / 4)); G.duct([[382, 320], [460, 328], [540, 318], [600, 326]], w, {wall: '#c06a70', lum: '#7a1a24', wt: 2});
        G.text(492, 300, sh('Skin vessels clamped tight', 'Skin vessels tight'), {fs: 13, col: '#ff9a8a', w: 220});
        G.text(492, 372, '93.6 °F', {fs: 20, col: '#9fd0ff', w: 220}); }
      G.label(96, 282, sh('Pneumonia in the left lung', 'Pneumonia, left lung'), 120, 92, {fs: 14, col: '#c8d09a'});
    } else {   // ---- steroid first, then the hormone, and no hot air
      for (let i = 0; i < 2; i++) { const x = 34 + i * 190, lit = since > (i ? 2.6 : .8);
        c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(x, 90, 168, 182, 14); c.fill();
        c.strokeStyle = lit ? G.rgba(T3C, .9) : 'rgba(150,170,190,.3)'; c.lineWidth = lit ? 2.6 : 1.2; c.stroke(); G.taken(x - 4, 84, 176, 194);
        G.text(x + 84, 118, ['FIRST', 'THEN'][i], {fs: 13, col: lit ? T3C : '#8a94a0', w: 160});
        c.fillStyle = lit ? (i ? T4C : '#c8a0ff') : '#3a4450'; c.beginPath(); c.roundRect(x + 59, 138, 50, 80, 10); c.fill();
        c.strokeStyle = '#e8dcc4'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#e8dcc4'; c.beginPath(); c.roundRect(x + 69, 126, 30, 14, 4); c.fill();
        G.text(x + 84, 252, ['Hydrocortisone', 'Levothyroxine'][i], {fs: 14, col: lit ? '#dff6e6' : '#8a94a0', w: 160});
        if (lit) G.glow(x + 84, 178, 66, i ? T4C : '#c8a0ff', .18); }
      G.arrow(208, 180, 238, 180, '#cfdbe4', 4);
      { const shrink = cl((since - 1) / 4.4), gap = 26 - shrink * 14;
        c.fillStyle = '#c8b795'; c.beginPath(); c.ellipse(510, 172, 56 + gap, 66 + gap, 0, 0, T); c.fill();
        c.fillStyle = FLU; c.beginPath(); c.ellipse(510, 172, 51 + gap, 61 + gap, 0, 0, T); c.fill();
        c.fillStyle = '#b4505a'; c.beginPath(); c.ellipse(510, 172, 48, 58, 0, 0, T); c.fill();
        for (const [x, y, rx, ry] of [[-20, -24, 15, 16], [20, -24, 14, 15], [-19, 19, 19, 24], [20, 19, 17, 22]]) {
          c.fillStyle = '#4a0c14'; c.beginPath(); c.ellipse(510 + x, 172 + y, rx, ry, 0, 0, T); c.fill(); }
        G.text(510, 268, sh('The ring shrinks over weeks', 'The ring shrinks'), {fs: 13, col: FLU, w: 200}); }
      { c.fillStyle = '#46566f'; c.beginPath(); c.roundRect(74, 398, 180, 46, 20); c.fill();   // her, under blankets
        c.fillStyle = '#c89a82'; c.beginPath(); c.arc(56, 412, 26, 0, T); c.fill();
        c.fillStyle = '#9a8a7a'; c.beginPath(); c.arc(56, 406, 26, Math.PI * .98, Math.PI * 2.04); c.fill();
        c.save(); c.fillStyle = 'rgba(120,170,200,.25)'; c.strokeStyle = '#9fd0ff'; c.lineWidth = 3;
        c.beginPath(); c.roundRect(82, 356, 232, 96, 14); c.fill(); c.stroke();
        c.strokeStyle = 'rgba(159,208,255,.4)'; c.lineWidth = 2;
        for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(92 + i * 46, 358); c.lineTo(92 + i * 46, 450); c.stroke(); }
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(84, 380 + i * 24); c.lineTo(312, 380 + i * 24); c.stroke(); } c.restore();
        G.text(198, 478, sh('Blankets, and warmed fluid: slowly', 'Blankets: warm her slowly'), {fs: 14, col: '#9fd0ff', w: 260}); }
      { c.fillStyle = '#2a333f'; c.beginPath(); c.roundRect(348, 334, 96, 74, 12); c.fill();
        c.strokeStyle = '#5b6b80'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 3;
        for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(358, 348 + k * 16); c.lineTo(434, 348 + k * 16); c.stroke(); }
        c.strokeStyle = '#ff5a4a'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.arc(396, 371, 52, 0, T); c.moveTo(359, 334); c.lineTo(433, 408); c.stroke();
        G.text(396, 444, sh('No hot air on the skin', 'No hot air'), {fs: 14, col: '#ff7a6a', w: 190}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(452, 462, 152, 110, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(446, 456, 164, 122);
        G.text(528, 492, '64 a minute', {fs: 16, col: g1, raw: 1}); G.text(528, 522, '114/72', {fs: 16, col: g1, raw: 1});
        G.text(528, 552, 'CI 2.4, breathing 14', {fs: 13, col: g1, raw: 1}); }
      G.label2(198, 402, 'Warming the skin too fast drops her pressure', 200, 524, {fs: 13, col: '#9fd0ff'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 5 ? 64 : 46, per = 60 / hr;
      for (let k = 0; k < 10; k++) { const tt = D.at + (Math.floor(el / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, n === 5 ? 'EKG: 64 a minute, and the QRS is taller' : n === 2 ? 'EKG: 46 a minute, flat T, long QT' :
        n === 3 ? 'EKG: a small QRS in every lead' : n === 4 ? 'EKG: 46 a minute, and no fever with it' : 'EKG: 46 a minute, low and flat'); }
    const rows = n === 0 ? [['TSH 98 mIU/L, free T4 0.2 ng/dL', rd], ['She stopped her levothyroxine', am], ['Half the T4 is gone in 9 to 10 days', wt], ['Day 60: almost nothing left', am]]
      : n === 1 ? [['T4 becomes T3 inside the cell', wt], ['T3 works at the DNA, not at the surface', wt], ['Her receptors sit empty', rd], ['Calcium pump and fast myosin stay quiet', am]]
      : n === 2 ? [['46 a minute, 102/76', rd], ['Small QRS, flat T, long QT', am], ['Calcium goes back into the store slowly', wt], ['The ankle reflex creeps back', wt]]
      : n === 3 ? [['A large ring of fluid in the sac', am], ['It grew over months, and the sac stretched', wt], ['The chambers keep their shape', g1], ['The top number falls under 10 mmHg', g1]]
      : n === 4 ? [['Pneumonia in the left lung', rd], ['A cold kitchen: 93.6 °F', rd], ['Breathing 9, PaCO₂ 58 mmHg', rd], ['Sodium 124, glucose 62 mg/dL', am]]
      : [['Hydrocortisone first, then levothyroxine', g1], ['Blankets, and no hot air', g1], ['64 a minute, 114/72, CI 2.4', g1], ['Breathing 14, and the ring shrinks', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'simplefaint', sim: 'heart', lv: 'Organ', title: 'A simple faint, from the needle to the floor', zin: 'conduct', zout: 'body',
  kw: /vasovagal|faint|reflex syncope|syncope/i,
  src: [['2017 ACC/AHA/HRS guideline on syncope', P('28280232')],
    ['Sympathetic outflow to muscles during vasovagal syncope (1982)', P('7169498')],
    ['Muscle sympathetic nerve activity can persist in some faints (2010)', P('20304836')],
    ['Syncope: a videometric analysis of 56 episodes (the jerks, 1994)', P('8053660')],
    ['Cerebral blood flow during vasovagal syncope (2000)', P('10648373')]],
  steps: [{t: 'The alarm', d: '<b>What you see:</b> the needle going into her arm at her first blood draw. The sight of it, the sting and her own fear all reach the brain together, and the body answers the way it answers any alarm: a surge of sympathetic traffic and a squirt of <b>epinephrine</b> from the adrenal glands.<br><b>What that does, at first:</b> her heart speeds up and her blood pressure goes slightly <b>up</b>, not down. This is the part people forget. The faint is not the alarm; it is what the body does a minute or two after the alarm.<br><b>Where she is standing in the story:</b> sitting upright, no breakfast, a little dehydrated, and afraid.'},
    {t: 'Blood in the legs', d: '<b>What you see:</b> she is sitting with her legs hanging down. Veins are soft-walled, and when blood stands in them they widen and hold more. Several hundred milliliters settle in the veins of her legs and belly and stop coming back to the heart.<br><b>What the heart does with that:</b> it fills only part way. A heart that is only part full still squeezes, and with all that epinephrine it squeezes <b>hard</b>, on a nearly empty chamber. Each beat puts out little.<br><b>Why that matters:</b> a vigorous squeeze on an underfilled ventricle is one of the things that sets off the reflex in the next step.'},
    {t: 'A silent nerve', d: '<b>What you see:</b> one small artery of the body, with the sympathetic nerve that runs along it. That nerve normally fires in steady bursts, several a minute, and each burst releases norepinephrine that keeps the muscle in the vessel wall slightly tightened. That standing tightness is most of your blood pressure.<br><b>What happens here:</b> the bursts grow rarer and then stop. Without them the muscle lets go, the small arteries open, and the pressure falls even though nothing has been lost from the body.<br><b>Being honest about it:</b> in most recordings from a nerve during a faint the traffic stops. In some people it has been recorded carrying on while the pressure falls anyway, so the silence is the usual story but not the whole of it.'},
    {t: 'The brake', d: '<b>What you see:</b> the vagus nerve running from the brainstem down to the sinus node, and the node itself. Acetylcholine lands on its receptors, opens a potassium channel and makes the node\'s slow climb to the next beat flatter. A flatter climb takes longer to reach the trigger point, so the beats come further apart.<br><b>Her numbers:</b> <b>38 a minute</b>, blood pressure <b>72/40</b>, cardiac index <b>1.7</b>. The slow heart and the open vessels arrive together, and the pressure has nothing left to stand on.<br><b>What she feels:</b> hot, sick, sweating, and the room going grey at the edges. These warnings are the reflex in progress.'},
    {t: 'The brain goes dark', d: '<b>What you see:</b> the same seated girl, and a pressure scale beside her. At the level of her heart the mean pressure is about <b>51 mmHg</b>. Her brain sits roughly <b>12 inches higher</b>, and blood has weight: that climb costs about 23 mmHg, so the brain is being fed at about <b>28</b>.<br><b>What follows:</b> below roughly 30 to 40 mmHg the brain cannot keep itself supplied however much it opens its vessels. On an EEG the waves slow, flatten and go out. She goes limp, her eyes stay open, and for a few seconds her arms and legs jerk.<br><b>About those jerks:</b> they are ordinary in a faint. In a study that filmed 56 of them almost every faint had some, which is why a jerk alone does not make it a seizure. No tongue biting, no incontinence and no confusion afterwards.'},
    {t: 'Legs up', d: '<b>What you see:</b> she is flat with her legs up on the chair. Gravity now works for her: the blood standing in her legs runs back to the heart within seconds, the chamber fills, each beat carries more, and her brain is no longer uphill from her heart.<br><b>What the numbers do:</b> <b>72 a minute</b>, <b>112/68</b>, cardiac index <b>2.8</b>, and the EEG is normal again. She woke within twenty seconds and knew where she was.<br><b>Why lying down is the whole treatment:</b> it undoes both halves of the reflex at once. The vagal brake fades on its own, and the return of blood gives the open vessels something to hold.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, el = since,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, SKIN = '#c89a82', NRV = '#f0e2b4', EPI = '#ffd76a';
    G.bg('#101620', '#05060a');
    // a heart that looks like a heart: atria, ventricles, aorta and lung artery
    const HEART = (x, y, s, bt, cut) => { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(.16);
      c.strokeStyle = '#9c2a36'; c.lineWidth = 22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, -64); c.quadraticCurveTo(14, -118, -42, -124); c.stroke();
      c.strokeStyle = '#4a6a9a'; c.lineWidth = 18;
      c.beginPath(); c.moveTo(-34, -70); c.quadraticCurveTo(-64, -102, -98, -88); c.stroke();
      c.fillStyle = G.mix('#7a1c28', '#a03a46', bt); c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
      c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill();
      c.fillStyle = G.mix('#8e2430', '#c05060', bt); c.beginPath();
      c.moveTo(-62, -30); c.bezierCurveTo(-92, 44, -38, 112, 8, 92); c.bezierCurveTo(62, 70, 78, -8, 52, -42); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(240,170,158,.35)'; c.lineWidth = 3; c.stroke();
      if (cut) { const sq = cut.sq || 0, half = cut.fill;
        c.save(); c.beginPath(); c.ellipse(-2, 22, 44 - sq * 16, 54 - sq * 16, .1, 0, T); c.clip();
        c.fillStyle = '#3a060c'; c.fillRect(-60, -40, 120, 130);
        c.fillStyle = '#9c1a26'; c.fillRect(-60, 22 + 54 * (1 - 2 * half), 120, 130); c.restore();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 4; c.beginPath(); c.ellipse(-2, 22, 44 - sq * 16, 54 - sq * 16, .1, 0, T); c.stroke(); }
      c.strokeStyle = 'rgba(255,214,140,.45)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(-58, -20); c.quadraticCurveTo(-4, 10, 56, -26); c.stroke();
      c.restore(); };
    // a girl seen from the side, sitting (sit = 1) or lying with her legs up (sit = 0)
    const girl = (x, y, s, sit) => { c.save(); c.translate(x, y); c.scale(s, s);
      c.strokeStyle = '#46566f'; c.lineWidth = 34; c.lineCap = 'round';
      if (sit) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 110); c.stroke();
        c.beginPath(); c.moveTo(0, 110); c.lineTo(86, 118); c.stroke();
        c.strokeStyle = '#3c4a5e'; c.lineWidth = 28; c.beginPath(); c.moveTo(86, 118); c.lineTo(96, 236); c.stroke();
        c.fillStyle = '#20262f'; c.beginPath(); c.roundRect(92, 234, 44, 22, 8); c.fill(); }
      else { c.beginPath(); c.moveTo(0, 110); c.lineTo(112, 110); c.stroke();
        c.strokeStyle = '#3c4a5e'; c.lineWidth = 28; c.beginPath(); c.moveTo(112, 110); c.lineTo(182, 58); c.stroke();
        c.beginPath(); c.moveTo(182, 58); c.lineTo(250, 48); c.stroke();
        c.fillStyle = '#20262f'; c.beginPath(); c.roundRect(248, 34, 24, 30, 8); c.fill(); }
      c.fillStyle = SKIN; c.beginPath(); c.arc(sit ? 0 : -34, sit ? -40 : 110, 30, 0, T); c.fill();
      c.fillStyle = '#6a4a38'; c.beginPath(); c.arc(sit ? 0 : -34, sit ? -46 : 104, 30, Math.PI * .95, Math.PI * 2.05); c.fill();
      c.restore(); };

    if (n === 0) {   // ---- the needle, and the body's alarm
      c.fillStyle = SKIN; c.beginPath(); c.roundRect(20, 118, 390, 104, 48); c.fill();
      c.strokeStyle = 'rgba(120,80,64,.35)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#4a6a9a'; c.lineWidth = 13; c.lineCap = 'round';
      c.beginPath(); c.moveTo(44, 182); c.lineTo(170, 172); c.lineTo(300, 180); c.lineTo(402, 172); c.stroke();
      c.fillStyle = '#6a4a6a'; c.beginPath(); c.roundRect(60, 110, 26, 120, 8); c.fill();
      { c.save(); c.translate(250, 176); c.rotate(-.38);
        c.fillStyle = '#cfdbe4'; c.beginPath(); c.roundRect(-10, -9, 64, 18, 5); c.fill();
        c.strokeStyle = '#9aa6b4'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-34, 4); c.stroke(); c.restore();
        const fill = cl((since - .6) / 3.4);
        c.strokeStyle = '#9aa6b4'; c.lineWidth = 4; c.beginPath(); c.moveTo(288, 160); c.quadraticCurveTo(400, 120, 448, 130); c.stroke();
        c.fillStyle = 'rgba(20,26,34,.9)'; c.beginPath(); c.roundRect(436, 128, 40, 96, 10); c.fill();
        c.fillStyle = '#8e1a22'; c.fillRect(438, 222 - 92 * fill, 36, 92 * fill);
        c.strokeStyle = '#9aa6b4'; c.lineWidth = 2; c.strokeRect(436, 128, 40, 96); }
      { c.save(); c.translate(486, 404);   // the kidney, with its adrenal cap
        c.fillStyle = '#9c5a4a'; c.beginPath();
        c.moveTo(-10, -62); c.bezierCurveTo(46, -62, 54, 58, -8, 62); c.bezierCurveTo(-46, 56, -40, 22, -22, 0); c.bezierCurveTo(-40, -22, -44, -56, -10, -62); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(40,16,12,.4)'; c.lineWidth = 2.5; c.stroke();
        c.fillStyle = '#b4705c'; c.beginPath(); c.ellipse(12, 0, 26, 42, 0, 0, T); c.fill();
        c.strokeStyle = '#d8ccb0'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, 4); c.lineTo(-48, 30); c.lineTo(-54, 74); c.stroke(); c.restore();
        const lit = .5 + .5 * Math.sin(G.t * 3);
        c.fillStyle = G.mix('#e0b858', '#fff0c0', lit); c.beginPath();
        c.moveTo(456, 348); c.quadraticCurveTo(486, 312, 520, 350); c.quadraticCurveTo(488, 338, 456, 348); c.closePath(); c.fill();
        G.glow(488, 336, 62, EPI, .16 + lit * .18);
        G.text(492, 480, 'Adrenal gland on the kidney', {fs: 13, col: EPI, w: 210}); }
      { const HX = 170, HY = 388, bt = Math.abs(Math.sin(G.t * T * 96 / 120));   // the heart, running
        HEART(HX, HY, .94 - bt * .03, bt);
        G.glow(HX, HY, 100, '#ff6a5a', .08 + bt * .1);
        for (let i = 0; i < 5; i++) { const u = (G.t * .5 + i / 5) % 1;
          G.dot(lp(450, HX + 50, u), lp(340, HY - 10, u) + Math.sin(u * 6) * 14, 6, EPI, 6, 1 - u * .5); } }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(34, 490, 300, 84, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(28, 484, 312, 96);
        G.text(184, 516, 'WHAT THE PRESSURE DOES FIRST', {fs: 12, col: '#9fb3c2', w: 290});
        G.arrow(120, 556, 120, 530, EPI, 5); G.text(250, 554, 'a little up', {fs: 16, col: EPI, raw: 1}); }
      G.label(250, 176, sh('The needle, the sight of it, and her fear', 'The needle, and her fear'), 240, 66, {fs: 15, col: '#cfdbe4'});
      G.label2(170, 388, 'Epinephrine: the heart speeds up', 140, 290, {fs: 13, col: EPI});
    } else if (n === 1) {   // ---- blood standing in the legs
      c.fillStyle = '#3c3026'; c.beginPath(); c.roundRect(44, 318, 200, 16, 5); c.fill();
      c.fillStyle = '#2f261e'; c.fillRect(56, 334, 14, 150); c.fillRect(218, 334, 14, 150);
      girl(120, 200, 1, 1);
      { const fillv = cl((since - .4) / 4);   // the veins of the hanging leg, widening as blood stands in them
        const LV = [[214, 322], [222, 380], [228, 432]];
        G.duct(LV, 10 + fillv * 16, {wall: '#5a7aa8', lum: '#23406a', wt: 2});
        for (let i = 0; i < 6; i++) { const u = cl(fillv * 1.3 - i * .1), Pp = G.along(LV, 1 - u * .9);
          if (u > 0) G.rbc(Pp[0], Pp[1], 9, i, '#6a2a58', .85); }
        for (let i = 0; i < 4; i++) { const u = (G.t * .3 + i / 4) % 1; G.arrow(260, lp(330, 430, u), 260, lp(350, 450, u), '#7aa8d8', 3, .7); } }
      { const HX = 448, HY = 236, ph = (G.t * 92 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
        HEART(HX, HY, 1.1, sq, {sq, fill: .5});
        for (let i = 0; i < 4; i++) { const u = (G.t * .6 + i / 4) % 1; if (u < .5) G.dot(HX + 46 + u * 80, HY - 80 - u * 40, 5 - u * 2, '#ff9a8a', 4, (1 - u * 2) * .8); }
        G.text(HX, 392, sh('It fills only half, and squeezes hard', 'Half full, squeezing hard'), {fs: 14, col: '#ff9a8a', w: 250}); }
      G.label(226, 400, sh('The leg veins widen and hold the blood', 'Blood stands in the leg veins'), 250, 520, {fs: 14, col: '#7aa8d8'});
      G.label2(120, 160, 'Sitting, with her legs hanging down', 140, 80, {fs: 13, col: '#cfdbe4'});
    } else if (n === 2) {   // ---- the nerve to the vessel falls silent
      const quiet = cl((since - .8) / 3.2), wide = lp(26, 44, quiet);
      const AR = [[0, 250], [160, 238], [340, 256], [610, 244]];
      G.duct(AR, wide, {wall: '#c06a70', lum: '#7a1a24', wt: 3});
      for (let i = 0; i < 7; i++) { const u = (G.t * .16 + i / 7) % 1, Pp = G.along(AR, u); G.rbc(Pp[0], Pp[1] + Math.sin(u * 9) * 6, 10, i, '#8e1a22', .85); }
      { const NV = [[0, 146], [150, 156], [330, 142], [610, 152]];
        c.strokeStyle = NRV; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 30; i++) { const Pp = G.along(NV, i / 30); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        for (let i = 0; i < 7; i++) { const Pp = G.along(NV, .06 + i * .14);   // the swellings that hold the transmitter
          c.fillStyle = NRV; c.beginPath(); c.ellipse(Pp[0], Pp[1], 13, 10, 0, 0, T); c.fill();
          c.strokeStyle = 'rgba(120,104,60,.6)'; c.lineWidth = 1.6; c.stroke();
          const on = (G.t * (1.4 - quiet * 1.35) + i * .13) % 1;
          if (quiet < .92 && on < .3) for (let k = 0; k < 3; k++) G.dot(Pp[0] - 8 + k * 8, lp(Pp[1] + 12, 232 - wide / 2, on / .3), 5, '#8fd0ff', 5, 1 - on / .3); } }
      { const X = 34, Y = 430, W = 540, H = 96;   // the burst trace: many, then fewer, then none
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X, Y - H - 26, W, H + 34);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y - H, W, H);
        G.text(X + 8, Y - H + 15, 'TRAFFIC IN THAT NERVE', {fs: 13, col: '#a8f0c0', al: 'left', raw: 1});
        c.strokeStyle = '#8fe0a0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X + 4, Y - 14);
        for (let i = 0; i < 260; i++) { const u = i / 260, x = X + 6 + u * (W - 12), dens = cl(1 - u * 1.12);
          const hit = hash(Math.floor(i / 3) + 1) < dens * .34 && i % 3 === 0;
          c.lineTo(x, Y - 14 - (hit ? 20 + hash(i) * 42 : 0)); c.lineTo(x + 1.6, Y - 14); } c.stroke();
        G.text(X + 10, Y + 20, sh('Now', 'Now'), {fs: 12, col: '#9fb3c2', al: 'left', raw: 1});
        G.text(X + W - 10, Y + 20, sh('A minute later: nothing', 'Later: nothing'), {fs: 12, col: '#ff9a8a', al: 'right', raw: 1}); }
      G.label(330, 142, sh('The sympathetic nerve that holds this vessel tight', 'The nerve that holds it tight'), 300, 64, {fs: 14, col: NRV});
      G.label(250, 252, quiet > .6 ? sh('No bursts: the wall lets go and the vessel opens', 'It lets go, and opens') : sh('Each burst tightens the muscle a little', 'Each burst tightens it'), 260, 338, {fs: 14, col: quiet > .6 ? '#ff9a8a' : '#8fd0ff'});
    } else if (n === 3) {   // ---- the vagus puts the brake on
      c.fillStyle = '#c8a890'; c.beginPath(); c.ellipse(108, 126, 62, 48, -.2, 0, T); c.fill();
      c.fillStyle = '#b89480'; c.beginPath(); c.roundRect(84, 150, 46, 96, 18); c.fill();
      c.strokeStyle = 'rgba(90,60,46,.4)'; c.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(108, 126, 20 + i * 12, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      G.text(108, 70, 'BRAINSTEM', {fs: 12, col: '#9fb3c2', w: 180});
      { const VG = [[112, 242], [142, 312], [196, 368], [262, 386]];
        c.strokeStyle = NRV; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 30; i++) { const Pp = G.along(VG, i / 30); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        for (let i = 0; i < 4; i++) { const u = ((G.t * .45 + i / 4) % 1), Pp = G.along(VG, u); G.dot(Pp[0], Pp[1], 7, '#c8a0ff', 7, .9); }
        G.text(128, 300, 'Vagus', {fs: 14, col: NRV, raw: 1}); }
      { const HX = 330, HY = 438, bt = Math.abs(Math.sin(G.t * T * 38 / 120));
        HEART(HX, HY, 1.05, bt);
        c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(296, 382, 15, 0, T); c.fill();
        G.glow(296, 382, 46, '#ffd76a', .2 + .2 * bt);
        G.text(330, 566, 'The sinus node, with the brake on', {fs: 14, col: '#ffd76a', w: 260}); }
      { const X = 330, Y = 96, W = 262, H = 150;   // the node's climb to the next beat, flatter now
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y, W, H); G.taken(X, Y - 26, W, H + 30);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y, W, H);
        G.text(X + 9, Y + 16, 'ONE CLIMB TO THE NEXT BEAT', {fs: 12, col: '#a8f0c0', al: 'left', raw: 1});
        c.strokeStyle = 'rgba(180,196,212,.45)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath();
        for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(X + 10 + u * 110, Y + H - 22 - u * 86); } c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#6cf09a'; c.lineWidth = 3; c.beginPath();
        for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(X + 10 + u * 240, Y + H - 22 - u * 58); } c.stroke();
        G.dot(X + 10 + ((G.t * .42) % 1) * 240, Y + H - 22 - ((G.t * .42) % 1) * 58, 7, '#6cf09a', 8, 1);
        G.text(X + 92, Y + 44, 'Normal', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + 176, Y + 128, 'Now', {fs: 12, col: '#6cf09a', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(430, 300, 164, 140, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(424, 294, 176, 152);
        G.text(512, 330, '38 a minute', {fs: 17, col: rd, raw: 1}); G.text(512, 368, '72/40', {fs: 17, col: rd, raw: 1});
        G.text(512, 406, 'CI 1.7', {fs: 17, col: rd, raw: 1}); }
      G.label2(296, 382, 'Acetylcholine opens a potassium channel here', 300, 604 - 36, {fs: 13, col: '#c8a0ff'});
    } else if (n === 4) {   // ---- 12 inches of blood between the heart and the brain
      c.fillStyle = '#3c3026'; c.beginPath(); c.roundRect(44, 414, 180, 15, 5); c.fill();
      c.fillStyle = '#2f261e'; c.fillRect(56, 429, 13, 124); c.fillRect(200, 429, 13, 124);
      girl(104, 214, .92, 1);
      { const jk = (el % 2.4) < .22 ? Math.sin(G.t * 42) * 7 : 0;
        c.strokeStyle = '#46566f'; c.lineWidth = 22; c.lineCap = 'round';
        c.beginPath(); c.moveTo(104, 250); c.lineTo(150 + jk, 306); c.lineTo(190 + jk * 2, 332); c.stroke();
        c.fillStyle = SKIN; c.beginPath(); c.arc(198 + jk * 2, 336, 12, 0, T); c.fill(); }
      { const dark = cl((since - 1) / 2.6);
        c.fillStyle = G.mix('#e8b0b8', '#6a4a58', dark); c.beginPath(); c.ellipse(104, 168, 34, 28, -.2, 0, T); c.fill();
        c.strokeStyle = 'rgba(80,40,50,.5)'; c.lineWidth = 2;
        for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(104, 168, 10 + i * 7, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
        for (let i = 0; i < 5; i++) { const u = (G.t * .5 + i / 5) % 1; if (u < 1 - dark) G.dot(104 - 20 + u * 40, 210 - u * 30, 4, '#ff7a6a', 3, (1 - dark) * .8); } }
      { const X = 268, Y0 = 150, Y1 = 430;   // the scale between the brain and the heart
        c.strokeStyle = 'rgba(180,196,212,.5)'; c.lineWidth = 2; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(130, Y0); c.lineTo(X + 40, Y0); c.moveTo(130, Y1); c.lineTo(X + 40, Y1); c.stroke(); c.setLineDash([]);
        G.arrow(X, Y1, X, Y0, '#9fd0ff', 4); G.arrow(X, Y0, X, Y1, '#9fd0ff', 4);
        G.text(X + 86, (Y0 + Y1) / 2 + 6, '12 inches', {fs: 15, col: '#9fd0ff', raw: 1});
        G.text(X + 130, Y0 + 6, '28 at the brain', {fs: 16, col: rd, raw: 1});
        G.text(X + 130, Y1 + 6, '51 at the heart', {fs: 16, col: am, raw: 1});
        G.text(X + 152, Y0 + 32, 'mmHg, mean', {fs: 12, col: '#9fb3c2', raw: 1}); }
      { const X = 34, Y = 560, W = 560, H = 96;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X, Y - H - 24, W, H + 30);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'EEG', {fs: 13, col: '#a8f0c0', al: 'left', raw: 1});
        c.strokeStyle = '#6cf09a'; c.lineWidth = 2.2; c.beginPath();
        for (let i = 0; i <= 420; i++) { const u = i / 420, x = X + 8 + u * (W - 16);
          const amp = u < .3 ? 14 : u < .62 ? 26 : u < .78 ? 26 * (1 - (u - .62) / .16) : 1.2,
            fr = u < .3 ? 58 : u < .62 ? 15 : 9;
          c.lineTo(x, Y - 46 + Math.sin(u * fr + G.t * 3) * amp * (.7 + .3 * Math.sin(u * 37))); } c.stroke();
        G.text(X + 70, Y - 8, 'Awake', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + 250, Y - 8, 'Slow', {fs: 12, col: am, raw: 1});
        G.text(X + 470, Y - 8, 'Flat: about 20 seconds', {fs: 12, col: rd, raw: 1}); }
      G.label(104, 168, sh('Below about 30 mmHg the brain cannot keep up', 'The brain cannot keep up'), 150, 74, {fs: 14, col: rd});
      G.label2(198, 336, 'A few jerks: ordinary in a faint', 214, 268, {fs: 13, col: am});
    } else {   // ---- flat, with her legs up
      c.fillStyle = '#3c3026'; c.beginPath(); c.roundRect(356, 370, 206, 16, 5); c.fill();
      c.fillStyle = '#2f261e'; c.fillRect(370, 386, 14, 66); c.fillRect(534, 386, 14, 66);
      c.fillStyle = '#20282f'; c.fillRect(0, 452, 610, 14);
      girl(150, 342, 1, 0);
      for (let i = 0; i < 5; i++) { const u = (G.t * .45 + i / 5) % 1;   // the leg blood running back
        G.arrow(lp(436, 238, u), lp(376, 438, u), lp(414, 218, u), lp(384, 444, u), '#7aa8d8', 4, .75); }
      { const HX = 232, HY = 414, ph = (G.t * 72 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
        HEART(HX, HY, .64, sq, {sq: sq * .4, fill: .92});
        G.glow(HX, HY, 86, '#5fe08a', .12);
        G.text(HX + 10, 530, sh('Full again, and the beats carry more', 'Full again'), {fs: 14, col: g1, w: 260}); }
      { const X = 34, Y = 230, W = 540, H = 86;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X, Y - H - 24, W, H + 26);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'EEG: normal again', {fs: 13, col: '#a8f0c0', al: 'left', raw: 1});
        c.strokeStyle = '#6cf09a'; c.lineWidth = 2.2; c.beginPath();
        for (let i = 0; i <= 420; i++) { const u = i / 420; c.lineTo(X + 8 + u * (W - 16), Y - 36 + Math.sin(u * 58 + G.t * 3) * 15 * (.7 + .3 * Math.sin(u * 31))); } c.stroke(); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(430, 494, 166, 94, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(424, 488, 178, 106);
        G.text(513, 524, '72 a minute', {fs: 16, col: g1, raw: 1}); G.text(513, 552, '112/68', {fs: 16, col: g1, raw: 1});
        G.text(513, 578, 'CI 2.8', {fs: 16, col: g1, raw: 1}); }
      G.label(440, 372, sh('Legs on the chair: the blood runs back in seconds', 'Legs up: the blood runs back'), 400, 306, {fs: 14, col: g1});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = [96, 92, 88, 38, 38, 72][n], per = 60 / hr;
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor(el / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, ['EKG: 96 a minute as the needle goes in', 'EKG: 92 a minute, and each beat is small',
        'EKG: 88 a minute, and the pressure is already falling', 'EKG: 38 a minute', 'EKG: 38 a minute through the twenty seconds', 'EKG: 72 a minute'][n]); }
    const rows = n === 0 ? [['First blood draw, and no breakfast', wt], ['Epinephrine: the heart speeds up', am], ['The pressure goes a little up first', am], ['She has fainted at the sight of blood before', wt]]
      : n === 1 ? [['Sitting, with her legs hanging down', wt], ['The leg veins widen and hold the blood', am], ['The heart fills only half', rd], ['It squeezes hard on a half-empty chamber', rd]]
      : n === 2 ? [['The nerve to the small arteries falls silent', rd], ['The bursts grow rarer, then stop', am], ['The vessels open, and the pressure falls', rd], ['Nothing has been lost from the body', wt]]
      : n === 3 ? [['The vagus puts the brake on the node', rd], ['38 a minute, 72/40', rd], ['Cardiac index 1.7', rd], ['Hot, sick, sweating: the reflex in progress', am]]
      : n === 4 ? [['Mean 51 mmHg at the heart', am], ['About 28 at the brain, 12 inches higher', rd], ['EEG slows, flattens, about 20 seconds', rd], ['Limp, eyes open, a few jerks', am]]
      : [['Flat, with her legs on the chair', g1], ['The blood in her legs runs back', g1], ['72 a minute, 112/68', g1], ['Cardiac index 2.8, and the EEG is normal', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'neckgauge', sim: 'heart', lv: 'Organ', title: 'The gauge in his neck, and the razor', zin: 'conduct', zout: 'body',
  kw: /carotid sinus|shav|neck.{0,20}(press|turn)|syncope.{0,20}neck/i,
  src: [['Pacing for reflex syncope, including carotid sinus syndrome (Circulation 2017)', P('28280230')],
    ['Should we ever pace for carotid sinus syndrome? (2020)', P('32391383')],
    ['Complications of carotid sinus massage in older patients (2000)', P('11108413')],
    ['Baroreceptor endings in the adventitia of the carotid sinus (2003)', P('12676743')]],
  steps: [{t: 'A gauge where the artery forks', d: '<b>What you see:</b> the right carotid artery cut open where it forks, just below the corner of his jaw. The wall of the first part of the internal branch bulges slightly: that bulge is the <b>carotid sinus</b>.<br><b>What is in the wall:</b> fine nerve endings spread through its outer coat. They do not measure pressure. They measure <b>stretch</b>. Every beat stretches the wall a little, each ending fires a short burst, and the bursts travel up a thin nerve to the brainstem.<br><b>What the brain does with that:</b> it reads the bursts as the blood pressure and keeps them steady, slowing the heart and relaxing the vessels when the bursts come thick and fast. At <b>64 a minute and 134/74</b> the traffic is ordinary and nothing happens.'},
    {t: 'A wall that has gone stiff', d: '<b>What you see:</b> the same wall, closer. Seventy-four years, high blood pressure and a little plaque have made it thick and stiff. His carotid ultrasound shows mild plaque and no tight narrowing.<br><b>Why stiffness matters:</b> a soft wall spreads a push out over its whole curve. A stiff one does not give, so a push from outside goes almost straight through to the nerve endings underneath. The sensors themselves also become erratic with age, firing more for the same stretch.<br><b>What lies on top:</b> the strap muscle of the neck and a few millimetres of skin and fat. Nothing stands between a razor and the gauge.'},
    {t: 'The razor', d: '<b>What you see:</b> the neck cut across. The razor presses skin, muscle and artery back against the bone behind, and the wall of the sinus is squashed.<br><b>What the nerve reports:</b> a dense volley, far more traffic than any beat has ever produced.<br><b>What is actually true at that moment:</b> the pressure inside the artery is exactly what it was, <b>134/74</b>. Nothing in his circulation has changed. The wall has been deformed from outside and the sensors cannot tell the difference. The whole event is a <b>false alarm</b>, and everything that follows is the brain correctly obeying a wrong reading.'},
    {t: 'The brainstem answers', d: '<b>What you see:</b> the volley arriving in the brainstem, and the answer going back out along the <b>vagus</b> nerve to the heart.<br><b>At the sinus node:</b> acetylcholine floods its receptors and the node simply stops putting out beats. Nothing below it takes over quickly enough, so the strip goes flat: a pause of <b>5.2 seconds</b>, the same pause that was reproduced in the clinic when his right carotid sinus was pressed for 8 seconds and he said "this is it".<br><b>Why he gets no warning:</b> a faint that begins with blood pooling takes a minute and gives him time to feel sick and sit down. This one takes three seconds from the razor to the floor, which is how he broke his wrist.'},
    {t: 'The second answer', d: '<b>What you see:</b> the other half of the reflex, which is easy to miss because it is quiet. Along with the message to the heart, the brain cuts the traffic in the sympathetic nerves that hold the body\'s small arteries slightly tightened. They open.<br><b>Why it matters:</b> the heart starts again after a few seconds, but the vessels do not close again with it. His pressure is <b>78/46</b> with a heart that is beating perfectly well, and it creeps back up over a minute or two.<br><b>Reading his test:</b> this is why a pause and a pressure fall are measured separately. Some people have only the slow heart, some only the open vessels, and many have both.'},
    {t: 'With a pacemaker', d: '<b>What you see:</b> a dual-chamber pacemaker under his left collarbone, one lead in the right atrium and one in the right ventricle, and the same razor on his neck.<br><b>What changes:</b> when his own node goes silent the device paces. The longest gap is now about <b>1 second</b>, and you can see the small spike before each beat on the strip. <b>104/60</b> right after the press, then <b>128/72</b>.<br><b>What does not change:</b> the vessels still open a little, so he may still feel light-headed for a moment even though he no longer falls. Pacing is aimed at the pause, not at the vessels, and a device that paces on sensing a sudden drop in rate is the usual choice.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, el = since,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, NRV = '#f0e2b4', ADV = '#e8dcc4', MED = '#c06a70', LUM = '#5a0e16';
    G.bg('#141a24', '#05060a');
    const pulse = Math.max(0, Math.sin(G.t * T * 64 / 60));

    if (n === 0) {   // ---- the fork, cut open, with the gauge in its wall
      c.fillStyle = '#e4d8c0'; c.beginPath();   // the angle of the jaw, for orientation
      c.moveTo(30, 12); c.lineTo(66, 10); c.quadraticCurveTo(84, 92, 150, 116); c.lineTo(268, 134); c.lineTo(262, 168);
      c.lineTo(136, 148); c.quadraticCurveTo(48, 116, 30, 12); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,108,88,.55)'; c.lineWidth = 2; c.stroke();
      G.text(176, 112, 'Angle of the jaw', {fs: 13, col: '#9c9280', raw: 1});
      const CC = [[214, 600], [212, 470], [210, 386]], IN = [[210, 386], [176, 300], [150, 208], [144, 120]], EX = [[210, 386], [268, 306], [296, 214], [300, 126]];
      for (const P2 of [CC, EX, IN]) { G.duct(P2, 56, {wall: ADV, lum: MED, wt: 6}); G.duct(P2, 40, {wall: '#d8949a', lum: LUM, wt: 7}); }
      for (let i = 0; i < 7; i++) { const u = (G.t * .14 + i / 7) % 1, Pp = G.along(CC.concat(IN.slice(1)), u); G.rbc(Pp[0], Pp[1], 11, i, '#8e1a22', .9); }
      for (let i = 0; i < 4; i++) { const u = (G.t * .14 + i / 4) % 1, Pp = G.along(EX, u); G.rbc(Pp[0], Pp[1], 10, i + 4, '#8e1a22', .85); }
      { const gr = 1 + pulse * .07; c.save(); c.translate(182, 322); c.rotate(-.42); c.scale(gr, 1);   // the bulge
        c.fillStyle = ADV; c.beginPath(); c.ellipse(0, 0, 52, 62, 0, 0, T); c.fill();
        c.fillStyle = MED; c.beginPath(); c.ellipse(0, 0, 45, 55, 0, 0, T); c.fill();
        c.fillStyle = LUM; c.beginPath(); c.ellipse(0, 0, 32, 44, 0, 0, T); c.fill(); c.restore();
        c.strokeStyle = NRV; c.lineWidth = 3; c.lineCap = 'round';   // the endings, spread through the outer coat
        for (let i = 0; i < 9; i++) { const a = -2.5 + i * .34, x0 = 182 + Math.cos(a) * 46 * gr, y0 = 322 + Math.sin(a) * 56;
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * 16, y0 + Math.sin(a) * 16);
          for (const d of [-.5, .5]) { c.moveTo(x0 + Math.cos(a) * 16, y0 + Math.sin(a) * 16); c.lineTo(x0 + Math.cos(a + d) * 28, y0 + Math.sin(a + d) * 28); } c.stroke(); } }
      { const NV = [[150, 286], [206, 226], [286, 160], [360, 60]];
        c.strokeStyle = NRV; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 24; i++) { const Pp = G.along(NV, i / 24); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        const fire = (G.t * 64 / 60) % 1;
        if (fire < .38) for (let i = 0; i < 3; i++) { const u = cl(fire / .38 - i * .18); if (u > 0) { const Pp = G.along(NV, u); G.dot(Pp[0], Pp[1], 7, '#ffd76a', 8, 1 - u * .3); } }
        G.text(360, 36, 'to the brainstem', {fs: 13, col: NRV, raw: 1}); }
      { const X = 352, Y = 560, W = 242, H = 120;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X - 4, Y - H - 26, W + 8, H + 32);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'TRAFFIC UP THE NERVE', {fs: 13, col: '#a8f0c0', al: 'left', raw: 1});
        c.strokeStyle = '#8fe0a0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X + 4, Y - 16);
        for (let i = 0; i < 230; i++) { const u = i / 230, tt = G.t - (1 - u) * 3.4, ph = (tt * 64 / 60) % 1;
          const hit = ph < .2 && i % 3 === 0 && hash(i) < .6;
          c.lineTo(X + 6 + u * (W - 12), Y - 16 - (hit ? 16 + hash(i + 2) * 30 : 0)); c.lineTo(X + 7.6 + u * (W - 12), Y - 16); } c.stroke();
        G.text(X + W / 2, Y - H + 40, 'A short burst with every beat', {fs: 13, col: '#cfdbe4', raw: 1}); }
      G.label(182, 322, sh('The carotid sinus: a bulge where the artery forks', 'The carotid sinus'), 250, 178, {fs: 14, col: ADV});
      G.label2(214, 500, 'Common carotid', 90, 560, {fs: 13, col: '#ffb8b0'});
      G.label2(296, 214, 'External branch', 420, 230, {fs: 13, col: '#ffb8b0'});
    } else if (n === 1) {   // ---- the same wall, thick and stiff
      c.fillStyle = '#9c4a54'; c.beginPath(); c.roundRect(24, 92, 560, 76, 18); c.fill();   // the strap muscle over it
      for (let i = 0; i < 34; i++) { c.strokeStyle = 'rgba(40,14,18,.3)'; c.lineWidth = 2; c.beginPath(); c.moveTo(34 + i * 16, 96); c.lineTo(30 + i * 16, 164); c.stroke(); }
      G.text(300, 134, 'THE STRAP MUSCLE OF THE NECK', {fs: 13, col: '#ffd0c4', w: 420});
      c.fillStyle = '#d8c8a8'; c.fillRect(24, 182, 560, 14);
      c.fillStyle = ADV; c.fillRect(24, 196, 560, 58);   // outer coat
      for (let i = 0; i < 46; i++) { c.strokeStyle = 'rgba(150,134,102,.5)'; c.lineWidth = 1.6; c.beginPath();
        c.arc(40 + i * 12, 196 + hash(i) * 52, 7, 0, Math.PI); c.stroke(); }
      c.fillStyle = MED; c.fillRect(24, 254, 560, 86);   // muscle layer
      for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(80,28,34,.3)'; c.beginPath(); c.ellipse(46 + i * 21, 276 + (i % 3) * 26, 9, 4, 0, 0, T); c.fill(); }
      c.fillStyle = '#e8b0a8'; c.fillRect(24, 340, 560, 10);
      c.fillStyle = '#f0d8d0'; c.fillRect(24, 350, 560, 8);   // lining
      { c.fillStyle = '#e0c878'; c.beginPath(); c.ellipse(270, 372, 140, 34, 0, Math.PI, 0); c.fill();   // the plaque
        c.fillStyle = '#f4ecd8'; c.beginPath(); c.ellipse(270, 356, 144, 16, 0, Math.PI, 0); c.fill();
        for (let i = 0; i < 9; i++) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(180 + i * 22, 372 + hash(i) * 14, 4, 0, T); c.fill(); }
      }
      c.fillStyle = LUM; c.fillRect(24, 390, 560, 90);
      for (let i = 0; i < 8; i++) { const u = (G.t * .16 + i / 8) % 1; G.rbc(24 + u * 560, 420 + (i % 3) * 22, 11, i, '#8e1a22', .9); }
      c.fillStyle = 'rgba(8,12,18,.78)'; c.beginPath(); c.roundRect(138, 432, 300, 32, 9); c.fill();
      G.text(288, 454, 'Plaque: mild, with no tight narrowing', {fs: 14, col: '#e8d08a', raw: 1});
      c.strokeStyle = NRV; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const x = 60 + i * 82; c.beginPath(); c.moveTo(x, 252); c.lineTo(x, 214);
        for (const d of [-18, 18]) { c.moveTo(x, 214); c.lineTo(x + d, 200); } c.stroke();
        G.dot(x, 214, 5, NRV, 4, .9); }
      G.label(300, 222, sh('The stretch sensors, in the outer coat', 'The stretch sensors'), 300, 520, {fs: 14, col: NRV});
      G.label2(300, 296, 'A thick, stiff muscle layer: it no longer gives', 300, 566, {fs: 13, col: '#ffd0c4'});
    } else if (n === 2) {   // ---- the razor, and a false alarm
      const pr = cl((since - .6) / 1.6);
      c.fillStyle = '#3a4250'; c.beginPath(); c.arc(300, 330, 214, 0, T); c.fill();   // the neck, cut across
      c.fillStyle = '#d8b898'; c.beginPath(); c.arc(300, 330, 214, 0, T); c.fill();
      c.fillStyle = '#e8d0a8'; c.beginPath(); c.arc(300, 330, 200, 0, T); c.fill();
      c.fillStyle = '#b4807c'; c.beginPath(); c.arc(300, 330, 186, 0, T); c.fill();
      c.fillStyle = '#e4dcc8'; c.beginPath(); c.ellipse(300, 430, 74, 56, 0, 0, T); c.fill();   // the bone behind
      c.fillStyle = '#c8bca0'; c.beginPath(); c.ellipse(300, 430, 52, 36, 0, 0, T); c.fill();
      G.text(300, 498, 'Bone behind', {fs: 13, col: '#9c9280', w: 200});
      c.fillStyle = '#8e3a44'; c.beginPath(); c.ellipse(196, 292, 62, 46, -.5, 0, T); c.fill();   // the strap muscle
      for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(40,14,18,.35)'; c.beginPath(); c.arc(170 + (i % 4) * 18, 272 + Math.floor(i / 4) * 14, 5, 0, T); c.fill(); }
      c.fillStyle = '#3a5a8a'; c.beginPath(); c.ellipse(362, 322, 46, 34 - pr * 6, .2, 0, T); c.fill();   // the jugular vein
      G.text(404, 268, 'Vein', {fs: 13, col: '#8fb8e8', raw: 1});
      { const sx = 1 - pr * .34; c.save(); c.translate(290, 314);   // the artery, squashed
        c.fillStyle = ADV; c.beginPath(); c.ellipse(0, 0, 62 * sx, 62, 0, 0, T); c.fill();
        c.fillStyle = MED; c.beginPath(); c.ellipse(0, 0, 52 * sx, 52, 0, 0, T); c.fill();
        c.fillStyle = LUM; c.beginPath(); c.ellipse(0, 0, 36 * sx, 36, 0, 0, T); c.fill();
        for (let i = 0; i < 5; i++) { const a = G.t * .7 + i * 1.3; G.rbc(Math.cos(a) * 20 * sx, Math.sin(a) * 20, 10, i, '#8e1a22', .9); }
        c.strokeStyle = NRV; c.lineWidth = 3;
        for (let i = 0; i < 10; i++) { const a = i / 10 * T; c.beginPath();
          c.moveTo(Math.cos(a) * 52 * sx, Math.sin(a) * 52); c.lineTo(Math.cos(a) * 66 * sx, Math.sin(a) * 66); c.stroke();
          G.dot(Math.cos(a) * 66 * sx, Math.sin(a) * 66, 4 + pr * 3, pr > .5 ? '#ff7a6a' : NRV, pr * 7, .9); } c.restore(); }
      { c.save(); c.translate(lp(30, 160, pr), 300); c.rotate(.1);   // the razor
        c.fillStyle = '#cfdbe4'; c.beginPath(); c.roundRect(-150, -26, 150, 52, 10); c.fill();
        c.fillStyle = '#8a94a0'; c.beginPath(); c.roundRect(-18, -20, 36, 40, 6); c.fill();
        c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(18, -14); c.lineTo(46, -4); c.lineTo(46, 6); c.lineTo(18, 16); c.closePath(); c.fill(); c.restore(); }
      { const X = 352, Y = 586, W = 244, H = 104;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X - 4, Y - H - 26, W + 8, H + 30);
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'TRAFFIC UP THE NERVE', {fs: 13, col: '#ff9a8a', al: 'left', raw: 1});
        c.strokeStyle = '#ff9a8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + 4, Y - 14);
        for (let i = 0; i < 236; i++) { const u = i / 236, dens = u < .4 ? .2 : .9 * pr + .2 * (1 - pr);
          const hit = i % 2 === 0 && hash(i) < dens;
          c.lineTo(X + 6 + u * (W - 12), Y - 14 - (hit ? 14 + hash(i + 3) * 36 : 0)); c.lineTo(X + 7 + u * (W - 12), Y - 14); } c.stroke(); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(24, 500, 272, 86, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(18, 494, 284, 98);
        G.text(160, 528, 'PRESSURE INSIDE THE ARTERY', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(160, 566, '134/74, unchanged', {fs: 18, col: '#cfdbe4', raw: 1}); }
      G.label(290, 314, pr > .5 ? sh('A dense volley, although nothing inside has changed', 'A dense volley: a false alarm') : sh('Skin, muscle and artery pressed back against the bone', 'Pressed back against the bone'), 300, 72, {fs: 14, col: pr > .5 ? '#ff7a6a' : '#cfdbe4'});
    } else if (n === 3) {   // ---- the answer comes back down the vagus
      c.fillStyle = '#c8a890'; c.beginPath(); c.ellipse(130, 150, 76, 58, -.16, 0, T); c.fill();
      c.fillStyle = '#b89480'; c.beginPath(); c.roundRect(98, 182, 54, 110, 20); c.fill();
      c.strokeStyle = 'rgba(90,60,46,.4)'; c.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(130, 150, 22 + i * 13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      c.fillStyle = '#ffd76a'; c.beginPath(); c.ellipse(152, 166, 17, 13, 0, 0, T); c.fill();
      G.glow(152, 166, 48, '#ffd76a', .22);
      G.text(130, 74, 'BRAINSTEM', {fs: 12, col: '#9fb3c2', w: 200});
      { const IN2 = [[14, 300], [66, 236], [110, 192]];
        c.strokeStyle = NRV; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 16; i++) { const Pp = G.along(IN2, i / 16); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        for (let i = 0; i < 5; i++) { const u = (G.t * .9 + i / 5) % 1, Pp = G.along(IN2, u); G.dot(Pp[0], Pp[1], 6, '#ffd76a', 7, .9); }
        G.text(44, 336, 'The volley arrives', {fs: 13, col: NRV, w: 220}); }
      { const VG = [[150, 210], [196, 306], [252, 374], [310, 400]];
        c.strokeStyle = NRV; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 24; i++) { const Pp = G.along(VG, i / 24); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        for (let i = 0; i < 4; i++) { const u = ((G.t * .5 + i / 4) % 1), Pp = G.along(VG, u); G.dot(Pp[0], Pp[1], 7, '#c8a0ff', 7, .9); }
        G.text(182, 296, 'Vagus', {fs: 14, col: NRV, raw: 1}); }
      { const HX = 388, HY = 444; c.save(); c.translate(HX, HY); c.rotate(.16);
        c.fillStyle = '#7a1c28'; c.beginPath();
        c.moveTo(-62, -30); c.bezierCurveTo(-92, 44, -38, 112, 8, 92); c.bezierCurveTo(62, 70, 78, -8, 52, -42); c.closePath(); c.fill();
        c.fillStyle = '#6e1a24'; c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
        c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill();
        c.strokeStyle = 'rgba(240,170,158,.25)'; c.lineWidth = 3; c.stroke(); c.restore();
        c.fillStyle = '#4a4a50'; c.beginPath(); c.arc(354, 390, 15, 0, T); c.fill();
        c.strokeStyle = '#8a8a94'; c.lineWidth = 2.5; c.stroke();
        G.text(388, 572, 'The sinus node: silent', {fs: 14, col: '#9fb3c2', w: 260}); }
      { const X = 330, Y = 226, W = 266, H = 106, run = (el % 8) / 8;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X - 4, Y - H - 26, W + 8, H + 62);
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'THE PAUSE', {fs: 13, col: '#ff9a8a', al: 'left', raw: 1});
        c.fillStyle = 'rgba(255,122,106,.25)'; c.fillRect(X + 8, Y - 64, (W - 16) * cl((run - .47) / .53 * 1.02), 26);
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.4; c.strokeRect(X + 8, Y - 64, W - 16, 26);
        G.text(X + W / 2, Y - 14, '5.2 seconds', {fs: 20, col: '#ff7a6a', raw: 1}); }
      G.label2(152, 166, 'The reading is taken as true', 230, 92, {fs: 13, col: '#ffd76a'});
    } else if (n === 4) {   // ---- the vessels open, and stay open
      const open = cl((since - .4) / 3.4);
      for (let i = 0; i < 3; i++) G.artery(112 + i * 182, 208, 78, lp(.46, .05, open), {seed: 3 + i * 2});
      G.text(294, 318, sh('The small arteries of the body, letting go', 'The small arteries let go'), {fs: 15, col: '#ff9a8a', w: 520});
      { const HX = 140, HY = 450, bt = Math.abs(Math.sin(G.t * T * 64 / 120)); c.save(); c.translate(HX, HY); c.scale(.72, .72); c.rotate(.16);
        c.fillStyle = G.mix('#8e2430', '#c05060', bt); c.beginPath();
        c.moveTo(-62, -30); c.bezierCurveTo(-92, 44, -38, 112, 8, 92); c.bezierCurveTo(62, 70, 78, -8, 52, -42); c.closePath(); c.fill();
        c.fillStyle = G.mix('#7a1c28', '#a03a46', bt); c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
        c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill(); c.restore();
        c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(114, 418, 11, 0, T); c.fill(); G.glow(114, 418, 36, '#ffd76a', .18 + bt * .2);
        G.text(140, 548, sh('Beating again, and beating well', 'Beating again'), {fs: 14, col: g1, w: 230}); }
      { const X = 248, Y = 556, W = 348, H = 132;
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, Y - H, W, H); G.taken(X - 4, Y - H - 26, W + 8, H + 30);
        c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.strokeRect(X, Y - H, W, H);
        G.text(X + 9, Y - H + 16, 'THE PRESSURE AFTERWARDS', {fs: 13, col: '#ff9a8a', al: 'left', raw: 1});
        c.strokeStyle = '#ff9ab0'; c.lineWidth = 2.6; c.beginPath();
        for (let i = 0; i <= 300; i++) { const u = i / 300, lowp = u < .16 ? lp(1, .22, u / .16) : .22 + (u - .16) * .2;
          c.lineTo(X + 8 + u * (W - 16), Y - 22 - lowp * 56 - Math.max(0, Math.sin(u * 150)) * 16 * (.4 + lowp)); } c.stroke();
        G.text(X + 92, Y - 16, '78/46', {fs: 16, col: rd, raw: 1});
        G.text(X + W - 16, Y - 74, 'creeping up', {fs: 14, col: am, al: 'right', raw: 1}); }
      G.label2(294, 208, 'No traffic in the nerves that hold them tight', 300, 80, {fs: 13, col: NRV});
    } else {   // ---- the pacemaker, and what it does and does not fix
      c.fillStyle = '#c8a890'; c.beginPath();   // the chest, with the device under the collarbone
      c.moveTo(20, 158); c.quadraticCurveTo(230, 104, 432, 158); c.lineTo(432, 566); c.lineTo(20, 566); c.closePath(); c.fill();
      c.fillStyle = '#e4d8c0'; c.beginPath(); c.roundRect(48, 176, 268, 24, 12); c.fill();
      G.text(120, 162, 'Collarbone', {fs: 13, col: '#7a6f5e', raw: 1});
      c.fillStyle = '#cfd6de'; c.beginPath(); c.roundRect(74, 212, 98, 68, 14); c.fill();
      c.strokeStyle = '#8a94a0'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#8a94a0'; c.beginPath(); c.roundRect(160, 226, 22, 40, 7); c.fill();
      { const RA = [[180, 242], [252, 290], [296, 344], [288, 384]], RV = [[180, 254], [262, 316], [310, 392], [292, 452]];
        for (const P2 of [RA, RV]) G.duct(P2, 9, {wall: '#dfe6ec', lum: '#8c939b', wt: 2});
        c.save(); c.translate(340, 392); c.rotate(.16); c.scale(.86, .86);
        c.fillStyle = '#9c2a36'; c.beginPath();
        c.moveTo(-62, -30); c.bezierCurveTo(-92, 44, -38, 112, 8, 92); c.bezierCurveTo(62, 70, 78, -8, 52, -42); c.closePath(); c.fill();
        c.fillStyle = '#8e2430'; c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
        c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill();
        c.strokeStyle = 'rgba(240,170,158,.3)'; c.lineWidth = 3; c.stroke(); c.restore();
        const ph = (el * .6) % 1;
        if (ph < .1) G.glow(288, 384, 44, '#7fd8ff', .55);
        if (ph > .14 && ph < .24) G.glow(292, 452, 44, '#7fd8ff', .55); }
      { c.save(); c.translate(392, 128); c.rotate(-.5);   // the razor again
        c.fillStyle = '#cfdbe4'; c.beginPath(); c.roundRect(0, -20, 110, 40, 10); c.fill();
        c.fillStyle = '#eef4fa'; c.beginPath(); c.moveTo(-6, -11); c.lineTo(-32, -4); c.lineTo(-32, 5); c.lineTo(-6, 13); c.closePath(); c.fill(); c.restore();
        G.text(300, 76, 'The same press on his neck', {fs: 13, col: '#cfdbe4', w: 260}); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(444, 200, 152, 182, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(438, 194, 164, 194);
        G.artery(520, 286, 54, .2, {seed: 5});
        G.text(520, 366, sh('The vessels still open a little', 'Still a little open'), {fs: 13, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(444, 396, 152, 140, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(438, 390, 164, 152);
        G.text(520, 428, 'Longest gap 1 s', {fs: 14, col: g1, raw: 1});
        G.text(520, 470, '104/60', {fs: 18, col: am, raw: 1}); G.text(520, 508, 'then 128/72', {fs: 16, col: g1, raw: 1}); }
      G.label(123, 246, sh('A dual chamber pacemaker, under the collarbone', 'Dual chamber pacemaker'), 150, 596 - 26, {fs: 14, col: '#e8eef4'});
      G.label2(262, 316, 'Two leads: right atrium and right ventricle', 300, 562 - 26, {fs: 13, col: '#7fd8ff'});
    }
    // ---------------------------------------------------------------- the strip
    { const per = 60 / 64;
      if (n === 3) { for (let cyc = -2; cyc <= 0; cyc++) { const base = D.at + (Math.floor(el / 8) + cyc) * 8;
          for (let i = 0; i < 4; i++) { const tt = base + i * per; if (tt > 0 && tt <= G.t) beats.push({t: tt, p: 1}); } } }
      else if (n === 5) { for (let cyc = -2; cyc <= 0; cyc++) { const base = D.at + (Math.floor(el / 8) + cyc) * 8;
          for (let i = 0; i < 4; i++) { const tt = base + i * per; if (tt > 0 && tt <= G.t) beats.push({t: tt, p: 1}); }
          for (let i = 0; i < 5; i++) { const tt = base + 3.75 + 1 + i; if (tt > 0 && tt <= G.t) beats.push({t: tt, spike: 1, wide: 1, p: 1}); } } }
      else { for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor(el / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1}); } }
      G.ecg(620, 44, 356, 180, beats, ['EKG: 64 a minute, PR 0.19 s', 'EKG: 64 a minute, PR 0.19 s', 'EKG: 64 a minute, for one more second',
        'EKG: the heart stops for 5.2 seconds', 'EKG: beating again at 64, with the pressure still low', 'EKG: paced beats, the longest gap 1 second'][n]); }
    const rows = n === 0 ? [['64 a minute, 134/74', wt], ['A bulge where the artery forks', wt], ['Stretch sensors in its outer coat', am], ['A short burst up the nerve with every beat', wt]]
      : n === 1 ? [['64 a minute, 134/74', wt], ['Seventy-four years of wear: a stiff wall', am], ['Mild plaque, no tight narrowing', wt], ['Skin, fat and one muscle lie over it', wt]]
      : n === 2 ? [['The razor presses it back against the bone', am], ['A dense volley up the nerve', rd], ['134/74: nothing inside has changed', rd], ['A false alarm', rd]]
      : n === 3 ? [['The brainstem answers along the vagus', rd], ['The sinus node goes silent', rd], ['A pause of 5.2 seconds', rd], ['Three seconds from the razor to the floor', am]]
      : n === 4 ? [['The second answer: the vessels open', am], ['They stay open after the heart restarts', rd], ['78/46, then creeping up', rd], ['Measured apart from the pause on his test', wt]]
      : [['A dual chamber pacemaker', g1], ['The same press: longest gap 1 second', g1], ['The vessels still open a little', am], ['104/60, then 128/72', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'silentnerve', sim: 'heart', lv: 'Cell', title: 'The nerve ending that never answers', zin: 'myo-ap', zout: 'body',
  kw: /orthostat|standing.{0,20}(press|dizzy)|parkinson.{0,20}(press|faint)|midodrine|autonomic failure/i,
  src: [['Cardiac sympathetic denervation and the stages of Parkinson disease (2008)', P('18442129')],
    ['Tyrosine hydroxylase and alpha-synuclein in chronic autonomic failure (2018)', P('29396794')],
    ['Midodrine in neurogenic orthostatic hypotension: a placebo-controlled study (1993)', P('7687093')],
    ['Splanchnic venous compression for orthostatic hypotension (2016)', P('27271310')]],
  steps: [{t: 'Lying flat', d: '<b>What you see:</b> him lying down, with his blood spread evenly along him, and one small artery of his belly beside him. That artery is half tightened, which is where a small artery normally sits: never fully open, never shut.<br><b>His numbers lying down:</b> <b>146/82</b>, pulse <b>76</b>. That pressure is <b>high</b>, and that is part of this illness rather than a separate one. Nerves that cannot adjust the vessels leave them over-tightened when he is flat, which is why the head of his bed is raised and why no midodrine is given near bedtime.<br><b>The background:</b> six years of Parkinson disease, and tamsulosin started two months ago for his prostate.'},
    {t: 'He stands up', d: '<b>What you see:</b> the moment he gets up. Blood has weight, and standing hands about <b>700 mL</b> of it to the veins of his belly and legs within seconds. The splanchnic veins of the belly hold most of it; this is why knee-high stockings alone do so little.<br><b>What a working body does next:</b> inside one or two heartbeats it tightens those veins and the small arteries, and speeds the heart a little. Nothing is lost.<br><b>What happens to him:</b> <b>104/60</b> after a minute, and his vision grays at the edges.'},
    {t: 'The order is sent', d: '<b>What you see:</b> the sensing half of the reflex, which works perfectly in him. The stretch sensors in his neck feel the pressure fall and send <b>fewer</b> signals up. The brainstem reads that correctly and writes the right order: tighten the vessels.<br><b>Where the order goes:</b> down the spinal cord, out to a chain of relay stations beside the spine, and on along thin nerves to every small artery and vein of the belly and legs.<br><b>Where it fails:</b> at the very end. The order is sent. Nothing answers it.'},
    {t: 'Inside the ending', d: '<b>What you see:</b> the last millimetre of that nerve, swollen against the muscle of a vessel wall, and this is where his illness lives.<br><b>Inside the ending:</b> clumps of <b>alpha-synuclein</b>, the same protein that clumps in the brain in Parkinson disease. It clumps in these peripheral nerve endings too. The machinery that makes and packs norepinephrine is largely gone with it: there are hardly any full vesicles left, and when the order arrives almost nothing is released.<br><b>On the muscle opposite:</b> the <b>alpha-1 receptors</b> that would have caught it. Some of them are plugged by his <b>tamsulosin</b>, which was prescribed for his prostate and blocks exactly this receptor. The vessel stays wide.'},
    {t: 'The heart, half empty', d: '<b>What you see:</b> his heart with much less blood coming back to it. The muscle is normal and squeezes normally; there is simply less in it, so each beat carries less and the pressure falls further. <b>88/52</b> after three minutes.<br><b>The clue in the pulse:</b> <b>82</b>. A healthy person losing 58 mmHg would be running at 110 or more. His rose by 6 beats for a fall of 58, about 0.1 beats per mmHg; under 0.5 points to failing nerves rather than an empty circulation.<br><b>Why even the heart will not answer:</b> the same protein clumps in the sympathetic endings on the heart itself. In Parkinson disease these endings are lost early, often before the movement problems are obvious.'},
    {t: 'Something to fill the gap', d: '<b>What you see:</b> the same receptor, no longer plugged: his tamsulosin was stopped, and a urologist can offer something that does not open vessels.<br><b>Midodrine</b> is swallowed as a prodrug and turned in the blood into the active form drawn here. It sits directly on the alpha-1 receptor and does the job the missing nerve signal would have done: the muscle shortens and the vessel narrows. It lasts about four hours, which is why it is taken in the morning and early afternoon and never within four hours of lying down.<br><b>The binder</b> presses the belly, where most of the pooled blood sits, and pushes it back toward the heart.<br><b>Standing: 122/72, pulse 78.</b> The aim is to stand up safely, not a perfect number.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step, el = since,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, NRV = '#f0e2b4', SYN = '#c86ab0', NE = '#8fd0ff', MID = '#6cf09a';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);

    if (n === 0) {   // ---- lying flat, and the blood spread along him
      c.fillStyle = '#2a3240'; c.beginPath(); c.roundRect(34, 232, 560, 34, 10); c.fill();   // the bed
      c.strokeStyle = '#3c4858'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#46566f'; c.lineWidth = 74; c.lineCap = 'round';   // trunk
      c.beginPath(); c.moveTo(168, 176); c.lineTo(336, 180); c.stroke();
      c.lineWidth = 46; c.beginPath(); c.moveTo(336, 186); c.lineTo(470, 196); c.stroke();   // thighs
      c.lineWidth = 34; c.beginPath(); c.moveTo(470, 196); c.lineTo(566, 204); c.stroke();   // lower legs
      c.lineWidth = 22; c.beginPath(); c.moveTo(204, 214); c.quadraticCurveTo(280, 244, 344, 224); c.stroke();   // arm
      c.lineWidth = 34; c.beginPath(); c.moveTo(130, 178); c.lineTo(170, 176); c.stroke();   // neck
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(96, 172, 36, 0, T); c.fill();
      c.fillStyle = '#6a5a4a'; c.beginPath(); c.arc(96, 166, 36, Math.PI * .92, Math.PI * 2.02); c.fill();
      c.fillStyle = '#3a2a22'; c.beginPath(); c.arc(84, 176, 3.4, 0, T); c.fill();
      c.fillStyle = '#20282f'; c.fillRect(0, 266, 610, 10);
      for (let i = 0; i < 14; i++) { const x = 164 + (i % 7) * 26, y = 164 + Math.floor(i / 7) * 30;   // blood, inside him
        G.rbc(x + Math.sin(G.t * .6 + i) * 5, y, 10, i, '#8e1a22', .9); }
      for (let i = 0; i < 4; i++) G.rbc(352 + i * 30 + Math.sin(G.t * .6 + i) * 4, 188, 9, i + 7, '#8e1a22', .9);
      for (let i = 0; i < 3; i++) G.rbc(486 + i * 28 + Math.sin(G.t * .6 + i) * 4, 200, 8, i + 2, '#8e1a22', .9);
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(40, 300, 256, 240, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(34, 294, 268, 252);
        G.text(168, 330, sh('ONE SMALL ARTERY OF HIS BELLY', 'A BELLY ARTERY'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.artery(168, 424, 76, .45, {seed: 4});
        G.text(168, 522, sh('Half tightened, as it should be', 'Half tightened'), {fs: 14, col: '#cfdbe4', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(330, 300, 250, 240, 14); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(324, 294, 262, 252);
        G.text(455, 334, 'LYING DOWN', {fs: 13, col: '#9fb3c2', raw: 1});
        G.text(455, 388, '146/82', {fs: 30, col: am, raw: 1});
        G.text(455, 430, 'pulse 76', {fs: 18, col: '#cfdbe4', raw: 1});
        if (!G.narrow) { G.text(455, 486, 'High when he is flat:', {fs: 13, col: am, raw: 1});
          G.text(455, 510, 'part of the same illness', {fs: 13, col: am, raw: 1}); }
        else G.text(455, 492, 'High when flat', {fs: 14, col: am, raw: 1}); }
      G.label2(330, 180, 'Blood spread evenly along him', 330, 86, {fs: 13, col: '#ff9a8a'});
    } else if (n === 1) {   // ---- he stands, and 700 mL sinks
      const sink = cl((since - .5) / 3.4);
      c.strokeStyle = '#46566f'; c.lineWidth = 52; c.lineCap = 'round';
      c.beginPath(); c.moveTo(156, 120); c.lineTo(156, 290); c.stroke();
      c.lineWidth = 34; c.beginPath(); c.moveTo(150, 290); c.lineTo(140, 480); c.stroke();
      c.beginPath(); c.moveTo(166, 290); c.lineTo(182, 480); c.stroke();
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(156, 74, 32, 0, T); c.fill();
      c.fillStyle = '#6a5a4a'; c.beginPath(); c.arc(156, 68, 32, Math.PI * .95, Math.PI * 2.05); c.fill();
      c.fillStyle = '#20282f'; c.fillRect(0, 504, 610, 12);
      { c.fillStyle = G.rgba('#7a1a38', .35 + sink * .45); c.beginPath(); c.ellipse(158, 268, 54, 46, 0, 0, T); c.fill();
        c.strokeStyle = G.rgba('#c86a8a', .6); c.lineWidth = 2.5; c.stroke();
        for (let i = 0; i < 9; i++) { const u = cl(sink * 1.4 - i * .1); if (u <= 0) continue;
          G.rbc(126 + (i % 3) * 32, lp(168, 252 + (i % 3) * 10, u), 10, i, '#6a2a58', .9); }
        for (let i = 0; i < 8; i++) { const u = cl(sink * 1.2 - i * .12); if (u <= 0) continue;
          G.rbc(i % 2 ? 146 - i : 172 + i, lp(300, 340 + i * 17, u), 9, i + 3, '#6a2a58', .85); } }
      for (let i = 0; i < 4; i++) { const u = (G.t * .4 + i / 4) % 1; G.arrow(240, lp(150, 400, u), 240, lp(176, 426, u), '#7aa8d8', 4, .7); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(284, 150, 168, 210, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(278, 144, 180, 222);
        G.text(368, 180, 'WHAT SINKS', {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(342, 198, 52, 120);
        c.fillStyle = '#6a2a58'; c.fillRect(342, 318 - 120 * sink, 52, 120 * sink);
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.4; c.strokeRect(342, 198, 52, 120);
        G.text(368, 344, Math.round(700 * sink) + ' mL', {fs: 18, col: '#c86a8a', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(284, 386, 296, 154, 14); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(278, 380, 308, 166);
        G.text(432, 420, sh('STANDING, AFTER ONE MINUTE', 'AFTER ONE MINUTE'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(432, 476, '104/60', {fs: 30, col: rd, raw: 1});
        G.text(432, 514, sh('and his vision grays', 'vision grays'), {fs: 14, col: am, raw: 1}); }
      LB(158, 268, sh('Most of it waits in the veins of the belly', 'Most of it in the belly'), 170, 596 - 28, {fs: 14, col: '#c86a8a'});
    } else if (n === 2) {   // ---- the order is written, and sent
      c.fillStyle = '#c8a890'; c.beginPath(); c.ellipse(118, 112, 64, 50, -.16, 0, T); c.fill();
      c.fillStyle = '#b89480'; c.beginPath(); c.roundRect(90, 142, 52, 74, 18); c.fill();
      G.text(118, 48, 'BRAINSTEM', {fs: 12, col: '#9fb3c2', raw: 1});
      { c.fillStyle = '#c06a70'; c.beginPath(); c.ellipse(240, 146, 26, 40, .2, 0, T); c.fill();   // the sensor in his neck
        c.fillStyle = '#5a0e16'; c.beginPath(); c.ellipse(240, 146, 15, 28, .2, 0, T); c.fill();
        c.strokeStyle = NRV; c.lineWidth = 3;
        for (let i = 0; i < 6; i++) { const a = -1.2 + i * .42; c.beginPath();
          c.moveTo(240 + Math.cos(a) * 24, 146 + Math.sin(a) * 38); c.lineTo(240 + Math.cos(a) * 38, 146 + Math.sin(a) * 52); c.stroke(); }
        const NU = [[216, 130], [178, 116], [150, 112]];
        c.strokeStyle = NRV; c.lineWidth = 7; c.beginPath();
        for (let i = 0; i <= 14; i++) { const Pp = G.along(NU, i / 14); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        if ((el * .5) % 1 < .16) { const Pp = G.along(NU, ((el * .5) % 1) / .16); G.dot(Pp[0], Pp[1], 6, '#ffd76a', 7, .9); }
        G.text(256, 206, sh('Fewer signals from the neck', 'Fewer signals'), {fs: 13, col: NRV, w: 240}); }
      { c.fillStyle = '#e4d8c0'; c.beginPath(); c.roundRect(96, 216, 42, 330, 16); c.fill();   // the spinal cord in its column
        c.fillStyle = '#d0c4a8'; for (let i = 0; i < 8; i++) { c.beginPath(); c.roundRect(90, 226 + i * 40, 54, 30, 7); c.fill();
          c.strokeStyle = 'rgba(120,108,88,.5)'; c.lineWidth = 1.4; c.stroke(); }
        c.fillStyle = '#f0e6d0'; c.fillRect(110, 216, 14, 330);
        const run = (el * .5) % 1;
        if (run > .16 && run < .62) G.dot(117, lp(216, 470, (run - .16) / .46), 8, '#ffd76a', 9, 1);
        G.text(118, 576, 'Spinal cord', {fs: 13, col: '#9c9280', raw: 1}); }
      { for (let i = 0; i < 3; i++) { const y = 300 + i * 80;   // the chain beside the spine, and a thin nerve out
          c.fillStyle = NRV; c.beginPath(); c.ellipse(186, y, 22, 17, 0, 0, T); c.fill();
          c.strokeStyle = 'rgba(150,134,102,.7)'; c.lineWidth = 1.6; c.stroke();
          c.strokeStyle = NRV; c.lineWidth = 4; c.beginPath(); c.moveTo(144, y - 4); c.lineTo(166, y); c.stroke(); }
        c.strokeStyle = NRV; c.lineWidth = 4; c.beginPath(); c.moveTo(186, 300); c.lineTo(186, 460); c.stroke();
        const NO = [[206, 380], [300, 392], [400, 404], [470, 414]];
        c.strokeStyle = NRV; c.lineWidth = 6; c.beginPath();
        for (let i = 0; i <= 18; i++) { const Pp = G.along(NO, i / 18); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        const run = (el * .5) % 1;
        if (run > .62) { const Pp = G.along(NO, cl((run - .62) / .3)); G.dot(Pp[0], Pp[1], 7, '#ffd76a', 8, 1); }
        G.text(300, 350, sh('Out to every small artery and vein', 'Out to the vessels'), {fs: 13, col: NRV, w: 300}); }
      G.artery(520, 414, 64, .45, {seed: 6});
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(330, 490, 256, 86, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(324, 484, 268, 98);
        G.text(458, 524, 'The order is sent.', {fs: 16, col: '#cfdbe4', raw: 1});
        G.text(458, 554, 'Nothing answers it.', {fs: 16, col: rd, raw: 1}); }
      G.label2(118, 112, 'The brainstem writes the right order', 200, 72, {fs: 13, col: '#ffd76a'});
    } else if (n === 3) {   // ---- the ending itself: clumps inside, plugged receptors opposite
      const fire = (el * .45) % 1;
      c.fillStyle = '#e8dcc4'; c.beginPath();   // the swollen ending
      c.moveTo(20, 96); c.lineTo(180, 96); c.bezierCurveTo(300, 96, 330, 140, 330, 208);
      c.bezierCurveTo(330, 276, 260, 300, 176, 300); c.lineTo(20, 300); c.closePath(); c.fill();
      c.strokeStyle = '#b8a880'; c.lineWidth = 3; c.stroke();
      for (let i = 0; i < 7; i++) { const x = 70 + (i % 4) * 66, y = 136 + Math.floor(i / 4) * 72;   // alpha-synuclein clumps
        c.save(); c.translate(x, y); c.rotate(hash(i) * T);
        c.strokeStyle = SYN; c.lineWidth = 5; c.lineCap = 'round';
        for (let k = 0; k < 5; k++) { c.beginPath();
          for (let q = 0; q <= 12; q++) c.lineTo(-24 + q * 4, Math.sin(q * 1.1 + k * 1.7) * 11 + k * 4 - 8); c.stroke(); }
        c.restore(); }
      for (let i = 0; i < 3; i++) { const x = 250 - i * 16, y = 236 + i * 22;   // the few vesicles that are left
        c.fillStyle = 'rgba(143,208,255,.25)'; c.beginPath(); c.arc(x, y, 15, 0, T); c.fill();
        c.strokeStyle = NE; c.lineWidth = 2.5; c.stroke();
        for (let k = 0; k < 2; k++) G.dot(x - 5 + k * 10, y, 4, NE, 4, .9); }
      { const sent = fire < .2; if (sent) for (let i = 0; i < 2; i++) G.dot(lp(300, 330, fire / .2), 300 + i * 14, 4, NE, 5, 1 - fire / .2); }
      c.fillStyle = '#8e4450'; c.beginPath(); c.roundRect(20, 372, 570, 150, 36); c.fill();   // the muscle cell of the wall
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 20; i++) { c.strokeStyle = 'rgba(255,198,188,.14)'; c.lineWidth = 3; c.beginPath();
        c.moveTo(40 + i * 28, 378); c.lineTo(30 + i * 28, 516); c.stroke(); }
      c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(120, 446, 34, 18, 0, 0, T); c.fill();
      for (let i = 0; i < 6; i++) { const x = 120 + i * 80, plug = i % 2 === 1;   // alpha-1 receptors, some plugged
        c.fillStyle = '#e8c0a8'; c.beginPath(); c.roundRect(x - 20, 356, 40, 32, 9); c.fill();
        c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(x - 8, 356, 16, 18, 5); c.fill();
        if (plug) { c.fillStyle = '#7fb0ff'; c.beginPath(); c.roundRect(x - 11, 348, 22, 22, 7); c.fill();
          c.strokeStyle = '#cfe4ff'; c.lineWidth = 1.6; c.stroke(); } }
      G.text(396, 468, sh('The muscle stays long: the vessel stays wide', 'It stays long: the vessel stays wide'), {fs: 15, col: rd, w: 330});
      LB(120, 170, sh('Clumps of alpha-synuclein fill the ending', 'Alpha-synuclein clumps'), 210, 64, {fs: 14, col: SYN});
      LB(250, 236, sh('Hardly any norepinephrine left to send', 'Almost nothing left to send'), 300, 330, {fs: 13, col: NE});
      G.label2(200, 356, 'Alpha-1 receptors, some plugged by tamsulosin', 330, 560, {fs: 13, col: '#7fb0ff'});
    } else if (n === 4) {   // ---- the heart: normal muscle, too little in it, and its own nerves quiet
      const ph = (G.t * 82 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
      { c.save(); c.translate(216, 296); c.scale(1.5, 1.5); c.rotate(.16);
        c.strokeStyle = '#9c2a36'; c.lineWidth = 22; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4, -64); c.quadraticCurveTo(14, -118, -42, -124); c.stroke();
        c.strokeStyle = '#4a6a9a'; c.lineWidth = 18;
        c.beginPath(); c.moveTo(-34, -70); c.quadraticCurveTo(-64, -102, -98, -88); c.stroke();
        c.fillStyle = G.mix('#7a1c28', '#a03a46', sq); c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
        c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill();
        c.fillStyle = G.mix('#8e2430', '#c05060', sq); c.beginPath();
        c.moveTo(-62, -30); c.bezierCurveTo(-92, 44, -38, 112, 8, 92); c.bezierCurveTo(62, 70, 78, -8, 52, -42); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(240,170,158,.35)'; c.lineWidth = 3; c.stroke();
        c.save(); c.beginPath(); c.ellipse(-2, 22, 44 - sq * 16, 54 - sq * 16, .1, 0, T); c.clip();
        c.fillStyle = '#3a060c'; c.fillRect(-60, -40, 120, 140);
        c.fillStyle = '#9c1a26'; c.fillRect(-60, 22 + 54 * .44, 120, 140); c.restore();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 4; c.beginPath(); c.ellipse(-2, 22, 44 - sq * 16, 54 - sq * 16, .1, 0, T); c.stroke();
        c.setLineDash([5, 6]); c.strokeStyle = G.rgba(SYN, .75); c.lineWidth = 3;   // its own endings, quiet
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-70 + i * 34, -34 + i * 14); c.lineTo(-40 + i * 34, 24 + i * 12); c.stroke(); }
        c.setLineDash([]); c.restore(); }
      G.text(216, 466, sh('Normal muscle, normal squeeze, less in it', 'Normal muscle, less in it'), {fs: 15, col: '#ff9a8a', w: 380});
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(388, 110, 202, 172, 14); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(382, 104, 214, 184);
        G.text(489, 144, sh('AFTER THREE MINUTES', 'AT THREE MINUTES'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(489, 196, '88/52', {fs: 30, col: rd, raw: 1});
        G.text(489, 240, 'pulse only 82', {fs: 16, col: am, raw: 1}); }
      { const X = 388, Y = 530, W = 202, H = 180;
        c.fillStyle = 'rgba(8,14,20,.9)'; c.fillRect(X, Y - H, W, H); G.taken(X - 6, Y - H - 24, W + 12, H + 30);
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.strokeRect(X, Y - H, W, H);
        G.text(X + W / 2, Y - H + 22, sh('BEATS PER mmHg LOST', 'BEATS PER mmHg'), {fs: 12, col: '#9fb3c2', raw: 1});
        for (let i = 0; i < 2; i++) { const v = i ? .1 : .6, y = Y - 92 + i * 58;
          c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(X + 16, y, 170, 22);
          c.fillStyle = i ? rd : g1; c.fillRect(X + 16, y, 170 * cl(v / .8), 22);
          G.text(X + 16, y - 14, i ? 'Him: 0.1' : 'Healthy: over 0.5', {fs: 13, col: i ? rd : g1, al: 'left', raw: 1}); }
        G.text(X + W / 2, Y - 18, sh('Under 0.5: failing nerves', 'Under 0.5: nerves'), {fs: 13, col: am, raw: 1}); }
      G.label2(180, 256, 'Its own sympathetic endings are quiet too', 190, 92, {fs: 13, col: SYN});
    } else {   // ---- the receptor filled from outside, and a belt on the belly
      const on = cl((since - .8) / 2.6);
      c.fillStyle = '#8e4450'; c.beginPath(); c.roundRect(20, 300, 420, 150 + on * 40, 36); c.fill();
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 15; i++) { c.strokeStyle = 'rgba(255,198,188,.16)'; c.lineWidth = 3; c.beginPath();
        c.moveTo(40 + i * 27, 306); c.lineTo(30 + i * 27, 444 + on * 40); c.stroke(); }
      c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(110, 372, 34, 18, 0, 0, T); c.fill();
      for (let i = 0; i < 5; i++) { const x = 104 + i * 80;
        c.fillStyle = '#e8c0a8'; c.beginPath(); c.roundRect(x - 20, 284, 40, 32, 9); c.fill();
        c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(x - 8, 284, 16, 18, 5); c.fill();
        if (on > .2 + i * .1) { c.fillStyle = MID; c.beginPath(); c.roundRect(x - 11, 276, 22, 22, 7); c.fill();
          c.strokeStyle = '#dff6e6'; c.lineWidth = 1.6; c.stroke(); G.glow(x, 290, 36, MID, .2); }
        else { const u = cl((on - i * .1) / .2); G.dot(x, lp(180, 286, u), 9, MID, 8, .9); } }
      for (let i = 0; i < 3; i++) { const x = 160 + i * 110, u = cl((since - .3) / 1.4);   // the plugs leaving
        if (u < 1) { c.fillStyle = G.rgba('#7fb0ff', 1 - u); c.beginPath(); c.roundRect(x - 11, lp(276, 150, u), 22, 22, 7); c.fill(); } }
      G.text(230, 390, sh('The muscle shortens: the vessel narrows', 'It shortens: the vessel narrows'), {fs: 15, col: MID, w: 380});
      { c.strokeStyle = '#46566f'; c.lineWidth = 34; c.lineCap = 'round';   // him, with the binder
        c.beginPath(); c.moveTo(512, 112); c.lineTo(512, 236); c.stroke();
        c.lineWidth = 22; c.beginPath(); c.moveTo(506, 236); c.lineTo(498, 340); c.stroke();
        c.beginPath(); c.moveTo(518, 236); c.lineTo(530, 340); c.stroke();
        c.fillStyle = '#c89a82'; c.beginPath(); c.arc(512, 84, 22, 0, T); c.fill();
        c.fillStyle = '#6a5a4a'; c.beginPath(); c.arc(512, 80, 22, Math.PI * .95, Math.PI * 2.05); c.fill();
        c.fillStyle = 'rgba(200,170,120,.85)'; c.beginPath(); c.roundRect(478, 186, 70, 46, 10); c.fill();
        c.strokeStyle = '#8a7450'; c.lineWidth = 2.5; c.stroke();
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(478, 196 + i * 14); c.lineTo(548, 196 + i * 14); c.stroke(); }
        G.arrow(474, 209, 494, 209, '#e0c878', 4); G.arrow(552, 209, 532, 209, '#e0c878', 4);
        G.text(512, 270, sh('A binder on the belly', 'A binder'), {fs: 13, col: '#e0c878', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(452, 420, 144, 134, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(446, 414, 156, 146);
        G.text(524, 452, 'STANDING', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(524, 496, '122/72', {fs: 24, col: g1, raw: 1});
        G.text(524, 532, 'pulse 78', {fs: 16, col: g1, raw: 1}); }
      LB(216, 284, sh('Midodrine sits where the signal should have landed', 'Midodrine sits on the receptor'), 230, 92, {fs: 14, col: MID});
      G.label2(160, 200, 'The tamsulosin plugs are gone', 150, 156, {fs: 13, col: '#7fb0ff'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = [76, 81, 82, 82, 82, 78][n], per = 60 / hr;
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, ['EKG: 76 a minute, lying flat', 'EKG: 81 a minute after one minute up',
        'EKG: 82 a minute: the rise that should be 30 is 6', 'EKG: 82 a minute, unchanged', 'EKG: 82 a minute, with 88/52', 'EKG: 78 a minute, standing at 122/72'][n]); }
    const rows = n === 0 ? [['Lying flat: 146/82, pulse 76', wt], ['High when he lies down: the same illness', am], ['His small arteries sit half tightened', wt], ['Parkinson disease for six years', wt]]
      : n === 1 ? [['He stands up', wt], ['About 700 mL sinks into belly and legs', am], ['104/60 after one minute', rd], ['His vision grays at the edges', rd]]
      : n === 2 ? [['Fewer signals from the sensors in his neck', am], ['The brainstem writes the right order', wt], ['Down the cord, out along thin nerves', wt], ['The order is sent. Nothing answers it.', rd]]
      : n === 3 ? [['Clumps of alpha-synuclein fill the ending', rd], ['Hardly any norepinephrine left to send', rd], ['Tamsulosin plugs some of the receptors', am], ['The vessel stays wide', rd]]
      : n === 4 ? [['88/52 after three minutes', rd], ['Pulse only 82: 6 beats for a fall of 58', rd], ['0.1 a beat per mmHg, under 0.5', am], ['Its own endings are quiet too', am]]
      : [['Tamsulosin stopped: the plugs are gone', g1], ['Midodrine sits on the receptor itself', g1], ['A binder holds the belly', g1], ['Standing 122/72, pulse 78', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'hourglass', sim: 'heart', lv: 'Organ', title: 'Too little in the glass, and a heart that races',
  zin: 'myo-ap', zout: 'body',
  kw: /postural (orthostatic )?tachycardia|\bPOTS\b|racing heart.{0,24}stand|brain fog.{0,24}upright/i,
  src: [['Blood volume and the renin-aldosterone paradox in POTS (Circulation 2005)', P('15781744')],
    ['Cardiac origins of the postural orthostatic tachycardia syndrome (JACC 2010)', P('20579544')],
    ['Falling brain blood flow comes before the fast breathing and the fast pulse (Hypertension 2014)', P('24711524')],
    ['Exercise training versus propranolol in POTS (Hypertension 2011)', P('21690484')],
    ['A compression garment over the belly reduces the rise in pulse (JACC 2021)', P('33478652')]],
  steps: [{t: 'Not enough in the glass', d: '<b>What you see:</b> her lying down, and beside her two glasses. They stand for the blood her veins hold, and what a healthy woman of her size would hold. Hers is about <b>14 percent</b> lower, which is what careful measurements find in most people with this syndrome.<br><b>Why that happens:</b> the kidney hormone that normally tells the body to hold on to salt and water sits lower than it should for her volume, so she never refills. It is not that she drinks too little.<br><b>Lying down she is fine:</b> <b>114/70</b>, pulse <b>76</b>. Nothing shows until she stands, which is why eight months of this were called anxiety twice.'},
    {t: 'She stands', d: '<b>What you see:</b> her on the left and the healthy outline on the right, both standing. Gravity hands the same amount of blood downward to each of them.<br><b>What the healthy body does:</b> the veins of the legs and belly squeeze down on it and push it back up. Very little is lost.<br><b>What hers does:</b> her veins stay slack and widen, so the blood stays down. Her feet turn <b>purple</b> while she works, which is the pooled blood showing through the skin. She started from a lower volume, so what reaches the heart falls further than it ever should.<br><b>After two minutes standing: 112 a minute.</b> The definition asks for a rise of 30 or more within 10 minutes with no drop in pressure; hers rises 48.'},
    {t: 'A small, strong, half-empty ventricle', d: '<b>What you see:</b> her left ventricle cut open while she stands. The muscle is <b>strong</b>, not weak: it squeezes so completely that the walls nearly touch at the end of each beat. That is the picture of a chamber with too little in it, not a failing one.<br><b>Why it is small:</b> a heart is shaped by what it is given. Months of too little returning blood, and less upright activity, leave the chamber smaller and the muscle lighter than it should be for her size.<br><b>The number that matters:</b> about <b>30 mL</b> leaves with each beat standing, against 70 or so in a healthy woman her age. To carry the same amount per minute with 30 mL a beat, the heart has to beat far more often. The fast pulse is the answer, not the illness.'},
    {t: 'The order to go faster', d: '<b>What you see:</b> her sinus node, the cluster of cells at the top of the right atrium that sets the pace, flooded with <b>norepinephrine</b>. Standing, the level in her blood runs high, which is how a body shouts for more output when each beat carries too little.<br><b>Inside the cell:</b> the transmitter lands on beta-1 receptors. They open the pacemaker current wider, so the slow climb between beats gets steeper, threshold comes sooner, and the next beat arrives earlier.<br><b>What the strip shows:</b> <b>124 a minute</b>, with a normal P wave before every QRS and a normal shape. This is her own sinus node doing exactly what it was asked to do, which is why it must never be burned or suppressed.'},
    {t: 'Why her head feels foggy', d: '<b>What you see:</b> an artery of the brain while she stands. Less blood arrives first; she breathes faster in response, and fast breathing blows off carbon dioxide.<br><b>What carbon dioxide does:</b> it is the strongest everyday control on the width of brain arteries. As it falls from about <b>38 to 30 mmHg</b>, those arteries narrow, and less blood passes for every beat that arrives.<br><b>Why the fog:</b> this is a second, separate loss on top of the pooling, and it tracks the brain fog and light-headedness better than the pulse does. Careful studies found the brain blood flow already falling <b>before</b> the fast breathing and the fast pulse started.'},
    {t: 'Filling the glass again', d: '<b>What you see:</b> the same glass and the same ventricle after three months of the things that actually work.<br><b>Salt and water:</b> 10 to 12 g of salt and 2 to 3 liters a day, where the pressure and kidneys allow it, raise the volume the veins hold.<br><b>A waist-high garment</b> holds the belly, where most of the pooling happens. Pressing the belly was the part that counted in the trial; stockings alone did far less.<br><b>Training that starts lying down:</b> a recumbent bike or rowing, built up over three months, enlarges the chamber and the blood volume. Head to head it beat propranolol. The first weeks feel worse, and she needs to be told that before she starts.<br><b>Standing now: 47 mL a beat, 96 a minute, 116/74.</b>'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, BL = '#9e1f2c', NE = '#8fd0ff', VN = '#5a3a7a';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const glass = (x, top, w, h, fill, name, sub, col) => {   // a glass of blood, for what her veins hold
      c.fillStyle = 'rgba(180,210,230,.08)'; c.beginPath(); c.roundRect(x - w / 2, top, w, h, 12); c.fill();
      const fh = h * fill;
      c.save(); c.beginPath(); c.roundRect(x - w / 2, top, w, h, 12); c.clip();
      c.fillStyle = col; c.fillRect(x - w / 2, top + h - fh, w, fh + 4);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(x, top + h - fh, w / 2, 8, 0, 0, T); c.fill();
      for (let i = 0; i < 7; i++) { const u = (G.t * .14 + i / 7) % 1;
        G.rbc(x - w / 2 + 14 + (i % 3) * (w / 3), top + h - 12 - fh * u * .92, 9, i, '#6e1420', .75); }
      c.restore();
      c.strokeStyle = 'rgba(200,225,240,.55)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - w / 2, top, w, h, 12); c.stroke();
      c.strokeStyle = 'rgba(200,225,240,.25)'; c.lineWidth = 1.2;
      for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + w / 2 - 16, top + h * i / 5); c.lineTo(x + w / 2, top + h * i / 5); c.stroke(); }
      G.text(x, top - 16, name, {fs: 13, col: '#9fb3c2', raw: 1});
      G.text(x, top + h + 30, sub, {fs: 19, col: col === BL ? '#ff9a8a' : '#9be08a', raw: 1});
      G.taken(x - 46, top - 34, 92, 26); G.taken(x - 46, top + h + 10, 92, 30); };
    const LV = (x, y, s, fill, sqz) => {   // the left ventricle, cut open
      c.save(); c.translate(x, y); c.scale(s, s);
      const r = 74 - sqz * 58, rx = 56 - sqz * 46;
      c.fillStyle = '#9c2a36'; c.beginPath(); c.ellipse(0, 0, rx + 44, r + 44, 0, 0, T); c.fill();
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 16; i++) { const a = i / 16 * T; c.strokeStyle = 'rgba(255,198,188,.13)'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(Math.cos(a) * (rx + 8), Math.sin(a) * (r + 8)); c.lineTo(Math.cos(a) * (rx + 42), Math.sin(a) * (r + 42)); c.stroke(); }
      c.fillStyle = '#2a060c'; c.beginPath(); c.ellipse(0, 0, rx, r, 0, 0, T); c.fill();
      c.save(); c.beginPath(); c.ellipse(0, 0, rx, r, 0, 0, T); c.clip();
      c.fillStyle = BL; c.fillRect(-rx, r - 2 * r * fill, rx * 2, 2 * r);
      for (let i = 0; i < 6; i++) G.rbc(-rx + 14 + (i % 3) * rx * .7, r - 2 * r * fill + 16 + Math.floor(i / 3) * 24, 9, i, '#6e1420', .8);
      c.restore();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, rx, r, 0, 0, T); c.stroke();
      for (let i = 0; i < 5; i++) { const a = -1 + i * .5; c.strokeStyle = 'rgba(240,168,154,.5)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(Math.cos(a) * rx * .94, Math.sin(a) * r * .94); c.lineTo(Math.cos(a) * rx * .6, Math.sin(a) * r * .8); c.stroke(); }
      c.restore(); };
    const lady = (x, y, s, ghost, purple, wide) => {   // her, or the healthy outline beside her
      c.save(); c.translate(x, y); c.scale(s, s);
      c.strokeStyle = ghost ? 'rgba(150,200,230,.55)' : '#46566f'; c.lineWidth = 48; c.lineCap = 'round';
      if (ghost) c.setLineDash([10, 9]);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 150); c.stroke();
      c.lineWidth = 38; c.beginPath(); c.moveTo(-10, 150); c.lineTo(-22, 318); c.stroke();
      c.beginPath(); c.moveTo(10, 150); c.lineTo(24, 318); c.stroke();
      c.setLineDash([]);
      c.fillStyle = ghost ? 'rgba(150,200,230,.2)' : '#c89a82'; c.beginPath(); c.arc(0, -44, 30, 0, T); c.fill();
      if (ghost) { c.strokeStyle = 'rgba(150,200,230,.55)'; c.lineWidth = 2.5; c.setLineDash([8, 7]); c.stroke(); c.setLineDash([]); }
      else { c.fillStyle = '#5a4030'; c.beginPath(); c.arc(0, -50, 30, Math.PI * .88, Math.PI * 2.06); c.fill();
        c.fillStyle = '#5a4030'; c.beginPath(); c.ellipse(-26, -22, 12, 26, .3, 0, T); c.fill();
        c.beginPath(); c.ellipse(26, -22, 12, 26, -.3, 0, T); c.fill(); }
      c.strokeStyle = ghost ? 'rgba(130,190,220,.7)' : VN; c.lineWidth = wide ? 10 : 4;   // the veins
      c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 158); c.lineTo(-15, 296); c.stroke();
      c.beginPath(); c.moveTo(6, 158); c.lineTo(17, 296); c.stroke();
      if (!ghost) { c.fillStyle = wide ? 'rgba(90,58,122,.75)' : 'rgba(90,58,122,.3)';
        c.beginPath(); c.ellipse(0, 112, wide ? 46 : 30, wide ? 38 : 26, 0, 0, T); c.fill(); }
      c.fillStyle = purple ? '#7b3a80' : (ghost ? 'rgba(150,200,230,.3)' : '#c89a82');
      c.beginPath(); c.ellipse(-30, 334, 26, 14, .1, 0, T); c.fill();
      c.beginPath(); c.ellipse(32, 334, 26, 14, -.1, 0, T); c.fill();
      if (purple) { c.strokeStyle = '#a868ac'; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.ellipse(-30, 334, 26, 14, .1, 0, T); c.stroke(); }
      c.restore(); };

    if (n === 0) {   // ---- the two glasses
      c.strokeStyle = '#46566f'; c.lineWidth = 42; c.lineCap = 'round';
      c.beginPath(); c.moveTo(96, 124); c.lineTo(206, 126); c.stroke();
      c.lineWidth = 28; c.beginPath(); c.moveTo(206, 128); c.lineTo(316, 134); c.stroke();
      c.fillStyle = '#c89a82'; c.beginPath(); c.arc(66, 122, 25, 0, T); c.fill();
      c.fillStyle = '#5a4030'; c.beginPath(); c.arc(66, 117, 25, Math.PI * .9, Math.PI * 2.04); c.fill();
      c.fillStyle = '#20282f'; c.fillRect(20, 152, 320, 8);
      const u = cl(since / 2.2);
      glass(160, 230, 112, 280, .86 * u, sh('WHAT HER VEINS HOLD', 'HERS'), '86%', BL);
      glass(390, 230, 112, 280, 1 * u, sh('A HEALTHY WOMAN HER SIZE', 'HEALTHY'), '100%', '#b8323f');
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(470, 300, 126, 130, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(464, 294, 138, 142);
        G.text(533, 332, 'LYING FLAT', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(533, 376, '114/70', {fs: 22, col: '#cfdbe4', raw: 1});
        G.text(533, 410, 'pulse 76', {fs: 16, col: '#cfdbe4', raw: 1}); }
      LB(275, 370, sh('About 14 percent less blood in her veins', '14 percent less'), 300, 560, {fs: 15, col: '#ff9a8a'});
    } else if (n === 1) {   // ---- both standing
      const u = cl((since - .5) / 2.6);
      lady(150, 150, .82, 0, u > .5, 1); lady(430, 150, .82, 1, 0, 0);
      c.fillStyle = '#20282f'; c.fillRect(0, 430, 610, 10);
      G.text(150, 478, sh('Her veins stay slack and widen', 'Her veins widen'), {fs: 14, col: VN === VN ? '#c09ae0' : '#c09ae0', w: 250});
      G.text(430, 478, sh('The healthy veins squeeze down', 'Healthy veins squeeze'), {fs: 14, col: '#8fd0ff', w: 230});
      for (let i = 0; i < 4; i++) { const v = (G.t * .5 + i / 4) % 1; G.arrow(240, lp(150, 330, v), 240, lp(176, 356, v), '#c09ae0', 4, .65); }
      for (let i = 0; i < 4; i++) { const v = (G.t * .5 + i / 4) % 1; G.arrow(520, lp(330, 150, v), 520, lp(304, 124, v), '#8fd0ff', 4, .65); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(214, 506, 196, 80, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(208, 500, 208, 92);
        G.text(312, 536, 'AFTER TWO MINUTES UP', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(312, 572, '112 a minute, 112/74', {fs: 17, col: rd, raw: 1}); }
      LB(124, 424, sh('Purple feet: the blood stays down', 'Purple feet'), 110, 74, {fs: 14, col: '#c09ae0'});
      G.label2(430, 150, 'A healthy woman her size', 470, 74, {fs: 13, col: '#8fd0ff'});
    } else if (n === 2) {   // ---- the small strong ventricle
      const ph = (G.t * 124 / 60) % 1, sq = ph < .38 ? Math.sin(ph / .38 * Math.PI) : 0;
      LV(196, 286, 1.12, ph < .38 ? .5 * (1 - ph / .38) : .5 * cl((ph - .38) / .34), sq);
      G.text(196, 470, sh('Strong muscle, and the walls nearly touch', 'Strong: the walls nearly touch'), {fs: 15, col: '#ff9a8a', w: 340});
      { const X = 392, Y = 96, W = 198, H = 250;
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 30, 'OUT WITH EACH BEAT', {fs: 12, col: '#9fb3c2', raw: 1});
        for (let i = 0; i < 2; i++) { const mL = i ? 30 : 70, x = X + 42 + i * 84, h = 140 * mL / 70;
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x - 24, Y + 56, 48, 140);
          c.fillStyle = i ? rd : '#8fd0ff'; c.fillRect(x - 24, Y + 56 + 140 - h, 48, h);
          G.text(x, Y + 222, mL + ' mL', {fs: 16, col: i ? rd : '#8fd0ff', raw: 1});
          G.text(x, Y + 244, i ? 'hers' : 'usual', {fs: 12, col: '#9fb3c2', raw: 1}); } }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(392, 392, 198, 150, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(386, 386, 210, 162);
        G.text(491, 424, 'TO CARRY THE SAME', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(491, 448, 'AMOUNT PER MINUTE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(491, 506, '30 mL x 124', {fs: 19, col: am, raw: 1});
        G.text(491, 532, 'beats a minute', {fs: 13, col: '#cfdbe4', raw: 1}); }
      LB(196, 210, sh('It fills only halfway', 'Fills halfway'), 150, 80, {fs: 14, col: BL});
    } else if (n === 3) {   // ---- norepinephrine at the sinus node
      c.fillStyle = '#7a2a36'; c.beginPath(); c.ellipse(150, 346, 122, 96, -.12, 0, T); c.fill();   // the right atrium
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#4a0e16'; c.beginPath(); c.ellipse(150, 352, 94, 70, -.12, 0, T); c.fill();
      for (let i = 0; i < 12; i++) { const a = hash(i) * T, r = 26 + hash(i + 4) * 44;
        G.rbc(150 + Math.cos(a) * r * 1.2, 352 + Math.sin(a) * r * .8, 9, i, '#8e1a22', .8); }
      { const bt = (G.t * 124 / 60) % 1, on = bt < .16;   // the sinus node, at the top of the atrium
        G.glow(238, 244, on ? 74 : 50, '#ffd76a', on ? .5 : .22);
        c.fillStyle = '#e8d28a'; c.beginPath(); c.ellipse(238, 244, 46, 32, -.3, 0, T); c.fill();
        c.strokeStyle = '#fff0b8'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < 7; i++) { const a = hash(i * 5) * T; c.fillStyle = 'rgba(255,240,184,.85)';
          c.beginPath(); c.ellipse(246 + Math.cos(a) * 27, 182 + Math.sin(a) * 17, 9, 6, a, 0, T); c.fill(); }
        if (on) for (let i = 0; i < 3; i++) { const w = (G.t * 2.4 + i / 3) % 1;
          c.strokeStyle = G.rgba('#ffd76a', .5 * (1 - w)); c.lineWidth = 3;
          c.beginPath(); c.ellipse(238, 244, 46 + w * 86, 32 + w * 64, -.3, 0, T); c.stroke(); } }
      for (let i = 0; i < 4; i++) { const x = 172 + i * 44, y = 186;   // beta-1 receptors on the node
        c.fillStyle = '#e8c0a8'; c.beginPath(); c.roundRect(x - 17, y, 34, 26, 8); c.fill();
        c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(x - 7, y, 14, 15, 5); c.fill();
        const u = ((G.t * .5 + i / 4) % 1);
        if (u < .5) G.dot(x, lp(118, y - 6, u / .5), 8, NE, 8, .95); else G.dot(x, y - 4, 8, NE, 10, 1); }
      G.text(238, 106, sh('Norepinephrine, high when she stands', 'Norepinephrine is high'), {fs: 14, col: NE, w: 290});
      { const pmf = cyc => u => { let q = (u * cyc - G.t * .4) % 1; if (q < 0) q += 1;
          return q < .72 ? .18 + q / .72 * .42 : q < .8 ? .6 + (q - .72) / .08 * .4 : 1 - (q - .8) / .2 * .82; };
        G.screen(330, 96, 260, 110, pmf(2), 'A calm node: 76 a minute', '#8fd0ff');
        G.screen(330, 222, 260, 110, pmf(3.4), 'Hers: the climb is steeper', g1); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(330, 360, 260, 164, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(324, 354, 272, 176);
        G.text(460, 394, 'STANDING', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(460, 440, '124 a minute', {fs: 24, col: rd, raw: 1});
        G.text(460, 476, 'A P wave before every beat', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(460, 502, '112/74: the pressure holds', {fs: 13, col: '#cfdbe4', raw: 1}); }
      LB(238, 244, sh('Her own sinus node, asked to go faster', 'Her own sinus node'), 210, 556, {fs: 14, col: '#ffd76a'});
    } else if (n === 4) {   // ---- the brain artery, and the carbon dioxide
      const nar = cl((since - .6) / 3.4);
      c.fillStyle = '#d8a0b0'; c.beginPath(); c.ellipse(158, 186, 130, 116, 0, 0, T); c.fill();   // the brain
      c.save(); c.beginPath(); c.ellipse(158, 186, 130, 116, 0, 0, T); c.clip();
      c.strokeStyle = 'rgba(150,92,112,.55)'; c.lineWidth = 7;
      for (let i = 0; i < 8; i++) { c.beginPath();
        for (let k = 0; k <= 12; k++) c.lineTo(20 + k * 22, 84 + i * 28 + Math.sin(k * 1.25 + i * 1.7) * 11); c.stroke(); }
      c.restore();
      c.strokeStyle = 'rgba(216,160,176,.6)'; c.lineWidth = 3; c.beginPath(); c.ellipse(158, 186, 130, 116, 0, 0, T); c.stroke();
      { const AR = [[40, 552], [88, 470], [134, 394], [156, 306]];
        G.duct(AR, 27, {wall: 'rgba(180,120,128,.22)', lum: 'rgba(58,10,18,.25)', wt: 2});   // how wide it was
        const w = lp(26, 11, nar);
        G.duct(AR, w, {wall: '#b4565e', lum: '#3a0a12', wt: 3});
        for (let i = 0; i < 7; i++) { const u = (G.t * .2 + i / 7) % 1;
          if (nar > .45 && i % 2) continue; const Pp = G.along(AR, u);
          G.rbc(Pp[0], Pp[1], w * .34, i, '#8e1a22', .9); }
        G.text(96, 420, sh('It was this wide', 'Was this wide'), {fs: 12, col: 'rgba(200,170,180,.8)', raw: 1}); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(336, 96, 254, 196, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(330, 90, 266, 208);
        G.text(463, 128, 'CARBON DIOXIDE IN HER BLOOD', {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(366, 150, 194, 30);
        c.fillStyle = am; c.fillRect(366, 150, 194 * lp(38, 30, nar) / 44, 30);
        G.text(463, 212, lp(38, 30, nar).toFixed(0) + ' mmHg', {fs: 24, col: am, raw: 1});
        G.text(463, 248, sh('She breathes 20 a minute', '20 breaths a minute'), {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(463, 274, 'and blows it off', {fs: 13, col: '#cfdbe4', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(336, 330, 254, 150, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(330, 324, 266, 162);
        G.text(463, 366, 'BLOOD REACHING THE BRAIN', {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(366, 386, 194, 30);
        c.fillStyle = rd; c.fillRect(366, 386, 194 * lp(1, .76, nar), 30);
        G.text(463, 452, 'Less with every beat', {fs: 16, col: rd, raw: 1}); }
      LB(134, 394, sh('The artery narrows as the gas falls', 'The artery narrows'), 150, 566, {fs: 14, col: '#ff9a8a'});
      G.label2(158, 186, 'The fog and the light-headedness live here', 160, 62, {fs: 13, col: '#d8a0b0'});
    } else {   // ---- filled again
      const u = cl((since - .4) / 2.8);
      glass(96, 134, 92, 240, lp(.86, .96, u), sh('WHAT HER VEINS HOLD', 'HERS'), '96%', '#b8323f');
      { c.fillStyle = '#dfe6ee'; c.beginPath(); c.roundRect(36, 464, 46, 62, 9); c.fill();   // salt
        c.fillStyle = '#9fb3c2'; c.beginPath(); c.roundRect(36, 452, 46, 17, 6); c.fill();
        for (let i = 0; i < 5; i++) G.dot(46 + (i % 3) * 15, 436 - Math.floor(i / 3) * 13, 3.4, '#ffffff', 3, .8);
        c.fillStyle = 'rgba(120,190,235,.55)'; c.beginPath(); c.roundRect(110, 448, 46, 78, 11); c.fill();
        c.strokeStyle = '#8fd0ff'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#5aa8e0'; c.beginPath(); c.roundRect(110, 484, 46, 42, 11); c.fill();
        G.text(96, 560, sh('10 to 12 g of salt, 2 to 3 liters a day', 'Salt and water'), {fs: 13, col: g1, raw: 1}); }
      { const ph = (G.t * 96 / 60) % 1, sq = ph < .38 ? Math.sin(ph / .38 * Math.PI) * .74 : 0;
        LV(278, 256, .82, ph < .38 ? .78 * (1 - ph / .38) : .78 * cl((ph - .38) / .34), sq); }
      G.text(278, 394, sh('A bigger chamber, filling further', 'Bigger, filling further'), {fs: 14, col: g1, raw: 1});
      { c.save(); c.translate(452, 452); c.scale(.82, .82);   // the recumbent bike, and the garment
        c.strokeStyle = '#46566f'; c.lineWidth = 34; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-60, 0); c.lineTo(40, -14); c.stroke();
        const pd = G.t * 2.6;
        c.lineWidth = 20; c.beginPath(); c.moveTo(40, -10); c.lineTo(86 + Math.cos(pd) * 16, 16 + Math.sin(pd) * 16); c.stroke();
        c.beginPath(); c.moveTo(40, -2); c.lineTo(86 + Math.cos(pd + Math.PI) * 16, 20 + Math.sin(pd + Math.PI) * 16); c.stroke();
        c.fillStyle = '#c89a82'; c.beginPath(); c.arc(-84, -6, 22, 0, T); c.fill();
        c.fillStyle = '#5a4030'; c.beginPath(); c.arc(-84, -11, 22, Math.PI * .9, Math.PI * 2.04); c.fill();
        c.fillStyle = 'rgba(120,190,235,.8)'; c.beginPath(); c.roundRect(-34, -22, 52, 42, 9); c.fill();
        c.strokeStyle = '#8fd0ff'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-34, -14 + i * 12); c.lineTo(18, -14 + i * 12); c.stroke(); }
        c.strokeStyle = '#6d7b8d'; c.lineWidth = 7; c.beginPath(); c.moveTo(-96, 36); c.lineTo(96, 36); c.stroke();
        c.strokeStyle = '#5a6675'; c.lineWidth = 5;
        c.beginPath(); c.arc(88, 18, 26, 0, T); c.stroke();
        c.restore();
        G.text(452, 530, sh('Training that starts lying down', 'Train lying down first'), {fs: 13, col: g1, raw: 1});
        G.text(452, 560, sh('A waist-high garment over the belly', 'A waist-high garment'), {fs: 13, col: '#8fd0ff', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(386, 96, 206, 150, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(380, 90, 218, 162);
        G.text(489, 130, sh('STANDING, AFTER THREE MONTHS', 'AFTER THREE MONTHS'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(489, 174, '47 mL a beat', {fs: 19, col: g1, raw: 1});
        G.text(489, 206, '96 a minute', {fs: 19, col: g1, raw: 1});
        G.text(489, 234, '116/74', {fs: 16, col: g1, raw: 1}); }
    }
    // ---------------------------------------------------------------- the strip
    { const hr = [76, 112, 124, 124, 124, 96][n], per = 60 / hr;
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1}); }
      G.ecg(620, 44, 356, 180, beats, ['EKG: 76 a minute, lying flat', 'EKG: 112 a minute after two minutes up',
        'EKG: 124 a minute, 30 mL a beat', 'EKG: 124 a minute, a P before every beat', 'EKG: 124 a minute, and 20 breaths',
        'EKG: 96 a minute standing'][n]); }
    const rows = n === 0 ? [['Lying flat: 114/70, pulse 76', wt], ['Her veins hold about 14% less blood', am], ['The salt-holding hormone sits too low', am], ['Nothing shows until she stands', wt]]
      : n === 1 ? [['Two minutes standing: 112 a minute', rd], ['Her veins stay slack and widen', am], ['Her feet turn purple', am], ['A rise of 48, with no fall in pressure', rd]]
      : n === 2 ? [['Strong muscle, small chamber, half full', am], ['About 30 mL a beat, against 70', rd], ['The walls nearly touch at the end', wt], ['The fast pulse is the answer, not the illness', wt]]
      : n === 3 ? [['Norepinephrine runs high when she stands', am], ['It steepens the climb between beats', wt], ['124 a minute, a P before every QRS', rd], ['Never burn or suppress this node', rd]]
      : n === 4 ? [['She breathes 20 a minute standing', am], ['Carbon dioxide falls from 38 to 30 mmHg', am], ['Brain arteries narrow as it falls', rd], ['This tracks the fog better than the pulse', wt]]
      : [['10 to 12 g of salt, 2 to 3 liters a day', g1], ['A waist-high garment over the belly', g1], ['Training that starts lying down, 3 months', g1], ['Standing: 47 mL a beat, 96 a minute, 116/74', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'newheart', sim: 'heart', lv: 'Tissue', title: 'A heart with no nerves, and the cells that came to reject it',
  zin: 'myo-ap', zout: 'body',
  kw: /transplant|rejection|tacrolimus|denervat|allograft/i,
  src: [['Atropine after heart transplantation: AV block or sinus arrest in 5 of 25 (Transplantation 2004)', P('15114081')],
    ['ISHLT grading of cardiac allograft rejection, 2004 revision (2005)', P('16297770')],
    ['Sympathetic reinnervation of the sinus node after transplantation (Circulation 2000)', P('10851211')],
    ['ISHLT guidelines for the care of heart transplant recipients (2010)', P('20643330')]],
  steps: [{t: 'A heart with no nerves', d: '<b>What you see:</b> the line where his new heart was sewn in two years ago, and the nerves that stop at it. The vagus nerve, which normally holds the heart back, and the sympathetic nerves, which speed it up, were cut when the old heart came out. They end at the join.<br><b>What that changes:</b> with nothing holding it back, the donor sinus node runs at its own pace, <b>102 a minute at rest</b>, and it speeds up slowly with exercise because only the adrenaline in the blood reaches it. <b>136/86.</b><br><b>Two things that follow:</b> a blocked artery in this heart may give him no chest pain at all, which is why it is looked for by imaging rather than by symptoms. And <b>atropine must not be given</b>: it works by blocking the vagus, and there is no vagus here. In 25 stable transplant patients given atropine, 5 developed complete heart block or sinus arrest, at any dose.'},
    {t: 'Two sinus nodes in one chest', d: '<b>What you see:</b> a piece of his own old right atrium, left behind as a cuff when the donor heart was sewn in, and the donor atrium below it. Each has a sinus node, and each fires.<br><b>His own cuff</b> still has its nerves, so it runs at <b>76 a minute</b> and rises and falls with his breathing. Its wave spreads across the cuff and stops dead at the scar: scar tissue does not conduct.<br><b>The donor node</b> runs at <b>102</b> and drives every beat you can feel.<br><b>On the strip:</b> two sets of P waves that march through each other at different rates, and only one of them is ever followed by a QRS. The wide QRS is a right bundle branch block, which is very common in these hearts and is not by itself a sign of trouble.'},
    {t: 'The level fell, and the cells came', d: '<b>What you see:</b> a small vessel inside the heart muscle, and his own T cells leaving it. <b>Tacrolimus 3.1 ng/mL</b>, against a goal of 8 to 10: he missed two doses on a trip, and a low level for even a few days is enough.<br><b>What tacrolimus does:</b> it blocks the switch inside a T cell that turns on interleukin-2, the signal a T cell uses to tell itself and its neighbors to multiply. With the brake off, T cells that recognize the donor heart as foreign wake up, stick to the vessel wall, squeeze between the cells lining it, and divide.<br><b>Three weeks of tiredness</b> is what that looks like from outside. There is no fever and no chest pain.'},
    {t: 'Rejection, seen down a microscope', d: '<b>What you see:</b> what the pathologist sees. Groups of T cells sit between the muscle cells in <b>several separate places</b>, and a few muscle cells have been damaged by them. That pattern has a name, <b>grade 2R</b>, and it is the grade that is treated.<br><b>Why he is tired:</b> the wall is swollen and stiff with the cells and the fluid between them, so the heart fills less well and squeezes less well. The ejection fraction has fallen from normal to <b>45%</b>, there is a new third heart sound, and his BNP is <b>640 pg/mL</b>.<br><b>What it is not:</b> there is no dead wedge of muscle here and no blocked artery. This is his immune system at work on every part of the heart at once.'},
    {t: 'Taking a crumb of muscle', d: '<b>What you see:</b> how the diagnosis is actually made. A sheath goes into the <b>right internal jugular vein</b> in his neck, and a bioptome, a long wire with small jaws, is passed down the superior vena cava, through the right atrium, across the <b>tricuspid valve</b>, and onto the wall between the ventricles.<br><b>What it takes:</b> three or four pieces of muscle, each <b>1 to 2 mm</b> across, from the right side of the septum. They are read under a microscope and graded.<br><b>Why there:</b> the septum is thick, it is easy to reach from the neck, and rejection is spread through the whole heart, so a crumb from one place tells you about all of it. The risks are small but real: the valve can be injured by repeated biopsies, and very rarely the wall is perforated.'},
    {t: 'After the treatment', d: '<b>What you see:</b> the same muscle three weeks later. Three days of <b>methylprednisolone 1,000 mg</b> a day shut down the T cells that had gathered, and his <b>tacrolimus is back at 9.2 ng/mL</b> to stop it happening again.<br><b>What came back:</b> the ejection fraction is <b>58%</b>, the third heart sound is gone, and a repeat biopsy shows grade 0R, no rejection.<br><b>What did not change:</b> the heart is still denervated, so his resting pulse stays around <b>96</b> and atropine is still the wrong drug. <b>128/80.</b><br><b>The thing to take away:</b> the only warning he had was three weeks of tiredness, and the only reason it was caught was that somebody checked a drug level and then took a biopsy.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, TC = '#8fd0ff', NRV = '#f0e2b4', SCAR = '#d8d0c0';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const tcell = (x, y, r, i, a = 1) => { c.save(); c.globalAlpha = a;
      c.fillStyle = '#4a7ea8'; c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
      c.strokeStyle = TC; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#20405a'; c.beginPath(); c.ellipse(x + r * .1, y, r * .62, r * .58, hash(i) * 3, 0, T); c.fill();
      c.restore(); };
    const HEART = (x, y, s, bt) => { c.save(); c.translate(x, y); c.scale(s, s);
      c.strokeStyle = '#9c2a36'; c.lineWidth = 20; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, -64); c.quadraticCurveTo(14, -122, -44, -128); c.stroke();
      c.strokeStyle = '#4a6a9a'; c.lineWidth = 17;
      c.beginPath(); c.moveTo(-34, -70); c.quadraticCurveTo(-66, -104, -100, -90); c.stroke();
      c.fillStyle = G.mix('#7a1c28', '#a03a46', bt); c.beginPath(); c.ellipse(-30, -56, 40, 30, -.2, 0, T); c.fill();
      c.beginPath(); c.ellipse(36, -54, 33, 27, .2, 0, T); c.fill();
      c.fillStyle = G.mix('#8e2430', '#c05060', bt); c.beginPath();
      c.moveTo(-62, -30); c.bezierCurveTo(-94, 46, -38, 114, 8, 94); c.bezierCurveTo(64, 72, 80, -8, 52, -42); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(240,170,158,.35)'; c.lineWidth = 3; c.stroke(); c.restore(); };
    const suture = (x0, y0, x1, y1, w) => { c.strokeStyle = SCAR; c.lineWidth = w; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
      c.strokeStyle = '#8e8676'; c.lineWidth = 2.4;
      for (let i = 0; i < Math.floor(L / 16); i++) { const t0 = (i + .5) * 16;
        c.beginPath(); c.moveTo(x0 + ux * t0 - nx * w * .8, y0 + uy * t0 - ny * w * .8);
        c.lineTo(x0 + ux * t0 + nx * w * .8, y0 + uy * t0 + ny * w * .8); c.stroke(); } };

    if (n === 0) {   // ---- the nerves stop at the join
      const bt = ((G.t * 102 / 60) % 1) < .3 ? 1 : 0;
      HEART(214, 386, 1.42, bt);
      for (let i = 0; i < 2; i++) { const x = 118 + i * 170, col = i ? NRV : '#9be08a';   // vagus and sympathetic
        c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, 36); c.quadraticCurveTo(x + (i ? 26 : -22), 120, x + (i ? 14 : -10), 182); c.stroke();
        for (let k = 0; k < 3; k++) { c.strokeStyle = col; c.lineWidth = 3;   // the cut, frayed end
          c.beginPath(); c.moveTo(x + (i ? 14 : -10), 182); c.lineTo(x + (i ? 14 : -10) - 12 + k * 12, 200 + (k % 2) * 6); c.stroke(); }
        const u = (G.t * .5 + i / 2) % 1;
        if (u < .64) G.dot(lp(x, x + (i ? 14 : -10), u / .64), lp(36, 182, u / .64), 6, col, 6, .9);
        else { const f = (u - .64) / .36; G.dot(x + (i ? 14 : -10), 182 + f * 4, 7, '#ff7a6a', 8, 1 - f); } }
      G.text(92, 236, sh('The vagus ends here', 'Vagus ends here'), {fs: 13, col: '#9be08a', w: 170});
      G.text(300, 272, sh('The sympathetic nerves end here', 'Sympathetic ends here'), {fs: 13, col: NRV, w: 200});
      suture(70, 218, 368, 214, 12);
      G.text(219, 200, sh('THE JOIN, TWO YEARS OLD', 'THE JOIN'), {fs: 12, col: '#cfc8b8', raw: 1});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(384, 274, 210, 126, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(378, 268, 222, 138);
        G.text(489, 308, 'AT REST, DOING NOTHING', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(489, 352, '102 a minute', {fs: 22, col: am, raw: 1});
        G.text(489, 386, '136/86', {fs: 18, col: '#cfdbe4', raw: 1}); }
      { c.fillStyle = 'rgba(40,10,14,.85)'; c.beginPath(); c.roundRect(384, 424, 210, 134, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.8; c.stroke(); G.taken(378, 418, 222, 146);
        G.text(489, 458, 'NEVER ATROPINE', {fs: 14, col: rd, raw: 1});
        G.text(489, 492, 'It blocks a vagus', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(489, 514, 'that is not there.', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(489, 544, '5 of 25 blocked or stopped', {fs: 13, col: am, raw: 1}); }
      LB(214, 356, sh('Nothing crosses the join', 'Nothing crosses'), 180, 560, {fs: 14, col: SCAR});
    } else if (n === 1) {   // ---- two sinus nodes
      const u1 = (since * 76 / 60) % 1, u2 = (since * 102 / 60) % 1;
      c.fillStyle = '#8e3440'; c.beginPath(); c.ellipse(230, 150, 190, 74, 0, 0, T); c.fill();   // his own cuff
      c.strokeStyle = '#d8949a'; c.lineWidth = 3; c.stroke();
      c.save(); c.beginPath(); c.ellipse(230, 150, 190, 74, 0, 0, T); c.clip();
      c.strokeStyle = 'rgba(255,198,188,.16)'; c.lineWidth = 4;
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(60 + i * 42, 84); c.lineTo(40 + i * 42, 216); c.stroke(); }
      if (u1 < .55) { c.strokeStyle = G.rgba('#9be08a', .85 * (1 - u1 / .55)); c.lineWidth = 7;
        c.beginPath(); c.arc(112, 128, u1 / .55 * 230, 0, T); c.stroke(); }
      c.restore();
      G.glow(112, 128, u1 < .14 ? 54 : 34, '#9be08a', u1 < .14 ? .5 : .2);
      c.fillStyle = '#c8e8a8'; c.beginPath(); c.ellipse(112, 128, 26, 18, -.2, 0, T); c.fill();
      c.strokeStyle = '#e8ffd0'; c.lineWidth = 2.4; c.stroke();
      suture(36, 232, 430, 232, 15);
      G.text(230, 228, sh('THE SCAR: NOTHING CONDUCTS ACROSS IT', 'THE SCAR'), {fs: 12, col: '#3a3428', raw: 1});
      c.fillStyle = '#8e2430'; c.beginPath(); c.ellipse(230, 360, 200, 104, 0, 0, T); c.fill();   // the donor atrium
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
      c.save(); c.beginPath(); c.ellipse(230, 360, 200, 104, 0, 0, T); c.clip();
      c.strokeStyle = 'rgba(255,198,188,.16)'; c.lineWidth = 4;
      for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(40 + i * 42, 252); c.lineTo(20 + i * 42, 468); c.stroke(); }
      if (u2 < .5) { c.strokeStyle = G.rgba('#ffd76a', .9 * (1 - u2 / .5)); c.lineWidth = 8;
        c.beginPath(); c.arc(126, 300, u2 / .5 * 280, 0, T); c.stroke(); }
      c.restore();
      G.glow(126, 300, u2 < .13 ? 62 : 40, '#ffd76a', u2 < .13 ? .55 : .22);
      c.fillStyle = '#e8d28a'; c.beginPath(); c.ellipse(126, 300, 30, 21, -.2, 0, T); c.fill();
      c.strokeStyle = '#fff0b8'; c.lineWidth = 2.6; c.stroke();
      { const dn = u2 < .5 ? cl(u2 / .5) : 1;   // down to the ventricles
        c.strokeStyle = G.rgba('#ffd76a', .8); c.lineWidth = 5;
        c.beginPath(); c.moveTo(230, 462); c.lineTo(230, 462 + dn * 74); c.stroke();
        c.fillStyle = '#9c2a36'; c.beginPath();
        c.moveTo(104, 478); c.bezierCurveTo(104, 572, 212, 588, 232, 562); c.bezierCurveTo(258, 588, 360, 564, 356, 480); c.closePath(); c.fill();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < 7; i++) { c.strokeStyle = 'rgba(255,198,188,.16)'; c.lineWidth = 4;
          c.beginPath(); c.moveTo(120 + i * 36, 482); c.lineTo(112 + i * 36, 560); c.stroke(); }
        G.text(230, 524, sh('The ventricles: every beat you feel', 'Every beat you feel'), {fs: 14, col: '#ffd0c4', raw: 1}); }
      G.text(112, 92, sh('His own node: 76, with his breathing', 'His own node: 76'), {fs: 13, col: '#9be08a', w: 250});
      G.text(330, 150, sh('HIS OWN OLD ATRIUM, LEFT AS A CUFF', 'HIS OWN CUFF'), {fs: 12, col: 'rgba(255,208,196,.75)', raw: 1});
      G.text(336, 398, sh('THE DONOR HEART', 'THE DONOR HEART'), {fs: 12, col: 'rgba(255,208,196,.75)', raw: 1});
      G.text(126, 264, sh('The donor node: 102', 'Donor node: 102'), {fs: 13, col: '#ffd76a', w: 190});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(452, 96, 146, 180, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(446, 90, 158, 192);
        G.text(525, 130, 'ON THE STRIP', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(525, 168, 'Two sets of', {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(525, 192, 'P waves', {fs: 16, col: '#cfdbe4', raw: 1});
        G.text(525, 226, 'Only one set', {fs: 13, col: am, raw: 1});
        G.text(525, 250, 'is followed by', {fs: 13, col: am, raw: 1});
        G.text(525, 272, 'a QRS', {fs: 13, col: am, raw: 1}); }
    } else if (n === 2) {   // ---- the level fell, the T cells came out
      const VS = [[0, 150], [150, 142], [320, 156], [460, 148]];
      G.duct(VS, 52, {wall: '#b4565e', lum: '#3a0a12', wt: 3});
      for (let i = 0; i < 5; i++) { const u = ((G.t * .1 + i / 5) % 1), Pp = G.along(VS, u); G.rbc(Pp[0], Pp[1] + 12, 11, i, '#8e1a22', .85); }
      for (let i = 0; i < 5; i++) { const u = ((G.t * .07 + i / 5 + .1) % 1), Pp = G.along(VS, u);
        const out = cl((u - .45) * 4); tcell(Pp[0], Pp[1] - 16 + out * 54, 14, i, 1);
        if (out > .1 && out < .9) { c.strokeStyle = G.rgba(TC, .5); c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(Pp[0], Pp[1] + 26, 20, 9, 0, 0, T); c.stroke(); } }
      { const grow = cl((since - 1.2) / 3.2);   // and they multiply outside
        const seeds = [[96, 300], [206, 346], [322, 308], [128, 414], [268, 432], [372, 392]];
        for (let i = 0; i < seeds.length; i++) { const u = cl(grow * 6 - i * .8); if (u <= 0) continue;
          tcell(seeds[i][0], seeds[i][1], 15, i + 9, Math.min(1, u * 3));
          if (u > .5) tcell(seeds[i][0] + 26, seeds[i][1] + 16, 14, i + 20, Math.min(1, (u - .5) * 4));
          if (u > .8) tcell(seeds[i][0] - 20, seeds[i][1] + 22, 13, i + 31, Math.min(1, (u - .8) * 5)); } }
      G.text(230, 502, sh('They stick, squeeze out, and multiply', 'They squeeze out and multiply'), {fs: 15, col: TC, w: 400});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(470, 96, 126, 400, 14); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(464, 90, 138, 412);
        G.text(533, 130, 'TACROLIMUS', {fs: 12, col: '#9fb3c2', raw: 1});
        const X = 514, Y0 = 156, H = 260, v2y = v => Y0 + H * (1 - v / 14);
        c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(X - 16, Y0, 32, H);
        c.fillStyle = 'rgba(95,224,138,.3)'; c.fillRect(X - 16, v2y(10), 32, v2y(8) - v2y(10));
        G.text(570, v2y(9) + 5, '8 to 10', {fs: 12, col: g1, raw: 1});
        c.fillStyle = rd; c.fillRect(X - 16, v2y(3.1), 32, Y0 + H - v2y(3.1));
        c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 22, v2y(3.1)); c.lineTo(X + 22, v2y(3.1)); c.stroke();
        G.text(533, 456, '3.1 ng/mL', {fs: 17, col: rd, raw: 1});
        G.text(533, 484, 'two doses missed', {fs: 12, col: am, raw: 1}); }
      LB(230, 200, sh('A small vessel inside the heart muscle', 'A vessel in the muscle'), 210, 560, {fs: 13, col: '#ff9a8a'});
    } else if (n === 3) {   // ---- grade 2R down a microscope
      for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) {   // the muscle cells
        const x = 26 + q * 98, y = 110 + r * 84, hurt = (r === 1 && q === 2) || (r === 3 && q === 4);
        c.fillStyle = hurt ? '#6a3038' : '#9c3a44'; c.beginPath(); c.roundRect(x, y, 88, 62, 16); c.fill();
        c.strokeStyle = hurt ? '#a06068' : '#d8949a'; c.lineWidth = 2.6; c.stroke();
        for (let i = 0; i < 6; i++) { c.strokeStyle = hurt ? 'rgba(255,198,188,.10)' : 'rgba(255,198,188,.22)'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(x + 8 + i * 13, y + 5); c.lineTo(x + 5 + i * 13, y + 57); c.stroke(); }
        c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(x + 44, y + 31, 13, 8, 0, 0, T); c.fill();
        if (hurt) { c.strokeStyle = rd; c.lineWidth = 3;
          c.beginPath(); c.moveTo(x + 26, y + 16); c.lineTo(x + 62, y + 46); c.moveTo(x + 62, y + 16); c.lineTo(x + 26, y + 46); c.stroke(); } }
      { const grow = cl((since - .5) / 2.6), NESTS = [[120, 178], [336, 176], [206, 346], [420, 352], [128, 432]];
        for (let i = 0; i < NESTS.length; i++) { const u = cl(grow * 5 - i * .7); if (u <= 0) continue;
          for (let k = 0; k < 5; k++) { const a = k / 5 * T + i;
            tcell(NESTS[i][0] + Math.cos(a) * 19, NESTS[i][1] + Math.sin(a) * 15, 11, i * 7 + k, Math.min(1, u * 2)); } } }
      { c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.roundRect(336, 458, 260, 126, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(330, 452, 272, 138);
        G.text(466, 492, 'GRADE 2R: THE ONE THAT IS TREATED', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(466, 528, 'EF 45%, a new S3', {fs: 16, col: rd, raw: 1});
        G.text(466, 560, 'BNP 640 pg/mL', {fs: 16, col: rd, raw: 1}); }
      LB(120, 178, sh('Groups of T cells in several places', 'T cells in several places'), 120, 74, {fs: 14, col: TC});
      LB(336, 176, sh('A few muscle cells damaged', 'Muscle cells damaged'), 380, 74, {fs: 13, col: rd});
    } else if (n === 4) {   // ---- the biopsy
      c.fillStyle = 'rgba(176,144,124,.55)'; c.beginPath();   // the chest, seen from the front
      c.moveTo(26, 300); c.bezierCurveTo(30, 238, 86, 216, 134, 212); c.bezierCurveTo(196, 208, 268, 232, 286, 300);
      c.lineTo(300, 556); c.bezierCurveTo(300, 580, 26, 580, 24, 556); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(216,180,158,.45)'; c.lineWidth = 2.5; c.stroke();
      c.strokeStyle = 'rgba(232,212,190,.3)'; c.lineWidth = 9;   // a hint of ribs
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(34, 300 + i * 52); c.quadraticCurveTo(158, 330 + i * 52, 280, 300 + i * 52); c.stroke(); }
      c.fillStyle = '#b89480'; c.beginPath(); c.moveTo(96, 140); c.lineTo(160, 138); c.lineTo(168, 230); c.lineTo(88, 232); c.closePath(); c.fill();
      c.fillStyle = '#c8a890'; c.beginPath(); c.ellipse(128, 96, 54, 46, -.06, 0, T); c.fill();
      { const VP = [[110, 142], [122, 212], [150, 288], [178, 344]];   // the right internal jugular vein, then the SVC
        G.duct(VP, 30, {wall: '#4a6a9a', lum: '#14243a', wt: 3});
        G.text(68, 190, sh('Right neck vein', 'Neck vein'), {fs: 12, col: '#8fb8e0', raw: 1}); }
      HEART(196, 440, 1.12, ((G.t * 102 / 60) % 1) < .3 ? 1 : 0);
      { const PATH = [[110, 142], [124, 224], [154, 300], [184, 360], [206, 404], [222, 444]], run = cl((since - .4) / 3.2);
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30 * run; const Pp = G.along(PATH, u); c.lineTo(Pp[0], Pp[1]); } c.stroke();
        const Tp = G.along(PATH, run), op = run > .94 ? Math.abs(Math.sin((since - 3.4) * 3)) : 1;
        c.strokeStyle = '#eef4fa'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(Tp[0], Tp[1]); c.lineTo(Tp[0] + 14, Tp[1] - 8 * op); c.moveTo(Tp[0], Tp[1]); c.lineTo(Tp[0] + 14, Tp[1] + 8 * op); c.stroke(); }
      G.text(252, 372, sh('Across the tricuspid valve', 'Across the valve'), {fs: 12, col: '#cfdbe4', w: 210});
      { c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.roundRect(366, 96, 230, 200, 14); c.fill();   // the crumb, life size
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(360, 90, 242, 212);
        G.text(481, 130, 'WHAT IT TAKES', {fs: 12, col: '#9fb3c2', raw: 1});
        for (let i = 0; i < 3; i++) { const x = 412 + i * 70;
          c.fillStyle = '#a03a46'; c.beginPath(); c.ellipse(x, 192, 17 + hash(i) * 5, 14 + hash(i + 3) * 4, hash(i) * 3, 0, T); c.fill();
          c.strokeStyle = '#d8949a'; c.lineWidth = 1.6; c.stroke(); }
        c.strokeStyle = '#9fb3c2'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(395, 232); c.lineTo(429, 232); c.moveTo(395, 226); c.lineTo(395, 238); c.moveTo(429, 226); c.lineTo(429, 238); c.stroke();
        G.text(481, 256, '1 to 2 mm each', {fs: 15, col: '#cfdbe4', raw: 1});
        G.text(481, 284, 'three or four of them', {fs: 12, col: '#9fb3c2', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(366, 330, 230, 120, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(360, 324, 242, 132);
        G.text(481, 366, 'FROM THE SEPTUM', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(481, 402, 'Rejection is everywhere,', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(481, 426, 'so one crumb speaks', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(481, 448, 'for the whole heart', {fs: 13, col: '#cfdbe4', raw: 1}); }
    } else {   // ---- after the treatment
      const gone = cl((since - .4) / 2.4);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) {
        const x = 30 + q * 96, y = 136 + r * 92;
        c.fillStyle = '#a84450'; c.beginPath(); c.roundRect(x, y, 86, 64, 16); c.fill();
        c.strokeStyle = '#e8a8ae'; c.lineWidth = 2.6; c.stroke();
        for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(255,210,200,.24)'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(x + 8 + i * 13, y + 6); c.lineTo(x + 5 + i * 13, y + 58); c.stroke(); }
        c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(x + 43, y + 32, 13, 8, 0, 0, T); c.fill(); }
      for (let i = 0; i < 4; i++) { const u = cl(gone * 4 - i * .5); if (u >= 1) continue;
        tcell([120, 330, 180, 400][i], [192, 198, 350, 362][i], 11, i, 1 - u); }
      G.text(260, 442, sh('No T cells left between the cells', 'No T cells left'), {fs: 15, col: g1, w: 420});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(40, 476, 250, 106, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(34, 470, 262, 118);
        G.text(165, 510, 'METHYLPREDNISOLONE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(165, 546, '1,000 mg a day, 3 days', {fs: 15, col: g1, raw: 1});
        G.text(165, 572, 'Repeat biopsy: grade 0R', {fs: 13, col: g1, raw: 1}); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(320, 476, 266, 106, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(314, 470, 278, 118);
        G.text(453, 510, 'TACROLIMUS 9.2 ng/mL', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(453, 546, 'EF 58%, no S3', {fs: 15, col: g1, raw: 1});
        G.text(453, 572, '96 a minute, 128/80', {fs: 14, col: g1, raw: 1}); }
      { c.fillStyle = 'rgba(40,10,14,.8)'; c.beginPath(); c.roundRect(214, 60, 252, 48, 10); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(208, 54, 264, 60);
        G.text(340, 92, 'Still denervated: still no atropine', {fs: 14, col: rd, raw: 1}); }
    }
    // ---------------------------------------------------------------- the strip: two rates at once
    { const hr = n === 5 ? 96 : 102, per = 60 / hr, pr = 60 / 76;
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, wide: 1}); }
      for (let k = 0; k < 10; k++) { const tt = D.at + (Math.floor((G.t - D.at) / pr) - k) * pr + .31; if (tt > 0) beats.push({t: tt, only: 1}); }
      G.ecg(620, 44, 356, 180, beats, ['EKG: 102 a minute, wide QRS, and extra P waves at 76',
        'EKG: two sets of P waves, 102 and 76', 'EKG: 102 a minute, unchanged', 'EKG: 102 a minute, wide QRS',
        'EKG: 102 a minute during the biopsy', 'EKG: 96 a minute, wide QRS'][n]); }
    const rows = n === 0 ? [['No vagus and no sympathetic nerves', am], ['102 a minute at rest, 136/86', wt], ['He may feel no chest pain at all', am], ['Atropine: 5 of 25 blocked or stopped', rd]]
      : n === 1 ? [['His own atrial cuff fires at 76', wt], ['Its wave stops dead at the scar', am], ['The donor node drives every beat, 102', wt], ['Wide QRS: a right bundle branch block', wt]]
      : n === 2 ? [['Tacrolimus 3.1, goal 8 to 10', rd], ['Two doses missed on a trip', am], ['T cells leave the vessel and multiply', rd], ['Three weeks of tiredness, no fever', wt]]
      : n === 3 ? [['T cells between the muscle cells', rd], ['Several places, a few cells damaged', rd], ['Grade 2R: the grade that is treated', am], ['EF 45%, new S3, BNP 640', rd]]
      : n === 4 ? [['Right neck vein, then the tricuspid valve', wt], ['Three or four crumbs, 1 to 2 mm', wt], ['Taken from the wall between the ventricles', wt], ['Rejection is spread through the whole heart', am]]
      : [['Methylprednisolone 1,000 mg, 3 days', g1], ['Tacrolimus back to 9.2 ng/mL', g1], ['EF 58%, no S3, biopsy grade 0R', g1], ['Still denervated: 96 a minute, no atropine', am]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'wavefront', sim: 'heart', lv: 'Tissue', title: 'The wave of dying muscle, from the inside out',
  zin: 'myo-ap', zout: 'body',
  kw: /anterior.{0,14}(stemi|infarct)|\bLAD\b|ST elevation.{0,20}V[1-4]|wavefront/i,
  src: [['The wavefront of ischemic cell death: infarct size against the time the artery is shut (Circulation 1977)', P('912839')],
    ['Why the ST segment rises: the cell mechanisms (J Electrocardiol 2014)', P('24742586')],
    ['Small vessels that stay blocked after the artery is opened (Eur Heart J 2017)', P('29020248')],
    ["Myocardial stunning in man (Circulation 1992)", P('1451239')]],
  steps: [{t: 'The door shuts', d: '<b>What you see:</b> the artery that runs down the front of his heart, and the clot that has closed it <b>50 minutes ago</b>. The block sits near the start, <b>before</b> the first branch into the septum and the first branch out to the side, so everything those branches feed is cut off with it.<br><b>Why that spot matters:</b> the same artery blocked a few centimeters lower would cost him the apex alone. Here it costs the front wall, the front of the septum and the apex together, which is about a third of the muscle of the left ventricle.<br><b>What is blocked:</b> not a narrowing, a clot. A cholesterol plaque in the wall split open, and the blood clotted over the tear within minutes.'},
    {t: 'The wall stops', d: '<b>What you see:</b> his heart cut open. The front wall, the front of the septum and the apex no longer move. The back and side walls are still squeezing, and they are doing all the work.<br><b>What it costs him:</b> the ejection fraction has fallen to about <b>35%</b>. Blood backs up behind the left side, so the pressure there is <b>22 mmHg</b> (normal 6 to 12), which is why there are crackles at both lung bases.<br><b>His numbers:</b> <b>104 a minute</b>, <b>98/64</b>, cardiac index <b>2.1</b>. The fast pulse and the cold hands are the body trying to make up for a pump that has lost a third of itself.<br><b>At his size</b>, 180 cm and 111 kg, a body surface of 2.35 m², that index means about <b>4.9 L a minute</b>: a big body needs a bigger flow for the same index.'},
    {t: 'From the inside outward', d: '<b>What you see:</b> a wedge of the front wall with a clock beside it. Muscle does not die all at once. It dies as a <b>wave that starts at the inner surface</b> and moves outward, because the inner layer is squeezed hardest during each beat and is fed last.<br><b>How fast:</b> in the classic dog experiments, after <b>40 minutes</b> about <b>38%</b> of the thickness was dead, after <b>3 hours</b> <b>57%</b>, and after <b>6 hours</b> <b>71%</b>.<br><b>Why the clock is the treatment:</b> every minute the artery stays shut, the wave moves further out. There is no drug that reverses a dead layer. Opening the artery only saves what the wave has not yet reached, which is why the time from the door to the balloon is measured and reported.'},
    {t: 'Why the line rises', d: '<b>What you see:</b> where the raised ST segment actually comes from. Injured muscle cells cannot hold their charge properly: they leak potassium and sit less negative than their healthy neighbors.<br><b>The current of injury:</b> between the injured patch and the normal muscle beside it, a current flows, through the beat and between beats. A lead facing the injured wall records that as the segment after the QRS sitting <b>above</b> the line.<br><b>On his tracing:</b> up <b>4 mm in V1 to V4</b>, which look straight at the front wall, and up <b>2 mm in I and aVL</b>, which look at its upper left shoulder.<br><b>And the mirror:</b> down in <b>II, III and aVF</b>. Those leads look at the heart from below and see the same current going away from them. It is one injury, not two.'},
    {t: 'The artery opens', d: '<b>What you see:</b> a wire crossed through the clot, a balloon opened over it, and a stent left behind to hold the artery open. Blood reaches the muscle again.<br><b>What is often still wrong:</b> opening the artery does not always open the muscle. Fragments of clot and swollen cells plug the smallest vessels beyond, so in parts of the wall nothing is flowing even though the artery is wide open. On scans after a successful procedure, this is found in <b>57 of every 100 people</b>, and those with more of it do worse.<br><b>What helps:</b> speed, above all. The less time the artery is shut, the less of this there is.'},
    {t: 'Stunned, not dead', d: '<b>What you see:</b> the same wall weeks later, in two layers. The <b>inner layer</b> the wave reached is scar: it will not come back. The <b>outer layer</b> was saved, but it was starved long enough that it lies still at first even with good blood flow. That is <b>stunning</b>, and it wakes up over days to weeks.<br><b>Why this matters on day one:</b> the ejection fraction measured in the first hours is not the one he will live with. Judging a heart, or a decision about a defibrillator, on the first number is a mistake; the rule is to wait about 40 days and measure again.<br><b>Where he is now:</b> <b>88 a minute</b>, <b>112/70</b>, cardiac index <b>2.5</b>, pressure behind the left side down to <b>16 mmHg</b>.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, DEAD = '#6a5a62', LIVE = '#b4414e', CLOT = '#4a2a34';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const FRONT = (x, y, s, bt) => { c.save(); c.translate(x, y); c.scale(s, s);   // the heart from the front
      c.strokeStyle = '#9c2a36'; c.lineWidth = 22; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, -64); c.quadraticCurveTo(16, -126, -46, -132); c.stroke();
      c.strokeStyle = '#4a6a9a'; c.lineWidth = 18;
      c.beginPath(); c.moveTo(-34, -70); c.quadraticCurveTo(-68, -106, -104, -92); c.stroke();
      c.fillStyle = G.mix('#7a1c28', '#a03a46', bt); c.beginPath(); c.ellipse(-32, -56, 42, 31, -.2, 0, T); c.fill();
      c.beginPath(); c.ellipse(38, -54, 34, 28, .2, 0, T); c.fill();
      c.fillStyle = G.mix('#8e2430', '#b84a58', bt); c.beginPath();
      c.moveTo(-64, -30); c.bezierCurveTo(-98, 48, -40, 120, 8, 98); c.bezierCurveTo(66, 76, 82, -8, 54, -42); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(240,170,158,.3)'; c.lineWidth = 3; c.stroke(); c.restore(); };

    if (n === 0) {   // ---- the clot, before the branches
      const bt = ((G.t * 104 / 60) % 1) < .3 ? 1 : 0;
      FRONT(250, 330, 1.6, bt);
      { const pale = cl((since - .6) / 2.6); c.save(); c.globalAlpha = pale * .5;   // the muscle it fed, going pale
        c.fillStyle = DEAD; c.beginPath();
        c.moveTo(196, 230); c.bezierCurveTo(150, 330, 198, 470, 292, 524); c.bezierCurveTo(356, 456, 372, 352, 350, 296); c.closePath(); c.fill();
        c.restore(); }
      const LAD = [[214, 192], [226, 268], [246, 360], [268, 456], [288, 512]];
      G.duct(LAD, 17, {wall: '#c06a70', lum: '#7a0e18', wt: 3});
      G.duct([[238, 300], [300, 318], [352, 344]], 11, {wall: '#c06a70', lum: '#7a0e18', wt: 2.5});   // first diagonal
      G.duct([[234, 286], [190, 318], [158, 360]], 10, {wall: '#c06a70', lum: '#7a0e18', wt: 2.5});   // first septal
      { c.fillStyle = CLOT; c.beginPath(); c.ellipse(221, 243, 15, 27, .1, 0, T); c.fill();   // the clot
        c.strokeStyle = '#2a1018'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(200,120,130,.5)' : 'rgba(40,20,28,.8)';
          c.beginPath(); c.arc(212 + hash(i) * 18, 224 + hash(i + 5) * 38, 3.6, 0, T); c.fill(); }
        c.strokeStyle = '#e8d2b0'; c.lineWidth = 2.4;   // the torn plaque under it
        c.beginPath(); c.moveTo(208, 232); c.lineTo(216, 244); c.lineTo(207, 254); c.stroke(); }
      for (let i = 0; i < 4; i++) { const u = ((G.t * .3 + i / 4) % 1) * .22, Pp = G.along(LAD, u); G.rbc(Pp[0], Pp[1], 7, i, '#8e1a22', .9); }
      { c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(392, 110, 206, 150, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(386, 104, 218, 162);
        G.text(495, 146, 'FIFTY MINUTES AGO', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(495, 192, '100% shut', {fs: 24, col: rd, raw: 1});
        G.text(495, 228, 'A clot over a', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(495, 250, 'torn plaque', {fs: 13, col: '#cfdbe4', raw: 1}); }
      LB(221, 243, sh('The block sits before both branches', 'Before both branches'), 210, 96, {fs: 14, col: rd});
      LB(352, 344, sh('First branch to the side', 'To the side'), 430, 330, {fs: 13, col: '#e8a0a8'});
      LB(158, 360, sh('First branch into the septum', 'Into the septum'), 96, 560, {fs: 13, col: '#e8a0a8'});
      G.label2(288, 470, 'The apex, fed last of all', 330, 560, {fs: 13, col: DEAD});
    } else if (n === 1) {   // ---- the wall that stopped
      const ph = (G.t * 104 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
      c.save(); c.translate(216, 306);
      c.fillStyle = '#9c2a36'; c.beginPath(); c.ellipse(0, 0, 124, 164, 0, 0, T); c.fill();   // the left ventricle, long axis
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      c.fillStyle = DEAD; c.beginPath();   // the front wall, the front septum and the apex
      c.moveTo(-124, -30); c.bezierCurveTo(-130, 90, -70, 168, 0, 164); c.bezierCurveTo(-20, 120, -40, 30, -44, -34); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.ellipse(0, 0, 124 - sq * 14, 164 - sq * 10, 0, 0, T); c.clip();
      c.fillStyle = '#2a060c'; c.beginPath(); c.ellipse(6, 4, 74 - sq * 26, 118 - sq * 22, 0, 0, T); c.fill();
      c.fillStyle = '#9c1a26'; for (let i = 0; i < 7; i++) { const a = hash(i) * T, r = hash(i + 3) * 58;
        G.rbc(6 + Math.cos(a) * r, 4 + Math.sin(a) * r * 1.4, 10, i, '#8e1a22', .85); }
      c.restore();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.beginPath(); c.ellipse(6, 4, 74 - sq * 26, 118 - sq * 22, 0, 0, T); c.stroke();
      for (let i = 0; i < 4; i++) { const y = -70 + i * 56; c.strokeStyle = rd; c.lineWidth = 3;   // still
        c.beginPath(); c.moveTo(-96, y - 9); c.lineTo(-78, y + 9); c.moveTo(-78, y - 9); c.lineTo(-96, y + 9); c.stroke(); }
      for (let i = 0; i < 3; i++) { const y = -54 + i * 56, k = 10 + sq * 16; G.arrow(96, y, 96 - k, y, '#9be08a', 4, .9); }
      c.restore();
      G.text(216, 502, sh('The back and side walls do all the work', 'The other walls do the work'), {fs: 14, col: g1, w: 400});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(386, 96, 212, 200, 14); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(380, 90, 224, 212);
        G.text(492, 130, 'WHAT IS LEFT OF THE PUMP', {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(416, 150, 152, 34);
        c.fillStyle = rd; c.fillRect(416, 150, 152 * .35, 34);
        G.text(492, 212, 'EF 35%', {fs: 24, col: rd, raw: 1});
        G.text(492, 248, '104 a minute, 98/64', {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(492, 278, 'Index 2.1, wedge 22', {fs: 14, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(386, 330, 212, 160, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(380, 324, 224, 172);
        G.text(492, 366, 'AT HIS SIZE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(492, 402, '180 cm, 111 kg', {fs: 15, col: '#cfdbe4', raw: 1});
        G.text(492, 434, 'Body surface 2.35', {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(492, 472, '2.1 x 2.35 = 4.9 L', {fs: 16, col: am, raw: 1}); }
      LB(170, 380, sh('Front wall, front septum and apex: still', 'Front wall and apex: still'), 150, 96, {fs: 14, col: DEAD});
    } else if (n === 2) {   // ---- the wave from the inside out
      const CY = 9, u = (since % CY) / CY, min = u < .34 ? lp(0, 40, u / .34) : u < .67 ? lp(40, 180, (u - .34) / .33) : lp(180, 360, (u - .67) / .33),
        frac = min < 40 ? lp(0, .38, min / 40) : min < 180 ? lp(.38, .57, (min - 40) / 140) : lp(.57, .71, (min - 180) / 180);
      { const X = 40, Y = 140, W = 330, H = 280;   // the wedge: inside at the bottom, outside at the top
        c.fillStyle = LIVE; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + W, Y + 16); c.lineTo(X + W - 26, Y + H); c.lineTo(X + 26, Y + H - 16); c.closePath(); c.fill();
        c.save(); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + W, Y + 16); c.lineTo(X + W - 26, Y + H); c.lineTo(X + 26, Y + H - 16); c.closePath(); c.clip();
        for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(255,198,188,.16)'; c.lineWidth = 4;
          c.beginPath(); c.moveTo(X + 10 + i * 21, Y); c.lineTo(X + 2 + i * 21, Y + H); c.stroke(); }
        c.fillStyle = DEAD; c.fillRect(X, Y + H - H * frac - 10, W, H * frac + 16);
        c.fillStyle = 'rgba(40,20,28,.35)'; for (let i = 0; i < 26; i++) { const yy = Y + H - hash(i) * H * frac;
          c.beginPath(); c.arc(X + 14 + hash(i + 7) * (W - 30), yy, 5, 0, T); c.fill(); }
        c.restore();
        c.strokeStyle = '#e8c0a8'; c.lineWidth = 3; c.beginPath();
        c.moveTo(X, Y); c.lineTo(X + W, Y + 16); c.lineTo(X + W - 26, Y + H); c.lineTo(X + 26, Y + H - 16); c.closePath(); c.stroke();
        c.strokeStyle = '#ffd76a'; c.lineWidth = 3; c.setLineDash([9, 7]);
        c.beginPath(); c.moveTo(X, Y + H - H * frac - 2); c.lineTo(X + W, Y + H - H * frac + 12); c.stroke(); c.setLineDash([]);
        G.text(X + W / 2, Y - 14, sh('OUTER SURFACE', 'OUTSIDE'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + W / 2, Y + H + 30, sh('INNER SURFACE: where it starts', 'INSIDE: it starts here'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + W + 8, Y + H - H * frac + 4, Math.round(frac * 100) + '%', {fs: 19, col: '#ffd76a', al: 'left', raw: 1}); }
      { const CX = 500, CYY = 208, R = 74;   // the clock
        c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.arc(CX, CYY, R, 0, T); c.fill();
        c.strokeStyle = 'rgba(200,220,235,.6)'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * T; c.strokeStyle = 'rgba(200,220,235,.45)'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(CX + Math.cos(a) * (R - 12), CYY + Math.sin(a) * (R - 12)); c.lineTo(CX + Math.cos(a) * (R - 4), CYY + Math.sin(a) * (R - 4)); c.stroke(); }
        const a = -Math.PI / 2 + min / 60 * T / 12 * 12 / 12 * 12;   // one turn an hour
        const am2 = -Math.PI / 2 + (min % 60) / 60 * T, ah = -Math.PI / 2 + (min / 60) / 12 * T;
        c.strokeStyle = '#cfdbe4'; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(CX, CYY); c.lineTo(CX + Math.cos(ah) * R * .5, CYY + Math.sin(ah) * R * .5); c.stroke();
        c.strokeStyle = '#ffd76a'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(CX, CYY); c.lineTo(CX + Math.cos(am2) * R * .8, CYY + Math.sin(am2) * R * .8); c.stroke();
        G.text(CX, CYY + R + 30, min < 90 ? Math.round(min) + ' minutes' : (min / 60).toFixed(1) + ' hours', {fs: 17, col: '#ffd76a', raw: 1}); }
      { const X = 40, Y = 494;
        for (let i = 0; i < 3; i++) { const v = [.38, .57, .71][i], lab = ['40 min', '3 hours', '6 hours'][i], x = X + i * 124;
          c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, Y, 96, 26);
          c.fillStyle = min >= [40, 180, 360][i] - 1 ? DEAD : 'rgba(106,90,98,.4)'; c.fillRect(x, Y, 96 * v, 26);
          c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2; c.strokeRect(x, Y, 96, 26);
          G.text(x + 48, Y - 8, lab, {fs: 12, col: '#9fb3c2', raw: 1});
          G.text(x + 48, Y + 46, Math.round(v * 100) + '%', {fs: 15, col: DEAD === DEAD ? '#c0b0b8' : '#fff', raw: 1}); } }
      G.text(216, 582, sh('Dogs, 1977: how much of the thickness had died', 'How much had died (dogs, 1977)'), {fs: 12, col: '#9fb3c2', w: 420});
    } else if (n === 3) {   // ---- the current of injury
      c.save(); c.translate(214, 300);
      c.fillStyle = '#9c2a36'; c.beginPath(); c.arc(0, 0, 130, 0, T); c.fill();
      c.strokeStyle = '#d8949a'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#2a060c'; c.beginPath(); c.arc(0, 0, 72, 0, T); c.fill();
      c.fillStyle = '#ffb03a'; c.beginPath(); c.arc(0, 0, 130, Math.PI * .78, Math.PI * 1.34); c.arc(0, 0, 72, Math.PI * 1.34, Math.PI * .78, true); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,224,170,.6)'; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 7; i++) { const a = Math.PI * (.82 + i * .08), r0 = 78, r1 = 150, u = ((G.t * .7 + i / 7) % 1);
        G.arrow(Math.cos(a) * lp(r0, r1 - 20, u), Math.sin(a) * lp(r0, r1 - 20, u),
          Math.cos(a) * lp(r0 + 22, r1, u), Math.sin(a) * lp(r0 + 22, r1, u), '#ffd76a', 4, .85); }
      for (let i = 0; i < 5; i++) { const a = Math.PI * (.86 + i * .1);   // leaking potassium
        G.dot(Math.cos(a) * 104, Math.sin(a) * 104, 5, '#9be08a', 5, .8); }
      c.restore();
      G.text(214, 454, sh('Injured cells sit less negative than their neighbors', 'Injured cells leak'), {fs: 14, col: am, w: 400});
      { const lead = (x, y, nm, mm, up) => { c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(x, y, 116, 72, 9); c.fill();
          c.strokeStyle = up ? 'rgba(255,176,58,.6)' : 'rgba(143,184,255,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(x - 4, y - 4, 124, 80);
          c.strokeStyle = up ? '#ffd76a' : '#8fb8ff'; c.lineWidth = 2.4; c.beginPath();
          for (let i = 0; i <= 60; i++) { const q = i / 60, d = q * .56 - .1;
            let v = 0; if (d > -.04 && d < 0) v = -.12; if (d >= 0 && d < .03) v = 1; if (d >= .03 && d < .06) v = -.2;
            const st = d > .05 && d < .34 ? (up ? mm : -mm) / 10 : 0;
            v += st + (d > .16 && d < .3 ? .2 * Math.sin((d - .16) / .14 * Math.PI) : 0);
            c.lineTo(x + 8 + q * 100, y + 48 - v * 30); } c.stroke();
          G.text(x + 58, y + 18, nm, {fs: 12, col: '#9fb3c2', raw: 1}); };
        lead(402, 96, 'V1 to V4', 4, 1); lead(402, 200, 'I and aVL', 2, 1); lead(402, 304, 'II, III, aVF', 2, 0);
        G.text(460, 398, sh('The same injury, seen from below', 'Seen from below'), {fs: 13, col: '#8fb8ff', w: 210}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(386, 438, 206, 116, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(380, 432, 218, 128);
        G.text(489, 474, 'ONE INJURY', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(489, 510, 'Up in front,', {fs: 15, col: am, raw: 1});
        G.text(489, 538, 'down from below', {fs: 15, col: '#8fb8ff', raw: 1}); }
      LB(150, 240, sh('The current of injury runs outward', 'The current runs outward'), 130, 96, {fs: 14, col: '#ffd76a'});
    } else if (n === 4) {   // ---- opened, and the small vessels beyond
      const run = cl((since - .4) / 2.4), st = cl((since - 2.6) / 1.6);
      const AR = [[20, 300], [150, 292], [300, 300], [440, 296]];
      G.duct(AR, 44, {wall: '#c06a70', lum: '#7a0e18', wt: 3});
      if (run < 1) { c.fillStyle = CLOT; c.beginPath(); c.ellipse(196, 296, 30 * (1 - run * .7), 22 * (1 - run * .5), 0, 0, T); c.fill(); }
      { c.strokeStyle = '#dfe6ee'; c.lineWidth = 4; c.lineCap = 'round';   // the wire
        c.beginPath(); c.moveTo(20, 296); c.lineTo(lp(60, 430, cl(run * 1.6)), 296); c.stroke(); }
      if (st > 0) { const w = lp(8, 34, st);   // the balloon, then the stent
        c.strokeStyle = G.rgba('#9fe8ff', .5 * (1 - st));
        c.lineWidth = 3; c.beginPath(); c.ellipse(196, 296, 54, w, 0, 0, T); c.stroke();
        c.strokeStyle = '#cfdbe4'; c.lineWidth = 3;
        for (let i = 0; i < 7; i++) { c.beginPath();
          c.moveTo(150 + i * 16, 296 - 30 * st); c.lineTo(158 + i * 16, 296 + 30 * st); c.stroke(); }
        c.beginPath(); c.moveTo(150, 296 - 30 * st); c.lineTo(246, 296 - 30 * st);
        c.moveTo(150, 296 + 30 * st); c.lineTo(246, 296 + 30 * st); c.stroke(); }
      for (let i = 0; i < 6; i++) { const u = ((G.t * .26 + i / 6) % 1) * (run > .6 ? 1 : .42), Pp = G.along(AR, u); G.rbc(Pp[0], Pp[1], 12, i, '#8e1a22', .9); }
      { for (let i = 0; i < 8; i++) { const y = 380 + (i % 4) * 48, x = 300 + Math.floor(i / 4) * 150, plug = i % 3 === 1;
          G.duct([[236 + (i % 4) * 30, 322], [x - 40, y], [x + 60, y + 6]], 9, {wall: '#c06a70', lum: plug ? '#3a2028' : '#7a0e18', wt: 2});
          if (plug) { c.fillStyle = CLOT; c.beginPath(); c.ellipse(x + 10, y + 3, 11, 7, 0, 0, T); c.fill(); }
          else for (let k = 0; k < 2; k++) { const u = ((G.t * .4 + k / 2 + i / 8) % 1);
            G.rbc(lp(x - 40, x + 60, u), lp(y, y + 6, u), 5, i + k, '#8e1a22', .85); } } }
      G.text(300, 556, sh('Some of the smallest vessels stay plugged', 'Some small vessels stay plugged'), {fs: 14, col: am, w: 420});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(464, 96, 132, 172, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(458, 90, 144, 184);
        G.text(530, 130, 'AFTER A GOOD', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(530, 152, 'PROCEDURE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(530, 198, '57 of 100', {fs: 20, col: am, raw: 1});
        G.text(530, 230, 'still have', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(530, 254, 'plugged vessels', {fs: 13, col: '#cfdbe4', raw: 1}); }
      LB(196, 296, sh('Wire, balloon, then a stent to hold it', 'Wire, balloon, stent'), 160, 200, {fs: 14, col: '#cfdbe4'});
    } else {   // ---- stunned, not dead
      const wake = cl((since - 1.2) / 3.4), mv = Math.sin(G.t * 1.6) * .5 + .5;
      { const X = 40, Y = 150, W = 340, H = 250;
        c.fillStyle = LIVE; c.beginPath(); c.roundRect(X, Y, W, H, 18); c.fill();
        c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 18); c.clip();
        for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(255,198,188,.18)'; c.lineWidth = 4;
          const shift = (1 - wake) ? 0 : 0; c.beginPath(); c.moveTo(X + 10 + i * 22 + mv * wake * 9, Y); c.lineTo(X + 2 + i * 22, Y + H * .5); c.stroke(); }
        c.fillStyle = DEAD; c.fillRect(X, Y + H * .52, W, H * .48);
        for (let i = 0; i < 20; i++) { c.strokeStyle = 'rgba(220,214,210,.35)'; c.lineWidth = 3;
          c.beginPath(); c.moveTo(X + hash(i) * W, Y + H * .54 + hash(i + 5) * H * .42); c.lineTo(X + hash(i) * W + 26, Y + H * .56 + hash(i + 5) * H * .42); c.stroke(); }
        c.restore();
        c.strokeStyle = '#e8c0a8'; c.lineWidth = 3; c.beginPath(); c.roundRect(X, Y, W, H, 18); c.stroke();
        c.strokeStyle = '#ffd76a'; c.lineWidth = 2.4; c.setLineDash([8, 7]);
        c.beginPath(); c.moveTo(X, Y + H * .52); c.lineTo(X + W, Y + H * .52); c.stroke(); c.setLineDash([]);
        G.text(X + W / 2, Y - 16, sh('OUTER LAYER: saved, and waking', 'OUTER: waking'), {fs: 12, col: g1, raw: 1});
        G.text(X + W / 2, Y + H + 28, sh('INNER LAYER: scar, and it stays', 'INNER: scar'), {fs: 12, col: '#c0b0b8', raw: 1});
        for (let i = 0; i < 3; i++) { const k = 8 + mv * wake * 22;
          G.arrow(X + 60 + i * 110, Y + 44, X + 60 + i * 110, Y + 44 + k, g1, 4, .4 + wake * .6); } }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(414, 130, 182, 180, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(408, 124, 194, 192);
        G.text(505, 166, 'WEEKS LATER', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(505, 206, '88 a minute', {fs: 17, col: g1, raw: 1});
        G.text(505, 238, '112/70', {fs: 17, col: g1, raw: 1});
        G.text(505, 270, 'Index 2.5', {fs: 15, col: g1, raw: 1});
        G.text(505, 300, 'Wedge 16', {fs: 15, col: g1, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(40, 456, 340, 112, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(34, 450, 352, 124);
        G.text(210, 494, 'THE FIRST EF IS NOT THE LAST ONE', {fs: 13, col: am, raw: 1});
        G.text(210, 530, 'Measure again at about 40 days', {fs: 15, col: '#cfdbe4', raw: 1});
        G.text(210, 558, 'before judging the heart', {fs: 13, col: '#cfdbe4', raw: 1}); }
    }
    // ---------------------------------------------------------------- the strip
    { const hr = [104, 104, 104, 104, 96, 88][n], stv = [.3, .3, .3, .3, .14, .03][n], per = 60 / hr;
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V2, 104/min', 'EKG V2, 104/min', 'EKG V2, 104/min', 'EKG V2, 104/min', 'EKG V2, 96/min', 'EKG V2, 88/min'][n] : ['EKG (V2): ST up 4 mm, 104 a minute', 'EKG (V2): ST up 4 mm, 104 a minute',
        'EKG (V2): the longer it stays up, the more is lost', 'EKG (V2): ST up 4 mm in V1 to V4',
        'EKG (V2): the ST is coming down', 'EKG (V2): back on the line, 88 a minute'][n]); }
    const rows = n === 0 ? [['A clot over a torn plaque, 50 minutes', rd], ['Before the first septal and diagonal', rd], ['Front wall, front septum and apex', am], ['About a third of the left ventricle', am]]
      : n === 1 ? [['EF about 35%', rd], ['104 a minute, 98/64, index 2.1', rd], ['Wedge 22 mmHg: crackles at both bases', am], ['2.35 m² of body: 4.9 L a minute', wt]]
      : n === 2 ? [['The wave starts at the inner surface', am], ['40 minutes: 38% of the thickness', am], ['3 hours: 57%. 6 hours: 71%', rd], ['Only what the wave has not reached is saved', wt]]
      : n === 3 ? [['Injured cells leak potassium', am], ['A current flows to the normal muscle', am], ['Up 4 mm V1 to V4, 2 mm I and aVL', rd], ['Down in II, III, aVF: the same injury', wt]]
      : n === 4 ? [['Wire, balloon, stent: the artery is open', g1], ['57 of 100 still have plugged small vessels', am], ['Speed is what reduces it', wt], ['The ST is coming down', g1]]
      : [['Inner layer: scar, and it stays', am], ['Outer layer: stunned, waking over weeks', g1], ['88 a minute, 112/70, index 2.5', g1], ['Measure the EF again at about 40 days', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'rightheart', sim: 'heart', lv: 'Organ', title: 'The right ventricle that stopped, and the left one that ran dry',
  zin: 'myo-ap', zout: 'body',
  kw: /inferior.{0,14}(stemi|infarct)|right ventric.{0,14}infarct|V4R|\bRCA\b/i,
  src: [['Right heart ischemia: mechanism, course and management (Prog Cardiovasc Dis 1998)', P('9449958')],
    ['Volume loading, dobutamine and nitroprusside in right ventricular infarction (Circulation 1985)', P('4064277')],
    ['Opening the artery and what the right ventricle does afterwards (N Engl J Med 1998)', P('9521980')]],
  steps: [{t: 'The door before the branches', d: '<b>What you see:</b> the artery that runs down the right side of her heart, closed near its start. Because the block is so early, <b>three</b> things lose their blood supply at once.<br><b>The branches to the right ventricle</b>, which come off first, so its free wall stops.<br><b>The bottom wall</b> of the left ventricle, fed by the branch that runs on to the back of the heart.<br><b>The little branch to the AV node</b>, which in most people comes from this artery. That is why her pulse is 48 and why she may go into complete block.<br><b>Where the pain was:</b> in the upper belly, with vomiting. An inferior infarct is mistaken for indigestion more often than any other.'},
    {t: 'The right ventricle stretches', d: '<b>What you see:</b> her right ventricle, wide and pale, with its free wall hardly moving. It is a thin-walled pump built to push against the low pressure of the lungs, so it has little reserve when its own blood supply goes.<br><b>How it is measured:</b> the ring of the tricuspid valve normally travels <b>17 mm or more</b> toward the apex with each beat. Hers travels <b>11 mm</b>.<br><b>Where the blood goes instead:</b> it waits in front of the heart. The pressure in her right atrium is <b>16 mmHg</b>, her neck veins stand up to the earlobe, and they rise further when she breathes in rather than falling.<br><b>The good news in this picture:</b> the right ventricle often recovers well, because it is thin and is partly fed from the cavity itself.'},
    {t: 'Nothing reaches the left side', d: '<b>What you see:</b> a slice across both ventricles. The right one is wide and slack. The left one is small, strong and half empty, because almost nothing is being handed to it.<br><b>The sac matters:</b> the whole heart sits in a tight bag that does not stretch quickly. When the right side swells inside it, the only way is inward: the wall between the two chambers bulges <b>into the left ventricle</b> and takes away what little room it had.<br><b>The finding that names it:</b> <b>84/52</b> with a mean of <b>63</b>, neck veins standing up, and <b>clear lungs</b>. The pressure behind the left side is only <b>8 mmHg</b>. Low pressure with a wet left side is a failing left ventricle; low pressure with a dry one and full neck veins is this.<br><b>What must not be given:</b> nitroglycerin, morphine or a diuretic, each of which takes away the filling she is living on.'},
    {t: 'And too slow as well', d: '<b>What you see:</b> the small branch to the AV node, dark. Her rate is <b>48</b>.<br><b>Why that matters so much here:</b> what leaves the heart each minute is what leaves with each beat, times the number of beats. Each of her beats carries about <b>65 mL</b>, and she is only taking 48 of them: <b>65 x 48 = 3.1 liters a minute</b>. At 1.84 m² of body surface that is an index of <b>1.7</b>, well under the 2.5 a body needs.<br><b>Where it can go:</b> the atria and ventricles can part company completely. With a right ventricle that cannot fill itself, losing the atrial kick on top of that drops the pressure hard, which is why pacing here is often pacing both chambers rather than just the ventricle.'},
    {t: 'A little fluid, not a flood', d: '<b>What you see:</b> <b>500 mL</b> going in, and what it buys: <b>96/58</b>, with the right atrial pressure up from 16 to <b>18</b> and the index from 1.7 to about <b>2.0</b>.<br><b>Why not more:</b> in the classic study, loading these patients with fluid raised the right atrial pressure from <b>11 to 15 mmHg</b> while the cardiac index moved only from <b>1.9 to 2.1</b>. Most of the fluid went into stretching a ventricle that was already stretched.<br><b>What too much does</b> is drawn beside it, smaller: the right ventricle widens further, the wall between them pushes further into the left, and the output falls again. The rule is a bolus at a time with the pressure and the neck veins checked after each, and dobutamine once fluid stops helping.'},
    {t: 'The artery opens', d: '<b>What you see:</b> the artery and its branches to the right ventricle open again, with a stent holding the first part. The right free wall begins to move within hours.<br><b>What the study showed:</b> when the branches to the right ventricle were opened, the wall motion score of that ventricle improved from 3.0 to 1.4 within three days, and far fewer of those patients died or needed pacing. When they were not opened, it did not improve.<br><b>Her numbers now:</b> <b>72 a minute</b>, <b>110/68</b>, right atrial pressure down to <b>10</b>, index <b>2.6</b>. The AV conduction usually comes back with the blood supply.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, DEAD = '#6a5a62', SAC = '#e8dcc4';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const v4r = (x, y, mm) => { c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(x, y, 124, 74, 9); c.fill();
      c.strokeStyle = 'rgba(255,176,58,.6)'; c.lineWidth = 1.4; c.stroke(); G.taken(x - 4, y - 4, 132, 82);
      c.strokeStyle = '#ffd76a'; c.lineWidth = 2.4; c.beginPath();
      for (let i = 0; i <= 60; i++) { const q = i / 60, d = q * .56 - .1;
        let v = 0; if (d > -.04 && d < 0) v = -.1; if (d >= 0 && d < .03) v = .7; if (d >= .03 && d < .06) v = -.18;
        v += (d > .05 && d < .34 ? mm / 10 : 0) + (d > .16 && d < .3 ? .16 * Math.sin((d - .16) / .14 * Math.PI) : 0);
        c.lineTo(x + 8 + q * 108, y + 52 - v * 30); } c.stroke();
      G.text(x + 62, y + 18, 'V4R: up ' + mm + ' mm', {fs: 12, col: '#9fb3c2', raw: 1}); };
    const VENTS = (x, y, s, rvcol, sq, open0) => { c.save(); c.translate(x, y); c.scale(s, s);   // the two ventricles, side by side
      c.fillStyle = '#a83a46'; c.beginPath(); c.ellipse(56, 0, 74, 146, 0, 0, T); c.fill();   // the left one
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3.4; c.stroke();
      const w = 1 + open0 * .14;
      c.fillStyle = rvcol; c.beginPath();   // the right one, wrapped around it
      c.moveTo(44, -132); c.bezierCurveTo(-104 * w, -118, -124 * w, 86, -22, 142);
      c.bezierCurveTo(8, 118, 28, 58, 32, 0); c.bezierCurveTo(30, -64, 20, -106, 44, -132); c.closePath(); c.fill();
      c.strokeStyle = '#e8a8ae'; c.lineWidth = 3.4; c.stroke();
      c.fillStyle = '#3a0a12'; c.beginPath();
      c.moveTo(30, -104); c.bezierCurveTo(-80 * w, -92, -96 * w, 62, -24, 112);
      c.bezierCurveTo(-2, 92, 14, 50, 18, 0); c.bezierCurveTo(16, -52, 10, -84, 30, -104); c.closePath(); c.fill();
      for (let i = 0; i < 6; i++) { const a2 = hash(i) * T; G.rbc(-34 * w + Math.cos(a2) * 30, Math.sin(a2) * 64, 11, i, '#8e1a22', .85); }
      c.fillStyle = '#2a060c'; c.beginPath(); c.ellipse(60, 6, 38 - sq * 20, 110 - sq * 28, 0, 0, T); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(60, 6, 38 - sq * 20, 110 - sq * 28, 0, 0, T); c.stroke();
      c.restore(); };
    const SLICE = (x, y, s, bow, rvw, sq) => { c.save(); c.translate(x, y); c.scale(s, s);   // a slice across both ventricles
      c.strokeStyle = SAC; c.lineWidth = 7; c.beginPath(); c.ellipse(-16, 0, 150, 112, 0, 0, T); c.stroke();
      c.fillStyle = '#9c2a36'; c.beginPath(); c.ellipse(-84, 0, 62 + rvw * 26, 86, 0, 0, T); c.fill();   // the right ventricle
      c.strokeStyle = '#d8949a'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#3a0a12'; c.beginPath(); c.ellipse(-86, 0, 46 + rvw * 26, 70, 0, 0, T); c.fill();
      for (let i = 0; i < 5; i++) { const a = hash(i) * T; G.rbc(-86 + Math.cos(a) * (30 + rvw * 18), Math.sin(a) * 46, 10, i, '#8e1a22', .85); }
      c.fillStyle = '#a83a46'; c.beginPath(); c.arc(40, 0, 74 - sq * 8, 0, T); c.fill();   // the left ventricle
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
      c.save(); c.beginPath(); c.arc(40, 0, 74, 0, T); c.clip();
      c.fillStyle = '#2a060c'; c.beginPath();
      c.moveTo(-4 + bow * 30, -44); c.quadraticCurveTo(26 + bow * 46, 0, -4 + bow * 30, 44);
      c.bezierCurveTo(70, 56, 86 - sq * 16, 22, 86 - sq * 16, 0); c.bezierCurveTo(86 - sq * 16, -24, 70, -56, -4 + bow * 30, -44); c.closePath(); c.fill();
      c.restore();
      c.fillStyle = '#b4414e'; c.beginPath();   // the wall between them, bowing into the left
      c.moveTo(-26, -74); c.quadraticCurveTo(4 + bow * 42, 0, -26, 74); c.lineTo(-48, 62); c.quadraticCurveTo(-20 + bow * 34, 0, -48, -62); c.closePath(); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 2.4; c.stroke(); c.restore(); };

    if (n === 0) {   // ---- the block, and the three things behind it
      const bt = ((G.t * 48 / 60) % 1) < .3 ? 1 : 0;
      c.save(); c.translate(228, 330); c.scale(1.72, 1.72);
      c.strokeStyle = '#9c2a36'; c.lineWidth = 20; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, -64); c.quadraticCurveTo(22, -124, -40, -130); c.stroke();
      c.fillStyle = G.mix('#7a1c28', '#a03a46', bt); c.beginPath(); c.ellipse(-34, -56, 40, 30, -.2, 0, T); c.fill();
      c.beginPath(); c.ellipse(36, -54, 34, 28, .2, 0, T); c.fill();
      c.fillStyle = G.mix('#8e2430', '#b84a58', bt); c.beginPath();
      c.moveTo(-64, -30); c.bezierCurveTo(-96, 48, -38, 118, 8, 96); c.bezierCurveTo(66, 74, 82, -8, 54, -42); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(240,170,158,.3)'; c.lineWidth = 3; c.stroke(); c.restore();
      const RCA = [[274, 212], [330, 252], [356, 330], [336, 424], [278, 478]];
      G.duct(RCA, 20, {wall: '#c06a70', lum: '#7a0e18', wt: 3});
      G.duct([[352, 318], [318, 392], [286, 452]], 13, {wall: '#c06a70', lum: '#7a0e18', wt: 2.5});   // to the right ventricle
      G.duct([[286, 476], [216, 504], [148, 512]], 13, {wall: '#c06a70', lum: '#7a0e18', wt: 2.5});   // on to the bottom wall
      G.duct([[296, 464], [292, 420], [298, 382]], 9, {wall: '#c06a70', lum: '#7a0e18', wt: 2});      // up to the AV node
      { c.fillStyle = '#4a2a34'; c.beginPath(); c.ellipse(300, 230, 19, 30, -.5, 0, T); c.fill();
        c.strokeStyle = '#ffd2d8'; c.lineWidth = 2.4; c.stroke();
        for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? 'rgba(210,130,140,.6)' : 'rgba(40,20,28,.85)';
          c.beginPath(); c.arc(288 + hash(i) * 24, 208 + hash(i + 5) * 44, 4, 0, T); c.fill(); } }
      for (let i = 0; i < 4; i++) { const u = ((G.t * .3 + i / 4) % 1) * .16, Pp = G.along(RCA, u); G.rbc(Pp[0], Pp[1], 8, i, '#8e1a22', .9); }
      G.glow(298, 380, 28, '#8e8ea8', .3);
      c.fillStyle = '#8e8ea8'; c.beginPath(); c.ellipse(298, 380, 16, 12, 0, 0, T); c.fill();
      c.strokeStyle = '#b0b0c8'; c.lineWidth = 2; c.stroke();
      { c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(404, 330, 192, 212, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(398, 324, 204, 224);
        G.text(500, 366, 'THREE THINGS AT ONCE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(500, 404, 'The right ventricle', {fs: 14, col: rd, raw: 1});
        G.text(500, 442, 'The bottom wall', {fs: 14, col: rd, raw: 1});
        G.text(500, 480, 'The AV node', {fs: 14, col: rd, raw: 1});
        G.text(500, 518, 'so her pulse is 48', {fs: 13, col: am, raw: 1}); }
      v4r(412, 150, 1.5);
      LB(300, 230, sh('Blocked before any of its branches', 'Blocked before the branches'), 250, 96, {fs: 14, col: rd});
      G.label2(286, 452, 'To the right ventricle', 150, 420, {fs: 13, col: '#e8a0a8'});
      G.label2(148, 512, 'On to the bottom wall', 130, 570, {fs: 13, col: '#e8a0a8'});
      LB(298, 380, sh('The little branch to the AV node', 'The AV node branch'), 340, 570, {fs: 13, col: '#b0b0c8'});
    } else if (n === 1) {   // ---- the right ventricle, wide and still
      const ph = (G.t * 48 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
      VENTS(250, 300, 1.05, DEAD, sq, 1);
      { const tr = sq * 11, gh = sq * 17, X = 78, Y = 160;   // how far the valve ring travels
        c.strokeStyle = 'rgba(159,179,194,.45)'; c.lineWidth = 1.6; c.setLineDash([6, 6]);
        c.beginPath(); c.moveTo(X - 16, Y); c.lineTo(X + 112, Y); c.stroke(); c.setLineDash([]);
        c.strokeStyle = 'rgba(159,179,194,.45)'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(X + 112, Y); c.lineTo(X + 112, Y + 17 * 3.6); c.stroke();
        c.fillStyle = 'rgba(155,224,138,.25)'; c.fillRect(X - 10, Y, 52, gh * 3.6);
        c.fillStyle = 'rgba(255,122,106,.3)'; c.fillRect(X + 46, Y, 52, tr * 3.6);
        c.strokeStyle = g1; c.lineWidth = 5; c.beginPath(); c.moveTo(X - 10, Y + gh * 3.6); c.lineTo(X + 42, Y + gh * 3.6); c.stroke();
        c.strokeStyle = rd; c.lineWidth = 6; c.beginPath(); c.moveTo(X + 46, Y + tr * 3.6); c.lineTo(X + 98, Y + tr * 3.6); c.stroke();
        G.text(X + 16, Y - 14, '17', {fs: 13, col: g1, raw: 1}); G.text(X + 72, Y - 14, '11', {fs: 13, col: rd, raw: 1}); }
      G.text(250, 486, sh('The ring of the tricuspid valve barely travels', 'The valve ring barely travels'), {fs: 14, col: rd, w: 400});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(398, 96, 198, 168, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(392, 90, 210, 180);
        G.text(497, 130, 'HOW FAR THE RING MOVES', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(497, 172, 'Usual: 17 mm or more', {fs: 14, col: g1, raw: 1});
        G.text(497, 222, 'Hers: 11 mm', {fs: 22, col: rd, raw: 1});
        G.text(497, 252, '(TAPSE)', {fs: 12, col: '#9fb3c2', raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(398, 300, 198, 148, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(392, 294, 210, 160);
        G.text(497, 336, 'IN FRONT OF THE HEART', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(497, 382, 'CVP 16 mmHg', {fs: 19, col: am, raw: 1});
        G.text(497, 418, 'Neck veins to the ear,', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(497, 440, 'rising on breathing in', {fs: 13, col: '#cfdbe4', raw: 1}); }
      v4r(412, 470, 1.5);
      LB(180, 340, sh('Wide, pale and hardly moving', 'Wide, pale, still'), 140, 96, {fs: 14, col: DEAD});
      G.label2(316, 300, 'The left one still squeezes', 380, 560, {fs: 13, col: '#f0a89a'});
    } else if (n === 2) {   // ---- the slice: the septum pushed into the left
      const ph = (G.t * 48 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
      SLICE(214, 268, 1.12, cl((since - .5) / 2.6), cl((since - .4) / 3), sq);
      G.text(214, 420, sh('The wall between them bulges into the left', 'The wall bulges into the left'), {fs: 14, col: am, w: 400});
      { for (let i = 0; i < 2; i++) { const x = 92 + i * 96;   // clear lungs
          c.fillStyle = 'rgba(120,150,180,.35)'; c.beginPath();
          c.moveTo(x, 466); c.bezierCurveTo(x - 34, 500, x - 30, 552, x, 560); c.bezierCurveTo(x + 30, 552, x + 34, 500, x, 466); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(180,210,235,.6)'; c.lineWidth = 2; c.stroke(); }
        G.text(140, 584, sh('Clear lungs: wedge 8 mmHg', 'Clear lungs, wedge 8'), {fs: 13, col: '#9fe8ff', raw: 1}); }
      { c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(392, 96, 204, 150, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(386, 90, 216, 162);
        G.text(494, 130, 'WHAT REACHES THE BODY', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(494, 176, '84/52', {fs: 26, col: rd, raw: 1});
        G.text(494, 212, 'mean 63', {fs: 16, col: rd, raw: 1});
        G.text(494, 238, 'a body needs 65', {fs: 12, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(392, 282, 204, 160, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(386, 276, 216, 172);
        G.text(494, 318, 'NEVER HERE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(494, 354, 'Nitroglycerin', {fs: 15, col: rd, raw: 1});
        G.text(494, 384, 'Morphine', {fs: 15, col: rd, raw: 1});
        G.text(494, 414, 'A diuretic', {fs: 15, col: rd, raw: 1});
        G.text(494, 438, 'each takes her filling away', {fs: 11, col: am, raw: 1}); }
      v4r(412, 470, 1.5);
      LB(120, 268, sh('Wide and slack', 'Wide and slack'), 96, 96, {fs: 14, col: DEAD});
      G.label2(290, 268, 'Small, strong, and half empty', 330, 96, {fs: 13, col: '#f0a89a'});
    } else if (n === 3) {   // ---- and too slow
      const bt = (since * 48 / 60) % 1;
      c.fillStyle = '#8e3440'; c.beginPath(); c.ellipse(126, 196, 86, 62, -.1, 0, T); c.fill();   // right atrium
      c.strokeStyle = '#d8949a'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#8e3440'; c.beginPath(); c.ellipse(300, 192, 78, 56, .1, 0, T); c.fill();    // left atrium
      c.stroke();
      c.fillStyle = '#9c2a36'; c.beginPath();   // right ventricle
      c.moveTo(48, 256); c.bezierCurveTo(30, 380, 140, 452, 206, 424); c.lineTo(206, 256); c.closePath(); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#a83a46'; c.beginPath();   // left ventricle
      c.moveTo(216, 256); c.lineTo(216, 428); c.bezierCurveTo(300, 452, 370, 368, 356, 254); c.closePath(); c.fill();
      c.stroke();
      c.fillStyle = '#b4414e'; c.fillRect(204, 248, 16, 182);   // the wall between them
      c.strokeStyle = '#f0a89a'; c.lineWidth = 2; c.strokeRect(204, 248, 16, 182);
      c.fillStyle = 'rgba(232,220,196,.8)'; c.fillRect(44, 240, 320, 10);   // the valve plane
      { G.glow(78, 158, bt < .14 ? 54 : 34, '#ffd76a', bt < .14 ? .5 : .2);
        c.fillStyle = '#e8d28a'; c.beginPath(); c.ellipse(78, 158, 26, 18, -.2, 0, T); c.fill();
        c.strokeStyle = '#fff0b8'; c.lineWidth = 2.4; c.stroke();
        c.fillStyle = '#6a6a84'; c.beginPath(); c.ellipse(196, 232, 25, 18, 0, 0, T); c.fill();   // the AV node, starved
        c.strokeStyle = '#9a9ab4'; c.lineWidth = 2.4; c.stroke();
        c.strokeStyle = rd; c.lineWidth = 3;
        for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(186 + i * 20, 222); c.lineTo(198 + i * 20, 242);
          c.moveTo(198 + i * 20, 222); c.lineTo(186 + i * 20, 242); c.stroke(); }
        c.strokeStyle = 'rgba(232,220,196,.6)'; c.lineWidth = 5;   // the bundle, down the wall
        c.beginPath(); c.moveTo(208, 250); c.lineTo(212, 330); c.stroke();
        c.strokeStyle = '#c06a70'; c.lineWidth = 7; c.setLineDash([7, 8]);
        c.beginPath(); c.moveTo(240, 330); c.lineTo(206, 250); c.stroke(); c.setLineDash([]);
        if (bt < .45) { const u = bt / .45; G.dot(lp(78, 196, u), lp(158, 232, u), 7, '#ffd76a', 7, .9 * (1 - u * .5)); } }
      G.text(196, 486, sh('The branch that feeds the AV node is shut', 'The AV node branch is shut'), {fs: 14, col: rd, w: 380});
      { const X = 386, Y = 96, W = 210, H = 230;
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 14); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 30, 'WHAT LEAVES EACH MINUTE', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + W / 2, Y + 76, '65 mL a beat', {fs: 17, col: '#cfdbe4', raw: 1});
        G.text(X + W / 2, Y + 110, 'x 48 beats', {fs: 17, col: rd, raw: 1});
        c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(X + 34, Y + 130); c.lineTo(X + W - 34, Y + 130); c.stroke();
        G.text(X + W / 2, Y + 168, '3.1 L a minute', {fs: 21, col: rd, raw: 1});
        G.text(X + W / 2, Y + 204, 'Index 1.7 at 1.84 m²', {fs: 13, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(386, 356, 210, 132, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(380, 350, 222, 144);
        G.text(491, 392, 'IF THEY PART COMPANY', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(491, 428, 'Losing the atrial kick', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(491, 452, 'on top of this drops', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(491, 476, 'the pressure hard', {fs: 13, col: '#cfdbe4', raw: 1}); }
      v4r(412, 500, 1.5);
      LB(196, 232, sh('The AV node, starved', 'The AV node'), 150, 570, {fs: 14, col: '#b0b0c8'});
      G.label2(78, 158, 'The sinus node, still firing at 48', 90, 96, {fs: 13, col: '#ffd76a'});
    } else if (n === 4) {   // ---- 500 mL, and what too much does
      const run = cl((since - .5) / 3.2);
      { c.fillStyle = 'rgba(180,220,240,.35)'; c.beginPath(); c.roundRect(40, 96, 76, 126, 12); c.fill();   // the bag
        c.strokeStyle = '#9fe8ff'; c.lineWidth = 2.4; c.stroke();
        c.fillStyle = 'rgba(140,200,235,.6)'; c.fillRect(42, 98 + 122 * run * .8, 72, 122 * (1 - run * .8));
        G.text(78, 252, '500 mL', {fs: 15, col: '#9fe8ff', raw: 1});
        c.strokeStyle = 'rgba(159,179,194,.6)'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(78, 222); c.lineTo(78, 276); c.lineTo(132, 300); c.stroke();
        for (let i = 0; i < 3; i++) { const u = (G.t * .7 + i / 3) % 1; G.dot(78, lp(226, 272, u), 5, '#9fe8ff', 5, .8); } }
      SLICE(250, 360, .86, lp(.9, .64, run), lp(1, .84, run), .4);
      G.text(250, 486, sh('Enough to fill it, not enough to stretch it', 'Enough to fill, not to stretch'), {fs: 14, col: g1, w: 380});
      { const X = 386, Y = 96, W = 210, H = 210;
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 14); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 30, 'AFTER THE 500 mL', {fs: 12, col: '#9fb3c2', raw: 1});
        const rows2 = [['84/52', '96/58'], ['CVP 16', 'CVP 18'], ['Index 1.7', 'Index 2.0']];
        for (let i = 0; i < 3; i++) { const y = Y + 76 + i * 44;
          if (G.narrow) { G.text(X + W / 2, y, rows2[i][1], {fs: 15, col: g1, raw: 1}); continue; }
          G.text(X + 52, y, rows2[i][0], {fs: 14, col: '#9fb3c2', raw: 1});
          G.text(X + 158, y, rows2[i][1], {fs: 15, col: g1, raw: 1});
          G.arrow(X + 94, y - 5, X + 118, y - 5, '#9fb3c2', 3, .7); } }
      { const X = 386, Y = 336, W = 210, H = 168;
        c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(X, Y, W, H, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 28, 'WHAT TOO MUCH DOES', {fs: 12, col: '#9fb3c2', raw: 1});
        c.save(); c.translate(X + 62, Y + 96); c.scale(.3, .3); SLICE(0, 0, 1, 1.5, 2, .2); c.restore();
        G.text(X + 150, Y + 80, 'Wider right,', {fs: 12, col: rd, raw: 1});
        G.text(X + 150, Y + 102, 'narrower left,', {fs: 12, col: rd, raw: 1});
        G.text(X + 150, Y + 124, 'less output', {fs: 12, col: rd, raw: 1});
        G.text(X + W / 2, Y + 156, '1985: 11 to 15 mmHg, index 1.9 to 2.1', {fs: 11, col: am, raw: 1}); }
      v4r(40, 500, 1.5);
    } else {   // ---- the artery open again
      const run = cl((since - .4) / 2.2), ph = (G.t * 72 / 60) % 1, sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0;
      VENTS(250, 320, 1.02, G.mix(DEAD, '#b4414e', run), sq, 1 - run * .6);
      const RCA = [[214, 150], [152, 184], [118, 250], [128, 330], [176, 402]];
      G.duct(RCA, 17, {wall: '#c06a70', lum: '#7a0e18', wt: 3});
      { c.strokeStyle = '#cfdbe4'; c.lineWidth = 3;   // the stent in the first part
        for (let i = 0; i < 6; i++) { const u = .06 + i * .07, Pp = G.along(RCA, u);
          c.beginPath(); c.moveTo(Pp[0] - 11, Pp[1] - 9); c.lineTo(Pp[0] + 11, Pp[1] + 9); c.stroke(); } }
      for (let i = 0; i < 7; i++) { const u = ((G.t * .3 + i / 7) % 1) * run, Pp = G.along(RCA, u); G.rbc(Pp[0], Pp[1], 8, i, '#8e1a22', .9); }
      for (let i = 0; i < 3; i++) { const mv = Math.sin(G.t * 2.4) * .5 + .5;
        G.arrow(148, 250 + i * 54, 148 + 10 + mv * run * 26, 250 + i * 54, g1, 4, .3 + run * .7); }
      G.text(250, 500, sh('The right free wall begins to move within hours', 'The right wall moves again'), {fs: 14, col: g1, w: 420});
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(396, 96, 200, 200, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(390, 90, 212, 212);
        G.text(496, 130, 'NOW', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(496, 170, '72 a minute', {fs: 17, col: g1, raw: 1});
        G.text(496, 206, '110/68', {fs: 19, col: g1, raw: 1});
        G.text(496, 242, 'CVP 10', {fs: 15, col: g1, raw: 1});
        G.text(496, 276, 'Index 2.6', {fs: 15, col: g1, raw: 1}); }
      { c.fillStyle = 'rgba(10,14,20,.85)'; c.beginPath(); c.roundRect(396, 330, 200, 160, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(390, 324, 212, 172);
        G.text(496, 366, 'WHEN THE BRANCHES OPEN', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(496, 404, 'Wall motion score', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(496, 440, '3.0 to 1.4', {fs: 20, col: g1, raw: 1});
        G.text(496, 472, 'in three days', {fs: 13, col: '#cfdbe4', raw: 1}); }
      LB(176, 402, sh('The branch to the right ventricle, open', 'The branch is open'), 200, 560, {fs: 13, col: '#e8a0a8'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 5 ? 72 : 48, stv = [.24, .24, .24, .24, .2, .04][n], per = 60 / hr;
      for (let k = 0; k < 10; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG III, 48/min', 'EKG III, 48/min', 'EKG III, 48/min', 'EKG III, 48/min', 'EKG III, 48/min', 'EKG III, 72/min'][n] : ['EKG (III): ST up, and higher here than in II', 'EKG (III): 48 a minute, ST up',
        'EKG (III): 48 a minute, ST up', 'EKG (III): 48 a minute: the node is starved',
        'EKG (III): 48 a minute, after the fluid', 'EKG (III): 72 a minute, the ST settling'][n]); }
    const rows = n === 0 ? [['Blocked before any of its branches', rd], ['The right ventricle, the bottom wall,', am], ['and the branch to the AV node', am], ['Pain in the upper belly, and vomiting', wt]]
      : n === 1 ? [['The right free wall is pale and still', rd], ['The valve ring travels 11 mm, not 17', rd], ['CVP 16: the blood waits in front', am], ['The right ventricle often recovers well', g1]]
      : n === 2 ? [['84/52, mean 63', rd], ['Clear lungs, wedge only 8 mmHg', am], ['The wall bulges into the left ventricle', am], ['No nitroglycerin, morphine or diuretic', rd]]
      : n === 3 ? [['The AV node branch is shut: 48 a minute', rd], ['65 mL a beat x 48 = 3.1 L a minute', rd], ['Index 1.7 at 1.84 m² of body', am], ['Losing the atrial kick would drop it further', am]]
      : n === 4 ? [['500 mL: 96/58, CVP 18, index 2.0', g1], ['1985: CVP 11 to 15, index only 1.9 to 2.1', am], ['Too much widens the right and squeezes the left', rd], ['A bolus at a time, then dobutamine', wt]]
      : [['The artery and its branches are open', g1], ['Wall motion score 3.0 to 1.4 in three days', g1], ['72 a minute, 110/68, CVP 10, index 2.6', g1], ['AV conduction comes back with the blood', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'backwall', sim: 'heart', lv: 'Organ', title: 'The wall at the back that no lead looks at',
  zin: 'myo-ap', zout: 'body',
  kw: /posterior.{0,16}(stemi|infarct)|circumflex|V7.{0,6}V9|ST depression.{0,14}V1|familial hyperchol/i,
  src: [['Posterior leads find what the usual twelve miss (Am Heart J 1999)', P('10539826')],
    ['A still back wall and the leaking mitral valve (Am J Physiol 2018)', P('29101180')],
    ['The receptor pathway for cholesterol (Science 1986)', P('3513311')],
    ['Adding an injection to a statin in familial high cholesterol (Lancet 2015)', P('25282519')]],
  steps: [{t: 'The artery around the back', d: '<b>What you see:</b> the heart turned so you are looking at its back. One artery curls around the left side in the groove between the upper and lower chambers and feeds the side wall and the <b>back wall</b>. It is closed in its middle, and the muscle beyond it is going pale.<br><b>Why this one hides:</b> the front of the heart lies against the chest wall, close to where the stickers go. The back wall faces the spine, a hand\'s breadth away, with lung and bone in between.<br><b>What he felt:</b> a dull pressure <b>between the shoulder blades</b> and in the left chest, two hours into a morning ride. He thought he had pulled a muscle.'},
    {t: 'No lead looks there', d: '<b>What you see:</b> a slice through his chest from above, with the six chest stickers in their usual places. Look at where they point. <b>V1 and V2</b> sit over the right side and the wall between the chambers, <b>V3 and V4</b> over the front and the tip, <b>V5 and V6</b> around the left side. Every one of them looks at the heart from the front or the side.<br><b>The injured muscle is behind.</b> Not one of the twelve usual views faces it, which is why his first tracing showed only about a millimeter of elevation in I and half that in aVL, and was nearly called a strained muscle.<br><b>What to do instead:</b> move three stickers around to the back, below the left shoulder blade, in the same line: <b>V7, V8 and V9</b>. They look straight at the wall that is injured. Adding them finds injuries that the usual twelve miss.'},
    {t: 'The same picture, upside down', d: '<b>What you see:</b> the two tracings side by side. In <b>V8</b>, behind him, the segment after the QRS sits <b>1 mm above</b> the line, which is the real picture of the injury. In <b>V2</b>, on the front of his chest, the same current is coming <b>toward</b> the sticker instead of away from it, so everything is drawn the other way up: the segment sits <b>2 mm below</b> the line, and the R wave is <b>taller</b> than it should be.<br><b>The trick worth keeping:</b> turn the paper over and hold it to the light. The upside-down V2 looks like an ordinary injury pattern, because it is one.<br><b>The rule that follows:</b> flat ST depression in V1 to V3 with a tall R is an injury at the back until proven otherwise, and it counts as one for treatment.'},
    {t: 'The valve loses its hold', d: '<b>What you see:</b> the mitral valve from the side. The back wall and the small muscle standing on it, which holds the back leaflet by its cords, have both stopped moving.<br><b>Why the valve leaks:</b> that leaflet is held like a parachute on strings. When the wall it stands on neither shortens nor lifts, the strings pull the leaflet down and hold it open, so the two leaflets no longer meet. A small jet goes backward into the left atrium with each beat.<br><b>Why you may hear nothing:</b> this kind of leak is often silent, and his heart sounds were called normal. It is found by looking, not by listening, which is why an echo is done when the back wall is involved.<br><b>What it would mean if it grew:</b> the cords or the muscle itself can tear in the days after, and that is a different, very dangerous thing.'},
    {t: 'The artery opens', d: '<b>What you see:</b> a wire passed through the blocked middle of the artery, a balloon opened over it, and a stent left to hold it. Blood runs round to the back wall again.<br><b>What changes on the tracing:</b> the raised segment in V8 comes back to the line and the depression in V2 goes with it. That is the signal that the muscle, not just the artery, is getting blood.<br><b>What changes in the picture:</b> the back wall starts pulling again within hours, and the small leak at the mitral valve usually settles as it does.<br><b>Where he is now:</b> <b>80 a minute</b>, comfortable, with a normal blood pressure.'},
    {t: 'Half the gates', d: '<b>What you see:</b> two liver cells. A liver cell pulls cholesterol out of the blood through gates on its surface called LDL receptors: the particle docks, the cell swallows it, and the gate goes back up for the next one.<br><b>His inheritance:</b> one of his two copies of the gene for that gate does not work, so he has about <b>half</b> the working gates of the cell beside him. The LDL that the gates do not take stays in the blood: <b>240 mg/dL</b> untreated, against about 120 in someone else his age. Decades of that is what put the yellow deposits in his artery wall, and the thickened lumps over his Achilles tendons.<br><b>What brings it down:</b> a statin makes the cell short of cholesterol so it builds <b>more</b> gates. An injection that blocks PCSK9, the protein that sends gates to be destroyed after one use, keeps them on the surface for another round. Together they take a man like him from about 150 on treatment to near <b>50</b>.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u, beats = [],
      sh = (a, b) => G.narrow ? b : a, DEAD = '#6a5a62', LDL = '#ffd76a';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const trace = (x, y, w, h, mm, tallR, nm, col) => {   // one lead, with its ST segment where it belongs
      c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
      c.strokeStyle = G.rgba(col, .6); c.lineWidth = 1.4; c.stroke(); G.taken(x - 4, y - 4, w + 8, h + 8);
      c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.2; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(x + 8, y + h * .62); c.lineTo(x + w - 8, y + h * .62); c.stroke(); c.setLineDash([]);
      c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath();
      for (let i = 0; i <= 90; i++) { const q = i / 90, d = q * .62 - .12;
        let v = 0; if (d > -.06 && d < -.02) v = .1; if (d > -.02 && d < 0) v = -.14;
        if (d >= 0 && d < .035) v = tallR; if (d >= .035 && d < .07) v = -.16;
        v += (d > .06 && d < .38 ? mm / 10 : 0) + (d > .2 && d < .34 ? .18 * Math.sin((d - .2) / .14 * Math.PI) : 0);
        c.lineTo(x + 10 + q * (w - 20), y + h * .62 - v * h * .34); } c.stroke();
      G.text(x + w / 2, y + 20, nm, {fs: 13, col: '#9fb3c2', raw: 1}); };

    if (n === 0) {   // ---- the artery that curls around the back
      const ph = (G.t * 92 / 60) % 1, bt = ph < .3 ? Math.sin(ph / .3 * Math.PI) : 0, pale = cl((since - .8) / 3);
      c.save();
      c.fillStyle = G.mix('#7a1c28', '#8e2834', bt); c.beginPath();   // the two upper chambers
      c.ellipse(178, 216, 66, 48, -.1, 0, T); c.fill();
      c.strokeStyle = 'rgba(240,170,158,.34)'; c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.ellipse(306, 208, 58, 44, .12, 0, T); c.fill(); c.stroke();
      c.fillStyle = G.mix('#9c2a36', '#b6444e', bt); c.beginPath();   // the lower chambers, seen from behind
      c.moveTo(118, 296); c.bezierCurveTo(96, 400, 164, 516, 250, 512);
      c.bezierCurveTo(330, 506, 378, 392, 360, 286); c.bezierCurveTo(300, 324, 182, 330, 118, 296); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 3.2; c.stroke();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(255,200,190,.12)'; c.lineWidth = 3;   // muscle fibres sweeping to the tip
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(112 + i * 14, 300);
        c.quadraticCurveTo(170 + i * 20, 430, 246 + i * 8, 514); c.stroke(); }
      c.globalAlpha = pale * .72; c.fillStyle = DEAD; c.beginPath();   // what the closed artery fed, going pale
      c.moveTo(108, 292); c.bezierCurveTo(92, 404, 160, 520, 252, 516); c.lineTo(250, 286); c.closePath(); c.fill();
      c.restore();
      c.restore();
      const CX = [[374, 242], [326, 288], [252, 306], [176, 292], [130, 252]];
      G.duct(CX, 17, {wall: '#c06a70', lum: '#7a0e18', wt: 3});                       // in the groove, around to the back
      G.duct([[216, 304], [198, 350], [206, 400], [224, 448]], 9, {wall: '#b86068', lum: '#5e1018', wt: 2.2});
      G.duct([[162, 286], [136, 330], [134, 380], [150, 424]], 8, {wall: '#b86068', lum: '#5e1018', wt: 2.2});
      G.duct([[316, 294], [336, 340], [336, 390], [320, 436]], 9, {wall: '#c87078', lum: '#7a0e18', wt: 2.2});
      { c.save(); c.translate(252, 306); c.rotate(-.14);                              // the closed middle
        c.fillStyle = '#4a2a34'; c.beginPath(); c.ellipse(0, 0, 27, 16, 0, 0, T); c.fill();
        c.strokeStyle = '#ffd2d8'; c.lineWidth = 2.4; c.stroke();
        for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? 'rgba(210,130,140,.65)' : 'rgba(36,18,26,.9)';
          c.beginPath(); c.arc(-21 + hash(i) * 42, -9 + hash(i + 7) * 18, 4.2, 0, T); c.fill(); }
        c.restore(); }
      for (let i = 0; i < 5; i++) { const u = ((G.t * .32 + i / 5) % 1) * .34, Pp = G.along(CX, u); G.rbc(Pp[0], Pp[1], 8, i, '#8e1a22', .9); }
      for (let i = 0; i < 3; i++) { const u = (G.t * .5 + i / 3) % 1, Pp = G.along([[318, 292], [334, 360], [322, 430]], u); G.rbc(Pp[0], Pp[1], 7, i, '#8e1a22', .8); }
      G.text(92, 116, sh('SEEN FROM BEHIND', 'FROM BEHIND'), {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(30, 102, 124, 26);
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(430, 360, 166, 168, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(424, 354, 178, 180);
        G.text(513, 396, sh('WHERE IT HURT', 'WHERE IT HURT'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(513, 434, 'Between the', {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(513, 458, sh('shoulder blades,', 'shoulder blades'), {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(513, 482, 'on a bike ride', {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(513, 514, sh('92 a minute, 124/76', '92, 124/76'), {fs: 12, col: am, raw: 1}); }
      LB(252, 306, sh('Closed in the middle of the artery', 'Closed in the middle'), 300, 122, {fs: 14, col: rd});
      LB(168, 430, sh('The back wall, going pale', 'The back wall'), 120, 560, {fs: 14, col: DEAD});
      G.label2(352, 258, sh('It runs in the groove', 'In the groove'), 470, 214, {fs: 13, col: '#e8a0a8'});
    } else if (n === 1) {   // ---- a slice through the chest from above
      c.fillStyle = 'rgba(176,144,124,.5)'; c.beginPath(); c.ellipse(250, 300, 230, 168, 0, 0, T); c.fill();
      c.strokeStyle = 'rgba(216,180,158,.5)'; c.lineWidth = 3; c.stroke();
      c.fillStyle = 'rgba(120,150,180,.3)'; c.beginPath(); c.ellipse(150, 290, 92, 120, -.2, 0, T); c.fill();
      c.beginPath(); c.ellipse(368, 290, 86, 118, .2, 0, T); c.fill();
      c.fillStyle = '#e8dcc4'; c.beginPath(); c.ellipse(250, 164, 30, 17, 0, 0, T); c.fill();   // the breastbone, in front
      c.beginPath(); c.ellipse(250, 438, 28, 24, 0, 0, T); c.fill();                            // the spine, behind
      { const bt = ((G.t * 92 / 60) % 1) < .3 ? 1 : 0;
        c.fillStyle = G.mix('#8e2430', '#a8404c', bt); c.beginPath(); c.ellipse(244, 300, 104, 86, -.1, 0, T); c.fill();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#9c2a36'; c.beginPath(); c.ellipse(198, 286, 52, 56, 0, 0, T); c.fill();
        c.fillStyle = DEAD; c.beginPath();   // the injured wall, at the back
        c.ellipse(244, 300, 104, 86, -.1, Math.PI * .18, Math.PI * .86); c.arc(244, 300, 62, Math.PI * .86, Math.PI * .18, true); c.closePath(); c.fill();
        c.fillStyle = '#2a060c'; c.beginPath(); c.ellipse(268, 296, 48, 44, 0, 0, T); c.fill(); }
      { const P6 = [[250, 150, 'V1'], [288, 158, 'V2'], [330, 182, 'V3'], [368, 212, 'V4'], [412, 256, 'V5'], [436, 302, 'V6']];
        for (const [x, y, nm] of P6) { c.fillStyle = '#dfe6ee'; c.beginPath(); c.arc(x, y, 11, 0, T); c.fill();
          c.strokeStyle = '#9fb3c2'; c.lineWidth = 1.6; c.stroke();
          c.strokeStyle = 'rgba(159,179,194,.45)'; c.lineWidth = 1.6; c.setLineDash([5, 6]);
          c.beginPath(); c.moveTo(x, y); c.lineTo(244 + (x - 244) * .34, 300 + (y - 300) * .34); c.stroke(); c.setLineDash([]);
          G.text(x, y - 18, nm, {fs: 12, col: '#cfdbe4', raw: 1}); } }
      { const u = cl((since - 1.6) / 1.6), P3 = [[86, 414, 'V7'], [144, 450, 'V8'], [210, 466, 'V9']];
        for (let i = 0; i < 3; i++) { const [x, y, nm] = P3[i]; if (u < i * .25) continue;
          c.fillStyle = LDL; c.beginPath(); c.arc(x, y, 12, 0, T); c.fill();
          c.strokeStyle = '#fff0b8'; c.lineWidth = 2; c.stroke();
          c.strokeStyle = G.rgba(LDL, .6); c.lineWidth = 2; c.setLineDash([5, 6]);
          c.beginPath(); c.moveTo(x, y); c.lineTo(244 + (x - 244) * .4, 300 + (y - 300) * .4); c.stroke(); c.setLineDash([]);
          G.text(x - 22, y + 26, nm, {fs: 13, col: LDL, raw: 1}); } }
      G.text(250, 112, sh('A SLICE THROUGH HIS CHEST, FROM ABOVE', 'HIS CHEST FROM ABOVE'), {fs: 12, col: '#9fb3c2', raw: 1});
      { c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(470, 380, 126, 176, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(464, 374, 138, 188);
        G.text(533, 418, 'HIS FIRST', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(533, 440, 'TRACING', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(533, 480, sh('about 1 mm', 'about 1 mm'), {fs: 15, col: rd, raw: 1});
        G.text(533, 506, sh('in I, half that', 'in I, half that'), {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(533, 528, 'in aVL', {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(533, 552, sh('nearly missed', 'nearly missed'), {fs: 12, col: am, raw: 1}); }
      LB(276, 352, sh('The injured wall faces the spine', 'It faces the spine'), 300, 560, {fs: 14, col: DEAD});
      G.label2(144, 450, 'V7, V8, V9: below the left shoulder blade', 92, 560, {fs: 13, col: LDL});
    } else if (n === 2) {   // ---- the mirror
      trace(30, 120, 250, 150, 1, .9, 'V8, at his back', LDL);
      trace(30, 330, 250, 150, -2, 1.5, 'V2, on his chest', '#8fb8ff');
      { const flip = (since % 7) / 7, on = flip > .45;
        c.save(); c.translate(430, 404); c.scale(1, on ? -1 : 1); c.translate(-430, -404);
        trace(320, 330, 250, 150, on ? -2 : -2, 1.5, on ? '' : '', '#8fb8ff'); c.restore();
        G.text(445, 306, on ? sh('TURNED OVER: the same injury', 'TURNED OVER') : sh('TURN IT OVER AND LOOK', 'TURN IT OVER'), {fs: 13, col: on ? g1 : '#9fb3c2', raw: 1});
        c.strokeStyle = g1; c.lineWidth = 3;
        c.beginPath(); c.arc(445, 524, 22, Math.PI * .2, Math.PI * 1.5); c.stroke();
        G.arrow(428, 506, 442, 500, g1, 4, 1); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(300, 120, 292, 150, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(294, 114, 304, 162);
        G.text(446, 158, sh('ONE INJURY, TWO DRAWINGS', 'ONE INJURY, TWO VIEWS'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(446, 196, sh('Behind: 1 mm up', 'Behind: 1 mm up'), {fs: 15, col: LDL, raw: 1});
        G.text(446, 228, sh('In front: 2 mm down,', 'In front: 2 mm down'), {fs: 15, col: '#8fb8ff', raw: 1});
        G.text(446, 256, 'with a tall R', {fs: 15, col: '#8fb8ff', raw: 1}); }
      G.text(300, 570, sh('Flat depression in V1 to V3 with a tall R is an injury at the back until proven otherwise', 'Depression in V1 to V3 with a tall R: an injury at the back'), {fs: 13, col: am, w: 560});
    } else if (n === 3) {   // ---- the valve that no longer closes
      const ph = (G.t * 92 / 60) % 1, sys = ph < .44, sq = sys ? Math.sin(ph / .44 * Math.PI) : 0;
      c.fillStyle = '#8e3440'; c.beginPath();                                   // the upper chamber
      c.moveTo(112, 248); c.bezierCurveTo(104, 130, 356, 130, 348, 248); c.closePath(); c.fill();
      c.strokeStyle = '#d8949a'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#a83a46'; c.beginPath();                                   // the lower chamber, cut open
      c.moveTo(112, 248); c.bezierCurveTo(118, 430, 172, 532, 230, 534);
      c.bezierCurveTo(288, 532, 342, 430, 348, 248); c.closePath(); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3.2; c.stroke();
      { c.fillStyle = DEAD; c.beginPath();                                      // the back wall: not moving
        c.moveTo(348, 248); c.bezierCurveTo(342, 430, 288, 532, 230, 534);
        c.lineTo(230, 496); c.bezierCurveTo(272, 494, 306, 424, 310, 248); c.closePath(); c.fill();
        c.strokeStyle = '#8e8088'; c.lineWidth = 2.4; c.stroke(); }
      c.fillStyle = '#2a060c'; c.beginPath();                                   // the cavity
      c.moveTo(150, 248); c.bezierCurveTo(154 + sq * 16, 424, 190 + sq * 10, 496, 230, 498);
      c.bezierCurveTo(270, 496, 306, 424, 310, 248); c.closePath(); c.fill();
      { c.fillStyle = '#b4414e'; c.save(); c.translate(180, 392); c.rotate(.22);   // the muscle in front: still working
        c.beginPath(); c.ellipse(0, 0, 17, 38 - sq * 7, 0, 0, T); c.fill();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 2.2; c.stroke(); c.restore();
        c.fillStyle = DEAD; c.save(); c.translate(282, 388); c.rotate(-.22);       // the muscle on the back wall: still
        c.beginPath(); c.ellipse(0, 0, 17, 38, 0, 0, T); c.fill();
        c.strokeStyle = '#8e8088'; c.lineWidth = 2.2; c.stroke(); c.restore(); }
      { const ft = [212 - (sys ? 0 : 18), 322 + (sys ? 0 : 12)], bt = [258, 372];    // the two leaflets
        c.strokeStyle = '#e8dcc4'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round';
        c.lineWidth = 13; c.beginPath(); c.moveTo(150, 250); c.quadraticCurveTo(172, 292, ft[0], ft[1]); c.stroke();
        c.beginPath(); c.moveTo(310, 250); c.quadraticCurveTo(298, 318, bt[0], bt[1]); c.stroke();
        c.strokeStyle = 'rgba(232,220,196,.8)'; c.lineWidth = 2.4;                   // the strings
        for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ft[0] - 5 + i * 5, ft[1]); c.lineTo(172 + i * 6, 360); c.stroke();
          c.beginPath(); c.moveTo(bt[0] - 5 + i * 5, bt[1]); c.lineTo(274 + i * 6, 356); c.stroke(); }
        c.fillStyle = '#e8dcc4'; c.beginPath(); c.arc(150, 250, 9, 0, T); c.fill();
        c.beginPath(); c.arc(310, 250, 9, 0, T); c.fill();
        c.strokeStyle = G.rgba(rd, .5); c.lineWidth = 2; c.setLineDash([6, 6]);      // where the tips should meet
        c.beginPath(); c.moveTo(ft[0] + 6, ft[1] + 4); c.lineTo(bt[0] - 6, bt[1] - 4); c.stroke(); c.setLineDash([]);
        c.fillStyle = G.rgba(rd, .16); c.beginPath();                                 // the path of the leak
        c.moveTo(232, 348); c.lineTo(250, 348); c.lineTo(276, 196); c.lineTo(214, 196); c.closePath(); c.fill();
        G.arrow(240, 344, 246, 214, rd, 4, .8);
        if (sys) for (let i = 0; i < 6; i++) { const u = ((G.t * 1.5 + i / 6) % 1);   // the jet going backward
          G.dot(lp(240, 250, u) + Math.sin(u * 8 + i) * (8 + u * 20), lp(344, 182, u), 7, '#ff9a8a', 7, .95 * (1 - u * .45)); } }
      G.text(230, 566, sh('The strings hold the back leaflet open', 'The strings hold it open'), {fs: 14, col: rd, raw: 1});
      G.taken(96, 552, 268, 28);
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(398, 96, 198, 196, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(392, 90, 210, 208);
        G.text(497, 134, sh('WHY NOTHING IS HEARD', 'OFTEN SILENT'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(497, 174, sh('This leak is often', 'This leak is'), {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(497, 198, sh('silent: his heart', 'often silent:'), {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(497, 222, sh('sounds were normal', 'normal sounds'), {fs: 14, col: '#cfdbe4', raw: 1});
        G.text(497, 262, sh('Found by looking,', 'Found by'), {fs: 13, col: am, raw: 1});
        G.text(497, 286, sh('not by listening', 'looking'), {fs: 13, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(40,10,14,.88)'; c.beginPath(); c.roundRect(398, 330, 198, 156, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(392, 324, 210, 168);
        G.text(497, 368, 'IF IT GREW', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(497, 404, sh('A string or the muscle', 'A string or the'), {fs: 13, col: rd, raw: 1});
        G.text(497, 428, sh('itself can tear in', 'muscle can tear'), {fs: 13, col: rd, raw: 1});
        G.text(497, 452, sh('the days after:', 'in the days after'), {fs: 13, col: rd, raw: 1});
        G.text(497, 478, sh('a different emergency', 'another emergency'), {fs: 13, col: am, raw: 1}); }
      LB(286, 400, sh('The muscle on the back wall: still', 'That muscle: still'), 330, 560, {fs: 13, col: DEAD});
      G.label2(246, 210, 'A small jet back into the upper chamber', 210, 96, {fs: 13, col: rd});
    } else if (n === 4) {   // ---- the artery opens, in three moves
      const seg = (y, stage, cap) => {
        const x0 = 24, x1 = 306, mid = (x0 + x1) / 2, r = 25, open = stage >= 1 ? cl((since - .6 - stage * .9) / 1.2) : 0;
        c.fillStyle = '#7a0e18'; c.beginPath(); c.roundRect(x0, y - r, x1 - x0, r * 2, r); c.fill();
        const nar = stage === 0 ? 1 : 1 - open * .86;
        c.fillStyle = 'rgba(214,170,74,.92)'; c.beginPath();                      // what is blocking it: the same yellow
        c.moveTo(mid - 54, y - r); c.bezierCurveTo(mid - 20, y - r + 4 * nar, mid + 20, y - r + 4 * nar, mid + 54, y - r);
        c.lineTo(mid + 54, y - r + 2); c.bezierCurveTo(mid + 14, y - 2 + (r - 2) * (1 - nar), mid - 14, y - 2 + (r - 2) * (1 - nar), mid - 54, y - r + 2);
        c.closePath(); c.fill();
        c.save(); c.scale(1, -1); c.translate(0, -2 * y); c.beginPath();
        c.moveTo(mid - 54, y - r); c.bezierCurveTo(mid - 20, y - r + 4 * nar, mid + 20, y - r + 4 * nar, mid + 54, y - r);
        c.lineTo(mid + 54, y - r + 2); c.bezierCurveTo(mid + 14, y - 2 + (r - 2) * (1 - nar), mid - 14, y - 2 + (r - 2) * (1 - nar), mid - 54, y - r + 2);
        c.closePath(); c.fill(); c.restore();
        c.strokeStyle = '#c06a70'; c.lineWidth = 3; c.beginPath(); c.roundRect(x0, y - r, x1 - x0, r * 2, r); c.stroke();
        if (stage === 0) { c.strokeStyle = '#dfe6ee'; c.lineWidth = 4; c.lineCap = 'round';   // the wire
          c.beginPath(); c.moveTo(x0 + 6, y + 6); c.lineTo(lp(x0 + 20, x1 + 24, cl((since - .4) / 1.6)), y + 1); c.stroke();
          c.fillStyle = '#dfe6ee'; c.beginPath(); c.arc(lp(x0 + 20, x1 + 24, cl((since - .4) / 1.6)), y + 1, 5, 0, T); c.fill(); }
        if (stage === 1) { const bl = cl((since - 1.5) / 1.4);                                // the balloon
          c.strokeStyle = '#dfe6ee'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 6, y); c.lineTo(x1 - 10, y); c.stroke();
          c.fillStyle = 'rgba(200,226,255,.34)'; c.strokeStyle = '#bcd8ff'; c.lineWidth = 2.4;
          c.beginPath(); c.ellipse(mid, y, 62, 6 + bl * 19, 0, 0, T); c.fill(); c.stroke(); }
        if (stage === 2) { const st = cl((since - 2.4) / 1.4);                                // the stent, left behind
          c.strokeStyle = '#cfdbe4'; c.lineWidth = 2.6;
          c.lineWidth = 1.8;
          for (let i = 0; i <= 11; i++) { const x = mid - 78 + i * 14.2;
            c.beginPath(); c.moveTo(x, y - r * .84 * st); c.lineTo(x + 14, y + r * .84 * st); c.stroke();
            c.beginPath(); c.moveTo(x + 14, y - r * .84 * st); c.lineTo(x, y + r * .84 * st); c.stroke(); }
          c.strokeStyle = 'rgba(207,219,228,.8)'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(mid - 78, y - r * .84 * st); c.lineTo(mid + 80, y - r * .84 * st); c.stroke();
          c.beginPath(); c.moveTo(mid - 78, y + r * .84 * st); c.lineTo(mid + 80, y + r * .84 * st); c.stroke();
          for (let i = 0; i < 6; i++) { const u = (G.t * .34 + i / 6) % 1; G.rbc(lp(x0 + 8, x1 - 8, u), y + Math.sin(u * 5 + i) * 8, 10, i, '#8e1a22', .92); } }
        else for (let i = 0; i < 3; i++) { const u = ((G.t * .34 + i / 3) % 1) * .3; G.rbc(lp(x0 + 8, x1 - 8, u), y + Math.sin(u * 5 + i) * 7, 10, i, '#8e1a22', .8); }
        G.text(mid, y + r + 26, cap, {fs: 13, col: stage === 2 ? g1 : '#cfdbe4', raw: 1}); G.taken(x0, y + r + 12, x1 - x0, 26); };
      seg(96, 0, sh('1  A wire crosses the block', '1  A wire crosses it'));
      seg(232, 1, sh('2  A balloon opens it', '2  A balloon opens it'));
      seg(368, 2, sh('3  A stent holds it open', '3  A stent holds it'));
      { const back = cl((since - 2.8) / 2.2), mv = Math.sin(G.t * 2.4) * .5 + .5;
        c.fillStyle = G.mix(DEAD, '#b4414e', back); c.beginPath();
        c.moveTo(70, 470); c.bezierCurveTo(44, 540, 108, 592, 164, 568); c.bezierCurveTo(192, 534, 186, 490, 162, 464); c.closePath(); c.fill();
        c.strokeStyle = '#e8a8ae'; c.lineWidth = 3; c.stroke();
        for (let i = 0; i < 3; i++) G.arrow(88 + i * 26, 552, 94 + i * 26, 542 - mv * back * 22, g1, 4, .3 + back * .7);
        G.text(262, 520, sh('The back wall pulls again', 'It pulls again'), {fs: 13, col: g1, raw: 1}); G.taken(182, 506, 160, 26); }
      trace(392, 390, 200, 130, lp(1, .05, cl((since - 3) / 2)), .9, 'V8', g1);
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(392, 180, 200, 160, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(386, 174, 212, 172);
        G.text(492, 218, 'AFTER THE STENT', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(492, 258, '80 a minute', {fs: 18, col: g1, raw: 1});
        G.text(492, 294, '124/76', {fs: 17, col: g1, raw: 1});
        G.text(492, 326, sh('V8 back on the line', 'V8 on the line'), {fs: 13, col: g1, raw: 1}); }
    } else {   // ---- half the gates
      const cell = (x, y, gates, lab, col) => { c.fillStyle = '#51306f';
        c.beginPath(); c.roundRect(x - 92, y - 74, 184, 148, 26); c.fill();
        c.fillStyle = '#8e5aa8'; c.beginPath(); c.roundRect(x - 86, y - 68, 172, 136, 22); c.fill();
        c.fillStyle = '#3a2450'; c.beginPath(); c.ellipse(x, y + 16, 44, 30, 0, 0, T); c.fill();
        c.strokeStyle = '#51306f'; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 92, y - 74, 184, 148, 26); c.stroke();
        for (let i = 0; i < 6; i++) { const gx = x - 74 + i * 30;   // the gates on the surface
          if (i >= gates) continue;
          c.fillStyle = '#e8c0a8'; c.beginPath(); c.roundRect(gx - 11, y - 86, 22, 26, 7); c.fill();
          c.fillStyle = '#3a2430'; c.beginPath(); c.roundRect(gx - 5, y - 86, 10, 14, 4); c.fill();
          const u = ((G.t * .5 + i / 6) % 1);
          if (u < .6) { c.fillStyle = LDL; c.beginPath(); c.arc(gx, lp(y - 150, y - 86, u / .6), 11, 0, T); c.fill();
            c.strokeStyle = '#fff0b8'; c.lineWidth = 1.4; c.stroke(); } }
        G.text(x, y + 104, lab, {fs: 13, col: col, raw: 1}); };
      cell(134, 240, 6, sh('Someone else his age', 'Someone else'), g1);
      cell(380, 240, 3, sh('His liver cell: half the gates', 'His: half the gates'), rd);
      for (let i = 0; i < 9; i++) { const u = (G.t * .18 + i / 9) % 1;   // the LDL left in the blood
        G.dot(300 + Math.sin(u * 6 + i * 2) * 170, 380 + u * 40 + (i % 3) * 16, 10, LDL, 7, .85); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(30, 438, 250, 136, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(24, 432, 262, 148);
        G.text(155, 472, 'HIS LDL', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(155, 508, sh('240 mg/dL untreated', '240 untreated'), {fs: 15, col: rd, raw: 1});
        G.text(155, 536, sh('about 120 in someone else', 'about 120 in others'), {fs: 13, col: '#cfdbe4', raw: 1});
        G.text(155, 562, sh('Tendon lumps at the heel', 'Lumps at the heel'), {fs: 12, col: am, raw: 1}); }
      { c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(310, 438, 280, 136, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(304, 432, 292, 148);
        G.text(450, 472, sh('WHAT BRINGS IT DOWN', 'WHAT HELPS'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(450, 504, sh('A statin: the cell builds more gates', 'Statin: more gates'), {fs: 13, col: g1, raw: 1});
        G.text(450, 532, sh('An injection: the gates are reused', 'Injection: gates reused'), {fs: 13, col: g1, raw: 1});
        G.text(450, 562, sh('Together: near 50 mg/dL', 'Together: near 50'), {fs: 14, col: g1, raw: 1}); }
      G.label2(380, 160, 'The LDL the gates do not take stays in the blood', 420, 96, {fs: 13, col: LDL});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n >= 4 ? 80 : 92, stv = [.05, .05, .05, .05, .02, 0][n], per = 60 / hr;
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG aVL, 92/min', 'EKG aVL, 92/min', 'EKG aVL, 92/min', 'EKG aVL, 92/min', 'EKG aVL, 80/min', 'EKG aVL, 80/min'][n] : ['EKG (aVL): barely half a millimeter up, 92 a minute', 'EKG (aVL): the usual twelve barely show it',
        'EKG (aVL): half a millimeter up, 92 a minute', 'EKG (aVL): 92 a minute', 'EKG (aVL): back on the line, 80 a minute',
        'EKG (aVL): 80 a minute, settled'][n]); }
    const rows = n === 0 ? [['One artery curls around to the back wall', wt], ['Closed in its middle', rd], ['Pain between the shoulder blades', am], ['92 a minute, 124/76', wt]]
      : n === 1 ? [['V1 to V6 all look from the front or side', am], ['Nothing faces the injured wall', rd], ['V7, V8, V9 go below the left shoulder blade', g1], ['His first tracing: about 1 mm in I, half that in aVL', rd]]
      : n === 2 ? [['V8 behind him: 1 mm up', am], ['V2 in front: 2 mm down, with a tall R', am], ['Turn the paper over: the same picture', wt], ['It counts as an injury for treatment', g1]]
      : n === 3 ? [['The back wall and its small muscle are still', rd], ['The strings hold the back leaflet open', rd], ['A small jet back into the left atrium', am], ['Often silent: found by looking', am]]
      : n === 4 ? [['Wire, balloon, stent: the artery is open', g1], ['V8 comes back to the line', g1], ['The back wall pulls again within hours', g1], ['80 a minute, 124/76', g1]]
      : [['One of his two copies of the gene is broken', am], ['About half the working gates on a liver cell', rd], ['LDL 240 untreated, against about 120', rd], ['Statin and injection together: near 50', g1]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'septumhole', sim: 'heart', lv: 'Organ', title: 'The wall between the two sides gives way',
  zin: 'myo-ap', zout: 'body',
  kw: /septal rupture|ventricular septal (defect|rupture) after|oxygen step-?up|Qp.?Qs|left.to.right shunt after/i,
  src: [['What happens when the septum tears after an infarct (Eur Heart J 2014)', P('24970335')],
    ['A patch on the left side, sewn into healthy muscle (Ann Thorac Surg 2019)', P('30403981')],
    ['Who tears: a first anterior infarct, opened too late (Am J Cardiol 2000)', P('11024396')],
    ['White cells clearing dead muscle, day by day (J Am Heart Assoc 2023)', P('36789837')]],
  steps: [{t: 'The wall on day five', d: '<b>What you see:</b> a cut through the wall between the two lower chambers, near the tip. The muscle there died five days ago and is being cleared away: white cells are carrying the dead fibers off piece by piece, and only a few thin threads of new scar have been laid down so far.<br><b>Why day five:</b> the dead muscle is gone before the scar is strong. Days three to five are when the wall is at its weakest, and that is when it tears.<br><b>What is pushing on it:</b> <b>84 mmHg</b> on the left side against <b>48</b> on the right. That difference is across a wall that is now crumbs and a few threads.<br><b>Why her:</b> this was her first infarct, so she had no older vessels grown around the blockage to keep the edges alive, and it was opened too late. She came in on day two thinking it was the flu.'},
    {t: 'It tears', d: '<b>What you see:</b> a ragged opening about <b>1.3 cm</b> across near the tip, with torn edges rather than a clean hole. With each beat a jet of blood crosses from the left side into the right.<br><b>What she felt:</b> she was suddenly breathless and grey five days in. Her heart is running at <b>118 a minute</b> and her blood pressure is <b>84/54</b>.<br><b>What you feel on her chest:</b> a new harsh sound through the whole of the beat at the lower left edge of the breastbone, with a buzz under the fingers. The buzz is this jet.<br><b>What the jet does not do:</b> none of the blood that crosses reaches her body. It has already been through the lungs once, and it is about to go again.'},
    {t: 'The short way around', d: '<b>What you see:</b> the circuit she is now running. Blood leaves the left lower chamber, but part of it turns through the hole into the right lower chamber, goes out to the lungs, comes back to the left upper chamber, and starts again. The same blood keeps going round the lungs without ever reaching her.<br><b>The two numbers:</b> about <b>3.4 L a minute</b> is all that goes out to her body, while about <b>8.0 L a minute</b> is going through her lungs. Nearly two and a half times as much.<br><b>What that feels like:</b> the lungs are being flooded, so she is breathless with crackles, and the right side is overfilled, so her neck veins stand up and her liver is swollen and tender.<br><b>The trap in the numbers:</b> the cardiac output measured through a lung artery catheter is measuring the lung circuit, not her body. It reads high while she is in shock.'},
    {t: 'Follow the oxygen', d: '<b>What you see:</b> a catheter threaded from a vein through the right side of the heart, taking a blood sample at each stop, and one sample from an artery.<br><b>The samples:</b> right upper chamber <b>52%</b> full of oxygen, which is what a body in shock sends back. Lung artery <b>81%</b>, far higher than it should be. Artery <b>92%</b>.<br><b>What the jump means:</b> between those two stops, something has added oxygen-rich blood to the right side. That is the hole. The step up in oxygen between the right upper chamber and the lung artery is the measurement that proves it, and the colour change behind the wall is what you are watching.<br><b>Turning it into a ratio:</b> (92 − 52) divided by (98 − 81) gives about <b>2.4</b>: for every liter reaching her body, two and a half liters go round her lungs.'},
    {t: 'A balloon in the aorta', d: '<b>What you see:</b> a long balloon sitting in the aorta below the arch. It fills as soon as the valve shuts, which pushes blood back up into the heart\'s own arteries, and it empties <b>just before</b> the next beat.<br><b>Why emptying matters most here:</b> that sudden emptying leaves a space for the next beat to go into. The left side meets less resistance on the way out, so more of each beat goes forward into the aorta and less of it crosses through the hole. The jet gets smaller without anything touching the hole itself.<br><b>Where she is on it:</b> <b>110 a minute</b>, <b>88/46</b>, with an index of 2.2. Better, but this is a bridge and not a repair.<br><b>What it cannot do:</b> it cannot close the hole, and the hole is what is killing her. It buys the hours needed to get her to an operating room.'},
    {t: 'The patch', d: '<b>What you see:</b> the repair, done from the left side. The surgeon opens the left lower chamber through the dead area, lays a large patch <b>over</b> the hole and the dead muscle around it, and sews the edge of the patch into healthy muscle well beyond the dead edge.<br><b>Why so large, and why on the left:</b> dead muscle will not hold stitches, and stitches placed in it tear out in the days after. Putting the patch on the high-pressure side means each beat presses it against the wall instead of pulling at the stitches. A patch sewn to the crumbling edge is how a repair comes apart.<br><b>Afterward:</b> <b>96 a minute</b>, <b>106/64</b>, and the pressure in her lung artery down from 48/22 to <b>32/14</b> now that the extra flow is gone.<br><b>What it does not undo:</b> the front wall and the tip are still dead, so her pumping strength stays low and she goes home on heart failure treatment.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      sh = (a, b) => G.narrow ? b : a, DEAD = '#6a5a62', OX = '#ff5a5a', LOW = '#7a4a7a';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const panel = (x, y, w, h, col, rows) => { if (G.clean) return;   // on a narrow stage the words under the picture say this, and a box here would be 6 px high
      c.fillStyle = 'rgba(8,14,20,.92)';
      c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
      c.strokeStyle = G.rgba(col, .55); c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, h + 12);
      for (const r of rows) G.text(x + w / 2, y + r[0], r[1], {fs: r[2] || 13, col: r[3] || '#cfdbe4', raw: 1}); };
    const cut = (holeY, holeH) => {                     // the two lower chambers with the wall between them
      c.fillStyle = '#2a060c'; c.beginPath(); c.roundRect(28, 112, 152, 416, 18); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3.4; c.stroke();
      c.fillStyle = '#1a0a16'; c.beginPath(); c.roundRect(292, 150, 120, 356, 16); c.fill();
      c.strokeStyle = '#9a7ab0'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#a83a46'; c.beginPath(); c.roundRect(180, 100, 112, 440, 10); c.fill();   // the wall itself
      c.save(); c.beginPath(); c.roundRect(180, 100, 112, 440, 10); c.clip();
      c.strokeStyle = 'rgba(255,200,190,.14)'; c.lineWidth = 3;
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(176, 112 + i * 38); c.lineTo(296, 104 + i * 38); c.stroke(); }
      c.fillStyle = DEAD; c.fillRect(176, 318, 120, 226);                                      // the dead part, near the tip
      c.fillStyle = 'rgba(0,0,0,.3)';
      for (let i = 0; i < 26; i++) c.fillRect(178 + hash(i) * 112, 322 + hash(i + 9) * 212, 7, 5);
      if (holeH) { c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath();     // the tear
        c.moveTo(176, holeY); for (let i = 1; i <= 9; i++) c.lineTo(176 + i * 13, holeY + (hash(i) - .5) * 16);
        c.lineTo(296, holeY + holeH); for (let i = 8; i >= 0; i--) c.lineTo(176 + i * 13, holeY + holeH + (hash(i + 4) - .5) * 16);
        c.closePath(); c.fill(); c.restore(); }
      c.restore();
      c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 3; c.beginPath(); c.roundRect(180, 100, 112, 440, 10); c.stroke();
      G.text(104, 566, sh('LEFT SIDE', 'LEFT'), {fs: 12, col: '#f0a89a', raw: 1}); G.taken(52, 552, 104, 26);
      G.text(352, 566, sh('RIGHT SIDE', 'RIGHT'), {fs: 12, col: '#bfa0d4', raw: 1}); G.taken(300, 552, 104, 26);
      { const X = 36, Y = 36;                                    // where this cut comes from
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X - 8, Y - 8, 96, 86, 10); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.3)'; c.lineWidth = 1.2; c.stroke(); G.taken(X - 12, Y - 12, 104, 94);
        c.fillStyle = '#7a2430'; c.beginPath(); c.moveTo(X + 10, Y + 22); c.bezierCurveTo(X + 2, Y + 54, X + 30, Y + 72, X + 44, Y + 66);
        c.bezierCurveTo(X + 64, Y + 56, X + 74, Y + 22, X + 60, Y + 12); c.bezierCurveTo(X + 42, Y + 4, X + 18, Y + 8, X + 10, Y + 22); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(240,170,158,.5)'; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = '#ffb03a'; c.lineWidth = 2; c.strokeRect(X + 26, Y + 36, 22, 28); } };

    if (n === 0) {                                      // ---- the wall on day five
      cut(0, 0);
      for (let i = 0; i < 4; i++) { const u = (G.t * .12 + i / 4) % 1, x = 196 + hash(i) * 80, y = 350 + hash(i + 3) * 160;
        G.wbc(x + Math.sin(u * T) * 10, y + Math.cos(u * T) * 8, 15, i);
        c.fillStyle = '#4a3a42'; c.beginPath(); c.arc(x + 13 + Math.sin(u * T) * 10, y - 9 + Math.cos(u * T) * 8, 5, 0, T); c.fill(); }
      c.strokeStyle = '#d8c89a'; c.lineWidth = 3; c.lineCap = 'round';                          // the few threads of new scar
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(186, 346 + i * 48);
        c.quadraticCurveTo(236, 338 + i * 48 + (i % 2 ? 14 : -10), 288, 352 + i * 48); c.stroke(); }
      { const bt = ((G.t * 118 / 60) % 1) < .32 ? 1 : 0;
        G.arrow(62, 440, 172, 440, OX, 11, .55 + bt * .45);
        G.arrow(404, 470, 300, 470, LOW, 6, .5 + bt * .3);
        G.text(96, 414, '84 mmHg', {fs: 16, col: OX, raw: 1}); G.taken(44, 400, 104, 26);
        G.text(368, 498, '48 mmHg', {fs: 15, col: '#bfa0d4', raw: 1}); G.taken(316, 484, 104, 26); }
      panel(430, 96, 168, 164, '#ffb03a', [[38, sh('DAY FIVE', 'DAY FIVE'), 12, '#9fb3c2'], [74, 'The dead muscle', 13],
        [98, 'is cleared away', 13], [122, 'before the scar', 13], [146, 'is strong', 13]]);
      panel(430, 292, 168, 180, '#ff7a6a', [[38, sh('WHY HER', 'WHY HER'), 12, '#9fb3c2'], [74, 'First infarct:', 13, '#ff7a6a'],
        [98, 'no older vessels', 13, '#ff7a6a'], [122, 'around the block', 13, '#ff7a6a'], [152, 'Opened too late', 13, '#ffb03a']]);
      LB(236, 420, sh('White cells carrying the dead fibers away', 'White cells clearing it'), 140, 574, {fs: 13, col: DEAD});
      G.label2(236, 350, sh('A few threads of new scar', 'A few scar threads'), 120, 62, {fs: 13, col: '#d8c89a'});
    } else if (n === 1) {                               // ---- it tears
      const open = cl((since - .6) / 1.2), ph = (G.t * 118 / 60) % 1, sys = ph < .34;
      cut(392, 46 * open);
      if (open > .2) for (let i = 0; i < 7; i++) { const u = ((G.t * 1.1 + i / 7) % 1);
        if (!sys && u > .5) continue;
        G.rbc(lp(150, 380, u), 414 + Math.sin(u * 6 + i) * 16 * (1 - open * .4), 11, i, '#ff4a44', .9 * (1 - u * .3)); }
      { c.strokeStyle = '#dfe6ee'; c.lineWidth = 2.4;                                           // how wide the tear is
        c.beginPath(); c.moveTo(252, 392); c.lineTo(268, 392); c.lineTo(268, 438); c.lineTo(252, 438); c.stroke();
        G.text(300, 420, '1.3 cm', {fs: 14, col: '#dfe6ee', raw: 1}); G.taken(264, 406, 76, 26); }
      panel(430, 96, 168, 150, '#ff7a6a', [[36, sh('RIGHT NOW', 'RIGHT NOW'), 12, '#9fb3c2'], [72, '118 a minute', 16, '#ff7a6a'],
        [104, '84/54', 16, '#ff7a6a'], [134, 'breathless and grey', 12, '#ffb03a']]);
      panel(430, 276, 168, 196, '#ffb03a', [[36, sh('ON HER CHEST', 'ON HER CHEST'), 12, '#9fb3c2'], [72, 'A new harsh', 13],
        [96, 'sound through', 13], [120, 'the whole beat,', 13], [144, 'with a buzz', 13], [174, 'The buzz is the jet', 12, '#ffb03a']]);
      LB(236, 414, sh('A ragged tear, not a clean hole', 'A ragged tear'), 130, 574, {fs: 14, col: '#ff7a6a'});
      G.label2(352, 424, sh('None of this reaches her body', 'None of it reaches her'), 340, 62, {fs: 13, col: '#bfa0d4'});
    } else if (n === 2) {                               // ---- the short way around
      const box = (x, y, w, h, col, nm, sub) => { c.fillStyle = G.rgba(col, .2);
        c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
        c.strokeStyle = col; c.lineWidth = 2.6; c.stroke();
        G.text(x + w / 2, y + h / 2 - (sub ? 8 : -5), nm, {fs: 13, col: '#e6eef6', raw: 1});
        if (sub) G.text(x + w / 2, y + h / 2 + 18, sub, {fs: 12, col: col, raw: 1}); G.taken(x, y, w, h); };
      box(196, 34, 180, 62, '#8fb8ff', 'LUNGS', sh('8.0 L a minute', '8.0 L'));
      box(58, 150, 150, 86, '#9a7ab0', sh('RIGHT LOWER', 'RIGHT'), 'chamber');
      box(368, 150, 150, 86, '#ff7a6a', sh('LEFT LOWER', 'LEFT'), 'chamber');
      box(428, 292, 150, 70, '#8fb8ff', sh('LEFT UPPER', 'LEFT UPPER'), 'chamber');
      box(196, 448, 180, 62, '#5fe08a', 'HER BODY', sh('3.4 L a minute', '3.4 L'));
      const u = (since * .42) % 1, at = q => (u + q) % 1;
      c.lineWidth = 7; c.lineCap = 'round';
      c.strokeStyle = G.rgba('#9a7ab0', .5); c.beginPath(); c.moveTo(133, 146); c.lineTo(133, 66); c.lineTo(192, 66); c.stroke();
      c.strokeStyle = G.rgba('#8fb8ff', .5); c.beginPath(); c.moveTo(380, 66); c.lineTo(500, 66); c.lineTo(500, 288); c.stroke();
      c.strokeStyle = G.rgba('#ff7a6a', .5); c.beginPath(); c.moveTo(466, 292); c.lineTo(466, 240); c.stroke();
      c.strokeStyle = G.rgba('#ff7a6a', .7); c.beginPath(); c.moveTo(364, 194); c.lineTo(212, 194); c.stroke();
      c.strokeStyle = G.rgba('#5fe08a', .5); c.beginPath(); c.moveTo(396, 240); c.lineTo(396, 479); c.lineTo(380, 479); c.stroke();
      for (const A of [[133, 104, 133, 82], [246, 66, 272, 66], [500, 140, 500, 164], [340, 194, 308, 194], [396, 360, 396, 388]])
        G.arrow(A[0], A[1], A[2], A[3], '#cfdbe4', 4, .5);
      for (let i = 0; i < 5; i++) { const q = at(i / 5);                                        // the blood going round and round
        let x, y; if (q < .18) { x = 133; y = lp(146, 70, q / .18); }
        else if (q < .3) { x = lp(133, 196, (q - .18) / .12); y = 66; }
        else if (q < .42) { x = lp(376, 500, (q - .3) / .12); y = 66; }
        else if (q < .62) { x = 500; y = lp(66, 292, (q - .42) / .2); }
        else if (q < .72) { x = lp(500, 466, (q - .62) / .1); y = lp(292, 240, (q - .62) / .1); }
        else { x = lp(364, 208, (q - .72) / .28); y = 194; }
        G.rbc(x, y, 11, i, q > .62 || q < .3 ? '#ff4a44' : '#ff4a44', .9); }
      for (let i = 0; i < 2; i++) { const q = at(i / 2 + .3);
        G.rbc(396, lp(244, 446, q), 11, i + 7, '#ff4a44', .85); }
      { c.fillStyle = '#6a5a62'; c.fillRect(276, 148, 16, 90);                                   // the hole in the wall
        c.fillStyle = '#2a060c'; c.fillRect(276, 182, 16, 26);
        c.strokeStyle = 'rgba(255,122,106,.8)'; c.lineWidth = 1.6; c.strokeRect(276, 148, 16, 90);
        G.text(284, 268, sh('through the hole', 'the hole'), {fs: 13, col: '#ff7a6a', raw: 1}); G.taken(224, 254, 124, 26); }
      panel(24, 292, 170, 180, '#ffb03a', [[36, sh('THE TRAP', 'THE TRAP'), 12, '#9fb3c2'], [72, 'The catheter', 13],
        [96, 'measures the lung', 13], [120, 'circuit, not her', 13], [150, 'It reads high', 13, '#ffb03a'], [172, 'while she is in shock', 11, '#ffb03a']]);
      G.label2(286, 116, sh('Nearly two and a half times round the lungs', 'Nearly 2.5 times round'), 300, 574, {fs: 13, col: '#8fb8ff'});
    } else if (n === 3) {                               // ---- follow the oxygen
      const tip = cl((since - .4) / 3.4);
      c.fillStyle = 'rgba(122,74,122,.34)'; c.beginPath(); c.ellipse(142, 196, 66, 54, -.1, 0, T); c.fill();
      c.strokeStyle = '#9a7ab0'; c.lineWidth = 2.6; c.stroke();                              // the right upper chamber
      c.fillStyle = 'rgba(166,70,64,.3)'; c.beginPath();                                     // the right lower chamber
      c.moveTo(96, 300); c.bezierCurveTo(90, 420, 170, 500, 244, 476);
      c.bezierCurveTo(292, 452, 296, 330, 272, 288); c.closePath(); c.fill();
      c.strokeStyle = '#c0564e'; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = 'rgba(176,36,40,.42)'; c.beginPath();                                    // the left lower chamber, behind the wall
      c.ellipse(356, 396, 62, 110, .08, 0, T); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
      { c.fillStyle = '#a83a46'; c.fillRect(292, 292, 26, 208);                              // the wall, with its tear
        c.fillStyle = DEAD; c.fillRect(292, 380, 26, 120);
        c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(292, 404, 26, 36); c.restore();
        for (let i = 0; i < 4; i++) { const u = ((G.t * .85 + i / 4) % 1);
          G.rbc(lp(348, 250, u), 422 + Math.sin(u * 6) * 7, 11, i, '#ff4a44', .92); }
        G.text(214, 520, sh('oxygen-rich blood added here', 'added here'), {fs: 12, col: OX, raw: 1}); G.taken(120, 506, 190, 24); }
      G.duct([[250, 300], [286, 232], [318, 160], [330, 92]], 21, {wall: '#c0808a', lum: '#c0443e', wt: 2.6});
      for (let i = 0; i < 5; i++) G.rbc(326 + hash(i) * 62, 330 + hash(i + 6) * 140, 11, i, '#ff3a34', .9);
      G.text(356, 302, sh('92% here', '92% here'), {fs: 12, col: '#ffd2d8', raw: 1}); G.taken(310, 288, 92, 24);
      G.duct([[398, 308], [456, 250], [498, 180]], 16, {wall: '#c06a70', lum: '#7a0e18', wt: 2.4});
      { const path = [[44, 44], [86, 106], [122, 158], [142, 196], [164, 264], [196, 344], [232, 412], [252, 398],
          [266, 330], [288, 252], [310, 176], [326, 112]];
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 4.4; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(path[0][0], path[0][1]);
        for (let i = 1; i < path.length; i++) { const q = cl(tip * (path.length - 1) - (i - 1));
          c.lineTo(lp(path[i - 1][0], path[i][0], q), lp(path[i - 1][1], path[i][1], q)); if (q < 1) break; } c.stroke();
        G.text(86, 36, sh('in from a vein in the neck', 'in from a neck vein'), {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(18, 22, 184, 24); }
      { const stops = [[142, 196, '52%', '#7a4a7a', sh('Right upper chamber', 'Right upper'), .3],
          [232, 412, '80%', '#c0564e', sh('Right lower chamber', 'Right lower'), .62],
          [310, 176, '81%', '#e0584e', sh('Lung artery', 'Lung artery'), .9]];
        for (const [x, y, v, col, nm, at] of stops) { if (tip < at) continue;
          c.fillStyle = col; c.beginPath(); c.arc(x, y, 20, 0, T); c.fill();
          c.strokeStyle = '#dfe6ee'; c.lineWidth = 2.4; c.stroke();
          G.text(x, y + 6, v, {fs: 14, col: '#fff', raw: 1}); G.taken(x - 24, y - 22, 48, 44);
          G.text(x, y + 42, nm, {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(x - 72, y + 28, 144, 24); } }
      { c.fillStyle = '#ff3a34'; c.beginPath(); c.arc(498, 180, 20, 0, T); c.fill();
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 2.4; c.stroke();
        G.text(498, 186, '92%', {fs: 14, col: '#fff', raw: 1}); G.taken(474, 158, 48, 44);
        G.text(498, 222, sh('An artery', 'Artery'), {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(448, 208, 100, 24); }
      panel(426, 392, 172, 150, '#5fe08a', [[34, sh('TURN IT INTO A RATIO', 'THE RATIO'), 11, '#9fb3c2'],
        [70, sh('(92 - 52) / (98 - 81)', '(92-52)/(98-81)'), 14, '#cfdbe4'], [102, 'about 2.4 times', 16, '#5fe08a'],
        [132, sh('8.0 L round the lungs, 3.4 L to her', '8.0 L lungs, 3.4 L her'), 11, '#9fb3c2']]);
      G.label2(310, 176, sh('Far higher than a lung artery should be', 'Far too high here'), 386, 62, {fs: 13, col: OX});
    } else if (n === 4) {                               // ---- a balloon in the aorta
      const per = 60 / 110, ph = ((G.t - D.at) % per) / per, up = ph > .4 && ph < .92 ? 1 : 0,
        infl = up ? Math.min(1, (ph - .4) / .12) : Math.max(0, 1 - (ph - .92) / .05);
      c.fillStyle = '#8e2430'; c.beginPath(); c.ellipse(120, 430, 74, 92, .1, 0, T); c.fill();   // the heart, from the left
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
      G.duct([[128, 350], [150, 230], [214, 168], [286, 186], [300, 260], [296, 400], [290, 540]], 30,
        {wall: '#c06a70', lum: '#7a0e18', wt: 3});                                               // the aorta and its arch
      G.duct([[214, 168], [206, 112]], 11, {wall: '#c06a70', lum: '#7a0e18', wt: 2.2});
      G.duct([[252, 172], [248, 112]], 11, {wall: '#c06a70', lum: '#7a0e18', wt: 2.2});
      { c.fillStyle = 'rgba(200,226,255,.42)'; c.strokeStyle = '#bcd8ff'; c.lineWidth = 2.6;     // the balloon
        c.beginPath(); c.ellipse(296, 400, 6 + infl * 19, 112, 0, 0, T); c.fill(); c.stroke();
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(296, 512); c.lineTo(292, 572); c.stroke(); }
      if (up) for (let i = 0; i < 3; i++) { const u = (G.t * 1.2 + i / 3) % 1;                   // up into the heart's own arteries
        G.rbc(lp(250, 160, u) + 10, lp(180, 300, u) - 58, 10, i, '#ff4a44', .85 * (1 - u * .4)); }
      if (!up) for (let i = 0; i < 4; i++) { const u = (G.t * 1.4 + i / 4) % 1;                  // forward, out of the heart
        G.rbc(lp(132, 290, u * .8), lp(336, 520, u), 11, i, '#ff4a44', .9); }
      { c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.roundRect(18, 370, 124, 178, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(12, 364, 136, 190);
        G.text(80, 398, sh('THE JET NOW', 'THE JET NOW'), {fs: 11, col: '#9fb3c2', raw: 1});
        c.fillStyle = '#2a060c'; c.fillRect(30, 412, 36, 112); c.fillStyle = '#1a0a16'; c.fillRect(102, 412, 30, 112);
        c.fillStyle = '#a83a46'; c.fillRect(66, 412, 36, 112); c.fillStyle = DEAD; c.fillRect(66, 460, 36, 64);
        c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(66, 470, 36, 18); c.restore();
        for (let i = 0; i < 2; i++) { const u = (G.t * .8 + i / 2) % 1;
          G.rbc(lp(52, 120, u), 479, 7, i, '#ff4a44', .55); }
        G.text(80, 544, sh('smaller', 'smaller'), {fs: 12, col: '#5fe08a', raw: 1}); }
      panel(392, 96, 206, 176, '#5fe08a', [[36, sh('WHAT IT DOES', 'WHAT IT DOES'), 12, '#9fb3c2'],
        [72, sh('Fills when the valve shuts', 'Fills on the pause'), 13, '#8fb8ff'],
        [100, sh('Empties just before', 'Empties just before'), 13, '#5fe08a'], [124, 'the next beat', 13, '#5fe08a'],
        [156, sh('so more goes forward', 'more goes forward'), 13, '#5fe08a']]);
      panel(392, 300, 206, 150, '#ffb03a', [[36, sh('ON THE BALLOON', 'ON IT'), 12, '#9fb3c2'], [72, '110 a minute', 16, '#ffb03a'],
        [104, '88/46, index 2.2', 15, '#ffb03a'], [134, sh('A bridge, not a repair', 'A bridge, not a repair'), 12, '#ff7a6a']]);
      G.label2(296, 400, sh('The balloon sits below the arch', 'Below the arch'), 380, 520, {fs: 13, col: '#8fb8ff'});
    } else {                                            // ---- the patch
      cut(0, 0);
      { const on = cl((since - .6) / 1.6);
        c.fillStyle = 'rgba(224,232,240,.92)'; c.beginPath();                                    // the patch, on the left side
        c.ellipse(186, 414, 18 + on * 10, 40 + on * 76, 0, 0, T); c.fill();
        c.strokeStyle = '#8fb8ff'; c.lineWidth = 2.6; c.stroke();
        c.strokeStyle = '#2a3a48'; c.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const a = -1.35 + i * .34, x = 186 + Math.cos(a) * (18 + on * 10), y = 414 + Math.sin(a) * (40 + on * 76);
          c.beginPath(); c.moveTo(x - 9, y - 4); c.lineTo(x + 9, y + 4); c.stroke(); }
        c.strokeStyle = G.rgba('#5fe08a', .8); c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(176, 318); c.lineTo(296, 318); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(8,14,20,.88)'; c.beginPath(); c.roundRect(112, 282, 252, 26, 8); c.fill();
        G.text(238, 300, sh('sewn into healthy muscle beyond the dead edge', 'into healthy muscle'), {fs: 12, col: '#5fe08a', raw: 1});
        G.taken(112, 282, 252, 26);
        for (let i = 0; i < 3; i++) { const u = (G.t * .7 + i / 3) % 1;                           // each beat presses it on
          G.arrow(lp(70, 160, u * .2) + 30, 380 + i * 44, 168, 380 + i * 44, '#8fb8ff', 5, .8 - u * .4); } }
      panel(430, 96, 168, 186, '#5fe08a', [[36, sh('AFTERWARD', 'AFTERWARD'), 12, '#9fb3c2'], [72, '96 a minute', 16, '#5fe08a'],
        [104, '106/64', 16, '#5fe08a'], [136, sh('Lung artery', 'Lung artery'), 12, '#9fb3c2'], [160, '48/22 down to 32/14', 13, '#5fe08a']]);
      panel(430, 312, 168, 180, '#ffb03a', [[36, sh('NOT UNDONE', 'NOT UNDONE'), 12, '#9fb3c2'], [72, 'The front wall', 13, '#ffb03a'],
        [96, 'and the tip are', 13, '#ffb03a'], [120, 'still dead: she', 13, '#ffb03a'], [144, 'goes home on', 13, '#ffb03a'], [168, 'heart failure pills', 13, '#ffb03a']]);
      LB(186, 414, sh('A large patch over the hole and the dead muscle', 'A large patch over it'), 120, 574, {fs: 13, col: '#dfe6ee'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 4 ? 110 : n === 5 ? 96 : 118, per = 60 / hr, beats = [], stv = [.1, .1, .1, .1, .08, .05][n];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V2, 118/min', 'EKG V2, 118/min', 'EKG V2, 118/min', 'EKG V2, 118/min', 'EKG V2, 110/min', 'EKG V2, 96/min'][n] : ['EKG (V2): 118 a minute, day five after the infarct', 'EKG (V2): 118 a minute',
        'EKG (V2): 118 a minute, and shock', 'EKG (V2): 118 a minute', 'EKG (V2): 110 a minute on the balloon',
        'EKG (V2): 96 a minute after the patch'][n]); }
    const rows = n === 0 ? [['Day five: the dead muscle is being cleared', '#cfdbe4'], ['Only a few threads of scar so far', '#ffb03a'],
        ['84 mmHg on the left against 48 on the right', '#ff7a6a'], ['First infarct, no older vessels, opened late', '#ff7a6a']]
      : n === 1 ? [['A ragged tear of 1.3 cm near the tip', '#ff7a6a'], ['A jet across with every beat', '#ff7a6a'],
        ['118 a minute, 84/54, breathless', '#ffb03a'], ['A new harsh sound with a buzz under the hand', '#cfdbe4']]
      : n === 2 ? [['Part of each beat turns through the hole', '#ff7a6a'], ['8.0 L a minute round the lungs', '#8fb8ff'],
        ['3.4 L a minute to her body', '#5fe08a'], ['The catheter output reads high in shock', '#ffb03a']]
      : n === 3 ? [['Right upper chamber 52%', '#bfa0d4'], ['Lung artery 81%: the step up', '#ff7a6a'],
        ['Artery 92%', '#cfdbe4'], ['About 2.4 times round the lungs', '#ffb03a']]
      : n === 4 ? [['Fills when the valve shuts, empties before the beat', '#8fb8ff'], ['Less resistance out, so less crosses the hole', '#5fe08a'],
        ['110 a minute, 88/46, index 2.2', '#ffb03a'], ['A bridge to the operating room, not a repair', '#ff7a6a']]
      : [['A large patch on the left side, over the dead area', '#cfdbe4'], ['Sewn into healthy muscle beyond the dead edge', '#5fe08a'],
        ['96 a minute, 106/64', '#5fe08a'], ['Lung artery 48/22 down to 32/14', '#5fe08a']];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'innerlayer', sim: 'heart', lv: 'Tissue', title: 'The layer that drinks last and dies first',
  zin: 'myo-ap', zout: 'organ',
  kw: /subendocardi|inner layer|NSTEMI|non.?ST|ST depression|demand ischemi|troponin rise without/i,
  src: [['A fast heart and the inner layer\'s oxygen (Am Heart J 1975)', P('1155327')],
    ['What a narrowing does to flow in the inner layer (Med Biol Eng Comput 2008)', P('18273659')],
    ['Looking inside the artery in unstable angina (Lancet 1991)', P('1672912')],
    ['The 0 and 1 hour troponin algorithm in practice (J Am Coll Cardiol 2019)', P('31345421')]],
  steps: [{t: 'A crack, and a clot that comes and goes', d: '<b>What you see:</b> the inside of the branch that feeds the side wall of her heart. A lump of cholesterol sits under a thin cap, the cap has cracked, and blood is clotting on the crack. Watch the clot: it builds, breaks up, and builds again.<br><b>The one thing that matters here:</b> a gap stays open. Blood is still getting past, less than before and not steadily, but past.<br><b>Which is why her tracing shows no elevation:</b> elevation means a wall with nothing coming to it at all. Here the outer part of the wall is still being fed. It is the <b>inner layer</b>, furthest from the artery on the surface, that is going short.<br><b>What it felt like:</b> three episodes this week, each at rest, each 10 to 20 minutes. Clot builds, pain. Clot breaks up, pain goes.'},
    {t: 'The layer that drinks last', d: '<b>What you see:</b> a slice through the wall of her left ventricle. The arteries run along the <b>outside</b> and send branches diving straight in, so the inner layer is at the end of the line. Watch what the beat does to those branches.<br><b>While the muscle squeezes:</b> the pressure inside the wall is highest near the cavity, high enough to flatten the small vessels of the inner layer. For that part of the beat they carry almost nothing.<br><b>So the inner layer drinks only in the pause.</b> At her <b>102 a minute</b>, each pause is about <b>0.29 seconds</b>, which adds up to roughly <b>30 seconds of every minute</b>. The rest of the minute it is living on what it stored.<br><b>Put the two together:</b> a narrowing that lets less through, and a layer that can only take it during half the minute. That is how a vessel that is still open starves muscle.'},
    {t: 'Which way the current points', d: '<b>What you see:</b> the same wall in cross-section, with the starved inner ring shaded. Injured muscle leaks a small current, and that current points <b>away</b> from the injured layer: from the inside of the wall toward the cavity, and so toward the middle of the chest.<br><b>What each sticker then sees:</b> the leads looking at the side and the bottom of the heart, <b>I, II and V4 to V6</b>, are looking at a current going away from them, so their line <b>sinks 1 to 1.5 mm</b>.<br><b>The one that rises:</b> <b>aVR</b> looks at the heart from the right shoulder, roughly down the line of the current, so it is the one lead that goes <b>up about 1 mm</b>. It is the mirror, not a second injury.<br><b>Why this pattern is not a STEMI:</b> nothing here points out through the wall. Flat depression spread over many leads means a layer, not a wall.'},
    {t: 'Cells break, one here and one there', d: '<b>What you see:</b> the inner layer close up. Most cells are alive but hungry. Here and there a single cell has given way: the membrane tears, and the troponin that normally sits on its moving fibers spills into the blood.<br><b>What that does to her blood test:</b> high-sensitivity troponin I of <b>64 ng/L</b> at the door, and <b>310 ng/L</b> two hours later. The first number alone could be many things. <b>The rise</b> is what makes this an infarct rather than unstable angina.<br><b>Why the pumping is almost normal:</b> her ejection fraction is <b>50%</b> with only mild slowing of the side wall, because scattered cells have died rather than a whole wall. That is the difference between this and the patient whose front wall stops moving.<br><b>Why she is still in danger:</b> the crack is still there, and the clot that comes and goes can stay.'},
    {t: 'Buy the pause back', d: '<b>What you see:</b> the same minute, before and after. Nitroglycerin widens the veins so less blood comes back and the wall is less stretched, and a beta-blocker slows the heart. The slowing is the part that feeds her.<br><b>What it buys:</b> at <b>102</b> a minute the pause was 0.29 seconds, about 30 seconds of the minute. At <b>76</b> it is <b>0.49 seconds</b>, about <b>37 seconds</b> of the minute. The inner layer gets seven more seconds of drinking in every minute, and nobody opened anything.<br><b>And the other side of the ledger:</b> the work the heart asks for roughly follows rate times pressure. Hers was 102 x 146 = <b>14,892</b>. Now it is 76 x 124 = <b>9,424</b>. A third less demand, more supply, and her chest settles.<br><b>What has not changed:</b> the crack. This is why the angiogram still follows.'},
    {t: 'The next morning', d: '<b>What you see:</b> a catheter going in at the <b>right wrist</b>, up the arm and round into the heart\'s own arteries. The wrist is the usual way in now: less bleeding than the groin, and she can sit up straight afterward.<br><b>What they found and did:</b> the tight spot in the branch to her side wall, about 85% narrowed, wired, opened with a balloon and held open with a stent.<br><b>Why the next morning and not at three in the morning:</b> her artery was never fully blocked, so the rush of an emergency is not what helps her. Within 24 hours is what fits someone at her risk, and it gave the night for the blood thinners to work.<br><b>Where she is now:</b> <b>72 a minute</b>, <b>126/74</b>, no pain. The inner layer of the side wall is being fed through a wide channel again.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      sh = (a, b) => G.narrow ? b : a, LDL = '#ffd76a', CLOT = '#c0c8d4', HOT = '#ffb03a';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const panel = (x, y, w, h, col, rows) => { if (G.clean) return;   // on a narrow stage the words under the picture say this, and a box here would be 6 px high
      c.fillStyle = 'rgba(8,14,20,.92)';
      c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
      c.strokeStyle = G.rgba(col, .55); c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, h + 12);
      for (const r of rows) G.text(x + w / 2, y + r[0], r[1], {fs: r[2] || 13, col: r[3] || '#cfdbe4', raw: 1}); };
    const cycle = (x, y, w, hr, sysS, col, nm) => {      // one minute of beats, split into squeeze and pause
      const per = 60 / hr, sy = w * (sysS / per);
      c.fillStyle = 'rgba(8,14,20,.8)'; c.beginPath(); c.roundRect(x, y, w, 30, 8); c.fill();
      c.fillStyle = 'rgba(166,60,54,.75)'; c.beginPath(); c.roundRect(x, y, sy, 30, 8); c.fill();
      c.fillStyle = G.rgba(col, .75); c.beginPath(); c.roundRect(x + sy, y, w - sy, 30, 8); c.fill();
      c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x, y, w, 30, 8); c.stroke();
      G.text(x + sy / 2, y + 20, 'squeeze', {fs: 11, col: '#ffd2d8', raw: 1});
      G.text(x + sy + (w - sy) / 2, y + 20, 'the pause', {fs: 11, col: '#07120c', raw: 1});
      G.text(x + w / 2, y - 10, nm, {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(x - 4, y - 26, w + 8, 62); };

    if (n === 0) {                                        // ---- the crack and the clot that comes and goes
      const grow = (Math.sin(since * .9) * .5 + .5), gap = lp(.52, .3, grow);
      c.fillStyle = '#7a0e18'; c.beginPath(); c.roundRect(16, 212, 460, 150, 26); c.fill();
      c.strokeStyle = '#c06a70'; c.lineWidth = 4; c.stroke();
      { c.fillStyle = LDL; c.beginPath();                 // the lump of cholesterol under its cap
        c.moveTo(150, 360); c.bezierCurveTo(176, 272, 300, 264, 344, 360); c.closePath(); c.fill();
        c.strokeStyle = '#e8dcc4'; c.lineWidth = 5; c.beginPath();
        c.moveTo(150, 360); c.bezierCurveTo(176, 272, 300, 264, 344, 360); c.stroke();
        c.strokeStyle = '#131820'; c.lineWidth = 5; c.beginPath();   // the crack in the cap
        c.moveTo(236, 274); c.lineTo(244, 300); c.lineTo(232, 318); c.stroke();
        c.fillStyle = 'rgba(40,24,10,.5)';
        for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(168 + hash(i) * 160, 290 + hash(i + 5) * 62, 5, 0, T); c.fill(); } }
      { c.fillStyle = G.rgba(CLOT, .92); c.beginPath();   // the clot building and breaking up
        c.moveTo(186, 300); c.bezierCurveTo(206, 250 - grow * 36, 286, 250 - grow * 36, 308, 302);
        c.bezierCurveTo(276, 324, 216, 324, 186, 300); c.closePath(); c.fill();
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(120,136,152,.8)';
          c.beginPath(); c.arc(196 + hash(i) * 100, 272 + hash(i + 3) * 44 - grow * 18, 6, 0, T); c.fill(); } }
      for (let i = 0; i < 6; i++) { const u = ((G.t * .3 + i / 6) % 1);   // what still gets past
        G.rbc(lp(24, 470, u), 250 - Math.sin(u * 3.1) * 22 * (1 - gap), 12, i, '#8e1a22', .92); }
      { c.strokeStyle = '#5fe08a'; c.lineWidth = 2.4; c.setLineDash([6, 5]);
        c.beginPath(); c.moveTo(247, 216); c.lineTo(247, 216 + 58 * gap * 2); c.stroke(); c.setLineDash([]);
        G.text(247, 196, sh('a gap stays open', 'a gap stays open'), {fs: 13, col: '#5fe08a', raw: 1}); G.taken(170, 182, 156, 24); }
      panel(430, 382, 168, 182, HOT, [[34, sh('NOT CLOSED', 'NOT CLOSED'), 12, '#9fb3c2'], [68, 'Blood still gets', 13],
        [92, 'past, less and', 13], [116, 'not steadily', 13], [150, 'So no elevation', 13, HOT]]);
      panel(20, 396, 250, 164, '#ff7a6a', [[36, sh('THREE TIMES THIS WEEK', 'THREE TIMES'), 12, '#9fb3c2'],
        [72, sh('Each at rest, 10 to 20 minutes', 'At rest, 10 to 20 min'), 13, '#ff7a6a'],
        [102, 'Clot builds: pain', 13, '#ff7a6a'], [130, 'Clot breaks up: it goes', 13, '#5fe08a']]);
      LB(247, 286, sh('The cap has cracked', 'The cap cracked'), 300, 96, {fs: 14, col: '#e8dcc4'});
      G.label2(246, 330, sh('Cholesterol under a thin cap', 'Cholesterol, thin cap'), 150, 574, {fs: 13, col: LDL});
    } else if (n === 1) {                                 // ---- the layer that drinks last
      const per = 60 / 102, ph = ((G.t - D.at) % per) / per, sys = ph < .51, sq = sys ? Math.sin(ph / .51 * Math.PI) : 0;
      c.fillStyle = '#a83a46'; c.beginPath(); c.roundRect(24, 120, 430, 300, 14); c.fill();   // the wall, cut across
      c.save(); c.beginPath(); c.roundRect(24, 120, 430, 300, 14); c.clip();
      c.strokeStyle = 'rgba(255,200,190,.12)'; c.lineWidth = 3;
      for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(20, 130 + i * 22 + sq * 6); c.lineTo(458, 126 + i * 22 - sq * 6); c.stroke(); }
      c.fillStyle = G.rgba(HOT, .2 + sq * .22); c.fillRect(20, 318, 438, 106);               // the inner layer
      c.restore();
      c.strokeStyle = 'rgba(244,176,164,.45)'; c.lineWidth = 3; c.beginPath(); c.roundRect(24, 120, 430, 300, 14); c.stroke();
      G.duct([[10, 140], [160, 134], [320, 140], [470, 134]], 20, {wall: '#c06a70', lum: '#7a0e18', wt: 2.6});
      for (let i = 0; i < 4; i++) { const x = 92 + i * 104, w = 9 - sq * 7;                    // the branches diving in
        c.fillStyle = '#7a0e18'; c.beginPath();
        c.moveTo(x - 9, 150); c.lineTo(x + 9, 150); c.lineTo(x + w / 2, 402); c.lineTo(x - w / 2, 402); c.closePath(); c.fill();
        c.strokeStyle = '#c06a70'; c.lineWidth = 2; c.stroke();
        if (!sys) for (let k = 0; k < 2; k++) { const u = (((G.t - D.at) % per) / per - .51) / .49 + k * .5;
          if (u > 0 && u < 1) G.rbc(x, lp(156, 396, u), 9, i + k, '#8e1a22', .9); } }
      if (sys) for (let i = 0; i < 4; i++) G.arrow(92 + i * 104 - 32, 370, 92 + i * 104 - 12, 370, '#ff7a6a', 5, .9);
      G.text(240, 102, sh('OUTSIDE OF THE WALL: the arteries run here', 'OUTSIDE: the arteries'), {fs: 12, col: '#9fb3c2', raw: 1});
      G.taken(60, 88, 360, 24);
      G.text(240, 444, sh('INSIDE: the cavity, and the layer that is last in line', 'INSIDE: last in line'), {fs: 12, col: HOT, raw: 1});
      G.taken(40, 430, 400, 24);
      cycle(24, 498, 430, 102, .295, '#5fe08a', sh('ONE BEAT AT 102 A MINUTE', 'ONE BEAT AT 102'));
      panel(476, 120, 122, 170, '#5fe08a', [[34, sh('THE PAUSE', 'THE PAUSE'), 11, '#9fb3c2'], [68, '0.29 s', 17, '#5fe08a'],
        [96, 'a beat', 12], [128, '30 s', 17, '#5fe08a'], [156, 'a minute', 12]]);
      panel(476, 308, 122, 176, HOT, [[30, sh('IN THE', 'IN THE'), 11, '#9fb3c2'], [50, sh('SQUEEZE', 'SQUEEZE'), 11, '#9fb3c2'],
        [86, sh('The inner', 'Inner'), 12], [110, sh('vessels are', 'vessels'), 12], [134, sh('flattened', 'flattened'), 12, HOT]]);
      G.label2(196, 300, sh('Branches dive straight in', 'Branches dive in'), 150, 62, {fs: 13, col: '#e8a0a8'});
    } else if (n === 2) {                                 // ---- which way the current points
      const CX = 196, CY = 300, R = 132;
      c.fillStyle = '#a83a46'; c.beginPath(); c.arc(CX, CY, R, 0, T); c.fill();
      c.strokeStyle = '#f0a89a'; c.lineWidth = 3.2; c.stroke();
      c.fillStyle = G.rgba(HOT, .5); c.beginPath(); c.arc(CX, CY, R - 34, 0, T); c.fill();     // the starved ring
      c.fillStyle = '#2a060c'; c.beginPath(); c.arc(CX, CY, R - 56, 0, T); c.fill();
      for (let i = 0; i < 10; i++) { const a = i / 10 * T;                                      // the current, pointing inward
        G.arrow(CX + Math.cos(a) * (R - 40), CY + Math.sin(a) * (R - 40), CX + Math.cos(a) * (R - 78), CY + Math.sin(a) * (R - 78), HOT, 4, .8); }
      { const u = (since * .5) % 1;
        G.arrow(CX, CY, CX + 96, CY - 122, '#ffd76a', 9, .9);
        G.dot(lp(CX, CX + 96, u), lp(CY, CY - 122, u), 9, '#ffd76a', 8, .9 * (1 - u * .4));
        G.label2(CX + 96, CY - 122, sh('Toward the right shoulder, where aVR looks', 'Toward aVR'), 120, 62, {fs: 13, col: '#ffd76a'}); }
      { const lead = (x, y, nm, mm, col) => { c.fillStyle = 'rgba(4,10,12,.94)';
          c.beginPath(); c.roundRect(x, y, 116, 72, 8); c.fill();
          c.strokeStyle = G.rgba(col, .6); c.lineWidth = 1.4; c.stroke(); G.taken(x - 4, y - 4, 124, 80);
          c.strokeStyle = 'rgba(159,179,194,.3)'; c.lineWidth = 1; c.setLineDash([4, 4]);
          c.beginPath(); c.moveTo(x + 6, y + 44); c.lineTo(x + 110, y + 44); c.stroke(); c.setLineDash([]);
          c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath();
          for (let i = 0; i <= 60; i++) { const q = i / 60, d = q * .56 - .1;
            let v = 0; if (d > -.05 && d < -.02) v = .12; if (d >= 0 && d < .03) v = 1; if (d >= .03 && d < .06) v = -.2;
            v += (d > .06 && d < .34 ? mm / 9 : 0) + (d > .2 && d < .32 ? .14 * Math.sin((d - .2) / .12 * Math.PI) * (mm < 0 ? -1 : 1) : 0);
            c.lineTo(x + 8 + q * 100, y + 44 - v * 26); } c.stroke();
          G.text(x + 58, y + 18, nm, {fs: 12, col: '#9fb3c2', raw: 1}); };
        lead(366, 120, 'I', -1.4, '#8fb8ff'); lead(366, 214, 'II', -1.2, '#8fb8ff');
        lead(366, 308, sh('V4 to V6', 'V4 to V6'), -1.5, '#8fb8ff'); lead(366, 402, 'aVR', 1, '#ffd76a'); }
      panel(20, 466, 330, 102, HOT, [[32, sh('FLAT DEPRESSION SPREAD WIDE MEANS A LAYER', 'SPREAD WIDE'), 12, '#9fb3c2'],
        [64, sh('Nothing here points out through the wall', 'Nothing points outward'), 13, HOT],
        [90, sh('aVR is the mirror, not a second injury', 'aVR is the mirror'), 13, '#ffd76a']]);
      LB(CX, CY + 92, sh('The starved inner ring', 'The inner ring'), 90, 96, {fs: 13, col: HOT});
    } else if (n === 3) {                                 // ---- cells break, one here and one there
      const broke = [3, 9, 14, 22], u2 = cl((since - 1) / 2.4);
      for (let i = 0; i < 25; i++) { const x = 40 + (i % 5) * 86, y = 130 + Math.floor(i / 5) * 72, bad = broke.includes(i);
        c.fillStyle = bad ? '#8e6a48' : '#b4414e'; c.beginPath(); c.roundRect(x, y, 72, 54, 14); c.fill();
        c.strokeStyle = bad ? '#d8a070' : '#f0a89a'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = bad ? 'rgba(255,220,180,.3)' : 'rgba(255,210,200,.35)'; c.lineWidth = 2;
        for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + 8, y + 16 + k * 12); c.lineTo(x + 64, y + 16 + k * 12); c.stroke(); }
        if (bad) { c.strokeStyle = '#131820'; c.lineWidth = 4;                                  // the membrane gives way
          c.beginPath(); c.moveTo(x + 52, y); c.lineTo(x + 60, y + 18); c.lineTo(x + 48, y + 32); c.stroke();
          for (let k = 0; k < 4; k++) { const q = ((G.t * .5 + k / 4 + i) % 1);
            G.dot(x + 56 + q * 30, y + 10 - q * 46, 7, '#ffd76a', 7, .9 * (1 - q) * u2); } } }
      c.fillStyle = 'rgba(122,14,24,.5)'; c.fillRect(20, 100, 470, 18);                         // the vessel that carries it away
      c.strokeStyle = '#c06a70'; c.lineWidth = 2; c.strokeRect(20, 100, 470, 18);
      for (let i = 0; i < 4; i++) { const q = (G.t * .2 + i / 4) % 1; G.dot(lp(28, 482, q), 109, 7, '#ffd76a', 7, .85 * u2); }
      G.text(255, 88, sh('into the blood, and into her test tube', 'into the blood'), {fs: 12, col: LDL, raw: 1});
      G.taken(120, 74, 270, 24);
      panel(20, 482, 250, 106, LDL, [[30, sh('HIGH-SENSITIVITY TROPONIN I', 'TROPONIN I'), 11, '#9fb3c2'],
        [64, sh('64 ng/L, then 310 at 2 hours', '64, then 310 at 2 h'), 15, LDL], [92, sh('The rise is what makes it an infarct', 'The rise says infarct'), 11, '#9fb3c2']]);
      panel(300, 482, 190, 106, '#5fe08a', [[30, sh('THE PUMPING', 'THE PUMPING'), 11, '#9fb3c2'], [64, 'EF 50%', 17, '#5fe08a'],
        [92, sh('scattered cells, not a wall', 'scattered cells'), 11, '#9fb3c2']]);
      G.label2(260, 300, sh('Most are alive but hungry', 'Alive but hungry'), 520, 200, {fs: 13, col: '#f0a89a'});
    } else if (n === 4) {                                 // ---- buy the pause back
      cycle(24, 140, 420, 102, .295, '#5fe08a', sh('BEFORE: 102 A MINUTE', 'BEFORE: 102'));
      cycle(24, 280, 420, 76, .299, '#5fe08a', sh('AFTER: 76 A MINUTE', 'AFTER: 76'));
      G.text(528, 172, sh('30 s a minute', '30 s'), {fs: 15, col: '#9fb3c2', raw: 1}); G.taken(464, 158, 130, 24);
      G.text(528, 312, sh('37 s a minute', '37 s'), {fs: 15, col: '#5fe08a', raw: 1}); G.taken(464, 298, 130, 24);
      G.arrow(120, 224, 120, 262, '#5fe08a', 6, .9);
      G.text(300, 244, sh('seven more seconds of drinking, every minute', 'seven more seconds a minute'), {fs: 13, col: '#5fe08a', raw: 1});
      G.taken(140, 230, 320, 26);
      { const x = 24, y = 370, w = 260, on = cl((since - 1.2) / 1.6);
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(x, y, w, 190, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, 202);
        G.text(x + w / 2, y + 32, sh('WHAT THE HEART ASKS FOR', 'WHAT IT ASKS FOR'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(x + w / 2, y + 62, sh('rate x pressure, roughly', 'rate x pressure'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(x + w / 2, y + 98, '102 x 146 = 14,892', {fs: 15, col: '#ff7a6a', raw: 1});
        if (on > .2) { G.arrow(x + w / 2, y + 112, x + w / 2, y + 134, '#5fe08a', 5, on);
          G.text(x + w / 2, y + 160, '76 x 124 = 9,424', {fs: 16, col: '#5fe08a', raw: 1}); } }
      panel(306, 370, 150, 190, '#5fe08a', [[34, sh('AND', 'AND'), 11, '#9fb3c2'], [66, 'Nitroglycerin:', 12],
        [88, 'less comes back', 12], [118, 'Beta-blocker:', 12, '#5fe08a'], [140, 'a longer pause', 12, '#5fe08a'],
        [172, sh('The crack is still there', 'The crack remains'), 11, HOT]]);
      G.label2(240, 160, sh('The squeeze takes about the same time either way', 'The squeeze takes the same time'), 300, 106, {fs: 13, col: '#ffd2d8'});
    } else {                                              // ---- the next morning
      { c.fillStyle = '#c08a70'; c.beginPath();                                                 // the arm, in at the wrist
        c.moveTo(36, 150); c.bezierCurveTo(100, 140, 180, 180, 236, 250); c.lineTo(214, 300);
        c.bezierCurveTo(160, 236, 96, 206, 30, 212); c.closePath(); c.fill();
        c.strokeStyle = '#e0b098'; c.lineWidth = 2.4; c.stroke(); }
      G.duct([[44, 186], [130, 200], [206, 250], [268, 330], [300, 420]], 13, {wall: '#c06a70', lum: '#7a0e18', wt: 2.4});
      { const u = cl((since - .4) / 2.6); c.strokeStyle = '#dfe6ee'; c.lineWidth = 3.4; c.lineCap = 'round';
        const P = [[48, 184], [130, 198], [206, 248], [268, 328], [300, 418], [340, 470]];
        c.beginPath(); c.moveTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length; i++) { const q = cl(u * (P.length - 1) - (i - 1));
          c.lineTo(lp(P[i - 1][0], P[i][0], q), lp(P[i - 1][1], P[i][1], q)); if (q < 1) break; } c.stroke(); }
      G.text(70, 146, sh('in at the right wrist', 'in at the wrist'), {fs: 13, col: '#cfdbe4', raw: 1}); G.taken(6, 132, 140, 24);
      { const bt = ((G.t * 72 / 60) % 1) < .3 ? 1 : 0;                                          // the heart, and the branch
        c.fillStyle = G.mix('#8e2430', '#a8404c', bt); c.beginPath();
        c.moveTo(344, 396); c.bezierCurveTo(316, 486, 386, 560, 452, 540);
        c.bezierCurveTo(516, 516, 540, 420, 512, 368); c.bezierCurveTo(450, 400, 380, 392, 344, 396); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 3; c.stroke();
        c.fillStyle = G.mix('#7a1c28', '#8e2834', bt); c.beginPath(); c.ellipse(400, 368, 52, 30, -.1, 0, T); c.fill();
        c.beginPath(); c.ellipse(494, 352, 40, 26, .1, 0, T); c.fill();
        const CXp = [[528, 340], [486, 392], [420, 406], [364, 392]];
        G.duct(CXp, 15, {wall: '#c06a70', lum: '#7a0e18', wt: 2.6});
        const st = cl((since - 2.4) / 1.6);
        c.strokeStyle = '#cfdbe4'; c.lineWidth = 1.8;
        for (let i = 0; i <= 8; i++) { const q = .3 + i * .045, Pp = G.along(CXp, q), Pn = G.along(CXp, q + .045);
          c.beginPath(); c.moveTo(Pp[0], Pp[1] - 10 * st); c.lineTo(Pn[0], Pn[1] + 10 * st); c.stroke();
          c.beginPath(); c.moveTo(Pp[0], Pp[1] + 10 * st); c.lineTo(Pn[0], Pn[1] - 10 * st); c.stroke(); }
        for (let i = 0; i < 4; i++) { const q = (G.t * .34 + i / 4) % 1, Pp = G.along(CXp, q); G.rbc(Pp[0], Pp[1], 10, i, '#8e1a22', .9); } }
      panel(20, 330, 180, 150, '#5fe08a', [[34, sh('WHY THE MORNING', 'WHY THE MORNING'), 11, '#9fb3c2'],
        [66, 'Never fully', 12], [88, 'blocked, so not', 12], [110, 'an emergency', 12], [138, 'Within 24 hours', 12, '#5fe08a']]);
      panel(20, 498, 300, 80, '#5fe08a', [[32, sh('WHERE SHE IS NOW', 'NOW'), 11, '#9fb3c2'],
        [62, sh('72 a minute, 126/74, no pain', '72, 126/74, no pain'), 16, '#5fe08a']]);
      LB(440, 400, sh('The tight spot opened and held open', 'Opened and held open'), 520, 200, {fs: 13, col: '#cfdbe4'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 4 ? 76 : n === 5 ? 72 : 102, per = 60 / hr, beats = [], stv = [-.11, -.11, -.11, -.11, -.03, 0][n];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V5, 102/min', 'EKG V5, 102/min', 'EKG V5, 102/min', 'EKG V5, 102/min', 'EKG V5, 76/min', 'EKG V5, 72/min'][n] : ['EKG (V5): 1.5 mm down, 102 a minute', 'EKG (V5): 102 a minute, and a short pause',
        'EKG (V5): the line sinks, 102 a minute', 'EKG (V5): 102 a minute', 'EKG (V5): nearly back, 76 a minute',
        'EKG (V5): on the line, 72 a minute'][n]); }
    const rows = n === 0 ? [['A cracked cap in the branch to the side wall', '#cfdbe4'], ['A clot that builds and breaks up', CLOT],
        ['A gap stays open: no elevation', '#5fe08a'], ['Three episodes at rest this week', '#ffb03a']]
      : n === 1 ? [['The arteries run outside, branches dive in', '#cfdbe4'], ['The squeeze shuts the small inner vessels', '#ff7a6a'],
        ['It drinks only in the pause: 0.29 s a beat', '#5fe08a'], ['About 30 seconds of every minute', '#5fe08a']]
      : n === 2 ? [['The current points away from the inner layer', '#ffb03a'], ['I, II and V4 to V6 sink 1 to 1.5 mm', '#8fb8ff'],
        ['aVR rises about 1 mm: the mirror', '#ffd76a'], ['Spread wide and flat means a layer, not a wall', '#cfdbe4']]
      : n === 3 ? [['Single cells give way, not a whole wall', '#cfdbe4'], ['Troponin I 64, then 310 ng/L at 2 hours', '#ffd76a'],
        ['The rise is what makes it an infarct', '#ffd76a'], ['EF 50%, mild slowing of the side wall', '#5fe08a']]
      : n === 4 ? [['76 a minute, 124/76', '#5fe08a'], ['The pause grows to 0.49 s: 37 s a minute', '#5fe08a'],
        ['Work from 102 x 146 to 76 x 124', '#5fe08a'], ['The crack is still there: the angiogram follows', '#ffb03a']]
      : [['In at the right wrist the next morning', '#cfdbe4'], ['The branch to the side wall, about 85% narrowed', '#cfdbe4'],
        ['Wired, opened, and held open with a stent', '#5fe08a'], ['72 a minute, 126/74, no pain', '#5fe08a']];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'tornwall', sim: 'heart', lv: 'Organ', title: 'The outer wall gives way, and the sac fills',
  zin: 'myo-ap', zout: 'body',
  kw: /free wall rupture|tamponade after (an )?infarct|hemopericardium|pulsus paradox|pseudoaneurysm/i,
  src: [['Acute tamponade: how fast it fills is what matters (N Engl J Med 2003)', P('12917306')],
    ['Why the pulse fades with a breath in (Clin Respir J 2018)', P('29873194')],
    ['Where the wall tears, at autopsy (Am J Forensic Med Pathol 2026)', P('42312866')],
    ['Draining the sac as a bridge to the operating room (BMC Cardiovasc Disord 2026)', P('42458305')]],
  steps: [{t: 'The wall splits at the border', d: '<b>What you see:</b> the front wall of her heart, dead for four days and never opened. It has split, and look <b>where</b>: not in the middle of the dead patch, but along the line where dead muscle meets living muscle.<br><b>Why there:</b> with every beat the living side shortens and the dead side does not. The two are stitched together by nothing but the muscle itself, and the shearing at that line works the tissue loose. Autopsy series find the tear at that border again and again.<br><b>What kind of tear this is:</b> blood is <b>seeping</b>, not spouting. A clot half covers the crack and slows it, which is why she is still talking. The other kind, a straight blow-out, kills in a minute.<br><b>What set it off:</b> she strained on the toilet this morning. Then she was breathless, gray and faint.'},
    {t: 'A small amount, fast', d: '<b>What you see:</b> the sac around her heart, filling with her own blood. About <b>150 mL</b>, with clots in it, because blood that leaks slowly has time to clot.<br><b>Look at the two curves:</b> the sac is a tough bag that stretches only slowly. Put <b>150 mL</b> into it <b>within minutes</b> and the pressure inside jumps to about <b>20 mmHg</b>. Let a <b>liter</b> collect <b>over weeks</b>, as a slow effusion does, and the bag has time to stretch, so the pressure stays low and the person walks around with it.<br><b>So the number that matters is not the volume.</b> It is how fast it arrived. A cup of blood can kill here, while a liter elsewhere does not.<br><b>What that pressure does:</b> it presses on the heart from outside, and the chambers can no longer fill.'},
    {t: 'One pressure everywhere', d: '<b>What you see:</b> the sac pressing on all four chambers at once. The thin-walled right side gives first: the right ventricle is pushed inward when it should be filling.<br><b>What the catheter shows:</b> every filling pressure has been dragged up to the same number. Central venous pressure <b>20</b>, lung artery resting pressure <b>20</b>, wedge <b>20</b>. When the pressures level out like that, it is not four problems, it is one sac squeezing all four chambers.<br><b>And what comes out:</b> if the chambers cannot fill, each beat carries almost nothing: about <b>17 mL</b>, against the usual 70. Even at <b>118 a minute</b>, that is only <b>2.1 L a minute</b> leaving her heart.<br><b>Which is why she looks like this:</b> 70/52, gray, agitated, lactate 5.4, with neck veins standing up and quiet heart sounds.'},
    {t: 'One breath, one pulse', d: '<b>What you see:</b> her arterial trace through two breaths. Watch the tops of the beats as she breathes <b>in</b>: they fall from about <b>70</b> to about <b>50</b>.<br><b>Why breathing in does that:</b> the chest draws blood into the right side. Inside a stiff full sac there is no room to take it, so the wall between the ventricles bulges <b>left</b>, into the left ventricle, and takes away the space the left side needed. Less goes out, and the pulse weakens.<br><b>You can feel it without a line:</b> the pulse fades at the wrist as she breathes in. A drop of more than 10 mmHg is abnormal; hers is about 20.<br><b>What it is not:</b> this is not the heart slowing or the rhythm changing. The rhythm is steady. It is the same beat, carrying less.'},
    {t: 'Take off only a little', d: '<b>What you see:</b> a needle into the sac from under the breastbone, a wire, and a small tube left in place with a tap on it. Blood is taken off in <b>20 mL</b> steps.<br><b>Why not all of it:</b> the clot half covering the crack is being held there by the pressure in the sac. Empty the sac fast and that pressure goes, the clot lifts, and the tear bleeds freely into the space you just made.<br><b>So the target is deliberately low:</b> take off small amounts and <b>stop at a systolic of about 90</b>. Enough for her brain and her kidneys, not enough to blow the clot off.<br><b>What happens if you chase a normal pressure:</b> the inset shows it. Push her to 140 and the clot lifts. That is the moment people lose a patient who was stable on the table.<br><b>And all of this is a bridge.</b> The tear is still a tear; the operating room is already being told.'},
    {t: 'The patch that is glued, not pulled', d: '<b>What you see:</b> the repair. The torn area is soft, dead muscle, and a stitch put into it pulls straight through, so nobody tries to sew the hole shut. A patch is laid <b>over</b> the soft area and sealed to the surface with glue, with strips of felt to spread the load, and the stitches are placed only in <b>living</b> muscle beyond the dead edge.<br><b>Why the glue matters:</b> it holds the patch against the whole face of the soft area rather than at a few points, and the pressure of each beat presses it on instead of pulling at it.<br><b>Afterward:</b> <b>100 a minute</b>, <b>104/64</b>, central venous pressure down from 20 to <b>9</b>, wedge to <b>12</b>, and <b>3.5 L a minute</b> leaving her heart.<br><b>What is left:</b> the front wall is still dead and her heart is still weak. She has come through the thing that was about to kill her in the next hour.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      sh = (a, b) => G.narrow ? b : a, DEAD = '#6a5a62', BLOOD = '#7a1018', CLOT = '#4a1018';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const panel = (x, y, w, h, col, rows) => { if (G.clean) return;   // on a narrow stage the words under the picture say this, and a box here would be 6 px high
      c.fillStyle = 'rgba(8,14,20,.92)';
      c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
      c.strokeStyle = G.rgba(col, .55); c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, h + 12);
      for (const r of rows) G.text(x + w / 2, y + r[0], r[1], {fs: r[2] || 13, col: r[3] || '#cfdbe4', raw: 1}); };
    const HEART = (x, y, s, bt, dead) => {                 // the heart from the front, its front wall dead
      c.save(); c.translate(x, y); c.scale(s, s);
      c.fillStyle = G.mix('#7a1c28', '#8e2834', bt); c.beginPath(); c.ellipse(-44, -70, 40, 28, -.1, 0, T); c.fill();
      c.beginPath(); c.ellipse(36, -74, 34, 26, .12, 0, T); c.fill();
      c.fillStyle = G.mix('#9c2a36', '#b6444e', bt); c.beginPath();
      c.moveTo(-72, -44); c.bezierCurveTo(-96, 48, -22, 118, 34, 92); c.bezierCurveTo(86, 66, 96, -14, 62, -50);
      c.bezierCurveTo(20, -66, -44, -62, -72, -44); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 3; c.stroke();
      if (dead) { c.save(); c.clip(); c.fillStyle = DEAD; c.beginPath();
        c.moveTo(-60, -44); c.bezierCurveTo(-80, 34, -34, 100, 4, 86); c.bezierCurveTo(8, 26, 0, -32, -10, -56);
        c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,.26)';
        for (let i = 0; i < 14; i++) c.fillRect(-54 + hash(i) * 52, -40 + hash(i + 7) * 118, 6, 5); c.restore(); }
      c.restore(); };

    if (n === 0) {                                         // ---- the wall splits at the border
      const bt = ((G.t * 118 / 60) % 1) < .3 ? 1 : 0, op = cl((since - .8) / 2.2);
      HEART(216, 320, 1.74, bt, 1);
      { c.strokeStyle = '#2a060c'; c.lineWidth = 3 + op * 3; c.lineCap = 'round';   // the split, along the border
        c.beginPath(); c.moveTo(202, 248); c.lineTo(196, 292); c.lineTo(208, 326); c.lineTo(198, 372); c.lineTo(210, 414); c.stroke();
        c.fillStyle = CLOT; c.beginPath();                                          // the clot half over it
        c.ellipse(206, 344, 14, 40, .05, 0, T); c.fill();
        c.strokeStyle = '#3a0a12'; c.lineWidth = 1.8; c.stroke();
        for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(90,16,24,.9)';
          c.beginPath(); c.arc(199 + hash(i) * 14, 314 + hash(i + 4) * 58, 5, 0, T); c.fill(); }
        for (let i = 0; i < 3; i++) { const u = ((G.t * .26 + i / 3) % 1);          // blood seeping, drop by drop
          G.dot(216 + u * 20, 384 + u * 116, 8 - u * 2, '#b01828', 8, .9 * (1 - u * .5) * op); } }
      G.text(112, 146, sh('DEAD SINCE DAY TWO', 'DEAD, DAY TWO'), {fs: 12, col: DEAD, raw: 1}); G.taken(30, 132, 164, 24);
      G.text(330, 146, sh('STILL LIVING', 'LIVING'), {fs: 12, col: '#f0a89a', raw: 1}); G.taken(268, 132, 124, 24);
      panel(414, 232, 184, 178, '#ffb03a', [[34, sh('WHY AT THE BORDER', 'AT THE BORDER'), 12, '#9fb3c2'],
        [68, sh('The living side', 'The living side'), 13], [92, 'shortens, the dead', 13], [116, 'side does not', 13],
        [150, sh('The shearing works', 'Shearing works'), 13, '#ffb03a'], [172, 'it loose', 13, '#ffb03a']]);
      panel(414, 438, 184, 134, '#ff7a6a', [[34, sh('SEEPING, NOT BURST', 'SEEPING'), 12, '#9fb3c2'],
        [66, sh('A clot half covers it', 'A clot half covers it'), 13, '#ff7a6a'],
        [92, sh('which is why she is', 'which is why she is'), 13], [114, 'still talking', 13]]);
      LB(206, 344, sh('The split, where dead meets living', 'The split at the border'), 130, 574, {fs: 14, col: '#ff7a6a'});
      G.label2(258, 430, sh('She strained on the toilet', 'She strained'), 330, 574, {fs: 13, col: '#9fb3c2'});
    } else if (n === 1) {                                  // ---- a small amount, fast
      const fill = cl((since - .4) / 3), bt = ((G.t * 118 / 60) % 1) < .3 ? 1 : 0;
      c.fillStyle = G.rgba(BLOOD, .34 + fill * .5); c.beginPath();                  // the sac, filling
      c.ellipse(158, 318, 146, 192, 0, 0, T); c.fill();
      c.strokeStyle = '#dfe6ee'; c.lineWidth = 3.4; c.stroke();
      HEART(158, 318, 1.16, bt, 1);
      for (let i = 0; i < 6; i++) { const a = i / 6 * T + since * .12, r = 104 + hash(i) * 30;   // clots in it
        c.fillStyle = G.rgba(CLOT, .9 * fill); c.beginPath();
        c.ellipse(158 + Math.cos(a) * r * .72, 318 + Math.sin(a) * r * .94, 14 + hash(i + 3) * 8, 10 + hash(i) * 6, a, 0, T); c.fill(); }
      G.text(158, 136, sh('ABOUT 150 mL, WITH CLOTS', '150 mL, WITH CLOTS'), {fs: 13, col: '#ffd2d8', raw: 1});
      G.taken(40, 122, 236, 24);
      { const X = 330, Y = 180, W = 252, H = 240;                                    // how the bag takes it
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X - 10, Y - 34, W + 30, H + 96, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 16, Y - 40, W + 42, H + 108);
        c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + H); c.lineTo(X + W, Y + H); c.stroke();
        G.text(X + W / 2, Y - 14, sh('PRESSURE IN THE SAC', 'PRESSURE IN THE SAC'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(X + W / 2, Y + H + 26, sh('how much blood is in it', 'how much is in it'), {fs: 12, col: '#9fb3c2', raw: 1});
        c.strokeStyle = '#ff7a6a'; c.lineWidth = 3.4; c.beginPath();                 // fast: a cup is enough
        for (let i = 0; i <= 40; i++) { const q = i / 40, v = q * .26;
          c.lineTo(X + v * W * 3.85, Y + H - Math.pow(q, .55) * H * .84); } c.stroke();
        c.strokeStyle = '#5fe08a'; c.lineWidth = 3.4; c.beginPath();                 // slow: the bag stretches
        for (let i = 0; i <= 40; i++) { const q = i / 40; c.lineTo(X + q * W, Y + H - Math.pow(q, 2.6) * H * .42); } c.stroke();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.6; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(X, Y + H * .2); c.lineTo(X + W * .26, Y + H * .2); c.lineTo(X + W * .26, Y + H); c.stroke(); c.setLineDash([]);
        G.text(X + 96, Y + 42, sh('150 mL in minutes: 20 mmHg', '150 mL fast: 20'), {fs: 12, col: '#ff7a6a', raw: 1});
        G.text(X + 150, Y + H - 16, sh('a liter over weeks: still low', 'a liter slowly: low'), {fs: 12, col: '#5fe08a', raw: 1});
        G.text(X + 30, Y + H + 52, '150 mL', {fs: 12, col: '#ff7a6a', raw: 1});
        G.text(X + W - 20, Y + H + 52, '1 liter', {fs: 12, col: '#5fe08a', raw: 1}); }
      G.label2(158, 420, sh('Not the volume: how fast it arrived', 'How fast, not how much'), 120, 574, {fs: 13, col: '#ffb03a'});
    } else if (n === 2) {                                  // ---- one pressure everywhere
      const ph = (G.t * 118 / 60) % 1, sys = ph < .3, sq = sys ? Math.sin(ph / .3 * Math.PI) : 0, push = 1 - sq * .4;
      c.strokeStyle = '#dfe6ee'; c.lineWidth = 4; c.beginPath(); c.ellipse(196, 300, 176, 196, 0, 0, T); c.stroke();
      c.fillStyle = G.rgba(BLOOD, .5); c.beginPath(); c.ellipse(196, 300, 176, 196, 0, 0, T); c.fill();
      { c.fillStyle = '#8e3440'; c.beginPath(); c.ellipse(134, 208, 52, 40, -.1, 0, T); c.fill();   // the four chambers
        c.beginPath(); c.ellipse(252, 204, 46, 36, .1, 0, T); c.fill();
        c.strokeStyle = '#d8949a'; c.lineWidth = 2.4; c.stroke();
        c.fillStyle = '#a83a46'; c.beginPath();
        c.ellipse(252, 340, 56 * (1 - sq * .16), 96 * (1 - sq * .1), .06, 0, T); c.fill();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#7a2a36'; c.beginPath();                                      // the thin right side, pushed in
        c.moveTo(148, 252); c.bezierCurveTo(104 + 34 * (1 - push) * 2, 300, 120, 388, 170, 420);
        c.bezierCurveTo(196, 380, 200, 292, 182, 250); c.closePath(); c.fill();
        c.strokeStyle = '#bfa0d4'; c.lineWidth = 2.6; c.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * T;                            // the sac pressing in
        G.arrow(196 + Math.cos(a) * 190, 300 + Math.sin(a) * 210, 196 + Math.cos(a) * 150, 300 + Math.sin(a) * 166, '#dfe6ee', 4, .7); }
      G.text(196, 552, sh('THE SAC PRESSES ON ALL FOUR', 'ON ALL FOUR'), {fs: 12, col: '#dfe6ee', raw: 1});
      G.taken(80, 538, 236, 24);
      { const X = 404, Y = 150, rows = [['CVP', 20], [sh('Lung artery', 'Lung'), 20], ['Wedge', 20]];
        c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.roundRect(X - 8, Y - 30, 200, 214, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.55)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 14, Y - 36, 212, 226);
        G.text(X + 92, Y - 8, sh('ALL THE SAME NUMBER', 'ALL THE SAME'), {fs: 12, col: '#9fb3c2', raw: 1});
        for (let i = 0; i < 3; i++) { const y = Y + 36 + i * 46;
          G.text(X + 52, y, rows[i][0], {fs: 13, col: '#9fb3c2', raw: 1});
          c.fillStyle = G.rgba('#ff7a6a', .8); c.beginPath(); c.roundRect(X + 96, y - 14, 74, 20, 6); c.fill();
          G.text(X + 133, y + 2, '20', {fs: 14, col: '#07120c', raw: 1}); }
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 2; c.setLineDash([5, 4]);
        c.beginPath(); c.moveTo(X + 96, Y + 16); c.lineTo(X + 96, Y + 134); c.stroke(); c.setLineDash([]);
        G.text(X + 92, Y + 166, sh('one sac, not four problems', 'one sac, not four'), {fs: 12, col: '#ffb03a', raw: 1}); }
      panel(404, 362, 192, 166, '#ff7a6a', [[34, sh('WHAT LEAVES HER HEART', 'WHAT LEAVES'), 12, '#9fb3c2'],
        [70, sh('17 mL a beat', '17 mL a beat'), 17, '#ff7a6a'], [96, sh('instead of about 70', 'instead of 70'), 12],
        [134, sh('118 a minute: 2.1 L', '118: 2.1 L a minute'), 15, '#ff7a6a']]);
      G.label2(170, 420, sh('The thin right side gives first', 'The right side gives first'), 92, 574, {fs: 13, col: '#bfa0d4'});
    } else if (n === 3) {                                  // ---- one breath, one pulse
      const per = 4.4, bp = ((G.t - D.at) % per) / per, inB = bp < .42;
      { const X = 24, Y = 300, W = 560, H = 210;                                      // her arterial trace
        c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(X, Y, W, H, 10); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 4, Y - 4, W + 8, H + 8);
        c.strokeStyle = 'rgba(159,179,194,.2)'; c.lineWidth = 1;
        for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(X, Y + i * 42); c.lineTo(X + W, Y + i * 42); c.stroke(); }
        const top = u => { const b = (u * 2) % 1; return b < .42 ? 50 : 70; };        // systolic through two breaths
        c.strokeStyle = '#ff5a5a'; c.lineWidth = 2.6; c.beginPath();
        for (let i = 0; i <= 560; i++) { const u = i / 560, beat = (u * 17.6) % 1, s = top(u), d = 52,
            v = beat < .16 ? lp(d, s, beat / .16) : beat < .3 ? lp(s, d + (s - d) * .45, (beat - .16) / .14)
              : beat < .38 ? lp(d + (s - d) * .45, d + (s - d) * .55, (beat - .3) / .08) : lp(d + (s - d) * .55, d, (beat - .38) / .62);
          c.lineTo(X + i, Y + H - 16 - (v - 30) * 2.6); } c.stroke();
        c.strokeStyle = 'rgba(143,184,255,.6)'; c.lineWidth = 2; c.setLineDash([6, 5]);
        for (const u of [0, .5]) { c.beginPath(); c.moveTo(X + u * W, Y + 8); c.lineTo(X + u * W, Y + H - 8); c.stroke(); }
        c.setLineDash([]);
        for (const u of [.2, .7]) { G.text(X + u * W, Y + 34, sh('breathing in', 'in'), {fs: 12, col: '#8fb8ff', raw: 1}); }
        G.text(X + 196, Y + H - 152, '70', {fs: 15, col: '#ff5a5a', raw: 1}); G.taken(X + 172, Y + H - 166, 48, 24);
        G.text(X + 62, Y + H - 106, '50', {fs: 15, col: '#ffb03a', raw: 1}); G.taken(X + 38, Y + H - 120, 48, 24);
        G.text(X + W / 2, Y - 16, sh('HER ARTERIAL TRACE, THROUGH TWO BREATHS', 'HER TRACE, TWO BREATHS'), {fs: 12, col: '#9fb3c2', raw: 1}); }
      { const X = 150, Y = 150;                                                       // the wall bulging to the left
        c.fillStyle = '#7a2a36'; c.beginPath(); c.ellipse(X - 58, Y, 54, 78, 0, 0, T); c.fill();
        c.strokeStyle = '#bfa0d4'; c.lineWidth = 2.6; c.stroke();
        c.fillStyle = '#a83a46'; c.beginPath(); c.ellipse(X + 58, Y, 58, 80, 0, 0, T); c.fill();
        c.strokeStyle = '#f0a89a'; c.lineWidth = 2.6; c.stroke();
        c.fillStyle = '#c4545e'; c.beginPath();                                        // the wall between them
        c.moveTo(X + 4, Y - 78); c.quadraticCurveTo(X + (inB ? 46 : 10), Y, X + 4, Y + 78);
        c.quadraticCurveTo(X - 18 + (inB ? 46 : 10), Y, X - 18, Y - 78); c.closePath(); c.fill();
        if (inB) { G.arrow(X - 2, Y, X + 34, Y, '#8fb8ff', 6, .9);
          for (let i = 0; i < 3; i++) { const u = ((G.t * .7 + i / 3) % 1);
            G.rbc(X - 130 + u * 64, Y - 40 + i * 40, 10, i, '#8e1a22', .8); } }
        G.text(X - 58, Y + 104, sh('right', 'right'), {fs: 12, col: '#bfa0d4', raw: 1});
        G.text(X + 58, Y + 104, sh('left', 'left'), {fs: 12, col: '#f0a89a', raw: 1}); G.taken(X - 116, Y + 90, 240, 24); }
      panel(300, 96, 288, 160, '#8fb8ff', [[32, sh('WHY A BREATH IN DOES IT', 'WHY A BREATH IN'), 12, '#9fb3c2'],
        [62, sh('The chest draws blood into the right side', 'Blood into the right side'), 13, '#8fb8ff'],
        [88, sh('The full sac leaves no room for it', 'The full sac has no room'), 13, '#8fb8ff'],
        [116, sh('so the wall bulges into the left', 'the wall bulges left'), 13, '#ffb03a'],
        [142, sh('A fall over 10 mmHg is abnormal: hers is 20', 'Over 10 is abnormal: hers 20'), 12, '#ff7a6a']]);
      G.label2(150, 226, sh('Same beat, carrying less', 'Same beat, less in it'), 60, 574, {fs: 13, col: '#ffb03a'});
    } else if (n === 4) {                                  // ---- take off only a little
      const step = Math.floor(since / 1.8) % 4, got = 20 * (step + 1), bt = ((G.t * 110 / 60) % 1) < .3 ? 1 : 0;
      c.fillStyle = G.rgba(BLOOD, .62 - step * .06); c.beginPath(); c.ellipse(170, 300, 140, 176, 0, 0, T); c.fill();
      c.strokeStyle = '#dfe6ee'; c.lineWidth = 3.2; c.stroke();
      HEART(170, 300, 1.08, bt, 1);
      { c.strokeStyle = '#dfe6ee'; c.lineWidth = 5; c.lineCap = 'round';              // in from under the breastbone
        c.beginPath(); c.moveTo(48, 520); c.lineTo(126, 420); c.lineTo(168, 390); c.stroke();
        c.fillStyle = '#dfe6ee'; c.beginPath(); c.arc(168, 390, 6, 0, T); c.fill();
        c.fillStyle = 'rgba(223,230,238,.9)'; c.beginPath(); c.roundRect(14, 514, 46, 26, 6); c.fill();
        G.text(37, 556, sh('a tap on it', 'a tap'), {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(2, 542, 72, 24);
        for (let i = 0; i < 3; i++) { const u = ((G.t * .8 + i / 3) % 1);
          G.rbc(lp(160, 56, u), lp(388, 516, u), 9, i, '#8e1a22', .85); } }
      panel(324, 90, 272, 192, '#5fe08a', [[34, sh('TAKE IT OFF IN STEPS', 'IN STEPS'), 12, '#9fb3c2'],
        [70, '20 mL at a time', 17, '#5fe08a'], [100, 'taken so far: ' + got + ' mL', 14],
        [136, sh('STOP AT A SYSTOLIC OF 90', 'STOP AT 90'), 13, '#ffb03a'],
        [164, sh('enough for her brain and kidneys', 'enough for brain, kidneys'), 12]]);
      { const X = 324, Y = 306, W = 272, H = 150, blow = ((since % 7) > 4.4);          // what chasing a normal pressure does
        c.fillStyle = 'rgba(40,10,14,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 1.6; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 28, sh('AND IF YOU CHASE 140', 'IF YOU CHASE 140'), {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = '#9c2a36'; c.beginPath(); c.roundRect(X + 26, Y + 52, 80, 76, 10); c.fill();
        c.fillStyle = DEAD; c.fillRect(X + 26, Y + 52, 22, 76);
        c.fillStyle = blow ? '#2a060c' : CLOT; c.beginPath();
        c.ellipse(X + 48 + (blow ? 34 : 0), Y + 90 - (blow ? 20 : 0), 13, 22, blow ? .7 : 0, 0, T); c.fill();
        if (blow) for (let i = 0; i < 4; i++) { const u = ((G.t * 1.4 + i / 4) % 1);
          G.dot(X + 56 + u * 70, Y + 92 + Math.sin(u * 5 + i) * 22, 8, '#ff3a34', 7, .9 * (1 - u * .4)); }
        G.text(X + 190, Y + 72, blow ? sh('the clot lifts', 'the clot lifts') : sh('the clot holds', 'the clot holds'),
          {fs: 14, col: blow ? '#ff7a6a' : '#5fe08a', raw: 1});
        G.text(X + 190, Y + 106, blow ? sh('and it bleeds', 'and it bleeds') : sh('at a systolic of 90', 'at 90'),
          {fs: 13, col: blow ? '#ff7a6a' : '#5fe08a', raw: 1});
        G.text(X + 190, Y + 134, sh('freely into the sac', 'into the sac'), {fs: 12, col: blow ? '#ff7a6a' : '#9fb3c2', raw: 1}); }
      G.text(216, 566, sh('A BRIDGE: the operating room is already told', 'A BRIDGE, not a repair'), {fs: 12, col: '#ffb03a', raw: 1});
      G.taken(76, 552, 280, 24);
      G.label2(170, 160, sh('The pressure in the sac is holding the clot on', 'The pressure holds the clot on'), 96, 62, {fs: 13, col: '#cfdbe4'});
    } else {                                               // ---- the patch that is glued
      const bt = ((G.t * 100 / 60) % 1) < .3 ? 1 : 0, on = cl((since - .8) / 2);
      HEART(216, 310, 1.8, bt, 1);
      { c.fillStyle = G.rgba('#e8dcc4', .92); c.beginPath();                           // the patch, over the soft area
        c.ellipse(214, 318, 56 * on, 94 * on, .04, 0, T); c.fill();
        c.strokeStyle = '#bcd8ff'; c.lineWidth = 2.6; c.stroke();
        c.fillStyle = 'rgba(143,184,255,.26)'; c.beginPath();                           // the glue under it
        c.ellipse(214, 318, 64 * on, 102 * on, .04, 0, T); c.fill();
        c.fillStyle = 'rgba(207,219,228,.9)';                                           // strips of felt
        for (const [x, y, w, h] of [[150, 240, 130, 14], [150, 388, 130, 14]]) {
          c.beginPath(); c.roundRect(x, y, w * on, h, 6); c.fill(); }
        c.strokeStyle = '#2a3a48'; c.lineWidth = 2.4;                                   // the stitches, in living muscle
        for (let i = 0; i < 10; i++) { const a = -1.4 + i * .31, x = 214 + Math.cos(a) * 66 * on, y = 318 + Math.sin(a) * 110 * on;
          c.beginPath(); c.moveTo(x - 9, y - 4); c.lineTo(x + 9, y + 4); c.stroke(); }
        c.strokeStyle = G.rgba('#5fe08a', .8); c.lineWidth = 2; c.setLineDash([6, 5]);
        c.beginPath(); c.ellipse(214, 318, 70, 116, .04, 0, T); c.stroke(); c.setLineDash([]); }
      G.text(214, 178, sh('stitches only in living muscle', 'stitches in living muscle'), {fs: 12, col: '#5fe08a', raw: 1});
      G.taken(96, 164, 236, 24);
      panel(414, 124, 184, 192, '#ffb03a', [[34, sh('WHY NOT SEW IT SHUT', 'WHY NOT SEW IT'), 12, '#9fb3c2'],
        [68, 'Dead muscle will', 13], [92, 'not hold a stitch:', 13], [116, 'it pulls through', 13],
        [152, sh('So the patch is glued', 'So it is glued on'), 13, '#ffb03a'], [176, sh('on, not pulled', 'not pulled'), 13, '#ffb03a']]);
      panel(414, 340, 184, 200, '#5fe08a', [[34, sh('AFTERWARD', 'AFTERWARD'), 12, '#9fb3c2'], [68, '100 a minute', 16, '#5fe08a'],
        [98, '104/64', 16, '#5fe08a'], [130, 'CVP 20 down to 9', 13, '#5fe08a'], [154, 'Wedge 20 down to 12', 13, '#5fe08a'],
        [182, '3.5 L a minute', 14, '#5fe08a']]);
      LB(214, 318, sh('A patch over the soft area, sealed with glue', 'A patch, sealed with glue'), 120, 574, {fs: 13, col: '#e8dcc4'});
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 5 ? 100 : 118, per = 60 / hr, beats = [], stv = [.18, .18, .18, .18, .18, .14][n];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V4, 118/min', 'EKG V4, 118/min', 'EKG V4, 118/min', 'EKG V4, 118/min', 'EKG V4, 118/min', 'EKG V4, 100/min'][n] : ['EKG (V4): day four, the elevation never went away', 'EKG (V4): 118 a minute',
        'EKG (V4): small beats, 118 a minute', 'EKG (V4): steady rhythm, the pulse is not', 'EKG (V4): 118 a minute',
        'EKG (V4): 100 a minute after the repair'][n]); }
    const rows = n === 0 ? [['The split runs where dead meets living', '#cfdbe4'], ['Seeping, with a clot half over it', '#ff7a6a'],
        ['Day four, never opened, first infarct', '#ffb03a'], ['118 a minute, 70/52, gray and agitated', '#ff7a6a']]
      : n === 1 ? [['About 150 mL in the sac, with clots', '#cfdbe4'], ['That fast, it raises the pressure to 20', '#ff7a6a'],
        ['A liter over weeks would stay low', '#5fe08a'], ['How fast it arrived is what matters', '#ffb03a']]
      : n === 2 ? [['CVP 20, lung artery 20, wedge 20', '#ff7a6a'], ['The thin right side is pushed in', '#bfa0d4'],
        ['17 mL a beat instead of about 70', '#ff7a6a'], ['118 a minute: only 2.1 L a minute', '#ff7a6a']]
      : n === 3 ? [['Breathing in, the tops fall from 70 to 50', '#ffb03a'], ['The wall bulges into the left ventricle', '#8fb8ff'],
        ['A fall over 10 mmHg is abnormal', '#cfdbe4'], ['The rhythm is steady: the beat carries less', '#cfdbe4']]
      : n === 4 ? [['20 mL at a time, through a small tube', '#5fe08a'], ['Stop at a systolic of about 90', '#5fe08a'],
        ['Empty it fast and the clot lifts', '#ff7a6a'], ['A bridge to the operating room', '#ffb03a']]
      : [['A patch over the soft area, glued and felted', '#cfdbe4'], ['Stitches only in living muscle', '#5fe08a'],
        ['100 a minute, 104/64, CVP 9, wedge 12', '#5fe08a'], ['3.5 L a minute leaving her heart', '#5fe08a']];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'openagain', sim: 'heart', lv: 'Organ', title: 'The artery opened by itself, and left a warning',
  zin: 'myo-ap', zout: 'organ',
  kw: /wellens|biphasic T|deep symmetric T|critical proximal LAD|pseudo.?normal/i,
  src: [['The pattern that marks a critical narrowing high in the LAD (Am Heart J 1982)', P('6121481')],
    ['Deep negative T waves as the mark of stunned, reperfused muscle (J Cardiol 1992)', P('1339791')],
    ['Why a stress test here is dangerous (Cardiology 2017)', P('28196358')],
    ['What a narrowing does to the flow that effort asks for (Am J Cardiol 1974)', P('4808557')],
  ],
  steps: [{t: 'Last night, for half an hour', d: '<b>What you see:</b> her heart last night. Near the <b>start</b> of the artery that runs down the front, a cap over a lump of cholesterol has cracked, and a clot has built on the crack until nothing is getting past. The whole front wall goes pale.<br><b>What she felt:</b> pressure in the chest, sitting still in her taxi, for about <b>30 minutes</b>. She had had two days of it on exertion, but this was the worst.<br><b>Where this artery was blocked matters more than anything else here:</b> it is blocked near its beginning, so everything it feeds is beyond the block. That is the front wall, the wall between the chambers, and the tip, which together are most of the pumping muscle.<br><b>If it had stayed blocked:</b> she would be having a large anterior infarct right now.'},
    {t: 'A way past, the width of a hair', d: '<b>What you see:</b> the same clot, minutes later. Her own blood carries a system for dissolving clots, and it has eaten a channel through this one. The pain stopped, and she felt well enough to want to go home.<br><b>Look at how little is open.</b> The channel is about <b>5% of the width</b> of the vessel. Flow does not follow the width, it follows the <b>area</b>, and area goes with the square: 5% of the width is 1 in 400 of the area.<br><b>Which is why she is comfortable and still in danger.</b> At rest her heart needs little, and a trickle through a gap that size is just enough for that. Nothing more.<br><b>What her blood test says:</b> troponin I 0.08 then 0.21 ng/mL, a small rise. A few cells died. Most did not.'},
    {t: 'Alive, but stunned', d: '<b>What you see:</b> the muscle of the front wall after the blood came back. These cells are <b>alive</b>: they are swollen, they pull weakly and late, and they take longer than they should to get ready for the next beat.<br><b>That is stunning, and it is temporary.</b> In the series where this was followed, the wall went back to moving normally within <b>4 to 28 days</b>, and the ejection fraction went from about 51% to about 71% once it had recovered.<br><b>Why it matters to you at the bedside:</b> a wall that is not moving well here does not mean a wall that is dead. Do not read it as an old infarct, and do not let it lower your guard, because the artery that stunned it is still nearly shut.<br><b>And this is what the tracing is showing you.</b> The deep T waves you are about to see are the mark of muscle that has been starved and then fed again.'},
    {t: 'The T wave turns over', d: '<b>What you see:</b> the same lead, V3, at three moments. During the pain it stood up as usual. Then it becomes <b>type A</b>, up and then down, and finally <b>type B</b>, deep and symmetric, the two sides of the valley mirroring each other.<br><b>Both forms mean the same thing</b> and carry the same plan. Type A is simply seen earlier.<br><b>And note when they appear:</b> the inversion develops <b>30 minutes to 5 hours after the pain stops</b>, deepens to its worst <b>within 1 to 5 days</b>, and fades away only after <b>21 to 95 days</b>. That is why this woman, pain-free and comfortable, has an alarming tracing.<br><b>What is not there:</b> no Q waves, the R waves are still tall, and there is little or no ST elevation. The muscle is not dead. That is the whole point of the pattern.'},
    {t: 'Do not put her on a treadmill', d: '<b>What you see:</b> what exercise would ask of that gap. At rest the wall needs one unit of flow. Walking fast asks for <b>three or four</b>. A healthy artery widens and delivers it; this one is already giving everything a 1 in 400 opening can give, and the line simply stops.<br><b>What happens instead:</b> the faster heart, the harder beats and the churning at the clot close it again. In the reports this takes about <b>two minutes</b> on the treadmill, and the line in V3 lifts off the floor: a front wall infarct, brought on by the test that was meant to be safe.<br><b>So the order is the other way round here:</b> the angiogram comes first, and there is no stress test.<br><b>The trap to know by heart:</b> if her pain returns and those deep T waves stand <b>up</b> again, that is not improvement. That is the artery closing.'},
    {t: 'Five percent becomes a hundred', d: '<b>What you see:</b> the angiogram and what is done about it. A wire is passed through the 95% narrowing at the start of the artery, a balloon opens it, and a stent holds the channel at nearly the <b>full width</b> of the vessel. From 1 in 400 of the area back to all of it.<br><b>What does not change on the day:</b> she was <b>76 a minute</b> and <b>134/80</b> before, and she is the same after. She felt fine before and she feels fine after. Nothing about how she feels tells you this was worth doing.<br><b>What does change:</b> the anterior infarct that was coming does not come.<br><b>What to expect on the tracing:</b> those deep T waves stay turned over for <b>days to weeks</b> after the artery is open. Seeing them the next morning does not mean the stent has failed. They fade on their own schedule.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      sh = (a, b) => G.narrow ? b : a, LDL = '#ffd76a', CLOT = '#c0c8d4', PALE = '#8a7a80';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const panel = (x, y, w, h, col, rows) => { if (G.clean) return;   // on a narrow stage the words under the picture say this, and a box here would be 6 px high
      c.fillStyle = 'rgba(8,14,20,.92)';
      c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
      c.strokeStyle = G.rgba(col, .55); c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, h + 12);
      for (const r of rows) G.text(x + w / 2, y + r[0], r[1], {fs: r[2] || 13, col: r[3] || '#cfdbe4', raw: 1}); };
    const v3 = (x, y, w, h, kind, nm) => {                  // one beat of V3, drawn by hand
      c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
      c.strokeStyle = G.rgba(kind === 'up' ? '#9fb3c2' : kind === 'A' ? '#ffb03a' : '#8fb8ff', .65);
      c.lineWidth = 1.5; c.stroke(); G.taken(x - 4, y - 4, w + 8, h + 8);
      const mid = y + h * .5;
      c.strokeStyle = 'rgba(159,179,194,.3)'; c.lineWidth = 1; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(x + 8, mid); c.lineTo(x + w - 8, mid); c.stroke(); c.setLineDash([]);
      c.strokeStyle = kind === 'up' ? '#9fb3c2' : kind === 'A' ? '#ffb03a' : '#8fb8ff'; c.lineWidth = 2.6;
      c.beginPath();
      for (let i = 0; i <= 80; i++) { const q = i / 80, d = q * .62 - .12, g = (dd, cc, ss) => Math.exp(-((dd - cc) * (dd - cc)) / (2 * ss * ss));
        let v = .16 * g(d, -.17, .024) - .1 * g(d, -.028, .008) + g(d, 0, .011) - .24 * g(d, .03, .011);
        if (kind === 'up') v += .22 * cl((d - .035) / .03) * cl((.23 - d) / .05);
        v += kind === 'up' ? .3 * g(d, .25, .042) : kind === 'A' ? .26 * g(d, .2, .028) - .42 * g(d, .3, .03) : -.52 * g(d, .26, .046);
        c.lineTo(x + 10 + q * (w - 20), mid - v * h * .34); } c.stroke();
      G.text(x + w / 2, y + 18, nm, {fs: 12, col: '#9fb3c2', raw: 1}); };

    if (n === 0) {                                          // ---- last night, for half an hour
      const bt = ((G.t * 76 / 60) % 1) < .3 ? 1 : 0, pale = cl((since - .8) / 2.4),
        GRV = [[200, 262], [224, 340], [244, 418], [260, 492]],             // the groove the artery lies in
        body = () => { c.beginPath(); c.moveTo(118, 268);
          c.bezierCurveTo(88, 392, 166, 502, 252, 524);
          c.bezierCurveTo(320, 488, 340, 392, 324, 296);
          c.bezierCurveTo(306, 246, 160, 242, 118, 268); c.closePath(); };
      c.fillStyle = '#b8505a'; c.beginPath(); c.ellipse(178, 202, 46, 28, -.55, 0, T); c.fill();   // the lung artery in front
      c.fillStyle = '#c2737c'; c.beginPath(); c.ellipse(262, 192, 32, 26, .4, 0, T); c.fill();     // the aorta behind it
      c.fillStyle = G.mix('#7a1c28', '#8e2834', bt);
      c.beginPath(); c.ellipse(122, 254, 30, 22, -.3, 0, T); c.fill();                             // right atrium
      c.beginPath(); c.ellipse(302, 252, 26, 19, .3, 0, T); c.fill();                              // left atrium
      c.fillStyle = G.mix('#9c2a36', '#b6444e', bt); body(); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.42)'; c.lineWidth = 3; c.stroke();
      c.save(); body(); c.clip();                                                                  // everything beyond the block goes pale
      const terr = () => { c.beginPath(); c.moveTo(196, 242);
        c.bezierCurveTo(224, 332, 242, 424, 258, 524); c.lineTo(306, 540);
        c.bezierCurveTo(356, 464, 364, 340, 348, 238); c.closePath(); };
      c.fillStyle = G.rgba(PALE, pale * .3); c.lineWidth = 22; c.strokeStyle = G.rgba(PALE, pale * .3);
      terr(); c.fill(); c.stroke();                                                                // a soft edge, not a cut
      c.fillStyle = G.rgba(PALE, pale * .62); terr(); c.fill();
      c.strokeStyle = 'rgba(26,12,16,.2)'; c.lineWidth = 2.6;                                      // the run of the muscle fibres
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(112 + i * 5, 274 + i * 19);
        c.quadraticCurveTo(232, 370 + i * 13, 334 - i * 5, 288 + i * 19); c.stroke(); }
      c.restore();
      G.duct([[194, 236]].concat(GRV), 9.5, {wall: '#c06a70', lum: '#7a0e18', wt: 2.4});           // the artery down the front
      G.duct([[228, 352], [276, 372], [306, 418]], 6, {wall: '#b86068', lum: '#5e1018', wt: 2});
      G.duct([[246, 428], [286, 450], [302, 490]], 5, {wall: '#b86068', lum: '#5e1018', wt: 2});
      for (let i = 0; i < 3; i++) { const p = G.along(GRV, .22 + i * .22);                         // branches into the septum
        G.duct([[p[0], p[1]], [p[0] - 20, p[1] + 11]], 3.4, {wall: '#b86068', lum: '#5e1018', wt: 1.5}); }
      { c.save(); c.translate(207, 282); c.rotate(.33);                                            // the cracked cap and the clot
        c.fillStyle = LDL; c.beginPath(); c.ellipse(0, 8, 15, 7, 0, 0, T); c.fill();
        c.fillStyle = G.rgba(CLOT, .96); c.beginPath(); c.ellipse(0, -1, 13, 10, 0, 0, T); c.fill();
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(120,136,152,.85)';
          c.beginPath(); c.arc(-9 + hash(i) * 18, -6 + hash(i + 3) * 12, 3.4, 0, T); c.fill(); }
        c.restore(); }
      for (let i = 0; i < 4; i++) { const u = .02 + i * .03, Pp = G.along([[194, 238]].concat(GRV), u);  // blood stacked up above it
        G.rbc(Pp[0] - 2, Pp[1] - 16 - i * 2, 9, i, '#8e1a22', .9); }
      { const X = 414, Y = 104, u = (since * .2) % 1;                                              // half an hour of it
        c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.arc(X + 46, Y + 46, 42, 0, T); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.6)'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = '#ff7a6a'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(X + 46, Y + 46); c.lineTo(X + 46 + Math.sin(u * T) * 26, Y + 46 - Math.cos(u * T) * 26); c.stroke();
        G.text(X + 46, Y + 114, sh('about 30 minutes', '30 minutes'), {fs: 13, col: '#ff7a6a', raw: 1}); G.taken(X - 16, Y + 100, 124, 24); }
      panel(414, 246, 184, 180, '#ff7a6a', [[34, sh('BLOCKED NEAR THE START', 'NEAR THE START'), 12, '#9fb3c2'],
        [70, 'Everything it feeds', 13], [94, 'is beyond the block:', 13], [124, 'front wall, septum', 13, '#ffb03a'], [148, 'and the tip', 13, '#ffb03a']]);
      panel(414, 452, 184, 114, '#ffb03a', [[34, sh('IF IT HAD STAYED SHUT', 'IF IT STAYED SHUT'), 12, '#9fb3c2'],
        [66, sh('a large anterior infarct', 'a large infarct'), 13, '#ffb03a'], [92, 'right now', 13, '#ffb03a']]);
      LB(207, 282, sh('Cracked cap, and a clot filling it', 'A clot fills it'), 300, 96, {fs: 14, col: CLOT});
      G.label2(300, 404, sh('The whole front wall goes pale', 'The front wall, pale'), 150, 566, {fs: 13, col: '#c7a8b0'});
    } else if (n === 1) {                                   // ---- a way past, the width of a hair
      const open = cl((since - .8) / 2.2), CH = 4 + open * 3, cy = 232;
      c.save(); c.beginPath(); c.roundRect(26, 156, 356, 160, 22); c.clip();
      c.fillStyle = '#7a0e18'; c.fillRect(26, 156, 356, 160);                                      // the open lumen
      c.fillStyle = LDL; c.beginPath();                                                            // the lump of cholesterol
      c.moveTo(82, 320); c.bezierCurveTo(112, 244, 252, 240, 288, 320); c.closePath(); c.fill();
      c.fillStyle = G.rgba(CLOT, .96); c.beginPath();                                              // the clot fills what is left
      c.moveTo(86, 312); c.bezierCurveTo(98, 242, 112, 152, 150, 152);
      c.lineTo(230, 152); c.bezierCurveTo(270, 152, 276, 242, 286, 312);
      c.bezierCurveTo(252, 250, 112, 254, 86, 312); c.closePath(); c.fill();
      for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(120,136,152,.78)';
        c.beginPath(); c.arc(102 + hash(i) * 170, 166 + hash(i + 5) * 96, 5.4, 0, T); c.fill(); }
      c.save(); c.globalCompositeOperation = 'destination-out';                                    // the channel eaten through it
      c.beginPath(); c.roundRect(82, cy - CH / 2, 208, CH, 2); c.fill(); c.restore();
      c.fillStyle = G.rgba('#ff6a5a', .4 * open); c.fillRect(82, cy - CH / 2, 208, CH);
      for (let i = 0; i < 3; i++) { const u = ((G.t * .2 + i / 3) % 1), inside = u > .16 && u < .78;
        G.rbc(lp(32, 378, u), cy, inside ? 3.6 : 9, i, '#8e1a22', .95 * (.25 + open * .75)); }
      c.restore();
      c.strokeStyle = '#c06a70'; c.lineWidth = 5; c.beginPath(); c.roundRect(24, 154, 360, 164, 24); c.stroke();
      c.strokeStyle = 'rgba(95,224,138,.75)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(186, cy - 4); c.lineTo(186, 124); c.stroke();
      G.text(186, 116, sh('THE CHANNEL HER OWN BLOOD ATE THROUGH IT', 'THE CHANNEL IT ATE'), {fs: 12, col: '#5fe08a', raw: 1});
      G.taken(20, 102, 334, 24);
      { const X = 36, Y = 372, W = 340;                                                            // width against area
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, 188, 12); c.fill();
        c.strokeStyle = 'rgba(255,176,58,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 6, Y - 6, W + 12, 200);
        G.text(X + W / 2, Y + 30, sh('FLOW FOLLOWS THE AREA, NOT THE WIDTH', 'FLOW FOLLOWS THE AREA'), {fs: 12, col: '#9fb3c2', raw: 1});
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 2; c.beginPath(); c.arc(X + 76, Y + 108, 48, 0, T); c.stroke();
        c.fillStyle = '#ff7a6a'; c.beginPath(); c.arc(X + 76, Y + 108, 2.4, 0, T); c.fill();
        G.text(X + 76, Y + 176, sh('the opening, to scale', 'to scale'), {fs: 11, col: '#9fb3c2', raw: 1});
        G.text(X + 236, Y + 76, sh('5% of the width', '5% of the width'), {fs: 15, col: '#ffb03a', raw: 1});
        G.text(X + 236, Y + 108, sh('5% x 5%', '5% x 5%'), {fs: 13, col: '#9fb3c2', raw: 1});
        G.text(X + 236, Y + 140, sh('= 1 in 400 of the area', '= 1 in 400 of the area'), {fs: 14, col: '#ff7a6a', raw: 1}); }
      panel(406, 150, 192, 170, '#5fe08a', [[34, sh('AND SO SHE IS', 'AND SO SHE IS'), 12, '#9fb3c2'],
        [68, 'Pain-free', 15, '#5fe08a'], [96, '76 a minute, 134/80', 13, '#5fe08a'],
        [128, sh('and keen to go home', 'keen to go home'), 13, '#ffb03a']]);
      panel(406, 372, 192, 188, '#ffb03a', [[34, sh('HER BLOOD TEST', 'BLOOD TEST'), 12, '#9fb3c2'],
        [68, 'Troponin I 0.08,', 13], [92, 'then 0.21 ng/mL', 13], [126, sh('A few cells died', 'A few cells died'), 13, '#ffb03a'],
        [152, sh('Most did not', 'Most did not'), 13, '#5fe08a']]);
      G.label2(260, 280, sh('The clot fills the rest of the artery', 'The clot fills the rest'), 420, 96, {fs: 13, col: CLOT});
    } else if (n === 2) {                                   // ---- alive, but stunned
      const per = 60 / 76, ph = ((G.t - D.at) % per) / per,
        pull = (s0, du, amp) => { const u = (ph - s0) / du; return u <= 0 || u >= 1 ? 0 : amp * Math.sin(u * Math.PI); },
        cell = (x, y, w, h, s, nm, sub, col, hurt) => {
          const ww = w * (1 - s), xx = x + (w - ww) / 2;
          c.fillStyle = col; c.beginPath(); c.roundRect(xx, y, ww, h, 26); c.fill();
          c.strokeStyle = hurt ? '#c89aa0' : '#f0a89a'; c.lineWidth = 2.6; c.stroke();
          c.save(); c.beginPath(); c.roundRect(xx, y, ww, h, 26); c.clip();
          c.strokeStyle = hurt ? 'rgba(255,220,214,.26)' : 'rgba(255,214,204,.52)'; c.lineWidth = 3;
          for (let k = 0; k < 17; k++) { const bx = xx + 13 + k * ((ww - 26) / 16);                // the bands that do the pulling
            c.beginPath(); c.moveTo(bx, y + 8); c.lineTo(bx, y + h - 8); c.stroke(); }
          c.fillStyle = hurt ? 'rgba(143,184,255,.32)' : 'rgba(143,184,255,.15)';                  // swollen with water
          for (let k = 0; k < 6; k++) { c.beginPath();
            c.ellipse(xx + 34 + k * ((ww - 68) / 5), y + h * .52, hurt ? 16 : 9, hurt ? 12 : 7, 0, 0, T); c.fill(); }
          c.strokeStyle = hurt ? 'rgba(255,220,214,.14)' : 'rgba(255,214,204,.22)'; c.lineWidth = 1.5;
          for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(xx + 6, y + k * h / 6); c.lineTo(xx + ww - 6, y + k * h / 6); c.stroke(); }
          c.fillStyle = 'rgba(34,16,22,.72)'; c.beginPath(); c.ellipse(xx + ww * .5, y + h * .3, 18, 11, 0, 0, T); c.fill();
          c.strokeStyle = '#f7c9bd'; c.lineWidth = 4; c.lineJoin = 'round';                        // the stepped joint to the next cell
          for (const ex of [xx + 4, xx + ww - 4]) { c.beginPath();
            for (let k = 0; k <= 6; k++) { const yy = y + k * h / 6, dx = k % 2 ? 9 : -9;
              if (k === 0) c.moveTo(ex + dx, yy); else { c.lineTo(ex + dx, yy - h / 12); c.lineTo(ex + dx, yy); } } c.stroke(); }
          c.restore();
          G.text(x + w / 2, y - 12, nm, {fs: 13, col: hurt ? '#ffb03a' : '#5fe08a', raw: 1}); G.taken(x, y - 26, w, 20);
          G.text(x + w / 2, y + h + 24, sub, {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(x, y + h + 10, w, 20); };
      G.text(230, 100, sh('THE SAME HEART, TWO WALLS, ONE BEAT', 'TWO WALLS, ONE BEAT'), {fs: 12, col: '#9fb3c2', raw: 1});
      G.taken(30, 86, 400, 22);
      cell(30, 140, 400, 92, pull(.08, .52, .045), sh('HER FRONT WALL: STUNNED', 'FRONT WALL: STUNNED'),
        sh('4% shorter, starts late, lets go late', 'little, late'), '#9c5a60', 1);
      { const X = 30, W = 400, Y = 288;                                                            // when each wall pulls
        G.text(X + W / 2, Y, sh('WHEN EACH ONE PULLS, ACROSS ONE BEAT', 'WHEN EACH ONE PULLS'), {fs: 11, col: '#9fb3c2', raw: 1});
        G.taken(X, Y - 18, W, 24);
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y + 36); c.lineTo(X + W, Y + 36); c.stroke();
        c.fillStyle = G.rgba('#ffb03a', .55); c.beginPath(); c.roundRect(X + .08 * W, Y + 16, .52 * W, 12, 5); c.fill();
        c.fillStyle = G.rgba('#5fe08a', .55); c.beginPath(); c.roundRect(X + .02 * W, Y + 44, .34 * W, 12, 5); c.fill();
        c.fillStyle = '#cfdbe4'; c.beginPath(); c.arc(X + ph * W, Y + 36, 5, 0, T); c.fill(); }
      cell(30, 394, 400, 88, pull(.02, .34, .15), sh('HER BACK WALL: UNTOUCHED', 'BACK WALL: NORMAL'),
        sh('15% shorter, and on time', 'fully, on time'), '#b4414e', 0);
      panel(456, 150, 142, 170, '#5fe08a', [[32, sh('IT COMES BACK', 'IT COMES BACK'), 11, '#9fb3c2'],
        [66, '4 to 28', 17, '#5fe08a'], [90, 'days', 13], [126, 'EF 51%', 14], [150, 'then 71%', 14, '#5fe08a']]);
      panel(456, 368, 142, 192, '#ffb03a', [[32, sh('DO NOT READ', 'DO NOT READ'), 11, '#9fb3c2'],
        [60, sh('a quiet wall', 'a quiet wall'), 12, '#ffb03a'], [82, 'as an old', 12, '#ffb03a'], [104, 'infarct', 12, '#ffb03a'],
        [140, sh('The artery', 'The artery'), 12], [162, 'is still', 12], [182, 'nearly shut', 12, '#ff7a6a']]);
    } else if (n === 3) {                                   // ---- the T wave turns over
      v3(24, 120, 172, 150, 'up', sh('During the pain', 'During the pain'));
      v3(218, 120, 172, 150, 'A', sh('Type A: up, then down', 'Type A'));
      v3(412, 120, 172, 150, 'B', sh('Type B: deep, even', 'Type B'));
      { const X = 34, Y = 330, W = 548;                                                    // when each of these happens
        c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(X, Y + 40); c.lineTo(X + W, Y + 40); c.stroke();
        const mark = (u, lab, sub, col) => { const x = X + u * W;
          c.fillStyle = col; c.beginPath(); c.arc(x, Y + 40, 9, 0, T); c.fill();
          c.strokeStyle = '#131820'; c.lineWidth = 2; c.stroke();
          G.text(x, Y + 18, lab, {fs: 12, col: col, raw: 1}); G.taken(x - 70, Y + 4, 140, 22);
          G.text(x, Y + 74, sub, {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(x - 70, Y + 60, 140, 22); };
        mark(.02, sh('the pain stops', 'pain stops'), '', '#9fb3c2');
        mark(.3, sh('it turns over', 'turns over'), sh('30 min to 5 hours', '30 min to 5 h'), '#ffb03a');
        mark(.62, sh('deepest', 'deepest'), sh('1 to 5 days', '1 to 5 days'), '#8fb8ff');
        mark(.96, sh('gone', 'gone'), sh('21 to 95 days', '21 to 95 days'), '#5fe08a'); }
      panel(24, 438, 270, 134, '#5fe08a', [[32, sh('WHAT IS NOT THERE', 'NOT THERE'), 12, '#9fb3c2'],
        [62, sh('No Q waves, R waves still tall', 'No Q waves, tall R'), 13, '#5fe08a'],
        [88, sh('Little or no ST elevation', 'Little or no elevation'), 13, '#5fe08a'],
        [114, sh('The muscle is not dead', 'The muscle is not dead'), 13, '#cfdbe4']]);
      panel(314, 438, 270, 134, '#ffb03a', [[32, sh('BOTH FORMS, ONE MEANING', 'ONE MEANING'), 12, '#9fb3c2'],
        [62, sh('Type A is simply seen earlier', 'Type A comes earlier'), 13, '#ffb03a'],
        [92, sh('Same artery, same plan', 'Same artery, same plan'), 14, '#ffb03a']]);
    } else if (n === 4) {                                   // ---- do not put her on a treadmill
      { const X = 30, Y = 120, W = 250, H = 244;                                           // what effort asks for
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 28, sh('WHAT THE WALL ASKS FOR', 'WHAT IT ASKS FOR'), {fs: 12, col: '#9fb3c2', raw: 1});
        const bars = [[sh('at rest', 'rest'), 1, '#5fe08a'], [sh('walking', 'walk'), 2.4, '#ffb03a'], [sh('fast', 'fast'), 3.8, '#ff7a6a']];
        for (let i = 0; i < 3; i++) { const [lab, v, col] = bars[i], x = X + 32 + i * 68, h = v / 4 * 122;
          c.fillStyle = G.rgba(col, .8); c.beginPath(); c.roundRect(x, Y + 172 - h, 40, h, 6); c.fill();
          G.text(x + 20, Y + 196, lab, {fs: 11, col: '#9fb3c2', raw: 1}); G.taken(x - 12, Y + 182, 64, 22); }
        const cap = Y + 172 - 1 / 4 * 122;
        c.strokeStyle = '#ff3a34'; c.lineWidth = 2.6; c.setLineDash([7, 5]);
        c.beginPath(); c.moveTo(X + 16, cap); c.lineTo(X + W - 16, cap); c.stroke(); c.setLineDash([]);
        G.text(X + W / 2, Y + 228, sh('all the gap can ever give', 'all the gap can give'), {fs: 12, col: '#ff3a34', raw: 1});
        G.taken(X + 8, Y + 214, W - 16, 24); }
      { const X = 306, Y = 120, W = 292, H = 230, u = (since % 8) / 8, shut = u > .45;      // two minutes in
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, H, 12); c.fill();
        c.strokeStyle = 'rgba(255,122,106,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 6, Y - 6, W + 12, H + 12);
        G.text(X + W / 2, Y + 28, sh('TWO MINUTES ON THE TREADMILL', 'TWO MINUTES IN'), {fs: 12, col: '#9fb3c2', raw: 1});
        c.fillStyle = '#263442'; c.beginPath(); c.roundRect(X + 20, Y + 146, 146, 18, 8); c.fill();   // the deck
        c.save(); c.beginPath(); c.roundRect(X + 22, Y + 148, 142, 14, 6); c.clip();                  // the belt, running
        c.fillStyle = '#16202a'; c.fillRect(X + 22, Y + 148, 142, 14);
        c.strokeStyle = 'rgba(159,179,194,.45)'; c.lineWidth = 2;
        for (let k = 0; k < 14; k++) { const bx = X + 22 + ((k * 12 - G.t * 70) % 160 + 160) % 160;
          c.beginPath(); c.moveTo(bx, Y + 148); c.lineTo(bx - 6, Y + 162); c.stroke(); } c.restore();
        c.fillStyle = '#1b2733'; c.beginPath(); c.roundRect(X + 24, Y + 164, 12, 10, 3); c.fill();
        c.beginPath(); c.roundRect(X + 150, Y + 164, 12, 10, 3); c.fill();
        c.strokeStyle = '#6d8296'; c.lineWidth = 4; c.lineCap = 'round';                              // the frame and the rail
        c.beginPath(); c.moveTo(X + 162, Y + 150); c.lineTo(X + 172, Y + 62); c.stroke();
        c.beginPath(); c.moveTo(X + 168, Y + 104); c.lineTo(X + 126, Y + 100); c.stroke();
        c.fillStyle = '#0e1620'; c.beginPath(); c.roundRect(X + 152, Y + 36, 42, 28, 5); c.fill();    // the console
        c.strokeStyle = '#8fb8ff'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#5fe08a'; c.beginPath(); c.roundRect(X + 158, Y + 44, 10 + (since % 8) * 3, 5, 2); c.fill();
        { const b = Math.sin(G.t * 6) * 7, p = X + 72;                                      // a person on it
          c.fillStyle = '#e0b098'; c.beginPath(); c.arc(p + 4, Y + 74, 11, 0, T); c.fill();
          c.fillStyle = '#3a2a24'; c.beginPath(); c.arc(p + 2, Y + 69, 11, Math.PI * 1.05, Math.PI * 2.1); c.fill();
          c.strokeStyle = '#8fb8ff'; c.lineWidth = 11; c.lineCap = 'round';
          c.beginPath(); c.moveTo(p + 2, Y + 88); c.lineTo(p, Y + 116); c.stroke();
          c.strokeStyle = '#cfdbe4'; c.lineWidth = 6;
          c.beginPath(); c.moveTo(p, Y + 116); c.lineTo(p - 14 + b, Y + 134); c.lineTo(p - 18 + b, Y + 148); c.stroke();
          c.beginPath(); c.moveTo(p, Y + 116); c.lineTo(p + 14 - b, Y + 134); c.lineTo(p + 18 - b, Y + 148); c.stroke();
          c.strokeStyle = '#8fb8ff'; c.lineWidth = 5;
          c.beginPath(); c.moveTo(p + 2, Y + 94); c.lineTo(p + 18 + b, Y + 104); c.stroke();
          c.beginPath(); c.moveTo(p + 2, Y + 94); c.lineTo(p - 12 - b, Y + 108); c.stroke(); }
        c.fillStyle = shut ? '#ff3a34' : '#ffb03a'; c.beginPath(); c.arc(X + 212, Y + 86, 15, 0, T); c.fill();
        G.text(X + 212, Y + 92, shut ? '!' : '2', {fs: 15, col: '#07120c', raw: 1});
        G.text(X + 212, Y + 124, shut ? sh('it closes again', 'it closes') : sh('minutes in', 'minutes in'),
          {fs: 12, col: shut ? '#ff3a34' : '#9fb3c2', raw: 1}); G.taken(X + 146, Y + 110, 134, 22);
        c.strokeStyle = shut ? '#ff3a34' : '#5fe08a'; c.lineWidth = 2.6; c.beginPath();     // and V3 lifts off the floor
        for (let i = 0; i <= 60; i++) { const q = i / 60, d = q * .56 - .1, g = (dd, cc, ss) => Math.exp(-((dd - cc) * (dd - cc)) / (2 * ss * ss));
          let v = g(d, 0, .011) - .2 * g(d, .03, .011) + (shut ? .5 : -.4) * g(d, .26, .044) + (shut ? .5 * Math.max(0, Math.min(1, (d - .03) / .03)) * Math.max(0, Math.min(1, (.34 - d) / .04)) : 0);
          c.lineTo(X + 180 + q * 96, Y + 200 - v * 36); } c.stroke();
        G.text(X + 228, Y + 218, 'V3', {fs: 12, col: '#9fb3c2', raw: 1}); }
      panel(30, 386, 250, 178, '#5fe08a', [[34, sh('SO THE ORDER IS REVERSED', 'THE ORDER REVERSES'), 12, '#9fb3c2'],
        [70, sh('The angiogram comes', 'The angiogram'), 13, '#5fe08a'], [94, 'first', 13, '#5fe08a'],
        [130, sh('AND NO STRESS TEST', 'NO STRESS TEST'), 14, '#ff3a34'], [158, sh('not now, not later today', 'not now, not later'), 12]]);
      panel(306, 386, 292, 178, '#ff3a34', [[34, sh('THE TRAP TO KNOW BY HEART', 'THE TRAP'), 12, '#9fb3c2'],
        [68, sh('Her pain comes back and those', 'Pain back, and those'), 13, '#ffb03a'],
        [92, sh('deep T waves stand UP again', 'deep T waves stand UP'), 13, '#ffb03a'],
        [128, sh('That is not improvement', 'That is not improvement'), 14, '#ff3a34'],
        [156, sh('That is the artery closing', 'The artery is closing'), 14, '#ff3a34']]);
    } else {                                                // ---- five percent becomes a hundred
      const wire = cl((since - .4) / 1.2), bal = cl((since - 1.8) / 1.1), st = cl((since - 3) / 1.6),
        N = 8, PT = []; for (let i = 0; i < N; i++) PT.push([124 + i * 5 + Math.sin(i * .5) * 9, 126 + i * 46]);
      const nf = i => Math.exp(-((i - 1.7) * (i - 1.7)) / .9), base = 24, wallT = 15,
        lum = i => base * (1 - nf(i) * (1 - (.05 + .95 * Math.max(st, bal * .75)))),
        band = (rad, fill, strk) => { c.beginPath();
          for (let i = 0; i < N; i++) c.lineTo(PT[i][0] - rad(i), PT[i][1]);
          for (let i = N - 1; i >= 0; i--) c.lineTo(PT[i][0] + rad(i), PT[i][1]);
          c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
          if (strk) { c.strokeStyle = strk; c.lineWidth = 3; c.stroke(); } };
      band(() => base + wallT, '#c06a70', '#e0989c');                                              // the artery wall
      band(i => lum(i) + nf(i) * (base + wallT - 3 - lum(i)), LDL);                                // the lump, pressed into the wall
      band(i => lum(i), '#7a0e18');                                                                // what is open
      if (st < .99) { c.strokeStyle = '#cfdbe4'; c.lineWidth = 3; c.lineCap = 'round';             // the wire goes through first
        const e = G.along(PT, .08 + wire * .86);
        c.beginPath(); c.moveTo(PT[0][0], PT[0][1] - 14); c.lineTo(e[0], e[1]); c.stroke();
        c.fillStyle = '#cfdbe4'; c.beginPath(); c.arc(e[0], e[1], 4, 0, T); c.fill(); }
      { const r = (8 + bal * 26) * (1 - st); if (r > 2) { const p = G.along(PT, .22);               // then the balloon
          c.fillStyle = 'rgba(180,214,255,.42)'; c.strokeStyle = '#8fb8ff'; c.lineWidth = 2;
          c.beginPath(); c.ellipse(p[0], p[1], r, 52, .08, 0, T); c.fill(); c.stroke(); } }
      if (st > 0) { c.strokeStyle = G.rgba('#dfe6ee', .9); c.lineWidth = 2.2;                      // then the stent holds it open
        for (let k = 0; k < 9; k++) { const u0 = .05 + k * .035, a = G.along(PT, u0), b = G.along(PT, u0 + .035), r = base * .92 * st;
          c.beginPath(); c.moveTo(a[0] - r, a[1]); c.lineTo(b[0] + r, b[1]); c.stroke();
          c.beginPath(); c.moveTo(a[0] + r, a[1]); c.lineTo(b[0] - r, b[1]); c.stroke(); } }
      for (let i = 0; i < 8; i++) { const u = ((G.t * (st > .5 ? .24 : .05) + i / 8) % 1);
        if (st > .5 || u < .14) { const p = G.along(PT, u); G.rbc(p[0], p[1], st > .5 ? 11 : 5, i, '#8e1a22', .9); } }
      { const X = 26, Y = 452, W = 252;                                                            // from a pinhole to the whole channel
        c.fillStyle = 'rgba(8,14,20,.9)'; c.beginPath(); c.roundRect(X, Y, W, 130, 12); c.fill();
        c.strokeStyle = 'rgba(95,224,138,.5)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 6, Y - 6, W + 12, 142);
        G.text(X + W / 2, Y + 26, sh('THE OPENING, TO SCALE', 'THE OPENING'), {fs: 12, col: '#9fb3c2', raw: 1});
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 2; c.beginPath(); c.arc(X + 58, Y + 74, 26, 0, T); c.stroke();
        c.fillStyle = '#ff7a6a'; c.beginPath(); c.arc(X + 58, Y + 74, 1.6, 0, T); c.fill();
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 2; c.beginPath(); c.arc(X + 192, Y + 74, 26, 0, T); c.stroke();
        c.fillStyle = G.rgba('#5fe08a', .7); c.beginPath(); c.arc(X + 192, Y + 74, 23 * st, 0, T); c.fill();
        G.arrow(X + 96, Y + 74, X + 152, Y + 74, '#5fe08a', 5, .9);
        G.text(X + 58, Y + 116, sh('1 in 400', '1 in 400'), {fs: 12, col: '#ff7a6a', raw: 1});
        G.text(X + 192, Y + 116, sh('nearly all of it', 'nearly all'), {fs: 12, col: '#5fe08a', raw: 1}); }
      panel(300, 130, 298, 150, '#9fb3c2', [[34, sh('WHAT DOES NOT CHANGE TODAY', 'NOT CHANGED TODAY'), 12, '#9fb3c2'],
        [68, sh('76 a minute, 134/80 before', '76, 134/80 before'), 14], [94, sh('76 a minute, 134/80 after', '76, 134/80 after'), 14],
        [126, sh('Nothing she feels tells you it was worth doing', 'Nothing she feels tells you'), 12, '#ffb03a']]);
      panel(300, 318, 298, 110, '#5fe08a', [[34, sh('WHAT DOES CHANGE', 'WHAT CHANGES'), 12, '#9fb3c2'],
        [72, sh('The anterior infarct that was coming', 'The infarct that was coming'), 14, '#5fe08a'],
        [96, sh('does not come', 'does not come'), 14, '#5fe08a']]);
      panel(300, 466, 298, 110, '#8fb8ff', [[32, sh('AND ON THE TRACING', 'ON THE TRACING'), 12, '#9fb3c2'],
        [64, sh('The deep T waves stay turned over', 'The T waves stay over'), 13, '#8fb8ff'],
        [90, sh('for days to weeks: that is not failure', 'for weeks: not failure'), 13, '#8fb8ff']]);
      LB(G.along(PT, .2)[0], G.along(PT, .2)[1], st > .5 ? sh('Held open, nearly the full width', 'Held open') : sh('95% shut, near the start', '95% shut, at the start'),
        300, 92, {fs: 13, col: st > .5 ? '#5fe08a' : '#ffb03a'});
    }
    // ---------------------------------------------------------------- the strip
    { const per = 60 / 76, beats = [], tw = [1, -.5, -1.5, -1.7, -1.7, -1.5][n], stv = [.22, .04, 0, 0, 0, 0][n];
      for (let k = 0; k < 12; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, tw, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V2, 76/min', 'EKG V2, 76/min', 'EKG V2, 76/min', 'EKG V2, 76/min', 'EKG V2, 76/min', 'EKG V2, 76/min'][n] : ['EKG (V2): last night, during the pain', 'EKG (V2): pain gone, the T just turning',
        'EKG (V2): deep T waves, 76 a minute', 'EKG (V2): type B, deep and even', 'EKG (V2): hers now, 76 a minute',
        'EKG (V2): still turned over after the stent'][n]); }
    const rows = n === 0 ? [['Cracked cap near the start of the artery', '#cfdbe4'], ['A clot closes it for about 30 minutes', '#ff7a6a'],
        ['The whole front wall goes pale', PALE], ['Front wall, septum and tip are all beyond it', '#ffb03a']]
      : n === 1 ? [['Her own blood eats a channel through the clot', '#5fe08a'], ['About 5% of the width: 1 in 400 of the area', '#ffb03a'],
        ['Enough for a heart at rest, and no more', '#ffb03a'], ['Troponin I 0.08 then 0.21: a few cells died', '#cfdbe4']]
      : n === 2 ? [['The cells are alive, swollen, pulling weakly', '#8fb8ff'], ['Stunned: back to normal in 4 to 28 days', '#5fe08a'],
        ['EF about 51% now, about 71% once it recovers', '#5fe08a'], ['A quiet wall here is not a dead wall', '#ffb03a']]
      : n === 3 ? [['Type A: up then down. Type B: deep and even', '#ffb03a'], ['It turns over 30 minutes to 5 hours after the pain', '#cfdbe4'],
        ['Deepest within 1 to 5 days', '#8fb8ff'], ['Gone only after 21 to 95 days', '#5fe08a']]
      : n === 4 ? [['Effort asks three or four times the flow', '#ff7a6a'], ['The gap is already giving everything it has', '#ff7a6a'],
        ['About two minutes in, it closes again', '#ff3a34'], ['Pain back and the T waves upright means closing', '#ff3a34']]
      : [['Wire, balloon, stent: 1 in 400 back to all of it', '#5fe08a'], ['76 a minute and 134/80, before and after', '#cfdbe4'],
        ['Nothing she feels tells you it was worth doing', '#ffb03a'], ['The T waves stay turned over for weeks', '#8fb8ff']];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

S.push({id: 'lowstart', sim: 'heart', lv: 'Organ', title: 'The line starts low and climbs: a blocked artery in disguise',
  zin: 'myo-ap', zout: 'organ',
  kw: /de ?winter|upsloping ST depression|tall symmetric T|STEMI equivalent|AIVR|idioventricular/i,
  src: [['The pattern itself: J point down, upsloping, into tall symmetric T waves (NEJM 2008)', P('18987380')],
    ['35 of 1,890 opened LAD arteries, 2%: younger, more often male, more often high cholesterol (Heart 2009)', P('19620137')],
    ['11 of 5,588 ambulance tracings: every one a proximal LAD, 3 dead in the first week (J Electrocardiol 2019)', P('30476631')],
    ['AIVR in 42% during primary PCI, and what it does and does not mean (Am J Cardiol 2009)', P('19962468')],
    ['How high potassium changes the tracing (Am J Emerg Med 2000)', P('11043630')],
  ],
  steps: [{t: 'A cap gives way on the stairs', d: '<b>What you see:</b> the artery down the front of his heart, cut open lengthwise. A lump of cholesterol sits under the lining with a thin lid over it. He is 46, a firefighter, carrying a hose up a stairwell, and his heart is running at <b>102</b> with a pressure of 122/76 behind every beat.<br><b>What gives way:</b> not the middle of the lid, but its shoulder, where it is thinnest and where the pull of each beat is greatest. Under it is a soft, greasy core that the blood was never meant to meet.<br><b>Why his lid was thin:</b> he smokes, his LDL is <b>188 mg/dL</b> and untreated, and the testosterone he buys for the gym has thickened his blood to a hematocrit of 54%, so it clots more easily and carries less well.<br><b>What happens in the next seconds:</b> platelets land on the exposed core, stick, and call more in.'},
    {t: 'The artery closes', d: '<b>What you see:</b> the clot has filled the artery near its start. The dye stops in a stump: <b>100% blocked, no flow at all past it</b>. The cut across shows why: the channel is not narrowed, it is gone.<br><b>What lives beyond that point:</b> the front wall, the wall between the two pumping chambers, and the tip. Together that is most of the muscle that does the work, which is why a block this high is the one to find first.<br><b>The clock:</b> his pain started <b>40 minutes ago</b> on the stairs. Muscle starts to die from the inner layer outward, the layer furthest from the artery and squeezed hardest with every beat, and the dying front moves outward hour by hour.<br><b>What his first blood test says:</b> troponin T 58 ng/L, barely up. It is too early for it to say anything useful, and waiting for the second one costs muscle.'},
    {t: 'The line sinks and climbs', d: '<b>What you see:</b> his V3, large. After the QRS the line does not come back to where it started: it begins about <b>2 mm below</b> it and then <b>climbs steadily, with no flat part</b>, into a tall, broad T wave with two matching sides.<br><b>And in aVR:</b> the line sits about 1 mm <b>above</b> the baseline, the mirror of everything the chest leads are showing.<br><b>What is not there, and this is the trap:</b> <b>no raised line in V1 to V6</b>. Nothing here meets the usual rule for calling a heart attack, so the tracing can be read as "only some ST depression" and sent for a bed and a second troponin.<br><b>How often:</b> 35 of 1,890 people whose LAD was opened, about <b>2%</b>. They were younger, more often men, and more often had high cholesterol. He is all three. In the one ambulance series the pattern turned up on 11 of 5,588 tracings: every one of the eleven had a blocked artery high in the LAD, and three of them were dead within a week.'},
    {t: 'Two tall waves that mean different things', d: '<b>What you see:</b> his tracing beside the other one that shows tall T waves, <b>high potassium</b>. They are told apart by their shape, not their height.<br><b>His:</b> broad, with a wide base and rounded top, both sides alike, and the line before it <b>starts below the baseline and climbs into it</b>. The P wave is normal, the QRS is narrow.<br><b>High potassium:</b> narrow and pointed, like a tent, with a <b>narrow base</b>; the line before it sits <b>at</b> the baseline; the P wave flattens or disappears, and the QRS widens. It shows in many leads at once, not just across the front.<br><b>What to do with the doubt:</b> send the potassium, and do not wait for it. His is 4.3. The cath lab is already being called, because the cost of being wrong in each direction is not the same.'},
    {t: 'Open, and then the wide beats', d: '<b>What you see:</b> a wire through the clot, a balloon, a stent, and the artery open again. Within a minute the monitor changes: wide beats at <b>78</b>, and no P wave in front of them.<br><b>Where they come from:</b> muscle in the front wall that has just been fed again is irritable, and one patch of it starts firing on its own, a little faster than his sinus node (which is running at about 68). The faster of the two drives the heart, so the patch wins. That is an accelerated idioventricular rhythm.<br><b>His sinus node has not stopped.</b> Look for its P waves marching at their own rate, in and out of the wide beats.<br><b>What not to do:</b> <b>do not shock it, and do not suppress it</b>. It is not VT, he has a pulse and a pressure of 116/72, and it usually stops by itself within minutes. It happens in about 42 of every 100 people during primary PCI, so you will meet it often. It is a sign that blood has reached the muscle again, but it is not proof that the artery is well open.'},
    {t: 'The atria lose their turn', d: '<b>What you see:</b> why the numbers dip while the wide rhythm runs. A beat that starts in the ventricle does not wait for the atrium. The atrium squeezes too late, or against a valve that has already shut, so its contents go back up the neck veins instead of into the ventricle.<br><b>What that costs:</b> the last portion of filling, normally about a tenth to a fifth of it. The ventricle starts each beat less full, so less leaves it: about <b>70 mL</b> a beat instead of 78, and a cardiac index of <b>2.3</b> instead of 2.7.<br><b>Then it ends by itself:</b> the sinus node speeds up a little, retakes the lead at <b>82</b>, the P wave comes back in front of every beat, and the last portion with it. <b>118/72</b>, index <b>2.7</b>.<br><b>And his own starting point:</b> he is a big man, 6 ft 1 in and 238 lb, with a body surface of 2.36 m². An index of 2.4 in him meant 5.7 L a minute, and 55 mL a beat at 102. The same index means more liters in him than in a small woman: always read the index, not the liters.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; } const since = G.t - D.at, n = G.step,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u,
      sh = (a, b) => G.narrow ? b : a, LDL = '#ffd76a', CLOT = '#c0c8d4', g1 = '#5fe08a', am = '#ffb03a', rd = '#ff7a6a', wt = '#cfdbe4';
    G.bg('#131820', '#05060a');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const panel = (x, y, w, h, col, rows) => { if (G.clean) return;   // on a narrow stage the words under the picture say this, and a box here would be 6 px high
      c.fillStyle = 'rgba(8,14,20,.92)';
      c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
      c.strokeStyle = G.rgba(col, .55); c.lineWidth = 1.5; c.stroke(); G.taken(x - 6, y - 6, w + 12, h + 12);
      for (const r of rows) G.text(x + w / 2, y + r[0], r[1], {fs: r[2] || 13, col: r[3] || wt, raw: 1}); };
    // one beat on real paper: every height is in millimeters, so the teaching marks can be measured off it
    const vbeat = (x, y, w, h, kind, nm, col) => {
      const mm = h / 24, base = y + h * .64, gs = (d, cc, ss) => Math.exp(-((d - cc) * (d - cc)) / (2 * ss * ss)),
        k = kind === 'k' ? 1.7 : 1, d0 = -.24, d1 = .44;
      c.fillStyle = 'rgba(4,10,12,.94)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip();
      c.strokeStyle = 'rgba(95,224,138,.1)'; c.lineWidth = 1;                                   // the paper
      for (let i = -18; i <= 18; i++) { c.beginPath(); c.moveTo(x, base - i * mm); c.lineTo(x + w, base - i * mm); c.stroke(); }
      for (let i = 0; i * .04 < d1 - d0; i++) { const px = x + (i * .04) / (d1 - d0) * w; c.beginPath(); c.moveTo(px, y); c.lineTo(px, y + h); c.stroke(); }
      c.strokeStyle = 'rgba(95,224,138,.26)'; c.lineWidth = 1.4;
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x, base - i * 5 * mm); c.lineTo(x + w, base - i * 5 * mm); c.stroke(); }
      c.strokeStyle = 'rgba(159,179,194,.55)'; c.lineWidth = 1; c.setLineDash([5, 5]);           // where the line should sit
      c.beginPath(); c.moveTo(x, base); c.lineTo(x + w, base); c.stroke(); c.setLineDash([]);
      c.strokeStyle = col; c.lineWidth = 2.8; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 160; i++) { const q = i / 160, d = d0 + q * (d1 - d0);
        let v = (kind === 'k' ? .3 : 1.5) * gs(d, -.17, .024 * (kind === 'k' ? 1.6 : 1))          // P wave
          - 1 * gs(d, -.028 * k, .008 * k) + (kind === 'k' ? 8 : 11) * gs(d, 0, .011 * k) - 3 * gs(d, .03 * k, .011 * k);
        if (kind === 'dw') v += -2 * Math.max(0, 1 - Math.max(0, d - .045) / .13) * (d > .035 ? 1 : 0) + 9 * gs(d, .28, .055);
        else if (kind === 'k') v += 9 * gs(d, .25, .022);
        else v += 3.5 * gs(d, .26, .042);
        c.lineTo(x + q * w, base - v * mm); } c.stroke(); c.restore();
      if (nm) { G.text(x + w / 2, y + 18, nm, {fs: 12, col: col, raw: 1}); G.taken(x + 4, y + 4, w - 8, 20); }
      return {mm, base}; };

    if (n === 0) {                                          // ---- a cap gives way on the stairs
      const crack = cl((since - 2.4) / 1.4), X = 20, Y = 112, W = 578, H = 186;
      c.fillStyle = '#5e2a30'; c.beginPath(); c.roundRect(X, Y, W, H, 34); c.fill();
      c.save(); c.beginPath(); c.roundRect(X + 10, Y + 12, W - 20, H - 24, 26); c.clip();
      c.fillStyle = '#7a0e18'; c.fillRect(X + 10, Y + 12, W - 20, H - 24);
      c.fillStyle = LDL; c.beginPath();                                                          // the greasy core
      c.moveTo(150, Y + H - 12); c.bezierCurveTo(196, Y + 62, 386, Y + 58, 434, Y + H - 12); c.closePath(); c.fill();
      c.fillStyle = 'rgba(120,96,40,.6)';
      for (let i = 0; i < 16; i++) { c.save(); c.translate(180 + hash(i) * 228, Y + 96 + hash(i + 4) * 64); c.rotate(hash(i + 8) * 3);
        c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-11, -1.6, 22, 3.2); c.restore(); }      // crystals of cholesterol
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(60,40,20,.75)';                           // cells that ate the fat
        c.beginPath(); c.arc(176 + hash(i + 2) * 240, Y + 112 + hash(i + 7) * 52, 10, 0, T); c.fill();
        c.fillStyle = 'rgba(180,150,90,.5)'; c.beginPath(); c.arc(176 + hash(i + 2) * 240, Y + 112 + hash(i + 7) * 52, 4, 0, T); c.fill(); }
      c.strokeStyle = '#f0d8c8'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();             // the lid
      c.moveTo(150, Y + H - 12); c.bezierCurveTo(196, Y + 62, 386, Y + 58, 434, Y + H - 12); c.stroke();
      if (crack > 0) { c.save(); c.globalCompositeOperation = 'destination-out';                  // it gives way at the shoulder
        c.beginPath(); c.moveTo(186, Y + 92); c.lineTo(186 + crack * 22, Y + 52); c.lineTo(206 + crack * 26, Y + 96); c.closePath(); c.fill(); c.restore();
        for (let i = 0; i < 10; i++) { const u = cl((crack - i * .06) * 2); if (u <= 0) continue;  // platelets land on it
          c.fillStyle = G.rgba('#e6d2a8', .9); c.beginPath();
          c.arc(lp(120 + hash(i) * 300, 196 + hash(i) * 34, u), lp(Y + 30, Y + 78 + hash(i + 3) * 18, u), 5.5, 0, T); c.fill(); } }
      for (let i = 0; i < 7; i++) { const u = ((G.t * .3 + i / 7) % 1); G.rbc(lp(X + 16, X + W - 16, u), Y + 44 + hash(i) * 18, 10, i, '#8e1a22', .92); }
      c.restore();
      c.strokeStyle = '#c06a70'; c.lineWidth = 5; c.beginPath(); c.roundRect(X + 6, Y + 8, W - 12, H - 16, 30); c.stroke();
      { const px = 96, py = 370;                                                                  // a firefighter on a stairwell
        c.fillStyle = '#1d2733';
        for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(20 + i * 22, 498 - i * 30, 92, 12, 3); c.fill(); }
        c.fillStyle = '#2a3744'; for (let i = 0; i < 5; i++) c.fillRect(20 + i * 22, 510 - i * 30, 22, 18);
        const b = Math.sin(G.t * 3.2) * 5;
        c.fillStyle = '#e0b098'; c.beginPath(); c.arc(px + 6, py + 24, 12, 0, T); c.fill();
        c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(px + 4, py + 18, 14, Math.PI * 1.02, Math.PI * 2.08); c.fill();
        c.strokeStyle = '#d8902c'; c.lineWidth = 15; c.lineCap = 'round';
        c.beginPath(); c.moveTo(px + 4, py + 38); c.lineTo(px, py + 72); c.stroke();
        c.strokeStyle = '#3c4a58'; c.lineWidth = 8;
        c.beginPath(); c.moveTo(px, py + 72); c.lineTo(px - 16 + b, py + 96); c.lineTo(px - 20 + b, py + 118); c.stroke();
        c.beginPath(); c.moveTo(px, py + 72); c.lineTo(px + 16 - b, py + 92); c.lineTo(px + 22 - b, py + 116); c.stroke();
        c.strokeStyle = '#d8902c'; c.lineWidth = 7;
        c.beginPath(); c.moveTo(px + 4, py + 46); c.lineTo(px + 26 + b, py + 60); c.stroke();
        c.strokeStyle = '#9fb3c2'; c.lineWidth = 9; c.lineCap = 'round';                           // the hose over his shoulder
        c.beginPath(); c.moveTo(px - 18, py + 44); c.bezierCurveTo(px + 40, py + 30, px + 60, py + 96, px + 18, py + 116); c.stroke();
        for (let i = 0; i < 3; i++) { c.fillStyle = G.rgba('#8fb8ff', .6 - i * .16);               // sweat
          c.beginPath(); c.ellipse(px + 20, py + 16 + ((G.t * 30 + i * 22) % 56), 2.4, 5, 0, 0, T); c.fill(); } }
      panel(240, 330, 176, 236, rd, [[32, sh('WHAT THE STAIRS ASKED', 'THE STAIRS ASKED'), 12, '#9fb3c2'],
        [66, '102 a minute', 15, rd], [94, '122 / 76', 15, rd], [130, sh('Every beat pulls', 'Every beat pulls'), 12],
        [152, sh('hardest on the shoulder', 'hardest on the'), 12], [174, sh('of the lid, not its middle', 'shoulder of the lid'), 12],
        [206, sh('and that is where it tears', 'and that is where it tears'), 12, am]]);
      panel(430, 330, 168, 236, am, [[32, sh('WHAT HE BROUGHT TO IT', 'WHAT HE BROUGHT'), 12, '#9fb3c2'],
        [64, 'Smoker', 13], [88, 'LDL 188 mg/dL,', 13, am], [110, 'never treated', 13, am],
        [142, sh('Testosterone from', 'Testosterone'), 12], [164, sh('the internet', 'bought online'), 12],
        [192, sh('Hematocrit 54%:', 'Hematocrit 54%:'), 12, rd], [214, sh('thick blood, clots easily', 'it clots easily'), 12, rd]]);
      LB(196, 196, sh('A thin lid over a soft core', 'A thin lid, a soft core'), 300, 90, {fs: 14, col: LDL});
    } else if (n === 1) {                                   // ---- the artery closes
      const bt = ((G.t * 102 / 60) % 1) < .28 ? 1 : 0, dead = cl((since - 1) / 2.6),
        GRV = [[196, 260], [220, 338], [240, 416], [256, 490]],
        body = () => { c.beginPath(); c.moveTo(114, 266);
          c.bezierCurveTo(84, 390, 162, 500, 248, 522);
          c.bezierCurveTo(316, 486, 336, 390, 320, 294);
          c.bezierCurveTo(302, 244, 156, 240, 114, 266); c.closePath(); };
      c.fillStyle = '#b8505a'; c.beginPath(); c.ellipse(174, 200, 46, 28, -.55, 0, T); c.fill();
      c.fillStyle = '#c2737c'; c.beginPath(); c.ellipse(258, 190, 32, 26, .4, 0, T); c.fill();
      c.fillStyle = G.mix('#7a1c28', '#8e2834', bt);
      c.beginPath(); c.ellipse(118, 252, 30, 22, -.3, 0, T); c.fill();
      c.beginPath(); c.ellipse(298, 250, 26, 19, .3, 0, T); c.fill();
      c.fillStyle = G.mix('#9c2a36', '#b6444e', bt); body(); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.42)'; c.lineWidth = 3; c.stroke();
      c.save(); body(); c.clip();
      const terr = () => { c.beginPath(); c.moveTo(192, 240);
        c.bezierCurveTo(220, 330, 238, 422, 254, 522); c.lineTo(302, 538);
        c.bezierCurveTo(352, 462, 360, 338, 344, 236); c.closePath(); };
      c.fillStyle = G.rgba('#6b5560', dead * .34); c.lineWidth = 22; c.strokeStyle = G.rgba('#6b5560', dead * .34);
      terr(); c.fill(); c.stroke(); c.fillStyle = G.rgba('#6b5560', dead * .6); terr(); c.fill();
      c.strokeStyle = 'rgba(26,12,16,.2)'; c.lineWidth = 2.6;
      for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(108 + i * 5, 272 + i * 19);
        c.quadraticCurveTo(228, 368 + i * 13, 330 - i * 5, 286 + i * 19); c.stroke(); }
      c.restore();
      G.duct([[190, 234]].concat(GRV), 9.5, {wall: '#c06a70', lum: '#7a0e18', wt: 2.4});
      G.duct([[224, 350], [272, 370], [302, 416]], 6, {wall: '#b86068', lum: '#5e1018', wt: 2});
      for (let i = 0; i < 3; i++) { const p = G.along(GRV, .22 + i * .22);
        G.duct([[p[0], p[1]], [p[0] - 20, p[1] + 11]], 3.4, {wall: '#b86068', lum: '#5e1018', wt: 1.5}); }
      { c.fillStyle = G.rgba(CLOT, .96); c.beginPath(); c.ellipse(203, 276, 11, 19, .28, 0, T); c.fill();   // the stump
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.5)' : 'rgba(120,136,152,.85)';
          c.beginPath(); c.arc(196 + hash(i) * 14, 262 + hash(i + 3) * 28, 3.4, 0, T); c.fill(); }
        for (let i = 0; i < 4; i++) { const u = .01 + i * .022, p = G.along([[190, 234]].concat(GRV), u);   // the dye stops here
          G.rbc(p[0] - 2, p[1] - 12 - i * 3, 9, i, '#8e1a22', .9); } }
      { const cx = 466, cy = 178; G.artery(cx, cy, 58, .1, {seed: 5, cells: 0});                  // the same artery, cut across
        c.fillStyle = G.rgba(CLOT, .95); c.beginPath(); c.arc(cx, cy, 33, 0, T); c.fill();
        for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.45)' : 'rgba(120,136,152,.8)';
          c.beginPath(); c.arc(cx - 26 + hash(i) * 52, cy - 26 + hash(i + 4) * 52, 5, 0, T); c.fill(); }
        G.text(cx, cy + 86, sh('Not narrowed: gone', 'Not narrowed: gone'), {fs: 13, col: CLOT, raw: 1});
        G.taken(cx - 90, cy + 72, 180, 22); }
      panel(382, 290, 216, 136, rd, [[32, sh('WHAT LIVES BEYOND IT', 'BEYOND THE BLOCK'), 12, '#9fb3c2'],
        [64, sh('The front wall, the wall', 'The front wall,'), 13], [88, sh('between the chambers,', 'the septum,'), 13],
        [112, sh('and the tip', 'and the tip'), 13, am]]);
      panel(382, 440, 216, 130, am, [[32, sh('THE CLOCK', 'THE CLOCK'), 12, '#9fb3c2'],
        [64, sh('40 minutes of pain', '40 minutes of pain'), 14, am],
        [92, sh('Troponin T 58 ng/L: too early', 'Troponin 58: too early'), 12],
        [116, sh('Waiting for the next one costs muscle', 'Waiting costs muscle'), 12, rd]]);
      LB(203, 276, sh('100% blocked, no flow past it', '100% blocked'), 300, 92, {fs: 14, col: CLOT});
      G.label2(260, 430, sh('Most of the pumping muscle is in here', 'Most of the muscle'), 90, 568, {fs: 13, col: '#b09aa4'});
    } else if (n === 2) {                                   // ---- the line sinks and climbs
      const NB = G.clean, BX = NB ? 14 : 20, BY = NB ? 96 : 112, BW = NB ? 586 : 352, BH = NB ? 276 : 250,
        B = vbeat(BX, BY, BW, BH, 'dw', null, am), mm = B.mm, base = B.base,
        jx = BX + .42 * BW, tx0 = BX + .66 * BW, tx1 = BX + .93 * BW;
      c.strokeStyle = rd; c.lineWidth = 2; c.setLineDash([4, 4]);                                  // the J point, 2 mm low
      c.beginPath(); c.moveTo(jx, base); c.lineTo(jx, base + 2 * mm); c.stroke(); c.setLineDash([]);
      c.fillStyle = rd; c.beginPath(); c.arc(jx, base + 2 * mm, 5, 0, T); c.fill();
      G.text(jx + 6, base + 2 * mm + 22, sh('2 mm below, at the J point', '2 mm below'), {fs: 12, col: rd, raw: 1, al: 'left'});
      G.taken(jx - 4, base + 2 * mm + 8, 210, 22);
      c.strokeStyle = g1; c.lineWidth = 2.4;                                                       // no flat part: it climbs
      G.arrow(jx + .04 * BW, base + 1.4 * mm, jx + .19 * BW, base - 4 * mm, g1, 4, .95);
      G.text(jx + .22 * BW, base - 5.6 * mm, sh('it climbs, with no flat part', 'it climbs, no flat part'), {fs: 12, col: g1, raw: 1, al: 'left'});
      G.taken(jx + .2 * BW, base - 6.8 * mm, 190, 22);
      c.strokeStyle = am; c.lineWidth = 1.6;                                                       // the T, tall and alike on both sides
      c.beginPath(); c.moveTo(tx0, base - 9 * mm); c.lineTo(tx1, base - 9 * mm); c.stroke();
      G.text(tx0 - 2, base - 10.8 * mm, sh('9 mm, both sides alike', '9 mm, both sides alike'), {fs: 12, col: am, raw: 1, al: 'left'});
      G.taken(tx0 - 8, base - 12 * mm, 160, 22);
      G.text(BX + BW / 2, BY + 18, 'HIS V3', {fs: 13, col: am, raw: 1}); G.taken(BX + BW / 2 - 46, BY + 4, 92, 22);
      { const X = NB ? 14 : 20, Y = NB ? 396 : 378, W = NB ? 586 : 352, bw = W / 6 - 5;             // the same in every chest lead
        G.text(X + W / 2, Y - 2, sh('AND THE SAME IN EVERY CHEST LEAD', 'THE SAME IN V1 TO V6'), {fs: 12, col: '#9fb3c2', raw: 1});
        G.taken(X, Y - 18, W, 22);
        for (let i = 0; i < 6; i++) { const bx = X + i * (bw + 5), by = Y + 10, bh = NB ? 150 : 92;
          c.fillStyle = 'rgba(4,10,12,.9)'; c.beginPath(); c.roundRect(bx, by, bw, bh, 6); c.fill();
          c.strokeStyle = 'rgba(255,176,58,.4)'; c.lineWidth = 1; c.stroke();
          const bb = by + bh * .68, m2 = bh / 27; c.strokeStyle = am; c.lineWidth = 2; c.beginPath();
          for (let q = 0; q <= 40; q++) { const d = -.12 + q / 40 * .52,
            gs = (dd, cc, ss) => Math.exp(-((dd - cc) * (dd - cc)) / (2 * ss * ss));
            let v = 11 * gs(d, 0, .011) - 3 * gs(d, .03, .011) - 2 * Math.max(0, 1 - Math.max(0, d - .045) / .13) * (d > .035 ? 1 : 0) + 9 * gs(d, .28, .055);
            c.lineTo(bx + 5 + q / 40 * (bw - 10), bb - v * m2); } c.stroke();
          G.text(bx + bw / 2, by + bh - 8, 'V' + (i + 1), {fs: 11, col: '#9fb3c2', raw: 1}); } }
      if (!G.clean) { const X = 392, Y = 112;                                                       // aVR, the mirror
        c.fillStyle = 'rgba(4,10,12,.9)'; c.beginPath(); c.roundRect(X, Y, 206, 152, 9); c.fill();
        c.strokeStyle = 'rgba(143,184,255,.5)'; c.lineWidth = 1.4; c.stroke(); G.taken(X - 6, Y - 6, 218, 164);
        G.text(X + 103, Y + 22, sh('aVR: THE MIRROR', 'aVR: THE MIRROR'), {fs: 12, col: '#9fb3c2', raw: 1});
        const bb = Y + 76, m2 = 6; c.lineWidth = 2.4;
        c.strokeStyle = 'rgba(159,179,194,.5)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X + 10, bb); c.lineTo(X + 196, bb); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#8fb8ff'; c.beginPath();
        for (let q = 0; q <= 60; q++) { const d = -.12 + q / 60 * .52,
          gs = (dd, cc, ss) => Math.exp(-((dd - cc) * (dd - cc)) / (2 * ss * ss));
          let v = -6 * gs(d, 0, .011) + 1 * Math.max(0, Math.min(1, (d - .04) / .03)) * Math.max(0, Math.min(1, (.34 - d) / .04)) - 2 * gs(d, .27, .05);
          c.lineTo(X + 12 + q / 60 * 182, bb - v * m2); } c.stroke();
        G.text(X + 103, Y + 136, sh('about 1 mm above the line', '1 mm above the line'), {fs: 12, col: '#8fb8ff', raw: 1}); }
      panel(392, 278, 206, 128, rd, [[30, sh('AND THIS IS THE TRAP', 'THE TRAP'), 12, '#9fb3c2'],
        [62, sh('No raised line anywhere', 'No raised line'), 13, rd], [86, sh('in V1 to V6', 'in V1 to V6'), 13, rd],
        [116, sh('So it meets no rule for a STEMI', 'It meets no STEMI rule'), 12, am]]);
      panel(392, 420, 206, 150, g1, [[30, sh('HOW OFTEN, AND IN WHOM', 'HOW OFTEN'), 12, '#9fb3c2'],
        [60, sh('35 of 1,890, about 2%', '35 of 1,890 (2%)'), 13], [86, sh('Younger, more often men,', 'Younger, men,'), 12],
        [108, sh('more often high cholesterol', 'high cholesterol'), 12], [136, sh('He is all three', 'He is all three'), 13, am]]);
    } else if (n === 3) {                                   // ---- two tall waves that mean different things
      if (G.clean) {                                                                                // on a narrow frame: no table, and twice the wave
        vbeat(14, 102, 586, 218, 'dw', sh('HIS: A BLOCKED ARTERY', 'HIS: BLOCKED ARTERY'), am);
        vbeat(14, 340, 586, 218, 'k', sh('HIGH POTASSIUM', 'HIGH POTASSIUM'), '#c08aff'); }
      else { vbeat(20, 118, 282, 216, 'dw', 'HIS: A BLOCKED ARTERY', am);
        vbeat(316, 118, 282, 216, 'k', 'HIGH POTASSIUM', '#c08aff'); }
      if (!G.clean) { const X = 20, Y = 352, W = 578;
        c.fillStyle = 'rgba(8,14,20,.92)'; c.beginPath(); c.roundRect(X, Y, W, 160, 12); c.fill();
        c.strokeStyle = 'rgba(159,179,194,.45)'; c.lineWidth = 1.5; c.stroke(); G.taken(X - 6, Y - 6, W + 12, 172);
        const col1 = X + 212, col2 = X + 444;
        G.text(col1, Y + 26, sh('HIS', 'HIS'), {fs: 12, col: am, raw: 1});
        G.text(col2, Y + 26, sh('HIGH POTASSIUM', 'POTASSIUM'), {fs: 12, col: '#c08aff', raw: 1});
        const rows = [[sh('The shape of the T', 'The T'), sh('broad, wide base, rounded', 'broad, wide base'), sh('narrow, pointed, a tent', 'narrow, a tent')],
          [sh('The line before it', 'The line before'), sh('starts low, climbs into it', 'starts low, climbs'), sh('sits at the baseline', 'at the baseline')],
          [sh('The P wave', 'The P wave'), sh('normal', 'normal'), sh('flat, or gone', 'flat or gone')],
          [sh('The QRS', 'The QRS'), sh('narrow', 'narrow'), sh('wide', 'wide')],
          [sh('Where you see it', 'Where'), sh('across the front', 'the front'), sh('in many leads at once', 'many leads')]];
        for (let i = 0; i < rows.length; i++) { const yy = Y + 52 + i * 21;
          G.text(X + 14, yy, rows[i][0], {fs: 12, col: '#9fb3c2', raw: 1, al: 'left'});
          G.text(col1, yy, rows[i][1], {fs: 12, col: am, raw: 1});
          G.text(col2, yy, rows[i][2], {fs: 12, col: '#c08aff', raw: 1}); } }
      panel(20, 528, 282, 52, g1, [[32, sh('HIS POTASSIUM IS 4.3', 'POTASSIUM 4.3'), 14, g1]]);
      panel(316, 528, 282, 52, rd, [[32, sh('SEND IT, BUT DO NOT WAIT FOR IT', 'SEND IT, DO NOT WAIT'), 14, rd]]);
    } else if (n === 4) {                                   // ---- open, and then the wide beats
      const st = cl((since - 1.6) / 1.6), N = 7, PT = [];
      for (let i = 0; i < N; i++) PT.push([92 + i * 4 + Math.sin(i * .5) * 7, 124 + i * 44]);
      const nf = i => Math.exp(-((i - 1.6) * (i - 1.6)) / .8), bse = 20,
        lum = i => bse * (1 - nf(i) * (1 - (.04 + .96 * st))),
        band = (rad, fill, strk) => { c.beginPath();
          for (let i = 0; i < N; i++) c.lineTo(PT[i][0] - rad(i), PT[i][1]);
          for (let i = N - 1; i >= 0; i--) c.lineTo(PT[i][0] + rad(i), PT[i][1]);
          c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (strk) { c.strokeStyle = strk; c.lineWidth = 3; c.stroke(); } };
      band(() => bse + 13, '#c06a70', '#e0989c');
      band(i => lum(i) + nf(i) * (bse + 10 - lum(i)), G.rgba(CLOT, .92));
      band(i => lum(i), '#7a0e18');
      if (st < .99) { c.strokeStyle = wt; c.lineWidth = 3; c.lineCap = 'round';
        const e = G.along(PT, .06 + cl(since / 1.4) * .84);
        c.beginPath(); c.moveTo(PT[0][0], PT[0][1] - 12); c.lineTo(e[0], e[1]); c.stroke();
        c.fillStyle = wt; c.beginPath(); c.arc(e[0], e[1], 4, 0, T); c.fill(); }
      if (st > 0) { c.strokeStyle = G.rgba('#dfe6ee', .9); c.lineWidth = 2;
        for (let k = 0; k < 8; k++) { const u0 = .04 + k * .035, a = G.along(PT, u0), b = G.along(PT, u0 + .035), r = bse * .9 * st;
          c.beginPath(); c.moveTo(a[0] - r, a[1]); c.lineTo(b[0] + r, b[1]); c.stroke();
          c.beginPath(); c.moveTo(a[0] + r, a[1]); c.lineTo(b[0] - r, b[1]); c.stroke(); } }
      for (let i = 0; i < 7; i++) { const u = ((G.t * (st > .5 ? .24 : .04) + i / 7) % 1);
        if (st > .5 || u < .1) { const p = G.along(PT, u); G.rbc(p[0], p[1], st > .5 ? 9 : 4, i, '#8e1a22', .9); } }
      G.text(92, 104, sh('WIRE, BALLOON, STENT', 'STENT'), {fs: 12, col: g1, raw: 1}); G.taken(20, 90, 150, 22);
      { const hx = 256, hy = 248, per = 60 / 78, fire = ((G.t - D.at) % per) / per;                // the patch that took the lead
        const wall = () => { c.beginPath(); c.ellipse(hx, hy, 84, 114, .05, 0, T); c.closePath(); };
        c.fillStyle = '#6a2630'; c.beginPath(); c.ellipse(hx + 6, hy - 126, 48, 30, 0, 0, T); c.fill();   // the atrium above it
        c.strokeStyle = 'rgba(244,176,164,.35)'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#9c2a36'; wall(); c.fill();
        c.strokeStyle = 'rgba(244,176,164,.42)'; c.lineWidth = 2.6; c.stroke();
        c.save(); wall(); c.clip();
        c.fillStyle = 'rgba(214,168,168,.22)'; c.beginPath();                                       // the front wall, fed again
        c.moveTo(hx - 96, hy - 124); c.lineTo(hx - 18, hy - 124); c.lineTo(hx - 40, hy + 124); c.lineTo(hx - 96, hy + 124); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(26,12,16,.18)'; c.lineWidth = 2.4;
        for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(hx - 90, hy - 104 + i * 26);
          c.quadraticCurveTo(hx, hy - 80 + i * 26, hx + 90, hy - 110 + i * 26); c.stroke(); }
        c.restore();
        c.fillStyle = '#4a1018'; c.beginPath(); c.ellipse(hx + 16, hy + 4, 40, 76, .05, 0, T); c.fill();  // the cavity
        c.strokeStyle = 'rgba(244,176,164,.3)'; c.lineWidth = 2; c.stroke();
        for (let r = 0; r < 3; r++) { const u = cl(fire * 1.6 - r * .18);                           // it fires, and the wave spreads
          if (u > 0 && u < 1) { c.strokeStyle = G.rgba('#ffd34a', (1 - u) * .7); c.lineWidth = 3;
            c.beginPath(); c.arc(hx - 56, hy + 18, 10 + u * 96, 0, T); c.stroke(); } }
        c.fillStyle = G.rgba('#ffd34a', .95); c.beginPath(); c.arc(hx - 56, hy + 18, 9, 0, T); c.fill();
        c.fillStyle = G.rgba(g1, ((G.t * 68 / 60) % 1) < .18 ? .95 : .35);
        c.beginPath(); c.arc(hx + 42, hy - 140, 7, 0, T); c.fill();
        LB(hx - 56, hy + 18, sh('A patch in the front wall, firing at 78', 'A patch firing at 78'), 420, 306, {fs: 13, col: '#ffd34a'});
        G.label2(hx + 42, hy - 140, sh('His sinus node, still going at 68', 'Sinus node, 68'), 424, 122, {fs: 12, col: g1}); }
      { const X = 20, Y = 438, W = 300;                                                             // two clocks, each its own
        G.text(X + W / 2, Y, sh('EACH KEEPS ITS OWN TIME: THE FASTER ONE DRIVES', 'EACH KEEPS ITS OWN TIME'), {fs: 11, col: '#9fb3c2', raw: 1});
        G.taken(X, Y - 16, W, 22);
        for (let r = 0; r < 2; r++) { const rate = r ? 68 : 78, yy = Y + 32 + r * 48, col = r ? g1 : '#ffd34a';
          c.strokeStyle = 'rgba(159,179,194,.35)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(X, yy + 14); c.lineTo(X + W, yy + 14); c.stroke();
          const sp = W / (rate / 60 * 5.4);
          for (let k = 0; k * sp < W + sp; k++) { const px = X + ((k * sp - ((G.t - D.at) * sp * rate / 60) % sp) + W) % (W + sp);
            c.strokeStyle = col; c.lineWidth = r ? 2 : 5;
            c.beginPath(); c.moveTo(px, yy + (r ? 6 : 0)); c.lineTo(px, yy + (r ? 22 : 28)); c.stroke(); }
          G.text(X, yy + 42, r ? sh('his P waves, 68 a minute', 'P waves, 68') : sh('the wide beats, 78 a minute', 'wide beats, 78'),
            {fs: 11, col: col, raw: 1, al: 'left'}); G.taken(X, yy + 30, 200, 20); } }
      panel(392, 330, 206, 114, rd, [[30, sh('DO NOT SHOCK IT', 'DO NOT SHOCK IT'), 13, rd],
        [58, sh('He has a pulse, 116/72', 'Pulse, 116/72'), 12], [84, sh('And do not suppress it either', 'Do not suppress it'), 12, am]]);
      panel(392, 458, 206, 112, '#9fb3c2', [[28, sh('HOW COMMON, AND WHAT IT MEANS', 'WHAT IT MEANS'), 11, '#9fb3c2'],
        [56, sh('42 in 100 during a PCI', '42 in 100 in PCI'), 12], [80, sh('Blood has reached the muscle,', 'Blood has reached it,'), 12, g1],
        [102, sh('but it is not proof of good flow', 'not proof of good flow'), 12, am]]);
    } else {                                                // ---- the atria lose their turn
      const per = 60 / 80, ph = ((G.t - D.at) % per) / per;
      const heart = (x, y, kind) => {                                                               // one chamber, filling and emptying
        const kick = kind === 'sinus' ? cl((ph - .62) / .14) * cl((.86 - ph) / .08) : cl((ph - .2) / .12) * cl((.42 - ph) / .1),
          sq = ph < .34 ? Math.sin(ph / .34 * Math.PI) : 0, fill = kind === 'sinus' ? .92 : .82,
          vol = (ph > .36 ? cl((ph - .36) / .5) * fill : fill * (1 - sq));
        c.fillStyle = '#6a2630'; c.beginPath(); c.ellipse(x, y - 78, 42, 30, 0, 0, T); c.fill();      // the atrium
        c.fillStyle = G.rgba('#c4666a', .35 + kick * .5); c.beginPath(); c.ellipse(x, y - 78, 42 - kick * 10, 30 - kick * 9, 0, 0, T); c.fill();
        c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 2; c.stroke();
        const shut = kind === 'sinus' ? (ph < .34) : (ph < .44);                                     // the valve between them
        c.strokeStyle = shut ? rd : g1; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - 26, y - 46); c.lineTo(x + (shut ? -4 : -18), y - (shut ? 46 : 22)); c.stroke();
        c.beginPath(); c.moveTo(x + 26, y - 46); c.lineTo(x + (shut ? 4 : 18), y - (shut ? 46 : 22)); c.stroke();
        c.fillStyle = '#8e2834'; c.beginPath(); c.ellipse(x, y + 26, 54 - sq * 9, 74 - sq * 12, 0, 0, T); c.fill();
        c.fillStyle = G.rgba('#c0303c', .9); c.beginPath(); c.ellipse(x, y + 30, (34 - sq * 14) * (.55 + vol * .45), (54 - sq * 16) * (.55 + vol * .45), 0, 0, T); c.fill();
        c.strokeStyle = 'rgba(244,176,164,.45)'; c.lineWidth = 2.6;
        c.beginPath(); c.ellipse(x, y + 26, 54 - sq * 9, 74 - sq * 12, 0, 0, T); c.stroke();
        if (kind !== 'sinus' && kick > .2) { c.strokeStyle = G.rgba(rd, kick);                       // it goes back up the neck instead
          G.arrow(x, y - 96, x, y - 140, rd, 4, kick * .9); }
        return vol; };
      heart(162, 250, 'sinus'); heart(430, 250, 'aivr');
      G.text(162, 118, sh('SINUS: THE ATRIUM TAKES ITS TURN', 'SINUS: IN TURN'), {fs: 12, col: g1, raw: 1}); G.taken(30, 104, 264, 22);
      G.text(430, 118, sh('WIDE RHYTHM: IT MISSES IT', 'WIDE: IT MISSES IT'), {fs: 12, col: am, raw: 1}); G.taken(310, 104, 240, 22);
      G.text(162, 396, sh('78 mL a beat at 82', '78 mL at 82'), {fs: 15, col: g1, raw: 1}); G.taken(60, 382, 204, 22);
      G.text(430, 396, sh('70 mL a beat at 78', '70 mL at 78'), {fs: 15, col: am, raw: 1}); G.taken(330, 382, 204, 22);
      G.text(162, 422, sh('index 2.7', 'index 2.7'), {fs: 13, col: g1, raw: 1}); G.taken(90, 410, 144, 20);
      G.text(430, 422, sh('index 2.3', 'index 2.3'), {fs: 13, col: am, raw: 1}); G.taken(358, 410, 144, 20);
      panel(20, 446, 280, 126, g1, [[30, sh('WHERE HE ENDS UP', 'WHERE HE ENDS UP'), 12, '#9fb3c2'],
        [62, sh('Sinus rhythm 82, 118/72', 'Sinus 82, 118/72'), 14, g1],
        [90, sh('6.4 L a minute, index 2.7', '6.4 L, index 2.7'), 13], [114, sh('The P wave is back in front', 'The P is back in front'), 12]]);
      panel(318, 446, 280, 126, am, [[30, sh('AND READ THE INDEX, NOT THE LITERS', 'READ THE INDEX'), 12, '#9fb3c2'],
        [62, sh('6 ft 1 in, 238 lb, 2.36 m²', '185 cm, 108 kg, 2.36 m²'), 13],
        [88, sh('An index of 2.4 in him was 5.7 L', 'Index 2.4 was 5.7 L'), 12, am],
        [112, sh('and 55 mL a beat at 102', '55 mL a beat at 102'), 12, am]]);
    }
    // ---------------------------------------------------------------- the strip
    { const hr = n === 4 ? 78 : n === 5 ? 82 : 102, per = 60 / hr, beats = [],
        tw = [1, 1.7, 2.2, 2.2, 1, 1.2][n], stv = [-.02, -.07, -.11, -.11, 0, 0][n];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push(
        n === 4 ? {t: tt, wide: 1, tw: 1} : {t: tt, p: 1, tw, st: stv}); }
      if (n === 4) { const sp = 60 / 68; for (let k = 0; k < 14; k++) { const tt = D.at + .2 + (Math.floor((G.t - D.at - .2) / sp) - k) * sp; if (tt > 0) beats.push({t: tt, only: 1}); } }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 78/min', 'EKG V3, 82/min'][n] : ['EKG (V3): 102 a minute, on the stairs', 'EKG (V3): the line is starting to sink',
        'EKG (V3): down at the J, climbing into a tall T', 'EKG (V3): his, beside the other tall T', 'EKG (V3): wide beats at 78, P waves of their own',
        'EKG (V3): sinus rhythm at 82'][n]); }
    const rows = n === 0 ? [['A thin lid over a lump of cholesterol', LDL], ['It tears at the shoulder, not the middle', rd],
        ['102 a minute and 122/76 pulling on it', rd], ['LDL 188, a smoker, hematocrit 54%', am]]
      : n === 1 ? [['100% blocked near the start: no flow past it', CLOT], ['The front wall, the septum and the tip live from it', am],
        ['40 minutes of pain so far', rd], ['Troponin T 58 ng/L: far too early to help', wt]]
      : n === 2 ? [['2 mm down at the J point, then climbing', am], ['A tall, broad T with both sides alike', am],
        ['About 1 mm up in aVR, and no raised line in V1 to V6', rd], ['35 of 1,890 (2%): younger, male, high cholesterol', g1]]
      : n === 3 ? [['His T: broad, wide base, the line climbs into it', am], ['Potassium: narrow tent, the line at the baseline', '#c08aff'],
        ['Potassium also flattens the P and widens the QRS', '#c08aff'], ['His potassium is 4.3: send it, do not wait for it', g1]]
      : n === 4 ? [['Wire, balloon, stent: the artery is open', g1], ['A patch of fed muscle fires at 78, his sinus node at 68', '#ffd34a'],
        ['No shock, no suppression: he has a pulse, 116/72', rd], ['In 42 of 100 PCIs, and not proof of good flow', wt]]
      : [['A beat from below does not wait for the atrium', am], ['The last portion of filling is lost: 70 mL instead of 78', am],
        ['Index 2.3 while it runs, 2.7 once sinus returns', g1], ['His 2.4 was 5.7 L a minute: he is a 2.36 m² man', wt]];
    G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }});

// ---- heart:sgarb: an old left bundle branch block with a closed artery hiding underneath it (2027-01-01, for the lesson modules)
S.push({id: 'lateside', sim: 'heart', lv: 'Organ', title: 'A block on the left side, and a closed artery hiding behind it',
  zin: 'myo-ap', zout: 'organ',
  kw: /left bundle|LBBB|sgarbossa|concordant|discordant|ST\/S|modified rule|paradoxical split/i,
  src: [['The three criteria, and how often a block hides an infarction: 131 of 26,003 (NEJM 1996)', P('8559200')],
    ['The ratio that replaced the 5 mm rule: ST to S deeper than a quarter (Ann Emerg Med 2012)', P('22939607')],
    ['Where the thresholds come from, side by side (J Electrocardiol 2013)', P('23948522')],
    ['A complete block: 140 ms in men, 130 in women, with a notch (Am J Cardiol 2011)', P('21376930')],
    ['The second sound in the wrong order, and what happens when the halves are put back together (Eur Heart J Case Rep 2023)', P('37197211')],
  ],
  steps: [{t: 'The left cable does not conduct', d: '<b>What you see:</b> his heart cut open from the front with the wiring drawn in. The signal leaves the AV node, runs down the His bundle, and should split into two cables. <b>The right one conducts. The left one does not.</b><br><b>So the wave takes the long way round:</b> down the right cable into the right ventricle first, then across the wall between the chambers muscle cell to muscle cell, and only then it creeps out across the left ventricle towards the side wall. Cable carries a signal at about 2 to 4 meters a second; muscle passes it on at about 0.3 to 0.5, ten times slower.<br><b>What that does to the beat:</b> a normal QRS takes <b>0.09 s</b>. His takes <b>0.15 s</b>, with a notch in the middle where the second half starts.<br><b>How wide counts as a complete block:</b> 120 ms is the old number. On the evidence a true complete block is <b>140 ms or more in a man</b>, 130 in a woman, with notching or slurring in two neighboring leads; about a third of tracings called a block by the old rule are something else. He is 73, a retired farmer, and his block was on a tracing in his record from four years ago.'},
    {t: 'Two halves, one after the other', d: '<b>What you see:</b> the same ventricle cut across. The wall between the chambers squeezes at about <b>40 ms</b>. The side wall does not start until about <b>150 ms</b>, when the wall between is already relaxing.<br><b>What it costs:</b> when the two halves pull at different times, part of each push goes into stretching the other half instead of into the aorta. The chamber empties less well with the same muscle.<br><b>His numbers:</b> pulse 96, pressure 104/66, output <b>4.5 L/min</b>, index <b>2.2</b>, about <b>47 mL</b> a beat. He is 175 cm and 85 kg, a body surface of 2.03 m², so 4.5 L in him really is a low output and not just a small man.<br><b>Why it matters here:</b> this patient starts the day with a ventricle that is already working badly. An artery closing on top of that takes away what little reserve he has, which is why his pressure is 104/66 and not 150/90.'},
    {t: 'The valves close in the wrong order', d: '<b>What you see:</b> the two valves at the top of the heart. Normally the left side finishes first: the <b>aortic valve closes, then the pulmonary</b> a few hundredths of a second later, and breathing in widens the gap because the right side takes a little longer to empty.<br><b>With the left side running late, the order swaps.</b> The pulmonary valve closes first and the aortic valve after it.<br><b>So at the bedside:</b> on a <b>breath out</b> you hear <b>two</b> sounds where there should be one, and on a <b>breath in</b> the pulmonary sound slides later onto the aortic one and you hear <b>one</b>. That is the opposite of normal, and it is a sign you can hear of a left side that is being activated late.<br><b>The same thing in reverse:</b> when the two halves are put back together with a pacing lead on the left side, that split closes up again.'},
    {t: 'Opposites: the rule of a plain block', d: '<b>What you see:</b> a plain block, no artery closed, in the two leads that show it best. <b>V1:</b> a deep S wave, so the line after it sits <b>up</b> and the T wave points up. <b>V6:</b> a tall R wave, so the line sits a little <b>down</b> and the T wave points down.<br><b>The rule:</b> in a block the segment after the QRS and the T wave point <b>away</b> from the main direction of the QRS. QRS down, line up. QRS up, line down.<br><b>Why that is the trap:</b> a raised line in V1 to V3 is what a block does by itself. Read with the usual rule, every left bundle branch block looks like a heart attack across the front, and nobody would get to the cath lab on that. So the usual millimeter rule is useless here and a different one is needed.<br><b>What a block does NOT do:</b> move the line the <b>same</b> way as the QRS, or move it far more than the size of the QRS can explain. Those two are the whole of the test.'},
    {t: 'His leads break the rule', d: '<b>What you see:</b> three of his chest leads, measured.<br><b>V6:</b> the QRS points up and the line after it is <b>2 mm up as well</b>. Same direction, one millimeter or more: that is the first criterion, and a plain block never does it.<br><b>V4:</b> an S wave <b>5 mm</b> deep with the line <b>4.5 mm up</b>. The line has moved almost as far as the QRS, a ratio of about <b>0.9</b>, where a quarter is the limit.<br><b>V2, for comparison:</b> an S wave <b>23 mm</b> deep with the line <b>3 mm up</b>, about <b>13%</b>. That is an ordinary block doing what a block does, and it is why counting millimeters alone fails: 3 mm in V2 means nothing, 2 mm in V6 means an artery.<br><b>The rule, in full:</b> the line up 1 mm or more in the same direction as the QRS; or the line down 1 mm or more in V1, V2 or V3; or the line up out of proportion to a deep S wave, more than a quarter of it. <b>Any one of the three is enough.</b> The old third rule asked for 5 mm of elevation and missed most of them; the ratio was put in its place.<br><b>How often a block hides one:</b> 131 of 26,003 people with a heart attack in the GUSTO trial had a left bundle branch block, about <b>0.5%</b>, and they are the ones who wait longest for treatment.'},
    {t: 'The stent, and what stays behind', d: '<b>What you see:</b> the artery down the front of his heart, closed, then a wire, a balloon and a stent, and blood through it again.<br><b>What changes on the tracing:</b> the raised line in V6 and V4 comes back down to where it should be. That, and his pain, are the only way to see that the muscle is being fed again.<br><b>What does not change:</b> the QRS is still <b>0.15 s</b> wide with its notch. The cable is still out, and it is not coming back: his block is four years old and permanent. Waiting for the tracing to "normalize" before calling it a heart attack would have cost him the whole front wall.<br><b>His numbers after:</b> pulse <b>84</b>, pressure <b>118/72</b>, filling pressure down from 20 to <b>15</b>, output <b>5.3 L/min</b>, index <b>2.6</b>. The two halves still squeeze out of step, so his output does not come back to normal, only back to his own normal.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; }
    const since = G.t - D.at, n = G.step, sh = (a, b) => G.narrow ? b : a,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u;
    G.bg('#151c26', '#070b10');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const gs = (d, cc, ss) => Math.exp(-((d - cc) * (d - cc)) / (2 * ss * ss));
    // one drawn beat on real paper. o: r = R wave in mm, s = S wave in mm, dur = QRS seconds, st = the line after it in mm, tw = T wave in mm, notch
    const beat = (x, y, w, h, o, nm) => {
      const mm = h / (o.mmh || 26), base = y + h * (o.base || (o.s > 8 ? .44 : .62)), d0 = -.26, d1 = .46, px = d => x + (d - d0) / (d1 - d0) * w, k = (o.dur || .09) / .09;
      c.fillStyle = 'rgba(26,12,14,.96)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip();
      c.strokeStyle = 'rgba(255,128,128,.13)'; c.lineWidth = 1;                                  // every small square is 1 mm and 0.04 s
      for (let i = -26; i <= 26; i++) { c.beginPath(); c.moveTo(x, base - i * mm); c.lineTo(x + w, base - i * mm); c.stroke(); }
      for (let i = 0; i * .04 < d1 - d0; i++) { c.beginPath(); c.moveTo(px(d0 + i * .04), y); c.lineTo(px(d0 + i * .04), y + h); c.stroke(); }
      c.strokeStyle = 'rgba(255,128,128,.34)'; c.lineWidth = 1.4;
      for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x, base - i * 5 * mm); c.lineTo(x + w, base - i * 5 * mm); c.stroke(); }
      for (let i = 0; i * .2 < d1 - d0; i++) { c.beginPath(); c.moveTo(px(d0 + i * .2), y); c.lineTo(px(d0 + i * .2), y + h); c.stroke(); }
      c.strokeStyle = 'rgba(180,196,210,.5)'; c.lineWidth = 1; c.setLineDash([5, 5]);             // where the line should sit
      c.beginPath(); c.moveTo(x, base); c.lineTo(x + w, base); c.stroke(); c.setLineDash([]);
      const f = d => { const R = o.r || 0, Sw = o.s || 0;
        let v = 1.1 * gs(d, -.17, .024) - (R > 3 ? .8 : 0) * gs(d, -.022 * k, .008 * k)
          + R * (o.notch ? .78 * gs(d, .018 * k, .015 * k) + .78 * gs(d, .056 * k, .016 * k) : gs(d, .026 * k, .016 * k))
          - Sw * (o.notch ? .78 * gs(d, .024 * k, .016 * k) + .78 * gs(d, .062 * k, .017 * k) : gs(d, .034 * k, .017 * k));
        const end = .092 * k;
        v += (o.st || 0) * Math.max(0, Math.min(1, (d - end) / .03)) * Math.max(0, Math.min(1, (.36 - d) / .06));
        v += (o.tw || 0) * gs(d, .3, .052); return v; };
      c.strokeStyle = o.col || '#6cf09a'; c.lineWidth = 2.8; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 200; i++) { const q = i / 200, d = d0 + q * (d1 - d0); c.lineTo(x + q * w, base - f(d) * mm); }
      c.stroke(); c.restore();
      if (nm) { G.text(x + w / 2, y + 17, nm, {fs: 13, col: o.col || '#a8f0c0', raw: 1}); G.taken(x + 4, y + 4, w - 8, 20); }
      return {mm, base, px, f, x, y, w, h}; };
    // a measuring bracket: how many millimeters from the dashed line to a level
    const gauge = (b, dx, mmv, text, col) => { const xx = b.px(dx), y0 = b.base, y1 = b.base - mmv * b.mm;
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx, y1); c.stroke();
      c.beginPath(); c.moveTo(xx - 7, y0); c.lineTo(xx + 7, y0); c.moveTo(xx - 7, y1); c.lineTo(xx + 7, y1); c.stroke();
      if (text) LB(xx, (y0 + y1) / 2, text, xx + (mmv > 0 ? 28 : 24), (y0 + y1) / 2 + (mmv > 0 ? -16 : 18), {col: col, fs: 14}); };

    if (n === 0) {                                          // ---- the left cable does not conduct
      const ph = ((since % 2.6) / 2.6) * 260;                 // one beat every 2.6 s: 260 ms of it, slowed about thirteen times
      const body = () => { c.beginPath(); c.moveTo(72, 214); c.bezierCurveTo(72, 156, 146, 136, 192, 156);
        c.bezierCurveTo(248, 134, 316, 162, 310, 230); c.bezierCurveTo(304, 346, 266, 456, 204, 528);
        c.bezierCurveTo(138, 458, 80, 334, 72, 214); c.closePath(); };
      const lv = () => { c.beginPath(); c.ellipse(236, 330, 48, 118, .06, 0, T); }, rv = () => { c.beginPath(); c.ellipse(134, 316, 40, 102, -.1, 0, T); };
      c.fillStyle = '#6a2630'; c.beginPath(); c.ellipse(120, 182, 46, 34, -.2, 0, T); c.fill();           // the two atria, above the valves
      c.beginPath(); c.ellipse(258, 176, 44, 32, .16, 0, T); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.35)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#7d2630'; body(); c.fill();                                                          // the muscle, cut open
      c.strokeStyle = '#c06a70'; c.lineWidth = 4; c.stroke();
      c.save(); body(); c.clip();
      c.strokeStyle = 'rgba(255,190,180,.14)'; c.lineWidth = 2.4;                                         // muscle fibers running round it
      for (let i = 0; i < 17; i++) { const yy = 180 + i * 21; c.beginPath(); c.moveTo(60, yy); c.quadraticCurveTo(192, yy + 34, 324, yy - 6); c.stroke(); }
      const lit = (path, col, a) => { if (a <= .01) return; c.save(); c.globalCompositeOperation = 'lighter';
        c.fillStyle = G.rgba(col, .26 * a); path(); c.fill(); c.restore(); };
      const ra = cl((ph - 20) / 28), sa = cl((ph - 58) / 48), la = cl((ph - 150) / 70);
      lit(() => { c.beginPath(); c.ellipse(134, 316, 66, 128, -.1, 0, T); }, g1, ra);                     // the right side first
      lit(() => { c.beginPath(); c.rect(172, 206, 38, 310); }, g1, sa);                                   // then the wall between, cell to cell
      lit(() => { c.beginPath(); c.ellipse(252, 330, 72, 142, .06, 0, T); }, am, la);                     // the side wall, last
      if (la > 0 && la < 1) { c.strokeStyle = G.rgba(am, .5); c.lineWidth = 3;                            // it creeps out from the wall between
        for (let i = 0; i < 3; i++) { const q = cl(la * 1.5 - i * .3); if (q <= 0) continue;
          c.beginPath(); c.arc(196, 330, q * 130, -1.25, 1.25); c.stroke(); } }
      c.fillStyle = '#2a0a10'; rv(); c.fill(); lv(); c.fill();                                            // the two cavities, over the lighting
      c.strokeStyle = 'rgba(255,190,180,.5)'; c.lineWidth = 2.6; rv(); c.stroke(); lv(); c.stroke();
      c.restore();
      c.strokeStyle = 'rgba(244,176,164,.5)'; c.lineWidth = 3; c.setLineDash([9, 7]);                     // the plane of the valves
      c.beginPath(); c.moveTo(84, 212); c.lineTo(306, 206); c.stroke(); c.setLineDash([]);
      { c.lineCap = 'round'; c.strokeStyle = '#ffe9a8'; c.lineWidth = 6;                                  // the wiring
        c.beginPath(); c.moveTo(190, 214); c.lineTo(190, 250); c.stroke();                                // the His bundle
        const RB = [[188, 250], [160, 300], [140, 380], [128, 444]];
        c.beginPath(); c.moveTo(RB[0][0], RB[0][1]); c.bezierCurveTo(160, 300, 140, 380, 128, 444); c.stroke();
        c.lineWidth = 2.6; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(128, 444); c.lineTo(104 - i * 9, 420 - i * 18); c.stroke(); }
        c.strokeStyle = 'rgba(150,152,156,.55)'; c.lineWidth = 6; c.setLineDash([8, 8]);                  // the left cable, out of use
        c.beginPath(); c.moveTo(196, 250); c.bezierCurveTo(226, 300, 242, 378, 250, 442); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#ff6a5a'; c.lineWidth = 5;                                                       // where it stops
        c.beginPath(); c.moveTo(200, 272); c.lineTo(228, 300); c.moveTo(228, 272); c.lineTo(200, 300); c.stroke();
        G.dot(190, 212, 9, '#ffe9a8', 10);
        if (ph < 26) G.glow(190, 224, 26, '#ffe9a8', .5);
        if (ph > 6 && ph < 58) { const q = G.along(RB, cl((ph - 6) / 46)); if (q) G.dot(q[0], q[1], 7, '#ffe9a8', 12); }
        if (sa > 0 && sa < 1) G.arrow(168, 336, 212, 336, g1, 4, .9); }
      G.label2(190, 212, 'AV node', 46, 146, {col: '#ffe9a8'});   // on a phone two labels on the heart are enough
      LB(140, 388, sh('Right cable: conducts', 'Right cable works'), 26, 470, {col: '#ffe9a8'});
      LB(214, 286, sh('Left cable: out', 'Left cable: out'), 268, 214, {col: '#ff6a5a'});
      G.label2(192, 300, 'Across the wall, cell to cell', 150, 556, {col: g1});
      G.label2(280, 330, 'Side wall, last of all', 306, 504, {col: am});
      { const X = 336, Y = sh(96, 104), W = 262, HH = sh(150, 158);   // the same column on a phone: the heart itself takes the left half
        const a = beat(X, Y, W, HH, {r: 12, dur: .09, st: 0, tw: 3.2, col: '#8fd8ff'}, sh('A normal beat, V6', 'A normal beat'));
        c.strokeStyle = '#8fd8ff'; c.lineWidth = 2; c.beginPath();
        c.moveTo(a.px(-.045), a.y + HH - 16); c.lineTo(a.px(.045), a.y + HH - 16); c.stroke();
        G.text((a.px(-.045) + a.px(.045)) / 2, a.y + HH - 22, '0.09 s', {fs: 13, col: '#8fd8ff', raw: 1});
        const b = beat(X, Y + HH + sh(30, 46), W, HH, {r: 13, dur: .15, notch: 1, st: -1.4, tw: -3, col: '#ffb03a'}, sh('His beat, V6', 'His beat, 0.15 s'));
        c.strokeStyle = '#ffb03a'; c.lineWidth = 2; c.beginPath();
        c.moveTo(b.px(-.075), b.y + HH - 16); c.lineTo(b.px(.075), b.y + HH - 16); c.stroke();
        G.text((b.px(-.075) + b.px(.075)) / 2, b.y + HH - 22, '0.15 s, with a notch', {fs: 13, col: '#ffb03a', raw: 1}); }
      if (!G.clean) { const X = 336, Y = 448;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y, 262, 104, 10); c.fill(); G.taken(X, Y, 262, 104);
        c.strokeStyle = 'rgba(143,216,255,.4)'; c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'A complete block, by the evidence:', {al: 'left', fs: 14, col: '#8fd8ff', raw: 1});
        G.text(X + 12, Y + 48, '140 ms or more in a man (130 in a woman)', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 70, 'with a notch in two neighboring leads.', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 92, 'The old 120 ms calls a third of them wrongly.', {al: 'left', fs: 13, col: '#9fb3c2', raw: 1}); }
    }
    else if (n === 1) {                                     // ---- two halves, one after the other
      const per = 3, ph = (since % per) / per, ms = cl(ph / .62) * 440;      // one beat, slowed about sixteen times
      const bump = (a0, b0) => { const u = cl((ms - a0) / (b0 - a0)); return Math.sin(cl(u) * Math.PI) * (ms > b0 ? cl(1 - (ms - b0) / 150) : 1); };
      const sep = bump(40, 300), lat = bump(150, 410), CX = 250, CY = 268, R = 134, th = a0 => 30 + a0 * 26;
      c.fillStyle = '#7d2630'; c.beginPath();                                                      // the right ventricle: a thin crescent on the left
      c.arc(CX, CY, R + 52, 2.16, 4.12); c.arc(CX, CY, R + 2, 4.12, 2.16, true); c.closePath(); c.fill();
      c.fillStyle = '#2a0a10'; c.beginPath();
      c.arc(CX, CY, R + 42, 2.26, 4.02); c.arc(CX, CY, R + 12, 4.02, 2.26, true); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(244,176,164,.4)'; c.lineWidth = 2.4; c.beginPath();
      c.arc(CX, CY, R + 52, 2.16, 4.12); c.stroke();
      c.fillStyle = '#5b1d26'; c.beginPath(); c.arc(CX, CY, R, 0, T); c.fill();                    // the left ventricle, cut across
      c.save(); c.beginPath(); c.arc(CX, CY, R, 0, T); c.clip();
      c.fillStyle = G.rgba(g1, .14 + sep * .26); c.beginPath(); c.arc(CX, CY, R, 2.18, 4.1); c.lineTo(CX, CY); c.fill();      // the wall between
      c.fillStyle = G.rgba(am, .14 + lat * .26); c.beginPath(); c.arc(CX, CY, R, -1.15, 1.15); c.lineTo(CX, CY); c.fill();    // the side wall
      c.fillStyle = '#2a0a10'; c.beginPath();                                                       // the cavity: each half bulges in as it pulls
      for (let i = 0; i <= 90; i++) { const a0 = i / 90 * T, side = Math.cos(a0), rr = R - th(side < 0 ? sep * Math.abs(side) : lat * Math.abs(side));
        i ? c.lineTo(CX + Math.cos(a0) * rr, CY + Math.sin(a0) * rr) : c.moveTo(CX + Math.cos(a0) * rr, CY + Math.sin(a0) * rr); }
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,190,180,.3)'; c.lineWidth = 2.4; c.stroke();
      c.strokeStyle = 'rgba(255,190,180,.14)'; c.lineWidth = 2;                                      // muscle fibers through the wall
      for (let i = 0; i < 30; i++) { const a0 = i / 30 * T; c.beginPath();
        c.moveTo(CX + Math.cos(a0) * (R - 3), CY + Math.sin(a0) * (R - 3));
        c.lineTo(CX + Math.cos(a0 + .3) * (R - 40), CY + Math.sin(a0 + .3) * (R - 40)); c.stroke(); }
      c.restore();
      c.strokeStyle = 'rgba(255,190,180,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(CX, CY, R, 0, T); c.stroke();
      G.arrow(CX - R + 26, CY, CX - R + 26 + 26 + sep * 36, CY, g1, 4, .4 + sep * .6); G.glow(CX - R + 20, CY, 38, g1, .2 * sep);
      G.arrow(CX + R - 26, CY - 8, CX + R - 26 - 26 - lat * 36, CY - 8, am, 4, .4 + lat * .6); G.glow(CX + R - 20, CY, 38, am, .2 * lat);
      if (lat > .3 && sep < .4) { G.arrow(CX - R + 40, CY + 54, CX - R + 4, CY + 54, rd, 3.4, .85);
        LB(CX - R + 22, CY + 54, sh('and now the first half gives way', 'the first half gives way'), sh(130, 160), sh(540, 556), {col: rd, fs: 13}); }
      LB(CX - R + 16, CY - 52, sh('The wall between: first, at 40 ms', 'Wall between: 40 ms'), sh(118, 150), 92, {col: g1});
      LB(CX + R - 16, CY - 52, sh('The side wall: not until 150 ms', 'Side wall: 150 ms'), sh(444, 460), 92, {col: am});
      G.label2(CX - R - 30, CY - 80, 'Right ventricle', 56, 180, {col: '#c08a90'});
      { const X = 40, Y = sh(474, 496), W = 530, sc = t => X + t / 440 * W;                          // when each half is pulling
        if (!G.clean) G.text(sc(150) + (sc(300) - sc(150)) / 2, Y - 16, 'only this much is together', {fs: 12, col: '#8fd8ff', raw: 1});
        c.strokeStyle = 'rgba(159,179,194,.4)'; c.lineWidth = 1;
        for (let t = 0; t <= 400; t += 100) { c.beginPath(); c.moveTo(sc(t), Y - 6); c.lineTo(sc(t), Y + 58); c.stroke();
          if (!G.clean) G.text(sc(t), Y + 74, t + ' ms', {fs: 11, col: '#9fb3c2', raw: 1}); }
        c.fillStyle = G.rgba(g1, .85); c.fillRect(sc(40), Y, sc(300) - sc(40), 18);
        c.fillStyle = G.rgba(am, .85); c.fillRect(sc(150), Y + 26, sc(410) - sc(150), 18);
        c.fillStyle = G.rgba('#8fd8ff', .26); c.fillRect(sc(150), Y, sc(300) - sc(150), 44);
        c.strokeStyle = '#8fd8ff'; c.lineWidth = 1.6; c.strokeRect(sc(150), Y, sc(300) - sc(150), 44);
        G.text(sc(40) + 8, Y + 13, sh('the wall between pulls', 'wall between'), {al: 'left', fs: 12, col: '#06210f', raw: 1});
        G.text(sc(150) + 8, Y + 39, sh('the side wall pulls', 'side wall'), {al: 'left', fs: 12, col: '#2a1602', raw: 1});
        G.taken(X, Y - 26, W, 80); }
      if (!G.clean) { const X = 402, Y = 96;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y, 196, 112, 10); c.fill(); G.taken(X, Y, 196, 112);
        c.strokeStyle = G.rgba(am, .45); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'WHAT IT COSTS HIM', {al: 'left', fs: 12, col: am, raw: 1});
        G.text(X + 12, Y + 48, '4.5 L/min, index 2.2', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 70, '47 mL a beat at 96', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 94, '175 cm, 85 kg, 2.03 m\u00b2', {al: 'left', fs: 12, col: '#9fb3c2', raw: 1}); }
    }
    else if (n === 2) {                                     // ---- the valves close in the wrong order
      const br = (since % 8) / 8, inn = br < .45, deep = inn ? Math.sin(br / .45 * Math.PI) : 0;    // one slow breath in, one out
      const per = 2.2, ph = (since % per) / per, A2 = .46, P2 = A2 - (inn ? .0 : .07);              // breathing in slides the two together
      const valve = (x, y, r, shut, col, nm) => {
        c.fillStyle = '#4a1218'; c.beginPath(); c.arc(x, y, r, 0, T); c.fill();
        c.strokeStyle = G.mix(col, '#000000', .3); c.lineWidth = 7; c.stroke();
        for (let i = 0; i < 3; i++) { const a = i / 3 * T - 1.57;                                    // three leaflets, open or shut
          c.fillStyle = G.rgba(col, .92); c.beginPath();
          c.moveTo(x + Math.cos(a - 1.05) * r, y + Math.sin(a - 1.05) * r);
          c.quadraticCurveTo(x + Math.cos(a) * r * (shut ? .08 : .88), y + Math.sin(a) * r * (shut ? .08 : .88),
            x + Math.cos(a + 1.05) * r, y + Math.sin(a + 1.05) * r);
          c.quadraticCurveTo(x + Math.cos(a) * r * (shut ? .5 : 1.02), y + Math.sin(a) * r * (shut ? .5 : 1.02),
            x + Math.cos(a - 1.05) * r, y + Math.sin(a - 1.05) * r); c.fill(); }
        if (nm) { G.text(x, y + r + 20, nm, {fs: 13, col: col, raw: 1}); G.taken(x - 60, y + r + 8, 120, 20); } };
      const pShut = ph > P2 && ph < P2 + .42, aShut = ph > A2 && ph < A2 + .42;
      valve(146, 186, 58, pShut, '#8fd8ff', sh('Pulmonary valve', 'Pulmonary'));
      valve(330, 186, 58, aShut, '#ff9a8a', sh('Aortic valve', 'Aortic'));
      for (const [xx, t0, col] of [[146, P2, '#8fd8ff'], [330, A2, '#ff9a8a']]) {                    // the click it makes as it shuts
        const u = cl((ph - t0) / .18); if (u > 0 && u < 1) { c.strokeStyle = G.rgba(col, (1 - u) * .8); c.lineWidth = 3;
          for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(xx, 186, 58 + u * 54 + i * 16, 0, T); c.stroke(); } } }
      { const x = 486, y = 172, w = deep * 12;                                                        // a chest breathing in and out
        for (const sgn of [-1, 1]) { c.fillStyle = G.rgba('#8fd8ff', .14 + deep * .16); c.beginPath();
          c.moveTo(x + sgn * 8, y - 62); c.quadraticCurveTo(x + sgn * (52 + w), y - 40, x + sgn * (44 + w), y + 44 + w * .5);
          c.quadraticCurveTo(x + sgn * 26, y + 58 + w * .5, x + sgn * 8, y + 20); c.closePath(); c.fill();
          c.strokeStyle = G.rgba('#8fd8ff', .65); c.lineWidth = 2.4; c.stroke(); }
        c.strokeStyle = 'rgba(200,214,228,.5)'; c.lineWidth = 3; c.lineCap = 'round';                   // ribs
        for (let i = 0; i < 4; i++) { const yy = y - 42 + i * 26; c.beginPath();
          c.moveTo(x - 56 - w, yy + 8); c.quadraticCurveTo(x, yy - 12 - w * .3, x + 56 + w, yy + 8); c.stroke(); }
        c.strokeStyle = G.rgba('#5fe08a', .8); c.lineWidth = 4; c.beginPath();                          // the diaphragm, flattening as he breathes in
        c.moveTo(x - 58 - w, y + 62); c.quadraticCurveTo(x, y + 92 - deep * 26, x + 58 + w, y + 62); c.stroke();
        G.text(x, y - 86, inn ? sh('Breathing in', 'Breath in') : sh('Breathing out', 'Breath out'),
          {fs: 15, col: inn ? '#8fd8ff' : '#9fb3c2', raw: 1}); G.taken(x - 70, y - 100, 140, 22); }
      { const X = 30, W = 548, row = (y, lab, gap, note, col) => {                                     // what you hear, on each breath
          c.strokeStyle = 'rgba(159,179,194,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, y); c.lineTo(X + W, y); c.stroke();
          const marks = gap > .02 ? [[.18, '#cfdbe4', 'S1'], [.62, '#8fd8ff', 'P2'], [.62 + gap, '#ff9a8a', 'A2']]
            : [[.18, '#cfdbe4', 'S1'], [.62, '#cfdbe4', 'P2 and A2 together']];
          for (const [u, cc, nm] of marks) {
            const xx = X + u * W; c.strokeStyle = cc; c.lineWidth = 4; c.beginPath(); c.moveTo(xx, y - 22); c.lineTo(xx, y + 22); c.stroke();
            if (!G.clean || nm !== 'S1') { G.text(xx, y - 30, nm, {fs: 12, col: cc, raw: 1}); G.taken(xx - 70, y - 44, 140, 18); } }
          G.text(X, y + 44, lab, {al: 'left', fs: 14, col: col, raw: 1}); G.taken(X, y + 32, 250, 20);
          if (!G.clean) G.text(X + W, y + 44, note, {al: 'right', fs: 13, col: col, raw: 1}); };
        row(sh(344, 350), sh('Breathing out: two sounds', 'Out: two sounds'), .1, 'pulmonary first, aortic after it', '#ffb03a');
        row(sh(462, 486), sh('Breathing in: one sound', 'In: one sound'), .005, 'they land on top of each other', '#8fd8ff'); }
      LB(330, 186, sh('Closes last, because its side is late', 'Closes last'), 300, 112, {col: '#ff9a8a'});
      G.label2(146, 186, 'Closes first: the wrong way round', 40, 112, {col: '#8fd8ff'});
      if (!G.clean) G.text(300, 584, 'Normally it is the other way: aortic first, and breathing in widens the gap.',
        {fs: 13, col: '#9fb3c2', raw: 1});
    }
    else if (n === 3) {                                     // ---- opposites: the rule of a plain block
      const A = beat(sh(16, 14), sh(132, 96), sh(288, 586), sh(250, 214),
        {r: 1.6, s: 16, dur: .15, notch: 1, st: 3, tw: 4.5, mmh: 36, base: .34, col: '#8fd8ff'}, sh('V1: a plain block', 'V1: a plain block'));
      const B = beat(sh(310, 14), sh(132, 330), sh(288, 586), sh(250, 214),
        {r: 14, dur: .15, notch: 1, st: -1.6, tw: -4, mmh: 30, base: .74, col: '#ffb03a'}, sh('V6: the same block', 'V6: the same block'));
      G.arrow(A.px(.055), A.base - 6, A.px(.055), A.base + 62, '#8fd8ff', 3, .9);        // V1: the QRS goes down
      G.arrow(A.px(.22), A.base + 6, A.px(.22), A.base - 30, '#8fd8ff', 3, .9);          // and the line goes up
      G.arrow(B.px(.055), B.base + 6, B.px(.055), B.base - 62, am, 3, .9);              // V6: the QRS goes up
      G.arrow(B.px(.22), B.base - 6, B.px(.22), B.base + 26, am, 3, .9);                // and the line goes down
      LB(A.px(.2), A.base - 26, sh('QRS down, so the line goes up', 'QRS down, line up'), sh(150, 300), sh(408, 300), {col: '#8fd8ff', fs: 14});
      LB(B.px(.2), B.base + 22, sh('QRS up, so the line goes down', 'QRS up, line down'), sh(452, 300), sh(408, 556), {col: am, fs: 14});
      if (!G.clean) { const X = 16, Y = 414, W = 582;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y, W, 152, 12); c.fill(); G.taken(X, Y, W, 152);
        c.strokeStyle = G.rgba(g1, .45); c.lineWidth = 1.6; c.stroke();
        G.text(X + 16, Y + 28, 'A PLAIN BLOCK, WITH NO ARTERY CLOSED', {al: 'left', fs: 13, col: g1, raw: 1});
        G.text(X + 16, Y + 56, 'The segment after the QRS and the T wave point AWAY from the main', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 16, Y + 78, 'direction of the QRS. That is what a block does by itself, in everyone.', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 16, Y + 108, 'So a raised line in V1 to V3 is expected here and means nothing on its own:', {al: 'left', fs: 13, col: am, raw: 1});
        G.text(X + 16, Y + 130, 'read with the usual millimeter rule, every one of these blocks looks like an infarction.', {al: 'left', fs: 13, col: am, raw: 1}); }
    }
    else if (n === 4) {                                     // ---- his leads break the rule
      const flash = .55 + .45 * Math.sin(since * 2.6);
      if (!G.clean) {
        const v6 = beat(8, 92, 186, 226, {r: 11, dur: .15, notch: 1, st: 2, tw: 1.6, mmh: 28, base: .68, col: rd}, 'V6 (his)');
        gauge(v6, .2, 2, '2 mm UP', rd);
        const v4 = beat(202, 92, 186, 226, {r: 2, s: 5, dur: .15, notch: 1, st: 4.5, tw: 3, mmh: 26, base: .52, col: rd}, 'V4 (his)');
        gauge(v4, .052, -5, 'S 5 mm', '#8fd8ff'); gauge(v4, .22, 4.5, '4.5 mm up', rd);
        const v2 = beat(396, 92, 186, 226, {r: 2.4, s: 23, dur: .15, notch: 1, st: 3, tw: 4.5, mmh: 40, base: .3, col: g1}, 'V2 (his)');
        gauge(v2, .052, -23, 'S 23 mm', '#8fd8ff'); gauge(v2, .18, 3, '3 mm up', g1);
        c.strokeStyle = G.rgba(rd, flash); c.lineWidth = 2.6; c.beginPath(); c.roundRect(8, 92, 380, 226, 10); c.stroke();
        G.text(101, 336, 'same way: 1 mm is enough', {fs: 12, col: rd, raw: 1}); G.taken(8, 324, 186, 20);
        G.text(295, 336, '4.5 of 5: 0.9', {fs: 12, col: rd, raw: 1}); G.taken(202, 324, 186, 20);
        G.text(489, 336, '3 of 23: 13%, ordinary', {fs: 12, col: g1, raw: 1}); G.taken(396, 324, 186, 20);
        const X = 14, Y = 364, W = 586;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 206, 12); c.fill(); G.taken(X, Y, W, 206);
        c.strokeStyle = G.rgba(rd, .5); c.lineWidth = 1.6; c.stroke();
        G.text(X + 16, Y + 26, 'ANY ONE OF THESE THREE IS ENOUGH', {al: 'left', fs: 13, col: rd, raw: 1});
        const rule = (i, yy, t, mark, col) => { G.text(X + 20, yy, mark, {al: 'left', fs: 16, col: col, raw: 1});
          G.text(X + 46, yy, t, {al: 'left', fs: 14, col: wt, raw: 1}); };
        rule(0, Y + 58, 'Line up 1 mm or more, the same way as the QRS           his V6: 2 mm', '\u2713', rd);
        rule(1, Y + 86, 'Line down 1 mm or more in V1, V2 or V3                        not here', '\u2717', '#9fb3c2');
        rule(2, Y + 114, 'Line up more than a quarter of a deep S wave             his V4: 0.9', '\u2713', rd);
        G.text(X + 16, Y + 150, 'The old third rule asked for 5 mm of elevation and missed most of them; the ratio took its place.',
          {al: 'left', fs: 13, col: am, raw: 1});
        G.text(X + 16, Y + 178, '131 of 26,003 people with an infarction had this block, about 0.5%, and they wait longest for treatment.',
          {al: 'left', fs: 13, col: '#9fb3c2', raw: 1});
      } else {
        const v6 = beat(14, 92, 586, 214, {r: 11, dur: .15, notch: 1, st: 2, tw: 1.6, mmh: 28, base: .68, col: rd}, 'V6: line 2 mm UP');
        gauge(v6, .2, 2, '2 mm up, same way', rd);
        const v4 = beat(14, 330, 586, 214, {r: 2, s: 5, dur: .15, notch: 1, st: 4.5, tw: 3, mmh: 26, base: .52, col: rd}, 'V4: 4.5 mm up after S 5');
        gauge(v4, .052, -5, 'S 5', '#8fd8ff'); gauge(v4, .22, 4.5, '4.5 up, 0.9', rd);
      }
    }
    else {                                                  // ---- the stent, and what stays behind
      const st = cl((since - .5) / 1.1), ball = cl((since - 1.9) / 1.1), open = cl((since - 3.2) / 1.5);
      { const X = sh(16, 14), Y = sh(120, 92), W = sh(296, 586), HH = 150, mid = Y + HH / 2;
        const lum = u => (14 + Math.sin(u * 3.1) * 1.5) * (1 - (1 - open) * .84 * Math.exp(-Math.pow((u - .5) / .16, 2)));
        c.fillStyle = '#5e2a30'; c.beginPath(); c.roundRect(X, Y, W, HH, 26); c.fill();
        c.save(); c.beginPath(); c.roundRect(X + 8, Y + 10, W - 16, HH - 20, 20); c.clip();
        c.fillStyle = '#2a0a10'; c.beginPath();
        for (let i = 0; i <= 60; i++) { const u = i / 60; c.lineTo(X + u * W, mid - lum(u)); }
        for (let i = 60; i >= 0; i--) { const u = i / 60; c.lineTo(X + u * W, mid + lum(u)); } c.closePath(); c.fill();
        if (open < 1) { c.fillStyle = '#7a1d22'; c.beginPath();                                      // the clot that closed it
          c.ellipse(X + W * .5, mid, 46 * (1 - open * .8), 16 * (1 - open * .3), 0, 0, T); c.fill(); }
        if (st > 0) { c.strokeStyle = '#d8e4ee'; c.lineWidth = 3; c.lineCap = 'round';                // the wire
          c.beginPath(); c.moveTo(X + 8, mid); c.lineTo(X + 8 + st * (W - 24), mid); c.stroke(); }
        if (ball > 0 && open < 1) { c.fillStyle = G.rgba('#8fd8ff', .5); c.beginPath();               // the balloon
          c.ellipse(X + W * .5, mid, 52, 6 + ball * 15, 0, 0, T); c.fill();
          c.strokeStyle = '#8fd8ff'; c.lineWidth = 2; c.stroke(); }
        if (open > 0) { c.strokeStyle = G.rgba('#e6eef6', .85); c.lineWidth = 2.6;                    // the stent
          for (let i = 0; i < 9; i++) { const xx = X + W * .5 - 52 + i * 13; c.beginPath();
            c.moveTo(xx, mid - 15); c.lineTo(xx + 7, mid + 15); c.lineTo(xx + 14, mid - 15); c.stroke(); }
          c.beginPath(); c.moveTo(X + W * .5 - 54, mid - 16); c.lineTo(X + W * .5 + 54, mid - 16);
          c.moveTo(X + W * .5 - 54, mid + 16); c.lineTo(X + W * .5 + 54, mid + 16); c.stroke(); }
        for (let i = 0; i < 9; i++) { const u = ((G.t * .26 + i / 9) % 1); if (open < .4 && u > .42) continue;
          G.rbc(X + u * W, mid + (hash(i) - .5) * 16 * (open * .6 + .4), 9, i, '#8e1a22', .9); }
        c.restore();
        c.strokeStyle = '#c06a70'; c.lineWidth = 5; c.beginPath(); c.roundRect(X + 4, Y + 6, W - 8, HH - 12, 22); c.stroke();
        LB(X + W * .5, mid, open > .5 ? sh('Stent in the LAD: blood again', 'Stent in the LAD') : sh('The LAD, closed', 'The LAD, closed'),
          sh(160, 300), sh(96, 74), {col: open > .5 ? g1 : rd}); }
      { const X = sh(330, 14), Y = sh(96, 300), W = sh(268, 586), HH = sh(170, 140);
        const b1 = beat(X, Y, W, HH, {r: 10, dur: .15, notch: 1, st: 2, tw: 1.6, mmh: 26, base: .68, col: rd}, sh('Before: V6, 2 mm up', 'Before: 2 mm up'));
        gauge(b1, .2, 2, sh('2 mm', '2 mm'), rd);
        const b2 = beat(X, Y + HH + sh(34, 22), W, HH, {r: 10, dur: .15, notch: 1, st: .2, tw: -1.4, mmh: 26, base: .68, col: g1},
          sh('After: back on the line', 'After: on the line'));
        if (!G.clean) { c.strokeStyle = G.rgba(am, .8); c.lineWidth = 2; c.beginPath();
          c.moveTo(b2.px(-.075), b2.y + HH - 14); c.lineTo(b2.px(.075), b2.y + HH - 14); c.stroke();
          G.text((b2.px(-.075) + b2.px(.075)) / 2, b2.y + HH - 20, 'still 0.15 s wide', {fs: 12, col: am, raw: 1}); } }
      if (!G.clean) { const X = 16, Y = 306, W = 296;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y, W, 124, 10); c.fill(); G.taken(X, Y, W, 124);
        c.strokeStyle = G.rgba(g1, .45); c.lineWidth = 1.5; c.stroke();
        G.text(X + 14, Y + 26, 'AFTER THE STENT', {al: 'left', fs: 12, col: g1, raw: 1});
        G.text(X + 14, Y + 52, 'Pulse 84, 118/72', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 14, Y + 76, 'Filling pressure 20 to 15', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 14, Y + 100, '5.3 L/min, index 2.6', {al: 'left', fs: 13, col: wt, raw: 1});
        const Y2 = 446;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y2, W, 124, 10); c.fill(); G.taken(X, Y2, W, 124);
        c.strokeStyle = G.rgba(am, .45); c.lineWidth = 1.5; c.stroke();
        G.text(X + 14, Y2 + 26, 'WHAT STAYS', {al: 'left', fs: 12, col: am, raw: 1});
        G.text(X + 14, Y2 + 52, 'The cable is still out.', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 14, Y2 + 76, 'The wide QRS never comes back,', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 14, Y2 + 100, 'so never wait for it to.', {al: 'left', fs: 13, col: am, raw: 1}); }
    }
    // ---------------------------------------------------------------- the strip and his numbers
    { const hr = n === 5 ? 84 : 96, per = 60 / hr, beats = [],
        stv = [.19, .19, .19, -.08, .19, .02][n], tw = [.9, .9, .9, -1.1, .9, .8][n];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, wide: 1, tw: tw, st: stv}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V5, 96/min', 'EKG V5, 96/min', 'EKG V5, 96/min', 'A plain block, V5', 'EKG V5, 96/min', 'EKG V5, 84/min'][n]
        : ['EKG (V5): wide beats, 0.15 s, 96 a minute', 'EKG (V5): his, 96 a minute',
          'EKG (V5): his, 96 a minute', 'EKG (V5): a plain block, for comparison', 'EKG (V5): the line 2 mm up, the same way as the QRS',
          'EKG (V5): after the stent, 84 a minute'][n]); }
    { const rows = [[['Wide beats, 0.15 s', am], ['Pulse 96, BP 104/66'], ['4.5 L/min, index 2.2'], ['His block is four years old', '#9fb3c2']],
        [['Wall between at 40 ms', g1], ['Side wall at 150 ms', am], ['47 mL a beat at 96'], ['Body surface 2.03 m\u00b2', '#9fb3c2']],
        [['Breath out: two sounds', am], ['Breath in: one sound', '#8fd8ff'], ['The aortic valve closes last'], ['A sign you can hear', '#9fb3c2']],
        [['A plain block: opposites', g1], ['V1: QRS down, line up'], ['V6: QRS up, line down'], ['No artery closed', '#9fb3c2']],
        [['V6: line 2 mm up, same way', rd], ['V4: S 5, line 4.5 up (0.9)', rd], ['V2: S 23, line 3 (13%)', g1], ['One of the three is enough', '#9fb3c2']],
        [['Stent in the LAD', g1], ['Pulse 84, BP 118/72'], ['5.3 L/min, index 2.6'], ['QRS still 0.15 s wide', am]]][n];
      G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }
  }
});

// ---- heart:scad: blood between the layers of the artery wall, four weeks after a birth (2027-01-01, for the lesson modules)
S.push({id: 'splitwall', sim: 'heart', lv: 'Organ', title: 'Blood in the wall of the artery, not a plaque',
  zin: 'myo-ap', zout: 'organ',
  kw: /dissection|SCAD|intramural hematoma|false lumen|postpartum|fibromuscular/i,
  src: [['79% narrowed at the first angiogram, 26% later, and 95 of 100 healed after 30 days (JACC Cardiovasc Interv 2019)', P('30826233')],
    ['A stent fails about half the time, and conservative care settles in 90 of 100 (Circ Cardiovasc Interv 2014)', P('25406203')],
    ['Beta blockers and what brings it back: 327 people followed (J Am Coll Cardiol 2017)', P('28838364')],
    ['What is known about it, and the risk around a birth (Circulation 2018)', P('29472380')],
  ],
  steps: [{t: 'Three coats, and no plaque', d: '<b>What you see:</b> the artery down the front of her heart, cut across. An artery wall is three coats, not one. <b>Inside:</b> a lining one cell thick, smooth as glass, which keeps blood from touching anything that would make it clot. <b>The middle:</b> a layer of muscle and elastic sheets that sets how wide the channel is. <b>Outside:</b> a tough coat of collagen with its own tiny feeding vessels running in it, because the wall is too thick to live on the blood rushing past inside.<br><b>What is not here:</b> no cholesterol, no lump, no thin lid. She is 39, never smoked, her LDL is 92 mg/dL, and her arteries have nothing wrong with the lining.<br><b>Who this happens to:</b> mostly women, often around a birth. She is four weeks past her fourth. Pregnancy softens the middle coat and the last weeks load the heart, so the wall is at its weakest just when it is pulled hardest.'},
    {t: 'Blood gets between the coats', d: '<b>What you see:</b> one of those tiny vessels in the outer coat bleeds, and the blood has nowhere to go but <b>between the layers of the wall</b>. It splits them apart along the artery and collects as a dark crescent inside the wall itself.<br><b>The other way it starts:</b> the lining tears, and blood from inside the artery is driven into the wall through the gap. Either way what follows is the same, and on the angiogram they look alike.<br><b>Why this is not a heart attack of the usual kind:</b> nothing clotted on a plaque. The channel is being squeezed shut from within the wall, by her own blood, in an artery that was healthy an hour ago.<br><b>What she feels:</b> sudden severe chest pain at 2 a.m. while breastfeeding, with nausea and sweating. Her troponin is 280 ng/L and rising; this is a true infarction, whatever started it.'},
    {t: 'The channel is pressed flat', d: '<b>What you see:</b> the same artery from the side. The blood in the wall presses the channel flat from the middle of the LAD all the way to the tip: a <b>long, smooth, tapering narrowing</b>, about <b>79%</b>. That is the usual look, and it is given its own name (type 2).<br><b>Beside it, for comparison:</b> a plaque with a clot on it. That one is <b>short and rough</b>, with a ragged edge where the lid tore. A dissection is long and smooth; a plaque is short and rough. On the film, that is the whole difference.<br><b>Her tracing:</b> the line in V2 to V4 is up by about <b>1.5 mm</b>, no more. The channel is narrowed, not gone, so some blood still gets through and the tracing never shows the big lift of a blocked artery.<br><b>Her numbers:</b> pulse 102, 110/70, output 4.5 L/min, index 2.6 on a body surface of 1.74 m².'},
    {t: 'Why a stent makes it worse', d: '<b>What you see:</b> what happens if this is treated like a plaque. The wire, pushed along the artery, <b>slips into the false space</b> between the layers instead of staying in the channel, because the false space is the wider of the two.<br><b>Then the stent:</b> opening it squeezes the blood in the wall <b>up and down the artery, like toothpaste in a tube</b>. The split grows past both ends of the stent, and the part that was still open closes.<br><b>The numbers:</b> in 189 people with this, the procedure <b>failed in 53%</b> of those taken for a stent, and it failed just as often (50%) in those whose artery was still flowing. <b>13 in 100</b> of them needed emergency bypass surgery.<br><b>And if it is left alone:</b> <b>90 of 100</b> had an uneventful stay in hospital, and 10 needed a stent later because the dissection spread. So a stent here is for ongoing pain or shock, not for the picture on the film.'},
    {t: 'The wall heals itself', d: '<b>What you see:</b> the same spot on day 1, day 10 and day 30. The body takes the blood out of the wall the way it clears a bruise, the two layers lie back together, and the channel opens up again.<br><b>Measured:</b> at the first angiogram the narrowing was <b>79%</b>; at the repeat it was down to about <b>26%</b>. Of the repeat angiograms done <b>30 days or more</b> later, <b>95 of 100</b> showed the artery healed.<br><b>Nothing was done to it.</b> No stent, no surgery. She had aspirin and a beta blocker, rest, and time.<br><b>What to watch for while waiting:</b> pain that keeps coming back, a falling pressure, or a rhythm problem. Those are the ones who need the cath lab after all. Everyone else gets better by being left alone, which is the hardest treatment to give.'},
    {t: 'Taking the pull off the wall', d: '<b>What you see:</b> the same artery with each beat. Every heartbeat sends a pressure wave up it, and each wave tugs at the place where the layers have come apart. A fast, hard beat tugs harder and more often.<br><b>The beta blocker does two things:</b> it slows her from <b>102 to 78</b> a minute, which is a quarter fewer tugs in every minute, and it softens the upstroke of each wave so each tug is gentler. Her pressure settles at <b>112/70</b>, output <b>4.9 L/min</b>, index <b>2.8</b>.<br><b>What that is worth:</b> of 327 people followed for about three years, this came back in about <b>10 in 100</b>, and those on a beta blocker had roughly <b>a third the risk</b> of the others. High blood pressure more than doubled it, which is the same idea from the other side: the less the wall is pulled, the better it holds.<br><b>The rest of her care:</b> aspirin, no routine clot-busting drug, and a look at her other arteries, because the same weakness often shows up in the kidney arteries (hers has already been found there).'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; }
    const since = G.t - D.at, n = G.step, sh = (a, b) => G.narrow ? b : a,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u;
    G.bg('#1a1620', '#070b10');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const gs = (d, cc, ss) => Math.exp(-((d - cc) * (d - cc)) / (2 * ss * ss));
    const WALL = '#e8c9a8', MED = '#b4545e', INT = '#ffe9d2', BLD = '#7a1016';
    // one drawn beat on real paper (o: r, s, st and tw in millimeters, dur in seconds)
    const beat = (x, y, w, h, o, nm) => {
      const mm = h / (o.mmh || 26), base = y + h * (o.base || .62), d0 = -.26, d1 = .46, px = d => x + (d - d0) / (d1 - d0) * w, k = (o.dur || .09) / .09;
      c.fillStyle = 'rgba(26,12,14,.96)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip();
      c.strokeStyle = 'rgba(255,128,128,.13)'; c.lineWidth = 1;
      for (let i = -26; i <= 26; i++) { c.beginPath(); c.moveTo(x, base - i * mm); c.lineTo(x + w, base - i * mm); c.stroke(); }
      for (let i = 0; i * .04 < d1 - d0; i++) { c.beginPath(); c.moveTo(px(d0 + i * .04), y); c.lineTo(px(d0 + i * .04), y + h); c.stroke(); }
      c.strokeStyle = 'rgba(255,128,128,.34)'; c.lineWidth = 1.4;
      for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x, base - i * 5 * mm); c.lineTo(x + w, base - i * 5 * mm); c.stroke(); }
      c.strokeStyle = 'rgba(180,196,210,.5)'; c.lineWidth = 1; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(x, base); c.lineTo(x + w, base); c.stroke(); c.setLineDash([]);
      c.strokeStyle = o.col || '#6cf09a'; c.lineWidth = 2.8; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 200; i++) { const q = i / 200, d = d0 + q * (d1 - d0), R = o.r || 0, Sw = o.s || 0;
        let v = 1.1 * gs(d, -.17, .024) - (R > 3 ? .8 : 0) * gs(d, -.022 * k, .008 * k) + R * gs(d, .026 * k, .016 * k) - Sw * gs(d, .034 * k, .017 * k);
        v += (o.st || 0) * Math.max(0, Math.min(1, (d - .092 * k) / .03)) * Math.max(0, Math.min(1, (.36 - d) / .06)) + (o.tw || 0) * gs(d, .3, .052);
        c.lineTo(x + q * w, base - v * mm); }
      c.stroke(); c.restore();
      if (nm) { G.text(x + w / 2, y + 17, nm, {fs: 13, col: o.col || '#a8f0c0', raw: 1}); G.taken(x + 4, y + 4, w - 8, 20); }
      return {mm, base, px, x, y, w, h}; };
    const gauge = (b, dx, mmv, text, col) => { const xx = b.px(dx), y0 = b.base, y1 = b.base - mmv * b.mm;
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx, y1); c.stroke();
      c.beginPath(); c.moveTo(xx - 7, y0); c.lineTo(xx + 7, y0); c.moveTo(xx - 7, y1); c.lineTo(xx + 7, y1); c.stroke();
      if (text) LB(xx, (y0 + y1) / 2, text, xx + 30, y1 - 18, {col: col, fs: 14}); };
    // the artery cut across: channel, lining, muscle coat, outer coat with its own little vessels. hem = how much blood sits in the wall
    const cross = (cx, cy, R, hem, o = {}) => {
      const at = o.at ?? 2.2, med0 = R * .52, med1 = R * .8;
      c.fillStyle = WALL; c.beginPath(); c.arc(cx, cy, R, 0, T); c.fill();                       // outer coat
      c.strokeStyle = 'rgba(120,96,70,.7)'; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 26; i++) { const aa = hash(i) * T, r = R * (.84 + hash(i + 9) * .13);   // collagen fibers in it
        c.strokeStyle = 'rgba(140,112,80,.5)'; c.lineWidth = 1.6; c.beginPath(); c.arc(cx, cy, r, aa, aa + .3); c.stroke(); }
      if (o.vasa !== 0) for (let i = 0; i < 7; i++) { const aa = i / 7 * T + .3, r = R * .9;       // the wall's own little vessels
        c.fillStyle = i === 0 && o.bleed ? '#ff3a34' : '#9c3a44';
        c.beginPath(); c.arc(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r, 5 + hash(i) * 3, 0, T); c.fill();
        c.strokeStyle = 'rgba(255,220,210,.5)'; c.lineWidth = 1.4; c.stroke(); }
      c.fillStyle = MED; c.beginPath(); c.arc(cx, cy, med1, 0, T); c.fill();                      // muscle coat
      c.strokeStyle = 'rgba(255,190,180,.25)'; c.lineWidth = 2;
      for (let i = 0; i < 30; i++) { const aa = i / 30 * T; c.beginPath();                        // muscle cells, wrapped round
        c.arc(cx, cy, med0 + (med1 - med0) * (.25 + (i % 3) * .3), aa, aa + .18); c.stroke(); }
      const ri = med0 * (1 - hem * .55), ox = cx - Math.cos(at) * (med1 - ri) * .72 * hem, oy = cy - Math.sin(at) * (med1 - ri) * .72 * hem;
      if (hem > .01) { c.fillStyle = BLD; c.beginPath(); c.arc(cx, cy, med0 + (med1 - med0) * .72, 0, T); c.fill();   // blood between the layers, with muscle still outside it
        c.strokeStyle = 'rgba(255,140,130,.55)'; c.lineWidth = 2; c.stroke(); }
      c.fillStyle = '#39070d'; c.beginPath(); c.arc(ox, oy, ri, 0, T); c.fill();                  // what is left of the channel
      c.strokeStyle = INT; c.lineWidth = 3; c.stroke();                                           // the lining, pushed across
      for (let i = 0; i < 8; i++) { const u = ((G.t * .45 + i / 8) % 1); if (ri < 10) break;
        G.rbc(ox + (u - .5) * 1.5 * ri, oy + (hash(i) - .5) * ri * .9, Math.min(9, ri * .4), i, '#8e1a22', .95); }
      return {ri, ox, oy, med0, med1, at}; };

    if (n === 0) {                                          // ---- three coats, and no plaque
      const R = sh(186, 176), CX = sh(250, 300), CY = sh(300, 260);
      cross(CX, CY, R, 0);
      LB(CX, CY - R * .52, sh('Lining, one cell thick', 'Lining, one cell'), sh(120, 140), sh(86, 74), {col: INT});
      LB(CX + R * .66, CY + R * .3, sh('Muscle layer: sets how wide it is', 'Muscle layer'), sh(500, 470), sh(430, 486), {col: '#ff9a8a'});
      LB(CX + R * .9, CY - R * .5, sh('Outer coat, with its own tiny vessels', 'Outer coat and its vessels'), sh(470, 430), sh(120, 118), {col: WALL});
      G.label2(CX, CY, 'The channel: wide and smooth', 130, 556, {col: '#ff6a5a'});
      if (!G.clean) { const X = 14, Y = 432, W = 212;
        c.fillStyle = 'rgba(8,16,22,.9)'; c.beginPath(); c.roundRect(X, Y, W, 134, 10); c.fill(); G.taken(X, Y, W, 134);
        c.strokeStyle = G.rgba(g1, .45); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'NO PLAQUE ANYWHERE', {al: 'left', fs: 12, col: g1, raw: 1});
        G.text(X + 12, Y + 50, 'She is 39 and never smoked.', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 74, 'LDL 92 mg/dL.', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 102, 'Four weeks after her fourth', {al: 'left', fs: 13, col: am, raw: 1});
        G.text(X + 12, Y + 124, 'birth: the wall is at its weakest.', {al: 'left', fs: 13, col: am, raw: 1}); }
    }
    else if (n === 1) {                                     // ---- blood gets between the coats
      const grow = cl((since - 1) / 3.4), R = sh(178, 172), CX = sh(236, 290), CY = sh(296, 252);
      const g0 = cross(CX, CY, R, grow, {bleed: 1, at: 2.2});
      { const a = 2.2, r = R * .88, bx = CX + Math.cos(a) * r, by = CY + Math.sin(a) * r;        // the little vessel that bleeds
        if (grow > .04) { c.strokeStyle = G.rgba('#ff3a34', .9); c.lineWidth = 3 + grow * 3; c.lineCap = 'round';
          c.beginPath(); c.moveTo(bx, by); c.lineTo(CX + Math.cos(a) * R * .6, CY + Math.sin(a) * R * .6); c.stroke();
          G.glow(bx, by, 26, '#ff3a34', .3 + grow * .2); } }
      LB(CX + Math.cos(2.2) * R * .88, CY + Math.sin(2.2) * R * .88, sh('A tiny vessel in the wall bleeds', 'A vessel in the wall bleeds'),
        sh(40, 30), sh(468, 500), {col: '#ff3a34'});
      LB(CX + Math.cos(2.2) * R * .66, CY + Math.sin(2.2) * R * .66, sh('Blood between the layers', 'Blood between the layers'),
        sh(440, 330), sh(300, 108), {col: rd});
      LB(CX, CY, sh('The channel, squeezed from inside the wall', 'The channel is squeezed'), sh(430, 300), sh(160, 560), {col: '#ff9a8a', fs: 14});
      if (!G.clean) { const X = 400, Y = 380, W = 200;                                            // the other way it can start
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 186, 10); c.fill(); G.taken(X, Y, W, 186);
        c.strokeStyle = G.rgba(am, .45); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'OR IT STARTS INSIDE', {al: 'left', fs: 12, col: am, raw: 1});
        const mx = X + W / 2, my = Y + 92;                                                        // a small drawing: the lining tears
        c.fillStyle = MED; c.beginPath(); c.roundRect(X + 16, my - 30, W - 32, 60, 8); c.fill();
        c.fillStyle = '#39070d'; c.fillRect(X + 16, my - 12, W - 32, 24);
        c.strokeStyle = INT; c.lineWidth = 2.4; c.beginPath();
        c.moveTo(X + 16, my - 12); c.lineTo(mx - 10, my - 12); c.moveTo(mx + 6, my - 12); c.lineTo(X + W - 16, my - 12); c.stroke();
        c.fillStyle = BLD; c.beginPath(); c.moveTo(mx - 10, my - 12); c.lineTo(mx + 6, my - 12);
        c.lineTo(mx + 26, my - 26); c.lineTo(mx - 24, my - 26); c.closePath(); c.fill();
        G.arrow(mx - 2, my + 4, mx - 2, my - 22, '#ff3a34', 3, .9);
        G.text(X + 12, Y + 150, 'The lining tears and blood', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(X + 12, Y + 172, 'is driven in from the channel.', {al: 'left', fs: 13, col: wt, raw: 1}); }
    }
    else if (n === 2) {                                     // ---- the channel is pressed flat
      const Y0 = sh(96, 90), H0 = sh(148, 150), X0 = 16, W0 = sh(388, 584);                       // her artery, from the side
      const lumen = u => 1 - .79 * Math.sin(Math.PI * cl((u - .22) / .74)) ** .7;                 // long, smooth, 79% narrower
      const tube = (X, Y, W, H, f, col, nm, ncol) => { const mid = Y + H / 2, r0 = H * .2;
        c.fillStyle = '#5e2a30'; c.beginPath(); c.roundRect(X, Y, W, H, 20); c.fill();
        c.save(); c.beginPath(); c.roundRect(X + 6, Y + 8, W - 12, H - 16, 16); c.clip();
        c.fillStyle = MED; c.fillRect(X + 6, Y + 8, W - 12, H - 16);
        c.fillStyle = '#39070d'; c.beginPath();                                                    // the channel left open
        for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - r0 * f(u)); }
        for (let i = 80; i >= 0; i--) { const u = i / 80; c.lineTo(X + u * W, mid + r0 * f(u)); } c.closePath(); c.fill();
        c.strokeStyle = INT; c.lineWidth = 2.2; c.stroke();
        if (col) { c.fillStyle = col; c.beginPath();                                               // what is pressing on it
          for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - r0 * f(u) - 1); }
          for (let i = 80; i >= 0; i--) { const u = i / 80; c.lineTo(X + u * W, mid - r0 * 2.1); } c.closePath(); c.fill(); }
        for (let i = 0; i < 9; i++) { const u = ((G.t * .3 + i / 9) % 1); G.rbc(X + u * W, mid + (hash(i) - .5) * 10 * f(u), Math.min(9, 9 * f(u) + 2), i, '#8e1a22', .9); }
        c.restore();
        c.strokeStyle = '#c06a70'; c.lineWidth = 4; c.beginPath(); c.roundRect(X + 3, Y + 5, W - 6, H - 10, 17); c.stroke();
        if (nm) { G.text(X + W / 2, Y + H + 20, nm, {fs: 13, col: ncol || wt, raw: 1}); G.taken(X + 10, Y + H + 8, W - 20, 20); } };
      tube(X0, Y0, W0, H0, lumen, BLD, sh('Hers: long, smooth, from the middle of the LAD to the tip', 'Hers: long and smooth'), rd);
      tube(X0, Y0 + H0 + sh(56, 74), W0, H0, u => 1 - .78 * Math.exp(-Math.pow((u - .46) / .055, 2)), null,
        sh('A plaque with a clot: short, rough, an edge where the lid tore', 'A plaque with a clot: short'), '#9fb3c2');
      { const Y1 = Y0 + H0 + sh(56, 74), mid = Y1 + H0 / 2;                                        // the plaque itself
        c.save(); c.beginPath(); c.roundRect(X0 + 6, Y1 + 8, W0 - 12, H0 - 16, 16); c.clip();
        c.fillStyle = '#e8d49a'; c.beginPath(); c.ellipse(X0 + W0 * .46, mid - H0 * .2, 34, 14, 0, 0, T); c.fill();
        c.fillStyle = '#7a1016'; c.beginPath(); c.ellipse(X0 + W0 * .46, mid - H0 * .06, 22, 10, .2, 0, T); c.fill();
        c.strokeStyle = '#ffd9b0'; c.lineWidth = 2.4; c.beginPath();
        c.moveTo(X0 + W0 * .38, mid - H0 * .1); c.lineTo(X0 + W0 * .44, mid - H0 * .26); c.moveTo(X0 + W0 * .49, mid - H0 * .3); c.lineTo(X0 + W0 * .54, mid - H0 * .1); c.stroke();
        c.restore(); }
      LB(X0 + W0 * .56, Y0 + H0 * .3, sh('Blood in the wall, pressing the channel flat', 'Blood in the wall'), sh(420, 300), sh(96, 56), {col: rd});
      if (!G.clean) { const b = beat(412, 330, 186, 200, {r: 9, dur: .09, st: 1.5, tw: 3, mmh: 26, base: .66, col: g1}, 'Her V3');
        gauge(b, .2, 1.5, '1.5 mm up', g1);
        G.text(505, 548, 'narrowed, not gone', {fs: 12, col: '#9fb3c2', raw: 1}); G.taken(412, 536, 186, 20); }
    }
    else if (n === 3) {                                     // ---- why a stent makes it worse
      const wire = cl((since - .4) / 1.4), blow = cl((since - 1.9) / 1.3), spread = cl((since - 3.1) / 1.6);
      const X = 16, Y = sh(104, 96), W = sh(384, 584), H = sh(196, 200), mid = Y + H / 2;
      c.fillStyle = '#5e2a30'; c.beginPath(); c.roundRect(X, Y, W, H, 24); c.fill();
      c.save(); c.beginPath(); c.roundRect(X + 8, Y + 10, W - 16, H - 20, 18); c.clip();
      c.fillStyle = MED; c.fillRect(X + 8, Y + 10, W - 16, H - 20);
      const half = H * .17, bulge = u => (.5 + .5 * Math.sin(Math.PI * cl((u - .12) / .76))) * (1 + spread * .5);
      c.fillStyle = BLD; c.beginPath();                                                            // the false space, inside the wall
      for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - half * .3 - half * 1.5 * bulge(u) * (1 + blow * .5)); }
      for (let i = 80; i >= 0; i--) { const u = i / 80; c.lineTo(X + u * W, mid - half * .3); } c.closePath(); c.fill();
      c.fillStyle = '#39070d'; c.beginPath();                                                      // what is left of the channel
      for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - half * .3); }
      for (let i = 80; i >= 0; i--) { const u = i / 80; c.lineTo(X + u * W, mid + half * (1 - .5 * bulge(u) * blow)); } c.closePath(); c.fill();
      c.strokeStyle = INT; c.lineWidth = 2.6; c.beginPath();                                       // the torn-off lining between them
      for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - half * .3); } c.stroke();
      if (wire > 0) { c.strokeStyle = '#d8e4ee'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath();   // the wire slips into the false space
        c.moveTo(X + 10, mid + half * .4);
        const wx = X + 10 + wire * (W - 30); c.quadraticCurveTo(X + W * .2, mid + half * .2, Math.min(wx, X + W * .3), mid - half * .5);
        if (wire > .35) c.lineTo(wx, mid - half * .3 - half * 1.1 * bulge((wx - X) / W)); c.stroke(); }
      if (blow > 0) { c.strokeStyle = G.rgba('#e6eef6', .9); c.lineWidth = 2.6;                    // the stent, opening in the wrong place
        for (let i = 0; i < 8; i++) { const sx = X + W * .42 - 54 + i * 15, hh = 6 + blow * 12; c.beginPath();
          c.moveTo(sx, mid - half * .3 - hh); c.lineTo(sx + 8, mid - half * .3 + hh * .3); c.lineTo(sx + 16, mid - half * .3 - hh); c.stroke(); } }
      if (spread > .05) { const aa = .3 + spread * .7;                                        // squeezed up and down the artery
        G.arrow(X + W * .34, mid - half * 1.1, X + W * .08, mid - half * 1.7 - spread * 14, rd, 5, aa);
        G.arrow(X + W * .52, mid - half * 1.1, X + W * .86, mid - half * 1.7 - spread * 14, rd, 5, aa); }
      c.restore();
      c.strokeStyle = '#c06a70'; c.lineWidth = 5; c.beginPath(); c.roundRect(X + 4, Y + 6, W - 8, H - 12, 20); c.stroke();
      LB(X + W * .42, mid - half * 1.3, sh('The stent squeezes the blood along the wall', 'The stent squeezes it along'),
        sh(180, 300), sh(68, 56), {col: rd, fs: 14});
      LB(X + W * .26, mid + half * .5, sh('The wire takes the wider way: the false space', 'The wire takes the false space'),
        sh(160, 300), sh(348, 330), {col: '#d8e4ee', fs: 14});
      if (!G.clean) { const BX = 412, BY = 104;
        const panel = (y, col, rows) => { c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(BX, y, 186, 130, 10); c.fill();
          G.taken(BX, y, 186, 130); c.strokeStyle = G.rgba(col, .45); c.lineWidth = 1.5; c.stroke();
          rows.forEach(([dy, t, fs, cc]) => G.text(BX + 12, y + dy, t, {al: 'left', fs: fs, col: cc || wt, raw: 1})); };
        panel(BY, rd, [[24, 'IF IT IS STENTED', 12, rd], [50, 'It fails in 53 of 100,', 13], [72, 'and in 50 of 100 even', 13],
          [94, 'when the artery still flows.', 13], [118, '13 in 100 needed bypass.', 12, am]]);
        panel(BY + 146, g1, [[24, 'IF IT IS LEFT ALONE', 12, g1], [50, '90 of 100 had an', 13], [72, 'uneventful stay,', 13],
          [94, 'and 10 needed a stent later', 13], [118, 'because the split spread.', 12, am]]);
        G.text(BX + 93, BY + 300, 'So a stent is for pain that', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(BX + 93, BY + 322, 'will not stop, or for shock.', {fs: 12, col: '#9fb3c2', raw: 1});
        G.taken(BX, BY + 288, 186, 46); }
    }
    else if (n === 4) {                                     // ---- the wall heals itself
      const u = (since % 9) / 9, day = u < .34 ? 1 : u < .67 ? 10 : 30, hem = day === 1 ? .92 : day === 10 ? .5 : .14;
      if (!G.clean) { const R = 90;                                                                // three cuts across, side by side
        [[1, .92, 106], [10, .5, 300], [30, .14, 494]].forEach(([d, h, cx]) => {
          cross(cx, 208, R, h, {at: 2.2, vasa: 0});
          G.text(cx, 348, 'Day ' + d, {fs: 16, col: d === 30 ? g1 : d === 1 ? rd : am, raw: 1}); G.taken(cx - 54, 336, 108, 22);
          G.text(cx, 372, d === 1 ? '79% narrowed' : d === 10 ? 'about half of it gone' : '26% narrowed', {fs: 12, col: '#9fb3c2', raw: 1});
          G.taken(cx - 78, 360, 156, 20); });
        const X = 16, Y = 404, W = 582;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 162, 12); c.fill(); G.taken(X, Y, W, 162);
        c.strokeStyle = G.rgba(g1, .45); c.lineWidth = 1.6; c.stroke();
        G.text(X + 16, Y + 28, 'THE BODY CLEARS IT THE WAY IT CLEARS A BRUISE', {al: 'left', fs: 13, col: g1, raw: 1});
        G.text(X + 16, Y + 58, 'At the first angiogram the narrowing was 79%. At the repeat it was about 26%.', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 16, Y + 84, 'Of the repeats done 30 days or more later, 95 of 100 showed the artery healed.', {al: 'left', fs: 14, col: wt, raw: 1});
        G.text(X + 16, Y + 116, 'Nothing was done to it: aspirin, a beta blocker, rest and time.', {al: 'left', fs: 13, col: am, raw: 1});
        G.text(X + 16, Y + 142, 'Pain that keeps coming back, a falling pressure or a rhythm problem: those go to the cath lab.', {al: 'left', fs: 13, col: '#9fb3c2', raw: 1});
      } else { const R = 150;                                                                       // on a phone: one cut at a time, big
        cross(300, 250, R, hem, {at: 2.2, vasa: 0});
        G.text(300, 442, 'Day ' + day, {fs: 22, col: day === 30 ? g1 : day === 1 ? rd : am, raw: 1}); G.taken(200, 424, 200, 30);
        G.text(300, 486, day === 1 ? '79% narrowed' : day === 10 ? 'half of it gone' : '26%: healed', {fs: 18, col: wt, raw: 1}); G.taken(170, 468, 260, 26);
        G.text(300, 536, '95 of 100 heal by 30 days', {fs: 17, col: g1, raw: 1}); G.taken(150, 518, 300, 26); }
    }
    else {                                                  // ---- taking the pull off the wall
      const per = 3.4, ph = (since % per) / per, fast = ph < .5, hr = fast ? 102 : 78;             // before, then after
      const X = 16, Y = sh(112, 100), W = sh(388, 584), H = 150, mid = Y + H / 2, beatU = ((G.t * (hr / 60)) % 1);
      c.fillStyle = '#5e2a30'; c.beginPath(); c.roundRect(X, Y, W, H, 22); c.fill();
      c.save(); c.beginPath(); c.roundRect(X + 8, Y + 10, W - 16, H - 20, 16); c.clip();
      c.fillStyle = MED; c.fillRect(X + 8, Y + 10, W - 16, H - 20);
      c.fillStyle = BLD; c.beginPath();                                                            // the split, still there
      for (let i = 0; i <= 80; i++) { const u = i / 80; c.lineTo(X + u * W, mid - 14 - 22 * Math.sin(Math.PI * cl((u - .15) / .7))); }
      for (let i = 80; i >= 0; i--) { const u = i / 80; c.lineTo(X + u * W, mid - 14); } c.closePath(); c.fill();
      c.fillStyle = '#39070d'; c.fillRect(X + 8, mid - 14, W - 16, 30);
      c.strokeStyle = INT; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X + 8, mid - 14); c.lineTo(X + W - 8, mid - 14); c.stroke();
      { const px = X + beatU * W;                                                                  // the pressure wave running up it
        const amp = fast ? 1 : .55; c.fillStyle = G.rgba(fast ? rd : g1, .35 * amp + .2);
        c.beginPath(); c.ellipse(px, mid + 2, 26 + 16 * amp, 15, 0, 0, T); c.fill();
        c.strokeStyle = G.rgba(fast ? rd : g1, .8); c.lineWidth = 2.4; c.stroke();
        if (Math.abs(beatU - .5) < .14) { c.strokeStyle = G.rgba(fast ? rd : g1, (1 - Math.abs(beatU - .5) / .14) * .8); c.lineWidth = 3;
          for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(X + W * .5, mid - 26, 18 + i * 14 + (1 - Math.abs(beatU - .5) / .14) * 16, Math.PI, T); c.stroke(); } } }
      for (let i = 0; i < 8; i++) { const u = ((G.t * (fast ? .5 : .34) + i / 8) % 1); G.rbc(X + u * W, mid + 2 + (hash(i) - .5) * 14, 8, i, '#8e1a22', .9); }
      c.restore();
      c.strokeStyle = '#c06a70'; c.lineWidth = 5; c.beginPath(); c.roundRect(X + 4, Y + 6, W - 8, H - 12, 18); c.stroke();
      G.text(X + W / 2, Y + H + 24, fast ? sh('Before: 102 a minute, a hard tug on the split', 'Before: 102 a minute')
        : sh('After the beta blocker: 78 a minute, and a softer tug', 'After: 78 a minute'), {fs: 15, col: fast ? rd : g1, raw: 1});
      G.taken(X, Y + H + 10, W, 26);
      { const PY = sh(330, 330), PW = sh(384, 584);                                                 // the upstroke of each wave
        c.fillStyle = 'rgba(4,10,12,.92)'; c.fillRect(X, PY, PW, 128); G.taken(X, PY, PW, 128);
        const wave = (col, rate, steep, a) => { c.strokeStyle = col; c.lineWidth = 2.6; c.globalAlpha = a; c.beginPath();
          for (let i = 0; i <= 300; i++) { const q = i / 300, t = q * 3.2, d = (t * rate / 60) % 1;
            const v = Math.exp(-Math.pow((d - .12) / (.05 * steep), 2)) * 1 + .34 * Math.exp(-Math.pow((d - .3) / .1, 2)) + .12;
            const yy = PY + 112 - v * 86; i ? c.lineTo(X + q * PW, yy) : c.moveTo(X + q * PW, yy); }
          c.stroke(); c.globalAlpha = 1; };
        wave(rd, 102, 1, fast ? 1 : .25); wave(g1, 78, 1.7, fast ? .25 : 1);
        G.text(X + 10, PY + 16, fast ? sh('Pressure wave: 102 a minute, steep', 'Wave: 102, steep') : sh('Pressure wave: 78 a minute, softer', 'Wave: 78, softer'),
          {al: 'left', fs: 14, col: fast ? rd : g1, raw: 1, w: 400}); }
      if (!G.clean) { const BX = 412, BY = 112;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(BX, BY, 186, 182, 10); c.fill(); G.taken(BX, BY, 186, 182);
        c.strokeStyle = G.rgba(g1, .45); c.lineWidth = 1.5; c.stroke();
        G.text(BX + 12, BY + 24, 'WHAT IT IS WORTH', {al: 'left', fs: 12, col: g1, raw: 1});
        G.text(BX + 12, BY + 50, '327 people, three years:', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(BX + 12, BY + 74, 'it came back in 10 of 100.', {al: 'left', fs: 13, col: wt, raw: 1});
        G.text(BX + 12, BY + 102, 'On a beta blocker, about a', {al: 'left', fs: 13, col: g1, raw: 1});
        G.text(BX + 12, BY + 124, 'third of that risk.', {al: 'left', fs: 13, col: g1, raw: 1});
        G.text(BX + 12, BY + 152, 'High blood pressure more', {al: 'left', fs: 13, col: am, raw: 1});
        G.text(BX + 12, BY + 174, 'than doubled it.', {al: 'left', fs: 13, col: am, raw: 1}); }
    }
    // ---------------------------------------------------------------- the strip and her numbers
    { const hr = n === 5 ? 78 : 102, per = 60 / hr, beats = [];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, tw: 1, st: n === 5 ? .02 : .083}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? ['EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 102/min', 'EKG V3, 78/min'][n]
        : ['EKG (V3): 102 a minute', 'EKG (V3): 102 a minute, the line just lifting', 'EKG (V3): about 1.5 mm up, no more',
          'EKG (V3): unchanged while the wire goes in', 'EKG (V3): 102 a minute', 'EKG (V3): 78 a minute after the beta blocker'][n]); }
    { const rows = [[['Three coats, no plaque', g1], ['Lining, muscle, outer coat'], ['39, never smoked, LDL 92'], ['Four weeks after a birth', '#9fb3c2']],
        [['Blood between the layers', rd], ['A tiny vessel in the wall bleeds'], ['or the lining tears'], ['Troponin 280 and rising', '#9fb3c2']],
        [['Long, smooth, 79% narrower', rd], ['Middle of the LAD to the tip'], ['V3 about 1.5 mm up'], ['4.5 L/min, index 2.6', '#9fb3c2']],
        [['A stent can make it worse', rd], ['It fails in 53 of 100'], ['90 of 100 settle without one', g1], ['Stent for pain or shock only', '#9fb3c2']],
        [['Day 1, day 10, day 30', g1], ['79% down to about 26%'], ['95 of 100 healed by 30 days', g1], ['Aspirin, beta blocker, time', '#9fb3c2']],
        [['Pulse 102 to 78, BP 112/70', g1], ['4.9 L/min, index 2.8'], ['A softer tug on the split'], ['It comes back in 10 of 100', am]]][n];
      G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }
  }
});

// ---- heart:atypmi: a heart attack with no pain, because the nerve that should report it is worn out (2027-01-01, for the lesson modules)
S.push({id: 'quietheart', sim: 'heart', lv: 'Organ', title: 'A heart attack that never hurt',
  zin: 'myo-ap', zout: 'organ',
  kw: /silent|no chest pain|atypical|diabetic neuropathy|referred|vagal|bradycardia|inferior/i,
  src: [['142,445 of 434,877 arrived without chest pain: who they were and what happened to them (JAMA 2000)', P('10866870')],
    ['What long diabetes does to the nerves of the heart (Circulation 2007)', P('17242296')],
    ['Most of the vagal endings sit in the bottom wall: why it slows the heart (Circulation 1983)', P('6825235')],
    ['The 2021 guideline on chest pain, which asks for plain words instead of "atypical"', P('34756653')],
  ],
  steps: [{t: 'The artery at the bottom closes', d: '<b>What you see:</b> her heart from the front, with the <b>right coronary artery</b> running down the groove on the right side of the heart and around onto the bottom wall. It feeds that bottom wall and, in most people, the sinus node and the AV node as well. A clot has closed it, and the muscle beyond is turning pale.<br><b>How long it has been closed:</b> her symptoms started at 6 a.m. and she arrived at 4 p.m. That is <b>ten hours</b>, and by then most of the muscle in that territory is already dead. Her troponin I is 6.4 ng/mL, her ST segments are up 2 mm in II, III and aVF, and the line in aVL is pulled down.<br><b>Why she waited:</b> she felt tired, sweaty and sick with what she thought was indigestion, and nothing hurt. Her granddaughter brought her in.<br><b>How common that is:</b> of 434,877 people with a heart attack, <b>142,445 (33%) had no chest pain at all</b>. They were seven years older, more often women, and more often had diabetes. They took 7.9 hours to reach hospital instead of 5.3.'},
    {t: 'How a heart normally reports pain', d: '<b>What you see:</b> a healthy pain nerve, magnified, where it ends among the muscle cells. Muscle with no oxygen cannot burn sugar properly, so it makes <b>acid</b>, and it releases <b>bradykinin</b> and adenosine. Those land on the bare ending of the nerve, open its channels, and it fires.<br><b>Where the signal goes:</b> up the nerve with the sympathetic fibers, into the spinal cord at the level of the first to the fifth chest segments, up the cord, and into the brain, which reports it as a heavy pressure in the chest.<br><b>Why it is only a rough report:</b> the heart has nothing like the fine nerve supply of the skin. It has few endings and they are spread thin, which is why cardiac pain is hard to point to with a finger, and why it is so often felt somewhere else entirely.<br><b>This is the system that is supposed to warn her</b>, and it is the one part of her that has been failing quietly for years.'},
    {t: 'Her nerve, after 25 years of high sugar', d: '<b>What you see:</b> the same nerve in her. It is <b>thin and patchy</b>, its insulating sheath broken in places, with lengths of it simply gone. The tiny vessel that feeds the nerve itself is narrowed, so the nerve is short of oxygen even when nothing else is wrong.<br><b>Why:</b> 25 years of diabetes with an A1c of <b>9.4%</b>. High sugar damages nerves in two ways at once: it poisons them directly, and it narrows the little vessels that keep them alive. The longest nerves go first, which is why she has lost feeling in both feet; the nerves of the heart go the same way.<br><b>What reaches the brain:</b> a few signals out of many. Not enough to be read as pain, but enough to be read as something wrong: <b>tired, sweaty, sick</b>.<br><b>This is why she is on gabapentin</b>, a drug for damaged nerves. Her record already said her nerves were failing; it was simply not joined up with her heart.'},
    {t: 'Why the upper back, and why "indigestion"', d: '<b>What you see:</b> the spinal cord where the few surviving signals arrive. The fibers from the heart end on <b>the same cord cells</b> that take the skin of the upper back and chest, and the fibers from the upper belly land a segment or two below.<br><b>What the brain makes of it:</b> the brain has no separate line from the heart and has never learned to read one. It assigns the signal to the place it usually comes from, so it is felt as <b>an ache between the shoulder blades</b> or as <b>indigestion</b>.<br><b>Her bottom wall makes that worse:</b> it sits on the diaphragm, next to the stomach, and its nerves enter the cord at the same levels as the upper belly. A heart attack of the bottom wall is the one that most often feels like the stomach.<br><b>So her "indigestion" is not a wrong guess</b>: it is exactly what this wiring produces. The mistake would be to treat it as a stomach and not take a tracing.'},
    {t: 'The same wall slows her heart', d: '<b>What you see:</b> why her rate is <b>54</b>. The bottom wall of the heart carries most of the endings that belong to the <b>vagus nerve</b>, the brake on the heart. When that wall is starved and stretched, those endings fire, the brake comes on hard, and the sinus node slows while the vessels widen and the pressure falls. Her blood pressure is 108/66.<br><b>And there is a second reason:</b> the same right coronary artery feeds the sinus node and the AV node in most people, so both are short of blood at the same time. Slowing from the reflex and slowing from a starved node arrive together.<br><b>What to do about it:</b> not much, if she is perfusing. Atropine if the rate is low enough to drop her pressure or her consciousness. The thing to avoid is nitroglycerin before looking at the right-sided leads, because if the right ventricle is involved too, she depends on filling and her pressure will fall through the floor.<br><b>Her numbers now:</b> 54 a minute, 108/66, output <b>4.1 L/min</b>, index <b>2.3</b>, mixed venous oxygen 62%.'},
    {t: 'The artery open again', d: '<b>What you see:</b> a wire through the clot, a balloon, a stent, and the bottom wall pink again at the edges. Her rate climbs to <b>72</b>, her pressure to <b>118/70</b>, output to <b>4.9 L/min</b>, index <b>2.7</b>: the brake lets go as the wall is fed, and the nodes get their blood back.<br><b>What does not come back:</b> the muscle that died in ten hours. That is the cost of a warning system that could not speak.<br><b>The number that matters for the next patient:</b> people who arrive without chest pain are far less likely to be given clot treatment, aspirin or a beta blocker, and <b>23 of every 100 died in hospital, against 9 of every 100</b> who arrived with pain. Almost none of that gap is about the size of the infarction; it is about the delay.<br><b>What to take from her:</b> in a woman, an older person or someone with long diabetes, tiredness, sweating, sickness or an ache in the back is reason enough for a tracing within ten minutes. Do not wait for pain that the nerve can no longer send.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; }
    const since = G.t - D.at, n = G.step, sh = (a, b) => G.narrow ? b : a,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u;
    G.bg('#151b24', '#070b10');
    // on a narrow frame only two or three labels are left, so they are written larger
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const PALE = '#cfa9a2', MUS = '#8e2834', NRV = '#ffe9a8', SICK = '#b5a177';
    // a box with a title and lines of text
    const panel = (x, y, w, lines, ttl, col) => { const h = 22 + lines.length * 22 + (ttl ? 16 : 0);
      c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); G.taken(x, y, w, h);
      c.strokeStyle = G.rgba(col, .5); c.lineWidth = 1.5; c.stroke();
      if (ttl) G.text(x + 12, y + 22, ttl, {al: 'left', fs: 12, col: col, raw: 1});
      lines.forEach(([s, cc], i) => G.text(x + 12, y + (ttl ? 48 : 26) + i * 22, s, {al: 'left', fs: 13, col: cc || wt, raw: 1}));
      return h; };
    // her heart from the front: the right coronary artery runs down the right groove and around onto the bottom wall
    const frontHeart = (cx, cy, R, pale) => {
      const path = () => { c.beginPath(); c.moveTo(cx - R * .54, cy - R * .76);
        c.bezierCurveTo(cx - R * 1.02, cy - R * .34, cx - R * .86, cy + R * .44, cx - R * .14, cy + R * .95);
        c.bezierCurveTo(cx + R * .44, cy + R * .6, cx + R * .88, cy + R * .16, cx + R * .78, cy - R * .46);
        c.bezierCurveTo(cx + R * .66, cy - R * .92, cx - R * .06, cy - R * 1.0, cx - R * .54, cy - R * .76); c.closePath(); };
      c.fillStyle = '#b4565e'; c.beginPath(); c.roundRect(cx - R * .08, cy - R * 1.46, R * .3, R * .76, R * .14); c.fill();   // aorta
      c.fillStyle = '#5a7fa8'; c.beginPath(); c.roundRect(cx - R * .5, cy - R * 1.36, R * .3, R * .66, R * .14); c.fill();    // pulmonary artery
      c.fillStyle = '#9c3c46'; c.beginPath(); c.ellipse(cx - R * .62, cy - R * .64, R * .3, R * .24, -.3, 0, T); c.fill();    // right atrium
      c.fillStyle = MUS; path(); c.fill();
      c.save(); path(); c.clip();
      for (let q = 0; q < 4; q++) { c.fillStyle = G.rgba(PALE, .3 * pale);                      // the bottom wall, going pale, its edge soft
        c.beginPath(); c.ellipse(cx + R * .02, cy + R * .86, R * (.98 - q * .05), R * (.52 - q * .05), -.1, 0, T); c.fill(); }
      c.strokeStyle = 'rgba(255,196,186,.17)'; c.lineWidth = 2.6;                                // muscle fibers running round the heart
      for (let i = 0; i < 13; i++) { const yy = cy - R * .92 + i * R * .16; c.beginPath();
        c.moveTo(cx - R * 1.1, yy); c.quadraticCurveTo(cx, yy + R * .22, cx + R * 1.1, yy - R * .08); c.stroke(); }
      c.strokeStyle = 'rgba(232,206,150,.17)'; c.lineWidth = R * .07; c.lineCap = 'round';       // fat in the groove between the ventricles
      c.beginPath(); c.moveTo(cx + R * .18, cy - R * .74); c.quadraticCurveTo(cx + R * .06, cy + R * .16, cx - R * .08, cy + R * .78); c.stroke();
      c.strokeStyle = 'rgba(150,50,54,.4)'; c.lineWidth = R * .03;                                  // and the artery that runs down it
      c.beginPath(); c.moveTo(cx + R * .18, cy - R * .74); c.quadraticCurveTo(cx + R * .06, cy + R * .16, cx - R * .08, cy + R * .78); c.stroke();
      c.restore();
      c.strokeStyle = '#c0666c'; c.lineWidth = 4; path(); c.stroke();
      return {cx, cy, R, rca: [[cx - R * .22, cy - R * .6], [cx - R * .64, cy - R * .24], [cx - R * .54, cy + R * .3],
        [cx - R * .06, cy + R * .64], [cx + R * .42, cy + R * .4]]}; };
    // a heart muscle cell: cross striations, the discs where cells join, one nucleus
    const myocyte = (x, y, w, h, col) => { c.save();
      c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, h * .34); c.fill();
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, h * .34); c.clip();
      c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 3;
      for (let q = 0; q * 12 < w; q++) { c.beginPath(); c.moveTo(x + 7 + q * 12, y); c.lineTo(x + 7 + q * 12, y + h); c.stroke(); }
      c.strokeStyle = 'rgba(120,36,46,.9)'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(x + w - 7, y); c.lineTo(x + w - 7, y + h); c.stroke(); c.restore();
      c.strokeStyle = 'rgba(255,200,190,.45)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, w, h, h * .34); c.stroke();
      c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(x + w * .4, y + h * .5, w * .08, h * .24, 0, 0, T); c.fill(); c.restore(); };
    // a nerve: a fiber with its sheath, endings at one end, signals running along it. sick = how worn out it is
    const nerve = (x0, y0, x1, y1, sick, spikes) => {
      const seg = 40, pts = []; for (let i = 0; i <= seg; i++) { const u = i / seg;
        pts.push([lp(x0, x1, u), lp(y0, y1, u) + Math.sin(u * 7 + x0) * 5]); }
      c.strokeStyle = G.mix(NRV, '#4a4236', sick * .7); c.lineWidth = 9 - sick * 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.stroke();
      for (let i = 2; i < seg - 1; i += 4) { if (sick > .2 && hash(i + 3) < sick * .7) continue;     // the sheath, in lengths
        c.strokeStyle = G.mix('#fff6e0', '#6a5a3a', sick * .6); c.lineWidth = 13 - sick * 5;
        c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 2][0], pts[i + 2][1]); c.stroke(); }
      for (const s of spikes || []) { const p = pts[Math.min(seg, Math.round((s % 1) * seg))]; G.dot(p[0], p[1], 7, '#ffd23c', 14); }
      return pts; };
    // the brain, seen from the side
    const brain = (bx, by, r) => { c.fillStyle = '#c9b6c4'; c.beginPath(); c.ellipse(bx, by, r, r * .78, -.2, 0, T); c.fill();
      c.strokeStyle = 'rgba(90,70,86,.6)'; c.lineWidth = 2.6;
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(bx - r * .8 + i * r * .33, by - r * .62);
        c.quadraticCurveTo(bx - r * .62 + i * r * .33, by, bx - r * .8 + i * r * .33, by + r * .62); c.stroke(); }
      c.fillStyle = '#b09aa8'; c.beginPath(); c.ellipse(bx + r * .62, by + r * .52, r * .28, r * .2, -.3, 0, T); c.fill(); };
    // the spinal cord cut across, dorsal horn up and to the left
    const cord = (sx, sy, R) => { c.fillStyle = '#ddd2c6'; c.beginPath(); c.ellipse(sx, sy, R, R * .88, 0, 0, T); c.fill();
      c.strokeStyle = 'rgba(120,108,96,.85)'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = '#8a7d72'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = R * .3;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(sx + s * R * .26, sy - R * .4);             // the narrow horn that takes the incoming fibers
        c.quadraticCurveTo(sx + s * R * .14, sy - R * .18, sx + s * R * .1, sy);
        c.quadraticCurveTo(sx + s * R * .2, sy + R * .18, sx + s * R * .38, sy + R * .28); c.stroke(); }
      c.lineWidth = R * .2; c.beginPath(); c.moveTo(sx - R * .1, sy); c.lineTo(sx + R * .1, sy); c.stroke();
      c.fillStyle = '#5f554d'; c.beginPath(); c.arc(sx, sy, R * .07, 0, T); c.fill(); };

    if (n === 0) {                                          // ---- the artery at the bottom closes
      const pale = cl((since - 1) / 4), H = frontHeart(sh(250, 290), sh(300, 290), sh(160, 180), pale);
      G.duct(H.rca, 7, {wall: '#c4666a', lum: '#5a0e16', wt: 5});
      const b = G.along(H.rca, .45);
      for (let i = 0; i < 6; i++) { const u = ((G.t * .22 + i / 6) % 1) * .4;                      // blood stops at the clot
        const q = G.along(H.rca, u); if (q) G.rbc(q[0], q[1], 8, i, '#8e1a22', .9); }
      c.fillStyle = '#6e0d14'; c.beginPath(); c.ellipse(b[0], b[1], 17, 12, .9, 0, T); c.fill();   // the clot
      c.strokeStyle = 'rgba(255,120,110,.65)'; c.lineWidth = 2; c.stroke();
      LB(b[0], b[1], sh('A clot in the right coronary artery', 'Clot in the right artery'), sh(130, 130), sh(96, 86), {col: rd});
      LB(H.cx + H.R * .1, H.cy + H.R * .84, sh('The bottom wall, turning pale', 'The bottom wall, pale'),
        sh(300, 320), sh(552, 556), {col: PALE});
      G.label2(H.cx - H.R * .78, H.cy - H.R * .3, 'Right coronary artery', 130, 200, {col: '#ffb9a0'});
      if (!G.clean) { const X = 430, Y = 84, W = 174;                                              // the clock
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 156, 10); c.fill(); G.taken(X, Y, W, 156);
        c.strokeStyle = G.rgba(am, .5); c.lineWidth = 1.5; c.stroke();
        const ccx = X + W / 2, ccy = Y + 64;
        c.strokeStyle = am; c.lineWidth = 3; c.beginPath(); c.arc(ccx, ccy, 40, 0, T); c.stroke();
        for (let i = 0; i < 12; i++) { const a = i / 12 * T; c.beginPath();
          c.moveTo(ccx + Math.cos(a) * 33, ccy + Math.sin(a) * 33); c.lineTo(ccx + Math.cos(a) * 40, ccy + Math.sin(a) * 40); c.stroke(); }
        c.lineWidth = 4; c.beginPath(); c.moveTo(ccx, ccy);
        const hr = (G.t * .5) % 1; c.lineTo(ccx + Math.cos(hr * T - 1.57) * 24, ccy + Math.sin(hr * T - 1.57) * 24); c.stroke();
        G.text(ccx, Y + 128, '10 hours closed', {fs: 16, col: am, raw: 1});
        G.text(ccx, Y + 148, '6 a.m. to 4 p.m.', {fs: 12, col: '#9fb3c2', raw: 1});
        panel(430, 262, 174, [['2 mm up in II, III, aVF'], ['aVL pulled down'], ['Troponin I 6.4 ng/mL', am],
          ['Glucose 312, A1c 9.4%', am]], 'HER TRACING AND LABS', '#8fd8ff'); }
    }
    else if (n === 1) {                                     // ---- how a heart normally reports pain
      const sp = []; for (let k = 0; k < 3; k++) { const u = ((since * .55 + k / 3) % 1); if (u > .02) sp.push(u); }
      for (let i = 0; i < 3; i++) myocyte(sh(16, 12), sh(320, 340) + i * 80, 150, 58, G.mix(MUS, PALE, .45));
      for (let i = 0; i < 9; i++) { const u = ((G.t * .35 + i / 9) % 1);                           // acid and bradykinin coming out
        const yy = sh(350, 370) + (i % 3) * 80 + Math.sin(i * 2.1) * 9;
        G.ion(sh(168, 164) + u * 80, yy, i % 3 === 0 ? 'H' : 'BK', i % 3 === 0 ? '#ff9a8a' : '#ffd23c', i % 3 === 0 ? 9 : 12, .9 * (1 - u * .35)); }
      { const nx0 = sh(262, 258), ny0 = sh(400, 420);
        c.strokeStyle = NRV; c.lineWidth = 4; c.lineCap = 'round';
        for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; c.beginPath();                      // the bare ending, branching in among the cells
          c.moveTo(nx0, ny0); c.quadraticCurveTo(nx0 - 36, ny0 + Math.sin(a) * 44, nx0 - 64, ny0 + Math.sin(a) * 82); c.stroke(); }
        nerve(nx0, ny0, sh(432, 428), sh(306, 318), 0, sp);
        if ((since * 1.4) % 1 < .45) G.glow(nx0 - 40, ny0 + 16, 52, '#ffd23c', .3);
        LB(nx0 - 34, ny0 + 26, sh('The bare ending: acid and bradykinin open its channels', 'The ending fires'),
          sh(214, 300), sh(560, 560), {col: NRV, fs: 14}); }
      { const sx = sh(480, 470), sy = sh(300, 312), R = sh(56, 60); cord(sx, sy, R);
        G.dot(sx - R * .3, sy - R * .42, 8, '#ffd23c', 13);
        G.label2(sx, sy + R * .9, 'Spinal cord, T1 to T5', 470, 400, {col: '#cfdbe4'});
        const bx = sh(470, 462), by = sh(118, 126), r = sh(58, 62); brain(bx, by, r);
        G.arrow(sx, sy - R * .95, bx + 4, by + r * .84, '#ffd23c', 3.6, .9);
        LB(bx, by, sh('The brain calls it a heavy pressure in the chest', 'Felt as chest pressure'),
          sh(300, 300), sh(44, 52), {col: '#ffd23c', fs: 14}); }
      if (!G.clean) panel(16, 96, 300, [['Acid, from burning sugar without oxygen'], ['Bradykinin and adenosine'],
        ['They open the channels of the ending'], ['The heart has few endings, spread thin', '#9fb3c2']], 'WHAT STARVED MUSCLE RELEASES', g1);
    }
    else if (n === 2) {                                     // ---- her nerve, after 25 years of high sugar
      const sp = []; for (let k = 0; k < 3; k++) { const u = ((since * .5 + k / 3) % 1); if (u > .02 && u < .42) sp.push(u); }
      for (let i = 0; i < 3; i++) myocyte(sh(16, 12), sh(320, 340) + i * 80, 150, 58, G.mix(MUS, PALE, .45));
      for (let i = 0; i < 9; i++) { const u = ((G.t * .35 + i / 9) % 1);
        const yy = sh(350, 370) + (i % 3) * 80 + Math.sin(i * 2.1) * 9;
        G.ion(sh(168, 164) + u * 80, yy, i % 3 === 0 ? 'H' : 'BK', i % 3 === 0 ? '#ff9a8a' : '#ffd23c', i % 3 === 0 ? 9 : 12, .9 * (1 - u * .35)); }
      { const nx0 = sh(262, 258), ny0 = sh(400, 420);
        c.strokeStyle = G.mix(NRV, '#4a4236', .6); c.lineWidth = 3;
        for (let i = 0; i < 3; i++) { const a = -.7 + i * .6; c.beginPath();                       // fewer endings, and thinner
          c.moveTo(nx0, ny0); c.quadraticCurveTo(nx0 - 32, ny0 + Math.sin(a) * 40, nx0 - 56, ny0 + Math.sin(a) * 72); c.stroke(); }
        const pts = nerve(nx0, ny0, sh(432, 428), sh(306, 318), .8, sp);
        for (let i = 8; i < 34; i += 9) { c.strokeStyle = rd; c.lineWidth = 3;                     // the broken places
          c.beginPath(); c.arc(pts[i][0], pts[i][1], 13, 0, T); c.stroke(); }
        LB(pts[17][0], pts[17][1], sh('Thin and patchy, lengths of it gone', 'Thin and patchy'),
          sh(260, 150), sh(216, 112), {col: rd, fs: 14});
        { const vx = sh(284, 276), vy = sh(476, 498), VL = 190,
            vpt = u => [vx + u * VL, vy - 30 * u * (1 - u) * 2 - 12 * u],
            vwd = u => 15 - 11 * Math.exp(-Math.pow((u - .5) / .19, 2));
          const side = (sg, wf) => { c.beginPath();
            for (let i = 0; i <= 36; i++) { const u = i / 36, q = vpt(u); c.lineTo(q[0], q[1] + sg * vwd(u) * wf); }
            for (let i = 36; i >= 0; i--) { const u = i / 36, q = vpt(u); c.lineTo(q[0], q[1] - sg * vwd(u) * wf); } c.closePath(); };
          c.fillStyle = '#a8424c'; side(1, .5); c.fill();                                            // the wall of the vessel
          c.fillStyle = '#3a0a10'; side(1, .26); c.fill();                                           // the channel left inside it
          for (let i = 0; i < 4; i++) { const u = ((G.t * .18 + i / 4) % 1), q = vpt(u);              // a few cells squeezing through
            G.rbc(q[0], q[1], Math.max(2.4, vwd(u) * .2), i, '#c8242c', .9); }
          LB(vx + 92, vy - 24, sh('Its own little vessel is narrowed', 'Its own vessel is narrowed'),
            sh(240, 300), sh(560, 556), {col: '#ff9a8a', fs: 14}); } }
      { const bx = sh(496, 470), by = sh(150, 140), r = sh(54, 60); brain(bx, by, r);
        for (let i = 0; i < 2; i++) { const u = ((since * .5 + i / 2) % 1);                         // only a trickle arrives
          if (u < .6) G.dot(lp(sh(440, 420), bx - r * .6, u / .6), lp(sh(250, 250), by + r * .7, u / .6), 5, '#ffd23c', 9); }
        LB(bx, by, sh('Not pain: tired, sweaty, sick', 'Tired, sweaty, sick'), sh(420, 330), sh(62, 44), {col: SICK, fs: 15}); }
      if (!G.clean) panel(16, 96, 300, [['25 years of diabetes, A1c 9.4%'], ['High sugar poisons the nerve itself'],
        ['and narrows the vessel that feeds it'], ['The longest nerves go first: her feet', '#9fb3c2']], 'WHY HER NERVE IS WORN OUT', am);
    }
    else if (n === 3) {                                     // ---- why the upper back, and why "indigestion"
      const sx = sh(292, 286), sy = sh(244, 250), R = sh(92, 98);
      { const src = [[sh(76, 70), sh(108, 96), '#ff6a5a', sh('From the heart', 'Heart')],
          [sh(76, 70), sh(238, 238), '#8fd8ff', sh('Skin of the upper back', 'Upper back')],
          [sh(76, 70), sh(368, 380), g1, sh('The upper belly', 'Upper belly')]];
        const cell = [sx - R * .3, sy - R * .42];
        src.forEach(([ix, iy, col, nm], i) => {
          if (i === 0) { c.fillStyle = col; c.beginPath();                                          // a small heart
            c.moveTo(ix, iy + 22); c.bezierCurveTo(ix - 30, iy - 2, ix - 20, iy - 26, ix, iy - 12);
            c.bezierCurveTo(ix + 20, iy - 26, ix + 30, iy - 2, ix, iy + 22); c.fill(); }
          else if (i === 1) { c.fillStyle = col; c.beginPath(); c.roundRect(ix - 24, iy - 18, 48, 36, 9); c.fill();   // a patch of skin
            c.strokeStyle = 'rgba(10,20,30,.5)'; c.lineWidth = 2;
            for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(ix - 24, iy - 10 + q * 10); c.lineTo(ix + 24, iy - 10 + q * 10); c.stroke(); } }
          else { c.fillStyle = col; c.beginPath(); c.ellipse(ix - 4, iy, 26, 18, .3, 0, T); c.fill();                  // a stomach
            c.fillStyle = col; c.beginPath(); c.roundRect(ix + 14, iy - 4, 20, 9, 4); c.fill(); }
          c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();                 // the fiber into the cord
          c.moveTo(ix + 28, iy); c.quadraticCurveTo(sx - R * 1.1, (iy + cell[1]) / 2, cell[0], cell[1]); c.stroke();
          const u = ((since * .7 + i / 3) % 1) * .92;
          if (i !== 0 || u < .45) { const px = lp(ix + 28, cell[0], u), py = lp(iy, cell[1], u) + Math.sin(u * 3) * 7;
            G.dot(px, py, 6, col, 10); }
          if (!G.clean) { G.text(ix, iy + 42, nm, {fs: 13, col: col, raw: 1}); G.taken(ix - 80, iy + 30, 160, 20); } });
        cord(sx, sy, R);
        G.dot(cell[0], cell[1], 11, '#ffd23c', 16 * (((since * .8) % 1) < .35 ? 1 : .35));
        LB(cell[0], cell[1], sh('One cord cell takes all three', 'One cell takes all three'),
          sh(250, 230), sh(62, 556), {col: '#ffd23c', fs: 14}); }
      { const bx = sh(500, 476), by = sh(278, 300), s = sh(.84, .92);                               // where she feels it: a back, from behind
        c.save(); c.translate(bx, by); c.scale(s, s);
        c.fillStyle = '#2b3442'; c.beginPath();
        c.moveTo(-54, -116); c.quadraticCurveTo(0, -140, 54, -116); c.quadraticCurveTo(76, -60, 66, 30);
        c.quadraticCurveTo(40, 130, 0, 136); c.quadraticCurveTo(-40, 130, -66, 30); c.quadraticCurveTo(-76, -60, -54, -116); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(150,170,190,.3)'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#3a4656'; c.beginPath(); c.arc(0, -150, 30, 0, T); c.fill();                 // head
        c.fillStyle = 'rgba(180,200,220,.18)'; c.beginPath();                                       // shoulder blades
        c.ellipse(-30, -64, 20, 30, .2, 0, T); c.fill(); c.beginPath(); c.ellipse(30, -64, 20, 30, -.2, 0, T); c.fill();
        const glow = .45 + .35 * Math.sin(since * 2.2);
        c.fillStyle = G.rgba('#8fd8ff', .26 + glow * .34); c.beginPath(); c.ellipse(0, -62, 42, 32, 0, 0, T); c.fill();
        c.fillStyle = G.rgba(g1, .24 + glow * .3); c.beginPath(); c.ellipse(0, 28, 36, 28, 0, 0, T); c.fill();
        c.restore();
        LB(bx, by - 62 * s, sh('An ache between the shoulder blades', 'Ache in the upper back'),
          sh(400, 330), sh(56, 48), {col: '#8fd8ff', fs: 14});
        LB(bx, by + 28 * s, sh('and "indigestion"', '"Indigestion"'), sh(460, 520), sh(470, 490), {col: g1, fs: 14}); }
      if (!G.clean) panel(14, 428, 330, [['The brain has no separate line from the heart,'],
        ['so it gives the signal to the place it'], ['usually comes from: the skin of the back.'],
        ['Her bottom wall lies on the diaphragm,', am], ['next to the stomach. Hence "indigestion".', am]], 'WHY THE BRAIN GUESSES WRONG', '#8fd8ff');
    }
    else if (n === 4) {                                     // ---- the same wall slows her heart
      const pulse = (since * 1.1) % 1, H = frontHeart(sh(252, 292), sh(334, 332), sh(150, 168), 1);
      { const R = H.R, cx = H.cx, cy = H.cy;
        for (let i = 0; i < 10; i++) { const u = i / 9;                                            // the vagal endings in the bottom wall
          const ex = cx - R * .06 + (u - .5) * R * .92 + Math.sin(i * 2.3) * R * .04,
            ey = cy + R * .34 + Math.sin(u * Math.PI) * R * .22 + Math.cos(i * 1.7) * R * .05;
          G.dot(ex, ey, 6, '#8fd8ff', 11 * (pulse < .4 ? 1 : .3)); }
        LB(cx, cy + R * .66, sh('Most of the vagus endings sit in this wall', 'Vagus endings, in this wall'),
          sh(230, 300), sh(560, 560), {col: '#8fd8ff', fs: 14});
        const sa = [cx - R * .52, cy - R * .66];                                                     // the sinus node
        G.dot(sa[0], sa[1], 9, am, 14 * (pulse < .25 ? 1 : .4));
        LB(sa[0], sa[1], sh('Sinus node: fed by the same artery', 'Sinus node'), sh(400, 300), sh(62, 56), {col: am, fs: 14});
        brain(sh(68, 62), sh(62, 58), sh(36, 38));                                                   // the brainstem, where the vagus starts
        const vg = [[sh(74, 68), sh(92, 90)], [sh(118, 110), sh(180, 190)], [cx - R * .94, cy - R * .16], [sa[0] - 30, sa[1] + 16]];
        G.duct(vg, 5, {wall: '#7ec8f0', lum: '#14405a', wt: 3});
        for (let i = 0; i < 4; i++) { const u = ((since * .5 + i / 4) % 1); const q = G.along(vg, u);  // the brake coming on
          if (q) G.dot(q[0], q[1], 6, '#8fd8ff', 12); }
        G.label2(vg[1][0], vg[1][1], 'The vagus nerve: the brake', 146, 250, {col: '#8fd8ff'}); }
      if (!G.clean) { const X = 430, Y = 70, W = 174;                                                // the rate dial
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 172, 10); c.fill(); G.taken(X, Y, W, 172);
        c.strokeStyle = G.rgba('#8fd8ff', .45); c.lineWidth = 1.5; c.stroke();
        const dx = X + W / 2, dy = Y + 78;
        c.strokeStyle = 'rgba(140,170,190,.35)'; c.lineWidth = 11; c.lineCap = 'round';
        c.beginPath(); c.arc(dx, dy, 46, Math.PI * .75, Math.PI * 2.25); c.stroke();
        c.strokeStyle = '#8fd8ff'; c.beginPath(); c.arc(dx, dy, 46, Math.PI * .75, Math.PI * .75 + Math.PI * 1.5 * ((54 - 30) / 110)); c.stroke();
        G.text(dx, dy + 8, '54', {fs: 32, col: '#8fd8ff', w: 800, raw: 1});
        G.text(dx, dy + 30, 'a minute', {fs: 12, col: '#9fb3c2', raw: 1});
        G.text(dx, Y + 144, '108/66, output 4.1 L/min', {fs: 12, col: wt, raw: 1});
        G.text(dx, Y + 164, 'index 2.3, SvO2 62%', {fs: 12, col: wt, raw: 1});
        panel(430, 262, 174, [['No nitroglycerin until the'], ['right-sided leads are read:'], ['a starved right ventricle'],
          ['lives on its filling.']], 'CARE HERE', rd); }
    }
    else { // n === 5                                       // ---- the artery open again
      const wire = cl((since - .4) / 1.2), ball = cl((since - 1.7) / 1.1), open = cl((since - 2.9) / 1.6);
      const H = frontHeart(sh(250, 290), sh(300, 290), sh(160, 180), 1 - open * .92);
      { const pts = H.rca, b = G.along(pts, .45);
        G.duct(pts, 7, {wall: '#c4666a', lum: '#5a0e16', wt: 5});
        if (open < .3) { c.fillStyle = G.rgba('#6e0d14', 1 - open / .3); c.beginPath(); c.ellipse(b[0], b[1], 16, 11, .9, 0, T); c.fill(); }
        if (wire > 0) { c.strokeStyle = '#dfe8ef'; c.lineWidth = 2.6; c.beginPath();                 // the wire
          for (let i = 0; i <= 24; i++) { const q = G.along(pts, i / 24 * lp(.04, .55, wire)); if (q) c.lineTo(q[0], q[1]); } c.stroke(); }
        if (ball > 0 && open < .7) { const sq = Math.sin(cl(ball) * Math.PI) * (1 - open);           // the balloon
          c.fillStyle = G.rgba('#9fe8ff', .55 * (1 - open)); c.beginPath(); c.ellipse(b[0], b[1], 18 + sq * 10, 8 + sq * 8, .9, 0, T); c.fill(); }
        if (open > .1) { c.strokeStyle = G.rgba('#e6eef5', cl(open * 2)); c.lineWidth = 2.6;         // the stent
          for (let i = 0; i < 10; i++) { const u = .33 + i * .024, q = G.along(pts, u), q2 = G.along(pts, u + .012);
            if (!q || !q2) continue; const a = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + 1.57;
            c.beginPath(); c.moveTo(q[0] + Math.cos(a) * 10, q[1] + Math.sin(a) * 10);
            c.lineTo(q2[0] - Math.cos(a) * 10, q2[1] - Math.sin(a) * 10); c.stroke(); } }
        for (let i = 0; i < 8; i++) { const u = ((G.t * .3 + i / 8) % 1) * (open > .3 ? 1 : .4);     // blood running through again
          const q = G.along(pts, u); if (q) G.rbc(q[0], q[1], 8, i, '#c01828', .55 + open * .4); }
        LB(H.cx + H.R * .16, H.cy + H.R * .84, sh('The bottom wall is pink again at the edges', 'Pink again at the edges'),
          sh(300, 320), sh(552, 556), {col: '#ff9a8a', fs: 14});
        LB(b[0], b[1], sh('Stent: the artery is open', 'Stent in'), sh(120, 120), sh(96, 86), {col: '#dfe8ef'}); }
      if (!G.clean) { const X = 430, Y = 76, W = 174;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 154, 10); c.fill(); G.taken(X, Y, W, 154);
        c.strokeStyle = G.rgba(g1, .5); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'HER NUMBERS NOW', {al: 'left', fs: 12, col: g1, raw: 1});
        G.text(X + 96, Y + 44, 'before', {al: 'right', fs: 11, col: '#9fb3c2', raw: 1});
        G.text(X + 162, Y + 44, 'after', {al: 'right', fs: 11, col: '#9fb3c2', raw: 1});
        [['Rate', '54', '72'], ['BP', '108/66', '118/70'], ['Output', '4.1', '4.9'], ['Index', '2.3', '2.7']]
          .forEach(([k, a, b2], i) => { const yy = Y + 66 + i * 22;
            G.text(X + 12, yy, k, {al: 'left', fs: 12, col: '#9fb3c2', raw: 1});
            G.text(X + 96, yy, a, {al: 'right', fs: 13, col: wt, raw: 1});
            G.text(X + 162, yy, b2, {al: 'right', fs: 13, col: g1, raw: 1}); });
        const X2 = 430, Y2 = 248, W2 = 174;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X2, Y2, W2, 206, 10); c.fill(); G.taken(X2, Y2, W2, 206);
        c.strokeStyle = G.rgba(am, .5); c.lineWidth = 1.5; c.stroke();
        G.text(X2 + 12, Y2 + 24, 'NO PAIN, WORSE ODDS', {al: 'left', fs: 12, col: am, raw: 1});
        G.text(X2 + 12, Y2 + 48, 'Of 434,877 heart attacks,', {al: 'left', fs: 12, col: wt, raw: 1});
        G.text(X2 + 12, Y2 + 68, '33 in 100 came with no pain.', {al: 'left', fs: 12, col: wt, raw: 1});
        [['Came with pain', 9, g1], ['Came without pain', 23, rd]].forEach(([k, v, col], i) => { const yy = Y2 + 94 + i * 52;
          G.text(X2 + 12, yy, k, {al: 'left', fs: 12, col: '#9fb3c2', raw: 1});
          c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.roundRect(X2 + 12, yy + 8, 150, 16, 4); c.fill();
          c.fillStyle = col; c.beginPath(); c.roundRect(X2 + 12, yy + 8, 150 * (v / 25), 16, 4); c.fill();
          G.text(X2 + 12 + 150 * (v / 25) + 6, yy + 21, v + ' of 100', {al: 'left', fs: 12, col: col, raw: 1}); });
        G.text(X2 + 12, Y2 + 198, 'died before they went home.', {al: 'left', fs: 12, col: '#9fb3c2', raw: 1}); }
    }
    // her own tracing: the bottom wall, lead III, slow until the artery is open
    { const hr = n === 5 ? 72 : 54, per = 60 / hr, beats = [];
      for (let k = 0; k < 14; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per;
        if (tt > 0) beats.push({t: tt, p: 1, st: n === 5 ? .03 : .11, tw: n === 5 ? 1 : 1.2}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? (n === 5 ? 'EKG III, 72/min' : 'EKG III, 54/min')
        : ['EKG (lead III): 2 mm up, 54 a minute', 'EKG (lead III): her bottom wall, 54 a minute',
          'EKG (lead III): 54 a minute, and still no pain', 'EKG (lead III): 54 a minute',
          'EKG (lead III): the vagal brake, 54 a minute', 'EKG (lead III): 72 a minute, the line settling'][n]); }
    { const rows = [[['Pulse 54, BP 108/66', '#8fd8ff'], ['2 mm up in II, III, aVF', rd], ['Troponin I 6.4, A1c 9.4%', am], ['Ten hours, and no pain at all', SICK]],
      [['A healthy ending fires', g1], ['Acid, bradykinin, adenosine'], ['Into the cord at T1 to T5'], ['Felt as pressure in the chest', '#9fb3c2']],
      [['Her nerve: 25 years of sugar', am], ['A1c 9.4%, no feeling in her feet'], ['Only a few signals arrive'], ['Read as tired, sweaty, sick', SICK]],
      [['The same cord cell as the skin', '#8fd8ff'], ['Upper back, and the upper belly'], ['The bottom wall sits on the diaphragm'], ['So it feels like indigestion', '#9fb3c2']],
      [['Pulse 54, BP 108/66', '#8fd8ff'], ['Output 4.1 L/min, index 2.3'], ['SvO2 62%, CVP 9'], ['Atropine only if she stops perfusing', rd]],
      [['Pulse 72, BP 118/70', g1], ['Output 4.9 L/min, index 2.7'], ['Ten hours of muscle lost', am], ['23 of 100 die without pain, 9 with', rd]]][n];
      G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }
  }
});

// ---- heart:type2mi: a heart attack with no clot, because half the red cells have run into the bowel (2027-01-01, for the lesson modules)
S.push({id: 'halfcargo', sim: 'heart', lv: 'Tissue', title: 'Half the cargo: a heart attack without a clot',
  zin: 'myo-ap', zout: 'organ',
  kw: /type 2|supply.?demand|anemi|ulcer|melena|transfus|demand ischemia|naproxen|nsaid/i,
  src: [['How the stomach protects itself, and what an NSAID takes away (Physiol Rev 2008)', P('18923189')],
    ['A urea far out of step with the creatinine points to bleeding from above (JAMA 2012)', P('22416103')],
    ['The 2021 college guideline on ulcer bleeding: the clip, the acid blocker, when aspirin goes back', P('33929377')],
    ['Type 2 heart attack: starvation without a clot (Fourth Universal Definition, 2018)', P('30153967')],
    ['MINT: transfusing to 10 rather than 8 in a heart attack with anemia (NEJM 2023)', P('37952133')],
  ],
  steps: [{t: 'Naproxen, acid, and a hole', d: '<b>What you see:</b> the far end of the stomach and the first inch of the duodenum, cut lengthwise. The lining is covered by a layer of <b>mucus with bicarbonate in it</b>, about a tenth of a millimetre thick, which the surface cells make and renew all day. Acid at pH 1 to 2 sits a hair away from cells that are killed by it, and the only thing between them is that layer and the blood flow that keeps the cells fed.<br><b>What naproxen does:</b> it blocks the enzyme that makes prostaglandin. Prostaglandin is what tells the lining to make mucus and bicarbonate and keeps its small vessels open. Take it away and the layer thins, the blood flow drops, and the acid reaches the cells underneath.<br><b>What the picture shows:</b> the layer has gone over a patch the width of a fingernail, the acid has dug a crater through the lining and the layer below it, and the floor of the crater has opened <b>a small artery</b> in the submucosa.<br><b>His history in one line:</b> 76 years old, aspirin for his stent, naproxen from the drugstore for his knees, and no acid blocker. That is the combination that does this.'},
    {t: 'Black on the way out', d: '<b>What you see:</b> where the blood goes. It leaves the artery into the bowel, not outward, so there is nothing to see until it comes out the far end. On the way down, acid and then bacteria work on the hemoglobin in it, and the iron in it turns black. That is why his stools are <b>black and tarry</b> rather than red: the blood has had time, which means the bleeding is high up.<br><b>Why his urea is high:</b> blood is protein. Digested in the small bowel and absorbed, it is turned into urea by the liver, and the urea appears in his blood. His BUN is <b>58 mg/dL</b> while his creatinine is a normal <b>1.1 mg/dL</b>, a ratio of about 53. His kidneys are fine: he is absorbing his own blood.<br><b>What that ratio is worth:</b> a ratio above about 30 makes bleeding from above the small bowel several times more likely. It is a clue, not a proof, and it is weaker if the kidneys are already bad.<br><b>Two days of this</b> took his hemoglobin from 13.5 to 6.8 g/dL.'},
    {t: 'Every cell full, half the cells gone', d: '<b>What you see:</b> the same small vessel before and now. The red cells that are left are <b>completely loaded</b>: his oxygen saturation is 96%, and a saturation of 96% is what it has always been. What has changed is how many cells there are to load. Hemoglobin 13.5 to <b>6.8 g/dL</b>.<br><b>Why the monitor looks reassuring:</b> the pulse oximeter measures the proportion of the hemoglobin in front of it that is carrying oxygen. It cannot see the hemoglobin that is not there. A normal number on that screen says nothing at all about how much oxygen is being delivered.<br><b>The number that matters:</b> oxygen delivery is the output of the heart multiplied by the hemoglobin and its saturation. Healthy, at rest, his delivery was about <b>886 mL a minute</b>. Now, even with his heart pushing 6.2 L a minute instead of 5, it is about <b>542</b>.<br><b>The heart is the organ that notices first</b>, because it is the one that already takes nearly all the oxygen out of the blood it is given and cannot take more.'},
    {t: 'The heart goes short without a clot', d: '<b>What you see:</b> his coronary artery, with the same narrowing it has had for years. The cap over it is thick and smooth; there is <b>no crack and no clot</b>. Nothing has happened to the artery at all. What has happened is to everything else.<br><b>Three things at once:</b> less hemoglobin arriving, a pressure of 92/56 pushing it, and a rate of 124 asking for more. And the rate is the cruelest of the three: the left ventricle is fed <b>between</b> beats, not during them, and at 124 the gap between beats is about 0.18 s against about 0.36 s at 88. The muscle is asking for more at the moment its own supply line is open for half as long.<br><b>Where it shows first:</b> the <b>inner layer</b> of the left ventricle, farthest from the arteries on the surface and squeezed hardest during the beat. The picture shows that inner third going pale, and the monitor shows the line in V5 about <b>1 mm down</b>, in several leads rather than one territory.<br><b>And the blood test rises:</b> troponin 0.42 then 0.86 ng/mL. It is a real heart attack, counted as one, <b>type 2</b>: starvation without a clot. Taking him to the cath lab and opening the artery would treat the wrong thing.'},
    {t: 'A unit of red cells, and the line comes back', d: '<b>What you see:</b> the treatment, which is not a stent. A unit of red cells runs in, then a second and a third. The vessel fills. His hemoglobin goes from 6.8 to about <b>10 g/dL</b>, his rate settles from <b>124 to 88</b>, his pressure from <b>92/56 to 118/70</b>, and the line in V5 comes back to the baseline. Oxygen delivery climbs from about 542 to about <b>741 mL a minute</b>.<br><b>Why the rate falls on its own:</b> it was high because it was the only lever he had. Give the blood back and he does not need it, and as the rate falls the filling time returns, which feeds the inner layer twice over.<br><b>How high to transfuse:</b> in a heart attack with anemia, <b>MINT</b> randomized 3,504 people to a trigger of 7 to 8 or of 10 g/dL. Death or another heart attack at 30 days: 16.9% with the restrictive trigger against 14.5% with the liberal one, which did not reach significance (p = 0.07). It does not prove that more blood is better; it does say that being strict here may not be safe, and a target around 8 to 10 is reasonable while the heart is short.<br><b>What not to do:</b> the reflexes of a type 1 heart attack. No dual antiplatelet loading, no heparin, no beta blocker until the volume is back.'},
    {t: 'A clip on the vessel, and the layer grows back', d: '<b>What you see:</b> the endoscope has found the crater and put a <b>clip</b> across the vessel in its floor, which stops the bleeding mechanically. Beside it, the lining has begun to build its mucus layer again, because nothing is blocking the prostaglandin any more.<br><b>The acid blocker:</b> a proton pump inhibitor sits on the pump in the acid-making cells and shuts it down. That raises the pH, which matters because platelets cannot hold a plug together in acid. High-dose treatment after the clip lowers the chance of bleeding again.<br><b>The rest of the plan:</b> the naproxen stops for good. He is tested for <b>H. pylori</b> and treated if it is there. His aspirin is restarted within a few days rather than stopped, because he has a stent and the risk of stopping it is real; it goes back with the acid blocker alongside.<br><b>What to take from him:</b> a rising troponin is a finding, not a diagnosis. Ask where the supply went before you ask which artery closed. Here the answer was in his stool and his hemoglobin, not in his coronary arteries.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; }
    const since = G.t - D.at, n = G.step, sh = (a, b) => G.narrow ? b : a,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u;
    G.bg('#14181f', '#070a0e');
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const MUC = '#bfe4dc', EPI = '#e0988f', SUB = '#f0cfc2', MSC = '#a9666e', BLD = '#7a1016', LUM = '#2a2118';
    const panel = (x, y, w, lines, ttl, col) => { const h = 22 + lines.length * 22 + (ttl ? 16 : 0);
      c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); G.taken(x, y, w, h);
      c.strokeStyle = G.rgba(col, .5); c.lineWidth = 1.5; c.stroke();
      if (ttl) G.text(x + 12, y + 22, ttl, {al: 'left', fs: 12, col: col, raw: 1});
      lines.forEach(([s, cc], i) => G.text(x + 12, y + (ttl ? 48 : 26) + i * 22, s, {al: 'left', fs: 13, col: cc || wt, raw: 1}));
      return h; };
    // the wall of the duodenum cut lengthwise: mucus, lining with its villi, the layer under it with a small artery, then muscle.
    // hole = how far the crater has eaten down (0 none, 1 through the artery), hx where it sits, hw how wide, muc = how much mucus is left
    const wall = (x, y, w, o = {}) => {
      const mucH = 13, epiH = 56, subH = 84, mscH = 58, hole = o.hole || 0, hx = o.hx ?? x + w * .5, hw = o.hw || 100,
        mr = o.muc ?? 1, epiY = y + mucH + epiH, subY = epiY + subH, ay = epiY + subH * .46, bot = subY + mscH;
      c.fillStyle = MSC; c.fillRect(x, subY, w, mscH);                                               // the muscle coat
      c.strokeStyle = 'rgba(40,10,16,.28)'; c.lineWidth = 2;
      for (let i = 0; i < 30; i++) { const px = x + 8 + i * (w / 30); c.beginPath();
        c.moveTo(px, subY); c.lineTo(px + 9, bot); c.stroke(); }
      c.fillStyle = SUB; c.fillRect(x, epiY, w, subH);                                               // the layer underneath
      c.strokeStyle = 'rgba(180,120,110,.25)'; c.lineWidth = 2;                                      // its loose fibers
      for (let i = 0; i < 22; i++) { const px = x + 10 + i * (w / 22); c.beginPath();
        c.moveTo(px, epiY + 6); c.quadraticCurveTo(px + 14, epiY + subH * .5, px + 2, subY - 6); c.stroke(); }
      const apt = u => [x + u * w, ay + Math.sin(u * 5.2) * 11];                                      // the small artery in it
      const aband = (wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath();
        for (let i = 0; i <= 60; i++) { const q = apt(i / 60); c.lineTo(q[0], q[1]); } c.stroke(); };
      aband(14, '#b4545e'); aband(6, '#4a0c12');
      for (let i = 0; i < 9; i++) { const u = ((G.t * .2 + i / 9) % 1), q = apt(u); G.rbc(q[0], q[1], 5, i, '#c8242c', .85); }
      c.fillStyle = EPI; c.fillRect(x, y + mucH, w, epiH);                                            // the lining
      for (let i = 0; i < 52; i++) { const px = x + 6 + i * (w / 52);                               // its villi, standing in the lumen
        c.fillStyle = G.mix(EPI, '#f6c6bc', hash(i) * .5);
        c.beginPath(); c.ellipse(px, y + mucH, (w / 52) * .42, 13 + (hash(i) - .5) * 6, 0, 0, T); c.fill(); }
      c.fillStyle = 'rgba(120,40,46,.3)';                                                             // the gland openings
      for (let i = 0; i < 34; i++) c.fillRect(x + 8 + i * (w / 34), y + mucH + 16, 3, 16);
      c.fillStyle = G.rgba(MUC, .3); c.beginPath(); c.moveTo(x, y + mucH + 2);                        // the mucus layer over it all
      for (let i = 0; i <= 120; i++) { const u = x + i / 120 * w;
        c.lineTo(u, y + mucH + 2 - mucH * mr * (1 + .2 * Math.sin(i * .4 + G.t))); }
      c.lineTo(x + w, y + mucH + 2); c.closePath(); c.fill();
      if (hole > 0) { const dep = (ay + 12 - y) * hole, lip = u => Math.pow(Math.cos(u * Math.PI / 2), .42);   // the crater, eaten from the lumen down
        const crat = () => { c.beginPath(); c.moveTo(hx - hw / 2, y - 18);
          for (let i = 0; i <= 48; i++) { const u = -1 + i / 24, px = hx + u * hw / 2;
            c.lineTo(px, y - 18 + (dep + 18) * lip(Math.abs(u)) + Math.sin(i * 2.3) * 2.5 * lip(Math.abs(u))); }
          c.lineTo(hx + hw / 2, y - 18); c.closePath(); };
        c.fillStyle = '#22160f'; crat(); c.fill();                                                    // the hole itself
        c.save(); crat(); c.clip();
        c.fillStyle = G.rgba('#e8c79a', .5); c.beginPath();                                           // the raw, fibrin-covered floor
        c.ellipse(hx, y - 18 + dep + 18, hw * .44, 15, 0, 0, T); c.fill();
        c.fillStyle = G.rgba('#c4565c', .35); c.beginPath();
        c.ellipse(hx, y - 18 + dep + 6, hw * .5, 26, 0, 0, T); c.fill(); c.restore();
        c.strokeStyle = '#9c4048'; c.lineWidth = 3.5; crat(); c.stroke(); }
      return {top: y, epiY, ay, hx, bot, dep: y + (ay + 12 - y) * hole}; };

    if (n === 0) {                                          // ---- naproxen, acid, and a hole
      const dig = cl((since - .6) / 3.2), X = 8, W = sh(596, 600), Y = sh(262, 286);
      const w0 = wall(X, Y, W, {hole: dig, hx: X + W * .4, hw: sh(116, 120), muc: 1});
      for (let i = 0; i < 16; i++) { const u = ((G.t * .3 + i / 16) % 1);                          // acid falling on the bare patch
        const px = X + W * .4 + (hash(i) - .5) * sh(220, 210), py = lp(Y - 150, Math.min(w0.dep - 6, w0.epiY), u);
        G.ion(px, py, 'H', '#ff9a8a', 9, .8 * (1 - u * .3)); }
      if (dig > .8) { const jet = cl((dig - .8) / .2);                                              // the artery in the floor of the crater
        for (let i = 0; i < 9; i++) { const u = ((G.t * .7 + i / 9) % 1);
          G.rbc(w0.hx + (hash(i) - .5) * 30 * u, lp(w0.ay, Y - 120 * jet, u), 7, i, '#a8121c', .9 * (1 - u * .5)); }
        G.glow(w0.hx, w0.ay, 46, rd, .3 * jet); }
      LB(w0.hx + sh(100, 92), Y - 4, sh('The mucus layer is gone over this patch', 'The mucus layer is gone'),
        sh(196, 300), sh(200, 52), {col: MUC, fs: 14});
      LB(w0.hx, w0.ay, sh('The crater has opened a small artery', 'Into a small artery'),
        sh(250, 300), sh(560, 560), {col: rd, fs: 14});
      G.label2(X + W * .1, Y + 2, 'Mucus with bicarbonate in it', 124, 64, {col: MUC});
      G.label2(X + W * .82, w0.epiY - 24, 'Lining cells, renewed every few days', 432, 520, {col: EPI});
      if (!G.clean) { const PX = 478, PY = 50;
        c.fillStyle = '#d8dee6'; c.beginPath(); c.roundRect(PX, PY, 64, 26, 13); c.fill();           // the tablet
        G.text(PX + 32, PY + 18, 'naproxen', {fs: 11, col: '#2a3440', w: 700, raw: 1});
        G.arrow(PX + 32, PY + 30, PX + 32, PY + 54, '#d8dee6', 2.6, .8);
        panel(PX - 144, PY + 58, 272, [['Blocks the enzyme that makes'], ['prostaglandin, so the lining makes'],
          ['less mucus and less bicarbonate,'], ['and its small vessels narrow.', am]], 'WHAT THE TABLET DOES', '#d8dee6'); }
    }
    else if (n === 1) {                                     // ---- black on the way out
      const gx = sh(40, 34), gy = sh(96, 96);
      { c.fillStyle = '#c4707a'; c.beginPath();                                                      // the stomach
        c.moveTo(gx, gy); c.bezierCurveTo(gx + 86, gy - 40, gx + 126, gy + 26, gx + 96, gy + 86);
        c.bezierCurveTo(gx + 78, gy + 118, gx + 22, gy + 104, gx + 10, gy + 58); c.closePath(); c.fill();
        c.strokeStyle = '#8e4a52'; c.lineWidth = 3; c.stroke();
        G.label2(gx + 50, gy + 40, 'Stomach', 120, 52, {col: '#e8b0b6'}); }
      const path = []; { const N = 72, A = sh(112, 116), cxp = gx + sh(168, 162), y0 = gy + 92, y1 = gy + sh(382, 404);
        for (let i = 0; i <= N; i++) { const u = i / N, k = Math.min(1, u * 3.4);
          path.push([cxp + Math.sin(u * Math.PI * 2.7 - .75) * A * k, lp(y0, y1, u)]); } }
      { const seg = 150;                                                                             // the bowel, and the blood darkening in it
        for (let i = 0; i < seg; i++) { const u = i / seg, q = G.along(path, u), q2 = G.along(path, (i + 1.4) / seg);
          if (!q || !q2) continue; c.strokeStyle = G.mix('#c9848a', '#8a6a62', u); c.lineWidth = 26; c.lineCap = 'round';
          c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q2[0], q2[1]); c.stroke();
          c.strokeStyle = G.mix('#9e1822', '#120c0a', Math.pow(u, .7)); c.lineWidth = 15;
          c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q2[0], q2[1]); c.stroke();
          if (i % 7 === 0) { const a = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + 1.57;                 // the folds of the bowel
            c.strokeStyle = 'rgba(90,40,40,.3)'; c.lineWidth = 2.4; c.beginPath();
            c.moveTo(q[0] + Math.cos(a) * 12, q[1] + Math.sin(a) * 12);
            c.lineTo(q[0] - Math.cos(a) * 12, q[1] - Math.sin(a) * 12); c.stroke(); } } }
      for (let i = 0; i < 7; i++) { const u = ((since * .16 + i / 7) % 1), q = G.along(path, u);      // what is left of the red cells
        if (q) G.rbc(q[0], q[1], 7, i, G.mix('#c01828', '#20130e', Math.pow(u, .6)), .95); }
      LB(gx + 130, gy + 126, sh('Red where it leaves the artery', 'Red at the start'), sh(300, 300), sh(52, 48), {col: '#e06a62', fs: 14});
      LB(gx + 340, gy + 356, sh('Black and tarry by the time it arrives', 'Black by the end'),
        sh(300, 300), sh(560, 560), {col: '#b9a89c', fs: 14});
      if (!G.clean) { panel(sh(392, 300), 96, 206, [['Blood is protein. Digested'], ['and absorbed, the liver turns'],
          ['it into urea, so the urea climbs'], ['while the kidney is untouched.']], 'WHY THE UREA IS HIGH', am);
        const X = sh(392, 300), Y = 252;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, 206, 150, 10); c.fill(); G.taken(X, Y, 206, 150);
        c.strokeStyle = G.rgba('#8fd8ff', .5); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'HIS TWO NUMBERS', {al: 'left', fs: 12, col: '#8fd8ff', raw: 1});
        G.text(X + 12, Y + 52, 'BUN', {al: 'left', fs: 13, col: '#9fb3c2', raw: 1});
        G.text(X + 194, Y + 52, '58 mg/dL', {al: 'right', fs: 14, col: am, raw: 1});
        G.text(X + 12, Y + 76, 'Creatinine', {al: 'left', fs: 13, col: '#9fb3c2', raw: 1});
        G.text(X + 194, Y + 76, '1.1 mg/dL', {al: 'right', fs: 14, col: g1, raw: 1});
        G.text(X + 12, Y + 104, 'Ratio', {al: 'left', fs: 13, col: '#9fb3c2', raw: 1});
        G.text(X + 194, Y + 104, '53', {al: 'right', fs: 18, col: rd, w: 800, raw: 1});
        G.text(X + 12, Y + 132, 'Above about 30: bleeding from above', {al: 'left', fs: 11, col: '#9fb3c2', raw: 1}); }
    }
    else if (n === 2) {                                     // ---- every cell full, half the cells gone
      const tube = (y, hb, nc, ttl, col) => { const X = sh(20, 16), W = sh(392, 430), H = 74;
        c.fillStyle = '#3a1418'; c.beginPath(); c.roundRect(X, y, W, H, H / 2); c.fill();
        c.strokeStyle = '#9c4a52'; c.lineWidth = 5; c.stroke();
        for (let i = 0; i < nc; i++) { const u = ((G.t * .12 + i / nc) % 1);
          G.rbc(X + 16 + u * (W - 32), y + H / 2 + Math.sin(i * 2.3 + u * 5) * 17, 15, i * 3, '#d6242c', 1);
          }
        if (!G.clean) { G.text(X + 8, y - 10, ttl, {al: 'left', fs: 14, col: col, w: 700, raw: 1}); G.taken(X, y - 26, W, 20); }
        G.text(X + W - 8, y - 10, 'Hb ' + hb, {al: 'right', fs: 15, col: col, w: 800, raw: 1});
        return {X, W, H}; };
      const a = tube(sh(132, 150), '13.5 g/dL', 14, 'HIS BLOOD BEFORE', g1);
      const b = tube(sh(316, 350), '6.8 g/dL', 7, 'HIS BLOOD NOW', rd);
      LB(a.X + a.W * .5, sh(132, 150) + 37, sh('Fourteen cells, every one of them full', 'Before: full vessel'),
        sh(300, 300), sh(62, 48), {col: g1, fs: 14});
      LB(b.X + b.W * .5, sh(316, 350) + 37, sh('Seven cells, and every one of them is full too: 96%', 'Now: half as many, still 96%'),
        sh(280, 300), sh(560, 560), {col: rd, fs: 14});
      if (!G.clean) { const X = 430, Y = 120, W = 170, BH = 150;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 300, 10); c.fill(); G.taken(X, Y, W, 300);
        c.strokeStyle = G.rgba('#8fd8ff', .5); c.lineWidth = 1.5; c.stroke();
        G.text(X + W / 2, Y + 24, 'OXYGEN DELIVERED', {fs: 12, col: '#8fd8ff', raw: 1});
        G.text(X + W / 2, Y + 42, 'mL a minute', {fs: 11, col: '#9fb3c2', raw: 1});
        [['Before', 886, g1], ['Now', 542, rd]].forEach(([k, v, col], i) => { const bx = X + 26 + i * 80, by = Y + 62;
          c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(bx, by, 52, BH);
          c.fillStyle = col; c.fillRect(bx, by + BH * (1 - v / 900), 52, BH * (v / 900));
          G.text(bx + 26, by + BH + 20, k, {fs: 12, col: '#9fb3c2', raw: 1});
          G.text(bx + 26, by + BH * (1 - v / 900) - 8, String(v), {fs: 15, col: col, w: 800, raw: 1}); });
        G.text(X + 12, Y + 258, 'Output x hemoglobin x', {al: 'left', fs: 12, col: wt, raw: 1});
        G.text(X + 12, Y + 280, 'how full each cell is.', {al: 'left', fs: 12, col: wt, raw: 1});
        panel(sh(16, 16), 448, 400, [['It reports the share of the hemoglobin in front'],
          ['of it that is carrying oxygen. It cannot see the'], ['hemoglobin that has run into his bowel.']], 'WHY 96% LOOKS FINE', am); }
    }
    else if (n === 3) {                                     // ---- the heart goes short without a clot
      const beat = ((since * 124 / 60) % 1);
      { const X = sh(16, 14), Y = sh(96, 104), W = sh(300, 330), H = 96;                            // his artery, cut lengthwise
        c.fillStyle = '#c4666a'; c.beginPath(); c.roundRect(X, Y, W, H, 14); c.fill();
        c.save(); c.beginPath(); c.roundRect(X, Y, W, H, 14); c.clip();
        c.fillStyle = '#3a0a10'; c.beginPath();                                                      // the channel, with the old narrowing in it
        for (let i = 0; i <= 80; i++) { const u = i / 80, k = 1 - .66 * Math.exp(-Math.pow((u - .5) / .12, 2));
          c.lineTo(X + u * W, Y + H / 2 - H * .3 * k); }
        for (let i = 80; i >= 0; i--) { const u = i / 80, k = 1 - .66 * Math.exp(-Math.pow((u - .5) / .12, 2));
          c.lineTo(X + u * W, Y + H / 2 + H * .3 * k); } c.closePath(); c.fill();
        c.fillStyle = '#e8d8b0'; c.beginPath();                                                      // the plaque: old, smooth, firm
        for (const s of [-1, 1]) { c.moveTo(X + W * .24, Y + H / 2 + s * H * .3);
          for (let i = 0; i <= 60; i++) { const u = .24 + i / 60 * .52, k = 1 - .66 * Math.exp(-Math.pow((u - .5) / .12, 2));
            c.lineTo(X + u * W, Y + H / 2 + s * H * .3 * k); }
          c.lineTo(X + W * .76, Y + H / 2 + s * H * .3); c.closePath(); } c.fill();
        c.strokeStyle = '#fff2d4'; c.lineWidth = 3;                                                  // the cap over it, thick and unbroken
        for (const s of [-1, 1]) { c.beginPath();
          for (let i = 0; i <= 60; i++) { const u = .24 + i / 60 * .52, k = 1 - .66 * Math.exp(-Math.pow((u - .5) / .12, 2));
            c.lineTo(X + u * W, Y + H / 2 + s * H * .3 * k); } c.stroke(); }
        for (let i = 0; i < 7; i++) { const u = ((G.t * .3 + i / 7) % 1), k = 1 - .66 * Math.exp(-Math.pow((u - .5) / .12, 2));
          G.rbc(X + u * W, Y + H / 2 + Math.sin(i * 2.1 + u * 6) * H * .2 * k, 7, i, '#c8242c', .9); }
        c.restore();
        c.strokeStyle = '#8e4a52'; c.lineWidth = 3; c.beginPath(); c.roundRect(X, Y, W, H, 14); c.stroke();
        LB(X + W * .5, Y + H * .2, sh('The same narrowing for years: no crack, no clot', 'No crack, no clot'),
          sh(270, 300), sh(50, 46), {col: '#e8d8b0', fs: 14}); }
      { const cx = sh(186, 190), cy = sh(400, 426), R = sh(108, 116);                               // the left ventricle cut across
        c.fillStyle = '#8e2834'; c.beginPath(); c.arc(cx, cy, R, 0, T); c.fill();
        c.fillStyle = G.mix('#8e2834', '#cfa9a2', .8); c.beginPath(); c.arc(cx, cy, R * .58, 0, T); c.fill();    // the inner layer, pale
        c.fillStyle = '#2a0c10'; c.beginPath(); c.arc(cx, cy, R * .42, 0, T); c.fill();               // the cavity
        c.strokeStyle = 'rgba(255,190,180,.16)'; c.lineWidth = 2;
        for (let i = 0; i < 26; i++) { const a = i / 26 * T; c.beginPath();
          c.moveTo(cx + Math.cos(a) * R * .44, cy + Math.sin(a) * R * .44); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); }
        c.strokeStyle = '#e08a86'; c.lineWidth = 9; c.lineCap = 'round';                              // the artery lying on the surface
        c.beginPath(); c.arc(cx, cy, R * 1.04, -2.1, 1.1); c.stroke();
        c.strokeStyle = '#6a1218'; c.lineWidth = 3.4; c.beginPath(); c.arc(cx, cy, R * 1.04, -2.1, 1.1); c.stroke();
        for (let i = 0; i < 7; i++) { const a = -2.0 + i * .52; c.strokeStyle = '#e08a86'; c.lineWidth = 4.6;   // and the branches that dive in
          c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 1.04, cy + Math.sin(a) * R * 1.04);
          c.lineTo(cx + Math.cos(a + .06) * R * .66, cy + Math.sin(a + .06) * R * .66); c.stroke(); }
        LB(cx, cy - R * .5, sh('The inner third goes pale first', 'The inner third goes pale'),
          sh(250, 300), sh(560, 560), {col: '#cfa9a2', fs: 14});
        G.label2(cx - R * 1.16, cy + R * .4, 'Fed from the outside in', 62, 512, {col: '#e08a86'}); }
      if (!G.clean) { const X = 368, Y = 96, W = 238;                                                 // how long the gap between beats is
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 196, 10); c.fill(); G.taken(X, Y, W, 196);
        c.strokeStyle = G.rgba(am, .5); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'THE INNER LAYER IS FED', {al: 'left', fs: 12, col: am, raw: 1});
        G.text(X + 12, Y + 42, 'BETWEEN BEATS, NOT DURING THEM', {al: 'left', fs: 11, col: am, raw: 1});
        [['At 124 a minute', .484, .30, rd], ['At 88 a minute', .682, .32, g1]].forEach(([k, cyc, sys, col], i) => {
          const by = Y + 72 + i * 58, bw = W - 24, sc = bw / .7;
          G.text(X + 12, by, k, {al: 'left', fs: 12, col: '#9fb3c2', raw: 1});
          c.fillStyle = '#6a3a44'; c.fillRect(X + 12, by + 8, sys * sc, 20);
          c.fillStyle = col; c.fillRect(X + 12 + sys * sc, by + 8, (cyc - sys) * sc, 20);
          G.text(X + 12 + sys * sc + (cyc - sys) * sc / 2, by + 23, ((cyc - sys) * 1000).toFixed(0) + ' ms', {fs: 12, col: '#0d1117', w: 800, raw: 1}); });
        G.text(X + 12, Y + 188, 'The squeeze is dark, the filling is lit', {al: 'left', fs: 11, col: '#9fb3c2', raw: 1});
        panel(368, 308, 238, [['Troponin 0.42 then 0.86 ng/mL', am], ['A real heart attack, counted as one'],
          ['Type 2: starvation, not a clot', rd], ['Opening the artery treats the wrong thing']], 'WHAT THE BLOOD TEST SAYS', '#8fd8ff'); }
      if (beat < .3) G.glow(sh(170, 180), sh(392, 420), sh(120, 130), rd, .1);
    }
    else if (n === 4) {                                     // ---- a unit of red cells, and the line comes back
      const run = cl((since - .6) / 3.4);
      { const bx = sh(96, 92), by = sh(70, 66);                                                       // the bag of red cells
        c.fillStyle = '#5c0f16'; c.beginPath(); c.roundRect(bx - 42, by, 84, 110, 12); c.fill();
        c.fillStyle = '#9c1420'; c.beginPath(); c.roundRect(bx - 42, by + 110 * (1 - (1 - run) * .8), 84, 110 * (1 - run) * .8 + 1, 12); c.fill();
        c.strokeStyle = '#d8dee6'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(bx - 42, by, 84, 110, 12); c.stroke();
        c.fillStyle = '#d8dee6'; c.fillRect(bx - 16, by - 14, 32, 16);
        if (!G.clean) { G.text(bx, by + 40, 'RED CELLS', {fs: 12, col: '#ffd0d0', w: 700, raw: 1});
          G.text(bx, by + 60, 'one unit', {fs: 11, col: '#e0a0a0', raw: 1}); }
        const line = [[bx, by + 112], [bx + 30, by + 210], [bx + 16, by + 300], [sh(120, 116), sh(400, 432)]];
        G.duct(line, 4, {wall: '#cfd8e0', lum: '#7a1016', wt: 2});
        for (let i = 0; i < 6; i++) { const u = ((G.t * .35 + i / 6) % 1), q = G.along(line, u);
          if (q && run > .05) G.rbc(q[0], q[1], 6, i, '#c8242c', .95); } }
      { const X = sh(96, 100), Y = sh(388, 420), W = sh(276, 340), H = 78;                            // the vessel filling up again
        c.fillStyle = '#3a1418'; c.beginPath(); c.roundRect(X, Y, W, H, H / 2); c.fill();
        c.strokeStyle = '#9c4a52'; c.lineWidth = 5; c.stroke();
        const nc = 7 + Math.round(run * 7);
        for (let i = 0; i < nc; i++) { const u = ((G.t * .12 + i / nc) % 1);
          G.rbc(X + 18 + u * (W - 36), Y + H / 2 + Math.sin(i * 2.3 + u * 5) * 18, 15, i * 3, '#d6242c', 1); }
        G.text(X + W - 8, Y - 10, 'Hb ' + (6.8 + run * 3.2).toFixed(1) + ' g/dL', {al: 'right', fs: 15, col: g1, w: 800, raw: 1});
        LB(X + W * .5, Y + H * .5, sh('Three units: hemoglobin about 10 g/dL', 'Hemoglobin about 10'),
          sh(280, 300), sh(560, 560), {col: g1, fs: 14}); }
      if (!G.clean) { const X = 400, Y = 70, W = 206;
        c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(X, Y, W, 188, 10); c.fill(); G.taken(X, Y, W, 188);
        c.strokeStyle = G.rgba(g1, .5); c.lineWidth = 1.5; c.stroke();
        G.text(X + 12, Y + 24, 'WHAT CHANGES WITH IT', {al: 'left', fs: 12, col: g1, raw: 1});
        G.text(X + 128, Y + 46, 'before', {al: 'right', fs: 11, col: '#9fb3c2', raw: 1});
        G.text(X + 194, Y + 46, 'after', {al: 'right', fs: 11, col: '#9fb3c2', raw: 1});
        [['Hemoglobin', '6.8', '10'], ['Rate', '124', '88'], ['Pressure', '92/56', '118/70'],
          ['Oxygen out', '542', '741'], ['ST in V5', '1 mm down', 'back']].forEach(([k, a, b], i) => { const yy = Y + 70 + i * 23;
          G.text(X + 12, yy, k, {al: 'left', fs: 12, col: '#9fb3c2', raw: 1});
          G.text(X + 128, yy, a, {al: 'right', fs: 12, col: wt, raw: 1});
          G.text(X + 194, yy, b, {al: 'right', fs: 12, col: g1, raw: 1}); });
        panel(400, 276, 206, [['3,504 people, heart attack'], ['with anemia. Trigger 7 to 8'], ['against 10: death or another'],
          ['heart attack 16.9% against'], ['14.5%, p = 0.07.', am]], 'MINT, 2023', '#8fd8ff'); }
    }
    else { // n === 5                                       // ---- a clip on the vessel, and the layer grows back
      const heal = cl((since - 1.2) / 3.6), X = 8, W = sh(374, 600), Y = sh(256, 296);
      const w0 = wall(X, Y, W, {hole: 1 - heal * .62, hx: X + W * .42, hw: sh(104, 116), muc: .15 + heal * .85});
      { const cx = w0.hx, cy = w0.ay;                                                                // the clip across the vessel in the floor
        c.strokeStyle = '#dfe6ee'; c.lineWidth = 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx - 26, cy - 22); c.lineTo(cx - 8, cy + 4); c.lineTo(cx - 26, cy + 28); c.stroke();
        c.beginPath(); c.moveTo(cx + 26, cy - 22); c.lineTo(cx + 8, cy + 4); c.lineTo(cx + 26, cy + 28); c.stroke();
        c.strokeStyle = '#9fb3c2'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 8, cy + 4); c.lineTo(cx + 8, cy + 4); c.stroke();
        LB(cx, cy, sh('A clip across the vessel: the bleeding stops', 'A clip on the vessel'),
          sh(250, 300), sh(560, 556), {col: '#dfe6ee', fs: 14}); }
      LB(X + W * .78, Y - 2, sh('The mucus layer builds back', 'The layer builds back'), sh(240, 300), sh(52, 48), {col: MUC, fs: 14});
      if (!G.clean) { const PX = 462, PY = 92, R = 58;                                                // an acid-making cell, and the blocker on its pump
        c.fillStyle = '#e8b4ae'; c.beginPath(); c.ellipse(PX + R, PY + R, R, R * .88, 0, 0, T); c.fill();
        c.strokeStyle = '#b4767a'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#51306f'; c.beginPath(); c.ellipse(PX + R * .7, PY + R * 1.2, R * .26, R * .22, 0, 0, T); c.fill();
        c.fillStyle = '#7ec8f0'; c.beginPath(); c.roundRect(PX + R * 1.5, PY + R * .6, 22, 44, 8); c.fill();   // the pump in its wall
        c.fillStyle = '#ffd23c'; c.beginPath(); c.roundRect(PX + R * 1.5 + 4, PY + R * .6 - 16, 14, 18, 5); c.fill();
        for (let i = 0; i < 4; i++) { const u = ((G.t * .3 + i / 4) % 1);                              // the acid it can no longer send out
          G.ion(PX + R * 1.5 + 11 + u * 26, PY + R * .8 + Math.sin(i * 2) * 12, 'H', '#ff9a8a', 8, .25 * (1 - u)); }
        G.text(PX + R, PY + R * 2.2, 'The pump, shut down', {fs: 12, col: '#8fd8ff', raw: 1});
        G.taken(PX, PY + R * 2.1, R * 2.4, 20);
        panel(392, 286, 214, [['The naproxen stops for good'], ['An acid blocker: platelets'], ['cannot hold a plug in acid'],
          ['Test for H. pylori'], ['Aspirin back in a few days:', am], ['he still has a stent', am]], 'THE REST OF THE PLAN', g1); }
    }
    // his own tracing: V5, the line a millimetre down until the blood is back
    { const hr = n === 4 || n === 5 ? 88 : 124, per = 60 / hr, beats = [];
      const st = n === 5 ? 0 : n === 4 ? -.02 : -.056;
      for (let k = 0; k < 16; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per; if (tt > 0) beats.push({t: tt, p: 1, st: st}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? (hr === 124 ? 'EKG V5, 124/min' : 'EKG V5, 88/min')
        : ['EKG (V5): 124 a minute, the line 1 mm down', 'EKG (V5): 124 a minute, nothing to see outside',
          'EKG (V5): the line is down in most leads, not one territory', 'EKG (V5): 1 mm down, no clot behind it',
          'EKG (V5): 88 a minute, the line coming back', 'EKG (V5): 88 a minute, back on the baseline'][n]); }
    { const rows = [[['Hemoglobin 6.8 g/dL', rd], ['Pulse 124, BP 92/56', am], ['Aspirin and naproxen, no acid blocker'], ['Black stools for two days', '#9fb3c2']],
      [['Hemoglobin 6.8 g/dL', rd], ['Pulse 124, BP 92/56', am], ['BUN 58 with creatinine 1.1: ratio 53'], ['Nothing red to see, only black', '#9fb3c2']],
      [['Hemoglobin 6.8 g/dL', rd], ['Pulse 124, BP 92/56', am], ['SpO2 96%, and that is normal', g1], ['Oxygen out 886 to 542 mL/min', am]],
      [['Hemoglobin 6.8 g/dL', rd], ['Pulse 124: filling time halved', am], ['Troponin 0.42 then 0.86'], ['Type 2: no clot to open', '#9fb3c2']],
      [['Hemoglobin about 10 g/dL', g1], ['Pulse 88, BP 118/70', g1], ['Oxygen out 542 to 741 mL/min', g1], ['No loading doses, no heparin', am]],
      [['Hemoglobin about 10 g/dL', g1], ['Pulse 88, BP 118/70', g1], ['Clip, acid blocker, no naproxen', g1], ['Aspirin back within days', am]]][n];
      G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }
  }
});

// ---- heart:stableangina: the hill, the fixed narrowing, and what the muscle asks for (2027-01-01, for the lesson modules)
S.push({id: 'uphill', sim: 'heart', lv: 'Organ', title: 'The hill: a narrowing that only shows when he climbs',
  zin: 'myo-ap', zout: 'organ',
  kw: /stable angina|exertional|demand|rate.?pressure|treadmill|exercise test|fixed narrowing|nitroglycerin/i,
  src: [['ISCHEMIA: opening a stable narrowing relieves the pain, it does not lengthen the life (NEJM 2020)', P('32227755')],
    ['Why 80% of the width is 96% of the area, and what flow does below it (Gould, Am J Cardiol 1974)', P('4835753')],
['Rate times pressure as a rough index of what the heart is using, and its limits (Int J Cardiol 1999)', P('10574399')],
    ['The 2021 guideline on chest pain: who needs a picture of the arteries, and when', P('34756653')],
  ],
  steps: [{t: 'At rest, the narrowing costs him nothing', d: '<b>What you see:</b> the front artery of his heart, cut lengthwise, with a plaque that has been there for years. It is <b>80% of the width</b> gone, and the cap over it is thick, smooth and firm. Nothing about it is about to break.<br><b>Why he feels nothing sitting down:</b> the small vessels beyond the narrowing have already widened as far as they go, and at rest that is enough. The two bars are level: what the muscle asks for, and what the artery brings.<br><b>What he costs at rest:</b> 76 a minute at 146/84. Multiply the rate by the top pressure and you get about <b>11,100</b>, the rough number for what a heart is asking for. It is not a measurement of oxygen; it is a number that rises and falls with the work, and it is the one that predicts when his pain starts.<br><b>What is already spent:</b> his reserve. A healthy artery can raise its flow four or five times on demand. His has used most of that just to stay level at rest, which is exactly why there is nothing left for the hill.'},
    {t: 'Why 80% of the width is 96% of the area', d: '<b>What you see:</b> the same place cut across instead of along. The plaque takes 80% of the <b>width</b>. Blood does not flow through a width, it flows through an <b>area</b>, and area goes with the square of what is left.<br><b>The arithmetic:</b> 20% of the width is left, and 20% squared is 4%. <b>Ninety-six per cent of the channel is gone.</b> That is why a number that sounds like a partial blockage behaves like a nearly complete one the moment demand rises.<br><b>Where the thresholds sit:</b> narrowings below about half the width change nothing. Above about 70% the flow during exercise starts to fall short, and above about 90% it falls short at rest as well. He sits in the band where rest is comfortable and effort is not.<br><b>And why it took four months to notice:</b> a plaque grows outward before it grows inward, and the artery quietly widens around it for years. By the time it shows up as a symptom it is old.'},
    {t: 'Minute five on the hill', d: '<b>What you see:</b> the same artery, the same plaque, nothing changed in it at all, and the muscle behind it now going short. His rate is <b>128</b> and his pressure <b>182/86</b>. The number for what he is asking for climbs from 11,100 to about <b>23,300</b>: double.<br><b>And what arrives hardly moves.</b> The small vessels beyond the plaque were already open; there is no second gear. The bar on the right stays where it was while the bar beside it doubles, and the gap between them is the pain.<br><b>Where it shows first:</b> the <b>inner third</b> of the left ventricle, the layer fed last and squeezed hardest, and the layer that is fed only between beats. At 128 a minute the gap between beats is about half what it was.<br><b>On the tracing:</b> the line in <b>V4 to V6 sinks about 2 mm</b>, flat rather than sloping up. His symptoms are the same heavy tightness he gets on his own hill, which is what makes the test a true one rather than a curiosity.'},
    {t: 'Three minutes of rest, and it is over', d: '<b>What you see:</b> he stops. Within a minute the rate falls toward 82, the pressure comes back to where it lives, and what the muscle is asking for drops below what the artery can bring. The bars are level again and the line in V5 returns to the baseline.<br><b>Nothing died.</b> His troponin stays normal, his wall moves normally afterward, and the picture is exactly as it was before he started. That is the difference between this and a heart attack: the supply never failed completely, and it was restored before anything was lost.<br><b>Why that is the definition:</b> stable angina is the same trigger, the same amount of effort, the same few minutes of rest, for months. The moment it starts coming on sooner, at rest, or takes longer to settle, it is no longer this, and it is treated as an emergency.<br><b>What it also tells you:</b> a normal tracing at rest rules nothing out. His is normal every time he sits in a waiting room.'},
    {t: 'A tablet under the tongue', d: '<b>What you see:</b> nitroglycerin, which does almost nothing to the plaque. It is turned into nitric oxide in the vessel wall, and it works hardest on the <b>veins</b>.<br><b>What widening the veins does:</b> it leaves blood standing in them instead of returning it to the heart. Less comes back, so the heart is less full at the start of each beat, so it is smaller, so its wall tension is lower, and a smaller heart costs less oxygen to move. His pressure settles at <b>124/76</b> and what he is asking for falls from about 12,000 to about 10,200.<br><b>And a little at the other end:</b> it widens the big arteries of the heart itself and any collaterals, so a little more arrives as well. The relief usually comes within two or three minutes.<br><b>The one rule that matters:</b> never with sildenafil or tadalafil in the last day or two. Both work on the same pathway, and together they can drop a pressure to a level he does not recover from.'},
    {t: 'A stent, and the same hill', d: '<b>What you see:</b> a stent opening the narrowing: 80% of the width down to nothing, and the channel back to full size. He climbs the same hill at the same 126 a minute with a flat line and no tightness.<br><b>What it buys him:</b> the symptom. In <b>ISCHEMIA</b>, 5,179 people with stable disease and a positive test were randomized to an early invasive approach or to medicines alone. Over a median of <b>3.2 years</b> there was no difference in death or heart attack: 145 deaths against 144. The invasive group had better relief of angina, and the more angina someone had, the more they gained.<br><b>What it does not buy him:</b> a longer life, and no protection against the next plaque, which will be a different one. Heart attacks mostly come from plaques that were not the tightest.<br><b>So what actually lengthens it:</b> stopping the cigarettes, a high-intensity statin, aspirin, controlling the pressure, and moving. The stent treats the hill; the rest treats the disease.'}],
  draw(G) { const c = G.ctx, T = G.TAU, D = this.D = this.D || {step: -1, at: 0};
    if (D.step !== G.step) { D.step = G.step; D.at = G.t; }
    const since = G.t - D.at, n = G.step, sh = (a, b) => G.narrow ? b : a,
      cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lp = (a, b, u) => a + (b - a) * u;
    G.bg('#151b24', '#070b10');
    const LB = (x, y, t, lx, ly, o = {}) => G.label(x, y, t, lx, ly, G.clean ? Object.assign({}, o, {fs: (o.fs || 15) * 1.32}) : o);
    const WALL = '#c4666a', PLQ = '#e8d8b0', LUM = '#3a0a10', PALE = '#cfa9a2', MUS = '#8e2834';
    const panel = (x, y, w, lines, ttl, col) => { const h = 22 + lines.length * 22 + (ttl ? 16 : 0);
      c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); G.taken(x, y, w, h);
      c.strokeStyle = G.rgba(col, .5); c.lineWidth = 1.5; c.stroke();
      if (ttl) G.text(x + 12, y + 22, ttl, {al: 'left', fs: 12, col: col, raw: 1});
      lines.forEach(([s, cc], i) => G.text(x + 12, y + (ttl ? 48 : 26) + i * 22, s, {al: 'left', fs: 13, col: cc || wt, raw: 1}));
      return h; };
    // his artery cut lengthwise. nar = how much of the width the plaque takes, stent = how far it has been pushed back open
    const artery = (x, y, w, h, nar, o = {}) => {
      const k = u => 1 - nar * (1 - (o.stent || 0)) * Math.exp(-Math.pow((u - .5) / .13, 2)), half = h * .32;
      c.fillStyle = WALL; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill();
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 16); c.clip();
      c.fillStyle = LUM; c.beginPath();
      for (let i = 0; i <= 90; i++) { const u = i / 90; c.lineTo(x + u * w, y + h / 2 - half * k(u)); }
      for (let i = 90; i >= 0; i--) { const u = i / 90; c.lineTo(x + u * w, y + h / 2 + half * k(u)); } c.closePath(); c.fill();
      c.fillStyle = PLQ;                                                                              // the plaque, above and below
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + w * .2, y + h / 2 + s * half);
        for (let i = 0; i <= 60; i++) { const u = .2 + i / 60 * .6; c.lineTo(x + u * w, y + h / 2 + s * half * k(u)); }
        c.lineTo(x + w * .8, y + h / 2 + s * half); c.closePath(); c.fill(); }
      c.strokeStyle = '#fff4dc'; c.lineWidth = 3.5;                                                   // the cap over it: thick and unbroken
      for (const s of [-1, 1]) { c.beginPath();
        for (let i = 0; i <= 60; i++) { const u = .2 + i / 60 * .6; c.lineTo(x + u * w, y + h / 2 + s * half * k(u)); } c.stroke(); }
      if (o.stent) { c.strokeStyle = G.rgba('#e6eef5', cl(o.stent * 1.6)); c.lineWidth = 2.6;         // the stent holding it open
        for (let i = 0; i < 9; i++) { const u = .22 + i * .065;
          c.beginPath(); c.moveTo(x + u * w, y + h / 2 - half * k(u)); c.lineTo(x + (u + .032) * w, y + h / 2 + half * k(u + .032));
          c.lineTo(x + (u + .065) * w, y + h / 2 - half * k(u + .065)); c.stroke(); } }
      const fl = o.flow ?? 1;
      for (let i = 0; i < 12; i++) { const u = ((G.t * .18 * fl + i / 12) % 1), kk = k(u);            // the blood getting through
        G.rbc(x + u * w, y + h / 2 + Math.sin(i * 2.1 + u * 7) * half * kk * .64, 8, i, '#c8242c', .9); }
      c.restore();
      c.strokeStyle = '#8e4a52'; c.lineWidth = 3; c.beginPath(); c.roundRect(x, y, w, h, 16); c.stroke();
      return {x, y, w, h, mid: y + h / 2, nx: x + w * .5}; };
    // the two bars: what the muscle is asking for, and what the artery brings
    const bars = (x, y, w, h, needs, gets, prod) => {
      c.fillStyle = 'rgba(8,16,22,.92)'; c.beginPath(); c.roundRect(x, y, w, h, 10); c.fill(); G.taken(x, y, w, h);
      c.strokeStyle = 'rgba(140,170,190,.35)'; c.lineWidth = 1.5; c.stroke();
      const bw = (w - 54) / 2, bh = h - 86, by = y + 52;
      [['Asks for', needs, am], ['Brings', gets, g1]].forEach(([k, v, col], i) => { const bx = x + 18 + i * (bw + 18);
        c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(bx, by, bw, bh);
        c.fillStyle = col; c.fillRect(bx, by + bh * (1 - v), bw, bh * v);
        G.text(bx + bw / 2, by + bh + 20, k, {fs: 12, col: '#9fb3c2', raw: 1}); });
      if (needs - gets > .05) { const gy = by + bh * (1 - needs), gh = bh * (needs - gets);           // the gap between them
        c.strokeStyle = rd; c.lineWidth = 2; c.setLineDash([5, 4]);
        c.strokeRect(x + 18, gy, w - 36, gh); c.setLineDash([]);
        G.text(x + w * .74, gy + gh / 2 + 5, 'the gap', {fs: 13, col: rd, w: 700, raw: 1}); }
      G.text(x + w / 2, y + 22, 'RATE x PRESSURE ' + prod, {fs: 12, col: am, raw: 1});
      return {by, bh}; };
    // the left ventricle cut across, with the inner third going pale
    const ring = (cx, cy, R, pale, size = 1) => { R = R * size;
      c.fillStyle = MUS; c.beginPath(); c.arc(cx, cy, R, 0, T); c.fill();
      c.fillStyle = G.mix(MUS, PALE, .8 * pale); c.beginPath(); c.arc(cx, cy, R * .58, 0, T); c.fill();
      c.fillStyle = '#2a0c10'; c.beginPath(); c.arc(cx, cy, R * .42, 0, T); c.fill();
      c.strokeStyle = 'rgba(255,190,180,.16)'; c.lineWidth = 2;
      for (let i = 0; i < 24; i++) { const a = i / 24 * T; c.beginPath();
        c.moveTo(cx + Math.cos(a) * R * .44, cy + Math.sin(a) * R * .44); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); }
      c.strokeStyle = '#e08a86'; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.arc(cx, cy, R * 1.04, -2.1, 1.1); c.stroke();
      c.strokeStyle = '#6a1218'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R * 1.04, -2.1, 1.1); c.stroke();
      for (let i = 0; i < 6; i++) { const a = -1.9 + i * .6; c.strokeStyle = '#e08a86'; c.lineWidth = 4;
        c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 1.04, cy + Math.sin(a) * R * 1.04);
        c.lineTo(cx + Math.cos(a + .06) * R * .66, cy + Math.sin(a + .06) * R * .66); c.stroke(); }
      return {cx, cy, R}; };

    const AX = sh(14, 10), AY = sh(86, 84), AW = sh(330, 286), AH = sh(104, 96);
    const BX = sh(366, 330), BY = sh(70, 62), BW = sh(238, 270), BH = sh(244, 248);
    const RX = sh(132, 150), RY = sh(430, 442), RR = sh(92, 104);
    if (n === 1) {                                          // ---- why 80% of the width is 96% of the area
      const cut = (cx, cy, R, nar, ttl, col) => {
        c.fillStyle = WALL; c.beginPath(); c.arc(cx, cy, R * 1.26, 0, T); c.fill();
        c.strokeStyle = '#8e4a52'; c.lineWidth = 3; c.stroke();
        c.fillStyle = PLQ; c.beginPath(); c.arc(cx, cy, R, 0, T); c.fill();                           // the plaque filling the ring
        c.strokeStyle = '#fff4dc'; c.lineWidth = 3; c.stroke();
        const ri = R * (1 - nar);
        c.fillStyle = LUM; c.beginPath(); c.arc(cx, cy, ri, 0, T); c.fill();                          // what is left of the channel
        for (let i = 0; i < 9; i++) { const a = hash(i) * T + G.t * .3, k = Math.sqrt(hash(i * 3 + 2)) * Math.max(0, ri - 7);
          G.rbc(cx + Math.cos(a) * k, cy + Math.sin(a) * k, Math.min(9, ri * .34), i, '#c8242c', .95); }
        c.strokeStyle = G.rgba('#8fd8ff', .9); c.lineWidth = 2; c.setLineDash([5, 4]);                // the width that is left
        c.beginPath(); c.moveTo(cx - ri, cy + R * 1.5); c.lineTo(cx + ri, cy + R * 1.5); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.moveTo(cx - ri, cy + R * 1.42); c.lineTo(cx - ri, cy + R * 1.58);
        c.moveTo(cx + ri, cy + R * 1.42); c.lineTo(cx + ri, cy + R * 1.58); c.stroke();
        if (!G.clean) { G.text(cx, cy - R * 1.55, ttl, {fs: 14, col: col, w: 700, raw: 1}); G.taken(cx - R * 1.3, cy - R * 1.76, R * 2.6, 22);
          G.text(cx, cy + R * 1.5 + 26, nar ? '20% of the width' : 'the whole width', {fs: 12, col: '#8fd8ff', raw: 1});
          G.taken(cx - R * 1.3, cy + R * 1.5 + 14, R * 2.6, 20); }
        return {cx, cy, R, ri}; };
      const a = cut(sh(150, 160), sh(196, 206), sh(84, 92), 0, 'A HEALTHY ARTERY', g1);
      const b = cut(sh(430, 440), sh(196, 206), sh(84, 92), .8, 'HIS ARTERY', rd);
      LB(b.cx, b.cy, sh('Only 4% of the area is left', '4% of the area left'), sh(300, 300), sh(44, 44), {col: rd, fs: 15});
      if (!G.clean) { panel(18, 388, 286, [['20% of the width is left.'], ['Area goes with the square'],
          ['of it: 0.20 x 0.20 = 0.04.'], ['Four per cent.', am]], 'THE ARITHMETIC', '#8fd8ff');
        panel(318, 388, 286, [['Under 50%: nothing changes'], ['Over 70%: effort falls short', am],
          ['Over 90%: rest falls short too', rd], ['He sits in the middle band']], 'WHERE THE THRESHOLDS SIT', g1); }
      else LB(a.cx, a.cy, 'All of it open', 300, 560, {col: g1, fs: 15});
    }
    else {
      const st = n === 5 ? cl((since - .8) / 1.8) : 0, small = n === 4 ? 1 - cl((since - 1) / 2.4) * .16 : 1;
      const A = artery(AX, AY, AW, AH, .8, {stent: st, flow: n === 2 ? 1.5 : 1});
      { const br = [[A.x + A.w * .84, A.mid - 30], [A.x + A.w * .86, A.mid + 34]];                    // the small vessels beyond it
        for (const [bx, by] of br) { const wide = n === 5 ? 9 : 13;
          c.strokeStyle = '#c4666a'; c.lineWidth = wide; c.lineCap = 'round';
          c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + sh(52, 48), by + (by < A.mid ? -34 : 34)); c.stroke();
          c.strokeStyle = LUM; c.lineWidth = wide - 6; c.beginPath();
          c.moveTo(bx, by); c.lineTo(bx + sh(52, 48), by + (by < A.mid ? -34 : 34)); c.stroke(); } }
      const prod = ['11,100', '', '23,300', '12,000', '10,200', '22,900'][n];
      const nd = [.46, 0, 1, .5, .42, .96][n], gt = [.46, 0, .56, .5, .46, .96][n];
      bars(BX, BY, BW, BH, nd, gt, prod);
      ring(RX, RY, RR, n === 2 ? cl((since - 1) / 2.4) : 0, small);
      if (n === 0) {
        LB(A.nx, A.mid - AH * .2, sh('80% of the width, and the cap is thick and firm', '80% of the width gone'),
          sh(230, 300), sh(50, 46), {col: PLQ, fs: 14});
        LB(A.x + A.w * .92, A.mid + 50, sh('The small vessels beyond are already as wide as they go', 'Already wide open'),
          sh(270, 300), sh(244, 556), {col: '#e08a86', fs: 14});
        G.label2(RX, RY - RR * .5, 'The muscle behind the narrowing', 150, 560, {col: PALE});
        if (!G.clean) panel(sh(300, 300), 396, 300, [['76 a minute, 146/84'], ['Rate x pressure about 11,100', am],
          ['Flow is enough, with nothing to spare'], ['He feels nothing at all', '#9fb3c2']], 'SITTING IN THE DINER', g1);
      }
      else if (n === 2) {
        LB(A.nx, A.mid - AH * .2, sh('Nothing in the artery has changed', 'The artery is the same'),
          sh(230, 300), sh(50, 46), {col: PLQ, fs: 14});
        LB(RX, RY - RR * .5, sh('The inner third goes pale', 'The inner third goes pale'),
          sh(150, 300), sh(560, 560), {col: PALE, fs: 14});
        if (!G.clean) panel(sh(300, 300), 396, 300, [['128 a minute, 182/86'], ['Rate x pressure about 23,300', rd],
          ['Double the asking, the same supply'], ['V4 to V6 down 2 mm, flat', am]], 'MINUTE FIVE ON THE HILL', rd);
      }
      else if (n === 3) {
        LB(RX, RY - RR * .5, sh('The muscle is fed again: nothing died', 'Nothing died'),
          sh(180, 300), sh(560, 560), {col: g1, fs: 14});
        if (!G.clean) panel(sh(300, 300), 396, 300, [['Three minutes of rest'], ['82 a minute, 146/84'],
          ['Rate x pressure back to about 12,000', g1], ['Troponin normal, the wall moves', g1]], 'AT THE TOP OF THE HILL, STOPPED', g1);
      }
      else if (n === 4) {
        { const vx = sh(292, 286), vy = sh(454, 462), wide = 1 - small + .3;                           // a vein, widening
          c.strokeStyle = '#4a6fa8'; c.lineWidth = 16 + wide * 58; c.lineCap = 'round';
          c.beginPath(); c.moveTo(vx, vy + 70); c.quadraticCurveTo(vx + sh(90, 80), vy + 20, vx + sh(180, 150), vy + 60); c.stroke();
          c.strokeStyle = '#16304a'; c.lineWidth = 8 + wide * 50; c.beginPath();
          c.moveTo(vx, vy + 70); c.quadraticCurveTo(vx + sh(90, 80), vy + 20, vx + sh(180, 150), vy + 60); c.stroke();
          for (let i = 0; i < 7; i++) { const u = ((G.t * .08 + i / 7) % 1);                           // blood standing in it
            const px = lp(vx, vx + sh(180, 150), u), py = vy + 70 - 60 * u * (1 - u) * 2 + Math.sin(i * 2) * wide * 16;
            G.rbc(px, py, 8, i, '#7a2a36', .9); }
          LB(vx + sh(90, 76), vy + 44, sh('The veins widen, so less blood comes back', 'The veins widen'),
            sh(250, 300), sh(560, 556), {col: '#8fb4e0', fs: 14}); }
        LB(RX, RY - RR * .5, sh('A smaller heart costs less to move', 'A smaller heart costs less'),
          sh(150, 300), sh(52, 46), {col: PALE, fs: 14});
        if (!G.clean) panel(292, 330, 300, [['82 a minute, 124/76'], ['Rate x pressure about 10,200', g1],
          ['Never with sildenafil or tadalafil', rd]], 'NITROGLYCERIN UNDER THE TONGUE', '#8fd8ff');
      }
      else if (n === 5) {
        LB(A.nx, A.mid - AH * .2, sh('The stent holds it open: 80% to nothing', 'Stent: 80% to nothing'),
          sh(230, 300), sh(50, 46), {col: '#e6eef5', fs: 14});
        LB(RX, RY - RR * .5, sh('The same hill, no tightness', 'The same hill, no pain'),
          sh(160, 300), sh(560, 560), {col: g1, fs: 14});
        if (!G.clean) panel(sh(300, 300), 396, 300, [['5,179 people, stable disease'], ['Early stent against medicines alone'],
          ['Over 3.2 years: 145 deaths against 144', am], ['Better relief of pain, the same survival', '#9fb3c2']], 'ISCHEMIA, 2020', '#8fd8ff');
      }
    }
    // his own tracing: V5, flat until he is five minutes up the hill
    { const hr = [76, 76, 128, 82, 82, 126][n], per = 60 / hr, beats = [];
      for (let k = 0; k < 18; k++) { const tt = D.at + (Math.floor((G.t - D.at) / per) - k) * per;
        if (tt > 0) beats.push({t: tt, p: 1, st: n === 2 ? -.11 : 0}); }
      G.ecg(620, 44, 356, 180, beats, G.narrow ? 'EKG V5, ' + hr + '/min'
        : ['EKG (V5): at rest, 76 a minute, flat', 'EKG (V5): at rest, nothing to see',
          'EKG (V5): 128 a minute, 2 mm down and flat', 'EKG (V5): 82 a minute, back on the line',
          'EKG (V5): 82 a minute after the tablet', 'EKG (V5): the same hill, 126 a minute, flat'][n]); }
    { const rows = [[['Pulse 76, BP 146/84'], ['Rate x pressure about 11,100', am], ['80% of the width, 96% of the area'], ['Nothing at all sitting down', '#9fb3c2']],
      [['80% of the width is gone', am], ['4% of the area is left', rd], ['Over 70%: effort falls short'], ['Over 90%: rest falls short', '#9fb3c2']],
      [['Pulse 128, BP 182/86', rd], ['Rate x pressure about 23,300', rd], ['V4 to V6 down 2 mm, flat', am], ['Output 12.3 L/min, SvO2 35%', '#9fb3c2']],
      [['Pulse 82, BP 146/84', g1], ['Rate x pressure about 12,000', g1], ['The line is back on the baseline', g1], ['Troponin normal: nothing died', '#9fb3c2']],
      [['Pulse 82, BP 124/76', g1], ['Rate x pressure about 10,200', g1], ['Output 6.2 L/min, index 2.8'], ['Never with sildenafil or tadalafil', rd]],
      [['The same hill, 126 a minute', g1], ['No tightness, and a flat line', g1], ['The narrowing is gone'], ['Relief of pain, not a longer life', am]]][n];
      G.readout(620, 262, 356, G.clean ? rows.slice(0, 3) : rows, 15); }
  }
});

})();
