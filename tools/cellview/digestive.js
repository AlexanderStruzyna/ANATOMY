// Digestive close-ups for cellview.js
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
S.push({id: 'parietal', sim: 'digestive', lv: 'Cell', title: 'Stomach acid: the parietal cell, ulcers and PPIs', zout: null,
  kw: /stomach|gastric|acid|parietal|ulcer|pud|pantoprazole|omeprazole|ppi|famotidine|h2|h\. ?pylori|pylori|nsaid|gerd|reflux|upper gi bleed|ugib/i,
  steps: [
    {t: 'Gastric gland', d: 'Pits in the stomach lining lead into glands. <b>Parietal cells</b> make acid and intrinsic factor (for B₁₂); chief cells make pepsinogen; surface cells coat everything with <b>mucus and bicarbonate</b>, keeping the lining near pH 7 while the lumen is pH 1–2.'},
    {t: 'Three signals switch acid on', d: '<b>Histamine</b> (from ECL cells, H₂ receptor), <b>gastrin</b> (from G cells) and <b>acetylcholine</b> (vagus nerve, M₃ receptor) all stimulate the parietal cell. Histamine is the strongest amplifier.'},
    {t: 'The proton pump', d: 'The final step is the <b>H⁺/K⁺-ATPase</b> on the cell\'s lumen side: it swaps K⁺ in for H⁺ out using ATP, concentrating acid about a million-fold. Cl⁻ follows to make HCl. Bicarbonate leaves the other side into the blood (the "alkaline tide").'},
    {t: 'Ulcer: the defences fail', d: '<b>NSAIDs</b> block prostaglandins that keep mucus, bicarbonate and blood flow up; <b>H. pylori</b> damages the lining and raises acid. Acid and pepsin then digest the wall. If the ulcer erodes into an artery (e.g. the gastroduodenal artery behind the duodenum) it bleeds.'}],
  tx: {on: 'IV pantoprazole (PPI)', d: 'PPIs are activated by acid in the parietal cell\'s canaliculus and bind the H⁺/K⁺ pump permanently, so acid stops until the cell makes new pumps (1–2 days). Raising gastric pH above about 6 also helps clots over a bleeding ulcer hold, because pepsin and acid dissolve clot. H₂ blockers (famotidine) block only the histamine signal, so they are weaker.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1410', '#060504');
    const sig = G.on(1), pump = G.on(2) * (1 - G.tx * .95), ulc = G.on(3);
    // lumen at top
    ctx.fillStyle = '#3a3418'; ctx.fillRect(0, 0, 1000, 150); G.text(90, 30, 'Stomach lumen  pH ' + (pump > .5 ? '1.5' : G.tx > .5 ? '6' : '2'), {fs: 15, col: '#f0e070', al: 'left'});
    // mucus layer
    ctx.fillStyle = G.rgba('#e8f0f8', .55); ctx.beginPath(); ctx.moveTo(0, 150); for (let x = 0; x <= 1000; x += 20) ctx.lineTo(x, 120 + Math.sin(x * .03 + G.t) * 6 + (x > 600 && x < 820 ? ulc * 40 : 0)); ctx.lineTo(1000, 160); ctx.lineTo(0, 160); ctx.fill();
    G.label(150, 130, 'Mucus + bicarbonate gel', 200, 80, {fs: 13});
    // surface cells
    for (let i = 0; i < 12; i++) { const x = 40 + i * 84, dead = x > 600 && x < 820 ? ulc : 0; G.cell(x, 190, 38, 30, {fill: G.mix('#f0b0b8', '#5a2a20', dead), edge: '#a05060', nr: .3, alpha: 1 - dead * .8, seed: i}); }
    // ulcer crater
    if (ulc > .05) { ctx.fillStyle = G.rgba('#3a1008', ulc); ctx.beginPath(); ctx.moveTo(600, 160); ctx.quadraticCurveTo(710, 400 * ulc + 160, 820, 160); ctx.fill(); ctx.fillStyle = '#c02020'; ctx.beginPath(); ctx.arc(710, 160 + 220 * ulc, 16, 0, G.TAU); ctx.fill();
      G.flow(10, 3, u => [710 + Math.sin(u * 10) * 10, 160 + 220 * ulc - u * 230], .5 * (1 - G.tx * .8), (x, y) => G.rbc(x, y, 8, 0, '#c02030', ulc)); G.label(710, 160 + 220 * ulc, G.tx > .5 ? 'Clot holding over the vessel' : 'Ulcer eroding an artery', 860, 300, {fs: 13, col: '#ffb0a0'}); }
    // parietal cell
    const px = 330, py = 370;
    G.cell(px, py, 150, 110, {fill: '#f0a0b0', edge: '#a04060', org: 14, nr: .25, nx: -.5, ny: .3, seed: 3});
    ctx.strokeStyle = '#3a3418'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(px, py - 110); ctx.bezierCurveTo(px + 10, py - 50, px + 60, py - 20, px + 40, py + 30); ctx.stroke();
    G.label(px - 70, py + 20, 'Parietal cell', 120, 560, {fs: 13}); G.label(px + 30, py - 20, 'Canaliculus (acid channel)', 560, 470, {fs: 13});
    // pumps along canaliculus
    for (let i = 0; i < 4; i++) { const u = i / 3, x = px + 5 + u * 40 + Math.sin(u * 3) * 10, y = py - 100 + u * 120; G.channel(x, y, {col: G.tx > .5 ? '#607080' : '#40c0a0', open: pump * .9, ang: 1.2, h: 26, w: 20, x: G.tx > .5});
      if (pump > .05) G.flow(3, i * 5, v => [x + v * 30, y - v * 40], 1, (ax, ay) => G.ion(ax, ay, 'H', '#ff6060', 8, pump)); }
    G.label(px + 20, py - 60, G.tx > .5 ? 'H⁺/K⁺ pumps locked by PPI' : 'H⁺/K⁺-ATPase (proton pump)', 740, 400, {fs: 13, col: G.tx > .5 ? '#7af0a0' : undefined});
    if (pump > .05) G.flow(16, 9, (u, i) => [px + 20 + (i % 8) * 40 - 140, 140 - u * 110], .35, (x, y) => G.ion(x, y, 'H', '#ff6060', 7, pump));
    // signals from below
    if (sig > .05) { const sg = [['His', '#c080ff', 200], ['Gas', '#60c0ff', 330], ['ACh', '#ffd040', 460]];
      for (const [s, c, x] of sg) G.flow(4, x, u => [x + Math.sin(u * 6) * 10, 590 - u * 110], .4, (ax, ay) => G.ion(ax, ay, s, c, 11, sig * (s === 'His' && G.tx > .5 ? 1 : 1)));
      G.label(200, 520, 'Histamine (ECL cell)', 120, 590, {fs: 12, a: sig}); G.label(330, 520, 'Gastrin', 330, 590, {fs: 12, a: sig}); G.label(460, 520, 'ACh (vagus)', 470, 590, {fs: 12, a: sig}); }
    if (G.tx > .05) G.swarm(8, 13, 260, 270, 160, 140, (x, y) => G.dot(x, y, 5, '#7af0a0', 6, G.tx));
  }});
S.push({id: 'villus', sim: 'digestive', lv: 'Tissue', title: 'Small intestine villus: how food is absorbed', zout: null,
  kw: /small intestine|small bowel|villus|villi|absorb|malabsorp|celiac|coeliac|jejun|ileum|duoden|tpn|enteral|feeding|diarrh/i,
  steps: [
    {t: 'Villi and microvilli', d: 'The small-bowel lining is folded into finger-like <b>villi</b>, each covered by enterocytes with a brush border of microvilli: together about 30 m² of surface. Each villus has a capillary network and a central lymph vessel, the <b>lacteal</b>.'},
    {t: 'Sugars and amino acids', d: 'Brush-border enzymes finish digestion. Glucose enters with sodium through <b>SGLT1</b> (the reason oral rehydration solution contains both), leaves via GLUT2 and goes to the portal vein → liver. Amino acids and small peptides follow similar sodium-linked routes.'},
    {t: 'Fats take the lymph route', d: 'Bile salts pack fats into micelles. Fatty acids enter the enterocyte, are rebuilt into triglycerides and packed into <b>chylomicrons</b>, which are too big for capillaries and enter the lacteal (lymph) instead, bypassing the liver.'},
    {t: 'Villous atrophy', d: 'In coeliac disease (gluten-triggered T cells), severe infection, or after long periods without enteral feeding, villi flatten and crypts deepen. Surface area collapses → diarrhoea, weight loss, iron/folate/B₁₂ and fat-soluble vitamin deficiencies.'}],
  tx: {on: 'Remove the trigger / feed the gut', d: 'A strict gluten-free diet lets villi regrow over months in coeliac disease. In critical illness, early enteral feeding (even trickle feeds) keeps enterocytes fed and the gut barrier intact; enterocytes take much of their fuel straight from the lumen.', at: 3},
  draw(G) { const {ctx} = G; G.bg('#1a1012', '#060405');
    const sug = G.on(1), fat = G.on(2), atr = G.on(3) * (1 - G.tx * .8);
    ctx.fillStyle = '#2a2414'; ctx.fillRect(0, 0, 1000, 600);
    const vill = (x, h, k) => { const hh = h * (1 - atr * .8), base = 560, w = 70;
      ctx.fillStyle = '#e8a0a8'; ctx.beginPath(); ctx.moveTo(x - w, base); ctx.lineTo(x - w * .8, base - hh + 40); ctx.quadraticCurveTo(x, base - hh - 30, x + w * .8, base - hh + 40); ctx.lineTo(x + w, base); ctx.fill();
      ctx.strokeStyle = '#fff0f4'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { const u = i / 17, sx = x - w * .8 + u * w * 1.6, sy = base - hh + 40 - Math.sin(u * Math.PI) * 60 + (1 - Math.sin(u * Math.PI)) * 0; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (u - .5) * 6, sy - 8); ctx.stroke(); }
      ctx.strokeStyle = '#d02a30'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w * .5, base); ctx.bezierCurveTo(x - w * .5, base - hh, x + w * .5, base - hh, x + w * .5, base); ctx.stroke();
      ctx.strokeStyle = '#f0f0c8'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - hh + 60); ctx.stroke();
      if (sug > .05) G.flow(4, k, u => [x - w * .5 + u * 10, base - hh * (1 - u)], .5, (px, py) => G.dot(px, py, 4, '#60c0ff', 4, sug));
      if (fat > .05) G.flow(3, k + 7, u => [x, base - hh + 60 + u * (hh - 60)], .4, (px, py) => G.dot(px, py, 6, '#ffe060', 6, fat));
      return base - hh; };
    let top = 0; for (let i = 0; i < 5; i++) top = vill(110 + i * 195, 380, i);
    G.label(110, 300, 'Villus', 110, 40, {fs: 13}); G.label(305 - 35 * .5, 450, 'Capillary → portal vein → liver', 300, 590, {fs: 12}); G.label(500, 480, 'Lacteal (lymph)', 640, 590, {fs: 12});
    G.label(695 - 50, 560 - 380 * (1 - atr * .8) + 50, 'Brush border (microvilli)', 820, 60, {fs: 12});
    if (sug > .05) { G.swarm(18, 3, 30, 30, 940, 150 + (1 - atr) * 0, (x, y, i) => i % 2 ? G.ion(x, y, 'Glc', '#60c0ff', 10, sug) : G.ion(x, y, 'Na', '#4aa8e8', 9, sug)); }
    if (fat > .05) G.swarm(10, 9, 60, 60, 880, 120, (x, y) => { G.dot(x, y, 12, '#e8d070', 0, fat * .6); G.dot(x, y, 6, '#ffe060', 6, fat); });
    if (fat > .3) G.label(520, 120, 'Bile-salt micelles carrying fat', 520, 20, {fs: 13, a: fat});
    if (atr > .3) G.label(500, 500, 'Flattened villi: far less surface', 500, 220, {fs: 14, col: '#ffb0a0', a: atr});
  }});
S.push({id: 'portal-htn', sim: 'digestive', lv: 'Organ', title: 'Cutaway: cirrhosis, portal hypertension and varices', zout: null,
  kw: /cirrho|liver|hepat|portal|varice|ascites|encephalopath|lactulose|octreotide|tips|banding|sbp|albumin|jaundice|stellate|fibrosis/i,
  steps: [
    {t: 'Healthy liver lobule', d: 'Portal vein (nutrient-rich gut blood) and hepatic artery blood mix in the <b>sinusoids</b>, flow past plates of hepatocytes and drain to the central vein. Sinusoids are leaky and low-pressure (portal pressure 5–10 mmHg).'},
    {t: 'Injury activates stellate cells', d: 'Alcohol, viral hepatitis or fatty liver disease injure hepatocytes. <b>Stellate cells</b> in the space of Disse switch into collagen-making myofibroblasts. Scar bands form and the sinusoids lose their pores.'},
    {t: 'Nodules and rising pressure', d: 'Bands of fibrosis surround regenerating nodules (<b>cirrhosis</b>). Resistance to portal flow rises; once the portal–hepatic gradient exceeds <b>10 mmHg</b> collaterals open, and above <b>12</b> varices can bleed.'},
    {t: 'Varices, ascites, encephalopathy', d: 'Blood bypasses the liver through oesophageal and gastric veins (varices), the umbilical vein (caput medusae) and rectal veins. Low albumin and high sinusoidal pressure push fluid into the abdomen (ascites). Gut ammonia skips the liver and reaches the brain (encephalopathy).'}],
  tx: {on: 'Octreotide, banding, TIPS', d: 'For a variceal bleed: octreotide constricts splanchnic vessels to lower portal inflow, endoscopic band ligation strangles the varix, ceftriaxone prevents infection, and transfusion is kept restrictive (Hb ~7) so portal pressure does not climb. TIPS creates a stent channel from portal to hepatic vein to decompress the system. Lactulose clears ammonia; non-selective beta-blockers prevent first bleeds.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1210', '#060404');
    const inj = G.on(1), cir = G.on(2), comp = G.on(3), dec = G.tx;
    const cx = 330, cy = 300;
    // lobule hexagon
    ctx.save(); ctx.translate(cx, cy);
    for (let k = 0; k < 6; k++) { const a = k / 6 * G.TAU; ctx.fillStyle = G.mix('#a85038', '#8a6040', cir * .6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 230, Math.sin(a) * 230); ctx.lineTo(Math.cos(a + G.TAU / 6) * 230, Math.sin(a + G.TAU / 6) * 230); ctx.fill(); }
    // plates
    for (let k = 0; k < 18; k++) { const a = k / 18 * G.TAU; ctx.strokeStyle = '#d88060'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); ctx.lineTo(Math.cos(a) * 210, Math.sin(a) * 210); ctx.stroke(); }
    // scar bands
    if (inj > .05) { ctx.strokeStyle = G.rgba('#f0e8d0', .2 + inj * .3 + cir * .5); ctx.lineWidth = 6 + cir * 20; for (let k = 0; k < 6; k++) { const a = k / 6 * G.TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 230, Math.sin(a) * 230); ctx.lineTo(Math.cos(a) * (230 - inj * 60 - cir * 150), Math.sin(a) * (230 - inj * 60 - cir * 150)); ctx.stroke(); } }
    ctx.fillStyle = '#4a3a8a'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, G.TAU); ctx.fill();
    for (let k = 0; k < 6; k++) { const a = k / 6 * G.TAU; ctx.fillStyle = '#4a3a8a'; ctx.beginPath(); ctx.arc(Math.cos(a) * 230, Math.sin(a) * 230, 14, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#d02a30'; ctx.beginPath(); ctx.arc(Math.cos(a) * 230 + 14, Math.sin(a) * 230, 7, 0, G.TAU); ctx.fill(); }
    ctx.restore();
    // flow
    const res = cir * (1 - dec * .7);
    G.flow(30, 4, (u, i) => { const a = (i % 6) / 6 * G.TAU + (hash(i) - .5) * .9; const r = 230 * (1 - u); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }, .25 * (1 - res * .75), (x, y, i) => G.rbc(x, y, 7, i, '#9a2040'));
    if (inj > .05) for (let i = 0; i < 6; i++) { const a = i + .3; G.cell(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140, 18, 9, {fill: G.mix('#f0d070', '#c09060', inj), edge: '#a07030', nr: .35, seed: i, alpha: .9}); }
    G.label(cx, cy, 'Central vein', cx, 40, {fs: 13}); G.label(cx + 230, cy, 'Portal triad', 640, 300, {fs: 13}); if (inj > .2) G.label(cx + Math.cos(.3) * 140, cy + Math.sin(.3) * 140, 'Activated stellate cells laying collagen', 330, 580, {fs: 13, a: inj});
    // oesophagus + varix on right
    const ox = 820; ctx.fillStyle = '#e8a0a0'; ctx.fillRect(ox - 50, 60, 100, 420); ctx.fillStyle = '#5a2830'; ctx.fillRect(ox - 20, 60, 40, 420);
    const vs = comp * (1 - dec * .8); for (let i = 0; i < 5; i++) { ctx.fillStyle = '#4050b0'; ctx.beginPath(); ctx.ellipse(ox - 28 + (i % 2) * 56, 140 + i * 70, 8 + vs * 14, 22 + vs * 10, 0, 0, G.TAU); ctx.fill(); }
    if (vs > .1) { G.label(ox - 28, 140, 'Oesophageal varices', 860, 30, {fs: 13, col: '#a0b0ff', a: vs}); if (G.step === 3 && dec < .5) G.flow(6, 2, u => [ox - 10 + u * 10, 210 + u * 200], .5, (x, y) => G.rbc(x, y, 8, 0, '#c02030', vs)); }
    if (dec > .05) for (let i = 0; i < 5; i++) { ctx.strokeStyle = G.rgba('#7af0a0', dec); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ox - 28 + (i % 2) * 56, 140 + i * 70, 12, 6, 0, 0, G.TAU); ctx.stroke(); }
    const hvpg = Math.round(5 + inj * 3 + cir * 9 + comp * 5 - dec * 8 * cir);
    ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(700, 500, 285, 85); G.text(715, 525, 'Portal pressure gradient ' + hvpg, {al: 'left', fs: 16, col: hvpg >= 12 ? '#ff6060' : hvpg >= 10 ? '#ffb03a' : '#5fe08a'});
    G.text(715, 555, comp > .3 ? 'Ascites · ammonia ↑ · albumin ↓' : cir > .3 ? 'Collaterals opening' : 'Normal', {al: 'left', fs: 14});
  }});
S.push({id: 'pancreatitis', sim: 'digestive', lv: 'Cell', title: 'Acute pancreatitis: the gland digests itself', zout: null,
  kw: /pancrea|lipase|amylase|gallstone|trypsin|necrotiz|necrotis|alcohol/i,
  steps: [
    {t: 'Acinar cell', d: 'Pancreatic acinar cells store digestive enzymes as inactive <b>zymogens</b> (trypsinogen, chymotrypsinogen, pro-elastase) in granules, plus inhibitors. Normally they are only switched on in the duodenum, where enterokinase turns trypsinogen into trypsin.'},
    {t: 'Trigger', d: 'A gallstone blocking the ampulla or alcohol (and also high triglycerides, ERCP, drugs, hypercalcaemia) disrupts the acinar cell: calcium overload makes zymogen granules fuse with lysosomes.'},
    {t: 'Trypsin activates inside the gland', d: 'Trypsin switches on inside the cell and activates the other enzymes. They digest the acinar cell, fat around it (lipase → fat necrosis, which binds calcium) and blood vessels (elastase → haemorrhage).'},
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
    const lip = Math.round(40 + act * 1800 + inf * 600 - G.tx * 400); ctx.fillStyle = 'rgba(5,10,14,.85)'; ctx.fillRect(20, 20, 220, 70); G.text(35, 45, 'Lipase ' + lip + ' U/L', {al: 'left', fs: 17, col: lip > 180 ? '#ff6060' : '#5fe08a'}); G.text(35, 75, 'Normal < 60', {al: 'left', fs: 13, col: '#9fb3c2'});
  }});
})();
