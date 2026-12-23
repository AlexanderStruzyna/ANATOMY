// Digestive close-ups, set 2 (2026-12-20): bleeding ulcer, ammonia, paracetamol, gallstones, obstruction, C. diff, IBD, ischaemia, appendicitis
(() => { const S = window.CellScenes = window.CellScenes || [];
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SIM = 'digestive';
// gut wall cross-section helper: layers from lumen (top) downwards
function wall(G, x, y, w, o = {}) {
  const {ctx} = G, inf = o.inf || 0, isch = o.isch || 0;
  const muc = G.mix(G.mix('#e48c8c', '#b02838', inf * .7), '#3a2a34', isch);
  // mucosa with folds
  ctx.fillStyle = muc; ctx.beginPath(); ctx.moveTo(x, y + 70);
  for (let i = 0; i <= 40; i++) { const px = x + i / 40 * w, f = Math.sin(i * 1.3 + (o.seed || 0)) * 10 + Math.sin(i * .41) * 6; ctx.lineTo(px, y + f * (1 - (o.flat || 0))); }
  ctx.lineTo(x + w, y + 70); ctx.fill();
  G.tissue(x, y + 60, w, 50, G.mix('#e8b0a8', '#3a2a34', isch * .6), 3, 70); // submucosa
  ctx.fillStyle = G.mix('#b04a48', '#402830', isch * .5); ctx.fillRect(x, y + 110, w, 38); // circular muscle
  ctx.fillStyle = G.mix('#983c3c', '#402830', isch * .5); ctx.fillRect(x, y + 148, w, 26); // longitudinal
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (let i = 0; i < w; i += 9) { ctx.beginPath(); ctx.moveTo(x + i, y + 112); ctx.lineTo(x + i, y + 146); ctx.stroke(); }
  ctx.fillStyle = G.mix('#f0d8c8', '#c0a090', inf * .4); ctx.fillRect(x, y + 174, w, 8); // serosa
}

S.push({id: 'ulcer-bleed', sim: SIM, lv: 'Tissue', title: 'Bleeding peptic ulcer: acid, the artery and the endoscope', zout: 'portal-htn', zin: 'parietal',
  kw: /ulcer|upper gi bleed|ugib|melaena|melena|hematemesis|hematemesis|coffee.?ground|nsaid|h\.? ?pylori|pylori|duodenal|gastroduodenal|glasgow.?blatchford|rockall|pantoprazole|endoscop/i,
  steps: [
    {t: 'Healthy stomach lining', d: 'A layer of <b>mucus and bicarbonate</b> covers the mucosa, prostaglandins keep the blood flow brisk, and cells are shed and replaced every few days. Acid at pH 1–2 sits on top without touching the cells.'},
    {t: 'The barrier fails', d: '<b>NSAIDs</b> block COX-1, so prostaglandins fall: less mucus, less bicarbonate, less blood flow. <b>H. pylori</b> damages the lining and raises acid. Acid and pepsin start to digest the wall.'},
    {t: 'The ulcer burrows down', d: 'An ulcer goes through the muscularis mucosae into the submucosa. On the back wall of the duodenal bulb it can erode the <b>gastroduodenal artery</b>; on the lesser curve, the left gastric. Blood fills the lumen: hematemesis or coffee grounds, black melaena, a rising <b>urea (BUN)</b> from digested blood.'},
    {t: 'Shock', d: 'Brisk arterial bleeding drops the blood pressure and raises the heart rate. Hemoglobin falls late, because the first sample is whole blood that has not yet been diluted.'}],
  tx: {on: 'PPI drip, endoscopy and clips', d: 'Resuscitate (two large IVs, restrictive transfusion target Hb 7, or 8 with heart disease), high-dose <b>PPI</b> (acid melts clots; a pH above 6 lets the platelet plug hold), and <b>endoscopy within 24 hours</b>: epinephrine injection plus clips or heat on a visible vessel. If endoscopy fails, interventional radiology embolizes the gastroduodenal artery. Treat H. pylori and stop NSAIDs.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#1a1012', '#060304');
    const fail = G.on(1), deep = G.on(2), shock = G.on(3), tx = G.tx;
    // lumen
    G.text(40, 34, 'STOMACH / DUODENAL LUMEN', {fs: 13, col: '#9fb3c2', al: 'left'});
    G.swarm(26, 2, 30, 50, 940, 120, (x, y) => G.ion(x, y, 'H⁺', '#f0e060', 9, .8));
    // mucus layer
    const mucus = 1 - fail * .8; ctx.fillStyle = G.rgba('#d8eef0', .35 * mucus); ctx.fillRect(0, 175, 1000, 28 * mucus + 4);
    const y0 = 200;
    wall(G, 0, y0, 1000, {inf: fail * .5});
    // ulcer crater
    const ud = fail * 50 + deep * 90, uw = 60 + fail * 40 + deep * 50, ux = 500;
    if (fail > .02) { ctx.fillStyle = '#2a1410'; ctx.beginPath(); ctx.moveTo(ux - uw, y0 - 6); ctx.quadraticCurveTo(ux, y0 + ud * 2, ux + uw, y0 - 6); ctx.fill();
      ctx.fillStyle = G.rgba('#e8e0c0', .6); ctx.beginPath(); ctx.ellipse(ux, y0 + ud * .9, uw * .45, 8, 0, 0, G.TAU); ctx.fill(); }
    // artery in submucosa / under it
    const ay = y0 + 150; G.duct([[0, ay], [300, ay + 6], [500, ay - 2], [700, ay + 4], [1000, ay]], 14, {wall: '#c43a40', lum: '#7a0c14', wt: 5});
    G.flow(14, 4, u => [u * 1000, ay + Math.sin(u * 9) * 3], .35, (x, y, i) => G.rbc(x, y, 7, i));
    G.label(150, ay, 'Gastroduodenal artery (back wall of the duodenal bulb)', 250, 575, {fs: 13});
    // bleed jet
    const bleed = deep * (1 - tx);
    if (bleed > .05) { G.flow(26, 6, (u, i) => [ux + Math.sin(i * 1.7) * 30 * u, ay - u * 230 - Math.sin(u * 3) * 10], 1.1, (x, y, i) => G.rbc(x, y, 7, i, '#d0202c', bleed));
      G.glow(ux, y0 - 40, 140, '#c01020', .35 * bleed); G.label(ux, y0 + 40, 'Eroded artery spurting', 760, 245, {fs: 14, col: '#ff9090', a: bleed}); }
    if (fail > .2) G.label(ux - uw * .6, y0 + 10, deep > .3 ? 'Ulcer through to the submucosa' : 'Acid reaching the lining', 220, 245, {fs: 13, a: fail});
    G.label(900, y0 + 20, 'Mucosa', 940, 160, {fs: 12}); G.label(60, y0 + 128, 'Muscle layers', 80, 330, {fs: 12});
    // clips + PPI
    if (tx > .05) { for (let k = -1; k <= 1; k++) { ctx.save(); ctx.globalAlpha = tx; ctx.translate(ux + k * 18, ay - 30); ctx.rotate(k * .2); ctx.fillStyle = '#d8dde4'; ctx.fillRect(-3, -60, 6, 60); ctx.fillRect(-12, -6, 24, 6); ctx.restore(); }
      G.label(ux + 20, ay - 70, 'Endoscopic clips close the vessel', 800, 300, {fs: 13, col: '#9ff0b0', a: tx});
      G.swarm(12, 8, 60, 60, 880, 90, (x, y) => G.ion(x, y, 'PPI', '#5fe08a', 13, tx)); }
    const hr = Math.round(78 + deep * 30 + shock * 22 - tx * 40), sbp = Math.round(124 - deep * 14 - shock * 40 + tx * 40);
    G.readout(20, 380, 300, [['HR ' + hr + '   BP ' + sbp + '/' + Math.round(sbp * .6), hr > 110 ? '#ff6060' : hr > 95 ? '#ffb03a' : '#5fe08a'], ['Hb ' + (13.8 - shock * 1.2 - tx * .4).toFixed(1) + (shock > .5 ? '  (falls later)' : ''), '#e8eef5'], ['BUN ' + Math.round(14 + deep * 18 + shock * 14) + ' (digested blood)', deep > .4 ? '#ffb03a' : '#9fb3c2']], 15);
  }});

S.push({id: 'ammonia', sim: SIM, lv: 'Organ', title: 'Ammonia: gut to liver to brain (hepatic encephalopathy)', zin: 'apap',
  kw: /encephalopath|ammonia|lactulose|rifaximin|asterixis|confus|cirrho|hepatic coma|shunt|tips/i,
  steps: [
    {t: 'Gut bacteria make ammonia', d: 'Colonic bacteria break down protein and urea into <b>ammonia (NH₃)</b>. It is absorbed into the portal vein, along with ammonia from glutamine use in the small bowel.'},
    {t: 'A healthy liver clears it', d: 'Periportal hepatocytes turn ammonia into <b>urea</b> (the urea cycle), and the cells around the central vein mop up the rest as glutamine. Almost none reaches the body.'},
    {t: 'Cirrhosis and shunts', d: 'Scarred liver has fewer working hepatocytes, and portal blood <b>bypasses</b> it through collaterals (or a TIPS). Ammonia reaches the systemic circulation.'},
    {t: 'Astrocytes swell', d: 'In the brain, <b>astrocytes</b> are the only cells that detoxify ammonia, turning it into glutamine. Glutamine draws water in, the astrocytes swell and neurotransmission is disturbed (more GABA tone): confusion, day–night reversal, <b>asterixis</b>, then coma.'},
    {t: 'Triggers', d: 'Look for what tipped it: <b>GI bleed</b> (a big protein meal), infection (SBP), constipation, dehydration or diuretics, low potassium (raises kidney ammonia production), sedatives and opioids.'}],
  tx: {on: 'Lactulose + rifaximin', d: '<b>Lactulose</b> is fermented to acids in the colon; at the lower pH ammonia (NH₃) picks up a proton and becomes <b>ammonium (NH₄⁺)</b>, which cannot cross back into blood and leaves in stool. Aim for 2–3 soft stools a day. <b>Rifaximin</b> reduces the ammonia-making bacteria and prevents recurrence. Treat the trigger, correct potassium.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#14121a', '#050408');
    const cir = G.on(2), ast = G.on(3), trig = G.on(4), tx = G.tx;
    // colon (bottom left)
    G.duct([[60, 520], [60, 380], [200, 360], [340, 380], [340, 520]], 34, {wall: '#c88a70', lum: '#4a3424'});
    G.label(200, 360, 'Colon: bacteria make NH₃', 200, 580, {fs: 13});
    G.swarm(14, 2, 60, 380, 280, 120, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = '#9ad070'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, G.TAU); ctx.fill(); ctx.restore(); }, 4);
    const nh3 = 1 + trig * .6;
    // portal vein path colon -> liver
    const pv = [[200, 380], [260, 300], [380, 240], [480, 230]];
    G.duct(pv, 12, {wall: '#5a4ab0', lum: '#2a1a60', wt: 4});
    G.label(300, 280, 'Portal vein', 210, 230, {fs: 12});
    // liver
    G.cell(560, 210, 120, 80, {fill: G.mix('#a04a38', '#9a7a50', cir * .7), edge: '#6a2a20', nuc: false, seed: 4, wob: .04});
    if (cir > .05) for (let i = 0; i < 7; i++) { ctx.strokeStyle = G.rgba('#f0e8d0', .6 * cir); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(500 + i * 22, 190 + (i % 3) * 22, 14, 0, G.TAU); ctx.stroke(); }
    G.label(560, 160, cir > .3 ? 'Cirrhotic liver' : 'Liver: NH₃ → urea', 560, 100, {fs: 13});
    // shunt
    const sh = cir; if (sh > .05) { G.duct([[380, 240], [420, 140], [560, 90], [700, 120], [760, 170]], 9, {wall: '#7a5ad0', lum: '#30206a', wt: 3, a: sh}); G.label(560, 90, 'Shunt around the liver', 560, 40, {fs: 12, col: '#c0b0ff', a: sh}); }
    // body vein to brain
    G.duct([[680, 220], [760, 170], [820, 130]], 10, {wall: '#5a4ab0', lum: '#2a1a60', wt: 3});
    // ammonia particles along portal
    const lact = tx;
    G.flow(Math.round(12 * nh3 * (1 - lact * .6)), 3, u => G.along(pv, u), .35, (x, y) => G.ion(x, y, 'NH₃', '#ffb040', 12));
    // urea out of liver
    G.flow(Math.round(8 * (1 - cir * .7)), 5, u => [560 + u * 40, 280 + u * 160], .3, (x, y) => G.ion(x, y, 'Urea', '#7fd6e8', 13));
    G.label(600, 400, 'Urea → kidney', 640, 460, {fs: 12});
    // ammonia through shunt to brain
    const leak = cir * nh3 * (1 - lact * .7);
    if (leak > .05) G.flow(Math.round(10 * leak), 7, u => G.along([[380, 240], [420, 140], [560, 90], [700, 120], [760, 170], [830, 120]], u), .3, (x, y) => G.ion(x, y, 'NH₃', '#ffb040', 12, Math.min(1, leak)));
    // brain + astrocytes
    ctx.save(); ctx.fillStyle = '#c08a9a'; ctx.beginPath(); ctx.ellipse(880, 230, 100, 80, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#8a5060'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(840 + i * 16, 200 + (i % 2) * 40, 22, .3, 2.6); ctx.stroke(); } ctx.restore();
    const sw = ast * Math.min(1, leak + .2) * (1 - lact * .6);
    for (let i = 0; i < 4; i++) { const ax = 830 + (i % 2) * 90, ay = 300 + Math.floor(i / 2) * 110 + 40, r = 26 + sw * 18;
      ctx.strokeStyle = '#d8c0f0'; ctx.lineWidth = 3; for (let k = 0; k < 7; k++) { const a = k / 7 * G.TAU; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(a) * (r + 18), ay + Math.sin(a) * (r + 18)); ctx.stroke(); }
      G.cell(ax, ay, r, r, {fill: G.mix('#c8b0e8', '#8ab0ff', sw), edge: '#8060b0', nr: .35, seed: i + 7});
      if (sw > .2) G.swarm(3, i, ax - 15, ay - 15, 30, 30, (x, y) => G.ion(x, y, 'Gln', '#e0e0ff', 10, sw)); }
    G.label(830, 340, ast > .3 ? 'Astrocytes swell with glutamine' : 'Astrocytes', 760, 580, {fs: 13});
    // lactulose in colon
    if (lact > .05) { G.swarm(10, 11, 70, 400, 260, 100, (x, y) => G.ion(x, y, 'NH₄⁺', '#5fe08a', 13, lact)); G.label(200, 450, 'Lactulose: acid traps NH₄⁺ in stool', 200, 300, {fs: 13, col: '#9ff0b0', a: lact}); }
    if (trig > .3) G.label(120, 520, 'Trigger: bleed, infection, constipation, low K⁺, sedatives', 470, 520, {fs: 12, col: '#ffb090', a: trig});
    const nh = Math.round(30 + leak * 90); G.readout(20, 20, 210, [['NH₃ ' + nh + ' µmol/L', nh > 60 ? '#ffb03a' : '#5fe08a'], [sw > .5 ? 'Grade 2–3: asterixis' : sw > .2 ? 'Grade 1: muddled' : 'Alert', sw > .2 ? '#ffb090' : '#9fb3c2']], 15);
  }});

S.push({id: 'apap', sim: SIM, lv: 'Cell', title: 'Acetaminophen (Tylenol) overdose inside the liver cell', zout: 'ammonia',
  kw: /acetaminophen|acetaminophen|tylenol|napqi|acetylcysteine|\bnac\b|overdose|acute liver failure|alt|ast|transaminase|hepatotox/i,
  steps: [
    {t: 'Normal dose', d: 'About 90% of acetaminophen is made safe by <b>glucuronidation and sulfation</b> and leaves in urine. About 5–10% goes through <b>CYP2E1</b> to a toxic intermediate, <b>NAPQI</b>, which is instantly neutralized by <b>glutathione</b>.'},
    {t: 'Overdose', d: 'The safe pathways saturate, so far more acetaminophen is shunted to CYP2E1. Fasting, alcohol and malnutrition lower glutathione stores and make this worse.'},
    {t: 'Glutathione runs out', d: 'Once glutathione falls below about 30% of normal, free NAPQI binds mitochondrial proteins. The cells around the <b>central vein (zone 3)</b>, which have the most CYP2E1 and the least oxygen, die first.'},
    {t: 'Liver failure', d: 'ALT/AST climb into the thousands at 24–72 hours; INR rises (no clotting factors), glucose falls, lactate rises, ammonia rises, then kidney injury. The patient can look well on day 1.'}],
  tx: {on: 'Acetylcysteine (NAC)', d: '<b>N-acetylcysteine</b> rebuilds glutathione and also directly binds NAPQI. It is close to 100% protective if started within <b>8 hours</b> of ingestion, and still helps later. Decide using the 4-hour level on the treatment nomogram; for staggered or unknown timing, give it anyway. Activated charcoal within 1–2 hours. Refer for transplant by the King\'s College criteria.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#1a1410', '#060504');
    const od = G.on(1), out = G.on(2), fail = G.on(3), tx = G.tx;
    G.cell(500, 310, 380, 230, {fill: G.mix('#e0a088', '#7a5040', (out * .7 + fail * .3) * (1 - tx * .6)), edge: '#9a4a38', nr: .18, nx: -.6, ny: -.2, org: 0, seed: 3, wob: .03 + out * (1 - tx) * .06});
    G.label(220, 300, 'Hepatocyte', 120, 60, {fs: 14});
    // pathway boxes
    const box = (x, y, w, t, c) => { ctx.fillStyle = 'rgba(10,16,22,.85)'; ctx.fillRect(x, y, w, 34); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, 34); G.text(x + w / 2, y + 17, t, {fs: 14, col: c}); };
    box(170, 150, 210, 'Glucuronide + sulfate', '#5fe08a'); box(600, 150, 140, 'CYP2E1', '#ffb040'); box(620, 290, 120, 'NAPQI', '#ff6060');
    const sat = od * (1 - tx * .2);
    // inflow APAP
    G.flow(Math.round(5 + od * 9), 2, (u, i) => [420 + hash(i) * 90, 30 + u * 120], .4, (x, y) => G.ion(x, y, 'APAP', '#e8eef5', 14));
    G.flow(Math.round(10 - sat * 3), 4, u => [440 - u * 170, 205], .5, (x, y) => G.ion(x, y, 'S', '#5fe08a', 9));
    G.flow(Math.round(2 + sat * 12), 6, u => [470 + u * 200, 165 + u * 130], .5, (x, y) => G.ion(x, y, 'N', '#ff6060', 9));
    if (sat > .4) G.label(270, 184, 'Saturated', 300, 250, {fs: 12, col: '#ffb090', a: sat});
    // glutathione pool
    const gsh = Math.max(0, 1 - out * .85) * (1 - tx) + tx;
    G.swarm(Math.round(4 + gsh * 22), 9, 250, 300, 300, 170, (x, y) => G.ion(x, y, 'GSH', '#7fd6e8', 12));
    G.label(400, 480, 'Glutathione stores ' + Math.round(gsh * 100) + '%', 280, 560, {fs: 13, col: gsh < .3 ? '#ff9090' : '#9fe8ff'});
    // mitochondria
    for (let i = 0; i < 6; i++) { const mx = 640 + (i % 3) * 70, my = 400 + Math.floor(i / 3) * 60, dmg = out * (1 - tx) * (i % 2 ? 1 : .7);
      ctx.save(); ctx.translate(mx, my); ctx.rotate(.3 * i); ctx.fillStyle = G.mix('#d88050', '#4a2a20', dmg); ctx.beginPath(); ctx.ellipse(0, 0, 26, 12, 0, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#ffd0a0'; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 8, -8); ctx.lineTo(k * 8 + 3, 8); ctx.stroke(); } ctx.restore();
      if (dmg > .3) G.ion(mx + 18, my - 12, 'N', '#ff6060', 8, dmg); }
    G.label(710, 430, out > .3 && tx < .5 ? 'NAPQI binding mitochondria' : 'Mitochondria', 830, 560, {fs: 13});
    if (tx > .05) { G.swarm(10, 12, 80, 60, 840, 60, (x, y) => G.ion(x, y, 'NAC', '#5fe08a', 13, tx)); G.label(300, 80, 'NAC refills glutathione', 180, 40, {fs: 13, col: '#9ff0b0', a: tx}); }
    const alt = Math.round(25 + out * 900 * (1 - tx * .8) + fail * 4200 * (1 - tx * .9)), inr = (1 + fail * 2.6 * (1 - tx * .8)).toFixed(1);
    G.readout(800, 64, 190, [['ALT ' + alt, alt > 1000 ? '#ff6060' : alt > 60 ? '#ffb03a' : '#5fe08a'], ['INR ' + inr, inr > 1.5 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'gallstone', sim: SIM, lv: 'Organ', title: 'Gallstones: colic, cholecystitis, jaundice and cholangitis', zin: 'pancreatitis',
  kw: /gallstone|gallbladder|biliary|cholecyst|cholangitis|choledocho|cbd|common bile duct|jaundice|bilirubin|murphy|ercp|charcot|reynold|ruq|cholelith/i,
  steps: [
    {t: 'Bile flow', d: 'The liver makes about 600 mL of bile a day. Between meals the sphincter of Oddi is closed and bile backs up into the <b>gallbladder</b>, which concentrates it. After a fatty meal, CCK squeezes the gallbladder and relaxes the sphincter.'},
    {t: 'Biliary colic', d: 'A stone (cholesterol, too much cholesterol for the bile salts) is pushed into the <b>cystic duct</b> neck. The gallbladder squeezes against it: right upper quadrant pain after meals for minutes to hours, which settles when the stone falls back.'},
    {t: 'Acute cholecystitis', d: 'The stone stays stuck. The trapped gallbladder distends, its wall swells and becomes inflamed, then infected: constant pain over 6 hours, fever, <b>Murphy\'s sign</b>, thick wall and fluid around it on ultrasound. Bilirubin is usually normal because the main duct is open.'},
    {t: 'Stone in the common bile duct', d: 'A stone that passes into the <b>common bile duct</b> blocks all bile: jaundice, dark urine, pale stools, high bilirubin and ALP. If it sits at the ampulla it can cause <b>gallstone pancreatitis</b>. Infection behind the block is <b>cholangitis</b>: fever, jaundice and RUQ pain (Charcot), then confusion and shock (Reynolds).'}],
  tx: {on: 'ERCP, antibiotics, cholecystectomy', d: 'Cholangitis: fluids, broad antibiotics and urgent <b>ERCP</b> (sphincterotomy and balloon sweep, or a stent) to drain the duct. Cholecystitis: antibiotics and laparoscopic <b>cholecystectomy</b> within 72 hours, or a percutaneous drain in patients too sick for surgery.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14140f', '#050504');
    const colic = G.on(1), chole = G.on(2), cbd = G.on(3), tx = G.tx;
    // liver
    ctx.fillStyle = '#8a3a2c'; ctx.beginPath(); ctx.moveTo(40, 40); ctx.quadraticCurveTo(500, -10, 760, 60); ctx.quadraticCurveTo(700, 170, 420, 200); ctx.quadraticCurveTo(140, 220, 40, 160); ctx.fill();
    G.text(220, 110, 'LIVER', {fs: 15, col: '#f0c0b0'});
    const jaun = cbd * (1 - tx);
    // hepatic ducts
    const hd = [[300, 120], [400, 190], [470, 230]], hd2 = [[620, 110], [540, 190], [470, 230]];
    const bileC = G.mix('#3a8a30', '#2a6a20', 0);
    G.duct(hd, 9, {wall: '#c8b070', lum: bileC, wt: 4}); G.duct(hd2, 9, {wall: '#c8b070', lum: bileC, wt: 4});
    // CBD
    const cbdP = [[470, 230], [480, 330], [500, 430], [520, 500]];
    const dil = 1 + jaun * .9;
    G.duct(cbdP, 11 * dil, {wall: '#c8b070', lum: bileC, wt: 5});
    // cystic duct + gallbladder
    const cy = [[470, 300], [400, 320], [340, 340]]; G.duct(cy, 7, {wall: '#c8b070', lum: bileC, wt: 4});
    const gbS = 1 + chole * .35 * (1 - tx * .7);
    ctx.save(); ctx.translate(250, 380); ctx.rotate(-.5);
    const gg = ctx.createRadialGradient(-20, -20, 10, 0, 0, 120 * gbS); gg.addColorStop(0, '#5a9a40'); gg.addColorStop(1, '#2a5a20');
    ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(0, 0, 120 * gbS, 62 * gbS, 0, 0, G.TAU); ctx.fill();
    ctx.strokeStyle = G.mix('#a0c070', '#e04030', chole * (1 - tx)); ctx.lineWidth = 6 + chole * 14 * (1 - tx * .6); ctx.stroke();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#e8d890'; ctx.beginPath(); ctx.ellipse(-50 + i * 22, 20 - (i % 2) * 16, 12, 10, i, 0, G.TAU); ctx.fill(); ctx.strokeStyle = '#a09050'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    G.label(200, 410, chole > .3 ? 'Swollen, inflamed gallbladder' : 'Gallbladder with stones', 160, 560, {fs: 13, col: chole > .3 && tx < .5 ? '#ff9090' : undefined});
    if (chole > .2 && tx < .5) G.glow(250, 380, 180, '#ff4020', .25 * chole);
    // stones: one in cystic duct neck (colic/chole) and one in CBD
    const neck = colic * (1 - cbd * .0);
    if (neck > .05 && !(tx > .5)) { G.dot(360, 336, 11 * neck, '#f0e0a0', 0); G.label(360, 336, 'Stone in the cystic duct', 330, 250, {fs: 12}); }
    if (cbd > .05) { const sp = G.along(cbdP, tx > .5 ? 1.2 : .82); if (tx < .9) G.dot(sp[0], sp[1], 14, '#f0e0a0', 0, 1 - tx); G.label(sp[0], sp[1], tx > .5 ? 'Stone swept out at ERCP' : 'Stone blocking the common bile duct', 760, 420, {fs: 13}); }
    // bile flow
    const flowOK = (1 - jaun) * (1 - colic * .3);
    G.flow(Math.round(4 + flowOK * 10), 3, u => G.along(cbdP, u), .35, (x, y) => G.dot(x, y, 4, '#9ae070', 4));
    // duodenum
    G.duct([[420, 540], [560, 520], [700, 540]], 30, {wall: '#d89a8a', lum: '#5a3028'}); G.label(620, 525, 'Duodenum (ampulla)', 700, 580, {fs: 12});
    // bacteria for cholangitis
    if (cbd > .4 && tx < .7) { G.swarm(10, 7, 460, 260, 50, 200, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = G.rgba('#ff9060', cbd * (1 - tx)); ctx.beginPath(); ctx.ellipse(0, 0, 7, 3, 0, 0, G.TAU); ctx.fill(); ctx.restore(); }, 3); G.label(490, 360, 'Infected bile: cholangitis', 680, 330, {fs: 12, col: '#ffb090', a: cbd * (1 - tx)}); }
    // skin colour patch for jaundice
    ctx.fillStyle = G.mix('#d8a890', '#e0c040', jaun); ctx.beginPath(); ctx.arc(900, 120, 50, 0, G.TAU); ctx.fill(); G.text(900, 190, 'Skin / sclera', {fs: 12, col: '#9fb3c2'});
    const bili = (0.6 + jaun * 5.4).toFixed(1), alp = Math.round(80 + jaun * 360 + chole * 30);
    G.readout(780, 230, 205, [['Bilirubin ' + bili + ' mg/dL', bili > 1.2 ? '#ffb03a' : '#5fe08a'], ['ALP ' + alp, alp > 130 ? '#ffb03a' : '#5fe08a'], ['WBC ' + (7 + chole * 8 + cbd * 4 * (1 - tx)).toFixed(0), chole > .3 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'sbo', sim: SIM, lv: 'Organ', title: 'Small bowel obstruction: distension, third spacing and strangulation', zin: 'ischaemia',
  kw: /obstruct|sbo|adhesion|hernia|volvulus|ileus|distension|distention|vomiting|nasogastric|\bng\b|air.?fluid|closed loop|strangulat/i,
  steps: [
    {t: 'Normal transit', d: 'Peristalsis moves about 8–9 liters a day of swallowed fluid, saliva, gastric, biliary, pancreatic and intestinal secretions; nearly all of it is reabsorbed.'},
    {t: 'A band blocks the bowel', d: 'Most small bowel obstructions are from <b>adhesions</b> after surgery, then hernias and tumors. Above the block the bowel keeps squeezing (colicky pain, high-pitched sounds) and starts to fill with gas and fluid.'},
    {t: 'Distension and third spacing', d: 'The stretched wall stops absorbing and starts <b>secreting</b>. Liters of fluid sit in the lumen, the patient vomits: dehydration, low K⁺ and Cl⁻, a metabolic <b>alkalosis</b>, rising creatinine. X-ray: dilated loops with air–fluid levels.'},
    {t: 'Strangulation', d: 'Pressure in the wall and a twisted mesentery choke first the veins, then the arteries. The wall goes dusky, then black: constant pain, fever, tachycardia, rising <b>lactate</b>, peritonism. This is a surgical emergency.'}],
  tx: {on: 'Drip and suck (NG + IV fluid)', d: 'A <b>nasogastric tube</b> on suction empties the stomach and upper bowel, stops vomiting and lowers wall tension. <b>IV fluid with potassium</b> replaces the losses. Water-soluble contrast helps predict which adhesive obstructions will settle. Signs of strangulation, closed loop or a hernia mean <b>surgery</b>, not waiting.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141012', '#050404');
    const blk = G.on(1), dist = G.on(2), str = G.on(3), tx = G.tx;
    const d = dist * (1 - tx * .55);
    // proximal dilated loops, distal collapsed loops
    const prox = [[60, 120], [260, 100], [420, 150], [300, 250], [120, 280], [100, 400], [300, 430], [470, 380]];
    const dis = [[600, 380], [760, 430], [900, 380], [880, 260], [720, 230], [860, 140]];
    const pr = 26 + d * 30 + blk * 4;
    const pcol = G.mix(G.mix('#d88a80', '#a04060', d * .4), '#3a2430', str * (1 - tx * .3));
    G.duct(prox, pr, {wall: pcol, lum: '#3a2018', wt: 6 - d * 3});
    G.duct(dis, 22 - blk * 8, {wall: '#d88a80', lum: '#3a2018', wt: 6});
    // band
    if (blk > .05) { ctx.save(); ctx.globalAlpha = blk; ctx.strokeStyle = '#f0e8d8'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(500, 300); ctx.quadraticCurveTo(540, 390, 560, 460); ctx.stroke(); ctx.restore(); G.label(540, 390, 'Adhesion band', 600, 520, {fs: 13}); }
    G.duct([[470, 380], [535, 385], [600, 380]], 8 + (1 - blk) * 16, {wall: '#d88a80', lum: '#3a2018', wt: 5});
    // air-fluid levels in proximal loops
    if (d > .1) for (const [x, y] of [[260, 100], [300, 250], [120, 280], [300, 430]]) { ctx.fillStyle = G.rgba('#7a5a30', .9 * d); ctx.fillRect(x - pr * .8, y, pr * 1.6, pr * .6); ctx.strokeStyle = G.rgba('#ffffff', .7 * d); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - pr * .8, y); ctx.lineTo(x + pr * .8, y); ctx.stroke(); }
    if (d > .2) G.label(300, 250, 'Dilated loops, air–fluid levels', 330, 40, {fs: 13});
    // peristalsis contents
    const go = 1 - blk * .92;
    G.flow(14, 2, u => G.along(prox, u), .15 + go * .2, (x, y, i) => G.dot(x, y, 6, '#c0a060', 0, .8));
    G.flow(Math.round(2 + go * 12), 6, u => G.along(dis, u), .3, (x, y) => G.dot(x, y, 5, '#c0a060', 0, .8));
    G.label(860, 140, blk > .3 ? 'Collapsed bowel beyond the block' : 'Downstream bowel', 820, 70, {fs: 12});
    // fluid leaving (third space)
    if (d > .2) G.flow(10, 9, (u, i) => { const p = G.along(prox, hash(i)); return [p[0] + (hash(i + 3) - .5) * 80 * u, p[1] + u * 60]; }, .3, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 11, d * .8));
    if (str > .2 && tx < .8) { G.glow(200, 330, 200, '#5a1030', .4 * str); G.label(120, 400, 'Dusky, strangulated loop', 140, 560, {fs: 13, col: '#ff9090', a: str}); }
    if (tx > .05) { G.duct([[980, 20], [700, 30], [420, 60], [270, 98]], 4, {wall: '#e0e8f0', lum: '#a0b0c0', wt: 2, a: tx}); G.flow(8, 3, u => G.along([[270, 98], [420, 60], [700, 30], [980, 20]], u), .5, (x, y) => G.dot(x, y, 4, '#c0a060', 0, tx)); G.label(700, 30, 'NG tube on suction', 760, 110, {fs: 12, col: '#9ff0b0', a: tx}); }
    const k = (4.2 - d * 1.0 + tx * .5).toFixed(1), lac = (1 + str * 4 * (1 - tx * .2)).toFixed(1);
    G.readout(640, 500, 300, [['K⁺ ' + k + '  HCO₃⁻ ' + Math.round(24 + d * 8 - str * 10), k < 3.5 ? '#ffb03a' : '#5fe08a'], ['Lactate ' + lac + (str > .5 ? '  → operating room' : ''), lac > 2 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'ischaemia', sim: SIM, lv: 'Tissue', title: 'Mesenteric ischemia: pain out of proportion', zout: 'sbo',
  kw: /mesenteric|ischem|ischem|sma|superior mesenteric|embol|af |atrial fib|lactate|bowel infarct|non.?occlusive|nomi|colitis/i,
  steps: [
    {t: 'Villus blood supply', d: 'Each villus has an artery running up its core and a vein back down. This hairpin loop lets oxygen <b>short-circuit</b> across at the base, so the <b>villus tip</b> lives on the edge of hypoxia even in health.'},
    {t: 'The artery blocks', d: 'An <b>embolus</b> from atrial fibrillation lodges in the superior mesenteric artery just past the middle colic branch (or thrombosis on plaque; or low flow in shock on vasopressors). The pain is severe but the belly is soft: <b>pain out of proportion</b> to the examination.'},
    {t: 'Mucosa dies first', d: 'Within hours the villus tips slough. Bacteria and toxins cross the broken lining. Bloody diarrhea may appear. Lactate often rises late; a normal lactate does not exclude it. CT angiography is the test.'},
    {t: 'Transmural infarction', d: 'After 6–12 hours the whole wall dies: peritonitis, perforation, septic shock.'}],
  tx: {on: 'Heparin and revascularize', d: 'Immediate <b>heparin</b>, fluids, broad antibiotics, then open the artery (embolectomy or endovascular stent) and <b>resect dead bowel</b>, often with a second-look operation at 24–48 hours. For non-occlusive ischemia: treat the shock and reduce vasoconstrictors where possible.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#141012', '#050404');
    const occ = G.on(1), muc = G.on(2), trans = G.on(3), tx = G.tx;
    const isch = occ * (1 - tx * .8);
    // villi row
    for (let i = 0; i < 6; i++) { const x = 90 + i * 115, tip = 120, base = 420, dead = Math.min(1, muc * (1 - tx * .7) * 1.2);
      const top = tip + dead * 120 * (i % 2 ? 1 : .8);
      ctx.fillStyle = G.mix('#e8a0a0', '#3a2a34', isch * .6 + dead * .3); ctx.beginPath(); ctx.moveTo(x - 40, base); ctx.lineTo(x - 34, top + 30); ctx.quadraticCurveTo(x, top - 10, x + 34, top + 30); ctx.lineTo(x + 40, base); ctx.fill();
      // artery up, vein down
      ctx.strokeStyle = G.mix('#e02030', '#5a2030', isch); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 10, base); ctx.lineTo(x - 10, top + 40); ctx.lineTo(x + 10, top + 40); ctx.stroke();
      ctx.strokeStyle = '#5050b0'; ctx.beginPath(); ctx.moveTo(x + 10, top + 40); ctx.lineTo(x + 10, base); ctx.stroke();
      G.flow(4, i, u => u < .5 ? [x - 10, base - u * 2 * (base - top - 40)] : [x + 10, top + 40 + (u - .5) * 2 * (base - top - 40)], .5 * (1 - isch * .9), (px, py) => G.rbc(px, py, 5, 0, '#c0202c'));
      if (dead > .2) G.swarm(4, i + 5, x - 30, top - 30, 60, 40, (px, py) => G.dot(px, py, 5, '#6a4a3a', 0, dead)); }
    G.label(90, 130, 'Villus tip (least oxygen)', 120, 40, {fs: 13});
    // wall below
    G.tissue(0, 420, 1000, 60, G.mix('#e8b0a8', '#3a2a34', trans * (1 - tx)), 3, 60);
    ctx.fillStyle = G.mix('#b04a48', '#2a1a20', trans * (1 - tx)); ctx.fillRect(0, 480, 1000, 40);
    // SMA with embolus
    G.duct([[600, 590], [700, 560], [820, 545], [990, 545]], 14, {wall: '#c43a40', lum: G.mix('#8a1018', '#2a1014', isch), wt: 5});
    if (occ > .05 && tx < .9) { G.dot(760, 552, 13, '#7a1a20', 0, 1 - tx); G.label(760, 552, 'Embolus in the SMA (from AF)', 700, 450, {fs: 13}); }
    if (tx > .05) { G.flow(10, 3, u => [990 - u * 380, 545 + u * 40], .5, (x, y) => G.rbc(x, y, 7, 0, '#d0202c', tx)); G.label(860, 545, 'Artery reopened', 880, 470, {fs: 13, col: '#9ff0b0', a: tx}); }
    if (muc > .2 && tx < .7) G.swarm(10, 9, 60, 60, 760, 80, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = G.rgba('#9ad070', muc); ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.5, 0, 0, G.TAU); ctx.fill(); ctx.restore(); });
    if (trans > .2 && tx < .5) G.label(300, 500, 'Whole wall dying: perforation risk', 300, 575, {fs: 13, col: '#ff9090', a: trans});
    const lac = (1 + muc * 1.6 + trans * 5 - tx * 4 * muc).toFixed(1);
    G.readout(800, 64, 190, [['Pain ' + (occ > .3 ? '10/10' : '0/10'), occ > .3 ? '#ffb03a' : '#5fe08a'], ['Belly ' + (trans > .5 ? 'rigid' : 'soft'), trans > .5 ? '#ff6060' : '#9fb3c2'], ['Lactate ' + lac, lac > 2 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'cdiff', sim: SIM, lv: 'Tissue', title: 'C. difficile colitis: toxins and pseudomembranes', zout: 'ibd',
  kw: /c\.? ?diff|clostrid|difficile|pseudomembran|antibiotic.?associated|toxic megacolon|fidaxomicin|oral vancomycin|diarrh/i,
  steps: [
    {t: 'Healthy colon', d: 'Trillions of normal bacteria fill every niche and turn primary bile acids into secondary bile acids, which stop <i>C. difficile</i> spores from germinating. This is <b>colonization resistance</b>.'},
    {t: 'Antibiotics clear the field', d: 'Clindamycin, cephalosporins, fluoroquinolones and broad-spectrum combinations wipe out the normal flora. Swallowed spores (from hands and surfaces; alcohol gel does not kill them) germinate.'},
    {t: 'Toxins A and B', d: 'The bacteria release <b>toxins A and B</b>, which disable the colon cells\' cytoskeleton. Tight junctions open, cells die, fluid pours out: watery diarrhea, cramps, fever, a high white count.'},
    {t: 'Pseudomembranes', d: 'Fibrin, mucus, white cells and dead cells form yellow-white plaques (<b>pseudomembranes</b>). Severe disease: WBC above 15, creatinine above 1.5; fulminant: shock, ileus, <b>toxic megacolon</b>.'}],
  tx: {on: 'Oral vancomycin or fidaxomicin', d: 'Stop the trigger antibiotic if you can. Give <b>oral vancomycin</b> (it stays in the gut) or <b>fidaxomicin</b> (fewer relapses). Fulminant: higher-dose oral or rectal vancomycin plus IV metronidazole, and surgery (colectomy or loop ileostomy) for megacolon or perforation. Contact precautions and soap-and-water hand washing. Fecal transplant for repeated relapses.', at: 2},
  draw(G) { const {ctx} = G; G.bg('#14120f', '#050504');
    const abx = G.on(1), tox = G.on(2), psm = G.on(3), tx = G.tx;
    // crypts row
    const cy = 340; ctx.fillStyle = G.mix('#e8a8a0', '#c04048', tox * (1 - tx * .7)); ctx.fillRect(0, cy, 1000, 180);
    for (let i = 0; i < 9; i++) { const x = 60 + i * 110; ctx.fillStyle = '#2a1a14'; ctx.beginPath(); ctx.ellipse(x, cy + 70, 20, 64, 0, 0, G.TAU); ctx.fill();
      for (let k = 0; k < 7; k++) { const a = k / 7 * G.TAU; G.cell(x + Math.cos(a) * 30, cy + 70 + Math.sin(a) * 74, 11, 16, {fill: G.mix('#f0c0b0', '#7a4040', tox * (1 - tx) * (k % 2)), edge: '#a05050', nr: .4, seed: k + i, alpha: 1 - tox * (1 - tx) * .4 * (k % 3 === 0)}); } }
    G.label(60, cy + 70, 'Colonic crypt', 120, 575, {fs: 13});
    // normal flora
    const flora = 1 - abx * (1 - tx * .4);
    G.swarm(Math.round(6 + flora * 40), 2, 20, 40, 960, 250, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = ['#7fd6a0', '#9ac0f0', '#d0b0f0'][i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, G.TAU); ctx.fill(); ctx.restore(); }, 5);
    if (flora > .6) G.label(500, 120, 'Normal flora (colonization resistance)', 500, 30, {fs: 13});
    // C diff
    const cd = abx * (1 - tx * .85);
    G.swarm(Math.round(cd * 16), 7, 60, 120, 880, 180, (x, y, i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(.4 + i); ctx.fillStyle = G.rgba('#e8a040', Math.min(1, cd * 1.3)); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-14, -5, 28, 10, 5) : ctx.rect(-14, -5, 28, 10); ctx.fill(); ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(10, 0, 4, 0, G.TAU); ctx.fill(); ctx.restore(); });
    if (cd > .3) G.label(300, 200, 'C. difficile', 470, 30, {fs: 13, col: '#ffd090', a: cd});
    // toxins
    const tk = tox * (1 - tx);
    if (tk > .05) { G.flow(18, 4, (u, i) => [60 + hash(i) * 880, 160 + u * 180], .4, (x, y, i) => G.ion(x, y, i % 2 ? 'A' : 'B', '#ff6060', 9, tk)); G.flow(12, 9, (u, i) => [60 + hash(i + 2) * 880, cy + 10 - u * 120], .5, (x, y) => G.ion(x, y, 'H₂O', '#60c0ff', 10, tk)); G.label(780, 320, 'Toxins A and B: fluid floods out', 800, 120, {fs: 13, col: '#ff9090', a: tk}); }
    // pseudomembranes
    const pm = psm * (1 - tx * .8);
    if (pm > .05) for (let i = 0; i < 6; i++) { const x = 100 + i * 160; ctx.fillStyle = G.rgba('#f0e8b0', .85 * pm); ctx.beginPath(); ctx.ellipse(x, cy - 6, 40 + hash(i) * 20, 16, 0, 0, G.TAU); ctx.fill(); }
    if (pm > .2) G.label(260, cy - 8, 'Yellow pseudomembranes', 420, 280, {fs: 13, a: pm});
    if (tx > .05) G.swarm(10, 12, 60, 60, 880, 60, (x, y) => G.ion(x, y, 'Vanc', '#5fe08a', 13, tx));
    G.readout(20, 20, 220, [['Stools ' + Math.round(1 + tox * 9 * (1 - tx * .8)) + '/day', tox > .3 ? '#ffb03a' : '#5fe08a'], ['WBC ' + Math.round(7 + tox * 8 + psm * 10 * (1 - tx)), tox > .5 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'ibd', sim: SIM, lv: 'Tissue', title: 'Crohn\'s disease vs ulcerative colitis in the bowel wall', zin: 'cdiff',
  kw: /crohn|ulcerative colitis|\buc\b|ibd|inflammatory bowel|fistula|stricture|skip lesion|granuloma|infliximab|adalimumab|vedolizumab|mesalamine|mesalamine|5-asa|toxic megacolon/i,
  steps: [
    {t: 'Normal wall', d: 'Mucosa, submucosa, two layers of muscle and the serosa. The immune system tolerates trillions of gut bacteria behind a single layer of cells.'},
    {t: 'Ulcerative colitis: the mucosa only', d: 'UC starts in the <b>rectum</b> and spreads continuously up the colon. Inflammation stays in the <b>mucosa</b>: crypt abscesses, bleeding, bloody diarrhea with urgency, pseudopolyps. Risk: toxic megacolon and colon cancer.'},
    {t: 'Crohn\'s: the whole wall, in patches', d: 'Crohn\'s can hit anywhere from mouth to anus (most often the <b>terminal ileum</b>), with normal <b>skip</b> areas between. It is <b>transmural</b>: deep fissures, non-caseating <b>granulomas</b>, a cobblestone surface, strictures and <b>fistulas</b> to bowel, bladder, skin or perianal abscesses.'},
    {t: 'What the body shows', d: 'TNF-α and other cytokines drive both. Outside the gut: arthritis, uveitis, erythema nodosum, pyoderma gangrenosum, primary sclerosing cholangitis (UC), B12 and bile-salt malabsorption and kidney stones after ileal disease (Crohn\'s).'}],
  tx: {on: 'Steroids, then a biologic', d: 'Flares: corticosteroids (IV in severe UC). Maintenance: <b>5-ASA</b> for mild UC; <b>anti-TNF</b> (infliximab, adalimumab), vedolizumab (gut-selective), ustekinumab or JAK inhibitors for moderate–severe disease. Screen for TB and hepatitis B before biologics. Surgery: colectomy cures UC; Crohn\'s surgery saves bowel but does not cure.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#151012', '#050404');
    const uc = G.only(1) + G.on(3) * 0, cd = G.on(2), tx = G.tx;
    const ucOn = G.on(1), damp = 1 - tx * .7;
    G.text(250, 32, 'ULCERATIVE COLITIS', {fs: 15, col: ucOn > .3 ? '#ffb090' : '#6a7a88'}); G.text(750, 32, 'CROHN\'S DISEASE', {fs: 15, col: cd > .3 ? '#ffb090' : '#6a7a88'});
    ctx.strokeStyle = '#2a3a44'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(500, 50); ctx.lineTo(500, 590); ctx.stroke();
    // left: UC continuous mucosal
    wall(G, 20, 150, 460, {inf: ucOn * damp, seed: 1});
    if (ucOn > .05) { for (let i = 0; i < 7; i++) { const x = 50 + i * 62; ctx.fillStyle = G.rgba('#7a1018', .8 * ucOn * damp); ctx.beginPath(); ctx.ellipse(x, 158, 22, 10, 0, 0, G.TAU); ctx.fill(); G.dot(x, 175, 6, '#f0e0a0', 0, ucOn * damp); }
      G.flow(10, 2, (u, i) => [40 + hash(i) * 420, 150 - u * 90], .4, (x, y) => G.rbc(x, y, 6, 0, '#c0202c', ucOn * damp));
      G.label(150, 160, 'Continuous mucosal ulcers', 200, 400, {fs: 13}); G.label(240, 176, 'Crypt abscesses', 330, 440, {fs: 12}); G.label(250, 290, 'Muscle and serosa spared', 250, 480, {fs: 12, col: '#9fe8ff'}); }
    // right: Crohn's skip transmural
    wall(G, 520, 150, 460, {inf: 0, seed: 3});
    if (cd > .05) { for (const sx of [600, 860]) { ctx.fillStyle = G.rgba('#a02838', .75 * cd * damp); ctx.fillRect(sx - 60, 140, 120, 196);
        // fissure
        ctx.strokeStyle = G.rgba('#2a1010', cd * damp); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(sx, 150); ctx.lineTo(sx + 8, 230); ctx.lineTo(sx - 4, 290); ctx.lineTo(sx + 6, 340 + (sx > 700 ? 120 * cd * damp : 0)); ctx.stroke();
        for (let k = 0; k < 3; k++) { const gx = sx - 40 + k * 40, gy = 220 + (k % 2) * 30; ctx.fillStyle = G.rgba('#f0d0e0', cd * damp); ctx.beginPath(); ctx.arc(gx, gy, 12, 0, G.TAU); ctx.fill(); ctx.strokeStyle = G.rgba('#a06080', cd * damp); ctx.lineWidth = 2; ctx.stroke(); } }
      G.label(730, 200, 'Normal "skip" area', 730, 100, {fs: 12, col: '#9fe8ff'}); G.label(600, 230, 'Granulomas', 620, 400, {fs: 12}); G.label(866, 450, 'Fistula tracking out', 860, 520, {fs: 13, col: '#ffb090', a: cd * damp}); G.label(600, 300, 'Transmural inflammation', 640, 440, {fs: 12}); }
    if (tx > .05) G.swarm(12, 12, 40, 60, 920, 60, (x, y, i) => G.ion(x, y, i % 2 ? 'anti-TNF' : 'Ster', '#5fe08a', 15, tx));
    const tnf = Math.round((ucOn + cd) * 50 * damp); if (G.step >= 3) G.readout(380, 520, 240, [['CRP ' + (3 + tnf).toFixed(0) + '   Calprotectin ↑', tnf > 20 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'appendicitis', sim: SIM, lv: 'Organ', title: 'Appendicitis: why the pain moves', zout: 'sbo',
  kw: /appendic|appendix|mcburney|rlq|right lower quadrant|periumbilical|rovsing|psoas|obturator sign|appendectomy/i,
  steps: [
    {t: 'The appendix', d: 'A blind tube off the cecum, rich in lymphoid tissue. It hangs on a small mesentery carrying the single <b>appendicular artery</b>, an end artery with no backup.'},
    {t: 'Blocked', d: 'A fecolith or swollen lymphoid tissue blocks the opening. Mucus keeps being made, pressure rises and bacteria multiply. Stretching the wall is felt by <b>visceral</b> nerves (T10) as dull pain around the <b>umbilicus</b>, with nausea and loss of appetite.'},
    {t: 'Inflamed through the wall', d: 'Venous outflow is squeezed, the wall swells and inflammation reaches the serosa, touching the <b>parietal peritoneum</b>. Somatic nerves localize it: sharp pain moves to <b>McBurney\'s point</b> in the right lower quadrant. Guarding, Rovsing\'s, psoas or obturator signs, fever, raised WBC.'},
    {t: 'Gangrene and perforation', d: 'The end artery thromboses, the wall dies and perforates (usually after 36–72 hours): an abscess, or generalized <b>peritonitis</b> with a rigid abdomen and sepsis.'}],
  tx: {on: 'Antibiotics + appendectomy', d: 'IV antibiotics and laparoscopic <b>appendectomy</b>. Selected uncomplicated cases (no appendicolith) can be treated with antibiotics alone, with a recurrence risk of about 30–40%. A walled-off abscess is drained by radiology first and the appendix removed later.', at: 1},
  draw(G) { const {ctx} = G; G.bg('#14100f', '#050404');
    const blk = G.on(1), inf = G.on(2), perf = G.on(3), tx = G.tx;
    // body outline
    ctx.strokeStyle = '#3a4a56'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(280, 300, 200, 250, 0, 0, G.TAU); ctx.stroke();
    const umb = [280, 290], mcb = [380, 400];
    G.dot(umb[0], umb[1], 6, '#c0d0e0'); G.text(umb[0], umb[1] - 20, 'Umbilicus', {fs: 12, col: '#9fb3c2'});
    // pain marker
    const vis = blk * (1 - inf), som = inf * (1 - tx);
    if (vis > .05) { G.glow(umb[0], umb[1], 90, '#ffb040', .5 * vis); G.text(umb[0], umb[1] + 34, 'Dull visceral pain', {fs: 13, col: '#ffd090', a: vis}); }
    if (som > .05) { G.glow(mcb[0], mcb[1], 70 + perf * 160, '#ff3030', .55 * som); G.dot(mcb[0], mcb[1], 6, '#ffffff'); G.text(mcb[0] - 20, mcb[1] + 40, perf > .5 ? 'Whole abdomen rigid' : 'Sharp pain at McBurney\'s point', {fs: 13, col: '#ff9090', a: som, box: [100, mcb[1] + 22, 480, mcb[1] + 90]}); }
    G.text(280, 30, 'WHERE THE PATIENT FEELS IT', {fs: 13, col: '#9fb3c2'});
    // appendix zoom right
    G.text(760, 30, 'THE APPENDIX', {fs: 13, col: '#9fb3c2'});
    G.duct([[620, 120], [640, 220], [660, 300]], 50, {wall: '#d89a8a', lum: '#4a3028'}); G.label(620, 140, 'Cecum', 560, 70, {fs: 12});
    const sw = 1 + blk * .5 + inf * .6 - tx * .6 * inf;
    const ap = [[650, 285], [740, 330], [820, 420], [850, 520]];
    const col = G.mix(G.mix('#e0a090', '#d03838', inf), '#3a2420', perf * (1 - tx));
    G.duct(ap, 14 * sw, {wall: col, lum: G.mix('#5a3024', '#e0d070', blk * .5), wt: 6 + inf * 6, a: 1 - tx * .75});
    G.duct([[620, 120], [640, 220], [660, 300]], 50, {wall: '#d89a8a', lum: '#4a3028'});
    if (blk > .05) { G.dot(690, 305, 11, '#8a6a40', 0, blk * (1 - tx)); if (tx < .5) G.label(690, 305, 'Fecolith blocking the lumen', 900, 230, {fs: 12}); }
    // appendicular artery
    G.duct([[960, 300], [900, 380], [870, 470]], 4, {wall: perf > .5 && tx < .5 ? '#5a2a30' : '#d03040', lum: '#6a0c14', wt: 2});
    G.label(930, 330, 'Appendicular artery (end artery)', 870, 110, {fs: 12});
    if (perf > .2 && tx < .5) { G.swarm(18, 5, 800, 470, 180, 110, (x, y, i) => G.dot(x, y, 5, '#d0c070', 0, perf)); G.label(860, 520, 'Perforation: pus and bacteria spill', 760, 585, {fs: 13, col: '#ff9090', a: perf}); }
    if (tx > .05) G.label(840, 440, 'Removed laparoscopically', 960, 560, {fs: 12, col: '#9ff0b0', a: tx});
    G.readout(20, 520, 300, [['T ' + (37 + inf * 1.4 + perf * .8 - tx).toFixed(1) + '°C   WBC ' + Math.round(8 + inf * 7 + perf * 6 - tx * 8), inf > .3 ? '#ffb03a' : '#5fe08a']], 15);
  }});
})();
