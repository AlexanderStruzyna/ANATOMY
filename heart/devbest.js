// 🎯 Best view for every device, line, drain and implant in the heart simulator.
// The camera frames the whole device together with the heart and the body parts it passes through (lungs and pleura for
// chest tubes, sternum for wires and drains, the aorta for IABP and ECMO, the subclavian vein for pacemaker leads), a
// see-through rib cage is drawn round the chest devices, short labels mark the entry, route and tip, and beads move
// along cannulas and drains to show which way blood or fluid runs.
import {THREE, S, get, flyTo, project, applyVis} from './core.js?v=1224';
import {OV} from './extras.js?v=1224';
import {insertDevice, stopInsert, hasInsert} from './devins.js?v=1224';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = k => S.lmk?.[k] ? V(...S.lmk[k]) : V();
const OVK = {impella:'imp'}; const obj = k => { const o = OV[OVK[k] || k]; return o?.isObject3D ? o : o?.g?.isObject3D ? o.g : null; };
const HEART = [V(-5, -5, -4), V(5.5, 5, 4)];
const CHEST = ['pleural', 'chest', 'pdrain', 'pads', 'ppm', 'icd', 'swires', 'epi', 'cvc', 'pacer'];
// per device: direction, extra fit points, layers to switch on, labels
const SPEC = {
  ecmo:{dir:[-0.35, 0.05, 1], fit:[V(-4, -28, 0), V(2, 6, 0)], layers:{great:1}, lab:() => [['Drainage cannula tip in the right atrium', L('cRA')], ['Venous cannula up the IVC (from the femoral vein)', V(-3.5, -16, 0)], ['Oxygenated blood returns up the aorta', V(-0.5, -14, -3.5)], ['Heart', L('cLV')]], note:'Blue drains venous blood out, red returns oxygenated blood: the heart is bypassed', beads:'ecmo'},
  iabp:{dir:[-0.6, 0.05, 0.8], fit:[V(-2, -27, -7), V(2, 10, 1)], layers:{great:1}, lab:() => [['Tip 2 cm below the left subclavian artery', V(-0.3, 5.2, -3.6)], ['Balloon in the descending aorta', V(-0.8, -8, -3.8)], ['Above the renal arteries', V(-0.8, -20, -3.8)], ['Aortic arch', V(-0.8, 8.8, -3)], ['Heart', L('cLV')]], note:'Inflates in diastole (coronary flow up), deflates just before systole (afterload down)'},
  lvad:{dir:[0.35, 0.05, 1], fit:[V(-3, -15, 1), V(8, 6, 8)], lab:() => [['Inflow cannula in the LV apex', L('apex')], ['Outflow graft to the ascending aorta', V(-0.5, 4.2, 1.8)], ['Pump', V(4.5, -7, 6)], ['Driveline out through the abdominal wall', V(1, -13, 6)]], note:'Continuous flow: little or no pulse, check a Doppler mean pressure', beads:'lvad'},
  pleural:{dir:[0.85, 0.1, 0.6], ribs:1, fit:[V(-2, -13, -10), V(15, 14, 8)], layers:{lung:1}, lab:() => { const b = box('pleural'); return [['5th intercostal space, mid-axillary line', b ? V(b.max.x - 0.5, b.min.y + 2, 0) : V(13, -4, 0)], ['Tube tip towards the apex (air) or base (fluid)', b ? V(b.min.x + 1, b.max.y - 1, 0) : V(7, 8, 0)], ['Left lung', V(6, 2, -4)], ['Diaphragm', V(5, -9, 0)], ['Heart', L('cLV')]]; }, note:'Air bubbles out through the water seal; fluid drains down to the bottle', beads:'pleural'},
  chest:{dir:[0.6, 0.05, 1], ribs:1, fit:[V(-5, -13, -3), V(5, 6, 9)], layers:{medi:1}, lab:() => [['Anterior tube in front of the right ventricle', V(0.2, -3, 4.8)], ['Posterior tube under the heart', V(1.2, -5.6, 0)], ['Both exit below the xiphoid', V(1, -11.5, 7.4)], ['Sternum', V(-2, 3, 8.4)]], note:'Blood drains out by gravity and suction: over 200 mL/h for 2 h, or a sudden stop, is a warning', beads:'chest'},
  pdrain:{dir:[0.6, -0.15, 1], fit:[V(-4, -12, 0), V(5, 4, 9)], layers:{peri:1, medi:1}, lab:() => [['Pigtail in the pericardial space', V(1.2, -5, 5.6)], ['Subxiphoid entry', V(0.8, -10.5, 7)], ['Pericardium', V(-3, 2, 4)], ['Sternum', V(-2, 3, 8.4)]], note:'Pericardial fluid drains out: tamponade relieved', beads:'pdrain'},
  epi:{dir:[0.2, 0, 1], fit:[V(-5, -11, 0), V(4, 4, 8)], layers:{medi:1}, lab:() => [['Atrial wires on the right atrium', OV.tips?.epiA || L('cRA')], ['Ventricular wires on the right ventricle', OV.tips?.epiV || L('cRV')], ['Out through the skin below the sternum', V(-1, -10.5, 6.6)]], note:'Temporary pacing after cardiac surgery'},
  ppm:{dir:[0.45, 0.1, 1], ribs:1, fit:[V(-5, -5, -2), V(10, 14, 6)], layers:{great:1}, lab:() => [['Generator in a pocket under the left clavicle', V(8, 12, 4)], ['Leads enter the subclavian vein', V(3.5, 11.5, -0.5)], ['Atrial lead in the right atrial appendage', OV.tips?.ra || V(-2.6, 1.4, 1.3)], ['Ventricular lead at the RV apex', OV.tips?.rv || L('cRV')], ['Superior vena cava', V(-3.5, 6.5, -0.6)]], note:'Leads sense and pace: orange atrial, cyan ventricular'},
  icd:{dir:[0.45, 0.1, 1], ribs:1, fit:[V(-5, -5, -3), V(10, 14, 6)], layers:{great:1}, lab:() => [['Generator under the left clavicle', V(8, 12, 4)], ['Shock coil in the right ventricle', OV.tips?.rv || L('cRV')], ['CRT lead through the coronary sinus to the LV wall', OV.tips?.lv || V(4.4, -2, -0.6)], ['Superior vena cava', V(-3.5, 6.5, -0.6)]], note:'Shock coil in the RV; the LV lead lets both ventricles beat together'},
  pads:{dir:[0.25, 0.1, 1], ribs:1, fit:[V(-10, -7, -1), V(12, 17, 9)], lab:() => [['Pad below the right clavicle', V(-7, 12, 8)], ['Pad over the apex, left mid-axillary line', V(10, -3, 5)], ['Current crosses the whole heart', L('cLV')]], note:'Energy has to cross the heart: pad position matters more than pressure'},
  cvc:{dir:[-0.35, 0.1, 1], fit:[V(-6, -2, -2), V(1, 13, 1)], layers:{great:1}, lab:() => [['Right internal jugular entry', V(-4, 12.3, 0)], ['Tip at the cavo-atrial junction', V(-3.6, 4.6, -0.4)], ['Superior vena cava', V(-3.6, 7, -0.6)], ['Right atrium', L('cRA')]], note:'Infusions run in toward the right atrium', beads:'cvc'},
  pacer:{dir:[-0.2, 0.1, 1], fit:[V(-5, -4, -1), V(4, 13, 3)], layers:{great:1}, lab:() => [['Through the tricuspid valve', L('TV')], ['Lead tip at the RV apex', L('cRV').add(V(1.5, -1.5, 0.5))], ['Superior vena cava', V(-3.6, 7, -0.6)]], note:'Each spike should give a QRS and a pulse (capture)'},
  imp:{dir:[-0.25, 0.1, 1], fit:[V(-2, -4, -1), V(5, 7, 2)], lab:() => [['Inlet in the left ventricle', L('cLV')], ['Crosses the aortic valve', L('AV')], ['Outlet in the ascending aorta', V(-0.6, 4.5, 0.6)]], note:'Pulls blood from the LV and pushes it into the aorta', beads:'imp'},
  tavr:{dir:[-0.3, 0.2, 1], fit:[V(-4, -1, -2), V(2, 5, 2)], lab:() => [['New valve expanded inside the old calcified valve', L('AV')], ['Ascending aorta', V(-0.6, 4.5, 0.6)], ['Coronary ostia must stay open', V(-0.6, 2.6, 1.6)]]},
  cabg:{keep:['cor'], dir:[0.2, 0.15, 1], fit:[V(-5, -4, -1), V(6, 11, 6)], lab:() => [['LIMA to LAD (artery, best long-term)', V(2.5, 0, 4.5)], ['Vein grafts from the aorta', V(-1, 5, 2.5)], ['Right coronary graft', V(-4, -1, 3)]]},
  swires:{dir:[0.25, 0.1, 1], ribs:1, fit:[V(-6, -5, 2), V(3, 7, 9)], layers:{medi:1}, lab:() => [['Steel wires through the sternum', V(-2, 1, 8.3)], ['Sternum (median sternotomy)', V(-2, 5, 8.4)]]},
  cpb:{dir:[0, 0.1, 1], fit:[V(-5, -5, -1), V(4, 12, 11)], layers:{great:1}, lab:() => [['Aortic cannula (oxygenated blood in)', V(-0.6, 6, 1.5)], ['Venous cannula in the right atrium', L('cRA')], ['Cross-clamp', V(-0.6, 5, 1)], ['Cardioplegia line', V(-0.8, 3.5, 2)]], note:'Venous blood drains to the machine, is oxygenated and returns to the aorta', beads:'cpb'},
};
SPEC.impella = SPEC.imp;
const box = k => { const o = obj(k); if (!o) return null; const b = new THREE.Box3().setFromObject(o); return b.isEmpty() ? null : b; };

// see-through rib cage (ribs 1-10) for the chest devices: elliptical arcs, sloping down to the front
let RIBS = null;
function ribs() {
  if (RIBS) return RIBS;
  RIBS = new THREE.Group(); RIBS.visible = false;
  const mat = new THREE.MeshStandardMaterial({color:0xe8dcc4, roughness:0.7, transparent:true, opacity:0.32, depthWrite:false});
  for (let i = 0; i < 10; i++) {
    const yb = 15 - i * 2.9, rx = 6 + Math.min(i, 5) * 1.6, rz = 6.5 + Math.min(i, 5) * 0.6, cx = -1.8, cz = -1.6;
    for (const s of [-1, 1]) {
      const pts = []; for (let j = 0; j <= 16; j++) { const a = -Math.PI / 2 + j / 16 * Math.PI * 0.92; pts.push(V(cx + s * rx * Math.cos(a), yb - 3.6 * (j / 16) ** 1.4, cz - rz * Math.sin(-a))); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.32 - i * 0.008, 6), mat); m.raycast = () => {}; RIBS.add(m);
    }
  }
  get().root.add(RIBS); return RIBS;
}
// beads along a device: we follow each tube of the device group
let beadsG = null, slow = false;
function beads(k) {
  if (beadsG) { beadsG.parent?.remove(beadsG); beadsG = null; }
  const o = obj(k); if (!o) return;
  beadsG = new THREE.Group(); beadsG.userData.list = [];
  o.updateMatrixWorld(true);
  o.traverse(m => {
    if (!m.isMesh || m.userData.ghost || m.geometry?.type !== 'TubeGeometry' || !m.geometry.parameters?.path) return;
    const path = m.geometry.parameters.path, len = path.getLength(); if (len < 2) return;
    const red = (m.material?.color?.r ?? 0) > 0.6 && (m.material?.color?.g ?? 0) < 0.5, blue = (m.material?.color?.b ?? 0) > 0.6 && (m.material?.color?.r ?? 0) < 0.4;
    const col = red ? 0xff5040 : blue ? 0x7090ff : k === 'pleural' ? 0xe8f4ff : k === 'chest' || k === 'pdrain' ? 0xd04040 : 0x9fe8ff;
    // drains run out (from the tip end at path start), cannulas: blue drains out, red returns in
    const dir = ['pleural', 'chest', 'pdrain'].includes(k) ? -1 : blue ? -1 : 1;
    const geo = new THREE.SphereGeometry(Math.max(0.12, (m.geometry.parameters.radius || 0.2) * 0.6), 8, 6), mat = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false});
    const n = Math.max(6, Math.min(26, Math.round(len * 0.9)));
    for (let i = 0; i < n; i++) { const b = new THREE.Mesh(geo, mat); b.renderOrder = 40; b.userData.u = i / n; beadsG.add(b); beadsG.userData.list.push({b, path, m, dir, sp:3.2 / len}); }
  });
  get().root.add(beadsG);
}
let last = performance.now();
(function loop() {
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (beadsG?.parent) for (const x of beadsG.userData.list) { x.b.userData.u = ((x.b.userData.u + dt * x.sp * x.dir * (slow ? 0.35 : 1)) % 1 + 1) % 1; x.b.position.copy(x.path.getPointAt(x.b.userData.u)).applyMatrix4(x.m.matrixWorld); x.b.visible = !!x.m.parent?.visible || true; }
  requestAnimationFrame(loop);
})();

let DVW = null, H = {}, saved = null;
function dv() {
  if (DVW) return DVW;
  const {renderer} = get();
  DVW = window.DevView({THREE, stage:renderer.domElement.parentElement, canvas:renderer.domElement, camera:() => get().camera, minD:8,
    fly:(t, p) => { const d = p.clone().sub(t); flyTo(t, d, d.length()); }, project:v => { const q = project(v); return q.behind ? null : [q.x, q.y]; }, onSlow:v => { slow = v; }});
  return DVW;
}
export function initDevBest(hooks) { H = hooks; window.__heartBest = k => { devBest(k); return 'ok'; }; }
export function hasBest(k) { return !!SPEC[k]; }
export function devBest(k) {
  const s = SPEC[k]; if (!s) return false;
  if (DVW?.active) DVW.exit(true);   // put the last device's layers back first, or its exit would undo what this one switches on
  H.whole?.(); H.show?.(k);   // a cut left on would slice the leads and tubes away
  if (!saved) saved = {layer:{...S.layer}, see:S.see};
  for (const [l, v] of Object.entries(s.layers || {})) S.layer[l] = !!v;
  if (!['chest', 'pleural', 'pads', 'swires', 'epi', 'lvad', 'cabg'].includes(k)) H.see?.(true);
  S.quiet = OVK[k] || k; S.quietKeep = s.keep || []; if (S.quiet === 'imp') S.quiet = 'impella';
  applyVis(); H.syncLayers?.();
  const r = ribs(); r.visible = !!s.ribs;
  const b = box(k), pts = [...HEART, ...(s.fit || [])]; if (b) pts.push(b.min, b.max);
  beads(s.beads ? k : null);
  const ins = () => insertDevice(k, obj(k), {relabel:l => dv().relabel(l), end:() => { dv().relabel(s.lab()); dv().fit(pts, s.dir, H.card?.()); }});
  dv().show({key:k, title:H.name?.(k) || k, note:s.note || '', fit:pts, dir:s.dir, labels:s.lab(), card:H.card?.(), extra:hasInsert(k) ? [{t:'▶ How it goes in', fn:ins}] : [],
    onExit:() => { stopInsert(); if (r) r.visible = false; if (beadsG) { beadsG.parent?.remove(beadsG); beadsG = null; } S.quiet = null;
      if (saved) { Object.assign(S.layer, saved.layer); H.see?.(saved.see); saved = null; } applyVis(); H.syncLayers?.(); }});
  return true;
}
export function devExit() { DVW?.exit(true); }
