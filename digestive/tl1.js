// Over-time stages: upper and lower GI bleeding, spleen, tubes and nutrition. Format in timeline.js.
const S = (t, h, d, o = {}) => ({t, h, d, ...o});
const U = (t, h, d, o = {}) => ({t, h, d, br:'u', ...o});
const T = (t, h, d, o = {}) => ({t, h, d, br:'t', ...o});
const CIRR = {liv:{uC:1, uSc:0.86}, spl:{uSc:1.35}};

export const TL = {
  pud:{st:[
    S('Weeks before', 'NSAIDs thin the mucosal shield', 'Daily ibuprofen and aspirin block COX-1, so the duodenum makes less prostaglandin: less mucus, less bicarbonate and less mucosal blood flow. Acid and pepsin start to erode the back wall of the bulb.', {k:0, show:[], fx:[], cam:'where', w:'The duodenal bulb still looks normal from outside.'}),
    S('Days before', 'An ulcer forms', 'The erosion deepens through the muscularis mucosae into the submucosa. NSAIDs blunt the pain, so many patients have few warning symptoms.', {k:0.3, show:['Bleeding ulcer'], bleed:false, fx:[], v:{hr:84}, cam:'close', w:'A pale crater with a red rim appears on the posterior bulb.'}),
    S('48 hours before', 'The base erodes into the artery', 'The ulcer floor reaches the gastroduodenal artery, which runs right behind the posterior bulb. Slow oozing starts. Blood travels down the gut and is digested to black, tarry melena; absorbed blood protein raises the BUN.', {k:0.6, fx:[{from:'d1', to:'ile', type:4, amt:0.4}, {from:'tc', to:'rec', type:7, amt:0.6}], v:{hr:102, sbp:112, dbp:68}, lab:{Hb:'10.6 g/dL', BUN:'38 mg/dL'}, w:'Dark blood fills the small bowel and black stool collects in the colon.'}),
    S('Arrival', 'Haematemesis and shock', 'The artery now spurts (Forrest Ia). Fast bleeding reaches the stomach and he vomits red blood. HR 118 and BP 92/58 mean roughly 15 to 30% of blood volume is gone; the haemoglobin lags behind the real loss.', {k:1, cam:'close', w:'The red jet from the ulcer base is the spurting artery.'}),
    U('+6 hours', 'Class III to IV haemorrhage', 'Without endoscopy the vessel keeps bleeding. Over 30 to 40% of blood volume is lost: the patient is confused, cold and oliguric, and the lactate climbs as tissues switch to anaerobic metabolism.', {k:1.3, v:{hr:142, sbp:72, dbp:40, rr:30, spo2:94}, lab:{Hb:'5.4 g/dL', Lactate:'5.8', BUN:'74', Cr:'1.9'}, w:'Blood now fills most of the small bowel.'}),
    U('+12 hours', 'Organ failure', 'Prolonged shock injures the kidneys (acute tubular necrosis) and the heart (demand ischaemia, rising troponin). Without control of the source, death from exsanguination follows.', {k:1.5, v:{hr:150, sbp:60, dbp:32, rr:34, spo2:91}, lab:{Hb:'4.6 g/dL', Lactate:'9', Troponin:'rising', Cr:'2.6'}}),
    T('Hour 2', 'Resuscitation and PPI', 'Two large-bore IVs, restrictive red cell transfusion (target Hb 7, 8 with heart disease) and IV PPI. Raising gastric pH helps platelets aggregate and stops pepsin dissolving the clot.', {k:0.9, v:{hr:104, sbp:106, dbp:64}, lab:{Hb:'7.8 g/dL (after 2 units)', BUN:'60'}}),
    T('Hour 6', 'Endoscopic haemostasis', 'Upper endoscopy: adrenaline injection around the vessel plus clips (or thermal coagulation) close the bleeding point. High-dose PPI continues for 72 hours, when rebleeding risk is highest.', {k:0.5, dev:['scope'], bleed:false, fx:[{from:'d1', to:'ile', type:4, amt:0.25}, {from:'tc', to:'rec', type:7, amt:0.7}], v:{hr:88, sbp:120, dbp:72}, lab:{Hb:'8.4 g/dL'}, cam:'close', w:'The jet stops and the endoscope sits in the duodenum.'}),
    T('8 weeks', 'Healed', 'Oral PPI for 8 weeks, H. pylori biopsy treated if positive, and NSAIDs stopped. The ulcer heals with a small scar. Duodenal ulcers do not need repeat endoscopy; gastric ulcers do, to exclude cancer.', {k:0, show:[], fx:[], v:{hr:74, sbp:124, dbp:76}, lab:{Hb:'12.8 g/dL'}, w:'The crater is gone.'}),
  ]},

  var:{st:[
    S('Years before', 'Cirrhosis raises portal pressure', 'Years of alcohol scar the liver into nodules. Scar and vasoconstriction raise resistance to portal flow, while splanchnic vasodilation increases inflow. Once the portal-hepatic gradient exceeds 10 mmHg, collaterals open.', {k:0.4, show:[], org:{liv:{uC:0.5, uSc:0.94}, spl:{uSc:1.15}}, asc:0, jaund:0.1, fx:[], v:{hr:84, sbp:118, dbp:70}, cam:'where', w:'The liver turns nodular and shrinks; the spleen enlarges.'}),
    S('Months before', 'Varices and ascites form', 'The left gastric (coronary) vein carries portal blood up to the oesophageal submucosal veins, which swell into varices. Paraumbilical veins reopen (caput medusae). Low albumin and sodium retention fill the abdomen with ascites.', {k:0.8, show:['Oesophageal varices', 'Caput medusae'], bleed:false, fx:[], asc:0.35, jaund:0.3, v:{hr:88, sbp:108, dbp:62}, lab:{Plt:'84', Alb:'2.8 g/dL', INR:'1.5'}, cam:'gej', w:'Blue tortuous veins climb up the lower oesophagus.'}),
    S('Arrival', 'The varix ruptures', 'Variceal wall tension (pressure x radius / wall thickness) exceeds the wall\'s strength and it bursts. Massive haematemesis; low platelets and high INR make it worse. Blood in the gut is a protein load that can trigger encephalopathy.', {k:1, cam:'close', w:'The jet comes from the varix at the GE junction.'}),
    U('+4 hours', 'Uncontrolled bleeding', 'Without banding and vasoactive drugs, about a third of variceal bleeds kill within weeks. Hypotension cuts flow to the liver (worsening liver failure) and kidneys.', {k:1.25, v:{hr:146, sbp:66, dbp:38, spo2:90, rr:30}, lab:{Hb:'4.9 g/dL', Lactate:'7.2', INR:'2.4', Plt:'48'}}),
    U('Day 2', 'Encephalopathy, infection, kidney injury', 'Digested blood is a protein load: gut bacteria make ammonia and the patient becomes confused. Bacteria cross the gut wall (SBP, bacteraemia), and hepatorenal kidney injury follows.', {k:1.4, v:{hr:132, sbp:78, dbp:42, t:38.4, spo2:92}, lab:{NH3:'high', Cr:'2.8', WBC:'18', Bili:'6.8'}, asc:0.8}),
    T('Hour 1', 'Octreotide, antibiotics, restrictive blood', 'Octreotide or terlipressin cut splanchnic inflow and portal pressure; ceftriaxone prevents infection and lowers rebleeding and death; transfuse to Hb 7 only, because over-filling raises portal pressure. Protect the airway.', {k:0.9, bleed:true, v:{hr:110, sbp:96, dbp:58}, lab:{Hb:'7.2 g/dL (after transfusion)', INR:'1.9', Plt:'62'}}),
    T('Hour 8', 'Endoscopic band ligation', 'Bands are placed on each varix within 12 hours; the strangulated varices thrombose and slough off in days.', {k:0.85, dev:['scope'], show:['Caput medusae'], bleed:false, fx:[{from:'sto', to:'jej', type:4, amt:0.4}], v:{hr:94, sbp:108, dbp:64, spo2:97}, cam:'gej', w:'The varices are banded and the jet has stopped.'}),
    T('Week 2 and after', 'Prevent the next bleed', 'Non-selective beta-blocker (carvedilol or propranolol) plus repeat banding until varices are gone. Pre-emptive TIPS within 72 h for high-risk Child-Pugh C. Alcohol abstinence is the strongest treatment.', {k:0.8, show:['Caput medusae'], fx:[], v:{hr:68, sbp:106, dbp:62}, lab:{Hb:'9.6 g/dL'}, asc:0.4}),
  ]},

  mw:{st:[
    S('Evening', 'Binge drinking', 'Heavy alcohol relaxes the lower oesophageal sphincter and irritates the stomach.', {k:0, show:[], cam:'gej', v:{hr:88}}),
    S('Overnight', 'Forceful retching', 'Repeated retching against a closed glottis spikes intragastric pressure and stretches the gastro-oesophageal junction, where the mucosa is least supported.', {k:0.3, show:[], v:{hr:96}, w:'Watch the GE junction: this is where the tear forms.'}),
    S('Morning', 'A linear mucosal tear', 'A longitudinal tear through the mucosa and submucosa (not the full wall) at the GE junction, usually on the lesser-curve side, bleeds into the stomach: streaks or a cup of red blood after the retching.', {k:1, cam:'close', w:'A red linear tear sits at the GE junction.'}),
    U('If retching continues', 'Rebleed or full-thickness rupture', 'Most tears stop by themselves within 24 to 48 hours. Continued vomiting can deepen it; a full-thickness tear is Boerhaave syndrome (chest pain, fever, mediastinal air) and is a surgical emergency.', {k:1.2, v:{hr:110, sbp:110, dbp:66}, lab:{Hb:'11.4 g/dL'}}),
    T('Day 1', 'Antiemetic and PPI', 'Ondansetron stops the retching, PPI aids healing. Endoscopy if bleeding persists (clips or adrenaline). Assess alcohol use.', {k:0.6, v:{hr:80}, lab:{Hb:'12.8 g/dL'}}),
    T('Day 3', 'Healed', 'Superficial mucosa heals within about 72 hours.', {k:0, show:[], v:{hr:74}}),
  ]},

  warf:{st:[
    S('Months before', 'On warfarin and NSAIDs', 'Warfarin for atrial fibrillation blocks vitamin K-dependent factors II, VII, IX and X. Added NSAIDs and a new antibiotic (which raises warfarin levels) push the INR far above range.', {k:0, show:[], fx:[], cam:'where', lab:{INR:'2.5 (target 2 to 3)'}}),
    S('Weeks before', 'A gastric ulcer', 'NSAIDs erode the gastric antrum and lesser curve. The ulcer itself is common; the over-anticoagulation turns it into a big bleed.', {k:0.3, show:['Bleeding ulcer'], bleed:false, fx:[], cam:'close', w:'A crater sits in the stomach wall.'}),
    S('Arrival', 'Melena and shock with INR 6.2', 'The ulcer bleeds and no clot can form. Black stool, low Hb and falling blood pressure.', {k:1, cam:'close'}),
    U('+6 hours', 'Exsanguination', 'Uncorrected anticoagulation keeps the vessel open. Haemoglobin and pressure keep falling.', {k:1.3, v:{hr:140, sbp:70, dbp:40}, lab:{Hb:'4.8 g/dL', INR:'6.4', Lactate:'6.1'}}),
    T('Hour 1', 'Reverse warfarin', '4-factor PCC corrects the INR in minutes; IV vitamin K 5 to 10 mg sustains it over 12 to 24 hours (PCC wears off). Plasma is slower and adds volume.', {k:0.9, v:{hr:104, sbp:102, dbp:62}, lab:{INR:'1.4 (after PCC)', Hb:'7.4 g/dL'}}),
    T('Hour 8', 'Endoscopic therapy', 'With the INR below 2.5, clips and adrenaline control the ulcer. High-dose PPI.', {k:0.4, dev:['scope'], bleed:false, fx:[{from:'sto', to:'ile', type:4, amt:0.2}, {from:'asc', to:'rec', type:7, amt:0.6}], v:{hr:86, sbp:118, dbp:70}, cam:'close'}),
    T('Week 1', 'Restart anticoagulation', 'Most experts restart anticoagulation about 7 days after the bleed: stroke risk without it outweighs rebleeding risk. Stop the NSAID, keep a PPI, and repeat endoscopy for a gastric ulcer at 8 weeks.', {k:0.1, fx:[], v:{hr:76}, lab:{Hb:'10.2 g/dL', INR:'2.3'}}),
  ]},

  dieul:{st:[
    S('Since birth', 'A caliber-persistent artery', 'A submucosal artery keeps its full 1 to 3 mm width right up to the mucosa instead of branching, usually within 6 cm of the GE junction on the lesser curve.', {k:0, show:[], fx:[], cam:'sto'}),
    S('Day 1', 'A tiny defect over the artery', 'Pulsation and wear erode a 2 to 5 mm mucosal defect with no ulcer around it. The artery sticks out. No pain, no warning.', {k:0.3, show:['Dieulafoy artery'], bleed:false, fx:[], cam:'close', w:'A tiny point on the lesser curve.'}),
    S('Arrival', 'Massive painless haematemesis', 'The exposed artery bleeds briskly. Between bleeds it can look normal and be missed at endoscopy.', {k:1, cam:'close'}),
    U('Overnight', 'Recurrent bleeding', 'Without definitive therapy, about a third rebleed. Each bleed is arterial and large.', {k:1.3, v:{hr:142, sbp:72, dbp:40}, lab:{Hb:'5.6 g/dL', Lactate:'5.4'}}),
    T('Hour 6', 'Clips or band', 'Mechanical therapy (clips or band ligation) works better than injection alone. The site is tattooed so it can be found again.', {k:0.4, dev:['scope'], bleed:false, fx:[{from:'sto', to:'d2', type:4, amt:0.2}, {from:'tc', to:'rec', type:7, amt:0.5}], v:{hr:88, sbp:118}, cam:'close'}),
    T('Rebleed plan', 'Angiography or surgery', 'If it rebleeds after two endoscopic attempts: angiographic embolisation of the left gastric artery, then surgical wedge resection.', {k:0.1, fx:[], v:{hr:78}}),
  ]},

  aef:{st:[
    S('6 years before', 'Open aortic graft', 'An infrarenal aortic graft lies directly behind the third part of the duodenum.', {k:0, show:[], fx:[], cam:'duo'}),
    S('Months before', 'Graft infection and erosion', 'Low-grade graft infection and constant pulsation wear through the duodenal wall. Fever, malaise and a raised CRP may be the only clues.', {k:0.2, show:[], fx:[], v:{t:37.8}, lab:{CRP:'90'}}),
    S('The herald bleed', 'A small bleed that stops', 'A first bleed, often haematemesis and melena, stops when a clot plugs the fistula. Any GI bleed in a patient with an aortic graft is a fistula until proven otherwise: get CT angiography now.', {k:0.6, fx:[{from:'d3', to:'ile', type:4, amt:0.4}, {from:'tc', to:'rec', type:7, amt:0.4}], v:{hr:104, sbp:110, dbp:66}, lab:{Hb:'9.8 g/dL'}, cam:'close'}),
    S('2 hours later', 'Exsanguinating bleed', 'The clot gives way and aortic pressure pours into the duodenum.', {k:1, cam:'close'}),
    U('Minutes later', 'Death', 'Untreated, the second bleed is often fatal within minutes to hours.', {k:1.4, v:{hr:160, sbp:50, dbp:28, spo2:88}, lab:{Hb:'3.8 g/dL', Lactate:'11'}}),
    T('Hour 1', 'Massive transfusion and control', 'Massive transfusion protocol, permissive hypotension, endovascular stent graft as a bridge, then surgery: remove the infected graft, repair the duodenum and reconstruct (extra-anatomic bypass or in-situ graft).', {k:0.6, v:{hr:110, sbp:96, dbp:58}, lab:{Hb:'7.8 g/dL'}}),
    T('Weeks', 'Long-term antibiotics', 'Prolonged IV antibiotics. Mortality is still 30 to 50%.', {k:0.1, fx:[], v:{hr:86}}),
  ]},

  sucicu:{st:[
    S('ICU day 1', 'Shock and mechanical ventilation', 'Septic shock on a ventilator with coagulopathy: splanchnic vasoconstriction starves the gastric mucosa of blood, bicarbonate and mucus.', {k:0, show:[], fx:[], cam:'sto', v:{hr:112, sbp:96, dbp:58}}),
    S('Day 3', 'Stress erosions', 'Multiple shallow erosions appear in the fundus and body, sometimes the duodenum. Most never bleed.', {k:0.3, show:['Stress ulcer'], bleed:false, cam:'close', v:{hr:108, sbp:100, dbp:60}}),
    S('Day 5', 'Overt bleeding', 'One erosion deepens into a vessel: coffee-ground NG aspirate, melena and a fall in Hb, with low platelets and a high INR.', {k:1, cam:'close'}),
    U('Day 6', 'Clinically important bleed', 'A bleed that drops the BP or needs transfusion raises ICU mortality.', {k:1.3, v:{hr:138, sbp:72, dbp:42}, lab:{Hb:'5.9 g/dL', Lactate:'5'}}),
    T('Day 5', 'PPI, correct coagulopathy, endoscopy', 'IV PPI, platelets and correction of coagulopathy where active bleeding needs it, and endoscopic therapy.', {k:0.4, dev:['scope'], bleed:false, v:{hr:100, sbp:108, dbp:64}}),
    T('Prevention', 'Who gets prophylaxis', 'Stress-ulcer prophylaxis (PPI or H2 blocker) for high-risk ICU patients: ventilated over 48 h, coagulopathy, shock. Early enteral feeding also protects the mucosa.', {k:0, show:[], v:{hr:88}}),
  ]},

  div:{st:[
    S('Years before', 'Diverticula form', 'A low-fibre diet and high colonic pressure push mucosa out through weak points where the vasa recta pierce the muscle wall.', {k:0, show:[], fx:[], cam:'col'}),
    S('Weeks before', 'The artery stretches over the dome', 'The vasa recta drape over the neck of each diverticulum and thin out. Right-sided diverticula bleed more often despite being less common.', {k:0.2, show:[], fx:[]}),
    S('Arrival', 'Painless large-volume bright red bleeding', 'An artery ruptures into the diverticulum. Maroon or red blood per rectum, no pain. Most (about 75%) stop on their own.', {k:1, cam:'close'}),
    U('If it keeps going', 'Ongoing haemorrhage', 'If the patient stays unstable, the bleed must be found: CT angiography first (needs over 0.3 to 0.5 mL/min of bleeding).', {k:1.3, v:{hr:132, sbp:80, dbp:46}, lab:{Hb:'6.2 g/dL'}}),
    T('Hour 2', 'CT angiography', 'Contrast blush in the colon pinpoints the source for the radiologist.', {k:0.8, v:{hr:100, sbp:110, dbp:64}}),
    T('Hour 4', 'Embolisation', 'Superselective embolisation of the bleeding vasa recta stops it with a small risk of ischaemia. Colonoscopy after bowel prep is the alternative for stable patients.', {k:0.2, show:[], fx:[{from:'asc', to:'rec', type:4, amt:0.2}], v:{hr:84, sbp:124}}),
  ]},

  ischcol:{st:[
    S('Before', 'Watershed areas', 'The splenic flexure (Griffiths point) and rectosigmoid (Sudeck point) sit between arterial territories and have the least collateral flow.', {k:0, cam:'col'}),
    S('Hours 0 to 4', 'Low flow', 'Dehydration, heart failure or vasoconstriction cut colonic blood flow. The mucosa (most demanding layer) is injured first.', {k:0.4, w:'The splenic flexure segment turns dusky.'}),
    S('Arrival', 'Crampy pain and bloody diarrhoea', 'Mild left-sided pain, then bloody diarrhoea within 24 hours. CT shows wall thickening in a segmental distribution.', {k:1, cam:'close'}),
    U('Day 2', 'Gangrene in a minority', 'About 15% progress to transmural infarction: peritonitis, rising lactate, then perforation.', {k:1.6, fx:[{from:0.84, to:0.9, type:3, amt:1}, {from:0.84, to:0.9, type:2, amt:0.6}], add:[{t:'air', key:'Free air'}], v:{hr:128, sbp:90, dbp:50, t:38.8}, lab:{Lactate:'5.6', WBC:'22'}, w:'The segment turns black and gas escapes.'}),
    T('Day 2', 'Supportive care', 'Fluids, bowel rest, treat the cause, antibiotics for moderate or severe cases.', {k:0.5, v:{hr:88}}),
    T('Week 2', 'Healed', 'Most cases resolve within 1 to 2 weeks; a stricture can follow.', {k:0, v:{hr:76}}),
  ]},

  angio:{st:[
    S('Decades', 'Dilated vessels in the caecal wall', 'Repeated colonic wall tension intermittently blocks submucosal veins, which dilate and then form arteriovenous connections. Most common in the caecum and ascending colon of older patients.', {k:0, show:[], fx:[], cam:'col'}),
    S('Months', 'Slow, silent bleeding', 'Intermittent low-grade bleeding causes iron-deficiency anaemia. Aortic stenosis makes it worse (Heyde syndrome: acquired von Willebrand deficiency).', {k:0.5, fx:[{from:'caecum', to:'hf', type:4, amt:0.15}], lab:{Hb:'10.1 g/dL', Ferritin:'14 ng/mL'}}),
    S('Arrival', 'Symptomatic anaemia', 'Fatigue, dyspnoea and a low MCV.', {k:1, cam:'close'}),
    T('Colonoscopy', 'Argon plasma coagulation', 'The red fern-like lesions are coagulated. Iron replaced. Aortic valve replacement can stop bleeding in Heyde syndrome.', {k:0.1, show:[], fx:[], v:{hr:78}, lab:{Hb:'12.2 g/dL'}}),
  ]},

  meckel:{st:[
    S('Since birth', 'Remnant of the vitelline duct', 'A true diverticulum about 60 cm from the ileocaecal valve, often lined partly with gastric mucosa.', {k:0, show:['Meckel diverticulum'], fx:[], cam:'sb'}),
    S('Weeks', 'Acid ulcerates the ileum', 'Ectopic gastric mucosa secretes acid; the adjacent ileal mucosa ulcerates.', {k:0.3, fx:[], cam:'close'}),
    S('Arrival', 'Painless brisk bleeding', 'Maroon or red stool with a normal BUN (the bleed is below the stomach).', {k:1}),
    T('Technetium scan', 'Meckel scan and resection', 'Tc-99m pertechnetate is taken up by the gastric mucosa and lights it up. Surgical diverticulectomy or segmental resection.', {k:0.1, show:[], fx:[], v:{hr:78}}),
  ]},

  crc:{st:[
    S('10 years before', 'Adenomatous polyp', 'APC loss, then KRAS and p53 mutations drive the adenoma to carcinoma sequence over about a decade.', {k:0.3, grow:{'Caecal cancer':0.35}, fx:[{from:0.672, to:0.69, type:5, amt:0.25}], cam:'col'}),
    S('Years before', 'Carcinoma invades', 'The tumour invades through the wall. Right-sided cancers grow large before symptoms because stool is still liquid there.', {k:0.6, grow:{'Caecal cancer':0.7}, fx:[{from:0.672, to:0.69, type:5, amt:0.6}], cam:'close'}),
    S('Arrival', 'Iron-deficiency anaemia', 'Slow occult bleeding gives a microcytic anaemia. Any man or postmenopausal woman with iron deficiency needs both upper and lower endoscopy.', {k:1}),
    U('Later', 'Spread', 'Lymph nodes, then the liver via the portal vein (most common site of metastasis), then lungs and peritoneum.', {k:1.2, grow:{'Caecal cancer':1.25}, add:[{t:'mass', at:'seg7', s:[0.9, 0.9, 0.9], key:'Liver metastasis'}, {t:'mass', at:'seg4', s:[0.7, 0.7, 0.7], key:'Liver metastasis'}], cam:'liv', lab:{CEA:'42 ng/mL', ALP:'260'}}),
    T('Surgery', 'Right hemicolectomy', 'Resection with lymph nodes; adjuvant chemotherapy for stage III. CEA and CT surveillance.', {k:0, show:[], fx:[], v:{hr:76}, lab:{Hb:'12.4 g/dL', CEA:'2'}}),
  ]},

  fap:{st:[
    S('Teens', 'Hundreds of polyps', 'An inherited APC mutation: polyps carpet the colon from adolescence.', {k:0.4, grow:{'Adenomatous polyps':0.5}, fx:[{from:'caecum', to:0.985, type:5, amt:0.15}], cam:'col'}),
    S('Twenties', 'Thousands of adenomas', 'Each polyp carries a small cancer risk. With thousands, cancer is near-certain by age 40 without colectomy.', {k:1}),
    U('Age 35 to 40', 'Colorectal cancer', 'One polyp becomes invasive cancer.', {k:1.2, grow:{'Adenomatous polyps':1.2}, add:[{t:'mass', at:'sig', s:[1, 0.9, 0.9], key:'Cancer'}]}),
    T('Prophylactic colectomy', 'Remove the colon', 'Proctocolectomy with ileal pouch (or colectomy with ileorectal anastomosis), then lifelong surveillance of the pouch and duodenum.', {k:0, show:[], fx:[], hide:['col']}),
  ]},

  rectca:{st:[
    S('Years before', 'Polyp to cancer', 'An adenoma in the rectum grows and invades.', {k:0.4, grow:{'Rectal cancer':0.5}, fx:[{from:0.962, to:0.978, type:5, amt:0.4}], cam:'rec'}),
    S('Arrival', 'Bleeding and tenesmus', 'Bright red blood mixed with stool, change in bowel habit and a feeling of incomplete emptying.', {k:1, cam:'close'}),
    U('Later', 'Pelvic spread', 'The mesorectum and pelvic nodes, then the liver and lungs (lower rectal veins drain to the systemic circulation).', {k:1.2, grow:{'Rectal cancer':1.3}}),
    T('Staging and treatment', 'MRI, neoadjuvant therapy, surgery', 'Pelvic MRI stages it. Locally advanced: total neoadjuvant therapy (chemoradiation and chemotherapy), then total mesorectal excision.', {k:0.2, grow:{'Rectal cancer':0.4}}),
  ]},

  splrup:{st:[
    S('Week 1', 'Infectious mononucleosis', 'EBV-infected B cells and reactive T cells fill the spleen, stretching its thin capsule.', {k:0.4, show:[], org:{spl:{uSc:1.15}}, cam:'spl', v:{t:38}}),
    S('Week 3', 'Massive splenomegaly', 'The spleen is soft and fragile; most ruptures occur in weeks 2 to 4.', {k:0.7, show:[], org:{spl:{uSc:1.3}}}),
    S('Arrival', 'Rupture after a minor knock', 'Left upper quadrant pain to the left shoulder (Kehr sign) and haemorrhagic shock.', {k:1, cam:'close'}),
    U('+1 hour', 'Exsanguination', 'Haemoperitoneum keeps growing.', {k:1.3, grow:{Haemoperitoneum:1.6}, v:{hr:150, sbp:66, dbp:36}, lab:{Hb:'5.8 g/dL'}}),
    T('Hour 1', 'Splenectomy or embolisation', 'Unstable: emergency splenectomy. Stable: angioembolisation or observation.', {k:0.3, show:[], v:{hr:92, sbp:116}, hide:['spl']}),
    T('After', 'Post-splenectomy vaccines', 'Vaccinate against encapsulated organisms (pneumococcus, meningococcus, Hib). No contact sports for 4 to 8 weeks after mono in anyone who keeps the spleen.', {k:0, show:[], hide:['spl']}),
  ]},

  ngtlung:{st:[
    S('Before', 'Placing the tube', 'A sedated patient with a weak cough reflex: the tube can pass through the vocal cords into the trachea without obvious coughing.', {k:0, dev:[], cam:'chest'}),
    S('Placement', 'Into the right main bronchus', 'The right main bronchus is wider, shorter and more vertical, so a misplaced tube goes right.', {k:1, cam:'chest'}),
    U('If feeding starts', 'Aspiration pneumonitis, pneumothorax', 'Feed in the lung causes chemical pneumonitis, pneumonia and possible pneumothorax.', {k:1.3, v:{spo2:84, rr:32, hr:122}}),
    T('X-ray check', 'Remove and re-site', 'X-ray before any feed: the tube should follow the oesophagus, bisect the carina, cross the diaphragm and the tip sit in the stomach.', {k:0, dev:['ngt'], cam:'chest'}),
  ]},

  refeed:{st:[
    S('Weeks before', 'Starvation', 'The body uses fat and ketones; intracellular phosphate, potassium and magnesium are depleted though blood levels look normal.', {k:0, dev:[], cam:'sto', lab:{Phosphate:'3.0 (normal)', K:'3.8'}}),
    S('Day 1 of feeding', 'Insulin surge', 'Carbohydrate triggers insulin, driving phosphate, potassium and magnesium into cells.', {k:0.5, lab:{Phosphate:'1.8', K:'3.2'}}),
    S('Day 2', 'Refeeding syndrome', 'Low phosphate means no ATP: weakness, respiratory failure, heart failure and arrhythmias. Thiamine deficiency (Wernicke) can appear.', {k:1}),
    T('Correct', 'Slow feeding and replacement', 'Thiamine before feeding, start at 10 to 20 kcal/kg/day, replace phosphate, potassium and magnesium and check daily.', {k:0.3}),
  ]},

  hos:{st:[
    S('Day 1 after surgery', 'New ileostomy', 'The colon normally absorbs about 1 to 1.5 L of water a day; without it, ileal output goes straight out.', {k:0, cam:'sb'}),
    S('Day 5', 'High output', 'Output over 1.5 to 2 L/day loses sodium (about 90 mmol/L in effluent) and magnesium.', {k:0.6, lab:{Na:'134', Mg:'0.6 mmol/L'}}),
    S('Arrival', 'Dehydration and kidney injury', 'Drinking plain water makes it worse (it pulls sodium into the gut).', {k:1}),
    T('Treatment', 'Oral rehydration, restrict hypotonic fluid, loperamide', 'Glucose-salt solution (sodium 90+ mmol/L), restrict plain water, loperamide before meals, PPI and replace magnesium.', {k:0.2}),
  ]},
};
