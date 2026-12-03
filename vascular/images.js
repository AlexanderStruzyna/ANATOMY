// Real clinical images from open-access articles (NLM Open-i, PubMed Central), each with its source and licence.
// IMG: by case id. IMGV: by vessel key (without side) or organ.
const P = {
 "dissA": {
  "src": "img/dissA.jpg",
  "cap": "CT: dissection flap in the aortic arch with a narrow true lumen (C) and a larger false lumen (B)",
  "credit": "Vural U et al., Cardiovascular journal of Africa 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4683339"
 },
 "dissB": {
  "src": "img/dissB.jpg",
  "cap": "CT: type B dissection, the false lumen (F) compressing the true lumen",
  "credit": "Yoshiga R et al., Surgical case reports 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4596147"
 },
 "aaa": {
  "src": "img/aaa.jpg",
  "cap": "CT: infrarenal abdominal aortic aneurysm",
  "credit": "Ravari H et al., Iranian Red Crescent medical journal 2011, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3371954"
 },
 "raaa": {
  "src": "img/raaa.jpg",
  "cap": "CT: ruptured infrarenal AAA with mural thrombus, contrast leaking through the back wall and retroperitoneal haematoma",
  "credit": "Shehadi R et al., European heart journal. Case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12063089"
 },
 "taaa": {
  "src": "img/taaa.jpg",
  "cap": "CT 3D reconstruction: thoracoabdominal aortic aneurysm from the left subclavian to the infrarenal aorta",
  "credit": "European Heart Journal: Case Reports, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10766067"
 },
 "coarct": {
  "src": "img/coarct.jpg",
  "cap": "CT: coarctation of the aorta (arrow) with a hypoplastic arch (arrowheads)",
  "credit": "Man Harun S et al., Biomedical imaging and intervention journal 2006, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3097614"
 },
 "leriche": {
  "src": "img/leriche.jpg",
  "cap": "CT (coronal): aortoiliac occlusion (Leriche syndrome)",
  "credit": "McCoy CE et al., The western journal of emergency medicine 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4530922"
 },
 "cli": {
  "src": "img/cli.jpg",
  "cap": "Dry gangrene of the toes: critical limb ischaemia",
  "credit": "Kumari S et al., Clinical case reports 2026, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12789933"
 },
 "compart": {
  "src": "img/compart.jpg",
  "cap": "Medial fasciotomy of the lower leg for compartment syndrome",
  "credit": "O'Neill SC et al., Case reports in orthopedics 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4338393"
 },
 "bluetoe": {
  "src": "img/bluetoe.jpg",
  "cap": "Blue toe syndrome: bluish toes from cholesterol embolisation",
  "credit": "Lee SW et al., Journal of clinical medicine 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12470907"
 },
 "ica": {
  "src": "img/ica.jpg",
  "cap": "Angiogram: internal carotid artery stenosis",
  "credit": "Yan R et al., BMC neurology 2022, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9670440"
 },
 "mca": {
  "src": "img/mca.jpg",
  "cap": "CT angiogram: abrupt cut-off of the right MCA at M1 (arrow) with poor filling beyond it",
  "credit": "Bseiso O et al., Oxford medical case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12570003"
 },
 "basilar": {
  "src": "img/basilar.jpg",
  "cap": "CT angiogram: loss of contrast in the proximal basilar artery (arrow), acute basilar occlusion",
  "credit": "Bseiso O et al., Oxford medical case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12570003"
 },
 "vertd": {
  "src": "img/vertd.jpg",
  "cap": "MR angiogram: left vertebral artery dissection, narrowing of V2 and a \"double lumen\"",
  "credit": "Tokuyasu D et al., BMC neurology 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11694463"
 },
 "cvst": {
  "src": "img/cvst.jpg",
  "cap": "CT venogram: thrombosis of the left transverse (a) and sigmoid (b) sinuses (red arrows)",
  "credit": "Theofanopoulos A et al., Healthcare (Basel, Switzerland) 2024, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11395700"
 },
 "venogram": {
  "src": "img/venogram.jpg",
  "cap": "Normal CT venogram: superior sagittal sinus with cortical veins, transverse and straight sinuses",
  "credit": "Devanand NA et al., Oxford medical case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12296350"
 },
 "steal": {
  "src": "img/steal.jpg",
  "cap": "Angiogram: left subclavian artery stenosis in subclavian steal syndrome",
  "credit": "Dinoto E et al., Translational medicine @ UniSa 2020, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7039271"
 },
 "ras": {
  "src": "img/ras.jpg",
  "cap": "Angiogram: short high-grade left renal artery stenosis (arrow) with post-stenotic dilatation",
  "credit": "Hoksbergen AW et al., Case reports in surgery 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4454712"
 },
 "varices": {
  "src": "img/varices.jpg",
  "cap": "Endoscopy: large oesophageal varices",
  "credit": "Tobi M et al., Gastrointestinal disorders (Basel, Switzerland) 2024, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11823429"
 },
 "dvt": {
  "src": "img/dvt.jpg",
  "cap": "Ultrasound: no Doppler flow in a clot-filled left external iliac vein (a); non-compressible clot in the common femoral, femoral and fibular veins (b–d)",
  "credit": "Hng J et al., Journal of medical case reports 2021, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7977182"
 },
 "mayth": {
  "src": "img/mayth.jpg",
  "cap": "CT: thrombosis of the left common iliac vein (arrow) in May–Thurner syndrome",
  "credit": "Rahman Z et al., Oxford medical case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12296333"
 },
 "phleg": {
  "src": "img/phleg.jpg",
  "cap": "Phlegmasia cerulea dolens: the swollen, dusky left leg beside the normal right leg",
  "credit": "Bianchi A et al., Case reports in vascular medicine 2020, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7066424"
 },
 "pe": {
  "src": "img/pe.jpg",
  "cap": "CT pulmonary angiogram: extensive filling defects of a saddle pulmonary embolism (A)",
  "credit": "Elajami MK et al., Diseases (Basel, Switzerland) 2022, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9778154"
 },
 "hit": {
  "src": "img/hit.jpg",
  "cap": "Heparin-induced thrombocytopenia: skin necrosis at heparin injection sites",
  "credit": "Godet T et al., Case reports in hematology 2013, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3835902"
 },
 "willis": {
  "src": "img/willis.jpg",
  "cap": "CT angiogram (MIP): a complete circle of Willis",
  "credit": "Machasio RM et al., Radiology research and practice 2019, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6601480"
 },
 "venulcer": {
  "src": "img/venulcer.jpg",
  "cap": "Venous leg ulcer above the ankle (gaiter area)",
  "credit": "Balaraju DN et al., Journal of cutaneous and aesthetic surgery 2008, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2840893"
 },
 "evar": {
  "src": "img/evar.jpg",
  "cap": "CT years after EVAR: type III endoleak (graft limbs separated, arrow) with the aneurysm sac grown to 133 mm",
  "credit": "Kurç E et al., Jornal vascular brasileiro, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5990265"
 },
 "ivcf": {
  "src": "img/ivcf.jpg",
  "cap": "X-ray: IVC filter with a fractured, displaced leg (arrowhead)",
  "credit": "Pescatore RM et al., The western journal of emergency medicine 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4380372"
 }
};
export const IMG = {dissA:P.dissA, dissB:P.dissB, aaa:P.aaa, raaa:P.raaa, coarct:P.coarct, leriche:P.leriche, cli:P.cli, pad:P.leriche, compart:P.compart, bluetoe:P.bluetoe, ica:P.ica, mca:P.mca, basilar:P.basilar, vertd:P.vertd, cvst:P.cvst, steal:P.steal, ras:P.ras, varices:P.varices, dvt:P.dvt, calfdvt:P.dvt, phleg:P.phleg, pe:P.pe, subpe:P.pe, hit:P.hit};
export const IMGV = {desc:P.taaa, arch:P.coarct, sss:P.venogram, strs:P.venogram, galen:P.venogram, sig:P.cvst, acom:P.willis, pcom:P.willis, basilar:P.willis, aca:P.willis, pca:P.willis, ica:P.ica, vert:P.vertd, sub:P.steal, ra:P.ras, lgv:P.varices, oesv:P.varices, eiv:P.dvt, cfv:P.dvt, fv:P.dvt, civ:P.mayth, perfv:P.venulcer, gsv:P.venulcer, pop:P.cli, dpa:P.cli, mca:P.mca, ivc:P.ivcf, cia:P.leriche};
