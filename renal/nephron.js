// One juxtamedullary nephron, enlarged, with its blood supply, set against the cortex / outer medulla / inner medulla
// and the interstitial osmolality gradient (about 300 -> 1200 mOsm/kg). Filtrate and blood flow as particles; drug
// sites, hormone sites and transport labels are optional overlays. Case states change it (ATN casts, crescents,
// afferent or efferent constriction, ADH effect, interstitial nephritis, pigment casts, obstruction).
import {THREE, S, G, on, U} from './core.js?v=270';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const N = {segs:{}, parts:[], flow:[], blood:[], labels:[], over:{tx:true, drug:false, horm:false}, st:{}};
export {N};
const COL = {bc:0xe9d7d0, glom:0xc0202a, aff:0xd0302a, eff:0xb02a52, pct:0xe8a06a, pst:0xe0a878, tdl:0xf0e0b8, tal_thin:0xf0dcb0, tal:0x5fa0d8, md:0x2f6fd0,
  dct:0x7fc08a, cnt:0x9fd0a0, cd:0xd9c36a, ptc:0xc85070, vr:0xb03050, vrv:0x5a3a9a, art:0xc0201a, vein:0x3c3a9a, jg:0xffb000, mes:0xb39ddb};
const PATH = {
  // filtrate path, in order
  pct:[V(-3.0, 10.1, 0.6), V(-1.6, 9.4, 1.4), V(-0.2, 10.3, 0.8), V(-1.0, 11.4, -0.6), V(-2.4, 10.6, -1.3), V(-1.6, 9.2, -1.0), V(0.0, 9.4, 0.4), V(0.9, 10.6, 1.0), V(0.4, 11.9, 0.2), V(-0.6, 11.0, 1.4), V(0.4, 8.9, 1.2), V(0.2, 7.6, 0.4)],
  pst:[V(0.2, 7.6, 0.4), V(0.1, 5.5, 0.2), V(0.0, 3.6, 0)],
  tdl:[V(0.0, 3.6, 0), V(0.0, -2, 0), V(0.05, -8, 0), V(0.25, -12.2, 0)],
  tal_thin:[V(0.25, -12.2, 0), V(0.8, -12.9, 0), V(1.4, -12.2, 0), V(1.45, -7, 0), V(1.45, -2.2, 0)],
  tal:[V(1.45, -2.2, 0), V(1.5, 2, 0), V(1.5, 6, 0), V(1.3, 9.2, -0.3), V(0.0, 11.0, -1.2)],
  md:[V(0.0, 11.0, -1.2), V(-1.3, 11.6, -1.2), V(-2.0, 11.9, -0.95)],
  dct:[V(-2.0, 11.9, -0.95), V(-1.4, 12.9, -0.3), V(0.2, 13.1, -0.9), V(0.8, 12.3, -1.7), V(1.9, 12.6, -1.0), V(2.4, 13.4, -0.3)],
  cnt:[V(2.4, 13.4, -0.3), V(3.3, 13.4, 0), V(4.0, 12.6, 0)],
  cd:[V(4.0, 12.6, 0), V(4.1, 6, 0), V(4.1, -2, 0), V(4.15, -8, 0), V(4.25, -14.2, 0)]};
const SEG = {
  bc:{n:'Bowman\'s capsule', z:'cortex'}, glom:{n:'Glomerulus (capillary tuft)', z:'cortex'}, aff:{n:'Afferent arteriole', z:'cortex'}, eff:{n:'Efferent arteriole', z:'cortex'},
  pct:{n:'Proximal convoluted tubule', z:'cortex'}, pst:{n:'Proximal straight tubule (pars recta)', z:'outer medulla'}, tdl:{n:'Thin descending limb of the loop of Henle', z:'medulla'},
  tal_thin:{n:'Thin ascending limb of the loop of Henle', z:'inner medulla'}, tal:{n:'Thick ascending limb (TAL)', z:'outer medulla and cortex'}, md:{n:'Macula densa', z:'cortex'},
  dct:{n:'Distal convoluted tubule', z:'cortex'}, cnt:{n:'Connecting tubule', z:'cortex'}, cd:{n:'Collecting duct', z:'cortex to papilla'},
  ptc:{n:'Peritubular capillaries', z:'cortex'}, vr:{n:'Vasa recta (descending, arterial)', z:'medulla'}, vrv:{n:'Vasa recta (ascending, venous)', z:'medulla'},
  art:{n:'Interlobular (cortical radial) artery', z:'cortex'}, vein:{n:'Interlobular vein', z:'cortex'}, jg:{n:'Juxtaglomerular (granular) cells', z:'cortex'}, mes:{n:'Extraglomerular mesangium (lacis cells)', z:'cortex'}};
const R = {pct:0.36, pst:0.32, tdl:0.13, tal_thin:0.14, tal:0.24, md:0.26, dct:0.27, cnt:0.28, cd:0.36};
let curve = null, cumLen = [], built = false;
function mat(c, o = 1) { return new THREE.MeshPhysicalMaterial({color:c, roughness:0.38, clearcoat:0.55, clearcoatRoughness:0.35, transparent:o < 1, opacity:o, depthWrite:o >= 1}); }
function tubeMat(c, kind) {   // tubule: epithelium speckle; PCT gets a fuzzy brush-border look
  const m = mat(c);
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
float cell = h3(floor(vL*${kind === 'pct' ? '9.0' : '7.0'})); diffuseColor.rgb *= 0.86 + 0.22*cell;`);
  };
  m.customProgramCacheKey = () => 'neph-' + kind; return m;
}
function add(mesh, k, extra = {}) { mesh.userData.part = {k:'n_' + k, n:SEG[k]?.n || k, c:'neph', ...extra}; G.nephron.add(mesh); N.parts.push(mesh); (N.segs[k] ||= []).push(mesh); return mesh; }
const tube = (pts, r, n = 80, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'centripetal'), n, r, 14, closed);
export function buildNephron() {
  if (built) return; built = true;
  // zones and the osmolality gradient (a soft backdrop behind the nephron)
  const zc = document.createElement('canvas'); zc.width = 8; zc.height = 512; const g = zc.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#2a1a1c'); gr.addColorStop(0.27, '#2c1b1e'); gr.addColorStop(0.3, '#3a1c22'); gr.addColorStop(0.55, '#4a1a26'); gr.addColorStop(1, '#6a1f36');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
  const tx = new THREE.CanvasTexture(zc); tx.colorSpace = THREE.SRGBColorSpace;
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(22, 30), new THREE.MeshBasicMaterial({map:tx, transparent:true, opacity:0.85, depthWrite:false}));
  bg.position.set(0.5, 0, -3.2); bg.raycast = () => {}; G.nephron.add(bg);
  for (const [y, c] of [[6, 0x6a8a9a], [-2, 0x6a8a9a]]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(22, 0.05), new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.6})); l.position.set(0.5, y, -3.1); l.raycast = () => {}; G.nephron.add(l); }
  // Bowman's capsule: translucent sphere opened at the vascular pole
  const bcg = new THREE.SphereGeometry(1.35, 40, 28, 0, Math.PI * 2, 0.5, Math.PI - 0.5);
  const bc = add(new THREE.Mesh(bcg, Object.assign(mat(COL.bc, 0.32), {side:THREE.DoubleSide})), 'bc'); bc.position.set(-3.6, 11.2, 0); bc.rotation.z = -0.9; bc.renderOrder = 3;
  N.glomC = V(-3.6, 11.2, 0);
  // glomerular tuft: looping capillaries
  const rnd = mulberry(11), tuft = new THREE.Group(); tuft.position.copy(N.glomC);
  const gm = mat(COL.glom);
  for (let i = 0; i < 11; i++) {
    const pts = []; const a0 = rnd() * 6.28, b0 = rnd() * 3.14;
    for (let j = 0; j < 9; j++) { const a = a0 + j * 0.8 + rnd() * 0.4, b = b0 + Math.sin(j * 1.3) * 1.2; const r = 0.35 + 0.55 * Math.sin(j / 8 * Math.PI); pts.push(V(Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r * 0.9, Math.sin(a) * Math.sin(b) * r)); }
    pts.unshift(V(0.9, 0.75, 0)); pts.push(V(0.8, 0.85, 0.15));
    const m = new THREE.Mesh(tube(pts, 0.085, 60), gm); m.userData.part = {k:'n_glom', n:SEG.glom.n, c:'neph'}; tuft.add(m); N.parts.push(m); (N.segs.glom ||= []).push(m);
  }
  G.nephron.add(tuft); N.tuft = tuft;
  // crescent (hidden unless RPGN): cells filling Bowman's space on one side
  const cr = new THREE.Mesh(new THREE.SphereGeometry(1.28, 28, 18, 2.2, 2.4, 0.3, 2.4), Object.assign(mat(0xe8b898, 0.95), {side:THREE.DoubleSide}));
  cr.position.copy(N.glomC); cr.visible = false; cr.userData.part = {k:'n_crescent', n:'Crescent (proliferating parietal cells and macrophages)', c:'neph'}; G.nephron.add(cr); N.cres = cr;
  // vessels: interlobular artery -> afferent arteriole -> tuft -> efferent arteriole -> peritubular capillaries and vasa recta
  add(new THREE.Mesh(tube([V(-7.5, 4, 0.5), V(-7.3, 9, 0.5), V(-7.1, 14, 0.4)], 0.42), mat(COL.art)), 'art');
  add(new THREE.Mesh(tube([V(-8.6, 4, -0.6), V(-8.4, 9, -0.6), V(-8.2, 14, -0.6)], 0.5), mat(COL.vein)), 'vein');
  N.affPts = [V(-7.2, 10.3, 0.45), V(-5.9, 10.6, 0.3), V(-4.6, 11.7, 0.1), V(-3.1, 11.95, 0.05)];
  N.aff = add(new THREE.Mesh(tube(N.affPts, 0.2), mat(COL.aff)), 'aff');
  N.effPts = [V(-3.0, 12.1, -0.25), V(-4.2, 12.6, -0.5), V(-5.0, 12.2, -1.0), V(-5.4, 10.0, -1.3), V(-4.6, 8.0, -1.4), V(-2.4, 7.0, -1.2)];
  N.eff = add(new THREE.Mesh(tube(N.effPts, 0.16), mat(COL.eff)), 'eff');
  const jg = add(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.09, 8, 18), mat(COL.jg)), 'jg'); jg.position.copy(N.affPts[2]).lerp(N.affPts[3], 0.5); jg.lookAt(N.affPts[3]);
  const mes = add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), mat(COL.mes)), 'mes'); mes.position.set(-2.55, 12.15, -0.55);
  // peritubular capillary net around the cortical tubules
  const pm = mat(COL.ptc, 0.85);
  for (let i = 0; i < 16; i++) {
    const y = 7.2 + i * 0.42 + rnd() * 0.2; const pts = [];
    for (let j = 0; j < 8; j++) { const a = j / 7 * Math.PI * 1.6 + i; pts.push(V(-1.2 + Math.cos(a) * (2.6 + rnd() * 0.4), y + Math.sin(j * 1.7) * 0.25, Math.sin(a) * 1.9)); }
    add(new THREE.Mesh(tube(pts, 0.05, 40), pm), 'ptc');
  }
  // vasa recta: hairpin loops alongside the loop of Henle
  for (let i = 0; i < 3; i++) {
    const x = -1.4 - i * 0.45, bottom = -6 - i * 3.0;
    add(new THREE.Mesh(tube([V(-2.4, 7.0, -1.2), V(x, 4, -0.9 - i * 0.2), V(x, bottom + 1, -0.9 - i * 0.2), V(x - 0.15, bottom, -0.9)], 0.07, 60), mat(COL.vr)), 'vr');
    add(new THREE.Mesh(tube([V(x - 0.15, bottom, -0.9), V(x - 0.32, bottom + 1, -0.8 - i * 0.2), V(x - 0.32, 4, -0.8), V(-6.5, 6.5, -0.7), V(-8.3, 6.5, -0.6)], 0.085, 60), mat(COL.vrv)), 'vrv');
  }
  // tubule
  const all = [];
  for (const k of ['pct', 'pst', 'tdl', 'tal_thin', 'tal', 'md', 'dct', 'cnt', 'cd']) {
    const pts = PATH[k]; const m = add(new THREE.Mesh(tube(pts, R[k], k === 'pct' || k === 'dct' ? 160 : 70), tubeMat(COL[k], k)), k);
    if (k === 'cd') { const g2 = m.geometry, a = g2.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), cx = 4.1 + (y < -8 ? 0.15 : 0); const s = 1 + Math.max(0, (6 - y) / 20) * 0.9; a.setX(i, cx + (a.getX(i) - cx) * s); a.setZ(i, a.getZ(i) * s); } g2.computeVertexNormals(); }
    for (const p of pts) if (!all.length || all[all.length - 1].distanceTo(p) > 1e-3) all.push(p);
  }
  // other nephrons' collecting ducts joining (to show the duct collects several nephrons)
  for (const [x, y0] of [[5.6, 11], [6.6, 4]]) add(new THREE.Mesh(tube([V(x, y0, -0.4), V(x - 0.6, y0 - 3, -0.2), V(4.3, y0 - 6, 0)], 0.25), tubeMat(COL.cnt, 'cnt')), 'cnt');
  curve = new THREE.CatmullRomCurve3([N.glomC.clone().add(V(0.4, -0.9, 0.3)), ...all], false, 'centripetal'); N.curve = curve; N.PATH = PATH;
  // casts and debris (hidden until a case turns them on)
  N.casts = new THREE.Group(); G.nephron.add(N.casts);
  // interstitial infiltrate (AIN): white cells scattered between tubules
  N.ain = new THREE.Group(); const wm = mat(0xf0f0ff);
  for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), wm); s.position.set(-4 + rnd() * 9, 4 + rnd() * 10, -1.6 + rnd() * 3); N.ain.add(s); }
  N.ain.visible = false; N.ain.traverse(o => { if (o.isMesh) o.userData.part = {k:'n_ain', n:'Interstitial inflammatory cells (lymphocytes, eosinophils)', c:'neph'}; }); G.nephron.add(N.ain);
  // flow particles
  const fg = new THREE.SphereGeometry(0.11, 8, 6);
  N.fmat = new THREE.MeshBasicMaterial({color:0xfff2a0}); N.bmat = new THREE.MeshBasicMaterial({color:0xff4040});
  for (let i = 0; i < 140; i++) { const m = new THREE.Mesh(fg, N.fmat.clone()); m.userData.u = i / 140; m.userData.g = i % 3 === 0; m.raycast = () => {}; G.nephron.add(m); N.flow.push(m); }
  N.bcurve = new THREE.CatmullRomCurve3([V(-7.2, 4.5, 0.45), V(-7.25, 10, 0.45), ...N.affPts, N.glomC, ...N.effPts, V(-1.6, 6.6, -1.0), V(-1.4, 0, -0.9), V(-1.45, -6, -0.9), V(-1.75, -6, -0.8), V(-1.7, 4, -0.8), V(-6.5, 6.5, -0.7), V(-8.3, 6.5, -0.6), V(-8.4, 12, -0.6)]);
  for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), N.bmat); m.userData.u = i / 70; m.raycast = () => {}; G.nephron.add(m); N.blood.push(m); }
  G.nephron.scale.setScalar(1);
  // camera box for every segment: centre of its own points and a distance that fits it (no more jumping to the middle)
  S.nephBox = key => {
    if (!key) return {c:[0.5, 0, 0], d:56};
    const fix = {glom:[N.glomC.toArray(), 9], bc:[N.glomC.toArray(), 7], aff:[N.affPts[2].toArray(), 7], eff:[N.effPts[2].toArray(), 8], jg:[N.affPts[2].clone().lerp(N.affPts[3], 0.5).toArray(), 4.5],
      mes:[[-2.55, 12.15, -0.55], 4.5], md:[[-1.3, 11.6, -1.2], 5], ptc:[[-1.2, 10, 0], 12], vr:[[-1.8, -2, -0.9], 30], vrv:[[-2.2, -2, -0.8], 30], art:[[-7.3, 9, 0.5], 12], vein:[[-8.4, 9, -0.6], 12]};
    if (fix[key]) return {c:fix[key][0], d:fix[key][1]};
    const pts = PATH[key]; if (!pts) return {c:[0.5, 0, 0], d:46};
    const b = new THREE.Box3().setFromPoints(pts), sz = b.getSize(new THREE.Vector3());
    return {c:b.getCenter(new THREE.Vector3()).toArray(), d:Math.max(6, Math.max(sz.x, sz.y * 0.75, sz.z) * 1.9)};
  };
  labels();
  on('frame', tick);
}
// transport, drug and hormone labels (projected by ui.js into #labels)
function labels() {
  const L = N.labels;
  const t = (p, txt, cls) => L.push({p, txt, cls});
  // transport (what each segment reabsorbs or secretes)
  t(V(-1.2, 8.4, 1.6), 'PCT: 65% Na⁺, H₂O; all glucose and amino acids; 80% HCO₃⁻; K⁺, phosphate', 'tx');
  t(V(-0.5, -6, 0.3), 'Thin descending: H₂O out (aquaporin-1), little solute', 'tx');
  t(V(2.0, 3.5, 0), 'TAL: 25% Na⁺ via NKCC2; impermeable to water (diluting segment); Ca²⁺, Mg²⁺ paracellular', 'tx');
  t(V(-1.0, 13.6, -0.6), 'DCT: 5-10% Na⁺ via NCC; Ca²⁺ (PTH)', 'tx');
  t(V(4.7, -4, 0), 'Collecting duct: Na⁺ (ENaC) for K⁺/H⁺; H₂O with ADH (AQP2); urea in inner medulla', 'tx');
  t(V(-3.6, 9.4, 0.4), 'Filtration: ~180 L/day (GFR ~125 mL/min)', 'tx');
  // drug sites
  t(V(-0.8, 10.0, 1.6), 'Acetazolamide (carbonic anhydrase), SGLT2 inhibitors, mannitol', 'drug');
  t(V(1.6, 0, 0.3), 'Loop diuretics: furosemide, bumetanide block NKCC2', 'drug');
  t(V(1.6, 13.0, -1.0), 'Thiazides block NCC', 'drug');
  t(V(4.5, 9, 0.3), 'Amiloride, triamterene (ENaC); spironolactone, eplerenone (MR); vaptans (V2)', 'drug');
  t(V(-5.4, 11.0, 0.3), 'NSAIDs, calcineurin inhibitors, contrast: afferent constriction', 'drug');
  t(V(-4.4, 12.9, -0.6), 'ACE inhibitors and ARBs: efferent dilation (GFR falls)', 'drug');
  // hormones
  t(V(-4.2, 11.6, 0.4), 'Renin from JG cells (low perfusion, low NaCl at macula densa, β1)', 'horm');
  t(V(-4.6, 12.8, -0.8), 'Angiotensin II constricts the efferent arteriole: keeps GFR up', 'horm');
  t(V(1.7, 7.5, 0), 'Macula densa senses NaCl: tubuloglomerular feedback', 'horm');
  t(V(4.6, 2, 0), 'Aldosterone: ENaC and ROMK up (Na⁺ in, K⁺ and H⁺ out)', 'horm');
  t(V(4.6, -9, 0), 'ADH (vasopressin) V2: AQP2 inserted, urine concentrated up to ~1200 mOsm', 'horm');
  t(V(-1.4, 14.2, -0.8), 'PTH: Ca²⁺ reabsorbed in DCT, phosphate excreted in PCT', 'horm');
  t(V(-8.6, 3.2, 0), 'Osmolality: cortex ~300', 'zone'); t(V(-8.6, -1.5, 0), 'Outer medulla ~600', 'zone'); t(V(-8.6, -12.5, 0), 'Inner medulla ~1200 mOsm/kg', 'zone');
}
// case state: {gfr:0..1.5, aff:0.5..1.5 (radius scale), eff, atn, gn, ain, myo, adh:0..1, sglt2, loop, obstruct}
export function setNephState(st = {}) {
  if (!built) return; N.st = st;
  N.aff.scale.setScalar(1); const af = st.aff ?? 1, ef = st.eff ?? 1;
  rescale(N.aff, N.affPts, af); rescale(N.eff, N.effPts, ef);
  N.cres.visible = !!st.gn; N.ain.visible = !!st.ain;
  N.casts.clear();
  if (st.atn || st.myo || st.rbc || st.wbc || st.cast != null) {
    const col = st.cast ?? (st.myo ? 0x5a2412 : st.rbc ? 0xa01818 : st.wbc ? 0xf0f0ff : 0x7a5a3a);   // muddy brown granular casts in ATN, pigment casts in rhabdo
    const m = new THREE.MeshPhysicalMaterial({color:col, roughness:0.8});
    for (let i = 0; i < 22; i++) { const u = 0.2 + i / 22 * 0.75; const p = curve.getPointAt(u); const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.35, 4, 8), m); s.position.copy(p); s.lookAt(curve.getPointAt(Math.min(1, u + 0.01))); s.rotateX(Math.PI / 2); s.userData.part = {k:'n_cast', n:st.myo ? 'Pigmented (myoglobin) casts' : st.rbc ? 'Red cell casts' : st.wbc ? 'White cell casts' : 'Muddy brown granular casts and sloughed tubular cells', c:'neph'}; N.casts.add(s); }
  }
  const pale = st.atn ? 0.55 : 1; for (const m of N.segs.pct || []) m.material.color.setHex(COL.pct).multiplyScalar(pale);
  const adh = st.adh ?? 0.5; for (const m of N.segs.cd || []) m.material.color.setHex(COL.cd).lerp(new THREE.Color(0x7ab0d0), Math.max(0, 0.5 - adh) * 1.6);
}
function rescale(mesh, pts, s) {
  const g = mesh.geometry; g.dispose(); mesh.geometry = tube(pts, (mesh === N.aff ? 0.2 : 0.16) * s);
}
function tick(dt) {
  if (!G.nephron.visible || !curve) return;
  const st = N.st, gfr = st.gfr ?? 1, obs = st.obstruct ? 0.08 : 1;
  const adh = st.adh ?? 0.5;
  for (const m of N.flow) {
    m.userData.u = (m.userData.u + dt * 0.035 * gfr * obs) % 1; const u = m.userData.u; m.position.copy(curve.getPointAt(u));
    // tubular fluid osmolality: iso in PCT, concentrated at the hairpin, dilute after the TAL, then concentrated in the CD with ADH
    let c = u < 0.3 ? 0.3 : u < 0.5 ? 0.3 + (u - 0.3) * 4 : u < 0.62 ? 1.1 - (u - 0.5) * 7 : u < 0.8 ? 0.25 : 0.25 + (u - 0.8) * 4.5 * adh;
    c = Math.max(0.1, Math.min(1.2, c)); m.material.color.setRGB(0.6 + c * 0.35, 0.75 + c * 0.15, 1.0 - c * 0.75);
    if (st.glu && m.userData.g && u > 0.22) m.material.color.setHex(0xffe14a);   // glucose above the SGLT threshold escapes into the urine (osmotic diuresis)
  }
  for (const m of N.blood) { m.userData.u = (m.userData.u + dt * 0.05 * Math.min(1.4, gfr + 0.2)) % 1; m.position.copy(N.bcurve.getPointAt(m.userData.u)); }
  if (N.tuft) N.tuft.scale.setScalar(1 + 0.025 * Math.sin(S.t * 7.5));
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
