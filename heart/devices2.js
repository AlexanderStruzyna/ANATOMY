// More drawn devices, drains and lesions: chest tubes, pericardial drain, epicardial pacing wires, VA-ECMO, LVAD,
// ICD/CRT leads, defibrillator pads, aortic dissection flap, valve vegetation, VSD after MI.
// Positions come from landmarks measured on the BodyParts3D meshes; shapes are schematic.
import {THREE, S, get} from './core.js?v=563';
import {OV as X} from './extras.js?v=563';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const L = k => V(...S.lmk[k]);
function matU(col, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({color:col, roughness:0.35, metalness:0.05}, o)); } // not clipped by cuts: intracardiac items stay visible in cut views
function mat(col, o = {}) { const m = new THREE.MeshStandardMaterial(Object.assign({color:col, roughness:0.35, metalness:0.05}, o)); (S.extraMats ||= []).push(m); return m; }
function tube(pts, r, m, seg = 80) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, 12, false), m); }
function group(name) { const g = new THREE.Group(); g.visible = false; get().root.add(g); g.userData.name = name; return g; }
function tag(g, name) { g.traverse(o => { if (o.isMesh) o.userData = {id:'DV-' + name, name, cat:'dev'}; }); }

export function build() {
  const apex = L('apex'), cRA = L('cRA'), cRV = L('cRV'), cLV = L('cLV'), AV = L('AV');
  const pvc = mat(0xe9eef2, {transparent:true, opacity:0.75, roughness:0.15}), blood = mat(0x8a1410, {roughness:0.4}), wire = mat(0x3b82f6), wire2 = mat(0xf2f2f2);
  const steel = mat(0xc9ced6, {metalness:0.85, roughness:0.25}), dark = mat(0x404a56), orange = mat(0xf29a3a), red = mat(0xd63a2e), blue = mat(0x3a62d6);

  // mediastinal chest tubes after cardiac surgery: one anterior to the RV, one under the heart; both exit below the xiphoid
  const ct = group('Mediastinal chest tubes');
  ct.add(tube([V(0.6, -12, 7.5), V(0.4, -7.5, 5.4), V(0.2, -4.6, 4.6), V(-0.2, -0.5, 4.2), V(-0.6, 2.8, 3.4)], 0.32, pvc));
  ct.add(tube([V(1.6, -12, 7.0), V(1.8, -7.6, 4.0), V(1.4, -5.8, 1.6), V(0.4, -5.3, -1.0), V(-1.6, -4.6, -2.0)], 0.32, pvc));
  // blood column inside the tubes
  ct.add(tube([V(0.6, -12, 7.5), V(0.4, -7.5, 5.4), V(0.2, -4.6, 4.6)], 0.2, blood, 30), tube([V(1.6, -12, 7.0), V(1.8, -7.6, 4.0), V(1.4, -5.8, 1.6)], 0.2, blood, 30));
  tag(ct, 'Mediastinal chest tubes (after cardiac surgery)'); X.chest = ct;
  // left pleural chest tube
  const pl = group('Left pleural chest tube');
  pl.add(tube([V(14, -6, 1.5), V(11.5, -4.5, 1.0), V(9.5, -1.0, -0.5), V(8.0, 4.0, -1.5), V(6.5, 8.0, -1.0)], 0.3, pvc));
  tag(pl, 'Pleural chest tube (left, 5th intercostal space, mid-axillary line)'); X.pleural = pl;
  // pericardial pigtail drain (subxiphoid)
  const pd = group('Pericardial drain');
  { const pts = [V(0.2, -11, 7.5), V(0.5, -7, 5.4), V(0.9, -5.4, 4.1)]; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 1.8; pts.push(V(1.3 + 0.5 * Math.cos(a), -5.4 + 0.5 * Math.sin(a), 3.7)); } pd.add(tube(pts, 0.1, wire2, 100)); }
  tag(pd, 'Pericardial pigtail drain'); X.pdrain = pd;
  // temporary epicardial pacing wires: atrial pair on the RA, ventricular pair on the RV, out through the skin
  const ep = group('Epicardial pacing wires');
  const ra = cRA.clone().add(V(-1.4, 0.6, 1.3)), rv = cRV.clone().add(V(0.2, -1.6, 2.2));
  ep.add(tube([ra, ra.clone().add(V(0.6, -1.5, 1.4)), V(-0.4, -7, 5.2), V(-1.2, -11, 6.6)], 0.035, wire), tube([ra.clone().add(V(0.3, 0.3, 0)), ra.clone().add(V(0.8, -1.2, 1.5)), V(-0.2, -7, 5.3), V(-0.9, -11, 6.7)], 0.035, wire));
  ep.add(tube([rv, rv.clone().add(V(0.4, -1.2, 1.2)), V(1.0, -7, 5.0), V(1.8, -11, 6.5)], 0.035, wire2), tube([rv.clone().add(V(0.4, 0.3, 0)), rv.clone().add(V(0.9, -1.1, 1.2)), V(1.3, -7, 5.0), V(2.2, -11, 6.5)], 0.035, wire2));
  tag(ep, 'Temporary epicardial pacing wires (atrial: blue, ventricular: white)'); X.epi = ep;
  // VA-ECMO: femoral venous drainage cannula up the IVC to the RA; femoral arterial return cannula
  const ec = group('VA-ECMO');
  ec.add(tube([V(-3.3, -28, 0.4), V(-3.2, -20, 0.5), V(-3.4, -10, -0.8), V(-3.6, -4.5, -0.5), V(-3.4, -1.2, -0.1), cRA.clone()], 0.42, blue, 120));
  ec.add(tube([V(-1.4, -28, 0.4), V(-1.3, -24, 0.3), V(-1.2, -20, 0.2)], 0.3, red, 30));
  { const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 16), red); arrow.position.set(-1.2, -18.6, 0.2); ec.add(arrow); }
  tag(ec, 'VA-ECMO cannulas (venous drainage from the RA, arterial return up the aorta)'); X.ecmo = ec;
  // LVAD: inflow cannula in the LV apex, pump on the apex, outflow graft to the ascending aorta, driveline
  const lv = group('LVAD');
  const ax = apex.clone().sub(cLV).normalize();
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 1.3, 32), mat(0xb8c0c8, {metalness:0.8, roughness:0.3}));
  pump.position.copy(apex).addScaledVector(ax, 1.0); pump.quaternion.setFromUnitVectors(V(0, 1, 0), ax); lv.add(pump);
  lv.add(tube([apex.clone().addScaledVector(ax, 1.4), apex.clone().add(V(-0.5, -1.5, 2.4)), V(-1.0, -1.5, 5.0), V(-2.0, 2.0, 4.0), V(-2.0, 4.6, 2.0), V(-1.6, 4.6, 1.4)], 0.42, mat(0xe9e2d0, {roughness:0.6}), 120));
  lv.add(tube([pump.position.clone(), apex.clone().add(V(1.0, -3.5, 2.5)), V(3.0, -9, 6), V(5.0, -14, 7.5)], 0.14, dark, 60));
  tag(lv, 'Left ventricular assist device (inflow at the apex, outflow graft to the ascending aorta)'); X.lvad = lv;
  // ICD with RV shock coil, plus CRT (coronary sinus) lead
  const icd = group('ICD / CRT');
  const can = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5, 1), steel); can.position.set(7, 11.5, 4.5); can.geometry.translate(0, 0, 0); icd.add(can);
  const vp = [V(6, 11, 4), V(3, 11.5, 2), V(-2.5, 10.5, 0.5), V(-3.8, 8, -0.6), V(-3.6, 5, -0.6), cRA.clone().add(V(0.2, 0.2, 0.3)), L('TV').add(V(0.3, -0.2, 0.4)), cRV.clone().add(V(0.6, -1.8, 0.4)), apex.clone().lerp(cRV, 0.32)];
  icd.add(tube(vp, 0.08, mat(0xb9c6d4)));
  icd.add(tube(vp.slice(6), 0.15, mat(0x55606c, {metalness:0.7})));    // shock coil in the RV
  icd.add(tube([...vp.slice(0, 6), V(-1.6, -1.6, -1.6), V(1.0, -1.7, -2.6), V(3.2, -1.0, -2.0), V(4.4, -2.0, -0.6)], 0.07, mat(0xf2d34a)));
  tag(icd, 'ICD with RV shock coil, and a CRT lead through the coronary sinus to the LV'); X.icd = icd;
  X.tips = {rv:vp[vp.length - 1].clone(), lv:V(4.4, -2.0, -0.6), epiA:ra.clone(), epiV:rv.clone(), tcp:cLV.clone().lerp(cRV, 0.5)};
  // permanent dual-chamber pacemaker: generator in a left infraclavicular pocket, RA lead hooked into the right atrial appendage, RV lead at the apex
  const pm = group('Permanent pacemaker');
  const gen = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.7, 40), steel); gen.position.set(7.5, 11.2, 4.6); gen.rotation.set(Math.PI / 2, 0, 0.2); gen.scale.set(1, 1, 0.85); pm.add(gen);
  const hdr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.6), mat(0xdfe8ee, {transparent:true, opacity:0.85})); hdr.position.set(6.3, 12.6, 4.6); pm.add(hdr);
  const venous = [V(6.2, 12.4, 4.4), V(3, 11.5, 2), V(-2.5, 10.5, 0.5), V(-3.8, 8, -0.6), V(-3.6, 5, -0.6)];
  const raTip = cRA.clone().add(V(0.9, 1.7, 1.5));
  const rvTip = apex.clone().lerp(cRV, 0.3);
  pm.add(tube([...venous, cRA.clone().add(V(-0.1, 0.4, 0.2)), cRA.clone().add(V(0.3, -0.6, 0.9)), cRA.clone().add(V(0.8, 0.4, 1.6)), raTip], 0.08, mat(0xe0e6ec), 140));
  pm.add(tube([...venous, cRA.clone().add(V(0.2, 0.2, 0.3)), L('TV').add(V(0.3, -0.2, 0.4)), cRV.clone().add(V(0.6, -1.8, 0.4)), rvTip], 0.08, mat(0xb9c6d4), 140));
  for (const t of [raTip, rvTip]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), steel); m.position.copy(t); pm.add(m); }
  tag(pm, 'Permanent dual-chamber pacemaker: generator under the left collarbone, atrial lead in the right atrial appendage, ventricular lead at the RV apex'); X.ppm = pm;
  Object.assign(X.tips, {ppmA:raTip.clone(), ppmV:rvTip.clone()});
  // flashes at the active lead tips
  X.flash = {}; for (const k of ['A', 'V', 'L']) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshBasicMaterial({color:0xfff2a0, transparent:true, opacity:0, depthTest:false, blending:THREE.AdditiveBlending})); f.renderOrder = 31; get().root.add(f); X.flash[k] = f; }
  // defibrillator pads (anterolateral) floating where the chest wall is
  const pads = group('Defibrillator pads');
  // each pad: rounded foam back printed with the placement picture, a thin grey hydrogel layer, and a cable to the machine
  const padTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
    x.fillStyle = '#f7f6f1'; x.fillRect(0, 0, 256, 320); x.strokeStyle = '#d23a2e'; x.lineWidth = 7; x.strokeRect(14, 14, 228, 292);
    x.fillStyle = '#d23a2e'; x.beginPath(); x.moveTo(140, 70); x.lineTo(100, 165); x.lineTo(132, 165); x.lineTo(112, 250); x.lineTo(162, 140); x.lineTo(128, 140); x.lineTo(150, 70); x.closePath(); x.fill();
    x.fillStyle = '#4a5560'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('ADULT', 128, 52); x.font = '16px sans-serif'; x.fillText('Apply to bare skin', 128, 286);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const rr = (w, h, r) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return sh; };
  const foam = mat(0xffffff, {roughness:0.92, map:padTex}), gel = mat(0x8c99a3, {roughness:0.35, transparent:true, opacity:0.9}), cable = mat(0x2a2f36, {roughness:0.5}), plug = mat(0xd23a2e, {roughness:0.4});
  const pad = (p, rot, tilt, tail) => { const g = new THREE.Group(); g.position.copy(p); g.rotation.set(tilt, rot, 0);
    const fg = new THREE.ExtrudeGeometry(rr(4.0, 5.0, 0.9), {depth:0.16, bevelEnabled:true, bevelThickness:0.06, bevelSize:0.06, bevelSegments:3, curveSegments:10});
    fg.computeBoundingBox(); const uv = fg.attributes.uv, pos = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 2) / 4, (pos.getY(i) + 2.5) / 5);
    const f = new THREE.Mesh(fg, foam); f.position.z = 0.04; const gl = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(3.5, 4.5, 0.7), {depth:0.06, bevelEnabled:false}), gel); gl.position.z = -0.05;
    g.add(f, gl); pads.add(g);
    g.updateMatrixWorld();
    const w = new THREE.Vector3(0, 2.3, 0.25).applyMatrix4(g.matrixWorld);
    pads.add(tube([w, w.clone().add(tail[0]), w.clone().add(tail[1]), V(2, 16, 9)], 0.12, cable, 40));
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 12), plug); pl.position.copy(w); pads.add(pl); };
  pad(V(-7.5, 9, 5.5), -0.35, -0.1, [V(0.5, 2, 1), V(2, 5, 2)]); pad(V(11, -3.5, 1.5), 1.3, 0.05, [V(0.5, 3, 0.5), V(-1, 8, 4)]);
  const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-7, 8.5, 5.2), V(-3, 5, 4.2), V(1, 1.5, 3.8), V(5.5, -1.5, 3.2), V(10.5, -3.3, 1.6)]), 60, 0.1, 8, false), new THREE.MeshBasicMaterial({color:0xfffbd0, transparent:true, opacity:0, depthTest:false, blending:THREE.AdditiveBlending}));
  arc.renderOrder = 30; pads.add(arc); X.padArc = arc;
  tag(pads, 'Defibrillator pads (anterolateral position)'); arc.userData = {}; X.pads = pads;
  // aortic dissection: intimal flap spiralling from the root down the aorta, with a dark false lumen
  const dis = group('Aortic dissection');
  const aoPath = [AV.clone().add(V(0, 0.5, 0)), V(-1.4, 3.9, 0.78), V(-1.7, 6.1, 0.6), V(-0.7, 7.6, -2.0), V(0.0, 7.0, -4.6), V(-0.38, 4.8, -6.4), V(-0.42, 0.8, -6.38), V(-1.16, -3.3, -4.84), V(-0.6, -7.2, -3.0)];
  const ac = new THREE.CatmullRomCurve3(aoPath);
  const flap = [], fl = [];
  for (let i = 0; i <= 120; i++) { const t = i / 120, p = ac.getPoint(t), tg = ac.getTangent(t), n = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), b = new THREE.Vector3().crossVectors(tg, n);
    const a = t * Math.PI * 3, r = 0.7; flap.push(p.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r)); fl.push(p.clone().addScaledVector(n, Math.cos(a) * 0.95).addScaledVector(b, Math.sin(a) * 0.95)); }
  dis.add(tube(flap, 0.09, mat(0xf2e6d8), 200), tube(fl, 0.42, mat(0x3a0808, {roughness:0.6}), 200));
  tag(dis, 'Aortic dissection: intimal flap and false lumen (Stanford type A)'); X.dissect = dis;
  // tricuspid valve vegetation (endocarditis)
  const veg = group('Vegetation');
  { const geo = new THREE.IcosahedronGeometry(0.95, 3), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + 0.35 * Math.sin(p.getX(i) * 9 + p.getY(i) * 5) * Math.cos(p.getZ(i) * 7); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 1.3, p.getZ(i) * f); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat(0xd9c39a, {roughness:0.9})); m.position.copy(L('TV')).add(V(0.4, -0.5, 0.6)); veg.add(m); }
  tag(veg, 'Vegetation on the tricuspid valve (endocarditis)'); X.veg = veg;
  // ventricular septal rupture after MI
  const vsd = group('Septal rupture');
  { const sc = L('sc'), sn = L('sn'), p = sc.clone().lerp(L('avc'), 0.25); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.2, 12, 36), mat(0x5a0d0d, {roughness:0.7}));
    ring.position.copy(p); ring.lookAt(p.clone().add(sn)); vsd.add(ring); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), mat(0x120202, {side:THREE.DoubleSide})); hole.position.copy(p); hole.lookAt(p.clone().add(sn)); vsd.add(hole); X.vsdPos = p; }
  tag(vsd, 'Hole between the ventricles (ventricular septal defect or rupture)'); X.vsd = vsd;
  // secundum atrial septal defect: a hole in the fossa ovalis region of the interatrial septum, and the double-disc occluder that closes it
  const asd = group('Atrial septal defect'), asdo = group('ASD occluder');
  { const ra = L('cRA'), la = L('cLA'), n = la.clone().sub(ra).normalize(), p = ra.clone().lerp(la, 0.5).add(V(0, -0.35, -0.25));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.18, 12, 36), mat(0x6a1a14, {roughness:0.75})); ring.position.copy(p); ring.lookAt(p.clone().add(n)); asd.add(ring);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.66, 28), mat(0x120202, {side:THREE.DoubleSide})); hole.position.copy(p); hole.lookAt(p.clone().add(n)); asd.add(hole); X.asdPos = p;
    const disc = (off, r) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 32), mat(0xc8ccd2, {metalness:0.7, roughness:0.35})); d.position.copy(p).addScaledVector(n, off); d.quaternion.setFromUnitVectors(V(0, 1, 0), n); return d; };
    asdo.add(disc(0.22, 1.25), disc(-0.22, 1.15));
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.44, 24), mat(0x9aa0a8, {metalness:0.6, roughness:0.4})); waist.position.copy(p); waist.quaternion.setFromUnitVectors(V(0, 1, 0), n); asdo.add(waist); }
  tag(asd, 'Secundum atrial septal defect (hole in the interatrial septum)'); X.asd = asd;
  tag(asdo, 'ASD occluder: two nitinol mesh discs clamp the septum around the hole'); X.asdocc = asdo;
  // aortic valve vegetation (left-sided endocarditis): hangs from a cusp into the LV outflow tract
  const vao = group('Aortic valve vegetation');
  { const av = L('AV'), n = L('AVn').normalize(); const geo = new THREE.IcosahedronGeometry(0.62, 3), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = 1 + 0.32 * Math.sin(p.getX(i) * 10 + p.getY(i) * 6) * Math.cos(p.getZ(i) * 8); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 1.45, p.getZ(i) * f); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matU(0xd9c39a, {roughness:0.9})); m.position.copy(av).addScaledVector(n, -0.55).add(V(0.35, 0, 0.25)); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); vao.add(m); }
  tag(vao, 'Vegetation on the aortic valve (left-sided endocarditis)'); X.vegao = vao;
  // bileaflet mechanical mitral valve: fabric sewing ring and two pyrolytic carbon leaflets that open in diastole
  const mvr = group('Mechanical mitral valve');
  { const c = L('aL'), n = L('nL').normalize(), g = new THREE.Group(); g.position.copy(c).addScaledVector(n, 0.15); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); mvr.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.2, 14, 48), matU(0xf1ede4, {roughness:0.95})); ring.rotation.x = Math.PI / 2; g.add(ring);
    const hous = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.34, 48, 1, true), matU(0x9aa3ad, {metalness:0.8, roughness:0.25, side:THREE.DoubleSide})); g.add(hous);
    const carbon = matU(0x2a2e35, {metalness:0.55, roughness:0.22, side:THREE.DoubleSide}); X.mvrLeaf = [];
    for (const sgn of [1, -1]) { const piv = new THREE.Group(); piv.position.set(0, 0, sgn * 0.3); g.add(piv);
      const sh = new THREE.Shape(); sh.absarc(0, -sgn * 0.3, 1.0, sgn > 0 ? 0 : Math.PI, sgn > 0 ? Math.PI : 2 * Math.PI, false); sh.closePath();
      const lf = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), carbon); lf.rotation.x = -Math.PI / 2; lf.position.z = 0; piv.add(lf); piv.userData.sgn = sgn; X.mvrLeaf.push(piv); } }
  tag(mvr, 'Mechanical mitral valve (bileaflet)'); X.mvr = mvr;
  // thrombus on the prosthesis (subtherapeutic INR): stops a leaflet moving
  const mc = group('Mechanical valve thrombus');
  { const c = L('aL'), n = L('nL').normalize(); const geo = new THREE.IcosahedronGeometry(0.55, 3), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = 1 + 0.25 * Math.sin(p.getX(i) * 9) * Math.cos(p.getY(i) * 7 + p.getZ(i) * 5); p.setXYZ(i, p.getX(i) * f * 1.5, p.getY(i) * f * 0.7, p.getZ(i) * f); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matU(0x5a1414, {roughness:0.6})); const t = new THREE.Vector3(1, 0, 0).cross(n).normalize();
    m.position.copy(c).addScaledVector(n, 0.05).addScaledVector(t, 0.95); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); mc.add(m); }
  tag(mc, 'Thrombus on the mechanical valve'); X.mvrclot = mc;
  // rheumatic mitral stenosis: thickened, commissure-fused leaflets form a stiff funnel with a fish-mouth orifice
  const msf = group('Stenotic mitral funnel');
  { const c = L('aL'), n = L('nL').normalize(); const geo = new THREE.CylinderGeometry(0.38, 1.12, 1.3, 40, 6, true), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = (0.65 - y) / 1.3; const f = 1 + 0.08 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 7 + y * 5); p.setXYZ(i, p.getX(i) * f * (1 + 0.55 * k), y, p.getZ(i) * f * (1 - 0.45 * k)); }
    geo.computeVertexNormals(); const m = new THREE.Mesh(geo, matU(0xe9d4a8, {roughness:0.85, side:THREE.DoubleSide}));
    m.position.copy(c).addScaledVector(n, 0.75); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); msf.add(m);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 10, 36), matU(0xf3e6c4, {roughness:0.9})); lip.scale.set(1.55, 0.55, 1); lip.rotation.x = Math.PI / 2;
    const lg = new THREE.Group(); lg.position.copy(c).addScaledVector(n, 1.4); lg.quaternion.setFromUnitVectors(V(0, 1, 0), n); lg.add(lip); msf.add(lg); }
  tag(msf, 'Rheumatic mitral stenosis: fused, thickened leaflets (fish-mouth)'); X.msfunnel = msf; msf.traverse(o => { if (o.isMesh) { o.material.clippingPlanes = window.__X3D?.clip || null; o.material.color.setHex(0xcdb79a); } });
}
// mechanical valve leaflets: open ~80 degrees in diastole, shut in systole; a thrombosed leaflet barely moves
export function valveFrame(open) {
  if (!X.mvr?.visible || !X.mvrLeaf) return; const stuck = !!X.mvrclot?.visible;
  X.mvrLeaf.forEach((p, i) => { const o = stuck && i === 0 ? 0.12 * open : open; p.rotation.x = p.userData.sgn * (0.35 + 1.05 * o); });
}

// pick the vertex of a mesh that scores highest (used to find anastomosis sites on the real vessels)
function pick(id, score) { const m = S.meshes.find(x => x.userData.id === id); if (!m) return null; const p = m.geometry.attributes.position; let best = null, bs = -1e9;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), sc = score(v); if (sc > bs) { bs = sc; best = v; } } return best; }
export function buildSurgery() {
  const steel = mat(0xc9ced6, {metalness:0.85, roughness:0.25});
  const lad = pick('FMA3862nsn', v => v.z - Math.abs(v.y + 0.8) * 2) || V(3, -0.8, 4.5);
  const rca = pick('FMA3802', v => -v.x - Math.abs(v.y + 1.4)) || V(-4, -1.4, 2);
  const om = pick('FMA3895', v => v.x - Math.abs(v.y + 0.6) * 0.6) || V(5.5, -0.6, 0);
  const aoA = pick('FMA3736', v => v.z - Math.abs(v.y - 4.3) * 2 - Math.abs(v.x + 1.6)) || V(-1.6, 4.3, 1.6);
  const aoB = pick('FMA3736', v => v.z - Math.abs(v.y - 3.6) * 2 - Math.abs(v.x + 0.6)) || V(-0.6, 3.6, 1.6);
  const aoTop = pick('FMA3736', v => v.z - Math.abs(v.y - 6.0) * 2) || V(-1, 6, 1.4);
  const aoRoot = pick('FMA3736', v => v.z - Math.abs(v.y - 2.4) * 2) || V(-1, 2.4, 1.4);
  const out = (p, d) => p.clone().add(d);
  // CABG: left internal mammary (thoracic) artery to the LAD, saphenous vein grafts from the aorta to the RCA and an obtuse marginal
  const cg = group('CABG grafts');
  const lima = [V(3.4, 11, 2.6), V(2.9, 8, 5.4), V(2.5, 4.6, 5.9), V(2.6, 2.0, 5.5), out(lad, V(0, 0.8, 0.7)), out(lad, V(0, 0, 0.15))];
  cg.add(tube(lima, 0.16, mat(0xc8706a, {roughness:0.4}), 120));
  const lc = new THREE.CatmullRomCurve3(lima); for (let i = 1; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.12), steel); c.position.copy(lc.getPoint(i / 7)); cg.add(c); }
  const vein = mat(0x7d4a6a, {roughness:0.5});
  cg.add(tube([out(aoA, V(0, 0, 0.1)), out(aoA, V(-1.2, 0.6, 1.4)), V(-4.0, 1.6, 3.6), V(-4.8, -0.2, 2.6), out(rca, V(-0.25, 0, 0.2))], 0.2, vein, 120));
  cg.add(tube([out(aoB, V(0, 0, 0.1)), out(aoB, V(0.9, 0.8, 1.3)), V(3.4, 3.0, 3.6), V(5.6, 1.0, 2.2), out(om, V(0.25, 0.1, 0))], 0.2, vein, 120));
  for (const p of [aoA, aoB]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20), mat(0xe8dcc8)); r.position.copy(p); r.lookAt(p.clone().add(V(0, 0, 1))); cg.add(r); }
  tag(cg, 'Bypass grafts: LIMA to LAD (artery, pink), vein grafts from the aorta to the RCA and an obtuse marginal'); X.cabg = cg;
  // sternal wires after a median sternotomy
  const sw = group('Sternal wires');
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.05, 8, 32), steel); t.position.set(-2.0, -3.0 + i * 1.6, 7.7); t.rotation.set(Math.PI / 2, 0, 0); t.scale.set(1.5, 0.45, 1); sw.add(t); }
  tag(sw, 'Sternal wires (median sternotomy closure)'); X.swires = sw;
  // cardiopulmonary bypass: aortic cannula, two-stage venous cannula in the RA, aortic cross-clamp, antegrade cardioplegia
  const cp = group('Cardiopulmonary bypass');
  const cRA = L('cRA');
  cp.add(tube([out(aoTop, V(0, 0, -0.2)), out(aoTop, V(0.2, 0.8, 1.2)), out(aoTop, V(0.6, 3, 4.5)), out(aoTop, V(1, 5, 9))], 0.28, mat(0xd63a2e, {transparent:true, opacity:0.9}), 80));
  cp.add(tube([V(-2.5, 6, 9), V(-3.4, 3.4, 4.0), out(cRA, V(-0.2, 1.4, 1.3)), cRA, V(-3.4, -2.4, -0.2), V(-3.4, -4.2, -0.4)], 0.36, mat(0x3a62d6, {transparent:true, opacity:0.9}), 120));
  { const c = aoTop.clone().lerp(aoRoot, 0.45); const g2 = new THREE.Group(); g2.position.copy(c);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 0.3), steel); jaw.position.set(-0.6, 0.18, 0); const jaw2 = jaw.clone(); jaw2.position.y = -0.18;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7, 10), steel); handle.rotation.z = Math.PI / 2.4; handle.position.set(3.8, 1.6, 2.5);
    g2.add(jaw, jaw2, handle); g2.rotation.set(0, -0.5, 0.15); cp.add(g2); }
  cp.add(tube([out(aoRoot, V(0, 0, 0.05)), out(aoRoot, V(0.4, 1, 1.8)), out(aoRoot, V(1.2, 3, 6))], 0.09, mat(0xf2f2f2), 40));
  tag(cp, 'Cardiopulmonary bypass: aortic cannula (red), venous cannula (blue), cross-clamp and cardioplegia line'); X.cpb = cp;
}

export const DEV2 = {ppm:'ppm', cabg:'cabg', swires:'swires', cpb:'cpb', chest:'chest', pleural:'pleural', pdrain:'pdrain', epi:'epi', ecmo:'ecmo', lvad:'lvad', icd:'icd', pads:'pads', dissect:'dissect', veg:'veg', vsd:'vsd', mvr:'mvr', asd:'asd', asdocc:'asdocc'};
export function show(list) { const w = new Set(list || []); for (const k of Object.keys(DEV2)) if (X[k]) X[k].visible = w.has(k) && S.layer.dev; }
// shock: pads appear, a flash crosses the chest
export function shockFx() {
  if (!X.pads) return; X.pads.visible = true; const a = X.padArc, t0 = performance.now();
  const step = () => { const t = (performance.now() - t0) / 1000; a.material.opacity = Math.max(0, 1 - t * 2.5) * (0.6 + 0.4 * Math.sin(t * 90)); if (t < 0.4) requestAnimationFrame(step); else a.material.opacity = 0; };
  step(); setTimeout(() => { a.material.opacity = 0; }, 450);
}
