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
 }
};
export function imgFig(k) {
  const m = IMG[k]; if (!m) return '';
  return `<figure class="cimg"><img src="${m.src}" alt="${esc(m.cap)}" loading="lazy"><figcaption>${esc(m.cap)}<br><span class="credit">${esc(m.credit)} · <a href="${m.page}" target="_blank" rel="noopener">source</a></span></figcaption></figure>`;
}
