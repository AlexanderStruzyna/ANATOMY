// Microscope view: draws a blood film for each pattern on a canvas, the way it looks down a 100x oil lens.
// Not a photograph and not a drawing of anatomy: the cells are generated from the rules that make each film look the way
// it does (size, shape, pallor, inclusions, which white cells are present), so the same pattern can be redrawn endlessly
// and the learner can hunt for the abnormal cell. Real photographs sit beside it in images.js.
// BSmear.draw(canvas, key, {zoom, seed, hl}) ; BSmear.FILMS[key] = {n, look: [...], cells}
(function () {
  const RBC = '#c2524a', RBC2 = '#a8423c', PALE = '#e39a90';
  const FILMS = {
    normo: {n: 'Normal film', look: ['Red cells of even size, about the size of a small lymphocyte nucleus', 'Central pallor about a third of the cell', 'Platelets scattered singly', '2\u20135 lobes in a neutrophil nucleus'], rbc: {}, wbc: ['neut', 'lymph'], plt: 12},
    ida: {n: 'Iron deficiency', look: ['Small (microcytic) and pale (hypochromic): the pallor fills more than half the cell', 'Variation in size (anisocytosis) and shape (poikilocytosis), with pencil cells', 'Platelets often increased'], rbc: {size: 0.72, pallor: 0.62, aniso: 0.3, pencil: 0.12}, wbc: ['neut'], plt: 22},
    thal: {n: 'Thalassemia trait', look: ['Small cells but all much the same size (normal RDW)', 'Target cells', 'Many cells for the hemoglobin: the count is high'], rbc: {size: 0.7, pallor: 0.5, aniso: 0.07, target: 0.2, n: 1.35}, wbc: ['neut'], plt: 13},
    megalo: {n: 'Megaloblastic (B12 or folate)', look: ['Large oval cells (oval macrocytes)', 'Hypersegmented neutrophils: six lobes or more', 'Fewer platelets and white cells as the marrow fails'], rbc: {size: 1.3, oval: 0.5, aniso: 0.25}, wbc: ['hyperseg', 'hyperseg'], plt: 6},
    mds: {n: 'Myelodysplastic syndrome', look: ['Large oval red cells of uneven size', 'Neutrophils with only two lobes, like a pair of glasses, and few granules (pseudo-Pelger-Huët)', 'Few platelets, some of them large'], rbc: {size: 1.25, oval: 0.4, aniso: 0.3}, wbc: ['pelger', 'pelger'], plt: 4},
    schisto: {n: 'Microangiopathy (TTP, HUS)', look: ['Schistocytes: fragments, helmet cells and triangles', 'Almost no platelets to be seen', 'Polychromasia: big bluish young cells'], rbc: {frag: 0.14, poly: 0.08, aniso: 0.2}, wbc: ['neut'], plt: 1},
    dic: {n: 'DIC', look: ['A few fragments, fewer than in TTP', 'Low platelets', 'Toxic changes in the neutrophils from the sepsis behind it'], rbc: {frag: 0.07, poly: 0.05}, wbc: ['toxic', 'band'], plt: 3},
    sphero: {n: 'Spherocytes', look: ['Small, round, densely stained cells with NO central pallor', 'Polychromasia: the marrow is answering', 'MCHC rises because the cell is packed'], rbc: {sphero: 0.3, size: 0.92, poly: 0.1}, wbc: ['neut'], plt: 12},
    thalmaj: {n: 'Beta thalassemia major', look: ['Tiny, very pale cells of every shape', 'Many target cells', 'Nucleated red cells: young cells pushed out too early', 'Teardrops and fragments'], rbc: {size: 0.72, pallor: 0.62, aniso: 0.34, target: 0.28, frag: 0.06, oval: 0.08, poly: 0.05, n: 0.7}, wbc: ['nrbc', 'neut', 'nrbc', 'nrbc', 'lymph'], plt: 16},
    babesia: {n: 'Babesiosis, no spleen', look: ['Small rings inside the red cells, of different sizes and often several in one cell', 'Four together in a cross (Maltese cross): only Babesia does this', 'No brown pigment and no banana shapes, unlike malaria', 'Howell-Jolly bodies: the spleen is gone'], rbc: {para: 0.32, tetrad: 0.3, howell: 0.06, poly: 0.08, aniso: 0.1}, wbc: ['neut', 'mono'], plt: 4},
    malaria: {n: 'Falciparum malaria', look: ['Thin rings inside the red cells, often at the edge, some with two dots', 'Several rings in one cell is typical of falciparum', 'Few platelets'], rbc: {para: 0.24, thin: 1, poly: 0.05}, wbc: ['neut', 'mono'], plt: 3},
    histo: {n: 'Disseminated histoplasmosis', look: ['Monocytes packed with small oval yeasts, each with a clear halo', 'All three cell lines are thin', 'Seen in the blood only in severe disease; the marrow shows it more often'], rbc: {aniso: 0.12, n: 0.7}, wbc: ['yeast', 'neut', 'yeast', 'mono'], plt: 3},
    lead: {n: 'Lead poisoning with iron deficiency', look: ['Basophilic stippling: coarse blue dots spread through the red cell (leftover RNA)', 'Small, pale cells from the iron deficiency and blocked heme', 'A few pencil-shaped cells'], rbc: {size: 0.76, pallor: 0.58, aniso: 0.2, pencil: 0.05, stip: 0.22}, wbc: ['neut', 'lymph'], plt: 17},
    sickle: {n: 'Sickle cell disease', look: ['Sickled cells: long, curved, pointed', 'Target cells', 'Howell-Jolly bodies: the spleen is gone', 'Nucleated red cells when stressed'], rbc: {sickle: 0.18, target: 0.12, howell: 0.06, poly: 0.08}, wbc: ['neut', 'nrbc'], plt: 16},
    bite: {n: 'Oxidative hemolysis (G6PD)', look: ['Bite cells: a semicircle taken out of the edge', 'Blister cells with hemoglobin pushed to one side', 'Heinz bodies need a supravital stain to see'], rbc: {bite: 0.16, blister: 0.08, poly: 0.08}, wbc: ['neut'], plt: 12},
    itp: {n: 'Immune thrombocytopenia', look: ['Red cells and white cells entirely normal', 'Platelets very few but LARGE', 'No fragments: that is what makes it ITP and not microangiopathy'], rbc: {}, wbc: ['neut', 'lymph'], plt: 2, bigplt: 1},
    auer: {n: 'Acute myeloid leukemia', look: ['Large blasts: pale blue cytoplasm, fine open chromatin, visible nucleoli', 'Auer rods: pink needles in the cytoplasm, diagnostic of a myeloid blast', 'Normal cells crowded out'], rbc: {aniso: 0.15, n: 0.6}, wbc: ['blast', 'blastauer', 'blast', 'blastauer'], plt: 3},
    apl: {n: 'Acute promyelocytic leukemia', look: ['Heavily granulated promyelocytes', 'Bundles of Auer rods in one cell', 'Bleeding picture: low platelets'], rbc: {aniso: 0.12, n: 0.7}, wbc: ['faggot', 'blastauer', 'faggot'], plt: 2},
    cll: {n: 'Chronic lymphocytic leukemia', look: ['Sheets of small MATURE lymphocytes: round dense nucleus, little cytoplasm', 'Smudge (basket) cells: fragile nuclei crushed by the spreader', 'No blasts'], rbc: {n: 0.65}, wbc: ['lymph', 'lymph', 'smudge', 'lymph', 'smudge', 'lymph'], plt: 10},
    neutropenia: {n: 'Neutropenia', look: ['Almost no neutrophils in the whole field', 'The lymphocytes left behind make the differential look lymphocytic', 'The absolute neutrophil count, not the percentage, is what matters'], rbc: {n: 0.9}, wbc: ['lymph'], plt: 8},
    toxic: {n: 'Severe bacterial infection', look: ['Toxic granulation: coarse dark granules', 'D\u00f6hle bodies: pale blue patches at the edge', 'Band forms (left shift) and vacuoles'], rbc: {}, wbc: ['toxic', 'band', 'toxic', 'band'], plt: 11},
    eos: {n: 'Eosinophilia', look: ['Eosinophils with coarse orange-red granules and a bilobed nucleus', 'More than 500 per \u00b5L is eosinophilia; over 1500 is marked', 'Look for a drug, a parasite, allergy or vasculitis'], rbc: {}, wbc: ['eos', 'eos', 'neut', 'eos'], plt: 12},
    rouleaux: {n: 'Rouleaux (paraprotein)', look: ['Red cells stacked like coins', 'Blue background from excess protein', 'Seen in myeloma and in severe inflammation'], rbc: {rouleaux: 1, aniso: 0.1}, wbc: ['lymph'], plt: 10, bg: '#1b2440'},
    hlh: {n: 'HLH', look: ['Falling counts in every line', 'Macrophages eating red cells and platelets (seen in the marrow rather than the blood)', 'Ferritin in the thousands'], rbc: {aniso: 0.2, n: 0.7, poly: 0.05}, wbc: ['mono', 'haemophag'], plt: 4},
    howell: {n: 'No spleen', look: ['Howell-Jolly bodies: a single dense purple dot of leftover DNA', 'Target cells and a few spiky cells', 'Bacteria visible between the cells in overwhelming infection'], rbc: {howell: 0.18, target: 0.1, acanth: 0.08}, wbc: ['toxic', 'bacteria'], plt: 14},
  };

  function rng(seed) { let s = seed || 1; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }

  function drawRBC(g, x, y, r, o, R) {
    const kind = o.kind;
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    const base = o.poly ? '#9b7fc4' : kind === 'sphero' ? RBC2 : RBC;
    if (kind === 'rouleaux') { /* drawn by the caller as a stack */ }
    g.beginPath();
    if (kind === 'sickle') {
      g.moveTo(-r * 1.6, 0);
      g.quadraticCurveTo(0, -r * 1.5, r * 1.6, 0);
      g.quadraticCurveTo(0, -r * 0.5, -r * 1.6, 0);
    } else if (kind === 'frag') {
      const n = 3 + Math.floor(R() * 2);
      for (let i = 0; i <= n; i++) { const a = -0.4 + i / n * 2.6, rr = r * (0.55 + R() * 0.5); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
      g.closePath();
    } else if (kind === 'bite') {
      g.arc(0, 0, r, 0.7, Math.PI * 2 + 0.1);
      g.arc(r * 0.9, r * 0.6, r * 0.55, Math.PI * 1.2, Math.PI * 0.2, true);
      g.closePath();
    } else if (kind === 'acanth') {
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, rr = r * (i % 2 ? 1.22 : 0.92); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
      g.closePath();
    } else if (kind === 'pencil') { g.ellipse(0, 0, r * 1.7, r * 0.42, 0, 0, Math.PI * 2); }
    else if (kind === 'oval') { g.ellipse(0, 0, r * 1.18, r * 0.84, 0, 0, Math.PI * 2); }
    else g.arc(0, 0, r, 0, Math.PI * 2);
    const grd = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    grd.addColorStop(0, kind === 'sphero' ? base : o.pallor > 0.55 ? '#f0c3ba' : PALE);
    grd.addColorStop(0.55, base); grd.addColorStop(1, o.poly ? '#7d63a8' : RBC2);
    g.fillStyle = kind === 'sphero' ? base : grd; g.fill();
    if (!['sphero', 'sickle', 'frag', 'pencil'].includes(kind)) {
      const pr = r * (o.pallor || 0.36);
      g.beginPath(); g.arc(0, 0, pr, 0, Math.PI * 2);
      g.fillStyle = kind === 'blister' ? 'rgba(250,235,230,.95)' : o.pallor > 0.55 ? '#f6ded8' : '#e8b0a6'; g.fill();
      if (kind === 'target') { g.beginPath(); g.arc(0, 0, pr * 0.45, 0, Math.PI * 2); g.fillStyle = base; g.fill(); }
    }
    if (o.stip) { g.fillStyle = '#3a4aa8'; for (let i = 0; i < 16; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * r * 0.78; g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q, Math.max(0.7, r * 0.075), 0, 6.283); g.fill(); } }
    if (o.para) {   // parasites: rings with a chromatin dot, or four pears in a cross
      const ring = (x, y, q) => { g.beginPath(); g.arc(x, y, q, 0, 6.283); g.lineWidth = Math.max(0.8, q * (o.para === 'thin' ? 0.28 : 0.42)); g.strokeStyle = '#4d58b8'; g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x + q * 0.8, y - q * 0.55, q * 0.42, 0, 6.283); g.fillStyle = '#8a1f5c'; g.fill(); };
      if (o.para === 'cross') for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + 0.4); g.beginPath(); g.ellipse(r * 0.34, 0, r * 0.26, r * 0.13, 0, 0, 6.283); g.fillStyle = '#5560bd'; g.fill(); g.beginPath(); g.arc(r * 0.52, 0, r * 0.1, 0, 6.283); g.fillStyle = '#8a1f5c'; g.fill(); g.restore(); }
      else { const m = R() < 0.35 ? 2 : 1; for (let i = 0; i < m; i++) { const a = R() * 6.283, q = r * (o.para === 'thin' ? 0.55 : 0.4) * (m > 1 ? 1 : R()); ring(Math.cos(a) * q, Math.sin(a) * q, r * (o.para === 'thin' ? 0.22 : 0.17 + R() * 0.12)); } }
    }
    if (o.howell) { g.beginPath(); g.arc(r * 0.35, -r * 0.3, r * 0.22, 0, Math.PI * 2); g.fillStyle = '#4b2a6b'; g.fill(); }
    g.restore();
  }

  function drawWBC(g, x, y, r, kind, R) {
    g.save(); g.translate(x, y);
    const cyto = {neut: '#f2dce4', band: '#f2dce4', toxic: '#e8d2c6', eos: '#fbd9c2', baso: '#dcd2ee', lymph: '#bcd4ef', mono: '#cfe0ea', yeast: '#cfe0ea',
      blast: '#c8d8f0', blastauer: '#c8d8f0', faggot: '#e7cfcf', hyperseg: '#f2dce4', pelger: '#f2dce4', smudge: '#b9c9dd', haemophag: '#cfe0ea', nrbc: '#d8b8c8', bacteria: '#f2dce4'}[kind] || '#dde6f0';
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = cyto; g.fill();
    g.strokeStyle = 'rgba(60,40,80,.25)'; g.lineWidth = 1; g.stroke();
    const nuc = kind === 'blast' || kind === 'blastauer' ? '#7b84c8' : kind === 'lymph' || kind === 'smudge' ? '#3b2a63' : '#5b3a7a';
    const lobe = (ox, oy, rr) => { g.beginPath(); g.arc(ox, oy, rr, 0, Math.PI * 2); g.fillStyle = nuc; g.fill(); };
    if (kind === 'lymph') { lobe(0, 0, r * 0.82); g.beginPath(); g.arc(0, 0, r * 0.82, 0, Math.PI * 2); g.strokeStyle = '#2a1c48'; g.stroke(); }
    else if (kind === 'smudge') { g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = r * (0.7 + R() * 0.7); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = 'rgba(70,50,110,.75)'; g.fill(); }
    else if (kind === 'mono' || kind === 'haemophag' || kind === 'yeast') {
      g.beginPath(); g.arc(0, 0, r * 0.78, 0.6, Math.PI * 1.7); g.quadraticCurveTo(0, 0, Math.cos(0.6) * r * 0.78, Math.sin(0.6) * r * 0.78); g.fillStyle = nuc; g.fill();
      if (kind === 'yeast') for (let i = 0; i < 15; i++) { const a = R() * 6.283, q = r * (0.25 + 0.62 * Math.sqrt(R())); g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * 0.13, r * 0.105, a, 0, 6.283); g.fillStyle = '#eef5fa'; g.fill(); g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * 0.075, r * 0.055, a, 0, 6.283); g.fillStyle = '#6a2a72'; g.fill(); }
      if (kind === 'haemophag') { drawRBC(g, -r * 0.45, r * 0.45, r * 0.3, {pallor: 0.3}, R); }
    } else if (kind === 'blast' || kind === 'blastauer') {
      lobe(0, 0, r * 0.76); g.beginPath(); g.arc(-r * 0.2, -r * 0.18, r * 0.2, 0, Math.PI * 2); g.fillStyle = '#aeb6e8'; g.fill();
      if (kind === 'blastauer') { g.save(); g.rotate(R() * 3); g.fillStyle = '#d4607a'; g.fillRect(r * 0.1, -r * 0.06, r * 0.75, r * 0.13); g.restore(); }
    } else if (kind === 'faggot') {
      lobe(-r * 0.1, 0, r * 0.62);
      for (let i = 0; i < 5; i++) { g.save(); g.rotate(-0.6 + i * 0.3); g.fillStyle = '#d4607a'; g.fillRect(r * 0.2, -r * 0.04, r * 0.8, r * 0.1); g.restore(); }
      for (let i = 0; i < 26; i++) { g.beginPath(); g.arc((R() - 0.5) * r * 1.5, (R() - 0.5) * r * 1.5, r * 0.07, 0, Math.PI * 2); g.fillStyle = '#b05878'; g.fill(); }
    } else if (kind === 'nrbc') { lobe(0, 0, r * 0.55); }
    else {
      const lobes = kind === 'hyperseg' ? 6 : kind === 'pelger' ? 2 : kind === 'band' ? 1 : kind === 'eos' ? 2 : 3 + Math.floor(R() * 2);
      if (kind === 'band') { g.beginPath(); g.arc(0, 0, r * 0.6, 0.3, Math.PI * 1.75); g.lineWidth = r * 0.42; g.strokeStyle = nuc; g.stroke(); g.lineWidth = 1; }
      else for (let i = 0; i < lobes; i++) { const a = i / lobes * Math.PI * 2 + 0.4; lobe(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.3); }
      const gr = kind === 'eos' ? '#e8742a' : kind === 'baso' ? '#5b3a9a' : kind === 'toxic' ? '#7a4a3a' : '#e0b7c4';
      const nG = kind === 'eos' ? 26 : kind === 'toxic' ? 30 : 16;
      for (let i = 0; i < nG; i++) { const a = R() * Math.PI * 2, rr = r * (0.45 + R() * 0.5); g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, r * (kind === 'eos' || kind === 'toxic' ? 0.12 : 0.06), 0, Math.PI * 2); g.fillStyle = gr; g.fill(); }
      if (kind === 'toxic') { g.beginPath(); g.ellipse(r * 0.6, -r * 0.5, r * 0.26, r * 0.16, 0.5, 0, Math.PI * 2); g.fillStyle = '#9fc3e0'; g.fill(); }
    }
    g.restore();
  }

  function draw(cv, key, opt) {
    opt = opt || {}; const f = FILMS[key] || FILMS.normo;
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, R = rng(opt.seed || 7);
    const zoom = opt.zoom || 1, unit = Math.min(W, H) / 17 * zoom;   // one red cell radius
    g.fillStyle = f.bg || '#121b26'; g.fillRect(0, 0, W, H);
    // faint plasma wash
    const bgg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
    bgg.addColorStop(0, 'rgba(210,180,200,.10)'); bgg.addColorStop(1, 'rgba(90,70,110,.04)');
    g.fillStyle = bgg; g.fillRect(0, 0, W, H);
    const o = f.rbc || {};
    const n = Math.round((W * H) / (unit * unit * 10) * (o.n == null ? 1 : o.n));
    const spots = [];
    for (let i = 0; i < n; i++) {
      let x = R() * W, y = R() * H, tries = 0;
      while (tries++ < 8 && spots.some(s => Math.hypot(s[0] - x, s[1] - y) < unit * 1.75)) { x = R() * W; y = R() * H; }
      spots.push([x, y]);
      let kind = '', pallor = (o.pallor || 0.36) + (R() - 0.5) * 0.06, poly = false, howell = false; const stip = !!o.stip && R() < o.stip, para = o.para && R() < o.para ? (o.thin ? 'thin' : R() < (o.tetrad || 0) ? 'cross' : 'ring') : '';
      const pick = R();
      let acc = 0; const roll = (p, k) => { if (!p) return false; acc += p; return pick < acc ? (kind = k, true) : false; };
      roll(o.frag, 'frag') || roll(o.sickle, 'sickle') || roll(o.sphero, 'sphero') || roll(o.target, 'target') ||
        roll(o.bite, 'bite') || roll(o.blister, 'blister') || roll(o.acanth, 'acanth') || roll(o.pencil, 'pencil') || roll(o.oval, 'oval');
      if (o.howell && R() < o.howell) howell = true;
      if (o.poly && R() < o.poly) poly = true;
      const size = unit * (o.size || 1) * (1 + (R() - 0.5) * 2 * (o.aniso || 0.05)) * (poly ? 1.12 : 1);
      if (o.rouleaux && R() < 0.5) {
        const a = R() * Math.PI, m = 3 + Math.floor(R() * 4);
        for (let j = 0; j < m; j++) drawRBC(g, x + Math.cos(a) * j * size * 0.75, y + Math.sin(a) * j * size * 0.75, size, {pallor, rot: a + Math.PI / 2, kind: 'oval'}, R);
        continue;
      }
      drawRBC(g, x, y, size, {kind, pallor, poly, howell, stip, para, rot: R() * Math.PI * 2}, R);
    }
    // platelets
    for (let i = 0; i < (f.plt == null ? 12 : f.plt); i++) {
      const x = R() * W, y = R() * H, pr = unit * (f.bigplt && R() < 0.6 ? 0.55 : 0.26);
      g.beginPath();
      for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2, rr = pr * (0.7 + R() * 0.7); g[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.closePath(); g.fillStyle = '#8b6fb0'; g.fill();
    }
    // white cells, each labelled
    const labels = [];
    (f.wbc || []).forEach((k, i) => {
      const cols = Math.ceil(Math.sqrt((f.wbc || []).length));
      const cx = W * ((i % cols) + 0.5 + (R() - 0.5) * 0.3) / cols, cy = H * (Math.floor(i / cols) + 0.5 + (R() - 0.5) * 0.3) / Math.ceil((f.wbc || []).length / cols);
      const r = unit * (k === 'lymph' || k === 'nrbc' ? 1.5 : k === 'blast' || k === 'blastauer' || k === 'faggot' || k === 'mono' || k === 'haemophag' ? 2.3 : k === 'yeast' ? 2.6 : 1.9);
      if (k === 'bacteria') { for (let j = 0; j < 40; j++) { g.beginPath(); g.ellipse(cx + (R() - 0.5) * unit * 7, cy + (R() - 0.5) * unit * 7, unit * 0.18, unit * 0.1, R() * 3, 0, Math.PI * 2); g.fillStyle = '#4b5bc0'; g.fill(); } labels.push([cx, cy, 'bacteria in the plasma']); return; }
      drawWBC(g, cx, cy, r, k, R);
      const nm = {neut: 'neutrophil', band: 'band (left shift)', toxic: 'toxic granulation', eos: 'eosinophil', baso: 'basophil', lymph: 'lymphocyte',
        mono: 'monocyte', yeast: 'yeasts in a monocyte', blast: 'blast', blastauer: 'blast with an Auer rod', faggot: 'bundled Auer rods (APL)', hyperseg: 'hypersegmented neutrophil', pelger: 'two-lobed neutrophil',
        smudge: 'smudge cell', haemophag: 'macrophage eating a red cell', nrbc: 'nucleated red cell'}[k];
      if (nm) labels.push([cx, cy + r + 4, nm]);
    });
    if (opt.labels !== false) {
      g.font = '600 ' + Math.max(11, Math.round(unit * 0.95)) + 'px system-ui, sans-serif'; g.textAlign = 'center';
      labels.forEach(([x, y, t]) => {
        const w = g.measureText(t).width + 10;
        x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x));
        g.fillStyle = 'rgba(8,12,16,.82)'; g.fillRect(x - w / 2, y, w, 18); g.strokeStyle = 'rgba(127,211,230,.5)'; g.strokeRect(x - w / 2, y, w, 18);
        g.fillStyle = '#cdf3fb'; g.fillText(t, x, y + 13);
      });
    }
    // oil-immersion vignette
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.62);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  window.BSmear = {FILMS, draw};
})();
