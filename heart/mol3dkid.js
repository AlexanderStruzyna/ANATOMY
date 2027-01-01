// Kidney 🧬 3D molecule scenes built from real Protein Data Bank structures (see tools/mol3d/specs.py for the entries and
// the binding sites, each checked against the atoms). Engine: mol3dreal.js. Up = outside the cell.
import {realScene, ION, win, clamp} from './mol3dreal.js?v=1030';
const V3 = (T, a) => new T.Vector3(...a);
const LUMEN = (s) => ({t: 'Tubule fluid (becoming urine)', at: [-110, 62, 40], s});
const CELL = (s) => ({t: 'Inside the tubule cell', at: [-110, -62, 40], s});

// one substrate's trip: from the water above, into its site, hold, then out below (u is the loop phase 0..1)
function trip(T, site, u, inA, inB, outA, outB, side = [20, 0, 30]) {
  const V = (x, y, z) => new T.Vector3(x, y, z), s = site;
  const from = [V(s.x + side[0] * 2.4, 85, s.z + side[2] * 2.2), V(s.x + side[0] * .6, 30, s.z + side[2] * .5), s.clone()];
  const to = [s.clone(), V(s.x + side[0] * .3, -30, s.z + side[2] * .3), V(s.x - side[0] * 1.6, -88, s.z + side[2] * 1.8)];
  const along = (pts, k) => { const n = pts.length - 1, f = clamp(k) * n, i = Math.min(n - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
  if (u < inA) return null;
  if (u < inB) return along(from, win(u, inA, inB));
  if (u < outA) return s.clone();
  if (u < outB) return along(to, win(u, outA, outB));
  return null;
}
const over = (c, o, dy) => o.visible ? o.position.clone().add(c.V(0, dy, 0)) : null;   // label just above an object, hidden with it
const place = (o, p) => { o.visible = !!p; if (p) o.position.copy(p); };

// ------------------------------------------------------------------------------------------------ SGLT2
const SGLT2 = realScene({id: 'sglt2', title: 'SGLT2: how the kidney takes back glucose, and how gliflozins block it (real structure)', file: 'sglt2', v: 250,
  about: {what: "Sodium-glucose cotransporter 2: one chain that crosses the membrane 14 times, with a small helper protein (MAP17). It has one pocket for a sodium ion and one for a glucose molecule, side by side.", where: "The brush border (urine side) of the first part of the proximal tubule. Its lower-capacity cousin SGLT1 sits further down the same tubule and in the gut.", why: "About 180 g of glucose is filtered every day. Without SGLT2 most of it would be lost in the urine, with water following it.", how: "Secondary active transport, 1 Na⁺ with 1 glucose. The Na⁺/K⁺ pump on the blood side keeps cell sodium low; sodium flowing in down that gradient carries glucose in against its own gradient. Glucose then leaves to the blood through GLUT2.", wrong: "Glucose spills into urine once blood glucose passes about 180 mg/dL (the transporters are saturated). In diabetes the kidney makes more SGLT2, which raises that threshold and worsens hyperglycemia. Inherited loss of SGLT2 (familial renal glucosuria) is harmless, which is what made it a safe drug target.", drugs: "Empagliflozin, dapagliflozin, canagliflozin, ertugliflozin; sotagliflozin also blocks SGLT1."},
  scale: 'Real structure from the Protein Data Bank (7VSI: human SGLT2 with MAP17 and empagliflozin). Scale: Å (the membrane is about 40 Å thick). Slowed many thousand times.',
  cam: {pos: [120, 10, 175], at: [0, 0, 0]}, rainbow: ['A'],
  env: [{col: ION.Na, r: 1.5, n: 70, y: [32, 110]}, {col: ION.Na, r: 1.5, n: 10, y: [-110, -36]}],
  cell: {segment: 'pct', brush: true, mito: 22, lumen: 'Tubule fluid (filtrate)', segNote: 'SGLT2 here', outCol: 0x7fe0ff, markers: [{side: 'apical', col: 0x47d3c2, n: 46, name: 'SGLT2'}, {side: 'baso', col: 0xffd166, n: 34, name: 'Na⁺/K⁺ pump'}, {side: 'baso', col: 0xff7fb0, n: 18, name: 'GLUT2', at: [34, 49]}],
    flows: [{col: ION.Na, route: 'trans', n: 12, block: true, name: 'Na⁺'}, {col: 0x7fe0ff, r: 3.2, route: 'trans', n: 9, block: true, name: 'Glucose', speed: .05}, {col: ION.K, route: 'pumpK', n: 7, name: 'K⁺'}]},
  labels: [{t: 'SGLT2', a: 'SGLT2', s: [0]}, {t: 'MAP17 (partner protein)', a: 'MAP17', s: [0, 1]}, LUMEN([0, 2, 3]), CELL([0, 2, 3]), {t: 'Lipid bilayer', at: [-90, 22, 60], s: [0]},
    {t: 'Na⁺', at: (c, S) => over(c, S.na, 3), s: [2]}, {t: 'Glucose', at: (c, S) => over(c, S.glc, 4), s: [2, 3]},
    {t: 'Empagliflozin', at: (c, S) => over(c, S.drug, 7), s: [3, 7]}],
  keyres: {Asn75: {t: 'Asn75', s: [1, 2, 3]}, His80: {t: 'His80', s: [1, 3]}, Glu99: {t: 'Glu99', s: [1, 2, 3]}, Ser287: {s: [1]}, Trp291: {t: 'Trp291', s: [1, 3]}, Lys321: {t: 'Lys321', s: [1, 2]}, Gln457: {t: 'Gln457', s: [1, 2, 3]}},
  steps: [
    {atoms: true, t: 'Meet SGLT2', spin: true, loop: 0, d: 'Every day the kidneys filter about <b>180 g of glucose</b> and normally take all of it back. About 90% is reclaimed in the first part of the proximal tubule by <b>SGLT2</b> (teal), built here from its real structure. It sits in the brush border facing the tubule fluid, with a small partner, <b>MAP17</b> (purple), that it needs to work in the kidney.', dur: 18},
    {t: 'Inside SGLT2: the parts', xr: true, loop: 0, cam: {pos: [80, 15, 120], at: [-2, 4, 0]}, cap: x => x ? 'See-through view: the ribbon is the protein chain, each <b>membrane helix</b> in its own color. Glowing atoms are the amino acids that grip glucose.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'The chain crosses the membrane 14 times. Deep in the middle is a <b>glucose pocket</b> lined by <b>Asn75, His80, Glu99, Lys321 and Gln457</b>, which hydrogen-bond each OH group of the sugar, and <b>Trp291</b>, which stacks against the ring. Next to it is the <b>Na⁺ site</b> (Na2), a cage of backbone oxygens from Ala73, Ile76 and Ala389 plus Ser392 and Ser393.', dur: 22},
    {t: 'One Na⁺ pulls one glucose in', loop: 18, cam: {pos: [95, 20, 130], at: [-4, 2, 0]},
      cyc: [['Open to the fluid', 0, .18], ['Na⁺ bound', .18, .36], ['Glucose bound', .36, .5], ['Open to the cell', .5, .85], ['Reset', .85, 1]],
      ph: [[0, .18, '① A <b>Na⁺</b> from the tubule fluid binds its site first; that opens the sugar pocket.'], [.18, .36, '② <b>Glucose</b> enters from the fluid and binds the pocket next to it.'], [.36, .5, '③ The outer gate closes over both (occluded).'],
        [.5, .7, '④ The protein rocks to open toward the cell, and <b>Na⁺ leaves first</b>, down its gradient.'], [.7, .85, '⑤ <b>Glucose is released into the cell</b>. GLUT2 on the far side lets it out into the blood.'], [.85, 1, '⑥ The empty transporter rocks back to face the fluid.']],
      d: 'SGLT2 is a <b>secondary active</b> transporter: the Na⁺/K⁺ pump keeps sodium low inside the cell, and each Na⁺ rushing in drags one glucose with it, even against a steep glucose gradient (1 Na⁺ : 1 glucose; SGLT1 further down uses 2 Na⁺). This structure is the real outward-open shape; the rocking shape change is described, not drawn.', dur: 20},
    {t: 'Empagliflozin blocks the door', loop: 14, cam: {pos: [60, 55, 110], at: [0, 8, 0]}, hl: 'SGLT2',
      cap: 'Empagliflozin, atom by atom from the structure: its <b>glucose part</b> sits in the sugar pocket, its <b>tail</b> fills the outer vestibule like a cork.',
      d: '<b>Gliflozins</b> (empagliflozin, dapagliflozin, canagliflozin) are glucose with a greasy tail. The glucose half binds the same pocket as glucose (Asn75, Glu99, Lys321, Gln457), and the tail plugs the outer vestibule, locking SGLT2 open to the outside so nothing can get through. Glucose stays in the urine.', dur: 16},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Each dot on the membrane is one transporter. Follow the orange Na⁺ and blue glucose through the cell.', d: 'Now the same protein is one glowing dot. Thousands of <b>SGLT2</b> copies (teal) stud the <b>brush border</b> of a proximal tubule cell. Na⁺ (orange) and glucose (light blue) enter together at the top. At the bottom the <b>Na⁺/K⁺ pump</b> (gold) throws the sodium out to the blood and brings K⁺ in, and <b>GLUT2</b> (pink) lets glucose follow. The many <b>mitochondria</b> make the ATP that pays for it all.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The cell with a gliflozin on board', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Blocked: glucose and Na⁺ stay in the tubule.', d: 'With SGLT2 blocked, glucose and its sodium <b>stay in the tubule fluid</b> and flow on. Water follows them (osmotic diuresis). The pump keeps running but has less sodium to handle.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'One of about a million nephrons per kidney. Blood is filtered at the <b>glomerulus</b>; the lit <b>proximal tubule</b> takes back all the glucose (SGLT2 early, SGLT1 late), about two thirds of the salt and water, and the bicarbonate. On a gliflozin the extra sodium travels on to the <b>macula densa</b>, which tightens the arteriole feeding the glomerulus: the kidney-protecting effect.', dur: 18},
    {xr: true, t: 'At the bedside: gliflozins', spin: true, loop: 0, cam: {pos: [22, 92, 70], at: [0, 6, 0]}, cap: 'Looking down the entrance from the tubule side: <b>empagliflozin</b> (gold) fills the glucose pocket and the vestibule above it.', d: 'Blocking SGLT2 drops the renal glucose threshold from about 180 mg/dL to much lower, so about <b>60 to 80 g of glucose</b> a day leaves in the urine, with sodium and water.',
      cl: 'Gliflozins lower glucose, weight and blood pressure, and cut <b>heart failure</b> admissions and <b>CKD</b> progression even without diabetes: more Na⁺ reaching the macula densa restores tubuloglomerular feedback and lowers glomerular pressure (an early small eGFR dip is expected). Watch for <b>euglycemic DKA</b> (glucose can be under 250 mg/dL; hold 3 days before surgery, 4 for ertugliflozin), genital yeast infections, volume depletion.'},
  ],
  setup(c) { const S = {na: c.ion(2.2, ION.Na), glc: c.stick(c.lig('glc'), 1.3, {carbon: 0x7fe0ff}), drug: c.stick(c.lig('empa'), 1.3, {carbon: 0xffd166}), site: c.site('na2')};
    S.g0 = S.glc.position.clone(); S.d0 = S.drug.position.clone(); S.glc2 = c.stick(c.lig('glc'), 1.3, {carbon: 0x7fe0ff}); return S; },
  tick(c, S, {u, step, tt, t}) {
    const T = c.T, show = step === 2;
    place(S.na, show ? trip(T, S.site, u, 0, .16, .52, .68, [14, 0, 22]) : null);
    const g = show ? trip(T, S.g0, u, .16, .34, .7, .84, [-12, 0, 26]) : null; place(S.glc, g); if (g) S.glc.rotation.set(Math.sin(t) * (u < .34 || u > .7 ? 1 : 0), u * 4 * (u < .34 || u > .7 ? 1 : 0), 0);
    S.drug.visible = step === 3 || step === 7; if (S.drug.visible) { const k = step === 7 ? 1 : win(tt, .5, 5); S.drug.position.copy(S.d0.clone().add(c.V(16, 70, 30).multiplyScalar(1 - k))); S.drug.rotation.set((1 - k) * 2.5, (1 - k) * 3, 0); }
    // on the drug step a glucose bumps at the blocked entrance
    S.glc2.visible = step === 3 && tt > 5; if (S.glc2.visible) { const b = Math.abs(Math.sin((tt - 5) * 1.3)); S.glc2.position.copy(S.g0.clone().add(c.V(-14, 34 + b * 18, 20))); S.glc2.rotation.set(tt, tt * .7, 0); }
  }});

// ------------------------------------------------------------------------------------------------ NKCC (loop diuretics)
const NKCC = realScene({id: 'nkcc', title: 'Loop diuretics: furosemide and bumetanide block the Na-K-2Cl cotransporter (real structure)', file: 'nkcc', v: 250,
  about: {what: "The Na-K-2Cl cotransporter. The kidney form is NKCC2; the structure shown is its close relative NKCC1, which has the same fold and the same drug pocket. Two copies work as a pair.", where: "The urine side of the thick ascending limb of the loop of Henle, and the macula densa cells that sense tubule salt.", why: "It takes back about 25% of filtered sodium without water. That makes the medulla salty (needed to concentrate urine) and dilutes the tubule fluid.", how: "One Na⁺, one K⁺ and two Cl⁻ bind from the tubule fluid and cross together, powered by the low cell sodium the Na⁺/K⁺ pump maintains. K⁺ leaks back through ROMK, making the lumen positive, which pushes Ca²⁺ and Mg²⁺ between the cells.", wrong: "Bartter syndrome is inherited loss of NKCC2 (type 1), ROMK (type 2) or the chloride channel ClC-Kb (type 3): it looks like lifelong loop diuretic use, with low K⁺, alkalosis and high urine calcium.", drugs: "Furosemide, bumetanide, torsemide; ethacrynic acid is the one without a sulfonamide group."},
  scale: 'Real structure from the Protein Data Bank (7S1X: human NKCC1 with bumetanide, K⁺ and Cl⁻). Scale: Å. Slowed many thousand times.',
  cam: {pos: [-185, 0, 175], at: [0, -20, 0]}, rainbow: ['A'],
  env: [{col: ION.Na, r: 1.5, n: 50, y: [32, 110]}, {col: ION.Cl, r: 1.8, n: 60, y: [32, 110]}, {col: ION.K, r: 1.8, n: 50, y: [-120, -36]}],
  cell: {segment: 'tal', mito: 24, lumen: 'Lumen of the thick ascending limb', segNote: 'loop diuretics act here', markers: [{side: 'apical', col: 0x4f9be0, n: 44, name: 'NKCC2'}, {side: 'apical', col: 0xb27aff, n: 16, name: 'ROMK'}, {side: 'baso', col: 0xffd166, n: 34, name: 'Na⁺/K⁺ pump'}, {side: 'baso', col: 0x46e05a, n: 18, name: 'ClC-Kb', at: [34, 49]}],
    flows: [{col: ION.Na, route: 'trans', n: 11, block: true, name: 'Na⁺'}, {col: ION.Cl, r: 2.8, route: 'trans', n: 12, block: true, name: 'Cl⁻', speed: .055}, {col: ION.K, route: 'back', n: 8, name: 'K⁺', drugOff: true}, {col: 0xf2f2f2, route: 'para', n: 8, name: 'Ca²⁺, Mg²⁺', drugOff: true, speed: .05}]},
  labels: [{t: 'Transport core (12 membrane helices)', a: 'Transport core', s: [0]}, {t: 'Second copy (a dimer)', a: 'Transport core ', s: [0]}, {t: 'Regulatory domain (inside the cell)', a: 'Regulatory C-terminal domain', s: [0]},
    {t: 'Lumen of the thick ascending limb', at: [-120, 62, -60], s: [0, 2, 3]}, {t: 'Inside the tubule cell', at: [-120, -75, -60], s: [0, 2, 3]},
    {t: 'Na⁺', at: (c, S) => over(c, S.na, 3), s: [2]}, {t: 'K⁺', at: (c, S) => over(c, S.k, 3.5), s: [2, 3]}, {t: '2 Cl⁻', at: (c, S) => over(c, S.cl, 3.5), s: [2]},
    {t: 'Bumetanide', at: (c, S) => over(c, S.drug, 7), s: [3, 7]}],
  keyres: {Tyr383: {t: 'Tyr383 (K⁺)', s: [1]}, Thr499: {t: 'Thr499 (K⁺)', s: [1]}, Tyr686: {t: 'Tyr686 (Cl⁻)', s: [1]}, Ser613: {t: 'Ser613/614 (Na⁺)', s: [1]}, Arg307: {}, Ser614: {}},
  steps: [
    {atoms: true, t: 'Meet the Na-K-2Cl cotransporter', spin: true, loop: 0, d: 'In the <b>thick ascending limb</b> of the loop of Henle, <b>NKCC2</b> takes back about a quarter of all filtered sodium. Shown is its close relative <b>NKCC1</b> (real structure; same fold and the same drug pocket; NKCC1 is the copy in the inner ear and many other tissues). It is a <b>pair</b>: two transport cores in the membrane and a big regulatory domain hanging inside the cell.', dur: 18},
    {t: 'Inside: where the ions sit', xr: true, loop: 0, cam: {pos: [-90, 5, -125], at: [-22, -2, -22]}, cap: x => x ? 'See-through view: twelve rainbow <b>membrane helices</b> per core. Glowing atoms grip the ions.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'Each core has its own sites, side by side halfway through the membrane: <b>K⁺</b> held by Tyr383 and Thr499 (seen in the crystal), <b>Cl⁻</b> held by Tyr686 (also seen), and <b>Na⁺</b> in a cage of backbone oxygens and Ser613/Ser614 (found by measuring the structure). A second Cl⁻ site is not resolved in this structure.', dur: 22},
    {t: '1 Na⁺, 1 K⁺, 2 Cl⁻ in together', loop: 18, cam: {pos: [-100, 25, -140], at: [-22, -2, -22]},
      cyc: [['Open to the lumen', 0, .3], ['All 4 bound', .3, .48], ['Open to the cell', .48, .85], ['Reset', .85, 1]],
      ph: [[0, .3, '① <b>Na⁺, Cl⁻, K⁺ and a second Cl⁻</b> bind from the tubule fluid.'], [.3, .48, '② All four bound and balanced (2 + and 2 −), the transporter closes.'], [.48, .85, '③ It rocks open to the cell and lets them go, driven by the low Na⁺ inside.'], [.85, 1, '④ Empty, it turns back to the lumen.']],
      d: 'The charges cancel, so this transport is <b>electroneutral</b>. The real outward-open shape is shown; the rocking is described, not drawn. Next door, <b>ROMK</b> leaks the K⁺ back into the lumen, which makes the lumen positive and pushes <b>Ca²⁺ and Mg²⁺</b> back into the blood between the cells.', dur: 20},
    {t: 'Bumetanide jams the entrance', loop: 14, cam: {pos: [-75, 45, -105], at: [-22, 2, -22]}, hl: 'Transport core',
      cap: 'From the crystal: bumetanide\'s <b>carboxylate grips the K⁺</b> (2.7 Å) and its ring fills the outer vestibule, locking the transporter open to the lumen.',
      d: 'Loop diuretics (furosemide, bumetanide, torsemide) are secreted into the tubule by the proximal tubule, reach NKCC2 <b>from the lumen</b> and wedge into this outward-facing pocket above the ion sites. Nothing gets through: salt, K⁺, Ca²⁺ and Mg²⁺ stay in the urine, and the medulla can no longer concentrate urine.', dur: 16},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Na⁺ orange, Cl⁻ green, K⁺ purple (recycling to the lumen), Ca²⁺ and Mg²⁺ white (between the cells).', d: 'A cell of the <b>thick ascending limb</b>. <b>NKCC2</b> (blue dots) brings Na⁺, K⁺ and 2 Cl⁻ in at the top. The <b>Na⁺/K⁺ pump</b> (gold) sends sodium to the blood, chloride leaves through <b>ClC-Kb</b> (green), and <b>ROMK</b> (purple) leaks K⁺ back into the lumen. That makes the lumen positive, which drives <b>Ca²⁺ and Mg²⁺</b> (white) between the cells through the tight junctions. No water follows: this segment is watertight.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The cell on a loop diuretic', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Blocked: salt stays in the lumen and Ca²⁺/Mg²⁺ stop crossing.', d: 'NKCC2 blocked: salt stays in the tubule. Without K⁺ recycling the lumen loses its positive charge, so <b>calcium and magnesium are no longer pulled through</b> and are lost too. The medulla stops getting salty, so the kidney can no longer concentrate urine.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'The lit <b>thick ascending limb</b> pumps salt, without water, into the medulla. That salt is what later pulls water out of the collecting duct. Block it and up to a quarter of the filtered sodium reaches the distal nephron, where more K⁺ and H⁺ are then secreted: hypokalemia and alkalosis.', dur: 18},
    {xr: true, t: 'At the bedside: loop diuretics', spin: true, loop: 0, cam: {pos: [-48, 88, -68], at: [-22, 2, -22]}, cap: 'Looking down from the lumen: <b>bumetanide</b> (gold) wedged above the K⁺ (purple) in each core.', d: 'The strongest diuretics: they block the segment that reabsorbs about 25% of filtered sodium.',
      cl: 'Dose equivalence about <b>bumetanide 1 mg = furosemide 40 mg IV (80 mg oral) = torsemide 20 mg</b>. Side effects follow the biology: <b>hypokalemia</b>, <b>hypomagnesemia</b>, contraction <b>metabolic alkalosis</b>, more urinary calcium, hyperuricemia, and <b>ototoxicity</b> (NKCC1 in the inner ear, high doses or fast IV pushes). Need enough GFR to be secreted; in resistance add a thiazide (sequential nephron blockade).'},
  ],
  setup(c) { const S = {na: c.ion(2.2, ION.Na), k: c.ion(2.7, ION.K), cl: c.ion(3.0, ION.Cl), cl2: c.ion(3.0, ION.Cl), drug: c.stick(c.lig('bum'), 1.3, {carbon: 0xffd166}), drug2: c.stick(c.lig('bum2'), 1.3, {carbon: 0xffd166})};
    S.sNa = c.site('na'); S.sK = c.site('k'); S.sCl = c.site('cl'); S.sCl2 = S.sCl.clone().add(c.V(3.5, -4, 2)); S.d0 = S.drug.position.clone(); S.d20 = S.drug2.position.clone(); return S; },
  tick(c, S, {u, step, tt}) {
    const T = c.T, show = step === 2;
    place(S.na, show ? trip(T, S.sNa, u, 0, .1, .5, .66, [-14, 0, -20]) : null);
    place(S.cl, show ? trip(T, S.sCl, u, .06, .17, .52, .7, [10, 0, -24]) : null);
    place(S.k, show ? trip(T, S.sK, u, .12, .23, .56, .74, [-20, 0, 6]) : step === 3 || step === 7 ? S.sK : null);
    place(S.cl2, show ? trip(T, S.sCl2, u, .18, .3, .6, .8, [16, 0, 10]) : null);
    for (const [d, d0, off] of [[S.drug, S.d0, [-10, 70, -30]], [S.drug2, S.d20, [10, 70, 30]]]) { d.visible = step === 3 || step === 7; if (d.visible) { const k = step === 7 ? 1 : win(tt, .5, 5); d.position.copy(d0.clone().add(c.V(...off).multiplyScalar(1 - k))); d.rotation.set((1 - k) * 2.5, (1 - k) * 3, 0); } }
  }});

// ------------------------------------------------------------------------------------------------ NCC (thiazides)
const NCC = realScene({id: 'ncc', title: 'Thiazides block the Na-Cl cotransporter (NCC) in the distal tubule (real structure)', file: 'ncc', v: 250,
  about: {what: "The thiazide-sensitive Na-Cl cotransporter, a cousin of NKCC2 that carries no potassium. Two copies work as a pair.", where: "The urine side of the distal convoluted tubule, just past the macula densa.", why: "It fine-tunes the last 5 to 10% of filtered sodium, keeps diluting the urine, and through cell sodium it sets how much calcium is reabsorbed here.", how: "One Na⁺ and one Cl⁻ cross together, powered by low cell sodium. The kinases WNK and SPAK switch NCC on when potassium is low or angiotensin II is high.", wrong: "Gitelman syndrome is inherited loss of NCC (like lifelong thiazide use: low K⁺, low Mg²⁺, low urine calcium). Gordon syndrome is overactive NCC from WNK1, WNK4, KLHL3 or CUL3 mutations: hypertension with high K⁺.", drugs: "Hydrochlorothiazide, chlorthalidone, indapamide, metolazone."},
  scale: 'Real structure from the Protein Data Bank (8FHN: human NCC with polythiazide). Scale: Å. Slowed many thousand times.',
  cam: {pos: [-60, 15, -230], at: [-6, -12, -20]}, rainbow: ['A'],
  env: [{col: ION.Na, r: 1.5, n: 50, y: [32, 110]}, {col: ION.Cl, r: 1.8, n: 50, y: [32, 110]}],
  cell: {segment: 'dct', mito: 22, lumen: 'Lumen of the distal convoluted tubule', segNote: 'thiazides act here', markers: [{side: 'apical', col: 0x5fd08a, n: 44, name: 'NCC'}, {side: 'apical', col: 0xf2f2f2, n: 12, name: 'TRPV5 (Ca²⁺)'}, {side: 'baso', col: 0xffd166, n: 34, name: 'Na⁺/K⁺ pump'}, {side: 'baso', col: 0x9ad0e8, n: 14, name: 'Na⁺/Ca²⁺ exchanger', at: [30, 49]}],
    flows: [{col: ION.Na, route: 'trans', n: 11, block: true, name: 'Na⁺'}, {col: ION.Cl, r: 2.8, route: 'trans', n: 11, block: true, name: 'Cl⁻', speed: .055}, {col: 0xf2f2f2, route: 'trans', n: 6, name: 'Ca²⁺', speed: .045}]},
  labels: [{t: 'Transport core (12 membrane helices)', a: 'Transport core', s: [0]}, {t: 'Second copy (a dimer)', a: 'Transport core ', s: [0]}, {t: 'Regulatory domain (inside the cell)', a: 'Regulatory C-terminal domain', s: [0]},
    {t: 'Lumen of the distal convoluted tubule', at: [-120, 62, -60], s: [0, 2, 3]}, {t: 'Inside the tubule cell', at: [-120, -75, -60], s: [0, 2, 3]},
    {t: 'Na⁺', at: (c, S) => over(c, S.na, 3), s: [2]}, {t: 'Cl⁻', at: (c, S) => over(c, S.cl, 3.5), s: [2]}, {t: 'Polythiazide', at: (c, S) => over(c, S.drug, 7), s: [3, 7]}],
  keyres: {Asn149: {t: 'Asn149', s: [1, 3]}, His234: {t: 'His234', s: [1, 3]}, Asn227: {t: 'Asn227', s: [3]}, Asn359: {t: 'Asn359', s: [1, 3]}, Ser467: {t: 'Ser467 (Na⁺)', s: [1]}},
  steps: [
    {atoms: true, t: 'Meet NCC', spin: true, loop: 0, d: 'In the <b>distal convoluted tubule</b>, <b>NCC</b> (the thiazide-sensitive Na-Cl cotransporter) takes back about 5 to 10% of filtered sodium with chloride. This is its real structure: a <b>pair</b> of transport cores in the apical membrane, with regulatory domains inside the cell that kinases (WNK and SPAK) switch on.', dur: 18},
    {t: 'Inside NCC', xr: true, loop: 0, cam: {pos: [-40, 5, -140], at: [-6, -2, -24]}, cap: x => x ? 'See-through view: rainbow <b>membrane helices</b> of one core. Glowing atoms line the ion path and the drug pocket.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'NCC is a cousin of the loop-diuretic target NKCC, but it carries no K⁺: just <b>one Na⁺ and one Cl⁻</b>. The Na⁺ cage (Ser467 and backbone oxygens) and the Cl⁻ site are mapped here from its relative. The pocket lined by <b>Asn149, Asn227, His234 and Asn359</b> is where thiazides bind.', dur: 22},
    {t: 'Na⁺ and Cl⁻ in together', loop: 16, cam: {pos: [-50, 25, -150], at: [-6, -2, -24]},
      cyc: [['Open to the lumen', 0, .28], ['Both bound', .28, .46], ['Open to the cell', .46, .85], ['Reset', .85, 1]],
      ph: [[0, .28, '① <b>Na⁺</b> and <b>Cl⁻</b> bind from the tubule fluid.'], [.28, .46, '② The outer gate closes.'], [.46, .85, '③ The core rocks open to the cell and both are released.'], [.85, 1, '④ Empty, it resets to face the lumen.']],
      d: 'Electroneutral, driven by the low Na⁺ inside the cell. The real outward-open shape is shown; the rocking is described, not drawn.', dur: 18},
    {t: 'A thiazide plugs the pocket', loop: 14, cam: {pos: [-30, 50, -110], at: [-6, 0, -22]}, hl: 'Transport core',
      cap: 'Polythiazide, atom by atom from the structure, sits in the <b>outward-facing pocket</b> where the ions pass, locking NCC open to the lumen.',
      d: 'Thiazides reach NCC from the lumen (secreted in the proximal tubule) and lodge in the ion pathway, so NCC is stuck facing out and carries nothing. Hydrochlorothiazide, chlorthalidone and indapamide use the same pocket.', dur: 16},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Na⁺ orange and Cl⁻ green cross together; Ca²⁺ (white) has its own route.', d: 'A <b>distal convoluted tubule</b> cell. <b>NCC</b> (green dots) brings Na⁺ and Cl⁻ in; the <b>Na⁺/K⁺ pump</b> (gold) and a chloride channel pass them to the blood. This is also where calcium is fine-tuned: it enters through <b>TRPV5</b> (white) and leaves on the blood side by the Na⁺/Ca²⁺ exchanger, under PTH control.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The cell on a thiazide', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Blocked: Na⁺ and Cl⁻ stay in the lumen; calcium keeps crossing.', d: 'NCC blocked: Na⁺ and Cl⁻ stay in the tubule. Cell sodium falls, so the Na⁺/Ca²⁺ exchanger on the blood side works harder and <b>more calcium is reabsorbed</b>: the opposite of a loop diuretic.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'The lit <b>distal convoluted tubule</b> handles 5 to 10% of filtered sodium, so thiazides are milder than loop diuretics. Because this segment is watertight and dilutes the urine, blocking it also impairs getting rid of free water: the reason for <b>thiazide hyponatremia</b>.', dur: 18},
    {xr: true, t: 'At the bedside: thiazides', spin: true, loop: 0, cam: {pos: [-22, 90, -72], at: [-6, 0, -22]}, cap: 'Looking down from the lumen: a <b>thiazide</b> (gold) sits in the ion pathway of each core.', d: 'A modest diuretic but a strong blood pressure drug, and the classic cause of drug-induced hyponatremia.',
      cl: 'Effects follow the DCT: <b>hyponatremia</b> (often older women), <b>hypokalemia</b>, metabolic alkalosis, <b>less urinary calcium</b> (used for calcium stones; can unmask hypercalcemia), hyperuricemia and gout, higher glucose. <b>Gitelman syndrome</b> is a genetic loss of NCC (low K⁺, low Mg²⁺, low urine calcium); <b>familial hyperkalemic hypertension</b> (Gordon) is NCC overactivity and responds to thiazides. Added to a loop diuretic in diuretic resistance.'},
  ],
  setup(c) { const S = {na: c.ion(2.2, ION.Na), cl: c.ion(3.0, ION.Cl), drug: c.stick(c.lig('thz'), 1.3, {carbon: 0xffd166}), drug2: c.stick(c.lig('thz2'), 1.3, {carbon: 0xffd166})};
    S.sNa = c.site('na'); S.sCl = c.site('cl'); S.d0 = S.drug.position.clone(); S.d20 = S.drug2.position.clone(); return S; },
  tick(c, S, {u, step, tt}) {
    const T = c.T, show = step === 2;
    place(S.na, show ? trip(T, S.sNa, u, 0, .14, .5, .68, [-14, 0, -20]) : null);
    place(S.cl, show ? trip(T, S.sCl, u, .08, .26, .54, .74, [12, 0, -22]) : null);
    for (const [d, d0, off] of [[S.drug, S.d0, [-10, 70, -30]], [S.drug2, S.d20, [10, 70, 30]]]) { d.visible = step === 3 || step === 7; if (d.visible) { const k = step === 7 ? 1 : win(tt, .5, 5); d.position.copy(d0.clone().add(c.V(...off).multiplyScalar(1 - k))); d.rotation.set((1 - k) * 2.5, (1 - k) * 3, 0); } }
  }});

// ------------------------------------------------------------------------------------------------ ENaC
const ENAC = realScene({id: 'enac', title: 'ENaC, the epithelial sodium channel: aldosterone, amiloride and potassium (real structure)', file: 'enac', v: 250,
  about: {what: "The epithelial sodium channel: three different subunits (α, β, γ) around one narrow pore, with a large part sticking out into the tubule fluid.", where: "The urine side of principal cells in the late distal tubule, connecting tubule and collecting duct. Also in the colon, sweat ducts and airways.", why: "It is the last place the body adjusts sodium (2 to 3% of the filtered load), and its sodium entry is what drives potassium and acid secretion.", how: "Na⁺ simply flows in through the open pore, down its gradient. That leaves the lumen negative, which pulls K⁺ out through ROMK and H⁺ out of the neighboring intercalated cells. Aldosterone raises the number of open channels.", wrong: "Liddle syndrome: channels cannot be removed, so salt retention, hypertension and low K⁺. Pseudohypoaldosteronism type 1: channels do not work, so salt wasting and high K⁺.", drugs: "Amiloride and triamterene block the pore; trimethoprim and pentamidine do the same as a side effect. Spironolactone, eplerenone and finerenone block the aldosterone signal upstream."},
  scale: 'Real structure from the Protein Data Bank (6BQN: human ENaC α, β, γ). Scale: Å. A single channel passes hundreds of Na⁺ a second; slowed hugely.',
  cam: {pos: [150, 50, 200], at: [0, 25, 0]}, rainbow: [],
  env: [{col: ION.Na, r: 1.5, n: 70, y: [40, 140]}, {col: ION.K, r: 1.8, n: 50, y: [-110, -32]}],
  cell: {segment: 'cd', mito: 14, lumen: 'Lumen of the collecting duct', segNote: 'ENaC here', outCol: 0xffb23a, markers: [{side: 'apical', col: 0xe0925a, n: 36, name: 'ENaC'}, {side: 'apical', col: 0xb27aff, n: 16, name: 'ROMK'}, {side: 'baso', col: 0xffd166, n: 34, name: 'Na⁺/K⁺ pump'}],
    flows: [{col: ION.Na, route: 'trans', n: 12, block: true, name: 'Na⁺'}, {col: ION.K, route: 'secrete', n: 9, name: 'K⁺', drugOff: true, speed: .05}]},
  labels: [{t: 'α subunit', a: 'α subunit', s: [0, 1]}, {t: 'β subunit', a: 'β subunit', s: [0, 1]}, {t: 'γ subunit', a: 'γ subunit', s: [0, 1]}, {t: 'Lumen of the collecting duct', at: [-120, 75, 50], s: [0, 2]}, {t: 'Principal cell', at: [-120, -60, 50], s: [0, 2]},
    {t: 'Pore', at: (c, S) => S.pore, s: [1]}, {t: 'Amiloride', at: (c, S) => over(c, S.drug, 5), s: [3, 7]}, {t: 'Na⁺', at: (c, S) => over(c, S.ions[0], 3), s: [2]}],
  steps: [
    {atoms: true, t: 'Meet ENaC', spin: true, loop: 0, d: 'In the <b>collecting duct</b> (and the late distal tubule) the final adjustment of sodium happens through <b>ENaC</b>, a channel of three different subunits, <b>α, β and γ</b>, built here from its real structure. Most of it sits outside the cell: big extracellular domains (each shaped a bit like a clenched hand) that sense proteases and sodium. Each subunit crosses the membrane only twice.', dur: 18},
    {t: 'Inside: one pore down the middle', xr: true, loop: 0, cam: {pos: [110, 40, 140], at: [0, 20, 0]}, cap: x => x ? 'See-through view: the three chains as ribbons, α orange, β blue, γ green. The pore runs down the three-fold axis.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'The three subunits wrap around a single central pore. Sodium enters through side windows just above the membrane, then passes a narrow <b>selectivity filter</b> (a G/S-x-S stretch in each subunit) that lets Na⁺ and Li⁺ through but not K⁺.', dur: 20},
    {t: 'Na⁺ flows in, down its gradient', loop: 10, cam: {pos: [90, 20, 120], at: [0, 10, 0]},
      cap: 'A channel, not a pump: Na⁺ simply runs <b>downhill</b> into the cell, where the Na⁺/K⁺ pump keeps it low.',
      d: 'Each Na⁺ that enters leaves the lumen <b>more negative</b>. That voltage pushes <b>K⁺ out through ROMK</b> and H⁺ out of intercalated cells. This is why sodium delivery and aldosterone drive potassium secretion.', dur: 14},
    {t: 'Amiloride plugs the pore', loop: 10, cam: {pos: [60, 60, 90], at: [0, 12, 0]},
      cap: '<b>Amiloride</b> (drawn to scale; it is not part of this structure) plugs the outer mouth of the pore, just above the selectivity filter. Na⁺ backs up.',
      d: '<b>Amiloride and triamterene</b> block the pore from the lumen. So do <b>trimethoprim</b> and pentamidine, which is why they can raise potassium. Less Na⁺ in means a less negative lumen, so <b>K⁺ secretion falls</b>: a potassium-sparing diuretic.', dur: 14},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Na⁺ in (orange), K⁺ out to the urine (purple).', d: 'A <b>principal cell</b> of the collecting duct. Na⁺ runs in through <b>ENaC</b> (orange dots) and is pumped to the blood by the <b>Na⁺/K⁺ pump</b> (gold). The pump brings K⁺ in, and the negative lumen pulls that K⁺ out through <b>ROMK</b> (purple) into the urine. Aldosterone adds more ENaC and more pumps.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The cell on amiloride', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Blocked: Na⁺ stays in the lumen and K⁺ is no longer secreted.', d: 'ENaC plugged: Na⁺ stays in the lumen, the lumen is no longer negative, and <b>K⁺ secretion stops</b>. Spironolactone gets the same result more slowly by blocking the aldosterone signal that keeps ENaC in the membrane.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'The lit <b>collecting duct</b> is the last 2 to 3% of sodium, but it decides potassium balance. Anything that sends more sodium here (loop and thiazide diuretics) or more aldosterone raises K⁺ loss; blocking ENaC or aldosterone spares it.', dur: 18},
    {xr: true, t: 'At the bedside: aldosterone, amiloride, potassium', spin: true, loop: 0, cam: {pos: [45, 150, 60], at: [0, 20, 0]}, cap: 'Looking down the channel from the urine side: α, β and γ wrap around one pore, with <b>amiloride</b> (gold) plugging its mouth.', d: '<b>Aldosterone</b> acts here: through the mineralocorticoid receptor and SGK1 it stops Nedd4-2 from removing ENaC, so more channels stay in the membrane. Proteases (furin, plasmin) cut α and γ to open them fully.',
      cl: '<b>Liddle syndrome</b>: ENaC cannot be removed (lost PY motif), so hypertension, low K⁺, low renin and aldosterone; treat with amiloride. <b>Pseudohypoaldosteronism type 1</b>: loss of ENaC, salt wasting and high K⁺. Hyperkalemia risk with amiloride, triamterene, trimethoprim, spironolactone (blocks the aldosterone signal), especially with ACE inhibitors or CKD. Lithium enters through ENaC: amiloride treats lithium nephrogenic DI.'},
  ],
  setup(c) { const S = {ions: [0, 1, 2, 3, 4, 5].map(() => c.ion(2.2, ION.Na))};
    // amiloride drawn as a stick model (pyrazine ring with amino groups, a Cl and the acylguanidine), Å coordinates
    const A = [[0, 0, 0, 'C'], [1.39, 0, 0, 'N'], [2.08, 1.2, 0, 'C'], [1.39, 2.4, 0, 'C'], [0, 2.4, 0, 'N'], [-.69, 1.2, 0, 'C'], [-2.1, 1.2, 0, 'N'], [3.48, 1.2, 0, 'N'], [2.08, 3.6, 0, 'CL'], [-.69, -1.2, 0, 'C'], [-2.1, -1.2, 0, 'O'], [0, -2.4, 0, 'N'], [-.69, -3.6, 0, 'C'], [0, -4.8, 0, 'N'], [-2.1, -3.6, 0, 'N']];
    S.pore = c.site('pore'); S.top = c.site('top'); const d0 = S.pore.clone().lerp(S.top, .55);
    S.drug = c.stick(A.map(a => [a[0] + d0.x, a[1] + d0.y, a[2] + d0.z, a[3]]), 1.3, {carbon: 0xffd166}); S.d0 = S.drug.position.clone(); return S; },
  tick(c, S, {u, step, tt}) {
    const V = c.V;
    S.ions.forEach((g, i) => { if (step !== 2 && step !== 3) { g.visible = false; return; }
      const k = (u + i / S.ions.length) % 1, a = i * 2.1, px = S.pore.x, pz = S.pore.z, ty = S.top.y;
      // in through the side windows just above the membrane, down the pore, out into the cell
      const path = [V(px + Math.cos(a) * 75, ty + 45, pz + Math.sin(a) * 75), V(px + Math.cos(a) * 28, ty + 8, pz + Math.sin(a) * 28), V(px, ty + 2, pz), V(px, S.pore.y, pz), V(px, -22, pz), V(px + Math.cos(a) * 30, -75, pz + Math.sin(a) * 30)];
      if (step === 3) { const p = c.along(path.slice(0, 3), Math.min(k * 1.4, 1)).add(V(Math.sin(tt * 3 + i) * 1.2, 0, 0)); g.visible = true; g.position.copy(p); return; }
      g.visible = true; g.position.copy(c.along(path, k)); });
    S.drug.visible = step === 3 || step === 7; if (S.drug.visible) { const k = step === 7 ? 1 : win(tt, .5, 4.5); S.drug.position.copy(S.d0.clone().add(V(20, 60, 30).multiplyScalar(1 - k))); S.drug.rotation.set(Math.PI / 2 + (1 - k) * 2, (1 - k) * 3, 0); }
  }});

// ------------------------------------------------------------------------------------------------ AQP2
const AQP2 = realScene({id: 'aqp2', title: 'Aquaporin-2: water in single file, switched on by vasopressin (real structure)', file: 'aqp2', v: 250,
  about: {what: "A water channel. Four identical proteins sit together, and each one has its own pore just wide enough for one water molecule.", where: "Principal cells of the collecting duct. It waits in vesicles under the urine-side membrane and is inserted when vasopressin arrives.", why: "It is the switch that decides whether urine is dilute (about 50 mOsm/kg) or concentrated (up to about 1,200 mOsm/kg): the body's control of water balance and plasma sodium.", how: "Water passes in single file. Two asparagines (the NPA motifs) flip each water molecule in the middle of the pore and an arginine guards the entrance, so water passes but protons cannot. Vasopressin acts through the V2 receptor, cAMP and protein kinase A, which tags AQP2 at Ser256 and sends the vesicles to the membrane.", wrong: "Too little in the membrane: diabetes insipidus (no vasopressin, a V2 receptor or AQP2 mutation, lithium, high calcium, low potassium). Too much: SIADH with hyponatremia.", drugs: "None block the pore itself. Desmopressin raises AQP2 in the membrane; tolvaptan, conivaptan, lithium and demeclocycline lower it."},
  scale: 'Real structure from the Protein Data Bank (4NEF: human aquaporin-2). Scale: Å. Each pore passes about a billion water molecules a second; slowed hugely.',
  cam: {pos: [110, 40, 150], at: [0, 0, 0]}, rainbow: ['A'],
  cell: {segment: 'cd', mito: 12, vesicles: 16, vesCol: 0x4aa8e8, lumen: 'Lumen of the collecting duct (urine)', segNote: 'AQP2 here', outCol: 0x5ab8ff, markers: [{side: 'apical', col: 0x4aa8e8, n: 44, name: 'Aquaporin-2', drugHide: true}, {side: 'baso', col: 0x5cd8e8, n: 30, name: 'AQP3 and AQP4'}, {side: 'baso', col: 0xff5d8f, n: 10, name: 'V2 receptor', at: [34, 49]}],
    flows: [{col: ION.H2O, r: 2.2, route: 'trans', n: 22, block: true, name: 'Water', speed: .07}]},
  labels: [{t: 'Four aquaporin-2 proteins (a tetramer)', a: 'AQP2 1', s: [0]}, {t: 'Each one is its own water pore', a: 'AQP2 3', s: [0]}, LUMEN([0, 2]), CELL([0, 2]), {t: 'Water', at: (c, S) => over(c, S.w[0][0], 3), s: [2]}],
  keyres: {Asn68: {t: 'Asn68 (NPA)', s: [1, 3]}, Asn184: {t: 'Asn184 (NPA)', s: [1, 3]}, Phe48: {t: 'Phe48', s: [1]}, His172: {t: 'His172', s: [1]}, Cys181: {}, Arg187: {t: 'Arg187 (blocks H⁺)', s: [1, 3]}},
  steps: [
    {atoms: true, t: 'Meet aquaporin-2', spin: true, loop: 0, d: 'The last chance to save water is the <b>collecting duct</b>. Its principal cells put <b>aquaporin-2</b> into the membrane facing the urine only when <b>vasopressin</b> (ADH) says so. Four identical proteins sit together, and <b>each one is its own water channel</b>.', dur: 16},
    {t: 'Inside: the narrowest point', xr: true, loop: 0, cam: {pos: [55, 20, 80], at: [4, 2, 12]}, cap: x => x ? 'See-through view of one channel: rainbow helices, two half-helices meet in the middle at the <b>NPA</b> motifs.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'Two short loops dip into the membrane from opposite sides and meet in the middle, each with an <b>Asn-Pro-Ala (NPA)</b> motif (Asn68, Asn184). Near the outside is the narrowest point, the <b>ar/R filter</b> (Phe48, His172, Cys181, Arg187): only one water molecule wide (about 2.8 Å).', dur: 22},
    {t: 'Water in single file', loop: 8, xr: true, cam: {pos: [60, 10, 95], at: [4, 0, 12]},
      cap: 'Waters line up in single file. At the NPA motifs each one <b>flips</b>, so no chain of hydrogen bonds runs the whole way: <b>protons cannot hop through</b>.',
      d: 'Water moves by osmosis toward the salty medulla. The channel is so narrow that molecules pass one at a time, and the positive charges at the NPA region and Arg187 turn back H⁺: a water-only pore.', dur: 14},
    {t: 'Vasopressin puts it in the membrane', loop: 12, cam: {pos: [150, 10, 210], at: [0, -30, 0]},
      cap: 'A vesicle carrying AQP2 (from inside the cell) fuses with the membrane facing the urine.',
      d: 'Vasopressin binds the <b>V2 receptor</b> on the blood side of the cell. Gs makes <b>cAMP</b>, PKA tags the tail of AQP2 (Ser256, too floppy to see in the crystal) and vesicles full of AQP2 fuse with the apical membrane within minutes. Water then leaves the cell on the blood side through <b>AQP3 and AQP4</b>.', dur: 16},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Water (blue) crosses the cell from urine to blood.', d: 'A <b>principal cell</b> with vasopressin on board. <b>Aquaporin-2</b> (blue dots) now covers the membrane facing the urine, water streams in, and leaves on the blood side through <b>AQP3 and AQP4</b> (cyan), pulled by the salty medulla. The vesicles under the membrane are the AQP2 store.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The same cell without vasopressin', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'No AQP2 in the membrane: water stays in the urine.', d: 'No vasopressin (or a blocked V2 receptor, or lithium): AQP2 is pulled back into vesicles, the membrane is watertight and <b>water stays in the urine</b>. This is diabetes insipidus at the cell level.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'Only the lit <b>collecting duct</b> changes its water permeability. It runs down through the salty medulla, so with AQP2 in place urine can be concentrated to about 1,200 mOsm/kg; without it, dilute urine (as low as 50) runs straight through.', dur: 18},
    {xr: true, t: 'At the bedside: diabetes insipidus and SIADH', spin: true, loop: 0, cam: {pos: [12, 135, 40], at: [0, 0, 0]}, cap: 'Looking straight down from the urine side: <b>four separate water pores</b>, each with its own file of water molecules.', d: 'No AQP2 in the membrane means up to 10 to 20 L a day of dilute urine.',
      cl: '<b>Central DI</b>: no vasopressin; desmopressin works. <b>Nephrogenic DI</b>: the kidney cannot respond (V2 receptor mutations, X-linked, about 90%; AQP2 mutations; <b>lithium</b>, hypercalcemia, hypokalemia); desmopressin does not help, thiazides and amiloride (for lithium) do. <b>SIADH</b>: too much AQP2 insertion, so hyponatremia; tolvaptan blocks the V2 receptor.'},
  ],
  setup(c) { const S = {w: [], aq: c.part(0)};
    S.ves = new c.T.Mesh(new c.T.SphereGeometry(58, 48, 32), c.K.mat(0xf0dc9a, {op: .28, rough: .5, sheen: .4})); S.ves.material.depthWrite = false; c.grp.add(S.ves); S.ves.visible = false;
    for (const k of 'ABCD') { const s = c.site('pore' + k); S.w.push([0, 1, 2, 3, 4, 5, 6, 7].map(() => c.water()).map(g => (g.userData.p = s, g))); } return S; },
  tick(c, S, {u, step, t}) {
    // step 4: the vesicle rises from inside the cell and fuses
    const k = step === 3 ? win(u, .05, .7) : 1; S.aq.position.y = -110 * (1 - k); S.ves.visible = step === 3 && k < .98; S.ves.position.set(0, -110 * (1 - k) - 10, 0); S.ves.scale.setScalar(1 - .6 * win(k, .75, .98)); S.ves.material.opacity = .28 * (1 - win(k, .8, .98));
    S.w.forEach((ws, pi) => ws.forEach((g, i) => { if (step !== 2 && step !== 7) { g.visible = false; return; }
      const s = g.userData.p, k = (u + i / ws.length) % 1, y = 60 - k * 125; g.visible = true;
      // in the pore (|y| < 22) waters are in single file on the axis; outside they spread out
      const spread = Math.max(0, Math.abs(y) - 20) * .35, a = i * 2.4 + pi;
      g.position.set(s.x + Math.cos(a) * spread, y, s.z + Math.sin(a) * spread);
      const flip = y > s.y ? 0 : Math.PI; g.rotation.set(Math.abs(y - s.y) < 6 ? Math.PI / 2 : flip, t * .3 + i, 0); }));
  }});

// ------------------------------------------------------------------------------------------------ V2 receptor
const V2R = realScene({id: 'v2r', title: 'Vasopressin and its V2 receptor switch on Gs (real structure)', file: 'v2r', v: 250,
  about: {what: "The vasopressin V2 receptor: a G protein-coupled receptor with seven membrane helices, shown with vasopressin in its pocket and the Gs protein docked inside the cell.", where: "The blood side of principal cells in the collecting duct (and the thick ascending limb). Outside the kidney, on endothelium, where it releases von Willebrand factor.", why: "It is how the brain tells the kidney to keep water when plasma gets concentrated or blood volume falls.", how: "Vasopressin binds, the receptor opens its inner face, Gs swaps GDP for GTP and switches on adenylyl cyclase. cAMP and protein kinase A then move aquaporin-2 to the urine-side membrane.", wrong: "Loss-of-function mutations (X-linked) cause about 90% of inherited nephrogenic diabetes insipidus. Rare always-on mutations cause a SIADH look-alike with no measurable vasopressin.", drugs: "Agonists: vasopressin, desmopressin (V2-selective). Blockers: tolvaptan (oral), conivaptan (IV, also V1a)."},
  scale: 'Real structure from the Protein Data Bank (7DW9: human V2 receptor, arginine vasopressin, Gs). Scale: Å. Slowed hugely.',
  cam: {pos: [140, -20, 200], at: [0, -30, 10]}, rainbow: ['R'],
  env: [],
  cell: {segment: 'cd', mito: 12, vesicles: 16, vesCol: 0x4aa8e8, lumen: 'Lumen of the collecting duct (urine)', segNote: 'vasopressin acts here', outCol: 0x5ab8ff, markers: [{side: 'baso', col: 0xff5d8f, n: 22, name: 'V2 receptor'}, {side: 'apical', col: 0x4aa8e8, n: 44, name: 'Aquaporin-2', drugHide: true}, {side: 'baso', col: 0x5cd8e8, n: 24, name: 'AQP3 and AQP4', at: [34, 49]}],
    flows: [{col: 0xffe45a, r: 1.8, route: 'signal', n: 14, name: 'cAMP', drugOff: true, speed: .09}, {col: ION.H2O, r: 2.2, route: 'trans', n: 20, block: true, name: 'Water', speed: .07}]},
  labels: [{t: 'V2 receptor (7 helices)', a: 'V2 receptor', s: [0, 1]}, {t: 'Gαs', a: 'Gαs Ras domain', p: 1, s: [0, 2]}, {t: 'Gαs helical domain', a: 'Gαs helical domain', p: 1, s: [0]}, {t: 'Gβ', a: 'Gβ', p: 2, s: [0]}, {t: 'Gγ', a: 'Gγ', p: 2, s: [0]},
    {t: 'Blood side (interstitium)', at: [-110, 60, 40], s: [0, 2]}, {t: 'Inside the principal cell', at: [-110, -100, 40], s: [0, 2]}, {t: 'Vasopressin', at: (c, S) => over(c, S.avp, 7), s: [0, 1, 2, 6]}, {t: 'GTP', at: (c, S) => over(c, S.gtp, 4), s: [2]}],
  keyres: {Gln96: {t: 'Gln96', s: [1]}, Gln174: {t: 'Gln174', s: [1]}, Gln291: {t: 'Gln291', s: [1]}, Arg137: {t: 'Arg137 (DRH motif)', s: [1]}},
  steps: [
    {atoms: true, t: 'Meet the V2 receptor', spin: true, loop: 0, d: 'On the blood side of collecting duct cells sits the <b>vasopressin V2 receptor</b>, a G protein-coupled receptor with seven membrane helices. This real structure catches it switched on: <b>vasopressin</b> (pink, nine amino acids) in its pocket and the <b>Gs</b> protein (Gαs orange, Gβ green, Gγ yellow) docked underneath.', dur: 18},
    {t: 'Inside: the hormone pocket', xr: true, loop: 0, cam: {pos: [70, 20, 100], at: [0, 5, 0]}, cap: x => x ? 'See-through view: seven rainbow helices. Glowing atoms touch the hormone or relay the signal.' : 'Tap <b>🔬 See inside</b> to look through the surface.',
      d: 'Vasopressin sits in a deep pocket open to the outside, touching <b>Gln96, Gln174 and Gln291</b> among others. Its binding tilts the helices so the inner end of <b>helix 6 swings out</b>, opening a cleft where Gαs grabs on. <b>Arg137</b> in the DRH motif is part of that switch: Arg137His causes nephrogenic DI, Arg137Cys/Leu keeps it always on (NSIAD).', dur: 22},
    {t: 'Gs switches on and lets go', loop: 14, cam: {pos: [160, -30, 220], at: [0, -40, 10]},
      cyc: [['Hormone binds', 0, .2], ['Gs docks, GDP out', .2, .4], ['GTP in', .4, .55], ['Gαs and Gβγ split', .55, .85], ['Reset', .85, 1]],
      ph: [[0, .2, '① <b>Vasopressin</b> binds from the blood side.'], [.2, .4, '② The receptor opens its inner cleft; <b>Gs</b> docks and drops its <b>GDP</b>.'], [.4, .55, '③ <b>GTP</b> slips in.'], [.55, .85, '④ <b>Gαs-GTP</b> lets go and slides along the membrane to <b>adenylyl cyclase 6</b>: cAMP rises. Gβγ separates too.'], [.85, 1, '⑤ Gαs cuts its GTP to GDP and returns.']],
      d: 'One receptor can activate many G proteins, and each adenylyl cyclase makes many cAMP: a big amplifier. cAMP activates PKA, which sends <b>aquaporin-2</b> to the urine side of the cell.', dur: 18},
    {zoom: 'cell', loop: 0, t: 'Zoom out: the whole cell', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'cAMP (yellow) carries the signal from the blood side to the AQP2 vesicles; water (blue) then crosses.', d: 'The whole <b>principal cell</b>. Vasopressin arrives in the blood and binds <b>V2 receptors</b> (pink dots) on the blood side. The <b>cAMP</b> signal (yellow) crosses the cell to the vesicles that store <b>aquaporin-2</b>, they fuse with the membrane facing the urine (blue dots), and water (blue) starts to cross.', dur: 20},
    {zoom: 'cell', drug: true, loop: 0, t: 'The cell on tolvaptan', cam: {pos: [70, 45, 440], at: [0, -8, 0]}, cap: 'Blocked receptor: no cAMP, no water crossing.', d: 'With the V2 receptor blocked there is no cAMP signal, AQP2 stays in its vesicles and <b>water stays in the urine</b> (an aquaresis: water without salt). The same picture as nephrogenic DI.', dur: 18},
    {zoom: 'nephron', loop: 0, t: 'Zoom out again: the nephron', cam: {pos: [-15, -10, 500], at: [-15, -15, 0]}, d: 'Vasopressin is released when osmoreceptors sense plasma above about 285 mOsm/kg or when blood volume falls. It acts on the lit <b>collecting duct</b>. Too much (SIADH) keeps water and dilutes sodium; too little or no response (DI) loses water and concentrates it.', dur: 18},
    {xr: true, t: 'At the bedside: desmopressin and the vaptans', spin: true, loop: 0, cam: {pos: [22, 95, 62], at: [0, 8, 0]}, cap: 'Looking down into the pocket from the blood side: <b>vasopressin</b> (pink) between the seven helices. Tolvaptan takes the same pocket and holds the receptor off.', d: 'The same hormone acts on <b>V1a</b> receptors (Gq) on vessels, which is why vasopressin is a pressor in shock.',
      cl: '<b>Desmopressin</b> is a selective V2 agonist: central DI, bedwetting, and it releases von Willebrand factor and factor VIII from endothelium (mild hemophilia A, von Willebrand type 1). <b>Tolvaptan</b> (oral) and <b>conivaptan</b> (IV, also V1a) block the receptor: hyponatremia from SIADH or heart failure (correct no faster than 10 to 12 mEq/L in 24 h, 8 if high risk); tolvaptan also slows ADPKD.'},
  ],
  setup(c) { const S = {avp: c.stick(c.lig('avp'), 1.2, {carbon: 0xff8fb0})}; S.a0 = S.avp.position.clone();
    S.gtp = c.stick([[0, 0, 0, 'P'], [1.5, 0, 0, 'O'], [-1.5, 0, 0, 'O'], [0, 1.5, 0, 'O'], [0, -1.6, 0, 'O'], [0, -3.1, 0, 'P'], [1.5, -3.1, 0, 'O'], [-1.5, -3.1, 0, 'O'], [0, -4.7, 0, 'O'], [0, -6.2, 0, 'P'], [1.5, -6.2, 0, 'O'], [-1.5, -6.2, 0, 'O'], [0, -6.2, 1.5, 'O']], 1.1);
    S.gas = c.part(1); S.gbg = c.part(2); return S; },
  tick(c, S, {u, step, tt}) {
    const V = c.V, live = step === 2;
    // vasopressin: bound in steps 0, 1, 3; flies in on step 2
    S.avp.position.copy(S.a0.clone().add(V(20, 70, 30).multiplyScalar(live ? 1 - win(u, 0, .18) : 0))); S.avp.rotation.set(live ? (1 - win(u, 0, .18)) * 2 : 0, live ? (1 - win(u, 0, .18)) * 3 : 0, 0);
    // Gαs and Gβγ: docked except during the split
    const sp = live ? win(u, .55, .75) - win(u, .86, .98) : 0, dock = live ? 1 - win(u, .15, .3) : 0;
    S.gas.position.set(40 * sp + 10 * dock, -12 * sp - 25 * dock, 25 * sp); S.gas.rotation.set(0, .3 * sp, -.15 * sp);
    S.gbg.position.set(-30 * sp + 10 * dock, -10 * sp - 25 * dock, -20 * sp);
    // GTP enters the Gαs nucleotide pocket (between Ras and helical domains)
    S.gtp.visible = live && u > .38 && u < .9; if (S.gtp.visible) { const site = c.site('ploop').add(S.gas.position).add(V(0, 0, 0)); S.gtp.position.copy(site.clone().add(V(30, -40, 20).multiplyScalar(1 - win(u, .4, .52)))); }
  }});

export const KIDNEY = [SGLT2, NKCC, NCC, ENAC, AQP2, V2R];
