// Drawn overlays on the real heart: conduction system, devices (PA catheter, pacing lead, central line, IABP, Impella, TAVR),
// clots, stents, and anatomical labels. Paths are placed from landmarks measured on the BodyParts3D meshes.
import {names} from '../names.js?v=2';
import {smooth} from '../lump.js?v=1';
import {THREE, S, U, addPart, get, project} from './core.js?v=1224';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = k => V(...S.lmk[k]);
const X = {};   // overlay objects
export const OV = X;

function basicMat(col, opts = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({color:col, roughness:0.35, metalness:0.1}, opts));
  (S.extraMats ||= []).push(m); return m;
}
function tube(pts, r, mat, seg = 120, closed = false) {
  const c = new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 10, closed), mat); m.userData.curve = c; return m;
}
function group(name, cat = 'dev') {
  const gr = new THREE.Group(); gr.userData = {name, cat}; gr.visible = false; get().root.add(gr); return gr;
}
// register overlay groups as pickable named parts (so a tap says what they are)
function tag(obj, name) { obj.traverse(o => { if (o.isMesh) o.userData = Object.assign({}, o.userData, {id:'OV-' + name, name, cat:'dev'}); }); }

export function build() {
  const apex = L('apex'), avc = L('avc'), sn = L('sn'), ax = avc.clone().sub(apex).normalize();
  const aR = L('aR'), aL = L('aL'), cRA = L('cRA'), cRV = L('cRV'), cLV = L('cLV'), cLA = L('cLA');
  // ---------------------------------------------------------------- conduction system
  const cond = group('Conduction system (drawn)', 'cond');
  const cm = k => { const m = new THREE.MeshBasicMaterial({color:0xffc83a, transparent:true, opacity:0.95, depthTest:true}); (S.extraMats ||= []).push(m); m.userData.k = k; return m; };
  const SA = V(-3.75, 4.0, 0.1), AVN = aR.clone().lerp(aL, 0.33).addScaledVector(L('avn'), 0.15).add(V(0.2, -0.1, 0.4));
  const HIS = AVN.clone().lerp(apex, 0.12), sept = t => HIS.clone().lerp(apex, t);
  const rbb = [HIS, sept(0.3).addScaledVector(sn, -0.55), sept(0.6).addScaledVector(sn, -0.7), sept(0.86).addScaledVector(sn, -0.6)];
  const lbb = [HIS, sept(0.25).addScaledVector(sn, 0.6), sept(0.55).addScaledVector(sn, 0.75), sept(0.86).addScaledVector(sn, 0.6)];
  const parts = [
    {k:'sa', pts:null, sphere:SA, r:0.32},
    {k:'atr', pts:[SA, V(-3.3, 2.2, 0.4), V(-2.6, 0.6, 0.1), AVN]}, {k:'atr', pts:[SA, V(-2.9, 2.6, -0.7), V(-2.1, 1.0, -0.9), AVN]},
    {k:'atr', pts:[SA, V(-2.2, 3.4, -1.2), V(-0.6, 2.6, -2.4), cLA.clone().add(V(0.8, 0.6, -0.4))]},
    {k:'avn', sphere:AVN, r:0.26}, {k:'his', pts:[AVN, HIS]},
    {k:'bb', pts:rbb}, {k:'bb', pts:lbb}, {k:'bb', pts:[sept(0.25).addScaledVector(sn, 0.6), sept(0.45).addScaledVector(sn, 1.3).add(V(0, 0, -0.8)), cLV.clone().add(V(0.2, 0.4, -1.4))]},
  ];
  // Purkinje fibres fan from the apex up the free walls
  const fan = (side, centre, n) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2.2;
      const dir = centre.clone().sub(apex); const perp = new THREE.Vector3().crossVectors(dir, ax).normalize();
      const p1 = apex.clone().lerp(centre, 0.35).addScaledVector(perp, a * 0.9).addScaledVector(dir.clone().normalize(), -0.2);
      const p2 = apex.clone().lerp(centre, 0.75).addScaledVector(perp, a * 1.8);
      parts.push({k:'purk', pts:[side, p1, p2], r:0.05}); } };
  fan(lbb[3], cLV.clone().add(V(1.0, 0.3, -0.3)), 6); fan(rbb[3], cRV.clone().add(V(-0.6, -0.2, 0.9)), 5);
  for (const p of parts) {
    const mesh = p.sphere ? new THREE.Mesh(new THREE.SphereGeometry(p.r, 18, 12), cm(p.k)) : tube(p.pts, p.r || 0.09, cm(p.k), 48);
    if (p.sphere) mesh.position.copy(p.sphere);
    mesh.renderOrder = 8; cond.add(mesh);
  }
  const nm = {sa:'Sinoatrial (SA) node', atr:'Internodal pathways / Bachmann bundle', avn:'Atrioventricular (AV) node', his:'Bundle of His', bb:'Bundle branches', purk:'Purkinje fibers'};
  cond.traverse(o => { if (o.isMesh) o.userData = {id:'COND-' + o.material.userData.k, name:nm[o.material.userData.k] + ' (drawn)', cat:'cond'}; });
  X.cond = cond;
  // the true course of the wiring on the inner surface of the chambers (ekgwires.json, measured for the EKG section) takes the place of these straight strands as soon as it is there
  const wires = () => fetch('ekgwires.json?v=2').then(r => r.json()).then(j => { const M = {}, seen = {};
    for (const l of j.lines) { const k = l.k === 'his' ? 'his' : l.k === 'atr' || l.k === 'bach' ? 'atr' : l.k === 'lbb' || l.k === 'rbb' ? l.n > 6 ? 'bb' : 'purk' : ''; if (!k || l.p.length < 9) continue; const c = l.k === 'lbb' ? cLV : l.k === 'rbb' ? cRV : null, P = [];
      for (let i = 0; i < l.p.length; i += 3) { const q = V(l.p[i] / 100, l.p[i + 1] / 100, l.p[i + 2] / 100); if (c) q.addScaledVector(c.clone().sub(q).normalize(), 0.07); P.push(q); }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), Math.min(60, P.length * 4), k === 'purk' ? 0.018 : k === 'bb' ? l.n > 12 ? 0.05 : 0.032 : 0.04, 6), m = M[k] ||= {P:[], N:[], I:[]}, o = m.P.length / 3; for (const x of g.attributes.position.array) m.P.push(x); for (const x of g.attributes.normal.array) m.N.push(x); for (const x of g.index.array) m.I.push(x + o); g.dispose(); }
    for (const o of [...cond.children]) { const k = o.material.userData.k; if (!M[k] || o.geometry.type === 'SphereGeometry') continue; if (seen[k]) { cond.remove(o); o.geometry.dispose(); continue; } seen[k] = 1; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M[k].P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M[k].N, 3)); g.setIndex(M[k].I); o.geometry.dispose(); o.geometry = g; }
    window.__X3D?.redraw?.(); }).catch(e => console.warn('wiring', e));
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(wires, {timeout:6000});
  // the SA and AV nodes as their own parts, always on and tappable (the full conduction system stays a separate layer).
  // Real nodes are small pale tan patches: the SA node is a comma-shaped strip under the epicardium where the SVC meets the
  // right atrium; the AV node sits in the floor of the right atrium (Koch's triangle), so it shows in See-through and cut views.
  const nodeMat = basicMat(0xf0d488, {roughness:0.55, emissive:0x4a3a10});
  const nd = (id, n, at, r, sc) => { const m = addPart({id, n, c:'node'}, new THREE.SphereGeometry(r, 22, 14), nodeMat); m.position.copy(at); m.scale.set(...sc); m.renderOrder = 9; return m; };
  // the SA node lies just under the epicardium: find the outer surface of the right atrium wall outward from the RA centre
  let saAt = SA.clone(), saQ = null;
  try { const dir = SA.clone().sub(L('cRA')).setY(0).normalize(), rc = new THREE.Raycaster(SA.clone().addScaledVector(dir, 12), dir.clone().negate(), 0, 24);
    const walls = S.meshes.filter(m => m.userData.cat === 'wall'); walls.forEach(m => m.updateMatrixWorld(true));
    const hit = rc.intersectObjects(walls, false)[0]; if (hit) { const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : dir.clone(); if (n.dot(dir) < 0) n.negate(); saAt = hit.point.clone().addScaledVector(n, -0.055);
      const up = V(0.18, 1, 0.12).addScaledVector(n, -V(0.18, 1, 0.12).dot(n)).normalize(); saQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(up, n), up, n)); } } catch (e) {}
  X.nodes = {sa:nd('NODE-SA', 'Sinoatrial (SA) node', saAt, 0.3, saQ ? [0.62, 1.6, 0.3] : [0.85, 1.7, 0.8]), avn:nd('NODE-AV', 'Atrioventricular (AV) node', AVN, 0.24, [1.4, 0.75, 0.8])};

  if (saQ) X.nodes.sa.quaternion.copy(saQ);          // a flat strip of about 10 mm in the wall, along the ridge between vena cava and atrium

  // ---------------------------------------------------------------- catheters and devices
  const cath = basicMat(0xf3f3ee, {roughness:0.3}), yel = basicMat(0xf2d34a), metal = basicMat(0xc9ced6, {metalness:0.85, roughness:0.25});
  // from the skin of the neck into the right internal jugular vein, down through it and the brachiocephalic vein
  const neckIn = [V(-5.7, 15.9, 2.6), V(-5.0, 14.7, 0.5), V(-4.72, 13.8, -0.5), V(-4.78, 13.0, -0.52)], svcTop = V(-4.6, 12.1, -0.4);
  const venPath = [...neckIn, svcTop, V(-4.05, 10.7, 0.3), V(-3.7, 9.4, 0.12), V(-3.65, 7.4, -0.8), V(-3.5, 6.1, -1.1), V(-3.52, 5.0, -0.6), V(-3.5, 2.5, -0.2)];
  // PA catheter: RIJ -> SVC -> RA -> tricuspid -> RV -> RVOT -> PA -> right PA (wedge)
  const paPts = [...venPath, cRA.clone().add(V(0.2, 0.3, 0.3)), L('TV').add(V(0.2, 0.1, 0.4)), cRV.clone().add(V(0.3, -1.4, 0.3)), V(1.0, -0.3, 2.6), V(0.7, 1.5, 2.5), L('PV'), V(0.4, 3.8, 1.0), V(-1.2, 4.2, -0.1), V(-2.7, 4.2, -1.3), V(-4.1, 3.4, -2.6), V(-5.4, 2.9, -3.1)];
  const paCurve = new THREE.CatmullRomCurve3(paPts, false, 'centripetal');
  const paG = group('Pulmonary artery catheter');
  const paMesh = new THREE.Mesh(new THREE.BufferGeometry(), basicMat(0xeeeeea)); paG.add(paMesh);
  const balloon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), basicMat(0xf5e6c8, {transparent:true, opacity:0.75})); paG.add(balloon);
  X.pa = {g:paG, curve:paCurve, mesh:paMesh, balloon, len:paCurve.getLength(), pos:0.0, inflated:true,
    // fraction of the path where each chamber starts
    marks:null};
  const tAt = p => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const d = paCurve.getPoint(i / 400).distanceTo(p); if (d < bd) { bd = d; best = i / 400; } } return best; };
  X.pa.marks = {ra:tAt(V(-3.5, 2.5, -0.2)) * 0.98, rv:tAt(L('TV')), pa:tAt(L('PV')), wedge:0.97};
  tag(paG, 'Pulmonary artery catheter');
  // temporary transvenous pacing lead to the RV apex
  const pacerG = group('Transvenous pacing lead');
  pacerG.add(tube([...venPath, cRA.clone().add(V(0.3, 0, 0.3)), L('TV').add(V(0.3, -0.2, 0.4)), cRV.clone().add(V(0.6, -1.8, 0.4)), apex.clone().lerp(cRV, 0.32)], 0.08, basicMat(0xb9c6d4, {roughness:0.3})));
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), metal); tip.position.copy(apex.clone().lerp(cRV, 0.32)); pacerG.add(tip);
  tag(pacerG, 'Transvenous pacing lead (RV apex)'); X.pacer = pacerG;
  // central venous catheter: tip at the cavoatrial junction
  const cvcG = group('Central venous catheter');
  cvcG.add(tube(venPath.slice(0, 10).concat([V(-3.55, 4.4, -0.55)]), 0.08, basicMat(0xeaf2f8)));
  tag(cvcG, 'Central venous catheter (tip at the cavoatrial junction)'); X.cvc = cvcG;
  // IABP in the descending thoracic aorta, tip just below the left subclavian artery
  const iabpG = group('Intra-aortic balloon pump');
  const dA = [V(0.09, 5.6, -5.8), V(-0.38, 4.0, -6.45), V(-0.39, 2.78, -6.6), V(-0.42, 0.81, -6.38), V(-0.64, -1.19, -6.04), V(-1.16, -3.28, -4.84), V(-1.09, -5.28, -3.86), V(-0.61, -7.24, -2.98), V(-1.25, -9.19, -2.68), V(-0.98, -15.4, -1.42), V(-1.41, -27.4, 0.1)];
  const iabpCurve = new THREE.CatmullRomCurve3(dA);
  iabpG.add(tube(dA, 0.12, cath, 160));
  const bc = new THREE.CatmullRomCurve3(dA.slice(1, 8)), bm = basicMat(0xe8edf2, {transparent:true, opacity:0.85, roughness:0.2});
  const on = new THREE.Mesh(new THREE.TubeGeometry(bc, 80, 0.66, 16, false), bm), off = new THREE.Mesh(new THREE.TubeGeometry(bc, 80, 0.2, 10, false), bm);
  iabpG.add(on, off); X.iabp = {g:iabpG, on, off, k:0}; tag(iabpG, 'Intra-aortic balloon pump (descending aorta)');
  // Impella: across the aortic valve, inlet in the LV, outlet in the ascending aorta
  const impG = group('Impella microaxial pump');
  const ip = [V(-1.4, 6.6, 0.9), V(-1.5, 4.6, 0.8), V(-1.35, 2.9, 0.5), L('AV'), V(-0.3, 0.2, 0.4), V(0.9, -0.9, 0.5), cLV.clone().add(V(0, -0.4, 0.5))];
  impG.add(tube(ip.slice(0, 3), 0.2, basicMat(0x8fa3b8, {roughness:0.3})), tube(ip.slice(2, 6), 0.21, metal), tube([ip[5], ip[6], ip[6].clone().add(V(0.5, -0.4, 0.3)), ip[6].clone().add(V(0.7, 0.1, 0.5)), ip[6].clone().add(V(0.35, 0.2, 0.2))], 0.07, basicMat(0xf2c94c)));
  tag(impG, 'Impella microaxial pump (across the aortic valve)'); X.imp = impG;
  // TAVR frame at the aortic annulus
  const tavG = group('Transcatheter aortic valve');
  { const A = S.aortic, n = A.n, c = A.c.clone().addScaledVector(n, 0.1), mat = basicMat(0xd2d6dc, {metalness:0.9, roughness:0.3});
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, pts = []; for (let j = 0; j <= 8; j++) { const h = j / 8 * 1.9 - 0.5, rr = 1.12 + 0.18 * Math.sin(j / 8 * Math.PI);
        pts.push(c.clone().addScaledVector(A.u, Math.cos(a + (j % 2) * 0.22) * rr).addScaledVector(A.w, Math.sin(a + (j % 2) * 0.22) * rr).addScaledVector(n, h)); }
      tavG.add(tube(pts, 0.03, mat, 24)); } }
  tag(tavG, 'Transcatheter aortic valve (TAVR)'); X.tavr = tavG;
  // pericardiocentesis needle (subxiphoid)
  const pcG = group('Pericardiocentesis needle');
  pcG.add(tube([V(0.2, -9.5, 6.5), V(0.4, -6.8, 5.0), V(0.7, -5.2, 3.9)], 0.05, metal, 20));
  tag(pcG, 'Pericardiocentesis needle (subxiphoid approach)'); X.pcent = pcG;

  // ---------------------------------------------------------------- coronary clots and stents
  const corPts = id => { const m = S.meshes.find(m => m.userData.id === id); return m ? m.geometry.attributes.position : null; };
  const pick = (id, ref, d0, d1) => { const p = corPts(id); if (!p) return null; const out = new THREE.Vector3(); let n = 0;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const d = v.distanceTo(ref); if (d > d0 && d < d1) { out.add(v); n++; } }
    return n ? out.divideScalar(n) : null; };
  const lm = pick('FMA4685', V(-9, -9, -9), 0, 99);
  const sites = {lad:pick('FMA3862nsn', lm, 1.2, 1.7), lcx:pick('FMA3895', lm, 0.9, 1.4), rca:pick('FMA3802', L('AV'), 1.6, 2.3)};
  X.sites = sites;
  const clotMat = basicMat(0x7a1c1c, {roughness:0.55, emissive:new THREE.Color(0x2a0505)}), stentMat = basicMat(0xd7dbe2, {metalness:0.9, roughness:0.25, wireframe:true});
  clotMat.clippingPlanes = stentMat.clippingPlanes = window.__X3D?.clip || null;   // cut away together with the wall they sit in
  X.clot = {}; X.stent = {};
  for (const [k, p] of Object.entries(sites)) { if (!p) continue;
    const g = group('Clot ' + k); const geo = new THREE.IcosahedronGeometry(0.34, 10); const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) { const f = 1 + 0.25 * Math.sin(pa.getX(i) * 13 + pa.getY(i) * 7) * Math.cos(pa.getZ(i) * 11); pa.setXYZ(i, pa.getX(i) * f, pa.getY(i) * f, pa.getZ(i) * f); }
    smooth(geo); const m = new THREE.Mesh(geo, clotMat); m.position.copy(p); g.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 40), new THREE.MeshBasicMaterial({color:0xffd23c, transparent:true, opacity:0.9, depthTest:false, clippingPlanes:window.__X3D?.clip || null}));
    ring.position.copy(p); ring.renderOrder = 20; g.add(ring); g.userData.ring = ring; X.clot[k] = g;
    tag(g, 'Clot blocking the ' + {lad:'proximal LAD', lcx:'proximal circumflex', rca:'proximal right coronary artery'}[k]);
    const s = group('Stent ' + k); const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.1, 10, 6, true), stentMat); sm.position.copy(p);
    // align the stent with the local vessel direction (towards the vessel centroid beyond the site)
    const far = pick({lad:'FMA3862nsn', lcx:'FMA3895', rca:'FMA3802'}[k], p, 0.4, 1.2); if (far) sm.quaternion.setFromUnitVectors(V(0, 1, 0), far.clone().sub(p).normalize());
    s.add(sm); X.stent[k] = s; tag(s, 'Coronary stent');
  }
  // blood between the layers of the wall (spontaneous coronary artery dissection): a long smooth swelling down the
  // middle and lower LAD, not a round clot. Built from points along the LAD itself, so it follows the real vessel.
  X.wallblood = {};
  { const pts = []; for (let d = 1.8; d < 7.2; d += 0.55) { const q = pick('FMA3862nsn', lm, d, d + 0.55); if (q) pts.push(q); }
    if (pts.length >= 4) { const g = group('Blood in the wall lad'), seg = 80, rad = 12;
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      const geo = new THREE.TubeGeometry(curve, seg, 0.09, rad, false), pa = geo.attributes.position;
      for (let i = 0; i < pa.count; i++) { const u = Math.min(1, Math.floor(i / (rad + 1)) / seg), c0 = curve.getPointAt(u);
        const off = V(pa.getX(i), pa.getY(i), pa.getZ(i)).sub(c0).multiplyScalar(1 + 2.4 * Math.sin(Math.PI * u) ** 1.4);   // fattest in the middle, tapering at both ends
        const w = c0.clone().add(off); pa.setXYZ(i, w.x, w.y, w.z); }
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, clotMat)); X.wallblood.lad = g;
      tag(g, 'Blood in the wall of the mid and lower LAD'); } }
  // saddle pulmonary embolus at the bifurcation and into both pulmonary arteries
  const peG = group('Pulmonary embolus');
  { const t = tube([V(2.6, 4.5, -2.6), V(1.2, 4.3, -0.8), V(0.2, 4.0, 0.3), V(-1.2, 4.2, -0.2), V(-2.7, 4.1, -1.3), V(-3.7, 3.6, -2.2)], 0.42, clotMat, 60);
    const c = V(-0.4, 4.1, -0.6); t.geometry.translate(-c.x, -c.y, -c.z); t.position.copy(c); peG.add(t); }
  tag(peG, 'Saddle pulmonary embolus'); X.pe = peG;
  // a smaller clot in one lung artery only (built cases: vis.peSide 'L' | 'R'); the patient's left is +x
  X.peSide = {};
  for (const [k, pts, n] of [['L', [V(2.6, 4.5, -2.6), V(1.8, 4.4, -1.6), V(1.2, 4.3, -0.8)], 'Clot in the left pulmonary artery'], ['R', [V(-1.6, 4.2, -0.4), V(-2.7, 4.1, -1.3), V(-3.7, 3.6, -2.2)], 'Clot in the right pulmonary artery']]) { const g = group(n); g.add(tube(pts, 0.38, clotMat, 30)); tag(g, n); X.peSide[k] = g; }
  // left atrial appendage thrombus
  const laaG = group('Left atrial appendage thrombus');
  { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), clotMat); m.position.copy(findLAA()); laaG.add(m); }
  tag(laaG, 'Left atrial appendage thrombus'); X.laa = laaG;

  // ---------------------------------------------------------------- labels
  buildLabels();
}
export function findLAA() {
  // the left auricle is the most anterior-left-superior part of the LA region of the wall
  const w = S.meshes.find(m => m.userData.cat === 'wall'); const p = w.geometry.attributes.position, a = w.geometry.attributes.aw;
  let best = null, bs = -1e9;
  for (let i = 0; i < p.count; i++) if (a.getX(i) > 0.007 && a.getX(i) < 0.009) { const s = p.getX(i) * 0.8 + p.getZ(i) * 0.5 + p.getY(i) * 0.4; if (s > bs) { bs = s; best = V(p.getX(i), p.getY(i), p.getZ(i)); } }
  return best ? best.add(V(-0.5, -0.1, -0.4)) : V(3, 1.5, 0);
}

// ---------------------------------------------------------------- per-frame update for devices and conduction
export function update(eng, t, mech) {
  if (X.cond?.visible) {
    const c = eng.cond(t);
    X.cond.traverse(o => { if (o.isMesh) { const k = o.material.userData.k, v = Math.max(c[k] || 0, k === 'purk' || k === 'bb' ? c.ven * 0.8 : 0);
      o.material.color.setRGB(0.55 + 0.45 * v, 0.38 + 0.62 * v, 0.12 + 0.75 * v); } });
  }
  if (X.iabp?.g.visible) {
    // inflate in diastole (after the dicrotic notch), deflate just before systole
    const inf = mech.V < 0.12 ? 1 : 0; X.iabp.k += (inf - X.iabp.k) * 0.4;
    X.iabp.on.visible = X.iabp.k > 0.5; X.iabp.off.visible = !X.iabp.on.visible;
  }
  // the yellow ring only flags the clot briefly when it first appears (or when the clot is tapped), so it never sits on the LAD while other parts are picked
  const now = performance.now();
  for (const g of Object.values(X.clot || {})) if (g.userData.ring) { const r = g.userData.ring;
    if (g.visible && !g.userData.was) g.userData.t0 = now; g.userData.was = g.visible;
    r.visible = g.visible && !window.__hlOff && now - (g.userData.t0 || 0) < 6000;
    if (r.visible) { r.scale.setScalar(1 + 0.25 * Math.sin(t * 5)); r.lookAt(get().camera.position); } }
}
export function setPA(frac, inflated) {
  const P = X.pa; P.pos = Math.max(0.02, Math.min(1, frac)); P.inflated = inflated;
  const pts = []; for (let i = 0; i <= 160; i++) pts.push(P.curve.getPoint(i / 160 * P.pos));
  P.mesh.geometry.dispose(); P.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.07, 8, false);
  P.balloon.position.copy(P.curve.getPoint(P.pos)); P.balloon.scale.setScalar(inflated ? 1 : 0.35);
  const m = P.marks; return P.pos >= m.wedge && inflated ? 'wedge' : P.pos >= m.pa ? 'pa' : P.pos >= m.rv ? 'rv' : P.pos >= m.ra ? 'ra' : 'cvc';
}
export function showDev(list) {
  const want = new Set(list || []);
  const map = {pa:X.pa?.g, pacer:X.pacer, cvc:X.cvc, iabp:X.iabp?.g, impella:X.imp, tavr:X.tavr, pcent:X.pcent};
  for (const [k, g] of Object.entries(map)) if (g) g.visible = want.has(k) && S.layer.dev;
}
// flash the ring around a coronary clot again (when the clot itself is tapped)
export function flashClot(g) { if (g?.userData?.ring) g.userData.t0 = performance.now(); }
export function showVis(vis) {
  for (const [k, g] of Object.entries(X.clot || {})) g.visible = !!vis.clot?.includes(k) && S.layer.dev;
  for (const [k, g] of Object.entries(X.wallblood || {})) g.visible = !!vis.wall?.includes(k) && S.layer.dev;
  for (const [k, g] of Object.entries(X.stent || {})) g.visible = !!vis.stent?.includes(k) && S.layer.dev;
  if (X.peSide) for (const k in X.peSide) X.peSide[k].visible = vis.peSide === k && S.layer.dev;
  if (X.pe) { X.pe.visible = (vis.pe || 0) > 0 && S.layer.dev; X.pe.children[0].scale.setScalar(Math.max(0.25, vis.pe || 0)); }
  if (X.laa) X.laa.visible = !!vis.laa && S.layer.dev;
  if (X.vegao) X.vegao.visible = !!vis.vegao && S.layer.dev; if (X.mvrclot) X.mvrclot.visible = !!vis.pvclot && S.layer.dev; if (X.msfunnel) X.msfunnel.visible = !!vis.mst && S.layer.dev;
}
export function showCond(on) { if (X.cond) X.cond.visible = on; }

// ---------------------------------------------------------------- labels (HTML, projected each frame)
const LBL = [];
function buildLabels() {
  const w = S.meshes.find(m => m.userData.cat === 'wall'), p = w.geometry.attributes.position, a = w.geometry.attributes.aw;
  const ctr = new THREE.Vector3(0, 0, 0);
  const outer = ch => { const c = L(['cRA','cRV','cLA','cLV'][ch]); const dir = c.clone().sub(ctr).normalize(); let best = null, bs = -1e9;
    for (let i = 0; i < p.count; i += 3) if (Math.round(a.getX(i) * 255) === ch) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const s = v.clone().sub(ctr).dot(dir) - 0.4 * v.distanceTo(c); if (s > bs) { bs = s; best = v; } }
    return {pos:best, n:best.clone().sub(c).normalize()}; };
  const mc = id => { const m = S.meshes.find(m => m.userData.id === id); if (!m) return null; m.geometry.computeBoundingBox(); return m.geometry.boundingBox.getCenter(new THREE.Vector3()); };
  const add = (text, pos, n, kind) => pos && LBL.push({text, pos, n, kind});
  [['Right atrium', 0], ['Right ventricle', 1], ['Left atrium', 2], ['Left ventricle', 3]].forEach(([t, ch]) => { const o = outer(ch); add(t, o.pos, o.n, 'ch'); LBL[LBL.length - 1].c = L(['cRA','cRV','cLA','cLV'][ch]); });
  add('Aorta', mc('FMA3768'), null, 'v'); add('Pulmonary trunk', L('PV').add(V(0.2, 1.0, 0.4)), V(0, 0.3, 1).normalize(), 'v');
  add('Superior vena cava', V(-3.7, 7.6, -0.9), null, 'v'); add('Inferior vena cava', V(-3.4, -5.5, -0.4), null, 'v');
  if (X.sites) { add('LAD', X.sites.lad?.clone().add(V(0.6, -1.6, 0.6)), V(0.2, 0, 1).normalize(), 'c'); add('Circumflex', X.sites.lcx, V(0.6, 0, -0.8).normalize(), 'c'); add('Right coronary', X.sites.rca, V(-0.6, 0, 0.8).normalize(), 'c'); }
  add('Mitral valve', L('MV'), null, 'valve'); add('Tricuspid valve', L('TV'), null, 'valve'); add('Aortic valve', L('AV'), null, 'valve'); add('Pulmonary valve', L('PV'), null, 'valve');
  const pri = {ch:0, valve:1, v:2, c:3}; LBL.sort((a, b) => pri[a.kind] - pri[b.kind]);
  const box = document.getElementById('labels');
  for (const l of LBL) { const el = document.createElement('div'); el.className = 'lbl lbl-' + l.kind; el.textContent = l.text; el.style.display = 'none'; box.appendChild(el); l.el = el; }
}
let NM = null;
export function drawLabels(on) {                         // left and right of the heart, each with a thin line to its part (../names.js)
  const box = LBL[0]?.el?.parentElement; if (!box) return; if (!NM) NM = names(box);
  const cam = get().camera, cdir = new THREE.Vector3(), own = new Set(LBL.map(l => l.el)), dup = [];
  // other tags in the same layer (focus ring label, clot, device, lead and listening tags) win: a name they already show is left out
  if (on) for (const o of box.children) if (!own.has(o) && o.style.display !== 'none' && o.textContent) dup.push(o.textContent.replace(/^[^A-Za-z]+/, '').trim().toLowerCase());
  // while a step names its own parts, only the chambers keep their plain labels
  const few = on && !!box.querySelector('.lbl.call'); NM.begin();
  if (on) LBL.forEach((l, i) => {
    if (few && !l.c || dup.some(t => t.includes(l.text.toLowerCase()))) return;
    let show = !!l.pos;
    if (show && l.kind === 'valve') show = S.see || S.cut.on;
    if (show && l.n && !S.see && !S.cut.on) { cdir.copy(cam.position).sub(l.pos).normalize(); show = cdir.dot(l.n) > (l.on ? 0.1 : 0.2); }
    // in a cut, a chamber's label goes where the cut passes through that chamber
    let lp = l.pos; if (l.c && S.cut.on && !S.see) { const dc = S.cut.n.dot(l.c) + S.cut.d; lp = l.c.clone().addScaledVector(S.cut.n, -dc - 0.05); if (Math.abs(dc) > 2.6) show = false;
      if (U.uHoleA.value.w > 0) { const h = U.uHoleN.value, side = Math.sign((lp.x - U.uHoleA.value.x) * h.x + (lp.y - U.uHoleA.value.y) * h.y + (lp.z - U.uHoleA.value.z) * h.z); lp.x += h.x * side * 1.1; lp.y += h.y * side * 1.1 + 0.5; lp.z += h.z * side * 1.1; } }
    if (show && S.cut.on && !l.c) { const dd = S.cut.n.dot(l.pos) + S.cut.d; if (dd < -0.1 || (dd > 1.8 && !S.see)) show = false; }   // removed, or buried behind the cut face
    if (show && l.kind === 'c' && !S.layer.cor) show = false;
    l.on = show; if (!show) return; const p = project(lp); if (!p.behind) NM.add(l.el, p.x, p.y, {pri:1 + i * 0.01});
  });
  NM.end();
}
