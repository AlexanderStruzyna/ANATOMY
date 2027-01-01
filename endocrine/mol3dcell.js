// Zoom-out stages for the real-structure molecule scenes (mol3dreal.js): the whole epithelial cell with its organelles,
// its other transporters and the traffic through it, then the nephron with the segment lit. Scene units here are
// arbitrary (a cell is about 110 wide); the scale line of each step says what is shown.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const SEGNAME = {pct: 'Proximal tubule', thin: 'Thin limbs of the loop', tal: 'Thick ascending limb', dct: 'Distal convoluted tubule', cd: 'Collecting duct'};

export function cellStage(ctx, o) {
  const {T, V, K} = ctx, root = new T.Group(), cell = new T.Group(), neph = new T.Group(); root.add(cell, neph); ctx.grp.parent.add(root); root.visible = false;
  const W = 110, H = 130, D = 110, top = H / 2, bot = -H / 2, rnd = K.rnd;
  const std = (c, p = {}) => new T.MeshPhysicalMaterial({color: c, roughness: p.rough ?? .5, clearcoat: p.coat ?? .3, sheen: .3, transparent: p.op != null, opacity: p.op ?? 1, depthWrite: p.op == null, emissive: p.glow ?? 0, emissiveIntensity: p.glowI ?? 0, side: p.side ?? T.FrontSide});
  // ---------------- the cell and its neighbors
  const body = x => { const g = new T.Mesh(new T.BoxGeometry(W - 3, H, D - 3, 6, 6, 6), std(o.cellCol ?? 0xd9a3b6, {op: x ? .16 : .2, rough: .6})); const P = g.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), k = 1 - .06 * ((py / (H / 2)) ** 2); P.setXYZ(i, px * k, py + (py > 0 ? 3 * Math.cos(px / W * 3) * Math.cos(pz / D * 3) : 0), pz * k); }
    g.geometry.computeVertexNormals(); g.position.x = x; g.renderOrder = 5; cell.add(g); return g; };
  const PLT = !!o.platelet, PR = W * .95, PH = PR * .27;                            // platelet mode: one discoid cell
  if (PLT) { const g = new T.Mesh(new T.SphereGeometry(PR, 56, 36), std(o.cellCol ?? 0xd9c08a, {op: .2, rough: .5}));
    g.scale.set(1, .42, 1); g.renderOrder = 5; cell.add(g);
    const e = new T.Mesh(new T.SphereGeometry(PR * 1.004, 26, 16), new T.MeshBasicMaterial({color: 0xf2dca8, wireframe: true, transparent: true, opacity: .07}));
    e.scale.set(1, .42, 1); cell.add(e); }
  if (!PLT) [-W, 0, W].forEach(body);
  // membrane outline (the cut face toward the camera)
  if (!PLT) [-W, 0, W].forEach(x => { const e = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(W - 3, H, D - 3)), new T.LineBasicMaterial({color: 0xf2c9d6, transparent: true, opacity: .55})); e.position.x = x; cell.add(e); });
  // brush border (proximal tubule) or a few short microvilli
  if (!PLT) { const n = o.brush ? 900 : 120, h = o.brush ? 20 : 5, im = new T.InstancedMesh(new T.CapsuleGeometry(1.1, h, 3, 6), std(0xe8b4c4, {rough: .55}), n), m = new T.Matrix4();
    for (let i = 0; i < n; i++) { const x = (rnd() - .5) * W * 3 - 1, z = (rnd() - .5) * (D - 8); m.makeTranslation(x, top + h / 2 + 2 + 3 * Math.cos(((x + W * 1.5) % W - W / 2) / W * 3), z); im.setMatrixAt(i, m); } cell.add(im); }
  // a platelet has no nucleus: alpha granules, dense granules and the open canal system
  const alpha = [], dense = [];
  if (PLT) {
    for (let i = 0; i < 17; i++) { const m = new T.Mesh(new T.SphereGeometry(4.4 + rnd() * 2.8, 20, 14), std(0xf4ecd6, {rough: .45, op: .95}));
      const a = rnd() * 6.283, rr = PR * .78 * Math.sqrt(rnd());
      m.position.set(Math.cos(a) * rr, (rnd() - .5) * PH * 1.05, Math.sin(a) * rr); cell.add(m); alpha.push(m); }
    for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.SphereGeometry(3.6, 18, 12), std(0x4a3a1c, {rough: .35}));
      const a = rnd() * 6.283, rr = PR * .64 * Math.sqrt(rnd());
      m.position.set(Math.cos(a) * rr, (rnd() - .5) * PH * .9, Math.sin(a) * rr); cell.add(m); dense.push(m);
      const core = new T.Mesh(new T.SphereGeometry(1.5, 12, 8), std(0xfff0c0, {glow: 0xffe090, glowI: .5}));
      core.position.copy(m.position); cell.add(core); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283;                           // channels that open onto the surface
      const m = new T.Mesh(new T.TorusGeometry(PR * .28, 2.2, 8, 30, Math.PI * 1.1), std(0xcdb88a, {rough: .6, op: .9}));
      m.position.set(Math.cos(a) * PR * .44, (i % 2 ? 1 : -1) * PH * .28, Math.sin(a) * PR * .44);
      m.rotation.set(Math.PI / 2 + (rnd() - .5) * .6, a, 0); m.scale.set(1, 1, .6); cell.add(m); } }
  if (!PLT) {
  const nuc = new T.Mesh(new T.SphereGeometry(21, 40, 28), std(0x6a5fc0, {rough: .55, op: .92})); nuc.position.set(-6, -6, 0); nuc.scale.set(1.1, 1, 1); cell.add(nuc);
  const nlo = new T.Mesh(new T.SphereGeometry(6, 20, 14), std(0x3d3690)); nlo.position.set(-2, -3, 8); cell.add(nlo);
  // rough ER sheets around the nucleus and a Golgi stack
  for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.TorusGeometry(28 + i * 4.5, 1.6, 8, 40, Math.PI * (1.1 - i * .12)), std(0x7fa0d8, {rough: .6})); m.position.set(-6, -6, -4 + i * 2); m.rotation.set(.3, .2 * i, 2.2 + i * .25); cell.add(m); }
  for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.TorusGeometry(13 - i * .6, 1.5, 8, 24, Math.PI * .8), std(0xe6b85a, {rough: .5})); m.position.set(26, 22 + i * 3.6, 8); m.rotation.set(Math.PI / 2, 0, .4); m.scale.set(1, 1, .5); cell.add(m); } }
  // mitochondria, packed toward the blood side where the pumps are
  const mito = []; for (let i = 0; i < (o.mito ?? 16); i++) { const m = new T.Mesh(new T.CapsuleGeometry(4.2, 12 + rnd() * 8, 6, 12), std(0xe2714a, {rough: .5})); m.position.set((rnd() - .5) * (W - 26), bot + 12 + rnd() * 34, (rnd() - .5) * (D - 30)); m.rotation.set(rnd() * .5, rnd() * 3, rnd() * .6 - .3); m.userData.ph = rnd() * 6; cell.add(m); mito.push(m); }
  // vesicles (lysosomes, endosomes)
  const ves = []; for (let i = 0; i < (o.vesicles ?? 8); i++) { const m = new T.Mesh(new T.SphereGeometry(3 + rnd() * 2, 16, 12), std(o.vesCol ?? 0x9ad0e8, {op: .8})); m.userData.p = V((rnd() - .5) * (W - 30), 20 + rnd() * 30, (rnd() - .5) * (D - 30)); m.userData.ph = rnd() * 6; cell.add(m); ves.push(m); }
  if (PLT) { mito.forEach(m => { const a = rnd() * 6.283, rr = PR * .62 * Math.sqrt(rnd());
      m.position.set(Math.cos(a) * rr, (rnd() - .5) * PH * .8, Math.sin(a) * rr); m.scale.setScalar(.8); });
    ves.forEach(m => { const a = rnd() * 6.283, rr = PR * .7 * Math.sqrt(rnd());
      m.userData.p = V(Math.cos(a) * rr, (rnd() - .5) * PH * .8, Math.sin(a) * rr); m.position.copy(m.userData.p); }); }
  // tight junctions between the cells, near the lumen
  if (!PLT) [-W / 2, W / 2].forEach(x => { const m = new T.Mesh(new T.BoxGeometry(3.4, 7, D - 6), std(0xfff0a0, {glow: 0xffe060, glowI: .25})); m.position.set(x, top - 6, 0); cell.add(m); });
  // capillary on the blood side with red cells
  const capG = new T.Group(); cell.add(capG); capG.visible = o.capillary !== false;
  const cap = new T.Mesh(new T.CylinderGeometry(20, 20, W * 3.4, 32, 1, true), std(0xd8404a, {op: .28, side: T.DoubleSide})); cap.rotation.z = Math.PI / 2; cap.position.set(0, bot - 46, 0); cap.renderOrder = 4; capG.add(cap);
  const rbcG = new T.SphereGeometry(7, 20, 14); rbcG.scale(1, .32, 1); const rbc = [...Array(9)].map((_, i) => { const m = new T.Mesh(rbcG, std(0xc8242e, {rough: .45})); m.userData.ph = i / 9; capG.add(m); return m; });
  // transporter markers on the membranes
  const m4 = new T.Matrix4(), mk = (side, col, n, r = 2.6) => { const im = new T.InstancedMesh(new T.SphereGeometry(r, 12, 9), std(col, {glow: col, glowI: .35, rough: .4}), n);
    for (let i = 0; i < n; i++) { let p;
      if (PLT) { const a = rnd() * 6.283, u = Math.sqrt(rnd()) * .95, rr = PR * u;
        p = V(Math.cos(a) * rr, PH * Math.sqrt(Math.max(0, 1 - u * u)) * (side === 'apical' ? 1 : -1) * 1.02, Math.sin(a) * rr); }
      else if (side === 'apical') p = V((rnd() - .5) * (W - 10), top + 1.5, (rnd() - .5) * (D - 10)); else if (rnd() < .6) p = V((rnd() - .5) * (W - 10), bot - 1, (rnd() - .5) * (D - 10)); else p = V((rnd() < .5 ? -1 : 1) * (W / 2 - 1.5), bot + rnd() * H * .55, (rnd() - .5) * (D - 10)); m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4); } cell.add(im); return im; };
  const marks = (o.markers || []).map(M => ({...M, im: mk(M.side, M.col, M.n ?? 30, M.r)}));
  // traffic: particles on routes through the cell
  const routes = {
    trans: (a, b) => [V(a.x - 50, 150, a.z), V(a.x, top + 26, a.z), V(a.x, top, a.z), V(a.x * .6, 15, a.z * .6), V(b.x, bot + 20, b.z), V(b.x, bot, b.z), V(b.x, bot - 30, b.z * .4), V(b.x + 90, bot - 46, 0)],
    blocked: (a) => [V(a.x - 120, 120, a.z), V(a.x - 30, top + 30, a.z), V(a.x, top + 24, a.z), V(a.x + 60, top + 34, a.z), V(a.x + 190, top + 50, a.z)],
    back: (a) => [V(a.x * .5, 0, a.z * .5), V(a.x, top - 12, a.z), V(a.x, top + 6, a.z), V(a.x + 20, top + 40, a.z), V(a.x + 120, top + 60, a.z)],
    secrete: (a, b) => [V(b.x - 80, bot - 46, 0), V(b.x, bot - 26, b.z * .4), V(b.x, bot, b.z), V(a.x * .6, 0, a.z * .6), V(a.x, top, a.z), V(a.x + 20, top + 36, a.z), V(a.x + 130, top + 60, a.z)],
    para: (a) => { const s = a.x < 0 ? -1 : 1; return [V(s * 20, 150, a.z), V(s * (W / 2), top + 20, a.z), V(s * (W / 2), top - 8, a.z), V(s * (W / 2), bot, a.z), V(s * (W / 2) + 20, bot - 30, a.z * .4), V(s * W / 2 + 90, bot - 46, 0)]; },
    signal: (a, b) => [V(b.x, bot + 2, b.z), V(b.x * .6, bot + 40, b.z * .6), V(a.x * .5, 20, a.z * .5), V(a.x * .7, top - 18, a.z * .7)],
    pumpK: (a, b) => [V(b.x - 90, bot - 46, 0), V(b.x, bot - 28, b.z * .4), V(b.x, bot, b.z), V(b.x * .8, bot + 30, b.z * .8)],
    in: (a, b) => [V(a.x - 60, 150, a.z), V(a.x, top + 26, a.z), V(a.x, top, a.z), V(a.x * .7, 30, a.z * .7), V(b.x * .6, -10 + b.z * .3, b.z * .6)],
    out: (a, b) => [V(b.x * .6, -10 + b.z * .3, b.z * .6), V(a.x * .7, 30, a.z * .7), V(a.x, top, a.z), V(a.x, top + 26, a.z), V(a.x + 70, 150, a.z)],
    lumen: (a) => [V(-190, top + 30 + a.z * .3, a.z), V(0, top + 36 + a.z * .3, a.z), V(190, top + 30 + a.z * .3, a.z)],
  };
  const along = (pts, u) => { u = clamp(u); const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
  const flows = (o.flows || []).map(F => { const n = F.n ?? 10, im = new T.InstancedMesh(new T.SphereGeometry(F.r ?? 2.4, 14, 10), new T.MeshStandardMaterial({color: F.col, emissive: F.col, emissiveIntensity: .8, roughness: .3}), n);
    const P = [...Array(n)].map((_, i) => { const a = V((rnd() - .5) * (W - 24), 0, (rnd() - .5) * (D - 24)), b = V((rnd() - .5) * (W - 24), 0, (rnd() - .5) * (D - 24)); return {ph: i / n + rnd() * .05, on: routes[F.route](a, b), off: F.block ? routes.blocked(a) : null}; }); cell.add(im); return {...F, im, P}; });
  // ---------------- the nephron
  const path = [[-110, 84], [-98, 100], [-84, 78], [-70, 100], [-56, 78], [-44, 96], [-32, 60], [-32, 0], [-32, -70], [-30, -118], [-20, -130], [-10, -118], [-8, -70], [-8, 0], [-8, 66], [4, 96], [18, 78], [32, 100], [46, 80], [60, 100], [78, 92], [94, 66], [96, 0], [96, -135]].map(([x, y]) => V(x, y, 0));
  const curve = new T.CatmullRomCurve3(path, false, 'catmullrom', .3), segM = {};
  // where each control point falls along the curve (by arc length), so segments follow the anatomy
  const uOf = i => { let bu = 0, bd = 1e9; for (let k = 0; k <= 600; k++) { const d = curve.getPointAt(k / 600).distanceToSquared(path[i]); if (d < bd) { bd = d; bu = k / 600; } } return bu; };
  const SEG = {pct: [0, uOf(6)], thin: [uOf(6), uOf(12)], tal: [uOf(12), uOf(14)], dct: [uOf(14), uOf(20)], cd: [uOf(20), 1]};
  for (const [k, [a, b]] of Object.entries(SEG)) { const pts = []; for (let i = 0; i <= 60; i++) pts.push(curve.getPointAt(a + (b - a) * i / 60)); const on = k === o.segment;
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 120, k === 'thin' ? 3.2 : 5.5, 14, false), std(on ? (o.segCol ?? 0xffc04a) : 0xc9b29a, {glow: on ? (o.segCol ?? 0xffc04a) : 0, glowI: on ? .55 : 0, rough: .5})); neph.add(m); segM[k] = m; }
  const glom = new T.Mesh(new T.SphereGeometry(15, 32, 22), std(0xd8404a, {rough: .45})); glom.position.set(-126, 80, 0); neph.add(glom);
  const bow = new T.Mesh(new T.SphereGeometry(20, 32, 22), std(0xf0d8c0, {op: .3})); bow.position.copy(glom.position); neph.add(bow);
  [[-170, 96, -150, 86], [-150, 70, -170, 58]].forEach(([x0, y0, x1, y1]) => { const m = new T.Mesh(new T.TubeGeometry(new T.LineCurve3(V(x0, y0, 0), V(x1, y1, 0)), 4, 3.4, 10), std(0xd8404a)); neph.add(m); });
  const med = new T.Mesh(new T.PlaneGeometry(420, 190), std(0x7a3a4a, {op: .16, side: T.DoubleSide})); med.position.set(-10, -70, -30); neph.add(med);
  const cor = new T.Mesh(new T.PlaneGeometry(420, 130), std(0xb0705a, {op: .12, side: T.DoubleSide})); cor.position.set(-10, 90, -30); neph.add(cor);
  const fl = new T.InstancedMesh(new T.SphereGeometry(1.6, 10, 8), new T.MeshStandardMaterial({color: 0xfff2a8, emissive: 0xfff2a8, emissiveIntensity: .7}), 90); neph.add(fl);
  // what leaves the tubule at the lit segment (reabsorbed), as dots drifting out to the side
  const out = new T.InstancedMesh(new T.SphereGeometry(2, 10, 8), new T.MeshStandardMaterial({color: o.outCol ?? 0xffb23a, emissive: o.outCol ?? 0xffb23a, emissiveIntensity: .8}), 24); neph.add(out);
  neph.visible = false; const [sa, sb] = SEG[o.segment] || SEG.pct, mid = curve.getPointAt((sa + sb) / 2);
  // labels
  const L = (t, at, lv, extra) => K.label(t, at, {when: s => root.visible && lvl === lv && (!extra || extra())});
  let lvl = 'cell', drug = false;
  L(o.lumen ?? 'Tubule fluid', V(-150, top + 44, 30), 'cell'); if (o.capillary !== false) L(o.blood ?? 'Blood (peritubular capillary)', V(-150, bot - 50, 30), 'cell'); if (!PLT) L('Nucleus', V(-6, 18, 24), 'cell'); L(PLT ? 'Mitochondria' : 'Mitochondria (ATP for the pumps)', () => mito[0].position.clone().add(V(0, 7, 0)), 'cell');
  if (PLT) { const far = (arr, sg) => arr.slice().sort((m, n) => sg * (m.position.x - n.position.x))[0];
    L('No nucleus at all', V(0, PH * 1.5, 0), 'cell');
    L('Alpha granules (fibrinogen, von Willebrand factor)', () => far(alpha, 1).position.clone().add(V(-10, -8, 0)), 'cell');
    L('Dense granules (ADP, serotonin, calcium)', () => far(dense, -1).position.clone().add(V(10, -8, 0)), 'cell');
    L('Open canal system', V(0, -PH * 1.2, PR * .5), 'cell'); }
  if (o.tj !== false) L('Tight junction', V(W / 2, top + 2, D / 2), 'cell'); if (!PLT) { L('Golgi', V(30, 44, 12), 'cell'); L('Rough ER', V(-36, -34, 10), 'cell'); } if (o.brush) L('Brush border (microvilli)', V(-W, top + 30, 20), 'cell');
  (o.extraLabels || []).forEach(([t, x, y, z]) => L(t, V(x, y, z), 'cell'));
  marks.forEach((M, i) => L(M.name, V(M.at?.[0] ?? (i % 2 ? 34 : -34), M.side === 'apical' ? top + 9 : bot - 9, M.at?.[1] ?? (D / 2 - 6)), 'cell'));
  for (const F of flows) if (F.name) L(F.name, () => { const p = new T.Vector3(), m = new T.Matrix4(); F.im.getMatrixAt(0, m); p.setFromMatrixPosition(m); return p.add(V(0, 5, 0)); }, 'cell', () => F.im.visible);
  L('Glomerulus (filter)', V(-128, 106, 0), 'nephron'); L(SEGNAME[o.segment] + (o.segNote ? ': ' + o.segNote : ''), mid.clone().add(V(0, 12, 0)), 'nephron'); L('Cortex', V(170, 120, 0), 'nephron'); L('Medulla (salty)', V(170, -90, 0), 'nephron'); L('To the bladder', V(100, -140, 0), 'nephron');
  Object.entries(SEG).forEach(([k, [a, b]]) => { if (k !== o.segment) L(SEGNAME[k], curve.getPointAt((a + b) / 2).clone().add(V(k === 'cd' ? 16 : -4, k === 'pct' ? 16 : 0, 0)), 'nephron'); });
  return {root,
    show(level, withDrug) { root.visible = !!level; if (!level) return; lvl = level; drug = !!withDrug; cell.visible = level === 'cell'; neph.visible = level === 'nephron'; marks.forEach(M => { M.im.visible = !(drug && M.drugHide); }); },
    update(t) {
      if (!root.visible) return;
      if (lvl === 'cell') {
        mito.forEach(m => { m.position.y += Math.sin(t * .8 + m.userData.ph) * .01; m.rotation.z += Math.sin(t * .5 + m.userData.ph) * .0006; });
        ves.forEach(m => { const p = m.userData.p; m.position.set(p.x + Math.sin(t * .4 + m.userData.ph) * 4, p.y + Math.sin(t * .3 + m.userData.ph * 2) * 5, p.z + Math.cos(t * .35 + m.userData.ph) * 4); });
        rbc.forEach(m => { const u = (t * .05 + m.userData.ph) % 1; m.position.set(-W * 1.6 + u * W * 3.2, bot - 46 + Math.sin(u * 20 + m.userData.ph * 9) * 4, Math.cos(u * 14 + m.userData.ph * 5) * 6); m.rotation.set(t * .4 + m.userData.ph * 6, 0, t * .3); });
        for (const F of flows) { const hide = drug && F.drugOff; F.im.visible = !hide; if (hide) continue;
          F.P.forEach((p, i) => { const u = (t * (F.speed ?? .06) + p.ph) % 1, pts = drug && p.off ? p.off : p.on, q = along(pts, u); m4.makeTranslation(q.x + Math.sin(t * 3 + i) * .8, q.y + Math.cos(t * 2.3 + i * 2) * .8, q.z); F.im.setMatrixAt(i, m4); }); F.im.instanceMatrix.needsUpdate = true; }
      } else {
        for (let i = 0; i < 90; i++) { const u = (t * .03 + i / 90) % 1, p = curve.getPointAt(u); m4.makeTranslation(p.x, p.y, p.z + 6.5); fl.setMatrixAt(i, m4); } fl.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 24; i++) { const k = (t * .25 + i / 24) % 1, p = curve.getPointAt(sa + (sb - sa) * ((i * .618) % 1)), s = drug ? 0 : 1; m4.makeScale(s, s, s); m4.setPosition(p.x + (i % 2 ? 1 : -1) * k * 26, p.y + Math.sin(i) * 6 * k, p.z + 8); out.setMatrixAt(i, m4); } out.instanceMatrix.needsUpdate = true;
        segM[o.segment].material.emissiveIntensity = .45 + .25 * Math.sin(t * 3);
      }
    }};
}
