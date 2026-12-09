// Cell-level scenes for the endocrine simulator. Each scene: build(K) lays out cells, organelles, membrane proteins,
// vessels and molecule streams in a 1000 x 625 world; steps switch streams on in order (flags accumulate) and set the
// camera [x, y, zoom] and a spotlight focus [x, y, r]; drugs and diseases override the flags so the cell reacts.
// Sources for mechanisms: standard physiology texts (Boron and Boulpaep, Guyton and Hall, Williams Textbook of
// Endocrinology). Teaching model: sizes and speeds are exaggerated, ratios are approximate.
const ION = {K:'#b58cff', Na:'#ffd23f', Ca:'#6cf08a', H:'#ff5a5a', I:'#c77dff', Cl:'#7fe0d0', P:'#ffa94d'};
const T4 = '#ffd166', T3 = '#ffb4e0';
// stream through the membrane at angle deg: from outside (d>0) to inside (d<0) or the reverse
const thru = (K, c, deg, out = 70, inn = -55) => [K.at(c, deg, out), K.at(c, deg, 14), K.at(c, deg, -14), K.at(c, deg, inn)];
const rev = a => a.slice().reverse();

export const SCENES = {};

// ======================================================================= 1. beta cell
SCENES.beta = {
  n:'Beta cell: how glucose makes insulin come out', where:'Pancreatic islet (beta cell)', group:'Glucose', img:['islet', 'islet_ihc'],
  build(K) {
    K.vessel([[-60, 565], [1060, 565]], 72, {fen:true, rbc:1.2});
    const c = K.cell({cx:500, cy:265, rx:390, ry:198, tint:'#e6d9e6', seed:4,
      sick:F => F.dm1 ? 0.85 : F.dm2 ? 0.35 : 0});
    K.nucleus(c, 690, 225, 92, 74); K.er(c, 690, 225, 108, 110, 250, 3); K.golgi(c, 470, 190, 0.1);
    K.mitos(c, [[330, 300, 0.4], [420, 372, -0.3], [570, 365, 0.2], [250, 225, 1.3], [600, 118, 0.1], [800, 360, 0.6]], {glow:F => F.atp});
    // proteins
    K.prot('glut2', c, 115, 'transporter', '#7fd3ff', 'GLUT2', {state:F => F.glc ? 1 : 0.2, info:'GLUT2 glucose transporter: high capacity and low affinity, so glucose inside the beta cell tracks blood glucose. (Human beta cells also use GLUT1.)', hi:F => F.step === 1});
    K.prot('katp', c, 200, 'channel', '#b58cff', 'K-ATP channel', {state:F => F.katpShut ? 0 : 1, gate:'#ffd23f', info:'ATP-sensitive potassium channel (Kir6.2 pore + SUR1). Open at rest, letting K+ leak out and holding the cell at about -70 mV. ATP closes it; sulfonylureas close it by binding SUR1; diazoxide holds it open.', hi:F => F.step === 4 || F.drug === 'su'});
    K.prot('cav', c, 72, 'channel', '#6cf08a', 'Voltage-gated Ca channel', {state:F => F.ca ? 1 : 0, info:'L-type voltage-gated calcium channel: opens when the membrane depolarises. Calcium entry is the trigger for insulin granule fusion.', hi:F => F.step === 5, drugX:F => F.drug === 'oct'});
    K.prot('glp1r', c, 300, 'gpcr', '#7fe08a', 'GLP-1 receptor', {state:F => F.glp1 ? 1 : 0, lig:'#7fe08a', info:'GLP-1 receptor (Gs-coupled). Gut GLP-1 and drugs like semaglutide raise cAMP, which amplifies insulin release ONLY when glucose is already high, so on their own they rarely cause hypoglycaemia.'});
    K.prot('sstr', c, 250, 'gpcr', '#ffb4e0', 'Somatostatin receptor', {state:F => F.drug === 'oct' ? 1 : 0, lig:'#ffb4e0', info:'Somatostatin receptor (SSTR2/5, Gi-coupled). Somatostatin from delta cells, or octreotide, lowers cAMP and calcium entry, so granules stay put.'});
    // molecules
    K.flow('glcBlood', [[-30, 555], [1030, 560]], {shape:'glc', size:6, rate:F => F.hiGlc ? 4.5 : 1.4, speed:65, spread:22, max:45});
    K.flow('glcIn', [[300, 555], ...thru(K, c, 115, 18, -30), [370, 325]], {shape:'glc', size:6, rate:F => F.glc ? 2.4 : 0, on:F => F.glc, speed:42, spread:6});
    K.flow('g6p', [[370, 325], [395, 350], [415, 368]], {shape:'g6p', size:5.5, rate:2, on:F => F.gk, speed:22, spread:4});
    K.flow('atp1', [[420, 372], [320, 300], [215, 238], K.at(c, 200, -22)], {shape:'atp', size:6, rate:3, on:F => F.atp, speed:60, spread:10});
    K.flow('atp2', [[330, 300], [250, 260], K.at(c, 200, -22)], {shape:'atp', size:6, rate:2, on:F => F.atp, speed:55, spread:8});
    K.flow('kout', [K.at(c, 200, -70), ...thru(K, c, 200, 90, -18).slice(1)], {shape:'ion', col:ION.K, size:5, rate:3, speed:40, spread:7, max:16, block:F => F.katpShut ? 0.32 : null, keep:true});
    K.flow('cain', [K.at(c, 72, 80), ...thru(K, c, 72, 14, -40).slice(1), [560, 395]], {shape:'ion', col:ION.Ca, size:5, rate:F => F.ca ? 3 : 0, on:F => F.ca, speed:46, spread:7, block:F => F.drug === 'oct' ? 0.25 : null});
    K.flow('gran', [[470, 225], [500, 320], K.at(c, 88, -14)], {shape:'ves', col:'#cfe2ff', core:'#3a6fb0', size:11, rate:F => F.exo ? (F.glp1 ? 2.6 : F.dm2 ? 0.6 : 1.5) : 0, on:F => F.exo, speed:38, spread:30, fuse:true, emit:'ins', emitN:3});
    K.flow('ins', [K.at(c, 88, 4), [512, 512], [560, 548], [1060, 556]], {shape:'hex', col:'#66c8ff', size:7, rate:0, speed:70, spread:14, max:60});
    K.flow('glp1d', [[760, -30], K.at(c, 300, 28)], {shape:'pep', col:'#7fe08a', size:6, rate:2, on:F => F.glp1, speed:60, spread:16});
    K.flow('camp', [K.at(c, 300, -20), [620, 200], [530, 300]], {shape:'camp', size:5, rate:2.5, on:F => F.glp1, speed:45, spread:12});
    K.flow('sud', [[40, 30], K.at(c, 200, 26)], {shape:'drug', col:'#fff1a8', size:7, rate:2, on:F => F.drug === 'su', speed:80, spread:14});
    K.flow('octd', [[260, -40], K.at(c, 250, 26)], {shape:'drug', col:'#ffb4e0', size:7, rate:2, on:F => F.drug === 'oct', speed:70, spread:14});
    K.flow('tcells', [[-60, 110], [130, 50], [330, 30], [520, 25], [760, 40], [990, 120]], {shape:'tcell', size:22, rate:0.5, on:F => F.dm1, speed:28, spread:30, max:6, wander:true});
    // granules waiting at the membrane when nothing triggers them
    K.draw((g, F) => { if (F.dm1) return; const n = F.exo ? 3 : 7; for (let i = 0; i < n; i++) { const [x, y] = K.at(c, 50 + i * 12, -18); g.globalAlpha = 0.9; g.fillStyle = '#cfe2ff'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillStyle = '#3a6fb0'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.globalAlpha = 1; } });
    // amyloid (amylin) deposits in type 2 diabetes
    K.draw((g, F) => { if (!F.dm2) return; g.fillStyle = 'rgba(255,170,200,.45)'; for (const [x, y, r] of [[160, 470, 26], [880, 470, 30], [700, 500, 20]]) { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineTo(x + Math.cos(a) * r * (0.7 + 0.3 * Math.sin(i * 2.3)), y + Math.sin(a) * r * 0.6); } g.fill(); } });
    K.label(370, 325, 'Glucokinase: glucose sensor', {on:F => F.gk, dx:-70, dy:-40});
    K.label(420, 372, 'Mitochondria: ATP', {on:F => F.atp, dx:40, dy:46});
    K.label(...K.at(c, 200, 0), 'K-ATP channel', {dx:-10, dy:-48});
    K.label(...K.at(c, 115, 0), 'GLUT2', {dx:-50, dy:24});
    K.label(...K.at(c, 72, 0), 'Ca channel', {dx:60, dy:30, on:F => F.step >= 4 || F.drug});
    K.label(470, 200, 'Golgi: insulin packed into granules', {dx:0, dy:-46});
    K.label(...K.at(c, 300, 0), 'GLP-1 receptor', {on:F => F.glp1, dx:40, dy:-30});
    K.label(...K.at(c, 250, 0), 'Somatostatin receptor', {on:F => F.drug === 'oct', dx:-40, dy:-30});
    K.label(690, 225, 'Nucleus: insulin gene', {dx:40, dy:-90});
    K.region_label(900, 565, 'Capillary blood', {});
    K.label(900, 545, 'Insulin to the portal vein', {on:F => F.exo, dx:0, dy:-40, col:'#66c8ff'});
    K.label(330, 40, 'T cells attacking (type 1)', {on:F => F.dm1, dx:0, dy:28, col:'#ff6a6a'});
    K.tap(470, 205, 'Golgi', 'Proinsulin is folded in the ER, then cut in the Golgi and granules into insulin plus C-peptide (equal amounts, which is why C-peptide measures your own insulin).');
    K.tap(690, 225, 'Nucleus', 'Holds the insulin gene; glucose also switches on insulin gene transcription over hours.');
  },
  hud:[
    {n:'Blood glucose', v:F => F.hiGlc ? 0.85 : F.drug === 'su' ? 0.15 : 0.35, col:'#7fd3ff', txt:v => Math.round(40 + v * 300) + ' mg/dL'},
    {n:'ATP:ADP', v:F => F.atp ? 0.9 : 0.3, col:'#ffd23f'},
    {n:'Membrane', v:F => F.katpShut ? 0.75 : 0.15, col:'#b58cff', txt:v => Math.round(-72 + v * 45) + ' mV'},
    {n:'Insulin out', v:F => F.exo ? (F.glp1 ? 1 : F.dm2 ? 0.35 : 0.7) : F.dm1 ? 0 : 0.06, col:'#66c8ff'},
  ],
  steps:[
    {t:'The beta cell at rest', d:'Fasting glucose. The K-ATP channels on the left are open, so potassium leaks out and the inside sits at about -70 mV. Insulin granules wait under the membrane. Blood flows through the fenestrated capillary below.', cam:[500, 312, 1]},
    {t:'Glucose rises and enters through GLUT2', d:'After a meal, blood glucose climbs. GLUT2 transporters let glucose in freely, so the level inside the cell matches the blood.', set:{glc:true, hiGlc:true}, cam:[340, 440, 2.1], focus:[335, 452, 55]},
    {t:'Glucokinase traps it as glucose-6-phosphate', d:'Glucokinase is the glucose sensor: it is not inhibited by its product, so its speed rises in step with blood glucose. Mutations here cause MODY 2 (mild, stable high glucose).', set:{gk:true}, cam:[380, 340, 2.3], focus:[380, 335, 48]},
    {t:'Mitochondria burn it: ATP rises', d:'Glycolysis and the Krebs cycle feed the mitochondria, which make ATP. The ATP:ADP ratio in the cell climbs.', set:{atp:true}, cam:[360, 320, 1.6], focus:[400, 340, 110]},
    {t:'ATP shuts the K-ATP channel', d:'ATP binds the Kir6.2 pore and closes it. Potassium can no longer leave (it piles up inside), so the membrane depolarises from about -70 toward -40 mV.', set:{katpShut:true}, cam:[180, 215, 2.4], focus:[118, 200, 50]},
    {t:'Calcium channels open', d:'Depolarisation opens L-type voltage-gated calcium channels. Calcium rushes in from the outside, where it is about 10,000 times more concentrated.', set:{ca:true}, cam:[600, 420, 2.1], focus:[600, 458, 50]},
    {t:'Calcium fuses the granules: insulin is released', d:'Calcium triggers SNARE proteins to fuse granules with the membrane (exocytosis). A fast first phase (docked granules, about 10 minutes) is followed by a slower second phase. Each granule releases insulin hexamers with zinc, and C-peptide.', set:{exo:true}, cam:[520, 470, 1.8], focus:[512, 462, 70]},
    {t:'Insulin goes to the liver first', d:'Islet blood drains into the portal vein, so the liver sees 2 to 3 times more insulin than the rest of the body and clears about half of it on the first pass. That is why injected insulin (into the general circulation) never matches the body perfectly.', set:{portal:true}, cam:[700, 470, 1.15]},
  ],
  drugs:{
    su:{n:'Sulfonylurea (gliclazide)', mark:'harm', badge:'Sulfonylurea', at:[118, 200], cam:[260, 320, 1.4], set:{katpShut:true, ca:true, exo:true, glc:false, gk:false, atp:false, hiGlc:false},
      d:'Binds SUR1 and shuts the K-ATP channel whatever the glucose is. Insulin pours out even when glucose is low, so sulfonylureas cause hypoglycaemia, which can last for a day or more in overdose or kidney failure. Treat with dextrose and octreotide.'},
    glp1:{n:'GLP-1 agonist (semaglutide)', mark:'boost', badge:'GLP-1 agonist', at:[695, 97], cam:[580, 260, 1.2], set:{glc:true, hiGlc:true, gk:true, atp:true, katpShut:true, ca:true, exo:true, glp1:true},
      d:'Raises cAMP, which amplifies glucose-triggered insulin release, slows stomach emptying and lowers glucagon. Because it only amplifies, it rarely causes hypoglycaemia on its own.'},
    oct:{n:'Octreotide', mark:'block', badge:'Octreotide', at:[367, 82], cam:[460, 300, 1.2], set:{glc:true, hiGlc:true, gk:true, atp:true, katpShut:true, ca:false, exo:false},
      d:'Acts like somatostatin: lowers cAMP and blocks calcium entry, so granules stay inside even with the channel shut. Used for sulfonylurea overdose when hypoglycaemia keeps coming back, and for insulinoma.'},
    dm1:{n:'Type 1 diabetes', mark:'harm', badge:'Autoimmune attack', at:[500, 160], cam:[500, 300, 1], set:{glc:true, hiGlc:true, gk:false, atp:false, katpShut:false, ca:false, exo:false, dm1:true},
      d:'T cells destroy beta cells (antibodies to GAD, IA-2, ZnT8 and insulin are markers). Symptoms appear once roughly 80 to 90% are gone. No insulin means glucose cannot be stored and fat breaks down to ketones: DKA.'},
    dm2:{n:'Type 2 diabetes', mark:'harm', badge:'Beta cell strain', at:[500, 160], cam:[500, 312, 1], set:{glc:true, hiGlc:true, gk:true, atp:true, katpShut:true, ca:true, exo:true, dm2:true},
      d:'Insulin resistance makes the beta cell work harder; over years glucose and fat toxicity and amylin (IAPP) deposits wear it out. The first phase of release is lost early, so glucose spikes after meals.'},
  },
  facts:['Insulin is made as preproinsulin, then proinsulin; cutting out C-peptide leaves the A and B chains joined by two disulfide bonds.', 'Half-life of insulin in blood is about 5 minutes; C-peptide lasts about 30 minutes and is cleared by the kidney.', 'Incretins (GLP-1, GIP) are why oral glucose triggers more insulin than the same glucose given IV.', 'Neonatal diabetes from activating K-ATP mutations (KCNJ11, ABCC8) can be treated with sulfonylurea tablets instead of insulin.'],
  bedside:['Low glucose with high insulin and high C-peptide: insulinoma or sulfonylurea (check a sulfonylurea screen). High insulin with low C-peptide: injected insulin.', 'After treating sulfonylurea hypoglycaemia with dextrose, the glucose spike can trigger more insulin release: octreotide stops this rebound.'],
};

// ======================================================================= 2. insulin action on muscle and fat
SCENES.insact = {
  n:'Insulin at a muscle cell: glucose in, potassium in', where:'Skeletal muscle and fat', group:'Glucose', img:['muscle', 'fat'],
  build(K) {
    K.vessel([[75, -60], [75, 690]], 74, {rbc:1.2});
    const c = K.cell({cx:540, cy:315, rx:380, ry:240, n:2.4, tint:'#efd2d2', seed:9, sick:F => F.resist ? 0.25 : 0});
    K.nucleus(c, 760, 210, 70, 44, {rot:0.2}); K.nucleus(c, 820, 450, 60, 38, {rot:-0.3});
    K.mitos(c, [[350, 200, 0.1], [420, 470, -0.2], [600, 520, 0.4], [640, 140, -0.1], [300, 380, 1.4]]);
    // myofibril striations
    K.draw((g, F) => { g.strokeStyle = 'rgba(160,60,80,.18)'; g.lineWidth = 6; for (let x = 230; x < 900; x += 26) { g.beginPath(); g.moveTo(x, 120); g.lineTo(x, 510); g.stroke(); } });
    const ir = K.prot('ir', c, 180, 'rtk', '#66c8ff', 'Insulin receptor', {state:F => F.rec ? 1 : 0, info:'Insulin receptor: a tyrosine kinase. Insulin binding makes the two halves phosphorylate each other (yellow dots), then IRS-1, which starts the PI3K and Akt signal.', hi:F => F.step === 1, drugX:F => F.resist});
    K.prot('g4a', c, 205, 'transporter', '#9fe6a8', 'GLUT4', {state:F => F.glut4 ? 1 : 0, info:'GLUT4: the insulin-responsive glucose transporter of muscle and fat. Without insulin it sits inside the cell in vesicles. Exercise also moves GLUT4 to the surface, without insulin (via AMPK).', hi:F => F.step === 4});
    K.prot('g4b', c, 158, 'transporter', '#9fe6a8', 'GLUT4', {state:F => F.glut4 ? 1 : 0, info:'GLUT4 glucose transporter, now in the surface membrane.'});
    K.prot('nak', c, 232, 'pump', '#ffd23f', 'Na/K ATPase', {state:F => F.kshift ? 1 : 0.2, info:'Sodium-potassium pump: 3 Na+ out, 2 K+ in, using ATP. Insulin (and beta-2 agonists like salbutamol) speed it up, which is why insulin lowers blood potassium.', hi:F => F.step === 6 || F.drug === 'hyperk'});
    K.flow('insb', [[75, -40], [75, 690]], {shape:'hex', col:'#66c8ff', size:6, rate:F => F.ins ? 2.5 : 0, on:F => F.ins, speed:70, spread:20});
    K.flow('insr', [[75, 230], [120, 285], K.at(c, 180, 26)], {shape:'hex', col:'#66c8ff', size:7, rate:1.5, on:F => F.ins, speed:50, spread:6});
    K.flow('sig', [K.at(c, 180, -26), [300, 330], [420, 350], [520, 360]], {shape:'camp', col:'#ffd23f', size:5, rate:3, on:F => F.sig, speed:55, spread:12, block:F => F.resist ? 0.35 : null});
    K.flow('v1', [[540, 380], [380, 300], K.at(c, 205, -14)], {shape:'ves', col:'#bff3d6', size:10, rate:1, on:F => F.trans, speed:40, spread:16, fuse:true});
    K.flow('v2', [[540, 380], [380, 360], K.at(c, 158, -14)], {shape:'ves', col:'#bff3d6', size:10, rate:1, on:F => F.trans, speed:40, spread:16, fuse:true});
    K.flow('glcb', [[75, -40], [75, 690]], {shape:'glc', size:6, rate:F => F.glut4 ? 2 : 4, speed:60, spread:22});
    K.flow('gin1', [[85, 200], ...thru(K, c, 205, 40, -40), [560, 420]], {shape:'glc', size:6, rate:2.6, on:F => F.glut4, speed:45, spread:7});
    K.flow('gin2', [[85, 420], ...thru(K, c, 158, 40, -40), [580, 440]], {shape:'glc', size:6, rate:2.2, on:F => F.glut4, speed:45, spread:7});
    K.flow('kin', [[85, 120], ...thru(K, c, 232, 40, -50), [420, 200]], {shape:'ion', col:ION.K, size:5, rate:F => F.drug === 'hyperk' ? 5 : 3, on:F => F.kshift, speed:42, spread:8});
    K.flow('naout', [[400, 230], ...rev(thru(K, c, 232, 60, -40)).slice(0, 3), [70, 80]], {shape:'ion', col:ION.Na, size:5, rate:3, on:F => F.kshift, speed:42, spread:8});
    K.flow('kout', [[460, 300], ...rev(thru(K, c, 250, 60, -30)).slice(1), [90, 40]], {shape:'ion', col:ION.K, size:5, rate:2.5, on:F => F.noins, speed:35, spread:9});
    K.flow('kcl', [[75, -40], [75, 690]], {shape:'ion', col:ION.K, size:5, rate:4, on:F => F.drug === 'kcl', speed:70, spread:22});
    // GLUT4 storage vesicles and glycogen rosettes
    K.draw((g, F) => { const n = F.trans ? 3 : 9; for (let i = 0; i < n; i++) { const x = 520 + (i % 3) * 26, y = 360 + Math.floor(i / 3) * 24; g.fillStyle = 'rgba(191,243,214,.85)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#ffe6b0'; g.lineWidth = 1.3; g.stroke(); } });
    K.draw((g, F) => { const n = F.glyco ? 14 : F.noins ? 1 : 4; for (let i = 0; i < n; i++) { const x = 600 + (i * 53) % 230, y = 420 + (i * 37) % 70; g.fillStyle = 'rgba(255,255,255,.65)'; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; g.beginPath(); g.arc(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 3, 0, 7); g.fill(); } } });
    K.draw((g, F) => { if (!F.resist) return; for (const [x, y, r] of [[380, 230, 26], [460, 430, 22], [690, 330, 30]]) { const gr = g.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r); gr.addColorStop(0, '#fff7c8'); gr.addColorStop(1, '#e0b84a'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
    K.label(...K.at(c, 180, 0), 'Insulin receptor', {dx:70, dy:-30});
    K.label(420, 350, 'IRS-1, PI3K, Akt', {on:F => F.sig, dx:20, dy:-50});
    K.label(546, 380, 'GLUT4 storage vesicles', {dx:60, dy:60});
    K.label(...K.at(c, 205, 0), 'GLUT4', {on:F => F.glut4, dx:-20, dy:-36});
    K.label(...K.at(c, 232, 0), 'Na/K pump', {dx:20, dy:-40});
    K.label(700, 440, 'Glycogen', {on:F => F.glyco, dx:40, dy:50});
    K.label(460, 430, 'Fat droplets inside muscle', {on:F => F.resist, dx:60, dy:60, col:'#ff9f43'});
    K.region_label(75, 600, 'Capillary', {});
  },
  hud:[
    {n:'Insulin', v:F => F.ins ? 0.85 : 0.05, col:'#66c8ff'},
    {n:'Blood glucose', v:F => F.noins ? 0.95 : F.glut4 ? (F.resist ? 0.7 : 0.35) : 0.75, col:'#7fd3ff', txt:v => Math.round(40 + v * 400) + ' mg/dL'},
    {n:'Blood K+', v:F => F.noins ? 0.8 : F.drug === 'kcl' ? 0.6 : F.kshift ? (F.drug === 'hyperk' ? 0.4 : 0.35) : 0.55, col:'#b58cff', txt:v => (2.5 + v * 4.5).toFixed(1) + ' mmol/L'},
  ],
  steps:[
    {t:'A muscle cell before insulin', d:'Muscle is the biggest store of glucose after a meal. Without insulin its glucose transporters (GLUT4) are hidden inside vesicles, so little glucose gets in.', cam:[500, 312, 1]},
    {t:'Insulin reaches the receptor', d:'Insulin leaves the capillary and binds the alpha subunits of the insulin receptor on the surface.', set:{ins:true, rec:true}, cam:[170, 310, 2.2], focus:[160, 315, 55]},
    {t:'The signal: IRS-1, PI3K, Akt', d:'The receptor phosphorylates itself and IRS-1. PI3K makes PIP3, which activates Akt (protein kinase B). This is the step that fails in insulin resistance.', set:{sig:true}, cam:[340, 330, 1.7], focus:[360, 340, 90]},
    {t:'GLUT4 vesicles move to the surface', d:'Akt releases the brake (AS160) on the GLUT4 vesicles, which travel to the membrane and fuse, adding transporters within minutes.', set:{trans:true}, cam:[330, 330, 1.5], focus:[300, 320, 110]},
    {t:'Glucose floods in', d:'With GLUT4 in the membrane, glucose uptake rises 10 to 20 fold. Blood glucose falls.', set:{glut4:true}, cam:[230, 320, 1.6], focus:[175, 320, 80]},
    {t:'Stored as glycogen (and fat in fat cells)', d:'Insulin activates glycogen synthase and blocks glycogen breakdown. In fat cells it builds triglyceride and switches off hormone-sensitive lipase, which stops the fatty acid flood that makes ketones.', set:{glyco:true}, cam:[680, 420, 1.6], focus:[700, 440, 90]},
    {t:'The Na/K pump pulls potassium in', d:'Insulin speeds up the Na/K ATPase, moving potassium from the blood into cells. Serum potassium falls within 15 to 30 minutes: useful in hyperkalaemia, dangerous in DKA if potassium is already low.', set:{kshift:true}, cam:[190, 140, 1.9], focus:[160, 105, 60]},
  ],
  drugs:{
    ins:{n:'IV insulin', mark:'boost', badge:'Insulin infusion', at:[100, 300], cam:[400, 312, 1.05], set:{ins:true, rec:true, sig:true, trans:true, glut4:true, glyco:true, kshift:true},
      d:'Everything switches on: glucose moves into cells and potassium follows. Check potassium before and every 1 to 2 hours; hold insulin if K is under 3.3 mmol/L.'},
    hyperk:{n:'Insulin + dextrose for high K', mark:'boost', badge:'Insulin + dextrose', at:[160, 105], cam:[200, 170, 1.7], set:{ins:true, rec:true, sig:true, trans:true, glut4:true, kshift:true},
      d:'10 units of regular insulin IV with 25 g of dextrose shifts potassium into cells and lowers serum K by about 0.6 to 1 mmol/L for a few hours. It does not remove potassium from the body; that needs the kidneys, binders or dialysis.'},
    resist:{n:'Insulin resistance', mark:'harm', badge:'Insulin resistance', at:[160, 315], cam:[400, 320, 1.1], set:{ins:true, rec:true, sig:true, trans:false, glut4:false, resist:true},
      d:'Insulin binds, but fat inside the cell (diacylglycerol, ceramides) and inflammation block IRS-1 signalling. Few GLUT4 reach the surface, glucose stays high and the beta cells must make more insulin. Exercise, weight loss, metformin and GLP-1 drugs improve it.'},
    noins:{n:'No insulin (DKA)', mark:'harm', badge:'No insulin', at:[160, 315], cam:[400, 312, 1], set:{ins:false, rec:false, sig:false, trans:false, glut4:false, glyco:false, kshift:false, noins:true},
      d:'Without insulin, glucose cannot enter and potassium shifts out of cells (with acidosis and high osmolality). Serum K looks normal or high while total body potassium is depleted by the urine.'},
    kcl:{n:'Potassium chloride', mark:'boost', badge:'IV potassium', at:[75, 200], cam:[200, 312, 1.3], set:{ins:true, rec:true, sig:true, trans:true, glut4:true, kshift:true},
      d:'Replaces the potassium that insulin is moving into cells. In DKA add 20 to 40 mmol per litre of fluid once K is under 5.0 to 5.5 and urine is flowing.'},
  },
  facts:['Brain, liver, red cells and beta cells take up glucose without insulin (GLUT1, GLUT2, GLUT3).', 'Muscle takes up about 80% of an insulin-stimulated glucose load.', 'Exercise moves GLUT4 to the membrane without insulin, which is why exercise lowers glucose and can cause hypoglycaemia in people on insulin.'],
  bedside:['Insulin with dextrose for hyperkalaemia: recheck glucose hourly for 4 to 6 hours (late hypoglycaemia, especially in kidney failure).', 'Never start an insulin infusion in DKA until potassium is known.'],
};

// ======================================================================= 3. DKA: fat to liver to ketones
SCENES.dka = {
  n:'DKA: how no insulin makes ketones and acid', where:'Fat cell, liver cell and blood', group:'Glucose', img:['liver', 'fat'],
  build(K) {
    K.vessel([[-60, 560], [1060, 560]], 74, {rbc:1});
    const fat = K.cell({cx:200, cy:255, rx:165, ry:175, tint:'#f2e6c8', seed:3});
    const hep = K.cell({cx:650, cy:285, rx:300, ry:205, n:2.6, tint:'#e7c6b8', seed:7});
    K.draw(g => { const gr = g.createRadialGradient(180, 230, 10, 195, 255, 140); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, '#e8c860'); g.fillStyle = gr; g.beginPath(); g.ellipse(198, 258, 135, 140, 0, 0, 7); g.fill(); });
    K.nucleus(fat, 310, 330, 30, 18, {rot:1.2});
    K.nucleus(hep, 640, 200, 64, 58); K.er(hep, 640, 200, 78, 180, 330, 2);
    K.mitos(hep, [[520, 330, 0.3, 70], [600, 400, -0.2, 70], [740, 360, 0.5, 70], [820, 240, 1.2, 60], [470, 230, 1.0, 60]], {glow:F => F.keto});
    K.prot('gcgr', hep, 300, 'gpcr', '#f0a35a', 'Glucagon receptor', {state:F => F.gcg ? 1 : 0, lig:'#f0a35a', info:'Glucagon receptor (Gs). High glucagon with no insulin switches the liver to making glucose and ketones.'});
    K.prot('ir', hep, 255, 'rtk', '#66c8ff', 'Insulin receptor', {state:F => F.ins ? 1 : 0, info:'Insulin receptor. Insulin lowers cAMP, switches on acetyl-CoA carboxylase (malonyl-CoA blocks CPT-1, so fatty acids stop entering mitochondria) and stops ketone production.'});
    K.prot('cpt', hep, 160, 'transporter', '#ffe08a', 'FA uptake (CD36)', {state:F => F.ffaIn ? 1 : 0, info:'Fatty acids enter the liver cell, then cross into mitochondria on carnitine palmitoyltransferase 1 (CPT-1). Low insulin means low malonyl-CoA, so CPT-1 is wide open.'});
    K.prot('glut2', hep, 95, 'transporter', '#7fd3ff', 'GLUT2', {state:F => F.glcOut ? 1 : 0.3, info:'GLUT2 lets new glucose out of the liver cell into the blood.'});
    K.prot('mct', hep, 120, 'transporter', '#ff9f43', 'Ketone exit (MCT)', {state:F => F.keto ? 1 : 0, info:'Monocarboxylate transporters carry acetoacetate and beta-hydroxybutyrate out to the blood.'});
    K.prot('hsl', fat, 70, 'transporter', '#ffe08a', 'Fatty acid exit', {state:F => F.lipo ? 1 : 0, info:'Hormone-sensitive lipase and ATGL split stored triglyceride into fatty acids and glycerol; insulin normally blocks them.'});
    K.prot('kch', hep, 200, 'channel', '#b58cff', 'K+ channel', {state:F => F.kout ? 1 : 0.4, info:'Potassium leaves cells in DKA: H+ moves in, insulin is missing and high osmolality drags water and K+ out.'});
    K.flow('gcgb', [[-40, 540], [520, 548], K.at(hep, 300, 26)], {shape:'pep', col:'#f0a35a', size:6, rate:1.8, on:F => F.gcg, speed:65, spread:10});
    K.flow('ffa1', [[230, 300], ...thru(K, fat, 70, 60, -40).reverse().slice(0, 3), [300, 540], [420, 552], [470, 520], ...thru(K, hep, 160, 30, -30).slice(1), [520, 330]], {shape:'ffa', size:7, rate:F => F.ffaIn ? 3 : F.lipo ? 2 : 0, on:F => F.lipo, speed:55, spread:8, block:F => F.ffaIn ? null : 0.55});
    K.flow('ket', [[600, 400], [560, 470], ...thru(K, hep, 120, 50, -30).reverse().slice(1, 3), [560, 560], [1060, 556]], {shape:'ket', size:7, rate:F => F.euglyc ? 3.5 : 3, on:F => F.keto, speed:55, spread:14});
    K.flow('hplus', [[480, 560], [1060, 562]], {shape:'ion', col:ION.H, size:5, rate:F => F.acid ? (F.drug === 'bicarb' ? 2 : 4) : 0, on:F => F.acid, speed:60, spread:26, max:50});
    K.flow('glcout', [[700, 330], ...thru(K, hep, 95, 50, -40).reverse().slice(0, 3), [690, 560], [1060, 560]], {shape:'glc', size:6, rate:F => F.glcOut ? 3 : 0, on:F => F.glcOut, speed:55, spread:12});
    K.flow('kout', [[560, 300], ...thru(K, hep, 200, 60, -40).reverse().slice(0, 3), [330, 545], [-40, 556]], {shape:'ion', col:ION.K, size:5, rate:2.6, on:F => F.kout, speed:45, spread:10});
    K.flow('kin', [[220, 560], [360, 548], ...thru(K, hep, 200, 60, -40).slice(1), [600, 300]], {shape:'ion', col:ION.K, size:5, rate:F => F.drug === 'kcl' ? 3.5 : 2.5, on:F => F.kin, speed:45, spread:10});
    K.flow('kcl', [[-40, 560], [1060, 560]], {shape:'ion', col:ION.K, size:5, rate:4, on:F => F.drug === 'kcl', speed:70, spread:24});
    K.flow('water', [[-40, 560], [1060, 560]], {shape:'h2o', size:6, rate:5, on:F => F.drug === 'fluids', speed:80, spread:26});
    K.flow('insd', [[-40, 548], [540, 540], K.at(hep, 255, 26)], {shape:'hex', col:'#66c8ff', size:7, rate:2, on:F => F.ins, speed:70, spread:10});
    K.flow('bic', [[-40, 560], [1060, 560]], {shape:'ion', col:'#9fe6f4', size:5, rate:F => F.drug === 'bicarb' ? 4 : 0, on:F => F.drug === 'bicarb', speed:70, spread:24});
    K.label(200, 250, 'Stored fat (triglyceride)', {dx:0, dy:-150});
    K.label(...K.at(hep, 300, 0), 'Glucagon receptor', {dx:40, dy:-30});
    K.label(520, 330, 'Mitochondria: beta-oxidation', {on:F => F.ffaIn, dx:-60, dy:-90});
    K.label(...K.at(hep, 120, 0), 'Ketones out', {on:F => F.keto, dx:-70, dy:30, col:'#ff9f43'});
    K.label(...K.at(hep, 95, 0), 'Glucose out', {on:F => F.glcOut, dx:40, dy:36});
    K.label(...K.at(hep, 200, 0), 'K+ shifts', {on:F => F.kout || F.kin, dx:-40, dy:-40});
    K.label(900, 560, 'H+ (acid)', {on:F => F.acid, dx:0, dy:-42, col:'#ff5a5a'});
    K.region_label(120, 560, 'Blood', {});
  },
  hud:[
    {n:'Insulin', v:F => F.ins ? 0.8 : 0.02, col:'#66c8ff'},
    {n:'Glucose', v:F => F.ins ? 0.45 : F.euglyc ? 0.3 : F.glcOut ? (F.drug === 'fluids' ? 0.6 : 0.85) : 0.5, col:'#7fd3ff', txt:v => Math.round(60 + v * 600) + ' mg/dL'},
    {n:'Ketones', v:F => F.ins ? 0.25 : F.keto ? 0.9 : 0.1, col:'#ff9f43', txt:v => (v * 7).toFixed(1) + ' mmol/L'},
    {n:'pH', v:F => F.ins ? 0.7 : F.acid ? 0.15 : 0.8, col:'#ff5a5a', txt:v => (6.9 + v * 0.55).toFixed(2)},
    {n:'Serum K+', v:F => F.kin ? (F.drug === 'kcl' ? 0.42 : 0.3) : F.kout ? 0.78 : 0.45, col:'#b58cff', txt:v => (2.5 + v * 4.5).toFixed(1)},
  ],
  steps:[
    {t:'No insulin, lots of glucagon', d:'In new type 1 diabetes, missed insulin, or illness (infection, MI), insulin is absent and glucagon, cortisol and adrenaline are high. Glucagon binds the liver cell on the right.', set:{gcg:true}, cam:[500, 312, 1]},
    {t:'Fat breaks down (lipolysis)', d:'Without insulin, hormone-sensitive lipase in the fat cell is unopposed. Triglyceride splits into free fatty acids, which pour into the blood.', set:{lipo:true}, cam:[260, 380, 1.5], focus:[262, 420, 70]},
    {t:'Fatty acids enter liver mitochondria', d:'Low insulin and high glucagon lower malonyl-CoA, which opens CPT-1, the gate into mitochondria.', set:{ffaIn:true}, cam:[470, 380, 1.6], focus:[480, 360, 80]},
    {t:'Beta-oxidation makes ketone bodies', d:'Acetyl-CoA floods out of beta-oxidation faster than the Krebs cycle can use it and is turned into acetoacetate and beta-hydroxybutyrate (about 3:1, more in severe DKA). Acetone breathes off as the fruity smell.', set:{keto:true}, cam:[600, 420, 1.6], focus:[610, 420, 90]},
    {t:'Ketoacids release H+: metabolic acidosis', d:'Each ketoacid gives up a hydrogen ion. Bicarbonate is used up buffering them, the anion gap widens, and breathing becomes deep and fast (Kussmaul) to blow off CO2.', set:{acid:true}, cam:[800, 520, 1.5], focus:[820, 560, 80]},
    {t:'The liver pours out glucose', d:'Glucagon drives glycogen breakdown and gluconeogenesis while muscle and fat cannot take glucose up. Glucose spills into urine and drags water, sodium and potassium with it (osmotic diuresis): typical losses are 6 litres of water and 300 to 600 mmol of potassium.', set:{glcOut:true}, cam:[720, 470, 1.4], focus:[700, 480, 70]},
    {t:'Potassium shifts out of cells', d:'Acidosis, no insulin and high osmolality move potassium from cells into blood. Serum K can be normal or high while the body is badly depleted, so it crashes when insulin starts.', set:{kout:true}, cam:[400, 420, 1.3], focus:[355, 300, 60]},
  ],
  drugs:{
    ins:{n:'IV insulin infusion', mark:'boost', badge:'Insulin 0.1 unit/kg/h', at:[560, 120], cam:[560, 330, 1], set:{gcg:false, lipo:false, ffaIn:false, keto:false, acid:false, glcOut:false, kout:false, kin:true, ins:true},
      d:'Insulin stops lipolysis and ketone production, lets glucose into cells and drives potassium back in. Ketones and acid clear over 12 to 24 hours; glucose falls faster, so add dextrose when it reaches about 250 mg/dL (14 mmol/L) and keep the insulin running until ketones clear.'},
    fluids:{n:'IV fluids', mark:'boost', badge:'0.9% saline / balanced', at:[300, 520], cam:[500, 480, 1.1], set:{fluid:true},
      d:'The first and most urgent treatment: restores circulating volume and kidney flow, which dilutes glucose and lets the kidney excrete glucose and ketones. Glucose often falls by 20 to 30% before any insulin.'},
    kcl:{n:'Potassium replacement', mark:'boost', badge:'IV potassium', at:[400, 540], cam:[420, 440, 1.2], set:{gcg:false, lipo:false, ffaIn:false, keto:false, acid:false, glcOut:false, kout:false, kin:true, ins:true},
      d:'As insulin moves potassium into cells, serum K falls. Add 20 to 40 mmol per litre once K is under 5.0 to 5.5. If K is under 3.3, give potassium first and hold insulin (risk of arrhythmia and respiratory muscle weakness).'},
    bicarb:{n:'Bicarbonate', mark:'harm', badge:'Bicarbonate', at:[700, 560], cam:[700, 500, 1.3], set:{},
      d:'Rarely helps: it does not stop ketone production, it lowers potassium further, raises CO2 that crosses into brain cells (paradoxical CSF acidosis), and in children is linked to cerebral oedema. Considered only if pH is under about 6.9 to 7.0.'},
    sglt2:{n:'SGLT2 inhibitor (euglycaemic DKA)', mark:'harm', badge:'SGLT2 inhibitor', at:[700, 420], cam:[600, 400, 1.1], set:{gcg:true, lipo:true, ffaIn:true, keto:true, acid:true, glcOut:false, euglyc:true},
      d:'Empagliflozin and similar drugs dump glucose in the urine, so glucose can be near normal while ketones and acid are high. Insulin doses are cut, glucagon rises: classic after surgery, fasting or illness. Check ketones even if glucose is under 250 mg/dL; stop the drug and treat as DKA with dextrose alongside insulin.'},
  },
  facts:['Anion gap = Na - (Cl + HCO3); normal about 8 to 12 mmol/L. DKA raises it with ketoacids.', 'Urine dipsticks detect acetoacetate, not beta-hydroxybutyrate; measure blood beta-hydroxybutyrate.', 'Corrected sodium: add about 1.6 to 2.4 mmol/L for every 100 mg/dL of glucose over 100.', 'HHS: enough insulin to block ketones but not hyperglycaemia; glucose often above 600 mg/dL with very high osmolality.'],
  bedside:['Order of priorities: fluids, potassium, then insulin. Then find the trigger (infection, missed insulin, MI, pregnancy, SGLT2).', 'Overlap subcutaneous basal insulin 1 to 2 hours before stopping the IV infusion or ketones come back.'],
};

// ======================================================================= 4. alpha cell and glucagon at the liver
SCENES.alpha = {
  n:'Glucagon and the liver: rescuing low glucose', where:'Alpha cell and liver cell', group:'Glucose', img:['islet_ihc', 'liver'],
  build(K) {
    K.vessel([[395, -60], [395, 690]], 70, {rbc:1.1});
    const a = K.cell({cx:190, cy:300, rx:150, ry:185, tint:'#ecd8c8', seed:2});
    const h = K.cell({cx:710, cy:310, rx:270, ry:240, n:2.6, tint:'#e7c6b8', seed:6, sick:F => F.drug === 'empty' ? 0.3 : 0});
    K.nucleus(a, 150, 260, 50, 44); K.golgi(a, 230, 330, -0.3);
    K.nucleus(h, 800, 200, 60, 54); K.er(h, 800, 200, 72, 150, 300, 2);
    K.mitos(h, [[620, 440, 0.4, 60], [880, 420, -0.6, 60], [560, 230, 1.2, 56]]);
    K.prot('ka', a, 340, 'channel', '#b58cff', 'K-ATP channel', {state:1, info:'Alpha cells also use K-ATP channels and calcium, but low glucose (and adrenaline, amino acids) triggers glucagon release, while insulin, zinc and somatostatin from neighbouring cells hold it back.'});
    K.prot('gcgr', h, 180, 'gpcr', '#f0a35a', 'Glucagon receptor', {state:F => F.bind ? 1 : 0, lig:'#f0a35a', info:'Glucagon receptor (Gs-coupled): raises cAMP and activates protein kinase A in the liver cell.', hi:F => F.step === 2});
    K.prot('glut2', h, 140, 'transporter', '#7fd3ff', 'GLUT2', {state:F => F.gout ? 1 : 0.2, info:'GLUT2 carries new glucose out of the liver cell into the blood.'});
    K.flow('glcb', [[395, -40], [395, 690]], {shape:'glc', size:6, rate:F => F.drug === 'dex' ? 6 : F.gout ? 3 : 1, speed:65, spread:20});
    K.flow('gran', [[240, 340], K.at(a, 0, -14)], {shape:'ves', col:'#ffd9b0', core:'#e07a2a', size:10, rate:F => F.gcgRel ? 1.6 : 0, on:F => F.gcgRel, speed:35, spread:40, fuse:true, emit:'gcgo', emitN:3});
    K.flow('gcgo', [K.at(a, 0, 4), [395, 300], [395, 400]], {shape:'pep', col:'#f0a35a', size:6, speed:60, spread:16, max:60});
    K.flow('gcg2', [[395, 220], K.at(h, 180, 28)], {shape:'pep', col:'#f0a35a', size:6, rate:F => F.bind ? 1.6 : 0, on:F => F.bind, speed:50, spread:10});
    K.flow('gcgd', [[395, -40], [395, 220]], {shape:'drug', col:'#ffd9b0', size:7, rate:2, on:F => F.drug === 'gcg', speed:80, spread:16});
    K.flow('camp', [K.at(h, 180, -20), [560, 300], [640, 330]], {shape:'camp', size:5, rate:3, on:F => F.camp, speed:45, spread:14});
    K.flow('gly', [[700, 340], [640, 420], K.at(h, 140, -30)], {shape:'glc', size:5.5, rate:F => F.glyco && F.drug !== 'empty' ? 3 : 0, on:F => F.glyco, speed:40, spread:18});
    K.flow('gout', [K.at(h, 140, -30), ...thru(K, h, 140, 50, -20).reverse().slice(0, 3), [395, 520], [395, 690]], {shape:'glc', size:6, rate:F => F.drug === 'empty' ? 0.3 : 3, on:F => F.gout, speed:55, spread:8});
    K.flow('gng', [[900, 470], [800, 470], [700, 430]], {shape:'glc', col:'#ffe7a8', size:5, rate:1.5, on:F => F.gng, speed:30, spread:18});
    K.draw((g, F) => { const n = F.drug === 'empty' ? 0 : F.glyco ? 6 : 14; for (let i = 0; i < n; i++) { const x = 640 + (i * 47) % 200, y = 330 + (i * 29) % 90; g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 7; k++) { const q = k / 7 * 6.283; g.beginPath(); g.arc(x + Math.cos(q) * 6, y + Math.sin(q) * 6, 3, 0, 7); g.fill(); } } });
    K.label(190, 120, 'Alpha cell', {region:true});
    K.label(...K.at(h, 180, 0), 'Glucagon receptor', {dx:60, dy:-40});
    K.label(700, 370, 'Glycogen', {dx:80, dy:-90});
    K.label(...K.at(h, 140, 0), 'GLUT2', {dx:50, dy:40, on:F => F.gout});
    K.label(820, 460, 'Gluconeogenesis', {on:F => F.gng, dx:40, dy:60});
    K.region_label(395, 600, 'Blood (to the liver via the portal vein)', {});
  },
  hud:[
    {n:'Blood glucose', v:F => F.drug === 'dex' ? 0.6 : F.gout ? (F.drug === 'empty' ? 0.1 : 0.45) : 0.12, col:'#7fd3ff', txt:v => Math.round(20 + v * 180) + ' mg/dL'},
    {n:'Glucagon', v:F => F.gcgRel || F.drug === 'gcg' ? 0.85 : 0.2, col:'#f0a35a'},
    {n:'Glycogen store', v:F => F.drug === 'empty' ? 0.03 : F.glyco ? 0.45 : 0.8, col:'#ffffff'},
  ],
  steps:[
    {t:'Glucose falls', d:'Fasting, exercise, too much insulin or a sulfonylurea lowers blood glucose. Under about 65 to 70 mg/dL the body defends itself: insulin release stops first, then glucagon rises, then adrenaline.', set:{low:true}, cam:[500, 312, 1]},
    {t:'Alpha cells release glucagon', d:'Low glucose, and the fall in insulin and zinc from neighbouring beta cells, lets alpha cells fire. Glucagon granules fuse and release glucagon into the islet blood.', set:{gcgRel:true}, cam:[250, 320, 1.7], focus:[300, 300, 70]},
    {t:'Glucagon binds the liver cell', d:'Glucagon reaches the liver through the portal vein and binds its Gs-coupled receptor. cAMP rises and activates protein kinase A.', set:{bind:true, camp:true}, cam:[470, 310, 1.9], focus:[440, 310, 60]},
    {t:'Glycogen is broken down', d:'PKA switches on glycogen phosphorylase and switches off glycogen synthase. Glycogen releases glucose-6-phosphate, and glucose-6-phosphatase (liver only) frees glucose. This works in minutes.', set:{glyco:true}, cam:[680, 380, 1.6], focus:[700, 380, 90]},
    {t:'Glucose leaves through GLUT2', d:'New glucose crosses GLUT2 into the blood, raising glucose within 10 to 15 minutes.', set:{gout:true}, cam:[500, 450, 1.4], focus:[495, 465, 60]},
    {t:'Gluconeogenesis keeps it going', d:'Over hours glucagon (with cortisol) makes new glucose from amino acids, lactate and glycerol. Liver glycogen lasts only about 24 hours of fasting.', set:{gng:true}, cam:[760, 420, 1.4], focus:[790, 460, 80]},
  ],
  drugs:{
    gcg:{n:'Glucagon 1 mg IM', mark:'boost', badge:'Glucagon injection', at:[395, 120], cam:[560, 312, 1], set:{gcgRel:false, bind:true, camp:true, glyco:true, gout:true},
      d:'For severe hypoglycaemia without IV access (or 3 mg nasal). Works only if the liver has glycogen: it often fails after alcohol, starvation, liver disease or a long hypoglycaemia. Vomiting is common; give food once awake.'},
    dex:{n:'IV dextrose', mark:'boost', badge:'Dextrose', at:[395, 60], cam:[400, 312, 1], set:{},
      d:'Glucose goes straight into the blood and does not depend on the liver. 25 g (50 mL of 50% or 250 mL of 10%) raises glucose within minutes; 10% is kinder to veins. Recheck in 15 minutes and feed or start an infusion.'},
    empty:{n:'Empty glycogen (alcohol, fasting)', mark:'harm', badge:'No glycogen', at:[700, 380], cam:[700, 340, 1.2], set:{gcgRel:true, bind:true, camp:true, glyco:true, gout:true},
      d:'Alcohol blocks gluconeogenesis (high NADH) and starvation empties glycogen, so glucagon has nothing to break down. These patients need dextrose, and thiamine first if malnourished or alcohol dependent.'},
  },
  facts:['Glucagon has almost no effect on muscle glycogen: muscle lacks glucagon receptors and glucose-6-phosphatase.', 'In long-standing type 1 diabetes the glucagon response to hypoglycaemia is lost, and repeated lows blunt the adrenaline warning too (hypoglycaemia unawareness).', 'Glucagon also relaxes gut smooth muscle and is used for beta-blocker overdose (it raises cAMP in the heart, bypassing beta receptors).'],
  bedside:['Rule of 15: 15 to 20 g fast sugar if awake, recheck at 15 minutes, repeat, then a snack with complex carbohydrate.'],
};

// ======================================================================= 5. thyroid follicular cell
SCENES.thyfol = {
  n:'Thyroid follicle: making T4 and T3', where:'Thyroid follicular cell', group:'Thyroid', img:['thyroid', 'graves', 'hashimoto'],
  bg:['#1a1218', '#121424'],
  build(K) {
    K.region({cx:500, cy:30, rx:560, ry:120, smooth:true}, '#e89aa8', {a:0.95});
    K.vessel([[-60, 595], [1060, 595]], 60, {fen:true, rbc:0.9});
    for (const x of [150, 850]) { const n = K.cell({cx:x, cy:330, rx:160, ry:205, n:3.2, tint:'#dcb7c8', seed:x, sick:F => F.drug === 'rai' ? 0.8 : F.drug === 'hashi' ? 0.7 : 0}); K.nucleus(n, x, 400, 52, 42); }
    const c = K.cell({cx:500, cy:330, rx:170, ry:210, n:3.2, tint:'#e7c3d3', seed:5, sick:F => F.drug === 'rai' ? 0.85 : F.drug === 'hashi' ? 0.6 : 0});
    K.nucleus(c, 500, 430, 60, 48); K.er(c, 500, 430, 70, 190, 350, 2); K.golgi(c, 470, 320, 0);
    K.mitos(c, [[420, 380, 1.2, 46], [585, 370, 1.4, 46]]);
    K.prot('tshr', c, 120, 'gpcr', '#7fb8ff', 'TSH receptor', {state:F => F.tsh ? 1 : 0, lig:'#7fb8ff', info:'TSH receptor (Gs, cAMP). Drives every step: iodide uptake, thyroglobulin and TPO production, endocytosis and growth. In Graves disease, stimulating antibodies (TSI/TRAb) switch it on without TSH.', hi:F => F.step === 1 || F.drug === 'graves'});
    K.prot('nis', c, 62, 'transporter', '#c77dff', 'NIS (Na/I symporter)', {state:F => F.nis ? 1 : 0.2, info:'Sodium-iodide symporter: carries 2 Na+ with 1 I- into the cell, concentrating iodide 20 to 40 times. Blocked by perchlorate and thiocyanate. Used by radioactive iodine and technetium scans.', hi:F => F.step === 2 || F.drug === 'rai'});
    K.prot('pend', c, 285, 'transporter', '#c77dff', 'Pendrin', {state:F => F.tpo ? 1 : 0.3, info:'Pendrin moves iodide across the apical membrane into the colloid. Pendred syndrome (deafness with goitre) is a pendrin mutation.'});
    K.prot('tpo', c, 258, 'pump', '#ff9f43', 'Thyroid peroxidase', {state:F => F.tpo ? 1 : 0, info:'Thyroid peroxidase (TPO) at the apical surface uses H2O2 from DUOX2 to oxidise iodide, attach it to tyrosines on thyroglobulin (MIT, DIT) and couple them into T4 and T3. Blocked by methimazole and PTU; the target of anti-TPO antibodies.', drugX:F => F.drug === 'mmi' || F.drug === 'ptu', hi:F => F.step === 4});
    K.prot('mct8', c, 95, 'transporter', '#ffd166', 'MCT8', {state:F => F.rel ? 1 : 0.2, info:'MCT8 exports T4 and T3 from the cell into the blood (and carries them into brain cells).'});
    K.flow('tsh', [[120, 640], [260, 600], K.at(c, 120, 26)], {shape:'pep', col:'#7fb8ff', size:6, rate:F => F.drug === 'levo' ? 0.2 : 1.8, on:F => F.tsh, speed:55, spread:12});
    K.flow('tsi', [[60, 640], [250, 580], K.at(c, 120, 30)], {shape:'drug', col:'#ff6a6a', size:8, rate:1.6, on:F => F.drug === 'graves', speed:45, spread:16});
    K.flow('camp', [K.at(c, 120, -22), [450, 400], [480, 340]], {shape:'camp', size:5, rate:2.5, on:F => F.tsh, speed:40, spread:12});
    K.flow('iod', [[650, 600], ...thru(K, c, 62, 30, -20).slice(1), [530, 330], ...thru(K, c, 285, 26, -24).reverse().slice(0, 3), [540, 60]], {shape:'ion', col:ION.I, size:5, rate:F => F.drug === 'iodine' || F.drug === 'iodine_first' ? 5 : 3, on:F => F.nis, speed:48, spread:7, block:F => F.drug === 'iodine' ? 0.85 : null});
    K.flow('i131', [[700, 600], ...thru(K, c, 62, 30, -20).slice(1), [500, 330]], {shape:'ion', col:'#e8ff40', size:6, rate:3, on:F => F.drug === 'rai', speed:45, spread:8});
    K.flow('tg', [[470, 300], [480, 200], K.at(c, 266, -12)], {shape:'ves', col:'#ffd6a5', core:'#e8a060', size:10, rate:1, on:F => F.tg, speed:32, spread:20, fuse:true});
    K.flow('org', [[380, 60], [450, 45], [520, 40], [600, 55]], {shape:'thy', col:T4, size:8, rate:F => F.drug === 'iodine_first' ? 3 : 1.6, on:F => F.couple && F.drug !== 'mmi' && F.drug !== 'ptu' && F.drug !== 'iodine', speed:14, spread:30, max:22, fadeOut:0.2});
    K.flow('endo', [K.at(c, 245, 8), K.at(c, 245, -20), [430, 300], [420, 420]], {shape:'ves', col:'#e89aa8', size:9, rate:1.1, on:F => F.endo && F.drug !== 'iodine', speed:30, spread:16});
    K.flow('t4', [[420, 430], [440, 500], ...thru(K, c, 95, 40, -20).reverse().slice(0, 3), [520, 595], [1060, 598]], {shape:'thy', col:T4, size:7, rate:F => F.drug === 'graves' ? 3.5 : 2.2, on:F => F.rel && F.drug !== 'iodine', speed:50, spread:12});
    K.flow('t3', [[420, 430], [440, 500], ...thru(K, c, 95, 40, -20).reverse().slice(0, 3), [520, 595], [1060, 598]], {shape:'thy', col:T3, size:7, rate:F => F.drug === 'graves' ? 1.2 : 0.4, on:F => F.rel && F.drug !== 'iodine', speed:50, spread:12});
    K.flow('levo', [[-40, 598], [1060, 598]], {shape:'thy', col:T4, size:7, rate:3, on:F => F.drug === 'levo', speed:60, spread:20});
    K.flow('tc', [[-60, 640], [100, 560], [300, 560], [700, 560], [1060, 600]], {shape:'tcell', size:20, rate:0.5, on:F => F.drug === 'hashi', speed:30, spread:30, max:6, wander:true});
    K.flow('beta', [[500, 330], [500, 160], [420, 120]], {shape:'atp', col:'#e8ff40', size:5, rate:4, on:F => F.drug === 'rai', speed:120, spread:120, max:30});
    K.flow('h2o2', [K.at(c, 300, -6), [560, 70]], {shape:'dot', col:'#cfeeff', size:4, rate:3, on:F => F.tpo, speed:30, spread:16});
    K.region_label(500, 30, 'Colloid (stored thyroglobulin)', {});
    K.region_label(880, 598, 'Capillary', {});
    K.label(...K.at(c, 120, 0), 'TSH receptor', {dx:-80, dy:20});
    K.label(...K.at(c, 62, 0), 'NIS: iodide in', {dx:80, dy:20});
    K.label(...K.at(c, 258, 0), 'TPO', {dx:-60, dy:-14});
    K.label(...K.at(c, 285, 0), 'Pendrin', {dx:60, dy:-10});
    K.label(470, 320, 'Golgi: thyroglobulin', {dx:-110, dy:-10, on:F => F.tg});
    K.label(520, 40, 'MIT, DIT, then T4 and T3 on thyroglobulin', {on:F => F.couple, dx:0, dy:40});
    K.label(420, 420, 'Lysosome frees T4 and T3', {on:F => F.endo, dx:-90, dy:10});
  },
  hud:[
    {n:'TSH drive', v:F => F.drug === 'graves' ? 1 : F.drug === 'levo' ? 0.05 : F.tsh ? 0.6 : 0.1, col:'#7fb8ff'},
    {n:'Iodide uptake', v:F => F.drug === 'iodine' ? 0.95 : F.nis ? 0.7 : 0.1, col:'#c77dff'},
    {n:'New hormone made', v:F => F.drug === 'mmi' || F.drug === 'ptu' || F.drug === 'iodine' || F.drug === 'rai' || F.drug === 'hashi' ? 0.05 : F.couple ? (F.drug === 'graves' ? 1 : 0.65) : 0.1, col:'#ffd166'},
    {n:'T4 + T3 released', v:F => F.drug === 'iodine' || F.drug === 'rai' || F.drug === 'hashi' ? 0.1 : F.rel ? (F.drug === 'graves' ? 1 : 0.6) : 0.1, col:'#ffb4e0'},
  ],
  steps:[
    {t:'A thyroid follicle', d:'A ring of follicular cells surrounds a lake of colloid (top), made of thyroglobulin. The base of each cell faces a capillary (bottom). The gland holds 2 to 3 months of hormone in the colloid.', cam:[500, 312, 1]},
    {t:'TSH switches the cell on', d:'TSH from the pituitary binds its receptor on the base of the cell. cAMP rises and drives every step that follows, and over weeks makes the cells taller and more numerous (goitre).', set:{tsh:true}, cam:[400, 520, 1.9], focus:[405, 520, 60]},
    {t:'Iodide is trapped by NIS', d:'The sodium-iodide symporter pulls iodide in from the blood against its gradient, using the sodium gradient made by the Na/K pump.', set:{nis:true}, cam:[570, 520, 2], focus:[580, 520, 55]},
    {t:'Thyroglobulin is made and exported', d:'Rough ER and Golgi make thyroglobulin, a huge protein with about 130 tyrosines, and secrete it into the colloid.', set:{tg:true}, cam:[480, 260, 1.7], focus:[475, 250, 80]},
    {t:'TPO attaches iodine (organification)', d:'Pendrin moves iodide into the colloid. At the apical surface, TPO uses hydrogen peroxide (from DUOX2) to oxidise iodide and attach it to tyrosines: one iodine makes MIT, two make DIT.', set:{tpo:true}, cam:[500, 130, 2], focus:[500, 120, 70]},
    {t:'Coupling: T4 and T3 are formed', d:'TPO joins DIT + DIT to make T4, and MIT + DIT to make T3, still attached to thyroglobulin in the colloid.', set:{couple:true}, cam:[500, 70, 1.6], focus:[500, 55, 100]},
    {t:'Colloid is taken back in', d:'The cell swallows droplets of colloid (endocytosis). Lysosomes digest thyroglobulin and free T4 and T3. Leftover MIT and DIT are de-iodinated and the iodide recycled.', set:{endo:true}, cam:[440, 330, 1.6], focus:[430, 330, 90]},
    {t:'Release: mostly T4', d:'The gland releases about 90% T4 (a prohormone) and 10% T3. Most T3 in the body is made from T4 in tissues. In blood, over 99% is bound to TBG, transthyretin and albumin; only the free fraction acts.', set:{rel:true}, cam:[600, 540, 1.4], focus:[580, 560, 80]},
  ],
  drugs:{
    mmi:{n:'Methimazole', mark:'block', badge:'Methimazole', at:[455, 125], cam:[500, 200, 1.4], set:{tsh:true, nis:true, tg:true, tpo:true, couple:true, endo:true, rel:true},
      d:'Blocks TPO, so no new T4 or T3 is made. Hormone already stored in the colloid keeps coming out for weeks, so levels fall slowly (4 to 8 weeks). Watch for agranulocytosis (sore throat and fever: check a neutrophil count) and liver injury.'},
    ptu:{n:'PTU', mark:'block', badge:'Propylthiouracil', at:[455, 125], cam:[500, 200, 1.4], set:{tsh:true, nis:true, tg:true, tpo:true, couple:true, endo:true, rel:true},
      d:'Blocks TPO like methimazole and also blocks type 1 deiodinase, lowering conversion of T4 to T3 in tissues. Preferred in thyroid storm and the first trimester of pregnancy; risk of severe liver failure.'},
    iodine:{n:'Iodine (Lugol, SSKI)', mark:'block', badge:'High-dose iodine', at:[420, 290], cam:[480, 300, 1.1], set:{tsh:true, nis:true, tg:true, tpo:true, couple:true, endo:true, rel:true},
      d:'A big iodine load shuts organification (Wolff-Chaikoff effect) and, most usefully, blocks release of stored hormone. Works within a day but escapes after 1 to 2 weeks. Give at least an hour AFTER a thionamide so the iodine is not used to make more hormone.'},
    iodine_first:{n:'Iodine given first', mark:'harm', badge:'Iodine before thionamide', at:[500, 70], cam:[500, 200, 1.2], set:{tsh:true, nis:true, tg:true, tpo:true, couple:true, endo:true, rel:true},
      d:'Without TPO blocked, the iodine becomes fuel: more hormone is made and stored (the Jod-Basedow effect), which can worsen a storm and delays radioactive iodine for months.'},
    rai:{n:'Radioactive iodine (I-131)', mark:'block', badge:'I-131', at:[580, 520], cam:[500, 330, 1], set:{tsh:true, nis:true},
      d:'Taken up by NIS like normal iodide. Its beta particles travel about 2 mm and destroy the follicular cells over 6 to 12 weeks, so most people become hypothyroid and need levothyroxine. Not in pregnancy or breastfeeding; can worsen Graves eye disease (steroid cover).'},
    graves:{n:'Graves disease', mark:'harm', badge:'TSH receptor antibodies', at:[405, 520], cam:[500, 330, 1], set:{tsh:true, nis:true, tg:true, tpo:true, couple:true, endo:true, rel:true},
      d:'Antibodies (TSI, TRAb) bind and switch on the TSH receptor nonstop. The gland grows, takes up iodine avidly (diffuse uptake on a scan) and overproduces T4 and especially T3, while the pituitary TSH falls to undetectable.'},
    hashi:{n:'Hashimoto thyroiditis', mark:'harm', badge:'Autoimmune destruction', at:[500, 560], cam:[500, 360, 1], set:{tsh:true, nis:false, tg:false},
      d:'T cells and anti-TPO and anti-thyroglobulin antibodies slowly destroy follicles. TSH rises to push the failing cells. The commonest cause of hypothyroidism where iodine intake is adequate.'},
    levo:{n:'Levothyroxine', mark:'boost', badge:'Levothyroxine (T4)', at:[200, 598], cam:[500, 420, 1.1], set:{tsh:false, nis:false, tg:false},
      d:'Supplies T4 to the blood. The pituitary senses it and turns TSH down, so the gland goes quiet. Dose is checked by TSH 6 to 8 weeks after each change; take on an empty stomach away from iron and calcium.'},
  },
  facts:['Daily iodine need is about 150 micrograms (250 in pregnancy). Iodine deficiency is still the commonest cause of goitre worldwide.', 'Thyroglobulin is a tumour marker after total thyroidectomy for differentiated thyroid cancer.', 'C cells (parafollicular) between follicles make calcitonin; medullary thyroid cancer comes from them.', 'Amiodarone is 37% iodine by weight: it can cause both hypothyroidism and thyrotoxicosis.'],
  bedside:['Thyroid storm order: beta-blocker, thionamide (PTU), iodine an hour later, hydrocortisone, cooling and treating the trigger.'],
};

// ======================================================================= 6. T3 at a target cell
SCENES.t3act = {
  n:'Thyroid hormone at a target cell (heart, muscle, liver)', where:'Any body cell, e.g. a heart muscle cell', group:'Thyroid', img:['thyroid'],
  build(K) {
    K.vessel([[70, -60], [70, 690]], 74, {rbc:F => 1});
    const c = K.cell({cx:540, cy:315, rx:370, ry:235, n:2.2, tint:'#ead0d4', seed:13});
    K.nucleus(c, 600, 310, 125, 100, {glow:F => F.nuc});
    K.mitos(c, [[330, 200, 0.4, 56], [360, 450, -0.5, 56], [820, 190, 1.0, 56], [830, 450, -1.0, 56], [480, 120, 0.1, 50], [520, 520, 0.2, 50]], {glow:F => F.meta});
    K.prot('mct8', c, 182, 'transporter', '#ffd166', 'MCT8 / OATP', {state:F => F.t4in ? 1 : 0.2, info:'Thyroid hormone transporters (MCT8, MCT10, OATP1C1). Free hormone, not protein-bound hormone, enters the cell.'});
    K.prot('b1a', c, 145, 'gpcr', '#ff6b8a', 'Beta-1 receptor', {state:F => F.beta ? 1 : 0, lig:'#ff6b8a', info:'Beta-1 adrenergic receptor. T3 makes the heart build more of them, so it responds more to adrenaline: fast heart rate, palpitations, AF. Beta-blockers block this effect.', drugX:F => F.drug === 'prop'});
    K.prot('b1b', c, 220, 'gpcr', '#ff6b8a', 'Beta-1 receptor', {state:F => F.beta ? 1 : 0, lig:'#ff6b8a', info:'Extra beta-1 receptor made under T3.', drugX:F => F.drug === 'prop'});
    K.prot('nak', c, 300, 'pump', '#ffd23f', 'Na/K ATPase', {state:F => F.meta ? 1 : 0.3, info:'T3 increases Na/K ATPase numbers, a major source of the extra heat and oxygen use in hyperthyroidism.'});
    K.prot('serca', c, 60, 'pump', '#6cf08a', 'SERCA pump', {state:F => F.meta ? 1 : 0.3, info:'T3 increases SERCA2 and alpha-myosin heavy chain and decreases phospholamban: the heart contracts and relaxes faster.'});
    K.flow('t4b', [[70, -40], [70, 690]], {shape:'thy', col:T4, size:7, rate:F => F.drug === 'storm' ? 5 : F.drug === 'myx' ? 0.4 : F.drug === 'levo' ? 3.5 : 2.4, speed:65, spread:22});
    K.flow('t4in', [[70, 260], ...thru(K, c, 182, 30, -30).slice(1), [300, 300]], {shape:'thy', col:T4, size:7, rate:F => F.drug === 'storm' ? 3 : F.drug === 'myx' ? 0.4 : 2, on:F => F.t4in, speed:45, spread:8});
    K.flow('t3', [[300, 300], [400, 300], [480, 310]], {shape:'thy', col:T3, size:7, rate:F => F.drug === 'storm' ? 3 : F.drug === 'myx' ? 0.3 : F.drug === 'hc' || F.drug === 'prop' ? 0.8 : 1.8, on:F => F.deio, speed:35, spread:10});
    K.flow('rt3', [[300, 300], [300, 400], [330, 520]], {shape:'thy', col:'#9aa6b2', size:7, rate:F => F.drug === 'sick' ? 2.4 : 0.3, on:F => F.deio, speed:28, spread:10});
    K.flow('mrna', [[640, 300], [720, 230], [820, 160], [880, 120]], {shape:'ffa', col:'#9fe6f4', size:5, rate:F => F.drug === 'myx' ? 0.4 : F.drug === 'storm' ? 4 : 2.5, on:F => F.mrna, speed:40, spread:30});
    K.flow('cat', [[70, -40], [70, 120], K.at(c, 145, 26)], {shape:'amine', col:'#ff6b8a', size:6, rate:1.4, on:F => F.beta, speed:55, spread:10, block:F => F.drug === 'prop' ? 0.92 : null});
    K.flow('cat2', [[70, 690], [70, 480], K.at(c, 220, 26)], {shape:'amine', col:'#ff6b8a', size:6, rate:1.4, on:F => F.beta, speed:55, spread:10, block:F => F.drug === 'prop' ? 0.92 : null});
    K.flow('heat', [[540, 315], [540, 60], [560, -40]], {shape:'dot', col:'#ff8a5a', size:6, rate:F => F.drug === 'storm' ? 6 : F.drug === 'myx' ? 0.3 : 2.5, on:F => F.meta, speed:40, spread:240, max:50});
    K.flow('drugp', [[-20, 120], K.at(c, 145, 30)], {shape:'drug', col:'#ffffff', size:7, rate:1.5, on:F => F.drug === 'prop', speed:60, spread:14});
    K.label(300, 300, 'Deiodinase: T4 to T3', {on:F => F.deio, dx:-30, dy:-70});
    K.label(330, 520, 'Reverse T3 (inactive)', {on:F => F.deio, dx:-20, dy:44});
    K.label(600, 310, 'T3 receptor on DNA', {on:F => F.nuc, dx:60, dy:-130});
    K.label(820, 160, 'New proteins', {on:F => F.mrna, dx:40, dy:-30});
    K.label(...K.at(c, 145, 0), 'Beta-1 receptors', {on:F => F.beta, dx:-20, dy:50});
    K.label(...K.at(c, 300, 0), 'Na/K pump', {dx:0, dy:-40});
    K.region_label(70, 600, 'Blood', {});
  },
  hud:[
    {n:'T3 in cell', v:F => F.drug === 'storm' ? 1 : F.drug === 'myx' ? 0.08 : F.deio ? (F.drug === 'hc' || F.drug === 'prop' ? 0.45 : 0.6) : 0.1, col:'#ffb4e0'},
    {n:'Metabolic rate', v:F => F.drug === 'storm' ? 1 : F.drug === 'myx' ? 0.1 : F.meta ? 0.6 : 0.4, col:'#ff8a5a'},
    {n:'Heart rate', v:F => F.drug === 'prop' ? 0.35 : F.drug === 'storm' ? 0.95 : F.drug === 'myx' ? 0.12 : F.beta ? 0.6 : 0.4, col:'#ff6b8a', txt:v => Math.round(40 + v * 140) + '/min'},
  ],
  steps:[
    {t:'T4 arrives in the blood', d:'Over 99% of T4 is carried on TBG, transthyretin and albumin. Only the free fraction (what free T4 measures) can enter cells, through transporters such as MCT8.', set:{t4in:true}, cam:[180, 300, 1.6], focus:[170, 300, 60]},
    {t:'Deiodinase makes T3', d:'Type 1 and 2 deiodinases remove one outer-ring iodine: T4 becomes T3, which is 3 to 4 times more potent. Type 3 removes an inner-ring iodine to make inactive reverse T3 (more in critical illness).', set:{deio:true}, cam:[320, 360, 1.7], focus:[320, 330, 70]},
    {t:'T3 enters the nucleus', d:'T3 binds thyroid hormone receptors (TR alpha, TR beta) that already sit on DNA with RXR. Without T3 they repress genes; with T3 they switch them on.', set:{nuc:true}, cam:[560, 310, 1.5], focus:[600, 310, 130]},
    {t:'Genes switch on', d:'New messenger RNA leaves the nucleus and ribosomes build the proteins. Effects take hours to days, which is why thyroid hormone changes are slow.', set:{mrna:true}, cam:[720, 230, 1.5], focus:[760, 200, 90]},
    {t:'More pumps and mitochondria: heat', d:'More Na/K ATPase, mitochondria and uncoupling raise oxygen use and heat production. Too much: heat intolerance, weight loss, sweating. Too little: cold, weight gain, slow everything.', set:{meta:true}, cam:[540, 300, 1], focus:[540, 160, 100]},
    {t:'More beta-1 receptors: the heart speeds up', d:'Heart cells make more beta-1 receptors and faster contractile proteins. Adrenaline then has a bigger effect: tachycardia, wide pulse pressure, atrial fibrillation.', set:{beta:true}, cam:[230, 330, 1.4], focus:[210, 320, 110]},
  ],
  drugs:{
    prop:{n:'Propranolol', mark:'block', badge:'Beta-blocker', at:[220, 180], cam:[260, 300, 1.3], set:{t4in:true, deio:true, nuc:true, mrna:true, meta:true, beta:true},
      d:'Blocks beta receptors, so heart rate, tremor and anxiety settle within hours. At high doses propranolol also slightly lowers T4 to T3 conversion. It does not change how much hormone the gland makes.'},
    hc:{n:'Hydrocortisone', mark:'block', badge:'Steroid', at:[320, 300], cam:[360, 330, 1.4], set:{t4in:true, deio:true, nuc:true, mrna:true, meta:true, beta:true},
      d:'High-dose steroids lower T4 to T3 conversion and treat possible relative adrenal insufficiency in thyroid storm.'},
    levo:{n:'Levothyroxine', mark:'boost', badge:'T4 replacement', at:[70, 300], cam:[400, 312, 1], set:{t4in:true, deio:true, nuc:true, mrna:true, meta:true, beta:true},
      d:'Gives T4, which the cell converts to T3 as it needs it. In elderly or heart patients start low (25 to 50 micrograms) because faster metabolism can trigger angina. In myxoedema coma give IV, with hydrocortisone first.'},
    storm:{n:'Thyroid storm', mark:'harm', badge:'Thyroid storm', at:[540, 120], cam:[500, 312, 1], set:{t4in:true, deio:true, nuc:true, mrna:true, meta:true, beta:true},
      d:'Massive hormone effect plus a trigger (infection, surgery, iodine, stopping drugs): fever over 40 C, tachycardia and AF, heart failure, agitation or coma, vomiting and jaundice. Mortality 10 to 30%.'},
    myx:{n:'Myxoedema coma', mark:'harm', badge:'Severe hypothyroid', at:[540, 300], cam:[500, 312, 1], set:{t4in:true, deio:true, nuc:true, mrna:true, meta:true, beta:true},
      d:'Almost no T3: low temperature, slow heart, low sodium, hypoventilation with high CO2, confusion. Treat in ICU: IV levothyroxine (with or without T3), hydrocortisone, passive rewarming, ventilation if needed.'},
    sick:{n:'Critical illness (sick euthyroid)', mark:'harm', badge:'Low T3 syndrome', at:[330, 520], cam:[340, 420, 1.4], set:{t4in:true, deio:true},
      d:'In severe illness, deiodinase 1 falls and type 3 rises: T3 low, reverse T3 high, TSH normal or low. It is an adaptation, not a disease to treat with thyroid hormone. Recheck tests after recovery.'},
  },
  facts:['T3 half-life is about 1 day; T4 about 7 days, which is why levothyroxine is once a day and dose changes take 6 weeks to settle.', 'MCT8 mutations (Allan-Herndon-Dudley syndrome) cause severe brain disease with high T3 in the blood.', 'Amiodarone blocks deiodinase and thyroid hormone receptors as well as loading iodine.'],
};

// ======================================================================= 7. adrenal cortex cell (cortisol synthesis)
SCENES.adrcort = {
  n:'Adrenal cortex: making cortisol from cholesterol', where:'Zona fasciculata cell', group:'Adrenal', img:['adrenal'],
  build(K) {
    K.vessel([[930, -60], [930, 690]], 70, {rbc:1, fen:true});
    const c = K.cell({cx:480, cy:310, rx:350, ry:235, n:2.3, tint:'#f4e4d8', seed:21, sick:F => F.drug === 'addison' ? 0.8 : 0});
    K.nucleus(c, 300, 200, 64, 56);
    K.mitos(c, [[560, 200, 0.4, 84], [660, 420, -0.3, 84], [430, 470, 0.2, 70], [720, 240, 1.2, 70]], {glow:F => F.star || F.b11});
    // smooth ER tubules
    K.draw(g => { g.strokeStyle = 'rgba(200,180,240,.55)'; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); for (let x = 260; x < 470; x += 8) g.lineTo(x, 330 + k * 16 + Math.sin(x * 0.07 + k) * 6); g.stroke(); } });
    // lipid droplets (cholesterol esters)
    K.draw((g, F) => { const big = F.drug === 'cah' || F.drug === 'cushing' ? 1.3 : F.drug === 'dex' ? 0.7 : 1; for (const [x, y, r] of [[380, 420, 26], [330, 470, 18], [470, 390, 20], [600, 520, 22], [560, 320, 16], [760, 340, 18], [250, 330, 16]]) { const rr = r * big; const gr = g.createRadialGradient(x - rr / 3, y - rr / 3, 2, x, y, rr); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(1, '#e6c870'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } });
    K.prot('mc2r', c, 0, 'gpcr', '#b18aff', 'ACTH receptor (MC2R)', {state:F => F.acth ? 1 : 0, lig:'#b18aff', info:'Melanocortin 2 receptor with its partner MRAP (both mutated in familial glucocorticoid deficiency). Gs, cAMP, PKA.', hi:F => F.step === 1});
    K.prot('ldlr', c, 330, 'transporter', '#ffe08a', 'LDL receptor', {state:F => F.acth ? 1 : 0.4, info:'Most cholesterol for steroids comes from blood LDL (and HDL via SR-BI); some is made in the cell.'});
    K.flow('acth', [[930, -40], [930, 220], K.at(c, 0, 26)], {shape:'pep', col:'#b18aff', size:6, rate:F => F.drug === 'dex' ? 0.1 : F.drug === 'cushing' || F.drug === 'cah' || F.drug === 'addison' ? 3.5 : 1.8, on:F => F.acth, speed:60, spread:12});
    K.flow('camp', [K.at(c, 0, -20), [720, 300], [600, 260]], {shape:'camp', size:5, rate:2.5, on:F => F.acth && F.drug !== 'dex', speed:45, spread:12});
    K.flow('ldl', [[930, 120], K.at(c, 330, 30), K.at(c, 330, -30), [640, 220]], {shape:'dot', col:'#ffe08a', size:8, rate:1, on:F => F.acth, speed:40, spread:10});
    K.flow('chol', [[380, 420], [470, 300], [545, 212]], {shape:'ster', col:'#fff3c4', size:6, rate:F => F.drug === 'dex' ? 0.3 : F.drug === 'cushing' ? 3.5 : 2, on:F => F.star, speed:38, spread:12});
    K.flow('preg', [[560, 200], [430, 230], [340, 330]], {shape:'ster', col:'#ffe08a', size:6, rate:F => F.drug === 'keto' ? 0.4 : 1.8, on:F => F.p450scc && F.drug !== 'dex', speed:34, spread:10});
    K.flow('deox', [[340, 330], [470, 380], [640, 410]], {shape:'ster', col:'#ffc46b', size:6, rate:F => F.drug === 'cah' ? 0.4 : 1.8, on:F => F.ser && F.drug !== 'dex' && F.drug !== 'keto', speed:34, spread:10, block:F => F.drug === 'mety' || F.drug === 'etom' ? 0.98 : null, keep:true, max:18});
    K.flow('cort', [[660, 420], [780, 360], ...thru(K, c, 12, 40, -20).reverse().slice(0, 3), [930, 380], [930, 690]], {shape:'ster', col:'#ffb347', size:7, rate:F => F.drug === 'cushing' ? 3.5 : F.drug === 'cah' ? 0.3 : 2, on:F => F.out && !['mety', 'etom', 'keto', 'dex', 'addison'].includes(F.drug), speed:45, spread:10});
    K.flow('andro', [[340, 330], [300, 520], [500, 560], ...thru(K, c, 40, 50, -20).reverse().slice(1, 3), [930, 540]], {shape:'ster', col:'#ff8ac8', size:6, rate:F => F.drug === 'cah' ? 3 : 0.4, on:F => F.ser, speed:40, spread:12});
    K.flow('deoxout', [[640, 410], [800, 450], ...thru(K, c, 25, 40, -20).reverse().slice(1, 3), [930, 480]], {shape:'ster', col:'#ffc46b', size:6, rate:2, on:F => F.drug === 'mety', speed:40, spread:10});
    K.flow('tc', [[60, -40], [40, 300], [120, 640]], {shape:'tcell', size:20, rate:0.5, on:F => F.drug === 'addison', speed:25, spread:40, max:5, wander:true});
    K.label(380, 420, 'Lipid droplets: cholesterol', {dx:-120, dy:80});
    K.label(560, 200, 'Mitochondrion: StAR, CYP11A1', {on:F => F.star, dx:40, dy:-70});
    K.label(360, 345, 'Smooth ER: 3b-HSD, 17a, 21-hydroxylase', {on:F => F.ser, dx:-60, dy:-110});
    K.label(660, 420, 'Mitochondrion: 11b-hydroxylase', {on:F => F.b11, dx:60, dy:70});
    K.label(...K.at(c, 0, 0), 'ACTH receptor', {dx:-60, dy:-40});
    K.label(300, 540, 'Adrenal androgens (DHEA)', {on:F => F.drug === 'cah', dx:-60, dy:40, col:'#ff8ac8'});
    K.region_label(930, 600, 'Sinusoid', {});
  },
  hud:[
    {n:'ACTH', v:F => F.drug === 'dex' ? 0.05 : ['cushing', 'cah', 'addison'].includes(F.drug) ? 1 : F.acth ? 0.5 : 0.15, col:'#b18aff'},
    {n:'Cortisol out', v:F => ['mety', 'etom', 'keto', 'dex', 'addison'].includes(F.drug) ? 0.05 : F.drug === 'cah' ? 0.15 : F.drug === 'cushing' ? 1 : F.out ? 0.6 : 0.1, col:'#ffb347'},
    {n:'Precursors', v:F => F.drug === 'mety' || F.drug === 'cah' ? 0.95 : F.ser ? 0.35 : 0.1, col:'#ffc46b'},
  ],
  steps:[
    {t:'A zona fasciculata cell', d:'Pale and foamy under the microscope because it is packed with lipid droplets of cholesterol. Lots of mitochondria and smooth ER: the steroid factory. It stores almost no cortisol; it makes it on demand.', cam:[480, 312, 1]},
    {t:'ACTH binds MC2R', d:'ACTH from the pituitary binds its receptor; cAMP and PKA switch on cholesterol supply within minutes and steroid enzymes over hours. Long term, ACTH makes the cortex grow.', set:{acth:true}, cam:[780, 300, 1.8], focus:[830, 310, 60]},
    {t:'StAR moves cholesterol into mitochondria', d:'The steroidogenic acute regulatory protein carries cholesterol to the inner mitochondrial membrane: the rate-limiting step. StAR mutations cause lipoid congenital adrenal hyperplasia.', set:{star:true}, cam:[480, 300, 1.6], focus:[520, 260, 90]},
    {t:'Side-chain cleavage: pregnenolone', d:'CYP11A1 (side-chain cleavage enzyme) turns cholesterol into pregnenolone, the parent of every steroid hormone.', set:{p450scc:true}, cam:[460, 250, 1.7], focus:[470, 240, 90]},
    {t:'Smooth ER enzymes: 11-deoxycortisol', d:'3-beta-HSD, 17-alpha-hydroxylase and 21-hydroxylase (CYP21A2) in the smooth ER build 11-deoxycortisol. In the glomerulosa (no 17-alpha) the same path leads to aldosterone; in the reticularis it branches to androgens.', set:{ser:true}, cam:[420, 380, 1.5], focus:[380, 360, 100]},
    {t:'11-beta-hydroxylase finishes cortisol', d:'Back in the mitochondria, CYP11B1 adds the final hydroxyl group to make cortisol.', set:{b11:true}, cam:[640, 400, 1.8], focus:[660, 420, 70]},
    {t:'Cortisol leaves the cell', d:'Cortisol is fat soluble and diffuses straight out into the sinusoid. About 90% travels bound to CBG and albumin. Output peaks early morning (circadian) and jumps with stress, up to 10 times.', set:{out:true}, cam:[800, 420, 1.5], focus:[860, 390, 80]},
  ],
  drugs:{
    mety:{n:'Metyrapone', mark:'block', badge:'Metyrapone', at:[660, 420], cam:[620, 400, 1.4], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'Blocks 11-beta-hydroxylase: cortisol falls and 11-deoxycortisol piles up and leaks out. Used to control Cushing syndrome before surgery (block-and-replace or dose-titrated).'},
    etom:{n:'Etomidate', mark:'block', badge:'Etomidate', at:[660, 420], cam:[620, 400, 1.4], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'The induction agent also blocks 11-beta-hydroxylase for 24 to 72 hours after a single dose. A low-dose infusion is used for life-threatening Cushing syndrome; in septic shock after intubation consider whether steroid cover is needed.'},
    keto:{n:'Ketoconazole / osilodrostat', mark:'block', badge:'Steroid synthesis blocker', at:[470, 240], cam:[500, 300, 1.2], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'Ketoconazole blocks several steps (side-chain cleavage, 17-alpha, 11-beta). Osilodrostat blocks 11-beta-hydroxylase and aldosterone synthase. Watch for adrenal insufficiency and liver injury.'},
    cah:{n:'21-hydroxylase deficiency (CAH)', mark:'harm', badge:'CAH', at:[380, 360], cam:[440, 380, 1.1], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'Without CYP21A2, cortisol (and aldosterone in salt-wasting form) cannot be made. Low cortisol drives ACTH up, the gland enlarges and precursors are shunted to androgens: ambiguous genitalia in girls, salt-wasting crisis at 1 to 3 weeks of life. 17-hydroxyprogesterone is high.'},
    dex:{n:'Steroid treatment (suppression)', mark:'harm', badge:'Exogenous steroid', at:[830, 310], cam:[600, 312, 1], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'Prednisolone or dexamethasone switch off CRH and ACTH. The cortex goes quiet and, after about 3 weeks of supraphysiological doses, atrophies. Stopping suddenly leaves the patient without cortisol: adrenal crisis. Taper, and give stress doses in illness or surgery.'},
    addison:{n:'Addison disease', mark:'harm', badge:'Autoimmune adrenalitis', at:[480, 120], cam:[480, 312, 1], set:{acth:true, star:false},
      d:'Antibodies to 21-hydroxylase and T cells destroy the cortex (TB, metastases, bleeding are other causes). Cortisol and aldosterone fall, ACTH soars (pigmentation from POMC). Crisis: shock, low Na, high K, low glucose. Hydrocortisone 100 mg IV now.'},
    cushing:{n:'Cushing disease (ACTH excess)', mark:'harm', badge:'High ACTH', at:[830, 310], cam:[600, 312, 1], set:{acth:true, star:true, p450scc:true, ser:true, b11:true, out:true},
      d:'A pituitary adenoma (or ectopic ACTH from a lung tumour) drives the cortex nonstop: both adrenals grow and cortisol stays high with no night-time dip.'},
  },
  facts:['Zones: glomerulosa makes aldosterone (angiotensin II and K+ drive it), fasciculata cortisol (ACTH), reticularis androgens (DHEA, DHEA-S).', 'Steroids are never stored, so blood levels reflect production minute to minute.', 'Spironolactone, ketoconazole and abiraterone (CYP17) all act on steroid enzymes or receptors.'],
};

// ======================================================================= 8. cortisol at a target cell
SCENES.cortact = {
  n:'Cortisol at a target cell: genes, inflammation, blood pressure', where:'Vascular smooth muscle and immune cells', group:'Adrenal', img:['adrenal'],
  build(K) {
    K.vessel([[70, -60], [70, 690]], 74, {rbc:1});
    const c = K.cell({cx:540, cy:315, rx:370, ry:235, n:2.2, tint:'#e0d4e8', seed:31});
    K.nucleus(c, 640, 320, 120, 98, {glow:F => F.nuc});
    K.mitos(c, [[330, 200, 0.4, 50], [350, 460, -0.5, 50], [880, 200, 1.0, 50], [880, 440, -1.0, 50]]);
    K.prot('a1', c, 150, 'gpcr', '#ff6b8a', 'Alpha-1 receptor', {state:F => F.recp && F.drug !== 'crisis' ? 1 : 0, lig:'#ff6b8a', info:'Alpha-1 adrenergic receptor on vascular smooth muscle. Cortisol increases receptor numbers and signalling, so vessels respond to noradrenaline. Without cortisol, shock does not respond to vasopressors.'});
    K.prot('a1b', c, 215, 'gpcr', '#ff6b8a', 'Alpha-1 receptor', {state:F => F.recp && F.drug !== 'crisis' ? 1 : 0, lig:'#ff6b8a', info:'Extra adrenergic receptor made under cortisol.'});
    K.prot('cyt', c, 300, 'transporter', '#ff9f43', 'Cytokine receptor', {state:F => F.nfkb ? 0.2 : 1, info:'Inflammatory signals (TNF, IL-1) normally switch on NF-kB, which makes more cytokines, COX-2 and adhesion molecules.'});
    K.flow('cb', [[70, -40], [70, 690]], {shape:'ster', col:'#ffb347', size:7, rate:F => F.drug === 'crisis' || F.drug === 'stop' ? 0.2 : F.drug === 'hc' || F.drug === 'dex' ? 4 : 2, speed:65, spread:22});
    K.flow('cin', [[70, 300], K.at(c, 180, 40), K.at(c, 180, -30), [340, 320]], {shape:'ster', col:F => '#ffb347', size:7, rate:F => F.drug === 'crisis' || F.drug === 'stop' ? 0.15 : F.drug === 'hc' || F.drug === 'dex' ? 3 : 1.8, on:F => F.in, speed:45, spread:10});
    K.flow('hsp', [[340, 320], [320, 230], [280, 170]], {shape:'dot', col:'#cfd8e1', size:8, rate:1, on:F => F.gr, speed:25, spread:10});
    K.flow('grn', [[340, 320], [440, 320], [560, 320]], {shape:'ster', col:'#ffe08a', size:8, rate:F => F.drug === 'crisis' ? 0.2 : 1.6, on:F => F.nucIn, speed:35, spread:10});
    K.flow('mrna', [[680, 300], [770, 220], [850, 150]], {shape:'ffa', col:'#9fe6f4', size:5, rate:F => F.drug === 'crisis' ? 0.3 : 2.5, on:F => F.mrna, speed:40, spread:30});
    K.flow('nfkb', [[880, 520], [780, 450], [720, 400]], {shape:'dot', col:'#ff5a5a', size:7, rate:2, speed:35, spread:20, block:F => F.nfkb && F.drug !== 'crisis' && F.drug !== 'stop' ? 0.55 : null, keep:true, max:16});
    K.flow('cyto', [[700, 420], [850, 560], [1050, 640]], {shape:'pep', col:'#ff9f43', size:6, rate:F => F.nfkb && F.drug !== 'crisis' && F.drug !== 'stop' ? 0.3 : 2.5, speed:45, spread:20});
    K.flow('ne', [[70, -40], [70, 140], K.at(c, 150, 26)], {shape:'amine', col:'#ff6b8a', size:6, rate:1.5, on:F => F.recp, speed:55, spread:10});
    K.label(340, 320, 'Glucocorticoid receptor + HSP90', {on:F => F.gr, dx:-30, dy:-80});
    K.label(640, 320, 'GRE on DNA', {on:F => F.nuc, dx:0, dy:-130});
    K.label(760, 450, 'NF-kB (inflammation switch)', {dx:80, dy:60, col:'#ff6a6a'});
    K.label(850, 150, 'Anti-inflammatory proteins (annexin A1, IkB)', {on:F => F.mrna, dx:-20, dy:-30});
    K.label(...K.at(c, 150, 0), 'Alpha-1 receptors', {on:F => F.recp, dx:-30, dy:60});
    K.region_label(70, 600, 'Blood', {});
  },
  hud:[
    {n:'Free cortisol', v:F => F.drug === 'crisis' || F.drug === 'stop' ? 0.04 : F.drug === 'hc' || F.drug === 'dex' ? 0.95 : 0.45, col:'#ffb347'},
    {n:'Inflammation', v:F => F.drug === 'crisis' || F.drug === 'stop' ? 0.95 : F.nfkb ? (F.drug === 'dex' ? 0.1 : 0.25) : 0.75, col:'#ff9f43'},
    {n:'Vessel tone', v:F => F.drug === 'crisis' || F.drug === 'stop' ? 0.12 : F.recp ? 0.75 : 0.45, col:'#ff6b8a', txt:v => 'MAP ' + Math.round(35 + v * 65)},
  ],
  steps:[
    {t:'Cortisol slips through the membrane', d:'Free cortisol (about 5 to 10% of the total) is fat soluble and diffuses straight into almost every cell.', set:{in:true}, cam:[200, 310, 1.6], focus:[175, 315, 60]},
    {t:'It binds the glucocorticoid receptor', d:'In the cytoplasm the glucocorticoid receptor is held by HSP90. Cortisol binding releases HSP90 and exposes the receptor nuclear signal.', set:{gr:true}, cam:[340, 290, 1.9], focus:[340, 310, 60]},
    {t:'The receptor enters the nucleus', d:'Cortisol-receptor pairs move into the nucleus and bind glucocorticoid response elements (GREs) on DNA.', set:{nucIn:true, nuc:true}, cam:[540, 320, 1.4], focus:[600, 320, 120]},
    {t:'Genes switch on (transactivation)', d:'New proteins: gluconeogenesis enzymes (raising glucose), annexin A1 (blocks phospholipase A2, so fewer prostaglandins and leukotrienes), IkB and others.', set:{mrna:true}, cam:[760, 230, 1.5], focus:[780, 210, 90]},
    {t:'Inflammation switches off (transrepression)', d:'The receptor also grabs NF-kB and AP-1 and stops them switching on cytokine, COX-2 and adhesion genes. This is the main anti-inflammatory action and why steroids help asthma, COPD, meningitis and severe pneumonia.', set:{nfkb:true}, cam:[780, 450, 1.5], focus:[760, 440, 90]},
    {t:'Vessels respond to noradrenaline again', d:'Cortisol keeps adrenergic receptors and their signalling working and lowers nitric oxide. Without it, blood vessels go slack: refractory shock. With it, vasopressors work.', set:{recp:true}, cam:[230, 320, 1.4], focus:[210, 320, 110]},
  ],
  drugs:{
    hc:{n:'Hydrocortisone', mark:'boost', badge:'Hydrocortisone', at:[175, 315], cam:[480, 312, 1], set:{in:true, gr:true, nucIn:true, nuc:true, mrna:true, nfkb:true, recp:true},
      d:'Identical to cortisol: acts on both glucocorticoid and mineralocorticoid receptors at stress doses (100 mg IV then 200 mg/day). The treatment for adrenal crisis; also used in septic shock needing escalating vasopressors.'},
    dex:{n:'Dexamethasone', mark:'boost', badge:'Dexamethasone', at:[175, 315], cam:[480, 312, 1], set:{in:true, gr:true, nucIn:true, nuc:true, mrna:true, nfkb:true, recp:true},
      d:'About 25 times stronger than hydrocortisone on the glucocorticoid receptor, with no mineralocorticoid action and a 36 to 72 hour effect. Used for brain oedema around tumours, meningitis, croup and COVID pneumonia. It does not replace aldosterone.'},
    crisis:{n:'Adrenal crisis', mark:'harm', badge:'No cortisol', at:[340, 310], cam:[480, 312, 1], set:{in:true, gr:true, nucIn:true, nuc:true, mrna:true, nfkb:true, recp:true},
      d:'Little cortisol reaches the receptors: inflammation runs unchecked (fever, vomiting, pain), blood vessels lose tone and do not respond to noradrenaline, glucose falls. Give hydrocortisone 100 mg IV without waiting for tests.'},
    stop:{n:'Steroid stopped suddenly', mark:'harm', badge:'Abrupt withdrawal', at:[340, 310], cam:[480, 312, 1], set:{in:true, gr:true, nucIn:true, nuc:true, mrna:true, nfkb:true, recp:true},
      d:'After weeks of steroid the HPA axis is asleep and the adrenals have shrunk. Stopping suddenly leaves nothing: crisis, or a flare of the underlying disease. Taper, and use sick-day rules (double the dose when ill, injection if vomiting).'},
  },
  facts:['Equivalent anti-inflammatory doses: hydrocortisone 20 mg = prednisolone 5 mg = methylprednisolone 4 mg = dexamethasone 0.75 mg.', 'In the kidney, 11-beta-HSD2 turns cortisol into inactive cortisone so it cannot flood the aldosterone receptor; liquorice blocks this enzyme (apparent mineralocorticoid excess).', 'Steroid side effects follow the same mechanisms: high glucose, muscle and bone loss, poor wound healing, infection, mood changes.'],
};

// ======================================================================= 9. aldosterone at the collecting duct
SCENES.aldo = {
  n:'Aldosterone at the kidney: sodium in, potassium out', where:'Collecting duct principal cell', group:'Adrenal', img:['cd'],
  bg:['#10161c', '#141a26'],
  build(K) {
    K.region({cx:500, cy:20, rx:580, ry:105, smooth:true}, '#e8dc8a', {a:0.85});
    K.vessel([[-60, 600], [1060, 600]], 56, {rbc:0.9});
    const ic = K.cell({cx:860, cy:320, rx:150, ry:200, n:3.4, tint:'#d8d0f0', seed:8}); K.nucleus(ic, 860, 400, 46, 40);
    const n2 = K.cell({cx:140, cy:320, rx:150, ry:200, n:3.4, tint:'#e4d6d8', seed:44}); K.nucleus(n2, 140, 400, 46, 40);
    const c = K.cell({cx:500, cy:320, rx:200, ry:205, n:3.4, tint:'#ead8dc', seed:12});
    K.nucleus(c, 520, 390, 62, 50, {glow:F => F.nuc});
    K.mitos(c, [[400, 470, 1.4, 50], [620, 470, 1.6, 50], [380, 380, 1.3, 46]]);
    K.prot('enac', c, 250, 'channel', '#ffd23f', 'ENaC (sodium channel)', {state:F => F.enac && F.drug !== 'spiro' && F.drug !== 'addison' ? 1 : 0, info:'Epithelial sodium channel on the urine side. Aldosterone adds more ENaC to the membrane. Blocked by amiloride and trimethoprim (both raise potassium).', hi:F => F.step === 3});
    K.prot('romk', c, 290, 'channel', '#b58cff', 'ROMK (potassium channel)', {state:F => F.romk && F.drug !== 'spiro' && F.drug !== 'addison' ? 1 : 0, info:'Renal outer medullary potassium channel: potassium leaves the cell into urine, pulled by the negative charge left in the lumen when sodium is reabsorbed.', hi:F => F.step === 5});
    K.prot('nak1', c, 75, 'pump', '#ffd23f', 'Na/K ATPase', {state:F => F.pump ? 1 : 0.3, info:'Na/K ATPase on the blood side: pumps sodium out to the blood and potassium into the cell. Aldosterone increases its number.'});
    K.prot('nak2', c, 105, 'pump', '#ffd23f', 'Na/K ATPase', {state:F => F.pump ? 1 : 0.3, info:'Na/K ATPase.'});
    K.prot('hatp', ic, 270, 'pump', '#ff5a5a', 'H+ ATPase', {state:F => F.h ? 1 : 0.3, info:'Alpha-intercalated cell proton pump: secretes acid into urine. Aldosterone stimulates it, so excess aldosterone causes metabolic alkalosis.'});
    K.flow('aldo', [[300, 640], [340, 560], ...thru(K, c, 118, 26, -30).slice(1), [450, 340]], {shape:'ster', col:'#ffd166', size:7, rate:F => F.drug === 'addison' ? 0.1 : F.drug === 'conn' ? 3.5 : 1.8, on:F => F.aldo, speed:45, spread:10});
    K.flow('mr', [[450, 340], [500, 370], [515, 385]], {shape:'ster', col:'#ffe08a', size:8, rate:1.2, on:F => F.nuc && F.drug !== 'spiro', speed:22, spread:6});
    K.flow('na', [[420, 40], ...thru(K, c, 250, 30, -30).slice(1), [470, 300], ...thru(K, c, 75, 30, -24).slice(1, 3), [560, 600]], {shape:'ion', col:ION.Na, size:5, rate:F => F.drug === 'conn' ? 5 : F.drug === 'fludro' ? 4 : 3, on:F => F.enac && F.drug !== 'spiro' && F.drug !== 'addison', speed:48, spread:6});
    K.flow('k', [[640, 600], ...thru(K, c, 105, 26, -24).slice(1, 3), [530, 300], ...thru(K, c, 290, 30, -24).reverse().slice(0, 3), [590, 30]], {shape:'ion', col:ION.K, size:5, rate:F => F.drug === 'conn' ? 4.5 : 2.6, on:F => F.romk && F.drug !== 'spiro' && F.drug !== 'addison', speed:48, spread:6});
    K.flow('h2o', [[350, 40], [330, 300], [340, 600]], {shape:'h2o', size:6, rate:2, on:F => F.water && F.drug !== 'spiro' && F.drug !== 'addison', speed:50, spread:30});
    K.flow('hp', [[860, 360], K.at(ic, 270, -20), K.at(ic, 270, 26), [860, 40]], {shape:'ion', col:ION.H, size:5, rate:F => F.drug === 'conn' ? 3.5 : 1.8, on:F => F.h, speed:40, spread:8});
    K.flow('spd', [[200, 640], [320, 560], [450, 340]], {shape:'drug', col:'#ffffff', size:7, rate:1.6, on:F => F.drug === 'spiro', speed:55, spread:10});
    K.region_label(500, 22, 'Urine in the collecting duct (lumen, negative charge)', {});
    K.region_label(880, 600, 'Blood', {});
    K.label(450, 340, 'Mineralocorticoid receptor', {on:F => F.aldo, dx:-100, dy:-40});
    K.label(...K.at(c, 250, 0), 'ENaC', {dx:-50, dy:20});
    K.label(...K.at(c, 290, 0), 'ROMK', {dx:50, dy:20});
    K.label(...K.at(c, 90, 0), 'Na/K pumps', {dx:0, dy:44});
    K.label(860, 220, 'Intercalated cell', {region:true, dx:0, dy:0});
  },
  hud:[
    {n:'Aldosterone', v:F => F.drug === 'addison' ? 0.03 : F.drug === 'conn' ? 1 : F.aldo ? 0.55 : 0.15, col:'#ffd166'},
    {n:'Serum Na', v:F => F.drug === 'addison' ? 0.2 : F.drug === 'spiro' ? 0.42 : F.drug === 'conn' ? 0.62 : 0.5, col:'#ffd23f', txt:v => Math.round(120 + v * 40)},
    {n:'Serum K', v:F => F.drug === 'addison' || F.drug === 'spiro' ? 0.85 : F.drug === 'conn' ? 0.12 : F.romk ? 0.42 : 0.5, col:'#b58cff', txt:v => (2.5 + v * 4.5).toFixed(1)},
    {n:'Blood volume', v:F => F.drug === 'addison' ? 0.15 : F.drug === 'conn' || F.drug === 'fludro' ? 0.85 : F.water ? 0.6 : 0.45, col:'#ff6b8a'},
  ],
  steps:[
    {t:'The collecting duct', d:'The final fine-tuning segment. Principal cells (centre) handle sodium, potassium and water; intercalated cells (right) handle acid. Urine is at the top, blood at the bottom.', cam:[500, 312, 1]},
    {t:'Aldosterone arrives', d:'Made in the zona glomerulosa when angiotensin II or potassium rises. It diffuses into the principal cell.', set:{aldo:true}, cam:[420, 470, 1.7], focus:[420, 470, 70]},
    {t:'It binds the mineralocorticoid receptor', d:'The hormone-receptor complex enters the nucleus and switches on genes (including SGK1), which keep ENaC in the membrane and make more Na/K pumps. Effects begin in about an hour.', set:{nuc:true}, cam:[500, 380, 1.8], focus:[510, 380, 70]},
    {t:'ENaC lets sodium in from the urine', d:'More open ENaC channels let sodium into the cell. Removing positive sodium leaves the lumen negative.', set:{enac:true}, cam:[440, 160, 1.9], focus:[430, 140, 60]},
    {t:'The Na/K pump sends sodium to the blood', d:'On the blood side the Na/K ATPase pumps 3 sodium out and 2 potassium in. Sodium is reabsorbed and potassium loads into the cell.', set:{pump:true}, cam:[500, 520, 1.6], focus:[500, 520, 80]},
    {t:'ROMK lets potassium out into the urine', d:'Potassium flows out through ROMK, pulled by the negative lumen. This is how aldosterone lowers serum potassium, and why more sodium delivery (loop and thiazide diuretics) causes potassium loss.', set:{romk:true}, cam:[570, 160, 1.9], focus:[580, 140, 60]},
    {t:'Water follows; acid is secreted', d:'Sodium retention expands blood volume and raises blood pressure (water follows, with ADH). Intercalated cells pump H+ into urine. Too much aldosterone: hypertension, low K, metabolic alkalosis.', set:{water:true, h:true}, cam:[620, 312, 1]},
  ],
  drugs:{
    spiro:{n:'Spironolactone', mark:'block', badge:'MR blocker', at:[450, 340], cam:[480, 300, 1.2], set:{aldo:true, nuc:true, enac:true, pump:true, romk:true, water:true, h:true},
      d:'Blocks the mineralocorticoid receptor, so no new channels or pumps: sodium is lost in urine and potassium is kept (can be dangerous with ACE inhibitors or kidney disease). Used in primary aldosteronism, heart failure, cirrhosis ascites. Eplerenone is more selective (no gynaecomastia).'},
    fludro:{n:'Fludrocortisone', mark:'boost', badge:'Mineralocorticoid', at:[450, 340], cam:[500, 312, 1], set:{aldo:true, nuc:true, enac:true, pump:true, romk:true, water:true, h:true},
      d:'A synthetic aldosterone. Replaces aldosterone in Addison disease and salt-wasting CAH (hydrocortisone replaces cortisol). Watch blood pressure, oedema and potassium.'},
    addison:{n:'Addison disease', mark:'harm', badge:'No aldosterone', at:[420, 470], cam:[500, 312, 1], set:{aldo:true, nuc:true, enac:true, pump:true, romk:true, water:true, h:true},
      d:'No aldosterone: sodium is lost (low Na, low volume, low blood pressure, salt craving) and potassium and acid are kept (high K, mild acidosis). Primary adrenal failure; in secondary (pituitary) failure aldosterone is preserved.'},
    conn:{n:'Primary aldosteronism', mark:'harm', badge:'Aldosterone excess', at:[420, 470], cam:[500, 312, 1], set:{aldo:true, nuc:true, enac:true, pump:true, romk:true, water:true, h:true},
      d:'An adenoma or bilateral hyperplasia makes aldosterone without renin: hypertension, low potassium (often), metabolic alkalosis, suppressed renin. Screen with the aldosterone:renin ratio. The commonest curable cause of hypertension.'},
  },
  facts:['ENaC sits in the late distal tubule and collecting duct; amiloride, triamterene and trimethoprim block it.', 'Liddle syndrome: ENaC stuck open (gene mutation) mimics aldosterone excess with LOW aldosterone.', 'Potassium itself stimulates aldosterone directly: a protective loop against hyperkalaemia.'],
};

// ======================================================================= 10. ADH and aquaporins
SCENES.adh = {
  n:'ADH (vasopressin): how the kidney saves water', where:'Collecting duct principal cell', group:'Water', img:['aqp2', 'cd'],
  bg:['#0e1620', '#101a2a'],
  build(K) {
    K.region({cx:500, cy:20, rx:580, ry:105, smooth:true}, '#d8e8ff', {a:0.55});
    K.vessel([[-60, 600], [1060, 600]], 56, {rbc:0.9});
    for (const x of [140, 860]) { const n = K.cell({cx:x, cy:320, rx:150, ry:200, n:3.4, tint:'#e2d6dc', seed:x}); K.nucleus(n, x, 400, 46, 40); }
    const c = K.cell({cx:500, cy:320, rx:200, ry:205, n:3.4, tint:'#e8dae2', seed:16});
    K.nucleus(c, 520, 410, 58, 46); K.golgi(c, 450, 330, 0);
    K.mitos(c, [[380, 460, 1.4, 46], [640, 470, 1.6, 46]]);
    K.prot('v2r', c, 110, 'gpcr', '#9fe6f4', 'V2 receptor', {state:F => F.adh && F.drug !== 'tolv' && F.drug !== 'ndi' ? 1 : 0, lig:'#9fe6f4', info:'Vasopressin V2 receptor (Gs, cAMP). Blocked by tolvaptan; broken in nephrogenic diabetes insipidus (X-linked AVPR2 mutation, or lithium and high calcium which damage the signal).', drugX:F => F.drug === 'tolv' || F.drug === 'ndi', hi:F => F.step === 1});
    for (const [i, d] of [[1, 240], [2, 268], [3, 296]]) K.prot('aqp2' + i, c, d, 'aqp', '#7fd3ff', 'Aquaporin-2', {state:F => F.ins ? 1 : 0, info:'Aquaporin-2 water channels. Without ADH they are stored inside the cell in vesicles and the urine-side membrane is almost watertight.', hi:F => F.step === 3});
    K.prot('aqp3', c, 72, 'aqp', '#9fb8ff', 'Aquaporin-3/4', {state:1, info:'Aquaporin-3 and -4 sit permanently on the blood side, so water that enters through AQP2 leaves to the blood.'});
    K.prot('aqp4', c, 95, 'aqp', '#9fb8ff', 'Aquaporin-3/4', {state:1, info:'Aquaporin-3 and -4 on the blood side.'});
    K.flow('adh', [[180, 640], [260, 590], K.at(c, 110, 26)], {shape:'pep', col:'#9fe6f4', size:6, rate:F => F.drug === 'cdi' ? 0 : F.drug === 'siadh' ? 4 : 2, on:F => F.adh || F.drug === 'ddavp', speed:55, spread:10});
    K.flow('ddv', [[120, 640], [250, 580], K.at(c, 110, 30)], {shape:'drug', col:'#9fe6f4', size:7, rate:1.8, on:F => F.drug === 'ddavp', speed:55, spread:10});
    K.flow('tlv', [[100, 640], [250, 580], K.at(c, 110, 30)], {shape:'drug', col:'#ffffff', size:7, rate:1.6, on:F => F.drug === 'tolv', speed:55, spread:10});
    K.flow('camp', [K.at(c, 110, -20), [430, 400], [470, 340]], {shape:'camp', size:5, rate:2.5, on:F => F.camp && F.drug !== 'tolv' && F.drug !== 'ndi' && F.drug !== 'cdi', speed:40, spread:12});
    K.flow('v1', [[480, 330], [440, 230], K.at(c, 245, -12)], {shape:'ves', col:'#bfe4ff', size:9, rate:0.9, on:F => F.ins && F.drug !== 'tolv' && F.drug !== 'ndi' && F.drug !== 'cdi', speed:32, spread:10, fuse:true});
    K.flow('v2', [[480, 330], [520, 230], K.at(c, 290, -12)], {shape:'ves', col:'#bfe4ff', size:9, rate:0.9, on:F => F.ins && F.drug !== 'tolv' && F.drug !== 'ndi' && F.drug !== 'cdi', speed:32, spread:10, fuse:true});
    K.flow('w', [[500, 30], ...thru(K, c, 268, 30, -30).slice(1), [500, 300], ...thru(K, c, 85, 30, -24).slice(1, 3), [500, 600], [1060, 600]], {shape:'h2o', size:6, rate:F => F.drug === 'siadh' ? 6 : F.drug === 'ddavp' ? 5 : 4, on:F => F.water && !['tolv', 'ndi', 'cdi'].includes(F.drug), speed:50, spread:12});
    K.flow('urine', [[-40, 30], [1060, 30]], {shape:'h2o', size:6, rate:F => ['tolv', 'ndi', 'cdi'].includes(F.drug) ? 7 : F.water ? 1 : 4, speed:70, spread:40, max:60});
    K.flow('urea', [[600, 40], ...thru(K, c, 300, 30, -30).slice(1), [600, 400], [640, 600]], {shape:'dot', col:'#e0e0a0', size:6, rate:1.5, on:F => F.urea, speed:40, spread:10});
    K.draw((g, F) => { const n = F.ins && !['tolv', 'ndi', 'cdi'].includes(F.drug) ? 3 : 9; for (let i = 0; i < n; i++) { const x = 440 + (i % 3) * 28, y = 300 + Math.floor(i / 3) * 26; g.fillStyle = 'rgba(191,228,255,.85)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#ffe6b0'; g.lineWidth = 1.2; g.stroke(); } });
    K.region_label(500, 20, 'Urine (collecting duct lumen)', {});
    K.region_label(880, 600, 'Blood in the salty medulla', {});
    K.label(...K.at(c, 110, 0), 'V2 receptor', {dx:-70, dy:30});
    K.label(470, 320, 'AQP2 stored in vesicles', {dx:-130, dy:-20});
    K.label(...K.at(c, 268, 0), 'Aquaporin-2', {on:F => F.ins, dx:0, dy:44});
    K.label(...K.at(c, 85, 0), 'Aquaporin-3/4', {dx:70, dy:20});
  },
  hud:[
    {n:'ADH', v:F => F.drug === 'cdi' ? 0.02 : F.drug === 'siadh' ? 1 : F.drug === 'ndi' ? 0.95 : F.adh ? 0.6 : 0.05, col:'#9fe6f4'},
    {n:'Urine concentration', v:F => ['tolv', 'ndi', 'cdi'].includes(F.drug) ? 0.05 : F.water ? (F.drug === 'siadh' ? 0.85 : 0.75) : 0.08, col:'#e8dc8a', txt:v => Math.round(50 + v * 1150) + ' mOsm/kg'},
    {n:'Serum Na', v:F => F.drug === 'siadh' ? 0.15 : F.drug === 'cdi' || F.drug === 'ndi' ? 0.85 : F.drug === 'tolv' ? 0.6 : 0.5, col:'#ffd23f', txt:v => Math.round(115 + v * 50)},
  ],
  steps:[
    {t:'No ADH: the duct is watertight', d:'Without ADH the urine side of the principal cell has almost no water channels, so dilute urine flows on (up to 15 to 20 litres a day). The surrounding medulla is very salty (up to 1200 mOsm/kg).', cam:[500, 312, 1]},
    {t:'ADH binds the V2 receptor', d:'Released from the posterior pituitary when plasma osmolality rises over about 285 mOsm/kg, or when blood volume falls by 10% or more. It binds V2 receptors on the blood side.', set:{adh:true}, cam:[420, 500, 1.8], focus:[410, 510, 60]},
    {t:'cAMP and PKA', d:'Gs raises cAMP, and protein kinase A phosphorylates aquaporin-2 stored in vesicles.', set:{camp:true}, cam:[450, 380, 1.7], focus:[450, 360, 80]},
    {t:'Aquaporin-2 is inserted', d:'The vesicles travel to the urine side and fuse, filling the membrane with AQP2 water channels within minutes. When ADH falls, they are pulled back in.', set:{ins:true}, cam:[500, 170, 1.8], focus:[500, 150, 80]},
    {t:'Water flows into the salty medulla', d:'Water moves from urine, through AQP2, the cell and AQP3/4, into the hypertonic interstitium and blood. Urine becomes concentrated and small in volume.', set:{water:true}, cam:[500, 330, 1.1]},
    {t:'Urea and long-term effects', d:'ADH also inserts urea transporters in the inner medulla (keeping the medulla salty) and, over days, increases AQP2 production. At high levels it constricts arterioles through V1 receptors.', set:{urea:true}, cam:[580, 312, 1.1]},
  ],
  drugs:{
    ddavp:{n:'Desmopressin (DDAVP)', mark:'boost', badge:'Desmopressin', at:[410, 510], cam:[500, 312, 1], set:{adh:true, camp:true, ins:true, water:true},
      d:'A V2-selective ADH analogue. Treats central diabetes insipidus (and von Willebrand disease, bedwetting). It cannot work in nephrogenic DI. Risk: water intoxication and low sodium if the patient keeps drinking.'},
    tolv:{n:'Tolvaptan', mark:'block', badge:'V2 blocker', at:[410, 510], cam:[500, 312, 1], set:{adh:true, camp:true, ins:true, water:true},
      d:'Blocks V2 receptors: AQP2 stays inside and free water pours out (aquaresis), raising sodium. Used for SIADH and heart failure hyponatraemia, and to slow polycystic kidney disease. Start in hospital: sodium can rise too fast (osmotic demyelination); liver injury risk.'},
    siadh:{n:'SIADH', mark:'harm', badge:'Too much ADH', at:[410, 510], cam:[500, 312, 1], set:{adh:true, camp:true, ins:true, water:true},
      d:'ADH keeps flowing despite low osmolality (lung cancer, pneumonia, brain injury, drugs such as SSRIs and carbamazepine, pain, nausea). Water is kept, sodium is diluted. Concentrated urine with low serum osmolality in a euvolaemic patient. Treat with fluid restriction, then urea, salt tablets or tolvaptan; 3% saline if severe symptoms.'},
    cdi:{n:'Central diabetes insipidus', mark:'harm', badge:'No ADH', at:[410, 510], cam:[500, 312, 1], set:{adh:false},
      d:'No ADH (pituitary surgery, head injury, brain death, tumours): large volumes of dilute urine (over 3 L/day, specific gravity under 1.005), rising sodium if the patient cannot drink. Responds to desmopressin.'},
    ndi:{n:'Nephrogenic diabetes insipidus', mark:'harm', badge:'Kidney ignores ADH', at:[410, 510], cam:[500, 312, 1], set:{adh:true},
      d:'ADH is present (even high) but the V2 receptor or AQP2 does not respond: lithium, high calcium, low potassium, inherited mutations. Desmopressin does not work. Treat the cause; thiazides and NSAIDs reduce urine volume.'},
    vaso:{n:'Vasopressin infusion (shock)', mark:'boost', badge:'Vasopressin', at:[410, 510], cam:[500, 312, 1], set:{adh:true, camp:true, ins:true, water:true},
      d:'At 0.03 units/min, vasopressin acts on V1 receptors on blood vessels (tone in septic shock, catecholamine sparing) as well as V2 in the kidney. Watch sodium and look for gut or finger ischaemia.'},
  },
  facts:['Osmolality = 2 x Na + glucose/18 + urea/2.8 (mg/dL units); normal 275 to 295 mOsm/kg.', 'Thirst kicks in at about 295 mOsm/kg, a little above the ADH threshold.', 'Correct chronic hyponatraemia by no more than 8 to 10 mmol/L in 24 hours (6 to 8 if high risk) to avoid osmotic demyelination.'],
};

// ======================================================================= 11. adrenal medulla and blood vessel
SCENES.chrom = {
  n:'Adrenal medulla: adrenaline into the blood', where:'Chromaffin cell and vascular smooth muscle', group:'Adrenal', img:['adrenal_med', 'pheo'],
  build(K) {
    K.vessel([[565, -60], [565, 690]], 70, {rbc:1.4});
    const c = K.cell({cx:280, cy:330, rx:210, ry:210, tint:'#dcd0ec', seed:17, sick:F => F.drug === 'pheo' ? 0.3 : 0});
    const m = K.cell({cx:830, cy:315, rx:140, ry:270, n:2, tint:'#e8c4c4', seed:19});
    K.nucleus(c, 220, 380, 56, 50); K.golgi(c, 300, 300, 0.4); K.nucleus(m, 830, 315, 28, 80, {rot:0});
    // nerve terminal
    K.draw((g, F) => { g.strokeStyle = '#e8d6a8'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, 20); g.quadraticCurveTo(80, 40, 150, 95); g.stroke();
      const gr = g.createRadialGradient(155, 100, 4, 160, 105, 34); gr.addColorStop(0, '#fff1c8'); gr.addColorStop(1, '#c8a860'); g.fillStyle = gr; g.beginPath(); g.ellipse(162, 106, 36, 26, 0.6, 0, 7); g.fill();
      if (F.ach) { g.strokeStyle = `rgba(255,240,150,${0.4 + 0.4 * Math.sin(F.step * 9 + performance.now() / 120)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 20); g.quadraticCurveTo(80, 40, 150, 95); g.stroke(); } });
    // smooth muscle filaments that shorten when it contracts
    K.draw((g, F, t) => { const k = F.contract && F.drug !== 'alpha' ? (F.drug === 'beta_first' || F.drug === 'pheo' ? 0.35 : 0.22) * (0.6 + 0.4 * Math.sin(t * 3)) : 0.02;
      g.strokeStyle = 'rgba(150,40,60,.55)'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = 760 + i * 22, y0 = 90 + i * 8, L = 400 * (1 - k); g.beginPath(); g.moveTo(x, 315 - L / 2); g.lineTo(x, 315 + L / 2); g.stroke(); } });
    K.prot('nachr', c, 230, 'channel', '#9fe6a8', 'Nicotinic ACh receptor', {state:F => F.nic ? 1 : 0, info:'Nicotinic acetylcholine receptor: the chromaffin cell is really a modified sympathetic neuron, so it is switched on directly by preganglionic nerves (ACh), not by a hormone.'});
    K.prot('cav', c, 290, 'channel', '#6cf08a', 'Ca channel', {state:F => F.ca ? 1 : 0, info:'Voltage-gated calcium channel: calcium triggers granule fusion.'});
    K.prot('a1', m, 180, 'gpcr', '#ff6b8a', 'Alpha-1 receptor', {state:F => F.alpha && F.drug !== 'alpha' ? 1 : 0, lig:'#ff6b8a', info:'Alpha-1 receptor (Gq): IP3 releases calcium and the smooth muscle contracts, narrowing the vessel and raising blood pressure. Blocked by phentolamine, phenoxybenzamine, doxazosin.', drugX:F => F.drug === 'alpha'});
    K.prot('b2', m, 155, 'gpcr', '#7fd3ff', 'Beta-2 receptor', {state:F => F.alpha && F.drug !== 'beta_first' ? 0.8 : 0, lig:'#ff6b8a', info:'Beta-2 receptor (Gs): relaxes vascular smooth muscle (especially in skeletal muscle beds). Non-selective beta-blockers remove this balance and leave alpha constriction unopposed.', drugX:F => F.drug === 'beta_first'});
    K.flow('ach', [[175, 120], K.at(c, 230, 24)], {shape:'dot', col:'#9fe6a8', size:5, rate:F => F.drug === 'pheo' ? 0 : 3, on:F => F.ach, speed:40, spread:18});
    K.flow('na', [K.at(c, 230, 50), ...thru(K, c, 230, 14, -40).slice(1)], {shape:'ion', col:ION.Na, size:5, rate:2.5, on:F => F.nic, speed:40, spread:7});
    K.flow('ca', [K.at(c, 290, 60), ...thru(K, c, 290, 14, -40).slice(1), [300, 300]], {shape:'ion', col:ION.Ca, size:5, rate:2.5, on:F => F.ca, speed:40, spread:7});
    K.flow('gran', [[290, 320], [400, 330], K.at(c, 0, -14)], {shape:'ves', col:'#e8d0ff', core:'#6a3a8a', size:11, rate:F => F.drug === 'pheo' ? 3.5 : F.exo ? 2 : 0, on:F => F.exo || F.drug === 'pheo', speed:40, spread:120, fuse:true, emit:'epi', emitN:4});
    K.flow('epi', [K.at(c, 0, 4), [565, 330], [565, 180], [620, 160], ...thru(K, m, 180, 40, -20).slice(0, 2)], {shape:'amine', col:'#ff6b8a', size:6, speed:60, spread:16, max:70});
    K.flow('ne', [[565, -40], [565, 690]], {shape:'amine', col:'#ff9fb4', size:6, rate:F => F.drug === 'norepi' ? 5 : 0, on:F => F.drug === 'norepi', speed:70, spread:20});
    K.flow('cam', [[650, 300], [800, 300], [830, 380]], {shape:'ion', col:ION.Ca, size:5, rate:3, on:F => F.contract && F.drug !== 'alpha', speed:40, spread:30});
    K.flow('dr', [[700, -30], m.at(180, 30)], {shape:'drug', col:'#ffffff', size:7, rate:1.6, on:F => F.drug === 'alpha', speed:60, spread:14});
    K.label(162, 106, 'Sympathetic nerve ending (ACh)', {dx:120, dy:-60});
    K.label(300, 330, 'Chromaffin granules: adrenaline, noradrenaline, chromogranin', {dx:-40, dy:150});
    K.label(...K.at(m, 180, 0), 'Alpha-1', {dx:20, dy:-50});
    K.label(...K.at(m, 155, 0), 'Beta-2', {dx:-20, dy:50});
    K.label(830, 60, 'Vascular smooth muscle', {region:true});
    K.region_label(565, 600, 'Blood', {});
  },
  hud:[
    {n:'Adrenaline in blood', v:F => F.drug === 'pheo' ? 1 : F.drug === 'norepi' ? 0.7 : F.blood ? 0.65 : 0.1, col:'#ff6b8a'},
    {n:'Vessel tone', v:F => F.drug === 'alpha' ? 0.2 : F.drug === 'beta_first' ? 1 : F.drug === 'pheo' ? 0.95 : F.contract ? 0.7 : 0.35, col:'#e8c4c4', txt:v => 'BP ' + Math.round(80 + v * 140)},
  ],
  steps:[
    {t:'A chromaffin cell', d:'The adrenal medulla is a sympathetic ganglion that releases into blood. Its cells are packed with dense-core granules. Cortisol from the cortex flows through the medulla and induces PNMT, the enzyme that turns noradrenaline into adrenaline.', cam:[400, 312, 1]},
    {t:'The sympathetic nerve fires', d:'Stress, pain, hypoglycaemia, hypotension or exercise fire preganglionic sympathetic fibres (splanchnic nerves), which release acetylcholine.', set:{ach:true}, cam:[180, 170, 1.9], focus:[170, 150, 60]},
    {t:'Nicotinic receptors open: calcium enters', d:'ACh opens nicotinic receptors; sodium depolarises the cell and voltage-gated calcium channels open.', set:{nic:true, ca:true}, cam:[200, 200, 1.7], focus:[200, 180, 80]},
    {t:'Granules fuse: adrenaline is released', d:'Calcium triggers exocytosis. About 80% adrenaline and 20% noradrenaline, with chromogranin A and ATP.', set:{exo:true}, cam:[440, 330, 1.6], focus:[480, 330, 60]},
    {t:'It becomes a hormone within seconds', d:'Adrenaline reaches every organ in about 20 seconds: heart rate and contractility rise (beta-1), airways open and muscle vessels dilate (beta-2), glucose and fatty acids are released.', set:{blood:true}, cam:[565, 300, 1.2]},
    {t:'Alpha-1: vessels constrict', d:'On vascular smooth muscle, alpha-1 receptors (Gq) raise calcium and the muscle shortens: skin and gut vessels narrow and blood pressure rises.', set:{alpha:true, contract:true}, cam:[760, 312, 1.4], focus:[700, 300, 80]},
  ],
  drugs:{
    alpha:{n:'Alpha-blocker', mark:'block', badge:'Phentolamine / phenoxybenzamine', at:[690, 315], cam:[720, 312, 1.3], set:{ach:true, nic:true, ca:true, exo:true, blood:true, alpha:true, contract:true},
      d:'Blocks alpha-1 receptors so the vessel relaxes despite the adrenaline. Phenoxybenzamine (irreversible) or doxazosin for 7 to 14 days before pheochromocytoma surgery, with salt and fluids; phentolamine IV for a crisis.'},
    beta_first:{n:'Beta-blocker first (wrong)', mark:'harm', badge:'Unopposed alpha', at:[695, 260], cam:[720, 312, 1.3], set:{ach:true, nic:true, ca:true, exo:true, blood:true, alpha:true, contract:true},
      d:'In pheochromocytoma, blocking beta-2 removes the vessel relaxation that balances alpha. Alpha constriction runs unopposed: hypertensive crisis, pulmonary oedema. Always alpha-block first, beta-block later for tachycardia.'},
    pheo:{n:'Pheochromocytoma', mark:'harm', badge:'Tumour releasing nonstop', at:[300, 200], cam:[450, 312, 1], set:{blood:true, alpha:true, contract:true},
      d:'A chromaffin tumour releases catecholamines without nerve signals: episodes of headache, sweating, palpitations, severe hypertension. Diagnose with plasma free or urine metanephrines; image after biochemistry. Rule of 10s is outdated: up to 40% are inherited (MEN2, VHL, NF1, SDH).'},
    norepi:{n:'Noradrenaline infusion', mark:'boost', badge:'Noradrenaline', at:[565, 120], cam:[680, 312, 1.1], set:{alpha:true, contract:true},
      d:'First-line vasopressor in septic shock: mostly alpha-1 (vessel tone) with some beta-1. Target MAP 65; through a central line when possible (extravasation causes tissue necrosis: phentolamine infiltration).'},
  },
  facts:['Catecholamines are made from tyrosine: tyrosine hydroxylase (rate-limiting), DOPA decarboxylase, dopamine beta-hydroxylase, then PNMT (adrenaline).', 'They are broken down by COMT and MAO to metanephrines and VMA, which is why metanephrines are the best test.', 'Neuroblastoma (children) arises from the same neural crest cells.'],
};

// ======================================================================= 12. PTH and bone
SCENES.pth = {
  n:'Parathyroid hormone: pulling calcium from bone', where:'Chief cell, osteoblast and osteoclast', group:'Calcium', img:['parathyroid', 'osteoclast'],
  build(K) {
    K.region({cx:500, cy:690, rx:640, ry:150, smooth:true}, '#e8dcc0', {a:1});
    K.vessel([[-60, 330], [1060, 330]], 64, {rbc:1});
    const c = K.cell({cx:230, cy:150, rx:190, ry:120, tint:'#e6cfe0', seed:23, sick:F => F.drug === 'hyper' ? 0.2 : F.drug === 'hypo' ? 0.7 : 0});
    const ob = K.cell({cx:300, cy:500, rx:90, ry:48, tint:'#d8c8f0', seed:24});
    const oc = K.cell({cx:700, cy:500, rx:160, ry:58, n:2, tint:'#f0c8c8', seed:25, sick:F => F.drug === 'bisph' ? 0.6 : 0});
    K.nucleus(c, 180, 140, 52, 44); K.golgi(c, 260, 120, 0.3);
    K.nucleus(ob, 280, 500, 28, 20);
    for (const x of [600, 660, 720, 780]) K.nucleus(oc, x, 485, 18, 14);
    // resorption pit under the osteoclast
    K.draw((g, F) => { const d = F.resorb && F.drug !== 'bisph' && F.drug !== 'calcitonin' ? 1 : 0.3; g.fillStyle = `rgba(140,90,60,${0.3 + 0.3 * d})`; g.beginPath(); g.ellipse(700, 568, 130 * (0.6 + 0.4 * d), 18, 0, 0, Math.PI); g.fill();
      g.strokeStyle = 'rgba(255,240,220,.6)'; g.lineWidth = 2; g.beginPath(); for (let x = 580; x <= 820; x += 8) g.lineTo(x, 556 + Math.sin(x * 0.3) * 4); g.stroke(); });
    K.prot('casr', c, 80, 'gpcr', '#6cf08a', 'Calcium-sensing receptor', {state:F => F.low ? 0 : 1, lig:'#6cf08a', info:'Calcium-sensing receptor (CaSR): when calcium is high it is active and blocks PTH release. When calcium falls it goes quiet and PTH pours out within seconds. Cinacalcet makes it more sensitive. Magnesium deficiency also blocks PTH release.', hi:F => F.step <= 1 || F.drug === 'cina'});
    K.prot('pth1r', ob, 270, 'gpcr', '#e07bd0', 'PTH1 receptor', {state:F => F.rankl ? 1 : 0, lig:'#e07bd0', info:'PTH1 receptor on osteoblasts (and kidney tubule). Osteoclasts have no PTH receptor; PTH reaches them through the osteoblast signal RANKL.'});
    K.flow('cab', [[-40, 330], [1060, 330]], {shape:'ion', col:ION.Ca, size:5, rate:F => F.drug === 'ca' || F.drug === 'hyper' ? 5 : F.low ? 1 : F.caOut ? 3.5 : 3, speed:60, spread:20, max:50});
    K.flow('gran', [[260, 130], [250, 200], K.at(c, 70, -12)], {shape:'ves', col:'#f5c8f0', core:'#a8408a', size:10, rate:F => F.drug === 'hyper' ? 2.5 : F.drug === 'cina' || F.drug === 'ca' || F.drug === 'hypo' ? 0 : F.pth ? 2 : 0.2, speed:36, spread:40, fuse:true, emit:'pth', emitN:3});
    K.flow('pth', [K.at(c, 70, 4), [300, 310], [400, 330], [1060, 330]], {shape:'pep', col:'#e07bd0', size:6, speed:60, spread:12, max:50});
    K.flow('pthob', [[230, 330], [280, 380], K.at(ob, 270, 26)], {shape:'pep', col:'#e07bd0', size:6, rate:F => F.drug === 'hyper' ? 2.4 : F.drug === 'cina' || F.drug === 'ca' || F.drug === 'hypo' ? 0.1 : 1.4, on:F => F.rankl, speed:40, spread:8});
    K.flow('rankl', [[370, 500], [460, 495], [540, 495]], {shape:'dot', col:'#ffd166', size:6, rate:F => F.drug === 'cina' || F.drug === 'ca' ? 0.4 : 2.2, on:F => F.rankl, speed:35, spread:14});
    K.flow('acid', [[640, 520], [680, 545], [700, 560]], {shape:'ion', col:ION.H, size:5, rate:F => F.drug === 'bisph' || F.drug === 'calcitonin' ? 0.2 : 3, on:F => F.resorb, speed:30, spread:50});
    K.flow('caout', [[700, 560], [720, 470], [760, 390], [800, 340], [1060, 330]], {shape:'ion', col:ION.Ca, size:5, rate:F => F.drug === 'bisph' || F.drug === 'calcitonin' ? 0.2 : F.drug === 'hyper' ? 4 : 2.6, on:F => F.caOut, speed:45, spread:20});
    K.flow('phos', [[700, 560], [700, 470], [740, 390], [800, 345], [1060, 335]], {shape:'ion', col:ION.P, size:5, rate:F => F.drug === 'bisph' ? 0.2 : 1.6, on:F => F.caOut, speed:45, spread:20});
    K.flow('cagd', [[-40, 330], [1060, 330]], {shape:'drug', col:'#9fffb0', size:7, rate:2, on:F => F.drug === 'ca', speed:70, spread:20});
    K.flow('bis', [[860, 640], [760, 575], [720, 545]], {shape:'drug', col:'#ffffff', size:7, rate:1.5, on:F => F.drug === 'bisph', speed:30, spread:30});
    K.label(230, 40, 'Parathyroid chief cell', {region:true});
    K.label(...K.at(c, 80, 0), 'Calcium sensor (CaSR)', {dx:70, dy:20});
    K.label(300, 500, 'Osteoblast: makes RANKL', {dx:-60, dy:-60});
    K.label(700, 470, 'Osteoclast (multinucleated)', {dx:80, dy:-60});
    K.label(700, 560, 'Resorption pit: acid + cathepsin K', {on:F => F.resorb, dx:100, dy:40});
    K.label(980, 300, 'To kidney: keep Ca, lose phosphate, make calcitriol', {on:F => F.kid, dx:-130, dy:-50, col:'#e07bd0'});
    K.region_label(500, 600, 'Bone matrix (hydroxyapatite + collagen)', {});
  },
  hud:[
    {n:'Serum calcium', v:F => F.drug === 'ca' ? 0.6 : F.drug === 'hyper' ? 0.95 : F.drug === 'hypo' ? 0.08 : F.drug === 'bisph' || F.drug === 'calcitonin' ? 0.45 : F.caOut ? 0.5 : F.low ? 0.2 : 0.5, col:'#6cf08a', txt:v => (6 + v * 8).toFixed(1) + ' mg/dL'},
    {n:'PTH', v:F => F.drug === 'hyper' ? 1 : F.drug === 'hypo' ? 0.02 : F.drug === 'cina' || F.drug === 'ca' ? 0.12 : F.pth ? 0.75 : 0.2, col:'#e07bd0'},
    {n:'Bone breakdown', v:F => F.drug === 'bisph' || F.drug === 'calcitonin' ? 0.1 : F.drug === 'hyper' ? 1 : F.resorb ? 0.7 : 0.2, col:'#ff9f43'},
  ],
  steps:[
    {t:'Normal calcium: the sensor holds PTH back', d:'The calcium-sensing receptor on the chief cell is active and keeps PTH granules inside. Ionised calcium is held between about 1.1 and 1.3 mmol/L.', cam:[500, 312, 1]},
    {t:'Calcium falls', d:'Less calcium in the blood (low intake, vitamin D deficiency, kidney disease, after thyroidectomy) and the sensor switches off.', set:{low:true}, cam:[240, 230, 1.6], focus:[245, 265, 60]},
    {t:'PTH is released', d:'PTH granules fuse within seconds. PTH has a half-life of only 2 to 4 minutes, so the response is quick.', set:{pth:true}, cam:[260, 230, 1.5], focus:[270, 260, 70]},
    {t:'PTH signals the osteoblast: RANKL', d:'PTH binds PTH1 receptors on osteoblasts, which display RANKL. RANKL binds RANK on osteoclast precursors, making them fuse and activate. Osteoprotegerin (OPG) is the natural decoy that blocks RANKL.', set:{rankl:true}, cam:[400, 480, 1.6], focus:[400, 490, 90]},
    {t:'Osteoclasts dissolve bone', d:'The osteoclast seals onto bone with a ruffled border and pumps acid (H+) to dissolve hydroxyapatite and cathepsin K to digest collagen.', set:{resorb:true}, cam:[700, 520, 1.7], focus:[700, 545, 110]},
    {t:'Calcium and phosphate return to blood', d:'Dissolved mineral releases calcium and phosphate into the blood.', set:{caOut:true}, cam:[750, 420, 1.3], focus:[760, 420, 110]},
    {t:'Kidney and gut join in', d:'In the kidney PTH increases calcium reabsorption (distal tubule), dumps phosphate (blocks NaPi-2a in the proximal tubule) and switches on 1-alpha-hydroxylase to make calcitriol, which raises gut calcium absorption over 1 to 2 days.', set:{kid:true}, cam:[700, 312, 1]},
  ],
  drugs:{
    ca:{n:'IV calcium', mark:'boost', badge:'Calcium gluconate', at:[100, 330], cam:[400, 312, 1], set:{low:false, pth:false, rankl:true, resorb:true, caOut:true},
      d:'10 to 20 mL of 10% calcium gluconate over 10 minutes for symptomatic hypocalcaemia (tetany, seizures, long QT) or to protect the heart in hyperkalaemia. Raised calcium switches the sensor back on and PTH falls. Calcium chloride has 3 times the calcium but needs a central line.'},
    cina:{n:'Cinacalcet', mark:'block', badge:'Cinacalcet', at:[245, 265], cam:[300, 260, 1.2], set:{low:true, pth:true, rankl:true, resorb:true, caOut:true},
      d:'A calcimimetic: makes the calcium sensor think calcium is higher, so PTH falls. Used for secondary hyperparathyroidism on dialysis and in parathyroid cancer or when surgery is not possible. Can cause hypocalcaemia.'},
    bisph:{n:'Zoledronic acid / bisphosphonate', mark:'block', badge:'Bisphosphonate', at:[720, 540], cam:[680, 500, 1.4], set:{low:true, pth:true, rankl:true, resorb:true, caOut:true},
      d:'Binds bone mineral and is swallowed by osteoclasts, which then die. Calcium falls over 2 to 4 days (lasting weeks). Used for hypercalcaemia of malignancy (after IV fluids) and osteoporosis. Check kidney function; rare jaw osteonecrosis and atypical femoral fractures.'},
    calcitonin:{n:'Calcitonin', mark:'block', badge:'Calcitonin', at:[700, 470], cam:[680, 500, 1.4], set:{low:true, pth:true, rankl:true, resorb:true, caOut:true},
      d:'Hormone from thyroid C cells that switches osteoclasts off within hours. Useful as a bridge in severe hypercalcaemia while bisphosphonates start working, but the effect fades in 48 hours (tachyphylaxis).'},
    hyper:{n:'Primary hyperparathyroidism', mark:'harm', badge:'Parathyroid adenoma', at:[230, 150], cam:[480, 312, 1], set:{low:false, pth:true, rankl:true, resorb:true, caOut:true},
      d:'An adenoma (85%) makes PTH despite high calcium: the sensor is less responsive. Stones, bones, groans, thrones and psychiatric overtones. High calcium with high or inappropriately normal PTH. Cured by parathyroidectomy.'},
    hypo:{n:'Hypoparathyroidism', mark:'harm', badge:'No PTH', at:[230, 150], cam:[480, 312, 1], set:{low:true},
      d:'Commonest after thyroid or neck surgery. Calcium falls in 24 to 48 hours: tingling around the mouth and fingers, Chvostek and Trousseau signs, tetany, long QT, seizures. Treat with calcium and calcitriol (active vitamin D, because PTH is needed to make it).'},
  },
  facts:['Corrected calcium (mg/dL) = measured + 0.8 x (4.0 - albumin g/dL). Ionised calcium is more reliable in the ICU.', 'Alkalosis lowers ionised calcium (more binds albumin): why hyperventilation causes tingling.', 'Massive transfusion lowers ionised calcium (citrate binds it).', 'Familial hypocalciuric hypercalcaemia (CaSR mutation) mimics hyperparathyroidism but urine calcium is low and surgery does not help.'],
};

// ======================================================================= 13. hypothalamus to pituitary
SCENES.pit = {
  n:'Hypothalamus to pituitary: the portal system and feedback', where:'Hypothalamus, pituitary stalk and anterior pituitary', group:'Pituitary', img:['pituitary', 'hypothal'],
  build(K) {
    K.vessel([[330, -60], [370, 160], [430, 300], [560, 345], [1060, 345]], 60, {rbc:1.1, fen:true});
    K.vessel([[-60, 575], [1060, 575]], 54, {rbc:1});
    const n1 = K.cell({cx:140, cy:120, rx:105, ry:80, tint:'#e0d8ee', seed:51, sick:F => F.drug === 'stalk' ? 0.4 : 0});
    const n2 = K.cell({cx:130, cy:420, rx:95, ry:70, tint:'#d8e2ee', seed:52});
    const c = K.cell({cx:730, cy:170, rx:210, ry:125, tint:'#ecd2dc', seed:53, sick:F => F.drug === 'apoplexy' ? 0.9 : F.drug === 'cushing' ? 0.3 : 0, gone:F => 0});
    K.nucleus(n1, 120, 115, 40, 34); K.nucleus(n2, 110, 420, 36, 30); K.nucleus(c, 800, 140, 56, 46, {glow:F => F.fb && F.drug !== 'cushing'}); K.golgi(c, 680, 160, 0.4);
    // axons
    K.draw((g, F) => { g.strokeStyle = '#d6cbe8'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(230, 140); g.quadraticCurveTo(290, 160, 330, 160); g.stroke();
      g.beginPath(); g.moveTo(215, 430); g.bezierCurveTo(330, 440, 450, 470, 520, 540); g.stroke();
      if (F.drug === 'stalk') { g.strokeStyle = '#ff4d4d'; g.lineWidth = 5; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(300, 260); g.lineTo(520, 260); g.moveTo(410, 400); g.lineTo(520, 500); g.stroke(); g.setLineDash([]); } });
    K.prot('crhr', c, 145, 'gpcr', '#9fd8ff', 'CRH receptor 1', {state:F => F.acth && F.drug !== 'apoplexy' ? 1 : 0, lig:'#9fd8ff', info:'CRH receptor 1 on the corticotroph (Gs, cAMP). ADH from the same neurons also helps (V1b receptor), especially in stress.'});
    K.flow('crh', [[230, 140], [320, 158], [345, 160], [370, 200], [430, 300], [560, 340], [600, 330], K.at(c, 145, 26)], {shape:'pep', col:'#9fd8ff', size:6, rate:F => F.drug === 'dex' || (F.fb && F.drug !== 'cushing') ? 0.7 : 2, on:F => F.crh, speed:55, spread:10, block:F => F.drug === 'stalk' ? 0.3 : null});
    K.flow('acthg', [[680, 180], [690, 260], K.at(c, 100, -12)], {shape:'ves', col:'#dcc8ff', core:'#7a5ab0', size:10, rate:F => F.drug === 'cushing' ? 2.6 : F.drug === 'dex' || F.drug === 'stalk' || F.drug === 'apoplexy' ? 0.05 : F.fb ? 0.6 : F.acth ? 1.8 : 0, speed:34, spread:40, fuse:true, emit:'acth', emitN:3});
    K.flow('acth', [K.at(c, 100, 4), [700, 340], [1060, 345]], {shape:'pep', col:'#b18aff', size:6, speed:60, spread:12, max:50});
    K.flow('cort', [[1060, 352], [560, 352], [440, 300], [380, 160], [240, 140]], {shape:'ster', col:'#ffb347', size:7, rate:F => F.drug === 'cushing' ? 4 : 2.2, on:F => F.fb, speed:55, spread:10});
    K.flow('cort2', [[1060, 352], [760, 352], K.at(c, 90, 20), [790, 150]], {shape:'ster', col:'#ffb347', size:7, rate:1.5, on:F => F.fb && F.drug !== 'cushing', speed:45, spread:10});
    K.flow('dexd', [[1060, 345], [560, 345], [430, 300], [370, 160], [240, 140]], {shape:'drug', col:'#ffe08a', size:7, rate:2, on:F => F.drug === 'dex', speed:60, spread:10});
    K.flow('adh', [[215, 430], [300, 440], [400, 465], [470, 500], [520, 545]], {shape:'ves', col:'#cfeeff', core:'#4a8ab0', size:8, rate:F => F.adh ? 1.4 : 0.3, speed:45, spread:6, fuse:true, emit:'adho', emitN:3, block:F => F.drug === 'stalk' ? 0.45 : null, keep:true, max:14});
    K.flow('adho', [[520, 560], [700, 575], [1060, 575]], {shape:'pep', col:'#9fe6f4', size:6, speed:60, spread:12, max:50});
    K.label(140, 30, 'Parvocellular neuron (CRH)', {region:true});
    K.label(130, 340, 'Magnocellular neuron (ADH)', {region:true});
    K.label(370, 170, 'Median eminence: first capillary bed', {dx:120, dy:-120, on:F => F.crh});
    K.label(470, 320, 'Long portal veins down the stalk', {on:F => F.portal, dx:-60, dy:60});
    K.label(730, 60, 'Corticotroph (anterior lobe)', {region:true});
    K.label(...K.at(c, 145, 0), 'CRH receptor', {dx:-80, dy:30});
    K.label(520, 545, 'Posterior lobe: released straight into blood', {on:F => F.adh, dx:160, dy:-40});
    K.label(980, 345, 'Cortisol coming back', {on:F => F.fb, dx:-40, dy:-46, col:'#ffb347'});
    K.label(900, 600, 'To the body', {region:true});
  },
  hud:[
    {n:'CRH', v:F => F.drug === 'dex' ? 0.1 : F.fb && F.drug !== 'cushing' ? 0.3 : F.crh ? 0.75 : 0.15, col:'#9fd8ff'},
    {n:'ACTH', v:F => F.drug === 'cushing' ? 1 : ['dex', 'stalk', 'apoplexy'].includes(F.drug) ? 0.04 : F.fb ? 0.35 : F.acth ? 0.75 : 0.1, col:'#b18aff'},
    {n:'Cortisol', v:F => F.drug === 'cushing' ? 1 : ['stalk', 'apoplexy'].includes(F.drug) ? 0.08 : F.drug === 'dex' ? 0.1 : F.fb ? 0.6 : 0.3, col:'#ffb347'},
  ],
  steps:[
    {t:'Two routes out of the hypothalamus', d:'Small parvocellular neurons (top) control the anterior pituitary through a private blood supply. Large magnocellular neurons (bottom) run their axons straight into the posterior pituitary.', cam:[500, 312, 1]},
    {t:'CRH is released into the median eminence', d:'Stress, the morning circadian peak, low glucose and inflammation drive paraventricular neurons to release CRH (and ADH) into the first capillary bed at the base of the hypothalamus.', set:{crh:true}, cam:[300, 160, 1.7], focus:[330, 160, 60]},
    {t:'Portal veins carry it to the anterior lobe', d:'The long portal veins run down the stalk to a second capillary bed in the anterior pituitary, delivering releasing hormones at high concentration without diluting them in the whole circulation.', set:{portal:true}, cam:[450, 280, 1.4], focus:[430, 290, 70]},
    {t:'The corticotroph releases ACTH', d:'CRH binds CRH receptor 1; cAMP triggers release of ACTH, which is cut from the larger precursor POMC (also the source of MSH, so high ACTH darkens the skin).', set:{acth:true}, cam:[700, 230, 1.6], focus:[690, 250, 80]},
    {t:'ACTH goes to the adrenals', d:'ACTH leaves in the general circulation and drives cortisol production in the adrenal cortex within minutes.', set:{sys:true}, cam:[800, 330, 1.3]},
    {t:'Cortisol comes back: negative feedback', d:'Cortisol acts on the corticotroph and the hypothalamus to cut ACTH and CRH. This is why steroid treatment suppresses the axis, and why dexamethasone suppression tests work.', set:{fb:true}, cam:[600, 260, 1]},
    {t:'Posterior lobe: ADH travels down the axon', d:'Magnocellular neurons make ADH (and oxytocin) in the cell body, ship it down the axon in granules bound to neurophysin, store it in the posterior lobe and release it directly into the blood when they fire.', set:{adh:true}, cam:[360, 480, 1.3], focus:[400, 470, 110]},
  ],
  drugs:{
    dex:{n:'Dexamethasone', mark:'block', badge:'Dexamethasone suppression', at:[300, 140], cam:[520, 260, 1], set:{crh:true, portal:true, acth:true, sys:true, fb:true},
      d:'A potent steroid acts like strong cortisol feedback: CRH and ACTH fall, and in a healthy person cortisol drops overnight (1 mg test, under 1.8 microgram/dL). In Cushing syndrome cortisol fails to suppress.'},
    cushing:{n:'Cushing disease', mark:'harm', badge:'ACTH adenoma', at:[730, 170], cam:[600, 260, 1], set:{crh:true, portal:true, acth:true, sys:true, fb:true},
      d:'A corticotroph adenoma ignores normal feedback: ACTH and cortisol stay high (with partial suppression by high-dose dexamethasone). Treated by transsphenoidal surgery.'},
    stalk:{n:'Stalk damage', mark:'harm', badge:'Stalk cut', at:[440, 300], cam:[450, 312, 1], set:{crh:true, portal:true, acth:true, sys:true, adh:true},
      d:'Trauma, surgery or a mass that cuts the stalk stops releasing hormones reaching the anterior lobe: ACTH, TSH, GH and gonadotropins fall. Prolactin RISES because dopamine (its brake) no longer arrives. ADH release fails: diabetes insipidus (classically triphasic after surgery).'},
    apoplexy:{n:'Pituitary apoplexy / Sheehan', mark:'harm', badge:'Infarcted pituitary', at:[730, 170], cam:[600, 260, 1], set:{crh:true, portal:true, acth:true, sys:true},
      d:'Bleeding into an adenoma (sudden headache, visual loss, eye movement palsies) or infarction after postpartum haemorrhage (Sheehan: no lactation, amenorrhoea). Loss of ACTH means cortisol deficiency: give hydrocortisone urgently.'},
  },
  facts:['Anterior lobe hormones: GH, prolactin, ACTH, TSH, FSH, LH. Posterior lobe: ADH and oxytocin (made in the hypothalamus).', 'Prolactin is the only anterior hormone mainly under inhibition (dopamine), so stalk compression raises it.', 'When the pituitary fails, hormones usually go in the order GH, LH and FSH, TSH, then ACTH.', 'The anterior pituitary has no direct arterial supply for most of its cells: the portal system is it, which makes it vulnerable to shock and postpartum haemorrhage.'],
};

// ---------------- which scene for a gland, hormone, case and treatment ----------------
export const SCENE_GROUPS = ['Glucose', 'Thyroid', 'Adrenal', 'Water', 'Calcium', 'Pituitary'];
export const GLAND_SCENES = {pancreas:['beta', 'alpha', 'insact', 'dka'], thyroid:['thyfol', 't3act'], adrenal:['adrcort', 'cortact', 'aldo', 'chrom'], parathyroid:['pth'], pituitary:['pit', 'adh'], hypothal:['pit', 'adh'], kidney:['aldo', 'adh'], liver:['alpha', 'dka'], bone:['pth'], heart:['t3act'], fat:['insact', 'dka']};
export const HORMONE_SCENES = {ins:'insact', cpep:'beta', gcg:'alpha', t4:'thyfol', t3:'t3act', tsh:'thyfol', cort:'cortact', acth:'adrcort', crh:'pit', aldo:'aldo', adh:'adh', epi:'chrom', ne:'chrom', pth:'pth', calc:'pth', calcitriol:'pth', glp1:'beta', amylin:'beta', ss:'beta'};
export function sceneForCase(c) {
  const s = (c.id + ' ' + c.n + ' ' + (c.axis || []).join(' ')).toLowerCase();
  if (/dka|ketoac|euglyc/.test(s)) return 'dka';
  if (/hypogly|insulinoma|sulfonyl|hypo-?gly/.test(s)) return /sulfonyl|insulinoma/.test(s) ? 'beta' : 'alpha';
  if (/hhs|hyperosm|diabet|glu/.test(s)) return 'insact';
  if (/storm|graves|toxic|thyrotox|hyperthy/.test(s)) return 'thyfol';
  if (/myx|hypothy|hashi|sick|thyroid|hpt/.test(s)) return /myx|sick/.test(s) ? 't3act' : 'thyfol';
  if (/pheo|paragang|catechol/.test(s)) return 'chrom';
  if (/conn|aldost|raas|renin/.test(s)) return 'aldo';
  if (/cah|cushing|adrenal|addison|crisis|hpa/.test(s)) return /crisis|addison|shock/.test(s) ? 'cortact' : 'adrcort';
  if (/siadh|insipidus|water|sodium|natr/.test(s)) return 'adh';
  if (/para|calc|ca\b|tetany|hypocal|hypercal/.test(s)) return 'pth';
  if (/apoplexy|sheehan|pituit|prolact|acromeg|stalk|prl|gh\b/.test(s)) return 'pit';
  return null;
}
// treatment key -> [scene, drug]; insulin and fluids in a DKA case go to the DKA scene
export function txCell(k, caseId = '') {
  const dka = /dka|ketoac|euglyc|hhs/.test(caseId);
  const M = {ins_fixed:['insact', 'ins'], ins_low:['insact', 'ins'], ins_bolus:['insact', 'ins'], basal_ins:['insact', 'ins'], basal_overlap:['insact', 'ins'], ins_preg:['insact', 'ins'],
    kcl:['insact', 'kcl'], kcl_first:['insact', 'kcl'], bicarb:['dka', 'bicarb'], sglt2:['dka', 'sglt2'], stop_sglt2:['dka', 'sglt2'],
    d50:['alpha', 'dex'], oral_gluc:['alpha', 'dex'], dex_infusion:['alpha', 'dex'], dextrose_add:['alpha', 'dex'], glucagon:['alpha', 'gcg'], octreotide:['beta', 'oct'], su_rx:['beta', 'su'], glp1:['beta', 'glp1'],
    hydrocort100:['cortact', 'hc'], hydrocort_shock:['cortact', 'hc'], steroid_storm:['t3act', 'hc'], stress_dose:['cortact', 'hc'], pred:['cortact', 'hc'], dexameth:['cortact', 'dex'], stop_steroid:['cortact', 'stop'], fludro:['aldo', 'fludro'],
    ptu:['thyfol', 'ptu'], mmi:['thyfol', 'mmi'], iodine:['thyfol', 'iodine'], iodine_first:['thyfol', 'iodine_first'], rai:['thyfol', 'rai'], propranolol:['t3act', 'prop'], levo_iv:['t3act', 'levo'], levo_po:['thyfol', 'levo'],
    phentol:['chrom', 'alpha'], phenox:['chrom', 'alpha'], beta_first:['chrom', 'beta_first'], norepi:['chrom', 'norepi'], vaso:['adh', 'vaso'],
    calcium_glu:['pth', 'ca'], calcium_po:['pth', 'ca'], cinacalcet:['pth', 'cina'], zoledronic:['pth', 'bisph'], bisphos_po:['pth', 'bisph'], calcitonin:['pth', 'calcitonin'],
    tolvaptan:['adh', 'tolv'], ddavp:['adh', 'ddavp'], spiro:['aldo', 'spiro'], metyrapone:['adrcort', 'mety']};
  if (dka && /^ins_/.test(k)) return ['dka', 'ins'];
  if (dka && (k === 'kcl' || k === 'kcl_first')) return ['dka', 'kcl'];
  if (dka && ['ns_bolus', 'bal_cryst', 'fluid_maint'].includes(k)) return ['dka', 'fluids'];
  return M[k] || null;
}
