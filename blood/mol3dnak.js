// The sodium-potassium pump, built from its real atomic structures (RCSB PDB 3WGU, 2ZXE, 4HYT; see tools/mol3d/build_nak.py).
// One molecular surface morphs between the inside-open E1 shape and the outside-open E2 shape; Na⁺ and K⁺ sit in the sites
// found in the crystals; ATP (really ADP + aluminum fluoride in the crystal) and ouabain are drawn atom by atom.
// Units: Å. y is the membrane normal (up = outside the cell), y = 0 is the middle of the membrane.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
const win = (u, a, b) => ease((u - a) / (b - a));
const DOMS = ['A', 'N', 'P', 'TM', 'beta', 'gamma', 'sugar'];
const CPK = {C: 0xa0a8b4, N: 0x4a6cff, O: 0xff4a3a, P: 0xff9a2a, AL: 0xff9a2a, F: 0xff4a3a, MG: 0x6aff6a};

// the pump cycle (Post-Albers), as fractions of one turn
const PH = [
  [0, .14, '① Three <b>Na⁺</b> come in from the cytoplasm and bind deep in the membrane helices.', 'TM'],
  [.14, .24, '② <b>ATP</b> docks on the <b>N domain</b> (red).', 'N'],
  [.24, .32, '③ ATP\'s last phosphate is moved onto <b>Asp369</b> in the <b>P domain</b> (blue). The Na⁺ are now locked in.', 'P'],
  [.32, .44, '④ The <b>A domain</b> (gold) rotates and the membrane helices open to the <b>outside</b>.', 'A'],
  [.44, .53, '⑤ The three <b>Na⁺ leave to the outside</b> of the cell.', 'TM'],
  [.53, .64, '⑥ Two <b>K⁺</b> bind from outside.', 'TM'],
  [.64, .72, '⑦ The A domain cuts the phosphate off Asp369; the K⁺ are locked in.', 'A'],
  [.72, .84, '⑧ The pump swings back to its <b>inside-open</b> shape.', null],
  [.84, 1, '⑨ The two <b>K⁺ are released inside</b>. Net per ATP: <b>3 Na⁺ out, 2 K⁺ in</b>.', 'TM'],
];
const CYC = [['E1·3Na⁺', 0, .24], ['E1P', .24, .32], ['E2P', .32, .64], ['E2·2K⁺', .64, .84], ['E1', .84, 1]];
const SEG = [[0, 1], 'parts', [0, .32], [.22, .55], [.5, 1], null, [0, 1]];
// which steps show the see-through (X-ray) view by default
const XRAY = [false, true, true, true, true, false, false];
const HCOL = [0xff6b6b, 0xffa94d, 0xffd43b, 0xa9e34b, 0x51cf66, 0x22b8cf, 0x4dabf7, 0x748ffc, 0xb197fc, 0xf783ac];   // M1..M10

export const NAK = {id: 'nak', title: 'The sodium-potassium pump (real structure)', about: {what: 'The Na⁺/K⁺-ATPase: a large α subunit that does the pumping, a β subunit that guides it to the membrane, and a small regulator (FXYD). It is a P-type pump, meaning it phosphorylates itself on every turn.',
    where: 'The outer membrane of every cell in the body. In kidney tubule and gut cells it sits only on the blood side, which is what gives those cells a direction.',
    why: 'It keeps sodium low and potassium high inside cells. That gradient sets the resting membrane voltage, controls cell volume and powers almost every other transporter (SGLT2, NKCC2, the Na⁺/Ca²⁺ exchanger).',
    how: 'Each turn uses one ATP to move 3 Na⁺ out and 2 K⁺ in. The pump opens to the inside (E1), takes up Na⁺, phosphorylates itself, flips open to the outside (E2), swaps Na⁺ for K⁺, drops the phosphate and flips back.',
    wrong: 'With no ATP (ischemia) the pump stops: sodium and water enter, cells swell, and potassium leaks out. Insulin, β2-agonists and thyroid hormone speed it up, which pulls potassium into cells.',
    drugs: 'Digoxin and ouabain lock it from the outside. Insulin with dextrose and albuterol are used to drive it in hyperkalemia.'}, post: {ao: 6, aoT: 3, dof: false},
  scale: 'Real structure from the Protein Data Bank (3WGU, 2ZXE, 4HYT). Scale: Å (the membrane is about 40 Å thick). One cycle takes about 10 ms; slowed about 2,500 times.',
  fog: .0016, near: 2, far: 3000,
  cam: {pos: [150, -5, 255], at: [0, -14, 0]},
  steps: [
    {t: 'Meet the pump', d: 'This is the <b>Na⁺/K⁺-ATPase</b>, built from its real crystal structures (every bump is a group of atoms). The big <b>α chain</b> does the work: three heads in the cytoplasm (<b>N</b>, red, binds ATP; <b>P</b>, blue, gets the phosphate; <b>A</b>, gold, the actuator) and ten <b>membrane helices</b> (teal) that hold the ions. The <b>β chain</b> (purple, with sugar chains) sits outside. It sits in a real lipid bilayer. Watch one full cycle.', dur: 30},
    {t: 'Inside the pump: the parts', d: 'In this see-through view the surface is ghosted and the protein chain shows as a ribbon. The ten <b>membrane helices M1 to M10</b> are colored like a rainbow. The ion sites are built by <b>M4, M5 and M6</b>: the side chains of <b>Glu327, Glu779, Asp804 and Asp808</b> (glowing) grip the ions. Up in the cytoplasm, <b>Phe475</b> and <b>Lys501</b> hold ATP in the N domain, <b>Asp369</b> in the P domain receives the phosphate, and the <b>TGES loop</b> of the A domain later cuts it off. Use 🔬 See inside to switch views on any step.', cam: {pos: [120, -20, 210], at: [0, -20, 0]}, dur: 24},
    {t: '3 Na⁺ bind, ATP docks', d: 'Open to the inside (the <b>E1</b> shape), the pump takes <b>three sodium ions</b> from the cytoplasm into sites deep in the membrane helices. ATP then docks on the N domain.', cam: {pos: [80, -42, 175], at: [6, -36, 8]}, dur: 16},
    {t: 'Phosphorylation flips the pump: Na⁺ out', d: 'The phosphate from ATP is attached to <b>aspartate 369</b>. That locks the Na⁺ in, then the A domain swings and the whole membrane part opens to the outside (the <b>E2P</b> shape). Sodium binds poorly in this shape and leaves.', cam: {pos: [200, 10, 200], at: [0, -16, 0]}, dur: 18},
    {t: '2 K⁺ bind, the phosphate comes off, the pump resets', d: 'Two <b>potassium ions</b> bind from outside. That triggers removal of the phosphate, the pump closes around the K⁺ and swings back to the inside-open shape, releasing them into the cell.', cam: {pos: [-140, 10, 210], at: [0, -10, 0]}, dur: 22},
    {t: 'Digoxin locks the pump', d: '<b>Ouabain</b> (shown, from the crystal) and <b>digoxin</b> are cardiac glycosides. They wedge into the outside-facing pump between the membrane helices and freeze it in the E2P shape: no more sodium out, so sodium builds up inside heart cells.', cam: {pos: [70, 70, 150], at: [0, 8, 0]}, dur: 16},
    {t: 'At the bedside', d: 'This pump uses about a fifth to a quarter of the ATP you burn at rest, and about half of the brain\'s.', cl: '<b>Digoxin</b>: more Na⁺ inside means the Na⁺/Ca²⁺ exchanger removes less calcium, so the heart contracts harder; it also slows the AV node. <b>Hypokalemia</b> lets digoxin bind more (toxicity: nausea, visual changes, bradycardia, bidirectional VT); severe digoxin toxicity causes <b>hyperkalemia</b> (treat with digoxin immune Fab). <b>Insulin and β2-agonists</b> speed this pump, which is why they move K⁺ into cells in hyperkalemia.', cam: {pos: [170, -5, 300], at: [0, -14, 0]}},
  ],
  build(K, sc, R) {
    const {T, V} = K, st = {ok: false, err: ''};
    let mesh = null, base = null, disp = null, n1 = null, n2 = null, colA = null, dom = null, info = null, lastM = -1, lastHL = 'x';
    const grp = new T.Group(); sc.add(grp);
    // ---- glow sprite texture for ions
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);
    const glowTex = new T.CanvasTexture(gc);
    const ion = (r, col) => { const g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: .55, roughness: .3, depthTest: false}));
      m.renderOrder = 20; m.material.emissiveIntensity = .9; g.add(m); grp.add(g); return g; };
    const NA = 0xffb23a, KK = 0xb27aff;
    const naI = [0, 1, 2].map(() => ion(2.2, NA)), kI = [0, 1].map(() => ion(2.7, KK));
    // ---- environment ions: Na⁺ high outside, K⁺ high inside
    const envMat = (c) => new T.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .35, roughness: .4});
    const envNa = new T.InstancedMesh(new T.SphereGeometry(1.5, 12, 8), envMat(NA), 60), envK = new T.InstancedMesh(new T.SphereGeometry(1.8, 12, 8), envMat(KK), 60); grp.add(envNa, envK);
    const envP = [...Array(120)].map((_, i) => { const a = K.rnd() * Math.PI * 2, r = 60 + K.rnd() * 200; return [Math.cos(a) * r, i < 60 ? 32 + K.rnd() * 90 : -38 - K.rnd() * 90, Math.sin(a) * r, K.rnd() * 6]; });
    // ---- ball-and-stick small molecules
    const stick = (atoms, scale = 1) => { const g = new T.Group(), P = atoms.map(a => V(a[0], a[1], a[2])), sg = new T.SphereGeometry(.62 * scale, 14, 10), cg = new T.CylinderGeometry(.2 * scale, .2 * scale, 1, 8);
      atoms.forEach((a, i) => { const m = new T.Mesh(sg, K.mat(CPK[a[3].toUpperCase()] ?? 0xcccccc, {rough: .35, coat: .6})); m.position.copy(P[i]); g.add(m); });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = P[i].distanceTo(P[j]); if (d > .9 && d < 1.95) { const c = new T.Mesh(cg, K.mat(0xd8dde6, {rough: .4})); c.position.copy(P[i]).lerp(P[j], .5); c.scale.y = d; c.lookAt(P[j]); c.rotateX(Math.PI / 2); g.add(c); } }
      const c0 = P.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / P.length); g.userData.c = c0; g.children.forEach(ch => ch.position.sub(c0)); g.position.copy(c0); grp.add(g); return g; };
    let atp = null, pi = null, oub = null, mgI = null;
    // ---- lipid bilayer (POPC-like lipids with cholesterol), placed around the protein's real footprint
    const lip = {};
    function bilayer(foot, cell) {
      const real = K.real, seg = real ? 10 : 7;
      const fset = {out: new Set(foot.out.map(([x, z]) => x + ',' + z)), in: new Set(foot.in.map(([x, z]) => x + ',' + z))};
      const blocked = (side, x, z) => { const cx = Math.round(x / cell), cz = Math.round(z / cell); for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) if (fset[side].has((cx + i) + ',' + (cz + k))) return true; return false; };
      const pts = []; const a = 8.4, Rr = real ? 125 : 105;
      for (const side of ['out', 'in']) for (let j = -20; j <= 20; j++) for (let i = -20; i <= 20; i++) {
        const x = (i + (j % 2) * .5) * a + (K.rnd() - .5) * 1.6, z = j * a * .866 + (K.rnd() - .5) * 1.6; if (x * x + z * z > Rr * Rr || blocked(side, x, z)) continue;
        pts.push({x, z, side, chol: K.rnd() < .2, rot: K.rnd() * 6.28, ph: K.rnd() * 6.28}); }
      const L = pts.filter(p => !p.chol), C = pts.filter(p => p.chol);
      // template lipid in the outer leaflet: heads up at y≈+20, tails down toward the middle
      const tail = (x0, z0, kink) => { const p = []; for (let k = 0; k <= 7; k++) { const y = 16.5 - k * 2.2; p.push(V(x0 + (kink && k > 3 ? (k - 3) * .9 : 0), y, z0 + Math.sin(k * 1.3) * .25)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 14, 1.4, seg - 3, false); };
      const tg = mergeGeo(T, [tail(-1.2, 0, false), tail(1.2, .3, true)]);
      const mk = (geo, col, n, o = {}) => { const m = new T.InstancedMesh(geo, K.mat(col, {rough: o.rough ?? .55, sheen: .3, coat: .15}), n); grp.add(m); return m; };
      lip.N = mk(new T.SphereGeometry(2.5, seg, seg - 3), 0x7a90ff, L.length); lip.P = mk(new T.SphereGeometry(2.6, seg, seg - 3), 0xffa64a, L.length); lip.G = mk(new T.SphereGeometry(2.1, seg, seg - 3), 0xf4e8cc, L.length); lip.T = mk(tg, 0xf0dc9a, L.length, {rough: .7});
      lip.CO = mk(new T.SphereGeometry(1.4, seg, seg - 3), 0xff6a5a, C.length); const cb = new T.CapsuleGeometry(1.9, 10, 4, seg); cb.scale(1, 1, .55); lip.CB = mk(cb, 0xf4ecd0, C.length);
      lip.L = L; lip.C = C; placeLipids(0);
    }
    const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = V(1, 1, 1), tmp = V();
    const zero = V(0, 0, 0), cdir = V();
    function placeLipids(t) {
      if (!lip.L) return;
      // cut the bilayer open on the camera side so the protein's membrane part shows (a cross-section, like a cutaway drawing)
      cdir.set(R.camera.position.x, 0, R.camera.position.z).normalize(); const cut = p => K.real || true ? p.x * cdir.x + p.z * cdir.z > 4 : false;
      lip.L.forEach((p, i) => { if (cut(p)) { m4.compose(V(0, -999, 0), q.identity(), zero); ['N', 'P', 'G', 'T'].forEach(k => lip[k].setMatrixAt(i, m4)); return; } const s = p.side === 'out' ? 1 : -1, bob = Math.sin(t * 1.3 + p.ph) * .5, dx = Math.sin(t * .7 + p.ph) * .5, dz = Math.cos(t * .6 + p.ph * 1.7) * .5;
        e.set(s > 0 ? Math.sin(t + p.ph) * .06 : Math.PI + Math.sin(t + p.ph) * .06, p.rot + Math.sin(t * .5 + p.ph) * .3, Math.cos(t * .9 + p.ph) * .06); q.setFromEuler(e);
        const at = (y) => tmp.set(0, y, 0).applyQuaternion(q).add(V(p.x + dx, bob, p.z + dz));
        m4.compose(at(24.2).clone(), q, one); lip.N.setMatrixAt(i, m4); m4.compose(at(20.4).clone(), q, one); lip.P.setMatrixAt(i, m4); m4.compose(at(17.2).clone(), q, one); lip.G.setMatrixAt(i, m4);
        m4.compose(V(p.x + dx, bob, p.z + dz), q, one); lip.T.setMatrixAt(i, m4); });
      lip.C.forEach((p, i) => { if (cut(p)) { m4.compose(V(0, -999, 0), q.identity(), zero); lip.CO.setMatrixAt(i, m4); lip.CB.setMatrixAt(i, m4); return; } const s = p.side === 'out' ? 1 : -1, bob = Math.sin(t * 1.3 + p.ph) * .5; e.set(s > 0 ? 0 : Math.PI, p.rot, 0); q.setFromEuler(e);
        m4.compose(V(p.x, s * 19.5 + bob, p.z), q, one); lip.CO.setMatrixAt(i, m4); m4.compose(V(p.x, s * 10 + bob, p.z), q, one); lip.CB.setMatrixAt(i, m4); });
      ['N', 'P', 'G', 'T', 'CO', 'CB'].forEach(k => lip[k].instanceMatrix.needsUpdate = true);
    }
    // ---- see-through view: backbone ribbons (both shapes, lerped) and the key residues' atoms
    const rib = []; let xr = false, xrUser = null; const keyG = new T.Group(); grp.add(keyG);
    function ribbons(js) {
      const domCol = r => r < 85 || (r >= 155 && r <= 280) ? 0xecb24a : r >= 376 && r <= 585 ? 0xe2605c : (r >= 350 && r < 376) || (r >= 586 && r < 749) ? 0x5680e6 : 0x40bab8;
      const tmOf = r => js.helices.findIndex(([a, b]) => r >= a && r <= b);
      const C = new T.Color();
      for (const ch of ['A', 'B', 'G']) for (const sg of js.trace[ch]) {
        const n = sg.a.length, segs = n * 3, rad = 8, mk = pts => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2]))), segs, 1, rad, false);
        const gA = mk(sg.a), gB = mk(sg.b), cA = new T.CatmullRomCurve3(sg.a.map(p => V(...p))), cB = new T.CatmullRomCurve3(sg.b.map(p => V(...p)));
        const cols = new Float32Array(gA.attributes.position.count * 3);
        for (const [g, cu] of [[gA, cA], [gB, cB]]) { const P = g.attributes.position;
          for (let i = 0; i <= segs; i++) { const u = i / segs, res = sg.r[0] + Math.round(u * (n - 1)), tm = ch === 'A' ? tmOf(res) : -1, helix = tm >= 0 || ch !== 'A', r = helix ? 2.3 : 1.1, c = cu.getPointAt(u);
            if (g === gA) C.setHex(ch === 'B' ? 0xa478e2 : ch === 'G' ? 0xee88ba : tm >= 0 ? HCOL[tm] : domCol(res));
            for (let k = 0; k <= rad; k++) { const vi = i * (rad + 1) + k; P.setXYZ(vi, c.x + (P.getX(vi) - c.x) * r, c.y + (P.getY(vi) - c.y) * r, c.z + (P.getZ(vi) - c.z) * r); if (g === gA) { cols[vi * 3] = C.r; cols[vi * 3 + 1] = C.g; cols[vi * 3 + 2] = C.b; } } } }
        gA.setAttribute('color', new T.BufferAttribute(cols, 3)); gA.computeVertexNormals();
        const m = new T.Mesh(gA, new T.MeshPhysicalMaterial({vertexColors: true, roughness: .35, clearcoat: .6, sheen: .3, envMapIntensity: .8})); m.userData.a = gA.attributes.position.array.slice(); m.userData.b = gB.attributes.position.array.slice(); m.visible = false; grp.add(m); rib.push(m); gB.dispose();
      }
      // labels for M1..M10 at the outer face of each helix
      js.helices.forEach(([a, b], k) => { const sg = js.trace.A.find(s => a >= s.r[0] && a <= s.r[1]); if (!sg) return; const mid = Math.round((a + b) / 2) - sg.r[0];
        const pA = V(...sg.a[clamp(mid, 0, sg.a.length - 1)]), pB = V(...sg.b[clamp(mid, 0, sg.b.length - 1)]);
        K.label('M' + (k + 1), () => pA.clone().lerp(pB, M).add(V(0, 0, 0)), {when: s => xr && s === 1}); });
    }
    function keyRes(js) {
      const sg = new T.SphereGeometry(.85, 14, 10), lab = {Asp369: 'Asp369 (gets the phosphate)', TGES: 'TGES loop (cuts it off)', Phe475: 'Phe475 (holds ATP)', Lys501: 'Lys501 (ATP pocket)', Glu327: 'Glu327', Glu779: 'Glu779', Asp804: 'Asp804', Asp808: 'Asp808 (ion sites)'};
      for (const [k, v] of Object.entries(js.keyres)) { const g = new T.Group(); v.atoms.forEach(a => { const m = new T.Mesh(sg, new T.MeshStandardMaterial({color: CPK[a[3]] ?? 0xcccccc, emissive: CPK[a[3]] ?? 0xcccccc, emissiveIntensity: .35, roughness: .35})); m.position.set(a[0], a[1], a[2]); g.add(m); });
        const c = v.atoms.reduce((s, a) => s.add(V(a[0], a[1], a[2])), V()).multiplyScalar(1 / v.atoms.length); g.userData.c = c; g.userData.k = k; keyG.add(g);
        K.label(lab[k] || k, () => c.clone().add(g.position).add(V(0, 2.5, 0)), {when: s => xr && (s === 1 || (s === 2 && /Glu|Asp8|Phe|Lys/.test(k)) || (s === 3 && /Asp369/.test(k)) || (s === 4 && /TGES/.test(k)))}); }
      keyG.visible = false;
    }
    // ---- load the structure
    (async () => { try {
      const [buf, js] = await Promise.all([fetch(K.url('../mol/nak.bin?v=231')).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), fetch(K.url('../mol/nak.json?v=231')).then(r => r.json())]);
      info = js; const dv = new DataView(buf), nv = dv.getUint32(4, true), nt = dv.getUint32(8, true); let o = 12;
      const I16 = n => { const a = new Int16Array(buf.slice(o, o + n * 2)); o += n * 2; return a; }, I8 = n => { const a = new Int8Array(buf.slice(o, o + n)); o += n; return a; }, U8 = n => { const a = new Uint8Array(buf.slice(o, o + n)); o += n; return a; };
      const vq = I16(nv * 3), dq = I16(nv * 3), col = U8(nv * 4); dom = U8(nv); const idx = new Uint32Array(buf.slice(o, o + nt * 12)); void I8;
      base = new Float32Array(nv * 3); disp = new Float32Array(nv * 3); colA = new Float32Array(nv * 3);
      for (let i = 0; i < nv * 3; i++) { base[i] = vq[i] / js.q; disp[i] = dq[i] / js.q; }
      { const g0 = new T.BufferGeometry(); g0.setIndex(new T.BufferAttribute(idx, 1)); g0.setAttribute('position', new T.BufferAttribute(base.slice(), 3)); g0.computeVertexNormals(); n1 = g0.attributes.normal.array.slice();
        const p2 = base.slice(); for (let i = 0; i < p2.length; i++) p2[i] += disp[i]; g0.setAttribute('position', new T.BufferAttribute(p2, 3)); g0.computeVertexNormals(); n2 = g0.attributes.normal.array.slice(); g0.dispose(); }
      for (let i = 0; i < nv; i++) { const ao = K.real ? col[i * 4 + 3] / 255 : .8 + .2 * col[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) colA[i * 3 + k] = Math.pow(col[i * 4 + k] / 255, 2.2) * ao; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(base.slice(), 3)); g.setAttribute('normal', new T.BufferAttribute(n1.slice(), 3)); g.setAttribute('color', new T.BufferAttribute(colA.slice(), 3)); g.setIndex(new T.BufferAttribute(idx, 1));
      const mat = new T.MeshPhysicalMaterial({vertexColors: true, roughness: .58, metalness: 0, sheen: .5, sheenRoughness: .45, sheenColor: new T.Color(0xcfe0ff), clearcoat: .18, clearcoatRoughness: .5, envMapIntensity: .6});
      mesh = new T.Mesh(g, mat); grp.add(mesh);
      // nearest surface vertex for points that should ride along with the morph
      const near = p => { let b = 0, bd = 1e9; for (let i = 0; i < nv; i++) { const dx = base[i * 3] - p[0], dy = base[i * 3 + 1] - p[1], dz = base[i * 3 + 2] - p[2], d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; b = i; } } return b; };
      js.anchorV = Object.fromEntries(Object.entries(js.anchors).map(([k, p]) => [k, near(p)])); js.aspV = near(js.asp369); js.naV = js.na.map(near);
      atp = stick([...js.adp, ...js.alf], 1.4); pi = stick(js.alf, 1.4); oub = stick(js.ouabain, 1.5); mgI = js.mg.length ? stick([js.mg[0]], 1.4) : null;
      ribbons(js); keyRes(js); bilayer(js.foot, js.cell); st.ok = true;
    } catch (e) { st.err = 'Could not load the structure (' + e.message + ').'; console.warn('mol3d nak', e); } })();
    const nearV = c => { let b = 0, bd = 1e9; for (let i = 0; i < base.length / 3; i++) { const d = (base[i * 3] - c.x) ** 2 + (base[i * 3 + 1] - c.y) ** 2 + (base[i * 3 + 2] - c.z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
    const vpos = (i, m) => V(base[i * 3] + disp[i * 3] * m, base[i * 3 + 1] + disp[i * 3 + 1] * m, base[i * 3 + 2] + disp[i * 3 + 2] * m);
    const dv3 = (i, m) => V(disp[i * 3] * m, disp[i * 3 + 1] * m, disp[i * 3 + 2] * m);
    let M = 0, U = 0, HL = null;
    const along = (pts, u) => { u = clamp(u); const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
    // labels (follow the morph)
    const anc = k => () => info?.anchorV ? vpos(info.anchorV[k], M).add(V(0, 0, 3)) : V(0, -999, 0);
    K.label('N domain (binds ATP)', anc('N'), {when: s => s === 0 || s === 2}); K.label('P domain (Asp369)', anc('P'), {when: s => s === 0 || s === 3}); K.label('A domain (actuator)', anc('A'), {when: s => s === 0 || s === 3 || s === 4});
    K.label('Membrane helices (ion sites)', anc('TM'), {when: s => s === 0}); K.label('β subunit', anc('beta'), {when: s => s === 0 || s === 1}); K.label('Sugar chains', anc('sugar'), {when: s => s === 0}); K.label('γ subunit (FXYD)', anc('gamma'), {when: s => s === 1});
    K.label('Outside the cell', V(-120, 60, 40), {when: s => s !== 2 && s !== 1}); K.label('Cytoplasm', V(-120, -70, 40), {when: s => s !== 5 && s !== 1}); K.label('Lipid bilayer', V(-95, 24, 60), {when: s => s === 0});
    K.label('ATP', () => atp ? atp.position.clone().add(V(0, 3, 0)) : V(0, -999, 0), {when: s => s === 2 || s === 3}); K.label('Ouabain', () => oub ? oub.position.clone().add(V(0, 5, 0)) : V(0, -999, 0), {when: s => s === 5});
    K.label('Na⁺', () => naI[0].position.clone().add(V(0, 3, 0)), {when: s => s === 2 || s === 3}); K.label('K⁺', () => kI[0].position.clone().add(V(0, 3.5, 0)), {when: s => s === 4});
    let last = 0, lt0 = 0, ls = -1;
    const api = {
      loading: () => st.err || (st.ok ? '' : 'Loading the real pump structure…'),
      focus: () => R.controls.target,
      buttons: [{t: '🔬 See inside', title: 'Ghost the surface and show the protein chain, the membrane helices M1 to M10 and the key amino acids', get: () => xr, set: v => { xrUser = v; }}],
      caption: step => { if (!st.ok) return ''; if (step === 5) return 'Ouabain (and digoxin) wedge into the <b>outside-open</b> pump and freeze it: no more Na⁺ out.'; if (step === 6) return '';
        if (step === 1) return xr ? 'See-through view: the ribbon is the protein chain. <b>M1 to M10</b> are the membrane helices; glowing atoms are the key amino acids.' : 'Tap <b>🔬 See inside</b> to look through the surface.'; const p = PH.find(p => U >= p[0] && U < p[1]) || PH[0]; return p[2]; },
      cycle: step => !st.ok || step === 5 || step === 1 ? '' : CYC.map(([n, a, b]) => `<span class="${U >= a && U < b ? 'on' : ''}">${n}</span>`).join('→'),
      update(t, step, lt) {
        if (step !== ls) { ls = step; lt0 = t; xrUser = null; R.controls.autoRotate = step === 0 || step === 1 || step === 6; R.controls.autoRotateSpeed = .35; }
        // environment ions drift
        for (let i = 0; i < 120; i++) { const [x, y, z, ph] = envP[i]; m4.makeTranslation(x + Math.sin(t * .4 + ph) * 3, y + Math.sin(t * .5 + ph * 2) * 2, z + Math.cos(t * .35 + ph) * 3); (i < 60 ? envNa : envK).setMatrixAt(i % 60, m4); }
        envNa.instanceMatrix.needsUpdate = envK.instanceMatrix.needsUpdate = true;
        if (!st.ok) return;
        if (Math.floor(t * 30) % 2 === 0) placeLipids(t);
        // where in the cycle are we?
        const sg = SEG[step], tt = t - lt0;
        const full = step === 0 || step === 6;
        if (sg === 'parts') U = .2;
        else if (sg) { const len = sg[1] - sg[0], per = full ? 30 : 30 * len + 2, x = (tt % per) / per; U = sg[0] + clamp(x * (per / (per - (full ? 0 : 2)))) * len; if (U >= sg[1]) U = sg[1] - 1e-4; }
        else U = .5;   // digoxin: frozen in E2P
        const drugOn = step === 5;
        // see-through view
        const want = xrUser ?? XRAY[step];
        if (want !== xr) { xr = want; mesh.material.transparent = xr; mesh.material.opacity = xr ? .13 : 1; mesh.material.depthWrite = !xr; mesh.material.needsUpdate = true; rib.forEach(m => m.visible = xr); keyG.visible = xr; if (R.ao) R.ao.enabled = !xr; }
        M = drugOn ? 1 : U < .32 ? 0 : U < .72 ? win(U, .32, .44) : 1 - win(U, .72, .84);
        if (Math.abs(M - lastM) > .002) { lastM = M; const P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal;
          for (let i = 0; i < base.length; i++) { P.array[i] = base[i] + disp[i] * M; N.array[i] = n1[i] + (n2[i] - n1[i]) * M; } P.needsUpdate = true; N.needsUpdate = true; mesh.geometry.computeBoundingSphere();
          rib.forEach(m => { const a = m.userData.a, b = m.userData.b, A = m.geometry.attributes.position; for (let i = 0; i < a.length; i++) A.array[i] = a[i] + (b[i] - a[i]) * M; A.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); });
          keyG.children.forEach(g => { g.userData.v ??= nearV(g.userData.c); g.position.copy(dv3(g.userData.v, M)); }); }
        // highlight the domain that is acting now (the rest dims a little)
        const ph = PH.find(p => U >= p[0] && U < p[1]); const hl = drugOn ? 'TM' : (full || step === 1 || xr) ? null : ph?.[3] ?? null;
        if (hl !== lastHL) { lastHL = hl; const C = mesh.geometry.attributes.color, hi = DOMS.indexOf(hl);
          for (let i = 0; i < dom.length; i++) { const f = hi < 0 ? 1 : dom[i] === hi ? 1.45 : .62; for (let k = 0; k < 3; k++) C.array[i * 3 + k] = Math.min(1, colA[i * 3 + k] * f); } C.needsUpdate = true; }
        // Na⁺: cytoplasm → sites → (E2P) outside
        const ns = info.na.map((p, i) => vpos(info.naV[i], M));
        naI.forEach((g, i) => { const s = V(...info.na[i].slice(0, 3)), inn = [V(s.x + 26 + i * 9, -90, s.z + 40), V(s.x + 14, -30, s.z + 16), s], out = [s.clone().add(dv3(info.naV[i], 1)), V(s.x + 3, 22, s.z + 6), V(s.x + 20 - i * 18, 95, s.z + 30)];
          let p, vis = true;
          if (drugOn) { p = V(s.x + 26 + i * 9, -60 + Math.sin(t + i) * 3, s.z + 40); }
          else if (U < .14) p = along(inn, win(U, i * .025, .1 + i * .015));
          else if (U < .44) p = ns[i];
          else if (U < .53) p = along(out, win(U, .44 + i * .015, .52));
          else vis = false;
          g.visible = vis; if (p) g.position.copy(p); });
        // K⁺: outside → sites → (E1) inside
        kI.forEach((g, i) => { const s = V(...info.k[i].slice(0, 3)), inn = [V(s.x - 20 + i * 40, 95, s.z + 30), V(s.x + 3, 22, s.z + 6), s], out = [s.clone().sub(dv3(info.naV[0], 1)).add(dv3(info.naV[0], 0)), V(s.x + 14, -30, s.z + 16), V(s.x + 30 - i * 20, -95, s.z + 40)];
          let p, vis = true;
          if (drugOn) { p = V(s.x - 20 + i * 40, 60 + Math.sin(t * .8 + i) * 3, s.z + 30); }
          else if (U < .53) vis = false;
          else if (U < .64) p = along(inn, win(U, .53 + i * .02, .63));
          else if (U < .84) p = s.clone().add(dv3(info.naV[0], M - 1));
          else p = along(out, win(U, .84 + i * .02, .97));
          g.visible = vis; if (p) g.position.copy(p); });
        // ATP docks, its phosphate goes onto Asp369, ADP leaves; later the phosphate is released
        const asp = vpos(info.aspV, M), aC = atp.userData.c, piC = pi.userData.c;
        atp.visible = !drugOn && U > .12 && U < .34; atp.position.copy(aC.clone().add(V(10, -55, 30).multiplyScalar(1 - win(U, .14, .23))).add(V(14, -60, 26).multiplyScalar(win(U, .27, .34))));
        atp.rotation.set(0, (1 - win(U, .14, .23)) * 1.5, 0);
        // hide the ALF part of the ATP model once transferred (the separate phosphate takes over)
        atp.children.forEach((c, k) => { if (k >= info.adp.length && k < info.adp.length + info.alf.length) c.visible = U < .27; });
        pi.visible = !drugOn ? U >= .27 && U < .74 : true; const onAsp = piC.clone().lerp(asp.clone().add(V(0, -2, 1)), .5).add(dv3(info.aspV, M));
        pi.position.copy(U < .64 || drugOn ? onAsp : onAsp.clone().lerp(onAsp.clone().add(V(20, -50, 25)), win(U, .66, .74)));
        pi.children.forEach(c => c.material.emissive?.setHex(Math.sin(t * 5) > 0 ? 0x402000 : 0x100800));
        if (mgI) { mgI.visible = atp.visible; mgI.position.copy(atp.position).add(V(...info.mg[0].slice(0, 3)).sub(aC)); }
        oub.visible = drugOn; if (drugOn) { const k = win(t - lt0, 1, 6); oub.position.copy(oub.userData.c.clone().add(V(10, 70, 30).multiplyScalar(1 - k))); oub.rotation.set((1 - k) * 2, (1 - k) * 3, 0); }
      }};
    return api;
  }};

// merge non-indexed/indexed geometries that share attributes (position, normal, uv)
function mergeGeo(T, list) {
  const pos = [], nor = [], idx = []; let off = 0;
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) idx.push(i + off); off += p.count; }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m;
}
