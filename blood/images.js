// Real images this simulator ships: [file, caption, credit, source page, licence].
// Collected from Wikimedia Commons; every licence here is free for commercial use (CC0, CC BY, CC BY-SA or public domain).
window.BIMG = {
  schisto: ['img/schisto.jpg', 'Schistocytes: red cells sheared into fragments and helmet shapes on a Wright-Giemsa film. Finding them with a low platelet count turns a thought into an emergency (TTP, HUS, DIC, HELLP, a leaking valve).', 'Mikael H\u00e4ggstr\u00f6m, M.D., CC0', 'https://commons.wikimedia.org/wiki/File:Micrograph_of_schistocytes.jpg', 'CC0'],
  schisto2: ['img/schisto2.jpg', 'Fragmented red cells at high power. Count them per field: more than 1% of red cells is significant in an adult.', 'Prof. Osaro Erhabor, CC0', 'https://commons.wikimedia.org/wiki/File:Schistocytes.jpg', 'CC0'],
  maha: ['img/maha2.jpg', 'Microangiopathic haemolytic anaemia: fragments, polychromasia (young blue cells) and few platelets on the same film.', 'Prof. Osaro Erhabor, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Haemolytic_Anaemia.jpg', 'CC BY-SA 4.0'],
  sphero: ['img/sphero.jpg', 'A spherocyte: small, round, densely stained, with no central pallor. The spleen has bitten membrane off an antibody-coated cell, so the MCHC rises.', 'Mikael H\u00e4ggstr\u00f6m, M.D., CC0', 'https://commons.wikimedia.org/wiki/File:Micrograph_of_a_spherocyte.jpg', 'CC0'],
  poikilo: ['img/poikilo.jpg', 'Red cell shapes side by side: elliptocyte, spherocyte, stomatocyte, sickle cell, target cell, teardrop, schistocyte, acanthocyte and echinocyte.', 'Ed Uthman, S Bhimji and Mikael H\u00e4ggstr\u00f6m, M.D., CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Poikilocytes_-_Red_blood_cell_types.jpg', 'CC BY 4.0'],
  sickle: ['img/sickle.jpg', 'Normal red cells flowing freely (A) and sickled cells jamming a vessel (B), with the long haemoglobin polymers that stiffen the cell.', 'National Heart, Lung, and Blood Institute (NHLBI), Public domain', 'https://commons.wikimedia.org/wiki/File:Sickle_cell_01.jpg', 'Public domain'],
  hyperseg: ['img/hyperseg.jpg', 'Hypersegmented neutrophil (six lobes) with oval macrocytes: the film of B12 or folate deficiency.', 'Ed Uthman, CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Hypersegmented_neutrophil.jpg', 'CC BY 2.0'],
  cll: ['img/cll.jpg', 'Chronic lymphocytic leukaemia: a field crowded with small mature lymphocytes and smudge (basket) cells, fragile nuclei crushed by the spreader.', 'Mary Ann Thompson, CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Chronic_lymphocytic_leukemia.jpg', 'CC BY-SA 3.0'],
  neut: ['img/neut.jpg', 'A normal neutrophil: three or four lobes joined by thin filaments, pale pink granules, among red cells of even size.', 'Bob Blaylock, CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:20100825_023736_Neutrophil.jpg', 'CC BY-SA 3.0'],
  eos: ['img/eos.jpg', 'An eosinophil: bilobed nucleus and coarse orange-red granules, beside red cells and platelets.', 'Echinaceapallida, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Blood-eosinophil1.jpg', 'CC BY-SA 4.0'],
  sem: ['img/sem.jpg', 'Scanning electron micrograph of a red cell (biconcave disc), a platelet (small and spiky) and a white cell: the three cell lines in one picture.', 'Electron Microscopy Facility, National Cancer Institute, Public domain', 'https://commons.wikimedia.org/wiki/File:Red_White_Blood_cells.jpg', 'Public domain'],
  purpura: ['img/purpura.jpg', 'Purpura: blood that has leaked into the skin and does not blanch. Petechiae are the pinpoint version and suggest a platelet problem rather than a factor problem.', 'User:Hektor, CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Purpura.jpg', 'CC BY-SA 3.0'],
  transfuse: ['img/transfuse.jpg', 'A unit of red cells running in. Check the identity of the patient and the unit together, at the bedside: most fatal reactions are clerical.', 'SantyBoyMX, CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Blood_unit_during_transfusion.jpg', 'CC BY-SA 4.0'],
  hyperk: ['img/hyperk.jpg', 'Hyperkalaemia: tall, peaked, narrow T waves with a flattening P wave, in a patient with kidney disease and a potassium of 8.2.', 'Dr. Michael-Joseph F. Agbayani and Dr. Eddieson Gonzales, CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Hyperkalemia_ECG.jpg', 'CC BY 4.0'],
};
// case id -> images to show in that case
// 2026-12-20: 32 more real images (Wikimedia Commons, all free for commercial use).
Object.assign(window.BIMG, {
"ida": [
"img/ida.jpg",
"Iron deficiency: small, pale red cells with wide central pallor, pencil cells, and uneven sizes (a high RDW)",
"Ed Uthman, CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Iron-deficiency_Anemia,_Peripheral_Blood_Smear_(4422704616).jpg",
"CC BY 2.0"
],
"koilo": [
"img/koilo.jpg",
"Koilonychia: thin, spoon-shaped nails from long-standing iron deficiency",
"CHeitz, CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Koilonychia_iron_deficiency_anemia.jpg",
"CC BY 2.0"
],
"target": [
"img/target.jpg",
"Target cells: a dark spot of haemoglobin in the middle of the pale zone. Seen in thalassaemia, liver disease and after splenectomy",
"Ed Uthman, CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Target_Cells,_Peripheral_Blood_Smear_(39144139915).jpg",
"CC BY 2.0"
],
"sdh": [
"img/sdh.jpg",
"CT of an acute subdural haematoma (arrow), the bleed that makes reversing anticoagulation urgent after a head injury",
"Glitzy queen00 (English Wikipedia), Public domain",
"https://commons.wikimedia.org/wiki/File:Trauma_subdural_arrow.jpg",
"Public domain"
],
"petechiae": [
"img/petechiae.jpg",
"Petechiae and blood blisters inside the mouth (\"wet purpura\"): a platelet count this low bleeds from mucosa first",
"Mdscottis, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Oral_petechiae.JPG",
"CC BY-SA 3.0"
],
"ctpa": [
"img/ctpa.jpg",
"CT pulmonary angiogram: a large clot fills the pulmonary arteries (dark filling defect in the bright contrast)",
"Rvahudson, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:CTA_Chest_With_Massive_Pulmonary_Embolism_and_Complete_Occlusion.jpg",
"CC BY-SA 4.0"
],
"auer": [
"img/auer.jpg",
"A myeloblast with an Auer rod (pink needle in the cytoplasm): proof that the blasts are myeloid, as in AML",
"Paulo Henrique Orlandi Mourao, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Myeloblast_with_Auer_rod_smear_2010-01-27.JPG",
"CC BY-SA 3.0"
],
"apl": [
"img/apl.jpg",
"Acute promyelocytic leukaemia: abnormal promyelocytes stuffed with granules and Auer rods. These granules trigger DIC",
"Mikael Häggström, M.D., CC0",
"https://commons.wikimedia.org/wiki/File:Cytology_of_acute_promyelocytic_leukemia,_annotated.png",
"CC0"
],
"neutropenia": [
"img/neutropenia.jpg",
"A film with almost no neutrophils: the field is red cells only. With fever this is an emergency",
"Bobjgalindo, CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:A_blood_smear_with_neutropenia_in_United_States.jpg",
"CC BY 4.0"
],
"plasma": [
"img/plasma.jpg",
"Myeloma marrow: sheets of plasma cells with off-centre nuclei and a pale halo beside them",
"Dr Osaro Erhabor, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Plasma_Cells_in_a_Marrow_film_on_a_Myeloma_patient.jpg",
"CC BY-SA 3.0"
],
"rouleaux": [
"img/rouleaux.jpg",
"Rouleaux: red cells stacked like coins, because excess protein (paraprotein, fibrinogen) cancels the charge that keeps them apart",
"Gabriel Caponetti, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Rouleaux.jpg",
"CC BY-SA 3.0"
],
"myoglobin": [
"img/myoglobin.jpg",
"Dark cola-coloured urine from myoglobin in rhabdomyolysis: dipstick positive for blood with few red cells under the microscope",
"James Heilman, MD, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:RhabdoUrine.JPG",
"CC BY-SA 3.0"
],
"casts": [
"img/casts.jpg",
"Urine casts: tubular cell cast and muddy brown granular cast (acute tubular necrosis), with white cell and red cell casts for comparison",
"Mohsenin V., CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:RTE_cast,_muddy_granular_cast,_WBC_cast_and_RBC_cast_in_urine.jpg",
"CC BY 4.0"
],
"icterus": [
"img/icterus.jpg",
"Yellow sclerae: bilirubin is usually above about 50 micromol/L (3 mg/dL) before it shows",
"Sheila J. Toro, CC BY 4.0",
"https://commons.wikimedia.org/wiki/File:Scleral_Icterus.jpg",
"CC BY 4.0"
],
"liverfail": [
"img/liverfail.jpg",
"Advanced liver failure: jaundice and a swollen abdomen full of ascites",
"James Heilman, MD, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hepaticfailure.jpg",
"CC BY-SA 3.0"
],
"malaria": [
"img/malaria.jpg",
"Falciparum malaria on a thin film: many delicate ring forms inside red cells and a banana-shaped gametocyte",
"Jenkayaks, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:P._falciparum_thin_smear_ring_forms_and_gametocyte.jpg",
"CC BY-SA 3.0"
],
"atypical": [
"img/atypical.jpg",
"Reactive (atypical) lymphocytes: big cells with plenty of blue cytoplasm that hugs the neighbouring red cells, as in glandular fever",
"Dr Erhabor Osaro, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Atypical_lymphocytes_2.jpg",
"CC BY-SA 3.0"
],
"hellp": [
"img/hellp.jpg",
"Ultrasound of a bleed under the liver capsule in HELLP syndrome, the cause of the epigastric and shoulder pain",
"Hellerhoff, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Subkapsulaeres_Haematom_bei_HELLP-Syndrom_-_Sono_-_001.jpg",
"CC BY-SA 3.0"
],
"tma": [
"img/tma.jpg",
"Kidney biopsy in thrombotic microangiopathy (as in HUS): tiny vessels blocked by clot and swollen walls",
"Nephron, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Thrombotic_microangiopathy_-_high_mag.jpg",
"CC BY-SA 3.0"
],
"all": [
"img/all.jpg",
"Acute lymphoblastic leukaemia: the film is full of uniform lymphoblasts with fine chromatin and very little cytoplasm",
"Animalculist, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Acute_lymphoblastic_leukemia.jpg",
"CC BY-SA 4.0"
],
"pv": [
"img/pv.jpg",
"Polycythaemia vera: red cells packed tightly across the whole film because there are simply too many of them",
"Armed Forces Institute of Pathology, Public domain",
"https://commons.wikimedia.org/wiki/File:Polycythemia_vera,_blood_smear.jpg",
"Public domain"
],
"cml": [
"img/cml.jpg",
"Chronic myeloid leukaemia: every stage of the neutrophil line at once, from myelocytes to mature cells, plus basophils",
"Paulo Henrique Orlandi Mourao, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Chronic_Myeloid_Leukemia_smear_2009-04-09.JPG",
"CC BY-SA 3.0"
],
"teardrop": [
"img/teardrop.jpg",
"Teardrop cells (dacrocytes): red cells squeezed out of a scarred marrow, the clue to myelofibrosis",
"Paulo Henrique Orlandi Mourao, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Teardrop_Cells_smear_2009-09-22.JPG",
"CC BY-SA 3.0"
],
"hs": [
"img/hs.jpg",
"Hereditary spherocytosis: many small round dense red cells with no central pallor",
"Paulo Henrique Orlandi Mourao, CC BY-SA 3.0",
"https://commons.wikimedia.org/wiki/File:Hereditary_Spherocytosis_smear_2010-03-17.JPG",
"CC BY-SA 3.0"
],
"clump": [
"img/clump.jpg",
"Platelet clumps at the edge of a film: the analyser counts each clump as one or none, so the count is falsely low. Repeat in citrate",
"Prof. Erhabor Osaro, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Platelet_Clumping_8.jpg",
"CC BY-SA 4.0"
],
"coldagg": [
"img/coldagg.jpg",
"Cold agglutinins: red cells clumping visibly on the slide at room temperature. Warm the sample to 37 C and the clumps break up",
"Spicy, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Cold_agglutinin_disease_-_macroscopic_agglutination_on_blood_smear.jpg",
"CC BY-SA 4.0"
],
"phototx": [
"img/phototx.jpg",
"A newborn under phototherapy: blue light turns bilirubin in the skin into a form the baby can pass without the liver",
"Martybugs (English Wikipedia), CC BY 3.0",
"https://commons.wikimedia.org/wiki/File:Jaundice_phototherapy.jpg",
"CC BY 3.0"
],
"hj": [
"img/hj.jpg",
"Howell-Jolly bodies: small dark nuclear remnants in red cells that a working spleen would have removed",
"Prof. Osaro Erhabor, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Howell_Jolly_Bodies_1.jpg",
"CC BY-SA 4.0"
],
"tubes": [
"img/tubes.jpg",
"A butterfly needle on a tube holder, ready to fill vacuum tubes. The order of draw matters: EDTA carried into the next tube makes a false high potassium and a false low calcium",
"Whispyhistory, CC BY 3.0 US",
"https://commons.wikimedia.org/wiki/File:Vacutainer_with_blood_collection_tube.jpg",
"CC BY 3.0 US"
],
"urate": [
"img/urate.jpg",
"Urate crystals. In tumour lysis, uric acid crystallises in the kidney tubules the same way",
"Mikael Häggström, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Light_microscopy_of_a_touch_preparation_of_a_gout_tophus,_showing_urate_crystals.jpg",
"CC BY-SA 4.0"
],
"trousseau": [
"img/trousseau.jpg",
"Trousseau sign: a blood pressure cuff above systolic for 3 minutes makes the hand spasm when calcium or magnesium is low",
"Tmdswan, CC BY-SA 4.0",
"https://commons.wikimedia.org/wiki/File:Trousseau's_Sign_of_Latent_Tetany.jpg",
"CC BY-SA 4.0"
],
"waiha": [
"img/waiha.jpg",
"Warm autoimmune haemolytic anaemia: spherocytes and large blue young red cells (polychromasia) from a marrow working hard",
"Ed Uthman, CC BY 2.0",
"https://commons.wikimedia.org/wiki/File:Warm_Autoimmune_Hemolytic_Anemia_(2989438061).jpg",
"CC BY 2.0"
]
});
window.BIMG_CASE = {ttp: ['schisto', 'maha', 'schisto2'], dic: ['schisto2', 'purpura'], aiha: ['sphero', 'poikilo'], sickle: ['sickle', 'poikilo'],
  b12: ['hyperseg'], ida: ['poikilo'], thal: ['poikilo'], cll: ['cll'], aml: ['sem'], apl: ['purpura'], itp: ['purpura'], g6pd: ['poikilo'],
  ahtr: ['transfuse'], taco: ['transfuse'], trali: ['transfuse'], fnhtr: ['transfuse'], hyperk: ['hyperk'], tls: ['hyperk'], sepsis: ['neut'],
  fneut: ['neut'], dress: ['eos'], asplenia: ['neut'], mtp: ['transfuse'], myeloma: ['sem'], hlh: ['sem']};
// shown in the Learn tab next to each cell
window.BIMG_CELL = {rbc: 'sem', neut: 'neut', eos: 'eos', lymph: 'cll', plt: 'sem'};

// new images matched to cases (merged with the lists above)
(function () { const M = {"ida": ["ida", "koilo"], "thal": ["target"], "warfarin": ["sdh"], "itp": ["petechiae"], "itp_child": ["petechiae"], "pe": ["ctpa"], "pe_submassive": ["ctpa"], "aml": ["auer"], "apl": ["apl", "auer"], "fneut": ["neutropenia"], "myeloma": ["plasma", "rouleaux"], "mgus": ["rouleaux", "plasma"], "hyperviscosity": ["rouleaux"], "rhabdo": ["myoglobin"], "atn": ["casts"], "aki_pre": ["casts"], "alf": ["icterus"], "cirrhosis": ["liverfail", "icterus"], "malaria": ["malaria"], "ebv": ["atypical"], "hellp": ["hellp"], "hus_child": ["tma"], "ttp": ["tma"], "all_child": ["all"], "pv": ["pv"], "cml": ["cml"], "myelofib": ["teardrop"], "spherocyt": ["hs"], "clumped": ["clump"], "cold_agg": ["coldagg"], "asplenia": ["hj"], "sickle": ["hj"], "tourniquet_k": ["tubes"], "drip_arm": ["tubes"], "underfill": ["tubes"], "pseudohypona": ["tubes"], "tls": ["urate"], "hypoca_neck": ["trousseau"], "hypomg": ["trousseau"], "aiha": ["waiha"], "afl_preg": ["icterus"], "cbd_stone": ["icterus"]};
  for (const c in M) window.BIMG_CASE[c] = [...new Set([...(window.BIMG_CASE[c] || []), ...M[c]])]; })();
