// Reproductive close-ups, set 2 (2026-12-20): ectopic, pre-eclampsia, PPH, previa/abruption, testis, torsion, erection/PDE5, PCOS
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'reproductive';
// uterus outline helper (pear shape), returns nothing
function uterus(G, cx, cy, s, o = {}) { G.womb(cx, cy, s, {cw: o.cw, pale: o.pale, lin: o.lin, cav: o.cav}); }

// soft tissue around an organ: fat lobules, so the sides are not empty
const body = G => { const {ctx} = G, g = ctx.createRadialGradient(420, 280, 120, 480, 300, 640); g.addColorStop(0, '#a86a5a'); g.addColorStop(1, '#4e2824'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 600); for (let i = 0; i < 150; i++) { const x = (i % 15) * 72 + (Math.floor(i / 15) % 2) * 36 - 10 + hash(i) * 14, y = Math.floor(i / 15) * 64 + hash(i + 50) * 16; ctx.fillStyle = i % 3 ? 'rgba(226,176,112,.2)' : 'rgba(236,190,128,.27)'; ctx.strokeStyle = 'rgba(120,56,48,.28)'; ctx.lineWidth = 1.6; G.blobPath(x, y, 38, 31, i, .09); ctx.fill(); ctx.stroke(); } };
S.push({id: 'ectopic', src: [['Review of ectopic pregnancy, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10071153/']], sim: SIM, lv: 'Organ', title: 'Ectopic pregnancy: implanting in the tube, then rupture', zin: 'fert',
  kw: /ectopic|tubal|salping|hcg|beta.?hcg|methotrexate|hemoperitoneum|hemoperitoneum|positive pregnancy test|pelvic pain|shoulder tip|ruptur/i,
  steps: [
    {t: 'The normal way', d: '<b>What you see:</b> the uterus with its two tubes and ovaries. The embryo travels from the tube to the uterus in 5 days.<br><b>Good to know:</b> only the lining of the uterus can stretch and feed a pregnancy.'},
    {t: 'Stuck in the tube', d: '<b>What you see:</b> the embryo sits in the wall of the tube. The uterus is empty. hCG 1,800 rises too slowly.<br><b>Who is at risk:</b> earlier chlamydia, surgery on the tube, an earlier ectopic, IVF, smoking. An IUD makes pregnancy rare, but if it happens, half are in the tube. But <b>half have no risk factor</b>.'},
    {t: 'The tube stretches', d: '<b>What you see:</b> the tube is swollen and red.<br><b>When:</b> week 6 to 8.<br><b>At the bedside:</b> pain on one side and spotting. <b>Every woman of childbearing age with belly pain or fainting gets a pregnancy test</b>, whatever she says about her period. Positive and nothing in the uterus: ultrasound and a gynecologist today.'},
    {t: 'It bursts', d: '<b>What you see:</b> blood runs into the pelvis. Pulse 130, blood pressure 78.<br><b>What she feels:</b> sudden strong pain, <b>pain at the tip of the shoulder</b> (blood under the diaphragm), fainting.<br><b>At the bedside:</b> little or no blood is visible outside. Ultrasound of the belly takes one minute. Free fluid plus a positive test means the operating room, not CT.'}],
  tx: {on: 'Methotrexate or surgery', d: '<b>Stable and small</b> (no heartbeat, under 4 cm, hCG below about 5,000): <b>methotrexate</b> as an injection. Check hCG on day 4 and 7: it should fall by 15%. No alcohol, <b>no folic acid</b>, no ibuprofen. New strong pain: come back at once.<br><b>Unstable or burst:</b> two large lines, blood, surgery.<br><b>Rh-negative:</b> give anti-D.<br><b>Do not forget:</b> it is also the loss of a pregnancy. Say so.', at: 1},
  draw(G) { const {ctx} = G; body(G);
    const stuck = G.on(1), str = G.on(2), rup = G.on(3), tx = G.tx;
    uterus(G, 500, 320, 1.08, {cw: .74, lin: .7});
    G.label(500, 300, 'Uterus is empty', 330, 580, {fs: 16});
    // tubes
    const tl = [[360, 250], [280, 200], [200, 210], [130, 260]], tr = [[640, 250], [720, 200], [800, 210], [870, 260]];
    G.fallop(tl, 13); G.fallop(tr, 13 + str * 13, {wall: G.mix('#c8707c', '#a03048', str)}); G.ovary(150, 400, 62, 40); G.ovary(850, 400, 62, 40); G.follicle(166, 396, 14); G.follicle(832, 404, 11);
    G.label(150, 400, 'Ovary', 150, 490, {fs: 16}); G.label(220, 205, 'Fallopian tube', 230, 120, {fs: 16});
    // embryo travel
    const ep = stuck > .05 ? G.along(tr, .55) : G.along([...tr].reverse().concat([[500, 300]]), (G.t * .08) % 1);
    const es = 10 + str * 12;
    if (rup < .95 || tx < .5) { { const [X, Y] = ep; if (str > .1) G.clot(X, Y, es * 1.7, es * 1.3, str, 3); for (let i = 0; i < 16; i++) { const a = i / 16 * G.TAU; ctx.strokeStyle = '#e89ab0'; ctx.lineWidth = 3; if (stuck > .05) { ctx.beginPath(); ctx.moveTo(X + Math.cos(a) * es, Y + Math.sin(a) * es); ctx.lineTo(X + Math.cos(a) * es * 1.35, Y + Math.sin(a) * es * 1.35); ctx.stroke(); } } const g = ctx.createRadialGradient(X - es * .3, Y - es * .3, 1, X, Y, es); g.addColorStop(0, '#fff0f0'); g.addColorStop(1, '#d88aa0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, es, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#5a2a40'; ctx.beginPath(); ctx.arc(X, Y, es * .68, 0, G.TAU); ctx.fill(); if (str > .3) G.baby(X, Y, es / 210, {cord: false}); else G.dot(X - es * .2, Y, es * .32, '#f0b8c0', 0); } }
    if (stuck > .05) G.label(ep[0], ep[1], str > .3 ? 'Tube is stretched' : 'Stuck in the tube', 760, 90, {fs: 16, col: '#ffb090'});
    if (str > .1 && rup < .1) G.glow(ep[0], ep[1], 70, '#ff4040', .35 * str);
    // rupture blood pooling
    const bl = rup * (1 - tx * .7);
    if (bl > .05) { G.flow(20, 3, (u, i) => [ep[0] + (hash(i) - .5) * 80 * u, ep[1] + u * 260], .5, (x, y, i) => G.rbc(x, y, 7, i, '#c01828', bl));
      ctx.fillStyle = G.rgba('#8a0c18', .8 * bl); ctx.beginPath(); ctx.ellipse(500, 560, 330 * bl, 40 * bl, 0, 0, G.TAU); ctx.fill();
      G.label(700, 555, 'Blood in the pelvis', 790, 480, {fs: 16, col: '#ff9090', a: bl}); }
    if (tx > .05) G.label(ep[0], ep[1], 'Tube removed by keyhole', 760, 140, {fs: 16, col: '#9ff0b0', a: tx});
    const hr = Math.round(82 + rup * 48 * (1 - tx * .6)), sbp = Math.round(118 - rup * 40 * (1 - tx * .7));
    G.readout(20, 20, 260, [['hCG ' + (stuck > .3 ? '1,800, rises slowly' : '0'), stuck > .3 ? '#ffb03a' : '#9fb3c2'], ['Pulse ' + hr + '  Pressure ' + sbp, sbp < 95 ? '#ff6060' : '#5fe08a']], 17);
  }});

S.push({id: 'preeclampsia', src: [['Review of preeclampsia after birth, 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8857508/'], ['US task force: aspirin against preeclampsia, 2021', 'https://pubmed.ncbi.nlm.nih.gov/34581729/'], ['Review of preeclampsia blood tests, 2024', 'https://pubmed.ncbi.nlm.nih.gov/38350106/']], sim: SIM, lv: 'Tissue', title: 'Pre-eclampsia: shallow placenta, sick blood vessels', zout: 'aortocaval', zin: 'placenta',
  kw: /pre.?eclamp|eclamp|hellp|gestational hypertension|magnesium|labetalol|hydralazine|nifedipine|proteinuria|spiral arter|sflt|headache.*pregnan|visual|epigastric|seizure.*pregnan/i,
  steps: [
    {t: 'A normal placenta', d: '<b>What you see:</b> wide open arteries at the top bring much blood to the placenta. At the bottom a healthy vessel of the mother.<br><b>How it gets this way:</b> in the first 20 weeks, cells of the placenta move into the mother\'s arteries and remove their muscle.<br><b>Good to know:</b> an artery without muscle cannot narrow.'},
    {t: 'The rebuilding stops halfway', d: '<b>What you see:</b> the arteries stay narrow and twisted. The blood pressure is still normal.<br><b>Who is at risk:</b> first pregnancy, twins, diabetes, kidney disease, obesity, over 35, preeclampsia before.<br><b>Why it helps to know:</b> these women get <b>aspirin 81 mg</b> from week 12 to 16. It lowers the risk clearly.'},
    {t: 'The placenta sends signals', d: '<b>What you see:</b> orange signals go into the mother\'s blood.<br><b>What they do:</b> they catch the substances that keep the lining of vessels healthy.<br><b>Good to know:</b> a blood test for this signal (<b>sFlt-1 to PlGF</b>) can tell who will get severely ill in the next 2 weeks.'},
    {t: 'The whole body gets sick', d: '<b>What you see:</b> the lining of the vessel is damaged. Blood pressure about 170, protein 3+, platelets 100,000.<br><b>Severe means:</b> 160/110 or more, headache, vision changes, pain under the right ribs, water in the lungs, platelets below 100,000 or creatinine above 1.1.<br><b>HELLP:</b> broken red cells, high liver values, low platelets. It can come <b>without</b> high pressure.<br><b>A seizure:</b> left side, oxygen, magnesium.'}],
  tx: {on: 'Magnesium, blood pressure, birth', d: '<b>Pressure:</b> within 30 to 60 minutes below 160/110, but not below 140/90, because the baby needs flow. <b>Labetalol</b> 20 mg, hydralazine 5 to 10 mg, or <b>nifedipine</b> 10 mg by mouth.<br><b>Magnesium:</b> during birth and 24 hours after.<br><b>When to deliver:</b> at 37 weeks, severe from 34, earlier in an emergency.<br><b>Little fluid:</b> the lungs fill easily.<br><b>After birth:</b> measure within 3 days and again after 7 to 10. It can begin only then.<br><b>For life:</b> a higher risk of heart disease.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const shal = G.on(1), sig = G.on(2), sys = G.on(3), tx = G.tx;
    // placenta bed top: villi
    ctx.fillStyle = '#4a0c16'; ctx.fillRect(0, 0, 1000, 210); G.swarm(30, 77, 0, 20, 1000, 180, (x, y, i) => G.rbc(x, y, 10, i, '#a82832', .55), 6);
    for (let i = 0; i < 7; i++) G.chorion(70 + i * 144, -24, 74, Math.PI / 2 + Math.sin(G.t * .4 + i) * .04, 24, 0, 2);
    G.text(20, 22, 'PLACENTA: villi in the pool of maternal blood', {fs: 16, al: 'left', col: '#f0c0d0'});
    // decidua below
    G.tissue(0, 210, 1000, 130, '#a05a68', 4, 90);
    G.text(20, 328, 'UTERINE WALL', {fs: 16, al: 'left', col: '#f0c0d0'});
    // spiral arteries
    for (let k = 0; k < 3; k++) { const x0 = 150 + k * 260; const w = G.lerp(26, 8, shal); const pts = []; for (let j = 0; j <= 10; j++) pts.push([x0 + Math.sin(j * 1.3) * 26, 340 - j * 14]);
      G.duct(pts, w, {wall: G.mix('#c43a40', '#8a2030', shal), lum: '#7a0c14', wt: 4 + shal * 8});
      G.flow(Math.round(3 + (1 - shal) * 8), k, u => G.along(pts, u), .4 + (1 - shal) * .3, (x, y, i) => G.rbc(x, y, 6 - shal * 2, i)); }
    G.label(150, 270, shal > .3 ? 'Artery stays narrow' : 'Wide artery', 300, 380, {fs: 16});
    // sFlt
    const sf = sig * (1 - tx * .9);
    if (sf > .05) { G.flow(16, 3, (u, i) => [80 + hash(i) * 840, 160 + u * 240], .25, (x, y) => G.ion(x, y, 'sFlt-1', '#ff8060', 15, sf)); }
    // maternal vessel bottom with endothelium
    ctx.fillStyle = '#0a0e14'; ctx.fillRect(0, 400, 1000, 200);
    G.tube(0, 1000, 500, 46 - sys * 14 * (1 - tx * .5), {wall: '#c43a40', lum: '#5a0c14'});
    G.flow(14, 7, u => [u * 1000, 500 + Math.sin(u * 10) * 6], .3 + sys * .3, (x, y, i) => G.rbc(x, y, 8, i));
    for (let i = 0; i < 16; i++) { const x = 20 + i * 62, dmg = sys * (1 - tx * .6) * (i % 3 === 0 ? 1 : .5); G.cell(x, 450 + 46 * sys * .3, 24, 6, {fill: G.mix('#f0c0c8', '#6a3040', dmg), edge: '#904050', nr: .5, seed: i}); }
    G.label(400, 460, sys > .3 ? 'Damaged, leaky lining' : 'Lining of the mother\'s vessel', 640, 420, {fs: 16});
    if (sys > .1) { G.flow(10, 9, (u, i) => [80 + hash(i) * 840, 540 + u * 50], .3, (x, y, i) => G.ion(x, y, i % 2 ? 'Alb' : 'H₂O', i % 2 ? '#f0e060' : '#60c0ff', 11, sys * (1 - tx * .5))); G.swarm(Math.round(6 * sys * (1 - tx * .6)), 11, 60, 470, 880, 60, (x, y) => G.platelet(x, y, 6, 1, sys)); }
    if (tx > .05) G.swarm(8, 13, 60, 420, 880, 40, (x, y) => G.ion(x, y, 'Mg', '#5fe08a', 11, tx));
    const sbp = Math.round(112 + sys * 56 * (1 - tx * .5) + sig * 8), plt = Math.round(240 - sys * 140 * (1 - tx * .3));
    G.readout(765, 215, 225, [['BP ' + sbp + '/' + Math.round(sbp * .66), sbp >= 160 ? '#ff6060' : sbp >= 140 ? '#ffb03a' : '#5fe08a'], ['Urine protein ' + (sys > .3 ? '3+' : 'neg'), sys > .3 ? '#ffb03a' : '#5fe08a'], ['Platelets ' + plt, plt < 150 ? '#ff6060' : '#5fe08a']], 14);
  }});

S.push({id: 'pph', src: [['Review of the bleeding after birth guidelines, 2026', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13155169/']], sim: SIM, lv: 'Organ', title: 'Postpartum hemorrhage: the uterus that will not contract', zout: 'oxytocin',
  kw: /postpartum|pph|hemorrhage|hemorrhage|atony|uterine atony|oxytocin|carboprost|misoprostol|methylergonovine|methylergonovine|txa|tranexamic|bakri|fundal massage|retained placenta|4 t/i,
  steps: [
    {t: 'After the birth', d: '<b>What you see:</b> a firm uterus. In the enlarged view muscle rings squeeze an artery shut. Blood loss 300 mL.<br><b>Why this is ingenious:</b> up to 700 mL a minute flowed here. The muscle stops it in seconds, clotting comes later.<br><b>At the bedside:</b> check firmness, bleeding and pulse every <b>15 minutes</b> in the first 2 hours.'},
    {t: 'The uterus stays soft', d: '<b>What you see:</b> a large soft uterus with a clot, and an open artery. About 1,200 mL lost, pulse 104, the pressure <b>still normal</b>.<br><b>Who is at risk:</b> twins, a large baby, long labor, oxytocin for hours, infection, magnesium.<br><b>Weigh</b> the pads: 1 g is 1 mL. Everyone guesses about half.'},
    {t: 'Shock', d: '<b>What you see:</b> about 2,000 mL lost, pulse 144, pressure 76, <b>fibrinogen 160</b>.<br><b>Four causes, four T:</b> <b>tone</b> (7 of 10), <b>trauma</b> (a tear), <b>tissue</b> (rest of the placenta), <b>thrombin</b> (clotting). If the uterus is firm and it still bleeds, look for a tear.<br><b>The number to know:</b> pulse divided by systolic pressure of <b>0.9 or more</b> is an alarm. Fibrinogen <b>below 200</b> predicts severe bleeding.'}],
  tx: {on: 'Massage, drugs, blood, early', d: '<b>At the same time, not one after the other:</b> call for help, massage with both hands, empty the bladder.<br><b>Oxytocin</b> by infusion, <b>tranexamic acid</b> 1 g within 3 hours, then methylergonovine or carboprost.<br><b>Blood</b> early: red cells, plasma, platelets, and <b>fibrinogen</b> as cryoprecipitate. Give calcium, keep her warm.<br><b>If it goes on:</b> a balloon or suction in the uterus, stitches, closing the artery, removal of the uterus.<br><b>Later:</b> iron, and talk about what happened.', at: 1},
draw(G) { const {ctx} = G; body(G);
const aton = G.on(1), shock = G.on(2), tx = G.tx, fl = aton * (1 - tx * .85), bad = fl > .3, X = 275;
uterus(G, X, 290 - fl * 6, 1.18 + fl * .3, {cw: .5 + fl * .72, pale: fl, lin: .25});
if (fl > .05) { G.clot(X, 215, 84 * fl, 88 * fl, fl, 4); G.flow(Math.round(44 * fl), 3, (u, i) => [X + (hash(i) - .5) * (90 - u * 60), 290 + u * 320], .55, (x, y, i) => G.rbc(x, y, 10, i, '#c81a2a')); }
// the wall, very large
ctx.save(); ctx.beginPath(); ctx.rect(560, 0, 440, 450); ctx.clip(); ctx.fillStyle = '#5a1a28'; ctx.fillRect(560, 0, 440, 450);
const cx = 780, cy = 232, vr = 34 + fl * 46; for (let q = 0; q < 5; q++) { const n = 9 + q * 4; for (let k = 0; k < n; k++) { const a = k / n * G.TAU + q * .3, r = 84 + q * 50 + fl * 40; G.spindle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 62, 17 - fl * 5, {rot: a + Math.PI / 2, sq: 1 - fl, fill: G.mix('#d06a72', '#dcaaae', fl)}); } }
G.artery(cx, cy, vr + 14, 1 - fl); if (fl > .1) G.flow(Math.round(26 * fl), 6, (u, i) => [cx + Math.cos(i * 2.4) * u * 250, cy + Math.sin(i * 2.4) * u * 230], .4, (x, y, i) => G.rbc(x, y, 9, i, '#d0202c', fl)); ctx.restore();
ctx.fillStyle = '#0a0508'; ctx.fillRect(555, 0, 6, 600); ctx.fillRect(560, 448, 440, 152);
G.text(780, 24, 'The wall, enlarged', {fs: 18, top: 1}); G.label(cx, cy + vr * .4, bad ? 'Artery is open' : 'Artery squeezed shut', 780, 420, {fs: 17, col: bad ? '#ff9a90' : '#9ff0b0'});
G.label(X - 130 - fl * 62, 230, bad ? 'Soft uterus' : 'Firm uterus', 100, 40, {fs: 17, col: bad ? '#ff9a90' : '#9ff0b0'}); if (fl > .5) G.label(X + 30, 220, 'Clot', 480, 60, {fs: 17});
if (tx > .05) { for (let k = 0; k < 2; k++) { ctx.save(); ctx.globalAlpha *= tx; ctx.translate(X + (k ? 215 : -215) * (1 - .06 * G.pulse(1)), 150); ctx.scale(k ? -1.3 : 1.3, 1.3); ctx.lineCap = 'round'; for (const [w, q] of [[24, '#a86a50'], [20, '#e8b498'], [7, '#f8d8c4']]) { ctx.strokeStyle = q; ctx.lineWidth = w; for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.moveTo(-60, 24 + f * 5); ctx.quadraticCurveTo(-10, -44 + f * 22, 30, -30 + f * 23); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-60, 50); ctx.quadraticCurveTo(-30, 76, 4, 74); ctx.stroke(); } ctx.restore(); } G.label(110, 180, 'Massage', 80, 420, {fs: 17, col: '#9ff0b0', a: tx}); }
const loss = Math.round((300 + aton * 900 + shock * 800 - tx * 400 * aton) / 20) * 20, hr = Math.round(84 + aton * 20 + shock * 40 - tx * 30), sbp = Math.round(118 - shock * 42 + tx * 20 * shock), fib = Math.round(380 - shock * 220 + tx * 60 * shock), r = '#ff6a60', g = '#5fe08a';
G.readout(572, 458, 416, [['Blood lost: ' + loss + ' mL', loss >= 1000 ? r : g], ['Pulse ' + hr + '    Pressure ' + sbp, hr > 110 || sbp < 90 ? r : g], ['Fibrinogen ' + fib + ' mg/dL', fib < 200 ? r : g]], 20);
}});

S.push({id: 'previa', src: [['Canadian guideline on placenta previa, 2020', 'https://pubmed.ncbi.nlm.nih.gov/32591150/'], ['ACOG advice on the time of delivery, 2021', 'https://pubmed.ncbi.nlm.nih.gov/34259491/'], ['Review of placental abruption, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10176440/']], sim: SIM, lv: 'Organ', title: 'Bleeding in late pregnancy: placenta previa vs abruption', zout: 'aortocaval', zin: 'placenta',
  kw: /previa|praevia|abruption|antepartum|third trimester bleed|vaginal bleeding.*pregnan|vasa previa|couvelaire|painless bleed|placenta accreta/i,
  steps: [
    {t: 'Normal: the placenta sits high', d: '<b>What you see:</b> the baby lies head down, the placenta is at the top.<br><b>Good to know:</b> at 20 weeks the placenta is often still low. In about 9 of 10 it moves up as the uterus grows. So repeat the ultrasound at 32 weeks.'},
    {t: 'Previa: bright blood without pain', d: '<b>What you see:</b> the placenta covers the way out, and blood runs. The baby\'s heart rate is 140.<br><b>Why it bleeds:</b> the lower part of the uterus stretches, the placenta does not.<br><b>At the bedside:</b> <b>never put a finger into the vagina</b> before an ultrasound has shown where the placenta is. It can cause massive bleeding. After earlier cesareans it may have grown <b>into the wall</b>.'},
    {t: 'Abruption: pain and hidden blood', d: '<b>What you see:</b> at the top the placenta has come off, and blood collects behind it. The baby\'s heart rate is 100.<br><b>Causes:</b> high blood pressure, a car crash or a fall, smoking, cocaine.<br><b>At the bedside:</b> sudden <b>pain</b>, a hard uterus that does not relax. The blood you see is only a part. Ultrasound <b>misses more than half</b>. After an accident watch mother and baby for at least 4 hours. <b>Fibrinogen</b> falls early.'}],
  tx: {on: 'Stabilize and deliver', d: '<b>Both:</b> two large lines, blood ready, left side, monitor for the baby, <b>anti-D</b> if Rh-negative. Betamethasone before 34 weeks (possible up to 37).<br><b>Previa:</b> nothing in the vagina, no sex. <b>Cesarean</b> at 36 to 37 weeks, at once with heavy bleeding.<br><b>Abruption:</b> with a baby in danger cesarean now. If the baby has died and the mother is stable, vaginal birth is safer.<br><b>Expect</b> heavy bleeding afterward.', at: 1},
draw(G) { const {ctx} = G; body(G);
const pv = G.only(1), ab = G.on(2), tx = G.tx, X = 420, Y = 268, K = 1.66, blue = ab * (1 - tx) > .4, gap = ab * (1 - tx * .5);
uterus(G, X, Y, K, {cw: 1.36, lin: .2, cav: '#6a3a48'});
if (gap > .05) { ctx.save(); ctx.globalAlpha *= .3 * gap; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#7a1020'; ctx.beginPath(); ctx.ellipse(X, 180, 285, 210, 0, 0, G.TAU); ctx.fill(); ctx.restore(); }
const lay = (a, f) => { if (a > .01) { ctx.save(); ctx.globalAlpha *= a; f(); ctx.restore(); } };
lay(1 - pv, () => { G.placenta(X + 20, 92 + gap * 34, 300, 74, .04); });
lay(pv, () => { G.placenta(X, 436, 196, 84, Math.PI); });
const cord = (...p) => { for (const [w, q] of [[18, '#a08a9a'], [14, '#e6dce4'], [4, '#8a5ab0']]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(...p.slice(2)); ctx.stroke(); } };
lay(1 - pv, () => cord(X + 122, 148 + gap * 8, X + 150, 156, X + 140, 120, X + 80, 128 + gap * 34)); lay(pv, () => cord(X + 122, 78, X + 210, 110, X + 150, 330, X + 44, 398));
lay(1 - pv, () => G.baby(X, 296 + gap * 8, 1.42, {rot: Math.PI, col: blue ? '#b8a0b4' : null})); lay(pv, () => G.baby(X, 226, 1.42, {rot: Math.PI, col: null}));
// blood behind a placenta that has come off
if (gap > .05) { ctx.save(); ctx.globalAlpha *= gap; ctx.fillStyle = '#4a0612'; ctx.beginPath(); ctx.ellipse(X + 20, 82, 138, 24, .04, 0, G.TAU); ctx.fill(); for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt(i / 46); G.rbc(X + 20 + Math.cos(a) * q * 126, 82 + Math.sin(a) * q * 17, 9, i, '#8a0f1e'); } ctx.restore();
  G.flow(9, 5, (u, i) => [X + (hash(i) - .5) * 14, 500 + u * 110], .3, (x, y, i) => G.rbc(x, y, 9, i, '#7a1020', gap)); G.label(X + 90, 82, 'Hidden blood', 800, 60, {fs: 17, col: '#ffa0a0', a: gap}); G.label(X + 262, 250, 'Hard, painful uterus', 830, 330, {fs: 17, col: '#ffc0a0', a: gap}); }
const bp = pv * (1 - tx * .8); if (bp > .05) G.flow(26, 3, (u, i) => [X + (hash(i) - .5) * 20, 470 + u * 140], .5, (x, y, i) => G.rbc(x, y, 10, i, '#e02030', bp));
if (pv > .3) { G.label(X + 40, 436, 'Placenta blocks the exit', 800, 400, {fs: 17, a: pv}); G.label(X, 560, 'Bright blood, no pain', 800, 480, {fs: 17, col: '#ffa0a0', a: bp}); } else if (gap < .3) G.label(X + 70, 90, 'Placenta', 790, 60, {fs: 17});
G.label(X, 505, 'Way out', 150, 560, {fs: 17});
const f = Math.round(140 - ab * 40 * (1 - tx * .7)), r = '#ff6a60', g = '#5fe08a';
G.readout(735, 190, 250, [["Baby's heart " + f, f < 110 ? r : g], ab > .3 ? ['Pain: strong', r] : ['Pain: none', g], ab > .3 ? ['Fibrinogen falls', '#ffb03a'] : ['Bleeding: ' + (pv > .3 ? 'heavy' : 'none'), pv > .3 ? r : g]], 18);
}});

S.push({id: 'testis', src: [['Review of hormones and sperm, 2014', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4581062/'], ['Endocrine Society guideline on testosterone, 2018', 'https://pubmed.ncbi.nlm.nih.gov/29562364/']], sim: SIM, lv: 'Cell', title: 'Making sperm and testosterone (and why steroids shrink testes)', zout: 'torsion',
  kw: /testis|testes|testicle|sperm|spermatogen|leydig|sertoli|testosterone|fsh|lh|infertil|azoosperm|anabolic|hypogonad|klinefelter|varicocele|semen/i,
  steps: [
    {t: 'Where sperm are made', d: '<b>What you see:</b> one tube of the testis cut across. Tall <b>Sertoli cells</b> nurse the young sperm. Between the tubes sit yellow <b>Leydig cells</b>.<br><b>Why the testes hang outside:</b> sperm need about 4 °F less than the body.<br><b>Good to know:</b> a testis that has not come down by 6 months should be operated on by 12 to 18 months.'},
    {t: 'LH and testosterone', d: '<b>What you see:</b> <b>LH</b> from the pituitary reaches the Leydig cells, and they make testosterone.<br><b>Why there:</b> inside the testis the level is up to 100 times higher than in the blood. Sperm need that.<br><b>At the bedside:</b> measure testosterone <b>between 7 and 10 a.m.</b>, on two days. Later in the day it is lower.'},
    {t: 'FSH and sperm', d: '<b>What you see:</b> <b>FSH</b> arrives, and finished sperm swim in the middle.<br><b>How long:</b> about <b>74 days</b> from the first cell to sperm.<br><b>What it means:</b> after fever, a hot tub or a drug the count is low only 2 to 3 months later. And every treatment needs at least 3 months.'},
    {t: 'The brake', d: '<b>What you see:</b> testosterone goes back to the pituitary and slows LH and FSH.<br><b>How to read it:</b> low testosterone with <b>high</b> LH: the testis is the problem. Low testosterone with <b>low</b> LH: the pituitary. Then measure prolactin and iron and think of an MRI. Obesity, opioids and poor sleep lower it too.'}],
  tx: {on: 'Testosterone from outside switches it off', d: '<b>What you see:</b> LH and FSH fall, sperm production stops, the testis shrinks.<br><b>What that means:</b> testosterone gel or injections work <b>like a contraceptive</b>, but not reliably. <b>Ask about a wish for children first.</b><br><b>After stopping:</b> usually 6 to 12 months until sperm return, sometimes longer. hCG or clomiphene can help.<br><b>During treatment check</b> hematocrit (stop above 54%), PSA, and sleep apnea.', at: 1},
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
    tub(60, 60, 130, .55); tub(960, 590, 150, .55); tub(-20, 590, 120, .5); tub(1000, 60, 110, .5); tub(cx, cy, R, 1); G.pitu(500, 50, 30); G.text(560, 40, 'Pituitary', {fs: 16, col: '#ffd8e4', al: 'left'});
    // sperm in lumen
    G.swarm(Math.round(act * 12), 3, cx - 50, cy - 50, 100, 100, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i + G.t); ctx.fillStyle = '#f0f0f8'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#f0f0f8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(-12, 4 * Math.sin(G.t * 8 + i), -20, 0); ctx.stroke(); ctx.restore(); }, 10);
    G.label(cx + R * .895, cy, 'Spermatogonia (outer edge)', 860, 560, {fs: 16}); G.label(cx + 20, cy - 20, act > .3 ? 'Sperm released' : 'Lumen', 620, 130, {fs: 16}); G.label(cx + 168, cy + 28, 'Sertoli cell', 860, 210, {fs: 16});
    // Leydig cells outside
    const ley = lh * (1 - off * .9);
    for (const [x, y] of [[180, 180], [170, 470], [830, 470]]) { for (const [p, q] of [[-26, -14], [22, -18], [-4, 14], [38, 14], [-44, 16]]) G.cell(x + p, y + q, 23, 20, {fill: G.mix('#b08a68', '#eab868', ley), edge: '#7a5030', nr: .4, seed: x + p, org: 0}); if (ley > .1) G.flow(4, x, u => [x + u * (cx - x) * .6, y + u * (cy - y) * .6], .3, (px, py) => G.ion(px, py, 'T', '#f0a040', 10, ley)); }
    G.label(180, 180, 'Leydig cells', 120, 100, {fs: 16});
    // hormones from pituitary
    const drive = 1 - off * .9;
    if (lh > .05) G.flow(Math.round(5 * drive) + 1, 4, u => G.along([[470, 70], [300, 120], [190, 160]], u), .3, (x, y) => G.ion(x, y, 'LH', '#e8c04a', 12, lh));
    if (fsh > .05) G.flow(Math.round(5 * drive) + 1, 6, u => G.along([[530, 70], [650, 100], [660, 170]], u), .3, (x, y) => G.ion(x, y, 'FSH', '#7fd6e8', 13, fsh));
    if (fb > .05) G.flow(5, 8, u => G.along([[880, 400], [900, 200], [570, 50]], u), .25, (x, y, i) => G.ion(x, y, i % 2 ? 'T' : 'Inh', i % 2 ? '#f0a040' : '#c0b0ff', 11, fb));
    if (off > .05) { G.flow(10, 10, u => G.along([[980, 20], [600, 40], [560, 50]], u), .4, (x, y) => G.ion(x, y, 'T', '#ff6060', 11, off)); G.label(700, 40, 'Outside testosterone shuts the pituitary off', 760, 300, {fs: 16, col: '#ff9090', a: off}); }
    G.readout(20, 545, 330, [['LH ' + (5 * drive * lh).toFixed(1) + '  FSH ' + (5 * drive * fsh).toFixed(1) + '  Count ' + (act > .3 ? 'normal' : off > .5 ? 'zero' : '–'), off > .5 ? '#ff6060' : '#5fe08a']], 14);
  }});

S.push({id: 'torsion', src: [['Review of how long a twisted testis survives, 2019', 'https://pubmed.ncbi.nlm.nih.gov/28953100/']], sim: SIM, lv: 'Organ', title: 'Testicular torsion: a six-hour emergency', zin: 'testis',
  kw: /torsion|twisted|acute scrotum|scrotal pain|bell.?clapper|cremaster|detorsion|orchidopexy|orchiopexy|epididymitis|ovarian torsion/i,
  steps: [
    {t: 'A testis on its cord', d: '<b>What you see:</b> the cord with artery, veins and sperm duct. The testis is held at the back.<br><b>How to test the reflex:</b> stroke the inner thigh. The testis on that side moves <b>up</b>. This is the cremasteric reflex.'},
    {t: 'It twists', d: '<b>What you see:</b> the cord is twisted one and a half times, the testis lies high and across. 2 hours since the pain began.<br><b>Who:</b> mostly boys from 12 to 18, often at <b>night</b>, and newborns.<br><b>At the bedside:</b> sudden severe pain, nausea, <b>no reflex</b> on that side. <b>Boys often say only "my belly hurts".</b> Always look at the testes too.'},
    {t: 'The clock is running', d: '<b>What you see:</b> the testis is swollen and dark, because the veins closed first.<br><b>How much time:</b> within <b>6 hours</b> more than 9 of 10 can be saved, from 7 to 12 hours about 8 of 10, from 13 to 24 hours about half, and after 2 days fewer than 1 in 10.<br><b>Common mistake:</b> waiting for an ultrasound when the picture is clear. Or calling it an infection. An infection begins slowly, often with fever and burning urine.'}],
  tx: {on: 'Untwist it and fix both sides', d: '<b>At once:</b> call urology, nothing to eat, pain relief.<br><b>Until the operation:</b> try to untwist it by hand, <b>outward like opening a book</b>. Relief shows that it worked. In 1 of 3 it is twisted the other way. Surgery is needed <b>anyway</b>.<br><b>In the operation:</b> both testes are stitched in place, because the other side has the same weakness.<br><b>After 24 hours of pain</b> still operate: about 1 in 4 is saved on the second day.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141218', '#050406');
    const tw = G.on(1), isch = G.on(2), tx = G.tx;
    const twist = tw * (1 - tx);
    // cord from top
    const cx = 480;
    for (const [k, off, w, col, lum] of [[1, -7, 6, '#7a78c8', '#2a2a70'], [2, 6, 7, '#8a80d0', '#30286a'], [0, -20, 8, '#c8444a', '#6a1018'], [4, 1, 6, '#6a68b8', '#221e60'], [3, 21, 9, '#efe4cc', '#a8987a']]) { const P = []; for (let j = 0; j <= 40; j++) { const y = 10 + j * 6.8, ph = j > 18 && j < 34 ? twist * (j - 18) / 16 * Math.PI * 3 : twist * Math.PI * 3 * (j >= 34 ? 1 : 0); P.push([cx + Math.cos(ph) * off + (k % 2 && k < 4 || k === 4 ? Math.sin(j * .9 + k) * 4 : 0), y]); } G.pipe(P, w, col, lum); }
    G.label(cx - 18, 80, 'Testicular artery', 280, 50, {fs: 16}); G.label(cx, 110, 'Pampiniform veins', 290, 120, {fs: 16}); G.label(cx + 18, 60, 'Vas deferens', 680, 50, {fs: 16});
    if (twist > .1) G.label(cx, 230, 'Cord twisted 540°', 700, 220, {fs: 16, col: '#ffb090'});
    // testis
    const sw = 1 + isch * .3 * (1 - tx * .7), col = G.mix(G.mix('#e8c0c8', '#8a3a5a', tw * .7), '#3a1a3a', isch * (1 - tx));
    ctx.save(); ctx.translate(cx, 390 - tw * 40 * (1 - tx)); ctx.rotate(twist * 1.45);
    for (const [q, c] of [[1.12, '#8a5444'], [1.08, '#c88a70'], [1, '#d8a48c'], [.96, '#a85a54'], [.9, '#e0b8b0'], [.86, '#5a2a34']]) { ctx.fillStyle = G.mix(c, '#a02838', isch * (1 - tx) * .45); ctx.beginPath(); ctx.ellipse(0, 6, 122 * sw * q, 150 * sw * q, 0, 0, G.TAU); ctx.fill(); }
    G.art('testis', 6, 4, 172 * sw, {tint: [G.mix('#a04a70', '#2a0c24', isch), Math.min(.6, (tw * .35 + isch * .5) * (1 - tx * .85))]});
    ctx.restore();
    G.label(cx - 40, 400, tw > .3 ? (isch > .3 && tx < .5 ? 'Dark, dying testis' : 'High, horizontal testis') : 'Testis', 230, 520, {fs: 16, col: isch > .3 && tx < .5 ? '#ff9090' : undefined});
    // flow in artery stops
    const af = 1 - isch * (1 - tx), vf = 1 - tw * (1 - tx);
    G.flow(Math.round(2 + af * 8), 2, u => [cx - 18, 20 + u * 260], .5, (x, y, i) => G.rbc(x, y, 5, i, '#d0202c'));
    G.flow(Math.round(1 + vf * 8), 4, u => [cx, 280 - u * 260], .4, (x, y, i) => G.rbc(x, y, 5, i, '#6a3a90'));
    // timer
    const hrs = Math.round(tw * 2 + isch * 3); const sal = hrs <= 6 ? 90 : 50;
    G.readout(760, 330, 225, [['Time since pain ' + (tw > .1 ? hrs + ' h' : '–'), hrs >= 6 ? '#ff6060' : '#ffb03a'], ['Salvage ' + (tx > .5 ? (hrs <= 6 ? '> 90%' : '~50%') : tw > .1 ? 'falling' : '–'), tx > .5 ? '#5fe08a' : '#9fb3c2'], ['Cremasteric reflex ' + (tw > .3 && tx < .5 ? 'absent' : 'present'), tw > .3 && tx < .5 ? '#ff9090' : '#9fb3c2']], 14);
    if (tx > .05) G.label(cx, 230, 'Untwisted: color returns', 700, 220, {fs: 16, col: '#9ff0b0', a: tx});
  }});

S.push({id: 'erection', src: [['American urology guideline on erections, 2018', 'https://pubmed.ncbi.nlm.nih.gov/29746858/'], ['Review of heart failure and erections, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10746762/']], sim: SIM, lv: 'Tissue', title: 'Erection, PDE5 inhibitors and why nitrates are dangerous with them', zin: 'testis',
  kw: /erect|erectile|impoten|sildenafil|tadalafil|viagra|pde5|phosphodiesterase|nitric oxide|cgmp|priapism|nitrate|corpus cavernos/i,
  steps: [
    {t: 'At rest', d: '<b>What you see:</b> the penis cut across. The two sponge bodies are empty, their muscle is tight.<br><b>Good to know:</b> the arteries here are only 1 to 2 mm wide. They clog <b>before</b> those of the heart. New erection problems can come 2 to 5 years before a heart attack. So check blood pressure, sugar and LDL.'},
    {t: 'A signal opens the arteries', d: '<b>What you see:</b> the sponges fill with blood. On the right the chain in the muscle cell: <b>nitric oxide</b>, then <b>cGMP</b>, then the muscle relaxes.<br><b>What it needs:</b> healthy nerves, open arteries and enough testosterone.<br><b>At the bedside:</b> if morning erections are normal, the body works. Then think of stress, or a problem in the relationship.'},
    {t: 'The blood is trapped', d: '<b>What you see:</b> the full sponges press the veins against the firm cover.<br><b>What ends it:</b> the enzyme <b>PDE5</b> breaks down cGMP.<br><b>What disturbs it:</b> diabetes, smoking, prostate surgery, <b>SSRIs</b>, some blood pressure drugs. Ask about it actively. Many patients stop their tablets for this reason and do not say so.'}],
  tx: {on: 'Sildenafil, and the one deadly combination', d: '<b>What changes:</b> PDE5 is blocked, so cGMP stays longer. It works only with sexual stimulation.<br><b>How to take it:</b> sildenafil 1 hour before, not after a fatty meal. Try it 6 to 8 times.<br><b>Never with nitrates:</b> the pressure can fall to 78/40. With chest pain <b>ask every patient</b>. No nitroglycerin for <b>24 hours</b> after sildenafil, <b>48</b> after tadalafil.<br><b>An erection of more than 4 hours</b> is an emergency. Sudden loss of vision or hearing: stop.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141218', '#050406');
    const no = G.on(1), occ = G.on(2), tx = G.tx;
    const fill = Math.min(1, no * .7 + occ * .3 + tx * .2 * no);
    // cross-section
    const cx = 330, cy = 300;
    const el = (X, Y, a, b, f, s, w = 2) => { ctx.beginPath(); ctx.ellipse(X, Y, a, b, 0, 0, G.TAU); ctx.fillStyle = f; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.stroke(); } };
    el(cx, cy, 246, 206, '#c08a74', '#e8b8a0', 5); el(cx, cy, 230, 190, '#d8a090'); el(cx, cy + 2, 218, 178, '#e8c4b0', '#f4e4d4', 4); for (let i = 0; i < 90; i++) { const a = i / 90 * G.TAU; ctx.strokeStyle = 'rgba(170,100,90,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 224, cy + Math.sin(a) * 184, 5, a, a + 2); ctx.stroke(); }
    for (const sx of [-1, 1]) { const ex = cx + sx * 96, ey = cy - 30, r = 88 + fill * 14; el(ex, ey, r + 12, r + 8, '#f2ead8', '#b8a488', 2); ctx.setLineDash([12, 4]); ctx.strokeStyle = 'rgba(150,130,100,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, ey, r + 6, r + 2, 0, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]); el(ex, ey, r, r - 4, '#c06a6e'); ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, r, r - 4, 0, 0, G.TAU); ctx.clip();
      for (let i = 0; i < 46; i++) { const a = i * 2.4, q = Math.sqrt((i + .6) / 46) * r, px = ex + Math.cos(a) * q, py = ey + Math.sin(a) * q, s = (6.5 + fill * 8) * (.8 + G.hash(i * 3 + sx) * .4); if (q < 17) continue; ctx.fillStyle = '#e89a96'; G.blobPath(px, py, s + 2.5, s * .85 + 2.5, i, .16); ctx.fill(); ctx.fillStyle = G.mix('#3a0c14', '#8a0c18', fill); G.blobPath(px, py, s, s * .85, i, .16); ctx.fill(); if (fill > .3) for (let k = 0; k < 3; k++) G.rbc(px + Math.cos(k * 2.1 + i + G.t * .4) * s * .5, py + Math.sin(k * 2.1 + i + G.t * .4) * s * .42, 4.2, i + k); } ctx.restore(); G.artery(ex, ey, 15 + no * 5, .55 - no * .5); }
    el(cx, cy + 116, 66, 50, '#e8d4c0', '#b8a488', 2); el(cx, cy + 116, 60, 44, '#c87a80'); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .4 + .55 * Math.sqrt((i + 1) / 26); ctx.fillStyle = G.mix('#4a1020', '#8a1420', fill * .6); G.blobPath(cx + Math.cos(a) * 56 * q, cy + 116 + Math.sin(a) * 40 * q, 6, 4.6, i, .16); ctx.fill(); } el(cx, cy + 116, 26, 13, '#f0b8b0', '#8a3a48'); ctx.fillStyle = '#3a0c18'; ctx.beginPath(); ctx.ellipse(cx, cy + 116, 19, 4, 0, 0, G.TAU); ctx.fill(); G.label(cx + 8, cy + 117, 'Urethra', cx + 190, 560, {fs: 16});
    el(cx, cy - 158, 15, 10 - occ * 5, '#4a4aa8', '#b8b0f0', 3); for (const m of [-1, 1]) { G.artery(cx + m * 34, cy - 154, 8, .1); el(cx + m * 52, cy - 148, 6, 6, '#f2e0a0', '#8a6a30', 2); }
    G.label(cx - 95, cy - 30, fill > .4 ? 'Blood-filled spaces' : 'Corpus cavernosum', 140, 40, {fs: 16}); G.label(cx + 95 + 95, cy - 30, 'Tunica albuginea', 640, 60, {fs: 16});
    // veins on surface
    for (const a of [-.6, -2.5]) { const vx = cx + Math.cos(a) * 205, vy = cy + Math.sin(a) * 170; ctx.fillStyle = '#7a78c8'; ctx.beginPath(); ctx.ellipse(vx, vy, 19, 14 - occ * 9, a, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#26226a'; ctx.beginPath(); ctx.ellipse(vx, vy, 14, Math.max(1.5, 10 - occ * 8.5), a, 0, G.TAU); ctx.fill(); }
    if (occ > .3) G.label(cx + Math.cos(-.6) * 205, cy + Math.sin(-.6) * 170, 'Veins squeezed shut', 640, 130, {fs: 16});
    if (no > .05) G.flow(Math.round(4 + fill * 10), 2, (u, i) => [cx + (i % 2 ? 95 : -95) + Math.cos(i) * u * 70, cy - 30 + Math.sin(i) * u * 70], .4, (x, y, i) => G.rbc(x, y, 5, i));
    // signalling inset
    ctx.fillStyle = 'rgba(8,12,18,.94)'; ctx.fillRect(620, 200, 360, 280); ctx.strokeStyle = '#3a5566'; ctx.strokeRect(620, 200, 360, 280); G.text(800, 220, 'SMOOTH MUSCLE CELL', {fs: 16, col: '#9fb3c2'});
    const step = (y, t, c, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(20,30,40,.9)'; ctx.fillRect(650, y, 300, 30); ctx.strokeStyle = c; ctx.strokeRect(650, y, 300, 30); G.text(800, y + 15, t, {fs: 16, col: c}); ctx.restore(); };
    step(240, 'Nitric oxide', '#7fd6e8', .3 + no * .7); step(290, 'Guanylate cyclase → cGMP ↑', '#7fd6e8', .3 + no * .7); step(340, 'Calcium ↓ → muscle relaxes', '#5fe08a', .3 + no * .7);
    step(400, tx > .3 ? 'PDE5 blocked: cGMP lasts' : 'PDE5 breaks cGMP down', tx > .3 ? '#5fe08a' : '#ffb040', .3 + occ * .7);
    if (tx > .3) { G.channel(940, 415, {col: '#5fe08a', open: 0, x: true, w: 20, h: 22}); }
    G.readout(620, 500, 360, [['With a nitrate too: BP 78/40  ✕ do not combine', tx > .3 ? '#ff6060' : '#4a5a66']], 14);
  }});

S.push({id: 'pcos', src: [['International guideline on PCOS, 2023', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10505534/']], sim: SIM, lv: 'Organ', title: 'Polycystic ovary syndrome: insulin, LH and stalled follicles', zout: 'cycle',
  kw: /pcos|polycystic|hirsut|anovulat|oligomenorr|irregular period|androgen|insulin resistance|metformin|letrozole|clomiphene|acne/i,
  steps: [
    {t: 'A normal month', d: '<b>What you see:</b> an ovary in which one large follicle ripens. The pituitary sends LH and FSH in balance.<br><b>Good to know:</b> in the first years after the first period irregular cycles are normal. So be careful with this diagnosis in teenagers.'},
    {t: 'Too much LH and insulin', d: '<b>What you see:</b> much LH, and green <b>insulin</b> from the pancreas. The ovary makes too much testosterone (orange).<br><b>What the patient has:</b> acne, hair on chin and belly, thinning hair on the head.<br><b>At the bedside:</b> a <b>deep voice</b> or very fast growth of hair within months is <b>not</b> PCOS. Look for a tumor.'},
    {t: 'The follicles stop halfway', d: '<b>What you see:</b> many small follicles in a ring, none ripens. No egg is released.<br><b>How to diagnose it:</b> 2 of 3: irregular periods, too much male hormone, many follicles on ultrasound (or a high AMH in adults). First rule out pregnancy, thyroid and prolactin.<br><b>The hidden danger:</b> no period for <b>3 months</b> makes the lining too thick, and the risk of cancer of the uterus rises.'}],
  tx: {on: 'Treat what matters to her', d: '<b>For regular bleeding, acne and hair:</b> the <b>pill</b>, after 6 months also spironolactone (only with birth control).<br><b>For a pregnancy:</b> <b>letrozole</b> works best.<br><b>For the metabolism:</b> 5 to 10% less weight brings back ovulation in many. <b>Metformin</b> helps against insulin resistance.<br><b>Check:</b> sugar test every 1 to 3 years, blood pressure, lipids, sleep apnea, and <b>mood</b>: depression is common.<br><b>Good to know:</b> without periods she can still get pregnant.', at: 1},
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
    G.label(cx + 200, cy, stall > .3 && tx < .5 ? 'Ring of small follicles' : 'Dominant follicle', 800, 560, {fs: 16});
    if (drv > .3) G.label(cx + 150, cy - 90, 'Makes too much testosterone', 800, 470, {fs: 16, col: '#ffb090', a: drv * fix});
    // hormones top
    G.pitu(500, 52, 30); G.text(560, 40, 'Pituitary', {fs: 16, col: '#ffd8e4', al: 'left'});
    G.flow(Math.round(3 + drv * 10 * fix), 2, u => G.along([[470, 70], [420, 120], [380, 150]], u), .3 + drv * .3 * fix, (x, y) => G.ion(x, y, 'LH', '#e8c04a', 12));
    G.flow(4, 4, u => G.along([[530, 70], [560, 120], [520, 160]], u), .25, (x, y) => G.ion(x, y, 'FSH', '#7fd6e8', 13));
    // pancreas/insulin
    G.art('pancreas', 860, 130, 220); G.text(860, 50, 'Pancreas', {fs: 16, col: '#ffe0c0'});
    if (drv > .05) G.flow(Math.round(8 * drv * fix), 6, u => G.along([[820, 160], [700, 240], [600, 300]], u), .3, (x, y) => G.ion(x, y, 'Ins', '#40e0a0', 12, drv));
    if (drv > .05) G.flow(Math.round(10 * drv * fix), 8, u => G.along([[560, 330], [720, 360], [900, 300]], u), .25, (x, y) => G.ion(x, y, 'T', '#f0a040', 11, drv));
    if (drv > .3) G.text(900, 270, 'Acne, hirsutism', {fs: 16, col: '#ffb090', a: drv * fix});
    if (tx > .05) G.swarm(6, 12, 640, 180, 200, 60, (x, y, i) => G.ion(x, y, i % 2 ? 'Met' : 'Letz', '#5fe08a', 13, tx));
    G.readout(20, 20, 240, [['LH:FSH ' + (1 + drv * 1.8 * fix).toFixed(1) + ':1', drv * fix > .4 ? '#ffb03a' : '#5fe08a'], ['Ovulation ' + (stall * fix > .4 ? 'none' : 'yes'), stall * fix > .4 ? '#ff6060' : '#5fe08a']], 15);
  }});
})();
