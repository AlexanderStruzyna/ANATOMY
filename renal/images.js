// Real clinical images from open-access articles (NLM Open-i, PubMed Central), each with its source and licence.
// IMG: by key used in cases.js and info.js. Only keys with a genuinely matching image are listed.
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
export const IMG = {
 "muddy": {
  "src": "img/muddy.jpg",
  "cap": "Urine sediment: muddy brown granular casts of acute tubular necrosis",
  "credit": "Jahnke VS et al., Jornal brasileiro de nefrologia, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/9518616"
 },
 "ain": {
  "src": "img/ain.jpg",
  "cap": "Kidney biopsy in drug-induced interstitial nephritis: inflammatory cells in the interstitium around tubules (PAS)",
  "credit": "Internal Medicine, CC BY-NC-ND",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/11671189"
 },
 "rhabdo": {
  "src": "img/rhabdo.jpg",
  "cap": "Kidney biopsy: myoglobin-stained pigment casts in tubules after rhabdomyolysis",
  "credit": "Gupta A et al., The Ulster medical journal 2021, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/8278949"
 },
 "staghorn": {
  "src": "img/staghorn.jpg",
  "cap": "CT coronal: large left staghorn calculus with hydroureteronephrosis",
  "credit": "Nawaz A et al., Clinical practice and cases in emergency medicine 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12509922"
 },
 "crescent": {
  "src": "img/crescent.jpg",
  "cap": "Biopsy: a cellular crescent filling Bowman space (arrows), rapidly progressive GN (PAS)",
  "credit": "Suyambulingam A et al., Cureus 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12422400"
 },
 "membranous": {
  "src": "img/membranous.jpg",
  "cap": "CT: renal vein thrombosis (arrows), a complication of membranous nephropathy",
  "credit": "Shimada Y et al., Internal medicine (Tokyo, Japan) 2017, CC BY-NC-ND",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/5635304"
 },
 "lupus": {
  "src": "img/lupus.jpg",
  "cap": "Kidney biopsy: lupus nephritis, proliferative glomerular changes",
  "credit": "Mehta V et al., Cureus 2022, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/9789918"
 },
 "schisto": {
  "src": "img/schisto.jpg",
  "cap": "Kidney biopsy in thrombotic microangiopathy: mesangiolysis, endothelial swelling and fibrin thrombi",
  "credit": "Quintana Barragán KP et al., Medicine international 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12516301"
 },
 "ecg_hyperk": {
  "src": "img/ecg_hyperk.jpg",
  "cap": "ECG: tall peaked T waves in hyperkalaemia (arrows)",
  "credit": "Gaba S et al., Cureus 2020, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/7500713"
 },
 "ods": {
  "src": "img/ods.jpg",
  "cap": "MRI FLAIR: osmotic demyelination with high signal in the central pons",
  "credit": "Elimam N et al., International medical case reports journal 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12318515"
 },
 "nephrocalc": {
  "src": "img/nephrocalc.jpg",
  "cap": "Ultrasound: medullary nephrocalcinosis, bright echogenic pyramids",
  "credit": "El-Sawi M et al., Journal of medical case reports 2009, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/2726488"
 },
 "trauma": {
  "src": "img/trauma.jpg",
  "cap": "CT coronal: renal laceration through the hilum with devascularised kidney",
  "credit": "El Jebbouri K et al., Radiology case reports 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12516538"
 },
 "rug": {
  "src": "img/rug.jpg",
  "cap": "Retrograde urethrogram and cystogram: urethral distraction defect after pelvic fracture",
  "credit": "Osama M et al., Asian journal of urology 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12744763"
 },
 "rcc": {
  "src": "img/rcc.jpg",
  "cap": "CT: clear cell renal cell carcinoma in the upper pole",
  "credit": "Al-Zubi M et al., International journal of general medicine 2024, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/11055518"
 },
 "acs": {
  "src": "img/acs.jpg",
  "cap": "CT: abdominal compartment syndrome after trauma (raised intra-abdominal pressure)",
  "credit": "Im JY et al., Journal of the Korean Society of Radiology 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/11973108"
 },
 "crrt": {
  "src": "img/crrt.jpg",
  "cap": "A CRRT machine (Prismaflex) with circuit, filter and fluid bags",
  "credit": "Conroy PB et al., The American journal of case reports 2025, CC BY-NC-ND",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12046175"
 },
 "avf": {
  "src": "img/avf.jpg",
  "cap": "Creating a radiocephalic arteriovenous fistula: cephalic vein joined to the radial artery",
  "credit": "Xiaohe W et al., Journal of vascular surgery cases and innovative techniques 2021, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/8556484"
 },
 "pd": {
  "src": "img/pd.jpg",
  "cap": "Peritoneal dialysis effluent: cloudy bag in PD peritonitis compared with clearer fluid",
  "credit": "Mu H et al., BMC nephrology 2020, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/7081570"
 },
 "aki_overview": {
  "src": "img/aki_overview.jpg",
  "cap": "Biopsy: acute tubular injury, flattened tubular cells and sloughing",
  "credit": "Yang HH et al., Clinical case reports 2023, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/9992483"
 },
 "transplant": {
  "src": "img/transplant.jpg",
  "cap": "Kidney transplant biopsy: T cells infiltrating tubules in acute T cell-mediated rejection",
  "credit": "Salcido-Ochoa F et al., World journal of transplantation 2017, CC BY-NC",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/5573898"
 },
 "stone_ct": {
  "src": "img/stone_ct.jpg",
  "cap": "CT: proximal ureteric stone with staghorn calculus in the other kidney",
  "credit": "Birowo P et al., Research and reports in urology 2020, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/7399460"
 },
 "hydro_us": {
  "src": "img/hydro_us.jpg",
  "cap": "Ultrasound: marked hydronephrosis, dilated pelvis and calyces with thinned cortex",
  "credit": "AlMousa SS et al., The American journal of case reports 2025, CC BY-NC-ND",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12199684"
 },
 "pyelo_ct": {
  "src": "img/pyelo_ct.jpg",
  "cap": "Contrast CT: acute pyelonephritis with a striated nephrogram",
  "credit": "Srinivasan S et al., Cureus 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12374602"
 },
 "emph": {
  "src": "img/emph.jpg",
  "cap": "CT: emphysematous pyelonephritis, gas within the kidney (circled)",
  "credit": "European Journal of Case Reports in Internal Medicine, CC BY-NC-ND",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/10783457"
 },
 "psgn": {
  "src": "img/psgn.jpg",
  "cap": "Biopsy: endocapillary proliferative glomerulonephritis typical of post-streptococcal GN",
  "credit": "Inoue D et al., BMC nephrology 2022, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/8818228"
 },
 "ecg_hypok": {
  "src": "img/ecg_hypok.jpg",
  "cap": "ECG: prominent U waves after shallow T waves in severe hypokalaemia",
  "credit": "Im D et al., JACC. Case reports 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12441573"
 },
 "ras": {
  "src": "img/ras.jpg",
  "cap": "CT angiogram: left renal artery stenosis",
  "credit": "Vigneshwaran B et al., Journal of pharmacy & bioallied sciences 2025, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/11888725"
 },
 "infarct": {
  "src": "img/infarct.jpg",
  "cap": "Contrast CT: renal infarct with a preserved cortical rim (cortical rim sign)",
  "credit": "Hedhli H et al., Urology case reports 2021, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/8219745"
 },
 "adpkd": {
  "src": "img/adpkd.jpg",
  "cap": "CT coronal: enlarged polycystic kidneys (ADPKD) with an intracyst haemorrhage (arrow)",
  "credit": "Otto W et al., Cureus 2023, open access (CC licence)",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/10282502"
 },
 "hypercal": {
  "src": "img/hypercal.jpg",
  "cap": "ECG: short QT interval in hypercalcaemia",
  "credit": "Kelwade JV et al., Indian journal of endocrinology and metabolism, CC BY-NC-SA",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/5105587"
 },
 "hrs": {"src": "img/hrs.jpg", "cap": "CT abdomen: cirrhosis with large-volume ascites, the setting of hepatorenal syndrome", "credit": "Sun GR et al., Case reports in medicine 2015, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4468343"},
 "haematuria": {"src": "img/haematuria.jpg", "cap": "Surgery for clot retention: a distended bladder opened to evacuate clot", "credit": "Mukendi AM et al., Clinical case reports 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10160424"},
 "hypok_ecg": {"src": "img/hypok_ecg.jpg", "cap": "ECG in hypokalaemia: ST depression, flat T waves, prominent U waves and a long QT(U)", "credit": "Thu Kyaw M et al., Cureus 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8989702"},
 "brain_oedema": {"src": "img/brain_oedema.jpg", "cap": "CT then MRI: diffuse cerebral oedema from acute water intoxication and hyponatraemia (day 1) resolving by days 4 and 9", "credit": "Takenouchi H et al., Frontiers in endocrinology 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8960374"},
 "hyperna": {"src": "img/hyperna.jpg", "cap": "CT brain in acute hypernatraemia: the brain shrinks from the skull as water leaves the cells (day 1 and day 3)", "credit": "Sakamoto A et al., Acute medicine & surgery 2020, CC BY-NC", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7438811"},
 "di": {"src": "img/di.jpg", "cap": "MRI in central diabetes insipidus: thickened pituitary stalk and loss of the posterior pituitary bright spot (circled)", "credit": "Partenope C et al., Frontiers in endocrinology 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10151784"},
 "hypocal_ecg": {"src": "img/hypocal_ecg.jpg", "cap": "ECG in severe hypocalcaemia: long QT with ST changes that resolved after IV calcium", "credit": "Barbur MCM et al., Archive of clinical cases 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9066581"},
 "peakedT": {"src": "img/peakedT.jpg", "cap": "ECG in hyperkalaemia: tall, peaked T waves (arrows)", "credit": "Gaba S et al., Cureus 2020, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7500713"},
 "metalk": {"src": "img/metalk.jpg", "cap": "Gastric outlet obstruction from pyloric stenosis on CT, contrast study and endoscopy: the cause of vomiting-induced metabolic alkalosis", "credit": "Hattori A et al., JGH open : an open access journal of gastroenterology and hepatology 2020, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7857292"},
 "siadh": {"src": "img/siadh.jpg", "cap": "CT chest: large right hilar and mediastinal mass with SIADH as the first sign of lung cancer", "credit": "Iyer P et al., Respiratory medicine case reports 2017, CC BY-NC-ND", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5565784"},
 "bph": {"src": "img/bph.jpg", "cap": "Ultrasound: enlarged prostate median lobe bulging into the bladder (intravesical prostatic protrusion)", "credit": "Thekumpadam Puthenveetil R et al., Asian journal of urology 2015, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5730744"},
 "pericardial": {"src": "img/pericardial.jpg", "cap": "Echocardiogram (apical 4-chamber): large circumferential pericardial effusion (arrowheads); in uraemia, look for this when a rub or hypotension appears", "credit": "Penaherrera CA et al., JCEM case reports 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12596697"},
 "papnec": {"src": "img/papnec.jpg", "cap": "CT urography: blunted calyx where a papilla has sloughed (arrow), papillary necrosis", "credit": "Khan U et al., Journal of community hospital internal medicine perspectives 2014, CC BY-NC-ND", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/4246147"},
 "abscess": {"src": "img/abscess.jpg", "cap": "CT: right perinephric abscess (arrow)", "credit": "Mehta K et al., Cureus 2024, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/11070210"},
 "myeloma": {"src": "img/myeloma.jpg", "cap": "Kidney biopsy: tubules dilated and filled with fractured, glassy light-chain casts (myeloma cast nephropathy)", "credit": "Subramanian KS et al., Indian journal of nephrology 2022, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/9872925"},
 "iga": {"src": "img/iga.jpg", "cap": "Immunofluorescence: IgA deposits in the mesangium, IgA nephropathy", "credit": "Khan M et al., Medicine 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12746982"},
 "cholemb": {"src": "img/cholemb.jpg", "cap": "Kidney biopsy: interlobular artery blocked by cholesterol clefts and giant cells (cholesterol emboli)", "credit": "Strimaitis BJ et al., Kidney medicine 2025, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/12593602"},
 "sclero": {"src": "img/sclero.jpg", "cap": "Kidney biopsy in thrombotic microangiopathy: arteries almost closed by fibrointimal thickening, as in scleroderma renal crisis", "credit": "Hanna RM et al., SAGE open medical case reports 2020, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/7443985"},
 "bk": {"src": "img/bk.jpg", "cap": "Transplant biopsy: SV40 staining in tubular cell nuclei, BK polyomavirus nephropathy", "credit": "Gouvêa ALF et al., Journal of medical case reports 2017, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/5442665"},
 "malobs": {"src": "img/malobs.jpg", "cap": "CT: bilateral hydronephrosis from a cervical mass compressing both ureters", "credit": "Krasnokutsky MK et al., MedPix Images, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/1809"},
 "salicyl": {"src": "img/salicyl.jpg", "cap": "Abdominal imaging: density in the stomach suspicious for an aspirin bezoar (arrow), which prolongs absorption", "credit": "Akshintala D et al., Journal of community hospital internal medicine perspectives 2018, open access (CC licence)", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/6292349"}
};
export function imgFig(k) {
  const m = IMG[k]; if (!m) return '';
  return `<figure class="cimg"><img src="${m.src}" alt="${esc(m.cap)}" loading="lazy"><figcaption>${esc(m.cap)}<br><span class="credit">${esc(m.credit)} · <a href="${m.page}" target="_blank" rel="noopener">source</a></span></figcaption></figure>`;
}
