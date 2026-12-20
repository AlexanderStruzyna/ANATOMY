// Over-time stages: liver cases. Format in timeline.js.
// Liver look: uC cirrhotic nodules, uD fat (yellow), uB patchy necrosis, uE congestion (nutmeg), uSc size.
const S = (t, h, d, o = {}) => ({t, h, d, ...o});
const U = (t, h, d, o = {}) => ({t, h, d, br:'u', ...o});
const T = (t, h, d, o = {}) => ({t, h, d, br:'t', ...o});

export const TL2 = {
  he:{st:[
    S('Baseline', 'Compensated cirrhosis', 'A scarred liver still clears most ammonia. Portosystemic shunts let some gut blood bypass it.', {k:0.6, asc:0.15, jaund:0.15, v:{hr:80, t:36.9}, cam:'liv', lab:{Na:'134'}}),
    S('Day -3', 'A trigger', 'Constipation, a GI bleed, infection, diuretic-driven low potassium or a sedative. Low potassium raises kidney ammonia production; alkalosis lets ammonia (NH3) cross into the brain.', {k:0.8, lab:{K:'3.2', Na:'131'}}),
    S('Arrival', 'Confusion and asterixis', 'Ammonia reaches astrocytes, which turn it into glutamine; they swell and neurotransmission fails. Day-night reversal, flapping tremor, then drowsiness (West Haven grade 2).', {k:1, cam:'liv'}),
    U('Day 2', 'Grade 3 to 4: coma', 'Somnolence, then coma. The airway is at risk of aspiration.', {k:1.2, v:{hr:104, rr:10, spo2:92}, lab:{GCS:'7'}}),
    T('Day 1', 'Lactulose and find the trigger', 'Lactulose acidifies the colon (NH3 becomes NH4+, trapped and excreted) and speeds transit: titrate to 2 to 3 soft stools a day. Treat the trigger: cultures, correct potassium, stop sedatives.', {k:0.9, v:{hr:86}}),
    T('Day 3 onward', 'Clear and prevent', 'Mental state clears. Add rifaximin to prevent recurrence. Consider transplant referral.', {k:0.8, v:{hr:80, t:37}}),
  ]},

  sbp:{st:[
    S('Baseline', 'Cirrhosis with ascites', 'Low ascitic protein (under 1.5 g/dL) means few opsonins in the fluid.', {k:0.8, asc:0.6, v:{hr:84, t:36.9}, cam:'abd'}),
    S('Day -2', 'Bacterial translocation', 'Gut bacteria (E. coli, Klebsiella) cross the leaky bowel wall into lymph and blood and seed the ascites.', {k:0.9, asc:0.7, v:{hr:92, t:37.6}}),
    S('Arrival', 'SBP: PMN over 250', 'Fever, vague pain, confusion or just a worse creatinine. Every cirrhotic admitted with ascites needs a diagnostic tap.', {k:1, cam:'abd'}),
    U('Day 3', 'Septic shock and kidney failure', 'Infection triggers more vasodilation; the kidneys clamp down (HRS-AKI). Mortality climbs steeply.', {k:1.2, v:{hr:122, sbp:78, dbp:40, t:38.8}, lab:{Cr:'3.0', Lactate:'4.2', 'Ascitic PMN':'2400/µL'}}),
    T('Hour 1', 'Ceftriaxone plus albumin', 'Cefotaxime or ceftriaxone, plus albumin 1.5 g/kg on day 1 and 1 g/kg on day 3: it cuts kidney failure and death.', {k:0.9, v:{hr:96, sbp:104, dbp:60}}),
    T('Day 3', 'Response', 'Repeat tap at 48 h: PMN should fall by over 25%. Then lifelong prophylaxis (e.g. ciprofloxacin or trimethoprim-sulfamethoxazole).', {k:0.8, asc:0.5, v:{hr:82, t:37}, lab:{'Ascitic PMN':'120/µL', Cr:'1.2'}}),
  ]},

  hrs:{st:[
    S('Baseline', 'Splanchnic vasodilation', 'Portal hypertension releases nitric oxide: the gut vessels dilate, so effective arterial volume falls even though total body water is high.', {k:0.7, cam:'abd', v:{sbp:108, dbp:62}}),
    S('Week -1', 'Kidneys clamp down', 'RAAS, sympathetic tone and ADH all switch on: sodium and water are kept, the kidney arterioles constrict and GFR falls.', {k:0.85, lab:{Cr:'1.3', 'Urine Na':'under 20'}}),
    S('Arrival', 'HRS-AKI', 'Creatinine rises with bland urine, low urine sodium, no response to 2 days of albumin, no shock, no nephrotoxins. The kidneys are structurally normal.', {k:1}),
    U('Week 2', 'Anuria', 'Without treatment, median survival is weeks.', {k:1.2, v:{sbp:86, dbp:46}, lab:{Cr:'4.6', K:'6.0'}}),
    T('Days 1 to 3', 'Terlipressin plus albumin', 'Terlipressin constricts the splanchnic bed and returns blood to the kidneys; albumin fills the circulation. Norepinephrine is an ICU alternative. Watch for fluid overload and ischemia.', {k:0.9, v:{sbp:112, dbp:62}, lab:{Cr:'1.6'}}),
    T('Definitive', 'Liver transplant', 'Only a new liver reverses the cause.', {k:0.2, org:{liv:{uC:0, uSc:1}, spl:{uSc:1}}, asc:0, jaund:0, v:{hr:78, sbp:122, dbp:74}, lab:{Cr:'1.0'}}),
  ]},

  apap:{st:[
    S('Hour 0', 'Overdose', 'About 90% of a normal dose is conjugated; around 5% becomes the toxic NAPQI via CYP2E1, which glutathione neutralizes. A large dose saturates conjugation.', {k:0, cam:'liv', lab:{'APAP level':'very high', ALT:'normal'}}),
    S('Hours 4 to 24', 'Glutathione runs out', 'NAPQI binds liver proteins in zone 3 (around the central vein, richest in CYP2E1). Few symptoms: nausea only. ALT is still normal; this is the best window for NAC.', {k:0.2, v:{hr:92}, lab:{ALT:'120', INR:'1.2'}, w:'The liver still looks normal.'}),
    S('Hours 24 to 72', 'Hepatic necrosis', 'Centrilobular necrosis spreads: right upper quadrant pain, ALT in the thousands, INR rising.', {k:0.7, v:{hr:104}, lab:{ALT:'4800', INR:'2.6', Bili:'2.4'}, w:'Dark patches of necrosis spread through the liver.'}),
    S('Day 3', 'Acute liver failure', 'Coagulopathy, encephalopathy, hypoglycemia (no glycogen or gluconeogenesis), lactic acidosis and kidney injury.', {k:1, cam:'liv'}),
    U('Day 4', 'Cerebral edema', 'Ammonia drives astrocyte swelling: raised intracranial pressure and herniation. King\'s College criteria (pH under 7.3, or INR over 6.5 with creatinine over 3.4 and grade 3 to 4 encephalopathy) point to transplant.', {k:1.3, v:{hr:120, sbp:150, dbp:70, rr:8}, lab:{pH:'7.18', INR:'7.2', Cr:'3.8', NH3:'over 200'}}),
    T('Any time', 'N-acetylcysteine', 'NAC replenishes glutathione. Best within 8 hours, but give it whenever there is liver injury. ICU, glucose, avoid sedation, list for transplant if criteria met.', {k:0.8, v:{hr:96}}),
    T('Week 2', 'Regeneration', 'Survivors regenerate completely with no scarring.', {k:0, jaund:0, v:{hr:76}, lab:{ALT:'80', INR:'1.1'}}),
  ]},

  ah:{st:[
    S('Years', 'Fatty liver', 'Heavy drinking makes NADH, which blocks fat oxidation: fat fills hepatocytes.', {k:0.4, org:{liv:{uD:0.5, uSc:1.08}}, jaund:0, v:{hr:82, t:36.9}, cam:'liv', w:'The liver turns yellow and enlarges.'}),
    S('Weeks', 'Inflammation', 'Acetaldehyde, gut endotoxin and neutrophils damage hepatocytes (ballooning, Mallory-Denk bodies).', {k:0.7, v:{t:37.6}}),
    S('Arrival', 'Jaundice, fever, tender liver', 'AST about twice ALT (both usually under 300-400), high bilirubin and INR, raised white count. Maddrey 32 or more means severe.', {k:1}),
    U('Month 1', 'High mortality', 'Severe alcohol hepatitis carries a 30 to 50% one-month mortality: infection, kidney failure, bleeding.', {k:1.3, v:{hr:120, sbp:92, t:38.4}, lab:{Bili:'22', Cr:'2.6', INR:'2.6'}}),
    T('Week 1', 'Prednisolone and abstinence', 'Prednisolone 40 mg if Maddrey 32 or more and no infection or bleeding. Lille score at day 7 tells whether to continue. Nutrition, thiamine, treat withdrawal.', {k:0.8, v:{hr:92}}),
    T('Months', 'Abstinence', 'Fat clears; scarring that is already there stays.', {k:0.3, jaund:0.1, v:{hr:78, t:36.9}}),
  ]},

  budd:{st:[
    S('Before', 'A clotting tendency', 'Myeloproliferative neoplasm (JAK2), oral contraceptives, pregnancy or antiphospholipid syndrome.', {k:0, show:[], cam:'liv'}),
    S('Day 1', 'Hepatic veins clot', 'The outflow blocks: blood backs up into the sinusoids (nutmeg liver), the liver swells.', {k:0.5, show:['Hepatic vein thrombus'], asc:0.3, w:'Clots fill the hepatic veins; the liver turns mottled.'}),
    S('Arrival', 'Pain, hepatomegaly, ascites', 'The classic triad. The caudate lobe drains directly to the IVC and enlarges.', {k:1}),
    U('Weeks', 'Liver failure or cirrhosis', 'Untreated it causes liver failure or cirrhosis with portal hypertension.', {k:1.3, v:{hr:110}}),
    T('Treatment', 'Anticoagulation, angioplasty, TIPS', 'Stepwise: anticoagulation, angioplasty or stenting of a short stenosis, TIPS, then transplant.', {k:0.4, show:[], dev:['tips'], asc:0.2}),
  ]},

  pvt:{st:[
    S('Before', 'Inflammation nearby', 'Pancreatitis, sepsis or a clotting tendency.', {k:0.3, show:[], cam:'portal'}),
    S('Day 1', 'The portal vein clots', 'Thrombus spreads from the confluence. The liver still gets arterial blood (the hepatic artery buffer response).', {k:1, w:'A dark clot fills the portal vein.'}),
    U('Day 3', 'Mesenteric venous ischemia', 'If the clot spreads into the SMV, bowel congests and can infarct.', {k:1.3, fx:[{from:0.4, to:0.6, type:3, amt:0.6}], v:{hr:118}, lab:{Lactate:'3.8'}}),
    T('Treatment', 'Anticoagulation', 'Anticoagulate for at least 6 months: most recanalize.', {k:0.2, show:[]}),
  ]},

  abscess:{st:[
    S('Week -2', 'The source', 'Biliary disease (most common), diverticulitis or appendicitis via the portal vein, or bacteremia via the hepatic artery. Klebsiella (especially in diabetics), E. coli, streptococci and anaerobes.', {k:0, show:[], cam:'liv'}),
    S('Week -1', 'An abscess forms', 'Bacteria multiply in the right lobe, which receives most portal flow (streaming). Fever, malaise, RUQ ache.', {k:0.5, grow:{'Liver abscess':0.5}, v:{t:38.4}, w:'A pus collection grows in the right lobe.'}),
    S('Arrival', 'Sepsis with a tender liver', 'High fever, rigors, tender liver, raised ALP and CRP. Ultrasound or CT shows the collection.', {k:1, cam:'close'}),
    U('Later', 'Rupture', 'Rupture into the peritoneum or pleura, or metastatic infection (Klebsiella endophthalmitis, meningitis).', {k:1.3, grow:{'Liver abscess':1.4}, v:{hr:130, sbp:84, dbp:46, t:39.6}}),
    T('Day 1', 'Drain and antibiotics', 'Blood cultures, then antibiotics plus percutaneous drainage for abscesses over about 5 cm.', {k:0.5, dev:['ldrain'], v:{hr:92, t:37.8}}),
    T('Week 6', 'Resolved', 'Antibiotics for 4 to 6 weeks. Look for the source (colonoscopy if Streptococcus anginosus or no biliary cause).', {k:0, show:[], dev:[], v:{hr:76, t:36.9}}),
  ]},

  hcc:{st:[
    S('Years', 'Cirrhosis', 'Repeated injury and regeneration in cirrhosis accumulates mutations. Hepatitis B can cause HCC even without cirrhosis.', {k:0.6, show:[], cam:'liv'}),
    S('Screening', 'A small nodule', 'Ultrasound every 6 months in cirrhosis finds a 2 cm nodule. Arterial-phase enhancement with washout on CT or MRI (LI-RADS 5) is diagnostic without a biopsy, because HCC is fed by the hepatic artery.', {k:0.8, grow:{'Hepatocellular carcinoma':0.5}, w:'A small mass appears in the liver.'}),
    S('Diagnosis', 'Larger tumor', 'AFP is raised in only about half. Staging uses tumor size and number, liver function (Child-Pugh) and performance status (BCLC).', {k:1, cam:'close'}),
    U('Months', 'Vascular invasion and spread', 'Tumor thrombus grows into the portal vein, worsening portal hypertension (variceal bleeding, ascites), then spreads to lungs and bone.', {k:1.2, grow:{'Hepatocellular carcinoma':1.5}, asc:0.4, lab:{AFP:'4800 ng/mL'}}),
    T('Treatment', 'By BCLC stage', 'Very early or early: ablation, resection or transplant (Milan criteria: one tumor up to 5 cm or up to 3 tumors up to 3 cm). Intermediate: chemoembolization. Advanced: atezolizumab plus bevacizumab or other systemic therapy.', {k:0.6, show:[]}),
  ]},

  shockliv:{st:[
    S('Hour 0', 'Shock', 'Cardiogenic or septic shock, or a cardiac arrest, drops liver blood flow. Venous congestion from right heart failure adds to it.', {k:0, cam:'liv', v:{hr:124, sbp:76, dbp:42, rr:24}, lab:{AST:'60', ALT:'50'}}),
    S('Hours 12 to 24', 'Centrilobular necrosis', 'Zone 3 hepatocytes, around the central vein and furthest from oxygenated blood, die first. AST and ALT shoot into the thousands with LDH very high (ALT/LDH ratio under 1.5).', {k:0.7, v:{hr:112, sbp:86, dbp:50}, lab:{AST:'2600', ALT:'1900', LDH:'3800'}, w:'Dark patches of necrosis spread through the liver.'}),
    S('Day 1 to 2', 'Peak injury', 'Transaminases peak. The INR rises, bilirubin rises later and more slowly. Kidney injury and lactic acidosis often travel with it.', {k:1}),
    U('Shock persists', 'Liver failure', 'If perfusion is not restored, failing lactate clearance and gluconeogenesis add hypoglycemia and worsening acidosis.', {k:1.3, v:{hr:132, sbp:70, dbp:38}, lab:{Lactate:'8.4', Glucose:'54', INR:'3.4'}}),
    T('Day 3', 'Restore perfusion', 'Treat the shock (fluids, pressors, fix the heart). Transaminases fall by about half every 1 to 2 days, much faster than in viral hepatitis.', {k:0.4, v:{hr:90, sbp:110, dbp:66}, lab:{AST:'800', ALT:'1100', INR:'1.4'}}),
    T('Week 1', 'Recovered', 'The liver regenerates. The outcome depends on the underlying cause of the shock.', {k:0, v:{hr:80, sbp:118, dbp:70}, lab:{AST:'60', ALT:'90'}}),
  ]},

  refasc:{st:[
    S('Months', 'Ascites builds', 'Portal hypertension raises sinusoidal pressure; splanchnic vasodilation activates RAAS so the kidneys keep sodium; low albumin lowers oncotic pressure.', {k:0.6, asc:0.5, cam:'portal'}),
    S('Arrival', 'Refractory ascites', 'Does not respond to maximal diuretics (spironolactone 400 mg plus furosemide 160 mg) and sodium restriction, or diuretics cause kidney injury or low sodium. Median survival is about 6 months.', {k:1}),
    U('Later', 'SBP, hernias, kidney failure', 'Tense ascites splints the diaphragm, opens umbilical hernias, causes malnutrition, SBP and hepatorenal syndrome.', {k:1.1, asc:1, v:{rr:24, spo2:94}}),
    T('Paracentesis', 'Large-volume paracentesis', 'Drain the fluid, giving albumin 6 to 8 g per liter removed when over 5 L, to prevent circulatory dysfunction.', {k:0.9, dev:['para'], asc:0.3, w:'The ascites drains away.'}),
    T('TIPS', 'TIPS', 'A covered stent from the portal vein to a hepatic vein lowers portal pressure: ascites resolves over weeks in most. Encephalopathy can worsen; refer for transplant.', {k:0.8, dev:['tips'], asc:0.15}),
  ]},

  pbc:{st:[
    S('Years before', 'Autoimmune attack on small bile ducts', 'Mostly in middle-aged women. AMA-positive T cells destroy the small intrahepatic bile ducts (florid duct lesion). Bile acids back up into the liver.', {k:0.3, cam:'liv', lab:{ALP:'160'}}),
    S('Diagnosis', 'Fatigue, itch, high ALP', 'Often found on routine blood tests: cholestatic LFTs (ALP and GGT high) plus a positive AMA. Itch, fatigue, dry eyes and mouth, high cholesterol with xanthelasma.', {k:1}),
    U('10 to 20 years', 'Ductopenia and cirrhosis', 'Ducts disappear (ductopenia), fibrosis bridges between portal tracts, then cirrhosis with jaundice, portal hypertension and fat-soluble vitamin deficiency and osteoporosis.', {k:1.5, org:{liv:{uC:0.9, uSc:0.9}}, jaund:0.5, asc:0.3, lab:{Bili:'4.2', ALP:'520', Alb:'2.9'}}),
    T('Lifelong', 'Ursodeoxycholic acid', 'UDCA 13 to 15 mg/kg/day makes bile less toxic and slows progression in most. Poor response at 1 year: add obeticholic acid or a fibrate (elafibranor, seladelpar). Cholestyramine for itch, bone protection.', {k:0.6, lab:{ALP:'180'}}),
  ]},

  hh:{st:[
    S('Childhood', 'Iron absorption unchecked', 'HFE C282Y homozygosity lowers hepcidin, so ferroportin keeps exporting iron from gut cells into blood whatever the body needs.', {k:0.2, cam:'liv', lab:{'Transferrin saturation':'52%', Ferritin:'280'}}),
    S('Middle age', 'Iron overload', 'Men present at 40 to 50; women later, as menstruation sheds iron. Iron free radicals scar the liver, pancreas (diabetes), heart (cardiomyopathy), joints (2nd and 3rd MCP arthritis), pituitary and skin (bronze).', {k:1}),
    U('Later', 'Cirrhosis and HCC', 'Ferritin over 1000 strongly predicts cirrhosis; HCC risk is then about 20-fold.', {k:1.6, org:{liv:{uC:1, uSc:0.92}}, add:[{t:'mass', at:'seg6', s:[0.9, 0.9, 0.9], key:'Hepatocellular carcinoma'}], lab:{Ferritin:'4200', AFP:'120'}}),
    T('Treatment', 'Venesection', 'Remove 500 mL of blood weekly until ferritin is about 50, then 3 to 4 times a year. Started before cirrhosis, life expectancy is normal. Screen first-degree relatives.', {k:0.4, lab:{Ferritin:'60', 'Transferrin saturation':'38%'}}),
  ]},

  wilson:{st:[
    S('Childhood', 'Copper builds up', 'ATP7B mutations stop the liver putting copper into bile and onto ceruloplasmin. Copper accumulates in hepatocytes for years.', {k:0.3, cam:'liv'}),
    S('Teens to 20s', 'Liver and brain', 'Chronic hepatitis or cirrhosis, and copper in the basal ganglia (tremor, dysarthria, psychiatric change) and cornea (Kayser-Fleischer rings).', {k:0.6, jaund:0.3}),
    S('Arrival', 'Acute liver failure with hemolysis', 'Dying hepatocytes release a burst of copper that destroys red cells (Coombs-negative hemolysis). Clues: ALP very low, ALP to bilirubin ratio under 4, AST to ALT over 2.2.', {k:1}),
    U('Days', 'Fatal without transplant', 'Fulminant Wilson disease is nearly always fatal without a new liver.', {k:1.3, v:{hr:122, sbp:92}, lab:{INR:'4.6', Hb:'6.4'}}),
    T('Treatment', 'Transplant, or chelation for chronic disease', 'Acute failure: urgent transplant (which cures the defect). Chronic disease: chelation (penicillamine or trientine), then zinc to block gut copper absorption; low-copper diet. Screen siblings.', {k:0.1, jaund:0}),
  ]},

  masld:{st:[
    S('Years', 'Insulin resistance', 'Obesity and type 2 diabetes send excess free fatty acids and sugar to the liver, which turns them into triglyceride.', {k:0.4, cam:'liv', lab:{ALT:'40'}}),
    S('Diagnosis', 'Steatohepatitis', 'Fat plus inflammation and ballooning (MASH). Fibrosis stage, estimated with FIB-4 then elastography, predicts outcome far better than ALT.', {k:1}),
    U('Decades', 'Cirrhosis', 'About 1 in 5 with MASH progress to cirrhosis. As fibrosis advances the fat often disappears ("burnt-out"). HCC can arise even before cirrhosis. Most deaths are still cardiovascular.', {k:1.4, org:{liv:{uC:0.9, uD:0.3, uSc:0.95}}, asc:0.2, lab:{Plt:'110', 'FIB-4':'3.6', 'Liver stiffness':'22 kPa'}}),
    T('Year 1', 'Weight loss and risk factors', 'Losing 7 to 10% of body weight resolves inflammation and can regress fibrosis. GLP-1 agonists, resmetirom for F2-F3 MASH, statins for heart risk, bariatric surgery when indicated.', {k:0.3, lab:{ALT:'32', 'Liver stiffness':'7 kPa'}}),
  ]},

  hepb:{st:[
    S('Months before', 'Infection', 'Sexual, blood or perinatal exposure. HBV incubates for 1 to 6 months while the virus multiplies without damaging cells (HBV is not directly cytopathic).', {k:0, cam:'liv', lab:{HBsAg:'positive', ALT:'normal'}}),
    S('Prodrome', 'Immune response starts', 'Cytotoxic T cells start killing infected hepatocytes: fatigue, nausea, arthralgia, rash.', {k:0.5, lab:{ALT:'800'}}),
    S('Arrival', 'Icteric hepatitis', 'Jaundice, dark urine, tender liver, ALT in the thousands.', {k:1}),
    U('Under 1%', 'Acute liver failure', 'A very vigorous immune response destroys too much liver: INR rises, encephalopathy. Antivirals (entecavir or tenofovir) and transplant referral.', {k:1.5, v:{hr:112}, lab:{INR:'3.2', Bili:'14'}}),
    U('5% of adults (90% of newborns)', 'Chronic hepatitis B', 'HBsAg still positive after 6 months: risk of cirrhosis and HCC.', {k:0.6, jaund:0.1, lab:{HBsAg:'positive at 6 months'}}),
    T('Weeks', 'Recovery', 'Most adults clear the virus: HBsAg disappears and anti-HBs appears (lifelong immunity). Supportive care only; vaccinate contacts.', {k:0, jaund:0, lab:{HBsAg:'negative', 'Anti-HBs':'positive'}}),
  ]},

  aih:{st:[
    S('Months', 'Loss of tolerance', 'Mostly women. T cells attack hepatocytes around the portal tracts (interface hepatitis, plasma cells).', {k:0.4, cam:'liv', lab:{ALT:'240'}}),
    S('Diagnosis', 'Acute hepatitis', 'High ALT, high IgG, ANA or anti-smooth muscle antibodies, after other causes are excluded. Biopsy confirms.', {k:1}),
    U('Years', 'Cirrhosis', 'Untreated, about half develop cirrhosis within 5 years.', {k:1.5, org:{liv:{uC:0.8, uSc:0.92}}, asc:0.25}),
    T('Treatment', 'Steroids then azathioprine', 'Prednisolone (or budesonide without cirrhosis) induces remission in most within weeks; azathioprine maintains it. Normal IgG and ALT is the goal.', {k:0.3, jaund:0, lab:{ALT:'28', IgG:'1.3 g/dL'}}),
  ]},

  aflp:{st:[
    S('Third trimester', 'Fetal fatty acid oxidation defect', 'Often a fetus with LCHAD deficiency: unprocessed fatty acids return to the mother and fill her hepatocytes with tiny fat droplets (microvesicular steatosis).', {k:0.4, cam:'liv'}),
    S('Days', 'Nausea, abdominal pain, malaise', 'Then jaundice. Overlap with HELLP and pre-eclampsia (BP is often raised).', {k:0.7}),
    S('Arrival', 'Acute liver failure', 'Hypoglycemia, coagulopathy with low fibrinogen, kidney injury, high uric acid and ammonia. Swansea criteria help diagnosis.', {k:1}),
    U('Days', 'Maternal and fetal death', 'Bleeding, encephalopathy and multiorgan failure.', {k:1.3, v:{hr:128, sbp:96}, lab:{Glucose:'32', INR:'3.6', Fibrinogen:'0.6 g/L'}}),
    T('Hours', 'Stabilize and deliver', 'Glucose, correct coagulopathy (cryoprecipitate), then prompt delivery. The liver usually recovers within 1 to 4 weeks. Test the baby for LCHAD deficiency.', {k:0.2, jaund:0.1, v:{hr:86, sbp:120}}),
  ]},
};
