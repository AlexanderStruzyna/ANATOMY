// 🎯 Best view for every line, catheter, cannula, stent and cuff in the Lines tab (devices.js).
// Places the device if needed, lights up the vessels it runs through (everything else dims), adds the heart when the tip
// sits in or near it, frames entry point to tip from the side it goes in, pins labels (skin entry, each vessel on the
// route, where the tip must sit) and runs beads along the device to show which way fluid or blood moves.
import * as C from './core.js?v=1032';
import {DEV} from './devices.js?v=1191';
const {THREE, S} = C;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TIP = {ij_cvc:'Tip: lower SVC / cavo-atrial junction', sc_cvc:'Tip: lower SVC', fem_cvc:'Tip: IVC below the heart', picc:'Tip: lower SVC', dial:'Tip: right atrium',
  swan:'Tip: pulmonary artery (wedges in a branch)', art_rad:'Tip in the radial artery', art_fem:'Tip in the external iliac artery', sheath:'Sheath in the femoral artery',
  iabp:'Balloon tip 2 cm below the left subclavian', ecmo_va:'Drainage from the RA, return up the iliac artery', ecmo_vv:'Drain from the IVC, return into the RA', reboa:'Balloon in zone 1 (above the celiac)'};
const NOTE = {ij_cvc:'Infusions run in toward the heart', sc_cvc:'Infusions run in toward the heart', fem_cvc:'Infusions run up the iliac vein into the IVC', picc:'Long line from the arm to the SVC',
  dial:'Red limb draws blood out, blue limb returns it', swan:'Floats with the blood through the RA, RV and pulmonary valve', art_rad:'Each beat pushes against the column: the pressure trace', art_fem:'Each beat pushes against the column: the pressure trace',
  iabp:'Inflates in diastole, deflates just before systole', ecmo_va:'Blue cannula drains, red cannula returns oxygenated blood', ecmo_vv:'Blue drains, red returns: blood is oxygenated before the heart',
  avf:'Arterial blood rushes into the vein: thrill and bruit', tourniquet:'Stops arterial inflow below the cuff', binder:'Closes the pelvic ring at the greater trochanters'};
const ZA = new THREE.Vector3(0, 0, 1);
let DVW = null, flows = [], slow = false, cur = null;
function dv() {
  if (DVW) return DVW;
  const {renderer, camera} = C.get(), stage = renderer.domElement.parentElement;
  DVW = window.DevView({THREE, stage, canvas:renderer.domElement, camera:() => C.get().camera, fly:(t, p) => C.flyTo(t.toArray(), p.toArray()), project:p => C.project(p), onSlow:v => { slow = v; }, minD:5});
  return DVW;
}
const entryPt = e => C.vPoint(e[0], e[1]).add(V(...(e[2] || [0, 0, 0])));
function routeEnd(it) { const r = it.route.at(-1); return it.extra?.length ? V(...it.extra.at(-1)) : C.vPoint(r[0], r[2]); }
function build(id) {
  const d = DEV[id], pts = [], labs = [], keys = new Set(), seen = new Set();
  const g = S.dev[id]; if (g) { const b = new THREE.Box3().setFromObject(g); if (!b.isEmpty()) pts.push(b.min.clone(), b.max.clone()); }
  let side = 0, heart = false;
  for (const it of d.items) {
    if (it.route) {
      const e = it.entry ? entryPt(it.entry) : C.vPoint(it.route[0][0], it.route[0][1]); pts.push(e); side += e.x;
      if (!seen.has('entry')) { labs.push([id === 'ecmo_va' || id === 'ecmo_vv' ? 'Cannula entry' : 'Skin entry', e]); seen.add('entry'); }
      for (const [k] of it.route) keys.add(k);   // the vessels on the route get the simulator's own highlight labels
      const tip = routeEnd(it); pts.push(tip); if (/^(svc|ivc|ij_|bcv)/.test(it.route.at(-1)[0]) || it.extra) heart = true;
      if (!seen.has('tip') && TIP[id]) { labs.push([TIP[id], tip]); seen.add('tip'); }
    } else if (it.stent || it.graft) { const [k, a, b] = it.stent || it.graft; keys.add(k); labs.push([id === 'evar' ? 'Stent graft below the renal arteries' : (it.graft ? 'Stent graft in the ' : 'Stent in the ') + (S.vk[k]?.name || k).toLowerCase(), C.vPoint(k, (a + b) / 2)]); for (const [lk] of it.legs || []) keys.add(lk); pts.push(C.vPoint(k, a), C.vPoint(k, b)); }
    else if (it.filter) { keys.add(it.filter[0]); keys.add('rv_R'); keys.add('rv_L'); const p = C.vPoint(...it.filter); labs.push(['Filter in the IVC below the renal veins', p]); pts.push(p.clone().add(V(0, 9, 0)), p.clone().add(V(0, -8, 0))); }
    else if (it.balloon) { keys.add(it.balloon[0]); const p = C.vPoint(it.balloon[0], (it.balloon[1] + it.balloon[2]) / 2); labs.push([it.pulse ? 'Balloon in the descending aorta' : 'Occlusion balloon', p]); pts.push(p); }
    else if (it.link) { for (const [k] of it.link) keys.add(k); keys.add('brach_L'); keys.add('uln_L'); keys.add('ceph_L'); const p = C.vPoint(...it.link[0]); labs.push(['Anastomosis: radial artery to cephalic vein', p], ['Radial artery', C.vPoint('rad_L', 0.6)], ['Arterialized cephalic vein', C.vPoint('ceph_L', 0.25)], ['Ulnar artery', C.vPoint('uln_L', 0.6)]); pts.push(p, C.vPoint('ceph_L', 0.35), C.vPoint('rad_L', 0.4)); side += p.x; }
    else if (it.cuff) { const p = V(it.cuff[0], it.cuff[1], it.cuff[2]); pts.push(p.clone().add(V(-it.cuff[3], 8, 0)), p.clone().add(V(it.cuff[3], -10, 0))); labs.push([id === 'binder' ? 'Binder over the greater trochanters' : 'Tourniquet: 5-7 cm above the wound', p.clone().add(V(0, 0, it.cuff[3] * 0.4))]); if (id === 'tourniquet') { keys.add('sfa_R'); keys.add('cfa_R'); keys.add('pop_R'); labs.push(['Femoral artery compressed', C.vPoint('sfa_R', 0.5)]); } side += p.x; }
    else if (it.sphere) { const p = V(...(S.dev[id]?.children.find(c => c.userData.at)?.userData.at || it.sphere)); pts.push(p.clone().add(V(-6, 8, 0)), p.clone().add(V(6, -8, 0))); labs.push(['IO needle: flat medial tibia, 2 cm below the tuberosity', p]); side += p.x; }
  }
  if (heart && S.heart) { const b = new THREE.Box3().setFromObject(S.heart.mesh || S.heart); if (!b.isEmpty()) { pts.push(b.min.clone(), b.max.clone()); labs.push(['Heart', b.getCenter(V()).add(V(2.5, -1.5, 2))]); } }
  const dir = Math.abs(side) < 2 ? [0, 0.12, 1] : side < 0 ? [-0.45, 0.15, 1] : [0.45, 0.15, 1];
  return {pts, labs, keys:[...keys], dir, heart};
}
// light running along each tube of the device: direction by what the line does
function beads(id) {
  for (const f of flows) f.g.parent?.remove(f.g); flows = [];
  const d = DEV[id], g0 = S.dev[id]; if (!g0) return;
  d.items.forEach((it, i) => {
    if (!it.route && !it.link) return;
    let pts = it.link ? it.link.map(([k, u]) => C.vPoint(k, u)) : C.routePoints(it.route, it.entry); if (it.extra) pts = pts.concat(it.extra.map(p => V(...p)));
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.3);
    const out = (id === 'ecmo_va' || id === 'ecmo_vv') && it.mat === 'devB';
    const col = it.mat === 'devR' ? 0xff5040 : out ? 0x6a8aff : id === 'swan' ? 0xffe070 : 0x9fe8ff;
    const g = new THREE.Group(); const geo = new THREE.SphereGeometry(Math.max(0.05, (it.r || 0.07) * 0.7), 8, 8).scale(1, 1, 5);
    const mat = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.8, depthTest:false}), halo = new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.2, depthTest:false, blending:THREE.AdditiveBlending, depthWrite:false});
    const n = Math.max(8, Math.min(30, Math.round(curve.getLength() * 0.8))), ms = [];
    for (let j = 0; j < n; j++) { const m = new THREE.Mesh(geo, mat); m.renderOrder = 20; const h = new THREE.Mesh(geo, halo); h.scale.set(2, 2, 1.25); m.add(h); m.userData.u = j / n; g.add(m); ms.push(m); }
    g0.add(g); flows.push({g, ms, curve, dir:out ? -1 : 1, speed:(it.link ? 0.35 : 0.12) * 12 / Math.max(6, curve.getLength()), pulse:it.mat === 'devR' || !!it.link, dual:id === 'dial'});
  });
}
C.on('frame', dt => {
  if (!flows.length) return;
  const ph = ((performance.now() / 1000) * (S.hr || 72) / 60) % 1, beat = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0;
  for (const f of flows) {
    if (!f.g.parent) continue;
    const k = dt * f.speed * (slow ? 0.35 : 1) * (f.pulse ? 0.4 + 1.7 * beat : 1);
    f.ms.forEach((m, j) => { const back = f.dual && j % 2; m.userData.u = ((m.userData.u + k * (back ? -1 : 1) * f.dir) % 1 + 1) % 1; m.position.copy(f.curve.getPointAt(m.userData.u)); m.quaternion.setFromUnitVectors(ZA, f.curve.getTangentAt(m.userData.u)); m.material.color && back && (m.children[0].visible = true); });
  }
});
let ui = null, was = {see:2, iso:null, keep:null};
// what stays in the picture: the vessels on the route, where they lead to and the big branches beside them
function around(b) {
  const set = new Set(b.keys); for (const k of b.keys) { const ob = S.vk[k]; if (!ob) continue; let p = ob.p; if (p) set.add(p.k); if (p && ob.kind !== 'a') while (p.p) { p = p.p; set.add(p.k); } ob.children.filter(c => !(b.heart && /^(ita|itv|azy|hem)/.test(c.k))).sort((x, y) => y.R[0] - x.R[0]).slice(0, 6).forEach(c => set.add(c.k)); }
  return [...set];
}
export function initDevBest(hooks) { ui = hooks; window.__vasBest = name => { const id = Object.keys(DEV).find(k => DEV[k].n.startsWith(name) || k === name); return id ? (devBest(id), 'ok') : 'none'; }; }
export function devBest(id) {
  const d = DEV[id]; if (!d) return;
  if (!S.dev[id]) { C.addDevice(id, d); ui?.sync?.(); }
  const b = build(id); if (!cur) was = {see:S.see, iso:S.iso, keep:S.isoKeep}; cur = id;
  if (S.see !== 2) C.setSee(2); C.setIso(around(b), b.heart ? ['bone', 'heart'] : ['bone']); C.setHighlight(b.keys);      // the vessels it runs through, cut open along it, the bones as a faint outline
  C.glow(null);
  beads(id);
  dv().show({key:id, title:d.n, note:NOTE[id] || '', fit:b.pts, dir:b.dir, labels:b.labs, card:ui?.card?.(),
    extra:[{t:'ℹ Details', fn:() => ui?.details?.(id)}],
    onExit:() => { if (cur === id) { cur = null; C.setIso(was.iso ? [...was.iso] : null, was.keep ? [...was.keep] : null); if (was.see !== S.see) C.setSee(was.see); C.setHighlight([]); C.glow(null); for (const f of flows) f.g.parent?.remove(f.g); flows = []; } }});
}
export function devExit(id) { if (cur === id) DVW?.exit(true); }
