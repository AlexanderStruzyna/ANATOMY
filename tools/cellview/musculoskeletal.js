// Skeletal close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'fx-heal', sim: 'musculoskeletal', lv: 'Tissue', title: 'Fracture healing: haematoma to remodelled bone', zout: null, zin: 'bone-remodel',
  kw: /fracture|break|callus|union|nonunion|orif|cast|splint|reduction|fixation|bone heal|broken/i,
  steps: [
    {t: 'The break (day 0)', d: 'A long bone shaft (diaphysis) breaks. The vessels in the bone, marrow and <b>periosteum</b> tear and bleed into the gap, forming a <b>fracture haematoma</b>. Bone at the edges dies back a little because it lost its blood supply.'},
    {t: 'Inflammation (days 1–7)', d: 'Platelets and immune cells release growth factors (PDGF, TGF-β, BMPs). New capillaries grow in and stem cells from the periosteum and marrow are recruited. This phase is why NSAIDs in high doses can slow healing.'},
    {t: 'Soft callus (weeks 1–3)', d: 'Stem cells become <b>chondrocytes</b> and fibroblasts that bridge the gap with cartilage and fibrous tissue. The bone is "sticky" but not yet strong, so it still needs protecting.'},
    {t: 'Hard callus (weeks 3–12)', d: 'Osteoblasts lay down woven bone and the cartilage calcifies and is replaced (like growth-plate ossification). The callus is visible on X-ray and the fracture is clinically united.'},
    {t: 'Remodelling (months to years)', d: '<b>Osteoclasts</b> carve away excess callus and osteoblasts lay down organised lamellar bone along the lines of stress (Wolff\'s law). The marrow cavity reopens.'}],
  tx: {on: 'Reduce and fix the fracture', d: 'Reduction lines the ends up; a cast, splint, nail or plate holds them still. With rigid fixation (compression plate) bone heals directly with little callus; with relative stability (cast, nail) it heals through the callus shown here. Smoking, diabetes, poor blood supply and movement at the gap delay union.', at: 0},
  draw(G) { const {ctx} = G; G.bg('#16120e', '#060504');
    const inf = G.on(1), soft = G.on(2), hard = G.on(3), rem = G.on(4), red = G.tx;
    const cy = 300, gap = 40 * (1 - red * .6) * (1 - hard), off = 26 * (1 - red) * (1 - rem * .5);
    const bone = (x0, x1, dy) => { const g = ctx.createLinearGradient(0, cy - 90 + dy, 0, cy + 90 + dy); g.addColorStop(0, '#f4ead0'); g.addColorStop(.25, '#e0d0a8'); g.addColorStop(.75, '#e0d0a8'); g.addColorStop(1, '#c8b488'); ctx.fillStyle = g; ctx.fillRect(x0, cy - 90 + dy, x1 - x0, 180);
      ctx.fillStyle = G.mix('#a03a2a', '#d07050', rem * .3); ctx.fillRect(x0, cy - 50 + dy, x1 - x0, 100); ctx.fillStyle = 'rgba(255,220,150,.25)'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc(x0 + hash(i + x0) * (x1 - x0), cy - 40 + dy + hash(i * 3 + x0) * 80, 4, 0, G.TAU); ctx.fill(); } };
    bone(0, 500 - gap / 2, 0); bone(500 + gap / 2, 1000, off);
    G.label(200, cy - 70, 'Cortical bone', 160, 120, {fs: 13}); G.label(200, cy, 'Marrow', 160, 480, {fs: 13});
    ctx.strokeStyle = '#c8a070'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, cy - 94); ctx.lineTo(1000, cy - 94 + off * .5); ctx.stroke(); G.label(800, cy - 92 + off * .5, 'Periosteum', 830, 120, {fs: 13});
    // haematoma
    const hm = 1 - soft * .9; ctx.fillStyle = G.rgba('#6a0a14', .9 * hm); G.blobPath(500, cy + off / 2, 90, 140, 1, .1); ctx.fill();
    if (hm > .3) { G.swarm(20, 3, 430, cy - 110, 140, 230, (x, y, i) => G.rbc(x, y, 9, i, '#c02030', hm)); G.label(500, cy - 120, 'Fracture haematoma', 500, 40, {fs: 13, a: hm}); }
    if (inf > .05 && soft < .7) { G.swarm(8, 6, 440, cy - 80, 120, 160, (x, y) => G.wbc(x, y, 13, inf * (1 - soft))); G.swarm(14, 8, 420, cy - 100, 160, 200, (x, y) => G.dot(x, y, 3, '#c0ff60', 5, inf * (1 - soft))); }
    // capillaries
    if (inf > .05) { ctx.strokeStyle = G.rgba('#ff4050', inf * .7); ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(380, cy - 100 + i * 40); ctx.bezierCurveTo(440, cy - 80 + i * 35, 480, cy - 110 + i * 40, 380 + inf * 240, cy - 90 + i * 38); ctx.stroke(); } }
    // soft callus
    if (soft > .05) { ctx.save(); ctx.globalAlpha = soft * (1 - hard * .7); ctx.fillStyle = '#a8d0e8'; G.blobPath(500, cy + off / 2, 120, 150, 2, .06); ctx.fill(); ctx.restore();
      for (let i = 0; i < 14; i++) G.cell(420 + hash(i) * 160, cy - 110 + hash(i + 7) * 220, 11, 9, {fill: '#d0e8f8', edge: '#6090b0', nr: .4, alpha: soft * (1 - hard)});
      G.label(560, cy + 120, 'Cartilage soft callus (chondrocytes)', 680, 540, {fs: 13, a: soft * (1 - hard)}); }
    if (hard > .05) { ctx.save(); ctx.globalAlpha = hard * (1 - rem * .75); const g = ctx.createRadialGradient(500, cy, 20, 500, cy, 160); g.addColorStop(0, '#f0e4c0'); g.addColorStop(1, '#d8c490'); ctx.fillStyle = g; G.blobPath(500, cy + off / 2, 130 - rem * 60, 150 - rem * 50, 2, .05); ctx.fill();
      ctx.strokeStyle = 'rgba(160,130,80,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 20; i++) { ctx.beginPath(); ctx.moveTo(420 + hash(i) * 160, cy - 120 + hash(i + 1) * 240); ctx.lineTo(420 + hash(i + 2) * 160, cy - 120 + hash(i + 3) * 240); ctx.stroke(); } ctx.restore();
      for (let i = 0; i < 6; i++) G.cell(400 + i * 40, cy - 140 + (i % 2) * 280, 12, 9, {fill: '#a0e0b0', edge: '#40a060', nr: .4, alpha: hard * (1 - rem)}); G.label(420, cy - 140, 'Osteoblasts laying woven bone', 260, 560, {fs: 13, a: hard * (1 - rem)}); }
    if (rem > .05) { for (let i = 0; i < 4; i++) G.cell(440 + i * 40 + Math.sin(G.t + i) * 6, cy - 100 - (i % 2) * 20, 22, 14, {fill: '#d0a0e0', edge: '#8040a0', org: 0, nr: .18, alpha: rem}); G.label(480, cy - 110, 'Osteoclasts carving off extra callus', 300, 40, {fs: 13, a: rem}); }
    const wk = [0, 1, 3, 8, 30][G.step]; ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(820, 500, 165, 80); G.text(902, 525, G.step === 4 ? 'Months to years' : 'Week ' + wk, {fs: 17}); G.text(902, 556, ['Haematoma', 'Inflammation', 'Soft callus', 'Hard callus', 'Remodelling'][G.step], {fs: 14, col: '#7fd6e8'});
  }});
S.push({id: 'bone-remodel', sim: 'musculoskeletal', lv: 'Cell', title: 'Bone remodelling and osteoporosis', zout: 'fx-heal',
  kw: /osteopor|osteopen|bisphosph|alendron|zoledron|denosumab|osteoclast|osteoblast|fragility|hip fracture|compression fracture|vitamin d|calcium/i,
  steps: [
    {t: 'Trabecular bone', d: 'Spongy bone inside vertebrae and the hip is a lattice of struts (trabeculae). It is constantly renewed: about <b>10% of the skeleton</b> is replaced each year.'},
    {t: 'Osteoclasts resorb', d: 'Large multinucleated <b>osteoclasts</b>, switched on by RANKL, seal onto the bone surface and dissolve it with acid and enzymes, digging a pit over about 2–3 weeks.'},
    {t: 'Osteoblasts rebuild', d: '<b>Osteoblasts</b> fill the pit with new collagen matrix (osteoid) that mineralises over ~3 months. Some become osteocytes buried in the bone, which sense strain.'},
    {t: 'Osteoporosis', d: 'After menopause (oestrogen loss), with steroids, age, immobility or low vitamin D, resorption outpaces formation. Struts thin and break their connections: bone becomes fragile, and a fall from standing breaks a hip or a vertebra collapses.'}],
  tx: {on: 'Bisphosphonate or denosumab', d: 'Bisphosphonates (alendronate, zoledronic acid) stick to bone mineral and are swallowed by osteoclasts, which then die. Denosumab is an antibody that blocks RANKL so osteoclasts are not formed. Resorption slows and bone density rises. Calcium, vitamin D, weight-bearing exercise and fall prevention go with both.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#1a1410', '#060504');
    const ocl = G.on(1), obl = G.on(2), op = G.on(3) * (1 - G.tx * .6);
    // trabecular lattice
    const th = 18 * (1 - op * .6);
    ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x1 = hash(i) * 1000, y1 = hash(i + 50) * 600, a = hash(i + 9) * Math.PI, l = 160 + hash(i + 4) * 120;
      if (op > .5 && i % 4 === 0) continue;
      ctx.strokeStyle = '#e8dcb8'; ctx.lineWidth = th * (op > .2 && i % 3 === 0 ? .5 : 1); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.cos(a) * l, y1 + Math.sin(a) * l); ctx.stroke(); }
    ctx.fillStyle = 'rgba(160,50,40,.35)'; ctx.fillRect(0, 0, 1000, 600);
    // focus strut
    const pit = ocl * (1 - obl) * 1 + op * .5 - G.tx * .3;
    ctx.fillStyle = '#f0e4c0'; ctx.fillRect(150, 300, 700, 90 * (1 - op * .5));
    if (pit > .02) { ctx.fillStyle = '#5a2a24'; ctx.beginPath(); ctx.ellipse(420, 300, 110, 45 * G.clamp(pit), 0, 0, Math.PI); ctx.fill(); }
    if (obl > .05) { ctx.fillStyle = G.rgba('#f8d8a0', obl * (1 - op * .7)); ctx.beginPath(); ctx.ellipse(420, 300, 110, 45 * (1 - obl * .9) + 1, 0, 0, Math.PI); ctx.fill(); }
    G.label(700, 340, 'Bone strut (trabecula)', 760, 470, {fs: 13});
    // osteoclast
    const oa = ocl * (1 - obl * .8) + op * (1 - G.tx);
    G.cell(420 + Math.sin(G.t * .6) * 20, 262, 90, 40, {fill: '#c890d8', edge: '#7a3a90', nuc: false, alpha: G.clamp(oa), seed: 2});
    for (let i = 0; i < 4; i++) G.dot(370 + i * 34 + Math.sin(G.t * .6) * 20, 255, 9, '#5a3a8a', 0, G.clamp(oa));
    if (oa > .1) { G.flow(10, 3, u => [360 + hash(u * 9) * 120, 300 - u * 50], .8, (x, y) => G.ion(x, y, 'H', '#ff8080', 7, oa)); G.label(420, 250, 'Osteoclast (dissolves bone)', 300, 130, {fs: 13, a: G.clamp(oa)}); }
    if (G.tx > .05) { G.swarm(10, 7, 300, 200, 250, 60, (x, y) => G.dot(x, y, 5, '#7af0a0', 6, G.tx)); }
    if (obl > .05) { for (let i = 0; i < 6; i++) G.cell(320 + i * 40, 290 - Math.sin(i / 5 * Math.PI) * 10 + 46, 15, 12, {fill: '#a0e0b0', edge: '#40a060', nr: .4, alpha: obl * (1 - op * .6), seed: i}); G.label(560, 340, 'Osteoblasts laying new bone', 580, 560, {fs: 13, a: obl}); }
    // DEXA
    const t = (-.5 - op * 2.3 + G.tx * op * .8).toFixed(1); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 510, 210, 70);
    G.text(35, 535, 'DEXA T-score ' + t, {al: 'left', fs: 17, col: t <= -2.5 ? '#ff6060' : t < -1 ? '#ffb03a' : '#5fe08a'}); G.text(35, 562, t <= -2.5 ? 'Osteoporosis' : t < -1 ? 'Osteopenia' : 'Normal', {al: 'left', fs: 14});
  }});
S.push({id: 'compartment', sim: 'musculoskeletal', lv: 'Organ', title: 'Cutaway: compartment syndrome and rhabdomyolysis', zin: null,
  kw: /compartment|fasciotomy|rhabdo|crush|myoglobin|\bck\b|creatine kinase|tibia|forearm|ischemi|ischaemi/i,
  steps: [
    {t: 'Cross-section of the lower leg', d: 'Four compartments (anterior, lateral, superficial and deep posterior) are wrapped in stiff <b>fascia</b> that cannot stretch. Each holds muscles, nerves, and arteries and veins.'},
    {t: 'Swelling inside a closed box', d: 'After a tibia fracture, crush or reperfusion, bleeding and oedema raise the pressure in the anterior compartment. The fascia does not give, so pressure keeps rising.'},
    {t: 'Veins close, then capillaries', d: 'When compartment pressure nears diastolic pressure (Δp = diastolic − compartment < 30 mmHg), low-pressure veins and capillaries collapse first. Blood cannot get through, so the muscle and nerve become ischaemic. Pulses are usually still present: the earliest sign is <b>pain out of proportion</b>, worse with passive stretch.'},
    {t: 'Muscle dies: rhabdomyolysis', d: 'Dying muscle cells burst and release <b>myoglobin, potassium, phosphate and CK</b>. Myoglobin clogs and injures kidney tubules (dark urine, AKI) and potassium can cause arrhythmias.'}],
  tx: {on: 'Fasciotomy + fluids', d: 'An emergency fasciotomy opens the fascia so the swollen muscle can expand; pressure drops at once and flow returns. For rhabdomyolysis: generous IV crystalloid to keep urine output around 200–300 mL/h, treat hyperkalaemia, and watch for kidney injury.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#16100e', '#060404');
    const sw = G.on(1) * (1 - G.tx * .9), occ = G.on(2) * (1 - G.tx), rh = G.on(3) * (1 - G.tx * .6), cx = 400, cy = 300;
    ctx.fillStyle = '#e8b8a0'; ctx.beginPath(); ctx.ellipse(cx, cy, 270, 230, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#f0e0b0'; ctx.beginPath(); ctx.ellipse(cx, cy, 255, 215, 0, 0, G.TAU); ctx.fill();
    // compartments
    const comp = (x, y, rx, ry, name, lx, ly, k) => { const s = k ? 1 + sw * .14 : 1; const dmg = k ? rh : 0;
      ctx.fillStyle = '#f8f4ec'; ctx.beginPath(); ctx.ellipse(x, y, rx * s + 6, ry * s + 6, 0, 0, G.TAU); ctx.fill();
      ctx.fillStyle = G.mix('#c04a50', '#7a5050', dmg * .8); ctx.beginPath(); ctx.ellipse(x, y, rx * s, ry * s, 0, 0, G.TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,200,.25)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x - rx * s * .8, y + i * ry * .2); ctx.lineTo(x + rx * s * .8, y + i * ry * .2); ctx.stroke(); }
      if (k && sw > .05) { ctx.fillStyle = G.rgba('#9ad0ff', .35 * sw); ctx.beginPath(); ctx.ellipse(x, y, rx * s, ry * s, 0, 0, G.TAU); ctx.fill(); }
      G.label(x, y, name, lx, ly, {fs: 12}); };
    comp(cx + 30, cy - 120, 85, 60, 'Anterior compartment', 700, 50, 1); comp(cx + 190, cy - 10, 45, 65, 'Lateral', 760, 200, 0);
    comp(cx - 20, cy + 135, 140, 60, 'Superficial posterior', 600, 560, 0); comp(cx + 40, cy + 40, 70, 40, 'Deep posterior', 760, 400, 0);
    // tibia/fibula
    ctx.fillStyle = '#e8d8a8'; ctx.strokeStyle = '#a89060'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 120, cy - 175); ctx.lineTo(cx - 30, cy - 70); ctx.lineTo(cx - 175, cy - 45); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c87050'; ctx.beginPath(); ctx.arc(cx - 110, cy - 95, 18, 0, G.TAU); ctx.fill(); G.label(cx - 110, cy - 110, 'Tibia', 100, 200, {fs: 13});
    ctx.fillStyle = '#e8d8a8'; ctx.beginPath(); ctx.arc(cx + 150, cy + 70, 22, 0, G.TAU); ctx.fill(); ctx.stroke(); G.label(cx + 150, cy + 70, 'Fibula', 700, 450, {fs: 12});
    // vessels in anterior compartment
    const vx = cx - 20, vy = cy - 60; ctx.fillStyle = '#d02a30'; ctx.beginPath(); ctx.arc(vx, vy, 9, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#3a4ab0'; for (const d of [-16, 16]) { ctx.beginPath(); ctx.ellipse(vx + d, vy, 8, 8 * (1 - occ * .85), 0, 0, G.TAU); ctx.fill(); }
    ctx.fillStyle = '#f0e070'; ctx.beginPath(); ctx.arc(vx, vy + 18, 6, 0, G.TAU); ctx.fill();
    G.label(vx, vy, 'Anterior tibial artery, veins, deep peroneal nerve', 200, 520, {fs: 12});
    if (G.tx > .05) { ctx.strokeStyle = G.rgba('#7af0a0', G.tx); ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(cx - 40, cy - 215); ctx.lineTo(cx + 140, cy - 160); ctx.stroke(); ctx.setLineDash([]); G.label(cx + 60, cy - 190, 'Fasciotomy incision', cx + 60, 30, {fs: 13, col: '#7af0a0', a: G.tx}); }
    if (rh > .05) { G.flow(14, 4, (u, i) => [cx + 30 + Math.cos(i) * 60 + u * 400, cy - 120 + Math.sin(i) * 40 + u * 160], .3, (x, y, i, u) => G.dot(x, y, i % 3 ? 4 : 6, i % 3 ? '#8a3a20' : '#c080ff', 4, rh * (1 - u)));
      G.label(780, 330, 'Myoglobin, K⁺, CK into blood', 860, 300, {fs: 13, col: '#ffb0a0', a: rh}); }
    const cp = Math.round(8 + sw * 40 + occ * 10), dia = 70, dp = dia - cp;
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(745, 480, 240, 100);
    G.text(760, 505, 'Compartment ' + cp + ' mmHg', {al: 'left', fs: 16, col: cp > 30 ? '#ff6060' : '#5fe08a'}); G.text(760, 532, 'Δp (diastolic − comp) ' + dp, {al: 'left', fs: 15, col: dp < 30 ? '#ff6060' : '#5fe08a'});
    G.text(760, 560, 'CK ' + Math.round(150 + rh * 40000).toLocaleString() + '  K⁺ ' + (4.2 + rh * 2).toFixed(1), {al: 'left', fs: 14, col: rh > .3 ? '#ffb03a' : '#cfdbe4'});
  }});
})();
