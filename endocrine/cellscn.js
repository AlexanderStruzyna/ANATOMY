// Endocrine close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'insulin-dka', sim: 'endocrine', lv: 'Cell', title: 'Insulin at the cell, and what DKA does', zout: 'beta-cell',
  kw: /insulin|glucose|diabet|dka|ketoacid|hhs|hyperglyc|hypoglyc|glut4|potassium|anion gap|ketone/i,
  steps: [
    {t: 'Muscle or fat cell at rest', d: 'Glucose transporter <b>GLUT4</b> sits inside the cell in storage vesicles. Without insulin, muscle and fat take up very little glucose. (Brain and red cells use other transporters and do not need insulin.)'},
    {t: 'Insulin binds its receptor', d: 'Insulin binds the receptor (a tyrosine kinase). The signal (IRS → PI3K → Akt) moves GLUT4 vesicles to the surface. Glucose flows in and is stored as glycogen or burned. Insulin also drives the <b>Na⁺/K⁺ pump</b>, moving potassium into cells.'},
    {t: 'No insulin: cells starve in plenty', d: 'In type 1 diabetes (or severe stress in type 2) insulin is missing. GLUT4 stays inside, blood glucose climbs, and glucagon, cortisol and epinephrine rise. Glucose spills into urine and drags water with it (osmotic diuresis → dehydration).'},
    {t: 'Fat breaks down into ketones', d: 'Without insulin, fat cells release fatty acids. The liver turns them into <b>ketone bodies</b> (β-hydroxybutyrate, acetoacetate), which are acids: bicarbonate falls and the anion gap widens. Potassium shifts out of cells, so blood K⁺ may look normal or high even though total body potassium is low.'}],
  tx: {on: 'Fluids + insulin drip (+ potassium)', d: 'Isotonic fluid first restores volume. An insulin infusion (about 0.1 unit/kg/h) brings GLUT4 back, stops lipolysis and ketone production, and closes the gap. Insulin also pushes K⁺ into cells, so blood potassium falls fast: check K⁺ before starting (hold insulin if K⁺ < 3.5) and replace it. Add dextrose when glucose falls to about 250 so insulin can keep clearing ketones.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const ins = G.on(1) * (1 - G.on(2)) + G.tx * G.on(2), lack = G.on(2) * (1 - G.tx), ket = G.on(3) * (1 - G.tx * .85);
    ctx.fillStyle = '#3a0e18'; ctx.fillRect(0, 0, 1000, 200); G.flow(9, 172, (u, i) => [u * 1080 - 40, 30 + G.hash(i) * 140], .03, (x, y, i) => G.rbc(x, y, 18, i, '#a82832', .5)); ctx.fillStyle = '#d8a49c'; ctx.fillRect(0, 200, 1000, 400); G.inside(500, 990, 1500, 800, {fill: '#d89a94', seed: 7, nr: .1}); ctx.fillStyle = 'rgba(60,20,30,.32)'; ctx.fillRect(0, 214, 1000, 386); G.membrane(-10, 200, 1010, 200);
    G.text(70, 30, 'BLOOD', {fs: 14, col: '#9fb3c2', al: 'left'}); G.text(250, 240, 'INSIDE A MUSCLE / FAT CELL', {fs: 14, col: '#9fb3c2', al: 'left'});
    // receptor
    for (const rx of [200, 600]) { for (const m of [-1, 1]) { G.protein(rx + m * 17, 146, 22, '#4a90d0', {ry: 27, seed: 3 + m}); G.pipe([[rx + m * 11, 168], [rx + m * 11, 236]], 5, '#6ab0f0', '#8ac8ff'); G.protein(rx + m * 14, 252, 18, '#3a78b8', {seed: 6 + m}); }
      if (ins > .05) { G.protein(rx, 112 - (1 - ins) * 60, 14, '#40e0a0', {seed: 2, a: ins}); G.glow(rx, 270, 60, '#40e0a0', .4 * ins); } }
    G.label(200, 150, 'Insulin receptor', 200, 80, {fs: 13});
    // GLUT4 vesicles
    for (let i = 0; i < 5; i++) { const x = 300 + i * 60 + (i > 2 ? 200 : 0), yIn = 380 + (i % 2) * 40, y = G.lerp(yIn, 200, ins);
      if (ins > .6) G.channel(x, 200, {col: '#f0a040', open: 1, h: 36, w: 24}); else { const vg = ctx.createRadialGradient(x - 8, y - 10, 2, x, y, 28); vg.addColorStop(0, '#fff0d8'); vg.addColorStop(1, '#a8785a'); ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(x, y, 27, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f0dcc0'; ctx.lineWidth = 3; ctx.stroke(); G.channel(x, y, {col: '#f0a040', open: .3, h: 22, w: 16}); }
      if (ins > .6) G.flow(3, i * 3, u => [x + Math.sin(u * 7) * 4, 120 + u * 180], .6, (px, py) => G.ion(px, py, 'G', '#60c0ff', 9, ins)); }
    G.label(420, 200 + (1 - ins) * 180, ins > .5 ? 'GLUT4 in the membrane' : 'GLUT4 stored in vesicles', 820, 300, {fs: 13});
    // blood glucose
    const gl = 20 + Math.round(lack * 40); G.swarm(gl, 3, 20, 50, 960, 80, (x, y) => G.ion(x, y, 'G', '#60c0ff', 9));
    // K pump
    G.channel(880, 200, {col: '#3ac08a', open: .5, w: 44}); if (ins > .3) G.flow(4, 4, u => [880, 110 + u * 200], .6, (x, y) => G.ion(x, y, 'K', '#a07ae8', 9, ins)); if (ket > .1) G.flow(4, 6, u => [940, 310 - u * 200], .5, (x, y) => G.ion(x, y, 'K', '#a07ae8', 9, ket));
    G.label(880, 200, 'Na⁺/K⁺ pump', 880, 260, {fs: 12});
    // glycogen inside
    if (ins > .3) G.swarm(12, 7, 100, 420, 500, 120, (x, y) => G.protein(x, y, 13, '#e8d890', {seed: 3, a: ins}));
    // fat cell + ketones
    if (lack > .05) { { const fg = ctx.createRadialGradient(125, 450, 6, 150, 478, 92); fg.addColorStop(0, '#fff8d0'); fg.addColorStop(.7, '#f0d078'); fg.addColorStop(1, '#a87830'); ctx.save(); ctx.globalAlpha = Math.min(1, lack * 2); ctx.fillStyle = '#e0a898'; ctx.beginPath(); ctx.arc(150, 478, 90, 0, G.TAU); ctx.fill(); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(146, 476, 82, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#5a3a80'; ctx.beginPath(); ctx.ellipse(234, 484, 6, 20, 0, 0, G.TAU); ctx.fill(); ctx.restore(); } G.label(150, 480, 'Fat cell releasing fatty acids', 140, 580, {fs: 12, a: lack});
      G.flow(6, 2, u => [230 + u * 400, 480 - u * 30], .3, (x, y) => G.dot(x, y, 5, '#f0e070', 4, lack)); }
    if (ket > .05) { G.swarm(16, 11, 30, 40, 940, 110, (x, y) => G.ion(x, y, 'Ket', '#ff8060', 12, ket)); G.label(700, 90, 'Ketone acids in blood', 700, 20, {fs: 13, col: '#ffb090', a: ket}); }
    const bg = Math.round(100 + G.on(2) * 380 * (1 - G.tx * .6)), hco3 = Math.round(24 - ket * 16 + G.tx * 6 * G.on(3)), k = (4.2 + ket * 1.2 - G.tx * .9 * G.on(2)).toFixed(1);
    G.readout(760, 450, 225, [['Glucose ' + bg + ' mg/dL', bg > 250 ? '#ff6060' : '#5fe08a'], ['HCO₃⁻ ' + hco3 + '  gap ' + Math.round(10 + ket * 18), hco3 < 18 ? '#ff6060' : '#5fe08a'], ['K⁺ ' + k, k > 5.2 || k < 3.5 ? '#ffb03a' : '#5fe08a'], [ket > .3 ? 'Kussmaul breathing' : ' ', '#ffb090']], 17);
  }});
S.push({id: 'beta-cell', sim: 'endocrine', lv: 'Cell', title: 'Pancreatic beta cell: how glucose releases insulin', zin: 'insulin-dka',
  kw: /beta cell|islet|sulfonylurea|glipizide|glyburide|pancrea|insulin secretion|incretin|glp|c-peptide/i,
  steps: [
    {t: 'Islet beta cell', d: 'Beta cells in the islets of Langerhans hold insulin in granules. Insulin and <b>C-peptide</b> are cut from the same proinsulin, so C-peptide shows how much insulin the body is making itself.'},
    {t: 'Glucose enters and is burned', d: 'Glucose enters through <b>GLUT2</b> and is metabolized; ATP rises.'},
    {t: 'K-ATP channel closes', d: 'ATP closes the <b>ATP-sensitive K⁺ channel</b>. Potassium can no longer leave, so the cell depolarizes.'},
    {t: 'Calcium in, insulin out', d: 'Voltage-gated Ca²⁺ channels open, calcium floods in and the granules fuse with the membrane, releasing insulin (and C-peptide) into the capillary.'}],
  tx: {on: 'Sulfonylurea (glipizide)', d: 'Sulfonylureas bind the K-ATP channel and close it whatever the glucose level, so insulin is released even when sugar is normal: this is why they cause hypoglycemia (especially in kidney failure and the elderly). Octreotide reverses sulfonylurea hypoglycemia by blocking release. GLP-1 agonists boost release only when glucose is high.', at: 0},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const glu = G.on(1) || G.tx, katp = Math.max(G.on(2), G.tx), ca = Math.max(G.on(3), G.tx * .9);
    G.cell(450, 330, 340, 220, {fill: '#e0b8d0', edge: '#905070', nr: .2, nx: -.55, ny: .2, org: 10, seed: 2});
    G.channel(250, 118, {col: '#60a0e0', open: 1}); G.label(250, 118, 'GLUT2', 250, 50, {fs: 13});
    G.channel(500, 112, {col: '#a07ae8', open: 1 - katp, x: false}); G.label(500, 112, katp > .5 ? 'K-ATP channel closed' : 'K-ATP channel (open)', 500, 50, {fs: 13});
    G.channel(720, 130, {col: '#d0a03a', open: ca}); G.label(720, 130, 'Ca²⁺ channel', 760, 50, {fs: 13});
    if (glu > .05) { G.flow(6, 2, u => [250, 40 + u * 220], .5, (x, y) => G.ion(x, y, 'G', '#60c0ff', 9, G.on(1))); G.swarm(10, 4, 300, 220, 200, 120, (x, y) => G.ion(x, y, 'ATP', '#ffe060', 13, glu * .9)); }
    if (katp < .9) G.flow(5, 6, u => [500, 220 - u * 180], .6, (x, y) => G.ion(x, y, 'K', '#a07ae8', 9, 1 - katp));
    if (ca > .05) G.flow(6, 8, u => [720, 40 + u * 220], .6, (x, y) => G.ion(x, y, 'Ca', '#e8c04a', 9, ca));
    for (let i = 0; i < 14; i++) { const gx = 520 + hash(i) * 220, gy0 = 280 + hash(i + 3) * 200, rel = ca * ((G.t * .4 + hash(i + 5)) % 1), gy = G.lerp(gy0, 560, rel);
      G.dot(gx, gy, 11, '#40e0a0', 4, 1 - rel * .6); }
    G.label(620, 380, 'Insulin granules', 860, 420, {fs: 13});
    ctx.fillStyle = '#5a1a20'; ctx.fillRect(0, 560, 1000, 40); G.text(120, 580, 'Capillary', {fs: 13});
    if (ca > .05) G.flow(10, 9, u => [u * 1000, 580], .2, (x, y) => G.dot(x, y, 5, '#40e0a0', 4, ca));
    if (G.tx > .05) { G.swarm(5, 13, 440, 60, 120, 40, (x, y) => G.dot(x, y, 6, '#7af0a0', 8, G.tx)); }
    const v = Math.round(-70 + katp * 40); G.readout(20, 470, 200, [['Membrane ' + v + ' mV', v > -50 ? '#ffb03a' : '#cfdbe4']], 16);
  }});
S.push({id: 'thyroid', sim: 'endocrine', lv: 'Tissue', title: 'Thyroid follicle: making T4 and T3', zout: 'hpa-organ',
  kw: /thyroid|t4|t3|tsh|graves|hashimoto|hyperthyr|hypothyr|thyrotox|thyroid storm|myxedema|myxedema|methimazole|ptu|propylthiouracil|levothyrox|iodine|goiter|goiter/i,
  steps: [
    {t: 'Follicles', d: 'The thyroid is built of hollow <b>follicles</b>: a ring of follicular cells around a pool of <b>colloid</b> (stored thyroglobulin). Capillaries wrap each follicle.'},
    {t: 'TSH switches the cells on', d: 'TSH from the pituitary binds receptors on the follicular cells. They grow taller and pull <b>iodide</b> from blood through the sodium-iodide symporter (NIS).'},
    {t: 'Iodine is built into thyroglobulin', d: 'At the colloid edge, <b>thyroid peroxidase (TPO)</b> oxidizes iodide and attaches it to tyrosines on thyroglobulin, then couples them: two iodinated tyrosines make T4, one plus two make T3.'},
    {t: 'Hormone is released', d: 'Cells swallow colloid, cut T4 and T3 off thyroglobulin and release them into blood (about 90% T4). Tissues convert T4 into the active T3. Rising T4/T3 feed back to switch TSH off. In <b>Graves disease</b>, antibodies stimulate the TSH receptor nonstop.'}],
  tx: {on: 'Methimazole / PTU (+ beta-blocker)', d: 'Methimazole and PTU block TPO so new hormone cannot be made; PTU also blocks T4→T3 conversion in tissues (preferred in thyroid storm and the first trimester). Stored hormone takes weeks to run down, so a beta-blocker (propranolol) controls heart rate and tremor meanwhile. Iodine is given at least an hour after the thionamide in storm. Steroids also slow conversion.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const tsh = G.on(1), tpo = G.on(2) * (1 - G.tx * .9), rel = G.on(3) * (1 - G.tx * .7);
    const cx = 420, cy = 300, n = 16, R = 170;
    ctx.fillStyle = '#f0c878'; ctx.beginPath(); ctx.arc(cx, cy, R - 40, 0, G.TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,240,200,.25)'; ctx.beginPath(); ctx.arc(cx - 30, cy - 30, 60, 0, G.TAU); ctx.fill();
    G.label(cx, cy, 'Colloid (thyroglobulin store)', cx, cy + 30, {fs: 13});
    for (let i = 0; i < n; i++) { const a = i / n * G.TAU, h = 24 + tsh * 14; ctx.save(); ctx.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.rotate(a);
      G.cell(0, 0, h, 32, {fill: '#e8a0b0', edge: '#a05070', nr: .3, nx: .3, seed: i}); ctx.restore(); }
    G.label(cx + R, cy, 'Follicular cell', 820, 330, {fs: 13});
    // capillaries
    ctx.strokeStyle = '#c02030'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R + 55, 0, G.TAU); ctx.stroke();
    if (tsh > .05) { G.swarm(8, 2, cx - 260, cy - 260, 520, 40, (x, y) => G.ion(x, y, 'TSH', '#60c0ff', 13, tsh)); G.flow(12, 4, (u, i) => { const a = i / 12 * G.TAU; return [cx + Math.cos(a) * (R + 55 - u * 70), cy + Math.sin(a) * (R + 55 - u * 70)]; }, .5, (x, y) => G.ion(x, y, 'I', '#c080ff', 7, tsh)); }
    if (tpo > .05) { for (let i = 0; i < n; i += 2) { const a = i / n * G.TAU; G.glow(cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40), 20, '#ffe060', .8 * tpo); } G.label(cx + R - 40, cy, 'TPO iodinating thyroglobulin', 780, 120, {fs: 13, a: tpo}); }
    if (G.tx > .05) for (let i = 0; i < n; i += 2) { const a = i / n * G.TAU; G.dot(cx + Math.cos(a) * (R - 44), cy + Math.sin(a) * (R - 44), 5, '#7af0a0', 6, G.tx); }
    if (rel > .05) G.flow(16, 9, (u, i) => { const a = i / 16 * G.TAU + .2; return [cx + Math.cos(a) * (R - 30 + u * 280), cy + Math.sin(a) * (R - 30 + u * 280)]; }, .3, (x, y, i) => G.ion(x, y, i % 5 ? 'T4' : 'T3', i % 5 ? '#f0a040' : '#ff6040', 10, rel));
    const t4 = (1.2 * (1 + rel * 2.2)).toFixed(1);
      G.readout(770, 470, 215, [['Free T4 ' + t4 + ' ng/dL', t4 > 1.8 ? '#ff6060' : '#5fe08a'], ['TSH ' + (rel > .5 ? '< 0.01' : '1.5'), rel > .5 ? '#ffb03a' : '#5fe08a'], [rel > .5 ? 'HR 128, tremor, heat' : ' ', '#ffb090']], 16);
  }});
S.push({id: 'hpa-organ', sim: 'endocrine', lv: 'Organ', title: 'Cutaway: the stress axis, cortisol and adrenal crisis', zin: 'thyroid',
  kw: /adrenal|cortisol|addison|crisis|hydrocortisone|acth|crh|cushing|hypothalam|pituitar|feedback|steroid|dexameth|stress dose/i,
  steps: [
    {t: 'Hypothalamus → pituitary', d: 'The hypothalamus releases <b>CRH</b> into the portal veins of the pituitary stalk. The anterior pituitary answers with <b>ACTH</b> into the bloodstream. (Same plan for TSH, LH/FSH, GH and prolactin.)'},
    {t: 'ACTH → adrenal cortex', d: 'ACTH drives the <b>zona fasciculata</b> of the adrenal cortex to make cortisol. Aldosterone (zona glomerulosa) is controlled mainly by renin–angiotensin and potassium instead, and epinephrine comes from the medulla.'},
    {t: 'Cortisol acts and feeds back', d: 'Cortisol raises glucose, keeps blood vessels responsive to catecholamines, damps inflammation, and shuts off CRH and ACTH (<b>negative feedback</b>). Daily steroid pills switch the axis off the same way, and the adrenal glands shrink.'},
    {t: 'Adrenal crisis', d: 'If the glands fail (Addison disease, hemorrhage, sepsis) or steroids stop suddenly, there is no cortisol under stress: vessels stop responding to pressors, glucose falls, sodium falls and potassium rises (if aldosterone is lost too). Refractory shock, vomiting, confusion.'}],
  tx: {on: 'Hydrocortisone 100 mg IV', d: 'Give hydrocortisone 100 mg IV straight away (then about 200 mg/day), with saline and dextrose. Do not wait for test results; draw cortisol/ACTH first if it causes no delay. At high doses hydrocortisone also replaces aldosterone. Blood pressure answers within hours. Patients on long-term steroids need stress dosing during illness or surgery.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const crisis = G.on(3) * (1 - G.tx), fb = G.on(2);
    G.art('brain', 215, 175, 390); G.glow(196, 262, 40, '#60c0ff', .45); { const g = ctx.createRadialGradient(192, 250, 1, 196, 256, 17); g.addColorStop(0, '#ffe0c0'); g.addColorStop(1, '#c87850'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(196, 256, 20, 13, -.2, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#d88a98'; ctx.beginPath(); ctx.moveTo(190, 266); ctx.lineTo(203, 266); ctx.lineTo(199, 300); ctx.lineTo(192, 300); ctx.fill(); const p = ctx.createRadialGradient(188, 304, 2, 195, 312, 26); p.addColorStop(0, '#f8c8d0'); p.addColorStop(1, '#a04a68'); ctx.fillStyle = p; ctx.beginPath(); ctx.ellipse(195, 313, 28, 17, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f0d8d0'; ctx.lineWidth = 2; ctx.stroke(); }
    G.label(196, 256, 'Hypothalamus', 80, 24, {fs: 13}); G.label(195, 313, 'Pituitary', 60, 350, {fs: 13});
    const ax = 700, ay = 400; G.art('kidney', ax + 12, ay + 40, 205);
    // the adrenal cut open: yellow cortex in three bands, red-brown core
    { const cx = ax - 62, cy = ay - 158, gl = k => { ctx.beginPath(); ctx.moveTo(-62 * k, 44 * k); ctx.bezierCurveTo(-74 * k, 4 * k, -26 * k, -64 * k, 14 * k, -58 * k); ctx.bezierCurveTo(52 * k, -50 * k, 104 * k, 8 * k, 100 * k, 40 * k); ctx.bezierCurveTo(70 * k, 30 * k, 40 * k, 18 * k, 14 * k, 30 * k); ctx.bezierCurveTo(-16 * k, 42 * k, -40 * k, 58 * k, -62 * k, 44 * k); ctx.closePath(); }; ctx.save(); ctx.translate(cx, cy); ctx.scale(1.35, 1.35); for (const [k, q] of [[1, '#8a6a30'], [.97, '#f0dc9a'], [.9, '#e8b84a'], [.66, '#d08a3a'], [.5, '#a04a30']]) { gl(k); ctx.fillStyle = k > .55 ? G.mix(q, '#5a4a3a', crisis * .75) : q; ctx.fill(); } gl(.95); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(110,60,20,.35)'; ctx.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const a = i / 60 * G.TAU; ctx.beginPath(); ctx.moveTo(14 + Math.cos(a) * 34, -4 + Math.sin(a) * 18); ctx.lineTo(14 + Math.cos(a) * 110, -4 + Math.sin(a) * 74); ctx.stroke(); } ctx.restore(); gl(.42); const m = ctx.createRadialGradient(8, -8, 2, 10, 0, 44); m.addColorStop(0, '#d0745a'); m.addColorStop(1, '#8a3424'); ctx.fillStyle = m; ctx.fill(); ctx.restore(); G.label(cx - 60, cy + 10, crisis > .4 ? 'Adrenal cortex destroyed' : 'Adrenal cortex', 520, 130, {fs: 13}); G.label(cx + 18, cy - 4, 'Medulla', 840, 170, {fs: 12}); }
    G.label(ax + 60, ay + 90, 'Kidney', 880, 520, {fs: 12});
    // hormone paths
    G.flow(5, 1, u => [197, 262 + u * 44], .6, (x, y) => G.ion(x, y, 'CRH', '#60c0ff', 11, G.on(0) * (1 - fb * .5)));
    G.flow(8, 3, u => [205 + u * 345, 338 + Math.sin(u * 3.14) * 62 - u * 90], .3, (x, y) => G.ion(x, y, 'ACTH', '#c080ff', 15, G.on(1) * (1 - fb * .4) * (crisis > .5 ? 1.0 : 1)));
    const cort = G.on(2) * (1 - crisis) + G.tx * G.on(3);
    if (cort > .05) { G.flow(10, 5, u => [ax - 160 - u * 310, 280 - u * 40 + Math.sin(u * 5) * 30], .25, (x, y) => G.ion(x, y, 'Cort', '#f0a040', 15, cort)); G.label(450, 280, 'Cortisol (negative feedback)', 470, 470, {fs: 13, a: cort * fb}); }
    if (fb > .05 && cort > .3) { G.arrow(400, 230, 300, 205, '#ff8060', 3, fb * cort); G.arrow(420, 270, 290, 285, '#ff8060', 3, fb * cort); }
    // vessel response
    const vx = 120, vy = 480, vr = 34 + crisis * 16; G.artery(vx, vy, vr + 22, .35 * (1 - crisis));
    G.label(vx, vy - vr, crisis > .3 ? 'Vessels unresponsive to pressors' : 'Vessel tone normal', 120, 380, {fs: 12, col: crisis > .3 ? '#ffb0a0' : undefined});
    if (G.tx > .05) G.flow(6, 9, u => [400 + u * 200, 540], .4, (x, y) => G.ion(x, y, 'HC', '#7af0a0', 12, G.tx));
    const map = Math.round(85 - crisis * 35), na = Math.round(140 - crisis * 12), k = (4.2 + crisis * 1.6).toFixed(1), glu = Math.round(100 - crisis * 40);
    G.readout(220, 470, 210, [['MAP ' + map + (crisis > .3 ? ' on norepi' : ''), map < 65 ? '#ff6060' : '#5fe08a'], ['Na⁺ ' + na + '  K⁺ ' + k, crisis > .3 ? '#ffb03a' : '#5fe08a'], ['Glucose ' + glu, glu < 70 ? '#ff6060' : '#5fe08a'], ['ACTH ' + (crisis > .3 ? 'very high (primary)' : 'normal')]], 16);
  }});
})();
