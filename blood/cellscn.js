// Animated close-ups for the blood and lab chemistry simulator, drawn for window.CellScenes (cellview.js).
// Each scene is a stepwise story: what is happening in the vessel, the cell or the marrow, and how treatment changes it.
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const TAU = Math.PI * 2;

  // ---- small shared helpers -------------------------------------------------
  // a length of vessel with flowing red cells; hole = {x, w} breaks the lower wall
  function vessel(G, y, r, o = {}) {
    const ctx = G.ctx;
    G.tube(0, G.W, y, r, {wall: o.wall || '#7d3a44', lum: o.lum || '#2a0d12', wt: 12});
    if (o.hole) {
      ctx.save(); ctx.fillStyle = '#05090d';
      ctx.fillRect(o.hole.x, y + r, o.hole.w, 14);
      ctx.restore();
    }
  }
  function cells(G, y, r, n = 14, speed = .08, o = {}) {
    G.flow(n, o.seed || 3, u => [u * (G.W + 120) - 60, y + Math.sin(u * 9 + (o.seed || 3)) * r * .55], speed,
      (x, yy, i) => G.rbc(x, yy, o.r || 15, Math.sin(G.t + i) * .4, o.col || '#c8242c', o.a ?? 1));
  }
  function collagen(G, x, y, w) {
    const ctx = G.ctx; ctx.save(); ctx.strokeStyle = '#d8c48a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const px = x + (i + .5) * w / 7;
      ctx.beginPath(); ctx.moveTo(px - 8, y + 6); ctx.bezierCurveTo(px - 2, y + 16, px + 4, y + 2, px + 9, y + 13); ctx.stroke();
    }
    ctx.restore();
  }
  function fibrin(G, x, y, w, h, a, col = '#e8e0cf') {
    if (a < .02) return; const ctx = G.ctx; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x1 = x + G.hash(i) * w, y1 = y + G.hash(i + 40) * h, x2 = x + G.hash(i + 80) * w, y2 = y + G.hash(i + 120) * h;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2 + Math.sin(G.t + i) * 6, (y1 + y2) / 2 + Math.cos(G.t * .8 + i) * 6, x2, y2); ctx.stroke();
    }
    ctx.restore();
  }
  // a layer of the picture that fades in and out as a whole
  const lay = (G, a, f) => { if (a > .01) { G.ctx.save(); G.ctx.globalAlpha *= a; f(); G.ctx.restore(); } };
  // a number that moves from one step's value to the next
  const steps = (G, v) => { let r = v[0]; for (let i = 1; i < v.length; i++) r += (v[i] - v[i - 1]) * G.on(i); return r; };
  const bigwall = (G, ...a) => G.wallcut(...a);
  const blood = G => { const g = G.ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#5a1018'); g.addColorStop(.5, '#7a1c26'); g.addColorStop(1, '#4a0c14'); G.ctx.fillStyle = g; G.ctx.fillRect(0, 0, 1000, 600); };
  // a labelled reaction arrow between two factor chips
  function chip(G, x, y, txt, o = {}) {
    const ctx = G.ctx, a = o.a ?? 1; if (a < .03) return;
    const mol = {'H\u207a': 'H', 'HCO\u2083\u207b': 'HCO3', 'H\u2082CO\u2083': 'H2CO3', 'H\u2082O': 'H2O', 'CO\u2082': 'CO2'}[txt];
    if (mol) { if (o.glow) G.glow(x, y, 70, o.edge, .3 + .2 * Math.sin(G.t * 4)); G.atoms(x, y - 10, 30, mol, a); G.text(x, y + 50, txt, {fs: 17, col: '#f2fbff', a, w: 700}); return 90; }
    if (/^(TF|X |II |V |VIII|XI|IXa|Xa|G6PD|glutathione|NADPH|UGT1A1|ADH)/.test(txt)) { const parts = txt.split(/ \+ /), w = parts.length > 1 ? 44 : 50, n = parts.length; if (o.glow) G.glow(x, y, 90, o.edge || '#8fd4e8', .35 + .2 * Math.sin(G.t * 4)); parts.forEach((q, i) => G.protein(x + (n > 1 ? (i - .5) * 58 : 0), y - 4, n > 1 ? 38 : 46, i ? G.mix(o.edge || '#8fd4e8', '#5a8a6a', .5) : G.mix(o.col || '#2f5f7a', o.edge || '#8fd4e8', .62), {ry: n > 1 ? 34 : 33, seed: txt.length + i, a})); G.text(x, y + 46, txt, {fs: 15, col: '#f2fbff', a, w: 700}); return 120; }
    ctx.save(); ctx.globalAlpha *= a;
    const k = Math.min(1.28, (G.fk || 1) * (G.ts || 1)), h = 16 * k; ctx.font = `700 ${Math.round(15 * k)}px system-ui,sans-serif`; const w = Math.max(54, ctx.measureText(txt).width + 20); x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x));   // a little larger on a phone
    const g = ctx.createLinearGradient(x - w / 2, y - h, x - w / 2, y + h);
    g.addColorStop(0, G.mix(o.col || '#2f5f7a', '#ffffff', .18)); g.addColorStop(1, o.col || '#2f5f7a');
    ctx.fillStyle = g; ctx.strokeStyle = o.edge || '#8fd4e8'; ctx.lineWidth = o.lw || 1.6;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h, w, 2 * h, 9) : ctx.rect(x - w / 2, y - h, w, 2 * h); ctx.fill(); ctx.stroke();
    if (o.glow) { ctx.shadowColor = o.edge || '#8fd4e8'; ctx.shadowBlur = 14 * (.5 + .5 * Math.sin(G.t * 4)); ctx.stroke(); }
    ctx.shadowBlur = 0; ctx.fillStyle = '#f2fbff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + .5); ctx.restore();
    return w;
  }
  function blocked(G, x, y, a = 1, txt) {
    if (a < .03) return; const ctx = G.ctx; ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15); ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
    ctx.restore(); if (txt) G.label(x, y, txt, x, y - 36, {col: '#ffb4b4', a});
  }
  window.BSCN = {vessel, cells, collagen, fibrin, chip, blocked, lay, steps, bigwall, blood};

  // ===========================================================================
  S({
    id: 'plug', src: [['Review of platelets and clotting, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7354275/'], ['AABB guideline on platelet transfusion, 2025', 'https://pubmed.ncbi.nlm.nih.gov/40440268/'], ['PATCH trial: platelets in brain hemorrhage on antiplatelet drugs, 2016', 'https://pubmed.ncbi.nlm.nih.gov/27178479/'], ['NIH DailyMed drug label: desmopressin', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1052a869-b64d-655d-e063-6294a90ad0e2']], title: 'Bleeding stops: the platelet plug', lv: 'Tissue', group: 'Clotting',
    kw: /platelet|bleed|hemostas|hemostas|plug|aspirin|ITP|purpura|petechia/i,
    steps: [
      {t: 'An intact vessel', d: '<b>What you see:</b> the wall of a vessel, cut open. A smooth layer of flat lining cells keeps the blood apart from the pink collagen below. Small yellow platelets drift along the edge and touch nothing.<br><b>Why they stay calm:</b> healthy lining cells constantly release two substances, prostacyclin and nitric oxide, that tell platelets to stay asleep.<br><b>Good to know:</b> a vessel does not clot because it is healthy, not because nothing is there to clot. Damage, infection or a stent takes this protection away.<br><b>How many platelets:</b> 150,000 to 400,000 in each microliter of blood. They live 7 to 10 days, and about a third rests in the spleen. That is why a large spleen lowers the count without any fault in the marrow.'},
      {t: 'The wall tears', d: '<b>What you see:</b> the lining is open and red cells leave through the tear. The pale fibers sticking out are <b>collagen</b>.<br><b>Why it matters:</b> blood never meets collagen in a healthy vessel. Touching it is the alarm that starts everything that follows. The muscle in the wall also squeezes, which slows the loss for the first minutes.<br><b>At the bedside:</b> firm pressure works for the same reason. It slows the flow, so platelets have time to hold on.<br><b>How long to press:</b> at least 5 to 10 minutes without looking. After an arterial line 5 to 10 minutes, after a large groin sheath 15 to 20 or more. Lifting the hand to look tears the first platelets off.'},
      {t: 'von Willebrand factor catches platelets', d: '<b>What you see:</b> blue strings unroll from the torn collagen, and passing platelets get caught on them.<br><b>Why it is needed:</b> blood rushes past too fast for a platelet to hold on to collagen by itself. <b>Von Willebrand factor</b> works like flypaper: one end sticks to collagen, the other to a hook on the platelet called GPIb.<br><b>At the bedside:</b> people with too little of it (von Willebrand disease, the most common inherited bleeding problem) have nosebleeds, heavy periods and bleeding after dental work.<br><b>How the disease is tested:</b> the amount of von Willebrand factor (normal above 50%, disease below 30%), how well it works, and factor VIII.<br><b>Treatment:</b> desmopressin 0.3 mcg per kg releases the stores in the vessel wall for some hours. Use it at most 2 to 3 days in a row and limit fluid, because sodium can fall. Severe forms need the factor itself.'},
      {t: 'The platelet wakes up', d: '<b>What you see:</b> the caught platelets change from smooth discs into spiky stars and release small dots.<br><b>Why:</b> the dots are messages, mainly <b>ADP</b> and <b>thromboxane A2</b>. They call in the next platelets, and those call in more, so a few platelets become hundreds within a minute.<br><b>At the bedside:</b> most platelet drugs cut these two messages. Aspirin stops thromboxane, clopidogrel and ticagrelor block the ADP message.<br><b>How long drugs last:</b> <table class="cmp"><thead><tr><th>Drug</th><th>Blocks</th><th>Gone after</th></tr></thead><tbody><tr><th>Aspirin</th><td data-h="Blocks">Thromboxane</td><td data-h="Gone after">7 to 10 days</td></tr><tr><th>Clopidogrel</th><td data-h="Blocks">ADP receptor</td><td data-h="Gone after">5 days</td></tr><tr><th>Prasugrel</th><td data-h="Blocks">ADP receptor</td><td data-h="Gone after">7 days</td></tr><tr><th>Ticagrelor</th><td data-h="Blocks">ADP receptor</td><td data-h="Gone after">3 to 5 days</td></tr><tr><th>Ibuprofen</th><td data-h="Blocks">Thromboxane, for a short time</td><td data-h="Gone after">1 day</td></tr></tbody></table> <b>Two platelet drugs together</b> roughly double the risk of a serious bleed compared with one.'},
      {t: 'They stick to each other', d: '<b>What you see:</b> platelets are packed across the tear and the leak nearly stops.<br><b>Why they hold together:</b> a waking platelet opens a second hook, <b>GPIIb/IIIa</b>. A blood protein called fibrinogen fits into it at both ends and ties one platelet to the next.<br><b>At the bedside:</b> this plug alone stops small bleeding. With too few platelets, tiny vessels leak all the time, which shows as pinpoint red dots (petechiae), bruises and bleeding gums.<br><b>What each count means:</b> <table class="cmp"><thead><tr><th>Platelets</th><th>What to expect</th></tr></thead><tbody><tr><th>Above 100,000</th><td data-h="What to expect">Normal bleeding</td></tr><tr><th>50,000 to 100,000</th><td data-h="What to expect">Longer bleeding after injury. Enough for most operations.</td></tr><tr><th>20,000 to 50,000</th><td data-h="What to expect">Bruises from small bumps</td></tr><tr><th>10,000 to 20,000</th><td data-h="What to expect">Petechiae, nosebleeds</td></tr><tr><th>Below 10,000</th><td data-h="What to expect">Bleeding without a cause: transfuse as prevention</td></tr></tbody></table> One unit (apheresis) raises the count by about 30,000 to 60,000. For brain or eye surgery the goal is 100,000.'},
      {t: 'Fibrin locks it down', d: '<b>What you see:</b> pale strands of <b>fibrin</b> now cover the plug and hold red cells in it.<br><b>Why the plug needs a net:</b> platelets alone are washed away within hours. The clotting factors work on the platelet surface and turn fibrinogen into strong threads.<br><b>At the bedside:</b> this explains two patterns. A platelet problem bleeds at once from skin and gums. A clotting factor problem stops at first and bleeds again hours later, deep in joints and muscles.<br><b>A quick comparison:</b> <table class="cmp"><thead><tr><th>Sign</th><th>Platelet problem</th><th>Factor problem</th></tr></thead><tbody><tr><th>Petechiae</th><td data-h="Platelet problem">Yes</td><td data-h="Factor problem">No</td></tr><tr><th>Bleeding after a cut</th><td data-h="Platelet problem">At once</td><td data-h="Factor problem">After hours</td></tr><tr><th>Where</th><td data-h="Platelet problem">Skin, gums, nose, periods</td><td data-h="Factor problem">Joints, muscles</td></tr><tr><th>Test</th><td data-h="Platelet problem">Count, film</td><td data-h="Factor problem">PT, aPTT</td></tr></tbody></table>'}
    ],
    tx: {on: 'Aspirin on board', at: 3, d: '<b>What changes:</b> no thromboxane is released, so fewer platelets come and the plug stays small and loose.<br><b>Why it lasts:</b> aspirin breaks the enzyme for good, and a platelet has no nucleus to build a new one. The effect fades only as new platelets are made, over 7 to 10 days.<br><b>At the bedside:</b> the platelet count, PT and aPTT all stay normal. A normal blood test does not show that aspirin is working. You have to ask.<br><b>How much difference it makes:</b> small doses (81 mg) block nearly all thromboxane already. Higher doses mainly add stomach bleeding.<br><b>Before surgery:</b> usually go on with it if the patient has a stent or had a stroke. Stop 7 days before brain or spine surgery.<br><b>With active bleeding:</b> platelets can help before an operation. In a brain hemorrhage without surgery they made the outcome worse (PATCH trial).'},
    draw(G) {
      const {ctx} = G, Y = 385, L = 390, R = 610, M = 500, cut = G.on(1), vwf = G.on(2), act = G.on(3), agg = G.on(4), net = G.on(5), asp = G.tx, plugK = agg * (1 - asp * .55), leak = cut * (1 - agg * .93 * (1 - asp * .5));
      blood(G);
      G.flow(13, 3, (u, i) => [u * 1180 - 90, 50 + G.hash(i * 3) * 215 + Math.sin(u * 7 + i) * 12], .045, (x, y, i, u) => G.rbc(x, y, 35, i + u * 3));
      G.flow(7, 21, (u, i) => [u * 1100 - 50, 318 + G.hash(i) * 26], .05, (x, y) => G.platelet(x, y, 13, 0, 1));
      bigwall(G, Y, false, {skip: x => cut > .4 && x > L - 20 && x < R + 20});
      if (cut > .02) { // the tear
        const w = cut; ctx.save(); ctx.globalAlpha *= Math.min(1, cut * 2); ctx.beginPath(); ctx.moveTo(M - 108 * w, Y - 2); ctx.bezierCurveTo(M - 76 * w, Y + 60, M - 92 * w, Y + 130, M - 60 * w, 602); ctx.lineTo(M + 66 * w, 602); ctx.bezierCurveTo(M + 88 * w, Y + 140, M + 72 * w, Y + 70, M + 108 * w, Y - 2); ctx.closePath(); ctx.fillStyle = '#5a0e18'; ctx.fill(); ctx.strokeStyle = '#f6e2b2'; ctx.lineWidth = 5; ctx.stroke();
        ctx.lineWidth = 4; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = Y + 14 + i * 22, x = M + s * (92 - i * 3) * w; ctx.strokeStyle = i % 2 ? '#f6e2b2' : '#dcbf82'; ctx.beginPath(); ctx.moveTo(x + s * 14, y); ctx.quadraticCurveTo(x - s * 8, y - 8, x - s * (18 + G.hash(i) * 12), y + 5); ctx.stroke(); } ctx.restore();
        G.flow(8, 11, (u, i) => G.along([[330, 270], [430, 330], [M - 20 + G.hash(i) * 40, 430], [M, 640]], u), .16 + .1 * leak, (x, y, i, u) => G.rbc(x, y, 27, i + u * 5, '#c8242c', leak * Math.min(1, u * 6)));
      }
      // von Willebrand factor: long strings held by the collagen
      if (vwf > .03) { ctx.save(); ctx.globalAlpha *= vwf * (1 - plugK * .6); ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, x0 = M + s * (92 - (i >> 1) * 5), y0 = Y + 4 + (i >> 1) * 24; for (const [w, c] of [[6, '#14465a'], [3.4, '#8fe0f4']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); for (let k = 1; k <= 9; k++) ctx.lineTo(x0 - s * k * 8 + Math.sin(G.t * 1.1 + k * .8 + i) * 5, y0 - k * (6 - (i >> 1)) + Math.cos(k * 1.4 + i) * 6); ctx.stroke(); } } ctx.restore(); }
      // platelets: first on the strings, then a pile that closes the hole
      const N = 34; for (let i = 0; i < N; i++) { const first = i < 8, a = first ? vwf : agg * (asp > .5 && i > 17 ? 1 - asp : 1); if (a < .03) continue; const s = i % 2 ? 1 : -1, j = i >> 1, x1 = M + s * (74 - (j % 4) * 15), y1 = Y - 8 + (j % 4) * 16, col = i % 9, row = Math.floor(i / 9), x2 = M - 128 + col * 30 + row % 2 * 15 + G.hash(i) * 8, y2 = Y + 40 - row * 27 - Math.sin((col + .5) / 9 * Math.PI) * 26, x = first ? G.lerp(x1, x2, plugK) : x2, y = first ? G.lerp(y1, y2, plugK) : y2; G.platelet(x, y, 17 + act * 3, act * (first ? 1 : .8), a); }
      if (act > .1 && net < .9) G.flow(18, 5, (u, i) => { const q = G.hash(i) * Math.PI; return [M - Math.cos(q) * (60 + u * 190), Y - 20 - Math.sin(q) * (30 + u * 150)]; }, .22, (x, y, i, u) => G.dot(x, y, 6, i % 2 ? '#ffd166' : '#9ae6b4', 8, act * (1 - net) * (1 - asp * (i % 2 ? 1 : .3)) * (1 - u)));
      if (net > .03) { ctx.save(); ctx.globalAlpha *= net * (1 - asp * .3); for (let i = 0; i < 34; i++) { const x1 = M - 160 + G.hash(i) * 320, y1 = Y - 78 + G.hash(i + 40) * 118, an = G.hash(i + 9) * 3.1, l = 60 + G.hash(i + 70) * 70; for (const [w, c] of [[5, '#7a6a48'], [2.8, '#fbf3dc']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1 - Math.cos(an) * l, y1 - Math.sin(an) * l * .45); ctx.quadraticCurveTo(x1, y1 - 12, x1 + Math.cos(an) * l, y1 + Math.sin(an) * l * .45); ctx.stroke(); } } for (const [x, y, q] of [[440, 330, 1], [560, 345, 2], [505, 300, .4]]) G.rbc(x, y, 27, q); ctx.restore(); }
      G.label(230, Y + 6, 'Lining cells', 150, 470, {a: G.only(0)}); G.label(700, 330, 'Platelet at rest', 800, 250, {a: G.only(0)}); G.label(M + 90, Y + 60, 'Torn collagen', 800, 500, {a: G.only(1)}); G.label(M - 60, Y - 14, 'von Willebrand factor', 210, 300, {a: G.only(2)}); G.label(M + 60, Y - 10, 'Platelet caught', 800, 300, {a: G.only(2)});
      G.label(M + 60, Y - 90, 'ADP and thromboxane A2', 790, 190, {a: G.only(3) * (1 - asp)}); G.label(M, Y - 30, 'Platelet plug', 790, 200, {a: G.only(4) * (1 - asp)}); G.label(M + 90, Y - 60, 'Fibrin net', 800, 200, {a: net * (1 - asp)});
      G.label(M, Y - 10, 'Aspirin: small, loose plug', 760, 190, {a: asp, col: '#ffb4b4'});
    }
  });

  // ===========================================================================
  S({
    id: 'cascade', src: [['Review of platelets and clotting, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7354275/'], ['European guideline on major bleeding, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9977110/'], ['Prothrombin complex concentrate for oral factor Xa inhibitor reversal prior to urgent invasive', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13250348/'], ['Emergency Reversal of Anticoagulation', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6754204/'], ['NIH DailyMed drug label: vitamin K (phytonadione)', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3d571642-3d3a-41ae-855e-304ae4fff459']], title: 'The clotting cascade, and where each drug cuts it', lv: 'Cell', group: 'Clotting',
    kw: /cascade|INR|PT\b|APTT|aPTT|warfarin|heparin|DOAC|apixaban|rivaroxaban|factor|thrombin|fibrin|hemophilia|hemophilia|vitamin K/i,
    steps: [
      {t: 'The spark: tissue factor', d: '<b>What you see:</b> the purple pair at the top left is <b>tissue factor</b> with <b>factor VIIa</b>. It switches on factor X (blue), which switches on a little thrombin (red, factor IIa).<br><b>Why it starts:</b> tissue factor sits on cells outside the vessels. Blood only meets it when a wall is torn. The small "a" after a number means "activated".<br><b>Good to know:</b> this first round makes only a trace of thrombin. It is a spark, not yet a clot.<br><b>How the names work:</b> the numbers show the order of discovery, not of action. The spark runs for seconds only, because a brake called TFPI stops it soon.'},
      {t: 'Thrombin turns up the volume', d: '<b>What you see:</b> the dashed arrow leads from thrombin back down to three green factors on the platelet surface: V, VIII and XI.<br><b>Why:</b> thrombin switches on its own helpers. Factors V and VIII do not cut anything themselves. They hold the working enzymes in the right place and make them many thousand times faster.<br><b>At the bedside:</b> in hemophilia factor VIII or IX is missing. The spark is there, but it never becomes a fire.<br><b>How severe hemophilia is:</b> <table class="cmp"><thead><tr><th>Factor level</th><th>Form</th><th>Bleeds</th></tr></thead><tbody><tr><th>Below 1%</th><td data-h="Form">Severe</td><td data-h="Bleeds">Without injury</td></tr><tr><th>1 to 5%</th><td data-h="Form">Moderate</td><td data-h="Bleeds">After small injuries</td></tr><tr><th>6 to 40%</th><td data-h="Form">Mild</td><td data-h="Bleeds">After surgery or a tooth is pulled</td></tr></tbody></table>'},
      {t: 'The thrombin burst', d: '<b>What you see:</b> two teams work on the platelet surface. IXa with VIIIa makes factor Xa, and Xa with Va makes a cloud of thrombin (small red dots).<br><b>Why so fast:</b> the teams need the platelet surface and <b>calcium</b>, which clips the factors onto it.<br><b>At the bedside:</b> this is why someone who has received many units of blood needs calcium. The citrate in the bags binds it, and without calcium these teams fall apart.<br><b>How much calcium:</b> ionized calcium is normally 1.1 to 1.3 mmol/L. Clotting and the heart weaken below about 0.9. In massive transfusion give 1 g of calcium chloride or 3 g of calcium gluconate with the first units and again after about every 4 units.'},
      {t: 'Fibrin and factor XIII', d: '<b>What you see:</b> pale threads spread through the picture. Thrombin cuts <b>fibrinogen</b> into <b>fibrin</b>, and the pieces join by themselves into threads. <b>Factor XIII</b> then ties the threads to each other.<br><b>Why the ties matter:</b> without them the net dissolves within a day.<br><b>At the bedside:</b> fibrinogen is the raw material and often the first to run out in heavy bleeding. Below about 150 mg/dL a clot stays weak, however many other factors are there.<br><b>Normal fibrinogen</b> is 200 to 400 mg/dL, in late pregnancy 400 to 600. So 200 after a birth with heavy bleeding is already low.<br><b>How to raise it:</b> 10 units of cryoprecipitate or 4 g of concentrate raise it by about 70 to 100 mg/dL.'},
      {t: 'What the lab tests see', d: '<b>What you see:</b> two frames show which part each test looks at. <b>PT/INR</b> (yellow) tests the arm with tissue factor and VII. <b>aPTT</b> (blue) tests the arm with VIII, IX, XI and XII. Both need the last shared part: X, V, thrombin and fibrinogen.<br><b>How to use it:</b> only the INR is high: think warfarin, low vitamin K or early liver failure. Only the aPTT is long: heparin, hemophilia or an antibody. Both long: a severe shortage, DIC or a large dose of a blood thinner.<br><b>Good to know:</b> a <b>mixing study</b> adds normal plasma. If the time becomes normal, a factor was missing. If not, something is blocking.<br><b>Normal values and goals:</b> <table class="cmp"><thead><tr><th>Test</th><th>Normal</th><th>With treatment</th></tr></thead><tbody><tr><th>INR</th><td data-h="Normal">0.8 to 1.1</td><td data-h="With treatment">2 to 3 with warfarin, 2.5 to 3.5 with a mechanical mitral valve</td></tr><tr><th>aPTT</th><td data-h="Normal">25 to 35 seconds</td><td data-h="With treatment">1.5 to 2.5 times normal with heparin</td></tr><tr><th>Anti-Xa</th><td data-h="Normal">0</td><td data-h="With treatment">0.3 to 0.7 with heparin</td></tr></tbody></table> <b>A high INR in liver disease</b> does not protect from clots, because the natural brakes are low too.'},
      {t: 'Where the drugs cut', d: '<b>What you see:</b> red crosses on factor Xa and on thrombin, the two places where most drugs work.<br><b>Which drug where:</b> apixaban, rivaroxaban and edoxaban block <b>Xa</b>. Dabigatran and argatroban block <b>thrombin</b>. Heparin makes the body\'s own brake, antithrombin, much stronger and hits both. Warfarin works earlier, in the liver, where the factors are made.<br><b>At the bedside:</b> the cut tells you the antidote. Protamine for heparin, idarucizumab for dabigatran, and a concentrate of clotting factors (PCC) for warfarin and the Xa blockers.<br><b>Doses of the antidotes:</b> <table class="cmp"><thead><tr><th>Drug</th><th>Antidote</th></tr></thead><tbody><tr><th>Heparin</th><td data-h="Antidote">Protamine 1 mg for each 100 units of the last 2 to 3 hours, at most 50 mg</td></tr><tr><th>Enoxaparin</th><td data-h="Antidote">Protamine 1 mg per mg, works to about 60%</td></tr><tr><th>Dabigatran</th><td data-h="Antidote">Idarucizumab 5 g</td></tr><tr><th>Apixaban, rivaroxaban</th><td data-h="Antidote">PCC 2,000 units or 25 to 50 units per kg</td></tr><tr><th>Warfarin</th><td data-h="Antidote">PCC by INR and weight, plus vitamin K 10 mg into a vein</td></tr></tbody></table> Ask <b>when the last dose was taken</b>. After 24 to 48 hours with healthy kidneys little is left.'}
    ],
    tx: {on: 'Give warfarin', at: 4, d: '<b>What changes:</b> the liver needs vitamin K to finish factors II, VII, IX and X. Warfarin blocks that, so new factors come out useless. The old ones must run out first, which takes about 5 days.<br><b>Why the first days are tricky:</b> factor VII disappears within hours, so the INR rises early while the patient is not yet protected. Protein C, a natural brake on clotting, falls just as fast. That is why an acute clot needs heparin for at least 5 days alongside warfarin.<br><b>If it bleeds:</b> four-factor PCC replaces the factors within minutes, with intravenous vitamin K so that the effect lasts.<br><b>How to follow it:</b> INR every day at first, then weekly, then monthly. Overlap with heparin for at least 5 days <b>and</b> until the INR is 2 or more on two days.<br><b>What to do with a high INR:</b> <table class="cmp"><thead><tr><th>INR</th><th>No bleeding</th></tr></thead><tbody><tr><th>3 to 4.5</th><td data-h="No bleeding">Lower or skip one dose</td></tr><tr><th>4.5 to 10</th><td data-h="No bleeding">Skip 1 to 2 doses, usually no vitamin K</td></tr><tr><th>Above 10</th><td data-h="No bleeding">Vitamin K 2.5 to 5 mg by mouth</td></tr><tr><th>Any, with serious bleeding</th><td data-h="No bleeding">PCC and vitamin K 10 mg into a vein</td></tr></tbody></table> <b>What moves it:</b> antibiotics, amiodarone and alcohol raise it. Green vegetables, rifampin and carbamazepine lower it.'},
    draw(G) {
      G.inblood();
      const ctx = G.ctx;
      // platelet surface along the bottom
      G.membrane(-10, 520, 1010, 520, {th: 28, core: 'rgba(230,200,120,.25)', head: '#e0b45a'});
      G.text(500, 566, 'activated platelet surface \u00b7 phospholipid + calcium', {fs: 14, col: '#c8b78a', a: 1 - G.on(5)});
      const A = G.on(0), B = G.on(1), C = G.on(2), D = G.on(3), E = G.on(4), F = G.on(5);
      // initiation
      chip(G, 150, 112, 'TF + VIIa', {a: A, col: '#6b3f8a', edge: '#c9a8e8', glow: G.step === 0});
      G.arrow(150, 176, 150, 204, '#c9a8e8', 3, A);
      chip(G, 150, 236, 'X \u2192 Xa', {a: A, col: '#2f5f7a'});
      G.arrow(204, 236, 300, 236, '#8fd4e8', 3, A);
      chip(G, 360, 236, 'II \u2192 IIa', {a: A, col: '#7a2f3f', edge: '#f0a0b0'});
      G.label(150, 96, 'the spark: a few molecules only', 330, 90, {a: G.only(0)});
      // amplification: thrombin feeds back
      if (B > .05) {
        ctx.save(); ctx.globalAlpha = B; ctx.setLineDash([7, 6]);
        G.arrow(360, 296, 330, 410, '#f0a0b0', 3, B); ctx.restore();
        chip(G, 300, 452, 'V \u2192 Va', {a: B, col: '#2f6f55', edge: '#9ae6b4'});
        chip(G, 470, 452, 'VIII \u2192 VIIIa', {a: B, col: '#2f6f55', edge: '#9ae6b4'});
        chip(G, 640, 452, 'XI \u2192 XIa', {a: B, col: '#2f6f55', edge: '#9ae6b4'});
        G.label(470, 420, 'thrombin switches on its own cofactors', 640, 390, {a: G.only(1)});
      }
      // propagation complexes
      if (C > .05) {
        chip(G, 700, 300, 'IXa + VIIIa', {a: C, col: '#2f5f7a', edge: '#8fd4e8', glow: G.step === 2});
        G.text(700, 252, 'tenase', {fs: 13, col: '#8fd4e8', a: C});
        G.arrow(700, 362, 690, 415, '#8fd4e8', 3, C);
        chip(G, 860, 300, 'Xa + Va', {a: C, col: '#7a2f3f', edge: '#f0a0b0', glow: G.step === 2});
        G.text(860, 252, 'prothrombinase', {fs: 13, col: '#f0a0b0', a: C});
        // thrombin burst particles
        G.swarm(Math.round(30 * C), 7, 560, 120, 380, 260, (x, y, i) => G.protein(x, y, 11, '#f06a86', {seed: i % 3 + 1, a: C * (1 - E)}));
        G.label(760, 180, 'thrombin burst: a thousand times faster', 700, 90, {a: G.only(2)});
      }
      // fibrin
      if (D > .05 && E < .95) {
        fibrin(G, 60, 60, 880, 440, G.only(3) * .8, '#e8e0cf');
        chip(G, 500, 160, 'fibrinogen \u2192 fibrin', {a: G.only(3), col: '#5a5340', edge: '#e8e0cf'});
        chip(G, 500, 330, 'XIIIa cross-links', {a: G.only(3), col: '#5a5340', edge: '#e8e0cf'});
      }
      // lab arms
      if (E > .05) {
        ctx.save(); ctx.globalAlpha = G.only(4) * .9;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(70, 80, 330, 200, 14) : ctx.rect(70, 80, 330, 200); ctx.stroke();
        ctx.strokeStyle = '#7fd6e8';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(600, 250, 330, 240, 14) : ctx.rect(600, 250, 330, 240); ctx.stroke();
        ctx.restore();
        G.text(235, 70, 'PT / INR watches this arm', {fs: 15, col: '#ffd166', a: G.only(4)});
        G.text(765, 218, 'aPTT watches this arm', {fs: 15, col: '#7fd6e8', a: G.only(4)});
      }
      // drug cuts
      if (F > .05 || G.tx > .05) {
        const w = Math.max(F, G.tx);
        blocked(G, 150, 236, w * (G.tx > .3 ? 1 : .7), G.tx > .3 ? 'Warfarin: II, VII, IX, X made useless' : 'Xa inhibitors');
        blocked(G, 360, 236, w * .8, 'thrombin inhibitors');
        
      }
      if (G.tx > .3) G.text(500, 36, 'INR rises over days', {fs: 18, col: '#ffb4b4', a: G.tx});
    }
  });

  // ===========================================================================
  S({
    id: 'lysis', src: [['Review of how clots dissolve, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10024051/'], ['Tranexamic acid: every 15 minutes count, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5773762/'], ['Study of D-dimer limits in lung embolism, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8652602/'], ['HALT-IT trial: tranexamic acid in stomach and bowel bleeding, 2020', 'https://pubmed.ncbi.nlm.nih.gov/32563378/'], ['The effect of prehospital tranexamic acid on outcome in polytrauma patients with associated sev', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8590807/']], title: 'Breaking the clot down, and what D-dimer means', lv: 'Tissue', group: 'Clotting',
    kw: /fibrinolysis|D-dimer|plasmin|tPA|alteplase|tranexamic|lysis|PE\b|pulmonary embol/i,
    steps: [
      {t: 'A clot has formed', d: '<b>What you see:</b> pale fibrin threads fill the vessel and hold red cells and platelets like a net.<br><b>Why it matters where it is:</b> over a wound this net saves you. Inside a deep vein of the leg it blocks the way back to the heart and can break off to the lung.<br><b>Good to know:</b> the body builds clots quickly and clears them slowly, over days to weeks.<br><b>How long clots take:</b> leg clots shrink over weeks. After 3 months about half of them are gone on ultrasound. The rest turns into scar and can damage the valves.'},
      {t: 'The scissors are already inside', d: '<b>What you see:</b> pale dots lie between the threads. This is <b>plasminogen</b>, a sleeping enzyme that was caught in the net while it formed.<br><b>Why:</b> the body plans the removal at the moment it builds the clot. Plasminogen does nothing until it is switched on.<br><b>At the bedside:</b> it is one reason why clot-dissolving drugs work better on fresh clots. Old clots are tighter and hold less of it.<br><b>What this means for stroke and heart attack:</b> the drugs work best in the first 1 to 3 hours. After 12 hours a clot in a heart artery hardly dissolves, and a catheter is the only way.'},
      {t: 'The vessel wall sends the switch', d: '<b>What you see:</b> blue dots come from the lining of the vessel, and the sleeping dots in the clot turn green. The blue dots are <b>tPA</b>, the green ones <b>plasmin</b>, the active scissors.<br><b>Why it stays local:</b> tPA works well only where it sits on fibrin, so the cutting happens in the clot and not in all of the blood.<br><b>At the bedside:</b> alteplase and tenecteplase are tPA made as a drug. The dose is so high that healthy clots elsewhere dissolve too, which is why bleeding in the brain is the feared side effect.<br><b>How the drugs differ:</b> natural tPA lives about 5 minutes, alteplase 5 to 10, tenecteplase about 20. That is why tenecteplase is one push and alteplase an infusion.<br><b>If the patient bleeds:</b> stop it, fibrinogen above 150 to 200 mg/dL with cryoprecipitate, tranexamic acid 1 g.'},
      {t: 'Plasmin cuts the net', d: '<b>What you see:</b> the net falls apart and small yellow double pieces drift away: <b>D-dimers</b>.<br><b>Why they mean something:</b> they come only from fibrin that factor XIII had tied together. A high D-dimer says that a clot is being broken down somewhere. It does not say where or why.<br><b>At the bedside:</b> surgery, pregnancy, infection, cancer, a large bruise and older age all raise it.<br><b>How long they stay:</b> D-dimers disappear with a half-life of about 8 hours. After surgery they can stay high for 2 to 4 weeks, in pregnancy until about 6 weeks after birth.'},
      {t: 'What a D-dimer can tell you', d: '<b>What you see:</b> two bars, low without a clot and high with one.<br><b>How to use it:</b> the test misses few clots but gives many false alarms. So it is good for ruling a clot <b>out</b>, and only when the risk was low or moderate to begin with. After age 50, age times 10 (in ng/mL) is often used as the limit.<br><b>Common mistake:</b> ordering it when the suspicion is high. A normal result is not safe enough then. Go straight to the scan.<br><b>Two units, one trap:</b> labs report ng/mL as FEU or as DDU. 500 FEU is about 250 DDU. Look at your own report before you compare.<br><b>Example with age:</b> a woman of 78 with 640 ng/mL FEU. Her limit is 780, so the test counts as negative.<br><b>Under a blood thinner</b> it can be falsely low.'}
    ],
    tx: {on: 'Give tranexamic acid', at: 3, d: '<b>What changes:</b> the drug sits on plasminogen exactly where it would hold on to fibrin. The scissors cannot reach the net, so the clot stays.<br><b>When it helps:</b> heavy bleeding after an injury or childbirth, if given within 3 hours. Each delay makes it weaker, and later than 3 hours after an injury it can do harm.<br><b>When not:</b> when the clot itself is the problem, such as a leg clot or a clot in the lung.<br><b>Dose:</b> 1 g into a vein over 10 minutes. After an injury another 1 g over 8 hours. After a birth a second 1 g if it still bleeds after 30 minutes.<br><b>What the trials showed:</b> fewer deaths from bleeding after injury (CRASH-2) and after birth (WOMAN), without more clots. In bleeding from the stomach (HALT-IT) it did <b>not</b> help and brought more clots and seizures.<br><b>With weak kidneys</b> reduce it, or seizures can occur.'},
    draw(G) {
      G.bg('#140b10', '#05090d');
      const y = 300, r = 110;
      vessel(G, y, r, {wall: '#7d3a44'});
      const intact = 1 - G.on(3) * (1 - G.tx) * .85;
      // clot body
      const ctx = G.ctx; ctx.save(); ctx.globalAlpha = intact;
      ctx.fillStyle = 'rgba(120,20,28,.75)';
      ctx.beginPath(); G.blobPath ? G.blobPath(500, y, 300 * intact, r * .92, 3, .05) : ctx.rect(200, y - r, 600, 2 * r); ctx.fill();
      ctx.restore();
      fibrin(G, 500 - 300 * intact, y - r * .9, 600 * intact, r * 1.8, intact);
      for (let i = 0; i < 16; i++) {
        const px = 500 + (G.hash(i) - .5) * 580 * intact, py = y + (G.hash(i + 30) - .5) * r * 1.5;
        G.rbc(px, py, 14, i, '#9b1620', intact);
      }
      for (let i = 0; i < 10; i++) G.platelet(500 + (G.hash(i + 70) - .5) * 560 * intact, y + (G.hash(i + 90) - .5) * r * 1.4, 7, .6, intact);
      // flow around the clot
      cells(G, y, r, 8, .12, {a: .35 + .6 * (1 - intact), r: 13});
      // plasminogen
      if (G.on(1) > .05) G.swarm(12, 4, 240, y - 70, 520, 140, (x, yy, i) => {
        G.dot(x, yy, 9, G.on(2) > .3 ? '#7fe0a0' : '#8aa0b8', G.on(2) > .3 ? 10 : 0, G.on(1));
      });
      if (G.only(1) > .1) G.label(400, y - 40, 'plasminogen trapped in the mesh, inert', 300, 110, {a: G.only(1)});
      // tPA from the wall
      if (G.on(2) > .05 && G.tx < .5) {
        G.flow(10, 9, u => [160 + u * 680, y - r - 10 + Math.sin(u * 12) * 10 + u * 20], .25, (x, yy, i) => G.dot(x, yy, 6, '#7fd6e8', 8, G.on(2) * (1 - G.tx)));
        G.label(500, y - r - 4, 'tPA from the endothelium, active only on fibrin', 520, 80, {a: G.only(2) * (1 - G.tx)});
      }
      // D-dimer fragments leaving
      if (G.on(3) > .05 && G.tx < .5) {
        G.flow(14, 15, u => [200 + u * 760, y - 20 - u * 120 + Math.sin(u * 8) * 18], .3, (x, yy, i, u) => {
          const a = G.on(3) * (1 - G.tx) * (1 - u * .4);
          G.dot(x, yy, 7, '#ffd166', 6, a);
          if (i % 4 === 0) G.text(x, yy - 14, 'D-dimer', {fs: 13, col: '#ffd166', a: a * .9, raw: 1});
        });
      }
      if (G.tx > .2 && G.step >= 3) {
        blocked(G, 500, y - 60, G.tx, 'Tranexamic acid: plasminogen cannot dock');
        G.text(500, 548, 'Clot holds \u00b7 right in bleeding, wrong when the clot is the problem', {col: '#ffb4b4', fs: 15, a: G.tx});
      }
      if (G.on(4) > .1) {
        G.bar(60, 120, 46, 180, .18, '#7fe0a0', 'normal');
        G.bar(130, 120, 46, 180, .92, '#ff8a8a', 'clot');
        G.text(120, 100, 'D-dimer', {fs: 15, col: '#cfe3ee', a: G.on(4)});
        G.text(500, 560, 'Sensitive, not specific: a normal result rules out, a high one does not rule in', {fs: 15, col: '#cfe3ee', a: G.on(4)});
      }
    }
  });
})();

// ---- microangiopathy, immune destruction and the red cell ------------------
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const {chip, blocked, vessel, cells, lay, steps, bigwall, blood} = window.BSCN, TAU = Math.PI * 2;

  S({
    id: 'ttp', src: [['International guideline on TTP, 2025 update', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13470878/'], ['International guideline on the diagnosis of TTP, 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8146131/'], ['International advice on the care of TTP, 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7880820/'], ['Treatment of acquired thrombotic thrombocytopenic purpura without plasma exchange in selected p', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7692904/']], title: 'TTP: strings of vWF shredding red cells', lv: 'Tissue', group: 'Red cells',
    kw: /TTP|thrombotic thrombocytopenic|ADAMTS13|schistocyte|microangiopath|MAHA|HUS|caplacizumab|plasma exchange/i,
    steps: [
      {t: 'Normally the strings are trimmed', d: '<b>What you see:</b> the lining releases short blue strings of <b>von Willebrand factor</b>. The green enzyme <b>ADAMTS13</b> cuts them as they come out.<br><b>Why cutting is needed:</b> fresh strings are huge and catch platelets by themselves. Cut to normal size, they stick only where a wall is torn.<br><b>Good to know:</b> one enzyme does this job, and there is no backup.<br><b>Normal ADAMTS13:</b> above about 60 to 70% activity. Moderately low values (20 to 60%) are common in sepsis and liver disease and do not mean TTP.'},
      {t: 'The enzyme is missing', d: '<b>What you see:</b> no green enzyme. Long strings stay fixed to the wall and wave in the blood.<br><b>Why:</b> in <b>TTP</b> the body makes an antibody against its own ADAMTS13, and less than 10% of its activity is left. Rarely the gene is broken from birth.<br><b>At the bedside:</b> take the blood sample for ADAMTS13 before plasma is given. Do not wait for the result, which often takes a day or more.<br><b>How likely is it? The PLASMIC score, one point each:</b> platelets below 30,000, signs of hemolysis, no active cancer, no transplant, MCV below 90, INR below 1.5, creatinine below 2.0. 6 or 7 points: likely. 0 to 4: unlikely.'},
      {t: 'Platelets are caught', d: '<b>What you see:</b> platelets hang on every string like beads.<br><b>Why the count falls:</b> they are used up in thousands of tiny clots. Nothing is wrong with the bone marrow.<br><b>How it differs from DIC:</b> the clotting factors are not used here, so PT, aPTT and fibrinogen stay <b>normal</b>. In DIC they are abnormal. That one difference points to the right treatment.<br><b>Compare:</b> <table class="cmp"><thead><tr><th>Test</th><th>TTP</th><th>DIC</th><th>HUS</th></tr></thead><tbody><tr><th>Platelets</th><td data-h="TTP">Very low, often below 30,000</td><td data-h="DIC">Low</td><td data-h="HUS">Low</td></tr><tr><th>INR, aPTT</th><td data-h="TTP">Normal</td><td data-h="DIC">Long</td><td data-h="HUS">Normal</td></tr><tr><th>Fibrinogen</th><td data-h="TTP">Normal</td><td data-h="DIC">Low</td><td data-h="HUS">Normal</td></tr><tr><th>Creatinine</th><td data-h="TTP">A little raised</td><td data-h="DIC">Varies</td><td data-h="HUS">Very high</td></tr><tr><th>Typical</th><td data-h="TTP">Confusion</td><td data-h="DIC">Sepsis, injury</td><td data-h="HUS">Child, bloody diarrhea</td></tr></tbody></table>'},
      {t: 'Red cells are torn', d: '<b>What you see:</b> red cells hit the strings and come out as pieces with corners. In the blood film they are called <b>schistocytes</b>. The numbers show few platelets, low hemoglobin and a very high LDH, which spills from broken cells.<br><b>Why it is the clue:</b> low platelets <b>plus</b> torn red cells means something in small vessels is cutting them.<br><b>At the bedside:</b> a low platelet count alone is often harmless. With schistocytes it is an emergency until proven otherwise.<br><b>How many are too many:</b> more than about 1% schistocytes in the film. LDH is often above 1,000 units/L, haptoglobin near zero, and the Coombs test negative.'},
      {t: 'Organs behind the plugs', d: '<b>What you see:</b> the same vessel, now with a rising creatinine and a confused patient.<br><b>Why:</b> brain, kidney and heart are full of tiny vessels. Plugs come and go, so the signs can change within hours: confusion, weakness, a seizure, chest pain.<br><b>Common mistake:</b> waiting for the five textbook signs with fever and kidney failure. Fewer than 1 in 10 patients have all five.<br><b>Look at the heart too:</b> a raised troponin is found in more than half and means a much higher risk of death. Get an EKG and troponin at the start and every day.'},
      {t: 'An emergency by the hour', d: '<b>What you see:</b> nothing has been done yet, and the strings are still full.<br><b>Why speed matters:</b> without treatment about 9 in 10 people die. With it, about 9 in 10 survive.<br><b>What to do:</b> call hematology at once, start <b>plasma exchange</b> the same day, and give steroids. If exchange has to wait, give plasma. Hold platelet transfusions unless there is life-threatening bleeding, because new platelets may only feed the plugs.<br><b>How much plasma:</b> until exchange starts, 10 to 15 mL per kg, or more if the heart allows it.<br><b>Exchange:</b> 1 to 1.5 times the plasma volume, about 3 to 4 liters, every day until platelets are above 150,000 for 2 days.<br><b>A large line is needed.</b> It can be placed without platelets first, by an experienced person with ultrasound.'}
    ],
    tx: {on: 'Plasma exchange and caplacizumab', at: 3, d: '<b>What changes:</b> exchange removes the antibody and brings fresh ADAMTS13 (green). The strings are trimmed again and platelets float free.<br><b>What each part does:</b> steroids and <b>rituximab</b> stop the antibody from being made. <b>Caplacizumab</b> covers the spot where platelets grab the string, so new plugs stop forming at once.<br><b>At the bedside:</b> the platelet count is the guide. It should rise within days. Caplacizumab makes bleeding from nose and gums more likely.<br><b>Doses:</b> prednisone 1 mg per kg a day or methylprednisolone 1,000 mg for 3 days. Caplacizumab 10 mg into a vein before the first exchange, then 10 mg under the skin daily until 30 days after the last one. Rituximab 375 mg per m² weekly, 4 times.<br><b>It can return:</b> in up to half without rituximab. So ADAMTS13 is checked for life, and a fall below 20% is treated before any symptoms.'},
    draw(G) {
      const {ctx} = G, heal = G.tx, big = G.on(1) * (1 - heal), stick = G.on(2) * (1 - heal), cutc = G.on(3) * (1 - heal), T = 84, B = 516; blood(G);
      const S = i => { const x0 = 40 + i * 172, len = G.lerp(74, 330, big), pt = k => [x0 + k * len + Math.sin(G.t * .9 + k * 5 + i) * 7 * k, T + 6 + k * (60 + 230 * big * (.6 + .4 * G.hash(i))) + Math.sin(G.t * 1.2 + k * 7 + i * 2) * 9 * k]; return pt; };
      G.flow(12, 3, (u, i) => [u * 1200 - 100, 165 + G.hash(i * 5) * 290 + Math.sin(u * 6 + i) * 16], .06 * (1 - stick * .45), (x, y, i, u) => {
        if (!(i % 2 === 0 && cutc > .3 && x > 260)) return G.rbc(x, y, 33, i + u * 3);
        ctx.save(); ctx.translate(x, y); ctx.rotate(i + u * 4); // torn pieces: a helmet and a triangle
        for (const [dx, p] of [[-17, [[-20, 6], [-16, -16], [6, -20], [16, -8], [6, -2], [12, 12], [-6, 16]]], [22, [[-10, 12], [2, -14], [14, 10]]]]) { ctx.beginPath(); p.forEach(([a, b], k) => k ? ctx.lineTo(dx + a, b) : ctx.moveTo(dx + a, b)); ctx.closePath(); const g = ctx.createRadialGradient(dx - 4, -5, 2, dx, 0, 24); g.addColorStop(0, '#f0626a'); g.addColorStop(1, '#a0121c'); ctx.fillStyle = g; ctx.lineJoin = 'round'; ctx.strokeStyle = '#6a0a12'; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke(); } ctx.restore(); });
      G.flow(6, 21, (u, i) => [u * 1100 - 50, 150 + G.hash(i) * 300], .05, (x, y) => G.platelet(x, y, 13, 0, 1 - stick * .8));
      ctx.lineCap = 'round'; for (let i = -1; i < 6; i++) { const P = S(i); for (const [w, c] of [[7, '#123c50'], [4, '#8fe0f4']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k <= 20; k++) ctx.lineTo(...P(k / 20)); ctx.stroke(); } if (stick > .03) for (let k = 0; k < 7; k++) { const [x, y] = P(.22 + k * .125); G.platelet(x + G.hash(i * 7 + k) * 10 - 5, y + G.hash(k + i) * 12 - 6, 17, 1, stick); } }
      bigwall(G, T, true, {h: 100}); bigwall(G, B, false, {h: 100});
      const ok = Math.max(1 - G.on(1), heal); if (ok > .05) for (const i of [0, 2, 4]) { const [x, y] = S(i)(1); G.protein(x + 14, y + 8, 27, '#5fd08a', {seed: 4, a: ok}); }
      if (G.step === 0 || heal > .5) { const [x, y] = S(2)(1); G.label(x + 14, y + 12, heal > .5 ? 'ADAMTS13 is back' : 'ADAMTS13 trims the string', 560, 300, {a: Math.max(G.only(0), heal)}); }
      const [ax, ay] = S(1)(.6); G.label(ax, ay, 'Giant untrimmed string', 640, 440, {a: G.only(1) * (1 - heal)}); G.label(ax, ay, 'Platelets stuck on it', 640, 440, {a: G.only(2) * (1 - heal)});
      if (G.on(3) > .4) { const v = G.lerp(0, 1, heal), bad = heal < .5 ? '#ff8a8a' : '#7fe0a0'; G.readout(700, 330, 275, [['Platelets ' + (heal > .5 ? '165,000' : '12,000'), bad], ['Hemoglobin ' + (heal > .5 ? '9.8' : '7.6') + ' g/dL', heal > .5 ? '#ffd166' : bad], ['LDH ' + (heal > .5 ? '230' : '1,450') + ' U/L', bad], ...(G.on(4) > .4 ? [['Creatinine ' + (heal > .5 ? '1.0' : '1.9') + ' mg/dL', bad], [heal > .5 ? 'Alert' : 'Confused', bad]] : [])], 17); }
    }
  });

  S({
    id: 'dic', src: [['Review of DIC in sepsis, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10202753/']], title: 'DIC: clotting everywhere, then bleeding everywhere', lv: 'Tissue', group: 'Clotting',
    kw: /DIC|disseminated intravascular|consumptive|sepsis|fibrinogen|placental abruption|APL/i,
    steps: [
      {t: 'The clotting starts everywhere', d: '<b>What you see:</b> a net of tiny vessels in healthy tissue. Purple dots of <b>tissue factor</b> appear in the blood.<br><b>Why:</b> normally tissue factor stays outside the vessels. Sepsis, major injury, a torn placenta or some leukemias release it straight into the blood, so clotting starts everywhere at once.<br><b>Good to know:</b> DIC (disseminated intravascular coagulation) is never a disease by itself. There is always a cause behind it.<br><b>How common:</b> in about 1 in 3 patients with severe sepsis, and in most patients with APL leukemia.<br><b>Two faces:</b> in sepsis clotting dominates (cold dark toes). In leukemia and after birth bleeding dominates.'},
      {t: 'Tiny clots plug the vessels', d: '<b>What you see:</b> yellow clots of fibrin and platelets sit at the crossings and stop the flow.<br><b>Why organs suffer:</b> the cells behind each plug get no oxygen. Kidneys, lungs, fingers and toes are hit first.<br><b>At the bedside:</b> little urine, cold blue fingertips, or a purple rash that does not fade under pressure.<br><b>Look here every shift:</b> tips of fingers, toes, nose and ears, urine per hour, oxygen need, alertness. Mark the edge of dark skin with a pen. High doses of norepinephrine make it worse.'},
      {t: 'The supplies run out', d: '<b>What you see:</b> the bars for platelets and fibrinogen drop and the PT gets longer.<br><b>Why:</b> liver and marrow cannot make them as fast as they are used.<br><b>How to read it:</b> look at the <b>trend</b>. Fibrinogen rises in infection, so a "normal" 200 mg/dL in sepsis can already be a fall from 600. Repeat the tests every 4 to 6 hours.<br><b>The ISTH score:</b> <table class="cmp"><thead><tr><th>Test</th><th>1 point</th><th>2 points</th><th>3 points</th></tr></thead><tbody><tr><th>Platelets</th><td data-h="1 point">Below 100,000</td><td data-h="2 points">Below 50,000</td><td data-h="3 points"></td></tr><tr><th>D-dimer</th><td data-h="1 point">(none)</td><td data-h="2 points">Raised</td><td data-h="3 points">Strongly raised</td></tr><tr><th>PT longer by</th><td data-h="1 point">3 to 6 seconds</td><td data-h="2 points">More than 6</td><td data-h="3 points"></td></tr><tr><th>Fibrinogen</th><td data-h="1 point">Below 100 mg/dL</td><td data-h="2 points"></td><td data-h="3 points"></td></tr></tbody></table> <b>5 points or more</b> fit DIC. Repeat it every day.'},
      {t: 'Now it bleeds', d: '<b>What you see:</b> the D-dimer bar is high and blood seeps out of the vessels.<br><b>Why clotting and bleeding come together:</b> the body dissolves the many clots, which raises the D-dimer, and has nothing left to close real holes.<br><b>At the bedside:</b> oozing from several places at once (drip sites, gums, the wound, the bladder catheter) is the sign to look for.<br><b>What to avoid while it bleeds:</b> injections into muscle, new lines without ultrasound, rectal thermometers, razors, rubbing old clots off. Press for at least 10 minutes after each needle.'},
      {t: 'Treat the cause first', d: '<b>What you see:</b> the process is still running, because its cause is still there.<br><b>What to do:</b> treat what started it: antibiotics and drainage for sepsis, delivery for a placenta that has come loose, ATRA at once for the leukemia APL.<br><b>When to replace:</b> treat the bleeding patient, not the number. If the patient bleeds, aim for platelets above 50,000 and fibrinogen above 150 mg/dL, and give plasma for a long PT.<br><b>Good to know:</b> without bleeding most people get low-dose heparin, because clots are a danger too.<br><b>How much to give:</b> <table class="cmp"><thead><tr><th>Product</th><th>When</th><th>Dose</th></tr></thead><tbody><tr><th>Platelets</th><td data-h="When">Below 50,000 with bleeding, below 10,000 to 20,000 without</td><td data-h="Dose">1 unit</td></tr><tr><th>Cryoprecipitate</th><td data-h="When">Fibrinogen below 150</td><td data-h="Dose">10 units</td></tr><tr><th>Plasma</th><td data-h="When">INR above 1.5 to 1.8 with bleeding</td><td data-h="Dose">10 to 15 mL per kg</td></tr></tbody></table> <b>No tranexamic acid</b> as a routine: it can lock the small clots in place. Exceptions are bleeding after injury and birth.'}
    ],
    tx: {on: 'Treat the cause and replace', at: 3, d: '<b>What changes:</b> no new tissue factor arrives, so the tiny clots stop forming. Liver and marrow catch up and the bars move back to normal.<br><b>In which order:</b> fibrinogen and platelets recover over 1 to 3 days. The D-dimer stays high the longest.<br><b>Common mistake:</b> giving only blood products. As long as the cause runs, they are used up as fast as you give them.<br><b>How to see that it is working:</b> fibrinogen stops falling first, then platelets rise by 10,000 or more a day, then the PT shortens.<br><b>How dangerous:</b> in sepsis DIC about doubles the risk of death. It is a sign of how sick the patient is.'},
    draw(G) {
      G.bg('#140a0a', '#05090d');
      const ctx = G.ctx, heal = G.tx;
      // capillary network
      const nodes = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) nodes.push([110 + i * 130, 110 + j * 110 + (i % 2) * 24]);
      G.tissue(0, 0, 1000, 600, G.mix('#8a4a4c', '#5a4a5a', G.on(1) * (1 - heal) * .8), 7, 260);
      { const L = [], T = []; nodes.forEach(([x, y], i) => { const w = k => (G.hash(i * 7 + k) - .5) * 46; if (i + 4 < nodes.length) { const q = nodes[i + 4]; L.push([[[x, y], [(x * 2 + q[0]) / 3, (y * 2 + q[1]) / 3 + w(1)], [(x + 2 * q[0]) / 3, (y + 2 * q[1]) / 3 + w(2)], q], 14]); } if ((i + 1) % 4) { const q = nodes[i + 1]; L.push([[[x, y], [x + w(3), (y * 2 + q[1]) / 3], [q[0] + w(4), (y + 2 * q[1]) / 3], q], 12]); } }); for (let j = 0; j < 4; j++) { L.push([[[-20, nodes[j][1] - 10], [60, nodes[j][1] + 8], nodes[j]], 14]); const q = nodes[24 + j]; L.push([[q, [950, q[1] - 8], [1020, q[1] + 6]], 14]); } G.tree(L, {wall: '#cf7a78', lum: '#5a0c16', cap: 'round'}); G.flow(64, 3, (u, i) => { const e = L[Math.floor(G.hash(i) * L.length)][0]; return G.along(e, G.on(1) * (1 - heal) > .4 && i % 3 ? u * .35 : u); }, .12, (x, y, i) => G.rbc(x, y, 9, i)); }
      // tissue factor storm
      if (G.on(0) > .05) G.swarm(Math.round(26 * G.on(0) * (1 - heal * .85)), 2, 70, 80, 860, 420,
        (x, y) => G.protein(x, y, 9, '#c9a8e8', {seed: 2, a: G.on(0) * (1 - heal * .85)}));
      if (G.only(0) > .1) G.label(500, 60, 'tissue factor everywhere at once', 500, 50, {a: G.only(0), col: '#c9a8e8'});
      // microthrombi at the nodes
      const clot = G.on(1) * (1 - heal * .8);
      nodes.forEach(([x, y], i) => {
        if (G.hash(i) > .62) return;
        if (clot > .05) { G.clot(x, y, 34, 20, clot, i + 2); G.platelet(x - 9, y + 3, 7, .7, clot); G.platelet(x + 10, y - 4, 6, .7, clot); }
      });
      if (G.only(1) > .1) G.label(nodes[9][0], nodes[9][1], 'microthrombi plug the capillaries', 320, 520, {a: G.only(1)});
      // consumption bars
      if (G.on(2) > .05) {
        const d = G.on(2) * (1 - heal);
        ctx.fillStyle = 'rgba(6,10,16,.82)'; ctx.beginPath(); ctx.roundRect(24, 416, 380, 176, 10); ctx.fill();
        G.bar(46, 436, 44, 90, G.lerp(.8, .14, d), '#ffd166', 'platelets');
        G.bar(142, 436, 44, 90, G.lerp(.8, .12, d), '#9ae6b4', 'fibrinogen');
        G.bar(238, 436, 44, 90, G.lerp(.25, .85, d), '#ff8a8a', 'PT');
        G.bar(334, 436, 44, 90, G.lerp(.1, .95, G.on(3) * (1 - heal * .6)), '#c9a8e8', 'D-dimer');
      }
      // oozing
      if (G.on(3) > .2 && heal < .5) {
        G.flow(12, 21, u => [700 + G.hash(u * 30) * 220, 420 + u * 150], .45, (x, y, i, u) => G.dot(x, y, 6 - u * 2, '#c01824', 0, G.on(3) * (1 - heal) * (1 - u)));
        G.label(810, 440, 'oozing from every needle site', 760, 540, {a: G.on(3) * (1 - heal), col: '#ffb4b4'});
      }
      if (heal > .3) G.text(500, 48, 'Trigger controlled \u00b7 consumption slowing \u00b7 fibrinogen climbing', {fs: 16, col: '#7fe0a0', a: heal});
    }
  });

  S({
    id: 'haemolysis', src: [['International consensus on immune hemolysis, 2020', 'https://pubmed.ncbi.nlm.nih.gov/31839434/']], title: 'Where red cells die, and what the labs show', lv: 'Cell', group: 'Red cells',
    kw: /hemolysis|hemolysis|haptoglobin|LDH|bilirubin|Coombs|AIHA|spherocyt|reticulocyt|jaundice/i,
    steps: [
      {t: 'A red cell lives 120 days', d: '<b>What you see:</b> on the right, young red cells in a vessel. On the left, an old one is swallowed by a <b>macrophage</b>, a cleaning cell in the spleen.<br><b>Why they wear out:</b> a red cell has no nucleus and cannot repair itself. It gets stiff and no longer fits through the narrow gaps of the spleen.<br><b>Good to know:</b> about 1% of all red cells are replaced every day. <b>Hemolysis</b> means that they die faster than that.<br><b>Three signs of old age in a red cell:</b> it gets smaller, stiffer and carries markers that the macrophage recognizes. A person without a spleen has many red cells with small dark dots (Howell-Jolly bodies) and needs vaccines against pneumococcus, meningococcus and Haemophilus.'},
      {t: 'Broken down in the spleen', d: '<b>What you see:</b> the red cell is now covered with blue dots, which are antibodies. The macrophage recognizes them and eats the cell.<br><b>What follows:</b> this happens inside the macrophage, so little hemoglobin gets into the blood. Its waste product, <b>bilirubin</b>, rises, and the skin turns yellow.<br><b>At the bedside:</b> a large spleen and small round red cells (spherocytes) fit. Causes are antibodies, inherited cell shapes and sickle cells.<br><b>Bilirubin rises little:</b> usually to 2 to 5 mg/dL (normal below 1.2). Above 5 think of a liver or bile duct problem as well.<br><b>Warm or cold?</b> Warm antibodies (IgG) act at 98.6 °F in the spleen. Cold ones (IgM) act in fingers and ears, often after Mycoplasma or with a lymphoma, and steroids hardly help. Keep these patients warm.'},
      {t: 'Broken in the blood', d: '<b>What you see:</b> red cells burst inside the vessel and free hemoglobin floats in the plasma.<br><b>What follows:</b> a protein called <b>haptoglobin</b> picks it up and is used up doing so. That is why its level falls to almost nothing. What is left over passes the kidney and turns the urine dark.<br><b>At the bedside:</b> think of the wrong unit of blood, G6PD deficiency, a leaking mechanical valve and TTP. Free hemoglobin harms the kidney, so watch the urine.<br><b>Color of urine:</b> red to cola. The strip is positive for blood, and under the microscope there are no red cells. The same is seen with muscle breakdown. Look at the plasma: <b>pink</b> is hemoglobin, <b>clear</b> is myoglobin.'},
      {t: 'The marrow answers', d: '<b>What you see:</b> larger, bluish young cells stream in: <b>reticulocytes</b>.<br><b>Why:</b> the kidney senses too little oxygen and sends erythropoietin. The marrow then releases cells early, within 3 to 5 days.<br><b>At the bedside:</b> a high reticulocyte count tells you that the marrow works and cells are being lost or destroyed. A low one means that the marrow itself needs help: iron, vitamin B12, folate or a marrow test.<br><b>How to read the count:</b> normal is 0.5 to 2%, or 25,000 to 100,000 per microliter. In anemia correct it: percent times hematocrit divided by 45. Example: 9% at a hematocrit of 23 is 4.6%. Above 2 to 3% means that the marrow answers.'},
      {t: 'Reading the panel', d: '<b>What you see:</b> three bars: LDH high, haptoglobin close to zero, bilirubin high.<br><b>Why these three:</b> LDH leaks from broken cells, haptoglobin is used up and bilirubin is the waste. Together with many reticulocytes they prove hemolysis.<br><b>The next step:</b> the <b>direct antiglobulin test</b> (Coombs) asks whether antibodies sit on the red cells. Positive: an immune cause. Negative: look at the blood film, the heart valves, the enzymes and the drug list.<br><b>Typical values:</b> <table class="cmp"><thead><tr><th>Test</th><th>Normal</th><th>Hemolysis</th></tr></thead><tbody><tr><th>LDH</th><td data-h="Normal">140 to 280 units/L</td><td data-h="Hemolysis">Often 300 to 1,000 or more</td></tr><tr><th>Haptoglobin</th><td data-h="Normal">30 to 200 mg/dL</td><td data-h="Hemolysis">Below 25</td></tr><tr><th>Bilirubin, unconjugated</th><td data-h="Normal">Below 1.0 mg/dL</td><td data-h="Hemolysis">2 to 5</td></tr><tr><th>Reticulocytes</th><td data-h="Normal">0.5 to 2%</td><td data-h="Hemolysis">Above 3%</td></tr></tbody></table> <b>A trap:</b> haptoglobin is also low in cirrhosis and high in inflammation.'}
    ],
    tx: {on: 'Steroids for warm antibodies', at: 4, d: '<b>What changes:</b> prednisone makes the macrophage less hungry for coated cells and, more slowly, lowers the antibodies. More cells survive.<br><b>How fast:</b> hemoglobin starts to rise after about a week. LDH and bilirubin fall first.<br><b>At the bedside:</b> add folic acid, because the marrow is working at full speed. If hemoglobin is dangerously low, transfuse even when no unit matches perfectly, slowly and under observation. Rituximab is added early or when steroids fail.<br><b>Doses:</b> prednisone 1 to 1.5 mg per kg a day. When hemoglobin is above 10, lower it slowly over 3 to 6 months. Folic acid 1 mg a day.<br><b>About 8 of 10 respond</b> within 3 weeks, but only a third stay well without further drugs.<br><b>Clots are a real danger:</b> most patients in the hospital need heparin prevention although they are anemic.'},
    draw(G) {
      G.bg('#0f1016', '#05090d');
      const ctx = G.ctx;
      // left: spleen; right: vessel
      const sx = 250, sy = 300, SP = G.on(0), AB = G.on(1);
      if (SP > .05) {
        G.glow(sx, sy, 190, '#7a2f3f', .35 * SP);
        G.art('spleen', 105, 110, 150, {a: SP}); ctx.save(); ctx.globalAlpha *= SP; ctx.strokeStyle = 'rgba(240,180,192,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(130, 150); ctx.lineTo(170, 215); ctx.stroke(); ctx.beginPath(); ctx.arc(sx, sy, 178, 0, G.TAU); ctx.save(); ctx.clip(); G.tissue(sx - 180, sy - 180, 360, 360, '#8a2c3a', 4, 90); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 90 + (i * 37) % 88; G.rbc(sx + Math.cos(a) * q, sy + Math.sin(a) * q, 13, i, '#9a202c', .75); } ctx.restore(); ctx.strokeStyle = '#e0a0ac'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); G.cell(sx - 18, sy + 6, 118, 96, {fill: '#c8b4d8', edge: '#7a5a9a', nr: .3, nx: -.45, ny: .1, seed: 4, wob: .06, alpha: SP}); for (let i = 0; i < 3; i++) { G.dot(sx - 10 + i * 24, sy + 50 - i * 9, 14, '#8a5a9a', 0, .7 * SP); G.rbc(sx - 10 + i * 24, sy + 50 - i * 9, 8, i, '#a02832', .8 * SP); }
        G.text(105, 30, 'spleen', {fs: 17, col: '#f0b4c0', a: SP});
        G.text(sx, sy + 200, 'macrophage in the spleen', {fs: 14, col: '#e8d8f4', a: SP});
        // antibody-coated cell being eaten
        const eat = (Math.sin(G.t * .9) * .5 + .5);
        const cx = sx + 148 - eat * 110, cy = sy - 10;
        G.rbc(cx, cy, 18 * (1 - eat * .55), 0, G.mix('#8a1a2c', '#c8242c', AB), SP * (1 - G.tx * .7));
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; G.dot(cx + Math.cos(a) * 20, cy + Math.sin(a) * 15, 4, '#7fd6e8', 5, AB * (1 - G.tx * .6)); }
        G.label(cx, cy, 'Old, stiff red cell', 420, 120, {a: G.only(0)}); G.label(cx, cy - 26, 'antibody-coated red cell', 420, 120, {a: G.only(1)});
        if (G.tx > .3) blocked(G, sx + 50, sy + 40, G.tx, 'steroids blunt the macrophage');
      }
      const vy = 300, vr = 70;
      ctx.save(); ctx.globalAlpha = .95;
      G.tube(470, 1010, vy, vr, {wall: '#b8545a', lum: '#4a0e18', wt: 24});
      ctx.restore();
      G.flow(8, 6, u => [490 + u * 520, vy + Math.sin(u * 8) * vr * .5], .09, (x, y, i) => {
        const pop = G.on(2) > .3 && i % 4 === 0;
        if (!pop) return G.rbc(x, y, 15, i, '#c8242c');
        const ph = (G.t * .6 + i * .3) % 1;
        if (ph < .5) G.rbc(x, y, 15 * (1 - ph), i, '#c8242c', 1 - ph);
        else G.glow(x, y, 40, '#ff6a6a', .5 * (1 - ph));
      });
      if (G.on(2) > .1) {
        G.swarm(14, 8, 580, vy - 40, 400, 90, (x, y) => G.hemo(x, y, 9, 4, G.on(2) * .95));
        G.label(780, vy - 50, 'free hemoglobin in plasma', 790, 110, {a: G.only(2)});
        G.text(735, vy + vr + 56, 'Haptoglobin is used up', {fs: 16, col: '#cfe3ee', a: G.only(2)});
      }
      // marrow answer: reticulocytes
      if (G.on(3) > .05) {
        G.flow(7, 13, u => [40 + u * 520, 520 - Math.sin(u * 3.1) * 40], .12, (x, y, i) => {
          G.rbc(x, y, 17, i, '#b0506a', G.on(3));
          G.dot(x - 4, y - 3, 4, '#7fa8e8', 4, G.on(3) * .8);
        });
        G.label(300, 520, 'Young cells from the marrow', 300, 560, {a: G.only(3)});
      }
      if (G.on(4) > .1) {
        const h = G.tx;
        G.bar(880, 380, 34, 140, G.lerp(.92, .4, h), '#ff8a8a', 'LDH');
        G.bar(922, 380, 34, 140, G.lerp(.05, .5, h), '#7fd6e8', 'hapto');
        G.bar(964, 380, 34, 140, G.lerp(.8, .35, h), '#ffd166', 'bili');
        
      }
    }
  });
})();

// ---- acid-base, electrolytes and oxygen -----------------------------------
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const {chip, blocked, vessel, cells, lay, steps, bigwall, blood} = window.BSCN, TAU = Math.PI * 2;

  S({
    id: 'buffer', src: [['French guideline on acid blood, 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6695455/'], ['US and European consensus on diabetic emergencies, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/'], ['BICAR-ICU trial: bicarbonate in severe acidosis, 2018', 'https://pubmed.ncbi.nlm.nih.gov/29910040/']], title: 'Acid arrives: buffering, then the lungs', lv: 'Cell', group: 'Acid-base',
    kw: /acidosis|alkalosis|bicarbonate|pH|buffer|Winters|compensation|CO2|lactate|ketoacid|DKA/i,
    steps: [
      {t: 'The buffer stands ready', d: '<b>What you see:</b> one line of molecules: acid (H⁺) and <b>bicarbonate</b> on the left, carbonic acid in the middle, water and <b>carbon dioxide</b> on the right. Bicarbonate is 24 and the pH 7.40.<br><b>Why it matters:</b> the line can run both ways. The pH depends on the balance between bicarbonate, which the kidneys control, and carbon dioxide, which the lungs control.<br><b>Good to know:</b> pH runs the "wrong" way. More acid means a lower number. Normal is 7.35 to 7.45.<br><b>Normal values of an arterial blood gas:</b> <table class="cmp"><thead><tr><th>Value</th><th>Normal</th></tr></thead><tbody><tr><th>pH</th><td data-h="Normal">7.35 to 7.45</td></tr><tr><th>PaCO₂</th><td data-h="Normal">35 to 45 mmHg</td></tr><tr><th>Bicarbonate</th><td data-h="Normal">22 to 26 mEq/L</td></tr><tr><th>PaO₂</th><td data-h="Normal">80 to 100 mmHg</td></tr><tr><th>Lactate</th><td data-h="Normal">0.5 to 2 mmol/L</td></tr></tbody></table> A change of 0.1 is not small: from 7.4 to 7.1 the amount of acid doubles.'},
      {t: 'Acid arrives', d: '<b>What you see:</b> red dots of acid enter the blood. The pH has not changed yet.<br><b>Where it comes from:</b> ketones when insulin is missing, lactate when tissue gets too little oxygen, or acid that failing kidneys can no longer remove. Some poisons do it too.<br><b>Why the body cares:</b> enzymes, heart muscle and the drugs that raise blood pressure all work worse in acid blood.<br><b>How much a body makes each day:</b> about 1 mEq per kg from protein, which the kidneys remove. In diabetic ketoacidosis it can be 10 times as much or more.<br><b>What happens below 7.2:</b> vessels react less to norepinephrine, the heart pumps weaker, and rhythm problems appear.'},
      {t: 'Bicarbonate takes the hit', d: '<b>What you see:</b> the green bar falls from 24 to 8 and the pH drops to 7.12.<br><b>Why:</b> each bit of acid is caught by one bicarbonate and turned into carbon dioxide and water. The buffer is used up.<br><b>How to read it:</b> a low bicarbonate with a low pH means <b>metabolic acidosis</b>. The number tells you how much acid came in, not which acid.<br><b>Metabolic or respiratory?</b> <table class="cmp"><thead><tr><th>Problem</th><th>pH</th><th>Bicarbonate</th><th>CO₂</th></tr></thead><tbody><tr><th>Metabolic acidosis</th><td data-h="pH">Low</td><td data-h="Bicarbonate">Low</td><td data-h="CO₂">Low (answer)</td></tr><tr><th>Respiratory acidosis</th><td data-h="pH">Low</td><td data-h="Bicarbonate">High (answer)</td><td data-h="CO₂">High</td></tr><tr><th>Metabolic alkalosis</th><td data-h="pH">High</td><td data-h="Bicarbonate">High</td><td data-h="CO₂">High (answer)</td></tr><tr><th>Respiratory alkalosis</th><td data-h="pH">High</td><td data-h="Bicarbonate">Low (answer)</td><td data-h="CO₂">Low</td></tr></tbody></table>'},
      {t: 'The lungs blow it off', d: '<b>What you see:</b> the lungs breathe deep and fast, carbon dioxide leaves, and the pH rises to 7.21.<br><b>Why it helps:</b> removing carbon dioxide pulls the whole line to the right, so more acid is cleared. This starts within minutes and is complete after 12 to 24 hours.<br><b>At the bedside:</b> deep, sighing breathing without any lung problem is a sign of acid blood (<b>Kussmaul breathing</b>). If such a patient needs a breathing machine, set a high rate. A normal rate can stop the heart.<br><b>What it costs:</b> the patient breathes 20 to 30 liters a minute instead of 6. If you set a ventilator to 14 breaths of 450 mL (6.3 liters), the CO₂ climbs from 20 to over 60 within minutes, and the pH can fall below 6.9. Start with a rate of 28 to 35 and check the gas after 15 minutes.'},
      {t: 'Are the lungs doing enough?', d: '<b>What you see:</b> the rule at the top: expected carbon dioxide = 1.5 × bicarbonate + 8, give or take 2. Here 1.5 × 8 + 8 = <b>20 mmHg</b>.<br><b>How to use it:</b> compare with the blood gas. About 20: the lungs answer as they should. Clearly higher, for example 32: the patient is getting tired or cannot breathe enough. That is an emergency even though 32 looks "low". Clearly lower: something else drives the breathing too, such as sepsis, pain or aspirin poisoning.<br><b>The rules for the other direction:</b> <table class="cmp"><thead><tr><th>Problem</th><th>Expected change</th></tr></thead><tbody><tr><th>CO₂ up by 10, acute</th><td data-h="Expected change">Bicarbonate up by 1</td></tr><tr><th>CO₂ up by 10, for days</th><td data-h="Expected change">Bicarbonate up by 4</td></tr><tr><th>CO₂ down by 10, acute</th><td data-h="Expected change">Bicarbonate down by 2</td></tr><tr><th>CO₂ down by 10, for days</th><td data-h="Expected change">Bicarbonate down by 4 to 5</td></tr></tbody></table> If the value does not fit, there is a second problem.'},
      {t: 'The kidney finishes the job', d: '<b>What you see:</b> the kidney now sends acid out and gives bicarbonate back.<br><b>Why it is slow:</b> it has to build ammonia to carry the acid into the urine. That takes 2 to 5 days to reach full strength.<br><b>Good to know:</b> lungs buy time. Only the kidney removes this acid for good, while liver and muscle can burn off ketones and lactate once the cause is treated.<br><b>The opposite in vomiting:</b> acid is lost, bicarbonate climbs, and the kidney cannot get rid of it as long as chloride and volume are missing. Normal saline with potassium cures it. Urine chloride below 20 mEq/L shows that it will work.'}
    ],
    tx: {on: 'Fix the cause', at: 2, d: '<b>What changes:</b> the acid stops coming, the green bar climbs and the breathing calms down.<br><b>What that means in practice:</b> insulin and fluid for ketones, oxygen and circulation for lactate, dialysis for kidney failure or some poisons.<br><b>About bicarbonate from a bottle:</b> it turns into carbon dioxide, which the lungs must remove, and it lowers potassium and calcium. It is kept for a pH below 7.0 in diabetic ketoacidosis, for 7.2 or less when the kidneys fail too, or for bicarbonate that was lost.<br><b>How much bicarbonate, if at all:</b> 100 to 150 mEq over 30 minutes to 2 hours, not as a push except in arrest with high potassium or tricyclic poisoning.<br><b>What the trial showed:</b> in shock with a pH of 7.20 or less, bicarbonate helped patients whose kidneys were failing, not the others (BICAR-ICU).<br><b>Watch:</b> CO₂ (enough breathing?), potassium, ionized calcium, sodium.'},
    draw(G) {
      G.inblood({a: .26});
      const ctx = G.ctx, heal = G.tx, load = G.on(1) * (1 - heal * .9);
      // equation row
      const y = 210;
      chip(G, 150, y, 'H\u207a', {a: Math.max(.35, load), col: '#7a2f3f', edge: '#ff9aa6', glow: G.step === 1 && heal < .4});
      G.text(228, y, '+', {fs: 22});
      chip(G, 320, y, 'HCO\u2083\u207b', {a: 1, col: '#2f6f55', edge: '#9ae6b4'});
      G.text(400, y, '\u21cc', {fs: 24});
      chip(G, 490, y, 'H\u2082CO\u2083', {a: Math.max(.3, G.on(2)), col: '#4a4a6a', edge: '#b0b0e8'});
      G.text(570, y, '\u21cc', {fs: 24});
      chip(G, 660, y, 'H\u2082O', {a: Math.max(.3, G.on(2)), col: '#2f5f7a', edge: '#8fd4e8'});
      G.text(726, y, '+', {fs: 22});
      chip(G, 810, y, 'CO\u2082', {a: Math.max(.35, G.on(2)), col: '#6b3f8a', edge: '#c9a8e8', glow: G.step === 3});
      // acid raining in
      if (load > .05) G.flow(14, 4, u => [60 + G.hash(u * 50) * 220, 40 + u * 150], .35,
        (x, yy, i, u) => G.atoms(x, yy, 15, 'H', load * (1 - u * .3)));
      if (G.only(1) > .1) G.label(150, 90, 'ketoacids, lactate, retained acid', 300, 60, {a: G.only(1)});
      // bicarbonate tank draining
      const hco3 = G.lerp(24, 8, G.on(2) * (1 - heal));
      G.bar(80, 300, 70, 220, hco3 / 30, '#9ae6b4', '');
      G.text(115, 548, 'HCO\u2083\u207b ' + hco3.toFixed(0) + ' mEq/L', {fs: 15, col: '#9ae6b4'});
      if (G.on(2) > .2) G.label(115, 300, 'bicarbonate is spent soaking up acid', 330, 330, {a: G.only(2)});
      // lungs
      const br = G.on(3), rate = 1 + br * 1.6;
      const lx = 700, ly = 410, sw = .5 + .5 * Math.sin(G.t * TAUr(rate));
      function TAUr(f) { return f * 2.2; }
      G.art('lungs', lx, ly, 172 * (1 + .07 * sw * (.3 + br)), {a: .55 + .45 * br});
      G.text(lx, ly + 108, br > .3 ? 'Kussmaul breathing: deep and sighing' : 'quiet breathing', {fs: 15, col: '#f0b4c0', a: .6 + br * .4});
      if (br > .05) G.flow(9, 17, (u, i) => [lx + 10 + (G.hash(i) - .5) * 60 * u, ly - 90 - u * 90], .5,
        (x, yy, i, u) => G.atoms(x, yy, 9, 'CO2', br * (1 - u), i));
      // pH dial
      const pH = G.lerp(7.40, 7.12, G.on(2) * (1 - heal)) + G.on(3) * .09 * (1 - heal);
      const ok = pH > 7.34;
      G.text(500, 560, 'pH ' + pH.toFixed(2) + (ok ? ' \u00b7 held near normal' : ' \u00b7 acidemic'), {fs: 20, col: ok ? '#7fe0a0' : '#ff8a8a'});
      if (G.on(4) > .1) {
        const exp = 1.5 * hco3 + 8;
        G.text(500, 110, 'expected PaCO\u2082 \u2248 1.5 \u00d7 ' + hco3.toFixed(0) + ' + 8 = ' + exp.toFixed(0) + ' \u00b1 2 mmHg', {fs: 17, col: '#ffd166', a: G.on(4)});
        G.text(500, 138, 'higher means the patient is tiring \u00b7 lower means a second, respiratory alkalosis', {fs: 14, col: '#cfe3ee', a: G.on(4)});
      }
      if (G.on(5) > .1) { G.kidcut(258, 415, .3, {pipes: false});
        chip(G, 262, 492, 'kidney: NH\u2084\u207a out, HCO\u2083\u207b back', {a: G.on(5), col: '#2f5f7a', edge: '#8fd4e8'});
        G.text(170, 514, 'days, not minutes', {fs: 13, al: 'left', box: [164, 498, 420, 530], col: '#8fd4e8', a: G.on(5)});
      }
      if (heal > .3) G.text(500, 44, 'Cause treated \u00b7 ketones burned back to bicarbonate \u00b7 gap closing', {fs: 16, col: '#7fe0a0', a: heal});
    }
  });

  S({
    id: 'gap', src: [['French guideline on acid blood, 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6695455/']], title: 'The anion gap: what is taking bicarbonate\u2019s place', lv: 'Cell', group: 'Acid-base',
    kw: /anion gap|delta ratio|NAGMA|normal anion gap|RTA|diarrhea|diarrhea|unmeasured|albumin correct/i,
    steps: [
      {t: 'Plus and minus are always equal', d: '<b>What you see:</b> the red column is sodium (140, positive). The blue and green column is chloride (100) and bicarbonate (24), both negative. The small white block is what is missing: 16.<br><b>Why there is a gap:</b> blood always holds as many positive as negative charges. The lab simply does not measure all the negative ones. The rest is mostly the protein <b>albumin</b>.<br><b>How to work it out:</b> sodium − chloride − bicarbonate. Normal is about 8 to 12, up to 16 in some labs. Use the range of your own lab.<br><b>Try it with your own patient:</b> sodium 138, chloride 102, bicarbonate 25: the gap is 11. Do not add potassium unless your lab\'s range includes it.'},
      {t: 'An acid takes the place', d: '<b>What you see:</b> bicarbonate has fallen from 24 to 10 and the yellow block has grown from 16 to 30.<br><b>Why:</b> the acid used up bicarbonate and left its own negative partner behind, for example lactate or a ketone. The lab does not count that partner, so the gap grows.<br><b>At the bedside:</b> a wide gap means that an acid has been <b>added</b>. Check lactate, ketones and kidney function first. If these do not explain it, think of methanol, ethylene glycol and aspirin.<br><b>The list by letters (GOLD MARK):</b> <table class="cmp"><thead><tr><th>Letter</th><th>Acid from</th></tr></thead><tbody><tr><th>G</th><td data-h="Acid from">Glycols (antifreeze)</td></tr><tr><th>O</th><td data-h="Acid from">Oxoproline: long use of acetaminophen, poor food</td></tr><tr><th>L</th><td data-h="Acid from">Lactate</td></tr><tr><th>D</th><td data-h="Acid from">D-lactate: short bowel</td></tr><tr><th>M</th><td data-h="Acid from">Methanol</td></tr><tr><th>A</th><td data-h="Acid from">Aspirin</td></tr><tr><th>R</th><td data-h="Acid from">Renal failure</td></tr><tr><th>K</th><td data-h="Acid from">Ketones: diabetes, alcohol, fasting</td></tr></tbody></table> <b>Lactate above 4 with low blood pressure</b> means shock. With normal pressure think of metformin, a seizure, dead bowel or the liver.'},
      {t: 'Or chloride takes the place', d: '<b>What you see:</b> bicarbonate is again 10, but now chloride has risen to 114. The gap is still 16.<br><b>Why:</b> here bicarbonate was <b>lost</b>, and the body kept chloride to replace it.<br><b>At the bedside:</b> the usual causes are diarrhea, large amounts of normal saline and kidneys that waste bicarbonate (renal tubular acidosis). Balanced fluids such as lactated Ringer\'s contain less chloride.<br><b>Kidney or bowel?</b> Urine gap = sodium + potassium − chloride. <b>Negative:</b> the kidney removes acid, so the bowel is losing bicarbonate. <b>Positive:</b> the kidney is the cause.<br><b>How much saline does it:</b> 2 to 3 liters of normal saline raise chloride by about 3 to 8 mEq/L. It has 154, plasma about 100.'},
      {t: 'Correct for low albumin', d: '<b>What you see:</b> a tag shows albumin of only 2 g/dL.<br><b>Why it matters:</b> albumin makes up most of the normal gap. Sick people often have little, so their gap looks smaller than it is.<br><b>How to correct:</b> add 2.5 for every 1 g/dL below 4. With an albumin of 2 you add 5, so a measured gap of 12 is really <b>17</b>.<br><b>Common mistake:</b> calling the gap normal in a very sick patient without looking at albumin.<br><b>Why this matters so much in intensive care:</b> the average albumin there is about 2.5 g/dL. More than half of the wide gaps are missed without the correction.<br><b>A very low or negative gap</b> is usually a lab error, or it means myeloma, lithium or bromide.'},
      {t: 'Is there a second problem?', d: '<b>What you see:</b> the question for the last step: do both changes match?<br><b>How to check:</b> divide the rise of the gap by the fall of bicarbonate. In the second step the gap rose by 14 and bicarbonate fell by 14, so the ratio is <b>1</b>. That is a pure wide-gap acidosis.<br><b>What other results mean:</b> well below 1: bicarbonate is also being lost, for example diarrhea on top. Above 2: bicarbonate was high before, often from vomiting or water tablets.<br><b>How to read the ratio:</b> <table class="cmp"><thead><tr><th>Ratio</th><th>Meaning</th></tr></thead><tbody><tr><th>Below 0.4</th><td data-h="Meaning">Only a loss of bicarbonate</td></tr><tr><th>0.4 to 0.8</th><td data-h="Meaning">Both: wide gap and loss, or kidney failure</td></tr><tr><th>0.8 to 2</th><td data-h="Meaning">Pure wide gap. Ketoacidosis about 1, lactate about 1.6</td></tr><tr><th>Above 2</th><td data-h="Meaning">Bicarbonate was high before</td></tr></tbody></table> <b>Use the corrected gap.</b> Always start from a normal gap of about 12 and a bicarbonate of 24.'}
    ],
    draw(G) {
      G.inblood({a: .22});
      const ctx = G.ctx;
      const base = 420, scale = 2.4;
      const wide = G.on(1), hyper = G.on(2) * (1 - G.on(1) * 0);
      const mode = G.step >= 2 ? 'cl' : G.step >= 1 ? 'gap' : 'norm';
      const na = 140;
      const hco3 = mode === 'norm' ? 24 : 10;
      const cl = mode === 'cl' ? 114 : 100;
      const gap = na - cl - hco3;
      // stacked columns
      function col(x, label, segs) {
        let y = base;
        for (const [v, c, t] of segs) {
          const h = v * scale;
          ctx.save(); ctx.beginPath(); ctx.rect(x, y - h, 120, h); ctx.clip(); ctx.fillStyle = G.mix(c, '#0a1420', .62); ctx.fillRect(x, y - h, 120, h); for (let j = 0, k = 0; j * 13 < h + 14; j++) for (let i = 0; i < 9; i++, k++) { const X = x + 7 + i * 13.3 + (j % 2) * 6 + Math.sin(G.t * 1.3 + k) * 1.4, Y = y - 7 - j * 13 + Math.cos(G.t * 1.1 + k * 2) * 1.4, r = t === 'gap' ? 8.6 : t === 'Cl' ? 7.4 : 6.6, g = ctx.createRadialGradient(X - 2.4, Y - 3, .5, X, Y, r); g.addColorStop(0, G.mix(c, '#ffffff', .7)); g.addColorStop(.6, c); g.addColorStop(1, G.mix(c, '#000000', .5)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, G.TAU); ctx.fill(); } ctx.restore(); ctx.strokeStyle = 'rgba(230,244,252,.7)'; ctx.lineWidth = 2; ctx.strokeRect(x, y - h, 120, h); if (h > 18) { ctx.fillStyle = 'rgba(240,248,252,.88)'; ctx.beginPath(); ctx.roundRect(x + 14, y - h / 2 - 12, 92, 24, 8); ctx.fill(); }
          if (h > 18) G.text(x + 60, y - h / 2, t + ' ' + v.toFixed(0), {fs: 14, col: '#06121a', w: 700});
          y -= h;
        }
        G.text(x + 60, base + 22, label, {fs: 15, col: '#cfe3ee'});
      }
      col(260, 'cations', [[na, '#f0a0b0', 'Na']]);
      col(460, 'anions measured', [[cl, '#8fd4e8', 'Cl'], [hco3, '#9ae6b4', 'HCO\u2083']]);
      col(660, 'the gap', [[gap, mode === 'gap' ? '#ffd166' : '#b8c4cc', 'gap']]);
      G.text(720, base - gap * scale - 24, 'unmeasured anions', {fs: 14, col: '#ffd166'});
      // falling acid
      if (G.step === 1) G.flow(10, 3, u => [700 + G.hash(u * 30) * 120, 60 + u * 180], .4, (x, y, i, u) => G.ion(x, y, 'A', '#ffd166', 9, 1 - u));
      if (G.step === 2) G.flow(10, 5, u => [500 + G.hash(u * 30) * 120, 60 + u * 180], .4, (x, y, i, u) => G.ion(x, y, 'Cl', '#8fd4e8', 10, 1 - u));
      G.text(500, 70, 'Na ' + na + ' \u2212 Cl ' + cl + ' \u2212 HCO\u2083 ' + hco3 + '  =  gap ' + gap, {fs: 22, col: '#e8f6fa'});
      G.text(500, 520, mode === 'gap' ? 'wide gap: an acid came in and left its anion behind' :
        mode === 'cl' ? 'normal gap: bicarbonate was lost and chloride filled the space' : 'normal: the gap is mostly albumin', {fs: 16, col: mode === 'gap' ? '#ffd166' : '#cfe3ee'});
      if (G.on(3) > .1) {
        chip(G, 160, 520, 'albumin 2 g/dL', {a: G.on(3), col: '#4a4a6a', edge: '#b0b0e8'});
        G.text(430, 520, '\u2192 add 2.5 per 1 g/dL below 4: a gap of 12 is really 17', {fs: 16, col: '#ffd166', a: G.on(3), al: 'left'});
      }
      if (G.on(4) > .1) {
        G.text(500, 560, 'delta ratio \u2248 1 pure \u00b7 under 1 adds a normal gap acidosis \u00b7 over 2 hides an alkalosis', {fs: 15, col: '#7fd6e8', a: G.on(4)});
      }
    }
  });

  S({
    id: 'kshift', src: [['Review of high potassium, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12660465/'], ['Review of high potassium, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10166290/'], ['Comparison of Enteral versus Intravenous Potassium Supplementation in hypokalaemia in postcardi', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4158199/']], title: 'Potassium: 98% of it is hiding inside cells', lv: 'Cell', group: 'Electrolytes',
    kw: /potassium|hyperkalaem|hyperkalem|hypokalaem|hypokalem|insulin|albuterol|albuterol|Na.K.ATPase|K\+/i,
    steps: [
      {t: 'Where potassium lives', d: '<b>What you see:</b> the wall of a cell. Below it, inside the cell, are many purple potassium dots. Above it, in the blood, only a few. The level is 4.0.<br><b>Why:</b> the blue pump moves 3 sodium out and 2 potassium in, day and night. About 98% of all potassium is inside cells.<br><b>Why it matters:</b> this difference gives nerves and heart muscle their electrical charge. A small change in the blood is a big change for the heart.<br><b>In numbers:</b> the body holds about 3,500 mEq. The whole blood plasma has only about 12 to 15 mEq of it, less than one banana (about 12).'},
      {t: 'The level is only a window', d: '<b>What you see:</b> the same cell. The lab measures only the few dots above the wall.<br><b>What that means:</b> the number tells you how dangerous the moment is, not how much potassium the body has. Someone can be very short of it and still show a normal level, or the other way round.<br><b>At the bedside:</b> always ask two questions. Did potassium move, or was it gained or lost? And is the EKG changing?<br><b>How much is missing when the level is low:</b> each fall of 0.3 mEq/L stands for about 100 mEq lost. At 3.0 about 200 to 300 are missing.<br><b>How fast to replace:</b> 10 mEq an hour through an arm vein, up to 20 with a central line and a monitor. If it does not rise, magnesium is low.<br><b>How much is missing when the level is low:</b> each fall of 0.3 mEq/L stands for about 100 mEq lost. At 3.0 about 200 to 300 are missing.<br><b>How fast to replace:</b> 10 mEq an hour through an arm vein. Faster rates need a central line and a heart monitor. If it does not rise, magnesium is low.'},
      {t: 'What pushes it out', d: '<b>What you see:</b> potassium leaves the cell while acid goes in. The level rises to 6.6 and the bar turns red.<br><b>Why:</b> without enough insulin the pump slows down and potassium leaks out. Acid from outside the body\'s own fuels adds to it. Damaged cells also spill it: crushed muscle, burns, a dying tumor.<br><b>At the bedside:</b> in diabetic ketoacidosis the level is often high while the body has lost several hundred mEq in the urine.<br><b>How much with acid:</b> a pH lower by 0.1 raises potassium by about 0.6 with mineral acids (kidney failure, diarrhea). With lactate it hardly rises. If it is high there, look for dead tissue or failing kidneys.'},
      {t: 'What pulls it back in', d: '<b>What you see:</b> insulin with sugar, and albuterol, make the pump work faster. Potassium moves back into the cell.<br><b>How fast:</b> both start within about 15 to 30 minutes and last 4 to 6 hours. Insulin lowers the level by about 0.6 to 1 mEq/L.<br><b>Good to know:</b> nothing has left the body. The level climbs again when the effect ends, so use these hours.<br><b>Bicarbonate?</b> It lowers potassium only in patients with acid blood, and slowly. Alone it is no emergency treatment.<br><b>Albuterol does not work</b> in about 1 in 5 patients. It also makes the pulse fast, so be careful with a recent heart attack.'},
      {t: 'Getting it out of the body', d: '<b>What you see:</b> the level stays high as long as potassium is only moved around.<br><b>What really removes it:</b> the kidneys, helped by fluid and a loop diuretic if they still work. <b>Binders</b> hold it in the gut, but need hours. <b>Dialysis</b> removes it fastest and is needed when the kidneys have failed.<br><b>At the bedside:</b> plan three things together: protect the heart (calcium), move it (insulin), remove it.<br><b>Which one when:</b> <table class="cmp"><thead><tr><th>Way</th><th>Starts after</th><th>Use for</th></tr></thead><tbody><tr><th>Loop diuretic with fluid</th><td data-h="Starts after">30 to 60 minutes</td><td data-h="Use for">Kidneys that still work</td></tr><tr><th>Sodium zirconium cyclosilicate</th><td data-h="Starts after">1 hour</td><td data-h="Use for">First choice of the binders in an emergency</td></tr><tr><th>Patiromer</th><td data-h="Starts after">4 to 7 hours</td><td data-h="Use for">Long-term</td></tr><tr><th>Dialysis</th><td data-h="Starts after">Minutes</td><td data-h="Use for">Kidney failure, EKG changes, above 6.5 and rising</td></tr></tbody></table> Avoid polystyrene (Kayexalate): slow, and it can injure the bowel.'}
    ],
    tx: {on: 'Insulin with sugar', at: 2, d: '<b>What changes:</b> insulin speeds up the pump and potassium enters the cells.<br><b>How it is given:</b> usually 5 to 10 units of regular insulin into a vein with 25 g of dextrose, unless the blood sugar is already above 250 mg/dL.<br><b>The main risk:</b> low blood sugar, often 1 to 3 hours later, and most of all with weak kidneys, because insulin lasts longer there. Check the glucose every hour for 4 to 6 hours.<br><b>Who gets a low glucose:</b> people with kidney failure, no diabetes, low weight or a glucose below 140 before. For them use 5 units, or 0.1 unit per kg, and let dextrose 10% run on at 50 to 75 mL an hour.<br><b>Push the insulin into a vein.</b> Under the skin it is too slow.'},
    draw(G) {
      G.bg('#3a0e18', '#24080f'); { const c = G.ctx; G.flow(12, 172, (u, i) => [u * 1080 - 40, 70 + G.hash(i) * 170], .03, (x, y, i) => G.rbc(x, y, 20, i, '#a82832', .5)); c.fillStyle = '#d8a49c'; c.fillRect(0, 300, 1000, 300); G.inside(500, 1090, 1500, 800, {fill: '#d89a94', seed: 5, nr: .1}); c.fillStyle = 'rgba(40,14,24,.35)'; c.fillRect(0, 300, 1000, 300); }
      const ctx = G.ctx;
      const my = 300;
      G.membrane(0, my, 1000, my, {th: 34, core: 'rgba(230,200,120,.22)', head: '#e0b45a'});
      G.text(80, 40, 'blood', {fs: 18, col: '#f0a0b0'});
      G.text(80, my + 170, 'inside the cell', {fs: 18, col: '#eafff0'});
      // the pump
      const px = 500, pump = .55 + .45 * Math.sin(G.turn('pump', G.on(3) || G.tx ? 5 : 1.6));
      G.channel(px, my, {col: '#4aa8d8', open: .5 + pump * .4, h: 58, w: 46});
      G.text(px, my - 54, 'Na\u207a/K\u207a ATPase', {fs: 14, col: '#8fd4e8'});
      // populations
      const out = G.lerp(4.0, 6.6, G.on(2) * (1 - G.tx)) - G.tx * 1.6;
      const nOut = Math.round(G.clamp((out - 2.5) / 5, .1, 1) * 22);
      G.swarm(nOut, 2, 60, 80, 880, 160, (x, y, i) => G.ion(x, y, 'K', '#8a6ad0', 12));
      G.swarm(40, 9, 60, my + 60, 880, 180, (x, y, i) => G.ion(x, y, 'K', '#8a6ad0', 11));
      // acidosis swap
      if (G.on(2) > .1 && G.tx < .4) {
        const a = G.on(2) * (1 - G.tx);
        G.flow(6, 31, u => [330 + u * 40, my + 90 - u * 180], .25, (x, y, i, u) => G.ion(x, y, 'K', '#c9a8e8', 10, a * (1 - Math.abs(u - .5))));
        G.flow(6, 41, u => [250 - u * 10, my - 90 + u * 180], .25, (x, y, i, u) => G.ion(x, y, 'H', '#ff6a6a', 9, a * (1 - Math.abs(u - .5))));
        G.label(290, my - 120, 'acidosis: H\u207a in, K\u207a out', 250, 70, {a: G.only(2) * (1 - G.tx)});
      }
      // insulin pushing back
      const push = Math.max(G.on(3), G.tx);
      if (push > .1) {
        G.flow(8, 51, u => [620 + u * 60, my - 120 + u * 200], .3, (x, y, i, u) => G.ion(x, y, 'K', '#c9a8e8', 11, push * (1 - Math.abs(u - .5) * .8)));
        chip(G, 760, 120, 'insulin + dextrose', {a: push, col: '#2f6f55', edge: '#9ae6b4', glow: true});
        chip(G, 760, 170, 'albuterol', {a: push * .8, col: '#2f6f55', edge: '#9ae6b4'});
        G.label(660, my - 20, 'shifted in, not removed', 700, 240, {a: push * .9, col: '#ffd166'});
      }
      // level read-out
      const lvl = G.clamp(out, 2.8, 7.4);
      G.bar(900, 360, 56, 190, (lvl - 2.5) / 5, lvl > 5.5 ? '#ff8a8a' : lvl < 3.5 ? '#ffd166' : '#7fe0a0', '');
      G.text(928, 572, 'K\u207a ' + lvl.toFixed(1), {fs: 17, col: lvl > 5.5 ? '#ff8a8a' : '#7fe0a0'});
      if (G.on(4) > .1) G.text(430, 560, 'Only the kidney, the gut or dialysis actually removes it', {fs: 16, col: '#7fd6e8', a: G.on(4)});
    }
  });

  S({
    id: 'hyperk', src: [['Review of high potassium, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12660465/'], ['Review of high potassium, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10166290/']], title: 'Hyperkalemia at the myocyte, and what calcium does', lv: 'Cell', group: 'Electrolytes',
    kw: /hyperkalaem|hyperkalem|peaked T|calcium gluconate|sine wave|EKG|membrane potential|arrest/i,
    steps: [
      {t: 'Potassium rises to 5.8', d: '<b>What you see:</b> top left the wall of a heart muscle cell, with potassium (purple) in the blood above it. On the right the electrical charge of the cell during one beat: gray is normal, pink is now. The <b>resting</b> line has moved from −90 up to −81 mV.<br><b>Why:</b> a cell is charged because potassium leaks out of it. More potassium outside means less leaks out, so the cell is less charged.<br><b>At the bedside:</b> the EKG can still be normal. A normal EKG does not make a high potassium safe.<br><b>What is a small and what is a dangerous distance:</b> normally the resting line (−90) lies 25 mV below the threshold (−65). At −81 only 16 mV are left. That is why the heart first gets <b>more</b> excitable, and at higher levels stops.'},
      {t: '6.5: tall, pointed T waves', d: '<b>What you see:</b> the T wave, the bump after each beat, is now tall and narrow.<br><b>Why:</b> the T wave shows the cell charging up again after the beat. With much potassium outside, the potassium channels let more through, so this happens faster and all at once.<br><b>At the bedside:</b> look at V2 to V4 and compare with an old EKG. This is often the first sign, but it is missing in many patients.<br><b>How to measure a T wave:</b> taller than about 5 mm in the limb leads or 10 mm in the chest leads, narrow at the base and symmetric like a tent. In an early heart attack the T wave is tall too, but <b>wide</b>.'},
      {t: '7.5: sodium channels get stuck', d: '<b>What you see:</b> two of the five channels are gray and shut. The pink curve rises more slowly. On the EKG the P wave fades and the QRS gets wide.<br><b>Why:</b> sodium channels only reset when the cell is fully charged. At −75 mV some stay locked, so the signal travels more slowly through the heart.<br><b>At the bedside:</b> a wide QRS or a missing P wave needs <b>calcium now</b>, before the lab confirms the level.<br><b>How wide:</b> a QRS above 0.12 seconds together with kidney failure is high potassium until proven otherwise. It can look like a heart attack or ventricular tachycardia. Do not give lidocaine or amiodarone for it: they block the few channels that are left.'},
      {t: '9.0: the sine wave', d: '<b>What you see:</b> four of five channels are shut, resting and threshold lines almost touch, and the EKG is one smooth wave.<br><b>Why:</b> the slow QRS runs into the T wave. The next step is ventricular fibrillation or standstill.<br><b>At the bedside:</b> minutes count. Give calcium into a vein, repeat it after about 5 minutes if the EKG does not change, and call for dialysis. A very slow heartbeat that does not respond to atropine can also be high potassium.<br><b>In cardiac arrest:</b> calcium chloride 1 g or calcium gluconate 3 g as a push, sodium bicarbonate 50 mEq, insulin with dextrose, and go on for a long time. People have survived after more than an hour when dialysis was started during CPR.'},
      {t: 'Calcium protects the heart', d: '<b>What you see:</b> green calcium sits on the cell. The <b>threshold</b> line has moved up from −65 to −54 mV, the channels work again and the QRS is narrow. Potassium is still 9.0.<br><b>Why it works:</b> the distance between resting and threshold is back, so the channels can reset.<br><b>At the bedside:</b> it works within 1 to 3 minutes and lasts only 30 to 60. Use that time for insulin with sugar, albuterol and removing the potassium.<br><b>How long the effect lasts:</b> 30 to 60 minutes. Set a timer and record the EKG again after 5 minutes and after 30 minutes.<br><b>A patient on digoxin:</b> calcium is allowed when the EKG is dangerous. The old "stone heart" warning has not been confirmed. Give it over 10 to 20 minutes.'}
    ],
    tx: {on: 'Calcium gluconate', at: 2, d: '<b>What changes:</b> the gap between resting and threshold line opens again and the EKG gets narrow, usually within minutes. The potassium has not moved.<br><b>How it is given:</b> 3 g of calcium gluconate over 5 to 10 minutes, faster when the heart is about to stop. Calcium chloride is three times as strong and burns small veins, so it belongs in a large or central line.<br><b>Next:</b> insulin with sugar and a plan to remove the potassium.<br><b>Which calcium:</b> <table class="cmp"><thead><tr><th>Preparation</th><th>Calcium in 1 g</th><th>Through</th></tr></thead><tbody><tr><th>Calcium gluconate 10%</th><td data-h="Calcium in 1 g">about 90 mg (4.6 mEq)</td><td data-h="Through">A good arm vein</td></tr><tr><th>Calcium chloride 10%</th><td data-h="Calcium in 1 g">about 270 mg (13.6 mEq)</td><td data-h="Through">Central line, or in arrest any line</td></tr></tbody></table> <b>If it leaks under the skin:</b> stop, leave the needle in and draw back, warm compress, hyaluronidase. The skin can die.<br><b>Never in the same line with bicarbonate:</b> it forms chalk.'},
    draw(G) {
      const ca = Math.max(G.tx, G.on(4)); G.hiK({k: steps(G, [5.8, 6.5, 7.5, 9, 9]), ca, shut: steps(G, [0, 0, 2, 4, 4]), la: G.only(0), lb: G.only(2), cap: ['Still normal', 'Tall, pointed T waves', 'P wave fading, QRS wide', 'Sine wave: arrest is near', ''][G.step], ecg: {p: steps(G, [.9, .8, .12, 0, 0]), w: steps(G, [.022, .024, .06, .09, .09]), t: steps(G, [.34, .85, .75, .6, .6]), s: steps(G, [0, 0, 0, 1, 1])}});
    }
  });

  S({
    id: 'osmo', src: [['Review of 3% saline for low sodium, 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10332848/'], ['Analysis of how fast to correct sodium, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11574719/'], ['Review of SIADH and low sodium, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10502587/']], title: 'Sodium is about water, and the brain pays for it', lv: 'Cell', group: 'Electrolytes',
    kw: /sodium|hyponatraem|hyponatrem|hypernatraem|SIADH|osmolality|ADH|vasopressin|hypertonic|osmotic demyelination/i,
    steps: [
      {t: 'Sodium measures water', d: '<b>What you see:</b> a brain that fits well in its skull. On the right a <b>collecting duct</b> of the kidney next to a blood vessel. Sodium is 140.<br><b>Why sodium is about water:</b> the number says how much sodium there is in each liter of water. If water is added, it falls, although no salt was lost.<br><b>Good to know:</b> a low sodium therefore usually means too much water, not too little salt.<br><b>Normal values:</b> sodium 135 to 145 mEq/L, osmolality 275 to 295 mOsm per kg. You can estimate osmolality: 2 times sodium + glucose divided by 18 + BUN divided by 2.8.<br><b>A false low value:</b> very high glucose pulls water into the blood. Very high fat or protein disturbs the measurement.'},
      {t: 'ADH holds water back', d: '<b>What you see:</b> the hormone <b>ADH</b> has arrived. Blue water channels open in the duct and water returns to the blood instead of leaving as urine.<br><b>Why it can go wrong:</b> ADH should be off when the blood is thin. Pain, nausea, lung and brain disease, some cancers and drugs such as SSRIs and thiazides keep it on. If no other cause is found, this is called <b>SIADH</b>.<br><b>At the bedside:</b> the clue is concentrated urine while the blood is thin.<br><b>Which values fit:</b> urine osmolality above 100 and urine sodium above 30 mEq/L. In water poisoning (many liters of water or beer) the urine is thin, below 100, and the ADH is off.'},
      {t: 'Water moves into the brain', d: '<b>What you see:</b> sodium has fallen to 116. Water flows into the brain, which swells and presses on the skull.<br><b>Why:</b> water always moves to the side with more dissolved substances, here into the cells. Other organs can swell, but the skull does not give way.<br><b>At the bedside:</b> headache, nausea and confusion come first. Vomiting, seizures or deep drowsiness mean the brain is in danger. A fast fall is much worse than a slow one.<br><b>How far the brain can swell:</b> the skull has room for only about 8 to 10% more volume. A fall of 10 mEq/L within a day makes the cells take up about 7% more water. Women before menopause and children are at the highest risk.'},
      {t: 'The brain adapts', d: '<b>What you see:</b> the brain has let go of some of its own dissolved substances and shrinks back, while sodium is still 116.<br><b>Why it matters:</b> this takes about 48 hours. Someone whose sodium fell slowly may only be tired or unsteady.<br><b>The catch:</b> the brain cells now hold less inside. If sodium rises too fast, water is pulled out of them and they shrink too much.<br><b>Acute or slow?</b> Acute is under 48 hours, for example after surgery, a marathon or ecstasy. If you do not know, treat it as slow.<br><b>What even mild low sodium does:</b> it makes the walk unsteady, about as much as a few drinks, and falls and fractures become more common.'},
      {t: 'Correct slowly', d: '<b>What you see:</b> the limit: no more than 10 to 12 mEq/L in 24 hours, or <b>8</b> if the risk is high.<br><b>Who is at high risk:</b> sodium of 105 or less, low potassium, alcohol use, poor nutrition or liver disease.<br><b>What happens if it is too fast:</b> the insulating layer of the nerves in the brainstem is damaged (<b>osmotic demyelination</b>). Trouble speaking, swallowing and moving appears 2 to 6 days later and may stay.<br><b>At the bedside:</b> check sodium every 2 to 4 hours and measure the urine. Suddenly much thin urine means that sodium is about to jump.<br><b>How to work out the limit:</b> sodium 108 at 8 a.m. with high risk: not above 116 at 8 a.m. the next day.<br><b>How much one liter changes it (rule of thumb):</b> <table class="cmp"><thead><tr><th>Fluid</th><th>Effect in a 70 kg man at 110</th></tr></thead><tbody><tr><th>Normal saline 1 liter</th><td data-h="Effect in a 70 kg man at 110">about +1, more if ADH switches off</td></tr><tr><th>3% saline 1 liter</th><td data-h="Effect in a 70 kg man at 110">about +10</td></tr><tr><th>D5W 1 liter</th><td data-h="Effect in a 70 kg man at 110">about −3</td></tr></tbody></table>'}
    ],
    tx: {on: '3% saline, 100 mL', at: 2, d: '<b>When:</b> seizures, vomiting with drowsiness, or coma from low sodium.<br><b>What changes:</b> strong salt water pulls water out of the brain within minutes. A rise of only <b>4 to 6 mEq/L</b> is enough to stop the danger. Give 100 to 150 mL over 10 minutes, up to three times.<br><b>Afterwards:</b> the daily limit still counts, and this rise is part of it. Check sodium every 2 hours. If it climbs too fast, desmopressin and sugar water can bring it down again.<br><b>How to give it:</b> through a normal arm vein, as a push from a bag of 100 to 150 mL. Do not wait for a central line.<br><b>How to stop a jump:</b> desmopressin 2 mcg into a vein every 6 to 8 hours and D5W 3 mL per kg over an hour. Going <b>back down</b> below the limit within 24 hours can still prevent damage to the brainstem.'},
    draw(G) {
      G.bg('#0a1220', '#05090d');
      const ctx = G.ctx;
      const swell = G.on(2) * (1 - G.tx * .85) * (1 - G.on(3) * .35);
      const na = G.lerp(140, 116, G.on(2)) + G.tx * 5;
      // skull
      G.glow(320, 290, 330, '#3a4a6a', .3); for (const [q, c] of [[230, '#8a7a62'], [225, '#efe4cc'], [212, '#cbb894'], [205, '#f2ead8'], [200, '#a8505a'], [195, '#1c2c40']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(320, 290, q * .98, q * .92, 0, 0, Math.PI * 2); ctx.fill(); } ctx.save(); ctx.beginPath(); ctx.ellipse(320, 290, 191, 179, 0, 0, Math.PI * 2); ctx.clip(); G.art('brainfront', 320, 306, 300 + swell * 76, {tint: ['#8ab0ff', .22 * swell]}); ctx.restore();
      if (swell > .4) G.text(320, 500, 'pressing on the skull: headache, confusion, seizures', {fs: 16, col: '#ff8a8a'});
      // water moving in
      if (G.on(2) > .05) G.flow(12, 7, u => [560 - u * 170, 180 + G.hash(u * 30) * 220], .3,
        (x, y, i, u) => G.dot(x, y, 7, '#7fd6e8', 6, G.on(2) * (1 - G.tx * .8) * (1 - Math.abs(u - .5))));
      // collecting duct + ADH
      const dx = 760;
      G.tubule([[dx, 195], [dx, 260], [dx, 340], [dx, 415]], 34, {wt: 34, wall: '#b898c8'}); G.duct([[dx + 130, 190], [dx + 130, 420]], 24, {wall: '#c43a40', lum: '#5a0c18', wt: 9}); G.flow(6, 77, u => [dx + 130, 195 + u * 220], .1, (x, y, i) => G.rbc(x, y, 12, i));
      G.text(dx - 20, 176, 'collecting duct', {fs: 15, col: '#8fd4e8'});
      if (G.on(1) > .05) {
        G.channel(dx + 52, 300, {col: '#4aa8d8', open: G.on(1), h: 62, w: 40, ang: Math.PI / 2});
        chip(G, dx + 130, 110, 'ADH on', {a: G.on(1), col: '#2f5f7a', edge: '#8fd4e8', glow: G.step === 1});
        G.flow(8, 12, u => [dx - 10 + u * 130, 300 + Math.sin(u * 6) * 8], .35, (x, y, i, u) => G.dot(x, y, 6, '#7fd6e8', 5, G.on(1)));
        G.text(dx, 440, 'urine concentrated, urine Na high', {fs: 14, col: '#8fd4e8', a: G.on(1)});
      }
      G.text(500, 46, 'Na\u207a ' + na.toFixed(0) + ' mEq/L', {fs: 22, col: na < 125 ? '#ff8a8a' : '#e8f6fa'});
      if (G.on(3) > .1) G.text(620, 500, 'brain cells pump out osmolytes and shrink back over 48 h', {fs: 15, col: '#9ae6b4', a: G.on(3)});
      if (G.on(4) > .1) G.text(500, 560, 'No more than 10\u201312 mEq/L in 24 h (8 if high risk) \u00b7 faster risks osmotic demyelination', {fs: 16, col: '#ffd166', a: G.on(4)});
      if (G.tx > .2) G.text(500, 90, '100 mL of 3% \u00b7 aiming for a 4\u20136 mEq/L rise, then stop', {fs: 15, col: '#7fe0a0', a: G.tx});
    }
  });

  S({
    id: 'o2', src: [['Review of oxygen in the blood, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8384474/']], title: 'Hemoglobin picking up and letting go of oxygen', lv: 'Cell', group: 'Gas',
    kw: /oxygen|saturation|SaO2|PaO2|Bohr|2,3-DPG|dissociation|P\/F|A-a|hypoxaem|hypoxem|anemia/i,
    steps: [
      {t: 'Four seats for oxygen', d: '<b>What you see:</b> one hemoglobin molecule, the red protein that fills a red blood cell. It is built from four chains, and each chain holds one oxygen molecule on an iron atom.<br><b>Why it matters:</b> the seats help each other. The first oxygen binds slowly. Once it is in, the whole molecule changes shape and the next ones bind easily. In the same way, once one leaves, the others leave more easily. So hemoglobin fills up completely in the lung and still lets go in the body.<br><b>How many:</b> one red cell holds about 270 million hemoglobin molecules, and so about one billion oxygen molecules. Normal hemoglobin is 13.5 to 17.5 g/dL in men and 12 to 16 in women.'},
      {t: 'In the lung: all seats fill', d: '<b>What you see:</b> in the lung the oxygen pressure is about 100 mmHg, and nearly all seats are taken: 97 to 98%. That percentage is the <b>saturation</b>, the number a finger clip shows.<br><b>Why the flat top matters:</b> the pressure can fall from 100 to 60 and the saturation only drops to about 90%. That protects you, but it also hides trouble: a lung can lose a lot of its function before the finger clip shows it. Below 60 the curve is steep and saturation falls fast.<br><b>Four pairs to remember:</b> <table class="cmp"><thead><tr><th>Pressure (PaO₂)</th><th>Saturation</th></tr></thead><tbody><tr><th>100 mmHg</th><td data-h="Saturation">97 to 98%</td></tr><tr><th>60</th><td data-h="Saturation">90%</td></tr><tr><th>40</th><td data-h="Saturation">75%</td></tr><tr><th>27</th><td data-h="Saturation">50%</td></tr></tbody></table> The last one is called P50 and tells how tightly oxygen is held.'},
      {t: 'In the body: oxygen gets off', d: '<b>What you see:</b> around resting cells the oxygen pressure is about 40 mmHg, so hemoglobin gives up about one seat in four. The blood that returns to the heart is still about 75% full.<br><b>Why it matters:</b> those 75% are a reserve. When the heart pumps less or the body needs more, cells take more oxygen from each drop of blood, and the saturation of the returning blood falls. A low value there is a warning that too little oxygen is being delivered.<br><b>How the reserve is measured:</b> the oxygen saturation in the lung artery (SvO₂) is 65 to 75%, in a central line at the heart (ScvO₂) about 70% or more. Below 60% cells take more than usual: low output, bleeding, fever or low oxygen.'},
      {t: 'The curve can move', d: '<b>To the right, oxygen gets off more easily:</b> heat, acid, much carbon dioxide and much 2,3-DPG (a substance in red cells that rises at high altitude and in long-lasting anemia). A working muscle makes just these conditions, so it gets more oxygen. The part played by acid and carbon dioxide is the <b>Bohr effect</b>.<br><b>To the left, oxygen is held tighter:</b> cold, a high pH, stored blood and carbon monoxide. The saturation can look fine while the cells get less.<br><b>How far it moves:</b> the P50 is about 27 mmHg. Fever of 104 °F or a pH of 7.2 raises it to about 31 to 33. Carbon monoxide or blood stored for weeks lowers it to 20 or less.<br><b>Carbon monoxide fools the finger clip:</b> it reads 98% although a third of the seats is blocked. Ask for a CO-oximetry. Give 100% oxygen: the half-life falls from about 5 hours to about 1 hour.'},
      {t: 'Saturation is not the whole story', d: '<b>What you see:</b> on the left normal blood that is only 90% saturated. On the right blood with very few red cells that is 100% saturated. The left one carries more than twice as much oxygen.<br><b>How to work it out:</b> oxygen in 100 mL of blood = hemoglobin × 1.34 × saturation. That is 15 × 1.34 × 0.90 = 18 mL on the left and 6 × 1.34 × 1.00 = 8 mL on the right.<br><b>At the bedside:</b> a normal finger clip never rules out too little oxygen in someone who is bleeding or very pale. Check the hemoglobin and how well the heart pumps.<br><b>Now add the heart:</b> oxygen delivery = content times output. 18 mL per 100 mL times 5 liters a minute is about 900 to 1,000 mL a minute. The body uses about 250.<br><b>Which step helps most:</b> going from 90 to 100% saturation adds 11%. Going from hemoglobin 7 to 8 adds 14%. Raising the output from 3 to 4 liters adds 33%.'}
    ],
    tx: {on: 'Transfuse one unit', at: 4, d: 'One unit of red cells raises hemoglobin by about 1 g/dL in an adult who is not bleeding, here from 6 to 7. The blood now carries 9.4 mL of oxygen in 100 mL instead of 8. The saturation does not change at all, so the monitor looks the same while more oxygen reaches the cells.<br><b>When to transfuse:</b> <table class="cmp"><thead><tr><th>Patient</th><th>Hemoglobin below</th></tr></thead><tbody><tr><th>Most, also in intensive care</th><td data-h="Hemoglobin below">7 g/dL</td></tr><tr><th>Heart surgery</th><td data-h="Hemoglobin below">7.5</td></tr><tr><th>Heart disease, hip surgery</th><td data-h="Hemoglobin below">8</td></tr><tr><th>Heart attack</th><td data-h="Hemoglobin below">8 to 10</td></tr><tr><th>Shock from bleeding</th><td data-h="Hemoglobin below">Do not wait for the number</td></tr></tbody></table> <b>How fast:</b> the first 15 minutes slowly (about 2 mL a minute), the rest within 1.5 to 4 hours. One unit, then check again.<br><b>What it can cause:</b> overload in about 1 in 100, fever in 1 in 100 to 300, a wrong unit in about 1 in 40,000.'},
    draw(G) {
      const ctx = G.ctx, s0 = G.only(0), s1 = G.only(1), s2 = G.only(2), s3 = G.only(3), s4 = G.on(4), cur = (1 - s0) * (1 - s4), RED = '#ff8478', GRN = '#6ae89a', AIR = '#8fdcff';
      G.inblood({a: .2, n: 16});
      // the molecule: large in the first picture, then beside the curve
      const mx = G.lerp(230, 500, s0), my = G.lerp(285, 300, s0), R = G.lerp(148, 200, s0), n = G.clamp(s0 * (2 + 2.2 * Math.sin(G.t * .7)) + s1 * 4 + s2 * 3 + s3 * (3 + Math.sin(G.t * .6)), 0, 4);
      if (s4 < .98) { ctx.save(); ctx.globalAlpha *= 1 - s4; G.hemo(mx, my, R, n);
        G.flow(8, 4, (u, i) => { const a = i * .9 + .3, d = R * (2.1 - 1.1 * u); return [mx + Math.cos(a) * d, my + Math.sin(a) * d * .8]; }, .22, (x, y, i, u) => G.atoms(x, y, 14, 'O2', (s0 * .8 + s1 + s3 * .4) * Math.sin(u * Math.PI), i + G.t * .4));
        G.flow(5, 6, (u, i) => [mx + R * .5 + u * 150, my + R * .5 + i * 14 + u * 70], .25, (x, y, i, u) => G.atoms(x, y, 14, 'O2', s2 * Math.sin(u * Math.PI), i)); ctx.restore();
        G.label(mx - R * .5, my - R * .48, 'One of four chains', mx - R * 1.45, my - R * .95, {a: s0}); G.label(mx + R * .5, my + R * .48, 'Seat with an iron atom', mx + R * 1.5, my + R * .95, {a: s0}); G.label(mx + R * 1.5, my - R * .7, 'Oxygen on its way', mx + R * 1.55, my - R * 1.05, {a: s0});
        G.text(mx, 545, s2 > .5 ? '3 of 4 seats full' : s1 > .5 ? '4 of 4 seats full' : 'Hemoglobin', {fs: 23, a: (1 - s0) * (1 - s4), col: '#ffc4cc'}); }
      // the curve, one point or one comparison at a time
      if (cur > .02) { const X = 545, Y = 470, W = 410, H = 380, sat = (p, k) => { const q = Math.pow(p / k, 2.7); return q / (1 + q); }, px = p => X + p / 110 * W, py = v => Y - v * H, line = (k, col, w, a) => { ctx.save(); ctx.globalAlpha *= cur * a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); for (let p = 0; p <= 110; p += 1) ctx.lineTo(px(p), py(sat(p, k))); ctx.stroke(); ctx.restore(); };
        G.later(() => { ctx.save(); ctx.globalAlpha *= cur; ctx.fillStyle = 'rgba(4,12,18,.92)'; ctx.beginPath(); ctx.roundRect(470, 40, 515, 520, 14); ctx.fill(); ctx.strokeStyle = 'rgba(160,190,210,.22)'; ctx.lineWidth = 1; for (const v of [0, .25, .5, .75, 1]) { ctx.beginPath(); ctx.moveTo(X, py(v)); ctx.lineTo(X + W, py(v)); ctx.stroke(); } ctx.restore(); line(26.6, '#ff9a9a', 6, 1 - .45 * s3); if (s3 > .02) { line(36, '#ffd166', 5, s3); line(19, '#8fb8ff', 5, s3); }
          for (const [p, a, col] of [[100, s1, AIR], [40, s2, '#ffd166']]) if (a > .02) { const v = sat(p, 26.6); ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(px(p), Y); ctx.lineTo(px(p), py(v)); ctx.lineTo(X, py(v)); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(px(p), py(v), 11 + 2 * Math.sin(G.t * 3), 0, 7); ctx.fill(); ctx.restore(); } });
        for (const v of [0, 25, 50, 75, 100]) G.text(X - 10, py(v / 100), v + '%', {al: 'right', fs: 15, col: '#9fb6c4', raw: 1, a: cur}); for (const p of [20, 40, 60, 80, 100]) G.text(px(p), Y + 20, String(p), {fs: 15, col: '#9fb6c4', raw: 1, a: cur}); G.text(750, 530, 'Oxygen pressure in blood (mmHg)', {fs: 17, col: '#cfe0ea', a: cur}); G.text(750, 62, 'Saturation', {fs: 17, col: '#cfe0ea', a: cur});
        G.label(px(100), py(.97), 'Lung: 100 mmHg, 97%', 800, 200, {a: s1, fs: 19, col: AIR}); G.label(px(40), py(.75), 'Body at rest: 40 mmHg, 75%', 830, 300, {a: s2, fs: 19, col: '#ffd166'});
        G.label(px(38), py(sat(38, 36)), 'Right: lets go more easily', 830, 330, {a: s3, fs: 18, col: '#ffd166'}); G.label(px(19), py(.5), 'Left: holds on tighter', 660, 120, {a: s3, fs: 18, col: '#a8c8ff'}); }
      // same size of vessel, many or few red cells
      if (s4 > .02) { ctx.save(); ctx.globalAlpha *= s4; ctx.fillStyle = '#12080c'; ctx.fillRect(0, 0, 1000, 600); const hb = 6 + G.tx;
        for (const [cx, m, sa] of [[250, 34, .9], [750, 14 + 3 * G.tx, 1]]) { ctx.save(); const x0 = cx - 215, y0 = 92, w = 430, h = 330; ctx.beginPath(); ctx.roundRect(x0 - 14, y0 - 14, w + 28, h + 28, 44); ctx.fillStyle = '#b5656a'; ctx.fill(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 34); ctx.fillStyle = cx < 500 ? '#5a141e' : '#6b3a34'; ctx.fill(); ctx.clip(); const run = G.turn('o2v' + cx, .05); for (let i = 0; i < m; i++) { const u = (G.hash(i * 3.7 + 2) + run) % 1, y = y0 + 30 + ((i * 3) % 7 + .2 + .6 * G.hash(i * 5.1)) / 7 * (h - 60); G.rbc(x0 - 40 + u * (w + 80), y, 31, i * 1.3 + G.t * .15, sa < .95 ? '#b8242e' : '#e22a2e', G.clamp(m - i)); } ctx.restore(); }
        G.text(250, 40, 'Normal blood, 90% saturated', {fs: 22, w: 700, col: GRN, top: 1}); G.text(750, 40, 'Few red cells, 100% saturated', {fs: 22, w: 700, col: RED, top: 1}); G.text(250, 478, 'Hemoglobin 15 g/dL', {fs: 20}); G.text(750, 478, 'Hemoglobin ' + hb.toFixed(G.tx > .02 && G.tx < .98 ? 1 : 0) + ' g/dL', {fs: 20}); G.text(250, 535, '18 mL oxygen in 100 mL', {fs: 25, w: 700, col: GRN, top: 1}); G.text(750, 535, (hb * 1.34).toFixed(G.tx > .02 ? 1 : 0) + ' mL oxygen in 100 mL', {fs: 25, w: 700, col: RED, top: 1}); ctx.restore(); }
    }
  });
})();

// ---- marrow, iron, white cells and the red cell diseases -------------------
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const {chip, blocked, vessel, cells, lay, steps, bigwall, blood} = window.BSCN, TAU = Math.PI * 2;

  S({
    id: 'marrow', src: [['Review of erythropoietin, 2013', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3731139/'], ['Expert consensus on vitamin B12 deficiency, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11050313/'], ['Drug-Induced Vitamin B12 Deficiency: Current Evidence, Diagnostic Challenges, and Therapeutic S', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13805543/'], ['Effect of Phosphate Binders and a Dietary Iron Supplement on the Pharmacokinetics of a Single D', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9305443/'], ['Intravenous Iron Therapy in Patients with Iron Deficiency Anemia: Dosing Considerations', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4518169/']], title: 'Making a red cell, and what stops the line', lv: 'Tissue', group: 'Marrow',
    kw: /marrow|erythropoie|EPO|erythropoietin|reticulocyt|B12|folate|megaloblast|aplastic|iron|anemia|anemia/i,
    steps: [
      {t: 'The kidney gives the order', d: '<b>What you see:</b> the kidney, top left, sends green messenger molecules into the bone marrow. This is <b>erythropoietin</b>. In the marrow, young blood cells wait between the pale beams of bone.<br><b>Why the kidney:</b> its cells sense how much oxygen the blood brings. Less oxygen means more of the messenger.<br><b>At the bedside:</b> damaged kidneys send too little, so people with chronic kidney disease get anemia. It can be replaced by injection.<br><b>How the injection is used:</b> epoetin or darbepoetin in kidney disease when hemoglobin stays below 10 and iron is full. Stop raising it at 11.5. Values of 13 brought more strokes in trials.'},
      {t: 'From early cell to red cell', d: '<b>What you see:</b> from left to right a large blue cell gets smaller and redder with each division. It fills with hemoglobin, pushes out its nucleus and becomes a <b>reticulocyte</b>, then a red cell.<br><b>How long:</b> 4 to 5 days in the marrow, then 1 to 2 days in the blood until the last blue rest is gone.<br><b>Good to know:</b> a healthy marrow makes about 2 million red cells every second and can speed up several times.<br><b>What a cell needs:</b> iron, vitamin B12, folate, copper, enough thyroid hormone and testosterone, and erythropoietin. If one is missing, the line stops at a typical place, and the <b>size</b> of the cells tells you where.'},
      {t: 'Too little iron: small and pale', d: '<b>What you see:</b> only a few orange iron dots arrive, and the last cells are small and pale. Ferritin is 6 and the cell size (MCV) 68.<br><b>Why small:</b> iron is the center of hemoglobin. A cell that does not fill up divides once more than usual, so it ends up small.<br><b>At the bedside:</b> iron deficiency is a <b>finding, not a diagnosis</b>. In men and in women after menopause look for bleeding in the stomach or bowel until you have found the reason.<br><b>How the values move:</b> <table class="cmp"><thead><tr><th>Test</th><th>Iron deficiency</th><th>Inflammation</th><th>Thalassemia trait</th></tr></thead><tbody><tr><th>MCV</th><td data-h="Iron deficiency">Low</td><td data-h="Inflammation">Normal or low</td><td data-h="Thalassemia trait">Very low</td></tr><tr><th>Ferritin</th><td data-h="Iron deficiency">Below 30</td><td data-h="Inflammation">Above 100</td><td data-h="Thalassemia trait">Normal</td></tr><tr><th>Red cell count</th><td data-h="Iron deficiency">Low</td><td data-h="Inflammation">Low</td><td data-h="Thalassemia trait">Normal or high</td></tr><tr><th>RDW (spread of size)</th><td data-h="Iron deficiency">High</td><td data-h="Inflammation">Normal</td><td data-h="Thalassemia trait">Normal</td></tr></tbody></table>'},
      {t: 'Too little B12 or folate: large cells', d: '<b>What you see:</b> large cells with a big, immature nucleus. The MCV is 118.<br><b>Why large:</b> both vitamins are needed to copy DNA. Without them the cell keeps growing but cannot divide. Many die in the marrow, which raises LDH and bilirubin.<br><b>At the bedside:</b> lack of B12 also harms nerves: numb feet, unsteady walking, poor memory. Do not treat with folic acid alone. The blood improves while the nerves get worse.<br><b>Which values:</b> B12 below 200 pg/mL is a deficiency, 200 to 300 is unclear: then test methylmalonic acid.<br><b>Who gets it:</b> pernicious anemia, vegan food, stomach surgery, metformin or acid blockers for years, nitrous oxide.<br><b>Dose:</b> 1,000 mcg into the muscle, daily to weekly at first, then monthly. High tablets (1,000 to 2,000 mcg a day) work too. Watch potassium in the first days, as new cells use it up.'},
      {t: 'Young cells show the answer', d: '<b>What you see:</b> many reticulocytes leave the marrow, 9% instead of the usual 1 to 2%.<br><b>What it tells you:</b> the marrow is healthy and answers to a loss. After bleeding or hemolysis this takes 3 to 5 days.<br><b>How to use it:</b> in every anemia check this count. <b>High:</b> cells are being lost or destroyed. <b>Low:</b> the marrow cannot build them because of missing iron, B12 or folate, kidney disease, inflammation or marrow disease.<br><b>Correct the percent for the anemia:</b> percent times hematocrit divided by 45, and divide by 2 if many are very young. Above 2: the marrow answers. Below 2: it does not. Here 9% at a hematocrit of 25 is 5.0, divided by 2 is 2.5: a good answer.'},
      {t: 'No room left', d: '<b>What you see:</b> purple cancer cells (<b>blasts</b>) fill the marrow. Hemoglobin, neutrophils and platelets are all very low.<br><b>Why all three:</b> they are made in the same place, and it is full. Scar tissue, metastases or a marrow that has stopped working give the same picture.<br><b>At the bedside:</b> when all three blood lines fall together (<b>pancytopenia</b>), look at the blood film the same day and plan a marrow test. Fever is an emergency now.<br><b>Who to call today:</b> neutrophils below 500, platelets below 20,000, blasts in the film, or a pancytopenia with fever.<br><b>Causes besides leukemia:</b> B12 deficiency, alcohol, methotrexate, HIV, a large spleen, aplastic anemia.'}
    ],
    tx: {on: 'Give iron', at: 2, d: '<b>What changes:</b> iron reaches every cell, and new red cells are normal in size and color.<br><b>How to give it:</b> one tablet every other day works as well as daily and upsets the stomach less, because each dose blocks the next one for about a day. Iron into a vein is used when tablets fail or time is short.<br><b>What to expect:</b> reticulocytes rise within a week and hemoglobin by about 1 g/dL every 2 weeks. Continue for about 3 months after it is normal, to refill the stores. And treat the cause.<br><b>How much:</b> one tablet of ferrous sulfate 325 mg holds 65 mg of iron.<br><b>Into a vein:</b> the whole deficit (1,000 to 1,500 mg) can be given in 1 or 2 sessions. A true allergic reaction is rare (below 1 in 200,000 with modern products). Flushing and chest tightness at the start usually stop when you pause it.<br><b>With ferric carboxymaltose</b> phosphate can fall for weeks: weak muscles, bone pain.'},
    draw(G) {
      const {ctx} = G, st = G.step, fe = G.only(2) * (1 - G.tx), big = G.only(3), ret = G.only(4), full = G.on(5);
      G.bg('#241014', '#0a0506'); G.spongy(0, 0, 1000, 600, {d: 74, fat: .4}); ctx.fillStyle = 'rgba(74,12,20,.55)'; ctx.fillRect(0, 0, 1000, 600);
      lay(G, .94, () => { ctx.fillStyle = '#5c1420'; ctx.beginPath(); ctx.roundRect(-20, 206, 1040, 270, 40); ctx.fill(); });
      const NM = ['Early cell', 'Starts making hemoglobin', 'Fills up', 'Nucleus about to leave', 'Reticulocyte', 'Red cell'], RR = [66, 58, 52, 46, 42, 38], CO = ['#8c86c8', '#7c70b8', '#a07ab0', '#d06a6c', '#d85a62', '#d82a32'];
      const A = Math.max(.45 * G.on(0), G.on(1)); for (let i = 0; i < 6; i++) { const x = 88 + i * 166, y = 322, sm = 1 - fe * (i > 2 ? .3 : .08) + big * (i > 1 ? .32 : .1), r = RR[i] * sm, a = A * (big && i > 3 ? 1 - big * .25 : 1); lay(G, a, () => { if (i < 4) { G.cell(x, y, r, r * .96, {fill: G.mix(CO[i], '#e8b8b0', fe * .4), edge: '#4a2a50', nr: big > .4 ? .6 : [.68, .6, .5, .4][i], seed: i + 2, wob: .03, nx: i === 3 ? .45 : 0}); } else { G.rbc(x, y, r * 1.12, .2, G.mix(CO[i], '#f2c8c2', fe * .75)); if (i === 4) for (let k = 0; k < 6; k++) G.dot(x - 18 + G.hash(k) * 36, y - 10 + G.hash(k + 8) * 22, 4, '#6a7ad0', 0); } }); if (i < 5) G.arrow(x + r + 10, y, x + 166 - RR[i + 1] * 1.1 - 12, y, '#ffe2cc', 5, A); }
      if (G.on(1) > .5 && !full) { G.text(88, 432, 'Early cell', {fs: 16}); G.text(420, 432, 'Fills with hemoglobin', {fs: 16}); G.text(752, 432, 'Reticulocyte', {fs: 16}); G.text(918, 432, 'Red cell', {fs: 16}); }
      // kidney and its hormone
      const kd = Math.max(G.only(0), G.only(1) * .9); lay(G, Math.max(kd, .001), () => { G.kidcut(150, 105, .62, {}); G.flow(12, 2, u => [240 + u * 560, 100 + u * 150 + Math.sin(u * 9) * 16], .11, (x, y, i, u) => G.protein(x, y, 13, '#6ae89a', {seed: 2, a: Math.min(1, (1 - u) * 5)})); }); G.label(470, 160, 'Erythropoietin from the kidney', 640, 70, {a: G.only(0)}); G.text(500, 560, '4 to 5 days from early cell to reticulocyte', {fs: 17, col: '#ffe0c8', a: G.only(1)});
      // iron: carried in by transferrin
      const ir = G.only(2); if (ir > .03) { G.flow(16, 8, (u, i) => { const x = 170 + (i % 4) * 166; return [x + Math.sin(u * 5 + i) * 14, 590 - u * 220]; }, .12, (x, y, i, u) => G.ion(x, y, 'Fe', '#e89a3a', 14, ir * (i % 5 === 0 || G.tx > .5 ? 1 : .06) * Math.min(1, (1 - u) * 6))); G.readout(20, 20, 330, [['Ferritin ' + (G.tx > .5 ? 60 : 6) + ' ng/mL', G.tx > .5 ? '#7fe0a0' : '#ff8a8a'], [G.tx > .5 ? 'New cells: normal size' : 'MCV 68 fL: small, pale cells', G.tx > .5 ? '#7fe0a0' : '#ff8a8a']], 18); G.label(918, 322, G.tx > .5 ? 'Full of hemoglobin again' : 'Small and pale', 800, 120, {a: ir}); }
      if (big > .4) { G.readout(20, 20, 330, [['MCV 118 fL: large cells', '#ff8a8a'], ['Vitamin B12 110 pg/mL', '#ff8a8a']], 18); G.label(420, 300, 'Large, young nucleus', 520, 130, {a: big}); G.label(918, 322, 'Large oval cell', 840, 130, {a: big}); }
      if (ret > .03) { G.flow(10, 31, (u, i) => [700 + u * 380, 510 + (G.hash(i) - .5) * 80], .1, (x, y, i) => { G.rbc(x, y, 30, i, '#d0606c', ret); G.dot(x - 6, y - 4, 4, '#6a7ad0', 0, ret); G.dot(x + 7, y + 4, 3.5, '#6a7ad0', 0, ret); }); G.readout(20, 20, 400, [['Reticulocytes 9%', '#7fe0a0'], ['Healthy answer, day 5 after bleeding', '#7fe0a0']], 18); G.label(800, 510, 'Many young cells leave', 420, 545, {a: ret}); }
      lay(G, full, () => { for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) G.cell(38 + i * 86 + (r % 2) * 40, 210 + r * 78 - 20, 44, 42, {fill: '#9a86c8', edge: '#4a2a78', nr: .74, seed: i + r * 3, wob: .06}); G.readout(20, 14, 330, [['Hemoglobin 7.1 g/dL', '#ff8a8a'], ['Neutrophils 400', '#ff8a8a'], ['Platelets 18,000', '#ff8a8a']], 18); }); G.label(560, 350, 'Blasts leave no room', 700, 80, {a: full});
    }
  });

  S({
    id: 'neut', src: [['German guideline on fever with low white cells, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11836497/'], ['US guideline on fever with low white cells, 2018', 'https://pubmed.ncbi.nlm.nih.gov/29461916/']], title: 'Infection: what the white cell count is telling you', lv: 'Tissue', group: 'White cells',
    kw: /neutrophil|white cell|WCC|WBC|left shift|band|sepsis|infection|neutropen|G-CSF|toxic granulation|ANC/i,
    steps: [
      {t: 'White cells roll along the wall', d: '<b>What you see:</b> white <b>neutrophils</b> roll slowly along the wall of a vessel while red cells rush past. Green bacteria lie in the tissue below.<br><b>Why it matters:</b> about half of these cells stick loosely to vessel walls and are not counted in a blood test.<br><b>At the bedside:</b> stress, exercise, epinephrine or steroids shake them loose. The count can double within hours without any infection.<br><b>Normal values:</b> white cells 4,500 to 11,000, neutrophils 1,500 to 8,000 per microliter. Some healthy people of African or Middle Eastern descent have 1,000 to 1,500 (Duffy-null type). They have no higher risk of infection.'},
      {t: 'The alarm', d: '<b>What you see:</b> bacteria release signals and the white cells slow down above them.<br><b>Why there:</b> the signals make the lining sticky at exactly that spot. The cells roll, stop, hold on and squeeze between the lining cells.<br><b>At the bedside:</b> you see the same process from outside as redness, warmth and swelling.<br><b>How fast:</b> the first neutrophils arrive within 30 to 60 minutes, the peak is at 6 to 12 hours. Steroids make the wall less sticky. So the count goes up while the infection can spread.'},
      {t: 'Into the tissue', d: '<b>What you see:</b> neutrophils have left the vessel and swallow the bacteria.<br><b>How they kill:</b> inside the cell they pour on oxygen radicals, close to bleach, and digesting enzymes. The cell dies with its prey. <b>Pus</b> is what is left of both.<br><b>Good to know:</b> a closed pocket of pus has no blood supply, so antibiotics hardly reach it. It has to be drained.<br><b>When to drain:</b> a pocket larger than about 2 to 3 cm, or fever that goes on for 48 hours in spite of the right antibiotic. In necrotizing soft tissue infection the pain is much stronger than what you see. That needs surgery within hours.'},
      {t: 'The marrow opens its store', d: '<b>What you see:</b> the store at the top left releases cells. The count climbs to 18,000.<br><b>Why some look young:</b> when the need is great, unfinished cells called <b>bands</b> are sent out too. This is a <b>left shift</b>.<br><b>At the bedside:</b> many bands with fever point to a serious bacterial infection, even if the total count is still normal.<br><b>How many bands:</b> above 10% counts as a left shift.<br><b>Procalcitonin:</b> below 0.25 ng/mL makes a bacterial lung infection unlikely, above 0.5 likely. It is mainly useful for <b>stopping</b> antibiotics early.'},
      {t: 'When the count falls', d: '<b>What you see:</b> only 200 neutrophils per µL are left and the store is empty.<br><b>Why:</b> chemotherapy, a failing marrow or an overwhelming infection has used them up.<br><b>At the bedside:</b> below 500 with fever (100.4 °F, 38 °C, lasting an hour, or once 101 °F, 38.3 °C) is <b>febrile neutropenia</b>. Without neutrophils there is no pus, no redness and little to see on an X-ray. Fever may be the only sign.<br><b>The steps:</b> <table class="cmp"><thead><tr><th>Absolute neutrophils</th><th>Risk</th></tr></thead><tbody><tr><th>1,000 to 1,500</th><td data-h="Risk">Hardly raised</td></tr><tr><th>500 to 1,000</th><td data-h="Risk">Moderate</td></tr><tr><th>Below 500</th><td data-h="Risk">High</td></tr><tr><th>Below 100</th><td data-h="Risk">Very high, also fungi</td></tr></tbody></table> <b>Work it out:</b> white cells times (neutrophils % + bands %). Example: 1,200 times 25% is 300.<br><b>The lowest point</b> comes 7 to 14 days after most chemotherapy.'},
      {t: 'Reading the other white cells', d: '<b>What you see:</b> the same vessel. The "differential" tells you which kind of white cell has changed.<br><b>A first guide:</b> neutrophils: bacteria, stress, steroids. Lymphocytes: viruses, and in older people chronic leukemia. Eosinophils: allergy, drugs, worms. Monocytes: long infections and recovery. Basophils: rare, and if they stay high think of a marrow disease.<br><b>Common mistake:</b> reading percentages. Always use the <b>absolute number</b>.<br><b>Normal and alarming absolute numbers:</b> <table class="cmp"><thead><tr><th>Cell</th><th>Normal per microliter</th><th>Think again at</th></tr></thead><tbody><tr><th>Lymphocytes</th><td data-h="Normal per microliter">1,000 to 4,000</td><td data-h="Think again at">Above 5,000 for 3 months</td></tr><tr><th>Monocytes</th><td data-h="Normal per microliter">200 to 800</td><td data-h="Think again at">Above 1,000 for 3 months</td></tr><tr><th>Eosinophils</th><td data-h="Normal per microliter">0 to 500</td><td data-h="Think again at">Above 1,500</td></tr><tr><th>Basophils</th><td data-h="Normal per microliter">0 to 100</td><td data-h="Think again at">Above 200</td></tr></tbody></table> A low lymphocyte count (below 1,000) in a severe illness is a sign of a worse outlook. Below 500 for a long time, test for HIV.'}
    ],
    tx: {on: 'Antibiotics within the hour', at: 4, d: '<b>What changes:</b> the drugs do the work of the missing cells.<br><b>What to do:</b> take blood cultures from the central line and from a vein, then give one broad antibiotic that also covers Pseudomonas, such as cefepime or piperacillin-tazobactam, within 60 minutes. Do not wait for results.<br><b>Good to know:</b> add vancomycin only for a reason, such as an infected line, skin infection or shock. If fever lasts 4 to 7 days, think of a fungus.<br><b>Doses:</b> cefepime 2 g every 8 hours, piperacillin-tazobactam 4.5 g every 6 hours, meropenem 1 g every 8 hours if resistant germs are known.<br><b>Home or hospital:</b> the MASCC score (21 or more is low risk) helps.<br><b>No</b> rectal thermometer, enema or suppository.<br><b>When to stop:</b> after 48 hours without fever and with neutrophils above 500, or after the course for the germ that was found.'},
    draw(G) {
      G.bg('#0e1216', '#05090d');
      const ctx = G.ctx, y = 220, r = 92;
      G.tube(0, 1000, y, r, {wall: '#7d3a44', lum: '#2a0d12', wt: 12});
      cells(G, y, r, 9, .08, {r: 13, a: .8});
      // tissue below
      ctx.save(); ctx.fillStyle = 'rgba(70,60,80,.35)'; ctx.fillRect(0, y + r + 12, 1000, 600 - y - r - 12); ctx.restore();
      G.text(90, y + r + 46, 'tissue', {fs: 15, col: '#b0a8c0'});
      // bacteria
      const nBact = Math.round(10 * (1 - G.on(2) * (G.on(4) > .3 ? .2 : .8) * (G.tx > .3 ? 1 : .6)));
      for (let i = 0; i < nBact; i++) {
        const bx = 420 + G.hash(i) * 380, by = y + r + 60 + G.hash(i + 30) * 180;
        ctx.save(); ctx.translate(bx + Math.sin(G.t + i) * 4, by); ctx.rotate(i);
        ctx.fillStyle = '#7fe0a0'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      if (G.step === 1) G.label(600, y + r + 120, 'bacteria release signals', 620, 540, {a: G.only(1)});
      // neutrophils: rolling, sticking, crawling
      const roll = 1, stick = G.on(1), out = G.on(2);
      G.flow(5, 3, u => [u * 1100 - 50, y + r - 18], .06, (x, yy, i) => G.wbc(x, yy, 20, .9 * (1 - stick * .3)));
      if (stick > .05) for (let i = 0; i < 3; i++) {
        const x = 420 + i * 130, prog = G.clamp((G.t * .4 + i * .3) % 1.6);
        const yy = y + r - 10 + prog * (out > .2 ? 90 : 20);
        G.wbc(x, yy, 20 - prog * 4, stick);
        if (out > .2 && prog > .5) G.label(x, yy, '', x, yy, {a: 0});
      }
      if (out > .2) {
        for (let i = 0; i < 3; i++) {
          const x = 520 + i * 120 + Math.sin(G.t * .8 + i) * 20, yy = y + r + 110 + Math.cos(G.t * .7 + i) * 24;
          G.wbc(x, yy, 22, out);
          G.glow(x, yy, 34, '#9ae6b4', .25 * out);
        }
        G.label(640, y + r + 110, 'phagocytosis and the oxidative burst', 640, 560, {a: G.only(2)});
      }
      // marrow shelf
      if (G.on(3) > .05) {
        ctx.save(); ctx.globalAlpha = G.on(3);
        ctx.fillStyle = 'rgba(200,150,120,.18)'; ctx.fillRect(40, 40, 300, 120);
        ctx.strokeStyle = '#d8a080'; ctx.strokeRect(40, 40, 300, 120); ctx.restore();
        G.text(190, 28, 'marrow storage pool', {fs: 14, col: '#d8a080', a: G.on(3)});
        for (let i = 0; i < 6; i++) G.wbc(75 + i * 48, 100, 18, G.on(3) * (1 - G.on(4) * .8), i % 2 ? '#e8e2f2' : '#f2e6d2');
        G.text(190, 176, 'bands released: a left shift', {fs: 14, col: '#ffd166', a: G.on(3)});
      }
      // counts
      const anc = G.on(4) > .2 ? G.lerp(1.1, 0.2, G.on(4)) : G.lerp(6, 18, G.on(3));
      G.text(500, 36, 'Neutrophils ' + (Math.round(anc * 10) * 100).toLocaleString('en-US') + ' per \u00b5L', {fs: 20, col: anc < .5 ? '#ff8a8a' : anc > 12 ? '#ffd166' : '#e8f6fa'});
      if (G.on(4) > .2) {
        G.text(694, 58, 'Under 500 with fever: antibiotics within the hour', {fs: 16, col: '#ff8a8a', a: G.on(4), al: 'left', box: [690, 4, 994, 114], ln: 3});
        if (G.tx > .3) chip(G, 840, 146, 'antibiotics in', {a: G.tx, col: '#2f6f55', edge: '#9ae6b4', glow: true});
      }
      if (G.on(5) > .1) G.text(500, 570, 'neutrophils bacterial \u00b7 lymphocytes viral \u00b7 eosinophils allergy, drugs, parasites \u00b7 monocytes chronic', {fs: 14.5, col: '#cfe3ee', a: G.on(5)});
    }
  });

  S({
    id: 'tls', src: [['Review of tumor lysis syndrome, 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5295804/'], ['Rasburicase Real-World Usage for the Prevention and Treatment of Tumor Lysis Syndrome in Adults', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13525179/']], title: 'Tumor lysis: a million cells bursting at once', lv: 'Cell', group: 'Marrow',
    kw: /tumor lysis|tumor lysis|TLS|urate|uric acid|rasburicase|phosphate|hyperkalemia after chemo|allopurinol/i,
    steps: [
      {t: 'A tumor full of cells', d: '<b>What you see:</b> tightly packed cells of a fast-growing leukemia or lymphoma.<br><b>Why this is a risk:</b> each cell holds potassium, phosphate and DNA. As long as the cells live, none of it reaches the blood.<br><b>At the bedside:</b> the risk is highest with very high white counts, Burkitt lymphoma, acute leukemia, a high LDH and kidneys that were weak before.<br><b>Risk in numbers:</b> white cells above 100,000 in AML or 50,000 in some lymphomas, LDH more than twice normal, a tumor larger than 10 cm, creatinine above 1.4.'},
      {t: 'They all burst at once', d: '<b>What you see:</b> the cells fall apart, and potassium (K), phosphate (PO₄) and uric acid (UA) spill out.<br><b>When:</b> usually 12 to 72 hours after the first chemotherapy, but sometimes before any treatment.<br><b>Good to know:</b> steroids alone can start it in a lymphoma. The treatment works, and that is the problem.<br><b>New drugs do it too:</b> venetoclax for chronic leukemia is therefore raised in weekly steps over 5 weeks, with blood tests 6 to 8 and 24 hours after each step.'},
      {t: 'Four numbers move together', d: '<b>What you see:</b> potassium 6.4, phosphate 8.1 and uric acid 13.1 are high. Calcium has dropped to 7.0.<br><b>Why calcium falls:</b> phosphate binds it and forms crystals.<br><b>At the bedside:</b> three high and one low is the pattern to remember. High potassium threatens the heart. Low calcium causes cramps, tingling, a long QT and seizures. Check these numbers every 4 to 6 hours in the first days.<br><b>The definition (two or more within 3 days before to 7 days after the start):</b> <table class="cmp"><thead><tr><th>Value</th><th>Limit</th><th>Normal</th></tr></thead><tbody><tr><th>Uric acid</th><td data-h="Limit">8 mg/dL or more</td><td data-h="Normal">3.5 to 7.2</td></tr><tr><th>Potassium</th><td data-h="Limit">6 or more</td><td data-h="Normal">3.5 to 5</td></tr><tr><th>Phosphate</th><td data-h="Limit">4.5 or more (adult)</td><td data-h="Normal">2.5 to 4.5</td></tr><tr><th>Calcium</th><td data-h="Limit">7 or less</td><td data-h="Normal">8.5 to 10.5</td></tr></tbody></table> With kidney failure, a rhythm problem or a seizure it is called <b>clinical</b> tumor lysis.'},
      {t: 'Crystals block the kidney', d: '<b>What you see:</b> yellow crystals of uric acid and calcium phosphate fill a kidney tubule.<br><b>Why it gets worse by itself:</b> blocked tubules make less urine, so potassium and phosphate can no longer leave and rise faster.<br><b>At the bedside:</b> falling urine and rising creatinine are late signs. By then dialysis may be needed.<br><b>Why urine is no longer made alkaline:</b> uric acid would dissolve better, but calcium phosphate would settle.<br><b>When to dialyze:</b> potassium above 6.5, phosphate that keeps rising, too little urine, calcium with seizures. The threshold is lower than usual, because cells go on bursting.'},
      {t: 'Prevent it', d: '<b>What you see:</b> the damage that prevention avoids.<br><b>What to do:</b> start fluids <b>before</b> chemotherapy and aim for plenty of urine, at least about 100 mL an hour. <b>Allopurinol</b> stops new uric acid and suits a moderate risk. <b>Rasburicase</b> destroys the uric acid that is already there and suits a high risk.<br><b>Common mistake:</b> treating a low calcium without symptoms. It feeds the crystals. Give calcium only for cramps, seizures or EKG changes.<br><b>How much fluid:</b> 2 to 3 liters per m² a day, begun 24 to 48 hours before. Less with a weak heart. No potassium in the bag.<br><b>Allopurinol</b> 300 mg a day (up to 800), lower with weak kidneys. It does not lower uric acid that is already there and can cause a severe rash. HLA-B*58:01 is tested in people of Han Chinese, Thai and Korean descent.'}
    ],
    tx: {on: 'Fluids and rasburicase', at: 3, d: '<b>What changes:</b> rasburicase turns uric acid into allantoin, which dissolves easily. The level falls within about 4 hours, and fluid washes the tubules clear.<br><b>Before you give it:</b> test for <b>G6PD deficiency</b>. In these people it destroys red cells.<br><b>At the bedside:</b> send later uric acid samples <b>on ice</b>, because the drug keeps working in the tube and gives a false low result.<br><b>Dose:</b> a single dose of 3 to 6 mg is often enough instead of 0.2 mg per kg a day for 5 days.<br><b>Stop allopurinol meanwhile,</b> or rasburicase has nothing to work on.<br><b>In G6PD deficiency:</b> hemolysis and methemoglobin. The saturation falls to about 85% and does not rise with oxygen. Do not give methylene blue then.'},
    draw(G) {
      G.bg('#1c0e1c', '#0a060c'); G.tissue(0, 0, 1000, 600, '#4a2438', 5, 90, .45);
      const ctx = G.ctx, burst = G.on(1), heal = G.tx;
      // tumour mass
      const n = 26;
      for (let i = 0; i < n; i++) {
        const bx = 130 + (i % 7) * 58, by = 120 + Math.floor(i / 7) * 58;
        const gone = burst > .2 && G.hash(i) < burst;
        if (!gone) G.cell(bx + (i % 3) * 5, by + (Math.floor(i / 7) % 2) * 9, 33, 31, {fill: '#a48ac8', edge: '#5a3a80', nr: .62, wob: .06, seed: i});
        else { ctx.save(); ctx.globalAlpha *= .85; for (let k = 0; k < 9; k++) { const a = k * .7 + i, q = 13 + G.hash(i * 9 + k) * 22; ctx.fillStyle = k % 3 ? '#8a70b0' : '#4a2a70'; G.blobPath(bx + Math.cos(a) * q, by + Math.sin(a) * q, 5 + G.hash(k + i) * 6, 4 + G.hash(k * 3 + i) * 4, k, .2); ctx.fill(); } ctx.restore(); }
      }
      G.text(300, 70, 'bulky leukemia or lymphoma', {fs: 16, col: '#c9a8e8'});
      // contents spilling right
      if (burst > .1) {
        const spill = burst * (1 - heal * .6);
        G.flow(18, 6, u => [330 + u * 540, 120 + G.hash(u * 70) * 260], .3, (x, y, i, u) => {
          const kind = i % 3;
          G.ion(x, y, kind === 0 ? 'K' : kind === 1 ? 'PO\u2084' : 'UA', kind === 0 ? '#c9a8e8' : kind === 1 ? '#8fd4e8' : '#ffd166', kind === 1 ? 12 : 10, spill * (1 - u * .2));
        });
      }
      // the four numbers
      if (G.on(2) > .05) {
        const d = G.on(2) * (1 - heal * .7);
        const rows = [['K\u207a', G.lerp(4.2, 6.4, d), 3, 7, '#c9a8e8'], ['PO\u2084', G.lerp(3.4, 8.1, d), 2.5, 9.3, '#8fd4e8'],
          ['urate', G.lerp(5, 13.1, d * (1 - heal)), 1.7, 15.1, '#ffd166'], ['Ca', G.lerp(9.2, 7.0, d), 6, 10.4, '#f0a0b0']];
        rows.forEach(([lab, v, lo, hi, col], i) => {
          const x = 560 + i * 105;
          G.bar(x, 330, 54, 150, (v - lo) / (hi - lo), col, lab);
          G.text(x + 27, 320, v.toFixed(1), {fs: 14, col});
        });
        G.text(760, 300, 'phosphate up drags calcium down', {fs: 15, col: '#cfe3ee', a: G.on(2)});
      }
      // tubule blocking
      if (G.on(3) > .05) {
        const block = G.on(3) * (1 - heal * .9);
        G.tubule([[-10, 520], [150, 520], [350, 520], [560, 520]], 32, {wt: 24});
        G.text(320, 452, 'kidney tubule', {fs: 14, col: '#8fd4e8'});
        for (let i = 0; i < 18; i++) {
          const cx = 60 + i * 27;
          if (G.hash(i) > 1 - block) {
            ctx.save(); ctx.translate(cx, 520 + Math.sin(i) * 10); ctx.rotate(i);
            for (const [k, c] of [[1, '#7a5a10'], [.86, '#e8b830'], [.45, '#fff0a0']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-22 * k, 0); ctx.lineTo(-5 * k, -10 * k); ctx.lineTo(22 * k, -2 * k); ctx.lineTo(6 * k, 10 * k); ctx.closePath(); ctx.fill(); } ctx.restore();
          }
        }
        G.flow(6, 11, u => [520 + u * 120, 520], .3, (x, y, i, u) => G.dot(x, y, 6, '#8fd4e8', 4, (1 - block) * (1 - u)));
        G.text(700, 520, block > .4 ? 'urine output falling, creatinine climbing' : 'urine flowing', {fs: 15, col: block > .4 ? '#ff8a8a' : '#7fe0a0', al: 'left'});
      }
      if (heal > .2) {
        chip(G, 720, 74, 'rasburicase: urate \u2192 allantoin', {a: heal, col: '#2f6f55', edge: '#9ae6b4', glow: true});
        G.text(500, 86, 'check G6PD first \u00b7 fluids keep the tubules flushed', {fs: 14, col: '#9ae6b4', a: heal});
      } else if (G.on(4) > .1) {
        G.text(500, 46, 'Prevent it: fluids, allopurinol or rasburicase \u00b7 do not chase the calcium', {fs: 16, col: '#ffd166', a: G.on(4)});
      }
    }
  });

  S({
    id: 'ahtr', src: [['Review of transfusion reactions, 2016', 'https://pubmed.ncbi.nlm.nih.gov/27083327/']], title: 'The wrong unit of blood', lv: 'Cell', group: 'Transfusion',
    kw: /transfusion|ABO|hemolytic reaction|hemolytic reaction|AHTR|TRALI|TACO|febrile reaction|crossmatch|wrong blood/i,
    steps: [
      {t: 'Antibodies are waiting', d: '<b>What you see:</b> group A blood from the bag runs into someone with group O. The pale donor cells carry yellow A markers. Purple Y-shaped <b>antibodies</b> grab them at once. The patient\'s own cells are left alone.<br><b>Why they are already there:</b> we meet similar markers on bacteria in the gut early in life. So a group O person has antibodies against A and B without ever having had a transfusion.<br><b>Good to know:</b> this is why this mistake is violent from the first few milliliters.<br><b>Who can get what:</b> <table class="cmp"><thead><tr><th>Patient\'s group</th><th>Red cells from</th><th>Plasma from</th></tr></thead><tbody><tr><th>O</th><td data-h="Red cells from">O</td><td data-h="Plasma from">All</td></tr><tr><th>A</th><td data-h="Red cells from">A, O</td><td data-h="Plasma from">A, AB</td></tr><tr><th>B</th><td data-h="Red cells from">B, O</td><td data-h="Plasma from">B, AB</td></tr><tr><th>AB</th><td data-h="Red cells from">All</td><td data-h="Plasma from">AB</td></tr></tbody></table> In an emergency: red cells O negative for women who can have children, O positive for others.'},
      {t: 'Holes in the cell wall', d: '<b>What you see:</b> small blue rings appear on the donor cells. They are holes, made by a chain of blood proteins called <b>complement</b>.<br><b>What happens:</b> water rushes in and the cells burst inside the vessel, within minutes.<br><b>At the bedside:</b> stay with the patient for the first 15 minutes of every unit and take the vital signs again. Most of these reactions start in that time.<br><b>How little is enough:</b> 10 to 15 mL can start it, and above 200 mL the risk of death rises steeply.<br><b>Where it goes wrong:</b> most often at the bedside or when the tube is labeled. Two people, wristband and bag, every time, even in a hurry.'},
      {t: 'The patient notices first', d: '<b>What you see:</b> free hemoglobin colors the blood red. Temperature 102.6 °F, blood pressure 78/42, heart rate 128.<br><b>What the patient says:</b> chills, pain in the back or chest, burning at the drip site, or "something is terribly wrong". Take that sentence seriously.<br><b>At the bedside:</b> under anesthesia the only signs may be low pressure, oozing from the wound and red urine. <b>Stop the unit at the first suspicion.</b><br><b>When to stop at once:</b> temperature up by 1.8 °F (1 °C) or more, a systolic change of 30 mmHg, chills, back pain, trouble breathing, or a rash with swelling.'},
      {t: 'Three dangers', d: '<b>What you see:</b> a clot on the wall, an injured kidney and burst cells that release potassium.<br><b>Why:</b> broken cells start clotting everywhere (DIC), which uses up the factors, and then it bleeds. Low pressure and hemoglobin damage the kidney. Potassium can disturb the heart rhythm.<br><b>What to do:</b> check clotting tests, fibrinogen, potassium, creatinine and urine, and repeat them every few hours. Keep an EKG running.<br><b>The danger in numbers:</b> about 1 in 10 patients with more than 50 mL of wrong blood dies.<br><b>First tests:</b> look at the plasma (pink?), repeat the blood group, Coombs, hemoglobin, haptoglobin, LDH, bilirubin after 6 hours, and urine.'},
      {t: 'Which reaction is it?', d: '<b>What you see:</b> four patterns side by side in the box.<br><b>How to tell them apart:</b> fever and nothing else is usually harmless. Breathless with <b>high</b> pressure is too much volume (TACO). Breathless with <b>low</b> pressure and white lungs within 6 hours is lung injury (TRALI). Itching and swelling is an allergy. Dark urine and burst cells mean the wrong blood.<br><b>At the bedside:</b> you cannot tell in the first minute. Stop every one of them first, then sort it out.<br><b>Four patterns:</b> <table class="cmp"><thead><tr><th>Reaction</th><th>Starts</th><th>Pressure</th><th>Key sign</th></tr></thead><tbody><tr><th>Fever only</th><td data-h="Starts">1 to 6 hours</td><td data-h="Pressure">Normal</td><td data-h="Key sign">Up by 1.8 °F, nothing else</td></tr><tr><th>TACO</th><td data-h="Starts">Up to 12 hours</td><td data-h="Pressure">High</td><td data-h="Key sign">Full veins, BNP</td></tr><tr><th>TRALI</th><td data-h="Starts">Up to 6 hours</td><td data-h="Pressure">Low</td><td data-h="Key sign">White lungs, fever</td></tr><tr><th>Allergy</th><td data-h="Starts">Minutes</td><td data-h="Pressure">Low if severe</td><td data-h="Key sign">Hives, wheezing: epinephrine 0.5 mg into the thigh</td></tr><tr><th>Wrong blood</th><td data-h="Starts">Minutes</td><td data-h="Pressure">Low</td><td data-h="Key sign">Back pain, red urine</td></tr></tbody></table> <b>High fever (above 102.2 °F) with shock:</b> bacteria in the bag, mostly in platelets. Cultures and antibiotics.'}
    ],
    tx: {on: 'Stop it', at: 2, d: '<b>What changes:</b> no more donor cells arrive.<br><b>What to do, in this order:</b> clamp the unit, change the tubing down to the vein, keep the vein open with normal saline. Check name, date of birth and unit number again. Call the doctor and the blood bank, and send back the bag with new blood and urine samples.<br><b>Then:</b> fluid to keep the urine flowing, and drugs for blood pressure if needed.<br><b>Think of the other patient:</b> if two bags were switched, someone else is getting the wrong blood too.<br><b>Goals:</b> urine at least 100 mL an hour for 24 hours with normal saline at first 1 liter an hour, mean arterial pressure (MAP) 65 mmHg. Furosemide only when enough fluid is in.<br><b>Check potassium</b> at once and after 2 and 6 hours.<br><b>If more blood is needed:</b> group O red cells and AB plasma until the blood bank has cleared it.'},
    draw(G) {
      const {ctx} = G, stop = G.tx, y0 = 330, r = 178, lys = G.on(1) * (1 - stop * .85), sic = G.on(2) * (1 - stop * .6); G.bg('#2a1218', '#0c0507'); G.tube(-10, 1010, y0, r, {wall: '#d08a86', lum: '#5a1018', wt: 26});
      if (lys > .05) { ctx.save(); ctx.globalAlpha *= .3 * G.on(2) * (1 - stop * .5); ctx.fillStyle = '#ff5a6a'; ctx.fillRect(0, y0 - r, 1000, 2 * r); ctx.restore(); }
      // the patient's own cells (group O): plain
      G.flow(7, 3, (u, i) => [u * 1160 - 80, y0 - 130 + G.hash(i * 3) * 260], .05, (x, y, i, u) => G.rbc(x, y, 34, i + u * 3, '#b81c28'));
      // donor cells (group A): carry the A marker
      const donor = (x, y, i, u) => { const ph = G.clamp((u - .3 - G.hash(i) * .2) * 4) * lys; if (ph < .55) { G.rbc(x, y, 34 + ph * 8, i, '#f0707a', 1); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + i; G.dot(x + Math.cos(a) * 38, y + Math.sin(a) * 32, 5, '#ffd166', 0); } if (G.on(0) > .3) for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + i * 2 + .4; ab(x + Math.cos(a) * 62, y + Math.sin(a) * 54, a, G.on(0) * (u > .12 ? 1 : u * 8)); } for (let k = 0; k < 5; k++) if (ph > .05) { const a = k / 5 * TAU + i; ctx.save(); ctx.translate(x + Math.cos(a) * 28, y + Math.sin(a) * 23); ctx.fillStyle = '#1a0a10'; ctx.strokeStyle = '#8fe0f4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); } }
        else { const q = (ph - .55) / .45, f = Math.min(1, (1 - u) * 5); ctx.save(); ctx.globalAlpha *= f * .8; ctx.strokeStyle = '#f0a0a6'; ctx.lineWidth = 4; ctx.setLineDash([26, 15]); ctx.beginPath(); ctx.ellipse(x, y, 44, 32, i, 0, TAU); ctx.stroke(); ctx.restore(); for (let k = 0; k < 7; k++) { const a = k * .9 + i; G.hemo(x + Math.cos(a) * (14 + q * 60), y + Math.sin(a) * (12 + q * 46), 11, 4, f); } } };
      const ab = (x, y, a, al) => { ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(a - Math.PI / 2); for (const [w, c] of [[9, '#3a2466'], [5, '#c8a8f8']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, 0); ctx.lineTo(-11, -14); ctx.moveTo(0, 0); ctx.lineTo(11, -14); ctx.stroke(); } ctx.restore(); };
      if (stop < .95) lay(G, 1 - stop, () => G.flow(6, 12, (u, i) => [150 + u * 900, y0 - 120 + 60 * Math.min(1, u * 4) + (G.hash(i * 7) - .2) * 190 * Math.min(1, u * 4)], .045, donor));
      // bag and line
      ctx.save(); ctx.globalAlpha *= stop > .4 ? .45 : 1; G.pipe([[108, 96], [108, 170]], 8, '#cfd8e0', '#8a1620'); ctx.fillStyle = '#8a1620'; ctx.strokeStyle = '#e4ecf2'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(48, -14, 120, 122, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f4f1e8'; ctx.fillRect(66, 22, 84, 50); ctx.restore(); G.later(() => { ctx.save(); ctx.fillStyle = '#b01822'; ctx.font = '700 34px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', 108, 48); ctx.restore(); });
      if (stop > .4) blocked(G, 108, 140, stop); G.label(108, 60, stop > .4 ? 'Stopped' : 'Group A blood', 270, 40, {});
      G.label(520, y0 - 40, 'Antibody against A', 560, 60, {a: G.only(0)}); G.label(560, y0, 'Complement opens holes', 560, 60, {a: G.only(1) * (1 - stop)});
      if (G.on(2) > .4) { const ok = stop > .5, b = ok ? '#7fe0a0' : '#ff8a8a'; if (G.step < 4 || ok) G.readout(690, 12, 296, [['Temperature ' + (ok ? '100.2 °F' : '102.6 °F'), ok ? '#ffd166' : b], ['Blood pressure ' + (ok ? '106/64' : '78/42'), b], ['Heart rate ' + (ok ? 98 : 128), b]], 17); else G.readout(600, 12, 390, [['Fever only: febrile reaction', '#ffd166'], ['Wet lungs, high pressure: TACO', '#8fd4e8'], ['White lungs, low pressure: TRALI', '#c9a8e8'], ['Burst cells, dark urine: wrong blood', '#ff8a8a']], 17); }
      const org = G.on(3) * (1 - stop * .4); lay(G, org, () => { G.kidcut(500, 548, .42, {sick: .7}); ctx.save(); G.clot(190, 480, 92, 26, 1, 4); ctx.restore(); }); G.label(190, 480, 'Clots everywhere, then bleeding', 210, 580, {a: G.only(3)}); G.label(520, 548, 'Kidney injury', 670, 580, {a: G.only(3)}); G.label(860, y0 + 40, 'Potassium from burst cells', 830, 470, {a: G.only(3)});
    }
  });

  S({
    id: 'sickle', src: [['American hematology guideline on sickle cell pain, 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7322963/'], ['American hematology guideline on sickle cell transfusion, 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6988392/'], ['Trial of the breathing trainer in sickle cell pain, 1995', 'https://pubmed.ncbi.nlm.nih.gov/7637747/'], ['NIH DailyMed drug label: hydroxyurea', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4ad13dc6-a2ab-4308-96b3-7c642c92cc23'], ['Commonly used agent for acute pain management of sickle cell anemia in Saudi Emergency Departme', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8233527/']], title: 'Sickle cell: hemoglobin that crystallizes', lv: 'Cell', group: 'Red cells',
    kw: /sickle|HbS|vaso-occlusive|crisis|acute chest|exchange transfusion|hydroxyurea|hydroxyurea/i,
    steps: [
      {t: 'Hemoglobin that forms fibers', d: '<b>What you see:</b> left, sickle hemoglobin with oxygen: the molecules float apart. Right, without oxygen: they lock together into long, stiff fibers.<br><b>Why:</b> one single building block of the protein is different (valine instead of glutamate). It makes a sticky spot that shows only when the oxygen is gone.<br><b>Good to know:</b> with one changed gene (<b>sickle cell trait</b>) people are nearly always healthy. The disease needs two.<br><b>What the tests show:</b> <table class="cmp"><thead><tr><th>Person</th><th>HbS</th><th>HbA</th></tr></thead><tbody><tr><th>Healthy</th><td data-h="HbS">0</td><td data-h="HbA">About 97%</td></tr><tr><th>Trait</th><td data-h="HbS">35 to 45%</td><td data-h="HbA">55 to 65%</td></tr><tr><th>Disease (SS)</th><td data-h="HbS">80 to 95%</td><td data-h="HbA">0</td></tr></tbody></table> <b>With the trait:</b> problems only at great height, with extreme effort in heat, and with blood in the eye. It can be passed on: two carriers have a 1 in 4 chance of an ill child.'},
      {t: 'The cell is bent', d: '<b>What you see:</b> a round, soft red cell. Fibers form inside and stretch it into a stiff <b>crescent</b>.<br><b>Why it matters:</b> a normal red cell folds to pass vessels narrower than itself. A crescent cannot.<br><b>Good to know:</b> with oxygen the cell springs back at first. After several rounds the wall is damaged and it stays bent for good.<br><b>How long it takes:</b> the fibers need about a second or more to grow. A cell that gets through the small vessel faster stays round. So everything that slows the blood makes it worse.'},
      {t: 'Small vessels jam', d: '<b>What you see:</b> crescents and white cells block a branching vessel. The tissue behind it turns dark and dull, because no oxygen arrives.<br><b>Why it hurts so much:</b> starved tissue sends the same pain signal as a heart attack, here in bone, back or chest.<br><b>At the bedside:</b> there is no test that proves the pain. Believe the patient, and give strong pain relief within an hour. <b>Chest pain, fever and low oxygen</b> together mean acute chest syndrome, the most common cause of death in adults.<br><b>Pain relief in numbers:</b> first dose within 60 minutes, better 30: morphine 0.1 mg per kg or hydromorphone 0.02 mg per kg into a vein. Check again and repeat every 15 to 30 minutes until it helps, then a pump that the patient controls.<br><b>Acute chest syndrome:</b> new shadow on the X-ray plus fever, cough, pain or low oxygen. Antibiotics (ceftriaxone and azithromycin), oxygen, transfusion, and exchange when it gets worse.<br><b>Pain relief in numbers:</b> first dose within 60 minutes, better 30: morphine 0.1 mg per kg or hydromorphone 0.2 to 1 mg into a vein. Check again and repeat every 15 to 30 minutes until it helps, then a pump that the patient controls.<br><b>Acute chest syndrome:</b> new shadow on the X-ray plus fever, cough, pain or low oxygen. Antibiotics (ceftriaxone and azithromycin), oxygen, transfusion, and exchange when it gets worse.'},
      {t: 'The cycle feeds itself', d: '<b>What you see:</b> four words in a circle. Less oxygen bends more cells, bent cells jam the vessel, the starved tissue makes acid, and acid makes hemoglobin let go of even more oxygen.<br><b>What starts it:</b> cold, too little fluid, infection, high altitude, stress.<br><b>At the bedside:</b> each of these can be treated, and each one breaks the circle: warmth, fluid, antibiotics, oxygen if the saturation is below about 95%.<br><b>Vaccines and prevention:</b> the spleen is lost by about age 5, so <b>a fever above 101.3 °F (38.5 °C) is an emergency</b>: cultures and ceftriaxone within an hour. Penicillin twice a day until age 5.'},
      {t: 'Red cells die early', d: '<b>What you see:</b> the usual values between two crises: hemoglobin 7.8, many reticulocytes, bilirubin and LDH high.<br><b>Why:</b> sickle cells live 10 to 20 days instead of 120, so the marrow always works at full speed.<br><b>At the bedside:</b> learn the patient\'s <b>own normal value</b>. A hemoglobin of 7.8 can be usual here. A sudden fall with <b>few</b> reticulocytes means parvovirus B19 has stopped the marrow. A sudden fall with a large belly means blood is trapped in the spleen or liver.<br><b>Which numbers to know:</b> <table class="cmp"><thead><tr><th>Event</th><th>Hemoglobin</th><th>Reticulocytes</th></tr></thead><tbody><tr><th>Usual state</th><td data-h="Hemoglobin">6 to 9</td><td data-h="Reticulocytes">High</td></tr><tr><th>Parvovirus</th><td data-h="Hemoglobin">Falls by 3 or more</td><td data-h="Reticulocytes">Below 1%</td></tr><tr><th>Blood trapped in the spleen</th><td data-h="Hemoglobin">Falls by 2 or more</td><td data-h="Reticulocytes">High</td></tr><tr><th>Hemolysis reaction after a transfusion</th><td data-h="Hemoglobin">Lower than before it</td><td data-h="Reticulocytes">High or low</td></tr></tbody></table>'},
      {t: 'What changes the disease', d: '<b>What you see:</b> the main treatments in the box.<br><b>How they work:</b> <b>Hydroxyurea</b> makes the body produce fetal hemoglobin (HbF), which does not form fibers. It means fewer crises and a longer life. <b>Exchange transfusion</b> swaps sickle cells for normal ones, for stroke or severe chest syndrome.<br><b>Why not simply give blood:</b> thicker blood flows worse. Do not lift hemoglobin far above 10 g/dL.<br><b>Good to know:</b> a stem cell transplant or gene therapy can cure it in selected patients.<br><b>Goals:</b> hydroxyurea 15 to 20 mg per kg a day, raised until HbF is above 20% or neutrophils are about 2,000. Crises fall by about half.<br><b>Stroke prevention:</b> ultrasound of the brain arteries every year from age 2 to 16. A flow of 200 cm/s or more means regular transfusions (HbS below 30%).'}
    ],
    tx: {on: 'Oxygen, warmth, fluid, pain relief', at: 2, d: '<b>What changes:</b> round cells flow through all branches again.<br><b>What each one does:</b> oxygen lets the fibers dissolve, fluid makes the cell content thinner, warmth opens the vessels, and pain relief lowers stress.<br><b>How much:</b> oxygen only if the level is low, and fluid only as much as is missing. Too much water ends up in the lungs and can cause the chest syndrome. Let the patient breathe deeply with a breathing trainer every 2 hours.<br><b>How much of each:</b> oxygen for a saturation below 95%. Fluid by mouth, or at the normal daily amount (about 1.5 to 2 mL per kg an hour). NSAID for a short time if the kidneys are healthy.<br><b>Breathing trainer:</b> 10 breaths every 2 hours while awake cut chest problems from 42 to 5% in a trial.<br><b>Do not transfuse for pain alone.</b>'},
    draw(G) {
      const {ctx} = G, heal = G.tx, st = G.step;
      const sk = (x, y, r, an, fib = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(an); const P = () => { ctx.beginPath(); ctx.moveTo(-1.55 * r, .42 * r); ctx.bezierCurveTo(-.95 * r, -.95 * r, .95 * r, -.95 * r, 1.55 * r, .42 * r); ctx.bezierCurveTo(.8 * r, -.12 * r, -.8 * r, -.12 * r, -1.55 * r, .42 * r); ctx.closePath(); }; P(); const g = ctx.createLinearGradient(0, -r * .7, 0, r * .4); g.addColorStop(0, '#f0565e'); g.addColorStop(.5, '#c01c28'); g.addColorStop(1, '#7a0c16'); ctx.fillStyle = g; ctx.fill(); if (fib) { ctx.save(); P(); ctx.clip(); ctx.strokeStyle = 'rgba(255,214,190,.65)'; ctx.lineWidth = 2.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-1.6 * r, .5 * r + i * 5); ctx.quadraticCurveTo(0, (-1.3 + i * .16) * r, 1.6 * r, .5 * r + i * 5); ctx.stroke(); } ctx.restore(); } P(); ctx.strokeStyle = '#5a0810'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); };
      G.bg('#2a0f16', '#0a0406');
      lay(G, G.only(0), () => { blood(G); for (let i = 0; i < 7; i++) { const x = 90 + (i % 3) * 150 + (i > 2 ? 40 : 0) - (i > 4 ? 60 : 0), y = 170 + Math.floor(i / 3) * 135; G.hemo(x + Math.sin(G.t * .6 + i) * 7, y + Math.cos(G.t * .5 + i * 2) * 7, 50, 4); }
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(499, 60, 2, 480); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) G.hemo(548 + i * 70 + (r % 2) * 32, 190 + r * 66 + Math.sin(i * .8 + r) * 5, 44, 0); G.text(250, 64, 'With oxygen: separate', {fs: 20, col: '#9ae6b4', w: 700}); G.text(755, 64, 'Without oxygen: stiff fibers', {fs: 20, col: '#ffb4b4', w: 700}); });
      lay(G, G.only(1), () => { blood(G); const q = .5 - .5 * Math.cos(G.t * .7); G.rbc(170, 290, 118, 0); ctx.save(); ctx.translate(480, 290); ctx.rotate(-.25); G.rbc(0, 0, 104, .8); ctx.restore(); sk(800, 300, 112, -.2, 1); ctx.save(); ctx.strokeStyle = 'rgba(255,214,190,.7)'; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(430 + G.hash(i) * 30, 235 + i * 15); ctx.lineTo(500 + G.hash(i + 5) * 40, 230 + i * 15); ctx.stroke(); } ctx.restore();
        G.arrow(300, 300, 356, 300, '#ffd9c4', 5); G.arrow(592, 300, 640, 300, '#ffd9c4', 5); G.text(170, 460, 'Round and soft', {fs: 19, col: '#fff'}); G.text(480, 460, 'Fibers form', {fs: 19, col: '#ffe0b0'}); G.text(800, 460, 'Stiff crescent', {fs: 19, col: '#ffb4b4'}); });
      lay(G, G.on(2), () => { // a small vein branch jammed by stiff cells
        const jam = 1 - heal, cold = jam; G.tissue(0, 0, 1000, 600, '#a85c58', 7, 160); ctx.save(); ctx.globalAlpha *= .62 * jam; const g = ctx.createLinearGradient(430, 0, 1000, 0); g.addColorStop(0, 'rgba(60,44,84,0)'); g.addColorStop(.35, '#3c2c54'); ctx.fillStyle = g; ctx.fillRect(430, 0, 570, 600); ctx.restore();
        const V = [[[[-20, 300], [1020, 300]], 92], ...[-1, 1].map(q => [[[440, 300 + q * 30], [560, 300 + q * 130], [660, 300 + q * 215], [1030, 300 + q * 225]], 46])], ln = (P, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); ctx.lineTo(...P[P.length - 1]); ctx.stroke(); };
        for (const [d, c] of [[23, '#7a3a3c'], [20, '#e0a098'], [9, '#c0706c'], [5, '#f2c4bc'], [0, '#5a1018'], [-26, '#6c1822'], [-56, '#7a202a']]) for (const [P, r] of V) if (r + d > 4) ln(P, 2 * (r + d), c);
        const run = .05 * (1 - .8 * jam); G.flow(9, 3, (u, i) => [u * 520 - 60, 300 + (G.hash(i) - .5) * 120], run + .01, (x, y, i, u) => { const f = Math.min(1, (1 - u) * 6 + heal); lay(G, f, () => i % 3 && jam > .4 ? sk(x, y, 30, i + u) : G.rbc(x, y, 32, i + u * 3)); });
        if (heal > .05) G.flow(8, 8, (u, i) => [430 + u * 640, 300 + (G.hash(i) - .5) * 110], .07, (x, y, i, u) => G.rbc(x, y, 32, i + u * 3, '#d8303a', heal)); 
        if (jam > .05) lay(G, jam, () => { [[520, 250, .4], [560, 305, -.7], [530, 350, 1.2], [600, 262, 2.2], [612, 340, .2], [655, 300, 1.5], [575, 172, -.9], [630, 110, -.8], [578, 430, .9], [640, 495, .8], [668, 372 - 100, .1]].forEach(([x, y, a], i) => sk(x + Math.sin(G.t * 1.3 + i) * 1.5, y, 32, a)); for (const [x, y] of [[500, 224], [545, 388]]) G.wbc(x, y, 34); });
        G.label(610, 262, 'Jammed: nothing passes', 800, 40, {a: G.only(2) * jam}); G.label(880, 420, 'No oxygen here: pain', 820, 560, {a: G.only(2) * jam, col: '#ffb4b4'});
        const cyc = G.only(3) * jam; if (cyc > .05) { const P = [[500, 56, 'Less oxygen'], [872, 300, 'More cells sickle'], [500, 548, 'Vessels jam'], [128, 300, 'More acid']]; lay(G, cyc, () => { for (const [x1, y1, x2, y2] of [[610, 60, 860, 256], [860, 344, 610, 540], [390, 540, 140, 344], [140, 256, 390, 60]]) G.arrow(x1, y1, x2, y2, '#ffd166', 6); P.forEach(([x, y, t]) => chip(G, x, y, t, {col: '#7a2f3f', edge: '#ffd166'})); }); }
        if (G.only(4) > .4) G.readout(690, 200, 290, [['Red cell life 10 to 20 days', '#ffd166'], ['Hemoglobin 7.8 g/dL', '#ff8a8a'], ['Reticulocytes 12%', '#ff8a8a'], ['Bilirubin 3.4 mg/dL', '#ffd166'], ['LDH 480 U/L', '#ffd166']], 17);
        if (G.on(5) > .4) G.readout(690, 200, 290, [['Hydroxyurea: more HbF', '#9ae6b4'], ['Exchange: HbS under 30%', '#9ae6b4'], ['Simple transfusion:', '#ffd166'], ['keep hemoglobin near 10', '#ffd166']], 17); });
    }
  });

  S({
    id: 'g6pd', src: [['US guideline on drugs in G6PD deficiency, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10281211/']], title: 'G6PD: the red cell with no defense against oxidation', lv: 'Cell', group: 'Red cells',
    kw: /G6PD|oxidative|Heinz|bite cell|favism|primaquine|rasburicase|nitrofurantoin|methemoglobin/i,
    steps: [
      {t: 'One pathway protects the cell', d: '<b>What you see:</b> a red cell and above it a short chain: a sugar, the enzyme <b>G6PD</b>, and <b>NADPH</b>, a charged battery.<br><b>Why this one enzyme matters:</b> other cells can charge this battery in several ways. A red cell has no mitochondria and only this way.<br><b>Good to know:</b> the gene lies on the X chromosome, so mostly men are affected. It is common where malaria was common, because it gives some protection against it.<br><b>How common:</b> about 400 million people worldwide, in the United States about 1 in 10 African American men.<br><b>Two forms:</b> the African form is mild and ends by itself. In the Mediterranean form the enzyme is lower and attacks are more severe, also with fava beans.'},
      {t: 'Glutathione catches the sparks', d: '<b>What you see:</b> the battery charges <b>glutathione</b>, the green shield on the right.<br><b>Why it is needed:</b> a cell full of oxygen and iron constantly makes aggressive oxygen compounds, like sparks. Glutathione puts them out before they damage hemoglobin.<br><b>Good to know:</b> with G6PD deficiency there is enough shield for normal days. Most people never notice anything.<br><b>Where the shield fails first:</b> old cells have only a small share of the enzyme left. That is why they burst first and young ones survive.'},
      {t: 'Too many sparks', d: '<b>What you see:</b> red oxidants flood in and the enzyme cannot keep up.<br><b>What brings them:</b> <b>infection</b> is the most common trigger. Others are fava beans and drugs such as primaquine, tafenoquine, dapsone, rasburicase and methylene blue.<br><b>At the bedside:</b> test before giving one of these drugs. Tell the patient to carry a list.<br><b>Drugs in short:</b> <table class="cmp"><thead><tr><th>Avoid</th><th>Usually safe at normal doses</th></tr></thead><tbody><tr><th>Primaquine, tafenoquine</th><td data-h="Usually safe at normal doses">Acetaminophen</td></tr><tr><th>Dapsone</th><td data-h="Usually safe at normal doses">Aspirin in low dose</td></tr><tr><th>Rasburicase, pegloticase</th><td data-h="Usually safe at normal doses">Trimethoprim-sulfamethoxazole, with care</td></tr><tr><th>Methylene blue</th><td data-h="Usually safe at normal doses">Hydroxychloroquine</td></tr><tr><th>Nitrofurantoin</th><td data-h="Usually safe at normal doses">Ciprofloxacin, with care</td></tr></tbody></table> Mothballs (naphthalene) can also start an attack.'},
      {t: 'Hemoglobin clumps', d: '<b>What you see:</b> dark clumps stick to the inside of the cell. They are called <b>Heinz bodies</b>. A white cleaning cell of the spleen bites one of them out.<br><b>What remains:</b> a red cell with a piece missing, the <b>bite cell</b>.<br><b>At the bedside:</b> bite cells in the blood film with a sudden anemia are almost a signature.<br><b>How the lab shows them:</b> Heinz bodies need a special stain. Bite cells and "blister cells" are seen in the normal film.<br><b>Newborns:</b> jaundice on days 2 to 4 can become dangerous to the brain. Phototherapy starts earlier in them.'},
      {t: 'A sudden attack that ends by itself', d: '<b>What you see:</b> the cell with bites and damage at the height of the attack.<br><b>How it runs:</b> 1 to 3 days after the trigger come pallor, yellow eyes, back pain and dark urine. After about a week it stops, because the young cells that remain have more enzyme.<br><b>Common mistake:</b> testing the enzyme during the attack. The weak cells are gone and the result looks normal. Repeat it after 2 to 3 months.<br><b>How far it falls:</b> hemoglobin can drop by 3 to 4 g/dL or more within days. Dark urine is often the first thing noticed. Reticulocytes rise from day 5, and the hemoglobin is back after 2 to 4 weeks.'}
    ],
    tx: {on: 'Stop the trigger', at: 2, d: '<b>What changes:</b> the oxidants disappear and the remaining cells survive.<br><b>What to do:</b> stop the drug, treat the infection, give fluid to protect the kidneys, and watch hemoglobin and urine. Transfuse if it falls fast or the patient has chest pain or is breathless.<br><b>Trap:</b> methylene blue, the usual treatment for methemoglobin, needs this very enzyme. Here it makes things worse.<br><b>When to transfuse:</b> below 7 g/dL, or below 9 if hemoglobin is still in the urine.<br><b>If a methemoglobin has to be treated:</b> vitamin C 1 to 2 g every 6 hours, or exchange transfusion.<br><b>Steroids do nothing here,</b> because no antibody is involved.'},
    draw(G) {
      G.inblood({a: .24});
      const ctx = G.ctx, stress = G.on(2) * (1 - G.tx * .9), dam = G.on(3) * (1 - G.tx * .75);
      // pathway
      const y0 = 110;
      chip(G, 150, y0, 'glucose-6-P', {a: 1, col: '#2f5f7a', edge: '#8fd4e8'});
      G.arrow(218, y0, 318, y0, '#8fd4e8', 3, 1);
      chip(G, 380, y0, 'G6PD', {a: 1, col: G.step >= 2 ? '#5a3a3a' : '#2f6f55', edge: G.step >= 2 ? '#ff9aa6' : '#9ae6b4', glow: G.step === 0});
      G.arrow(442, y0, 548, y0, '#8fd4e8', 3, 1);
      chip(G, 610, y0, 'NADPH', {a: 1, col: '#4a4a6a', edge: '#b0b0e8'});
      G.arrow(672, y0, 788, y0, '#8fd4e8', 3, G.on(1));
      chip(G, 850, y0, 'glutathione', {a: G.on(1), col: '#2f6f55', edge: '#9ae6b4'});
      if (G.step >= 2 && G.tx < .4) blocked(G, 380, y0, stress, 'activity too low to keep up');
      // oxidant rain
      if (stress > .05) G.flow(14, 5, u => [250 + G.hash(u * 60) * 600, 180 + u * 120], .4,
        (x, y, i, u) => G.atoms(x, y, 11, 'O2', stress * (1 - u * .3), i));
      if (G.only(2) > .1) G.label(560, 210, 'infection, fava beans, primaquine, dapsone, rasburicase', 520, 250, {a: G.only(2), col: '#ffd166'});
      // the cell
      const cx = 500, cy = 420;
      ctx.save();
      G.rbc(cx, cy, 110, 0, dam > .4 ? '#a8323a' : '#c8242c');
      // Heinz bodies
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + .3, hx = cx + Math.cos(a) * 74, hy = cy + Math.sin(a) * 58;
        if (dam > .1) G.protein(hx, hy, 15 * dam + 3, '#6a4a9a', {seed: i + 1, a: dam});
      }
      ctx.restore();
      if (dam > .2) G.label(cx + 70, cy - 50, 'Heinz bodies: denatured hemoglobin', 780, 350, {a: dam});
      // spleen biting
      if (G.on(3) > .3) {
        const bite = (Math.sin(G.t * .8) * .5 + .5) * dam;
        ctx.save(); ctx.fillStyle = '#26070d'; ctx.beginPath(); ctx.arc(cx + 92, cy - 24, 34 * bite, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        G.cell(cx + 165, cy - 50, 74, 60, {fill: '#c8b4d8', edge: '#7a5a9a', nr: .34, nx: .35, seed: 4, wob: .1, alpha: dam});
        G.label(cx + 150, cy - 50, 'the spleen bites the clump out', 820, 520, {a: dam});
      }
      if (G.on(4) > .1) {
        G.text(500, 560, 'self-limiting: the youngest cells have the most enzyme \u00b7 retest weeks later, not during the attack', {fs: 15, col: '#7fd6e8', a: G.on(4)});
      }
      if (G.tx > .3) G.text(500, 46, 'Trigger removed \u00b7 reticulocytes answer within days', {fs: 16, col: '#7fe0a0', a: G.tx});
    }
  });
})();

// ---- liver, heparin, the sample itself, and glucose -----------------------
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const {chip, blocked, vessel, cells, lay, steps, bigwall, blood} = window.BSCN, TAU = Math.PI * 2;

  S({
    id: 'bili', src: [['American guideline on abnormal liver tests, 2017', 'https://pubmed.ncbi.nlm.nih.gov/27995906/'], ['Review of Gilbert syndrome, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11866151/'], ['European guideline on bile duct stones, 2019', 'https://pubmed.ncbi.nlm.nih.gov/30943551/']], title: 'Bilirubin, and what the liver tests are telling you', lv: 'Cell', group: 'Liver',
    kw: /bilirubin|jaundice|ALT|AST|ALP|GGT|cholestasis|hepatitis|R factor|Gilbert|liver/i,
    steps: [
      {t: 'Where bilirubin comes from', d: '<b>What you see:</b> the spleen, on the left, breaks down old red cells. Yellow <b>bilirubin</b> rides on a carrier protein (albumin) to a liver cell in the middle.<br><b>Why it needs a ride:</b> this first form does not dissolve in water. It is called <b>unconjugated</b> or indirect.<br><b>At the bedside:</b> it cannot get into the urine. Yellow eyes with normal-colored urine point to a problem before the liver, mostly too many red cells breaking down.<br><b>Numbers:</b> total bilirubin is normally up to 1.2 mg/dL. Yellow eyes appear at about 2.5 to 3. The body makes about 4 mg per kg a day.<br><b>In newborns</b> the unbound form can enter the brain. Above about 20 to 25 mg/dL hearing and movement are in danger.'},
      {t: 'The liver makes it soluble', d: '<b>What you see:</b> inside the liver cell an enzyme (UGT1A1) attaches a sugar acid. Bilirubin now dissolves in water and flows through the green bile duct to the gut.<br><b>What it does there:</b> it colors the stool brown.<br><b>At the bedside:</b> in <b>Gilbert syndrome</b>, found in about 1 in 15 people, this enzyme is a bit slow. The eyes turn slightly yellow after fasting or with a cold. It is harmless and needs no treatment.<br><b>What Gilbert looks like in numbers:</b> unconjugated bilirubin 1.3 to 3, rarely above 4, everything else normal, no hemolysis. It matters with a few drugs, such as irinotecan.'},
      {t: 'Three places it can fail', d: '<b>What you see:</b> a stone blocks the bile duct. The three boxes name the possible places: too much arriving, a sick liver cell, or no way out.<br><b>How to tell:</b> mostly unconjugated means too much is arriving. Mostly <b>conjugated</b> means the liver or the way out.<br><b>At the bedside:</b> dark urine and pale stool mean bile is not reaching the gut. Order an ultrasound: wide ducts mean a blockage.<br><b>Which kind of jaundice:</b> <table class="cmp"><thead><tr><th>Place</th><th>Bilirubin</th><th>Urine</th><th>Stool</th></tr></thead><tbody><tr><th>Too much arriving</th><td data-h="Bilirubin">Unconjugated</td><td data-h="Urine">Normal</td><td data-h="Stool">Dark</td></tr><tr><th>Liver cell</th><td data-h="Bilirubin">Both</td><td data-h="Urine">Dark</td><td data-h="Stool">Normal or pale</td></tr><tr><th>No way out</th><td data-h="Bilirubin">Conjugated</td><td data-h="Urine">Dark</td><td data-h="Stool">Pale</td></tr></tbody></table> <b>Width of the bile duct:</b> up to about 6 mm, 1 mm more for every 10 years over 60, up to 10 after the gallbladder is removed.'},
      {t: 'Read the pattern', d: '<b>What you see:</b> three bars. <b>ALP</b> and <b>GGT</b> are very high, <b>ALT</b> only a little.<br><b>Why:</b> ALT sits inside liver cells and leaks when they are hurt. ALP and GGT come from the bile ducts and rise when bile is held back.<br><b>A first guide:</b> ALT and AST in the thousands: acetaminophen, too little blood flow or viral hepatitis. ALP and GGT high: blocked ducts. ALP high with normal GGT: bone. AST twice as high as ALT: often alcohol.<br><b>Work out the pattern:</b> R = (ALT divided by its upper limit) divided by (ALP divided by its upper limit). 5 or more: liver cells. 2 or less: bile ducts. Between: mixed.<br><b>Example:</b> ALT 90 (limit 40), ALP 480 (limit 120): 2.25 divided by 4 is 0.6, so bile ducts.'},
      {t: 'What the liver can still do', d: '<b>What you see:</b> two more bars, albumin and <b>INR</b>.<br><b>Why these are different:</b> ALT and bilirubin show damage. Albumin, INR and blood sugar show whether the liver still <b>works</b>, because it makes the proteins and the sugar.<br><b>At the bedside:</b> a rising INR together with confusion means acute liver failure. Call a transplant center early. A falling ALT with a rising INR is not recovery: there are no cells left to leak.<br><b>How to put it into a score:</b> the MELD 3.0 uses bilirubin, INR, creatinine, sodium, albumin and sex. From about 15 a transplant is considered.<br><b>Acute liver failure:</b> INR 1.5 or more <b>and</b> confusion within 26 weeks in a person without earlier liver disease.<br><b>In acetaminophen poisoning</b> give acetylcysteine at once, even if it is late.'}
    ],
    tx: {on: 'Open the duct', at: 3, d: '<b>What changes:</b> the stone is gone, the bile flows and the bars fall.<br><b>How:</b> with an endoscope through the mouth (<b>ERCP</b>) a stone is removed or a small tube (stent) is placed. If that fails, a drain goes in through the skin.<br><b>What to expect:</b> ALP and bilirubin fall over days, the itching sooner.<br><b>Emergency:</b> fever, jaundice and pain together mean infected bile (<b>cholangitis</b>). Antibiotics alone are not enough. The duct must be opened: within 12 hours in septic shock, otherwise within 2 to 3 days.<br><b>How sick is the patient with cholangitis?</b> Severe means shock, confusion, creatinine above 2, INR above 1.5 or platelets below 100,000. Then drain as soon as possible.<br><b>After ERCP:</b> belly pain with a lipase more than 3 times normal is pancreatitis (about 5 to 10 in 100). A rectal NSAID (indomethacin 100 mg) lowers the risk.<br><b>The gallbladder</b> is removed in the same stay if stones were the cause.'},
    draw(G) {
      G.bg('#1c1208', '#080503');
      const ctx = G.ctx, heal = G.tx;
      // spleen -> blood -> liver -> duct -> gut
      G.pipe([[60, 182], [250, 182], [420, 200]], 30, '#b8545a', '#4a0e18'); G.art('spleen', 92, 180, 158);
      G.text(100, 282, 'spleen', {fs: 14, col: '#f0b4c0'});
      G.rbc(150, 150, 20, 0, '#c8242c', .95); G.rbc(158, 200, 16, 2, '#c8242c', .7);
      G.flow(8, 3, u => [170 + u * 190, 180 + Math.sin(u * 6) * 20], .25, (x, y, i, u) => (G.protein(x, y, 15, '#c8d0dc', {seed: 3, a: G.on(0)}), G.dot(x + 6, y - 6, 6, '#f0b030', 5, G.on(0))));
      G.text(265, 130, 'unconjugated, on albumin', {fs: 13.5, col: '#e8b04a', a: G.on(0)});
      // liver
      const lx = 500, ly = 230;
      G.cell(lx, ly, 162, 116, {fill: '#c88a62', edge: '#6a3a24', nr: .24, nx: -.55, ny: -.2, seed: 6, wob: .03}); G.art('liver', 760, 190, 250);
      G.text(lx, ly - 134, 'liver cell', {fs: 15, col: '#d8a070'});
      if (G.on(1) > .05) {
        chip(G, lx, ly - 2, 'UGT1A1 + glucuronic acid', {a: G.on(1), col: '#5a4a2a', edge: '#e8c48a'});
        G.text(lx, ly + 44, 'now water-soluble', {fs: 13.5, col: '#e8c48a', a: G.on(1)});
      }
      // bile duct
      const dy = 400, obstructed = G.on(2) > .3 && heal < .4;
      G.duct([[lx, ly + 100], [lx, dy], [lx + 60, dy], [905, dy]], 13 + (obstructed ? 8 : 0), {wall: '#c9b878', lum: '#6a7a1c', wt: 9}); G.duct([[880, dy - 90], [905, dy], [890, dy + 130]], 34, {wall: '#d8948a', lum: '#6a3a30', wt: 13});
      G.text(700, dy + 56, 'bile duct to the gut', {fs: 14, col: '#d8c45a'});
      if (obstructed) {
        ctx.save(); ctx.translate(700, dy); ctx.fillStyle = '#cfc8a0'; ctx.strokeStyle = '#8a8060'; ctx.lineWidth = 3;
        const sg = ctx.createRadialGradient(-6, -8, 1, 0, 0, 23); sg.addColorStop(0, '#fbeeb8'); sg.addColorStop(.5, '#c8a050'); sg.addColorStop(1, '#5a3c14'); ctx.fillStyle = sg; G.blobPath(0, 0, 23, 21, 4, .1); ctx.fill(); ctx.restore();
        G.label(700, dy - 20, 'Stone', 620, 330, {a: G.on(2), col: '#ffd166'});
        G.glow(560, dy - 40, 120, '#e8c45a', .25);
      }
      if (!obstructed && G.on(1) > .2) G.flow(8, 9, u => [lx + u * 380, dy], .3, (x, y, i, u) => G.dot(x, y, 7, '#e8d45a', 4, Math.min(1, G.on(1) + heal)));
      // the three failure points
      if (G.on(2) > .05) {
        ['Too much arriving', 'Liver cell is sick', 'No way out'].forEach((t, i) =>
          chip(G, 180 + i * 320, 540, t, {a: G.on(2), col: '#5a3a3a', edge: '#ff9aa6'}));
      }
      // enzyme bars
      if (G.on(3) > .05) {
        const chol = obstructed ? 1 : .25;
        G.bar(60, 330, 40, 150, obstructed ? .35 : .15, '#ff8a8a', 'ALT');
        G.bar(108, 330, 40, 150, chol, '#ffd166', 'ALP');
        G.bar(156, 330, 40, 150, chol * .95, '#9ae6b4', 'GGT');
        
        G.text(500, 46, obstructed ? 'ALP and GGT high: bile is held back' : 'Bile flows, bars falling', {fs: 18, col: obstructed ? '#ffd166' : '#7fe0a0', a: G.on(3)});
      }
      if (G.on(4) > .1) {
        G.bar(224, 330, 40, 150, .4, '#7fd6e8', 'albumin');
        G.bar(284, 330, 40, 150, .75, '#c9a8e8', 'INR');
        
      }
      
    }
  });

  S({
    id: 'hit', src: [['American hematology guideline on HIT, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6258919/'], ['Review of tablets for HIT, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6714680/'], ['NIH DailyMed drug label: apixaban', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7be1f4c1-bb2f-4ded-ae9a-515d2a22f93e'], ['NIH DailyMed drug label: rivaroxaban', 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d0e105f6-28f3-45ee-83bd-7d458835242b']], title: 'Heparin-induced thrombocytopenia: a low count that clots', lv: 'Cell', group: 'Clotting',
    kw: /HIT|heparin|PF4|argatroban|fondaparinux|4T|thrombocytopenia on heparin/i,
    steps: [
      {t: 'Heparin meets a platelet protein', d: '<b>What you see:</b> a chain of heparin wraps around a yellow protein, <b>platelet factor 4</b> (PF4). On the right platelets are calm and the count is 240,000.<br><b>Why they join:</b> heparin has a strong negative charge and PF4 a positive one.<br><b>Good to know:</b> together they look foreign to the immune system. It happens more with ordinary heparin than with enoxaparin, and more after surgery.<br><b>How heparin and PF4 must fit:</b> the worst mixture is the one in which charges balance, which happens at ordinary doses of heparin. That is why even prevention doses can do it.'},
      {t: 'An antibody appears', d: '<b>What you see:</b> a purple antibody sits on the pair.<br><b>When:</b> 5 to 10 days after heparin was started. If the patient had heparin in the last 1 to 3 months, it can happen within a day.<br><b>Good to know:</b> many people make this antibody and never get ill. A positive antibody test alone does not prove the disease.<br><b>Which risk needs which checks:</b> <table class="cmp"><thead><tr><th>Risk</th><th>Who</th><th>Platelets</th></tr></thead><tbody><tr><th>Above 1%</th><td data-h="Who">Heparin after surgery</td><td data-h="Platelets">Every 2 to 3 days, day 4 to 14</td></tr><tr><th>0.1 to 1%</th><td data-h="Who">Enoxaparin after surgery, heparin on the ward</td><td data-h="Platelets">Every 2 to 3 days if easy</td></tr><tr><th>Below 0.1%</th><td data-h="Who">Enoxaparin on the ward</td><td data-h="Platelets">Not needed</td></tr></tbody></table>'},
      {t: 'The antibody wakes the platelets', d: '<b>What you see:</b> the platelets on the right turn into spiky stars and the count falls to 85,000.<br><b>Why:</b> the tail of the antibody fits a switch on the platelet and turns it on. Active platelets clump and are removed.<br><b>At the bedside:</b> the usual fall is <b>50% or more</b> from the highest value, often to 50,000 to 80,000. Compare with earlier counts. A fall from 400,000 to 180,000 counts too, although 180,000 is "normal".<br><b>Rarely below 20,000.</b> A lower count speaks for another cause: sepsis, DIC, or a drug such as vancomycin or eptifibatide.'},
      {t: 'Clots, not bleeding', d: '<b>What you see:</b> a clot fills the vessel at the bottom, although there are fewer platelets.<br><b>Why:</b> the platelets that are left are switched on and drive thrombin.<br><b>At the bedside:</b> up to half of untreated patients get a clot: leg veins, lungs, an artery of the leg, or a line that keeps blocking. <b>Low platelets and a new clot during heparin</b> means HIT until proven otherwise.<br><b>Where to look:</b> ultrasound of both legs, and of an arm with a line. Pain in the belly or back with low pressure can be a bleed into the adrenal glands after their vein has clotted: test cortisol and give hydrocortisone.'},
      {t: 'Score first, then test', d: '<b>What you see:</b> the note at the top: the <b>4T score</b> comes first.<br><b>The four Ts:</b> how far the count fell (<b>t</b>hrombocytopenia), <b>t</b>iming, <b>t</b>hrombosis, and o<b>t</b>her causes. Each gives 0 to 2 points.<br><b>How to use it:</b> 0 to 3 points: HIT is very unlikely, so no test is needed and heparin can stay. 4 or more: stop heparin, start another drug and send the PF4 antibody test. A second test (serotonin release) confirms it.<br><b>What the tests can do:</b> the PF4 test finds nearly all (99%), but half of the positives are not ill. The higher the optical density, the more likely the disease: below 1.0 unlikely, above 2.0 about 9 in 10.'},
      {t: 'Stopping heparin is not enough', d: '<b>What you see:</b> heparin is crossed out, but the clot is still there.<br><b>Why:</b> the antibody stays active for weeks. In the first month about half of the patients would still clot without another drug.<br><b>Two traps:</b> no <b>warfarin</b> until the count is above 150,000. Early on it can kill skin and limbs. And no platelet transfusion unless there is serious bleeding.<br><b>Do not forget:</b> flushes, coated catheters and dialysis circuits contain heparin too.<br><b>How long the danger lasts:</b> the antibodies vanish after 50 to 100 days. If warfarin has already been given, reverse it with vitamin K 5 to 10 mg.'}
    ],
    tx: {on: 'Stop heparin, start argatroban', at: 4, d: '<b>What changes:</b> no heparin means no new pairs. <b>Argatroban</b> blocks thrombin directly, and the clot can dissolve.<br><b>Which drug:</b> argatroban when the kidneys are weak, because the liver clears it. Bivalirudin when the liver is weak. Fondaparinux or a tablet such as rivaroxaban when the patient is stable.<br><b>What to expect:</b> platelets rise within days. Write "heparin allergy (HIT)" in the chart and tell the patient.<br><b>How to steer argatroban:</b> start with 2 mcg per kg a minute, only 0.5 with liver disease, heart failure or after heart surgery. aPTT after 2 hours, goal 1.5 to 3 times the starting value, at most 100 seconds.<br><b>Moving to a tablet:</b> when the patient is stable, rivaroxaban 15 mg twice a day or apixaban 10 mg twice a day with a clot.<br><b>Treat for</b> 3 months with a clot, and at least until platelets are normal without one.'},
    draw(G) {
      G.inblood({a: .26});
      const ctx = G.ctx, stop = G.tx;
      // complex formation
      const cx = 280, cy = 160;
      const hep = (x, y) => { ctx.save(); ctx.strokeStyle = '#2a5a70'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 7; k++) ctx.lineTo(x - 48 + k * 16, y + Math.sin(k * 1.9) * 9); ctx.stroke(); ctx.restore(); for (let k = 0; k < 7; k++) G.dot(x - 48 + k * 16, y + Math.sin(k * 1.9) * 9, 8.5, k % 2 ? '#8fd4e8' : '#f0e070', 0); }; if (G.on(0) <= .2) hep(cx - 60, cy); G.text(cx - 78, cy + 52, 'heparin', {fs: 13, col: '#8fd4e8'});
      if (G.on(0) <= .2) G.protein(cx + 70, cy, 32, '#e8b84a', {seed: 5}); G.text(cx + 78, cy + 52, 'PF4', {fs: 13, col: '#ffd166'});
      if (G.on(0) > .2) {
        const u = G.on(0);
        G.protein(cx + 70 - 70 * u, cy, 36, '#e8b84a', {seed: 5}); hep(cx - 60 + 60 * u, cy);
        if (u > .8) G.glow(cx, cy, 50, '#c9a8e8', .4);
      }
      // antibody
      if (G.on(1) > .05) {
        { const ax = cx, ay = cy - 58; for (const [p, q, r, an] of [[0, -4, 13, 1.57], [-20, -32, 14, .9], [20, -32, 14, 2.2], [0, 16, 11, 1.57]]) G.protein(ax + p, ay + q, r + 5, '#b08ae0', {ry: r * .72, rot: an, seed: 2, a: G.on(1)}); }
        G.label(cx, cy - 80, 'IgG, 5 to 10 days later', 300, 60, {a: G.only(1)});
      }
      // platelet activation
      const act = G.on(2) * (1 - stop * .8);
      for (let i = 0; i < 7; i++) {
        const x = 620 + (i % 4) * 90, y = 150 + Math.floor(i / 4) * 90;
        G.platelet(x, y, 25, act * (.6 + .4 * Math.sin(G.t * 3 + i)), 1);
        if (act > .3) G.glow(x, y, 32, '#ffd166', .25 * act);
      }
      G.text(760, 290, act > .3 ? 'platelets switched on through FcγRIIa' : 'platelets quiet', {fs: 15, col: act > .3 ? '#ffd166' : '#cfe3ee'});
      // count falling
      const plt = G.lerp(240, 85, G.on(2)) + stop * 90;
      G.bar(60, 300, 50, 200, plt / 300, plt < 100 ? '#ffd166' : '#7fe0a0', '');
      G.text(85, 528, 'platelets ' + plt.toFixed(0), {fs: 15, col: plt < 100 ? '#ffd166' : '#7fe0a0'});
      G.text(85, 282, 'falls by about half', {fs: 13, col: '#9fb3c2'});
      // thrombosis
      if (G.on(3) > .05) {
        const th = G.on(3) * (1 - stop * .7);
        const y = 420;
        G.tube(180, 960, y, 48, {wall: '#b8545a', lum: '#4a0e18', wt: 16}); G.flow(8, 33, u => [180 + u * 280, y + Math.sin(u * 9) * 24], .08, (x, yy, i) => G.rbc(x, yy, 13, i));
        G.clot(620, y, 165, 43, th, 5); for (let i = 0; i < 9; i++) G.platelet(500 + i * 30, y + (i % 3 - 1) * 16, 9, .8, th);
        G.label(620, y, 'DVT, PE, limb or line thrombosis', 620, 500, {a: th, col: '#ffb4b4'});
        G.text(300, y - 60, 'a low count that clots, and rarely bleeds', {fs: 16, col: '#ff8a8a', a: th});
      }
      if (G.on(4) > .1) G.text(500, 50, '4T score first \u00b7 low score makes HIT very unlikely', {fs: 16, col: '#7fd6e8', a: G.on(4)});
      if (G.on(5) > .1 || stop > .2) {
        blocked(G, 150, 160, Math.max(G.on(5), stop), 'all heparin stopped, flushes included');
        if (stop > .3) chip(G, 700, 540, 'argatroban running', {a: stop, col: '#2f6f55', edge: '#9ae6b4', glow: true});
        G.text(300, 570, 'no platelets, no warfarin until the count recovers', {fs: 15, col: '#ffd166', a: Math.max(G.on(5), stop)});
      }
    }
  });

  S({
    id: 'sample', src: [['Review of false potassium results, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37042478/'], ['Review of false low platelet counts, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12358786/'], ['European advice on the order of blood tubes, 2017', 'https://pubmed.ncbi.nlm.nih.gov/27444170/']], title: 'Before the result: what happens to the sample', lv: 'Cell', group: 'Laboratory',
    kw: /hemolyzed sample|hemolyzed|pseudohyperkalemia|artifact|artifact|clumping|drip arm|contaminat|EDTA|lipemic|repeat the sample/i,
    steps: [
      {t: 'What the lab measures', d: '<b>What you see:</b> a tube after spinning. The heavy red cells are at the bottom, a thin layer of white cells and platelets above them, and clear yellow <b>plasma</b> on top. The circle shows the same blood under the microscope.<br><b>Why it matters:</b> potassium, sodium and sugar are measured in the plasma. Everything that changes the blood between vein and machine changes the result.<br><b>Good to know:</b> most laboratory errors happen before the sample reaches the machine.<br><b>How long is too long:</b> the cells go on living. Glucose falls by about 5 to 7% an hour, and potassium rises after a few hours. The tube should be spun within 1 to 2 hours. A gray tube slows the loss of sugar, and ice works better.'},
      {t: 'Red cells burst in the tube', d: '<b>What you see:</b> the plasma is pink and the potassium reads 7.9. In the circle red cells have burst and release potassium (purple).<br><b>Why:</b> cells hold about 30 times more potassium than plasma. A thin needle, a hard pull on the syringe, shaking, or a clenched fist breaks them.<br><b>At the bedside:</b> the report says "<b>hemolyzed</b>". LDH and AST are falsely high too. If the EKG is normal, repeat it. If the EKG has changed or the kidneys have failed, treat first.<br><b>How to spot it:</b> the lab gives a hemolysis index. Here is the pattern: potassium high, LDH and AST high, but <b>creatinine and bicarbonate normal</b> and no reason for high potassium.<br><b>Another false high potassium:</b> platelets above 500,000 to 1,000,000 release it while clotting. Plasma instead of serum gives the true value.'},
      {t: 'Blood taken above a drip', d: '<b>What you see:</b> pale fluid from the IV bag has mixed in, and there are few red cells left.<br><b>How it looks in the results:</b> hemoglobin, potassium and calcium are all oddly low. Sodium, chloride or sugar match what is in the bag.<br><b>At the bedside:</b> a hemoglobin that fell by half in a patient who looks well should make you think of this. Use the other arm, or stop the drip for a few minutes and draw below it.<br><b>How much it takes:</b> only 10% IV fluid in the sample changes the results. With dextrose 5% the glucose jumps by about 500 mg/dL.<br><b>How to draw from a line:</b> stop all pumps for 2 minutes, draw off 5 to 10 mL (twice the volume of the line) first.'},
      {t: 'Platelets clump in the tube', d: '<b>What you see:</b> yellow platelets stick together. The machine counts each clump as one.<br><b>Why:</b> in about 1 in 1,000 people a substance in the purple tube (EDTA) makes platelets stick. It happens only in the tube.<br><b>At the bedside:</b> a report of 18,000 in someone without a single bruise. Ask for the blood film and a new sample in a <b>blue (citrate) tube</b>. Do not transfuse.<br><b>Counting again:</b> if citrate is used, multiply by 1.1, because the tube holds 10% fluid. If it clumps in citrate as well, count at once at body temperature or by eye in the film.'},
      {t: 'Too many white cells', d: '<b>What you see:</b> a thick pale layer of white cells in the tube, and purple leukemia cells in the circle.<br><b>What they do:</b> they keep using up sugar and oxygen in the tube, and fragile ones burst. So the sugar reads too low, the oxygen too low and the potassium too high.<br><b>At the bedside:</b> send the sample on ice, by hand and not through the tube system, and tell the lab. Compare with a finger-stick sugar and a pulse oximeter.<br><b>From how many:</b> above about 100,000 white cells per microliter. The arterial oxygen can fall by half within minutes ("oxygen thieves"). The pulse oximeter is right then.'},
      {t: 'Does it fit the patient?', d: '<b>What you see:</b> the first result and the repeated one side by side. The patient was the same all along.<br><b>What to ask:</b> Does it fit how the patient looks? Does it fit yesterday\'s result? Is the EKG changed? How was the sample taken?<br><b>At the bedside:</b> repeat a surprising result before you treat it, unless waiting is dangerous. Insulin for a false potassium can cause a real, dangerous drop in blood sugar.<br><b>The numbers that do not wait:</b> <table class="cmp"><thead><tr><th>Result</th><th>Do first</th></tr></thead><tbody><tr><th>Potassium above 6.5 with EKG changes</th><td data-h="Do first">Treat, then repeat</td></tr><tr><th>Glucose below 54 mg/dL</th><td data-h="Do first">Treat, finger-stick again</td></tr><tr><th>Hemoglobin below 7 in a bleeding patient</th><td data-h="Do first">Order blood, then repeat</td></tr><tr><th>Potassium 7.9, normal EKG, healthy kidneys</th><td data-h="Do first">Repeat first</td></tr></tbody></table>'}
    ],
    tx: {on: 'Take it again, properly', at: 1, d: '<b>What changes:</b> clear plasma and a potassium of 4.2.<br><b>How to take a good sample:</b> find a vein that fills well, leave the tourniquet on for less than a minute, no pumping with the fist, and let the tube fill by itself. Turn it gently 8 to 10 times, do not shake.<br><b>Order of tubes:</b> blood culture, blue, gold or red, green, purple, gray. The purple tube contains potassium, so it must not come before the chemistry tubes.<br><b>Label at the bedside,</b> with two marks of identity, before you leave the patient. A tube with the wrong name is worse than a broken one.<br><b>Fill the blue tube to the line:</b> with too little blood the INR and aPTT are falsely long.<br><b>Blood cultures:</b> two sets from two places, 8 to 10 mL in each bottle. One germ of the skin in one bottle is usually contamination.'},
    draw(G) {
      const {ctx} = G, st = G.step, fix = G.tx > .4 && st === 1; G.bg('#16222c', '#070c11');
      // the tube after the centrifuge: plasma on top, white cells and platelets in the middle, red cells below
      const pl = fix ? '#ecd890' : ['#ecd890', '#e2808c', '#f4ecd8', '#ecd890', '#f0e8c8', '#ecd890'][st], low = [0, 0, 90, 0, 0, 0][st], thick = st === 4 ? 46 : 12, x = 190, top = 60, bot = 540, r = 74;
      ctx.save(); const glass = d => { ctx.beginPath(); ctx.moveTo(x - r + d, top); ctx.lineTo(x - r + d, bot - r); ctx.arc(x, bot - r, r - d, Math.PI, 0, true); ctx.lineTo(x + r - d, top); ctx.closePath(); }, layer = (c, y, h) => { const g = ctx.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, G.mix(c, '#000000', .35)); g.addColorStop(.3, G.mix(c, '#ffffff', .22)); g.addColorStop(1, G.mix(c, '#000000', .4)); ctx.fillStyle = g; ctx.fillRect(x - r, y, 2 * r, h); };
      const yb = 318 + low; glass(0); ctx.fillStyle = 'rgba(200,225,240,.2)'; ctx.fill(); ctx.save(); glass(6); ctx.clip(); layer(pl, 130, yb - 130); layer('#efe8da', yb - thick, thick); layer('#8a1018', yb, 260); ctx.fillStyle = G.mix(pl, '#ffffff', .5); ctx.beginPath(); ctx.ellipse(x, 130, r - 6, 9, 0, 0, TAU); ctx.fill(); ctx.restore(); glass(0); ctx.strokeStyle = '#d8ecf6'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(x - r + 14, 80, 9, 380);
      const cap = ctx.createLinearGradient(x - r, 0, x + r, 0), cc = st === 3 || st === 4 ? '#7a4ab0' : '#3f9a58'; cap.addColorStop(0, G.mix(cc, '#000000', .3)); cap.addColorStop(.35, G.mix(cc, '#ffffff', .3)); cap.addColorStop(1, G.mix(cc, '#000000', .4)); ctx.fillStyle = cap; ctx.beginPath(); ctx.roundRect(x - r - 8, 10, 2 * r + 16, 62, 10); ctx.fill(); ctx.restore();
      if (st === 5) { // two results side by side
        for (const [X, t, rows, c] of [[330, 'First result', ['Potassium 7.9', 'Sample: hemolyzed', 'EKG: normal', 'No symptoms'], '#ff8a8a'], [665, 'Repeated sample', ['Potassium 4.2', 'Sample: clean', 'EKG: normal', 'No treatment needed'], '#7fe0a0']]) { ctx.fillStyle = 'rgba(8,16,22,.9)'; ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(X, 130, 310, 320, 18); ctx.fill(); ctx.stroke(); G.text(X + 155, 170, t, {fs: 20, col: c, w: 700}); rows.forEach((q, i) => G.text(X + 155, 230 + i * 56, q, {fs: 19})); } return; }
      // what a microscope shows in that tube
      const cx = 680, cy = 300, R = 252; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fillStyle = G.mix(pl, '#f8f0dc', .55); ctx.fill(); ctx.clip();
      const n = [34, 20, 9, 26, 12, 0][st] + (fix ? 14 : 0); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n) * (R - 26); G.rbc(cx + Math.cos(a) * q + Math.sin(G.t * .5 + i) * 4, cy + Math.sin(a) * q + Math.cos(G.t * .4 + i * 2) * 4, 34, i, '#d03a40'); }
      if (st === 1 && !fix) for (let i = 0; i < 8; i++) { const a = i * 2.4 + .8, q = 60 + G.hash(i) * 150, X = cx + Math.cos(a) * q, Y = cy + Math.sin(a) * q; ctx.strokeStyle = '#c05a62'; ctx.lineWidth = 4; ctx.setLineDash([22, 13]); ctx.beginPath(); ctx.ellipse(X, Y, 37, 30, i, 0, TAU); ctx.stroke(); ctx.setLineDash([]); G.flow(4, 50 + i, (u, k) => [X + Math.cos(k * 1.7 + i) * u * 84, Y + Math.sin(k * 1.7 + i) * u * 84], .16, (x2, y2, k, u) => G.ion(x2, y2, 'K', '#8a5ad0', 13, Math.min(1, (1 - u) * 3))); }
      if (st === 2) G.flow(34, 9, (u, i) => [cx + (G.hash(i) - .5) * 480, cy - R + u * 2 * R], .05, (x2, y2, i) => G.dot(x2, y2, 8, i % 3 ? '#58b4e0' : '#e0a030', 3));
      if (st === 3) for (const [X, Y, m] of [[600, 220, 11], [770, 390, 9], [720, 170, 7]]) for (let k = 0; k < m; k++) { const a = k * 2.4, q = Math.sqrt(k) * 17; G.platelet(X + Math.cos(a) * q, Y + Math.sin(a) * q, 17, .5, 1); }
      if (st === 4) for (let i = 0; i < 22; i++) { const a = i * 2.4 + 1, q = Math.sqrt((i + .5) / 22) * (R - 30); G.cell(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 42, 40, {fill: '#a08ad0', edge: '#4a2a78', nr: .72, seed: i, wob: .06}); }
      if (!st || fix) for (let i = 0; i < 7; i++) G.platelet(cx - 170 + i * 56, cy - 60 + G.hash(i) * 150, 12, 0, 1);
      ctx.restore(); ctx.strokeStyle = '#c8d4dc'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      if (!st) { G.label(x, 220, 'Plasma: tested here', 370, 130, {}); G.label(x, yb - 6, 'White cells, platelets', 370, 300, {}); G.label(x, 450, 'Red cells', 370, 480, {}); }
      if (st === 1) G.label(x, 220, fix ? 'Clear plasma, potassium 4.2' : 'Pink plasma, potassium 7.9', 360, 90, {col: fix ? '#9ae6b4' : '#ffb4b4'});
      if (st === 2) { ctx.save(); ctx.strokeStyle = '#bfe4f4'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(390, 120); ctx.bezierCurveTo(390, 200, 300, 40, 268, 40); ctx.stroke(); ctx.fillStyle = 'rgba(170,220,240,.75)'; ctx.strokeStyle = '#eaf6fb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(344, 8, 92, 116, 14); ctx.fill(); ctx.stroke(); ctx.restore(); G.label(390, 70, 'IV fluid mixed in', 370, 200, {}); G.label(x, 250, 'Too few red cells', 360, 540, {}); }
      if (st === 3) { G.label(600, 220, 'Clump counted as 1', 400, 90, {}); G.label(x, 200, 'Purple tube (EDTA)', 370, 560, {}); }
      if (st === 4) { G.label(x, yb - 22, 'Thick white cell layer', 370, 560, {}); G.label(680, 300, 'Leukemia cells use up sugar', 400, 60, {}); }
    }
  });

  S({
    id: 'dkacell', src: [['US and European consensus on diabetic emergencies, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/'], ['2024 consensus on diabetic emergencies in detail', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900/'], ['Pediatric diabetic ketoacidosis and cerebral edema: a systematic review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12597147/']], title: 'Diabetic ketoacidosis, from the inside of the cell', lv: 'Cell', group: 'Acid-base',
    kw: /DKA|ketoacidosis|ketone|insulin|beta-hydroxybutyrate|HHS|hyperglycaem|hyperglycem|osmotic diuresis/i,
    steps: [
      {t: 'Sugar outside, hunger inside', d: '<b>What you see:</b> the blood above the cell wall is full of sugar (yellow), 504 mg/dL. The blue-gray doors are shut and the muscle cell below gets almost none.<br><b>Why:</b> <b>insulin</b> is the key that opens these doors. Without it the cell starves in the middle of plenty, and the liver makes even more sugar because it believes that you are fasting.<br><b>At the bedside:</b> thirst, much urine and weight loss over days. In about a third of young people with type 1 diabetes this is the first sign of the disease.<br><b>How the doors work:</b> they are called GLUT4 and exist in muscle and fat. The brain and the liver have others that need no insulin.<br><b>Definition of DKA:</b> glucose 200 mg/dL or more (or known diabetes), ketones 3.0 mmol/L or more, and a pH below 7.3 or a bicarbonate below 18.'},
      {t: 'The liver turns fat into acid', d: '<b>What you see:</b> fat from the body reaches the liver, which turns yellow and sends out <b>ketones</b>. The pH falls to 7.08.<br><b>Why:</b> without insulin fat tissue breaks down without a brake. Ketones are an emergency fuel, but they are acids.<br><b>At the bedside:</b> the breath smells of fruit, breathing is deep and fast, the belly hurts. Measure <b>beta-hydroxybutyrate</b> in the blood. The urine test misses this main ketone. With SGLT2 drugs the sugar can be nearly normal.<br><b>How severe:</b> <table class="cmp"><thead><tr><th>Grade</th><th>pH</th><th>Bicarbonate</th><th>Alertness</th></tr></thead><tbody><tr><th>Mild</th><td data-h="pH">7.25 to 7.30</td><td data-h="Bicarbonate">15 to 18</td><td data-h="Alertness">Awake</td></tr><tr><th>Moderate</th><td data-h="pH">7.00 to 7.25</td><td data-h="Bicarbonate">10 to 15</td><td data-h="Alertness">Awake or drowsy</td></tr><tr><th>Severe</th><td data-h="pH">Below 7.00</td><td data-h="Bicarbonate">Below 10</td><td data-h="Alertness">Stupor or coma</td></tr></tbody></table> <b>Normal ketones</b> are below 0.6 mmol/L. Above 1.5 there is a risk of DKA, 3.0 or more is DKA.'},
      {t: 'Water and salt are lost', d: '<b>What you see:</b> sugar runs over into the urine and pulls water, sodium and potassium with it.<br><b>How much:</b> an adult loses about 6 liters of water. This makes the blood thicker, the kidneys weaker and the sugar even higher.<br><b>At the bedside:</b> sodium looks too low because sugar pulls water into the blood. Correct it: add 1.6 for every 100 mg/dL of sugar above 100. Here 504 adds about <b>6</b>.<br><b>How much is lost, for 70 kg:</b> water 6 to 7 liters, sodium 500 to 700 mEq, potassium 200 to 350 mEq.<br><b>Work it out:</b> (504 − 100) divided by 100 is about 4, times 1.6 is 6.5. A measured sodium of 131 is really about 137.<br><b>It should rise</b> as the glucose falls. If it does not, too much water is going in.'},
      {t: 'Potassium is the trap', d: '<b>What you see:</b> potassium in the blood is 5.4, but the body has lost a great deal of it into the urine.<br><b>Why it looks fine:</b> without insulin potassium leaves the cells and fills up the blood. As soon as insulin arrives it rushes back in, and the level can fall within an hour to a point where the heart fails.<br><b>At the bedside:</b> check potassium <b>before</b> insulin. Below 3.5: give potassium first and wait with insulin.<br><b>What to do at each level:</b> <table class="cmp"><thead><tr><th>Potassium</th><th>Do</th></tr></thead><tbody><tr><th>Below 3.5</th><td data-h="Do">10 to 20 mEq an hour, <b>no insulin</b> yet</td></tr><tr><th>3.5 to 5.0</th><td data-h="Do">Insulin, and 10 to 20 mEq in each liter</td></tr><tr><th>Above 5.0</th><td data-h="Do">Insulin, no potassium, check every 2 hours</td></tr></tbody></table>'},
      {t: 'The order of treatment', d: '<b>What you see:</b> the doors open, sugar enters the cell, and the numbers improve.<br><b>Step by step:</b> 1. Fluid: about 1 liter in the first hour. 2. Potassium in the fluid once it is 5.0 or less and urine is flowing. 3. Insulin into a vein, 0.1 unit per kg an hour. 4. When sugar is below 250, add <b>dextrose</b>, halve the insulin to 0.05 unit and keep it running.<br><b>Why add sugar to someone with high sugar:</b> the insulin is needed to stop the ketones, not only to lower the sugar.<br><b>Which fluid:</b> a balanced solution (lactated Ringer\'s) clears the acid somewhat faster than normal saline. 500 to 1,000 mL an hour in the first 2 to 4 hours, then 250 to 500. Less in heart or kidney failure.<br><b>A push of insulin first</b> (0.1 unit per kg) is not needed if the infusion starts at once.'},
      {t: 'When is it over?', d: '<b>What you see:</b> glucose 180, pH 7.35, bicarbonate 19, ketones 0.4. The liver has stopped making acid.<br><b>The rule:</b> ketones below 0.6 <b>and</b> a pH of 7.3 or more or a bicarbonate of 18 or more. A normal sugar alone is not enough.<br><b>Common mistake:</b> stopping the drip as soon as the sugar is fine. Give long-acting insulin under the skin <b>1 to 2 hours before</b> you stop it, or the ketones return.<br><b>How long it takes:</b> usually 10 to 18 hours.<br><b>After that the gap is normal but bicarbonate is still low:</b> this is usually chloride from saline, and it is harmless. It is no reason to go on with the insulin infusion.'}
    ],
    tx: {on: 'Fluid, potassium, insulin', at: 3, d: '<b>What changes:</b> the doors open, sugar goes in and the liver stops making ketones.<br><b>How fast it should go:</b> sugar down by 50 to 75 mg/dL an hour, bicarbonate up by about 3 an hour. Check glucose every hour, potassium and the gas every 2 to 4 hours.<br><b>Watch out for:</b> headache, drowsiness or a slow pulse, above all in children. This can be brain swelling. Also look for the trigger: infection, missed insulin, a heart attack.<br><b>If the glucose falls by less than 50 mg/dL in the first hour:</b> check the pump and the line, then double the rate.<br><b>Brain swelling in children</b> occurs in about 0.5 to 1 of 100, mostly 4 to 12 hours after the start. Mannitol 0.5 to 1 g per kg or 3% saline 2.5 to 5 mL per kg at once, before any scan.<br><b>Phosphate</b> only below 1.0 mg/dL. <b>Bicarbonate</b> only at a pH below 7.0.<br><b>Before going home:</b> why did it happen? Insulin access, a sick-day plan, ketone strips.<br><b>If the glucose falls by less than 50 mg/dL in the first hour:</b> check the pump and the line, then double the rate.<br><b>Brain swelling in children</b> occurs in about 0.5 to 1 of 100, mostly 4 to 12 hours after the start. Mannitol 0.5 to 1 g per kg or 3% saline 3 to 5 mL per kg at once, before any scan.<br><b>Phosphate</b> only below 1.0 mg/dL. <b>Bicarbonate</b> only at a pH below 7.0.<br><b>Before going home:</b> why did it happen? Insulin access, a sick-day plan, ketone strips.'},
    draw(G) {
      const {ctx} = G, h = Math.max(G.tx, G.on(5), G.on(4) * .45), open = G.clamp(h * 2.5), my = 200, f = (a, b) => a + (b - a) * h; G.bg('#2a1418', '#0a0507');
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 640, 400); ctx.clip(); let g = ctx.createLinearGradient(0, 0, 0, my); g.addColorStop(0, '#4a0e18'); g.addColorStop(1, '#6a1a26'); ctx.fillStyle = g; ctx.fillRect(0, 0, 640, my); G.flow(6, 172, (u, i) => [u * 760 - 60, 30 + G.hash(i) * 100], .03, (x, y, i) => G.rbc(x, y, 30, i, '#a82832', .75)); g = ctx.createLinearGradient(0, my, 0, 400); g.addColorStop(0, '#d89a92'); g.addColorStop(1, '#a86460'); ctx.fillStyle = g; ctx.fillRect(0, my, 640, 200);
      for (let i = 0; i < 9; i++) { ctx.fillStyle = '#a04a4c'; ctx.fillRect(i * 76 - 20, 352, 58, 14); ctx.fillRect(i * 76 + 6, 380, 58, 14); ctx.fillStyle = '#f0c8b8'; ctx.fillRect(i * 76 + 44, 348, 7, 22); }
      G.membrane(-10, my, 650, my, {th: 32, core: 'rgba(230,200,120,.3)', head: '#e6ba62'});
      const sug = (x, y, a = 1) => G.mol(x, y, 13, '#ffc93a', x * .02, a); G.swarm(Math.round(f(34, 13)), 2, 24, 60, 590, 104, (x, y) => sug(x, y)); G.swarm(Math.round(f(2, 13)), 7, 40, my + 44, 560, 90, (x, y) => sug(x, y));
      for (const x of [130, 320, 510]) { G.channel(x, my, {col: G.mix('#8a94a0', '#3f9ad8', open), open: open, h: 64, w: 50, x: open < .3}); if (open > .3) G.flow(3, 60 + x, u => [x, my - 56 + u * 112], .4, (X, Y) => sug(X, Y, open)); } ctx.restore();
      G.text(16, 24, 'Blood', {fs: 16, col: '#ffc4cc', al: 'left'}); G.text(16, 326, 'Muscle cell', {fs: 16, col: '#3a1414', al: 'left'}); G.label(320, my, open > .3 ? 'Insulin opens the doors' : 'No insulin: doors shut', 320, 290, {a: G.step === 0 || open > .3 ? 1 : 0, col: open > .3 ? '#9ae6b4' : '#ffb4b4'});
      // liver: fat in, ketones out
      const k = G.on(1); G.art('liver', 822, 112, 300, {tint: ['#e8a040', .28 * k * (1 - h)], a: .5 + .5 * k}); if (k > .03) { G.flow(9, 15, u => [990 - u * 110, 20 + u * 70], .2, (x, y, i, u) => G.dot(x, y, 9, '#f7d774', 5, k * (1 - h) * (1 - u * .5))); G.flow(13, 5, (u, i) => [760 - u * 160, 170 + u * 60 - (G.hash(i) - .5) * 60], .16, (x, y, i, u) => G.atoms(x, y, 13, 'CO2', k * (1 - h * .92) * Math.min(1, (1 - u) * 4), i)); G.label(700, 192, 'Ketones, which are acids', 806, 262, {a: G.only(1)}); G.label(930, 60, 'Fat from the body', 860, 20, {a: G.only(1)}); } else G.label(822, 112, 'Liver', 822, 220, {});
      // kidney: sugar drags water out
      const d = G.on(2); lay(G, .5 + .5 * d, () => { G.kidcut(84, 505, .72, {pipes: false}); G.tubule([[170, 510], [400, 510], [660, 510], [1020, 510]], 34, {wt: 24}); G.flow(16, 11, (u, i) => [180 + u * 860, 510 + (G.hash(i) - .5) * 40], .13 * (1 - h * .5), (x, y, i) => { if (d < .1 && i % 3) return; if (i % 4 === 0) sug(x, y, (1 - h) * d); else if (i % 4 === 1) G.ion(x, y, 'K', '#b48ae8', 13, d * (1 - h * .6)); else G.dot(x, y, 9, '#7fd6f8', 5, 1 - h * .4); }); }); G.label(560, 510, 'Sugar pulls water, sodium and potassium out', 560, 432, {a: G.only(2)});
      if (G.step < 3 && !G.tx) G.readout(655, 292, 330, [['Glucose 504 mg/dL', '#ff8a8a'], ...(k > .4 ? [['Ketones (BHB) 6.2 mmol/L', '#ff8a8a'], ['pH 7.08, bicarbonate 8', '#ff8a8a']] : [])], 16); else { const K = G.tx > .5 || G.step > 4 ? 4.1 : G.step === 4 ? 4.6 : 5.4, ok = '#7fe0a0', am = '#ffd166', bad = '#ff8a8a', q = (v, a, b) => v ? a : b; G.readout(655, 236, 330, [['Glucose ' + Math.round(f(504, 180)) + ' mg/dL', q(h > .9, ok, am)], ['pH ' + f(7.08, 7.35).toFixed(2) + ', bicarbonate ' + Math.round(f(8, 19)), q(h > .9, ok, bad)], ['Ketones (BHB) ' + f(6.2, .4).toFixed(1) + ' mmol/L', q(h > .9, ok, bad)], ['Potassium in blood ' + K.toFixed(1), G.step === 3 && !G.tx ? am : ok], [G.step === 3 && !G.tx ? 'Potassium in body: very low' : h > .9 ? 'Gap closed: it is over' : 'Insulin keeps running', G.step === 3 && !G.tx ? bad : ok]], 16); }
    }
  });
})();

// ---- which scene belongs to which case and which treatment ---------------
window.BSCENE_CASE = {
  ida: 'marrow', b12: 'marrow', acd: 'marrow', thal: 'marrow', aml: 'marrow', cll: 'marrow', myeloma: 'marrow',
  ttp: 'ttp', dic: 'dic', hit: 'hit', pe: 'lysis', aps: 'cascade', warfarin: 'cascade', doac: 'cascade',
  hemo: 'cascade', vitk: 'cascade', itp: 'plug', mtp: 'cascade', apl: 'dic',
  aiha: 'haemolysis', g6pd: 'g6pd', sickle: 'sickle', hlh: 'haemolysis',
  ahtr: 'ahtr', taco: 'ahtr', trali: 'ahtr', fnhtr: 'ahtr',
  dka: 'dkacell', hhs: 'dkacell', nagma: 'gap', vomit: 'gap', copd: 'buffer', refeed: 'kshift',
  hyperk: 'hyperk', siadh: 'osmo', addison: 'osmo', rhabdo: 'kshift', tls: 'tls',
  fneut: 'neut', sepsis: 'neut', dress: 'neut', asplenia: 'neut',
  alf: 'bili', cirrhosis: 'bili'
};
window.BSCENE_TX = {
  cagluc: 'hyperk', cagluc0: 'hyperk', insulin: 'kshift', insulinfirst: 'kshift', insulin2: 'dkacell', insulinlow: 'dkacell',
  insulinhigh: 'dkacell', salbutamol: 'kshift', dialysis: 'kshift', kayexalate0: 'kshift', kreplace: 'kshift', krep2: 'kshift',
  warf: 'cascade', warfalone: 'cascade', vitk: 'cascade', pcc: 'cascade', andexanet: 'cascade', doacaps: 'cascade',
  hep: 'cascade', lmwh: 'cascade', anticoag: 'cascade', factor8: 'cascade', emici: 'cascade', ffp: 'cascade', ffponly: 'cascade',
  txa: 'lysis', lytic0: 'lysis', ctpa: 'lysis',
  stopheparin: 'hit', argatroban: 'hit',
  ple: 'ttp', caplaci: 'ttp', exchange: 'sickle', hydroxyurea: 'sickle', o2: 'o2', titrateo2: 'o2', moreo2: 'o2',
  prbc: 'o2', prbcfast: 'o2', stoptx: 'ahtr', crossmatch: 'ahtr', bank: 'ahtr',
  iron: 'marrow', ironiv: 'marrow', b12im: 'marrow', folate: 'marrow', folate2: 'marrow', epo: 'marrow', gcsf: 'neut',
  abx: 'neut', abx2: 'neut', abxonly: 'neut', cultures: 'neut',
  steroid: 'haemolysis', steroid2: 'haemolysis', steroid3: 'haemolysis', ivig: 'plug', plt: 'plug', pltbleed: 'plug',
  rasburicase: 'tls', hydrate: 'tls',
  hypertonic: 'osmo', restrict: 'osmo', tolvap: 'osmo', fluids: 'dkacell', fluids2: 'dkacell', dextrose: 'dkacell',
  bicarb: 'buffer', balanced: 'gap', saline: 'gap', stopsaline: 'gap',
  drawless: 'sample', waitlab: 'sample', monitorq6: 'sample',
  scope: 'bili', nac2: 'bili', transplant: 'bili'
};
