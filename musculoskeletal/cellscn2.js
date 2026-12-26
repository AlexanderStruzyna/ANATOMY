// Bone and joint close-ups, set 2: osteoarthritis, joint infection, tendon tear and healing
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// a joint seen in section: two bone ends, cartilage caps, capsule, lining and fluid. o: thin 0..1 (cartilage lost), rough, fluid, col, spur, hard
const joint = (G, o) => { const {ctx} = G, T = G.TAU, cx = 380, gap = 26 - o.thin * 19, cap = 40 * (1 - o.thin * .82);
  G.tissue(0, 0, 780, 600, '#7a3a3c', 6, 220, .35);
  // capsule and fluid
  const sw = o.fluid * 48; ctx.fillStyle = '#d8b8a0'; G.blobPath(cx, 300, 322 + sw, 135 + sw * .9, 3, .012); ctx.fill(); ctx.fillStyle = o.lining || '#d87a78'; G.blobPath(cx, 300, 306 + sw, 119 + sw * .9, 3, .012); ctx.fill(); ctx.fillStyle = o.col; G.blobPath(cx, 300, 290 + sw - (o.thick || 0) * 18, 103 + sw * .9 - (o.thick || 0) * 16, 3, .012); ctx.fill();
  for (const s of [-1, 1]) { const y0 = 300 + s * (gap / 2 + cap), f = s < 0 ? y => y : y => y;
    const curve = (off, w) => { ctx.moveTo(cx - w, 300 + s * (off + 34)); ctx.bezierCurveTo(cx - w * .7, 300 + s * off, cx - w * .3, 300 + s * off, cx, 300 + s * (off + (s < 0 ? -2 : 6))); ctx.bezierCurveTo(cx + w * .3, 300 + s * off, cx + w * .7, 300 + s * off, cx + w, 300 + s * (off + 34)); };
    // cartilage cap
    ctx.save(); ctx.beginPath(); curve(gap / 2, 232); ctx.lineTo(cx + 225, 300 + s * (gap / 2 + 60)); ctx.lineTo(cx - 225, 300 + s * (gap / 2 + 60)); ctx.closePath(); const g = ctx.createLinearGradient(0, 300 + s * gap / 2, 0, 300 + s * (gap / 2 + 45)); g.addColorStop(0, G.mix('#e8f4fa', '#c8b080', o.rough * .7)); g.addColorStop(1, G.mix('#9ac0d4', '#a08868', o.rough * .7)); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    // bone
    ctx.save(); ctx.beginPath(); curve(gap / 2 + cap, 228 + o.spur * 0); ctx.lineTo(cx + 190, 300 + s * 330); ctx.lineTo(cx - 190, 300 + s * 330); ctx.closePath(); ctx.fillStyle = '#e4d2a8'; ctx.fill(); ctx.clip(); ctx.strokeStyle = 'rgba(150,115,70,.55)'; ctx.lineWidth = 5; for (let i = 0; i < 95; i++) { const x = cx - 235 + hash(i + 3) * 470, y = 300 + s * (45 + hash(i * 3 + 1) * 270); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (hash(i) - .5) * 46, y + (hash(i + 7) - .5) * 46); ctx.stroke(); }
    if (o.eat > .02) for (let i = 0; i < 9; i++) { ctx.fillStyle = G.rgba('#6a3a20', .8 * o.eat); G.blobPath(cx - 190 + i * 47, 300 + s * (gap / 2 + cap + 8), 20 * o.eat, 13 * o.eat, i, .15); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = G.mix('#f4e8c8', '#ffffff', o.hard); ctx.lineWidth = 5 + o.hard * 15; ctx.beginPath(); curve(gap / 2 + cap + 3, 224); ctx.stroke();
    if (o.hard > .3) for (const px of [-70, 60]) { ctx.fillStyle = G.rgba('#5a3a28', o.hard * .8); ctx.beginPath(); ctx.ellipse(cx + px, 300 + s * (gap / 2 + cap + 36), 17 * o.hard, 13 * o.hard, 0, 0, T); ctx.fill(); }
    // spurs at the edges
    if (o.spur > .02) for (const e of [-1, 1]) { ctx.fillStyle = '#ecdcb4'; ctx.strokeStyle = '#a88a58'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + e * 205, 300 + s * (gap / 2 + cap + 60)); ctx.quadraticCurveTo(cx + e * (235 + o.spur * 45), 300 + s * (gap / 2 + cap + 45), cx + e * (228 + o.spur * 50), 300 + s * (gap / 2 + cap + 8 - 0)); ctx.quadraticCurveTo(cx + e * 225, 300 + s * (gap / 2 + cap + 14), cx + e * 195, 300 + s * (gap / 2 + cap + 14)); ctx.fill(); ctx.stroke(); }
    // cartilage cells and cracks
    if (cap > 12) for (let i = 0; i < 24; i++) { const x = cx - 190 + i * 16.5, y = 300 + s * (gap / 2 + 9 + hash(i) * (cap - 14) + Math.pow(Math.abs(x - cx) / 200, 3) * 12); G.dot(x, y, 4.2, i % 5 && o.rough < .5 ? '#6a8ab0' : '#8a5a7a'); }
    if (o.rough > .05) { ctx.strokeStyle = G.rgba('#5a4030', .8 * o.rough); ctx.lineWidth = 2.5; for (let i = 0; i < 17; i++) { const x = cx - 170 + i * 21; ctx.beginPath(); ctx.moveTo(x, 300 + s * (gap / 2 + 1)); ctx.lineTo(x + (hash(i) - .5) * 14, 300 + s * (gap / 2 + 5 + cap * .7 * hash(i + 4) + 3)); ctx.stroke(); } } }
  // keeps floating things in the joint space: between the bones they are pressed into the gap
  const inGap = (x, y) => Math.abs(x - cx) < 235 ? [x, 300 + (y - 300) * (gap * .3) / 100, 1] : [x, y, 0];
  return {cx, gap, cap, inGap}; };

S.push({id: 'oa-joint', sim: 'musculoskeletal', own: 1, lv: 'Tissue', title: 'Osteoarthritis: a joint wears faster than it can repair', zin: 'bone-remodel', zout: null,
  kw: /osteoarthrit|\boa\b|arthrit|cartilage|degenerat|wear|joint replacement|arthroplasty|spur|osteophyte|meniscus|nsaid/i,
  src: [['American College of Rheumatology osteoarthritis guideline, 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11488261/'], ['Joint lining in osteoarthritis, review 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5289060/']],
  steps: [
    {t: 'A healthy joint', d: 'Two caps of <b>cartilage</b> glide on a film of thick fluid, smoother than ice on ice. Cartilage has no nerves and no blood vessels, so early damage does not hurt and heals poorly.'},
    {t: 'The surface frays', d: 'Injury, age, extra weight, a bowed leg or inherited weakness change the few cartilage cells. They release <b>enzymes</b> that break collagen. The surface softens and cracks.'},
    {t: 'Bone meets bone', d: 'The cap thins and the space on the X-ray narrows. The bone below gets <b>hard and white</b>, cysts form and <b>spurs</b> grow at the edges. Bone and lining do have nerves: now it hurts.'},
    {t: 'The lining joins in', d: 'Loose cartilage irritates the lining, which swells and makes extra thin fluid. The joint is stiff for less than 30 minutes in the morning and sore after use. Muscles waste and the joint gets less support.'}],
  tx: {on: 'Strengthen, unload, calm, then replace', d: 'No drug grows cartilage back. <b>Exercise</b> and <b>weight loss</b> take load off, and a topical or oral <b>NSAID</b> calms the lining. A steroid injection helps for weeks. When pain rules daily life, <b>replacement</b> puts metal on plastic where bone rubbed on bone.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#181214', '#060405'); const tx = G.tx, r = G.on(1), t = G.on(1) * .25 + G.on(2) * .7, inf = G.on(3) * (1 - tx * .85), imp = tx * G.on(3);
    const J = joint(G, {thin: t, rough: Math.min(1, r * .6 + G.on(2) * .4), hard: G.on(2), spur: G.on(2), fluid: .12 + inf * .6, col: G.mix('#e8d890', '#d8b050', inf), lining: G.mix('#d8908a', '#e04a4a', inf), thick: inf, eat: 0});
    if (r > .1) G.swarm(18, 4, J.cx - 260, 240, 520, 120, (x0, y0, i) => { const [x, y] = J.inGap(x0, y0); if (i % 3) G.dot(x, y, 4, '#ff9a50', 5, r * .8); else { ctx.fillStyle = G.rgba('#e8f0f0', .9 * G.on(2)); G.blobPath(x, y, 9, 5, i, .2); ctx.fill(); } }, 9);
    if (inf > .2) for (const s of [-1, 1]) G.glow(J.cx + s * 300, 300, 100, '#ff5030', .3 * inf * (.6 + .4 * G.pulse(.8)));
    if (tx > .1) { G.flow(12, 5, (u, i) => [J.cx + (i % 2 ? 1 : -1) * (360 - u * 110), 210 + (i % 6) * 34], .3, (x, y) => G.dot(x, y, 6, '#8affc0', 8, tx)); G.label(J.cx + 300, 235, 'Medicine calms the lining', 640, 90, {fs: 13, col: '#8affb0', a: tx}); }
    G.label(J.cx, 300 - J.gap / 2 - Math.min(14, J.cap / 2), t > .6 ? 'Bone bare of cartilage' : 'Cartilage', 90, 60, {fs: 13, col: t > .6 ? '#ffb0a0' : undefined}); G.label(J.cx, 110, 'Bone', 380, 60, {fs: 13}); G.label(J.cx + 285, 310, inf > .3 ? 'Swollen lining, extra fluid' : 'Joint fluid', 640, 520, {fs: 13}); if (G.on(2) > .4) G.label(J.cx - 262, 330 + J.cap, 'Bone spur', 80, 520, {fs: 13, a: G.on(2)}); if (r > .4 && G.on(2) < .4) G.label(J.cx + 60, 300, 'Cracked surface', 640, 90, {fs: 13, col: '#ffd0a0', a: r});
    const mm = (5 - t * 4.2).toFixed(1); G.readout(765, 270, 225, [['Joint space ' + mm + ' mm', mm < 2.5 ? '#ff7a6a' : '#5fe08a'], ['Pain ' + Math.round(G.on(2) * 5 + inf * 3 + imp * .5) + '/10', G.on(2) > .4 ? '#ffb03a' : '#5fe08a'], ['White cells in fluid ' + (inf > .4 ? 'under 2,000' : 'under 200'), '#cfdbe4']], 14);
  }});

S.push({id: 'septic-joint', sim: 'musculoskeletal', own: 1, lv: 'Tissue', title: 'Infected joint: why hours matter', zin: 'bone-remodel', zout: null,
  kw: /septic|infect|osteomyel|abscess|pus|arthrocent|joint aspirat|washout|staph|gonococ|prosthetic joint|antibiotic/i,
  src: [['European native joint infection guideline (SANJO), 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9901514/'], ['Septic arthritis, review 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8191206/']],
  steps: [
    {t: 'Bacteria slip into the joint', d: 'The lining of a joint is full of small vessels and has <b>no protective membrane</b>. Bacteria from the blood, a needle or a wound pass straight in. Damaged, artificial and rheumatoid joints are easier targets. <b>Staph aureus</b> is the usual germ.'},
    {t: 'White cells pour in', d: 'Bacteria double in under an hour. Neutrophils follow in huge numbers: the fluid turns to <b>pus</b>, often over 50,000 white cells per µL. The joint is hot, swollen and hurts with every small movement.'},
    {t: 'Cartilage dissolves', d: 'Enzymes from white cells and bacteria eat cartilage, starting <b>within hours</b>. Pressure from the pus shuts the small vessels. After a few days the loss is permanent.'},
    {t: 'It spreads', d: 'Infection enters the bone and the blood. About 1 in 10 patients with an infected large joint die, more when older or already ill.'}],
  tx: {on: 'Drain first, then antibiotics', d: '<b>Draw fluid before the first antibiotic</b> (cell count, Gram stain, culture, crystals) unless the patient is in shock. Then IV <b>vancomycin</b>, with ceftriaxone when Gram-negatives are likely. The pus must come out: washout in the OR or repeated needle drainage. Crystals do not rule out infection.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#181012', '#060304'); const tx = G.tx, pus = G.on(1) * (1 - tx * .9), eat = (G.on(2) * .6 + G.on(3) * .3) * (1 - tx * .1), bone = G.on(3) * (1 - tx * .5), bug = (.35 + G.on(1) * .65) * (1 - tx * .95);
    const J = joint(G, {thin: eat, rough: G.on(2), hard: 0, spur: 0, fluid: .1 + pus * .9, col: G.mix('#e8d890', '#b8b060', pus), lining: G.mix('#d8908a', '#d83030', Math.max(pus, .15)), thick: pus * .7, eat: bone});
    const box = (w, h) => [J.cx - 240 - pus * 30 + w, 235 - pus * 35 + h]; G.swarm(Math.round(16 + 30 * G.on(1)), 3, J.cx - 285, 225 - pus * 25, 570, 150 + pus * 50, (x0, y0) => { const [x, y, g] = J.inGap(x0, y0); for (const d of [-4, 4]) G.dot(x + d, y, g ? 4 : 5, '#e8c030', 3, bug); }, 9);
    if (pus > .03) G.swarm(34, 9, J.cx - 330, 235 - pus * 20, 660, 130 + pus * 40, (x0, y0) => { const [x, y, g] = J.inGap(x0, y0); G.wbc(x, y, g ? 10 : 15, pus); }, 8);
    if (G.only(0) > .1) G.flow(7, 2, (u, i) => [J.cx + 360 - u * 130, 240 + i * 18], .3, (x, y) => { for (const d of [-4, 4]) G.dot(x + d, y, 5, '#e8c030', 4, G.only(0)); });
    if (pus > .2) for (const s of [-1, 1]) G.glow(J.cx + s * 260, 300, 150, '#ff3a20', .3 * pus * (.6 + .4 * G.pulse(1.2)));
    if (bone > .1) { G.flow(9, 12, (u, i) => [J.cx - 150 + i * 38, 360 + J.cap + u * 150], .2, (x, y) => G.dot(x, y, 5, '#e8c030', 4, bone)); G.label(J.cx + 90, 440, 'Bone infected', 640, 560, {fs: 13, col: '#ffb0a0', a: bone}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#d8e0e8'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(J.cx + 420, 120); ctx.lineTo(J.cx + 245, 285); ctx.stroke(); ctx.strokeStyle = '#8a98a8'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); G.flow(9, 5, u => [J.cx + 245 + u * 175, 285 - u * 165], .6, (x, y) => G.dot(x, y, 5, '#d8d070', 4, tx)); G.label(J.cx + 340, 195, 'Pus drained and washed out', 640, 60, {fs: 13, col: '#8affb0', a: tx}); }
    G.label(J.cx - 60, 300 - J.gap / 2 - Math.min(14, J.cap / 2), G.on(2) > .4 ? 'Cartilage dissolving' : 'Cartilage', 90, 60, {fs: 13, col: G.on(2) > .4 ? '#ffb0a0' : undefined}); G.label(J.cx - 250, 300, pus > .4 ? 'Pus' : 'Bacteria in the joint fluid', 110, 530, {fs: 13});
    const w = Math.round((.15 + pus * 85) * 10) * 100; G.readout(765, 270, 225, [['White cells ' + (w > 2000 ? w.toLocaleString('en-US') : 'normal') + (w > 2000 ? '/µL' : ''), w > 25000 ? '#ff6060' : '#5fe08a'], ['Cartilage left ' + Math.round(100 - eat * 90) + '%', eat > .3 ? '#ffb03a' : '#5fe08a'], [['First hours', 'Day 1', 'Day 2 to 3', 'After a week'][G.step], '#cfdbe4']], 14);
  }});

S.push({id: 'tendon-heal', sim: 'musculoskeletal', own: 1, lv: 'Tissue', title: 'Tendon: overload, tear and slow repair', zin: null, zout: null,
  kw: /tendon|tendin|achilles|rotator cuff|epicondyl|patellar|biceps|tear|rupture|sprain|ligament|fluoroquinolone/i,
  src: [['Dutch Achilles tendinopathy guideline, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8479731/'], ['Achilles rupture, review 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7804867/'], ['Tendon healing, review 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9396922/']],
  steps: [
    {t: 'A healthy tendon', d: 'A rope of <b>collagen</b> fibers, wavy at rest and straight under load. Few cells, few vessels: strong, but slow to repair.'},
    {t: 'Overload', d: 'When load rises faster than repair, fibers fray. The body lays down thin, tangled collagen, and new vessels and <b>nerves</b> grow in. This is wear with failed healing, not true inflammation, so anti-inflammatory drugs do not fix it.'},
    {t: 'The tear', d: 'Weak fibers give way under one strong pull. Steroids, fluoroquinolones, diabetes and kidney failure make this easier. The muscle pulls the upper end away and a <b>gap</b> can be felt.'},
    {t: 'Repair', d: 'Clot fills the gap in days, cells lay soft collagen for 6 weeks, then fibers line up <b>along the direction of load</b> for up to a year. After an Achilles tear, calf strength often stays <b>10 to 30%</b> lower.'}],
  tx: {on: 'Load it, step by step', d: '<b>Slow, heavy exercise</b> tells the cells to build and line up fibers: the main treatment for a sore tendon, for at least 12 weeks. A full tear is stitched or held with its ends together, then moved early. Avoid steroid injection into or around weight-bearing tendons.', at: 1},
  draw(G) { const {ctx} = G, T = G.TAU; G.bg('#161214', '#050405'); const tx = G.tx, ov = G.on(1), tear = G.on(2), rep = G.on(3), pull = G.pulse(.45), mess = ov * (1 - rep * .45) * (1 - tx * .75), gap = tear * (1 - rep) * 120 + tear * rep * 26;
    G.tissue(0, 0, 780, 90, '#8a3a40', 4, 60, .4); G.tissue(0, 510, 780, 90, '#8a3a40', 7, 60, .4);
    const y0 = 130, H = 340, n = 26, mid = 390;
    // bed of the tendon
    ctx.fillStyle = '#4a2c2a'; ctx.fillRect(0, y0 - 14, 780, H + 28);
    for (let i = 0; i < n; i++) { const y = y0 + i * H / n + 6, wob = (1 - pull * .8) * 4 + mess * 9 * hash(i + 2), br = mess > .3 && i % 4 === 1; const c = G.mix(i % 2 ? '#f0e6d0' : '#d8caa8', '#b89878', mess * .5); ctx.strokeStyle = c; ctx.lineWidth = 11 - mess * 4 * hash(i);
      const line = (a, b, end) => { ctx.beginPath(); for (let x = a; x <= b; x += 10) { const near = Math.exp(-Math.pow((x - mid) / 150, 2)), yy = y + Math.sin(x / 19 + i) * wob * (.3 + near) + (end ? (hash(i) - .5) * 30 * tear * (1 - rep) * Math.exp(-Math.abs(x - end) / 25) : 0); x === a ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); };
      if (gap > 2) { const j = (hash(i * 3) - .5) * 42 * (1 - rep); line(0, mid - gap / 2 + j, mid - gap / 2 + j); line(mid + gap / 2 + j, 780, mid + gap / 2 + j); } else if (br && tx < .5) { line(0, mid - 20, 0); line(mid + 14, 780, 0); } else line(0, 780, 0); }
    // clot, then repair fibers
    if (tear > .05) { ctx.save(); ctx.globalAlpha = tear * (1 - rep * .75); ctx.fillStyle = '#7a141c'; G.blobPath(mid, 300, 40 + gap * .35, 172, 4, .05); ctx.fill(); ctx.restore(); G.swarm(26, 6, mid - 50, 150, 100, 300, (x, y, i) => G.rbc(x, y, 10, i, '#c8242c', tear * (1 - rep)), 6); }
    if (rep > .03) { for (let i = 0; i < 34; i++) { const y = y0 + hash(i) * H, a = (hash(i + 5) - .5) * (1.1 - G.pulse(.06) * .5 - tx * .5); ctx.save(); ctx.translate(mid, y); ctx.rotate(a); ctx.strokeStyle = G.rgba('#f4d8c0', .8 * rep); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-52, 0); ctx.quadraticCurveTo(0, 6, 52, 0); ctx.stroke(); ctx.restore(); } }
    // spindle cells between fibers
    const cells = 14 + Math.round(16 * Math.max(ov, rep)); for (let i = 0; i < cells; i++) { const x = i < 14 ? 40 + i * 54 : mid - 150 + hash(i) * 300, y = y0 + 15 + hash(i * 7) * (H - 30), fat = i < 14 ? 0 : 1; ctx.fillStyle = '#6a4aa8'; ctx.beginPath(); ctx.ellipse(x, y, 15 - fat * 3, 3.6 + fat * 4, 0, 0, T); ctx.fill(); }
    // new vessels
    if (mess > .1 && tear < .6) { ctx.save(); ctx.globalAlpha = mess; ctx.strokeStyle = '#c83a44'; ctx.lineWidth = 6; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(mid - 110 + k * 66, 490); ctx.bezierCurveTo(mid - 130 + k * 70, 420, mid - 60 + k * 50, 400, mid - 90 + k * 60, 300 + k * 14); ctx.stroke(); } ctx.strokeStyle = '#f0e070'; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(mid - 98 + k * 66, 490); ctx.bezierCurveTo(mid - 118 + k * 70, 425, mid - 48 + k * 50, 405, mid - 78 + k * 60, 306 + k * 14); ctx.stroke(); } ctx.restore(); G.label(mid + 60, 430, 'New vessels and nerves: pain', 600, 555, {fs: 13, col: '#ffd0a0', a: mess}); }
    if (pull > .3 && tear < .5) { G.arrow(110, 105, 40, 105, '#7fd6e8', 4, pull); G.arrow(670, 105, 740, 105, '#7fd6e8', 4, pull); } if (tx > .1) G.label(390, 105, 'Slow, heavy load lines the fibers up', 390, 45, {fs: 13, col: '#8affb0', a: tx});
    G.label(150, 220, 'Collagen fibers', 130, 60, {fs: 13}); G.label(95, y0 + 250, 'Tendon cell', 110, 555, {fs: 13}); if (tear > .4) G.label(mid, 300, rep > .5 ? 'New, soft collagen' : 'Gap filled with blood', 640, 60, {fs: 13, col: '#ffc0a0', a: tear});
    const str = Math.round(tear > .5 ? 5 + rep * (55 + tx * 20) : 100 - mess * 45); G.readout(795, 260, 196, [['Strength ' + str + '%', str < 50 ? '#ff6a5a' : str < 85 ? '#ffb03a' : '#5fe08a'], [['Healthy', 'Months of overload', 'The moment it tears', 'Weeks to a year'][G.step], '#cfdbe4']], 14);
  }});
})();
