/* ===== devinfo.js: "🧰 Brain devices" section in the Anatomy tab.
   The main devices used in and on the brain (drains, monitors, shunts, implants, endovascular devices), each with an
   info card: what it is, where it goes, the numbers, when it is used and when not, bedside care, problems.
   Where the 3D model can show it, "Show on model" builds it on the skull and brain and flies the camera there.
   Card: movable (drag the top bar), resizable (corner), bottom sheet on phones. Loaded last (defer).
   Teaching tool: follow local protocols and the device maker's instructions. ===== */
(()=>{
if(typeof THREE==='undefined'||typeof G==='undefined'||!G.dev)return;
const e$=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VV=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- device data ----------
   s: sections [title, text]. 3d: builder key (see BUILD) or null. */
const GR=[['csf','Pressure, CSF drains and shunts'],['mon','Brain monitoring'],['sur','Surgery and implants'],['endo','Endovascular devices']];
const D=[
{id:'evd',g:'csf',i:'💧',n:'External ventricular drain (EVD, ventriculostomy)',t:'Measures ICP and drains CSF. The gold standard ICP monitor.',d3:'evd',s:[
 ['What it is','A soft silicone catheter passed through a burr hole into the lateral ventricle, connected to a drip chamber on a pole, a collection bag and a pressure transducer. It is the only common monitor that can both measure ICP and treat it by draining CSF.'],
 ['Where it goes','Usually the right (non-dominant) side at Kocher point: about 11 cm behind the nasion and 2.5 to 3 cm from the midline (mid-pupillary line), just in front of the coronal suture. Aimed at the ipsilateral medial canthus and the tragus, CSF is usually met at about 4 to 5 cm and the tip is left in the frontal horn near the foramen of Monro, about 5 to 6.5 cm from the skull surface (never beyond 7 cm). The line is tunneled under the scalp to lower infection risk.'],
 ['Numbers','Normal ICP 5 to 15 mmHg (adult, lying down). Treat ICP above 22 mmHg in severe TBI (Brain Trauma Foundation 2016). CPP = MAP minus ICP, usually 60 to 70 mmHg. 1 mmHg = 1.36 cmH2O. The zero (transducer and chamber) is leveled at the tragus, which marks the foramen of Monro. The chamber is set a number of cmH2O above it (often 10 to 20) and CSF drains only when ICP is higher. The brain makes about 20 mL/h (about 500 mL a day); the adult CSF volume is about 150 mL.'],
 ['Used for','Acute obstructive hydrocephalus (intraventricular hemorrhage, SAH, posterior fossa stroke or mass). ICP monitoring plus CSF drainage in severe TBI (GCS 3 to 8 with an abnormal CT). Intraventricular alteplase to clear IVH (CLEAR III: lower death rate, no better function overall).'],
 ['Cautions','Correct coagulopathy first where possible (many units aim for INR under 1.4 and platelets over 100,000). Small, slit ventricles are hard to hit. Over-drainage can cause a subdural hematoma, upward herniation with a posterior fossa mass, and rebleeding of an unsecured aneurysm.'],
 ['Bedside care','Clamp before transport, turning, suctioning or any change of bed height, and re-level to the tragus afterwards (a raised bed with the chamber left behind lowers the true drain level). Read ICP with the drain clamped to the transducer. Record hourly output, color and clarity. Watch the waveform: normally P1 > P2 > P3; P2 above P1 means poor compliance. Sample CSF only when ordered, with sterile technique, from the port closest to the patient.'],
 ['When it stops draining','Between about 1 in 5 and nearly half of drains block at least once, most often from blood clot when the CSF is bloody. Work from the patient outward: neuro check first, then clamps and stopcocks, kinks, the chamber height, the air filter (a wet filter air-locks the chamber) and air in the line. No drip does not always mean blocked: if ICP is below the chamber height a healthy drain does not drip, and the fluid in the tubing still moves with the pulse. A true blockage is flushed toward the patient only by the neurosurgeon (1 to 2 mL of preservative-free saline, gently); alteplase 1 mg through the catheter or a new catheter are the next steps. Practice this in Neuro ICU tools, 🚰 Drains.'],
 ['Other problems','Ventriculitis in about 5 to 10% (fever, rising CSF white cells, CSF glucose under about 40 mg/dL, positive Gram stain); an insertion and care bundle, antibiotic-impregnated or silver catheters and as little sampling as possible lower the risk, while routine catheter changes and long courses of preventive antibiotics do not. A small track bleed shows on CT after roughly 1 in 14 insertions, about 1 in 100 cause symptoms. Wrong tip position (brain tissue, opposite ventricle, too deep), CSF leak at the site, a catheter pulled back, a line that comes apart. Weaning: raise the level in steps or clamp for about 24 h, watch ICP and the patient, often a CT, then remove.']]},
{id:'icp',g:'csf',i:'📈',n:'Intraparenchymal ICP monitor (bolt, fiber-optic probe)',t:'Measures ICP from brain tissue. Cannot drain CSF.',d3:'bolt',s:[
 ['What it is','A thin pressure sensor at the tip of a wire: fiber-optic (Camino) or a micro strain gauge (Codman MicroSensor). Put in through a twist-drill hole and held by a bolt screwed into the skull, or tunneled under the scalp.'],
 ['Where it goes','Usually the right frontal white matter, about 2 cm into the brain, or on the side of the worst injury.'],
 ['Numbers','Same ICP and CPP targets as an EVD (treat over 22 mmHg in severe TBI). It is zeroed to air once, before insertion, and cannot be re-zeroed afterwards, so readings can drift over days (usually a few mmHg at most). It does not need to be re-leveled when the bed moves.'],
 ['Used for','ICP monitoring in severe TBI and other causes of brain swelling when CSF drainage is not needed or the ventricles are too small to cannulate. Often part of a multimodal bolt with a brain oxygen probe.'],
 ['Cautions','Reads local pressure; a large pressure gradient (for example a temporal mass) can make one site misleading. Subdural and epidural sensors exist but are less accurate.'],
 ['Bedside care','Protect the cable from kinks and tension. Keep the waveform on screen. A sudden step change or a flat trace is a device fault until proven otherwise: check the patient first, then the connection.'],
 ['Problems','Fewer infections and bleeds than an EVD (each about 1 to 2%). Drift, a broken fiber and dislodgement are the common failures.']]},
{id:'ld',g:'csf',i:'🧵',n:'Lumbar drain',t:'A catheter in the lower spine that drains CSF from below. Never with mass effect.',d3:null,s:[
 ['What it is','A thin catheter threaded through a Tuohy needle into the lumbar subarachnoid space, connected to a drip chamber and bag like an EVD. It drains CSF from the spinal end, so it is not on the brain model.'],
 ['Where it goes','Between L3-L4 or L4-L5, below the end of the spinal cord (L1-L2 in adults), with the patient curled on their side or sitting.'],
 ['Numbers','Set either by height of the chamber or by a fixed volume per hour (often about 5 to 15 mL/h), as ordered. The zero reference (ear or insertion site) varies by protocol, so follow the order. During thoracoabdominal aortic repair CSF pressure is usually kept around 10 mmHg or lower, without draining too fast.'],
 ['Used for','CSF leaks (after skull base or spine surgery, CSF rhinorrhea), a trial of drainage in suspected normal pressure hydrocephalus, spinal cord protection during and after thoracoabdominal aortic aneurysm repair, some communicating hydrocephalus and some SAH protocols.'],
 ['Do NOT use','With a mass lesion, midline shift, obstructive (non-communicating) hydrocephalus or a posterior fossa mass: draining CSF from below lets the brain move down and the tonsils herniate through the foramen magnum. Also avoid with coagulopathy or infection at the site. Get a CT first.'],
 ['Bedside care','Clamp for position changes and transport, check the level each time, record hourly volume. Flat bed or limited head-up as ordered. Neuro checks: a new headache, drowsiness, a dilating pupil or new deficits may mean over-drainage.'],
 ['Problems','Over-drainage: low-pressure headache, subdural hematoma, pneumocephalus, tonsillar herniation. Meningitis, nerve root pain, catheter breakage on removal, spinal epidural hematoma (after aortic surgery the catheter is removed only once clotting is normal and anticoagulants are timed around it, per protocol).']]},
{id:'vps',g:'csf',i:'🪢',n:'Ventriculoperitoneal (VP) shunt',t:'Permanent CSF drain from the ventricle to the abdomen through a valve.',d3:'vps',s:[
 ['What it is','A fully implanted system: a ventricular (proximal) catheter, a valve with a pumpable reservoir under the scalp, and a distal catheter tunneled under the skin of the neck and chest into the peritoneal cavity, where CSF is absorbed.'],
 ['Where it goes','Proximal catheter through a frontal (Kocher) or parieto-occipital (Frazier or Keen point) burr hole into the lateral ventricle, ideally ending in the frontal horn away from the choroid plexus. Valve behind the ear. Other distal sites: right atrium (VA shunt), pleura (VPl), or a lumbar-peritoneal (LP) shunt. Endoscopic third ventriculostomy is a shunt-free option for obstructive hydrocephalus.'],
 ['Numbers','Valves open at a set pressure (low, medium or high) or are programmable with an external magnet. Many programmable valves can change setting near strong magnets or MRI, so the setting is checked (X-ray or reader) after an MRI unless the valve is a locking type. Shunt failure is common: roughly 30 to 40% in the first year in children, and about half within 2 years.'],
 ['Used for','Chronic hydrocephalus: congenital, after hemorrhage or meningitis, tumor related, and normal pressure hydrocephalus (gait, then urinary urgency, then cognitive decline).'],
 ['Signs of failure','Headache (often worse in the morning or lying down), vomiting, drowsiness, irritability; in infants a bulging fontanelle, a fast-growing head and "sunset eyes" (upgaze palsy); in adults worsening gait or memory. Swelling or fluid along the track, abdominal pain. A drowsy patient with a shunt is shunt failure until proven otherwise.'],
 ['Work-up','CT or rapid MRI to compare ventricle size with old scans (ventricles may not enlarge, so compare carefully), shunt series X-rays (skull, neck, chest, abdomen) for breaks, disconnection or migration, and a neurosurgical tap of the reservoir. Do not pump the reservoir unless trained to.'],
 ['Problems','Blockage (most often the ventricular end), infection in about 5 to 15% (mostly in the first months; skin staph such as Staph epidermidis and Staph aureus), over-drainage (slit ventricles, positional headache, subdural hematoma), catheter fracture or disconnection, abdominal pseudocyst, rarely bowel perforation.']]},
{id:'omm',g:'csf',i:'🔘',n:'Ommaya reservoir (ventricular access device)',t:'A scalp dome with a catheter into the ventricle, for giving drugs or taking CSF.',d3:'omm',s:[
 ['What it is','A small silicone dome (about 1 to 2 cm) placed under the scalp, connected to a catheter whose tip sits in the lateral ventricle (frontal horn). Nothing drains on its own; it is accessed with a needle.'],
 ['Used for','Intraventricular chemotherapy for leptomeningeal cancer or CNS lymphoma (for example methotrexate or cytarabine), intraventricular antibiotics, repeated CSF sampling, draining a cyst, and taps in premature babies with post-hemorrhagic hydrocephalus.'],
 ['How it is accessed','Strict sterile technique by a trained clinician, with a small non-coring (25 G) needle through the scalp into the dome. A volume of CSF is usually withdrawn first (often about equal to the volume to be given), then the drug is injected slowly. Pressing the dome a few times afterwards helps move the drug into the ventricle.'],
 ['Problems','Infection (fever, headache, neck stiffness, redness over the dome), catheter malposition or blockage, bleeding along the tract, and drug toxicity such as chemical arachnoiditis or methotrexate leukoencephalopathy.']]},
{id:'sdd',g:'csf',i:'🩸',n:'Subdural drain (after burr holes)',t:'Drains a chronic subdural hematoma after washout.',d3:'sdd',s:[
 ['What it is','A soft silicone drain left in the subdural (or subgaleal) space after one or two burr holes and a washout of a chronic subdural hematoma, draining by gravity to a bag.'],
 ['Numbers','Left in for about 24 to 48 h. Leaving a drain cut recurrence from about 27% to about 9% and lowered 6-month mortality (Santarius, Lancet 2009). The fluid starts dark "motor oil" and clears over a day or two.'],
 ['Bedside care','Keep the bag below head level; many units keep the bed flat or low while the drain is in. Do not put it on suction unless ordered. Record output. Neuro checks for new weakness, confusion or seizures (re-bleed, pneumocephalus).'],
 ['Related devices','Bedside twist-drill ports (for example a subdural evacuating port system) drain through a small hole with gentle suction. Middle meningeal artery embolization (EMBOLIZE and MAGIC-MT, 2024) cut recurrence when added to surgery.'],
 ['Problems','Recurrence, acute bleeding, tension pneumocephalus, seizures, infection, the drain slipping into the brain.']]},
{id:'pbto2',g:'mon',i:'🫧',n:'Brain tissue oxygen monitor (PbtO2, Licox)',t:'Measures oxygen in the brain tissue around the probe tip.',d3:'pbto2',s:[
 ['What it is','A thin probe (a Clark-type electrode in Licox, or an optical sensor in Neurovent-PTO) that measures the partial pressure of oxygen in a small area of white matter. Usually one lumen of a multimodal bolt that also holds an ICP sensor and a temperature probe.'],
 ['Where it goes','In at-risk but not dead tissue (next to a contusion, the penumbra) or, with diffuse injury, the right frontal white matter, about 2 to 3 cm deep. A CT confirms it is not inside a contusion or hematoma, which would read falsely low.'],
 ['Numbers','Normal about 20 to 35 mmHg. Treat below 20 mmHg (Brain Trauma Foundation and BOOST-II threshold). Under 15 mmHg is brain hypoxia; under 10 mmHg is severe and linked with worse outcome. The first 1 to 2 hours after insertion are unreliable (run-in). An oxygen challenge (FiO2 1.0 for a few minutes) should make PbtO2 rise, proving the probe works.'],
 ['When it is low','Check the probe and patient first. Then: raise CPP (fluids, vasopressors) if autoregulation allows, treat ICP, raise FiO2 or PEEP to lift PaO2, avoid hyperventilation (keep PaCO2 normal), treat anemia, fever, shivering and seizures, deepen sedation.'],
 ['Evidence','BOOST-II (2017) showed ICP plus PbtO2 guided care reduced the time spent with brain hypoxia. OXY-TC (2023) did not show a clear improvement in 6-month outcome. BOOST-3 is the large trial testing whether outcomes improve. Used mostly in severe TBI and poor-grade SAH in specialist centers.'],
 ['Problems','Only reflects a small area of brain. Falsely low in contused tissue. Bleeding or infection (low, about 1 to 2%).']]},
{id:'md',g:'mon',i:'🧪',n:'Cerebral microdialysis catheter',t:'Samples brain tissue fluid hourly for glucose, lactate and pyruvate.',d3:'pbto2',s:[
 ['What it is','A fine catheter with a semi-permeable membrane at the tip, perfused very slowly (about 0.3 microlitres a minute). The fluid that comes back is analyzed at the bedside, usually every hour. Often in the same bolt as the ICP and PbtO2 probes.'],
 ['Numbers','Lactate/pyruvate ratio over 25 is abnormal, and over 40 together with low glucose (under about 15 mg/dL) suggests a metabolic crisis (cells starved of oxygen or fuel). Rising glutamate and glycerol suggest ongoing cell injury.'],
 ['Used for','Specialist centers, in severe TBI and poor-grade SAH, to spot ischemia or low brain glucose before it shows on ICP (for example insulin that is driving brain glucose too low, or delayed cerebral ischemia after SAH).'],
 ['Limits','Hourly, local and labor intensive; values lag by about an hour. Not standard care everywhere.']]},
{id:'sjv',g:'mon',i:'🩸',n:'Jugular bulb oximetry (SjvO2) catheter',t:'Measures oxygen in the blood leaving the brain: a global supply-and-demand check.',d3:null,s:[
 ['What it is','A fiber-optic or sampling catheter passed upward (retrograde) in the internal jugular vein so that the tip sits in the jugular bulb at the base of the skull. It reads the oxygen saturation of venous blood draining the brain.'],
 ['Where it goes','Usually the right (or dominant) internal jugular vein. On a lateral neck X-ray the tip should sit at about C1, above the lower border of C1, close to the mastoid. Too low and facial (extracranial) blood mixes in.'],
 ['Numbers','Normal SjvO2 about 55 to 75%. Under 50% for more than about 10 minutes means the brain is extracting too much oxygen: low blood flow (low CPP, high ICP, over-hyperventilation), hypoxia, anemia, seizures or fever. Over 75% means hyperemia, very low brain metabolism, or dead brain that no longer uses oxygen, or contamination. AVDO2 normally about 4 to 8 mL/dL.'],
 ['Limits','A global value that misses focal ischemia. Recalibrate the fiber-optic catheter as directed (usually daily with a blood sample). Risks of any central line in the neck: carotid puncture, thrombosis, infection; it can raise ICP slightly if it obstructs venous outflow.']]},
{id:'eeg',g:'mon',i:'⚡',n:'Continuous EEG (cEEG) electrodes',t:'Scalp electrodes that watch for seizures and other brain electrical changes.',d3:'eeg',s:[
 ['What it is','About 20 scalp electrodes placed with the international 10-20 system (odd numbers on the left, even on the right, z on the midline), recorded continuously with video.'],
 ['Why it matters','Many seizures in the ICU are non-convulsive: no jerking, only a low or fluctuating level of consciousness. They are found in roughly 10 to 30% of comatose ICU patients who are monitored. Most are caught in the first 24 hours, but comatose patients often need 48 hours.'],
 ['Used for','Unexplained coma or altered mental status, after convulsive status epilepticus (to confirm it has stopped), titrating burst suppression in refractory status (for example midazolam, propofol or pentobarbital), detecting delayed cerebral ischemia after SAH (falling alpha/delta ratio), and prognosis after cardiac arrest.'],
 ['Bedside care','Check the skin under electrodes for pressure injury. Note events (movements, suctioning, care) on the recording so artifacts are not mistaken for seizures. CT/MRI-compatible electrodes can stay on for scans; others must come off.']]},
{id:'tcd',g:'mon',i:'🔊',n:'Transcranial Doppler (TCD) probe',t:'Ultrasound through the skull that measures blood flow speed in the big arteries.',d3:'tcd',s:[
 ['What it is','A 2 MHz pulsed Doppler probe held or strapped (headframe) over a thin "window" in the skull. It measures how fast blood flows in the circle of Willis arteries. Fast flow in a narrow artery is like water speeding up when you squeeze a hose.'],
 ['Where it goes','Temporal window just above the zygomatic arch in front of the ear (MCA at about 45 to 65 mm depth, plus ACA and PCA), through the closed eye (ophthalmic artery and carotid siphon) and below the skull at the back (vertebral and basilar arteries through the foramen magnum). About 10 to 20% of people have no usable temporal window.'],
 ['Numbers','Vasospasm after SAH (watch days 3 to 14): MCA mean velocity over 120 cm/s suggests spasm and over 200 cm/s severe spasm. Lindegaard ratio (MCA divided by the extracranial ICA velocity) over 3 means spasm and over 6 severe; high velocities with a ratio under 3 mean high flow (hyperemia), not spasm. Pulsatility index normally about 0.6 to 1.1; a rising index suggests rising ICP or distal resistance.'],
 ['Used for','Daily vasospasm screening after SAH, detecting emboli, checking flow during thrombectomy or carotid surgery, sickle cell stroke screening in children (STOP trial: time-averaged velocity of 200 cm/s or more triggers transfusion), and as a supporting test for brain death (oscillating flow or small systolic spikes).'],
 ['Limits','Operator dependent; it measures speed, not volume of flow; best used as a trend in the same patient.']]},
{id:'nirs',g:'mon',i:'🔆',n:'Near-infrared spectroscopy (NIRS) cerebral oximeter',t:'Forehead pads that trend the oxygen saturation of the frontal cortex.',d3:'nirs',s:[
 ['What it is','Sticky pads on the forehead that shine near-infrared light (about 700 to 850 nm) through the skull and measure the regional oxygen saturation (rSO2) of the blood in the frontal cortex 1 to 2.5 cm deep. The signal is mostly venous blood (about 70 to 75%).'],
 ['Numbers','Typical rSO2 about 60 to 80%. A fall of more than about 20% from the patient\'s own baseline, or an absolute value under about 50%, is a warning sign of low brain oxygen delivery.'],
 ['Used for','Cardiac surgery and bypass, ECMO, neonatal and pediatric ICU, carotid surgery, and during CPR as a trend.'],
 ['Limits','Only sees the frontal lobes. Scalp blood, thick skin, hair and bruising can distort readings. Not a substitute for ICP or PbtO2 monitoring in TBI.']]},
{id:'dhc',g:'sur',i:'🦴',n:'Decompressive hemicraniectomy (bone flap off)',t:'A large piece of skull removed so the swollen brain can expand outward.',d3:'dhc',s:[
 ['What it is','Surgery that removes a large bone flap (at least 12 cm front to back, ideally about 12 x 15 cm, down to the floor of the middle fossa) and opens the dura with a patch (duraplasty). The bone is stored frozen or in a pocket under the skin of the abdomen.'],
 ['Evidence','Malignant MCA infarction: in people up to 60 years old operated within 48 hours, pooled DECIMAL, DESTINY and HAMLET data showed death fell from about 71% to about 22%, with more survivors able to function. DESTINY II (over 60) improved survival but most survivors had severe disability. TBI: RESCUEicp (2016, refractory ICP over 25 mmHg) lowered death but left more people severely disabled or vegetative; early bifrontal surgery in DECRA (2011) gave worse function.'],
 ['Bedside care','A helmet when out of bed ("bone off" sign). Do not lie the patient on the open side. Check the flap: soft and sunken or tense and bulging, and report changes. ICP can still be monitored.'],
 ['Problems','Sinking skin flap syndrome (syndrome of the trephined: new weakness or confusion when the scalp sinks, often better lying flat and after cranioplasty), hydrocephalus, subdural hygroma, wound infection, seizures, and injury from falls without the helmet.']]},
{id:'cpl',g:'sur',i:'🧩',n:'Cranioplasty implant',t:'Replaces the missing skull after a craniectomy.',d3:'cpl',s:[
 ['What it is','The stored bone flap, or a custom implant (titanium mesh, PMMA or PEEK), fixed with titanium mini-plates and screws.'],
 ['Timing','Usually 6 weeks to 6 months after craniectomy, once the brain swelling has settled and there is no infection. Earlier repair is increasingly used and can help sinking skin flap syndrome.'],
 ['Problems','Infection (often 5 to 10% or more), resorption of the patient\'s own bone (more common in children), seizures, hematoma, and hydrocephalus that may need a shunt.']]},
{id:'dbs',g:'sur',i:'🔋',n:'Deep brain stimulator (DBS)',t:'Electrodes in deep nuclei driven by a pacemaker-like battery in the chest.',d3:'dbs',s:[
 ['What it is','One or two leads (each with 4 to 8 contacts) placed stereotactically through burr holes, joined by extension wires under the scalp and neck to an implanted pulse generator (battery) below the collarbone.'],
 ['Where it goes','Subthalamic nucleus or globus pallidus internus for Parkinson disease and dystonia, ventral intermediate (VIM) thalamus for essential tremor, anterior thalamus for drug-resistant epilepsy.'],
 ['Hospital cautions','Diathermy (shortwave, microwave or therapeutic ultrasound) is forbidden: it can heat the leads and cause permanent brain injury or death. MRI only under the device\'s specific conditional settings. Use bipolar cautery in surgery, and check the device after cardioversion. Ask the patient for the device card and programmer.'],
 ['Problems','Bleeding at placement (about 1 to 2%), hardware infection or skin erosion, lead migration or breakage, battery running out. Sudden loss of stimulation in Parkinson disease can cause a severe rebound of rigidity and immobility with fever (DBS withdrawal syndrome): an emergency.']]},
{id:'vns',g:'sur',i:'〰️',n:'Vagus nerve stimulator (VNS)',t:'A pulse generator in the chest stimulating the left vagus nerve in the neck.',d3:null,s:[
 ['What it is','A helical electrode wrapped around the LEFT vagus nerve in the neck, connected to a generator under the skin of the left upper chest. The left side is used because the right vagus has more fibers to the heart\'s sinus node.'],
 ['Used for','Drug-resistant epilepsy and treatment-resistant depression. A magnet swiped over the generator gives an extra burst that can stop a seizure; holding the magnet over it stops stimulation.'],
 ['Side effects','Hoarseness, cough, a tingling throat or shortness of breath during stimulation, swallowing problems, worsening of sleep apnea. Rare slowing of the heart at first testing.'],
 ['Related','Responsive neurostimulation (RNS): a generator set into the skull with leads on the seizure focus, which detects and stops seizures as they start.']]},
{id:'clip',g:'endo',i:'📎',n:'Aneurysm clip',t:'A spring clip across the neck of an aneurysm, placed through a craniotomy.',d3:null,s:[
 ['What it is','A titanium or cobalt alloy spring clip closed across the aneurysm neck during open surgery (often a pterional craniotomy), excluding the sac while keeping the parent artery open. Very durable: aneurysms rarely come back.'],
 ['Evidence','ISAT (2002), ruptured aneurysms suitable for both: coiling had less death or dependency at 1 year (about 24% vs 31%) but more retreatment and slightly more late rebleeding. Clipping is still favored for some MCA aneurysms, large hematomas that need evacuating, and wide necks.'],
 ['Cautions','Modern clips are MRI conditional, but older ferromagnetic clips are a strict MRI contraindication: always check the implant record.'],
 ['See it','Cases tab: open an aneurysm case and choose clipping in the treatments.']]},
{id:'coil',g:'endo',i:'🌀',n:'Endovascular coils (coiling)',t:'Soft platinum coils packed into the aneurysm through a catheter.',d3:null,s:[
 ['What it is','A microcatheter is steered from the femoral or radial artery into the aneurysm, and soft detachable platinum coils are packed into the sac until blood stops entering it. A stent or balloon may hold coils in a wide-neck aneurysm (stent-assisted coiling needs dual antiplatelet drugs).'],
 ['Follow-up','Coils can compact and the aneurysm can partly refill (recanalization), so follow-up MRA or angiography is done (often at 6 to 12 months) and some need re-treatment.'],
 ['After the procedure','Check the groin or wrist puncture site, distal pulses and neuro status. Watch for rebleeding, vasospasm days 3 to 14 after SAH, and thromboembolic stroke.'],
 ['See it','Cases tab: open an aneurysm case and choose coiling.']]},
{id:'fd',g:'endo',i:'🧶',n:'Flow diverter',t:'A dense mesh stent that diverts blood past the aneurysm so it clots off over months.',d3:null,s:[
 ['What it is','A tightly braided stent (for example Pipeline) placed in the parent artery across the aneurysm neck. Flow into the sac slows, the sac clots and shrinks, and the artery lining grows over the neck. Used for large, wide-neck or fusiform aneurysms, often unruptured.'],
 ['Numbers','Complete occlusion takes months (roughly 75 to 85% by a year). Needs dual antiplatelet therapy (aspirin plus clopidogrel or ticagrelor) usually for 3 to 6 months or more, then aspirin.'],
 ['Problems','In-stent thrombosis and stroke (especially if antiplatelets stop early), delayed aneurysm rupture, bleeding on antiplatelets, branch occlusion. The WEB device is a related mesh basket placed inside a wide-neck bifurcation aneurysm.']]},
{id:'mt',g:'endo',i:'🎣',n:'Stent retriever and aspiration catheter (thrombectomy)',t:'Pulls the clot out of a blocked large artery in acute stroke.',d3:null,s:[
 ['What it is','Through a groin or wrist artery, a catheter is taken up to the clot. A stent retriever (a self-expanding mesh) is opened inside the clot and pulled back with it, and/or a large-bore aspiration catheter sucks the clot out.'],
 ['Used for','Large vessel occlusion (ICA, M1, often proximal M2, basilar). Strong benefit within 6 hours (MR CLEAN, HERMES) and up to 24 hours with favorable imaging (the DAWN and DEFUSE 3 trials). Large-core trials (SELECT2, ANGEL-ASPECT and others, 2023) extended it to bigger infarcts. Success is reperfusion of eTICI 2b to 3.'],
 ['After the procedure','Neuro checks, puncture site and distal pulses. Keep blood pressure under 180/105 mmHg; aiming lower than about 140 systolic after successful reperfusion did worse in trials (ENCHANTED2/MT, OPTIMAL-BP). Watch for hemorrhagic transformation and reocclusion.'],
 ['See it','Cases tab: ischemic stroke cases include thrombectomy in the treatments.']]}
];
const BYID={};D.forEach(d=>BYID[d.id]=d);

/* ---------- 3D builders ---------- */
const MAT={sil:new THREE.MeshPhysicalMaterial({color:0xf4f1ea,roughness:0.3,clearcoat:0.8,transparent:true,opacity:0.95}),
 tube:new THREE.MeshPhysicalMaterial({color:0xe9efe6,roughness:0.35,transparent:true,opacity:0.9}),
 valve:new THREE.MeshStandardMaterial({color:0x8fb6d9,roughness:0.35,metalness:0.2}),
 dome:new THREE.MeshPhysicalMaterial({color:0xd7e6f2,roughness:0.25,clearcoat:0.6,transparent:true,opacity:0.9}),
 ti:new THREE.MeshStandardMaterial({color:0xaab4be,metalness:0.88,roughness:0.3}),
 lead:new THREE.MeshStandardMaterial({color:0x2a2d33,roughness:0.5}),
 contact:new THREE.MeshStandardMaterial({color:0xd8dde4,metalness:0.9,roughness:0.2}),
 eeg:new THREE.MeshStandardMaterial({color:0xc9b35a,metalness:0.7,roughness:0.3}),
 wire:new THREE.MeshStandardMaterial({color:0x37506b,roughness:0.6}),
 pad:new THREE.MeshStandardMaterial({color:0xf0f0ea,roughness:0.8}),
 probe:new THREE.MeshStandardMaterial({color:0x3a4250,roughness:0.4,metalness:0.3}),
 beam:new THREE.MeshBasicMaterial({color:0x56d6ff,transparent:true,opacity:0.22,depthWrite:false}),
 p1:new THREE.MeshStandardMaterial({color:0x58c4ff}),p2:new THREE.MeshStandardMaterial({color:0xffc65a}),p3:new THREE.MeshStandardMaterial({color:0x7ee08a})};
const tube=(pts,r,mat,name,info,g)=>{const m=new THREE.Mesh(vtube(pts,r,{n:Math.max(12,pts.length*10),r:10}),mat);m.userData={name,info};g.add(m);PICK.push(m);return m};
const lab=(t,p,sz,col,g)=>{if(typeof txt==='function')g.add(txt(t,p,sz,col))};
const pick=(m,name,info)=>{m.userData={name,info};PICK.push(m);return m};
/* right frontal horn centre (same method as the EVD) */
function hornTip(side){let tip=V(side*0.75,0.55,2.35);const rv=(typeof VENT!=='undefined'?VENT:[]).find(v=>new RegExp((side<0?'Right':'Left')+' lateral').test(v.userData.name));
 if(rv){const p=rv.geometry.attributes.position;let sx=0,sy=0,sz=0,n=0;for(let i=0;i<p.count;i++){const z=p.getZ(i)*rv.scale.z+rv.position.z;if(z>1.7&&z<2.8){sx+=p.getX(i)*rv.scale.x+rv.position.x;sy+=p.getY(i)*rv.scale.y+rv.position.y;sz+=z;n++}}if(n)tip=V(sx/n,sy/n,sz/n)}return tip}
function meshCentre(re){for(const m of PICK){if(m.userData&&re.test(m.userData.name||'')&&m.geometry){m.geometry.computeBoundingSphere();const c=m.geometry.boundingSphere.center.clone();m.updateMatrixWorld();return c.applyMatrix4(m.matrixWorld)}}return null}
const orient=(m,dir)=>m.quaternion.setFromUnitVectors(V(0,1,0),dir);

const BUILD={
 vps(g){const dir=VV(-0.42,0.5,-0.76).normalize();const entry=skullPt(dir,0.95);burr(entry,dir,g);const tip=hornTip(-1);
  const out=skullPt(dir,1.3);tube([tip,tip.clone().lerp(entry,0.45).add(V(0,0.4,0)),entry,out],0.09,MAT.sil,'VP shunt: ventricular catheter','Proximal catheter through a right parieto-occipital burr hole (Frazier or Keen point), tip in the frontal horn of the lateral ventricle, away from the choroid plexus.',g);
  const vd=VV(-0.85,0.05,-0.52).normalize();const vp=skullPt(vd,1.35);const valve=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.38,2,18),MAT.valve);valve.position.copy(vp);orient(valve,VV(0,-1,0.15).normalize());g.add(valve);
  pick(valve,'VP shunt: valve and reservoir','Opens at a set pressure (fixed or magnet-programmable). The domed reservoir can be tapped or pumped by neurosurgery to check flow. Check a programmable valve setting after any MRI unless it locks.');
  tube([out,skullPt(VV(-0.7,0.3,-0.65).normalize(),1.4),vp.clone().add(V(0,1.1,0))],0.07,MAT.tube,'VP shunt tubing (scalp)','Tunneled under the scalp from the burr hole to the valve behind the ear.',g);
  const lo=vp.clone().add(V(0,-1.1,0));tube([lo,lo.clone().add(V(-0.3,-3,0.6)),VV(-5.2,-9,1.2),VV(-4.6,-13,2.4),VV(-4,-17,3.5)],0.07,MAT.tube,'VP shunt: distal catheter','Runs under the skin behind the ear, down the neck and over the collarbone and chest wall into the peritoneal cavity, where the CSF is absorbed.',g);
  lab('VP shunt valve',vp.clone().add(V(-2.4,0.6,0)),3,'#ffd58a',g);lab('to the abdomen ↓',VV(-5.5,-15.5,3.5),3,'#cfe3ee',g);
  return{dir:VV(-0.8,0.2,-0.55),see:true}},
 omm(g){const dir=VV(-0.3,0.86,0.42).normalize();const entry=skullPt(dir,0.95);burr(entry,dir,g);const tip=hornTip(-1);
  tube([tip,tip.clone().lerp(entry,0.5),entry],0.08,MAT.sil,'Ommaya catheter','Short catheter from the dome into the frontal horn of the lateral ventricle.',g);
  const d=new THREE.Mesh(new THREE.SphereGeometry(0.75,24,12,0,Math.PI*2,0,Math.PI/2),MAT.dome);d.position.copy(skullPt(dir,1.05));orient(d,dir);d.scale.set(1,0.55,1);g.add(d);
  pick(d,'Ommaya reservoir (dome)','Silicone dome under the scalp. Accessed with a small non-coring needle, sterile technique, to give intraventricular drugs or take CSF.');
  lab('Ommaya reservoir',skullPt(dir,3.2),3,'#ffd58a',g);return{dir:VV(-0.75,0.5,0.45),see:true}},
 pbto2(g){const dir=VV(-0.3,0.84,0.46).normalize();const p=skullPt(dir,0.95);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,1.4,8),MAT.ti);b.position.copy(p.clone().addScaledVector(dir,0.45));orient(b,dir);g.add(b);
  pick(b,'Multimodal bolt','A triple-lumen bolt screwed into a twist-drill hole: one lumen each for the ICP sensor, brain oxygen (PbtO2) probe and temperature or microdialysis catheter.');
  const side=VV(1,0,0).cross(dir).normalize(),side2=dir.clone().cross(side).normalize();
  const P=[['PbtO2 (brain oxygen) probe','Measures oxygen partial pressure in the white matter around the tip. Normal about 20 to 35 mmHg; treat under 20.',MAT.p1,side,2.6],
   ['ICP sensor','Fiber-optic or strain-gauge pressure sensor in brain tissue.',MAT.p2,side2,2.2],['Temperature / microdialysis catheter','Brain temperature, or a microdialysis membrane sampling glucose, lactate and pyruvate.',MAT.p3,side.clone().negate(),2.4]];
  for(const[n,i,m,o,L]of P){const a=p.clone().addScaledVector(o,0.12);const tip=a.clone().addScaledVector(dir,-L).addScaledVector(o,0.25);const t=tube([a.clone().addScaledVector(dir,1.1),a,tip],0.035,m,n,i,g);
   const cab=tube([a.clone().addScaledVector(dir,1.1),a.clone().addScaledVector(dir,2.2).addScaledVector(o,0.5),V(-6+o.x,8.5,3+o.z)],0.04,MAT.wire,n+' cable','To the bedside monitor.',g)}
  lab('PbtO2 + ICP bolt',p.clone().addScaledVector(dir,3),3,'#ffd58a',g);return{dir:VV(-0.8,0.35,0.5),see:true,fit:5}},
 eeg(g){const E=[['Fp1',0.3,0.3,0.9],['Fp2',-0.3,0.3,0.9],['F7',0.8,0.2,0.55],['F8',-0.8,0.2,0.55],['F3',0.45,0.65,0.6],['F4',-0.45,0.65,0.6],['Fz',0,0.75,0.65],
   ['T3',0.98,0.1,0],['T4',-0.98,0.1,0],['C3',0.6,0.8,0],['C4',-0.6,0.8,0],['Cz',0,1,0],['T5',0.8,0.2,-0.55],['T6',-0.8,0.2,-0.55],['P3',0.45,0.65,-0.6],['P4',-0.45,0.65,-0.6],['Pz',0,0.75,-0.65],['O1',0.3,0.3,-0.9],['O2',-0.3,0.3,-0.9]];
  for(const[n,x,y,z]of E){const d=VV(x,y,z).normalize();const p=skullPt(d,1.12);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.12,18),MAT.eeg);m.position.copy(p);orient(m,d);g.add(m);
   pick(m,'EEG electrode '+n,(n.endsWith('z')?'Midline':(+n.replace(/\D/g,'')%2?'Left':'Right'))+' '+({Fp:'frontopolar',F:'frontal',T:'temporal',C:'central',P:'parietal',O:'occipital'}[n.replace(/\d|z/g,'')]||'')+' electrode in the 10-20 system (odd = left, even = right, z = midline).');
   lab(n,skullPt(d,1.9),1.6,'#ffe7a0',g)}
  return{dir:VV(0.55,0.55,0.62),see:false}},
 tcd(g){for(const s of[1,-1]){const d=VV(0.97*s,-0.08,0.22).normalize();const p=skullPt(d,1.15);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.45,1.4,20),MAT.probe);m.position.copy(p.clone().addScaledVector(d,0.5));orient(m,d);g.add(m);
   pick(m,(s<0?'Right':'Left')+' TCD probe (temporal window)','2 MHz Doppler probe over the thin squamous temporal bone just above the zygomatic arch. The MCA is insonated at about 45 to 65 mm depth.');
   const mca=VV(2.2*s,-1.4,0.9);const len=p.distanceTo(mca);const c=new THREE.Mesh(new THREE.ConeGeometry(0.6,len,16,1,true),MAT.beam);c.position.copy(p.clone().lerp(mca,0.5));orient(c,mca.clone().sub(p).normalize().negate());g.add(c)}
  const band=[];for(let k=0;k<=24;k++){const a=k/24*Math.PI*2;band.push(skullPt(VV(Math.sin(a),0.18,Math.cos(a)).normalize(),1.3))}tube(band,0.08,MAT.wire,'TCD headframe','Holds both probes at a fixed angle for continuous monitoring (for example emboli detection).',g);
  lab('TCD probe',skullPt(VV(-0.97,0.1,0.22).normalize(),3.5),2.6,'#ffd58a',g);return{dir:VV(-0.85,0.2,0.48),see:true}},
 nirs(g){for(const s of[1,-1]){const d=VV(0.33*s,0.32,0.89).normalize();const p=skullPt(d,1.12);const m=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.12,1.3),MAT.pad);m.position.copy(p);orient(m,d);g.add(m);
   pick(m,(s<0?'Right':'Left')+' NIRS sensor pad','Light source and two detectors: the near detector sees scalp, the far one sees scalp plus cortex, and subtracting them gives the cortical rSO2.');
   tube([p,p.clone().add(V(2.2*s,-0.6,-0.5)),p.clone().add(V(4.5*s,-2,-2))],0.05,MAT.wire,'NIRS cable','To the cerebral oximeter.',g)}
  lab('NIRS pads',skullPt(VV(0,0.55,0.84).normalize(),2.6),2.6,'#ffd58a',g);return{dir:VV(0.1,0.25,1),see:false}},
 dbs(g){const sides=[1,-1];for(const s of sides){const stn=meshCentre(new RegExp((s>0?'Left':'Right')+' subthalamic','i'))||V(s*1.25,-1.62,0.6);
   const d=VV(0.22*s,0.92,0.32).normalize();const entry=skullPt(d,0.95);burr(entry,d,g);
   const lead=tube([stn,entry,skullPt(d,1.35)],0.07,MAT.lead,(s>0?'Left':'Right')+' DBS lead','Stereotactic lead ending in the subthalamic nucleus (Parkinson disease). Other targets: globus pallidus internus, VIM thalamus, anterior thalamus.',g);
   const ax=entry.clone().sub(stn).normalize();for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.15,12),MAT.contact);c.position.copy(stn.clone().addScaledVector(ax,0.08+k*0.22));orient(c,ax);g.add(c)}
   const behind=skullPt(VV(0.75*s,0.25,-0.6).normalize(),1.4);tube([skullPt(d,1.35),skullPt(VV(0.55*s,0.7,-0.2).normalize(),1.4),behind,VV(5*s,-9,-1),VV(4.5*s,-15,2.5)],0.06,MAT.wire,'DBS extension wire','Runs under the scalp behind the ear and down the neck to the pulse generator under the collarbone.',g)}
  lab('DBS leads',skullPt(VV(0,1,0.3).normalize(),3),3,'#ffd58a',g);lab('to the chest battery ↓',VV(-5,-14,2.5),3,'#cfe3ee',g);
  return{dir:VV(0.15,0.2,1),see:true}}
};
/* devices the main sim already builds */
const OWN={evd:{f:()=>buildEVD(),k:'evd',v:{dir:VV(-0.75,0.25,0.62),see:true}},bolt:{f:()=>buildBolt(),k:'bolt',v:{dir:VV(-0.75,0.45,0.5),see:true,fit:6}},
 sdd:{f:()=>buildSDD('R'),k:'sdd',v:{dir:VV(-1,0.4,-0.1),see:false}},cpl:{f:()=>buildCplasty('R'),k:'cpl',v:{dir:VV(-1,0.35,0.15),see:false}}};


/* camera: look at the device from outside along v.dir, far enough to fit it, and nudge it clear of the info card */
function aim(v,obj){try{const box=new THREE.Box3();if(obj){obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isMesh&&o.visible!==false&&o.geometry){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}})}
 if(box.isEmpty())box.setFromCenterAndSize(VV(0,0,0),VV(16,16,16));const c=box.getCenter(VV(0,0,0)),sz=box.getSize(VV(0,0,0));
 const size=Math.max(v.fit||0,Math.min(30,Math.max(sz.x,sz.y,sz.z)));const dir=(v.dir||c.clone().sub(SKC)).clone().normalize();
 const th=Math.atan2(dir.x,dir.z),ph=Math.min(1.5,Math.max(0.35,Math.acos(Math.max(-1,Math.min(1,dir.y)))));
 const stg=document.querySelector('.stage'),W=stg?stg.clientWidth:innerWidth,H=stg?stg.clientHeight:innerHeight,asp=W/Math.max(1,H);const T=Math.tan(17*Math.PI/180);
 let cardR=0;if(!isPhone()&&C.style.display!=='none'){const r=C.getBoundingClientRect(),sr=stg?stg.getBoundingClientRect():{left:0};cardR=Math.max(0,Math.min(W*0.6,r.right-sr.left))}
 const free=Math.max(0.35,(W-cardR)/W);let r=Math.max(16,size*1.25/(2*T)/Math.min(1,asp*free));if(isPhone())r*=1.15;r=Math.min(r,80);
 const vw=2*r*T*asp,shift=cardR/W*vw/2;const fwd=VV(-Math.sin(ph)*Math.sin(th),-Math.cos(ph),-Math.sin(ph)*Math.cos(th));const right=fwd.clone().cross(VV(0,1,0)).normalize();
 let tg=c.clone().addScaledVector(right,-shift);if(isPhone())tg.y-=r*T*0.35;/* phone: the bottom sheet covers the lower half */
 fly(th,ph,r,tg)}catch(e){console.warn('devinfo aim',e)}}
/* ---------- show / hide on the model ---------- */
const ST={open:false,cur:null,shown:null,grp:null,ownKey:null,skullWas:null,devWas:null,opWas:null,dhc:false};
function hideModel(){if(ST.grp){G.dev.remove(ST.grp);ST.grp.traverse(o=>{const i=PICK.indexOf(o);if(i>=0)PICK.splice(i,1);if(o.geometry&&o.isMesh)o.geometry.dispose()});ST.grp=null}
 if(ST.ownKey){try{clearDev(ST.ownKey)}catch(e){}ST.ownKey=null}
 if(ST.dhc&&typeof SKM!=='undefined'&&SKM.R){SKM.R.visible=true;ST.dhc=false}
 if(ST.skullWas!==null){try{setLayer('skull',ST.skullWas)}catch(e){}ST.skullWas=null}
 if(ST.devWas!==null){try{setLayer('dev',ST.devWas)}catch(e){}ST.devWas=null}
 if(ST.opWas!==null){try{setOpacity(ST.opWas)}catch(e){}ST.opWas=null}
 ST.shown=null;if(typeof DIRTY!=='undefined')DIRTY=true}
function showModel(id){hideModel();const d=BYID[id];if(!d||!d.d3)return;let v=null;
 ST.skullWas=G.skull.visible;ST.devWas=G.dev.visible;setLayer('skull',true);setLayer('dev',true);
 let obj=null;if(OWN[d.d3]){const o=OWN[d.d3];if(typeof DEV!=='undefined'&&DEV[o.k]){v=o.v}else{try{o.f();ST.ownKey=o.k;v=o.v}catch(e){console.warn('devinfo',e)}}obj=typeof DEV!=='undefined'?DEV[o.k]:null}
 else if(d.d3==='dhc'){if(typeof SKM!=='undefined'&&SKM.R){SKM.R.visible=false;ST.dhc=true;obj=SKM.R}v={dir:VV(-1,0.35,0.1),see:false}}
 else if(BUILD[d.d3]){const g=new THREE.Group();g.name='devinfo '+id;G.dev.add(g);ST.grp=g;obj=g;try{v=BUILD[d.d3](g)}catch(e){console.warn('devinfo',e)}}
 if(v){const op=+(document.getElementById('op')||{}).value;if(v.see&&!isNaN(op)&&op>0.3){ST.opWas=op;setOpacity(0.3)}if(v.see&&obj&&(ST.grp===obj||ST.ownKey))xray(obj);
  setTimeout(()=>aim(v,obj),40)}
 ST.shown=id;if(typeof DIRTY!=='undefined')DIRTY=true}

/* ---------- animated cutaways (devscn.js scenes 'dv-<id>' in cellview.js) ---------- */
const hasCut=id=>!!(window.CellView&&(window.CellScenes||[]).some(s=>s.id==='dv-'+id));
function openCut(id){if(!hasCut(id))return;if(isPhone()){C.style.display='none';ST.open=false}CellView.open('dv-'+id)}
/* deep parts (catheter tips, probes, leads) are drawn through the brain so they are never hidden */
function xray(obj){if(!obj)return;obj.traverse(o=>{if(!o.isMesh||!o.material||o.userData.__xr)return;const m=o.material.clone();m.depthTest=false;m.depthWrite=false;m.transparent=true;m.opacity=Math.min(m.opacity??1,.95);o.material=m;o.renderOrder=60;o.userData.__xr=1})}
/* ---------- card ---------- */
const isPhone=()=>innerWidth<=760;
const toStage=()=>{if(!isPhone())return;const g=document.querySelector('.stage');if(g){const r=g.getBoundingClientRect();if(r.top<-20||r.top>40)scrollBy({top:r.top,behavior:'smooth'})}};
const css=document.createElement('style');css.textContent=`
#devc{position:absolute;z-index:42;left:12px;top:90px;width:min(390px,calc(100% - 24px));height:min(560px,calc(100% - 110px));min-width:230px;min-height:120px;resize:both;overflow:auto;background:#0f1a22f4;color:#e6eef3;border:1px solid #2a3a46;border-radius:12px;box-shadow:0 8px 24px #0008;font-size:13px;display:none;overscroll-behavior:contain}
#devc .dh{position:sticky;top:0;background:#14222c;padding:6px 8px 6px 10px;display:flex;align-items:center;gap:6px;cursor:move;touch-action:none;border-bottom:1px solid #2a3a46;z-index:2}
#devc .dh b{flex:1;font-size:13.5px;line-height:1.25}#devc button{background:#1d2e3a;color:#e6eef3;border:1px solid #33505f;border-radius:8px;padding:4px 8px;font-size:12px;cursor:pointer;font-family:inherit}
#devc button.cut{background:#1fb6d6;color:#04151c;border-color:transparent;font-weight:700}#devc button.go{background:#ffcf3f;color:#2a1d00;border-color:transparent;font-weight:600}#devc button.on{background:#1fb6d6;color:#04151c;border-color:transparent}
#devc .db{padding:8px 11px 12px;line-height:1.45}#devc .tl{color:#bfe6f2;margin:0 0 8px}#devc .acts{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}
#devc .k{display:block;color:#8aa3b2;font-size:11px;text-transform:uppercase;letter-spacing:.05em;margin-top:9px}#devc p{margin:3px 0}
#devc .no3d{color:#8aa3b2;font-size:12px}#devc .hint{color:#7f98a6;font-size:11.5px;margin-top:12px;border-top:1px solid #22323d;padding-top:7px}
@media (max-width:760px){#devc{position:fixed;left:0!important;right:0;top:auto!important;bottom:0;width:100%!important;max-width:100%;height:50vh;z-index:2000;border-radius:14px 14px 0 0;resize:vertical;min-width:0;font-size:14px}
 #devc .dh{min-height:44px;box-sizing:border-box}#devc button{padding:6px 10px;font-size:13px}}
#devsec{margin:4px 0 6px}#devsec>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:9px 11px;border:1px solid #2d6378;border-radius:11px;background:linear-gradient(90deg,#123544,#1a2f3d);color:#e6f7fb;font-weight:600;font-size:14px}
#devsec>summary::-webkit-details-marker{display:none}#devsec>summary small{display:block;font-weight:400;color:#a9cbd6;font-size:12px}#devsec>summary .ar{margin-left:auto;transition:transform .15s}#devsec[open]>summary .ar{transform:rotate(90deg)}
#devsec .dq{width:100%;box-sizing:border-box;margin:8px 0 2px;background:#0a1319;color:#e6eef3;border:1px solid #33505f;border-radius:9px;padding:7px 10px;font-size:14px}
#devsec .dg{font-size:11.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--mute,#8aa3b2);margin:10px 2px 4px}
#devsec .dl{display:flex;flex-direction:column;gap:4px}#devsec .dl button{display:flex;gap:8px;align-items:flex-start;text-align:left;width:100%;background:#13212b;color:#dfe9ef;border:1px solid #26394a;border-radius:9px;padding:7px 9px;cursor:pointer;font:inherit;font-size:13px}
#devsec .dl button:hover,#devsec .dl button.on{border-color:#1fb6d6;background:#16303c}#devsec .dl button>span:nth-of-type(1){flex:1}#devsec .dl button i{font-style:normal;flex:none;width:20px;text-align:center}#devsec .dl button small{display:block;color:#8fa9b7;font-size:11.5px;margin-top:1px}
#devsec .d3{flex:none;margin-left:3px;font-size:10px;color:#7fe0ff;border:1px solid #2d6378;border-radius:6px;padding:0 4px;align-self:center}`;document.head.appendChild(css);
const C=document.createElement('div');C.id='devc';(document.querySelector('.stage')||document.body).appendChild(C);
function card(id){const d=BYID[id];if(!d)return;if(window.DEVWALK&&window.DEVWALK.has(id)&&window.DEVWALK.open(id))return;/* devices with their own step by step pages (devwalk.js) */ST.cur=id;const i=D.indexOf(d);const on=ST.shown===id;
 C.innerHTML=`<div class="dh"><span style="font-size:17px">${d.i}</span><b>${e$(d.n)}</b><button data-a="prev" title="Previous device" aria-label="Previous device">◀</button><button data-a="next" title="Next device" aria-label="Next device">▶</button><button data-a="x" title="Close" aria-label="Close">✕</button></div>
 <div class="db"><p class="tl">${e$(d.t)}</p><div class="acts">${hasCut(d.id)?`<button data-a="cut" class="cut">▶ Watch the cutaway</button>`:''}${window.__cut&&window.__cut.has(d.id)?`<button data-a="cut3" class="cut">🔍 Insertion cutaway (3D)</button>`:''}${window.EVDREAL&&/^(evd|ld|sdd|icp)$/.test(d.id)?`<button data-a="drain" class="cut">🔧 Problems and fixes</button>`:''}${d.d3?`<button data-a="show" class="${on?'on':'go'}">${on?'✓ On the model · Hide':'👁 Show on model'}</button>`:`<span class="no3d">${d.id==='ld'||d.id==='vns'||d.id==='sjv'?'Sits outside the head (spine or neck), so it is not on the brain model.':'Shown inside the aneurysm or stroke cases (Cases tab).'}</span>`}</div>
 ${d.s.map(([k,v])=>`<span class="k">${e$(k)}</span><p>${e$(v)}</p>`).join('')}
 <div class="hint">Device ${i+1} of ${D.length}. Learning summary: always follow local protocols and the maker's instructions. Drag the top bar to move; drag the corner (top edge on a phone) to resize.</div></div>`;
 C.style.display='block';C.scrollTop=0;ST.open=true;document.querySelectorAll('#devsec .dl button').forEach(b=>b.classList.toggle('on',b.dataset.dv===id))}
C.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a;const i=D.findIndex(d=>d.id===ST.cur);
 if(a==='x')close();else if(a==='prev'||a==='next'){const n=D[(i+(a==='next'?1:D.length-1))%D.length];if(window.DEVWALK&&window.DEVWALK.has(n.id)){card(n.id);return}if(ST.shown&&n.d3)showModel(n.id);else if(ST.shown)hideModel();card(n.id)}
 else if(a==='cut'){openCut(ST.cur)}
 else if(a==='cut3'){window.__cut&&window.__cut.open(ST.cur)}
 else if(a==='drain'){window.EVDREAL&&window.EVDREAL.open(ST.cur==='evd'?'fix':'oth')}
 else if(a==='show'){const was=ST.shown===ST.cur;was?hideModel():showModel(ST.cur);card(ST.cur);if(!was)toStage()}});
function close(){C.style.display='none';ST.open=false;hideModel();document.querySelectorAll('#devsec .dl button.on').forEach(b=>b.classList.remove('on'))}
{let dx=0,dy=0,drag=false,h0=0,y0=0;C.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.dh')||ev.target.closest('button'))return;drag=true;
  if(isPhone()){h0=C.getBoundingClientRect().height;y0=ev.clientY}else{const r=C.getBoundingClientRect(),pr=C.offsetParent.getBoundingClientRect();dx=ev.clientX-r.left+pr.left;dy=ev.clientY-r.top+pr.top}C.setPointerCapture(ev.pointerId)});
 C.addEventListener('pointermove',ev=>{if(!drag)return;if(isPhone()){C.style.height=Math.max(60,Math.min(innerHeight-40,h0+(y0-ev.clientY)))+'px';return}
  const pr=C.offsetParent.getBoundingClientRect();C.style.left=Math.max(0,Math.min(pr.width-60,ev.clientX-dx))+'px';C.style.top=Math.max(0,Math.min(pr.height-40,ev.clientY-dy))+'px'});
 C.addEventListener('pointerup',()=>drag=false);C.addEventListener('pointercancel',()=>drag=false)}

/* ---------- section in the Anatomy tab ---------- */
const pe=document.getElementById('p-explore');
if(pe){const sec=document.createElement('details');sec.id='devsec';
 sec.innerHTML=`<summary><span style="font-size:19px">🧰</span><span>Brain devices<small>${D.length} drains, monitors, shunts and implants: info cards, animated cutaways, 3D</small></span><span class="ar">▶</span></summary>
 <input class="dq" type="search" placeholder="Filter: shunt, oxygen, EEG, coil…" autocomplete="off" aria-label="Filter brain devices"><div class="dlw"></div>`;
 const list=()=>{const q=sec.querySelector('.dq').value.toLowerCase().trim().split(/\s+/).filter(Boolean);let h='';
  for(const[g,gn]of GR){const it=D.filter(d=>d.g===g&&(!q.length||SMARTFIND.test(q.join(' '),d.n+' '+d.t+' '+d.s.map(s=>s[1]).join(' '))));if(!it.length)continue;
   h+=`<div class="dg">${e$(gn)}</div><div class="dl">`+it.map(d=>`<button type="button" data-dv="${d.id}" class="${ST.cur===d.id&&ST.open?'on':''}"><i>${d.i}</i><span>${e$(d.n)}<small>${e$(d.t)}</small></span><span class="d3" title="Animated cutaway">▶</span>${d.d3?'<span class="d3" title="Can be shown on the 3D model">3D</span>':''}</button>`).join('')+'</div>'}
  sec.querySelector('.dlw').innerHTML=h||'<p class="note">Nothing matches.</p>'};
 sec.querySelector('.dq').oninput=list;list();
 sec.addEventListener('click',ev=>{const b=ev.target.closest('.dl button');if(!b)return;const id=b.dataset.dv;if(window.DEVWALK&&window.DEVWALK.has(id)&&window.DEVWALK.open(id)){toStage();return}if(BYID[id].d3)showModel(id);else hideModel();card(id);if(BYID[id].d3)toStage()});
 const anchor=[...pe.querySelectorAll('h2')].find(h=>/Show and hide/.test(h.textContent))||[...pe.querySelectorAll('h2')].find(h=>/Find a structure/.test(h.textContent));
 anchor?pe.insertBefore(sec,anchor):pe.appendChild(sec)}
/* a new case or a view reset removes the demo device */
if(typeof viewReset==='function'){const _vr=viewReset;viewReset=function(){if(ST.shown){hideModel();if(ST.open)card(ST.cur)}return _vr.apply(this,arguments)}}
window.DEVINFO={devices:D,open:card,close,show:showModel,hide:hideModel,state:ST};
})();
