// 💊 Watch it work: a drug shown acting on the 3D nephron, step by step.
// 1. How it gets there: drug particles travel in the blood and are filtered at the glomerulus, secreted into the
//    proximal tubule (loop and thiazide diuretics, amiloride, trimethoprim reach their site from the lumen), reach the
//    cell from the blood side (spironolactone, vaptans, desmopressin, PTH), or act on the arterioles (ACE inhibitors,
//    NSAIDs, calcineurin inhibitors, contrast).
// 2. What it blocks: the drug gathers at its site, the transporter is crossed out, and the ions (or water) that were
//    being reclaimed there no longer leave the tubule.
// 3. What follows downstream: the escaped Na⁺ (or glucose, or water) is carried on to the urine; arteriole drugs change
//    the vessel size and the filtration flow.
// 4. What you see at the bedside.
import * as C from './core.js?v=161';
import {N, setNephState} from './nephron.js?v=161';
import {DRUG} from './drugs.js?v=161';
const {S, THREE} = C;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
// route: sec = secreted into the proximal tubule then carried in the lumen; fil = filtered at the glomerulus;
// bld = reaches the cell from the blood side; aff / eff = acts on that arteriole; tox = taken up into the proximal cell (toxic)
const ROUTE = {acetaz:'sec', sglt2:'fil', mannitol:'fil', probenecid:'bld', trimeth:'sec', amino:'tox', vanco:'tox', cisplatin:'tox', tenofovir:'tox', ifos:'tox', metformin:'sec',
  furosemide:'sec', ethacrynic:'sec', cinacalcet:'bld', thiazide:'sec', pth:'bld', amiloride:'sec', spiro:'bld', tolvaptan:'bld', ddavp:'bld', lithium:'fil', ampho:'bld',
  acei:'eff', nsaid:'aff', cni:'aff', contrast:'aff', aliskiren:'eff', terli:'aff', steroid:'bld'};
// what escapes into the urine once the site is blocked (na = salt and water, glu = glucose, h2o = water kept in the tubule,
// h2oOut = water pulled out (ADH), hco3, ca, k = potassium kept in the blood)
const ESC = {acetaz:'hco3', sglt2:'glu', mannitol:'h2o', furosemide:'na', ethacrynic:'na', thiazide:'na', amiloride:'na', spiro:'na', tolvaptan:'h2o', lithium:'h2o', ddavp:'h2oOut', trimeth:'k', cinacalcet:'ca', pth:'caIn', ampho:'h'};
const ROUTE_TXT = {
  sec:'It travels in the blood bound to albumin, so very little is filtered. Organic anion or cation transporters in the proximal straight tubule secrete it into the lumen, and the tubular fluid carries it down to where it works. This is why it fails when proximal secretion is poor (advanced CKD, low albumin, competing anions in uraemia): higher doses are needed.',
  fil:'It is small and not protein-bound, so it is filtered freely at the glomerulus and travels in the tubular fluid to its site.',
  bld:'It reaches the tubular cell from the blood side, through the peritubular capillaries and vasa recta, and acts on a receptor or channel on the basolateral side or inside the cell.',
  aff:'It acts on the afferent arteriole, the inflow vessel to the glomerulus.', eff:'It acts on the efferent arteriole, the outflow vessel from the glomerulus.',
  tox:'It is filtered and then taken up into the proximal tubular cells (by megalin endocytosis from the lumen or OAT / OCT transporters from the blood), where it builds up and injures the cell.'};
const SITE = {pct:['pct', 0, 1], pst:['pst', 0, 1], tal_m:['tal', 0, 0.5], tal_c:['tal', 0.5, 1], dct:['dct', 0, 1], ccd:['cd', 0, 0.3], omcd:['cd', 0.3, 0.55], imcd:['cd', 0.55, 1], md:['md', 0, 1], cnt:['cnt', 0, 1], aff:null, glom:null};
const FX = {group:null, on:false, phase:0, d:null, t:0, drug:[], ions:[], marks:[], saved:null, segU:null};
function uOf(p) { let best = 1e9, bu = 0; for (let i = 0; i <= 600; i++) { const u = i / 600, d = N.curve.getPointAt(u).distanceToSquared(p); if (d < best) { best = d; bu = u; } } return bu; }
function bUof(p) { let best = 1e9, bu = 0; for (let i = 0; i <= 400; i++) { const u = i / 400, d = N.bcurve.getPointAt(u).distanceToSquared(p); if (d < best) { best = d; bu = u; } } return bu; }
function segRange(stop) {
  const s = SITE[stop]; if (!s) return null; const pts = N.PATH[s[0]]; const a = uOf(pts[0]), b = uOf(pts.at(-1));
  return [a + (b - a) * s[1], a + (b - a) * s[2]];
}
function sprite(text, col = '#fff', bg = 'rgba(40,10,60,.85)') {
  const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '600 44px system-ui'; const w = Math.ceil(g.measureText(text).width) + 36; c.width = w; c.height = 64;
  g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, 64, 18) : g.rect(0, 0, w, 64); g.fill(); g.fillStyle = col; g.font = '600 44px system-ui'; g.textBaseline = 'middle'; g.fillText(text, 18, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthTest:false, transparent:true})); s.scale.set(w / 64 * 0.7, 0.7, 1); s.renderOrder = 30; s.raycast = () => {}; return s;
}
const ball = (col, r = 0.16) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({color:col, depthTest:false, transparent:true})); m.renderOrder = 25; m.raycast = () => {}; return m; };
export function stopDrugFx() {
  if (FX.group) { FX.group.parent?.remove(FX.group); FX.group = null; }
  if (FX.saved) { setNephState(FX.saved); FX.saved = null; }
  if (FX.tinted) { for (const [m, c] of FX.tinted) m.material.color.copy(c); FX.tinted = null; }
  FX.on = false;
}
export function startDrugFx(id) {
  stopDrugFx(); const d = DRUG[id]; if (!d || !N.curve) return;
  FX.d = d; FX.id = id; FX.on = true; FX.phase = 0; FX.t = 0; FX.saved = {...N.st};
  const g = new THREE.Group(); C.G.nephron.add(g); FX.group = g;
  const route = ROUTE[id] || 'bld', range = segRange(d.stop);
  FX.range = range;
  // where the drug works, as a point
  let site;
  if (route === 'aff') site = N.affPts[2].clone(); else if (route === 'eff') site = N.effPts[1].clone(); else if (d.stop === 'glom') site = N.glomC.clone(); else site = N.curve.getPointAt((range[0] + range[1]) / 2);
  FX.site = site;
  // the drug's own path in
  const bGlom = bUof(N.glomC), bEffEnd = bUof(N.effPts.at(-1)), pts = [];
  const bs = (u0, u1, n = 12) => { for (let i = 0; i <= n; i++) pts.push(N.bcurve.getPointAt(u0 + (u1 - u0) * i / n)); };
  const ts = (u0, u1, n = 18) => { for (let i = 0; i <= n; i++) pts.push(N.curve.getPointAt(u0 + (u1 - u0) * i / n)); };
  if (route === 'aff') bs(0, bUof(site) * 0.98, 14);
  else if (route === 'eff') bs(0, bUof(site), 16);
  else if (route === 'fil' || route === 'tox') { bs(0, bGlom); ts(0, range ? (route === 'tox' ? range[0] + (range[1] - range[0]) * 0.5 : (range[0] + range[1]) / 2) : 0.1); }
  else if (route === 'sec') { bs(0, bEffEnd); const pst = uOf(N.PATH.pst[1]); pts.push(N.curve.getPointAt(pst).add(V(-0.8, 0, -0.6))); ts(pst, range ? (range[0] + range[1]) / 2 : pst); }
  else { bs(0, bEffEnd); pts.push(site.clone().add(V(-1.6, 0, -1.0))); pts.push(site.clone()); }
  FX.path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const dcol = 0xc070ff;
  for (let i = 0; i < 22; i++) { const m = ball(dcol, 0.17); m.userData.u = -i * 0.045; m.userData.j = V(Math.sin(i * 2.1), Math.cos(i * 3.7), Math.sin(i * 5.3)).multiplyScalar(0.28); g.add(m); FX.drug.push(m); }
  FX.drug = g.children.slice();
  // ions (or glucose / water) at the site
  const esc = ESC[id]; FX.esc = esc; FX.ions = [];
  const icol = {na:0xffe14a, glu:0x9aff6a, h2o:0x6ac8ff, h2oOut:0x6ac8ff, hco3:0x6affd8, k:0xff9a4a, ca:0xffffff, caIn:0xffffff, h:0xff5a8a}[esc] || 0xffe14a;
  if (esc && range) for (let i = 0; i < 26; i++) { const m = ball(icol, 0.12); m.userData.u = range[0] + Math.random() * (range[1] - range[0]); m.userData.k = Math.random(); g.add(m); FX.ions.push(m); }
  // label at the site
  const lab = sprite('💊 ' + d.n.split(' (')[0], '#fff'); lab.position.copy(site).add(V(1.2, 1.0, 0.6)); g.add(lab); FX.lab = lab;
  const label2 = {na:'Na⁺ (water follows)', glu:'Glucose', h2o:'Water', h2oOut:'Water', hco3:'HCO₃⁻', k:'K⁺', ca:'Ca²⁺', caIn:'Ca²⁺', h:'H⁺'}[esc];
  if (label2) { const l2 = sprite(label2, '#111', 'rgba(255,230,120,.92)'); l2.position.copy(site).add(V(-1.6, -1.0, 0.8)); g.add(l2); FX.lab2 = l2; }
  // crossed-out transporter marks at the site
  FX.marks = []; for (let i = 0; i < 4 && range; i++) { const x = sprite('✕', '#fff', 'rgba(200,20,30,.9)'); x.scale.set(0.45, 0.45, 1); const u = range[0] + (range[1] - range[0]) * (0.2 + i * 0.2); x.position.copy(N.curve.getPointAt(u)).add(V(0.45, 0.2, 0.5)); x.visible = false; g.add(x); FX.marks.push(x); }
  setPhase(0);
}
export function setPhase(p) {
  FX.phase = p; const d = FX.d, id = FX.id; if (!d) return;
  for (const x of FX.marks) x.visible = p >= 1 && !['ddavp', 'pth', 'mannitol', 'terli'].includes(id) && !['tox'].includes(ROUTE[id]);
  // arteriole drugs change the vessels and the flow; toxins injure the cells; ADH / vaptans change the collecting duct
  const st = {...FX.saved};
  if (p >= 1) {
    if (id === 'acei' || id === 'aliskiren') { st.eff = 1.45; st.gfr = 0.85; }
    if (id === 'nsaid' || id === 'cni' || id === 'contrast') { st.aff = 0.6; st.gfr = 0.55; }
    if (id === 'terli') { st.aff = 1.2; st.gfr = 1.2; }
    if (id === 'sglt2') { st.glu = true; st.aff = 0.85; }
    if (id === 'ddavp') st.adh = 1; if (id === 'tolvaptan' || id === 'lithium') st.adh = 0;
    if (p >= 2 && (ESC[id] === 'na' || id === 'mannitol' || id === 'acetaz')) st.gfr = Math.max(st.gfr ?? 1, 1.35);   // faster tubular flow downstream
  }
  setNephState(st);
  if (FX.tinted) { for (const [m, c] of FX.tinted) m.material.color.copy(c); FX.tinted = null; }
  if (p >= 1 && ROUTE[id] === 'tox') { FX.tinted = []; for (const m of [...(N.segs.pct || []), ...(N.segs.pst || [])]) { FX.tinted.push([m, m.material.color.clone()]); m.material.color.lerp(new THREE.Color(0x5a3a2a), 0.55); } }
}
// frame update
C.on('frame', dt => {
  if (!FX.on || !FX.group || S.level !== 'nephron') return;
  FX.t += dt; const range = FX.range, ph = FX.phase;
  for (const m of FX.drug) {
    if (!m.isMesh || !m.userData.j) continue;
    m.userData.u = Math.min(1, m.userData.u + dt * (ph >= 1 ? 0.6 : 0.16)); const u = Math.max(0, m.userData.u);
    m.visible = m.userData.u >= 0; m.position.copy(FX.path.getPointAt(u)); if (u >= 1) m.position.add(m.userData.j).add(V(0, Math.sin(FX.t * 3 + m.userData.j.x * 9) * 0.05, 0));
  }
  if (FX.ions.length && range) {
    const blocked = ph >= 1, esc = FX.esc;
    for (const m of FX.ions) {
      const k = m.userData;
      if (esc === 'h2oOut' || esc === 'caIn' || (!blocked)) {
        // normal reclaiming (or the drug increases it): the particle travels a little way and then leaves through the wall
        k.u += dt * 0.02; k.out = (k.out || 0) + dt * 0.5;
        const p = N.curve.getPointAt(Math.min(1, k.u)); const leave = Math.max(0, (k.out % 1.4) - 0.6);
        m.position.copy(p).add(V(-leave * 1.6, 0, -leave * 1.2)); m.material.opacity = leave > 0.7 ? 1 - (leave - 0.7) * 3 : 1;
        if (k.out % 1.4 < dt * 0.5 + 0.001 || k.u > range[1]) { k.u = range[0] + Math.random() * (range[1] - range[0]); k.out = Math.random() * 0.4; }
      } else {
        // blocked: it stays in the tubular fluid and is carried on to the urine
        k.u += dt * (ph >= 2 ? 0.05 : 0.025); m.material.opacity = 1; if (k.u > 0.995) k.u = range[0] + Math.random() * (range[1] - range[0]) * 0.5;
        m.position.copy(N.curve.getPointAt(k.u)).add(V(Math.sin(k.k * 40 + FX.t * 2) * 0.08, 0, Math.cos(k.k * 30 + FX.t * 2) * 0.08));
      }
    }
  }
  if (FX.lab) FX.lab.material.opacity = 0.8 + 0.2 * Math.sin(FX.t * 4);
});
export const STEPS = id => {
  const d = DRUG[id]; const r = ROUTE[id] || 'bld', esc = ESC[id];
  const down = {na:'Na⁺ that would have been reclaimed here stays in the tubule and water follows it: more salt and water reach the collecting duct and the urine (natriuresis). The extra Na⁺ delivered to the collecting duct is swapped for K⁺ and H⁺, so K⁺ is lost unless the drug acts there.',
    glu:'Glucose is no longer reclaimed and spills into the urine, pulling water with it (osmotic diuresis). More Na⁺ reaches the macula densa, which constricts the afferent arteriole and lowers glomerular pressure.',
    h2o:'Water that would have left through aquaporins stays in the tubule: a large dilute urine.', h2oOut:'Aquaporin-2 channels open: water leaves the collecting duct into the salty medulla and the urine becomes small and concentrated.',
    hco3:'Filtered bicarbonate is not reclaimed: it is lost in the urine (urine pH over 7) and a non-gap acidosis follows.', k:'Less K⁺ is secreted, so potassium rises in the blood.', ca:'Less K⁺ recycling: the lumen-positive voltage falls, so less Ca²⁺ and Mg²⁺ are reclaimed between the cells.', caIn:'More Ca²⁺ is reclaimed through TRPV5 and phosphate is lost.', h:'Acid leaks back: the urine cannot be acidified.'}[esc]
    || (r === 'aff' ? 'With the afferent arteriole narrowed, less blood reaches the glomerulus: glomerular pressure and GFR fall (the filtrate flow slows).' : r === 'eff' ? 'With the efferent arteriole relaxed, blood leaves the glomerulus easily: glomerular pressure falls, so GFR dips a little but protein leak and long-term injury fall.' : r === 'tox' ? 'Injured proximal cells swell, lose their brush border and slough into the lumen as muddy brown casts: acute tubular necrosis or a Fanconi pattern (glucose, phosphate, bicarbonate and amino acids lost).' : 'See what changes in the urine and the blood below.');
  return [
    {t:'How it gets there', x:ROUTE_TXT[r], view:'whole'},
    {t:'What it does at the site', x:d.m, view:'site'},
    {t:'What follows downstream', x:down, view:'down'},
    {t:'What you see at the bedside', x:d.fx.join(' • ') + (d.ae[0] ? ` Watch for: ${d.ae[0]}.` : ''), view:'site'}];
};
