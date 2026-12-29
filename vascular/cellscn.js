// Vessel close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lipid = (G, x, y, rx, ry) => { const {ctx} = G; G.blobPath(x, y, rx, ry, 7, .05); const g = ctx.createRadialGradient(x - rx * .3, y - ry * .5, 4, x, y, rx); g.addColorStop(0, '#f4dc88'); g.addColorStop(1, '#a87a28'); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); for (let i = 0; i < 60; i++) { const X = x + (hash(i * 3) - .5) * 2 * rx, Y = y + (hash(i * 7) - .5) * 2 * ry, r = 3 + hash(i) * 6; ctx.fillStyle = i % 3 ? 'rgba(255,240,180,.75)' : 'rgba(130,84,20,.5)'; ctx.beginPath(); ctx.arc(X, Y, r, 0, G.TAU); ctx.fill(); } for (let i = 0; i < rx / 7; i++) { const X = x + (hash(i * 5 + 1) - .5) * 1.8 * rx, Y = y + (hash(i * 9 + 2) - .5) * 1.5 * ry, a = hash(i * 11) * 3.1; ctx.save(); ctx.translate(X, Y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,255,246,.92)'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(0, -2.6); ctx.lineTo(15, 0); ctx.lineTo(0, 2.6); ctx.fill(); ctx.restore(); } ctx.restore(); G.blobPath(x, y, rx, ry, 7, .05); ctx.strokeStyle = 'rgba(120,70,20,.6)'; ctx.lineWidth = 2; ctx.stroke(); };
const ldlp = (G, x, y, r, ox, a = 1) => { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x - r * .4, y - r * .4, 1, x, y, r); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, ox ? '#a86a10' : '#e0b030'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, G.TAU); ctx.fill(); ctx.strokeStyle = ox ? '#c84a20' : '#7a9ad0'; ctx.lineWidth = r * .32; ctx.beginPath(); ctx.arc(x, y, r, -2.4, 1.1); ctx.stroke(); ctx.restore(); };
const foamc = (G, x, y, r, sd, a = 1) => { const {ctx} = G; ctx.save(); ctx.globalAlpha *= a; G.blobPath(x, y, r, r * .85, sd + 3, .07); ctx.fillStyle = '#e8c8a0'; ctx.fill(); ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 1.6; ctx.stroke(); for (let k = 0; k < 15; k++) { const q = Math.sqrt((k + .5) / 15) * r * .78, b = k * 2.4; ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.arc(x + Math.cos(b) * q, y + Math.sin(b) * q * .85, r * .15, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,110,50,.6)'; ctx.lineWidth = .9; ctx.stroke(); } ctx.fillStyle = '#5a3490'; ctx.beginPath(); ctx.ellipse(x + r * .5, y - r * .35, r * .26, r * .2, .5, 0, G.TAU); ctx.fill(); ctx.restore(); };
S.push({id: 'dvt-pe', sim: 'vascular', lv: 'Tissue', title: 'Deep vein clot: how it forms and breaks off', zout: 'pe-organ',
  kw: /dvt|deep vein|thromb|embol|\bpe\b|pulmonary embol|heparin|enoxaparin|apixaban|rivaroxaban|warfarin|virchow|clot|coag/i,
  steps: [
    {t: 'A leg vein with a valve', d: '<b>What you see:</b> a deep vein of the calf, cut lengthwise. Blood flows to the right, toward the heart. Two thin <b>valve flaps</b> stop it from flowing back.<br><b>What moves the blood:</b> the calf muscles squeeze the vein with every step.<br><b>The weak spot:</b> in the pocket behind each flap the blood turns slowly. This is where most clots start.'},
    {t: 'Three things start a clot', d: '<b>What you see:</b> a small red clot in the pocket of the valve.<br><b>The three causes (Virchow):</b> <b>slow flow</b> (bed rest, a cast, a long flight), a <b>damaged wall</b> (surgery, injury, a catheter), and <b>blood that clots easily</b> (cancer, pregnancy, estrogen, inherited).<br><b>At the bedside:</b> most patients in the hospital have at least two of them. That is why they get heparin injections or pumping sleeves, and why they should walk early.'},
    {t: 'The clot grows', d: '<b>What you see:</b> the clot almost fills the vein. Yellow platelets and fibrin threads hold the red cells.<br><b>What the patient notices:</b> one leg is swollen, warm and aching. A calf more than <b>3 cm</b> thicker than the other counts. About half have hardly any signs.<br><b>At the bedside:</b> compression ultrasound: a vein that cannot be pressed flat contains a clot. With low risk a normal <b>D-dimer</b> is enough to rule it out.'},
    {t: 'A piece breaks off', d: '<b>What you see:</b> the loose end tears off and swims to the right, through the heart to the lungs.<br><b>What follows:</b> a <b>pulmonary embolism</b>: sudden breathlessness, chest pain when breathing in, fast pulse, sometimes fainting.<br><b>At the bedside:</b> in a patient with a swollen leg, or shortly after surgery, sudden breathlessness is an embolism until you have ruled it out.'}],
  tx: {on: 'Start a blood thinner', d: '<b>What changes:</b> the clot stops growing. The body itself dissolves it over weeks to months. The drug does <b>not</b> do that.<br><b>What to give:</b> <b>apixaban or rivaroxaban</b> as tablets for most. <b>Enoxaparin</b> in pregnancy. Heparin into a vein if surgery is possible or the kidneys fail.<br><b>How long:</b> at least 3 months, longer without a clear cause.<br><b>Good to know:</b> walking is allowed and helps. A filter in the vena cava is only for patients who cannot have blood thinners.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14101a', '#050407'); G.tissue(0, 0, 1000, 600, '#8a5054', 6, 150);
    const tri = G.on(1), grow = G.on(2) * (1 - G.tx * .6), emb = G.on(3) * (1 - G.tx);
    const y = 300; G.tube(0, 1000, y, 140, {wall: '#5a6ab8', lum: '#2a0c1e', wt: 22});
    // valve cusps
    for (const s of [-1, 1]) { const q = Math.sin(G.t * 1.3) * 5; ctx.beginPath(); ctx.moveTo(400, y + s * 138); ctx.bezierCurveTo(460, y + s * 118, 540, y + s * (70 + q), 610, y + s * (22 + q)); ctx.bezierCurveTo(550, y + s * (62 + q), 500, y + s * 92, 470, y + s * 138); ctx.closePath(); const g = ctx.createLinearGradient(400, 0, 610, 0); g.addColorStop(0, '#8a88c8'); g.addColorStop(1, '#e8e4fa'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#4a4488'; ctx.lineWidth = 1.6; ctx.stroke(); }
    G.label(560, y - 50, 'Valve cusp', 560, 110, {fs: 16});
    // flow
    const sp = .18 * (1 - tri * .4);
    G.flow(36, 1, (u, i) => [u * 1050 - 25, y + ((i * 41) % 200 - 100) * (1 - .8 * Math.exp(-(((u * 1000 - 560) / 90) ** 2)))], sp, (x, yy, i) => G.rbc(x, yy, 12, i, '#7a1a3a'));
    // pocket swirl
    G.flow(8, 4, (u, i) => [470 + Math.cos(u * G.TAU + i) * 30, y + 105 + Math.sin(u * G.TAU + i) * 18], .2, (x, yy, i) => G.rbc(x, yy, 11, i, '#7a1a3a', tri));
    // clot
    const cl = tri * .35 + grow * .65;
    if (cl > .03) { G.clot(480 + cl * 120, y + 98 - cl * 34, 40 + cl * 190, 28 + cl * 42, 1, 4); for (let i = 0; i < 10 * cl; i++) G.platelet(460 + hash(i + 3) * 260 * cl, y + 70 + hash(i + 4) * 50, 9, 1);
      G.label(520, y + 110, 'Clot in the valve pocket', 300, 540, {fs: 16}); }
    if (emb > .02) { const u = (G.t * .25) % 1, ex = 700 + u * 340; ctx.save(); ctx.globalAlpha = emb; G.clot(ex, y + 10 - u * 20, 74, 32, 1, 8); ctx.restore();
      G.label(Math.min(ex, 900), y + 20, 'Piece breaks off', 800, 90, {fs: 16, col: '#ffb0a0', a: emb}); }
    if (G.tx > .05) { G.swarm(14, 7, 200, y - 120, 600, 240, (x, yy) => G.protein(x, yy, 10, '#7af0a0', {seed: 2, a: G.tx})); G.label(300, y - 100, 'Heparin at work', 200, 60, {fs: 16, col: '#7af0a0', a: G.tx}); }
    G.text(80, 560, 'To the heart →', {al: 'left', fs: 16, col: '#9fb3c2'});
  }});
S.push({id: 'pe-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: a pulmonary embolus strains the right heart', zin: 'dvt-pe',
  kw: /\bpe\b|pulmonary embol|massive|submassive|rv strain|right heart|tpa|alteplase|catheter.?direct|obstructive shock/i,
  steps: [
    {t: 'Two sides, two pressures', d: '<b>What you see:</b> the lungs with their arteries, and in front the heart, cut across. The <b>right</b> chamber (left in the picture) is thin and crescent-shaped. The left one is round and thick.<br><b>Why so different:</b> the right side pumps only against about 15 mmHg. It can handle much volume but not much pressure.'},
    {t: 'A clot blocks the lung artery', d: '<b>What you see:</b> the clot sits in the main artery, and one lung is pale. The pulse is 110 and the oxygen 91%.<br><b>Why the oxygen falls:</b> the pale lung gets air but no blood. The other lung gets too much blood for its air.<br><b>At the bedside:</b> the lungs often sound <b>normal</b> and the X-ray looks normal. This contrast to the breathlessness is the hint. A CT angiogram proves it.'},
    {t: 'The right heart stretches', d: '<b>What you see:</b> the right chamber is large and presses the wall between the chambers to the left. The left one looks like a <b>D</b>. The blood pressure is still 116/70.<br><b>Why it is serious:</b> the thin muscle fails against the pressure.<br><b>At the bedside:</b> troponin and BNP rise, and the echo shows it. A normal blood pressure is <b>not</b> reassuring here: these patients can crash within hours. Watch them closely.'},
    {t: 'Shock', d: '<b>What you see:</b> blood pressure 66/40, pulse 125. The left chamber is squashed and hardly fills.<br><b>Why:</b> no blood gets through the lungs, so the left side has nothing to pump.<br><b>At the bedside:</b> a systolic pressure below 90 for 15 minutes with an embolism is life-threatening. Cardiac arrest is often a rhythm <b>without a pulse</b> (PEA). Call the team for lung embolism now.'}],
  tx: {on: 'Open the artery', d: '<b>What changes:</b> the clot breaks up and the right heart can empty again.<br><b>In shock:</b> <b>alteplase</b> 100 mg over 2 hours, in cardiac arrest 50 mg as a push. If the risk of bleeding is too high: catheter or surgery.<br><b>Until then:</b> heparin, oxygen, <b>norepinephrine</b> early.<br><b>Common mistakes:</b> giving liters of fluid, which stretches the right heart further (at most 250 to 500 mL). And putting in a breathing tube too fast: the drugs and the pressure can stop this heart.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14101a', '#050407');
    const lod = G.on(1) * (1 - G.tx), dil = G.on(2) * (1 - G.tx * .8), shock = G.on(3) * (1 - G.tx);
    const beat = G.turn('beat', 1.1 + dil * .5) % 1, sq = beat < .35 ? Math.sin(beat / .35 * Math.PI) : 0;
    const cx = 380, cy = 360;
    { const L = (x0, x1, t) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -20, x1 - x0, 640); ctx.clip(); G.art('lungs', 360, 178, 520, {tint: t}); ctx.restore(); }; L(0, 360, null); L(360, 760, ['#5a6a8a', .5 * lod]); }
    const T = (P, r) => G.pipe(P, r, '#7a84d8', '#2a2c78'); T([[360, 330], [362, 250], [360, 176]], 25); for (const m of [-1, 1]) { const X = q => 360 + m * q; T([[360, 182], [X(60), 168], [X(130), 186]], 18); for (const [a, b, e, f] of [[165, 120, 190, 74], [180, 178, 225, 172], [170, 236, 205, 290], [150, 220, 158, 276]]) { T([[X(122), 184], [X(a), b], [X(e), f]], 9); T([[X(e), f], [X(e + 22), f - 14]], 5); T([[X(e), f], [X(e + 14), f + 24]], 5); } }
    G.sax(330, 440, 1.02, {rv: dil, sq}); G.label(150 + 10, 450, dil > .3 ? 'Dilated right ventricle' : 'Right ventricle', 90, 330, {fs: 16}); G.label(356, 440, dil > .3 ? 'Squashed left ventricle' : 'Left ventricle', 610, 560, {fs: 16}); G.label(560, 230, lod > .3 ? 'Air, but no blood' : 'Left lung', 860, 60, {fs: 16});
    // clot
    if (lod > .02) { ctx.save(); ctx.globalAlpha = lod; G.clot(430, 172, 62, 19, 1, 3); G.clot(352, 180, 40, 15, 1, 6); ctx.restore(); G.label(440, 172, 'Clot in the lung artery', 440, 26, {fs: 16, col: '#ffb0a0', a: lod}); }
    G.flow(14, 2, u => [360 + Math.sin(u * 9) * 8, 325 - u * 140], .4 * (1 - lod * .7), (x, y) => G.rbc(x, y, 9, 0, '#8a4a98'));
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(760, 380, 225, 200);
    const sbp = Math.round(124 - shock * 50 - dil * 8), hr = Math.round(80 + lod * 30 + shock * 15), sp = Math.round(97 - lod * 6 - shock * 4);
    G.text(775, 410, 'BP ' + sbp + '/' + Math.round(sbp * .6), {al: 'left', fs: 19, col: sbp < 90 ? '#ff6060' : '#5fe08a'}); G.text(775, 445, 'HR ' + hr, {al: 'left', fs: 19, col: hr > 100 ? '#ffb03a' : '#5fe08a'});
    G.text(775, 480, 'SpO₂ ' + sp + '%', {al: 'left', fs: 19, col: sp < 92 ? '#ffb03a' : '#5fe08a'}); G.text(775, 515, 'PA mean ' + Math.round(15 + lod * 15 + dil * 10) + ' mmHg', {al: 'left', fs: 16});
    G.text(775, 548, 'RV:LV ' + (0.7 + dil * .6).toFixed(1), {al: 'left', fs: 16, col: dil > .3 ? '#ffb03a' : '#cfdbe4'});
  }});
S.push({id: 'sepsis-endo', sim: 'vascular', lv: 'Cell', title: 'Septic shock at the vessel wall', zout: null,
  kw: /sepsis|septic|distributive|vasopleg|norepinephrine|vasopressin|lactate|capillary leak|anaphyla|shock/i,
  steps: [
    {t: 'A healthy small artery', d: '<b>What you see:</b> a small artery cut lengthwise. Flat cells line it. The fine hairs on them are a <b>sugar coat</b> (glycocalyx) that keeps water and protein inside. Muscle around it sets the width.<br><b>Why the width matters:</b> these small arteries control the blood pressure. The mean pressure (MAP) is 82, the lactate 1.0.'},
    {t: 'The alarm', d: '<b>What you see:</b> white cells and green alarm substances (<b>cytokines</b>) fill the vessel. The pressure is still normal.<br><b>Why:</b> parts of the bacteria switch on the immune system. In sepsis the alarm spreads to the whole body, and the body\'s own reaction does much of the damage.<br><b>At the bedside:</b> look for fast breathing, new confusion, fever <b>or</b> a low temperature. Breathing rate often changes first. Measure lactate, take blood cultures.'},
    {t: 'The vessels go slack', d: '<b>What you see:</b> the muscle is slack, the vessel wide, and the pressure is 54.<br><b>Why:</b> the wall makes much <b>nitric oxide</b>, which relaxes the muscle. The vessels hardly respond to the body\'s own adrenaline.<br><b>At the bedside:</b> skin can be <b>warm and pink</b> at first, although the organs get too little. Look at the kidneys (less than 0.5 mL of urine per kg an hour), the mind and the refill time of a fingertip.'},
    {t: 'Leaks and tiny clots', d: '<b>What you see:</b> the sugar coat is gone, plasma leaks out and tiny clots form. Pressure 46, lactate 5.0.<br><b>Why lactate rises:</b> cells get too little oxygen and are stressed by the alarm.<br><b>What follows:</b> swollen tissue but too little blood in the vessels, water in the lungs, falling platelets, bleeding and clotting at the same time (<b>DIC</b>).<br><b>Good to know:</b> a lactate above 4 means high risk, even with a normal blood pressure.'}],
  tx: {on: 'Antibiotics, fluid, norepinephrine', d: '<b>Within the first hour:</b> cultures, then a <b>broad antibiotic</b>. Do not wait for results. Remove the source: abscess, infected line, blocked kidney.<br><b>Fluid:</b> about 30 mL per kg of a balanced solution in the first 3 hours, then only if the patient still responds to it.<br><b>Norepinephrine</b> for a mean pressure of 65 (60 to 65 at first from age 65). It can start through a good arm vein.<br><b>Then:</b> <b>vasopressin</b>, hydrocortisone 200 mg a day. Repeat lactate after 2 hours.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#180e14', '#060305');
    const alarm = G.on(1), dil = G.on(2) * (1 - G.tx * .8), leak = G.on(3) * (1 - G.tx * .5);
    const y = 280, r = 110 + dil * 50;
    // smooth muscle
    G.tissue(0, 0, 1000, 600, '#8a5054', 6, 150); if (leak > .05) { ctx.fillStyle = G.rgba('#e8d8a0', .16 * leak); ctx.fillRect(0, 0, 1000, 600); } ctx.fillStyle = '#5a1822'; ctx.fillRect(0, y - r - 74, 1000, 2 * r + 148); for (const s of [-1, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) G.spindle(-10 + i * 88 + j * 44, y + s * (r + 34 + j * 24), 52, 14 - dil * 3, {sq: 1 - dil, fill: G.mix('#c85a64', '#d89a9c', dil)});
    G.label(500, y - r - 52, dil > .3 ? 'Muscle is slack' : 'Muscle keeps the width', 500, 40, {fs: 16});
    ctx.fillStyle = '#3a0c14'; ctx.fillRect(0, y - r, 1000, 2 * r);
    for (const s of [-1, 1]) { const yy = y + s * (r + 6); G.endo(() => yy, {n: 11, h: 12, gap: leak, up: s > 0}); if (leak < .95) for (let i = 0; i < 125; i++) { const x = i * 8 + 3, q = y + s * (r - 6), h = 15 + hash(i) * 6; ctx.strokeStyle = G.rgba(i % 2 ? '#b8f0d8' : '#8ad0b8', .85 * (1 - leak)); ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x, q); ctx.quadraticCurveTo(x + Math.sin(G.t * 2 + i) * 3, q - s * h * .5, x + Math.sin(G.t * 2 + i) * 5, q - s * h); ctx.stroke(); } }
    G.label(260, y + r - 14, 'Sugar coat', 160, 540, {fs: 16, a: 1 - leak * .7});
    G.flow(28, 2, (u, i) => [u * 1050 - 25, y + ((i * 37) % (2 * r - 40)) - r + 20], .25 * (1 - dil * .4), (x, yy, i) => G.rbc(x, yy, 12, i));
    if (alarm > .05) { G.swarm(10, 5, 100, y - 60, 800, 120, (x, yy, i) => i % 3 ? G.protein(x, yy, 9, '#b8e060', {seed: i, a: alarm}) : G.wbc(x, yy, 18, alarm)); G.label(150, y - 40, 'Alarm signals', 150, 130, {fs: 16, col: '#d0ff90', a: alarm}); }
    if (dil > .05) G.swarm(16, 9, 20, y - r - 90, 960, 40, (x, yy) => G.ion(x, yy, 'NO', '#ffa060', 9, dil * .9));
    if (leak > .05) { G.flow(16, 13, (u, i) => [80 + i * 58, y + (i % 2 ? 1 : -1) * (r - 10 + u * 120)], .4, (x, yy) => G.dot(x, yy, 4, '#f0e070', 5, leak)); G.label(560, y + r + 80, 'Plasma leaks out', 480, 560, {fs: 16, col: '#ffe090', a: leak});
      for (let i = 0; i < 3; i++) { const x = 300 + i * 220; for (let k = 0; k < 6; k++) G.platelet(x + hash(k + i) * 30, y - 20 + hash(k * 2 + i) * 40, 6, 1, leak); } }
    if (G.tx > .05) G.swarm(12, 21, 20, y - r - 80, 960, 30, (x, yy) => G.ion(x, yy, 'NE', '#7af0a0', 10, G.tx));
    const map = Math.round(82 - dil * 28 - leak * 6 + G.tx * 12), lac = (1 + leak * 4 * (1 - G.tx * .5)).toFixed(1);
    G.readout(765, 505, 215, [['MAP ' + map + ' mmHg', map < 65 ? '#ff6060' : '#5fe08a'], ['Lactate ' + lac, lac > 2 ? '#ffb03a' : '#5fe08a']], 18);
  }});

// ---------------- 2026-12-19: nine more detailed scenes ----------------
const wall = (G, y, h, cols, labels, x0 = 0, x1 = 1000) => { // horizontal artery wall layers from y downwards (or upwards if h < 0)
  const {ctx} = G; let yy = y;
  cols.forEach((c, i) => { const hh = h[i]; ctx.fillStyle = c; ctx.fillRect(x0, Math.min(yy, yy + hh), x1 - x0, Math.abs(hh)); yy += hh; });
};
S.push({id: 'athero', sim: 'vascular', lv: 'Cell', title: 'Atherosclerosis: how a plaque is built', zout: 'plaque-rupture',
  kw: /atheroscl|plaque|stenos|claudic|\bpad\b|carotid|statin|cholesterol|ldl|peripheral arter|leriche|renal artery sten|mesenteric isch|chronic mesent/i,
  steps: [
    {t: 'A healthy artery', d: '<b>What you see:</b> the wall of an artery, cut through. On top flows the blood. Below lie the thin lining, the wavy <b>elastic layer</b>, the red muscle layer and the outer layer.<br><b>What the lining does:</b> it makes nitric oxide, which keeps the artery wide and its surface smooth.'},
    {t: 'LDL gets into the wall', d: '<b>What you see:</b> yellow <b>LDL</b> particles slip through the lining and turn orange.<br><b>Why orange:</b> they become oxidized, like fat that goes rancid, and that irritates the wall.<br><b>Where:</b> mostly at branches, where the blood swirls. High LDL over many years counts most. Smoking, high blood pressure and diabetes speed it up.<br><b>Good to know:</b> first streaks are found even in teenagers.'},
    {t: 'White cells eat until they are full', d: '<b>What you see:</b> a white cell crawls in. Below lie big pale <b>foam cells</b>, stuffed with fat.<br><b>Why:</b> the irritated lining puts out hooks for white cells. They eat the oxidized LDL but cannot digest it.<br><b>What it means:</b> this is an inflammation, not just a deposit like in a water pipe. Many foam cells together look like a yellow streak.'},
    {t: 'A cap over a soft core', d: '<b>What you see:</b> the plaque bulges into the blood, narrowing 40%. Dead foam cells have become a <b>fatty core</b>. Muscle cells have built a <b>fibrous cap</b> over it.<br><b>Why the cap matters:</b> it separates the fatty core from the blood.<br><b>At the bedside:</b> nothing hurts yet. But most heart attacks come from plaques that narrow the artery by <b>less</b> than 70%, because the cap tears.'},
    {t: 'A narrow artery', d: '<b>What you see:</b> narrowing about 73%.<br><b>What the patient feels:</b> enough blood at rest, too little during effort: chest pressure on the stairs (<b>angina</b>) or calf pain while walking (<b>claudication</b>), gone after minutes of rest.<br><b>At the bedside:</b> pain <b>at rest</b>, or that comes more and more easily, means unstable. That is an emergency. In the leg, compare the pressure at ankle and arm: a ratio below 0.90 proves narrowing.'}],
  tx: {on: 'Lower LDL, stop smoking, treat blood pressure', d: '<b>What changes:</b> the core shrinks and the cap gets thicker. The plaque does not disappear, but it becomes <b>stable</b>.<br><b>What to do:</b> <b>atorvastatin 40 to 80 mg or rosuvastatin 20 to 40 mg</b> lowers LDL by about half. After a heart attack aim for below 55 mg/dL, adding ezetimibe or a PCSK9 inhibitor.<br><b>Stopping smoking</b> helps as much as any drug.<br><b>Aspirin</b> for people who already have disease in their arteries, not for everyone.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#170c10', '#060304');
    const ldl = G.on(1), foam = G.on(2), cap = G.on(3), nar = G.on(4), tx = G.tx;
    const grow = (cap * .55 + nar * .45) * (1 - tx * .25), top = 150 - grow * 70;
    // lumen and blood
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, 0, 1000, 210);
    G.flow(22, 3, (u, i) => [u * 1050 - 25, 30 + ((i * 29) % 150) * (1 - grow * .35 * Math.exp(-(((u * 1000 - 500) / 260) ** 2)))], .22, (x, y, i) => G.rbc(x, y, 12, i));
    // media + IEL
    const pf = x => 212 - Math.exp(-(((x - 500) / 260) ** 2)) * grow * 140; G.artwall(pf, 330, 500, 600);
    G.label(80, 337, 'Elastic layer', 140, 312, {fs: 16}); G.label(900, 410, 'Muscle layer', 860, 470, {fs: 16}); G.label(900, 545, 'Outer layer', 900, 560, {fs: 16});
    // intima / plaque body
    // necrotic core
    if (cap > .02) { ctx.save(); ctx.globalAlpha = cap; const core = (1 - tx * .45); lipid(G, 500, 268 - grow * 40, 196 * core, 52 * core);
      ctx.restore(); G.label(500, 270 - grow * 40, 'Fatty core', 640, 300, {fs: 16, a: cap}); }
    // fibrous cap
    if (cap > .02) { const th = 8 + tx * 14; ctx.save(); ctx.globalAlpha = cap; ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = th; ctx.beginPath();
      for (let x = 260; x <= 740; x += 10) { const b = Math.exp(-(((x - 500) / 260) ** 2)); x === 260 ? ctx.moveTo(x, 214 - b * grow * 140) : ctx.lineTo(x, 214 - b * grow * 140); } ctx.stroke(); ctx.restore();
      G.label(400, 214 - .86 * grow * 140, tx > .3 ? 'Thick cap' : 'Fibrous cap', 230, 120 - grow * 30, {fs: 16, a: cap});
      for (let i = 0; i < 5; i++) G.cell(380 + i * 60, 215 - grow * 105 + (i % 2) * 8, 22, 8, {fill: '#c87880', edge: '#7a3a44', nr: .3, alpha: cap, seed: i + 40}); }
    // endothelium
    G.endo(x => pf(x) - 3, {n: 16, h: 9, col: ldl * (1 - tx) > .5 ? '#d8909c' : undefined});
    // LDL particles entering
    if (ldl > .02) { G.flow(18, 6, (u, i) => [260 + i * 26, 120 + u * 160], .12, (x, y, i, u) => ldlp(G, x, y, 9, u > .55, ldl * (1 - tx * .7)));
      G.label(300, 120, 'LDL', 280, 90, {fs: 16, col: '#ffe080', a: ldl * (1 - tx * .7)}); G.label(330, 285, 'Oxidized LDL', 230, 300, {fs: 16, col: '#ffe080', a: ldl * (1 - cap)}); }
    // monocytes rolling in -> foam cells
    if (foam > .02) { const u = (G.t * .18) % 1; G.wbc(80 + u * 280, 175 + Math.sin(u * 9) * 4, 18, foam * (1 - cap), '#d8d0f0');
      G.label(150, 175, 'White cell crawls in', 170, 60, {fs: 16, a: foam * (1 - cap)});
      for (let i = 0; i < 7; i++) { const x = 360 + i * 46, y = 262 + (i % 2) * 22 - grow * 40; foamc(G, x, y, 24, i, foam * (1 - tx * .5)); }
      G.label(620, 285 - grow * 40, 'Foam cells', 760, 250, {fs: 16, a: foam * (1 - cap)}); }
    // stenosis meter
    const st = Math.round(grow * 72);
    G.readout(20, 20, 200, [['Narrowing ' + st + '%', st > 69 ? '#ff7060' : st > 40 ? '#ffb03a' : '#5fe08a'], [tx > .3 ? 'LDL target < 55 mg/dL' : 'Flow ' + (st > 69 ? 'limited on exertion' : 'normal at rest')]], 17);
  }});
S.push({id: 'plaque-rupture', sim: 'vascular', lv: 'Tissue', title: 'Plaque rupture: from a crack to a blocked artery', zin: 'athero', zout: null,
  kw: /rupture|thromb|occlusion|acute limb|ali\b|stroke|mca|embolus|stemi|acute coronary|aspirin|clopidogrel|platelet|stent|antiplatelet|blue toe|cholesterol embol/i,
  steps: [
    {t: 'A plaque that can tear', d: '<b>What you see:</b> a large fatty core under a very <b>thin cap</b>. The blood flow is 100%, so the patient feels nothing.<br><b>Why the cap is thin:</b> white cells release enzymes that dissolve it.<br><b>Good to know:</b> a stress test can be normal the week before a heart attack, because it finds narrow arteries, not thin caps.'},
    {t: 'The cap tears', d: '<b>What you see:</b> the cap has a tear, and the fatty core touches the blood.<br><b>When:</b> often in the morning, during hard effort, anger or an infection, when pressure and pulse rise.<br><b>Why it is so dangerous:</b> the core contains <b>tissue factor</b>, the strongest starting signal for clotting.'},
    {t: 'Platelets stick', d: '<b>What you see:</b> star-shaped platelets pile up on the tear. The flow is 67%.<br><b>In three steps:</b> they <b>stick</b> to the collagen, <b>switch on</b> and call others (thromboxane, ADP), then <b>link</b> with each other.<br><b>Where drugs act:</b> <b>aspirin</b> blocks thromboxane, <b>clopidogrel and ticagrelor</b> block ADP. That is why two of them are given together.'},
    {t: 'Fibrin makes it firm', d: '<b>What you see:</b> fibrin threads trap red cells, and the clot nearly fills the artery. The flow is 15%.<br><b>What follows:</b> in the heart a <b>heart attack</b>, in the neck or brain a <b>stroke</b>, in the leg a cold pale foot.<br><b>At the bedside:</b> a full block usually lifts the ST segment on the ECG. A partial block often shows only as rising troponin. ECG within <b>10 minutes</b> of arrival.'}],
  tx: {on: 'Stop the platelets, thin the blood, open the artery', d: '<b>Now:</b> <b>aspirin</b> 162 to 325 mg, chewed. Heparin. A second platelet drug.<br><b>Open it:</b> a catheter with a <b>stent</b>, within 90 minutes of arrival when the ST segment is up. If that takes more than 120 minutes, dissolve the clot.<br><b>Afterward:</b> both platelet drugs usually for 12 months. <b>Never stop them suddenly</b> in the first months. The stent can close.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#170c10', '#060304');
    const crack = G.on(1), plt = G.on(2), fib = G.on(3), tx = G.tx;
    const occ = (plt * .35 + fib * .55) * (1 - tx * .85);
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, 0, 1000, 600);
    // blood flow slows as it occludes
    G.flow(26, 5, (u, i) => [u * 1050 - 25, 40 + ((i * 31) % 230) * (1 - .6 * occ * Math.exp(-(((u * 1000 - 520) / 140) ** 2)))], .24 * (1 - occ * .85), (x, y, i) => G.rbc(x, y, 12, i));
    // plaque
    const pf = x => 470 - 140 * Math.exp(-(((x - 500) / 230) ** 2)); G.artwall(pf, 500, 580, 640); lipid(G, 500, 412, 178, 56);
    G.endo(x => pf(x) - 3, {n: 16, h: 9, skip: x => crack > .1 && Math.abs(x - 455) < 34});
    for (let i = 0; i < 6; i++) foamc(G, 380 + i * 48, 446 + (i % 2) * 12, 19, i);
    G.label(560, 430, 'Fatty core', 760, 470, {fs: 16});
    // thin cap with a crack
    ctx.strokeStyle = '#f4f0e8'; ctx.lineWidth = 5; ctx.beginPath(); for (let x = 300; x <= 700; x += 10) { if (crack > .1 && x > 440 && x < 470) { ctx.stroke(); ctx.beginPath(); continue; } const y = 336 - 140 * Math.exp(-(((x - 500) / 230) ** 2)) + 140; x === 300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    G.label(640, 356, crack > .1 ? 'Torn thin cap' : 'Thin fibrous cap', 760, 380, {fs: 16});
    if (crack > .02) { G.glow(455, 345, 60 * crack, '#ffd060', .55 * crack * (1 - fib)); G.label(455, 345, 'Core touches blood', 250, 365, {fs: 16, col: '#ffe090', a: crack * (1 - fib * .7)}); }
    // platelets
    if (plt > .02) { const n = Math.round(40 * plt * (1 - tx * .8)); for (let i = 0; i < n; i++) { const a = hash(i) * Math.PI, rr = 20 + hash(i + 3) * (30 + occ * 160); G.platelet(455 + Math.cos(a) * rr * 1.4, 345 - Math.sin(a) * rr, 7, 1, plt); }
      G.label(455, 300 - occ * 120, 'Platelet plug', 260, 230 - occ * 100, {fs: 16, a: plt * (1 - tx * .7)});
      G.flow(6, 9, u => [u * 455, 120 + u * 200], .25, (x, y) => G.platelet(x, y, 6, 0, plt)); }
    // fibrin mesh and trapped red cells
    if (fib > .02) { ctx.save(); ctx.globalAlpha = fib * (1 - tx * .85); ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = 1.6;
      G.clot(465, 330 - (20 + occ * 105), 150, 20 + occ * 120, 1, 5); ctx.restore();
      G.label(470, 180, 'Fibrin traps red cells', 620, 120, {fs: 16, col: '#ffb0a0', a: fib * (1 - tx * .8)}); }
    if (tx > .05) { G.swarm(10, 33, 60, 60, 300, 200, (x, y, i) => G.ion(x, y, ['ASA', 'P2Y12', 'Hep'][i % 3], ['#7af0a0', '#80c8ff', '#ffd080'][i % 3], 15, tx)); }
    const fl = Math.round(100 * (1 - occ * .95)); G.readout(20, 20, 160, [['Flow ' + fl + '%', fl < 30 ? '#ff6060' : fl < 70 ? '#ffb03a' : '#5fe08a']], 18);
  }});
S.push({id: 'dissect-wall', sim: 'vascular', lv: 'Tissue', title: 'Cutaway: aortic dissection splits the wall', zout: 'dissect-organ',
  kw: /dissect|intramural|false lumen|tear|marfan|imh|penetrating|ulcer|bpboth|tevar/i,
  steps: [
    {t: 'Three layers', d: '<b>What you see:</b> the wall of the aorta. A thin lining on the blood side, a thick muscle layer with elastic sheets, and an outer layer.<br><b>What it does:</b> it stretches with each heartbeat and springs back.<br><b>What weakens it:</b> high blood pressure above all, also age, <b>Marfan syndrome</b>, a two-leaflet aortic valve, cocaine, late pregnancy.'},
    {t: 'The lining tears', d: '<b>What you see:</b> a tear in the lining. The systolic pressure is 176.<br><b>Where:</b> mostly just above the heart, or just past the artery to the left arm. There the wall is stressed the most.<br><b>What the patient feels:</b> sudden, tearing pain, <b>strongest at once</b>, in the chest or between the shoulder blades. A heart attack usually builds up over minutes.'},
    {t: 'A second channel forms', d: '<b>What you see:</b> blood digs along inside the muscle layer. This is the <b>false lumen</b>. The original channel is the true one.<br><b>Why it grows:</b> each heartbeat pushes blood in and peels the layers apart. How <b>hard</b> the heart ejects matters as much as the pressure.<br><b>At the bedside:</b> CT angiogram now. A wide middle of the chest on the X-ray supports it, but a normal X-ray does not rule it out.'},
    {t: 'Branches lose their blood', d: '<b>What you see:</b> the false channel presses the true one flat, and a branch at the top gets no blood.<br><b>What follows depends on the branch:</b> stroke, paralyzed legs, belly pain with high lactate, no urine, a cold leg.<br><b>Remember:</b> <b>chest pain plus something in the nerves</b>, or pain that moves downward, is typical. <b>Common mistake:</b> treating it as a heart attack or lung clot with blood thinners.'}],
  tx: {on: 'Slow the pulse first, then lower the pressure', d: '<b>What changes:</b> each beat pushes less hard on the tear. Then a <b>stent graft</b> closes it.<br><b>1. Pulse below 60:</b> <b>esmolol</b> or labetalol, plus fentanyl for the pain.<br><b>2. Systolic 100 to 120:</b> nicardipine or clevidipine.<br><b>Why in this order:</b> a pressure drug alone makes the heart beat faster and harder, and the tear grows.<br><b>3. Repair:</b> type A needs surgery at once. Type B needs a stent graft if organs suffer or it threatens to burst.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#150b0e', '#050304');
    const tear = G.on(1), fl = G.on(2), mal = G.on(3), tx = G.tx;
    const beat = Math.pow(G.pulse(1.25 * (1 - tx * .4)), 4), gr = fl * (1 - tx * .7);
    const y0 = 220, H = 120;
    ctx.fillStyle = '#3a0a12'; ctx.fillRect(0, y0 - H, 1000, 2 * H - gr * 70); ctx.save(); ctx.translate(0, y0 - H); ctx.scale(1, -1); G.artwall(() => 0, 10, 78, 130); G.endo(() => -3, {n: 16, h: 8}); ctx.restore();
    G.flow(24, 4, (u, i) => [u * 1050 - 25, y0 - H + 15 + ((i * 23) % Math.max(40, 2 * H - 30 - gr * 70))], .3 * (1 - tx * .3) * (.6 + beat * .8), (x, y, i) => G.rbc(x, y, 12, i));
    // wall layers below the lumen: intima, media (lamellae), adventitia
    const yi = y0 + H - gr * 70;
    const fy = yi + 10, fh = gr * (80 + beat * 14); G.artwall(() => yi, yi + 12, yi + 182, 640); G.endo(() => yi - 3, {n: 16, h: 8, skip: x => tear > .1 && Math.abs(x - 300) < 30}); G.label(120, yi + 5, 'Lining', 120, yi - 34, {fs: 16});
    G.label(880, fy + 80, 'Muscle layer', 820, fy + 150, {fs: 16});
    G.label(880, fy + 200, 'Outer layer', 880, fy + 200, {fs: 16});
    // tear and false lumen
    const tx0 = 300;
    if (tear > .02) { ctx.fillStyle = '#3a0a12'; ctx.fillRect(tx0 - 14 * tear, yi - 2, 28 * tear, 14); G.label(tx0, yi, 'Tear in the lining', tx0 - 120, yi - 60, {fs: 16, col: '#ffd0a0', a: tear}); G.arrow(tx0 - 30, y0, tx0, yi + 30, '#ffd070', 3, tear * (1 - tx)); }
    if (fl > .02) { const len = 650 * fl; ctx.fillStyle = '#4a0614'; ctx.strokeStyle = '#e89a90'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0 - 14, yi + 8); ctx.lineTo(tx0, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 + fh, tx0 + len, fy + 40); ctx.quadraticCurveTo(tx0 + len * .5, fy + 40 - fh * .25, tx0 + 16, fy + 26); ctx.lineTo(tx0 + 12, yi + 6); ctx.fill(); ctx.stroke();
      G.flow(12, 8, (u, i) => [tx0 + u * len, fy + 40 + Math.sin(u * Math.PI) * fh * (.2 + (i % 4) * .15)], .35 * (1 - tx * .9), (x, y, i) => G.rbc(x, y, 10, i, '#b01a28', gr));
      G.label(tx0 + len * .55, fy + 40 + fh * .4, 'False lumen', tx0 + len * .55, fy + 120, {fs: 14, b: 1, col: '#ffb0a0', a: fl});
      G.label(500, y0 - 40, 'True lumen', 500, y0 - H + 22, {fs: 16}); }
    // branch artery being covered
    if (mal > .02) { const bx = 760; ctx.fillStyle = G.mix('#3a0a12', '#262026', mal * (1 - tx)); ctx.fillRect(bx, y0 - H - 80, 46, 80); G.duct([[bx + 23, y0 - H + 4], [bx + 23, y0 - H - 110]], 23, {wall: '#c8505a', lum: mal * (1 - tx) > .4 ? '#2a2024' : '#5a0c18', wt: 14});
      G.label(bx + 23, y0 - H - 40, mal * (1 - tx) > .4 ? 'Branch gets no blood' : 'Branch to an organ', 640, 30, {fs: 16, col: mal * (1 - tx) > .4 ? '#ff9080' : '#e8f6fa'});
      if (mal * (1 - tx) < .4) G.flow(5, 12, u => [bx + 23, y0 - H - u * 80], .4, (x, y, i) => G.rbc(x, y, 8, i)); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(150, y0 - H + 6, 380, 2 * H - 20); ctx.restore(); G.label(340, y0 - H + 30, 'Stent graft seals the tear', 340, 30, {fs: 16, col: '#c8f0ff', a: tx}); }
    const hr = Math.round(108 - tx * 50), sb = Math.round(176 - tx * 62);
    G.readout(20, 520, 230, [['HR ' + hr + '  SBP ' + sb, hr > 60 ? '#ffb03a' : '#5fe08a'], [tx > .5 ? 'Target: HR < 60, SBP 100–120' : 'Pressure on the tear: high']], 18);
  }});
S.push({id: 'dissect-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: where a dissection goes (Stanford A and B)', zin: 'dissect-wall',
  kw: /dissect|stanford|debakey|type a|type b|aortic regurg|tamponade|tevar|malperfusion/i,
  steps: [
    {t: 'The aorta in the chest', d: '<b>What you see:</b> the aorta rises from the heart, makes an arch and runs down along the spine. Three arteries leave the arch: to the right arm and head, to the left side of the head, and to the left arm.<br><b>Good to know:</b> the arteries of the heart itself branch off right at the start, just above the valve.'},
    {t: 'Type A: next to the heart', d: '<b>What you see:</b> the flap (white line) reaches into the first part of the aorta.<br><b>Why it is so dangerous:</b> it can tear into the sac around the heart (<b>tamponade</b>), damage the valve, or close a heart artery and look like a heart attack.<br><b>At the bedside:</b> without surgery about 1 to 2% more patients die <b>every hour</b>. Low blood pressure, weak heart sounds and full neck veins mean tamponade.'},
    {t: 'Type B: further down', d: '<b>What you see:</b> the flap starts only after the artery to the left arm.<br><b>Why it is treated differently:</b> the heart is not involved. Many patients heal with drugs that lower pulse and pressure.<br><b>When it needs a stent graft:</b> pain or pressure that cannot be controlled, organs without blood, or signs that it is tearing. Check belly, legs and urine every hour.'},
    {t: 'Compare both arms', d: '<b>What you see:</b> 168/94 on the right arm, 132/76 on the left.<br><b>Why:</b> the flap covers the artery to the left arm.<br><b>At the bedside:</b> measure <b>both arms</b> in every patient with sudden chest or back pain. A difference of more than <b>20 mmHg</b> or a weak pulse supports a dissection. From then on use the arm with the <b>higher</b> value. The other one would mislead you.'}],
  tx: {on: 'Replace it or line it', d: '<b>Type A:</b> open surgery at once. The first part of the aorta is replaced by a tube, with the valve if needed.<br><b>Type B with problems:</b> a <b>stent graft</b> from the groin covers the tear. The false channel clots.<br><b>After that:</b> watch the legs every hour. Weak legs mean too little blood for the spinal cord: raise the pressure and drain spinal fluid.<br><b>For life:</b> blood pressure below 130/80 and regular scans.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#120c10', '#050304');
    const A = G.only(1) + G.on(3) * .0, B = G.on(2), arm = G.on(3), tx = G.tx;
    G.art('heart', 455, 610, 330); const AP = [[420, 560], [404, 440], [398, 330], [420, 235], [470, 170], [545, 140], [615, 150], [656, 200], [662, 270], [656, 420], [650, 620]]; for (const [P, n, lx, ly] of [[[[476, 150], [462, 90], [440, 20]], 'Brachiocephalic', 340, 60], [[[545, 130], [546, 70], [545, 5]], 'Left carotid', 470, 24], [[[612, 142], [646, 90], [684, 22]], 'Left subclavian', 800, 60]]) { G.duct(P, 13, {wall: '#c8444a', lum: '#6a0c16', wt: 8}); G.label(...P[1], n, lx, ly, {fs: 16}); } G.duct(AP, 35, {wall: '#c04a4c', lum: '#5a0a14', wt: 15}); G.flow(26, 61, u => G.along(AP, u), .16, (x, y, i) => G.rbc(x + (hash(i) - .5) * 40, y + (hash(i * 3) - .5) * 24, 9, i));
    G.label(430, 560, 'Heart valve', 190, 560, {fs: 16});
    // flaps
    const flap = (t0, t1, a) => { ctx.save(); ctx.globalAlpha = a; for (const [w, q, off] of [[24, 'rgba(60,4,20,.75)', 22], [6, '#8a4a40', 9], [3.5, '#fbe4d0', 9]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath();
      for (let k = 0; k <= 40; k++) { const t = t0 + (t1 - t0) * k / 40; const p = pt(t); const wv = off + Math.sin(k * .9 + G.t * 5) * (off < 20 ? 3 : 1); k ? ctx.lineTo(p[0] + wv, p[1]) : ctx.moveTo(p[0] + wv, p[1]); } ctx.stroke(); } ctx.restore(); };
    const pt = t => t < .5 ? bez([420, 560], [400, 420], [380, 200], [500, 150], t * 2) : t < .75 ? bez([500, 150], [620, 110], [680, 170], [660, 260], (t - .5) * 4) : [660 - (t - .75) * 40, 260 + (t - .75) * 4 * 340];
    const bez = (a, b, c, d, t) => [0, 1].map(j => (1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * d[j]);
    if (A > .02) { flap(.1, 1, A * (1 - tx)); G.label(390, 330, 'Type A: next to the heart', 200, 300, {fs: 14, b: 1, col: '#ffb0a0', a: A});
      G.glow(420, 590, 90, '#ffd060', .3 * A * (1 - tx)); G.label(470, 600, 'Danger for the heart', 700, 580, {fs: 16, col: '#ffd0a0', a: A * (1 - tx)}); }
    if (B > .02) { flap(.66, 1, B * (1 - tx)); G.label(660, 420, 'Type B: further down', 820, 380, {fs: 14, b: 1, col: '#ffb0a0', a: B}); }
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#c8d8e8'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.beginPath(); ctx.moveTo(640, 180); ctx.lineTo(655, 420); ctx.stroke(); ctx.restore(); G.label(655, 300, B > .5 ? 'Stent graft' : 'New piece of aorta', 820, 250, {fs: 16, col: '#c8f0ff', a: tx}); }
    if (arm > .02) { G.readout(20, 20, 230, [['Right arm 168/94'], ...(arm > .3 ? [['Left arm 132/76 (weak)', '#ffb03a']] : [])], 17);
      G.arrow(250, 60, 660, 60, '#ffb03a', 2, arm); }
  }});
S.push({id: 'aaa-organ', sim: 'vascular', lv: 'Organ', title: 'Cutaway: an abdominal aortic aneurysm grows and ruptures', zout: null,
  kw: /aneurysm|aaa|evar|ruptured|iliac aneur|popliteal aneur|mycotic|pulsatile mass/i,
  steps: [
    {t: 'A normal belly aorta', d: '<b>What you see:</b> the main artery below the kidneys, 2 cm wide. It divides into two arteries for the legs.<br><b>What holds it:</b> <b>elastin</b> lets it spring back, <b>collagen</b> keeps it from stretching too far.<br><b>Good to know:</b> elastin is not replaced in adults. What is lost stays lost.'},
    {t: 'The wall gets weak', d: '<b>What you see:</b> a bulge of 4.7 cm. Green enzymes digest the wall.<br><b>What it is called:</b> from 3 cm it is an <b>aneurysm</b>.<br><b>Who gets it:</b> men over 65 who smoke or smoked, and people with a parent or sibling who had one.<br><b>At the bedside:</b> it does not hurt. <b>One ultrasound</b> for men aged 65 to 75 who ever smoked finds it. Then every 6 to 36 months, depending on size.'},
    {t: 'The wider, the weaker', d: '<b>What you see:</b> 6.8 cm, and the tension in the wall is five times normal. Layers of old clot line the bulge.<br><b>Why it speeds up:</b> a wider tube pulls harder on its wall, and the wall is thinner. You know it from a balloon.<br><b>When to repair:</b> <b>5.5 cm</b> in men, 5.0 cm in women, or growth of 0.5 cm in 6 months. New belly or back pain with an aneurysm: repair <b>now</b>, whatever the size.'},
    {t: 'It tears', d: '<b>What you see:</b> blood collects behind the belly on the left. The tissue there holds it back for a short time.<br><b>The typical signs:</b> back or flank pain, low blood pressure, a pulsing mass. All three together in only about half.<br><b>Common mistake:</b> "kidney stone" in a man over 60 with a first attack. Put the ultrasound on the belly.<br><b>At the bedside:</b> accept a systolic pressure of <b>70 to 90</b> while the patient is awake. Too much fluid can loosen the plug.'}],
  tx: {on: 'A stent graft from the groin', d: '<b>What changes:</b> the blood runs through the graft, and the bulge is no longer under pressure.<br><b>Or open surgery:</b> a longer recovery, but fewer repeat procedures later.<br><b>After the operation check:</b> pulses in the feet, urine, and <b>bloody or early diarrhea</b>, which means too little blood to the bowel.<br><b>For life after a graft:</b> yearly scans, because blood can leak beside it (<b>endoleak</b>).', at: 1},
  draw(G) { const {ctx} = G; G.bg('#120c10', '#050304');
    const weak = G.on(1), lap = G.on(2), rup = G.on(3) * (1 - G.tx), tx = G.tx;
    const beat = Math.pow(G.pulse(1.2), 3), D = 1 + weak * .9 + lap * .7, bulge = (D - 1) * (1 + beat * .05);
    const cx = 420, top = 60, bot = 520;
    ctx.save(); ctx.globalAlpha = .5; G.art('spine', cx - 6, 330, 270); ctx.restore(); G.art('kidney', 170, 170, 130, {flip: true}); G.art('kidney', 670, 170, 130); for (const s of [-1, 1]) { G.duct([[cx + s * 30, 128], [cx + s * 110, 132], [cx + s * 205, 172]], 9, {wall: '#c8444a', lum: '#6a0c16', wt: 6}); G.duct([[cx + s * 14, bot - 24], [cx + s * 60, 560], [cx + s * 118, 620]], 19, {wall: '#c8444a', lum: '#6a0c16', wt: 9}); }
    G.label(cx + 120, 134, 'Renal artery', cx + 340, 50, {fs: 16}); G.label(cx + 92, 590, 'Iliac artery', cx + 230, 560, {fs: 16});
    // aorta outline
    const half = y => { const b = Math.exp(-(((y - 330) / 120) ** 2)); return 34 + b * 34 * bulge * 2.2; };
    for (const [e, q] of [[17, '#d8b098'], [13, '#c8505a'], [6, '#f0c890'], [3.5, '#d88a88']]) { ctx.fillStyle = q; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y) - e, y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y) + e - (rup > .3 && y > 320 && y < 380 ? e - 1 : 0), y); ctx.fill(); }
    // mural thrombus then lumen
    ctx.fillStyle = '#8a3a30'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - half(y), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + half(y), y); ctx.fill(); if (lap > .1) for (let k = 1; k < 7; k++) for (const s of [-1, 1]) { const t = k / 7, L = y => 30 + Math.exp(-(((y - 330) / 120) ** 2)) * 30 * Math.min(1, bulge); ctx.strokeStyle = k % 2 ? 'rgba(238,190,150,.55)' : 'rgba(70,14,16,.6)'; ctx.lineWidth = 3.4; ctx.beginPath(); for (let y = top + 90; y <= bot - 30; y += 8) ctx.lineTo(cx + s * (L(y) + (half(y) - L(y)) * t + Math.sin(y * .08 + k) * 2.5), y); ctx.stroke(); }
    const lum = y => 30 + Math.exp(-(((y - 330) / 120) ** 2)) * 30 * Math.min(1, bulge);
    ctx.fillStyle = tx > .3 ? '#2a1a20' : '#4a0a14'; ctx.beginPath(); for (let y = top; y <= bot; y += 6) ctx.lineTo(cx - (lap > .1 ? lum(y) : half(y)), y); for (let y = bot; y >= top; y -= 6) ctx.lineTo(cx + (lap > .1 ? lum(y) : half(y)), y); ctx.fill();
    if (lap > .1) G.label(cx - half(330) + 14, 330, 'Layers of old clot', cx - 290, 400, {fs: 16, a: lap});
    G.flow(20, 4, (u, i) => [cx + ((i * 17) % 50 - 25), top + u * (bot - top)], .3, (x, y, i) => G.rbc(x, y, 10, i, '#b81a28', 1 - tx * .6));
    // MMP particles chewing elastin
    if (weak > .05) { G.swarm(16, 11, cx + half(330) - 10, 250, 40, 160, (x, y) => G.dot(x, y, 4, '#c0ff60', 5, weak * (1 - lap * .5))); G.label(cx + half(330) + 10, 290, 'Enzymes eat the wall', 780, 230, {fs: 16, col: '#d0ff90', a: weak}); }
    // Laplace readout
    const diam = (2 * (1 + bulge * 1.5)).toFixed(1), T = Math.round(100 * (1 + bulge * 1.5) / (1 - weak * .35));
    G.readout(20, 460, 250, [['Diameter ' + diam + ' cm', diam >= 5.5 ? '#ff6060' : diam >= 3 ? '#ffb03a' : '#5fe08a'], ['Wall tension ' + T + '%'], [diam >= 5.5 ? 'High risk of tearing' : diam >= 3 ? 'Aneurysm' : 'Normal', '#dbe9f2']], 18);
    // rupture
    if (rup > .02) { ctx.save(); ctx.globalAlpha = rup; G.clot(cx + half(350) + 80, 380, 120 * rup, 78 * rup, 1, 4); ctx.restore();
      G.flow(10, 17, u => [cx + half(350) + u * 120, 360 + u * 30], .5, (x, y, i) => G.rbc(x, y, 9, i, '#d01a28', rup)); G.label(cx + half(350) + 120, 400, 'Bleeding behind the belly', 820, 520, {fs: 16, col: '#ff9080', a: rup}); }
    // EVAR graft
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.fillStyle = 'rgba(214,226,236,.5)'; ctx.fillRect(cx - 30, 150, 60, 330); ctx.strokeStyle = '#eaf2f8'; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 30, 150); ctx.lineTo(cx + s * 30, 480); ctx.lineTo(cx + s * 100, 590); ctx.stroke(); }
      for (let y = 160; y < 480; y += 18) { ctx.beginPath(); for (let q = 0; q <= 8; q++) ctx.lineTo(cx - 30 + q * 7.5, y + (q % 2) * 14); ctx.stroke(); } ctx.restore(); G.label(cx, 230, 'Stent graft', 140, 330, {fs: 16, col: '#c8f0ff', a: tx}); }
  }});
S.push({id: 'compartment', sim: 'vascular', lv: 'Tissue', title: 'Cross-section: compartment syndrome of the leg', zout: null,
  kw: /compart|fasciotom|crush|reperfusion|tibial fracture|tense|pain on passive|swollen calf|ecmo|limb isch/i,
  steps: [
    {t: 'Four boxes in the lower leg', d: '<b>What you see:</b> the lower leg cut across, with two bones and four groups of muscle. White tough <b>fascia</b> surrounds each like a box. In the front box run an artery, veins and a nerve.<br><b>Why it matters:</b> fascia does not stretch. When something swells inside, the pressure goes up. Here it is 8 mmHg.'},
    {t: 'Swelling in a closed box', d: '<b>What you see:</b> the pressure in the box is 38. The pulse can still be felt.<br><b>What causes it:</b> a broken shin bone, crushing, a tight cast, burns, bleeding on blood thinners, or an artery that was just opened again.<br><b>At the bedside:</b> the first sign is <b>pain that is far too strong</b> and does not get better with opioids. Moving the toes for the patient makes it much worse.'},
    {t: 'The veins close first', d: '<b>What you see:</b> the veins are pressed flat. The pressure is 50, only <b>24</b> below the diastolic pressure.<br><b>Why it gets worse by itself:</b> blood comes in but cannot leave, so it swells more.<br><b>The number to know:</b> diastolic pressure minus the pressure in the box. <b>Below 30</b> means operate.<br><b>Common mistake:</b> "the pulse is there, so it is fine". The big artery stays open almost until the end.'},
    {t: 'Muscle and nerve die', d: '<b>What you see:</b> the muscles are dark, and the nerve gets no blood.<br><b>The time you have:</b> numbness between the first two toes after about an hour, dead muscle after <b>4 to 6 hours</b>.<br><b>Late signs:</b> paralysis, a cold foot, no pulse. Do not wait for them.<br><b>What follows:</b> potassium and myoglobin damage heart and kidneys. In a sedated patient nobody reports the pain, so feel the leg and measure the pressure.'}],
  tx: {on: 'Open all four boxes', d: '<b>What changes:</b> two long cuts through skin and fascia, the muscle bulges out and gets blood again.<br><b>At once, before surgery:</b> open cast and bandages <b>down to the skin</b>, hold the leg at the <b>level of the heart</b> (not higher), give oxygen, treat low blood pressure.<br><b>Do not use</b> ice or a nerve block that hides the pain.<br><b>Afterward:</b> the wounds stay open for days. Watch potassium, CK and urine.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#140c10', '#050304');
    const sw = G.on(1) * (1 - G.tx), ven = G.on(2) * (1 - G.tx), dead = G.on(3) * (1 - G.tx), tx = G.tx;
    const cx = 420, cy = 300, R = 240;
    const EL = (a, b, q, s, w = 2) => { ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, G.TAU); ctx.fillStyle = q; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.stroke(); } };
    EL(268, 256, '#c8886c', '#f0c4a8', 4); EL(258, 246, '#ecc878'); for (let i = 0; i < 300; i++) { const a = i * 2.4, q = .885 + G.hash(i) * .1; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 258 * q, cy + Math.sin(a) * 246 * q, 8, 7, 0, 0, G.TAU); ctx.fillStyle = i % 2 ? '#f6dc98' : '#e8c070'; ctx.fill(); ctx.strokeStyle = 'rgba(170,120,50,.5)'; ctx.lineWidth = 1; ctx.stroke(); } EL(226, 214, '#d8a890', '#fbf4e6', 5);
    const s0 = 1 + sw * .06, dc = G.mix('#b84a48', '#5a3a4a', dead), comps = [['Superficial posterior', cx - 14, cy + 124, 178 * s0, 76 * s0, .02, 170, 560], ['Deep posterior', cx - 26, cy + 14, 142 * s0, 46 * s0, -.06, 90, 90], ['Lateral', cx + 172, cy + 8, 44 * s0, 74 * s0, .12, 800, 372], ['Anterior', cx + 96, cy - 118, 104 * (1 + sw * .1), 62 * (1 + sw * .14), .42, 690, 40]]; ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 226, 214, 0, 0, G.TAU); ctx.clip(); ctx.strokeStyle = '#f4ecdc'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - 40, cy - 80); ctx.lineTo(cx + 116, cy - 14); ctx.stroke(); comps.forEach(([n, x, y, rx, ry, a], i) => G.muscut(x, y, rx, ry, a, {col: i === 3 ? dc : G.mix('#b84a48', '#5a3a4a', dead * .7), seed: i + 2, lw: 4 + sw * 2})); ctx.restore();
    ctx.save(); ctx.translate(cx - 86, cy - 104); ctx.rotate(-.5); G.bonering(0, 0, 76, .8); ctx.restore(); G.bonering(cx + 122, cy - 12, 26, .9); G.label(cx - 86, cy - 104, 'Tibia', 200, 24, {fs: 16}); G.label(cx + 122, cy - 12, 'Fibula', 860, 330, {fs: 16}); comps.forEach(([n, x, y, rx, ry, a, lx, ly]) => G.label(x + (n === 'Anterior' ? 30 : 0), y - (n === 'Anterior' ? 20 : 0), n, lx, ly, {fs: 16}));
    // vessels: artery stays open, vein collapses, capillaries stop
    const vx = cx + 78, vy = cy - 74; G.artery(vx, vy, 13, .2); ctx.fillStyle = '#8a80d0'; ctx.beginPath(); ctx.ellipse(vx + 24, vy + 7, 12, 2.5 + 9 * (1 - ven * .85), 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#2a2070'; ctx.beginPath(); ctx.ellipse(vx + 24, vy + 7, 9, .8 + 6.5 * (1 - ven * .9), 0, 0, G.TAU); ctx.fill(); G.dot(vx - 21, vy - 4, 8, '#8a6a30', 0); G.dot(vx - 21, vy - 4, 6.4, '#f2e0a0', 0); for (const [X, Y, r] of [[-60, 66, 11], [30, 66, 10]]) { G.artery(cx + X, cy + X * 0 + 58, r, .2); ctx.fillStyle = '#7a70c8'; ctx.beginPath(); ctx.ellipse(cx + X + 20, cy + 60, 9, 7, 0, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#2a2070'; ctx.beginPath(); ctx.ellipse(cx + X + 20, cy + 60, 6, 4.5, 0, 0, G.TAU); ctx.fill(); }
    G.label(vx, vy, 'Artery, still open', 760, 120, {fs: 16}); G.label(vx + 24, vy + 7, ven > .3 ? 'Vein pressed flat' : 'Veins', 760, 160, {fs: 16, col: ven > .3 ? '#ffb0a0' : '#e8f6fa'}); G.label(vx - 21, vy - 4, dead > .3 ? 'Nerve without blood' : 'Nerve', 760, 200, {fs: 16});
    G.flow(18, 7, (u, i) => [cx + 60 + Math.cos(i) * 40 + u * 60, cy - 130 + Math.sin(i * 2) * 34], .4 * (1 - ven * .95), (x, y, i) => G.rbc(x, y, 5, i, '#c8242c', 1 - ven * .8));
    if (sw > .05) for (let i = 0; i < 12; i++) G.arrow(cx + 96 + Math.cos(i / 12 * G.TAU) * 56, cy - 118 + Math.sin(i / 12 * G.TAU) * 34, cx + 96 + Math.cos(i / 12 * G.TAU) * 94, cy - 118 + Math.sin(i / 12 * G.TAU) * 58, '#ffd070', 2, sw * .7);
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.setLineDash([12, 8]); ctx.beginPath(); ctx.moveTo(cx + 230, cy - 120); ctx.lineTo(cx + 250, cy + 30); ctx.moveTo(cx - 200, cy + 40); ctx.lineTo(cx - 190, cy + 180); ctx.stroke(); ctx.restore(); G.label(cx + 240, cy - 50, 'Cuts open the box', 760, 300, {fs: 16, col: '#c8f0ff', a: tx}); }
    const cp = Math.round(8 + sw * 30 + ven * 12), dia = 74, dp = dia - cp;
    G.readout(740, 400, 240, [['Compartment ' + cp + ' mmHg', cp > 30 ? '#ff6060' : '#5fe08a'], ['Diastolic BP ' + dia], ['Difference ' + dp + (dp < 30 ? ': operate' : ''), dp < 30 ? '#ff6060' : '#5fe08a'], ['Pulse ' + (dead > .5 ? 'often still present' : 'present'), '#9fb3c2']], 17);
  }});
S.push({id: 'starling', sim: 'vascular', lv: 'Cell', title: 'Capillary: why fluid leaks out (edema)', zout: null,
  kw: /edema|edema|swell|starling|albumin|capillary|nephrotic|heart failure|venous hypert|cvi|venous ulcer|leak|lymph/i,
  steps: [
    {t: 'Push and pull', d: '<b>What you see:</b> the smallest vessel, a <b>capillary</b>, in the middle of tissue. Water is pushed out, and yellow <b>albumin</b> holds it back. Below runs a green <b>lymph vessel</b>.<br><b>The two forces:</b> blood pressure pushes out (35), albumin pulls in (25).<br><b>Good to know:</b> a little always leaks out. The lymph vessel carries it back, up to several liters a day. Edema starts when it cannot keep up.'},
    {t: 'Too much push', d: '<b>What you see:</b> the pressure in the capillary is 50, and much more water comes out.<br><b>Causes:</b> a weak heart, a clot in a leg vein, leaking vein valves, too much fluid, some blood pressure tablets (<b>amlodipine</b>).<br><b>At the bedside:</b> press for 5 seconds. A dent that stays is <b>pitting edema</b>. <b>Both</b> legs suggest heart, kidney or liver. <b>One</b> leg suggests a clot or infection. In a patient lying in bed look at the lower back.'},
    {t: 'Too little pull', d: '<b>What you see:</b> only a few albumin molecules are left, and the pull is 13.<br><b>Causes:</b> the kidney loses protein, the liver makes too little, severe inflammation.<br><b>At the bedside:</b> swollen eyelids in the morning suggest the kidney. Low albumin in a sick patient is mostly a sign of <b>inflammation</b>, not of poor food. Giving albumin into a vein helps only for hours, except in liver disease.'},
    {t: 'A leaking wall', d: '<b>What you see:</b> gaps in the wall. The albumin itself escapes and holds water <b>in the tissue</b>.<br><b>Causes:</b> sepsis, burns, a severe allergic reaction, pancreatitis.<br><b>At the bedside:</b> the patient is swollen and still has too little blood in the vessels. A swollen body does <b>not</b> mean enough fluid. Give small amounts and check the effect each time.'}],
  tx: {on: 'Lower the pressure in the vein', d: '<b>Weak heart:</b> <b>furosemide</b>, less salt, daily weight. More than 2 to 3 lb in a day or 5 lb in a week: call.<br><b>Clot:</b> blood thinner. <b>Weak valves:</b> compression and legs up.<br><b>Before compression:</b> check the pulses in the foot. With narrow arteries it can cost the leg.<br><b>What does not help:</b> furosemide for edema caused by amlodipine. Lower the dose or add an ACE inhibitor.<br><b>Leaking wall:</b> treat the cause.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#10121a', '#040507');
    const hp = G.on(1) * (1 - G.tx), alb = G.only(2) + G.on(3) * 0, leak = G.on(3), tx = G.tx;
    const y = 260, r = 60;
    // interstitium
    ctx.fillStyle = G.mix('#1c2430', '#24405a', (hp + leak) * .5); ctx.fillRect(0, 0, 1000, 600); G.tissue(0, 0, 1000, 600, G.mix('#7a4e52', '#6a6a80', (hp + leak) * .4), 5, 130, .8);
    // capillary tube tapering
    G.tube(60, 940, y, r, {wall: '#e8a0a8', lum: '#4a1218', wt: 14});
    for (let i = 0; i < 9; i++) { const gx = 100 + i * 100; ctx.fillStyle = '#1c2430'; if (leak > .1) { ctx.fillRect(gx, y - r - 14, 8 * leak, 14); ctx.fillRect(gx, y + r, 8 * leak, 14); } }
    // glycocalyx
    for (let x = 70; x < 930; x += 10) for (const s of [-1, 1]) { ctx.strokeStyle = G.rgba('#9af0d0', .7 * (1 - leak * .8)); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + s * (r - 2)); ctx.lineTo(x + Math.sin(G.t * 2 + x) * 2, y + s * (r - 12)); ctx.stroke(); }
    G.label(150, y - r + 8, 'Sugar coat', 150, 120, {fs: 16, a: 1 - leak * .6});
    G.flow(20, 3, (u, i) => [60 + u * 880, y + ((i * 19) % 80) - 40], .2, (x, yy, i) => G.rbc(x, yy, 12, i));
    // albumin
    const na = Math.round(26 * (1 - alb * .6)); for (let i = 0; i < na; i++) G.protein(80 + hash(i) * 840, y - 42 + hash(i + 5) * 84, 10, '#f0d070', {seed: 3});
    G.label(300, y + 10, alb > .3 ? 'Little albumin' : 'Albumin', 300, 400, {fs: 16, col: '#ffe090'});
    // fluid out arrows (arterial end) and back in
    const out = .5 + hp * .9 + leak * .6 + alb * .2;
    for (let i = 0; i < 5; i++) { G.arrow(150 + i * 70, y - r - 16, 150 + i * 70, y - r - 40 - out * 40, '#80c8ff', 3, .9); G.arrow(150 + i * 70, y + r + 16, 150 + i * 70, y + r + 40 + out * 40, '#80c8ff', 3, .9); }
    for (let i = 0; i < 3; i++) G.arrow(680 + i * 80, y + r + 70, 680 + i * 80, y + r + 22, '#80c8ff', 2, Math.max(.15, .7 - alb * .5 - leak * .4));
    G.swarm(Math.round(20 + out * 30), 4, 60, 40, 880, 120, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7)); G.swarm(Math.round(20 + out * 30), 8, 60, 400, 880, 130, (x, yy) => G.dot(x, yy, 3, '#80c8ff', 3, .7));
    if (leak > .05) G.swarm(14, 12, 100, 420, 800, 100, (x, yy) => G.protein(x, yy, 10, '#f0d070', {seed: 3, a: leak}));
    // lymphatic
    G.duct([[90, 556], [300, 540], [520, 560], [740, 558], [1010, 534]], 15, {wall: '#a8c878', lum: '#3a4a28', wt: 8, cap: 'round'}); G.label(800, 555, 'Lymph vessel', 820, 500, {fs: 16, col: '#d0f0a0'});
    G.text(160, 40, 'Arterial end', {fs: 14, col: '#ff9080'}); G.text(860, 40, 'Venous end', {fs: 14, col: '#a0a0ff'});
    const P = Math.round(35 + hp * 15), O = Math.round(25 - alb * 12 - leak * 6);
      G.readout(740, 360, 240, [['Push out ' + P + ' mmHg', P > 40 ? '#ffb03a' : '#cfdbe4'], ['Pull in ' + O + ' mmHg', O < 20 ? '#ffb03a' : '#cfdbe4'], [(P - O > 14 ? 'Edema forming' : 'Balanced: lymph keeps up'), P - O > 14 ? '#ff7060' : '#5fe08a']], 16);
  }});
S.push({id: 'vein-valve', sim: 'vascular', lv: 'Tissue', title: 'Calf muscle pump, failing valves and varicose veins', zout: null,
  kw: /varicose|venous insuff|venous ulcer|cvi|reflux|saphenous|thrombophleb|compression|post.?thrombotic|ablat/i,
  steps: [
    {t: 'The calf is a second heart', d: '<b>What you see:</b> a leg vein between two calf muscles, with two valves, and healthy skin on the right.<br><b>How it works:</b> the muscle squeezes the vein, the valve opens, blood goes up. When the muscle rests, the valve closes.<br><b>The effect:</b> while walking, the pressure at the ankle falls from about 90 to 30.'},
    {t: 'The valve leaks', d: '<b>What you see:</b> the flaps no longer meet, and blood falls back down. The pressure at the ankle is 85.<br><b>Why:</b> the vein has been stretched (family, pregnancies, standing at work, weight) or a former clot scarred the valve.<br><b>What the patient feels:</b> heavy, tired legs in the evening, better in the morning and with the legs up. With narrow <b>arteries</b> it is the other way round: hanging the leg down helps.'},
    {t: 'Varicose veins and damaged skin', d: '<b>What you see:</b> the vein under the skin is thick and twisted. The skin is brown and has an open ulcer.<br><b>Why brown:</b> red cells are pressed out and leave iron behind.<br><b>Tell ulcers apart:</b> from <b>veins</b>: above the <b>inner</b> ankle, flat, wet, little pain. From <b>arteries</b>: on toes or heel, deep, pale, very painful. From <b>diabetes</b>: on the sole, without pain.'}],
  tx: {on: 'Compression, then close the vein', d: '<b>What changes:</b> the stocking presses the vein narrower, the flaps meet again and the pump works.<br><b>First:</b> measure the ankle pressure. Compression of 30 to 40 mmHg only if the ratio of ankle to arm is <b>above 0.8</b>. Below 0.5 never.<br><b>Put it on</b> in the morning before getting up.<br><b>Close the vein</b> with heat or glue early. Ulcers heal faster.<br><b>Bleeding from a varicose vein:</b> leg up and press. It stops.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#10101a', '#040407');
    const fail = G.on(1) * (1 - G.tx * .8), skin = G.on(2) * (1 - G.tx * .6), tx = G.tx;
    const ph = (G.t * .5) % 1, squeeze = ph < .45 ? Math.sin(ph / .45 * Math.PI) : 0, up = squeeze > .05;
    const x = 380, w0 = 46 + fail * 30 - tx * 14;
    // calf muscle
    for (const s of [-1, 1]) { const X = x + s * (w0 + 84 - squeeze * 18), W = 58 + squeeze * 16, mp = () => { ctx.beginPath(); ctx.moveTo(X, -20); ctx.bezierCurveTo(X - W * 1.35, 130, X - W * 1.2, 430, X - 8, 620); ctx.lineTo(X + 8, 620); ctx.bezierCurveTo(X + W * 1.2, 430, X + W * 1.35, 130, X, -20); ctx.closePath(); }; mp(); const g = ctx.createLinearGradient(X - W, 0, X + W, 0); g.addColorStop(0, '#7a2028'); g.addColorStop(.4, '#d0645e'); g.addColorStop(1, '#8a2a30'); ctx.fillStyle = g; ctx.fill(); ctx.save(); mp(); ctx.clip(); for (let i = -7; i <= 7; i++) { ctx.strokeStyle = i % 2 ? 'rgba(255,196,180,.4)' : 'rgba(80,10,18,.5)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X, -20); ctx.bezierCurveTo(X + i * W * .19, 130, X + i * W * .17, 430, X + i, 620); ctx.stroke(); } for (let y = 40; y < 560; y += 9) { ctx.strokeStyle = 'rgba(90,14,24,.16)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - W, y); ctx.lineTo(X + W, y + 3); ctx.stroke(); } ctx.restore(); mp(); ctx.strokeStyle = '#e8c8bc'; ctx.lineWidth = 2.5; ctx.stroke(); }
    G.label(x + w0 + 60, 150, up ? 'Calf muscle squeezes' : 'Calf muscle rests', 640, 90, {fs: 16});
    // deep vein
    const w = w0 - squeeze * 14; G.duct([[x, -20], [x, 200], [x, 400], [x, 620]], w, {wall: '#8a80c8', lum: '#241848', wt: 13});
    // valves at y 180, 380
    for (const vy of [160, 360]) { const closed = !up; const gap = closed ? fail * w * .9 : w * .8; ctx.strokeStyle = '#5a4a90'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(222,212,246,.94)';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * w, vy + 40); ctx.bezierCurveTo(x + s * w * .7, vy + 34, x + s * (gap / 2 + 6), vy + 20, x + s * gap / 2, vy - (closed ? 26 : 56)); ctx.bezierCurveTo(x + s * (gap / 2 + 14), vy + 2, x + s * w * .82, vy + 14, x + s * w, vy + 22); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      G.label(x + w, vy, closed ? (fail > .3 ? 'Valve leaks' : 'Valve closed') : 'Valve open', 150, vy - 20, {fs: 16, col: closed && fail > .3 ? '#ffb0a0' : '#e8f6fa'}); }
    // blood moving
    const dir = up ? -1 : (fail > .3 ? 1 : 0); G.flow(18, 5, (u, i) => [x - w + 10 + ((i * 13) % Math.max(10, 2 * w - 20)), dir < 0 ? 560 - u * 520 : 40 + u * 520], dir ? .5 : .02, (xx, yy, i) => G.rbc(xx, yy, 9, i, '#6a2a5a'));
    G.arrow(x, 300, x, dir < 0 ? 200 : dir > 0 ? 400 : 300, dir > 0 ? '#ff8060' : '#80c8ff', 4, dir ? .9 : 0);
    // skin panel
    ctx.save(); ctx.beginPath(); ctx.roundRect(690, 240, 285, 300, 14); ctx.clip(); ctx.save(); ctx.translate(560, 250); ctx.scale(.62, .62); G.skin(20, 480, {}); ctx.restore(); if (skin > .05) { ctx.fillStyle = G.rgba('#5a2c14', .42 * skin); ctx.fillRect(690, 262, 285, 90); G.pipe([[690, 470], [740, 420], [780, 476], [820, 420], [860, 474], [905, 420], [980, 452]], 9 + skin * 6, '#8a80d0', '#2a1c60'); const u = 66 * skin; ctx.fillStyle = '#1a0a0c'; ctx.beginPath(); ctx.moveTo(840 - u, 236); ctx.quadraticCurveTo(840 - u * .8, 300, 840, 304 + 26 * skin); ctx.quadraticCurveTo(840 + u * .8, 300, 840 + u, 236); ctx.fill(); ctx.strokeStyle = '#c84a50'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#f0c890'; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); ctx.strokeStyle = '#5a4048'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(690, 240, 285, 300, 14); ctx.stroke();
    if (skin > .05) { G.swarm(34, 6, 700, 290, 260, 60, (xx, yy) => G.dot(xx, yy, 4, '#7a3a14', 0, skin)); G.label(840, 316, 'Open ulcer', 830, 570, {fs: 16, col: '#ffd0a0', a: skin}); G.label(730, 320, 'Brown skin', 800, 210, {fs: 16, a: skin});
}
    else G.text(830, 562, 'Healthy skin', {fs: 14});
    if (tx > .05) { ctx.save(); ctx.globalAlpha = tx * .5; ctx.fillStyle = '#c8d8e8'; for (let k = 0; k < 10; k++) ctx.fillRect(x - w0 - 140, 60 + k * 50, 2 * (w0 + 140), 6); ctx.restore(); G.label(x - w0 - 120, 520, 'Stocking presses', 140, 560, {fs: 16, col: '#c8f0ff', a: tx}); }
    const p = Math.round(up ? 30 : 30 + fail * 55); G.readout(700, 30, 260, [['Ankle vein pressure ' + p, p > 60 ? '#ff7060' : '#5fe08a']], 17);
  }});
S.push({id: 'gca-wall', sim: 'vascular', lv: 'Tissue', title: 'Giant cell arteritis: inflammation closes the artery', zout: null,
  kw: /giant cell|arteritis|temporal|takayasu|vasculitis|polyarteritis|jaw claud|polymyalgia|steroid/i,
  steps: [
    {t: 'An artery at the temple', d: '<b>What you see:</b> the artery in front of the ear, cut across: outer layer, muscle, a wavy elastic layer, and the open middle.<br><b>Why this artery:</b> the disease loves arteries of this size, above all branches to the scalp, jaw and <b>eye</b>.<br><b>Good to know:</b> CRP is 5 and ESR 10, both normal.'},
    {t: 'The immune system attacks', d: '<b>What you see:</b> white cells move from outside into the wall. CRP jumps to 100 and ESR to 90.<br><b>Who gets it:</b> only people <b>over 50</b>, mostly over 70, more often women.<br><b>What the patient feels:</b> a new headache, tired, weight loss, slight fever. About half also have stiff painful shoulders and hips in the morning (<b>polymyalgia rheumatica</b>).'},
    {t: 'Giant cells break the elastic layer', d: '<b>What you see:</b> big purple <b>giant cells</b> with many nuclei lie along the broken elastic layer.<br><b>What it does:</b> the injured wall sends out growth signals, and the lining starts to thicken.<br><b>Ask three questions:</b> Does your <b>jaw</b> hurt when chewing? Does <b>combing</b> hurt? Did you <b>see</b> double or lose vision for a moment? A yes over age 50 means: act today.'},
    {t: 'The artery closes', d: '<b>What you see:</b> the thick lining leaves only a tiny opening. The flow is 15%.<br><b>What it means:</b> when the artery to the optic nerve closes, the eye goes <b>blind within minutes</b>, without pain, and usually forever. Without treatment the other eye often follows within 1 to 2 weeks.<br><b>At the bedside:</b> sudden loss of vision over age 50: always ask about headache and jaw pain, and test CRP and ESR at once.'}],
  tx: {on: 'Steroids today, proof later', d: '<b>Start at once:</b> <b>prednisone</b> 40 to 60 mg a day. With vision problems <b>methylprednisolone</b> 500 to 1,000 mg into a vein for 3 days.<br><b>Do not wait</b> for the biopsy. It stays useful for about 2 weeks after the start.<br><b>To need less steroid:</b> <b>tocilizumab</b>. After that CRP is always low, even in an attack.<br><b>Protect:</b> bones (vitamin D, bisphosphonate), stomach, sugar.<br><b>Remember:</b> the headache gets better within 1 to 3 days. If not, doubt the diagnosis.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#140c12', '#050305');
    const inf = G.on(1) * (1 - G.tx * .8), gc = G.on(2) * (1 - G.tx * .6), clos = G.on(3) * (1 - G.tx * .5), tx = G.tx;
    const cx = 380, cy = 300, R = 230;
    ctx.fillStyle = '#dcb498'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, G.TAU); ctx.fill(); for (let i = 0; i < 260; i++) { const a = hash(i * 3) * G.TAU, q = R - 48 + hash(i * 7) * 46, w = .1 + hash(i) * .16; ctx.strokeStyle = i % 3 ? 'rgba(255,240,222,.6)' : 'rgba(140,86,60,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, q, a, a + w); ctx.stroke(); } G.label(cx - R + 20, cy, 'Outer layer', 80, 80, {fs: 16});
    ctx.fillStyle = '#8a2c38'; ctx.beginPath(); ctx.arc(cx, cy, R - 50, 0, G.TAU); ctx.fill(); for (let j = 0; j < 3; j++) { const q = R - 60 - j * 18, n = 20 - j * 2; for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * G.TAU; G.spindle(cx + Math.cos(a) * q, cy + Math.sin(a) * q, G.TAU * q / n * .6, 10, {rot: a + Math.PI / 2, sq: .3}); } } G.label(cx, cy - R + 75, 'Muscle layer', 500, 50, {fs: 16});
    ctx.strokeStyle = gc > .4 ? '#c8b080' : '#f0e0a8'; ctx.lineWidth = 6; ctx.setLineDash(gc > .1 ? [18 - gc * 10, 6 + gc * 14] : []); ctx.beginPath(); ctx.arc(cx, cy, R - 110, 0, G.TAU); ctx.stroke(); ctx.setLineDash([]);
    G.label(cx + R - 110, cy, gc > .3 ? 'Elastic layer broken' : 'Elastic layer', 760, 300, {fs: 16});
    const lr = (R - 120) * (1 - clos * .78); ctx.fillStyle = '#e8c4b0'; ctx.beginPath(); ctx.arc(cx, cy, R - 114, 0, G.TAU); ctx.fill(); for (let i = 0; i < 90; i++) { const q = lr + hash(i * 3) * (R - 116 - lr), a = hash(i * 7) * G.TAU; ctx.strokeStyle = i % 2 ? 'rgba(255,246,236,.6)' : 'rgba(160,96,80,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, q, a, a + .3); ctx.stroke(); }
    ctx.fillStyle = '#4a0a14'; ctx.beginPath(); ctx.arc(cx, cy, lr, 0, G.TAU); ctx.fill(); { const n = Math.max(8, Math.round(lr / 6)); for (let i = 0; i < n; i++) { const a = i / n * G.TAU; ctx.save(); ctx.translate(cx + Math.cos(a) * lr, cy + Math.sin(a) * lr); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#f0b8b4'; ctx.beginPath(); ctx.ellipse(0, 0, G.TAU * lr / n * .52, 5.5, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#8a3a4a'; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#5a3490'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.4, 0, 0, G.TAU); ctx.fill(); ctx.restore(); } } if (clos > .2) G.label(cx, cy - lr - (R - 114 - lr) / 2, 'Thick lining', 760, 220, {fs: 16, col: '#ffd0a0'});
    G.flow(Math.round(4 + 14 * (1 - clos)), 3, (u, i) => [cx + Math.cos(i * 2.3) * lr * .6 * u, cy + Math.sin(i * 2.3) * lr * .6 * u], .3, (x, y, i) => G.rbc(x, y, 10, i));
    // vasa vasorum + dendritic cells
    for (let i = 0; i < 8; i++) { const a = i / 8 * G.TAU; G.dot(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18), 5, '#c01a28'); }
    if (inf > .02) { G.swarm(Math.round(34 * inf), 5, cx - R, cy - R, 2 * R, 2 * R, (x, y, i) => { const d = Math.hypot(x - cx, y - cy); if (d < R - 20 && d > R - 120 - clos * 60) i % 2 ? G.wbc(x, y, 11, inf, '#d0e0ff') : G.dot(x, y, 6, '#9ab0ff', 4, inf); });
      G.label(cx - R + 60, cy + 120, 'White cells', 80, 540, {fs: 16, col: '#c0d0ff', a: inf}); G.swarm(14, 9, 40, 40, 920, 520, (x, y) => G.ion(x, y, 'IL-6', '#ffa060', 13, inf * .7)); }
    if (gc > .02) for (let i = 0; i < 6; i++) { const a = i / 6 * G.TAU + .3, x = cx + Math.cos(a) * (R - 110), y = cy + Math.sin(a) * (R - 110); G.cell(x, y, 32, 26, {fill: '#d8b8d8', edge: '#7a4a90', nuc: false, alpha: gc, seed: i + 50, org: 0}); for (let k = 0; k < 11; k++) { const b = k / 11 * 5 + .6; G.dot(x + Math.cos(b) * 21, y + Math.sin(b) * 16, 4.4, '#5a2a90', 0, gc); } }
    if (gc > .1) G.label(cx + Math.cos(.3) * (R - 110), cy + Math.sin(.3) * (R - 110), 'Giant cells', 760, 380, {fs: 16, col: '#e0d0ff', a: gc});
    const cr = Math.round(5 + inf * 95 * (1 - tx * .9)), esr = Math.round(10 + inf * 80 * (1 - tx * .7)), fl = Math.round(100 * (1 - clos * .85));
    G.readout(720, 440, 260, [['CRP ' + cr + '  ESR ' + esr, cr > 20 ? '#ffb03a' : '#5fe08a'], ['Blood flow ' + fl + '%', fl < 40 ? '#ff6060' : '#5fe08a'], [fl < 40 ? 'Risk: sudden blindness' : 'Vision safe so far', fl < 40 ? '#ff9080' : '#cfdbe4']], 17);
  }});
S.push({id: 'hit-cell', sim: 'vascular', lv: 'Cell', title: 'Heparin-induced thrombocytopenia: low platelets, more clots', zout: null,
  kw: /\bhit\b|heparin.?induced|thrombocytop|argatroban|pf4|4t score|platelet fall/i,
  steps: [
    {t: 'Heparin sticks to a platelet protein', d: '<b>What you see:</b> yellow platelets float in the blood. The gold protein <b>PF4</b> comes from them, and the blue <b>heparin</b> chain wraps around it.<br><b>Why it matters:</b> together they form a shape that the body does not know.<br><b>Good to know:</b> this is more common with ordinary heparin than with enoxaparin. Even small amounts for flushing a line are enough.'},
    {t: 'The body makes antibodies', d: '<b>What you see:</b> purple antibodies sit on the pairs of PF4 and heparin. The platelets are still 240,000.<br><b>When:</b> <b>5 to 10 days</b> after the start, or within a day if the patient had heparin in the last 3 months.<br><b>At the bedside:</b> this is why platelets are checked every 2 to 3 days from day 4 to 14. Not every antibody causes disease.'},
    {t: 'The antibodies switch platelets on', d: '<b>What you see:</b> the platelets are star-shaped and glow, and many are gone. The count falls to 96,000, by <b>more than half</b>.<br><b>How to judge it, the 4 T:</b> how far did it fall (<b>thrombocytopenia</b>), <b>timing</b> day 5 to 10, new <b>thrombosis</b>, no other (<b>oTher</b>) cause. 0 to 3 points: very unlikely. 4 or more: stop heparin and test.<br><b>Common mistake:</b> waiting until the count is below 100,000. The <b>fall</b> counts.'},
    {t: 'Few platelets, but clots', d: '<b>What you see:</b> a large clot, although platelets are low.<br><b>Why:</b> switched-on platelets set off large amounts of <b>thrombin</b>.<br><b>What follows:</b> about half get a clot: leg veins, lungs, but also arteries of the leg or brain, and black skin where heparin was injected. Bleeding is rare.<br><b>Remember:</b> low platelets <b>and</b> a new clot on heparin is this disease until proven otherwise.'}],
  tx: {on: 'Stop all heparin, give another blood thinner', d: '<b>Stop everything:</b> infusion, injections, flushes, coated catheters. Write it down as an <b>allergy</b>.<br><b>Stopping alone is not enough:</b> start <b>argatroban</b> (kidneys fail), <b>bivalirudin</b> (liver fails) or fondaparinux. Later apixaban or rivaroxaban.<br><b>No warfarin</b> until platelets are above 150,000. It can cause dead skin and limbs.<br><b>No platelet transfusion</b> unless there is serious bleeding.<br><b>How long:</b> 4 weeks, with a clot 3 months.', at: 2},
  draw(G) { const {ctx} = G, tx = G.tx, ab = G.on(1), act = G.on(2) * (1 - tx * .85), thr = G.on(3) * (1 - tx * .85), hep = 1 - tx; G.bg('#5a1420', '#2a060e');
    const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#6a1822'); g.addColorStop(.5, '#4a0e18'); g.addColorStop(1, '#5a141e'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 600);
    G.flow(13, 21, (u, i) => [u * 1120 - 60, 60 + hash(i * 3) * 360], .05, (x, y, i) => { ctx.save(); ctx.globalAlpha *= .75; G.rbc(x, y, 30, i * .7, '#b8242e'); ctx.restore(); });
    G.wallcut(520, false, {h: 90, skip: x => act > .4 && x > 640 && x < 900});
    const arm = (x, y, a, k = 1) => { ctx.save(); ctx.globalAlpha *= G.clamp(a); ctx.translate(x, y); ctx.scale(k, k); for (const [w, c] of [[13, '#4a2a7a'], [9, '#b99af0']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -14); ctx.moveTo(0, -14); ctx.lineTo(-17, 6); ctx.moveTo(0, -14); ctx.lineTo(17, 6); ctx.stroke(); } ctx.restore(); };
    // PF4 (gold protein) with a chain of heparin around it, an antibody on top
    const cpx = (x, y, k, a) => { if (a < .03) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k); for (const [dx, dy, s] of [[-17, -8, 3], [15, -12, 5], [0, 14, 7]]) G.protein(dx, dy, 21, '#e8b84a', {seed: s}); if (hep > .05) { ctx.globalAlpha *= hep; ctx.lineCap = 'round'; for (const [w, c] of [[11, '#0f5a78'], [7, '#7fdcf4']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-50, 14); ctx.bezierCurveTo(-34, -44, -6, 34, 10, -6); ctx.bezierCurveTo(22, -40, 34, 26, 52, -8); ctx.stroke(); } } ctx.restore(); };
    const P = [[210, 230], [470, 330], [730, 200], [120, 420], [610, 440], [880, 380], [370, 130], [900, 110]];
    P.forEach(([x, y], i) => { const gone = i > 3 ? G.on(2) * (1 - tx * .7) : 0; if (gone > .97) return; const X = x + Math.sin(G.t * .5 + i * 2) * 7, Y = y + Math.cos(G.t * .4 + i) * 6; if (act > .1) G.glow(X, Y, 90, '#ffd166', .4 * act * (1 - gone)); G.platelet(X, Y, 46, act, 1 - gone); });
    [[262, 160, 1], [525, 262, 1.05], [782, 132, .95]].forEach(([x, y, k], i) => { const a = 1 - tx * .9, w = Math.sin(G.t * .5 + i * 2) * 7; cpx(x + w, y, k, a); if (ab > .05) arm(x + w, y - 30 - (1 - ab) * 80, ab * a, 1.25); });
    if (thr > .02) { G.clot(745, 430, 250, 105, .4 + thr * .6, 4); G.swarm(22, 7, 40, 60, 900, 300, (x, y) => G.dot(x, y, 7, '#ff9a5a', 8, thr)); }
    if (tx > .05) G.swarm(14, 15, 60, 60, 860, 360, (x, y) => G.dot(x, y, 9, '#7af0a0', 8, tx));
    G.label(210, 230, act > .4 ? 'Platelet, switched on' : 'Platelet', 95, 130, {fs: 17}); if (tx < .5) { G.label(262, 172, 'PF4', 400, 60, {fs: 17, col: '#ffe090'}); G.label(576, 254, 'Heparin', 660, 330, {fs: 17, col: '#a8e8fa', a: 1 - thr}); }
    if (ab > .3 && tx < .5) G.label(782, 72, 'Antibody', 640, 40, {fs: 17, col: '#d8c0ff', a: ab}); if (thr > .3) G.label(745, 430, 'Clot', 900, 290, {fs: 17, col: '#ffb0a0', a: thr}); if (tx > .4) G.label(500, 120, 'Argatroban, no heparin', 500, 40, {fs: 17, col: '#9ae6b4', a: tx});
    const s = G.step, plt = s < 2 ? 240 : Math.round(G.mix ? 96 + tx * 74 : 96), day = [5, 7, 8, 9][s]; G.readout(20, 500, 330, [['Platelets ' + plt + ',000 per µL', plt < 150 ? '#ffb03a' : '#7fe0a0'], [tx > .5 ? 'Heparin stopped' : 'Day ' + day + ' of heparin', '#ffffff']], 18);
  }});
})();
