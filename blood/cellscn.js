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
  window.BSCN = {vessel, cells, collagen, fibrin, chip, blocked};

  // ===========================================================================
  S({
    id: 'plug', title: 'Bleeding stops: the platelet plug', lv: 'Tissue', group: 'Clotting',
    kw: /platelet|bleed|hemostas|hemostas|plug|aspirin|ITP|purpura|petechia/i,
    src: 'Primary hemostasis: von Willebrand factor, GPIb, activation, GPIIb/IIIa.',
    steps: [
      {t: 'An intact vessel', d: 'Red cells stream past a smooth endothelial lining. Platelets drift at the edge and touch nothing: healthy endothelium actively keeps them asleep with prostacyclin and nitric oxide.'},
      {t: 'The wall tears', d: 'A cut opens the wall and blood starts to leave. Under the endothelium sits collagen, which the blood has never seen before.'},
      {t: 'von Willebrand factor tethers', d: 'vWF unrolls on the exposed collagen like flypaper. Platelets catch on it through their GPIb receptor. This is the only way a platelet can hold on against flowing blood, which is why von Willebrand disease bleeds from mucosa.'},
      {t: 'The platelet wakes up', d: 'A tethered platelet changes shape, throws out arms and empties its granules: ADP, serotonin and thromboxane A2. Those recruit the next platelets, so the process feeds itself.'},
      {t: 'They stick to each other', d: 'Activation flips GPIIb/IIIa into its sticky form. Fibrinogen bridges one platelet to the next, and the plug grows across the hole. This plug alone stops small bleeding: that is why a low platelet count shows up as petechiae and bruising.'},
      {t: 'Fibrin locks it down', d: 'Thrombin made on the platelet surface turns fibrinogen into fibrin, which nets the plug and traps red cells. Now the plug can hold against arterial pressure.'}
    ],
    tx: {on: 'Aspirin on board', at: 3, d: 'Aspirin blocks cyclo-oxygenase for the life of the platelet, so no thromboxane A2 is released. Recruitment is weak, the plug stays small and loose, and the bleeding time lengthens even though the platelet count and the clotting times are perfectly normal.'},
    draw(G) {
      const y = 300, r = 128, hx = 420, hw = 170;
      G.bg('#120a0d', '#05090d');
      vessel(G, y, r, {hole: G.on(1) > .3 ? {x: hx, w: hw * G.on(1)} : null});
      cells(G, y, r, 16, .07);
      if (G.on(1) > .2) collagen(G, hx, y + r, hw);
      // blood escaping
      if (G.on(1) > .3 && G.on(4) < .9) {
        const leak = G.on(1) * (1 - G.on(4) * .85);
        G.flow(10, 11, u => [hx + 20 + G.hash(u * 40) * hw * .7, y + r + u * 90], .5,
          (x, yy, i, u) => G.dot(x, yy + u * 20, 7 - u * 3, '#b01822', 0, leak * (1 - u)));
      }
      // vWF strings
      if (G.on(2) > .05) {
        const ctx = G.ctx; ctx.save(); ctx.globalAlpha = G.on(2); ctx.strokeStyle = '#7fd6e8'; ctx.lineWidth = 2.4;
        for (let i = 0; i < 5; i++) {
          const x0 = hx + 15 + i * 30;
          ctx.beginPath(); ctx.moveTo(x0, y + r);
          for (let s = 1; s <= 6; s++) ctx.lineTo(x0 + Math.sin(G.t * 1.6 + s + i) * 9, y + r - s * 11);
          ctx.stroke();
        }
        ctx.restore();
        G.label(hx + 60, y + r - 40, 'von Willebrand factor on collagen', 250, 530, {a: G.only(2) * .9 + G.on(3) * .4});
      }
      // platelets: free, tethered, activated, aggregated
      const act = G.on(3), agg = G.on(4);
      G.flow(7, 21, u => [u * (G.W + 100) - 50, y - r * .6 + Math.sin(u * 7) * 14], .06, (x, yy, i) => G.platelet(x, yy, 7, 0, 1 - agg * .4));
      for (let i = 0; i < 11; i++) {
        const u = i / 10, px = hx + 12 + u * (hw - 20) + Math.sin(G.t + i) * 2 * (1 - agg);
        const rest = y + r - 12 - G.hash(i * 3) * 10;
        const piled = y + r - 26 - Math.sin(u * Math.PI) * 46 - G.hash(i) * 8;
        const py = G.lerp(rest, piled, agg);
        if (G.on(2) * (i < 6 ? 1 : agg) < .05) continue;
        G.platelet(px, py, 8 + agg * 2, act * (.7 + .3 * Math.sin(G.t * 3 + i)), Math.min(1, G.on(2) * (i < 6 ? 1 : agg * 1.4)));
      }
      // granule release
      if (act > .1 && G.tx < .5) {
        G.swarm(16, 5, hx + 10, y + r - 90, hw, 70, (x, yy, i) => G.dot(x, yy, 3.6, i % 3 ? '#ffd166' : '#9ae6b4', 7, act * (1 - G.tx) * .9));
        G.label(hx + hw / 2, y + r - 70, 'ADP + thromboxane A2 call in more platelets', 700, 120, {a: G.only(3) * (1 - G.tx)});
      }
      if (G.tx > .2 && G.step >= 3) {
        blocked(G, hx + hw / 2, y + r - 86, G.tx, 'Aspirin: no thromboxane A2');
        G.text(G.W / 2, 560, 'Plug is small and loose \u00b7 platelet count and PT/APTT unchanged', {col: '#ffb4b4', fs: 15, a: G.tx});
      }
      // GPIIb/IIIa bridges
      if (agg > .2 && G.tx < .6) {
        const ctx = G.ctx; ctx.save(); ctx.globalAlpha = agg * (1 - G.tx * .6); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const x1 = hx + 20 + i * 14; ctx.beginPath(); ctx.moveTo(x1, y + r - 40 - G.hash(i) * 20); ctx.lineTo(x1 + 16, y + r - 34 - G.hash(i + 9) * 24); ctx.stroke(); }
        ctx.restore();
        G.label(hx + hw / 2, y + r - 60, 'GPIIb/IIIa + fibrinogen bridges', 820, 120, {a: G.only(4)});
      }
      fibrin(G, hx - 10, y + r - 90, hw + 20, 80, G.on(5) * (1 - G.tx * .4));
      if (G.on(5) > .2) G.label(hx + hw / 2, y + r - 70, 'Fibrin mesh, red cells trapped', 760, 540, {a: G.on(5) * .9});
      G.text(16, 36, G.step === 0 ? 'Endothelium keeps platelets asleep' : 'Injured vessel wall', {fs: 16, col: '#cfe3ee', al: 'left'});
    }
  });

  // ===========================================================================
  S({
    id: 'cascade', title: 'The clotting cascade, and where each drug cuts it', lv: 'Cell', group: 'Clotting',
    kw: /cascade|INR|PT\b|APTT|aPTT|warfarin|heparin|DOAC|apixaban|rivaroxaban|factor|thrombin|fibrin|hemophilia|hemophilia|vitamin K/i,
    src: 'Cell-based model: initiation on tissue factor, amplification on the platelet, propagation to a thrombin burst.',
    steps: [
      {t: 'Initiation on tissue factor', d: 'Tissue factor sits outside every vessel. When the wall breaks it meets factor VII, and the tiny amount of VIIa in blood switches on. TF/VIIa makes the first few molecules of Xa and thrombin: a spark, not a fire.'},
      {t: 'Amplification on the platelet', d: 'That first thrombin does not make much fibrin. It goes back and switches on the platelet and its cofactors, factors V and VIII, and factor XI. This is why hemophilia bleeds: without VIII or IX the spark never becomes a fire.'},
      {t: 'Propagation: the thrombin burst', d: 'On the activated platelet surface, IXa with VIIIa (the tenase complex) makes Xa fast, and Xa with Va (the prothrombinase complex) makes thrombin a thousand times faster. Calcium and the platelet phospholipid hold the complexes together.'},
      {t: 'Fibrin and factor XIII', d: 'Thrombin clips fibrinogen into fibrin, which polymerizes, and switches on factor XIII to cross-link it. The clot becomes tough and resists plasmin.'},
      {t: 'What the laboratory sees', d: 'PT/INR watches the tissue factor arm (VII, then X, V, II, fibrinogen). aPTT watches the contact arm (XII, XI, IX, VIII, then the same common path). A long aPTT that corrects on mixing means a missing factor; one that does not correct means an inhibitor.'},
      {t: 'Where the drugs cut', d: 'Warfarin starves the liver of vitamin K, so II, VII, IX and X are made without their calcium hooks: PT rises first because factor VII has the shortest half-life. Heparin works through antithrombin on Xa and thrombin. Apixaban and rivaroxaban block Xa directly, dabigatran blocks thrombin.'}
    ],
    tx: {on: 'Give warfarin', at: 4, d: 'Vitamin K dependent factors fall over days, not minutes, and the INR rises. Protein C falls first, which is why bridging matters early. Vitamin K reverses it slowly; four-factor prothrombin complex concentrate replaces the missing factors in minutes when someone is bleeding.'},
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
        G.swarm(Math.round(30 * C), 7, 560, 120, 380, 260, (x, y, i) => G.protein(x, y, 11, '#f06a86', {seed: i % 3 + 1, a: C}));
        G.label(760, 180, 'thrombin burst: a thousand times faster', 700, 90, {a: G.only(2)});
      }
      // fibrin
      if (D > .05) {
        fibrin(G, 60, 60, 880, 440, D * .5, '#e8e0cf');
        chip(G, 500, 160, 'fibrinogen \u2192 fibrin', {a: D, col: '#5a5340', edge: '#e8e0cf'});
        chip(G, 500, 96, 'XIIIa cross-links', {a: D * G.on(3), col: '#5a5340', edge: '#e8e0cf'});
      }
      // lab arms
      if (E > .05) {
        ctx.save(); ctx.globalAlpha = E * .9;
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(70, 80, 330, 200, 14) : ctx.rect(70, 80, 330, 200); ctx.stroke();
        ctx.strokeStyle = '#7fd6e8';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(600, 250, 330, 240, 14) : ctx.rect(600, 250, 330, 240); ctx.stroke();
        ctx.restore();
        G.text(235, 70, 'PT / INR watches this arm', {fs: 15, col: '#ffd166', a: E});
        G.text(765, 240, 'aPTT watches this arm', {fs: 15, col: '#7fd6e8', a: E});
      }
      // drug cuts
      if (F > .05 || G.tx > .05) {
        const w = Math.max(F, G.tx);
        blocked(G, 150, 236, w * (G.tx > .3 ? 1 : .7), G.tx > .3 ? 'Warfarin: II, VII, IX, X made useless' : 'Xa inhibitors');
        blocked(G, 360, 236, w * .8, 'thrombin inhibitors');
        G.text(500, 600 - 16, 'Heparin works through antithrombin \u00b7 apixaban and rivaroxaban hit Xa \u00b7 dabigatran hits thrombin', {fs: 14, col: '#cfe3ee', a: F});
      }
      if (G.tx > .3) G.text(500, 36, 'INR rising \u00b7 factor VII falls first \u00b7 protein C falls first too', {fs: 16, col: '#ffb4b4', a: G.tx});
    }
  });

  // ===========================================================================
  S({
    id: 'lysis', title: 'Breaking the clot down, and what D-dimer means', lv: 'Tissue', group: 'Clotting',
    kw: /fibrinolysis|D-dimer|plasmin|tPA|alteplase|tranexamic|lysis|PE\b|pulmonary embol/i,
    steps: [
      {t: 'A clot has formed', d: 'Fibrin strands hold a mesh of red cells and platelets in the vessel. Useful over a wound, dangerous inside a deep vein.'},
      {t: 'Plasminogen is already inside', d: 'Plasminogen was caught in the mesh while the clot formed. It sits there inert, waiting for an activator. This is why lysis works from inside the clot rather than from the blood.'},
      {t: 'Endothelium releases tPA', d: 'The vessel lining releases tissue plasminogen activator, which only works efficiently when bound to fibrin. Plasminogen becomes plasmin exactly where the clot is.'},
      {t: 'Plasmin chews the mesh', d: 'Plasmin cuts fibrin into fragments. The cross-linked pieces released are D-dimers, which is why D-dimer rises whenever a clot is being broken down anywhere: clot, surgery, pregnancy, infection, cancer.'},
      {t: 'Why a negative D-dimer helps', d: 'The test is sensitive and not specific. In someone with a low pre-test probability a normal D-dimer safely rules a clot out; a raised one proves nothing on its own and needs imaging.'}
    ],
    tx: {on: 'Give tranexamic acid', at: 3, d: 'Tranexamic acid blocks the lysine sites plasminogen uses to dock onto fibrin, so plasmin never forms on the clot. Breakdown stops and the clot holds. That is the point in trauma and heavy bleeding, and the reason it is the wrong drug when the clot is the problem.'},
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
  const {vessel, cells, fibrin, chip, blocked} = window.BSCN;

  S({
    id: 'ttp', title: 'TTP: strings of vWF shredding red cells', lv: 'Tissue', group: 'Red cells',
    kw: /TTP|thrombotic thrombocytopenic|ADAMTS13|schistocyte|microangiopath|MAHA|HUS|caplacizumab|plasma exchange/i,
    src: 'Microangiopathic hemolysis: ADAMTS13 deficiency, platelet-rich microthrombi, mechanical red cell damage.',
    steps: [
      {t: 'Normally ADAMTS13 trims vWF', d: 'The endothelium releases enormous strings of von Willebrand factor. The enzyme ADAMTS13 cuts them down to size within seconds, so platelets never get a chance to stick.'},
      {t: 'The enzyme is missing', d: 'In TTP an autoantibody wipes out ADAMTS13 activity, usually to under 10%. The giant strings stay anchored to the endothelium and wave in the bloodstream.'},
      {t: 'Platelets are caught', d: 'Platelets pile onto the strings all through the small vessels. The platelet count falls fast because they are being consumed, not destroyed by an antibody, and the clotting times stay normal because the cascade is not involved.'},
      {t: 'Red cells are sliced', d: 'Red cells driven through these strands at arterial speed are cut apart. The fragments are schistocytes. Hemoglobin and LDH pour out, haptoglobin is mopped up to nothing, and bilirubin rises.'},
      {t: 'Organs behind the blockage', d: 'Brain, kidney and heart sit downstream of thousands of tiny plugs: confusion, a rising creatinine, a rising troponin. Fever completes the classic pentad, but waiting for all five costs lives.'},
      {t: 'It is an emergency', d: 'Plasma exchange replaces ADAMTS13 and removes the antibody, and it turned a disease that killed nine in ten into one most people survive. Steroids and caplacizumab are added; platelets are withheld unless there is life-threatening bleeding.'}
    ],
    tx: {on: 'Plasma exchange + caplacizumab', at: 3, d: 'Exchange gives back the missing enzyme and takes away the antibody, so the strings are trimmed and the microthrombi dissolve. Caplacizumab blocks the vWF A1 domain so platelets cannot dock in the first place; the count recovers within days and the fragments disappear.'},
    draw(G) {
      G.bg('#120b14', '#05090d');
      const y = 300, r = 120, heal = G.tx;
      vessel(G, y, r, {wall: '#6d3a58', lum: '#20101c'});
      const ctx = G.ctx;
      // vWF strings from the top wall
      const nStr = 6;
      for (let i = 0; i < nStr; i++) {
        const x0 = 120 + i * 145, len = G.lerp(60, r * 1.7, Math.min(1, G.on(1) + .15)) * (1 - heal * .8);
        const a = Math.max(G.on(0) * .5, G.on(1)) * (1 - heal * .75);
        if (a < .04) continue;
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#8fd4e8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x0, y - r);
        for (let s = 1; s <= 8; s++) ctx.lineTo(x0 + Math.sin(G.t * 2 + s * .7 + i) * 13, y - r + s * len / 8);
        ctx.stroke(); ctx.restore();
        // platelets stuck on the strings
        if (G.on(2) > .05) for (let k = 0; k < 4; k++) {
          const s = 2 + k * 1.6;
          G.platelet(x0 + Math.sin(G.t * 2 + s * .7 + i) * 13, y - r + s * len / 8, 8, .8, G.on(2) * (1 - heal));
        }
      }
      if (G.only(0) > .1) {
        chip(G, 500, 80, 'ADAMTS13 trims them', {a: G.only(0), col: '#2f6f55', edge: '#9ae6b4'});
      }
      if (G.on(1) > .1 && heal < .5) blocked(G, 500, 80, G.on(1) * (1 - heal), 'ADAMTS13 activity under 10%');
      if (heal > .3) chip(G, 500, 80, 'ADAMTS13 replaced', {a: heal, col: '#2f6f55', edge: '#9ae6b4', glow: true});
      // red cells, some sliced
      const frag = G.on(3) * (1 - heal * .9);
      G.flow(13, 3, u => [u * (G.W + 120) - 60, y + Math.sin(u * 9 + 3) * r * .5], .09, (x, yy, i) => {
        const hit = i % 3 === 0 && frag > .2 && x > 160;
        if (!hit) return G.rbc(x, yy, 16, Math.sin(G.t + i) * .4, '#c8242c');
        // two fragments with a torn edge
        ctx.save(); ctx.globalAlpha = 1; ctx.translate(x, yy); ctx.rotate(Math.sin(G.t + i) * .6);
        for (const s of [-1, 1]) {
          ctx.save(); ctx.translate(s * 8 * frag, s * 3);
          ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(s * 11, -3); ctx.lineTo(s * 5, 4); ctx.lineTo(s * 12, 11); ctx.lineTo(0, 12); ctx.closePath();
          ctx.fillStyle = '#b4202a'; ctx.fill(); ctx.strokeStyle = '#7a1018'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
        }
        ctx.restore();
      });
      if (G.only(3) > .1) G.label(300, y + 70, 'schistocytes: red cells cut on the strands', 620, 500, {a: G.only(3)});
      // labs panel
      if (G.on(3) > .2) {
        const v = k => ({plt: .12, ldh: .95, hapt: .04, bili: .7})[k];
        const h = heal;
        G.bar(50, 440, 40, 96, G.lerp(v('plt'), .55, h), '#ffd166', 'platelets');
        G.bar(134, 440, 40, 96, G.lerp(v('ldh'), .3, h), '#ff8a8a', 'LDH');
        G.bar(218, 440, 40, 96, G.lerp(v('hapt'), .6, h), '#7fd6e8', 'hapto');
        G.text(154, 422, 'what the labs do', {fs: 13, col: '#cfe3ee'});
      }
      if (G.on(4) > .1) {
        for (const [x, lab] of [[250, 'brain: confusion'], [520, 'kidney: creatinine up'], [800, 'heart: troponin up']])
          G.label(x, y - r - 28, lab, x, 60, {a: G.on(4) * (1 - heal * .8), col: '#ffb4b4'});
      }
      if (G.on(5) > .2 && heal < .3) G.text(560, 570, 'Withhold platelet transfusion unless there is life-threatening bleeding', {fs: 15, col: '#ffb4b4', a: G.on(5)});
      if (heal > .4) G.text(560, 570, 'Strings trimmed \u00b7 platelets released \u00b7 fragments clearing', {fs: 16, col: '#7fe0a0', a: heal});
    }
  });

  S({
    id: 'dic', title: 'DIC: clotting everywhere, then bleeding everywhere', lv: 'Tissue', group: 'Clotting',
    kw: /DIC|disseminated intravascular|consumptive|sepsis|fibrinogen|placental abruption|APL/i,
    steps: [
      {t: 'A trigger floods the blood with tissue factor', d: 'Sepsis, major trauma, an abruption or acute promyelocytic leukemia dumps tissue factor into the circulation. The cascade starts everywhere at once instead of at one wound.'},
      {t: 'Microthrombi fill the small vessels', d: 'Fibrin and platelets plug capillaries throughout the body. Fingers, toes and kidneys ischemic; red cells shear on the strands, so schistocytes appear here as well.'},
      {t: 'The factory runs dry', d: 'Platelets, fibrinogen and factors V and VIII are consumed faster than the liver and marrow can replace them. Platelet count falls, PT and aPTT lengthen, fibrinogen drops. A falling fibrinogen is the most useful single trend.'},
      {t: 'Fibrinolysis kicks in', d: 'Plasmin attacks the fibrin that is everywhere, and D-dimer climbs. Now the patient has no clotting factors left and an active lysis system, so the needle sites and the mouth start to ooze.'},
      {t: 'Treat the cause first', d: 'No product fixes DIC while the trigger runs. Treat the sepsis, deliver the baby, give ATRA for APL. Replace only what is low in someone who is bleeding: platelets, cryoprecipitate or fibrinogen concentrate, fresh frozen plasma.'}
    ],
    tx: {on: 'Treat the trigger + replace', at: 3, d: 'With the source controlled, tissue factor stops arriving, consumption slows, and the marrow and liver catch up. Fibrinogen and platelets rise, the PT shortens and the oozing settles. Replacement alone, without source control, simply feeds the fire.'},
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
    id: 'haemolysis', title: 'Where red cells die, and what the labs show', lv: 'Cell', group: 'Red cells',
    kw: /hemolysis|hemolysis|haptoglobin|LDH|bilirubin|Coombs|AIHA|spherocyt|reticulocyt|jaundice/i,
    steps: [
      {t: 'A red cell lives 120 days', d: 'No nucleus, no mitochondria: it cannot repair itself. It stiffens with age and the spleen pulls it out of circulation. Around one percent of red cells is replaced every day.'},
      {t: 'Outside the vessel: the spleen', d: 'In extravascular hemolysis the spleen eats cells that are coated with antibody or misshapen. Hemoglobin is broken down inside the macrophage, so unconjugated bilirubin and LDH rise, but free hemoglobin never reaches the plasma in quantity.'},
      {t: 'Inside the vessel: lysis in the blood', d: 'In intravascular hemolysis the cell bursts where it flows. Free hemoglobin spills into plasma, haptoglobin binds it and is cleared, so haptoglobin falls to nothing. When haptoglobin is saturated, hemoglobin reaches the urine.'},
      {t: 'The marrow answers', d: 'Erythropoietin rises and the marrow pushes out reticulocytes, bigger and bluer than mature cells. A reticulocyte count that is not raised after a few days means the marrow cannot answer: iron, B12, folate or marrow failure.'},
      {t: 'Reading the panel', d: 'Hemolysis is LDH up, haptoglobin down, unconjugated bilirubin up, reticulocytes up. The direct antiglobulin test then splits it: positive means antibody-mediated, negative sends you to the film, the shape, the enzymes and the valves.'}
    ],
    tx: {on: 'Steroids for warm AIHA', at: 4, d: 'Prednisone reduces antibody production and, faster than that, blunts the splenic macrophage Fc receptors, so coated cells survive. Hemoglobin starts to rise over days, LDH and bilirubin settle, and the reticulocyte count stays high while the marrow catches up.'},
    draw(G) {
      G.bg('#0f1016', '#05090d');
      const ctx = G.ctx;
      // left: spleen; right: vessel
      const sx = 250, sy = 300;
      if (G.on(1) > .05) {
        G.glow(sx, sy, 190, '#7a2f3f', .35 * G.on(1));
        G.art('spleen', 105, 110, 150, {a: G.on(1)}); ctx.save(); ctx.globalAlpha *= G.on(1); ctx.strokeStyle = 'rgba(240,180,192,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(130, 150); ctx.lineTo(170, 215); ctx.stroke(); ctx.beginPath(); ctx.arc(sx, sy, 178, 0, G.TAU); ctx.save(); ctx.clip(); G.tissue(sx - 180, sy - 180, 360, 360, '#8a2c3a', 4, 90); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = 90 + (i * 37) % 88; G.rbc(sx + Math.cos(a) * q, sy + Math.sin(a) * q, 13, i, '#9a202c', .75); } ctx.restore(); ctx.strokeStyle = '#e0a0ac'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); G.cell(sx - 18, sy + 6, 118, 96, {fill: '#c8b4d8', edge: '#7a5a9a', nr: .3, nx: -.45, ny: .1, seed: 4, wob: .06, alpha: G.on(1)}); for (let i = 0; i < 3; i++) { G.dot(sx - 10 + i * 24, sy + 50 - i * 9, 14, '#8a5a9a', 0, .7 * G.on(1)); G.rbc(sx - 10 + i * 24, sy + 50 - i * 9, 8, i, '#a02832', .8 * G.on(1)); }
        G.text(105, 30, 'spleen', {fs: 17, col: '#f0b4c0', a: G.on(1)});
        G.text(sx, sy + 200, 'macrophage in the spleen', {fs: 14, col: '#e8d8f4', a: G.on(1)});
        // antibody-coated cell being eaten
        const eat = (Math.sin(G.t * .9) * .5 + .5);
        const cx = sx + 148 - eat * 110, cy = sy - 10;
        G.rbc(cx, cy, 18 * (1 - eat * .55), 0, '#c8242c', G.on(1) * (1 - G.tx * .7));
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; G.dot(cx + Math.cos(a) * 20, cy + Math.sin(a) * 15, 4, '#7fd6e8', 5, G.on(1) * (1 - G.tx * .6)); }
        G.label(cx, cy - 26, 'antibody-coated red cell', 420, 120, {a: G.only(1)});
        if (G.tx > .3) blocked(G, sx + 50, sy + 40, G.tx, 'steroids blunt the macrophage');
      }
      const vy = 300, vr = 70;
      ctx.save(); ctx.globalAlpha = .95;
      G.tube(490, 1010, vy, vr, {wall: '#b8545a', lum: '#4a0e18', wt: 24});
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
        G.text(750, vy + vr + 52, 'haptoglobin mops it up and is cleared \u2192 haptoglobin falls to zero', {fs: 14, col: '#cfe3ee', a: G.on(2)});
      }
      // marrow answer: reticulocytes
      if (G.on(3) > .05) {
        G.flow(7, 13, u => [40 + u * 520, 520 - Math.sin(u * 3.1) * 40], .12, (x, y, i) => {
          G.rbc(x, y, 17, i, '#b0506a', G.on(3));
          G.dot(x - 4, y - 3, 4, '#7fa8e8', 4, G.on(3) * .8);
        });
        G.label(300, 520, 'reticulocytes: bigger, bluer, straight from the marrow', 300, 560, {a: G.only(3)});
      }
      if (G.on(4) > .1) {
        const h = G.tx;
        G.bar(880, 380, 34, 140, G.lerp(.92, .4, h), '#ff8a8a', 'LDH');
        G.bar(922, 380, 34, 140, G.lerp(.05, .5, h), '#7fd6e8', 'hapto');
        G.bar(964, 380, 34, 140, G.lerp(.8, .35, h), '#ffd166', 'bili');
        G.text(500, 44, 'LDH up \u00b7 haptoglobin down \u00b7 unconjugated bilirubin up \u00b7 reticulocytes up', {fs: 16, col: '#cfe3ee', a: G.on(4)});
      }
    }
  });
})();

// ---- acid-base, electrolytes and oxygen -----------------------------------
(() => {
  const SC = window.CellScenes = window.CellScenes || [];
  const S = o => SC.push(Object.assign({sim: 'blood'}, o));
  const {chip, blocked} = window.BSCN;

  S({
    id: 'buffer', title: 'Acid arrives: buffering, then the lungs', lv: 'Cell', group: 'Acid-base',
    kw: /acidosis|alkalosis|bicarbonate|pH|buffer|Winters|compensation|CO2|lactate|ketoacid|DKA/i,
    src: 'The bicarbonate buffer, respiratory compensation and why the expected PaCO2 matters.',
    steps: [
      {t: 'The buffer sits ready', d: 'Bicarbonate and carbon dioxide are in equilibrium through carbonic acid. The pH depends only on their ratio, not on either value alone: this is the Henderson-Hasselbalch equation in one picture.'},
      {t: 'Acid is produced', d: 'Ketoacids in diabetic ketoacidosis, lactate in shock, or acid retained by failing kidneys. Each hydrogen ion arrives looking for something to soak it up.'},
      {t: 'Bicarbonate takes the hit', d: 'Hydrogen joins bicarbonate to make carbonic acid, which splits into water and carbon dioxide. The bicarbonate level falls, which is exactly what a low bicarbonate on the panel is telling you: it has been spent.'},
      {t: 'The lungs blow it off', d: 'Chemoreceptors sense the acid and drive respiration. Deep sighing Kussmaul breathing clears carbon dioxide, which pulls the reaction further and keeps the pH closer to normal. This starts within minutes and is maximal in about a day.'},
      {t: 'Is the compensation right?', d: 'Expected PaCO2 is roughly 1.5 times the bicarbonate plus 8, give or take 2. Higher than expected means a second problem, a respiratory acidosis: a tiring patient. Lower means a respiratory alkalosis on top, often sepsis or pain.'},
      {t: 'The kidney finishes the job', d: 'Over days the kidney excretes the acid load as ammonium and regenerates bicarbonate. Fast buffering buys time; only the kidney and the liver actually remove the acid.'}
    ],
    tx: {on: 'Fix the cause (insulin, fluids)', at: 2, d: 'Insulin stops ketone production and lets the liver burn the ketones already made, regenerating bicarbonate. Fluids restore perfusion so lactate is cleared. The gap closes, bicarbonate climbs back, and the breathing settles. Bicarbonate from a bottle is rarely the answer: it buys numbers, not time.'},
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
    id: 'gap', title: 'The anion gap: what is taking bicarbonate\u2019s place', lv: 'Cell', group: 'Acid-base',
    kw: /anion gap|delta ratio|NAGMA|normal anion gap|RTA|diarrhea|diarrhea|unmeasured|albumin correct/i,
    steps: [
      {t: 'Blood is electrically neutral', d: 'Every positive charge is matched by a negative one. The laboratory measures sodium on one side and chloride and bicarbonate on the other, and the difference, the anion gap, is simply the anions nobody measured: mostly albumin, with phosphate, sulfate and lactate.'},
      {t: 'Acid displaces bicarbonate', d: 'Add an acid such as lactate or a ketoacid. Hydrogen is soaked up by bicarbonate, which disappears, while the acid\u2019s own anion stays behind unmeasured. Bicarbonate falls, the unmeasured anion rises, and the gap widens.'},
      {t: 'Or chloride takes its place', d: 'Lose bicarbonate through diarrhea or a renal tubular acidosis, or pour in saline, and chloride rises to fill the space. Bicarbonate is low but the gap is normal: a hyperchloremic acidosis. The urine anion gap then separates gut losses from renal ones.'},
      {t: 'Correct for albumin', d: 'Albumin carries most of the gap. In a sick patient with an albumin of 2.0 g/dL, the gap looks four to five points lower than it really is, so add 2.5 for every 1 g/dL the albumin is below 4 g/dL. A missed wide gap hides in a low albumin.'},
      {t: 'The delta ratio', d: 'Compare how far the gap has risen with how far bicarbonate has fallen. About one to one is a pure high gap acidosis. Much less than one means a normal gap acidosis as well; much more than one means a metabolic alkalosis is hiding underneath, such as the vomiting that started the illness.'}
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
    id: 'kshift', title: 'Potassium: 98% of it is hiding inside cells', lv: 'Cell', group: 'Electrolytes',
    kw: /potassium|hyperkalaem|hyperkalem|hypokalaem|hypokalem|insulin|albuterol|albuterol|Na.K.ATPase|K\+/i,
    steps: [
      {t: 'Where potassium lives', d: 'Only about 2% of body potassium is in the blood. The sodium-potassium pump keeps the rest inside cells, three sodium out for two potassium in, which is also what sets the resting membrane voltage.'},
      {t: 'A serum level is a window, not a total', d: 'Someone can be profoundly depleted with a normal level, or have a frightening level with normal total body potassium. What moved it is usually a shift, not a gain or a loss.'},
      {t: 'Acidosis pushes it out', d: 'In acidosis hydrogen moves into cells and potassium comes out to keep the charge balanced. Insulin deficiency does the same. This is why someone in diabetic ketoacidosis often arrives hyperkalemic while being severely potassium depleted.'},
      {t: 'Insulin and beta-2 push it back', d: 'Insulin drives the pump, and so do albuterol and epinephrine. Potassium moves into cells within 15 to 30 minutes. Nothing has been removed from the body: the level will drift back up if the cause is untreated.'},
      {t: 'Removing it takes longer', d: 'Only the kidney, the gut or dialysis takes potassium out. Loop diuretics with fluid, potassium binders, and dialysis when the kidney cannot. Plan the shift and the removal at the same time.'}
    ],
    tx: {on: 'Insulin with dextrose', at: 2, d: 'Insulin activates the pump and potassium moves into cells within about 15 minutes, lasting a few hours. Dextrose goes with it to stop the glucose falling; check the glucose hourly, because late hypoglycemia is the usual complication. Total body potassium has not changed.'},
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
    id: 'hyperk', title: 'Hyperkalemia at the myocyte, and what calcium does', lv: 'Cell', group: 'Electrolytes',
    kw: /hyperkalaem|hyperkalem|peaked T|calcium gluconate|sine wave|ECG|membrane potential|arrest/i,
    steps: [
      {t: 'The resting voltage drifts up', d: 'The cell sits at about minus 90 millivolts because potassium leaks out down a steep gradient. Raise the potassium outside and the gradient flattens, so the resting voltage becomes less negative.'},
      {t: 'Repolarization speeds up first', d: 'Potassium channels conduct better in a high-potassium bath, so the cell repolarizes fast. On the ECG that is the tall, narrow, peaked T wave: the earliest change, and not a reliable one.'},
      {t: 'Sodium channels stop resetting', d: 'A less negative resting voltage leaves sodium channels stuck inactivated. Fewer are available, the upstroke is slower, conduction drags: the P wave flattens and disappears and the QRS widens.'},
      {t: 'The sine wave', d: 'A wide QRS merging into the T wave is the last picture before ventricular fibrillation or asystole. At this point minutes matter and the number on the gas is less important than the tracing.'},
      {t: 'Calcium changes nothing and saves the day', d: 'Calcium raises the threshold voltage back away from the resting voltage, so the cell can fire properly again. The potassium is untouched. It works in 1 to 3 minutes and lasts 30 to 60, which is exactly the time you need for insulin, and for whatever will actually remove the potassium.'}
    ],
    tx: {on: 'Calcium gluconate', at: 2, d: 'The gap between the resting voltage and the threshold is restored, sodium channels recover, the QRS narrows and the rhythm stabilizes, usually within minutes. Nothing has been shifted or removed, so it must be followed by insulin and dextrose and by a plan to clear the potassium.'},
    draw(G) {
      G.bg('#0d0f16', '#05090d'); { const im = window.MyoSheet && window.MyoSheet({h: 62, seed: 5}); if (im) { G.ctx.save(); G.ctx.beginPath(); G.ctx.rect(0, 130, 505, 276); G.ctx.clip(); G.ctx.drawImage(im, 0, 0, 1000, 600); G.ctx.fillStyle = 'rgba(16,8,16,.55)'; G.ctx.fillRect(0, 130, 505, 276); G.ctx.restore(); } }
      const k = G.lerp(4.2, 7.6, G.on(0) + G.on(1) * .3);
      const sev = G.clamp((k - 5) / 2.6) * (1 - G.tx * .8);
      // myocyte
      const cx = 270, cy = 270;
      G.cell(cx, cy, 205, 98, {fill: G.mix('#b4555f', '#7a3f8a', sev * .5), edge: '#e8a0b0', wob: .05});
      G.text(cx, cy + 118, 'cardiac myocyte', {fs: 16, col: '#f0b4c0'});
      // voltage scale
      const vx = 540, v0 = 180, v1 = 420;
      const rest = G.lerp(-90, -62, sev), thr = G.lerp(-70, -70 + G.tx * 22, 1);
      const yFor = v => v1 - (v + 100) / 60 * (v1 - v0);
      G.ctx.save(); G.ctx.strokeStyle = '#3a4f5e'; G.ctx.lineWidth = 2;
      G.ctx.beginPath(); G.ctx.moveTo(vx, v0); G.ctx.lineTo(vx, v1); G.ctx.stroke(); G.ctx.restore();
      for (const [v, col, lab] of [[rest, '#8fd4e8', 'resting ' + rest.toFixed(0) + ' mV'], [thr, '#ffd166', 'threshold ' + thr.toFixed(0) + ' mV']]) {
        G.ctx.save(); G.ctx.strokeStyle = col; G.ctx.lineWidth = 3; G.ctx.beginPath();
        G.ctx.moveTo(vx - 70, yFor(v)); G.ctx.lineTo(vx + 90, yFor(v)); G.ctx.stroke(); G.ctx.restore();
        G.text(vx + 180, yFor(v), lab, {fs: 14, col});
      }
      G.text(vx + 120, v0 - 40, 'the gap that lets the cell fire', {fs: 14, col: '#cfe3ee'});
      // potassium outside
      G.swarm(Math.round(8 + sev * 22), 3, 60, 72, 400, 86, (x, y) => G.ion(x, y, 'K', '#c9a8e8', 10, .9));
      G.text(700, 56, 'K\u207a ' + k.toFixed(1) + ' mEq/L', {fs: 22, col: sev > .5 ? '#ff8a8a' : '#e8f6fa'});
      // ECG strip
      const ey = 492, ew = 900, ex = 50;
      G.ctx.save(); G.ctx.strokeStyle = 'rgba(255,90,90,.18)'; G.ctx.lineWidth = 1;
      for (let i = 0; i <= 18; i++) { G.ctx.beginPath(); G.ctx.moveTo(ex + i * ew / 18, ey - 60); G.ctx.lineTo(ex + i * ew / 18, ey + 60); G.ctx.stroke(); }
      G.ctx.restore();
      const wide = sev;
      G.wave(ex, ey, ew, 54, u => {
        const beats = 4; const p = (u * beats + G.t * .45) % 1;
        const pw = (1 - wide) * .9;
        let v = 0;
        if (p < .14) v += pw * .16 * Math.sin(p / .14 * Math.PI);           // P wave fades
        if (p > .18 && p < .18 + .07 + wide * .16) {                         // QRS widens
          const q = (p - .18) / (.07 + wide * .16); v += Math.sin(q * Math.PI) * (1 - wide * .25);
        }
        const tw = .18 + wide * .5, tc = .42 + wide * .12;
        v += tw * Math.exp(-Math.pow((p - tc) / (.07 - wide * .02 + .02), 2));
        if (wide > .8) v = Math.sin((u * 3 + G.t * .5) * Math.PI * 2) * .7;   // sine wave
        return v;
      }, sev > .8 ? '#ff5a5a' : sev > .45 ? '#ffd166' : '#5fe08a', 3);
      G.text(500, ey + 80, sev > .8 ? 'sine wave: arrest is next' : sev > .45 ? 'P wave gone, QRS widening' : sev > .2 ? 'peaked T waves' : 'normal complexes', {fs: 17, col: sev > .45 ? '#ff8a8a' : '#cfe3ee'});
      if (G.tx > .2) {
        chip(G, 800, 120, 'calcium gluconate', {a: G.tx, col: '#2f6f55', edge: '#9ae6b4', glow: true});
        G.text(800, 162, 'threshold pushed back up \u00b7 K\u207a unchanged', {fs: 14, col: '#9ae6b4', a: G.tx});
        G.text(800, 186, 'works in 1\u20133 min, lasts 30\u201360', {fs: 14, col: '#9ae6b4', a: G.tx});
      }
    }
  });

  S({
    id: 'osmo', title: 'Sodium is about water, and the brain pays for it', lv: 'Cell', group: 'Electrolytes',
    kw: /sodium|hyponatraem|hyponatrem|hypernatraem|SIADH|osmolality|ADH|vasopressin|hypertonic|osmotic demyelination/i,
    steps: [
      {t: 'Sodium measures water, not salt', d: 'The number tells you how much water the sodium is dissolved in. Most hyponatremia is too much water, not too little salt, which is why the treatment is usually about water.'},
      {t: 'ADH holds water back', d: 'Vasopressin opens aquaporin channels in the collecting duct, so water returns to the blood and the urine concentrates. Pain, nausea, lung and brain disease and many drugs switch it on when it should be off: that is SIADH, and the giveaway is concentrated urine with a high urine sodium while the plasma is dilute.'},
      {t: 'Water follows into brain cells', d: 'Plasma becomes hypotonic, so water moves into cells by osmosis. In a skull that cannot expand, swelling means headache, nausea, confusion, and at the extreme seizures and coning.'},
      {t: 'The brain adapts over days', d: 'Within 48 hours brain cells pump out organic osmolytes to shrink back to size. This is why chronic hyponatremia can be remarkably well tolerated, and exactly why it is dangerous to correct quickly.'},
      {t: 'Correct slowly, except when fitting', d: 'Raise sodium by no more than 10 to 12 mEq/L in 24 hours, or 8 if high risk. Faster and the adapted cells, now short of osmolytes, lose water and the myelin is damaged: osmotic demyelination, days later, often irreversible. Someone actively seizing gets 100 mL of hypertonic saline to lift the sodium 4 to 6 mEq/L and stop the fit, then the slow plan resumes.'}
    ],
    tx: {on: '3% saline, 100 mL bolus', at: 2, d: 'A small bolus pulls water back out of brain cells within minutes and buys a 4 to 6 mEq/L rise, enough to stop seizures. It is a rescue, not a correction: after it, the rate is capped again, sodium is checked every 2 hours, and desmopressin is held ready to re-lower if the correction overshoots.'},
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
    id: 'o2', title: 'Hemoglobin picking up and letting go of oxygen', lv: 'Cell', group: 'Gas',
    kw: /oxygen|saturation|SaO2|PaO2|Bohr|2,3-DPG|dissociation|P\/F|A-a|hypoxaem|hypoxem|anemia/i,
    steps: [
      {t: 'Four seats for oxygen', d: '<b>What you see:</b> one hemoglobin molecule, the red protein that fills a red blood cell. It is built from four chains, and each chain holds one oxygen molecule on an iron atom.<br><b>Why it matters:</b> the seats help each other. The first oxygen binds slowly. Once it is in, the whole molecule changes shape and the next ones bind easily. In the same way, once one leaves, the others leave more easily. So hemoglobin fills up completely in the lung and still lets go in the body.'},
      {t: 'In the lung: all seats fill', d: '<b>What you see:</b> in the lung the oxygen pressure is about 100 mmHg, and nearly all seats are taken: 97 to 98%. That percentage is the <b>saturation</b>, the number a finger clip shows.<br><b>Why the flat top matters:</b> the pressure can fall from 100 to 60 and the saturation only drops to about 90%. That protects you, but it also hides trouble: a lung can lose a lot of its function before the finger clip shows it. Below 60 the curve is steep and saturation falls fast.'},
      {t: 'In the body: oxygen gets off', d: '<b>What you see:</b> around resting cells the oxygen pressure is about 40 mmHg, so hemoglobin gives up about one seat in four. The blood that returns to the heart is still about 75% full.<br><b>Why it matters:</b> those 75% are a reserve. When the heart pumps less or the body needs more, cells take more oxygen from each drop of blood, and the saturation of the returning blood falls. A low value there is a warning that too little oxygen is being delivered.'},
      {t: 'The curve can move', d: '<b>To the right, oxygen gets off more easily:</b> heat, acid, much carbon dioxide and much 2,3-DPG (a substance in red cells that rises at high altitude and in long-lasting anemia). A working muscle makes just these conditions, so it gets more oxygen. The part played by acid and carbon dioxide is the <b>Bohr effect</b>.<br><b>To the left, oxygen is held tighter:</b> cold, a high pH, stored blood and carbon monoxide. The saturation can look fine while the cells get less.'},
      {t: 'Saturation is not the whole story', d: '<b>What you see:</b> on the left normal blood that is only 90% saturated. On the right blood with very few red cells that is 100% saturated. The left one carries more than twice as much oxygen.<br><b>How to work it out:</b> oxygen in 100 mL of blood = hemoglobin × 1.34 × saturation. That is 15 × 1.34 × 0.90 = 18 mL on the left and 6 × 1.34 × 1.00 = 8 mL on the right.<br><b>At the bedside:</b> a normal finger clip never rules out too little oxygen in someone who is bleeding or very pale. Check the hemoglobin and how well the heart pumps.'}
    ],
    tx: {on: 'Transfuse one unit', at: 4, d: 'One unit of red cells raises hemoglobin by about 1 g/dL in an adult who is not bleeding, here from 6 to 7. The blood now carries 9.4 mL of oxygen in 100 mL instead of 8. The saturation does not change at all, so the monitor looks the same while more oxygen reaches the cells.'},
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
  const {chip, blocked, vessel, cells} = window.BSCN;

  S({
    id: 'marrow', title: 'Making a red cell, and what stops the line', lv: 'Tissue', group: 'Marrow',
    kw: /marrow|erythropoie|EPO|erythropoietin|reticulocyt|B12|folate|megaloblast|aplastic|iron|anemia|anemia/i,
    steps: [
      {t: 'The kidney counts oxygen', d: 'Cells in the renal cortex sense how much oxygen reaches them and release erythropoietin. Lose kidney tissue and the signal goes with it, which is why anemia is part of chronic kidney disease.'},
      {t: 'The line in the marrow', d: 'A stem cell becomes a proerythroblast, then divides down through smaller and smaller cells, loading hemoglobin at every step and finally throwing out its nucleus. Four to five days from start to a reticulocyte.'},
      {t: 'Iron is the bottleneck', d: 'Each cell needs iron for heme. Short of iron, the cells divide one extra time before they are full, so they come out small and pale: a low MCV with a low MCH. Ferritin is low, transferrin saturation is low, and the red cell distribution width is wide because new small cells mix with old normal ones.'},
      {t: 'B12 and folate run the copier', d: 'They are needed to make DNA. Without them the nucleus lags behind a cytoplasm that keeps growing, so cells come out large: a high MCV, oval macrocytes and hypersegmented neutrophils on the film. The marrow is busy but the cells die before they leave, so the reticulocyte count stays low and LDH and bilirubin rise.'},
      {t: 'Reticulocytes answer the question', d: 'After bleeding or hemolysis a healthy marrow lifts the reticulocyte count within 3 to 5 days. A low count then means the marrow cannot answer: missing iron, B12 or folate, suppressed by inflammation or kidney disease, or crowded out.'},
      {t: 'When the marrow is crowded out', d: 'Leukemia, myeloma, fibrosis or metastasis leaves no room, and all three lines fall at once. A pancytopenia with blasts, tear-drop cells or a leucoerythroblastic film is a marrow problem until the marrow is looked at.'}
    ],
    tx: {on: 'Iron replacement', at: 2, d: 'Oral iron on alternate days is better absorbed than daily, because each dose raises hepcidin for about a day. Intravenous iron when the gut will not do it. The reticulocytes rise within a week and hemoglobin by about 1 g/dL every two weeks; the MCV stays low for months while the old small cells are still in circulation.'},
    draw(G) {
      G.bg('#140e10', '#05090d'); const ctx = G.ctx; G.bonecut(-20, 205, 1040, 215, {}); ctx.fillStyle = 'rgba(48,8,14,.62)'; ctx.fillRect(0, 228, 1000, 169);
      // kidney + EPO
      if (G.on(0) > .05) {
        G.kidcut(100, 95, .48, {});
        G.text(60, 186, 'kidney', {fs: 14, col: '#d8a080', a: G.on(0)});
        G.flow(7, 2, u => [150 + u * 180, 110 + u * 60 + Math.sin(u * 6) * 30], .3, (x, y, i, u) => G.dot(x, y, 6, '#9ae6b4', 7, G.on(0) * (1 - u * .3)));
        G.label(230, 110, 'erythropoietin', 330, 60, {a: G.only(0)});
      }
      // the production line
      const stages = [
        ['proerythroblast', 54, '#8a4a5a', true],
        ['basophilic', 46, '#8a3f5f', true],
        ['polychromatic', 40, '#a04a52', true],
        ['orthochromatic', 34, '#b84a46', true],
        ['reticulocyte', 28, '#c05058', false],
        ['red cell', 26, '#c8242c', false]
      ];
      const lim = G.step <= 1 ? 6 : 6;
      stages.forEach(([n, r, col, nuc], i) => {
        const x = 150 + i * 145, y = 300, a = G.on(1) * G.clamp((G.t * .8 - i * .25) / 1.5 + .3);
        if (a < .05) return;
        const small = G.on(2) * (1 - G.tx) * (i > 2 ? .34 : .12);
        const big = G.on(3) * (i > 1 ? .3 : .12);
        const rr = r * (1 - small + big);
        if (nuc) G.cell(x, y, rr, rr * .95, {fill: col, edge: '#e8a0b0', nr: G.on(3) > .3 ? .52 : .42, wob: .05, alpha: a});
        else G.rbc(x, y, rr * 1.12, 0, G.mix(col, G.on(2) > .3 ? '#e8b0b0' : col, G.on(2) * (1 - G.tx)), a);
        G.text(x, y + 72, n, {fs: 12.5, col: '#cfe3ee', a});
        if (i < 5) G.arrow(x + rr + 6, y, x + 145 - r - 10, y, 'rgba(200,220,235,.6)', 2.5, a);
      });
      G.text(560, 186, '4 to 5 days from stem cell to reticulocyte', {fs: 15, col: '#9fb3c2', a: G.on(1)});
      // iron supply
      if (G.on(2) > .05) {
        const flowA = G.on(2) * (G.tx > .3 ? 1 : .22);
        G.flow(10, 8, u => [60 + u * 820, 470 - Math.sin(u * 3) * 24], .22, (x, y, i, u) => G.ion(x, y, 'Fe', '#e8a24a', 11, flowA));
        G.text(500, 510, G.tx > .3 ? 'iron replaced: cells fill properly again' : 'iron short: an extra division, so small and pale cells', {fs: 16, col: G.tx > .3 ? '#7fe0a0' : '#ffd166', a: G.on(2)});
        if (G.tx < .3) blocked(G, 760, 470, G.on(2) * .8);
        G.bar(930, 300, 30, 120, G.lerp(.08, .55, G.tx), '#e8a24a', 'ferritin');
      }
      if (G.on(3) > .05) {
        chip(G, 180, 548, 'B12 / folate: DNA', {a: G.on(3), col: '#6b3f8a', edge: '#c9a8e8'});
        G.text(600, 548, 'nucleus lags, cytoplasm grows \u2192 big oval cells, hypersegmented neutrophils', {fs: 15, col: '#c9a8e8', a: G.on(3)});
      }
      if (G.on(4) > .1) {
        G.bar(60, 300, 34, 150, G.tx > .3 ? .8 : .12, '#7fd6e8', 'retics');
        G.text(540, 34, 'A marrow that can answer lifts the reticulocytes in 3 to 5 days', {fs: 16, col: '#7fd6e8', a: G.on(4)});
      }
      if (G.on(5) > .1) {
        G.swarm(16, 21, 120, 250, 760, 120, (x, y, i) => G.cell(x, y, 26, 24, {fill: '#5f5f8a', edge: '#b0b0e8', nr: .6, alpha: G.on(5) * .9, wob: .07, seed: i}));
        G.text(540, 66, 'crowded out: blasts fill the marrow and all three lines fall', {fs: 17, col: '#c9a8e8', a: G.on(5)});
      }
    }
  });

  S({
    id: 'neut', title: 'Infection: what the white cell count is telling you', lv: 'Tissue', group: 'White cells',
    kw: /neutrophil|white cell|WCC|WBC|left shift|band|sepsis|infection|neutropen|G-CSF|toxic granulation|ANC/i,
    steps: [
      {t: 'Rolling along the wall', d: 'Neutrophils are not evenly mixed in blood. Half of them are stuck lightly to vessel walls, the marginated pool. Epinephrine, exercise or steroids knock them off and the count jumps within minutes with no infection at all.'},
      {t: 'The alarm', d: 'Bacteria and damaged tissue release signals, and endothelium near the infection puts out selectins and ICAM. Neutrophils slow, roll, stick firmly and then squeeze between the cells of the wall.'},
      {t: 'Into the tissue', d: 'They crawl up the chemical gradient to the bacteria, swallow them, and kill them with an oxidative burst and granule enzymes. Dead neutrophils and bacteria are pus.'},
      {t: 'The marrow empties its shelf', d: 'The marrow releases its storage pool, including immature band forms: a left shift. On the film the cells look angry, with toxic granulation and vacuoles. This is the picture of an acute bacterial response.'},
      {t: 'When the count falls instead', d: 'Overwhelming sepsis, chemotherapy or marrow failure drops the count. What matters is the absolute neutrophil count, not the total white cells: below 1.0 is risky, below 0.5 is febrile neutropenia, an emergency where antibiotics go in within the hour and before the source is known.'},
      {t: 'Reading the differential', d: 'Neutrophils for bacteria and stress, lymphocytes for viruses and for the chronic leukemias, eosinophils for allergy, drugs and parasites, monocytes for chronic infection and recovery, basophils rarely and never ignore them in a myeloproliferative picture.'}
    ],
    tx: {on: 'Antibiotics within the hour', at: 4, d: 'In febrile neutropenia survival falls with every hour of delay. Broad cover goes in after cultures but without waiting for them, with the central line considered as the source. G-CSF shortens the neutropenia in selected patients but does not replace the antibiotic.'},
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
      G.text(500, 36, 'neutrophils ' + anc.toFixed(1) + ' \u00d7 10\u2079/L', {fs: 20, col: anc < .5 ? '#ff8a8a' : anc > 12 ? '#ffd166' : '#e8f6fa'});
      if (G.on(4) > .2) {
        G.text(694, 58, 'under 0.5: febrile neutropenia \u00b7 antibiotics within the hour', {fs: 16, col: '#ff8a8a', a: G.on(4), al: 'left', box: [690, 4, 994, 114], ln: 3});
        if (G.tx > .3) chip(G, 840, 146, 'antibiotics in', {a: G.tx, col: '#2f6f55', edge: '#9ae6b4', glow: true});
      }
      if (G.on(5) > .1) G.text(500, 570, 'neutrophils bacterial \u00b7 lymphocytes viral \u00b7 eosinophils allergy, drugs, parasites \u00b7 monocytes chronic', {fs: 14.5, col: '#cfe3ee', a: G.on(5)});
    }
  });

  S({
    id: 'tls', title: 'Tumor lysis: a million cells bursting at once', lv: 'Cell', group: 'Marrow',
    kw: /tumor lysis|tumor lysis|TLS|urate|uric acid|rasburicase|phosphate|hyperkalemia after chemo|allopurinol/i,
    steps: [
      {t: 'Cells full of potassium, phosphate and nucleic acid', d: 'A bulky, fast-growing leukemia or lymphoma holds an enormous mass of cells. Everything that is normally kept inside them is about to arrive in the blood at once.'},
      {t: 'Treatment kills them all together', d: 'Within hours of the first chemotherapy, and sometimes before any treatment at all, the cells rupture. Potassium, phosphate and nucleic acids pour out.'},
      {t: 'Four numbers move together', d: 'Potassium up, phosphate up, urate up and calcium down, because the phosphate binds it. Calcium falling with phosphate rising is the pairing that gives it away.'},
      {t: 'The kidney blocks', d: 'Urate crystals and calcium phosphate precipitate in the tubules. Urine output falls, creatinine climbs, and the potassium that the kidney should be clearing stays in the blood: the arrhythmia risk rises steeply.'},
      {t: 'Prevent rather than treat', d: 'Fluids first and plenty of them, allopurinol for those at lower risk, rasburicase when the urate is already high or the burden is large. Do not give calcium for a low calcium unless it is causing symptoms, because it adds to the precipitation. Dialysis when the potassium or the kidney will not come back.'}
    ],
    tx: {on: 'Fluids + rasburicase', at: 3, d: 'Rasburicase is the enzyme other mammals have and we lost: it converts urate into allantoin, which is far more soluble, and the urate falls within hours rather than days. Generous fluid keeps the tubules flushed. Check G6PD first, because rasburicase causes hemolysis in those who are deficient.'},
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
    id: 'ahtr', title: 'The wrong unit of blood', lv: 'Cell', group: 'Transfusion',
    kw: /transfusion|ABO|hemolytic reaction|hemolytic reaction|AHTR|TRALI|TACO|febrile reaction|crossmatch|wrong blood/i,
    steps: [
      {t: 'Antibodies that were always there', d: 'A group O person carries anti-A and anti-B from infancy without ever meeting those cells. They are IgM, they fix complement, and they act immediately: this is why ABO mismatch is violent while other red cell antibodies take days.'},
      {t: 'Complement punches holes', d: 'IgM binds the donor cells and drives complement all the way to the membrane attack complex. The donor cells burst inside the vessel within minutes of the transfusion starting.'},
      {t: 'The patient knows first', d: 'Fever, rigors, loin or chest pain, dark urine, a feeling of doom, hypotension. In an anesthetized patient the first sign may be oozing from the wound and a falling pressure. Stop the transfusion at the first sign and keep the line open with saline.'},
      {t: 'Three organs in trouble', d: 'Free hemoglobin and stroma trigger DIC, so bleeding starts. Hypotension and pigment damage the kidney. Potassium from the burst cells adds an arrhythmia risk.'},
      {t: 'What separates the reactions', d: 'Fever with rigors alone and nothing else is usually a febrile non-hemolytic reaction. Breathlessness with a raised pressure and a wet chest within hours is circulatory overload. Breathlessness with a normal pressure and white lungs within six hours is TRALI. Hemolysis with a positive antiglobulin test and a clerical error is the one that kills quickest.'}
    ],
    tx: {on: 'Stop it, fluids, support', at: 2, d: 'Stopping the unit is the treatment that matters most; everything else supports. Saline to keep the kidneys perfused and the pressure up, the unit and a new sample back to the laboratory, and the identity of the patient and the bag checked against each other. Most of these events start as a clerical error, not an immunological one.'},
    draw(G) {
      G.bg('#140a0c', '#05090d');
      const ctx = G.ctx, y = 300, r = 100, stop = G.tx;
      G.tube(0, 1000, y, r, {wall: '#7d3a44', lum: '#2a0d12', wt: 12});
      // bag and line
      ctx.save(); ctx.globalAlpha = stop > .4 ? .35 : 1;
      ctx.fillStyle = '#8a1620'; ctx.strokeStyle = '#cfd8e0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(40, 40, 110, 150, 12) : ctx.rect(40, 40, 110, 150); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#cfd8e0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(95, 190); ctx.lineTo(95, y - r); ctx.stroke();
      ctx.restore();
      G.text(95, 214, stop > .4 ? 'STOPPED' : 'group A unit', {fs: 15, col: stop > .4 ? '#7fe0a0' : '#ff8a8a'});
      if (stop < .4) G.flow(6, 2, u => [95, 200 + u * (y - r - 200)], .5, (x, yy, i, u) => G.dot(x, yy, 5, '#c01824', 0, 1 - stop));
      // recipient cells and donor cells
      cells(G, y, r, 8, .07, {r: 15});
      const lysed = G.on(1) * (1 - stop * .7);
      for (let i = 0; i < 9; i++) {
        const u = ((G.hash(i) + G.t * .05) % 1), x = 120 + u * 820, yy = y + Math.sin(u * 7 + i) * r * .5;
        if (lysed < .2) { G.rbc(x, yy, 15, i, '#e06a74'); continue; }
        const ph = (G.t * .5 + i * .2) % 1;
        if (ph < .45) {
          G.rbc(x, yy, 15, i, '#e06a74', 1 - ph);
          for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; G.dot(x + Math.cos(a) * 19, yy + Math.sin(a) * 15, 4, '#8fd4e8', 5, lysed); }
        } else { G.glow(x, yy, 44, '#ff6a6a', .45 * (1 - ph) * lysed); }
      }
      if (G.only(0) > .1) G.label(500, y - 60, 'anti-A and anti-B were there all along', 520, 90, {a: G.only(0)});
      if (G.on(1) > .2) G.label(620, y + 50, 'complement: membrane attack complex', 640, 540, {a: G.only(1) * (1 - stop * .6)});
      // symptoms
      if (G.on(2) > .05) {
        const s = G.on(2) * (1 - stop * .5);
        ['fever and rigors', 'loin and chest pain', 'dark urine', 'hypotension', 'a feeling of doom'].forEach((t, i) =>
          G.text(880, 100 + i * 34, t, {fs: 15, col: '#ff8a8a', a: s, al: 'right'}));
      }
      if (G.on(3) > .05) {
        ['DIC and bleeding', 'acute kidney injury', 'hyperkalemia'].forEach((t, i) =>
          chip(G, 180 + i * 300, 490, t, {a: G.on(3) * (1 - stop * .6), col: '#7a2f3f', edge: '#ff9aa6'}));
      }
      if (G.on(4) > .1) G.text(500, 560, 'fever alone: febrile \u00b7 wet and hypertensive: TACO \u00b7 white lungs, normal pressure: TRALI', {fs: 14.5, col: '#cfe3ee', a: G.on(4)});
      if (stop > .3) G.text(500, 44, 'Unit stopped \u00b7 saline running \u00b7 bag and patient identity re-checked', {fs: 16, col: '#7fe0a0', a: stop});
    }
  });

  S({
    id: 'sickle', title: 'Sickle cell: hemoglobin that crystallizes', lv: 'Cell', group: 'Red cells',
    kw: /sickle|HbS|vaso-occlusive|crisis|acute chest|exchange transfusion|hydroxyurea|hydroxyurea/i,
    steps: [
      {t: 'One amino acid', d: 'Valine replaces glutamate at position 6 of the beta chain. Oxygenated, HbS behaves almost normally. Deoxygenated, the valine slots into a pocket on a neighboring molecule and the chains polymerize into stiff fibers.'},
      {t: 'The cell deforms', d: 'The fibers stretch the cell into a crescent. Early on it springs back when it is re-oxygenated, but each cycle damages the membrane until some cells stay sickled for good.'},
      {t: 'Small vessels block', d: 'Stiff cells, a sticky endothelium and activated white cells jam the microcirculation. The tissue behind it is starved, which is the pain: bone, chest, abdomen, spleen, and in the brain a stroke.'},
      {t: 'The cycle feeds itself', d: 'Ischemia means more acid and less oxygen, which makes more cells sickle. Cold, dehydration, infection and hypoxia all push the same way, which is why warmth, fluid, oxygen and treating infection matter as much as the analgesia.'},
      {t: 'Hemolysis in the background', d: 'These cells survive 10 to 20 days instead of 120. Reticulocytes are always high, bilirubin and LDH are always up, and pigment gallstones are common. A sudden fall in hemoglobin with a reticulocyte count that collapses is parvovirus B19 shutting the marrow down.'},
      {t: 'What actually changes the disease', d: 'Hydroxyurea raises fetal hemoglobin, which will not polymerize, and cuts crises and chest syndrome. Exchange transfusion lowers the HbS fraction quickly for stroke, acute chest or before major surgery. Simple top-up transfusion raises viscosity and can make a crisis worse.'}
    ],
    tx: {on: 'Oxygen, warmth, fluid, analgesia', at: 2, d: 'Each of these removes one of the things that drives polymerization. Cells unsickle, the blocked vessels open, and the pain settles. None of it treats the gene: the effect lasts only as long as the oxygen, warmth and hydration do.'},
    draw(G) {
      G.bg('#1c0c10', '#080406'); G.tissue(0, 290, 1000, 310, G.mix('#8a4a4c', '#4a3a4a', G.on(2) * (1 - G.tx * .85)), 7, 160);
      const ctx = G.ctx, deox = G.clamp(G.on(0) + G.on(2) * .5 - G.tx * .8), sick = G.clamp(G.on(1) + G.on(2) * .4 - G.tx * .75);
      // molecule panel
      ctx.save(); ctx.globalAlpha = .9;
      for (let i = 0; i < 8; i++) { const j = deox > .3, x = j ? 60 + i * 44 : 80 + (i % 4) * 78, y = j ? 116 + (i % 2) * 40 : 78 + Math.floor(i / 4) * 78; G.hemo(x, y, 31, j ? 0 : 4); } if (deox > .3) for (let i = 0; i < 8; i++) G.hemo(82 + i * 44, 76 + (i % 2) * 40, 31, 0);
      ctx.restore();
      G.text(200, 220, deox > .3 ? 'deoxygenated HbS polymerizes' : 'oxygenated HbS behaves normally', {fs: 15, col: deox > .3 ? '#ffd166' : '#7fe0a0'});
      // capillary with sickled cells
      const y = 390, r = 44;
      G.tube(-10, 1010, y, r + 8, {wall: '#c86a6c', lum: '#4a0e18', wt: 15});
      const jam = G.on(2) * (1 - G.tx * .85);
      for (let i = 0; i < 11; i++) {
        const base = 110 + i * 78;
        const stuck = jam > .3 && i > 3 && i < 8;
        const x = stuck ? base : ((base + G.t * 70 * (1 - jam * .8)) % 900) + 70;
        if (sick > .3 && (i % 2 === 0 || stuck)) {
          ctx.save(); ctx.translate(x, y + Math.sin(i) * 12); ctx.rotate(Math.sin(G.t * .5 + i) * .5);
          ctx.beginPath();
          ctx.scale(1.35, 1.35); ctx.moveTo(-26, 7); ctx.bezierCurveTo(-14, -17, 14, -17, 26, 7); ctx.bezierCurveTo(12, -4, -12, -4, -26, 7); ctx.closePath();
          const g = ctx.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#8a1018'); g.addColorStop(.5, '#e0444a'); g.addColorStop(1, '#a01820');
          ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#5f0a10'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        } else G.rbc(x, y + Math.sin(i) * 12, 20, i, '#c8242c');
      }
      if (jam > .3) {
        G.glow(520, y, 120, '#ff5a5a', .25 * jam);
        G.label(520, y - 60, 'blocked: the tissue behind it is starved', 520, 300, {a: jam, col: '#ffb4b4'});
      }
      if (G.on(3) > .1 && G.tx < .4) G.text(500, 500, 'cold, dehydration, infection and hypoxia all push the same way', {fs: 16, col: '#ffd166', a: G.on(3)});
      if (G.tx > .3) G.text(500, 500, 'warm, hydrated, oxygenated: cells unsickle and the vessel opens', {fs: 16, col: '#7fe0a0', a: G.tx});
      if (G.on(4) > .1) {
        G.bar(820, 90, 36, 120, .85, '#7fd6e8', 'retics');
        G.bar(866, 90, 36, 120, .8, '#ffd166', 'bili');
        G.bar(912, 90, 36, 120, .9, '#ff8a8a', 'LDH');
        G.text(880, 236, 'always hemolyzing', {fs: 14, col: '#cfe3ee', a: G.on(4)});
      }
      if (G.on(5) > .1) G.text(500, 560, 'hydroxyurea raises HbF \u00b7 exchange, not top-up, for stroke and chest syndrome', {fs: 15, col: '#9ae6b4', a: G.on(5)});
    }
  });

  S({
    id: 'g6pd', title: 'G6PD: the red cell with no defense against oxidation', lv: 'Cell', group: 'Red cells',
    kw: /G6PD|oxidative|Heinz|bite cell|favism|primaquine|rasburicase|nitrofurantoin|methemoglobin/i,
    steps: [
      {t: 'One pathway, one job', d: 'A red cell has no nucleus and no mitochondria. Its only source of reducing power is the pentose phosphate pathway, and glucose-6-phosphate dehydrogenase is the first enzyme in it. It makes NADPH, which keeps glutathione reduced.'},
      {t: 'Glutathione mops up peroxide', d: 'Oxidants appear constantly. Reduced glutathione neutralizes them before they touch hemoglobin or the membrane. With normal enzyme, the supply is endless.'},
      {t: 'An oxidant arrives', d: 'An infection, fava beans, primaquine, dapsone, nitrofurantoin or rasburicase floods the cell with oxidant stress. With low enzyme activity, NADPH runs out within hours and glutathione stays oxidized.'},
      {t: 'Hemoglobin precipitates', d: 'Unprotected hemoglobin denatures and clumps against the membrane as Heinz bodies. The spleen bites these clumps out as the cell passes, leaving the bite cells and blister cells that give the diagnosis away on the film.'},
      {t: 'Sudden hemolysis, then recovery', d: 'Hemoglobin drops over two to four days, with dark urine and jaundice. Young cells have more enzyme, so the attack is self-limiting and the enzyme level measured during the attack can look falsely normal: test again weeks later. The treatment is to stop the trigger, give fluid, and transfuse only if the fall is severe.'}
    ],
    tx: {on: 'Stop the trigger', at: 2, d: 'Removing the oxidant is the whole treatment. The surviving cells, which are the youngest and have the most enzyme, keep going; the reticulocyte response arrives within days and the hemoglobin recovers without anything else. Give fluid to protect the kidneys from the pigment load.'},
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
  const {chip, blocked} = window.BSCN;

  S({
    id: 'bili', title: 'Bilirubin, and what the liver tests are telling you', lv: 'Cell', group: 'Liver',
    kw: /bilirubin|jaundice|ALT|AST|ALP|GGT|cholestasis|hepatitis|R factor|Gilbert|liver/i,
    steps: [
      {t: 'Where bilirubin comes from', d: 'Old red cells are broken down in the spleen. Heme becomes biliverdin and then bilirubin, which is fat-soluble and travels to the liver stuck to albumin. This unconjugated form cannot enter urine, so jaundice with no bilirubin in the urine points before the liver.'},
      {t: 'The liver conjugates it', d: 'The hepatocyte adds glucuronic acid, which makes it water-soluble so it can be pumped into bile. Gilbert syndrome is a mild shortage of that enzyme: a slightly raised unconjugated bilirubin when fasting or unwell, with everything else normal, and nothing to treat.'},
      {t: 'Three places it can go wrong', d: 'Too much heme arriving (hemolysis), a hepatocyte that cannot process it (hepatitis, drugs, cirrhosis), or bile that cannot get out (a stone, a stricture, a tumor). The split between unconjugated and conjugated tells you which.'},
      {t: 'Pattern, not individual numbers', d: 'ALT and AST come from inside the hepatocyte: high means the cells are being injured. ALP and GGT come from the bile ducts: high together means obstruction, while a high ALP with a normal GGT is usually bone. AST above twice ALT with a high GGT is the alcohol pattern.'},
      {t: 'What the liver is still doing', d: 'ALT and bilirubin say what is being damaged; albumin, INR and glucose say what the liver can still do. A rising INR in acute liver injury is the warning that matters, because it is synthetic failure, not a clotting problem to be corrected with plasma.'}
    ],
    tx: {on: 'Relieve the obstruction', at: 3, d: 'ERCP and a stent, or a drain, lets bile out. The conjugated bilirubin and the ALP fall over days, the itch settles, and the liver cells recover unless the back pressure has gone on too long. Cholangitis on top of an obstructed duct is drained urgently, not treated with antibiotics alone.'},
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
        G.label(700, dy - 26, 'stone: bile cannot get out', 700, 520, {a: G.on(2), col: '#ffd166'});
        G.glow(560, dy - 40, 120, '#e8c45a', .25);
      }
      if (!obstructed && G.on(1) > .2) G.flow(8, 9, u => [lx + u * 380, dy], .3, (x, y, i, u) => G.dot(x, y, 7, '#e8d45a', 4, Math.min(1, G.on(1) + heal)));
      // the three failure points
      if (G.on(2) > .05) {
        ['too much heme', 'hepatocyte cannot process', 'bile cannot get out'].forEach((t, i) =>
          chip(G, 180 + i * 320, 540, t, {a: G.on(2), col: '#5a3a3a', edge: '#ff9aa6'}));
      }
      // enzyme bars
      if (G.on(3) > .05) {
        const chol = obstructed ? 1 : .25;
        G.bar(60, 300, 40, 150, obstructed ? .35 : .9, '#ff8a8a', 'ALT');
        G.bar(108, 300, 40, 150, chol, '#ffd166', 'ALP');
        G.bar(156, 300, 40, 150, chol * .95, '#9ae6b4', 'GGT');
        G.text(130, 282, 'pattern', {fs: 14, col: '#cfe3ee'});
        G.text(500, 86, obstructed ? 'ALP and GGT up together: obstruction' : 'ALT dominant: hepatocyte injury', {fs: 17, col: obstructed ? '#ffd166' : '#ff8a8a', a: G.on(3)});
      }
      if (G.on(4) > .1) {
        G.bar(900, 300, 40, 150, .4, '#7fd6e8', 'albumin');
        G.bar(948, 300, 40, 150, .75, '#c9a8e8', 'INR');
        G.text(500, 46, 'ALT and bilirubin: what is damaged \u00b7 albumin, INR and glucose: what still works', {fs: 16, col: '#cfe3ee', a: G.on(4)});
      }
      if (heal > .3) G.text(500, 120, 'Duct drained \u00b7 conjugated bilirubin and ALP falling over days', {fs: 16, col: '#7fe0a0', a: heal});
    }
  });

  S({
    id: 'hit', title: 'Heparin-induced thrombocytopenia: a low count that clots', lv: 'Cell', group: 'Clotting',
    kw: /HIT|heparin|PF4|argatroban|fondaparinux|4T|thrombocytopenia on heparin/i,
    steps: [
      {t: 'Heparin meets platelet factor 4', d: 'Activated platelets release PF4, a small positive protein. Heparin is strongly negative, so the two wrap around each other and form a complex that the immune system has never seen.'},
      {t: 'An antibody is made', d: 'IgG against the heparin-PF4 complex appears after about 5 to 10 days, sooner if there has been heparin in the last three months. Most people who make the antibody never develop the disease: the test being positive is not the diagnosis.'},
      {t: 'The antibody switches platelets on', d: 'The complex with its antibody binds the platelet FcγRIIa receptor and activates it directly. Platelets aggregate and are cleared, so the count falls, typically by half rather than to a dangerously low number.'},
      {t: 'Thrombosis, not bleeding', d: 'Those activated platelets, plus tissue factor from monocytes and endothelium, drive clot. This is the paradox: a falling platelet count on heparin that presents with a DVT, a PE, a limb or a line thrombosis. Bleeding is unusual.'},
      {t: 'Score before you test', d: 'The 4T score weighs how low the count went, when it fell, whether there is thrombosis, and whether anything else explains it. A low score makes HIT very unlikely and no test is needed; intermediate or high means stop all heparin now and send the immunoassay, with a functional assay to confirm.'},
      {t: 'Stopping heparin is not enough', d: 'The clotting risk continues for days, so an alternative anticoagulant goes in straight away: argatroban, bivalirudin or fondaparinux. No platelet transfusion, and no warfarin until the platelets have recovered, because warfarin early can cause venous limb gangrene.'}
    ],
    tx: {on: 'Stop heparin, start argatroban', at: 4, d: 'Every heparin source goes, including flushes and coated lines. A direct thrombin inhibitor covers the clotting risk while the antibody clears. The platelet count usually recovers within a week, and warfarin is only started once it is above 150 and with overlap.'},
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
    id: 'sample', title: 'Before the result: what happens to the sample', lv: 'Cell', group: 'Laboratory',
    kw: /hemolyzed sample|hemolyzed|pseudohyperkalemia|artifact|artifact|clumping|drip arm|contaminat|EDTA|lipemic|repeat the sample/i,
    src: 'Pre-analytical error: the commonest cause of a result that does not fit the patient.',
    steps: [
      {t: 'The result has to survive the journey', d: 'Needle, tube, transport, centrifuge, analyzer. Most results that do not fit the patient were damaged somewhere along that path, not produced by disease.'},
      {t: 'A difficult draw bursts cells', d: 'A fine needle, a long tourniquet, fist clenching or shaking the tube breaks red cells open. Potassium, LDH and AST pour out of them into the plasma, and the plasma turns pink. The laboratory flags it as hemolyzed: that potassium belongs to the tube, not to the patient.'},
      {t: 'Blood from above a drip', d: 'Sampling from an arm with fluid running gives the drip, diluted with a little blood. Sodium and glucose follow the bag, potassium and hemoglobin look oddly low, and nothing matches the patient. Take it from the other arm.'},
      {t: 'Platelets that clump in the tube', d: 'EDTA makes some people\u2019s platelets clump together. The analyzer counts a clump as one platelet, so the count comes back frighteningly low in someone with no bruising at all. The film shows the clumps; a citrate tube gives the true count.'},
      {t: 'A very high white count or lipemia', d: 'Leukemic cells keep consuming glucose and releasing potassium in the tube, which lowers the glucose and raises the potassium falsely. Lipemic plasma scatters light and upsets several assays. Both are solved by getting the sample to the analyzer quickly, and by telling the laboratory.'},
      {t: 'When to believe a number', d: 'Ask whether it fits the patient and the trend. A critical result that does not fit, with no ECG change and no symptoms, is repeated properly before anyone is treated for it. Treating the tube has harmed more people than waiting twenty minutes ever has.'}
    ],
    tx: {on: 'Repeat the sample properly', at: 1, d: 'A clean draw from a free-flowing vein, no prolonged tourniquet, the right tube, straight to the laboratory. The potassium comes back normal, the ECG stays clean, and nobody receives insulin or calcium for an artifact.'},
    draw(G) {
      G.bg('#0b1016', '#05090d');
      const ctx = G.ctx, fixed = G.tx;
      // tube
      function tube(x, y, fill, plasmaCol, label, bad) {
        ctx.save(); const glass = d => { ctx.beginPath(); ctx.moveTo(x - 42 + d, y - 150); ctx.lineTo(x - 42 + d, y + 96); ctx.arc(x, y + 96, 42 - d, Math.PI, 0, true); ctx.lineTo(x + 42 - d, y - 150); ctx.closePath(); }, lg = (c, y0, h) => { const g = ctx.createLinearGradient(x - 40, 0, x + 40, 0); g.addColorStop(0, G.mix(c, '#000000', .45)); g.addColorStop(.28, G.mix(c, '#ffffff', .28)); g.addColorStop(.6, c); g.addColorStop(1, G.mix(c, '#000000', .55)); ctx.fillStyle = g; ctx.fillRect(x - 42, y0, 84, h); };
        glass(0); ctx.fillStyle = 'rgba(200,225,240,.16)'; ctx.fill(); ctx.save(); glass(3); ctx.clip(); lg(plasmaCol, y - 104, 122); lg('#e8e4d8', y + 10, 13); lg(fill, y + 22, 130); ctx.fillStyle = G.mix(plasmaCol, '#ffffff', .5); ctx.beginPath(); ctx.ellipse(x, y - 104, 38, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); glass(0); ctx.strokeStyle = 'rgba(226,240,248,.85)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x - 31, y - 140, 6, 220); const cg = ctx.createLinearGradient(x - 50, 0, x + 50, 0); cg.addColorStop(0, '#6a2a80'); cg.addColorStop(.35, '#c07ae0'); cg.addColorStop(1, '#4a1a60'); ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(x - 50, y - 186, 100, 46, 8); ctx.fill(); ctx.strokeStyle = 'rgba(40,10,60,.45)'; ctx.lineWidth = 2; for (let k = -4; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x + k * 10, y - 182); ctx.lineTo(x + k * 10, y - 144); ctx.stroke(); } ctx.fillStyle = 'rgba(246,246,240,.9)'; ctx.fillRect(x - 41, y - 60, 56, 60); ctx.fillStyle = '#30404c'; for (let k = 0; k < 9; k++) ctx.fillRect(x - 36 + k * 5, y - 50, 1 + (k * 7) % 3, 24); ctx.restore();
        G.text(x, y + 168, label, {fs: 14, col: bad ? '#ff8a8a' : '#7fe0a0'});
      }
      const st = G.step;
      if (st <= 1) {
        tube(250, 280, '#8a1018', st === 1 && fixed < .4 ? '#d87a8a' : '#e8d49a', st === 1 && fixed < .4 ? 'hemolyzed: pink plasma' : 'clean sample', st === 1 && fixed < .4);
        if (st === 1 && fixed < .4) {
          G.flow(12, 4, u => [430 + u * 180, 200 + G.hash(u * 40) * 160], .3, (x, y, i, u) => G.ion(x, y, i % 2 ? 'K' : 'LDH', i % 2 ? '#c9a8e8' : '#ff8a8a', i % 2 ? 10 : 12, .9));
          G.text(700, 240, 'potassium, LDH and AST leak out of burst cells', {fs: 16, col: '#ffd166'});
          G.text(700, 276, 'the number belongs to the tube', {fs: 16, col: '#ff8a8a'});
        }
        if (fixed > .3) G.text(700, 260, 'repeated cleanly: K\u207a 4.2, no ECG change', {fs: 17, col: '#7fe0a0'});
      } else if (st === 2) {
        tube(250, 280, '#c86a72', '#f0e8d8', 'from the drip arm', true);
        ctx.save(); ctx.strokeStyle = '#8fd4e8'; ctx.lineWidth = 6;
        ctx.restore(); { ctx.fillStyle = 'rgba(190,225,240,.35)'; ctx.strokeStyle = '#d8ecf6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(400, 30, 74, 104, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(150,210,235,.6)'; ctx.fillRect(404, 62, 66, 68); ctx.beginPath(); ctx.moveTo(437, 134); ctx.bezierCurveTo(437, 220, 330, 60, 300, 120); ctx.stroke(); G.flow(5, 7, u => [437, 62 + u * 66], .5, (x, y) => G.dot(x, y, 4, '#8fd4e8', 4)); }
        
        G.text(680, 240, 'sodium and glucose follow the bag', {fs: 17, col: '#ffd166'});
        G.text(680, 280, 'hemoglobin and potassium look oddly low', {fs: 17, col: '#ffd166'});
        G.text(680, 330, 'take it from the other arm', {fs: 17, col: '#7fe0a0'});
      } else if (st === 3) {
        G.text(500, 70, 'EDTA tube: platelets clumping', {fs: 18, col: '#ffd166'});
        for (let i = 0; i < 5; i++) {
          const cx = 220 + i * 150, cy = 300;
          for (let k = 0; k < 7; k++) {
            const a = k / 7 * Math.PI * 2;
            G.platelet(cx + Math.cos(a) * 16, cy + Math.sin(a) * 13, 11, .3, 1);
          }
          G.text(cx, cy + 56, 'counted as 1', {fs: 13, col: '#ff8a8a'});
        }
        G.text(500, 470, 'count comes back 18 \u00b7 patient has no bruising \u00b7 film shows the clumps', {fs: 17, col: '#cfe3ee'});
        G.text(500, 510, 'citrate tube gives the true count', {fs: 16, col: '#7fe0a0'});
      } else if (st === 4) {
        tube(250, 280, '#9a2a2a', '#e8e0b0', 'white count 300', true);
        G.swarm(26, 3, 400, 180, 520, 220, (x, y, i) => G.cell(x, y, 20, 19, {fill: '#5f5f8a', edge: '#b0b0e8', nr: .6, wob: .06, seed: i}));
        G.text(660, 440, 'cells keep eating glucose and leaking potassium in the tube', {fs: 16, col: '#ffd166'});
        G.text(660, 478, 'get it to the analyzer quickly and tell the laboratory', {fs: 16, col: '#7fe0a0'});
      } else {
        G.text(500, 200, 'Does this number fit this patient?', {fs: 26, col: '#e8f6fa'});
        ['the trend', 'the symptoms', 'the ECG', 'how the sample was taken'].forEach((t, i) =>
          chip(G, 220 + i * 190, 320, t, {a: 1, col: '#2f5f7a', edge: '#8fd4e8'}));
        G.text(500, 440, 'A critical result that fits nothing is repeated before anyone is treated for it', {fs: 18, col: '#ffd166'});
      }
    }
  });

  S({
    id: 'dkacell', title: 'Diabetic ketoacidosis, from the inside of the cell', lv: 'Cell', group: 'Acid-base',
    kw: /DKA|ketoacidosis|ketone|insulin|beta-hydroxybutyrate|HHS|hyperglycaem|hyperglycem|osmotic diuresis/i,
    steps: [
      {t: 'Glucose outside, starvation inside', d: 'Without insulin, glucose cannot get into muscle and fat. The cell behaves as though it is starving even while the blood sugar climbs, so the liver obligingly makes more glucose.'},
      {t: 'Fat is broken down instead', d: 'Lipolysis releases free fatty acids. The liver turns them into ketone bodies: acetoacetate and beta-hydroxybutyrate, both acids. Beta-hydroxybutyrate dominates, which is why urine ketone sticks, which detect acetoacetate, understate how sick someone is.'},
      {t: 'Water and salt pour out', d: 'Glucose above the renal threshold drags water, sodium and potassium into the urine. Liters are lost. The measured sodium looks low because of the glucose, so correct it: add about 1.6 to 2.4 mEq/L for every 100 mg/dL of glucose above normal.'},
      {t: 'Potassium is the trap', d: 'Acidosis and insulin deficiency push potassium out of cells, so the measured level often looks normal or high while total body potassium is several hundred millimoles down. Start insulin and it moves back in fast.'},
      {t: 'The order of treatment', d: 'Fluid first, because most of the harm is volume. Potassium before or with insulin unless it is above 5.3. Insulin by infusion, not a bolus. Dextrose is added once the glucose falls below about 14 so the insulin can keep running until the ketones clear.'},
      {t: 'What tells you it is over', d: 'Not the glucose: the ketones and the bicarbonate. Beta-hydroxybutyrate under 0.6 and bicarbonate back above 18 with a closed gap. Stopping insulin when the sugar normalizes but the ketones are still high is how people relapse.'}
    ],
    tx: {on: 'Fluid, potassium, insulin infusion', at: 3, d: 'Volume restores perfusion and drops the glucose before any insulin acts. Potassium goes in early, because insulin will drive it into cells within the hour. The infusion switches off ketone production, the gap closes, and the bicarbonate climbs. Dextrose joins once glucose falls below 250 mg/dL so the insulin can continue.'},
    draw(G) {
      G.bg('#0c1016', '#05090d'); const ctx = G.ctx, tx = G.tx; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 660, 415); ctx.clip(); ctx.fillStyle = '#3a0e18'; ctx.fillRect(0, 0, 660, 230); G.flow(8, 172, (u, i) => [u * 740 - 40, 40 + G.hash(i) * 150], .03, (x, y, i) => G.rbc(x, y, 18, i, '#a82832', .5)); ctx.fillStyle = '#c88a84'; ctx.fillRect(0, 230, 660, 185); { const im = window.MyoSheet && window.MyoSheet({h: 62, seed: 4}); if (im) ctx.drawImage(im, 0, 296, 1000, 130); } ctx.restore();
      // membrane with glucose outside
      const my = 230;
      G.membrane(-10, my, 660, my, {th: 30, core: 'rgba(230,200,120,.22)', head: '#e0b45a'});
      G.text(560, 30, 'blood', {fs: 15, col: '#f0a0b0'});
      G.text(340, my + 120, 'muscle and fat cell', {fs: 15, col: '#9ae6b4'});
      const glu = G.lerp(28, 11, tx), glc = (x, y) => { ctx.save(); ctx.translate(x, y); ctx.rotate(x * .02); for (const [r, c] of [[12, '#7a5210'], [10, '#f0b83a']]) { ctx.fillStyle = c; ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(Math.cos(k * 1.047) * r, Math.sin(k * 1.047) * r); ctx.closePath(); ctx.fill(); } ctx.restore(); G.dot(x + 9, y - 6, 3.4, '#e8443c', 0); G.dot(x - 9, y + 6, 3.4, '#e8443c', 0); G.dot(x - 2, y - 3, 3, '#fff0b8', 0); };
      G.swarm(Math.round(6 + glu), 2, 70, my - 100, 540, 80, (x, y) => glc(x, y));
      G.swarm(tx > .3 ? 10 : 2, 7, 70, my + 40, 540, 80, (x, y) => glc(x, y));
      G.channel(340, my, {col: '#4aa8d8', open: tx > .3 ? .9 : .05, h: 50, w: 40, x: tx < .3});
      G.text(340, my - 54, tx > .3 ? 'insulin: GLUT4 open' : 'no insulin: the door is shut', {fs: 14, col: tx > .3 ? '#9ae6b4' : '#ff8a8a'});
      G.text(170, 60, 'glucose ' + Math.round(glu * 18) + ' mg/dL', {fs: 20, col: '#ffd166'});
      // liver making ketones
      if (G.on(1) > .05) {
        const k = G.on(1) * (1 - tx * .85);
        G.art('liver', 815, 170, 270, {tint: ['#e8a040', .2 * k]});
        G.text(800, 276, 'liver', {fs: 15, col: '#d8a070'});
        G.flow(10, 5, u => [800 + Math.sin(u * 7) * 80, 280 + u * 160], .3, (x, y, i, u) => G.ion(x, y, 'K', '#c9a8e8', 10, k * (1 - u * .2)));
        G.text(800, 470, 'beta-hydroxybutyrate ' + (3.8 * (1 - tx * .85)).toFixed(1) + ' mmol/L', {fs: 16, col: k > .3 ? '#ff8a8a' : '#7fe0a0'});
        G.text(800, 500, 'urine sticks miss this one', {fs: 13.5, col: '#9fb3c2', a: k});
      }
      // osmotic diuresis
      if (G.on(2) > .05) { G.kidcut(60, 500, .42, {pipes: false}); G.tubule([[100, 470], [300, 470], [480, 470], [660, 470]], 16, {wt: 13});
        const d = G.on(2) * (1 - tx * .5);
        G.flow(12, 11, u => [100 + u * 540, 470 + Math.sin(u * 5) * 6], .35, (x, y, i, u) => G.dot(x, y, 7, '#7fd6e8', 4, d * (1 - u * .3)));
        G.text(390, 528, 'liters of water, sodium and potassium into the urine', {fs: 15, col: '#8fd4e8', a: d});
      }
      // potassium gauge
      if (G.on(3) > .05) {
        const kserum = G.lerp(5.4, 3.6, tx);
        G.bar(930, 330, 50, 180, (kserum - 2.5) / 5, kserum < 3.5 ? '#ffd166' : '#7fe0a0', '');
        G.text(955, 532, 'K\u207a ' + kserum.toFixed(1), {fs: 15, col: '#cfe3ee'});
        G.text(760, 320, 'total body potassium is hundreds of mEq down', {fs: 14, col: '#ffd166', a: G.on(3)});
      }
      if (G.on(4) > .1) G.text(500, 570, 'fluid first \u00b7 potassium with or before insulin \u00b7 infusion, not a bolus \u00b7 dextrose once glucose is under 250', {fs: 15.5, col: '#9ae6b4', a: G.on(4)});
      if (G.on(5) > .1) G.text(500, 100, 'It is over when the ketones and bicarbonate say so, not the glucose', {fs: 17, col: '#7fd6e8', a: G.on(5)});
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
