// Shared engine for 🧬 3D molecule scenes built from real Protein Data Bank structures (tools/mol3d/build.py makes
// mol/<id>.bin + mol/<id>.json). It draws the molecular surface (colored by chain or domain, baked cavity shading),
// a see-through view with the backbone ribbon and key amino acids, a lipid bilayer cut open toward the camera, moving
// ions in the water on each side, and gives the scene script helpers for ions, ball-and-stick molecules and labels.
// Units: Å. y is the membrane normal, up = outside the cell, y = 0 the middle of the membrane.
import {cellStage} from './mol3dcell.js?v=1224';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = u => (u = clamp(u), u * u * (3 - 2 * u));
export const win = (u, a, b) => ease((u - a) / (b - a));
const CPK = {C: 0xa0a8b4, N: 0x4a6cff, O: 0xff4a3a, P: 0xff9a2a, S: 0xffd83a, CL: 0x46e05a, F: 0x9cf07a, AL: 0xff9a2a, MG: 0x6aff6a, H: 0xf4f4f4};
const HCOL = [0xff6b6b, 0xff8f4d, 0xffb43b, 0xffd43b, 0xc8e34b, 0x8fdc5a, 0x51cf66, 0x38c9a0, 0x22b8cf, 0x3fa0f0, 0x4d8bf7, 0x748ffc, 0x9a8cfc, 0xb197fc, 0xd08cf0, 0xf783ac];
export const ION = {Na: 0xffb23a, K: 0xb27aff, Cl: 0x46e05a, Ca: 0xf2f2f2, H2O: 0x5ab8ff};

export function realScene(cfg) {
  return {id: cfg.id, title: cfg.title, about: cfg.about, post: {ao: cfg.ao ?? 6, aoT: 3, dof: false}, scale: cfg.scale, fog: cfg.fog ?? .0016, near: 2, far: 3000, cam: cfg.cam, steps: cfg.steps,
    build(K, sc, R) { return build(cfg, K, sc, R); }};
}

function build(cfg, K, sc, R) {
  const {T, V} = K, st = {ok: false, err: ''};
  const grp = new T.Group(); sc.add(grp);
  let stage = null, info = null, xr = false, xrUser = null, at = false, atUser = null, lastHL = 'x', ls = -1, lt0 = 0, U = 0, state = null;
  const parts = [], rib = [], keyGs = [], atomMs = [], pockets = [];
  // ---------- helpers for the scene script
  const ion = (r, col) => { const m = new T.Mesh(new T.SphereGeometry(r, 24, 16), new T.MeshStandardMaterial({color: col, emissive: col, emissiveIntensity: .85, roughness: .3, depthTest: false})); m.renderOrder = 20; grp.add(m); return m; };
  const stick = (atoms, scale = 1, o = {}) => { const g = new T.Group(), P = atoms.map(a => V(a[0], a[1], a[2])), sg = new T.SphereGeometry(.62 * scale, 14, 10), cg = new T.CylinderGeometry(.2 * scale, .2 * scale, 1, 8);
    const bc = o.carbon;
    atoms.forEach((a, i) => { const el = a[3].toUpperCase(), c = el === 'C' && bc ? bc : CPK[el] ?? 0xcccccc, m = new T.Mesh(el === 'CL' || el === 'S' ? new T.SphereGeometry(.8 * scale, 14, 10) : sg, K.mat(c, {rough: .35, coat: .6, glow: o.glow ? c : undefined, glowI: o.glow ? .25 : undefined})); m.position.copy(P[i]); g.add(m); });
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = P[i].distanceTo(P[j]), mx = /CL|S/.test(atoms[i][3] + atoms[j][3]) ? 2.0 : 1.75; if (d > .9 && d < mx) { const c = new T.Mesh(cg, K.mat(0xd8dde6, {rough: .4})); c.position.copy(P[i]).lerp(P[j], .5); c.scale.y = d; c.lookAt(P[j]); c.rotateX(Math.PI / 2); g.add(c); } }
    // top: drawn through the protein surface (a drug or substrate deep in its pocket stays visible)
    if (o.top !== false) g.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.depthTest = false; m.renderOrder = 18; } });
    const c0 = P.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / P.length); g.userData.c = c0.clone(); g.children.forEach(ch => ch.position.sub(c0)); g.position.copy(c0); grp.add(g); return g; };
  const water = () => { const g = new T.Group(), o = new T.Mesh(new T.SphereGeometry(1.5, 16, 12), K.mat(0xff4a3a, {rough: .3, coat: .7})), h = new T.SphereGeometry(.95, 12, 8);
    g.add(o); [[1, .1], [-.33, .95]].forEach(([x, y]) => { const m = new T.Mesh(h, K.mat(0xf4f4f4, {rough: .3, coat: .7})); m.position.set(x * 1.45, y * 1.1, 0); g.add(m); }); g.traverse(m => { if (m.material) { m.material.depthTest = false; m.renderOrder = 18; } }); grp.add(g); return g; };
  const along = (pts, u) => { u = clamp(u); const n = pts.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)); return pts[i].clone().lerp(pts[i + 1], f - i); };
  const P3 = a => V(a[0], a[1], a[2]);
  const ctx = {K, T, V, R, grp, ion, stick, water, along, win, ease, clamp, P3, label: K.label, get info() { return info; }, get xr() { return xr; },
    site: k => P3(info.ions[k][0]), sites: k => info.ions[k].map(P3), lig: k => info.ligands[k], ligC: k => { const L = info.ligands[k]; return L.reduce((s, a) => s.add(P3(a)), V()).multiplyScalar(1 / L.length); },
    anchor: (name, pi = 0) => { const a = info.parts[pi].anchors[name]; if (!a) return V(0, -999, 0); const g = parts[pi]?.g; if (!g) return P3(a); g.updateMatrixWorld(); return g.localToWorld(P3(a)); },
    part: i => parts[i]?.g, hide: V(0, -9999, 0)};
  // ---------- environment ions (drifting in the water on each side)
  const envs = (cfg.env || []).map(e => { const im = new T.InstancedMesh(new T.SphereGeometry(e.r, 12, 8), new T.MeshStandardMaterial({color: e.col, emissive: e.col, emissiveIntensity: .35, roughness: .4}), e.n); grp.add(im);
    const P = [...Array(e.n)].map(() => { const a = K.rnd() * Math.PI * 2, r = 55 + K.rnd() * 190; return [Math.cos(a) * r, e.y[0] + K.rnd() * (e.y[1] - e.y[0]), Math.sin(a) * r, K.rnd() * 6]; }); return {im, P}; });
  // ---------- lipid bilayer (POPC-like lipids with cholesterol) around the protein's real footprint, cut open toward the camera
  const lip = {};
  function bilayer(foot, cell) {
    const seg = 10, fset = {out: new Set(foot.out.map(([x, z]) => x + ',' + z)), in: new Set(foot.in.map(([x, z]) => x + ',' + z))};
    const blocked = (side, x, z) => { const cx = Math.round(x / cell), cz = Math.round(z / cell); for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) if (fset[side].has((cx + i) + ',' + (cz + k))) return true; return false; };
    const pts = [], a = 8.4, Rr = cfg.lipidR ?? 125;
    const B = cfg.lipidBox, gi = B ? [Math.floor(B.x[0] / a), Math.ceil(B.x[1] / a)] : [-20, 20], gj = B ? [Math.floor(B.z[0] / (a * .866)), Math.ceil(B.z[1] / (a * .866))] : [-20, 20];   // lipidBox {x: [a, b], z: [a, b]}: a rectangular patch (several proteins side by side) instead of a disc
    for (const side of ['out', 'in']) for (let j = gj[0]; j <= gj[1]; j++) for (let i = gi[0]; i <= gi[1]; i++) {
      const x = (i + (Math.abs(j) % 2) * .5) * a + (K.rnd() - .5) * 1.6, z = j * a * .866 + (K.rnd() - .5) * 1.6; if ((B ? false : x * x + z * z > Rr * Rr) || blocked(side, x, z)) continue;
      pts.push({x, z, side, chol: K.rnd() < .2, rot: K.rnd() * 6.28, ph: K.rnd() * 6.28}); }
    const L = pts.filter(p => !p.chol), C = pts.filter(p => p.chol);
    const tail = (x0, z0, kink) => { const p = []; for (let k = 0; k <= 7; k++) { const y = 16.5 - k * 2.2; p.push(V(x0 + (kink && k > 3 ? (k - 3) * .9 : 0), y, z0 + Math.sin(k * 1.3) * .25)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 14, 1.4, seg - 3, false); };
    const tg = mergeGeo(T, [tail(-1.2, 0, false), tail(1.2, .3, true)]);
    const mk = (geo, col, n, o = {}) => { const m = new T.InstancedMesh(geo, K.mat(col, {rough: o.rough ?? .55, sheen: .3, coat: .15}), Math.max(1, n)); m.count = n; grp.add(m); return m; };
    lip.N = mk(new T.SphereGeometry(2.5, seg, seg - 3), 0x7a90ff, L.length); lip.P = mk(new T.SphereGeometry(2.6, seg, seg - 3), 0xffa64a, L.length); lip.G = mk(new T.SphereGeometry(2.1, seg, seg - 3), 0xf4e8cc, L.length); lip.T = mk(tg, 0xf0dc9a, L.length, {rough: .7});
    lip.CO = mk(new T.SphereGeometry(1.4, seg, seg - 3), 0xff6a5a, C.length); const cb = new T.CapsuleGeometry(1.9, 10, 4, seg); cb.scale(1, 1, .55); lip.CB = mk(cb, 0xf4ecd0, C.length);
    lip.L = L; lip.C = C; placeLipids(0);
  }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = V(1, 1, 1), tmp = V(), zero = V(0, 0, 0), cdir = V();
  function placeLipids(t) {
    if (!lip.L) return;
    cdir.set(R.camera.position.x - R.controls.target.x, 0, R.camera.position.z - R.controls.target.z).normalize(); const cut = p => p.x * cdir.x + p.z * cdir.z > (cfg.cut ?? 4);
    lip.L.forEach((p, i) => { if (cut(p)) { m4.compose(V(0, -999, 0), q.identity(), zero); ['N', 'P', 'G', 'T'].forEach(k => lip[k].setMatrixAt(i, m4)); return; } const s = p.side === 'out' ? 1 : -1, bob = Math.sin(t * 1.3 + p.ph) * .5, dx = Math.sin(t * .7 + p.ph) * .5, dz = Math.cos(t * .6 + p.ph * 1.7) * .5;
      e.set(s > 0 ? Math.sin(t + p.ph) * .06 : Math.PI + Math.sin(t + p.ph) * .06, p.rot + Math.sin(t * .5 + p.ph) * .3, Math.cos(t * .9 + p.ph) * .06); q.setFromEuler(e);
      const at = y => tmp.set(0, y, 0).applyQuaternion(q).add(V(p.x + dx, bob, p.z + dz));
      m4.compose(at(24.2).clone(), q, one); lip.N.setMatrixAt(i, m4); m4.compose(at(20.4).clone(), q, one); lip.P.setMatrixAt(i, m4); m4.compose(at(17.2).clone(), q, one); lip.G.setMatrixAt(i, m4);
      m4.compose(V(p.x + dx, bob, p.z + dz), q, one); lip.T.setMatrixAt(i, m4); });
    lip.C.forEach((p, i) => { if (cut(p)) { m4.compose(V(0, -999, 0), q.identity(), zero); lip.CO.setMatrixAt(i, m4); lip.CB.setMatrixAt(i, m4); return; } const s = p.side === 'out' ? 1 : -1, bob = Math.sin(t * 1.3 + p.ph) * .5; e.set(s > 0 ? 0 : Math.PI, p.rot, 0); q.setFromEuler(e);
      m4.compose(V(p.x, s * 19.5 + bob, p.z), q, one); lip.CO.setMatrixAt(i, m4); m4.compose(V(p.x, s * 10 + bob, p.z), q, one); lip.CB.setMatrixAt(i, m4); });
    ['N', 'P', 'G', 'T', 'CO', 'CB'].forEach(k => lip[k].instanceMatrix.needsUpdate = true);
  }
  // ---------- see-through view: backbone ribbons (helices thick) and key amino acids
  function ribbons(p, pg) {
    const C = new T.Color(), rainbow = cfg.rainbow || [], hcount = {};
    for (const sg of p.traces) {
      const n = sg.a.length, segs = n * 3, rad = 8, cu = new T.CatmullRomCurve3(sg.a.map(P3)), g = new T.TubeGeometry(cu, segs, 1, rad, false), Pa = g.attributes.position, cols = new Float32Array(Pa.count * 3);
      const base = new T.Color(p.chains[sg.ch]?.[1] ?? 0xcccccc).offsetHSL(0, .05, .08);
      // number the helices of the chains that get rainbow colors (in order along the chain)
      const hid = []; let k = hcount[sg.ch] ?? 0, inH = false; for (let r = 0; r < n; r++) { const h = sg.h[r] === '1'; if (h && !inH) k++; inH = h; hid.push(h ? k - 1 : -1); } hcount[sg.ch] = k;
      for (let i = 0; i <= segs; i++) { const u = i / segs, ri = Math.round(u * (n - 1)), h = hid[ri] >= 0, r = h ? 2.1 : .95, c = cu.getPointAt(u);
        if (h && rainbow.includes(sg.ch)) C.setHex(HCOL[hid[ri] % HCOL.length]); else C.copy(base).offsetHSL(0, 0, h ? 0 : -.08);
        for (let k2 = 0; k2 <= rad; k2++) { const vi = i * (rad + 1) + k2; Pa.setXYZ(vi, c.x + (Pa.getX(vi) - c.x) * r, c.y + (Pa.getY(vi) - c.y) * r, c.z + (Pa.getZ(vi) - c.z) * r); cols[vi * 3] = C.r; cols[vi * 3 + 1] = C.g; cols[vi * 3 + 2] = C.b; } }
      g.setAttribute('color', new T.BufferAttribute(cols, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshPhysicalMaterial({vertexColors: true, roughness: .35, clearcoat: .6, sheen: .3, envMapIntensity: .8})); m.visible = false; pg.add(m); rib.push(m);
    }
  }
  function keyRes(p, pg) {
    const keyG = new T.Group(); pg.add(keyG); keyGs.push(keyG); const sg = new T.SphereGeometry(.85, 14, 10), labs = cfg.keyres || {};
    for (const [k, atoms] of Object.entries(p.keyres || {})) { if (!atoms.length) continue; const g = new T.Group();
      atoms.forEach(a => { const c = CPK[a[3]] ?? 0xcccccc, m = new T.Mesh(sg, new T.MeshStandardMaterial({color: c, emissive: c, emissiveIntensity: .35, roughness: .35})); m.position.set(a[0], a[1], a[2]); g.add(m); });
      // bonds inside the residue
      for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) { const A = P3(atoms[i]), B = P3(atoms[j]), d = A.distanceTo(B); if (d < 1.9) { const c = new T.Mesh(new T.CylinderGeometry(.25, .25, d, 6), new T.MeshStandardMaterial({color: 0xd8dde6, roughness: .4})); c.position.copy(A).lerp(B, .5); c.lookAt(B); c.rotateX(Math.PI / 2); g.add(c); } }
      const c = atoms.reduce((s, a) => s.add(P3(a)), V()).multiplyScalar(1 / atoms.length); keyG.add(g);
      const L = labs[k] ?? (cfg.autoKeyLabels ? {t: k, s: cfg.autoKeyLabels} : null); if (L && (L.t || L.s)) K.label(L.t || k, () => { pg.updateMatrixWorld(); return pg.localToWorld(c.clone().add(V(0, 2.2, 0))); }, {when: s => xr && (!L.s || L.s.includes(s))}); }
    keyG.visible = false;
  }
  // ---------- ⚛ every heavy atom as a sphere (instanced), carbons tinted by chain or domain
  const VDW = [1.7, 1.55, 1.52, 1.8, 1.7], ECOL = [null, 0x3a5cff, 0xff3a2a, 0xffd23a, 0xff9a2a];
  function atomsOf(p, pg, buf) {
    if (!p.na) return; let o = p.aoff; const n = p.na, A = new Int16Array(buf.slice(o, o + n * 6)); o += n * 6; const el = new Uint8Array(buf.slice(o, o + n)); o += n; const dm = new Uint8Array(buf.slice(o, o + n));
    const domCol = p.doms.map(d => { const ch = Object.values(p.chains).find(c => c[0] === d); const dd = (p.domains || []).find(x => x[0] === d); return new T.Color(dd ? dd[4] : ch ? ch[1] : 0xb0b8c4); });
    const geo = new T.SphereGeometry(1, 12, 9), im = new T.InstancedMesh(geo, new T.MeshPhysicalMaterial({roughness: .45, clearcoat: .35, sheen: .3, envMapIntensity: .7}), n), C = new T.Color();
    for (let i = 0; i < n; i++) { const r = VDW[el[i]] * .92; m4.compose(V(A[i * 3] / p.q, A[i * 3 + 1] / p.q, A[i * 3 + 2] / p.q), q.identity(), V(r, r, r)); im.setMatrixAt(i, m4);
      if (el[i] === 0) C.copy(domCol[dm[i]] || domCol[0]).offsetHSL(0, -.05, .04 + ((i * 7919) % 13) / 13 * .05); else C.setHex(ECOL[el[i]]).lerp(domCol[dm[i]] || domCol[0], .12); im.setColorAt(i, C); }
    im.visible = false; pg.add(im); atomMs.push(im);
  }
  // ---------- side chains of every amino acid lining a pocket or ion site (see-inside and atoms views)
  function pocket(p, pg) {
    if (!p.pocket?.length) return; const g = new T.Group(), sg = new T.SphereGeometry(.5, 10, 8), cg = new T.CylinderGeometry(.18, .18, 1, 6), byRes = {};
    p.pocket.forEach(a => (byRes[a[4]] ??= []).push(a));
    for (const atoms of Object.values(byRes)) { const P = atoms.map(P3);
      atoms.forEach((a, i) => { const c = a[3] === 'C' ? 0xc8d0dc : CPK[a[3]] ?? 0xcccccc, m = new T.Mesh(sg, new T.MeshStandardMaterial({color: c, roughness: .4})); m.position.copy(P[i]); g.add(m); });
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = P[i].distanceTo(P[j]); if (d < 1.9) { const m = new T.Mesh(cg, new T.MeshStandardMaterial({color: 0xaab4c4, roughness: .45})); m.position.copy(P[i]).lerp(P[j], .5); m.scale.y = d; m.lookAt(P[j]); m.rotateX(Math.PI / 2); g.add(m); } } }
    g.visible = false; pg.add(g); pockets.push(g);
  }
  // ---------- load
  (async () => { try {
    const v = cfg.v || 1, [buf, js] = await Promise.all([fetch(K.url(`../mol/${cfg.file}.bin?v=${v}`)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), fetch(K.url(`../mol/${cfg.file}.json?v=${v}`)).then(r => r.json())]);
    info = js;
    js.parts.forEach((p, pi) => { let o = p.off; const nv = p.nv, nt = p.nt;
      const vq = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6; const col = new Uint8Array(buf.slice(o, o + nv * 4)); o += nv * 4; const dom = new Uint8Array(buf.slice(o, o + nv)); o += nv; o += nv; const idx = new Uint32Array(buf.slice(o, o + nt * 12));
      const pos = new Float32Array(nv * 3), colA = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) pos[i] = vq[i] / p.q;
      for (let i = 0; i < nv; i++) { const ao = col[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) colA[i * 3 + k] = Math.pow(col[i * 4 + k] / 255, 2.2) * ao; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(colA.slice(), 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
      const mat = new T.MeshPhysicalMaterial({vertexColors: true, roughness: .58, metalness: 0, sheen: .5, sheenRoughness: .45, sheenColor: new T.Color(0xcfe0ff), clearcoat: .18, clearcoatRoughness: .5, envMapIntensity: .6});
      const pg = new T.Group(); grp.add(pg); const mesh = new T.Mesh(g, mat); pg.add(mesh); parts.push({g: pg, mesh, colA, dom, doms: p.doms}); ribbons(p, pg); keyRes(p, pg); atomsOf(p, pg, buf); pocket(p, pg); });
    if (js.membrane !== false && cfg.membrane !== false) bilayer(js.foot, js.cell);
    state = cfg.setup ? cfg.setup(ctx) : {}; if (cfg.cell) stage = cellStage(ctx, cfg.cell); st.ok = true;
  } catch (err) { st.err = 'Could not load the structure (' + err.message + ').'; console.warn('mol3d ' + cfg.id, err); } })();
  // ---------- labels (static ones from the config)
  for (const L of cfg.labels || []) K.label(L.t, () => { if (!info || !state) return V(0, -999, 0); const p = L.at ? (typeof L.at === 'function' ? L.at(ctx, state) : V(...L.at)) : ctx.anchor(L.a, L.p || 0); return p ? p.clone().add(V(0, 0, 3)) : V(0, -999, 0); }, {when: s => !(L.xr === false && xr) && (!L.s || L.s.includes(s))});
  const phaseOf = (step, u) => (cfg.steps[step].ph || []).find(p => u >= p[0] && u < p[1]);
  return {
    loading: () => st.err || (st.ok ? '' : 'Loading the real structure…'),
    focus: () => R.controls.target,
    buttons: [{t: '⚛ Atoms', hide: () => !!cfg.steps[ls]?.zoom, title: 'Show every atom of the protein (carbon in the chain color, nitrogen blue, oxygen red, sulfur yellow)', get: () => at, set: v => { atUser = v; if (v) xrUser = false; }},
      {t: '🔬 See inside', title: 'Ghost the surface and show the protein chain, its helices and the key amino acids', get: () => xr, set: v => { xrUser = v; if (v) atUser = false; }}],
    hud: (el, step) => { if (cfg.hud && st.ok) cfg.hud(el, {step, u: U}); },   // optional overlay drawn by the scene (a trace, a gauge)
    caption: step => { if (!st.ok) return ''; const s = cfg.steps[step]; if (s.cap) return typeof s.cap === 'function' ? s.cap(xr) : s.cap; const p = phaseOf(step, U); return p ? p[2] : ''; },
    cycle: step => { const c = cfg.steps[step].cyc; return !st.ok || !c ? '' : c.map(([n, a, b]) => `<span class="${U >= a && U < b ? 'on' : ''}">${n}</span>`).join('→'); },
    update(t, step, lt) {
      if (step !== ls) { ls = step; lt0 = t; xrUser = null; atUser = null; const s = cfg.steps[step]; R.controls.autoRotate = !!s.spin; R.controls.autoRotateSpeed = .35; }
      for (const {im, P} of envs) { P.forEach(([x, y, z, ph], i) => { m4.makeTranslation(x + Math.sin(t * .4 + ph) * 3, y + Math.sin(t * .5 + ph * 2) * 2, z + Math.cos(t * .35 + ph) * 3); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; }
      if (!st.ok) return;
      const zs = cfg.steps[step]; grp.visible = !zs.zoom; if (stage) { stage.show(zs.zoom || null, zs.drug); stage.update(t); }
      if (R.ao) R.ao.enabled = !zs.zoom && !xr;
      if (Math.floor(t * 30) % 2 === 0) placeLipids(t);
      const s = cfg.steps[step], tt = t - lt0, loop = s.loop ?? 16; U = s.loop === 0 ? 0 : (tt % loop) / loop;
      const want = xrUser ?? !!s.xr;
      if (want !== xr) { xr = want; parts.forEach(({mesh}) => { mesh.material.transparent = xr; mesh.material.opacity = xr ? .14 : 1; mesh.material.depthWrite = !xr; mesh.material.needsUpdate = true; }); rib.forEach(m => m.visible = xr); keyGs.forEach(k => k.visible = xr); if (R.ao) R.ao.enabled = !xr; }
      const wantA = atUser ?? (!!s.atoms && !xr);
      if (wantA !== at) { at = wantA; atomMs.forEach(m => m.visible = at); parts.forEach(({mesh}) => mesh.visible = !at); }
      pockets.forEach(m => m.visible = xr || at);
      // highlight: the acting domain stays bright, the rest dims
      const ph = phaseOf(step, U), hl = xr ? null : (ph?.[3] ?? s.hl ?? null);
      if (hl !== lastHL) { lastHL = hl; parts.forEach(({mesh, colA, dom, doms}) => { const C = mesh.geometry.attributes.color, hs = hl ? doms.map((d, i) => (Array.isArray(hl) ? hl : [hl]).some(h => d.trim() === h) ? i : -1).filter(i => i >= 0) : [];
        for (let i = 0; i < dom.length; i++) { const f = !hl ? 1 : hs.includes(dom[i]) ? 1.3 : .55; for (let k = 0; k < 3; k++) C.array[i * 3 + k] = Math.min(1, colA[i * 3 + k] * f); } C.needsUpdate = true; }); }
      cfg.tick?.(ctx, state, {t, tt, u: U, step, lt});
    }};
}

function mergeGeo(T, list) {
  const pos = [], nor = [], idx = []; let off = 0;
  for (const g of list) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) idx.push(i + off); off += p.count; }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m;
}
