// Reproductive close-ups, set 2 (2026-12-20): ectopic, pre-eclampsia, PPH, previa/abruption, testis, torsion, erection/PDE5, PCOS
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'reproductive';
// uterus outline helper (pear shape), returns nothing
function uterus(G, cx, cy, s, o = {}) { G.womb(cx, cy, s, {cw: o.cw, pale: o.pale, lin: o.lin, cav: o.cav}); }

S.push({id: 'ectopic', sim: SIM, lv: 'Organ', title: 'Ectopic pregnancy: implanting in the tube, then rupture', zin: 'fert',
  kw: /ectopic|tubal|salping|hcg|beta.?hcg|methotrexate|hemoperitoneum|hemoperitoneum|positive pregnancy test|pelvic pain|shoulder tip|ruptur/i,
  steps: [
    {t: 'The normal journey', d: 'The egg is fertilized in the <b>ampulla</b> of the fallopian tube. Cilia and muscle waves carry the embryo to the uterus over 4–5 days, where it implants in the thick lining.'},
    {t: 'Stuck in the tube', d: 'If the tube is scarred (previous chlamydia or gonorrhea, PID, surgery, endometriosis, an IUD in place, IVF, smoking), the embryo implants in the tube wall instead: about 1–2% of pregnancies. hCG rises, but slower than expected; ultrasound shows an empty uterus.'},
    {t: 'The tube stretches and bleeds', d: 'The tube cannot expand. Trophoblast invades its wall and vessels: one-sided pelvic pain and spotting at 6–8 weeks after a missed period.'},
    {t: 'Rupture', d: 'The tube bursts. Blood fills the pelvis (<b>hemoperitoneum</b>): sudden severe pain, shoulder-tip pain from blood under the diaphragm, fainting, tachycardia then hypotension. Free fluid on FAST scan. A positive pregnancy test with shock is ruptured ectopic until proven otherwise.'}],
  tx: {on: 'Methotrexate or surgery', d: 'Stable, unruptured, hCG below about 5000 and no heartbeat: <b>methotrexate</b> (stops the trophoblast dividing) with serial hCG. Ruptured or unstable: resuscitate, activate massive transfusion if needed, and emergency <b>laparoscopy</b> (salpingectomy). Give anti-D if Rh-negative.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const stuck = G.on(1), str = G.on(2), rup = G.on(3), tx = G.tx;
    uterus(G, 500, 320, 1.08, {cw: .74, lin: .7});
    G.label(500, 300, 'Empty uterine cavity', 330, 580, {fs: 13});
    // tubes
    const tl = [[360, 250], [280, 200], [200, 210], [130, 260]], tr = [[640, 250], [720, 200], [800, 210], [870, 260]];
    G.fallop(tl, 13); G.fallop(tr, 13 + str * 13, {wall: G.mix('#c8707c', '#a03048', str)}); G.ovary(150, 400, 62, 40); G.ovary(850, 400, 62, 40); G.follicle(166, 396, 14); G.follicle(832, 404, 11);
    G.label(150, 400, 'Ovary', 150, 490, {fs: 12}); G.label(220, 205, 'Fallopian tube', 230, 120, {fs: 13});
    // embryo travel
    const ep = stuck > .05 ? G.along(tr, .55) : G.along([...tr].reverse().concat([[500, 300]]), (G.t * .08) % 1);
    const es = 10 + str * 12;
    if (rup < .95 || tx < .5) { { const [X, Y] = ep; if (str > .1) G.clot(X, Y, es * 1.7, es * 1.3, str, 3); for (let i = 0; i < 16; i++) { const a = i / 16 * G.TAU; ctx.strokeStyle = '#e89ab0'; ctx.lineWidth = 3; if (stuck > .05) { ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * es, Y + Math.sin(a) * es); ctx.lineTo(X + Math.cos(a) * es * 1.35, Y + Math.sin(a) * es * 1.35); ctx.stroke(); } } const g = ctx.createRadialGradient(X - es * .3, Y - es * .3, 1, X, Y, es); g.addColorStop(0, '#fff0f0'); g.addColorStop(1, '#d88aa0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, es, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#5a2a40'; ctx.beginPath(); ctx.arc(X, Y, es * .68, 0, G.TAU); ctx.fill(); if (str > .3) G.baby(X, Y, es / 210, {cord: false}); else G.dot(X - es * .2, Y, es * .32, '#f0b8c0', 0); } }
    if (stuck > .05) G.label(ep[0], ep[1], str > .3 ? 'Embryo stretching the tube' : 'Implanted in the tube wall', 760, 90, {fs: 13, col: '#ffb090'});
    if (str > .1 && rup < .1) G.glow(ep[0], ep[1], 70, '#ff4040', .35 * str);
    // rupture blood pooling
    const bl = rup * (1 - tx * .7);
    if (bl > .05) { G.flow(20, 3, (u, i) => [ep[0] + (hash(i) - .5) * 80 * u, ep[1] + u * 260], .5, (x, y, i) => G.rbc(x, y, 7, i, '#c01828', bl));
      ctx.fillStyle = G.rgba('#8a0c18', .8 * bl); ctx.beginPath(); ctx.ellipse(500, 560, 330 * bl, 40 * bl, 0, 0, G.TAU); ctx.fill();
      G.label(700, 555, 'Blood in the pelvis (hemoperitoneum)', 790, 480, {fs: 13, col: '#ff9090', a: bl}); }
    if (tx > .05) G.label(ep[0], ep[1], 'Laparoscopic salpingectomy', 760, 140, {fs: 13, col: '#9ff0b0', a: tx});
    const hr = Math.round(82 + rup * 48 * (1 - tx * .6)), sbp = Math.round(118 - rup * 40 * (1 - tx * .7));
    G.readout(20, 20, 260, [['hCG ' + (stuck > .3 ? '1800 (slow rise)' : '0'), stuck > .3 ? '#ffb03a' : '#9fb3c2'], ['HR ' + hr + '  BP ' + sbp, sbp < 95 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'preeclampsia', sim: SIM, lv: 'Tissue', title: 'Pre-eclampsia: shallow placenta, sick blood vessels', zout: 'aortocaval', zin: 'placenta',
  kw: /pre.?eclamp|eclamp|hellp|gestational hypertension|magnesium|labetalol|hydralazine|nifedipine|proteinuria|spiral arter|sflt|headache.*pregnan|visual|epigastric|seizure.*pregnan/i,
  steps: [
    {t: 'Normal placenta', d: 'In early pregnancy, trophoblast cells invade the mother\'s <b>spiral arteries</b> and strip their muscle, turning narrow arteries into wide, floppy, low-resistance channels that flood the placenta with blood.'},
    {t: 'Shallow invasion', d: 'In pre-eclampsia this remodeling is <b>incomplete</b>. The spiral arteries stay narrow and muscular. The placenta is under-perfused and stressed.'},
    {t: 'The placenta sends out signals', d: 'The stressed placenta releases <b>sFlt-1</b>, which mops up VEGF and PlGF that endothelium needs. Endothelium throughout the mother\'s body is damaged.'},
    {t: 'Whole-body disease (after 20 weeks)', d: 'Vessels constrict and leak: <b>hypertension</b> ≥ 140/90, protein in urine, swelling, kidney injury; headache, visual changes and <b>eclamptic seizures</b>; liver swelling (epigastric pain); HELLP (hemolysis, raised liver enzymes, low platelets); pulmonary edema; fetal growth restriction.'}],
  tx: {on: 'Magnesium, BP control, delivery', d: 'Only <b>delivery of the placenta</b> cures it (timing depends on severity and gestation; often at 37 weeks, earlier if severe). Treat severe BP (≥ 160/110) within 30–60 min with IV labetalol, hydralazine or oral nifedipine. <b>Magnesium sulfate</b> prevents and treats seizures (watch reflexes, breathing and urine output; calcium gluconate reverses toxicity). Low-dose aspirin from 12 weeks prevents it in high-risk women.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const shal = G.on(1), sig = G.on(2), sys = G.on(3), tx = G.tx;
    // placenta bed top: villi
    ctx.fillStyle = '#4a0c16'; ctx.fillRect(0, 0, 1000, 210); G.swarm(30, 77, 0, 20, 1000, 180, (x, y, i) => G.rbc(x, y, 10, i, '#a82832', .55), 6);
    for (let i = 0; i < 7; i++) G.chorion(70 + i * 144, -24, 74, Math.PI / 2 + Math.sin(G.t * .4 + i) * .04, 24, 0, 2);
    G.text(20, 22, 'PLACENTA: villi in the pool of maternal blood', {fs: 13, al: 'left', col: '#f0c0d0'});
    // decidua below
    G.tissue(0, 210, 1000, 130, '#a05a68', 4, 90);
    G.text(20, 328, 'UTERINE WALL', {fs: 12, al: 'left', col: '#f0c0d0'});
    // spiral arteries
    for (let k = 0; k < 3; k++) { const x0 = 150 + k * 260; const w = G.lerp(26, 8, shal); const pts = []; for (let j = 0; j <= 10; j++) pts.push([x0 + Math.sin(j * 1.3) * 26, 340 - j * 14]);
      G.duct(pts, w, {wall: G.mix('#c43a40', '#8a2030', shal), lum: '#7a0c14', wt: 4 + shal * 8});
      G.flow(Math.round(3 + (1 - shal) * 8), k, u => G.along(pts, u), .4 + (1 - shal) * .3, (x, y, i) => G.rbc(x, y, 6 - shal * 2, i)); }
    G.label(150, 270, shal > .3 ? 'Narrow, muscular spiral artery' : 'Wide, remodeled spiral artery', 300, 380, {fs: 13});
    // sFlt
    const sf = sig * (1 - tx * .9);
    if (sf > .05) { G.flow(16, 3, (u, i) => [80 + hash(i) * 840, 160 + u * 240], .25, (x, y) => G.ion(x, y, 'sFlt-1', '#ff8060', 15, sf)); }
    // maternal vessel bottom with endothelium
    ctx.fillStyle = '#0a0e14'; ctx.fillRect(0, 400, 1000, 200);
    G.tube(0, 1000, 500, 46 - sys * 14 * (1 - tx * .5), {wall: '#c43a40', lum: '#5a0c14'});
    G.flow(14, 7, u => [u * 1000, 500 + Math.sin(u * 10) * 6], .3 + sys * .3, (x, y, i) => G.rbc(x, y, 8, i));
    for (let i = 0; i < 16; i++) { const x = 20 + i * 62, dmg = sys * (1 - tx * .6) * (i % 3 === 0 ? 1 : .5); G.cell(x, 450 + 46 * sys * .3, 24, 6, {fill: G.mix('#f0c0c8', '#6a3040', dmg), edge: '#904050', nr: .5, seed: i}); }
    G.label(400, 460, sys > .3 ? 'Damaged, leaky endothelium' : 'Mother\'s endothelium', 640, 420, {fs: 13});
    if (sys > .1) { G.flow(10, 9, (u, i) => [80 + hash(i) * 840, 540 + u * 50], .3, (x, y, i) => G.ion(x, y, i % 2 ? 'Alb' : 'H₂O', i % 2 ? '#f0e060' : '#60c0ff', 11, sys * (1 - tx * .5))); G.swarm(Math.round(6 * sys * (1 - tx * .6)), 11, 60, 470, 880, 60, (x, y) => G.platelet(x, y, 6, 1, sys)); }
    if (tx > .05) G.swarm(8, 13, 60, 420, 880, 40, (x, y) => G.ion(x, y, 'Mg', '#5fe08a', 11, tx));
    const sbp = Math.round(112 + sys * 56 * (1 - tx * .5) + sig * 8), plt = Math.round(240 - sys * 140 * (1 - tx * .3));
    G.readout(765, 215, 225, [['BP ' + sbp + '/' + Math.round(sbp * .66), sbp >= 160 ? '#ff6060' : sbp >= 140 ? '#ffb03a' : '#5fe08a'], ['Urine protein ' + (sys > .3 ? '3+' : 'neg'), sys > .3 ? '#ffb03a' : '#5fe08a'], ['Platelets ' + plt, plt < 100 ? '#ff6060' : '#5fe08a']], 14);
  }});

S.push({id: 'pph', sim: SIM, lv: 'Organ', title: 'Postpartum hemorrhage: the uterus that will not contract', zout: 'oxytocin',
  kw: /postpartum|pph|hemorrhage|hemorrhage|atony|uterine atony|oxytocin|carboprost|misoprostol|methylergonovine|methylergonovine|txa|tranexamic|bakri|fundal massage|retained placenta|4 t/i,
  steps: [
    {t: 'The placental bed after delivery', d: 'At term, about <b>700 mL a minute</b> flows to the uterus. After the placenta separates, the open arteries in its bed are only closed by the uterine muscle fibers clamping down around them: the <b>"living ligatures"</b>.'},
    {t: 'Atony: the muscle stays floppy', d: 'Uterine <b>atony</b> causes most PPH (Tone). Risks: a long or very fast labor, an overstretched uterus (twins, polyhydramnios, big baby), infection, magnesium. The fundus feels soft and high, and blood pours from the open vessels.'},
    {t: 'The four Ts and shock', d: '<b>Tone</b> (atony), <b>Trauma</b> (tears, uterine rupture), <b>Tissue</b> (retained placenta) and <b>Thrombin</b> (clotting problems, which worsen as blood is lost and fibrinogen falls). PPH is ≥ 1000 mL. Young women compensate well: tachycardia first, hypotension late.'}],
  tx: {on: 'Massage, oxytocin, TXA', d: 'Call for help. <b>Bimanual or fundal massage</b>, <b>oxytocin</b> (infusion), then methylergonovine (not in hypertension), carboprost (not in asthma) or misoprostol. <b>Tranexamic acid 1 g IV</b> within 3 hours. Empty the bladder, check for tears and retained tissue, replace fibrinogen early, activate massive transfusion. Then a balloon tamponade, compression sutures, embolization or hysterectomy.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const aton = G.on(1), shock = G.on(2), tx = G.tx;
    const floppy = aton * (1 - tx * .85);
    const s = 1 + floppy * .25;
    uterus(G, 330, 300, s * .98, {cw: .55 + floppy * .75, pale: floppy, lin: .25}); if (floppy > .05) G.clot(330, 300 - 40 * s, 52 * floppy, 62 * floppy, floppy, 4);
    G.label(330, 130, floppy > .3 ? 'Soft, boggy uterus' : 'Firm, contracted uterus', 330, 30, {fs: 14, col: floppy > .3 ? '#ff9090' : '#9ff0b0'});
    // bleeding from cavity
    if (floppy > .05) { G.flow(Math.round(26 * floppy), 3, (u, i) => [330 + (hash(i) - .5) * 30, 300 + u * 280], .7, (x, y, i) => G.rbc(x, y, 7, i, '#c01828')); ctx.fillStyle = G.rgba('#8a0c18', .8 * floppy); ctx.beginPath(); ctx.ellipse(330, 580, 150 * floppy, 16, 0, 0, G.TAU); ctx.fill(); }
    // inset: muscle fibres around vessel
    ctx.fillStyle = 'rgba(8,12,18,.94)'; ctx.fillRect(600, 60, 380, 300); ctx.strokeStyle = '#3a5566'; ctx.strokeRect(600, 60, 380, 300); G.text(790, 80, 'INSIDE THE WALL, MAGNIFIED', {fs: 12, col: '#9fb3c2'});
    const vr = 12 + floppy * 26;
    ctx.save(); ctx.beginPath(); ctx.rect(602, 62, 376, 296); ctx.clip(); ctx.fillStyle = '#4a1420'; ctx.fillRect(600, 60, 380, 300); for (let q = 0; q < 3; q++) for (let k = 0; k < 9 + q * 4; k++) { const n = 9 + q * 4, a = k / n * G.TAU + q * .3, r = 58 + q * 40 + floppy * 22; G.spindle(790 + Math.cos(a) * r, 212 + Math.sin(a) * r, 44, 11 - floppy * 2, {rot: a + Math.PI / 2, sq: 1 - floppy, fill: G.mix('#d06a72', '#d8a0a4', floppy)}); } G.artery(790, 212, vr + 20, 1 - floppy); ctx.restore();
    if (floppy > .1) G.flow(Math.round(12 * floppy), 6, (u, i) => [790 + Math.cos(i) * u * 140, 210 + Math.sin(i) * u * 120], .6, (x, y, i) => G.rbc(x, y, 6, i, '#d0202c', floppy));
    G.text(790, 335, floppy > .3 ? 'Relaxed fibers: artery wide open' : 'Muscle fibers clamp the artery shut', {fs: 13, col: floppy > .3 ? '#ff9090' : '#9ff0b0'});
    if (tx > .05) { for (let k = 0; k < 2; k++) { ctx.save(); ctx.globalAlpha = tx * (.6 + .4 * G.pulse(1, k)); { ctx.translate(330 + (k ? 150 : -150) * (1 - .1 * G.pulse(1)), 190); ctx.scale(k ? -1 : 1, 1); ctx.lineCap = 'round'; for (const [w, q] of [[24, '#a86a50'], [20, '#e8b498'], [7, '#f8d8c4']]) { ctx.strokeStyle = q; ctx.lineWidth = w; for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.moveTo(-60, 24 + f * 5); ctx.quadraticCurveTo(-10, -44 + f * 22, 30, -30 + f * 23); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-60, 50); ctx.quadraticCurveTo(-30, 76, 4, 74); ctx.stroke(); } } ctx.restore(); } G.label(210, 210, 'Fundal massage', 120, 420, {fs: 13, col: '#9ff0b0', a: tx}); G.swarm(6, 9, 620, 380, 340, 60, (x, y, i) => G.ion(x, y, i % 2 ? 'Oxy' : 'TXA', '#5fe08a', 13, tx)); }
    const loss = Math.round(300 + aton * 900 + shock * 900 - tx * 400 * aton), hr = Math.round(84 + aton * 20 + shock * 40 - tx * 30), sbp = Math.round(118 - shock * 42 + tx * 20 * shock);
    G.readout(610, 430, 370, [['Blood loss ' + loss + ' mL', loss >= 1000 ? '#ff6060' : '#5fe08a'], ['HR ' + hr + '  BP ' + sbp + '   Fibrinogen ' + Math.round(380 - shock * 220 + tx * 60 * shock), hr > 110 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'previa', sim: SIM, lv: 'Organ', title: 'Bleeding in late pregnancy: placenta previa vs abruption', zout: 'aortocaval', zin: 'placenta',
  kw: /previa|praevia|abruption|antepartum|third trimester bleed|vaginal bleeding.*pregnan|vasa previa|couvelaire|painless bleed|placenta accreta/i,
  steps: [
    {t: 'Normal: placenta high in the uterus', d: 'The placenta usually attaches to the upper part of the uterus, well away from the cervix.'},
    {t: 'Placenta previa: painless bright bleeding', d: 'The placenta covers or lies near the <b>internal os</b>. As the lower segment stretches and the cervix starts to change, the placenta tears from its bed: <b>painless</b> bright red bleeding, a soft non-tender uterus, often a baby lying high or sideways. <b>Never</b> do a digital vaginal exam before ultrasound has excluded previa.'},
    {t: 'Abruption: painful, hidden bleeding', d: 'A normally placed placenta <b>separates early</b>, usually after hypertension, trauma, cocaine or smoking. Blood collects behind it (concealed). <b>Painful</b>, tender, hard "woody" uterus, contractions, fetal distress; the visible blood under-estimates the loss, and DIC is common.'}],
  tx: {on: 'Stabilize and deliver', d: 'Both: two large IVs, crossmatch, Kleihauer and anti-D if Rh-negative, continuous fetal monitoring, steroids if preterm. Previa: delivery by <b>cesarean</b> (planned around 36–37 weeks, urgently if bleeding heavily). Abruption: delivery, vaginal if feasible and the mother is stable, otherwise cesarean; watch for DIC and PPH.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const pv = G.only(1), ab = G.on(2), tx = G.tx, px = 500 - 250 * ab;
    const draw1 = (cx, title, mode, a) => {
      ctx.save(); ctx.globalAlpha = a;
      uterus(G, cx, 300, 1.18, {cw: 1.3, lin: .2, cav: '#4a2838'}); if (mode === 'ab') { ctx.globalAlpha = a * .4 * ab * (1 - tx * .6); ctx.fillStyle = '#7a1020'; ctx.beginPath(); ctx.ellipse(cx, 240, 190, 140, 0, 0, G.TAU); ctx.globalCompositeOperation = 'multiply'; ctx.fill(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; }
      if (mode === 'pv') G.placenta(cx, 408, 116, 50, Math.PI); else G.placenta(cx + 14, 190 + (mode === 'ab' ? ab * 20 * (1 - tx) : 0), 170, 46, .08);
      G.baby(cx, mode === 'pv' ? 262 : 300, .92, {rot: mode === 'pv' ? 0 : Math.PI, flip: mode !== 'pv', col: mode === 'ab' && ab * (1 - tx) > .4 ? '#b8a0b4' : null});
      G.text(cx, 50, title, {fs: 15, col: '#f0c0d0'});
      ctx.restore();
    };
    draw1(px, pv > .3 ? 'PLACENTA PREVIA' : 'NORMAL', pv > .3 ? 'pv' : 'n', 1);
    if (ab > .02) draw1(750, 'ABRUPTION', 'ab', ab);
    // previa bleeding
    const bp = pv * (1 - tx * .8);
    if (bp > .05) { G.flow(16, 3, (u, i) => [px + (hash(i) - .5) * 14, 480 + u * 110], .6, (x, y, i) => G.rbc(x, y, 6, i, '#e02030', bp)); G.label(px - 20, 414, 'Placenta over the cervix', 200, 470, {fs: 13}); G.text(250, 585, '', {}); G.label(px, 530, 'Painless, bright red', 660, 560, {fs: 13, col: '#ff9090', a: bp}); }
    // abruption concealed clot
    const ac = ab * (1 - tx * .7);
    if (ac > .05) { ctx.fillStyle = G.rgba('#4a0810', .95 * ac); ctx.beginPath(); ctx.ellipse(764, 168, 84 * ac, 14 * ac, .08, 0, G.TAU); ctx.fill(); G.label(764, 168, 'Hidden clot behind the placenta', 880, 116, {fs: 13, col: '#ff9090', a: ac}); G.glow(750, 280, 180, '#ff3030', .22 * ac * (.6 + .4 * G.pulse(.5)));
      G.flow(6, 5, (u, i) => [750 + (hash(i) - .5) * 10, 490 + u * 80], .4, (x, y, i) => G.rbc(x, y, 5, i, '#6a1018', ac)); G.label(750, 300, 'Painful, rigid uterus', 900, 520, {fs: 13, col: '#ffb090', a: ac}); }
    const fhr = Math.round(140 - ab * 40 * (1 - tx * .7));
    G.readout(20, 510, 200, [['Fetal HR ' + fhr, fhr < 110 ? '#ff6060' : '#5fe08a'], [ab > .3 ? 'Fibrinogen ↓ (DIC)' : 'Pain: ' + (pv > .3 ? 'none' : '–'), ab > .3 ? '#ffb03a' : '#9fb3c2']], 15);
  }});

S.push({id: 'testis', sim: SIM, lv: 'Cell', title: 'Making sperm and testosterone (and why steroids shrink testes)', zout: 'torsion',
  kw: /testis|testes|testicle|sperm|spermatogen|leydig|sertoli|testosterone|fsh|lh|infertil|azoosperm|anabolic|hypogonad|klinefelter|varicocele|semen/i,
  steps: [
    {t: 'Seminiferous tubule', d: 'Each testis holds about 250 m of coiled <b>seminiferous tubules</b>. Tall <b>Sertoli cells</b> line them, nursing developing sperm and forming the blood–testis barrier. Between the tubules sit <b>Leydig cells</b>.'},
    {t: 'LH → Leydig → testosterone', d: 'The pituitary releases <b>LH</b>, which makes Leydig cells produce <b>testosterone</b>. Testosterone inside the testis is about 100× the blood level, which is what sperm production needs.'},
    {t: 'FSH → Sertoli → sperm', d: '<b>FSH</b> and that high local testosterone drive the Sertoli cells. Spermatogonia at the edge divide and mature inward over about <b>74 days</b>: spermatocytes, spermatids, then sperm released into the lumen. Sertoli cells make <b>inhibin</b>, which turns FSH down.'},
    {t: 'Feedback', d: 'Testosterone (and its conversion to estradiol) feeds back to the hypothalamus and pituitary to lower GnRH, LH and FSH.'}],
  tx: {on: 'Testosterone or anabolic steroids', d: 'Taking testosterone from outside switches <b>off</b> LH and FSH by feedback. Leydig cells go quiet, testicular testosterone collapses, sperm production stops and the testes shrink: a common cause of male infertility. Recovery after stopping can take months to years; hCG or clomiphene can restart it.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141218', '#050406');
    const lh = G.on(1), fsh = G.on(2), fb = G.on(3), tx = G.tx;
    const off = tx;
    // pituitary top
    const cx = 500, cy = 340, R = 210, act = Math.max(0, fsh * (1 - off));
    ctx.fillStyle = '#5a2a2c'; ctx.fillRect(0, 0, 1000, 600); G.tissue(0, 0, 1000, 600, '#9a5a50', 5, 120, .6); G.pipe([[-10, 330], [140, 350], [240, 480], [330, 610]], 13, '#c8444a', '#6a1018'); G.pipe([[1010, 250], [860, 250], [760, 160], [740, -10]], 13, '#7a70c0', '#2a2070');
    const tub = (X, Y, r, k) => { ctx.save(); ctx.globalAlpha = k; for (const [q, c] of [[1.04, '#5a2030'], [1.02, '#f0d0c0'], [.985, '#b06a74'], [.965, '#eab8c0']]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i <= 70; i++) { const a = i / 70 * G.TAU, w = 1 + .02 * Math.sin(a * 3 + X); ctx.lineTo(X + Math.cos(a) * r * q * w, Y + Math.sin(a) * r * q * w); } ctx.fill(); }
      ctx.fillStyle = '#6a3a4a'; ctx.beginPath(); ctx.arc(X, Y, r * .47, 0, G.TAU); ctx.fill(); const cl = (a, q, s, f, n, al = 1) => { const x = X + Math.cos(a) * r * q, y = Y + Math.sin(a) * r * q; ctx.globalAlpha = k * al; ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, s * r / 210, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(110,40,70,.55)'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = n; ctx.beginPath(); ctx.arc(x, y, s * .58 * r / 210, 0, G.TAU); ctx.fill(); ctx.globalAlpha = k; };
      for (let i = 0; i < 44; i++) cl(i / 44 * G.TAU, .895, 14, '#d898b0', i % 3 ? '#4a2070' : '#6a3a90'); for (let i = 0; i < 36; i++) cl((i + .5) / 36 * G.TAU, .765, 14.5, '#e8b0c4', '#7a3a98', act > .2 || lh < .1 ? 1 : .8); const al = k > .9 ? .18 + act * .82 : 1; for (let i = 0; i < 40; i++) cl(i / 40 * G.TAU, .635, 9.5, '#f4d0d8', '#9a60b0', al); for (let i = 0; i < 36; i++) cl((i + .5) / 36 * G.TAU, .54, 8, '#f8dce0', '#a878b8', al);
      ctx.globalAlpha = k * al; for (let i = 0; i < 60; i++) { const a = i / 60 * G.TAU; ctx.strokeStyle = '#3a1a60'; ctx.lineWidth = 3.4 * r / 210; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * r * .475, Y + Math.sin(a) * r * .475); ctx.lineTo(X + Math.cos(a) * r * .43, Y + Math.sin(a) * r * .43); ctx.stroke(); ctx.strokeStyle = 'rgba(250,236,240,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * r * .43, Y + Math.sin(a) * r * .43); ctx.quadraticCurveTo(X + Math.cos(a + .1) * r * .36, Y + Math.sin(a + .1) * r * .36, X + Math.cos(a - .05) * r * .29, Y + Math.sin(a - .05) * r * .29); ctx.stroke(); } ctx.globalAlpha = k;
      for (let i = 0; i < 10; i++) { const a = (i + .25) / 10 * G.TAU; ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = 'rgba(248,226,206,.62)'; ctx.beginPath(); ctx.moveTo(r * .95, -13 * r / 210); ctx.quadraticCurveTo(r * .7, -4, r * .45, -9 * r / 210); ctx.lineTo(r * .45, 9 * r / 210); ctx.quadraticCurveTo(r * .7, 4, r * .95, 13 * r / 210); ctx.fill(); ctx.fillStyle = '#b89ad0'; ctx.beginPath(); ctx.moveTo(r * .87, 0); ctx.lineTo(r * .81, -8 * r / 210); ctx.lineTo(r * .75, 0); ctx.lineTo(r * .81, 8 * r / 210); ctx.fill(); ctx.fillStyle = '#5a1a60'; ctx.beginPath(); ctx.arc(r * .81, 0, 2.6 * r / 210, 0, G.TAU); ctx.fill(); ctx.restore(); } ctx.restore(); };
    tub(60, 60, 130, .55); tub(960, 590, 150, .55); tub(-20, 590, 120, .5); tub(1000, 60, 110, .5); tub(cx, cy, R, 1); G.pitu(500, 50, 30); G.text(560, 40, 'Pituitary', {fs: 13, col: '#ffd8e4', al: 'left'});
    // sperm in lumen
    G.swarm(Math.round(act * 12), 3, cx - 50, cy - 50, 100, 100, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i + G.t); ctx.fillStyle = '#f0f0f8'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f0f0f8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-12, 4 * Math.sin(G.t * 8 + i), -20, 0); ctx.stroke(); ctx.restore(); }, 10);
    G.label(cx + R * .895, cy, 'Spermatogonia (outer edge)', 860, 560, {fs: 12}); G.label(cx + 20, cy - 20, act > .3 ? 'Sperm released' : 'Lumen', 620, 130, {fs: 13}); G.label(cx + 168, cy + 28, 'Sertoli cell', 860, 210, {fs: 12});
    // Leydig cells outside
    const ley = lh * (1 - off * .9);
    for (const [x, y] of [[180, 180], [170, 470], [830, 470]]) { for (const [p, q] of [[-26, -14], [22, -18], [-4, 14], [38, 14], [-44, 16]]) G.cell(x + p, y + q, 23, 20, {fill: G.mix('#b08a68', '#eab868', ley), edge: '#7a5030', nr: .4, seed: x + p, org: 0}); if (ley > .1) G.flow(4, x, u => [x + u * (cx - x) * .6, y + u * (cy - y) * .6], .3, (px, py) => G.ion(px, py, 'T', '#f0a040', 10, ley)); }
    G.label(180, 180, 'Leydig cells', 120, 100, {fs: 13});
    // hormones from pituitary
    const drive = 1 - off * .9;
    if (lh > .05) G.flow(Math.round(5 * drive) + 1, 4, u => G.along([[470, 70], [300, 120], [190, 160]], u), .3, (x, y) => G.ion(x, y, 'LH', '#e8c04a', 12, lh));
    if (fsh > .05) G.flow(Math.round(5 * drive) + 1, 6, u => G.along([[530, 70], [650, 100], [660, 170]], u), .3, (x, y) => G.ion(x, y, 'FSH', '#7fd6e8', 13, fsh));
    if (fb > .05) G.flow(5, 8, u => G.along([[880, 400], [900, 200], [570, 50]], u), .25, (x, y, i) => G.ion(x, y, i % 2 ? 'T' : 'Inh', i % 2 ? '#f0a040' : '#c0b0ff', 11, fb));
    if (off > .05) { G.flow(10, 10, u => G.along([[980, 20], [600, 40], [560, 50]], u), .4, (x, y) => G.ion(x, y, 'T', '#ff6060', 11, off)); G.label(700, 40, 'Outside testosterone shuts the pituitary off', 760, 300, {fs: 13, col: '#ff9090', a: off}); }
    G.readout(20, 545, 330, [['LH ' + (5 * drive * lh).toFixed(1) + '  FSH ' + (5 * drive * fsh).toFixed(1) + '  Count ' + (act > .3 ? 'normal' : off > .5 ? 'zero' : '–'), off > .5 ? '#ff6060' : '#5fe08a']], 14);
  }});

S.push({id: 'torsion', sim: SIM, lv: 'Organ', title: 'Testicular torsion: a six-hour emergency', zin: 'testis',
  kw: /torsion|twisted|acute scrotum|scrotal pain|bell.?clapper|cremaster|detorsion|orchidopexy|orchiopexy|epididymitis|ovarian torsion/i,
  steps: [
    {t: 'Normal anatomy', d: 'The testis hangs on the <b>spermatic cord</b>, which carries the testicular artery, the pampiniform venous plexus, the vas deferens and nerves. The tunica vaginalis normally anchors the back of the testis.'},
    {t: 'Bell-clapper and the twist', d: 'If the tunica attaches high (<b>bell-clapper deformity</b>, often both sides), the testis can rotate on the cord, often during sleep or exercise: sudden severe one-sided pain, nausea and vomiting, a high-riding horizontal testis, absent <b>cremasteric reflex</b>.'},
    {t: 'Veins first, then the artery', d: 'The thin-walled <b>veins</b> are squeezed first: the testis swells and becomes congested, which raises pressure further until the <b>artery</b> closes. Salvage is over 90% within <b>6 hours</b>, falling to about 10% after 24 hours.'}],
  tx: {on: 'Detorsion and fixation', d: 'Do not wait for imaging if the story is clear: <b>urgent surgical exploration</b>, untwist, check color and bleeding, fix both testes (<b>orchidopexy</b>, because the other side has the same anatomy), or remove a dead testis. Manual detorsion ("open the book", rotating outward) can buy time on the way to the OR.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141218', '#050406');
    const tw = G.on(1), isch = G.on(2), tx = G.tx;
    const twist = tw * (1 - tx);
    // cord from top
    const cx = 480;
    for (const [k, off, w, col, lum] of [[1, -7, 6, '#7a78c8', '#2a2a70'], [2, 6, 7, '#8a80d0', '#30286a'], [0, -20, 8, '#c8444a', '#6a1018'], [4, 1, 6, '#6a68b8', '#221e60'], [3, 21, 9, '#efe4cc', '#a8987a']]) { const P = []; for (let j = 0; j <= 40; j++) { const y = 10 + j * 6.8, ph = j > 18 && j < 34 ? twist * (j - 18) / 16 * Math.PI * 3 : twist * Math.PI * 3 * (j >= 34 ? 1 : 0); P.push([cx + Math.cos(ph) * off + (k % 2 && k < 4 || k === 4 ? Math.sin(j * .9 + k) * 4 : 0), y]); } G.pipe(P, w, col, lum); }
    G.label(cx - 18, 80, 'Testicular artery', 280, 50, {fs: 12}); G.label(cx, 110, 'Pampiniform veins', 290, 120, {fs: 12}); G.label(cx + 18, 60, 'Vas deferens', 680, 50, {fs: 12});
    if (twist > .1) G.label(cx, 230, 'Cord twisted 540°', 700, 220, {fs: 14, col: '#ffb090'});
    // testis
    const sw = 1 + isch * .3 * (1 - tx * .7), col = G.mix(G.mix('#e8c0c8', '#8a3a5a', tw * .7), '#3a1a3a', isch * (1 - tx));
    ctx.save(); ctx.translate(cx, 390 - tw * 40 * (1 - tx)); ctx.rotate(twist * 1.45);
    for (const [q, c] of [[1.12, '#8a5444'], [1.08, '#c88a70'], [1, '#d8a48c'], [.96, '#a85a54'], [.9, '#e0b8b0'], [.86, '#5a2a34']]) { ctx.fillStyle = G.mix(c, '#a02838', isch * (1 - tx) * .45); ctx.beginPath(); ctx.ellipse(0, 6, 122 * sw * q, 150 * sw * q, 0, 0, G.TAU); ctx.fill(); }
    G.art('testis', 6, 4, 172 * sw, {tint: [G.mix('#a04a70', '#2a0c24', isch), Math.min(.6, (tw * .35 + isch * .5) * (1 - tx * .85))]});
    ctx.restore();
    G.label(cx - 40, 400, tw > .3 ? (isch > .3 && tx < .5 ? 'Congested, dying testis' : 'High, horizontal testis') : 'Testis', 230, 520, {fs: 13, col: isch > .3 && tx < .5 ? '#ff9090' : undefined});
    // flow in artery stops
    const af = 1 - isch * (1 - tx), vf = 1 - tw * (1 - tx);
    G.flow(Math.round(2 + af * 8), 2, u => [cx - 18, 20 + u * 260], .5, (x, y, i) => G.rbc(x, y, 5, i, '#d0202c'));
    G.flow(Math.round(1 + vf * 8), 4, u => [cx, 280 - u * 260], .4, (x, y, i) => G.rbc(x, y, 5, i, '#6a3a90'));
    // timer
    const hrs = Math.round(tw * 2 + isch * 3); const sal = hrs <= 6 ? 90 : 50;
    G.readout(760, 330, 225, [['Time since pain ' + (tw > .1 ? hrs + ' h' : '–'), hrs >= 6 ? '#ff6060' : '#ffb03a'], ['Salvage ' + (tx > .5 ? (hrs <= 6 ? '> 90%' : '~50%') : tw > .1 ? 'falling' : '–'), tx > .5 ? '#5fe08a' : '#9fb3c2'], ['Cremasteric reflex ' + (tw > .3 && tx < .5 ? 'absent' : 'present'), tw > .3 && tx < .5 ? '#ff9090' : '#9fb3c2']], 14);
    if (tx > .05) G.label(cx, 230, 'Untwisted: color returns', 700, 220, {fs: 14, col: '#9ff0b0', a: tx});
  }});

S.push({id: 'erection', sim: SIM, lv: 'Tissue', title: 'Erection, PDE5 inhibitors and why nitrates are dangerous with them', zin: 'testis',
  kw: /erect|erectile|impoten|sildenafil|tadalafil|viagra|pde5|phosphodiesterase|nitric oxide|cgmp|priapism|nitrate|corpus cavernos/i,
  steps: [
    {t: 'Flaccid', d: 'Smooth muscle in the arteries and the spongy spaces of the <b>corpora cavernosa</b> is contracted. Little blood enters.'},
    {t: 'Nitric oxide → cGMP', d: 'Sexual stimulation makes nerves and endothelium release <b>nitric oxide</b>. NO activates guanylate cyclase in smooth muscle; <b>cGMP</b> rises, calcium falls and the muscle relaxes. Arteries open and the spaces fill with blood.'},
    {t: 'Veins are squeezed shut', d: 'The swollen spaces press the draining veins against the tough <b>tunica albuginea</b>, trapping blood: a rigid erection (veno-occlusion). <b>PDE5</b> breaks cGMP down and ends it. Diabetes, vascular disease, smoking, nerve damage after prostate surgery and drugs (beta-blockers, SSRIs) interfere with this chain.'}],
  tx: {on: 'Sildenafil / tadalafil', d: '<b>PDE5 inhibitors</b> stop cGMP being broken down, so a normal NO signal lasts longer and is stronger (they do nothing without stimulation). The danger: <b>nitrates</b> (nitroglycerin, isosorbide) flood the same NO–cGMP pathway in blood vessels everywhere. Together they can drop blood pressure catastrophically. No nitrates within 24 h of sildenafil or 48 h of tadalafil. An erection over 4 hours (priapism) is an emergency.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141218', '#050406');
    const no = G.on(1), occ = G.on(2), tx = G.tx;
    const fill = Math.min(1, no * .7 + occ * .3 + tx * .2 * no);
    // cross-section
    const cx = 330, cy = 300;
    const el = (X, Y, a, b, f, s, w = 2) => { ctx.beginPath(); ctx.ellipse(X, Y, a, b, 0, 0, G.TAU); ctx.fillStyle = f; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.stroke(); } };
    el(cx, cy, 246, 206, '#c08a74', '#e8b8a0', 5); el(cx, cy, 230, 190, '#d8a090'); el(cx, cy + 2, 218, 178, '#e8c4b0', '#f4e4d4', 4); for (let i = 0; i < 90; i++) { const a = i / 90 * G.TAU; ctx.strokeStyle = 'rgba(170,100,90,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 184, 5, a, a + 2); ctx.stroke(); }
    for (const sx of [-1, 1]) { const ex = cx + sx * 96, ey = cy - 30, r = 88 + fill * 14; el(ex, ey, r + 12, r + 8, '#f2ead8', '#b8a488', 2); ctx.setLineDash([12, 4]); ctx.strokeStyle = 'rgba(150,130,100,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, ey, r + 6, r + 2, 0, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]); el(ex, ey, r, r - 4, '#c06a6e'); ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, r, r - 4, 0, 0, G.TAU); ctx.clip();
      for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt((i + .6) / 46) * r, px = ex + Math.cos(a) * q, py = ey + Math.sin(a) * q, s = (6.5 + fill * 8) * (.8 + G.hash(i * 3 + sx) * .4); if (q < 17) continue; ctx.fillStyle = '#e89a96'; G.blobPath(px, py, s + 2.5, s * .85 + 2.5, i, .16); ctx.fill(); ctx.fillStyle = G.mix('#3a0c14', '#8a0c18', fill); G.blobPath(px, py, s, s * .85, i, .16); ctx.fill(); if (fill > .3) for (let k = 0; k < 3; k++) G.rbc(px + Math.cos(k * 2.1 + i + G.t * .4) * s * .5, py + Math.sin(k * 2.1 + i + G.t * .4) * s * .42, 4.2, i + k); } ctx.restore(); G.artery(ex, ey, 15 + no * 5, .55 - no * .5); }
    el(cx, cy + 116, 66, 50, '#e8d4c0', '#b8a488', 2); el(cx, cy + 116, 60, 44, '#c87a80'); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .4 + .55 * Math.sqrt((i + 1) / 26); ctx.fillStyle = G.mix('#4a1020', '#8a1420', fill * .6); G.blobPath(cx + Math.cos(a) * 56 * q, cy + 116 + Math.sin(a) * 40 * q, 6, 4.6, i, .16); ctx.fill(); } el(cx, cy + 116, 26, 13, '#f0b8b0', '#8a3a48'); ctx.fillStyle = '#3a0c18'; ctx.beginPath(); ctx.ellipse(cx, cy + 116, 19, 4, 0, 0, G.TAU); ctx.fill(); G.label(cx + 8, cy + 117, 'Urethra', cx + 190, 560, {fs: 12});
    el(cx, cy - 158, 15, 10 - occ * 5, '#4a4aa8', '#b8b0f0', 3); for (const m of [-1, 1]) { G.artery(cx + m * 34, cy - 154, 8, .1); el(cx + m * 52, cy - 148, 6, 6, '#f2e0a0', '#8a6a30', 2); }
    G.label(cx - 95, cy - 30, fill > .4 ? 'Blood-filled spaces' : 'Corpus cavernosum', 140, 40, {fs: 13}); G.label(cx + 95 + 95, cy - 30, 'Tunica albuginea', 640, 60, {fs: 13});
    // veins on surface
    for (const a of [-.6, -2.5]) { const vx = cx + Math.cos(a) * 205, vy = cy + Math.sin(a) * 170; ctx.fillStyle = '#7a78c8'; ctx.beginPath(); ctx.ellipse(vx, vy, 19, 14 - occ * 9, a, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#26226a'; ctx.beginPath(); ctx.ellipse(vx, vy, 14, Math.max(1.5, 10 - occ * 8.5), a, 0, G.TAU); ctx.fill(); }
    if (occ > .3) G.label(cx + Math.cos(-.6) * 205, cy + Math.sin(-.6) * 170, 'Veins squeezed shut', 640, 130, {fs: 13});
    if (no > .05) G.flow(Math.round(4 + fill * 10), 2, (u, i) => [cx + (i % 2 ? 95 : -95) + Math.cos(i) * u * 70, cy - 30 + Math.sin(i) * u * 70], .4, (x, y, i) => G.rbc(x, y, 5, i));
    // signalling inset
    ctx.fillStyle = 'rgba(8,12,18,.94)'; ctx.fillRect(620, 200, 360, 280); ctx.strokeStyle = '#3a5566'; ctx.strokeRect(620, 200, 360, 280); G.text(800, 220, 'SMOOTH MUSCLE CELL', {fs: 12, col: '#9fb3c2'});
    const step = (y, t, c, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(20,30,40,.9)'; ctx.fillRect(650, y, 300, 30); ctx.strokeStyle = c; ctx.strokeRect(650, y, 300, 30); G.text(800, y + 15, t, {fs: 13, col: c}); ctx.restore(); };
    step(240, 'Nitric oxide', '#7fd6e8', .3 + no * .7); step(290, 'Guanylate cyclase → cGMP ↑', '#7fd6e8', .3 + no * .7); step(340, 'Calcium ↓ → muscle relaxes', '#5fe08a', .3 + no * .7);
    step(400, tx > .3 ? 'PDE5 blocked: cGMP lasts' : 'PDE5 breaks cGMP down', tx > .3 ? '#5fe08a' : '#ffb040', .3 + occ * .7);
    if (tx > .3) { G.channel(940, 415, {col: '#5fe08a', open: 0, x: true, w: 20, h: 22}); }
    G.readout(620, 500, 360, [['With a nitrate too: BP 78/40  ✕ do not combine', tx > .3 ? '#ff6060' : '#4a5a66']], 14);
  }});

S.push({id: 'pcos', sim: SIM, lv: 'Organ', title: 'Polycystic ovary syndrome: insulin, LH and stalled follicles', zout: 'cycle',
  kw: /pcos|polycystic|hirsut|anovulat|oligomenorr|irregular period|androgen|insulin resistance|metformin|letrozole|clomiphene|acne/i,
  steps: [
    {t: 'A normal cycle', d: 'Each month FSH recruits several follicles; one becomes dominant, grows to about 20 mm and ovulates after the LH surge.'},
    {t: 'High LH and insulin drive androgens', d: 'In PCOS the pituitary pulses <b>LH</b> fast (high LH:FSH ratio). LH drives <b>theca cells</b> to make androgens. <b>Insulin resistance</b> (high insulin) boosts theca androgen production and lowers SHBG, so more free testosterone: acne, <b>hirsutism</b>, scalp hair thinning.'},
    {t: 'Follicles stall', d: 'Too little FSH effect and too much androgen means many follicles start but none becomes dominant: a ring of 2–9 mm follicles ("string of pearls"), <b>no ovulation</b>, irregular or absent periods, subfertility. Unopposed estrogen thickens the endometrium (risk of hyperplasia). Diagnosis needs 2 of 3 (Rotterdam): irregular ovulation, androgen excess, polycystic ovaries.'}],
  tx: {on: 'Weight loss, metformin, letrozole', d: 'Lifestyle and 5–10% weight loss restore ovulation in many. <b>Combined pill</b> regulates bleeding, protects the endometrium and lowers androgens; spironolactone for hirsutism. <b>Letrozole</b> induces ovulation for pregnancy; <b>metformin</b> helps insulin resistance. Screen for diabetes, lipids and sleep apnea.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const drv = G.on(1), stall = G.on(2), tx = G.tx;
    const fix = 1 - tx * .7;
    // ovary
    const cx = 380, cy = 320;
    G.ovary(cx, cy, 262, 182, {cap: stall * fix, eggs: 40});
    // follicles: normal one dominant vs ring of small
    const n = 12;
    for (let i = 0; i < n; i++) { const a = i / n * G.TAU, small = stall * fix; const r = (i === 0 ? 28 + (1 - small) * 50 * (G.step === 0 || tx > .5 ? 1 : 1 - drv * .5) : 18 + (1 - small) * 4);
      const rx = cx + Math.cos(a) * (small > .3 ? 200 : 150 - (i === 0 ? 60 : 0)), ry = cy + Math.sin(a) * (small > .3 ? 130 : 90);
      G.follicle(rx, ry, r, {theca: drv * fix, at: 2.6 + i, egg: i === 0 || small < .3 || i % 3 === 0}); }
    G.label(cx + 200, cy, stall > .3 && tx < .5 ? 'Ring of small stalled follicles' : 'Dominant follicle', 800, 560, {fs: 13});
    if (drv > .3) G.label(cx + 150, cy - 90, 'Theca cells making androgens', 800, 470, {fs: 13, col: '#ffb090', a: drv * fix});
    // hormones top
    G.pitu(500, 52, 30); G.text(560, 40, 'Pituitary', {fs: 13, col: '#ffd8e4', al: 'left'});
    G.flow(Math.round(3 + drv * 10 * fix), 2, u => G.along([[470, 70], [420, 120], [380, 150]], u), .3 + drv * .3 * fix, (x, y) => G.ion(x, y, 'LH', '#e8c04a', 12));
    G.flow(4, 4, u => G.along([[530, 70], [560, 120], [520, 160]], u), .25, (x, y) => G.ion(x, y, 'FSH', '#7fd6e8', 13));
    // pancreas/insulin
    G.art('pancreas', 860, 130, 220); G.text(860, 50, 'Pancreas', {fs: 13, col: '#ffe0c0'});
    if (drv > .05) G.flow(Math.round(8 * drv * fix), 6, u => G.along([[820, 160], [700, 240], [600, 300]], u), .3, (x, y) => G.ion(x, y, 'Ins', '#40e0a0', 12, drv));
    if (drv > .05) G.flow(Math.round(10 * drv * fix), 8, u => G.along([[560, 330], [720, 360], [900, 300]], u), .25, (x, y) => G.ion(x, y, 'T', '#f0a040', 11, drv));
    if (drv > .3) G.text(900, 270, 'Acne, hirsutism', {fs: 13, col: '#ffb090', a: drv * fix});
    if (tx > .05) G.swarm(6, 12, 640, 180, 200, 60, (x, y, i) => G.ion(x, y, i % 2 ? 'Met' : 'Letz', '#5fe08a', 13, tx));
    G.readout(20, 20, 240, [['LH:FSH ' + (1 + drv * 1.8 * fix).toFixed(1) + ':1', drv * fix > .4 ? '#ffb03a' : '#5fe08a'], ['Ovulation ' + (stall * fix > .4 ? 'none' : 'yes'), stall * fix > .4 ? '#ff6060' : '#5fe08a']], 15);
  }});
})();
