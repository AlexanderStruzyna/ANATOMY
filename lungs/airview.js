// The airways alone and large: glass walls, the breathing tube inside them, and the air that moves with each breath (flow.js). It shows at a glance
// where the tip of the tube lies, which lung gets air, and where air is lost. The lessons open it (institution/live.js, "x:air/<state>").
// Names stand left and right of the airways (../names.js).
import * as C from './core.js?v=795';
import {VS, LM, devGroups} from './path.js?v=796';
import {Sx} from './phys.js?v=796';
import {FLOW} from './flow.js?v=796';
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
};
const wordOf = pos => pos !== 'trach' ? pos : Sx.ett.obst > 0.3 ? 'plug' : (VS.col?.[0] || 0) > 0.4 ? 'flat' : Sx.o2fail ? 'gas' : Sx.PEEPi > 8 ? 'trap' : pos;

// little balls that run along a curve: in, out, or only while the ventilator pushes
function stream(host, curve, n, col, r) {
  const g = new THREE.Group(); g.userData.fx = true;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false})); m.renderOrder = 9; m.userData.u = i / n; g.add(m); }
  g.userData.curve = curve; host.add(g); return g;
}
const drop = g => { g.parent?.remove(g); g.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); };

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

function tags(o) {
  const cords = V(LM.trTop.x, LM.trTop.y + 2.2, LM.trTop.z + 0.6), mid = V(LM.trTop.x, (LM.trTop.y + LM.carina.y) / 2 + 1.2, LM.trTop.z - 0.4), tip = o.g.userData.tip, mR = LM.mainR.clone().add(V(-0.8, -0.4, 0)), mL = LM.mainL.clone().add(V(0.8, -0.3, 0));
  const L = [['Vocal cords', cords, 0], ['Windpipe', mid, 0], ['Here the windpipe divides', LM.carina, 0], ['To the right lung', mR, 0], ['To the left lung', mL, 1]];
  if (o.word === 'eso') L.splice(1, 1, ['Windpipe: no air', mid, 0], ['Esophagus', LM.eso[Math.floor(LM.eso.length / 2)], 1]);
  if (o.word === 'out') L.push(['Tip of the tube', tip, 1]); else { L.push(['Balloon', o.cuff.position, 1], ['Tip of the tube', tip, 1]); if (o.plug) L.push(['Plug of mucus', o.plug.position, 1]); }
  return L.map(([t, p, to], i) => { const e = document.createElement('div'); e.className = 'lbl' + (/tube|Balloon|Plug/.test(t) ? ' dev' : ''); e.textContent = t; layer.append(e); return {e, p, to, pri:/Plug|Tip|Balloon/.test(t) ? 0 : 1 + i * 0.01}; });
}

let was = 0;
function fit(now) {   // from above the vocal cords to a hand below the place where the windpipe divides, whatever the shape of the picture
  const {camera, renderer} = C.get(), W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight, a = W / H; if (!a || (Math.abs(a - was) < 0.02 && !now)) return; was = a;
  const top = open.word === 'out' ? LM.trTop.y + 9.5 : LM.trTop.y + 4.6, bot = LM.carina.y - 6.4, hh = (top - bot) / 2, tan = Math.tan(camera.fov * Math.PI / 360), side = Math.min(170, W * 0.24), hw = 8.6;
  const d = Math.max(hh / tan * H / Math.max(80, H - 64), hw / (tan * a) * W / Math.max(120, W - 2 * side));
  C.flyTo(V(0.1, (top + bot) / 2 - hh * 26 / H, -1), V(0.16, 0.02, 1), d, true);
}

let lastIn = 0, t0 = 0;
function frame(t) {
  if (!open) return; const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; fit();
  const insp = U.uInsp.value, d = insp - lastIn, inn = d > 0.0005, exp = d < -0.0005; lastIn = insp;
  const run = (g, v, col) => { const c = g.userData.curve; for (const m of g.children) { let u = m.userData.u + v * dt; u -= Math.floor(u); m.userData.u = u; m.position.copy(c.getPointAt(u)); m.material.opacity = v ? 0.3 + 0.65 * Math.sin(Math.PI * u) : Math.max(0, m.material.opacity - dt * 1.5); if (col) m.material.color.setHex(col); } };
  const slow = open.word === 'plug' ? 0.45 : 1; run(open.beads, inn || open.word === 'out' && Sx.phase === 'insp' ? 0.5 * slow : exp && open.word !== 'out' ? -0.36 * slow : 0, exp && open.word !== 'out' ? AMBER : BLUE);
  for (const g of open.leak) run(g, Sx.phase === 'insp' ? 0.6 : 0);
  N.begin(); for (const x of open.tags) { const s = C.project(x.p.clone ? x.p : V(...x.p)); if (!s.behind) N.add(x.e, s.x, s.y, {pri:x.pri, to:x.to}); } N.end();
  requestAnimationFrame(frame);
}

function show() {
  close(); const stage = document.getElementById('stage');
  if (!layer) { layer = document.createElement('div'); layer.className = 'dvLab'; layer.id = 'airtags'; stage.append(layer); line = document.createElement('div'); line.className = 'dvCap'; line.id = 'airline'; stage.append(line); N = names(layer); }
  open = build(); if (!open) return false;
  open.saved = {lay:{...S.layer}, see:S.see, iso:S.iso}; S.layer.dev = S.layer.air = S.layer.lung = S.see = true; S.iso = new Set(S.meshes.filter(m => ['trach', 'air', 'cart_l', 'lobe', ...(open.word === 'eso' ? ['eso'] : [])].includes(m.userData.cat)).map(m => m.userData.id)); C.applyVis();
  const end = open.g.userData.tip.y, deep = open.pos === 'R'; FLOW.hide = (lobe, x, y) => lobe > 4 ? y > end || deep && x > LM.carina.x - 0.2 : deep && lobe > 2; if (FLOW.pts) FLOW.pts.air.visible = !/out|eso/.test(open.word);
  layer.innerHTML = ''; open.tags = tags(open); line.innerHTML = `<span class="sp"><b>${WORDS[open.word]}</b> <span class="lng">Blue dots: air that goes in. Orange dots: air that comes out.</span></span>`; line.classList.add('on'); document.body.classList.add('lgbest');
  was = 0; fit(true); t0 = performance.now(); requestAnimationFrame(frame); return true;
}
function close() {
  if (!open) return; const o = open; open = null;
  o.add.forEach(drop); if (o.plug) { o.g.remove(o.plug); o.plug.geometry.dispose(); o.plug.material.dispose(); }
  for (const [m, col, op, ro] of o.mats) { m.material.color.setHex(col); m.material.opacity = op; m.renderOrder = ro; }
  for (const [m, tr, op, dw] of o.glass || []) { m.transparent = tr; m.opacity = op; m.depthWrite = dw; m.needsUpdate = true; }
  FLOW.hide = null; if (FLOW.pts) FLOW.pts.air.visible = FLOW.air;
  Object.assign(S.layer, o.saved.lay); S.see = o.saved.see; S.iso = o.saved.iso; C.applyVis(); layer.innerHTML = ''; line.classList.remove('on'); document.body.classList.remove('lgbest');
}
window.__airview = {show, close, on:() => !!open};
