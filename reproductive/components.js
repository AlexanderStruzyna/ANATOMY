// Organ components for the reproductive simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Uterus': {aka:['Uterus', 'Womb'], sum:'Pear-shaped muscular organ (about 7.5 cm, 60 g when not pregnant) that grows to hold a term fetus and contracts to deliver it.',
 pics:[['Uterus ultrasound', 'uterus transvaginal ultrasound endometrium'], ['Endometrium histology', 'endometrium histology proliferative']],
 groups:[
 ['Gross parts', [
  ['Fundus', 'Dome above the openings of the fallopian tubes.', 'Strongest contractions in labor start here.', 'Fundal height in cm roughly equals weeks of gestation from 20 to 36 weeks; massage the fundus for atony after birth.'],
  ['Body (corpus)', 'Main part, usually tilted forward (anteverted, anteflexed).', 'Implantation and pregnancy.', 'Fibroids (leiomyomas) arise in the wall: heavy bleeding, pressure, infertility.'],
  ['Cornua', 'Upper corners where the tubes enter.', 'Tubal openings.', 'Interstitial (cornual) ectopic pregnancy ruptures late and bleeds heavily.'],
  ['Isthmus and lower segment', 'Narrow zone above the cervix that thins and stretches in late pregnancy into the lower uterine segment.', 'Passive part of labor.', 'Transverse lower-segment cesarean incision here; scar dehiscence or rupture risk in VBAC.'],
  ['Uterine cavity', 'Triangular slit lined by endometrium.', 'Implantation site.', 'IUD sits at the fundus of the cavity; Asherman syndrome (adhesions after curettage).'],
  ['Broad and round ligaments', 'Broad ligament: peritoneal fold to the pelvic wall containing tubes, vessels, ureter below. Round ligament: through the inguinal canal to the labia.', 'Support and position.', 'Round ligament pain in pregnancy; ureter runs under the uterine artery in the base of the broad ligament.'],
  ['Uterosacral and cardinal ligaments', 'Fibromuscular supports from cervix to sacrum and pelvic sidewall.', 'Main support of the uterus.', 'Weakening causes uterine prolapse.'],
 ]],
 ['Wall layers', [
  ['Endometrium, functional layer', 'Glands and stroma that thicken in the proliferative phase and secrete in the luteal phase; shed at menses.', 'Prepares for implantation.', 'Unopposed estrogen causes hyperplasia and endometrial cancer: postmenopausal bleeding needs assessment (endometrial thickness over 4 mm).', 'endometrium secretory phase histology'],
  ['Endometrium, basal layer', 'Deep layer kept at menses.', 'Regenerates the functional layer.'],
  ['Spiral arteries', 'Coiled arteries in the endometrium; remodeled by trophoblast in pregnancy into wide low-resistance vessels.', 'Supply endometrium; feed the placenta.', 'Failed remodeling underlies pre-eclampsia and growth restriction.'],
  ['Myometrium', 'Thick smooth muscle in interlacing layers.', 'Contractions in labor; the "living ligatures" squeeze vessels after delivery.', 'Atony is the commonest cause of postpartum hemorrhage: oxytocin, methylergonovine, carboprost, misoprostol, tranexamic acid.', 'myometrium histology'],
  ['Perimetrium', 'Serosa (peritoneum) over the fundus and body.', 'Covering.'],
  ['Adenomyosis and endometriosis', 'Endometrial tissue in the myometrium (adenomyosis) or outside the uterus (endometriosis).', 'Pathology.', 'Dysmenorrhea, heavy bleeding, pelvic pain, subfertility.'],
 ]],
 ['Blood supply', [
  ['Uterine artery', 'From the internal iliac, crossing over the ureter, running up the side of the uterus.', 'Main supply; flow rises to about 700 mL/min at term.', 'Ligation or embolization in PPH; ureter injury risk at hysterectomy.'],
  ['Ovarian artery anastomosis', 'Ovarian artery joins the uterine artery near the cornu.', 'Collateral supply.'],
 ]],
]},

'Cervix': {aka:['Cervix'], sum:'Lower 2.5 to 3 cm of the uterus projecting into the vagina; keeps pregnancy in and dilates to 10 cm in labor.',
 pics:[['Cervix on speculum examination', 'cervix speculum examination'], ['Transformation zone histology', 'cervix squamocolumnar junction histology']],
 groups:[
 ['Parts', [
  ['Ectocervix', 'Vaginal part covered by non-keratinized stratified squamous epithelium.', 'Barrier.', 'Seen at speculum exam; site of screening samples.'],
  ['External os', 'Opening into the vagina: round in nulliparous, slit-like after vaginal birth.', 'Opening.', 'Dilation is measured here in labor.'],
  ['Endocervical canal', 'Lined by mucus-secreting columnar epithelium with branching crypts.', 'Mucus thin at ovulation (sperm pass), thick otherwise (progestogen contraception thickens it).', 'Nabothian cysts are blocked crypts (harmless).'],
  ['Internal os', 'Junction with the uterine isthmus.', 'Holds pregnancy.', 'Cervical insufficiency: painless dilation in the second trimester; cerclage.'],
  ['Transformation zone', 'Area where columnar epithelium changes to squamous (metaplasia) at the squamocolumnar junction.', 'Normal remodeling.', 'HPV (types 16, 18) infects here: CIN and cervical cancer. HPV vaccination and screening (HPV testing, cytology, colposcopy).', 'cervical transformation zone colposcopy'],
  ['Cervical stroma', 'Mostly collagen with little muscle.', 'Firmness.', 'Ripening (collagen breakdown) before labor; prostaglandins ripen it for induction (Bishop score).'],
 ]],
]},

'Ovary': {aka:['Ovary', 'Ovaries', 'Left ovary', 'Right ovary'], sum:'Almond-sized paired glands (3 x 2 x 1 cm) holding about 300,000 to 400,000 oocytes at puberty; they release an egg monthly and make estrogen and progesterone.',
 pics:[['Ovary histology', 'ovary histology follicles'], ['Ovary ultrasound', 'ovary ultrasound follicles']],
 groups:[
 ['Gross parts', [
  ['Ovarian cortex', 'Outer zone holding follicles at every stage.', 'Egg storage and maturation.', 'Polycystic ovaries: many small follicles at the periphery ("string of pearls").'],
  ['Ovarian medulla', 'Inner loose tissue with vessels.', 'Blood supply route.'],
  ['Tunica albuginea and surface epithelium', 'Dense capsule under a single layer of cuboidal cells.', 'Covering.', 'Most ovarian cancers (high-grade serous) arise from tubal or surface epithelium.'],
  ['Suspensory (infundibulopelvic) ligament', 'Carries the ovarian artery, vein and nerves from the pelvic wall.', 'Supply.', 'Ovarian torsion twists it: sudden one-sided pain, vomiting; emergency laparoscopy.', 'ovarian torsion'],
  ['Ovarian ligament', 'Connects the ovary to the uterine cornu.', 'Anchors the ovary.'],
  ['Mesovarium and hilum', 'Peritoneal fold attaching to the broad ligament; vessels enter at the hilum.', 'Support.'],
 ]],
 ['Follicles and cycle', [
  ['Primordial follicle', 'Primary oocyte arrested in prophase I surrounded by flat cells.', 'Lifetime reserve.', 'Reserve estimated by AMH and antral follicle count; chemotherapy depletes it.', 'primordial follicle histology'],
  ['Primary and secondary follicles', 'Cuboidal granulosa cells, zona pellucida forms; fluid spaces appear.', 'Growth.'],
  ['Graafian (antral) follicle', 'About 2 cm mature follicle with a fluid antrum and the oocyte on a cumulus.', 'Ovulates after the LH surge.', 'Tracked on ultrasound in IVF; ovarian hyperstimulation syndrome is a risk.', 'graafian follicle histology'],
  ['Granulosa cells', 'Inner cells around the oocyte with FSH receptors and aromatase.', 'Convert androgen to estradiol; secrete AMH and inhibin.', 'Granulosa cell tumors make estrogen.'],
  ['Theca cells', 'Outer layers with LH receptors.', 'Make androgens that granulosa cells aromatize (two-cell model).', 'Theca overactivity drives androgen excess in PCOS.'],
  ['Corpus luteum', 'Yellow body from the ruptured follicle.', 'Progesterone to support the endometrium; kept alive by hCG in early pregnancy.', 'Ruptured corpus luteum cyst can bleed into the abdomen.', 'corpus luteum histology'],
  ['Corpus albicans', 'White scar after the corpus luteum regresses.', 'Remnant.'],
 ]],
]},

'Fallopian tube': {aka:['Fallopian tube', 'Uterine tube', 'Oviduct', 'Fallopian tubes'], sum:'Tubes about 10 cm long carrying the egg from ovary to uterus; fertilization usually happens in the ampulla.',
 pics:[['Fallopian tube histology', 'fallopian tube histology']],
 groups:[
 ['Parts', [
  ['Fimbriae and infundibulum', 'Finger-like fringe sweeping over the ovary.', 'Catch the ovulated egg.', 'Fimbrial origin of many high-grade serous "ovarian" cancers; salpingectomy reduces risk.'],
  ['Ampulla', 'Widest, longest part with complex mucosal folds.', 'Usual site of fertilization.', 'Commonest site of ectopic pregnancy: pain, bleeding, positive hCG with empty uterus; can rupture with shock.', 'ectopic pregnancy ultrasound'],
  ['Isthmus', 'Narrow, thick-walled medial third.', 'Transport and sperm storage.', 'Tubal ligation is usually done here.'],
  ['Intramural part', 'Passes through the uterine wall.', 'Opens into the cavity.'],
  ['Ciliated cells', 'Columnar cells whose cilia beat toward the uterus, increasing with estrogen.', 'Move the egg and embryo.', 'Pelvic inflammatory disease (chlamydia, gonorrhea) scars the tube: infertility and ectopic risk.'],
  ['Peg (secretory) cells', 'Non-ciliated cells.', 'Nourish gametes and embryo.'],
 ]],
]},

'Vagina and vulva': {aka:['Vagina', 'Vulva', 'Clitoris', 'Labia'], sum:'The vagina is an elastic fibromuscular canal about 7 to 10 cm long; the vulva is the external genitalia.',
 pics:[['Vaginal epithelium histology', 'vagina histology stratified squamous']],
 groups:[
 ['Vagina', [
  ['Vaginal fornices', 'Recesses around the cervix; the posterior fornix is deepest.', 'Reservoir for semen.', 'Posterior fornix lies against the pouch of Douglas (culdocentesis historically).'],
  ['Vaginal epithelium', 'Non-keratinized stratified squamous, glycogen-rich under estrogen.', 'Protection; lactobacilli ferment glycogen to keep pH about 4.', 'Low estrogen after menopause thins it (genitourinary syndrome of menopause); bacterial vaginosis raises pH.'],
  ['Vaginal wall', 'Muscular layer and adventitia with a dense venous plexus.', 'Distends in birth.', 'Anterior wall prolapse (cystocele), posterior (rectocele).'],
 ]],
 ['Vulva', [
  ['Mons pubis and labia majora', 'Fat pads covered with hair-bearing skin (homologue of the scrotum).', 'Protection.'],
  ['Labia minora', 'Hairless folds enclosing the vestibule.', 'Protect the vestibule.'],
  ['Clitoris', 'Glans, body and crura with erectile tissue; vestibular bulbs beside the vaginal opening (homologue of penis).', 'Sexual sensation (dense dorsal nerve supply).', 'Female genital mutilation damages it; care is trauma-informed.'],
  ['Vestibule and urethral opening', 'Area between the labia minora with urethral and vaginal openings.', 'Openings.'],
  ['Bartholin glands', 'Pea-sized glands at 4 and 8 o\'clock of the vaginal opening.', 'Lubrication.', 'Duct blockage causes cysts and abscesses (marsupialization or Word catheter).'],
  ['Perineal body', 'Fibromuscular node between vagina and anus.', 'Anchor for pelvic floor muscles.', 'Torn in childbirth (perineal tears, degree 1 to 4; 3rd and 4th involve the anal sphincter).'],
 ]],
]},

'Breast': {aka:['Breast', 'Mammary gland', 'Breasts'], sum:'Modified sweat gland of 15 to 20 lobes over pectoralis major; develops at puberty and makes milk after birth.',
 pics:[['Mammogram', 'mammogram normal'], ['Breast histology (lactating)', 'lactating breast histology']],
 groups:[
 ['Structure', [
  ['Nipple and areola', 'Pigmented skin with smooth muscle; Montgomery glands lubricate the areola.', 'Milk outlet.', 'Paget disease of the nipple (eczema-like) signals underlying cancer; bloody discharge needs assessment.'],
  ['Lactiferous ducts and sinuses', '15 to 20 ducts opening on the nipple.', 'Carry milk.', 'Duct ectasia; intraductal papilloma (bloody discharge).'],
  ['Terminal duct lobular unit', 'Small duct with its lobule of acini.', 'Milk production; origin of most cancers.', 'Ductal and lobular carcinoma; screening mammography.', 'terminal duct lobular unit histology'],
  ['Alveoli (acini)', 'Secretory cells surrounded by myoepithelial cells.', 'Make milk (prolactin); myoepithelial cells eject it (oxytocin).', 'Mastitis and abscess in breastfeeding; continue feeding.'],
  ['Suspensory (Cooper) ligaments', 'Fibrous bands from skin to deep fascia.', 'Support.', 'Tumor pulls them: skin dimpling and peau d\'orange.'],
  ['Axillary tail (of Spence)', 'Extension of breast tissue into the axilla.', 'Part of the breast.', 'Cancers can arise here.'],
  ['Lymphatic drainage', 'About 75% to axillary nodes, rest to internal mammary nodes.', 'Drainage.', 'Sentinel node biopsy; lymphedema after axillary clearance (avoid BP and lines on that arm when advised).'],
 ]],
]},

'Placenta': {aka:['Placenta', 'Umbilical cord'], sum:'Disc-shaped organ (about 500 g, 22 cm at term) where maternal and fetal blood exchange gases, nutrients and waste without mixing.',
 pics:[['Term placenta', 'human placenta delivered'], ['Chorionic villi histology', 'chorionic villi histology term placenta']],
 groups:[
 ['Parts', [
  ['Maternal surface (basal plate)', 'Dark red, divided into 15 to 20 cotyledons.', 'Attached to the decidua.', 'Check it is complete after delivery: retained pieces cause PPH and infection.'],
  ['Fetal surface (chorionic plate)', 'Shiny, covered by amnion, with chorionic vessels from the cord.', 'Fetal circulation.'],
  ['Chorionic villi', 'Tree-like fetal projections bathed in maternal blood in the intervillous space.', 'Exchange surface (about 12 m²).', 'Villous changes in pre-eclampsia and diabetes; chorionic villus sampling at 11 to 14 weeks.'],
  ['Syncytiotrophoblast', 'Multinucleated outer layer of villi.', 'Makes hCG, hPL, progesterone; transport.', 'hCG detected by pregnancy tests; very high in molar pregnancy.'],
  ['Cytotrophoblast', 'Inner layer, sparse at term.', 'Stem cells; extravillous cells invade spiral arteries.', 'Over-invasion: placenta accreta spectrum (increta, percreta), linked to previous cesarean.'],
  ['Intervillous space', 'Lake of maternal blood fed by spiral arteries.', 'Maternal side of exchange.'],
  ['Umbilical cord', 'Two arteries and one vein in Wharton jelly, about 50 to 60 cm.', 'Arteries carry deoxygenated blood to the placenta; the vein brings oxygenated blood.', 'Single umbilical artery links to anomalies; cord prolapse is an emergency (relieve pressure, deliver).', 'umbilical cord cross section'],
  ['Amnion and chorion', 'Membranes enclosing the fetus and amniotic fluid.', 'Protect and contain fluid.', 'Premature rupture of membranes; chorioamnionitis (fever, tachycardia, tender uterus).'],
  ['Placental position', 'Normally upper uterus.', 'Implantation site.', 'Placenta praevia (over the os): painless bleeding, no digital exam. Abruption: painful bleeding, tense uterus, DIC risk.'],
 ]],
]},

'Testis': {aka:['Testis', 'Testes', 'Testicle', 'Scrotum', 'Epididymis'], sum:'Paired glands in the scrotum, about 3.6 to 5.4 °F (2 to 3 °C) below core temperature, making sperm (about 100 million a day) and testosterone.',
 pics:[['Seminiferous tubules histology', 'seminiferous tubule histology'], ['Testis ultrasound', 'testis ultrasound']],
 groups:[
 ['Gross parts', [
  ['Scrotum and dartos', 'Skin with dartos smooth muscle; cremaster muscle around the cord.', 'Temperature control.', 'Absent cremasteric reflex suggests torsion.'],
  ['Tunica vaginalis', 'Double peritoneal sac around the front of the testis.', 'Lets it move.', 'Hydrocele (transilluminates); bell-clapper deformity predisposes to torsion: emergency surgery at once, best within 6 hours.', 'testicular torsion'],
  ['Tunica albuginea', 'Tough white capsule with septa dividing about 250 lobules.', 'Encloses the tubules.', 'Rupture in trauma needs surgery.'],
  ['Mediastinum testis and rete testis', 'Thickened back of the capsule with a channel network.', 'Collects sperm from tubules.'],
  ['Epididymis (head, body, tail)', 'Coiled duct about 6 m long on the back of the testis.', 'Sperm mature and gain motility (about 2 weeks) and are stored.', 'Epididymitis (chlamydia, gonorrhea, E. coli): gradual pain, Prehn sign.'],
  ['Spermatic cord', 'Vas deferens, testicular artery, pampiniform plexus, nerves, cremaster.', 'Supply and transport.', 'Varicocele (bag of worms, usually left); left-sided because the left gonadal vein drains into the left renal vein.'],
 ]],
 ['Microscopic structure', [
  ['Seminiferous tubules', 'Coiled tubules (about 500 m total) lined by germ cells and Sertoli cells.', 'Spermatogenesis (about 74 days).', 'Heat, drugs (chemotherapy, anabolic steroids) and mumps orchitis reduce output.', 'seminiferous tubules'],
  ['Spermatogonia to spermatozoa', 'Stem cells divide into spermatocytes (meiosis), spermatids, then sperm.', 'Make sperm.', 'Klinefelter syndrome (47,XXY): small firm testes, azoospermia.'],
  ['Sertoli cells', 'Tall supporting cells with tight junctions forming the blood-testis barrier.', 'Nurture germ cells; FSH acts here; make inhibin, AMH and androgen-binding protein.', 'AMH from Sertoli cells regresses Müllerian ducts in males.'],
  ['Leydig cells', 'Polygonal cells between tubules.', 'Testosterone under LH.', 'Exogenous testosterone suppresses LH and FSH: infertility.', 'leydig cells histology'],
 ]],
]},

'Prostate and accessory glands': {aka:['Prostate', 'Seminal vesicle', 'Seminal vesicles', 'Vas deferens', 'Prostate gland'], sum:'The prostate (about 20 g, walnut-sized) surrounds the urethra below the bladder; with the seminal vesicles and bulbourethral glands it makes most of the semen.',
 pics:[['Prostate histology', 'prostate gland histology'], ['Prostate MRI', 'prostate MRI']],
 groups:[
 ['Prostate zones', [
  ['Peripheral zone', 'Back and sides, about 70% of glandular tissue; felt on rectal exam.', 'Secretes prostatic fluid.', 'Where about 70% of prostate cancers arise: hard nodule on DRE, PSA, MRI-targeted biopsy.'],
  ['Transition zone', 'Around the proximal urethra, about 5% in youth.', 'Glandular.', 'Benign prostatic hyperplasia grows here: obstruction; alpha-blockers, 5-alpha reductase inhibitors, TURP.'],
  ['Central zone', 'Around the ejaculatory ducts, about 25%.', 'Glandular.'],
  ['Anterior fibromuscular stroma', 'Non-glandular front of the gland.', 'Muscle.'],
  ['Prostatic glands and secretions', 'Tubuloalveolar glands with corpora amylacea; secrete PSA, citrate, zinc.', 'PSA liquefies semen.', 'PSA rises with cancer, BPH, prostatitis, retention and catheterization.'],
 ]],
 ['Ducts and other glands', [
  ['Vas deferens', 'Thick muscular duct about 45 cm from epididymis through the inguinal canal to the ejaculatory duct.', 'Propels sperm at ejaculation.', 'Vasectomy divides it; absent in cystic fibrosis carriers of CFTR mutations.', 'vas deferens histology'],
  ['Seminal vesicles', 'Coiled glands behind the bladder.', 'About 70% of semen volume: fructose and prostaglandins.', 'Invasion by prostate cancer upgrades stage.'],
  ['Ejaculatory ducts', 'Formed by vas and seminal vesicle, open on the verumontanum.', 'Ejaculation.'],
  ['Bulbourethral (Cowper) glands', 'Pea-sized glands in the urogenital diaphragm.', 'Pre-ejaculate mucus.'],
 ]],
]},

'Penis': {aka:['Penis'], sum:'Three columns of erectile tissue: two corpora cavernosa and the corpus spongiosum carrying the urethra.',
 pics:[['Penis cross-section histology', 'penis cross section histology corpus cavernosum']],
 groups:[
 ['Parts', [
  ['Corpora cavernosa', 'Paired dorsal cylinders of vascular spaces inside the tunica albuginea.', 'Fill with blood for erection (nitric oxide, cGMP).', 'PDE5 inhibitors (sildenafil) with nitrates cause dangerous hypotension; priapism over 4 hours is an emergency (aspirate, phenylephrine).'],
  ['Corpus spongiosum and glans', 'Ventral column around the urethra, expanding into the glans.', 'Keeps urethra open during erection.'],
  ['Tunica albuginea', 'Dense collagen sheath.', 'Traps blood (veno-occlusion).', 'Penile fracture tears it; Peyronie plaques cause curvature.'],
  ['Deep (cavernosal) arteries and helicine arteries', 'Branches of the internal pudendal artery.', 'Fill erectile tissue.', 'Erectile dysfunction is an early marker of vascular disease.'],
  ['Dorsal nerve and vessels', 'Run on the top of the shaft.', 'Sensation; venous drainage.', 'Dorsal penile nerve block for circumcision.'],
  ['Foreskin (prepuce)', 'Fold over the glans.', 'Protection.', 'Paraphimosis (retracted, swollen foreskin) after catheterization: always replace the foreskin.'],
 ]],
]},
};
