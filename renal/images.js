// Real clinical images from open-access articles (NLM Open-i, PubMed Central), each with its source and licence.
// IMG: by key used in cases.js and info.js. Only keys with a genuinely matching image are listed.
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
export const IMG = {
 "muddy": {
  "src": "img/muddy.jpg",
  "cap": "Urine sediment: muddy brown granular casts of acute tubular necrosis",
  "credit": "Jahnke VS et al., Jornal brasileiro de nefrologia, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9518616"
 },
 "ain": {
  "src": "img/ain.jpg",
  "cap": "Kidney biopsy (PAS) in interstitial nephritis: inflammatory cells between the tubules and entering a tubule (arrow); the glomeruli are normal",
  "credit": "Petek T et al., Journal of Medical Case Reports 2021, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8417986/"
 },
 "rhabdo": {
  "src": "img/rhabdo.jpg",
  "cap": "Kidney biopsy after rhabdomyolysis: casts in the tubules stain brown for myoglobin (A, arrows), with granular casts (B) and electron microscopy (C)",
  "credit": "Tuan JJ et al., Journal of Medical Case Reports 2022, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9795945/"
 },
 "staghorn": {
  "src": "img/staghorn.jpg",
  "cap": "CT coronal: large left staghorn calculus with hydroureteronephrosis",
  "credit": "Nawaz A et al., Clinical practice and cases in emergency medicine 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12509922"
 },
 "crescent": {
  "src": "img/crescent.jpg",
  "cap": "Biopsy: a cellular crescent filling Bowman space (arrows), rapidly progressive GN (PAS)",
  "credit": "Suyambulingam A et al., Cureus 2025, CC BY 4.0",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12422400"
 },
 "membranous": {
  "src": "img/membranous.jpg",
  "cap": "Contrast CT: clot in the left renal vein (arrow), a complication of membranous nephropathy",
  "credit": "Asleson L et al., Cureus 2022, CC BY 3.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9588280/"
 },
 "lupus": {
  "src": "img/lupus.jpg",
  "cap": "Kidney biopsy: lupus nephritis, proliferative glomerular changes",
  "credit": "Mehta V et al., Cureus 2022, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9789918"
 },
 "schisto": {
  "src": "img/schisto.jpg",
  "cap": "Kidney biopsy in thrombotic microangiopathy: mesangiolysis, endothelial swelling and fibrin thrombi",
  "credit": "Quintana Barragán KP et al., Medicine international 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12516301"
 },
 "ecg_hyperk": {
  "src": "img/ecg_hyperk.jpg",
  "cap": "ECG: tall peaked T waves in hyperkalemia (arrows)",
  "credit": "Gaba S et al., Cureus 2020, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7500713"
 },
 "ods": {
  "src": "img/ods.jpg",
  "cap": "MRI (T2): osmotic demyelination, a bright trident shape in the central pons",
  "credit": "Itagaki H et al., Cureus 2026, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13477632/"
 },
 "nephrocalc": {
  "src": "img/nephrocalc.jpg",
  "cap": "Ultrasound: medullary nephrocalcinosis, bright echogenic pyramids",
  "credit": "El-Sawi M et al., Journal of medical case reports 2009, CC BY 3.0",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2726488"
 },
 "trauma": {
  "src": "img/trauma.jpg",
  "cap": "CT coronal: renal laceration through the hilum with devascularized kidney",
  "credit": "El Jebbouri K et al., Radiology case reports 2025, CC BY 4.0",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12516538"
 },
 "rug": {
  "src": "img/rug.jpg",
  "cap": "Urethrogram from above and below: gap in the posterior urethra after a pelvic injury",
  "credit": "Goel A et al., Indian Journal of Urology : IJU : Journal of the Urological Society of India 2009, CC BY 2.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2779975/"
 },
 "rcc": {
  "src": "img/rcc.jpg",
  "cap": "Coronal CT: renal cell carcinoma, several tumors in the kidneys (arrow). This patient has von Hippel-Lindau disease",
  "credit": "Ghabbani HM et al., Cureus 2025, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11785519/"
 },
 "acs": {
  "src": "img/acs.jpg",
  "cap": "CT: large necrotic collection around the pancreas that caused abdominal compartment syndrome",
  "credit": "Iacob A et al., Journal of Clinical Medicine 2026, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12841695/"
 },
 "crrt": {
  "src": "img/crrt.jpg",
  "cap": "A patient connected to a hemofiltration (CRRT) machine with its filter, circuit and fluid bags",
  "credit": "Spronk PE et al., Journal of Medical Case Reports 2007, CC BY 2.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC1914084/"
 },
 "avf": {
  "src": "img/avf.jpg",
  "cap": "3D CT of an arteriovenous fistula in the left upper arm: the brachial artery joins the wide cephalic vein. The sac near the join is a pseudoaneurysm, a complication of needling",
  "credit": "Murphy EA et al., Cardiovascular Engineering and Technology 2017, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5573761/"
 },
 "pd": {
  "src": "img/pd.jpg",
  "cap": "Peritoneal dialysis effluent: cloudy bag in PD peritonitis compared with clearer fluid",
  "credit": "Mu H et al., BMC nephrology 2020, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7081570"
 },
 "aki_overview": {
  "src": "img/aki_overview.jpg",
  "cap": "Biopsy: acute tubular injury, flattened tubular cells and sloughing",
  "credit": "Yang HH et al., Clinical case reports 2023, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9992483"
 },
 "transplant": {
  "src": "img/transplant.jpg",
  "cap": "Kidney transplant biopsy (PAS): white cells inside the wall of a tubule (arrow), early T cell-mediated rejection",
  "credit": "Matarneh AS et al., Clinical Case Reports 2024, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11066189/"
 },
 "stone_ct": {
  "src": "img/stone_ct.jpg",
  "cap": "CT: stone in the upper right ureter",
  "credit": "Ye H et al., Medicine 2025, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12187317/"
 },
 "hydro_us": {
  "src": "img/hydro_us.jpg",
  "cap": "Ultrasound: severe hydronephrosis of the right kidney",
  "credit": "Liu VS et al., Cureus 2024, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11381129/"
 },
 "pyelo_ct": {
  "src": "img/pyelo_ct.jpg",
  "cap": "Contrast CT: acute pyelonephritis with a striated nephrogram",
  "credit": "Srinivasan S et al., Cureus 2025, CC BY 4.0",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12374602"
 },
 "emph": {
  "src": "img/emph.jpg",
  "cap": "Coronal CT: emphysematous pyelonephritis, gas in the left kidney",
  "credit": "Nasr AA et al., Iranian Red Crescent Medical Journal 2013, CC BY 3.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3955493/"
 },
 "psgn": {
  "src": "img/psgn.jpg",
  "cap": "Biopsy: endocapillary proliferative glomerulonephritis typical of post-streptococcal GN",
  "credit": "Inoue D et al., BMC nephrology 2022, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8818228"
 },
 "ecg_hypok": {
  "src": "img/ecg_hypok.jpg",
  "cap": "ECG in severe hypokalemia: ST depression (blue), inverted T waves (green) and prominent U waves (red)",
  "credit": "Kallistrou E et al., Cureus 2021, CC BY 3.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7817551/"
 },
 "ras": {
  "src": "img/ras.jpg",
  "cap": "CT angiogram: left renal artery stenosis (arrows) with a small left kidney",
  "credit": "Sayed MA et al., Journal of Nephrology 2025, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12630290/"
 },
 "infarct": {
  "src": "img/infarct.jpg",
  "cap": "Contrast CT: wedge-shaped dark area in the right kidney (arrow), an acute renal infarct",
  "credit": "Sultana SS et al., Cureus 2026, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13355877/"
 },
 "adpkd": {
  "src": "img/adpkd.jpg",
  "cap": "CT coronal: enlarged polycystic kidneys (ADPKD) with an intracyst hemorrhage (arrow)",
  "credit": "Otto W et al., Cureus 2023, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10282502"
 },
 "hypercal": {
  "src": "img/hypercal.jpg",
  "cap": "ECG: short QT interval (green, QTc 296 ms) in hypercalcemia",
  "credit": "Lizardo KC et al., Cureus 2026, CC BY 4.0",
  "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12949651/"
 },
 "hrs": {"src": "img/hrs.jpg", "cap": "CT abdomen: cirrhosis with large-volume ascites, the setting of hepatorenal syndrome", "credit": "Sun GR et al., Case reports in medicine 2015, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4468343"},
 "haematuria": {"src": "img/haematuria.jpg", "cap": "Surgery for clot retention: a distended bladder opened to evacuate clot", "credit": "Mukendi AM et al., Clinical case reports 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10160424"},
 "hypok_ecg": {"src": "img/hypok_ecg.jpg", "cap": "ECG in hypokalemia: ST depression, flat T waves, prominent U waves and a long QT(U)", "credit": "Thu Kyaw M et al., Cureus 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8989702"},
 "brain_oedema": {"src": "img/brain_oedema.jpg", "cap": "CT then MRI: diffuse cerebral edema from acute water intoxication and hyponatremia (day 1) resolving by days 4 and 9", "credit": "Takenouchi H et al., Frontiers in endocrinology 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8960374"},
 "hyperna": {"src": "img/hyperna.jpg", "cap": "CT venogram: clot in the superior sagittal sinus (arrow). Severe hypernatremia with dehydration can cause this; in this patient the clot had another cause", "credit": "Bekal S et al., Cureus 2023, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10400017/"},
 "di": {"src": "img/di.jpg", "cap": "MRI in central diabetes insipidus: thickened pituitary stalk and loss of the posterior pituitary bright spot (circled)", "credit": "Partenope C et al., Frontiers in endocrinology 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10151784"},
 "hypocal_ecg": {"src": "img/hypocal_ecg.jpg", "cap": "ECG in hypocalcemia: long QT (QTc 482 ms)", "credit": "Qassim MJ et al., Cureus 2026, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13133585/"},
 "peakedT": {"src": "img/peakedT.jpg", "cap": "ECG in hyperkalemia: tall, peaked T waves (arrows)", "credit": "Gaba S et al., Cureus 2020, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7500713"},
 "metalk": {"src": "img/metalk.jpg", "cap": "Gastric outlet obstruction from pyloric stenosis on CT, contrast study and endoscopy: the cause of vomiting-induced metabolic alkalosis", "credit": "Hattori A et al., JGH open : an open access journal of gastroenterology and hepatology 2020, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7857292"},
 "siadh": {"src": "img/siadh.jpg", "cap": "CT chest: small cell lung cancer at the right hilum (arrow). This tumor is the classic cause of SIADH", "credit": "Malik J et al., Cureus 2025, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12277093/"},
 "bph": {"src": "img/bph.jpg", "cap": "MRI: giant prostate median lobe bulging up into the bladder", "credit": "Duijn M et al., Urology Case Reports 2022, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9272338/"},
 "pericardial": {"src": "img/pericardial.jpg", "cap": "Echocardiogram: pericardial effusion all around the heart; in uremia, look for this when a rub or hypotension appears", "credit": "Hijam D et al., Cureus 2024, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11128089/"},
 "papnec": {"src": "img/papnec.jpg", "cap": "Left retrograde pyelogram: filling defects at the ends of the calyces (arrows, \"lobster claw\" sign), papillary necrosis", "credit": "Tallai B et al., Case Reports in Urology 2021, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7805526/"},
 "abscess": {"src": "img/abscess.jpg", "cap": "CT: right perinephric abscess (arrow)", "credit": "Mehta K et al., Cureus 2024, CC BY 4.0", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11070210"},
 "myeloma": {"src": "img/myeloma.jpg", "cap": "Kidney biopsy (PAS): pale, fractured light-chain casts in the tubules (black arrow) with inflammation beside them (green arrow), myeloma cast nephropathy", "credit": "Memon W et al., Cureus 2021, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8118091/"},
 "iga": {"src": "img/iga.jpg", "cap": "Immunofluorescence: IgA deposits in the mesangium, IgA nephropathy", "credit": "Khan M et al., Medicine 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12746982"},
 "cholemb": {"src": "img/cholemb.jpg", "cap": "Kidney biopsy: interlobular artery blocked by cholesterol clefts and giant cells (cholesterol emboli)", "credit": "Strimaitis BJ et al., Kidney medicine 2025, CC BY 4.0", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12593602"},
 "sclero": {"src": "img/sclero.jpg", "cap": "Kidney biopsy in scleroderma renal crisis (H&E): \"onion skin\" thickening narrows the arterioles", "credit": "Shanmugam VK et al., International Journal of Rheumatology 2010, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2933853/"},
 "bk": {"src": "img/bk.jpg", "cap": "Transplant biopsy: SV40 staining in tubular cell nuclei, BK polyomavirus nephropathy", "credit": "Gouvêa ALF et al., Journal of medical case reports 2017, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5442665"},
 "malobs": {"src": "img/malobs.jpg", "cap": "Coronal CT: hydronephrosis on both sides, as when a pelvic tumor blocks both ureters", "credit": "Raza RA et al., Cureus 2025, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12313310/"},
 "salicyl": {"src": "img/salicyl.jpg", "cap": "X-ray: a clump of tablets (pharmacobezoar) in the stomach. Aspirin can form one too, which prolongs absorption; these tablets were another drug", "credit": "von Düring S et al., Journal of Medical Case Reports 2019, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6391823/"}
};
export function imgFig(k) {
  const m = IMG[k]; if (!m) return '';
  return `<figure class="cimg"><img src="${m.src}" alt="${esc(m.cap)}" loading="lazy"><figcaption>${esc(m.cap)}<br><span class="credit">${esc(m.credit)} · <a href="${m.page}" target="_blank" rel="noopener">source</a></span></figcaption></figure>`;
}
