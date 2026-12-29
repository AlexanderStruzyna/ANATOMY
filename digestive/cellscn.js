// Digestive close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'parietal', sim: 'digestive', lv: 'Cell', title: 'Stomach acid: the parietal cell, ulcers and PPIs', zout: null,
  kw: /stomach|gastric|acid|parietal|ulcer|pud|pantoprazole|omeprazole|ppi|famotidine|h2|h\. ?pylori|pylori|nsaid|gerd|reflux|upper gi bleed|ugib/i,
  steps: [
    {t: 'Gastric gland', d: 'Pits in the stomach lining lead into glands. <b>Parietal cells</b> make acid and intrinsic factor (for B₁₂); chief cells make pepsinogen; surface cells coat everything with <b>mucus and bicarbonate</b>, keeping the lining near pH 7 while the lumen is pH 1–2.'},
    {t: 'Three signals switch acid on', d: '<b>Histamine</b> (from ECL cells, H₂ receptor), <b>gastrin</b> (from G cells) and <b>acetylcholine</b> (vagus nerve, M₃ receptor) all stimulate the parietal cell. Histamine is the strongest amplifier.'},
    {t: 'The proton pump', d: 'The final step is the <b>H⁺/K⁺-ATPase</b> on the cell\'s lumen side: it swaps K⁺ in for H⁺ out using ATP, concentrating acid about a million-fold. Cl⁻ follows to make HCl. Bicarbonate leaves the other side into the blood (the "alkaline tide").'},
    {t: 'Ulcer: the defenses fail', d: '<b>NSAIDs</b> block prostaglandins that keep mucus, bicarbonate and blood flow up; <b>H. pylori</b> damages the lining and raises acid. Acid and pepsin then digest the wall. If the ulcer erodes into an artery (e.g. the gastroduodenal artery behind the duodenum) it bleeds.'}],
  tx: {on: 'IV pantoprazole (PPI)', d: 'PPIs are activated by acid in the parietal cell\'s canaliculus and bind the H⁺/K⁺ pump permanently, so acid stops until the cell makes new pumps (1–2 days). Raising gastric pH above about 6 also helps clots over a bleeding ulcer hold, because pepsin and acid dissolve clot. H₂ blockers (famotidine) block only the histamine signal, so they are weaker.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#2a1a16', '#0a0605');
    const sig = G.on(1), pump = G.on(2) * (1 - G.tx * .95), ulc = G.on(3), tx = G.tx, UX = 815, dip = x => ulc * 175 * Math.exp(-(((x - UX) / 78) ** 2));
    G.tissue(0, 220, 1000, 380, '#a85a58', 5, 240); G.gutwall(0, 520, 1000, {h: 190});
    // lumen with acid, mucus, surface cells
    ctx.fillStyle = '#5a5020'; ctx.fillRect(0, 0, 1000, 150);
    G.columnar(-10, 1010, 146, 74, 1, {w: 44, brush: 0, fill: '#e0a8a0', goblet: 1, blood: false, gone: i => ulc > .3 && Math.abs(-10 + i * 44 + 22 - UX) < 96});
    for (const [d, c] of [[0, 'rgba(214,234,240,.85)'], [16, 'rgba(236,248,252,.6)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 150); for (let x = 0; x <= 1000; x += 16) ctx.lineTo(x, 104 + d + Math.sin(x * .03 + G.t * .6 + d) * 5 + Math.min(46 - d, dip(x))); ctx.lineTo(1000, 150); ctx.fill(); }
    if (ulc > .05) { const pit = k => { ctx.beginPath(); ctx.moveTo(UX - 110, 146); ctx.bezierCurveTo(UX - 84, 150, UX - 70 * k, 340 * ulc * k, UX, 350 * ulc * k + 146 * (1 - ulc)); ctx.bezierCurveTo(UX + 70 * k, 340 * ulc * k, UX + 84, 150, UX + 110, 146); ctx.closePath(); }; ctx.save(); ctx.globalAlpha *= ulc; pit(1.06); ctx.fillStyle = '#e8d8a8'; ctx.fill(); pit(1); ctx.fillStyle = '#5a1a14'; ctx.fill(); ctx.restore(); G.pipe([[UX - 190, 372], [UX, 352], [UX + 200, 374]], 15 * ulc, '#c84a48', '#8a1420'); if (tx > .5) G.clot(UX, 330, 40, 24, tx); else G.flow(18, 3, u => [UX + Math.sin(u * 10 + 1) * 16 * u, 345 - u * 270], .45, (x, y, i) => G.rbc(x, y, 11, i, '#c02030', ulc)); G.label(UX, 332, tx > .5 ? 'Clot holds over the artery' : 'Ulcer eats into an artery', 870, 460, {fs: 13, col: '#ffb0a0'}); }
    G.text(30, 34, 'Stomach acid  pH ' + (pump > .5 ? '1.5' : tx > .5 ? '6' : '2'), {fs: 15, col: '#fff0a0', al: 'left'}); G.label(150, 118, 'Mucus and bicarbonate', 440, 32, {fs: 13});
    // the pit down to the parietal cell
    const px = 330, py = 390; ctx.fillStyle = '#5a5020'; ctx.beginPath(); ctx.moveTo(px - 18, 146); ctx.lineTo(px + 18, 146); ctx.lineTo(px + 15, py - 118); ctx.lineTo(px - 15, py - 118); ctx.fill();
    G.cell(px, py, 178, 124, {fill: '#eaa0a8', edge: '#a04060', org: 20, nr: .25, nx: -.52, ny: .3, seed: 3, wob: .015});
    // acid channel with finger folds
    const can = [[px, py - 124], [px + 6, py - 70], [px + 58, py - 34], [px + 46, py + 34]]; for (const [w, c] of [[40, '#a04a58'], [34, '#f6cfc8'], [22, '#6a5c22']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...can[0]); ctx.bezierCurveTo(...can[1], ...can[2], ...can[3]); ctx.stroke(); }
    const Bz = u => { const v = 1 - u, f = j => v ** 3 * can[0][j] + 3 * v * v * u * can[1][j] + 3 * v * u * u * can[2][j] + u ** 3 * can[3][j]; return [f(0), f(1)]; };
    for (let i = 0; i < 26; i++) { const p = Bz(i / 26), q = Bz(i / 26 + .02), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (i % 2 ? 1.57 : -1.57); ctx.strokeStyle = '#f6cfc8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14); ctx.lineTo(p[0] + Math.cos(a) * 5, p[1] + Math.sin(a) * 5); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const u = .1 + i * .19, p = Bz(u), q = Bz(u + .02), a = Math.atan2(q[1] - p[1], q[0] - p[0]), s = i % 2 ? 1 : -1, x = p[0] - Math.sin(a) * 17 * s, y = p[1] + Math.cos(a) * 17 * s; G.channel(x, y, {col: tx > .5 ? '#70808e' : '#40c0a0', open: pump * .9, ang: a + 1.57, h: 34, w: 26, x: tx > .5}); if (pump > .05) G.flow(3, i * 5 + 40, v => [x + (p[0] - x) * v * 2 - (1 - v) * Math.sin(a) * 22 * s, y + (p[1] - y) * v * 2 + (1 - v) * Math.cos(a) * 22 * s], .6, (ax, ay) => G.ion(ax, ay, 'H', '#ff6060', 8, pump)); }
    if (pump > .05) G.flow(16, 9, (u, i) => u < .6 ? Bz(1 - u / .6) : [px + (hash(i) - .5) * 24 * (u - .6) * 9, py - 124 - (u - .6) * 560], .16, (x, y) => G.ion(x, y, 'H', '#ff6060', 7, pump));
    G.label(px - 90, py + 36, 'Parietal cell', 85, 545, {fs: 13}); G.label(...Bz(.95), 'Acid channel', 590, 440, {fs: 13}); G.label(Bz(.3)[0] + 14, Bz(.3)[1], tx > .5 ? 'Pumps locked by the PPI' : 'Proton pump (H⁺/K⁺)', 590, 300, {fs: 13, col: tx > .5 ? '#7af0a0' : undefined});
    if (sig > .05) { for (const [n, c, x, lab] of [['His', '#c080ff', 220, 'Histamine'], ['Gas', '#60c0ff', 330, 'Gastrin'], ['ACh', '#ffd040', 440, 'Vagus nerve (ACh)']]) { G.recep(x, py + 118 - Math.abs(x - px) * .16, 1.57, sig, c); G.flow(4, x, u => [x + Math.sin(u * 6) * 10, 596 - u * 62], .3, (ax, ay) => G.ion(ax, ay, n, c, 11, sig)); G.label(x, 535, lab, x + (x < 300 ? -20 : x > 400 ? 70 : 0), 588, {fs: 13, a: sig}); } }
    if (tx > .05) G.swarm(9, 13, 250, 330, 90, 120, (x, y, i) => G.mol(x, y, 9, '#7af0a0', i, tx));
  }});
S.push({id: 'villus', sim: 'digestive', lv: 'Tissue', title: 'Small intestine villus: how food is absorbed', zout: null,
  kw: /small intestine|small bowel|villus|villi|absorb|malabsorp|celiac|celiac|jejun|ileum|duoden|tpn|enteral|feeding|diarrh/i,
  steps: [
    {t: 'Villi and microvilli', d: 'The small-bowel lining is folded into finger-like <b>villi</b>, each covered by enterocytes with a brush border of microvilli: together about 30 m² of surface. Each villus has a capillary network and a central lymph vessel, the <b>lacteal</b>.'},
    {t: 'Sugars and amino acids', d: 'Brush-border enzymes finish digestion. Glucose enters with sodium through <b>SGLT1</b> (the reason oral rehydration solution contains both), leaves via GLUT2 and goes to the portal vein → liver. Amino acids and small peptides follow similar sodium-linked routes.'},
    {t: 'Fats take the lymph route', d: 'Bile salts pack fats into micelles. Fatty acids enter the enterocyte, are rebuilt into triglycerides and packed into <b>chylomicrons</b>, which are too big for capillaries and enter the lacteal (lymph) instead, bypassing the liver.'},
    {t: 'Villous atrophy', d: 'In celiac disease (gluten-triggered T cells), severe infection, or after long periods without enteral feeding, villi flatten and crypts deepen. Surface area collapses → diarrhea, weight loss, iron/folate/B₁₂ and fat-soluble vitamin deficiencies.'}],
  tx: {on: 'Remove the trigger / feed the gut', d: 'A strict gluten-free diet lets villi regrow over months in celiac disease. In critical illness, early enteral feeding (even trickle feeds) keeps enterocytes fed and the gut barrier intact; enterocytes take much of their fuel straight from the lumen.', at: 3},
  draw(G) {
    const {ctx} = G; G.bg('#2a2414', '#141008');
    const sug = G.on(1), fat = G.on(2), atr = G.on(3) * (1 - G.tx * .8), base = 452;
    G.gutwall(0, 500, 1000, {h: 150});
    ctx.fillStyle = '#b8605c'; ctx.fillRect(0, base - 14, 1000, 62); G.tissue(0, base - 14, 1000, 62, '#c87a74', 3, 60);
    for (let i = 0; i < 6; i++) G.crypt(107 + i * 160, base - 12, 58, 40);
    const H = i => (330 - (i % 2) * 26) * (1 - atr * .8), W = 112;
    for (let i = 0; i < 7; i++) { const x = 30 + i * 158, h = H(i), t = G.villus(x, base, h, W, {fat, sick: atr * .3}), iw = W / 2 - 24;
      G.flow(5, i, u => u < .5 ? [x - iw * .6, base - u * 2 * (h - 44)] : [x + iw * .6, base - (1 - u) * 2 * (h - 44)], .1, (px, py) => G.rbc(px, py, 5.5, 0));
      if (sug > .05) G.flow(Math.round(5 * (1 - atr * .7)), i + 20, u => [x - W / 2 - 24 + u * 56, t + 70 + ((i * 37 + 40) % 120) * (h / 330) + u * 14], .25, (px, py) => G.dot(px, py, 5, '#60c0ff', 5, sug));
      if (fat > .05) G.flow(4, i + 37, u => [x, t + 66 + u * (h - 66)], .2, (px, py) => G.dot(px, py, 6, '#ffe060', 6, fat)); }
    G.label(188, base - H(1) + 24, 'Villus', 120, 30, {fs: 13}); G.label(188 - 19, 380, 'Capillary: sugar goes to the liver', 200, 575, {fs: 13}); G.label(504, 400, 'Lymph vessel: fat', 560, 575, {fs: 13});
    if (atr < .5) G.label(822 + 50, 230, 'Brush border (microvilli)', 850, 30, {fs: 13});
    if (sug > .05) G.swarm(18, 3, 30, 30, 940, 80, (x, y, i) => i % 2 ? G.ion(x, y, 'Glc', '#60c0ff', 10, sug) : G.ion(x, y, 'Na', '#4aa8e8', 9, sug));
    if (fat > .05) G.swarm(8, 9, 60, 60, 880, 60, (x, y, i) => { for (let k = 0; k < 12; k++) { const a = k / 12 * G.TAU + G.t * .2; ctx.strokeStyle = `rgba(150,200,120,${fat})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.stroke(); } G.dot(x, y, 8, '#ffe060', 6, fat); });
    if (fat > .3) G.label(520, 90, 'Bile-salt droplets carry fat', 480, 25, {fs: 13, a: fat});
    if (atr > .3) G.label(504, base - 50, 'Flattened villi: far less surface', 500, 250, {fs: 14, col: '#ffb0a0', a: atr});
  }});
S.push({id: 'portal-htn', sim: 'digestive', lv: 'Organ', title: 'Cutaway: cirrhosis, portal hypertension and varices', zout: null,
  kw: /cirrho|liver|hepat|portal|varice|ascites|encephalopath|lactulose|octreotide|tips|banding|sbp|albumin|jaundice|stellate|fibrosis/i,
  steps: [
    {t: 'Healthy liver lobule', d: 'Portal vein (nutrient-rich gut blood) and hepatic artery blood mix in the <b>sinusoids</b>, flow past plates of hepatocytes and drain to the central vein. Sinusoids are leaky and low-pressure (portal pressure 5–10 mmHg).'},
    {t: 'Injury activates stellate cells', d: 'Alcohol, viral hepatitis or fatty liver disease injure hepatocytes. <b>Stellate cells</b> in the space of Disse switch into collagen-making myofibroblasts. Scar bands form and the sinusoids lose their pores.'},
    {t: 'Nodules and rising pressure', d: 'Bands of fibrosis surround regenerating nodules (<b>cirrhosis</b>). Resistance to portal flow rises; once the portal–hepatic gradient exceeds <b>10 mmHg</b> collaterals open, and above <b>12</b> varices can bleed.'},
    {t: 'Varices, ascites, encephalopathy', d: 'Blood bypasses the liver through esophageal and gastric veins (varices), the umbilical vein (caput medusae) and rectal veins. Low albumin and high sinusoidal pressure push fluid into the abdomen (ascites). Gut ammonia skips the liver and reaches the brain (encephalopathy).'}],
  tx: {on: 'Octreotide, banding, TIPS', d: 'For a variceal bleed: octreotide constricts splanchnic vessels to lower portal inflow, endoscopic band ligation strangles the varix, ceftriaxone prevents infection, and transfusion is kept restrictive (Hb ~7) so portal pressure does not climb. TIPS creates a stent channel from portal to hepatic vein to decompress the system. Lactulose clears ammonia; non-selective beta-blockers prevent first bleeds.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#1a1210', '#060404');
    const inj = G.on(1), cir = G.on(2), comp = G.on(3), dec = G.tx, cx = 268, cy = 305, R = 232, sc = inj * .3 + cir * .7;
    G.lobule(cx, cy, R, sc); const res = cir * (1 - dec * .7);
    G.flow(34, 4, (u, i) => { const a = Math.floor(hash(i) * 6) * G.TAU / 6 + (hash(i + 3) - .5) * .9 * Math.min(1, u * 2.4), r = R * .96 * (1 - u); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, .14 * (1 - res * .75), (x, y, i) => G.rbc(x, y, 7, i, '#b02038'));
    if (inj > .05) for (let i = 0; i < 7; i++) { const a = i * .9 + .3, x = cx + Math.cos(a) * 146, y = cy + Math.sin(a) * 146; ctx.save(); ctx.translate(x, y); ctx.rotate(a + 1.2); for (let k = 0; k < 6; k++) { ctx.strokeStyle = G.rgba('#f0c860', inj); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(k) * 18, Math.sin(k) * 7, Math.cos(k * 1.05) * 34, Math.sin(k * 1.05) * 15); ctx.stroke(); } G.dot(0, 0, 8, '#f0d070', 0, inj); G.dot(0, 0, 4, '#5a3a90', 0, inj); ctx.restore(); }
    G.label(cx, cy, 'Central vein', 60, 40, {fs: 13}); G.label(cx + R, cy, 'Portal vein, artery, bile duct', 470, 90, {fs: 13}); if (inj > .2) G.label(cx + Math.cos(.3 + .9) * 146, cy + Math.sin(1.2) * 146, 'Stellate cells lay down scar', 200, 585, {fs: 13, a: inj});
    // the whole liver
    G.art('liver', 640, 235, 250, {tint: [['#c89a58', .35 * cir]], sx: 1 - .1 * cir}); if (cir > .05) { ctx.save(); ctx.globalAlpha *= cir; for (let i = 0; i < 70; i++) { const a = hash(i) * G.TAU, q = Math.sqrt(hash(i + 5)), x = 628 + Math.cos(a) * 88 * q, y = 222 + Math.sin(a) * 56 * q, r = 5 + hash(i + 8) * 7, g = ctx.createRadialGradient(x - r * .4, y - r * .5, .5, x, y, r); g.addColorStop(0, '#e8b070'); g.addColorStop(1, '#8a4a28'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, G.TAU); ctx.fill(); ctx.strokeStyle = 'rgba(240,226,200,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); } ctx.restore(); }
    G.pipe([[570, 470], [600, 400], [640, 320]], 13 + 6 * cir * (1 - dec * .4), '#6a78c8', '#2a3478'); G.flow(6, 14, u => G.along([[570, 470], [600, 400], [640, 320]], u), .2 * (1 - res * .7), (x, y, i) => G.rbc(x, y, 8, i, '#8a2048')); G.label(598, 405, res > .4 ? 'Portal vein: high pressure' : 'Portal vein', 520, 500, {fs: 13}); G.label(640, 210, cir > .3 ? 'Lumpy, scarred liver' : 'Smooth liver', 660, 100, {fs: 13});
    // esophagus with veins under its lining
    const ox = 890, vs = comp * (1 - dec * .8); G.duct([[ox, 30], [ox, 455]], 34, {wall: '#dc9a90', lum: '#4a1c24', wt: 26}); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const P = []; for (let i = 0; i <= 16; i++) P.push([ox + s * (33 - k * 8 * vs) + Math.sin(i * 1.4 + k * 2) * (3 + 6 * vs), 60 + i * 23.5]); G.pipe(P, 3 + vs * (8 - k * 2), '#7a80d0', '#343c88'); }
    if (vs > .1) G.label(ox - 30, 160, 'Swollen veins (varices)', 850, 20, {fs: 13, col: '#b8c4ff', a: vs}); else G.label(ox, 200, 'Esophagus', 850, 20, {fs: 13}); if (G.step === 3 && dec < .5) G.flow(12, 2, u => [ox - 16 + u * 18 + Math.sin(u * 9) * 8, 220 + u * 230], .4, (x, y, i) => G.rbc(x, y, 10, i, '#c02030', vs));
    if (dec > .05) for (let i = 0; i < 6; i++) { const x = ox + (i % 2 ? 30 : -30), y = 90 + i * 60; ctx.save(); ctx.globalAlpha *= dec; ctx.strokeStyle = '#1a2a30'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y, 13, 5, 0, 0, G.TAU); ctx.stroke(); ctx.strokeStyle = '#7af0c0'; ctx.lineWidth = 4.5; ctx.stroke(); ctx.restore(); }
    const hvpg = Math.round(5 + inj * 3 + cir * 9 + comp * 5 - dec * 8 * cir);
    G.readout(640, 505, 345, [['Portal pressure gradient ' + hvpg + ' mmHg', hvpg >= 12 ? '#ff6060' : hvpg >= 10 ? '#ffb03a' : '#5fe08a'], [comp > .3 ? 'Belly fluid · ammonia ↑ · albumin ↓' : cir > .3 ? 'Side channels opening' : 'Normal']], 16);
  }});
S.push({id: 'pancreatitis', sim: 'digestive', lv: 'Cell', title: 'Acute pancreatitis: the gland digests itself', zout: null,
  kw: /pancrea|lipase|amylase|gallstone|trypsin|necrotiz|necrotis|alcohol/i,
  steps: [
    {t: 'Acinar cell', d: 'Pancreatic acinar cells store digestive enzymes as inactive <b>zymogens</b> (trypsinogen, chymotrypsinogen, pro-elastase) in granules, plus inhibitors. Normally they are only switched on in the duodenum, where enterokinase turns trypsinogen into trypsin.'},
    {t: 'Trigger', d: 'A gallstone blocking the ampulla or alcohol (and also high triglycerides, ERCP, drugs, hypercalcemia) disrupts the acinar cell: calcium overload makes zymogen granules fuse with lysosomes.'},
    {t: 'Trypsin activates inside the gland', d: 'Trypsin switches on inside the cell and activates the other enzymes. They digest the acinar cell, fat around it (lipase → fat necrosis, which binds calcium) and blood vessels (elastase → hemorrhage).'},
    {t: 'Inflammation spreads', d: 'Cytokines cause local swelling and, in severe cases, systemic inflammation: capillary leak, third spacing, hypotension, ARDS and kidney injury. Lipase in blood is &gt; 3× normal.'}],
  tx: {on: 'Fluids, pain control, early feeding', d: 'There is no drug that stops the enzymes. Treatment is supportive: goal-directed IV fluid (Lactated Ringer\'s, avoiding overload), good analgesia, early oral or enteral feeding, ERCP if a stone is causing cholangitis, and cholecystectomy before discharge for gallstone pancreatitis. Antibiotics only for infected necrosis.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1410', '#060504');
    const trig = G.on(1), act = G.on(2), inf = G.on(3) * (1 - G.tx * .6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * G.TAU, x = 420 + Math.cos(a) * 170, y = 300 + Math.sin(a) * 170, d = act * (i % 2 ? 1 : .6) * (1 - G.tx * .3);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
      G.cell(0, 0, 70, 110, {fill: G.mix('#e8a0b8', '#7a4048', d * .8), edge: '#a04060', nr: .25, ny: -.55, seed: i, wob: .05 + d * .12, alpha: 1 - d * .3});
      for (let k = 0; k < 7; k++) { const gx = (hash(k + i) - .5) * 70, gy = 30 + hash(k * 2 + i) * 50; G.dot(gx, gy, 9, act > .3 ? '#ff7040' : '#f0d060', act > .3 ? 10 : 0); }
      ctx.restore(); }
    ctx.fillStyle = '#2a2014'; ctx.beginPath(); ctx.arc(420, 300, 60, 0, G.TAU); ctx.fill();
    G.label(420, 300, 'Duct', 420, 300, {fs: 12}); G.label(420 + 170, 300, 'Acinar cell', 760, 300, {fs: 13}); G.label(420 + Math.cos(0) * 170 - 50, 300, act > .3 ? 'Trypsin active inside the cell' : 'Zymogen granules (inactive)', 800, 120, {fs: 13, col: act > .3 ? '#ffb090' : undefined});
    if (trig > .05) { G.flow(10, 3, (u, i) => [420 + Math.cos(i) * 260 * (1 - u * .5), 300 + Math.sin(i) * 260 * (1 - u * .5)], .4, (x, y) => G.ion(x, y, 'Ca', '#e8c04a', 9, trig * (1 - G.tx * .5))); }
    if (act > .05) G.swarm(30, 5, 160, 40, 520, 520, (x, y) => G.dot(x, y, 4, '#ff7040', 6, act * (1 - G.tx * .5)));
    if (inf > .05) { G.swarm(8, 9, 60, 60, 120, 480, (x, y) => G.wbc(x, y, 16, inf)); G.swarm(6, 11, 760, 380, 200, 180, (x, y) => G.cell(x, y, 26, 26, {fill: '#f8f0d0', edge: '#c0b080', nuc: false, alpha: inf})); G.label(840, 460, 'Fat necrosis (binds calcium)', 820, 580, {fs: 13, a: inf}); }
    const lip = Math.round(40 + act * 1800 + inf * 600 - G.tx * 400); G.readout(20, 20, 220, [['Lipase ' + lip + ' U/L', lip > 180 ? '#ff6060' : '#5fe08a'], ['Normal < 60', '#9fb3c2']], 17);
  }});
})();
