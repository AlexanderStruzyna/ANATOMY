// Injury dynamics engine: fractures, dislocations, ligament and tendon tears, swelling, markers, hardware and monitors.
// Every effect is driven by one progression value t (0 = uninjured, 1 = full injury) plus treatment toggles.
import {THREE, S, find, find1, landmark, applyLayers, redraw, get, principal, emit} from './core.js?v=6';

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
const SKULL = /frontal bone|parietal bone|temporal bone|occipital bone|sphenoid|ethmoid|mandible|maxilla|zygomatic bone|nasal bone|lacrimal|palatine|vomer|nasal concha|hyoid/;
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
const ST = {scn:null, t:0, tx:new Set(), effects:[], touched:new Set(), ligs:[], marks:[], hw:[]};
export const state = ST;
function touch(p) {
  if (ST.touched.has(p)) return;
  ST.touched.add(p);
  const g = p.geo;
  if (!g.userData.base) { g.userData.base = g.attributes.position.array.slice(); g.userData.nbase = g.attributes.normal.array.slice(); }
}
function restore() {
  for (const p of ST.touched) {
    if (p.origGeo) { p.mesh.geometry.dispose(); p.mesh.geometry = p.geo = p.origGeo; p.origGeo = null; }
    const g = p.geo; g.attributes.position.array.set(g.userData.base); g.attributes.normal.array.set(g.userData.nbase);
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
    p.mat.color.copy(p.mat.userData.base); p.hl = false; p.opOverride = undefined; p.forceHide = false; p.w = null; p.frag = null; p.tear = null; p.sw = null;
  }
  ST.touched.clear();
  for (const p of S.parts) { p.opOverride = undefined; p.hl = false; if (p.mat.userData.base) p.mat.color.copy(p.mat.userData.base); }
  const {fxGroup} = get(); while (fxGroup.children.length) { const o = fxGroup.children.pop(); o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); }
  ST.effects = []; ST.ligs = []; ST.marks = []; ST.hw = []; ST.mon = [];
}
// make a part non-indexed so fragments can separate
function unindex(p) {
  touch(p);
  if (p.origGeo) return;
  const g0 = p.geo; const g = g0.toNonIndexed();
  g.userData.base = g.attributes.position.array.slice(); g.userData.nbase = g.attributes.normal.array.slice();
  p.origGeo = g0; p.geo = g; p.mesh.geometry = g;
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
    v += jag * noise3(x, y, z);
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
  const xfs = [makeXf(fr, pivot, e)];
  if (e.frag2) xfs.push(makeXf(fr, pivot, e.frag2)); if (e.frag3) xfs.push(makeXf(fr, pivot, e.frag3));
  const moving = new Map(); // part -> {w:Float32Array|1, frag}
  if (isFr) {
    unindex(p); const cls = cls0; const a = p.geo.userData.base; const nv = a.length / 3;
    const fragId = new Int8Array(nv);
    for (let t = 0; t < nv; t += 3) { const cx = (a[t*3]+a[t*3+3]+a[t*3+6])/3, cy = (a[t*3+1]+a[t*3+4]+a[t*3+7])/3, cz = (a[t*3+2]+a[t*3+5]+a[t*3+8])/3; const f = cls(cx, cy, cz); fragId[t] = fragId[t+1] = fragId[t+2] = f; }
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
      const dg = e.digits || (e.digit ? [e.digit] : null);
      if (q.chain.o > p.chain.o && (!dg || dg.includes(q.chain.dg))) { touch(q); moving.set(q, 1); }
      if (e.with && e.with.includes(q.base)) { touch(q); moving.set(q, 1); }
    }
  }
  if (e.with) for (const nm of e.with) for (const sd of e.both ? ['R', 'L'] : [side]) for (const q of find(nm, sd)) if (!moving.has(q)) { touch(q); moving.set(q, 1); }
  if (e.both && !isFr) for (const q of find(e.b, side === 'R' ? 'L' : 'R')) if (!moving.has(q)) { touch(q); moving.set(q, 1); }
  if (e.above) { // spine: levels above move, fading over e.above levels; skull and face move with the cervical spine
    const i0 = SPINE.indexOf(p.base);
    for (let i = i0 - 1; i >= 0; i--) { const q = find1(SPINE[i], 'M'); if (!q) continue; const w = Math.max(0, 1 - (i0 - 1 - i) / e.above); if (w <= 0) break; touch(q); moving.set(q, w === 1 ? 1 : w); }
    if (i0 <= 7 && e.above >= i0) for (const q of S.parts) if (q.c === 'bone' && SKULL.test(q.base)) { touch(q); moving.set(q, 1); }
  }
  const eff = {kind:'rigid', p, fr, pivot, xfs, moving, soft:[], e};
  ST.effects.push(eff);
  if (e.soft !== false && !/rib|sternum/.test(p.base)) skinSoft(eff, side);
}
function skinSoft(eff, side) {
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
  const box = new THREE.Box3(); for (const [q] of eff.moving) box.union(q.box); box.expandByScalar(6);
  const out = new Float64Array(6);
  const sx = side === 'R' ? -1 : 1;
  for (const p of S.parts) {
    if (p.c === 'bone' || p.c === 'organ' || !p.box.intersectsBox(box)) continue;
    const a = (p.geo.userData.base || p.geo.attributes.position.array); const nv = a.length / 3;
    const w = new Float32Array(nv), fg = new Int8Array(nv); let any = false;
    for (let i = 0; i < nv; i++) {
      const x = a[i*3], y = a[i*3+1], z = a[i*3+2];
      if (x < box.min.x || x > box.max.x || y < box.min.y || y > box.max.y || z < box.min.z || z > box.max.z) continue;
      if (side !== 'M' && limb !== 'spine' && limb !== 'axial' && x * sx < -1.5) continue;
      nearest3(x, y, z, cls, 2, out);
      if (out[5] < 0) continue;
      if (out[3] >= 0 && out[0] < Math.min(out[1], out[2]) * 0.8) continue;   // closest bone belongs to another region
      const dm = Math.sqrt(out[2]), ds = out[4] < 0 ? 99 : Math.sqrt(out[1]);
      const ww = ds * ds / (ds * ds + dm * dm + 1e-6);
      if (ww < 0.01) continue;
      w[i] = ww * wq[out[5]]; fg[i] = frg[out[5]]; any = true;
    }
    if (any) { touch(p); eff.soft.push({p, w, fg}); }
  }
}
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
  for (const nm of e.m) for (const p of find(nm, side, {loose:true})) { touch(p); p.hl = true; ST.effects.push({kind:'color', p, col:new THREE.Color(e.col || '#e0533c'), k:e.k ?? 0.8}); }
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
function ligPoints(spec, side) {
  return spec.pts.map(([b, s]) => { const p = find1(b, side); return {p, base:landmark(p, side, s)}; });
}
function addDrawn(key, side, kind) {
  const spec = kind === 'nv' ? NV[key] : LIG[key];
  if (!spec || spec.part) return null;
  let pts;
  if (spec.spine) {
    pts = ['first cervical vertebra|atlas', 'fourth cervical vertebra', 'seventh cervical vertebra', 'fourth thoracic vertebra', 'eighth thoracic vertebra', 'twelfth thoracic vertebra', 'first lumbar vertebra']
      .map(n => { const p = n.includes('|') ? find1('atlas', 'M') : find1(n, 'M'); return p ? {p, base:landmark(p, 'M', {f:[0.5,0.5,0.25]})} : null; }).filter(Boolean);
  } else pts = ligPoints(spec, side);
  if (pts.some(x => !x.p)) return null;
  const mat = new THREE.MeshStandardMaterial({color:spec.col || '#dfe9ec', roughness:spec.col ? 0.45 : 0.22, metalness:0.05, emissive:new THREE.Color(spec.col || '#7fa9b8').multiplyScalar(spec.col ? 0.12 : 0.18)});
  mat.userData.base = mat.color.clone();
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.userData = {layer:kind === 'nv' ? 'nv' : 'lig', mat, pick:true, label:spec.n, drawn:true, info:key};
  const L = {key, spec, side, pts, mesh, g:0, kind};
  get().fxGroup.add(mesh); ST.ligs.push(L);
  return L;
}
function rebuildDrawn(L, t) {
  const P = L.pts.map(x => xfPoint(x.base, x.p, t));
  const g = L.g * t; const r = L.spec.r;
  if (L.spec.mid) { const m = P[0].clone().lerp(P[P.length - 1], 0.5).add(V(...L.spec.mid)); P.splice(1, 0, m); }
  let geo;
  const mk = (arr, rad) => { if (arr.length === 2) { const m = arr[0].clone().lerp(arr[1], 0.5); arr = [arr[0], m, arr[1]]; } const c = new THREE.CatmullRomCurve3(arr); return new THREE.TubeGeometry(c, 24, rad, 8, false); };
  const fixed = ST.tx.has('repair');
  if (L.g >= 3 && t > 0.02 && !fixed) {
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
  if (L.g) L.mesh.userData.mat.color.copy(base).lerp(new THREE.Color(fixed ? '#f1e7c9' : L.g >= 3 ? '#c22a35' : L.g === 2 ? '#d4544f' : '#de8a74'), Math.min(1, t * 1.2));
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
  return out;
}

// ---------- markers (effusion, haematoma, bursa, abscess...) ----------
const MK = {effusion:['#e8d26a', 0.42], blood:['#5d0b12', 0.82], pus:['#c9bf53', 0.75], bursa:['#7fb2e6', 0.5], edema:['#6aa6d6', 0.28], gas:['#d8e6ee', 0.5], crystal:['#f6f2ff', 0.85], cyst:['#9fd4c0', 0.55], tumor:['#8a6db0', 0.8], ischemia:['#5a6fb0', 0.5], heat:['#ff6a3d', 0.4]};
function addMarker(e, side) {
  const p = find1(e.b, side); if (!p) return;
  const base = landmark(p, side, e.at || {f:[0.5,0.5,0.5]});
  const [col, op] = MK[e.k] || MK.effusion;
  const mat = new THREE.MeshStandardMaterial({color:col, roughness:0.25, transparent:true, opacity:op, depthWrite:false, emissive:new THREE.Color(col).multiplyScalar(0.15)});
  const g = new THREE.SphereGeometry(1, 28, 18);
  if (e.k === 'crystal' || e.k === 'gas') { const gs = []; for (let i = 0; i < 14; i++) { const s = new THREE.SphereGeometry(0.18 + Math.random() * 0.2, 8, 6); s.translate((Math.random() - .5) * 1.6, (Math.random() - .5) * 1.6, (Math.random() - .5) * 1.6); gs.push(s); } }
  const m = new THREE.Mesh(g, mat); m.userData = {layer:'fx', mat, op, pick:true, label:e.label || markerLabel(e.k)};
  m.renderOrder = 5;
  get().fxGroup.add(m); ST.marks.push({m, base, p, r:e.r || [2,2,2], e});
}
const markerLabel = k => ({effusion:'Joint effusion', blood:'Haematoma', pus:'Pus / abscess', bursa:'Inflamed bursa', edema:'Soft tissue oedema', gas:'Gas in tissue', crystal:'Crystal deposits', cyst:'Cyst', tumor:'Lesion', ischemia:'Ischaemic tissue', heat:'Inflammation'})[k] || 'Marker';

// ---------- hardware ----------
const METAL = () => new THREE.MeshStandardMaterial({color:'#c9ced6', roughness:0.25, metalness:0.95});
function hwMesh(geo, mat) { const m = new THREE.Mesh(geo, mat || METAL()); m.userData = {layer:'fx', mat:m.material, hw:true, pick:true, label:'Hardware'}; get().fxGroup.add(m); ST.hw.push(m); return m; }
function orient(mesh, from, to) { const d = V().subVectors(to, from), L = d.length(); mesh.position.copy(from).addScaledVector(d, 0.5); mesh.quaternion.setFromUnitVectors(V(0,1,0), d.normalize()); return L; }
function cyl(r, from, to, mat) { const L = from.distanceTo(to); const m = hwMesh(new THREE.CylinderGeometry(r, r, L, 14), mat); orient(m, from, to); return m; }
function surfaceOffset(p, at, dir) {
  const a = p.geo.userData.base || p.geo.attributes.position.array; const fr = boneFrame(p); let best = 0;
  for (let i = 0; i < a.length; i += 3) { const r = V(a[i] - at.x, a[i+1] - at.y, a[i+2] - at.z); if (Math.abs(r.dot(fr.ax)) > 1.2) continue; best = Math.max(best, r.dot(dir)); }
  return best || 1.2;
}
function buildHardware(kind, side) {
  const fe = ST.effects.find(e => e.kind === 'rigid' && e.e.fr) || ST.effects.find(e => e.kind === 'rigid');
  const scn = ST.scn; const hb = scn.hwb ? find1(scn.hwb, side) : fe && fe.p; if (!hb) return;
  const fr = boneFrame(hb); const f = scn.hwf ?? (fe && fe.e.f) ?? 0.5; const at = fr.at(f);
  const mk = (s) => fr.at(Math.min(0.98, Math.max(0.02, f + s / fr.len)));
  const dirName = scn.plateDir || 'lat';
  if (kind === 'plate') {
    const dir = dirVec(dirName, fr).clone(); const off = surfaceOffset(hb, at, dir) + 0.25;
    const L = Math.min(16, fr.len * 0.55); const a = mk(-L / 2).addScaledVector(dir, off), b = mk(L / 2).addScaledVector(dir, off);
    const plate = hwMesh(new THREE.BoxGeometry(1.3, 1, 0.38)); orient(plate, a, b); plate.scale.set(1, a.distanceTo(b), 1);
    plate.lookAt && 0;
    for (let s = -L / 2 + 1; s <= L / 2 - 1; s += 1.6) { if (Math.abs(s) < 1) continue; const c = mk(s); cyl(0.17, c.clone().addScaledVector(dir, off + 0.5), c.clone().addScaledVector(dir, -off * 0.9)); }
  } else if (kind === 'nail') {
    const a = fr.at(0.03), b = fr.at(0.95); cyl(0.5, a, b);
    for (const s of [0.1, 0.9]) { const c = fr.at(s); const d = dirVec('ant', fr); const w = surfaceOffset(hb, c, d) + 0.6; cyl(0.2, c.clone().addScaledVector(fr.med, w), c.clone().addScaledVector(fr.lat, w)); }
  } else if (kind === 'screws') {
    const d = dirVec(scn.screwDir || 'lat', fr); for (const s of [-0.9, 0.9]) { const c = mk(s); const w = surfaceOffset(hb, c, d) + 0.4; cyl(0.22, c.clone().addScaledVector(d, w), c.clone().addScaledVector(d, -w * 1.1)); }
  } else if (kind === 'kwire') {
    for (const s of [-1, 1]) { const c = mk(s * 0.6); const d = V().addScaledVector(fr.lat, 1).addScaledVector(fr.ax, s * 0.6).normalize(); cyl(0.09, c.clone().addScaledVector(d, 4), c.clone().addScaledVector(d, -3)); }
  } else if (kind === 'exfix') {
    const d = V().addScaledVector(fr.ant, 0.8).addScaledVector(fr.med, 0.6).normalize(); const pins = [];
    for (const s of [-fr.len * 0.3, -fr.len * 0.18, fr.len * 0.18, fr.len * 0.3]) { const c = mk(s); const w = surfaceOffset(hb, c, d); const o = c.clone().addScaledVector(d, w + 7); cyl(0.25, c.clone().addScaledVector(d, -w * 0.6), o); pins.push(o); }
    cyl(0.55, pins[0], pins[3], new THREE.MeshStandardMaterial({color:'#2b3440', roughness:0.4, metalness:0.3}));
  } else if (kind === 'arthro') {
    const head = landmark(hb, side, scn.headAt || {sl:[0.9,1], f:[0.85,0.5,0.5]}); const ball = hwMesh(new THREE.SphereGeometry(2.3, 28, 20)); ball.position.copy(head);
    cyl(0.75, head, fr.at(0.42)); hb.forceHideFrag = 0;
    if (hb.frag) ST.hideFrag0 = hb;
  } else if (kind === 'rods') {
    const v = scn.rodLevels || ['twelfth thoracic vertebra', 'first lumbar vertebra', 'second lumbar vertebra'];
    for (const sx of [-1.8, 1.8]) { const ps = v.map(n => { const q = find1(n, 'M'); return q ? landmark(q, 'M', {f:[0.5,0.5,0.0]}).add(V(sx, 0, -0.6)) : null; }).filter(Boolean); if (ps.length < 2) continue; cyl(0.32, ps[0].clone().add(V(0, 1.2, 0)), ps[ps.length - 1].clone().add(V(0, -1.2, 0))); for (const q of ps) cyl(0.26, q.clone().add(V(0, 0, -0.8)), q.clone().add(V(-sx * 0.5, 0, 3.5))); }
  } else if (kind === 'cast' || kind === 'splint' || kind === 'boot' || kind === 'sling') {
    const skin = S.parts.find(p => p.c === 'skin'); const a = skin.geo.userData.base || skin.geo.attributes.position.array;
    const span = scn.castSpan || [-14, 14]; const prof = []; const N = 14;
    for (let i = 0; i <= N; i++) {
      const s = span[0] + (span[1] - span[0]) * i / N; const c = mk(s); let r = 0, cnt = 0;
      for (let j = 0; j < a.length; j += 3) { const q = V(a[j] - c.x, a[j+1] - c.y, a[j+2] - c.z); const h = q.dot(fr.ax); if (Math.abs(h) > 1.2) continue; const rr = q.addScaledVector(fr.ax, -h).length(); if (rr < 11 && rr > r) { r = rr; } cnt++; }
      prof.push(new THREE.Vector2(Math.max(2.5, Math.min(r, 10)) + 0.55, s));
    }
    const geo = new THREE.LatheGeometry(prof, 40, 0, kind === 'splint' ? Math.PI : Math.PI * 2);
    const mat = new THREE.MeshStandardMaterial({color:kind === 'splint' ? '#e9e3d2' : '#3c79c9', roughness:0.8, transparent:true, opacity:0.55, depthWrite:false, side:THREE.DoubleSide});
    const m = hwMesh(geo, mat); m.userData.hw = false; m.userData.op = 0.55; m.userData.label = kind === 'splint' ? 'Splint' : 'Cast';
    m.position.copy(at); m.quaternion.setFromUnitVectors(V(0, 1, 0), fr.ax);
    if (kind === 'splint') m.rotateY(dirName === 'lat' ? 0 : Math.PI);
  } else if (kind === 'fasciotomy') {
    const sk = S.parts.find(p => p.c === 'skin');
    for (const sgn of [1, -1]) { const d = V().addScaledVector(fr.lat, sgn > 0 ? 1 : -0.2).addScaledVector(fr.ant, sgn > 0 ? 0.4 : 0.2).normalize(); if (sgn < 0) d.copy(fr.med); const a = mk(-fr.len * 0.3), b = mk(fr.len * 0.3); const off = 4.4;
      const g = new THREE.BoxGeometry(0.5, 1, 0.5); const m = hwMesh(g, new THREE.MeshStandardMaterial({color:'#5a0d14', roughness:0.6})); m.userData.hw = false; orient(m, a.addScaledVector(d, off), b.addScaledVector(d, off)); m.scale.set(1, fr.len * 0.6, 1); }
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
function dispK(t) { const red = ST.tx.has('reduce') || [...ST.tx].some(x => ST.scn?.txReduce?.includes(x)); return t * (red ? 0.0 : 1); }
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
      for (const s of e.soft) {
        const a = s.p.geo.attributes.position.array, b = s.p.geo.userData.base; const fg = s.fg;
        for (let i = 0; i < s.w.length; i++) { const w = s.w[i]; if (!w) continue; const xf = (fg[i] === 1 || !e.p.frag) ? e.xfs[0] : (e.p.frag.xfs[fg[i]] || e.xfs[0]);
          applyXf(xf, k, b[i*3], b[i*3+1], b[i*3+2], out); a[i*3] += (out.x - b[i*3]) * w; a[i*3+1] += (out.y - b[i*3+1]) * w; a[i*3+2] += (out.z - b[i*3+2]) * w; }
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
  for (const M of ST.marks) { const s = Math.max(0.001, t * (ST.tx.size && M.e.tx !== false ? 0.35 : 1)); M.m.position.copy(xfPoint(M.base, M.p, t)); M.m.scale.set(M.r[0] * s, M.r[1] * s, M.r[2] * s); }
  emit('mon', monValues(t));
  redraw();
}
function rigidApply(xf, k, a, n, b, nb, frag, hide0) {
  const out = V(), nn = V();
  const nv = a.length / 3;
  for (let i = 0; i < nv; i++) {
    let x = xf; let kk = k;
    if (frag) { const f = frag.fragId[i]; if (f === 0) { if (hide0) { a[i*3] = a[i*3+1] = a[i*3+2] = 0; } continue; } x = frag.xfs[f]; if (frag.soft) kk = k; }
    applyXf(x, kk, b[i*3], b[i*3+1], b[i*3+2], out); a[i*3] = out.x; a[i*3+1] = out.y; a[i*3+2] = out.z;
    const q = new THREE.Quaternion().slerp(x.q, kk); nn.set(nb[i*3], nb[i*3+1], nb[i*3+2]).applyQuaternion(q); n[i*3] = nn.x; n[i*3+1] = nn.y; n[i*3+2] = nn.z;
  }
}

export function clear() { restore(); ST.scn = null; ST.tx.clear(); ST.hideFrag0 = null; applyLayers(); redraw(); }
export function load(scn, side) {
  if (!GRID) buildGrid();
  restore(); ST.tx.clear(); ST.hideFrag0 = null; ST.scn = scn; ST.side = side;
  for (const e of scn.fx || []) {
    if (e.fr || e.dis) rigidEffect({...e, b:e.fr || e.dis, fr:!!e.fr}, side);
    else if (e.tear) tearEffect({...e, m:e.tear}, side);
    else if (e.swell) swellEffect({...e, m:[].concat(e.swell)}, side);
    else if (e.col) colorEffect({...e, m:[].concat(e.col), col:e.c}, side);
    else if (e.wedge) wedgeEffect({...e, b:e.wedge}, side);
    else if (e.mark) addMarker({...e, b:e.mark}, side);
    else if (e.lig) for (const [key, g] of Object.entries(e.lig)) { const L = addDrawn(key, side, 'lig'); if (L) L.g = g; }
    else if (e.nv) for (const key of [].concat(e.nv)) { const L = addDrawn(key, side, 'nv'); if (L) { L.mesh.userData.mat.emissive = new THREE.Color(L.spec.col).multiplyScalar(0.45); } }
  }
  for (const key of scn.ligs || []) if (!ST.ligs.find(l => l.key === key)) addDrawn(key, side, 'lig');
  applyLayers(); setT(ST.t);
}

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
function skinArr() { const sk = S.parts.find(p => p.c === 'skin'); return sk ? (sk.geo.userData.base || sk.geo.attributes.position.array) : null; }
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
  const T = txTarget(); const scn = ST.scn || {};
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
    const r = limbRadius(c, ax) + 0.7; const navy = FABRIC('#24324a');
    for (const s of [-8.5, 8.5]) { const cc = c.clone().addScaledVector(ax, s); band(cc, ax, limbRadius(cc, ax) + 0.7, 4.5, navy, 'Brace cuff'); }
    const lat = V().crossVectors(ax, V(0, 0, 1)).normalize(); if (lat.lengthSq() < 0.1) lat.set(1, 0, 0);
    for (const sg of [1, -1]) { const o = lat.clone().multiplyScalar(sg * (r + 0.4)); cyl(0.25, c.clone().add(o).addScaledVector(ax, -10.5), c.clone().add(o).addScaledVector(ax, 10.5));
      const hinge = hwMesh(new THREE.CylinderGeometry(1.1, 1.1, 0.5, 24)); hinge.position.copy(c).add(o); hinge.quaternion.setFromUnitVectors(V(0, 1, 0), lat); hinge.userData.label = 'Brace hinge'; }
  } else if (kind === 'traction') {
    const tb = find1('tibia', side); if (!tb) return; const fr = boneFrame(tb); const pin = fr.at(0.12);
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
      tubeAlong([top, top.clone().lerp(a, 0.5).add(V(0, 0, 6)), a.clone().add(V(0, 0, 4))], 0.45, FABRIC('#4f86c6'), 'Pavlik harness strap'); }
  } else if (kind === 'tkr') {
    const fe = find1('femur', side), tb = find1('tibia', side); if (!fe || !tb) return;
    const ff = boneFrame(fe), tf = boneFrame(tb);
    const fc = landmark(fe, side, {sl:[0, 0.05], f:[0.5, 0.5, 0.55]});
    const shell = hwMesh(new THREE.CylinderGeometry(2.7, 2.7, 7.6, 32, 1, true, Math.PI * 0.15, Math.PI * 1.1)); shell.position.copy(fc).add(V(0, 0.6, 0));
    shell.quaternion.setFromUnitVectors(V(0, 1, 0), ff.lat); shell.rotateY(Math.PI); shell.userData.label = 'Femoral component';
    const tt = landmark(tb, side, {sl:[0.97, 1], f:[0.5, 1, 0.5]});
    const tray = hwMesh(new THREE.CylinderGeometry(3.6, 3.6, 0.45, 32)); tray.position.copy(tt); tray.userData.label = 'Tibial tray';
    const poly = softMesh(new THREE.CylinderGeometry(3.4, 3.4, 0.9, 32), new THREE.MeshStandardMaterial({color:'#f3f1ea', roughness:0.5}), 'Plastic insert'); poly.position.copy(tt).add(V(0, 0.65, 0));
    cyl(0.6, tt, tt.clone().addScaledVector(tf.ax, 5));
  } else if (kind === 'cup') {
    const fe = find1('femur', side); if (!fe) return; const fr = boneFrame(fe);
    const head = landmark(fe, side, scn.headAt || {sl:[0.9,1], f:[0.85,0.5,0.5]}); const d = V().subVectors(head, fr.at(0.42)).normalize();
    const cup = hwMesh(new THREE.SphereGeometry(2.75, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)); cup.material.side = THREE.DoubleSide; cup.position.copy(head); cup.quaternion.setFromUnitVectors(V(0, 1, 0), d); cup.userData.label = 'Acetabular cup';
  } else if (kind === 'kyphoNeedles') {
    const e = ST.effects.find(x => x.kind === 'wedge'); if (!e) return; const c = e.p.box.getCenter(V());
    for (const sx of [-1.4, 1.4]) { const a = c.clone().add(V(sx * 0.6, 0, 0.4)), b = c.clone().add(V(sx * 3.2, 1.5, -10)); cyl(0.16, a, b).userData.label = 'Cement cannula'; cyl(0.45, b, b.clone().add(V(sx * 0.3, 0.2, -2)), new THREE.MeshStandardMaterial({color:'#3a7bd5'})); }
  } else if (kind === 'sling') {
    const ra = find1('radius', side), cl = find1('seventh cervical vertebra', 'M'); if (!ra) return; const fr = boneFrame(ra);
    const a = fr.at(0.05), b = fr.at(0.97); const c = a.clone().lerp(b, 0.5); const r = limbRadius(c, fr.ax) + 0.9;
    const pouch = softMesh(new THREE.CylinderGeometry(r, r * 0.9, a.distanceTo(b) * 1.1, 28, 1, true, Math.PI * 0.5, Math.PI * 1.15), FABRIC('#3b5f8a'), 'Arm sling'); pouch.position.copy(c); pouch.quaternion.setFromUnitVectors(V(0, 1, 0), fr.ax.clone().negate());
    if (cl) { const nk = landmark(cl, 'M', {f:[0.5,0.5,0.5]}); const sg = side === 'L' ? 1 : -1;
      tubeAlong([b.clone().add(V(0, 0, 3)), b.clone().lerp(nk, 0.5).add(V(-sg * 6, 0, 12)), nk.clone().add(V(-sg * 6, 2, 5)), nk.clone().add(V(0, 3, -4)), nk.clone().add(V(sg * 6, 2, 3)), a.clone().add(V(0, 2, 4))], 0.9, FABRIC('#3b5f8a'), 'Sling strap'); }
  } else if (kind === 'boot') {
    const tb = find1('tibia', side); if (!tb) return; const fr = boneFrame(tb); const shell = new THREE.MeshStandardMaterial({color:'#4a4f57', roughness:0.7, transparent:true, opacity:0.85, side:THREE.DoubleSide});
    const prof = []; for (let i = 0; i <= 10; i++) { const f = 0.45 + 0.53 * i / 10; prof.push(new THREE.Vector2(limbRadius(fr.at(f), fr.ax) + 0.8, (f - 0.45) * fr.len)); }
    const leg = softMesh(new THREE.LatheGeometry(prof, 36), shell, 'Walking boot'); leg.position.copy(fr.at(0.45)); leg.quaternion.setFromUnitVectors(V(0, 1, 0), fr.ax);
    const ca = find1('calcaneus', side), mt = find1('second metatarsal bone', side);
    if (ca && mt) { const h = landmark(ca, side, {f:[0.5,0,0.1]}), t2 = landmark(mt, side, {f:[0.5,0,1]}); const L = h.distanceTo(t2) + 5; const mid = h.clone().lerp(t2, 0.5).add(V(0, -1.6, 0));
      const sole = softMesh(new THREE.BoxGeometry(9, 2.6, L), new THREE.MeshStandardMaterial({color:'#2a2d33', roughness:0.9}), 'Rocker sole'); sole.position.copy(mid); sole.lookAt(t2.clone().add(V(0, -1.6, 0))); }
    for (const f of [0.55, 0.72, 0.88]) band(fr.at(f), fr.ax, limbRadius(fr.at(f), fr.ax) + 1.05, 2.2, FABRIC('#15181c'), 'Boot strap');
  } else if (kind === 'repairStitches') {
    const blue = new THREE.MeshStandardMaterial({color:'#2347b5', roughness:0.5});
    for (const e of ST.effects) if (e.kind === 'tear') { const Tt = e.p.tear; for (let i = -2; i <= 2; i++) { const c = Tt.P.clone().addScaledVector(Tt.U, i * 0.7); const m = cyl(0.07, c.clone().addScaledVector(Tt.ax, -1.3), c.clone().addScaledVector(Tt.ax, 1.3), blue); m.userData.label = 'Sutures'; } }
    for (const L of ST.ligs) if (L.g >= 3) { const P = L.pts.map(x => xfPoint(x.base, x.p, ST.t)); const A = P[0], B = P[P.length - 1]; const d = V().subVectors(B, A).normalize();
      cyl(0.35, A.clone().addScaledVector(d, -1.6), A.clone().addScaledVector(d, 0.2)).userData.label = 'Graft fixation screw'; cyl(0.35, B.clone().addScaledVector(d, -0.2), B.clone().addScaledVector(d, 1.6)).userData.label = 'Graft fixation screw'; }
  } else if (kind === 'rest') {
    if (!T) return; const d = outDir(); const sk = skinHit(T.p, d);
    const ice = softMesh(new THREE.BoxGeometry(7, 5, 1.6), GLASS('#bfe3f5', 0.75), 'Ice pack'); ice.position.copy(sk).addScaledVector(d, 1.4); ice.lookAt(sk.clone().addScaledVector(d, 10));
    const ax = limbAxis(T.part); if (!/chest|spine|pelvis|head|whole/.test(scn.r || '')) band(T.p, ax, limbRadius(T.p, ax) + 0.5, 9, FABRIC('#d9c49b'), 'Compression bandage');
  } else if (kind === 'drain') {
    if (!T) return; const d = outDir().add(V(side === 'L' ? 0.5 : -0.5, -0.3, 0)).normalize(); const sk = skinHit(T.p, d); const end = sk.clone().addScaledVector(d, 8).add(V(0, -6, 0));
    tubeAlong([T.p, sk, sk.clone().addScaledVector(d, 4), end], 0.2, GLASS('#f4f4f4', 0.75), 'Surgical drain');
    const bulb = softMesh(new THREE.SphereGeometry(1.8, 20, 14), GLASS('#e8e8e8', 0.5), 'Drain bulb'); bulb.position.copy(end).add(V(0, -1.6, 0)); bulb.scale.set(1, 1.3, 1);
    const fl = softMesh(new THREE.SphereGeometry(1.3, 16, 12), new THREE.MeshStandardMaterial({color:'#8e2b2b', roughness:0.4}), 'Drained fluid'); fl.position.copy(end).add(V(0, -2.3, 0)); fl.scale.set(1, 0.6, 1);
  } else if (kind === 'abx') ivLine('#f3e7a6', 'IV antibiotic bag', side);
  else if (kind === 'factor') ivLine('#f2c6cf', 'Clotting factor infusion', side);
}
const TX2 = new Set(['inject', 'arthroscopy', 'brace', 'traction', 'harness', 'tkr', 'sling', 'boot', 'rest', 'drain', 'abx', 'factor']);

export function toggleTx(kind, on) {
  if (on) ST.tx.add(kind); else ST.tx.delete(kind);
  for (const m of ST.hw.splice(0)) { get().fxGroup.remove(m); m.geometry.dispose(); }
  for (const k of ST.tx) { if (TX2.has(k)) buildTx2(k, ST.side); else if (!['reduce', 'repair', 'kypho'].includes(k)) buildHardware(k, ST.side); }
  if (ST.tx.has('arthro')) buildTx2('cup', ST.side);
  if (ST.tx.has('repair')) buildTx2('repairStitches', ST.side);
  if (ST.tx.has('kypho')) { buildCement(); buildTx2('kyphoNeedles', ST.side); }
  applyLayers();
  setT(ST.t);
}
function buildCement() {
  const e = ST.effects.find(x => x.kind === 'wedge'); if (!e) return; const c = e.p.box.getCenter(V());
  const m = hwMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({color:'#f4f4f0', roughness:0.5})); m.position.copy(c).add(V(0, 0, 0.6)); m.scale.set(1.5, 0.8, 1.2);
}
// default drawn ligaments shown in anatomy mode for a region
export function showRegionLigs(keys, side) { for (const k of keys) if (!ST.ligs.find(l => l.key === k && l.side === side)) addDrawn(k, side, 'lig'); applyLayers(); setT(ST.t); }
export const LIGS = LIG, NVS = NV;
