// Over-time stages: obstruction and ischaemia, inflammation and infection. Format in timeline.js.
// Gut fx types: 1 dilate, 2 inflame, 3 ischaemia (purple, then black as amt nears 1), 4 blood, 5 tumour, 6 narrow, 7 melena, 8 gas.
const S = (t, h, d, o = {}) => ({t, h, d, ...o});
const U = (t, h, d, o = {}) => ({t, h, d, br:'u', ...o});
const T = (t, h, d, o = {}) => ({t, h, d, br:'t', ...o});
const AIR = {t:'air', key:'Free air under the diaphragm'};

export const TL4 = {
  // ---------------- obstruction and ischaemia ----------------
  sbo:{st:[
    S('Years before', 'Adhesions after surgery', 'Fibrous bands form after any abdominal operation (here an appendicectomy). They cause about 60% of small bowel obstructions.', {k:0, show:['Adhesion band (transition point)'], fx:[], peri:0.6, cam:'sb', w:'A band crosses the distal ileum; the bowel is normal calibre.'}),
    S('Hour 0', 'A loop kinks under the band', 'Gas and fluid build up above the transition point. Peristalsis speeds up to push past it: colicky pain and high-pitched, tinkling bowel sounds.', {k:0.3, peri:2.4, fx:[{from:'d1', to:0.56, type:1, amt:0.35}, {from:0.56, to:0.565, type:6, amt:1}], w:'Watch the loops above the band start to dilate and squeeze harder.'}),
    S('Hours 6 to 12', 'Distension and vomiting', 'The bowel secretes rather than absorbs: litres of fluid sit in the lumen (third space). Vomiting loses H+, Cl- and K+ (hypochloraemic, hypokalaemic metabolic alkalosis). Downstream, the colon empties and collapses.', {k:0.7, peri:2.2, v:{hr:96}, lab:{K:'3.4', Cl:'98', HCO3:'28'}}),
    S('Arrival (24 h)', 'Complete obstruction', 'Distended, tympanic abdomen; no flatus. CT shows dilated loops over 3 cm, a transition point and collapsed distal bowel.', {k:1, cam:'close'}),
    U('Hours 36 to 48', 'Strangulation', 'Rising wall tension compresses veins first, then arteries: the trapped loop congests, turns purple and dies. Pain becomes constant, fever, tachycardia, rising lactate and peritonism.', {k:1.2, fx:[{from:'d1', to:0.56, type:1, amt:1.4}, {from:0.56, to:0.565, type:6, amt:1}, {from:0.565, to:'rec', type:6, amt:0.3}, {from:0.52, to:0.56, type:3, amt:0.7}], peri:0.6, v:{hr:126, sbp:98, dbp:56, t:38.4}, lab:{Lactate:'4.2', WBC:'19'}, w:'The loop just above the band turns dusky purple.'}),
    U('Day 3', 'Gangrene and perforation', 'The dead segment perforates: faecal peritonitis and septic shock.', {k:1.3, fx:[{from:'d1', to:0.56, type:1, amt:1.4}, {from:0.56, to:0.565, type:6, amt:1}, {from:0.52, to:0.56, type:3, amt:1}], add:[AIR], peri:0, v:{hr:142, sbp:78, dbp:42, rr:30, t:39.2}, lab:{Lactate:'7.0', WBC:'26'}, w:'The segment is black and free air sits under the diaphragm.'}),
    T('Hours 1 to 2', 'Drip and suck', 'NPO, nasogastric tube to decompress, IV fluids replacing the losses, correct potassium. Water-soluble contrast (Gastrografin) is diagnostic and can be therapeutic: contrast in the colon by 24 h predicts resolution.', {k:0.8, dev:['ngt'], peri:1.4, v:{hr:88}, lab:{K:'4.0'}}),
    T('Day 2 to 3', 'Resolves (about 70%)', 'Most adhesive obstructions settle without surgery. Surgery (adhesiolysis) for strangulation signs or failure to resolve within about 72 hours.', {k:0.1, dev:[], peri:0.7, fx:[], v:{hr:76}}),
  ]},

  volv:{st:[
    S('Years', 'Long redundant sigmoid', 'Chronic constipation, older age, institutional living: a long sigmoid on a narrow mesentery.', {k:0, show:[], fx:[], cam:'col'}),
    S('Hour 0', 'The loop twists on its mesentery', 'Twisting over 180 degrees closes both ends (closed loop) and kinks the sigmoid vessels.', {k:0.4, show:['Volvulus twist'], fx:[{from:'sig', to:0.95, type:1, amt:1.4}, {from:0.95, to:0.955, type:6, amt:1}], w:'The sigmoid twists and starts to balloon.'}),
    S('Arrival', 'Coffee-bean sign', 'Massive distension, constipation. X-ray: a huge inverted U loop rising from the pelvis.', {k:1, cam:'close'}),
    U('Day 1 to 2', 'Ischaemia and perforation', 'Closed-loop pressure plus a twisted mesentery: gangrene and perforation.', {k:1.1, fx:[{from:'sig', to:0.95, type:1, amt:3.4}, {from:'caecum', to:'sig', type:1, amt:1}, {from:0.95, to:0.955, type:6, amt:1}, {from:'sig', to:0.95, type:3, amt:0.9}], add:[AIR], v:{hr:132, sbp:84, t:38.8}, lab:{Lactate:'5.4'}}),
    T('Hour 4', 'Endoscopic detorsion', 'Flexible sigmoidoscopy untwists the loop and a rectal tube is left in place.', {k:0.3, show:[], dev:['rtube'], fx:[{from:'sig', to:0.95, type:1, amt:0.6}]}),
    T('Same admission', 'Elective sigmoid colectomy', 'Recurrence after detorsion alone is about 60%, so resect.', {k:0, show:[], dev:[], fx:[]}),
  ]},

  ogilvie:{st:[
    S('Day 0', 'Surgery or severe illness', 'Hip surgery, caesarean section, sepsis, opioids, low potassium and magnesium.', {k:0, fx:[], peri:0.6, cam:'col'}),
    S('Day 2 to 3', 'Colonic autonomic imbalance', 'Sympathetic excess and lost parasympathetic tone: the colon dilates with no mechanical block.', {k:0.5, peri:0.2, w:'The caecum and right colon balloon.'}),
    S('Arrival', 'Pseudo-obstruction', 'Massive distension; the caecum over 10 to 12 cm risks perforation (Laplace: wall tension rises with diameter).', {k:1, cam:'close'}),
    U('Days', 'Caecal perforation', 'Ischaemia then perforation of the caecum.', {k:1.2, fx:[{from:'caecum', to:'sf', type:1, amt:3}, {from:'sf', to:'sig', type:1, amt:1.4}, {from:'caecum', to:'asc', type:3, amt:0.7}], add:[AIR], v:{hr:124, sbp:92, t:38.6}}),
    T('24 to 48 hours', 'Conservative', 'Stop opioids and anticholinergics, correct K and Mg, NPO, NG and rectal tube, mobilise.', {k:0.8, dev:['ngt', 'rtube']}),
    T('If no response', 'Neostigmine', 'Neostigmine 2 mg IV on a cardiac monitor (bradycardia risk; atropine ready) usually decompresses within minutes. Colonoscopic decompression next.', {k:0.1, dev:[], fx:[], peri:0.7}),
  ]},

  ami:{st:[
    S('Before', 'Atrial fibrillation', 'A clot forms in the left atrial appendage.', {k:0, show:[], fx:[], cam:'sma', v:{hr:110}}),
    S('Minute 0', 'Embolus lodges in the SMA', 'The clot lodges a few cm past the origin (sparing the first jejunal branches and middle colic). Sudden severe pain out of proportion to a soft abdomen.', {k:0.2, fx:[{from:0.29, to:'tc', type:3, amt:0.25}], v:{hr:124}, lab:{Lactate:'1.4'}, w:'The bowel from jejunum to transverse colon starts to go pale-dusky.'}),
    S('Hours 1 to 6', 'Mucosal ischaemia', 'The mucosa dies first (it has the highest demand). Lactate may still be normal: a normal lactate does not exclude AMI.', {k:0.6, fx:[{from:0.29, to:'tc', type:3, amt:0.55}]}),
    S('Arrival', 'CT angiogram: SMA cut-off', 'Bowel wall thinning, poor enhancement.', {k:1, cam:'close'}),
    U('Hours 12 to 24', 'Transmural infarction', 'The wall dies through all layers: peritonitis, bloody diarrhoea, septic shock. Mortality over 60 to 80%.', {k:1.2, fx:[{from:0.29, to:'tc', type:3, amt:1}], add:[AIR], v:{hr:146, sbp:78, dbp:40, t:38.6}, lab:{Lactate:'8.8', pH:'7.14'}, w:'The bowel turns black.'}),
    T('Hour 2', 'Heparin and revascularisation', 'Heparin now, then embolectomy (open or endovascular) and second-look laparotomy to resect dead bowel.', {k:0.4, show:[], fx:[{from:0.29, to:'tc', type:3, amt:0.3}], v:{hr:96}}),
    T('Day 2', 'Second look', 'Viable bowel recovers pink colour; anticoagulate long term.', {k:0, show:[], fx:[], v:{hr:84}}),
  ]},

  hernia:{st:[
    S('Months', 'Reducible inguinal hernia', 'A groin lump that appears on standing or coughing and slides back. Indirect hernias pass through the deep ring, lateral to the inferior epigastric vessels; direct ones push through Hesselbach triangle.', {k:0.2, show:[], fx:[], cam:'groin'}),
    S('Hour 0', 'Incarceration', 'A loop of small bowel slips through a narrow neck and swells, so it cannot return. Obstruction starts: colicky pain and vomiting.', {k:0.5, fx:[{from:'d1', to:0.6, type:1, amt:0.4}], w:'Loops above the groin start to dilate.'}),
    S('Hours 4 to 6', 'Strangulation begins', 'The neck squeezes the veins first: the trapped loop congests and swells, which tightens the neck further until arterial inflow stops.', {k:0.8, v:{hr:104}}),
    S('Arrival', 'Strangulated hernia', 'A tense, tender, red, irreducible lump with signs of obstruction, fever and a rising lactate.', {k:1, cam:'close'}),
    U('Hours 6 to 12', 'Gangrene and perforation', 'The dead loop perforates into the sac or abdomen: peritonitis and septic shock.', {k:1.3, fx:[{from:'d1', to:0.6, type:1, amt:1.3}, {from:0.56, to:0.6, type:3, amt:1}], v:{hr:134, sbp:88, dbp:48, t:38.8}, lab:{Lactate:'5.4', WBC:'21'}}),
    T('Within hours', 'Emergency repair', 'Analgesia, fluids, NG tube, antibiotics, then surgery: open the sac, assess the bowel (resect if dead) and repair the defect. Do not force reduction of a strangulated hernia: dead bowel would be pushed back into the abdomen.', {k:0, show:[], fx:[], v:{hr:80, t:37}}),
  ]},

  acs:{st:[
    S('Day 0', 'Massive resuscitation', 'Trauma, burns, pancreatitis or ruptured aneurysm treated with many litres of crystalloid.', {k:0.3, cam:'abd'}),
    S('Day 1', 'Bowel oedema and ascites', 'Leaky capillaries swell the bowel wall and fill the abdomen; the abdominal wall is stiff. Intra-abdominal pressure (normally under 7 mmHg) climbs.', {k:0.7, w:'The bowel swells and fluid collects.'}),
    S('Arrival', 'Abdominal compartment syndrome', 'Bladder pressure over 20 mmHg with new organ failure: high peak airway pressures and hypoxia (diaphragm pushed up), oliguria (renal vein compression), low cardiac output (IVC compression).', {k:1}),
    U('Hours', 'Multiorgan failure', 'Abdominal perfusion pressure (MAP minus IAP) falls below 60: gut ischaemia, kidney failure, cardiovascular collapse.', {k:1.2, v:{hr:140, sbp:74, dbp:40, spo2:84}, lab:{'Bladder pressure':'34 mmHg', Lactate:'7.2'}}),
    T('Hour 1', 'Lower the pressure', 'Sedation and paralysis to relax the abdominal wall, NG and rectal tubes, drain ascites, stop over-resuscitation, diurese if possible.', {k:0.7, dev:['ngt', 'para'], asc:0.3}),
    T('If no better', 'Decompressive laparotomy', 'Open the abdomen and leave it temporarily open; organ function usually improves immediately.', {k:0.3, dev:[], asc:0.1, v:{hr:96, sbp:112, spo2:96}}),
  ]},

  cvolv:{st:[
    S('Since birth', 'Mobile caecum', 'In about 10 to 20% of people the caecum and ascending colon are not fixed to the back wall, so they can rotate.', {k:0, show:[], fx:[], cam:'col'}),
    S('Hour 0', 'The caecum twists', 'It rotates on its mesentery (axial) or folds upward (caecal bascule) and flips toward the left upper quadrant.', {k:0.5, show:['Twisted caecal mesentery'], w:'The caecum balloons and twists.'}),
    S('Arrival', 'Closed-loop obstruction', 'Distension, colicky pain, vomiting; X-ray shows a "kidney bean" or "coffee bean" caecum in the left upper quadrant with dilated small bowel.', {k:1, cam:'close'}),
    U('Day 1', 'Gangrene and perforation', 'The twisted ileocolic vessels and closed-loop pressure kill the caecal wall; it perforates.', {k:1.1, fx:[{from:0.655, to:0.72, type:1, amt:2.2}, {from:0.27, to:0.65, type:1, amt:0.9}, {from:0.655, to:0.72, type:3, amt:0.9}], add:[AIR], v:{hr:134, sbp:86, t:38.8}, lab:{Lactate:'5.2'}}),
    T('Treatment', 'Right hemicolectomy', 'Unlike sigmoid volvulus, endoscopic detorsion rarely works and the risk of ischaemia is high: right hemicolectomy (primary anastomosis if stable, ileostomy if not).', {k:0, show:[], fx:[]}),
  ]},

  intus:{st:[
    S('Months', 'A lead point', 'In adults about 90% have a lead point: lipoma, GIST, adenocarcinoma, lymphoma, Meckel diverticulum or metastatic melanoma.', {k:0, fx:[], grow:{'Lead-point tumour':0.6}, cam:'col'}),
    S('Hour 0', 'Telescoping', 'Peristalsis grabs the tumour and pulls it, with its bowel (intussusceptum), into the next segment (intussuscipiens), here ileum into colon.', {k:0.5, w:'The ileum is drawn into the colon.'}),
    S('Arrival', 'Subacute obstruction', 'Adults usually have vague intermittent pain and obstruction rather than the childhood triad. CT: target or "doughnut" sign.', {k:1, cam:'close'}),
    U('Days', 'Strangulation of the inner loop', 'Its mesentery is dragged in and compressed: venous congestion, bleeding ("redcurrant jelly" stool), then necrosis.', {k:1.4, fx:[{from:0.36, to:0.64, type:1, amt:1.5}, {from:0.64, to:0.67, type:3, amt:0.95}], v:{hr:122, t:38.2}, lab:{Lactate:'3.8'}}),
    T('Treatment', 'Resection', 'Adults need surgical resection without reducing first (a malignant lead point is common). Children: air or contrast enema reduction usually works.', {k:0, show:[], fx:[]}),
  ]},

  lbo:{st:[
    S('Months', 'Sigmoid cancer grows', 'An annular "apple core" adenocarcinoma slowly narrows the lumen; left-sided stool is formed, so it obstructs earlier than right-sided cancers.', {k:0.3, grow:{'Obstructing sigmoid cancer':0.6}, fx:[{from:0.92, to:0.935, type:5, amt:0.6}], cam:'col'}),
    S('Weeks', 'Change in bowel habit', 'Thinner stools, alternating constipation and diarrhoea, dark blood mixed with stool, anaemia.', {k:0.6, w:'The colon above the tumour starts to dilate.'}),
    S('Arrival', 'Large bowel obstruction', 'Distension, no stool or flatus, late vomiting. With a competent ileocaecal valve it is a closed loop: the caecum, the widest part, dilates most (Laplace).', {k:1, cam:'close'}),
    U('Days', 'Caecal perforation', 'A caecum over 12 cm stretches thin, becomes ischaemic and splits: faecal peritonitis.', {k:1.2, fx:[{from:0.92, to:0.935, type:5, amt:1}, {from:0.665, to:0.92, type:1, amt:2.2}, {from:0.665, to:0.7, type:3, amt:0.8}], add:[AIR], v:{hr:130, sbp:90, t:38.6}, lab:{Lactate:'4.8'}}),
    T('Treatment', 'Resection or stent', 'Resuscitate, CT staging. Hartmann procedure (resection with end colostomy) or resection with anastomosis; a colonic stent can bridge to an elective, staged operation.', {k:0.2, show:[], fx:[]}),
  ]},

  pneumat:{st:[
    S('Hour 0', 'Ischaemic bowel', 'Mesenteric ischaemia damages the mucosa and breaks the barrier.', {k:0.3, fx:[{from:0.55, to:0.65, type:3, amt:0.4}], cam:'sb'}),
    S('Hours 6 to 12', 'Gas enters the wall', 'Gas-forming bacteria invade the injured wall, and luminal gas is pushed in under pressure (pneumatosis intestinalis). It tracks into mesenteric veins and up to the liver.', {k:0.6, w:'The ileum turns dusky and gas-streaked.'}),
    S('Arrival', 'Pneumatosis and portal venous gas', 'Branching gas reaching the liver periphery (unlike pneumobilia, which stays central). With acidosis and a high lactate this means dead bowel.', {k:1, cam:'close'}),
    U('Hours', 'Perforation and death', 'Transmural necrosis perforates; mortality is very high.', {k:1.2, fx:[{from:0.55, to:0.65, type:3, amt:1}, {from:0.55, to:0.65, type:8, amt:0.8}], add:[AIR], v:{hr:146, sbp:70}, lab:{Lactate:'9.6', pH:'7.1'}}),
    T('Treatment', 'Laparotomy', 'Benign pneumatosis exists (COPD, steroids, chemotherapy, with a well patient and normal lactate), but with shock and acidosis: resuscitate, antibiotics, and operate to resect dead bowel.', {k:0, fx:[]}),
  ]},

  gvolv:{st:[
    S('Years', 'Paraoesophageal hernia', 'A large hiatus hernia lets the stomach ride up into the chest; its ligaments (gastrohepatic, gastrosplenic, gastrocolic) are lax.', {k:0, show:[], fx:[], cam:'sto'}),
    S('Hour 0', 'The stomach twists', 'Organoaxial (long axis, most common in adults with hiatus hernia) or mesenteroaxial rotation over 180 degrees closes both the cardia and the pylorus.', {k:0.5, show:['Twisted stomach'], fx:[{from:0.1, to:0.18, type:1, amt:0.8}], w:'The stomach twists and balloons.'}),
    S('Arrival', 'Borchardt triad', 'Severe epigastric pain, unproductive retching and inability to pass an NG tube. Chest X-ray: a gas-filled viscus behind the heart.', {k:1, cam:'close'}),
    U('Hours', 'Gastric necrosis', 'Closed-loop distension and twisted vessels strangulate the stomach: necrosis, perforation, shock. Mortality is high.', {k:1.3, fx:[{from:0.1, to:0.18, type:1, amt:1.8}, {from:0.11, to:0.17, type:3, amt:0.95}], v:{hr:142, sbp:84, dbp:44, t:38.6}, lab:{Lactate:'6.0'}, w:'The stomach wall turns black.'}),
    T('Hour 1', 'Decompress', 'Try a gentle NG tube or endoscopic decompression and detorsion as a bridge.', {k:0.7, dev:['ngt'], fx:[{from:0.1, to:0.18, type:1, amt:0.9}, {from:0.11, to:0.17, type:3, amt:0.2}]}),
    T('Surgery', 'Reduce, repair, gastropexy', 'Reduce the stomach, resect any necrosis, repair the hiatus and fix the stomach to the abdominal wall (gastropexy) or a fundoplication.', {k:0, show:[], dev:[], fx:[]}),
  ]},

  goo:{st:[
    S('Years', 'Pyloric scarring', 'Repeated pyloric channel ulcers heal with fibrosis; in older adults antral or pancreatic cancer is now the commonest cause.', {k:0.2, cam:'sto'}),
    S('Weeks', 'Vomiting undigested food', 'Non-bilious vomiting of food eaten hours before, early satiety, weight loss. A succussion splash 4 hours after eating. The stomach dilates.', {k:0.6, w:'The stomach dilates above the narrow pylorus.'}),
    S('Arrival', 'Metabolic alkalosis', 'Vomiting loses HCl: hypochloraemic metabolic alkalosis. Volume loss activates aldosterone, so the kidney holds Na+ by wasting K+ and H+ (hypokalaemia and paradoxical aciduria). Urine Cl under 20 confirms the saline-responsive type.', {k:1, cam:'close'}),
    U('Later', 'Severe dehydration and malnutrition', 'Kidney injury, arrhythmias from low potassium, aspiration of stomach contents.', {k:1.3, v:{hr:118, sbp:92}, lab:{K:'2.2', HCO3:'44', Cr:'2.4'}}),
    T('Day 1 to 2', 'Saline with KCl, NG decompression', 'Normal saline with potassium corrects the alkalosis (chloride is the key). NG decompression for several days lets the stomach regain tone. IV PPI.', {k:0.4, dev:['ngt'], lab:{K:'3.8', HCO3:'27', Cl:'99'}}),
    T('Then', 'Find and fix the cause', 'Endoscopy with biopsy; balloon dilation for benign stenosis, stent or gastrojejunostomy for malignant obstruction.', {k:0.2, dev:[]}),
  ]},

  carcinoid:{st:[
    S('Years before', 'A small ileal tumour', 'Enterochromaffin cells in the distal ileum form a slow-growing neuroendocrine tumour. Serotonin made by the tumour goes to the liver in portal blood and is broken down: no symptoms yet.', {k:0.3, show:['Ileal neuroendocrine tumour'], grow:{'Ileal neuroendocrine tumour':0.6}, fx:[{from:0.624, to:0.636, type:5, amt:0.5}], cam:'sb'}),
    S('Years', 'Mesenteric fibrosis', 'Serotonin drives a dense desmoplastic reaction in the mesentery: the bowel kinks, giving intermittent obstruction and mesenteric ischaemia.', {k:0.6, show:['Ileal neuroendocrine tumour']}),
    S('Arrival', 'Liver metastases: carcinoid syndrome', 'Hepatic metastases release serotonin straight into the systemic veins: flushing, watery diarrhoea, wheeze, and right-sided valve fibrosis (tricuspid regurgitation, pulmonary stenosis). Niacin deficiency (pellagra) can follow.', {k:1, cam:'liv'}),
    U('Later', 'Carcinoid crisis and heart failure', 'Surgery, anaesthesia or tumour handling can trigger a crisis: flushing, bronchospasm, hypotension. Right heart failure from valve disease.', {k:1.2, grow:{'Liver metastases':1.4}, v:{hr:124, sbp:82}}),
    T('Treatment', 'Somatostatin analogue and surgery', 'Octreotide or lanreotide controls symptoms and slows growth (octreotide cover before any procedure). Resect the primary and mesenteric nodes; liver-directed therapy and PRRT (Lu-177 DOTATATE) for metastases.', {k:0.6, grow:{'Liver metastases':0.7}}),
  ]},

  nomi:{st:[
    S('Day 0', 'Low cardiac output', 'Cardiogenic shock after an MI, high-dose vasopressors, digoxin, dialysis or cardiac surgery.', {k:0, cam:'sma', v:{hr:112, sbp:86, dbp:50}}),
    S('Hours 6 to 24', 'Mesenteric vasospasm', 'The body diverts blood from the gut to the heart and brain; the SMA branches spasm though they are open.', {k:0.5, w:'The small bowel and right colon turn patchy and dusky.'}),
    S('Arrival', 'Diffuse patchy ischaemia', 'Often sedated, so pain is missed: unexplained rising lactate, distension, GI bleeding. Angiography shows "string of sausages" narrowing.', {k:1, cam:'close'}),
    U('Hours', 'Patchy infarction', 'Non-contiguous segments die; mortality over 50%.', {k:1.4, fx:[{from:0.29, to:'tc', type:3, amt:1}], add:[AIR], v:{hr:136, sbp:72, dbp:40}, lab:{Lactate:'9.2'}}),
    T('Treatment', 'Improve flow, relax the spasm', 'Optimise cardiac output, minimise vasopressors (vasopressin is worst for the gut), intra-arterial papaverine via angiography, resect dead bowel.', {k:0.3, v:{hr:98, sbp:104}}),
  ]},

  // ---------------- inflammation and infection ----------------
  appy:{st:[
    S('Hour 0', 'The lumen blocks', 'A faecolith (adults) or lymphoid hyperplasia (children) blocks the appendix. Mucus keeps being secreted behind the block.', {k:0.2, show:[], fx:[{from:0.655, to:0.672, type:2, amt:0.1}], cam:'app', v:{hr:82, t:37}}),
    S('Hours 4 to 12', 'Distension: visceral pain', 'Rising pressure stretches the wall. Visceral fibres (T10) give vague periumbilical pain, anorexia and nausea. Bacteria multiply.', {k:0.5, show:['Inflamed appendix'], v:{hr:92, t:37.5}, w:'The appendix swells and reddens.'}),
    S('Arrival (24 h)', 'Localised RLQ pain', 'The inflamed appendix touches the parietal peritoneum: sharp pain shifts to McBurney point, rebound, Rovsing and psoas signs, low fever.', {k:1, cam:'close'}),
    U('36 to 48 hours', 'Gangrene and perforation', 'Venous then arterial compromise kills the wall; perforation risk rises sharply after 36 hours.', {k:1.3, fx:[{from:0.655, to:0.672, type:3, amt:0.9}], add:[{t:'abscess', at:'app', off:[0.8, -0.6, 0.6], s:[1.3, 1.1, 1.1], key:'Appendix abscess'}], v:{hr:124, t:39}, lab:{WBC:'21', CRP:'240'}}),
    U('Day 3', 'Generalised peritonitis', 'Pus spreads through the abdomen: rigid abdomen, septic shock.', {k:1.5, fx:[{from:0.655, to:0.672, type:3, amt:1}, {from:0.4, to:0.8, type:2, amt:0.5}], add:[{t:'abscess', at:'app', off:[0.8, -0.6, 0.6], s:[1.3, 1.1, 1.1], key:'Appendix abscess'}], v:{hr:138, sbp:86, dbp:46, t:39.6}}),
    T('Hours 2 to 12', 'Antibiotics and appendicectomy', 'IV antibiotics and laparoscopic appendicectomy. Antibiotics alone work for selected uncomplicated cases (about 30% recur within 5 years); a contained abscess is drained first.', {k:0, show:[], fx:[], hide:['app'], v:{hr:78, t:37}}),
  ]},

  diverticulitis:{st:[
    S('Years', 'Diverticulosis', 'Pulsion diverticula in the sigmoid.', {k:0, show:[], fx:[], cam:'col'}),
    S('Day 0', 'Micro-perforation', 'Stool impacts a diverticulum; the thin wall erodes and a micro-perforation inflames the pericolic fat.', {k:0.5, show:[], fx:[{from:0.91, to:0.945, type:2, amt:0.5}], v:{t:37.8}, w:'The sigmoid reddens.'}),
    S('Arrival', 'Abscess (Hinchey I to II)', 'LLQ pain, fever, high WBC. CT: thick sigmoid with a pericolic abscess.', {k:1, cam:'close'}),
    U('Days', 'Purulent then faecal peritonitis', 'Hinchey III (pus) then IV (faeces) in the abdomen: septic shock. Later: fistula to the bladder (pneumaturia) or stricture.', {k:1.3, grow:{'Pericolic abscess':1.4}, add:[AIR], v:{hr:132, sbp:86, t:39.4}}),
    T('Day 1', 'Antibiotics and drain', 'IV antibiotics; abscesses over 3 to 4 cm are drained percutaneously.', {k:0.6, grow:{'Pericolic abscess':0.5}, dev:['pdrain'], v:{hr:90, t:37.4}}),
    T('6 weeks', 'Colonoscopy, consider resection', 'Colonoscopy to exclude cancer after complicated diverticulitis; elective sigmoid resection for recurrent or complicated disease.', {k:0, show:[], dev:[], fx:[]}),
  ]},

  perf:{st:[
    S('Weeks before', 'Anterior duodenal ulcer', 'NSAIDs or H. pylori.', {k:0.2, show:[], add:[{t:'ulcer', at:'d1', off:[0, 0.3, 1.1], n:[0, 0, 1], r:0.4, key:'Anterior ulcer'}], fx:[], cam:'duo'}),
    S('Minute 0', 'The ulcer perforates', 'Acid and bile pour into the peritoneal cavity: sudden, severe, generalised pain. Chemical peritonitis first.', {k:0.6, show:['Perforation']}),
    S('Arrival (6 h)', 'Peritonitis and free air', 'Board-like rigid abdomen; erect CXR or CT shows free air under the diaphragm.', {k:1, cam:'close'}),
    U('12 to 24 h', 'Bacterial peritonitis and septic shock', 'Bacterial infection follows the chemical injury. Delay over 24 hours multiplies mortality.', {k:1.4, v:{hr:140, sbp:78, t:39.2}, lab:{Lactate:'5.6'}}),
    T('Within hours', 'Surgical repair', 'Resuscitate, antibiotics, PPI, NG tube, then laparoscopic omental (Graham) patch. Eradicate H. pylori and stop NSAIDs.', {k:0.2, show:[], dev:['ngt'], v:{hr:92}}),
  ]},

  cdi:{st:[
    S('Week -2', 'Antibiotics', 'Clindamycin, fluoroquinolones or cephalosporins wipe out normal colonic flora.', {k:0, cam:'col'}),
    S('Day -3', 'C. difficile toxins', 'Toxins A and B inactivate Rho GTPases: colonocytes die, neutrophils pour in, pseudomembranes form. Watery diarrhoea.', {k:0.4, peri:0.6}),
    S('Arrival', 'Fulminant colitis', 'WBC over 15, creatinine over 1.5; ileus (diarrhoea may stop), toxic megacolon.', {k:1, cam:'close'}),
    U('Hours', 'Perforation and death', 'Toxic megacolon perforates.', {k:1.2, fx:[{from:'caecum', to:'rec', type:2, amt:1}, {from:'caecum', to:'sf', type:1, amt:2.4}, {from:'caecum', to:'tc', type:3, amt:0.7}], add:[AIR], v:{hr:146, sbp:70}}),
    T('Hour 1', 'Oral vancomycin plus IV metronidazole', 'High-dose oral (and rectal if ileus) vancomycin, IV metronidazole. Surgical consult: subtotal colectomy or loop ileostomy with lavage if worsening.', {k:0.6}),
    T('Weeks', 'Recovery', 'Stop the offending antibiotic. Faecal microbiota transplant for recurrence.', {k:0}),
  ]},

  asuc:{st:[
    S('Months', 'Ulcerative colitis', 'Continuous mucosal inflammation spreading from the rectum upward; bloody diarrhoea with urgency.', {k:0.4, cam:'col'}),
    S('Arrival', 'Acute severe colitis', 'Truelove and Witts: 6 or more bloody stools a day plus one of HR over 90, temperature over 37.8, Hb under 10.5 or ESR over 30. Check for C. difficile and CMV.', {k:1, cam:'close'}),
    U('Days', 'Toxic megacolon', 'Inflammation goes through all layers and paralyses the muscle: transverse colon over 6 cm, systemic toxicity, perforation risk.', {k:1.2, fx:[{from:'caecum', to:'anus', type:2, amt:1}, {from:'tc', to:'sf', type:1, amt:2}], v:{hr:132, t:39}, lab:{CRP:'180', Alb:'2.2'}}),
    T('Day 1 to 3', 'IV steroids', 'IV methylprednisolone or hydrocortisone, VTE prophylaxis (high clot risk), fluids, stop opioids and anticholinergics.', {k:0.7, v:{hr:92}}),
    T('Day 3', 'Rescue or colectomy', 'Over 8 stools or CRP over 45 with 3 to 8 stools on day 3 predicts colectomy: rescue with infliximab or ciclosporin, or subtotal colectomy with ileostomy.', {k:0.2, v:{hr:80}}),
  ]},

  crohn:{st:[
    S('Years before', 'Barrier and immune defect', 'Genes (NOD2), smoking and the microbiome drive a Th1/Th17 response. Inflammation is transmural and patchy (skip lesions), most often the terminal ileum.', {k:0.3, fx:[{from:0.6, to:0.645, type:2, amt:0.3}], cam:'sb'}),
    S('Months', 'Active ileitis', 'Cobblestone mucosa, deep fissuring ulcers and non-caseating granulomas. Crampy RLQ pain, diarrhoea, weight loss.', {k:0.6, w:'The terminal ileum reddens and thickens.'}),
    S('Now', 'Narrowing with upstream dilatation', 'Inflammation plus early fibrosis narrows the ileum ("string sign"). Terminal ileal disease causes B12 deficiency and bile acid diarrhoea; gallstones and oxalate kidney stones follow.', {k:1, cam:'close'}),
    U('Years', 'Fibrostenosis, fistulae, abscess', 'Transmural inflammation burrows into neighbouring loops, bladder, skin or forms an abscess; fibrotic strictures obstruct.', {k:1.4, fx:[{from:0.6, to:0.645, type:2, amt:0.9}, {from:0.64, to:0.645, type:6, amt:1}, {from:0.5, to:0.6, type:1, amt:0.9}], add:[{t:'abscess', at:'ti', off:[0.6, -0.8, 0.8], s:[1.1, 1, 1], key:'Ileal abscess'}], v:{hr:110, t:38.6}}),
    T('Months', 'Induce and maintain remission', 'Stop smoking. Steroids or budesonide to induce; biologics (anti-TNF, ustekinumab, vedolizumab, risankizumab) with or without an immunomodulator to maintain. Treat to mucosal healing.', {k:0.3}),
    T('If fibrotic', 'Resect or dilate', 'Short fibrotic strictures: endoscopic balloon dilation or limited ileocaecal resection or strictureplasty. Disease often recurs at the anastomosis, so keep the biologic.', {k:0.1}),
  ]},

  coeliac:{st:[
    S('Exposure', 'Gluten meets a susceptible gut', 'HLA-DQ2 or DQ8. Tissue transglutaminase deamidates gliadin, which then binds DQ2/DQ8 tightly and activates T cells.', {k:0.2, cam:'duo'}),
    S('Months to years', 'Villous atrophy', 'Intraepithelial lymphocytes, crypt hyperplasia and flattened villi, worst in the duodenum and proximal jejunum, where iron, folate and calcium are absorbed.', {k:1, cam:'close'}),
    U('Years', 'Complications', 'Iron-deficiency anaemia, osteoporosis, dermatitis herpetiformis, infertility; rarely refractory coeliac disease and enteropathy-associated T-cell lymphoma.', {k:1.3}),
    T('Months', 'Strict gluten-free diet', 'Test (tTG-IgA with total IgA) while still eating gluten. Lifelong gluten-free diet: symptoms improve in weeks, villi recover over months to years; tTG falls. Replace iron, folate, vitamin D.', {k:0}),
  ]},

  typhlitis:{st:[
    S('Day 0', 'Chemotherapy', 'Cytotoxic drugs injure the gut mucosa; neutrophils fall over 7 to 14 days.', {k:0, cam:'col', v:{hr:88}}),
    S('Day 10', 'Bacterial invasion of the caecum', 'With no neutrophils, bacteria (and fungi) invade the injured caecal wall, which has the poorest blood supply and distends most.', {k:0.5, v:{hr:108, t:38.4}}),
    S('Arrival', 'Neutropenic enterocolitis', 'Fever, RLQ pain, diarrhoea; CT shows caecal wall over 4 mm thick. Avoid colonoscopy and enemas.', {k:1, cam:'close'}),
    U('Hours', 'Necrosis and perforation', 'Transmural necrosis perforates; bleeding with low platelets.', {k:1.3, fx:[{from:0.655, to:0.71, type:3, amt:0.95}, {from:0.63, to:0.66, type:2, amt:0.8}], add:[AIR], v:{hr:146, sbp:76}}),
    T('Treatment', 'Antibiotics, bowel rest, G-CSF', 'Broad-spectrum antibiotics with anaerobic cover (pip-tazo or a carbapenem), antifungals if no response, bowel rest, platelets, consider G-CSF; surgery for perforation or uncontrolled bleeding.', {k:0.3, v:{hr:96, t:37.6}}),
  ]},

  microcol:{st:[
    S('Months', 'A trigger', 'Older women; PPIs, NSAIDs, SSRIs and smoking are associated; coexists with coeliac and thyroid disease.', {k:0.3, cam:'col'}),
    S('Now', 'Chronic watery diarrhoea', 'Non-bloody, often nocturnal. The colon looks normal at colonoscopy: only biopsies show the diagnosis (lymphocytic colitis, or collagenous colitis with a thick subepithelial collagen band).', {k:1}),
    T('Treatment', 'Budesonide', 'Stop the offending drugs. Oral budesonide induces remission in most; relapse is common after stopping.', {k:0}),
  ]},

  leak:{st:[
    S('Day 0', 'Colectomy with anastomosis', 'Risk factors: low rectal anastomosis, smoking, steroids, malnutrition, poor blood supply or tension at the join.', {k:0, show:[], fx:[], cam:'col'}),
    S('Days 3 to 5', 'Early warning signs', 'Tachycardia, new arrhythmia, prolonged ileus, CRP over about 150 on day 3 to 5, fever. Not "just atelectasis".', {k:0.5, show:[], v:{hr:108, t:37.9}, lab:{CRP:'190'}}),
    S('Day 5', 'Anastomotic leak', 'CT with rectal contrast shows extraluminal air and fluid near the join.', {k:1, cam:'close'}),
    U('Day 6', 'Faecal peritonitis', 'Septic shock and multiorgan failure; mortality rises with every hour of delay.', {k:1.4, fx:[{from:0.84, to:0.9, type:2, amt:0.6}, {from:0.6, to:0.95, type:2, amt:0.35}], v:{hr:144, sbp:76, t:39.4}, lab:{Lactate:'6.2'}}),
    T('Day 5', 'Source control', 'Antibiotics; a small contained leak can be drained percutaneously; generalised peritonitis needs re-laparotomy, often taking down the join with an end stoma.', {k:0.3, show:[], dev:['pdrain'], v:{hr:96}}),
  ]},

  coloperf:{st:[
    S('Colonoscopy', 'Procedure', 'Perforation follows about 1 in 1000 to 3000 colonoscopies: mechanical (the scope or loop presses on the sigmoid), barotrauma (over-insufflation, caecum) or after polypectomy (thermal injury).', {k:0, show:[], fx:[], cam:'col'}),
    S('Hours later', 'Perforation', 'Pain, distension and tenderness; free air on CT. A thermal injury can present 1 to 3 days later.', {k:1, cam:'close'}),
    U('24 h+', 'Peritonitis', 'Faecal contamination and sepsis.', {k:1.4, fx:[{from:0.84, to:0.9, type:2, amt:0.5}, {from:0.6, to:0.95, type:2, amt:0.3}], v:{hr:130, sbp:90, t:38.8}}),
    T('Treatment', 'Clips or surgery', 'Recognised during the procedure: close with clips. Small, clean (bowel-prepped) perforations without peritonitis can be managed with antibiotics and NPO; peritonitis needs surgery.', {k:0, show:[]}),
  ]},
};
