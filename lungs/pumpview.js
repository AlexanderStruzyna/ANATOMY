// The breathing muscles at work: see-through lungs, the diaphragm, the neck muscles and the two nerves that drive the diaphragm. A muscle at work is red,
// a muscle at rest is pale, and an arrow shows which way each half of the diaphragm goes while air flows in. The movement is shown larger than life.
// The lessons open it (institution/live.js, "x:pump/<state>"). Names stand left and right of the body (../names.js).
import * as C from './core.js?v=870';
import {VS} from './path.js?v=870';
import {Sx} from './phys.js?v=870';
import {names} from '../names.js?v=2';
const {THREE, S} = C, V = (x, y, z) => new THREE.Vector3(x, y, z), GREEN = 0x7be08c, AMBER = 0xffb84d, BLUE = 0xbfeaff;
const NECK = ['FMA13408', 'FMA13409', 'FMA13392', 'FMA13393', 'FMA13390', 'FMA13391', 'FMA13388', 'FMA13389'], BONE = ['FMA7486', 'FMA7487', 'FMA13322', 'FMA13323'], BELLY = ['FMA13377', 'FMA13378'];
// the phrenic nerves, from the neck past the lung root and the heart to the diaphragm (as in more3d.js)
const NERVE = [[[-3.9, 18.5, -0.6], [-3.8, 13, 0.2], [-3.4, 8.5, 1.3], [-3.6, 5, 1.8], [-4.4, 1.5, 2.2], [-4.8, -1.5, 2.2], [-5, -3.2, 2.2]], [[3.3, 18.5, -0.6], [3.4, 13, 0], [3, 9.6, 0.6], [3.6, 7.5, 0.9], [6.2, 3.5, 1.8], [7.4, 0, 2.6], [7.2, -2.6, 3.2], [6.8, -4.9, 3.6]]];
const CUT = 0.62;      // where the cold has hurt the left nerve: beside the heart
let open = null, layer = null, line = null, N = null;

// c: what it means; vs: how the muscles look (path.js); nerve: signals run (2: only on the right); ar: arrows [place, direction, color, size]; at: names [text, place, column]
const NAMES = {neck:['Neck muscles', [-4.9, 17, 2.6], 0], bone:['Breastbone', [1.6, 4.4, 9], 1], lung:['Lung', [-8.6, 5, 4], 0], n:['Nerve to the diaphragm', [6, 3.8, 1.8], 1], R:['Diaphragm, right half', [-7.6, -3.6, 5], 0], L:['Diaphragm, left half', [8, -5.7, 5], 1]};
const as = (k, t, y) => { const [, p, c] = NAMES[k]; return [t, y === undefined ? p : [p[0], y, p[2]], c]; };
const down = (x, y, s = 1) => [[x, y, 9], [0, -1, 0], GREEN, s], up = (x, y, s = 1) => [[x, y, 9], [0, 1, 0], AMBER, s];
const WORDS = {
  rest:{c:'The ventilator does the work. It pushes the air in, and the filling lungs push the diaphragm down. The muscle itself rests, so it is pale.', vs:{diaW:[-1, -1], keep:{acc:0, abd:0}}, nerve:0, ar:[[[0, 21.6, 6], [0, -1, 0], BLUE, 1.1]], at:[as('neck', 'Neck muscles: at rest'), as('n', 'Nerve: no signal'), NAMES.lung, as('R', 'Diaphragm: at rest')]},
  work:{c:'The patient does the work. The nerves give the signal, the diaphragm pulls down, and the lungs fill.', vs:{diaW:[0.9, 0.9], keep:{acc:0.05, abd:0}}, nerve:1, ar:[down(-6.6, -4.4), down(6.6, -6.6)], at:[as('neck', 'Neck muscles: at rest'), NAMES.n, NAMES.lung, as('R', 'Diaphragm: pulls down')]},
  free:{c:'The tube is out, and the body does all of the work. The nerves give the signal, the diaphragm pulls down, and the lungs fill.', vs:{diaW:[0.9, 0.9], cons:[0, 0, 0, 0, 0], flu:[0, 0], keep:{acc:0.05, abd:0}}, nerve:1, ar:[down(-6.6, -4.4), down(6.6, -6.6)], at:[as('neck', 'Neck muscles: at rest'), NAMES.n, NAMES.lung, as('R', 'Diaphragm: pulls down')]},
  help:{c:'The patient starts each breath, and the machine pushes along. The diaphragm works, but only a little.', vs:{diaW:[0.25, 0.25], keep:{acc:0, abd:0}}, nerve:1, ar:[[[0, 21.6, 6], [0, -1, 0], BLUE, 1.1], down(-6.6, -4.4, 0.7), down(6.6, -6.6, 0.7)], at:[as('neck', 'Neck muscles: at rest'), NAMES.n, NAMES.lung, as('R', 'Diaphragm: works a little')]},
  tired:{c:'The diaphragm hardly gets anywhere. The muscles of the neck pull up the collarbones and the breastbone instead.', vs:{dia:[0.2, 0.2], diaW:[0.7, 0.7], keep:{acc:1, abd:0.2}}, nerve:1, ar:[down(-6.6, -5.6, 0.6), down(6.6, -7.6, 0.6), up(-5.2, 12.6, 0.9), up(5.2, 12.6, 0.9)], at:[as('neck', 'Neck muscles: pull hard'), NAMES.bone, NAMES.n, as('R', 'Diaphragm: hardly moves')]},
  flat:{c:'The overfull lungs have pressed the diaphragm flat before the breath begins. A flat muscle has hardly any way left to pull.', vs:{hyp:1, dia:[0.25, 0.25], diaW:[0.9, 0.9], keep:{acc:0.7, abd:0.2}}, nerve:1, ar:[down(-6.6, -8.6, 0.6), down(6.6, -10, 0.6)], at:[as('neck', 'Neck muscles: help'), as('lung', 'Overfull lung'), NAMES.n, as('R', 'Diaphragm: pressed flat', -7.4)]},
  nerve:{c:'The right half pulls down. The left half gets no signal: it hangs too high, and each breath sucks it up even further.', vs:{dia:[1.5, -0.9], diaUp:[0, 5], diaW:[1, -1], lob:[0, 0, 0, 0, 0.35], flu:[0, 0], keep:{acc:0.8, abd:0}}, nerve:2, ar:[down(-6.6, -4.4), up(6.8, -1, 1)], at:[as('neck', 'Neck muscles: pull hard'), ['Here the cold hurt the nerve', 'cut', 1], as('R', 'Right half: pulls down'), as('L', 'Left half: no signal, sucked up', -1.6)]},
  nervehelp:{c:'With more help from the machine the right half can rest a little, and the left half is no longer sucked up.', vs:{dia:[1, 0.35], diaUp:[0, 4], diaW:[0.35, -1], lob:[0, 0, 0, 0, 0.3], flu:[0, 0], keep:{acc:0.1, abd:0}}, nerve:2, ar:[[[0, 21.6, 6], [0, -1, 0], BLUE, 1.1], down(-6.6, -4.4, 0.7)], at:[as('neck', 'Neck muscles: at rest'), ['Here the cold hurt the nerve', 'cut', 1], as('R', 'Right half: works a little'), as('L', 'Left half: no signal, but not sucked up', -2.2)]},
  nervesit:{c:'Sitting up: the belly hangs down by its own weight and no longer pushes the weak half up into the chest.', vs:{dia:[1.2, -0.1], diaUp:[-0.6, 2.4], diaW:[0.8, -1], lob:[0, 0, 0, 0, 0.15], flu:[0, 0], keep:{acc:0.25, abd:0}}, nerve:2, ar:[down(-6.6, -5)], at:[as('neck', 'Neck muscles: help a little'), ['Here the cold hurt the nerve', 'cut', 1], as('R', 'Right half: pulls down', -4.2), as('L', 'Left half: hangs lower now', -3.6)]},
  swing:{c:'A breath in: the diaphragm pulls down and pushes the belly out. Chest and belly rise together.', side:1, vs:{diaW:[0.9, 0.9], belly:2.4, keep:{acc:0, abd:0}}, nerve:0, ar:[[[0, 1.5, 11.6], [0, 0.35, 1], GREEN, 0.9], [[0, -16, 11.4], [0, 0, 1], GREEN, 1.1]], at:[['Breastbone', [0, 0.5, 9.6], 1], ['Lung', [9, 4, 1], 0], ['Wall of the belly: comes out', [2, -17, 10.6], 1], ['Diaphragm', [10.6, -8, 0], 0]]},
  seesaw:{c:'A breath in: the chest rises, but the belly sinks in. A diaphragm that pulls would push the belly out.', side:1, vs:{dia:[-0.4, -0.4], diaUp:[1.5, 1.5], diaW:[-0.7, -0.7], belly:-2.6, keep:{acc:1, abd:0}}, nerve:0, ar:[[[0, 1.5, 11.6], [0, 0.35, 1], GREEN, 0.9], [[0, -16, 13.6], [0, 0, -1], AMBER, 1.1]], at:[['Neck muscles: pull hard', [3, 19, 0], 0], ['Breastbone', [0, 0.5, 9.6], 1], ['Wall of the belly: sinks in', [2, -17, 10.6], 1], ['Diaphragm: does not pull', [10.6, -8, 0], 0]]},
};

function arrow([p, d, col, s]) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:0.45, roughness:0.5, transparent:true, depthTest:false}), a = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 2.2, 18), m), b = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.7, 22), m);
  a.position.y = 1.1; b.position.y = 3; g.add(a, b); g.scale.setScalar(s); g.userData = {p:V(...p), d:V(...d).normalize(), m, fx:true}; g.quaternion.setFromUnitVectors(V(0, 1, 0), g.userData.d); g.traverse(x => { x.renderOrder = 10; }); return g;
}
function nerves(how) {
  const g = new THREE.Group(); g.userData.fx = true; g.userData.runs = [];
  NERVE.forEach((pts, s) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), hurt = how === 2 && s === 1, top = (() => { let u = 0; while (u < 1 && c.getPointAt(u).y > 7.6) u += 0.01; return u; })();
    // below the collarbone the nerve is drawn over the see-through lung, above it the bone hides it
    const part = (a, b, col, glow) => { for (const [f, t, over] of [[a, Math.min(b, top), 0], [Math.max(a, top), b, 1]]) { if (t - f < 0.01) continue; const q = []; for (let i = 0; i <= 30; i++) q.push(c.getPointAt(f + (t - f) * i / 30)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 70, 0.27, 12), new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:glow, roughness:0.5, transparent:!!over, depthTest:!over})); if (over) m.renderOrder = 8; g.add(m); } };
    if (hurt) { part(0, CUT, 0xf2cf45, 0.35); part(CUT, 1, 0x6f6a62, 0.05); const r = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.16, 12, 30), new THREE.MeshStandardMaterial({color:0x3fa9f5, emissive:0x3fa9f5, emissiveIntensity:0.5, transparent:true, depthTest:false})); r.renderOrder = 9; r.position.copy(c.getPointAt(CUT)); r.quaternion.setFromUnitVectors(V(0, 0, 1), c.getTangentAt(CUT)); g.add(r); g.userData.cut = r.position; } else part(0, 1, how ? 0xf2cf45 : 0xa89a63, how ? 0.35 : 0.05);
    if (how) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), new THREE.MeshBasicMaterial({color:0xfff6c8, transparent:true, opacity:0, depthTest:false})); m.renderOrder = 9; g.add(m); g.userData.runs.push({m, c, end:hurt ? CUT : 1, lag:i * 0.09}); } });
  return g;
}
const drop = g => { g.parent?.remove(g); g.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); };

let was = 0;
function fit(now) {
  const {camera, renderer} = C.get(), W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight, a = W / H; if (!a || (Math.abs(a - was) < 0.02 && !now)) return; was = a;
  const side = open.w.side, top = side ? 21 : 21.5, bot = side ? -26 : -15.5, hh = (top - bot) / 2, tan = Math.tan(camera.fov * Math.PI / 360), col = Math.min(170, W * 0.24), hw = side ? 11 : 13, foot = Math.min(H * 0.34, line.offsetHeight + 16);
  const d = Math.max(hh / tan * H / Math.max(80, H - foot - 8), hw / (tan * a) * W / Math.max(120, W - 2 * col));
  C.flyTo(V(0, (top + bot) / 2 - d * tan * foot / H, side ? 1 : 2), side ? V(1, 0.05, 0.12) : V(0.03, 0.07, 1), d, true);
}

let t0 = 0, k = 0, hot = false, run = 9;
function frame(t) {
  if (!open) return; const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; fit();
  const inn = Sx.phase === 'insp'; k += ((inn ? 1 : 0) - k) * (1 - Math.exp(-dt / 0.22));
  for (const a of open.arrows) { const u = a.userData; a.position.copy(u.p).addScaledVector(u.d, -1.4 + 1.9 * k); u.m.opacity = 0.16 + 0.84 * k; }
  const eff = Sx.Pmus > 0.3; if (eff && !hot) run = 0; hot = eff; run += dt;      // each breath of the patient begins with a signal in the nerves
  for (const r of open.nerve?.userData.runs || []) { const u = (run - r.lag) / 0.8; r.m.material.opacity = u > 0 && u < r.end ? Math.min(1, u * 8, (r.end - u) * 8) : 0; if (u > 0 && u < 1) r.m.position.copy(r.c.getPointAt(Math.min(u, r.end))); }
  N.begin(); for (const x of open.tags) { const s = C.project(x.p); if (!s.behind) N.add(x.e, s.x, s.y, {pri:x.pri, to:x.to}); } N.end();
  requestAnimationFrame(frame);
}

function show(word) {
  close(); const w = WORDS[word], stage = document.getElementById('stage'); if (!w) return false;
  if (!layer) { layer = document.createElement('div'); layer.className = 'dvLab'; layer.id = 'pumptags'; stage.append(layer); line = document.createElement('div'); line.className = 'dvCap'; line.id = 'pumpline'; stage.append(line); N = names(layer); }
  const {scene} = C.get(), own = {dia:[1, 1], diaUp:[0, 0], diaW:[0, 0], belly:0, big:6, rim:1, keep:null, ...w.vs}; if (VS.dev.ett && w.side) own.dev = {...VS.dev, ett:null};
  open = {w, arrows:w.ar.map(arrow), nerve:w.side ? null : nerves(w.nerve), saved:{lay:{...S.layer}, see:S.see, iso:S.iso, vs:Object.fromEntries(Object.keys(own).map(k => [k, VS[k]]))}};
  Object.assign(VS, own); scene.add(...open.arrows); if (open.nerve) scene.add(open.nerve);
  for (const l in S.layer) S.layer[l] = true; S.see = true;
  S.iso = new Set([...S.meshes.filter(m => ['lobe', 'diaph', 'air', 'trach'].includes(m.userData.cat)).map(m => m.userData.id), ...NECK, ...BONE, ...(w.side ? BELLY : [])]); C.applyVis();
  layer.innerHTML = ''; open.tags = w.at.map(([t, p, to], i) => { const e = document.createElement('div'); e.className = 'lbl'; e.textContent = t; layer.append(e); return {e, p:p === 'cut' ? open.nerve.userData.cut : V(...p), to, pri:/:|cold/.test(t) ? 0 : 1 + i * 0.01}; });
  line.innerHTML = `<span class="sp"><b>${w.c}</b> <span class="lng">Red: a muscle at work. Pale: a muscle at rest.</span></span>`; line.classList.add('on'); document.body.classList.add('lgbest');
  was = 0; fit(true); t0 = performance.now(); requestAnimationFrame(frame); return true;
}
function close() {
  if (!open) return; const o = open; open = null; o.arrows.forEach(drop); if (o.nerve) drop(o.nerve);
  Object.assign(VS, o.saved.vs); Object.assign(S.layer, o.saved.lay); S.see = o.saved.see; S.iso = o.saved.iso; C.applyVis(); layer.innerHTML = ''; line.classList.remove('on'); document.body.classList.remove('lgbest');
}
window.__pump = {show, close, on:() => !!open, words:Object.keys(WORDS)};
