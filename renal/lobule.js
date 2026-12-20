// The in-between zoom: one renal lobe sliced open, from the capsule to the papilla, between the kidney cut and the
// single nephron. Shows the cortical labyrinth and medullary rays, outer and inner medulla, papilla with the area
// cribrosa and its minor calyx, the vessels (interlobar -> arcuate -> interlobular -> afferent -> glomeruli; vasa recta),
// a superficial (short-loop) and a juxtamedullary (long-loop) nephron, and collecting ducts merging into papillary ducts.
import {THREE, S, G, on} from './core.js?v=170';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const L = {labels:[], built:false, parts:[]};
const tube = (pts, r, n = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n, r, 10, false);
function mat(c, o = 1, extra = {}) { return new THREE.MeshPhysicalMaterial({color:c, roughness:0.45, clearcoat:0.4, transparent:o < 1, opacity:o, depthWrite:o >= 1, side:o < 1 ? THREE.DoubleSide : THREE.FrontSide, ...extra}); }
function add(m, k, n, grp = G.lobule) { m.userData.part = {k:'l_' + k, n, c:'lob'}; grp.add(m); L.parts.push(m); return m; }
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// pyramid half-width at height y (wide at the corticomedullary junction y=6, narrowing to the papilla tip y=-9)
const hw = y => y >= 6 ? 6.2 : y <= -9 ? 0.3 : 0.6 + 5.6 * Math.pow((y + 9) / 15, 1.25);
export function buildLobule() {
  if (L.built) return; L.built = true;
  const g = G.lobule, rnd = rng(7);
  // tissue blocks (translucent so the tubules inside show)
  const zT = 1.6;
  const shape = (ys, f) => { const s = new THREE.Shape(); s.moveTo(-f(ys[0]), ys[0]); for (let i = 0; i <= 30; i++) { const y = ys[0] + (ys[1] - ys[0]) * i / 30; s.lineTo(f(y), y); } for (let i = 30; i >= 0; i--) { const y = ys[0] + (ys[1] - ys[0]) * i / 30; s.lineTo(-f(y), y); } return s; };
  const slab = (s, c, o, k, n) => { const geo = new THREE.ExtrudeGeometry(s, {depth:zT * 2, bevelEnabled:false, curveSegments:24}); geo.translate(0, 0, -zT); const m = add(new THREE.Mesh(geo, mat(c, o)), k, n); m.renderOrder = 1; return m; };
  slab(shape([-9.2, 0], hw), 0x8a2a3a, 0.22, 'im', 'Inner medulla and papilla');
  slab(shape([0, 6], hw), 0x6a1a26, 0.2, 'om', 'Outer medulla');
  { const s = new THREE.Shape(); s.moveTo(-8.4, 6); s.lineTo(8.4, 6); s.lineTo(8.4, 12); s.lineTo(-8.4, 12); s.closePath(); slab(s, 0x9a3a30, 0.16, 'cortex', 'Cortex (cortical labyrinth)'); }
  // renal columns (of Bertin) beside the pyramid
  for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(sx * 6.25, 6); for (let i = 0; i <= 20; i++) { const y = 6 - 13 * i / 20; s.lineTo(sx * (hw(y) + 0.1), y); } s.lineTo(sx * 8.4, -7); s.lineTo(sx * 8.4, 6); slab(s, 0x9a3a30, 0.12, 'column', 'Renal column (of Bertin)'); }
  // capsule
  const cap = add(new THREE.Mesh(new THREE.BoxGeometry(17, 0.22, zT * 2 + 0.2), mat(0xd8c0b0, 0.7)), 'caps', 'Renal capsule'); cap.position.set(0, 12.12, 0);
  // minor calyx cup round the papilla
  const cup = add(new THREE.Mesh(new THREE.SphereGeometry(2.3, 32, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), mat(0xf0d6c4, 0.45)), 'calyx', 'Minor calyx'); cup.position.set(0, -8.0, 0);
  // stripe line between outer and inner stripe of the outer medulla
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(13, 0.05), new THREE.MeshBasicMaterial({color:0x8aa0b0, transparent:true, opacity:0.5})); stripe.position.set(0, 3.6, zT + 0.02); stripe.raycast = () => {}; g.add(stripe);
  // ---------- vessels ----------
  const A = mat(0xc0201a), Vn = mat(0x3c3a9a);
  for (const sx of [-1, 1]) {
    add(new THREE.Mesh(tube([V(sx * 7.3, -7, 0.4), V(sx * 7.2, -1, 0.4), V(sx * 7.0, 5.6, 0.4)], 0.32), A), 'interlobarA', 'Interlobar artery');
    add(new THREE.Mesh(tube([V(sx * 7.8, -7, -0.6), V(sx * 7.7, -1, -0.6), V(sx * 7.5, 5.6, -0.6)], 0.38), Vn), 'interlobarV', 'Interlobar vein');
  }
  add(new THREE.Mesh(tube([V(-7.0, 5.6, 0.4), V(-3, 6.25, 0.5), V(0, 6.35, 0.5), V(3, 6.25, 0.5), V(7.0, 5.6, 0.4)], 0.26, 80), A), 'arcA', 'Arcuate artery');
  add(new THREE.Mesh(tube([V(-7.5, 5.6, -0.6), V(-3, 6.2, -0.7), V(0, 6.3, -0.7), V(3, 6.2, -0.7), V(7.5, 5.6, -0.6)], 0.3, 80), Vn), 'arcV', 'Arcuate vein');
  const glomM = mat(0xc0202a), affM = mat(0xd0402a), effM = mat(0xb02a52);
  L.gloms = [];
  for (const x of [-6, -2.6, 2.6, 6]) {
    add(new THREE.Mesh(tube([V(x, 6.3, 0.5), V(x + 0.1, 9, 0.5), V(x, 11.9, 0.5)], 0.13), A), 'ilA', 'Interlobular (cortical radial) artery');
    add(new THREE.Mesh(tube([V(x + 0.45, 6.25, -0.7), V(x + 0.5, 9, -0.7), V(x + 0.45, 11.9, -0.7)], 0.15), Vn), 'ilV', 'Interlobular vein');
    for (let i = 0; i < 5; i++) {
      const y = 6.9 + i * 1.05 + rnd() * 0.3, sd = (i % 2 ? 1 : -1), gp = V(x + sd * (0.75 + rnd() * 0.3), y + 0.25, 0.2 + rnd() * 0.4);
      add(new THREE.Mesh(tube([V(x, y, 0.5), gp.clone().lerp(V(x, y, 0.5), 0.5).add(V(0, 0.12, 0)), gp], 0.05, 10), affM), 'aff', 'Afferent arteriole');
      const gl = add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), glomM), 'glom', i === 0 ? 'Juxtamedullary glomerulus' : 'Glomerulus (renal corpuscle)'); gl.position.copy(gp); L.gloms.push(gl);
      add(new THREE.Mesh(tube([gp, gp.clone().add(V(sd * 0.4, 0.3, -0.4)), gp.clone().add(V(sd * 0.2, 0.7, -0.8))], 0.04, 10), effM), 'eff', 'Efferent arteriole to peritubular capillaries');
    }
  }
  // peritubular capillary haze in the cortex and vasa recta bundles in the medulla
  const ptc = mat(0xc85070, 0.5);
  for (let i = 0; i < 26; i++) { const y = 6.6 + rnd() * 5.2, x0 = -8 + rnd() * 16; const pts = []; for (let j = 0; j < 6; j++) pts.push(V(x0 + j * 0.5, y + Math.sin(j * 1.9 + i) * 0.25, -1 + rnd() * 2)); add(new THREE.Mesh(tube(pts, 0.025, 24), ptc), 'ptc', 'Peritubular capillaries'); }
  const vrA = mat(0xb03050), vrV = mat(0x5a3a9a);
  for (const bx of [-3.6, 3.6]) for (let i = 0; i < 4; i++) {
    const x = bx + (i - 1.5) * 0.18, bot = -1 - i * 1.8 - (bx > 0 ? 3 : 0);
    add(new THREE.Mesh(tube([V(bx * 0.6, 6.5, -0.3), V(x, 4, -0.3), V(x, bot + 0.6, -0.3), V(x + 0.12, bot, -0.3)], 0.045, 40), vrA), 'vr', 'Vasa recta (descending)');
    add(new THREE.Mesh(tube([V(x + 0.12, bot, -0.3), V(x + 0.24, bot + 0.6, -0.4), V(x + 0.3, 4, -0.4), V(bx * 0.75, 6.2, -0.6)], 0.055, 40), vrV), 'vrv', 'Vasa recta (ascending)');
  }
  // ---------- tubules ----------
  const PT = mat(0xe8a06a), TH = mat(0xf0e0b8), TAL = mat(0x5fa0d8), DCT = mat(0x7fc08a), CD = mat(0xd9c36a);
  const nephron = (gp, loopBot, rayX, cdX, k, n, sc) => {
    const s = Math.sign(rayX - gp.x) || 1;
    const pct = []; for (let i = 0; i <= 10; i++) { const a = i * 1.1; pct.push(V(gp.x + s * (0.4 + 0.35 * Math.sin(a)) + s * i * 0.05, gp.y - 0.35 + 0.35 * Math.cos(a) - i * 0.05, 0.3 * Math.sin(a * 1.3))); }
    const last = pct[pct.length - 1];
    add(new THREE.Mesh(tube(pct, 0.11 * sc, 80), PT), k + '_pct', n + ': proximal convoluted tubule');
    add(new THREE.Mesh(tube([last, V(rayX - 0.25, last.y - 0.4, 0.1), V(rayX - 0.25, 5.2, 0.1), V(rayX - 0.25, 4.1, 0)], 0.1 * sc), PT), k + '_pst', n + ': proximal straight tubule (in the medullary ray)');
    add(new THREE.Mesh(tube([V(rayX - 0.25, 4.1, 0), V(rayX - 0.25, loopBot + 1.2, 0), V(rayX - 0.12, loopBot, 0), V(rayX + 0.05, loopBot + 0.5, 0)], 0.05 * sc, 60), TH), k + '_thin', n + ': thin limbs of the loop of Henle');
    add(new THREE.Mesh(tube([V(rayX + 0.05, loopBot + 0.5, 0), V(rayX + 0.1, Math.min(4.1, loopBot + 3), 0), V(rayX + 0.12, 6.5, 0), V(rayX + 0.1, gp.y - 0.4, -0.2), V(gp.x + s * 0.3, gp.y - 0.1, -0.35)], 0.08 * sc, 60), TAL), k + '_tal', n + ': thick ascending limb (ends at the macula densa)');
    const dc = [V(gp.x + s * 0.3, gp.y - 0.1, -0.35)]; for (let i = 1; i <= 6; i++) dc.push(V(gp.x + s * (0.3 + i * 0.14), gp.y + 0.35 + 0.25 * Math.sin(i * 1.6), -0.35 - 0.2 * Math.cos(i)));
    dc.push(V(cdX, gp.y + 0.55, -0.1));
    add(new THREE.Mesh(tube(dc, 0.085 * sc, 50), DCT), k + '_dct', n + ': distal convoluted and connecting tubule');
  };
  nephron(V(-2.0, 11.0, 0.3), 3.0, -0.9, -0.55, 'sup', 'Superficial (cortical) nephron, short loop', 1);
  nephron(V(1.95, 6.9, 0.3), -7.6, 1.0, 0.55, 'jux', 'Juxtamedullary nephron, long loop', 1.15);
  // collecting ducts: several per medullary ray, merging down to papillary ducts
  const cds = [-4.4, -3.0, -0.55, 0.55, 3.0, 4.4];
  for (const x of cds) {
    const xe = x * 0.12;
    add(new THREE.Mesh(tube([V(x, 11.7, -0.1), V(x, 8, -0.1), V(x * 0.85, 3, -0.1), V(x * 0.45, -3, -0.1), V(xe * 2, -7, -0.05), V(xe, -9.1, 0)], 0.1, 70), CD), 'cd', 'Collecting duct');
  }
  for (const x of [-0.25, 0.25]) add(new THREE.Mesh(tube([V(x, -6.5, 0), V(x, -9.25, 0)], 0.17), CD), 'bell', 'Papillary duct (of Bellini)');
  // area cribrosa: the openings on the papilla tip
  const hole = new THREE.MeshBasicMaterial({color:0x2a1a10});
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, r = rnd() * 0.42; const h = add(new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), hole), 'cribrosa', 'Area cribrosa (papillary duct openings)'); h.position.set(Math.cos(a) * r, -9.25, Math.sin(a) * r); h.rotation.x = Math.PI / 2; }
  // one lobule outlined: the medullary ray and the nephrons draining to it, between two interlobular arteries
  const lob = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 5.6, zT * 2 + 0.1)), new THREE.LineBasicMaterial({color:0x7fd3e6, transparent:true, opacity:0.75}));
  lob.position.set(0, 9.1, 0); g.add(lob); L.lobBox = lob;
  const ray = add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.7, zT * 2 - 0.2), mat(0xe0c080, 0.12)), 'ray', 'Medullary ray'); ray.position.set(0, 9.0, 0);
  labels();
  S.lobBox = key => key ? (BOX[key] || {c:[0, 2, 0], d:40}) : {c:[0, 1.2, 0], d:33};
}
const BOX = {cortex:{c:[0, 9.2, 0], d:16}, med:{c:[0, -1.5, 0], d:24}, pap:{c:[0, -8, 0], d:9}, jga:{c:[2.0, 7.0, 0], d:5.5}, vr:{c:[0, 0, 0], d:28}};
function labels() {
  const MINOR = /Capsule|stripe|loop|cribrosa|Vasa|Interlobular|Arcuate|labyrinth|column/;
  const t = (p, txt, cls = '') => L.labels.push({p, txt, cls, minor:MINOR.test(txt)});
  t(V(-5.5, 12.6, 1.8), 'Capsule'); t(V(-5, 10.6, 1.8), 'Cortical labyrinth'); t(V(0, 11.9, 1.8), 'Medullary ray (one lobule boxed)');
  t(V(-4.8, 4.8, 1.8), 'Outer medulla, outer stripe'); t(V(-3.8, 2.4, 1.8), 'Outer medulla, inner stripe'); t(V(-2.4, -3.5, 1.8), 'Inner medulla'); t(V(1.6, -8.4, 1.8), 'Papilla'); t(V(0, -9.6, 1.8), 'Area cribrosa');
  t(V(2.6, -9.2, 1.8), 'Minor calyx'); t(V(7.5, 0.5, 1.8), 'Renal column'); t(V(7.1, -4.5, 0.6), 'Interlobar artery', 'a'); t(V(4.5, 6.6, 0.6), 'Arcuate artery', 'a'); t(V(-6, 11.4, 0.6), 'Interlobular artery', 'a');
  t(V(-2.6, 11.6, 0.4), 'Superficial nephron', 'p'); t(V(2.9, 7.2, 0.4), 'Juxtamedullary nephron', 'p'); t(V(1.1, -7.9, 0.2), 'Long loop', 'p'); t(V(-0.9, 2.6, 0.2), 'Short loop', 'p');
  t(V(-3.6, -1.5, -0.2), 'Vasa recta', 'v'); t(V(3.0, -2.6, 0), 'Collecting ducts', 'p');
}
