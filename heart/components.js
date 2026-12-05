// Organ components for the heart simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Heart wall and pericardium': {aka:['Pericardium', 'Myocardium', 'Heart wall', 'Epicardium', 'Endocardium'], sum:'Three wall layers (endocardium, myocardium, epicardium) inside a two-layer pericardial sac with 15 to 50 mL of lubricating fluid.',
 pics:[['Cardiac muscle histology', 'cardiac muscle histology intercalated discs'], ['Pericardial effusion on echo', 'pericardial effusion echocardiography']],
 groups:[
 ['Pericardium', [
  ['Fibrous pericardium', 'Tough outer sac fused to the central tendon of the diaphragm and great vessels.', 'Anchors the heart and stops acute over-distension.', 'Cannot stretch quickly: a small, fast bleed (stab wound, post-cardiac surgery) causes tamponade.'],
  ['Parietal serous pericardium', 'Lines the inside of the fibrous sac.', 'Secretes fluid.', 'Inflamed in pericarditis: pleuritic chest pain better sitting forward, friction rub, widespread saddle ST elevation and PR depression.'],
  ['Pericardial cavity', 'Potential space with 15 to 50 mL of fluid.', 'Lets the heart beat without friction.', 'Tamponade: Beck triad (hypotension, raised JVP, muffled sounds), pulsus paradoxus over 10 mmHg, electrical alternans; treat with pericardiocentesis.', 'cardiac tamponade echo'],
  ['Transverse and oblique sinuses', 'Transverse sinus behind the aorta and pulmonary trunk; oblique sinus behind the left atrium.', 'Recesses of the pericardial cavity.', 'Surgeons pass a finger through the transverse sinus to clamp the great arteries for bypass.'],
 ]],
 ['Wall layers', [
  ['Epicardium (visceral pericardium)', 'Mesothelium over fat that holds the coronary arteries.', 'Outer heart surface; protects vessels.', 'Epicardial fat thickness tracks metabolic risk.'],
  ['Myocardium', 'Thick layer of cardiac muscle in spiral bundles; left ventricle about 1 cm, right about 3 to 5 mm.', 'Pumps blood.', 'Ischaemia spreads from subendocardium outward: subendocardial (NSTEMI) vs transmural (STEMI) infarction.', 'myocardium histology'],
  ['Endocardium', 'Endothelium and connective tissue lining chambers and valves.', 'Smooth, non-thrombogenic surface.', 'Infective endocarditis: vegetations on valves (Staph aureus, strep viridans).', 'infective endocarditis vegetation'],
  ['Fibrous skeleton', 'Four fibrous rings around the valves joined by fibrous trigones.', 'Anchors valves and insulates atria from ventricles electrically.', 'Only the AV node and bundle of His cross it; accessory pathways (WPW) bypass it.'],
 ]],
 ['Cells', [
  ['Cardiomyocytes', 'Branched, striated cells with one or two central nuclei, packed with mitochondria.', 'Contract in response to calcium released from the sarcoplasmic reticulum.', 'Release troponin I or T when injured: the key marker of myocardial infarction.', 'cardiomyocyte'],
  ['Intercalated discs', 'Step-like junctions with desmosomes and gap junctions.', 'Hold cells together and let current spread so the heart contracts as one (functional syncytium).', 'Desmosome mutations cause arrhythmogenic right ventricular cardiomyopathy.'],
  ['Sarcomere', 'Repeating unit of actin and myosin between Z lines, about 2.2 micrometres at optimum stretch.', 'Generates force; more stretch gives stronger contraction (Frank-Starling law).', 'Mutations in myosin and other sarcomere proteins cause hypertrophic cardiomyopathy.'],
  ['Cardiac fibroblasts', 'Make the collagen network.', 'Support; form scar after infarction.', 'Scar is the substrate for ventricular tachycardia; seen as late gadolinium enhancement on MRI.'],
 ]],
]},

'Chambers': {aka:['Right atrium', 'Left atrium', 'Right ventricle', 'Left ventricle', 'Chambers'], sum:'Two atria receive blood and two ventricles pump it: the right side to the lungs at low pressure, the left to the body at high pressure.',
 pics:[['Heart dissection', 'heart dissection left ventricle interior'], ['Four-chamber echo', 'apical four chamber echocardiogram']],
 groups:[
 ['Right atrium', [
  ['Sinus venarum', 'Smooth posterior part receiving the SVC, IVC and coronary sinus.', 'Collects venous return.', 'CVC tip ideally at the cavoatrial junction.'],
  ['Right auricle and pectinate muscles', 'Ridged ear-shaped pouch at the front.', 'Extra capacity.', 'Atrial flutter circuits run around the tricuspid ring.'],
  ['Crista terminalis', 'Ridge dividing the smooth and ridged parts; the SA node lies at its top.', 'Marks the sinus venosus junction.', 'Common origin of focal atrial tachycardia.'],
  ['Fossa ovalis', 'Thin depression on the septum, remnant of the foramen ovale.', 'Fetal shunt closed after birth.', 'Patent foramen ovale in about 25% of adults: paradoxical embolism (stroke). Transseptal puncture for AF ablation crosses here.', 'fossa ovalis heart'],
  ['Coronary sinus opening', 'Opening near the tricuspid valve, guarded by the Thebesian valve.', 'Returns most coronary venous blood.', 'Pacing leads for CRT go through it to the left ventricle.'],
  ['Cavotricuspid isthmus', 'Strip between IVC opening and tricuspid valve.', 'Part of the flutter circuit.', 'Ablation line here cures typical atrial flutter.'],
 ]],
 ['Right ventricle', [
  ['Trabeculae carneae', 'Coarse muscular ridges.', 'Strengthen the wall.', 'Coarse apical trabeculation helps identify the RV on echo.'],
  ['Moderator band (septomarginal trabecula)', 'Muscle band from septum to the anterior papillary muscle carrying the right bundle branch.', 'Speeds conduction to the papillary muscle.'],
  ['Papillary muscles and chordae', 'Anterior, posterior and septal papillary muscles tethering the tricuspid cusps.', 'Prevent valve prolapse.'],
  ['Infundibulum (conus arteriosus)', 'Smooth outflow tract to the pulmonary valve.', 'Outflow.', 'Narrowed in tetralogy of Fallot; source of outflow-tract VT.'],
  ['RV free wall', 'Thin (3 to 5 mm), crescent-shaped wall.', 'Pumps against low pulmonary pressure (about 25/10 mmHg).', 'Fails acutely with massive PE: dilated RV, McConnell sign, D-shaped septum; avoid over-filling and keep systemic pressure up.', 'right ventricle dilation echo pulmonary embolism'],
 ]],
 ['Left atrium', [
  ['Pulmonary vein openings', 'Four veins enter the smooth posterior wall.', 'Return oxygenated blood.', 'Sleeves of muscle in the veins trigger AF: pulmonary vein isolation is the main ablation.'],
  ['Left atrial appendage', 'Narrow finger-like pouch.', 'Reservoir.', 'Where most AF clots form (low flow): anticoagulate (CHA2DS2-VASc), or occlude with a Watchman device.', 'left atrial appendage thrombus TEE'],
  ['Atrial septum (left side)', 'Smooth with the flap valve of the foramen ovale.', 'Separates atria.', 'Atrial septal defect: fixed split S2.'],
 ]],
 ['Left ventricle', [
  ['LV free wall', 'Thick (about 10 mm), conical.', 'Generates about 120 mmHg systolic pressure.', 'Hypertrophies with hypertension and aortic stenosis; wall-motion abnormalities on echo map to coronary territories.'],
  ['Interventricular septum', 'Muscular below, a thin membranous part just below the aortic valve.', 'Separates ventricles and contracts with the LV.', 'Most VSDs are membranous; post-infarct septal rupture: new loud murmur and shock days after MI.'],
  ['Papillary muscles (anterolateral and posteromedial)', 'Two large muscles holding the mitral chordae.', 'Prevent mitral prolapse.', 'Posteromedial has single supply (often RCA): ruptures in inferior MI, causing acute severe mitral regurgitation and flash pulmonary oedema.'],
  ['LV apex', 'Points down, left and forward.', 'Apex beat at the 5th intercostal space, mid-clavicular line.', 'Displaced in dilated cardiomyopathy; apical aneurysm and thrombus after anterior MI; Takotsubo ballooning.'],
  ['LV outflow tract', 'Smooth region below the aortic valve.', 'Outflow.', 'Dynamic obstruction in hypertrophic cardiomyopathy (worse with dehydration and inotropes).'],
 ]],
]},

'Valves': {aka:['Valves', 'Mitral valve', 'Aortic valve', 'Tricuspid valve', 'Pulmonary valve', 'Heart valves'], sum:'Four one-way valves: two atrioventricular (tricuspid and mitral) held by chordae, and two semilunar (pulmonary and aortic) with pocket-shaped cusps.',
 pics:[['Heart valves from above', 'heart valves superior view'], ['Aortic valve specimen', 'aortic valve cusps specimen']],
 groups:[
 ['Atrioventricular valves', [
  ['Tricuspid valve', 'Anterior, posterior and septal leaflets; area about 7 cm².', 'Stops backflow into the right atrium.', 'Endocarditis in people who inject drugs; regurgitation with RV dilation and pacing leads.'],
  ['Mitral valve', 'Anterior and posterior leaflets; area 4 to 6 cm².', 'Stops backflow into the left atrium.', 'Mitral stenosis (rheumatic): AF, pulmonary oedema; mitral regurgitation; prolapse (late systolic click). Transcatheter edge-to-edge repair (clip).', 'mitral valve'],
  ['Annulus', 'Fibrous ring that the leaflets hang from.', 'Gives valve shape.', 'Dilates with the ventricle: functional regurgitation; mitral annular calcification in the elderly.'],
  ['Chordae tendineae', 'Collagen cords from papillary muscles to the leaflet edges.', 'Stop leaflets flipping into the atrium.', 'Chordal rupture causes a flail leaflet.', 'chordae tendineae'],
 ]],
 ['Semilunar valves', [
  ['Pulmonary valve', 'Three cusps at the top of the RV outflow tract.', 'Prevents backflow from the pulmonary artery.', 'Pulmonary stenosis in Noonan syndrome and tetralogy of Fallot.'],
  ['Aortic valve', 'Right, left and non-coronary cusps; area 3 to 4 cm².', 'Prevents backflow from the aorta.', 'Aortic stenosis (calcific or bicuspid): angina, syncope, heart failure; area under 1 cm² is severe; TAVI. Bicuspid valve in about 1 to 2% of people.', 'aortic stenosis calcified valve'],
  ['Sinuses of Valsalva', 'Three bulges in the aortic root behind the cusps; coronary arteries open from the right and left sinuses.', 'Eddies help close the valve and fill the coronaries in diastole.', 'Aneurysms of the sinus can rupture into the right heart.'],
  ['Nodule and lunule', 'Thickened centre (nodule of Arantius) and thin crescent edges of each cusp.', 'Seal the closed valve.'],
 ]],
 ['Valve tissue', [
  ['Valve layers', 'Fibrosa (collagen, outflow side), spongiosa (cushion) and ventricularis (elastic).', 'Strength with flexibility.', 'Myxomatous degeneration thickens the spongiosa (mitral prolapse); calcification starts in the fibrosa.'],
  ['Rheumatic changes', 'Leaflet thickening, commissure fusion and short thick chordae after rheumatic fever.', 'Pathology.', 'Fish-mouth mitral stenosis; secondary prophylaxis with penicillin.'],
 ]],
]},

'Conduction system': {aka:['Conduction system', 'SA node', 'AV node', 'Bundle of His', 'Purkinje fibres', 'Sinoatrial node', 'Atrioventricular node'], sum:'Specialised muscle cells that start each beat and spread it in order: SA node, atria, AV node, His bundle, bundle branches, Purkinje fibres.',
 pics:[['Purkinje fibres histology', 'purkinje fibers heart histology'], ['Normal ECG', 'normal sinus rhythm ECG']],
 groups:[
 ['Pathway', [
  ['Sinoatrial node', 'Crescent of pacemaker cells at the junction of SVC and right atrium, under the epicardium.', 'Fires 60 to 100 times a minute (funny current If, then calcium spikes).', 'Sick sinus syndrome; supplied by the RCA in about 60%: inferior MI can cause sinus bradycardia. Ivabradine blocks If.'],
  ['Internodal and Bachmann bundle', 'Preferential pathways across the right atrium and to the left atrium.', 'Carry the impulse to the AV node and left atrium (P wave).', 'Bachmann bundle block causes interatrial block (wide notched P).'],
  ['Atrioventricular node', 'In the triangle of Koch (septal right atrium near the coronary sinus).', 'Slows conduction about 0.1 s so the ventricles fill (PR interval); filters fast atrial rhythms.', 'Target of adenosine, beta-blockers, calcium-channel blockers and digoxin; AV block (1st, Mobitz I, Mobitz II, complete). Supplied by the RCA in about 85%.'],
  ['Bundle of His', 'Penetrates the fibrous skeleton into the top of the muscular septum.', 'Only normal electrical link between atria and ventricles.', 'His-bundle pacing mimics normal activation; injured in valve surgery and TAVI.'],
  ['Right bundle branch', 'Thin bundle down the septum and moderator band.', 'Activates the right ventricle.', 'RBBB: RSR\' in V1, wide S in I and V6; new RBBB can signal PE.'],
  ['Left bundle branch and fascicles', 'Wide sheet splitting into anterior and posterior fascicles.', 'Activates the left ventricle.', 'New LBBB with symptoms may be STEMI equivalent (Sgarbossa criteria); bifascicular block.'],
  ['Purkinje fibres', 'Large pale cells under the endocardium with fast conduction (2 to 4 m/s).', 'Spread excitation from apex upward so ventricles squeeze from apex to base.', 'Can fire on their own at 20 to 40/min (ventricular escape); sources of ectopy and VF triggers.', 'purkinje fibres'],
 ]],
 ['Cell electrophysiology', [
  ['Pacemaker action potential', 'Slow phase-4 depolarisation, calcium-driven upstroke, no plateau.', 'Automaticity.', 'Sympathetic tone steepens phase 4 (faster rate); vagal tone and acetylcholine flatten it.'],
  ['Ventricular action potential', 'Phases 0 (sodium in), 1, 2 (calcium plateau), 3 (potassium out), 4 (rest).', 'Long plateau prevents tetany and sets the QT interval.', 'Class I drugs block Na (wide QRS); class III block K (long QT, torsades); hyperkalaemia flattens P, peaks T and widens QRS.'],
  ['Autonomic innervation', 'Vagus to SA and AV nodes; sympathetic fibres to all of the heart.', 'Rate and contractility control.', 'Atropine blocks vagal slowing; heart transplants are denervated (atropine does not work).'],
 ]],
]},

'Coronary circulation': {aka:['Coronary arteries', 'Left main', 'LAD', 'Left anterior descending', 'Circumflex', 'Right coronary artery', 'RCA', 'Coronary sinus'], sum:'The heart takes about 5% of cardiac output through two coronary arteries that fill mostly in diastole, and drains through cardiac veins into the coronary sinus.',
 pics:[['Coronary angiogram', 'coronary angiography left coronary artery'], ['Atherosclerotic plaque', 'coronary artery atherosclerosis histology']],
 groups:[
 ['Arteries', [
  ['Left main coronary artery', 'Short trunk (1 to 2 cm) from the left aortic sinus.', 'Supplies most of the left ventricle.', 'Left main occlusion is often fatal; ST elevation in aVR with widespread depression.'],
  ['Left anterior descending (LAD)', 'In the anterior interventricular groove, giving diagonal and septal branches.', 'Front of LV, front two thirds of the septum, apex.', '"Widow maker": anterior STEMI in V1 to V4; Wellens T waves warn of critical proximal LAD stenosis.', 'left anterior descending artery angiogram'],
  ['Left circumflex', 'In the left AV groove, giving obtuse marginal branches.', 'Lateral and posterior LV.', 'Lateral STEMI (I, aVL, V5, V6) or posterior MI (ST depression V1 to V3; check V7 to V9). Often electrically silent.'],
  ['Right coronary artery', 'In the right AV groove from the right aortic sinus, giving the acute marginal and (usually) posterior descending artery.', 'Right ventricle, inferior LV, SA and AV nodes.', 'Inferior STEMI (II, III, aVF); check right-sided leads (V4R) for RV infarct: avoid nitrates, give fluids. Bradycardia and AV block.', 'right coronary artery angiogram'],
  ['Posterior descending artery and dominance', 'From the RCA in about 70% (right dominant), the circumflex in about 10%, both in the rest.', 'Inferior septum and inferior wall.'],
  ['Coronary perfusion pressure', 'Aortic diastolic pressure minus LV end-diastolic pressure.', 'LV fills mostly in diastole.', 'Tachycardia shortens diastole; hypotension and high LVEDP starve the subendocardium. Intra-aortic balloon pumps raise diastolic pressure.'],
 ]],
 ['Veins', [
  ['Great cardiac vein', 'Runs with the LAD then the circumflex into the coronary sinus.', 'Drains the left heart.'],
  ['Coronary sinus', 'Wide vein in the posterior AV groove draining into the right atrium.', 'Collects about 60% of cardiac venous blood.', 'Used for CRT leads and retrograde cardioplegia; dilated with a persistent left SVC.'],
  ['Anterior and smallest (Thebesian) cardiac veins', 'Drain straight into the right atrium or chambers.', 'Rest of venous drainage.'],
 ]],
 ['Vessel wall and disease', [
  ['Atherosclerotic plaque', 'Lipid core under a fibrous cap in the intima.', 'Pathology.', 'Thin-cap plaques rupture and trigger thrombus: acute coronary syndrome. Treat with aspirin, P2Y12 inhibitor, anticoagulant, PCI.', 'atherosclerotic plaque'],
  ['Collateral vessels', 'Small links between coronary territories that grow with chronic ischaemia.', 'Back-up supply.', 'Explain why chronic total occlusions may cause no infarct.'],
 ]],
]},

'Great vessels': {aka:['Aorta', 'Pulmonary trunk', 'Superior vena cava', 'Inferior vena cava', 'Pulmonary veins'], sum:'Vessels entering and leaving the heart: venae cavae and pulmonary veins in; pulmonary trunk and aorta out.',
 pics:[['Chest CT of great vessels', 'aortic arch CT angiography']],
 groups:[
 ['Vessels', [
  ['Ascending aorta and root', 'From the aortic valve, about 5 cm, inside the pericardium.', 'Elastic recoil keeps diastolic pressure (Windkessel).', 'Type A dissection is a surgical emergency (can cause tamponade, aortic regurgitation, coronary occlusion).'],
  ['Aortic arch and branches', 'Brachiocephalic trunk, left common carotid, left subclavian.', 'Supply head and arms.', 'Unequal arm pressures suggest dissection or subclavian stenosis.'],
  ['Pulmonary trunk', 'From the RV, splitting under the arch into right and left pulmonary arteries.', 'Carries deoxygenated blood to the lungs.', 'Saddle pulmonary embolus lodges at the bifurcation.'],
  ['Ligamentum arteriosum', 'Remnant of the ductus arteriosus joining the pulmonary trunk to the arch.', 'Fetal shunt closed after birth.', 'Patent ductus: continuous machinery murmur. The left recurrent laryngeal nerve hooks around it.'],
  ['Superior vena cava', 'Formed by the brachiocephalic veins, enters the right atrium.', 'Returns blood from head and arms.', 'SVC obstruction (lung cancer, lymphoma, catheters): facial swelling, distended neck veins.'],
  ['Inferior vena cava', 'Pierces the diaphragm at T8, enters the right atrium.', 'Returns blood from below the diaphragm.', 'IVC size and collapse on ultrasound guide fluid status (with caution in ventilated patients).', 'inferior vena cava ultrasound'],
  ['Pulmonary veins', 'Two from each lung into the left atrium.', 'Return oxygenated blood.', 'Anomalous pulmonary venous return; AF ablation target.'],
 ]],
]},
};
