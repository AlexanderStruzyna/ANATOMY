// Reproductive close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// hormone curves over a 28-day cycle (relative 0..1), shapes follow standard reference curves
const FSH = d => .35 + .25 * Math.exp(-(((d - 3) / 3) ** 2)) + .45 * Math.exp(-(((d - 14) / 1) ** 2)) - .15 * Math.exp(-(((d - 21) / 4) ** 2));
const LH = d => .2 + .8 * Math.exp(-(((d - 13.5) / .9) ** 2)) - .05 * Math.exp(-(((d - 21) / 4) ** 2));
const E2 = d => .15 + .75 * Math.exp(-(((d - 12.5) / 2) ** 2)) + .35 * Math.exp(-(((d - 21) / 3) ** 2));
const P4 = d => .05 + .9 * Math.exp(-(((d - 21) / 3.2) ** 2));
S.push({id: 'cycle', sim: 'reproductive', lv: 'Organ', title: 'The menstrual cycle: ovary, hormones and lining', zin: 'fert',
  kw: /menstru|cycle|ovulat|follic|corpus luteum|lh surge|fsh|estrogen|oestrogen|progesterone|endometri|period|amenorr|pcos|contracept/i,
  steps: [
    {t: 'Days 1–5: menses', d: 'Progesterone and oestrogen have fallen at the end of the last cycle, so the functional layer of the <b>endometrium</b> breaks down and is shed. FSH rises and recruits a group of follicles.'},
    {t: 'Days 6–13: follicular phase', d: 'One <b>dominant follicle</b> grows (to ~20 mm) and its granulosa cells make rising <b>oestradiol</b>. Oestradiol rebuilds the endometrium (proliferative phase) and makes cervical mucus thin and stretchy. The follicular phase is the part that varies in length.'},
    {t: 'Day ~14: LH surge and ovulation', d: 'When oestradiol stays high for ~2 days it flips to <b>positive feedback</b>: the pituitary releases an <b>LH surge</b>, and ovulation follows about <b>24–36 hours</b> after the surge starts. The egg is caught by the tube\'s fimbriae.'},
    {t: 'Days 15–28: luteal phase', d: 'The empty follicle becomes the <b>corpus luteum</b> and makes progesterone (plus oestradiol). Progesterone turns the lining secretory, ready for implantation, and raises body temperature ~0.5–0.9 °F (0.3–0.5 °C). The luteal phase is fairly fixed at about <b>14 days</b>.'},
    {t: 'No pregnancy: back to day 1', d: 'Without hCG from an embryo, the corpus luteum regresses after ~10–14 days (to the corpus albicans). Progesterone falls, spiral arteries constrict, the lining is shed and the cycle restarts. If an embryo implants, its <b>hCG</b> keeps the corpus luteum alive until the placenta takes over at ~8–10 weeks.'}],
  tx: {on: 'Combined pill', d: 'Combined oral contraceptives give steady oestrogen and progestin. Constant negative feedback keeps FSH low (no dominant follicle) and prevents the LH surge (no ovulation); the progestin also thickens cervical mucus and thins the lining. The monthly bleed on the pill-free days is a withdrawal bleed, not a true period.', at: 0},
  draw(G) { const {ctx} = G; G.bg('#1a1218', '#060407');
    const pill = G.tx, dayT = [3, 10, 14, 21, 27.5][G.step] + Math.sin(G.t * .6) * .8, d = Math.max(1, Math.min(28, dayT));
    // hormone chart
    const cx0 = 40, cw = 560, cy0 = 330, ch = 220;
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(cx0 - 10, cy0 - ch - 30, cw + 20, ch + 60);
    const f = (fn) => u => { const dd = 1 + u * 27; return pill ? G.lerp(fn(dd), fn === E2 ? .3 : fn === P4 ? .25 : .25, pill) : fn(dd); };
    G.wave(cx0, cy0, cw, ch, f(FSH), '#60c0ff', 2.5); G.wave(cx0, cy0, cw, ch, f(LH), '#ffd040', 2.5); G.wave(cx0, cy0, cw, ch, f(E2), '#ff70b0', 2.5); G.wave(cx0, cy0, cw, ch, f(P4), '#7af0a0', 2.5);
    const mx = cx0 + (d - 1) / 27 * cw; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, cy0 - ch - 10); ctx.lineTo(mx, cy0 + 4); ctx.stroke();
    G.text(mx, cy0 + 18, 'Day ' + Math.round(d), {fs: 13});
    [['FSH', '#60c0ff'], ['LH', '#ffd040'], ['Oestradiol', '#ff70b0'], ['Progesterone', '#7af0a0']].forEach(([n, c], i) => G.text(cx0 + 10 + i * 120, cy0 - ch - 15, n, {fs: 13, col: c, al: 'left'}));
    // ovary
    const ox = 790, oy = 150; ctx.fillStyle = '#e8b8c0'; ctx.beginPath(); ctx.ellipse(ox, oy, 170, 110, 0, 0, G.TAU); ctx.fill(); G.label(ox - 140, oy, 'Ovary', 640, 40, {fs: 13});
    for (let i = 0; i < 6; i++) G.cell(ox - 110 + (i % 3) * 40, oy - 50 + Math.floor(i / 3) * 90, 12, 12, {fill: '#fff0f0', edge: '#c08080', nr: .4, seed: i});
    if (!pill || pill < .5) {
      const gr = d < 14 ? G.clamp((d - 5) / 8) : 0, cl = d >= 14.5 ? G.clamp(1 - Math.max(0, d - 25) / 3) : 0;
      if (d < 14.5) { const r = 20 + gr * 55; ctx.fillStyle = '#f8e0b0'; ctx.beginPath(); ctx.arc(ox + 50, oy, r, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#f0f0ff'; ctx.beginPath(); ctx.arc(ox + 50, oy, r * .7, 0, G.TAU); ctx.fill(); G.dot(ox + 50 + r * .4, oy, 8, '#ffe0e0'); G.label(ox + 50, oy - r, gr > .5 ? 'Dominant follicle' : 'Growing follicles', 900, 290, {fs: 13}); }
      if (G.step === 2) { const u = (G.t * .35) % 1; G.dot(ox + 120 + u * 100, oy - 40 - u * 60, 9, '#ffe0e0', 10); G.label(ox + 130, oy - 60, 'Egg released (ovulation)', 820, 20, {fs: 13, col: '#ffe090'}); }
      if (cl > .05) { ctx.fillStyle = G.rgba(G.mix('#f0d040', '#f0f0e0', d > 25 ? .8 : 0), cl); ctx.beginPath(); ctx.arc(ox + 50, oy, 55, 0, G.TAU); ctx.fill(); G.label(ox + 50, oy, d > 25 ? 'Corpus luteum regressing' : 'Corpus luteum', 900, 290, {fs: 13}); }
    } else G.label(ox, oy, 'No dominant follicle, no ovulation', 820, 290, {fs: 13, col: '#7af0a0'});
    // endometrium
    const ey = 470, thick = pill ? G.lerp(d < 5 ? 10 : 20 + G.clamp((d - 5) / 9) * 50 + (d > 14 ? 20 : 0) - (d > 26 ? 60 : 0), 25, pill) : d < 5 ? 10 + (5 - d) * 4 : 20 + G.clamp((d - 5) / 9) * 50 + (d > 14 ? 20 : 0) - (d > 26 ? 60 : 0);
    ctx.fillStyle = '#c05060'; ctx.fillRect(640, ey + 60, 340, 50); G.label(800, ey + 85, 'Myometrium', 800, 590, {fs: 12});
    const th = Math.max(8, thick); ctx.fillStyle = d > 14 && !pill ? '#e890a8' : '#f0a8b8'; ctx.fillRect(640, ey + 60 - th, 340, th);
    if (d > 14 && pill < .5) { ctx.strokeStyle = '#c02040'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = 660 + i * 48; ctx.beginPath(); for (let k = 0; k <= 10; k++) ctx.lineTo(x + Math.sin(k * 1.4) * 6, ey + 60 - k / 10 * th * .9); ctx.stroke(); } }
    if (d < 5 || d > 27) G.flow(10, 3, u => [650 + hash(u * 30) * 320, ey + 60 - th - u * 60], .4, (x, y) => G.rbc(x, y, 7, 0, '#a01020', .8));
    G.label(810, ey + 60 - th, d < 5.5 ? 'Lining shedding (menses)' : d > 14 && pill < .5 ? 'Secretory lining + spiral arteries' : 'Lining rebuilding (proliferative)', 810, 400, {fs: 13});
  }});
S.push({id: 'fert', sim: 'reproductive', lv: 'Cell', title: 'Fertilisation and implantation', zout: 'cycle', zin: null,
  kw: /fertili|implant|embryo|blastocyst|zygote|hcg|ectopic|ivf|conception|early pregnancy/i,
  steps: [
    {t: 'Egg in the tube', d: 'After ovulation the egg (secondary oocyte, arrested in metaphase II) is swept into the <b>ampulla</b> of the fallopian tube by cilia and muscle. It can be fertilised for about 12–24 hours; sperm survive up to ~5 days in the tract.'},
    {t: 'Fertilisation', d: 'One capacitated sperm binds the <b>zona pellucida</b>, releases acrosome enzymes and fuses with the egg. The zona hardens to block other sperm, the egg finishes meiosis II and the two nuclei combine: a <b>zygote</b>.'},
    {t: 'Cleavage down the tube', d: 'The zygote divides as it travels: 2 cells, 4, a <b>morula</b> (~day 3–4), then a <b>blastocyst</b> (~day 5) with an inner cell mass (the future embryo) and trophoblast (the future placenta).'},
    {t: 'Implantation (days 6–10)', d: 'The blastocyst hatches from the zona and burrows into the secretory endometrium. Trophoblast (syncytiotrophoblast) makes <b>hCG</b>, which keeps the corpus luteum making progesterone. hCG is detectable in blood ~8–10 days after ovulation. If the blastocyst implants in the tube instead, it is an <b>ectopic pregnancy</b>.'}],
  draw(G) { const {ctx} = G; G.bg('#1a1218', '#060407');
    // tube outline
    ctx.fillStyle = '#c87888'; ctx.beginPath(); ctx.moveTo(0, 140); ctx.bezierCurveTo(300, 100, 600, 250, 1000, 260); ctx.lineTo(1000, 420); ctx.bezierCurveTo(600, 410, 300, 300, 0, 380); ctx.fill();
    ctx.fillStyle = '#2a1820'; ctx.beginPath(); ctx.moveTo(0, 170); ctx.bezierCurveTo(300, 130, 600, 280, 1000, 290); ctx.lineTo(1000, 390); ctx.bezierCurveTo(600, 380, 300, 270, 0, 350); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,240,.5)'; ctx.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const u = i / 60, x = u * 1000, y = 170 + (u < .3 ? -u * 130 : u < .6 ? -40 + (u - .3) * 400 : 80 + (u - .6) * 50); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(G.t * 9 + i) * 4 + 4, y + 9); ctx.stroke(); }
    G.text(70, 120, 'Ampulla of the tube', {fs: 13, col: '#9fb3c2', al: 'left'}); G.text(950, 450, 'Uterus →', {fs: 13, col: '#9fb3c2', al: 'right'});
    const st = G.step, prog = [.18, .2, .55, .86][st] + Math.sin(G.t * .5) * .01, x = prog * 1000, y = st === 3 ? 400 : 260 - (prog < .3 ? prog * 60 : -20 + (prog - .3) * 170);
    if (st === 3) { ctx.fillStyle = '#e890a8'; ctx.fillRect(640, 430, 360, 170); ctx.strokeStyle = '#c02040'; ctx.lineWidth = 3; for (let i = 0; i < 7; i++) { ctx.beginPath(); for (let k = 0; k <= 10; k++) ctx.lineTo(660 + i * 50 + Math.sin(k * 1.4) * 6, 600 - k * 15); ctx.stroke(); } G.label(940, 520, 'Secretory endometrium', 900, 580, {fs: 13}); }
    // egg / embryo
    const zr = 46; ctx.strokeStyle = 'rgba(240,240,255,.8)'; ctx.lineWidth = 7; if (st < 3) { ctx.beginPath(); ctx.arc(x, y, zr + 8, 0, G.TAU); ctx.stroke(); }
    if (st <= 1) { G.cell(x, y, zr, zr, {fill: '#f8e0e8', edge: '#c090a0', nr: st === 1 ? .2 : .3, seed: 1}); if (st === 1) G.dot(x + 12, y + 5, 9, '#7a5aa0'); }
    else if (st === 2) { const n = 2 + Math.floor((G.t * .6) % 4) * 4; for (let i = 0; i < Math.min(16, n); i++) { const a = i / Math.min(16, n) * G.TAU; G.cell(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 18, 18, {fill: '#f8e0e8', edge: '#c090a0', nr: .35, seed: i}); } }
    else { G.cell(x, y, zr, zr, {fill: '#203040', edge: '#e0b0c0', nuc: false, lw: 8, seed: 2}); G.cell(x - 18, y - 14, 18, 14, {fill: '#f0c0d0', edge: '#c090a0', nr: .4}); G.label(x - 18, y - 14, 'Inner cell mass', 480, 500, {fs: 13}); G.label(x + zr, y, 'Trophoblast → placenta (makes hCG)', 700, 200, {fs: 13});
      G.swarm(10, 3, x - 100, y - 100, 200, 200, (px, py) => G.ion(px, py, 'hCG', '#7af0a0', 14, .9)); }
    if (st <= 1) { G.flow(12, 3, (u, i) => [x - 300 + u * 260 + (st === 1 && i === 0 ? 0 : 0), y + ((i * 31) % 120 - 60) * (1 - u)], .3, (px, py, i, u) => { if (st === 1 && i === 0 && u > .7) return; ctx.strokeStyle = '#e8f0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 24, py + Math.sin(G.t * 20 + i) * 5); ctx.stroke(); G.dot(px, py, 5, '#e8f0ff'); }); }
    G.label(x, y - zr - 8, ['Egg (oocyte) in its zona', 'Zygote: one sperm got in', 'Morula → blastocyst', 'Blastocyst implanting'][st], x, 70, {fs: 13});
    
    const day = ['Day 0', 'Day 0–1', 'Days 2–5', 'Days 6–10'][st]; ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 520, 160, 60); G.text(100, 550, day + ' after ovulation', {fs: 13});
  }});
S.push({id: 'placenta', sim: 'reproductive', lv: 'Tissue', title: 'Placenta: how mother and baby exchange', zout: 'aortocaval',
  kw: /placent|villi|fetal|foetal|umbilical cord|abruption|previa|praevia|preeclamp|pre-eclamp|iugr|fgr|magnesium|gestational diabet|hba|fetal hemoglobin/i,
  steps: [
    {t: 'Two circulations, never mixing', d: 'Maternal <b>spiral arteries</b> spray blood into the intervillous space. Fetal capillaries run inside <b>chorionic villi</b> that float in that pool. The two bloods are separated by a thin layer of trophoblast (syncytiotrophoblast) and endothelium.'},
    {t: 'Oxygen and glucose to the baby', d: 'O₂ diffuses into fetal blood, helped by <b>fetal haemoglobin</b> (HbF), which grips oxygen more tightly than adult Hb. Glucose crosses by facilitated diffusion (GLUT1), so maternal hyperglycaemia makes the fetus hyperglycaemic and hyperinsulinaemic (macrosomia, neonatal hypoglycaemia).'},
    {t: 'CO₂ and waste to the mother', d: 'CO₂ and urea move back down their gradients; maternal pregnancy hyperventilation keeps her PaCO₂ low (~30 mmHg) to make this easier. IgG antibodies are actively carried across (passive immunity, but also anti-D in Rh disease).'},
    {t: 'Pre-eclampsia: shallow spiral arteries', d: 'Normally trophoblast remodels spiral arteries into wide, low-resistance channels. In <b>pre-eclampsia</b> this remodeling is shallow, so arteries stay narrow, the placenta is under-perfused and releases anti-angiogenic factors (sFlt-1) that injure maternal endothelium everywhere: hypertension, proteinuria, low platelets, liver and brain involvement. The fetus may grow poorly.'}],
  tx: {on: 'Magnesium + BP control + delivery', d: 'Magnesium sulfate prevents eclamptic seizures (watch reflexes, breathing and urine output; antidote calcium gluconate). Labetalol, hydralazine or nifedipine bring severe BP (≥160/110) down. Delivering the placenta is the only cure; aspirin from early pregnancy lowers the risk in high-risk women.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const o2 = G.on(1), co2 = G.on(2), pe = G.on(3) * (1 - G.tx * .5);
    ctx.fillStyle = '#5a1420'; ctx.fillRect(0, 0, 1000, 600); ctx.fillStyle = '#c05060'; ctx.fillRect(0, 520, 1000, 80); G.text(500, 575, 'Uterine wall (decidua)', {fs: 13});
    // spiral arteries
    for (const sx of [250, 700]) { const w = 34 * (1 - pe * .65); ctx.strokeStyle = '#d02a30'; ctx.lineWidth = w; ctx.beginPath(); for (let k = 0; k <= 20; k++) ctx.lineTo(sx + Math.sin(k * .9) * 18, 600 - k * 5); ctx.stroke();
      G.flow(10, sx, (u, i) => [sx + Math.cos(i) * u * 140, 500 - u * 180 + Math.sin(i * 2) * u * 40], .4 * (1 - pe * .6), (x, y, i) => G.rbc(x, y, 9, i, '#d02a30')); }
    G.label(250, 540, pe > .3 ? 'Narrow, unremodeled spiral artery' : 'Spiral artery (wide, low resistance)', 250, 470, {fs: 13, col: pe > .3 ? '#ffb0a0' : undefined});
    // villi tree from top
    ctx.fillStyle = '#e8a8b8'; ctx.fillRect(0, 0, 1000, 60); G.text(500, 30, 'Chorionic plate (baby side) → umbilical cord', {fs: 13, col: '#3a1018'});
    const villus = (x, y, l, a, d) => { if (d > 3) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; ctx.strokeStyle = '#f0b8c8'; ctx.lineWidth = 26 - d * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#a02040'; ctx.lineWidth = Math.max(2, 8 - d * 2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); villus(x2, y2, l * .72, a - .5, d + 1); villus(x2, y2, l * .72, a + .5, d + 1); };
    for (const vx of [200, 500, 800]) villus(vx, 60, 120, Math.PI / 2 + Math.sin(G.t * .4 + vx) * .04, 0);
    G.label(500, 180, 'Chorionic villus with fetal capillaries', 760, 110, {fs: 13});
    if (o2 > .05) G.flow(16, 5, (u, i) => { const vx = [200, 500, 800][i % 3]; return [vx + (hash(i) - .5) * 220 * (1 - u), 330 - u * 150]; }, .45, (x, y, i) => G.ion(x, y, i % 3 ? 'O₂' : 'Glc', i % 3 ? '#6ad0ff' : '#ffe060', 9, o2 * (1 - pe * .55)));
    if (co2 > .05) G.flow(10, 9, (u, i) => { const vx = [200, 500, 800][i % 3]; return [vx + (hash(i + 3) - .5) * 200 * u, 180 + u * 160]; }, .4, (x, y) => G.ion(x, y, 'CO₂', '#c0c0c0', 10, co2));
    if (pe > .05) { G.swarm(10, 11, 300, 380, 400, 80, (x, y) => G.ion(x, y, 'sFlt', '#ff8060', 13, pe)); G.label(500, 400, 'Anti-angiogenic factors → mother\'s endothelium', 520, 330, {fs: 13, col: '#ffb090', a: pe}); }
    if (G.tx > .05) G.swarm(6, 13, 40, 440, 160, 60, (x, y) => G.ion(x, y, 'Mg', '#7af0a0', 11, G.tx));
    const bp = pe > .3 ? Math.round(166 - G.tx * 26) + '/' + Math.round(112 - G.tx * 16) : '112/70';
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(770, 430, 215, 80); G.text(785, 458, 'Maternal BP ' + bp, {al: 'left', fs: 16, col: pe > .3 ? '#ff6060' : '#5fe08a'}); G.text(785, 488, 'Fetal SpO₂ ~' + Math.round(70 - pe * 15) + '% (normal for HbF)', {al: 'left', fs: 12});
  }});
S.push({id: 'aortocaval', sim: 'reproductive', lv: 'Organ', title: 'Cutaway: the pregnant uterus pressing on the IVC and aorta', zin: 'placenta',
  kw: /aortocaval|supine|ivc|vena cava|aorta|pregnan|third trimester|uterine displacement|left lateral|maternal cardiac arrest|perimortem|hypotension|blood volume|cardiac output/i,
  steps: [
    {t: 'Pregnancy changes the circulation', d: 'By the third trimester, plasma volume rises ~40–50% and red cell mass ~20–30% (so Hb falls: <b>dilutional anaemia</b>). Cardiac output rises <b>30–50%</b> (higher heart rate and stroke volume), and systemic vascular resistance falls, so BP dips in the 2nd trimester. The uterus receives ~500–700 mL/min at term.'},
    {t: 'Lying on her back', d: 'From about <b>20 weeks</b> the uterus is big enough that, when she lies supine, it presses on the <b>inferior vena cava</b> (and, less, the aorta) against the spine. Venous return from the legs and pelvis drops sharply.'},
    {t: 'Supine hypotension', d: 'Less venous return → lower preload → stroke volume and cardiac output fall (up to ~25–30%). She may feel faint, sweaty and nauseated with low BP; blood is diverted through paravertebral (azygos) veins. Aortic compression also lowers uterine artery flow, so the fetal heart rate can drop.'},
    {t: 'Why it matters in arrest and surgery', d: 'In maternal cardiac arrest the uterus makes CPR much less effective. Manual left uterine displacement is used during CPR, and if there is no return of circulation by about 4 minutes, a resuscitative hysterotomy (delivery within ~5 minutes) relieves compression and helps the mother.'}],
  tx: {on: 'Left lateral tilt / uterine displacement', d: 'Turning her onto her left side (or a wedge under the right hip, ~15–30°), or pushing the uterus up and left by hand, lifts it off the IVC. Venous return, cardiac output and BP recover within minutes, and uterine blood flow improves. In CPR use manual displacement rather than tilt so compressions stay effective.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#16101a', '#050406');
    const sup = G.on(1) * (1 - G.tx), hyp = G.on(2) * (1 - G.tx), tilt = G.tx * G.on(1);
    // transverse section: spine at bottom
    const cx = 420, cy = 300;
        ctx.fillStyle = '#e8b8a0'; ctx.beginPath(); ctx.ellipse(cx, cy, 330, 250, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#f0c8b0'; ctx.beginPath(); ctx.ellipse(cx, cy, 310, 230, 0, 0, G.TAU); ctx.fill();
    // spine
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.ellipse(cx, cy + 180, 60, 40, 0, 0, G.TAU); ctx.fill(); ctx.fillRect(cx - 10, cy + 210, 20, 30); G.label(cx, cy + 180, 'Vertebra', cx, 590, {fs: 12});
    // uterus position: supine presses back; tilt moves left (image right since patient's left is image right in a standard caudal view)
    const ux = cx + tilt * 70, uy = cy - 20 + sup * 30 - tilt * 25;
    ctx.fillStyle = '#c86070'; ctx.beginPath(); ctx.ellipse(ux, uy, 250, 170 + sup * 10, 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#3a1830'; ctx.beginPath(); ctx.ellipse(ux, uy, 200, 125, 0, 0, G.TAU); ctx.fill();
    // fetus hint
    ctx.fillStyle = '#f0c0b0'; ctx.beginPath(); ctx.arc(ux - 60, uy - 10, 55, 0, G.TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(ux + 50, uy + 10, 85, 60, .2, 0, G.TAU); ctx.fill();
    G.label(ux + 150, uy - 60, 'Uterus at term', 860, 60, {fs: 13});
    // IVC (patient right = image left) and aorta (patient left = image right) in front of spine
    const comp = sup * .85, ivcX = cx - 55, aoX = cx + 45, vy = cy + 135;
    ctx.fillStyle = '#4050b0'; ctx.beginPath(); ctx.ellipse(ivcX, vy, 30, Math.max(3, 24 * (1 - comp)), 0, 0, G.TAU); ctx.fill();
    ctx.fillStyle = '#d02a30'; ctx.beginPath(); ctx.ellipse(aoX, vy, 20, 20 * (1 - comp * .25), 0, 0, G.TAU); ctx.fill();
    G.label(ivcX, vy, comp > .4 ? 'IVC squashed flat' : 'Inferior vena cava', 120, 470, {fs: 13, col: comp > .4 ? '#a0b0ff' : undefined}); G.label(aoX, vy, 'Aorta', 720, 470, {fs: 13});
    if (sup > .05) G.arrow(ux, uy + 140, ux - 20, vy - 30, '#ff8060', 5, sup);
    if (tilt > .05) { G.arrow(cx - 40, cy - 40, cx + 60, cy - 70, '#7af0a0', 6, tilt); G.label(cx + 60, cy - 70, 'Uterus moved up and to her left', 200, 40, {fs: 13, col: '#7af0a0', a: tilt}); }
    // venous return particles
    G.flow(Math.round(8 * (1 - comp * .8)) + 1, 3, (u, i) => [ivcX - 18 + (i % 4) * 12, vy - 12 + (i % 3) * 12], .8, (x, y, i, u) => G.dot(x, y, 4, '#b0a0ff', 4, Math.sin(u * Math.PI)));
    G.text(ivcX, vy + 40, comp > .4 ? 'venous return ↓' : 'venous return', {fs: 11, col: '#b0b8ff'});
    const co = (6.5 * (1 - hyp * .28)).toFixed(1), sbp = Math.round(112 - hyp * 30), fhr = Math.round(140 - hyp * 35);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(770, 150, 215, 140);
    G.text(785, 178, 'Cardiac output ' + co + ' L/min', {al: 'left', fs: 15, col: hyp > .3 ? '#ffb03a' : '#5fe08a'}); G.text(785, 208, 'BP ' + sbp + '/' + Math.round(sbp * .58), {al: 'left', fs: 17, col: sbp < 90 ? '#ff6060' : '#5fe08a'});
    G.text(785, 238, 'Fetal HR ' + fhr, {al: 'left', fs: 17, col: fhr < 110 ? '#ff6060' : '#5fe08a'}); G.text(785, 268, G.step === 0 ? 'Blood volume +45%' : tilt > .5 ? 'Left tilt' : 'Supine', {al: 'left', fs: 13, col: '#9fb3c2'});
  }});
S.push({id: 'oxytocin', sim: 'reproductive', lv: 'Cell', title: 'Labour: oxytocin and the uterine muscle cell', zout: 'aortocaval',
  kw: /labou?r|oxytocin|pitocin|contraction|tocoly|nifedipine|terbutaline|postpartum|pph|atony|hemorrhage|haemorrhage|carboprost|methylergon|misoprostol|txa|tranexamic/i,
  steps: [
    {t: 'Myometrial cell', d: 'The uterus is smooth muscle. Late in pregnancy oxytocin receptors increase up to ~100-fold and gap junctions link cells so contractions spread as one wave.'},
    {t: 'Oxytocin binds', d: 'Oxytocin (from the posterior pituitary, or IV) binds its receptor (Gq) → IP₃ releases calcium from stores and calcium enters through channels. Prostaglandins add to the effect.'},
    {t: 'Calcium contracts the cell', d: 'Calcium binds <b>calmodulin</b>, which activates myosin light-chain kinase; myosin pulls actin and the cell shortens. Stretch of the cervix sends signals back to release more oxytocin (the Ferguson reflex, a positive feedback loop).'},
    {t: 'After delivery: the "living ligature"', d: 'Once the placenta separates, the contracted uterine muscle fibres squeeze the spiral arteries shut. If the uterus stays soft (<b>atony</b>, the commonest cause of postpartum haemorrhage) the vessels keep bleeding.'}],
  tx: {on: 'Uterotonics for atony', d: 'Fundal massage plus oxytocin first, then methylergonovine (avoid in hypertension), carboprost (avoid in asthma) or misoprostol. Tranexamic acid within 3 hours reduces death from bleeding. For preterm labour the opposite is used: nifedipine or indomethacin to relax the muscle (tocolysis).', at: 3},
  draw(G) { const {ctx} = G; G.bg('#1a1014', '#060405');
    const ox = G.on(1), con = G.on(2) * (.5 + .5 * Math.sin(G.t * 1.4)), aton = G.on(3) * (1 - G.tx), sq = G.on(3) ? (1 - aton) * (.6 + .4 * G.pulse(.3)) : con;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = 140 + i * 240, y = 140 + r * 150, l = 100 * (1 - sq * .25);
      ctx.save(); ctx.translate(x, y); G.cell(0, 0, l, 34 + sq * 8, {fill: G.mix('#d88890', '#c04050', sq), edge: '#8a3040', nr: .25, seed: i + r * 4, org: 4}); ctx.restore();
      if (i < 3) { G.dot(x + l + 12, y, 6, '#ffe060', 8, .4 + sq * .6); } }
    G.label(140, 140, 'Myometrial smooth muscle cell', 160, 40, {fs: 13}); G.label(140 + 112, 140, 'Gap junction', 380, 40, {fs: 12});
    if (ox > .05) G.swarm(18, 3, 40, 60, 920, 480, (x, y) => G.ion(x, y, 'Oxy', '#60c0ff', 13, ox * (G.on(3) ? (G.tx ? 1 : .3) : 1)));
    if (con > .05 || sq > .1) G.swarm(30, 7, 60, 100, 880, 400, (x, y) => G.dot(x, y, 4, '#ffd84a', 6, sq));
    if (G.on(3) > .05) { for (const vx of [260, 620]) { const w = 18 * (1 - sq * .8); ctx.strokeStyle = '#d02a30'; ctx.lineWidth = Math.max(2, w); ctx.beginPath(); ctx.moveTo(vx, 600); ctx.quadraticCurveTo(vx + 30, 540, vx, 480); ctx.stroke(); if (aton > .3) G.flow(6, vx, u => [vx + Math.sin(u * 6) * 10, 480 - u * 80], .6, (x, y) => G.rbc(x, y, 8, 0, '#c02030', aton)); }
      G.label(260, 520, aton > .3 ? 'Spiral artery still open: bleeding' : 'Spiral artery squeezed shut', 500, 570, {fs: 13, col: aton > .3 ? '#ffb0a0' : '#a0f0b0'}); }
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 500, 225, 85); G.text(775, 525, 'Uterine tone', {al: 'left', fs: 12, col: '#9fb3c2'});
    G.wave(775, 575, 195, 40, u => G.on(3) ? (1 - aton) * .8 : G.on(2) ? Math.max(0, Math.sin(u * 3 * Math.PI)) : .1, '#f0d050', 2.5);
  }});
})();
