// 1. The airways alone and large: glass walls, the breathing tube inside them, and the air that moves with each breath (flow.js). It shows at a glance
// where the tip of the tube lies, which lung gets air, and where air is lost. The lessons open it (institution/live.js, "x:air/<state>").
// 2. The voice box with its front wall cut away (throat, below): the vocal cords and the lining, healthy or swollen, when no tube lies between them, and
//    the test with the empty balloon. Names stand left and right of the picture (../names.js).
import * as C from './core.js?v=905';
import {VS, LM, devGroups} from './path.js?v=905';
import {Sx} from './phys.js?v=905';
import {FLOW} from './flow.js?v=905';
import {names} from '../names.js?v=2';
const {THREE, S, U} = C, V = (x, y, z) => new THREE.Vector3(x, y, z), GLASS = ['cart_l'], BLUE = 0xbfeaff, AMBER = 0xffb84d;
let open = null, layer = null, line = null, N = null;

const WORDS = {
  trach: 'The tip lies about 4 cm above the place where the windpipe divides. Both lungs get air.',
  R: 'Too deep: the tip lies in the branch to the right lung. The left lung gets no air.',
  high: 'Too high: the balloon lies between the vocal cords. With each breath air escapes beside it.',
  out: 'The tip lies above the vocal cords. The air comes out of the mouth again, and none reaches the lungs.',
  eso: 'The tube lies in the esophagus, behind the windpipe. The air goes into the stomach.',
  plug: 'A plug of thick mucus sits in the tube. Only a part of each breath gets past it.',
  flat: 'Air around the right lung presses it flat. Nearly all of the breath goes into the left lung.',
  trap: 'The next breath comes before the last one is out. More and more air stays in the lungs.',
  gas: 'The tube lies in the right place, and both lungs get air. But this air has only 21% oxygen.',
  free: 'The tube is out. The cords open with each breath in, and the air has a wide way down.',
  swell: 'The lining is swollen, and only a narrow gap is left. The air has to rush through it, and this makes the harsh sound.',
  mist: 'The mist of epinephrine squeezes the small vessels in the lining. It gets thinner, and the gap gets wider.',
  test: 'The balloon is empty. While the breath goes in, air escapes beside the tube. So there is room around it.',
  testno: 'The balloon is empty, but no air escapes. The swollen lining lies tightly around the tube.',
};
const THROAT = /^(free|swell|mist|test|testno)$/;
const wordOf = pos => pos !== 'trach' ? pos : Sx.ett.obst > 0.3 ? 'plug' : (VS.col?.[0] || 0) > 0.4 ? 'flat' : Sx.o2fail ? 'gas' : Sx.PEEPi > (Sx.dx?.failing ? 1.5 : 8) ? 'trap' : pos;

// little balls that run along a curve: in, out, or only while the ventilator pushes
export function stream(host, curve, n, col, r) {
  const g = new THREE.Group(); g.userData.fx = true;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false})); m.renderOrder = 9; m.userData.u = i / n; g.add(m); }
  g.userData.curve = curve; host.add(g); return g;
}
export const drop = g => { g.parent?.remove(g); g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); };

function build() {
  const pos = VS.dev.ett, g = pos && devGroups()['ett-' + pos], tube = g?.children.find(m => m.userData.curve); if (!tube) return null;
  const curve = tube.userData.curve, cuff = g.children.find(m => m.userData.name === 'ETT cuff'), word = wordOf(pos), out = {pos, g, cuff, word, curve, add:[], mats:[], beads:null, leak:[]};
  // clear blue plastic, so that the tube stands out from the pale windpipe
  for (const [m, col, op] of [[tube, 0x7cc9f2, 0.8], [cuff, 0x3fa9f5, 0.6]]) { out.mats.push([m, m.material.color.getHex(), m.material.opacity, m.renderOrder]); m.material.color.setHex(col); m.material.opacity = op; m.renderOrder = m === cuff ? 7 : 6; }
  for (const c of GLASS) { const m = C.matFor(c); if (m) { out.glass = out.glass || []; out.glass.push([m, m.transparent, m.opacity, m.depthWrite]); m.transparent = true; m.opacity = 0.32; m.depthWrite = false; m.needsUpdate = true; } }
  out.beads = stream(g, curve, 14, BLUE, 0.27); out.add.push(out.beads);
  if (word === 'plug') { const u = 1 - 2.2 / curve.getLength(), p = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshPhysicalMaterial({color:0xc9b03a, roughness:0.35, clearcoat:0.6})), a = p.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.12 * Math.sin(9 * x + 5 * y) * Math.cos(7 * z - 3 * y); a.setXYZ(i, x * k, y * k, z * k); } p.geometry.computeVertexNormals();
    p.scale.set(0.46, 0.95, 0.44); p.position.copy(curve.getPointAt(u)); p.quaternion.setFromUnitVectors(V(0, 1, 0), curve.getTangentAt(u)); p.renderOrder = 8; g.add(p); out.plug = p; }
  if (word === 'high' || word === 'out') {   // the way of the lost air: beside the balloon, or from the tip, up to the mouth
    const L = curve.getLength(), from = word === 'out' ? 1.02 : 1 - 2 / L;
    for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const u = Math.min(1, from - (from - 0.12) * k / 10), p = curve.getPointAt(Math.max(0, u)), wide = word === 'high' && k > 0 && k < 3 ? 1.02 : 0.86; pts.push(p.add(V(s * wide, u >= 1 ? -0.5 : 0, 0.25))); } out.leak.push(stream(g, new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 9, BLUE, 0.2)); }
    out.add.push(...out.leak); }
  return out;
}

// ---- the voice box, cut from side to side: the front half is away, and the cut shows how thick the lining is ----
const at = (T, y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]], u = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))), s = u * u * (3 - 2 * u); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s); };
const AXIS = [[12.6, 0.12, -1.2], [16, 0.17, -0.75], [17.7, 0.2, -0.35], [18.9, 0.2, 0], [20, 0.2, 0.2], [21.5, 0.2, 0.35], [23.6, 0.2, 0.35]], mid = y => { const [x, z] = at(AXIS, y); return V(x, y, z); };
// half of the width of the opening at each height: from the windpipe over the ring below the cords (17.2) and the cords (18.9) up to the entrance
const WIDE = {ok:[[12.6, 0.92], [16, 0.9], [17.2, 0.82], [18.2, 0.9], [18.9, 1.06], [19.5, 1.1], [20.2, 0.84], [21.2, 1.12], [23.6, 1.5]], swell:[[12.6, 0.92], [15.2, 0.86], [16.4, 0.46], [17.4, 0.3], [18.2, 0.42], [18.9, 0.62], [19.4, 0.62], [20.2, 0.4], [21.2, 0.66], [23.6, 1.36]], mist:[[12.6, 0.92], [15.6, 0.89], [16.8, 0.72], [17.5, 0.64], [18.3, 0.76], [18.9, 0.92], [19.4, 0.94], [20.2, 0.7], [21.2, 0.96], [23.6, 1.44]]};
const CORD = 18.9, SKIN = {ok:0xe0a198, swell:0xb93d36, mist:0xd98a80}, PALE = {ok:0xf8f2e8, swell:0xe08a7c, mist:0xf2d8cc}, HALF = Math.PI / 2 - 0.02;
// a layer of the wall between two radii, without its front half
function shell(y0, y1, rIn, rOut, mat, rough = 0) {
  const n = Math.ceil((y1 - y0) * 9), m = 44, P = [], I = [];
  for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n, c = mid(y), r = rIn(y), R = rOut(y);
    for (let j = 0; j < 2 * (m + 1); j++) { const inn = j <= m, a = HALF + (inn ? j : 2 * m + 1 - j) / m * (2 * Math.PI - 2 * HALF), q = inn ? r * (1 + rough * Math.sin(7 * a + 3 * y) + rough * Math.sin(4.3 * y - 5 * a)) : R; P.push(c.x + Math.sin(a) * q, y, c.z + Math.cos(a) * q); } }
  const k = 2 * (m + 1); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; I.push(a, b, a + k, b, b + k, a + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const f = g.toNonIndexed(); g.dispose(); f.computeVertexNormals(); const N = f.attributes.normal, Q = f.attributes.position;
  // soft on the round sides, sharp at the cut
  for (let i = 0; i < Q.count; i++) { const y = Q.getY(i), c = mid(y), dx = Q.getX(i) - c.x, dz = Q.getZ(i) - c.z, l = Math.hypot(dx, dz) || 1, d = (N.getX(i) * dx + N.getZ(i) * dz) / l; if (Math.abs(d) > 0.45) { const s = Math.sign(d), e = 0.01, sl = ((l < (rIn(y) + rOut(y)) / 2 ? rIn : rOut)(y + e) - (l < (rIn(y) + rOut(y)) / 2 ? rIn : rOut)(y - e)) / (2 * e), v = V(s * dx / l, -s * sl, s * dz / l).normalize(); N.setXYZ(i, v.x + 0.35 * (N.getX(i) - v.x), v.y + 0.35 * (N.getY(i) - v.y), v.z + 0.35 * (N.getZ(i) - v.z)); } }
  return new THREE.Mesh(f, mat);
}
const flesh = (col, wet = 0.7) => new THREE.MeshPhysicalMaterial({color:col, roughness:0.45, clearcoat:wet, clearcoatRoughness:0.28, side:THREE.DoubleSide, sheen:0.3, sheenColor:new THREE.Color(0xffb0a0)});
function wall(how) {
  const g = new THREE.Group(), ok = y => at(WIDE.ok, y)[0], ring = y => y < 16.3 ? 0.025 * Math.cos((y - 15.4) * 2 * Math.PI / 0.92) : 0, gris = new THREE.MeshPhysicalMaterial({color:0xdfe6e2, roughness:0.35, clearcoat:0.5});
  g.add(shell(12.6, 23.4, y => ok(y) + 0.11, y => ok(y) + 0.6, flesh(0x8f4a43, 0.2)), shell(12.6, 23.4, y => at(WIDE[how], y)[0] - ring(y), y => ok(y) + 0.12, flesh(SKIN[how]), how === 'swell' ? 0.035 : 0.01));
  // cartilage in the cut: the two plates of the voice box, the closed ring below the cords, and the rings of the windpipe
  const spot = (y, w, h, tilt = 0) => { for (const s of [-1, 1]) { const c = mid(y), e = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), gris); e.scale.set(w, h, 0.05); e.position.set(c.x + s * (ok(y) + 0.36), y, c.z + 0.05); e.rotation.z = s * tilt; g.add(e); } };
  spot(19.55, 0.12, 1.15, -0.06); spot(17.15, 0.17, 0.5); for (const y of [15.86, 14.94, 14.02, 13.1]) spot(y, 0.1, 0.24);
  return g;
}
function cords(how) {   // the back half of the two folds; they are joined at the front (which is cut away) and swing apart at the back
  const h = {ok:0.34, swell:0.95, mist:0.5}[how], e = {ok:0.05, swell:0.015, mist:0.04}[how], c = mid(CORD), out = [];
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(e, 0.86); f.lineTo(e + 0.02, 1.62); f.lineTo(0.34, 1.86); f.lineTo(0.9, 1.7); f.quadraticCurveTo(1.2, 1.3, 1.16, 0.86); f.lineTo(e, 0.86);
    const g = new THREE.ExtrudeGeometry(f, {depth:1, steps:6, bevelEnabled:false, curveSegments:20}), p = g.attributes.position; g.rotateX(-Math.PI / 2); g.translate(0, -0.5, 0);
    for (let i = 0; i < p.count; i++) { const u = Math.min(1, p.getX(i) / 1.1); p.setY(i, p.getY(i) * h * (0.22 + 0.78 * Math.pow(u, 0.7)) - 0.06 * (1 - u)); } if (s < 0) g.scale(-1, 1, 1); g.computeVertexNormals();
    const o = new THREE.Mesh(g, flesh(PALE[how], 0.85)); o.position.set(c.x, CORD, c.z + 0.86); o.userData.s = s; out.push(o); }
  return out;
}
function throat() {
  const T = new THREE.Group(), tube = VS.dev.ett === 'trach', up = Sx.pat.upper, word = tube ? up > 0.4 ? 'testno' : 'test' : up > 0.4 ? 'swell' : Sx.dx.postExtStridor ? 'mist' : 'free', how = /swell|testno/.test(word) ? 'swell' : word === 'mist' ? 'mist' : 'ok';
  const out = {pos:null, g:T, word, how, add:[], mats:[], leak:[], runs:[], T, fold:cords(how)}; T.userData.fx = true; T.add(wall(how), ...out.fold);
  const gap = {ok:0.34, mist:0.2, swell:0.06}[how], near = y => Math.max(0, 1 - Math.abs(y - CORD) / 0.7);
  const line = (dx, dz, y0, y1, k) => { const q = []; for (let i = 0; i <= 22; i++) { const y = y0 + (y1 - y0) * i / 22, w = at(WIDE[how], y)[0] * k, n = near(y), c = mid(y); q.push(V(c.x + dx * (w + (gap - w) * n), y, c.z - 0.34 + dz * w * 0.5 - 0.16 * n)); } return new THREE.CatmullRomCurve3(q, false, 'centripetal'); };
  if (tube) {   // the tube with its empty balloon, and the air that finds a way out beside it
    const c = out.curve = new THREE.CatmullRomCurve3([[0.3, 30, 7], [0.22, 25, 3.2], [0.2, 22.6, 1.2], [0.2, 20.6, 0.2], [0.2, 18.9, -0.3], [0.2, 17.2, -0.62], [0.16, 15, -1], [0.1, 11, -1.55]].map(p => V(...p)), false, 'centripetal');
    const pl = new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.52, 26), new THREE.MeshPhysicalMaterial({color:0x7cc9f2, transparent:true, opacity:0.6, roughness:0.2, clearcoat:0.8, side:THREE.DoubleSide, depthWrite:false})), k = new THREE.CatmullRomCurve3([0.8, 0.83, 0.86, 0.89, 0.92].map(u => c.getPointAt(u)));
    const g = new THREE.TubeGeometry(k, 40, 0.6, 30), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const j = i % 31, f = 1 + 0.07 * Math.sin(j * 1.62 + Math.floor(i / 31) * 0.3), o = k.getPointAt(Math.floor(i / 31) / 40); a.setXYZ(i, o.x + (a.getX(i) - o.x) * f, a.getY(i), o.z + (a.getZ(i) - o.z) * f); } g.computeVertexNormals();
    const b = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({color:0x3fa9f5, transparent:true, opacity:0.55, roughness:0.3, side:THREE.DoubleSide, depthWrite:false})); pl.renderOrder = 6; b.renderOrder = 7; T.add(pl, b); out.cuffAt = k.getPointAt(0.35); out.beads = stream(T, c, 16, BLUE, 0.17); out.add.push(out.beads);
    if (word === 'test') for (const [x, z] of [[-1, 0], [1, 0], [-0.92, -0.35], [0.92, -0.35]]) { const q = []; for (let i = 0; i <= 18; i++) { const y = 13 + 9.8 * i / 18, o = mid(y), w = (at(WIDE.ok, y)[0] + 0.54) / 2 + 0.04 - 0.1 * near(y); q.push(V(o.x + x * w, y, o.z - 0.12 + z * w)); } out.leak.push(stream(T, new THREE.CatmullRomCurve3(q, false, 'centripetal'), 11, BLUE, 0.1)); }
  } else for (const [x, z, k, n] of [[-0.8, 0.1, 0.8, 13], [0.8, 0.1, 0.8, 13], [-0.3, 0.3, 0.8, 12], [0.3, 0.3, 0.8, 12], [-0.45, -0.5, 0.8, 11], [0.45, -0.5, 0.8, 11]]) out.runs.push(stream(T, line(x, z, 23.2, 12.8, k), how === 'swell' ? 5 : n, BLUE, how === 'swell' ? 0.085 : 0.1));
  if (word === 'mist') for (const [x, z] of [[-0.4, 0.3], [0.45, 0.1], [0, -0.4], [-0.8, -0.1], [0.8, 0.3]]) { const g = stream(T, line(x, z, 23.2, 15.5, 0.95), 16, 0xffffff, 0.045); g.userData.mist = true; out.runs.push(g); }
  T.traverse(m => { m.userData.ghost = true; });      // real3d.js: no tissue pictures at the scale of the whole body
  out.add.push(...out.leak, ...out.runs); C.get().scene.add(T); return out;
}
function throatTags(o) {
  const w = y => at(WIDE[o.how], y)[0], side = (y, s, k = 1.04) => { const m = mid(y); return V(m.x + s * w(y) * k, y, m.z + 0.06); }, gris = (y, s) => { const m = mid(y); return V(m.x + s * (at(WIDE.ok, y)[0] + 0.36), y, m.z + 0.1); };
  const L = [['Vocal cords', V(0.2 - w(CORD) * 0.62, CORD + 0.04, 0.1), 0], ['Cartilage of the voice box', gris(19.9, -1), 0], ['Closed ring of cartilage', gris(17.15, -1), 0], ['Windpipe', side(15.2, -1, 0.7), 0]];
  if (o.how === 'swell') L.push(['Swollen lining', side(20.3, 1), 1], [o.word === 'testno' ? 'No room beside the tube' : 'Narrowest place', side(17.4, 1), 1]); else if (o.how === 'mist') L.push(['Mist of epinephrine', V(0.75, 21.9, 0.4), 1], ['The lining gets thinner', side(17.5, 1), 1]); else if (o.word === 'free') L.push(['Lining: thin and pink', side(20.2, 1), 1]);
  if (o.cuffAt) L.push(['Balloon: empty', o.cuffAt, 1], ['Breathing tube', V(0.6, 21.9, 1.2), 1]); if (o.word === 'test') L.push(['Air escapes here', side(17.5, 1, 0.9), 1]);
  return L;
}

function tags(o) {
  if (o.T) return throatTags(o).map(([t, p, to], i) => { const e = document.createElement('div'); e.className = 'lbl' + (/tube|Balloon/.test(t) ? ' dev' : ''); e.textContent = t; layer.append(e); return {e, p, to, pri:/cords|Swollen|room|escapes|Narrowest|thinner/.test(t) ? 0 : 1 + i * 0.01}; });
  const cords = V(LM.trTop.x, LM.trTop.y + 2.2, LM.trTop.z + 0.6), mid = V(LM.trTop.x, (LM.trTop.y + LM.carina.y) / 2 + 1.2, LM.trTop.z - 0.4), tip = o.g.userData.tip, mR = LM.mainR.clone().add(V(-0.8, -0.4, 0)), mL = LM.mainL.clone().add(V(0.8, -0.3, 0));
  const L = [['Vocal cords', cords, 0], ['Windpipe', mid, 0], ['Here the windpipe divides', LM.carina, 0], ['To the right lung', mR, 0], ['To the left lung', mL, 1]];
  if (o.word === 'eso') L.splice(1, 1, ['Windpipe: no air', mid, 0], ['Esophagus', LM.eso[Math.floor(LM.eso.length / 2)], 1]);
  if (o.word === 'out') L.push(['Tip of the tube', tip, 1]); else { L.push(['Balloon', o.cuff.position, 1], ['Tip of the tube', tip, 1]); if (o.plug) L.push(['Plug of mucus', o.plug.position, 1]); }
  return L.map(([t, p, to], i) => { const e = document.createElement('div'); e.className = 'lbl' + (/tube|Balloon|Plug/.test(t) ? ' dev' : ''); e.textContent = t; layer.append(e); return {e, p, to, pri:/Plug|Tip|Balloon/.test(t) ? 0 : 1 + i * 0.01}; });
}

let was = 0;
function fit(now) {   // from above the vocal cords to a hand below the place where the windpipe divides, whatever the shape of the picture
  const {camera, renderer} = C.get(), W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight, a = W / H; if (!a || (Math.abs(a - was) < 0.02 && !now)) return; was = a;
  if (open.T) { const lo = open.cuffAt ? 13 : 14.6, hh = (22.7 - lo) / 2, tan = Math.tan(camera.fov * Math.PI / 360), side = Math.min(170, W * 0.26), d = Math.max(hh / tan * H / Math.max(80, H - 60), 1.9 / (tan * a) * W / Math.max(110, W - 2 * side)); C.flyTo(V(0.2, lo + hh - hh * 26 / H, -0.2), V(0.05, 0.3, 1), d, true); return; }
  const top = open.word === 'out' ? LM.trTop.y + 9.5 : LM.trTop.y + 4.6, bot = LM.carina.y - 6.4, hh = (top - bot) / 2, tan = Math.tan(camera.fov * Math.PI / 360), side = Math.min(170, W * 0.24), hw = 8.6;
  const d = Math.max(hh / tan * H / Math.max(80, H - 64), hw / (tan * a) * W / Math.max(120, W - 2 * side));
  C.flyTo(V(0.1, (top + bot) / 2 - hh * 26 / H, -1), V(0.16, 0.02, 1), d, true);
}

let lastIn = 0, t0 = 0;
function frame(t) {
  if (!open) return; const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; fit();
  const insp = U.uInsp.value, d = insp - lastIn, inn = d > 0.0005, exp = d < -0.0005; lastIn = insp;
  const run = (g, v, col) => { const c = g.userData.curve; for (const m of g.children) { let u = m.userData.u + v * dt; u -= Math.floor(u); m.userData.u = u; m.position.copy(c.getPointAt(u)); m.material.opacity = v ? 0.3 + 0.65 * Math.sin(Math.PI * u) : Math.max(0, m.material.opacity - dt * 1.5); if (col) m.material.color.setHex(col); } };
  if (open.T) {   // the cords swing apart with each breath in; where the way is narrow the air rushes
    const k = open.k = (open.k ?? 0) + ((Sx.phase === 'insp' ? 1 : 0) - (open.k ?? 0)) * (1 - Math.exp(-dt / 0.25)), wide = open.cuffAt ? [0.5, 0] : {ok:[0.24, 0.2], mist:[0.15, 0.12], swell:[0.05, 0.03]}[open.how]; for (const f of open.fold) f.rotation.y = -f.userData.s * (wide[0] + wide[1] * k);
    for (const g of open.runs) { const c = g.userData.curve, v = inn ? 0.5 : exp && !g.userData.mist ? -0.34 : 0; for (const m of g.children) { let u = m.userData.u + v * dt; u -= Math.floor(u); m.userData.u = u; const q = open.how === 'swell' ? u - 0.8 * Math.sin(2 * Math.PI * (u + 0.07)) / (2 * Math.PI) * -1 : u; m.position.copy(c.getPoint(Math.max(0, Math.min(1, q)))); m.material.opacity = v ? 0.35 + 0.6 * Math.sin(Math.PI * u) : Math.max(0, m.material.opacity - dt * 1.5); if (!g.userData.mist) m.material.color.setHex(exp ? AMBER : BLUE); } }
  }
  const slow = open.word === 'plug' ? 0.45 : 1; if (open.beads) run(open.beads, inn || open.word === 'out' && Sx.phase === 'insp' ? 0.5 * slow : exp && open.word !== 'out' ? -0.36 * slow : 0, exp && open.word !== 'out' ? AMBER : BLUE);
  for (const g of open.leak) run(g, Sx.phase === 'insp' ? 0.6 : 0);
  N.begin(); for (const x of open.tags) { const s = C.project(x.p.clone ? x.p : V(...x.p)); if (!s.behind) N.add(x.e, s.x, s.y, {pri:x.pri, to:x.to}); } N.end();
  requestAnimationFrame(frame);
}

function show() {
  close(); const stage = document.getElementById('stage');
  if (!layer) { layer = document.createElement('div'); layer.className = 'dvLab'; layer.id = 'airtags'; stage.append(layer); line = document.createElement('div'); line.className = 'dvCap'; line.id = 'airline'; stage.append(line); N = names(layer); }
  open = !VS.dev.ett || VS.dev.ett === 'trach' && Sx.ett.cuff < 0.3 ? throat() : build(); if (!open) return false;
  open.saved = {lay:{...S.layer}, see:S.see, iso:S.iso}; S.layer.dev = S.layer.air = S.layer.lung = S.see = true; if (open.T) S.layer.dev = false; S.iso = new Set(S.meshes.filter(m => open.T ? false : ['trach', 'air', 'cart_l', 'lobe', ...(open.word === 'eso' ? ['eso'] : [])].includes(m.userData.cat)).map(m => m.userData.id)); C.applyVis();
  if (open.T) { FLOW.hide = () => true; if (FLOW.pts) FLOW.pts.air.visible = false; }
  else { const end = open.g.userData.tip.y, deep = open.pos === 'R'; FLOW.hide = (lobe, x, y) => lobe > 4 ? y > end || deep && x > LM.carina.x - 0.2 : deep && lobe > 2; if (FLOW.pts) FLOW.pts.air.visible = !/out|eso/.test(open.word); }
  layer.innerHTML = ''; open.tags = tags(open); line.innerHTML = `<span class="sp"><b>${WORDS[open.word]}</b> <span class="lng">Blue dots: air that goes in. Orange dots: air that comes out.</span></span>`; line.classList.add('on'); document.body.classList.add('lgbest');
  was = 0; fit(true); t0 = performance.now(); requestAnimationFrame(frame); return true;
}
function close() {
  if (!open) return; const o = open; open = null;
  o.add.forEach(drop); if (o.T) { o.T.parent?.remove(o.T); o.T.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); } if (o.plug) { o.g.remove(o.plug); o.plug.geometry.dispose(); o.plug.material.dispose(); }
  for (const [m, col, op, ro] of o.mats) { m.material.color.setHex(col); m.material.opacity = op; m.renderOrder = ro; }
  for (const [m, tr, op, dw] of o.glass || []) { m.transparent = tr; m.opacity = op; m.depthWrite = dw; m.needsUpdate = true; }
  FLOW.hide = null; if (FLOW.pts) FLOW.pts.air.visible = FLOW.air;
  Object.assign(S.layer, o.saved.lay); S.see = o.saved.see; S.iso = o.saved.iso; C.applyVis(); layer.innerHTML = ''; line.classList.remove('on'); document.body.classList.remove('lgbest');
}
window.__airview = {show, close, on:() => !!open};
