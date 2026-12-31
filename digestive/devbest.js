// Device best view for the digestive simulator: a "🎯 Device view" chip appears whenever a tube, stent or drain is in.
// Tapping it frames the device with the anatomy needed to understand it, pins labels, makes the gut and liver
// see-through and runs moving beads along the device (feed, blood, bile, pus, ascites). Uses shared devview.js.
import * as C from './core.js?v=870';
const {S} = C;
const P = (k, dx = 0, dy = 0, dz = 0) => () => { const v = S.lm[k]; return v ? [v[0] + dx, v[1] + dy, v[2] + dz] : null; };
// fit: landmark keys framed with the device; lab: [text, landmark getter or 'tip'/'start']; flow: bead direction (+1 in, -1 out) and colour
const SPEC = {
  ngt:{dir:[0.9, 0.05, 0.55], fit:['max_hi', 'gej', 'sto_body', 'hyoid'], flow:[1, 0xffe08a], glass:1,
    note:'Nose → pharynx → esophagus → through the hiatus; tip 10 cm into the stomach. Check pH or X-ray before use',
    lab:[['Nose (measure nose-ear-xiphoid)', P('max_hi', 0, -1.6, 0.5)], ['Upper esophageal sphincter', P('ues')], ['Hiatus (diaphragm)', P('hiatus')], ['Tip in the stomach', 'tip']]},
  ngtlung:{dir:[0.9, 0.05, 0.55], fit:['max_hi', 'ues', 'gej'], flow:[1, 0xff6b6b], layers:{chest:true},
    note:'Wrong turn: into the trachea and right main bronchus. Feeding here causes aspiration pneumonia',
    lab:[['Should go here: esophagus', P('ues', 0, -6, 0)], ['Trachea (wrong path)', P('ues', 0, 0, 2.2)], ['Tip in the right lower lobe', 'tip']]},
  mtube:{dir:[0.5, 0.1, 1], fit:['gej', 'sto_body', 'fundus', 'pylorus'], nobox:1, flow:[0, 0], glass:1, layers:{bone:false},
    note:'Gastric balloon pulled up against the GE junction; esophageal balloon presses on varices. Bridge to TIPS within 24 h',
    lab:[['Esophageal balloon', P('gej', 0, 4, 0)], ['Gastro-esophageal junction', P('gej')], ['Gastric balloon', P('fundus', -2, -1, 1)], ['Stomach', P('sto_body')]]},
  tips:{dir:[-0.25, 0.15, 1], fit:['ivc_top', 'hilum', 'liv_r', 'seg2', 'spl'], flow:[1, 0x6c8cff], glass:1, layers:{portal:true, vein:true, bone:false, wall:false},
    note:'Stent from a hepatic vein through liver tissue to the portal vein: portal blood bypasses the stiff liver, pressure drops',
    lab:[['Portal vein (high pressure)', 'end'], ['Through the liver', 'mid'], ['Hepatic vein → IVC → heart', 'start'], ['Spleen (backs up in portal hypertension)', P('spl')]]},
  ercpstent:{dir:[-0.2, 0.1, 1], fit:['gb_neck', 'amp', 'd2', 'pn', 'hilum'], flow:[1, 0x7ed957], glass:1, layers:{bone:false, wall:false},
    note:'Plastic stent from the bile duct through the papilla into the duodenum: bile drains past the stone or narrowing',
    lab:[['Common bile duct', 'start'], ['Ampulla / papilla', P('amp')], ['Duodenum (2nd part)', P('d2')], ['Pancreatic head', P('ph')], ['Gallbladder', P('gb')]]},
  chcy:{dir:[-0.5, 0.1, 1], fit:['gb', 'gb_fundus', 'seg5', 'hf'], flow:[-1, 0x7ed957], glass:1, layers:{bone:false, wall:false},
    note:'Drain through skin and liver into the gallbladder: decompresses an infected gallbladder when surgery is too risky',
    lab:[['Gallbladder fundus', P('gb_fundus')], ['Liver segment 5', P('seg5')], ['Out to the bag', 'end']]},
  para:{dir:[0.5, 0.05, 1], fit:['umb', 'sig', 'desc', 'caecum'], flow:[-1, 0xf3e6a0], layers:{perit:true},
    note:'Left lower quadrant, lateral to the rectus sheath (avoids the inferior epigastric artery), into the ascites',
    lab:[['Needle site (LLQ)', 'start'], ['Ascites', P('sig', 3, 0, 6)], ['Umbilicus', P('umb')], ['Sigmoid colon', P('sig')]]},
  rtube:{dir:[0.3, 0.05, 1], fit:['anus', 'rec', 'sig', 'desc'], flow:[-1, 0xb58a52], glass:1,
    note:'Up through the anus and rectum into the sigmoid: lets gas and stool out (sigmoid volvulus, pseudo-obstruction)',
    lab:[['Anus', P('anus')], ['Rectum', P('rec')], ['Sigmoid colon', P('sig')], ['Tube tip', 'end']]},
  pdrain:{dir:[0.4, 0.15, 1], fit:['pb', 'pt', 'sto_body', 'spl'], flow:[-1, 0xd6c27a], glass:1, layers:{bone:false, wall:false},
    note:'Image-guided drain into a pancreatic collection, out through the side',
    lab:[['Collection by the pancreas', 'start'], ['Pancreas body', P('pb', 0, -1.5, 0)], ['Stomach', P('sto_body')], ['Out to the bag', 'end']]},
  ldrain:{dir:[-0.8, 0.1, 0.6], fit:['seg7', 'seg8', 'liv_r', 'seg6'], flow:[-1, 0xd6c27a], glass:1,
    note:'Through the right flank between the ribs into the abscess in segment 7; pus drains out while antibiotics work',
    lab:[['Abscess (segment 7)', 'start'], ['Right lobe of the liver', P('liv_r')], ['Out through the flank', 'end']]},
  scope:{dir:[0.85, 0.05, 0.6], fit:['mand_hi', 'gej', 'sto_body', 'd2'], flow:[0, 0], glass:1,
    note:'Mouth → esophagus → stomach → duodenum: looks for bleeding, varices, ulcers',
    lab:[['Mouth', P('mand_hi', 0, -2, 2)], ['Esophagus', P('ues', 0, -10, 0)], ['Stomach', P('sto_body')], ['Scope tip (duodenum)', 'end']]},
};
const NAME = id => S.dev[id]?.userData.key || id;
let onTop = [], DV, chip, cur = null, saved = null, beads = null, slow = false, seen = new Set(), T;
const curveOf = g => { const m = g.children.find(m => m.geometry?.parameters?.path); return m?.geometry.parameters.path; };
function stopBeads() { if (beads) { beads.parent?.remove(beads); beads.children.forEach(m => m.geometry.dispose()); beads = null; } }
function startBeads(sp, g) {
  stopBeads(); const c = curveOf(g); if (!c || !sp.flow[0]) return;
  beads = new T.Group(); const r = Math.max(0.14, (c.getLength() > 40 ? 0.22 : 0.16));
  for (let i = 0; i < 12; i++) { const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({color:sp.flow[1], transparent:true, depthTest:false}));
    m.renderOrder = 9; m.userData.u = i / 12; const h = new T.Mesh(new T.SphereGeometry(r * 2.2, 10, 8), new T.MeshBasicMaterial({color:sp.flow[1], transparent:true, opacity:0.22, depthWrite:false, depthTest:false})); h.renderOrder = 8; m.add(h); beads.add(m); }
  beads.userData = {c, v:sp.flow[0]}; g.add(beads);
}
function tick(dt) {
  if (!beads) return; const {c, v} = beads.userData, sp = (slow ? 0.05 : 0.14) * v;
  for (const m of beads.children) { let u = m.userData.u + sp * dt; u -= Math.floor(u); m.userData.u = u; m.position.copy(c.getPoint(u)); m.material.opacity = 0.3 + 0.65 * Math.sin(Math.PI * u); }
}
const pt = (g, w) => { const c = curveOf(g); if (!c) return null; return c.getPoint(w === 'start' ? 0 : w === 'mid' ? 0.5 : 1); };
function show(id) {
  const g = S.dev[id], sp = SPEC[id]; if (!g || !sp) return;
  if (DV.active) DV.exit(true);
  saved = {lay:{...S.layer}, see:S.see, glass:!!S.glass};
  C.setSee(2); Object.assign(S.layer, sp.layers || {}); C.setLayer('gut', true); if (sp.glass) C.setGlass(true);
  const box = new T.Box3().setFromObject(g), fit = [...(sp.nobox ? [] : [box.min, box.max]), ...sp.fit.map(k => S.lm[k] && new T.Vector3(...S.lm[k]))];
  const labels = sp.lab.map(([t, w]) => [t, typeof w === 'function' ? () => { const a = w(); return a && new T.Vector3(...a); } : () => pt(g, w === 'tip' ? 'end' : w)]);
  cur = id; document.body.classList.add('dgbest');
  const card = [...document.querySelectorAll('.pop,#info,.card')].find(p => p.offsetParent && p.getBoundingClientRect().width > 120);
  const ids = Object.keys(S.dev).filter(k => SPEC[k]);
  DV.show({key:id, title:NAME(id), note:sp.note, fit, dir:sp.dir, labels, card, onExit:() => exitSel(),
    extra:[...(ids.length > 1 ? [{t:'⏭ Next device', fn:() => show(ids[(ids.indexOf(id) + 1) % ids.length])}] : []), {t:'👁 See-through', fn:() => C.setGlass(!S.glass)}]});
  onTop = []; g.traverse(m => { if (m.isMesh && m.material) { onTop.push([m, m.material, m.renderOrder]); m.material = m.material.clone(); m.material.depthTest = false; m.material.transparent = true; m.material.opacity = Math.min(m.material.opacity ?? 1, 0.95); m.renderOrder = 7; } });
  startBeads(sp, g);
}
function exitSel() {
  for (const [m, mat, r] of onTop) { m.material.dispose(); m.material = mat; m.renderOrder = r; } onTop = [];
  stopBeads(); cur = null; document.body.classList.remove('dgbest');
  if (saved) { for (const [k, v] of Object.entries(saved.lay)) S.layer[k] = v; C.setGlass(saved.glass); C.setSee(saved.see); saved = null; }
}
function sync() {
  const ids = Object.keys(S.dev).filter(k => SPEC[k] && k !== 'scope' || (k === 'scope' && cur === 'scope'));
  if (cur && !S.dev[cur]) DV.exit();
  chip.hidden = !ids.length || !!cur; if (!ids.length) return;
  const fresh = ids.find(k => !seen.has(k)), id = fresh || ids[0];
  chip.dataset.k = id; chip.textContent = (fresh ? '🎯 See the new ' : '🎯 Device view: ') + NAME(id).replace(/\s*\(.*\)/, '').replace(/^./, c => fresh ? c.toLowerCase() : c);
  chip.classList.toggle('new', !!fresh);
}
export function initDevBest() {
  T = C.THREE; const stage = document.getElementById('stage') || document.querySelector('canvas').parentElement, cv = stage.querySelector('canvas');
  const {camera} = C.get();
  DV = window.DevView({THREE:T, stage, canvas:cv, camera:() => camera, fly:(t, p) => { S.focusR = 0; C.flyTo(t.toArray(), p.toArray()); }, project:v => C.project(v), onSlow:v => { slow = v; }});
  const st = document.createElement('style'); st.textContent = `
html.wdwalk #dvChip{display:none}
#dvChip{position:absolute;right:10px;bottom:52px;z-index:6;font:600 13px system-ui;color:#e6f6ff;background:rgba(14,34,46,.9);border:1px solid #3c90b4;border-radius:18px;padding:6px 12px;cursor:pointer;max-width:calc(100% - 20px)}
#dvChip.new{animation:dvp 1.6s ease-in-out 4;border-color:#6fd6ff}@keyframes dvp{50%{box-shadow:0 0 0 6px rgba(111,214,255,.25)}}
body.dgbest #labels,body.dgbest .lbls{display:none}
@media (max-width:700px){#dvChip{font-size:12px;bottom:50px;right:6px;padding:5px 10px}}`;
  document.head.appendChild(st);
  chip = document.createElement('button'); chip.id = 'dvChip'; chip.hidden = true; stage.appendChild(chip);
  chip.onclick = () => { const k = chip.dataset.k; seen.add(k); show(k); };
  setInterval(sync, 600); C.on('frame', dt => tick(Math.min(0.1, dt || 0.016)));
  window.__digBest = {show, exit:() => DV.exit()};
}
