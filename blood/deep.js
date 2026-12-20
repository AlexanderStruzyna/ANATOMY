// Deep anatomy and physiology for the blood and lab chemistry simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
// Units follow the simulator: conventional US units first, SI in brackets where it helps.
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

// ---------------- anatomy: the parts in more depth ----------------
add('Haemoglobin variants', {aka: ['Hemoglobin', 'HbA', 'HbA2', 'HbF', 'HbS', 'Globin', 'Haem', 'Heme', 'Thalassaemia', 'Thalassemia'],
 sum: 'Haemoglobin is four globin chains, each holding one haem with an iron atom that carries one oxygen. Which chains are made, and whether they are normal, explains sickle cell disease and the thalassaemias.',
 groups: [
 ['The molecule', [
  p('Haem', 'A protoporphyrin ring holding one ferrous (Fe2+) iron; made in the mitochondria of red cell precursors, starting with ALA synthase (needs vitamin B6).', 'Binds one O2 molecule reversibly; four per haemoglobin.', 'Lead blocks ALA dehydratase and ferrochelatase (basophilic stippling, raised zinc protoporphyrin). Porphyrias are blocks further along the same pathway.', 'Hb about 1.34 mL O2 per gram when fully saturated'),
  p('Globin chains', 'Two alpha-like and two beta-like chains. Alpha genes: two on each chromosome 16 (four in all). Beta, delta and gamma genes on chromosome 11.', 'Shape the haem pocket and let the four units cooperate.', 'Losing alpha genes gives alpha thalassaemia (1 gene silent, 2 trait, 3 HbH disease, 4 hydrops fetalis). Beta mutations give beta thalassaemia.'),
  p('T and R states', 'Deoxygenated haemoglobin sits in a tense (T) shape with low oxygen affinity; binding one O2 tips it toward the relaxed (R) shape.', 'Cooperative binding gives the sigmoid dissociation curve: loads fully in the lung, unloads steeply in tissue.', 'Myoglobin, with one chain, has a hyperbolic curve and only releases oxygen at very low PO2.'),
 ]],
 ['Normal and abnormal types', [
  p('HbA (alpha2 beta2)', 'The main adult haemoglobin.', 'Oxygen carriage.', 'Measured as total Hb on the count; electrophoresis or HPLC separates the types.', 'About 95 to 98 percent of adult Hb'),
  p('HbA2 (alpha2 delta2)', 'A minor adult haemoglobin.', 'Little functional role.', 'Raised above 3.5 percent in beta thalassaemia trait, the classic clue in a microcytosis with normal iron studies.', '2 to 3.5 percent'),
  p('HbF (alpha2 gamma2)', 'Fetal haemoglobin; gamma chains bind 2,3-BPG poorly, so oxygen affinity is higher.', 'Pulls oxygen across the placenta from maternal blood.', 'Switches to HbA over the first 6 months, which is why sickle cell and beta thalassaemia show up after early infancy. Hydroxyurea raises HbF and reduces sickling.', 'Under 1 percent in adults; P50 about 19 mmHg'),
  p('HbS', 'A single amino acid change (glutamate to valine at position 6 of beta globin).', 'Deoxygenated HbS polymerises into long fibres that distort the cell into a sickle.', 'Triggers: hypoxia, acidosis, dehydration, cold. Trait (HbAS, about 40 percent HbS) rarely sickles except at extremes; disease is HbSS or HbS with C or beta thalassaemia.', 'Goal HbS under 30 percent after exchange transfusion for stroke or chest syndrome'),
  p('HbC and other variants', 'HbC (glutamate to lysine at position 6) forms crystals; HbE is common in Southeast Asia and behaves like a mild beta thalassaemia.', 'Variants change solubility, stability or oxygen affinity.', 'High-affinity variants cause erythrocytosis with a low P50; unstable variants cause Heinz-body haemolysis.'),
 ]],
 ['Altered haemoglobin', [
  p('Methaemoglobin', 'Haem iron oxidised to ferric (Fe3+), which cannot carry oxygen and makes the rest bind more tightly.', 'Normally kept under 1 to 2 percent by NADH cytochrome b5 reductase.', 'Causes: dapsone, benzocaine and other topical anaesthetics, nitrites, rasburicase. Pulse oximetry drifts toward 85 percent; chocolate-brown blood. Methylene blue 1 to 2 mg/kg IV, but not in G6PD deficiency.', 'Cyanosis visible at about 1.5 g/dL; treat if over 20 percent with symptoms or over 30 percent'),
  p('Carboxyhaemoglobin', 'Carbon monoxide bound to haem with about 200 to 250 times the affinity of oxygen.', 'Blocks oxygen carriage and shifts the curve left.', 'Standard pulse oximetry reads it as oxyhaemoglobin, so SpO2 looks normal. Measure on co-oximetry. 100 percent oxygen shortens the half-life from about 5 hours to about 1 hour.', 'Non-smokers under 3 percent, smokers up to 10 percent'),
  p('Glycated haemoglobin (HbA1c)', 'Glucose attached non-enzymatically to HbA over the life of the cell.', 'Reflects average glucose over about 8 to 12 weeks.', 'Falsely low when red cells live a short time (haemolysis, bleeding, recent transfusion, pregnancy); falsely high with iron deficiency. Variants can interfere with some methods.', 'Normal under 5.7 percent; diabetes 6.5 percent or more'),
 ]],
 ]});

add('Red cell membrane and metabolism', {aka: ['Spectrin', 'Band 3', 'Glycolysis', 'Pentose phosphate pathway', 'Glutathione', 'Rapoport-Luebering shunt'],
 sum: 'A red cell has no nucleus and no mitochondria. It lives 120 days on glycolysis alone, with a flexible skeleton that lets an 8 micrometre cell squeeze through 3 micrometre splenic slits.',
 groups: [
 ['Membrane and skeleton', [
  p('Spectrin and ankyrin', 'A mesh of spectrin under the lipid bilayer, tied to it vertically by ankyrin and band 3, and horizontally through protein 4.1 and actin.', 'Lets the cell deform and spring back.', 'Vertical defects (ankyrin, spectrin, band 3) cause hereditary spherocytosis: cells lose membrane, become spheres and are trapped in the spleen. Horizontal defects cause elliptocytosis.', 'MCHC often over 36 g/dL in spherocytosis'),
  p('Band 3 (anion exchanger 1)', 'The commonest membrane protein, swapping chloride for bicarbonate.', 'The chloride shift: carries CO2 as plasma bicarbonate.', 'Also anchors the skeleton. Southeast Asian ovalocytosis is a band 3 variant.'),
  p('Blood group antigens', 'Sugars and proteins on the membrane: ABO (sugars), Rh (membrane proteins), Kell, Duffy, Kidd and many more.', 'Mostly structural or transport roles.', 'Antibodies against them cause transfusion reactions and haemolytic disease of the newborn. Duffy-negative cells resist Plasmodium vivax.'),
  p('Sodium-potassium pump', 'Na/K-ATPase in the membrane, running on ATP from glycolysis.', 'Keeps potassium high inside the cell and water content stable.', 'In cold stored blood the pump stops and potassium leaks out, so old units carry a potassium load (a risk in rapid or neonatal transfusion). A sample left to cool before spinning shows false hyperkalaemia.', 'Red cell K about 100 mmol/L'),
 ]],
 ['Energy and defence', [
  p('Glycolysis (Embden-Meyerhof)', 'Glucose to lactate, the only ATP source in a red cell.', 'Powers ion pumps and keeps the membrane flexible.', 'Pyruvate kinase deficiency is the commonest glycolytic cause of chronic haemolysis. Red cells in the tube keep using glucose, so an unspun sample reads glucose falsely low (about 5 to 7 percent per hour).'),
  p('Pentose phosphate pathway and G6PD', 'Glucose-6-phosphate dehydrogenase makes NADPH, which keeps glutathione reduced.', 'The only defence against oxidant damage in a red cell.', 'G6PD deficiency (X-linked): oxidant drugs (primaquine, dapsone, rasburicase, methylene blue), fava beans or infection cause bite cells and Heinz bodies. Test after the episode, because young cells have more enzyme.'),
  p('Rapoport-Luebering shunt', 'A side branch of glycolysis that makes 2,3-bisphosphoglycerate.', 'Lowers oxygen affinity so tissues get more.', 'Rises in anaemia, altitude and chronic hypoxia. Falls in stored blood and with hypophosphataemia, shifting the curve left.'),
 ]],
 ]});

add('Vessel wall and platelet receptors', {aka: ['Endothelium', 'Glycoprotein IIb/IIIa', 'GPIb', 'P2Y12', 'ADAMTS13', 'Weibel-Palade bodies', 'Platelet granules'],
 sum: 'Bleeding stops where a healthy vessel wall, which actively prevents clotting, is breached and exposes collagen and tissue factor to platelets and plasma.',
 groups: [
 ['The vessel wall', [
  p('Endothelium', 'One cell layer lining every vessel, covered by a sugar-rich glycocalyx.', 'Keeps blood fluid: nitric oxide and prostacyclin stop platelets, thrombomodulin turns thrombin into an anticoagulant, heparan sulphate boosts antithrombin, tPA starts fibrinolysis.', 'Sepsis, trauma and surgery shed the glycocalyx and switch the wall to pro-clotting, a root of DIC and capillary leak.'),
  p('Weibel-Palade bodies', 'Storage granules inside endothelial cells holding von Willebrand factor and P-selectin.', 'Released on injury, adrenaline or vasopressin.', 'Desmopressin (DDAVP) empties them, raising vWF and factor VIII 2 to 5 fold: used in type 1 von Willebrand disease, mild haemophilia A and uraemic bleeding.', 'Desmopressin 0.3 micrograms/kg IV; works for a few doses before stores run out'),
  p('Subendothelial collagen', 'Types I and III collagen under the endothelium.', 'The first surface platelets stick to.', 'Scurvy (vitamin C) and Ehlers-Danlos weaken it and cause bruising with normal clotting tests.'),
  p('Tissue factor', 'A membrane protein on fibroblasts and smooth muscle around vessels, not normally touching blood.', 'Binds factor VIIa to start coagulation.', 'Monocytes express it in sepsis and cancer cells shed it, which drives DIC and cancer-associated clots.'),
  p('ADAMTS13', 'A plasma enzyme made by the liver.', 'Trims ultra-large vWF strands into smaller, less sticky ones.', 'Severe deficiency (under 10 percent, usually an autoantibody) causes TTP. Send the level before plasma exchange.', 'Normal over 50 percent'),
 ]],
 ['Platelet receptors and granules', [
  p('GPIb-IX-V', 'Platelet receptor for von Willebrand factor.', 'Tethers platelets at high shear, as in arteries and small vessels.', 'Missing in Bernard-Soulier syndrome (large platelets, low count).'),
  p('GPVI and alpha2-beta1', 'Collagen receptors.', 'Firm adhesion and platelet activation.', 'Some snake venoms and rare inherited defects act here.'),
  p('P2Y12', 'ADP receptor.', 'Amplifies activation and keeps GPIIb/IIIa switched on.', 'Blocked by clopidogrel and prasugrel (irreversible) and ticagrelor (reversible). Stop clopidogrel and ticagrelor 5 days and prasugrel 7 days before major surgery.'),
  p('COX-1 and thromboxane A2', 'Platelet enzyme making thromboxane A2.', 'Recruits more platelets and constricts vessels.', 'Aspirin blocks COX-1 permanently for the life of the platelet, so the effect lasts 7 to 10 days; NSAIDs block it reversibly.', 'Platelet life 7 to 10 days'),
  p('GPIIb/IIIa (alpha-IIb beta-3)', 'The commonest platelet receptor.', 'Once activated, binds fibrinogen and vWF to link platelets together (aggregation).', 'Missing in Glanzmann thrombasthenia (normal count, no aggregation). Blocked by eptifibatide and tirofiban.', 'About 50,000 to 80,000 copies per platelet'),
  p('PAR-1', 'Thrombin receptor on platelets.', 'Thrombin is the strongest platelet activator.', 'Blocked by vorapaxar (rarely used).'),
  p('Alpha and dense granules', 'Alpha granules: vWF, fibrinogen, factor V, platelet factor 4, growth factors. Dense granules: ADP, serotonin, calcium.', 'Released on activation to recruit more platelets and feed the clotting reactions.', 'Platelet factor 4 bound to heparin is the target of the HIT antibody. Grey platelet syndrome lacks alpha granules.'),
 ]],
 ]});

add('Coagulation factors', {aka: ['Clotting factors', 'Factor VII', 'Factor VIII', 'Factor IX', 'Factor X', 'Prothrombin', 'Vitamin K', 'Factor V Leiden', 'Antithrombin'],
 sum: 'Most clotting factors are liver-made enzymes that circulate inactive. Their half-lives explain which test changes first in liver failure, warfarin and replacement therapy.',
 groups: [
 ['The factors', [
  p('Factor I (fibrinogen)', 'Liver protein, the substrate of the whole system.', 'Thrombin cuts it into fibrin, which polymerises into the clot mesh.', 'The first factor to run out in major bleeding. Replace with cryoprecipitate or fibrinogen concentrate below 150 to 200 mg/dL.', '200 to 400 mg/dL (2 to 4 g/L); half-life 3 to 5 days'),
  p('Factor II (prothrombin)', 'Vitamin K-dependent zymogen.', 'Becomes thrombin, the central enzyme: makes fibrin, activates platelets and factors V, VIII, XI and XIII, and switches on protein C.', 'Its long half-life is why warfarin needs 5 days and bridging to be fully effective.', 'Half-life about 60 to 72 hours'),
  p('Factor V', 'Cofactor made by the liver and stored in platelets.', 'Speeds prothrombin conversion by Xa about 300,000 fold (prothrombinase).', 'Factor V Leiden resists activated protein C, the commonest inherited clotting tendency in people of European ancestry. Low V with low VII points to liver failure, not vitamin K lack.', 'Half-life about 12 to 36 hours'),
  p('Factor VII', 'Vitamin K-dependent; partner of tissue factor.', 'Starts coagulation.', 'Shortest half-life, so the PT and INR are the first tests to rise in liver failure and early in warfarin therapy.', 'Half-life about 4 to 6 hours'),
  p('Factor VIII', 'Made mainly in liver sinusoidal endothelium; carried and protected by vWF.', 'Cofactor for IXa (the tenase complex).', 'Deficiency is haemophilia A (X-linked). Low in von Willebrand disease because vWF protects it. An acute phase reactant, high in pregnancy and inflammation.', 'Half-life 8 to 12 hours; normal 50 to 150 percent'),
  p('Factor IX', 'Vitamin K-dependent.', 'With VIIIa activates factor X.', 'Deficiency is haemophilia B. Both haemophilias prolong the aPTT with a normal PT.', 'Half-life about 18 to 24 hours'),
  p('Factor X', 'Vitamin K-dependent; where both arms meet.', 'With Va makes thrombin.', 'Target of apixaban, rivaroxaban and edoxaban, and indirectly of heparins via antithrombin. Andexanet alfa is a decoy Xa. Amyloid can bind it (acquired X deficiency).', 'Half-life about 40 hours'),
  p('Factor XI', 'Contact factor activated by thrombin.', 'Feeds more thrombin generation.', 'Deficiency (haemophilia C, common in Ashkenazi Jewish people) bleeds mainly after surgery or trauma.'),
  p('Factor XII', 'Contact factor activated by negative surfaces.', 'Starts the aPTT reaction in the tube but is not needed in the body.', 'Deficiency prolongs the aPTT a lot with no bleeding.'),
  p('Factor XIII', 'Transglutaminase activated by thrombin.', 'Cross-links fibrin so the clot is stable.', 'Deficiency bleeds with a normal PT and aPTT (delayed bleeding, poor wound healing, umbilical stump bleeding).'),
 ]],
 ['Vitamin K and natural anticoagulants', [
  p('Vitamin K cycle', 'Vitamin K is the cofactor for gamma-carboxylation of II, VII, IX, X, protein C and protein S; VKORC1 recycles it.', 'Carboxylated factors bind calcium and phospholipid surfaces.', 'Warfarin blocks VKORC1. Lack of vitamin K: poor diet, antibiotics, malabsorption, cholestasis, newborns (vitamin K at birth). IV vitamin K starts working in 4 to 6 hours.', 'Vitamin K 5 to 10 mg IV for warfarin with major bleeding (plus 4-factor PCC)'),
  p('Antithrombin', 'Liver serine protease inhibitor.', 'Neutralises thrombin and Xa; heparin speeds it about 1000 fold.', 'Low in DIC, liver disease, nephrotic syndrome and on heparin infusion; deficiency can cause heparin resistance.', '80 to 120 percent'),
  p('Protein C and protein S', 'Vitamin K-dependent; protein C is switched on by thrombin bound to endothelial thrombomodulin, protein S is its cofactor.', 'Activated protein C destroys factors Va and VIIIa.', 'Protein C half-life about 8 hours, so early warfarin without heparin can cause skin necrosis. Purpura fulminans in meningococcal sepsis.'),
  p('Tissue factor pathway inhibitor', 'Endothelial and plasma inhibitor.', 'Shuts down the tissue factor-VIIa-Xa complex after the first burst.', 'Heparin releases it from endothelium.'),
 ]],
 ]});

add('Blood groups and blood products', {aka: ['ABO', 'Rh D', 'Crossmatch', 'Type and screen', 'Packed red cells', 'Fresh frozen plasma', 'Cryoprecipitate', 'Platelet transfusion', 'Transfusion reaction'],
 sum: 'Blood groups are antigens on red cells; matching them prevents antibody attack. Each blood product replaces one thing and has its own storage, dose and risks.',
 groups: [
 ['Groups and matching', [
  p('ABO system', 'Sugar antigens A and B on red cells and many tissues. People make IgM antibodies against the antigens they lack, without prior exposure.', 'Determines red cell and plasma compatibility.', 'ABO-incompatible red cells cause immediate intravascular haemolysis; almost always a labelling or identification error. Group O red cells suit anyone; group AB plasma suits anyone.', 'US: O about 45 percent, A 40, B 11, AB 4'),
  p('Rh D', 'A membrane protein; Rh D negative people make IgG anti-D after exposure (transfusion or pregnancy).', 'The second most important group.', 'Anti-D crosses the placenta and causes haemolytic disease of the fetus. Rh D negative mothers get anti-D immunoglobulin at 28 weeks and within 72 hours of birth or a sensitising event. Emergency O negative is kept for females of childbearing age.', 'About 15 percent of white people are Rh D negative'),
  p('Type and screen', 'ABO and Rh D group plus a screen of the patient plasma against reagent cells for other antibodies.', 'Finds antibodies before blood is needed.', 'A positive screen means antibody identification and antigen-negative units, which can take hours. A sample is usually valid for 72 hours in a recently pregnant or transfused patient.'),
  p('Crossmatch', 'Electronic (computer check of groups) or serological (patient plasma against donor cells).', 'Final compatibility check for red cells.', 'In massive bleeding use uncrossmatched group O, then group-specific blood once the group is known.'),
 ]],
 ['Products', [
  p('Packed red cells', 'About 300 mL with haematocrit 55 to 65 percent, stored at 1 to 6 degrees C for up to 42 days.', 'Raises oxygen-carrying capacity.', 'Restrictive threshold Hb 7 g/dL for most ICU patients, 8 g/dL in cardiac and orthopaedic surgery or known heart disease. Give one unit and recheck when not bleeding.', 'One unit raises Hb about 1 g/dL (Hct about 3 percent) in an adult'),
  p('Platelets', 'Apheresis unit or pooled from 4 to 6 donors, stored at 20 to 24 degrees C with agitation for 5 to 7 days.', 'Replaces platelets.', 'Room temperature storage makes platelets the product most likely to carry bacteria. Thresholds: 10,000 prophylaxis, 50,000 for most procedures or bleeding, 100,000 for neurosurgery or intracranial bleeding. Avoid in TTP and HIT unless life-threatening bleeding.', 'One adult dose raises the count about 30,000/microlitre (30 x10^9/L)'),
  p('Fresh frozen plasma', 'Plasma frozen within hours of collection, about 250 mL per unit; must be ABO compatible and takes about 20 to 30 minutes to thaw.', 'Replaces all clotting factors.', 'Dose 10 to 15 mL/kg. Large volume, so TACO risk; PCC is faster for warfarin reversal. Not useful for an INR under about 1.7.', 'Dose 10 to 15 mL/kg raises factors about 20 to 30 percent'),
  p('Cryoprecipitate', 'The cold-insoluble part of thawed plasma, rich in fibrinogen, factor VIII, vWF and factor XIII.', 'Mainly a fibrinogen source.', 'Give in bleeding with fibrinogen under 150 to 200 mg/dL, in obstetric haemorrhage (target over 200) and after thrombolysis bleeding.', 'One adult pool (about 10 units) raises fibrinogen roughly 70 to 100 mg/dL'),
  p('Factor concentrates', '4-factor prothrombin complex concentrate (II, VII, IX, X plus proteins C and S), fibrinogen concentrate, recombinant factors.', 'Small volume, fast, no thawing.', '4F-PCC 25 to 50 units/kg (by INR) with vitamin K for warfarin bleeding; also used off label for factor Xa inhibitor bleeding when andexanet is not available.'),
 ]],
 ['Transfusion reactions', [
  p('Acute haemolytic reaction', 'ABO-incompatible cells destroyed in the vessel within minutes.', 'Complement lysis releases free haemoglobin.', 'Fever, back pain, hypotension, red urine, DIC. Stop the transfusion, keep the line, recheck identity, send DAT, LDH, haptoglobin, bilirubin; fluids and support.'),
  p('Febrile non-haemolytic and allergic', 'Cytokines in the bag or antibodies to donor white cells; IgE to donor plasma proteins.', 'Fever 1 degree C or more without haemolysis; hives or anaphylaxis.', 'Leucoreduction reduces fevers. Anaphylaxis in IgA deficiency with anti-IgA; use washed products.'),
  p('TRALI', 'Donor antibodies (anti-HLA or anti-HNA) activate the patient neutrophils in the lung.', 'Non-cardiogenic pulmonary oedema within 6 hours.', 'Hypoxia, bilateral infiltrates, often hypotension and fever; diuretics do not help. Report to the blood bank. Plasma from male donors lowered the risk.'),
  p('TACO', 'Volume overload from transfusion.', 'Cardiogenic pulmonary oedema within 12 hours.', 'Hypertension, raised JVP, high BNP, responds to diuretics. Risk: elderly, heart or kidney failure, positive balance. Transfuse slowly, one unit at a time.'),
  p('Delayed haemolytic reaction', 'An anamnestic IgG response to a minor antigen (Kidd, Duffy, Kell) from a past transfusion or pregnancy.', 'Extravascular haemolysis 3 to 14 days later.', 'Falling Hb, rising bilirubin and a new positive DAT a week after transfusion. In sickle cell disease it can cause hyperhaemolysis.'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Oxygen transport', {kind: 'phys', aka: ['Oxygen content', 'Oxygen delivery', 'DO2', 'Oxygen dissociation curve', 'P50', 'Bohr effect', 'Haldane effect', 'CO2 transport', 'SvO2', 'Pulse oximetry'],
 sum: 'Almost all oxygen in blood rides on haemoglobin. Delivery depends on haemoglobin, saturation and cardiac output, and the dissociation curve decides how easily it is let go.',
 groups: [
 ['Content and delivery', [
  p('Arterial oxygen content (CaO2)', 'CaO2 = 1.34 x Hb x SaO2 + 0.003 x PaO2 (Hb in g/dL, PaO2 in mmHg).', 'Total oxygen carried per decilitre of blood.', 'Dissolved oxygen is tiny, so a PaO2 of 300 adds little once saturation is full; Hb matters far more. Halving Hb halves content; dropping SaO2 from 98 to 88 percent loses only about 10 percent.', 'About 20 mL O2/dL'),
  p('Oxygen delivery (DO2)', 'DO2 = cardiac output x CaO2 x 10.', 'Oxygen sent to the tissues each minute.', 'Raise it with fluids or inotropes (output), transfusion (Hb) or oxygen (SaO2). Lactate rises when delivery falls below what tissues need.', 'About 1000 mL/min (about 600 mL/min/m2)'),
  p('Oxygen consumption and extraction', 'Tissues use about a quarter of what is delivered.', 'Extraction rises when delivery falls, until about 60 to 70 percent, then consumption becomes delivery-dependent.', 'Fever, shivering, work of breathing and seizures raise consumption 10 to 50 percent or more.', 'VO2 about 250 mL/min; extraction about 25 percent'),
  p('Mixed and central venous saturation', 'Saturation of blood returning to the heart (SvO2 pulmonary artery, ScvO2 superior vena cava).', 'Reflects the balance of delivery and use.', 'Low (under 65 to 70 percent): low output, anaemia, hypoxia or high demand. High with a high lactate: cells cannot use oxygen (late sepsis, cyanide, mitochondrial failure) or shunting.', 'SvO2 65 to 75 percent; ScvO2 about 70 percent or more'),
 ]],
 ['The dissociation curve', [
  p('P50', 'The PO2 at which haemoglobin is 50 percent saturated.', 'A single number for oxygen affinity.', 'A higher P50 (right shift) unloads more oxygen to tissue; a lower P50 (left shift) holds on.', 'About 27 mmHg; SaO2 90 percent at PaO2 about 60 mmHg; venous PO2 40 gives about 75 percent'),
  p('Right shift (Bohr effect)', 'Raised H+ (acidosis), CO2, temperature and 2,3-BPG lower affinity.', 'Exercising, hot, acidic tissue gets more oxygen.', 'Explains why correcting acidosis with bicarbonate can reduce oxygen unloading.'),
  p('Left shift', 'Alkalosis, hypothermia, low 2,3-BPG (stored blood, hypophosphataemia), carbon monoxide, methaemoglobin, HbF.', 'Haemoglobin grips oxygen more tightly.', 'A normal SaO2 does not guarantee tissue oxygen when the curve is shifted left; aggressive hyperventilation and cooling both do this.'),
  p('Pulse oximetry', 'Compares absorption of red (660 nm) and infrared (940 nm) light in pulsing blood.', 'Estimates SaO2 continuously.', 'Unreliable with poor perfusion, motion, nail polish, carbon monoxide (reads high), methaemoglobin (drifts to 85) and below about 80 percent. Overestimates saturation in people with darker skin, so check an arterial gas when it matters.', 'Accuracy about plus or minus 2 to 3 percent above 90'),
 ]],
 ['Carbon dioxide', [
  p('How CO2 is carried', 'About 70 percent as bicarbonate (carbonic anhydrase in red cells), 20 to 25 percent as carbamino compounds on haemoglobin, 5 to 10 percent dissolved.', 'Moves CO2 from tissue to lung.', 'Bicarbonate leaves the red cell in exchange for chloride (the chloride shift via band 3), so venous red cells swell slightly.', 'PvCO2 about 46 mmHg; PaCO2 35 to 45 mmHg'),
  p('Haldane effect', 'Deoxygenated haemoglobin binds more CO2 and H+.', 'Helps tissues load CO2 and lungs unload it.', 'Giving high oxygen to a CO2-retaining COPD patient releases CO2 from haemoglobin, one reason PaCO2 rises (with V/Q mismatch).'),
 ]],
 ['Anaemia and its compensation', [
  p('Compensation for anaemia', 'Higher cardiac output, more extraction, more 2,3-BPG, redistribution to brain and heart, more EPO.', 'Keeps delivery near normal until Hb is quite low.', 'Healthy people tolerate Hb near 7 g/dL at rest; coronary disease or high demand lowers tolerance. Chronic anaemia is tolerated far better than acute loss.', 'EPO rises exponentially as Hb falls below about 12 g/dL'),
  p('Acute blood loss', 'Hb is unchanged at first because plasma and cells are lost together.', 'Haemodilution from fluids and transcapillary refill lowers Hb over hours.', 'Judge early haemorrhage by haemodynamics and lactate, not the first Hb. Class IV (over 40 percent loss) needs immediate blood.', 'Adult blood volume about 70 mL/kg (65 women, 75 men)'),
 ]],
 ]});

add('Haemostasis step by step', {kind: 'phys', aka: ['Hemostasis', 'Cell-based model of coagulation', 'Primary haemostasis', 'Secondary haemostasis', 'Fibrinolysis', 'PT', 'aPTT', 'TEG', 'ROTEM', 'Viscoelastic testing'],
 sum: 'Bleeding stops in overlapping steps: the vessel narrows, platelets plug the hole, a thrombin burst on the platelet surface builds fibrin, and fibrinolysis later remodels the clot.',
 groups: [
 ['Primary haemostasis (the platelet plug)', [
  p('Vasoconstriction', 'Smooth muscle spasm and thromboxane, serotonin and endothelin.', 'Slows flow at the injury for seconds to minutes.', 'Small cut arteries retract and constrict; longitudinal tears bleed more.'),
  p('Adhesion', 'vWF binds exposed collagen and grabs platelet GPIb; collagen binds GPVI directly.', 'Platelets stick to the wound.', 'Von Willebrand disease and antiplatelet drugs cause mucosal bleeding, nosebleeds, heavy periods and long bleeding after small cuts.'),
  p('Activation and secretion', 'Platelets change shape, flip negatively charged phospholipid to the outside and release ADP and thromboxane.', 'Recruits more platelets and gives a surface for clotting factors.', 'Uraemia blocks this step (treat with dialysis, desmopressin, correcting anaemia).'),
  p('Aggregation', 'Activated GPIIb/IIIa binds fibrinogen bridges between platelets.', 'Builds the plug.', 'Low fibrinogen weakens the plug as well as the clot.'),
 ]],
 ['Coagulation (the cell-based model)', [
  p('Initiation', 'Tissue factor on cells outside the vessel binds VIIa, which activates X and IX; Xa with Va makes a small amount of thrombin.', 'A spark of thrombin.', 'TFPI shuts this down quickly, so the next steps are needed.', 'About 1 percent of the final thrombin'),
  p('Amplification', 'That thrombin activates platelets and factors V, VIII (freed from vWF) and XI.', 'Prepares the platelet surface.', 'Thrombin is also the strongest platelet activator, tying the two systems together.'),
  p('Propagation', 'On the platelet surface tenase (IXa with VIIIa) makes Xa, and prothrombinase (Xa with Va) makes a thrombin burst.', 'Converts fibrinogen to fibrin; XIIIa cross-links it.', 'Why haemophilia bleeds badly: without VIII or IX the burst never happens, though initiation works. Calcium and warmth are needed at each step.'),
  p('Lethal triad', 'Hypothermia, acidosis and coagulopathy feed each other.', 'Enzymes slow about 10 percent per degree C fall; acidosis below pH 7.2 cuts thrombin generation.', 'Warm everything, give calcium, limit crystalloid and transfuse in ratio. Labs run at 37 degrees C so hide the effect of cold.', 'Keep temperature over 36 degrees C and ionised calcium over 1.1 mmol/L'),
 ]],
 ['Breaking the clot down', [
  p('Fibrinolysis', 'tPA from endothelium converts plasminogen to plasmin on the fibrin surface.', 'Plasmin cuts fibrin, restoring flow as the wall heals.', 'Tranexamic acid blocks plasminogen binding to fibrin; given within 3 hours in trauma and in postpartum haemorrhage.', 'TXA 1 g IV over 10 minutes'),
  p('Brakes on fibrinolysis', 'PAI-1 inhibits tPA; alpha-2-antiplasmin inhibits plasmin; TAFI removes binding sites.', 'Keeps lysis local.', 'Sepsis raises PAI-1 (fibrinolysis shut down, clot-heavy DIC). Trauma and liver surgery can cause hyperfibrinolysis.'),
  p('D-dimer', 'Fragment containing two cross-linked D domains, released when plasmin breaks cross-linked fibrin.', 'Proves clot was made and broken down.', 'Sensitive but not specific: raised after surgery, in sepsis, pregnancy, cancer, age. A normal D-dimer with low or intermediate clinical probability rules out VTE.', 'Age-adjusted cut-off over 50: age x 10 ng/mL FEU'),
 ]],
 ['Reading clotting tests', [
  p('PT and INR', 'Time to clot after adding tissue factor and calcium to citrated plasma.', 'Tests VII plus the common pathway (X, V, II, fibrinogen).', 'Raised by warfarin, vitamin K lack, liver failure, DIC. INR was built for warfarin; it is a poor guide to bleeding in liver disease.', 'PT about 11 to 13.5 seconds; INR 0.8 to 1.2'),
  p('aPTT', 'Time to clot after adding a contact activator, phospholipid and calcium.', 'Tests XII, XI, IX, VIII plus the common pathway.', 'Raised by unfractionated heparin, haemophilias, von Willebrand disease (low VIII), lupus anticoagulant (which clots, not bleeds), factor XII lack. A mixing study corrects with a factor deficiency but not with an inhibitor.', 'About 25 to 35 seconds'),
  p('Thrombin time and anti-Xa', 'Thrombin time: clotting after adding thrombin. Anti-Xa: measures heparin or Xa inhibitor activity.', 'Thrombin time tests fibrinogen and thrombin inhibitors; anti-Xa quantifies drug.', 'A normal thrombin time excludes significant dabigatran. Anti-Xa guides heparin dosing when the aPTT is unreliable.', 'UFH anti-Xa target 0.3 to 0.7 units/mL'),
  p('Viscoelastic tests (TEG, ROTEM)', 'Whole blood clot strength traced over time.', 'Shows clotting time, build rate, maximum strength and lysis in one test within 10 to 20 minutes.', 'Long R or CT: give plasma or PCC. Low angle or low fibrinogen trace: cryoprecipitate or fibrinogen. Low MA or MCF: platelets and fibrinogen. High LY30: tranexamic acid.', 'TEG LY30 over 3 percent suggests hyperfibrinolysis'),
 ]],
 ]});

add('Red cell life cycle', {kind: 'phys', aka: ['Erythropoiesis', 'Erythropoietin', 'EPO', 'Reticulocyte count', 'Haemolysis', 'Hemolysis', 'Bilirubin metabolism', 'Iron recycling'],
 sum: 'About 200 billion red cells are made and destroyed every day. Matching the two keeps Hb steady; reading the reticulocyte count and haemolysis markers shows which side has failed.',
 groups: [
 ['Making red cells', [
  p('Erythropoietin', 'A hormone made by peritubular interstitial cells in the renal cortex when oxygen delivery falls (via HIF).', 'Stops red cell precursors dying and drives them to mature.', 'Kidney disease lowers EPO, giving a normocytic anaemia. Erythropoiesis-stimulating agents raise thrombosis and stroke risk if Hb is pushed above about 11 to 12 g/dL. HIF stabilisers are an oral alternative.', 'Serum EPO about 4 to 25 mU/mL'),
  p('From stem cell to red cell', 'Stem cell, BFU-E, CFU-E, proerythroblast, normoblasts, then the nucleus is pushed out and a reticulocyte leaves the marrow.', 'About a week from proerythroblast to reticulocyte.', 'Marrow needs iron, B12, folate, EPO and space. Nucleated red cells in the blood mean marrow stress, infiltration (leucoerythroblastic picture) or asplenia.', 'About 2 x 10^11 red cells a day'),
  p('Reticulocytes', 'Young red cells with leftover RNA, about 1 day in the blood before maturing.', 'The marrow output signal.', 'Low with anaemia: production problem (iron, B12, folate, marrow, kidney). High: bleeding or haemolysis. Correct for anaemia with the reticulocyte production index.', '0.5 to 2.5 percent; absolute about 25 to 100 x10^9/L; RPI over 3 means an adequate response, under 2 inadequate'),
 ]],
 ['Destroying red cells', [
  p('Normal senescence', 'Ageing cells lose flexibility and flag themselves (phosphatidylserine, band 3 clustering).', 'Splenic and liver macrophages eat them.', 'After splenectomy, Howell-Jolly bodies, target cells and a higher platelet count appear.', 'Lifespan about 120 days'),
  p('Extravascular haemolysis', 'Cells destroyed by macrophages in spleen and liver: antibody-coated (warm AIHA) or abnormal shape (spherocytosis, sickle cells).', 'Haemoglobin broken down inside macrophages.', 'Spherocytes, splenomegaly, raised unconjugated bilirubin and LDH; haptoglobin may be only modestly low.'),
  p('Intravascular haemolysis', 'Cells burst inside vessels: ABO mismatch, mechanical valves, TTP and HUS (schistocytes), malaria, G6PD crisis, PNH, burns.', 'Free haemoglobin is released into plasma.', 'Haptoglobin very low, LDH high, haemoglobinuria (dark urine, dipstick blood without red cells), later haemosiderinuria. Free Hb scavenges nitric oxide and injures the kidney.', 'Haptoglobin under 25 mg/dL with high LDH: about 90 percent specific for haemolysis'),
  p('Bilirubin pathway', 'Haem to biliverdin to unconjugated bilirubin (albumin-bound), conjugated by UGT1A1 in the liver, excreted in bile, turned into urobilinogen by gut bacteria.', 'Removes the haem ring.', 'Haemolysis raises unconjugated bilirubin; obstruction raises conjugated (dark urine, pale stools). Gilbert syndrome: mild unconjugated rise with fasting or illness.', 'Total bilirubin 0.1 to 1.2 mg/dL (2 to 20 micromol/L)'),
 ]],
 ['Iron, B12 and folate', [
  p('Iron absorption and hepcidin', 'Absorbed in the duodenum (DMT1 after reduction to Fe2+), exported by ferroportin, carried by transferrin.', 'The body has no way to excrete iron, so absorption is the control point. Hepcidin from the liver blocks ferroportin.', 'Inflammation raises hepcidin (IL-6), trapping iron in macrophages: anaemia of inflammation with high ferritin and low TSAT. Haemochromatosis has too little hepcidin.', 'Total body iron 3 to 4 g; absorbs 1 to 2 mg a day'),
  p('Iron studies', 'Ferritin (stores), transferrin saturation (TSAT, iron in transit), TIBC (transferrin), serum iron.', 'Separate deficiency from inflammation.', 'Ferritin under 30 ng/mL means iron deficiency. Ferritin is an acute phase protein, so in inflammation a ferritin under 100 with TSAT under 20 percent still suggests deficiency. Heart failure iron deficiency: ferritin under 100, or 100 to 299 with TSAT under 20 percent.', 'TSAT 20 to 50 percent; ferritin about 30 to 300 ng/mL'),
  p('Vitamin B12', 'Freed from food by acid, bound by intrinsic factor from gastric parietal cells, absorbed in the terminal ileum.', 'Needed for DNA synthesis and myelin.', 'Pernicious anaemia, gastrectomy, ileal disease, metformin, nitrous oxide. Megaloblastic anaemia with hypersegmented neutrophils, and subacute combined degeneration of the cord. Both methylmalonic acid and homocysteine rise.', 'Stores 2 to 5 mg last 3 to 5 years'),
  p('Folate', 'Absorbed in the jejunum; stores are small.', 'Needed for DNA synthesis.', 'Deficiency within months in poor diet, alcohol, pregnancy, haemolysis, methotrexate. Homocysteine rises, methylmalonic acid does not. Never give folate alone if B12 might be low: the blood improves while the nerves worsen.', 'Stores last about 3 to 4 months'),
 ]],
 ]});

add('Blood cell production and white cell kinetics', {kind: 'phys', aka: ['Haematopoiesis', 'Hematopoiesis', 'Growth factors', 'G-CSF', 'Thrombopoietin', 'Neutrophil kinetics', 'Left shift', 'Neutropenia'],
 sum: 'One stem cell pool feeds every blood line, each steered by its own growth factor. White cells move between marrow, blood and tissue in hours, which is why counts change so fast in illness.',
 groups: [
 ['Where and how blood is made', [
  p('Sites over life', 'Yolk sac in early embryo, then liver and spleen, then marrow from late fetal life.', 'In adults, red marrow stays in the axial skeleton (pelvis, vertebrae, sternum, ribs, skull) and ends of the femur and humerus.', 'Marrow biopsy from the posterior iliac crest. Extramedullary haematopoiesis (liver, spleen) returns in myelofibrosis and severe thalassaemia.'),
  p('Growth factors', 'EPO (kidney) for red cells, thrombopoietin (liver) for platelets, G-CSF and GM-CSF for neutrophils and monocytes, IL-5 for eosinophils, IL-7 for lymphocytes.', 'Set the output of each line.', 'G-CSF (filgrastim) shortens neutropenia after chemotherapy and mobilises stem cells for collection. TPO agonists (romiplostim, eltrombopag) treat ITP. Liver cirrhosis lowers TPO and the platelet count.'),
  p('Platelet production', 'Megakaryocytes in the marrow extend proplatelets into sinusoids and shed platelets.', 'About a third of platelets pool in the spleen.', 'Splenomegaly lowers the count by pooling. Large platelets suggest fast turnover (ITP) or inherited disorders.', 'About 1 x 10^11 platelets a day; count 150 to 400 x10^9/L'),
 ]],
 ['White cell kinetics', [
  p('Neutrophil pools', 'Marrow storage pool (several days of supply), circulating pool and marginated pool along vessel walls, roughly half each.', 'Neutrophils live hours in the blood, then days in tissue.', 'Steroids, adrenaline and stress release the marginated and storage pools: a raised count without infection. Sepsis and chemotherapy drain the storage pool.', 'Blood half-life about 7 hours; ANC 1.5 to 8 x10^9/L'),
  p('Left shift', 'Band forms, metamyelocytes and myelocytes appear in the blood.', 'The storage pool is being emptied fast.', 'Suggests bacterial infection or marrow stress. Toxic granulation, vacuoles and Dohle bodies support sepsis. A leukaemoid reaction can exceed 50 x10^9/L.', 'Bands normally under 5 to 10 percent'),
  p('Neutropenia', 'Low absolute neutrophil count.', 'Risk of bacterial and fungal infection rises steeply below 0.5.', 'Febrile neutropenia: one temperature 38.3 degrees C or more, or 38.0 sustained over an hour, with ANC under 0.5 (or expected to fall). Start broad antipseudomonal antibiotics within 60 minutes.', 'Mild 1.0 to 1.5; moderate 0.5 to 1.0; severe under 0.5 x10^9/L'),
  p('Lymphocytes in illness', 'B, T and NK cells recirculating between blood and lymph nodes.', 'Adaptive immunity.', 'Lymphopenia is common in sepsis, steroids, HIV, after chemotherapy. A neutrophil to lymphocyte ratio over about 10 tracks severe physiological stress.', 'Lymphocytes 1.0 to 4.0 x10^9/L'),
  p('Eosinophils', 'Short time in blood, live in tissues (gut, lung, skin).', 'Defence against parasites and part of allergy.', 'Eosinopenia is expected in sepsis and with steroids; a normal or high count in a shocked patient is a clue to adrenal insufficiency. Raised: allergy, asthma, drugs (DRESS), parasites, vasculitis (EGPA).', '0.0 to 0.5 x10^9/L'),
 ]],
 ]});

add('Water, sodium and osmolality', {kind: 'phys', aka: ['Osmolality', 'Osmolar gap', 'Tonicity', 'ADH', 'Vasopressin', 'Hyponatraemia', 'Hypernatraemia', 'Corrected sodium'],
 sum: 'Sodium concentration is really a measure of water. ADH and thirst keep plasma osmolality in a narrow band; the brain is the organ most at risk when it changes or is corrected too fast.',
 groups: [
 ['Osmolality', [
  p('Calculated osmolality', '2 x Na + glucose/18 + BUN/2.8 (mg/dL). In SI units: 2 x Na + glucose + urea (all mmol/L).', 'Estimates the total solute in plasma.', 'Sodium and its anions carry most of it. Glucose and urea add a little unless very high.', '275 to 295 mOsm/kg'),
  p('Osmolar gap', 'Measured minus calculated osmolality.', 'Detects unmeasured osmoles.', 'Over 10 to 20: toxic alcohols (methanol, ethylene glycol) early on, ethanol, mannitol, propylene glycol (lorazepam infusions), severe ketoacidosis or lactic acidosis. A normal gap does not exclude late toxic alcohol poisoning.', 'Normal under about 10'),
  p('Tonicity (effective osmolality)', 'Only solutes that stay outside cells, like sodium and glucose, pull water; urea and ethanol cross membranes.', 'Decides whether cells swell or shrink.', 'High urea raises osmolality without moving water. Hyperglycaemia pulls water out of cells and dilutes sodium.'),
  p('Corrected sodium in hyperglycaemia', 'Add 1.6 mmol/L (some use 2.4) for each 100 mg/dL of glucose above 100.', 'Shows the sodium once glucose falls.', 'In DKA and HHS the sodium should rise as glucose falls; a falling corrected sodium in a child with DKA is a warning sign for cerebral oedema.'),
 ]],
 ['Control', [
  p('Antidiuretic hormone (vasopressin)', 'Made in the supraoptic and paraventricular nuclei, released from the posterior pituitary.', 'Inserts aquaporin-2 water channels into collecting duct cells, so water is kept.', 'Released when osmolality rises above about 285 and, more powerfully, with large volume or pressure falls, pain, nausea and drugs. SIADH: concentrated urine and euvolaemia with low sodium. Diabetes insipidus: dilute urine with high sodium.', 'Urine osmolality 50 to 1200 mOsm/kg'),
  p('Thirst', 'Hypothalamic osmoreceptors and angiotensin II.', 'The main defence against hypernatraemia.', 'Hypernatraemia almost always means no access to water: intubated, confused, very old or very young patients.'),
  p('Brain adaptation', 'Brain cells lose or gain electrolytes within hours and organic osmolytes over 1 to 2 days.', 'Restores brain volume in chronic changes.', 'Once adapted, correcting chronic hyponatraemia too fast shrinks the brain and causes osmotic demyelination 2 to 6 days later. Risk: alcohol, malnutrition, low potassium, liver disease, sodium under 105.', 'Limit rise to 8 to 10 mmol/L in 24 hours (8 if high risk)'),
 ]],
 ['Practical points', [
  p('Symptomatic hyponatraemia', 'Seizures, coma or severe confusion with low sodium.', 'Raise sodium 4 to 6 mmol/L quickly, which is enough to reduce brain swelling.', '3 percent saline 100 to 150 mL IV over 10 to 20 minutes, repeated up to 2 to 3 times; recheck sodium after each. Watch for brisk water diuresis once the cause is fixed; desmopressin can clamp it.', '3 percent saline is 513 mmol/L sodium'),
  p('Pseudohyponatraemia', 'Very high lipids or proteins displace plasma water, so indirect analysers under-read sodium.', 'Measured sodium is low while the true concentration is normal.', 'Osmolality is normal. Blood gas analysers use direct ion-selective electrodes and give the true value. Different from hyperglycaemia, where the low sodium is real.'),
  p('Free water deficit', 'Deficit = TBW x (Na / 140 minus 1).', 'Estimates water needed to correct hypernatraemia.', 'Add ongoing losses. Lower chronic hypernatraemia by no more than about 10 to 12 mmol/L per day.', 'TBW about 0.6 x weight in men, 0.5 in women and older adults'),
 ]],
 ]});

add('Potassium, calcium, magnesium and phosphate', {kind: 'phys', aka: ['Potassium balance', 'Hyperkalaemia', 'Hypokalaemia', 'Ionised calcium', 'Corrected calcium', 'PTH', 'Vitamin D', 'Magnesium', 'Phosphate', 'Refeeding syndrome'],
 sum: 'These ions sit mostly inside cells or bone, so the blood level is a small window on a large store. Shifts between compartments change the number fast; the kidney sets the total slowly.',
 groups: [
 ['Potassium', [
  p('Where potassium lives', 'About 98 percent inside cells, held there by the Na/K-ATPase.', 'Sets the resting membrane potential of nerve and muscle.', 'A small shift out raises plasma potassium a lot. Total deficit of about 200 to 400 mmol for each 1 mmol/L fall below 3.5 in chronic loss.', 'Total body K about 3500 mmol; plasma 3.5 to 5.0 mmol/L'),
  p('Shifts into and out of cells', 'Insulin and beta-2 agonists push potassium in; mineral (non-gap) acidosis, high osmolality, cell death and lack of insulin pull it out.', 'Fast changes over minutes.', 'Insulin 10 units IV with glucose lowers K about 0.6 to 1.0 mmol/L within 15 to 30 minutes, lasting 4 to 6 hours. DKA: total body potassium is low even when plasma is high, so check K before insulin.'),
  p('Renal excretion', 'Filtered and mostly reabsorbed early; secreted in the collecting duct through ROMK and BK channels.', 'Sets the long-term balance.', 'Secretion needs aldosterone, sodium delivery and urine flow. ACE inhibitors, ARBs, spironolactone, trimethoprim, heparin and kidney failure cause hyperkalaemia. Low magnesium makes hypokalaemia refractory.'),
  p('Hyperkalaemia emergency', 'Membrane stabilise, shift, remove.', 'Calcium protects the heart within minutes without changing K.', 'Calcium gluconate 10 percent 30 mL (or chloride 10 mL via central line), insulin with glucose, nebulised salbutamol 10 to 20 mg, then binders, loop diuretics or dialysis. Exclude pseudohyperkalaemia (haemolysed or delayed sample, very high platelets or white cells).', 'ECG changes usually above 6.5 mmol/L, but not reliably'),
 ]],
 ['Calcium', [
  p('Forms of calcium', 'About 45 percent ionised, 40 percent bound to albumin, 15 percent complexed to citrate, phosphate and bicarbonate.', 'Only ionised calcium is active (muscle, nerve, clotting).', 'Alkalosis increases albumin binding and lowers ionised calcium (tingling with hyperventilation). Citrate in transfused blood binds it, so give calcium in massive transfusion.', 'Total 8.5 to 10.5 mg/dL (2.15 to 2.6 mmol/L); ionised 1.12 to 1.32 mmol/L'),
  p('Corrected calcium', 'Corrected Ca = measured Ca + 0.8 x (4.0 minus albumin in g/dL).', 'Rough adjustment for low albumin.', 'Inaccurate in critical illness, kidney failure and acid-base disturbance; measure ionised calcium instead.'),
  p('Parathyroid hormone', 'From parathyroid chief cells, which sense calcium through the calcium-sensing receptor.', 'Raises calcium: bone resorption, distal tubule reabsorption, more active vitamin D; wastes phosphate.', 'High calcium with non-suppressed PTH: primary hyperparathyroidism. High calcium with suppressed PTH: malignancy (PTHrP, bone metastases, myeloma) or vitamin D excess.', 'PTH about 10 to 65 pg/mL'),
  p('Vitamin D and FGF23', 'Skin or diet vitamin D is hydroxylated in liver (25-OH) then kidney (1,25-OH, active). FGF23 from bone cells lowers phosphate and active vitamin D.', 'Active vitamin D raises gut absorption of calcium and phosphate.', 'Chronic kidney disease: low active vitamin D, high phosphate and FGF23, secondary hyperparathyroidism. Granulomas (sarcoid, TB) make active vitamin D and cause hypercalcaemia.', '25-OH vitamin D sufficient over 20 to 30 ng/mL'),
 ]],
 ['Magnesium and phosphate', [
  p('Magnesium', 'Mostly in bone and cells; under 1 percent in plasma.', 'Cofactor for ATP and ion pumps; stabilises cardiac membranes.', 'Low with diuretics, PPIs, alcohol, diarrhoea, refeeding. Causes refractory hypokalaemia and hypocalcaemia (PTH resistance) and torsades. Magnesium sulphate 2 g IV for torsades and eclampsia.', '1.7 to 2.2 mg/dL (0.7 to 1.0 mmol/L)'),
  p('Phosphate', 'Mostly in bone; inside cells it forms ATP and 2,3-BPG.', 'Energy currency and buffer.', 'Refeeding syndrome: insulin drives phosphate, potassium and magnesium into cells, causing weakness, respiratory failure, heart failure, haemolysis. Start feeds slowly in high-risk patients and replace early. High in kidney failure and tumour lysis.', '2.5 to 4.5 mg/dL (0.8 to 1.45 mmol/L)'),
 ]],
 ]});

add('Acid-base chemistry of blood', {kind: 'phys', aka: ['Henderson-Hasselbalch', 'Buffers', 'Stewart approach', 'Strong ion difference', 'Lactate', 'Ketones', 'Venous blood gas', 'Base excess'],
 sum: 'Blood pH is held near 7.40 by buffers that act in seconds, lungs that act in minutes and kidneys that act over days. Reading a gas means asking which system moved first and whether the others have kept up.',
 groups: [
 ['Buffers', [
  p('Henderson-Hasselbalch', 'pH = 6.1 + log (HCO3 / (0.03 x PaCO2)).', 'pH depends on the ratio of bicarbonate to CO2, not either alone.', 'Doubling PaCO2 with no rise in bicarbonate drops pH about 0.3. Use it to check a gas is internally consistent.', 'pH 7.35 to 7.45; HCO3 22 to 26 mmol/L'),
  p('Bicarbonate buffer', 'HCO3 plus H+ gives H2CO3, then CO2 and water (carbonic anhydrase).', 'An open system: the lungs remove the CO2, so it buffers far more than its chemistry suggests.', 'Bicarbonate infusion generates CO2 that must be breathed off; in a patient who cannot raise ventilation it can worsen intracellular acidosis.', 'Body makes about 15,000 mmol of CO2 a day'),
  p('Haemoglobin and proteins', 'Histidine groups on haemoglobin and plasma proteins (mainly albumin).', 'The largest non-bicarbonate buffer in blood; deoxygenated Hb binds more H+.', 'Severe anaemia and low albumin reduce buffering.'),
  p('Kidney acid excretion', 'Proximal tubule reclaims filtered bicarbonate; distal tubule secretes H+ as ammonium and titratable acid (phosphate).', 'Excretes the fixed acid from metabolism and makes new bicarbonate.', 'Kidney failure and renal tubular acidosis cause metabolic acidosis. Urine anion gap (Na + K minus Cl) estimates ammonium: negative in diarrhoea, positive in distal RTA.', 'Fixed acid about 1 mmol/kg a day'),
 ]],
 ['Two ways to explain it', [
  p('Bicarbonate-based (Boston) approach', 'Primary disorder from pH and PaCO2, then expected compensation, anion gap and delta ratio.', 'Practical at the bedside.', 'See the anion gap and Winter formula in the calculators. Compensation never overshoots normal pH.'),
  p('Strong ion difference (Stewart)', 'pH is set by the strong ion difference (Na + K + Ca + Mg minus Cl and lactate), total weak acids (albumin, phosphate) and PaCO2.', 'Explains why chloride and albumin matter.', 'Large volumes of 0.9 percent saline (equal Na and Cl) narrow the SID and cause hyperchloraemic acidosis; balanced solutions do less. Low albumin causes a hidden alkalosis.', 'Apparent SID about 40 to 42 mmol/L'),
  p('Base excess', 'Acid or base needed to return blood to pH 7.40 at PaCO2 40.', 'Isolates the metabolic part.', 'Under minus 6 in trauma predicts transfusion needs and death. Standard base excess uses whole extracellular fluid.', 'Minus 2 to plus 2 mmol/L'),
 ]],
 ['Organic acids', [
  p('Lactate', 'From pyruvate when production exceeds clearance (mostly liver).', 'Marker of stress and hypoperfusion.', 'Type A: shock, hypoxia, ischaemic gut, seizures. Type B: metformin, adrenaline or salbutamol, liver failure, thiamine deficiency, malignancy, toxic alcohols, linezolid. Remeasure within 2 to 4 hours in sepsis if over 2.', 'Under 2 mmol/L (18 mg/dL); septic shock lactate over 2 with vasopressors'),
  p('Ketones', 'Beta-hydroxybutyrate and acetoacetate from fatty acids when insulin is low and glucagon high.', 'Fuel for brain and heart in fasting.', 'Urine nitroprusside dipsticks detect acetoacetate, not beta-hydroxybutyrate, so they underestimate early DKA. Measure blood BHB. Starvation and alcoholic ketoacidosis have low or normal glucose; euglycaemic DKA happens on SGLT2 inhibitors.', 'BHB over 3.0 mmol/L supports DKA'),
  p('Venous versus arterial gas', 'Venous blood sits on the tissue side of the exchange.', 'Usually fine for pH, bicarbonate, lactate and electrolytes.', 'Venous pH about 0.03 lower, bicarbonate about 1 to 2 higher, PCO2 about 4 to 6 mmHg higher but wider in shock. A venous PCO2 under 45 makes arterial hypercapnia unlikely. Not usable for oxygenation.'),
 ]],
 ]});

add('Plasma proteins and inflammation', {kind: 'phys', aka: ['Oncotic pressure', 'Starling forces', 'Protein electrophoresis', 'Acute phase response', 'CRP', 'Procalcitonin', 'ESR', 'Ferritin', 'Free light chains'],
 sum: 'Plasma proteins hold water in the vessels, carry drugs and hormones, and change in a set pattern when the body is inflamed. Reading that pattern separates infection, inflammation and paraproteins.',
 groups: [
 ['Proteins and fluid', [
  p('Oncotic pressure', 'The pull of proteins, mostly albumin, that keeps water in vessels.', 'Opposes hydrostatic pressure pushing fluid out.', 'Low albumin contributes to oedema, but capillary leak and the damaged glycocalyx matter more in sepsis. Albumin infusion helps in specific settings (large paracentesis, spontaneous bacterial peritonitis, hepatorenal syndrome).', 'About 25 mmHg; albumin carries about 75 percent of it'),
  p('Revised Starling principle', 'The endothelial glycocalyx sets filtration. In most capillaries fluid filters out along their whole length and returns through lymph.', 'Lymph returns about 8 litres a day to the blood (about half absorbed in nodes).', 'Explains why giving colloid does not pull oedema back into vessels and why crystalloid spreads out fast in sepsis.'),
  p('Albumin as a carrier', 'Binds calcium, bilirubin, fatty acids, thyroxine and many drugs.', 'Holds acidic drugs in an inactive bound form.', 'Low albumin raises the free fraction of phenytoin, valproate and others; total levels mislead. Each 1 g/dL fall lowers the anion gap about 2.5.', 'Albumin 3.5 to 5.0 g/dL; half-life about 3 weeks'),
  p('Protein electrophoresis', 'Bands: albumin, alpha-1 (alpha-1 antitrypsin), alpha-2 (haptoglobin, alpha-2 macroglobulin), beta (transferrin, complement C3), gamma (immunoglobulins).', 'Pattern recognition.', 'A narrow M-spike in gamma or beta suggests a plasma cell clone (myeloma, MGUS); add serum free light chains and immunofixation. Broad gamma rise: chronic inflammation, liver disease, HIV. Low alpha-1: alpha-1 antitrypsin deficiency.', 'Free light chain kappa:lambda ratio 0.26 to 1.65'),
 ]],
 ['The acute phase response', [
  p('IL-6 and the liver', 'Inflammatory cytokines (IL-6, IL-1, TNF) switch liver protein production.', 'Up: CRP, fibrinogen, ferritin, haptoglobin, hepcidin, factor VIII, complement. Down: albumin, transferrin, prealbumin.', 'Explains low albumin, high ferritin, high platelets and anaemia of inflammation in any sick patient. Tocilizumab blocks IL-6 and makes CRP useless as a fever marker.'),
  p('C-reactive protein', 'Liver pentraxin that binds damaged cells and bacteria and fixes complement.', 'A fast marker of inflammation.', 'Rises within 6 to 8 hours, peaks around 48 hours, falls with a half-life of about 19 hours once the trigger is controlled. Lower rises in viral illness, lupus without serositis and liver failure.', 'Under 5 mg/L (0.5 mg/dL)'),
  p('Procalcitonin', 'Made by many tissues in bacterial infection; viral interferon response suppresses it.', 'Points toward bacterial infection.', 'Rises in 3 to 6 hours, peaks at 12 to 24. Used to stop antibiotics: under 0.5 ng/mL or an 80 percent fall from peak. Also raised after major surgery, trauma, burns, kidney failure and in medullary thyroid cancer.', 'Under 0.1 ng/mL normal; over 0.5 suggests bacterial infection'),
  p('ESR', 'How far red cells settle in an hour; fibrinogen and immunoglobulins make them stack (rouleaux) and fall faster.', 'A slow, indirect marker.', 'Very high (over 100) in myeloma, giant cell arteritis, osteomyelitis, endocarditis. Falsely low in sickle cell, polycythaemia, low fibrinogen.', 'Upper limit roughly age/2 for men, (age + 10)/2 for women, mm/h'),
  p('Ferritin as an inflammation marker', 'Iron store protein that also rises with inflammation, liver injury and macrophage activation.', 'Stores iron.', 'Ferritin over 10,000 ng/mL suggests haemophagocytic lymphohistiocytosis (HLH) or adult-onset Still disease; check triglycerides, fibrinogen, cytopenias.'),
 ]],
 ]});

add('Glucose and fuel in the blood', {kind: 'phys', aka: ['Insulin', 'Glucagon', 'Blood glucose', 'DKA criteria', 'HHS', 'Hypoglycaemia', 'Stress hyperglycaemia'],
 sum: 'Insulin is the only hormone that lowers glucose. Glucagon, adrenaline, cortisol and growth hormone raise it. In illness the balance tips toward high glucose; when insulin is absent, fat becomes ketones.',
 groups: [
 ['Control', [
  p('Insulin', 'From pancreatic beta cells in response to glucose (and gut hormones, GLP-1).', 'Drives glucose and potassium into muscle and fat, stores glycogen, stops fat breakdown and ketone production.', 'Even a little insulin stops ketosis, which is why type 2 diabetes usually gives HHS rather than DKA. Insulin is also how hyperkalaemia is shifted.', 'Fasting glucose 70 to 99 mg/dL (3.9 to 5.5 mmol/L)'),
  p('Counter-regulatory hormones', 'Glucagon, adrenaline, cortisol and growth hormone.', 'Raise glucose by glycogen breakdown, gluconeogenesis and insulin resistance.', 'Stress hyperglycaemia in sepsis, trauma and MI predicts worse outcomes. ICU target 140 to 180 mg/dL; tight control (80 to 110) caused more hypoglycaemia and death.', 'ICU target 140 to 180 mg/dL (7.8 to 10 mmol/L)'),
  p('Hypoglycaemia', 'Glucose below the brain supply threshold.', 'Adrenergic warning signs first, then confusion, seizures, coma.', 'Beta-blockers and autonomic neuropathy blunt warning signs. Sulphonylurea overdose recurs after glucose; octreotide helps. Check glucose in any altered patient.', 'Level 1 under 70 mg/dL; level 2 under 54 mg/dL (3.0 mmol/L)'),
 ]],
 ['Hyperglycaemic crises', [
  p('Diabetic ketoacidosis', 'Absolute or near-absolute insulin lack: glucose high, ketones high, acidosis.', 'Osmotic diuresis drains water, sodium, potassium and phosphate.', 'Fluids first, then fixed-rate insulin about 0.1 unit/kg/h once K is at least 3.3 to 3.5. Add dextrose when glucose falls below about 250 mg/dL and keep insulin running until ketones clear.', '2024 consensus: glucose 200 mg/dL or more (or known diabetes), BHB 3.0 mmol/L or more, pH under 7.3 or HCO3 under 18'),
  p('Hyperosmolar hyperglycaemic state', 'Enough insulin to block ketosis, not enough to control glucose; develops over days.', 'Severe dehydration and high osmolality.', 'Older patients, confusion, high thrombosis risk. Fluids alone lower glucose a lot; start insulin later and lower. Aim for osmolality to fall no faster than about 3 to 8 mOsm/kg per hour.', 'Glucose 600 mg/dL or more, effective osmolality over 300, little ketosis, pH 7.3 or more'),
 ]],
 ]});
})();
