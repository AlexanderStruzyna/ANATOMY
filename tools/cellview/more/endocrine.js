// Endocrine close-ups, set 2 (2026-12-20): pituitary tumour and the chiasm, thyroid storm, pheochromocytoma crisis, sodium and the brain
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'endocrine';

S.push({id: 'pit-adenoma', sim: SIM, lv: 'Organ', title: 'Pituitary tumour: pressing on the optic chiasm', zout: 'hpa-organ',
  kw: /pituitar|adenoma|macroadenoma|prolactin|acromegal|chiasm|bitemporal|hemianop|apoplexy|cabergoline|bromocriptine|transsphenoidal|sella|cushing.?s disease/i,
  steps: [
    {t: 'The pituitary in its saddle', d: 'The pituitary sits in the <b>sella turcica</b>, a bony cup in the skull base. Just above it, the <b>optic chiasm</b> carries the crossing fibres from the nasal half of each retina (which see the outer, temporal fields). On each side is the <b>cavernous sinus</b> with the carotid and nerves III, IV, V1, V2 and VI.'},
    {t: 'A tumour grows', d: 'Most pituitary tumours are benign <b>adenomas</b>. Functioning ones make too much of one hormone: prolactin (no periods, milk, low libido), GH (acromegaly), ACTH (Cushing\'s disease). Non-functioning ones grow silently until they press on things.'},
    {t: 'Up into the chiasm', d: 'A <b>macroadenoma</b> (&gt; 1 cm) grows upward out of the sella and presses on the middle of the chiasm, where the crossing fibres run: <b>bitemporal hemianopia</b>. Pressure on normal pituitary causes hypopituitarism; a stalk effect raises prolactin a little.'},
    {t: 'Apoplexy', d: 'Sudden <b>bleeding or infarction</b> into the tumour: thunderclap headache, vision loss, eye-movement palsies (cavernous sinus), and <b>acute cortisol deficiency</b> that can cause shock.'}],
  tx: {on: 'Cabergoline / surgery, hydrocortisone', d: '<b>Prolactinomas</b> shrink with a dopamine agonist (cabergoline), even large ones. Most others: <b>transsphenoidal surgery</b> through the nose. In apoplexy, give <b>hydrocortisone</b> first, then decompress if vision is threatened. Replace missing hormones (cortisol before thyroxine). Watch sodium after surgery (diabetes insipidus or SIADH).', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const grow = G.on(1), up = G.on(2), apo = G.on(3), tx = G.tx;
    const size = (grow * .5 + up * .7 + apo * .15) * (1 - tx * .7);
    // sella bone
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(140, 600); ctx.lineTo(140, 330); ctx.quadraticCurveTo(160, 300, 200, 310); ctx.lineTo(230, 320); ctx.quadraticCurveTo(300, 470, 370, 320); ctx.lineTo(400, 300); ctx.quadraticCurveTo(440, 290, 460, 330); ctx.lineTo(460, 600); ctx.fill();
    G.label(300, 470, 'Sella turcica (bone)', 300, 580, {fs: 13});
    // carotids in cavernous sinus
    for (const x of [190, 410]) { ctx.fillStyle = '#4a3a8a'; ctx.beginPath(); ctx.ellipse(x, 360, 30, 40, 0, 0, G.TAU); ctx.fill(); G.dot(x, 360, 13, '#d0303c'); }
    G.label(410, 360, 'Cavernous sinus + carotid', 560, 420, {fs: 12});
    // pituitary
    const pr = 50 + size * 50;
    ctx.fillStyle = '#e0a0b8'; ctx.beginPath(); ctx.ellipse(300, 400 - size * 30, 60, 46, 0, 0, G.TAU); ctx.fill();
    if (size > .02) { ctx.fillStyle = apo > .3 && tx < .5 ? G.mix('#c08090', '#6a1020', apo) : '#c08090'; ctx.beginPath(); ctx.ellipse(300, 390 - size * 110, pr * .9, pr, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#8a4a60'; ctx.lineWidth = 2; ctx.stroke();
      G.label(300, 390 - size * 110, apo > .3 && tx < .5 ? 'Bleed into the tumour' : 'Adenoma', 120, 220, {fs: 13, col: apo > .3 && tx < .5 ? '#ff9090' : undefined}); }
    // stalk + hypothalamus
    ctx.strokeStyle = '#d0a0b8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(300, 360); ctx.lineTo(300, 200); ctx.stroke();
    // optic chiasm (X)
    const cy = 200 - Math.max(0, size - .5) * 60, press = Math.max(0, size - .45) * 2.2;
    ctx.strokeStyle = '#f0e0a0'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(130, 120); ctx.lineTo(470, cy + 80); ctx.moveTo(470, 120); ctx.lineTo(130, cy + 80); ctx.stroke();
    G.label(300, cy + 40, press > .3 ? 'Crossing fibres squashed' : 'Optic chiasm', 300, 40, {fs: 13, col: press > .3 ? '#ffb090' : undefined});
    // visual fields
    const vf = (x, side) => { ctx.fillStyle = '#20303a'; ctx.beginPath(); ctx.arc(x, 200, 70, 0, G.TAU); ctx.fill();
      const lost = Math.min(1, press); ctx.fillStyle = '#9fd0e8'; ctx.beginPath(); ctx.arc(x, 200, 66, -Math.PI / 2, Math.PI / 2, side === 'L'); ctx.fill();
      ctx.fillStyle = G.mix('#9fd0e8', '#05090d', lost); ctx.beginPath(); ctx.arc(x, 200, 66, Math.PI / 2, -Math.PI / 2, side === 'L'); ctx.fill(); ctx.strokeStyle = '#5a7a8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 130); ctx.lineTo(x, 270); ctx.stroke(); };
    // L eye: temporal field is left side
    vf(680, 'R'); vf(880, 'L');
    G.text(680, 290, 'Left eye', {fs: 13}); G.text(880, 290, 'Right eye', {fs: 13});
    G.text(780, 100, press > .3 ? 'BITEMPORAL HEMIANOPIA' : 'VISUAL FIELDS', {fs: 14, col: press > .3 ? '#ffb090' : '#9fb3c2'});
    const cort = apo * (1 - tx);
    G.readout(560, 470, 420, [['Prolactin ' + Math.round(12 + grow * 30 + up * 20), '#e8eef5'], ['Cortisol ' + (cort > .3 ? 'very low: shock risk' : 'normal') + '   BP ' + Math.round(122 - cort * 40), cort > .3 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'storm', sim: SIM, lv: 'Organ', title: 'Thyroid storm: a body in overdrive', zout: 'hpa-organ', zin: 'thyroid',
  kw: /storm|thyrotox|hyperthyroid|graves|toxic|ptu|propylthiouracil|methimazole|carbimazole|lugol|iodine|propranolol|burch|wartofsky|atrial fibrillation|tachycard/i,
  steps: [
    {t: 'Thyroid hormone everywhere', d: 'T4 from the thyroid is converted to active <b>T3</b> in tissues. T3 enters nearly every cell and switches on genes: more Na⁺/K⁺ pumps, more mitochondria, more <b>β-adrenergic receptors</b>, more heat.'},
    {t: 'Graves\' disease', d: 'Antibodies stimulate the TSH receptor: a big, overactive gland, high T4/T3 with suppressed TSH. Weight loss, tremor, heat intolerance, palpitations, eye disease.'},
    {t: 'Storm', d: 'A trigger (infection, surgery, iodine contrast, stopping antithyroid drugs, childbirth) tips it over: fever above 40, heart rate over 140 or fast AF, heart failure, agitation or delirium, vomiting and diarrhoea, jaundice. Mortality is 10–30%.'}],
  tx: {on: 'Beta-blocker, PTU, iodine, steroids', d: 'In this order: <b>propranolol</b> (blocks the β effects and T4→T3), <b>PTU</b> or methimazole (stops new synthesis; PTU also blocks conversion), then <b>iodine</b> at least an hour later (stops release; given first it fuels more hormone), <b>hydrocortisone</b> (blocks conversion, covers relative adrenal insufficiency). Cool, fluids, treat the trigger. Avoid aspirin (frees bound T4).', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1210', '#060404');
    const grv = G.on(1), st = G.on(2), tx = G.tx;
    const drive = (grv * .5 + st * .6) * (1 - tx * .75);
    // thyroid gland
    const gs = 1 + grv * .35;
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(200 + sx * 55 * gs, 200); const g = ctx.createRadialGradient(0, -20, 10, 0, 0, 90); g.addColorStop(0, G.mix('#d06070', '#ff7060', drive)); g.addColorStop(1, '#8a2a38'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 50 * gs, 90 * gs, sx * .25, 0, G.TAU); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#a03a48'; ctx.fillRect(170, 220, 60, 30);
    G.label(200, 120, grv > .3 ? 'Big, overactive gland (Graves\')' : 'Thyroid', 200, 40, {fs: 13});
    if (grv > .05) { G.swarm(8, 2, 120, 130, 160, 140, (x, y) => G.ion(x, y, 'Ab', '#c0b0ff', 11, grv * (1 - tx * .5))); }
    // hormones out
    G.flow(Math.round(4 + drive * 18), 3, (u, i) => G.along([[230, 220], [400, 260 + (i % 3) * 40], [620, 280 + (i % 3) * 60]], u), .3 + drive * .3, (x, y, i) => G.ion(x, y, i % 3 ? 'T4' : 'T3', i % 3 ? '#f0c060' : '#ff8040', 11));
    // heart
    const hr = Math.round(78 + grv * 30 + st * 50 - tx * 70 * (grv * .4 + st * .6));
    const beat = .5 + .5 * Math.sin(G.t * G.TAU * hr / 60);
    ctx.save(); ctx.translate(760, 240); const hs = 1 + beat * .07; ctx.scale(hs, hs); ctx.fillStyle = '#b02838'; ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-110, 0, -80, -90, 0, -40); ctx.bezierCurveTo(80, -90, 110, 0, 0, 70); ctx.fill(); ctx.restore();
    G.label(760, 240, 'Heart: more β receptors', 860, 120, {fs: 13});
    // heat waves
    if (drive > .2) for (let k = 0; k < 5; k++) { ctx.strokeStyle = G.rgba('#ff8040', .5 * drive); ctx.lineWidth = 3; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const y = 380 - j * 8 - (G.t * 40 % 40), x = 520 + k * 50 + Math.sin(j * .6 + G.t * 3) * 8; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    // ECG
    const af = st * (1 - tx * .8);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(420, 420, 560, 120);
    G.wave(440, 500, 520, 50, u => { const rate = hr / 60 * 2.2; const p = (u * rate + (af > .5 ? Math.sin(u * 37) * .08 : 0)) % 1; const f = af > .5 ? Math.sin(u * 300) * .05 : Math.exp(-(((p - .15) / .03) ** 2)) * .15; return f + Math.exp(-(((p - .3) / .012) ** 2)) + Math.exp(-(((p - .55) / .05) ** 2)) * .25; }, '#5fe08a', 2.5);
    G.text(700, 438, 'HR ' + hr + (af > .5 ? ' · fast AF' : ''), {fs: 14, col: hr > 120 ? '#ff6060' : '#9fb3c2'});
    if (tx > .05) G.swarm(8, 9, 40, 300, 340, 80, (x, y, i) => G.ion(x, y, ['β-bl', 'PTU', 'I', 'HC'][i % 4], '#5fe08a', 14, tx));
    const temp = (36.9 + grv * .6 + st * 3 - tx * 2.8 * st).toFixed(1);
    G.readout(20, 420, 360, [['Temp ' + (temp * 1.8 + 32).toFixed(1) + ' °F', temp > 38.5 ? '#ff6060' : '#5fe08a'], ['TSH ' + (grv > .3 ? '< 0.01' : '1.8') + '   Free T4 ' + (grv > .3 ? (60 + st * 30).toFixed(0) : '15') + ' pmol/L', grv > .3 ? '#ffb03a' : '#5fe08a'], [st > .3 && tx < .5 ? 'Delirium, vomiting, heart failure' : ' ', '#ffb090']], 15);
  }});

S.push({id: 'pheo', sim: SIM, lv: 'Organ', title: 'Pheochromocytoma crisis: why alpha-block before beta-block', zin: 'hpa-organ',
  kw: /pheo|phaeo|pheochromocytoma|catecholamine|metanephrine|paraganglioma|phenoxybenzamine|doxazosin|alpha.?block|paroxysm|headache.*sweat|labile/i,
  steps: [
    {t: 'Adrenal medulla', d: 'Chromaffin cells in the adrenal medulla store <b>epinephrine and norepinephrine</b> and release them with stress. Noradrenaline acts on <b>α₁</b> receptors (vessels constrict) and β₁ (heart faster, stronger); epinephrine also on β₂ (some vessels widen).'},
    {t: 'A tumour releases them in bursts', d: 'A <b>pheochromocytoma</b> releases catecholamines in surges: pounding <b>headache, sweating, palpitations</b>, pallor, and blood pressure that swings very high. Triggers: tumour handling, anaesthesia, contrast, some drugs (metoclopramide, glucagon, steroids, tricyclics).'},
    {t: 'The beta-blocker trap', d: 'If you give a <b>β-blocker first</b>, you remove β₂ vasodilation in muscle while α₁ constriction carries on unopposed: blood pressure can rise even higher, with heart failure or stroke.'}],
  tx: {on: 'Alpha-blockade first, then beta', d: 'Crisis: IV phentolamine, nicardipine or nitroprusside, magnesium. Before surgery: <b>phenoxybenzamine or doxazosin for 10–14 days</b> with a high salt and fluid intake to refill the shrunken circulation, then add a β-blocker for tachycardia. After the tumour is removed, BP can fall sharply and glucose can drop.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const burst = G.on(1), trap = G.on(2), tx = G.tx;
    const surge = burst * (.6 + .4 * G.pulse(.35)) * (1 - tx * .4);
    // adrenal + kidney
    G.cell(170, 300, 80, 110, {fill: '#9a3a40', edge: '#6a2026', nuc: false, seed: 1}); G.text(170, 320, 'Kidney', {fs: 13, col: '#fff'});
    ctx.fillStyle = '#d8a040'; ctx.beginPath(); ctx.moveTo(110, 200); ctx.quadraticCurveTo(170, 120, 230, 200); ctx.quadraticCurveTo(170, 220, 110, 200); ctx.fill();
    if (burst > .05) { G.cell(175, 170, 36 * burst + 6, 30 * burst + 6, {fill: '#a05a70', edge: '#703048', nr: .3, seed: 3}); G.label(175, 170, 'Pheochromocytoma', 170, 60, {fs: 13}); }
    else G.label(170, 190, 'Adrenal medulla', 170, 60, {fs: 13});
    // catecholamines
    G.flow(Math.round(3 + surge * 22), 2, (u, i) => G.along([[220, 180], [400, 200 + (i % 3) * 30], [560, 260 + (i % 3) * 40]], u), .3 + surge * .4, (x, y, i) => G.ion(x, y, i % 2 ? 'NA' : 'A', '#ffb040', 11));
    // arteriole cross section with receptors
    const cx = 760, cy = 260;
    const alphaOn = Math.max(burst, trap) * (1 - tx), betaBlock = trap * (1 - tx);
    const constr = alphaOn * (.5 + .5 * surge / Math.max(.01, burst)) * (1 + betaBlock * .4);
    const lumen = 90 - Math.min(1, constr) * 55;
    ctx.fillStyle = '#b84a50'; ctx.beginPath(); ctx.arc(cx, cy, lumen + 40, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#5a0c14'; ctx.beginPath(); ctx.arc(cx, cy, lumen, 0, G.TAU); ctx.fill();
    G.flow(10, 4, (u, i) => [cx + Math.cos(i) * lumen * .6 * u, cy + Math.sin(i) * lumen * .6 * u], .4, (x, y, i) => G.rbc(x, y, 7, i));
    for (let k = 0; k < 8; k++) { const a = k / 8 * G.TAU, r = lumen + 40; const isA = k % 2 === 0; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      const blocked = isA ? tx : betaBlock; G.channel(x, y, {col: isA ? '#ff7050' : '#7fd6e8', open: blocked > .5 ? 0 : 1, x: blocked > .5, w: 18, h: 22}); }
    G.label(cx + lumen + 40, cy, 'α₁ receptors (red): squeeze', 860, 450, {fs: 12}); G.label(cx, cy - lumen - 40, 'β₂ receptors (blue): relax', 760, 60, {fs: 12});
    if (betaBlock > .3) G.label(cx - lumen - 40, cy, 'β blocked: α unopposed', 560, 450, {fs: 13, col: '#ff9090'});
    if (tx > .05) G.label(cx - lumen - 40, cy, 'α blocked first: vessel relaxes', 560, 450, {fs: 13, col: '#9ff0b0', a: tx});
    const sbp = Math.round(124 + surge * 90 + betaBlock * 50 - tx * 70 * burst), hr = Math.round(80 + surge * 50 - betaBlock * 30 - tx * 30 * burst);
    G.readout(20, 470, 330, [['BP ' + sbp + '/' + Math.round(sbp * .6), sbp > 180 ? '#ff6060' : sbp > 140 ? '#ffb03a' : '#5fe08a'], ['HR ' + hr + (burst > .3 ? '   headache, sweating' : ''), hr > 110 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'sodium-brain', sim: SIM, lv: 'Cell', title: 'Sodium and the brain: swelling, adapting, and correcting too fast', zin: 'thyroid',
  kw: /hyponatr|hypernatr|sodium|siadh|osmotic demyelin|central pontine|ods|3% saline|hypertonic|water intoxic|cerebral oedema|cerebral edema|desmopressin|diabetes insipidus/i,
  steps: [
    {t: 'Water follows osmoles', d: 'Brain cells sit in a rigid skull. Water moves freely across their membranes toward whichever side has more dissolved particles (sodium outside, potassium and organic osmolytes inside).'},
    {t: 'Sodium falls fast: the brain swells', d: 'If plasma sodium drops quickly (within 48 hours: marathon runners, MDMA, post-op, psychogenic polydipsia), water rushes into brain cells. <b>Cerebral oedema</b>: headache, vomiting, confusion, seizures, herniation.'},
    {t: 'Over days: the brain adapts', d: 'Over 24–48 hours brain cells pump out K⁺, Cl⁻ and organic osmolytes (glutamate, taurine, myo-inositol) and shrink back to near-normal size. Chronic hyponatraemia is better tolerated, but now the cells have <b>few osmolytes</b> left.'},
    {t: 'Correcting too fast', d: 'If sodium is raised quickly, the outside becomes saltier than the adapted cells can match; they lose water and shrink. Oligodendrocytes in the <b>pons</b> are most vulnerable: <b>osmotic demyelination</b> days later (dysarthria, quadriparesis, "locked-in"). Highest risk: alcohol use, malnutrition, low potassium, liver disease, sodium below 120.'}],
  tx: {on: '3% saline bolus, then slow', d: 'Severe symptoms (seizure, coma): <b>100–150 mL of 3% saline</b> over 10 minutes, repeated up to 3 times, to raise sodium 4–6 mmol/L and stop the swelling. Then limit the rise to <b>8–10 mmol/L in 24 h</b> (less in high-risk patients). If sodium overshoots, re-lower it with dextrose water and desmopressin. Watch for a sudden water diuresis when the cause is removed.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#101418', '#040608');
    const low = G.on(1), adapt = G.on(2), fast = G.on(3) * (1 - G.tx), tx = G.tx;
    // skull ring
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(370, 300, 330, 250, 0, 0, G.TAU); ctx.stroke(); G.text(370, 30, 'SKULL: no room to swell', {fs: 13, col: '#e8dcc0'});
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
    if (fast > .3) { ctx.fillStyle = 'rgba(8,12,18,.92)'; ctx.fillRect(740, 300, 240, 170); ctx.fillStyle = '#d8c8a0'; ctx.beginPath(); ctx.ellipse(860, 385, 70, 50, 0, 0, G.TAU); ctx.fill(); G.glow(860, 380, 40, '#ff4040', .7 * fast); G.text(860, 450, 'Pons: demyelination', {fs: 13, col: '#ff9090'}); }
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
