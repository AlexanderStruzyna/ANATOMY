// Brain close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'stroke-cell', sim: 'brain-sim', lv: 'Cell', title: 'Ischaemic stroke: what happens inside the neurons', zout: 'icp-organ', zin: 'bbb-tissue',
  kw: /stroke|ischemi|ischaemi|occlusion|mca|aca|pca|basilar|lvo|tpa|alteplase|tenecteplase|thrombectomy|penumbra|clot/i,
  steps: [
    {t: 'Normal: blood feeds the neurons', d: 'Red cells in the capillary deliver oxygen and glucose. Neurons burn them to make ATP, and about half of that ATP runs the <b>Na⁺/K⁺ pump</b> that keeps each neuron ready to fire. The brain has almost no stored fuel.'},
    {t: 'A clot stops the flow', d: 'An embolus or thrombus blocks the artery. Within seconds oxygen runs out. Below about 20 mL/100 g/min the neurons stop firing (the deficit appears). Below about 10 they start to die: this is the <b>core</b>. The ring around it with flow in between is the <b>penumbra</b>: silent but still alive.'},
    {t: 'Pumps fail and cells swell', d: 'Without ATP the Na⁺/K⁺ pump stops. Sodium and water rush in and potassium leaks out: the neurons and astrocytes swell (<b>cytotoxic oedema</b>, bright on diffusion MRI within minutes).'},
    {t: 'Glutamate and calcium: excitotoxicity', d: 'Depolarised neurons dump <b>glutamate</b>. It opens NMDA receptors on neighbours, calcium floods in and switches on enzymes and free radicals that digest the cell from the inside. The core cells break apart (necrosis); the injury spreads into the penumbra over hours.'},
    {t: 'The penumbra is what treatment saves', d: 'About <b>1.9 million neurons</b> are lost each minute of a large vessel stroke. The core cannot be saved, but the penumbra can if flow returns in time. That is why door-to-needle and door-to-groin times matter.'}],
  tx: {on: 'Give tenecteplase / alteplase', d: 'The thrombolytic converts plasminogen in the clot into <b>plasmin</b>, which cuts the fibrin mesh. The clot breaks up, red cells flow again, ATP is remade, the pumps restart and penumbral neurons recover. For a large vessel occlusion, thrombectomy pulls the clot out with a stent retriever or aspiration. The main risk is bleeding into the injured tissue.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1e1620', '#07050a');
    const block = G.on(1) * (1 - G.tx), swell = G.on(2) * (1 - G.tx * .8), exc = G.on(3) * (1 - G.tx * .9);
    // capillary
    G.tube(0, 1000, 90, 42, {wall: '#c06a78', lum: '#3a0c14', wt: 12});
    // clot
    if (block > .02 || G.tx > .02) { ctx.save(); ctx.globalAlpha = Math.max(block, G.on(1) * (1 - G.tx)); ctx.fillStyle = '#6a1a20'; G.blobPath(360, 90, 70, 40, 3, .08); ctx.fill();
      ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 1.5; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(300 + hash(i) * 120, 55 + hash(i + 1) * 70); ctx.lineTo(300 + hash(i + 2) * 120, 55 + hash(i + 3) * 70); ctx.stroke(); } ctx.restore();
      G.label(360, 70, G.tx > .5 ? 'Plasmin cutting the fibrin' : 'Clot (fibrin + platelets + red cells)', 360, 18, {fs: 13}); }
    const flow = 1 - block * .97;
    G.flow(22, 2, (u, i) => [u * 1040 - 20, 90 + ((i * 29) % 50 - 25)], .22 * flow, (x, y, i) => { if (block > .5 && x > 420) return; G.rbc(x, y, 11, i, '#c8242c'); });
    if (G.tx > .05) G.swarm(10, 5, 300, 60, 120, 60, (x, y) => G.dot(x, y, 4, '#7af0a0', 6, G.tx));
    // neurons: core (left), penumbra (right), normal far right
    const nrn = (x, y, s, k, zone) => {
      const dmg = zone === 'core' ? Math.max(swell, exc) : zone === 'pen' ? swell * .6 + exc * .35 : 0;
      const sw = 1 + dmg * .28, col = G.mix('#e0a0b8', zone === 'core' ? '#6a5060' : '#a08090', G.clamp(dmg));
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      for (let d = 0; d < 6; d++) { const a = d / 6 * G.TAU + k, l = 85 * s * (zone === 'core' ? 1 - exc * .35 : 1); ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(a + .3) * l * .6, y + Math.sin(a + .3) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
      ctx.restore();
      G.cell(x, y, 34 * s * sw, 30 * s * sw, {fill: col, edge: G.mix('#a05070', '#3a2a30', dmg), org: 5, seed: k, nr: .3, wob: .05 + dmg * .1});
      // ATP sparks
      const atp = zone === 'normal' ? 1 : 1 - Math.min(1, G.on(1) * (1 - G.tx)) * (zone === 'core' ? 1 : .6);
      G.swarm(4, k * 7, x - 25 * s, y - 25 * s, 50 * s, 50 * s, (px, py) => G.dot(px, py, 3, '#ffe060', 6, atp * .9), 3);
      // Na/water influx
      if (swell > .05 && zone !== 'normal') G.flow(5, k * 3, u => [x + Math.cos(k + u * 6) * (60 - u * 30) * s, y + Math.sin(k + u * 6) * (60 - u * 30) * s], .6, (px, py) => G.ion(px, py, 'Na', '#4aa8e8', 7, swell));
      if (exc > .05 && zone !== 'normal') G.flow(5, k * 5, u => [x + 40 * s - u * 30 * s, y - 40 * s + u * 30 * s], .8, (px, py) => G.ion(px, py, 'Ca', '#e8c04a', 7, exc));
    };
    G.glow(260, 360, 230, '#ff3030', .18 * G.on(1) * (1 - G.tx * .6)); G.glow(620, 380, 260, '#ffa030', .12 * G.on(1) * (1 - G.tx));
    nrn(180, 300, .9, 1, 'core'); nrn(300, 460, .85, 2, 'core'); nrn(560, 280, .9, 3, 'pen'); nrn(660, 470, .85, 4, 'pen'); nrn(880, 330, .9, 5, 'normal');
    if (exc > .05) G.swarm(24, 9, 120, 220, 600, 320, (x, y) => G.dot(x, y, 3.5, '#9af06a', 5, exc * .8));
    G.label(180, 300, 'CORE', 180, 200, {fs: 14, b: 1, col: '#ff9a9a', a: G.on(1)}); G.label(600, 300, 'PENUMBRA', 610, 190, {fs: 14, b: 1, col: '#ffc070', a: G.on(1)});
    G.label(880, 330, 'Normal neuron', 880, 220, {fs: 13});
    if (exc > .2) G.label(400, 360, 'Glutamate', 430, 560, {fs: 13, col: '#c0ff9a'});
    // timer
    if (G.on(4) > .05) { const m = Math.floor(G.t * 4 % 60); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 500, 220, 80);
      G.text(870, 525, G.tx > .5 ? 'Flow restored' : 'Minutes without flow: ' + m, {fs: 15, col: G.tx > .5 ? '#7af0a0' : '#ffb03a'}); G.text(870, 556, G.tx > .5 ? 'Penumbra recovering' : '≈' + (m * 1.9).toFixed(0) + ' million neurons lost', {fs: 14}); }
  }});
S.push({id: 'bbb-tissue', sim: 'brain-sim', lv: 'Tissue', title: 'Blood-brain barrier and the two kinds of brain swelling', zout: 'icp-organ', zin: 'stroke-cell',
  kw: /edema|oedema|blood.brain|tumou?r|metasta|dexameth|hypertonic|mannitol|swelling|abscess|bbb/i,
  steps: [
    {t: 'The barrier', d: 'Brain capillary cells are sealed by <b>tight junctions</b> and wrapped by astrocyte end-feet. Water, O₂ and CO₂ cross easily, glucose has a carrier, but sodium, proteins and most drugs cannot pass freely. Because sodium cannot cross, raising blood sodium pulls water <b>out</b> of the brain.'},
    {t: 'Cytotoxic oedema', d: 'In ischaemia or trauma the cells themselves swell (pumps fail). The barrier is still intact at first. Water moves from the space between cells into them.'},
    {t: 'Vasogenic oedema', d: 'Tumours, abscesses, trauma and late infarcts open the tight junctions. Plasma proteins and fluid leak into the white matter (finger-like oedema on CT). Volume rises and so does intracranial pressure.'},
    {t: 'Osmotherapy', d: 'Turn on the treatment to see hypertonic saline or mannitol make the blood saltier than the brain. Water is drawn out of the brain wherever the barrier is intact.'}],
  tx: {on: 'Hypertonic saline / mannitol (+ steroid for tumour)', d: 'Hypertonic saline (e.g. 3% or 23.4%) or mannitol raises plasma osmolality, so water leaves the brain across the intact barrier and ICP falls within minutes. Dexamethasone tightens a leaky barrier around tumours and abscesses (vasogenic oedema) over hours to days; it does not help stroke or trauma oedema.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1420', '#060409');
    const cyt = G.on(1) * (1 - G.tx * .7), vas = G.on(2) * (1 - G.tx * .6), osm = G.tx;
    // capillary cross-section centre
    const cx = 500, cy = 300;
    for (let i = 0; i < 4; i++) { const a = i / 4 * G.TAU + .4, gap = vas * 14;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#d88a98'; ctx.beginPath(); ctx.arc(0, 0, 120, gap / 120, G.TAU / 4 - gap / 120); ctx.arc(0, 0, 92, G.TAU / 4 - gap / 92, gap / 92, true); ctx.closePath(); ctx.fill(); ctx.restore();
      const ja = a; G.dot(cx + Math.cos(ja) * 106, cy + Math.sin(ja) * 106, 7, vas > .3 ? '#ff6060' : '#40e0c0', 6); }
    ctx.fillStyle = '#3a0c14'; ctx.beginPath(); ctx.arc(cx, cy, 92, 0, G.TAU); ctx.fill();
    G.flow(8, 3, (u, i) => [cx - 70 + u * 140, cy - 50 + (i % 4) * 30], .2, (x, y, i) => G.rbc(x, y, 14, i));
    G.label(cx + 106, cy, 'Tight junction', 820, 160, {fs: 13});
    // astrocyte end-feet ring
    for (let i = 0; i < 9; i++) { const a = i / 9 * G.TAU; G.cell(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150, 32, 18, {fill: '#9ab0d8', edge: '#5a70a0', nuc: false, alpha: .85, seed: i}); }
    G.label(cx + 150, cy - 10, 'Astrocyte end-feet', 860, 230, {fs: 13, a: 1});
    // neurons around
    for (const [x, y, k] of [[140, 130, 1], [150, 470, 2], [860, 470, 3], [820, 90, 4]]) {
      const sw = 1 + cyt * .3 - osm * .08; G.cell(x, y, 55 * sw, 45 * sw, {fill: G.mix('#e0a8c0', '#c0a0b0', cyt), edge: '#a05070', org: 4, seed: k});
      if (cyt > .05) G.flow(5, k, u => [x + Math.cos(k + u * 5) * (90 - u * 40), y + Math.sin(k + u * 5) * (90 - u * 40)], .5, (px, py) => G.dot(px, py, 4, '#6ac0ff', 4, cyt));
    }
    G.label(140, 130, cyt > .3 ? 'Swollen neuron (cytotoxic)' : 'Neuron', 140, 40, {fs: 13});
    // vasogenic leak
    if (vas > .05) G.flow(26, 11, (u, i) => { const a = (i % 4) / 4 * G.TAU + .4; return [cx + Math.cos(a + (hash(i) - .5) * .3) * (110 + u * 240), cy + Math.sin(a + (hash(i) - .5) * .3) * (110 + u * 240)]; }, .25, (x, y, i) => G.dot(x, y, i % 3 ? 4 : 6, i % 3 ? '#6ac0ff' : '#f0e070', 4, vas * .9));
    if (vas > .3) G.label(cx + 80, cy + 180, 'Protein-rich fluid leaking into the brain', 720, 560, {fs: 13, col: '#ffe090'});
    // osmotic water out
    if (osm > .05) { G.flow(24, 21, (u, i) => { const a = i / 24 * G.TAU; return [cx + Math.cos(a) * (330 - u * 220), cy + Math.sin(a) * (300 - u * 200)]; }, .35, (x, y) => G.dot(x, y, 4, '#6ac0ff', 6, osm));
      G.ion(cx - 30, cy + 40, 'Na', '#4aa8e8', 10, osm); G.ion(cx + 30, cy + 40, 'Na', '#4aa8e8', 10, osm); G.label(cx, cy + 40, 'Salty plasma pulls water in', cx, cy + 240, {fs: 13, col: '#9ae0ff', a: osm}); }
    const icp = Math.round(10 + cyt * 8 + vas * 14 - osm * 8);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 530, 180, 56); G.text(110, 558, 'ICP ' + icp + ' mmHg', {fs: 20, col: icp > 22 ? '#ff6060' : icp > 15 ? '#ffb03a' : '#5fe08a'});
  }});
S.push({id: 'icp-organ', sim: 'brain-sim', lv: 'Organ', title: 'Cutaway: a growing bleed, rising pressure and herniation', zin: 'bbb-tissue',
  kw: /icp|intracranial|hernia|midline|shift|hematoma|haematoma|bleed|hemorrhag|haemorrhag|sdh|edh|ich|sah|evd|ventric|cushing|uncal|subfalcine|mannitol|hypertonic/i,
  steps: [
    {t: 'Normal coronal cutaway', d: 'The skull is a closed box holding brain (~80%), blood (~10%) and CSF (~10%). Normal ICP is <b>5–15 mmHg</b>. Cerebral perfusion pressure = MAP − ICP, normally above 60.'},
    {t: 'A haematoma grows', d: 'A bleed adds volume. At first the box compensates (<b>Monro–Kellie</b>): CSF is pushed out of the ventricles into the spinal canal and veins empty. ICP barely changes.'},
    {t: 'Compensation runs out', d: 'Once CSF and venous blood are used up, each extra millilitre raises ICP steeply. The lateral ventricle on that side is squashed and the midline shifts. Perfusion pressure falls and the brain becomes ischaemic.'},
    {t: 'Herniation', d: 'The cingulate gyrus slides under the falx (<b>subfalcine</b>) and the medial temporal lobe (uncus) is pushed over the tentorium (<b>uncal</b>), pressing on CN III (a blown pupil on that side) and the brainstem. <b>Cushing triad</b>: high blood pressure, slow heart rate, irregular breathing.'}],
  tx: {on: 'Lower the pressure (osmotherapy, EVD, surgery)', d: 'Head up 30°, neck straight, normal CO₂ (brief hyperventilation only as a bridge), hypertonic saline or mannitol, sedation, an EVD to drain CSF, and surgical evacuation or hemicraniectomy remove volume. The midline returns, ventricles reopen and perfusion pressure recovers.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141018', '#050407');
    const hv = G.on(1) * (1 - G.tx * .85), late = G.on(2) * (1 - G.tx * .9), hern = G.on(3) * (1 - G.tx);
    const cx = 420, cy = 300, shift = late * 38 + hern * 22;
    // skull + dura
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(cx, cy, 300, 260, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#5a3a40'; ctx.beginPath(); ctx.ellipse(cx, cy, 278, 238, 0, 0, G.TAU); ctx.fill();
    // brain hemispheres (pinkish), right side compressed by bleed on left of image (patient right)
    const brain = (side) => { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 268, 228, 0, 0, G.TAU); ctx.clip();
      const g = ctx.createRadialGradient(cx, cy - 40, 30, cx, cy, 300); g.addColorStop(0, '#f2b8c4'); g.addColorStop(1, '#c87890'); ctx.fillStyle = g;
      ctx.beginPath(); if (side < 0) ctx.rect(cx - 280, cy - 240, 280 + shift, 480); else ctx.rect(cx + shift, cy - 240, 280, 480); ctx.fill();
      ctx.strokeStyle = 'rgba(150,60,90,.5)'; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) { const y = cy - 180 + i * 55; ctx.beginPath(); ctx.moveTo(side < 0 ? cx - 260 : cx + shift + 10, y); for (let x = 0; x < 240; x += 20) ctx.lineTo((side < 0 ? cx - 260 : cx + shift + 10) + x, y + Math.sin(x * .08 + i) * 12); ctx.stroke(); }
      ctx.restore(); };
    brain(-1); brain(1);
    // falx
    ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy - 238); ctx.quadraticCurveTo(cx + shift * .2, cy - 120, cx + shift * .3, cy - 60); ctx.stroke();
    // ventricles
    const lvL = 1 - (hv * .3 + late * .6), lvR = 1 - hv * .15 + late * .2;
    ctx.fillStyle = '#3a6ac0'; ctx.beginPath(); ctx.ellipse(cx - 45 + shift, cy - 30, 22 * Math.max(.15, lvL), 60 * Math.max(.2, lvL), .3, 0, G.TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 45 + shift, cy - 30, 22 * lvR, 60 * lvR, -.3, 0, G.TAU); ctx.fill();
    ctx.fillRect(cx - 5 + shift * .8, cy + 40, 10, 40);
    // haematoma (patient right = image left, crescent)
    const hr = hv * 75 + late * 40;
    if (hr > 2) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 278, 238, 0, 0, G.TAU); ctx.clip(); ctx.fillStyle = '#5a0a12'; ctx.beginPath(); ctx.ellipse(cx - 240, cy - 20, hr, 170, 0, 0, G.TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(cx - 240, cy - 40, hr * .6, 120, 0, 0, G.TAU); ctx.fill(); ctx.restore(); G.label(cx - 220, cy - 20, 'Haematoma', 70, 110, {fs: 13}); }
    // brainstem + tentorium
    ctx.fillStyle = '#d090a8'; ctx.beginPath(); ctx.roundRect(cx - 32 + hern * 12, cy + 150, 64, 120, 20); ctx.fill();
    ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 200, cy + 140); ctx.lineTo(cx - 40, cy + 150); ctx.moveTo(cx + 40, cy + 150); ctx.lineTo(cx + 200, cy + 140); ctx.stroke();
    if (hern > .05) { ctx.fillStyle = G.rgba('#f2a0b8', hern); ctx.beginPath(); ctx.ellipse(cx - 55, cy + 168, 26, 22 * hern, 0, 0, G.TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 8, cy - 120, 30 * hern, 26, 0, 0, G.TAU); ctx.fill();
      G.label(cx - 55, cy + 168, 'Uncus over the tentorium', 150, 560, {fs: 13, col: '#ffb0a0', a: hern}); G.label(cx + 8, cy - 120, 'Cingulate under the falx', 560, 40, {fs: 13, col: '#ffb0a0', a: hern}); }
    G.label(cx + 45 + shift, cy - 30, 'Lateral ventricle (CSF)', 640, 220, {fs: 13}); G.label(cx, cy - 230, 'Falx', cx + 60, cy - 270, {fs: 13}); G.label(cx, cy + 230, 'Brainstem', cx + 150, cy + 270, {fs: 13});
    // ICP curve
    const vol = hv * .55 + late * .35 + hern * .1, icp = Math.round(8 + 4 * vol + 60 * Math.pow(Math.max(0, vol - .5) / .5, 2)), map = Math.round(90 + hern * 60), hr2 = Math.round(80 - hern * 34), cpp = map - icp;
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 60, 225, 190);
    G.wave(780, 220, 185, 130, u => .08 + (u < .5 ? u * .06 : .03 + Math.pow((u - .5) / .5, 2) * .9), '#7fd6e8', 2.5);
    G.dot(780 + vol * 185, 220 - (.08 + (vol < .5 ? vol * .06 : .03 + Math.pow((vol - .5) / .5, 2) * .9)) * 130, 6, '#ffffff', 10);
    G.text(872, 76, 'Pressure vs added volume', {fs: 12, col: '#9fb3c2'}); G.text(872, 238, 'Volume added →', {fs: 11, col: '#9fb3c2'});
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 270, 225, 150);
    G.text(775, 295, 'ICP ' + icp + ' mmHg', {al: 'left', fs: 19, col: icp > 22 ? '#ff6060' : '#5fe08a'}); G.text(775, 328, 'CPP ' + cpp + ' mmHg', {al: 'left', fs: 19, col: cpp < 60 ? '#ffb03a' : '#5fe08a'});
    G.text(775, 360, 'BP ' + (map + 40) + '/' + (map - 20) + '  HR ' + hr2, {al: 'left', fs: 16, col: hern > .4 ? '#ff6060' : '#cfdbe4'}); G.text(775, 392, 'Pupils: ' + (hern > .4 ? 'right blown' : 'equal'), {al: 'left', fs: 16, col: hern > .4 ? '#ff6060' : '#cfdbe4'});
  }});
})();
