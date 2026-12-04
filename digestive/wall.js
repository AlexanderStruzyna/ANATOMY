// Gut wall up close: a drawn cross-section of each part of the tube with every layer labelled, plus a magnified
// close-up of its lining (villus, gastric gland or colonic crypt). Tap a layer or feature for what it is and why it matters.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

export const LAYERS = {
  lumen:{n:'Lumen', d:'The space food passes through. Its surface area is multiplied by folds (plicae), villi and microvilli in the small bowel.'},
  epi:{n:'Epithelium', d:'The lining cells, renewed every 3 to 5 days in the small bowel (stem cells at the crypt base). Stratified squamous in the oesophagus and anal canal below the dentate line (resists abrasion); simple columnar from the cardia to the rectum (secretes and absorbs). Tight junctions seal the gaps; their failure in shock and sepsis lets bacteria translocate.'},
  lp:{n:'Lamina propria', d:'Loose connective tissue under the epithelium with capillaries, lacteals (lymph), and lots of immune cells (plasma cells making IgA, lymphocytes, macrophages). Part of the gut-associated lymphoid tissue, the largest immune organ in the body.'},
  mm:{n:'Muscularis mucosae', d:'A thin smooth muscle sheet that moves the villi and folds. It is the boundary that defines invasion: a cancer through it into the submucosa can spread to lymph nodes (T1); dysplasia above it cannot.'},
  sub:{n:'Submucosa', d:'Dense connective tissue carrying larger arteries, veins and lymphatics, and the submucosal (Meissner) nerve plexus. The strongest layer, which holds sutures in an anastomosis. Oesophageal varices are dilated submucosal veins.'},
  meiss:{n:'Submucosal (Meissner) plexus', d:'Part of the enteric nervous system (about 500 million neurons, the "second brain"). Controls secretion, local blood flow and the muscularis mucosae.'},
  circ:{n:'Inner circular muscle', d:'Smooth muscle rings that narrow the lumen. Thickened into sphincters: upper and lower oesophageal, pylorus, ileocaecal valve and internal anal sphincter. Coordinated contraction behind a bolus with relaxation ahead of it is peristalsis.'},
  auer:{n:'Myenteric (Auerbach) plexus', d:'The enteric plexus between the two muscle layers that runs motility. Lost in achalasia (oesophagus) and absent from a distal segment in Hirschsprung disease. Interstitial cells of Cajal here are the pacemakers (slow waves: about 3 a minute in the stomach, 12 in the duodenum, 8 in the ileum).'},
  long:{n:'Outer longitudinal muscle', d:'Shortens the segment and works with the circular layer in peristalsis. In the colon it is gathered into three bands, the taeniae coli.'},
  obl:{n:'Inner oblique muscle (stomach only)', d:'The stomach has a third, innermost layer of oblique fibres, which helps it churn and grind food (trituration).'},
  ser:{n:'Serosa (visceral peritoneum)', d:'A slippery mesothelial layer over intraperitoneal gut. It seals anastomoses well and is where peritonitis pain starts when inflammation reaches it.'},
  adv:{n:'Adventitia', d:'Loose connective tissue instead of serosa, around the oesophagus and retroperitoneal gut (parts of the duodenum and colon, the rectum). Without a serosa, oesophageal anastomoses leak more often and oesophageal cancer spreads outward earlier.'},
  mes:{n:'Mesentery', d:'The double fold of peritoneum that hangs the small bowel (and transverse and sigmoid colon) from the back wall and carries its arteries, veins, lymph and nerves. Now considered a single continuous organ. Twisting around it is volvulus.'},
  vr:{n:'Vasa recta', d:'Straight end arteries from the arcades that run to the bowel wall. Where they pierce the colon wall, diverticula form, which is why diverticula bleed.'},
  villi:{n:'Villi', d:'Finger-like projections about 0.5 to 1 mm tall, tallest in the duodenum and jejunum and shorter in the ileum. Each has a capillary network (to the portal vein: sugars, amino acids) and a central lacteal (to lymph: fats as chylomicrons). Flattened in coeliac disease.'},
  plica:{n:'Plicae circulares (valves of Kerckring)', d:'Permanent circular folds of mucosa and submucosa, tallest and most crowded in the jejunum, sparse in the distal ileum and absent in the colon. On X-ray they cross the whole width of the bowel (valvulae conniventes), unlike colonic haustra.'},
  brunner:{n:'Brunner glands', d:'Submucosal glands of the duodenum that make alkaline mucus to protect against acid chyme. A unique identifier of the duodenum on histology.'},
  peyer:{n:'Peyer patches', d:'Aggregated lymphoid follicles in the ileal mucosa and submucosa on the side opposite the mesentery. M cells over them sample antigens. Typhoid ulcers form here and they can lead an intussusception in children.'},
  rugae:{n:'Rugae', d:'Large folds of the gastric mucosa and submucosa that flatten as the stomach fills. Giant rugae suggest Ménétrier disease or Zollinger-Ellison syndrome.'},
  pits:{n:'Gastric pits and glands', d:'Surface pits lead to glands. In the body and fundus: parietal cells (acid and intrinsic factor), chief cells (pepsinogen), mucous neck cells and ECL cells (histamine). In the antrum: mucous cells and G cells (gastrin).'},
  crypt:{n:'Crypts (of Lieberkühn)', d:'Tubular glands between villi in the small bowel and the only glands in the colon. Stem cells at the base renew the lining; Paneth cells (small bowel) secrete antimicrobial peptides; goblet cells increase towards the colon. Crypt abscesses are typical of ulcerative colitis.'},
  taenia:{n:'Taeniae coli', d:'Three bands of longitudinal muscle along the colon. They converge at the base of the appendix (a guide to finding it) and spread out over the rectum. Shorter than the colon, they gather it into haustra.'},
  epip:{n:'Appendices epiploicae', d:'Small fat tags on the colon surface. They can twist and infarct (epiploic appendagitis), mimicking diverticulitis or appendicitis.'},
  folds:{n:'Longitudinal folds', d:'The resting oesophagus is collapsed into longitudinal folds that open as a bolus passes. Furrows and rings across them suggest eosinophilic oesophagitis.'},
  lymph:{n:'Lymphoid follicles', d:'The appendix is packed with lymphoid tissue, especially in children and young adults; lymphoid hyperplasia can block its lumen and start appendicitis.'},
  glands:{n:'Oesophageal glands', d:'Submucosal mucous glands that lubricate the bolus and help clear refluxed acid.'},
};

// lining cells shown in the close-up panel
const CELLS = {
  ent:['Enterocyte', 'Absorptive cell with a brush border of microvilli carrying lactase, sucrase and peptidases, and transporters (SGLT1, GLUT5, PepT1).'],
  gob:['Goblet cell', 'Makes mucus; increasingly common towards the colon.'],
  pan:['Paneth cell', 'At the crypt base in the small bowel; makes defensins and lysozyme.'],
  stem:['Stem cell (LGR5)', 'At the crypt base; renews the whole lining every few days, which is why chemotherapy and radiation cause mucositis.'],
  ee:['Enteroendocrine cell', 'Releases hormones: gastrin (G), CCK (I), secretin (S), GIP (K), GLP-1 and PYY (L), serotonin (enterochromaffin, the source of carcinoid tumours).'],
  par:['Parietal cell', 'Makes HCl through the H+/K+ ATPase (stimulated by histamine, gastrin and acetylcholine; blocked by PPIs) and intrinsic factor for B12.'],
  chief:['Chief cell', 'Makes pepsinogen, activated to pepsin by acid, and gastric lipase.'],
  muc:['Surface mucous cell', 'Covers the stomach with a bicarbonate-rich mucus gel that keeps the surface near neutral pH.'],
  sq:['Squamous cell', 'Layers of flat cells that resist abrasion; replaced by columnar cells in Barrett oesophagus.'],
  lac:['Lacteal', 'Blind-ended lymph vessel in the villus core that takes up chylomicrons; milky after a fatty meal.'],
  cap:['Capillary loop', 'Takes absorbed sugars, amino acids and short-chain fats to the portal vein.'],
};

export const SEGS = {
  eso:{n:'Oesophagus', lin:'sq', layers:['lumen', 'epi', 'lp', 'mm', 'sub', 'meiss', 'glands', 'circ', 'auer', 'long', 'adv'], folds:6, villi:0, outer:'adv',
    note:'Stratified squamous lining, no serosa. Upper third skeletal muscle, lower third smooth, middle mixed. The lower sphincter is a thickening of the circular layer.'},
  sto:{n:'Stomach (body)', lin:'gastric', layers:['lumen', 'rugae', 'pits', 'epi', 'lp', 'mm', 'sub', 'meiss', 'obl', 'circ', 'auer', 'long', 'ser'], rugae:9, obl:true, outer:'ser',
    note:'Rugae, gastric pits and glands, and three muscle layers (oblique, circular, longitudinal). The pylorus is a thick ring of circular muscle.'},
  duo:{n:'Duodenum', lin:'villus', layers:['lumen', 'plica', 'villi', 'crypt', 'epi', 'lp', 'mm', 'sub', 'brunner', 'meiss', 'circ', 'auer', 'long', 'adv'], plicae:10, villi:1, brunner:true, outer:'adv',
    note:'Tall villi, plicae begin, and Brunner glands in the submucosa. Mostly retroperitoneal (adventitia), except the first 2 to 3 cm of the bulb.'},
  jej:{n:'Jejunum', lin:'villus', layers:['lumen', 'plica', 'villi', 'crypt', 'epi', 'lp', 'mm', 'sub', 'meiss', 'circ', 'auer', 'long', 'ser', 'mes', 'vr'], plicae:14, villi:1, mes:true, outer:'ser',
    note:'Thick wall, wide lumen, tall crowded plicae (feathery on contrast studies), long villi. Long vasa recta from one or two rows of arcades and little mesenteric fat.'},
  ile:{n:'Ileum', lin:'villus', layers:['lumen', 'plica', 'villi', 'crypt', 'epi', 'lp', 'mm', 'sub', 'peyer', 'meiss', 'circ', 'auer', 'long', 'ser', 'mes', 'vr'], plicae:6, villi:0.65, peyer:true, mes:true, outer:'ser',
    note:'Thinner wall, fewer and lower plicae, shorter villi, Peyer patches. Short vasa recta from many rows of arcades and more mesenteric fat.'},
  col:{n:'Colon', lin:'crypt', layers:['lumen', 'crypt', 'epi', 'lp', 'mm', 'sub', 'meiss', 'circ', 'auer', 'long', 'taenia', 'ser', 'epip'], taeniae:true, outer:'ser',
    note:'No villi and no plicae: a flat surface of straight crypts full of goblet cells. Longitudinal muscle in three taeniae, fat tags (appendices epiploicae) and haustra.'},
  app:{n:'Appendix', lin:'crypt', layers:['lumen', 'crypt', 'epi', 'lp', 'lymph', 'mm', 'sub', 'circ', 'auer', 'long', 'ser', 'mes'], lymph:true, small:true, mes:true, outer:'ser',
    note:'A narrow lumen ringed by lymphoid follicles; the taeniae merge into a complete longitudinal coat. The mesoappendix carries the appendicular artery, an end artery.'},
  rec:{n:'Rectum', lin:'crypt', layers:['lumen', 'crypt', 'epi', 'lp', 'mm', 'sub', 'meiss', 'circ', 'auer', 'long', 'adv'], outer:'adv',
    note:'Colonic-type crypts; the taeniae spread into a continuous longitudinal coat; mostly no serosa (the lower two thirds sit below the peritoneum). Three transverse folds (valves of Houston).'},
};

const COL = {lumen:'#120c0c', epi:'#f2a7a0', lp:'#e98b86', mm:'#c4554f', sub:'#f3d9c8', circ:'#b8433d', auer:'#ffd166', long:'#9c3530', obl:'#cc5a4c', ser:'#e9e3f0', adv:'#d9c7a8', meiss:'#ffd166',
  brunner:'#f7e7a8', peyer:'#a8c8f0', taenia:'#7f2a26', epip:'#f2d27a', mes:'#f4e2b0', vr:'#d0302a', lymph:'#a8c8f0', glands:'#f7e7a8', villi:'#f2a7a0', plica:'#f2a7a0', rugae:'#f2a7a0', pits:'#f2a7a0', crypt:'#f2a7a0', folds:'#f2a7a0'};

function ring(cx, cy, r0, r1, f0 = () => 0, f1 = () => 0, n = 180) {   // closed ring between two wavy radii
  let a = '', b = '';
  for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, ra = r1 + f1(t), rb = r0 + f0(t); a += `${i ? 'L' : 'M'}${(cx + ra * Math.cos(t)).toFixed(1)},${(cy + ra * Math.sin(t)).toFixed(1)}`; b = `L${(cx + rb * Math.cos(t)).toFixed(1)},${(cy + rb * Math.sin(t)).toFixed(1)}` + b; }
  return a + 'Z M' + b.slice(1) + 'Z';
}
function disc(cx, cy, r, f = () => 0, n = 180) { let a = ''; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, rr = r + f(t); a += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`; } return a + 'Z'; }

export function wallSVG(k) {
  const g = SEGS[k], cx = 170, cy = 170, sc = g.small ? 0.8 : 1;
  const R = {mu0:62 * sc, mu1:86 * sc, mm:89 * sc, sub:110 * sc, obl:g.obl ? 120 * sc : 110 * sc, circ:(g.obl ? 136 : 128) * sc, long:(g.obl ? 148 : 140) * sc, out:(g.obl ? 152 : 144) * sc};
  // surface relief of the lining
  const relief = g.folds ? t => -18 * Math.max(0, Math.cos(t * g.folds)) ** 3 : g.rugae ? t => -16 * Math.max(0, Math.sin(t * g.rugae)) ** 2 : g.plicae ? t => -(g.plicae > 8 ? 20 : 12) * Math.max(0, Math.sin(t * g.plicae)) ** 4 : () => 0;
  const subRelief = g.rugae || g.plicae ? t => relief(t) * 0.85 : g.folds ? t => relief(t) * 0.7 : () => 0;
  const P = [];
  const layer = (id, d, extra = '') => P.push(`<path d="${d}" fill="${COL[id]}" data-l="${id}" fill-rule="evenodd" ${extra}/>`);
  if (g.mes) { const w = 0.22; P.push(`<path d="M${cx + R.out * Math.cos(Math.PI / 2 - w)},${cy + R.out * Math.sin(Math.PI / 2 - w)} L${cx + 40},${cy + 175} L${cx - 40},${cy + 175} L${cx + R.out * Math.cos(Math.PI / 2 + w)},${cy + R.out * Math.sin(Math.PI / 2 + w)}Z" fill="${COL.mes}" data-l="mes"/>`);
    for (const dx of [-24, -8, 8, 24]) P.push(`<path d="M${cx + dx * 1.3},${cy + 175} Q${cx + dx},${cy + R.out + 18} ${cx + dx * 0.8},${cy + R.out - 4}" stroke="${COL.vr}" stroke-width="3" fill="none" data-l="vr"/>`); }
  layer(g.outer, ring(cx, cy, R.long, R.out));
  layer('long', ring(cx, cy, R.circ, R.long));
  if (g.taeniae) for (const a of [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6]) P.push(`<ellipse cx="${cx + (R.long + 4) * Math.cos(a)}" cy="${cy + (R.long + 4) * Math.sin(a)}" rx="20" ry="9" transform="rotate(${a * 180 / Math.PI + 90} ${cx + (R.long + 4) * Math.cos(a)} ${cy + (R.long + 4) * Math.sin(a)})" fill="${COL.taenia}" data-l="taenia"/>`);
  if (g.taeniae) for (const a of [0.9, 2.6, 4.4, 5.6]) { const x = cx + (R.out + 12) * Math.cos(a), y = cy + (R.out + 12) * Math.sin(a); P.push(`<ellipse cx="${x}" cy="${y}" rx="13" ry="8" transform="rotate(${a * 57.3} ${x} ${y})" fill="${COL.epip}" data-l="epip"/>`); }
  layer('circ', ring(cx, cy, R.obl, R.circ));
  for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, r = (R.circ + 1); P.push(`<circle cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" r="2.6" fill="${COL.auer}" data-l="auer"/>`); }
  if (g.obl) layer('obl', ring(cx, cy, R.sub, R.obl));
  layer('sub', disc(cx, cy, R.sub - (g.rugae || g.plicae ? 0 : 0), () => 0) + ' ' + disc(cx, cy, R.mm, subRelief), '');
  if (g.brunner) for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16 * Math.PI * 2, r = R.mm + 10; P.push(`<ellipse cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" rx="6" ry="4" fill="${COL.brunner}" stroke="#c9b060" data-l="brunner"/>`); }
  if (g.peyer) for (const t of [-1.2, -1.57, -1.94]) { const r = R.mm + 4; P.push(`<ellipse cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" rx="13" ry="9" fill="${COL.peyer}" stroke="#6a8ac0" data-l="peyer"/>`); }
  if (k === 'eso') for (let i = 0; i < 10; i++) { const t = (i + 0.3) / 10 * Math.PI * 2, r = R.mm + 12; P.push(`<circle cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" r="4" fill="${COL.glands}" stroke="#c9b060" data-l="glands"/>`); }
  for (let i = 0; i < 18; i++) { const t = (i + 0.7) / 18 * Math.PI * 2, r = R.mm + 6 + subRelief(t); P.push(`<circle cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" r="1.8" fill="${COL.meiss}" data-l="meiss"/>`); }
  layer('mm', ring(cx, cy, R.mu1, R.mm, relief, subRelief));
  // mucosa: lamina propria with epithelium on the surface; villi as fingers
  const vil = g.villi ? t => g.villi * 7 * Math.max(0, Math.sin(t * 90)) : g.lin === 'crypt' ? () => 0 : g.lin === 'gastric' ? t => 2 * Math.max(0, Math.sin(t * 70)) : () => 0;
  layer('lp', ring(cx, cy, R.mu0 + 4, R.mu1, t => relief(t) * 1.05 - vil(t), relief));
  P.push(`<path d="${disc(cx, cy, R.mu0 + 4, t => relief(t) * 1.05 - vil(t))}" fill="none" stroke="${COL.epi}" stroke-width="${g.lin === 'sq' ? 7 : 3}" data-l="epi"/>`);
  if (g.lymph) for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9 * Math.PI * 2, r = R.mu1 - 9; P.push(`<circle cx="${(cx + r * Math.cos(t)).toFixed(1)}" cy="${(cy + r * Math.sin(t)).toFixed(1)}" r="9" fill="${COL.lymph}" stroke="#6a8ac0" data-l="lymph"/>`); }
  P.push(`<path d="${disc(cx, cy, R.mu0 + 2, t => relief(t) * 1.05 - vil(t))}" fill="${COL.lumen}" data-l="lumen"/>`);
  // label callouts on the right
  const callouts = g.layers.filter(id => !['lumen'].includes(id)).slice(0, 16);
  const yStep = 330 / callouts.length;
  const anchor = id => { const t = -0.9 + 1.8 * (callouts.indexOf(id) / Math.max(1, callouts.length - 1));
    const r = {epi:R.mu0 + 4, lp:R.mu1 - 6, mm:R.mm - 1, sub:R.sub - 8, meiss:R.mm + 6, circ:(R.obl + R.circ) / 2, auer:R.circ + 1, long:(R.circ + R.long) / 2, obl:(R.sub + R.obl) / 2, ser:R.out - 2, adv:R.out - 2,
      brunner:R.mm + 10, peyer:R.mm + 4, taenia:R.long + 4, epip:R.out + 12, mes:R.out + 20, vr:R.out + 10, villi:R.mu0 + 6, plica:R.mu0 + 12, rugae:R.mu0 + 10, pits:R.mu0 + 5, crypt:R.mu1 - 10, folds:R.mu0 + 10, lymph:R.mu1 - 9, glands:R.mm + 12}[id] || R.mu1;
    if (id === 'mes' || id === 'vr') return [cx + 10, cy + R.out + 20];
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  const L = callouts.map((id, i) => { const [ax, ay] = anchor(id), y = 12 + i * yStep + yStep / 2; return `<g class="co" data-l="${id}"><path d="M${ax.toFixed(1)},${ay.toFixed(1)} L352,${y.toFixed(1)} L360,${y.toFixed(1)}" stroke="#9fd8e8" stroke-width="0.8" fill="none" opacity="0.7"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="2" fill="#9fd8e8"/><text x="364" y="${(y + 4).toFixed(1)}" fill="#e6eef4" font-size="11.5">${esc(LAYERS[id]?.n || id)}</text></g>`; }).join('');
  return `<svg viewBox="0 0 560 360" role="img" aria-label="${esc(g.n)} cross-section" font-family="system-ui,sans-serif" style="width:100%;height:auto;display:block">${P.join('')}${L}</svg>`;
}

// magnified lining: villus with crypt, gastric gland, colonic crypt or squamous lining
export function liningSVG(k) {
  const g = SEGS[k], lin = g.lin, P = [], lab = [];
  const tag = (x, y, id, t, tx) => { lab.push(`<g class="co" data-c="${id}"><path d="M${x},${y} L${tx},${t}" stroke="#9fd8e8" stroke-width="0.8"/><circle cx="${x}" cy="${y}" r="2" fill="#9fd8e8"/><text x="${tx + 4}" y="${t + 4}" fill="#e6eef4" font-size="11">${esc(CELLS[id][0])}</text></g>`); };
  if (lin === 'villus') {
    const h = 150 * (g.villi || 1);
    P.push(`<path d="M60,240 C60,${240 - h} 140,${240 - h} 140,240 Z" fill="#f2a7a0" stroke="#d97f78" stroke-width="2"/>`);
    P.push(`<path d="M100,236 L100,${250 - h}" stroke="#f8f0d0" stroke-width="7" stroke-linecap="round"/>`);
    P.push(`<path d="M80,236 C78,${250 - h} 122,${250 - h} 120,236" stroke="#d0302a" stroke-width="2.5" fill="none"/>`);
    for (let i = 0; i < 9; i++) { const yy = 230 - i * (h - 20) / 9; P.push(`<rect x="${i % 2 ? 128 : 64}" y="${yy}" width="8" height="10" rx="2" fill="${i === 3 ? '#fff' : '#f6c2bc'}" stroke="#c97a74"/>`); }
    P.push(`<path d="M150,240 L150,320 C150,335 175,335 175,320 L175,240" fill="#e98b86" stroke="#c4554f" stroke-width="2"/>`);
    P.push(`<circle cx="162" cy="322" r="5" fill="#ffd166"/><circle cx="156" cy="312" r="4" fill="#a8e0a8"/>`);
    tag(132, 200, 'ent', 60, 200); tag(68, 196, 'gob', 90, 200); tag(100, 180, 'lac', 120, 200); tag(84, 200, 'cap', 150, 200); tag(162, 322, 'pan', 300, 200); tag(156, 312, 'stem', 270, 200); tag(172, 280, 'ee', 240, 200);
  } else if (lin === 'gastric') {
    P.push(`<rect x="40" y="40" width="150" height="20" fill="#f2a7a0"/>`);
    for (const x of [70, 140]) { P.push(`<path d="M${x},60 L${x},300 C${x},315 ${x + 26},315 ${x + 26},300 L${x + 26},60" fill="#f6c2bc" stroke="#c4554f" stroke-width="2"/>`);
      for (let y = 90; y < 300; y += 22) P.push(`<circle cx="${x + (y % 44 ? 2 : 24)}" cy="${y}" r="5" fill="${y < 160 ? '#f9e0d0' : y < 240 ? '#ff9a60' : '#9fb8e0'}"/>`); }
    tag(80, 50, 'muc', 50, 210); tag(72, 200, 'par', 110, 210); tag(72, 270, 'chief', 170, 210); tag(164, 290, 'ee', 230, 210);
  } else if (lin === 'crypt') {
    P.push(`<rect x="30" y="40" width="190" height="16" fill="#f2a7a0"/>`);
    for (const x of [50, 110, 170]) { P.push(`<path d="M${x},56 L${x},290 C${x},305 ${x + 26},305 ${x + 26},290 L${x + 26},56" fill="#f6c2bc" stroke="#c4554f" stroke-width="2"/>`);
      for (let y = 80; y < 280; y += 20) P.push(`<ellipse cx="${x + (y % 40 ? 3 : 23)}" cy="${y}" rx="4" ry="7" fill="#fff" stroke="#cfcfcf"/>`); P.push(`<circle cx="${x + 13}" cy="293" r="4" fill="#a8e0a8"/>`); }
    tag(53, 100, 'gob', 60, 230); tag(150, 48, 'ent', 120, 230); tag(63, 293, 'stem', 180, 230); tag(196, 250, 'ee', 240, 230);
  } else {
    for (let i = 0; i < 9; i++) P.push(`<rect x="40" y="${50 + i * 22}" width="200" height="${18 + i * 0.5}" rx="${9 - i}" fill="${i < 3 ? '#f9d7d2' : i < 7 ? '#f2a7a0' : '#e0807a'}" stroke="#c97a74"/>`);
    P.push(`<rect x="40" y="250" width="200" height="40" fill="#e98b86"/>`);
    tag(140, 60, 'sq', 60, 250); tag(140, 240, 'stem', 160, 250);
  }
  return `<svg viewBox="0 0 400 340" role="img" aria-label="Lining close-up" font-family="system-ui,sans-serif" style="width:100%;height:auto;display:block;background:#0b0f14;border-radius:8px">${P.join('')}${lab.join('')}</svg>`;
}

export function wallPanel(host, k0 = 'jej') {
  let k = k0;
  const draw = () => {
    const g = SEGS[k];
    host.innerHTML = `<div class="seg" style="flex-wrap:wrap">${Object.entries(SEGS).map(([id, s]) => `<button class="btn sm" data-w="${id}" aria-pressed="${id === k}">${esc(s.n.replace(' (body)', ''))}</button>`).join('')}</div>
      <p class="small">${esc(g.note)} Tap any layer or label.</p><div class="wsvg">${wallSVG(k)}</div><div class="note" id="wInfo"></div>
      <h3>Lining close-up</h3><div class="wsvg">${liningSVG(k)}</div><div class="note" id="wCell"></div>
      <p class="credit">Schematic drawings, not to scale.</p>`;
    host.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { k = b.dataset.w; draw(); });
    host.querySelectorAll('[data-l]').forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('click', ev => { ev.stopPropagation(); const l = LAYERS[e.dataset.l]; if (l) host.querySelector('#wInfo').innerHTML = `<b>${esc(l.n)}:</b> ${esc(l.d)}`; }); });
    host.querySelectorAll('[data-c]').forEach(e => { e.style.cursor = 'pointer'; e.addEventListener('click', () => { const c = CELLS[e.dataset.c]; host.querySelector('#wCell').innerHTML = `<b>${esc(c[0])}:</b> ${esc(c[1])}`; }); });
  };
  draw();
}
export const SEG_OF = r => /esophagus/i.test(r) ? 'eso' : /stomach|Fundus|Antrum|Pylorus|Cardia/i.test(r) ? 'sto' : /Duodenum/.test(r) ? 'duo' : /jejunum/i.test(r) ? 'jej' : /ileum/i.test(r) ? 'ile' : /Appendix/.test(r) ? 'app' : /Rectum|Anal/.test(r) ? 'rec' : /colon|Caecum|flexure/i.test(r) ? 'col' : null;
