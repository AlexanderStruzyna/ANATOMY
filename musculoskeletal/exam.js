// Animated physical exam tests. Each test moves real bones around a joint pivot (the drawn ligaments, nerves and
// vessels stretch with them) and can be played as a normal or a positive result, with a card explaining how to do
// the test and what a positive result means. Movements are simplified teaching animations.
import * as C from './core.js?v=1223';
import * as FX from './fx.js?v=1223';
const {THREE, S} = C;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'})[c]);

// ---------- bone groups and joint pivots ----------
const limb = (lm, side, min, max = 99, skip = []) => S.parts.filter(p => { const c = p.c === 'bone' && p.side === side && FX.chainOf(p); return c && c.limb === lm && c.o >= min && c.o <= max && !skip.includes(p.base); });
const at = (bone, side, spec) => C.landmark(bone, side, spec);
const JOINTS = {
  knee:{parts:s => limb('leg', s, 2, 99, ['patella']), pivot:s => at('femur', s, {sl:[0, 0.05], f:[0.5, 0.3, 0.45]})},
  ankle:{parts:s => limb('leg', s, 3), pivot:s => at('talus', s, {sl:[0.75, 1], f:[0.5, 0.6, 0.5]})},
  wrist:{parts:s => limb('arm', s, 3), pivot:s => at('lunate', s, {f:[0.5, 0.6, 0.5]})},
  hip:{parts:s => limb('leg', s, 1), pivot:s => at('femur', s, {sl:[0.94, 1], f:[0.85, 0.5, 0.5]})},
  shoulder:{parts:s => limb('arm', s, 1), pivot:s => at('humerus', s, {sl:[0.93, 1], f:[0.7, 0.5, 0.4]})},
  elbow:{parts:s => limb('arm', s, 2), pivot:s => at('humerus', s, {sl:[0, 0.05], f:[0.5, 0.5, 0.5]}), parent:'shoulder'},
  knee2:{parts:s => limb('leg', s, 2, 99, ['patella']), pivot:s => at('femur', s, {sl:[0, 0.05], f:[0.5, 0.3, 0.45]}), parent:'hip'},
  ankle2:{parts:s => limb('leg', s, 3), pivot:s => at('talus', s, {sl:[0.75, 1], f:[0.5, 0.6, 0.5]}), parent:'knee2'},
};
const D = Math.PI / 180;
// pose of one joint: flex (about the side-to-side axis), rot (about the bone's long axis, + = external), vv (+ = valgus,
// or abduction at the shoulder and hip), t = translation in the bone's own frame [lateral, up, forward], w = world shift
function local(J, pv, side) {
  const s = side === 'L' ? -1 : 1, M = new THREE.Matrix4();
  M.makeTranslation(pv.x, pv.y, pv.z);
  if (J.w) M.premultiply(new THREE.Matrix4().makeTranslation(-s * (J.w[0] || 0), J.w[1] || 0, J.w[2] || 0));
  M.multiply(new THREE.Matrix4().makeRotationX((J.flex || 0) * D));
  if (J.t) M.multiply(new THREE.Matrix4().makeTranslation(-s * (J.t[0] || 0), J.t[1] || 0, J.t[2] || 0));
  M.multiply(new THREE.Matrix4().makeRotationZ(-(J.vv || 0) * s * D));
  M.multiply(new THREE.Matrix4().makeRotationY(-(J.rot || 0) * s * D));
  M.multiply(new THREE.Matrix4().makeTranslation(-pv.x, -pv.y, -pv.z));
  return M;
}

// ---------- the tests ----------
// keys: [seconds, {joint:{...pose}}, caption]; `pos` keys override the normal ones for a positive result
const K = (t, pose, cap) => ({t, pose, cap});
export const TESTS = [
  {id:'lachman', n:'Lachman test (ACL)', region:'knee', dir:'right', joints:['knee'], lig:['ACL'], amt:[0.25, 1.0],
    how:'Patient supine, knee bent 20 to 30 degrees. Stabilize the thigh with one hand and pull the top of the tibia forward with the other.',
    neg:'The tibia moves forward 2 to 3 mm and stops with a firm end point: the ACL is intact.',
    pos:'The tibia slides further forward than the other side (often more than 5 mm) with a soft, mushy end point: ACL tear.',
    acc:'The most accurate bedside test for an ACL tear (sensitivity about 85 percent, specificity about 94 percent). Easier than the drawer test in an acutely swollen knee.',
    keys:a => [K(0, {knee:{}}, 'Patient supine, leg relaxed'), K(1.2, {knee:{flex:25}}, 'Knee bent 20 to 30 degrees'), K(2.2, {knee:{flex:25}}, 'Thigh held, tibia pulled forward'), K(3.4, {knee:{flex:25, t:[0, 0, a]}}, null), K(5.2, {knee:{flex:25, t:[0, 0, a]}}, null), K(6.2, {knee:{flex:25}}, 'Released'), K(7.2, {knee:{}}, null)]},
  {id:'antdrawer', n:'Anterior drawer test (knee, ACL)', region:'knee', dir:'right', joints:['knee'], lig:['ACL'], amt:[0.3, 1.2],
    how:'Patient supine, hip bent 45 degrees and knee 90 degrees, foot flat. Sit on the foot, hold the top of the tibia with both hands and pull it forward.',
    neg:'Little forward movement with a firm stop: ACL intact.', pos:'The tibia pulls forward like a drawer, more than the other knee: ACL tear.',
    acc:'Less sensitive than Lachman, especially when the knee is acutely painful and the hamstrings guard (sensitivity about 50 to 60 percent acutely, specificity over 90 percent).',
    keys:a => [K(0, {knee:{}}, 'Patient supine'), K(1.4, {knee:{flex:90}}, 'Knee bent to 90 degrees, foot stabilized'), K(2.4, {knee:{flex:90}}, 'Pull the tibia forward'), K(3.6, {knee:{flex:90, t:[0, 0, a]}}, null), K(5.4, {knee:{flex:90, t:[0, 0, a]}}, null), K(6.4, {knee:{flex:90}}, 'Released'), K(7.6, {knee:{}}, null)]},
  {id:'postdrawer', n:'Posterior drawer and sag (PCL)', region:'knee', dir:'right', joints:['knee'], lig:['PCL'], amt:[0.25, 1.1],
    how:'Same position as the anterior drawer. First look from the side for a posterior sag of the tibia, then push the tibia backward.',
    neg:'The front of the tibia sits about 1 cm in front of the femoral condyles and barely moves back: PCL intact.', pos:'The tibia sags and pushes backward: PCL tear (often from a dashboard injury).',
    acc:'Sensitivity about 90 percent and specificity about 99 percent for complete PCL tears.',
    keys:a => [K(0, {knee:{}}, 'Patient supine'), K(1.4, {knee:{flex:90}}, 'Knee bent to 90 degrees'), K(2.4, {knee:{flex:90}}, 'Push the tibia backward'), K(3.6, {knee:{flex:90, t:[0, 0, -a]}}, null), K(5.4, {knee:{flex:90, t:[0, 0, -a]}}, null), K(6.4, {knee:{flex:90}}, 'Released'), K(7.6, {knee:{}}, null)]},
  {id:'valgus', n:'Valgus stress test (MCL)', region:'knee', dir:'front', joints:['knee'], lig:['MCL'], amt:[3, 13],
    how:'Knee bent 30 degrees (and repeated straight). One hand on the outside of the knee, the other pushes the ankle outward, opening the inner joint line.',
    neg:'The inner joint opens only slightly with a firm stop: MCL intact.', pos:'The inner joint line gaps open: MCL sprain (grade by the opening). Opening with the knee straight suggests cruciate or capsule injury too.',
    acc:'Sensitivity about 85 to 90 percent at 30 degrees.',
    keys:a => [K(0, {knee:{}}, 'Patient supine'), K(1.2, {knee:{flex:25}}, 'Knee bent 30 degrees'), K(2.2, {knee:{flex:25}}, 'Push the ankle outward (valgus)'), K(3.4, {knee:{flex:25, vv:a}}, null), K(5.2, {knee:{flex:25, vv:a}}, null), K(6.2, {knee:{flex:25}}, 'Released'), K(7.2, {knee:{}}, null)]},
  {id:'varus', n:'Varus stress test (LCL)', region:'knee', dir:'front', joints:['knee'], lig:['LCL'], amt:[3, 12],
    how:'Knee bent 30 degrees. One hand on the inside of the knee, the other pushes the ankle inward, opening the outer joint line.',
    neg:'Minimal opening, firm stop: LCL intact.', pos:'The outer joint line gaps: LCL or posterolateral corner injury. Check the common fibular nerve (foot drop).',
    acc:'Useful for grading; MRI confirms posterolateral corner injuries, which are often missed.',
    keys:a => [K(0, {knee:{}}, 'Patient supine'), K(1.2, {knee:{flex:25}}, 'Knee bent 30 degrees'), K(2.2, {knee:{flex:25}}, 'Push the ankle inward (varus)'), K(3.4, {knee:{flex:25, vv:-a}}, null), K(5.2, {knee:{flex:25, vv:-a}}, null), K(6.2, {knee:{flex:25}}, 'Released'), K(7.2, {knee:{}}, null)]},
  {id:'mcmurray', n:'McMurray test (meniscus)', region:'knee', dir:'right', joints:['knee'], click:true, amt:[0, 1],
    how:'Fully bend the knee. For the medial meniscus, turn the foot outward (external rotation) with a valgus push, then slowly straighten the knee. Repeat with internal rotation and varus for the lateral meniscus.',
    neg:'Smooth movement, no click or pain.', pos:'A painful click or clunk felt at the joint line as the knee straightens: meniscal tear (here the medial meniscus).',
    acc:'Specific but not very sensitive (sensitivity about 55 to 70 percent, specificity about 70 to 90 percent). Joint line tenderness and the Thessaly test add information; MRI confirms.',
    keys:() => [K(0, {knee:{}}, 'Patient supine'), K(1.6, {knee:{flex:130}}, 'Knee fully bent'), K(2.8, {knee:{flex:130, rot:25, vv:5}}, 'Foot turned outward with a valgus push'), K(5.4, {knee:{flex:85, rot:25, vv:5}}, 'Slowly straighten the knee'), K(6.4, {knee:{flex:85}}, null), K(7.8, {knee:{}}, null)]},
  {id:'thompson', n:'Thompson (Simmonds) test (Achilles)', region:'leg', dir:'back', joints:['ankle'], squeeze:true, achilles:true, amt:[1, 0],
    how:'Patient prone with the feet over the edge of the bed. Squeeze the calf muscles firmly.',
    neg:'The foot points down (plantarflexes) when the calf is squeezed: Achilles tendon intact.', pos:'No foot movement: complete Achilles tendon rupture. A palpable gap above the heel is common.',
    acc:'Sensitivity about 96 percent and specificity about 93 percent for complete rupture.',
    keys:a => [K(0, {ankle:{flex:10}}, 'Patient prone, feet relaxed'), K(1.2, {ankle:{flex:10}}, 'Squeeze the calf'), K(2.2, {ankle:{flex:10 + 28 * a}}, null), K(3.4, {ankle:{flex:10 + 28 * a}}, null), K(4.4, {ankle:{flex:10}}, 'Released'), K(5.4, {ankle:{flex:10}}, 'Squeeze again'), K(6.4, {ankle:{flex:10 + 28 * a}}, null), K(7.6, {ankle:{flex:10}}, null)]},
  {id:'ankledrawer', n:'Anterior drawer test (ankle, ATFL)', region:'ankle', dir:'right', joints:['ankle'], lig:['ATFL'], amt:[0.25, 0.9],
    how:'Foot relaxed in slight plantarflexion. Stabilize the lower tibia and pull the heel forward.',
    neg:'Slight movement with a firm stop.', pos:'The talus slides forward out of the ankle mortise (often with a dimple in front of the fibula): ATFL tear.',
    acc:'Most accurate 4 to 5 days after injury, when the swelling settles (sensitivity about 96 percent then).',
    keys:a => [K(0, {ankle:{}}, 'Ankle relaxed'), K(1.0, {ankle:{flex:15}}, 'Slight plantarflexion'), K(2.0, {ankle:{flex:15}}, 'Pull the heel forward'), K(3.2, {ankle:{flex:15, t:[0, 0, a]}}, null), K(5.0, {ankle:{flex:15, t:[0, 0, a]}}, null), K(6.0, {ankle:{flex:15}}, 'Released'), K(7.0, {ankle:{}}, null)]},
  {id:'phalen', n:'Phalen test (carpal tunnel)', region:'wrist', dir:'front', joints:['wrist'], sides:['L', 'R'], nerve:'n_med', tingle:true, amt:[0, 1],
    how:'Hold both wrists fully bent (flexed) for 60 seconds, usually with the backs of the hands pressed together.',
    neg:'No symptoms after 60 seconds.', pos:'Numbness or tingling in the thumb, index, middle and half of the ring finger (median nerve area): carpal tunnel syndrome.',
    acc:'Sensitivity about 68 percent and specificity about 73 percent. Nerve conduction studies confirm. Wrist flexion raises the pressure in the carpal tunnel.',
    keys:() => [K(0, {wrist:{}}, 'Hands relaxed'), K(1.4, {wrist:{flex:-80}}, 'Both wrists fully flexed'), K(5.8, {wrist:{flex:-80}}, 'Held for 60 seconds'), K(7.0, {wrist:{}}, null)]},
  {id:'tinel', n:'Tinel sign at the wrist (carpal tunnel)', region:'wrist', dir:'front', joints:[], tap:true, nerve:'n_med', tingle:true, amt:[0, 1],
    how:'Tap firmly over the median nerve at the front of the wrist (over the carpal tunnel).',
    neg:'Only local tapping is felt.', pos:'Tingling shoots into the thumb, index and middle fingers: an irritated median nerve. The same test over the elbow tests the ulnar nerve.',
    acc:'Sensitivity about 50 percent and specificity about 77 percent: helpful when positive, weak when negative.',
    keys:() => [K(0, {}, 'Tap over the carpal tunnel'), K(6, {}, null)]},
  {id:'slr', n:'Straight leg raise (sciatic nerve root)', region:'thigh', dir:'right', joints:['hip', 'knee2', 'ankle2'], nerve:'n_sci', amt:[0, 1],
    how:'Patient supine. Lift the straight leg slowly. If pain appears, lower it slightly and pull the foot up (dorsiflex) to stretch the nerve again.',
    neg:'The leg lifts to 70 to 90 degrees with only hamstring tightness at the back of the thigh.', pos:'Pain shooting down the leg below the knee between 30 and 70 degrees, worse with foot dorsiflexion: L5 or S1 nerve root irritation, usually from a disc herniation. Pain when the other leg is lifted (crossed SLR) is very specific.',
    acc:'Sensitive (about 90 percent) but not specific (about 25 percent); the crossed SLR is about 90 percent specific.',
    keys:a => [K(0, {hip:{}, knee2:{}, ankle2:{}}, 'Patient supine'), K(2.6, {hip:{flex:-(55 + 20 * (1 - a))}}, a ? 'Leg raised: pain down the leg at about 50 degrees' : 'Leg raised to about 75 degrees'), K(3.4, {hip:{flex:-(48 + 20 * (1 - a))}}, a ? 'Lowered a little until the pain eases' : null), K(4.4, {hip:{flex:-(48 + 20 * (1 - a))}, ankle2:{flex:-22}}, 'Foot pulled up (dorsiflexion)'), K(5.6, {hip:{flex:-(48 + 20 * (1 - a))}, ankle2:{flex:-22}}, null), K(7.4, {hip:{}, ankle2:{}}, null)]},
  {id:'apprehension', n:'Apprehension and relocation test (shoulder)', region:'shoulder', dir:'front', joints:['shoulder', 'elbow'], lig:['IGHL'], amt:[0, 0.8],
    how:'Patient supine. Abduct the arm to 90 degrees, bend the elbow 90 degrees, then slowly rotate the arm outward (external rotation). Relocation: push the head of the humerus backward.',
    neg:'Full external rotation without fear or pain.', pos:'The patient becomes apprehensive (feels the shoulder will dislocate) as the humeral head slides forward; pushing it back relieves it: anterior instability, often after a Bankart lesion.',
    acc:'Apprehension plus relief on relocation is highly specific for anterior instability (over 90 percent).',
    keys:a => [K(0, {shoulder:{}, elbow:{}}, 'Patient supine, arm at the side'), K(1.6, {shoulder:{vv:90}, elbow:{flex:-90}}, 'Arm abducted 90 degrees, elbow bent'), K(3.4, {shoulder:{vv:90, rot:80, w:[0, 0, a]}, elbow:{flex:-90}}, a ? 'External rotation: the head slides forward and the patient stops you' : 'Full external rotation, no apprehension'), K(4.8, {shoulder:{vv:90, rot:80, w:[0, 0, a]}, elbow:{flex:-90}}, null), K(5.8, {shoulder:{vv:90, rot:80}, elbow:{flex:-90}}, a ? 'Relocation: pushing the head back relieves the fear' : null), K(7.6, {shoulder:{}, elbow:{}}, null)]},
];

// ---------- playing ----------
let run = null;
function lerpPose(a, b, k) { const o = {}; for (const j of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const A = a?.[j] || {}, B = b?.[j] || {}; const r = {};
  for (const f of ['flex', 'rot', 'vv']) r[f] = (A[f] || 0) + ((B[f] || 0) - (A[f] || 0)) * k;
  for (const f of ['t', 'w']) r[f] = [0, 1, 2].map(i => ((A[f] || [])[i] || 0) + (((B[f] || [])[i] || 0) - ((A[f] || [])[i] || 0)) * k);
  o[j] = r; } return o; }
function apply(test, pose) {
  for (const p of run.moved) { p.exM = null; p.exDirty = true; p.mesh.position.set(0, 0, 0); p.mesh.quaternion.identity(); }
  for (const side of run.sides) {
    const W = {}, owner = new Map();
    for (const jn of test.joints) { const J = JOINTS[jn]; const L = local(pose[jn] || {}, run.piv[side + jn], side);
      W[jn] = J.parent && W[J.parent] ? W[J.parent].clone().multiply(L) : L;
      for (const p of run.parts[side + jn]) owner.set(p, jn); }
    for (const [p, jn] of owner) { p.exM = W[jn]; p.exDirty = true; W[jn].decompose(p.mesh.position, p.mesh.quaternion, V()); }
  }
  FX.setT(FX.state.t);
  for (const p of run.moved) p.exDirty = false;
}
function ease(k) { return k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; }
function frame() {
  if (!run) return;
  const {test, keys} = run, t = run.fixed ?? (performance.now() - run.t0) / 1000;
  let i = keys.findIndex(k => k.t > t); if (i < 0) i = keys.length - 1; const a = keys[Math.max(0, i - 1)], b = keys[i];
  const k = b.t > a.t ? ease(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))) : 1;
  apply(test, lerpPose(a.pose, b.pose, k)); run.after?.();
  const cap = [...keys].reverse().find(q => q.t <= t && q.cap)?.cap; if (cap && cap !== run.cap) { run.cap = cap; $('#chip').innerHTML = `<b>${esc(test.n)}</b> · ${esc(cap)}`; }
  // stress fraction: how far the joint is pushed, for tearing ligaments and lighting nerves
  const peak = Math.min(1, Math.max(0, stress(test, t)));
  if (run.positive) for (const L of run.ligs) { L.g = 3; L.tOv = peak; }
  for (const L of run.nerves) { const glow = run.positive ? peak : 0; L.mesh.userData.mat.emissive.setRGB(0.25 + glow * 1.2, 0.2 + glow * 0.9, 0.05); }
  for (const m of run.marks) { m.visible = run.positive && peak > 0.3; m.scale.setScalar(0.35 + 0.25 * Math.abs(Math.sin(t * 9 + m.userData.ph))); }
  if (run.clickMark) { const on = run.positive && t > 3.8 && t < 4.9; run.clickMark.visible = on; if (on) { const tib = C.find1('tibia', run.sides[0]); run.clickMark.position.copy(run.clickBase).applyMatrix4(tib.exM || new THREE.Matrix4()); run.clickMark.scale.setScalar(0.6 + 0.5 * Math.abs(Math.sin(t * 14))); } }
  if (run.squeeze) { const sq = (t > 1.2 && t < 3.6) || (t > 5.4 && t < 6.8) ? 1 : 0; for (const p of run.squeeze) { const c = p.center, s = 1 - 0.1 * sq; p.mesh.scale.set(s, 1, s); p.mesh.position.set(c.x * (1 - s), 0, c.z * (1 - s)); } }
  if (run.hammer) { const ph = (t % 1.2) / 1.2, d = ph < 0.25 ? 1 - ph / 0.25 : (ph - 0.25) / 0.75; run.hammer.position.copy(run.hammerAt).add(V(0, 0, 0.6 + d * 2.2)); run.hammer.visible = t < 5.4; }
  C.redraw();
  if (t > keys[keys.length - 1].t + 0.6) { if (run.loop) { run.t0 = performance.now(); run.cap = null; } else return stop(true); }
  run.raf = requestAnimationFrame(frame);
}
function stress(test, t) { const ks = run.keys; const mid = ks.filter(k => k.cap === null || true);
  // peak of the test: between the third key and the key before the release
  const a = ks[Math.min(2, ks.length - 1)].t, b = ks[Math.min(3, ks.length - 1)].t, e = ks[Math.max(0, ks.length - 3)].t, f = ks[Math.max(0, ks.length - 2)].t;
  if (test.tap || test.id === 'phalen') return t < 1.2 ? 0 : t > ks[ks.length - 1].t - 0.8 ? 0 : Math.min(1, (t - 1.2) / 1.5);
  if (test.id === 'slr') return t < 1.2 ? 0 : t < 2.6 ? (t - 1.2) / 1.4 : t < 6.4 ? 1 : Math.max(0, 1 - (t - 6.4));
  return t < a ? 0 : t < b ? (t - a) / Math.max(0.01, b - a) : t < e ? 1 : t < f ? 1 - (t - e) / Math.max(0.01, f - e) : 0; }

const saved = {};
export function play(id, positive, opts = {}) {
  stop(false);
  const test = TESTS.find(x => x.id === id); if (!test) return;
  const sides = test.sides || [opts.side || 'R'];
  // what to show: bones, ligaments; nerves for nerve tests; calf muscles for Thompson
  saved.layers = JSON.parse(JSON.stringify(C.S.layer)); saved.iso = C.S.iso; saved.xray = C.S.xray;
  if (C.S.xray) C.setXray(false); if (C.S.explode) C.setExplode(0);
  Object.assign(C.S.layer.muscle, {on:!!test.squeeze}); C.S.layer.connective.on = !!test.squeeze; C.S.layer.skin.on = false;
  C.S.layer.lig.on = true; C.S.layer.artery.on = false; C.S.layer.vein.on = false; C.S.layer.nerve.on = !!test.nerve; C.S.layer.bone.on = true; C.S.layer.bone.op = 1;
  if (test.squeeze) C.isolate(C.S.parts.filter(p => p.c === 'bone' || (p.side === sides[0] && /gastrocnemius|soleus|calcaneal tendon/.test(p.base))).map(p => p.id));
  C.applyLayers();
  const piv = {}, parts = {}, moved = new Set();
  for (const s of sides) for (const jn of test.joints) { piv[s + jn] = JOINTS[jn].pivot(s); parts[s + jn] = JOINTS[jn].parts(s); parts[s + jn].forEach(p => moved.add(p)); }
  const amt = test.amt[positive ? 1 : 0];
  const keys = test.keys(amt);
  const ligs = (test.lig || []).flatMap(k => FX.state.amb.filter(L => L.key === k && sides.includes(L.side)).concat(FX.state.ligs.filter(L => L.key === k && sides.includes(L.side))));
  const nerves = test.nerve ? FX.state.amb.filter(L => L.key === test.nerve && sides.includes(L.side)) : [];
  for (const L of ligs) { L._g0 = L.g; }
  run = {test, positive, sides, piv, parts, moved:[...moved], keys, ligs, nerves, marks:[], t0:performance.now(), loop:!!opts.loop, cap:null};
  const fxg = C.get().fxGroup; const glowMat = c => new THREE.MeshBasicMaterial({color:c, transparent:true, opacity:0.85, depthTest:false});
  if (test.tingle) for (const s of sides) for (const f of ['thumb', 'index finger', 'middle finger']) { const p = C.find1('distal phalanx of ' + f, s); if (!p) continue;
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glowMat('#ffd84a')); m.userData = {layer:'fx', exam:1, ph:Math.random() * 6, base:p.center.clone(), part:p}; m.renderOrder = 9; fxg.add(m); run.marks.push(m); }
  if (test.click) { const s = sides[0]; run.clickBase = C.landmark('tibia', s, {sl:[0.96, 1], f:[1, 0.9, 0.5]}); const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), glowMat('#ff5a3c')); m.userData = {layer:'fx', exam:1}; m.renderOrder = 9; m.visible = false; fxg.add(m); run.clickMark = m; }
  if (test.tap) { const s = sides[0]; run.hammerAt = C.landmark('capitate', s, {f:[0.5, 0.9, 1]}); const h = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), new THREE.MeshStandardMaterial({color:'#9aa6b2', metalness:0.6, roughness:0.3})); h.userData = {layer:'fx', exam:1}; fxg.add(h); run.hammer = h; }
  if (test.squeeze) run.squeeze = C.S.parts.filter(p => p.side === sides[0] && /gastrocnemius|soleus/.test(p.base));
  if (test.achilles && positive) { const t = C.find1('calcaneal tendon', sides[0]); if (t) { run.ach = t; t.mat.color.set('#c22a35'); } }
  // tingling marks follow the hand
  const markFollow = () => { for (const m of run?.marks || []) { m.position.copy(m.userData.base); if (m.userData.part.exM) m.position.applyMatrix4(m.userData.part.exM); } };
  run.after = markFollow;
  C.applyLayers();
  const tb = $('#tools'); if (tb && !tb.classList.contains('below')) { tb.classList.add('shut'); $('#tHead')?.setAttribute('aria-expanded', false); }
  $('#inset')?.classList.add('exhide');
  C.focus(test.region, sides.length > 1 ? 'R' : sides[0], test.dir);
  showCard(test, positive);
  run.raf = requestAnimationFrame(frame);
}
export function stop(keepCard) {
  if (!run) return;
  cancelAnimationFrame(run.raf);
  for (const p of run.moved) { p.exM = null; p.exDirty = true; p.mesh.position.set(0, 0, 0); p.mesh.quaternion.identity(); }
  for (const p of run.squeeze || []) { p.mesh.scale.set(1, 1, 1); p.mesh.position.set(0, 0, 0); }
  for (const L of run.ligs) { L.g = L._g0 || 0; L.tOv = null; L._built = 0; }
  for (const L of run.nerves) L.mesh.userData.mat.emissive.copy(new THREE.Color(L.spec.col).multiplyScalar(L.mesh.userData.hi ? 0.55 : 0.12));
  if (run.ach) run.ach.mat.color.copy(run.ach.mat.userData.base);
  const fxg = C.get().fxGroup; for (const o of [...fxg.children]) if (o.userData.exam) { fxg.remove(o); o.geometry.dispose(); }
  const moved = run.moved; run = null;
  FX.setT(FX.state.t); for (const p of moved) p.exDirty = false;
  if (saved.layers) { for (const k of Object.keys(saved.layers)) C.S.layer[k] = saved.layers[k]; C.S.iso = saved.iso; if (saved.xray) C.setXray(true); saved.layers = null; }
  C.applyLayers(); window.MSK?.UI?.renderLayers?.();
  if (!keepCard) { const el = $('#pick'); if (el?.dataset.exam) { el.style.display = 'none'; delete el.dataset.exam; } }
  if (!keepCard) $('#inset')?.classList.remove('exhide');
  $('#chip').innerHTML = '';
  document.querySelectorAll('[data-exp]').forEach(b => b.setAttribute('aria-pressed', false));
}
export const playing = () => !!run;
// hold the animation at one moment (used for checking frames)
export function hold(t) { if (run) run.fixed = t; }

function showCard(test, positive) {
  const el = $('#pick'); if (!el) return;
  el.dataset.exam = test.id;
  const opts = TESTS.map(t => `<option value="${t.id}"${t.id === test.id ? ' selected' : ''}>${esc(t.n)}</option>`).join('');
  el.innerHTML = `<button class="x" aria-label="Close">×</button><h3>${esc(test.n)}</h3><div class="k">Physical exam · showing a ${positive ? '<b style="color:#ff8f7a">positive</b>' : '<b style="color:#8fd6a0">normal</b>'} result</div>
    <p>${esc(positive ? test.pos : test.neg)}</p>
    <div class="row"><button data-exa="neg"${positive ? '' : ' aria-pressed="true"'}>Play normal</button><button data-exa="pos"${positive ? ' aria-pressed="true"' : ''}>Play positive</button><button data-exa="stop">Stop</button></div>
    <details style="margin-top:6px"><summary style="cursor:pointer;color:#9fd3e6">How to do it, normal vs positive, accuracy</summary>
    <p><span class="k">How:</span> ${esc(test.how)}</p><p><span class="k">Normal:</span> ${esc(test.neg)}</p><p><span class="k">Positive:</span> ${esc(test.pos)}</p><p><span class="k">Accuracy:</span> ${esc(test.acc)}</p></details>
    <select data-exs aria-label="Another exam test" style="width:100%;margin-top:8px;background:#1a232d;color:#e6ebf1;border:1px solid #2f3d4b;border-radius:8px;padding:6px">${opts}</select>`;
  el.style.display = 'block';
  el.querySelector('.x').onclick = () => { stop(); el.style.display = 'none'; $('#inset')?.classList.remove('exhide'); };
  el.querySelector('[data-exs]').onchange = e => play(e.target.value, positive, {side:run?.sides?.[0]});
  el.querySelectorAll('[data-exa]').forEach(b => b.onclick = () => { const a = b.dataset.exa; if (a === 'stop') stop(true); else play(test.id, a === 'pos', {loop:false, side:run?.sides?.[0]}); });
}

// ---------- panel ----------
export function mountPanel() {
  const body = document.querySelector('#tools .t-body'); if (!body || $('#exSel')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `<div class="t-lbl">Exam tests</div><select id="exSel" aria-label="Choose a physical exam test" style="width:100%;margin-bottom:6px;background:#1a232d;color:#e6ebf1;border:1px solid #2f3d4b;border-radius:8px;padding:5px">${TESTS.map(t => `<option value="${t.id}">${esc(t.n)}</option>`).join('')}</select>
    <div class="t-chips"><button data-exp="neg">Normal</button><button data-exp="pos">Positive</button><button data-exp="stop">Stop</button></div>`;
  body.appendChild(wrap);
  wrap.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => { const a = b.dataset.exp; if (a === 'stop') return stop(); play($('#exSel').value, a === 'pos'); b.setAttribute('aria-pressed', true); });
}
mountPanel();
{ const st = document.createElement('style'); st.textContent = '#inset.exhide{display:none!important}'; document.head.appendChild(st); }
// the test lives with its card: when the card is closed or replaced (another part picked, a scenario opened), stop and bring back the close-up
{ const pk = $('#pick'); if (pk) new MutationObserver(() => { if (pk.dataset.exam && pk.style.display !== 'none' && pk.querySelector('[data-exa]')) return; delete pk.dataset.exam; if (run) stop(true); $('#inset')?.classList.remove('exhide'); })
  .observe(pk, {attributes:true, attributeFilter:['style', 'data-exam'], childList:true}); }
