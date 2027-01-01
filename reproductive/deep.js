// Deep anatomy and physiology for the reproductive simulator: extra topics merged into window.ORGAN_PARTS (read by organparts.js).
// Part: [name, what and where, what it does, clinical, image search, numbers]. kind:'phys' topics list under "Physiology: how it works".
(() => {
const D = window.ORGAN_PARTS = window.ORGAN_PARTS || {};
const add = (k, o) => { if (D[k]) D[k].groups.push(...o.groups); else D[k] = o; };
const p = (n, w, d, c, v) => [n, w, d, c, '', v || ''];

add('Pelvic floor and perineum', {aka: ['Pelvic floor', 'Levator ani', 'Perineum', 'Pudendal nerve'],
 sum: 'A muscular sling that holds up the pelvic organs, keeps continence and stretches enormously in childbirth.',
 groups: [
 ['Muscles and spaces', [
  p('Levator ani', 'Puborectalis, pubococcygeus and iliococcygeus from the pubis and the fascia over obturator internus to the coccyx and anococcygeal body.', 'Supports pelvic organs; puborectalis keeps the anorectal angle for continence.', 'Damaged in vaginal birth (avulsion), leading to prolapse and incontinence. Pelvic floor exercises strengthen it.'),
  p('Coccygeus', 'Ischial spine to sacrum and coccyx.', 'Back part of the pelvic diaphragm.', 'Overlies the sacrospinous ligament used in prolapse repair.'),
  p('Perineal membrane and urogenital triangle', 'Fibrous sheet between the ischiopubic rami with the external urethral sphincter, deep transverse perineal muscle, and bulbospongiosus and ischiocavernosus below.', 'Supports urethra and vagina; erectile and ejaculatory muscle action.', 'Straddle injury ruptures the bulbar urethra below the membrane: blood at the meatus, do not pass a catheter blind.'),
  p('Anal triangle and ischioanal fossa', 'Fat-filled space on each side of the anal canal, crossed by the pudendal (Alcock) canal.', 'Lets the anal canal distend.', 'Ischioanal abscess can track around the back to the other side (horseshoe abscess).'),
  p('Obstetric perineal tears', 'First degree skin; second degree perineal muscles; third degree anal sphincter (3a under 50 percent EAS, 3b over 50 percent, 3c IAS); fourth degree anal mucosa.', 'Classification guides repair.', 'Third and fourth degree tears need repair in the OR by an experienced operator; missed sphincter injury causes fecal incontinence.', 'Third or fourth degree in about 3 percent of first vaginal births'),
 ]],
 ['Nerves and vessels', [
  p('Pudendal nerve', 'S2 to S4, leaves the pelvis through the greater sciatic foramen, hooks round the sacrospinous ligament at the ischial spine, then runs in the pudendal canal.', 'Sensation of perineum and genitals; motor to external sphincters and perineal muscles.', 'Pudendal block in the second stage of labor is aimed at the ischial spine. Stretch injury in prolonged labor.'),
  p('Internal iliac artery branches', 'Anterior division: umbilical, superior vesical, obturator, inferior vesical or vaginal, uterine, middle rectal, internal pudendal, inferior gluteal. Posterior division: iliolumbar, lateral sacral, superior gluteal.', 'Supply pelvic organs, perineum and buttock.', 'Uterine artery embolization or internal iliac ligation for massive postpartum hemorrhage; collateral flow keeps the pelvis alive.'),
  p('Uterine artery and ureter relation', 'The uterine artery crosses above and in front of the ureter about 1.5 to 2 cm lateral to the cervix ("water under the bridge").', 'Surgical landmark.', 'The ureter is at risk of clamping or ligation during hysterectomy and cesarean bleeding control.'),
  p('Pelvic autonomic nerves', 'Hypogastric (sympathetic, T10 to L2), pelvic splanchnic (parasympathetic, S2 to S4), forming the inferior hypogastric plexus.', 'Bladder, bowel and sexual function: parasympathetic for erection (point), sympathetic for emission (shoot).', 'Damaged in pelvic cancer surgery: erectile dysfunction and bladder dysfunction. Uterine pain in labor: T10 to L1 (first stage), S2 to S4 (second stage).'),
 ]],
 ]});

// ---------------- physiology ----------------
add('Menstrual cycle', {kind: 'phys', aka: ['Menstrual cycle', 'Ovulation', 'LH surge', 'Follicular phase', 'Luteal phase'],
 sum: 'A 28-day (21 to 35) cycle in which the ovary and endometrium change together under GnRH, FSH, LH, estradiol and progesterone.',
 groups: [
 ['Ovarian cycle', [
  p('Follicular phase', 'Day 1 to about 14: FSH recruits follicles; one dominant follicle makes rising estradiol (two-cell model: theca makes androgen under LH, granulosa converts it under FSH via aromatase).', 'Grows the egg and builds the endometrium.', 'Phase length varies most between women; cycle irregularity usually reflects this phase. PCOS: high LH to FSH ratio, androgen excess, arrested follicles.'),
  p('LH surge and ovulation', 'Estradiol above about 200 pg/mL for about 2 days switches from negative to positive feedback: LH surges and the follicle ruptures about 36 hours later.', 'Releases the oocyte.', 'Ovulation tests detect the LH surge. Mittelschmerz is mid-cycle pain from follicle rupture.'),
  p('Luteal phase', 'Corpus luteum makes progesterone and estradiol for about 14 days, then regresses unless hCG rescues it.', 'Prepares the endometrium for implantation; raises body temperature about 0.5 to 0.9 °F (0.3 to 0.5 °C).', 'Ruptured corpus luteum cyst can cause hemoperitoneum. Day 21 progesterone confirms ovulation.', 'Luteal phase about 14 days'),
 ]],
 ['Endometrial cycle', [
  p('Menstrual phase', 'Progesterone withdrawal makes spiral arteries constrict; the functional layer sloughs.', 'Sheds the unused lining.', 'Heavy menstrual bleeding over 80 mL; causes PALM-COEIN (polyp, adenomyosis, leiomyoma, malignancy, coagulopathy, ovulatory, endometrial, iatrogenic, not classified).', 'Average blood loss 30 to 40 mL over 3 to 7 days'),
  p('Proliferative phase', 'Estradiol regrows glands, stroma and spiral arteries from the basal layer.', 'Rebuilds the lining.', 'Unopposed estrogen (anovulation, obesity, tamoxifen) causes hyperplasia and endometrial cancer risk.'),
  p('Secretory phase', 'Progesterone makes glands coiled and secretory, stroma edematous, decidual change begins.', 'Receptive window for implantation about days 20 to 24.', 'Progestogens are given to protect the endometrium in HRT.'),
 ]],
 ['Later life', [
  p('Menopause', 'Follicle depletion: estradiol and inhibin fall, FSH rises.', 'End of menstruation, 12 months amenorrhea, average age about 51.', 'Hot flashes, bone loss, vaginal atrophy, raised cardiovascular risk. Postmenopausal bleeding needs investigation for endometrial cancer.'),
 ]],
 ]});

add('Fertilization, implantation and early pregnancy', {kind: 'phys', aka: ['Fertilization', 'Implantation', 'hCG', 'Embryo', 'Ectopic pregnancy'],
 sum: 'From sperm meeting egg in the ampulla to an embryo buried in the endometrium, with hCG keeping the corpus luteum alive.',
 groups: [
 ['Steps', [
  p('Sperm capacitation and acrosome reaction', 'Sperm change in the female tract over hours, then release acrosomal enzymes at the zona pellucida.', 'Lets one sperm penetrate; the zona then hardens to block others.', 'Sperm survive about 3 to 5 days; the oocyte about 12 to 24 hours.'),
  p('Fertilization', 'Usually in the ampulla of the fallopian tube.', 'Creates the zygote.', 'Tubal damage (infection, surgery) delays transport: ectopic pregnancy, 95 percent in the tube, most in the ampulla.'),
  p('Cleavage and blastocyst', 'Morula by day 3 to 4, blastocyst with inner cell mass and trophoblast by day 5.', 'Prepares for implantation.', 'IVF embryos are usually transferred at blastocyst stage.'),
  p('Implantation', 'Day 6 to 10 after fertilization; syncytiotrophoblast invades the decidua.', 'Anchors the pregnancy and starts hCG production.', 'Implantation bleeding can be mistaken for a period.'),
  p('Human chorionic gonadotropin (hCG)', 'From syncytiotrophoblast; LH-like.', 'Rescues the corpus luteum until the placenta takes over progesterone at about 8 to 10 weeks.', 'Doubles about every 48 hours early on; intrauterine pregnancy usually visible on transvaginal scan when hCG is over about 1500 to 3500 IU/L. Very high hCG in molar pregnancy and twins; it can cause hyperemesis and hyperthyroidism (TSH-like).', 'Peaks at about 10 weeks'),
  p('Trophoblast invasion of spiral arteries', 'Extravillous trophoblast remodels maternal spiral arteries into wide low-resistance vessels by about 20 weeks.', 'Secures placental blood flow.', 'Poor remodeling underlies pre-eclampsia and fetal growth restriction. Too-deep invasion into scar tissue causes placenta accreta spectrum.'),
 ]],
 ]});

add('Maternal changes in pregnancy', {kind: 'phys', aka: ['Pregnancy physiology', 'Physiological anemia', 'Aortocaval compression', 'Maternal physiology'],
 sum: 'Nearly every system changes to support the fetus. Normal values shift, which matters when a pregnant patient becomes acutely unwell.',
 groups: [
 ['Heart and blood', [
  p('Blood volume and physiological anemia', 'Plasma volume rises about 40 to 50 percent, red cell mass about 20 to 30 percent.', 'Supplies the placenta and buffers blood loss at delivery.', 'Hb falls (anemia under about 11 g/dL first trimester, 105 second and third). Tachycardia and hypotension appear late in hemorrhage because of the large reserve.', 'Blood volume about 100 mL/kg at term'),
  p('Cardiac output', 'Rises 30 to 50 percent by about 24 weeks (stroke volume and heart rate up 10 to 20 beats/min), highest just after delivery.', 'Meets placental and organ demand.', 'Women with stenotic valves or pulmonary hypertension often decompensate in late second trimester and immediately postpartum.'),
  p('Systemic vascular resistance', 'Falls about 20 to 30 percent from progesterone, nitric oxide and the low-resistance placenta.', 'Blood pressure dips mid-pregnancy.', 'Blood pressure at or over 140/90 after 20 weeks needs pre-eclampsia work-up; 160/110 or more is severe: treat within 30 to 60 minutes and give magnesium sulfate for seizure prophylaxis if pre-eclampsia.'),
  p('Aortocaval compression', 'The uterus presses on the IVC and aorta when lying flat after about 20 weeks.', 'Lowers venous return and cardiac output by up to about 30 percent.', 'Tilt left or displace the uterus manually in CPR; perimortem cesarean (resuscitative hysterotomy) by about 4 to 5 minutes of arrest improves maternal outcome.'),
  p('Hypercoagulability', 'More fibrinogen and factors VII, VIII, X and vWF; less protein S; less fibrinolysis.', 'Protects against bleeding at delivery.', 'VTE risk about 5 times higher (highest postpartum). Fibrinogen under 200 mg/dL in postpartum hemorrhage predicts severe bleeding.', 'Fibrinogen 400 to 600 mg/dL at term'),
 ]],
 ['Lungs, kidneys, gut', [
  p('Respiratory changes', 'Progesterone raises minute ventilation about 30 to 50 percent (tidal volume, not rate); FRC falls about 20 percent; O2 use rises about 20 percent.', 'Lower maternal CO2 helps the fetus offload CO2.', 'Normal PaCO2 about 30 to 32 mmHg with compensated respiratory alkalosis: a "normal" PaCO2 of 40 signals respiratory failure. Rapid desaturation at intubation; airway edema makes it harder.', 'Bicarbonate about 18 to 22 mEq/L'),
  p('Renal changes', 'Renal plasma flow and GFR rise about 50 percent; ureters and pelves dilate (progesterone and compression, right more than left).', 'Clears fetal and maternal waste.', 'Normal creatinine is lower (about 0.4 to 0.8 mg/dL): a "normal" 1.0 may mean kidney injury. Physiological hydronephrosis and more pyelonephritis.'),
  p('Gastrointestinal changes', 'Progesterone relaxes the lower esophageal sphincter; the stomach is pushed up.', 'Slower gut transit.', 'Reflux and aspiration risk: rapid sequence induction and antacid prophylaxis. Alkaline phosphatase rises (placental).'),
  p('Endocrine and metabolic changes', 'Placental hormones (hPL, progesterone, cortisol) cause insulin resistance in the second half; thyroid binding globulin and total T4 rise.', 'Shifts glucose to the fetus.', 'Gestational diabetes. DKA can occur at lower glucose levels in pregnancy.'),
 ]],
 ]});

add('Labor and birth physiology', {kind: 'phys', aka: ['Labor', 'Oxytocin', 'Stages of labor', 'Postpartum hemorrhage', 'Uterine atony'],
 sum: 'Cervical ripening, coordinated contractions and the fetus turning through the pelvis, ended by the uterus clamping its own bleeding vessels.',
 groups: [
 ['Mechanisms', [
  p('Cervical ripening', 'Prostaglandins, collagen breakdown and water change soften and thin the cervix.', 'Lets the cervix dilate.', 'Prostaglandin E2 (dinoprostone) or a balloon catheter ripens for induction; Bishop score assesses readiness.'),
  p('Oxytocin and contractions', 'Oxytocin from the posterior pituitary; uterine oxytocin receptors increase greatly near term; gap junctions synchronize the myometrium.', 'Strong, coordinated contractions from the fundus.', 'Ferguson reflex: cervical stretch releases more oxytocin. Synthetic oxytocin for induction and PPH; excess causes tachysystole (over 5 contractions in 10 minutes) and fetal distress.'),
  p('Stages of labor', 'First: onset to full dilation (latent then active from about 6 cm). Second: full dilation to birth. Third: birth to placenta delivery.', 'Framework for monitoring progress.', 'Active management of the third stage (oxytocin, controlled cord traction) halves PPH. Third stage over 30 minutes is prolonged.'),
  p('Cardinal movements of labor', 'Engagement, descent, flexion, internal rotation, extension, restitution, external rotation, expulsion.', 'The head turns to fit the widest pelvic diameters.', 'Shoulder dystocia: the anterior shoulder catches on the pubic symphysis; McRoberts maneuver and suprapubic pressure first.'),
  p('Living ligatures', 'Interlacing myometrial fibers around spiral arteries contract after placental separation.', 'Main way bleeding stops after birth.', 'Atony causes about 70 percent of PPH ("four Ts": tone, trauma, tissue, thrombin). Oxytocin, methylergonovine (avoid in hypertension), carboprost (avoid in asthma), misoprostol, tranexamic acid within 3 hours, bimanual compression, balloon, surgery.', 'PPH: 1,000 mL or more, or any loss with signs of low blood volume, within 24 hours of birth (ACOG). Over 500 mL after a vaginal birth is already abnormal: look for the cause'),
  p('Fetal circulation at birth', 'Placental separation and the first breath close the shunts.', 'Fetus switches to lung breathing.', 'Delayed cord clamping (at least 30 to 60 seconds) in well babies improves iron stores.'),
 ]],
 ]});

add('Lactation and male reproductive physiology', {kind: 'phys', aka: ['Lactation', 'Breastfeeding', 'Spermatogenesis', 'Erection', 'Testosterone'],
 sum: 'Milk production after birth, and the hormonal and nerve control of sperm production, erection and ejaculation.',
 groups: [
 ['Lactation', [
  p('Lactogenesis', 'In pregnancy estrogen and progesterone grow the ducts and alveoli but block milk; the fall in progesterone after placenta delivery starts copious milk at 2 to 4 days.', 'Starts milk production.', 'Retained placental tissue delays milk coming in.'),
  p('Prolactin and the milk ejection reflex', 'Suckling raises prolactin (synthesis) and oxytocin (myoepithelial contraction, "let-down").', 'Makes and releases milk.', 'Dopamine agonists suppress lactation; metoclopramide and domperidone raise prolactin. Breastfeeding suppresses ovulation (lactational amenorrhea) partially.'),
 ]],
 ['Male', [
  p('Hormonal control of spermatogenesis', 'LH drives Leydig cell testosterone; FSH plus high local testosterone drive Sertoli cells; inhibin B feeds back on FSH.', 'Maintains sperm production.', 'Exogenous testosterone or anabolic steroids suppress LH and FSH and cause infertility and testicular atrophy.', 'Spermatogenesis takes about 64 to 74 days'),
  p('Erection', 'Parasympathetic (S2 to S4) nitric oxide raises cGMP, relaxes cavernosal smooth muscle; inflow compresses venous outflow against the tunica albuginea.', 'Rigid erection.', 'PDE5 inhibitors (sildenafil) prolong cGMP: never with nitrates. Priapism over 4 hours (ischemic) needs aspiration and phenylephrine.'),
  p('Emission and ejaculation', 'Sympathetic (T10 to L2) moves sperm and secretions into the urethra and closes the bladder neck; somatic pudendal (S2 to S4) bulbospongiosus contractions expel.', 'Delivers semen.', 'Alpha-blockers (tamsulosin) and pelvic surgery cause retrograde ejaculation.'),
 ]],
 ]});
})();
