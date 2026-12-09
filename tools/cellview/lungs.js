// Lung close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'alv-ards', sim: 'lungs', lv: 'Cell', title: 'Alveolus: gas exchange, then ARDS', zout: 'vent-organ', zin: null,
  kw: /ards|alveol|gas exchange|hypox|oxygenat|pao2|fio2|peep|surfactant|pneumonia|aspiration|sepsis|edema|oedema|p\/f/i,
  steps: [
    {t: 'Normal alveolus', d: 'Thin <b>type I cells</b> line the air sac; <b>type II cells</b> make surfactant, which lowers surface tension so the alveolus does not collapse at the end of a breath. The air–blood barrier is less than 1 µm thick.'},
    {t: 'Gas exchange', d: 'Oxygen diffuses from alveolar gas (PAO₂ ≈ 100 mmHg) into the capillary and binds haemoglobin; CO₂ diffuses the other way. A red cell spends about 0.75 s in the capillary and is fully loaded within the first third.'},
    {t: 'Injury: the capillary leaks', d: 'Sepsis, pneumonia, aspiration or trauma activate <b>neutrophils</b>, which release proteases and oxygen radicals. Endothelial and epithelial cells are damaged and protein-rich fluid floods the alveolus (non-cardiogenic oedema).'},
    {t: 'Hyaline membranes and collapse', d: 'Plasma proteins and dead cells form <b>hyaline membranes</b>. Surfactant is washed out and inactivated, so alveoli collapse (atelectasis). Blood passes airless alveoli without picking up oxygen: <b>shunt</b>. PaO₂/FiO₂ falls below 300 (mild), 200 (moderate) or 100 (severe).'}],
  tx: {on: 'Lung-protective ventilation + PEEP', d: 'PEEP holds collapsed alveoli open at end-expiration (recruitment) and spreads fluid over a larger area, so more blood meets air and oxygenation improves. Low tidal volume (6 mL/kg predicted body weight) and plateau pressure under 30 cmH₂O limit stretch injury. Prone positioning opens the back of the lungs. None of these remove the cause: treat the sepsis or pneumonia.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1218', '#060407');
    const inj = G.on(2), col = G.on(3), peep = G.tx, fluid = inj * (1 - peep * .45), coll = col * (1 - peep * .8);
    const br = 1 + Math.sin(G.t * 1.6) * .05 * (1 - coll * .8);
    // alveolus
    const rx = 260 * br * (1 - coll * .38), ry = 200 * br * (1 - coll * .38), ax = 420, ay = 470 - ry;
    ctx.save(); G.blobPath(ax, ay, rx + 16, ry + 16, 2, .03); ctx.fillStyle = '#e8a0b0'; ctx.fill();
    G.blobPath(ax, ay, rx, ry, 2, .03); const g = ctx.createRadialGradient(ax, ay - 40, 20, ax, ay, rx); g.addColorStop(0, '#20303e'); g.addColorStop(1, '#14202a'); ctx.fillStyle = g; ctx.fill();
    // surfactant
    ctx.lineWidth = 5; ctx.strokeStyle = G.rgba('#f0e070', .8 * (1 - col * .8)); ctx.stroke();
    // fluid
    if (fluid > .02) { ctx.clip(); ctx.fillStyle = G.rgba('#e8c890', .55); const fy = ay + ry - fluid * ry * 1.4; ctx.fillRect(ax - rx - 20, fy + Math.sin(G.t * 2) * 4, 2 * rx + 40, ry * 2);
      if (col > .05) { ctx.strokeStyle = G.rgba('#ff80c0', col * (1 - peep * .5)); ctx.lineWidth = 10; G.blobPath(ax, ay, rx - 8, ry - 8, 2, .03); ctx.stroke(); } }
    ctx.restore();
    G.label(ax, ay - ry - 4, 'Surfactant layer', ax - 180, 30, {fs: 13, a: 1 - col * .8});
    if (col > .3) G.label(ax + rx * .7, ay - ry * .6, 'Hyaline membrane', ax + 200, 30, {fs: 13, col: '#ffa0d0', a: col});
    // type I/II cells on wall
    G.cell(ax - rx * .2, ay + ry + 6, 60, 10, {fill: '#f0b8c4', edge: '#b06878', nr: .45, seed: 1}); G.label(ax - rx * .2, ay + ry + 6, 'Type I cell (thin)', 120, 590, {fs: 13});
    G.cell(ax + rx * .85, ay - ry * .45, 24, 22, {fill: '#f0d0a0', edge: '#b08850', org: 3, seed: 3, alpha: 1 - inj * .5}); G.label(ax + rx * .85, ay - ry * .45, 'Type II cell (makes surfactant)', 740, 90, {fs: 13});
    // capillary under
    const yC = 530; G.tube(0, 1000, yC, 30, {wall: '#c06070', lum: '#3a0c14', wt: 8});
    G.flow(14, 4, u => [u * 1040 - 20, yC + Math.sin(u * 20) * 6], .12, (x, y, i) => { const load = G.clamp((x - 150) / 300) * (1 - coll * .7); G.rbc(x, y, 13, i, G.mix('#6a1a40', '#d8242c', load)); });
    G.label(900, yC, 'Red cells pick up O₂', 870, 470, {fs: 13});
    // O2/CO2 arrows
    const ge = G.on(1);
    G.flow(10, 6, (u, i) => [ax - 150 + i * 32, ay + 40 + u * (ry + 40)], .45, (x, y, i, u) => { if (coll > .5 && i % 3) return; G.ion(x, y, 'O₂', '#6ad0ff', 9, ge * (1 - fluid * .4)); });
    G.flow(6, 8, (u, i) => [ax - 120 + i * 50, yC - 10 - u * (ry + 80)], .35, (x, y) => G.ion(x, y, 'CO₂', '#c0c0c0', 10, ge * .9));
    // neutrophils
    if (inj > .05) { for (let i = 0; i < 4; i++) G.wbc(200 + i * 120 + Math.sin(G.t + i) * 10, yC - 10 - inj * (40 + i * 20), 20, inj); G.label(320, yC - 50, 'Neutrophils crossing in', 160, 410, {fs: 13, a: inj}); }
    // panel
    const pf = Math.round(450 - inj * 170 - col * 150 + peep * 60 * col + peep * 30 * inj);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(790, 170, 195, 100); G.text(805, 200, 'P/F ratio ' + pf, {al: 'left', fs: 19, col: pf < 200 ? '#ff6060' : pf < 300 ? '#ffb03a' : '#5fe08a'});
    G.text(805, 235, 'SpO₂ ' + Math.round(Math.min(99, 80 + pf / 25)) + '%', {al: 'left', fs: 17}); G.text(805, 260, peep > .5 ? 'PEEP 14' : 'PEEP 5', {al: 'left', fs: 14, col: '#9fb3c2'});
  }});
S.push({id: 'bronchospasm', sim: 'lungs', lv: 'Tissue', title: 'Airway in asthma and COPD: spasm, mucus and inflammation', zout: 'vent-organ',
  kw: /asthma|copd|bronch|wheez|albuterol|salbutamol|ipratropium|status asthmaticus|auto.?peep|air.?trap|steroid|methylpred|magnesium/i,
  steps: [
    {t: 'Normal small airway', d: 'Cross-section of a bronchiole: ciliated epithelium with goblet cells, a thin ring of <b>smooth muscle</b>, and an open lumen. Air moves with very little resistance.'},
    {t: 'Trigger: mast cells release', d: 'An allergen or irritant makes <b>mast cells</b> release histamine and leukotrienes; eosinophils gather. Vagal (acetylcholine) tone rises.'},
    {t: 'Smooth muscle clamps down', d: 'The muscle ring contracts, the wall swells and goblet cells pour out thick <b>mucus</b>. Resistance rises with the 4th power of the narrowing (halve the radius → 16× the resistance).'},
    {t: 'Air trapping', d: 'Air gets in but cannot get out before the next breath. The lungs over-inflate (<b>auto-PEEP</b>), breathing becomes hard work and, on a ventilator, peak pressures climb while plateau pressure stays near normal.'}],
  tx: {on: 'Albuterol + ipratropium + steroids', d: 'Albuterol stimulates β₂ receptors → cAMP rises → smooth muscle relaxes within minutes. Ipratropium blocks the vagal acetylcholine signal. Steroids switch off the inflammatory genes over 4–6 hours, so swelling and mucus settle. IV magnesium also relaxes the muscle. On the ventilator: slow rate, long expiratory time.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1216', '#060406');
    const trig = G.on(1) * (1 - G.tx * .6), sp = G.on(2) * (1 - G.tx * .85), trap = G.on(3) * (1 - G.tx * .8);
    const cx = 400, cy = 300, R = 230, lum = 140 - sp * 95, br = Math.sin(G.t * 1.5) * 4;
    // wall
    const g = ctx.createRadialGradient(cx, cy, lum, cx, cy, R); g.addColorStop(0, '#f0b8c0'); g.addColorStop(1, '#a85868'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, G.TAU); ctx.fill();
    // smooth muscle ring
    ctx.strokeStyle = G.mix('#c04050', '#ff3040', sp); ctx.lineWidth = 14 + sp * 10; ctx.beginPath(); ctx.arc(cx, cy, lum + 55 + (1 - sp) * 20, 0, G.TAU); ctx.stroke();
    ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    // epithelium folded
    ctx.fillStyle = '#f8d0d8'; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * G.TAU, r = lum + 18 + Math.sin(a * 12) * (4 + sp * 12); i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } ctx.fill();
    // lumen
    ctx.fillStyle = '#0c141c'; ctx.beginPath(); ctx.arc(cx, cy, lum + br, 0, G.TAU); ctx.fill();
    // cilia
    ctx.strokeStyle = '#ffe8f0'; ctx.lineWidth = 1.5; for (let i = 0; i < 70; i++) { const a = i / 70 * G.TAU, r = lum + br; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); const w = Math.sin(G.t * 8 + i) * .08; ctx.lineTo(cx + Math.cos(a + w) * (r - 10), cy + Math.sin(a + w) * (r - 10)); ctx.stroke(); }
    // mucus
    if (sp > .05) { ctx.fillStyle = G.rgba('#e8e8b0', .8 * sp); for (let i = 0; i < 5; i++) { const a = i * 1.3; G.blobPath(cx + Math.cos(a) * (lum - 15), cy + Math.sin(a) * (lum - 15), 22 * sp, 16 * sp, i, .2); ctx.fill(); } }
    // air in/out
    const out = (1 - trap * .8);
    G.flow(10, 3, (u, i) => [cx + Math.cos(i) * (lum * .5) * hash(i), cy + Math.sin(i * 2) * lum * .5 * hash(i + 1)], .5, (x, y, i, u) => G.ion(x, y, i % 2 ? 'O₂' : 'CO₂', i % 2 ? '#6ad0ff' : '#c0c0c0', 9, (.4 + .6 * Math.sin(u * Math.PI)) * (i % 2 ? 1 : out)));
    // mast cells & eos
    if (trig > .02) for (let i = 0; i < 5; i++) { const a = i * 1.25 + .5, x = cx + Math.cos(a) * (R - 25), y = cy + Math.sin(a) * (R - 25);
      G.cell(x, y, 16, 14, {fill: '#b080d0', edge: '#704090', nr: .35, alpha: trig, seed: i}); G.flow(4, i * 4, u => [x + Math.cos(a + u * 2) * u * 50, y + Math.sin(a + u * 2) * u * 50], .5, (px, py) => G.dot(px, py, 3, '#e0a0ff', 5, trig * .8)); }
    G.label(cx + R * .7, cy - R * .7, 'Mast cells releasing histamine', 760, 50, {fs: 13, a: trig});
    G.label(cx, cy - lum - 55, 'Airway smooth muscle', 770, 120, {fs: 13}); G.label(cx - lum * .6, cy + lum * .6, sp > .3 ? 'Mucus plug' : 'Lumen', 120, 540, {fs: 13});
    // flow-volume loop
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(700, 300, 280, 200);
    G.text(840, 318, 'Expiratory flow vs time', {fs: 12, col: '#9fb3c2'});
    G.wave(715, 470, 250, 130, u => { const k = 1 + trap * 4; return Math.exp(-u * 8 / k) * (1 - trap * .5); }, '#5fe08a', 2.5);
    if (trap > .2) { G.text(840, 485, 'Flow still going when next breath starts', {fs: 11, col: '#ffb03a'}); }
    const pk = Math.round(22 + sp * 28), pl = Math.round(18 + trap * 4);
    G.text(715, 345, 'Peak ' + pk + '  Plateau ' + pl + '  cmH₂O', {al: 'left', fs: 14, col: pk > 40 ? '#ff6060' : '#cfdbe4'});
  }});
S.push({id: 'vent-organ', sim: 'lungs', lv: 'Organ', title: 'Cutaway: a ventilator breath, and a tension pneumothorax', zin: 'alv-ards',
  kw: /ventilat|tidal|pneumothorax|tension|chest tube|needle decomp|barotrauma|plateau|intubat|mechanical/i,
  steps: [
    {t: 'Spontaneous breath', d: 'Normally the diaphragm drops and pleural pressure becomes more negative, pulling air in. The thin pleural space between lung and chest wall holds them together.'},
    {t: 'Ventilator breath', d: 'A ventilator <b>pushes</b> air in with positive pressure. Pressure inside the chest rises during inspiration, which squeezes the great veins and can lower venous return and blood pressure, especially in hypovolaemic patients.'},
    {t: 'Air leaks into the pleural space', d: 'A tear in the lung (barotrauma, a line, trauma) lets air into the pleural space. With each positive-pressure breath more air goes in and cannot get out: a one-way valve.'},
    {t: 'Tension: the heart cannot fill', d: 'The trapped air collapses the lung and pushes the mediastinum to the other side, kinking the vena cavae. Venous return falls: hypotension, rising peak pressures, falling SpO₂, absent breath sounds and, late, tracheal deviation.'}],
  tx: {on: 'Needle decompression / finger thoracostomy + chest tube', d: 'Releasing the trapped air (needle in the 2nd intercostal space midclavicular line or 4th–5th space anterior axillary line, then a chest tube) lets the lung re-expand and the mediastinum swing back. Venous return and blood pressure recover within seconds.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#141016', '#050406');
    const vent = G.on(1), ptx = G.on(2) * (1 - G.tx), ten = G.on(3) * (1 - G.tx);
    const ph = (G.t * .33) % 1, insp = ph < .4 ? Math.sin(ph / .4 * Math.PI / 2) : Math.cos((ph - .4) / .6 * Math.PI / 2), shift = ten * 70;
    const cx = 450, cy = 320;
    // diaphragm
    ctx.strokeStyle = '#c06a6a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx - 300, cy + 200); ctx.quadraticCurveTo(cx - 150, cy + 80 + insp * 40 + ten * 50, cx, cy + 140); ctx.quadraticCurveTo(cx + 150, cy + 80 + insp * 40, cx + 300, cy + 200); ctx.stroke();
    // lungs
    const lung = (side, scale) => { const x = cx + side * 150; ctx.save(); ctx.translate(x + (side > 0 ? shift * .4 : 0), cy - 10); ctx.scale(side * scale * (1 + insp * .06), scale * (1 + insp * .08));
      const g = ctx.createRadialGradient(40, -40, 10, 20, 0, 220); g.addColorStop(0, '#f8c4cc'); g.addColorStop(.7, '#d88898'); g.addColorStop(1, '#a85868'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-30, -200); ctx.bezierCurveTo(40, -215, 120, -120, 135, 20); ctx.bezierCurveTo(145, 110, 140, 160, 125, 185);
      ctx.bezierCurveTo(70, 150, 10, 150, -60, 175); ctx.bezierCurveTo(side > 0 ? -20 : -70, 120, side > 0 ? -5 : -70, 60, side > 0 ? -40 : -75, 20); ctx.bezierCurveTo(-80, -60, -75, -150, -30, -200); ctx.fill();
      ctx.strokeStyle = 'rgba(120,40,60,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.quadraticCurveTo(40, 0, 130, 60); ctx.stroke();
      ctx.fillStyle = 'rgba(90,30,50,.12)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(-40 + hash(i) * 160, -170 + hash(i + 5) * 330, 6 + hash(i + 2) * 8, 0, G.TAU); ctx.fill(); } ctx.restore(); };
    // pleural air on patient right (image left)
    if (ptx > .02) { ctx.fillStyle = G.rgba('#203848', .9); ctx.beginPath(); ctx.ellipse(cx - 160, cy, 150, 220, 0, 0, G.TAU); ctx.fill(); }
    lung(-1, 1 - ptx * .55); lung(1, 1);
    G.label(cx - 210, cy + 60, ptx > .3 ? 'Collapsed lung' : 'Right lung', 90, 500, {fs: 13}); if (ptx > .2) G.label(cx - 260, cy - 120, 'Air trapped in pleural space', 120, 60, {fs: 13, col: '#9ae0ff', a: ptx});
    // ribcage
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 9; ctx.globalAlpha = .55;
    for (let i = 0; i < 7; i++) { const y = cy - 170 + i * 50; ctx.beginPath(); ctx.ellipse(cx, y, 300 + insp * 8, 40, 0, Math.PI * .05, Math.PI * .95); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // mediastinum heart + trachea
    const mx = cx + shift;
    ctx.fillStyle = '#c03a44'; ctx.beginPath(); ctx.ellipse(mx + 30, cy + 60, 75, 90, -.4, 0, G.TAU); ctx.fill();
    ctx.strokeStyle = '#d8d0c0'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(cx, 20); ctx.quadraticCurveTo(cx, 80, mx, cy - 130); ctx.stroke();
    ctx.strokeStyle = '#4050a8'; ctx.lineWidth = 18 - ten * 12; ctx.beginPath(); ctx.moveTo(mx - 40, cy - 160); ctx.quadraticCurveTo(mx - 50 - ten * 30, cy - 40, mx - 20, cy + 20); ctx.moveTo(mx - 10, cy + 260); ctx.lineTo(mx, cy + 120); ctx.stroke();
    G.label(mx + 30, cy + 60, 'Heart', mx + 230, cy + 150, {fs: 13}); G.label(mx - 45, cy - 80, ten > .3 ? 'Vena cava kinked' : 'Superior vena cava', 820, 80, {fs: 13, col: ten > .3 ? '#ffb0a0' : undefined});
    // air in
    if (vent > .05) G.flow(8, 2, u => [cx + Math.sin(u * 12) * 5, 20 + u * 150], .3 * (ph < .4 ? 1 : 0) + .02, (x, y) => G.ion(x, y, '', '#6ad0ff', 6, vent * insp));
    if (ptx > .05) G.flow(6, 9, u => [cx - 180 - u * 80, cy - 40 + Math.sin(u * 8) * 20], .5, (x, y) => G.dot(x, y, 6, '#9ae0ff', 8, ptx * insp));
    if (G.tx > .05) { G.arrow(40, cy - 120, cx - 280, cy - 120, '#7af0a0', 4, G.tx); G.label(80, cy - 120, 'Needle / chest tube', 120, cy - 160, {fs: 13, col: '#7af0a0', a: G.tx}); }
    // waveform + numbers
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 380, 225, 205);
    const pk = Math.round((vent ? 18 : 0) + ten * 22 + ptx * 6), sbp = Math.round(120 - vent * 6 - ten * 55);
    G.wave(775, 470, 195, 60, u => { const p = (u * 3) % 1; return vent > .5 ? (p < .35 ? Math.min(1, p / .1) * (pk / 45) : 0) : -(p < .4 ? Math.sin(p / .4 * Math.PI) * .2 : 0); }, '#f0d050', 2);
    G.text(870, 396, vent > .5 ? 'Airway pressure (positive)' : 'Pleural pressure (negative)', {fs: 12, col: '#9fb3c2'});
    G.text(775, 500, 'Peak ' + (vent > .5 ? pk : '—') + ' cmH₂O', {al: 'left', fs: 16, col: pk > 35 ? '#ff6060' : '#cfdbe4'});
    G.text(775, 530, 'BP ' + sbp + '/' + Math.round(sbp * .6), {al: 'left', fs: 18, col: sbp < 90 ? '#ff6060' : '#5fe08a'}); G.text(775, 560, 'SpO₂ ' + Math.round(97 - ptx * 6 - ten * 10) + '%', {al: 'left', fs: 18, col: ten > .4 ? '#ffb03a' : '#5fe08a'});
  }});
})();
