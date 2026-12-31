// Device best view for the lungs simulator: a "🎯 Device view" chip appears whenever a tube, drain or line is in.
// Tapping it frames the device with the anatomy needed to judge its position (ribs, carina, SVC, diaphragm...),
// pins labels and runs moving beads (air, drainage, infusion). Uses the shared DevView overlay (devview.js).
import * as C from './core.js?v=911';
import {VS, LM, devGroups} from './path.js?v=911';
const {THREE, S} = C;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// what to show for each device: fit points, view direction, layers to switch on, labels and the moving beads
const SPEC = {
  ett: pos => ({t:'Endotracheal tube', g:'ett-' + pos, dir:[0.55, 0.1, 1], lay:{ribs:true, medi:true},
    note:pos === 'R' ? 'Too deep: in the right main bronchus, the left lung gets no air' : pos === 'high' ? 'Too high: cuff at the cords, leak and risk of falling out' : pos === 'eso' ? 'In the esophagus: no CO2 trace, stomach fills' : pos === 'out' ? 'Out of the windpipe: the tip lies above the vocal cords, no CO2 trace' : 'Tip 3–5 cm above the carina (T2–T4 on X-ray)',
    fit:() => [V(0.4, 33, 9), LM.carina, LM.hilum[0], LM.hilum[1]],
    lab:g => [['Mouth / teeth (21–23 cm mark)', V(0.4, 32, 9)], ['Vocal cords', V(LM.trTop.x, LM.trTop.y + 2.2, LM.trTop.z + 1)], ['Cuff', () => cuffOf(g)], ['Tube tip', () => g.userData.tip], ['Carina', LM.carina], ['Right main bronchus', LM.mainR], ['Left main bronchus', LM.mainL]],
    flow:'air'}),
  trach: () => ({t:'Tracheostomy tube', g:'trach', dir:[1, 0.15, 0.8], lay:{ribs:true, medi:true}, note:'Enters the trachea below the cricoid (rings 2–3), cuff inflated',
    fit:() => [V(LM.trTop.x, LM.trTop.y + 3, LM.trTop.z + 8), LM.carina, V(LM.trTop.x, LM.trTop.y - 9, LM.trTop.z)],
    lab:() => [['Neck skin / flange', V(LM.trTop.x, LM.trTop.y - 1.5, LM.trTop.z + 6.6)], ['Larynx', V(LM.trTop.x, LM.trTop.y + 2, LM.trTop.z + 1)], ['Trachea', V(LM.trTop.x, LM.trTop.y - 5, LM.trTop.z)], ['Carina', LM.carina]], flow:'air'}),
  ctube: s => ({t:'Chest drain (' + (s ? 'left' : 'right') + ')', g:'ctube' + s, dir:[s ? 0.85 : -0.85, 0.1, 0.55], lay:{ribs:true}, see:true,
    note:'Safe triangle: 4th–5th space, mid-axillary line, just above a rib; aimed up for air, down and back for fluid',
    fit:() => [LM.ics5[s].clone().add(V(s ? 8 : -8, -4, 2)), LM.apex[s], LM.ics5[s].clone().add(V(0, -6, 0)), LM.hilum[s]],
    lab:g => [['5th intercostal space', LM.ics5[s]], ['Tip toward the apex', () => g.userData.tip], ['Lung apex', LM.apex[s].clone().add(V(0, 1.5, 0))], ['Hilum (lung root)', LM.hilum[s]], ['To the drain bottle', LM.ics5[s].clone().add(V(s ? 7 : -7, -3, 2))]], flow:'drain', side:s}),
  needle: s => ({t:'Needle decompression (' + (s ? 'left' : 'right') + ')', g:'needle' + s, dir:[s ? 0.85 : -0.85, 0.1, 0.65], lay:{ribs:true}, see:true,
    note:'Adults: 4th or 5th space, just in front of the mid-axillary line. A chest drain must follow',
    fit:() => [LM.ndl[s].clone().add(V(s ? 6 : -6, -3, 2)), LM.apex[s], LM.ndl[s].clone().add(V(0, -7, 0)), LM.hilum[s]],
    lab:g => [['4th intercostal space', LM.ndl[s]], ['Air escaping', LM.ndl[s].clone().add(V(s ? 6 : -6, 0.6, 2.1))], ['Tip in the trapped air', () => g.userData.tip], ['Lung apex', LM.apex[s]], ['Hilum (lung root)', LM.hilum[s]]], flow:'air-out', side:s}),
  cvc: () => ({t:'Central line (right IJ)', g:'cvc', dir:[-0.35, 0.12, 1], lay:{ribs:true, heart:true}, see:true,
    note:'Internal jugular → brachiocephalic → SVC; tip at the cavo-atrial junction, about at the carina level or just below',
    fit:() => [LM.rij[0], LM.svc[LM.svc.length - 1].clone().add(V(0, -4, 0)), LM.apex[0].clone().add(V(-3, 0, 0)), LM.apex[1]],
    lab:() => [['Right internal jugular', LM.rij[Math.floor(LM.rij.length / 3)]], ['Lung apex (pneumothorax risk)', LM.apex[0]], ['Superior vena cava', LM.svc[Math.floor(LM.svc.length / 2)]], ['Tip: cavo-atrial junction', LM.svc[LM.svc.length - 1]], ['Carina', LM.carina]], flow:'in'}),
  ngt: () => ({t:'Nasogastric tube', g:'ngt', dir:[0.9, 0.05, 0.6], lay:{ribs:true, medi:true, diaph:true},
    note:'Down the esophagus behind the trachea, through the diaphragm; tip 10 cm into the stomach, left of midline',
    fit:() => [V(0.2, 30, 7), LM.eso[LM.eso.length - 1].clone().add(V(2.5, -6, 0)), LM.carina],
    lab:() => [['Esophagus (behind the trachea)', LM.eso[Math.floor(LM.eso.length / 3)]], ['Carina (tube must stay midline, not branch)', LM.carina], ['Diaphragm', LM.eso[LM.eso.length - 1]], ['Tip in the stomach', LM.eso[LM.eso.length - 1].clone().add(V(2.5, -6, 1.5))]], flow:'in'}),
  bronch: () => ({t:'Bronchoscope', g:'bronch', dir:[0.4, 0.2, 1], lay:{medi:true}, see:true, note:'Through the tube, past the carina into the blocked bronchus to suction the plug',
    fit:() => [LM.trTop, LM.carina, LM.mainL, LM.mainR, LM.hilum[1]],
    lab:g => [['Carina', LM.carina], ['Scope tip', () => g.userData.tip], ['Left main bronchus', LM.mainL], ['Right main bronchus', LM.mainR]], flow:'out'}),
};
function cuffOf(g) { const c = g.children.find(m => m.userData.name === 'ETT cuff'); return c ? c.position : null; }
function active() {
  const d = VS.dev, out = [];
  if (d.ett) out.push(['ett', d.ett]); if (d.trach) out.push(['trach']);
  for (const s of [0, 1]) { if (d.ctube[s]) out.push(['ctube', s]); if (d.needle[s]) out.push(['needle', s]); }
  if (d.cvc) out.push(['cvc']); if (d.ngt) out.push(['ngt']); if (d.bronch) out.push(['bronch']);
  return out;
}
const keyOf = a => a.join(':');

let onTop = [], DV, chip, curKey = null, saved = null, beads = null, slow = false, lastInsp = 0, seenKeys = new Set();
function stopBeads() { if (beads) { beads.parent?.remove(beads); beads.children.forEach(m => m.geometry.dispose()); beads = null; } }
function startBeads(sp, g) {
  stopBeads(); const tube = g.children.find(m => m.userData.curve); if (!tube) return;
  const curve = tube.userData.curve, col = {air:0xbfeaff, 'air-out':0xbfeaff, drain:0xc0392b, in:0xffe08a, out:0x9ad8ff}[sp.flow] || 0xffffff;
  beads = new THREE.Group(); beads.userData.fx = true;
  const r = Math.max(0.16, (tube.geometry.parameters?.radius || 0.3) * 0.55), n = sp.flow === 'drain' ? 10 : 14;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.95, depthTest:false}));
    m.renderOrder = 9; m.userData.u = i / n; beads.add(m);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 2.1, 10, 8), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.22, depthWrite:false, depthTest:false}));
    halo.renderOrder = 8; m.add(halo);
  }
  beads.userData.curve = curve; beads.userData.flow = sp.flow; g.add(beads);
}
function tickBeads(dt) {
  if (!beads) return; const f = beads.userData.flow, c = beads.userData.curve, insp = C.U.uInsp.value;
  // air in the ETT follows the breath: in during inspiration, out during expiration
  let v = 0.25; if (f === 'air') { const d = insp - lastInsp; v = d > 0.0005 ? 0.55 : d < -0.0005 ? -0.4 : 0; }
  else if (f === 'drain' || f === 'out' || f === 'air-out') v = -0.18; else if (f === 'in') v = 0.22;
  lastInsp = insp; if (slow) v *= 0.35;
  for (const m of beads.children) { let u = m.userData.u + v * dt; u -= Math.floor(u); m.userData.u = u; m.position.copy(c.getPoint(u));
    m.material.opacity = 0.35 + 0.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))); }
}
function show(a) {
  const sp = SPEC[a[0]](a[1]), g = devGroups()[sp.g]; if (!g) return;
  if (DV.active) DV.exit(true);
  saved = {lay:{...S.layer}, see:S.see};
  S.layer.dev = true; Object.assign(S.layer, sp.lay || {}); if (sp.see) S.see = true; C.applyVis();
  curKey = keyOf(a); document.body.classList.add('lgbest');
  const list = active(), extra = [];
  if (list.length > 1) extra.push({t:'⏭ Next device', fn:() => { const i = list.findIndex(x => keyOf(x) === curKey); show(list[(i + 1) % list.length]); }});
  extra.push({t:S.see ? '🫁 Solid lungs' : '🫁 See-through', fn:() => { S.see = !S.see; C.applyVis(); }});
  const card = [...document.querySelectorAll('.pop')].find(p => p.offsetParent && getComputedStyle(p).display !== 'none');
  DV.show({key:curKey, title:sp.t, note:sp.note, fit:sp.fit(), dir:sp.dir, labels:sp.lab(g), extra, card, onExit:quiet => exitSel(quiet)});
  onTop = [];
  g.traverse(m => { if (m.isMesh && m.material && !m.userData.fx) { onTop.push([m, m.material.depthTest, m.renderOrder]); m.material.depthTest = false; m.renderOrder = 7; } });
  startBeads(sp, g); C.emit?.('devbest', sp.g);
}
function exitSel() {
  stopBeads(); for (const [m, d, r] of onTop) { m.material.depthTest = d; m.renderOrder = r; } onTop = []; document.body.classList.remove('lgbest'); curKey = null;
  if (saved) { Object.assign(S.layer, saved.lay); S.see = saved.see; saved = null; C.applyVis(); }
}
function syncChip() {
  const list = active(); chip.hidden = !list.length || !!curKey;
  const fresh = list.find(a => !seenKeys.has(keyOf(a)));
  if (list.length) { const a = fresh || list[0]; chip.dataset.k = keyOf(a); chip.textContent = '🎯 ' + (fresh ? 'See the new ' : 'Device view: ') + SPEC[a[0]](a[1]).t.replace(/\s*\(.*\)/, '').toLowerCase().replace(/^./, c => fresh ? c : c.toUpperCase());
    chip.classList.toggle('new', !!fresh); }
  if (curKey && !list.some(a => keyOf(a) === curKey)) DV.exit();
}
export function initDevBest() {
  const stage = document.getElementById('stage'), cv = stage.querySelector('canvas');
  const {camera} = C.get();
  DV = window.DevView({THREE, stage, canvas:cv, camera:() => camera,
    fly:(t, p) => { const d = p.clone().sub(t); C.flyTo(t, d, d.length()); },
    project:v => { const q = C.project(v); return q.behind ? null : [q.x, q.y]; },
    onSlow:v => { slow = v; }});
  const st = document.createElement('style'); st.textContent = `
html.wdwalk #dvChip{display:none}
#dvChip{position:absolute;right:84px;bottom:104px;z-index:6;font:600 13px system-ui;color:#e6f6ff;background:rgba(14,34,46,.9);border:1px solid #3c90b4;border-radius:18px;padding:6px 12px;cursor:pointer;max-width:calc(100% - 100px)}
#dvChip.new{animation:dvp 1.6s ease-in-out 4;border-color:#6fd6ff}@keyframes dvp{50%{box-shadow:0 0 0 6px rgba(111,214,255,.25)}}
body.lgbest #labels{display:none}
@media (max-width:700px){#dvChip{font-size:12px;bottom:50px;right:6px;padding:5px 10px}}`;
  document.head.appendChild(st);
  chip = document.createElement('button'); chip.id = 'dvChip'; chip.hidden = true; stage.appendChild(chip);
  chip.onclick = () => { const a = active().find(x => keyOf(x) === chip.dataset.k); if (!a) return; seenKeys.add(chip.dataset.k); show(a); };
  setInterval(syncChip, 600);
  let t0 = performance.now(); (function loop(t) { tickBeads(Math.min(0.1, (t - t0) / 1000)); t0 = t; requestAnimationFrame(loop); })(t0);
  window.__lungBest = {show:k => { const a = active().find(x => keyOf(x) === k) || (k && [k.split(':')[0], isNaN(+k.split(':')[1]) ? k.split(':')[1] : +k.split(':')[1]]); a && show(a); }, active, exit:() => DV.exit()};
}
