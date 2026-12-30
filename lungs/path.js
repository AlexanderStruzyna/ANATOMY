// Disease and device visuals. A visual state (VS) holds targets; every frame the shader uniforms ease toward them,
// so collapse, re-expansion, fluid draining, clots dissolving and tubes moving are all animated.
import {smooth} from '../lump.js?v=1';
import {THREE, U, S, addPart} from './core.js?v=797';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const LOBES = ['Right upper lobe', 'Right middle lobe', 'Right lower lobe', 'Left upper lobe', 'Left lower lobe'];
export const LOBE_IDS = ['FMA7333', 'FMA7383', 'FMA7337', 'FMA7370', 'FMA7371'];
export function blankVS() {
  return {lob:[0, 0, 0, 0, 0], col:[0, 0], shift:0, hyp:0, ten:[0, 0], flu:[0, 0], fluT:[0, 0], cons:[0, 0, 0, 0, 0], les:[],
    ards:0, edema:0, fib:0, emph:0, ggo:0, soot:0.35, muc:[0, 0, 0, 0, 0, 0, 0, 0], spasm:0, pah:0, acc:0, abd:0, flail:null, dia:[1, 1], diaUp:[0, 0], diaW:[0, 0], belly:0, big:1, rim:0, keep:null,     // big: the movement of breathing shown larger than life; rim 1: the rim of the diaphragm stays where it is; keep: values that hold while a view is open
   
    clots:[], dev:{ett:null, trach:false, ctube:[0, 0], needle:[0, 0], cvc:null, ngt:false, bronch:false}, posture:'supine'};
}
export const VS = blankVS();        // targets
const CUR = blankVS();              // animated current values
export function setVS(o) { Object.assign(VS, blankVS(), JSON.parse(JSON.stringify(o || {}))); VS.dev = Object.assign(blankVS().dev, (o && o.dev) || {}); }
export function snapVS() { Object.assign(CUR, JSON.parse(JSON.stringify(VS))); }
export const GRAV = {upright:[0, 1, 0], supine:[0, 0, 1], prone:[0, 0, -1], 'left-down':[1, 0, 0], 'right-down':[-1, 0, 0], semi:[0, 0.7, 0.7]};
export const POSNAME = {upright:'Sitting up', supine:'Lying flat (supine)', prone:'Prone (face down)', 'left-down':'Left side down', 'right-down':'Right side down', semi:'Head of bed 45°'};

// ---------------------------------------------------------------- landmarks measured from the meshes
const L = {};
function verts(id) { const m = S.byId[id]; return m ? m.geometry.attributes.position : null; }
function centreline(id, axis, from, to, n, filter) {
  const p = verts(id); const out = [];
  for (let k = 0; k <= n; k++) {
    const y = from + (to - from) * k / n, c = new THREE.Vector3(); let cnt = 0;
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; if (Math.abs(v[axis] - y) < 0.6 && (!filter || filter(v))) { c.x += v[0]; c.y += v[1]; c.z += v[2]; cnt++; } }
    if (cnt) out.push(c.multiplyScalar(1 / cnt));
  }
  return out;
}
function codeMean(id, code) {
  const m = S.byId[id], p = m.geometry.attributes.position, a = m.geometry.attributes.aw, c = new THREE.Vector3(); let n = 0;
  for (let i = 0; i < p.count; i++) if (Math.round(a.getX(i) * 255) === code) { c.x += p.getX(i); c.y += p.getY(i); c.z += p.getZ(i); n++; }
  return n ? c.multiplyScalar(1 / n) : null;
}
export function measureLandmarks() {
  const lm = S.lmk, V = a => new THREE.Vector3(...a);
  L.carina = V(lm.carina); L.trTop = V(lm.trTop);
  L.trach = centreline('FMA7394', 1, lm.trTop[1] - 0.3, lm.carina[1] + 0.6, 10);
  L.mainR = codeMean('FMA7409', 5); L.mainL = codeMean('FMA7409', 6);
  L.paR = codeMean('FMA66326', 5); L.paL = codeMean('FMA66326', 6);
  L.eso = centreline('FMA7131', 1, 16, -10, 14);
  L.rij = centreline('FMA4754', 1, 22, 13.5, 6); L.svc = centreline('FMA4720', 1, 12.5, 4, 5);
  L.lobeC = [0, 1, 2, 3, 4].map(k => V(lm['cen' + k])); L.hil = [0, 1, 2, 3, 4].map(k => V(lm['hil' + k]));
  L.ics2 = [V(lm.ics2R), V(lm.ics2L)]; L.ics5 = [V(lm.ics5R), V(lm.ics5L)];
  // adult needle decompression site: 4th space just in front of the mid-axillary line, over the top of the 5th rib (read off the rib meshes)
  L.ndl = [new THREE.Vector3(-11.6, -0.5, 3.4), new THREE.Vector3(11.3, -0.5, 3.4)]; L.apex = [V(lm.apexR), V(lm.apexL)]; L.hilum = [V(lm.hilumR), V(lm.hilumL)];
  // nearest point on each lobe surface (for lesions that should show on the pleura)
  L.lobeV = LOBE_IDS.map(id => verts(id));
  buildFluidTables();
  return L;
}
export {L as LM};
// surface point of a lobe in a given direction from its centre (for placing lesions where they can be seen)
export function lobePoint(k, dir, inset = 0.8) {
  const p = L.lobeV[k], c = L.lobeC[k], d = new THREE.Vector3(...dir).normalize(); let best = -1e9, bi = 0;
  for (let i = 0; i < p.count; i += 3) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).sub(c); const s = v.dot(d) / (v.length() + 1e-3) * 4 + v.dot(d) * 0.2; if (s > best) { best = s; bi = i; } }
  const v = new THREE.Vector3(p.getX(bi), p.getY(bi), p.getZ(bi)); return v.addScaledVector(v.clone().sub(c).normalize(), -inset).toArray();
}

// ---------------------------------------------------------------- pleural fluid: level from volume (mL) by clipping the cavity mesh
const FT = {};
function volBelow(pos, idx, g, h) {                     // volume of the cavity below the plane g.p = h (plain numbers: this runs 300 times per opening)
  const gx = g.x, gy = g.y, gz = g.z, ox = gx * h, oy = gy * h, oz = gz * h;
  const A = pos.array, plain = !!A && pos.itemSize === 3 && !pos.isInterleavedBufferAttribute && !pos.normalized;
  const P = new Float64Array(9), d = new Float64Array(3), Q = new Float64Array(18); let vol = 0;
  for (let t = 0, n = idx.count; t < n; t += 3) {
    for (let k = 0; k < 3; k++) { const i = idx.getX(t + k), o = k * 3;
      if (plain) { P[o] = A[i * 3]; P[o + 1] = A[i * 3 + 1]; P[o + 2] = A[i * 3 + 2]; } else { P[o] = pos.getX(i); P[o + 1] = pos.getY(i); P[o + 2] = pos.getZ(i); }
      d[k] = P[o] * gx + P[o + 1] * gy + P[o + 2] * gz - h; }
    if (d[0] > 0 && d[1] > 0 && d[2] > 0) continue;       // wholly above the level
    let m = 0;                                            // the part of the triangle at or below the level
    for (let k = 0; k < 3; k++) { const j = (k + 1) % 3, da = d[k], db = d[j], a = k * 3, b = j * 3;
      if (da <= 0) { Q[m * 3] = P[a]; Q[m * 3 + 1] = P[a + 1]; Q[m * 3 + 2] = P[a + 2]; m++; }
      if ((da < 0) !== (db < 0)) { const s = da / (da - db); Q[m * 3] = P[a] + (P[b] - P[a]) * s; Q[m * 3 + 1] = P[a + 1] + (P[b + 1] - P[a + 1]) * s; Q[m * 3 + 2] = P[a + 2] + (P[b + 2] - P[a + 2]) * s; m++; } }
    const ax = Q[0] - ox, ay = Q[1] - oy, az = Q[2] - oz;
    for (let k = 1; k + 1 < m; k++) { const b = k * 3, bx = Q[b] - ox, by = Q[b + 1] - oy, bz = Q[b + 2] - oz, cx = Q[b + 3] - ox, cy = Q[b + 4] - oy, cz = Q[b + 5] - oz;
      vol += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6; }
  }
  return Math.abs(vol);
}
const FSRC = [null, null];
function buildFluidTables() {                             // only keeps the two cavity shapes; each table is worked out when it is first asked for
  for (const [side, id] of [[0, 'PLR'], [1, 'PLL']]) {
    const m = S.byId[id]; if (!m) continue;
    FSRC[side] = {pos:m.geometry.attributes.position.clone(), idx:m.geometry.index.clone()};
  }
}
function fluidTable(side, k) {
  const key = side + k; if (key in FT) return FT[key];
  const src = FSRC[side], g = GRAV[k]; if (!src || !g) return undefined;
  const pos = src.pos, idx = src.idx, gv = new THREE.Vector3(...g).normalize(); let lo = 1e9, hi = -1e9;
  for (let i = 0; i < pos.count; i++) { const h = pos.getX(i) * gv.x + pos.getY(i) * gv.y + pos.getZ(i) * gv.z; lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const tab = []; for (let j = 0; j <= 24; j++) { const h = lo + (hi - lo) * j / 24; tab.push([h, volBelow(pos, idx, gv, h)]); }
  return (FT[key] = tab);
}
export function levelFor(side, ml, posture) {
  if (ml <= 5) return -99;
  const tab = fluidTable(side, posture); if (!tab) return -99;
  for (let j = 1; j < tab.length; j++) if (tab[j][1] >= ml) { const [h0, v0] = tab[j - 1], [h1, v1] = tab[j]; return h0 + (h1 - h0) * (ml - v0) / Math.max(1, v1 - v0); }
  return tab[tab.length - 1][0];
}
export const cavityML = side => { const t = fluidTable(side, 'upright'); return t ? t[t.length - 1][1] : 0; };

// ---------------------------------------------------------------- devices (drawn): tubes, drains, needle, lines, clots
const DEV = {};
const plastic = (c, op = 0.75) => new THREE.MeshPhysicalMaterial({color:c, roughness:0.25, transmission:0, transparent:true, opacity:op, clearcoat:1, side:THREE.DoubleSide});
function tube(name, pts, r, mat, closed) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => p.clone ? p.clone() : new THREE.Vector3(...p)), false, 'centripetal');
  const g = new THREE.TubeGeometry(curve, Math.max(20, pts.length * 12), r, 14, closed);
  const aw = new Uint8Array(g.attributes.position.count * 4); for (let i = 3; i < aw.length; i += 4) aw[i] = 255; g.setAttribute('aw', new THREE.BufferAttribute(aw, 4, true));
  const m = new THREE.Mesh(g, mat); m.userData = {id:'DEV-' + name, name, cat:'dev'}; m.renderOrder = 6; m.userData.curve = curve;
  return m;
}
function group(name) { const g = new THREE.Group(); g.userData = {id:'DEVG-' + name, name, cat:'dev'}; S.meshes.length && S.meshes[0].parent.add(g); g.visible = false; DEV[name] = g; return g; }
function ettPath(pos) {
  const t = L.trach; const top = [new THREE.Vector3(0.4, 32, 9), new THREE.Vector3(0.3, 27, 6.5), new THREE.Vector3(0.2, 22.5, 3.2), new THREE.Vector3(L.trTop.x, L.trTop.y + 2.2, L.trTop.z + 1.2)];
  const inT = t.filter(p => p.y > L.carina.y + 3.2);
  if (pos === 'R') return [...top, ...t.filter(p => p.y > L.carina.y + 0.8), L.carina.clone().lerp(L.mainR, 0.5), L.mainR.clone().lerp(L.carina, -0.15)];
  if (pos === 'high') return [...top, ...t.filter(p => p.y > L.trTop.y - 1.6)];
  if (pos === 'out') return [...top.slice(0, 2), new THREE.Vector3(0.2, 24.3, 5)];   // slipped up into the throat: the tip lies above the vocal cords
  if (pos === 'eso') return [...top, ...L.eso.filter(p => p.y < L.trTop.y + 1 && p.y > 6)];
  return [...top, ...inT];
}
export function buildDevices() {
  const blueLine = new THREE.MeshStandardMaterial({color:0x2a6dd8, roughness:0.4});
  // endotracheal tube with cuff, one per position
  for (const pos of ['trach', 'R', 'high', 'eso', 'out']) {
    const g = group('ett-' + pos), pts = ettPath(pos);
    const t = tube('Endotracheal tube', pts, 0.52, plastic(0xe8f2f5, 0.55)); g.add(t);
    const c = t.userData.curve, end = c.getPoint(1), at = Math.max(0.4, 1 - 3.3 / c.getLength());   // the middle of the cuff lies about 3.3 cm above the tip, as in a real tube
    const cuff = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), plastic(0xd8eef8, 0.45)); cuff.scale.set(0.95, 1.5, 0.95); cuff.position.copy(c.getPointAt(at));
    cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangentAt(at)); cuff.userData = {name:'ETT cuff', cat:'dev'}; g.add(cuff);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({color:0x222222})); tip.position.copy(end); g.add(tip);
    g.userData.tip = end;
  }
  // tracheostomy tube: curved from the front of the neck into the trachea
  { const g = group('trach'); const a = L.trTop; const pts = [[a.x, a.y - 1.5, a.z + 6.5], [a.x, a.y - 2.2, a.z + 3.2], [a.x, a.y - 3.6, a.z + 0.5], [a.x, a.y - 7.5, a.z - 0.2]];
    g.add(tube('Tracheostomy tube', pts.map(p => new THREE.Vector3(...p)), 0.55, plastic(0xf2f2ee, 0.7)));
    const fl = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 0.3), plastic(0x6aa7e0, 0.9)); fl.position.set(a.x, a.y - 1.5, a.z + 6.6); fl.userData = {name:'Trach flange', cat:'dev'}; g.add(fl); }
  // chest drains (one per side), aimed up and back toward the apex
  for (const s of [0, 1]) {
    const g = group('ctube' + s), e = L.ics5[s], sg = s ? 1 : -1;
    const out = e.clone().add(new THREE.Vector3(sg * 7, -3, 2)), inn = e.clone().add(new THREE.Vector3(-sg * 1.5, 0.5, -0.5));
    const ap = L.apex[s].clone().add(new THREE.Vector3(sg * 1.5, -3.5, -2.5));
    const t = tube('Chest drain (' + (s ? 'left' : 'right') + ')', [out, e.clone().add(new THREE.Vector3(sg * 1.5, -0.3, 0.4)), inn, e.clone().lerp(ap, 0.45).add(new THREE.Vector3(-sg * 1.5, 0, -1)), ap], 0.42, plastic(0xf3f7f7, 0.6));
    g.add(t); g.userData.tip = ap;
    // fluid column in the drain
    const f = tube('Drain contents', [out, e.clone().add(new THREE.Vector3(sg * 1.5, -0.3, 0.4))], 0.28, new THREE.MeshPhysicalMaterial({color:0xb02020, roughness:0.2, transparent:true, opacity:0.9}));
    f.userData.fluid = true; g.add(f); g.userData.fluid = f;
  }
  // needle decompression catheters: from the side, straight through the 4th space into the air around the lung
  for (const s of [0, 1]) {
    const g = group('needle' + s), e = L.ndl[s], out = new THREE.Vector3(s ? 1 : -1, 0, 0.35).normalize(), at = d => e.clone().addScaledVector(out, d);
    g.add(tube('Needle decompression catheter', [at(4.4), at(1), at(-2.2)], 0.12, new THREE.MeshStandardMaterial({color:0xcfd6dc, metalness:0.9, roughness:0.25})));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 1.4, 14), plastic(0x9a5bd6, 0.95)); hub.position.copy(at(5)); hub.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), out); g.add(hub); g.userData.tip = at(-2.2);
  }
  // right internal jugular central line, tip at the cavo-atrial junction
  { const g = group('cvc'); const pts = [new THREE.Vector3(L.rij[0].x - 1.2, L.rij[0].y + 1.5, L.rij[0].z + 3), ...L.rij, ...L.svc];
    g.add(tube('Central venous catheter', pts, 0.14, new THREE.MeshStandardMaterial({color:0xf5f5f5, roughness:0.5}))); }
  // nasogastric tube in the oesophagus, through the diaphragm into the stomach
  { const g = group('ngt'); const pts = [new THREE.Vector3(0.2, 30, 7), new THREE.Vector3(0.1, 24, 3), ...L.eso, new THREE.Vector3(L.eso[L.eso.length - 1].x + 2.5, -13, 1.5)];
    g.add(tube('Nasogastric tube', pts, 0.22, plastic(0xf0f4d0, 0.85))); }
  // pulmonary emboli: saddle, right and left main, and a lobar (RLL) clot
  const clotMat = new THREE.MeshPhysicalMaterial({color:0x4a0d12, roughness:0.55, clearcoat:0.4});
  AIRMAT = new THREE.MeshPhysicalMaterial({color:0xdff4ff, roughness:0.05, transmission:0.6, transparent:true, opacity:0.75, clearcoat:1});
  const mid = L.paR.clone().lerp(L.paL, 0.5).add(new THREE.Vector3(0, 0.5, 0.4));
  const spots = {saddle:[mid, 1.25, [3.2, 0.9, 0.9]], R:[L.paR.clone().lerp(mid, 0.35), 0.9, [2.2, 0.85, 0.85]], L:[L.paL.clone().lerp(mid, 0.35), 0.9, [2.0, 0.85, 0.85]],
    RLL:[L.hil[2].clone().add(new THREE.Vector3(-0.8, -1.4, 0.2)), 0.55, [1.6, 0.8, 0.8]]};
  // lobar clots sit a little way out from each lobe's hilum; showers are several small segmental clots
  for (const [k, i] of [['RUL', 0], ['RML', 1], ['LUL', 3], ['LLL', 4]]) spots[k] = [L.hil[i].clone().lerp(L.lobeC[i], 0.22), 0.5, [1.5, 0.8, 0.8]];
  spots.RV = [new THREE.Vector3(0.6, -3.2, 4.6), 0.7, [1.8, 1.0, 1.0]];
  for (const [k, [p, r, sc]] of Object.entries(spots)) {
    const g = group('clot-' + k); const geo = new THREE.IcosahedronGeometry(r, 14); const ps = geo.attributes.position;
    for (let i = 0; i < ps.count; i++) { const v = new THREE.Vector3(ps.getX(i), ps.getY(i), ps.getZ(i)); v.multiplyScalar(1 + 0.18 * Math.sin(v.x * 5) * Math.cos(v.y * 4 + v.z * 3)); ps.setXYZ(i, v.x * sc[0] / 1.6, v.y * sc[1], v.z * sc[2]); }
    smooth(geo); const m = new THREE.Mesh(geo, clotMat); m.position.copy(p); m.userData = {name:'Pulmonary embolus (clot)', cat:'dev'}; g.add(m); g.userData.at = p;
  }
  for (const [k, sides] of [['sR', [0, 1, 2]], ['sL', [3, 4]]]) {
    const g = group('clot-' + k);
    for (const i of sides) for (let j = 0; j < 3; j++) { const q = L.hil[i].clone().lerp(L.lobeC[i], 0.45 + 0.2 * j).add(new THREE.Vector3(Math.sin(i * 3 + j) * 1.2, Math.cos(i + j * 2) * 1.2, Math.sin(j + i) * 0.8));
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28 + 0.06 * j, 2), clotMat); m.position.copy(q); m.scale.set(1.7, 0.8, 0.8); m.lookAt(L.hil[i]); m.userData = {name:'Segmental pulmonary emboli', cat:'dev'}; g.add(m); }
  }
  // bronchoscope (for mucus plug removal)
  { const g = group('bronch'); const pts = [...ettPath('trach').slice(0, -1), L.carina.clone().add(new THREE.Vector3(0, 0.6, 0)), L.carina.clone().lerp(L.mainL, 0.9)];
    g.add(tube('Bronchoscope', pts, 0.28, new THREE.MeshStandardMaterial({color:0x1d1f22, roughness:0.35, metalness:0.3})));
    const light = new THREE.PointLight(0xfff2cc, 6, 8); light.position.copy(pts[pts.length - 1]); g.add(light); g.userData.tip = pts[pts.length - 1]; }
}
export function devTip(name) { return DEV[name]?.userData.tip; }

// ---------------------------------------------------------------- per-frame update: ease toward targets and push to uniforms
const ease = (cur, tgt, k) => cur + (tgt - cur) * k;
export function updateVisuals(dt, lungs) {
  const k = 1 - Math.exp(-dt / 0.9), kf = 1 - Math.exp(-dt / 0.45);
  const hyp = lungs?.trap == null ? VS.hyp : VS.hyp * (0.25 + 0.95 * lungs.trap);   // trapped air blows the chest up, and it gets smaller again when the air leaves
  CUR.hyp = ease(CUR.hyp, hyp, k);
  for (const f of ['shift', 'ards', 'edema', 'fib', 'emph', 'ggo', 'soot', 'spasm', 'pah', 'acc', 'abd', 'belly', 'big', 'rim']) CUR[f] = ease(CUR[f], VS[f], f === 'acc' || f === 'abd' ? kf : k);
  for (const f of ['lob', 'col', 'ten', 'flu', 'cons', 'muc', 'dia', 'diaUp', 'diaW']) for (let i = 0; i < VS[f].length; i++) CUR[f][i] = ease(CUR[f][i] ?? 0, VS[f][i], k);
  CUR.posture = VS.posture; CUR.fluT = VS.fluT.slice(); CUR.clots = VS.clots;
  CUR.open = ease(CUR.open || 0, lungs?.open || 0, k); CUR.over = ease(CUR.over || 0, lungs?.over || 0, k); const shut = Math.max(0.1, Math.min(1.5, 1 - CUR.open * 1.3));   // PEEP opens closed lung from the front toward the back, or lets more of it close
  // uniforms
  for (let i = 0; i < 5; i++) { U.uLob.value[i] = Math.min(1, CUR.lob[i] * shut); U.uCons.value[i] = CUR.cons[i] > 0.003 ? Math.min(1, CUR.cons[i] * shut) : 0; }
  U.uCol.value.set(CUR.col[0], CUR.col[1]); U.uTen.value.set(CUR.ten[0], CUR.ten[1]);
  U.uShift.value = CUR.shift; U.uHyp.value = CUR.hyp; U.uPAH.value = CUR.pah; U.uSpasm.value = CUR.spasm; U.uAcc.value = CUR.acc; U.uAbd.value = CUR.abd;
  const z = v => v > 0.003 ? v : 0;                  // values only creep toward zero: below this nothing shows, and the shader can leave the pattern out
  U.uDiff.value.set(z(CUR.ards), z(CUR.edema), z(CUR.fib), z(CUR.emph)); U.uDiff2.value.set(z(CUR.ggo), CUR.soot, CUR.open * 0.5, z(CUR.over));
  for (let i = 0; i < 8; i++) U.uMuc.value[i] = CUR.muc[i];
  U.uDia.value.set(...CUR.dia, ...CUR.diaUp); U.uDiaW.value.set(...CUR.diaW); U.uBelly.value = CUR.belly; U.uRim.value = CUR.rim;
  const g = new THREE.Vector3(...(GRAV[CUR.posture] || GRAV.supine)).normalize(); U.uG.value.copy(g);
  for (const s of [0, 1]) { U.uFlu.value.setComponent(s, CUR.flu[s] > 8 ? levelFor(s, CUR.flu[s], CUR.posture) : -99); U.uFluT.value.setComponent(s, CUR.flu[s] > 8 ? CUR.fluT[s] || 1 : 0); }
  const anyF = [0, 1].map(s => CUR.flu[s] > 8 || CUR.col[s] > 0.03);
  if (S.byId.PLR) { S.byId.PLR.visible = anyF[0]; S.byId.PLL.visible = anyF[1]; }
  // lesions: ease each by id
  CUR.les = CUR.les || [];
  for (const l of VS.les) { let c = CUR.les.find(x => x.id === l.id); if (!c) { c = Object.assign({}, l, {k:0}); CUR.les.push(c); } c.k = ease(c.k, l.k, k * 0.7); c.p = l.p; c.r = ease(c.r ?? l.r, l.r, k); c.ty = l.ty; }
  for (const c of CUR.les) if (!VS.les.find(x => x.id === c.id)) c.k = ease(c.k, 0, k);
  CUR.les = CUR.les.filter(c => c.k > 0.01 || VS.les.find(x => x.id === c.id));
  for (let i = 0; i < 12; i++) { const c = CUR.les[i]; if (c) { U.uLes.value[i].set(c.p[0], c.p[1], c.p[2], c.r); U.uLesK.value[i].set(c.ty, c.k, 0, 0); } else U.uLesK.value[i].set(0, 0, 0, 0); }
  { const d = U.uDiff.value; U.uPath.value = d.x + d.y + d.z + d.w + U.uDiff2.value.x > 0 || CUR.les.length || CUR.lob.some(z) || CUR.cons.some(z) || CUR.col.some(z) || U.uFluT.value.x + U.uFluT.value.y > 0 ? 1 : 0; }
  // breathing from the physiology engine
  if (lungs) {
    const fr = (s) => 1 - 0.9 * Math.max(CUR.col[s], CUR.ten[s]);
    U.uBr.value.set(lungs.R * 1.6 * CUR.big * fr(0), lungs.L * 1.6 * CUR.big * fr(1)); U.uInsp.value = ease(U.uInsp.value, lungs.insp, kf);
    U.uParadox.value = VS.flail ? (lungs.R + lungs.L) * 0.8 : 0;
  }
  if (VS.flail) U.uFlail.value.set(...VS.flail, 1); else U.uFlail.value.set(0, 0, 0, 0);
  // devices
  const d = VS.dev;
  for (const pos of ['trach', 'R', 'high', 'eso', 'out']) if (DEV['ett-' + pos]) DEV['ett-' + pos].visible = d.ett === pos && S.layer.dev;
  if (DEV.trach) DEV.trach.visible = !!d.trach && S.layer.dev;
  for (const s of [0, 1]) { DEV['ctube' + s].visible = !!d.ctube[s] && S.layer.dev; DEV['needle' + s].visible = !!d.needle[s] && S.layer.dev;
    const f = DEV['ctube' + s].userData.fluid; f.material.color.set(VS.fluT[s] > 1.5 ? 0xa01818 : VS.fluT[s] > 2.5 ? 0xc8b040 : 0xe8d890); f.visible = (VS.fluT[s] || 0) > 0; }
  if (DEV.cvc) DEV.cvc.visible = !!d.cvc && S.layer.dev; if (DEV.ngt) DEV.ngt.visible = !!d.ngt && S.layer.dev; if (DEV.bronch) DEV.bronch.visible = !!d.bronch && S.layer.dev;
  for (const k of ['saddle', 'R', 'L', 'RLL', 'RUL', 'RML', 'LUL', 'LLL', 'sR', 'sL', 'RV']) { const g = DEV['clot-' + k]; if (!g) continue; const c = VS.clots.find(x => x.at === k); g.visible = !!c && S.layer.dev && (c.k > 0.02);
    if (c) { g.userData.k = ease(g.userData.k ?? c.k, c.k, k * 0.5); const sc = 0.35 + 0.65 * g.userData.k; g.children.forEach(m => { m.userData.s0 ||= m.scale.clone(); m.scale.copy(m.userData.s0).multiplyScalar(sc); }); } }
  if (DEV['clot-RV']) DEV['clot-RV'].children.forEach(m => { m.userData.m0 ||= m.material; m.material = VS.clotKind === 'air' ? AIRMAT : m.userData.m0; });
  return CUR;
}
let AIRMAT = null;
export const current = () => CUR;
export function devGroups() { return DEV; }
