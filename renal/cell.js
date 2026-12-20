// Deepest zoom: a live cell close-up for each part of the nephron. Ions, glucose and water stream through each
// transporter; drug chips block the transporter they act on and hormone chips turn transporters up, with the clinical
// result written underneath. Two special views: the glomerular filtration barrier and the juxtaglomerular apparatus.
import {DRUG} from './drugs.js?v=170';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const Y = '#ffd166', K = '#b7e4a0', CL = '#9fd0ff', H2O = '#4aa8ff', GLU = '#ff9ff3', HC = '#f4a6c6', CA = '#ffffff', MG = '#c3a6ff', HP = '#ff7a6a', PH = '#a0e0c0', UR = '#e0c080', DR = '#d9b0ff';
// transporter: id, n (label), s side a|b|p (apical, basolateral, paracellular), y (0..1 down the cell), f flux [[symbol, colour, dir]]
// dir +1 = towards the blood (reabsorbed), -1 = towards the lumen (secreted); w = rate; need = hormone required; up = hormone that turns it up
export const CELLS = {
  pct:{n:'Proximal tubule cell (S1-S3)', where:'Proximal convoluted and straight tubule', brush:true,
    sum:'Reclaims about 65% of filtered Na and water, all filtered glucose and amino acids, about 80% of bicarbonate and most phosphate; secretes organic anions and cations (many drugs) and makes ammonia.',
    T:[{id:'SGLT2', n:'SGLT2 (Na⁺ + glucose)', s:'a', y:0.12, f:[['Na⁺', Y, 1], ['glu', GLU, 1]]},
      {id:'NHE3', n:'NHE3 (Na⁺ in, H⁺ out)', s:'a', y:0.3, f:[['Na⁺', Y, 1], ['H⁺', HP, -1]], up:'angII'},
      {id:'CA', n:'CA IV: HCO₃⁻ + H⁺ → CO₂ + H₂O', s:'a', y:0.46, f:[['HCO₃⁻', HC, 1]]},
      {id:'NaPi', n:'NaPi-2a (Na⁺ + phosphate)', s:'a', y:0.62, f:[['PO₄', PH, 1]], down:'pth'},
      {id:'MEG', n:'Megalin-cubilin (endocytosis of filtered proteins)', s:'a', y:0.78, f:[['prot', '#c8e6a0', 1]]},
      {id:'AQP1', n:'Aquaporin-1 (water)', s:'a', y:0.92, f:[['H₂O', H2O, 1]]},
      {id:'NaK', n:'Na⁺/K⁺-ATPase (3 Na⁺ out, 2 K⁺ in)', s:'b', y:0.15, f:[['Na⁺', Y, 1], ['K⁺', K, -1]]},
      {id:'GLUT2', n:'GLUT2 (glucose out)', s:'b', y:0.32, f:[['glu', GLU, 1]]},
      {id:'NBC', n:'NBCe1 (Na⁺ + 3 HCO₃⁻ out)', s:'b', y:0.48, f:[['HCO₃⁻', HC, 1]]},
      {id:'OAT', n:'OAT1/3 (drugs, urate, furosemide in from blood)', s:'b', y:0.66, f:[['drug', DR, -1]]},
      {id:'OCT2', n:'OCT2 (creatinine, metformin, cisplatin in)', s:'b', y:0.82, f:[['Cr', '#e0e0e0', -1]]},
      {id:'para', n:'Paracellular: Cl⁻, water, Ca²⁺ (late PCT)', s:'p', y:0, f:[['Cl⁻', CL, 1], ['H₂O', H2O, 1]]}],
    horm:[['angII', 'Angiotensin II (NHE3 up)'], ['pth', 'PTH (NaPi out: phosphaturia)']], drugs:['acetaz', 'sglt2', 'mannitol', 'probenecid', 'trimeth', 'amino', 'vanco', 'cisplatin', 'tenofovir', 'metformin'],
    dz:['Fanconi syndrome (type 2 RTA): myeloma light chains, tenofovir, ifosfamide, Wilson disease, cystinosis', 'Ischaemic ATN hits the S3 segment hardest (high O₂ use, poor supply)', 'Hypophosphataemia with refeeding, raised PTH or FGF23']},
  tdl:{n:'Thin descending limb cell', where:'Thin descending limb of the loop of Henle',
    sum:'Flat cells full of aquaporin-1. Water leaves into the salty medulla but salt barely moves, so the fluid gets more and more concentrated on the way down (up to about 1200 mOsm/kg at the hairpin).',
    T:[{id:'AQP1', n:'Aquaporin-1 (water out)', s:'a', y:0.3, f:[['H₂O', H2O, 1]], w:2},
      {id:'AQP1b', n:'Aquaporin-1 (blood side)', s:'b', y:0.3, f:[['H₂O', H2O, 1]], w:2},
      {id:'UTA2', n:'UT-A2 (urea recycles in)', s:'a', y:0.7, f:[['urea', UR, -1]]}],
    horm:[], drugs:['mannitol'],
    dz:['Loop diuretics and medullary washout weaken the gradient this segment depends on', 'Osmotic diuretics hold water in the lumen here']},
  atl:{n:'Thin ascending limb cell', where:'Thin ascending limb (inner medulla)',
    sum:'Water-tight. NaCl leaks out passively (chloride through ClC-K1 channels, sodium between the cells), so the fluid starts to become dilute while adding salt to the inner medulla.',
    T:[{id:'ClCK1', n:'ClC-K1 chloride channel', s:'a', y:0.3, f:[['Cl⁻', CL, 1]]}, {id:'ClCK1b', n:'ClC-K1 (blood side)', s:'b', y:0.3, f:[['Cl⁻', CL, 1]]},
      {id:'para', n:'Na⁺ leaks between cells', s:'p', y:0, f:[['Na⁺', Y, 1]]}], horm:[], drugs:[], dz:['Medullary washout in polyuria lowers this passive salt exit']},
  tal:{n:'Thick ascending limb cell', where:'Thick ascending limb (medullary and cortical)',
    sum:'The diluting segment. NKCC2 pulls in Na⁺, K⁺ and 2 Cl⁻; K⁺ leaks back out through ROMK and makes the lumen positive, which pushes Ca²⁺ and Mg²⁺ between the cells. It is water-tight, so the fluid leaves dilute (about 100-150 mOsm/kg) and the medulla becomes salty. Makes uromodulin (Tamm-Horsfall protein).',
    T:[{id:'NKCC2', n:'NKCC2 (Na⁺ K⁺ 2Cl⁻ in)', s:'a', y:0.22, f:[['Na⁺', Y, 1], ['K⁺', K, 1], ['Cl⁻', CL, 1]], w:2},
      {id:'ROMK', n:'ROMK (K⁺ back to the lumen)', s:'a', y:0.55, f:[['K⁺', K, -1]], needs:'NKCC2'},
      {id:'NaK', n:'Na⁺/K⁺-ATPase', s:'b', y:0.2, f:[['Na⁺', Y, 1], ['K⁺', K, -1]]},
      {id:'ClCKb', n:'ClC-Kb + barttin (Cl⁻ out)', s:'b', y:0.45, f:[['Cl⁻', CL, 1]]},
      {id:'CaSR', n:'Calcium-sensing receptor (high Ca²⁺ turns the cell down)', s:'b', y:0.7, f:[], recep:true},
      {id:'para', n:'Ca²⁺ and Mg²⁺ between cells (driven by the lumen-positive voltage)', s:'p', y:0, f:[['Ca²⁺', CA, 1], ['Mg²⁺', MG, 1]], needs:'ROMK'}],
    horm:[['adh', 'ADH (NKCC2 up, builds the gradient)']], drugs:['furosemide', 'ethacrynic', 'cinacalcet'],
    dz:['Bartter syndrome (like a loop diuretic from birth): low K, metabolic alkalosis, high urine Ca', 'Uromodulin cast nephropathy; myeloma casts form here', 'Hypercalcaemia: CaSR turns NKCC2 down (polyuria)']},
  md:{n:'Macula densa cell', where:'End of the thick ascending limb, touching its own glomerulus',
    sum:'A sensor, not a worker. It tastes the NaCl arriving through NKCC2. High NaCl: it releases adenosine (and ATP) that constricts the afferent arteriole and turns renin down (tubuloglomerular feedback). Low NaCl: COX-2 makes prostaglandin E2 and nitric oxide, which release renin and relax the afferent arteriole.',
    T:[{id:'NKCC2', n:'NKCC2 (senses NaCl)', s:'a', y:0.3, f:[['Na⁺', Y, 1], ['Cl⁻', CL, 1]]},
      {id:'ADO', n:'Adenosine → A1 receptor: afferent constriction', s:'b', y:0.3, f:[['ado', '#ffb000', 1]], needs:'NKCC2'},
      {id:'PGE2', n:'COX-2 → PGE2 and NO: renin out, afferent relaxes (when NaCl is low)', s:'b', y:0.7, f:[['PGE₂', '#ff8ad8', 1]], inv:'NKCC2'}],
    horm:[], drugs:['furosemide', 'sglt2', 'nsaid'],
    dz:['Loop diuretics block NKCC2 here too: the cell "sees" no NaCl, so renin rises', 'SGLT2 inhibitors send more NaCl here: afferent constriction, lower glomerular pressure (kidney protection)', 'NSAIDs block COX-2: less renin and less afferent relaxation']},
  dct:{n:'Distal convoluted tubule cell', where:'Distal convoluted tubule',
    sum:'Reclaims 5-10% of filtered Na through NCC. Fine-tunes calcium (TRPV5, under PTH) and magnesium (TRPM6). Water-tight, so the fluid gets even more dilute.',
    T:[{id:'NCC', n:'NCC (Na⁺ Cl⁻ in)', s:'a', y:0.18, f:[['Na⁺', Y, 1], ['Cl⁻', CL, 1]], w:1.5},
      {id:'TRPV5', n:'TRPV5 (Ca²⁺ in; PTH up)', s:'a', y:0.48, f:[['Ca²⁺', CA, 1]], up:'pth'},
      {id:'TRPM6', n:'TRPM6 (Mg²⁺ in)', s:'a', y:0.76, f:[['Mg²⁺', MG, 1]]},
      {id:'NaK', n:'Na⁺/K⁺-ATPase', s:'b', y:0.18, f:[['Na⁺', Y, 1], ['K⁺', K, -1]]},
      {id:'NCX1', n:'NCX1 (Ca²⁺ out, 3 Na⁺ in) and PMCA', s:'b', y:0.48, f:[['Ca²⁺', CA, 1]], boost:'NCC'},
      {id:'Kir', n:'Kir4.1 K⁺ channel (sets the voltage)', s:'b', y:0.76, f:[['K⁺', K, 1]]}],
    horm:[['pth', 'PTH (TRPV5 up)']], drugs:['thiazide', 'pth'],
    dz:['Gitelman syndrome (like a thiazide): low K, low Mg, low urine Ca', 'Familial hyperkalaemic hypertension (Gordon, WNK): NCC overactive; thiazides fix it', 'Thiazide hyponatraemia: the diluting site is blocked while ADH still acts']},
  pc:{n:'Collecting duct principal cell', where:'Connecting tubule and cortical collecting duct',
    sum:'Aldosterone-driven Na⁺ entry through ENaC makes the lumen negative, which pulls K⁺ out through ROMK (and BK channels at high flow). ADH inserts aquaporin-2 so water can follow the gradient.',
    T:[{id:'ENaC', n:'ENaC (Na⁺ in)', s:'a', y:0.16, f:[['Na⁺', Y, 1]], up:'aldo'},
      {id:'ROMK', n:'ROMK and BK (K⁺ out)', s:'a', y:0.4, f:[['K⁺', K, -1]], up:'aldo', needs:'ENaC'},
      {id:'AQP2', n:'Aquaporin-2 (needs ADH)', s:'a', y:0.66, f:[['H₂O', H2O, 1]], need:'adh', w:2},
      {id:'NaK', n:'Na⁺/K⁺-ATPase (aldosterone up)', s:'b', y:0.16, f:[['Na⁺', Y, 1], ['K⁺', K, -1]], up:'aldo'},
      {id:'MR', n:'Mineralocorticoid receptor (aldosterone binds inside)', s:'c', y:0.42, f:[], recep:true},
      {id:'V2', n:'V2 receptor (ADH)', s:'b', y:0.62, f:[], recep:true},
      {id:'AQP3', n:'Aquaporin-3/4 (water out)', s:'b', y:0.84, f:[['H₂O', H2O, 1]], need:'adh'}],
    horm:[['aldo', 'Aldosterone'], ['adh', 'ADH (vasopressin)']], drugs:['amiloride', 'spiro', 'trimeth', 'lithium', 'ddavp'],
    dz:['Liddle syndrome: ENaC stuck open (low K, high BP, low renin and aldosterone)', 'Hyperaldosteronism: hypertension, low K, alkalosis', 'Addison disease and type 4 RTA: high K, mild acidosis', 'Nephrogenic DI: lithium, hypercalcaemia, hypokalaemia']},
  aic:{n:'Alpha-intercalated cell', where:'Collecting duct (acid-secreting)',
    sum:'Secretes H⁺ into the urine with the H⁺-ATPase and H⁺/K⁺-ATPase, buffered by phosphate and ammonia, and returns new HCO₃⁻ to the blood through AE1. This is where the urine pH can drop to about 4.5.',
    T:[{id:'HATP', n:'H⁺-ATPase (H⁺ out; aldosterone up)', s:'a', y:0.22, f:[['H⁺', HP, -1]], up:'aldo', w:1.5},
      {id:'HKATP', n:'H⁺/K⁺-ATPase (K⁺ reclaimed)', s:'a', y:0.56, f:[['H⁺', HP, -1], ['K⁺', K, 1]]},
      {id:'NH3', n:'NH₃ + H⁺ → NH₄⁺ trapped in the urine', s:'a', y:0.84, f:[['NH₄⁺', '#ffcf9f', -1]]},
      {id:'AE1', n:'AE1 (new HCO₃⁻ to blood, Cl⁻ in)', s:'b', y:0.3, f:[['HCO₃⁻', HC, 1], ['Cl⁻', CL, -1]], w:1.5},
      {id:'CA2', n:'Carbonic anhydrase II: CO₂ + H₂O → H⁺ + HCO₃⁻', s:'c', y:0.62, f:[], recep:true}],
    horm:[['aldo', 'Aldosterone (H⁺ secretion up)']], drugs:['ampho', 'spiro'],
    dz:['Distal (type 1) RTA: urine pH stays above 5.5; low K; calcium phosphate stones (Sjögren, amphotericin, lupus)', 'Positive urine anion gap = poor ammonium excretion (renal cause of a non-gap acidosis)']},
  bic:{n:'Beta-intercalated cell', where:'Cortical collecting duct (base-secreting)',
    sum:'The mirror image of the alpha cell: pendrin swaps Cl⁻ in for HCO₃⁻ out into the urine, and the H⁺-ATPase sits on the blood side. Busy in metabolic alkalosis.',
    T:[{id:'PEND', n:'Pendrin (HCO₃⁻ out, Cl⁻ in)', s:'a', y:0.3, f:[['HCO₃⁻', HC, -1], ['Cl⁻', CL, 1]], w:1.5},
      {id:'HATPb', n:'H⁺-ATPase (blood side)', s:'b', y:0.3, f:[['H⁺', HP, 1]]}, {id:'ClC', n:'Cl⁻ channel out', s:'b', y:0.7, f:[['Cl⁻', CL, 1]]}],
    horm:[], drugs:[], dz:['Chloride-responsive alkalosis (vomiting, diuretics): pendrin needs Cl⁻ delivery, so saline lets the kidney dump HCO₃⁻']},
  imcd:{n:'Inner medullary collecting duct cell', where:'Inner medullary and papillary collecting duct',
    sum:'Final say on water. With ADH, aquaporin-2 and urea transporters (UT-A1/A3) open: water leaves into the 1200 mOsm/kg papilla and urea recycles to keep that gradient. Without ADH, urine stays as dilute as about 50 mOsm/kg.',
    T:[{id:'AQP2', n:'Aquaporin-2 (needs ADH)', s:'a', y:0.18, f:[['H₂O', H2O, 1]], need:'adh', w:2.5},
      {id:'UTA1', n:'UT-A1 urea transporter (ADH)', s:'a', y:0.5, f:[['urea', UR, 1]], need:'adh'},
      {id:'ENaCi', n:'ENaC and ANP-gated channels (Na⁺)', s:'a', y:0.8, f:[['Na⁺', Y, 1]], down:'anp'},
      {id:'V2', n:'V2 receptor (ADH binds here)', s:'b', y:0.2, f:[], recep:true},
      {id:'UTA3', n:'UT-A3 (urea out)', s:'b', y:0.5, f:[['urea', UR, 1]], need:'adh'},
      {id:'AQP3', n:'Aquaporin-3/4', s:'b', y:0.8, f:[['H₂O', H2O, 1]], need:'adh', w:1.5}],
    horm:[['adh', 'ADH (vasopressin)'], ['anp', 'ANP and BNP (Na⁺ out in the urine)']], drugs:['ddavp', 'tolvaptan', 'lithium'],
    dz:['Central DI: no ADH; responds to desmopressin', 'Nephrogenic DI: no response (lithium, hypercalcaemia, hypokalaemia, obstruction)', 'SIADH: ADH without a stimulus, concentrated urine with low serum Na', 'Sickle cell trait/disease: papillary hypoxia, isosthenuria, papillary necrosis']},
  glom:{n:'Glomerular filtration barrier', where:'Glomerular capillary wall', special:'glom',
    sum:'Three layers: fenestrated endothelium (holds back cells), the glomerular basement membrane (type IV collagen, negatively charged, holds back albumin) and podocyte foot processes with slit diaphragms (nephrin, podocin). Water and small solutes pass freely: about 180 L a day.',
    horm:[], drugs:['acei', 'sglt2', 'steroid'], states:[['nephrotic', 'Podocyte injury (nephrotic)'], ['nephritic', 'Inflamed, broken GBM (nephritic)'], ['lowbp', 'Low renal perfusion']],
    dz:['Nephrotic: protein over 3.5 g/day, albumin under 30, oedema, high lipids, clots (minimal change, FSGS, membranous, diabetes, amyloid)', 'Nephritic: haematuria with red cell casts, hypertension, AKI (IgA, post-infectious, lupus, ANCA, anti-GBM)', 'Alport syndrome: faulty type IV collagen (haematuria, deafness)']},
  jga:{n:'Juxtaglomerular apparatus', where:'Afferent arteriole, JG cells, macula densa', special:'jga',
    sum:'Blood flow into the glomerulus is set by the afferent arteriole (in) against the efferent arteriole (out). Granular JG cells in the afferent wall release renin when pressure falls, when the macula densa senses low NaCl, and with β1 sympathetic drive.',
    horm:[], drugs:['nsaid', 'cni', 'contrast', 'acei', 'aliskiren', 'sglt2', 'furosemide'], states:[['lowbp', 'Low perfusion (shock, heart failure, cirrhosis)']],
    dz:['Renal artery stenosis: low pressure here, high renin, ACEi can drop GFR', 'Hepatorenal syndrome: intense afferent constriction', 'Juxtaglomerular cell tumour (reninoma): hypertension, low K']},
};
// ---------------- the panel ----------------
let host = null, cv = null, ctx = null, cur = null, on = {}, parts = [], raf = 0, last = 0;
export function openCell(kind, popup, opts = {}) {
  if (!CELLS[kind]) return;
  cur = kind; on = {}; parts = [];
  for (const d of opts.drugs || []) on['d:' + d] = true;
  const C = CELLS[kind];
  if (C.horm.some(h => h[0] === 'adh')) on['h:adh'] = true;
  if (C.horm.some(h => h[0] === 'aldo')) on['h:aldo'] = true;
  host = popup('popC', '🔎 ' + C.n);
  render();
}
function render() {
  const C = CELLS[cur]; if (!C) return;
  const chips = [...(C.states || []).map(([k, n]) => ['s:' + k, n]), ...C.horm.map(([k, n]) => ['h:' + k, '🧪 ' + n]), ...C.drugs.map(d => ['d:' + d, '💊 ' + (DRUG[d]?.n.split(' (')[0] || d)])];
  const others = Object.keys(CELLS).filter(k => k !== cur);
  host.innerHTML = `<p class="small" style="margin:2px 0 6px">${esc(C.where)}. Tap the chips to add a drug or hormone and watch what changes.</p>
    <div class="cellwrap"><canvas id="cellcv"></canvas></div>
    <div class="legend" style="margin:4px 0">${legend(C)}</div>
    <div class="chips" id="cellchips">${chips.map(([k, n]) => `<button class="btn" data-k="${k}" aria-pressed="${!!on[k]}">${esc(n)}</button>`).join('')}</div>
    ${C.T ? '' : '<!--'}<details class="grp" style="margin:6px 0"><summary>What each transporter does</summary><ul style="margin:0 0 6px;padding-left:18px;font-size:13px">${(C.T || []).map(t => `<li><b>${esc(t.n.split(' (')[0])}</b>${t.n.includes('(') ? ' (' + esc(t.n.split(' (').slice(1).join(' (')) : ''} <span class="small">${t.s === 'a' ? 'lumen side' : t.s === 'b' ? 'blood side' : t.s === 'p' ? 'between cells' : 'inside'}</span></li>`).join('')}</ul></details>${C.T ? '' : '-->'}
    <div id="cellfx"></div>
    <p style="margin:8px 0 4px">${esc(C.sum)}</p>
    ${C.dz?.length ? `<h3 style="margin:10px 0 4px;font-size:14px">🩺 Disease here</h3><ul style="margin:0;padding-left:18px">${C.dz.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3 style="margin:10px 0 4px;font-size:14px">Other cells</h3><div class="chips">${others.map(k => `<button class="btn sm" data-cell="${k}">${esc(CELLS[k].n.replace(/ cell$/, ''))}</button>`).join('')}</div>`;
  cv = host.querySelector('#cellcv'); ctx = cv.getContext('2d');
  host.querySelector('#cellchips').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; on[b.dataset.k] = !on[b.dataset.k]; b.setAttribute('aria-pressed', on[b.dataset.k]); parts = []; fx(); };
  host.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => { cur = b.dataset.cell; on = {}; const H = CELLS[cur].horm; if (H.some(h => h[0] === 'adh')) on['h:adh'] = true; if (H.some(h => h[0] === 'aldo')) on['h:aldo'] = true; parts = []; host.closest('.pop').querySelector('.et').textContent = '🔎 ' + CELLS[cur].n; render(); });
  fx();
  cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
}
function legend(C) {
  const seen = new Map(); for (const t of C.T || []) for (const [s, c] of t.f) if (!seen.has(s)) seen.set(s, c);
  if (C.special === 'glom') { seen.set('water, Na⁺, glucose', H2O); seen.set('albumin', '#7fd36a'); seen.set('red cell', '#e0302a'); }
  if (C.special === 'jga') { seen.set('renin', '#ffb000'); seen.set('blood', '#e0302a'); }
  return [...seen].map(([s, c]) => `<span><i style="background:${c};border-radius:50%"></i>${esc(s)}</span>`).join('');
}
// what is blocked or turned up, from the chips that are on
function state() {
  const C = CELLS[cur], blocked = new Set(), up = new Set(), down = new Set();
  for (const k in on) if (on[k] && k.startsWith('d:')) { const d = DRUG[k.slice(2)]; for (const b of d?.block || []) blocked.add(b); if (d?.adh) up.add('adh'); if (k === 'd:spiro') blocked.add('MR'); if (k === 'd:tolvaptan') blocked.add('V2'); }
  for (const k in on) if (on[k] && k.startsWith('h:')) up.add(k.slice(2));
  if (blocked.has('V2')) up.delete('adh');
  if (blocked.has('MR')) up.delete('aldo');
  if (blocked.has('AQP2')) blocked.add('AQP3');
  // chained transporters (ROMK needs NKCC2 flow; paracellular Ca/Mg needs ROMK voltage; principal K needs ENaC)
  for (const t of C.T || []) if (t.needs && blocked.has(t.needs)) blocked.add(t.id);
  for (const t of C.T || []) if (t.needs && blocked.has(t.needs)) blocked.add(t.id);
  return {blocked, up, down};
}
function rate(t, st) {
  if (st.blocked.has(t.id)) return 0;
  if (t.need && !st.up.has(t.need)) return 0.04;
  if (t.inv) return st.blocked.has(t.inv) ? 1.6 : 0.25;
  let r = t.w || 1; if (t.up && st.up.has(t.up)) r *= 2.2; else if (t.up === 'aldo') r *= 0.7;
  if (t.down && st.up.has(t.down)) r *= 0.25; if (t.boost && st.blocked.has(t.boost)) r *= 2;
  return r;
}
function fx() {
  const box = host.querySelector('#cellfx'); const C = CELLS[cur]; const st = state(); const out = [];
  for (const k in on) if (on[k] && k.startsWith('d:')) { const d = DRUG[k.slice(2)]; if (d) out.push(`<div class="tb"><b>💊 ${esc(d.n)}</b>: ${esc(d.m)}<ul style="margin:4px 0;padding-left:18px">${d.fx.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`); }
  if (C.special === 'glom') out.push(`<div class="tb">${glomText()}</div>`);
  if (C.special === 'jga') out.push(`<div class="tb">${jgaText()}</div>`);
  if (!C.special) {
    const off = (C.T || []).filter(t => st.blocked.has(t.id)).map(t => t.n.split(' (')[0]);
    const need = (C.T || []).filter(t => t.need && !st.up.has(t.need) && !st.blocked.has(t.id)).map(t => t.n.split(' (')[0]);
    if (off.length) out.push(`<div class="tb" style="border-color:#6a2a22;background:#2c1412">⛔ Blocked: ${esc(off.join(', '))}</div>`);
    if (need.length) out.push(`<div class="tb">💤 Off without ADH: ${esc(need.join(', '))}. Urine stays dilute.</div>`);
    if (on['h:aldo'] && !st.blocked.has('MR')) out.push('<div class="tb">🧪 Aldosterone: more ENaC, ROMK and Na/K pumps (Na kept, K and H lost).</div>');
  }
  box.innerHTML = out.join('');
}
// glomerulus: net filtration pressure and what crosses
function glom() {
  let pgc = 55, kf = 1; const s = k => on['s:' + k], d = k => on['d:' + k];
  if (s('lowbp')) pgc -= 8; if (d('acei')) pgc -= 6; if (d('sglt2')) pgc -= 4; if (s('nephritic')) kf = 0.6;
  const nfp = Math.max(0, pgc - 15 - 27);
  const alb = s('nephrotic') ? (d('steroid') ? 0.25 : 1) * (d('acei') ? 0.65 : 1) * (d('sglt2') ? 0.8 : 1) : 0.02;
  const rbc = s('nephritic') ? (d('steroid') ? 0.3 : 1) : 0;
  return {pgc, nfp, kf, alb, rbc, gfr: Math.round(125 * nfp / 13 * kf)};
}
function glomText() { const g = glom(); return `Glomerular capillary pressure <b>${g.pgc} mmHg</b> − Bowman's space 15 − oncotic 27 → net filtration about <b>${g.nfp} mmHg</b>. GFR about <b>${g.gfr} mL/min</b>. ${g.alb > 0.2 ? 'Albumin is leaking: <b>proteinuria</b> (foamy urine, low albumin, oedema).' : 'Albumin held back.'} ${g.rbc ? 'Red cells squeezing through breaks: <b>haematuria with red cell casts</b>.' : ''}`; }
function jga() {
  const s = k => on['s:' + k], d = k => on['d:' + k];
  let aff = 1, eff = 1, renin = 1;
  if (s('lowbp')) { renin += 1.5; aff = d('nsaid') ? 0.55 : 1.15; eff = d('acei') ? 1.25 : 0.75; }
  else { if (d('nsaid')) { aff *= 0.92; renin *= 0.6; } if (d('acei')) eff = 1.2; }
  if (d('cni')) aff *= 0.7; if (d('contrast')) aff *= 0.75; if (d('sglt2')) aff *= 0.85;
  if (d('aliskiren')) renin *= 0.3; if (d('furosemide')) renin *= 1.8;
  const pgc = Math.round(Math.max(20, Math.min(70, 55 * (aff ** 1.4) / (eff ** 1.1) * (s('lowbp') ? 0.85 : 1))));
  return {aff, eff, renin, pgc};
}
function jgaText() { const j = jga(); const g = j.pgc;
  return `Afferent ${j.aff < 0.9 ? '<b>constricted</b>' : j.aff > 1.05 ? '<b>dilated</b>' : 'normal'}, efferent ${j.eff < 0.9 ? '<b>constricted</b> (angiotensin II)' : j.eff > 1.1 ? '<b>dilated</b>' : 'normal'}. Glomerular pressure about <b>${g} mmHg</b>: GFR ${g < 42 ? '<b>falls (AKI risk)</b>' : g < 50 ? 'lower' : g > 58 ? 'higher' : 'steady'}. Renin ${j.renin > 1.4 ? '<b>high</b>' : j.renin < 0.7 ? '<b>low</b>' : 'normal'}.${on['s:lowbp'] && on['d:nsaid'] ? ' Prostaglandins were holding the afferent open; without them GFR collapses.' : ''}${on['s:lowbp'] && on['d:acei'] ? ' Angiotensin II was holding the efferent tight; ACEi/ARB lets glomerular pressure fall.' : ''}`; }
// ---------------- drawing ----------------
function loop(now) {
  if (!host || !host.isConnected || !host.closest('.pop')?.classList.contains('on')) { raf = 0; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(r.width * dpr) || cv.height !== Math.round(r.height * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const C = CELLS[cur]; const W = r.width, H = r.height;
  if (C.special === 'glom') drawGlom(W, H, dt); else if (C.special === 'jga') drawJga(W, H, dt); else drawCell(C, W, H, dt);
  raf = requestAnimationFrame(loop);
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function txt(s, x, y, c = '#e7edf3', sz = 11, al = 'center', bold = false) { ctx.fillStyle = c; ctx.font = `${bold ? 600 : 400} ${sz}px system-ui,sans-serif`; ctx.textAlign = al; ctx.fillText(s, x, y); }
function drawCell(C, W, H, dt) {
  const st = state(); const xa = W * 0.4, xb = W * 0.62, y0 = H * 0.15, y1 = H * 0.95, ch = y1 - y0;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#2a2410'; ctx.fillRect(0, 0, xa - 4, H);   // lumen
  ctx.fillStyle = '#2a1014'; ctx.fillRect(xb + 4, 0, W - xb - 4, H);   // interstitium and capillary
  ctx.fillStyle = '#4a1418'; ctx.fillRect(W - 16, 0, 16, H);
  txt('LUMEN (urine side)', (xa - 4) / 2, 14, '#ffd166', 11, 'center', true); txt('BLOOD side', (xb + W) / 2, 14, '#ff8a7a', 11, 'center', true);
  rr(xa, y0, xb - xa, ch, 12); ctx.fillStyle = '#3a2a2e'; ctx.fill(); ctx.strokeStyle = '#8a6a6e'; ctx.lineWidth = 2; ctx.stroke();
  if (C.brush) { ctx.strokeStyle = '#c98a8a'; ctx.lineWidth = 1.5; for (let y = y0 + 6; y < y1 - 4; y += 5) { ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xa - 7, y); ctx.stroke(); } }
  ctx.fillStyle = '#5a3a4a'; ctx.beginPath(); ctx.ellipse((xa + xb) / 2, y0 + ch * 0.55, 18, 14, 0, 0, 7); ctx.fill(); txt('nucleus', (xa + xb) / 2, y0 + ch * 0.55 + 3, '#cbb', 8.5);
  // tight junction strip above the cell
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(xa, y0 - 7, xb - xa, 4);
  const tAt = t => t.s === 'a' ? [xa, y0 + ch * t.y] : t.s === 'b' ? [xb, y0 + ch * t.y] : t.s === 'c' ? [(xa + xb) / 2, y0 + ch * t.y] : [(xa + xb) / 2, y0 - 5];
  for (const t of C.T) {
    const [x, y] = tAt(t), rt = rate(t, st), blk = st.blocked.has(t.id);
    // spawn
    for (const [i, f] of t.f.entries()) { t._acc = (t._acc || 0) + dt * rt * 2.2; while (t._acc > 1) { t._acc -= 1; spawn(t, f, x, y, xa, xb, W); } }
    if (!rt && t.f.length && t.s === 'a') stuck(t, x, y);
    if (t.recep) { ctx.fillStyle = blk ? '#5a2a2a' : (t.id === 'MR' && on['h:aldo']) || (t.id === 'V2' && st.up.has('adh')) ? '#ffd166' : '#6a7a8a'; ctx.beginPath(); ctx.moveTo(x - 7, y + 6); ctx.lineTo(x, y - 7); ctx.lineTo(x + 7, y + 6); ctx.closePath(); ctx.fill(); }
    else if (t.s !== 'p') { ctx.fillStyle = blk ? '#5a2a2a' : rt < 0.1 ? '#3a4652' : t.f[0]?.[1] || '#ccc'; ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#0b0f14'; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (blk) { ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.fillStyle = '#d9b0ff'; rr(x - 8, y - 20, 16, 8, 4); ctx.fill(); }
    // label
    const lab = t.n.split(' (')[0].split(':')[0];
    if (t.s === 'a') txt(lab, x - 12, y + 3, blk ? '#ff9a8a' : '#e7edf3', 10, 'right');
    else if (t.s === 'b') txt(lab, x + 12, y + 3, blk ? '#ff9a8a' : '#e7edf3', 10, 'left');
    else if (t.s === 'c') txt(lab, x, y + 18, blk ? '#ff9a8a' : '#cfd8e1', 9.5, 'center');
    else txt(lab, (xa + xb) / 2, y0 - 12, blk ? '#ff9a8a' : '#ffd166', 9.5, 'center');
  }
  step(dt);
}
function spawn(t, f, x, y, xa, xb, W) {
  if (parts.length > 260) return;
  const [s, c, d] = f, jit = (Math.random() - 0.5) * 10, cx = (xa + xb) / 2;
  let path;
  if (t.s === 'a') path = d > 0 ? [[xa * 0.35 + Math.random() * xa * 0.4, y + jit * 2], [x, y], [cx + jit, y + jit]] : [[cx + jit, y + jit], [x, y], [xa * 0.3 + Math.random() * xa * 0.4, y + jit * 2]];
  else if (t.s === 'b') path = d > 0 ? [[cx + jit, y + jit], [x, y], [W - 30 - Math.random() * 40, y + jit * 2]] : [[W - 30 - Math.random() * 40, y + jit * 2], [x, y], [cx + jit, y + jit]];
  else if (t.s === 'p') path = d > 0 ? [[xa * 0.5, y + 20], [xa, y], [xb, y], [W - 40, y + 18]] : [[W - 40, y + 18], [xb, y], [xa, y], [xa * 0.5, y + 20]];
  else return;
  parts.push({path, s, c, u:0, sp:0.5 + Math.random() * 0.3});
}
function stuck(t, x, y) { if (!t._st || t._st.length < 6) { t._st = Array.from({length:6}, () => [x - 18 - Math.random() * 40, y + (Math.random() - 0.5) * 22]); } for (const [px, py] of t._st) dot(px + Math.sin(performance.now() / 300 + px) * 1.5, py, t.f[0][1], t.f[0][0]); }
function dot(x, y, c, s) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, s === 'H₂O' ? 2.6 : s === 'glu' || s === 'prot' ? 4 : 3.2, 0, 7); ctx.fill(); }
function step(dt) {
  for (const p of parts) p.u += dt * p.sp;
  parts = parts.filter(p => p.u < 1);
  for (const p of parts) { const n = p.path.length - 1, f = p.u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; const a = p.path[i], b = p.path[i + 1]; ctx.globalAlpha = p.u > 0.85 ? (1 - p.u) / 0.15 : 1; dot(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, p.c, p.s); }
  ctx.globalAlpha = 1;
}
// glomerular barrier: capillary on the left, three layers, Bowman's space on the right
let gp = [];
function drawGlom(W, H, dt) {
  const g = glom(); ctx.clearRect(0, 0, W, H);
  const xE = W * 0.36, xG = W * 0.46, xP = W * 0.56, xS = W * 0.66;
  ctx.fillStyle = '#3a0f14'; ctx.fillRect(0, 0, xE, H); ctx.fillStyle = '#1e2430'; ctx.fillRect(xS, 0, W - xS, H);
  txt('CAPILLARY (blood)', xE / 2, 14, '#ff8a7a', 11, 'center', true); txt("BOWMAN'S SPACE", (xS + W) / 2, 14, '#ffd166', 11, 'center', true);
  // endothelium with fenestrae
  ctx.fillStyle = '#c86a6a'; for (let y = 24; y < H; y += 22) ctx.fillRect(xE, y, xG - xE - 6, 14);
  // GBM with charges, broken if nephritic
  ctx.fillStyle = '#7a6a9a'; ctx.fillRect(xG - 4, 20, 12, H - 20); ctx.fillStyle = '#e0d8ff';
  for (let y = 30; y < H; y += 18) txt('−', xG + 2, y, '#e0d8ff', 11);
  if (on['s:nephritic']) { ctx.fillStyle = '#1e2430'; ctx.fillRect(xG - 4, H * 0.45, 12, 14); ctx.fillRect(xG - 4, H * 0.75, 12, 12); }
  // podocyte feet: effaced (one sheet) when nephrotic
  ctx.fillStyle = '#d8a86a';
  if (on['s:nephrotic'] && !on['d:steroid']) { ctx.fillRect(xP - 6, 22, 16, H - 22); for (let y = 40; y < H; y += 60) { ctx.fillStyle = '#d8a86a'; ctx.fillRect(xP - 6, y, 2, 30); } }
  else for (let y = 22; y < H; y += 16) { rr(xP - 6, y, 16, 10, 4); ctx.fill(); }
  ctx.fillStyle = '#b07840'; ctx.beginPath(); ctx.ellipse(xS + 22, H * 0.5, 22, 34, 0, 0, 7); ctx.fill(); txt('podocyte', xS + 22, H * 0.5 + 3, '#fff', 9);
  txt('endothelium', (xE + xG) / 2 - 3, H - 6, '#ffc0c0', 9); txt('GBM', xG + 2, H - 6, '#e0d8ff', 9); txt('slit', xP + 2, H - 6, '#ffe0b0', 9);
  // pressure gauge
  txt(`P glom ${g.pgc} mmHg · NFP ${g.nfp} · GFR ~${g.gfr}`, 8, 30, '#9fe6f4', 10.5, 'left', true);
  // particles
  const sp = g.nfp / 13;
  if (Math.random() < dt * 30 * sp) gp.push({k:'w', x:xE * Math.random() * 0.8, y:30 + Math.random() * (H - 50), pass:true});
  if (Math.random() < dt * 6) gp.push({k:'alb', x:xE * Math.random() * 0.7, y:30 + Math.random() * (H - 50), pass:Math.random() < g.alb});
  if (Math.random() < dt * 3) gp.push({k:'rbc', x:xE * Math.random() * 0.6, y:30 + Math.random() * (H - 50), pass:Math.random() < g.rbc * 0.6});
  for (const p of gp) {
    p.x += dt * (p.k === 'w' ? 70 : 40) * (p.back ? -1 : 1) * Math.max(0.2, sp); p.y += Math.sin(p.x / 9) * 0.3;
    const wall = p.k === 'rbc' ? xE - 4 : xG - 6;
    if (!p.pass && !p.back && p.x > wall) p.back = true;
    if (p.back && p.x < wall - 40) p.dead = true;
    if (p.x > W - 10) p.dead = true;
  }
  gp = gp.filter(p => !p.dead).slice(-220);
  for (const p of gp) { ctx.fillStyle = p.k === 'w' ? H2O : p.k === 'alb' ? '#7fd36a' : '#e0302a'; ctx.beginPath(); if (p.k === 'rbc') ctx.ellipse(p.x, p.y, 6, 3.5, 0, 0, 7); else ctx.arc(p.x, p.y, p.k === 'alb' ? 4.2 : 2.2, 0, 7); ctx.fill(); }
}
// JGA: afferent arteriole -> glomerulus -> efferent, renin granules, macula densa below
let jp = [], rn = [];
function drawJga(W, H, dt) {
  const j = jga(); ctx.clearRect(0, 0, W, H);
  const gy = H * 0.42, gx = W * 0.62, ra = 16 * j.aff, re = 13 * j.eff;
  ctx.fillStyle = '#9a2a2a'; ctx.fillRect(10, gy - ra, gx - 40, ra * 2); txt('afferent arteriole', 14, gy - ra - 6, '#ffb0a0', 10.5, 'left', true);
  ctx.fillStyle = '#7a2244'; ctx.save(); ctx.translate(gx + 20, gy - 10); ctx.rotate(-0.5); ctx.fillRect(0, -re, W, re * 2); ctx.restore(); txt('efferent arteriole', W - 8, gy - 64, '#ffb0d0', 10.5, 'right', true);
  ctx.fillStyle = '#c0202a'; ctx.beginPath(); ctx.arc(gx, gy, 34, 0, 7); ctx.fill(); ctx.strokeStyle = '#e9d7d0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, gy, 44, 0.6, 5.7); ctx.stroke(); txt('glomerulus', gx, gy + 3, '#fff', 10);
  // JG cells on the afferent wall
  for (let i = 0; i < 5; i++) { const x = gx - 80 - i * 18; ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.arc(x, gy + ra + 5, 6, 0, 7); ctx.fill(); }
  txt('JG cells (renin)', gx - 120, gy + ra + 24, '#ffd080', 10, 'center');
  // macula densa: tubule below
  ctx.fillStyle = '#2f6fd0'; ctx.fillRect(gx - 150, gy + 62, 200, 22); txt('macula densa (end of TAL)', gx - 50, gy + 99, '#9fc0ff', 10);
  // blood flow particles
  if (Math.random() < dt * 30 * j.aff) jp.push({u:0, o:(Math.random() - 0.5) * 1.6});
  for (const p of jp) p.u += dt * 0.35 * (0.6 + j.aff * 0.4);
  jp = jp.filter(p => p.u < 1);
  for (const p of jp) { const x = 10 + (gx - 30) * p.u; ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(x, gy + p.o * ra * 0.6, 2.6, 0, 7); ctx.fill(); }
  if (Math.random() < dt * 4 * j.renin) rn.push({x:gx - 80 - Math.random() * 72, y:gy + ra + 8, t:0});
  for (const r of rn) { r.t += dt; r.y += dt * 30; }
  rn = rn.filter(r => r.t < 2); for (const r of rn) { ctx.globalAlpha = 1 - r.t / 2; ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  txt(`Glomerular pressure ~${j.pgc} mmHg`, 10, H - 10, j.pgc < 42 ? '#ff8a7a' : '#9fe6f4', 11, 'left', true);
}
