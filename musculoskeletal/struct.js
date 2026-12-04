// Body-wide drawn structures: extra ligaments (hip, spine, pelvis, shoulder capsule and labrum, elbow, wrist, foot),
// peripheral nerves, arteries and the veins used for vascular access. Every path is anchored to bone landmarks
// (bone, slice of its height, fractions of that slice's box, offset in cm), so it follows fractures and pull apart.
// Paths are approximate teaching drawings, not surgical anatomy.
import {THREE, find1, landmark} from './core.js?v=25';
import {INFO} from './anatomy.js?v=25';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// P(bone, [slice from, to], [medial 0=lateral..1=medial, up, anterior], [lateral cm, up cm, anterior cm])
const P = (b, sl, f, o, snap) => [b, o && !Array.isArray(o) ? {sl, f, snap, ...o} : {sl, f, o, snap}];

// A landmark on a bone for one side. Midline bones (vertebrae, sacrum, sternum) are mirrored for the left side,
// so fraction 0 always means "toward this side". Offsets: o[0] is lateral for that side.
export function lm(name, side, spec) {
  const p = find1(name, side === 'M' ? 'R' : side); if (!p) return {p:null};
  if (spec.abs) {   // a point given in resting-body cm for the right side, carried by this bone (mirrored on the left)
    const pR = find1(name, 'R'); const off = V(...spec.abs).sub(pR.box.getCenter(V())); if (side === 'L') off.x = -off.x;
    const base = p.box.getCenter(V()).add(off);
    if (spec.snap) { const a = verts(p); let best = 1e18, bi = 0; for (let i = 0; i < a.length; i += 3) { const d = (a[i] - base.x) ** 2 + (a[i+1] - base.y) ** 2 + (a[i+2] - base.z) ** 2; if (d < best) { best = d; bi = i; } } base.set(a[bi], a[bi+1], a[bi+2]); }
    return {p, base};
  }
  const f = spec.f || [0.5, 0.5, 0.5];
  const mirror = p.side === 'M' && side === 'L';
  const base = landmark(p, p.side === 'M' ? 'R' : side, {sl:spec.sl, f:mirror ? [1 - f[0], f[1], f[2]] : f, snap:spec.snap});
  if (spec.o) { const sg = side === 'L' ? 1 : -1; base.add(V(sg * spec.o[0], spec.o[1], spec.o[2])); }
  if (spec.ox) base.add(V(...spec.ox));
  return {p, base};
}
const pts = list => side => list.map(([b, s]) => lm(b, side, s || {}));

// ---------- helpers for rings (labrum, capsule, annular ligament) ----------
function verts(p) { return p.geo.userData.base || p.geo.attributes.position.array; }
function nearest(p, pt, maxD = 1e9) {
  const a = verts(p); let best = maxD * maxD, bi = -1;
  for (let i = 0; i < a.length; i += 3) { const d = (a[i] - pt.x) ** 2 + (a[i+1] - pt.y) ** 2 + (a[i+2] - pt.z) ** 2; if (d < best) { best = d; bi = i; } }
  return bi < 0 ? null : V(a[bi], a[bi+1], a[bi+2]);
}
// centre of the ball of the femur or humerus: least-squares sphere through the top, midline-side surface of the bone
function headCentre(p) {
  const a = verts(p), bb = p.box, plus = p.side === 'R';   // right side: the midline is +x
  const edge = plus ? bb.max.x : bb.min.x; const sel = [];
  for (let i = 0; i < a.length; i += 3) if (a[i+1] > bb.max.y - 5.5 && Math.abs(a[i] - edge) < 4.2) sel.push([a[i], a[i+1], a[i+2]]);
  if (sel.length < 10) return bb.getCenter(V());
  // solve x^2+y^2+z^2 = 2ax + 2by + 2cz + d
  const M = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], r = [0,0,0,0];
  for (const [x, y, z] of sel) { const row = [2*x, 2*y, 2*z, 1], w = x*x + y*y + z*z; for (let i = 0; i < 4; i++) { r[i] += row[i] * w; for (let j = 0; j < 4; j++) M[i][j] += row[i] * row[j]; } }
  for (let i = 0; i < 4; i++) { let mx = i; for (let k = i + 1; k < 4; k++) if (Math.abs(M[k][i]) > Math.abs(M[mx][i])) mx = k; [M[i], M[mx]] = [M[mx], M[i]]; [r[i], r[mx]] = [r[mx], r[i]];
    for (let k = 0; k < 4; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j < 4; j++) M[k][j] -= f * M[i][j]; r[k] -= f * r[i]; } }
  const c = V(r[0] / M[0][0], r[1] / M[1][1], r[2] / M[2][2]);
  return isFinite(c.x) && c.distanceTo(bb.getCenter(V())) < 60 ? c : bb.getCenter(V());
}
function frame(axis) { const ax = axis.clone().normalize(); const ref = Math.abs(ax.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0); const u = V().crossVectors(ax, ref).normalize(); const v = V().crossVectors(ax, u).normalize(); return {ax, u, v}; }
// ellipse of n points around c in the plane at right angles to axis; optionally pulled onto the nearest vertex of a bone
function ring(c, axis, rx, ry, n, snapTo, snapD) {
  const {u, v} = frame(axis); const out = [];
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; const q = c.clone().addScaledVector(u, Math.cos(t) * rx).addScaledVector(v, Math.sin(t) * ry);
    out.push(snapTo ? (nearest(snapTo, q, snapD) || q) : q); }
  return out;
}
// outline of a bone's cross-section in a horizontal band, pushed outward by `grow` cm
function sliceRing(p, sl, grow, n = 14) {
  const a = verts(p), bb = p.box, H = bb.max.y - bb.min.y, y0 = bb.min.y + sl[0] * H, y1 = bb.min.y + sl[1] * H;
  const c = V(); let k = 0; for (let i = 0; i < a.length; i += 3) if (a[i+1] >= y0 && a[i+1] <= y1) { c.x += a[i]; c.y += a[i+1]; c.z += a[i+2]; k++; }
  if (!k) return []; c.divideScalar(k);
  const best = new Array(n).fill(0);
  for (let i = 0; i < a.length; i += 3) { if (a[i+1] < y0 || a[i+1] > y1) continue; const dx = a[i] - c.x, dz = a[i+2] - c.z; const b = Math.floor(((Math.atan2(dz, dx) + Math.PI) / (2 * Math.PI)) * n) % n; best[b] = Math.max(best[b], Math.hypot(dx, dz)); }
  const r0 = best.filter(Boolean).reduce((s, x) => s + x, 0) / Math.max(1, best.filter(Boolean).length);
  return best.map((r, i) => { const t = (i + 0.5) / n * 2 * Math.PI - Math.PI; const rr = (r || r0) + grow; return V(c.x + Math.cos(t) * rr, c.y, c.z + Math.sin(t) * rr); });
}
const cache = new Map();
function joint(kind, side) {   // ball and socket geometry, computed once per side
  const k = kind + side; if (cache.has(k)) return cache.get(k);
  let J = null;
  if (kind === 'hip') {
    const fem = find1('femur', side), hip = find1('hip bone', side); if (!fem || !hip) return null;
    const c = headCentre(fem); const rim = nearest(hip, c); const axis = c.clone().sub(rim).normalize();   // from socket floor out through the head
    const acet = ring(c.clone().addScaledVector(axis, 0.2), axis, 2.75, 2.75, 18, hip, 1.6);
    const it = landmark(fem, side, {sl:[0.88, 0.92], f:[0.35, 0.5, 0.55]});
    const nAx = it.clone().sub(c).normalize();
    const neck = ring(c.clone().lerp(it, 0.72), nAx, 1.9, 1.7, 18);
    J = {fem, hip, c, axis, acet, neck};
  } else if (kind === 'shoulder') {
    const hum = find1('humerus', side), sca = find1('scapula', side); if (!hum || !sca) return null;
    const c = headCentre(hum); const g = nearest(sca, c); const axis = c.clone().sub(g).normalize();
    const glen = ring(g.clone().addScaledVector(axis, 0.15), axis, 1.35, 1.85, 18, sca, 1.2);
    const neck = ring(c.clone().addScaledVector(axis, 0.9), axis, 2.35, 2.35, 18);
    J = {hum, sca, c, axis, g, glen, neck};
  }
  cache.set(k, J); return J;
}
const on = (p, q) => ({p, base:q.clone()});
// ring builders return {p, base} lists; capsules return two rings to loft between
function labrum(kind) { return side => { const J = joint(kind, side); if (!J) return [{p:null}]; const p = kind === 'hip' ? J.hip : J.sca; return (kind === 'hip' ? J.acet : J.glen).map(q => on(p, q)); }; }
function capsule(kind) { return side => { const J = joint(kind, side); if (!J) return null;
  const sock = kind === 'hip' ? J.hip : J.sca, ball = kind === 'hip' ? J.fem : J.hum; const A = kind === 'hip' ? J.acet : J.glen, cA = A.reduce((s, q) => s.add(q), V()).divideScalar(A.length);
  return [A.map(q => on(sock, q.clone().sub(cA).multiplyScalar(1.12).add(cA))), (kind === 'hip' ? J.neck : J.neck).map(q => on(ball, q))]; }; }
// a thickened band of the capsule on one face of the joint: dir = [lateral, up, forward] for that side
function capsuleDir(kind, dir) { return side => { const J = joint(kind, side); if (!J) return [{p:null}];
  const sock = kind === 'hip' ? J.hip : J.sca, ball = kind === 'hip' ? J.fem : J.hum, A = kind === 'hip' ? J.acet : J.glen, B = J.neck;
  const d = V((side === 'L' ? 1 : -1) * dir[0], dir[1], dir[2]).normalize();
  const pick = R => { const c = R.reduce((s, q) => s.add(q), V()).divideScalar(R.length); let best = R[0], bd = -1e9; for (const q of R) { const v = q.clone().sub(c).dot(d); if (v > bd) { bd = v; best = q; } } return best.clone().sub(c).multiplyScalar(1.1).add(c); };
  return [on(sock, pick(A)), on(ball, pick(B))]; }; }
function capsuleBand(kind, from, to) { return side => { const J = joint(kind, side); if (!J) return [{p:null}];
  const sock = kind === 'hip' ? J.hip : J.sca, ball = kind === 'hip' ? J.fem : J.hum, A = kind === 'hip' ? J.acet : J.glen;
  return [on(sock, A[from]), on(ball, J.neck[to])]; }; }

const LIG = 'lig', NERVE = 'nerve', ART = 'artery', VEIN = 'vein';
const YEL = '#f1c94a', RED = '#c4232e', BLUE = '#3f63b8', FLAV = '#d8c25a';
export const STRUCT = {
  // ---------- hip ----------
  HIPLAB:{n:'Acetabular labrum', kind:LIG, closed:1, pts:labrum('hip'), r:0.34, col:'#bfe0ee', info:'Ring of fibrocartilage around the rim of the hip socket. Deepens the socket and seals the joint; tears cause groin pain and clicking, often with femoroacetabular impingement.'},
  HIPCAP:{n:'Hip joint capsule', kind:LIG, loft:capsule('hip'), op:0.5, col:'#cfe3f0', info:'Strong fibrous sleeve from the acetabular rim to the femoral neck. The retinacular arteries to the femoral head run along it, which is why displaced intracapsular neck fractures cause avascular necrosis.'},
  ILIOFEM:{n:'Iliofemoral ligament (Y ligament)', kind:LIG, pts:capsuleDir('hip', [0.3, 0.55, 1]), r:0.5, info:'The strongest ligament in the body: anterior inferior iliac spine to the intertrochanteric line. Stops the hip over-extending, so you can stand without muscle effort. Posterior hip dislocation needs the hip flexed, when this ligament is slack.'},
  PUBOFEM:{n:'Pubofemoral ligament', kind:LIG, pts:capsuleDir('hip', [-0.6, -0.7, 0.6]), r:0.4, info:'Superior pubic ramus to the lower femoral neck. Limits abduction and extension.'},
  ISCHFEM:{n:'Ischiofemoral ligament', kind:LIG, pts:capsuleDir('hip', [0.2, -0.2, -1]), r:0.4, info:'Ischium behind the socket to the base of the greater trochanter. Limits internal rotation.'},
  // ---------- pelvis and spine ----------
  SACSP:{n:'Sacrospinous ligament', kind:LIG, pts:pts([P('sacrum', [0.05, 0.25], [0.2, 0.5, 0.5], null, 1), P('hip bone', [0.22, 0.28], [0.6, 0.5, 0.1], null, 1)]), r:0.4, flat:1, info:'Lower sacrum and coccyx to the ischial spine. Turns the sciatic notch into the greater sciatic foramen (piriformis, sciatic nerve) and the lesser sciatic foramen (pudendal nerve).'},
  SACTUB:{n:'Sacrotuberous ligament', kind:LIG, pts:pts([P('sacrum', [0.15, 0.45], [0.05, 0.5, 0.1], null, 1), P('hip bone', [0.0, 0.08], [0.55, 0.5, 0.2], null, 1)]), r:0.5, flat:1, info:'Back of the sacrum to the ischial tuberosity; resists the sacrum tipping forward. Part of the hamstring origin blends with it.'},
  PSIL:{n:'Posterior sacroiliac ligaments', kind:LIG, pts:pts([P('sacrum', [0.65, 0.85], [0.15, 0.5, 0.1], null, 1), P('hip bone', [0.75, 0.82], [0.85, 0.5, 0.05], null, 1)]), r:0.5, flat:1, info:'Thick bands behind the sacroiliac joint: the main stabilisers of the posterior pelvic ring. Disrupted in vertical shear and open-book pelvic injuries.'},
  ILIOLUMB:{n:'Iliolumbar ligament', kind:LIG, pts:pts([P('fifth lumbar vertebra', [0.4, 0.7], [0.02, 0.5, 0.45], null, 1), P('hip bone', [0.84, 0.9], [0.8, 0.5, 0.2], null, 1)]), r:0.35, info:'Transverse process of L5 to the back of the iliac crest. An L5 transverse process fracture is a clue to a pelvic ring injury.'},
  ALL:{n:'Anterior longitudinal ligament', kind:LIG, m:1, pts:discs(1, 0.5), r:0.38, flat:1, info:'Runs down the front of the vertebral bodies and discs from the skull base to the sacrum. Resists extension; torn in hyperextension injuries and ossified in DISH.'},
  PLL:{n:'Posterior longitudinal ligament', kind:LIG, m:1, pts:discs(0, 0.35), r:0.3, flat:1, info:'Inside the spinal canal on the back of the vertebral bodies. It is narrower over the discs, which is why disc herniations usually go posterolateral. Ossification (OPLL) narrows the canal.'},
  FLAV:{n:'Ligamentum flavum', kind:LIG, m:1, pts:lamina(), r:0.3, col:FLAV, info:'Yellow elastic ligament joining the laminae at the back of the canal. The needle passes through it in a lumbar puncture or epidural (loss of resistance). It thickens with age and contributes to spinal stenosis.'},
  SUPRASP:{n:'Supraspinous and nuchal ligament', kind:LIG, m:1, pts:spinous(), r:0.3, info:'Joins the tips of the spinous processes; in the neck it becomes the nuchal ligament up to the occiput. Widening between spinous processes on imaging suggests a posterior ligament (flexion-distraction) injury.'},
  // ---------- shoulder ----------
  GLAB:{n:'Glenoid labrum', kind:LIG, closed:1, pts:labrum('shoulder'), r:0.27, col:'#bfe0ee', info:'Fibrocartilage ring that deepens the shallow glenoid. Anterior-inferior tears (Bankart) follow anterior dislocation; superior tears (SLAP) involve the biceps anchor.'},
  SHCAP:{n:'Shoulder joint capsule', kind:LIG, loft:capsule('shoulder'), op:0.5, col:'#cfe3f0', info:'Loose capsule from the glenoid rim to the anatomical neck, allowing the largest range of motion of any joint. Thickened in adhesive capsulitis (frozen shoulder); stretched after recurrent dislocation.'},
  IGHL:{n:'Inferior glenohumeral ligament', kind:LIG, pts:capsuleDir('shoulder', [0, -1, 0.5]), r:0.35, info:'The key restraint to anterior dislocation with the arm abducted and externally rotated (the throwing position). Torn with the labrum in a Bankart lesion.'},
  SGHL:{n:'Superior and middle glenohumeral ligaments', kind:LIG, pts:capsuleDir('shoulder', [0, 0.4, 1]), r:0.28, info:'Thickenings of the anterior capsule that limit external rotation and inferior translation with the arm at the side.'},
  CORACR:{n:'Coracoacromial ligament', kind:LIG, pts:pts([P('scapula', [0.75, 0.85], [0.25, 0.6, 1], null, 1), P('scapula', [0.9, 1], [0.05, 0.7, 0.7], null, 1)]), r:0.35, flat:1, info:'Forms the roof of the shoulder (coracoacromial arch) with the acromion. The supraspinatus tendon and bursa can be squeezed under it in impingement.'},
  CORHUM:{n:'Coracohumeral ligament', kind:LIG, pts:pts([P('scapula', [0.75, 0.85], [0.3, 0.6, 1], null, 1), P('humerus', [0.94, 0.98], [0.15, 0.5, 0.75], null, 1)]), r:0.3, info:'Coracoid to the tuberosities over the rotator interval. Tight and thick in frozen shoulder, which blocks external rotation.'},
  // ---------- elbow ----------
  ANNUL:{n:'Annular ligament', kind:LIG, closed:1, pts:side => { const p = find1('radius', side); return p ? sliceRing(p, [0.93, 0.965], 0.18).map(q => on(p, q)) : [{p:null}]; }, r:0.22, info:'Ring that holds the radial head against the ulna while it spins. In nursemaid\'s elbow (pulled elbow) the radial head slips partly out of it.'},
  // ---------- wrist ----------
  TFCC:{n:'Triangular fibrocartilage complex (TFCC)', kind:LIG, pts:pts([P('ulna', [0, 0.04], [0.45, 0.5, 0.5], null, 1), P('triquetral', [0, 1], [0.4, 0.6, 0.5], null, 1)]), r:0.35, flat:1, info:'Cushion and ligament complex on the ulnar side of the wrist that stabilises the distal radioulnar joint. Injured in falls on the outstretched hand: ulnar-sided wrist pain and clicking.'},
  WUCL:{n:'Ulnar collateral ligament of wrist', kind:LIG, pts:pts([P('ulna', [0, 0.03], [0.95, 0.5, 0.35], null, 1), P('pisiform', [0, 1], [0.9, 0.5, 0.4], null, 1)]), r:0.2, info:'Ulnar styloid to the triquetrum and pisiform; limits radial deviation.'},
  WRCL:{n:'Radial collateral ligament of wrist', kind:LIG, pts:pts([P('radius', [0, 0.04], [0.02, 0.5, 0.5], null, 1), P('scaphoid', [0, 1], [0.05, 0.4, 0.5], null, 1)]), r:0.2, info:'Radial styloid to the scaphoid; limits ulnar deviation.'},
  RSC:{n:'Volar radiocarpal ligaments', kind:LIG, pts:pts([P('radius', [0, 0.05], [0.25, 0.5, 1], null, 1), P('capitate', [0, 1], [0.5, 0.5, 1], null, 1)]), r:0.28, flat:1, info:'Strong palmar bands (radioscaphocapitate, long and short radiolunate) that hold the carpus on the radius. Torn in perilunate dislocations.'},
  DRC:{n:'Dorsal radiocarpal ligament', kind:LIG, pts:pts([P('radius', [0, 0.05], [0.5, 0.5, 0], null, 1), P('triquetral', [0, 1], [0.5, 0.5, 0.05], null, 1)]), r:0.25, flat:1, info:'Distal radius (dorsal) to the triquetrum; works with the scapholunate ligament to keep the carpus aligned.'},
  LT:{n:'Lunotriquetral ligament', kind:LIG, pts:pts([P('lunate', [0, 1], [0.9, 0.6, 0.5], null, 1), P('triquetral', [0, 1], [0.1, 0.6, 0.5], null, 1)]), r:0.13, info:'Joins the lunate and triquetrum. Tears cause ulnar wrist pain and a VISI (palmar tilt) deformity of the lunate.'},
  // ---------- foot ----------
  LISF:{n:'Lisfranc ligament', kind:LIG, pts:pts([P('medial cuneiform bone', [0.2, 0.7], [0.0, 0.5, 0.65], null, 1), P('second metatarsal bone', [0.2, 0.8], [1, 0.5, 0.06], null, 1)]), r:0.25, info:'Plantar-oblique ligament from the medial cuneiform to the base of the second metatarsal: the keystone of the midfoot arch. Injury is easily missed; look for a fleck sign and widening between the first and second metatarsal bases on weight-bearing films.'},
  SPRING:{n:'Spring ligament (plantar calcaneonavicular)', kind:LIG, pts:pts([P('calcaneus', [0.5, 0.75], [0.95, 0.5, 0.7], null, 1), P('navicular bone of foot', [0, 0.5], [0.85, 0.5, 0.4], null, 1)]), r:0.35, flat:1, info:'Supports the head of the talus like a hammock. Fails with the tibialis posterior tendon in adult acquired flatfoot.'},
  // ---------- nerves: upper limb ----------
  n_bp:{n:'Brachial plexus (C5 to T1)', kind:NERVE, amb:1, col:YEL, bundle:[
    [P('fifth cervical vertebra', [0.3, 0.7], [0, 0.5, 0.6], [0.4, 0, 0]), P('sixth cervical vertebra', [0.3, 0.7], [0, 0.5, 0.75], [2.2, -0.5, 0.3])],
    [P('sixth cervical vertebra', [0.3, 0.7], [0, 0.5, 0.6], [0.4, 0, 0]), P('sixth cervical vertebra', [0, 0.3], [0, 0.5, 0.7], [2.4, -0.6, 0.2])],
    [P('seventh cervical vertebra', [0.3, 0.7], [0, 0.5, 0.6], [0.4, 0, 0]), P('seventh cervical vertebra', [0, 0.3], [0, 0.5, 0.6], [2.6, -0.6, 0.2])],
    [P('seventh cervical vertebra', [0, 0.25], [0.05, 0.5, 0.55], [0.4, -0.4, 0]), P('first thoracic vertebra', [0.5, 0.8], [0, 0.5, 0.6], [2.6, 0, 0.3])],
    [P('first thoracic vertebra', [0.3, 0.7], [0, 0.5, 0.55], [0.4, 0, 0]), P('first thoracic vertebra', [0.3, 0.6], [0, 0.5, 0.6], [2.4, 0.2, 0.4])]],
    join:[P('clavicle', [0, 1], [0.5, 0.5, 0.2], [0, 0.4, -1.6]), P('humerus', [0.82, 0.86], [1, 0.5, 0.55], [-1.6, 0, 0.1])], r:0.22,
    info:'Roots C5 to T1 leave between the scalene muscles, pass behind the clavicle over the first rib and through the axilla to form the arm nerves. Upper plexus injury (Erb, C5 and C6) gives the waiter\'s tip; lower (Klumpke, C8 and T1) gives a claw hand and sometimes Horner syndrome.'},
  n_musc:{n:'Musculocutaneous nerve', kind:NERVE, amb:1, col:YEL, pts:pts([AX(), P('humerus', [0.7, 0.75], [0.65, 0.5, 1], [0, 0, 1.1]), P('humerus', [0.3, 0.35], [0.45, 0.5, 1], [0, 0, 1.6]), P('humerus', [0, 0.05], [0.25, 0.5, 1], [0.2, 0, 1.2]), P('radius', [0.5, 0.55], [0, 0.5, 0.7], [0.6, 0, 0.4])]), r:0.16,
    info:'C5 to C7. Pierces coracobrachialis and runs between biceps and brachialis (elbow flexion), then becomes the lateral cutaneous nerve of the forearm.'},
  n_ax:{n:'Axillary nerve', kind:NERVE, amb:1, col:YEL, pts:pts([AX(), P('humerus', [0.83, 0.86], [0.75, 0.5, 0.1], [0, 0, -0.6]), P('humerus', [0.83, 0.86], [0.25, 0.5, 0.05], [0.2, 0, -0.6]), P('humerus', [0.83, 0.86], [0, 0.5, 0.5], [0.7, 0, 0]), P('humerus', [0.83, 0.86], [0.2, 0.5, 0.95], [0.4, 0, 0.5])]), r:0.15,
    info:'C5, C6. Through the quadrilateral space and around the surgical neck of the humerus to deltoid and teres minor. Check sensation over the "regimental badge" area after shoulder dislocation or proximal humerus fracture.'},
  n_rad:{n:'Radial nerve', kind:NERVE, amb:1, col:YEL, pts:pts([AX(), P('humerus', [0.72, 0.78], [0.65, 0.5, 0.1], [0, 0, -0.6]), P('humerus', [0.45, 0.5], [0.15, 0.5, 0.15], [0.5, 0, -0.3]), P('humerus', [0.15, 0.2], [0, 0.5, 0.65], [0.4, 0, 0.3]), P('humerus', [0, 0.05], [0.15, 0.5, 1], [0, 0, 0.6]), P('radius', [0.5, 0.55], [0, 0.5, 0.75], [0.4, 0, 0.3]), P('radius', [0.04, 0.08], [0, 0.5, 0.35], [0.3, 0, 0]), P('first metacarpal bone', [0.4, 0.6], [0.5, 0.5, 0.1], [0, 0, -0.3])]), r:0.17,
    info:'C5 to T1. Spirals round the back of the humerus in the radial groove (at risk in humeral shaft fractures: wrist drop), then splits at the elbow into the superficial branch (sensation, back of thumb) and the posterior interosseous nerve (finger extensors).'},
  n_pin:{n:'Posterior interosseous nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('humerus', [0, 0.05], [0.15, 0.5, 1], [0, 0, 0.6]), P('radius', [0.86, 0.9], [0, 0.5, 0.35], [0.5, 0, 0]), P('radius', [0.5, 0.55], [0.7, 0.5, 0], [0, 0, -0.6]), P('radius', [0.04, 0.08], [0.6, 0.5, 0], [0, 0, -0.3])]), r:0.12,
    info:'Deep branch of the radial nerve through supinator to the finger and thumb extensors. Injury (Monteggia, radial head surgery) gives finger drop without wrist drop or sensory loss.'},
  n_med:{n:'Median nerve', kind:NERVE, amb:1, col:YEL, pts:pts([AX(), P('humerus', [0.5, 0.55], [1, 0.5, 0.8], [-0.6, 0, 0.5]), P('humerus', [0, 0.04], [0.72, 0.5, 1], [0, 0, 0.9]), P('ulna', [0.5, 0.55], [0, 0.5, 1], [0.6, 0, 0.5]), P('radius', [0, 0.05], [0.92, 0.5, 1], [0, 0, 0.5]), P('capitate', [0, 1], [0.5, 0.5, 1], [0, 0, 0.5]), P('third metacarpal bone', [0.6, 0.7], [0.5, 0.5, 1], [0, 0, 0.3])]), r:0.18,
    info:'C6 to T1. Runs with the brachial artery, through the forearm between the finger flexors and under the flexor retinaculum (carpal tunnel). Supplies the thenar muscles (LOAF) and sensation to the thumb, index, middle and half the ring finger. Compressed in carpal tunnel syndrome; injured in supracondylar fractures (AIN branch: weak OK sign).'},
  n_med1:{n:'Median nerve branches to thumb and index', kind:NERVE, amb:1, col:YEL, pts:pts([P('capitate', [0, 1], [0.5, 0.5, 1], [0, 0, 0.5]), P('first metacarpal bone', [0.5, 0.7], [0.5, 0.5, 1], [0, 0, 0.3])]), r:0.1, info:'Recurrent motor branch to the thenar muscles and digital nerves to the thumb and index finger.'},
  n_uln:{n:'Ulnar nerve', kind:NERVE, amb:1, col:YEL, pts:pts([AX(), P('humerus', [0.45, 0.5], [1, 0.5, 0.4], [-0.8, 0, 0]), P('humerus', [0, 0.04], [1, 0.5, 0.1], [0.2, 0, -0.25]), P('ulna', [0.75, 0.8], [1, 0.5, 0.6], [-0.3, 0, 0.3]), P('ulna', [0.06, 0.1], [0.8, 0.5, 1], [0, 0, 0.4]), P('pisiform', [0, 1], [0.05, 0.5, 0.9], [0.3, 0, 0.1]), P('fifth metacarpal bone', [0.6, 0.7], [0.5, 0.5, 1], [0, 0, 0.3])]), r:0.17,
    info:'C8, T1. Passes behind the medial epicondyle ("funny bone"), under flexor carpi ulnaris and through Guyon\'s canal. Supplies most intrinsic hand muscles and sensation to the little and half the ring finger. Compression gives a claw hand and a positive Froment sign.'},
  n_phr:{n:'Phrenic nerve (C3 to C5)', kind:NERVE, amb:1, col:YEL, pts:pts([P('fourth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [1.0, 0, 0.4]), P('sixth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [1.7, 0, 1.2]), P('clavicle', [0, 1], [0.85, 0.5, 0.3], [0, -1.2, -1.6]), P('body of sternum', [0.5, 0.6], [0, 0.5, 0], [2.6, 0, -4.5]), P('body of sternum', [0.05, 0.15], [0, 0.5, 0], [3.4, -2.5, -6])]), r:0.14,
    info:'"C3, 4 and 5 keep the diaphragm alive." Runs down the front of scalenus anterior and over the heart to the diaphragm. Injury (high cervical cord injury, cardiac surgery, interscalene block) paralyses the hemidiaphragm; a raised hemidiaphragm on chest X-ray is the clue.'},
  // ---------- nerves: trunk and lower limb ----------
  n_cauda:{n:'Cauda equina', kind:NERVE, amb:1, m:1, col:'#f3e3a0', pts:side => ['first lumbar vertebra', 'second lumbar vertebra', 'third lumbar vertebra', 'fourth lumbar vertebra', 'fifth lumbar vertebra'].map(n => lm(n, 'M', {f:[0.5, 0.5, 0.25]})).concat([lm('sacrum', 'M', {sl:[0.55, 0.65], f:[0.5, 0.5, 0.35]})]), r:0.45,
    info:'The cord ends at about L1 to L2 (conus medullaris); below that the lumbar and sacral roots hang in the canal like a horse\'s tail. Compression (large central disc, tumour, haematoma) causes saddle anaesthesia, urinary retention and leg weakness: a surgical emergency.'},
  n_fem:{n:'Femoral nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('third lumbar vertebra', [0.3, 0.7], [0, 0.5, 0.5], [1.4, 0, 0.4]), P('fifth lumbar vertebra', [0.3, 0.7], [0, 0.5, 0.8], [3.2, 0, 0.6]), P('hip bone', [0.6, 0.66], [0.62, 0.5, 0.85], [0, 0, 0.4]), P('hip bone', [0.42, 0.47], [0.42, 0.5, 1], [0, 0, 0.7]), P('femur', [0.8, 0.84], [0.62, 0.5, 1], [0, 0, 1.6]), P('femur', [0.66, 0.7], [0.45, 0.5, 1], [0, 0, 2.2])]), r:0.2,
    info:'L2 to L4. Runs between psoas and iliacus and under the inguinal ligament lateral to the femoral artery (NAVEL, lateral to medial: Nerve, Artery, Vein, Empty space, Lymphatics). Supplies quadriceps (knee extension, knee jerk). Blocked for hip fracture analgesia.'},
  n_saph:{n:'Saphenous nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('femur', [0.66, 0.7], [0.6, 0.5, 1], [0, 0, 2.0]), P('femur', [0.35, 0.4], [1, 0.5, 0.65], [-0.7, 0, 0.5]), P('femur', [0.02, 0.06], [1, 0.5, 0.4], [-1.1, 0, 0]), P('tibia', [0.5, 0.55], [1, 0.5, 0.45], [-0.7, 0, 0]), P('tibia', [0, 0.04], [1, 0.5, 0.85], [-0.4, 0, 0.4])]), r:0.1,
    info:'Sensory branch of the femoral nerve through the adductor canal to the medial leg and foot, with the great saphenous vein. Can be injured during vein harvest.'},
  n_obt:{n:'Obturator nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('third lumbar vertebra', [0.3, 0.7], [0.15, 0.5, 0.6], [0.6, 0, 0.3]), P('fifth lumbar vertebra', [0.2, 0.6], [0.1, 0.5, 0.9], [1.4, -1, 0.4]), P('hip bone', [0.45, 0.5], [0.85, 0.5, 0.6], [-0.6, 0, 0]), P('hip bone', [0.3, 0.34], [0.72, 0.5, 0.75], [0, 0, 0]), P('femur', [0.72, 0.76], [1, 0.5, 0.75], [-2.5, 0, 0.6]), P('femur', [0.45, 0.5], [1, 0.5, 0.6], [-3, 0, 0])]), r:0.15,
    info:'L2 to L4. Runs down the pelvic side wall and through the obturator canal to the adductors. Can be irritated by pelvic masses or injured in pelvic surgery: weak adduction, medial thigh numbness.'},
  n_lfcn:{n:'Lateral femoral cutaneous nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('second lumbar vertebra', [0.3, 0.7], [0, 0.5, 0.6], [1.5, 0, 0]), P('hip bone', [0.72, 0.78], [0.4, 0.5, 0.8], [0, 0, 0.4]), P('hip bone', [0.6, 0.65], [0.15, 0.5, 1], [0, -0.4, 0.3]), P('femur', [0.6, 0.65], [0, 0.5, 0.8], [1.5, 0, 0.8])]), r:0.1,
    info:'L2, L3. Passes under the inguinal ligament just medial to the ASIS. Compression (tight belts, obesity, pregnancy, prone positioning) causes meralgia paresthetica: burning numbness of the outer thigh, no weakness.'},
  n_sci:{n:'Sciatic nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('sacrum', [0.5, 0.6], [0.2, 0.5, 1], [0, 0, 0.3]), P('hip bone', [0.46, 0.52], [0.62, 0.5, 0.08], [0, 0, -0.4]), P('hip bone', [0.16, 0.22], [0.3, 0.5, 0], [0, 0, -1.4]), P('femur', [0.6, 0.65], [0.5, 0.5, 0], [0, 0, -2.6]), P('femur', [0.22, 0.26], [0.5, 0.5, 0], [0, 0, -2.2])]), r:0.32,
    info:'L4 to S3, the largest nerve in the body. Leaves the pelvis below piriformis through the greater sciatic foramen, between the greater trochanter and ischial tuberosity, and splits above the knee. At risk in posterior hip dislocation and with gluteal injections placed too low or medial.'},
  n_tib:{n:'Tibial nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('femur', [0.22, 0.26], [0.5, 0.5, 0], [0, 0, -2.2]), P('femur', [0.02, 0.06], [0.5, 0.5, 0], [0, 0, -2.0]), P('tibia', [0.5, 0.55], [0.5, 0.5, 0], [0, 0, -1.8]), P('tibia', [0, 0.04], [1, 0.5, 0.1], [-0.4, 0, -0.9]), P('calcaneus', [0.3, 0.6], [1, 0.5, 0.65], [-0.3, 0, 0]), P('first metatarsal bone', [0, 0.4], [0.5, 0.5, 0.55], [0, -0.3, 0])]), r:0.25,
    info:'Down the middle of the popliteal fossa and the deep posterior calf, behind the medial malleolus (tarsal tunnel) to the sole. Supplies the calf (plantarflexion) and sole sensation. Injury: cannot stand on tiptoe.'},
  n_cfn:{n:'Common fibular (peroneal) nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('femur', [0.22, 0.26], [0.5, 0.5, 0], [0, 0, -2.2]), P('femur', [0.02, 0.06], [0.1, 0.5, 0.1], [0.6, 0, -0.8]), P('fibula', [0.88, 0.92], [0, 0.5, 0.4], [0.5, 0, 0])]), r:0.2,
    info:'Wraps around the fibular neck just under the skin: the most commonly injured nerve in the leg (fibular neck fracture, tight casts, crossed legs, knee dislocation). Injury causes foot drop and numbness of the top of the foot.'},
  n_dfn:{n:'Deep fibular nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('fibula', [0.88, 0.92], [0, 0.5, 0.4], [0.5, 0, 0]), P('fibula', [0.84, 0.88], [0.4, 0.5, 1], [0, 0, 0.5]), P('tibia', [0.4, 0.45], [0, 0.5, 0.85], [0.8, 0, 0.3]), P('tibia', [0, 0.04], [0.35, 0.5, 1], [0, 0, 0.7]), P('second metatarsal bone', [0.4, 0.9], [1, 0.5, 0.3], [0, 0.4, 0])]), r:0.13,
    info:'Runs with the anterior tibial artery in the anterior compartment to the first web space. Supplies tibialis anterior (dorsiflexion). Numbness of the first web space is an early sign of anterior compartment syndrome.'},
  n_sfn:{n:'Superficial fibular nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('fibula', [0.88, 0.92], [0, 0.5, 0.4], [0.5, 0, 0]), P('fibula', [0.4, 0.45], [0, 0.5, 0.7], [0.8, 0, 0]), P('fibula', [0.05, 0.1], [0.2, 0.5, 1], [0.3, 0, 0.6]), P('third metatarsal bone', [0.5, 1], [0.5, 0.5, 0.4], [0, 0.4, 0])]), r:0.12,
    info:'In the lateral compartment (fibularis muscles: eversion), then becomes sensory to most of the top of the foot.'},
  n_sur:{n:'Sural nerve', kind:NERVE, amb:1, col:YEL, pts:pts([P('femur', [0.02, 0.06], [0.5, 0.5, 0], [0, 0, -2.0]), P('tibia', [0.5, 0.55], [0.3, 0.5, 0], [0, 0, -3.8]), P('fibula', [0, 0.04], [0.3, 0.5, 0], [0.3, 0, -0.7]), P('fifth metatarsal bone', [0, 1], [0, 0.5, 0.25], [0.3, 0, 0])]), r:0.1,
    info:'Purely sensory nerve of the back of the calf and outer foot, behind the lateral malleolus. Often used for nerve biopsy and nerve grafts.'},
  // ---------- arteries ----------
  a_aorta:{n:'Aorta', kind:ART, amb:1, m:1, col:RED, pts:pts([P('body of sternum', [0.6, 0.7], [0.5, 0.5, 0], {ox:[0.3, 0, -5.2]}), P('manubrium', [0.35, 0.45], [0.5, 0.5, 0], {ox:[0.2, 0, -2.6]}), P('fourth thoracic vertebra', [0.5, 0.8], [0.72, 0.5, 1], {ox:[1.5, 1.2, 2.5]}), P('fifth thoracic vertebra', [0.3, 0.7], [0.8, 0.5, 1], {ox:[0.6, 0, 0.6]}), P('eighth thoracic vertebra', [0.3, 0.7], [0.72, 0.5, 1], {ox:[0.2, 0, 0.6]}), P('eleventh thoracic vertebra', [0.3, 0.7], [0.62, 0.5, 1], {ox:[0, 0, 0.7]}), P('second lumbar vertebra', [0.3, 0.7], [0.58, 0.5, 1], {ox:[0, 0, 0.8]}), P('fourth lumbar vertebra', [0.2, 0.5], [0.56, 0.5, 1], {ox:[0, 0, 0.8]})]), r:1.1,
    info:'Ascending aorta, arch (brachiocephalic, left common carotid and left subclavian branches), descending thoracic and abdominal aorta, dividing into the common iliac arteries at about L4 (the level of the umbilicus). Blunt deceleration tears it just beyond the left subclavian (isthmus); AAA is usually below the renal arteries.'},
  a_sub:{n:'Subclavian and axillary artery', kind:ART, amb:1, col:RED, pts:pts([P('clavicle', [0, 1], [1, 0.5, 0.4], [0, -0.6, -1.8]), P('first rib', [0.7, 1], [0.35, 1, 0.5], [0, 0.4, 0]), P('clavicle', [0, 1], [0.45, 0.2, 0.3], [0, -1.0, -0.6]), AX(0.3)]), r:0.42,
    info:'Arches over the first rib behind scalenus anterior (thoracic outlet), becomes the axillary artery at the outer border of the first rib and the brachial artery at teres major. Feeds the arm and, through the vertebral artery, the back of the brain.'},
  a_brach:{n:'Brachial artery', kind:ART, amb:1, col:RED, pts:pts([AX(0.3), P('humerus', [0.5, 0.55], [1, 0.5, 0.72], [-0.6, 0, 0.3]), P('humerus', [0.12, 0.16], [0.78, 0.5, 1], [0, 0, 0.6]), P('humerus', [0, 0.04], [0.55, 0.5, 1], [0, -0.4, 1.0]), P('radius', [0.88, 0.92], [0.85, 0.5, 1], [0, 0, 0.8])]), r:0.32,
    info:'Runs down the medial arm with the median nerve; palpated medial to the biceps tendon (blood pressure cuff). At risk in supracondylar humerus fractures in children: check the radial pulse and capillary refill.'},
  a_rad:{n:'Radial artery', kind:ART, amb:1, col:RED, pts:pts([P('radius', [0.88, 0.92], [0.85, 0.5, 1], [0, 0, 0.8]), P('radius', [0.5, 0.55], [0.2, 0.5, 1], [0, 0, 0.5]), P('radius', [0.04, 0.08], [0.15, 0.5, 1], [0, 0, 0.35]), P('scaphoid', [0, 1], [0, 0.5, 0.35], [0.35, 0, 0]), P('first metacarpal bone', [0.85, 1], [0.8, 0.5, 0.2], [0, 0, -0.2])]), r:0.22,
    info:'Lateral forearm artery: the radial pulse, the usual arterial line site (do a modified Allen test for ulnar collateral flow first) and a cardiac catheter access route. It winds through the anatomical snuffbox into the deep palmar arch.'},
  a_uln:{n:'Ulnar artery and palmar arch', kind:ART, amb:1, col:RED, pts:pts([P('radius', [0.88, 0.92], [0.85, 0.5, 1], [0, 0, 0.8]), P('ulna', [0.7, 0.75], [0.55, 0.5, 1], [0, 0, 0.6]), P('ulna', [0.05, 0.1], [0.55, 0.5, 1], [0, 0, 0.5]), P('pisiform', [0, 1], [0.05, 0.5, 1], [0.35, 0, 0.1]), P('fourth metacarpal bone', [0.6, 0.7], [0.5, 0.5, 1], [0, 0, 0.5]), P('second metacarpal bone', [0.6, 0.7], [0.5, 0.5, 1], [0, 0, 0.5])]), r:0.22,
    info:'Medial forearm artery, through Guyon\'s canal to form the superficial palmar arch. Usually the dominant supply to the hand, which is why it is checked before radial artery cannulation.'},
  a_cca:{n:'Common and internal carotid artery', kind:ART, amb:1, col:RED, pts:pts([P('clavicle', [0, 1], [1, 0.5, 0.4], [0, -0.6, -1.8]), P('sixth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [0.7, 0, 1.2]), P('fourth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [0.8, 0, 1.1]), P('axis', [0.2, 0.6], [0.05, 0.5, 1], [0.6, 0, 0.4]), P('atlas', [0, 1], [0.15, 0.5, 0.75], [0, 1.3, 0])]), r:0.38,
    info:'Rises in the carotid sheath with the internal jugular vein and vagus nerve and divides at about C4 (upper border of thyroid cartilage). The internal carotid supplies the front of the brain; its plaque is a common source of stroke.'},
  a_vert:{n:'Vertebral artery', kind:ART, amb:1, col:RED, pts:pts([P('first rib', [0.7, 1], [0.6, 1, 0.5], [0, 0.6, 0]), P('sixth cervical vertebra', [0.3, 0.7], [0.15, 0.5, 0.55]), P('fourth cervical vertebra', [0.3, 0.7], [0.15, 0.5, 0.55]), P('third cervical vertebra', [0.3, 0.7], [0.15, 0.5, 0.55]), P('axis', [0.3, 0.7], [0.18, 0.5, 0.5]), P('atlas', [0, 1], [0.12, 0.6, 0.45]), P('atlas', [0, 1], [0.35, 1, 0.35], [0, 0.5, 0])]), r:0.2,
    info:'Climbs through the transverse foramina of C6 to C1 and enters the skull to form the basilar artery. Can be injured in cervical spine fractures through the transverse foramen: screen with CT angiography.'},
  a_iliac:{n:'Common and external iliac artery', kind:ART, amb:1, col:RED, pts:pts([P('fourth lumbar vertebra', [0.1, 0.35], [0.5, 0.5, 1], [0, 0, 0.8]), P('sacrum', [0.85, 0.97], [0.1, 0.5, 1], [0, 0, 0.6]), P('hip bone', [0.52, 0.58], [0.78, 0.5, 0.82], [0, 0, 0.5]), P('hip bone', [0.42, 0.47], [0.58, 0.5, 1], [0, 0, 0.7])]), r:0.5,
    info:'The common iliac divides in front of the sacroiliac joint; the external iliac follows the pelvic brim and becomes the femoral artery under the inguinal ligament. The internal iliac (not drawn) bleeds heavily in pelvic fractures: treated with a binder, embolisation or packing.'},
  a_fem:{n:'Femoral artery', kind:ART, amb:1, col:RED, pts:pts([P('hip bone', [0.42, 0.47], [0.58, 0.5, 1], [0, 0, 0.7]), P('femur', [0.82, 0.86], [0.78, 0.5, 1], [0, 0, 1.8]), P('femur', [0.5, 0.55], [1, 0.5, 0.82], [-0.5, 0, 0.8]), P('femur', [0.25, 0.3], [1, 0.5, 0.3], [-0.6, 0, 0])]), r:0.42,
    info:'Enters the thigh at the mid-inguinal point (halfway between the ASIS and pubic symphysis), the femoral pulse and a common arterial and catheter access site. Runs through the adductor canal to the back of the knee.'},
  a_prof:{n:'Profunda femoris (deep femoral) artery', kind:ART, amb:1, col:RED, pts:pts([P('femur', [0.8, 0.84], [0.78, 0.5, 1], [0, 0, 1.6]), P('femur', [0.72, 0.76], [0.6, 0.5, 0.3], [0, 0, -0.4]), P('femur', [0.5, 0.55], [0.6, 0.5, 0.05], [0, 0, -0.5])]), r:0.3, info:'Main supply to the thigh muscles and femur; its perforating branches can bleed into the thigh in femoral shaft fractures.'},
  a_pop:{n:'Popliteal artery', kind:ART, amb:1, col:RED, pts:pts([P('femur', [0.25, 0.3], [1, 0.5, 0.3], [-0.6, 0, 0]), P('femur', [0.05, 0.1], [0.5, 0.5, 0], [0, 0, -1.2]), P('tibia', [0.85, 0.9], [0.5, 0.5, 0], [0, 0, -1.0]), P('tibia', [0.8, 0.83], [0.4, 0.5, 0.05], [0, 0, -0.6])]), r:0.36,
    info:'Tethered above and below the knee, so it tears in knee dislocations (up to 1 in 3). Always check pulses and an ankle-brachial index after a knee dislocation, even after reduction.'},
  a_ata:{n:'Anterior tibial and dorsalis pedis artery', kind:ART, amb:1, col:RED, pts:pts([P('tibia', [0.8, 0.83], [0.4, 0.5, 0.05], [0, 0, -0.6]), P('tibia', [0.76, 0.8], [0, 0.5, 0.5], [0.8, 0, 0.3]), P('tibia', [0.4, 0.45], [0, 0.5, 0.85], [0.55, 0, 0.3]), P('tibia', [0, 0.04], [0.4, 0.5, 1], [0, 0, 0.6]), P('navicular bone of foot', [0.6, 1], [0.5, 0.5, 0.5], [0, 0.4, 0]), P('second metatarsal bone', [0.5, 1], [0.95, 0.5, 0.15], [0, 0.3, 0])]), r:0.24,
    info:'Through the interosseous membrane into the anterior compartment. Becomes the dorsalis pedis at the ankle: the pulse on top of the foot, lateral to the extensor hallucis longus tendon.'},
  a_pta:{n:'Posterior tibial artery', kind:ART, amb:1, col:RED, pts:pts([P('tibia', [0.8, 0.83], [0.4, 0.5, 0.05], [0, 0, -0.6]), P('tibia', [0.5, 0.55], [0.65, 0.5, 0], [0, 0, -1.5]), P('tibia', [0, 0.04], [1, 0.5, 0.2], [-0.6, 0, -0.5]), P('calcaneus', [0.4, 0.7], [1, 0.5, 0.65], [-0.5, 0, 0])]), r:0.24,
    info:'Deep posterior calf artery; palpated behind the medial malleolus. Together with dorsalis pedis it is the standard pulse check for leg perfusion and ABI.'},
  a_fib:{n:'Fibular (peroneal) artery', kind:ART, amb:1, col:RED, pts:pts([P('tibia', [0.75, 0.78], [0.3, 0.5, 0.05], [0, 0, -0.8]), P('fibula', [0.5, 0.55], [1, 0.5, 0.25], [-0.4, 0, -0.4]), P('fibula', [0.06, 0.1], [0.9, 0.5, 0.35], [-0.3, 0, 0])]), r:0.2, info:'Runs along the back of the fibula to the ankle; harvested with the fibula in free flap reconstruction.'},
  // ---------- veins ----------
  v_ij:{n:'Internal jugular vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('atlas', [0, 1], [0, 0.5, 0.65], [0.8, 0.4, 0.4]), P('fourth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [1.8, 0, 0.6]), P('sixth cervical vertebra', [0.3, 0.7], [0, 0.5, 1], [1.8, 0, 0.9]), P('clavicle', [0, 1], [0.95, 0.5, 0.45], [0.4, 0.4, -0.9])]), r:0.5,
    info:'Lateral to the carotid in the carotid sheath. The right IJ is the preferred central line site: a short straight path to the SVC. Use ultrasound; puncture at the apex of the triangle between the two heads of sternocleidomastoid.'},
  v_sub:{n:'Subclavian and axillary vein', kind:VEIN, amb:1, col:BLUE, pts:pts([AX(-0.5, 0.5), P('clavicle', [0, 1], [0.42, 0.3, 0.6], [0, -0.9, -0.2]), P('clavicle', [0, 1], [0.85, 0.4, 0.55], [0, -0.4, -0.5]), P('clavicle', [0, 1], [0.95, 0.5, 0.45], [0.4, 0.4, -0.9])]), r:0.45,
    info:'Runs in front of scalenus anterior, under the clavicle over the first rib. Subclavian central lines have the lowest infection rate but carry pneumothorax risk and cannot be compressed if they bleed.'},
  v_svc:{n:'Brachiocephalic veins and superior vena cava', kind:VEIN, amb:1, m:1, col:BLUE, pts:pts([P('clavicle', [0, 1], [0.95, 0.5, 0.45], {ox:[0, 0, 0]}), P('manubrium', [0.4, 0.55], [0.15, 0.5, 0], {ox:[-1.2, 0, -1.6]}), P('body of sternum', [0.7, 0.8], [0, 0.5, 0], {ox:[-1.4, 0, -3.6]}), P('body of sternum', [0.5, 0.6], [0, 0.5, 0], {ox:[-1.2, 0, -5.0]})]), r:0.62,
    info:'The two brachiocephalic veins join behind the right first costal cartilage to form the SVC, which enters the right atrium. A central line tip should sit in the lower SVC or at the cavo-atrial junction (about the level of the carina on chest X-ray).'},
  v_ivc:{n:'Inferior vena cava and iliac veins', kind:VEIN, amb:1, m:1, col:BLUE, pts:pts([P('fourth lumbar vertebra', [0.1, 0.4], [0.35, 0.5, 1], {ox:[0, 0, 0.6]}), P('second lumbar vertebra', [0.3, 0.7], [0.25, 0.5, 1], {ox:[0, 0, 0.9]}), P('twelfth thoracic vertebra', [0.3, 0.7], [0.2, 0.5, 1], {ox:[0, 0, 1.6]}), P('tenth thoracic vertebra', [0.3, 0.7], [0.2, 0.5, 1], {ox:[0, 0, 3.0]})]), r:0.8,
    info:'Right of the aorta, collecting blood from the legs and abdomen. Compressed by the gravid uterus when supine (left lateral tilt in pregnancy). An IVC filter may be placed when anticoagulation is impossible.'},
  v_fem:{n:'Femoral and iliac vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('femur', [0.5, 0.55], [1, 0.5, 0.7], [-0.9, 0, 0.4]), P('femur', [0.82, 0.86], [0.92, 0.5, 1], [0, 0, 1.6]), P('hip bone', [0.42, 0.47], [0.7, 0.5, 1], [0, 0, 0.6]), P('hip bone', [0.52, 0.58], [0.85, 0.5, 0.75], [0, 0, 0.4]), P('sacrum', [0.85, 0.97], [0.2, 0.5, 1], [0, -0.5, 0.4]), P('fourth lumbar vertebra', [0.1, 0.4], [0.35, 0.5, 1], [0, 0, 0.6])]), r:0.48,
    info:'Medial to the femoral artery in the femoral triangle (NAVEL). Femoral central lines are quick and compressible but have higher infection and DVT rates. The femoral vein is a common site of DVT.'},
  v_gsv:{n:'Great saphenous vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('tibia', [0, 0.04], [1, 0.5, 0.9], [-0.3, 0, 0.6]), P('tibia', [0.5, 0.55], [1, 0.5, 0.45], [-0.9, 0, 0]), P('femur', [0.05, 0.1], [1, 0.5, 0.3], [-1.4, 0, 0]), P('femur', [0.5, 0.55], [1, 0.5, 0.6], [-3.2, 0, 0.8]), P('femur', [0.84, 0.88], [0.9, 0.5, 1], [-1.0, 0, 1.6])]), r:0.25,
    info:'Longest vein in the body: in front of the medial malleolus (venous cutdown site), up the medial leg and thigh to the saphenofemoral junction. Harvested for coronary bypass grafts; varicose when its valves fail.'},
  v_ssv:{n:'Small saphenous vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('fibula', [0, 0.04], [0.35, 0.5, 0], [0.3, 0, -0.8]), P('tibia', [0.4, 0.5], [0.25, 0.5, 0], [0, 0, -3.8]), P('femur', [0.02, 0.06], [0.5, 0.5, 0], [0, 0, -1.7])]), r:0.2, info:'Behind the lateral malleolus and up the middle of the calf to the popliteal vein.'},
  v_ceph:{n:'Cephalic vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('radius', [0.04, 0.08], [0, 0.5, 0.6], [0.6, 0, 0.3]), P('radius', [0.5, 0.55], [0, 0.5, 0.7], [0.9, 0, 0.8]), P('humerus', [0, 0.05], [0.1, 0.5, 1], [0.6, 0, 1.3]), P('humerus', [0.5, 0.55], [0.3, 0.5, 1], [0, 0, 2.6]), P('humerus', [0.85, 0.9], [0.7, 0.5, 1], [0, 0, 2.0]), P('clavicle', [0, 1], [0.38, 0.2, 0.7], [0, -1.3, 0])]), r:0.22,
    info:'Lateral superficial vein of the arm, in the deltopectoral groove; a large, easy IV site in the forearm and a route for pacemaker leads.'},
  v_bas:{n:'Basilic vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('ulna', [0.04, 0.08], [1, 0.5, 0.5], [-0.6, 0, 0]), P('ulna', [0.5, 0.55], [1, 0.5, 0.7], [-1.0, 0, 0.5]), P('humerus', [0, 0.05], [1, 0.5, 0.8], [-0.8, 0, 0.6]), P('humerus', [0.45, 0.5], [1, 0.5, 0.6], [-1.2, 0, 0]), AX(-0.5, 0.5)]), r:0.24,
    info:'Medial superficial vein; deepens in the mid-arm to join the axillary vein. The preferred vein for PICC lines (large and straight to the central veins).'},
  v_mcv:{n:'Median cubital vein', kind:VEIN, amb:1, col:BLUE, pts:pts([P('radius', [0.85, 0.9], [0, 0.5, 1], [0.6, 0, 1.0]), P('humerus', [0, 0.04], [0.5, 0.5, 1], [0, -0.6, 1.6]), P('humerus', [0, 0.05], [1, 0.5, 0.8], [-0.8, 0, 0.6])]), r:0.18,
    info:'Joins the cephalic and basilic veins across the front of the elbow: the classic venepuncture site. The bicipital aponeurosis lies between it and the brachial artery and median nerve.'},
};
// the axilla, where the arm nerves and vessels start: lat = sideways shift, ant = forward shift
function AX(ant = 0, lat = 0) { return P('humerus', [0.82, 0.86], [1, 0.5, 0.55], [-1.4 + lat, 0, 0.1 + ant]); }
// spine helpers: front or back of each disc, the laminae and the spinous process tips
const LEVELS = ['axis', 'third cervical vertebra', 'fourth cervical vertebra', 'fifth cervical vertebra', 'sixth cervical vertebra', 'seventh cervical vertebra',
  'first thoracic vertebra', 'second thoracic vertebra', 'third thoracic vertebra', 'fourth thoracic vertebra', 'fifth thoracic vertebra', 'sixth thoracic vertebra', 'seventh thoracic vertebra', 'eighth thoracic vertebra', 'ninth thoracic vertebra', 'tenth thoracic vertebra', 'eleventh thoracic vertebra', 'twelfth thoracic vertebra',
  'first lumbar vertebra', 'second lumbar vertebra', 'third lumbar vertebra', 'fourth lumbar vertebra', 'fifth lumbar vertebra'];
function discs(front, fy) { return () => { const out = [];
  for (const n of LEVELS) { const d = find1('intervertebral disk of ' + n, 'R'); const v = find1(n, 'R');
    if (v) out.push(lm(n, 'M', {sl:[0.35, 0.65], f:[0.5, 0.5, front ? 1 : 0.62], snap:front ? 1 : 0}));
    if (d) out.push({p:d, base:landmark(d, 'M', {f:[0.5, fy, front ? 1 : 0], snap:1})}); }
  const s = lm('sacrum', 'M', {sl:[0.9, 1], f:[0.5, 0.5, front ? 1 : 0.6], snap:front ? 1 : 0}); if (s.p) out.push(s);
  return out.filter(x => x.p); }; }
function spinous() { return () => { const out = []; const occ = lm('occipital bone', 'M', {sl:[0.25, 0.45], f:[0.5, 0.5, 0], snap:1}); if (occ.p) out.push(occ);
  for (const n of LEVELS) { const x = lm(n, 'M', {f:[0.5, 0.5, 0], snap:1}); if (x.p) out.push(x); } return out; }; }
function lamina() { return () => { const out = [];
  for (const n of LEVELS.slice(1)) { const v = find1(n, 'R'); if (!v) continue; const back = landmark(v, 'M', {f:[0.5, 0.5, 0], snap:1}), canal = landmark(v, 'M', {sl:[0.3, 0.7], f:[0.5, 0.5, 0.45]});
    out.push({p:v, base:canal.lerp(back, 0.38)}); }
  return out; }; }

// ---------- small bones, muscles and cartilage that the BodyParts3D scans leave out ----------
// Drawn from fixed points in the resting skeleton: A(bone, x, y, z) is a point in cm for the right side (mirrored on the left)
// that moves with that bone. Shapes are approximate teaching drawings.
const MUS = 'muscle', BONE = 'bone', CART = 'cartilage', MRED = '#b5483c', BCOL = '#e6dcc4';
const A = (b, x, y, z, snap) => [b, {abs:[x, y, z], snap}];
const EYE = [-2.88, 152.72, 15.92], E = (l, u, a) => A('eyeball', EYE[0] - l, EYE[1] + u, EYE[2] + a);       // l = toward the temple
const MEC = [-4.1, 151.3, 9.3], O = (l, u, a) => A('temporal bone', MEC[0] - l, MEC[1] + u, MEC[2] + a);    // middle ear
const sling = (list, mid) => () => [...list.map(([b, s]) => lm(b, 'R', s)), ...(mid ? [lm(mid[0], 'M', mid[1])] : []), ...list.slice().reverse().map(([b, s]) => lm(b, 'L', s))];
const Mc = (o, i, a, n) => ({Origin:o, Insertion:i, Action:a, Nerve:n});
const SM = (n, kind, reg, path, r, card, info, more = {}) => ({n, kind, reg, amb:1, col:kind === MUS ? MRED : kind === BONE ? BCOL : '#bfd6dc',
  pts:typeof path === 'function' ? path : path ? pts(path) : undefined, r, card, info, ...more});
const APEX = E(-1.2, 0.2, -4.0);
const ringAt = (b, c, rx, rz, tilt, n = 12) => Array.from({length:n}, (_, i) => { const t = i / n * Math.PI * 2; return A(b, c[0] + rx * Math.sin(t), c[1] - tilt * Math.cos(t), c[2] + rz * Math.cos(t)); });
Object.assign(STRUCT, {
  // ---------- eye ----------
  EOM_SR:SM('Superior rectus', MUS, 'head', [APEX, E(0, 1.75, -0.9), E(0, 1.35, 0.75)], 0.24,
    Mc('Common tendinous ring (annulus of Zinn) at the orbital apex', 'Upper sclera, about 7.5 mm behind the cornea', 'Elevates the eye (most when looking out); also turns it in and rotates it inward', 'Oculomotor nerve (CN III), superior division'),
    'One of six muscles that move the eye, tested by asking the patient to look up and out. It is weak in a third nerve palsy together with the medial rectus, inferior rectus, inferior oblique and levator: the eye rests down and out with ptosis, and a dilated pupil suggests compression (posterior communicating aneurysm, uncal herniation).'),
  EOM_IR:SM('Inferior rectus', MUS, 'head', [APEX, E(0, -1.75, -0.9), E(0, -1.35, 0.75)], 0.24,
    Mc('Common tendinous ring at the orbital apex', 'Lower sclera, about 6.5 mm behind the cornea', 'Depresses the eye (most when looking out); also turns it in and rotates it outward', 'Oculomotor nerve (CN III), inferior division'),
    'Can be trapped in an orbital floor (blowout) fracture: the eye cannot look up, the patient sees double, and pulling on the trapped muscle can trigger the oculocardiac reflex (bradycardia, nausea, vomiting). A trapped muscle, especially the "white-eyed" blowout in children, needs urgent surgery.'),
  EOM_MR:SM('Medial rectus', MUS, 'head', [APEX, E(-1.75, 0, -0.9), E(-1.35, 0, 0.75)], 0.26,
    Mc('Common tendinous ring at the orbital apex', 'Medial sclera, about 5.5 mm behind the cornea', 'Turns the eye in toward the nose (adduction)', 'Oculomotor nerve (CN III), inferior division'),
    'In internuclear ophthalmoplegia (a lesion of the medial longitudinal fasciculus, classically multiple sclerosis) the eye fails to turn in on side gaze although it still converges. It can be trapped in a medial orbital wall fracture.'),
  EOM_LR:SM('Lateral rectus', MUS, 'head', [APEX, E(1.75, 0, -0.9), E(1.35, 0, 0.75)], 0.24,
    Mc('Common tendinous ring at the orbital apex', 'Lateral sclera, about 7 mm behind the cornea', 'Turns the eye out (abduction)', 'Abducens nerve (CN VI)'),
    'The sixth nerve has a long course inside the skull, so raised intracranial pressure often stretches it (a false localising sign): the eye cannot look outward and the patient sees double side by side, worse looking toward the weak side.'),
  EOM_SO:SM('Superior oblique', MUS, 'head', [E(-1.3, 0.6, -3.9), E(-1.9, 1.5, -0.5), E(-1.8, 1.65, 1.3), E(-0.6, 1.75, 0.3), E(0.7, 1.3, -0.5)], 0.16,
    Mc('Body of the sphenoid above the tendinous ring; its tendon runs through the trochlea, a pulley at the upper inner orbit', 'Upper outer sclera behind the equator', 'Depresses the eye, most when it is turned in (looking down toward the nose); rotates it inward', 'Trochlear nerve (CN IV)'),
    'The trochlear nerve is thin and leaves the back of the brainstem, so head injury often damages it. The patient sees double vertically, worst when looking down (reading, stairs), and tilts the head away from the weak side to compensate.'),
  EOM_IO:SM('Inferior oblique', MUS, 'head', [E(-1.6, -1.5, 1.3), E(-0.2, -1.9, 0.3), E(1.4, -1.2, -0.4), E(1.1, -0.85, -0.75)], 0.19,
    Mc('Orbital floor just behind the rim, beside the nasolacrimal canal', 'Lower outer sclera behind the equator', 'Elevates the eye, most when it is turned in; rotates it outward', 'Oculomotor nerve (CN III), inferior division'),
    'The only eye muscle that starts at the front of the orbit instead of the apex. It passes under the eyeball to insert behind it, near the macula.'),
  LPS:SM('Levator palpebrae superioris', MUS, 'head', [E(-1.2, 0.4, -4.0), E(0, 2.05, -0.6), E(0, 1.9, 1.3), E(0, 1.35, 1.9)], 0.2,
    Mc('Lesser wing of the sphenoid above the optic canal', 'Skin and tarsal plate of the upper eyelid', 'Raises the upper eyelid', 'Oculomotor nerve (CN III); its smooth muscle part (superior tarsal or Mueller muscle) is sympathetic'),
    'Weakness gives ptosis. Complete ptosis suggests a third nerve palsy; mild ptosis with a small pupil suggests Horner syndrome (loss of the sympathetic Mueller muscle), for example from a carotid dissection or an apical lung tumour.'),
  // ---------- ear ----------
  MALL:SM('Malleus (hammer)', BONE, 'head', [O(0.15, 0.45, 0.05), O(0.18, 0.05, 0.04), O(0.22, -0.35, 0)], 0.09, null,
    'The outer ear ossicle. Its handle is fixed to the eardrum and shows on otoscopy as the pale stripe ending at the umbo. The three ossicles, the smallest bones in the body, carry and amplify sound from the eardrum to the oval window of the inner ear.'),
  INCUS:SM('Incus (anvil)', BONE, 'head', [O(0.05, 0.42, -0.42), O(0.05, 0.4, -0.15), O(-0.02, -0.1, -0.2), O(-0.12, -0.22, -0.12)], 0.08, null,
    'The middle ossicle, joined to the malleus and stapes by tiny synovial joints. Its long process erodes in chronic otitis media and cholesteatoma, causing conductive hearing loss; a temporal bone fracture can dislocate it.'),
  STAPES:SM('Stapes (stirrup)', BONE, 'head', [O(-0.14, -0.22, -0.12), O(-0.3, -0.24, -0.11), O(-0.45, -0.25, -0.1)], 0.06, null,
    'The smallest bone in the body. Its footplate sits in the oval window of the inner ear. In otosclerosis it becomes fixed, causing conductive hearing loss in young adults that often worsens in pregnancy; treated with stapedotomy or a hearing aid.'),
  STAPM:SM('Stapedius', MUS, 'head', [O(-0.22, -0.32, -0.6), O(-0.21, -0.28, -0.38), O(-0.2, -0.24, -0.16)], 0.05,
    Mc('Pyramidal eminence on the back wall of the middle ear', 'Neck of the stapes', 'Damps movement of the stapes to protect the inner ear from loud sound (acoustic reflex)', 'Facial nerve (CN VII), nerve to stapedius'),
    'The smallest skeletal muscle in the body. A facial nerve lesion above this branch, as in Bell palsy, makes ordinary sounds uncomfortably loud (hyperacusis).'),
  TTYMP:SM('Tensor tympani', MUS, 'head', [O(-0.6, 0.05, 1.4), O(-0.25, 0.05, 0.2), O(0.12, 0.15, 0.03)], 0.06,
    Mc('Cartilage of the auditory (Eustachian) tube and the bony canal above it', 'Handle of the malleus', 'Tightens the eardrum to damp loud sounds such as chewing', 'Mandibular nerve (V3), via the nerve to medial pterygoid'),
    'Lies in a bony canal above the auditory tube. Like tensor veli palatini it is supplied by the trigeminal nerve, not the facial nerve.'),
  AUR_S:SM('Auricularis superior', MUS, 'head', [A('temporal bone', -7.4, 157.0, 9.4), A('temporal bone', -6.9, 154.6, 9.3), A('temporal bone', -6.4, 153.4, 9.2)], 0.25,
    Mc('Epicranial aponeurosis (galea) above the ear', 'Upper root of the auricle', 'Raises the ear slightly (vestigial in most people)', 'Facial nerve (CN VII), temporal branch'),
    'The largest of the three auricular muscles, a thin fan above the ear. In most people these muscles barely move the ear; they are remnants of the muscles animals use to turn their ears toward a sound.'),
  AUR_A:SM('Auricularis anterior', MUS, 'head', [A('temporal bone', -6.9, 153.6, 11.6), A('temporal bone', -6.75, 153.2, 11.0), A('temporal bone', -6.6, 152.8, 10.4)], 0.18,
    Mc('Temporal fascia in front of the ear', 'Front of the helix', 'Draws the ear forward (vestigial)', 'Facial nerve (CN VII), temporal branch'),
    'The smallest auricular muscle, in front of the ear just above the superficial temporal artery pulse.'),
  AUR_P:SM('Auricularis posterior', MUS, 'head', [A('temporal bone', -5.7, 150.6, 7.4), A('temporal bone', -5.9, 151.0, 8.0), A('temporal bone', -6.1, 151.3, 8.5)], 0.2,
    Mc('Mastoid process', 'Back of the concha of the auricle', 'Draws the ear backward (vestigial)', 'Facial nerve (CN VII), posterior auricular branch'),
    'Lies behind the ear over the mastoid. Swelling and tenderness here with the ear pushed forward suggests mastoiditis, a complication of untreated otitis media.'),
  // ---------- tongue and palate ----------
  TONGUE:SM('Tongue (intrinsic muscles)', MUS, 'head', [A('mandible', 0, 145.4, 11.9), A('mandible', 0, 146.9, 12.6), A('mandible', 0, 147.3, 14.2), A('mandible', 0, 146.9, 15.6), A('mandible', 0, 146.3, 16.0)], 0.95,
    Mc('Within the tongue itself (no bony attachment)', 'Within the tongue', 'Change its shape: superior and inferior longitudinal (shorten, curl), transverse (narrow, lengthen) and vertical (flatten)', 'Hypoglossal nerve (CN XII)'),
    'Four paired intrinsic muscles shape the tongue for speech and swallowing; the extrinsic muscles move it. In an unconscious patient the relaxed tongue and soft palate fall back against the pharynx, a common cause of airway obstruction relieved by a jaw thrust or head tilt chin lift and an airway adjunct.', {m:1, col:'#c4675f'}),
  GENIOGL:SM('Genioglossus', MUS, 'head', null, 0.2,
    Mc('Upper mental spine (genial tubercle) inside the chin', 'Whole underside of the tongue from tip to root, and the hyoid body', 'Protrudes the tongue (the main protruder) and depresses its centre', 'Hypoglossal nerve (CN XII)'),
    'The main muscle holding the tongue forward and the airway open. With a hypoglossal nerve lesion the protruded tongue deviates toward the weak side. Loss of its tone in sleep contributes to obstructive sleep apnoea; a jaw thrust works by pulling its attachment forward.',
    {bundle:[[A('mandible', -0.3, 144.4, 16.2), A('mandible', -0.3, 145.4, 16.2), A('mandible', -0.3, 146.2, 15.8)], [A('mandible', -0.3, 144.4, 16.2), A('mandible', -0.3, 145.7, 15.0), A('mandible', -0.3, 146.8, 14.0)], [A('mandible', -0.3, 144.4, 16.2), A('mandible', -0.3, 145.0, 14.0), A('mandible', -0.3, 145.6, 12.3)]]}),
  HYOGL:SM('Hyoglossus', MUS, 'head', [A('hyoid bone', -1.6, 144.2, 11.6), A('hyoid bone', -1.5, 145.3, 12.4), A('hyoid bone', -1.25, 146.3, 13.1)], 0.25,
    Mc('Greater horn and body of the hyoid', 'Side of the tongue', 'Depresses and retracts the tongue', 'Hypoglossal nerve (CN XII)'),
    'A flat sheet on the side of the tongue and a key surgical landmark: the hypoglossal nerve and the submandibular duct run on its outer surface, the lingual artery deep to it.'),
  STYGL:SM('Styloglossus', MUS, 'head', [A('temporal bone', -3.3, 148.0, 10.3), A('temporal bone', -2.0, 146.6, 12.3), A('mandible', -1.25, 146.4, 14.4), A('mandible', -1.0, 146.3, 15.6)], 0.17,
    Mc('Front of the styloid process', 'Side and underside of the tongue', 'Pulls the tongue up and back (pushes food back when swallowing)', 'Hypoglossal nerve (CN XII)'),
    'Runs from the styloid process forward into the side of the tongue, lifting it to push food into the throat in the first stage of swallowing.'),
  PALGL:SM('Palatoglossus', MUS, 'head', [A('palatine bone', -0.4, 148.5, 12.1), A('palatine bone', -1.0, 147.7, 12.4), A('palatine bone', -1.3, 146.7, 12.8)], 0.15,
    Mc('Palatine aponeurosis of the soft palate', 'Side of the tongue', 'Raises the back of the tongue and narrows the way into the throat', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'Forms the front pillar of the tonsil. It is the only tongue muscle not supplied by the hypoglossal nerve.'),
  UVULAE:SM('Musculus uvulae', MUS, 'head', [A('palatine bone', 0, 148.8, 12.2), A('palatine bone', 0, 148.1, 11.55), A('palatine bone', 0, 147.5, 11.25)], 0.17,
    Mc('Posterior nasal spine and palatine aponeurosis', 'Mucosa of the uvula', 'Shortens and lifts the uvula to help seal off the nose', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'With a vagus nerve lesion the uvula deviates away from the weak side when the patient says "ah". A swollen uvula (angioedema, uvulitis) can block the airway.', {m:1}),
  LVP:SM('Levator veli palatini', MUS, 'head', [A('temporal bone', -2.0, 150.6, 10.5), A('palatine bone', -1.2, 149.6, 11.3), A('palatine bone', -0.35, 148.6, 11.95)], 0.2,
    Mc('Petrous temporal bone and the cartilage of the auditory tube', 'Palatine aponeurosis, meeting the other side', 'Raises the soft palate to close off the nose when swallowing and speaking', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'The main elevator of the soft palate. Weakness (vagal palsy, cleft palate) lets air and fluid escape into the nose: nasal speech and nasal regurgitation.'),
  TVP:SM('Tensor veli palatini', MUS, 'head', [A('sphenoid bone', -2.5, 151.0, 11.4), A('sphenoid bone', -1.7, 149.5, 12.2), A('sphenoid bone', -1.5, 148.6, 12.55), A('palatine bone', -0.4, 148.65, 12.2)], 0.15,
    Mc('Scaphoid fossa of the sphenoid and the auditory tube cartilage', 'Palatine aponeurosis, after its tendon hooks around the pterygoid hamulus', 'Tightens the soft palate and opens the auditory tube when swallowing or yawning (equalises ear pressure)', 'Mandibular nerve (V3), via the nerve to medial pterygoid'),
    'The only palate muscle not supplied by the vagus. Poor tube opening, as in cleft palate, leads to middle ear effusions (glue ear).'),
  PALPH:SM('Palatopharyngeus', MUS, 'head', [A('palatine bone', -0.4, 148.5, 11.9), A('palatine bone', -1.1, 147.5, 11.0), A('thyroid cartilage', -1.4, 145.5, 10.4), A('thyroid cartilage', -1.6, 142.6, 10.1)], 0.15,
    Mc('Hard palate and palatine aponeurosis', 'Back of the thyroid cartilage and the pharyngeal wall', 'Raises the pharynx and larynx and narrows the throat when swallowing', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'Forms the back pillar of the tonsil; the palatine tonsil sits between it and palatoglossus. A peritonsillar abscess (quinsy) pushes the pillars and uvula to the other side, with trismus and a muffled "hot potato" voice.'),
  // ---------- pharynx ----------
  SPC:SM('Superior pharyngeal constrictor', MUS, 'head', sling([A('sphenoid bone', -1.6, 148.6, 12.9), A('sphenoid bone', -1.95, 148.85, 11.6), A('sphenoid bone', -1.25, 149.0, 10.65)], A('occipital bone', 0, 149.0, 10.45)), 0.3,
    Mc('Medial pterygoid plate and hamulus, pterygomandibular raphe and the back of the mylohyoid line', 'Pharyngeal tubercle of the occipital bone and the midline raphe', 'Squeezes food down the upper pharynx when swallowing', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'The top of three overlapping, cup-like constrictors. Behind them lies the retropharyngeal space: an abscess there (in children: fever, stiff neck, drooling, muffled voice) can obstruct the airway and spread to the mediastinum.', {m:1}),
  MPC:SM('Middle pharyngeal constrictor', MUS, 'head', sling([A('hyoid bone', -1.6, 144.4, 11.6), A('hyoid bone', -1.95, 145.2, 10.7), A('hyoid bone', -1.15, 146.0, 10.3)], A('hyoid bone', 0, 146.3, 10.25)), 0.3,
    Mc('Greater and lesser horns of the hyoid and the stylohyoid ligament', 'Midline pharyngeal raphe', 'Squeezes food down the middle pharynx', 'Vagus nerve (CN X) via the pharyngeal plexus'),
    'Fans back from the hyoid like a cup sitting inside the inferior constrictor and over the superior one. Stylopharyngeus and the glossopharyngeal nerve slip in through the gap above it.', {m:1}),
  IPC:SM('Inferior pharyngeal constrictor', MUS, 'head', sling([A('thyroid cartilage', -1.85, 141.9, 11.0), A('thyroid cartilage', -2.0, 142.6, 10.2), A('thyroid cartilage', -1.1, 143.3, 9.95)], A('thyroid cartilage', 0, 143.6, 9.95)), 0.3,
    Mc('Oblique line of the thyroid cartilage (thyropharyngeus) and the side of the cricoid (cricopharyngeus)', 'Midline pharyngeal raphe; the cricopharyngeal part forms a ring', 'Squeezes food into the oesophagus', 'Vagus nerve (CN X) via the pharyngeal plexus, plus the external and recurrent laryngeal nerves'),
    'The thickest constrictor. Between its oblique upper part (thyropharyngeus) and its horizontal lower part (cricopharyngeus) is a weak spot, Killian dehiscence, where a Zenker (pharyngeal pouch) diverticulum herniates: regurgitation of old food, bad breath and aspiration in older adults.', {m:1}),
  CRICPH:SM('Cricopharyngeus (upper oesophageal sphincter)', MUS, 'head', sling([A('thyroid cartilage', -1.2, 139.85, 11.1), A('thyroid cartilage', -1.05, 139.75, 10.1)], A('thyroid cartilage', 0, 139.75, 9.8)), 0.25,
    Mc('Sides of the cricoid arch', 'Encircles the top of the oesophagus behind the cricoid', 'Upper oesophageal sphincter: stays closed between swallows so air does not enter the oesophagus and food does not reflux', 'Vagus nerve (CN X): pharyngeal plexus and recurrent laryngeal nerve'),
    'The narrowest point of the gut, about 15 cm from the incisors: a common place for coins and food to lodge and for perforation during endoscopy or blind tube insertion. When it fails to relax, food sticks high in the throat.', {m:1}),
  STYPH:SM('Stylopharyngeus', MUS, 'head', [A('temporal bone', -3.6, 149.3, 9.8), A('hyoid bone', -2.3, 147.3, 10.3), A('hyoid bone', -1.7, 145.6, 10.35), A('thyroid cartilage', -1.6, 142.8, 10.4)], 0.15,
    Mc('Medial side of the base of the styloid process', 'Pharyngeal wall and the back of the thyroid cartilage', 'Raises the pharynx and larynx and widens the pharynx when swallowing', 'Glossopharyngeal nerve (CN IX)'),
    'The only muscle supplied by the glossopharyngeal nerve. It enters the pharynx through the gap between the superior and middle constrictors, with the nerve curving around it.'),
  // ---------- larynx ----------
  CRICOID:SM('Cricoid cartilage', CART, 'cspine', ringAt('thyroid cartilage', [0, 139.9, 11.1], 1.15, 0.95, 0.4, 14), 0.3, null,
    'The only complete ring of cartilage in the airway, just below the thyroid cartilage at the level of C6. In young children it is the narrowest part of the airway. The cricothyroid membrane between it and the thyroid cartilage is where an emergency cricothyroidotomy is done (cannot intubate, cannot oxygenate). Cricoid pressure pushes it back against the oesophagus during rapid sequence induction.', {m:1, closed:1}),
  CRTHY:SM('Cricothyroid', MUS, 'cspine', [A('thyroid cartilage', -0.5, 139.6, 11.95), A('thyroid cartilage', -1.2, 140.25, 11.45), A('thyroid cartilage', -1.5, 140.65, 10.85)], 0.2,
    Mc('Front and side of the cricoid arch', 'Lower border and inferior horn of the thyroid cartilage', 'Tilts the thyroid cartilage forward to stretch and tighten the vocal cords (raises pitch)', 'External branch of the superior laryngeal nerve (CN X)'),
    'The only intrinsic laryngeal muscle not supplied by the recurrent laryngeal nerve. The external laryngeal nerve runs with the superior thyroid artery and can be cut in thyroid surgery: a weak voice that cannot reach high notes.'),
  PCA:SM('Posterior cricoarytenoid', MUS, 'cspine', [A('thyroid cartilage', -0.35, 140.0, 9.95), A('thyroid cartilage', -0.8, 140.55, 9.95), A('thyroid cartilage', -0.95, 140.95, 10.25)], 0.17,
    Mc('Back of the cricoid lamina', 'Muscular process of the arytenoid', 'Abducts the vocal cords: the only muscle that opens the glottis', 'Recurrent laryngeal nerve (CN X)'),
    'The airway opener. Injury to both recurrent laryngeal nerves (thyroid surgery, neck trauma) leaves both cords near the midline: stridor and airway obstruction that may need a tracheostomy. Injury to one causes hoarseness and a weak cough.'),
  LCA:SM('Lateral cricoarytenoid', MUS, 'cspine', [A('thyroid cartilage', -1.1, 140.05, 11.2), A('thyroid cartilage', -1.0, 140.5, 10.7), A('thyroid cartilage', -0.95, 140.9, 10.35)], 0.13,
    Mc('Upper border of the cricoid arch', 'Muscular process of the arytenoid', 'Adducts the vocal cords (closes the glottis)', 'Recurrent laryngeal nerve (CN X)'),
    'Rotates the arytenoids to bring the vocal cords together for speech, and to protect the airway when swallowing and coughing.'),
  THAR:SM('Thyroarytenoid and vocalis', MUS, 'cspine', [A('thyroid cartilage', -0.15, 141.35, 12.25), A('thyroid cartilage', -0.4, 141.15, 11.4), A('thyroid cartilage', -0.55, 140.95, 10.6)], 0.14,
    Mc('Inner surface of the thyroid cartilage near the angle', 'Vocal process and front of the arytenoid', 'Shortens and relaxes the vocal cords (lowers pitch); vocalis, its inner part, fine-tunes vibration', 'Recurrent laryngeal nerve (CN X)'),
    'Forms the bulk of each vocal fold. At laryngoscopy the cords form a V pointing forward, where this muscle starts. Prolonged or traumatic intubation can injure the cords and arytenoids (hoarseness, granulomas).'),
  INTAR:SM('Interarytenoid (transverse and oblique arytenoid)', MUS, 'cspine', sling([A('thyroid cartilage', -0.75, 140.95, 10.25)], A('thyroid cartilage', 0, 141.05, 10.1)), 0.15,
    Mc('Back of one arytenoid cartilage', 'Back of the other arytenoid; oblique fibres continue as the aryepiglottic muscle', 'Closes the back of the glottis; the oblique part narrows the laryngeal inlet', 'Recurrent laryngeal nerve (CN X)'),
    'The only unpaired intrinsic laryngeal muscle. It pulls the arytenoids together, closing the gap at the back of the vocal cords.', {m:1}),
  // ---------- neck, back and chest ----------
  SPCAP:SM('Spinalis capitis', MUS, 'cspine', [A('first thoracic vertebra', -0.3, 137.3, 1.9), A('fourth cervical vertebra', -0.5, 142.5, 3.6), A('occipital bone', -0.8, 147.2, 3.6), A('occipital bone', -0.9, 150.0, 2.75, 1)], 0.22,
    Mc('Spinous processes of C7 to T2 (variable)', 'Occipital bone between the superior and inferior nuchal lines, with semispinalis capitis', 'Extends the head and neck', 'Dorsal rami of the cervical spinal nerves'),
    'The highest part of the spinalis column of erector spinae. It is small and usually fused with semispinalis capitis, which is why many atlases do not show it separately.'),
  SUBCOST:SM('Subcostales', MUS, 'chest', null, 0.2,
    Mc('Inner surface of the lower ribs near their angles', 'Inner surface of the second or third rib below', 'Depress the ribs (help forced expiration)', 'Intercostal nerves'),
    'Thin slips on the inside of the back of the lower chest wall, in the same plane as the innermost intercostals and transversus thoracis. They are best developed low in the chest.',
    {bundle:[[A('eighth rib', -4.8, 120.9, 2.0), A('ninth rib', -5.6, 117.4, 2.25), A('tenth rib', -6.4, 114.3, 2.9)], [A('ninth rib', -4.8, 117.5, 2.2), A('tenth rib', -5.6, 114.3, 2.9), A('eleventh rib', -6.4, 110.6, 3.0)]]}),
  // ---------- abdomen, pelvis and perineum ----------
  PSOASMIN:SM('Psoas minor', MUS, 'hip', [A('twelfth thoracic vertebra', -2.3, 107.0, 10.1), A('third lumbar vertebra', -2.7, 100.0, 11.15), A('hip bone', -3.8, 95.0, 11.45), A('hip bone', -6.8, 90.0, 11.75), A('hip bone', -7.6, 86.6, 12.2, 1)], 0.2,
    Mc('Sides of the T12 and L1 vertebral bodies and the disc between', 'Pectineal line and iliopubic eminence of the hip bone', 'Weak flexion of the trunk on the pelvis', 'Anterior ramus of L1'),
    'A thin muscle with a long flat tendon lying on the front of psoas major. It is missing in roughly half of people.'),
  CREM:SM('Cremaster', MUS, 'pelvis', [A('hip bone', -7.0, 86.2, 14.6), A('hip bone', -4.6, 83.7, 15.0), A('hip bone', -2.8, 81.6, 15.3), A('hip bone', -2.4, 79.0, 15.4), A('hip bone', -2.2, 76.5, 14.8)], 0.22,
    Mc('Lower edge of internal oblique and the middle of the inguinal ligament', 'Loops around the spermatic cord and testis, returning to the pubic tubercle', 'Raises the testis (temperature control, cremasteric reflex)', 'Genitofemoral nerve, genital branch (L1, L2)'),
    'Stroking the upper inner thigh makes the testis rise (cremasteric reflex, L1 to L2). An absent reflex in a boy with a painful, high-riding testis strongly suggests testicular torsion, a surgical emergency. In women only a few fibres follow the round ligament.'),
  COCCYX:SM('Coccyx', BONE, 'pelvis', [A('sacrum', 0, 79.0, 2.55), A('sacrum', 0, 78.25, 2.3), A('sacrum', 0, 77.6, 2.35), A('sacrum', 0, 77.1, 2.6)], 0.5, null,
    'The tailbone: three to five small fused vertebrae below the sacrum. Gluteus maximus, coccygeus, the anococcygeal body and the sacrospinous and sacrotuberous ligaments attach to it. A fall onto the buttocks can fracture or bruise it, causing pain when sitting (coccydynia). A pilonidal sinus forms in the skin over it.', {m:1, dots:1, rs:[0.62, 0.5, 0.4, 0.3], sq:[1.35, 0.75, 1]}),
  STP:SM('Superficial transverse perineal', MUS, 'pelvis', [A('hip bone', -3.7, 76.6, 6.6), A('hip bone', -1.2, 76.85, 6.7), A('hip bone', -0.05, 76.9, 6.7)], 0.22,
    Mc('Inner side of the ischial tuberosity', 'Perineal body', 'Steadies the perineal body and supports the pelvic floor', 'Pudendal nerve, perineal branch (S2 to S4)'),
    'A thin strip across the back of the perineum to the perineal body, the central anchor between the anus and the genitals. The perineal body is what tears, or is cut in an episiotomy, in childbirth; tears that reach the anal sphincter (third and fourth degree) risk faecal incontinence.'),
  DTP:SM('Deep transverse perineal', MUS, 'pelvis', [A('hip bone', -3.5, 77.3, 7.6), A('hip bone', -1.2, 77.55, 7.85), A('hip bone', -0.05, 77.6, 7.9)], 0.26,
    Mc('Inner surface of the ischial ramus', 'Perineal body and the muscle of the other side', 'Steadies the perineal body; lies in the deep perineal pouch with the urethral sphincter', 'Pudendal nerve (S2 to S4)'),
    'A thin sheet above the perineal membrane, traditionally taught as part of the urogenital diaphragm. In many people, especially women, it is slight or largely smooth muscle.'),
  ISCHC:SM('Ischiocavernosus', MUS, 'pelvis', [A('hip bone', -3.8, 76.6, 7.1), A('hip bone', -2.7, 77.0, 9.0), A('hip bone', -1.6, 77.6, 10.8)], 0.3,
    Mc('Ischial tuberosity and ischial ramus', 'Crus of the penis or clitoris', 'Compresses the crus to maintain erection', 'Pudendal nerve, perineal branch (S2 to S4)'),
    'Covers each crus along the side of the pubic arch. With bulbospongiosus it keeps blood in the erectile tissue.'),
  BULBS:SM('Bulbospongiosus', MUS, 'pelvis', [A('hip bone', -0.05, 76.85, 6.95), A('hip bone', -0.9, 76.55, 8.0), A('hip bone', -0.95, 76.6, 9.6), A('hip bone', -0.5, 76.95, 11.0), A('hip bone', -0.05, 77.2, 11.5)], 0.3,
    Mc('Perineal body and the midline raphe', 'Perineal membrane, corpus spongiosum and the back of the penis (in women: around the vaginal opening to the clitoris)', 'Empties the urethra after urination and ejaculation and aids erection; in women narrows the vaginal opening', 'Pudendal nerve, perineal branch (S2 to S4)'),
    'Wraps the bulb of the penis (the vestibular bulbs in women). A straddle injury can tear the bulbar urethra beneath it: blood at the meatus and a butterfly-shaped perineal bruise. Do not pass a urinary catheter until a retrograde urethrogram has been done.'),
  EUS:SM('External urethral sphincter', MUS, 'pelvis', ringAt('hip bone', [0, 78.25, 9.6], 0.5, 0.5, 0, 10), 0.2,
    Mc('Ring around the membranous urethra, from the prostate apex down through the deep perineal pouch', 'Fibres encircle the urethra; some attach to the ischiopubic rami', 'Voluntary closure of the urethra (holds urine, stops the stream)', 'Pudendal nerve (S2 to S4)'),
    'The voluntary urinary sphincter. Damage in radical prostatectomy or childbirth, or to the S2 to S4 roots in cauda equina syndrome, causes urinary incontinence. Pelvic fractures can tear the urethra where it passes through it.', {m:1, closed:1}),
  PUBREC:SM('Puborectalis', MUS, 'pelvis', sling([A('hip bone', -1.3, 78.7, 10.8), A('hip bone', -1.8, 78.4, 7.6), A('hip bone', -1.3, 78.4, 4.2)], A('sacrum', 0, 78.45, 2.95)), 0.32,
    Mc('Back of the pubic body on each side', 'Loops behind the anorectal junction to the other side (a U-shaped sling)', 'Pulls the anorectal junction forward to keep the anorectal angle and continence; relaxes for defecation', 'Nerve to levator ani (S3, S4) and the pudendal nerve'),
    'The innermost part of levator ani. Its sling makes the anorectal angle; failure to relax it (dyssynergic defecation) causes obstructed constipation. Tearing it off the pubis in vaginal birth raises the risk of prolapse.', {m:1}),
  // ---------- limbs ----------
  ARTG:SM('Articularis genus', MUS, 'knee', null, 0.15,
    Mc('Front of the lower femoral shaft, deep to vastus intermedius', 'Top of the suprapatellar bursa (knee joint capsule)', 'Pulls the bursa up as the knee straightens so it is not pinched', 'Femoral nerve (nerve to vastus intermedius)'),
    'Small slips from the deep surface of vastus intermedius. The suprapatellar bursa it holds up opens into the knee joint, which is why a knee effusion bulges above the patella.',
    {bundle:[[A('femur', -8.7, 49.2, 10.6), A('femur', -8.5, 46.8, 10.35), A('femur', -8.2, 45.0, 10.5)], [A('femur', -7.7, 49.2, 10.6), A('femur', -7.7, 46.8, 10.35), A('femur', -7.7, 45.0, 10.5)]]}),
  PALMB:SM('Palmaris brevis', MUS, 'hand', null, 0.12,
    Mc('Flexor retinaculum and palmar aponeurosis', 'Skin of the little finger side of the palm', 'Wrinkles the hypothenar skin and deepens the cupped palm; pads the ulnar nerve and artery', 'Ulnar nerve, superficial branch (C8, T1)'),
    'A thin muscle in the skin of the hypothenar eminence, over Guyon canal where the ulnar nerve and artery enter the hand. Its supply comes from the superficial branch, so it still works when only the deep motor branch is compressed, for example in cyclists.',
    {bundle:[79.5, 78.9].map(y => [A('hamate', -24.6, y, 13.2), A('hamate', -23.7, y, 13.45), A('hamate', -23.0, y, 13.3)])}),
  SESTH:SM('Sesamoid bones of the thumb', BONE, 'hand', [A('first metacarpal bone', -29.45, 77.35, 14.75), A('first metacarpal bone', -30.0, 77.35, 15.25)], 0.28, null,
    'Two pea-sized bones on the palm side of the thumb metacarpophalangeal joint: the radial one in the flexor pollicis brevis tendon, the ulnar one in the adductor pollicis tendon. They improve the tendons\' leverage. Smaller sesamoids are common at other finger joints and can be mistaken for fracture fragments on X-ray.', {dots:1}),
});
export const STRUCT_INFO = Object.fromEntries(Object.entries(STRUCT).map(([k, v]) => [k, {...(v.card || {}), Note:v.info + (v.kind === LIG ? ' Drawn, approximate.' : /muscle|bone|cartilage/.test(v.kind) ? ' Not in the 3D scan set, so drawn here as an approximate shape.' : ' Drawn path, approximate.')}]));
Object.assign(INFO, STRUCT_INFO);
// scenario nerve and vessel keys that are now part of the body-wide set
export const NV_ALIAS = {popA:'a_pop', peroneal:'n_cfn', radialN:'n_rad', axN:'n_ax', medianN:'n_med', ulnarN:'n_uln', brachA:'a_brach', sciatic:'n_sci', femA:'a_fem', ptA:'a_pta'};
