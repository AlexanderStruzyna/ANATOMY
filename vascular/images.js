// Real clinical images from open-access articles (NLM Open-i, PubMed Central), each with its source and licence.
// IMG: by case id. IMGV: by vessel key (without side) or organ.
const P = {
 "oi_transect": {"src": "img/oi_transect.jpg", "cap": "Blunt aortic injury (grade III): pseudoaneurysm at the aortic isthmus (arrow) on angiography.", "credit": "Malekpour Alamdari N et al., Clinical Case Reports 2025, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11717723/"},
 "oi_kneedis": {"src": "img/oi_kneedis.jpg", "cap": "3D CT angiogram seen from behind: the right popliteal artery is blocked at the knee; the left side is normal.", "credit": "Godfrey AD et al., Case Reports in Surgery 2017, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5299179/"},
 "oi_brach": {"src": "img/oi_brach.jpg", "cap": "3D CT angiogram of the arm: the brachial artery stops abruptly (red arrow), acute arm ischemia from clot.", "credit": "Merchant A et al., Cureus 2025, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12313430/"},
 "oi_vsah": {"src": "img/oi_vsah.jpg", "cap": "Subarachnoid hemorrhage with ventricular extension and acute hydrocephalus, and the aneurysm on 3D CT angiography.", "credit": "Ugwuanyi U et al., Cureus 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9029750"},
 "oi_gca": {"src": "img/oi_gca.jpg", "cap": "Temporal artery biopsy in giant cell arteritis: multinucleated giant cells (arrows) in an inflamed arterial wall.", "credit": "Wan L et al., Cureus, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10915712"},
 "oi_ami": {"src": "img/oi_ami.jpg", "cap": "Acute mesenteric ischemia: clot in the superior mesenteric artery (white circle) and bowel loops whose wall does not enhance (red arrow).", "credit": "Perpar A et al., Radiology and Oncology 2015, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4387995/"},
 "oi_ami2": {"src": "img/oi_ami2.jpg", "cap": "SMA angiogram: severe narrowing of the superior mesenteric artery (arrow) with flow kept beyond it.", "credit": "Ahmed AE et al., Cureus 2026, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12930115/"},
 "oi_uedvt": {"src": "img/oi_uedvt.jpg", "cap": "Axillary and subclavian vein thrombosis on color Doppler: no flow in the clotted vein.", "credit": "Rosen T et al., Critical ultrasound journal 2012, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3397657"},
 "oi_pseudo": {"src": "img/oi_pseudo.jpg", "cap": "Femoral pseudoaneurysm on color Doppler: blood jets from the femoral artery through the neck (arrow) into the sac.", "credit": "Kodama T et al., Clinical Case Reports 2022, CC BY 4.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9701858/"},
 "oi_air": {"src": "img/oi_air.jpg", "cap": "Venous air embolism: a dark pocket of air in the right ventricle (arrow).", "credit": "Saleh I et al., Cureus 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12349176"},
 "oi_air2": {"src": "img/oi_air2.jpg", "cap": "CT: air (dark, arrows) floating on top of the contrast in the right atrium and right ventricle: venous air embolism.", "credit": "Dá Mesquita Faustino F et al., Cureus 2022, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9464420/"},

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
  "cap": "CT: ruptured infrarenal AAA with mural thrombus, contrast leaking through the back wall and retroperitoneal hematoma",
  "credit": "Shehadi R et al., European heart journal. Case reports 2025, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12063089"
 },
 "taaa": {
  "src": "img/taaa.jpg",
  "cap": "CT 3D reconstruction: thoracoabdominal aortic aneurysm from the left subclavian to the infrarenal aorta",
  "credit": "Jena A et al., European Heart Journal: Case Reports, CC BY",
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
  "src": "img/cli-toe.jpg",
  "cap": "Dry gangrene of the fourth toe: black, dry, dead tissue where blood supply has failed",
  "credit": "DrGnu, CC BY-SA 3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Dry_gangrene_4th_toe.jpg"
 },
 "compart": {
  "src": "img/compart.jpg",
  "cap": "Medial fasciotomy of the lower leg for compartment syndrome",
  "credit": "O'Neill SC et al., Case reports in orthopedics 2015, CC BY",
  "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4338393"
 },
 "bluetoe": {
  "src": "img/bluetoe.jpg",
  "cap": "Blue toe syndrome: bluish toes from cholesterol embolization",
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
  "cap": "Endoscopy: large esophageal varices",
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
  "src": "img/pe-saddle.jpg",
  "cap": "CT pulmonary angiogram: saddle embolus across both main pulmonary arteries (arrows)",
  "credit": "Carlcl (French Wikipedia), CC BY-SA 2.5",
  "page": "https://commons.wikimedia.org/wiki/File:Embolie_CT.jpg"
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
 },
 "oi_popan": {"src": "img/oi_popan.jpg", "cap": "CT: giant popliteal artery aneurysm (12.9 cm) in the back of the knee, compared with the normal leg", "credit": "Anastasiadou C et al., Cureus 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11845910"},
 "oi_radocc": {"src": "img/oi_radocc.jpg", "cap": "Doppler ultrasound: normal radial artery (A) and an occluded radial artery with no flow after cannulation (B, C)", "credit": "Xu Y et al., Journal of cardiothoracic surgery 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9450241"},
 "oi_pelvic": {"src": "img/oi_pelvic.jpg", "cap": "Pelvic fracture: internal iliac angiogram with active contrast extravasation (arrows), treated by embolization", "credit": "Wijffels DJ et al., Cardiovascular and interventional radiology 2018, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6267662"},
 "oi_rp": {"src": "img/oi_rp.jpg", "cap": "Coronal CT: large retroperitoneal hematoma (*) beside the left psoas muscle (Ps)", "credit": "Fuchs A et al., Cureus 2021, CC BY 3.0", "page": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8403485/"},
 "oi_carotid": {"src": "img/oi_carotid.jpg", "cap": "Angiography: severe stenosis at the carotid bifurcation (internal carotid origin)", "credit": "Wu B et al., Medicine 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10194573"}
};
export const IMG = {transect:P.oi_transect, kneedis:P.oi_kneedis, brach:P.oi_brach, sah:P.oi_vsah, gca:P.oi_gca, ami:P.oi_ami, uedvt:P.oi_uedvt, pseudo:P.oi_pseudo, air:P.oi_air, dissA:P.dissA, dissB:P.dissB, dissBc:P.dissB, aaa:P.aaa, raaa:P.raaa, coarct:P.coarct, leriche:P.leriche, cli:P.cli, pad:P.leriche, compart:P.compart, bluetoe:P.bluetoe, ica:P.ica, mca:P.mca, basilar:P.basilar, vertd:P.vertd, cvst:P.cvst, steal:P.steal, ras:P.ras, varices:P.varices, dvt:P.dvt, calfdvt:P.dvt, phleg:P.phleg, pe:P.pe, subpe:P.pe, hit:P.hit};
export const IMGV = {desc:P.taaa, arch:P.coarct, sss:P.venogram, strs:P.venogram, galen:P.venogram, sig:P.cvst, acom:P.willis, pcom:P.willis, basilar:P.willis, aca:P.willis, pca:P.willis, ica:P.ica, vert:P.vertd, sub:P.steal, ra:P.ras, lgv:P.varices, oesv:P.varices, eiv:P.dvt, cfv:P.dvt, fv:P.dvt, civ:P.mayth, perfv:P.venulcer, gsv:P.venulcer, pop:P.cli, dpa:P.cli, mca:P.mca, ivc:P.ivcf, cia:P.leriche};
Object.assign(IMG, {popan:P.oi_popan, radocc:P.oi_radocc, pelvic:P.oi_pelvic, rp:P.oi_rp, carotid:P.oi_carotid});
