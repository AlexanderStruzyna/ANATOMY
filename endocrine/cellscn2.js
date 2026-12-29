// Endocrine close-ups, set 2 (2026-12-20): pituitary tumour and the chiasm, thyroid storm, pheochromocytoma crisis, sodium and the brain
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'endocrine';

S.push({id: 'pit-adenoma', src: [['Review of bleeding into the pituitary, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11084238/'], ['International consensus on prolactin tumors, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37670148/']], sim: SIM, lv: 'Organ', title: 'Pituitary tumor: pressing on the optic chiasm', zout: 'hpa-organ',
  kw: /pituitar|adenoma|macroadenoma|prolactin|acromegal|chiasm|bitemporal|hemianop|apoplexy|cabergoline|bromocriptine|transsphenoidal|sella|cushing.?s disease/i,
  steps: [
    {t: 'The pituitary in its saddle', d: '<b>What you see:</b> a cut through the skull base from the front. The pink pituitary lies in a bony cup. Above it cross the <b>nerves of the eyes</b>, on both sides run arteries and the nerves that move the eyes. The two circles show what the patient sees.<br><b>Good to know:</b> it is as big as a pea and controls most other glands.'},
    {t: 'A tumor grows', d: '<b>What you see:</b> a round tumor in the pituitary. The view is still full.<br><b>What it is:</b> nearly always <b>benign</b>. Some make too much of a hormone: <b>prolactin</b> (no periods, milk), growth hormone (large hands), ACTH (Cushing disease). Others are silent.<br><b>Good to know:</b> on MRIs done for another reason about 1 in 10 people has a small one. It must be checked but is often harmless.'},
    {t: 'It presses on the eye nerves', d: '<b>What you see:</b> the tumor pushes the crossing up. The <b>outer half</b> is missing on both sides.<br><b>Why the outer half:</b> the fibers that cross in the middle come from there.<br><b>At the bedside:</b> patients notice it late. They bump into door frames or cars at the side. Test it with your fingers, one eye at a time. Prolactin of only 62 here comes from the pressure, not from the tumor cells.'},
    {t: 'Sudden bleeding', d: '<b>What you see:</b> blood in the tumor. Cortisol is very low, blood pressure 82.<br><b>What the patient has:</b> the <b>worst headache of life</b>, vomiting, double vision, a drooping lid, loss of vision. It looks like a brain bleed or meningitis.<br><b>What kills first:</b> the missing <b>cortisol</b>, not the pressure.<br><b>At the bedside:</b> often a plain CT misses it. Ask for an MRI of the pituitary.'}],
  tx: {on: 'Hydrocortisone first, then the tumor', d: '<b>In a sudden bleed:</b> <b>hydrocortisone 100 mg</b>, then surgery if vision gets worse.<br><b>Prolactin tumors:</b> <b>cabergoline</b>, even for large ones.<br><b>Most others:</b> surgery through the nose.<br><b>Order when replacing:</b> <b>cortisol before thyroid hormone</b>, otherwise you set off a crisis.<br><b>After surgery:</b> measure urine and sodium. Much clear urine on day 1 to 3, low sodium around day 7. Clear fluid from the nose may be brain fluid.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const grow = G.on(1), up = G.on(2), apo = G.on(3), tx = G.tx;
    const size = (grow * .5 + up * .7 + apo * .15) * (1 - tx * .7);
    const red = apo > .3 && tx < .5, press = Math.max(0, size - .45) * 2.2, tg = size > .02 ? Math.min(1, size * .85 + press * .1) : 0; G.sella(290, 345, 1.12, {g: tg, col: red ? G.mix('#c08090', '#7a1022', apo) : '#c08ab0'}); if (red) { const R = (16 + tg * 72) * 1.12, X = 290 + (18 - tg * 14) * 1.12, Y = 345 + (26 - tg * 34) * 1.12; for (let i = 0; i < 4; i++) { ctx.fillStyle = G.rgba(i % 2 ? '#3a0410' : '#a01424', .75 * apo); G.blobPath(X + (i - 1.5) * R * .3, Y + (i % 2 - .4) * R * .5, R * .4, R * .3, i + 3, .16); ctx.fill(); } }
    G.label(290, 460, 'Sella turcica (bone)', 290, 580, {fs: 13}); G.label(460, 350, 'Cavernous sinus + carotid', 640, 420, {fs: 12}); G.label(290, 385 - size * 70, size > .02 ? red ? 'Bleed into the tumor' : 'Adenoma' : 'Pituitary', 95, 470, {fs: 13, col: red ? '#ff9090' : undefined}); G.label(290, 240 - Math.max(0, tg - .4) * 90, press > .3 ? 'Crossing fibers squashed' : 'Optic chiasm', 300, 26, {fs: 13, col: press > .3 ? '#ffb090' : undefined});
    // visual fields
    const vf = (x, side) => { ctx.fillStyle = '#20303a'; ctx.beginPath(); ctx.arc(x, 200, 70, 0, G.TAU); ctx.fill();
      const lost = Math.min(1, press); ctx.fillStyle = '#9fd0e8'; ctx.beginPath(); ctx.arc(x, 200, 66, -Math.PI / 2, Math.PI / 2, side === 'L'); ctx.fill();
      ctx.fillStyle = G.mix('#9fd0e8', '#05090d', lost); ctx.beginPath(); ctx.arc(x, 200, 66, Math.PI / 2, -Math.PI / 2, side === 'L'); ctx.fill(); ctx.strokeStyle = '#5a7a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 130); ctx.lineTo(x, 270); ctx.stroke(); };
    // L eye: temporal field is left side
    vf(690, 'R'); vf(880, 'L');
    G.text(690, 290, 'Left eye', {fs: 13}); G.text(880, 290, 'Right eye', {fs: 13});
    G.text(780, 100, press > .3 ? 'BITEMPORAL HEMIANOPIA' : 'VISUAL FIELDS', {fs: 14, col: press > .3 ? '#ffb090' : '#9fb3c2'});
    const cort = apo * (1 - tx);
    G.readout(565, 480, 420, [['Prolactin ' + Math.round(12 + grow * 30 + up * 20), '#e8eef5'], ['Cortisol ' + (cort > .3 ? 'very low: shock risk' : 'normal') + '   BP ' + Math.round(122 - cort * 40), cort > .3 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'storm', src: [['International consensus on thyroid storm, 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13506520/'], ['Review of thyroid storm, 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13099200/']], sim: SIM, lv: 'Organ', title: 'Thyroid storm: a body in overdrive', zout: 'hpa-organ', zin: 'thyroid',
  kw: /storm|thyrotox|hyperthyroid|graves|toxic|ptu|propylthiouracil|methimazole|methimazole|lugol|iodine|propranolol|burch|wartofsky|atrial fibrillation|tachycard/i,
  steps: [
    {t: 'Thyroid hormone sets the pace', d: '<b>What you see:</b> the thyroid, the heart and its ECG with a normal pulse. 98.4 °F.<br><b>What T3 does:</b> in almost every cell it speeds up energy use, makes heat and puts more <b>receptors for adrenaline</b> on the heart.<br><b>Good to know:</b> most T3 is made from T4 outside the thyroid.'},
    {t: 'Graves disease', d: '<b>What you see:</b> a large gland, more hormone, a faster heart. Free T4 is 4.7, TSH below 0.01.<br><b>Why TSH is so low:</b> the pituitary has switched itself off, but the antibodies keep going.<br><b>At the bedside:</b> warm moist skin, tremor, weight loss, bulging eyes. The heart beats fast even during <b>sleep</b>. In a nervous person it slows down then.'},
    {t: 'Storm', d: '<b>What you see:</b> 104.9 °F, very fast atrial fibrillation, confusion, a failing heart.<br><b>What starts it:</b> infection, surgery, birth, <b>iodine contrast</b> or tablets stopped.<br><b>How to recognize it:</b> by the <b>patient</b>, not by the lab. The hormone level is no higher than in ordinary Graves disease. Fever plus confusion plus a very fast heart is enough to start.<br><b>How bad:</b> about 1 in 10 dies even with treatment.'}],
  tx: {on: 'Four drugs in the right order', d: '<b>1. Propranolol</b> 60 to 80 mg every 4 to 6 hours. If the heart is weak, <b>esmolol</b> in small steps, because it stops working within minutes.<br><b>2. PTU</b> (500 to 1,000 mg, then 250 mg every 4 hours) or methimazole.<br><b>3. Iodine at least 1 hour later.</b> Given first, it feeds the gland.<br><b>4. Hydrocortisone</b> 300 mg, then 100 mg every 8 hours (the 2026 consensus uses less: 100 mg, then 50 mg every 6 hours).<br><b>Cool</b> with acetaminophen and blankets. <b>No aspirin</b>: it frees more hormone. Treat the trigger.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1210', '#060404');
    const grv = G.on(1), st = G.on(2), tx = G.tx;
    const drive = (grv * .5 + st * .6) * (1 - tx * .75);
    // thyroid gland
    const ab = (x, y, i, a) => { for (const [p, q, an] of [[0, 6, 1.57], [-6, -5, .8], [6, -5, 2.34]]) G.protein(x + p, y + q, 7, '#b0a0f0', {ry: 4, rot: an, seed: i, a}); };
    G.glow(205, 200, 190, '#ff5030', drive * .35); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 420, 440); ctx.clip(); G.art('thyroid', 205, 235, 215 * (1 + grv * .22), {tint: ['#ff3a20', drive * .1]}); ctx.restore();
    G.label(155, 215, grv > .3 ? 'Big, overactive gland (Graves\')' : 'Thyroid', 200, 40, {fs: 13});
    if (grv > .05) { G.swarm(8, 2, 90, 130, 230, 140, (x, y, i) => G.germ ? ab(x, y, i, grv * (1 - tx * .5)) : 0); }
    // hormones out
    G.flow(Math.round(4 + drive * 18), 3, (u, i) => G.along([[255, 225], [400, 260 + (i % 3) * 40], [620, 280 + (i % 3) * 60]], u), .3 + drive * .3, (x, y, i) => G.ion(x, y, i % 3 ? 'T4' : 'T3', i % 3 ? '#f0c060' : '#ff8040', 11));
    // heart
    const hr = Math.round(78 + grv * 30 + st * 50 - tx * 70 * (grv * .4 + st * .6));
    const beat = .5 + .5 * Math.sin(G.t * G.TAU * hr / 60);
    { const hs = 1 + beat * .05; G.art('heart', 790, 225, 285 * hs, {tint: ['#ff4030', drive * .18]}); [[728, 262, 2.8], [742, 318, 2.4], [800, 338, 1.7], [858, 312, .9], [872, 256, .2], [770, 270, 2], [830, 288, 1.2]].slice(0, Math.round(2 + drive * 5)).forEach(([x, y, a], k) => { ctx.save(); ctx.translate(x, y); ctx.scale(.62, .62); G.recep(0, 0, a, drive > .3 ? .7 : 0, '#6aa8f0'); ctx.restore(); }); }
    G.label(812, 300, 'Heart: more β receptors', 905, 390, {fs: 13});
    // heat waves
    if (drive > .2) for (let k = 0; k < 5; k++) { ctx.strokeStyle = G.rgba('#ff8040', .5 * drive); ctx.lineWidth = 3; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const y = 380 - j * 8 - (G.t * 40 % 40), x = 400 + k * 46 + Math.sin(j * .6 + G.t * 3) * 8; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    // ECG
    const af = st * (1 - tx * .8);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(420, 420, 560, 120);
    G.wave(440, 500, 520, 50, u => { const rate = hr / 60 * 2.2; const p = (u * rate + (af > .5 ? Math.sin(u * 37) * .08 : 0)) % 1; const f = af > .5 ? Math.sin(u * 300) * .05 : Math.exp(-(((p - .15) / .03) ** 2)) * .15; return f + Math.exp(-(((p - .3) / .012) ** 2)) + Math.exp(-(((p - .55) / .05) ** 2)) * .25; }, '#5fe08a', 2.5);
    G.text(700, 438, 'HR ' + hr + (af > .5 ? ' · fast AF' : ''), {fs: 14, col: hr > 120 ? '#ff6060' : '#9fb3c2'});
    if (tx > .05) G.swarm(8, 9, 40, 300, 340, 80, (x, y, i) => G.ion(x, y, ['β-bl', 'PTU', 'I', 'HC'][i % 4], '#5fe08a', 14, tx));
    const temp = (98.4 + grv * 1.1 + st * 5.4 - tx * 5 * st).toFixed(1);
    G.readout(20, 420, 360, [['Temp ' + temp + '°F', temp > 101 ? '#ff6060' : '#5fe08a'], ['TSH ' + (grv > .3 ? '< 0.01' : '1.8') + '   Free T4 ' + (grv > .3 ? (4.7 + st * 2.3).toFixed(1) : '1.2') + ' ng/dL', grv > .3 ? '#ffb03a' : '#5fe08a'], [st > .3 && tx < .5 ? 'Delirium, vomiting, heart failure' : ' ', '#ffb090']], 15);
  }});

S.push({id: 'pheo', src: [['Endocrine Society guideline on pheochromocytoma, 2014', 'https://pubmed.ncbi.nlm.nih.gov/24893135/'], ['Review of adrenaline tumors, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13214788/']], sim: SIM, lv: 'Organ', title: 'Pheochromocytoma crisis: why alpha-block before beta-block', zin: 'hpa-organ',
  kw: /pheo|phaeo|pheochromocytoma|catecholamine|metanephrine|paraganglioma|phenoxybenzamine|doxazosin|alpha.?block|paroxysm|headache.*sweat|labile/i,
  steps: [
    {t: 'The core of the adrenal', d: '<b>What you see:</b> the adrenal gland on the kidney, and an artery cut across with red and blue receptors.<br><b>What they do:</b> norepinephrine <b>tightens</b> the vessel through the red ones (<b>alpha</b>). Epinephrine can <b>widen</b> it through the blue ones (<b>beta-2</b>).<br><b>Good to know:</b> the core releases both within seconds when you are frightened.'},
    {t: 'A tumor lets them out in bursts', d: '<b>What you see:</b> a tumor in the gland, a flood of hormone and a very narrow artery. The blood pressure is far above 180.<br><b>What the patient has:</b> attacks of <b>headache, sweating and pounding heart</b>, pale face, minutes to an hour.<br><b>What starts it:</b> surgery, metoclopramide, steroids, glucagon, pressing on the belly.<br><b>How to prove it:</b> <b>metanephrines</b> in blood or urine, then a CT. Do this <b>before</b> any operation on an adrenal mass.'},
    {t: 'The beta-blocker trap', d: '<b>What you see:</b> the blue receptors are blocked. The artery gets even narrower and the pressure rises more.<br><b>Why:</b> beta-2 was the only thing that kept vessels open. Now alpha is alone.<br><b>At the bedside:</b> if a young patient\'s pressure goes <b>up</b> after metoprolol or labetalol, think of this tumor. The heart also has to pump against it and can fail suddenly.'}],
  tx: {on: 'Alpha first, beta later', d: '<b>What changes:</b> the red receptors are blocked and the artery opens.<br><b>In a crisis:</b> <b>phentolamine</b> 5 mg into a vein, nicardipine or clevidipine.<br><b>Before surgery:</b> <b>doxazosin or phenoxybenzamine</b> for 1 to 2 weeks, plus much salt and fluid. Only then, at least 3 to 4 days later, a beta-blocker for the pulse.<br><b>After removal:</b> the pressure can <b>fall</b> suddenly, and <b>sugar</b> too. Check it every hour.<br><b>Everyone</b> should get a genetic test: about 1 in 3 is inherited.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const burst = G.on(1), trap = G.on(2), tx = G.tx;
    const surge = burst * (.6 + .4 * G.pulse(.35)) * (1 - tx * .4);
    // adrenal + kidney
    G.art('kidney', 186, 308, 186);
    { const gl = k => { ctx.beginPath(); ctx.moveTo(-62 * k, 44 * k); ctx.bezierCurveTo(-74 * k, 4 * k, -26 * k, -64 * k, 14 * k, -58 * k); ctx.bezierCurveTo(52 * k, -50 * k, 104 * k, 8 * k, 100 * k, 40 * k); ctx.bezierCurveTo(70 * k, 30 * k, 40 * k, 18 * k, 14 * k, 30 * k); ctx.bezierCurveTo(-16 * k, 42 * k, -40 * k, 58 * k, -62 * k, 44 * k); ctx.closePath(); }; ctx.save(); ctx.translate(140, 158); ctx.scale(1.35, 1.35); for (const [k, q] of [[1, '#8a6a30'], [.97, '#f0dc9a'], [.9, '#e8b84a'], [.66, '#d08a3a'], [.5, '#a04a30']]) { gl(k); ctx.fillStyle = q; ctx.fill(); } ctx.restore();
      if (burst > .05) { const r = 22 + 46 * burst, X = 165, Y = 140; G.blobPath(X, Y, r * 1.1, r, 4, .06); const g = ctx.createRadialGradient(X - r * .3, Y - r * .3, 2, X, Y, r * 1.1); g.addColorStop(0, '#d89080'); g.addColorStop(1, '#6a2a38'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); for (let i = 0; i < 70; i++) { const a = i * 2.4, q = r * Math.sqrt((i + .5) / 70); ctx.fillStyle = i % 4 ? '#c87a80' : '#a8506a'; ctx.beginPath(); ctx.arc(X + Math.cos(a) * q, Y + Math.sin(a) * q, 6.4, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(70,16,30,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#4a2050'; ctx.beginPath(); ctx.arc(X + Math.cos(a) * q, Y + Math.sin(a) * q, 2.4, 0, G.TAU); ctx.fill(); } ctx.fillStyle = 'rgba(90,6,16,.55)'; G.blobPath(X + 8, Y + 6, r * .32, r * .24, 9, .2); ctx.fill(); ctx.restore(); G.blobPath(X, Y, r * 1.1, r, 4, .06); ctx.strokeStyle = '#f0c8b8'; ctx.lineWidth = 2.5; ctx.stroke(); G.label(X, Y - 10, 'Pheochromocytoma', 170, 30, {fs: 13}); } else G.label(150, 150, 'Adrenal medulla', 170, 40, {fs: 13}); G.label(220, 380, 'Kidney', 330, 430, {fs: 13}); }
    // catecholamines
    G.flow(Math.round(3 + surge * 22), 2, (u, i) => G.along([[245, 170], [400, 200 + (i % 3) * 30], [560, 260 + (i % 3) * 40]], u), .3 + surge * .4, (x, y, i) => G.ion(x, y, i % 2 ? 'NA' : 'A', '#ffb040', 11));
    // arteriole cross section with receptors
    const cx = 760, cy = 260;
    const alphaOn = Math.max(burst, trap) * (1 - tx), betaBlock = trap * (1 - tx);
    const constr = alphaOn * (.5 + .5 * surge / Math.max(.01, burst)) * (1 + betaBlock * .4);
    const lumen = 90 - Math.min(1, constr) * 55;
    G.artery(cx, cy, lumen + 40, Math.min(1, constr) * .8);
    G.flow(10, 4, (u, i) => [cx + Math.cos(i) * lumen * .6 * u, cy + Math.sin(i) * lumen * .6 * u], .4, (x, y, i) => G.rbc(x, y, 12, i));
    for (let k = 0; k < 8; k++) { const a = k / 8 * G.TAU, r = lumen + 40; const isA = k % 2 === 0; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const blocked = isA ? tx : betaBlock; G.recep(x, y, a, blocked > .5 ? 0 : surge * .6, isA ? '#ff7050' : '#7fd6e8'); if (blocked > .5) G.text(x + Math.cos(a) * 30, y + Math.sin(a) * 30, '✕', {fs: 20, col: '#ff7a7a', w: 700}); }
    G.label(cx + lumen + 40, cy, 'α₁ receptors (red): squeeze', 860, 450, {fs: 12}); G.label(cx, cy - lumen - 40, 'β₂ receptors (blue): relax', 760, 60, {fs: 12});
    if (betaBlock > .3) G.label(cx - lumen - 40, cy, 'β blocked: α unopposed', 560, 450, {fs: 13, col: '#ff9090'});
    if (tx > .05) G.label(cx - lumen - 40, cy, 'α blocked first: vessel relaxes', 560, 450, {fs: 13, col: '#9ff0b0', a: tx});
    const sbp = Math.round(124 + surge * 90 + betaBlock * 50 - tx * 70 * burst), hr = Math.round(80 + surge * 50 - betaBlock * 30 - tx * 30 * burst);
    G.readout(20, 470, 330, [['BP ' + sbp + '/' + Math.round(sbp * .6), sbp > 180 ? '#ff6060' : sbp > 140 ? '#ffb03a' : '#5fe08a'], ['HR ' + hr + (burst > .3 ? '   headache, sweating' : ''), hr > 110 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'sodium-brain', src: [['Review of SIADH and low sodium, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10502587/'], ['Review of 3% saline for low sodium, 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10332848/'], ['Analysis of how fast to correct sodium, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11574719/']], sim: SIM, lv: 'Cell', title: 'Sodium and the brain: swelling, adapting, and correcting too fast', zin: 'thyroid',
  kw: /hyponatr|hypernatr|sodium|siadh|osmotic demyelin|central pontine|ods|3% saline|hypertonic|water intoxic|cerebral edema|cerebral edema|desmopressin|diabetes insipidus/i,
  steps: [
    {t: 'Brain cells in a closed box', d: '<b>What you see:</b> brain cells in the skull. Sodium (Na) is outside, other particles are inside. Sodium 140.<br><b>The rule:</b> water goes where there are <b>more particles</b>.<br><b>Why the brain is special:</b> other cells have room to swell. The skull does not give way.'},
    {t: 'Sodium falls fast: the brain swells', d: '<b>What you see:</b> the cells are large and press on each other. Sodium 120.<br><b>When:</b> within 48 hours: too much water during a marathon, after surgery with much thin fluid, ecstasy, very much drinking in mental illness.<br><b>At the bedside:</b> headache, nausea, confusion, then seizures and coma. This is an emergency of <b>minutes</b>. The symptoms decide, not the number.'},
    {t: 'After two days the brain has adapted', d: '<b>What you see:</b> the cells have almost normal size, although sodium is still 120.<br><b>Why:</b> they have thrown out particles.<br><b>What it means:</b> the patient may only be tired, unsteady or a bit confused. The immediate danger is small. But the cells are now <b>poorly protected</b>. If you do not know how long it has lasted, treat it as if longer than 48 hours.'},
    {t: 'Corrected too fast', d: '<b>What you see:</b> sodium goes up steeply, the cells shrink. At the bottom right the damaged middle of the brainstem.<br><b>Why:</b> the cells cannot take their particles back that quickly.<br><b>When it shows:</b> after <b>2 to 6 days</b>: slurred speech, trouble swallowing, weakness in all limbs, in the worst case awake but unable to move.<br><b>At special risk:</b> alcohol, malnutrition, liver disease, <b>low potassium</b>, sodium of 105 or less. Replacing potassium also raises sodium.'}],
  tx: {on: 'A quick small step, then slow', d: '<b>Seizure or coma:</b> <b>100 to 150 mL of 3% saline</b> over 10 minutes, up to 3 times, also through an arm vein. A rise of <b>4 to 6</b> is enough to stop the swelling.<br><b>Then slow:</b> no more than <b>10 to 12 in 24 hours</b>, 8 at high risk.<br><b>Check</b> sodium every 2 to 4 hours, and <b>urine every hour</b>. More than 100 mL of clear urine an hour is an alarm: sodium will jump.<br><b>Too fast?</b> Desmopressin and dextrose water bring it down again.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#101418', '#040608');
    const low = G.on(1), adapt = G.on(2), fast = G.on(3) * (1 - G.tx), tx = G.tx;
    // skull ring
    for (const [q, c] of [[14, '#8a7a62'], [11, '#efe4cc'], [4, '#c0ac86'], [-4, '#f2ead8'], [-10, '#a8505a'], [-14, '#2a4a6a']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(370, 300, 330 + q, 250 + q, 0, 0, G.TAU); ctx.fill(); } ctx.save(); ctx.beginPath(); ctx.ellipse(370, 300, 312, 232, 0, 0, G.TAU); ctx.clip(); ctx.fillStyle = '#b87a86'; ctx.fillRect(40, 50, 660, 500); G.tissue(40, 50, 660, 500, '#d8a0a8', 5, 120, .55); ctx.fillStyle = 'rgba(50,16,40,.35)'; ctx.fillRect(40, 50, 660, 500); ctx.restore(); G.text(370, 30, 'SKULL: no room to swell', {fs: 13, col: '#e8dcc0'});
    const bolus = tx * (1 - G.on(3));
    // cell size: normal 1; acute low swells; adapt returns; fast correction shrinks
    let sz = 1 + low * .45 * (1 - adapt) - adapt * low * 0 - fast * .38;
    sz -= bolus * low * (1 - adapt) * .3;
    const naOut = 140 - low * 20 + fast * 22 + bolus * 5 + G.on(3) * tx * 8;
    G.swarm(Math.round(naOut / 6), 2, 60, 70, 620, 460, (x, y) => G.ion(x, y, 'Na', '#4aa8e8', 9, .9));
    for (let i = 0; i < 4; i++) { const x = 230 + (i % 2) * 280, y = 200 + Math.floor(i / 2) * 200; const r = 70 * sz;
      G.cell(x, y, r, r * .85, {fill: G.mix('#c8a0d8', '#a0b8f0', Math.max(0, sz - 1) * 2), edge: '#7a4a90', nr: .3, seed: i + 2, wob: .05});
      const osm = Math.round(8 * (1 - adapt * .7));
      G.swarm(osm, i + 5, x - r * .5, y - r * .4, r, r * .8, (px, py) => G.ion(px, py, 'Osm', '#e8c04a', 9));
      if (low > .05 && adapt < .5) G.flow(4, i, u => [x + r + 60 - u * 60, y], .5, (px, py) => G.ion(px, py, 'H₂O', '#60c0ff', 10, low * (1 - adapt)));
      if (adapt > .05 && fast < .3) G.flow(3, i + 3, u => [x + u * (r + 50), y + 20], .4, (px, py) => G.ion(px, py, 'Osm', '#e8c04a', 9, adapt));
      if (fast > .05) G.flow(5, i + 7, u => [x + u * (r + 70), y - 20], .5, (px, py) => G.ion(px, py, 'H₂O', '#60c0ff', 10, fast)); }
    G.label(230, 200, low > .3 && adapt < .5 ? 'Swollen brain cells' : adapt > .5 && fast < .3 ? 'Adapted: osmolytes pumped out' : fast > .3 ? 'Shrinking: myelin tears' : 'Brain cells', 230, 560, {fs: 13, col: fast > .3 ? '#ff9090' : undefined});
    if (fast > .3) { ctx.fillStyle = 'rgba(8,12,18,.92)'; ctx.fillRect(740, 300, 240, 170); { const bs = () => { ctx.beginPath(); ctx.moveTo(785, 372); ctx.bezierCurveTo(785, 440, 935, 440, 935, 372); ctx.bezierCurveTo(930, 336, 905, 330, 878, 336); ctx.lineTo(860, 346); ctx.lineTo(842, 336); ctx.bezierCurveTo(815, 330, 790, 336, 785, 372); ctx.closePath(); }; bs(); const pg = ctx.createRadialGradient(860, 380, 8, 860, 380, 84); pg.addColorStop(0, '#f4e6cc'); pg.addColorStop(1, '#c8a488'); ctx.fillStyle = pg; ctx.fill(); ctx.save(); bs(); ctx.clip(); ctx.strokeStyle = 'rgba(150,100,80,.55)'; ctx.lineWidth = 1.6; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(780, 372 + i * 7); ctx.quadraticCurveTo(860, 384 + i * 8, 940, 372 + i * 7); ctx.stroke(); } ctx.fillStyle = 'rgba(255,250,240,.9)'; ctx.beginPath(); ctx.moveTo(832, 380); ctx.quadraticCurveTo(860, 362, 888, 380); ctx.quadraticCurveTo(880, 412, 860, 416); ctx.quadraticCurveTo(840, 412, 832, 380); ctx.fill(); ctx.restore(); bs(); ctx.strokeStyle = '#7a5040'; ctx.lineWidth = 2; ctx.stroke(); } G.glow(860, 380, 40, '#ff4040', .7 * fast); G.text(860, 452, 'Pons: demyelination', {fs: 13, col: '#ff9090', box: [744, 434, 976, 474]}); }
    // sodium timeline chart
    ctx.fillStyle = 'rgba(5,10,14,.88)'; ctx.fillRect(740, 60, 240, 220); G.text(860, 80, 'Sodium over days', {fs: 13, col: '#9fb3c2'});
    const py = v => 260 - (v - 110) * 5;
    ctx.strokeStyle = '#2a4050'; ctx.lineWidth = 1; for (const v of [120, 130, 140]) { ctx.beginPath(); ctx.moveTo(760, py(v)); ctx.lineTo(970, py(v)); ctx.stroke(); G.text(752, py(v), String(v), {fs: 10, al: 'right', col: '#6a7a88'}); }
    ctx.strokeStyle = '#7fd6e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(760, py(140)); ctx.lineTo(800, py(140 - 20 * low)); ctx.lineTo(860, py(120 + (low ? 0 : 20)));
    if (fast > .05) ctx.lineTo(900, py(120 + 22 * fast)); else if (tx > .05) ctx.lineTo(900, py(120 + 8 * tx)); ctx.stroke();
    if (fast > .05) G.text(900, py(142) - 12, '+22 in 24 h ✕', {fs: 12, col: '#ff9090'}); else if (tx > .05) G.text(900, py(128) - 12, '+8 in 24 h ✓', {fs: 12, col: '#9ff0b0'});
    G.readout(740, 490, 240, [['Na⁺ ' + Math.round(naOut), naOut < 130 ? '#ffb03a' : '#5fe08a']], 16);
  }});
})();
