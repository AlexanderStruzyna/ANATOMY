// Insertion cutaway scenes, part 2: brain (EVD, ICP bolt, lumbar puncture, lumbar drain), nerves (interscalene and femoral
// blocks, epidural, spinal, blood patch), bones (skeletal traction pin, external fixator), endocrine (insulin pump set, CGM)
// and reproductive (IUD, labour epidural, cervical ripening balloon, Bakri balloon). Same format as cutlib.js (read its
// header). Extra state keys x1-x4 drive the extra meshes (bolts, pins, IUD arms, local anaesthetic spread).
// KW[sim] = [[regex, scene]]: a floating card in that sim whose heading matches gets a "🔍 Insertion cutaway" chip.
// Teaching summaries: always follow local protocols and the device maker's instructions.

const SKIN = {n:'Skin', k:'skin', h:0.4, t:'Epidermis over the dermis. Clean with 2% chlorhexidine in alcohol and let it dry: skin bacteria are the main source of line, drain and pin infections.'};
const fat = (h, t) => ({n:'Subcutaneous fat', k:'fat', h, t:t || 'Fat lobules divided by fibrous septa that carry small vessels.'});
const US = 'Real-time ultrasound shows the target, the needle tip and the structures to avoid.';
const nervB = (n, at, s, t, col = 0xf2dc8a) => ({n, col, at, s:[s[0], s[1], 1.6], t, lab:[at[0], at[1], 0]});
const artB = (n, at, r, t) => ({n, col:0xc0262c, at, s:[r, r, 2], t});
const veinB = (n, at, s, t) => ({n, col:0x3b5bbf, at, s:[s[0], s[1], 2], t});

// extra meshes: built once, shown and moved from the state values (R3.cur) every frame
function xm(root, T, geo, col, o = {}) {
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({color:col, roughness:o.rough ?? 0.45, metalness:o.metal ?? 0, transparent:o.op != null, opacity:o.op ?? 1, depthTest:false, depthWrite:false}));
  m.renderOrder = o.ro || 10; if (o.info) m.userData.info = o.info; root.add(m); return m;
}
const cyl = (T, a, b, r, seg = 14) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), g = new T.CylinderGeometry(r, r, A.distanceTo(B), seg); g.translate(0, A.distanceTo(B) / 2, 0); g.userData = {A, dir:B.clone().sub(A).normalize()}; return g; };
const place = (T, m) => { const {A, dir} = m.geometry.userData; m.position.copy(A); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); return m; };
const rod = (root, T, a, b, r, col, o) => place(T, xm(root, T, cyl(T, a, b, r), col, o));
const tubeX = (root, T, pts, r, col, o) => xm(root, T, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] ?? -0.35))), 48, r, 10, false), col, o);
const cur = (R3, k) => R3.cur?.[k] || 0;
// a soft cloud of injected drug (local anaesthetic, blood, insulin) that grows with state key k
function cloud(spec) {
  return (root, T, R3) => { const m = xm(root, T, new T.SphereGeometry(1, 32, 20), spec.col, {op:spec.op ?? 0.55, ro:spec.ro || 8, info:{n:spec.n, t:spec.t}});
    m.position.set(spec.at[0], spec.at[1], -0.3); R3.anim.push(() => { const v = cur(R3, spec.k); m.visible = v > 0.02; const f = spec.shrink ? Math.max(0.05, v - cur(R3, spec.shrink) * 0.85) : v; m.scale.set(spec.s[0] * f, spec.s[1] * f, 1.2); }); };
}
// little particles that drift from one set of points to another while state key k is on
function drift(spec) {
  return (root, T, R3) => { const ps = []; for (let i = 0; i < (spec.n || 30); i++) { const m = xm(root, T, new T.SphereGeometry(spec.r || 0.08, 8, 6), spec.col, {ro:11}); m.userData.u = Math.random(); m.userData.j = i; ps.push(m); }
    R3.anim.push(dt => { const on = cur(R3, spec.k) > 0.5; for (const m of ps) { m.visible = on; if (!on) continue; m.userData.u = (m.userData.u + dt * (spec.speed || 0.25)) % 1;
      const a = spec.from[m.userData.j % spec.from.length], b = spec.to[m.userData.j % spec.to.length], u = m.userData.u, w = Math.sin(u * 9 + m.userData.j) * (spec.wob ?? 0.25);
      m.position.set(a[0] + (b[0] - a[0]) * u + w, a[1] + (b[1] - a[1]) * u + w * 0.5, -0.3); } }); };
}

// =====================================================================================================================
// BRAIN: scalp, skull and meninges over the right frontal lobe (coronal cut, midline on the left)
const SCALP = [
  {n:'Scalp skin', k:'skin', h:0.6, t:'Thick, hair-bearing skin. Clip (do not razor-shave) the hair and prep with chlorhexidine.'},
  {n:'Dense connective tissue (scalp vessels)', k:'fat', h:0.45, t:'Scalp arteries and veins run here and are held open by fibrous tissue, so scalp wounds bleed briskly.'},
  {n:'Galea aponeurotica', k:'tendon', h:0.25, t:'Tough tendon sheet joining frontalis and occipitalis. Skin, connective tissue and galea move together as one layer.'},
  {n:'Loose areolar tissue (subgaleal space)', k:'fascia', h:0.3, t:'A loose layer that lets the scalp slide. Emissary veins cross it to the skull. Drains are tunneled under the scalp here.'},
  {n:'Pericranium', k:'fascia', h:0.18, t:'Periosteum of the skull.'},
  {n:'Outer table of the skull', k:'bone', h:0.45, t:'Dense outer layer of the skull.'},
  {n:'Diploe (spongy bone with diploic veins)', k:'cancel', h:0.6, t:'Spongy bone between the two tables, with marrow and valveless diploic veins. Bone wax stops bleeding from it.'},
  {n:'Inner table of the skull', k:'bone', h:0.35, t:'The drill gives way as it breaks through this layer. Stop there: the dura and brain are just below.'},
  {n:'Dura mater', k:'tendon', h:0.22, t:'Tough outer meninx. Its outer layer carries the meningeal vessels; the epidural space above it is only a potential space. Bleeding from it is coagulated before it is opened.'},
  {n:'Arachnoid and subarachnoid space (CSF)', k:'csf', h:0.45, t:'CSF bathes the brain here. Cortical arteries and bridging veins run in this space.'},
  {n:'Cerebral cortex (gray matter, middle frontal gyrus)', k:'grey', h:0.6, t:'Gray matter 2-4 mm thick. Going in on the non-dominant (usually right) side keeps away from the speech areas.'}];
const BRAIN_BLOBS = [{n:'Superior sagittal sinus', col:0x2a3f8f, at:[-7.4, -3.3, 0], s:[0.6, 0.5, 3], t:'Large venous sinus in the midline. Entry points about 2.5-3 cm from the midline keep well away from it.'},
  {n:'Falx cerebri', col:0xeef0ec, at:[-7.55, -5.6, 0], s:[0.1, 2.0, 3], lab:[-7.4, -5.0, 0], t:'Fold of dura between the hemispheres. A mass pushes the brain under it (subfalcine herniation).'}];
function evdScene() {
  return {n:'External ventricular drain (EVD)', sum:'Twist drill at Kocher point, catheter through the frontal lobe into the frontal horn, tunneled, drains CSF and reads ICP', w:16, d:7,
    layers:[...SCALP, {n:'White matter (corona radiata)', k:'white', h:1.9, t:'Myelinated fibers running to and from the cortex. The catheter passes straight through it; a small track bleed is common on CT.'},
      {n:'Septum pellucidum (midline)', k:'white', h:1.1, x0:-8, x1:-6.6, t:'Thin membrane between the two frontal horns. A catheter that crosses it ends up in the opposite ventricle.'},
      {n:'Frontal horn of the lateral ventricle (CSF)', k:'csf', h:1.1, x0:-6.6, x1:2.6, same:true, t:'The target. The tip should sit near the foramen of Monro, where CSF passes from the lateral to the third ventricle. Small, slit ventricles (diffuse swelling) are hard to hit.'},
      {n:'White matter (lateral to the ventricle)', k:'white', h:1.1, x0:2.6, x1:8, same:true, t:'A catheter aimed too far out ends up here instead of in the ventricle.'},
      {n:'Head of the caudate nucleus', k:'grey', h:0.8, t:'Forms the lateral wall and floor of the frontal horn. Going too deep risks the caudate, the internal capsule and the thalamus.'}],
    blobs:BRAIN_BLOBS,
    npath:[[0.3, 2.6], [0.3, -3.15]], needleR:0.14, hubMat:'probe', hubR:0.5, hubL:2.2,
    path:[[0.3, 2.4], [0.3, -7.0]], path2:[[0.3, -1.3], [2.5, -1.45], [6.4, -1.45], [7.8, 0.3], [8.6, 1.4]], catR:0.14, cat2R:0.14, catMat:'catR', catCore:0xcfeeff,
    flowCol:[0xbfe9ff, 0xbfe9ff], cam:{pos:[2, 1, 21], at:[0, -4.1, -1]},
    steps:[
      {t:'Kocher point', s:{}, hl:['Scalp skin'], x:'Usually the right (non-dominant) side: about 11 cm behind the nasion (1 cm in front of the coronal suture) and 3 cm from the midline (mid-pupillary line). Head up 30 degrees, hair clipped, chlorhexidine prep, full sterile drapes. Correct clotting first where possible.', phys:'The frontal horn is the largest and most predictable part of the ventricles, and the non-dominant frontal lobe has few functions that cause obvious deficits if crossed.'},
      {t:'Incision and twist drill through the skull', s:{needle:1}, hl:['Scalp skin', 'Dense connective tissue (scalp vessels)', 'Galea aponeurotica', 'Outer table of the skull', 'Diploe (spongy bone with diploic veins)', 'Inner table of the skull'], x:'A short incision down to bone, then a twist drill (or a burr hole) held perpendicular to the skull. The drill gives way as it breaks through the inner table: stop at once.', phys:'Scalp vessels are held open by the dense connective tissue, so the edges bleed until pressed or cauterized. Diploic bleeding is sealed with bone wax.'},
      {t:'Open the dura', s:{needle:1}, hl:['Dura mater', 'Arachnoid and subarachnoid space (CSF)'], x:'The dura is pierced with a needle or blade and its edge coagulated. Bleeding from the dura or a cortical vessel can track into the epidural or subdural space.'},
      {t:'Pass the catheter into the frontal horn', s:{needle:0, cath:1}, hl:['Cerebral cortex (gray matter, middle frontal gyrus)', 'White matter (corona radiata)', 'Frontal horn of the lateral ventricle (CSF)'], x:'The catheter, stiffened by a stylet, is passed perpendicular to the skull: aimed at the inner corner of the same eye (medial canthus) from the front and at the tragus of the ear from the side. A soft "give" marks the ventricle, usually 5-7 cm from the skull surface. No more than about three passes.', phys:'Small track bleeds are seen on CT after up to a third of insertions; bleeds that cause symptoms are about 1%. Each extra pass adds risk.'},
      {t:'Stylet out: CSF flows', s:{fill:1, flow:-1}, hl:['Frontal horn of the lateral ventricle (CSF)'], x:'Clear CSF dripping from the end confirms the ventricle. The opening pressure can be measured at this point. Bloody CSF is expected with intraventricular hemorrhage.', phys:'The choroid plexus makes about 20 mL of CSF an hour (about 500 mL a day); about 150 mL is in the system at any time. It is absorbed into the venous sinuses through the arachnoid granulations, so any block (blood, tumor, swelling) raises the pressure.'},
      {t:'Tunnel under the scalp and secure', s:{cath2:1, flow:0}, hl:['Loose areolar tissue (subgaleal space)'], x:'The catheter is tunneled several centimeters under the scalp and brought out away from the incision, then stitched and dressed.', phys:'Tunneling keeps skin bacteria away from the brain. Drain infection (ventriculitis) affects roughly 5-10% of EVDs; risk rises with time in place, CSF leaks and frequent sampling.'},
      {t:'Connected: level, zero, drain', s:{flow:-1}, hl:['Frontal horn of the lateral ventricle (CSF)'], x:'The zero point (transducer and drip chamber) is leveled at the tragus, which marks the foramen of Monro. The chamber is set a number of cmH2O above it (often 10-20); CSF drains only when ICP is higher. Clamp before moving the patient or the bed, then re-level and open.', phys:'The ICP waveform has three peaks: P1 (arterial pulse), P2 (reflects brain compliance) and P3 (dicrotic notch). When P2 rises above P1, the brain is running out of room to absorb more volume.'}],
    more:[['Numbers', '- Normal ICP 5-15 mmHg lying flat; treat above 22 mmHg in severe brain injury.\n- CPP = MAP minus ICP, usually aimed at 60-70 mmHg.\n- 1 mmHg = 1.36 cmH2O.'],
      ['Complications and checks', '- Track or intraventricular bleeding, infection (ventriculitis), wrong position, blockage by clot.\n- Over-drainage: subdural hematoma, upward herniation with a posterior fossa mass, rebleeding of an unsecured aneurysm.\n- Hourly: chamber level, output and color, waveform, neuro checks, pupils, dressing. Never flush the drain towards the patient unless the neurosurgeon does it.']]};
}
function boltScene() {
  return {n:'ICP bolt with brain oxygen probe', sum:'A bolt screwed into the skull holds a pressure probe and a brain tissue oxygen probe in the white matter', w:16, d:7,
    layers:[...SCALP, {n:'White matter (corona radiata)', k:'white', h:3.4, t:'The probes sit 1.5-2.5 cm below the brain surface, in the white matter.'}],
    blobs:BRAIN_BLOBS,
    npath:[[0.45, 2.6], [0.45, -3.15]], needleR:0.12, hubMat:'probe', hubR:0.45, hubL:2,
    path:[[0.2, 2.4], [0.2, -6.2]], path2:[[0.75, 2.4], [0.75, -6.5]], catR:0.07, cat2R:0.07, catMat:'catR', cat2Mat:'pig', cam:{pos:[2, 1, 21], at:[0, -3.8, -1]},
    extra:[(root, T, R3) => { const b = rod(root, T, [0.45, -3.18, -0.35], [0.45, 1.6, -0.35], 0.5, 0x8d99a6, {metal:0.8, op:0.55, ro:8, info:{n:'Skull bolt', t:'A hollow threaded bolt screwed into the drill hole. It holds the probes still and seals the hole. Multi-lumen bolts take pressure, oxygen, temperature and microdialysis probes together.'}});
      const rings = []; for (let i = 0; i < 6; i++) rings.push(xm(root, T, new T.TorusGeometry(0.52, 0.05, 6, 20), 0xc7d0d8, {ro:8}));
      R3.anim.push(() => { const v = cur(R3, 'x1'); b.visible = v > 0.02; b.scale.set(1, v, 1); rings.forEach((r, i) => { r.visible = v > 0.5; r.position.set(0.45, -3.0 + i * 0.38, -0.35); r.rotation.x = Math.PI / 2; }); }); }],
    steps:[
      {t:'Site and why a bolt', s:{}, hl:['Scalp skin'], x:'Usually the right frontal region near Kocher point, or the side with the most injury when brain oxygen matters most. Used when ICP is needed but the ventricles are small or there is no need to drain CSF (for example diffuse swelling after trauma).'},
      {t:'Twist drill hole', s:{needle:1}, hl:['Outer table of the skull', 'Diploe (spongy bone with diploic veins)', 'Inner table of the skull'], x:'A small stab incision, then a 2-3 mm twist drill through both tables of the skull.'},
      {t:'Screw in the bolt, pierce the dura', s:{needle:0, x1:1}, hl:['Dura mater'], x:'The bolt is screwed into the hole until firm; the dura is pierced through it with a sharp stylet.'},
      {t:'Pressure probe into the white matter', s:{cath:1}, hl:['White matter (corona radiata)'], x:'The probe (fiber-optic or strain-gauge) is zeroed to air BEFORE it goes in, because it cannot be re-zeroed once inside. It is passed 1.5-2 cm into the brain and locked in the bolt.', phys:'A parenchymal probe measures pressure in its own small area. It cannot drain CSF, and its zero drifts slowly over days.'},
      {t:'Brain oxygen probe (PbtO2)', s:{cath2:1}, hl:['White matter (corona radiata)'], x:'A second probe measures the oxygen tension of the tissue around its tip. It needs up to an hour to settle; a CT checks that it is not in a bleed or contusion.', phys:'Normal PbtO2 is about 20-35 mmHg; below 20 mmHg is treated (check CPP, oxygen, ventilation, hemoglobin, fever, seizures). Low brain oxygen with a normal ICP still predicts a worse outcome.'},
      {t:'In use', s:{fill:1}, hl:['White matter (corona radiata)'], x:'ICP and PbtO2 are shown continuously with MAP and CPP. Check the waveform, the numbers against the clinical picture, the bolt site and the dressing. Most bolts come out after 5-7 days.'}],
    more:[['Compared with an EVD', '- Bolt: easier and safer to place, lower infection and bleeding risk; cannot drain CSF; cannot re-zero.\n- EVD: measures and treats ICP; the gold standard; higher risk of infection and track bleeding.'],
      ['Other probes through the bolt', '- Microdialysis: lactate/pyruvate ratio above 25-40 suggests the brain is short of oxygen or fuel; low glucose too.\n- Temperature: brain is usually a little warmer than the core.']]};
}

// SPINE: lumbar spine in the midline sagittal plane (head end on the left), for LP, lumbar drain, spinal, epidural, blood patch
function spineScene(o = {}) {
  const epi = o.epi, needD = epi ? -4.85 : -5.9;
  return {n:o.n, sum:o.sum, w:16, d:7,
    layers:[SKIN, fat(o.fatH || 1.4, 'Thickness varies widely; in obesity a longer needle and ultrasound help to find the midline.'),
      {n:'Supraspinous ligament', k:'tendon', h:0.25, t:'Joins the tips of the spinous processes. Firm, gripping feel as the needle passes.'},
      {n:'Interspinous ligament', k:'tendon', h:2.2, t:'Between the spinous processes. The needle should feel held in the midline here; bone contact means redirect.'},
      {n:'Ligamentum flavum', k:'lig', h:0.4, t:'Thick, yellow, elastic ligament joining the laminae. Feels gritty and resistant, then gives way.'},
      {n:'Epidural space (fat and veins)', k:'fat', h:0.45, t:'Fat, valveless veins (Batson plexus) and the nerve roots in their sleeves. About 4-6 cm from the skin in most adults. Pressure here is near or below atmospheric.'},
      {n:'Dura mater', k:'tendon', h:0.12, t:'Tough membrane enclosing the CSF. A spinal needle "pops" through it; an epidural needle must stop before it.'},
      {n:'Arachnoid mater', k:'peri', h:0.06, t:'Thin layer pressed against the inside of the dura.'},
      {n:'Subarachnoid space (CSF)', k:'csf', h:1.5, t:'CSF with the cauda equina nerve roots floating in it. In adults the spinal cord ends (conus) at about L1-L2, so below L3 there are only roots, which drift away from a needle.'},
      {n:'Posterior longitudinal ligament', k:'tendon', h:0.15, t:'Runs down the back of the vertebral bodies.'},
      {n:'Vertebral body', k:'cancel', h:1.8, t:'Going too deep hits the vertebral body: pull back.'}],
    tubes:[{n:'Cauda equina nerve roots', pts:[[-8.5, -5.75, -0.1], [8.5, -5.85, -0.1]], r:0.09, th:0.03, wall:0xf2dc8a, outer:0xf0dc8a, lab:[-5, -6.15, 0], t:'Lumbar and sacral nerve roots running down to their exits. A root touched by the needle gives a brief shooting pain down the leg: stop and redirect.'},
      {n:'Cauda equina nerve roots ', pts:[[-8.5, -6.3, -0.2], [8.5, -6.35, -0.2]], r:0.09, th:0.03, wall:0xf2dc8a, outer:0xf0dc8a, t:'Lumbar and sacral nerve roots.'},
      {n:'Epidural veins', pts:[[-8.5, -4.75, -0.1], [8.5, -4.8, -0.1]], r:0.1, th:0.03, wall:0x3b5bbf, outer:0x4a6ad0, lab:[5.6, -4.55, 0], t:'Valveless venous plexus, larger at the front and sides of the canal and engorged in pregnancy. A catheter in a vein means blood in it or a positive test dose.'}],
    blobs:[{n:'Spinous process (level above)', col:0xeee4cf, tex:'bone', at:[-4.4, -2.75, 0], s:[2.4, 1.6, 3], t:'The needle passes in the gap below this process, angled slightly toward the head (cephalad).'},
      {n:'Spinous process (level below)', col:0xeee4cf, tex:'bone', at:[4.4, -2.75, 0], s:[2.4, 1.6, 3], t:'The process below the chosen gap.'}, ...(o.blobs || [])],
    npath:[[1.1, 2.8], [0.08, needD]], needleR:o.needleR || 0.06, hubR:0.3, hubL:1.6,
    path:o.path || [[1.1, 2.8], [0.08, needD]], catR:o.catR || 0.06, catMat:o.catMat || 'needle', catCore:o.core, flashCol:o.flashCol ?? 0xcfeeff,
    flowCol:o.flowCol || [0xbfe9ff, 0xbfe9ff], jwire:false, cam:{pos:[2, 1, 24], at:[0, -4.2, -1]}, extra:o.extra,
    steps:o.steps, more:o.more};
}
const POSN = 'Lying on the side curled up (knees to chest, chin down) or sitting bent forward: both open the gaps between the spinous processes. A line between the tops of the iliac crests (Tuffier line) crosses about L4 or the L4-L5 gap.';
const lp = spineScene({n:'Lumbar puncture', sum:'Spinal needle between the spinous processes, through the ligamentum flavum and dura into the CSF below the end of the cord',
  steps:[
    {t:'Position and level', s:{}, hl:['Spinous process (level above)', 'Spinous process (level below)'], x:POSN + ' Use L3-L4 or L4-L5, well below the end of the spinal cord. CT first if there are focal signs, papilledema, a new seizure, reduced consciousness or immune suppression.', phys:'With raised pressure from a mass, removing CSF from below can let the brain shift down (tonsillar herniation).'},
    {t:'Local anesthetic and the needle through the ligaments', s:{needle:0.55}, hl:['Skin', 'Subcutaneous fat', 'Supraspinous ligament', 'Interspinous ligament'], x:'Clean, drape, local anesthetic. A thin atraumatic (pencil-point) spinal needle with its stylet in goes in the midline, aimed slightly toward the umbilicus.'},
    {t:'Through the ligamentum flavum and the dura', s:{needle:1}, hl:['Ligamentum flavum', 'Epidural space (fat and veins)', 'Dura mater'], x:'Gritty resistance in the ligamentum flavum, then a "pop" as the needle crosses the dura into the CSF.'},
    {t:'Stylet out: CSF drips', s:{flash:1, cath:1, flow:-1}, hl:['Subarachnoid space (CSF)', 'Cauda equina nerve roots'], x:'Clear CSF drips from the hub. Measure the opening pressure with a manometer with the patient lying on the side, legs straightened and relaxed.', phys:'Normal opening pressure is about 10-20 cmH2O (up to 25 in adults). High: idiopathic intracranial hypertension, meningitis, venous sinus thrombosis, mass. Low: CSF leak.'},
    {t:'Collect the samples', s:{flow:-1}, hl:['Subarachnoid space (CSF)'], x:'Usually four tubes, numbered: cell count, glucose (with a blood glucose taken at the same time), protein, microscopy and culture, PCR, xanthochromia when SAH is suspected. Falling red cells from tube 1 to tube 4 suggest a traumatic tap.', phys:'Bacterial meningitis: many neutrophils, CSF to blood glucose ratio below about 0.4, high protein. Viral: lymphocytes, normal glucose. Xanthochromia (yellow from bilirubin) appears about 12 hours after a subarachnoid bleed.'},
    {t:'Stylet back in, needle out', s:{flash:0, cath:0, needle:0, flow:0}, hl:['Dura mater'], x:'Replace the stylet before withdrawing (fewer headaches). Bed rest afterwards does not prevent headache.', phys:'A post-dural puncture headache comes from CSF leaking through the dural hole: worse sitting, better lying, often with neck stiffness. Pencil-point needles cut the risk to a few percent.'}],
  more:[['When not to', '- Signs of raised pressure from a mass (CT first), coagulopathy or anticoagulation, platelets below about 40-50, infection at the site, suspected spinal epidural abscess.']]});
const lumbarDrain = spineScene({n:'Lumbar drain', sum:'Tuohy needle into the CSF, then a fine catheter threaded up the subarachnoid space to drain CSF', needleR:0.1,
  path:[[1.1, 2.8], [0.08, -5.9], [-1.8, -6.05], [-8.5, -6.1]], catR:0.07, catMat:'catR', core:0xcfeeff,
  steps:[
    {t:'Position and level', s:{}, hl:['Spinous process (level above)', 'Spinous process (level below)'], x:POSN + ' L3-L4 or L4-L5.'},
    {t:'Tuohy needle into the CSF', s:{needle:1, flash:1}, hl:['Ligamentum flavum', 'Dura mater', 'Subarachnoid space (CSF)'], x:'A large (14 G) Tuohy needle with its curved tip goes through the ligaments and dura; CSF flows back.'},
    {t:'Thread the catheter up the canal', s:{cath:1, flash:0}, hl:['Subarachnoid space (CSF)', 'Cauda equina nerve roots'], x:'The catheter is threaded about 5-10 cm toward the head, the needle withdrawn over it, and the catheter taped up the back to a drip chamber and bag.'},
    {t:'Draining', s:{needle:0, fill:1, flow:-1}, hl:['Subarachnoid space (CSF)'], x:'Drainage is by height (zero at the level of the catheter or the tragus, per protocol) or by volume (often 5-15 mL an hour). Clamp before moving the patient.', phys:'Uses: CSF leaks after skull base surgery or trauma, protecting the spinal cord during thoracoabdominal aortic repair (CSF pressure kept around 10 mmHg so cord perfusion pressure rises), a trial drainage in normal pressure hydrocephalus.'}],
  more:[['Dangers', '- Over-drainage: headache, subdural hematoma, and downward herniation if there is a mass or blocked CSF pathway above.\n- Infection (meningitis), catheter breakage, nerve root irritation.\n- New leg weakness after aortic surgery: check the drain is working and raise MAP at once.']]});
const LA_CSF = cloud({n:'Local anesthetic in the CSF', col:0x8fe6b0, op:0.6, at:[-1.2, -6.0], s:[5.5, 0.7], k:'x1', t:'Heavy (hyperbaric) bupivacaine is denser than CSF, so it settles down the slope of the spine.'});
const spinal = spineScene({n:'Spinal anesthesia', sum:'Fine pencil-point needle into the CSF and a small dose of heavy local anesthetic', extra:[LA_CSF],
  steps:[
    {t:'Position and level', s:{}, hl:['Spinous process (level above)'], x:POSN + ' Below L2 (usually L3-L4). IV access and monitoring first.'},
    {t:'Pencil-point needle into the CSF', s:{needle:1}, hl:['Interspinous ligament', 'Ligamentum flavum', 'Dura mater'], x:'Through an introducer, a fine (25-27 G) pencil-point needle crosses the dura.'},
    {t:'CSF at the hub', s:{flash:1, cath:1}, hl:['Subarachnoid space (CSF)'], x:'Free flow of clear CSF confirms the tip.'},
    {t:'Inject the local anesthetic', s:{flow:1, x1:1}, hl:['Subarachnoid space (CSF)', 'Cauda equina nerve roots'], x:'For example 2-3 mL of 0.5% heavy bupivacaine, with or without a small dose of opioid. Needle out; position the patient to guide the spread.', phys:'The drug acts on the bare nerve roots. Thin sympathetic fibers block first and highest (about 2 levels above the sensory level), motor fibers last and lowest. Blocking the sympathetic outflow (T1-L2) dilates vessels and drops the blood pressure; a block reaching T1-T4 also blocks the cardiac accelerator fibers (slow heart).'},
    {t:'Check the block', s:{flow:0}, hl:['Cauda equina nerve roots'], x:'Test the level with cold or light touch (T10 for hip and knee surgery, T4 for cesarean). Treat hypotension with vasopressors (phenylephrine, ephedrine, norepinephrine) and fluid. Watch for a high block: difficulty breathing or talking, arm weakness.'}],
  more:[['Complications', '- Hypotension, bradycardia, high or total spinal block, urinary retention, post-dural puncture headache.\n- Rare: spinal hematoma or abscess (new back pain, leg weakness or numbness lasting longer than expected: urgent MRI).']]});
const EPI_PATH = [[1.1, 2.8], [0.1, -4.75], [-1.6, -4.88], [-5.4, -4.92]];
const LA_EPI = cloud({n:'Local anesthetic in the epidural space', col:0x8fe6b0, op:0.75, at:[-2.4, -4.88], s:[6.2, 0.42], k:'x1', t:'Spreads up and down the epidural space and soaks into the nerve roots as they cross it in their dural sleeves.'});
function epidural(o = {}) {
  return spineScene({n:o.n || 'Epidural catheter', sum:o.sum || 'Tuohy needle to the epidural space by loss of resistance, catheter threaded 4-5 cm, local anesthetic infusion', epi:true, needleR:0.1, catR:0.06, catMat:'catR', core:0xdff6ff,
    path:EPI_PATH, flashCol:0xeef6fb, flowCol:[0x8fe6b0, 0x8fe6b0], extra:[o.cloud || LA_EPI], fatH:o.fatH,
    steps:o.steps || [
      {t:'Position and level', s:{}, hl:['Spinous process (level above)', 'Spinous process (level below)'], x:POSN + ' Lumbar (L2-L4) for the legs and lower abdomen; thoracic levels for chest and upper abdominal surgery. Check clotting, platelets and the timing of anticoagulants first.'},
      {t:'Tuohy needle into the ligaments', s:{needle:0.62}, hl:['Supraspinous ligament', 'Interspinous ligament', 'Ligamentum flavum'], x:'After local anesthetic, a 16-18 G Tuohy needle (curved, blunt tip) goes in until it is held firmly in the ligaments. A loss-of-resistance syringe (saline or air) is attached.'},
      {t:'Loss of resistance: in the epidural space', s:{needle:1}, hl:['Ligamentum flavum', 'Epidural space (fat and veins)'], x:'Steady pressure on the plunger while advancing: firm resistance in the ligamentum flavum, then a sudden loss as the tip enters the epidural space (about 4-6 cm deep in most adults). Stop: the dura is only millimeters away.', phys:'The epidural space has little resistance and close to atmospheric (often slightly negative) pressure, so saline runs in easily the moment the tip leaves the ligament.'},
      {t:'Thread the catheter 4-5 cm', s:{cath:1, needle:0}, hl:['Epidural space (fat and veins)'], x:'The catheter is threaded through the needle and left 4-5 cm inside the space, the needle withdrawn, and the catheter taped up the back. Aspirate: blood means a vein, clear fluid may be CSF.'},
      {t:'Test dose, then the infusion', s:{flow:1, x1:1}, hl:['Epidural space (fat and veins)', 'Dura mater'], x:'A small test dose rules out a catheter in a vein (fast heart rate, tinnitus, metallic taste) or in the CSF (rapid dense block). Then an infusion or programmed boluses of dilute local anesthetic, often with an opioid.', phys:'Volume decides how many levels are covered; concentration decides how dense the block is. Some drug crosses the dura into the CSF. Sympathetic block drops the blood pressure, especially in a dry patient.'},
      {t:'Checks while it runs', s:{}, hl:['Epidural space (fat and veins)'], x:'Blood pressure, sensory level (cold), motor block (Bromage score), sedation and breathing (opioids), the site, pressure areas. Leg weakness that is denser than expected or comes back after it wore off needs urgent review.'}],
    more:o.more || [['Complications', '- Hypotension, accidental dural puncture (severe headache), intravascular injection (local anesthetic toxicity: seizures, arrhythmia; treat with 20% lipid emulsion), high block, catheter migration.\n- Rare but serious: epidural hematoma or abscess (back pain, leg weakness, bladder or bowel change): urgent MRI and surgery within hours.'],
      ['Anticoagulants (typical rules)', '- Prophylactic LMWH: 12 hours before insertion or removal; treatment doses: 24 hours.\n- Wait at least 4 hours after removal before the next prophylactic dose. Follow local guidance for DOACs and antiplatelets.']]});
}
const epi = epidural();
const BLOOD_EPI = cloud({n:'Blood patch in the epidural space', col:0x9a1a22, op:0.8, at:[-0.8, -4.88], s:[4.8, 0.36], k:'x1', t:'The patient\'s own blood spreads over several levels, presses on the dura and clots over the hole.'});
const bloodPatch = epidural({n:'Epidural blood patch', sum:'The patient\'s own blood injected into the epidural space to seal a dural hole and stop a post-puncture headache', cloud:BLOOD_EPI,
  steps:[
    {t:'Why: post-dural puncture headache', s:{}, hl:['Dura mater'], x:'Headache that is worse sitting or standing and eases lying flat, after a spinal, LP or accidental dural puncture during an epidural, often with neck stiffness, nausea, hearing change. A blood patch is offered if it is severe or lasts beyond a day or two despite simple measures (fluids, analgesia, caffeine).', phys:'CSF leaks through the hole faster than it is made. Low CSF volume lets the brain sag and pulls on pain-sensitive structures, and the veins inside the skull widen to fill the space.'},
    {t:'Epidural needle at the same level or one below', s:{needle:1}, hl:['Ligamentum flavum', 'Epidural space (fat and veins)'], x:'Loss of resistance technique as for an epidural.'},
    {t:'Inject the patient\'s blood', s:{flow:1, x1:1}, hl:['Epidural space (fat and veins)', 'Dura mater'], x:'A second operator takes 15-20 mL of blood from an arm with full sterile technique; it is injected slowly until the patient feels back or leg pressure.', phys:'The blood raises epidural pressure at once (quick relief in many patients) and then clots over the dural hole to seal it. It works in about 70-90% after one patch.'},
    {t:'Afterwards', s:{needle:0, flow:0}, hl:['Epidural space (fat and veins)'], x:'Lie flat for 1-2 hours, avoid heavy lifting and straining for a few days. A headache that changes in character, with fever or focal signs, needs imaging (subdural hematoma, venous sinus thrombosis).'}],
  more:[['Notes', '- Avoid with fever or infection, or a coagulopathy.\n- Back ache for a few days is common.']]});

// ---------- nerve blocks ----------
function isbScene() {
  return {n:'Interscalene brachial plexus block', sum:'Ultrasound-guided needle between the scalene muscles; local anesthetic around the C5-C7 roots for shoulder surgery', w:16, d:7,
    layers:[{...SKIN, h:0.3}, fat(0.8, 'Fat of the side of the neck.'), {n:'Platysma', k:'muscle', h:0.25, t:'Thin muscle sheet in the superficial fascia.'},
      {n:'Sternocleidomastoid (lateral edge)', k:'muscle', h:1.0, x0:-8, x1:-2.2, t:'The roots lie deep and just lateral to its edge.'},
      {n:'Fat over the groove', k:'fat', h:1.0, x0:-2.2, x1:8, same:true, t:'Fat over the scalenes.'},
      {n:'Prevertebral fascia', k:'fascia', h:0.15, t:'Covers the scalenes and the plexus.'},
      {n:'Anterior scalene', k:'muscle', h:2.6, x0:-8, x1:-1.3, t:'Runs from the cervical transverse processes to the first rib. The phrenic nerve runs down on its front surface.'},
      {n:'Interscalene groove', k:'fat', h:2.6, x0:-1.3, x1:1.3, same:true, t:'The gap between the anterior and middle scalenes, where the brachial plexus roots run toward the arm.'},
      {n:'Middle scalene', k:'muscle', h:2.6, x0:1.3, x1:8, same:true, t:'The needle passes through it from the side (in-plane). The dorsal scapular and long thoracic nerves run inside it: pain or a twitch means redirect.'},
      {n:'Transverse process of C6 and vertebral body', k:'bone', h:1.3, t:'The C6 transverse process has a prominent anterior tubercle (carotid tubercle).'}],
    blobs:[nervB('C5 root', [0, -2.95], [0.42, 0.42], 'Upper of the three roots seen as dark round "traffic lights" on ultrasound. C5 and C6 form the upper trunk: shoulder and lateral arm.'),
      nervB('C6 root', [0.05, -3.9], [0.45, 0.45], 'Middle "traffic light".'), nervB('C7 root', [0.1, -4.85], [0.45, 0.45], 'Lower root at this level; C8 and T1 lie lower, which is why the hand is often spared (ulnar territory).'),
      nervB('Phrenic nerve', [-2.25, -2.6], [0.2, 0.2], 'C3-C5, on the front of anterior scalene, only a few millimeters from the injection. It is blocked in almost every interscalene block.'),
      veinB('Internal jugular vein', [-6.4, -2.7], [1.0, 0.75], 'Under SCM, lateral to the carotid. Compressible.'), artB('Common carotid artery', [-4.7, -3.6], 0.55, 'Pulsatile, round, medial.'),
      artB('Vertebral artery', [-2.4, -5.6], 0.3, 'Deep and medial; injection into it, even a tiny dose, causes immediate seizures.')],
    npath:[[8.3, 1.4], [0.75, -3.4]], path:[[8.3, 1.4], [0.75, -3.4]], probe:[-0.6, 0], needleR:0.06, hub:false, catR:0.06, catMat:'needle',
    extra:[cloud({n:'Local anesthetic around the roots', col:0x8fe6b0, op:0.5, at:[0.1, -3.85], s:[1.35, 1.95], k:'x1', t:'Spreads in the groove and outlines the roots ("doughnut sign" around each one).'})],
    cam:{pos:[2, 1, 23], at:[0, -3.4, -1]},
    steps:[
      {t:'Set-up', s:{probe:1}, hl:['Interscalene groove'], x:'Monitoring, IV access, oxygen, and lipid emulsion on hand. Patient sitting up with the head turned away. ' + US + ' The probe across the neck at the level of C6.'},
      {t:'Find the "traffic lights"', s:{probe:1}, hl:['C5 root', 'C6 root', 'C7 root', 'Anterior scalene', 'Middle scalene'], x:'The roots look like a vertical stack of dark circles between anterior and middle scalene. Color Doppler checks for vessels in the path.'},
      {t:'Needle in-plane from the side', s:{probe:1, needle:1}, hl:['Middle scalene', 'Interscalene groove'], x:'The whole needle is kept in the ultrasound beam, passing through middle scalene to the edge of the groove, next to (never into) the roots. Ask the patient to report any shooting pain.', phys:'Injecting inside a nerve sheath causes high injection pressure and pain and can damage the nerve: stop and move.'},
      {t:'Inject in small amounts', s:{probe:1, x1:1}, hl:['C5 root', 'C6 root'], x:'Aspirate, then 5-20 mL in 5 mL steps, watching the spread around the roots on the screen. Smaller volumes reduce phrenic block but do not prevent it.', phys:'Local anesthetic blocks sodium channels so nerves cannot fire: thin pain and sympathetic fibers first, then touch, then motor. Bupivacaine or ropivacaine last 8-16 hours.'},
      {t:'Effects and side effects', s:{probe:0, needle:0}, hl:['Phrenic nerve'], x:'Numb, weak shoulder and arm. Expected: diaphragm paralysis on that side (avoid in severe lung disease or a weak diaphragm on the other side), hoarseness (recurrent laryngeal), Horner syndrome (droopy eyelid, small pupil).'}],
    more:[['Local anesthetic toxicity (LAST)', '- Early: tingling lips, metallic taste, tinnitus, confusion; then seizures, arrhythmias, cardiac arrest.\n- Stop injecting, call for help, airway, treat seizures (benzodiazepine), 20% lipid emulsion 1.5 mL/kg then an infusion; long CPR if arrested.\n- Maximum doses (approximate): bupivacaine 2 mg/kg, ropivacaine 3 mg/kg, lidocaine 4.5 mg/kg (7 with epinephrine).']]};
}
function femScene() {
  return {n:'Femoral nerve block (and fascia iliaca)', sum:'Needle under the fascia iliaca lateral to the femoral artery; local anesthetic around the femoral nerve for hip fracture and knee', w:16, d:7,
    layers:[{...SKIN, h:0.3}, fat(1.2, 'Fat of the groin.'), {n:'Fascia lata', k:'fascia', h:0.15, t:'Deep fascia of the thigh. First "pop" for the needle.'},
      {n:'Femoral sheath and fat around the vessels', k:'fat', h:1.0, t:'The femoral artery and vein sit here, in their sheath, ABOVE the fascia iliaca. The nerve is not inside the sheath.'},
      {n:'Fascia iliaca', k:'fascia', h:0.15, t:'Covers iliacus and psoas. Second "pop". The femoral nerve lies UNDER it, so the drug must go under it too.'},
      {n:'Pectineus', k:'muscle', h:2.2, x0:-8, x1:-2.4, t:'Medial, under the vein.'}, {n:'Iliopsoas', k:'muscle', h:2.2, x0:-2.4, x1:8, same:true, t:'The nerve runs in the groove on its surface.'},
      {n:'Hip joint capsule and femoral head', k:'bone', h:1.2, t:'Deep to the muscle. The femoral nerve gives branches to the front of the hip joint.'}],
    blobs:[veinB('Femoral vein', [-4.2, -2.15], [0.8, 0.6], 'Most medial of the three; compressible.'), artB('Femoral artery', [-2.4, -2.15], 0.5, 'Pulsatile; the landmark. The nerve lies about 1-2 cm lateral to it.'),
      nervB('Femoral nerve', [0.2, -2.95], [0.85, 0.24], 'L2-L4. Flat and bright on ultrasound, under the fascia iliaca on iliopsoas. Supplies quadriceps, the front of the thigh, the femur and the front of the hip and knee.'),
      nervB('Lateral femoral cutaneous nerve (further lateral)', [6.4, -2.95], [0.25, 0.2], 'Reached by the larger-volume fascia iliaca block, along with the femoral nerve.')],
    npath:[[8.2, 1.2], [0.9, -3.0]], path:[[8.2, 1.2], [0.9, -3.0]], probe:[-0.8, 0], needleR:0.06, hub:false, catR:0.06, catMat:'needle',
    extra:[cloud({n:'Local anesthetic under the fascia iliaca', col:0x8fe6b0, op:0.5, at:[1.0, -3.0], s:[2.6, 0.38], k:'x1', t:'Lifts the fascia iliaca and wraps the nerve. In a fascia iliaca block a larger volume (30-40 mL) is placed further lateral and spreads to the lateral femoral cutaneous nerve as well.'})],
    cam:{pos:[2, 1, 22], at:[0, -2.8, -1]},
    steps:[
      {t:'Why', s:{probe:1}, hl:['Femoral nerve'], x:'Hip fracture: a femoral or fascia iliaca block in the emergency department reduces pain, opioid use and delirium. Also for femoral shaft fractures and knee surgery.'},
      {t:'Find the structures', s:{probe:1}, hl:['Femoral vein', 'Femoral artery', 'Femoral nerve', 'Fascia iliaca'], x:US + ' From medial to lateral: vein, artery, nerve (remember NAVY from lateral: Nerve, Artery, Vein, Y-fronts).'},
      {t:'Needle in-plane from lateral', s:{probe:1, needle:1}, hl:['Fascia lata', 'Fascia iliaca'], x:'Two "pops": fascia lata, then fascia iliaca. Tip lateral to the nerve, under the fascia iliaca, away from the artery.'},
      {t:'Inject', s:{probe:1, x1:1}, hl:['Femoral nerve', 'Iliopsoas'], x:'Aspirate, then 10-20 mL in small amounts, watching the fascia lift and the drug wrap around the nerve.'},
      {t:'Effects and cautions', s:{probe:0, needle:0}, hl:['Femoral nerve'], x:'Pain relief in 15-30 minutes, lasting many hours with long-acting drugs. Quadriceps weakness: fall risk, so no walking alone. Check the leg (compartment syndrome risk in shaft fractures should be discussed with the surgeon) and the dose limits for local anesthetic.'}],
    more:[['Local anesthetic toxicity (LAST)', '- Tingling lips, tinnitus, confusion, then seizures and arrhythmias. Stop, call for help, 20% lipid emulsion 1.5 mL/kg.\n- Older, frail patients with hip fractures have lower safe doses.']]};
}

// =====================================================================================================================
// BONES
function tractionScene() {
  return {n:'Skeletal traction pin (proximal tibia)', sum:'Steinmann pin drilled through the tibia from lateral to medial; a bow and hanging weight pull the femur out to length', w:16, d:7,
    layers:[{n:'Skin (lateral side of the leg)', k:'skin', h:0.3, t:'Lateral entry: start on the side of the nerve at risk (common peroneal nerve, which winds round the fibular neck) so the pin starts exactly where intended.'},
      fat(0.6, 'Thin fat over the lateral tibia.'), {n:'Tibialis anterior origin', k:'muscle', h:0.8, t:'Muscle attached to the lateral surface of the upper tibia.'},
      {n:'Periosteum (lateral)', k:'fascia', h:0.12, t:'Sensitive: anesthetize it on both the entry and exit sides.'},
      {n:'Lateral cortex', k:'bone', h:0.5, t:'Hard outer bone; drill by hand or at slow speed to avoid heat damage.'},
      {n:'Cancellous bone of the tibial metaphysis', k:'cancel', h:3.8, t:'Spongy bone with red marrow. The pin crosses it perpendicular to the long axis of the tibia.'},
      {n:'Medial cortex', k:'bone', h:0.5, t:'Second cortex: the pin must pass through it to grip both sides.'},
      {n:'Periosteum (medial)', k:'fascia', h:0.12, t:'Anesthetize before the pin comes out.'}, fat(0.4, 'Thin medial tissue.'), {n:'Skin (medial side)', k:'skin', h:0.3, t:'The skin is tented by the pin tip, then a small stab incision lets it out cleanly.'}],
    blobs:[nervB('Common peroneal nerve (behind the fibular neck)', [-6.3, -1.2], [0.3, 0.3], 'Winds round the neck of the fibula just below the knee. Damage gives foot drop. Entering on the lateral side controls where the pin starts.'),
      {n:'Tibial tuberosity (2 cm above)', col:0xeee4cf, tex:'bone', at:[-6.6, -2.2, 0], s:[0.9, 0.9, 2], t:'Landmark: the pin goes about 2 cm below and 2 cm behind the tuberosity, in the flat part of the upper tibia.'}],
    npath:[[0.5, 3.1], [0.5, -8.6]], needleR:0.14, hubMat:'probe', hubR:0.45, hubL:2.2,
    path:[[0.5, 2.2], [0.5, -9.1]], catR:0.14, catMat:'needle', cam:{pos:[4.5, 1, 29], at:[3.6, -3.6, -1]},
    extra:[(root, T, R3) => { const bow = tubeX(root, T, [[0.5, 2.2], [4.2, 2.6], [8.4, -0.6], [9.2, -3.45], [8.4, -6.3], [4.2, -9.5], [0.5, -9.1]], 0.13, 0xc7d0d8, {metal:0.8, info:{n:'Traction bow (stirrup)', t:'Clamps both ends of the pin and lets the bow swivel, so the pin does not turn in the bone.'}});
      const cord = rod(root, T, [9.2, -3.45, -0.35], [13.5, -3.45, -0.35], 0.05, 0xe8e2cf, {info:{n:'Cord over a pulley', t:'Runs over a pulley at the end of the bed to the weight.'}});
      const w = xm(root, T, new T.BoxGeometry(1.2, 1.8, 1.2), 0x5b6670, {metal:0.6, info:{n:'Weight', t:'Often about one-seventh of body weight for a femoral fracture, adjusted on X-ray. The weight must hang free, not rest on the floor or bed.'}});
      R3.anim.push(() => { const v = cur(R3, 'x1'); bow.visible = cord.visible = w.visible = v > 0.05; w.position.set(13.5, -4.4 - v * 0.6, -0.35); }); }],
    steps:[
      {t:'Why traction', s:{}, hl:['Cancellous bone of the tibial metaphysis'], x:'Femoral shaft (and some acetabular) fractures waiting for surgery: a steady pull restores length, eases muscle spasm and pain, and limits bleeding into the thigh. A proximal tibial pin pulls through the intact knee; a distal femoral pin is used when the knee ligaments may be injured.'},
      {t:'Landmarks and local anesthetic', s:{}, hl:['Tibial tuberosity (2 cm above)', 'Periosteum (lateral)', 'Periosteum (medial)'], x:'2 cm below and 2 cm behind the tibial tuberosity. Local anesthetic down to the periosteum on both sides; sterile prep.'},
      {t:'Drill the pin from lateral to medial', s:{needle:0.5}, hl:['Skin (lateral side of the leg)', 'Tibialis anterior origin', 'Lateral cortex'], x:'Stab incision down to bone, then a smooth or centrally threaded Steinmann pin, held perpendicular to the tibia and parallel to the knee joint, is drilled by hand or slow power.', phys:'High drill speed heats the bone above about 116.6 °F (47 °C) and kills it around the pin: ring sequestrum, loosening and infection follow.'},
      {t:'Through both cortices and out', s:{needle:1}, hl:['Cancellous bone of the tibial metaphysis', 'Medial cortex', 'Skin (medial side)'], x:'The pin crosses the cancellous bone and the far cortex and tents the medial skin, which is opened with a small stab so it is not under tension.'},
      {t:'Pin left in, bow and weight', s:{needle:0, cath:1, x1:1}, hl:['Cancellous bone of the tibial metaphysis'], x:'Cover the sharp ends, fit the bow, hang the weight. Check the X-ray for length, and the foot pulses, color, sensation and dorsiflexion (common peroneal nerve).', phys:'Bone holds a pin best across both cortices; the pull is shared by the bone, the knee ligaments and the soft tissues around the fracture.'},
      {t:'Daily care', s:{}, hl:['Skin (lateral side of the leg)', 'Skin (medial side)'], x:'Pin sites cleaned with chlorhexidine as per protocol; redness, pain or discharge suggests infection. Weight hanging free, rope on the pulley, heel and sacrum pressure areas, DVT prevention, breathing exercises.'}],
    more:[['Avoid', '- Proximal tibial pins in children (growth plate injury can cause a backward-bowing knee): use the distal femur.\n- Tibial pins when the knee ligaments may be torn.\n- Distal femoral pins go in from MEDIAL to lateral, to control the entry next to the femoral artery in the adductor canal.']]};
}
const EXF = [-6, -3.6, 3.6, 6];
function exfixScene() {
  return {n:'External fixator (tibial shaft)', sum:'Half-pins in both fragments of a broken tibia joined by clamps and bars outside the skin: damage control stability', w:16, d:7,
    layers:[{...SKIN, h:0.3, t:'Skin over the subcutaneous (anteromedial) face of the tibia: no muscle in the way, the usual safe corridor.'}, fat(0.4, 'Very little fat here.'),
      {n:'Periosteum', k:'fascia', h:0.12, t:'Bone lining that carries blood vessels and bone-forming cells; stripped and torn at the fracture.'},
      {n:'Near cortex', k:'bone', h:0.6, t:'Thick cortical bone of the shaft.'},
      {n:'Medullary canal (yellow marrow)', k:'fat', h:1.5, t:'In the adult shaft the marrow is mostly fat. A pin through the canal grips both cortices.'},
      {n:'Far cortex', k:'bone', h:0.6, t:'Half-pins must just pass through the far cortex (bicortical) to hold.'},
      {n:'Periosteum (far side)', k:'fascia', h:0.12, t:'Do not drive deeply past it: the posterior compartment vessels and tibial nerve lie behind.'},
      {n:'Posterior compartment muscles', k:'muscle', h:1.6, t:'Soleus, gastrocnemius and the deep flexors. Swelling in these tight compartments after a fracture can cause compartment syndrome.'}],
    blobs:[{n:'Fracture and hematoma', col:0x7a1820, op:0.85, at:[0, -2.0, 0], s:[0.55, 2.3, 3], t:'Broken bone ends with clot between them. The hematoma is the first step of healing: it brings in the cells and signals that form callus.'}],
    npath:[[EXF[0], 3.4], [EXF[0], -3.85]], needleR:0.1, hubMat:'probe', hubR:0.4, hubL:2,
    path:[[0, 3], [0, 2.9]], cam:{pos:[2, 1, 24], at:[0, -1.2, -1]},
    extra:[(root, T, R3) => { const pins = EXF.map(x => rod(root, T, [x, -3.85, -0.35], [x, 3.0, -0.35], 0.15, 0xd4dbe2, {metal:0.9, info:{n:'Half-pin (Schanz pin)', t:'Threaded at the tip, 4-6 mm, inserted through a drill sleeve into both cortices. Two per fragment, spread far apart.'}}));
      const clamps = EXF.map(x => xm(root, T, new T.BoxGeometry(0.9, 0.7, 0.9), 0x55606c, {metal:0.6, info:{n:'Pin-to-bar clamp', t:'Locks each pin to the bar once the fracture is pulled out to length and aligned.'}}));
      const bar = rod(root, T, [-7.4, 3.0, -0.35], [7.4, 3.0, -0.35], 0.22, 0x1d2228, {metal:0.3, info:{n:'Carbon fiber bar', t:'Light and see-through on X-ray. A bar closer to the skin, and a second bar, make the frame stiffer.'}});
      R3.anim.push(() => { const v = cur(R3, 'x1'), w = cur(R3, 'x2'); pins.forEach((p, i) => { const f = Math.min(1, Math.max(0, v * 4 - i)); p.visible = f > 0.02; p.scale.set(1, f, 1); p.position.set(EXF[i], 3.0 - 6.85 * f, -0.35); });
        clamps.forEach((c, i) => { c.visible = w > 0.05; c.position.set(EXF[i], 3.0, -0.35); }); bar.visible = w > 0.05; bar.scale.set(1, Math.max(0.02, w), 1); }); }],
    steps:[
      {t:'Why an external fixator', s:{}, hl:['Fracture and hematoma'], x:'Damage control: an open or badly contaminated fracture, severe swelling, or a patient too unwell for long surgery. It holds the leg out to length now; definitive fixation (usually a nail) follows when the soft tissues allow.'},
      {t:'Safe corridors', s:{}, hl:['Skin', 'Near cortex'], x:'Pins go into the subcutaneous anteromedial face of the tibia, away from the fracture hematoma, the zone of injury, and where future incisions will be. Two pins in each main fragment.'},
      {t:'Pre-drill through both cortices', s:{needle:1}, hl:['Near cortex', 'Medullary canal (yellow marrow)', 'Far cortex'], x:'Stab incision, blunt dissection to bone, a drill sleeve protects the soft tissues. Drilling (cooled with saline) goes through both cortices.', phys:'Heat above about 116.6 °F (47 °C) kills bone cells around the hole; that bone is reabsorbed and the pin loosens.'},
      {t:'Insert the half-pins', s:{needle:0, x1:1}, hl:['Near cortex', 'Far cortex'], x:'Each pin is screwed in until its tip just engages the far cortex. Pins are spread: one near the fracture and one far from it in each fragment.'},
      {t:'Clamps and bar: reduce and lock', s:{x2:1}, hl:['Fracture and hematoma'], x:'The fracture is pulled out to length and aligned (rotation checked against the other leg), then the clamps are tightened. X-ray confirms.', phys:'Stability lets the hematoma organize into soft callus (cartilage) and then hard callus (woven bone), later remodeled into lamellar bone over months.'},
      {t:'Afterwards', s:{}, hl:['Posterior compartment muscles'], x:'Neurovascular checks; pain out of proportion, pain on passive stretch or tense calf suggests compartment syndrome (fasciotomy). Pin site care, elevation, antibiotics for open fractures, DVT prevention.'}],
    more:[['Pin site infection', '- Redness, discharge, pain, loosening. Most are superficial and settle with care and oral antibiotics; a loose infected pin needs changing.'],
      ['Frame types', '- Uniplanar half-pin frames (this one) for damage control.\n- Ring (Ilizarov-type) frames with tensioned fine wires for complex, periarticular fractures and bone transport.']]};
}

// =====================================================================================================================
// ENDOCRINE: skin and subcutaneous fat of the abdomen, in millimetres
const SUBQ = [{n:'Epidermis and dermis (skin)', k:'derm', h:2.0, t:'About 2 mm thick. Insulin injected here (too shallow) is absorbed unpredictably and can sting.'},
  {n:'Subcutaneous fat', k:'fat', h:10, t:'The target for insulin and for glucose sensors. Fat lobules with fibrous septa carrying capillaries and lymphatics; fluid between the cells (interstitial fluid) exchanges with the blood.'},
  {n:'Muscle fascia', k:'fascia', h:0.5, t:'Deep fascia over the abdominal wall muscle.'},
  {n:'Abdominal muscle (rectus)', k:'muscle', h:3, t:'Injection into muscle (in lean people or children) speeds absorption and causes unexpected lows.'}];
const CAP = (n, y, t) => ({n, pts:[[-8.5, y, -0.1], [0, y + 0.3, -0.1], [8.5, y, -0.1]], r:0.32, th:0.08, wall:0xb7262c, outer:0xd04040, cells:0xc0202a, cellShape:'rbc', nCells:16, speed:0.04, lab:[-5.2, y + 0.6, 0], t});
const SUBQ_CAPS = [CAP('Capillaries and venules', -5.2, 'Small vessels in the fibrous septa of the fat. Insulin and glucose cross their walls; heat, exercise and massage increase blood flow and speed absorption.'),
  CAP('Capillaries and venules (deeper)', -9.2, 'Small vessels in the fat.')];
function pumpScene() {
  return {n:'Insulin pump infusion set', sum:'Inserter needle places a soft 6 mm cannula in the fat; rapid-acting insulin is pumped in as tiny basal pulses and meal boluses', w:16, d:7,
    layers:SUBQ, tubes:SUBQ_CAPS,
    npath:[[0.5, 5], [0.5, -6.6]], needleR:0.13, hub:false, path:[[0.5, 0.6], [0.5, -6.0]], catR:0.32, catMat:'cath', catCore:0xdff6ff, flowCol:[0x9fe0ff, 0x9fe0ff],
    cam:{pos:[2, 1, 32], at:[0, -6, -1]},
    extra:[(root, T, R3) => { const pad = xm(root, T, new T.BoxGeometry(9, 0.35, 2), 0xf4f1ea, {info:{n:'Adhesive patch', t:'Holds the set to the skin. Skin irritation or poor sticking (sweat, hair) can let the cannula slip out.'}});
      const hub = xm(root, T, new T.CylinderGeometry(1.4, 1.6, 1.4, 24), 0xe8eef2, {op:0.92, info:{n:'Infusion set hub', t:'Connects the tubing to the cannula; disconnects for showering (keep it short: no long-acting insulin is on board).'}});
      const tube = tubeX(root, T, [[1.6, 1.6], [4.5, 2.4], [8.5, 3.6]], 0.18, 0xdff2ff, {op:0.8, info:{n:'Tubing to the pump', t:'Carries rapid-acting insulin from the reservoir. Air bubbles, kinks and occlusion stop delivery.'}});
      R3.anim.push(() => { const v = cur(R3, 'x1'); pad.visible = hub.visible = tube.visible = v > 0.05; pad.position.set(0.5, 0.18, -0.35); hub.position.set(0.5, 0.9, -0.35); }); },
      cloud({n:'Insulin depot', col:0x8fd0ff, op:0.55, at:[0.5, -6.4], s:[1.6, 1.1], k:'x2', shrink:'x3', t:'Insulin forms a small depot at the cannula tip and is absorbed into the capillaries over the next few hours.'}),
      drift({k:'x3', col:0x8fd0ff, from:[[0.5, -6.4]], to:[[-3, -5.0], [3.5, -5.1], [-2, -9.0], [4, -9.1]], n:26, r:0.12, speed:0.3, wob:0.4})],
    steps:[
      {t:'Choose and rotate the site', s:{}, hl:['Subcutaneous fat'], x:'Abdomen (at least 5 cm from the umbilicus), thighs, buttocks or upper arms. Rotate sites and avoid lumpy areas. Change the set every 2-3 days (steel needles more often).', phys:'Repeated use of one spot causes lipohypertrophy (rubbery fatty lumps): insulin absorbs slowly and erratically there, giving unexplained highs and lows.'},
      {t:'The inserter fires', s:{needle:1, cath:1}, hl:['Epidermis and dermis (skin)', 'Subcutaneous fat'], x:'A spring inserter drives a fine introducer needle carrying a soft cannula through the skin into the fat: straight in (90 degrees, 6 or 9 mm) or angled (20-45 degrees, longer cannula) for thin people.'},
      {t:'Needle out, soft cannula stays', s:{needle:0, x1:1}, hl:['Subcutaneous fat'], x:'The needle is withdrawn; only the flexible cannula stays under the skin, held by the adhesive patch. The tubing is attached and the cannula primed (filled) with a small fixed amount set by the maker.'},
      {t:'Basal and bolus delivery', s:{flow:1, fill:1, x2:1}, hl:['Subcutaneous fat'], x:'Only rapid-acting insulin is used. Basal: tiny pulses every few minutes (programmed hourly rates). Bolus: a larger dose for meals and corrections, worked out from carbohydrate ratio and correction factor.', phys:'Insulin in the vial sits as hexamers (six molecules joined by zinc). It must break up into single molecules to pass into capillaries. Rapid-acting analogs (lispro, aspart, glulisine) break up faster: onset 10-20 minutes, peak 1-2 hours, lasting 3-5 hours.'},
      {t:'Absorption into the blood', s:{x3:1}, hl:['Capillaries and venules', 'Capillaries and venules (deeper)'], x:'Insulin passes into the capillaries and on to the liver, muscle and fat, where it moves glucose into cells and switches off fat breakdown and ketone production.', phys:'With a hybrid closed-loop system a CGM reading adjusts the basal rate every few minutes automatically.'},
      {t:'Danger: delivery stops', s:{flow:0, x2:0, x3:0}, hl:['Subcutaneous fat'], x:'There is no long-acting insulin in the body, so a kinked, blocked or dislodged cannula leads to rising glucose and ketones within hours, and DKA can follow. Unexplained high glucose: check ketones, give a correction dose by pen or syringe, change the set and site.', phys:'Without insulin, fat breaks down to free fatty acids, which the liver turns into ketones (beta-hydroxybutyrate, acetoacetate) faster than they can be used: metabolic acidosis.'}],
    more:[['In hospital', '- Continue the pump only if the patient is alert and able to manage it, with local policy; otherwise switch to basal-bolus or an IV insulin infusion BEFORE stopping the pump.\n- Remove the pump (not always the set) for MRI, CT, X-ray and diathermy as the maker advises.\n- Sick day rules: check ketones, keep insulin going, fluids, extra correction doses.']]};
}
function cgmScene() {
  return {n:'Continuous glucose monitor (CGM)', sum:'An applicator places a fine sensor filament about 5 mm into the fat; it reads interstitial glucose every few minutes', w:16, d:7,
    layers:SUBQ, tubes:SUBQ_CAPS,
    npath:[[0.5, 5], [0.5, -5.6]], needleR:0.12, hub:false, path:[[0.5, 0.5], [0.5, -5.0]], catR:0.14, catMat:'pig', cam:{pos:[2, 1, 32], at:[0, -6, -1]},
    extra:[(root, T, R3) => { const tx = xm(root, T, new T.CylinderGeometry(3.2, 3.4, 1.0, 32), 0x3a4652, {metal:0.3, info:{n:'Sensor and transmitter', t:'Sends a reading by Bluetooth to a phone, reader, insulin pump or watch every 1-5 minutes. Worn 10-15 days depending on the model.'}});
      const pad = xm(root, T, new T.BoxGeometry(8, 0.25, 2), 0xf4f1ea, {info:{n:'Adhesive', t:'Holds the sensor on. Over-tape or patches help in sweaty or active people.'}});
      R3.anim.push(() => { const v = cur(R3, 'x1'); tx.visible = pad.visible = v > 0.05; tx.position.set(0.5, 0.8, -0.35); pad.position.set(0.5, 0.13, -0.35); }); },
      drift({k:'x2', col:0xff7a1a, from:[[-4, -5.0], [4, -5.0], [-3, -9.0], [3.5, -9.0]], to:[[0.55, -3.2], [0.45, -4.2], [0.6, -2.6]], n:34, r:0.15, speed:0.18, wob:0.5}),
      cloud({n:'Interstitial fluid around the filament', col:0xfff2a8, op:0.22, at:[0.5, -3.8], s:[2.4, 2.4], k:'x2', t:'The sensor sits in the fluid between the fat cells, not in a blood vessel.'})],
    steps:[
      {t:'Site', s:{}, hl:['Subcutaneous fat'], x:'Back of the upper arm or abdomen, depending on the model. Clean, dry skin away from scars, tattoos and lumpy areas, and away from the waistband or where the patient lies.'},
      {t:'The applicator inserts the filament', s:{needle:1, cath:1}, hl:['Epidermis and dermis (skin)', 'Subcutaneous fat'], x:'A guide needle carries the thin flexible sensor filament about 5 mm under the skin.'},
      {t:'Needle retracts, filament stays', s:{needle:0, x1:1}, hl:['Subcutaneous fat'], x:'Only the filament remains in the fat, under the sensor and transmitter. A warm-up period follows (about 30-60 minutes for current models).'},
      {t:'Measuring interstitial glucose', s:{x2:1}, hl:['Subcutaneous fat', 'Capillaries and venules'], x:'Glucose diffuses from the capillaries into the fluid around the fat cells and reaches the filament.', phys:'An enzyme on the filament (glucose oxidase) oxidizes glucose, producing hydrogen peroxide; the resulting electric current is proportional to the glucose level and is converted to a reading.'},
      {t:'The lag', s:{x2:1}, hl:['Capillaries and venules'], x:'Interstitial glucose trails blood glucose by about 5-10 minutes, more when glucose is changing fast (after meals, exercise, insulin, treating a low). Check a finger-prick when symptoms do not match the reading, when treating a low, and when the reading changes quickly.', phys:'At steady state interstitial and blood glucose are almost equal; during a fast fall the sensor still reads higher than the blood.'},
      {t:'Trends, alerts and caveats', s:{}, hl:['Subcutaneous fat'], x:'Trend arrows and high/low alerts are the big benefit. Falsely low readings from lying on the sensor (compression lows). Possible interference: high-dose acetaminophen (some sensors read high), vitamin C, hydroxyurea. Less reliable in shock, poor perfusion, edema and severe dehydration. Remove before MRI and CT unless the maker allows.'}],
    more:[['Numbers', '- Time in range 70-180 mg/dL: aim above 70% for most adults.\n- Time below 70 mg/dL under 4%, below 54 mg/dL under 1%.\n- Glucose management indicator (GMI) estimates HbA1c from 14 days of data.']]};
}

// =====================================================================================================================
// REPRODUCTIVE: midline sagittal pelvis, head end to the right, front (anterior) up
const VAG = (to) => ({n:'Vagina', pts:[[-12, -1.2, 0], [-7, -0.95, 0], [to, -0.35, 0]], r:1.05, th:0.35, wall:0xe7a0a8, outer:0xc96a78, ro:3, lab:[-8, -0.1, 0], t:'Muscular canal about 8-10 cm long, angled up and back. The cervix projects into its upper end; the speculum opens it to see the cervix.'});
const PELVIS = [{n:'Bladder', col:0xe6c46a, op:0.7, at:[-1.6, 3.6, 0], s:[2.6, 1.6, 2.4], ro:1, tex:'detrusor', t:'In front of the uterus and upper vagina. Insertions are easier with an empty bladder.'},
  {n:'Rectum', col:0xb07060, at:[-1.4, -3.3, 0], s:[4.8, 1.0, 2], ro:1, t:'Behind the vagina and cervix. A retroverted uterus tilts back toward it.'},
  {n:'Pubic symphysis', col:0xeee4cf, tex:'bone', at:[-6.8, 3.3, 0], s:[0.9, 1.6, 2], ro:1, t:'Front of the pelvis.'}];
function iudScene() {
  // coronal cut through the uterus (laid on its side: fundus to the right), so the triangular cavity and the T-shaped IUD both lie in the cut
  const F = 5.5, cav = (T, sc, col, ro, info) => { const sh = new T.Shape(); sh.moveTo(1.2 - (sc - 1) * 2, 0); sh.lineTo(F + (sc - 1) * 0.9, 1.75 * sc); sh.quadraticCurveTo(F + 0.35 + (sc - 1), 0, F + (sc - 1) * 0.9, -1.75 * sc); sh.closePath();
    const m = new T.Mesh(new T.ShapeGeometry(sh, 24), new T.MeshStandardMaterial({color:col, roughness:0.6, depthTest:false, side:T.DoubleSide})); m.position.z = 0.004; m.renderOrder = ro; m.userData.info = info; return m; };
  return {n:'Intrauterine device (IUD) insertion', sum:'Tenaculum, sound, inserter through the cervical canal, arms released at the fundus, strings cut', w:20, d:6, flatAll:true, devTop:true,
    tubes:[{...VAG(-1.4), pts:[[-10, 0, 0], [-6, 0, 0], [-1.4, 0, 0]], lab:[-7, 1.3, 0], t:'Muscular canal about 8-10 cm long. The cervix projects into its upper end; the speculum opens it to show the cervix.'},
      {n:'Cervical canal (external to internal os)', pts:[[-1.7, 0, 0], [0, 0, 0], [1.3, 0, 0]], r:0.22, th:0.9, wall:0xf0b8c0, outer:0xd89aa0, ro:5, lab:[-0.6, -1.5, 0], t:'About 3 cm long, from the external os (seen in the vagina) to the internal os at the cavity. The internal os is the tightest point; mucus in the canal is a barrier to infection.'},
      {n:'Fallopian tube', pts:[[5.7, 1.8, 0], [7.3, 2.9, 0], [7.6, 4.2, 0], [6.6, 4.9, 0]], r:0.18, th:0.18, wall:0xe7a0a8, outer:0xd88a90, ro:1, lab:[7.9, 3.4, 0], t:'Leaves the uterus at the upper corner (cornu). A perforating or misplaced IUD can rarely end up near it.'},
      {n:'Fallopian tube ', pts:[[5.7, -1.8, 0], [7.3, -2.9, 0], [7.6, -4.2, 0], [6.6, -4.9, 0]], r:0.18, th:0.18, wall:0xe7a0a8, outer:0xd88a90, ro:1, t:'Uterine tube.'}],
    blobs:[{n:'Myometrium (uterine wall)', col:0xc7787c, tex:'myo', at:[3.7, 0], s:[3.5, 2.75, 2.2], ro:2, lab:[3.2, 2.35, 0], t:'Thick smooth muscle wall, here cut from side to side (coronal). Perforation risk is highest in the soft postpartum and breastfeeding uterus.'},
      {n:'Ovary', col:0xf0d6c0, at:[5.0, 4.1], s:[1.1, 0.65, 0.8], ro:1, t:'Not affected by a copper IUD; the levonorgestrel IUD usually lets ovulation continue.'},
      {n:'Ovary ', col:0xf0d6c0, at:[5.0, -4.1], s:[1.1, 0.65, 0.8], ro:1, lab:false, t:'Ovary.'}],
    path:[[-10, 0], [-6, 0], [-1.7, 0], [1.3, 0], [F - 0.1, 0]], wireR:0.09, jwire:false, wireTail:false, catR:0.2, catMat:'catR',
    cam:{pos:[2, 0.5, 23], at:[0.6, 0, -1]},
    extra:[(root, T, R3) => { root.add(cav(T, 1.22, 0xe0848f, 3, {n:'Endometrium', t:'Lining of the cavity. Levonorgestrel thins it (lighter periods); copper makes it hostile to sperm.'}));
      root.add(cav(T, 1, 0xf7d9dc, 3.5, {n:'Uterine cavity', t:'Triangular in this (coronal) view, flat front to back. About 6-9 cm from the external os to the fundus. The IUD arms open across its top.'}));
      R3.labels.push(['Uterine cavity', new T.Vector3(3.2, 0.35, 0), null]);
      const ten = new T.Group(); [0.18, -0.18].forEach(o => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-1.55, 1.05 + o], [-3.5, 1.45 + o], [-10, 2.2 + o * 2]].map(p => new T.Vector3(p[0], p[1], -0.1))), 24, 0.08, 8), new T.MeshStandardMaterial({color:0xc7d0d8, metalness:0.85, roughness:0.3, depthTest:false}));
        m.renderOrder = 10; m.userData.info = {n:'Tenaculum', t:'Grasps the lip of the cervix; gentle pull straightens the angle between the cervix and the uterus so the sound and inserter follow the canal.'}; ten.add(m); }); root.add(ten);
      const mat = new T.MeshStandardMaterial({color:0xf6f6f0, roughness:0.4, depthTest:false}), info = {n:'IUD (T-shaped frame)', t:'A plastic T about 3 cm long. Hormonal (levonorgestrel reservoir on the stem) or wrapped in copper wire.'};
      const stem = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 3.0, 10), mat), arms = [1, -1].map(() => new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.55, 10), mat));
      [stem, ...arms].forEach(m => { m.renderOrder = 11; m.userData.info = info; root.add(m); });
      const str = tubeX(root, T, [[F - 3.05, 0.06], [1.3, 0.06], [-1.7, 0.06], [-4.6, 0.25]], 0.035, 0x2a3a6a, {ro:11, info:{n:'Strings (threads)', t:'Cut about 3 cm beyond the external os. Missing strings need an ultrasound to find the IUD.'}});
      R3.anim.push(() => { const show = cur(R3, 'x1'), open = cur(R3, 'x2'), push = cur(R3, 'x3'); ten.visible = cur(R3, 'x4') > 0.5;
        const tip = F - 0.1 - 0.6 * (1 - push);
        stem.visible = show > 0.5; stem.position.set(tip - 1.5, 0, -0.1); stem.rotation.z = Math.PI / 2;
        arms.forEach((a, i) => { const s = i ? -1 : 1; a.visible = show > 0.5; let dx = -(1 - open), dy = s * (open + 0.07); const L = Math.hypot(dx, dy); dx /= L; dy /= L;
          a.position.set(tip + dx * 0.78, dy * 0.78, -0.1); a.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; });
        str.visible = cur(R3, 'x4') < 0.5 && show > 0.5 && push > 0.9; }); }],
    steps:[
      {t:'Before starting', s:{}, hl:['Myometrium (uterine wall)', 'Uterine cavity'], x:'Reasonably sure she is not pregnant, STI testing if at risk (insertion can go ahead while results are awaited in most cases), consent and pain relief options. A bimanual examination shows the size and the angle of the uterus (anteverted or retroverted).'},
      {t:'Speculum and tenaculum', s:{x4:1}, hl:['Vagina', 'Cervical canal (external to internal os)'], x:'Speculum, clean the cervix, then a tenaculum on the front lip of the cervix. Gentle traction straightens the canal.', phys:'Instruments in the cervix can trigger a vasovagal reaction (slow pulse, faintness) through stretch of the cervix: stop, lie flat, legs up; atropine rarely.'},
      {t:'Sound the uterus', s:{x4:1, wire:1}, hl:['Cervical canal (external to internal os)', 'Uterine cavity'], x:'A blunt uterine sound follows the canal through the internal os to the fundus, gently, measuring the depth (usually 6-9 cm). Unexpected depth or loss of resistance suggests perforation: stop.'},
      {t:'Inserter tube through the canal', s:{wire:0, cath:0.92, x1:1}, hl:['Cervical canal (external to internal os)'], x:'The IUD, loaded with its arms folded inside the inserter tube, is passed to about 1.5-2 cm below the fundus, with the flange set to the sounded depth.'},
      {t:'Release the arms', s:{x2:1}, hl:['Uterine cavity'], x:'The slider is pulled back so the arms spring open in the upper cavity.'},
      {t:'Up to the fundus, then release', s:{cath:1, x3:1}, hl:['Uterine cavity', 'Myometrium (uterine wall)'], x:'The inserter is pushed gently up so the arms sit high in the fundus, then the IUD is released and the inserter withdrawn.', phys:'High fundal placement lowers the risk of expulsion and of pregnancy. Copper ions cause a sterile inflammatory reaction that is toxic to sperm; levonorgestrel thickens cervical mucus and thins the endometrium.'},
      {t:'Cut the strings', s:{cath:0, x4:0}, hl:['Vagina'], x:'Strings cut about 3 cm from the os; tenaculum off and pressure for any bleeding. Teach thread checks and when to come back (pain, fever, abnormal discharge, missed period, strings missing or longer).'}],
    more:[['Types', '- Levonorgestrel 52 mg: contraception up to 8 years, lighter periods; also endometrial protection and heavy bleeding treatment.\n- Copper (T380A): up to 10-12 years, heavier periods; also the most effective emergency contraception within 5 days.'],
      ['Complications', '- Perforation about 1-2 per 1000 (higher postpartum and breastfeeding).\n- Expulsion 2-10%, highest in the first year.\n- Infection risk is slightly raised only in the first 3 weeks.\n- If pregnancy occurs with an IUD in place, exclude ectopic pregnancy.']]};
}
// term pregnancy: long closed cervix, membranes and fetal head above
function termUterus(o = {}) {
  return {tubes:[VAG(-2.4), {n:'Cervical canal (still long and closed)', pts:[[-2.7, -0.25, 0], [-0.9, 0.1, 0], [0.8, 0.45, 0]], r:o.canalR || 0.13, th:1.0, wall:0xf0b8c0, outer:0xd89aa0, ro:4, lab:[-1, -1.6, 0], t:'Before labor the cervix is long (about 3 cm), firm and closed. Ripening softens, shortens and opens it.'}],
    blobs:[...PELVIS.map(b => b.n === 'Bladder' ? {...b, at:[-1.2, 4.2, 0], s:[2.2, 1.3, 2]} : b),
      {n:'Uterine wall (lower segment)', col:0xc7787c, tex:'myo', at:[11, 1.8], s:[10.4, 7, 6], hollow:0.12, ro:2, lab:[3.8, 6.2, 0], t:'At term the lower segment thins out and the cervix is taken up into it as labor approaches.'},
      {n:'Amniotic fluid and membranes', col:0x9fd3ec, op:0.45, at:[11.4, 1.9], s:[9.2, 6.1, 5.2], ro:3, lab:[9, 5, 0], t:'The membranes (amnion and chorion) line the cavity. A ripening balloon lies between the membranes and the lower uterine wall, outside the sac (extra-amniotic).'},
      ...(o.head === false ? [] : [{n:'Fetal head', col:0xe3b19b, at:[6.4, 1.0], s:[2.8, 2.5, 2.4], ro:4, op:0.97, t:'Engaged in the pelvis, pressing on the lower segment.'}])]};
}
function cervBalloon() {
  return {n:'Cervical ripening balloon (induction of labor)', sum:'Catheter through the closed cervix; balloon inflated above the internal os (and a second one in the vagina) to open the cervix', w:24, d:6, flatAll:true, devTop:true,
    ...termUterus(),
    path:[[-12, -1.0], [-6, -0.7], [-2.7, -0.25], [-0.9, 0.1], [0.8, 0.45], [2.7, 0.75]], catR:0.17, catMat:'catR', catCore:0xdff6ff,
    balAt:[2.6, 0.75], balR:1.9, balS:[1, 0.85, 1], balN:'Uterine balloon (above the internal os)', balT:'Filled with 30-80 mL of saline. It presses on the internal os and the lower segment.',
    bal2At:[-3.7, -0.4], bal2R:1.2, bal2S:[0.8, 1, 1], bal2N:'Vaginal balloon (double-balloon type)', bal2T:'Sits against the external os, so the cervix is squeezed between the two balloons.',
    cam:{pos:[1, 0.5, 34], at:[-1, 0.6, -1]},
    steps:[
      {t:'Why mechanical ripening', s:{}, hl:['Cervical canal (still long and closed)'], x:'Induction of labor with an unripe cervix (low Bishop score). A balloon causes less uterine overstimulation than prostaglandins, so it suits outpatient use and women with a previous cesarean. Avoid with placenta praevia or low-lying placenta, ruptured membranes (most units), active genital herpes.'},
      {t:'Pass the catheter through the cervix', s:{cath:1}, hl:['Vagina', 'Cervical canal (still long and closed)'], x:'Speculum (or by touch), clean, then a Foley catheter (16-18 Fr) or a double-balloon catheter is passed through the canal until the tip is past the internal os. CTG before and after.'},
      {t:'Inflate the uterine balloon', s:{bal:1}, hl:['Uterine wall (lower segment)', 'Amniotic fluid and membranes'], x:'30-80 mL of saline (never air) above the internal os, outside the membranes.', phys:'The pressure stretches the cervix and separates the membranes from the lower segment, which releases local prostaglandins. Collagen in the cervix breaks down and takes up water, so it softens and opens.'},
      {t:'Second balloon in the vagina (double-balloon type)', s:{bal2:1}, hl:['Vagina'], x:'With a double-balloon catheter a second balloon is filled against the external os.'},
      {t:'Gentle traction and wait', s:{}, hl:['Cervical canal (still long and closed)'], x:'The catheter is taped to the inner thigh under light tension. It usually falls out when the cervix is about 3-4 cm open, or is removed after about 12 hours. Then the membranes are broken (amniotomy) and oxytocin started if needed.'}],
    more:[['Watch for', '- Ruptured membranes, bleeding, fever, strong regular contractions, reduced fetal movements, abnormal CTG: review and remove the balloon if needed.\n- Infection risk is low; no antibiotics are needed routinely.']]};
}
function bakriScene() {
  const C = [5.2, 1.4];
  return {n:'Uterine balloon tamponade (Bakri) for postpartum hemorrhage', sum:'Balloon through the cervix into the atonic uterus, filled with saline to press on the bleeding wall', w:22, d:6, flatAll:true, devTop:true,
    tubes:[VAG(-1.6), {n:'Cervical canal (open after birth)', pts:[[-1.9, -0.25, 0], [0.4, 0.3, 0], [1.6, 0.5, 0]], r:0.6, th:0.6, wall:0xf0b8c0, outer:0xd89aa0, ro:4, lab:[-0.6, -1.6, 0], t:'Soft and open just after birth.'}],
    blobs:[...PELVIS, {n:'Uterine wall (soft, poorly contracted)', col:0xc7787c, tex:'myo', at:C, s:[5.6, 3.9, 3.6], rot:0.15, hollow:0.24, ro:2, lab:[7, 4.6, 0], t:'Atony (failure of the muscle to contract) causes about 70% of postpartum hemorrhage. The muscle fibers normally clamp the spiral arteries of the placental bed like "living ligatures".'},
      {n:'Blood in the cavity', col:0x7a1018, op:0.75, at:C, s:[4.2, 2.8, 2.6], rot:0.15, ro:3, lab:[4.2, 0.4, 0], t:'Bleeding from the placental bed.'}],
    path:[[-12, -1.0], [-6, -0.75], [-1.9, -0.25], [0.4, 0.3], [1.6, 0.5], [8.6, 1.9]], catR:0.2, catMat:'catR', catCore:0x9a1a22, flowCol:[0x9a1a22, 0x9a1a22],
    balAt:[5.4, 1.45], balR:2.6, balS:[1.45, 1, 1], balN:'Tamponade balloon', balT:'Silicone balloon filled with 250-500 mL of warm saline. It presses on the wall of the cavity from the inside.',
    cam:{pos:[1, 0.5, 32], at:[0, 0.8, -1]},
    steps:[
      {t:'When', s:{}, hl:['Uterine wall (soft, poorly contracted)', 'Blood in the cavity'], x:'Ongoing bleeding from atony despite uterine massage, oxytocin, methylergonovine (not with high blood pressure), carboprost (not with asthma), misoprostol and tranexamic acid (within 3 hours). Retained placenta and tears should be excluded. Call for help, blood products, major hemorrhage protocol.'},
      {t:'Balloon through the cervix to the fundus', s:{cath:1}, hl:['Cervical canal (open after birth)'], x:'Bladder catheter in. The balloon is passed through the cervix (by hand or with forceps) until it is fully inside the cavity.'},
      {t:'Fill the balloon', s:{bal:1}, hl:['Blood in the cavity', 'Uterine wall (soft, poorly contracted)'], x:'250-500 mL of warm saline (maximum per the maker); a vaginal pack keeps it in place.', phys:'Pressure inside the cavity higher than the pressure in the bleeding vessels stops the bleeding (tamponade). It works in about 8 out of 10 cases of atony.'},
      {t:'Tamponade test: watch the drain', s:{fill:1, flow:-1}, hl:['Blood in the cavity'], x:'The central drain shows any ongoing bleeding from the cavity. Little or no blood means success; continued bleeding means surgery (compression sutures such as B-Lynch, artery ligation, hysterectomy) or interventional radiology (embolization).'},
      {t:'Afterwards', s:{flow:0}, hl:['Uterine wall (soft, poorly contracted)'], x:'Oxytocin infusion, antibiotics, close observation (pulse, BP, fundal height, drain output). The balloon is deflated in steps and removed after about 12-24 hours.'}],
    more:[['The 4 Ts of postpartum hemorrhage', '- Tone (atony, the commonest).\n- Trauma (tears, rupture, hematoma).\n- Tissue (retained placenta or clots).\n- Thrombin (coagulopathy).']]};
}
const labourEpi = epidural({n:'Labor epidural', fatH:1.8, sum:'Epidural catheter at L2-L4 with low-dose local anesthetic and opioid for labor pain', steps:[
  {t:'Before starting', s:{}, hl:['Spinous process (level above)', 'Spinous process (level below)'], x:'Requested by the woman, IV access, platelets and clotting when indicated (for example pre-eclampsia), anticoagulant timing checked. Sitting bent forward between contractions.'},
  {t:'Tuohy needle: loss of resistance', s:{needle:1}, hl:['Ligamentum flavum', 'Epidural space (fat and veins)'], x:'L2-L3 or L3-L4. Loss of resistance usually at 4-6 cm, deeper with a higher BMI. She keeps still during contractions.', phys:'Epidural veins are swollen in pregnancy (the gravid uterus presses on the vena cava and blood diverts through them), so catheters enter veins more often.'},
  {t:'Thread the catheter', s:{cath:1, needle:0}, hl:['Epidural space (fat and veins)', 'Epidural veins'], x:'4-5 cm into the space, aspirate, secure, test dose.'},
  {t:'Low-dose mixture', s:{flow:1, x1:1}, hl:['Epidural space (fat and veins)'], x:'Dilute bupivacaine (or levobupivacaine/ropivacaine) with fentanyl, as programmed intermittent boluses with patient top-ups.', phys:'Labor pain: first stage T10-L1 (uterus and cervix, visceral), second stage S2-S4 (pudendal, vagina and perineum). Low doses block pain fibers but spare most motor fibers, so she can still push.'},
  {t:'Monitoring', s:{}, hl:['Epidural space (fat and veins)'], x:'Blood pressure every 5 minutes after each bolus (left lateral tilt), CTG, block height and motor block, bladder (catheter if needed), temperature (epidural-related fever). Can be topped up for a cesarean.'}],
  more:[['Complications', '- Hypotension (and fetal heart rate drop), inadequate or one-sided block, accidental dural puncture (about 1 in 100; headache), itching from opioids, fever.\n- Rare: high block, local anesthetic toxicity, epidural hematoma or abscess (new back pain, weakness).'],
    ['Platelets and anticoagulants (typical)', '- Platelets above about 75-80 with no other bleeding problem is usually accepted.\n- Prophylactic LMWH: 12 hours; treatment dose: 24 hours before.']]});

export const CUT2 = {evd:evdScene(), bolt:boltScene(), lp, lumbardrain:lumbarDrain, spinal, epidural:epi, bloodpatch:bloodPatch, isb:isbScene(), femblock:femScene(),
  traction:tractionScene(), exfix:exfixScene(), pump:pumpScene(), cgm:cgmScene(), iud:iudScene(), labourepi:labourEpi, cervballoon:cervBalloon(), bakri:bakriScene()};

export const MAP2 = {
  'brain-sim':{evd:'evd', icp:'bolt', pbto2:'bolt', md:'bolt', ld:'lumbardrain', lp:'lp'},
  'nervous-system':{isb:'isb', femblock:'femblock', epidural:'epidural', esi:'epidural', spinal:'spinal', lp:'lp', bloodpatch:'bloodpatch'},
  musculoskeletal:{traction:'traction', exfix:'exfix'},
  endocrine:{pump:'pump', cgm:'cgm'},
  whole:{ij:'ij', ijdial:'ijdial', sc:'sc', fem:'fem', femdial:'femdial', art:'art', artfem:'artfem', sheath:'sheath', impella:'impella', iabp:'iabp', picc:'picc', io:'io', chest:'chest', chestfluid:'chestfluid', needle:'needle', pericard:'pericard', para:'para', pacer:'pacer', ijpace:'ijpace', ett:'ett', trach:'trach', ng:'ng', nglung:'nglung', minnesota:'minnesota', liverabs:'liverabs', chcy:'chcy', pancdrain:'pancdrain', evd:'evd', bolt:'bolt', lp:'lp', epidural:'epidural', femblock:'femblock', traction:'traction', exfix:'exfix', pump:'pump', cgm:'cgm'},   // opened by whole/scenes.js from the step text
  reproductive:{iud:'iud', epidural:'labourepi', cervballoon:'cervballoon', balloon:'bakri', bloodpatch:'bloodpatch'},
};
export const KW = {
  'brain-sim':[[/external ventricular drain|\bEVD\b|ventriculostomy/i, 'evd'], [/ICP (bolt|monitor|probe)|intraparenchymal|brain tissue oxygen|PbtO2|microdialysis/i, 'bolt'], [/lumbar drain/i, 'lumbardrain'], [/lumbar puncture/i, 'lp']],
  'nervous-system':[[/interscalene|brachial plexus block/i, 'isb'], [/femoral nerve block|fascia iliaca/i, 'femblock'], [/blood patch/i, 'bloodpatch'], [/spinal an(a)?esthe/i, 'spinal'],
    [/epidural (an(a)?esth|analg|catheter|injection|steroid)|\bepidural\b(?! (abscess|ha?ematoma))/i, 'epidural'], [/lumbar puncture/i, 'lp']],
  musculoskeletal:[[/traction/i, 'traction'], [/external fixat|ex-?fix/i, 'exfix']],
  endocrine:[[/insulin pump|pump failure|\bCSII\b|closed[- ]loop/i, 'pump'], [/\bCGM\b|continuous glucose|glucose sensor|flash glucose/i, 'cgm']],
  reproductive:[[/\bIUD\b|intrauterine (device|system)|\bLNG-IU|copper coil/i, 'iud'], [/blood patch/i, 'bloodpatch'], [/Bakri|balloon tamponade/i, 'bakri'],
    [/cervical (ripening )?balloon|Foley (balloon|catheter)|double[- ]balloon|induction of labou?r|mechanical ripening|cervical ripening/i, 'cervballoon'], [/epidural|neuraxial/i, 'labourepi']],
};
