// Teaching plates from Gray's Anatomy (1918, public domain) via Wikimedia Commons. keys: nerve keys, case ids or topics ('*' = prefix).
export const IMG = {
 // Real clinical imaging (open-access case reports via NLM Open-i), shown with the matching case
 "clin_cn3": {"src": "img/clin/cn3.jpg", "cap": "Posterior communicating artery aneurysm on carotid angiography: the classic cause of a painful third nerve palsy with a dilated pupil.", "mod": "Angiogram", "credit": "Guo S et al., Medicine 2019, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6946552", "keys": ["case:cn3c"]},
 "clin_disc_c": {"src": "img/clin/disc_c.jpg", "cap": "Cervical disc extrusion narrowing the spinal canal, on sagittal and axial MRI.", "mod": "MRI / CT", "credit": "Zhao X et al., Frontiers in surgery 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12705594", "keys": ["case:c5rad", "case:c6rad", "case:c7rad", "case:c8rad"]},
 "clin_ces": {"src": "img/clin/ces.jpg", "cap": "Large central L4-5 disc herniation filling the canal (arrows): the typical cause of cauda equina syndrome.", "mod": "MRI", "credit": "Priya P et al., Cureus 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12579900", "keys": ["case:l5rad", "case:s1rad", "case:ces"]},
 "clin_disc_l34": {"src": "img/clin/disc_l34.jpg", "cap": "Disc extrusion at L3-4 on sagittal and axial T2 MRI (circled).", "mod": "MRI", "credit": "Mugge L et al., Cureus 2019, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6624152", "keys": ["case:l4rad", "case:ces"]},
 "clin_sci": {"src": "img/clin/sci.jpg", "cap": "Cervical fracture-dislocation with cord injury, before and after surgical fixation.", "mod": "X-ray / CT / MRI", "credit": "Li T et al., BMC musculoskeletal disorders 2024, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11179296", "keys": ["case:sci_c3", "case:sci_c5", "case:sci_c6"]},
 "clin_sci_nofx": {"src": "img/clin/sci_nofx.jpg", "cap": "Spinal cord injury without fracture in a narrow, degenerative cervical canal (the setting of central cord syndrome).", "mod": "MRI", "credit": "Bao Y et al., Orthopaedic surgery 2020, CC BY-NC-ND", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7189030", "keys": ["case:asia_c", "case:central"]},
 "clin_syrinx": {"src": "img/clin/syrinx.jpg", "cap": "Large cervical syrinx: a fluid-filled cavity inside the cord on sagittal and axial T2 MRI.", "mod": "X-ray / MRI", "credit": "Alanazi AA et al., Cureus 2021, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7968706", "keys": ["case:syrinx"]},
 "clin_scd": {"src": "img/clin/scd.jpg", "cap": "Subacute combined degeneration: bright signal in the dorsal columns (\"inverted V\" on axial T2).", "mod": "MRI", "credit": "Zhang HN et al., Medicine 2018, CC BY-NC-ND", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6081136", "keys": ["case:scd"]},
 "clin_mscc": {"src": "img/clin/mscc.jpg", "cap": "Metastatic spinal cord compression: collapsed vertebra with an epidural mass compressing the thoracic cord.", "mod": "MRI", "credit": "Babici D et al., Cureus 2021, CC BY-NC", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8653864", "keys": ["case:mscc"]},
 "clin_bilsky": {"src": "img/clin/bilsky.jpg", "cap": "Bilsky grades of epidural spinal cord compression on axial T2 MRI (0 to 3).", "mod": "MRI", "credit": "Hallinan JTPD et al., Frontiers in oncology 2022, CC BY-NC", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9114468", "keys": ["case:mscc"]},
 "clin_hematoma": {"src": "img/clin/hematoma.jpg", "cap": "Thoracic spinal epidural hematoma from T3 to T6 compressing the cord (arrows).", "mod": "MRI", "credit": "Okuda H et al., Cureus 2025, CC BY-SA", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12353422", "keys": ["case:hematoma"]},
 "clin_hematoma2": {"src": "img/clin/hematoma2.jpg", "cap": "Cervical spinal epidural hematoma behind the cord on axial and sagittal T2 MRI.", "mod": "MRI", "credit": "Ahmad Z et al., Cureus 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12356629", "keys": ["case:hematoma"]},
 "clin_tm": {"src": "img/clin/tm.jpg", "cap": "Longitudinally extensive transverse myelitis: bright central cord signal from T2 to T10.", "mod": "MRI", "credit": "Dias da Costa M et al., Journal of neuroimmunology 2021, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8492014", "keys": ["case:tm"]},
 "clin_cts": {"src": "img/clin/cts.jpg", "cap": "Carpal tunnel syndrome: the median nerve (MN) is swollen at the carpal tunnel inlet.", "mod": "Ultrasound", "credit": "Shapiro SA et al., Journal of clinical imaging science 2016, CC BY-NC-SA", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4860455", "keys": ["case:cts"]},
 "clin_tn": {"src": "img/clin/tn.jpg", "cap": "Trigeminal neuralgia: a blood vessel loop touching the trigeminal nerve root (neurovascular compression).", "mod": "MRI", "credit": "Borges DJGN et al., Revista de neurologia 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12593730", "keys": ["case:tn"]},
 "clin_mg": {"src": "img/clin/mg.jpg", "cap": "Thymoma in the anterior mediastinum in a patient with myasthenia gravis.", "mod": "CT", "credit": "Popa GA et al., Journal of medicine and life None, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6880226", "keys": ["case:mg"]},
 "clin_winging": {"src": "img/clin/winging.jpg", "cap": "Serratus anterior atrophy on one side (outlined) from long thoracic nerve palsy.", "mod": "MRI", "credit": "Ishizuka S et al., Case reports in orthopedics 2021, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8564197", "keys": ["case:winging"]},
 "clin_abscess": {"src": "img/clin/abscess.jpg", "cap": "Spinal epidural abscess along the cervical and upper thoracic spine (arrows), before and after treatment.", "mod": "MRI", "credit": "Gil R et al., Cureus 2024, CC BY-NC-SA", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11578613", "keys": ["case:abscess"]},
 "clin_burst": {"src": "img/clin/burst.jpg", "cap": "Lumbar burst fracture (L2 in this patient) on AP and lateral films.", "mod": "X-ray", "credit": "Korovessis P et al., Indian journal of orthopaedics 2007, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2989509", "keys": ["case:conus"]},

 "gray807": {
  "src": "img/gray807.jpg",
  "cap": "Plan of the brachial plexus: roots, trunks, divisions, cords and branches (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray807.png",
  "keys": [
   "bp_*",
   "med_*",
   "n_bp",
   "erb",
   "klumpke",
   "pancoast",
   "c5rad",
   "c6rad",
   "c7rad",
   "c8rad"
  ]
 },
 "gray808": {
  "src": "img/gray808.jpg",
  "cap": "Right brachial plexus with its short branches, from the front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray808.png",
  "keys": [
   "bp_*",
   "n_bp",
   "n_lt",
   "n_ds",
   "n_ss",
   "n_lp",
   "n_mp",
   "n_sclv",
   "erb",
   "klumpke",
   "winging"
  ]
 },
 "gray809": {
  "src": "img/gray809.jpg",
  "cap": "Infraclavicular brachial plexus in the axilla (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray809.png",
  "keys": [
   "bp_*",
   "n_musc",
   "n_med",
   "n_uln",
   "n_mcf",
   "n_mca",
   "n_icb",
   "n_td",
   "n_ssc"
  ]
 },
 "gray810": {
  "src": "img/gray810.jpg",
  "cap": "Suprascapular and axillary nerves from behind (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray810.png",
  "keys": [
   "n_ss",
   "n_ax",
   "n_slca",
   "axillary",
   "mb_del"
  ]
 },
 "gray811": {
  "src": "img/gray811.jpg",
  "cap": "Cutaneous nerves of the upper limb, front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray811.png",
  "keys": [
   "n_lcfa",
   "n_mcf",
   "n_mca",
   "n_icb",
   "n_mpcb",
   "cutaneous",
   "n_scl*"
  ]
 },
 "gray813": {
  "src": "img/gray813.jpg",
  "cap": "Cutaneous nerves of the upper limb, back (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray813.png",
  "keys": [
   "n_pca",
   "n_pcfa",
   "n_ilca",
   "n_slca",
   "n_srdd*",
   "n_udcb",
   "cutaneous"
  ]
 },
 "gray812": {
  "src": "img/gray812.jpg",
  "cap": "Segmental (dermatome) supply of the upper limb, front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray812.png",
  "keys": [
   "derm",
   "c5rad",
   "c6rad",
   "c7rad",
   "c8rad"
  ]
 },
 "gray815": {
  "src": "img/gray815.jpg",
  "cap": "Superficial palmar nerves: median and ulnar digital branches (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray815.png",
  "keys": [
   "n_pdig*",
   "n_med1",
   "n_med",
   "n_mpcb",
   "cts",
   "ain"
  ]
 },
 "gray817": {
  "src": "img/gray817.jpg",
  "cap": "Deep palmar nerves: deep branch of the ulnar nerve (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray817.png",
  "keys": [
   "n_udb",
   "n_uln",
   "guyon",
   "ulnar"
  ]
 },
 "gray818": {
  "src": "img/gray818.jpg",
  "cap": "Suprascapular, axillary and radial nerves (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray818.png",
  "keys": [
   "n_rad",
   "n_pin",
   "n_srdd*",
   "n_pca",
   "n_pcfa",
   "n_ilca",
   "radial",
   "pin",
   "mb_tri",
   "mb_br",
   "mb_ecrl"
  ]
 },
 "gray819": {
  "src": "img/gray819.jpg",
  "cap": "Course and branches of a typical intercostal nerve (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray819.png",
  "keys": [
   "ic*",
   "ic_lc*",
   "rc_*",
   "zoster",
   "sci_t4"
  ]
 },
 "gray821": {
  "src": "img/gray821.jpg",
  "cap": "Intercostal nerves (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray821.png",
  "keys": [
   "ic*",
   "ic_lc*"
  ]
 },
 "gray822": {
  "src": "img/gray822.jpg",
  "cap": "Plan of the lumbar plexus (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray822.png",
  "keys": [
   "lp_*",
   "n_ihy",
   "n_iin",
   "n_gf*",
   "n_lfcn",
   "n_fem",
   "n_obt*",
   "n_lp",
   "l4rad",
   "femoral"
  ]
 },
 "gray823": {
  "src": "img/gray823.jpg",
  "cap": "Lumbar plexus and its branches (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray823.png",
  "keys": [
   "lp_*",
   "n_ihy",
   "n_iin",
   "n_gf*",
   "n_lfcn",
   "n_fem",
   "n_obt",
   "meralgia",
   "femoral"
  ]
 },
 "gray825": {
  "src": "img/gray825.jpg",
  "cap": "Cutaneous nerves of the lower limb, front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray825.png",
  "keys": [
   "n_acft*",
   "n_ipb",
   "n_saph",
   "n_lfcn",
   "n_obt_c",
   "n_gf_f",
   "meralgia",
   "cutaneous"
  ]
 },
 "gray826": {
  "src": "img/gray826.jpg",
  "cap": "Segmental (dermatome) supply of the lower limb, front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray826.png",
  "keys": [
   "derm",
   "l4rad",
   "l5rad",
   "s1rad"
  ]
 },
 "gray827": {
  "src": "img/gray827.jpg",
  "cap": "Nerves of the lower limb, front (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray827.png",
  "keys": [
   "n_fem",
   "n_obt*",
   "n_saph",
   "mb_rf",
   "mb_vl",
   "mb_vm",
   "mb_sar",
   "mb_pec",
   "mb_al",
   "mb_gr",
   "femoral"
  ]
 },
 "gray828": {
  "src": "img/gray828.jpg",
  "cap": "Plan of the sacral and pudendal plexuses (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray828.png",
  "keys": [
   "sp_*",
   "n_sci",
   "n_pud",
   "n_sgl",
   "n_igl",
   "n_pfc",
   "n_per",
   "n_ir",
   "n_pir",
   "n_qf",
   "n_oi",
   "n_psp",
   "ces",
   "conus",
   "sciatic"
  ]
 },
 "gray829": {
  "src": "img/gray829.jpg",
  "cap": "Side wall of the pelvis: sacral and pudendal plexuses (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray829.png",
  "keys": [
   "sp_*",
   "n_psp",
   "p_ihp",
   "n_pud",
   "n_oi",
   "n_pir"
  ]
 },
 "gray830": {
  "src": "img/gray830.jpg",
  "cap": "Cutaneous nerves of the lower limb, back (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray830.png",
  "keys": [
   "n_sur",
   "n_lsc",
   "n_scb",
   "n_pfc",
   "n_clu*",
   "n_mcal",
   "cutaneous"
  ]
 },
 "gray831": {
  "src": "img/gray831.jpg",
  "cap": "Segmental (dermatome) supply of the lower limb, back (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray831.png",
  "keys": [
   "derm",
   "s1rad",
   "ces"
  ]
 },
 "gray832": {
  "src": "img/gray832.jpg",
  "cap": "Nerves of the lower limb, back: sciatic, tibial and common fibular (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray832.png",
  "keys": [
   "n_sci",
   "n_tib",
   "n_cfn",
   "n_sur",
   "n_sgl",
   "n_igl",
   "mb_bfl",
   "mb_st",
   "mb_sm",
   "mb_gm",
   "mb_gl",
   "mb_sol",
   "mb_tp",
   "sciatic",
   "tgait"
  ]
 },
 "gray833": {
  "src": "img/gray833.jpg",
  "cap": "The plantar nerves (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray833.png",
  "keys": [
   "n_mpl",
   "n_lpl",
   "n_pldig*",
   "n_mcal"
  ]
 },
 "gray834": {
  "src": "img/gray834.jpg",
  "cap": "Segmental supply of the sole of the foot (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray834.png",
  "keys": [
   "derm",
   "s1rad"
  ]
 },
 "gray835": {
  "src": "img/gray835.jpg",
  "cap": "Deep nerves of the front of the leg (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray835.png",
  "keys": [
   "n_dfn",
   "n_sfn",
   "n_cfn",
   "mb_ta",
   "mb_ehl",
   "mb_fl",
   "fibular",
   "l5rad"
  ]
 },
 "gray836": {
  "src": "img/gray836.jpg",
  "cap": "Nerves of the dorsum of the foot (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray836.png",
  "keys": [
   "n_ddig*",
   "n_dfnw",
   "n_sfn",
   "n_dfn",
   "n_sur"
  ]
 },
 "gray797": {
  "src": "img/gray797.jpg",
  "cap": "Distribution of cutaneous nerves, front of the body (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray797.png",
  "keys": [
   "cutaneous",
   "derm",
   "_skin"
  ]
 },
 "gray798": {
  "src": "img/gray798.jpg",
  "cap": "Distribution of cutaneous nerves, back of the body (Gray's Anatomy, 1918)",
  "credit": "Henry Vandyke Carter, Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Gray798.png",
  "keys": [
   "cutaneous",
   "derm",
   "_skin",
   "n_clu*",
   "dr_*"
  ]
 },
 "clin_zoster": {"src": "img/clin/zoster.jpg", "cap": "Shingles: grouped vesicles on a red base in a single thoracic dermatome, stopping at the midline", "credit": "Saxena A et al., Journal of medical case reports 2013, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3693903", "mod": "Clinical photo", "keys": ["case:zoster"]},
 "clin_sci_t10": {"src": "img/clin/sci_t10.jpg", "cap": "Thoracic vertebral compression fracture with retropulsion narrowing the canal at T8 (arrows)", "credit": "Almetrek MA et al., Cureus 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9904514", "mod": "MRI", "keys": ["case:sci_t10"]},
 "clin_pancoast": {"src": "img/clin/pancoast.jpg", "cap": "Pancoast (superior sulcus) tumour (P) at the lung apex, next to the lower brachial plexus roots", "credit": "Chu EC et al., The American journal of case reports 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9274787", "mod": "MRI", "keys": ["case:pancoast"]},
 "clin_pta": {"src": "img/clin/pta.jpg", "cap": "Ultrasound: median nerve squeezed between the two heads of pronator teres (affected side thinner, left) versus normal (right)", "credit": "Shojaie P et al., Journal of ultrasonography 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10494808", "mod": "Ultrasound", "keys": ["case:pta"]},
 "clin_radial": {"src": "img/clin/radial.jpg", "cap": "Wrist drop: the patient cannot extend the wrist or fingers after a radial nerve injury", "credit": "Kastanis G et al., Journal of investigative medicine high impact case reports, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6537276", "mod": "Clinical photo", "keys": ["case:radial"]},
 "clin_ulnar": {"src": "img/clin/ulnar.jpg", "cap": "Ulnar claw hand with interosseous wasting, and the deformed elbow where the nerve was damaged", "credit": "Kaneko A et al., Medicine 2018, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5944549", "mod": "Clinical photo / X-ray", "keys": ["case:ulnar"]},
 "clin_axillary": {"src": "img/clin/axillary.jpg", "cap": "Deltoid wasting (outlined) after an axillary nerve injury: flattened shoulder contour", "credit": "Kanji F et al., Journal of orthopaedic case reports, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6114225", "mod": "Clinical photo", "keys": ["case:axillary"]},
 "clin_fibular": {"src": "img/clin/fibular.jpg", "cap": "Foot drop from common fibular (peroneal) nerve palsy: the patient cannot lift the foot at the ankle", "credit": "Matsuda D et al., Journal of physical therapy science 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9057677", "mod": "Clinical photo", "keys": ["case:fibular"]},
 "clin_femoral": {"src": "img/clin/femoral.jpg", "cap": "CT: haematoma in the right iliacus muscle (red arrow) compressing the femoral nerve; normal left side (blue arrow)", "credit": "Authors et al., Clinical Case Reports, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10920301", "mod": "CT", "keys": ["case:femoral"]},
 "clin_meralgia": {"src": "img/clin/meralgia.jpg", "cap": "Ultrasound of the lateral femoral cutaneous nerve (N) near the anterior superior iliac spine, under the fascia lata (FL)", "credit": "Kim JE et al., The Korean journal of pain 2011, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3111560", "mod": "Ultrasound", "keys": ["case:meralgia"]},
 "clin_mfs": {"src": "img/clin/mfs.jpg", "cap": "Miller Fisher syndrome: bilateral external ophthalmoplegia, eyes barely move in any direction of gaze", "credit": "Ooi ST et al., Cureus 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9306407", "mod": "Clinical photo", "keys": ["case:mfs"]},
 "clin_dpn": {"src": "img/clin/dpn.jpg", "cap": "10 g monofilament test on the sole: losing this sensation marks a foot at risk of ulcers", "credit": "Akkus G et al., World journal of diabetes 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9791571", "mod": "Clinical photo", "keys": ["case:dpn"]},
 "clin_bell": {"src": "img/clin/bell.jpg", "cap": "Bell palsy: the whole half of the face is weak, including the forehead (cannot raise the brow or close the eye)", "credit": "Authors et al., Journal of Dental Anesthesia and Pain Medicine, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10995541", "mod": "Clinical photo", "keys": ["case:bell"]},
 "clin_cn6": {"src": "img/clin/cn6.jpg", "cap": "Sixth nerve palsy: inward-turning eyes with limited abduction in the nine gaze positions", "credit": "Murthy SR et al., Indian journal of ophthalmology 2017, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5549426", "mod": "Clinical photo", "keys": ["case:cn6"]},
 "clin_zostV1": {"src": "img/clin/zostV1.jpg", "cap": "Herpes zoster ophthalmicus with a vesicle on the side of the nose (Hutchinson sign, arrow): high risk of eye involvement", "credit": "Larsen TB et al., Journal of hospital medicine 2025, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12475956", "mod": "Clinical photo", "keys": ["case:zostV1"]},
 "clin_rln": {"src": "img/clin/rln.jpg", "cap": "Laryngoscopy: right vocal cord paralysis from recurrent laryngeal nerve injury", "credit": "Jung JW et al., Annals of dermatology 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9763904", "mod": "Laryngoscopy", "keys": ["case:rln"]},
 "clin_phrenic": {"src": "img/clin/phrenic.jpg", "cap": "Diaphragm paralysis: the right hemidiaphragm barely moves on dynamic chest radiography (motion graph, right)", "credit": "Calabrò E et al., Diagnostics (Basel, Switzerland) 2024, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11720026", "mod": "X-ray", "keys": ["case:phrenic"]},
 "clin_cn11": {"src": "img/clin/cn11.jpg", "cap": "MRI: complete wasting of the right trapezius after accessory nerve injury", "credit": "Holan CA et al., Archives of plastic surgery 2022, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9142255", "mod": "MRI", "keys": ["case:cn11"]},
 "clin_wallenberg": {"src": "img/clin/wallenberg.jpg", "cap": "Diffusion MRI: acute infarct in the right dorsolateral medulla (arrow), the lesion of Wallenberg syndrome", "credit": "Khan U et al., Heliyon 2023, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10665721", "mod": "MRI", "keys": ["case:wallenberg"]},
 "clin_botulism": {"src": "img/clin/botulism.jpg", "cap": "Botulism: bilateral ptosis, often the first sign of the descending paralysis", "credit": "Authors et al., Cureus, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10763993", "mod": "Clinical photo", "keys": ["case:botulism"]},
 "clin_cip": {"src": "img/clin/cip.jpg", "cap": "Nerve biopsy in critical illness polyneuropathy: loss of large myelinated fibres (axonal neuropathy)", "credit": "Feng J et al., Pakistan journal of medical sciences 2014, CC BY", "page": "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4048529", "mod": "Histology", "keys": ["case:cip"]}
};
export function imgsFor(key) {
  if (!key) return [];
  const k = String(key), out = [];
  for (const g of Object.values(IMG)) if (g.keys.some(x => x === k || (x.endsWith('*') && k.startsWith(x.slice(0, -1))))) out.push(g);
  return out;
}
