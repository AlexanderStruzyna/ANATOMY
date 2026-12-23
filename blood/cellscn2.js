// Blood close-ups, set 2 (2026-12-20): iron, massive transfusion, myeloma
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'blood';

S.push({id: 'iron', sim: SIM, lv: 'Organ', title: 'Iron: absorbed, carried, stored, and why the cells get small', zin: 'marrow',
  kw: /iron|ferritin|transferrin|tsat|tibc|microcyt|mcv|hepcidin|anemia of chronic|anemia of chronic|chronic disease|ferrous|iv iron|blood loss|menorrhag/i,
  steps: [
    {t: 'Absorbed in the duodenum', d: 'Only 1–2 mg of iron a day is absorbed, through the <b>duodenum</b>. Ferric iron is reduced and enters on DMT1; it leaves the cell into blood through <b>ferroportin</b>. There is no way to excrete iron, so absorption is the only control.'},
    {t: 'Carried and stored', d: '<b>Transferrin</b> carries iron in plasma (TSAT is how full it is, normally 20–45%). Marrow takes it up to make hemoglobin. Spare iron is stored as <b>ferritin</b> in liver and macrophages, which also recycle iron from old red cells.'},
    {t: 'Iron deficiency', d: 'Blood loss (periods, GI bleeding: always look for the source in men and post-menopausal women), poor intake or poor absorption (celiac, gastric surgery, PPIs). Ferritin falls first, then TSAT; marrow makes <b>small, pale</b> cells: low MCV and MCH, high RDW. Transferrin and TIBC go <b>up</b>.'},
    {t: 'Anemia of inflammation', d: 'In infection, cancer, kidney disease or autoimmune disease, IL-6 raises <b>hepcidin</b>, which destroys ferroportin. Iron gets trapped inside gut cells and macrophages: <b>ferritin normal or high</b>, TSAT low, TIBC low. Iron tablets do little.'}],
  tx: {on: 'Oral or IV iron', d: 'Oral iron (one tablet on alternate days absorbs better than several a day, because each dose raises hepcidin for about 24 h), with vitamin C, away from tea and calcium. <b>IV iron</b> when oral fails, is not tolerated, malabsorption, CKD, heart failure or late pregnancy. Expect reticulocytes up in a week and Hb up about 1–2 g/dL in 3–4 weeks. Treat the cause.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#16100e', '#050403');
    const carry = G.on(1), def = G.only(2), inf = G.on(3), tx = G.tx;
    const lowFe = def * (1 - tx * .8);
    // gut cell row left
    ctx.fillStyle = '#3a2a1a'; ctx.fillRect(0, 0, 260, 600); G.text(20, 30, 'DUODENUM', {fs: 13, al: 'left', col: '#e8c890'});
    for (let i = 0; i < 4; i++) { const y = 110 + i * 120; G.cell(170, y, 60, 50, {fill: '#e8b8a8', edge: '#a06060', nr: .3, nx: .3, seed: i});
      G.channel(110, y, {col: '#e8a040', open: 1, w: 18, h: 26}); G.channel(232, y, {col: '#7fd6e8', open: 1 - inf * (1 - tx * .3), x: inf > .5 && tx < .5, w: 18, h: 26});
      if (inf > .3 && tx < .5) G.swarm(3, i, 140, y - 20, 50, 40, (x, yy) => G.ion(x, yy, 'Fe', '#d07030', 9, inf)); }
    G.label(110, 110, 'DMT1 (in)', 60, 560, {fs: 12}); 
    G.flow(Math.round(10 * (1 - lowFe * .8) * (1 - inf * .8) + tx * 6), 2, (u, i) => G.along([[20, 110 + (i % 4) * 120], [170, 110 + (i % 4) * 120], [320, 300]], u), .3, (x, y) => G.ion(x, y, 'Fe', '#e07030', 10));
    // blood transferrin
    G.duct([[320, 40], [340, 300], [320, 560]], 40, {wall: '#c43a40', lum: '#5a0c14', wt: 8});
    const tsat = Math.max(.05, .35 - lowFe * .28 - inf * .22 + tx * .15);
    G.flow(10, 4, u => G.along([[320, 40], [340, 300], [320, 560]], u), .2, (x, y, i) => { G.dot(x, y, 12, '#c0a0e0', 0, carry); if (hash(i) < tsat * 2.2) G.dot(x + 5, y - 4, 5, '#e07030', 0, carry); });
    G.label(232, 110, inf > .3 ? 'Ferroportin destroyed by hepcidin' : 'Ferroportin (out)', 440, 40, {fs: 12, col: inf > .3 ? '#ffb090' : undefined});
    G.label(330, 300, 'Transferrin (TSAT ' + Math.round(tsat * 100) + '%)', 480, 560, {fs: 12});
    // marrow + red cells right
    ctx.fillStyle = 'rgba(8,12,18,.9)'; ctx.fillRect(560, 80, 420, 240); G.text(770, 100, 'RED CELLS MADE', {fs: 12, col: '#9fb3c2'});
    const small = lowFe * (1 - inf * .3) + inf * .3 * (1 - tx);
    for (let i = 0; i < 14; i++) { const x = 600 + (i % 7) * 55, y = 160 + Math.floor(i / 7) * 90; const r = 22 - small * 8 + (hash(i) - .5) * small * 8; ctx.save(); ctx.translate(x, y); const g = ctx.createRadialGradient(0, 0, r * (.25 + small * .35), 0, 0, r); g.addColorStop(0, small > .3 ? '#f0c8c8' : '#d05050'); g.addColorStop(1, '#a01820'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, G.TAU); ctx.fill(); ctx.restore(); }
    G.text(770, 300, small > .3 ? 'Small and pale (microcytic, hypochromic)' : 'Normal size and color', {fs: 13, col: small > .3 ? '#ffb090' : '#9ff0b0'});
    // ferritin stores
    const fer = Math.max(.05, .5 - lowFe * .47 + inf * .6 + tx * .3 * (1 - inf));
    G.cell(770, 440, 110, 60, {fill: '#8a3a2c', edge: '#5a2018', nuc: false, seed: 9}); G.text(770, 420, 'Liver / macrophage stores', {fs: 13, col: '#fff'});
    G.swarm(Math.round(fer * 24), 11, 690, 430, 160, 40, (x, y) => G.dot(x, y, 5, '#e0a040', 0));
    const fv = Math.round(fer * 240), mcv = Math.round(90 - small * 22);
    G.readout(560, 510, 420, [['Ferritin ' + fv + '   TSAT ' + Math.round(tsat * 100) + '%   MCV ' + mcv, fv < 30 ? '#ff6060' : mcv < 80 ? '#ffb03a' : '#5fe08a'], ['TIBC ' + (lowFe > .3 ? 'high' : inf > .3 ? 'low' : 'normal') + '   Hepcidin ' + (inf > .3 ? 'high' : lowFe > .3 ? 'low' : 'normal'), '#9fb3c2']], 14);
  }});

S.push({id: 'mtp', sim: SIM, lv: 'Organ', title: 'Massive transfusion and the lethal triad', zin: 'cascade',
  kw: /massive transfusion|mtp|trauma|hemorrhagic shock|hemorrhagic shock|lethal triad|hypotherm|acidosis|coagulopath|1:1:1|cryo|fibrinogen|citrate|ionized calcium|ionized calcium|txa|tranexamic|whole blood|rotem|teg/i,
  steps: [
    {t: 'Bleeding out', d: 'Major hemorrhage loses <b>whole blood</b>: red cells, plasma, clotting factors and platelets together. Hb lags behind; the heart rate, pulse pressure and lactate tell you earlier.'},
    {t: 'Replacing with fluids and red cells only', d: 'Crystalloid and red cells alone <b>dilute</b> what is left: fibrinogen and platelets fall, clots will not form, and more bleeding follows.'},
    {t: 'The lethal triad', d: '<b>Acidosis</b> (lactate from shocked tissue) and <b>hypothermia</b> (cold fluids, exposure) slow every clotting enzyme. <b>Coagulopathy</b> means more bleeding, more shock, more acid, more cold. <b>Citrate</b> in stored blood binds calcium, and calcium is needed for clotting and heart contraction (some add hypocalcemia as a fourth corner).'}],
  tx: {on: 'Damage control resuscitation', d: 'Stop the bleeding (pressure, tourniquet, surgery, embolization). Activate the <b>massive transfusion protocol</b>: plasma, platelets and red cells about <b>1:1:1</b> (or whole blood), minimal crystalloid, permissive BP until control (not in head injury). <b>TXA</b> within 3 hours. Replace <b>fibrinogen</b> (cryo or concentrate) to above 150–200 mg/dL, give <b>calcium</b> to keep ionized Ca above 1.1, warm everything, guide with TEG/ROTEM.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#16100e', '#050403');
    const dil = G.on(1), tri = G.on(2), tx = G.tx;
    // vessel with wound
    G.tube(0, 1000, 180, 70, {wall: '#c43a40', lum: '#5a0c14'});
    ctx.fillStyle = '#16100e'; ctx.beginPath(); ctx.ellipse(500, 250, 40, 16, 0, 0, G.TAU); ctx.fill();
    const clotOK = Math.max(0, 1 - dil * .6 - tri * .4 + tx * .9);
    const thin = Math.min(1, dil * .6 + tri * .2) * (1 - tx * .8);
    G.flow(Math.round(26 - thin * 12), 2, (u, i) => [u * 1000, 130 + hash(i) * 100], .35, (x, y, i) => G.rbc(x, y, 10, i));
    G.swarm(Math.round(20 * (1 - thin * .8)), 4, 20, 130, 960, 100, (x, y) => G.platelet(x, y, 5, 0));
    if (thin > .1) G.swarm(Math.round(16 * thin), 6, 20, 130, 960, 100, (x, y) => G.ion(x, y, 'NaCl', '#60c0ff', 12, thin));
    // bleed through wound
    const bleed = Math.max(0, 1 - clotOK * .9);
    G.flow(Math.round(4 + bleed * 18), 8, (u, i) => [500 + (hash(i) - .5) * 60 * u, 250 + u * 150], .6, (x, y, i) => G.rbc(x, y, 8, i, '#c01828', .9));
    if (clotOK > .5) { ctx.save(); ctx.globalAlpha = Math.min(1, clotOK - .3); ctx.strokeStyle = '#f0e0b0'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(470 + hash(k) * 60, 236); ctx.lineTo(470 + hash(k + 5) * 60, 266); ctx.stroke(); } ctx.restore(); G.label(500, 250, 'Fibrin clot holds', 650, 320, {fs: 13, col: '#9ff0b0'}); }
    else G.label(500, 250, 'Bleeding that will not clot', 650, 320, {fs: 13, col: '#ff9090'});
    // triad triangle
    const tx0 = 220, ty0 = 470; ctx.strokeStyle = G.rgba('#ff6060', .3 + tri * .6 * (1 - tx * .7)); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx0, ty0 - 90); ctx.lineTo(tx0 - 120, ty0 + 90); ctx.lineTo(tx0 + 120, ty0 + 90); ctx.closePath(); ctx.stroke();
    const a = tri * (1 - tx * .8);
    G.text(tx0, ty0 - 108, 'Coagulopathy', {fs: 14, col: a > .3 ? '#ff9090' : '#6a7a88'}); G.text(tx0 - 120, ty0 + 108, 'Acidosis', {fs: 14, col: a > .3 ? '#ff9090' : '#6a7a88'}); G.text(tx0 + 120, ty0 + 108, 'Hypothermia', {fs: 14, col: a > .3 ? '#ff9090' : '#6a7a88'});
    if (a > .1) { const r = (G.t * .5) % 1; const p = r < 1 / 3 ? G.along([[tx0, ty0 - 90], [tx0 + 120, ty0 + 90]], r * 3) : r < 2 / 3 ? G.along([[tx0 + 120, ty0 + 90], [tx0 - 120, ty0 + 90]], (r - 1 / 3) * 3) : G.along([[tx0 - 120, ty0 + 90], [tx0, ty0 - 90]], (r - 2 / 3) * 3); G.dot(p[0], p[1], 9, '#ff4040', 12, a); }
    G.text(tx0, ty0 + 10, a > .3 ? 'Each makes the others worse' : '', {fs: 12, col: '#ffb090'});
    if (tx > .05) { const bags = [['Plasma', '#e8d070'], ['Platelets', '#f0e0b0'], ['Red cells', '#b02030'], ['Cryo', '#f0c890'], ['Ca²⁺', '#e8eef5'], ['TXA', '#5fe08a']]; bags.forEach(([n, c], i) => { ctx.save(); ctx.globalAlpha = tx; ctx.fillStyle = c; ctx.fillRect(420 + i * 90, 400, 60, 80); ctx.fillStyle = '#10141a'; G.text(450 + i * 90, 495, n, {fs: 12}); ctx.restore(); }); G.text(690, 385, '1 : 1 : 1  +  fibrinogen, calcium, TXA, warming', {fs: 13, col: '#9ff0b0', a: tx}); }
    const fib = (3 - dil * 1.6 - tri * .6 + tx * 1.6).toFixed(1), ica = (1.2 - dil * .2 - tri * .15 + tx * .25).toFixed(2), temp = (36.8 - tri * 2.4 * (1 - tx * .8)).toFixed(1), ph = (7.38 - tri * .2 * (1 - tx * .7) - dil * .04).toFixed(2);
    G.readout(20, 262, 230, [['Fibrinogen ' + fib, fib < 1.5 ? '#ff6060' : '#5fe08a'], ['iCa ' + ica, ica < 1.1 ? '#ffb03a' : '#5fe08a'], ['Temp ' + temp + '  pH ' + ph, temp < 35 || ph < 7.25 ? '#ff6060' : '#5fe08a']], 14);
  }});

S.push({id: 'myeloma', sim: SIM, lv: 'Tissue', title: 'Myeloma: one plasma cell clone and its CRAB damage', zin: 'marrow',
  kw: /myeloma|plasma cell|paraprotein|m.?protein|m.?spike|electrophoresis|spep|free light chain|bence.?jones|rouleaux|crab|lytic|hypercalc|mgus|amyloid/i,
  steps: [
    {t: 'Normal plasma cells', d: 'Plasma cells in the marrow are the end stage of B cells. Thousands of different clones each make their own antibody, so the immunoglobulins in blood are <b>polyclonal</b> (a broad hump on electrophoresis).'},
    {t: 'One clone takes over', d: 'A single malignant clone fills the marrow and pours out one identical antibody or light chain: the <b>M-protein</b>, a sharp spike on electrophoresis. Normal antibodies fall (infections). Red cells stack like coins (<b>rouleaux</b>) and the ESR is very high.'},
    {t: 'CRAB', d: '<b>C</b>alcium high (bone is dissolved), <b>R</b>enal failure (light chains form casts in the tubules: cast nephropathy), <b>A</b>nemia (marrow crowded out), <b>B</b>one: lytic "punched-out" lesions and fractures, because myeloma cells switch on osteoclasts and switch off osteoblasts.'}],
  tx: {on: 'Treatment', d: 'Anti-myeloma therapy (combinations of a proteasome inhibitor such as bortezomib, an immunomodulator such as lenalidomide, dexamethasone and anti-CD38 antibodies such as daratumumab), then stem cell transplant in fit patients. Supportive: fluids and a bisphosphonate or denosumab for high calcium and bone, avoid NSAIDs and contrast, treat infections, radiotherapy for painful lesions.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const clone = G.on(1), crab = G.on(2), tx = G.tx;
    const c = clone * (1 - tx * .75);
    // marrow field
    G.tissue(0, 0, 560, 400, '#5a2a30', 2, 120, .9); G.text(20, 24, 'BONE MARROW', {fs: 13, al: 'left', col: '#f0c0c0'});
    for (let i = 0; i < 26; i++) { const x = 40 + hash(i) * 480, y = 50 + hash(i + 3) * 320; const isClone = hash(i + 9) < c * .85;
      const col = isClone ? '#6a7ad0' : ['#a07ac0', '#c08ab0', '#7a9ad0', '#a0b0d8', '#d0a0c0'][i % 5];
      G.cell(x, y, 22, 17, {fill: col, edge: G.mix(col, '#000000', .4), nr: .4, nx: -.4, nuc: '#3a2a5a', seed: i}); }
    G.label(300, 200, c > .3 ? 'One clone filling the marrow' : 'Mixed plasma cells (many clones)', 300, 380, {fs: 13});
    // antibodies out
    G.flow(14, 4, (u, i) => G.along([[400, 150 + (i % 4) * 50], [600, 150 + (i % 4) * 40]], u), .3, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c > .3 ? '#6a7ad0' : ['#a07ac0', '#c08ab0', '#7a9ad0', '#d0a0c0'][i % 4]; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, 0); ctx.lineTo(-6, -8); ctx.moveTo(0, 0); ctx.lineTo(6, -8); ctx.stroke(); ctx.restore(); });
    // electrophoresis
    ctx.fillStyle = 'rgba(5,10,14,.9)'; ctx.fillRect(600, 30, 380, 200); G.text(790, 50, 'Serum protein electrophoresis', {fs: 13, col: '#9fb3c2'});
    G.wave(620, 210, 340, 140, u => { const alb = Math.exp(-(((u - .15) / .05) ** 2)) * .9; const gam = Math.exp(-(((u - .78) / .09) ** 2)) * .28 * (1 - c * .6); const sp = Math.exp(-(((u - .74) / .012) ** 2)) * c * .9; const mid = Math.exp(-(((u - .42) / .05) ** 2)) * .18 + Math.exp(-(((u - .56) / .05) ** 2)) * .2; return alb + gam + sp + mid; }, '#7fd6e8', 2.5);
    G.text(670, 222, 'Albumin', {fs: 11, col: '#9fb3c2'}); G.text(880, 222, 'Gamma', {fs: 11, col: '#9fb3c2'}); if (c > .3) G.label(872, 90, 'M-spike', 940, 70, {fs: 12, col: '#ffb090'});
    // rouleaux
    ctx.fillStyle = 'rgba(5,10,14,.9)'; ctx.fillRect(600, 250, 380, 120);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const st = c > .3; const x = 640 + k * 120 + (st ? i * 12 : (hash(i + k) * 90)), y = 310 + (st ? 0 : (hash(i * 2 + k) - .5) * 70); G.rbc(x, y, 12, st ? 1.4 : i, '#c8242c'); }
    G.text(790, 360, c > .3 ? 'Rouleaux: red cells stacked like coins' : 'Blood film', {fs: 12, col: c > .3 ? '#ffb090' : '#9fb3c2'});
    // CRAB: bone + kidney
    const cr = crab * (1 - tx * .7);
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(170, 500, 140, 70, 0, 0, G.TAU); ctx.fill();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = G.rgba('#1a1014', cr); ctx.beginPath(); ctx.arc(80 + hash(i) * 180, 470 + hash(i + 2) * 60, 8 + hash(i + 4) * 10, 0, G.TAU); ctx.fill(); }
    G.text(170, 584, cr > .3 ? 'Skull: punched-out lytic lesions' : 'Skull', {fs: 12, col: cr > .3 ? '#ffb090' : '#9fb3c2'});
    if (cr > .05) G.flow(8, 6, u => [260 + u * 120, 500 - u * 60], .3, (x, y) => G.ion(x, y, 'Ca', '#e8eef5', 10, cr));
    G.duct([[400, 460], [520, 470], [560, 520]], 18, {wall: '#d8a0a0', lum: '#3a2a1a', wt: 8}); if (cr > .3) { ctx.fillStyle = G.rgba('#6a7ad0', cr); ctx.fillRect(470, 458, 50, 22); } G.text(480, 584, cr > .3 ? 'Light-chain casts in the tubule' : 'Kidney tubule', {fs: 12, col: cr > .3 ? '#ffb090' : '#9fb3c2'});
    G.readout(600, 390, 380, [['Ca ' + ((2.4 + cr * .8) * 4).toFixed(1) + ' mg/dL   Cr ' + ((80 + cr * 160) / 88.4).toFixed(1) + ' mg/dL', cr > .3 ? '#ff6060' : '#5fe08a'], ['Hb ' + ((138 - c * 40) / 10).toFixed(1) + ' g/dL   ESR ' + Math.round(10 + c * 90), c > .3 ? '#ffb03a' : '#5fe08a']], 14);
  }});
})();
// Point cases at the new scenes (the first set's map lives in blood/cellscn.js)
(() => { const M = window.BSCENE_CASE = window.BSCENE_CASE || {};
  Object.assign(M, {ida: 'iron', acd: 'iron', thal: 'iron', mtp: 'mtp', dilution: 'mtp', myeloma: 'myeloma', mgus: 'myeloma', hyperviscosity: 'myeloma', haemochrom: 'iron', reactive_plt: 'iron', ugib: 'mtp'});
  const T = window.BSCENE_TX = window.BSCENE_TX || {}; Object.assign(T, {iron: 'iron', ironiv: 'iron', ratio: 'mtp', calcium_mt: 'mtp', fib_conc: 'mtp', warm_blood: 'mtp'});
})();
