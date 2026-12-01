// Body-wide drawn structures: extra ligaments (hip, spine, pelvis, shoulder capsule and labrum, elbow, wrist, foot),
// peripheral nerves, arteries and the veins used for vascular access. Every path is anchored to bone landmarks
// (bone, slice of its height, fractions of that slice's box, offset in cm), so it follows fractures and pull apart.
// Paths are approximate teaching drawings, not surgical anatomy.
import {THREE, find1, landmark} from './core.js?v=22';
import {INFO} from './anatomy.js?v=22';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// P(bone, [slice from, to], [medial 0=lateral..1=medial, up, anterior], [lateral cm, up cm, anterior cm])
const P = (b, sl, f, o, snap) => [b, o && !Array.isArray(o) ? {sl, f, snap, ...o} : {sl, f, o, snap}];

// A landmark on a bone for one side. Midline bones (vertebrae, sacrum, sternum) are mirrored for the left side,
// so fraction 0 always means "toward this side". Offsets: o[0] is lateral for that side.
export function lm(name, side, spec) {
  const p = find1(name, side === 'M' ? 'R' : side); if (!p) return {p:null};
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
export const STRUCT_INFO = Object.fromEntries(Object.entries(STRUCT).map(([k, v]) => [k, {Note:v.info + (v.kind === LIG ? ' Drawn, approximate.' : ' Drawn path, approximate.')}]));
Object.assign(INFO, STRUCT_INFO);
// scenario nerve and vessel keys that are now part of the body-wide set
export const NV_ALIAS = {popA:'a_pop', peroneal:'n_cfn', radialN:'n_rad', axN:'n_ax', medianN:'n_med', ulnarN:'n_uln', brachA:'a_brach', sciatic:'n_sci', femA:'a_fem', ptA:'a_pta'};
