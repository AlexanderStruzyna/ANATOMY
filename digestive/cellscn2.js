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
  draw(G) {
    const {ctx} = G; G.bg('#14121a', '#050408');
    const cir = G.on(2), ast = G.on(3), trig = G.on(4), tx = G.tx, nh3 = 1 + trig * .6, leak = cir * nh3 * (1 - tx * .7), sw = ast * Math.min(1, leak + .2) * (1 - tx * .6), P = [];
    const at = G.man(230, 455, 1.55, {rest: 0, org: {bowel: [1, ['#a08040', .12 * trig]], liver: [1, [['#c89a58', .5 * cir]]], brain: [1, ['#7a94ff', .35 * sw]], kidneys: [.85]}, over: c => { G.pipe([[4, -34], [2, -58], [-8, -74]], 3.4, '#6a78c8', '#2a3478'); if (cir > .05) { c.save(); c.globalAlpha *= cir; G.pipe([[4, -48], [16, -70], [10, -92], [2, -100]], 2.2, '#9a88e0', '#4a3490'); c.restore(); } G.pipe([[1, -92], [2, -130], [5, -175], [4, -212]], 2.6, '#6a78c8', '#2a3478'); if (cir > .05) for (let i = 0; i < 26; i++) { const a = hash(i) * G.TAU, q = Math.sqrt(hash(i + 5)); c.fillStyle = G.rgba(i % 2 ? '#e0b070' : '#9a5a30', cir * .9); c.beginPath(); c.arc(-18 + Math.cos(a) * 20 * q, -82 + Math.sin(a) * 12 * q, 2.4, 0, G.TAU); c.fill(); } }});
    const pv = [at(4, -30), at(2, -58), at(-10, -78)], sh = [at(4, -34), at(16, -70), at(10, -92), at(2, -130), at(5, -175), at(2, -226)];
    G.flow(Math.round(9 * nh3 * (1 - tx * .6)), 3, u => G.along(pv, u), .3, (x, y) => G.dot(x, y, 5, '#ffb040', 6)); if (leak > .05) G.flow(Math.round(14 * leak), 7, u => G.along(sh, u), .16, (x, y) => G.dot(x, y, 5, '#ffb040', 6, Math.min(1, leak))); G.flow(Math.round(7 * (1 - cir * .7)), 5, u => G.along([at(-14, -78), at(-12, -60), at(-24, -50)], u), .25, (x, y) => G.dot(x, y, 5, '#7fd6e8', 5));
    G.label(...at(-24, -80), cir > .3 ? 'Scarred liver clears little' : 'Liver turns ammonia into urea', 95, 395, {fs: 13}); G.label(...at(10, -22), 'Bowel germs make ammonia', 390, 560, {fs: 13}); if (cir > .2) G.label(...at(13, -78), 'Blood slips past the liver', 425, 370, {fs: 13, col: '#c0b0ff', a: cir}); G.label(...at(12, -236), 'Brain', 90, 60, {fs: 13});
    // lens 1: brain with star cells round a capillary
    ctx.save(); ctx.beginPath(); ctx.roundRect(520, 18, 462, 335, 14); ctx.fillStyle = '#3a2436'; ctx.fill(); ctx.save(); ctx.clip(); G.tissue(520, 18, 462, 335, '#6a4458', 6, 60, .6); G.duct([[500, 300], [700, 288], [1000, 305]], 19, {wall: '#c05058', lum: '#6a0c18', wt: 7}); G.flow(9, 12, u => [510 + u * 480, 297 + Math.sin(u * 7) * 6], .1, (x, y, i) => G.rbc(x, y, 10, i)); G.flow(Math.round(3 + 12 * leak), 13, u => [510 + u * 480, 294 + Math.sin(u * 20) * 10], .12, (x, y) => G.dot(x, y, 5, '#ffb040', 6));
    for (const [x, y, k] of [[640, 150, 0], [850, 165, 1]]) { const r = 34 + sw * 22; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; for (let j = 0; j < 11; j++) { const a = j / 11 * G.TAU + k * .3, L = r + 38 + hash(j + k * 5) * 34, foot = Math.sin(a) > .75, ex = Math.cos(a) * L, ey = foot ? 124 - (k ? 16 : 0) : Math.sin(a) * L; const c = G.mix('#c8a8e8', '#9ab8ff', sw); for (const [w, q] of [[9 + 6 * sw, G.mix(c, '#2a1040', .5)], [6 + 6 * sw, c]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(ex * .5 + 9 * Math.sin(j * 2), ey * .5, ex * .8, ey * .8); ctx.stroke(); ctx.lineWidth = w * .5; ctx.beginPath(); ctx.moveTo(ex * .78, ey * .78); ctx.lineTo(ex + 7, ey); ctx.moveTo(ex * .78, ey * .78); ctx.lineTo(ex - 9, ey + 5); ctx.stroke(); } if (foot) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(ex, ey, 20, 6, 0, 0, G.TAU); ctx.fill(); } } ctx.restore(); G.cell(x, y, r, r * .92, {fill: G.mix('#c8a8e8', '#a8c4ff', sw), edge: '#7050a0', nr: .4, seed: k + 7, org: 3}); if (sw > .2) G.swarm(7, k, x - r * .7, y - r * .7, r * 1.4, r * 1.4, (a, b) => G.dot(a, b, 4.5, '#eef0ff', 5, sw)); } ctx.restore(); ctx.strokeStyle = '#7a5a78'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    G.label(850, 165, sw > .3 ? 'Star cells swell with glutamine' : 'Star cells (astrocytes)', 740, 42, {fs: 13}); G.label(930, 297, leak > .2 ? 'Ammonia reaches the brain' : 'Brain capillary', 880, 335, {fs: 13});
    // lens 2: bowel
    ctx.save(); ctx.beginPath(); ctx.roundRect(520, 372, 462, 212, 14); ctx.fillStyle = '#4a3a20'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#5a4524'; ctx.fillRect(520, 372, 462, 212); G.columnar(515, 990, 508, 58, 1, {w: 40, brush: .5, goblet: 3, fill: '#d8948a'}); G.swarm(20, 2, 540, 386, 420, 100, (x, y, i) => G.germ(x, y, 8, i, '#7ab84a', tx * .5)); G.flow(Math.round(12 * nh3 * (1 - tx * .7)), 14, (u, i) => [545 + hash(i) * 410, 470 + u * 110], .25, (x, y) => G.dot(x, y, 5, '#ffb040', 6)); if (tx > .05) G.swarm(12, 11, 540, 390, 420, 95, (x, y) => G.ion(x, y, 'NH₄', '#5fe08a', 12, tx)); if (trig > .05) G.swarm(9, 15, 540, 400, 420, 90, (x, y, i) => G.rbc(x, y, 9, i, '#8a1420', trig * (1 - tx * .5))); ctx.restore(); ctx.strokeStyle = '#7a6040'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    G.label(700, 430, tx > .5 ? 'Lactulose traps ammonia in stool' : trig > .3 ? 'Trigger: blood in the gut makes more' : 'Inside the colon', 700, 388, {fs: 13, col: tx > .5 ? '#9ff0b0' : trig > .3 ? '#ffb090' : undefined});
    const nh = Math.round(30 + leak * 90); G.readout(335, 20, 175, [['NH₃ ' + nh + ' µmol/L', nh > 60 ? '#ffb03a' : '#5fe08a'], [sw > .5 ? 'Flapping hands' : sw > .2 ? 'Muddled' : 'Alert', sw > .2 ? '#ffb090' : '#9fb3c2']], 15);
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
  draw(G) {
    const {ctx} = G; G.bg('#16140f', '#060504');
    const colic = G.on(1), chole = G.on(2), cbd = G.on(3), tx = G.tx, jaun = cbd * (1 - tx), bile = '#5a7a1c', W = '#c9b878', stone = (x, y, r, a = 1) => { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x - r * .4, y - r * .5, 1, x, y, r * 1.1); g.addColorStop(0, '#fbeeb8'); g.addColorStop(.5, '#c8a050'); g.addColorStop(1, '#5a3c14'); ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = i / 9 * G.TAU + r, q = r * (.9 + hash(i + r) * .2); ctx.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(70,40,10,.7)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore(); };
    G.art('liver', 345, 190, 640, {tint: ['#5a7a20', .12 * jaun]});
    G.art('panc', 830, 545, 1); const dil = 1 + jaun * .9;
    // ducts: left and right liver ducts, common bile duct, cystic duct
    const cbdP = [[480, 200], [486, 300], [500, 400], [548, 492]], cys = [[484, 290], [440, 300], [400, 330], [366, 326]];
    G.tree([[[[330, 110], [420, 160], [478, 220]], 8 + jaun * 5], [[[630, 100], [545, 150], [482, 220]], 8 + jaun * 5], [[[478, 205], [486, 300], [500, 400], [552, 496]], 11 * dil], [cys, 7]], {wall: W, lum: bile});
    // gallbladder
    const gb = 1 + chole * .22 * (1 - tx * .7), hot = chole * (1 - tx * .8); ctx.save(); ctx.translate(262, 392); ctx.rotate(-.55); const bag = q => { ctx.beginPath(); ctx.moveTo(126 * gb, -6); ctx.bezierCurveTo(90 * gb, -24 * gb - q, 30, -66 * gb - q, -50, -66 * gb - q); ctx.bezierCurveTo(-130 * gb - q, -62 * gb, -130 * gb - q, 62 * gb, -50, 66 * gb + q); ctx.bezierCurveTo(30, 66 * gb + q, 90 * gb, 30 * gb + q, 126 * gb, 8); ctx.closePath(); };
    for (const [q, c] of [[13 + 16 * hot, G.mix('#5a6a38', '#6a1a18', hot)], [10 + 14 * hot, G.mix('#a8b070', '#d8584a', hot)], [4 + 5 * hot, G.mix('#d8d49a', '#f0a088', hot)], [0, '#3e5a14']]) { bag(q); ctx.fillStyle = c; ctx.fill(); } ctx.save(); bag(0); ctx.clip(); const gg = ctx.createRadialGradient(-50, -20, 10, -30, 0, 130); gg.addColorStop(0, '#93b03a'); gg.addColorStop(1, '#3a5210'); ctx.fillStyle = gg; ctx.fillRect(-160, -100, 320, 200); if (chole * (1 - tx) > .2) for (let i = 0; i < 14; i++) G.dot(-100 + hash(i) * 180, -44 + hash(i + 4) * 88, 4, '#e8e0b0', 0, .6 * hot); ctx.restore(); for (let i = 0; i < 9; i++) stone(-92 + (i % 5) * 25 + (i > 4 ? 12 : 0), 38 - (i > 4 ? 21 : 0) - Math.abs(i % 5 - 2) * -3, 13 + (i % 3) * 2); ctx.restore();
    if (hot > .2) G.glow(250, 395, 190, '#ff4020', .22 * hot); G.label(196, 400, chole > .3 ? 'Swollen, inflamed gallbladder' : 'Gallbladder with stones', 130, 570, {fs: 13, col: hot > .3 ? '#ff9090' : undefined});
    if (colic > .05 && tx < .5) { stone(376, 328, 13, colic); G.label(376, 322, 'Stone stuck in the neck', 90, 300, {fs: 13}); }
    // duodenum curling round the pancreas head
    G.duct([[690, 330], [600, 345], [552, 420], [560, 540], [680, 575], [800, 570]], 30, {wall: '#d8948a', lum: '#6a3a30', wt: 13}); G.art('pancreas', 775, 462, 270); G.pipe([[850, 445], [720, 475], [600, 500]], 4, '#d8c49a', '#b8a060'); G.tree([[[[494, 380], [512, 440], [560, 500]], 11 * dil]], {wall: W, lum: bile}); G.label(690, 578, 'Duodenum', 640, 588, {fs: 13}); G.label(800, 460, 'Pancreas', 900, 400, {fs: 13});
    if (cbd > .05) { const sp = [545, 484]; stone(sp[0] + tx * 40, sp[1] + tx * 30, 15, 1 - tx * .95); G.label(sp[0], sp[1], tx > .5 ? 'Stone taken out by ERCP' : 'Stone blocks the bile duct', 400, 560, {fs: 13, col: tx > .5 ? '#9ff0b0' : undefined}); }
    G.flow(Math.round(4 + (1 - jaun) * (1 - colic * .3) * 12), 3, u => G.along([[480, 200], [486, 300], [500, 400], [552, 496]], u * (1 - jaun * .15)), .2 * (1 - jaun * .85), (x, y) => G.dot(x, y, 4, '#d8f070', 4));
    if (cbd > .4 && tx < .7) { for (let i = 0; i < 12; i++) { const p = G.along(cbdP, hash(i) * .8); G.germ(p[0] + (hash(i + 3) - .5) * 18, p[1], 4.5, i + G.t * .3, '#e87a4a', 1 - cbd * (1 - tx)); } G.label(500, 390, 'Infected bile (cholangitis)', 800, 300, {fs: 13, col: '#ffb090', a: cbd * (1 - tx)}); }
    // the eye turns yellow
    ctx.save(); ctx.translate(880, 95); const eye = () => { ctx.beginPath(); ctx.moveTo(-78, 6); ctx.quadraticCurveTo(-10, -56, 78, -2); ctx.quadraticCurveTo(10, 46, -78, 6); ctx.closePath(); }; ctx.fillStyle = G.mix('#d8a890', '#d8b468', jaun); ctx.beginPath(); ctx.ellipse(0, 0, 100, 66, 0, 0, G.TAU); ctx.fill(); eye(); ctx.fillStyle = G.mix('#f6f2ee', '#f0d040', jaun); ctx.fill(); ctx.save(); eye(); ctx.clip(); const ig = ctx.createRadialGradient(0, -4, 6, 0, -4, 30); ig.addColorStop(0, '#2a1408'); ig.addColorStop(.38, '#2a1408'); ig.addColorStop(.42, '#8a5a30'); ig.addColorStop(.9, '#5a3416'); ig.addColorStop(1, '#2a1608'); ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, -4, 30, 0, G.TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-9, -14, 5, 0, G.TAU); ctx.fill(); ctx.restore(); eye(); ctx.strokeStyle = '#5a2c1c'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); G.text(880, 180, jaun > .3 ? 'Yellow eyes' : 'White of the eye is clear', {fs: 13});
    const bili = (0.6 + jaun * 5.4).toFixed(1), alp = Math.round(80 + jaun * 360 + chole * 30);
    G.readout(800, 205, 188, [['Bilirubin ' + bili, bili > 1.2 ? '#ffb03a' : '#5fe08a'], ['ALP ' + alp + '  WBC ' + (7 + chole * 8 + cbd * 4 * (1 - tx)).toFixed(0), alp > 130 || chole > .3 ? '#ffb03a' : '#5fe08a']], 15);
  }});

S.push({id: 'sbo', sim: SIM, lv: 'Organ', title: 'Small bowel obstruction: distension, third spacing and strangulation', zin: 'ischaemia',
  kw: /obstruct|sbo|adhesion|hernia|volvulus|ileus|distension|distention|vomiting|nasogastric|\bng\b|air.?fluid|closed loop|strangulat/i,
  steps: [
    {t: 'Normal transit', d: 'Peristalsis moves about 8–9 liters a day of swallowed fluid, saliva, gastric, biliary, pancreatic and intestinal secretions; nearly all of it is reabsorbed.'},
    {t: 'A band blocks the bowel', d: 'Most small bowel obstructions are from <b>adhesions</b> after surgery, then hernias and tumors. Above the block the bowel keeps squeezing (colicky pain, high-pitched sounds) and starts to fill with gas and fluid.'},
    {t: 'Distension and third spacing', d: 'The stretched wall stops absorbing and starts <b>secreting</b>. Liters of fluid sit in the lumen, the patient vomits: dehydration, low K⁺ and Cl⁻, a metabolic <b>alkalosis</b>, rising creatinine. X-ray: dilated loops with air–fluid levels.'},
    {t: 'Strangulation', d: 'Pressure in the wall and a twisted mesentery choke first the veins, then the arteries. The wall goes dusky, then black: constant pain, fever, tachycardia, rising <b>lactate</b>, peritonism. This is a surgical emergency.'}],
  tx: {on: 'Drip and suck (NG + IV fluid)', d: 'A <b>nasogastric tube</b> on suction empties the stomach and upper bowel, stops vomiting and lowers wall tension. <b>IV fluid with potassium</b> replaces the losses. Water-soluble contrast helps predict which adhesive obstructions will settle. Signs of strangulation, closed loop or a hernia mean <b>surgery</b>, not waiting.', at: 1},
  draw(G) {
    const {ctx} = G; G.bg('#1a1010', '#070404');
    const blk = G.on(1), dist = G.on(2), str = G.on(3), tx = G.tx, d = dist * (1 - tx * .55), sd = str * (1 - tx * .3);
    // belly wall round the picture, then the loops
    G.glow(500, 300, 620, '#7a2a28', .55);
    const loop = (P, r, col, a = 1) => { ctx.save(); ctx.globalAlpha *= a; const path = () => { ctx.beginPath(); ctx.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); ctx.lineTo(...P[P.length - 1]); }; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [q, c] of [[1.09, G.mix(col, '#1a0408', .65)], [1, G.mix(col, '#5a0c18', .3)], [.86, col], [.6, G.mix(col, '#ffe0d4', .22)], [.3, G.mix(col, '#fff0ea', .42)]]) { path(); ctx.strokeStyle = c; ctx.lineWidth = 2 * r * q; ctx.stroke(); }
      let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const n = Math.round(L / 17), S = []; for (let i = 0; i <= n; i++) S.push(G.along(P, i / n)); for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) S[i] = [(S[i - 1][0] + S[i][0] * 2 + S[i + 1][0]) / 4, (S[i - 1][1] + 2 * S[i][1] + S[i + 1][1]) / 4]; for (let i = 1; i < n; i++) { const an = Math.atan2(S[i + 1][1] - S[i - 1][1], S[i + 1][0] - S[i - 1][0]); ctx.save(); ctx.translate(...S[i]); ctx.rotate(an); ctx.strokeStyle = G.rgba(G.mix(col, '#3a0410', .6), .32); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 4, r * .93, 0, -1.4, 1.4); ctx.stroke(); if (i % 5 === 2) { ctx.strokeStyle = G.rgba(G.mix('#c82a34', '#3a1030', sd), .7); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, r * .9); ctx.quadraticCurveTo(-7, r * .4, 3, r * .1); ctx.moveTo(-4, r * .5); ctx.quadraticCurveTo(-12, r * .3, -10, 0); ctx.stroke(); } ctx.restore(); } ctx.restore(); };
    const prox = [[-40, 110], [200, 84], [430, 130], [370, 262], [120, 262], [80, 400], [270, 440], [480, 385]], dis = [[610, 385], [780, 455], [930, 400], [900, 280], [720, 250], [740, 140], [1040, 130]], pr = 34 + d * 26 + blk * 5, col = G.mix(G.mix('#e09488', '#c06a72', d * .5), '#4a2038', sd);
    // fan of vessels in the mesentery
    for (let i = 0; i < 9; i++) G.pipe([[300, 350], [210 + i * 22, 300 + (i % 2) * 70], G.along(prox, .25 + i * .075)], 2.6, G.mix('#d06058', '#5a2a48', sd), G.mix('#a01824', '#2a0c20', sd));
    loop([[480, 385], [545, 388], [612, 385]], 15 + (1 - blk * (1 - tx * .2)) * 18, G.mix('#e09488', '#a05058', blk)); loop(dis, 33 - blk * 10, '#e09488');  loop(prox, pr, col);
    if (blk > .05) { ctx.save(); ctx.globalAlpha *= blk; ctx.lineCap = 'round'; for (const [w, c] of [[17, '#8a6a58'], [13, '#ead8c4'], [5, '#fff6ea']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(505, 268); ctx.quadraticCurveTo(552, 380, 566, 520); ctx.stroke(); } ctx.restore(); G.label(555, 440, 'Scar band squeezes the bowel', 640, 555, {fs: 13}); } else G.label(545, 388, 'Food moves on freely', 600, 540, {fs: 13});
    // lens: what is inside a swollen loop
    { const x = 700, y = 130; const ex = 575, ey = 150; ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, 118, 0, G.TAU); ctx.fillStyle = '#1a0c0c'; ctx.fill(); ctx.save(); ctx.clip(); const r = 62 + d * 34; ctx.translate(ex, ey); ctx.fillStyle = G.mix(col, '#5a0c18', .2); ctx.beginPath(); ctx.arc(0, 0, r + 18 - d * 8, 0, G.TAU); ctx.fill(); ctx.fillStyle = G.mix(col, '#ffe0d4', .3); ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, G.TAU); ctx.fill(); ctx.fillStyle = '#2a1412'; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * G.TAU, q = r - (1 - d * .8) * 9 * Math.abs(Math.sin(a * 11)); ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.clip(); const lev = 34 - d * 34 - Math.sin(G.t) * 2; ctx.fillStyle = '#a88a3c'; ctx.fillRect(-120, lev, 240, 200); ctx.fillStyle = '#d8c070'; ctx.fillRect(-120, lev, 240, 4); for (let i = 0; i < 9 * d + 4; i++) G.dot(-50 + hash(i) * 100, 46 + hash(i + 4) * 24, 5 + hash(i) * 4, ['#8a6a2c', '#c0a050', '#6a7a3a'][i % 3], 0); ctx.restore(); ctx.strokeStyle = '#e8d8c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, 118, 0, G.TAU); ctx.stroke(); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(408, 190); ctx.lineTo(464, 175); ctx.stroke(); ctx.restore(); G.text(ex, 20, d > .3 ? 'Inside: gas on top, fluid below' : 'Inside a loop', {fs: 13}); }
    const go = 1 - blk * .92; if (go > .3) { G.flow(10, 2, u => G.along(prox, u), .06, (x, y) => G.glow(x, y, 22, '#ffe0a0', .35)); G.flow(9, 6, u => G.along(dis, u), .06, (x, y) => G.glow(x, y, 20, '#ffe0a0', .35)); }
    G.label(840, 262, blk > .3 ? 'Empty, collapsed bowel' : 'Bowel further down', 850, 340, {fs: 13});
    if (d > .2) { G.flow(12, 9, (u, i) => { const p = G.along(prox, hash(i)); return [p[0] + (hash(i + 3) - .5) * 60 * u, p[1] + pr + u * 40]; }, .2, (x, y) => G.dot(x, y, 5, '#7ad0ff', 6, d * .85)); G.label(120, 330, 'Fluid leaks out of the blood', 150, 525, {fs: 13, a: d}); }
    if (str > .2 && tx < .8) G.label(300, 445, 'Dark loop: blood supply cut off', 330, 580, {fs: 13, col: '#ff9090', a: str});
    if (tx > .05) { ctx.save(); ctx.globalAlpha *= tx; ctx.lineCap = 'round'; for (const [w, c] of [[11, '#4a6a78'], [8, '#d8eef6'], [4, '#c0a060']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-10, 40); ctx.quadraticCurveTo(140, 40, 250, 98); ctx.stroke(); } ctx.restore(); G.flow(8, 3, u => G.along([[250, 98], [140, 48], [-10, 40]], u), .3, (x, y) => G.dot(x, y, 3.5, '#e8c878', 0, tx)); G.label(120, 48, 'Stomach tube on suction', 210, 24, {fs: 13, col: '#9ff0b0', a: tx}); }
    const k = (4.2 - d * 1.0 + tx * .5).toFixed(1), lac = (1 + str * 4 * (1 - tx * .2)).toFixed(1);
    G.readout(745, 510, 240, [['K⁺ ' + k + '  HCO₃⁻ ' + Math.round(24 + d * 8 - str * 10), k < 3.5 ? '#ffb03a' : '#5fe08a'], ['Lactate ' + lac + (str > .5 ? ': operate now' : ''), lac > 2 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'ischaemia', sim: SIM, lv: 'Tissue', title: 'Mesenteric ischemia: pain out of proportion', zout: 'sbo',
  kw: /mesenteric|ischem|ischem|sma|superior mesenteric|embol|af |atrial fib|lactate|bowel infarct|non.?occlusive|nomi|colitis/i,
  steps: [
    {t: 'Villus blood supply', d: 'Each villus has an artery running up its core and a vein back down. This hairpin loop lets oxygen <b>short-circuit</b> across at the base, so the <b>villus tip</b> lives on the edge of hypoxia even in health.'},
    {t: 'The artery blocks', d: 'An <b>embolus</b> from atrial fibrillation lodges in the superior mesenteric artery just past the middle colic branch (or thrombosis on plaque; or low flow in shock on vasopressors). The pain is severe but the belly is soft: <b>pain out of proportion</b> to the examination.'},
    {t: 'Mucosa dies first', d: 'Within hours the villus tips slough. Bacteria and toxins cross the broken lining. Bloody diarrhea may appear. Lactate often rises late; a normal lactate does not exclude it. CT angiography is the test.'},
    {t: 'Transmural infarction', d: 'After 6–12 hours the whole wall dies: peritonitis, perforation, septic shock.'}],
  tx: {on: 'Heparin and revascularize', d: 'Immediate <b>heparin</b>, fluids, broad antibiotics, then open the artery (embolectomy or endovascular stent) and <b>resect dead bowel</b>, often with a second-look operation at 24–48 hours. For non-occlusive ischemia: treat the shock and reduce vasoconstrictors where possible.', at: 1},
  draw(G) {
    const {ctx} = G; G.bg('#1a1210', '#080504');
    const occ = G.on(1), muc = G.on(2), trans = G.on(3), tx = G.tx, isch = occ * (1 - tx * .8), dead = Math.min(1, muc * (1 - tx * .7) * 1.2), W = 106, base = 340;
    G.gutwall(0, base, 1000, {h: 150, dead: Math.max(isch * .25, trans * (1 - tx * .7))}); ctx.fillStyle = 'rgba(20,10,16,' + .0 + ')';
    for (let i = 0; i < 7; i++) { const x = 60 + i * 148, h = 262 * (1 - dead * .45 * (i % 2 ? 1 : .8)), t = G.villus(x, base, h, W, {sick: isch * .45 + dead * .55});
      G.flow(5, i, u => u < .5 ? [x - 17, base - u * 2 * (h - 44)] : [x + 17, base - (1 - u) * 2 * (h - 44)], .1 * (1 - isch * .95), (px, py) => G.rbc(px, py, 5.5, 0, G.mix('#e0303a', '#5a2a34', isch)));
      if (dead > .2) { G.swarm(6, i + 5, x - 46, t - 50, 92, 46, (px, py, k) => G.cell(px, py, 8, 7, {fill: '#8a6a64', edge: '#4a3434', org: 0, alpha: dead, seed: k})); } }
    G.label(60, 95 + dead * 100, dead > .3 ? 'Tips die first and shed' : 'Tip: gets the least oxygen', 140, 28, {fs: 13});
    // the feeding artery with a branch up into the wall
    const lum = G.mix('#8a1018', '#3a1418', isch); G.tree([[[[1010, 552], [860, 552], [560, 552], [-10, 552]], 21], [[[250, 552], [240, 520], [240, 488]], 9], [[[480, 552], [470, 520], [470, 488]], 9]], {wall: '#d27a72', lum});
    if (occ > .05) { if (tx < .9) { G.clot(760, 552, 46, 19, occ * (1 - tx)); } G.label(748, 545, tx > .5 ? 'Artery reopened' : 'Clot from the heart blocks the artery', 660, 515, {fs: 13, col: tx > .5 ? '#9ff0b0' : undefined}); } else G.label(700, 552, 'Mesenteric artery', 700, 515, {fs: 13});
    G.flow(Math.round(18 * (1 - isch * .55)), 3, u => [1010 - u * (isch > .5 ? 205 : 1030), 552 + Math.sin(u * 20) * 7], isch > .5 ? .05 : .14, (x, y, i) => G.rbc(x, y, 10, i));
    if (muc > .2 && tx < .7) G.swarm(14, 9, 40, 30, 740, 130, (x, y, i) => G.germ(x, y, 6, i, '#7ac05a', 1 - muc));
    if (trans > .2 && tx < .5) G.label(330, 430, 'Whole wall dying: it can burst', 200, 580, {fs: 13, col: '#ff9090', a: trans});
    const lac = (1 + muc * 1.6 + trans * 5 - tx * 4 * muc).toFixed(1);
    G.readout(815, 20, 170, [['Pain ' + (occ > .3 ? '10/10' : '0/10'), occ > .3 ? '#ffb03a' : '#5fe08a'], ['Belly ' + (trans > .5 ? 'rigid' : 'soft'), trans > .5 ? '#ff6060' : '#9fb3c2'], ['Lactate ' + lac, lac > 2 ? '#ff6060' : '#5fe08a']], 15);
  }});

S.push({id: 'cdiff', sim: SIM, lv: 'Tissue', title: 'C. difficile colitis: toxins and pseudomembranes', zout: 'ibd',
  kw: /c\.? ?diff|clostrid|difficile|pseudomembran|antibiotic.?associated|toxic megacolon|fidaxomicin|oral vancomycin|diarrh/i,
  steps: [
    {t: 'Healthy colon', d: 'Trillions of normal bacteria fill every niche and turn primary bile acids into secondary bile acids, which stop <i>C. difficile</i> spores from germinating. This is <b>colonization resistance</b>.'},
    {t: 'Antibiotics clear the field', d: 'Clindamycin, cephalosporins, fluoroquinolones and broad-spectrum combinations wipe out the normal flora. Swallowed spores (from hands and surfaces; alcohol gel does not kill them) germinate.'},
    {t: 'Toxins A and B', d: 'The bacteria release <b>toxins A and B</b>, which disable the colon cells\' cytoskeleton. Tight junctions open, cells die, fluid pours out: watery diarrhea, cramps, fever, a high white count.'},
    {t: 'Pseudomembranes', d: 'Fibrin, mucus, white cells and dead cells form yellow-white plaques (<b>pseudomembranes</b>). Severe disease: WBC above 15, creatinine above 1.5; fulminant: shock, ileus, <b>toxic megacolon</b>.'}],
  tx: {on: 'Oral vancomycin or fidaxomicin', d: 'Stop the trigger antibiotic if you can. Give <b>oral vancomycin</b> (it stays in the gut) or <b>fidaxomicin</b> (fewer relapses). Fulminant: higher-dose oral or rectal vancomycin plus IV metronidazole, and surgery (colectomy or loop ileostomy) for megacolon or perforation. Contact precautions and soap-and-water hand washing. Fecal transplant for repeated relapses.', at: 2},
  draw(G) {
    const {ctx} = G; G.bg('#1c160e', '#0a0704');
    const abx = G.on(1), tox = G.on(2), psm = G.on(3), tx = G.tx, cy = 290, hurt = tox * (1 - tx * .75);
    G.gutwall(0, cy + 176, 1000, {h: 170, hot: hurt > .5 ? 1 : 0}); G.tissue(0, cy, 1000, 180, G.mix('#cc7a78', '#c43a42', hurt), 3, 220);
    for (let i = 0; i < 12; i++) G.crypt(42 + i * 84, cy, 166, 72, {sick: hurt * (i % 3 === 1 ? 1 : i % 3 ? .5 : .25)});
    G.label(42 + 84, cy + 90, 'Pit with mucus cells', 130, 585, {fs: 13});
    const flora = 1 - abx * (1 - tx * .4);
    G.swarm(Math.round(5 + flora * 34), 2, 20, 60, 960, 200, (x, y, i) => i % 4 === 3 ? G.germ(x, y, 6, 0, '#9a7ad8', 0, true) : G.germ(x, y, 6.5, i, ['#5ab87a', '#5a94d8', '#b07ad8'][i % 3]), 5);
    if (flora > .6) G.label(500, 140, 'Healthy mix of bacteria', 500, 28, {fs: 13});
    const cd = abx * (1 - tx * .85); G.swarm(Math.round(cd * 15), 7, 60, 110, 880, 150, (x, y, i) => { G.germ(x, y, 12, .4 + i, '#e89a3a', 1 - Math.min(1, cd * 1.3)); G.dot(x + Math.cos(.4 + i) * 15, y + Math.sin(.4 + i) * 15, 6, '#fff0c0', 0, cd); });
    if (cd > .3) G.label(300, 200, 'C. difficile with its spores', 470, 28, {fs: 13, col: '#ffd090', a: cd});
    const tk = tox * (1 - tx); if (tk > .05) { G.flow(22, 4, (u, i) => [30 + hash(i) * 940, 150 + u * 180], .25, (x, y, i) => { ctx.save(); ctx.globalAlpha *= tk; ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = i % 2 ? '#ff5a5a' : '#ff8a4a'; for (const [a, b, r] of [[-5, 0, 6], [4, -3, 5], [5, 5, 4]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, G.TAU); ctx.fill(); } ctx.restore(); }); G.flow(16, 9, (u, i) => [42 + Math.floor(hash(i + 2) * 12) * 84, cy + 60 - u * 170], .3, (x, y) => G.dot(x, y, 6, '#7ad0ff', 6, tk)); G.label(790, 215, 'Toxins A and B: fluid floods out', 790, 80, {fs: 13, col: '#ff9090', a: tk}); }
    const pm = psm * (1 - tx * .8); if (pm > .05) { for (let i = 0; i < 6; i++) { const x = 84 + i * 168, w = 62 + hash(i) * 22; ctx.save(); ctx.globalAlpha *= pm; const g = ctx.createLinearGradient(0, cy - 44, 0, cy + 24); g.addColorStop(0, '#fbf2c4'); g.addColorStop(1, '#b89a50'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w, cy + 8); ctx.bezierCurveTo(x - w * .9, cy - 34, x - w * .3, cy - 52, x, cy - 46); ctx.bezierCurveTo(x + w * .5, cy - 50, x + w * .9, cy - 26, x + w, cy + 8); ctx.quadraticCurveTo(x, cy + 34, x - w, cy + 8); ctx.fill(); for (let k = 0; k < 26; k++) { const a = hash(k + i * 9), b = hash(k * 3 + i); ctx.fillStyle = k % 3 ? 'rgba(150,110,50,.55)' : 'rgba(96,60,140,.7)'; ctx.beginPath(); ctx.arc(x + (a - .5) * w * 1.5, cy - 8 - (b - .4) * 40 * (1 - Math.abs(a - .5) * 1.6), 2.6, 0, G.TAU); ctx.fill(); } ctx.restore(); } G.label(252, cy - 24, 'Yellow patches of pus and dead cells', 300, 170, {fs: 13, a: pm}); }
    if (tx > .05) G.swarm(14, 12, 60, 70, 880, 170, (x, y, i) => G.mol(x, y, 11, '#5fe08a', i, tx));
    G.readout(20, 20, 200, [['Stools ' + Math.round(1 + tox * 9 * (1 - tx * .8)) + '/day', tox > .3 ? '#ffb03a' : '#5fe08a'], ['WBC ' + Math.round(7 + tox * 8 + psm * 10 * (1 - tx)), tox > .5 ? '#ff6060' : '#5fe08a']], 15);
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
  draw(G) {
    const {ctx} = G; G.bg('#14100f', '#050404');
    const blk = G.on(1), inf = G.on(2), perf = G.on(3), tx = G.tx, hot = inf * (1 - tx), bad = perf * (1 - tx), vis = blk * (1 - inf);
    // where it hurts
    const at = G.man(205, 330, 1.95, {rest: .001, org: {bowel: [.85]}}), umb = at(0, -34), mcb = at(-24, -8);
    G.dot(umb[0], umb[1], 5, '#6a4038'); if (vis > .05) { G.glow(umb[0], umb[1], 95, '#ffb040', .6 * vis); G.label(...umb, 'Dull pain round the navel', 110, 60, {fs: 13, col: '#ffd090', a: vis}); } if (hot > .05) { G.glow(mcb[0], mcb[1], 70 + perf * 120, '#ff3030', .65 * hot); G.label(...mcb, perf > .5 ? 'Whole belly rigid' : 'Sharp pain, lower right', 110, 60, {fs: 13, col: '#ff9090', a: hot}); } if (blk < .5) G.label(...umb, 'Navel', 110, 60, {fs: 13});
    // cecum with its bands and pouches, end of the small bowel, appendix cut open
    ctx.fillStyle = '#2c1414'; ctx.fillRect(400, 0, 600, 600); G.glow(720, 300, 420, '#7a2a28', .5); G.duct([[400, 330], [470, 318], [560, 300]], 30, {wall: '#dc988c', lum: '#5a3024', wt: 14});
    ctx.save(); const cec = q => { ctx.beginPath(); ctx.moveTo(500 - q, -20); for (const [x, y, x2, y2] of [[472, 60, 506, 118], [462, 178, 500, 240], [456, 330, 540, 378]]) ctx.quadraticCurveTo(x - q, y, x2 - q, y2 + (y2 > 300 ? q : 0)); ctx.quadraticCurveTo(620, 420 + q, 690 + q, 350 + q); ctx.quadraticCurveTo(738 + q, 290, 692 + q, 232); ctx.quadraticCurveTo(736 + q, 170, 694 + q, 112); ctx.quadraticCurveTo(730 + q, 50, 690 + q, -20); ctx.closePath(); }; for (const [q, c] of [[13, '#6a2a2a'], [10, '#d8948a'], [2, '#f0c0b0'], [-4, '#4a2c1c']]) { cec(q); ctx.fillStyle = c; ctx.fill(); } ctx.save(); cec(-4); ctx.clip(); for (const y of [118, 240]) for (const [x, s] of [[494, 1], [702, -1]]) { ctx.fillStyle = '#e0a496'; ctx.beginPath(); ctx.ellipse(x, y, 52, 10, .1 * s, 0, G.TAU); ctx.fill(); } G.swarm(26, 21, 520, 10, 160, 340, (x, y, i) => G.dot(x, y, 9 + (i % 4) * 4, ['#8a6430', '#7a5426', '#a07a40'][i % 3], 0)); ctx.restore(); ctx.restore(); G.label(560, 60, 'Cecum (first part of the colon)', 560, 28, {fs: 13});
    const sw = 1 + blk * .35 + inf * .5 - tx * .5 * inf, ap = [[640, 372], [664, 440], [748, 470], [838, 430], [900, 330]], col = G.mix(G.mix('#dc988c', '#d83434', inf), '#3a2028', bad), a = 1 - tx * .8;
    G.pipe([[1000, 190], [930, 250], [850, 330], [790, 420]], 5, bad > .5 ? '#5a2a30' : '#d04048', bad > .5 ? '#2a0c14' : '#9a1420'); for (let i = 0; i < 4; i++) G.pipe([[930 - i * 40, 250 + i * 42], G.along(ap, .92 - i * .16)], 2.4, bad > .5 ? '#5a2a30' : '#d04048', bad > .5 ? '#2a0c14' : '#9a1420');
    G.duct(ap, 17 * sw, {wall: col, lum: G.mix('#5a3024', '#c8b860', blk * .8), wt: 14 + inf * 9, a}); { const e = ap[4], r = 17 * sw + 14 + inf * 9; ctx.save(); ctx.globalAlpha *= a; ctx.translate(e[0], e[1]); ctx.rotate(Math.atan2(-100, 62)); ctx.fillStyle = G.mix(col, '#5a0c18', .3); ctx.beginPath(); ctx.arc(-1, 0, r, -1.57, 1.57); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-1, 0, r - 5, -1.57, 1.57); ctx.fill(); ctx.fillStyle = G.mix('#5a3024', '#c8b860', blk * .8); ctx.beginPath(); ctx.arc(-1, 0, 17 * sw, -1.57, 1.57); ctx.fill(); ctx.restore(); }
    if (blk > .05 && tx < .9) { ctx.save(); ctx.globalAlpha *= blk * a; const g = ctx.createRadialGradient(660, 412, 2, 666, 420, 26); g.addColorStop(0, '#c89a5a'); g.addColorStop(1, '#4a2c10'); ctx.fillStyle = g; G.blobPath(666, 420, 20 * sw * .9, 24, 4, .1); ctx.fill(); ctx.restore(); G.label(666, 420, 'Hard stool plug', 520, 480, {fs: 13}); G.swarm(Math.round(16 * blk * a), 5, 720, 420, 130, 40, (x, y, i) => G.germ(x, y, 5, i, '#7ac05a')); if (hot > .2) G.swarm(7, 8, 730, 420, 120, 40, (x, y) => G.wbc(x, y, 11, hot)); }
    if (bad > .2) { G.glow(840, 470, 90, '#2a0a10', .7 * bad); ctx.save(); ctx.globalAlpha *= bad; ctx.fillStyle = '#c8b860'; G.blobPath(842, 505, 88, 46, 6, .2); ctx.fill(); ctx.restore(); G.flow(16, 15, (u, i) => [838 + (hash(i) - .5) * 190 * u, 450 + u * 130], .2, (x, y, i) => i % 2 ? G.germ(x, y, 5, i, '#7ac05a', 1 - bad) : G.dot(x, y, 6, '#e8dc90', 0, bad)); G.label(850, 510, 'Burst: pus and germs spill out', 760, 582, {fs: 13, col: '#ff9090', a: bad}); }
    G.label(...G.along(ap, .8), tx > .5 ? 'Appendix removed' : inf > .3 ? 'Swollen, red appendix' : 'Appendix', 910, 560, {fs: 13, col: tx > .5 ? '#9ff0b0' : undefined}); G.label(925, 255, 'Its only artery', 880, 150, {fs: 13});
    if (tx > .05) { ctx.save(); ctx.globalAlpha *= tx; for (let i = 0; i < 6; i++) { ctx.strokeStyle = '#e8f0f4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(612 + i * 11, 392); ctx.lineTo(616 + i * 11, 404); ctx.stroke(); } ctx.restore(); }
    G.readout(795, 20, 190, [['Temp ' + (98.6 + inf * 2.5 + perf * 1.4 - tx * 1.8).toFixed(1) + '°F', inf > .3 ? '#ffb03a' : '#5fe08a'], ['WBC ' + Math.round(8 + inf * 7 + perf * 6 - tx * 8), inf > .3 ? '#ffb03a' : '#5fe08a']], 15);
  }});
})();
