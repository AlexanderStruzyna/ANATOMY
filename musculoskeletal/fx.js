// Injury dynamics engine: fractures, dislocations, ligament and tendon tears, swelling, markers, hardware and monitors.
// Every effect is driven by one progression value t (0 = uninjured, 1 = full injury) plus treatment toggles.
import {THREE, S, find, find1, landmark, applyLayers, redraw, get, principal, emit, on, boneShift} from './core.js?v=670';
import {STRUCT, lm, NV_ALIAS} from './struct.js?v=670';
import {profile, cutBone, cutFlat, callus, setSpots} from './bonecut.js?v=670';
import {dress, sling, bentArm} from './casts.js?v=670';
import {armPose} from './pose.js?v=670';
import {stump} from './stump.js?v=670';
import {implant, hipScrew, hipStem, hipPlane, cement} from './implants.js?v=670';
import {onlyInside} from './opening.js?v=670';
import {aid, aidLook, incision} from './aids.js?v=670';
import {repair, repairLook} from './repairs.js?v=670';

const V = (x=0, y=0, z=0) => new THREE.Vector3(x, y, z);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- skeleton chains ----------
const DIG = {thumb:1, 'index finger':2, 'middle finger':3, 'ring finger':4, 'little finger':5, 'big toe':1, 'second toe':2, 'third toe':3, 'fourth toe':4, 'little toe':5};
const ORD = {first:1, second:2, third:3, fourth:4, fifth:5};
export function chainOf(p) {
  if (p.c !== 'bone') return null;
  const b = p.base; let m;
  if (/toe$/.test(b) || /metatarsal|sesamoid bone of foot|cuneiform|cuboid|navicular bone of foot|talus|calcaneus/.test(b) || /^(hip bone|femur|patella|tibia|fibula)$/.test(b)) {
    let o = {'hip bone':0, femur:1, patella:2, tibia:2, fibula:2, talus:3, calcaneus:4}[b];
    if (o === undefined) o = /navicular|cuboid/.test(b) ? 4 : /cuneiform/.test(b) ? 5 : /metatarsal|sesamoid/.test(b) ? 6 : /^proximal/.test(b) ? 7 : /^middle/.test(b) ? 8 : 9;
    let dg = 0; if ((m = b.match(/of (big toe|second toe|third toe|fourth toe|little toe)$/))) dg = DIG[m[1]];
    if ((m = b.match(/^(first|second|third|fourth|fifth) metatarsal/))) dg = ORD[m[1]];
    if (/sesamoid/.test(b)) dg = 1;
    return {limb:'leg', o, dg};
  }
  if (/finger$|thumb$|metacarpal|^(scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)$/.test(b) || /^(clavicle|scapula|humerus|radius|ulna)$/.test(b)) {
    let o = {clavicle:0, scapula:0, humerus:1, radius:2, ulna:2}[b];
    if (o === undefined) o = /metacarpal/.test(b) ? 4 : /^proximal/.test(b) ? 5 : /^middle/.test(b) ? 6 : /^distal/.test(b) ? 7 : 3;
    let dg = 0; if ((m = b.match(/of (thumb|index finger|middle finger|ring finger|little finger)$/))) dg = DIG[m[1]];
    if ((m = b.match(/^(first|second|third|fourth|fifth) metacarpal/))) dg = ORD[m[1]];
    return {limb:'arm', o, dg};
  }
  if (/vertebra|sacrum|coccyx|atlas|axis/.test(b)) return {limb:'spine', o:0, dg:0};
  return {limb:'axial', o:0, dg:0};
}
function limbBones(limb, side) {
  return S.parts.filter(p => { const c = p.chain; return c && c.limb === limb && (p.side === side || limb === 'spine'); });
}

const SPINE = ['atlas','axis','third cervical vertebra','fourth cervical vertebra','fifth cervical vertebra','sixth cervical vertebra','seventh cervical vertebra',
  'first thoracic vertebra','second thoracic vertebra','third thoracic vertebra','fourth thoracic vertebra','fifth thoracic vertebra','sixth thoracic vertebra','seventh thoracic vertebra','eighth thoracic vertebra','ninth thoracic vertebra','tenth thoracic vertebra','eleventh thoracic vertebra','twelfth thoracic vertebra',
  'first lumbar vertebra','second lumbar vertebra','third lumbar vertebra','fourth lumbar vertebra','fifth lumbar vertebra','sacrum'];
export const SPINE_LEVELS = SPINE;
const SKULL = /frontal bone|parietal bone|temporal bone|occipital bone|sphenoid|ethmoid|mandible|maxilla|zygomatic bone|nasal bone|lacrimal|palatine|vomer|nasal concha|hyoid|incisor|canine|molar/;
// ---------- spatial grid over all bone vertices (dense CSR grid, for proximity skinning of soft tissue) ----------
let GRID = null; const CELL = 2.5;
function buildGrid() {
  const P = []; const owner = [];
  for (const p of S.parts) {
    p.chain = chainOf(p);
    if (p.c !== 'bone') continue;
    const a = p.geo.attributes.position.array; p.gridStart = P.length / 3; p.gi = owner.length ? owner[owner.length - 1] : 0;
    for (let i = 0; i < a.length; i += 3) { P.push(a[i], a[i+1], a[i+2]); owner.push(p); }
    p.gridEnd = P.length / 3;
  }
  const n = owner.length, X0 = -45, Y0 = -6, Z0 = -35, NX = Math.ceil(90 / CELL), NY = Math.ceil(180 / CELL), NZ = Math.ceil(70 / CELL);
  const cellOf = (x, y, z) => { const i = Math.floor((x - X0) / CELL), j = Math.floor((y - Y0) / CELL), k = Math.floor((z - Z0) / CELL); return (i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ) ? -1 : (i * NY + j) * NZ + k; };
  const cnt = new Int32Array(NX * NY * NZ + 1); const cid = new Int32Array(n);
  for (let q = 0; q < n; q++) { const c = cellOf(P[q*3], P[q*3+1], P[q*3+2]); cid[q] = c; if (c >= 0) cnt[c + 1]++; }
  for (let c = 0; c < NX * NY * NZ; c++) cnt[c + 1] += cnt[c];
  const items = new Int32Array(n), fill = cnt.slice();
  for (let q = 0; q < n; q++) if (cid[q] >= 0) items[fill[cid[q]]++] = q;
  GRID = {P:new Float32Array(P), owner, start:cnt, items, X0, Y0, Z0, NX, NY, NZ, n};
}
// one ring-search returning nearest point of each class: cls[q] 0 = other bone, 1 = static limb bone, 2 = moving
function nearest3(x, y, z, cls, maxR, out) {
  const G = GRID; const ci = Math.floor((x - G.X0) / CELL), cj = Math.floor((y - G.Y0) / CELL), ck = Math.floor((z - G.Z0) / CELL);
  out[0] = out[1] = out[2] = 1e18; out[3] = out[4] = out[5] = -1;
  for (let r = 0; r <= maxR; r++) {
    for (let i = ci - r; i <= ci + r; i++) { if (i < 0 || i >= G.NX) continue;
      for (let j = cj - r; j <= cj + r; j++) { if (j < 0 || j >= G.NY) continue;
        for (let k = ck - r; k <= ck + r; k++) { if (k < 0 || k >= G.NZ) continue;
          if (Math.max(Math.abs(i - ci), Math.abs(j - cj), Math.abs(k - ck)) !== r) continue;
          const c = (i * G.NY + j) * G.NZ + k;
          for (let t = G.start[c]; t < G.start[c + 1]; t++) { const q = G.items[t]; const k2 = cls[q];
            const d = (G.P[q*3]-x)**2 + (G.P[q*3+1]-y)**2 + (G.P[q*3+2]-z)**2; if (d < out[k2]) { out[k2] = d; out[k2 + 3] = q; } }
        } } }
    const lim = (r * CELL) ** 2;
    if (out[1] < lim && out[2] < lim && out[0] < lim) break;
    if (r >= 1 && out[2] >= lim && out[1] < lim && out[1] / (out[1] + lim) < 0.02) break;   // moving bone is too far to matter
    if (r >= 2 && Math.min(out[0], out[1], out[2]) < lim && out[0] < Math.min(out[1], out[2])) break; // nearest bone is outside the limb
  }
}

// ---------- per-scenario state ----------
const ST = {scn:null, t:0, tx:new Set(), effects:[], touched:new Set(), ligs:[], amb:[], marks:[], hw:[], cuts:[], redA:0};
let PIECE = 0, pieceLock = false;
const REDUCES = new Set(['reduce', 'plate', 'nail', 'screws', 'kwire', 'exfix', 'cast', 'splint', 'traction', 'rods']);
/** Whether a treatment also puts the bones back in place. A sling does not, except after a shoulder dislocation: it is put on once the joint is in. */
const reduces = x => REDUCES.has(x) || x === 'repair' && ST.scn?.id !== 'gunshot-femur' || x === 'brace' && !/spine/.test(ST.scn?.r || 'spine') || !!ST.scn?.txReduce?.includes(x) || x === 'sling' && !!ST.scn?.fx?.some(e => e.dis === 'humerus');
export const state = ST;
// colour key for what is on screen now: [colour, name, kind] ; kind 'solid' | 'glow' | 'metal' | 'line'
export function legend() {
  const out = [], seen = new Set(); const add = (c, n, k = 'solid') => { if (!seen.has(n)) { seen.add(n); out.push([c, n, k]); } };
  const t = ST.t, inj = t > 0.05;
  add('#e6dcc4', 'Bone'); add('#a8392f', 'Muscle');
  if (inj) {
    for (const e of ST.effects) {
      if (e.kind === 'rigid' || e.kind === 'wedge') continue;
      else if (e.kind === 'tear') add('#d8434a', 'Torn muscle or tendon');
      else if (e.kind === 'swell') add('#' + e.p.sw.col.getHexString(), 'Swollen tissue');
      else if (e.kind === 'color') add('#' + e.col.getHexString(), e.p.c === 'bone' ? 'Diseased bone' : e.p.c === 'cartilage' ? 'Damaged cartilage' : 'Inflamed or affected tissue');
    }
  }
  for (const L of ST.ligs) {
    if (L.kind === 'nv' || L.spec?.col) { const c = L.spec.col; add(c, c === '#c4232e' ? 'Artery (drawn)' : c === '#f3e3a0' ? 'Spinal cord (drawn)' : 'Nerve (drawn)', 'line'); continue; }
    if (L.g && inj) add(ST.tx.has('repair') ? '#f1e7c9' : L.g >= 3 ? '#c22a35' : L.g === 2 ? '#d4544f' : '#de8a74', ST.tx.has('repair') ? 'Repaired ligament' : L.g >= 3 ? 'Ligament torn through (grade 3)' : L.g === 2 ? 'Ligament partly torn (grade 2)' : 'Ligament stretched (grade 1)', 'line');
    else add('#e9e3d4', 'Ligament or tendon (healthy)', 'line');
  }
  if (inj) for (const M of ST.marks) { const [c] = MK[M.e.k] || MK.effusion; add(c, M.e.label || markerLabel(M.e.k), 'glow'); }
  const T = ST.tx;
  if (['plate', 'nail', 'screws', 'kwire', 'exfix', 'arthro', 'rods', 'tkr', 'traction'].some(k => T.has(k))) add('#c9ced6', 'Metal implant', 'metal');
  if (T.has('arthro') || T.has('tkr')) add('#f2f0ea', 'Plastic or ceramic bearing');
  if (T.has('exfix')) add('#2b3440', 'Carbon fiber frame');
  if (T.has('kypho')) add('#f6f5ef', 'Bone cement');
  if (T.has('cast')) add('#2f6fd0', 'Fiberglass cast'); if (T.has('splint')) add('#efe8d8', 'Plaster splint');
  if (T.has('boot')) add('#3a3f46', 'Walking boot'); if (T.has('fasciotomy')) add('#8e2b2b', 'Open fasciotomy wound');
  return out;
}
function touch(p) {
  if (ST.touched.has(p)) return;
  ST.touched.add(p);
  const g = p.geo;
  if (!g.userData.base) { g.userData.base = g.attributes.position.array.slice(); g.userData.nbase = g.attributes.normal.array.slice(); }
}
function restore() {
  closeCuts(); untint(); setHeal(null); ST.look = ST.near = ST.local = ST.spot = null; if (ST.pose) { ST.pose.off(); ST.pose = null; }
  for (const p of ST.touched) {
    if (p.origGeo) { p.mesh.geometry.dispose(); p.mesh.geometry = p.geo = p.origGeo; p.origGeo = null; }
    const g = p.geo; if (g.userData.whole) { [g.userData.base, g.userData.nbase] = g.userData.whole; delete g.userData.whole; } g.attributes.position.array.set(g.userData.base); g.attributes.normal.array.set(g.userData.nbase);
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
    p.mat.color.copy(p.mat.userData.base); p.hl = false; p.opOverride = undefined; p.forceHide = false; p.w = null; p.frag = null; p.tear = null; p.sw = null;
  }
  ST.touched.clear();
  for (const p of S.parts) { p.opOverride = undefined; p.hl = false; if (p.mat.userData.base) p.mat.color.copy(p.mat.userData.base); }
  const {fxGroup} = get(); while (fxGroup.children.length) { const o = fxGroup.children.pop(); o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); }
  ST.effects = []; ST.ligs = []; ST.amb = []; ST.marks = []; ST.hw = []; ST.mon = [];
}
// make a part non-indexed so a torn muscle can separate
function unindex(p) {
  touch(p);
  if (p.origGeo) return;
  const g0 = p.geo; const g = g0.toNonIndexed();
  g.userData.base = g.attributes.position.array.slice(); g.userData.nbase = g.attributes.normal.array.slice();
  p.origGeo = g0; p.geo = g; p.mesh.geometry = g;
}

// ---------- breaking a bone ----------
// The mesh is refined along the break, so its edge is fine and jagged instead of following the large triangles, and every fragment gets a
// real end: a ring of hard bone with spongy bone and marrow inside (aCap, colored in core.js).
const FINE = 0.13, SHAFT = /^(femur|tibia|fibula|humerus|radius|ulna|clavicle)$|metacarpal|metatarsal|phalanx| rib$/;
function splitBone(p, cls) {
  touch(p); if (p.origGeo) { p.mesh.geometry.dispose(); p.geo = p.mesh.geometry = p.origGeo; p.origGeo = null; }
  const g0 = p.geo, pos = Array.from(g0.userData.base), nor = Array.from(g0.userData.nbase), ids = [], idOf = i => ids[i] ??= cls(pos[i*3], pos[i*3+1], pos[i*3+2]);
  const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, L2 = (a, b) => (pos[a*3]-pos[b*3])**2 + (pos[a*3+1]-pos[b*3+1])**2 + (pos[a*3+2]-pos[b*3+2])**2;
  let T = Array.from(g0.index.array);
  for (let lv = 0; lv < 6 && pos.length < 180000; lv++) {
    const mark = new Set(), mids = new Map(), out = [];
    for (let t = 0; t < T.length; t += 3) { const a = T[t], b = T[t+1], c = T[t+2]; if (idOf(a) === idOf(b) && idOf(b) === idOf(c)) continue; for (const [x, y] of [[a, b], [b, c], [c, a]]) if (L2(x, y) > FINE * FINE) mark.add(key(x, y)); }
    if (!mark.size) break;
    const mid = (a, b) => { const k = key(a, b); let m = mids.get(k); if (m === undefined) { m = pos.length / 3; mids.set(k, m); const n = V(nor[a*3] + nor[b*3], nor[a*3+1] + nor[b*3+1], nor[a*3+2] + nor[b*3+2]).normalize();
      for (let j = 0; j < 3; j++) pos.push((pos[a*3+j] + pos[b*3+j]) / 2); nor.push(n.x, n.y, n.z); } return m; };
    for (let t = 0; t < T.length; t += 3) { let a = T[t], b = T[t+1], c = T[t+2]; const e = [mark.has(key(a, b)), mark.has(key(b, c)), mark.has(key(c, a))], n = e[0] + e[1] + e[2];
      if (!n) { out.push(a, b, c); continue; }
      if (n === 3) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); out.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
      while (n === 1 ? !e[0] : e[2]) { [a, b, c] = [b, c, a]; e.push(e.shift()); }
      const x = mid(a, b); if (n === 1) out.push(a, x, c, x, b, c); else { const y = mid(b, c); out.push(x, b, y, a, x, y, a, y, c); } }
    T = out;
  }
  // the fragment of each triangle; crumbs of a few triangles join the piece around them
  const nt = T.length / 3, fid = new Int8Array(nt), E = new Map();
  for (let t = 0; t < nt; t++) { const a = T[t*3] * 3, b = T[t*3+1] * 3, c = T[t*3+2] * 3; fid[t] = cls((pos[a] + pos[b] + pos[c]) / 3, (pos[a+1] + pos[b+1] + pos[c+1]) / 3, (pos[a+2] + pos[b+2] + pos[c+2]) / 3);
    for (let j = 0; j < 3; j++) { const k = key(T[t*3+j], T[t*3+(j+1)%3]); const l = E.get(k); if (l) l.push(t); else E.set(k, [t]); } }
  const near = t => { const o = []; for (let j = 0; j < 3; j++) for (const u of E.get(key(T[t*3+j], T[t*3+(j+1)%3]))) if (u !== t) o.push(u); return o; };
  { const seen = new Uint8Array(nt); for (let t = 0; t < nt; t++) { if (seen[t]) continue; const f = fid[t], q = [t], round = {}; seen[t] = 1; for (let i = 0; i < q.length; i++) for (const u of near(q[i])) { if (fid[u] === f) { if (!seen[u]) { seen[u] = 1; q.push(u); } } else round[fid[u]] = (round[fid[u]] || 0) + 1; }
      if (q.length < 14 && Object.keys(round).length) { const to = +Object.entries(round).sort((x, y) => y[1] - x[1])[0][0]; for (const u of q) fid[u] = to; } } }
  // the open edge of each fragment, in closed loops, filled with an end
  const rim = {}, line = new Set(); for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) { const a = T[t*3+j], b = T[t*3+(j+1)%3], l = E.get(key(a, b)); if (l.length === 2 && fid[l[0]] !== fid[l[1]]) { (rim[fid[t]] ||= []).push([a, b]); line.add(a).add(b); } }
  const P = [], N = [], C = [], F = [], add = (x, n, c, f) => { P.push(x.x, x.y, x.z); N.push(n.x, n.y, n.z); C.push(c); F.push(f); }, at = i => V(pos[i*3], pos[i*3+1], pos[i*3+2]);
  for (let t = 0; t < nt; t++) for (let j = 0; j < 3; j++) { const i = T[t*3+j]; P.push(pos[i*3], pos[i*3+1], pos[i*3+2]); N.push(nor[i*3], nor[i*3+1], nor[i*3+2]); C.push(line.has(i) ? -1 : 0); F.push(fid[t]); }
  const fr = boneFrame(p), shaft = SHAFT.test(p.base);
  for (const f in rim) { const up = new Map(), root = i => { while (up.has(i) && up.get(i) !== i) i = up.get(i); return i; }; for (const [a, b] of rim[f]) { if (!up.has(a)) up.set(a, a); if (!up.has(b)) up.set(b, b); up.set(root(a), root(b)); }
    const loops = {}; for (const e of rim[f]) (loops[root(e[0])] ||= []).push(e);
    for (const k in loops) { const L = loops[k]; if (L.length < 4) continue; const c = V(); let w = 0; for (const [a, b] of L) { const A = at(a), B = at(b), l = A.distanceTo(B); c.addScaledVector(A.add(B), l / 2); w += l; } c.multiplyScalar(1 / w);
      const n = V(); let R = 0; for (const [a, b] of L) { const A = at(a).sub(c), B = at(b).sub(c); R += A.length() / L.length; n.add(B.cross(A)); } n.normalize(); if (n.lengthSq() < 0.5) continue;
      const g = Math.abs((c.clone().sub(fr.c).dot(fr.ax) - fr.lo) / fr.len - 0.5), hard = Math.max(0.09, Math.min(0.6 * R, shaft ? R * (0.36 - 0.26 * sm(0.24, 0.43, g)) : Math.min(0.16, 0.2 * R))), inn = 1 - hard / R, cc = c.clone().addScaledVector(n, -Math.min(0.5, 0.35 * R));
      const inner = i => { const x = at(i); return x.lerp(c, 1 - inn).addScaledVector(n, -0.04); };
      for (const [a, b] of L) { const A = at(a), B = at(b), a2 = inner(a), b2 = inner(b); for (const x of [B, A, a2, B, a2, b2]) add(x, n, 1, +f); for (const x of [b2, a2, cc]) add(x, n, 2, +f); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCap', new THREE.Float32BufferAttribute(C, 1));
  g.userData.base = g.attributes.position.array.slice(); g.userData.nbase = g.attributes.normal.array.slice(); g.computeBoundingBox(); g.computeBoundingSphere();
  p.origGeo = g0; p.geo = g; p.mesh.geometry = g; return Int8Array.from(F);
}

// ---------- anatomy frame helpers ----------
const TORSO = V(0, 110, 0);
function boneFrame(p) {
  if (p._fr) return p._fr;
  const pos = p.geo.userData.base || p.geo.attributes.position.array;
  const pc = principal(pos); const ax = pc.axis.clone();
  const b = p.base;
  if (p.chain && (p.chain.limb === 'spine' || (p.chain.limb === 'axial' && !/rib|clavicle/.test(b)))) { ax.set(0, -1, 0); pc.c.copy(p.center); }
  let want;
  if (p.chain && p.chain.limb === 'leg' && p.chain.o >= 4) want = V(0, -0.25, 1);       // foot bones: distal = forward
  else if (/clavicle|rib/.test(b)) want = V(p.side === 'L' ? 1 : -1, 0, 0.3);
  else want = V(0, -1, 0);
  if (ax.dot(want) < 0) ax.negate();   // ax points distal
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < pos.length; i += 3) { const d = (pos[i]-pc.c.x)*ax.x + (pos[i+1]-pc.c.y)*ax.y + (pos[i+2]-pc.c.z)*ax.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  const lat = V(p.side === 'L' ? 1 : -1, 0, 0), ant = V(0, 0, 1);
  return p._fr = {c:pc.c, ax, lo, hi, len:hi - lo, lat, ant, med:lat.clone().negate(), at:f => pc.c.clone().addScaledVector(ax, lo + f * (hi - lo))};
}
export const frameOf = boneFrame;
function dirVec(name, fr) {
  if (name === 'in') { const v = V(-fr.c.x, 0, -4 - fr.c.z); return v.normalize(); }
  return ({ant:fr.ant, post:fr.ant.clone().negate(), lat:fr.lat, med:fr.med, prox:fr.ax.clone().negate(), dist:fr.ax, up:V(0,1,0), down:V(0,-1,0)})[name] || V();
}
// rigid transform for a fragment: rotate about pivot, then translate. All in cm and degrees.
function makeXf(fr, pivot, e) {
  const d = V();
  const D = e.d || {};
  for (const k in D) d.addScaledVector(dirVec(k, fr), D[k]);
  const q = new THREE.Quaternion();
  if (e.ang) { const tilt = dirVec(e.ang[1], fr); const axis = V().crossVectors(fr.ax, tilt).normalize(); if (axis.lengthSq() > 0) q.multiply(new THREE.Quaternion().setFromAxisAngle(axis, e.ang[0] * Math.PI / 180)); }
  if (e.rot) q.multiply(new THREE.Quaternion().setFromAxisAngle(fr.ax, e.rot * Math.PI / 180));
  if (e.er) q.multiply(new THREE.Quaternion().setFromAxisAngle(fr.ax, (fr.lat.x < 0 ? 1 : -1) * e.er * Math.PI / 180));
  if (e.tiltS) q.premultiply(new THREE.Quaternion().setFromAxisAngle(dirVec(e.tiltS[1], fr), (fr.lat.x < 0 ? -1 : 1) * e.tiltS[0] * Math.PI / 180));
  if (e.tilt) { const axis = dirVec(e.tilt[1], fr); q.multiply(new THREE.Quaternion().setFromAxisAngle(axis, e.tilt[0] * Math.PI / 180)); }
  return {pivot:pivot.clone(), d, q};
}
function applyXf(xf, k, x, y, z, out) {
  const p = V(x - xf.pivot.x, y - xf.pivot.y, z - xf.pivot.z);
  const qk = new THREE.Quaternion().slerp(xf.q, k); // identity -> q
  qk.copy(new THREE.Quaternion()).slerp(xf.q, k);
  p.applyQuaternion(qk).add(xf.pivot).addScaledVector(xf.d, k);
  out.set(p.x, p.y, p.z); return out;
}

// ---------- fracture pattern classifier: returns fragment id per vertex position ----------
function noise3(x, y, z) { return Math.sin(x * 1.7 + Math.sin(y * 2.3)) * 0.5 + Math.sin(y * 3.1 + z * 1.3) * 0.3 + Math.sin(z * 2.9 + x * 0.7) * 0.2; }
function planeOf(fr, e, p, side) {
  let N = fr.ax.clone();
  if (e.n) { N = V(); for (const k in e.n) N.addScaledVector(dirVec(k, fr), e.n[k]); N.normalize(); }
  const P = e.at ? landmark(p, side, e.at) : fr.at(e.f ?? 0.5);
  return {N, P};
}
function fracClassifier(fr, e, p, side) {
  const {N, P} = planeOf(fr, e, p, side);
  const u = Math.abs(N.y) > 0.9 ? V(1,0,0) : V(0,1,0); const U = V().crossVectors(N, u).normalize(), W = V().crossVectors(N, U).normalize();
  const jag = e.jag ?? 0.22, pat = e.p || 'transverse', loc = e.loc || 0, inv = e.mv === 'prox';
  const cls = (x, y, z) => {
    const r = V(x - P.x, y - P.y, z - P.z), s = r.dot(N), a = r.dot(U), b = r.dot(W);
    let v = s;
    if (pat === 'oblique') v = s - Math.tan(35 * Math.PI / 180) * a;
    if (pat === 'spiral') v = s - 1.6 * Math.atan2(b, a) - 0.25 * a;
    v += jag * (noise3(x, y, z) + 0.45 * noise3(x * 4.1 + 3, y * 4.3, z * 3.9 + 1));
    if (loc && r.length() > loc + 0.4 * noise3(y, z, x)) return 0;
    if (pat === 'segmental') return v < -2.5 ? 0 : v < 2.5 ? 2 : 1;
    if (pat === 'comminuted') { if (Math.abs(v) < 1.6) { const ang = Math.atan2(b, a); return ang > 0.6 ? 2 : ang < -1.8 ? 3 : (v < 0 ? 0 : 1); } return v < 0 ? 0 : 1; }
    if (pat === 'butterfly') { if (Math.abs(v) < 1.8 && a > 0.2) return 2; return v < 0 ? 0 : 1; }
    if (pat === 'split2') return v < 0 ? 2 : 1;
    return (v < 0) !== inv ? 0 : 1;
  };
  cls.P = P; cls.N = N;
  return cls;
}

// ---------- effect builders ----------
function rigidEffect(e, side) {
  // e: {fr|dis: bone base, f, p, d, ang, rot, carry, digit, frag2, frag3, with}
  const bname = e.b; const p = find1(bname, side); if (!p) return;
  const fr = boneFrame(p); const isFr = !!e.fr;
  const cls0 = isFr ? fracClassifier(fr, e, p, side) : null;
  let pivot = isFr ? cls0.P.clone() : (e.pivot === 'dist' ? fr.at(1) : e.pivot === 'c' ? fr.c.clone() : fr.at(0));
  if (e.pl) pivot = landmark(find1(e.pl[0], side) || find1(e.pl[0], 'M'), side, e.pl[1]);
  if (e.pv) pivot.add(V(...e.pv));
  const mate = isFr && e.carry === false && ST.effects.find(x => x.kind === 'rigid' && x.e.fr && x.e.b === MATE[p.base] && x.e.carry !== false);   // the lower piece of the second bone goes with the first one: they are tied together at the ankle and wrist
  const xfs = [mate ? mate.xfs[0] : makeXf(fr, pivot, e)];
  if (e.frag2) xfs.push(makeXf(fr, pivot, e.frag2)); if (e.frag3) xfs.push(makeXf(fr, pivot, e.frag3));
  const moving = new Map(); // part -> {w:Float32Array|1, frag}
  if (isFr) {
    const cls = cls0, fragId = splitBone(p, cls);
    // fragment 1 (distal) uses xf 0; 2 and 3 use frag2/frag3; 0 stays.
    p.frag = {fragId, xfs:[null, xfs[0], xfs[1] || makeXf(fr, pivot, {d:{ant:0.8, lat:0.6}}), xfs[2] || makeXf(fr, pivot, {d:{post:0.7, med:0.5}})]};
    if (e.p === 'segmental') p.frag.xfs[2] = makeXf(fr, pivot, e.frag2 || {d:{lat:0.9}, ang:[8, 'lat']});
    if (e.p === 'greenstick' || e.p === 'buckle' || e.p === 'impacted') p.frag.soft = true;
    moving.set(p, 'frag'); ST.touched.add(p);
    p.frag.cls = cls;
  } else { touch(p); moving.set(p, 1); }
  // carried bones
  if (e.carry !== false && p.chain) {
    for (const q of limbBones(p.chain.limb, side)) {
      if (q === p || !q.chain) continue;
      const dg = e.digits || (e.digit ? [e.digit] : p.chain.dg ? [p.chain.dg] : null);   // a finger or toe takes only its own bones along
      if (q.chain.o > p.chain.o && (!dg || dg.includes(q.chain.dg))) { touch(q); moving.set(q, 1); }
      if (e.with && e.with.includes(q.base)) { touch(q); moving.set(q, 1); }
    }
  }
  if (e.teeth) for (const q of S.parts) if (/^lower .*(incisor|canine|molar)/.test(q.base)) { const c = q.box.getCenter(V()); if (p.frag.cls(c.x, c.y, c.z) === 1) { touch(q); moving.set(q, 1); } }   // the lower teeth go with their piece of the jaw
  if (e.with) for (const nm of e.with) for (const sd of e.both ? ['R', 'L'] : [side]) for (const q of find(nm, sd)) if (!moving.has(q)) { touch(q); moving.set(q, 1); }
  if (e.both && !isFr) for (const q of find(e.b, side === 'R' ? 'L' : 'R')) if (!moving.has(q)) { touch(q); moving.set(q, 1); }
  if (e.above) { // spine: levels above move, fading over e.above levels; skull and face move with the cervical spine
    const i0 = SPINE.indexOf(p.base);
    for (let i = i0 - 1; i >= 0; i--) { const q = find1(SPINE[i], 'M'); if (!q) continue; const w = Math.max(0, 1 - (i0 - 1 - i) / e.above); if (w <= 0) break; touch(q); moving.set(q, w === 1 ? 1 : w); }
    if (i0 <= 7 && e.above >= i0) for (const q of S.parts) if (q.c === 'bone' && SKULL.test(q.base) || q.base === 'eyeball') { touch(q); moving.set(q, 1); }
  }
  if (e.skull) for (const q of S.parts) if (q.c === 'bone' && SKULL.test(q.base) || q.base === 'eyeball') { touch(q); moving.set(q, 1); }   // the whole skull moves off C1
  const eff = {kind:'rigid', p, fr, pivot, at:cls0?.P.clone(), xfs, moving, soft:[], e};
  ST.effects.push(eff);
  if (e.soft !== false && !/rib|sternum/.test(p.base)) skinSoft(eff, side);
}
const WALL = /^(external oblique|internal oblique|transversus abdominis|rectus abdominis|pyramidalis|linea alba|inguinal ligament)$/;   // the wall of the belly does not follow the thigh
const MATE = {tibia:'fibula', fibula:'tibia', radius:'ulna', ulna:'radius'};
function skinSoft(eff, side) {
  // when both bones of the leg or forearm are broken, the soft parts follow the one that carries the foot or hand, with the lower piece of the other one counted as part of it
  const other = eff.e.fr && ST.scn?.fx?.find(x => x.fr === MATE[eff.p.base]); if (other && eff.e.carry === false && other.carry !== false) return;
  // proximity skinning: each soft-tissue vertex follows moving bone in proportion to how much nearer it is to moving than to static bone
  const limb = eff.p.chain ? eff.p.chain.limb : 'axial';
  const lb = new Set(limb === 'spine' || limb === 'axial' ? S.parts.filter(p => p.c === 'bone') : limbBones(limb, side));
  if (limb === 'arm') for (const p of S.parts) if (p.c === 'bone' && /rib|sternum|manubrium|vertebra/.test(p.base)) lb.add(p);
  if (limb === 'leg') for (const p of S.parts) if (p.c === 'bone' && /sacrum|lumbar vertebra|hip bone/.test(p.base)) lb.add(p);
  const G = GRID; const cls = new Uint8Array(G.n), frg = new Int8Array(G.n), wq = new Float32Array(G.n);
  for (const p of lb) for (let q = p.gridStart; q < p.gridEnd; q++) cls[q] = 1;
  for (const [p, m] of eff.moving) {
    for (let q = p.gridStart; q < p.gridEnd; q++) {
      if (typeof m === 'number') { cls[q] = 2; frg[q] = 1; wq[q] = m; }
      else { const f = p.frag.cls(G.P[q*3], G.P[q*3+1], G.P[q*3+2]); if (f > 0) { cls[q] = 2; frg[q] = f; wq[q] = 1; } else cls[q] = 1; }
    }
  }
  const mate = other && other.carry === false && find1(other.fr, side); if (mate) { const f = boneFrame(mate), lim = f.lo + (other.f ?? 0.5) * f.len; for (let q = mate.gridStart; q < mate.gridEnd; q++) if ((G.P[q*3] - f.c.x) * f.ax.x + (G.P[q*3+1] - f.c.y) * f.ax.y + (G.P[q*3+2] - f.c.z) * f.ax.z > lim) { cls[q] = 2; frg[q] = 1; wq[q] = 1; } }
  const box = new THREE.Box3(); for (const [q] of eff.moving) box.union(q.box); if (mate) box.union(mate.box); box.expandByScalar(6);
  const out = new Float64Array(6), clsA = limb === 'arm' ? cls.slice() : null; if (clsA) for (const p of lb) if (/rib|sternum|manubrium|vertebra/.test(p.base)) clsA.fill(0, p.gridStart, p.gridEnd);   // the skin of the arm does not hang on the ribs beside it
  const sx = side === 'R' ? -1 : 1;
  for (const p of S.parts) {
    if (p.c === 'bone' || p.c === 'organ' || !p.box.intersectsBox(box) || limb === 'leg' && WALL.test(p.base)) continue;
    const a = (p.geo.userData.base || p.geo.attributes.position.array); const nv = a.length / 3;
    const w = new Float32Array(nv), fg = new Int8Array(nv), at = p.c === 'skin' && (limb === 'arm' || limb === 'leg') ? p.geo.userData.limb : null; let any = false;
    for (let i = 0; i < nv; i++) {
      if (at && (limb === 'arm' ? !at[i] && a[i*3+1] < 108 : at[i])) continue;   // the thigh does not follow the hand beside it, nor the hand the thigh
      const x = a[i*3], y = a[i*3+1], z = a[i*3+2];
      if (x < box.min.x || x > box.max.x || y < box.min.y || y > box.max.y || z < box.min.z || z > box.max.z) continue;
      if (side !== 'M' && limb !== 'spine' && limb !== 'axial' && x * sx < -1.5) continue;
      const own = clsA && at?.[i]; nearest3(x, y, z, own ? clsA : cls, 2, out);
      if (out[5] < 0) continue;
      if (!own && out[3] >= 0 && out[0] < Math.min(out[1], out[2]) * 0.8) continue;   // closest bone belongs to another region
      const dm = Math.sqrt(out[2]), ds = out[4] < 0 ? 99 : Math.sqrt(out[1]);
      const ww = ds * ds / (ds * ds + dm * dm + 1e-6);
      if (ww < 0.01) continue;
      w[i] = ww * wq[out[5]]; fg[i] = frg[out[5]]; any = true;
    }
    if (any && p.c === 'skin' && p.geo.userData.next) even(w, p.geo.userData.next, 12);
    if (any) { touch(p); eff.soft.push({p, w, fg}); }
  }
}
/** Evens out a value over the surface, r times: each point takes half of its neighbors' mean. */
function even(w, next, r) { let ids = []; const on = new Uint8Array(w.length); for (let i = 0; i < w.length; i++) if (w[i]) on[i] = 1; for (let q = 0; q < r; q++) { ids = []; for (let i = 0; i < w.length; i++) if (on[i]) { ids.push(i); for (const j of next[i]) if (!on[j]) { on[j] = 1; ids.push(j); } } const v = ids.map(i => { const l = next[i]; let s = 0; for (const j of l) s += w[j]; return l.length ? (w[i] + s / l.length) / 2 : w[i]; }); ids.forEach((i, k) => { w[i] = v[k]; }); } }
function tearEffect(e, side) {
  const parts = find(e.m, side, {loose:e.loose});
  for (const p of parts) {
    unindex(p);
    const a = p.geo.userData.base; const pc = principal(a); const ax = pc.axis.clone();
    const tw = {down:V(0,-1,0), up:V(0,1,0), ant:V(0,0,1), post:V(0,0,-1), lat:V(side === 'L' ? 1 : -1, 0, 0), med:V(side === 'L' ? -1 : 1, 0, 0)}[e.toward || 'down'];
    if (ax.dot(tw) < 0) ax.negate(); if (e.flip) ax.negate();
    const P = pc.c.clone().addScaledVector(ax, pc.lo + (e.f ?? 0.5) * (pc.hi - pc.lo));
    const u = Math.abs(ax.y) > 0.9 ? V(1,0,0) : V(0,1,0); const U = V().crossVectors(ax, u).normalize();
    p.tear = {P, ax, U, lo:pc.lo - (e.f ?? 0.5) * (pc.hi - pc.lo) * 0 , len:pc.len, f:e.f ?? 0.5, gap:e.gap ?? 2, part:e.partial ?? 1, c:pc.c};
    p.hlCol = e.col || '#d8434a'; p.hl = true;
    ST.effects.push({kind:'tear', p});
  }
}
function swellEffect(e, side) {
  const list = e.m[0] === '*' ? S.parts.filter(p => p.c === 'muscle' && (e.both || p.side === side || p.side === 'M')) : e.m.flatMap(nm => e.both ? [...find(nm, 'R', {loose:true}), ...find(nm, 'L', {loose:true})] : find(nm, side, {loose:true}));
  for (const p of list) {
    touch(p); p.sw = {a:e.a ?? 0.8, col:new THREE.Color(e.col || '#7a2340')}; p.hl = true;
    ST.effects.push({kind:'swell', p});
  }
}
function colorEffect(e, side) {
  if (e.m[0] === '*') { for (const p of S.parts) if (p.c === (e.m[1] || 'muscle')) { touch(p); p.hl = true; ST.effects.push({kind:'color', p, col:new THREE.Color(e.col || '#e0533c'), k:e.k ?? 0.8}); } return; }
  for (const nm of e.m) for (const p of find(nm, side, {loose:true})) { touch(p); p.hl = true; ST.effects.push({kind:'color', p, col:new THREE.Color(e.col || '#e0533c'), k:e.k ?? 0.8, say:e.say}); }
}
function wedgeEffect(e, side) {
  for (const nm of [].concat(e.b)) { const p = find1(nm, side) || find1(nm, 'M'); if (!p) continue; touch(p); ST.effects.push({kind:'wedge', p, k:e.k ?? 0.35, burst:!!e.burst, post:!!e.post, chance:!!e.chance}); }
}

// ---------- drawn ligaments, nerves and vessels ----------
// spec: [bone, side-relative fractions {f:[medial, up, anterior], sl:[y0,y1], snap, o:[lat,up,ant]}]
const LIG = {
  ACL:{n:'Anterior cruciate ligament', pts:[['femur',{sl:[0,0.08],f:[0.4,0.8,0.2]}],['tibia',{sl:[0.95,1],f:[0.5,0.85,0.62]}]], r:0.5},
  PCL:{n:'Posterior cruciate ligament', pts:[['femur',{sl:[0,0.08],f:[0.58,0.75,0.6]}],['tibia',{sl:[0.92,1],f:[0.5,0.4,0.06]}]], r:0.55},
  MCL:{n:'Medial collateral ligament', pts:[['femur',{sl:[0.03,0.09],f:[1,0.5,0.45],snap:1}],['tibia',{sl:[0.8,0.86],f:[1,0.5,0.5],snap:1}]], r:0.35, flat:1},
  LCL:{n:'Lateral collateral ligament', pts:[['femur',{sl:[0.03,0.09],f:[0,0.5,0.45],snap:1}],['fibula',{sl:[0.95,1],f:[0,0.6,0.5],snap:1}]], r:0.26},
  PT:{n:'Patellar tendon', pts:[['patella',{sl:[0,0.15],f:[0.5,0.2,0.75],snap:1}],['tibia',{sl:[0.86,0.9],f:[0.5,0.5,1],snap:1}]], r:0.55, flat:1},
  QT:{n:'Quadriceps tendon', pts:[['patella',{sl:[0.85,1],f:[0.5,0.7,0.7],snap:1}],['femur',{sl:[0.16,0.2],f:[0.5,0.5,1],o:[0,0,1.2]}]], r:0.6, flat:1},
  ATFL:{n:'Anterior talofibular ligament', pts:[['fibula',{sl:[0,0.05],f:[0.4,0.6,0.95],snap:1}],['talus',{sl:[0.3,0.7],f:[0.1,0.5,0.85],snap:1}]], r:0.22},
  CFL:{n:'Calcaneofibular ligament', pts:[['fibula',{sl:[0,0.03],f:[0.3,0.3,0.4],snap:1}],['calcaneus',{sl:[0.4,0.8],f:[0,0.5,0.45],snap:1}]], r:0.22},
  PTFL:{n:'Posterior talofibular ligament', pts:[['fibula',{sl:[0,0.04],f:[0.6,0.5,0.1],snap:1}],['talus',{sl:[0.2,0.6],f:[0.3,0.5,0.0],snap:1}]], r:0.22},
  DELT:{n:'Deltoid ligament', pts:[['tibia',{sl:[0,0.04],f:[1,0.4,0.5],snap:1}],['calcaneus',{sl:[0.5,0.9],f:[1,0.5,0.6],snap:1}]], r:0.45, flat:1},
  SYND:{n:'Anterior inferior tibiofibular ligament (syndesmosis)', pts:[['tibia',{sl:[0.02,0.08],f:[0.05,0.5,0.85],snap:1}],['fibula',{sl:[0.05,0.1],f:[0.6,0.5,0.85],snap:1}]], r:0.25},
  AC:{n:'Acromioclavicular ligament', pts:[['clavicle',{sl:[0,1],f:[0.02,0.7,0.4],snap:1}],['scapula',{sl:[0.9,1],f:[0.05,0.7,0.7],snap:1}]], r:0.3},
  CC:{n:'Coracoclavicular ligaments', pts:[['clavicle',{sl:[0,1],f:[0.18,0.2,0.35],snap:1}],['scapula',{sl:[0.75,0.85],f:[0.25,0.6,1],snap:1}]], r:0.38},
  UCLE:{n:'Ulnar collateral ligament of elbow', pts:[['humerus',{sl:[0,0.05],f:[1,0.5,0.4],snap:1}],['ulna',{sl:[0.9,0.94],f:[1,0.5,0.6],snap:1}]], r:0.3},
  RCL:{n:'Radial collateral ligament of elbow', pts:[['humerus',{sl:[0,0.05],f:[0,0.5,0.5],snap:1}],['radius',{sl:[0.92,0.97],f:[0,0.5,0.5],snap:1}]], r:0.26},
  SL:{n:'Scapholunate ligament', pts:[['scaphoid',{f:[0.85,0.6,0.5],snap:1}],['lunate',{f:[0.15,0.6,0.5],snap:1}]], r:0.16},
  UCLT:{n:'Ulnar collateral ligament of thumb', pts:[['first metacarpal bone',{sl:[0,0.1],f:[1,0.5,0.6],snap:1}],['proximal phalanx of thumb',{sl:[0.85,1],f:[1,0.5,0.6],snap:1}]], r:0.14},
  ACH:{n:'Achilles tendon', part:'calcaneal tendon'},
  PF:{n:'Plantar fascia', pts:[['calcaneus',{sl:[0,0.2],f:[0.6,0.2,0.35],snap:1}],['first metatarsal bone',{sl:[0,0.3],f:[0.5,0.1,0.85],snap:1}]], r:0.3, flat:1, mid:[0,-0.6,0]},
  LIGTEST:null,
};
const NV = {
  popA:{n:'Popliteal artery (drawn path)', col:'#c4232e', pts:[['femur',{sl:[0.2,0.25],f:[0.65,0.5,0],o:[0,0,-1.2]}],['femur',{sl:[0,0.04],f:[0.5,0.5,0],o:[0,0,-1.2]}],['tibia',{sl:[0.8,0.85],f:[0.5,0.5,0],o:[0,0,-1.5]}]], r:0.32},
  peroneal:{n:'Common fibular (peroneal) nerve (drawn path)', col:'#f1c94a', pts:[['femur',{sl:[0.05,0.12],f:[0.15,0.5,0.1],o:[0,0,-1]}],['fibula',{sl:[0.9,0.95],f:[0,0.5,0.3],o:[0.6,0,0]}],['fibula',{sl:[0.8,0.85],f:[0,0.5,1],o:[0.4,0,0.4]}]], r:0.16},
  radialN:{n:'Radial nerve in spiral groove (drawn path)', col:'#f1c94a', pts:[['humerus',{sl:[0.72,0.78],f:[0.6,0.5,0],o:[0,0,-0.6]}],['humerus',{sl:[0.45,0.5],f:[0.1,0.5,0.2],o:[0.6,0,-0.3]}],['humerus',{sl:[0.15,0.2],f:[0,0.5,0.7],o:[0.4,0,0.4]}],['radius',{sl:[0.9,0.95],f:[0.2,0.5,0.9],o:[0,0,0.6]}]], r:0.16},
  axN:{n:'Axillary nerve (drawn path)', col:'#f1c94a', pts:[['humerus',{sl:[0.85,0.88],f:[1,0.5,0.4],o:[-0.4,0,0]}],['humerus',{sl:[0.84,0.87],f:[0.5,0.5,0],o:[0,0,-0.5]}],['humerus',{sl:[0.84,0.87],f:[0,0.5,0.5],o:[0.5,0,0]}]], r:0.12},
  medianN:{n:'Median nerve through carpal tunnel (drawn path)', col:'#f1c94a', pts:[['radius',{sl:[0.2,0.25],f:[0.7,0.5,1],o:[0,0,0.3]}],['capitate',{f:[0.5,0.5,1],o:[0,0,0.5]}],['third metacarpal bone',{sl:[0.6,0.7],f:[0.5,0.5,1],o:[0,0,0.4]}]], r:0.17},
  ulnarN:{n:'Ulnar nerve behind medial epicondyle (drawn path)', col:'#f1c94a', pts:[['humerus',{sl:[0.2,0.25],f:[0.9,0.5,0.2],o:[0.4,0,-0.3]}],['humerus',{sl:[0,0.04],f:[1,0.5,0.1],o:[0.2,0,-0.2]}],['ulna',{sl:[0.75,0.8],f:[1,0.5,0.4],o:[0.3,0,0]}]], r:0.15},
  brachA:{n:'Brachial artery (drawn path)', col:'#c4232e', pts:[['humerus',{sl:[0.5,0.55],f:[1,0.5,0.6],o:[0.4,0,0.3]}],['humerus',{sl:[0.1,0.15],f:[0.7,0.5,1],o:[0,0,0.6]}],['ulna',{sl:[0.85,0.9],f:[0.6,0.5,1],o:[0,0,0.9]}]], r:0.22},
  sciatic:{n:'Sciatic nerve (drawn path)', col:'#f1c94a', pts:[['hip bone',{sl:[0.3,0.4],f:[0.4,0.5,0.05],o:[0,0,-0.8]}],['femur',{sl:[0.85,0.9],f:[0.4,0.5,0],o:[0,0,-1.6]}],['femur',{sl:[0.4,0.45],f:[0.4,0.5,0],o:[0,0,-1.6]}]], r:0.3},
  femA:{n:'Femoral artery (drawn path)', col:'#c4232e', pts:[['hip bone',{sl:[0.25,0.32],f:[0.55,0.5,1],o:[0,0,0.6]}],['femur',{sl:[0.7,0.75],f:[0.85,0.5,1],o:[0,0,1]}],['femur',{sl:[0.3,0.35],f:[1,0.5,0.5],o:[0.6,0,0]}]], r:0.32},
  ptA:{n:'Posterior tibial artery (drawn path)', col:'#c4232e', pts:[['tibia',{sl:[0.1,0.15],f:[0.9,0.5,0.1],o:[0,0,-0.7]}],['tibia',{sl:[0,0.03],f:[1,0.5,0.2],o:[0.5,0,-0.6]}],['calcaneus',{sl:[0.6,0.8],f:[1,0.5,0.7],o:[0.5,0,0]}]], r:0.16},
  cord:{n:'Spinal cord (drawn path)', col:'#f3e3a0', spine:1, r:0.55},
};
for (const [k, v] of Object.entries(STRUCT)) (v.kind === 'lig' ? LIG : NV)[k] = v;
function ligPoints(spec, side) {
  if (typeof spec.pts === 'function') return spec.pts(side);
  return spec.pts.map(([b, s]) => lm(b, side, s));
}
const layerOf = (spec, kind) => spec.kind || (kind === 'nv' ? (spec.col === '#c4232e' ? 'artery' : 'nerve') : 'lig');
function addDrawn(key, side, kind, amb) {
  const spec = kind === 'nv' ? NV[key] : LIG[key];
  if (!spec || spec.part) return null;
  let pts;
  if (spec.spine) {
    pts = ['first cervical vertebra|atlas', 'fourth cervical vertebra', 'seventh cervical vertebra', 'fourth thoracic vertebra', 'eighth thoracic vertebra', 'twelfth thoracic vertebra', 'first lumbar vertebra']
      .map(n => { const p = n.includes('|') ? find1('atlas', 'M') : find1(n, 'M'); return p ? {p, base:landmark(p, 'M', {f:[0.5,0.5,0.25]})} : null; }).filter(Boolean);
  } else if (spec.bundle) pts = null; else if (spec.loft) pts = null; else if (spec.cap) pts = null; else pts = ligPoints(spec, side);
  let paths = null, rings = null;
  if (spec.bundle) { const join = (spec.join || []).map(([b, s]) => lm(b, side, s)); paths = spec.bundle.map(r => r.map(([b, s]) => lm(b, side, s)).concat(join)); pts = paths[0]; if (paths.flat().some(x => !x.p)) return null; }
  if (spec.loft) { rings = spec.loft(side); if (!rings || rings.flat().some(x => !x.p)) return null; pts = rings[0]; }
  let capIdx = null, line = null;
  if (spec.cap) { const c = spec.cap(side); if (!c) return null; pts = c.pts; capIdx = c.idx; line = c.line; }
  if (!pts || pts.length < (spec.dots || capIdx ? 1 : 2) || pts.some(x => !x.p)) { if (spec.amb || STRUCT[key]) console.warn('skipped drawn structure', key, side, pts && pts.length); return null; }
  const mat = new THREE.MeshStandardMaterial({color:spec.col || '#e9e3d4', roughness:spec.col ? 0.45 : 0.22, metalness:0.05, emissive:new THREE.Color(spec.col || '#a8977a').multiplyScalar(0.12), side:spec.loft || /muscle|bone|cartilage/.test(spec.kind) ? THREE.DoubleSide : THREE.FrontSide});
  mat.userData.base = mat.color.clone(); onlyInside(mat, /nerve|artery|vein|vessel/.test(layerOf(spec, kind)));
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.userData = {layer:layerOf(spec, kind), mat, pick:true, label:spec.n, drawn:true, info:key};
  if (spec.op) mesh.userData.op = spec.op;
  if (spec.loft) mesh.renderOrder = 4;
  const L = {key, spec, side, pts, paths, rings, mesh, g:0, kind, capIdx, line};
  get().fxGroup.add(mesh); (amb ? ST.amb : ST.ligs).push(L);
  return L;
}
// a long spine ligament torn at one level only: e.lt {ALL: 2, PLL: 3}, e.lv = the vertebra above the tear. The rest of the ligament stays healthy.
function levelTear(key, g, lv, side) {
  const a = find1(lv, 'M'), b = find1(SPINE[SPINE.indexOf(lv) + 1], 'M'); const L = addDrawn(key, side, 'lig'); if (!L || !a || !b) return;
  const P = L.pts, ya = a.center.y, yb = b.center.y, ym = (ya + yb) / 2, h = Math.min(0.75, (ya - yb) * 0.34), at = y => { for (let i = 0; i < P.length - 1; i++) { const p = P[i].base, q = P[i + 1].base; if ((p.y - y) * (q.y - y) <= 0 && p.y !== q.y) return p.clone().lerp(q, (p.y - y) / (p.y - q.y)); } return null; };
  const u = at(ym + h), d = at(ym - h); if (!u || !d) { L.g = g; return; }
  const U = {p:a, base:u}, D = {p:b, base:d}, hi = P.filter(x => x.base.y > u.y + 0.1), lo = P.filter(x => x.base.y < d.y - 0.1);
  if (hi.length && lo.length) L.paths = [[...hi, U], [D, ...lo]];
  const S2 = addDrawn(key, side, 'lig'); S2.pts = [U, D]; S2.g = g; S2.part = g === 2; S2.spec = {...S2.spec, mid:null, r:S2.spec.r * 1.15}; S2.mesh.userData.label = L.spec.n + (g === 2 ? ': partly torn' : g > 2 ? ': torn through' : ': stretched'); S2.mesh.userData.torn = true;
}
function loftGeo(A, B, bulge) {
  const n = A.length, rows = 7, pos = [], idx = []; const cA = A.reduce((s, q) => s.add(q), V()).divideScalar(n), cB = B.reduce((s, q) => s.add(q), V()).divideScalar(n);
  for (let j = 0; j < rows; j++) { const t = j / (rows - 1), c = cA.clone().lerp(cB, t), b = 1 + bulge * Math.sin(Math.PI * t);
    for (let i = 0; i < n; i++) { const q = A[i].clone().lerp(B[i], t); q.sub(c).multiplyScalar(b).add(c); pos.push(q.x, q.y, q.z); } }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b2 = j * n + (i + 1) % n, c = a + n, d = b2 + n; idx.push(a, b2, c, b2, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function rebuildDrawn(L, t) {
  if (L.tOv != null) t = L.tOv;
  if (L.rings) { const g = loftGeo(...L.rings.map(R => R.map(x => xfPoint(x.base, x.p, t))), 0.14); L.mesh.geometry.dispose(); L.mesh.geometry = g; return; }
  if (L.capIdx) { const pos = new Float32Array(L.pts.length * 3); L.pts.forEach((x, i) => { const q = xfPoint(x.base, x.p, t); pos[i*3] = q.x; pos[i*3+1] = q.y; pos[i*3+2] = q.z; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(L.capIdx); g.computeVertexNormals(); L.mesh.geometry.dispose(); L.mesh.geometry = g; return; }
  if (L.spec.dots) { const gs = L.pts.map((x, i) => { const q = xfPoint(x.base, x.p, t); const g = new THREE.SphereGeometry(L.spec.rs ? L.spec.rs[i] : L.spec.r, 32, 22); if (L.spec.sq) g.scale(...L.spec.sq); return g.translate(q.x, q.y, q.z); });
    L.mesh.geometry.dispose(); L.mesh.geometry = mergeGeos(gs); return; }
  if (L.paths && L.paths.length > 1) { const gs = L.paths.map((pp, i) => { const Q = pp.map(x => xfPoint(x.base, x.p, t)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), Math.max(24, Q.length * 10), L.spec.rs ? L.spec.rs[i] : L.spec.r, 8, false); });
    L.mesh.geometry.dispose(); L.mesh.geometry = mergeGeos(gs); return; }
  if (L.spec.closed) { const Q = L.pts.map(x => xfPoint(x.base, x.p, t)); L.mesh.geometry.dispose(); L.mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q, true), Q.length * 4, L.spec.r, 8, true); return; }
  const P = L.pts.map(x => xfPoint(x.base, x.p, t));
  const g = L.g * t; const r = L.spec.r;
  if (L.spec.mid) { const m = P[0].clone().lerp(P[P.length - 1], 0.5).add(V(...L.spec.mid)); P.splice(1, 0, m); }
  let geo;
  const mk = (arr, rad) => { if (arr.length === 2) { const m = arr[0].clone().lerp(arr[1], 0.5); arr = [arr[0], m, arr[1]]; } const c = new THREE.CatmullRomCurve3(arr); return new THREE.TubeGeometry(c, Math.max(24, arr.length * 10), rad, rad > 0.6 ? 14 : 8, false); };
  const fixed = ST.tx.has('repair');
  if (L.part && t > 0.02 && !fixed) {
    // half of the fibers hold, the other half have pulled apart
    const A = P[0], B = P[P.length - 1], s = V(r * 0.55, 0, 0), at = (k, o) => A.clone().lerp(B, k).add(o), gap = 0.16 + 0.2 * t, n = s.clone().negate();
    const tube = (Q, rad) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 12, rad, 8, false);
    geo = mergeGeos([tube([at(0, s), at(0.5, s), at(1, s)], r * 0.5), tube([at(0, n), at((0.5 - gap) / 2, n), at(0.5 - gap, n.clone().multiplyScalar(1.5))], r * 0.5), tube([at(1, n), at(1 - (0.5 - gap) / 2, n), at(0.5 + gap, n.clone().multiplyScalar(1.5))], r * 0.5)]);
  } else if (L.g >= 3 && t > 0.02 && !fixed) {
    const c = new THREE.CatmullRomCurve3(P.length === 2 ? [P[0], P[0].clone().lerp(P[1], 0.5), P[1]] : P);
    const k = 0.5 - 0.34 * t;
    const a = [], b = [];
    for (let i = 0; i <= 10; i++) { a.push(c.getPoint(k * i / 10)); b.push(c.getPoint(1 - k * i / 10)); }
    // retracted, curled stumps
    a.forEach((q, i) => q.add(V(0, -0.25 * t * i / 10, 0.2 * t * i / 10))); b.forEach((q, i) => q.add(V(0, 0.25 * t * i / 10, 0.2 * t * i / 10)));
    const g1 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 12, r * 1.05, 8, false), g2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 12, r * 1.05, 8, false);
    geo = mergeGeos([g1, g2]);
  } else {
    const thin = L.g === 2 ? 1 - 0.45 * t : L.g === 1 ? 1 - 0.12 * t : 1;
    geo = mk(P, r * thin);
    if (L.spec.flat) geo.scale(1, 1, 1);
  }
  L.mesh.geometry.dispose(); L.mesh.geometry = geo;
  const base = L.mesh.userData.mat.userData.base;
  if (!L.g) L.mesh.userData.mat.color.copy(base);
  else L.mesh.userData.mat.color.copy(base).lerp(new THREE.Color(fixed ? '#f1e7c9' : L.g >= 3 ? '#c22a35' : L.g === 2 ? '#d4544f' : '#de8a74'), Math.min(1, t * 1.2));
}
function mergeGeos(gs) {
  let n = 0, ni = 0; for (const g of gs) { n += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of gs) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + o; o += g.attributes.position.count; oi += g.index.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
// where a base point on a bone currently sits (follows fragments and carried bones)
function xfPoint(pt, part, t) {
  const out = pt.clone(); const k = dispK(t);
  for (const e of ST.effects) {
    if (e.kind !== 'rigid') continue;
    const m = e.moving.get(part); if (!m) continue;
    if (typeof m === 'number') applyXf(e.xfs[0], k * m, out.x, out.y, out.z, out);
    else { const f = part.frag.cls(pt.x, pt.y, pt.z); if (f > 0) applyXf(part.frag.xfs[f], k, out.x, out.y, out.z, out); }
  }
  if (S.explode) out.add(boneShift(part));
  if (part.exM) out.applyMatrix4(part.exM);   // exam test poses
  return out;
}

// ---------- markers (effusion, haematoma, bursa, abscess...) ----------
const MK = {effusion:['#e8d26a', 0.42], blood:['#5d0b12', 0.82], pus:['#b3a349', 0.75], bursa:['#7fb2e6', 0.5], edema:['#6aa6d6', 0.28], gas:['#d8e6ee', 0.5], crystal:['#f6f2ff', 0.85], cyst:['#9fd4c0', 0.55], tumor:['#b98f86', 0.97], bone:['#e4d8bd', 1], fibrous:['#cdbdab', 0.9], slough:['#9c8650', 1], ischemia:['#5a6fb0', 0.5], heat:['#ff6a3d', 0.4]};
const seeded = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296; };
/** Colors on a lump: a tumor has bleeding and dead yellow parts, an outgrowth of bone wears a cap of cartilage at its tip. */
function mottle(g, k) { const p = g.attributes.position, C = new Float32Array(p.count * 3), a = new THREE.Color(), q = V(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const n = Math.sin(q.x * 5.3 + 1.4 * Math.sin(q.y * 4.1)) * Math.sin(q.y * 4.6 + 1.2 * Math.sin(q.z * 5.7)) + 0.5 * Math.sin(q.z * 7.3 + q.x * 3.1);
  if (k === 'bone') a.setScalar(0.96 + 0.05 * n); else a.setRGB(1, 1, 1).lerp(new THREE.Color(n > 0 ? '#6b1c20' : '#d8c27a'), 0.75 * sm(0.45, 0.95, Math.abs(n))); C.set([a.r, a.g, a.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
/** A clot or a collection of pus: an uneven lump instead of a ball. */
function clotGeo(q) { const g = new THREE.SphereGeometry(1, 60, 44), p = g.attributes.position, n = V(), w = (a, b, c, f) => Math.sin(a * f + q) * Math.cos(b * f * 1.13 - q * 0.7) + Math.sin(c * f * 0.93 + b * f * 0.4 + q * 1.9); for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i); const k = 0.96 + 0.13 * w(n.x, n.y, n.z, 2.1) + 0.06 * w(n.z, n.x, n.y, 4.7) + 0.025 * w(n.y, n.z, n.x, 10.3); p.setXYZ(i, n.x * k, n.y * k, n.z * k); } g.computeVertexNormals(); return g; }
function addMarker(e, side) {
  const p = find1(e.b, side); if (!p) return;
  const base = e.at?.hip ? (H => H.c.clone().addScaledVector(H.x, e.at.hip[0]).addScaledVector(H.y, e.at.hip[1]).addScaledVector(H.n, e.at.hip[2] || 0))(hipPlane(TOOLS, p, side)) : landmark(p, side, e.at || {f:[0.5,0.5,0.5]});   // at:{hip:[x, y, z]}: from the middle of the head of the femur
  const [col, op] = MK[e.k] || MK.effusion;
  const solid = /blood|pus|tumor|bone|slough/.test(e.k), grain = /crystal|gas/.test(e.k), mat = new THREE.MeshStandardMaterial({color:col, roughness:0.25, transparent:true, opacity:op, depthWrite:false, emissive:new THREE.Color(col).multiplyScalar(0.15)});
  let g;
  if (solid) { g = clotGeo({pus:7, tumor:4, bone:11, slough:19}[e.k] || 2); mat.roughness = {tumor:0.5, bone:0.75, slough:0.55}[e.k] || 0.32; mat.opacity = {pus:0.8, blood:0.94}[e.k] || 1; mat.depthWrite = true; mat.envMap = envMap(); mat.envMapIntensity = e.k === 'bone' ? 0.2 : 0.55; if (e.k === 'blood') mat.color.set('#3f060b'); mat.side = THREE.DoubleSide; if (/tumor|bone/.test(e.k)) mat.emissive.multiplyScalar(0.3); if (/tumor|bone/.test(e.k)) mottle(g, e.k); mat.vertexColors = !!g.attributes.color; onlyInside(mat); }
  else if (grain) { const r = seeded(e.b + e.k), gs = [], q = V(); for (let i = 0; i < 46; i++) { do q.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); while (q.lengthSq() > 1); gs.push(new THREE.SphereGeometry(e.k === 'gas' ? 0.07 + 0.13 * r() * r() : 0.05 + 0.08 * r(), 10, 7).translate(q.x, q.y, q.z)); } g = mergeGeos(gs); mat.depthWrite = true; if (e.k === 'crystal') mat.roughness = 0.8; }
  else { g = new THREE.SphereGeometry(1, 40, 28); if (/heat|edema|ischemia/.test(e.k)) { mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { float so = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a *= 1.5 * so * so; }'); }; mat.customProgramCacheKey = () => 'softglow'; } }   // a soft glow without an edge, not a glass ball
  const m = new THREE.Mesh(g, mat); m.userData = {layer:'fx', mat, op:solid ? mat.opacity : op, pick:true, label:e.label || markerLabel(e.k)};
  m.renderOrder = 5;
  get().fxGroup.add(m); ST.marks.push({m, base, p, r:e.r || [2,2,2], e});
}
const markerLabel = k => ({effusion:'Joint effusion', blood:'Hematoma', pus:'Pus / abscess', bursa:'Inflamed bursa', edema:'Soft tissue edema', gas:'Gas in tissue', crystal:'Crystal deposits', cyst:'Cyst', tumor:'Tumor', fibrous:'Fibrous tissue', slough:'Slough: soft dead tissue', bone:'Extra bone', ischemia:'Ischemic tissue', heat:'Inflammation'})[k] || 'Marker';

// ---------- hardware ----------
let ENV = null;
function envMap() {
  if (ENV) return ENV; const {renderer} = get(); if (!renderer) return null;
  // a small studio: soft walls with a few bright panels, so metal has something to reflect
  const sc = new THREE.Scene(); const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({color:'#3a4048', side:THREE.BackSide})); sc.add(room);
  const panel = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  panel(10, 3, 0, 5.8, 0, '#ffffff'); panel(4, 6, 9.5, 1, 3, '#dfe8ff'); panel(4, 6, -9.5, 1, -2, '#fff2dc'); panel(6, 2, 0, -2, 9.5, '#9aa4b0'); panel(14, 1.2, 0, -5.5, -6, '#20242a');
  const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromScene(sc, 0.02).texture; pm.dispose(); return ENV;
}
const METALC = {ti:'#b8bfc9', ss:'#dde2e8', cocr:'#eef1f5', dark:'#2a2f36'};
// a cut through the body at the row of screws in the spine leaves the metal whole (WHOLE 1)
const WHOLE = {value:0};
const METAL = (c = 'ss', rough = 0.22) => { const m = new THREE.MeshStandardMaterial({color:METALC[c] || c, roughness:rough, metalness:1, envMap:envMap(), envMapIntensity:1.25});
  m.onBeforeCompile = sh => { sh.uniforms.uWhole = WHOLE; sh.fragmentShader = 'uniform float uWhole;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', 'if (uWhole < 0.5) {\n#include <clipping_planes_fragment>\n}'); }; m.customProgramCacheKey = () => 'metal'; return m; };
window.__CUTCAP ||= {kind:m => m.userData.label === 'Bone cement' ? ['organ', 0xdedaca, 0xc4beaa] : m.userData.hw ? false : null, skip:m => ST.cuts.some(c => c.parts?.includes(m.userData.part))};   // no cut faces on metal
const POLY = () => new THREE.MeshStandardMaterial({color:'#f4f2ec', roughness:0.45, metalness:0, envMap:envMap(), envMapIntensity:0.4});
const CARBON = () => new THREE.MeshStandardMaterial({color:'#1b1e22', roughness:0.35, metalness:0.2, envMap:envMap(), envMapIntensity:0.8});
// threaded screw along from->to (from = head end)
function screw(from, to, r = 0.2, label = 'Screw', head = true, c = 'ti') {
  const L = from.distanceTo(to); const prof = [new THREE.Vector2(0, 0)];
  const pitch = Math.max(0.12, r * 0.7); const shank = head ? Math.min(L * 0.15, 1) : 0;
  prof.push(new THREE.Vector2(r * 0.7, 0.05));
  for (let y = shank; y < L - r * 2; y += pitch) { prof.push(new THREE.Vector2(r * 0.72, y)); prof.push(new THREE.Vector2(r * 1.15, y + pitch * 0.5)); }
  prof.push(new THREE.Vector2(r * 0.6, L - r * 1.2)); prof.push(new THREE.Vector2(0.01, L));
  PIECE++; pieceLock = true; const m = hwMesh(new THREE.LatheGeometry(prof, 28), METAL(c, 0.3)); const d = V().subVectors(to, from).normalize(); m.userData.insert = d.clone();
  m.position.copy(from); m.quaternion.setFromUnitVectors(V(0, 1, 0), d); m.userData.label = label;
  if (head) { const hp = [new THREE.Vector2(0, -r * 1.3), new THREE.Vector2(r * 2.1, -r * 1.3), new THREE.Vector2(r * 2.3, -r * 0.7), new THREE.Vector2(r * 1.4, 0), new THREE.Vector2(r * 0.7, 0.05)];
    const h = hwMesh(new THREE.LatheGeometry(hp, 20), METAL(c, 0.25)); h.position.copy(from); h.quaternion.copy(m.quaternion); h.userData.label = label + ' head';
    const sock = hwMesh(new THREE.CylinderGeometry(r * 0.75, r * 0.75, r * 0.5, 6), new THREE.MeshStandardMaterial({color:'#15181c', roughness:0.6})); sock.position.copy(from).addScaledVector(d, -r * 1.2); sock.quaternion.copy(m.quaternion); sock.userData.hw = true; }
  pieceLock = false; return m;
}
// flat strap following a curve (sling straps, harness, velcro)
function ribbon(pts, w, normalHint, mat, label) {
  const cur = new THREE.CatmullRomCurve3(pts); const N = 48; const pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const p = cur.getPoint(i / N), tg = cur.getTangent(i / N); let side = V().crossVectors(tg, normalHint).normalize(); if (side.lengthSq() < 0.1) side = V(1, 0, 0);
    pos.push(...p.clone().addScaledVector(side, w / 2).toArray(), ...p.clone().addScaledVector(side, -w / 2).toArray()); if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return softMesh(g, mat, label);
}
// cross-section of the limb around an axis: distance to the limb's own skin in each direction
function limbRing(c, ax, nb = 28, mx = 9) {
  // pass 1: nearest skin in each direction gives the limb's size; pass 2: outermost skin of this limb only (so nothing pokes through)
  const a = skinArr(); const u = V().crossVectors(ax, Math.abs(ax.z) < 0.9 ? V(0, 0, 1) : V(1, 0, 0)).normalize(), w = V().crossVectors(ax, u).normalize();
  const near = new Array(nb).fill(Infinity), far = new Array(nb).fill(0); const pts = [];
  if (a) for (let i = 0; i < a.length; i += 3) { const qx = a[i] - c.x, qy = a[i+1] - c.y, qz = a[i+2] - c.z; const h = qx * ax.x + qy * ax.y + qz * ax.z; if (Math.abs(h) > 0.9) continue;
    const x = qx * u.x + qy * u.y + qz * u.z, y = qx * w.x + qy * w.y + qz * w.z; const d = Math.hypot(x, y); if (d < 0.8 || d > mx) continue; const b = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * nb) % nb; if (d < near[b]) near[b] = d; pts.push(b, d); }
  const ok = near.filter(isFinite).sort((p, q) => p - q); const med = ok.length ? ok[Math.floor(ok.length / 2)] : 4;
  for (let j = 0; j < pts.length; j += 2) { const b = pts[j], d = pts[j + 1]; const lim = Math.min(mx, (isFinite(near[b]) ? near[b] : med) + 1.2); if (d <= lim && d > far[b]) far[b] = d; }
  const out = far.map((v, i) => v > 0 ? Math.min(med * 1.7, v) : med);
  const raw = out.slice(); for (let k = 0; k < 2; k++) for (let i = 0; i < nb; i++) out[i] = Math.max(raw[i], (out[(i + nb - 1) % nb] + 2 * out[i] + out[(i + 1) % nb]) / 4);
  return {r:out, u, w, med};
}
// a shell that hugs the limb between points along a path (casts, splints, boot liners, brace cuffs)
function conform(path0, pad, arc = [0, 1], nb = 48, round = false) {
  const path = densify(path0);
  const rings = path.map((c, i) => { const ax = V().subVectors(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]).normalize(); const R = {c, ax, ...limbRing(c, ax, nb)};
    if (round) { // a smooth oval around the whole cross-section (rigid shells), centred on the limb rather than the bone
      let cx = 0, cy = 0; R.r.forEach((v, b) => { const a2 = (b + 0.5) / nb * 2 * Math.PI - Math.PI; cx += Math.cos(a2) * v / nb; cy += Math.sin(a2) * v / nb; });
      R.c = c.clone().addScaledVector(R.u, cx).addScaledVector(R.w, cy); const pts = R.r.map((v, b) => { const a2 = (b + 0.5) / nb * 2 * Math.PI - Math.PI; return [Math.cos(a2) * v - cx, Math.sin(a2) * v - cy]; });
      R.r = R.r.map((v, b) => { const a2 = (b + 0.5) / nb * 2 * Math.PI - Math.PI; let m = 0; for (const [x, y] of pts) m = Math.max(m, x * Math.cos(a2) + y * Math.sin(a2)); return m; }); }
    return R; });
  for (let k = 0; k < 4; k++) for (let i = 1; i < rings.length - 1; i++) rings[i].r = rings[i].r.map((v, j) => Math.max(v, (rings[i - 1].r[j] + 2 * v + rings[i + 1].r[j]) / 4));
  for (const R of rings) { const r0 = R.r.slice(); for (let k = 0; k < 3; k++) R.r = R.r.map((v, j) => Math.max(r0[j], (R.r[(j + nb - 1) % nb] + 2 * v + R.r[(j + 1) % nb]) / 4)); }
  const pos = [], idx = [], uv = []; const na = Math.round(nb * (arc[1] - arc[0])) + 1; const closed = arc[1] - arc[0] >= 0.999; let along = 0;
  rings.forEach(({c, r, u, w}, ri) => { if (ri) along += c.distanceTo(rings[ri - 1].c); const circ = 2 * Math.PI * (r.reduce((a, b) => a + b, 0) / nb + pad); for (let j = 0; j < na; j++) { uv.push((j / (na - 1)) * (arc[1] - arc[0]) * circ / 4, along / 4); const t = arc[0] + (arc[1] - arc[0]) * j / (na - 1); const b = Math.round(t * nb) % nb; const ang = t * 2 * Math.PI - Math.PI; const rr = r[b] + pad;
    pos.push(...c.clone().addScaledVector(u, Math.cos(ang) * rr).addScaledVector(w, Math.sin(ang) * rr).toArray()); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < na - 1; j++) { const a0 = i * na + j, a1 = a0 + 1, b0 = a0 + na, b1 = b0 + 1; idx.push(a0, b0, a1, a1, b0, b1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return {g, rings};
}
// resample a path so rings sit about 1 cm apart along a smooth curve
function densify(path) {
  if (path.length < 2) return path; let L = 0; for (let i = 1; i < path.length; i++) L += path[i].distanceTo(path[i - 1]);
  const n = Math.max(path.length, Math.min(60, Math.round(L / 0.9))); if (n <= path.length) return path;
  const cur = new THREE.CatmullRomCurve3(path, false, 'centripetal'); return cur.getSpacedPoints(n - 1);
}
// ---------- cloth and fibreglass textures drawn on a canvas ----------
const TEX = {};
function canvasTex(key, draw, size = 256) {
  if (TEX[key]) return TEX[key]; const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'); draw(x, size);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return TEX[key] = t;
}
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
// fibreglass tape wound in overlapping diagonal turns, with the open knit of the tape
function castTex(col) { return canvasTex('cast' + col, (x, S) => {
  x.fillStyle = col; x.fillRect(0, 0, S, S);
  for (let i = -4; i < 8; i++) { const y = i * S / 4; x.save(); x.translate(0, y); x.transform(1, 0.35, 0, 1, 0, 0);
    const gr = x.createLinearGradient(0, 0, 0, S / 4); gr.addColorStop(0, shade(col, 0.78)); gr.addColorStop(0.12, shade(col, 1.08)); gr.addColorStop(0.85, col); gr.addColorStop(1, shade(col, 0.9)); x.fillStyle = gr; x.fillRect(-10, 0, S + 20, S / 4); x.restore(); }
  x.globalAlpha = 0.28; x.strokeStyle = shade(col, 0.55); x.lineWidth = 1;
  for (let i = 0; i < S; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S * 0.35, S); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - S * 0.35, S); x.stroke(); }
  x.globalAlpha = 0.18; x.fillStyle = '#fff'; for (let i = 0; i < 900; i++) x.fillRect(Math.random() * S, Math.random() * S, 1, 1); }); }
function knitTex() { return canvasTex('knit', (x, S) => { x.fillStyle = '#efece4'; x.fillRect(0, 0, S, S); x.strokeStyle = '#d6d1c4'; x.lineWidth = 1.4;
  for (let i = 0; i < S; i += 8) for (let j = 0; j < S; j += 8) { x.beginPath(); x.moveTo(i, j); x.lineTo(i + 4, j + 7); x.lineTo(i + 8, j); x.stroke(); } }); }
function crepeTex() { return canvasTex('crepe', (x, S) => { x.fillStyle = '#e8d8b6'; x.fillRect(0, 0, S, S); x.strokeStyle = '#cdb88f'; x.lineWidth = 1;
  for (let j = 0; j < S; j += 3) { x.globalAlpha = 0.3 + 0.4 * Math.random(); x.beginPath(); x.moveTo(0, j); for (let i = 0; i <= S; i += 16) x.lineTo(i, j + Math.sin(i * 0.3 + j) * 1.2); x.stroke(); }
  x.globalAlpha = 0.5; x.strokeStyle = '#b8a172'; x.lineWidth = 3; for (let j = 0; j < S; j += S / 2) { x.beginPath(); x.moveTo(0, j + 4); x.lineTo(S, j + 4); x.stroke(); } }); }
function foamTex(col) { return canvasTex('foam' + col, (x, S) => { x.fillStyle = col; x.fillRect(0, 0, S, S); for (let i = 0; i < 2500; i++) { x.fillStyle = Math.random() < 0.5 ? shade(col, 0.85) : shade(col, 1.12); x.globalAlpha = 0.5; x.fillRect(Math.random() * S, Math.random() * S, 2, 2); } }); }
function velcroTex() { return canvasTex('velcro', (x, S) => { x.fillStyle = '#1b1e22'; x.fillRect(0, 0, S, S); x.globalAlpha = 0.35; for (let i = 0; i < 3000; i++) { x.fillStyle = Math.random() < 0.5 ? '#3a3f46' : '#0d0f12'; x.fillRect(Math.random() * S, Math.random() * S, 2, 1); }
  x.globalAlpha = 1; x.strokeStyle = '#5a6068'; x.lineWidth = 3; x.strokeRect(2, 2, S - 4, S - 4); }); }
function lumpy(geo, amt, seed = 1) { const p = geo.attributes.position; const n = V(); for (let i = 0; i < p.count; i++) { n.set(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + amt * (Math.sin(n.x * 3.1 + seed) * Math.cos(n.y * 2.7 - seed) + 0.6 * Math.sin(n.z * 4.3 + n.x)); p.setXYZ(i, n.x * k, n.y * k, n.z * k); } geo.computeVertexNormals(); return geo; }

function hwMesh(geo, mat) { const m = new THREE.Mesh(geo, mat || METAL('ti')); m.name = 'device'; if (!pieceLock) PIECE++; m.userData = {layer:'fx', mat:m.material, hw:true, pick:true, label:'Hardware', piece:PIECE, tx:CURTX}; if (m.material.transparent) m.userData.op = Math.min(0.998, m.material.opacity); get().fxGroup.add(m); ST.hw.push(m); return m; }
function orient(mesh, from, to) { const d = V().subVectors(to, from), L = d.length(); mesh.position.copy(from).addScaledVector(d, 0.5); mesh.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return L; }
function cyl(r, from, to, mat) { const L = from.distanceTo(to); const m = hwMesh(new THREE.CylinderGeometry(r, r, L, 24), mat); orient(m, from, to); return m; }
function surfaceOffset(p, at, dir) {
  const a = p.geo.userData.base || p.geo.attributes.position.array; const fr = boneFrame(p); let best = 0;
  for (let i = 0; i < a.length; i += 3) { const r = V(a[i] - at.x, a[i+1] - at.y, a[i+2] - at.z); if (Math.abs(r.dot(fr.ax)) > 1.2) continue; best = Math.max(best, r.dot(dir)); }
  return best || 1.2;
}
// ---------- a bone opened lengthwise, so the implant inside it is seen (bonecut.js), and the healing of a break ----------
// nail: radius, where it ends, where it goes in, and the part of the bone that is opened (parts of the bone's length)
const NAIL = {femur:[0.52, 0.92, 0.035, 0.13, 0.9], tibia:[0.46, 0.95, 0.012, 0.07, 0.92], humerus:[0.4, 0.88, 0.01, 0.1, 0.87], fibula:[0.17, 0.9, 0.02, 0.1, 0.88], radius:[0.17, 0.92, 0.04, 0.12, 0.88], ulna:[0.18, 0.9, 0.02, 0.12, 0.88], clavicle:[0.16, 0.88, 0.05, 0.12, 0.85]};
const TOOLS = {target:() => txTarget()?.p.clone(), woundAt:() => { const o = ST.scn?.wound && opening(true); return o ? o.c.clone() : null; }, put:(g, mat, label, u) => { const m = softMesh(g, mat, label); Object.assign(m.userData, {wrap:1}, u); return m; }, soft:(...a) => softMesh(...a), hw:(...a) => hwMesh(...a), tube:(...a) => tubeAlong(...a), env:() => envMap(), glass:(c, op) => Object.assign(GLASS(c, op), {envMap:envMap(), envMapIntensity:0.9, roughness:0.08}), plastic:(c, r = 0.45) => new THREE.MeshStandardMaterial({color:c, roughness:r, metalness:0, envMap:envMap(), envMapIntensity:0.45, side:THREE.DoubleSide}), group(f) { PIECE++; pieceLock = true; f(); pieceLock = false; }, view:(d, pts, only) => { (ST.look ||= {})[CURTX] = {d:d.clone().normalize(), pts, only}; }, tint:P => { (ST.tint ||= []).push(...P); }, hide:P => { for (const p of P) if (!p.forceHide) { p.forceHide = true; (ST.gone ||= []).push(p); } },   // aids.js
  /** a ligament, nerve or vessel that is drawn, by its key; hideDrawn takes some away while a treatment is on */
  drawn:key => ST.ligs.find(l => l.key === key) || ST.amb.find(l => l.key === key && l.side === ST.side) || null, hideDrawn:keys => { for (const L of [...ST.ligs, ...ST.amb]) if (keys.includes(L.key) && L.side === ST.side && !L.mesh.userData.off) { L.mesh.userData.off = true; (ST.goneL ||= []).push(L.mesh); } },
  /** nerves and vessels that would hang in front of a repair */
  hideNV(c, R, keep) { for (const L of [...ST.ligs, ...ST.amb]) if (!keep?.test(L.key) && /nerve|artery|vein|vessel/.test(L.mesh.userData.layer) && !L.mesh.userData.off && (L.paths ? L.paths.flat() : L.rings ? L.rings.flat() : L.pts).some((x, i, a) => x.base.distanceTo(c) < R || i && a[i-1].base.clone().lerp(x.base, 0.5).distanceTo(c) < R)) { L.mesh.userData.off = true; (ST.goneL ||= []).push(L.mesh); } },
  worn(kind, scn, base, side) { const b = find1(base, side); return !!b && dress(kind, scn, b, side, boneFrame, wearing(kind, scn, base, side)); },
  frame:p => boneFrame(p), hwMesh:(...a) => hwMesh(...a), softMesh:(...a) => softMesh(...a), METAL:(...a) => METAL(...a), CARBON:() => CARBON(), lumpy, FABRIC:c => FABRIC(c), cyl:(...a) => cyl(...a), screw:(...a) => screw(...a), tubeAlong:(...a) => tubeAlong(...a), ribbon:(...a) => ribbon(...a), lag,
  open:(p, a, b, o) => Object.assign(openBone(p, boneFrame(p), Math.max(0.01, a), Math.min(0.985, b)), o), flat:(ps, at, n, sweep, o) => { const c = cutFlat(ps, at, n, sweep, {cls:p => p.frag?.cls && !p.frag.soft ? p.frag.cls : null}); Object.assign(c, o, {parts:ps}); ST.cuts.push(c); return c; }, look:(d, pts, near) => { (ST.look ||= {})[CURTX] = {d:d.clone().normalize(), pts, near}; if (near) (ST.spot ||= {})[CURTX] = near; }, side:x => { (ST.near ||= {})[CURTX] = x; }, local:() => { (ST.local ||= {})[CURTX] = 1; },
  pivot(p, brk) { const e = ST.effects.find(x => x.kind === 'rigid' && x.p === p); return e ? (brk && e.at || e.pivot).clone() : null; },   // brk: the middle of the break, not the point it turns about
  where(p) { const e = ST.effects.find(x => x.kind === 'rigid' && x.p === p && x.e.fr); if (!e) return null; if (e.e.f != null) return e.e.f; const fr = boneFrame(p); return Math.min(0.99, Math.max(0.01, (e.pivot.clone().sub(fr.c).dot(fr.ax) - fr.lo) / fr.len)); }};   // where a bone is broken, as a part of its length
/** A lag screw: smooth neck, thread only at the far end (both ends when it has no head), hollow for its guide wire. */
function lag(from, to, r, label = 'Lag screw: only its end has a thread, so it pulls the pieces together', headless = false) {
  const L = from.distanceTo(to), d = V().subVectors(to, from).normalize(), T = Math.max(L * 0.28, r * 5), p = [[0.05, 0]], thr = (a, b, w) => { const n = Math.max(2, Math.round((b - a) / (r * 0.85))); for (let i = 0; i < n; i++) { const y = a + (b - a) * i / n; p.push([r * 0.72 * w, y], [r * 1.18 * w, y + (b - a) / n * 0.5]); } };
  if (headless) thr(0.02, L * 0.22, 1.12); else p.push([r * 0.72, 0.02]); p.push([r * 0.72, L * 0.24], [r * 0.72, L - T]); thr(L - T, L - r * 1.4, 1); p.push([r * 0.5, L - r * 0.5], [r * 0.12, L]);
  PIECE++; pieceLock = true; const m = hwMesh(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 28), METAL('ti', 0.28)); m.position.copy(from); m.quaternion.setFromUnitVectors(V(0, 1, 0), d); m.userData.insert = d.clone(); m.userData.label = label; m.userData.travel = Math.min(9, L * 1.1);
  if (!headless) { const h = hwMesh(new THREE.LatheGeometry([[r * 0.35, -r * 1.2], [r * 1.7, -r * 1.2], [r * 1.9, -r * 0.6], [r * 0.9, r * 0.25], [r * 0.72, r * 0.3]].map(q => new THREE.Vector2(...q)), 22), METAL('ti', 0.25)); h.position.copy(from); h.quaternion.copy(m.quaternion); h.userData.label = 'Screw head'; const k = hwMesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.02, 6), new THREE.MeshStandardMaterial({color:'#15181c', roughness:0.6})); k.position.copy(from).addScaledVector(d, -r * 1.21); k.quaternion.copy(m.quaternion); k.userData.label = 'Screw head'; }
  pieceLock = false; return m;
}
function openBone(p, fr, f0, f1, whole) {   // whole: draw no break on the cut face
  const F = whole ? null : p.frag, at = ST.effects.find(e => e.kind === 'rigid' && e.p === p)?.e.f ?? 0.5, lines = [];
  if (F?.cls && !F.soft) { lines.push({f:at, in:(x, y, z) => F.cls(x, y, z) === 0}); if (new Set(F.fragId).size > 2) lines.push({f:at, in:(x, y, z) => F.cls(x, y, z) !== 1}); }
  const c = cutBone(p, fr, f0, f1, {lines}); c.p = p; c.parts = [p]; ST.cuts.push(c); return c;
}
function closeCuts() { for (const c of ST.cuts.splice(0)) c.off(); }
export const cutOpen = () => ST.cuts.length > 0;
/** The labels of this case's treatments, set by ui.js: what is shown follows them. */
export const setLabels = o => { ST.txt = o; };
export const lookFor = k => k === 'repair' ? repairLook(ST.scn || {}) : aidLook(k, ST.scn || {}, ST.txt?.[k]);
/** Spine implants lie beside the midline: where the cut through the body has to be so that the near row of screws is seen (cm from the middle), or null. */
export const spineCut = () => { for (const k of ST.tx) if (ST.near?.[k] != null) return ST.near[k]; return null; };
export const wholeMetal = on => { WHOLE.value = on ? 1 : 0; };
/** Can the injury of this case be shown healing in its right place (a break or a joint out of place)? */
export const canHeal = () => ST.effects.some(e => e.kind === 'rigid') && /fracture|dislocation/.test(ST.scn?.k || '');
/** Healing of the breaks on screen: k 0 (the day of the injury) to 1 (healed bone), null = none. The pieces lie in line, with or without a treatment.
    Bone pressed together by plates or screws heals with hardly any callus. */
export function setHeal(k) {
  if (k == null) { if (ST.heal == null && !ST.healed) return; for (const c of ST.heal || []) c.off(); ST.heal = null; ST.healed = 0; ST.redA = [...ST.tx].some(reduces) ? 0 : 1; for (const e of ST.effects) if (e.p?.frag && e.p.mat.userData.crack) e.p.mat.userData.crack.value = 1; return; }
  const first = !ST.heal; ST.healed = Math.max(k, 1e-3); ST.redA = 0;
  ST.heal ||= ST.effects.filter(e => e.kind === 'rigid' && e.p.frag && /^(femur|tibia|fibula|humerus|radius|ulna|clavicle)$|metacarpal|metatarsal/.test(e.p.base)).map(e => callus(e.p, e.fr, e.e.f ?? 0.5));
  if (first) { for (const c of ST.cuts) c.open(0); setT(ST.t); }
  for (const c of ST.heal) c.set(k, ST.tx.has('plate') || ST.tx.has('screws') ? 0.3 : 1); for (const e of ST.effects) if (e.p?.frag && e.p.mat.userData.crack) e.p.mat.userData.crack.value = 1 - sm(0.45, 0.95, k);
  if (first) applyLayers(); else redraw();
}
/** Puts everything that is still moving in at its final place. */
export function finishTx() { stopAnim(); setT(ST.t); }
// a cannulated nail along a path: slide(k) moves it in along its own track, from k 0 (outside, on its handle) to 1 (seated)
function nailMesh(pts, r) {
  const cu = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cu.getLength(), Q = cu.getSpacedPoints(240), out = Q[0].clone().sub(Q[4]).normalize(), NR = 90, NB = 24, geo = new THREE.BufferGeometry(), pos = new Float32Array((NR + 3) * NB * 3), nor = new Float32Array(pos.length), idx = [];
  const at = f => { if (f <= 0) return Q[0].clone().addScaledVector(out, -f * L); const x = Math.min(239.999, f * 240), i = Math.floor(x); return Q[i].clone().lerp(Q[i + 1], x - i); };
  for (let i = 0; i < NR + 2; i++) for (let j = 0; j < NB; j++) { const a = i * NB + j, b = i * NB + (j + 1) % NB; idx.push(a, b, a + NB, b, b + NB, a + NB); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  const m = hwMesh(geo, METAL('ti', 0.3)); m.frustumCulled = false; const u0 = V().crossVectors(out, V(0, 0, 1)).normalize();
  const bar = hwMesh(new THREE.BoxGeometry(1, 1, 1), METAL('dark', 0.45)), arm = hwMesh(new THREE.BoxGeometry(1, 1, 1), METAL('dark', 0.45)); for (const b of [bar, arm]) { b.userData.label = 'Insertion handle and aiming arm'; b.userData.tool = true; }
  const slide = k => {
    const sh = 1 - k;
    for (let i = 0; i < NR + 3; i++) { const s = i === 0 ? 0 : Math.min(1, (i - 1) / NR), f = s - sh, c = at(f), t = at(f + 0.004).sub(at(f - 0.004)).normalize(), u = u0.clone().addScaledVector(t, -u0.dot(t)).normalize(), w = V().crossVectors(t, u);
      const R = r * (1 + 0.24 * (1 - sm(0.13, 0.2, s))) * (s > 0.97 ? Math.sqrt(Math.max(0, 1 - ((s - 0.97) / 0.03) ** 2)) : 1) * (i === 0 ? 0.5 : i === NR + 2 ? 0 : 1);
      const tip = i === 0 ? -1 : s > 0.97 ? (s - 0.97) / 0.03 : 0;
      for (let j = 0; j < NB; j++) { const an = j / NB * 2 * Math.PI, C = Math.cos(an), D = Math.sin(an), o = (i * NB + j) * 3, x = u.x * C + w.x * D, y = u.y * C + w.y * D, z = u.z * C + w.z * D, n = Math.hypot(1, tip); pos[o] = c.x + x * R; pos[o+1] = c.y + y * R; pos[o+2] = c.z + z * R; nor[o] = (x + t.x * tip) / n; nor[o+1] = (y + t.y * tip) / n; nor[o+2] = (z + t.z * tip) / n; } }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; geo.computeBoundingSphere(); geo.computeBoundingBox();
    const T = at(-sh).addScaledVector(out, 0.8), sd = V(ST.side === 'L' ? 1 : -1, 0, 0.35); sd.addScaledVector(out, -sd.dot(out)).normalize(); const B = V().crossVectors(sd, out), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(sd, out, B)), W = Math.min(9, L * 0.24), H = L * 0.3;
    bar.position.copy(T).addScaledVector(sd, W / 2); bar.scale.set(W, 0.9, 0.9); bar.quaternion.copy(q); arm.position.copy(T).addScaledVector(sd, W).addScaledVector(out, -H / 2 + 0.45); arm.scale.set(0.9, H, 0.9); arm.quaternion.copy(q);
  };
  slide(1); m.userData.slide = slide; return {mesh:m, at, out, L};
}
/** Puts on what is worn on the skin. A sling and everything that holds the elbow go on the bent arm (pose.js). */
function wearing(kind, scn, base, side) {
  const o = S.fine && bentArm(kind, scn, base); if (o && !ST.pose) { ST.pose = armPose(side, boneFrame, o); if (ST.pose) { ST.pose.on = !!S.cover; ST.pose.set(1); if (kind !== 'sling') { const J = ST.pose.J; TOOLS.look(V(J.m * 0.75, 0.12, 1), [J.A.clone().add(V(0, 4, 0)), J.E, ST.pose.map(J.E), ST.pose.map(J.H)]); } } }
  return (g, mat, label, u = {}) => { const m = softMesh(g, mat, label); Object.assign(m.userData, u); if (o && ST.pose && !u.done) ST.pose.wear(m); return m; };
}
function buildHardware(kind, side) {
  const fe = ST.effects.find(e => e.kind === 'rigid' && e.e.fr) || ST.effects.find(e => e.kind === 'rigid');
  const scn = ST.scn; const hb = scn.hwb ? find1(scn.hwb, side) : fe ? fe.p : kind === 'arthro' ? find1(/shoulder/.test(scn.r) ? 'humerus' : 'femur', side) : (txTarget()?.part?.c === 'bone' ? txTarget().part : null); if (kind === 'rods') { implant(kind, scn, hb, side, TOOLS); return; } if (!hb) return;
  if (implant(kind, scn, hb, side, TOOLS)) return;   // implants.js: the bones and joints with a repair of their own
  const fr = boneFrame(hb); const f = scn.hwf ?? (fe && fe.e.f) ?? 0.5; const at = fr.at(f);
  const mk = (s) => fr.at(Math.min(0.98, Math.max(0.02, f + s / fr.len)));
  const dirName = scn.plateDir || 'lat';
  const spanPts = (f0, f1, n = 16) => { const out = []; for (let i = 0; i <= n; i++) out.push(fr.at(f0 + (f1 - f0) * i / n)); return out; };
  if (kind === 'plate') {
    const dir = dirVec(dirName, fr).clone(); const off = surfaceOffset(hb, at, dir) + 0.22;
    const L = Math.min(16, fr.len * 0.55); const nh = Math.max(4, Math.round(L / 1.6)); const W2 = 0.65;
    // plate outline: a strip with scalloped edges and screw holes
    const sh = new THREE.Shape(); sh.moveTo(-L / 2, -W2 * 0.8); const hx = i => -L / 2 + (i + 0.5) * L / nh;
    for (let i = 0; i < nh; i++) { sh.lineTo(hx(i) - L / nh * 0.35, -W2 * 0.78); sh.quadraticCurveTo(hx(i), -W2 * 1.08, hx(i) + L / nh * 0.35, -W2 * 0.78); }
    sh.lineTo(L / 2, -W2 * 0.8); sh.quadraticCurveTo(L / 2 + W2, 0, L / 2, W2 * 0.8);
    for (let i = nh - 1; i >= 0; i--) { sh.lineTo(hx(i) + L / nh * 0.35, W2 * 0.78); sh.quadraticCurveTo(hx(i), W2 * 1.08, hx(i) - L / nh * 0.35, W2 * 0.78); }
    sh.lineTo(-L / 2, W2 * 0.8); sh.quadraticCurveTo(-L / 2 - W2, 0, -L / 2, -W2 * 0.8);
    for (let i = 0; i < nh; i++) { const h = new THREE.Path(); h.absellipse(hx(i), 0, 0.3, 0.26, 0, Math.PI * 2, true); sh.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(sh, {depth:0.32, bevelEnabled:true, bevelThickness:0.06, bevelSize:0.06, bevelSegments:2, curveSegments:10});
    const plate = hwMesh(g, METAL('ti', 0.28)); plate.userData.label = 'Compression plate';
    const mid = at.clone().addScaledVector(dir, off); const side = V().crossVectors(fr.ax, dir).normalize();
    plate.matrix.makeBasis(fr.ax, side, dir).setPosition(mid); plate.matrix.decompose(plate.position, plate.quaternion, plate.scale);
    for (let i = 0; i < nh; i++) { const sx = hx(i); if (Math.abs(sx) < 0.8) continue; const c = fr.at(f + sx / fr.len); const w = surfaceOffset(hb, c, dir); screw(c.clone().addScaledVector(dir, w + 0.62), c.clone().addScaledVector(dir, -w * 0.95), 0.2, 'Bone screw'); }
  } else if (kind === 'nail') {
    // intramedullary nail: follows the marrow canal of this bone; it slides in from the top on its handle, then the locking screws go in
    const hip = hb.base === 'femur' && scn.r === 'hip', P = profile(hb, fr), [r0, end0, top] = NAIL[hb.base] || [0.3, 0.9, 0.03], end = hip ? 0.46 : end0, r = Math.max(0.12, Math.min(r0, P.canal(0.3, 0.7) * 0.96)), pts = [];
    const a0 = P.at(0.24), up = a0.clone().sub(P.at(0.44)).normalize(), h = (0.24 - top) * fr.len / Math.max(0.5, -up.dot(fr.ax)), fwd = hb.base === 'tibia' ? P.row(0.05).R * 0.6 : 0;
    for (let i = 0; i < 6; i++) { const k = 1 - i / 6; pts.push(a0.clone().addScaledVector(up, h * k).addScaledVector(fr.ant, fwd * k * k)); }
    for (let i = 0; i <= 12; i++) pts.push(P.at(0.24 + (end - 0.24) * i / 12));
    PIECE++; pieceLock = true; const N = nailMesh(pts, r), nail = N.mesh; nail.userData.label = 'Intramedullary nail';
    const cap = hwMesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.35, 20), METAL('ti')); cap.position.copy(N.at(0)).addScaledVector(N.out, 0.1); cap.quaternion.setFromUnitVectors(V(0, 1, 0), N.out); cap.userData.label = 'End cap'; cap.userData.last = true; pieceLock = false;
    for (const l of hip ? [0.9] : [0.07, 0.12, 0.93, 0.965]) { const c = N.at(l), d = (l < 0.5 ? fr.lat.clone().addScaledVector(fr.ant, 0.25) : fr.med.clone().addScaledVector(fr.ant, 0.15)); d.addScaledVector(fr.ax, -d.dot(fr.ax)).normalize(); const w = surfaceOffset(hb, c, d), w2 = surfaceOffset(hb, c, d.clone().negate()); screw(c.clone().addScaledVector(d, w + 0.3), c.clone().addScaledVector(d, -w2 - 0.25), 0.2, 'Locking screw'); }
    if (hip) hipScrew(TOOLS, hb, side); else openBone(hb, fr, NAIL[hb.base]?.[3] ?? 0.12, NAIL[hb.base]?.[4] ?? 0.88);
  } else if (kind === 'screws') {
    const d = dirVec(scn.screwDir || 'lat', fr); for (const s2 of [-0.9, 0.9]) { const c = mk(s2); const w = surfaceOffset(hb, c, d) + 0.3; const tilt = d.clone().addScaledVector(fr.ax, s2 * 0.15).normalize();
      screw(c.clone().addScaledVector(tilt, w), c.clone().addScaledVector(tilt, -w * 1.05), 0.3, 'Lag screw'); hwMesh(new THREE.TorusGeometry(0.62, 0.1, 8, 20), METAL('ti')).position.copy(c).addScaledVector(tilt, w - 0.05); }
  } else if (kind === 'kwire') {
    // crossed smooth wires, bent over outside the skin with protective caps
    for (const s2 of [-1, 1]) { const c = mk(s2 * 0.4); const d = V().addScaledVector(fr.lat, s2).addScaledVector(fr.ax, -0.9).normalize(); const ring = limbRing(c, fr.ax); const out = c.clone().addScaledVector(d, ring.med + 1.4);
      cyl(0.08, c.clone().addScaledVector(d, -2.6), out, METAL('ss', 0.2)).userData.label = 'K-wire';
      const bend = out.clone().addScaledVector(fr.ax, -1.6); cyl(0.08, out, bend, METAL('ss', 0.2));
      const capm = hwMesh(new THREE.SphereGeometry(0.42, 16, 12), new THREE.MeshStandardMaterial({color:'#e8742a', roughness:0.5})); capm.position.copy(bend); capm.userData.label = 'Pin cap'; }
  } else if (kind === 'exfix') {
    // half-pins in pairs above and below the break, clamped to two carbon bars
    const d = V().addScaledVector(fr.ant, 0.85).addScaledVector(fr.med, 0.5).normalize(); const side = V().crossVectors(fr.ax, d).normalize(); const outs = [];
    for (const s2 of [-fr.len * 0.32, -fr.len * 0.22, fr.len * 0.22, fr.len * 0.32]) { const c = mk(s2); const w = surfaceOffset(hb, c, d); const o = c.clone().addScaledVector(d, w + 5);
      screw(o, c.clone().addScaledVector(d, -w * 0.7), 0.24, 'Half-pin', false, 'ss'); outs.push(o); }
    const bars = [-0.9, 0.9].map(k => [outs[0].clone().addScaledVector(fr.ax, -2).addScaledVector(side, k).addScaledVector(d, 0.8), outs[3].clone().addScaledVector(fr.ax, 2).addScaledVector(side, k).addScaledVector(d, 0.8)]);
    for (const [p, q] of bars) cyl(0.5, p, q, CARBON()).userData.label = 'Carbon fiber bar';
    for (const o of outs) { const cl = hwMesh(new THREE.BoxGeometry(2.4, 1.1, 1.1), METAL('#8a9099', 0.4)); cl.position.copy(o).addScaledVector(d, 0.5); cl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, fr.ax, d)); cl.userData.label = 'Pin-to-bar clamp';
      const knob = hwMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.8, 16), METAL('dark', 0.5)); knob.position.copy(o).addScaledVector(d, 1.5); knob.quaternion.setFromUnitVectors(V(0, 1, 0), d); }
  } else if (kind === 'arthro') {
    // total hip: tapered stem in the femoral canal, neck, polished ball; cup is added separately
    const head = landmark(hb, side, scn.headAt || {sl:[0.9,1], f:[0.85,0.5,0.5]}); const shaft = fr.at(0.42); const neckBase = fr.at(0.1);
    const ball = hwMesh(new THREE.SphereGeometry(1.9, 40, 28), METAL('cocr', 0.08)); ball.position.copy(head); ball.userData.label = 'Femoral head (ceramic or metal)';
    const L = neckBase.distanceTo(shaft); const prof = [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.25, 0.2), new THREE.Vector2(0.55, L * 0.6), new THREE.Vector2(0.95, L * 0.92), new THREE.Vector2(1.05, L), new THREE.Vector2(0.01, L + 0.1)];
    const stem = hwMesh(new THREE.LatheGeometry(prof, 20), METAL('ti', 0.35)); stem.position.copy(shaft); stem.quaternion.setFromUnitVectors(V(0, 1, 0), V().subVectors(neckBase, shaft).normalize()); stem.scale.set(1, 1, 0.55); stem.userData.label = 'Femoral stem';
    const neck = cyl(0.5, neckBase, head.clone().lerp(neckBase, 0.12), METAL('ti', 0.25)); neck.userData.label = 'Prosthetic neck';
    hb.forceHideFrag = 0; if (hb.frag) ST.hideFrag0 = hb; openBone(hb, fr, 0.13, 0.5, true); TOOLS.look(V(0.05, 0.08, 1), [head.clone().add(V(0, 4, 0)), fr.at(0.5)]);
  } else if ((kind === 'cast' || kind === 'splint') && dress(kind, scn, hb, side, boneFrame, wearing(kind, scn, hb.base, side))) {   // casts.js
  } else if (kind === 'cast' || kind === 'splint') {
    // fibreglass cast or plaster back-slab moulded to the limb, with white padding rolled over each end
    const reg = scn.r || ''; let f0 = 0.08, f1 = 1.0, extra = 0;
    if (/wrist|forearm|hand/.test(reg) || /radius|ulna|scaph/.test(hb.base)) { f0 = 0.12; f1 = 1.0; extra = 2; }
    else if (/elbow|arm/.test(reg)) { f0 = 0.15; f1 = 1.0; extra = 0; }
    else if (/ankle|leg|foot/.test(reg)) { f0 = 0.1; f1 = 1.0; extra = 2; }
    const ext = fr.at(1).addScaledVector(fr.ax, extra); const path = spanPts(f0, 1, 14); if (extra) path.push(fr.at(1).lerp(ext, 0.5), ext);
    const arc = kind === 'splint' ? [0.15, 0.6] : [0, 1];
    const {g} = conform(path, 0.95, arc); const col = kind === 'splint' ? '#efe8d8' : (scn.castCol || '#2f6fd0');
    const tx0 = kind === 'splint' ? crepeTex() : castTex(col);
    const mat = new THREE.MeshStandardMaterial({color:'#ffffff', map:tx0, bumpMap:tx0, bumpScale:0.6, roughness:kind === 'splint' ? 0.95 : 0.6, metalness:0, side:THREE.DoubleSide, envMap:envMap(), envMapIntensity:0.45});
    const m = hwMesh(g, mat); m.userData.hw = false; m.userData.label = kind === 'splint' ? 'Plaster back-slab splint' : 'Fiberglass cast';
    const knit = new THREE.MeshStandardMaterial({color:'#ffffff', map:knitTex(), bumpMap:knitTex(), bumpScale:0.8, roughness:1, side:THREE.DoubleSide});
    for (const ends of [path.slice(0, 2), path.slice(-2).reverse()]) { const r2 = conform([ends[0], ends[0].clone().lerp(ends[1], 0.6)], 0.95, arc); const e2 = hwMesh(r2.g, knit); e2.userData.hw = false; e2.userData.label = 'Cast padding'; }
    if (kind === 'splint') { const r3 = conform(path, 1.0, [0, 1]); const wrap = hwMesh(r3.g, new THREE.MeshStandardMaterial({color:'#ffffff', map:crepeTex(), bumpMap:crepeTex(), bumpScale:0.6, roughness:1, side:THREE.DoubleSide})); wrap.userData.hw = false; wrap.userData.label = 'Crepe bandage'; }
  }
  applyLayers();
}

// ---------- monitors ----------
function monValues(t) {
  const tx = ST.tx.size > 0;
  return ((ST.scn && ST.scn.mon) || []).map(([l, a, b, u, post]) => {
    let v = a + (b - a) * t; if (tx && post !== undefined) v = a + (post - a) * t;
    const dec = Math.abs(b - a) < 5 && !Number.isInteger(a + b) ? 1 : Math.abs(b) < 10 && !Number.isInteger(b) ? 1 : 0;
    return {l, v:v.toFixed(dec), u, warn:(b > a ? v > a + (b - a) * 0.55 : v < a + (b - a) * 0.55) && !(tx && post !== undefined && Math.abs(post - a) < Math.abs(b - a) * 0.4)};
  });
}

// ---------- main update ----------
function dispK(t) { const red = [...ST.tx].some(reduces); return t * (red ? ST.redA : 1); }
export function setT(t) {
  ST.t = t; const k = dispK(t), out = V();
  for (const p of ST.touched) { const g = p.geo; g.attributes.position.array.set(g.userData.base); g.attributes.normal.array.set(g.userData.nbase); }
  const needNormals = new Set();
  for (const e of ST.effects) {
    if (e.kind === 'rigid') {
      for (const [q, m] of e.moving) {
        const a = q.geo.attributes.position.array, n = q.geo.attributes.normal.array, b = q.geo.userData.base, nb = q.geo.userData.nbase;
        if (typeof m === 'number') { rigidApply(e.xfs[0], k * m, a, n, b, nb, null); }
        else rigidApply(null, k, a, n, b, nb, q.frag, ST.hideFrag0 === q && ST.tx.has('arthro'));
      }
      const MX = [null, xfAt(e.xfs[0], k), ...(e.p.frag ? e.p.frag.xfs.slice(2).map(x => x && xfAt(x, k)) : [])];
      for (const s of e.soft) {
        const a = s.p.geo.attributes.position.array, b = s.p.geo.userData.base; const fg = s.fg;
        for (let i = 0; i < s.w.length; i++) { const w = s.w[i]; if (!w) continue; const m = MX[!e.p.frag || !e.p.frag.xfs[fg[i]] ? 1 : fg[i]], j = i * 3, x = b[j], y = b[j+1], z = b[j+2];
          a[j] += (m[0]*x + m[1]*y + m[2]*z + m[3] - x) * w; a[j+1] += (m[4]*x + m[5]*y + m[6]*z + m[7] - y) * w; a[j+2] += (m[8]*x + m[9]*y + m[10]*z + m[11] - z) * w; }
        needNormals.add(s.p);
      }
    } else if (e.kind === 'tear') {
      const p = e.p, T = p.tear, a = p.geo.attributes.position.array, b = p.geo.userData.base; const n = a.length / 3;
      const tx = ST.tx.has('repair') ? 0.05 : 1; const gap = T.gap * t * tx;
      for (let tr = 0; tr < n; tr += 3) {
        const cx = (b[tr*3]+b[tr*3+3]+b[tr*3+6])/3, cy = (b[tr*3+1]+b[tr*3+4]+b[tr*3+7])/3, cz = (b[tr*3+2]+b[tr*3+5]+b[tr*3+8])/3;
        const r = V(cx - T.P.x, cy - T.P.y, cz - T.P.z), s = r.dot(T.ax), u = r.dot(T.U);
        const radius = 3; if (T.part < 1 && u < (1 - 2 * T.part) * radius) continue;
        const sg = s < 0 ? -1 : 1; const end = sg < 0 ? (T.f * T.len) : ((1 - T.f) * T.len); const k2 = Math.max(0, 1 - Math.abs(s) / Math.max(end, 1));
        for (let v = tr; v < tr + 3; v++) { const kk = gap * k2 * k2 * 0.5 + gap * 0.5 * (Math.abs(s) < 1.5 ? 1 : k2); a[v*3] += T.ax.x * sg * kk; a[v*3+1] += T.ax.y * sg * kk; a[v*3+2] += T.ax.z * sg * kk;
          if (Math.abs(s) < 3) { const bulge = 0.35 * t * tx * (1 - Math.abs(s) / 3); a[v*3] += (b[v*3] - T.c.x) * bulge * 0.08; a[v*3+2] += (b[v*3+2] - T.c.z) * bulge * 0.08; } }
      }
      p.mat.color.copy(p.mat.userData.base).lerp(new THREE.Color(p.hlCol), 0.55 * t);
    } else if (e.kind === 'swell') {
      const p = e.p, a = p.geo.attributes.position.array, nb = p.geo.userData.nbase; const rel = ST.tx.has('fasciotomy') ? 0.35 : ST.tx.size ? 0.5 : 1;
      const amt = p.sw.a * t * rel; for (let i = 0; i < a.length; i++) a[i] += nb[i] * amt;
      p.mat.color.copy(p.mat.userData.base).lerp(p.sw.col, 0.75 * t * rel); needNormals.add(p);
    } else if (e.kind === 'color') {
      e.p.mat.color.copy(e.p.mat.userData.base).lerp(e.col, e.k * t * (ST.tx.size ? 0.4 : 1));
    } else if (e.kind === 'wedge') {
      const p = e.p, a = p.geo.attributes.position.array, b = p.geo.userData.base, bb = p.box; const yc = (bb.min.y + bb.max.y) / 2, zmin = bb.min.z, zmax = bb.max.z, xc = (bb.min.x + bb.max.x) / 2;
      const kk = e.k * t * (ST.tx.has('kypho') ? 0.35 : 1);
      for (let i = 0; i < a.length; i += 3) {
        const za = (b[i+2] - zmin) / (zmax - zmin); // 0 posterior .. 1 anterior
        let f = e.burst ? 1 : e.chance ? 0 : sm(0.25, 1, za);
        a[i+1] = yc + (b[i+1] - yc) * (1 - kk * f);
        if (e.burst) { a[i] = xc + (b[i] - xc) * (1 + kk * 0.35); if (za < 0.45 && za > 0.2) a[i+2] = b[i+2] - kk * 1.2 * (0.45 - za) * 4; else a[i+2] = b[i+2] + (za - 0.5) * kk * 0.8; }
        if (e.chance) { if (za < 0.6) a[i+1] = b[i+1] + kk * 1.6 * (0.6 - za) * (b[i+1] > yc ? 1 : -0.3); }
      }
      needNormals.add(p);
    }
  }
  for (const p of needNormals) p.geo.computeVertexNormals();
  for (const p of ST.touched) { const g = p.geo; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); }
  for (const L of ST.ligs) rebuildDrawn(L, t);
  for (const L of ST.amb) {   // body-wide structures only need rebuilding when their bones move
    const ex = S.explode || 0, ps = L._ps || (L._ps = [...new Set((L.paths ? L.paths.flat() : L.rings ? L.rings.flat() : L.pts).map(x => x.p))]);
    if (L._built && L._ex === ex && !ps.some(p => ST.touched.has(p) || p.exDirty)) continue; L._ex = ex; L._built = 1; rebuildDrawn(L, t); }
  const inside = ST.cuts.some(c => c.sect);
  for (const M of ST.marks) { M.m.userData.off = !!(inside && ST.scn.sect.spots && !M.e.out); const s = Math.max(0.001, t * (ST.tx.size && M.e.tx !== false ? 0.35 : 1)); M.m.position.copy(xfPoint(M.base, M.p, t)); M.m.scale.set(M.r[0] * s, M.r[1] * s, M.r[2] * s); }
  setSpots(ST.spots, t * (ST.tx.size && ST.scn?.sect?.tx !== false ? 0.35 : 1));
  for (const m of ST.hw) if (m.userData.rides) ride(m, t);
  for (const c of ST.cuts) for (const f of c.faces || []) if (f.userData.rides) ride(f, t);
  emit('mon', monValues(t));
  redraw();
  if (ST.pose && ST.touched.has(S.parts.find(p => p.c === 'skin'))) ST.pose.fresh();   // the skin was written again: bend the arm again
}
/** A fragment's movement at stage k as twelve numbers (rotation about its pivot, then the shift), worked out once for all its points. */
function xfAt(xf, k) {
  const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().slerp(xf.q, k)).elements, p = xf.pivot, d = xf.d;
  return [m[0], m[4], m[8], p.x + d.x * k - m[0] * p.x - m[4] * p.y - m[8] * p.z, m[1], m[5], m[9], p.y + d.y * k - m[1] * p.x - m[5] * p.y - m[9] * p.z, m[2], m[6], m[10], p.z + d.z * k - m[2] * p.x - m[6] * p.y - m[10] * p.z];
}
function rigidApply(xf, k, a, n, b, nb, frag, hide0) {
  const M = frag ? frag.xfs.map(x => x && xfAt(x, k)) : [xfAt(xf, k)], nv = a.length / 3;
  for (let i = 0; i < nv; i++) {
    const f = frag ? frag.fragId[i] : 0, j = i * 3; if (frag && f === 0) { if (hide0) a[j] = a[j+1] = a[j+2] = 0; continue; }
    const m = M[f], x = b[j], y = b[j+1], z = b[j+2], u = nb[j], v = nb[j+1], w = nb[j+2];
    a[j] = m[0]*x + m[1]*y + m[2]*z + m[3]; a[j+1] = m[4]*x + m[5]*y + m[6]*z + m[7]; a[j+2] = m[8]*x + m[9]*y + m[10]*z + m[11];
    n[j] = m[0]*u + m[1]*v + m[2]*w; n[j+1] = m[4]*u + m[5]*v + m[6]*w; n[j+2] = m[8]*u + m[9]*v + m[10]*w;
  }
}

export function clear() { restore(); ST.nvHi = []; ST.scn = null; ST.tx.clear(); ST.hideFrag0 = null; addAllLigs(); applyLayers(); redraw(); }
export function load(scn, side) {
  if (!GRID) buildGrid();
  restore(); ST.tx.clear(); ST.hideFrag0 = null; ST.scn = scn; ST.side = side; ST.nvHi = [];
  for (const e of scn.fx || []) {
    if (e.fr || e.dis) rigidEffect({...e, b:e.fr || e.dis, fr:!!e.fr}, side);
    else if (e.tear) tearEffect({...e, m:e.tear}, side);
    else if (e.swell) swellEffect({...e, m:[].concat(e.swell)}, side);
    else if (e.col) colorEffect({...e, m:[].concat(e.col), col:e.c}, side);
    else if (e.wedge) wedgeEffect({...e, b:e.wedge}, side);
    else if (e.mark) addMarker({...e, b:e.mark}, side);
    else if (e.lt) for (const [key, g] of Object.entries(e.lt)) levelTear(key, g, e.lv, side);
    else if (e.lig) for (const [key, g] of Object.entries(e.lig)) { const L = addDrawn(key, side, 'lig'); if (L) L.g = g; }
    else if (e.nv) for (const key of [].concat(e.nv)) { if (NV_ALIAS[key] && NV[NV_ALIAS[key]]) { ST.nvHi.push({key:NV_ALIAS[key], side}); continue; } if (key === 'cord') { ST.nvHi.push({key, side:'M'}); continue; } const L = addDrawn(key, side, 'nv'); if (L) { L.mesh.userData.mat.emissive = new THREE.Color(L.spec.col).multiplyScalar(0.45); } }
  }
  for (const key of scn.ligs || []) if (!ST.ligs.find(l => l.key === key)) addDrawn(key, side, 'lig');
  addAllLigs(); if (scn.old) buildOld(); section();
  if (scn.stump) { const E = stump(scn.stump, side, touch), sc = softMesh(E.scar, new THREE.MeshStandardMaterial({color:'#b06a5c', roughness:0.6}), 'Healed scar'); sc.userData.layer = 'skin'; get().fxGroup.add(sc);   // nerves and vessels that ran on into the lost part
    for (const L of [...ST.amb, ...ST.ligs]) if (L.side === side && (L.paths ? L.paths.flat() : L.rings ? L.rings.flat() : L.pts).some(x => x.base.y < E.y + 3 && x.base.x * sc.geometry.attributes.position.array[0] > 0)) L.mesh.userData.off = true; } for (const c of ST.cuts) c.open(1);
  applyLayers(); setT(ST.t);
}
// every drawn ligament on both sides, so the Ligaments layer shows the whole body (the scenario's own ones keep their injury)
export function addAllLigs() {
  const all = [...Object.entries(LIG).map(([k, v]) => [k, v, 'lig']), ...Object.entries(NV).filter(([k, v]) => v && (v.amb || k === 'cord')).map(([k, v]) => [k, v, 'nv'])];
  for (const [key, v, kind] of all) for (const side of (v && (v.m || v.spine)) ? ['M'] : ['L', 'R']) {
    if (!v || v.part || ST.ligs.some(l => l.key === key && l.side === side) || ST.amb.some(l => l.key === key && l.side === side)) continue;
    let L; try { L = addDrawn(key, side, kind, true); } catch (e) { console.warn('drawn structure', key, side, e); continue; }
    if (L) { L.mesh.userData.amb = true; L.mesh.userData.bones = [...new Set((L.paths ? L.paths.flat() : L.rings ? L.rings.flat() : L.pts).map(x => x.p.id))]; }
  }
  // highlight the scenario's own nerves and vessels on the body-wide drawing
  for (const h of ST.nvHi || []) { const L = ST.amb.find(l => l.key === h.key && (l.side === h.side || l.side === 'M')); if (!L) continue;
    L.mesh.userData.mat.emissive = new THREE.Color(L.spec.col).multiplyScalar(0.55); L.mesh.userData.hi = true; if (!ST.ligs.includes(L)) ST.ligs.push(L); }
  applyLayers(); setT(ST.t);
}
on('explode', () => setT(ST.t));

// ---------- treatment visuals (second set) ----------
const FABRIC = c => new THREE.MeshStandardMaterial({color:c, roughness:0.9, metalness:0, side:THREE.DoubleSide});
const GLASS = (c, op = 0.45) => new THREE.MeshStandardMaterial({color:c, roughness:0.15, metalness:0, transparent:true, opacity:op, depthWrite:false, side:THREE.DoubleSide});
function softMesh(geo, mat, label) { const m = hwMesh(geo, mat); m.userData.hw = false; m.userData.label = label || 'Treatment'; return m; }
// where the treatment is aimed: first marker, else fracture site, tear, ligament, swollen or highlighted tissue
function txTarget() {
  const t = ST.t;
  if (ST.marks.length) { const M = ST.marks[0]; return {p:xfPoint(M.base, M.p, t), part:M.p}; }
  const fe = ST.effects.find(e => e.kind === 'rigid' && e.e.fr);
  if (fe) { const fr = boneFrame(fe.p); return {p:fr.at(fe.e.f ?? 0.5), part:fe.p}; }
  const te = ST.effects.find(e => e.kind === 'tear'); if (te) return {p:te.p.tear.P.clone(), part:te.p};
  if (ST.ligs.length) { const L = ST.ligs[0]; const P = L.pts.map(x => xfPoint(x.base, x.p, t)); return {p:P[0].clone().lerp(P[P.length - 1], 0.5), part:L.pts[0].p}; }
  const we = ST.effects.find(e => e.kind === 'wedge' || e.kind === 'swell' || e.kind === 'color' || e.kind === 'rigid');
  if (we) return {p:we.p.box.getCenter(V()), part:we.p};
  return null;
}
// where the camera should look: the joint for a dislocation, the break for a fracture, else the treatment target
export function injuryCenter() {
  if (ST.scn?.look) { const p = find1(ST.scn.look, 'M') || find1(ST.scn.look, ST.side); if (p) return p.box.getCenter(V()); }   // look: the bone to aim the camera at
  const d = ST.effects.find(e => e.kind === 'rigid' && !e.e.fr && e.pivot);
  const f = ST.effects.find(e => e.kind === 'rigid' && e.e.fr);
  if (f) { const fr = boneFrame(f.p); return f.e.f != null ? fr.at(f.e.f) : f.at ? f.at.clone() : fr.at(0.5); }
  if (d) return d.pivot.clone();
  const w = ST.effects.filter(e => e.kind === 'wedge'); if (w.length) { const c = V(); w.forEach(e => c.add(e.p.box.getCenter(V()))); return c.multiplyScalar(1 / w.length); }
  const T = txTarget(); return T ? T.p.clone() : null;
}
// ---------- the opening in the muscles over a break or a dislocated joint (opening.js) ----------
const OPEN = {thigh:[8.5, 4.4], arm:[7, 3.5], leg:[7.5, 3.4], forearm:[6.5, 3], hip:[7.5, 6], shoulder:[6.6, 6], elbow:[6, 4.4], knee:[7, 5.4], wrist:[5, 3.6], ankle:[5.8, 4.8], hand:[3.6, 2.6], foot:[5, 3.4], pelvis:[14, 10.5], chest:[9.5, 8.5], tlspine:[9, 5.5], cspine:[6.5, 4.8], head:[7, 6]};
/** The oval that shows this injury, long enough for the implants on screen, or null when nothing needs to be opened. */
export function opening() {   // a case can say open: false, give its own size, or bed: how deep the opening goes
  const I = ST.scn && incision(ST.scn, ST.side, ST.tx); if (I) { const fr = boneFrame(find1(I.b[0], ST.side)), mm = ST.side === 'L' ? 1 : -1; return {c:fr.at(I.b[1]), a:fr.ax.clone(), l:I.l, w:I.w, z:I.z, blood:0, arm:/^forearm$/.test(ST.scn.r), nv:false, dir:V(-mm * I.d[0], I.d[1], I.d[2]).normalize(), rag:0.3, raw:4, keep:1, flare:0, far:14}; }   // a compartment opened by a long cut in the skin
  const s = ST.scn, z = s && (s.open || OPEN[s.view || s.r]); if (!z || s.open === false) return null;
  const far = [...ST.tx].map(k => ST.spot?.[k]).find(Boolean); if (far) return {c:far.c.clone(), a:V(0, 1, 0), l:OPEN[far.r][0], w:OPEN[far.r][1], z:-0.4};   // the repair lies far from the break (screws at the ankle for a break below the knee)
  const c = injuryCenter(); if (!c) return null;
  const f = ST.effects.find(e => e.kind === 'rigid' && e.e.fr), on = f ? f.p : ST.tx.has('arthro') ? find1(/shoulder/.test(s.r) ? 'humerus' : 'femur', ST.side) : null, back = ST.tx.has('rods') && ST.near?.rods == null, fr = on && /^(femur|tibia|fibula|humerus|radius|ulna|clavicle)$/.test(on.base) ? boneFrame(on) : null, a = fr ? fr.ax.clone() : V(0, 1, 0);
  let [l, w] = z; const hw = ST.hw.filter(m => m.userData.hw !== false && !/cap$|clamp|bar$/i.test(m.userData.label || ''));
  if (hw.length && (fr || back) && ![...ST.tx].some(k => ST.local?.[k])) { let lo = -0.6 * l, hi = 0.6 * l; const b = new THREE.Box3(); for (const m of hw) { if (m.userData.at0) b.copy(m.userData.at0); else { m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox).applyMatrix4(m.matrix.compose(m.position, m.quaternion, m.scale)); } for (const p of [b.min, b.max]) { const d = p.clone().sub(c).dot(a); lo = Math.min(lo, d); hi = Math.max(hi, d); } }
    const more = ST.tx.has('arthro') ? 3.4 : back ? 3 : 1.5; if (hi - lo + 2 * more > 2 * l) { l = (hi - lo) / 2 + more; c.addScaledVector(a, (hi + lo) / 2); } }
  const flat = ST.cuts.filter(c => c.n), W = s.wound && ![...ST.tx].some(reduces) && !ST.healed ? s.wound : null, m = ST.side === 'L' ? 1 : -1;   // wound: an open wound that stays in its place, {d: where it faces (for the right side), l, w: half length and width, at: how far along the broken bone, k: 1 torn open, 2 pressure injury, 3 flesh-eating infection}
  if (flat.length === 1 && flat[0].sect) c.copy(flat[0].at);
  const along = !hw.length && ST.cuts.find(q => q.mid); if (along) { c.copy(along.mid); a.copy(along.ax); }   // the opening goes as deep as the middle of the opened bone
  if (W) { if (W.at != null) c.copy(boneFrame(on).at(W.at)); [l, w] = [W.l, W.w]; }
  return {c, a, l, w, blood:ST.scn.k === 'fracture' && !ST.tx.size && !ST.healed ? 0.85 : 0, z:s.bed ?? -0.4, arm:/^(shoulder|arm|elbow|forearm|wrist|hand)$/.test(s.r), nv:!(s.nv === false || /^hip$/.test(s.view || s.r) && !s.fx?.some(e => e.nv)), pl:flat.length === 1 ? flat[0] : null, ...(W && {dir:V(-m * W.d[0], W.d[1], W.d[2]).normalize(), rag:W.k > 1 ? 1.8 : 3.2, raw:W.k || 1, ...(ST.tx.has('drain') && {raw:4, rag:1.1, l:l + 0.6, w:w + 0.5})})};
}
// The solid skin wears neutral shorts (core.js paints them). Once, before anything else uses the skin: the front between the thighs is laid flat under them,
// and each point learns which limb it belongs to (geo.userData.limb: 1 right arm, 2 left arm, 0 the rest).
function modest() {
  const sk = S.parts.find(p => p.c === 'skin'), a = sk.geo.attributes.position.array, limb = limbs(sk.geo), cl = new Float32Array(limb.length);
  for (let i = 0; i < a.length; i += 3) { const y = a[i+1]; if (Math.abs(a[i]) < 5.6 && y > 58 && y < 80.5) a[i+2] = Math.min(a[i+2], 13.4 + 3.2 * sm(69, 80, y)); cl[i/3] = limb[i/3] ? 0 : 1; }
  const ao = sk.geo.attributes.ao?.array || new Float32Array(limb.length).fill(1);   // the baked shade between arm and body would stay on an arm that has moved away, and the toenails carry stains of it
  for (let i = 0; i < limb.length; i++) { const x = Math.abs(a[i*3]), y = a[i*3+1]; if (limb[i] || x > 9 && y > 55 && y < 136) ao[i] = 0.68 + 0.32 * ao[i]; else if (y < 4) ao[i] = Math.max(ao[i], 0.72); }
  sk.geo.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); sk.geo.setAttribute('aCloth', new THREE.BufferAttribute(cl, 1)); sk.geo.setAttribute('aAt', new THREE.BufferAttribute(a.slice(), 3));   // aAt: the place on the healthy body, for brows, lips, hair and shorts
  sk.geo.attributes.position.needsUpdate = true; sk.geo.computeVertexNormals();
}
/** Which arm each skin point belongs to, by the nearest bone. */
function limbs(geo) {
  if (!GRID) buildGrid(); const G = GRID, a = geo.attributes.position.array, ix = geo.index.array, n = a.length / 3, limb = new Uint8Array(n);
  for (let v = 0; v < n; v++) { const x = a[v*3], y = a[v*3+1], z = a[v*3+2]; if (Math.abs(x) < 9 || y < 55 || y > 148) continue;
    const ci = Math.floor((x - G.X0) / CELL), cj = Math.floor((y - G.Y0) / CELL), ck = Math.floor((z - G.Z0) / CELL); let best = 1e18, own = -1;
    for (let r = 0; r <= 7; r++) { for (let i = Math.max(0, ci - r); i <= Math.min(G.NX - 1, ci + r); i++) for (let j = Math.max(0, cj - r); j <= Math.min(G.NY - 1, cj + r); j++) { const edge = Math.abs(i - ci) === r || Math.abs(j - cj) === r; for (let k = ck - r; k <= ck + r; k += edge || !r ? 1 : 2 * r) { if (k < 0 || k >= G.NZ) continue; const c = (i * G.NY + j) * G.NZ + k; for (let t = G.start[c]; t < G.start[c+1]; t++) { const q = G.items[t], d = (G.P[q*3] - x) ** 2 + (G.P[q*3+1] - y) ** 2 + (G.P[q*3+2] - z) ** 2; if (d < best) { best = d; own = q; } } } }
      if (best < (r * CELL) ** 2) break; }
    const p = G.owner[own]; if (p?.chain?.limb === 'arm' && p.chain.o > 0 || /of hand|finger|thumb/.test(p?.base)) limb[v] = x > 0 ? 2 : 1; }
  // below the armpit the arm hangs free: everything that is connected with the forearm there belongs to it, however near the ribs are
  const nb = Array.from({length:n}, () => []); for (let t = 0; t < ix.length; t++) { const i = ix[t], j = ix[t % 3 === 2 ? t - 2 : t + 1]; nb[i].push(j); nb[j].push(i); } geo.userData.next = nb;
  for (const me of [1, 2]) { const st = [], seen = new Set(); for (let v = 0; v < n; v++) if (limb[v] === me && a[v*3+1] > 84 && a[v*3+1] < 96) { st.push(v); seen.add(v); } while (st.length) for (const j of nb[st.pop()]) if (!seen.has(j) && a[j*3+1] > 84 && a[j*3+1] < 117) { seen.add(j); st.push(j); } let mid = false; for (const v of seen) if (Math.abs(a[v*3]) < 12) mid = true; if (!mid) for (const v of seen) limb[v] = me; }
  // small islands (thigh skin that happens to lie nearest to a finger) go to what surrounds them
  const up = new Int32Array(n).map((_, i) => i), root = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }, size = new Map(), other = new Map();
  for (let t = 0; t < ix.length; t++) { const i = ix[t], j = ix[t % 3 === 2 ? t - 2 : t + 1]; if (limb[i] === limb[j]) up[root(i)] = root(j); }
  for (let i = 0; i < n; i++) size.set(root(i), (size.get(root(i)) || 0) + 1);
  for (let t = 0; t < ix.length; t++) { const i = ix[t], j = ix[t % 3 === 2 ? t - 2 : t + 1]; if (limb[i] !== limb[j]) for (const [u, v] of [[i, j], [j, i]]) if (size.get(root(u)) < 400 && size.get(root(v)) > 900) other.set(root(u), limb[v]); }
  for (let i = 0; i < n; i++) if (other.has(root(i))) limb[i] = other.get(root(i));
  geo.userData.limb = limb; return limb;
}
let flat = false;
on('layers', () => { if (!flat && S.parts.length) { flat = true; modest(); } ST.pose?.show(!!S.cover, ST.hw); });   // the bent arm is seen only under whole skin
function skinArr() { const sk = S.parts.find(p => p.c === 'skin'); return sk ? sk.geo.attributes.position.array : null; }
// furthest skin point along a ray (the skin surface over the target)
function skinHit(from, dir) {
  const a = skinArr(); let best = -1; if (!a) return from.clone().addScaledVector(dir, 5);
  for (let i = 0; i < a.length; i += 3) { const r = V(a[i] - from.x, a[i+1] - from.y, a[i+2] - from.z); const d = r.dot(dir); if (d <= 0 || d > 25) continue; if (r.addScaledVector(dir, -d).lengthSq() < 2.2) best = Math.max(best, d); }
  return from.clone().addScaledVector(dir, best > 0 ? best : 5);
}
// skin radius around an axis through c (limb thickness)
function limbRadius(c, ax, mx = 7.5) {
  const a = skinArr(); let r = 0; if (!a) return 5;
  for (let i = 0; i < a.length; i += 3) { const q = V(a[i] - c.x, a[i+1] - c.y, a[i+2] - c.z); const h = q.dot(ax); if (Math.abs(h) > 1) continue; const rr = q.addScaledVector(ax, -h).length(); if (rr < mx && rr > r) r = rr; }
  return Math.max(2.5, Math.min(r, mx));
}
function outDir() { const s = ST.scn || {}; return s.dir === 'back' ? V(0, 0, -1) : V(0, 0, 1); }
function band(c, ax, r, h, mat, label) { const m = softMesh(new THREE.CylinderGeometry(r, r, h, 36, 1, true), mat, label); m.position.copy(c); m.quaternion.setFromUnitVectors(V(0, 1, 0), ax); return m; }
function tubeAlong(pts, r, mat, label) { const c = new THREE.CatmullRomCurve3(pts); return softMesh(new THREE.TubeGeometry(c, 40, r, 8, false), mat, label); }
function limbAxis(part) { if (!part || part.c !== 'bone') return V(0, 1, 0); const ax = boneFrame(part).ax.clone(); return Math.abs(ax.y) > 0.6 ? ax : V(0, 1, 0); }
function ivLine(color, label, side) {
  const os = side === 'L' ? 'R' : 'L'; const mc = find1('third metacarpal bone', os); if (!mc) return;
  const p = landmark(mc, os, {f:[0.5,0.6,0]}); const sg = os === 'L' ? 1 : -1;
  const tip = p.clone().add(V(0, 0, -0.6)); const hub = tip.clone().add(V(0, 1.6, -0.8));
  cyl(0.08, tip, hub); softMesh(new THREE.BoxGeometry(0.9, 0.6, 1.2), FABRIC('#e9ecef'), 'Dressing').position.copy(tip).add(V(0, 0.6, -0.4));
  const bag = hub.clone().add(V(sg * 14, 48, -6));
  tubeAlong([hub, hub.clone().add(V(sg * 3, 12, -4)), bag.clone().add(V(0, -18, 0)), bag.clone().add(V(0, -6, 0))], 0.09, GLASS('#dfe9f0', 0.7), 'IV line');
  const b = softMesh(new THREE.BoxGeometry(6, 10, 2.2), GLASS(color, 0.6), label); b.position.copy(bag);
}
function buildTx2(kind, side) {
  const T = txTarget(); const scn = ST.scn || {}; if (aid(kind, scn, side, ST.txt?.[kind], TOOLS)) return;   // aids.js
  if (kind === 'inject') {
    if (!T) return; const d = outDir().add(V(side === 'L' ? 0.35 : -0.35, 0.25, 0)).normalize(); const sk = skinHit(T.p, d);
    const tip = T.p.clone().addScaledVector(d, 0.3); cyl(0.05, tip, sk.clone().addScaledVector(d, 1.5));
    const b0 = sk.clone().addScaledVector(d, 1.5), b1 = sk.clone().addScaledVector(d, 6.5);
    cyl(0.12, b0, b0.clone().addScaledVector(d, 0.6), new THREE.MeshStandardMaterial({color:'#3a7bd5', roughness:0.4}));
    const barrel = cyl(0.48, b0.clone().addScaledVector(d, 0.6), b1, GLASS('#eef4f7', 0.5)); barrel.userData.label = 'Syringe';
    cyl(0.4, b0.clone().addScaledVector(d, 1), b0.clone().addScaledVector(d, 3), GLASS('#f2f2e6', 0.8));
    cyl(0.12, b1, b1.clone().addScaledVector(d, 2.5), new THREE.MeshStandardMaterial({color:'#e8e8e8'}));
    cyl(0.7, b1.clone().addScaledVector(d, 2.5), b1.clone().addScaledVector(d, 2.7), new THREE.MeshStandardMaterial({color:'#e8e8e8'}));
  } else if (kind === 'arthroscopy') {
    if (!T) return; const lat = V(side === 'L' ? 1 : -1, 0, 0);
    [0.55, -0.55].forEach((k, i) => {
      const d = outDir().addScaledVector(lat, k).add(V(0, -0.15, 0)).normalize(); const sk = skinHit(T.p, d); const end = sk.clone().addScaledVector(d, 4);
      cyl(i ? 0.14 : 0.22, T.p.clone().addScaledVector(d, 0.4), end).userData.label = i ? 'Arthroscopic probe' : 'Arthroscope (camera)';
      if (!i) { const cam = hwMesh(new THREE.BoxGeometry(1.4, 1.4, 3), new THREE.MeshStandardMaterial({color:'#2b3440', roughness:0.5})); orient(cam, end, end.clone().addScaledVector(d, 3)); cam.scale.set(1, 3 / 3, 1); cam.userData.label = 'Camera head';
        tubeAlong([end.clone().addScaledVector(d, 1.5), end.clone().addScaledVector(d, 3).add(V(0, 4, 0)), end.clone().addScaledVector(d, 6).add(V(0, 8, 0))], 0.15, new THREE.MeshStandardMaterial({color:'#222'}), 'Light cable'); }
      else cyl(0.35, end, end.clone().addScaledVector(d, 3), new THREE.MeshStandardMaterial({color:'#3a7bd5', roughness:0.5}));
    });
  } else if (kind === 'brace') {
    if (!T) return; const ax = limbAxis(T.part); const c = T.p.clone();
    const r = limbRing(c, ax).med + 0.9; const navy = FABRIC('#24324a');
    for (const s2 of [-8.5, 8.5]) { const cc = c.clone().addScaledVector(ax, s2); softMesh(conform([cc.clone().addScaledVector(ax, -2.4), cc, cc.clone().addScaledVector(ax, 2.4)], 0.8).g, navy, 'Brace cuff'); }
    const lat = V().crossVectors(ax, V(0, 0, 1)).normalize(); if (lat.lengthSq() < 0.1) lat.set(1, 0, 0);
    for (const sg of [1, -1]) { const o = lat.clone().multiplyScalar(sg * (r + 0.4)); ribbon([c.clone().add(o).addScaledVector(ax, -10.5), c.clone().add(o), c.clone().add(o).addScaledVector(ax, 10.5)], 1.1, lat, METAL('ti', 0.35), 'Brace upright');
      const hinge = hwMesh(new THREE.CylinderGeometry(1.1, 1.1, 0.5, 24)); hinge.position.copy(c).add(o); hinge.quaternion.setFromUnitVectors(V(0, 1, 0), lat); hinge.userData.label = 'Brace hinge'; }
  } else if (kind === 'traction' && scn.r === 'shoulder') {   // counter-pull: a folded sheet around the chest while a helper pulls the arm
    const box = new THREE.Box3(); for (const n of ['fourth rib', 'fifth rib', 'sixth rib', '4th rib', '5th rib', '6th rib', 'rib 4', 'rib 5', 'rib 6']) for (const sd of ['L', 'R']) { const q = find1(n, sd); if (q) box.union(q.box); }
    if (box.isEmpty()) return; const c = box.getCenter(V()), h = box.getSize(V()).multiplyScalar(0.5), out = side === 'L' ? -1 : 1, y = box.max.y - 7;
    const ring = softMesh(new THREE.CylinderGeometry(1, 1.02, 7, 64, 3, true), FABRIC('#e9e5da'), 'Folded sheet around the chest: the counter-pull'); ring.position.set(c.x, y, c.z + 0.6); ring.scale.set(h.x + 2.6, 1, h.z + 3.2);
    for (const z of [1, -1]) ribbon([V(c.x + out * (h.x * 0.4), y, c.z + 0.6 + z * (h.z + 3)), V(c.x + out * (h.x + 6), y + 1.5, c.z + z * 5), V(c.x + out * (h.x + 24), y + 5, c.z + z * 1.5)], 5, V(0, 0, 1), FABRIC('#e9e5da'), 'Ends of the sheet, held by the helper');
  } else if (kind === 'traction' && scn.r === 'cspine') {   // skull tongs, or a halter under the chin for a child
    const tm = sd => find1('temporal bone', sd), R0 = tm('R'), L0 = tm('L'), top = find1('parietal bone', 'R') || R0; if (!R0 || !L0) return; const child = /child/.test(scn.id);
    const ear = q => q.box.getCenter(V()), y1 = ear(R0).y + 3, z1 = ear(R0).z, xr = Math.max(Math.abs(R0.box.min.x), Math.abs(R0.box.max.x)), up = top.box.max.y, steel = METAL(), rope = FABRIC('#d9c79b'); let peak;
    if (child) { const jaw = find1('mandible', 'M') || find1('mandible', 'R'); if (!jaw) return; const chin = V(0, jaw.box.min.y - 0.6, jaw.box.max.z - 1.6), occ = V(0, ear(R0).y - 2.5, R0.box.min.z - 7); peak = up + 9;
      for (const [q, n] of [[chin, 'Soft strap under the chin'], [occ, 'Soft strap under the back of the head']]) ribbon([V(xr + 2.6, peak, z1), V(xr + 1.9, y1 + 2, z1 + (q.z - z1) * 0.12), V(xr * 0.72, (q.y + y1) / 2 - 1.5, z1 + (q.z - z1) * 0.66), q, V(-xr * 0.72, (q.y + y1) / 2 - 1.5, z1 + (q.z - z1) * 0.66), V(-xr - 1.9, y1 + 2, z1 + (q.z - z1) * 0.12), V(-xr - 2.6, peak, z1)], 2.6, V(0, 0, 1), FABRIC('#cfd8df'), n);
      cyl(0.35, V(-xr - 3, peak, z1), V(xr + 3, peak, z1), steel).userData.label = 'Spreader bar';
    } else { peak = up + 5; for (const sg of [1, -1]) cyl(0.24, V(sg * (xr + 2.6), y1, z1), V(sg * (xr - 0.3), y1, z1), steel).userData.label = 'Pin in the outer table of the skull, above the ear';
      tubeAlong([V(xr + 2.4, y1, z1), V(xr + 2.9, y1 + 5, z1), V(xr * 0.6, peak - 0.8, z1), V(0, peak, z1), V(-xr * 0.6, peak - 0.8, z1), V(-xr - 2.9, y1 + 5, z1), V(-xr - 2.4, y1, z1)], 0.34, steel, 'Skull tongs'); }
    const pul = V(0, peak + 13, z1 - 1.6); tubeAlong([V(0, peak, z1), V(0, peak + 6, z1), V(0, peak + 13.2, z1)], 0.1, rope, 'Cord in line with the spine');
    const wh = hwMesh(new THREE.TorusGeometry(1.6, 0.35, 12, 36), steel); wh.position.copy(pul); wh.rotation.y = Math.PI / 2; wh.userData.label = 'Pulley at the head of the bed';
    tubeAlong([V(0, peak + 13.2, z1), V(0, peak + 14.6, z1 - 1.6), V(0, peak + 13, z1 - 3.2), V(0, peak + 1, z1 - 3.2 - 9)], 0.1, rope, 'Cord'); const kg = hwMesh(new THREE.CylinderGeometry(child ? 1.2 : 2, child ? 1.2 : 2, child ? 2.4 : 4.4, 24), new THREE.MeshStandardMaterial({color:'#4a4f57', metalness:0.6, roughness:0.4})); kg.position.set(0, peak - (child ? 0.2 : 1.2), z1 - 12.2); kg.userData.label = child ? 'A few pounds only' : 'Weights, added one step at a time';
  } else if (kind === 'traction' && scn.r === 'foot') {   // tape around the big toe
    const mt = find1('first metatarsal bone', side), ph = find1('proximal phalanx of first toe', side) || find1('proximal phalanx of great toe', side) || find1('proximal phalanx of big toe', side); if (!mt || !ph) return;
    const a = boneFrame(mt), b = boneFrame(ph); softMesh(conform([a.at(0.55), a.at(0.9), b.at(0.15), b.at(0.7)], 0.16).g, new THREE.MeshStandardMaterial({map:crepeTex(), roughness:0.95, side:THREE.DoubleSide}), 'Tape: the toe cannot bend up');
  } else if (kind === 'traction' && scn.r === 'hand') {   // the finger is pulled straight by hand: nothing stays on
  } else if (kind === 'traction') {
    const hip = scn.r === 'pelvis', tb = find1(hip ? 'femur' : 'tibia', side); if (!tb) return; const fr = boneFrame(tb); const pin = fr.at(hip ? 0.92 : 0.12);
    cyl(0.22, pin.clone().addScaledVector(fr.lat, 8), pin.clone().addScaledVector(fr.lat, -8)).userData.label = 'Traction pin';
    const bow = pin.clone().addScaledVector(fr.ant, 7);
    tubeAlong([pin.clone().addScaledVector(fr.lat, 7.5), bow.clone().addScaledVector(fr.lat, 4), bow, bow.clone().addScaledVector(fr.lat, -4), pin.clone().addScaledVector(fr.lat, -7.5)], 0.18, METAL(), 'Traction bow');
    const low = bow.clone().add(V(0, -fr.len - 30, 0)); tubeAlong([bow, bow.clone().add(V(0, -12, 0)), low], 0.09, FABRIC('#d9c79b'), 'Traction cord');
    const w = hwMesh(new THREE.CylinderGeometry(2.4, 2.4, 5, 24), new THREE.MeshStandardMaterial({color:'#4a4f57', metalness:0.6, roughness:0.4})); w.position.copy(low).add(V(0, -2.5, 0)); w.userData.label = 'Traction weight';
  } else if (kind === 'harness') {
    const st = find1('body of sternum', 'M'); if (!st) return; const c = landmark(st, 'M', {f:[0.5,0.3,0.5]}); c.z -= 4;
    band(c, V(0, 1, 0), limbRadius(c, V(0, 1, 0)) + 0.6, 6, FABRIC('#4f86c6'), 'Pavlik harness chest strap');
    for (const sd of ['R', 'L']) { const ta = find1('talus', sd); if (!ta) continue; const a = landmark(ta, sd, {f:[0.5,0.7,0.6]});
      band(a, V(0, 1, 0), limbRadius(a, V(0, 1, 0)) + 0.5, 3, FABRIC('#4f86c6'), 'Pavlik harness stirrup');
      const top = c.clone().add(V(sd === 'L' ? 6 : -6, 0, limbRadius(c, V(0, 1, 0)) + 0.7));
      ribbon([top, top.clone().lerp(a, 0.5).add(V(0, 0, 6)), a.clone().add(V(0, 0, 4))], 2.2, V(1, 0, 0), FABRIC('#4f86c6'), 'Pavlik harness strap'); }
  } else if (kind === 'tkr') {
    const fe = find1('femur', side), tb = find1('tibia', side); if (!fe || !tb) return;
    const ff = boneFrame(fe), tf = boneFrame(tb);
    const fc = landmark(fe, side, {sl:[0, 0.05], f:[0.5, 0.5, 0.55]}); const ant = V(0, 0, 1), lat = ff.lat.clone();
    // femoral component: one smooth cobalt-chrome shell swept along the J-shaped side profile of the condyles,
    // split into two runners at the back (intercondylar notch) and joined in front with a trochlear groove for the kneecap
    const up = V(0, 1, 0); const antO = ant.clone().addScaledVector(up, -ant.dot(up)).normalize(); const latO = V().crossVectors(up, antO).normalize(); if (latO.dot(lat) < 0) latO.negate();
    const R = 2.3, C0 = fc.clone().add(V(0, R - 1.05, 0)); const TH = 0.42;
    const sweep = (thetas, flangeLen, xs, w, groove, label) => {
      // centre line on the bone surface: arc around C0, then a straight flange up the front
      const P = [], N = [], WS = [];
      for (const th of thetas) { const dir = antO.clone().multiplyScalar(Math.sin(th)).addScaledVector(up, -Math.cos(th)); P.push(C0.clone().addScaledVector(dir, R)); N.push(dir); WS.push(1); }
      if (flangeLen) { const last = P[P.length - 1], n0 = N[N.length - 1]; for (let i = 1; i <= 8; i++) { const k = i / 8; const n = n0.clone().lerp(antO.clone().addScaledVector(up, -0.08), Math.min(1, k * 2)).normalize(); P.push(last.clone().addScaledVector(up, flangeLen * k).addScaledVector(antO, 0.25 * k)); N.push(n); WS.push((1 - 0.35 * k) * (i === 8 ? 0.55 : i === 7 ? 0.9 : 1)); } }
      const NS = 28, pos = [], idx = [];
      const sec = (j, along, wsc = 1) => { const w0 = w; { const w = w0 * wsc; // closed section: inner face on the bone, outer face rounded with an optional groove
        const t = j / NS * 2 * Math.PI; const cx = Math.cos(t), sy = Math.sin(t); const x = Math.sign(cx) * Math.pow(Math.abs(cx), 0.35) * w / 2;
        const outer = sy >= 0; const yy = Math.sign(sy) * Math.pow(Math.abs(sy), 0.6);
        const g = groove ? groove * Math.exp(-Math.pow(x / (w * 0.16), 2)) * along : 0; return [xs + x, (yy * 0.5 + 0.5) * (TH - (outer ? g : 0))]; } };
      for (let i = 0; i < P.length; i++) { const along = Math.min(1, i / (P.length - 1) * 1.6); for (let j = 0; j <= NS; j++) { const [x, n] = sec(j, along, WS[i]); pos.push(...P[i].clone().addScaledVector(latO, x).addScaledVector(N[i], n).toArray()); } }
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < NS; j++) { const p0 = i * (NS + 1) + j, p1 = p0 + 1, q0 = p0 + NS + 1, q1 = q0 + 1; idx.push(p0, q0, p1, p1, q0, q1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = hwMesh(g, METAL('cocr', 0.18)); m.material.side = THREE.DoubleSide; m.userData.label = label; return m; };
    const arcB = [], arcF = []; for (let i = 0; i <= 26; i++) arcB.push((-115 + 140 * i / 26) * Math.PI / 180); for (let i = 0; i <= 14; i++) arcF.push((5 + 80 * i / 14) * Math.PI / 180);
    PIECE++; pieceLock = true;
    for (const k of [-1, 1]) sweep(arcB, 0, k * 1.35, 2.3, 0, 'Femoral component (condyle)');
    sweep(arcF, 3.0, 0, 5.0, 0.22, 'Femoral component (front flange and groove for the kneecap)');
    pieceLock = false;
    // tibial side: kidney-shaped tray with a stem and fins, polyethylene insert with two shallow dishes on top
    const tt = landmark(tb, side, {sl:[0.97, 1], f:[0.5, 1, 0.5]});
    const kidney = (W, Dp) => { const sh = new THREE.Shape(); const n = 48; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; let x = Math.cos(t) * W / 2, y = Math.sin(t) * Dp / 2; if (y < 0) y *= 1 - 0.35 * Math.exp(-Math.pow(x / (W * 0.12), 2)); i ? sh.lineTo(x, y) : sh.moveTo(x, y); } return sh; };
    const place = (m, base) => { m.matrix.makeBasis(latO, antO, V().crossVectors(latO, antO)).setPosition(base); m.matrix.decompose(m.position, m.quaternion, m.scale); };
    const trayG = new THREE.ExtrudeGeometry(kidney(7.0, 4.7), {depth:0.32, bevelEnabled:true, bevelThickness:0.08, bevelSize:0.1, bevelSegments:3, curveSegments:24});
    PIECE++; pieceLock = true;
    const tray = hwMesh(trayG, METAL('ti', 0.32)); tray.userData.label = 'Tibial tray'; place(tray, tt.clone().add(V(0, -0.15, 0)));
    const keel = hwMesh(new THREE.CylinderGeometry(0.75, 0.42, 5, 24), METAL('ti', 0.35)); keel.position.copy(tt).addScaledVector(tf.ax, 2.6); keel.quaternion.setFromUnitVectors(V(0, 1, 0), tf.ax); keel.userData.label = 'Tibial stem';
    for (const k of [-1, 1]) { const fin = hwMesh(new THREE.ExtrudeGeometry((() => { const f2 = new THREE.Shape(); f2.moveTo(0, 0); f2.lineTo(2.2, 0); f2.quadraticCurveTo(1.2, -0.6, 0.2, -2.4); f2.lineTo(0, -2.4); f2.lineTo(0, 0); return f2; })(), {depth:0.16, bevelEnabled:false}), METAL('ti', 0.35));
      fin.matrix.makeBasis(latO.clone().multiplyScalar(k), V(0, 1, 0), antO).setPosition(tt.clone().addScaledVector(latO, k * 0.6).add(V(0, -0.2, -0.08))); fin.matrix.decompose(fin.position, fin.quaternion, fin.scale); fin.userData.label = 'Tibial fin'; }
    pieceLock = false;
    const insG = new THREE.ExtrudeGeometry(kidney(6.7, 4.4), {depth:1.0, bevelEnabled:true, bevelThickness:0.12, bevelSize:0.12, bevelSegments:3, curveSegments:24});
    { const p = insG.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.9) { const x = p.getX(i), y = p.getY(i); const dish = 0.28 * (Math.exp(-Math.pow((Math.abs(x) - 1.6) / 1.1, 2) - Math.pow(y / 1.6, 2))); p.setZ(i, z - dish); } } insG.computeVertexNormals(); }
    const ins = softMesh(insG, POLY(), 'Plastic bearing insert (polyethylene)'); place(ins, tt.clone().add(V(0, 0.3, 0)));
  } else if (kind === 'cup') {
    const fe = find1('femur', side); if (!fe) return; const fr = boneFrame(fe);
    const head = landmark(fe, side, scn.headAt || {sl:[0.9,1], f:[0.85,0.5,0.5]}); const d = V().subVectors(head, fr.at(0.42)).normalize();
    const up = V().subVectors(head, fr.at(0.1)).normalize().add(V(0, 0.6, 0)).normalize();
    const shell = hwMesh(new THREE.SphereGeometry(2.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), METAL('ti', 0.75)); shell.material.side = THREE.DoubleSide; shell.position.copy(head); shell.quaternion.setFromUnitVectors(V(0, 1, 0), up); shell.userData.label = 'Acetabular cup (porous titanium shell)';
    const liner = hwMesh(new THREE.SphereGeometry(2.25, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), POLY()); liner.material.side = THREE.DoubleSide; liner.position.copy(head); liner.quaternion.copy(shell.quaternion); liner.userData.label = 'Polyethylene liner'; liner.userData.hw = false;
    const rim = hwMesh(new THREE.TorusGeometry(2.42, 0.18, 10, 40), METAL('ti', 0.4)); rim.position.copy(head); rim.quaternion.setFromUnitVectors(V(0, 0, 1), up);
  } else if (kind === 'sling') {
    const put = wearing(kind, scn, '', side); if (ST.pose) { sling(ST.pose, side, boneFrame, put); const c = find1('seventh cervical vertebra', 'M').box.getCenter(V()), m = side === 'L' ? 1 : -1; TOOLS.look(V(m * 0.22, 0.05, 1), [c.clone().add(V(0, 11, 0)), V(m * 24, 92, 0)]); }
  } else if (kind === 'boot') {
    // one sock-shaped liner from mid-shin, round the ankle, to past the toes; a hard shell over the back and sides; rocker sole
    const tb = find1('tibia', side), ta = find1('talus', side), mt = find1('second metatarsal bone', side), ca = find1('calcaneus', side); if (!tb || !ta || !mt || !ca) return; const fr = boneFrame(tb);
    const ank = landmark(ta, side, {f:[0.5,0.5,0.5]}); const toe = landmark(mt, side, {f:[0.5,0.55,1]}); const fwd = V().subVectors(toe, ank).setY(0).normalize(); const toe2 = toe.clone().addScaledVector(fwd, 2.5);
    const path = []; for (let i = 0; i <= 12; i++) path.push(fr.at(0.48 + 0.56 * i / 12).addScaledVector(fr.ant, -2.6 * (1 - i / 14)));
    const foam = new THREE.MeshStandardMaterial({color:'#ffffff', map:foamTex('#8d949c'), bumpMap:foamTex('#8d949c'), bumpScale:0.5, roughness:1, side:THREE.DoubleSide});
    const shellM = new THREE.MeshStandardMaterial({color:'#3a3f46', roughness:0.5, side:THREE.DoubleSide, envMap:envMap(), envMapIntensity:0.6});
    softMesh(conform(path, 0.9, [0, 1], 28, true).g, foam, 'Boot foam liner');
    softMesh(conform(path, 1.35, [0.42, 1.0], 28, true).g, shellM, 'Walking boot shell');
    const floor = landmark(ca, side, {f:[0.5,0,0.4]}).y - 1.2; const heel = landmark(ca, side, {f:[0.5,0.3,0]});
    // foot section: lofted through slices of the real foot, each slice a rounded box around the skin plus padding
    { const sv = V().crossVectors(fwd, V(0, 1, 0)).normalize(); const hb2 = heel.clone().addScaledVector(fwd, -2.4); const ctr = landmark(mt, side, {f:[0.5,0.5,0.5]});
      const sc = ctr.clone().sub(hb2).dot(sv); const Lf = toe2.clone().sub(hb2).dot(fwd) + 2.2; const a = skinArr(); const NS = 26, top = ank.y + 2.6;
      const sl = Array.from({length:NS + 1}, () => ({s0:Infinity, s1:-Infinity, y0:Infinity, y1:-Infinity}));
      if (a) for (let i = 0; i < a.length; i += 3) { const q = V(a[i] - hb2.x, a[i + 1] - hb2.y, a[i + 2] - hb2.z); const x = q.dot(fwd), y = a[i + 1], z = q.dot(sv) - sc;
        if (x < -1.5 || x > Lf + 1.5 || Math.abs(z) > 7 || y > top || y < floor - 1) continue; const k = Math.round(Math.max(0, Math.min(1, x / Lf)) * NS); const S2 = sl[k];
        S2.s0 = Math.min(S2.s0, z); S2.s1 = Math.max(S2.s1, z); S2.y0 = Math.min(S2.y0, y); S2.y1 = Math.max(S2.y1, y); }
      for (let k = 0; k <= NS; k++) if (!isFinite(sl[k].s0)) sl[k] = {s0:-3.5, s1:3.5, y0:floor + 0.5, y1:floor + 4}; // fill gaps
      for (let it = 0; it < 3; it++) for (let k = 1; k < NS; k++) for (const f of ['s0', 's1', 'y1']) { const v = (sl[k - 1][f] + 2 * sl[k][f] + sl[k + 1][f]) / 4; sl[k][f] = f === 's0' ? Math.min(sl[k][f], v) : Math.max(sl[k][f], v); }
      const NA = 40, pad = 1.1, pos = [], idx = [], uv = [];
      for (let k = 0; k <= NS; k++) { const u = k / NS; const S2 = sl[k]; const taper = u < 0.5 ? Math.sin(Math.min(1, u * 10) * Math.PI / 2) * 0.45 + 0.55 : 1 - 0.4 * Math.pow(Math.max(0, (u - 0.92) / 0.08), 2);
        const cz = (S2.s0 + S2.s1) / 2, hz = (S2.s1 - S2.s0) / 2 + pad, yb = floor + 0.4, yt = Math.max(S2.y1 + pad, yb + 3), cyy = (yb + yt) / 2, hy = (yt - yb) / 2;
        const c0 = hb2.clone().addScaledVector(fwd, u * Lf).addScaledVector(sv, sc + cz); c0.y = cyy;
        for (let j = 0; j <= NA; j++) { const t = j / NA * Math.PI * 2; const cs = Math.cos(t), sn = Math.sin(t); const e = 0.45; // superellipse: flat sole, rounded sides
          const px = Math.sign(cs) * Math.pow(Math.abs(cs), e) * hz * taper, py = Math.sign(sn) * Math.pow(Math.abs(sn), sn < 0 ? 0.25 : 0.8) * hy * (0.55 + 0.45 * taper);
          pos.push(...c0.clone().addScaledVector(sv, px).add(V(0, py + (1 - taper) * hy * 0.2, 0)).toArray()); uv.push(j / NA * 6, u * Lf / 4); } }
      for (let k = 0; k < NS; k++) for (let j = 0; j < NA; j++) { const p0 = k * (NA + 1) + j, p1 = p0 + 1, q0 = p0 + NA + 1, q1 = q0 + 1; idx.push(p0, q0, p1, p1, q0, q1); }
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
      softMesh(fg, foam, 'Boot foot section');
      // rigid side struts from the sole up the leg, the hallmark of a walker boot
      for (const sg of [-1, 1]) { const base = hb2.clone().addScaledVector(fwd, Lf * 0.38).addScaledVector(sv, sc + sg * (sl[Math.round(NS * 0.38)].s1 - sl[Math.round(NS * 0.38)].s0) / 2 * 1.05 + sg * pad); base.y = floor + 1;
        const ring = limbRing(fr.at(0.75), fr.ax); const up = [base, base.clone().add(V(0, 4, 0)), fr.at(0.9).addScaledVector(sv, sg * (ring.med + 1.5)), fr.at(0.7).addScaledVector(sv, sg * (ring.med + 1.5)), fr.at(0.55).addScaledVector(sv, sg * (ring.med + 1.4))];
        ribbon(up, 2.4, fwd, shellM, 'Boot upright'); } }
    const L = heel.distanceTo(toe2) + 1.5; const sh = new THREE.Shape(); sh.moveTo(-L / 2, 0); sh.quadraticCurveTo(-L / 2 - 1, -1.4, -L / 2 + 3, -2.2); sh.quadraticCurveTo(0, -2.8, L / 2 - 3, -2.2); sh.quadraticCurveTo(L / 2 + 1, -1.4, L / 2, 0); sh.lineTo(-L / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, {depth:7, bevelEnabled:true, bevelSize:0.5, bevelThickness:0.5, bevelSegments:3}); g.translate(0, 0, -3.5);
    const sole = softMesh(g, new THREE.MeshStandardMaterial({color:'#202328', roughness:0.95}), 'Rocker sole');
    const sideV = V().crossVectors(fwd, V(0, 1, 0)).normalize(); const mid = heel.clone().addScaledVector(fwd, -1.6).lerp(toe2, 0.5); mid.y = floor + 0.4; mid.addScaledVector(sideV, landmark(mt, side, {f:[0.5,0.5,0.5]}).sub(mid).dot(sideV));
    sole.matrix.makeBasis(fwd, V(0, 1, 0), sideV.clone().negate()).setPosition(mid); sole.matrix.decompose(sole.position, sole.quaternion, sole.scale);
    for (const f of [0.55, 0.68, 0.81]) softMesh(conform([fr.at(f - 0.014), fr.at(f + 0.014)], 1.6, [0, 1], 28, true).g, new THREE.MeshStandardMaterial({color:'#ffffff', map:velcroTex(), bumpMap:velcroTex(), bumpScale:0.5, roughness:0.95, side:THREE.DoubleSide}), 'Velcro strap');
  } else if (kind === 'repairStitches') {
    const blue = new THREE.MeshStandardMaterial({color:'#2347b5', roughness:0.5});
    for (const e of ST.effects) if (e.kind === 'tear') { const Tt = e.p.tear; for (let i = -2; i <= 2; i++) { const c = Tt.P.clone().addScaledVector(Tt.U, i * 0.7); const m = cyl(0.07, c.clone().addScaledVector(Tt.ax, -1.3), c.clone().addScaledVector(Tt.ax, 1.3), blue); m.userData.label = 'Sutures'; } }
    for (const L of ST.ligs) if (L.g >= 3) { const P = L.pts.map(x => xfPoint(x.base, x.p, ST.t)); const A = P[0], B = P[P.length - 1]; const d = V().subVectors(B, A).normalize();
      cyl(0.35, A.clone().addScaledVector(d, -1.6), A.clone().addScaledVector(d, 0.2)).userData.label = 'Graft fixation screw'; cyl(0.35, B.clone().addScaledVector(d, -0.2), B.clone().addScaledVector(d, 1.6)).userData.label = 'Graft fixation screw'; }
  } else if (kind === 'rest') {
    if (!T) return; const d = outDir(); const sk = skinHit(T.p, d);
    const ice = softMesh(new THREE.BoxGeometry(7, 5, 1.6), GLASS('#bfe3f5', 0.75), 'Ice pack'); ice.position.copy(sk).addScaledVector(d, 1.4); ice.lookAt(sk.clone().addScaledVector(d, 10));
    const ax = limbAxis(T.part); if (!/chest|spine|pelvis|head|whole/.test(scn.r || '')) softMesh(conform([T.p.clone().addScaledVector(ax, -4.5), T.p, T.p.clone().addScaledVector(ax, 4.5)], 0.45).g, FABRIC('#d9c49b'), 'Compression bandage');
  } else if (kind === 'drain') {
    if (!T) return; const d = outDir().add(V(side === 'L' ? 0.5 : -0.5, -0.3, 0)).normalize(); const sk = skinHit(T.p, d); const end = sk.clone().addScaledVector(d, 8).add(V(0, -6, 0));
    tubeAlong([T.p, sk, sk.clone().addScaledVector(d, 4), end], 0.2, GLASS('#f4f4f4', 0.75), 'Surgical drain');
    const bulb = softMesh(new THREE.SphereGeometry(1.8, 20, 14), GLASS('#e8e8e8', 0.5), 'Drain bulb'); bulb.position.copy(end).add(V(0, -1.6, 0)); bulb.scale.set(1, 1.3, 1);
    const fl = softMesh(new THREE.SphereGeometry(1.3, 16, 12), new THREE.MeshStandardMaterial({color:'#8e2b2b', roughness:0.4}), 'Drained fluid'); fl.position.copy(end).add(V(0, -2.3, 0)); fl.scale.set(1, 0.6, 1);
  } else if (kind === 'abx') ivLine('#f3e7a6', 'IV antibiotic bag', side);
  else if (kind === 'factor') ivLine('#f2c6cf', 'Clotting factor infusion', side);
  else if (kind === 'meds') ivLine('#9fe0c8', 'Medicine reaching the tissue through the blood', side);
  else if (kind === 'meds2') ivLine('#c3b0f0', 'Second medicine reaching the tissue through the blood', side);
}
const TX2 = new Set(['inject', 'arthroscopy', 'brace', 'traction', 'harness', 'tkr', 'sling', 'boot', 'rest', 'drain', 'abx', 'factor', 'meds', 'meds2', 'fasciotomy']);

let CURTX = null, ANIM = null;
/** Muscles an exercise works on are shown in green (aids.js); this takes the green away again. */
function untint() { for (const p of ST.tint || []) { p.mat.emissive?.set(0); p.mat.emissiveIntensity = 1; if (!ST.touched.has(p)) p.hl = false; } ST.tint = null; for (const p of ST.gone || []) p.forceHide = false; ST.gone = null; for (const m of ST.goneL || []) m.userData.off = false; ST.goneL = null; }
export function toggleTx(kind, on) {
  const wasRed = [...ST.tx].some(reduces);
  if (on) ST.tx.add(kind); else ST.tx.delete(kind);
  closeCuts(); untint(); for (const m of ST.hw.splice(0)) { get().fxGroup.remove(m); m.geometry.dispose(); }
  const bld = k => { CURTX = k; if (TX2.has(k)) buildTx2(k, ST.side); else if (!['reduce', 'repair', 'kypho'].includes(k) || k === 'reduce' && ST.scn?.r === 'pelvis') buildHardware(k, ST.side);
    if (k === 'arthro' && !/shoulder/.test(ST.scn?.r || '')) buildTx2('cup', ST.side); if (k === 'repair' && !repair(ST.scn, ST.side, ST.txt?.repair, TOOLS)) buildTx2('repairStitches', ST.side); if (k === 'kypho') { const e = ST.effects.find(x => x.kind === 'wedge'); if (e) cement(TOOLS, e.p); } CURTX = null; };
  for (const k of ST.tx) bld(k); buildOld(); section(); measureTx(); for (const p of ST.tint || []) { p.mat.emissive?.set('#1f8a3c'); p.mat.emissiveIntensity = 0.55; p.hl = true; }
  const nowRed = [...ST.tx].some(reduces); setHeal(null);
  stopAnim(); ST.redA = nowRed ? 0 : 1;
  applyLayers();
  for (const m of ST.hw) if (m.userData.tool) { m.userData.off = true; m.visible = false; } for (const c of ST.cuts) c.open(1);
  if (on) animateTx(kind, nowRed && !wasRed && hasDisp()); else setT(ST.t);
}
/** scn.sect: the diseased bone is shown cut open, with the disease on the cut face (KIND in bonecut.js).
    {j:'hip', b:[bones], spots:[[kind, x, y, half width, half height], ['crack', x1, y1, x2, y2]]}: cut flat through head and neck of the femur, x toward the middle of the body and y up from the middle of the head, in cm; 'cyst2': in the second bone
    {b:[bones], at:[bone, place], n:[x, y, z] for the right side, spots: the same}: cut flat through any place
    {open: bone, f:[from, to], spots:[[kind, f, aside, half width, half height]]}: a long bone opened lengthwise, f = place along it */
function section() {
  const c = ST.scn?.sect, side = ST.side, m = side === 'L' ? -1 : 1; ST.spots = null; if (!c || ST.tx.has('arthro') || ST.tx.has('tkr')) return; const free = !ST.cuts.length;
  if (c.open) { const p = find1(c.open, side), fr = boneFrame(p), P = profile(p, fr); if (free) Object.assign(openBone(p, fr, c.f[0], c.f[1], true), {sect:1, mid:fr.at((c.f[0] + c.f[1]) / 2), ax:fr.ax}); ST.spots = c.spots?.map(([k, f, x, r, h]) => ({p, k, a:P.at(f).add(V(x * m, 0, 0)), b:V(r, h, r)})); return; }
  const n = c.n && V(c.n[0] * m, c.n[1], c.n[2]).normalize(), y0 = n && V(0, Math.abs(n.y) > 0.9 ? 0 : 1, Math.abs(n.y) > 0.9 ? 1 : 0), y = n && y0.addScaledVector(n, -y0.dot(n)).normalize(), x = n && V().crossVectors(y, n).normalize(); if (x && x.x * m < 0) x.negate();
  const H = c.j === 'hip' ? hipPlane(TOOLS, find1('femur', side), side) : {c:landmark(c.at[0], side, c.at[1]), n, x, y}, at = (a, b) => H.c.clone().addScaledVector(H.x, a).addScaledVector(H.y, b);
  const B = c.b.map(b => find1(b, side)).filter(Boolean); if (free) { const F = TOOLS.flat(B, H.c, H.n, V(0, -1, 0), {late:1, sect:1}); F.faces.forEach((f, i) => { if (ST.effects.some(e => e.kind === 'rigid' && !e.p.frag && e.moving.has(F.of[i]))) f.userData.rides = {p:F.of[i], at:H.c, pos:V(), q:new THREE.Quaternion()}; }); }   // the cut face turns with its bone
  ST.spots = c.spots?.map(([q, a, b, r, h]) => { const k = q.replace(/\d$/, ''), p = B[(+q.slice(k.length) || 1) - 1]; return k === 'crack' ? {p, k, a:at(a, b), b:at(r, h)} : {p, k, a:at(a, b), b:V(Math.hypot(r * H.x.x, h * H.y.x) || 0.1, Math.hypot(r * H.x.y, h * H.y.y) || 0.1, Math.max(r, h))}; });
}
/** scn.old: an implant from years before the injury (hip or knee). It is there from the start and moves with its piece of bone. */
function buildOld() {
  const o = ST.scn?.old, side = ST.side, fe = o && find1('femur', side), tb = o && find1('tibia', side); if (!o || ST.tx.has('arthro') || ST.tx.has('tkr')) return; CURTX = 'old';
  if (o === 'knee') { buildTx2('tkr', side); const at = {f:landmark(fe, side, {sl:[0, 0.05], f:[0.5, 0.5, 0.55]}), t:landmark(tb, side, {sl:[0.97, 1], f:[0.5, 0.8, 0.5]})}; for (const m of ST.hw) if (m.userData.tx === 'old') { const u = /^Femoral/.test(m.userData.label); m.userData.rides = {p:u ? fe : tb, at:u ? at.f : at.t, pos:m.position.clone(), q:m.quaternion.clone()}; } }
  else hipStem(TOOLS, fe, side, {old:true, closed:ST.cuts.some(c => c.p === fe)});
  CURTX = null;
}
function ride(m, t) {
  const r = m.userData.rides, e = 0.05, O = xfPoint(r.at, r.p, t), ax = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)].map(v => xfPoint(v.multiplyScalar(e).add(r.at), r.p, t).sub(O).multiplyScalar(1 / e)), M = new THREE.Matrix4().makeBasis(...ax), q = new THREE.Quaternion().setFromRotationMatrix(M);
  m.position.copy(r.pos).sub(r.at).applyQuaternion(q).add(O); m.quaternion.copy(q).multiply(r.q);
}
function hasDisp() { return ST.t > 0.5 && ST.effects.some(e => e.kind === 'rigid'); }
// ---------- treatment "being done" animation: bones realign, then each implant goes in, piece by piece ----------
function stopAnim() { if (!ANIM) return; cancelAnimationFrame(ANIM.raf); for (const P of ANIM.pieces) P.fin(); ANIM = null; ST.redA = ST.healed || [...ST.tx].some(reduces) ? 0 : 1; }
export function animating() { return !!ANIM; }
export function replayTx(kind) { if (ST.tx.has(kind)) { stopAnim(); animateTx(kind, hasDisp() && reduces(kind)); } }
function animateTx(kind, reduce) {
  const ms = ST.hw.filter(m => m.userData.tx === kind); const groups = new Map();
  for (const m of ms) { const k = m.userData.wrap ? 'wrap' + m.id : m.userData.hw === false ? 'soft' : m.userData.piece; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
  const T = txTarget(); const ctr = T ? T.p : V(); const ax = limbAxis(T && T.part);
  const ord = l => Math.max(...l.map(m => m.userData.ord || 0));   // ord: what goes in after the rest (rods after screws, nuts after rods)
  const pieces = [...groups.values()].sort((a, b) => ord(a) - ord(b)).map(list => {
    if (list[0].userData.wrap) return rollOn(list[0]);
    const fin = list.map(m => ({m, p:m.position.clone(), q:m.quaternion.clone()}));
    const metal = list.some(m => m.userData.hw !== false);
    const sl = list.find(m => m.userData.slide); if (sl) return slideIn(list, sl.userData.slide);
    const gr = list.find(m => m.userData.grow); if (gr) { const sc = gr.scale.clone(), out = gr.userData.grow < 0; return {ms:gr.userData.ms || 1600, next:(gr.userData.ms || 1600) * 0.9, fin:() => { gr.visible = !out; gr.scale.copy(sc); gr.userData.off = out; }, set(k) { gr.visible = k > 0 && !(out && k >= 1); gr.scale.copy(sc).multiplyScalar(Math.max(0.02, out ? sm(0, 0.45, k) * (1 - sm(0.75, 1, k)) : sm(0, 1, k))); }}; }   // grow: swells in its place (cement); -1: swells and empties again (balloon)
    const lead = list.find(m => m.userData.insert); const ins = lead?.userData.insert; const spin = lead && !lead.userData.noSpin;
    if (metal) {
      const c = V(); list.forEach(m => c.add(m.position)); c.multiplyScalar(1 / list.length);
      const from = list.find(m => m.userData.from)?.userData.from; let dir = from ? from.clone() : ins ? ins.clone().negate() : c.clone().sub(ctr); if (dir.lengthSq() < 0.01) dir = outDir(); dir.normalize();
      const dist = lead?.userData.travel || (ins ? 3.5 : 7);
      return {fin:() => fin.forEach(f => { f.m.position.copy(f.p); f.m.quaternion.copy(f.q); f.m.visible = true; }), set(k) {
        const e = 1 - Math.pow(1 - k, 3); fin.forEach(f => { f.m.visible = k > 0; f.m.position.copy(f.p).addScaledVector(dir, (1 - e) * dist);
          if (spin) f.m.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(ins, (1 - e) * 14)).multiply(f.q); else f.m.quaternion.copy(f.q); }); }};
    }
    // soft goods (casts, boots, slings, bandages, lines): unroll along the limb
    const box = new THREE.Box3(); list.forEach(m => { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld.copy(m.matrix.compose(m.position, m.quaternion, m.scale)))); });
    const pts = [box.min, box.max, V(box.min.x, box.max.y, box.min.z), V(box.max.x, box.min.y, box.max.z)].map(p => p.dot(ax)); const lo = Math.min(...pts) - 0.5, hi = Math.max(...pts) + 0.5;
    const plane = new THREE.Plane(ax.clone().negate(), lo);
    const put = on => list.forEach(m => { for (const mat of [m.material, m.userData.mat]) if (mat) { mat.clippingPlanes = on ? [plane] : null; mat.needsUpdate = true; } });
    return {fin:() => { put(false); list.forEach(m => m.visible = true); }, set(k) { if (k <= 0) { list.forEach(m => m.visible = false); return; } list.forEach(m => m.visible = true); put(k < 1);
      plane.constant = lo + (hi - lo) * k; }};
  });
  for (const c of ST.cuts) if (!c.sect) pieces[c.late ? 'push' : 'unshift']({ms:1100, next:c === ST.cuts[ST.cuts.length-1] ? 1000 : 220, set:k => c.open(sm(0, 1, k)), fin:() => c.open(1)});   // the bone is opened first, so a nail is seen going in; after plates and screws (late), to show how they hold
  if (ST.pose?.on && ms.some(m => m.userData.worn)) { const P = ST.pose; pieces.unshift({ms:1700, next:1550, set:k => P.set(sm(0, 1, k)), fin:() => P.set(1)}); }   // the arm is bent first
  const R = reduce ? 1800 : 0, many = pieces.length > 7, each = many ? 700 : 1000, gap = many ? 420 : 750; let at = R; for (const P of pieces) { P.t = at; at += P.next ?? gap; }
  const total = Math.max(R + 400, ...pieces.map(P => P.t + (P.ms || each))) + 250; const t0 = performance.now();
  pieces.forEach(P => P.set(0)); if (reduce) ST.redA = 1;
  const step = () => {
    const el = performance.now() - t0;
    if (reduce) ST.redA = 1 - sm(0, R, el);
    pieces.forEach(P => P.set(Math.min(1, Math.max(0, (el - P.t) / (P.ms || each)))));
    setT(ST.t); emit('txanim', {k:kind, p:Math.min(1, el / total), reducing:reduce && el < R});
    if (el < total) ANIM.raf = requestAnimationFrame(step); else { pieces.forEach(P => P.fin()); ANIM = null; ST.redA = 0 + ([...ST.tx].some(reduces) ? 0 : 1); setT(ST.t); emit('txanim', {k:kind, p:1}); }
  };
  ANIM = {pieces, raf:requestAnimationFrame(step)};
}
/** Padding, plaster or tape rolled on turn by turn: the rows of a sleeve (casts.js) are drawn one after the other. */
function rollOn(m) {
  const g = m.geometry, n = g.index.count, len = m.userData.ms || 1500;
  return {ms:len, next:len * 0.94, fin() { g.setDrawRange(0, Infinity); m.visible = true; }, set(k) { m.visible = k > 0; g.setDrawRange(0, Math.floor(n * k / 3) * 3); }};
}
/** A nail going in: it slides down its track on the insertion handle, the handle comes off after the screws, the end cap closes the top. */
function slideIn(list, slide) {
  const show = (t, on) => list.forEach(m => { if (m.userData.tool) m.userData.off = !on; else if (m.userData.last) m.userData.off = !t; }), lay = () => { for (const m of list) m.visible = !m.userData.off; };
  return {ms:4200, next:4000, fin() { slide(1); show(true, false); lay(); }, set(k) { if (k <= 0) { list.forEach(m => m.visible = false); return; } slide(k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); show(false, true); lay(); }};
}
/** The view that shows a treatment: the middle and the size of what it added, and where to look from (a direction, or null for the case's own). */
export function txView(kind) {
  const box = ST.boxes?.[kind], L = ST.look?.[kind]; if (!box && !L?.only) return null; const b = L?.only ? new THREE.Box3() : box.clone(), at = L?.only ? null : injuryCenter(); if (at && !L?.near && at.distanceTo(b.getCenter(V())) < 40) b.expandByPoint(at); for (const p of L?.pts || []) b.expandByPoint(p);
  const s = b.getSize(V()); return {c:b.getCenter(V()), h:s.y, w:Math.hypot(s.x, s.z), dir:L?.d || null, near:!!L?.only};
}
// measured before anything moves in
function measureTx() { ST.boxes = {}; for (const m of ST.hw) { if (!m.userData.tx || m.userData.tool) continue; m.updateMatrix(); m.geometry.computeBoundingBox(); (ST.boxes[m.userData.tx] ||= new THREE.Box3()).union(m.userData.at0 = m.geometry.boundingBox.clone().applyMatrix4(m.matrix)); } }   // at0: where the part belongs, also while it is still on its way in
// default drawn ligaments shown in anatomy mode for a region
export function showRegionLigs(keys, side) { for (const k of keys) if (!ST.ligs.find(l => l.key === k && l.side === side)) addDrawn(k, side, 'lig'); applyLayers(); setT(ST.t); }
export const LIGS = LIG, NVS = NV;
