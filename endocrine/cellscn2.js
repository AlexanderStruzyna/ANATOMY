// Endocrine close-ups, set 2 (2026-12-20): pituitary tumour and the chiasm, thyroid storm, pheochromocytoma crisis, sodium and the brain
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'endocrine';

S.push({id: 'pit-adenoma', sim: SIM, lv: 'Organ', title: 'Pituitary tumor: pressing on the optic chiasm', zout: 'hpa-organ',
  kw: /pituitar|adenoma|macroadenoma|prolactin|acromegal|chiasm|bitemporal|hemianop|apoplexy|cabergoline|bromocriptine|transsphenoidal|sella|cushing.?s disease/i,
  steps: [
    {t: 'The pituitary in its saddle', d: 'The pituitary sits in the <b>sella turcica</b>, a bony cup in the skull base. Just above it, the <b>optic chiasm</b> carries the crossing fibers from the nasal half of each retina (which see the outer, temporal fields). On each side is the <b>cavernous sinus</b> with the carotid and nerves III, IV, V1, V2 and VI.'},
    {t: 'A tumor grows', d: 'Most pituitary tumors are benign <b>adenomas</b>. Functioning ones make too much of one hormone: prolactin (no periods, milk, low libido), GH (acromegaly), ACTH (Cushing\'s disease). Non-functioning ones grow silently until they press on things.'},
    {t: 'Up into the chiasm', d: 'A <b>macroadenoma</b> (&gt; 1 cm) grows upward out of the sella and presses on the middle of the chiasm, where the crossing fibers run: <b>bitemporal hemianopia</b>. Pressure on normal pituitary causes hypopituitarism; a stalk effect raises prolactin a little.'},
    {t: 'Apoplexy', d: 'Sudden <b>bleeding or infarction</b> into the tumor: thunderclap headache, vision loss, eye-movement palsies (cavernous sinus), and <b>acute cortisol deficiency</b> that can cause shock.'}],
  tx: {on: 'Cabergoline / surgery, hydrocortisone', d: '<b>Prolactinomas</b> shrink with a dopamine agonist (cabergoline), even large ones. Most others: <b>transsphenoidal surgery</b> through the nose. In apoplexy, give <b>hydrocortisone</b> first, then decompress if vision is threatened. Replace missing hormones (cortisol before thyroxine). Watch sodium after surgery (diabetes insipidus or SIADH).', at: 1},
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

S.push({id: 'storm', sim: SIM, lv: 'Organ', title: 'Thyroid storm: a body in overdrive', zout: 'hpa-organ', zin: 'thyroid',
  kw: /storm|thyrotox|hyperthyroid|graves|toxic|ptu|propylthiouracil|methimazole|methimazole|lugol|iodine|propranolol|burch|wartofsky|atrial fibrillation|tachycard/i,
  steps: [
    {t: 'Thyroid hormone everywhere', d: 'T4 from the thyroid is converted to active <b>T3</b> in tissues. T3 enters nearly every cell and switches on genes: more Na⁺/K⁺ pumps, more mitochondria, more <b>β-adrenergic receptors</b>, more heat.'},
    {t: 'Graves\' disease', d: 'Antibodies stimulate the TSH receptor: a big, overactive gland, high T4/T3 with suppressed TSH. Weight loss, tremor, heat intolerance, palpitations, eye disease.'},
    {t: 'Storm', d: 'A trigger (infection, surgery, iodine contrast, stopping antithyroid drugs, childbirth) tips it over: fever above 40, heart rate over 140 or fast AF, heart failure, agitation or delirium, vomiting and diarrhea, jaundice. Mortality is 10–30%.'}],
  tx: {on: 'Beta-blocker, PTU, iodine, steroids', d: 'In this order: <b>propranolol</b> (blocks the β effects and T4→T3), <b>PTU</b> or methimazole (stops new synthesis; PTU also blocks conversion), then <b>iodine</b> at least an hour later (stops release; given first it fuels more hormone), <b>hydrocortisone</b> (blocks conversion, covers relative adrenal insufficiency). Cool, fluids, treat the trigger. Avoid aspirin (frees bound T4).', at: 2},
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

S.push({id: 'pheo', sim: SIM, lv: 'Organ', title: 'Pheochromocytoma crisis: why alpha-block before beta-block', zin: 'hpa-organ',
  kw: /pheo|phaeo|pheochromocytoma|catecholamine|metanephrine|paraganglioma|phenoxybenzamine|doxazosin|alpha.?block|paroxysm|headache.*sweat|labile/i,
  steps: [
    {t: 'Adrenal medulla', d: 'Chromaffin cells in the adrenal medulla store <b>epinephrine and norepinephrine</b> and release them with stress. Norepinephrine acts on <b>α₁</b> receptors (vessels constrict) and β₁ (heart faster, stronger); epinephrine also on β₂ (some vessels widen).'},
    {t: 'A tumor releases them in bursts', d: 'A <b>pheochromocytoma</b> releases catecholamines in surges: pounding <b>headache, sweating, palpitations</b>, pallor, and blood pressure that swings very high. Triggers: tumor handling, anesthesia, contrast, some drugs (metoclopramide, glucagon, steroids, tricyclics).'},
    {t: 'The beta-blocker trap', d: 'If you give a <b>β-blocker first</b>, you remove β₂ vasodilation in muscle while α₁ constriction carries on unopposed: blood pressure can rise even higher, with heart failure or stroke.'}],
  tx: {on: 'Alpha-blockade first, then beta', d: 'Crisis: IV phentolamine, nicardipine or nitroprusside, magnesium. Before surgery: <b>phenoxybenzamine or doxazosin for 10–14 days</b> with a high salt and fluid intake to refill the shrunken circulation, then add a β-blocker for tachycardia. After the tumor is removed, BP can fall sharply and glucose can drop.', at: 1},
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

S.push({id: 'sodium-brain', sim: SIM, lv: 'Cell', title: 'Sodium and the brain: swelling, adapting, and correcting too fast', zin: 'thyroid',
  kw: /hyponatr|hypernatr|sodium|siadh|osmotic demyelin|central pontine|ods|3% saline|hypertonic|water intoxic|cerebral edema|cerebral edema|desmopressin|diabetes insipidus/i,
  steps: [
    {t: 'Water follows osmoles', d: 'Brain cells sit in a rigid skull. Water moves freely across their membranes toward whichever side has more dissolved particles (sodium outside, potassium and organic osmolytes inside).'},
    {t: 'Sodium falls fast: the brain swells', d: 'If plasma sodium drops quickly (within 48 hours: marathon runners, MDMA, post-op, psychogenic polydipsia), water rushes into brain cells. <b>Cerebral edema</b>: headache, vomiting, confusion, seizures, herniation.'},
    {t: 'Over days: the brain adapts', d: 'Over 24–48 hours brain cells pump out K⁺, Cl⁻ and organic osmolytes (glutamate, taurine, myo-inositol) and shrink back to near-normal size. Chronic hyponatremia is better tolerated, but now the cells have <b>few osmolytes</b> left.'},
    {t: 'Correcting too fast', d: 'If sodium is raised quickly, the outside becomes saltier than the adapted cells can match; they lose water and shrink. Oligodendrocytes in the <b>pons</b> are most vulnerable: <b>osmotic demyelination</b> days later (dysarthria, quadriparesis, "locked-in"). Highest risk: alcohol use, malnutrition, low potassium, liver disease, sodium below 120.'}],
  tx: {on: '3% saline bolus, then slow', d: 'Severe symptoms (seizure, coma): <b>100–150 mL of 3% saline</b> over 10 minutes, repeated up to 3 times, to raise sodium 4–6 mEq/L and stop the swelling. Then limit the rise to <b>10–12 mEq/L in 24 h</b> (8 in high-risk patients). If sodium overshoots, re-lower it with dextrose water and desmopressin. Watch for a sudden water diuresis when the cause is removed.', at: 1},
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
