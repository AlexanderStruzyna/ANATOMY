// Over-time stages: biliary, pancreas, anorectal, oesophagus and stomach. Format in timeline.js.
// Gallbladder look: uA inflamed, uB gangrene. Pancreas: uA inflamed and oedematous, uB necrosis, uC calcification.
const S = (t, h, d, o = {}) => ({t, h, d, ...o});
const U = (t, h, d, o = {}) => ({t, h, d, br:'u', ...o});
const T = (t, h, d, o = {}) => ({t, h, d, br:'t', ...o});

export const TL3 = {
  // ---------------- biliary ----------------
  chole:{st:[
    S('Years before', 'Gallstones form', 'Bile supersaturated with cholesterol (or low in bile salts, or a sluggish gallbladder) crystallises into stones. Most people with stones never have symptoms.', {k:0.2, show:['Gallstones'], org:{gb:{uA:0, uSc:1}}, v:{hr:76, t:36.9}, cam:'gb', w:'Stones sit in the gallbladder; the wall is thin and green.'}),
    S('Months before', 'Biliary colic', 'After fatty meals the gallbladder contracts against a stone in its neck: RUQ pain for under 6 hours, then relief when the stone falls back.', {k:0.3, v:{hr:84}}),
    S('Hour 0 to 6', 'The stone sticks in the cystic duct', 'The gallbladder stays obstructed: it distends, the wall becomes oedematous and phospholipase releases lysolecithin that inflames the mucosa.', {k:0.6, w:'The gallbladder swells and reddens.'}),
    S('Arrival (24 h)', 'Acute cholecystitis', 'Constant RUQ pain over 6 hours, fever, Murphy sign. Secondary bacterial infection follows. Ultrasound: stones, thick wall over 3 mm, pericholecystic fluid, sonographic Murphy.', {k:1, cam:'close'}),
    U('Day 3 to 5', 'Gangrene and empyema', 'Pressure in the wall exceeds capillary pressure and the cystic artery is compressed: the wall dies (gangrenous cholecystitis), pus fills the lumen.', {k:1.3, org:{gb:{uA:1, uB:0.9, uSc:1.4}}, v:{hr:122, sbp:96, dbp:56, t:39.2}, lab:{WBC:'22', Bili:'2.1'}, w:'The gallbladder wall turns black-green.'}),
    U('Day 5+', 'Perforation', 'The dead wall perforates: a pericholecystic abscess or bile peritonitis with septic shock.', {k:1.5, org:{gb:{uA:1, uB:1, uSc:1.3}}, add:[{t:'abscess', at:'gb_fundus', off:[-0.6, -0.6, 0.6], s:[1.2, 0.9, 1], key:'Pericholecystic abscess'}], v:{hr:134, sbp:82, dbp:44, t:39.6}, lab:{WBC:'26', Lactate:'4.4'}}),
    T('Day 1', 'Antibiotics, analgesia, fluids', 'NPO, IV fluids, analgesia, antibiotics covering gut organisms.', {k:0.85, v:{hr:92, t:37.8}}),
    T('Within 72 hours', 'Early laparoscopic cholecystectomy', 'Early surgery (same admission) has fewer complications and a shorter stay than waiting. If too sick for surgery: percutaneous cholecystostomy drain.', {k:0, show:[], hide:['gb'], v:{hr:78, t:36.9}, w:'The gallbladder has been removed.'}),
  ]},

  cholang:{st:[
    S('Before', 'Gallstones', 'Stones in the gallbladder.', {k:0, show:['Gallstones'], jaund:0, v:{hr:78, t:36.9, sbp:124, dbp:76}, cam:'gb'}),
    S('Day -2', 'A stone passes into the CBD', 'It lodges at the distal common bile duct or ampulla. Bile backs up: pressure rises, bilirubin and ALP climb.', {k:0.4, show:['Gallstones', 'Common bile duct stone'], jaund:0.3, v:{hr:92}, lab:{Bili:'3.0', ALP:'260'}, w:'A stone sits in the lower common bile duct.'}),
    S('Day -1', 'Bacteria multiply in stagnant bile', 'Gut bacteria ascend (E. coli, Klebsiella, Enterococcus). Once duct pressure exceeds about 25 cmH2O, bacteria and toxins flood back across the hepatocytes into the blood (cholangiovenous reflux).', {k:0.7, jaund:0.5, v:{hr:108, t:38.6, sbp:110, dbp:66}}),
    S('Arrival', 'Charcot triad, Reynolds pentad', 'Fever, jaundice and RUQ pain; adding hypotension and confusion makes Reynolds pentad: suppurative cholangitis and septic shock.', {k:1, cam:'close'}),
    U('+12 hours', 'Septic shock and organ failure', 'Without drainage antibiotics cannot sterilise an obstructed system. Mortality approaches 100% untreated.', {k:1.3, jaund:0.85, v:{hr:142, sbp:68, dbp:36, rr:32, t:40}, lab:{Lactate:'7.4', Cr:'3.1', Plt:'48', INR:'2.0'}}),
    T('Hour 1', 'Fluids, cultures, antibiotics', 'Blood cultures, broad-spectrum antibiotics (pip-tazo), fluids and pressors as needed.', {k:0.95, v:{hr:116, sbp:96, dbp:54}}),
    T('Within 24 hours', 'ERCP: sphincterotomy and stone extraction', 'ERCP drains the duct: the sphincter is cut, the stone is pulled out with a balloon, or a stent goes in. Often the patient improves within hours.', {k:0.4, show:['Gallstones'], dev:['ercpstent'], jaund:0.3, v:{hr:92, sbp:116, dbp:68, t:37.6}, w:'The stone is gone and a stent drains the duct.'}),
    T('Weeks', 'Cholecystectomy', 'Remove the gallbladder in the same admission or soon after to prevent recurrence.', {k:0, show:[], dev:[], hide:['gb'], jaund:0, v:{hr:76, t:36.9}}),
  ]},

  acalc:{st:[
    S('ICU day 1', 'Critical illness', 'Burns, trauma, sepsis, major surgery, TPN, opioids and fasting.', {k:0, cam:'gb', v:{hr:104, sbp:104, dbp:62}}),
    S('Day 5', 'Bile stasis and ischaemia', 'No eating means no cholecystokinin, so the gallbladder never empties: bile thickens to sludge. Low flow (shock, pressors) makes the wall ischaemic.', {k:0.4, w:'The gallbladder distends without any stones.'}),
    S('Day 7', 'Acalculous cholecystitis', 'Fever and rising LFTs in a patient who cannot report pain. Ultrasound: distended, thick-walled gallbladder with sludge.', {k:1, cam:'close'}),
    U('Day 8', 'Gangrene and perforation', 'Higher risk of gangrene (over 50%) and perforation than stone disease. Mortality is high.', {k:1.3, org:{gb:{uA:1, uB:1, uSc:1.4}}, v:{hr:134, sbp:80, dbp:42, t:39.6}}),
    T('Day 7', 'Percutaneous cholecystostomy', 'Antibiotics plus a percutaneous drain into the gallbladder: the usual choice in patients too sick for surgery.', {k:0.5, dev:['chcy'], v:{hr:96, t:37.6}}),
    T('Weeks', 'Recovery', 'Feed enterally as early as possible. Remove the drain after a tube cholangiogram; interval cholecystectomy is not always needed.', {k:0.1, dev:[]}),
  ]},

  gsileus:{st:[
    S('Months', 'Chronic cholecystitis', 'Older woman, recurrent inflammation fuses the gallbladder to the duodenum.', {k:0, show:[], cam:'gb'}),
    S('Weeks', 'Cholecystoduodenal fistula', 'A large stone (over 2.5 cm) erodes through into the duodenum.', {k:0.2, show:[], fx:[]}),
    S('Days', 'The stone tumbles down the gut', 'Intermittent obstruction as it moves ("tumbling obstruction").', {k:0.5, fx:[{from:'d1', to:0.45, type:1, amt:0.4}]}),
    S('Arrival', 'Impacted at the terminal ileum', 'The narrowest point before the ileocaecal valve. Rigler triad on imaging: small bowel obstruction, air in the bile ducts (pneumobilia), ectopic stone.', {k:1, cam:'close'}),
    U('Days', 'Strangulation or perforation', 'Pressure necrosis at the impaction site.', {k:1.3, fx:[{from:'d1', to:0.62, type:1, amt:1.4}, {from:0.6, to:0.62, type:3, amt:0.8}], v:{hr:124, sbp:96}}),
    T('Surgery', 'Enterolithotomy', 'Open the bowel above the stone and remove it; the fistula is usually left for later.', {k:0, show:[], fx:[]}),
  ]},

  klatskin:{st:[
    S('Years', 'Risk factors', 'PSC, liver flukes, choledochal cysts.', {k:0, show:[], jaund:0, cam:'gb'}),
    S('Months', 'Tumour at the hilum', 'Adenocarcinoma at the confluence of the hepatic ducts. Grows along the ducts.', {k:0.5, grow:{'Hilar tumour':0.6}, jaund:0.3, lab:{Bili:'3.8'}}),
    S('Arrival', 'Painless jaundice', 'Itch, dark urine, pale stool. Dilated intrahepatic ducts but a collapsed CBD and gallbladder.', {k:1, cam:'close'}),
    U('Later', 'Cholangitis, liver failure', 'Biliary obstruction leads to infection and liver failure.', {k:1.3, grow:{'Hilar tumour':1.3}, v:{hr:110, t:38.6}}),
    T('Treatment', 'Drain, stage, resect', 'Biliary drainage, staging; resection with liver lobectomy if possible, otherwise palliative stents and chemotherapy.', {k:0.4, dev:['ercpstent'], jaund:0.3}),
  ]},

  mirizzi:{st:[
    S('Before', 'A large neck stone', 'A large stone impacts in Hartmann pouch or the cystic duct, which often runs parallel to the common hepatic duct.', {k:0.2, show:['Impacted neck stone'], jaund:0, cam:'gb'}),
    S('Days', 'Extrinsic compression', 'The stone and surrounding inflammation press on the common hepatic duct from outside: obstructive jaundice without a stone in the duct itself.', {k:0.6, jaund:0.3, w:'The gallbladder swells and the skin starts to yellow.'}),
    S('Arrival', 'Cholecystitis with jaundice', 'RUQ pain, fever, jaundice; MRCP shows the stone in the neck narrowing the hepatic duct, dilated ducts above, normal CBD below.', {k:1, cam:'close'}),
    U('Weeks', 'Cholecystobiliary fistula', 'Pressure necrosis erodes the stone into the bile duct (Csendes types II to IV), with cholangitis risk.', {k:1.3, jaund:0.8, v:{hr:118, t:38.9}}),
    T('Treatment', 'ERCP stent, then careful surgery', 'ERCP stent to relieve jaundice, then cholecystectomy (often subtotal or open). The distorted anatomy raises the risk of bile duct injury.', {k:0, show:[], hide:['gb'], jaund:0}),
  ]},

  psc:{st:[
    S('Years', 'Ulcerative colitis', 'About 70% of PSC patients have IBD.', {k:0, cam:'gb'}),
    S('Diagnosis', 'Bile duct strictures', 'Inflammation and fibrosis cause strictures and beading in large and small ducts.', {k:1}),
    U('Decades', 'Cirrhosis and cholangiocarcinoma', 'Recurrent cholangitis, cirrhosis and a lifetime cholangiocarcinoma risk of about 10 to 15%.', {k:3, jaund:0.6}),
    T('Treatment', 'Surveillance and transplant', 'No drug proven to change survival. Dilate dominant strictures, yearly MRCP and colonoscopy, transplant for end-stage disease.', {k:1}),
  ]},

  // ---------------- pancreas ----------------
  panc:{st:[
    S('Years', 'Heavy alcohol use', 'Alcohol makes pancreatic juice thick and protein-rich, plugging small ducts, and sensitises acinar cells.', {k:0, show:[], org:{pan:{uA:0, uSc:1}}, fx:[], v:{hr:78}, cam:'panc'}),
    S('Hour 0', 'Trypsin activates inside the gland', 'Trypsinogen activates inside acinar cells, then activates other enzymes: the pancreas starts to digest itself. Severe epigastric pain radiates to the back.', {k:0.3, fx:[], v:{hr:96}, lab:{Lipase:'900'}}),
    S('Hours 6 to 24', 'Oedema and inflammation', 'Cytokines cause capillary leak: fluid shifts into the retroperitoneum (third spacing). Rising haematocrit and BUN show the patient is dry.', {k:0.7, w:'The pancreas swells and reddens; fluid collects around it.'}),
    S('Arrival', 'Interstitial pancreatitis', 'Lipase over 3 times normal, epigastric pain, a sentinel loop of ileus.', {k:1, cam:'close'}),
    U('Day 2 to 3', 'SIRS and organ failure', 'Persistent SIRS: ARDS from circulating enzymes, kidney injury, shock. Organ failure over 48 hours makes it severe.', {k:1.3, org:{pan:{uA:1, uB:0.5, uSc:1.18}}, v:{hr:132, sbp:86, dbp:48, rr:30, spo2:89, t:38.6}, lab:{Hct:'52%', BUN:'48', Cr:'2.2', Ca:'7.2'}}),
    U('Week 1 to 4', 'Necrosis', 'Part of the gland dies. Infection of necrosis (usually after week 2) brings back fever and sepsis.', {k:1.5, org:{pan:{uA:0.8, uB:1, uSc:1.15}}, grow:{'Peripancreatic fluid':1.4}, v:{hr:128, sbp:92, t:39.2}}),
    T('First 24 hours', 'Goal-directed fluids, pain, early feeding', 'Moderate balanced crystalloid (aggressive fluids worsen outcomes), opioid analgesia, early oral or enteral feeding. No antibiotics without infection.', {k:0.8, v:{hr:92, sbp:120}}),
    T('Week 1', 'Recovering', 'Inflammation settles. Alcohol cessation support; most interstitial pancreatitis resolves within a week.', {k:0.1, show:[], v:{hr:78}}),
  ]},

  gpanc:{st:[
    S('Before', 'Gallstones', 'Small stones (under 5 mm) and sludge pass into the duct more easily than big ones, so they cause more pancreatitis.', {k:0, show:['Gallstones'], cam:'panc'}),
    S('Hour 0', 'A stone at the ampulla', 'A stone briefly blocks the common channel: pancreatic duct pressure rises and bile may reflux. ALT over 150 in the first 48 hours strongly suggests a gallstone cause.', {k:0.5, lab:{ALT:'300', Lipase:'2000'}, w:'The pancreas starts to swell.'}),
    S('Arrival', 'Acute gallstone pancreatitis', 'Epigastric pain to the back, lipase over 3 times normal, raised ALT and bilirubin. Ultrasound confirms stones.', {k:1, cam:'close'}),
    U('Weeks', 'Recurrence', 'Without cholecystectomy about 30% recur within weeks to months, sometimes more severely.', {k:1.2}),
    T('Days', 'Supportive care, ERCP only if needed', 'Fluids, analgesia, early feeding. ERCP only for cholangitis or persistent biliary obstruction.', {k:0.4}),
    T('Same admission', 'Cholecystectomy', 'Cholecystectomy in the same admission once mild pancreatitis settles.', {k:0, show:[], hide:['gb']}),
  ]},

  necpanc:{st:[
    S('Day 1', 'Severe acute pancreatitis', 'Persistent organ failure (over 48 hours) and SIRS.', {k:0.4, show:[], org:{pan:{uA:0.9, uB:0.2, uSc:1.15}}, cam:'panc', v:{hr:120, sbp:96, dbp:58}}),
    S('Week 1', 'Necrosis declares itself', 'CT after 72 hours shows a non-enhancing gland: pancreatic and peripancreatic fat necrosis. Acute necrotic collection, no wall yet.', {k:0.7, show:['Walled-off necrosis'], grow:{'Walled-off necrosis':0.6}, w:'Dark necrosis spreads through the gland.'}),
    S('Week 3 to 4', 'Infected walled-off necrosis', 'A wall forms around the dead tissue by about 4 weeks. Gut bacteria translocate and infect it: new fever and sepsis, gas bubbles on CT.', {k:1, cam:'close'}),
    U('Untreated', 'Sepsis and death', 'Infected necrosis without drainage carries a mortality of about 30% or more.', {k:1.3, v:{hr:140, sbp:72, dbp:40, t:39.6}, lab:{Lactate:'5.2', Procalcitonin:'22'}}),
    T('Step-up approach', 'Antibiotics, then drain, then necrosectomy', 'Carbapenem; delay intervention until encapsulated (about 4 weeks); endoscopic transgastric or percutaneous drainage; necrosectomy only if drainage fails.', {k:0.5, dev:['pdrain'], grow:{'Walled-off necrosis':0.6}, v:{hr:96, t:37.6}}),
  ]},

  htg:{st:[
    S('Before', 'Very high triglycerides', 'Triglycerides over 1000 mg/dL (often over 2000): poorly controlled diabetes, alcohol, pregnancy, oestrogen, genetic lipid disorders.', {k:0, cam:'panc', lab:{TG:'1600 mg/dL'}}),
    S('Hours', 'Lipase makes toxic fatty acids', 'Pancreatic lipase splits triglyceride into free fatty acids that injure acinar cells and capillaries; chylomicrons sludge the microcirculation.', {k:0.5}),
    S('Arrival', 'Acute pancreatitis', 'Milky (lipaemic) blood; pseudohyponatraemia; lipase may be only mildly raised because lipids interfere with the assay.', {k:1, cam:'close'}),
    U('Days', 'Severe course', 'Higher rates of necrosis and organ failure than other causes.', {k:1.4, org:{pan:{uA:1, uB:0.6, uSc:1.15}}, v:{hr:130, sbp:90, t:38.6}}),
    T('Treatment', 'Insulin infusion', 'Insulin (with dextrose if glucose normal) activates lipoprotein lipase and clears triglycerides within days; plasmapheresis in selected severe cases. Then fibrates, diet and glucose control.', {k:0.3, lab:{TG:'480'}}),
  ]},

  pdac:{st:[
    S('Years before', 'PanIN precursor lesions', 'Microscopic duct lesions accumulate mutations: KRAS first, then CDKN2A, TP53 and SMAD4. Smoking, diabetes, obesity, chronic pancreatitis and family history raise risk.', {k:0, show:[], org:{gb:{uSc:1}}, jaund:0, cam:'panc'}),
    S('Months before', 'Silent tumour in the head', 'A dense, poorly vascular adenocarcinoma with heavy fibrous stroma grows around the distal CBD and pancreatic duct. Vague weight loss and new diabetes may be the only clues.', {k:0.4, grow:{'Pancreatic adenocarcinoma':0.5}, org:{gb:{uSc:1.1}}, jaund:0.2, lab:{Bili:'2.1', 'CA 19-9':'140'}, w:'A pale mass grows in the pancreatic head.'}),
    S('Arrival', 'Painless jaundice', 'The CBD is blocked: dark urine, pale stool, itch. Courvoisier sign: a palpable, non-tender gallbladder (a stone-scarred gallbladder could not distend). CT shows the "double duct" sign.', {k:1, cam:'close'}),
    U('3 to 6 months', 'Spread', 'Invades the SMV and SMA, nerves (back pain), then the liver and peritoneum. Duodenal obstruction and cachexia follow; median survival without treatment is a few months.', {k:1.2, grow:{'Pancreatic adenocarcinoma':1.35}, add:[{t:'mass', at:'seg6', s:[0.8, 0.8, 0.8], key:'Liver metastasis'}, {t:'mass', at:'seg3', s:[0.6, 0.6, 0.6], key:'Liver metastasis'}], cam:'liv', lab:{'CA 19-9':'4200', ALP:'900'}}),
    T('Week 2', 'Stage and relieve jaundice', 'Pancreas-protocol CT decides resectability (vessel contact). Biliary stent if surgery is delayed or for neoadjuvant chemotherapy.', {k:0.9, dev:['ercpstent'], jaund:0.4, lab:{Bili:'4.0'}}),
    T('Surgery', 'Whipple and chemotherapy', 'Pancreaticoduodenectomy (head of pancreas, duodenum, distal CBD and gallbladder) for resectable disease, with FOLFIRINOX chemotherapy. Only about 15 to 20% are resectable at diagnosis.', {k:0.1, show:[], dev:[], hide:['gb'], jaund:0, lab:{'CA 19-9':'30'}}),
  ]},

  pseudo:{st:[
    S('Week 0', 'Acute pancreatitis', 'Duct disruption leaks pancreatic juice into the lesser sac: an acute peripancreatic fluid collection without a wall.', {k:0.3, grow:{Pseudocyst:0.45}, org:{pan:{uA:0.7, uSc:1.08}}, cam:'panc', w:'A small fluid collection beside the pancreas.'}),
    S('Week 2', 'The wall starts to form', 'Granulation tissue and fibrosis gradually wall off the fluid. Most acute collections resolve on their own.', {k:0.6, grow:{Pseudocyst:0.7}, org:{pan:{uA:0.4}}}),
    S('Week 4+', 'Mature pseudocyst', 'A round collection with a fibrous wall and no epithelial lining, usually behind the stomach. Early satiety, pain, a fullness in the epigastrium.', {k:1, cam:'close'}),
    U('Complications', 'Infection, bleeding, rupture', 'It can become infected, compress the stomach, duodenum or bile duct, or erode a splenic artery into a pseudoaneurysm (sudden bleeding, a fall in Hb).', {k:1.2, grow:{Pseudocyst:1.4}, v:{hr:118, t:38.6}, lab:{WBC:'17', Hb:'8.8 g/dL'}}),
    T('Treatment', 'Leave it, or drain it endoscopically', 'Asymptomatic pseudocysts are watched, whatever their size. Symptomatic ones over 4 weeks old: endoscopic ultrasound-guided cystgastrostomy with a stent between the cyst and the stomach.', {k:0.2, grow:{Pseudocyst:0.3}}),
  ]},

  pepanc:{st:[
    S('ERCP', 'Cannulating the papilla', 'Repeated attempts, pancreatic duct injection or a pre-cut sphincterotomy traumatise the papilla. Higher risk: young women, sphincter of Oddi dysfunction, normal bilirubin.', {k:0, cam:'panc', dev:['scope']}),
    S('Hours 2 to 6', 'Papillary oedema', 'Swelling at the papilla blocks pancreatic outflow; enzymes activate in the gland.', {k:0.5, dev:[]}),
    S('Arrival (by 24 h)', 'Post-ERCP pancreatitis', 'New epigastric pain with lipase over 3 times normal; most are mild.', {k:1}),
    U('Days', 'Severe in about 10%', 'Necrosis and organ failure can follow.', {k:1.4, org:{pan:{uA:1, uB:0.6, uSc:1.15}}, v:{hr:126, sbp:96, t:38.4}}),
    T('Prevention and care', 'Rectal indomethacin, stent, fluids', 'Rectal indomethacin or diclofenac before or right after ERCP, a temporary pancreatic duct stent in high-risk cases, and aggressive lactated Ringer peri-procedure all lower the risk. Treat like any acute pancreatitis.', {k:0.2}),
  ]},

  cpanc:{st:[
    S('Years before', 'Repeated acute attacks', 'Alcohol, smoking, genetic variants (PRSS1, SPINK1, CFTR) and recurrent acute pancreatitis.', {k:0.2, show:[], org:{pan:{uA:0.3, uSc:1}}, cam:'panc'}),
    S('Years', 'Fibrosis and duct stones', 'Stellate cells lay down scar; protein plugs calcify inside the ducts; the main duct becomes a "chain of lakes".', {k:0.6, show:['Pancreatic calcifications'], org:{pan:{uA:0.3, uC:0.5, uSc:0.9}}, w:'The gland shrinks and calcifies.'}),
    S('Diagnosis', 'Pain, steatorrhoea, diabetes', 'Lost exocrine function: fatty floating stools and weight loss once over 90% of acinar tissue is gone. Lost islets: type 3c diabetes. Lipase may be normal because the gland is burnt out.', {k:1, org:{pan:{uA:0.4, uC:1, uSc:0.82}}, cam:'close'}),
    U('Later', 'Complications', 'Pseudocysts, splenic vein thrombosis (gastric varices), bile duct stricture, and an increased risk of pancreatic cancer.', {k:1.2, add:[{t:'fluid', at:'pb', s:[1.6, 1, 1.2], key:'Pseudocyst'}]}),
    T('Treatment', 'Stop alcohol and smoking, enzymes, pain control', 'Pancreatic enzyme replacement with meals, fat-soluble vitamins, insulin, analgesia; endoscopic stone clearance or surgery (e.g. Frey) for intractable pain.', {k:1}),
  ]},

  // ---------------- anorectal ----------------
  haem:{st:[
    S('Normal', 'Vascular cushions', 'Three cushions of blood vessels (left lateral, right anterior, right posterior) help seal the anal canal.', {k:0, show:[], cam:'rec'}),
    S('Months', 'Straining and constipation', 'Repeated straining, pregnancy and low fibre loosen the supporting tissue: the cushions engorge and slide down.', {k:0.6, grow:{'Internal haemorrhoids':0.6}, w:'The cushions swell.'}),
    S('Now', 'Painless bright red bleeding', 'Blood on the paper or dripping into the bowl after a stool; internal haemorrhoids sit above the dentate line, so they do not hurt. Grade by prolapse (I to IV).', {k:1, cam:'close'}),
    U('Later', 'Prolapse and thrombosis', 'Grade III to IV prolapse; strangulated thrombosed haemorrhoids are very painful. Never blame bleeding on haemorrhoids in an older patient without colonoscopy.', {k:1.2, grow:{'Internal haemorrhoids':1.3}}),
    T('Treatment', 'Fibre, fluids, banding', 'Fibre and fluids for all. Rubber band ligation for grade I to III (the band cuts off the blood supply and the tissue falls off in a week). Haemorrhoidectomy for grade IV.', {k:0.2, grow:{'Internal haemorrhoids':0.3}}),
  ]},

  fissure:{st:[
    S('Day 0', 'Hard stool tears the anoderm', 'A split in the sensitive skin below the dentate line, usually posterior midline, where blood supply is poorest.', {k:0.5, cam:'rec'}),
    S('Weeks', 'Spasm-ischaemia cycle', 'Pain makes the internal sphincter spasm; spasm cuts blood flow further, so the fissure cannot heal. Over 6 weeks it is chronic: sentinel skin tag and exposed sphincter fibres.', {k:1, cam:'close'}),
    T('6 to 8 weeks', 'Relax the sphincter', 'Fibre, sitz baths, topical nitrate or diltiazem (raises blood flow); botulinum toxin, then lateral internal sphincterotomy if it fails. A lateral or multiple fissure suggests Crohn, HIV, TB or cancer.', {k:0, show:[]}),
  ]},

  perianal:{st:[
    S('Day 1', 'Anal gland blocked', 'Glands at the dentate line block and become infected (cryptoglandular theory).', {k:0.4, grow:{'Perianal abscess':0.4}, cam:'rec', v:{t:37.4}}),
    S('Day 3', 'Abscess', 'Throbbing perianal pain, a red tender swelling, fever. Diabetes raises risk of spread.', {k:1, cam:'close'}),
    U('Day 5', 'Spread or necrotising infection', 'Pus tracks into the ischiorectal fossa; in diabetics, Fournier gangrene can follow.', {k:1.3, grow:{'Perianal abscess':1.5}, v:{hr:120, sbp:98, t:39.2}}),
    T('Day 3', 'Incision and drainage', 'Prompt incision and drainage is the treatment; antibiotics only for cellulitis, diabetes or immunosuppression. About a third later form a fistula-in-ano.', {k:0, show:[]}),
  ]},

  // ---------------- oesophagus and stomach ----------------
  boerh:{st:[
    S('Evening', 'Heavy meal and alcohol', 'A full stomach.', {k:0, show:[], cam:'eso', v:{hr:84}}),
    S('Night', 'Forceful vomiting', 'Vomiting against a closed upper sphincter spikes intraluminal pressure. The distal left posterolateral wall, which has no outer serosa and weaker muscle, tears through all layers.', {k:0.5, show:['Oesophageal rupture'], v:{hr:104}, w:'A full-thickness tear opens in the lower oesophagus.'}),
    S('Arrival', 'Mediastinitis', 'Gastric contents and air leak into the mediastinum and left pleura: severe chest pain, subcutaneous emphysema, Hamman crunch (Mackler triad: vomiting, chest pain, subcutaneous emphysema). CT with water-soluble oral contrast shows the leak.', {k:1, cam:'close'}),
    U('24 hours', 'Septic shock', 'Mortality rises sharply after 24 hours: empyema, mediastinal abscess, multiorgan failure.', {k:1.3, v:{hr:142, sbp:78, dbp:42, spo2:88, t:39.6}, lab:{WBC:'26', Lactate:'5.6'}}),
    T('Within 24 hours', 'Repair', 'NPO, broad-spectrum antibiotics and antifungals, chest drain, then surgical primary repair with buttressing (or an endoscopic covered stent in selected cases).', {k:0.3, show:[], dev:['ngt'], v:{hr:94, t:37.4}}),
  ]},

  food:{st:[
    S('Before', 'Underlying narrowing', 'Eosinophilic oesophagitis, a peptic stricture or a Schatzki ring.', {k:0, show:[], fx:[], cam:'eso'}),
    S('Mealtime', 'Meat bolus sticks', 'Usually steak. Sudden inability to swallow saliva, drooling and retrosternal discomfort.', {k:1, cam:'close'}),
    U('Over 24 hours', 'Pressure necrosis, perforation', 'Waiting too long risks mucosal necrosis and perforation; inability to handle secretions is an emergency.', {k:1.4, fx:[{from:0.03, to:0.08, type:2, amt:0.6}, {from:0.06, to:0.08, type:3, amt:0.4}]}),
    T('Within 24 h (6 h if complete obstruction)', 'Endoscopic removal', 'Push the bolus gently into the stomach or retrieve it. Biopsy the oesophagus for eosinophilic oesophagitis.', {k:0, show:[], fx:[], dev:['scope']}),
  ]},

  battery:{st:[
    S('Minute 0', 'Swallowed', 'A toddler swallows a lithium coin cell; it lodges at the cricopharyngeus or aortic arch level.', {k:0.5, cam:'eso'}),
    S('15 minutes to 2 hours', 'Electrolysis burn', 'Current through the mucosa makes hydroxide ions at the negative pole: a liquefactive alkaline burn starts within 15 minutes and goes deep within 2 hours.', {k:1, cam:'close'}),
    U('Days to weeks', 'Fistula', 'Tracheo-oesophageal fistula, or an aorto-oesophageal fistula with fatal bleeding days to weeks later.', {k:1.3, v:{hr:160, sbp:70}}),
    T('Immediately', 'Honey and emergency removal', 'Honey (over 1 year old) or sucralfate on the way to hospital coats the battery; emergency endoscopic removal; watch for delayed complications.', {k:0, show:[]}),
  ]},

  achal:{st:[
    S('Years', 'Loss of inhibitory neurons', 'Myenteric plexus inhibitory neurons (nitric oxide, VIP) are destroyed.', {k:0.2, fx:[{from:0.095, to:0.1, type:6, amt:0.6}], peri:0.6, cam:'eso'}),
    S('Months', 'Dysphagia to solids and liquids', 'The LES fails to relax and peristalsis is lost: food sits in the oesophagus, regurgitation, weight loss.', {k:0.6, peri:0.3}),
    S('Diagnosis', 'Bird-beak oesophagus', 'Barium shows a dilated oesophagus tapering at the LES. Manometry confirms.', {k:1, cam:'close'}),
    U('Years', 'Megaoesophagus', 'Aspiration pneumonia and a raised risk of squamous cancer.', {k:1.6, fx:[{from:0.04, to:0.095, type:1, amt:1.6}, {from:0.095, to:0.1, type:6, amt:1}]}),
    T('Treatment', 'Myotomy or dilation', 'Pneumatic dilation, POEM, or Heller myotomy with fundoplication.', {k:0.1, fx:[{from:0.04, to:0.095, type:1, amt:0.2}], peri:0.6}),
  ]},

  gerd:{st:[
    S('Months', 'Reflux', 'Transient LES relaxations, a weak LES or a hiatus hernia let acid and bile reflux; obesity raises abdominal pressure.', {k:0.3, cam:'gej'}),
    S('Years', 'Oesophagitis', 'Heartburn and regurgitation; erosions at the squamocolumnar junction (LA grade A to D).', {k:0.6, w:'The lower oesophagus reddens.'}),
    S('Years later', 'Barrett metaplasia', 'Chronic injury replaces squamous epithelium with columnar epithelium containing goblet cells (intestinal metaplasia): salmon-pink tongues above the GE junction.', {k:1, cam:'close'}),
    U('Decades', 'Dysplasia then adenocarcinoma', 'Non-dysplastic Barrett turns into cancer in about 0.2 to 0.5% a year; risk rises with length, dysplasia, male sex, smoking and obesity.', {k:1.3, fx:[{from:0.085, to:0.1, type:5, amt:0.8}]}),
    T('Treatment', 'PPI, surveillance, ablation', 'Long-term PPI, weight loss. Endoscopic surveillance every 3 to 5 years; radiofrequency ablation or resection for dysplasia; fundoplication for refractory reflux.', {k:0.5}),
  ]},

  caustic:{st:[
    S('Minute 0', 'Alkali swallowed', 'Drain cleaner (lye) causes liquefactive necrosis: it saponifies fat and dissolves protein, so it keeps penetrating deeper (acids cause coagulative necrosis, which limits depth, and hurt the stomach more).', {k:0.3, cam:'eso', v:{hr:96}}),
    S('Hours 1 to 24', 'The burn deepens', 'Mouth, pharynx and oesophagus swell; drooling, odynophagia, stridor if the larynx is involved. Mouth burns do not predict oesophageal injury.', {k:0.7, w:'The oesophagus reddens and darkens.'}),
    S('Day 1', 'Endoscopy grades the injury', 'Zargar grade 1 (oedema) to 3b (extensive necrosis). Grade 2b and 3 carry high stricture and perforation risk.', {k:1, cam:'close'}),
    U('Days 3 to 14', 'Weakest wall: perforation', 'Necrotic tissue sloughs and the wall is thinnest: perforation risk peaks, causing mediastinitis or peritonitis.', {k:1.4, fx:[{from:0, to:0.16, type:2, amt:1}, {from:0.04, to:0.1, type:3, amt:0.9}], add:[{t:'perf', at:'gej', off:[0, 1.2, 0.5], key:'Perforation'}], v:{hr:136, sbp:86, t:39}}),
    U('Weeks 3 to 8', 'Stricture', 'Scar contracts as it heals: long strictures; lifelong 1000-fold higher risk of squamous cancer.', {k:0.8, fx:[{from:0.04, to:0.1, type:6, amt:0.9}], v:{hr:84, t:36.9}}),
    T('Hours', 'Protect the airway, no emetics', 'Airway first. No induced vomiting, no neutralising, no charcoal, no blind NG tube. Endoscopy within 12 to 24 hours.', {k:0.9}),
    T('Weeks', 'Heal and dilate', 'Grade 1 to 2a: diet as tolerated. Higher grades: NPO, nutrition, serial dilations for strictures, surgery for necrosis.', {k:0.2, v:{hr:80}}),
  ]},

  hpyl:{st:[
    S('Childhood', 'Infection', 'H. pylori is acquired in childhood. Urease makes ammonia around it, buffering acid so it can live under the mucus in the antrum.', {k:0, show:[], fx:[], cam:'duo'}),
    S('Years', 'Antral gastritis, more acid', 'Antral infection kills somatostatin-producing D cells, so gastrin rises and acid output increases. Acid entering the duodenum causes gastric metaplasia, which H. pylori then colonises.', {k:0.5, show:[], fx:[{from:0.13, to:0.175, type:2, amt:0.3}], w:'The antrum is inflamed.'}),
    S('Now', 'Duodenal ulcer', 'Epigastric pain 2 to 3 hours after meals and at night, relieved by eating.', {k:1, cam:'close'}),
    U('Later', 'Bleeding or perforation', 'Posterior ulcers can erode the gastroduodenal artery; anterior ones perforate. Long-term infection also raises gastric cancer and MALT lymphoma risk.', {k:1.3, add:[{t:'perf', at:'d1', off:[0, 0.3, 1.1], key:'Perforation'}], v:{hr:118, t:38}}),
    T('2 weeks', 'Eradication', 'Bismuth quadruple therapy (PPI, bismuth, tetracycline, metronidazole) for 14 days. Confirm cure with a urea breath or stool antigen test at least 4 weeks later, off PPI for 2 weeks.', {k:0.3}),
    T('8 weeks', 'Healed', 'Eradication heals the ulcer and makes recurrence rare.', {k:0, show:[], fx:[]}),
  ]},

  zenker:{st:[
    S('Years', 'Cricopharyngeus does not relax', 'A stiff upper sphincter raises pressure in the pharynx during swallowing.', {k:0.2, grow:{'Pharyngeal pouch':0.3}, cam:'mouth'}),
    S('Years later', 'Pouch through Killian triangle', 'Mucosa herniates posteriorly between the thyropharyngeus and cricopharyngeus (a false diverticulum).', {k:0.6, grow:{'Pharyngeal pouch':0.7}, w:'A pouch bulges behind the pharynx.'}),
    S('Now', 'Dysphagia, regurgitation, halitosis', 'Undigested food regurgitated hours later, gurgling in the neck, bad breath, aspiration.', {k:1, cam:'close'}),
    U('Later', 'Aspiration and malnutrition', 'Recurrent aspiration pneumonia and weight loss.', {k:1.2, grow:{'Pharyngeal pouch':1.3}, v:{t:38.4, spo2:92}}),
    T('Treatment', 'Myotomy', 'Endoscopic or open cricopharyngeal myotomy, with or without diverticulectomy. Careful with blind NG tubes and endoscopy (perforation risk).', {k:0, show:[]}),
  ]},

  oescancer:{st:[
    S('Years', 'Reflux and Barrett', 'Chronic acid and bile reflux turn squamous epithelium columnar (Barrett), then low and high grade dysplasia.', {k:0.2, grow:{'Oesophageal adenocarcinoma':0.3}, fx:[{from:0.085, to:0.1, type:2, amt:0.4}], cam:'gej'}),
    S('Months', 'Invasive adenocarcinoma', 'Cancer at the GE junction invades the wall.', {k:0.6, grow:{'Oesophageal adenocarcinoma':0.7}, w:'The tumour thickens the GE junction.'}),
    S('Diagnosis', 'Progressive dysphagia', 'Solids first, then liquids, with weight loss: by then the lumen is usually over two-thirds blocked.', {k:1, cam:'close'}),
    U('Months', 'Complete obstruction and spread', 'Nodes along the lesser curve and coeliac axis, liver metastases, malnutrition.', {k:1.3, grow:{'Oesophageal adenocarcinoma':1.3}, add:[{t:'mass', at:'seg4', s:[0.7, 0.7, 0.7], key:'Liver metastasis'}]}),
    T('Treatment', 'Neoadjuvant therapy and oesophagectomy', 'CT, PET and EUS staging; neoadjuvant chemotherapy or chemoradiation, then oesophagectomy. Palliation: stent for dysphagia.', {k:0.2, grow:{'Oesophageal adenocarcinoma':0.3}}),
  ]},

  eoe:{st:[
    S('Childhood', 'Atopy', 'Allergic disease (asthma, eczema). Food antigens drive a Th2 response in the oesophagus.', {k:0, cam:'eso'}),
    S('Years', 'Eosinophils infiltrate', 'Over 15 eosinophils per high-power field; IL-13 and eotaxin-3 drive it. Rings, furrows and white exudates.', {k:0.6}),
    S('Now', 'Dysphagia and food impaction', 'Fibrosis narrows the oesophagus; adults present with food sticking.', {k:1, cam:'close'}),
    U('Years', 'Fibrostenotic disease', 'Narrow-calibre oesophagus and recurrent impactions.', {k:1.5}),
    T('Treatment', 'PPI, topical steroids, diet, dupilumab', 'PPI, swallowed budesonide or fluticasone, elimination diet, dupilumab; dilate strictures.', {k:0.2}),
  ]},

  gca:{st:[
    S('Decades', 'H. pylori gastritis', 'Chronic gastritis, then atrophy and intestinal metaplasia (Correa cascade).', {k:0.1, grow:{'Gastric cancer':0.3}, cam:'sto'}),
    S('Years', 'Dysplasia to cancer', 'Adenocarcinoma in the antrum.', {k:0.5, grow:{'Gastric cancer':0.6}}),
    S('Diagnosis', 'Weight loss, early satiety, anaemia', 'Iron deficiency from slow bleeding, epigastric pain.', {k:1, cam:'close'}),
    U('Months', 'Spread', 'Virchow node, Sister Mary Joseph nodule, Krukenberg tumours, liver metastases, gastric outlet obstruction.', {k:1.3, grow:{'Gastric cancer':1.3}, fx:[{from:0.158, to:0.176, type:5, amt:1}, {from:'sto', to:0.158, type:1, amt:1}], add:[{t:'mass', at:'seg3', s:[0.7, 0.7, 0.7], key:'Liver metastasis'}]}),
    T('Treatment', 'Perioperative chemotherapy and gastrectomy', 'FLOT chemotherapy around a gastrectomy with D2 lymphadenectomy; eradicate H. pylori.', {k:0.1, show:[], fx:[]}),
  ]},

  zes:{st:[
    S('Years', 'Gastrinoma', 'A neuroendocrine tumour in the gastrinoma triangle (duodenum or pancreatic head); a quarter have MEN1.', {k:0.3, show:['Gastrinoma (gastrinoma triangle)'], fx:[], cam:'duo'}),
    S('Months', 'Acid hypersecretion', 'Gastrin drives parietal cell hyperplasia and massive acid output.', {k:0.6, show:['Gastrinoma (gastrinoma triangle)'], fx:[{from:'d1', to:'d4', type:2, amt:0.3}]}),
    S('Now', 'Multiple distal ulcers and diarrhoea', 'Ulcers beyond the bulb, refractory to treatment; acid inactivates pancreatic lipase (diarrhoea, steatorrhoea).', {k:1, cam:'close'}),
    U('Later', 'Perforation, bleeding, metastases', 'Ulcer complications and liver metastases.', {k:1.3, add:[{t:'mass', at:'seg6', s:[0.7, 0.7, 0.7], key:'Liver metastasis'}]}),
    T('Treatment', 'High-dose PPI and resection', 'High-dose PPI controls acid; surgical resection of localised gastrinoma.', {k:0.2, show:[], fx:[]}),
  ]},

  gp:{st:[
    S('Years', 'Diabetic autonomic neuropathy', 'High glucose damages the vagus and interstitial cells of Cajal.', {k:0.3, peri:0.4, cam:'sto'}),
    S('Now', 'Delayed gastric emptying', 'Nausea, early satiety, vomiting food from hours before; erratic glucose.', {k:1, cam:'close'}),
    U('Later', 'Bezoar and malnutrition', 'Food bezoars, dehydration.', {k:1.3}),
    T('Treatment', 'Glucose control, small meals, prokinetics', 'Small low-fat low-fibre meals, metoclopramide (short term) or erythromycin; gastric stimulator in refractory cases.', {k:0.4, peri:0.5}),
  ]},
};
